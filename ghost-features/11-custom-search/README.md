# 11 - Khôi phục & tùy chỉnh nút Search (Tìm kiếm)

Khôi phục nút tìm kiếm tích hợp sẵn của Ghost (`sodo-search` thông qua `data-ghost-search`) lên thanh Header và tùy chỉnh giao diện dạng pill-button đồng bộ với thiết kế Kendi Editorial và Dark Mode.

## Thành phần
- `Ghost/content/themes/casper/default.hbs`:
  - Khôi phục nút tìm kiếm mobile trong `.gh-head-brand`.
  - Thêm nút tìm kiếm dạng pill `.kendi-search-pill` (`Tìm kiếm`) trong `.gh-head-actions`.
- `Ghost/content/themes/casper/assets/css/custom.css`:
  - Tùy chỉnh giao diện nút `.kendi-search-pill` (Light Mode & Dark Mode) và lưới responsive trên mobile (`grid-template-columns: 1fr auto auto auto`).
