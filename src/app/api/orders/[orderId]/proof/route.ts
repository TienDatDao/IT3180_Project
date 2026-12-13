import { getOrderDetailAction } from '../../../../../presentation/actions/order.actions';
import { appContainer } from '../../../../../infrastructure/di';

const PRIVATE_HEADERS = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
const NOT_FOUND: number = 404;

/**
 * @param _request Yêu cầu mở ảnh nội bộ.
 * @param context ID đơn được kiểm tra bằng cùng quyền xem chi tiết.
 * @returns Ảnh JPEG hoặc 404 khi không có ảnh hoặc không có quyền xem.
 * @throws Khi không thể đọc kho ảnh.
 */
export async function GET(_request: Request, context: { params: Promise<{ orderId: string }> }): Promise<Response> {
  const { orderId } = await context.params;
  const missing = (): Response => new Response(null, { status: NOT_FOUND, headers: PRIVATE_HEADERS });
  if (!/^\d+$/.test(orderId)) return missing();
  const result = await getOrderDetailAction(orderId);
  if (!result.success || result.data.order.id !== orderId) return missing();
  const image = await appContainer.orderRepository.getProof(orderId);
  return image ? new Response(new Uint8Array(image), {
    headers: { ...PRIVATE_HEADERS, 'Content-Type': 'image/jpeg' },
  }) : missing();
}
