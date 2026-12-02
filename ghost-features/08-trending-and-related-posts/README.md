# 08 - Trending & Related Posts

Tính năng hiển thị **Bài viết thịnh hành (Trending Posts)** trên trang chủ và **Bài viết liên quan (Related Posts)** ở cuối mỗi bài viết.

## Thành phần
1. `trending-posts.hbs` (`Ghost/content/themes/casper/partials/trending-posts.hbs`)
   - Dùng helper `{{#get "posts" limit="12" include="tags,authors"}}` để lấy danh sách bài viết ứng viên.
   - Hiển thị huy hiệu thứ hạng (`#1`–`#4`), ảnh thu nhỏ, tag chính, lượt xem và thời gian đọc.
2. `trending-posts.js` (`Ghost/content/themes/casper/assets/js/trending-posts.js`)
   - Đọc dữ liệu lượt xem thực tế từ `localStorage` (`ghost_views_<postId>` do tính năng `04-post-view-count` ghi nhận), kết hợp trọng số bài viết nổi bật (`featured`) và độ mới để sắp xếp lại Top 4 bài viết thịnh hành.
3. `related-posts.hbs` & `related-post-card.hbs` (`Ghost/content/themes/casper/partials/`)
   - Truy vấn 3 bài viết cùng `primary_tag` (loại trừ bài viết hiện tại: `filter="tags:[{{primary_tag.slug}}]+id:-{{id}}"`).
   - Tự động fallback sang 3 bài viết mới nhất nếu bài viết chưa có tag hoặc không có bài viết nào cùng tag.
4. CSS trong `Ghost/content/themes/casper/assets/css/custom.css` (mục `8. Trending Posts & Related Posts`)
   - Hỗ trợ responsive (2 cột / 3 cột trên desktop, 1 cột trên mobile) và đầy đủ Dark Mode.
