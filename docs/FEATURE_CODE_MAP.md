# GeoLens feature traceability

Multi-group extension: features/groups/groups.ts normalizes references/transitions/layer descriptors; comparison.ts computes bounded summaries/pairs/Boolean geometry; GroupAssignment/GroupPanel/GroupComparison and SavedGroups provide functional controls. map/groupLayers.ts caches independent geometry; markers.ts renders shared identities incrementally. domain/types.ts/workspace.ts validates extensions; workspaces/library.ts/WorkspacePanel.ts snapshots/collection interchange uses existing storage. Tests: group-layers, group-comparison, saved-groups and e2e/multilayer-groups. [ADR003](adr/003-independent-geographical-layers.md), [tracker](MULTILAYER_MILESTONES.md), learning039–040. No owner aesthetics/device approval implied.

V2.4 adds documentation-only [owner acceptance rows](UAT_ACCEPTANCE.md) mapped to actual Home/Maps/New pin/Layers/Saved labels and existing ExplorerShell/App/CoordinatesForm/WorkspacePanel seams. The [single manual guide](release/V23_MANUAL_ACCEPTANCE.md) defines owner workflows; [learning038](learning/038-owner-acceptance.md) explains acceptance/triage. No runtime feature change. Original implementation status is separate from personal visual/physical acceptance.

## V2.2 current implementation

V2.3 verification adds `frontend/scripts/check-boundaries.py` with seven `boundary_quality_test.py` fixtures; `public/_headers` and `scripts/serve-static.mjs` with `tests/release/static-build.spec.ts`; installed/release/v23 Playwright configurations; generated-build ESLint exclusion and Markdown encoding hygiene. [Acceptance](release/V23_RELEASE_ACCEPTANCE.md), [learning035–037](learning/035-release-verification.md). Root/nested three-engine6pass, installed Chrome/Edge4pass, functional95pass/4expected skips. Runtime application features and dataset bytes remain unchanged.

Rows supersede historical V1-only statements below. Actual final evidence: [readiness](V22_READINESS.md). Source paths relative to frontend/src; tests in frontend/tests. Implementation is distinct from milestone completion.

| Feature | Source / action-to-output | Tests / learning |
|---|---|---|
| Five destinations/responsive | App → ui/ExplorerShell hash → one reducer/map; styles.css tokens/fonts/sheets | navigation-v21/visual-v21/viewport-flow;031/032 |
| Markers/performance | map/markers registry; bounded labels+selected pin, all markers retained | dense-labels/performance-regressions;027 |
| Motion/reorder | explicit App token → bounded SVG; PlaceList pointer capture/PlaceCard keyboard moves | creation-motion/reorder-v22;031 |
| Indian36regions | features/boundaries/indianRegions.ts, indianBoundaries.ts, IndianBoundaryPanel.tsx → lazy local data/pane/style/fit | indian-boundaries/geospatial-v2/country regression;028 |
| Spatial intelligence | features/spatial/analysis.ts, measurements.ts, polygon.ts, SpatialTools.tsx → radius/temporary clicks |12pure spatial-v2 and geospatial browser;029 |
| Saved/group recovery | features/workspaces/library.ts, WorkspacePanel.tsx; features/groups/groups.ts, GroupPanel.tsx → backup/collection/visibility/colors | pure and real workspaces-v2 journeys;030 |
| File interchange | features/workspaces/interchange.ts → bounded parse/validate/dedupe/persist; native Blob export | import-export-v2/real uploads/downloads/race/storage denial;030 |
| Preferences | validated geolens.preferences.v1 → semantic dark/light and SpatialInfo km/mi | navigation/visual checks;031 |
| Railway foundation | features/railway/railway.ts, graph.ts → synthetic normalization/bounded Dijkstra only |17pure cases;033; production source blocked |
| PWA shell | pwa.ts/public manifest/icons/sw.js → bounded local cache/passive update |7worker cases/Chromium offline+two-tab update;034 |

Backend is documentation-only. No accounts/cloud service, road routing, real timetable feed or public app deployment. Exact paths/caveats/official sources and exercises are in learning modules.

## Historical V1 mapping

Requirements and failure/acceptance design are in DEVELOPMENT_PLAN. Evidence commands/results are in evidence/VERIFICATION.md; actual remote/CI revision is in PROJECT_STATUS. Tests execute real browser controls with deterministic service fixtures, not public tile requests.

| Requirement                  | Implementation / execution path                                                                                 | Verification and limits                                                                                                                                                         |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F01 interactive map          | `MapView` lifecycle, tile layer, zoom/scale, ResizeObserver; `App.askMap` reset/fit/focus/expanded controls     | browser initialization/tile failure, dateline fit, camera focus/reload, desktop/mobile; actual public tile delivery not automated                                               |
| F02 location search          | `SearchPanel.submit/invalidate` → `photon.createGeocoder/normalizePhoton` → candidate confirmation              | native provider normalization/cache/throttle + browser empty/error/stale/ambiguity; one live HTTP smoke, service uptime/coverage external                                       |
| F03 multiple locations       | `App.add`, `workspace.transition/isDuplicate`, `PlaceCard` stable cards/selection/reorder/focus/remove/clear    | native transitions/restore, browser duplicate/edit/reorder/clear/marker count; no arbitrary small location cap                                                                  |
| F04 bulk entry               | `workspace.parseBulk`, `SearchPanel` paste queue/index, explicit Search next/Add/Skip                           | native newline/comma parsing, browser request count remains zero until submit, two ambiguous candidates and progress                                                            |
| F05 custom points            | `CoordinatesForm`, `spatial.validateCoordinates`, `App.addCustom/drop`, map click pin mode                      | invalid-range/duplicate/edit/drop browser cases; direct coordinate keyboard alternative; poles clipped visually by Web Mercator                                                 |
| F06 markers                  | `MapView` separate marker layer, safe DOM number/tooltip text, aria names, selected outline/z-index; list IDs   | real Leaflet marker counts and synchronization, malicious external text case; dense labels can overlap                                                                          |
| F07 five modes               | `spatial.visualization/hull/geodesicLine`; `App` mode controls; map canvas overlays                             | native edge-count/crossing/collinear/hull/all-pairs guard; browser mode/persistence/hull stress; local planar fill/hull limitations explicit                                    |
| F08 distances                | `spatial.distanceKm/bearing`; `SpatialInfo` consecutive/total/perimeter/pairwise                                | London–Paris reference and equatorial/dateline checks, actual browser summaries; spherical approximation, no elevation/routing                                                  |
| F09 direction/order          | `spatial.longitudeFrame/sortPoints/bearing`; immutable original `sequence`; list up/down                        | native north/west/original/dateline bearing + browser north/custom reorder; global east/west has no unique absolute cut                                                         |
| F10 boundaries               | `selectBoundaries`, pinned Natural Earth asset/maintenance script, independent map toggle                       | local dataset test verifies two countries and missing state; browser country toggle/state fallback. **Partial coverage: countries only**, generalized/disputed choices upstream |
| F11 styling                  | `Appearance`, `defaultSettings`; marker/line color,width,marker/label/boundary/fill toggles, standard/grid      | browser styling/mobile grid and domain persisted validation; full style toggle regression in controls suite                                                                     |
| F12 persistence              | `readLocal`, immediate App save, `restoreWorkspace`, native reset dialog                                        | native corrupt schema/colors/coordinates and browser reload/immediate-save/camera/storage denial/reset; origin-local unencrypted storage, no backup                             |
| F13 responsive/accessibility | `styles.css`, native labeled controls/dialog, marker names, map/list alternatives, reduced-motion and skip link | desktop1440/mobile375 axe, keyboard Escape and controls, no horizontal overflow; Chromium only, no full manual screen-reader certification                                      |

Historical V1 scope: road/rail routing, accounts, cloud/database and collaboration were absent; import/export was added in V2. Learning001–025 remains preserved,026–034 covers the continuation. Current implementation/evidence is listed above.
