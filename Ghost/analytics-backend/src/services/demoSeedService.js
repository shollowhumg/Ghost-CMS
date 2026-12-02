const db = require("../config/db");

const GHOST_CONTENT_URL = process.env.GHOST_URL || "http://localhost:2368";
const GHOST_CONTENT_KEY = process.env.GHOST_CONTENT_KEY || "8af14f0532ee9d7d7e1b49639d";

/**
 * Danh sách 12 bài viết mẫu dự phòng (dùng khi Ghost chưa bật hoặc bổ sung cho đủ >= 10 bài)
 * weight càng cao -> bài viết càng phổ biến
 */
const DEMO_POSTS = [
    { post_id: "demo-post-01", post_title: "Hướng dẫn xây dựng Ghost CMS chuyên nghiệp từ A-Z", weight: 22 },
    { post_id: "demo-post-02", post_title: "Tối ưu SEO cho Blog Ghost CMS để lên Top Google", weight: 18 },
    { post_id: "demo-post-03", post_title: "Thiết kế giao diện Kendi Editorial & Dark Mode trong Casper", weight: 14 },
    { post_id: "demo-post-04", post_title: "Tích hợp Node.js, Express và MySQL cho Reader Analytics", weight: 12 },
    { post_id: "demo-post-05", post_title: "10 thủ thuật Handlebars giúp tùy biến Theme Ghost nhanh hơn", weight: 9 },
    { post_id: "demo-post-06", post_title: "So sánh Ghost CMS và WordPress cho dự án sinh viên", weight: 8 },
    { post_id: "demo-post-07", post_title: "Xây dựng hệ thống bình luận và live chat trên website", weight: 6 },
    { post_id: "demo-post-08", post_title: "Cách sử dụng LocalStorage và SessionStorage hiệu quả", weight: 4 },
    { post_id: "demo-post-09", post_title: "Bảo mật REST API Express tránh SQL Injection với mysql2", weight: 3 },
    { post_id: "demo-post-10", post_title: "Triển khai Ghost CMS trên môi trường Localhost Windows", weight: 2 },
    { post_id: "demo-post-11", post_title: "Cải thiện tốc độ tải trang và Core Web Vitals", weight: 1 },
    { post_id: "demo-post-12", post_title: "Nhật ký phát triển đồ án môn học với Ghost CMS", weight: 1 }
];

/**
 * Lấy danh sách bài viết thật từ Ghost Content API để đồng bộ vào Demo Mode.
 * Nếu Ghost chưa chạy hoặc có ít hơn 10 bài, tự động bổ sung từ DEMO_POSTS.
 */
async function resolveDemoPosts() {
    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 1500);
        const url = `${GHOST_CONTENT_URL}/ghost/api/content/posts/?key=${GHOST_CONTENT_KEY}&limit=all&fields=id,title`;
        const response = await fetch(url, { signal: controller.signal });
        clearTimeout(timer);

        if (!response.ok) return DEMO_POSTS;
        const json = await response.json();
        const ghostPosts = Array.isArray(json.posts) ? json.posts : [];
        if (ghostPosts.length === 0) return DEMO_POSTS;

        const weights = [24, 19, 15, 11, 8, 6, 5, 4, 3, 2];
        const merged = ghostPosts.map((post, idx) => ({
            post_id: post.id,
            post_title: post.title,
            weight: weights[idx] || 2
        }));

        // Bổ sung thêm bài mẫu nếu Ghost hiện có ít hơn 10 bài viết
        for (const fallback of DEMO_POSTS) {
            if (merged.length >= 12) break;
            if (!merged.some((p) => p.post_id === fallback.post_id)) {
                merged.push({ ...fallback, weight: Math.min(fallback.weight, 5) });
            }
        }
        return merged;
    } catch (_) {
        return DEMO_POSTS;
    }
}

/**
 * Tạo số giả ngẫu nhiên ổn định theo seed (deterministic PRNG)
 * giúp dữ liệu demo có dao động tự nhiên, không đồng đều.
 */
function createSeededRandom(seed) {
    let state = seed % 2147483647;
    if (state <= 0) state += 2147483646;
    return function next() {
        state = (state * 16807) % 2147483647;
        return (state - 1) / 2147483646;
    };
}

/**
 * Chọn bài viết theo trọng số để phân bổ lượt xem thực tế (có bài hot, bài ít view)
 */
function pickWeightedPost(rand, posts = DEMO_POSTS) {
    const totalWeight = posts.reduce((sum, post) => sum + post.weight, 0);
    let threshold = rand() * totalWeight;
    for (const post of posts) {
        threshold -= post.weight;
        if (threshold <= 0) {
            return post;
        }
    }
    return posts[0];
}

/**
 * Format Date thành 'YYYY-MM-DD HH:MM:SS' theo giờ local
 */
function formatMysqlDatetime(date) {
    const pad = (n) => String(n).padStart(2, "0");
    return (
        `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
        `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
    );
}

/**
 * Sinh dữ liệu lượt xem mô phỏng trong 30 ngày gần nhất:
 * - Xu hướng tăng dần từ tuần 1 -> tuần 4
 * - Có các ngày đỉnh (spike) và ngày thấp điểm (dip) rõ rệt
 */
function buildDemoRows(days = 30, posts = DEMO_POSTS) {
    const rand = createSeededRandom(20261129);
    const rows = [];
    const now = new Date();

    // Hệ số ngày có chủ đích để đảm bảo biểu đồ có đỉnh/đáy và xu hướng tăng
    for (let dayOffset = days - 1; dayOffset >= 0; dayOffset--) {
        const dayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOffset);

        // Xu hướng cơ bản tăng dần từ quá khứ đến hiện tại (8 -> 26 views/ngày)
        const progress = (days - 1 - dayOffset) / Math.max(days - 1, 1);
        let dailyTotal = Math.round(8 + progress * 18);

        // Tạo ngày cao điểm (spike) và ngày thấp điểm (dip)
        if (dayOffset === 24 || dayOffset === 14 || dayOffset === 3) {
            dailyTotal += Math.round(16 + rand() * 10); // ngày đỉnh
        } else if (dayOffset === 20 || dayOffset === 11 || dayOffset === 6) {
            dailyTotal = Math.max(3, dailyTotal - Math.round(7 + rand() * 4)); // ngày thấp
        } else {
            dailyTotal = Math.max(4, dailyTotal + Math.round((rand() - 0.45) * 8));
        }

        for (let i = 0; i < dailyTotal; i++) {
            const post = pickWeightedPost(rand, posts);
            const hour = Math.floor(rand() * 24);
            const minute = Math.floor(rand() * 60);
            const second = Math.floor(rand() * 60);

            const viewTime = new Date(
                dayDate.getFullYear(),
                dayDate.getMonth(),
                dayDate.getDate(),
                hour,
                minute,
                second
            );

            // Không để thời gian hôm nay vượt quá hiện tại
            if (dayOffset === 0 && viewTime > now) {
                viewTime.setTime(now.getTime() - Math.floor(rand() * 3600 * 1000));
            }

            rows.push([post.post_id, post.post_title, formatMysqlDatetime(viewTime), "demo"]);
        }
    }

    return rows;
}

/**
 * Chèn hàng loạt bản ghi demo theo batch an toàn (parameterized)
 */
async function insertDemoRows(connection, rows) {
    const batchSize = 200;
    for (let i = 0; i < rows.length; i += batchSize) {
        const batch = rows.slice(i, i + batchSize);
        const placeholders = batch.map(() => "(?, ?, ?, ?)").join(", ");
        const values = batch.flat();
        await connection.query(
            `INSERT INTO page_views (post_id, post_title, viewed_at, source) VALUES ${placeholders}`,
            values
        );
    }
}

/**
 * Khởi tạo dữ liệu demo (Idempotent: không chèn trùng nếu đã có dữ liệu demo trừ khi force=true)
 */
async function seedDemoData({ force = false } = {}) {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const [countRows] = await connection.query(
            "SELECT COUNT(*) AS total FROM page_views WHERE source = 'demo'"
        );
        const existingCount = Number(countRows[0].total || 0);

        if (existingCount > 0 && !force) {
            await connection.rollback();
            return {
                seeded: false,
                already_seeded: true,
                existing_demo_views: existingCount,
                message: "Dữ liệu demo đã tồn tại. Dùng reset hoặc force=true nếu muốn tạo lại."
            };
        }

        if (force && existingCount > 0) {
            await connection.query("DELETE FROM page_views WHERE source = 'demo'");
        }

        const demoPosts = await resolveDemoPosts();
        const rows = buildDemoRows(30, demoPosts);
        await insertDemoRows(connection, rows);
        await connection.commit();

        return {
            seeded: true,
            already_seeded: false,
            inserted_views: rows.length,
            posts_count: demoPosts.length,
            days_covered: 30,
            message: `Đã khởi tạo ${rows.length} lượt xem demo cho ${demoPosts.length} bài viết trong 30 ngày gần nhất.`
        };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

/**
 * Thêm nhanh N lượt xem mô phỏng (1, 10, hoặc 50) phân bổ vào các bài viết khác nhau
 */
async function addDemoViews(count) {
    const allowedCounts = [1, 10, 50];
    if (!allowedCounts.includes(count)) {
        const err = new Error("count chỉ hỗ trợ giá trị 1, 10 hoặc 50");
        err.statusCode = 400;
        throw err;
    }

    const demoPosts = await resolveDemoPosts();
    const now = new Date();
    const rows = [];
    for (let i = 0; i < count; i++) {
        // Phân bổ theo trọng số ngẫu nhiên thật để quan sát sự thay đổi live
        const post = pickWeightedPost(Math.random, demoPosts);
        const viewTime = new Date(now.getTime() - i * 1000);
        rows.push([post.post_id, post.post_title, formatMysqlDatetime(viewTime), "demo"]);
    }

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        await insertDemoRows(connection, rows);
        await connection.commit();

        // Thống kê phân bổ vừa thêm để trả về rõ ràng
        const distributionMap = new Map();
        for (const row of rows) {
            const key = row[0];
            const prev = distributionMap.get(key) || { post_id: row[0], post_title: row[1], added: 0 };
            prev.added += 1;
            distributionMap.set(key, prev);
        }

        return {
            added_views: count,
            distribution: Array.from(distributionMap.values()),
            message: `Đã thêm ${count} lượt xem mô phỏng (source = 'demo').`
        };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

/**
 * Reset dữ liệu demo về trạng thái ban đầu (CHỈ xóa source = 'demo', tuyệt đối giữ nguyên source = 'live')
 */
async function resetDemoData() {
    return seedDemoData({ force: true });
}

module.exports = {
    DEMO_POSTS,
    buildDemoRows,
    seedDemoData,
    addDemoViews,
    resetDemoData
};
