/**
 * @file prisma-cod-settlement.repository.ts
 * @description Hiện thực hóa hợp đồng ICODSettlementRepository quản lý Phiên đối soát COD (UC22).
 * @module infrastructure/database/repositories
 */

import { PrismaClient, Prisma } from '@prisma/client';
import {
  type ICODSettlementRepository,
  CODSettlement,
  COD_SETTLEMENT_STATUS,
  type CODSettlementDetail,
  type CODSettlementStatus,
} from '../../../domain';
import { prisma as defaultPrisma } from '../prisma/client';
import { CODSettlementMapper, toBigInt } from '../mappers';

/**
 * Repository quản lý Phiên nộp và Đối soát Tiền thu hộ COD giữa Shipper và Quản lý trạm.
 */
export class PrismaCODSettlementRepository implements ICODSettlementRepository {
  private readonly prisma: PrismaClient;

  /**
   * Khởi tạo Repository với PrismaClient instance.
   * @param {PrismaClient} prismaClient Tùy chọn truyền instance khác
   */
  constructor(prismaClient: PrismaClient = defaultPrisma) {
    this.prisma = prismaClient;
  }

  /**
   * Tìm phiên đối soát theo ID.
   * @param {string | number} id ID phiên đối soát
   * @returns {Promise<CODSettlement | null>}
   */
  public async findById(id: string | number): Promise<CODSettlement | null> {
    const bigId = toBigInt(id);
    if (!bigId) return null;

    const raw = await this.prisma.cODSettlement.findUnique({
      where: { id: bigId },
      include: { details: true },
    });

    return raw ? CODSettlementMapper.toDomain(raw) : null;
  }

  /**
   * Tìm phiên đối soát theo Mã định danh duy nhất (ví dụ: 'COD-20261029-01').
   * @param {string} settlementCode Mã phiên
   * @returns {Promise<CODSettlement | null>}
   */
  public async findByCode(settlementCode: string): Promise<CODSettlement | null> {
    const raw = await this.prisma.cODSettlement.findUnique({
      where: { settlementCode: settlementCode.trim().toUpperCase() },
      include: { details: true },
    });

    return raw ? CODSettlementMapper.toDomain(raw) : null;
  }

  /**
   * Lấy danh sách các phiên nộp tiền của một Shipper cụ thể.
   * Tối ưu hóa bằng chỉ mục @@index([shipperId, status]).
   *
   * @param {string | number} shipperId ID của Shipper
   * @param {CODSettlementStatus} status Trạng thái lọc
   * @returns {Promise<CODSettlement[]>}
   */
  public async findByShipper(
    shipperId: string | number,
    status?: CODSettlementStatus
  ): Promise<CODSettlement[]> {
    const bigShipperId = toBigInt(shipperId);
    if (!bigShipperId) return [];

    const where: Prisma.CODSettlementWhereInput = {
      shipperId: bigShipperId,
    };
    if (status) where.status = status;

    const rawList = await this.prisma.cODSettlement.findMany({
      where,
      include: { details: true },
      orderBy: { createdAt: 'desc' },
    });

    return rawList.map(CODSettlementMapper.toDomain);
  }

  /**
   * Lấy danh sách các phiên nộp tiền tại một Trạm.
   * Tối ưu hóa bằng chỉ mục @@index([hubId, status]).
   *
   * @param hubId ID của trạm hoặc null khi quản trị viên xem toàn quốc.
   * @param {CODSettlementStatus} status Trạng thái lọc
   * @returns {Promise<CODSettlement[]>}
   * @throws Khi truy vấn dữ liệu thất bại.
   */
  public async findByHub(
    hubId: string | number | null,
    status?: CODSettlementStatus
  ): Promise<CODSettlement[]> {
    const where: Prisma.CODSettlementWhereInput = {};
    if (hubId !== null) {
      const bigHubId = toBigInt(hubId);
      if (!bigHubId) return [];
      where.hubId = bigHubId;
    }
    if (status) where.status = status;

    const rawList = await this.prisma.cODSettlement.findMany({
      where,
      include: { details: true },
      orderBy: { createdAt: 'desc' },
    });

    return rawList.map(CODSettlementMapper.toDomain);
  }

  /**
   * Khóa theo thứ tự ID để các phiên có đơn giao nhau chờ nhau theo cùng thứ tự.
   * @param tx Giao dịch đang tạo phiên.
   * @param details Dòng thu hộ cần kiểm tra.
   * @returns Hoàn tất khi từng đơn đều chưa có trong phiên đang xử lý hoặc đã duyệt.
   * @throws Error nếu đơn trùng, không tồn tại hoặc không được nộp lại.
   */
  private async lockUnsettledOrders(
    tx: Prisma.TransactionClient,
    details: readonly CODSettlementDetail[]
  ): Promise<void> {
    if (details.length === 0) return;
    const ids: bigint[] = details.map((detail: CODSettlementDetail): bigint => BigInt(detail.getOrderId()));
    if (new Set(ids).size !== ids.length) {
      throw new Error('Mỗi đơn hàng chỉ được xuất hiện một lần trong phiên nộp COD');
    }
    const locked: { id: bigint }[] = await tx.$queryRaw`
      SELECT id FROM orders WHERE id IN (${Prisma.join(ids)}) ORDER BY id FOR UPDATE
    `;
    if (locked.length !== ids.length) throw new Error('Có đơn hàng không còn tồn tại');

    // Ở READ COMMITTED, truy vấn mới nhìn thấy phiên vừa ghi sau khi đã chờ khóa.
    const conflict = await tx.cODSettlementDetail.findFirst({
      where: {
        orderId: { in: ids },
        settlement: { status: { not: COD_SETTLEMENT_STATUS.REJECTED } },
      },
      select: { orderId: true },
    });
    if (conflict) {
      throw new Error(`Đơn hàng ID "${conflict.orderId}" đã nằm trong một phiên nộp COD đang xử lý hoặc đã hoàn tất đối soát`);
    }
  }

  /**
   * Lưu hoặc cập nhật phiên đối soát COD trong 1 transaction ACID cùng với bảng chi tiết.
   *
   * @param {CODSettlement} settlement Thực thể CODSettlement
   * @returns {Promise<CODSettlement>}
   * @throws Error nếu phiên đã xử lý, có xung đột đơn hàng hoặc ghi dữ liệu thất bại.
   */
  public async save(settlement: CODSettlement): Promise<CODSettlement> {
    const settlementId = settlement.getId();

    return await this.prisma.$transaction(async (tx: Prisma.TransactionClient): Promise<CODSettlement> => {
      let rawResult;

      if (settlementId) {
        rawResult = await tx.cODSettlement.update({
          where: { id: BigInt(settlementId), status: COD_SETTLEMENT_STATUS.PENDING },
          data: CODSettlementMapper.toPersistenceUpdate(settlement),
          include: { details: true },
        });
      } else {
        await this.lockUnsettledOrders(tx, settlement.getDetails());
        const createData = CODSettlementMapper.toPersistenceCreate(settlement);
        const createdHeader = await tx.cODSettlement.create({
          data: createData,
        });

        // Nếu có danh sách chi tiết đơn nộp kèm theo
        const details = settlement.getDetails();
        if (details.length > 0) {
          const detailRows = CODSettlementMapper.toPersistenceDetails(
            String(createdHeader.id),
            details
          );
          await tx.cODSettlementDetail.createMany({
            data: detailRows,
          });
        }

        rawResult = await tx.cODSettlement.findUniqueOrThrow({
          where: { id: createdHeader.id },
          include: { details: true },
        });
      }

      return CODSettlementMapper.toDomain(rawResult);
    }, { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted });
  }

  /**
   * Kiểm tra xem các đơn hàng đã nằm trong phiên đối soát đang hoạt động (PENDING hoặc CONFIRMED) hay chưa.
   * Chống gian lận nộp trùng tiền COD (Double-Spending) và xử lý Race Condition cấp CSDL.
   *
   * @param {(string | number)[]} orderIds Danh sách ID các đơn hàng cần kiểm tra
   * @returns {Promise<string[]>} Danh sách các ID đơn hàng đã bị khóa trong phiên đối soát khác
   */
  public async hasOrdersInActiveSettlement(
    orderIds: (string | number)[]
  ): Promise<string[]> {
    const bigOrderIds = orderIds.map(toBigInt).filter((id): id is bigint => id !== null);
    if (bigOrderIds.length === 0) return [];

    const activeDetails = await this.prisma.cODSettlementDetail.findMany({
      where: {
        orderId: { in: bigOrderIds },
        settlement: {
          status: { not: COD_SETTLEMENT_STATUS.REJECTED },
        },
      },
      select: {
        orderId: true,
      },
    });

    return activeDetails.map((d) => String(d.orderId));
  }
}
