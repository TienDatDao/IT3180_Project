# Nhân viên kho chọn được shipper khi bàn giao đơn

**Vấn đề.** Màn bàn giao dùng danh bạ nhân viên dành cho quản lý. Người có quyền điều phối kho không tải được danh sách shipper.

**Thay đổi.** Truy vấn riêng theo trạm trong phiên chỉ trả mã và tên của shipper đang hoạt động. Màn hình phân biệt danh sách rỗng với lỗi tải và yêu cầu Admin chọn một trạm. Quyền xem danh bạ nhân sự giữ nguyên.

**Kiểm chứng.** 11 bài kiểm thử điều phối và quyền truy cập đã đạt với kho dữ liệu trong bộ nhớ. TypeScript và cả 5 vòng kiểm tra kiến trúc đều đạt. Kiểm thử trên nhánh này chưa bao gồm trình duyệt và PostgreSQL.

Xem [UC16](../specs/F04-shipment-operations.md) và `TC-04.02.02` trong [ma trận truy vết](../specs/traceability-matrix.md).
