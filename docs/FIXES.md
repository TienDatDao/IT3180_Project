# DeliveryHub · 23 bản sửa trên GitHub

Ngày kiểm tra 14/12/2026. Mỗi nhánh `fix/*` xuất phát riêng từ [`1d006b6`](https://github.com/love2206nm/IT3180_Project/commit/1d006b6017308016ef604ca1eda2473608503bff). Mỗi dòng dưới đây liên kết tới mã nguồn của nhánh và báo cáo riêng. Các thay đổi được đưa lên [fork của TienDatDao](https://github.com/TienDatDao/IT3180_Project). Nhánh `main` được giữ nguyên.

Để chạy thử toàn bộ, chọn [`integration/deliveryhub-fixes`](https://github.com/TienDatDao/IT3180_Project/tree/integration/deliveryhub-fixes). Nhánh này đã giải quyết xung đột khi ghép mã, tệp khóa phụ thuộc, kiểm thử và [ma trận truy vết](./specs/traceability-matrix.md). Riêng báo cáo COD, tổng lũy kế lấy một lần từ các đơn hàng. Bộ lọc ngày chỉ tác động đến xếp hạng shipper.

## Vấn đề và cách xử lý

| Nhánh riêng | Vấn đề | Thay đổi | Báo cáo |
|---|---|---|---|
| [`fix/01-safe-deployment`](https://github.com/TienDatDao/IT3180_Project/tree/fix/01-safe-deployment) | Khởi động lại có thể xóa đơn và nhật ký. | Bỏ tự nạp mẫu. Lệnh seed chỉ ghi vào CSDL trống ngoài production. | [Chi tiết](./fixes/01-safe-deployment.md) |
| [`fix/02-cod-integrity`](https://github.com/TienDatDao/IT3180_Project/tree/fix/02-cod-integrity) | Một đơn bị cộng nhiều lần hoặc nộp trong hai phiếu đồng thời. | Từ chối ID trùng, khóa đơn trong giao dịch và cho phép nộp lại sau khi từ chối. | [Chi tiết](./fixes/02-cod-integrity.md) |
| [`fix/03-dispatch-roles`](https://github.com/TienDatDao/IT3180_Project/tree/fix/03-dispatch-roles) | Nhân viên kho không chọn được shipper. | Chỉ tải danh sách shipper hoạt động tại trạm của phiên đăng nhập. | [Chi tiết](./fixes/03-dispatch-roles.md) |
| [`fix/04-profile-data`](https://github.com/TienDatDao/IT3180_Project/tree/fix/04-profile-data) | Hồ sơ điền sẵn tên và số điện thoại sai. | Hiển thị họ tên và điện thoại đã lưu trước khi sửa. | [Chi tiết](./fixes/04-profile-data.md) |
| [`fix/05-import-audit`](https://github.com/TienDatDao/IT3180_Project/tree/fix/05-import-audit) | Lịch sử nhập lô ghi nhầm người thực hiện, trạm và trạng thái. | Ghi nhận người nhập từ phiên và dữ liệu từng đơn trong giao dịch. | [Chi tiết](./fixes/05-import-audit.md) |
| [`fix/06-national-cod`](https://github.com/TienDatDao/IT3180_Project/tree/fix/06-national-cod) | COD toàn quốc và dự kiến thu hiển thị 0. | Tính tiền theo đơn và trạng thái thanh toán trong đúng phạm vi. | [Chi tiết](./fixes/06-national-cod.md) |
| [`fix/07-third-attempt`](https://github.com/TienDatDao/IT3180_Project/tree/fix/07-third-attempt) | Khách từ chối ở lần giao cuối khiến đơn chuyển hoàn hai lần. | Chỉ đổi trạng thái và ghi log một lần. | [Chi tiết](./fixes/07-third-attempt.md) |
| [`fix/08-logout-revocation`](https://github.com/TienDatDao/IT3180_Project/tree/fix/08-logout-revocation) | Đăng xuất chỉ xóa cookie. | Thu hồi định danh phiên đến khi hết hạn trong tiến trình máy chủ. | [Chi tiết](./fixes/08-logout-revocation.md) |
| [`fix/09-strict-order-types`](https://github.com/TienDatDao/IT3180_Project/tree/fix/09-strict-order-types) | Bảng danh sách đòi dữ liệu chỉ có ở chi tiết đơn. | Bật TypeScript strict, dùng đúng kiểu dữ liệu của từng màn hình. | [Chi tiết](./fixes/09-strict-order-types.md) |
| [`fix/10-daily-kpi`](https://github.com/TienDatDao/IT3180_Project/tree/fix/10-daily-kpi) | Xếp hạng hôm nay tính cả lịch sử. | Dùng thời điểm ghi nhận trạng thái và ngày Việt Nam, tách khỏi tổng COD lũy kế. | [Chi tiết](./fixes/10-daily-kpi.md) |
| [`fix/11-shipper-address`](https://github.com/TienDatDao/IT3180_Project/tree/fix/11-shipper-address) | Shipper thiếu địa chỉ và ghi chú. | Hiển thị thông tin giao hàng cho đúng người được phân công. | [Chi tiết](./fixes/11-shipper-address.md) |
| [`fix/12-hub-selection`](https://github.com/TienDatDao/IT3180_Project/tree/fix/12-hub-selection) | Admin thao tác nhầm trạm khi đang xem toàn quốc. | Yêu cầu chọn trạm hoạt động cho nghiệp vụ kho. Vẫn cho xem COD toàn quốc. | [Chi tiết](./fixes/12-hub-selection.md) |
| [`fix/13-file-import`](https://github.com/TienDatDao/IT3180_Project/tree/fix/13-file-import) | Nhập đơn chỉ nhận JSON. | Thêm xem trước và kiểm tra CSV UTF-8, trang đầu của XLSX. Giới hạn 2 MiB và 200 đơn. | [Chi tiết](./fixes/13-file-import.md) |
| [`fix/14-unsettled-cod`](https://github.com/TienDatDao/IT3180_Project/tree/fix/14-unsettled-cod) | Đơn đã nộp vẫn xuất hiện, đơn cũ bị bỏ sót. | Lọc theo trạm, shipper và phiếu đang có hiệu lực trước khi phân trang. | [Chi tiết](./fixes/14-unsettled-cod.md) |
| [`fix/15-order-permissions`](https://github.com/TienDatDao/IT3180_Project/tree/fix/15-order-permissions) | Nhân viên kho không thể hủy đơn hoặc nhập lô. | Đồng bộ quyền với phạm vi trạm và điều kiện trạng thái. | [Chi tiết](./fixes/15-order-permissions.md) |
| [`fix/16-staff-pagination`](https://github.com/TienDatDao/IT3180_Project/tree/fix/16-staff-pagination) | Danh bạ chỉ hiển thị nhóm nhân viên đầu tiên. | Phân trang trên máy chủ với thứ tự ổn định. | [Chi tiết](./fixes/16-staff-pagination.md) |
| [`fix/17-proof-photo`](https://github.com/TienDatDao/IT3180_Project/tree/fix/17-proof-photo) | Xác nhận giao hàng dùng ảnh mẫu. | Kiểm tra ảnh, lưu JPEG cùng giao dịch và kiểm soát quyền đọc. Đóng gói libvips cho standalone. | [Chi tiết](./fixes/17-proof-photo.md) |
| [`fix/18-cod-filter`](https://github.com/TienDatDao/IT3180_Project/tree/fix/18-cod-filter) | Lọc COD và cộng tiền riêng từng trang. | Tính tổng và lọc trên toàn bộ tập kết quả trước khi phân trang. | [Chi tiết](./fixes/18-cod-filter.md) |
| [`fix/19-public-tracking`](https://github.com/TienDatDao/IT3180_Project/tree/fix/19-public-tracking) | Tra cứu công khai chứa ghi chú nội bộ. | Loại ghi chú khỏi kết quả công khai, giữ nguyên nhật ký nội bộ. | [Chi tiết](./fixes/19-public-tracking.md) |
| [`fix/20-demo-codes`](https://github.com/TienDatDao/IT3180_Project/tree/fix/20-demo-codes) | Mã gợi ý không có trong dữ liệu mẫu. | Trang chủ, tra cứu và seed dùng chung danh sách mã. | [Chi tiết](./fixes/20-demo-codes.md) |
| [`fix/21-next-update`](https://github.com/TienDatDao/IT3180_Project/tree/fix/21-next-update) | Phiên bản Next.js cũ làm gián đoạn build. | Cập nhật Next.js lên 16.5.1 và đồng bộ lockfile. | [Chi tiết](./fixes/21-next-update.md) |
| [`fix/22-ci-lifecycle`](https://github.com/TienDatDao/IT3180_Project/tree/fix/22-ci-lifecycle) | CI thiếu kiểm thử vòng đời, kiểm tra kiểu và build. | Bổ sung E2E trên PostgreSQL, TypeScript và build production vào workflow. | [Chi tiết](./fixes/22-ci-lifecycle.md) |
| [`fix/23-app-icon`](https://github.com/TienDatDao/IT3180_Project/tree/fix/23-app-icon) | Trình duyệt báo 404 khi tải biểu tượng. | Thêm SVG cho trang và ICO dự phòng khi mở trực tiếp ảnh giao hàng. | [Chi tiết](./fixes/23-app-icon.md) |

## Kiểm chứng trên nhánh tích hợp

Các báo cáo riêng mô tả kết quả tại thời điểm làm từng nhánh. Kết quả dưới đây dành cho phiên bản đã ghép.

| Hạng mục | Kết quả cục bộ |
|---|---|
| Cài đặt và CSDL | Cài từ lockfile. Prisma tạo client và kiểm tra schema thành công. Nạp mẫu trên schema trống của PostgreSQL 16, chạy lại bỏ qua dữ liệu đã có. |
| `npm run test:unit` | 153/153 đạt, bao gồm kiểm tra hai giao dịch nộp COD đồng thời, từ chối và nộp lại. |
| `npm run test:e2e` | 15/15 đạt, không bỏ qua bài nào. Kiểm tra từ nghiệp vụ tới PostgreSQL. |
| `tsc --noEmit` và `npm run build` | Đạt với strict và bản production standalone. |
| `node scripts/verify_loops.mjs` | Đạt 5/5, không cảnh báo. |
| `npm audit --omit=dev` | Không có cảnh báo cho phụ thuộc production tại thời điểm chạy. |

### Kiểm tra trên trình duyệt

Đã dùng Chrome DevTools MCP trên bản standalone chạy cục bộ với dữ liệu giả lập. Những màn hình đã kiểm tra gồm trang chủ, tra cứu, hồ sơ, bàn giao, danh sách đơn, nhập lô, tổng quan, nhân sự, đối soát, nhập kho, lộ trình và nộp tiền. Ở lần kiểm tra lại sau khi sửa, console không báo lỗi trên các màn hình này và khi mở riêng ảnh giao hàng.

- CSV và XLSX cùng hiển thị bản xem trước, giữ số 0 đầu điện thoại. Chưa gửi lô dữ liệu này vào hệ thống thật.
- Khi gửi ảnh PNG cho đơn thử, đơn chuyển sang đã giao và đã thanh toán. Nhật ký chứa đường dẫn ảnh. Shipper phụ trách đọc được JPEG, còn yêu cầu chưa đăng nhập trả HTTP 404. Tổng COD cần nộp của shipper tăng từ 250.000 đồng lên 350.000 đồng.
- Ba mã gợi ý mở được trang tra cứu trên dữ liệu mẫu. Tên và điện thoại của người nhận được che khi tra cứu.

## Lưu ý khi sử dụng

- Trước khi triển khai bản 17 hoặc nhánh tích hợp, sao lưu CSDL và kiểm tra thay đổi schema trên môi trường thử nghiệm. Cần bổ sung bảng `delivery_proofs` và chạy `npm run db:generate`. Với CSDL thử nghiệm mới, dùng `npm run db:push` theo quy trình của dự án. Ảnh chiếm thêm dung lượng lưu trữ và sao lưu.
- Chỉ chạy seed và các bộ kiểm thử ghi dữ liệu trên CSDL riêng cho phát triển hoặc kiểm thử. Các thay đổi không khôi phục đơn đã mất, sửa log cũ hoặc tự điều chỉnh phiếu COD cũ.
- Danh sách thu hồi phiên đăng nhập nằm trong bộ nhớ của tiến trình và mất khi khởi động lại. Khi chạy nhiều máy chủ cần dùng kho thu hồi dùng chung.
- Việc chụp trực tiếp bằng camera tùy thiết bị và cần thử thêm trên điện thoại thật.
- Chưa chạy GitHub Actions trên máy chủ, chưa triển khai lên Render và chưa gộp vào `main`.
