/**
 * @file prisma-order.repository.ts
 * @description Hiện thực hóa hợp đồng IOrderRepository sử dụng Prisma ORM và PostgreSQL.
 * @module infrastructure/database/repositories
 */

import { PrismaClient, type Prisma, type Order as PrismaOrder } from '@prisma/client';
import {
  type IOrderRepository,
  COD_SETTLEMENT_STATUS,
  type OrderSearchCriteria,
  type ShipperPerformanceStat,
  Order,
  OrderStatusLog,
  ORDER_STATUS,
  PAYMENT_STATUS,
  type OrderStatus,
} from '../../../domain';
import { prisma as defaultPrisma } from '../prisma/client';
import { OrderMapper, OrderStatusLogMapper, toBigInt } from '../mappers';
import { summarizeOrderGroups, type OrderStatusGroup, type OrderSummary } from '../../../domain/value-objects/order-summary.vo';

/**
 * Repository quản lý dữ liệu Đơn hàng trong PostgreSQL.
 */
export class PrismaOrderRepository implements IOrderRepository {
  private readonly prisma: PrismaClient;

  /**
   * Khởi tạo Repository với PrismaClient instance.
   * @param {PrismaClient} prismaClient Tùy chọn truyền instance khác (phục vụ unit test / mock)
   */
  constructor(prismaClient: PrismaClient = defaultPrisma) {
    this.prisma = prismaClient;
  }

  /**
   * Tìm đơn hàng theo ID nội bộ.
   * @param {string | number} id ID đơn hàng
   * @returns {Promise<Order | null>}
   */
  public async findById(id: string | number): Promise<Order | null> {
    const bigId = toBigInt(id);
    if (!bigId) return null;

    const raw = await this.prisma.order.findUnique({
      where: { id: bigId },
    });

    return raw ? OrderMapper.toDomain(raw) : null;
  }

  /**
   * Tìm đơn hàng theo Mã vận đơn duy nhất (UC15, UC23).
   * @param {string} trackingCode Chuỗi mã vận đơn
   * @returns {Promise<Order | null>}
   */
  public async findByTrackingCode(trackingCode: string): Promise<Order | null> {
    const raw = await this.prisma.order.findUnique({
      where: { trackingCode: trackingCode.trim().toUpperCase() },
    });

    return raw ? OrderMapper.toDomain(raw) : null;
  }

  /**
   * Lấy danh sách đơn hàng đang ở một trạm cụ thể theo trạng thái (UC10, UC16).
   * Tối ưu hóa bằng chỉ mục @@index([currentHubId, currentStatus]).
   *
   * @param {string | number} hubId ID của trạm
   * @param {OrderStatus | OrderStatus[]} status Trạng thái lọc
   * @returns {Promise<Order[]>}
   */
  public async findByHubAndStatus(
    hubId: string | number,
    status?: OrderStatus | OrderStatus[]
  ): Promise<Order[]> {
    const bigHubId = toBigInt(hubId);
    if (!bigHubId) return [];

    const where: Prisma.OrderWhereInput = {
      currentHubId: bigHubId,
    };

    if (status) {
      where.currentStatus = Array.isArray(status) ? { in: status } : status;
    }

    const rawOrders = await this.prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return rawOrders.map(OrderMapper.toDomain);
  }

  /**
   * Lấy danh sách đơn hàng đang được phân công cho một Shipper (UC17).
   * Tối ưu hóa bằng chỉ mục @@index([assignedShipperId, currentStatus]).
   *
   * @param {string | number} shipperId ID của nhân viên giao hàng
   * @param {OrderStatus | OrderStatus[]} status Trạng thái lọc
   * @returns {Promise<Order[]>}
   */
  public async findByShipperAndStatus(
    shipperId: string | number,
    status?: OrderStatus | OrderStatus[]
  ): Promise<Order[]> {
    const bigShipperId = toBigInt(shipperId);
    if (!bigShipperId) return [];

    const where: Prisma.OrderWhereInput = {
      assignedShipperId: bigShipperId,
    };

    if (status) {
      where.currentStatus = Array.isArray(status) ? { in: status } : status;
    }

    const rawOrders = await this.prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return rawOrders.map(OrderMapper.toDomain);
  }

  /**
   * Lưu hoặc cập nhật thông tin đơn hàng đơn lẻ.
   * @param {Order} order Thực thể đơn hàng
   * @returns {Promise<Order>}
   */
  public async save(order: Order): Promise<Order> {
    const orderId = order.getId();
    let savedRaw: PrismaOrder;

    if (orderId) {
      savedRaw = await this.prisma.order.update({
        where: { id: BigInt(orderId) },
        data: OrderMapper.toPersistenceUpdate(order),
      });
    } else {
      savedRaw = await this.prisma.order.create({
        data: OrderMapper.toPersistenceCreate(order),
      });
    }

    return OrderMapper.toDomain(savedRaw);
  }

  /**
   * @param orderId Đơn hàng đã được cấp quyền đọc.
   * @returns Ảnh JPEG của đơn, nếu có.
   * @throws Khi không thể đọc kho ảnh.
   */
  public async getProof(orderId: string): Promise<Uint8Array | null> {
    const proof = await this.prisma.deliveryProof.findUnique({ where: { orderId: BigInt(orderId) } });
    return proof?.jpeg ?? null;
  }

  /**
   * Lưu cập nhật đơn hàng kèm ghi nhận bản ghi kiểm vết bất biến trong 1 transaction (ACID).
   * Bắt buộc tuân thủ theo nguyên tắc bất biến của hệ thống.
   *
   * @param {Order} order Thực thể đơn hàng cần cập nhật
   * @param {OrderStatusLog} log Bản ghi lịch sử trạng thái
   * @param jpeg Ảnh giao hàng đã chuẩn hóa nếu có.
   * @throws Khi không thể lưu, hoàn tác cả đơn, ảnh và lịch sử.
   * @returns {Promise<Order>}
   */
  public async saveWithAuditLog(order: Order, log: OrderStatusLog, jpeg?: Uint8Array): Promise<Order> {
    return await this.prisma.$transaction(async (tx: Prisma.TransactionClient): Promise<Order> => {
      let savedRaw: PrismaOrder;
      const orderId = order.getId();

      if (orderId) {
        savedRaw = await tx.order.update({
          where: { id: BigInt(orderId) },
          data: OrderMapper.toPersistenceUpdate(order),
        });
      } else {
        savedRaw = await tx.order.create({
          data: OrderMapper.toPersistenceCreate(order),
        });
      }

      const logData = OrderStatusLogMapper.toPersistenceCreate(log, savedRaw.id);
      if (jpeg) {
        await tx.deliveryProof.create({ data: { orderId: savedRaw.id, jpeg: Buffer.from(jpeg) } });
      }

      await tx.orderStatusLog.create({
        data: logData,
      });

      return OrderMapper.toDomain(savedRaw);
    });
  }

  /**
   * Lưu hàng loạt đơn hàng mới (UC14 - Import Excel).
   * @param {Order[]} orders Danh sách các đơn hàng cần tạo
   * @param actorId Người nhập đơn đã xác thực.
   * @returns {Promise<Order[]>}
   * @throws Nếu ghi đơn hoặc lịch sử thất bại, giao dịch được hoàn tác.
   */
  public async createBatch(orders: Order[], actorId: string): Promise<Order[]> {
    if (orders.length === 0) return [];

    return await this.prisma.$transaction(async (tx: Prisma.TransactionClient): Promise<Order[]> => {
      const results: Order[] = [];
      const importerId: bigint = BigInt(actorId);

      for (const order of orders) {
        const savedRaw = await tx.order.create({
          data: OrderMapper.toPersistenceCreate(order),
        });

        await tx.orderStatusLog.create({
          data: {
            orderId: savedRaw.id,
            actorId: importerId,
            hubId: savedRaw.currentHubId,
            newStatus: savedRaw.currentStatus,
            note: 'Nhập đơn hàng theo lô',
          },
        });

        results.push(OrderMapper.toDomain(savedRaw));
      }
      return results;
    });
  }

  /**
   * Gán hàng loạt đơn hàng cho một Shipper trong 1 transaction và tự động ghi log (UC16).
   *
   * @param {(string | number)[]} orderIds Danh sách ID các đơn
   * @param {string | number} shipperId ID của Shipper
   * @param {string | number} actorId ID của người điều phối
   * @param {string} note Ghi chú điều phối
   * @returns {Promise<number>} Số lượng đơn hàng đã gán
   */
  public async assignOrdersBatch(
    orderIds: (string | number)[],
    shipperId: string | number,
    actorId: string | number,
    note?: string
  ): Promise<number> {
    const bigShipperId = toBigInt(shipperId);
    const bigActorId = toBigInt(actorId);
    const bigOrderIds = orderIds.map(toBigInt).filter((id): id is bigint => id !== null);

    if (!bigShipperId || !bigActorId || bigOrderIds.length === 0) {
      return 0;
    }

    return await this.prisma.$transaction(async (tx) => {
      // 1. Cập nhật trạng thái và shipper cho danh sách đơn
      const updateResult = await tx.order.updateMany({
        where: {
          id: { in: bigOrderIds },
          currentStatus: { in: [ORDER_STATUS.AT_HUB, ORDER_STATUS.FAILED_ATTEMPT] },
        },
        data: {
          assignedShipperId: bigShipperId,
          currentStatus: ORDER_STATUS.OUT_FOR_DELIVERY,
        },
      });

      // 2. Tạo bản ghi log cho từng đơn
      const logsToCreate = bigOrderIds.map((orderId) => ({
        orderId,
        actorId: bigActorId,
        previousStatus: ORDER_STATUS.AT_HUB,
        newStatus: ORDER_STATUS.OUT_FOR_DELIVERY,
        note: note ?? `Điều phối bàn giao cho Shipper #${shipperId}`,
      }));

      await tx.orderStatusLog.createMany({
        data: logsToCreate,
      });

      return updateResult.count;
    });
  }

  /**
   * Lấy danh sách đơn hàng đã giao thành công (DELIVERED, PAID) có thu COD nhưng chưa đối soát (UC22).
   * Tối ưu hóa bằng chỉ mục @@index([assignedShipperId, currentStatus, paymentStatus]).
   *
   * @param {string | number} shipperId ID của Shipper
   * @param hubId Trạm của người giao hàng.
   * @param skip Số đơn hợp lệ bỏ qua.
   * @param take Số đơn tối đa trả về.
   * @returns Các đơn đủ điều kiện lập phiếu nộp COD.
   * @throws Error khi không truy vấn được dữ liệu.
   */
  public async findUnsettledCodOrdersByShipper(
    shipperId: string | number, hubId: string, skip: number, take: number
  ): Promise<Order[]> {
    const bigShipperId = toBigInt(shipperId);
    const currentHubId = toBigInt(hubId);
    if (!bigShipperId || !currentHubId) return [];

    const rawOrders = await this.prisma.order.findMany({
      skip,
      take,
      where: {
        currentHubId,
        assignedShipperId: bigShipperId,
        currentStatus: ORDER_STATUS.DELIVERED,
        paymentStatus: PAYMENT_STATUS.PAID,
        codAmount: { gt: 0 },
        codSettlementDetails: {
          none: { settlement: { status: { not: COD_SETTLEMENT_STATUS.REJECTED } } },
        },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });

    return rawOrders.map(OrderMapper.toDomain);
  }

  /**
   * Tìm kiếm đơn hàng phân trang theo nhiều tiêu chí lọc (UC10).
   * Tận dụng tối đa 12 chỉ mục đã thiết kế.
   *
   * @param {OrderSearchCriteria} criteria Bộ tiêu chí lọc
   * @returns Dữ liệu một trang và số liệu tổng hợp trên toàn bộ kết quả.
   * @throws Nếu giao dịch đọc thất bại.
   */
  public async search(
    criteria: OrderSearchCriteria
  ): Promise<{ orders: Order[]; total: number; totalCodAmount: number }> {
    const where: Prisma.OrderWhereInput = {};
    if (criteria.hasCod !== undefined) where.codAmount = criteria.hasCod ? { gt: 0 } : 0;

    if (criteria.trackingCode) {
      where.trackingCode = {
        contains: criteria.trackingCode.trim().toUpperCase(),
      };
    }

    if (criteria.senderPhone) {
      where.senderPhone = { contains: criteria.senderPhone.trim() };
    }

    if (criteria.receiverPhone) {
      where.receiverPhone = { contains: criteria.receiverPhone.trim() };
    }

    if (criteria.currentHubId !== undefined) {
      const bigHubId = toBigInt(criteria.currentHubId);
      if (bigHubId) where.currentHubId = bigHubId;
    }

    if (criteria.assignedShipperId !== undefined) {
      const bigShipperId = toBigInt(criteria.assignedShipperId);
      if (bigShipperId) where.assignedShipperId = bigShipperId;
    }

    if (criteria.status) {
      where.currentStatus = Array.isArray(criteria.status)
        ? { in: criteria.status }
        : criteria.status;
    }

    if (criteria.startDate || criteria.endDate) {
      where.createdAt = {};
      if (criteria.startDate) where.createdAt.gte = criteria.startDate;
      if (criteria.endDate) where.createdAt.lte = criteria.endDate;
    }

    const page = Math.max(1, criteria.page ?? 1);
    const limit = Math.max(1, Math.min(100, criteria.limit ?? 20));
    const skip = (page - 1) * limit;

    const [summary, rawOrders] = await this.prisma.$transaction([
      this.prisma.order.aggregate({ where, _count: { _all: true }, _sum: { codAmount: true } }),
      this.prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      }),
    ], { isolationLevel: 'RepeatableRead' });

    return {
      orders: rawOrders.map(OrderMapper.toDomain),
      total: summary._count._all,
      totalCodAmount: Number(summary._sum.codAmount ?? 0),
    };
  }

  /**
   * Thống kê số lượng đơn hàng theo từng trạng thái (UC21).
   * @param {string | number} hubId Tùy chọn lọc theo trạm
   * @returns {Promise<Record<OrderStatus, number>>}
   * @throws Error nếu không truy vấn được dữ liệu.
   */
  public async countByStatus(
    hubId?: string | number
  ): Promise<Record<OrderStatus, number>> {
    return (await this.getOrderSummary(hubId)).statusBreakdown;
  }

  /**
   * @param hubId ID trạm hoặc bỏ trống để tổng hợp toàn quốc.
   * @returns Số đơn và COD của các nhóm trạng thái trong một truy vấn.
   * @throws Error nếu không truy vấn được dữ liệu.
   */
  public async getOrderSummary(hubId?: string | number): Promise<OrderSummary> {
    const bigHubId = toBigInt(hubId);
    const groups = await this.prisma.order.groupBy({
      by: ['currentStatus', 'paymentStatus'],
      where: bigHubId === null ? {} : { currentHubId: bigHubId },
      _count: { id: true },
      _sum: { codAmount: true },
    });
    return summarizeOrderGroups(groups.map((group: typeof groups[number]): OrderStatusGroup => ({
      currentStatus: group.currentStatus,
      paymentStatus: group.paymentStatus,
      count: group._count.id,
      codAmount: Number(group._sum.codAmount ?? 0),
    })));
  }

  /**
   * Thống kê tổng hợp hiệu suất toàn bộ Shipper tại trạm trong 1 câu truy vấn aggregate (UC21).
   * Thay thế hoàn toàn vòng lặp 3xN queries.
   *
   * @param {string | number} hubId ID của trạm
   * @param startDate Thời điểm đầu khoảng tính, được bao gồm.
   * @param endDate Thời điểm kết thúc, được loại trừ.
   * @returns {Promise<ShipperPerformanceStat[]>}
   * @throws Error nếu truy vấn thất bại.
   */
  public async getShipperPerformanceStats(
    hubId: string | number,
    startDate?: Date,
    endDate?: Date
  ): Promise<ShipperPerformanceStat[]> {
    const bigHubId = toBigInt(hubId);
    if (!bigHubId) return [];

    const where: Prisma.OrderWhereInput = {
      currentHubId: bigHubId,
      assignedShipperId: { not: null },
    };
    if (startDate || endDate) {
      // Chỉ tính một lần trên mỗi đơn. Không phụ thuộc ngày tạo đơn hoặc lần sửa ghi chú.
      where.OR = [
        ORDER_STATUS.OUT_FOR_DELIVERY, ORDER_STATUS.DELIVERED, ORDER_STATUS.FAILED_ATTEMPT,
      ].map((status: OrderStatus): Prisma.OrderWhereInput => ({
        currentStatus: status,
        statusLogs: {
          some: { newStatus: status, createdAt: { gte: startDate, lt: endDate } },
        },
      }));
    }

    const groups = await this.prisma.order.groupBy({
      by: ['assignedShipperId', 'currentStatus'],
      where,
      _count: {
        id: true,
      },
      _sum: {
        codAmount: true,
      },
    });

    const statsMap = new Map<string, ShipperPerformanceStat>();

    for (const g of groups) {
      if (!g.assignedShipperId) continue;
      const sid = String(g.assignedShipperId);

      if (!statsMap.has(sid)) {
        statsMap.set(sid, {
          shipperId: sid,
          totalAssigned: 0,
          totalDelivered: 0,
          totalFailed: 0,
          totalCodCollected: 0,
        });
      }

      const stat = statsMap.get(sid)!;
      const count = g._count.id;
      const status = g.currentStatus;

      if (
        status === ORDER_STATUS.DELIVERED ||
        status === ORDER_STATUS.OUT_FOR_DELIVERY ||
        status === ORDER_STATUS.FAILED_ATTEMPT
      ) {
        stat.totalAssigned += count;
      }

      if (status === ORDER_STATUS.DELIVERED) {
        stat.totalDelivered += count;
        stat.totalCodCollected += Number(g._sum.codAmount ?? 0);
      } else if (status === ORDER_STATUS.FAILED_ATTEMPT) {
        stat.totalFailed += count;
      }
    }

    return Array.from(statsMap.values());
  }
}
