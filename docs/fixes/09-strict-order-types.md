# 09 · Kiểm tra kiểu dữ liệu đơn hàng

TypeScript từng cho phép truyền dữ liệu tóm tắt vào bảng yêu cầu dữ liệu chi tiết khi tắt strict. Đã bật strict cho dự án. Bảng nhận đúng OrderListItemDTO và chỉ đọc địa chỉ chi tiết khi đã tải. Trước đó dòng tóm tắt hiển thị quận và tỉnh.

Chạy `npx tsc --strict --noEmit` để phát hiện lỗi TS2322 nếu kiểu dữ liệu bị đổi lại. Kiểm tra này bổ sung cho 5 vòng kiểm tra kiến trúc.
