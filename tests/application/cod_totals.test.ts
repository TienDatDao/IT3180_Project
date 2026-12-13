import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GetHubStatisticsUseCase } from '../../src/application/use-cases/cod';
import {
  Address, Money, Order, ORDER_STATUS, type OrderStatus, PackageDimensions, PAYMENT_BY, PAYMENT_STATUS,
  PhoneNumber, TrackingCode, USER_ROLE,
} from '../../src/domain';
import { InMemoryOrderRepository, InMemoryUserRepository } from './mocks/in-memory-repositories';

test('TC-05.01.02 | COD toàn quốc và COD còn dự kiến thu không phụ thuộc vào tài khoản shipper', async (): Promise<void> => {
  const orders = new InMemoryOrderRepository();
  const report = new GetHubStatisticsUseCase(orders, new InMemoryUserRepository());
  const cases: [string, OrderStatus, number][] = [
    ['A', ORDER_STATUS.DELIVERED, 300000],
    ['B', ORDER_STATUS.DELIVERED, 120000],
    ['A', ORDER_STATUS.FAILED_ATTEMPT, 50000],
    ['B', ORDER_STATUS.AT_HUB, 90000],
    ['A', ORDER_STATUS.CANCELLED, 100000],
    ['B', ORDER_STATUS.RETURN_PENDING, 100000],
    ['B', ORDER_STATUS.RETURNED, 100000],
  ];
  for (const [hubId, currentStatus, amount] of cases) {
    await orders.save(new Order({
      trackingCode: TrackingCode.generate(), currentHubId: hubId, currentStatus,
      senderName: 'Cửa hàng', senderAddress: 'Cầu Giấy', senderPhone: PhoneNumber.create('0912345678'),
      receiverName: 'Người nhận', receiverPhone: PhoneNumber.create('0987654321'),
      receiverAddress: Address.create({ street: 'Xuân Thủy', province: 'Hà Nội', district: 'Cầu Giấy' }),
      dimensions: PackageDimensions.create(10, 10, 10, 500),
      codAmount: Money.fromNumber(amount), shippingFee: Money.zero(), paymentBy: PAYMENT_BY.RECEIVER,
      paymentStatus: currentStatus === ORDER_STATUS.DELIVERED ? PAYMENT_STATUS.PAID : PAYMENT_STATUS.UNPAID,
    }));
  }
  const national = await report.execute({}, { userId: '1', username: 'admin', role: USER_ROLE.ADMIN, hubId: null });
  assert.ok(national.success);
  assert.equal(national.data.totalOrders, cases.length);
  assert.equal(national.data.totalCodCollected, 420000);
  assert.equal(national.data.totalCodExpected, 140000);
  const local = await report.execute({ hubId: 'B' }, {
    userId: '2', username: 'manager', role: USER_ROLE.HUB_MANAGER, hubId: 'A',
  });
  assert.ok(local.success);
  assert.equal(local.data.totalCodCollected, 300000);
  assert.equal(local.data.totalCodExpected, 50000);
});
