# 17 · Ảnh xác nhận giao hàng

Đã thay URL ảnh mẫu bằng bộ chọn ảnh của thiết bị, hỗ trợ chụp ảnh trên điện thoại có tùy chọn camera. Máy chủ kiểm tra tệp, chuẩn hóa thành JPEG, loại bỏ metadata và lưu trong PostgreSQL cùng giao dịch ghi trạng thái và nhật ký. Đơn cũ vẫn hỗ trợ URL hợp lệ. Khách tra cứu công khai không có quyền xem ảnh.

Khi triển khai cần đồng bộ schema để bổ sung bảng `delivery_proofs` và chạy `npm run db:generate`. Ảnh dùng thêm dung lượng PostgreSQL. Giới hạn tệp đầu vào 5 MiB, cạnh dài tối đa 1920 px sau xử lý.

TC-04.03.05 kiểm tra thiếu tệp, tệp hỏng, chuyển đổi PNG sang JPEG, quyền xem ảnh và từ chối phiên chưa đăng nhập. Cần xác minh camera trên thiết bị thật khi nghiệm thu.

Khi kiểm thử bản standalone trên Windows, Next.js đã bỏ sót hai DLL của libvips. Cấu hình mới đưa các thư viện cần thiết của nền tảng vào gói máy chủ. Chỉ tải Sharp khi xử lý tệp để màn điều phối không cần nạp bộ xử lý ảnh. Sau khi build, hãy chạy máy chủ standalone và thử gửi ảnh từ màn giao hàng.
