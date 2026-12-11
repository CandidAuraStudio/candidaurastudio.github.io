# HeartClear v299 — Unified Warm Theme Audit

**Date:** 11 December 2026  
**Working branch:** `fix/hc-unified-warm-theme-20261211`  
**Application:** `human-practice-prototype/`  
**Status:** implementation is on the working branch; automated verification and deployment are pending.

## Owner-approved direction

The Home calendar card is the visual reference. HeartClear uses one warm espresso / coffee-charcoal identity across Home, Kitchen, scripture readers, Explore, listening, media controls, wellbeing modules and dynamically opened screens.

Shared tokens in `hc-design-unified-v279.css`:

| Token | Value | Use |
|---|---|---|
| `--hc-ui-bg` | `#100e0b` | Espresso background |
| `--hc-ui-surface` | `#211b15` | Coffee surface |
| `--hc-ui-raised` | `#2a241d` | Raised controls and cards |
| `--hc-ui-border` | `#514333` | Warm border |
| `--hc-ui-type` | `#f5f1e8` | Warm white text |
| `--hc-ui-secondary` | `#c8bfaf` | Secondary text |
| `--hc-ui-gold` | `#d8b477` | Muted gold accent |

No new global overlay or new navigation/player was introduced. Original component styles were updated to use the shared colour system, including dynamically injected Kitchen and scripture styles.

## Areas covered

- Home cards, one-tap actions, audio controls and the compact player.
- Kitchen: world recipes, compact recipe view, monthly recipes, teaching panels and language controls.
- Bhagavad Gita, Hindu/Vedic library, Quran study and home access, and Genesis/Bible panels.
- All Listening, Sound/Sacred controls, Explore, Bubble, Flow and wellbeing screens.
- Shared design, cinematic, language, content-stability and navigation styles.

## Version and preservation

- App label and service-worker registration: `v299`.
- Service-worker shell cache: `heartclear-v299`.
- Separate offline-media cache remains `heartclear-media-v1`.
- Updated static and lazy-loaded asset query versions to `v299` where their source styles changed.
- The Home calendar content and styling were not redesigned.
- No book text, covers, voice recordings, scripture text, audio/video files, media IDs, user progress keys or listening behaviour were intentionally changed. The relevant edits are presentation styles, lazy-loader asset version references, the app shell/cache version and regression tests.

## Regression checks added or updated

- `tests/hc-unified-warm-theme-v299.cjs`: checks the shared palette, scans covered modules for blue/cyan colour literals, verifies lazy-loader versions, and confirms offline-media cache preservation.
- `tests/hc-refresh-first-paint.cjs` and `tests/hc-refresh-first-paint-browser.cjs`: aligned to the v299 design stylesheet URL.
- Pages deployment workflow includes the warm-theme and first-paint checks before publication.
- Browser QA workflow runs the new theme contract on the working branch.

## Verification and release status

Not yet certified at the time this audit was created:
- GitHub Actions on the working branch.
- Final merge/fast-forward to `main`.
- GitHub Pages deployment of v299.
- Physical Android Chrome and installed-PWA colour review.
- Physical iPhone Safari review.

Do not describe v299 as published until the main-branch deployment workflow succeeds. Physical-device checks remain separate from automated Chromium tests.
