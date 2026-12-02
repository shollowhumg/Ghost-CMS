/**
 * Dark Mode Toggle for Ghost Casper Theme (Top-Right Header Placement)
 */
(function() {
  var STORAGE_KEY = 'casper_theme';

  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark-mode');
    } else {
      document.documentElement.classList.remove('dark-mode');
    }
  }

  // Apply immediately if saved
  var savedTheme = localStorage.getItem(STORAGE_KEY);
  if (savedTheme) {
    applyTheme(savedTheme);
  }

  function updateAllIcons() {
    var isDark = document.documentElement.classList.contains('dark-mode');
    var buttons = document.querySelectorAll('.theme-toggle-btn');
    buttons.forEach(function(btn) {
      btn.innerHTML = isDark ? '☀️' : '🌙';
      btn.title = isDark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối';
    });
  }

  function createButton(extraClass, id) {
    var btn = document.createElement('button');
    if (id) btn.id = id;
    btn.type = 'button';
    btn.className = 'theme-toggle-btn gh-icon-btn ' + (extraClass || '');
    btn.setAttribute('aria-label', 'Toggle Dark Mode');

    btn.addEventListener('click', function() {
      var isDark = document.documentElement.classList.contains('dark-mode');
      var newTheme = isDark ? 'light' : 'dark';
      applyTheme(newTheme);
      localStorage.setItem(STORAGE_KEY, newTheme);
      updateAllIcons();
    });

    return btn;
  }

  function initToggleBtn() {
    if (document.getElementById('theme-toggle-btn')) return;

    var headerActions = document.querySelector('#gh-head .gh-head-actions');
    var headerBrand = document.querySelector('#gh-head .gh-head-brand');
    var burger = headerBrand ? headerBrand.querySelector('.gh-burger') : null;

    if (headerActions) {
      var desktopBtn = createButton('theme-toggle-desktop', 'theme-toggle-btn');
      headerActions.insertBefore(desktopBtn, headerActions.firstChild);

      if (headerBrand && burger) {
        var mobileBtn = createButton('theme-toggle-mobile', 'theme-toggle-btn-mobile');
        headerBrand.insertBefore(mobileBtn, burger);
      }
    } else {
      var fallbackBtn = createButton('is-floating-top-right', 'theme-toggle-btn');
      document.body.appendChild(fallbackBtn);
    }

    updateAllIcons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initToggleBtn);
  } else {
    initToggleBtn();
  }
})();
