# Các tính năng đã tích hợp vào Ghost CMS (Theme Casper)

Thư mục này lưu trữ và phân tách từng tính năng giao diện (UI/UX) và tiện ích đã được tích hợp vào theme **Casper** tại `Ghost/content/themes/casper/`.

## Danh sách tính năng

| STT | Thư mục | Tên tính năng | Mô tả ngắn |
|---|---|---|---|
| 01 | `01-reading-progress/` | **Reading Progress Bar (Legacy)** | Thanh tiến trình đọc bài viết (đã tích hợp dạng dọc vào trong TOC sidebar ở mục `02`). |
| 02 | `02-auto-toc-and-reading-time/` | **Auto TOC & Reading Time** | Mục lục sidebar gọn bên trái kèm thanh tiến trình đọc dạng dọc, scroll spy, thu gọn/mở rộng và thời gian đọc. |
| 03 | `03-dark-mode/` | **Dark Mode Toggle** | Nút chuyển đổi giao diện Sáng / Tối đặt ở góc trên cùng bên phải header, lưu vào `localStorage`. |
| 04 | `04-post-view-count/` | **Post View Count & Analytics** | Đếm và hiển thị số lượt xem từng bài viết, kèm client gửi dữ liệu analytics. |
| 05 | `05-post-comments/` | **Custom Post Comments System** | Hệ thống bình luận nội bộ (nhập tên, bình luận, thích, trả lời lồng nhau, xóa), không phụ thuộc server ngoài. |
| 06 | `06-tawk-to-chat/` | **Tawk.to Live Chat** | Widget chat trực tuyến Tawk.to ở góc dưới bên phải màn hình. |
| 07 | `07-kendi-homepage-ui/` | **Kendi Editorial Homepage UI** | Giao diện trang chủ hiện đại: Hero 2 cột + Form Subscribe + Banner bài viết lớn + 3 thẻ bài viết ngang. |
| 08 | `08-trending-and-related-posts/` | **Trending & Related Posts** | Hiển thị Top 4 bài viết thịnh hành (xếp hạng theo lượt xem thực tế + Featured) trên trang chủ và 3 bài viết liên quan cùng chủ đề ở cuối mỗi bài viết. |
| 09 | `09-reader-analytics-dashboard/` | **Reader Analytics Dashboard** | Trang `/analytics/` trực quan hóa lượt xem với Chart.js, Overview Cards, Popular Articles, Reader Insights, chuyển đổi Demo/Live Mode và Demo Controls. |
| 10 | `10-seo-checklist/` | **Basic SEO Checklist** | Bảng kiểm tra SEO cơ bản trực tiếp trên bài viết (Title, Meta Description, Heading H1/H2/H3, Alt ảnh) với trạng thái Đạt / Chưa đạt. |
| 11 | `11-custom-search/` | **Custom Search Button** | Khôi phục & tùy chỉnh nút tìm kiếm (`sodo-search`) dạng pill trên Header cho cả Desktop, Mobile và Dark Mode. |

## Các file gốc trong theme Casper đã chỉnh sửa để kích hoạt
- `Ghost/content/themes/casper/default.hbs`:
  - Thêm logo SVG mặc định và bố cục header 3 phần.
  - Nạp `assets/css/custom.css` trong `<head>`.
  - Nạp `assets/js/analytics.js`, `assets/js/theme-toggle.js`, `assets/js/toc.js`, `assets/js/view-count.js`, `assets/js/trending-posts.js`, `assets/js/custom-comments.js`, `assets/js/tawk-to.js` trước thẻ đóng `</body>`.
- `Ghost/content/themes/casper/index.hbs`:
  - Thiết kế lại trang chủ theo layout Kendi Editorial.
  - Nhúng `{{> "trending-posts"}}` để hiển thị mục Bài viết nổi bật & Xem nhiều.
- `Ghost/content/themes/casper/post.hbs`:
  - Thêm thẻ `#ghost-analytics` chứa `data-post-id` và `data-post-title`.
  - Hiển thị `{{reading_time}}` và `#post-view-count` trong phần `.byline-meta-content`.
  - Nhúng `{{> "custom-comments"}}` và `{{> "related-posts"}}` ở cuối bài viết.
