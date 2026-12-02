/**
 * Enhanced Auto Table of Contents (TOC) — Compact Sticky Left Sidebar
 * Features:
 *  - Compact fixed left sidebar TOC, always visible while reading
 *  - Vertical reading progress bar inside TOC
 *  - Auto-generate from h2/h3 headings
 *  - Active heading highlight (scroll spy)
 *  - Collapsible toggle with animation
 *  - Smooth scroll to heading
 */
(function () {
  'use strict';

  function initTOC() {
    var content = document.querySelector('.gh-content');
    if (!content) return;

    var headings = content.querySelectorAll('h2, h3');
    if (headings.length < 2) return;

    // Prevent duplicate
    if (document.querySelector('.gh-toc-sidebar')) return;

    // === Build TOC sidebar container ===
    var tocSidebar = document.createElement('aside');
    tocSidebar.className = 'gh-toc-sidebar';
    tocSidebar.setAttribute('aria-label', 'Mục lục bài viết');

    var tocInner = document.createElement('div');
    tocInner.className = 'gh-toc-inner';

    // Header row: title + toggle button
    var header = document.createElement('div');
    header.className = 'gh-toc-header';

    var title = document.createElement('div');
    title.className = 'gh-toc-title';
    title.innerHTML = '<span class="gh-toc-icon">📑</span> Mục lục';

    var toggleBtn = document.createElement('button');
    toggleBtn.className = 'gh-toc-toggle';
    toggleBtn.setAttribute('aria-label', 'Thu gọn/Mở rộng mục lục');
    toggleBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';

    header.appendChild(title);
    header.appendChild(toggleBtn);
    tocInner.appendChild(header);

    // Body row: vertical progress bar + scrollable list
    var tocBody = document.createElement('div');
    tocBody.className = 'gh-toc-body';

    var progressWrap = document.createElement('div');
    progressWrap.className = 'gh-toc-progress-wrap';
    var progressBar = document.createElement('div');
    progressBar.className = 'gh-toc-progress-bar';
    progressWrap.appendChild(progressBar);

    var listWrap = document.createElement('div');
    listWrap.className = 'gh-toc-list-wrap';

    var ul = document.createElement('ul');
    ul.className = 'gh-toc-list';

    var tocItems = [];

    headings.forEach(function (h, index) {
      if (!h.id) {
        var slug = h.textContent
          .trim()
          .toLowerCase()
          .replace(/[^\w\s\u00C0-\u024F-]/g, '')
          .replace(/\s+/g, '-');
        h.id = slug || 'section-' + index;
      }

      var li = document.createElement('li');
      var level = h.tagName.toLowerCase();
      li.className = 'gh-toc-item toc-' + level;
      li.setAttribute('data-index', index);

      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.setAttribute('data-toc-target', h.id);

      var num = document.createElement('span');
      num.className = 'gh-toc-num';
      num.textContent = (index + 1 < 10 ? '0' : '') + (index + 1);

      var text = document.createElement('span');
      text.className = 'gh-toc-text';
      text.textContent = h.textContent;

      a.appendChild(num);
      a.appendChild(text);

      a.addEventListener('click', function (e) {
        e.preventDefault();
        var target = document.getElementById(h.id);
        if (target) {
          var offset = 90;
          var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
          window.scrollTo({ top: top, behavior: 'smooth' });
          history.pushState(null, null, '#' + h.id);
        }
      });

      li.appendChild(a);
      ul.appendChild(li);
      tocItems.push({ li: li, heading: h, id: h.id });
    });

    listWrap.appendChild(ul);
    tocBody.appendChild(progressWrap);
    tocBody.appendChild(listWrap);
    tocInner.appendChild(tocBody);
    tocSidebar.appendChild(tocInner);

    document.body.appendChild(tocSidebar);

    // === Toggle collapse ===
    var isCollapsed = false;
    toggleBtn.addEventListener('click', function () {
      isCollapsed = !isCollapsed;
      tocSidebar.classList.toggle('is-collapsed', isCollapsed);
      toggleBtn.setAttribute('aria-expanded', !isCollapsed);
    });

    // === Scroll Spy & Vertical Progress ===
    var ticking = false;
    var article = content.closest('article') || content;

    function onScroll() {
      if (ticking) return;
      ticking = true;

      requestAnimationFrame(function () {
        ticking = false;
        var scrollY = window.pageYOffset;
        var viewHeight = window.innerHeight;
        var docHeight = document.documentElement.scrollHeight;
        var offset = 120;

        // Show/hide TOC based on article visibility
        var articleRect = article.getBoundingClientRect();
        var articleTop = articleRect.top + scrollY;
        var articleBottom = articleTop + articleRect.height;
        var isInArticle = scrollY >= articleTop - 200 && scrollY <= articleBottom + 100;
        tocSidebar.classList.toggle('is-visible', isInArticle);

        // Find current active heading
        var activeIndex = -1;
        for (var i = tocItems.length - 1; i >= 0; i--) {
          var rect = tocItems[i].heading.getBoundingClientRect();
          if (rect.top <= offset) {
            activeIndex = i;
            break;
          }
        }

        // Update active class
        tocItems.forEach(function (item, idx) {
          item.li.classList.toggle('is-active', idx === activeIndex);
        });

        // Scroll active item into view within TOC list
        if (activeIndex >= 0) {
          var activeLi = tocItems[activeIndex].li;
          var listRect = listWrap.getBoundingClientRect();
          var liRect = activeLi.getBoundingClientRect();
          if (liRect.bottom > listRect.bottom || liRect.top < listRect.top) {
            activeLi.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          }
        }

        // Update vertical progress bar height
        var contentRect = content.getBoundingClientRect();
        var contentTop = contentRect.top + scrollY;
        var contentBottom = contentTop + contentRect.height;
        var scrollable = contentBottom - contentTop - viewHeight;
        var progress = 0;
        if (scrollable <= 0) {
          progress = scrollY >= contentTop ? 100 : 0;
        } else if (scrollY >= contentTop) {
          progress = ((scrollY - contentTop) / scrollable) * 100;
        }
        if (scrollY + viewHeight >= docHeight - 2) progress = 100;
        progressBar.style.height = Math.max(0, Math.min(100, progress)) + '%';
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTOC);
  } else {
    initTOC();
  }
})();
