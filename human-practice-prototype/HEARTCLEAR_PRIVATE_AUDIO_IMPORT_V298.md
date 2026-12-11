# HeartClear v298 — private ambient audio import

Date: 11 December 2026  
Base: main `4858f9dd4cff963f7b38c1fe9fdb4aee6080afbd`

## Change

- Added an explicit **My Private Audio** area to All Listening.
- Added file and folder selection for native audio-only ambient/music files.
- Stores the original file Blob, filename, extension, MIME information and size in a new IndexedDB object store. The existing `audio` store is retained and upgraded in place.
- Uses the existing Sound Lab HTMLAudioElement and universal mini-player. Existing listening-position keys continue to work.
- Imports are local to the current browser/device. There is no upload to GitHub or a public media host, and no Google Drive synchronisation.
- The importer accepts audio-only MP3, M4A, AAC, WAV, OGG, OPUS, FLAC and AIFF. MP4/MOV and all `video/*` sources are rejected rather than relabelled or converted.
- Files and folder paths identifying Sandy, guided breathing, breath-holding, retention, or related guided exercises are rejected from this ambient-only importer.
- The known Sandy guided breath-holding recordings are not added as playable HeartClear practices.

## Preservation

- Legacy IndexedDB object store `audio` and all existing saved audio keys are retained.
- Existing saved-position localStorage keys remain unchanged.
- `heartclear-media-v1` remains unchanged.
- No Drive file, video, soundtrack, book, cover, voice or other project asset has been moved, overwritten, converted or deleted.
- No original Drive identifiers were removed.

## Validation

Automated CI is expected to run:
- all HeartClear JS syntax checks;
- private audio import contract checks;
- Chromium import tests using disposable WAV test files;
- playback, mini-player, reload and saved-position regression;
- full navigation and mini-transport regressions.

Physical Android/iOS device testing is not inferred from Chromium CI.

## Known limitation

Google Drive connector access is disabled in this session. This release therefore does not certify the live Drive folder count or the seven newly uploaded Sandy folder items, and does not import them. The file picker imports selected audio files/folders from the device after they have been made available locally. Folder paths are checked when the browser supplies them.
