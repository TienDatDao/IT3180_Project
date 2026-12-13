# 22 · Đưa E2E, TypeScript và production build vào CI

Workflow cũ chỉ chạy unit và integration test. Đã bổ sung kiểm thử vòng đời với PostgreSQL, kiểm tra kiểu và build production. Chạy tuần tự để tránh tranh chấp dữ liệu kiểm thử. Nếu không kết nối được DB trong CI, bộ E2E báo lỗi thay vì bỏ qua.

Trên PostgreSQL 16 dành riêng cho kiểm thử, cả 15 bài E2E đều đạt. Bộ này kiểm tra từ use case đến cơ sở dữ liệu. Kiểm tra trình duyệt vẫn là bước riêng. Workflow chạy trên PR vào main, khi push vào main hoặc khi kích hoạt thủ công sau khi workflow đã có trên nhánh mặc định.
