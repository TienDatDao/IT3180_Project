# Chuyển hoàn khi khách từ chối đúng lần giao cuối

**Vấn đề.** Thao tác báo thất bại tự chuyển đơn sang chờ hoàn khi chạm ngưỡng. Trường hợp khách từ chối lại gọi chuyển hoàn lần nữa, khiến thao tác bị từ chối.

**Thay đổi.** Thực thể đơn hàng chọn trạng thái đích một lần theo số lần giao và lý do thất bại. Kiểm tra trạng thái trước khi tăng bộ đếm. Use case lưu một bản ghi kiểm vết.

**Kiểm chứng.** Đã kiểm tra phân hệ vận chuyển và quy tắc Domain với trường hợp khách từ chối đúng lượt cuối. TypeScript và cả 5 vòng kiểm tra kiến trúc đều đạt. Dùng kho dữ liệu trong bộ nhớ, chưa kiểm tra trên PostgreSQL.

Xem [UC19](../specs/F04-shipment-operations.md) và `TC-04.04.03` trong [ma trận truy vết](../specs/traceability-matrix.md).
