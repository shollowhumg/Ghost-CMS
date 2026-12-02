# 07 - Kendi Editorial Homepage UI (Giao diện trang chủ hiện đại)

## Mô tả
Thiết kế lại trang chủ `index.hbs` theo phong cách editorial tối giản, hiện đại:
- **Header gọn gàng**: Nút Dark Mode được đặt lên **góc trên cùng bên phải** (`.gh-head-actions`).
- **Hero 2 cột**: Bên trái hiển thị lời chào & tiêu đề lớn (`Where ideas come to life`), bên phải hiển thị mô tả & form đăng ký nhận tin (`Subscribe`).
- **Bài viết nổi bật cỡ lớn**: Ảnh nền bo góc `16px`, badge tag ở góc trên trái, tiêu đề & metadata ở góc dưới trái.
- **Hàng 3 bài viết ngang**: Hiển thị 3 bài tiếp theo dạng thẻ ngang (thumbnail vuông bên trái + tiêu đề và tác giả/ngày đăng bên phải).
- **Responsive + Dark Mode**: Tương thích PC, Tablet, Mobile và đổi màu toàn trang khi bật Dark Mode.

## Các file thành phần
- `index.hbs`: Template trang chủ mới.
- `README.md`: Mô tả cấu trúc và vị trí tích hợp.

## Vị trí tích hợp trong Ghost (Casper)
- Template: `Ghost/content/themes/casper/index.hbs`
- CSS: `Ghost/content/themes/casper/assets/css/custom.css` (mục `6. Kendi Editorial Header & Homepage UI`)
