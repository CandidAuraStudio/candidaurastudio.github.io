# HeartClear release audit — 11 December 2026

**Release:** HC v297  
**Repository:** CandidAuraStudio/candidaurastudio.github.io  
**Application:** human-practice-prototype/  
**Public app:** https://candidaurastudio.github.io/human-practice-prototype/  
**Main commit at audit:** a375acee861406cfda288ee823ed26eb53d15267

## Published changes

- Added a Home calendar card pairing the Gregorian month/year with the Tamil month, Tamil day number and next Tamil-month transition.
- On 11 December 2026, the card displays December / கார்த்திகை (Karthigai), Day 25, and shows மார்கழி (Margazhi) beginning 16 December 2026.
- Calendar regression simulates 16 December and verifies the change to Margazhi, Day 1, with Thai next.
- Replaced the small white Home header infinity mark with the existing approved gold-gradient infinity-heart asset on black. The boot screen also uses the same asset.
- Aligned the shell to v297: index registration, Settings stamp, Home module URL, service-worker precache and app-shell cache.
- Updated the canonical master spec to reflect the approved branding, current Home calendar and owner's personal-media workflow.

## Preservation

- Service-worker app shell: heartclear-v297.
- Separate offline-media cache: heartclear-media-v1, unchanged.
- No book files, covers, original audio/video files, scripture sources or user progress keys were deleted or replaced.
- No user recordings were fabricated and no external media was copied into the public repository in this release.

## Automated verification

- Calendar browser test: GitHub Actions run #526, passed. It checks 11 December to 16 December 2026, card position, Tamil and English labels, version stamp, and 390px/320px layouts. https://github.com/CandidAuraStudio/candidaurastudio.github.io/actions/runs/48774780345
- Main browser/offline regression: run #527, passed. Includes 393px and desktop 1280px route checks, 41 screens, and cached audio range seeking. https://github.com/CandidAuraStudio/candidaurastudio.github.io/actions/runs/48774956350
- Playback regression: run #221, passed. https://github.com/CandidAuraStudio/candidaurastudio.github.io/actions/runs/48774956396
- Universal mini transport: run #319, passed. https://github.com/CandidAuraStudio/candidaurastudio.github.io/actions/runs/48774956356
- Explore/browser QA: run #397, passed. https://github.com/CandidAuraStudio/candidaurastudio.github.io/actions/runs/48774956348
- Current navigation QA: run #411, passed. https://github.com/CandidAuraStudio/candidaurastudio.github.io/actions/runs/48774956387
- Sacred audio resume: run #310, passed. https://github.com/CandidAuraStudio/candidaurastudio.github.io/actions/runs/48774956270
- Listening cleanup QA after v297 contract updates: run #13, passed. https://github.com/CandidAuraStudio/candidaurastudio.github.io/actions/runs/48775575699
- GitHub Pages deployment: runs #1042 and #1043, passed. https://github.com/CandidAuraStudio/candidaurastudio.github.io/actions/runs/48774956370 and https://github.com/CandidAuraStudio/candidaurastudio.github.io/actions/runs/48775575598

## Not verified on physical devices

Automated Chromium checks do not prove behaviour on a physical Android or iPhone, nor do they certify background playback, lock-screen controls, Bluetooth controls or restart/resume on those devices. These remain device-validation items.

## Remaining work

- The six Breathwork archive entries still have no verified native MP3/WAV source registered. The original identifiers remain preserved. A source must be a real audio file and its contents must be suitable before direct playback is enabled.
- Issue #1, optional closing stillness after meditation, remains open. The 2-minute preview asset exists in media/, but the completion-screen experience is not integrated in this release and the 3/5-minute versions are not certified.
- Later Tamil-calendar years beyond the included reference table are labelled approximate.

**Release conclusion:** HC v297 is committed to main, the automated browser and preservation checks passed, and GitHub Pages deployment succeeded. Physical-device behaviour is not certified.


## v299 private ambient audio importer

- Adds a private, local-only My Private Audio area to All Listening.
- Supports native audio-only ambient/music files; original file bytes, extension and filename are retained in a separate IndexedDB object store.
- Uses the existing Sound Lab player, universal mini-player and saved-position mechanism.
- Rejects video containers rather than silently converting or labelling them as audio.
- The ambient importer refuses file names and folder paths identifying Sandy, guided breathing, breath-holding, retention or related guided practices.
- Existing saved IndexedDB `audio` data and `heartclear-media-v1` remain intact.
- Google Drive live inventory is not certified: the Drive connector is disabled by the administrator in the current ChatGPT environment. No Drive file was touched.
