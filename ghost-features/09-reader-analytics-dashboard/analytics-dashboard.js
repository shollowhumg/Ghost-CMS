/**
 * Reader Analytics Dashboard Controller
 * Connects directly to the existing Node.js + Express + MySQL backend.
 */
(function () {
  'use strict';

  var API_BASE_URL = 'http://localhost:3000/api/analytics';

  var state = {
    mode: 'demo',
    days: 30,
    limit: 5,
    loading: false,
    chartInstance: null
  };

  function el(id) {
    return document.getElementById(id);
  }

  function formatNumber(n) {
    var num = Number(n || 0);
    return Number.isFinite(num) ? num.toLocaleString('vi-VN') : '0';
  }

  function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
  }

  function setLoading(isLoading) {
    state.loading = isLoading;
    var bar = el('ra-loading-bar');
    if (bar) bar.hidden = !isLoading;

    var refreshBtn = el('ra-refresh-btn');
    if (refreshBtn) refreshBtn.disabled = isLoading;
  }

  function showToast(message, type) {
    var toast = el('ra-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.className = 'ra-toast ' + (type === 'error' ? 'is-error' : 'is-success');
    toast.hidden = false;

    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.hidden = true;
    }, 3500);
  }

  function showErrorBanner(title, message) {
    var banner = el('ra-error-banner');
    if (!banner) return;
    el('ra-error-title').textContent = title;
    el('ra-error-message').textContent = message;
    banner.hidden = false;
  }

  function hideErrorBanner() {
    var banner = el('ra-error-banner');
    if (banner) banner.hidden = true;
  }

  async function apiRequest(path, options) {
    var response = await fetch(API_BASE_URL + path, options);
    var payload;
    try {
      payload = await response.json();
    } catch (e) {
      throw new Error('Backend trả về dữ liệu JSON không hợp lệ.');
    }
    if (!response.ok || !payload || payload.success !== true) {
      throw new Error((payload && payload.message) || ('Lỗi API (' + response.status + ')'));
    }
    return payload;
  }

  function updateModeUI() {
    var isDemo = state.mode === 'demo';
    var badge = el('ra-mode-badge');
    var badgeText = el('ra-mode-badge-text');
    var demoPanel = el('ra-demo-controls');
    var navDemo = el('ra-nav-demo');

    if (badge && badgeText) {
      badge.classList.toggle('is-demo', isDemo);
      badge.classList.toggle('is-live', !isDemo);
      badgeText.textContent = isDemo ? 'DEMO MODE' : 'LIVE MODE';
    }

    if (demoPanel) demoPanel.hidden = !isDemo;
    if (navDemo) navDemo.style.display = isDemo ? '' : 'none';

    el('ra-btn-mode-demo').classList.toggle('is-active', isDemo);
    el('ra-btn-mode-live').classList.toggle('is-active', !isDemo);

    document.querySelectorAll('[data-days]').forEach(function (btn) {
      btn.classList.toggle('is-active', Number(btn.dataset.days) === state.days);
    });
  }

  function renderSummary(data) {
    el('ra-total-views').textContent = formatNumber(data.total_views);
    el('ra-today-views').textContent = formatNumber(data.today_views);
    el('ra-active-posts').textContent = formatNumber(data.active_posts_count);

    var growth = Number(data.growth_percent || 0);
    var growthEl = el('ra-total-growth');
    if (data.previous_period_views === 0 && data.total_views === 0) {
      growthEl.innerHTML = '<span class="ra-trend-flat">Chưa có dữ liệu kỳ trước</span>';
    } else if (growth > 0) {
      growthEl.innerHTML = '<span class="ra-trend-up">▲ +' + growth + '%</span> so với kỳ trước (' + formatNumber(data.previous_period_views) + ')';
    } else if (growth < 0) {
      growthEl.innerHTML = '<span class="ra-trend-down">▼ ' + growth + '%</span> so với kỳ trước (' + formatNumber(data.previous_period_views) + ')';
    } else {
      growthEl.innerHTML = '<span class="ra-trend-flat">● 0%</span> ổn định so với kỳ trước';
    }

    el('ra-today-compare').textContent = 'Hôm qua: ' + formatNumber(data.yesterday_views) + ' lượt xem';

    if (data.top_post) {
      el('ra-top-post-title').textContent = data.top_post.post_title || data.top_post.post_id;
      el('ra-top-post-views').textContent = formatNumber(data.top_post.views) + ' lượt xem trong ' + state.days + ' ngày';
    } else {
      el('ra-top-post-title').textContent = 'Chưa có bài viết';
      el('ra-top-post-views').textContent = '0 lượt xem';
    }

    el('ra-active-posts-sub').textContent = 'Trong ' + state.days + ' ngày gần nhất (' + state.mode.toUpperCase() + ')';
  }

  function renderChart(data) {
    var series = Array.isArray(data.series) ? data.series : [];
    var emptyEl = el('ra-chart-empty');
    var canvas = el('ra-traffic-chart');
    var trendPill = el('ra-chart-trend-pill');

    el('ra-chart-subtitle').textContent = 'Lượt xem theo ngày trong ' + state.days + ' ngày gần nhất (' + (state.mode === 'demo' ? 'Dữ liệu mô phỏng' : 'Dữ liệu thực tế') + ')';

    var totalInSeries = series.reduce(function (sum, item) {
      return sum + Number(item.views || 0);
    }, 0);

    if (emptyEl) emptyEl.hidden = totalInSeries > 0;

    // Trend pill calculation
    if (series.length >= 2 && totalInSeries > 0) {
      var mid = Math.floor(series.length / 2);
      var firstAvg = series.slice(0, mid).reduce(function (s, d) { return s + d.views; }, 0) / mid;
      var secondAvg = series.slice(mid).reduce(function (s, d) { return s + d.views; }, 0) / (series.length - mid);
      if (secondAvg > firstAvg * 1.1) {
        trendPill.textContent = '📈 Xu hướng tăng';
      } else if (secondAvg < firstAvg * 0.9) {
        trendPill.textContent = '📉 Xu hướng giảm';
      } else {
        trendPill.textContent = '➖ Xu hướng ổn định';
      }
    } else {
      trendPill.textContent = 'Chưa có xu hướng';
    }

    if (typeof window.Chart !== 'function' || !canvas) {
      return;
    }

    var isDark = document.documentElement.classList.contains('dark-mode');
    var lineColor = state.mode === 'demo' ? '#4f46e5' : '#059669';
    var fillColor = state.mode === 'demo' ? 'rgba(79, 70, 229, 0.14)' : 'rgba(5, 150, 105, 0.14)';
    var gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)';
    var tickColor = isDark ? '#9ca3af' : '#6b7280';

    var labels = series.map(function (item) {
      return item.date.slice(5); // MM-DD
    });
    var values = series.map(function (item) {
      return Number(item.views || 0);
    });

    if (state.chartInstance) {
      state.chartInstance.destroy();
    }

    state.chartInstance = new window.Chart(canvas.getContext('2d'), {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Lượt xem',
            data: values,
            borderColor: lineColor,
            backgroundColor: fillColor,
            borderWidth: 2.5,
            fill: true,
            tension: 0.35,
            pointRadius: state.days <= 30 ? 3 : 1.5,
            pointHoverRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: function (items) {
                var idx = items[0] ? items[0].dataIndex : 0;
                return series[idx] ? 'Ngày ' + series[idx].date : '';
              },
              label: function (ctx) {
                return ' ' + formatNumber(ctx.parsed.y) + ' lượt xem';
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: tickColor,
              maxTicksLimit: 10
            }
          },
          y: {
            beginAtZero: true,
            grid: { color: gridColor },
            ticks: {
              precision: 0,
              color: tickColor
            }
          }
        }
      }
    });
  }

  function renderPopular(data) {
    var tbody = el('ra-popular-tbody');
    var articles = Array.isArray(data.articles) ? data.articles : [];

    if (!articles.length) {
      tbody.innerHTML = '<tr><td colspan="4" class="ra-table-empty">Chưa có bài viết nào được ghi nhận lượt xem ở chế độ ' + escapeHtml(state.mode.toUpperCase()) + '.</td></tr>';
      return;
    }

    var maxViews = Math.max(1, Number(articles[0].total_views || 1));

    tbody.innerHTML = articles.map(function (item) {
      var widthPercent = Math.round((Number(item.total_views || 0) / maxViews) * 100);
      var rankClass = item.rank === 1 ? 'ra-rank-badge is-top1' : 'ra-rank-badge';
      return (
        '<tr>' +
          '<td class="ra-col-rank"><span class="' + rankClass + '">#' + escapeHtml(item.rank) + '</span></td>' +
          '<td class="ra-article-title-cell">' + escapeHtml(item.post_title || item.post_id) + '</td>' +
          '<td class="ra-col-bar"><div class="ra-bar-track"><div class="ra-bar-fill" style="width:' + widthPercent + '%"></div></div></td>' +
          '<td class="ra-col-views">' + formatNumber(item.total_views) + '</td>' +
        '</tr>'
      );
    }).join('');
  }

  function getInsightIcon(type) {
    var map = {
      growth: '📈',
      decline: '📉',
      stable: '➖',
      top_post: '🏆',
      peak_day: '🔥',
      trend: '🧭',
      empty: '📭'
    };
    return map[type] || '💡';
  }

  function renderInsights(data) {
    var listEl = el('ra-insights-list');
    var insights = Array.isArray(data.insights) ? data.insights : [];

    if (!insights.length) {
      listEl.innerHTML = '<div class="ra-insight-empty">Chưa có nhận xét cho khoảng thời gian này.</div>';
      return;
    }

    listEl.innerHTML = insights.map(function (item) {
      return (
        '<div class="ra-insight-item">' +
          '<span class="ra-insight-icon">' + getInsightIcon(item.type) + '</span>' +
          '<div>' +
            '<h3 class="ra-insight-title">' + escapeHtml(item.title) + '</h3>' +
            '<p class="ra-insight-desc">' + escapeHtml(item.description) + '</p>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  async function loadDashboard() {
    updateModeUI();
    setLoading(true);
    hideErrorBanner();

    try {
      var mode = state.mode;
      var days = state.days;
      var limit = state.limit;

      var results = await Promise.all([
        apiRequest('/summary?mode=' + mode + '&days=' + days),
        apiRequest('/daily?mode=' + mode + '&days=' + days),
        apiRequest('/popular?mode=' + mode + '&limit=' + limit),
        apiRequest('/insights?mode=' + mode + '&days=' + days)
      ]);

      renderSummary(results[0].data);
      renderChart(results[1].data);
      renderPopular(results[2].data);
      renderInsights(results[3].data);
    } catch (error) {
      showErrorBanner(
        'Không thể tải dữ liệu Analytics',
        error.message + ' (Kiểm tra backend tại ' + API_BASE_URL + ')'
      );
    } finally {
      setLoading(false);
    }
  }

  function setDemoButtonsDisabled(disabled) {
    document.querySelectorAll('.ra-demo-btn').forEach(function (btn) {
      btn.disabled = disabled;
    });
  }

  async function handleAddViews(count) {
    if (state.mode !== 'demo') return;
    setDemoButtonsDisabled(true);
    try {
      var res = await apiRequest('/demo/add-views', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count: count })
      });
      showToast(res.message || ('Đã thêm ' + count + ' lượt xem mô phỏng.'), 'success');
      await loadDashboard();
    } catch (error) {
      showToast('Lỗi: ' + error.message, 'error');
    } finally {
      setDemoButtonsDisabled(false);
    }
  }

  async function handleResetDemo() {
    if (state.mode !== 'demo') return;
    var confirmed = window.confirm('Bạn có chắc muốn reset toàn bộ dữ liệu Demo về trạng thái ban đầu? (Dữ liệu Live sẽ được giữ nguyên)');
    if (!confirmed) return;

    setDemoButtonsDisabled(true);
    try {
      var res = await apiRequest('/demo/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      showToast(res.message || 'Đã reset dữ liệu demo thành công.', 'success');
      await loadDashboard();
    } catch (error) {
      showToast('Lỗi: ' + error.message, 'error');
    } finally {
      setDemoButtonsDisabled(false);
    }
  }

  function bindEvents() {
    el('ra-btn-mode-demo').addEventListener('click', function () {
      if (state.mode !== 'demo') {
        state.mode = 'demo';
        loadDashboard();
      }
    });

    el('ra-btn-mode-live').addEventListener('click', function () {
      if (state.mode !== 'live') {
        state.mode = 'live';
        loadDashboard();
      }
    });

    document.querySelectorAll('[data-days]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var days = Number(btn.dataset.days);
        if (days !== state.days) {
          state.days = days;
          loadDashboard();
        }
      });
    });

    el('ra-popular-limit').addEventListener('change', function (e) {
      state.limit = Number(e.target.value) || 5;
      loadDashboard();
    });

    el('ra-refresh-btn').addEventListener('click', loadDashboard);
    el('ra-retry-btn').addEventListener('click', loadDashboard);

    document.querySelectorAll('[data-add-views]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        handleAddViews(Number(btn.dataset.addViews));
      });
    });

    el('ra-reset-demo-btn').addEventListener('click', handleResetDemo);

    // Sidebar active highlight
    document.querySelectorAll('.ra-nav-item').forEach(function (link) {
      link.addEventListener('click', function () {
        document.querySelectorAll('.ra-nav-item').forEach(function (item) {
          item.classList.remove('is-active');
        });
        link.classList.add('is-active');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!el('ra-traffic-chart')) return;
    bindEvents();
    loadDashboard();
  });
})();
