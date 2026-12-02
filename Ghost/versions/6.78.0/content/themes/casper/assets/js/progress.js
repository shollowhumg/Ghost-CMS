/**
 * Reading Progress Bar
 */
(function() {
  function initProgressBar() {
    if (document.getElementById('reading-progress')) return;
    
    // Only show progress bar on post / page
    var article = document.querySelector('.article');
    if (!article) return;

    var bar = document.createElement('div');
    bar.id = 'reading-progress';
    document.body.appendChild(bar);

    function update() {
      var rect = article.getBoundingClientRect();
      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var articleTop = rect.top + scrollTop;
      var articleHeight = article.offsetHeight;
      var windowHeight = window.innerHeight;

      var progress = 0;
      if (scrollTop >= articleTop) {
        progress = ((scrollTop - articleTop) / (articleHeight - windowHeight)) * 100;
        if (progress > 100) progress = 100;
        if (progress < 0) progress = 0;
      }
      bar.style.width = progress + '%';
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProgressBar);
  } else {
    initProgressBar();
  }
})();
