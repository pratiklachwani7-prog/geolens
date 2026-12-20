# GeoLens Phase 1 engineering report

Current2026-12-20 multi-group/fictional railway [engineering report](MULTILAYER_READINESS.md), [usage](MULTILAYER_USAGE.md), [milestones](MULTILAYER_MILESTONES.md) and [publication/CI evidence](evidence/multilayer-publication.md) supersede the historical Phase1 scope/auth statements below. Independent group and synthetic railway capabilities are verified/pushed; original15/16/M12blocked and owner frontend CHANGES_REQUESTED remain. No real railway/public deployment claim.

GeoLens is a working **local** geospatial explorer for understanding places together rather than navigating roads. React/TypeScript/Vite + Leaflet run in the browser; localStorage persists the workspace. No backend/database/accounts/paid infrastructure.

V1 continuation (2026-12-15): source publication targets a **private GeoLens repository**, superseding the initial public-repository plan. The CLI identity is valid but private repository creation still returned GraphQL denial and REST HTTP 403. A supported owner browser/device sign-in was started; current outcome is in PROJECT_STATUS. No repository, push, hosted CI or deployment is claimed without remote evidence. Releases/tags/packages/external deployment are explicitly outside authorization. Branch main and commit a41c5c with all prior history are preserved. See V1_RELEASE_READINESS and HANDOVER for current gates and exact next actions.

## Every Phase 1 feature

| Feature                     | Implementation and verification                                                                                                                                                          |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 interactive map           | Implemented: real Leaflet pan/zoom/controls/resize/reset/fit/expanded/loading/failure integration verified with tile fixtures. Public tile uptime external                               |
| 2 search                    | Implemented: manual Photon, disambiguation/loading/empty/error/cancellation/cache/spacing tested; live HTTP200 smoke; coverage/SLA external                                              |
| 3 multiple locations        | Implemented/tested: add/remove/clear/select/focus, details, duplicate handling, reorder                                                                                                  |
| 4 bulk entry                | Implemented/tested manual confirmation queue, newline/opt-in comma parsing, progress/skip; no automatic geocoding                                                                        |
| 5 custom points             | Implemented/tested coordinate format/ranges, pins, rename/edit/remove, duplicates                                                                                                        |
| 6 markers                   | Implemented/tested numbered/labeled/named keyboard targets, selected outline and synchronized list/map                                                                                   |
| 7 five modes                | Implemented/tested markers/open path/closed shape/all pairs/hull; crossing/degenerate/global diagnostics/budgets                                                                         |
| 8 distances                 | Implemented/tested reference Haversine, consecutive/total/perimeter/pairwise/bearing; explicitly geographical, not travel                                                                |
| 9 ordering                  | Implemented/tested four compass directions, original/custom order, wrapped longitude and bearings                                                                                        |
| 10 boundaries               | **Partial coverage explicitly reported:** actual generalized matched country outlines; multiple-country module and real toggle tests. States/districts unavailable                       |
| 11 controls/styles          | Implemented/tested visibility, colors, width, fill, modes, default reset and standard/local-grid basemap                                                                                 |
| 12 persistence              | Implemented/tested points/order/selection/settings/camera, immediate navigation, corrupt/denied storage and clear/reset                                                                  |
| 13 responsive/accessibility | Implemented/tested Chromium desktop/mobile, native controls/dialog/keyboard alternatives/focus/reduced motion, selected axe checks. No universal device/WCAG/screen-reader certification |

## Verification

Local 2 Vitest +6 native Node tests and 15 production-browser tests passed. Typecheck, zero-warning lint, formatting, build and audit passed; audit reported0 known advisories. No configured coverage percentage. Pure algorithms and real 1,000-marker/label UI measured separately; large labeled sets remain multi-second. Exact evidence: evidence/VERIFICATION.md, TDD_LOG.md, *performance.json, photon-smoke.json, boundary-source.json and desktop/mobile PNGs.

Final local browser sample:1,000 labeled markers loaded in 2.97s; hull-mode update1.64s (UI/test overhead included). Chromium 160 on Windows, one worker; host Intel i7-10750H and about 16GB RAM. Algorithm-only30-run medians on the host were approximately 0.67ms for a1,000-point hull,0.13ms for path edges and 0.09ms for 50-point all pairs. These measure different work and cannot be substituted for one another or generalized to all devices.

Observed fixes: delayed-save reload data loss, dateline duplicate identity, cache/spacing reset across panel remounts and footer contrast. Marker/connection effects separated and cards memoized after measurement. A camera test was corrected to wait for the requested camera before asserting restoration. Direct internal review only; no independent reviewer claimed. Secret/personal-path and unsafe HTML sinks reviewed; security constraints in SECURITY_REVIEW.

## Architecture, documentation and learning

ADR001 records raster/vector renderer, provider, math, storage and backend alternatives/tradeoffs. DEVELOPMENT_PLAN covers33 planning responsibilities, architecture/flow Mermaid diagrams, wireframe, risk/resource register, requirements/acceptance and dependencies. DATA_PROVIDERS records current policy/attribution/licensing/coverage and existing GeoLens name collision. Code MIT; OSM-derived data and Natural Earth have distinct terms; boundary revision/hashes recorded.

FEATURE_CODE_MAP traces all 13 requirements to source/tests/limits. DEPENDENCY_CATALOG records20 direct versions/licenses/import roles. Root toLearn.md contains24 substantial project-specific entries with actual mechanisms/code/tests, sources, exercises, interview prompts and unchecked owner-study tasks. Learning study order and execution walkthroughs included. docs/README maps consolidated documentation to every requested responsibility; no empty/fabricated backend API documents.

## Run, use and study

Node 26+: `npm ci`, `npm run dev`; open the localhost URL printed by Vite (normally http://127.0.0.1:5173). Try five Indian cities or search/confirm a candidate. Paste list requires manual Search next/Add/Skip per item. Coordinates and Drop a pin create custom points. Arrange by and up/down control order. Choose a mode, inspect distance details/appearance, reload to restore. Read provider/privacy notice before submitting addresses. Root README has full instructions/screenshots.

Verify: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, `npx playwright install chromium --only-shell`, `npm run test:e2e`, `npm audit`. Browser tests serve the production build. Study: learning/STUDY_GUIDE → toLearn → learning/CODE_WALKTHROUGHS, then inspect actual source and reproduce tests.

## Remaining work

Local V1 readiness was reverified without rebuilding features. Authentication remains the current owner-dependent gate to the authorized private repository creation, normal main/upstream push, remote verification and existing CI. Use the supported CLI browser flow rather than sharing tokens. No force-push, unrelated history overwrite or visibility change is authorized. No release or external deployment may be created under this continuation. Root screenshot/ is absent; generated README captures remain labeled. A fresh dated benchmark and sanitized auth diagnosis accompany the existing verification evidence.

Retained limits: country-only coarse boundaries, provider capacity/coverage/no SLA, spherical distance/local planar hull/fill, large DOM lists/labels, browser-local unencrypted/no-backup state, Chromium-only tested devices and naming collision. Future scope remains Phase 2 spatial tools/licensed state data, Phase 3 personal/cloud workspace, Phase 4 lawful train schedules, Phase 5 actual track graphs/pathfinding, Phase 6 production capacity/observability. Profile large point/list rendering before adding infrastructure. See KNOWN_LIMITATIONS and ROADMAP.

## Continuation evidence and proposal

Fresh local results: 8 unit/integration tests, 15 production-browser tests in 25.6s, typecheck/lint/build and zero-advisory audit. New 1,000-label sample: about 3.65s initial load and 1.68s hull update, including UI/test overhead. Production code and earlier evidence are preserved; details are in evidence/v1-browser-performance-2026-12-15.json and V1_RELEASE_READINESS. README now links a controlled local demonstration walkthrough, current handover and a concise four-workstream proposal. Human-readable Markdown remains below 600 lines. Existing 24 learning entries are preserved; GL-LEARN-025 adds the newly encountered app-vs-CLI authentication distinction.

Photon policy was re-read from its current source README: demo searches must be very occasional. Built-in cities/local grid avoid live geocoding for demonstrations. Recurring/public hosting needs a provider/capacity decision and separately authorized deployment. Indian boundaries, geographic accuracy, railway visualization and large-workspace optimization are **proposal-only** in designs/002-next-phase-proposal.md; no future-phase implementation occurred.
