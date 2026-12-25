const ROUTINE_KEY = 'hc_routines_v1';
let activeSlot = getDefaultSlot();
let pendingItem = null;

function getDefaultSlot() {
  const h = new Date().getHours();
  if (h >= 4 && h < 12) return 'morning';
  if (h >= 17 || h < 4) return 'evening';
  return 'anytime';
}

function loadRoutines() {
  try {
    const p = JSON.parse(localStorage.getItem(ROUTINE_KEY));
    return { morning: p?.morning || [], evening: p?.evening || [], anytime: p?.anytime || [] };
  } catch { return { morning: [], evening: [], anytime: [] }; }
}

function toggleInRoutine(slot, item) {
  const data = loadRoutines();
  const exists = data[slot].some(x => x.id === item.id);
  data[slot] = exists ? data[slot].filter(x => x.id !== item.id) : [...data[slot], item];
  localStorage.setItem(ROUTINE_KEY, JSON.stringify(data));
  renderRoutineSection();
}

function formatRoutineMetaDuration(raw) {
  if (raw == null || raw === '') return '';
  if (typeof raw === 'string' && !/^\d+(?:\.\d+)?$/.test(raw.trim())) return raw.trim();
  const sec = Number(raw);
  if (!Number.isFinite(sec) || sec <= 0) return '';
  if (sec < 60) return `${Math.max(1, Math.round(sec))}s`;
  const mins = Math.round(sec / 60);
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function formatRoutineCategory(cat) {
  const s = String(cat || 'Audio').trim();
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : 'Audio';
}

function renderRoutineSection() {
  const listEl = document.getElementById('routine-list');
  const playAllBtn = document.getElementById('play-routine-btn');
  if (!listEl) return;

  document.querySelectorAll('.routine-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.slot === activeSlot);
    btn.onclick = () => { activeSlot = btn.dataset.slot; renderRoutineSection(); };
  });

  const items = (loadRoutines()[activeSlot] || []).slice(0, 5);
  if (playAllBtn) {
    playAllBtn.hidden = items.length < 2;
    playAllBtn.onclick = () => {
      const current = loadRoutines()[activeSlot] || [];
      if (current.length) window.playQueue?.(current.map(i => i.id));
    };
  }

  if (!items.length) {
    const label = activeSlot.charAt(0).toUpperCase() + activeSlot.slice(1);
    listEl.innerHTML = `<div class="routine-empty">Your ${label} routine is empty.<br/>Tap <strong>★</strong> on any track, session, or chapter to pin it here.</div>`;
    return;
  }

  listEl.innerHTML = items.map(item => {
    const durLabel = formatRoutineMetaDuration(item.duration);
    const catLabel = formatRoutineCategory(item.category);
    return `
    <div class="routine-row">
      <div class="routine-icon">${item.type === 'music' ? '♫' : '🎧'}</div>
      <div class="routine-meta">
        <div class="routine-item-title">${item.title}</div>
        <div class="routine-item-sub">${catLabel}${durLabel ? ' · ' + durLabel : ''}</div>
      </div>
      <div class="routine-actions">
        <button class="star-btn saved" data-edit-id="${item.id}">★</button>
        <button class="pill-btn" data-play-id="${item.id}">▶ Play</button>
      </div>
    </div>
  `;
  }).join('');

  listEl.querySelectorAll('[data-edit-id]').forEach(btn => {
    btn.onclick = () => openRoutinePicker(items.find(x => x.id === btn.dataset.editId));
  });
  listEl.querySelectorAll('[data-play-id]').forEach(btn => {
    btn.onclick = () => window.playTrackById?.(btn.dataset.playId);
  });
}

function openRoutinePicker(item) {
  pendingItem = item;
  const modal = document.getElementById('routine-modal');
  if (!modal) return;
  const data = loadRoutines();
  document.getElementById('routine-modal-item-name').textContent = item.title;
  modal.querySelectorAll('[data-pick-slot]').forEach(btn => {
    const saved = data[btn.dataset.pickSlot].some(x => x.id === item.id);
    btn.classList.toggle('saved', saved);
    btn.textContent = `${btn.dataset.pickSlot.charAt(0).toUpperCase() + btn.dataset.pickSlot.slice(1)}${saved ? '  ✓' : ''}`;
  });
  document.getElementById('routine-remove-btn').hidden = !data[activeSlot].some(x => x.id === item.id);
  modal.hidden = false;
}

function closeRoutinePicker() {
  const modal = document.getElementById('routine-modal');
  if (modal) modal.hidden = true;
  pendingItem = null;
}

window.renderRoutineSection = renderRoutineSection;
window.openRoutinePicker = openRoutinePicker;

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-pick-slot]').forEach(b => {
    b.onclick = () => { if (pendingItem) { toggleInRoutine(b.dataset.pickSlot, pendingItem); closeRoutinePicker(); } };
  });
  document.getElementById('routine-remove-btn')?.addEventListener('click', () => {
    if (pendingItem) { toggleInRoutine(activeSlot, pendingItem); closeRoutinePicker(); }
  });
  document.querySelectorAll('[data-close-modal]').forEach(el => el.onclick = closeRoutinePicker);
  renderRoutineSection();
});

document.addEventListener('click', (e) => {
  const star = e.target.closest('[data-routine-star]');
  if (!star) return;
  e.preventDefault();
  e.stopPropagation();
  const id = star.dataset.routineStar;
  const item = window.getRoutineItemById?.(id);
  if (item) openRoutinePicker(item);
});
