import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mapImportRows, readOrderFile } from '../../src/presentation/components/orders/import-file';

const header: string[] = ['senderName','senderPhone','senderAddress','receiverName','receiverPhone','receiverAddress','receiverProvince','receiverDistrict','weightGram'];
const row: string[] = ['Cửa hàng','0901234567','12 đường A','Khách hàng','0987654321','13 đường B','Hà Nội','Cầu Giấy','500'];
test('TC-03.05.04 · CSV UTF-8, quoted commas, leading zero and numeric cells', async (): Promise<void> => {
  const file = new File(['\uFEFF'+header.join(',')+'\r\n'+row.join(',').replace('12 đường A','"12 đường A, Hà Nội"')], 'orders.csv');
  const [item] = await readOrderFile(file);
  assert.equal(item.senderPhone, row[1]);
  assert.equal(item.senderAddress, '12 đường A, Hà Nội');
  assert.equal(item.weightGram, 500);
});
test('Spreadsheet rows reject duplicate columns and invalid phone data', (): void => {
  assert.throws((): void => { mapImportRows([[...header,'senderPhone'], row]); }, /lặp/);
  assert.throws((): void => { mapImportRows([header, ['Shop', 901234567, ...row.slice(2)]]); }, /senderPhone/);
  assert.equal(mapImportRows([header,[...row.slice(0,-1),500]])[0].weightGram, 500);
});
