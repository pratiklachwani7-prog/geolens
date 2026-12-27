# GL-LEARN-054 — Theme and feedback lifecycle

Status: implemented during V2.11; owner study remains pending.

## Theme before React

An effect that sets dark mode after React mounts can expose a light initial page. `frontend/public/theme-init.js` is a small same-origin classic script loaded in the document head before the application module. It reads only the whitelisted theme preference, never workspace coordinates. It applies explicit light/dark or the device preference, with a safe fallback for malformed or blocked storage. An external script respects the existing `script-src 'self'` CSP without permitting inline scripts.

Vite rewrites `/theme-init.js` for root or `/GeoLens/`. This stable filename uses `Cache-Control: no-cache`, not hashed-asset immutable caching. The bounded shell worker permits that exact script and changes to v2. Existing entry/byte limits, origin checks, provider exclusions, passive update behavior and unrelated-cache preservation remain intact. Offline tests verify the dark initializer is cached at each exact scope.

`frontend/src/ui/useAppTheme.ts` subscribes to `prefers-color-scheme` with `useSyncExternalStore`; explicit choices override later device changes. A layout effect synchronizes the document theme before React paints. Stored explicit light/dark choices and distance units retain their meaning. Theme preferences remain separate from map and dataset colors.

## Readable motion

Interpolating text and background colors can produce an unreadable midpoint even when both endpoints pass contrast. A regression freezes actual CSS transitions at100ms and checks header/navigation contrast in both directions. The initial fade failed. Text and its surface now switch together; borders and shadows retain a200ms transition. Reduced motion disables it. This is a deliberate readability tradeoff.

The optional detailed basemap changes style through the existing MapLibre instance. It retains the canvas, Leaflet overlays, marker identity and camera instead of reconstructing a renderer/worker on each theme toggle. Approved resource-origin checks, one-worker policy,12second failure deadline, cleanup and truthful Atlas fallback remain. An invented empty-background fixture verifies lifecycle, not live cartographic quality or physical-device memory consumption.

## Routine versus consequential feedback

Routine notices expire after1800ms. Actionable configuration, location and save warnings remain until deliberately dismissed; subsequent routine success cannot overwrite them. Notice identities prevent an older timer clearing a newer notice with identical text. Effect cleanup cancels obsolete timers. Inline validation, recovery/Undo controls and provider warnings remain independently available.

Tests pause the virtual clock before checking duration, preventing a retrying assertion from accidentally waiting several extra seconds. The configuration-error case advances6000ms, performs another routine action and confirms the warning remains. Tests also hold the application module to verify prepaint behavior, emulate device changes/reduced motion, retain marker/renderer handles, and check root/nested offline workers.

Files: `frontend/src/App.tsx`, `features/workspaces/WorkspacePanel.tsx`, `map/MapView.tsx`, `map/detailedBasemap.ts`, `experience.css`, `public/theme-init.js`, `public/sw.js`, `public/_headers`; tests in `tests/e2e/v211-refinements.spec.ts`, `pwa-lifecycle.spec.ts` and `tests/release/`.

## Practice

Hosted CI caught an activation fixture still treating v1 as current after the worker-v2 change; local reproduction matched. Its corrected input includes old/v1/v2 and unrelated scopes, asserting exact deletion of only obsolete same-scope caches. The added initializer test rejects query-bearing, foreign and unrelated paths. Updating a version fixture must retain the active-cache preservation assertion rather than merely accepting more deletions.

- [ ] Explain parser-blocking versus module timing and why CSP remains unchanged.
- [ ] Demonstrate explicit versus device theme without changing stored map colors.
- [ ] Freeze a midpoint and explain why endpoint contrast is insufficient.
- [ ] Trace notice replacement, timer cleanup and persistent warnings.
- [ ] Verify scoped passive worker updates without deleting unrelated caches.

Interview prompt: why can a two-second expiry test pass when code uses a five-second timer? Explain virtual-clock control and assertion retry budgets, then reproduce the strict RED case.
