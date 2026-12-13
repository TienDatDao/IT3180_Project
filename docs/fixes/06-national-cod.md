# Tính COD trên toàn mạng và từng bưu cục

Nhánh `fix/06-national-cod` sửa UC21. Trước đây báo cáo cộng tiền của những shipper đang hoạt động tại trạm đã chọn. Admin xem toàn quốc luôn thấy 0 đồng và phần dự kiến thu cũng luôn bằng 0.

## Thay đổi

Dashboard lấy số đơn và số tiền từ cùng một truy vấn tổng hợp. Tổng tiền không phụ thuộc trạng thái tài khoản của shipper. Quyền xem dữ liệu theo trạm được giữ nguyên.

- **Đã thu** gồm COD của đơn đã giao và đã thanh toán, bao gồm cả tiền đã đối soát.
- **Dự kiến thu thêm** gồm COD chưa thanh toán của đơn mới, đang ở kho, đang giao hoặc chờ giao lại. Đơn hủy và chuyển hoàn không làm tăng dự kiến thu.

## Kiểm tra

TC-05.01.02 mô phỏng hai trạm. Toàn quốc thu 420.000 đồng, còn dự kiến thu 140.000 đồng. Quản lý trạm A thấy lần lượt 300.000 đồng và 50.000 đồng dù yêu cầu lọc trạm B.

Đã chạy 34 bài kiểm thử về COD, DTO và Server Actions. TypeScript và 5 vòng kiểm tra kiến trúc đều đạt. Tại bước kiểm tra nhánh này, chưa kiểm tra trình duyệt và PostgreSQL thật.
