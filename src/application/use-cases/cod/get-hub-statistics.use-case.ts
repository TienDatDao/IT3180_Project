/**
 * @file get-hub-statistics.use-case.ts
 * @description Use Case Xem thống kê hiệu suất trạm & KPI giao hàng (UC21).
 * Báo cáo số lượng đơn theo trạng thái, tỷ lệ thành công và tổng tiền thu hộ COD.
 * @module application/use-cases/cod
 */

import type { IUseCase } from '../../interfaces/use-case.interface';
import { type Result, success, failure } from '../../interfaces/result.interface';
import type { SecurityContext } from '../../interfaces/security-context.interface';
import type { IOrderRepository } from '../../../domain/interface/repositories/order.repository.interface';
import type { IUserRepository } from '../../../domain/interface/repositories/user.repository.interface';
import {
  type GetHubStatisticsQueryDTO,
  type HubStatisticsOutputDTO,
  type ShipperPerformanceDTO,
} from '../../dtos/cod.dto';
import { ORDER_STATUS, type OrderStatus } from '../../../domain/constants/order-status.constant';
import { USER_ROLE } from '../../../domain/constants/roles.constant';

export class GetHubStatisticsUseCase
  implements IUseCase<GetHubStatisticsQueryDTO, Result<HubStatisticsOutputDTO, string>>
{
  constructor(
    private readonly orderRepository: IOrderRepository,
    private readonly userRepository: IUserRepository
  ) {}

  /**
   * Thực thi lấy báo cáo thống kê hiệu suất trạm và KPI Shipper.
   * Áp dụng nguyên tắc Fail-Closed, RBAC và Hub Isolation.
   *
   * @param query Tiêu chí lọc
   * @param securityContext Ngữ cảnh người dùng
   * @returns {Promise<Result<HubStatisticsOutputDTO, string>>}
   * @throws Không ném ra ngoài. Lỗi kho dữ liệu được trả về dưới dạng thất bại.
   */
  public async execute(
    query: GetHubStatisticsQueryDTO,
    securityContext?: SecurityContext
  ): Promise<Result<HubStatisticsOutputDTO, string>> {
    try {
      // 1. Kiểm tra Fail-Closed
      if (!securityContext) {
        return failure('Yêu cầu không được xác thực. Vui lòng đăng nhập.');
      }

      // 2. Phân quyền RBAC & Cô lập phạm vi dữ liệu trạm
      if (securityContext.role === USER_ROLE.SHIPPER) {
        return failure('Nhân viên giao hàng không có quyền truy cập báo cáo tài chính và hiệu suất trạm');
      }

      let targetHubId = query.hubId;
      if (
        securityContext.role === USER_ROLE.HUB_MANAGER ||
        securityContext.role === USER_ROLE.HUB_STAFF
      ) {
        if (!securityContext.hubId) {
          return failure('Tài khoản nhân sự chưa được gán trạm làm việc trực thuộc');
        }
        targetHubId = securityContext.hubId;
      } else if (securityContext.role !== USER_ROLE.ADMIN) {
        return failure('Bạn không có quyền xem thống kê hiệu suất trạm');
      }

      // 1. Lấy thống kê số lượng đơn theo từng trạng thái
      const statusBreakdown = await this.orderRepository.countByStatus(targetHubId);

      const totalOrders = Object.values(statusBreakdown).reduce((acc, count) => acc + count, 0);

      // 2. Thống kê theo từng Shipper nếu có targetHubId
      const shipperPerformance: ShipperPerformanceDTO[] = [];
      let totalCodExpected = 0;
      let totalCodCollected = 0;

      if (targetHubId) {
        const filterRanking: boolean = Boolean(query.startDate || query.endDate);
        const [shippers, stats, allTime] = await Promise.all([
          this.userRepository.findActiveShippersByHub(targetHubId),
          this.orderRepository.getShipperPerformanceStats(targetHubId, query.startDate, query.endDate),
          filterRanking ? this.orderRepository.getShipperPerformanceStats(targetHubId) : undefined,
        ]);
        for (const item of allTime ?? stats) totalCodCollected += item.totalCodCollected;

        const statMap = new Map<string, typeof stats[number]>();
        for (const st of stats) {
          statMap.set(st.shipperId, st);
        }

        for (const shipper of shippers) {
          const sid = String(shipper.getId()!);
          const st = statMap.get(sid) ?? {
            shipperId: sid,
            totalAssigned: 0,
            totalDelivered: 0,
            totalFailed: 0,
            totalCodCollected: 0,
          };

          if (filterRanking && st.totalAssigned === 0) continue;
          const successRate =
            st.totalAssigned > 0 ? Math.round((st.totalDelivered / st.totalAssigned) * 100) : 0;

          shipperPerformance.push({
            shipperId: sid,
            shipperName: shipper.getFullName(),
            totalAssigned: st.totalAssigned,
            totalDelivered: st.totalDelivered,
            totalFailed: st.totalFailed,
            successRate,
            totalCodCollected: st.totalCodCollected,
          });
        }
        shipperPerformance.sort((a: ShipperPerformanceDTO, b: ShipperPerformanceDTO): number =>
          b.successRate - a.successRate || b.totalDelivered - a.totalDelivered ||
          a.shipperName.localeCompare(b.shipperName, 'vi')
        );
      }

      const output: HubStatisticsOutputDTO = {
        totalOrders,
        statusBreakdown,
        totalCodExpected,
        totalCodCollected,
        shipperPerformance,
      };

      return success(output);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Lỗi hệ thống';
      return failure(`Thống kê hiệu suất trạm thất bại: ${errorMsg}`);
    }
  }
}
