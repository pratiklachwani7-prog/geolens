# Redesign owner review and physical-device checklist

Updated 2 January 2027: some buttons below have new names ("map" instead of "workspace", "Outline around all" instead of "Convex hull"). The short current list is [OWNER_STEPS](OWNER_STEPS.md).

Current frontend status: **CHANGES_REQUESTED**, awaiting actual owner review of the new cartographic workbench. Agent screenshots, accessibility tools and emulation do not grant acceptance. Review the exact commit supplied in the final engineering report; retain feedback per revision, device, orientation and theme.

## Run privately

From frontend, use `npm ci`, `npm run build`, then `npm run preview -- --port 4173 --strictPort`. Open http://127.0.0.1:4173 on this computer. This is a loopback preview, not a public deployment. Do not submit private addresses to public search. Railway enquiries deliberately contact the current provider; demonstration data requires explicit opt-in and is never a failure fallback.

Physical devices cannot open another computer's127.0.0.1 address. A separate approved local-network or HTTPS test arrangement is needed; no such host/device result is claimed here. Do not expose a development server publicly to satisfy this checklist.

## Current task map

| Task | Exact entry / review |
|---|---|
| Start exploring | Workspace is the initial view; try five Indian cities or Add location. The map and local workspace remain shared across every task |
| Search | Labelled header Search action; Places/Trains selector. Search is deliberate, then choose the correct result and Add. Check name/type/region, Added state, error/no-result/cancel and retained draft after another task |
| Custom/bulk places | Search → Coordinates or Paste list; validate latitude/longitude, edit custom points, explicit map drop, manually confirm each queued query |
| Point controls | Workspace rows: direct Focus; ellipsis reveals coordinates, drag and keyboard move alternatives, custom edit and remove. Arrange by restores original ordering; Group selected locations remains before the list |
| Geometry | Ungrouped geometry selector on the map; five modes. Each group retains its own mode. Map actions contains Fit places, India view, fit visible layers, My location and Expand map |
| Groups | Layers → Location groups: create/name/color, membership add-versus-move, selected-group order/style/visibility/fit, compare and remove/recover |
| Trains | Search → Trains: number/name or canonical station/date enquiry; add two independent journeys. Layers → Train layers: manage visibility/style/fit/stations/comparison/remove. Recheck missing coordinates and overnight day offsets |
| Boundaries | Layers → Indian states & union territories: select/style/hide/fit. Generalized boundaries are not authoritative political/legal outlines |
| Measurements | Workspace → spatial information/tools: radius, distances, bearings, area and temporary map-click measurements; retain geographical-not-travel disclaimers |
| Save and exchange | Workspace footer Save current workspace or Saved navigation; named save/open/rename/duplicate/delete/recovery, reusable groups, collection and JSON/CSV/GeoJSON import/export. Distinguish merge from replace |
| Preferences | Header Settings: App theme, distance units, Map appearance and explicit reset. App dark theme and map imagery are distinct |

## Acceptance rows

Record ACCEPTED_OWNER or CHANGES_REQUESTED with a short reproducible observation. Until supplied, every row is PENDING_OWNER/PENDING_HARDWARE.

- Desktop: workspace, search/result states, Layers/group/train management, Saved/import/recovery and Settings; light/dark; keyboard-only navigation; browser Back and legacy hashes.
- Phone:320/360/390/430 widths where available; labelled search, controls and results, explicit sheet expand/minimize, map stays visible without hidden markers under the sheet, portrait/landscape and200%text.
- Tablet:600/768/820 widths where available, portrait/landscape, touch plus keyboard, useful map width and independently scrollable inspector.
- Real virtual keyboard, focus visibility, pinch/zoom, browser chrome/safe areas, reduced motion, screen reader names and physical touch targets.
- Actual HTTPS installation/update/offline behavior on available platforms, once separately approved hosting exists. Local automation establishes no iOS/Android installation pass.
- Aesthetics: hierarchy, map prominence, pine/mineral palette, compact rows, typography and organization. No visual-approval score is inferred from a green test.

## Report a defect

Give commit, device/OS/browser, viewport/orientation/theme, starting state, exact actions, expected versus actual result and whether reproducible. A genuine owner screenshot is useful but is never fabricated from fixture captures. Do not share private locations or credentials. Preserve local work before testing replacement/reset flows.

Production-data/source validity, actual railway tracks, SOI conformity and service capacity remain separate [release gates](../REDESIGN_READINESS.md). This checklist grants no public deployment, paid resource or native store publication permission.
