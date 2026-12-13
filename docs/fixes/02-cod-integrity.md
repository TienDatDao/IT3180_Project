# Ngăn tính trùng tiền khi nộp COD

Nhánh `fix/02-cod-integrity` sửa UC22. Trước đây một đơn 300.000 đồng xuất hiện hai lần có thể tạo phiếu 600.000 đồng. Hai lần gửi đồng thời cũng có thể cùng vượt qua lần kiểm tra đầu tiên.

## Thay đổi

- DTO từ chối danh sách chứa ID trùng. Use case còn so sánh khóa đơn trả về từ kho dữ liệu trước khi cộng tiền.
- Trong giao dịch PostgreSQL, hệ thống khóa các đơn theo thứ tự ID và kiểm tra lại các phiếu có hiệu lực trước khi ghi. Gặp xung đột, hệ thống hủy toàn bộ giao dịch.
- Quản lý chỉ có thể duyệt hoặc từ chối phiếu đang chờ. Đơn trong phiếu đã từ chối có thể nộp lại.

## Kiểm tra

Đã chạy 33 bài kiểm thử về COD, DTO và Server Actions, kiểm tra TypeScript và 5 vòng kiểm tra kiến trúc. Tất cả đều đạt.

Đã thêm TC-05.02.04 cho hai giao dịch đồng thời, từ chối và nộp lại trong `tests/infrastructure/repositories.test.ts`. Bài này cần PostgreSQL với dữ liệu kiểm thử riêng và chưa chạy ở bước kiểm tra cục bộ.

Thay đổi chỉ áp dụng cho giao dịch mới. Các phiếu cũ có dòng trùng cần được đối chiếu riêng trước khi điều chỉnh.
