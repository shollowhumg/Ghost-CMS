const db = require("./db");

/**
 * Kiểm tra và bổ sung an toàn cột `source` + index cho bảng `page_views`.
 * - Không xóa hoặc ghi đè dữ liệu hiện có (mặc định DEFAULT 'live').
 * - Có thể chạy nhiều lần (idempotent).
 */
async function ensureAnalyticsSchema() {
    const [columns] = await db.query(
        `
        SELECT COLUMN_NAME
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'page_views'
          AND COLUMN_NAME = 'source'
        `
    );

    if (columns.length === 0) {
        await db.query(
            `
            ALTER TABLE page_views
            ADD COLUMN source ENUM('live', 'demo') NOT NULL DEFAULT 'live' AFTER viewed_at
            `
        );
        console.log("Migration: Đã bổ sung cột 'source' vào bảng page_views (DEFAULT 'live').");
    }

    const [indexes] = await db.query(
        `
        SELECT DISTINCT INDEX_NAME
        FROM INFORMATION_SCHEMA.STATISTICS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'page_views'
          AND INDEX_NAME IN ('idx_page_views_source_viewed_at', 'idx_page_views_source_post')
        `
    );

    const existingIndexNames = new Set(indexes.map((row) => row.INDEX_NAME));

    if (!existingIndexNames.has("idx_page_views_source_viewed_at")) {
        await db.query(
            `CREATE INDEX idx_page_views_source_viewed_at ON page_views (source, viewed_at)`
        );
    }

    if (!existingIndexNames.has("idx_page_views_source_post")) {
        await db.query(
            `CREATE INDEX idx_page_views_source_post ON page_views (source, post_id)`
        );
    }
}

module.exports = {
    ensureAnalyticsSchema
};
