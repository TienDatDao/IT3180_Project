# 01 · Giữ nguyên dữ liệu khi khởi động lại

Trước đây Render bật `AUTO_SEED` và container chạy script xóa dữ liệu trong tám bảng mỗi lần khởi động. Đơn, lịch sử vận chuyển và đối soát đều có thể bị mất.

Entrypoint đã bỏ hẳn bước nạp mẫu, kể cả khi biến cũ vẫn còn trên máy chủ. Lệnh `npm run db:seed` từ chối môi trường production, bỏ qua CSDL đã có dữ liệu và chỉ tạo dữ liệu mẫu trong một giao dịch trên CSDL trống. Thư mục kiểm thử cục bộ được loại khỏi Docker build.

Hai kiểm thử trong `tests/infrastructure/deployment.test.ts` đạt. Trên PostgreSQL 16 tạm, lần chạy đầu tạo 5 đơn và lần thứ hai bỏ qua nạp mẫu. Chưa triển khai lên Render. Bản sửa ngăn việc xóa mới và không khôi phục dữ liệu đã mất trước đó.
