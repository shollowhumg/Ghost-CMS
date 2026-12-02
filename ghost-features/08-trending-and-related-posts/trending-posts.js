/**
 * Trending Posts Sorter (Synced with MySQL Analytics Backend, with localStorage fallback)
 * Ranks candidate posts on the homepage using live view counts from MySQL,
 * featured status, and recency, then displays Top 4.
 */
(function() {
  var API_POPULAR_LIVE = 'http://localhost:3000/api/analytics/popular?mode=live&limit=50';

  function renderTrending(grid, cards, apiViewsMap) {
    var MAX_TRENDING = 4;

    var scored = cards.map(function(card) {
      var postId = card.getAttribute('data-post-id');
      var isFeatured = card.getAttribute('data-featured') === '1';
      var origIndex = parseInt(card.getAttribute('data-index') || '0', 10);
      var views = apiViewsMap && apiViewsMap.has(postId)
        ? apiViewsMap.get(postId)
        : parseInt(localStorage.getItem('ghost_views_' + postId) || '0', 10);

      var badge = card.querySelector('[data-views-badge]');
      if (badge) {
        badge.textContent = '👁️ ' + views.toLocaleString('vi-VN') + ' lượt xem';
      }

      var score = (views * 10) + (isFeatured ? 5 : 0) - (origIndex * 0.1);
      return {
        card: card,
        score: score
      };
    });

    scored.sort(function(a, b) {
      return b.score - a.score;
    });

    scored.forEach(function(item, idx) {
      var rankEl = item.card.querySelector('.kendi-trending-rank');
      if (rankEl) {
        rankEl.textContent = '#' + (idx + 1);
      }
      if (idx < MAX_TRENDING) {
        item.card.style.display = '';
        grid.appendChild(item.card);
      } else {
        item.card.style.display = 'none';
      }
    });
  }

  async function initTrendingPosts() {
    var grid = document.getElementById('kendi-trending-grid');
    if (!grid) return;

    var cards = Array.prototype.slice.call(grid.querySelectorAll('.kendi-trending-card'));
    if (!cards.length) return;

    try {
      var res = await fetch(API_POPULAR_LIVE);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var payload = await res.json();
      var map = new Map();
      if (payload && payload.success && payload.data && Array.isArray(payload.data.articles)) {
        payload.data.articles.forEach(function(item) {
          map.set(item.post_id, Number(item.total_views || 0));
        });
      }
      renderTrending(grid, cards, map);
    } catch (_) {
      renderTrending(grid, cards, null);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTrendingPosts);
  } else {
    initTrendingPosts();
  }
})();
