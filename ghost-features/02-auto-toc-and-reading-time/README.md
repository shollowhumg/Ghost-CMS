# 02 - Auto TOC & Reading Time (Sidebar Gọn + Vertical Progress Bar)

Tính năng tự động tạo **Mục lục bài viết (Table of Contents)** dạng sidebar cố định gọn gàng bên trái màn hình, tích hợp **thanh tiến trình đọc dạng dọc** ngay bên trong TOC, kết hợp hiển thị **thời gian đọc** ước tính.

## Tính năng TOC

| Tính năng | Mô tả |
|-----------|-------|
| **Sidebar gọn bên trái** | Rộng `215px`, cố định ở `top: 96px`, không chiếm không gian nội dung chính |
| **Thanh tiến trình đọc dọc** | Thanh 3px chạy dọc theo mép trái danh sách mục lục (`height: 0% → 100%` khi cuộn bài) |
| **Scroll Spy** | Highlight mục đang đọc theo vị trí cuộn trang |
| **Thu gọn / Mở rộng** | Nút toggle cho phép thu gọn hoặc mở rộng danh sách mục lục |
| **Smooth scroll** | Click vào mục lục sẽ cuộn mượt đến heading tương ứng |
| **Dark Mode** | Đầy đủ hỗ trợ giao diện tối |
| **Ẩn tự động** | Ẩn khi bài viết có `< 2` heading hoặc trên màn hình `< 1280px` |

## Thành phần

1. **`toc.js`** (`Ghost/content/themes/casper/assets/js/toc.js`)
2. **CSS** trong `Ghost/content/themes/casper/assets/css/custom.css` (mục `3. Table of Contents (TOC)`)
3. **Reading Time** tích hợp trong `post.hbs` qua helper `{{reading_time}}`.

## Nạp trong theme

Script `toc.js` được nạp trong `default.hbs` trước thẻ đóng `</body>`:
```html
<script src="{{asset 'js/toc.js'}}"></script>
```
