const assert = require("assert");
const { EventEmitter } = require("events");

const db = require("../src/config/db");
const analyticsService = require("../src/services/analyticsService");
const demoSeedService = require("../src/services/demoSeedService");

function invokeApp(app, method, url, body = null) {
    return new Promise((resolve, reject) => {
        const req = new EventEmitter();
        req.method = method;
        req.url = url;
        req.headers = body ? { "content-type": "application/json" } : {};
        req.body = body;
        req.socket = {};
        req.connection = {};

        let statusCode = 200;
        const headers = {};
        const chunks = [];

        const res = new EventEmitter();
        res.statusCode = 200;
        res.setHeader = (k, v) => { headers[k.toLowerCase()] = v; };
        res.getHeader = (k) => headers[k.toLowerCase()];
        res.removeHeader = (k) => { delete headers[k.toLowerCase()]; };
        res.status = (code) => { statusCode = code; res.statusCode = code; return res; };
        res.json = (data) => {
            resolve({ status: statusCode, body: data });
            return res;
        };
        res.send = (data) => {
            resolve({ status: statusCode, body: typeof data === "string" ? JSON.parse(data) : data });
            return res;
        };
        res.end = (chunk) => {
            if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
            const raw = Buffer.concat(chunks).toString("utf8");
            try {
                resolve({ status: statusCode, body: raw ? JSON.parse(raw) : null });
            } catch (err) {
                reject(err);
            }
        };

        // Bypass express.json() stream parsing since req.body is already provided
        if (body !== null) {
            req._body = true;
        }

        app.handle(req, res, (err) => {
            if (err) reject(err);
        });
    });
}

async function runTests() {
    console.log("Running Ghost Reader Analytics Demo Mode tests...\n");

    // 1. Test buildDemoRows(30)
    const rows = demoSeedService.buildDemoRows(30);
    assert.ok(rows.length > 150, `Expected >150 demo rows, got ${rows.length}`);
    assert.ok(rows.every((r) => r[3] === "demo"), "Every seeded row must have source = 'demo'");

    const postCounts = new Map();
    const dayCounts = new Map();
    for (const [postId, , viewedAt] of rows) {
        postCounts.set(postId, (postCounts.get(postId) || 0) + 1);
        const day = viewedAt.slice(0, 10);
        dayCounts.set(day, (dayCounts.get(day) || 0) + 1);
    }
    assert.ok(postCounts.size >= 10, `Expected >=10 distinct posts, got ${postCounts.size}`);
    const maxPost = Math.max(...postCounts.values());
    const minPost = Math.min(...postCounts.values());
    assert.ok(maxPost > minPost * 3, "Expected varied post popularity (popular vs low-view posts)");

    const maxDay = Math.max(...dayCounts.values());
    const minDay = Math.min(...dayCounts.values());
    assert.ok(maxDay > minDay + 10, "Expected non-uniform daily view counts");
    console.log("✓ Test 1: buildDemoRows() tạo dữ liệu 30 ngày, >= 10 bài viết, không đồng đều");

    // 2. Test Validators
    assert.strictEqual(analyticsService.validateMode("DEMO"), "demo");
    assert.strictEqual(analyticsService.validateMode("live"), "live");
    assert.throws(() => analyticsService.validateMode("invalid"), /mode không hợp lệ/);
    assert.strictEqual(analyticsService.validateDays("7"), 7);
    assert.strictEqual(analyticsService.validateDays("30"), 30);
    assert.strictEqual(analyticsService.validateDays("90"), 90);
    assert.throws(() => analyticsService.validateDays("14"), /days không hợp lệ/);
    assert.strictEqual(analyticsService.validateLimit("10"), 10);
    assert.throws(() => analyticsService.validateLimit("0"), /limit không hợp lệ/);
    console.log("✓ Test 2: Kiểm tra đầu vào mode/days/limit hợp lệ");

    // 3. Test Express Routes + Demo/Live isolation with stubbed MySQL pool
    const recordedQueries = [];
    const origQuery = db.query.bind(db);
    const origExecute = db.execute.bind(db);
    const origGetConn = db.getConnection.bind(db);

    let mockDemoCount = 0;

    db.execute = async (sql, params = []) => {
        recordedQueries.push({ sql, params });
        return [{ insertId: 101 }];
    };

    db.query = async (sql, params = []) => {
        recordedQueries.push({ sql, params });
        if (sql.includes("COUNT(*) AS total_views")) {
            const isLive = params[0] === "live";
            return [[{ total_views: isLive ? 3 : 420, active_posts_count: isLive ? 1 : 12 }]];
        }
        if (sql.includes("previous_period_views")) {
            return [[{ previous_period_views: params[0] === "live" ? 1 : 300 }]];
        }
        if (sql.includes("today_views")) {
            return [[{ today_views: params[0] === "live" ? 1 : 24 }]];
        }
        if (sql.includes("yesterday_views")) {
            return [[{ yesterday_views: params[0] === "live" ? 0 : 19 }]];
        }
        if (sql.includes("LIMIT 1")) {
            if (params[0] === "live") return [[]];
            return [[{ post_id: "demo-post-01", post_title: "Top Demo Post", views: 95 }]];
        }
        if (sql.includes("DATE_FORMAT(viewed_at")) {
            const today = new Date().toISOString().slice(0, 10);
            return [[{ date: today, views: params[0] === "live" ? 1 : 24 }]];
        }
        if (sql.includes("ORDER BY total_views DESC, post_id ASC")) {
            return [[
                { post_id: "demo-post-01", post_title: "Top Demo Post", total_views: 95 },
                { post_id: "demo-post-02", post_title: "Second Demo Post", total_views: 70 }
            ]];
        }
        return [[]];
    };

    db.getConnection = async () => ({
        beginTransaction: async () => {},
        commit: async () => {},
        rollback: async () => {},
        release: () => {},
        query: async (sql, params = []) => {
            recordedQueries.push({ sql, params });
            if (sql.includes("SELECT COUNT(*) AS total FROM page_views WHERE source = 'demo'")) {
                return [[{ total: mockDemoCount }]];
            }
            if (sql.includes("DELETE FROM page_views")) {
                assert.ok(sql.includes("WHERE source = 'demo'"), "DELETE must ONLY target source = 'demo'!");
                mockDemoCount = 0;
                return [{ affectedRows: 100 }];
            }
            if (sql.includes("INSERT INTO page_views")) {
                mockDemoCount += params.length / 4;
                return [{ affectedRows: params.length / 4 }];
            }
            return [[]];
        }
    });

    const app = require("../src/server");

    try {
        // Existing POST /view untouched
        const viewRes = await invokeApp(app, "POST", "/api/analytics/view", {
            post_id: "live-1",
            post_title: "Live Post"
        });
        assert.strictEqual(viewRes.status, 201);
        assert.strictEqual(viewRes.body.success, true);

        // Summary demo vs live
        const sumDemo = await invokeApp(app, "GET", "/api/analytics/summary?mode=demo&days=30");
        assert.strictEqual(sumDemo.status, 200);
        assert.strictEqual(sumDemo.body.data.total_views, 420);
        assert.strictEqual(sumDemo.body.data.growth_percent, 40);

        const sumLive = await invokeApp(app, "GET", "/api/analytics/summary?mode=live&days=30");
        assert.strictEqual(sumLive.status, 200);
        assert.strictEqual(sumLive.body.data.total_views, 3);

        // Daily zero-fill for 7, 30, 90 days
        for (const d of [7, 30, 90]) {
            const dailyRes = await invokeApp(app, "GET", `/api/analytics/daily?mode=demo&days=${d}`);
            assert.strictEqual(dailyRes.status, 200);
            assert.strictEqual(dailyRes.body.data.series.length, d, `Expected ${d} daily entries`);
        }

        // Popular & Insights
        const popRes = await invokeApp(app, "GET", "/api/analytics/popular?mode=demo&limit=5");
        assert.strictEqual(popRes.status, 200);
        assert.strictEqual(popRes.body.data.articles[0].rank, 1);

        const insRes = await invokeApp(app, "GET", "/api/analytics/insights?mode=demo&days=30");
        assert.strictEqual(insRes.status, 200);
        assert.ok(insRes.body.data.insights.length >= 3);

        // Demo Seed (first time seeds, second time is idempotent)
        const seed1 = await invokeApp(app, "POST", "/api/analytics/demo/seed", {});
        assert.strictEqual(seed1.status, 201);
        assert.strictEqual(seed1.body.data.seeded, true);

        const seed2 = await invokeApp(app, "POST", "/api/analytics/demo/seed", {});
        assert.strictEqual(seed2.status, 200);
        assert.strictEqual(seed2.body.data.already_seeded, true);

        // Add views (valid 1/10/50 and invalid 99)
        const add10 = await invokeApp(app, "POST", "/api/analytics/demo/add-views", { count: 10 });
        assert.strictEqual(add10.status, 201);
        assert.strictEqual(add10.body.data.added_views, 10);

        const addBad = await invokeApp(app, "POST", "/api/analytics/demo/add-views", { count: 99 });
        assert.strictEqual(addBad.status, 400);

        // Reset demo only
        const resetRes = await invokeApp(app, "POST", "/api/analytics/demo/reset", {});
        assert.strictEqual(resetRes.status, 200);
        assert.strictEqual(resetRes.body.data.seeded, true);

        console.log("✓ Test 3: Toàn bộ API endpoints, zero-fill 7/30/90 ngày, idempotent seed, add-views, reset & tách biệt Demo/Live đều đạt!");
    } finally {
        db.query = origQuery;
        db.execute = origExecute;
        db.getConnection = origGetConn;
        await db.end();
    }

    console.log("\nALL TESTS PASSED.");
}

runTests().catch((err) => {
    console.error("TEST FAILED:", err);
    process.exit(1);
});
