/**
 * Lightweight network status monitor for QuickBiz Web Suite.
 * Displays a non-intrusive notification pill when offline or reconnected.
 */
(function () {
  let bannerEl = null;
  let hideTimer = null;

  function ensureBanner() {
    if (bannerEl) return bannerEl;
    bannerEl = document.createElement('div');
    bannerEl.id = 'network-status-banner';
    bannerEl.setAttribute('role', 'status');
    bannerEl.setAttribute('aria-live', 'polite');
    bannerEl.style.cssText = [
      'position:fixed',
      'top:14px',
      'left:50%',
      'transform:translateX(-50%) translateY(-16px)',
      'z-index:9999',
      'padding:8px 16px',
      'border-radius:9999px',
      'font-family:system-ui,-apple-system,sans-serif',
      'font-size:12px',
      'font-weight:600',
      'box-shadow:0 10px 25px -5px rgba(0,0,0,0.25)',
      'opacity:0',
      'pointer-events:none',
      'transition:opacity 0.25s ease,transform 0.25s ease'
    ].join(';');
    document.body.appendChild(bannerEl);
    return bannerEl;
  }

  function showBanner(message, bgColor, textColor, autoHideMs) {
    const el = ensureBanner();
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    el.textContent = message;
    el.style.backgroundColor = bgColor;
    el.style.color = textColor;
    el.style.opacity = '1';
    el.style.transform = 'translateX(-50%) translateY(0)';

    if (autoHideMs > 0) {
      hideTimer = setTimeout(() => {
        if (navigator.onLine) {
          el.style.opacity = '0';
          el.style.transform = 'translateX(-50%) translateY(-16px)';
        }
        hideTimer = null;
      }, autoHideMs);
    }
  }

  window.addEventListener('offline', () => {
    showBanner('Offline mode: cached menu & preview available', '#141413', '#FDE68A', 0);
  });

  window.addEventListener('online', () => {
    showBanner('Back online — WhatsApp checkout ready', '#0F766E', '#FFFFFF', 3000);
  });

  if (!navigator.onLine) {
    showBanner('Offline mode: cached menu & preview available', '#141413', '#FDE68A', 0);
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Ignore registration error on unsupported origins (e.g., file://)
      });
    });
  }
})();
