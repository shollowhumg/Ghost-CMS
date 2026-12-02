const db = require("../config/db");
const { ensureAnalyticsSchema } = require("../config/initDb");
const { seedDemoData } = require("../services/demoSeedService");

async function main() {
    const force = process.argv.includes("--force");
    try {
        console.log("1. Kiểm tra và cập nhật schema bảng page_views...");
        await ensureAnalyticsSchema();

        console.log(`2. Khởi tạo dữ liệu demo (force=${force})...`);
        const result = await seedDemoData({ force });
        console.log("Kết quả:", result);
    } catch (error) {
        console.error("Seed dữ liệu demo thất bại:", error.message);
        process.exitCode = 1;
    } finally {
        await db.end();
    }
}

main();
