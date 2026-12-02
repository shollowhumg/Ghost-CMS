const db = require("../config/db");

const VALID_MODES = ["demo", "live"];
const VALID_DAYS = [7, 30, 90];

function validateMode(mode) {
    const normalized = (mode || "demo").toString().trim().toLowerCase();
    if (!VALID_MODES.includes(normalized)) {
        const err = new Error("mode không hợp lệ. Chỉ chấp nhận 'demo' hoặc 'live'.");
        err.statusCode = 400;
        throw err;
    }
    return normalized;
}

function validateDays(days, defaultDays = 30) {
    if (days === undefined || days === null || days === "") {
        return defaultDays;
    }
    const parsed = Number(days);
    if (!Number.isInteger(parsed) || !VALID_DAYS.includes(parsed)) {
        const err = new Error("days không hợp lệ. Chỉ hỗ trợ 7, 30 hoặc 90.");
        err.statusCode = 400;
        throw err;
    }
    return parsed;
}

function validateLimit(limit, defaultLimit = 5) {
    if (limit === undefined || limit === null || limit === "") {
        return defaultLimit;
    }
    const parsed = Number(limit);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 50) {
        const err = new Error("limit không hợp lệ. Vui lòng truyền số nguyên từ 1 đến 50 (ví dụ 5 hoặc 10).");
        err.statusCode = 400;
        throw err;
    }
    return parsed;
}

function formatDateYMD(date) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function calculateGrowthPercent(current, previous) {
    if (previous === 0) {
        return current > 0 ? 100 : 0;
    }
    return Number((((current - previous) / previous) * 100).toFixed(2));
}

/**
 * C. Thống kê tổng quan (Summary)
 */
async function getSummary({ mode = "demo", days = 30 } = {}) {
    const safeMode = validateMode(mode);
    const safeDays = validateDays(days, 30);
    const offsetDays = safeDays - 1;
    const prevStartOffset = safeDays * 2 - 1;
    const prevEndOffset = safeDays;

    const [
        [periodRows],
        [prevPeriodRows],
        [todayRows],
        [yesterdayRows],
        [topPostRows]
    ] = await Promise.all([
        db.query(
            `
            SELECT
                COUNT(*) AS total_views,
                COUNT(DISTINCT post_id) AS active_posts_count
            FROM page_views
            WHERE source = ?
              AND viewed_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
            `,
            [safeMode, offsetDays]
        ),
        db.query(
            `
            SELECT COUNT(*) AS previous_period_views
            FROM page_views
            WHERE source = ?
              AND viewed_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
              AND viewed_at < DATE_SUB(CURDATE(), INTERVAL ? DAY)
            `,
            [safeMode, prevStartOffset, prevEndOffset - 1]
        ),
        db.query(
            `
            SELECT COUNT(*) AS today_views
            FROM page_views
            WHERE source = ?
              AND DATE(viewed_at) = CURDATE()
            `,
            [safeMode]
        ),
        db.query(
            `
            SELECT COUNT(*) AS yesterday_views
            FROM page_views
            WHERE source = ?
              AND DATE(viewed_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
            `,
            [safeMode]
        ),
        db.query(
            `
            SELECT
                post_id,
                COALESCE(MAX(post_title), post_id) AS post_title,
                COUNT(*) AS views
            FROM page_views
            WHERE source = ?
              AND viewed_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
            GROUP BY post_id
            ORDER BY views DESC, post_id ASC
            LIMIT 1
            `,
            [safeMode, offsetDays]
        )
    ]);

    const totalViews = Number(periodRows[0]?.total_views || 0);
    const activePostsCount = Number(periodRows[0]?.active_posts_count || 0);
    const previousPeriodViews = Number(prevPeriodRows[0]?.previous_period_views || 0);
    const todayViews = Number(todayRows[0]?.today_views || 0);
    const yesterdayViews = Number(yesterdayRows[0]?.yesterday_views || 0);
    const topPost = topPostRows[0]
        ? {
            post_id: topPostRows[0].post_id,
            post_title: topPostRows[0].post_title,
            views: Number(topPostRows[0].views)
        }
        : null;

    return {
        mode: safeMode,
        days: safeDays,
        total_views: totalViews,
        today_views: todayViews,
        yesterday_views: yesterdayViews,
        active_posts_count: activePostsCount,
        top_post: topPost,
        previous_period_views: previousPeriodViews,
        growth_percent: calculateGrowthPercent(totalViews, previousPeriodViews)
    };
}

/**
 * D. Thống kê theo ngày (Daily) — Luôn đủ 7 / 30 / 90 ngày, ngày không có view = 0
 */
async function getDailyStats({ mode = "demo", days = 7 } = {}) {
    const safeMode = validateMode(mode);
    const safeDays = validateDays(days, 7);
    const offsetDays = safeDays - 1;

    const [rows] = await db.query(
        `
        SELECT
            DATE_FORMAT(viewed_at, '%Y-%m-%d') AS date,
            COUNT(*) AS views
        FROM page_views
        WHERE source = ?
          AND viewed_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
        GROUP BY DATE_FORMAT(viewed_at, '%Y-%m-%d')
        ORDER BY date ASC
        `,
        [safeMode, offsetDays]
    );

    const viewsByDate = new Map(
        rows.map((row) => [row.date, Number(row.views || 0)])
    );

    const series = [];
    const now = new Date();
    for (let i = offsetDays; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const dateStr = formatDateYMD(d);
        series.push({
            date: dateStr,
            views: viewsByDate.get(dateStr) || 0
        });
    }

    return {
        mode: safeMode,
        days: safeDays,
        series
    };
}

/**
 * E. Danh sách bài viết phổ biến (Popular Articles)
 */
async function getPopularArticles({ mode = "demo", limit = 5 } = {}) {
    const safeMode = validateMode(mode);
    const safeLimit = validateLimit(limit, 5);

    const [rows] = await db.query(
        `
        SELECT
            post_id,
            COALESCE(MAX(post_title), post_id) AS post_title,
            COUNT(*) AS total_views
        FROM page_views
        WHERE source = ?
        GROUP BY post_id
        ORDER BY total_views DESC, post_id ASC
        LIMIT ?
        `,
        [safeMode, safeLimit]
    );

    const articles = rows.map((row, index) => ({
        rank: index + 1,
        post_id: row.post_id,
        post_title: row.post_title,
        total_views: Number(row.total_views || 0)
    }));

    return {
        mode: safeMode,
        limit: safeLimit,
        articles
    };
}

/**
 * Tạo danh sách nhận xét từ dữ liệu thống kê thực tế (không dùng số liệu cứng)
 */
function buildInsightsFromData({ summary, dailySeries }) {
    const insights = [];
    const modeLabel = summary.mode === "demo" ? "Demo Mode" : "Live Mode";

    if (summary.total_views === 0) {
        insights.push({
            type: "empty",
            title: "Chưa có dữ liệu lượt xem",
            description: `Hiện chưa ghi nhận lượt xem nào trong ${summary.days} ngày gần nhất ở chế độ ${modeLabel}.`
        });
        return insights;
    }

    // 1. So sánh với kỳ trước
    if (summary.previous_period_views === 0) {
        insights.push({
            type: "growth",
            title: "Bắt đầu ghi nhận tăng trưởng",
            description: `Đạt ${summary.total_views} lượt xem trong ${summary.days} ngày qua (kỳ trước chưa có dữ liệu).`
        });
    } else if (summary.growth_percent > 0) {
        insights.push({
            type: "growth",
            title: `Lượt xem tăng ${summary.growth_percent}%`,
            description: `Tổng lượt xem (${summary.total_views}) tăng ${summary.growth_percent}% so với ${summary.days} ngày trước đó (${summary.previous_period_views} lượt xem).`
        });
    } else if (summary.growth_percent < 0) {
        insights.push({
            type: "decline",
            title: `Lượt xem giảm ${Math.abs(summary.growth_percent)}%`,
            description: `Tổng lượt xem (${summary.total_views}) giảm ${Math.abs(summary.growth_percent)}% so với ${summary.days} ngày trước đó (${summary.previous_period_views} lượt xem).`
        });
    } else {
        insights.push({
            type: "stable",
            title: "Lượt xem duy trì ổn định",
            description: `Tổng lượt xem giữ nguyên ở mức ${summary.total_views} lượt xem so với kỳ trước.`
        });
    }

    // 2. Bài viết được xem nhiều nhất
    if (summary.top_post) {
        const sharePercent = Number(((summary.top_post.views / summary.total_views) * 100).toFixed(1));
        insights.push({
            type: "top_post",
            title: "Bài viết thu hút nhất",
            description: `"${summary.top_post.post_title}" dẫn đầu với ${summary.top_post.views} lượt xem (chiếm ${sharePercent}% tổng lượt xem).`
        });
    }

    // 3. Ngày có lượng truy cập cao nhất
    let peakDay = dailySeries[0];
    for (const item of dailySeries) {
        if (!peakDay || item.views > peakDay.views) {
            peakDay = item;
        }
    }
    if (peakDay && peakDay.views > 0) {
        insights.push({
            type: "peak_day",
            title: "Ngày cao điểm nhất",
            description: `Ngày ${peakDay.date} đạt lượng truy cập cao nhất với ${peakDay.views} lượt xem.`
        });
    }

    // 4. Xu hướng trong khoảng thời gian (so sánh nửa đầu và nửa sau của chuỗi ngày)
    if (dailySeries.length >= 2) {
        const mid = Math.floor(dailySeries.length / 2);
        const firstHalf = dailySeries.slice(0, mid);
        const secondHalf = dailySeries.slice(mid);

        const firstAvg = firstHalf.reduce((s, d) => s + d.views, 0) / firstHalf.length;
        const secondAvg = secondHalf.reduce((s, d) => s + d.views, 0) / secondHalf.length;
        const overallAvg = Number((summary.total_views / dailySeries.length).toFixed(1));

        let trendText = "ổn định";
        if (secondAvg > firstAvg * 1.1) {
            trendText = "tăng lên";
        } else if (secondAvg < firstAvg * 0.9) {
            trendText = "giảm nhẹ";
        }

        insights.push({
            type: "trend",
            title: `Xu hướng ${trendText}`,
            description: `Trung bình đạt ${overallAvg} lượt xem/ngày; nửa sau của giai đoạn ${summary.days} ngày đang có xu hướng ${trendText} so với nửa đầu.`
        });
    }

    return insights;
}

/**
 * F. Reader Insights
 */
async function getReaderInsights({ mode = "demo", days = 30 } = {}) {
    const safeMode = validateMode(mode);
    const safeDays = validateDays(days, 30);

    const [summary, daily] = await Promise.all([
        getSummary({ mode: safeMode, days: safeDays }),
        getDailyStats({ mode: safeMode, days: safeDays })
    ]);

    const insights = buildInsightsFromData({
        summary,
        dailySeries: daily.series
    });

    return {
        mode: safeMode,
        days: safeDays,
        insights
    };
}

module.exports = {
    validateMode,
    validateDays,
    validateLimit,
    calculateGrowthPercent,
    buildInsightsFromData,
    getSummary,
    getDailyStats,
    getPopularArticles,
    getReaderInsights
};
