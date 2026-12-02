
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");
const { ensureAnalyticsSchema } = require("./config/initDb");
const analyticsRoutes = require("./routes/analytics");

const app = express();

app.use(cors());
app.use(express.json());

// Kiểm tra server
app.get("/", (req, res) => {
    res.json({
        message: "Ghost Analytics API is running"
    });
});

// Đăng ký API Analytics
app.use("/api/analytics", analyticsRoutes);

// Kiểm tra kết nối MySQL và cập nhật schema an toàn khi khởi chạy server
if (require.main === module) {
    db.getConnection()
        .then(async (connection) => {
            console.log("MySQL connected successfully!");
            connection.release();
            await ensureAnalyticsSchema();
        })
        .catch((error) => {
            console.error("MySQL connection/migration warning:", error.message);
        });

    const PORT = process.env.PORT || 3001;
    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
}

module.exports = app;
