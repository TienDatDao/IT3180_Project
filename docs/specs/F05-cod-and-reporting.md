# SPEC F05: BÁO CÁO KPI & ĐỐI SOÁT TIỀN COD (REPORTING & COD SETTLEMENT)
**Function ID:** `F05`  
**Phân kỳ:** Sprint 3 *(Đã có codebase & unit/E2E tests sẵn sàng)*  
**Phạm vi Use Case:** `UC21`, `UC22`  
**Tác nhân:** `ADMIN`, `HUB_MANAGER`, `HUB_STAFF` *(xem thống kê / hỗ trợ tạo phiên nộp)*, `SHIPPER` *(tạo phiên nộp COD của bản thân)*  
**Ánh xạ Code:**
- Use Cases: `src/application/use-cases/cod/` (`get-hub-statistics`, `create-cod-settlement`, `review-cod-settlement`)
- DTOs: `src/application/dtos/cod.dto.ts`
- Actions & UI: `src/presentation/actions/cod.actions.ts`, `src/app/(dashboard)/hub/dashboard/page.tsx`, `src/app/(dashboard)/hub/cod-settlements/page.tsx`, `src/app/shipper/cod-settlement/page.tsx`

---

## UC21: Xem thống kê hiệu suất trạm & KPI Shipper

### US-05.01: Thống kê sản lượng đơn theo trạng thái và hiệu suất Shipper tại trạm
> **Với tư cách là** `HUB_MANAGER`, `HUB_STAFF` hoặc `ADMIN`,  
> **Tôi muốn** xem biểu đồ/bảng thống kê số lượng đơn theo từng trạng thái, tỷ lệ giao thành công và tổng COD dự kiến/đã thu,  
> **Để** giám sát hiệu quả vận hành của trạm và từng Shipper.

#### Business Rules (`US-05.01`)
- **BR-05.01.02** COD đã thu gồm đơn đã giao và đã thanh toán. COD còn dự kiến thu gồm đơn chưa thanh toán đang mới tạo, tại kho, đang giao hoặc chờ giao lại. Các khoản này tính theo đơn, kể cả khi không có tài khoản shipper đang hoạt động.
- **BR-05.01.01 (RBAC & Hub Isolation):** `SHIPPER` không được xem báo cáo tài chính/hiệu suất toàn trạm. `HUB_MANAGER` và `HUB_STAFF` bị khóa phạm vi về `securityContext.hubId`.
- **BR-05.01.03** Bảng xếp hạng theo trạm trong ngày Việt Nam (UTC+7) tính mỗi đơn một lần nếu có nhật ký chuyển sang trạng thái hiện tại đang giao, đã giao hoặc giao thất bại trong ngày. Sắp xếp theo tỷ lệ thành công rồi đến số đơn đã giao.

#### Acceptance Criteria (`US-05.01`)
- **AC-05.01.02** Admin chọn toàn quốc thấy tổng của mọi trạm. Báo cáo của quản lý chỉ tính đơn tại trạm mình. Các đơn đã hủy, chờ hoàn hoặc hoàn xong không tăng tiền dự kiến.
- **AC-05.01.01:** *Given* quản lý/nhân viên trạm đã đăng nhập, *When* truy cập thống kê trạm, *Then* hệ thống trả về `statusBreakdown` theo 8 trạng thái, `totalOrders` và danh sách hiệu suất từng Shipper (`shipperPerformance`).
- **AC-05.01.03** Đơn tạo từ hôm trước và giao đúng 0 giờ ngày xem được tính cho shipper. Các đơn giao trước hoặc từ 0 giờ ngày tiếp theo bị loại. Tổng tiền trên thẻ COD vẫn tính lũy kế.

#### Test Cases (`US-05.01`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-05.01.02** | `AC-05.01.02`, `BR-05.01.02` | Kiểm tra tổng hợp hai trạm và lọc theo vai trò | `tests/application/cod_totals.test.ts` |
| **TC-05.01.01** | `AC-05.01.01`, `BR-05.01.01` | Trả về phân rã số lượng đơn theo trạng thái và KPI từng Shipper | `tests/application/cod_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts` |
| **TC-05.01.03** | `AC-05.01.03`, `BR-05.01.03` | Kiểm tra mốc đầu và cuối ngày cùng tổng lũy kế | `tests/application/cod_use_cases.test.ts` |

---

## UC22: Đối soát tiền thu hộ COD

### US-05.02: Tạo phiên nộp tiền COD và duyệt đối soát cuối ca chống Double-Spending
> **Với tư cách là** `SHIPPER` (người nộp) và `HUB_MANAGER` (người duyệt),  
> **Tôi muốn** gom các đơn đã giao thành công có thu COD vào một phiên đối soát (`PENDING`) để Quản lý trạm xác nhận (`CONFIRMED`) hoặc từ chối (`REJECTED`),  
> **Để** kiểm soát dòng tiền mặt minh bạch và chống nộp trùng một đơn hàng nhiều lần.

#### Business Rules (`US-05.02`)
- **BR-05.02.05** Danh sách COD chỉ gồm đơn đã thu đúng trạm, đúng shipper, chưa có phiên đang chờ hoặc đã duyệt. Cho phép nộp lại đơn bị từ chối.
- **BR-05.02.01 (Chống COD Double-Spending):** Một đơn hàng đang nằm trong phiên nộp `PENDING` hoặc đã `CONFIRMED` tuyệt đối không được phép đưa vào phiên nộp mới (`hasOrdersInActiveSettlement`).
- **BR-05.02.04** Mỗi ID đơn chỉ xuất hiện một lần trong một phiếu. Hai phiên nộp đồng thời có chung đơn chỉ được ghi thành công tối đa một phiên. Đơn bị từ chối được phép nộp lại.
- **BR-05.02.02 (Điều kiện đơn hợp lệ trong phiên nộp):** Đơn hàng phải do đúng `effectiveShipperId` giao, đang ở trạng thái `DELIVERED`, có `codAmount > 0`, và số lượng đơn mỗi phiên tối đa `100` đơn (`MAX_SETTLEMENT_BATCH_SIZE = 100`).
- **BR-05.02.03 (Phân quyền duyệt phiên):** Chỉ `ADMIN` hoặc `HUB_MANAGER` cùng trạm mới được `CONFIRM` hoặc `REJECT` phiên đang ở trạng thái `PENDING`. Phiên đã xử lý rồi không thể duyệt lại.

#### Acceptance Criteria (`US-05.02`)
- **AC-05.02.06** Đơn biến mất khỏi danh sách sau khi lập phiếu, không hiện lại khi tải lại trang.
- **AC-05.02.01:** *Given* Shipper chọn danh sách đơn `DELIVERED` có COD chưa đối soát, *When* tạo phiên nộp COD, *Then* hệ thống tạo `CODSettlement` trạng thái `PENDING` cùng `CODSettlementDetail` và tính đúng `totalCodAmount`.
- **AC-05.02.02:** *Given* phiên nộp đang `PENDING`, *When* `HUB_MANAGER` cùng trạm bấm Xác nhận hoặc Từ chối, *Then* trạng thái đổi thành `CONFIRMED` hoặc `REJECTED` và lưu `managerId`.
- **AC-05.02.03:** *Given* đơn đã thuộc phiên `PENDING`/`CONFIRMED`, *When* cố tạo phiên mới chứa đơn đó, *Then* hệ thống từ chối (chống Double-Spending).
- **AC-05.02.04** Phiếu lặp ID bị từ chối toàn bộ trước khi lưu, kể cả khi gọi trực tiếp use case.
- **AC-05.02.05** Hai yêu cầu đồng thời có chung đơn chỉ ghi một phiếu và chi tiết tương ứng. Sau khi quản lý từ chối phiếu đó, shipper có thể nộp lại.

#### Test Cases (`US-05.02`)
| TC ID | Liên kết AC / BR | Mô tả kịch bản kiểm thử | File Test |
| :--- | :--- | :--- | :--- |
| **TC-05.02.01** | `AC-05.02.01`, `AC-05.02.02`, `BR-05.02.02`, `BR-05.02.03` | Tạo phiên đối soát COD, duyệt `CONFIRMED` và từ chối `REJECTED` thành công | `tests/application/cod_use_cases.test.ts`, `tests/e2e/delivery_hub_lifecycle.e2e.test.ts`, `tests/presentation/actions.test.ts` |
| **TC-05.02.05** | `AC-05.02.06`, `BR-05.02.05` | Đơn biến mất khỏi danh sách sau khi lập phiếu, không hiện lại khi tải lại trang. | `tests/infrastructure/repositories.test.ts` |
| **TC-05.02.02** | `AC-05.02.03`, `BR-05.02.01` | Phát hiện đơn hàng đã nằm trong phiên nộp đang xử lý/hoàn tất để chống Double-Spending | `tests/infrastructure/repositories.test.ts` |
| **TC-05.02.03** | `AC-05.02.04`, `BR-05.02.04` | Từ chối phiếu có hai dòng cùng ID đơn | `tests/application/cod_use_cases.test.ts` |
| **TC-05.02.04** | `AC-05.02.05`, `BR-05.02.04` | Hai giao dịch nộp đồng thời và nộp lại sau từ chối | `tests/infrastructure/repositories.test.ts` |
