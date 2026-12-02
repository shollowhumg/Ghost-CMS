/**
 * Tawk.to Live Chat Integration for Ghost Casper Theme
 */
(function() {
  var TAWK_CONFIG = {
    propertyId: '6b093776313e683cf75a3618',
    widgetId: '1k8e019sc',
    enabled: true
  };

  function initTawkTo() {
    if (!TAWK_CONFIG.enabled) return;

    if (
      !TAWK_CONFIG.propertyId ||
      TAWK_CONFIG.propertyId === 'YOUR_PROPERTY_ID' ||
      !TAWK_CONFIG.widgetId ||
      TAWK_CONFIG.widgetId === 'YOUR_WIDGET_ID'
    ) {
      console.info(
        'Tawk.to: Chưa cấu hình Property ID / Widget ID. Hãy cập nhật trong assets/js/tawk-to.js.'
      );
      return;
    }

    window.Tawk_API = window.Tawk_API || {};
    window.Tawk_LoadStart = new Date();

    var s1 = document.createElement('script');
    var s0 = document.getElementsByTagName('script')[0];
    s1.async = true;
    s1.src = 'https://embed.tawk.to/' + TAWK_CONFIG.propertyId + '/' + TAWK_CONFIG.widgetId;
    s1.charset = 'UTF-8';
    s1.setAttribute('crossorigin', '*');
    s0.parentNode.insertBefore(s1, s0);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTawkTo);
  } else {
    initTawkTo();
  }
})();
