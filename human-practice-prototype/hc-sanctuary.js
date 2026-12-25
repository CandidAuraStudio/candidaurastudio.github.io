(() => {
  const PATTERNS = {
    calm: { label: 'Calm 4-6', phases: [['Inhale', 4], ['Exhale', 6]] },
    box: { label: 'Box 4-4-4-4', phases: [['Inhale', 4], ['Hold', 4], ['Exhale', 4], ['Rest', 4]] },
    deep: { label: 'Deep 4-7-8', phases: [['Inhale', 4], ['Hold', 7], ['Exhale', 8]] },
    equal: { label: 'Equal 5-5', phases: [['Inhale', 5], ['Exhale', 5]] }
  };

  let activeKey = 'calm';
  let phaseIndex = 0;
  let cycleCount = 0;
  let running = false;
  let timer = null;
  let countdownTimer = null;
  let remaining = 0;

  function injectStyles() {
    if (document.getElementById('hc-sanctuary-styles')) return;
    const style = document.createElement('style');
    style.id = 'hc-sanctuary-styles';
    style.textContent = `
      #hc-sanctuary-trigger {
        position: fixed;
        right: 136px;
        bottom: calc(var(--vp-player-h, 76px) + 16px);
        z-index: 48;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        height: 36px;
        padding: 0 13px;
        border-radius: 999px;
        border: 1px solid rgba(200, 169, 126, 0.35);
        background: rgba(10, 12, 14, 0.88);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        color: #EDEDED;
        font-family: var(--hc-font-ui, 'Plus Jakarta Sans', sans-serif);
        font-size: 12px;
        font-weight: 500;
        letter-spacing: 0.02em;
        cursor: pointer;
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
        transition: border-color 0.25s ease, transform 0.25s ease, background 0.25s ease;
      }
      @media (max-width: 820px) {
        #hc-sanctuary-trigger {
          right: 122px;
          bottom: calc(var(--vp-player-h, 82px) + var(--vp-mobile-nav-h, 58px) + env(safe-area-inset-bottom, 0px) + 10px);
          height: 32px;
          padding: 0 11px;
          font-size: 11.5px;
        }
      }
      body.is-reels-open #hc-sanctuary-trigger,
      body.is-portal-open #hc-sanctuary-trigger,
      body.vp-flow-mode #hc-sanctuary-trigger {
        display: none;
      }
      #hc-sanctuary-trigger:hover {
        border-color: rgba(200, 169, 126, 0.75);
        background: rgba(20, 22, 26, 0.92);
        transform: translateY(-1px);
      }
      #hc-sanctuary-overlay {
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: none;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        padding: 28px 20px 36px;
        background: radial-gradient(circle at 50% 45%, #16181c 0%, #0A0C0E 65%);
        color: #EDEDED;
        font-family: var(--hc-font-ui, 'Plus Jakarta Sans', sans-serif);
      }
      #hc-sanctuary-overlay.is-open {
        display: flex;
      }
      .hc-sanc-top {
        width: 100%;
        max-width: 720px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .hc-sanc-title {
        font-family: var(--hc-font-display, 'Instrument Serif', Georgia, serif);
        font-size: 24px;
        font-weight: 400;
        letter-spacing: 0.01em;
        color: rgba(237, 237, 237, 0.92);
      }
      .hc-sanc-close {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.12);
        background: rgba(255, 255, 255, 0.04);
        color: #EDEDED;
        font-size: 20px;
        line-height: 1;
        cursor: pointer;
        transition: background 0.2s ease, border-color 0.2s ease;
      }
      .hc-sanc-close:hover {
        background: rgba(255, 255, 255, 0.1);
        border-color: rgba(255, 255, 255, 0.25);
      }
      .hc-sanc-stage {
        position: relative;
        width: min(76vw, 340px);
        height: min(76vw, 340px);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .hc-orb-layer {
        position: absolute;
        border-radius: 50%;
        will-change: transform, opacity;
        transform: scale(0.76);
        pointer-events: none;
      }
      .hc-orb-outer {
        width: 100%;
        height: 100%;
        border: 1px solid rgba(200, 169, 126, 0.18);
        background: radial-gradient(circle, rgba(200, 169, 126, 0.06) 0%, rgba(200, 169, 126, 0.01) 68%, transparent 100%);
        box-shadow: inset 0 0 40px rgba(200, 169, 126, 0.08);
      }
      .hc-orb-mid {
        width: 74%;
        height: 74%;
        border: 1px solid rgba(237, 237, 237, 0.14);
        background: radial-gradient(circle at 40% 35%, rgba(200, 169, 126, 0.14) 0%, rgba(255, 255, 255, 0.03) 60%, rgba(10, 12, 14, 0.2) 100%);
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.12);
      }
      .hc-orb-core {
        width: 48%;
        height: 48%;
        border: 1px solid rgba(200, 169, 126, 0.42);
        background: radial-gradient(circle at 38% 32%, #d8be98 0%, #9b7d55 48%, #2a241d 100%);
        box-shadow: 0 0 55px rgba(200, 169, 126, 0.25), inset 0 2px 6px rgba(255, 255, 255, 0.28);
        opacity: 0.9;
      }
      .hc-sanc-readout {
        position: relative;
        z-index: 2;
        text-align: center;
        pointer-events: none;
        text-shadow: 0 2px 14px rgba(0, 0, 0, 0.75);
      }
      .hc-sanc-phase {
        font-family: var(--hc-font-display, 'Instrument Serif', Georgia, serif);
        font-size: 34px;
        letter-spacing: 0.03em;
        color: #F6F2EB;
      }
      .hc-sanc-count {
        margin-top: 4px;
        font-size: 14px;
        color: rgba(237, 237, 237, 0.72);
        font-variant-numeric: tabular-nums;
      }
      .hc-sanc-controls {
        width: 100%;
        max-width: 560px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
      }
      .hc-sanc-patterns {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;
      }
      .hc-sanc-chip {
        padding: 8px 14px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.12);
        background: rgba(255, 255, 255, 0.04);
        color: #9CA3AF;
        font-size: 12px;
        cursor: pointer;
        transition: all 0.2s ease;
      }
      .hc-sanc-chip.is-active {
        color: #0A0C0E;
        background: #C8A97E;
        border-color: #C8A97E;
        font-weight: 600;
      }
      .hc-sanc-actions {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      .hc-sanc-toggle {
        padding: 10px 26px;
        border-radius: 999px;
        border: 1px solid rgba(200, 169, 126, 0.45);
        background: rgba(200, 169, 126, 0.14);
        color: #F6F2EB;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        transition: background 0.2s ease;
      }
      .hc-sanc-toggle:hover {
        background: rgba(200, 169, 126, 0.26);
      }
      .hc-sanc-meta {
        font-size: 12px;
        color: #9CA3AF;
        font-variant-numeric: tabular-nums;
      }
    `;
    document.head.appendChild(style);
  }

  function buildUI() {
    if (document.getElementById('hc-sanctuary-overlay')) return;
    injectStyles();

    const trigger = document.createElement('button');
    trigger.id = 'hc-sanctuary-trigger';
    trigger.type = 'button';
    trigger.setAttribute('aria-label', 'Open Breathwork Visual Sanctuary');
    trigger.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 4" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg><span>Sanctuary</span>';

    const overlay = document.createElement('div');
    overlay.id = 'hc-sanctuary-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Breathwork Visual Sanctuary');

    const patternButtons = Object.entries(PATTERNS)
      .map(([k, v]) => `<button type="button" class="hc-sanc-chip${k === activeKey ? ' is-active' : ''}" data-pattern="${k}">${v.label}</button>`)
      .join('');

    overlay.innerHTML = `
      <div class="hc-sanc-top">
        <div class="hc-sanc-title">Breath Sanctuary</div>
        <button type="button" class="hc-sanc-close" id="hc-sanc-close" aria-label="Close Sanctuary">&times;</button>
      </div>
      <div class="hc-sanc-stage">
        <div class="hc-orb-layer hc-orb-outer" id="hc-orb-outer"></div>
        <div class="hc-orb-layer hc-orb-mid" id="hc-orb-mid"></div>
        <div class="hc-orb-layer hc-orb-core" id="hc-orb-core"></div>
        <div class="hc-sanc-readout">
          <div class="hc-sanc-phase" id="hc-sanc-phase">Ready</div>
          <div class="hc-sanc-count" id="hc-sanc-count">Silent visual guide</div>
        </div>
      </div>
      <div class="hc-sanc-controls">
        <div class="hc-sanc-patterns">${patternButtons}</div>
        <div class="hc-sanc-actions">
          <button type="button" class="hc-sanc-toggle" id="hc-sanc-toggle">Begin</button>
          <span class="hc-sanc-meta" id="hc-sanc-cycles">Cycles: 0</span>
        </div>
      </div>
    `;

    document.body.appendChild(trigger);
    document.body.appendChild(overlay);

    const closeBtn = document.getElementById('hc-sanc-close');
    const toggleBtn = document.getElementById('hc-sanc-toggle');

    trigger.addEventListener('click', () => {
      overlay.classList.add('is-open');
    });

    closeBtn.addEventListener('click', closeSanctuary);

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeSanctuary();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
        closeSanctuary();
      }
    });

    overlay.querySelectorAll('.hc-sanc-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        activeKey = chip.dataset.pattern;
        overlay.querySelectorAll('.hc-sanc-chip').forEach((c) => c.classList.toggle('is-active', c === chip));
        resetLoop(running);
      });
    });

    toggleBtn.addEventListener('click', () => {
      if (running) {
        stopLoop();
      } else {
        startLoop();
      }
    });
  }

  function applyOrbScale(phase, seconds) {
    const outer = document.getElementById('hc-orb-outer');
    const mid = document.getElementById('hc-orb-mid');
    const core = document.getElementById('hc-orb-core');
    if (!outer || !mid || !core) return;

    const ease = 'cubic-bezier(0.37, 0, 0.63, 1)';
    const dur = Math.max(seconds, 0.4);
    const scales = {
      Inhale: [1.18, 1.24, 1.3],
      Hold: [1.18, 1.24, 1.3],
      Exhale: [0.76, 0.76, 0.76],
      Rest: [0.76, 0.76, 0.76]
    }[phase] || [0.76, 0.76, 0.76];

    [outer, mid, core].forEach((el, i) => {
      el.style.transition = `transform ${dur}s ${ease}, opacity ${dur}s ease`;
      el.style.transform = `scale(${scales[i]})`;
    });
    core.style.opacity = phase === 'Inhale' || phase === 'Hold' ? '1' : '0.78';
  }

  function runPhase() {
    if (!running) return;
    const phases = PATTERNS[activeKey].phases;
    const [label, seconds] = phases[phaseIndex];
    const phaseEl = document.getElementById('hc-sanc-phase');
    const countEl = document.getElementById('hc-sanc-count');
    const cyclesEl = document.getElementById('hc-sanc-cycles');

    remaining = seconds;
    if (phaseEl) phaseEl.textContent = label;
    if (countEl) countEl.textContent = `${remaining}s`;
    applyOrbScale(label, seconds);

    clearInterval(countdownTimer);
    countdownTimer = setInterval(() => {
      remaining -= 1;
      if (remaining > 0 && countEl) {
        countEl.textContent = `${remaining}s`;
      }
    }, 1000);

    timer = setTimeout(() => {
      clearInterval(countdownTimer);
      phaseIndex += 1;
      if (phaseIndex >= phases.length) {
        phaseIndex = 0;
        cycleCount += 1;
        if (cyclesEl) cyclesEl.textContent = `Cycles: ${cycleCount}`;
      }
      runPhase();
    }, seconds * 1000);
  }

  function startLoop() {
    if (window.hcApp && typeof window.hcApp.pauseAllExcept === 'function') {
      try { window.hcApp.pauseAllExcept(null); } catch (_) {}
    }
    running = true;
    const toggleBtn = document.getElementById('hc-sanc-toggle');
    if (toggleBtn) toggleBtn.textContent = 'Pause';
    runPhase();
  }

  function stopLoop() {
    running = false;
    clearTimeout(timer);
    clearInterval(countdownTimer);
    const toggleBtn = document.getElementById('hc-sanc-toggle');
    const countEl = document.getElementById('hc-sanc-count');
    if (toggleBtn) toggleBtn.textContent = 'Resume';
    if (countEl) countEl.textContent = 'Paused';
  }

  function resetLoop(resumeAfter) {
    clearTimeout(timer);
    clearInterval(countdownTimer);
    phaseIndex = 0;
    cycleCount = 0;
    const cyclesEl = document.getElementById('hc-sanc-cycles');
    const phaseEl = document.getElementById('hc-sanc-phase');
    const countEl = document.getElementById('hc-sanc-count');
    const toggleBtn = document.getElementById('hc-sanc-toggle');
    if (cyclesEl) cyclesEl.textContent = 'Cycles: 0';
    if (resumeAfter) {
      startLoop();
    } else {
      running = false;
      if (phaseEl) phaseEl.textContent = 'Ready';
      if (countEl) countEl.textContent = 'Silent visual guide';
      if (toggleBtn) toggleBtn.textContent = 'Begin';
      applyOrbScale('Rest', 0.6);
    }
  }

  function closeSanctuary() {
    const overlay = document.getElementById('hc-sanctuary-overlay');
    if (overlay) overlay.classList.remove('is-open');
    stopLoop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildUI);
  } else {
    buildUI();
  }
})();
