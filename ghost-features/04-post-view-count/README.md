# 04 - Post View Count & Analytics (Hiển thị lượt xem bài viết)

## Mô tả
1. **View Counter (`view-count.js`)**: Đọc `data-post-id` từ thẻ `#ghost-analytics`, lưu và tăng số lượt xem bài viết bằng `localStorage` (`ghost_views_<postId>`) kết hợp `sessionStorage` (`ghost_viewed_<postId>`) để mỗi phiên chỉ tăng 1 lần, rồi hiển thị lên `#post-view-count`.
2. **Analytics Client (`analytics.js`)**: Gửi `POST` request chứa `post_id` và `post_title` đến `http://localhost:3000/api/analytics/view` khi mở bài viết.

## Các file thành phần
- `view-count.js`: Script đếm và cập nhật hiển thị số lượt xem trên trình duyệt.
- `analytics.js`: Script gửi dữ liệu lượt xem về backend analytics.
- `view-count.css`: Định kiểu nhãn `.byline-views`.
- `post-views-snippet.hbs`: Các thẻ HTML được chèn vào `post.hbs` (`#ghost-analytics` và `#post-view-count`).

## Vị trí tích hợp trong Ghost (Casper)
- Script: `Ghost/content/themes/casper/assets/js/view-count.js` và `analytics.js` (nạp trong `default.hbs`)
- CSS: `Ghost/content/themes/casper/assets/css/custom.css` (mục `4. Post View Count`)
- Template: `Ghost/content/themes/casper/post.hbs` (dòng 9-13 và dòng 60)
