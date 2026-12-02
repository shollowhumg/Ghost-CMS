# 10 - Checklist SEO cơ bản

Tính năng tự động kiểm tra các tiêu chí SEO cơ bản trực tiếp trên từng bài viết của Ghost CMS và hiển thị trạng thái **Đạt / Chưa đạt**.

## Các tiêu chí kiểm tra
1. **Title (Tiêu đề bài viết):** Kiểm tra độ dài lý tưởng từ `30–60` ký tự.
2. **Meta Description:** Kiểm tra thẻ `<meta name="description">` có tồn tại và độ dài từ `70–160` ký tự.
3. **Heading (H1, H2, H3):** Kiểm tra bài viết có đúng `1` thẻ `H1` và ít nhất `1` thẻ `H2` hoặc `H3` trong nội dung.
4. **Alt ảnh:** Quét toàn bộ ảnh minh họa trong bài viết (bỏ qua avatar tác giả), kiểm tra các ảnh đều có thuộc tính `alt`.

## Thành phần
- `seo-checklist.hbs` (`Ghost/content/themes/casper/partials/seo-checklist.hbs`) — Nhúng vào `post.hbs` qua `{{> "seo-checklist"}}`.
- `seo-checklist.js` (`Ghost/content/themes/casper/assets/js/seo-checklist.js`) — Nạp trong `default.hbs`.
- CSS trong `Ghost/content/themes/casper/assets/css/custom.css` (mục `9. Basic SEO Checklist`).
