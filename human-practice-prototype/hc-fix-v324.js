(function(){
  function fixCalmHeaderAndCards(){
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const targets = [];
    let node;
    while ((node = walker.nextNode())) {
      const txt = (node.nodeValue || '').replace(/\s+/g, ' ').trim().toUpperCase();
      if (txt === 'UNIVERSAL CALM LISTENING') {
        targets.push(node.parentElement);
      }
    }
    targets.forEach(el => {
      if (!el) return;
      el.classList.add('hc-calm-eyebrow');
      el.style.writingMode = 'horizontal-tb';
      el.style.width = 'auto';
      el.style.maxWidth = '100%';
      el.style.display = 'block';
      let p = el.parentElement;
      for (let i = 0; i < 3 && p && p !== document.body; i++) {
        const cs = getComputedStyle(p);
        if (cs.flexDirection === 'column' && parseFloat(cs.maxWidth) < 120) {
          p.style.maxWidth = '100%';
          p.style.width = '100%';
          p.style.flex = '1 1 100%';
        }
        p = p.parentElement;
      }
    });
  }

  function fixDockDuplicates(){
    const dock = document.getElementById('hcFlowDock');
    if (!dock) return;
    dock.querySelectorAll('button, a, [role="button"]').forEach(item => {
      // Collapse accidental repeated text nodes inside a single dock button
      const textEls = [...item.querySelectorAll('span, small, b')].filter(el => el.children.length === 0);
      const seen = new Set();
      textEls.forEach(el => {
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

  function runFixes(){
    fixCalmHeaderAndCards();
    fixDockDuplicates();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runFixes);
  } else {
    runFixes();
  }
  const obs = new MutationObserver(runFixes);
  obs.observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(() => obs.disconnect(), 15000);
})();
