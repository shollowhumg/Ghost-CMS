# 03 - Dark Mode Toggle (Chuyển đổi giao diện Sáng / Tối)

## Mô tả
Tạo nút chuyển đổi nổi (`.theme-toggle-btn`) ở góc dưới bên phải màn hình, cho phép người dùng chuyển đổi giữa giao diện sáng và tối bằng cách thêm/xóa class `dark-mode` trên thẻ `<html>` và lưu trạng thái vào `localStorage` (`casper_theme`).

## Các file thành phần
- `theme-toggle.js`: Tạo nút `#theme-toggle-btn`, khôi phục lựa chọn từ `localStorage` và xử lý sự kiện click.
- `theme-toggle.css`: Định kiểu nút tròn nổi cho cả chế độ sáng và `html.dark-mode`.

## Vị trí tích hợp trong Ghost (Casper)
- Script: `Ghost/content/themes/casper/assets/js/theme-toggle.js` (nạp trong `default.hbs`)
- CSS: `Ghost/content/themes/casper/assets/css/custom.css` (mục `2. Floating Dark Mode Toggle Button`)
