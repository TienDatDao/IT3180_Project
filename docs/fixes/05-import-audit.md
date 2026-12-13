# 05 · Lịch sử nhập đơn hàng

Trước đây hệ thống lấy người dùng đầu tiên và ghi mọi đơn nhập ở trạng thái CREATED. Nay lịch sử lấy ID từ phiên đăng nhập và đọc trạm, trạng thái ngay trên đơn đã lưu, trong cùng giao dịch. Giao diện trả đúng trạng thái từng đơn. Trạm tạm ngừng bị từ chối.

TC-03.05.03 kiểm tra hai đơn nhập cùng trạm và hai log. Không sửa các bản ghi lịch sử cũ vì không thể suy ra người thao tác từ dữ liệu sai.
