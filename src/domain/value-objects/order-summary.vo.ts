import { ORDER_STATUS, type OrderStatus } from '../constants/order-status.constant';
import { PAYMENT_STATUS, type PaymentStatus } from '../constants/payment.constant';

export interface OrderStatusGroup {
  currentStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  count: number;
  codAmount: number;
}

export interface OrderSummary {
  statusBreakdown: Record<OrderStatus, number>;
  totalCodExpected: number;
  totalCodCollected: number;
}

const COLLECTIBLE: ReadonlySet<OrderStatus> = new Set<OrderStatus>([
  ORDER_STATUS.CREATED, ORDER_STATUS.AT_HUB, ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.FAILED_ATTEMPT,
]);

/**
 * Tổng hợp số đơn và tiền theo cùng phạm vi, kể cả đơn của shipper đã nghỉ.
 * @param groups Các nhóm theo trạng thái đơn và trạng thái thanh toán.
 * @returns Số lượng theo trạng thái cùng COD đã thu và COD còn dự kiến thu.
 * @throws Không phát sinh ngoại lệ với nhóm dữ liệu hợp lệ.
 */
export function summarizeOrderGroups(groups: readonly OrderStatusGroup[]): OrderSummary {
  const statusBreakdown = Object.fromEntries(
    Object.values(ORDER_STATUS).map((status: OrderStatus): [OrderStatus, number] => [status, 0])
  ) as Record<OrderStatus, number>;
  let totalCodExpected: number = 0;
  let totalCodCollected: number = 0;
  for (const group of groups) {
    statusBreakdown[group.currentStatus] += group.count;
    if (group.currentStatus === ORDER_STATUS.DELIVERED && group.paymentStatus === PAYMENT_STATUS.PAID) {
      totalCodCollected += group.codAmount;
    } else if (COLLECTIBLE.has(group.currentStatus) && group.paymentStatus === PAYMENT_STATUS.UNPAID) {
      totalCodExpected += group.codAmount;
    }
  }
  return { statusBreakdown, totalCodExpected, totalCodCollected };
}
