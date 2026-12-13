import type { IUserRepository, User } from '../../../domain';
import { USER_ROLE } from '../../../domain/constants/roles.constant';
import { failure, success, type Result, type SecurityContext } from '../../interfaces';

export interface DispatchShipperDTO {
  readonly id: string;
  readonly name: string;
}

export class GetDispatchShippersUseCase {
  constructor(private readonly users: IUserRepository) {}

  /**
   * Chỉ cung cấp dữ liệu cần để chọn người nhận đơn trong UC16.
   * @param session Ngữ cảnh đã xác thực, gồm bưu cục thao tác hiệu lực.
   * @returns Danh sách tối giản của shipper hoạt động tại bưu cục đã chọn.
   * @throws Không ném lỗi ra ngoài, lỗi nghiệp vụ và truy vấn trả về Result.
   */
  public async execute(session: SecurityContext): Promise<Result<DispatchShipperDTO[]>> {
    if (!session || (session.role !== USER_ROLE.ADMIN && session.role !== USER_ROLE.HUB_MANAGER &&
        session.role !== USER_ROLE.HUB_STAFF)) {
      return failure('Bạn không có quyền điều phối đơn hàng.');
    }
    if (!session.hubId) {
      return failure('Hãy chọn một bưu cục trước khi bàn giao đơn.');
    }
    try {
      const drivers: User[] = await this.users.findActiveShippersByHub(session.hubId);
      return success(drivers.map((driver: User): DispatchShipperDTO => ({
        id: String(driver.getId()),
        name: driver.getFullName(),
      })));
    } catch {
      return failure('Không thể tải danh sách shipper. Vui lòng thử lại.');
    }
  }
}
