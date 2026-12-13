# 21 · Cập nhật Next.js

Build trên Next.js 16.4.3 từng dừng vì cảnh báo bảo mật. Cập nhật lên 16.5.1 cùng lockfile, giữ nguyên App Router. Cài bằng `npm ci` để đồng bộ các máy.

Đã chạy build production thành công, kiểm tra `npm audit --omit=dev` không báo cảnh báo cho dependency chạy thật ở thời điểm kiểm tra. Đây là kiểm tra phụ thuộc, không thay thế rà soát bảo mật toàn hệ thống.
