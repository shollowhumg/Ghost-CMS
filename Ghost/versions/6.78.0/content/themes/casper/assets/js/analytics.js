
/**
 * Ghost CMS - Analytics Client
 * Module thu thập lượt xem bài viết
 */

const ANALYTICS_CONFIG = {
    apiUrl: "http://localhost:3000/api/analytics/view",
    enabled: true
};

document.addEventListener("DOMContentLoaded", async () => {

    // Kiểm tra Analytics có được bật không
    if (!ANALYTICS_CONFIG.enabled) {
        return;
    }

    // Lấy thông tin bài viết từ HTML
    const postElement = document.getElementById("ghost-analytics");

    // Không phải trang bài viết thì không ghi nhận
    if (!postElement) {
        return;
    }

    const postId = postElement.dataset.postId;
    const postTitle = postElement.dataset.postTitle;

    // Kiểm tra dữ liệu
    if (!postId || !postTitle) {
        console.error("Analytics: Thiếu thông tin bài viết");
        return;
    }

    // Chuẩn bị dữ liệu
    const viewData = {
        post_id: postId,
        post_title: postTitle
    };

    try {
        // Gửi dữ liệu đến Backend
        const response = await fetch(ANALYTICS_CONFIG.apiUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(viewData)
        });

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const result = await response.json();

        console.log("Analytics thành công:", result);
        window.dispatchEvent(new CustomEvent("ghost:view-recorded", { detail: { postId } }));

    } catch (error) {
        console.error("Analytics Error:", error);
    }
});
