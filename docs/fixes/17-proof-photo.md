# 17 · Ảnh xác nhận giao hàng

Đã thay URL ảnh mẫu bằng bộ chọn ảnh của thiết bị, hỗ trợ chụp ảnh trên điện thoại có tùy chọn camera. Máy chủ kiểm tra tệp, chuẩn hóa thành JPEG, loại bỏ metadata và lưu trong PostgreSQL cùng giao dịch ghi trạng thái và nhật ký. Đơn cũ vẫn hỗ trợ URL hợp lệ. Khách tra cứu công khai không có quyền xem ảnh.

Khi triển khai cần đồng bộ schema để bổ sung bảng `delivery_proofs` và chạy `npm run db:generate`. Ảnh dùng thêm dung lượng PostgreSQL. Giới hạn tệp đầu vào 5 MiB, cạnh dài tối đa 1920 px sau xử lý.

TC-04.03.05 kiểm tra thiếu tệp, tệp hỏng, chuyển đổi PNG sang JPEG, quyền xem ảnh và từ chối phiên chưa đăng nhập. Cần xác minh camera trên thiết bị thật khi nghiệm thu.
