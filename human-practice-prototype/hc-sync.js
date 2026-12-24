(() => {
  const SUPABASE_URL = 'https://usowucqnxbzwleoyngty.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVzb3d1Y3FueGJ6d2xlb3luZ3R5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwODM4NDAsImV4cCI6MjExMjY1OTg0MH0.28fRSq21z0cXKj7vGlEHSeZF2vkoGzl9cUO5Cyd0uS8';
  const AUTH_KEY = 'sb-usowucqnxbzwleoyngty-auth-token';

  function getSession() {
    try {
      const raw = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null');
      if (!raw || !raw.access_token || !raw.user?.id) return null;
      return { token: raw.access_token, userId: raw.user.id };
    } catch { return null; }
  }

  function collectLocalState() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || k.startsWith('sb-') || k.includes('auth') || k.includes('session')) continue;
      data[k] = localStorage.getItem(k);
    }
    return data;
  }

  const WATCHED_KEY = 'hc:watchedReels:v1';
  const RESET_KEY = 'hc:watchedReelsResetAt:v1';
  let pullDone = Promise.resolve();

  function parseIds(raw) {
    try {
      const a = JSON.parse(raw || '[]');
      return Array.isArray(a) ? a.filter((x) => typeof x === 'string' && x) : [];
    } catch { return []; }
  }

  // Union-merge watched reel IDs. An explicit reset (timestamp) wins over any older snapshot:
  // a side whose reset time is older than the newest reset contributes nothing.
  function mergeWatched(cloud) {
    const localReset = Number(localStorage.getItem(RESET_KEY) || 0) || 0;
    const cloudReset = Number(cloud[RESET_KEY] || 0) || 0;
    const reset = Math.max(localReset, cloudReset);
    const ids = new Set();
    if (localReset >= reset) parseIds(localStorage.getItem(WATCHED_KEY)).forEach((i) => ids.add(i));
    if (cloudReset >= reset) parseIds(cloud[WATCHED_KEY]).forEach((i) => ids.add(i));
    if (reset) localStorage.setItem(RESET_KEY, String(reset));
    if (ids.size) localStorage.setItem(WATCHED_KEY, JSON.stringify(Array.from(ids)));
    else localStorage.removeItem(WATCHED_KEY);
  }

  async function pullFromCloudInner() {
    const session = getSession();
    if (!session || SUPABASE_ANON_KEY.includes('PASTE_')) return;
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/hc_user_sync?user_id=eq.${session.userId}&select=state`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${session.token}`
        }
      }
    );
    if (!res.ok) return;
    const rows = await res.json();
    if (rows[0]?.state) {
      const cloud = rows[0].state;
      Object.entries(cloud).forEach(([k, v]) => {
        if (k === WATCHED_KEY || k === RESET_KEY) return;
        if (typeof v === 'string') localStorage.setItem(k, v);
      });
      mergeWatched(cloud);
      try { window.dispatchEvent(new CustomEvent('hc:watchedReelsChanged')); } catch {}
    }
  }

  function pullFromCloud() {
    pullDone = pullFromCloudInner().catch(() => {});
    return pullDone;
  }

  async function pushToCloud() {
    await pullDone; // never push before the pull/merge finished (would clobber newer cloud state)
    const session = getSession();
    if (!session || SUPABASE_ANON_KEY.includes('PASTE_')) return;
    await fetch(`${SUPABASE_URL}/rest/v1/hc_user_sync`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${session.token}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates'
      },
      body: JSON.stringify({
        user_id: session.userId,
        state: collectLocalState(),
        updated_at: new Date().toISOString()
      })
    });
  }

  // Pull on app load, push when switching tabs or closing
  window.addEventListener('DOMContentLoaded', pullFromCloud);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') pushToCloud();
  });
  let pushTimer = null;
  window.addEventListener('hc:watchedReelsChanged', () => {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => { pushToCloud().catch(() => {}); }, 2500);
  });
  window.hcSyncNow = pushToCloud;
})();
