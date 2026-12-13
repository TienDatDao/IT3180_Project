import Papa from 'papaparse';
import { CreateOrderInputSchema } from '../../../application/dtos/order.dto';
import { DELIVERY_CONSTRAINTS } from '../../../domain/constants/delivery-constraints.constant';

const columns: ReadonlySet<string> = new Set(Object.keys(CreateOrderInputSchema.shape));
const numericColumns: ReadonlySet<string> = new Set([
  'weightGram', 'lengthCm', 'widthCm', 'heightCm', 'codAmount', 'shippingFee',
]);
type ImportRow = Record<string, string | number>;

/** Chuyển dòng đầu thành tên trường. Không suy diễn số điện thoại từ ô kiểu số. */
export function mapImportRows(rows: readonly (readonly unknown[])[]): ImportRow[] {
  const [first, ...body] = rows;
  if (!first || !body.length) throw new Error('Tệp cần dòng tiêu đề và ít nhất một đơn hàng.');
  const headers: string[] = first.map((cell: unknown): string => String(cell ?? '').trim());
  if (new Set(headers).size !== headers.length) throw new Error('Tên cột bị lặp.');
  for (const column of headers) {
    if (!columns.has(column)) throw new Error(`Tên cột không hợp lệ “${column}”. Hãy dùng mẫu CSV.`);
  }
  const items: ImportRow[] = [];
  for (const [index, row] of body.entries()) {
    if (row.every((cell: unknown): boolean => !String(cell ?? '').trim())) continue;
    const line: number = index + 2;
    if (row.length > headers.length) throw new Error(`Dòng ${line} có quá nhiều cột.`);
    const item: ImportRow = {};
    for (const [i, key] of headers.entries()) {
      const value: string = String(row[i] ?? '').trim();
      if (value) item[key] = numericColumns.has(key) ? Number(value) : value;
    }
    const parsed = CreateOrderInputSchema.safeParse(item);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      throw new Error(`Dòng ${line}, cột ${issue.path.join('.')}. ${issue.message}`);
    }
    items.push(item);
    if (items.length > DELIVERY_CONSTRAINTS.MAX_IMPORT_BATCH_SIZE) {
      throw new Error(`Mỗi lần chỉ nhập tối đa ${DELIVERY_CONSTRAINTS.MAX_IMPORT_BATCH_SIZE} đơn.`);
    }
  }
  if (!items.length) throw new Error('Tệp không chứa đơn hàng.');
  return items;
}

export async function readOrderFile(file: File): Promise<ImportRow[]> {
  if (file.size > DELIVERY_CONSTRAINTS.MAX_ORDER_FILE_BYTES) throw new Error('Tệp vượt quá dung lượng cho phép.');
  const extension: string = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (extension === 'xlsx') {
    const { readSheet } = await import('read-excel-file/universal-single-thread');
    return mapImportRows(await readSheet(await file.arrayBuffer()));
  }
  if (extension !== 'csv') throw new Error('Chọn tệp .xlsx hoặc .csv.');
  const result = Papa.parse<string[]>(await file.text(), { skipEmptyLines: 'greedy' });
  if (result.errors.length) throw new Error('Không đọc được CSV. Kiểm tra dấu phân cách và dấu ngoặc kép.');
  return mapImportRows(result.data);
}

export function sampleCSV(json: string): string {
  const template: unknown = JSON.parse(json);
  if (!Array.isArray(template)) throw new Error('Mẫu không hợp lệ.');
  return 'data:text/csv;charset=utf-8,' + encodeURIComponent('\uFEFF' + Papa.unparse(template));
}
