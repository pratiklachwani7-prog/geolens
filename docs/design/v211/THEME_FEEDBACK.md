# Theme and feedback checkpoint

V2.11 continuation after exact CI recovery3ae9f63/run51967291131SUCCESS. No aesthetic redesign, deployment or data-model replacement.

## Behavior

- Saved explicit light/dark applies before the application module executes. Device mode follows operating-system changes; explicit selection overrides them. Storage denial/malformed preferences retain a safe device-mode default. Workspace coordinates and user colors are not read by the initializer.
- Text-bearing surfaces and text switch together. An attempted color fade failed a real100msmidpoint contrast check. Borders/shadows retain200msmotion; reduced motion disables it. This deliberately prioritizes readability over interpolating text/background colors.
- Detailed-map theme changes use style diffing in the existing MapLibre canvas; Leaflet markers and camera retain identity/state. Listener/deadline cleanup and approved-origin checks remain. Failure preserves an actionable Atlas fallback notice even after a later theme change, rather than reverting to a permanent “loading” state.
- Routine notices expire after1800ms. Configuration/location/save warnings persist until dismissed and cannot be overwritten by routine success. Repeated text has a fresh notice identity; obsolete timers cannot dismiss newer feedback. Existing inline validation and recovery actions remain.
- The same-origin classic initializer is a separate small asset with root/nested no-cache headers. Worker v2 caches only its exact script path within existing80entry/512KiBlimits; no tiles, config, user data or provider traffic is newly cached. Passive update/unrelated-cache guards remain. Public JS now participates in format checking.

## Evidence and limits

Published5c412e9failed hosted51969935216on a missed version-specific worker unit fixture. It was reproduced locally and corrected with stronger active-v2/obsolete-v1/scope/path assertions;102unit/7native now pass. See [CI recovery](../../evidence/v211/CI_RECOVERY.md). Exact corrective hosted CI remains required; existing97/30browser results below are historical scoped evidence, not closure of newly reported owner defects.

Meaningful RED: prepaint theme missing while module held; ignored device preference; strict paused-clock2second expiry; disappearing actionable warning; renderer reconstruction; unreadable transition midpoint; hidden fallback warning after a theme change. Corrections preserve assertions and existing limits.

- `theme-notices-cross-browser.json`:30affected cases across Chromium/Firefox/WebKit pass, including theme/notice5cases plus5existing V2.9flows per engine.
- `theme-full-regression.json`:97full Chromium cases pass in3minutes, including passive PWA update and all old browser contracts. A subsequent focused fallback-warning correction passes `theme-fallback-green.json`; exact hosted CI must validate the final revision.
- `theme-static-green.json`:6root/nested static/header/cache/legacy-reference/offline cases pass, explicitly checking the initializer and cached dark theme.
- `theme-installed-green.json`:12installed Windows Chrome/Edge static/PWA cases pass. These are automated installed-browser checks, not physical-device acceptance.
- Build/type/lint/format and bounded repository hygiene pass. Existing101unit/7native and geometry checks passed at the recovery checkpoint; unchanged algorithm matrices are not rerun to inflate evidence. Hosted CI runs all required core gates for the next exact commit.

The optional renderer remains about996kBplus506kBworker, larger than the512KiBshell-cache cap; its warning is retained. Empty invented style fixtures verify lifecycle and failure behavior, not provider availability, real cartographic quality or measured physical-device memory. Theme/notice scope advances UX10-M10/M11and GL11-M17to in progress; search-ranking, consumer-copy and full release acceptance remain open. Original15/16,groups7/7,rail7/8and all provenance/SOI/owner/device/provider/deployment gates remain separate.

Next: normally publish and verify exact CI, then supported basemap previews/choices, source qualification, consumer refinements, permitted export and bounded explicit private sharing. [Learning054](../../learning/054-theme-and-feedback-lifecycle.md) and [source metadata research](SOURCE_RESEARCH.md) preserve the continuation context.
