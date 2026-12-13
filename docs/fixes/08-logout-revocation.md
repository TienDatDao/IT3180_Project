# F01 · Thu hồi JWT khi đăng xuất

## Vấn đề

Trước đây nút đăng xuất chỉ xóa cookie, khiến dịch vụ xác thực vẫn chấp nhận phiên cũ.

## Thay đổi

Server Action thu hồi định danh phiên trước khi xóa cookie. Các dịch vụ dùng chung bộ nhớ thu hồi trong tiến trình và loại bỏ định danh hết hạn theo định kỳ. Dữ liệu này chưa được đồng bộ giữa nhiều máy chủ và mất khi khởi động lại tiến trình.

## Kiểm chứng

`TC-01.01.06` và `TC-01.01.07` kiểm tra đăng xuất hai lần, thu hồi theo phiên và xác thực trên hai đối tượng dịch vụ. Cả 14 kiểm thử của `actions` và `security_and_config` đều đạt.

Đã chạy `tsc --noEmit` và `node scripts/verify_loops.mjs` (5/5). Kiểm thử nhánh dùng dữ liệu giả lập, chưa kiểm tra trình duyệt trên nhánh riêng.
