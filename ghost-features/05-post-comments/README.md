# 05 - Custom Post Comments System (Hệ thống bình luận nội bộ)

## Mô tả
Module bình luận tự xây dựng thay thế cho Cusdis (tránh phụ thuộc server ngoài), chạy 100% ổn định trên `localhost` và production:
- Hiển thị tổng số lượng bình luận theo từng bài viết (`data-post-id`).
- Form nhập tên + nội dung bình luận, tự nhớ tên người dùng gần nhất.
- Tự động tạo Avatar chữ cái đầu (Initials) với màu phân biệt.
- Hỗ trợ **Thích (👍)**, **Trả lời (↩️ Reply lồng nhau)** và **Xóa (🗑️)**.
- Lưu dữ liệu theo từng bài viết trong `localStorage` (`ghost_comments_<postId>`).
- Đồng bộ giao diện Sáng / Tối (`html.dark-mode`).

## Các file thành phần
- `custom-comments.hbs`: Partial chứa khung form và danh sách bình luận (`#custom-comments-section`).
- `custom-comments.js`: Xử lý lưu trữ, render danh sách bình luận, like, trả lời và xóa bình luận.
- `custom-comments.css`: Định kiểu khung bình luận cho cả Light Mode và Dark Mode.

## Vị trí tích hợp trong Ghost (Casper)
- Partial: `Ghost/content/themes/casper/partials/custom-comments.hbs` (nhúng `{{> "custom-comments"}}` trong `post.hbs`)
- Script: `Ghost/content/themes/casper/assets/js/custom-comments.js` (nạp trong `default.hbs`)
- CSS: `Ghost/content/themes/casper/assets/css/custom.css` (mục `5. Custom Post Comments System`)
