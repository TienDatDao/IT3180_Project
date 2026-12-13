# Hiện địa chỉ chi tiết và ghi chú trên danh sách đi giao

**Vấn đề.** Shipper chỉ thấy quận và tỉnh nên phải hỏi thêm số nhà hoặc tên đường. Ghi chú luôn trống.

**Thay đổi.** Dữ liệu đơn hàng trả về địa chỉ đầy đủ theo cách ghép địa chỉ của hệ thống và ghi chú đã lưu. Màn hình lấy trực tiếp các trường này sau khi lọc theo shipper.

**Kiểm chứng.** Kiểm tra kết quả của hai shipper với cùng một đơn trong bộ nhớ và các trường hợp định dạng địa chỉ. TypeScript và cả 5 vòng kiểm tra kiến trúc đều đạt. Chưa chạy thử trên thiết bị di động và PostgreSQL trong nhánh này.

Xem [UC17](../specs/F04-shipment-operations.md) và `TC-04.03.04` trong [ma trận truy vết](../specs/traceability-matrix.md).
