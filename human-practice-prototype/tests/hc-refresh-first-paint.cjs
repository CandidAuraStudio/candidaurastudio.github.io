/* Refresh-theme first-paint contract: node human-practice-prototype/tests/hc-refresh-first-paint.cjs */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'hc-app.css'), 'utf8');

assert.match(html, /<html[^>]*class="hc-booting"/, 'HTML must start with hc-booting class');
assert.match(html, /id="hc-refresh-first-paint"/, 'Inline first-paint style block must exist');
assert.match(html, /background:\s*#0A0C0E/i, 'First-paint background must be VaultPlay obsidian #0A0C0E');
assert.match(html, /html\.hc-booting \.vp-shell/, 'Booting class must hide shell before CSS loads');
assert.match(html, /class="hc-boot-screen"/, 'Boot splash element must exist');

const firstHead = html.indexOf('</head>');
const splash = html.indexOf('class="hc-boot-screen"');
const loader = html.indexOf('id="hcBootSafety"');
const _hcFinalStyleMatch = html.match(/href="\.\/hc-app\.css\?v=\d+"/);
const finalStyle = _hcFinalStyleMatch ? _hcFinalStyleMatch.index : -1;
assert.ok(
  firstHead >= 0 && splash > firstHead && loader > splash && loader < splash + 1000 && finalStyle > splash,
  'Splash and boot safety must precede hc-app.css'
);

assert.match(html, /onload="document\.documentElement\.classList\.remove\('hc-booting'\)"/);
assert.match(html, /onerror="document\.documentElement\.classList\.remove\('hc-booting'\)"/);

const SW_REGISTER_PREFIX = "navigator.serviceWorker.register('./sw.js?v=";
const registrationIndex = html.indexOf(SW_REGISTER_PREFIX);
assert.ok(registrationIndex >= 0, 'A versioned service worker must be registered');
const shellVersion = html.slice(registrationIndex + SW_REGISTER_PREFIX.length).split("'")[0];
assert.ok(/^\d+$/.test(shellVersion), 'The service-worker version must be numeric');

assert.ok(
  sw.includes("const APP_CACHE='heartclear-v" + shellVersion + "'") ||
    sw.includes("const APP_CACHE='heartclear-v" + shellVersion + "-"),
  'SW APP_CACHE must match registered shell version'
);
assert.match(sw, /const MEDIA_CACHE='heartclear-media-v1'/);
assert.ok(sw.includes('./hc-app.css?v=' + shellVersion), 'SW must precache versioned hc-app.css');
assert.ok(sw.includes('./hc-app.js?v=' + shellVersion), 'SW must precache versioned hc-app.js');
assert.ok(sw.includes('./hc-content-catalog.json?v=' + shellVersion), 'SW must precache versioned catalog');
assert.ok(html.includes('HeartClear · HC v' + shellVersion), 'Shell version text must match service worker');
assert.match(css, /--vp-bg:\s*#0A0C0E/i, 'hc-app.css must match first-paint obsidian background');

console.log('PASS: VaultPlay dark first-paint gate and v' + shellVersion + ' offline shell alignment');
