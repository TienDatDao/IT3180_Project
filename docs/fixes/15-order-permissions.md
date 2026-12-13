# Đồng bộ quyền nhập lô và hủy đơn của nhân viên kho

**Vấn đề.** UC13 và UC14 cho nhân viên kho thao tác tại trạm mình, nhưng Server Actions chỉ cho phép quản lý và Admin.

**Thay đổi.** Hai thao tác dùng cùng nhóm quyền với tạo và sửa đơn. Hệ thống vẫn xác thực nội dung nhập, lý do hủy, phạm vi bưu cục và trạng thái. Shipper không được hủy hay nhập đơn.

**Kiểm chứng.** Kiểm tra TC-03.04.04 và TC-03.05.05 qua Server Actions với kho dữ liệu trong bộ nhớ. TypeScript và cả 5 vòng kiểm tra kiến trúc đều đạt. Chưa kiểm tra trình duyệt hoặc PostgreSQL trên nhánh này.

Xem [UC14](../specs/F03-order-management.md) và `TC-03.05.05` trong [ma trận truy vết](../specs/traceability-matrix.md).
