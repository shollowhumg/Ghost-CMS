-- Migration: Thêm cột source để phân biệt dữ liệu thật (live) và dữ liệu mô phỏng (demo)
-- An toàn: Không xóa dữ liệu cũ; mọi bản ghi hiện có mặc định mang source = 'live'.

ALTER TABLE page_views
ADD COLUMN source ENUM('live', 'demo') NOT NULL DEFAULT 'live' AFTER viewed_at;

CREATE INDEX idx_page_views_source_viewed_at ON page_views (source, viewed_at);
CREATE INDEX idx_page_views_source_post ON page_views (source, post_id);
