# 06 - Tawk.to Live Chat (Hỗ trợ trực tuyến)

## Mô tả
Tích hợp widget chat trực tuyến **Tawk.to** ở góc dưới bên phải toàn trang Ghost. Nút Dark Mode đã được nâng lên `bottom: 96px` để không bị đè lên biểu tượng chat của Tawk.to.

## Các file thành phần
- `tawk-to.js`: Khởi tạo `Tawk_API` và nhúng script `https://embed.tawk.to/<propertyId>/<widgetId>` khi đã cấu hình ID hợp lệ.

## Cách kích hoạt với ID thật
1. Đăng nhập [tawk.to](https://www.tawk.to/) -> **Administration** -> **Channels** -> **Chat Widget**.
2. Lấy `Property ID` và `Widget ID` trong đường dẫn `https://embed.tawk.to/<PROPERTY_ID>/<WIDGET_ID>`.
3. Mở `Ghost/content/themes/casper/assets/js/tawk-to.js` và điền vào `TAWK_CONFIG.propertyId` và `TAWK_CONFIG.widgetId`.

## Vị trí tích hợp trong Ghost (Casper)
- Script: `Ghost/content/themes/casper/assets/js/tawk-to.js` (nạp trong `default.hbs`)
