
const express = require("express");
const router = express.Router();

const db = require("../config/db");
const analyticsService = require("../services/analyticsService");
const demoSeedService = require("../services/demoSeedService");

function handleRouteError(res, error, fallbackMessage) {
    const status = error.statusCode || 500;
    if (status >= 500) {
        console.error(fallbackMessage, error);
    }
    return res.status(status).json({
        success: false,
        message: status >= 500 ? fallbackMessage : error.message
    });
}

// API nhận dữ liệu lượt xem (Live Mode — giữ nguyên hành vi hiện có)
router.post("/view", async (req, res) => {
    try {
        // 1. Nhận dữ liệu từ Client
        const { post_id, post_title } = req.body;

        // 2. Kiểm tra dữ liệu
        if (!post_id || typeof post_id !== "string" || !post_id.trim()) {
            return res.status(400).json({
                success: false,
                message: "post_id không hợp lệ"
            });
        }

        // 3. Lưu dữ liệu vào MySQL (cột source mặc định 'live')
        const sql = `
            INSERT INTO page_views (post_id, post_title)
            VALUES (?, ?)
        `;

        const [result] = await db.execute(sql, [
            post_id.trim(),
            post_title || null
        ]);

        // 4. Trả kết quả
        res.status(201).json({
            success: true,
            message: "Ghi nhận lượt xem thành công",
            data: {
                id: result.insertId,
                post_id: post_id,
                post_title: post_title || null
            }
        });

    } catch (error) {
        console.error("Lỗi ghi nhận lượt xem:", error);

        res.status(500).json({
            success: false,
            message: "Không thể ghi nhận lượt xem"
        });
    }
});

// GET /api/analytics/summary?mode=demo&days=30
router.get("/summary", async (req, res) => {
    try {
        const data = await analyticsService.getSummary({
            mode: req.query.mode,
            days: req.query.days
        });
        return res.json({ success: true, data });
    } catch (error) {
        return handleRouteError(res, error, "Không thể lấy thống kê tổng quan");
    }
});

// GET /api/analytics/daily?mode=demo&days=7
router.get("/daily", async (req, res) => {
    try {
        const data = await analyticsService.getDailyStats({
            mode: req.query.mode,
            days: req.query.days
        });
        return res.json({ success: true, data });
    } catch (error) {
        return handleRouteError(res, error, "Không thể lấy thống kê theo ngày");
    }
});

// GET /api/analytics/popular?mode=demo&limit=5
router.get("/popular", async (req, res) => {
    try {
        const data = await analyticsService.getPopularArticles({
            mode: req.query.mode,
            limit: req.query.limit
        });
        return res.json({ success: true, data });
    } catch (error) {
        return handleRouteError(res, error, "Không thể lấy danh sách bài viết phổ biến");
    }
});

// GET /api/analytics/insights?mode=demo&days=30
router.get("/insights", async (req, res) => {
    try {
        const data = await analyticsService.getReaderInsights({
            mode: req.query.mode,
            days: req.query.days
        });
        return res.json({ success: true, data });
    } catch (error) {
        return handleRouteError(res, error, "Không thể tạo nhận xét Reader Insights");
    }
});

// POST /api/analytics/demo/seed
router.post("/demo/seed", async (req, res) => {
    try {
        const force = Boolean(req.body && req.body.force === true);
        const data = await demoSeedService.seedDemoData({ force });
        return res.status(data.seeded ? 201 : 200).json({
            success: true,
            message: data.message,
            data
        });
    } catch (error) {
        return handleRouteError(res, error, "Không thể khởi tạo dữ liệu demo");
    }
});

// POST /api/analytics/demo/add-views
router.post("/demo/add-views", async (req, res) => {
    try {
        const rawCount = req.body ? req.body.count : undefined;
        const count = Number(rawCount);
        if (!Number.isInteger(count) || ![1, 10, 50].includes(count)) {
            return res.status(400).json({
                success: false,
                message: "count không hợp lệ. Chỉ chấp nhận 1, 10 hoặc 50."
            });
        }
        const data = await demoSeedService.addDemoViews(count);
        return res.status(201).json({
            success: true,
            message: data.message,
            data
        });
    } catch (error) {
        return handleRouteError(res, error, "Không thể thêm lượt xem mô phỏng");
    }
});

// POST /api/analytics/demo/reset
router.post("/demo/reset", async (req, res) => {
    try {
        const data = await demoSeedService.resetDemoData();
        return res.json({
            success: true,
            message: "Đã reset dữ liệu demo về trạng thái ban đầu (dữ liệu live được giữ nguyên).",
            data
        });
    } catch (error) {
        return handleRouteError(res, error, "Không thể reset dữ liệu demo");
    }
});

module.exports = router;
