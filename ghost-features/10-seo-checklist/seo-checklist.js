/**
 * Basic SEO Checklist for Ghost CMS Posts
 * Checks: Title, Meta Description, Heading structure (H1/H2/H3), Image Alt attributes.
 */
(function () {
  'use strict';

  function checkTitle() {
    var h1 = document.querySelector('.article-title');
    var titleText = (h1 ? h1.textContent : document.title || '').trim();
    var len = titleText.length;
    var passed = len >= 30 && len <= 60;

    return {
      label: 'Title (Tiêu đề bài viết)',
      passed: passed,
      detail: len === 0
        ? 'Không tìm thấy tiêu đề bài viết.'
        : 'Độ dài hiện tại: ' + len + ' ký tự (Khuyến nghị: 30–60 ký tự).'
    };
  }

  function checkMetaDescription() {
    var meta = document.querySelector('meta[name="description"]');
    var desc = meta && meta.getAttribute('content') ? meta.getAttribute('content').trim() : '';
    var len = desc.length;
    var passed = len >= 70 && len <= 160;

    return {
      label: 'Meta Description (Mô tả SEO)',
      passed: passed,
      detail: len === 0
        ? 'Chưa có thẻ Meta Description (Khuyến nghị: 70–160 ký tự).'
        : 'Độ dài hiện tại: ' + len + ' ký tự (Khuyến nghị: 70–160 ký tự).'
    };
  }

  function checkHeadings() {
    var h1Count = document.querySelectorAll('h1').length;
    var content = document.querySelector('.gh-content');
    var h2Count = content ? content.querySelectorAll('h2').length : 0;
    var h3Count = content ? content.querySelectorAll('h3').length : 0;
    var passed = h1Count === 1 && (h2Count + h3Count) >= 1;

    return {
      label: 'Heading (Cấu trúc H1, H2, H3)',
      passed: passed,
      detail: 'Tìm thấy ' + h1Count + ' thẻ H1, ' + h2Count + ' thẻ H2, ' + h3Count + ' thẻ H3 (Cần đúng 1 H1 và ít nhất 1 H2/H3 trong bài).'
    };
  }

  function checkImageAlt() {
    var article = document.querySelector('.article');
    var allImgs = article ? Array.prototype.slice.call(article.querySelectorAll('img')) : [];
    // Bỏ qua avatar tác giả nhỏ
    var contentImgs = allImgs.filter(function (img) {
      return !img.classList.contains('author-profile-image');
    });

    if (contentImgs.length === 0) {
      return {
        label: 'Alt ảnh (Mô tả hình ảnh)',
        passed: false,
        detail: 'Bài viết chưa có hình ảnh minh họa nào (Nên thêm ảnh có thuộc tính alt).'
      };
    }

    var missingAlt = contentImgs.filter(function (img) {
      var alt = img.getAttribute('alt');
      return !alt || !alt.trim();
    }).length;

    var passed = missingAlt === 0;
    return {
      label: 'Alt ảnh (Mô tả hình ảnh)',
      passed: passed,
      detail: passed
        ? 'Tất cả ' + contentImgs.length + '/' + contentImgs.length + ' ảnh đều có thuộc tính alt đầy đủ.'
        : 'Có ' + missingAlt + '/' + contentImgs.length + ' ảnh đang thiếu thuộc tính alt.'
    };
  }

  function renderChecklist() {
    var container = document.getElementById('seo-checklist');
    var listEl = document.getElementById('seo-checklist-list');
    var scoreBadge = document.getElementById('seo-score-badge');
    var toggleBtn = document.getElementById('seo-checklist-toggle');
    var bodyEl = document.getElementById('seo-checklist-body');

    if (!container || !listEl || !scoreBadge) return;

    var results = [
      checkTitle(),
      checkMetaDescription(),
      checkHeadings(),
      checkImageAlt()
    ];

    var passedCount = results.filter(function (r) { return r.passed; }).length;
    var totalCount = results.length;

    scoreBadge.textContent = passedCount + '/' + totalCount + ' Đạt';
    scoreBadge.className = 'seo-score-badge ' + (passedCount === totalCount ? 'is-all-pass' : 'is-partial');

    listEl.innerHTML = '';
    results.forEach(function (item) {
      var li = document.createElement('li');
      li.className = 'seo-checklist-item ' + (item.passed ? 'is-pass' : 'is-fail');

      var left = document.createElement('div');
      left.className = 'seo-item-info';

      var title = document.createElement('div');
      title.className = 'seo-item-label';
      title.textContent = item.label;

      var detail = document.createElement('div');
      detail.className = 'seo-item-detail';
      detail.textContent = item.detail;

      left.appendChild(title);
      left.appendChild(detail);

      var status = document.createElement('span');
      status.className = 'seo-status-pill ' + (item.passed ? 'is-pass' : 'is-fail');
      status.textContent = item.passed ? '✓ Đạt' : '✕ Chưa đạt';

      li.appendChild(left);
      li.appendChild(status);
      listEl.appendChild(li);
    });

    if (toggleBtn && bodyEl) {
      var handleToggle = function () {
        var isCollapsed = container.classList.toggle('is-collapsed');
        toggleBtn.setAttribute('aria-expanded', String(!isCollapsed));
      };
      toggleBtn.addEventListener('click', handleToggle);
      toggleBtn.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleToggle();
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderChecklist);
  } else {
    renderChecklist();
  }
})();
