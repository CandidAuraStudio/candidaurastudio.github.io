# HeartClear — master project specification and change control

**Status:** canonical coordination document for everyone editing HeartClear. Last reviewed 2026-12-11.
**Repository:** `CandidAuraStudio/candidaurastudio.github.io`.
**App location:** `human-practice-prototype/`.
**Public app:** https://candidaurastudio.github.io/human-practice-prototype/

This document records user-approved direction and coordination rules. It does NOT certify that every feature is currently implemented or working. Always inspect the **latest main branch** and any active PRs before work.

## Owner workflow override — 2 November 2026

**PR-manager gate retired at the owner's explicit request.** The owner no longer wants work stalled pending a PR, manual release-manager review, or physical Android sign-off for routine fixes. When the owner asks to fix, remove, upload or publish an application change, make the smallest verified improvement directly to the application; use a temporary working branch and fast-forward the latest `main` after automated checks, without opening a PR. No force-push or rewriting history. Verify the resulting GitHub Pages deployment and report separately what was changed, actually deployed and still unavailable.

- Preserve all original books, media, recordings, Drive identifiers, positions, local storage and offline media cache. Preserve the owner-approved gold-gradient infinity-heart logo on black, approved 3 November 2026. Never fabricate an audio file or imply an unavailable recording plays.
- **Listening:** Show only recordings with a verified playable audio source. No Add Audio, device-upload prompts or Google Drive video iframe substitutes in All Listening or its mini-library. Existing on-device saved MP3/WAV remains playable. Owner-supplied personal recordings do not need an additional owner-approval step, but source type, identity and suitability must be checked before direct playback. Keep originals and Drive identifiers archived when a native playable source is not available; never fabricate or relabel a video as audio.
- Run automated syntax, navigation, browser/mobile-viewport and offline checks before direct publication. Device-only behavior not tested must be described honestly, but it is not a veto on a narrow reversible removal of broken tiles.
- Historical PR workflow guidance below applies only when the owner explicitly opts into PRs for a future release; this override takes precedence for routine owner-requested changes.

## 1. Rules for every chatbot/developer

1. **Owner-approved direct release workflow:** after scoped automated checks, fast-forward the latest `main` without force-push. PR review is optional, not a default blocker. Never overwrite another contributor's newer commits.
2. **Read before edit:** read this file, the relevant source files, `human-practice-prototype/HEARTCLEAR_RELEASE_AUDIT_2026-12-11.md`, and open PRs. Inspect the latest commits and the active file SHA; another bot might have changed them.
3. **Preserve all originals:** never delete, rename, reset or substitute user books, book covers, audio, voice, meditation sessions, Quran reflections, Gita chapters, video IDs, localStorage/history, or offline media without explicit permission. Keep HeartClear as the app name and the owner-approved gold-gradient infinity-heart on black.
4. **One focused change per release.** Describe files changed, behavior, preservation evidence, automated tests, deployment and limitations. Never bundle an unrelated redesign with a player fix.
5. **No duplicated fixes:** do not add another global CSS `!important` overlay, navigation guard, monkeypatch or new media player if the existing module can be corrected. Look for rules/scripts that undo the change later in load order.
6. **Before publishing:** compare against newest main and fast-forward only when clean. Run automated contract, syntax, browser and mobile-viewport checks; avoid publishing known broken builds.
7. **Deploy ONE coordinated build:** sync `index.html` script URLs, `sw.js` precache URLs, service-worker registration, offline shell cache version and Settings version label. Keep the separate offline-media cache untouched. Check actual Pages deployment.
8. **Be accurate:** a committed source change is not proof the GitHub Pages site has published it or that playback works on Android. Describe separately: requested, implemented in source, published, manually tested, and not yet supported.
9. **Protect the user's creative method:** template designs may inspire appearance, but do not import a third party's meditation/practices as replacements. Do not add paid dependencies, accounts or services without approval.
10. **Owner-supplied personal media:** do not add redundant owner-approval steps for organizing or supporting material the owner personally supplies for personal use. Verify the actual source type, file identity and suitability before enabling playback. Personal use and public redistribution are separate decisions; do not copy private external files into this public repository without explicit publication direction. Never present a Drive/YouTube video identifier as a native MP3/WAV source.

## 2. Locked user-approved experience

### Branding, palette, fonts
- Name: **HeartClear** (HC). The owner-approved identity (3 November 2026) is the **gold-gradient infinity-heart on black**, as implemented in `human-practice-prototype/icon.svg`. Do not revert it to the earlier black-and-white artwork without owner approval.
- Preferred visual system: warm espresso and coffee-charcoal surfaces, warm white text, restrained muted-gold accents and the approved gold-gradient infinity-heart logo. HeartClear v299 defines the shared tokens in `hc-design-unified-v279.css`: background `#100e0b`, surface `#211b15`, raised surface `#2a241d`, border `#514333`, warm white `#f5f1e8`, and gold `#d8b477`. Use these shared tokens in static and dynamically injected module styles. Do not introduce blue/cyan card or control families. No distracting blur. Light floating nature imagery only where already approved.
- Responsive typography: headings readable, secondary text compact, buttons fit their labels on ONE line when practical. Never let “Stop” split into two lines or enlarge every control indiscriminately. Reading text can be larger than UI labels.

### Bottom navigation — exact order
**Home | Listen | Reels | Explore | Library | Settings** (six buttons).
- Reels is third, taking the position next to Listen.
- Explore fourth, Library fifth immediately beside Settings sixth.
- Do not put Search in the bottom dock; keep Search within Home/Explore.
- Reels opens the first vertical fullscreen reel directly (no redundant intermediary). Vertical swipes load another reel as supported by the media source.
- There must be ONE nav owner. Inspect `hc-flow-v220.js`, `hc-cinema-v239.js`, and any inline code in `index.html`. An old `hcReelsBottomTabGuard` forcibly moved Reels to the fifth slot: **remove/reconcile this competing guard**, not add another.

### Home — content order
1. Infinity brand mark and a compact global English/Tamil language selector.
2. Local-time Good morning / Good afternoon / Good evening / Good night greeting.
3. A compact bilingual calendar card showing the English Gregorian month/year, current Tamil month/date, and next Tamil-month transition. Use year-specific reference dates and label dates approximate outside supported years.
4. **One large “Begin meditation”** control, automatically choosing relevant morning (Deep Wake Up), noon (Noon Reset), evening (Evening Release), or night (Deep Sleep) audio. Do not force four oversized choices above it.
5. Clear **Qur'an, Bible and Bhagavad Gita** access near the top, with **existing in-app player controls** retained. Quran full surah browse, Bible chapter, Gita 18 chapters with language choices.
5. Other journeys, Kitchen, Sounds, books, personal writing and explore sections below, progressively disclosed rather than a giant front-page paragraph.

### Player and listening behavior
- One-tap playback where browser rules permit. No unsolicited autoplay merely because the user entered another screen or resumed chatting.
- Persistent universal mini-player: Play/Pause, seek or back/forward and route back to full player; resume from saved position after app close/reopen or earbud pause where technically possible.
- Background/lock-screen controls and offline downloads should be verified on Android, not claimed just because event handlers exist.
- All Listening and Sounds preserve media source and user progress. Mixer displays six options (Rain, Wind, Ocean, Birds, Fire, Thunder) with **up to three simultaneous layers**, individual volume sliders, timer and saved mix.
- Third-party Google Drive video iframes do not automatically provide native audio-only control; use authorized direct audio sources before promising seamless native playback.

### Scripture and languages
- Qur'an: original Arabic recitations, full **114-surah** browsing, English and Tamil meanings; keep personal reflections clearly differentiated from the scripture itself. Morning Adhkar separately available.
- Bible: in-app chapter reading/listening; keep existing Genesis material, without claiming a complete Bible recording until it is verified.
- Bhagavad Gita: **18 chapter** structure, in-app player, Sanskrit/Hindi/English/Tamil/Nepali language choices as available. If Nepali native audio source is still pending, label it honestly—do not fake content or route users unnecessarily to external players.

### Books, Reels, podcast, Kitchen and other existing modules
- **Library:** distinguish **Audiobooks** (English, Tamil) from **Reading Books** (English, Tamil, Sinhala as genuinely available). Preserve both books' original text, genuine covers including Book One English cover, progress and source files. Do not fabricate translations or declare incomplete books complete.
- Original HeartClear podcast series begins with **001 — Nature**, in the user's spontaneous voice. Preserve original voice recordings; do not replace with generated reread or pretend transcription is raw audio.
- Reels: original uploaded clips; keep full-screen browsing, item history and existing media IDs. Verify actual Drive media availability.
- HeartClear Kitchen: broad everyday and world recipes, practical measurements, ingredients and steps, the user's own known dishes, and no oversized repetitive guidance. Do not invent the user's personal cooking methods.
- **Akmal recipe standard for detailed guides (HC v304):** default to two servings and state the yield. Give exact ingredient quantities; use metric weights/volumes alongside familiar household measures where reliable (standard cup 240 ml, tablespoon 15 ml, teaspoon 5 ml). Pair English ingredient names and English quantities with Tamil ingredient names and authentic Tamil quantities, and provide the method in clear Tamil and English. Separate preparation, soaking/marinating, cooking and resting times. Explain heat level, sequence, visual/texture/doneness checks, practical substitutions and proportionate food-safety notes. Do not claim a dish was personally tested unless the owner confirms it, and do not invent a family method; label a practical adaptation honestly where a regional method is not confirmed. Preserve simple household versions within the existing warm espresso/charcoal, warm white and muted-gold HeartClear design.
- **Owner recipe archive & unique count (52 total):** the existing `food/index.html` household recipe source holds 39 Tamil recipes, including the small-food/snack set. `hc-kitchen-akmal-guides-v300.js` provides **52 unique recipe records total**: 12 core detailed guides + 39 owner-archive guides in `guides` / `HCKitchenWorldRecipes` (51 catalogued there) + 1 standalone `Pancakes` guide in `HCKitchenUniversal`. Original Tamil titles, Tamil quantities and cooking sequences are preserved alongside translated English quantities, English explanations and cooking checks. Do not overwrite or delete the separate `food/index.html` source.
- Keep the existing Sacred Sound, Human Practice, Fear, Sound Lab, offline, history, settings, access and other sections instead of pruning features to simplify the menu.

## 3. Known open issues — NOT certified fixed

- Home styles and content are defined by multiple generations of scripts/CSS. A newer sheet can hide an earlier control.
- On 2026-12-12, **HC v310** (`heartclear-v310`) builds onto v309 (`51a740e`): upgrades `sw.js` with network-first caching for `index.html` and core same-origin app-shell assets (preserving `heartclear-media-v1` untouched and keeping video Range streaming native) plus explicit `SKIP_WAITING` activation; upgrades `#updateBanner` into a non-intrusive **"Update Available — Tap to Refresh"** toast with dismiss + `SKIP_WAITING` handoff on `updatefound`/`controllerchange`; enhances `#quietTimer` into an interactive breathwork pacer with a smooth SVG visual pacing ring (`inhale` / `hold` / `exhale` / `hold`), Box 4-4-4-4 / 4-7-8 Relax / Coherent 5.5-5.5 / Custom cadences, and optional gentle Web Audio API harmonic phase-transition chimes; and adds a local-first (`localStorage` `heartclearDailyReflectionV1`) **Daily Reflection & Streak** card on `#practices` with 1-tap mood check-in, short note, consecutive day streak counter, and JSON export/import backup. Preserves v309 Cloudflare R2 external Reels manifest + Drive fallback, v308 Closing Stillness & 6-tab navigation, v307 Letter 31 EN/TA/AR, v306 Private Audio (`hc-private-audio-v306.js`, `heartclear-private-audio-v1`), v304 Kitchen guides, `food/index.html`, and `heartclear-media-v1`.
- On 2026-12-12, release branch `release/hc-v309-reels-native-manifest` advances **app-shell v309** (`heartclear-v309`) onto v308 (`852e129`): adds Option B external Reels manifest support (`hc-reels-direct-sources-v1.json`, `schema: 2`, shipped empty with `externalManifestUrl: ""` and `items: []`, supporting 100+ external HTTPS MP4/WebM public videos with zero video binaries in Git via `.gitignore` and contract checks), warm-themed native HTML5 `<video>` playback (`hc-reels-native-v309.js`, `hc-reels-native-v309.css`) with automatic Google Drive iframe fallback and dual-side-lane hiding in native mode, service-worker `request.destination === 'video'` Range passthrough (preserving `heartclear-media-v1` untouched), fixes `hc-infinity-journey-v211.js` Reels entry to route through `hcOpenReels()`, and hardens two-way audio-overlap stop cleanup across `index.html`, `hc-playback-one-tap-v174.js`, and `hc-om-mini-v252.js`. Preserves v308 Closing Stillness & 6-tab Back navigation, v307 Letter 31 EN/TA/AR reader (`ali-letter-31*`), v306 Private Audio (`hc-private-audio-v306.js`, `heartclear-private-audio-v1`), v304 Kitchen guides, `food/index.html`, and `heartclear-media-v1`.
- On 2026-12-12, release branch `release/hc-v308-closing-stillness-and-nav` advances **app-shell v308** (`heartclear-v308`) onto v307 (`6d9d2a6`): hardens Closing Stillness (`Issue #1`) with a Skip/Finish control (`#hcClosingFinishBtn`) and unified stop-on-exit cleanup (`hcStopClosingStillness` / `hcFinishClosingSound`) across Skip, Finish, Done, Practice again, leaving `#completion`, opening overlays, starting another player, and backgrounding (`pagehide` / `visibilitychange`), keeping opt-in autoplay off by default and preventing `#hcClosingAudio` from hijacking `#globalMini` or overlapping other players; audits and cleans up 6-tab navigation (`Home | Listen | Reels | Explore | Library | Settings`), Back-stack unwinding (eliminating Back loops and transient-screen return bugs), Explore/Search overlay exit, Reels return destination, and Home detail sub-view routing from non-Home tabs; and preserves v307 Letter 31 EN/TA/AR reader (`ali-letter-31*`), v306 Private Audio (`hc-private-audio-v306.js`, `heartclear-private-audio-v1`), v304 Kitchen guides, `food/index.html`, v303 compact Home player, and `heartclear-media-v1`. The inline `hcReelsBottomTabGuard` is not present in the current `index.html`; the current dock is assembled by the existing navigation modules in locked 6-tab order. Recheck the live DOM order after any navigation edits.
- A previous v276 audit PR/branch became behind concurrently edited book and homepage files. **Never overwrite newer book reader changes to apply older navigation fixes.**
- Real playback, PWA refresh, Bluetooth controls, resume after restart, Google Drive permissions, Gita language audio, Reels swipe, Sinhala text quality, and offline mode need targeted device validation.
- The Home calendar card uses year-specific Tamil month reference dates for 2026–2028. Later years are visibly marked approximate until a current reference table is added.
- Six Breathwork catalogue entries remain in the original archive with their Drive identifiers; they do not have verified native MP3/WAV streams registered. Do not invent sources or substitute video identifiers. Their contents must be checked for suitability before direct playback.
- Issue #1, optional post-meditation closing stillness: the opt-in 2-minute preview in `media/` now has Skip/Finish and stop-on-exit/backgrounding cleanup in HC v308, while the unapproved 3- and 5-minute external Drive versions remain external-only and not certified for in-app/offline playback.
- Preserve the contents of books/, the separate media cache and all saved listening positions.

## 4. Release checklist (must be reported)

- [ ] Compare the feature branch with current main; resolve file conflicts carefully.
- [ ] Verify bottom tab DOM order Home, Listen, Reels, Explore, Library, Settings.
- [ ] Verify Home calendar card shows the current English month, Tamil month/date and next Tamil-month transition; later unsupported years must be labelled approximate.
- [ ] Verify Home/header and boot-screen branding use the approved gold-gradient infinity-heart, with matching Settings shell version.
- [ ] Ensure exactly one navigation source of truth; old guards cannot reorder tabs.
- [ ] Verify homepage logo, local-time greeting, time-of-day meditation and three scripture players.
- [ ] Confirm black/white/gold palette and responsive non-wrapping control labels.
- [ ] Verify six mixer options, max three active, all volumes and Stop.
- [ ] Keep reader books, covers, audiobook files, scripture data and personal content intact.
- [ ] Synchronize script versions in HTML, service worker precache, registration and Settings version.
- [ ] Run `node tests/hc-release-contract.cjs` if available; review older smoke tests for outdated assertions.
- [ ] Test on a narrow Android screen, refresh after service-worker update; check mini-player, reels, all three scripture players, offline/return behavior.
- [ ] Only after automated checks and deployment, report **committed**, **published**, and **device-tested** as separate states; do not claim device testing without evidence.

## 5. Message for any parallel chatbot

> You are a feature contributor, not the release manager. Read `HEARTCLEAR_MASTER_SPEC.md` from the current GitHub `main` branch before doing anything. Do not commit directly to main or modify unrelated components. Create your own branch from the newest main, make the smallest targeted change, test it, and open a PR. State affected files and possible conflicts. Do not merge or deploy. Preserve every existing audiobook, book, media file, personal meditation method and saved-progress key. If your branch is behind main, reconcile rather than overwrite. One designated release manager alone integrates reviewed PRs into a tested version.

