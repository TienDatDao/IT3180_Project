import { type IOrderRepository, type Order, DELIVERY_CONSTRAINTS, USER_ROLE } from '../../../domain';
import { type Result, type SecurityContext, success, failure } from '../../interfaces';

export interface UnsettledRow {
  id: string;
  trackingCode: string;
  receiverName: string;
  codAmount: number;
}

export interface UnsettledPage {
  items: UnsettledRow[];
  hasNext: boolean;
}

export class ListUnsettledUseCase {
  constructor(private readonly orders: IOrderRepository) {}

  /**
   * @param session Phiên shipper, dùng để cố định người giao và trạm.
   * @param page Trang cần duyệt.
   * @returns Tối đa một lô các đơn đủ điều kiện nộp cùng chỉ báo trang kế.
   * @throws Lỗi kho dữ liệu được chuyển thành Result.
   */
  public async execute(session: SecurityContext, page: number): Promise<Result<UnsettledPage, string>> {
    if (session.role !== USER_ROLE.SHIPPER || !session.hubId) return failure('Cần tài khoản giao hàng đã gán trạm.');
    const size: number = DELIVERY_CONSTRAINTS.MAX_SETTLEMENT_BATCH_SIZE;
    if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(page * size)) return failure('Trang không hợp lệ.');
    try {
      const rows: Order[] = await this.orders.findUnsettledCodOrdersByShipper(
        session.userId, String(session.hubId), (page - 1) * size, size + 1
      );
      return success({
        items: rows.slice(0, size).map((order: Order): UnsettledRow => ({
          id: String(order.getId()), trackingCode: order.getTrackingCode().getValue(),
          receiverName: order.getReceiverName(), codAmount: order.getCodAmount().getAmountAsNumber(),
        })),
        hasNext: rows.length > size,
      });
    } catch {
      return failure('Không tải được danh sách COD cần nộp.');
    }
  }
}
