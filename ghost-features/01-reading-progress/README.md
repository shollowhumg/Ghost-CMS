# 01 - Reading Progress Bar (Thanh tiến trình đọc — Legacy)

> **Trạng thái hiện tại:** Đã ngừng sử dụng thanh ngang ở trên cùng màn hình. Tính năng thanh tiến trình đọc hiện đã được **tích hợp dạng thanh dọc (3px)** vào bên trong sidebar **Mục lục (TOC)** tại [02-auto-toc-and-reading-time/](../02-auto-toc-and-reading-time/README.md).

## Mô tả (Phiên bản thanh ngang trên cùng)
Hiển thị một thanh tiến trình cố định ở mép trên cùng của trang (`#reading-progress`), tự động cập nhật độ rộng (0% - 100%) theo vị trí cuộn của người dùng trong nội dung bài viết (`.article`).

## Các file lưu trữ trong thư mục này
- `progress.js`: Tạo phần tử `#reading-progress` và lắng nghe sự kiện `scroll`, `resize` để tính phần trăm đã đọc.
- `progress.css`: Định kiểu thanh tiến trình (`position: fixed`, `top: 0`, `height: 4px`, màu `--ghost-accent-color`).
- `reading-progress.hbs`: Partial HTML dự phòng (`<div id="reading-progress" class="reading-progress"></div>`).

## Cách bật lại nếu muốn dùng thanh ngang ở trên cùng
1. Nạp `<script src="{{asset 'js/progress.js'}}"></script>` trước thẻ đóng `</body>` trong `Ghost/content/themes/casper/default.hbs`.
2. Thêm lại nội dung `progress.css` vào `Ghost/content/themes/casper/assets/css/custom.css`.
