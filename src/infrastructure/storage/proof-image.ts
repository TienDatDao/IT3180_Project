import { DELIVERY_CONSTRAINTS } from '../../domain/constants/delivery-constraints.constant';

const MAX_PIXELS: number = 50_000_000;
const LONG_EDGE: number = 1920;
const FORMATS: ReadonlySet<string> = new Set(['jpeg', 'png', 'webp']);

/**
 * @param input Tệp từ biểu mẫu đã xác thực.
 * @returns JPEG đã bỏ siêu dữ liệu và chỉnh đúng chiều ảnh.
 * @throws Nếu tệp sai loại, hỏng hoặc quá giới hạn.
 */
export async function normalizeProof(input: unknown): Promise<Uint8Array> {
  if (!(input instanceof Blob) || !input.size || input.size > DELIVERY_CONSTRAINTS.MAX_POD_FILE_SIZE_BYTES) {
    throw new Error('Chọn ảnh giao hàng tối đa 5 MiB.');
  }
  try {
    const { default: sharp } = await import('sharp');
    const photo = sharp(Buffer.from(await input.arrayBuffer()), { limitInputPixels: MAX_PIXELS });
    const metadata = await photo.metadata();
    if (!metadata.format || !FORMATS.has(metadata.format)) throw new Error();
    return await photo.rotate().resize(LONG_EDGE, LONG_EDGE, {
      fit: 'inside', withoutEnlargement: true,
    }).jpeg().toBuffer();
  } catch {
    throw new Error('Ảnh không hợp lệ. Hãy chọn ảnh JPEG, PNG hoặc WebP.');
  }
}
