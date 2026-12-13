'use server';

/**
 * @file cod.actions.ts
 * @description Server Actions cho phân hệ Thống kê Hiệu suất & Quản lý Đối soát Tiền COD (UC21, UC22).
 * Thống kê KPI trạm, Shipper nộp tiền COD cuối ca và Quản lý trạm duyệt đối soát tiền mặt.
 * @module presentation/actions/cod.actions
 */

import { USER_ROLE, type CODSettlement, type Hub } from '../../domain';
import { ListUnsettledUseCase, type UnsettledPage } from '../../application/use-cases/cod/list-unsettled.use-case';
import {
  GetHubStatisticsQuerySchema,
  CreateCODSettlementInputSchema,
  ReviewCODSettlementInputSchema,
  type GetHubStatisticsQueryDTO,
  type HubStatisticsOutputDTO,
  type CreateCODSettlementInputDTO,
  type ReviewCODSettlementInputDTO,
  type CODSettlementDTO,
} from '../../application/dtos/cod.dto';
import type { Result } from '../../application/interfaces';
import { failure, isFailure, success } from '../../application/interfaces';
import { appContainer } from '../../infrastructure/di';
import { requireAuth, getEffectiveHubId } from './session.helper';
import { parseActionInput } from './form-parser.helper';
import { formatZodFailure, safeRevalidatePath } from './action-utils.helper';

/** Các vai trò quản trị có quyền xem thống kê và duyệt đối soát */
const COD_MANAGEMENT_ROLES = [USER_ROLE.ADMIN, USER_ROLE.HUB_MANAGER];

/**
 * @param page Số trang danh sách đơn chưa nộp.
 * @returns Đơn đủ điều kiện theo phiên hiện tại.
 * @throws Nếu không thể kiểm tra phiên.
 */
export async function listUnsettledAction(page: number): Promise<Result<UnsettledPage, string>> {
  const session = await requireAuth([USER_ROLE.SHIPPER]);
  if (isFailure(session)) return failure(session.error);
  return new ListUnsettledUseCase(appContainer.orderRepository).execute(session.data, page);
}

/**
 * Server Action: Báo cáo & Thống kê hiệu suất trạm và KPI giao hàng của Shipper (UC21).
 *
 * @param {GetHubStatisticsQueryDTO} query Tham số lọc trạm và khoảng thời gian
 * @returns {Promise<Result<HubStatisticsOutputDTO, string>>}
 */
export async function getHubStatisticsAction(
  query: GetHubStatisticsQueryDTO
): Promise<Result<HubStatisticsOutputDTO, string>> {
  try {
    const sessionRes = await requireAuth(COD_MANAGEMENT_ROLES);
    if (isFailure(sessionRes)) {
      return failure(sessionRes.error);
    }

    const parsed = GetHubStatisticsQuerySchema.safeParse(query);
    if (!parsed.success) {
      return formatZodFailure(parsed.error);
    }

    const effectiveHubId =
      parsed.data.hubId ?? (await getEffectiveHubId(sessionRes.data)) ?? undefined;

    const result = await appContainer.cod.getHubStatistics().execute(
      { ...parsed.data, hubId: effectiveHubId },
      sessionRes.data
    );

    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Lỗi khi tải báo cáo thống kê';
    return failure(`Không thể tải báo cáo thống kê: ${message}`);
  }
}

/**
 * Server Action: Tạo phiên nộp tiền COD cuối ca (Shipper bàn giao tiền) (UC22).
 * Chạy trong transaction ACID gom các đơn DELIVERED đã thu tiền để bàn giao.
 *
 * @param {CreateCODSettlementInputDTO | FormData} input Trạm, danh sách đơn và ghi chú
 * @returns {Promise<Result<CODSettlementOutputDTO, string>>}
 */
export async function createCODSettlementAction(
  input: CreateCODSettlementInputDTO | FormData
): Promise<Result<CODSettlementDTO, string>> {
  try {
    const sessionRes = await requireAuth();
    if (isFailure(sessionRes)) {
      return failure(sessionRes.error);
    }

    const rawData = parseActionInput(input);
    if (!rawData.hubId && sessionRes.data.hubId) {
      rawData.hubId = String(sessionRes.data.hubId);
    }
    const parsed = CreateCODSettlementInputSchema.safeParse(rawData);
    if (!parsed.success) {
      return formatZodFailure(parsed.error);
    }

    const result = await appContainer.cod.createCODSettlement().execute(
      parsed.data,
      sessionRes.data
    );

    if (result.success) {
      safeRevalidatePath('/hub/cod-settlements');
      safeRevalidatePath('/shipper/cod-settlement');
    }

    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Lỗi khi tạo phiên nộp tiền COD';
    return failure(`Tạo phiên nộp tiền COD thất bại: ${message}`);
  }
}

/**
 * Server Action: Duyệt hoặc Từ chối phiên nộp tiền COD (Quản lý trạm đối soát) (UC22).
 *
 * @param {ReviewCODSettlementInputDTO | FormData} input ID phiên, hành động CONFIRM/REJECT và lý do từ chối
 * @returns {Promise<Result<CODSettlementOutputDTO, string>>}
 */
export async function reviewCODSettlementAction(
  input: ReviewCODSettlementInputDTO | FormData
): Promise<Result<CODSettlementDTO, string>> {
  try {
    const sessionRes = await requireAuth(COD_MANAGEMENT_ROLES);
    if (isFailure(sessionRes)) {
      return failure(sessionRes.error);
    }

    const rawData = parseActionInput(input);
    const parsed = ReviewCODSettlementInputSchema.safeParse(rawData);
    if (!parsed.success) {
      return formatZodFailure(parsed.error);
    }

    const result = await appContainer.cod.reviewCODSettlement().execute(
      parsed.data,
      sessionRes.data
    );

    if (result.success) {
      safeRevalidatePath('/hub/cod-settlements');
      safeRevalidatePath('/shipper/cod-settlement');
    }

    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Lỗi khi duyệt đối soát COD';
    return failure(`Duyệt đối soát COD thất bại: ${message}`);
  }
}

/**
 * Server Action: Lấy danh sách các phiên nộp tiền COD tại trạm (UC22).
 *
 * @param {string} [hubId] ID trạm
 * @returns {Promise<Result<CODSettlementDTO[], string>>}
 */
export async function getCODSettlementsListAction(
  hubId?: string
): Promise<Result<CODSettlementDTO[], string>> {
  try {
    const sessionRes = await requireAuth(COD_MANAGEMENT_ROLES);
    if (isFailure(sessionRes)) {
      return failure(sessionRes.error);
    }

    const scope = await getEffectiveHubId(sessionRes.data);
    const admin = sessionRes.data.role === USER_ROLE.ADMIN;
    if (!admin && !scope) return failure('Tài khoản chưa được gán bưu cục.');
    const targetHubId = scope ?? (hubId?.trim() || null);
    const settlements = await appContainer.codSettlementRepository.findByHub(targetHubId);
    const hubIds = [...new Set(settlements.map((s: CODSettlement): string => String(s.getHubId())))];
    const hubs = hubIds.length ? await appContainer.hubRepository.findByIds(hubIds) : [];
    const hubNames = new Map(hubs.map((h: Hub): [string, string] => [String(h.getId()), h.getName()]));
    const items: CODSettlementDTO[] = settlements.map((s: CODSettlement): CODSettlementDTO => ({
      id: String(s.getId() ?? ''),
      settlementCode: s.getSettlementCode(),
      hubId: String(s.getHubId()),
      hubName: hubNames.get(String(s.getHubId())),
      shipperId: String(s.getShipperId()),
      managerId: s.getManagerId() ? String(s.getManagerId()) : null,
      totalCodAmount: s.getTotalCodAmount().getAmount(),
      totalOrdersCount: s.getTotalOrdersCount(),
      status: s.getStatus(),
      notes: s.getNotes(),
      settledAt: s.getSettledAt(),
      createdAt: s.getCreatedAt(),
      details: s.getDetails().map((d) => ({
        id: String(d.getId() ?? ''),
        orderId: String(d.getOrderId()),
        trackingCode: '',
        codCollected: d.getCodCollected().getAmount(),
      })),
    }));

    return success(items);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Lỗi khi tải danh sách phiên đối soát';
    return failure(`Không thể tải danh sách phiên đối soát: ${message}`);
  }
}
