# 13 · Nhập Excel và CSV

Màn hình trước đây chỉ nhận JSON. Nay người dùng có thể tải mẫu CSV, chọn tệp CSV UTF-8 hoặc Excel .xlsx và xem trước dữ liệu trước khi gửi. Trình duyệt kiểm tra tên cột và từng dòng. Máy chủ tiếp tục xác thực DTO và quyền người dùng. Có thể tiếp tục dán JSON.

Tệp tối đa 2 MiB và 200 đơn. Đọc trang tính đầu tiên, lưu điện thoại ở dạng văn bản để giữ số 0. Không hỗ trợ định dạng .xls cũ. Chạy `tests/presentation/import-file.test.ts` để kiểm tra cột lặp, dấu phẩy trong địa chỉ, kiểu số và điện thoại.
