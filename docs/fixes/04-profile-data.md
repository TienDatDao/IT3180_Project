# F01 · Hiển thị hồ sơ đã lưu

## Vấn đề

Màn hình hồ sơ lấy tên đăng nhập thay cho họ tên và điền sẵn một số điện thoại cố định. Khi chỉ sửa một trường, người dùng có thể vô tình ghi đè trường còn lại.

## Thay đổi

Trang đọc hồ sơ theo phiên đăng nhập từ máy chủ. Biểu mẫu nhận đúng họ tên và số điện thoại, cập nhật lại sau khi lưu. Nếu không tải được hồ sơ, trang hiển thị cảnh báo và không cho ghi dữ liệu.

## Kiểm chứng

`TC-01.03.05` kiểm tra HTML kết xuất trước và sau khi lưu hồ sơ. Cả 11 kiểm thử trong `tests/presentation/actions.test.ts` đều đạt.

Đã chạy `tsc --noEmit` và `node scripts/verify_loops.mjs` (5/5). Kiểm thử nhánh dùng dữ liệu giả lập, chưa kiểm tra trình duyệt trên nhánh riêng.
