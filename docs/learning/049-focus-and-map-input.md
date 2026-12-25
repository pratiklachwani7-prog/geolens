# GL-LEARN-049 — Independent focus and controlled map input

- [ ] Owner study/review

## What and why

Focus identifies one place for inspection. Bulk selection identifies a set for group operations. Clearing focus must neither delete a place nor uncheck the group selection. An explicit nullable focus prevents the first place from reappearing as focused after restoration.

GeoLens uses separate domain actions for explicit selection and toggle-focus. A Focus button selects deliberately and moves the camera; clicking the selected row/marker toggles its highlight off without moving the camera. Clear focus, Escape and empty map clicks clear it. Pin placement and click measurement consume map clicks first. Removing the focused place clears focus rather than choosing another place. Validated storage preserves null.

## How input works

The installed Leaflet1.9.4 wheel handler accumulates deltas and rounds zoom to a configured step. Its default whole-step ceiling amplified small repeated trackpad events in the reproduced browser case. GeoLens retains that handler, increases the wheel pixel threshold to180 and debounce window to120ms, and allows quarter-step snapping. Keyboard zoom remains one level. The optional renderer has no independent interactive camera.

This is bounded automated evidence, not certification of physical mice, trackpads or touch devices. Pinch, stylus, orientation and physical-device acceptance remain pending. Resize preserves the saved center by invalidating Leaflet with pan compensation; it does not automatically fit all points into a smaller viewport.

The hamburger stays in the header when the task pane is hidden. Contextual layout buttons provide a single-pointer alternative to dragging. Their fixed-position surface escapes the compact sheet's clipping; Escape closes it and returns focus. Retained task components preserve drafts and the map node stays mounted.

## Code and evidence

- `frontend/src/domain/workspace.ts`: explicit/toggle/null focus and removal.
- `frontend/src/App.tsx`: focus actions, clear button and Escape guard.
- `frontend/src/map/MapView.tsx`: active-tool click priority and Leaflet settings.
- `frontend/src/ui/ExplorerShell.tsx`, `experience.css`: hamburger, layout and accessible alternatives.
- `frontend/tests/e2e/v211-controls.spec.ts`: browser seam covering drafts, null focus, independent bulk selection, bounded wheel, keyboard zoom and sixteen-width control checks.
- `docs/evidence/v211/controls-cross-browser.json`:9focused passes across Chromium, Firefox and WebKit; not the full application compatibility suite.

## Placement questions

1. Why are focus and multi-selection different state variables?
2. When should an action toggle a value versus set it explicitly?
3. How can a debounce window and rounding amplify small inputs?
4. Why must a wheel test await the final debounce window before reading its result?
5. Why is keyboard access alone insufficient as an alternative to pointer dragging?
6. Why can a fixed or portal-based contextual surface escape a scrolling pane's clipping?
