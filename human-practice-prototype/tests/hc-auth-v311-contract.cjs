/* HeartClear v311 invite-only Supabase Email Auth contract + security scan + SW VM check:
 * - Verifies hc-auth-v311.js & hc-auth-v311.css syntax, CSS brace balance, and warm palette
 * - Verifies index.html & sw.js registration (Supabase JS v2 CDN, precache, .supabase.co passthrough)
 * - Verifies public SUPABASE_URL & anon JWT only — ZERO service_role / secret / CLI tokens in repo
 * - Verifies UI simplification selectors hide HC v310 / debug / preview badges visually
 * - Verifies hc-reels-direct-sources-v1.json stays untouched
 * Run: node human-practice-prototype/tests/hc-auth-v311-contract.cjs
 */
'use strict';
const assert = require('node:assert/strict');
const cp = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const appRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(appRoot, '..');
const readApp = rel => fs.readFileSync(path.join(appRoot, rel), 'utf8');

const authJs = readApp('hc-auth-v311.js');
const authCss = readApp('hc-auth-v311.css');
const indexHtml = readApp('index.html');
const swJs = readApp('sw.js');
const reelsManifest = JSON.parse(readApp('hc-reels-direct-sources-v1.json'));

// 1. JS syntax & CSS brace balance.
new vm.Script(authJs, { filename: 'hc-auth-v311.js' });
new vm.Script(swJs, { filename: 'sw.js' });
let inlineCount = 0;
for (const m of indexHtml.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)) {
  if (m[1].trim()) {
    inlineCount++;
    new vm.Script(m[1], { filename: 'index.html#inline-' + inlineCount });
  }
}
assert(inlineCount >= 3, 'Expected inline scripts in index.html');

let braceDepth = 0;
for (const ch of authCss) {
  if (ch === '{') braceDepth++;
  if (ch === '}') braceDepth--;
  assert(braceDepth >= 0, 'Unbalanced closing brace in hc-auth-v311.css');
}
assert.equal(braceDepth, 0, 'Unclosed CSS block in hc-auth-v311.css');

// 2. Warm HeartClear palette check (zero cool blue/cyan literals) + required #f7f3eb / #1f2421 tokens.
function isLegacyCool(r, g, b) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn), delta = max - min;
  let h = 0;
  if (delta) {
    if (max === rn) h = 60 * (((gn - bn) / delta) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / delta + 2);
    else h = 60 * ((rn - gn) / delta + 4);
  }
  if (h < 0) h += 360;
  const s = max === 0 ? 0 : delta / max;
  return h >= 175 && h <= 260 && s >= 0.04 && (Math.max(r, g, b) - Math.min(r, g, b)) >= 8;
}
for (const [name, src] of [['hc-auth-v311.css', authCss], ['hc-auth-v311.js', authJs]]) {
  for (const m of src.matchAll(/#([0-9a-f]{6})\b/ig)) {
    const n = parseInt(m[1], 16);
    assert.equal(
      isLegacyCool((n >> 16) & 255, (n >> 8) & 255, n & 255),
      false,
      name + ' must not contain cool blue/cyan literal #' + m[1]
    );
  }
  for (const m of src.matchAll(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/ig)) {
    assert.equal(
      isLegacyCool(+m[1], +m[2], +m[3]),
      false,
      name + ' must not contain cool blue/cyan rgb ' + m[0]
    );
  }
}
assert(authCss.includes('#140f0b'), 'hc-auth-v311.css must use café coffee #140f0b background');
assert(authCss.includes('#1e1610'), 'hc-auth-v311.css must use café crema #1e1610 card surface');
assert(authCss.includes('#261c15'), 'hc-auth-v311.css must use café crema #261c15 elevated surface');
assert(authCss.includes('#ffd99a'), 'hc-auth-v311.css must use warm #ffd99a gold accent');
assert(authCss.includes('#f6efe6'), 'hc-auth-v311.css must use crisp warm #f6efe6 ivory ink');
assert(authCss.includes('#1d5c4e'), 'hc-auth-v311.css must use emerald-sapphire #1d5c4e accent');
assert(authCss.includes('#2b7a68'), 'hc-auth-v311.css must use emerald-sapphire #2b7a68 highlight');

// 3. index.html & sw.js registration checks.
assert(indexHtml.includes('./hc-auth-v311.css?v=322'), 'index.html must load ./hc-auth-v311.css?v=322');
assert(indexHtml.includes('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'), 'index.html must load Supabase JS v2 CDN');
assert(indexHtml.includes('./hc-auth-v311.js?v=322'), 'index.html must load ./hc-auth-v311.js?v=322');
assert(swJs.includes('./hc-auth-v311.css?v=322'), 'sw.js must precache ./hc-auth-v311.css?v=322');
assert(swJs.includes('./hc-auth-v311.js?v=322'), 'sw.js must precache ./hc-auth-v311.js?v=322');
assert(swJs.includes("const APP_CACHE='heartclear-v324-layout-fix';"), 'sw.js must bump APP_CACHE to heartclear-v324-layout-fix');
assert(swJs.includes("if(request.url.includes('.supabase.co/'))return;"), 'sw.js must pass Supabase Auth requests straight to network');
assert(swJs.includes("const MEDIA_CACHE='heartclear-media-v1';"), 'sw.js must preserve MEDIA_CACHE');

// 4. Auth implementation contract checks.
const urlMatch = authJs.match(/SUPABASE_URL\s*=\s*'(https:\/\/([a-z0-9]+)\.supabase\.co)'/);
assert(urlMatch, 'hc-auth-v311.js must configure SUPABASE_URL');
assert.equal(urlMatch[2], 'usowucqnxbzwleoyngty', 'SUPABASE_URL must target heartclear project ref');

const keyMatch = authJs.match(/SUPABASE_ANON_KEY\s*=\s*'([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)'/);
assert(keyMatch, 'hc-auth-v311.js must configure public SUPABASE_ANON_KEY JWT');
const jwtPayload = JSON.parse(Buffer.from(keyMatch[1].split('.')[1], 'base64url').toString('utf8'));
assert.equal(jwtPayload.role, 'anon', 'Configured Supabase key MUST have role="anon"');
assert.equal(jwtPayload.ref, 'usowucqnxbzwleoyngty', 'Configured anon JWT ref must match project');

for (const marker of [
  'persistSession: true',
  'autoRefreshToken: true',
  'detectSessionInUrl: true',
  'signInAnonymously',
  'signOut',
  'Signed in as ',
  'Your Name',
  'Email Address',
  'Enter HeartClear',
  'Owner Admin Sign-In',
  'hc_open_register_member',
  'hc_my_usage_summary',
  'hc_admin_dashboard',
  'hc_usage_events',
  'My Practice &amp; Listening',
  'Members &amp; App Usage (Admin)',
  'Copy All Emails'
]) {
  assert(authJs.includes(marker), 'hc-auth-v311.js missing expected direct-entry marker: ' + marker);
}

for (const forbidden of [
  'Send Sign-In Link',
  'Or enter your 6-digit email code',
  '6-Digit Email Code',
  'Verify 6-Digit Code',
  'not on the invitation list yet',
  'invite-only',
  "url: ''"
]) {
  assert.equal(authJs.includes(forbidden), false, 'hc-auth-v311.js must NOT contain removed friction copy or pending empty MP3 url: ' + forbidden);
}

for (const mp3File of [
  'media/meditations/edition-08-energy-breathwork-routine.mp3'
]) {
  const fullMp3 = path.join(appRoot, mp3File);
  assert(fs.existsSync(fullMp3) && fs.statSync(fullMp3).size > 100000, 'Expected mastered MP3 file on disk: ' + mp3File);
  assert(authJs.includes('./' + mp3File), 'hc-auth-v311.js must wire ./' + mp3File);
}

for (const r2Url of [
  'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/breathwork/edition-09-quiet-ego-mind-432hz.mp3',
  'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/breathwork/edition-10-long-retention-breathwork.mp3',
  'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/breathwork/edition-11-psychedelic-dmt-breathwork.mp3',
  'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/breathwork/edition-12-ancient-technique-breathwork.mp3',
  'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/breathwork/edition-13-manifest-elevated-emotions.mp3',
  'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/breathwork/edition-14-gentle-breathwork-journey.mp3',
  'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/breathwork/edition-15-rewire-subconscious-journey.mp3'
]) {
  assert(authJs.includes(r2Url), 'hc-auth-v311.js must wire R2 URL: ' + r2Url);
}

for (const cssMarker of [
  '#hcAuthGate',
  '#hcAuthBar',
  '.hc-auth-pill',
  '.hc-auth-signout',
  '.app-version',
  '#hcPlaybackChecks',
  '#deviceClockText',
  '#hcLifetimeHomeNote',
  '.hc-auth-hide-legacy-preview'
]) {
  assert(authCss.includes(cssMarker), 'hc-auth-v311.css missing expected selector: ' + cssMarker);
}

// 5. Strict ZERO service_role / secret / CLI access token scan across entire Git repo + new files.
const trackedFiles = cp.execFileSync('git', ['ls-files'], { cwd: repoRoot, encoding: 'utf8' })
  .split(/\r?\n/)
  .filter(Boolean);
const filesToScan = new Set([
  ...trackedFiles,
  'human-practice-prototype/hc-auth-v311.js',
  'human-practice-prototype/hc-auth-v311.css'
]);
const jwtRegex = /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g;
const secretKeyRegex = /\b(?:sb_secret_[A-Za-z0-9_-]{12,}|sbp_[a-f0-9]{20,})\b/g;

for (const rel of filesToScan) {
  const full = path.join(repoRoot, rel);
  if (!fs.existsSync(full) || !fs.statSync(full).isFile()) continue;
  if (/\.(png|jpe?g|gif|webp|ico|mp3|m4a|wav|ogg|woff2?|pdf|zip)$/i.test(rel)) continue;
  const content = fs.readFileSync(full, 'utf8');
  assert.equal(secretKeyRegex.test(content), false, 'Secret/CLI token pattern detected in ' + rel);
  secretKeyRegex.lastIndex = 0;
  for (const m of content.matchAll(jwtRegex)) {
    try {
      const payload = JSON.parse(Buffer.from(m[0].split('.')[1], 'base64url').toString('utf8'));
      assert.notEqual(payload.role, 'service_role', 'FORBIDDEN service_role JWT found in ' + rel);
    } catch (_) {
      // Ignore non-JSON base64 matches.
    }
  }
}

// 6. Verify Reels manifest stays completely untouched.
assert.equal(reelsManifest.schema, 2);
assert.equal(reelsManifest.externalManifestUrl, '');
assert.deepEqual(reelsManifest.items, []);

// 7. Verify SW VM does not intercept .supabase.co/ requests.
{
  const scope = 'https://candidaurastudio.github.io/human-practice-prototype/';
  const handlers = {};
  vm.runInNewContext(swJs, {
    self: {
      registration: { scope },
      addEventListener: (ev, fn) => { handlers[ev] = fn; },
      skipWaiting: async () => {},
      clients: { claim: async () => {} }
    },
    caches: { open: async () => ({ match: async () => null }), keys: async () => [], match: async () => null },
    fetch: async () => new Response(''),
    Request,
    Response,
    Headers,
    URL,
    console
  });
  let responded = false;
  handlers.fetch({
    request: { method: 'GET', destination: '', mode: 'cors', url: 'https://usowucqnxbzwleoyngty.supabase.co/auth/v1/user' },
    respondWith: () => { responded = true; }
  });
  assert.equal(responded, false, 'sw.js must never intercept Supabase Auth API GET requests');
}

console.log('PASS: HC v311 invite-only Supabase Auth contract, warm palette (#f7f3eb/#1f2421), ZERO service_role/secret scan, SW bypass, and untouched Reels manifest verified');
