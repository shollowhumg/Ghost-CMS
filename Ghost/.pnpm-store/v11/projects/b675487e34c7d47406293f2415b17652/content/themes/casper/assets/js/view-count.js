/**
 * Post View Counter (Synced with MySQL Analytics Backend, with localStorage fallback)
 */
(function() {
  var API_POPULAR_LIVE = 'http://localhost:3000/api/analytics/popular?mode=live&limit=50';

  function updateLocalFallback(postId, viewBadge) {
    var storageKey = 'ghost_views_' + postId;
    var currentViews = parseInt(localStorage.getItem(storageKey) || '0', 10);
    var sessionKey = 'ghost_viewed_' + postId;
    if (!sessionStorage.getItem(sessionKey)) {
      currentViews += 1;
      localStorage.setItem(storageKey, currentViews);
      sessionStorage.setItem(sessionKey, 'true');
    }
    viewBadge.textContent = '👁️ ' + currentViews.toLocaleString('vi-VN') + ' lượt xem';
  }

  async function syncViewCountFromApi(postId, viewBadge) {
    try {
      var res = await fetch(API_POPULAR_LIVE);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var payload = await res.json();
      if (!payload || !payload.success || !payload.data || !Array.isArray(payload.data.articles)) {
        throw new Error('Invalid payload');
      }
      var found = payload.data.articles.find(function(item) {
        return item.post_id === postId;
      });
      var views = found ? Number(found.total_views || 0) : 1;
      localStorage.setItem('ghost_views_' + postId, views);
      viewBadge.textContent = '👁️ ' + views.toLocaleString('vi-VN') + ' lượt xem';
    } catch (_) {
      updateLocalFallback(postId, viewBadge);
    }
  }

  function initViewCount() {
    var viewBadge = document.getElementById('post-view-count');
    var postEl = document.getElementById('ghost-analytics');
    if (!viewBadge || !postEl) return;

    var postId = postEl.dataset.postId;
    if (!postId) return;

    syncViewCountFromApi(postId, viewBadge);

    window.addEventListener('ghost:view-recorded', function(e) {
      if (e.detail && e.detail.postId === postId) {
        syncViewCountFromApi(postId, viewBadge);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initViewCount);
  } else {
    initViewCount();
  }
})();
