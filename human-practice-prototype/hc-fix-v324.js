(function () {
  if (window.__hcFixV324Loaded) return;
  window.__hcFixV324Loaded = true;

  function fixCalmHeader() {
    const els = document.querySelectorAll('.hc-home-sec-kicker, [class*="universal-calm"], [class*="UniversalCalm"], [data-hc-calm-eyebrow], .hc-calm-eyebrow');
    els.forEach((el) => {
      el.classList.add('hc-calm-eyebrow');
      el.style.writingMode = 'horizontal-tb';
      el.style.width = 'auto';
      el.style.maxWidth = '100%';
      el.style.display = 'block';
    });
  }

  function fixDockDuplicates() {
    const dock = document.getElementById('hcFlowDock');
    if (!dock) return;
    dock.querySelectorAll('button, a, [role="button"]').forEach((item) => {
      const textEls = [...item.querySelectorAll('span, small, b')].filter((el) => el.children.length === 0);
      const seen = new Set();
      textEls.forEach((el) => {
        const clean = (el.textContent || '').replace(/\s+/g, ' ').trim();
        if (!clean) return;
        if (seen.has(clean)) {
          el.remove();
        } else {
          seen.add(clean);
          el.textContent = clean;
        }
      });
    });
  }

  function runFixes() {
    try {
      fixCalmHeader();
      fixDockDuplicates();
    } catch (_) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runFixes, { once: true });
  } else {
    runFixes();
  }
  window.addEventListener('load', runFixes, { once: true });
})();
