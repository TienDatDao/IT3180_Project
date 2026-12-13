# 23 · Biểu tượng trình duyệt cho DeliveryHub

Khi mở trang chủ trong phiên Chrome mới, trình duyệt tìm biểu tượng mặc định và nhận HTTP 404. Đã thêm biểu tượng kiện hàng ở `src/app/icon.svg` để App Router khai báo đường dẫn tự động cho các trang.

Khi mở trực tiếp ảnh bằng chứng, trình duyệt không có phần head của trang HTML và vẫn hỏi `/favicon.ico`. Tệp `src/app/favicon.ico` cung cấp bản dự phòng của cùng biểu tượng cho trường hợp này.

Để kiểm tra, mở trang chủ trong phiên trình duyệt mới, xem liên kết `rel="icon"` do Next.js tạo, xác nhận tệp trả HTTP 200 và kiểm tra console. Mở riêng một ảnh giao hàng đã có quyền xem và kiểm tra lại yêu cầu `/favicon.ico`. Không thay đổi dữ liệu hay quyền truy cập.
