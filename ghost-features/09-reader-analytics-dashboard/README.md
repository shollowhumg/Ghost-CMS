# 09 - Reader Analytics Dashboard (Demo Mode & Live Mode)

Trang Dashboard trực quan hóa dữ liệu đọc bài viết cho Ghost CMS, kết nối trực tiếp với `Ghost/analytics-backend` (Node.js + Express + MySQL).

## Đường dẫn truy cập
- `http://localhost:2368/analytics/` (được định tuyến qua `Ghost/content/settings/routes.yaml`)
- Hoặc bấm nút **📊 Analytics** trên thanh header của website.

## Thành phần
1. `Ghost/content/settings/routes.yaml` — Định tuyến `/analytics/` sang template `analytics.hbs`.
2. `Ghost/content/themes/casper/analytics.hbs` — Giao diện Dashboard (Sidebar điều hướng, Header, 4 Overview Cards, Demo Controls, Traffic Chart với Chart.js, Popular Articles, Reader Insights).
3. `Ghost/content/themes/casper/assets/css/analytics-dashboard.css` — Stylesheet SaaS hiện đại, responsive desktop/mobile và hỗ trợ Dark Mode.
4. `Ghost/content/themes/casper/assets/js/analytics-dashboard.js` — Kết nối REST API backend (`http://localhost:3000/api/analytics`), xử lý loading/error/empty state, chuyển đổi Demo Mode / Live Mode, và Demo Controls (`+1`, `+10`, `+50`, `Reset`).
