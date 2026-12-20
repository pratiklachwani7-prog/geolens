# Multi-group and railway engineering report

Historical2026-12-20 foundation report. The later owner real-data mission implements normal Loko client search/schedules through the existing engine; see [current real integration evidence/limits](REAL_RAILWAY_READINESS.md). This does not retroactively turn the synthetic tests below into real data or close production provenance/validity gates.

2026-12-20. **All feasible functional implementation and verification complete; group/railway source pushed and hosted CI passed.** This is a synthetic railway demonstration, not production railway readiness. [Feature tracker](MULTILAYER_MILESTONES.md), [usage](MULTILAYER_USAGE.md), [continuation](AUTONOMOUS_SESSION_STATUS.md), [verification ledger](evidence/multilayer-verification.md), [exact publication evidence](evidence/multilayer-publication.md). Final documentation checkpoint follows; its exact tip/CI is verified in the engineering response.

## 1. Baseline and authorization

Started from clean `a01a68ff2f84ff563fa1c3b1c00ba161674c854d` on main, matching the intended public GeoLens source repository. Preserved all history including ba41c5c, owner ce670ea and V23/V24 checkpoints. Latest owner multi-group/railway brief authorizes functional development while rejecting the current frontend. No comprehensive redesign, native desktop/screen/input control, public application deployment, paid resource, package/release/tag or force push.

## 2–6. Geographical capabilities and milestones

GRP-M0–M6 completed at the scoped group checkpoint: independent canonical ordered many-to-many memberships, five per-group modes and styles, shared markers, bulk/direct add versus move, rename/duplicate/order/remove/fit/hide/delete confirmation and recovery. Ungrouped places retain existing global controls. Keyed Leaflet registries preserve unrelated geometry and marker identity on edits. Limits/warnings bound expensive all-to-all/fills/aggregate edges.

Contextual group comparison includes counts, center distances and closest/farthest pair distances within a250000pair budget, midpoint of wrapped extent, path/closed-order/hull perimeter and validated spherical area. Lazy polygon-clipping intersection/union uses a regional equal-area projection with ≤300vertices total, ≤20°longitude span, |latitude|≤70°, no dateline crossing, valid simple polygons. Invalid/unsupported geometry produces a reason, not a fabricated area. Projected Boolean and spherical area estimates have distinct assumptions; no survey guarantee.

Saved groups are detached snapshots in the existing library. Merging reuses coordinate-equivalent physical records and remaps colliding IDs at different coordinates. Named workspace entries are collections including groups and train selections. Complete library and single-workspace interchange remain distinct; replacement confirmation and previous-library backup, deleted group/saved item recovery, schema validation, raw pre-extension/invalid backups and quota/error behavior are implemented. Limits and the large-backup import caveat are in the usage guide.

## 7–10. Railway source, implementation and comparisons

RAIL-M0 and RAIL-M2–M7 are completed in the documented **synthetic scope**, including local integrated verification below. RAIL-M1 remains BLOCKED. The [fresh source decision](release/MULTILAYER_RAILWAY_SOURCE.md) found no accepted current no-cost permitted production feed: TIES remains contractual/charged and DataMeet's latest observed commit is2016. No scraping/real nationwide download or paid access was performed.

Three fictional services/four canonical fictional stations exercise number collisions, case-insensitive name search, canonical ordered station queries, repeated stops, reverse direction, overnight times and missing coordinates. Explicit selection creates independent train layers, ordered paginated stop details, station keyboard selection, safe literal source labels, retry/empty/loading/cancellation and stale-reference behavior. Exact source/version/range/style references persist through existing workspaces/collections; no copied protected timetable or silent source fallback.

Runtime accuracy is **L1known fictional station markers and L2straight geographical connections**. Missing locations break lines. L3estimated network paths/L4verified service tracks are unavailable; the prior synthetic graph/Dijkstra tests are preserved independently. No live status, booking, actual track geometry or production validity claim.

Multi-train comparison includes common/different canonical scheduled station IDs, stop versus unique counts, absolute-minute duration, scheduled distance, separately labeled known L2straight-line sum and wrapped extent. Missing coordinates mark the straight sum partial. Unavailable selected references suppress common/different claims; known per-service metrics stay available. Shared track segments explicitly unavailable because common stations do not establish tracks.

## 11–12. One map and performance

Places, independent groups, Indian/country boundaries and trains share one Leaflet MapView. Railway paths use a separate pane above group fills; canonical shared train stations use one marker with textual service/occurrence identity and noncolor dash cues. Existing incremental registries are reused; fitting uses actual visible selected coordinates and wrapped longitude framing, not basemap bounds. No second engine/store/sidebar navigation system.

Representative Windows/Node26.13.0 production-preview runs include browser automation, local dataset loading and paint. These are single samples, not device/field/Core Web Vitals guarantees. Canonical evidence is Chromium; Firefox/WebKit evidence has separate folders so artifacts are not mislabeled.1000places/20groups/1020memberships and mixed1000places/20groups/3trains retain unrelated group/train geometry and geographical marker identities; guards are not promises for all maximum inputs.

| Engine | Group restore / color / hide ms | Mixed restore / train-color ms |
|---|---|---|
| Chromium160.0.8195.19 |548.6 /171.9 /384.4 |620.5 /441.5 |
| Firefox162.0 |739.3 /319.5 /419.8 |933.9 /536.5 |
| Playwright WebKit27.2 |849.3 /394.7 /468.2 |946.7 /819.5 |

Raw [Chromium group](evidence/multilayer/group-performance.json)/[mixed](evidence/multilayer/mixed-performance.json), [Firefox](evidence/multilayer/firefox/mixed-performance.json), [WebKit](evidence/multilayer/webkit/mixed-performance.json). All representative restore/edit budgets passed; no percentage improvement is inferred from these single-run differences. Screenshots were inspected for functional legibility/layout; this is not owner design approval.

Largest initial app chunk before splitting was514.70KB. Official Rolldown groups separate Leaflet/React/app, with strict side-effect ordering; lazy RailwayPanel and clipping remain separate. Final root build: app151.32KB/47.57gzip, Leaflet148.47KB/43.23gzip, React218.21KB/68.14gzip, railway10.84KB/3.69gzip, clipping27.28KB/8.69gzip, CSS42.84KB/13.17gzip. Every JSasset is below220KB; **total initial JS was not claimed to shrink**. Worker512KiB/80entry bounds and dataset exclusions are unchanged. Root/nested builds are distinct.

## 13. Verification ledger

All npm commands run in frontend; one test/browser worker, intercepted external traffic. Existing regression coverage retained. Observed meaningful RED→GREEN includes independent group membership/persistence/Boolean references, cached creation-animation regression, stale train comparison and dark-button contrast. A too-broad initial contrast fix was narrowed to secondary hover to preserve selected-mode contrast; earlier failures remain recorded.

| Check | Observed status |
|---|---|
| Group checkpoint |68Vitest+6native;39Chromium incl5new group cases;6final affected cases; hosted CI success |
| Final unit/native |82Vitest in15files +6native Node, all pass |
| Three-engine functional regression |140pass/4expected PWA skips/0failures; initial contrast failures fixed. After final railway-only backup guard,48affected group/train/migration cases pass across three engines |
| Root + nested static builds | Both pass with final source; unchanged PWA bounds and split vendor paths |
| Static Chromium/Firefox/WebKit |12pass/0skips/0failures, group/train restoration plus preserved host/header/cache/shell cases |
| Installed Windows Chrome/Edge |8pass/0skips/0failures; Chrome159.0.8154.112, Edge159.0.4402.72; automated isolated sessions, no native control |
| Python geometry |7fixtures pass; actual36features/47polygons/4645vertices, zero issues; source bytes unchanged |
| Lint/format/audit/repository hygiene | Lint/format pass; audit zero advisories; bounded Markdown/local-link/token scan and diff check recorded in final ledger |
| Hosted CI | Exact group and railway commits successful; railway run50622712947 observed82unit+6native/50Chromium regression/4static passes plus full build/geometry/audit gates |

The full functional config excludes only three pre-existing expensive responsive visual-matrix cases. The group checkpoint already reran the Chromium14width/five-destination matrix, retaining generated captures. New group390px and railway320/768/1440px dark/axe plus preserved continuous resize/text/keyboard checks run across all three engines. Four existing Firefox/WebKit PWA lifecycle skips are expected, not passing tests. Actual phones/tablets, native toolbar zoom/virtual keyboards, SOI/provider capacity and HTTPS deployment remain unverified.

Machine reports: [full functional](evidence/multilayer-browser.json), [static](evidence/multilayer-static-browser.json), [installed](evidence/multilayer-installed-browser.json). Full run precedes the final backup-only guard and new migration case; the48case affected run covers final group/railway/migration source. CI includes the new case and full default Chromium matrix. Earlier failing reports remain preserved, and historical v21/v23 evidence bytes were restored after retaining current reports/captures separately.

## 14–18. Backend, Git, CI, docs and learning

Backend remains README-only. No protected source contract/key, service-wide aggregation, account/share requirement or large graph processing justifies a server now. Browser-local references/JSON and existing React/Leaflet/Fetch suffice. Only new dependency is the already verified group checkpoint's polygon-clipping0.15.7MIT plus pinned transitives; verbatim upstream notices ship under public/licenses. Railway adds no npm dependency.

Group commit `cac7fe2a6d15f3312bf793e5b54894b3a332e142` normally pushed to existing origin/main. [Hosted run50617298418](https://github.com/pratiklachwani7-prog/geolens/actions/runs/50617298418) succeeded for that exact SHA. Railway commit **1c7b187a336aa3618ea1a0516397d52f8e012fd7** normally pushed and matched actual remote main; [exact hosted run50622712947](https://github.com/pratiklachwani7-prog/geolens/actions/runs/50622712947) completed success, verify job2m22s. Hosted logs confirm82Vitest+6native,50complete default Chromium cases including the old visual matrix/new migration case, and4static cases. Final documentation-only checkpoint follows; own hash from Git/latest exact-head Actions, verified in final response. No repeated historical authentication workaround needed. Never create a duplicate repo or alter visibility.

Updated ADR003, feature-to-code map, dependency catalog, usage/source decision, feature tracker, README, UAT context, project status/handover and engineering checkpoint. GL-LEARN-039/040 document independent layers/geometry/snapshots; **041** documents scheduled services/canonical occurrences/nullable coordinates/accuracy/provider/persistence, **042** bounded build chunks/cache verification. Graph adjacency/weighted edges/Dijkstra/A* distinctions remain in033. All owner study boxes stay unchecked; Markdown≤600lines; generated fixture screenshots are labeled and no independent reviewer is claimed.

## 19–21. Remaining gates and next checkpoint

Original tracker stays **15/16completed, M12BLOCKED**, independent of the new synthetic capabilities. Remaining external gates: permitted current railway source and version/refresh rights; SOI political acceptance; provider aggregate traffic entitlement; actual device/zoom/input/installation results; separate HTTPS/public-deployment approval. Owner frontend approval is CHANGES_REQUESTED, not established by passing automation.

Exact owner actions: supply the promised Antigravity design analysis plus scoped UX instructions; optionally provide an acceptable railway source terms/sample package described in the source decision. No GitHub login/payment/repository creation action is needed while current access works. Use the existing manual/UAT guide for actual device evidence; do not invent device availability. Next implementation checkpoint is the scoped owner-directed redesign or accepted production source adapter. No restart of completed features or repeated identical source investigation.
