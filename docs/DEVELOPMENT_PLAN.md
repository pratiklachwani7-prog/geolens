# GeoLens development contract

Current2026-12-23: the owner authorized the comprehensive creative redesign, internal candidate selection and implementation. [ADR004](adr/004-cartographic-workbench.md), [execution](design/redesign/EXECUTION.md) and [readiness](REDESIGN_READINESS.md) supersede older Phase1/proposal-only/private-source gates below. Existing source repository/main publication is authorized; deployment, owner/device approval and production-source acceptance remain separate.

V2.2 current scope/acceptance is tracked in [MILESTONES](MILESTONES.md), with [final report](V22_READINESS.md) and [responsive design/review/plan](designs/v21-responsive-design.md). The approved V2/V2.1/V2.2 briefs supersede older future-design/private-publication gates below. Preserve the historical V1 contract while using current verified evidence.

Design reviewed internally on 2026-12-14; progression authorized by the owner's initiation brief. No production feature code existed at review. Scope: Phase 1 only.

Publication amendment, 2026-12-15: the owner superseded the initial public-repository plan with a **private `GeoLens`** repository, normal main/upstream push and remote/CI verification. Preserve `ba41c5c` and history; no force-push, existing visibility changes, release creation, packages or external deployment. New-phase work is proposal-only until approved.

## Product and users

**Don't just navigate geography. Understand it.** People learning geography, students, researchers and travelers need to compare a set of places without generating navigation routes. Success means finding and confirming places, arranging them, seeing their relationships and explaining the distinction between geographical connections and travel routes.

User stories: find an ambiguous city and choose its country; paste five cities and confirm each; add a private custom coordinate without geocoding; reorder a path; compare north/south order; distinguish a hull from an ordered outline; return to the same workspace after refresh.

## Requirements and acceptance

| ID  | Outcome / acceptance                                                                                       | Primary verification seam                       |
| --- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| F01 | India default; global pan/zoom, reset, fit, resize, expand, loading/failure, visible attribution           | Real Leaflet browser UI with local tile fixture |
| F02 | Explicit search, disambiguation, loading, empty/error, cancel/stale protection, throttle/cache             | Photon adapter and browser UI                   |
| F03 | Add/select/focus/remove/clear, coordinates/type/admin, duplicates, reorder                                 | Workspace reducer and browser UI                |
| F04 | Paste newline list or explicitly split comma list; each query manually initiated and each result confirmed | Parser and browser UI                           |
| F05 | Validated decimal coordinates, map click pins, rename and coordinate edit                                  | Validation and browser UI                       |
| F06 | Numbered accessible markers, selection synchronized with list, safe labels                                 | Real map DOM                                    |
| F07 | Markers, ordered path, closed outline/fill, all pairs, hull; degeneracy and crossing warnings              | Spatial module + mode UI                        |
| F08 | Haversine distances, legs, path length, perimeter, bounded pairwise table                                  | Known reference distance and browser UI         |
| F09 | Four compass sorts, original/custom order, initial bearing, wrapped longitude                              | Spatial and workspace seams                     |
| F10 | Multiple country boundaries; independent visibility; missing state/country fallback is explicit            | Local Natural Earth dataset + browser fixture   |
| F11 | Marker/label toggles, marker/line colors, fill, line width, settings reset, map/grid themes                | Browser UI                                      |
| F12 | Versioned local state, settings/order/camera restored; corrupt/storage-denied fallback; full reset         | Persistence seam + reload UI                    |
| F13 | Desktop map workspace; mobile stacked/collapsible panels, focus rings, labels, keyboard alternatives       | Chromium desktop/mobile and axe                 |

Nonfunctional: no accounts/backend/paid infrastructure; no secrets; no analytics; type-safe validated external data; tests never call public services; limits shown rather than silent truncation. No promise of universal provider coverage or unlimited rendering. Target practical testing: 1,000 points, all-pairs limited to 1,225 edges (50 points), hull and crossing checks bounded independently.

## Architecture and data

```mermaid
flowchart LR
  UI[React workspace] --> W[Workspace reducer / validated persistence]
  UI --> G[Pure spatial functions]
  UI --> P[Photon adapter / explicit search / cache]
  UI --> M[Leaflet map adapter]
  M --> T[OSM raster tiles]
  M --> B[Bundled Natural Earth countries]
  W --> L[Browser localStorage]
```

Frontend-only React/TypeScript/Vite. Direct Leaflet integration avoids an additional wrapper lifecycle. Domain modules have no React or Leaflet dependency. `Location`: stable provider/custom ID, label, lat/lon (WGS84), type, admin string, country code, original input sequence, custom flag. `Workspace`: version 1, ordered locations, selected ID, settings, camera. No fabricated backend endpoints. Photon API: GET configurable HTTPS endpoint with `q`, `limit=6`, `lang=en`, returns GeoJSON features; validate before normalizing. Boundary data loads locally, no per-location network request.

```mermaid
sequenceDiagram
  actor User
  User->>UI: Submit one query
  UI->>Photon: Abortable request after throttle/cache check
  Photon-->>UI: Validated candidates or error
  User->>UI: Confirm candidate
  UI->>Workspace: Add unless duplicate
  Workspace->>Map: Ordered points / fit
  Workspace->>Storage: Versioned local snapshot
```

## UI design

Application shell: dark forest header with brand and local-workspace status; ivory left panel (~360px) for Explore / Add coordinates / pasted queue; dominant map; compact floating mode selector and map tools; bottom spatial summary and expandable comparison details. Teal active states, orange selected marker, numbered labels; system sans typography and monospaced coordinates. No external font requests. Mobile: same reading order, collapsible input panel, map with minimum 440px height, controls wrap. Progressive disclosure for styling and pairwise tables. Map-click pin mode is explicit and exits after a drop; keyboard users use the coordinate form.

Wireframe:

```text
GEOLENS                 Spatial explorer        Local workspace
Locations               | Map tools / reset / fit / expand
Search / paste / point  | Markers · Path · Shape · All pairs · Hull
Candidates              |
Ordered selected cards  |             MAP
Sort / clear            |
Appearance (disclosure) | Geographical straight-line distance
                        | Legs / bearings / pairwise (disclosure)
```

## Milestones and dependencies

0 discovery → 1 design → 2 foundation → 3 map → 4 search → 5 management → 6 visualization → 7 calculations → 8 boundaries/styles → 9 persistence/accessibility → 10 quality/security → 11 documentation/publication. Spatial math and persistence can be developed as isolated slices before UI wiring. Every slice: record requirement/test interface → observe meaningful failure → implement → run affected tests → review → update checkpoint. Commit verified logical groups and push when remote is available.

## Test strategy and approved interfaces

Owner's brief preauthorizes these interfaces: pure spatial functions (distance, bearing, hull, connections, bounds), workspace transition and persistence, provider search (fetch injected), and user-facing real browser UI. These catch domain correctness, state integrity, asynchronous failures and integration. They do not prove public provider uptime, all browsers, legal boundary accuracy, or universal accessibility. Vitest unit/integration fixtures; Playwright Chromium with intercepted Photon/tiles and real local boundary data; axe checks; production build/typecheck/ESLint; npm audit; measured performance script. Single test worker and single browser worker preserve RAM. No coverage percentage without measurement. No claim of independent review; direct internal review only.

## Failure/security/resource register

| Risk                                    | Response                                                                                                                         |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Photon demo throttles or disappears     | Explicit errors, cancellation, manual queries, 1.2s spacing, session cache, runtime provider config; replace before public scale |
| OSM tiles unavailable                   | Error with retry, grid theme retains local overlays; do not prefetch or cache offline                                            |
| Provider privacy                        | Query/viewport leave browser only for selected services; explain before search; never send selected points to analytics          |
| Corrupt localStorage / quota            | Validate version, coordinates, fields and settings; warn and recover; keep current memory state                                  |
| Quadratic all-pairs / intersection work | Edge budget, bounded diagnostics and explicit warning                                                                            |
| Dateline/polar topology                 | Minimal circular longitude span for fit/sort/hull; spherical distance; local planar hull; document hemisphere/pole limitations   |
| Dataset disputes/generalization         | Natural Earth 1:110m country outlines, no endorsement, not legal/survey boundaries; state boundaries partial                     |
| RAM/disk                                | ~2 GB free RAM / 31 GB disk observed; no containers/DB/Java; local dependencies, sequential checks                               |
| Name collision                          | Existing getgeolens.com product; retain owner name for this cycle, review branding before commercial launch                      |

## Documentation and delivery

This consolidated plan owns requirements, system/data/API design, wireframe, risk register and acceptance; avoid duplicate empty documents. ADRs own tradeoffs. DATA_PROVIDERS owns licenses and policies. FEATURE_CODE_MAP links requirements to implementation and evidence. toLearn.md and learning walkthroughs explain every significant introduced concept. PROJECT_STATUS is the resumable checkpoint. Setup/CI/deployment and security/contribution policies live in README and dedicated files. Final engineering report lists observed status for all 13 features.

Git: inspect diff, exclude credentials/generated output/personal paths; Conventional Commits; authenticated new public `geolens`, never overwrite existing unrelated repository; minimum-read CI permissions. Static `dist` deployable to HTTPS host; publication of source authorized, no billable hosting or automatic public deployment. Hosted CI must be observed separately.

Definition of done: all core F01–F13 outcomes verified, boundary coverage limitations explicit, frontend/tests/type/lint/build/audit observed, traceability and handbook current, remote revision and CI verified or documented external blocker. Future railway/accounts/cloud phases remain unimplemented.
