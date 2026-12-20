# GL-LEARN-041 — Scheduled services, canonical stations and shared train layers

Used in the multi-group/railway mission, 2026-12-20; **not yet studied by owner**. Builds on [033 timetable/graph foundations](v2-railway.md), [039 independent groups](039-independent-groups.md) and [040 snapshots](040-group-snapshots-collections.md). Every example below is fictional. Production railway integration remains blocked.

## Model and execution

A station identifies a physical entity; a stop identifies one occurrence of that entity in a scheduled service. A loop can visit A, B, A, C. Deduplicating those stops would corrupt direction, time and journey selection. GeoLens keeps canonical station IDs/codes separate from ordered stop sequences; services have stable IDs independent of train numbers. Two synthetic services deliberately share number90001 to exercise disambiguation.

`frontend/src/features/railway/railway.ts:normalizeService` validates timezone, provenance, stations, monotonic sequences/times/distances and nullable coordinates. An absent coordinate is explicitly null/null; half-known coordinates reject. Missing location never becomes 0,0. Timetable instants are absolute minutes relative to service day0. D+1 00:10 follows D+0 23:50; `layers.ts:scheduledClock` formats the day offset. These fixtures use Asia/Kolkata; no invented realtime delay or calendar validity.

`provider.ts:loadRailwayServices` bounds provider response size/count/stops, normalizes it, races cancellation and a10second timeout, and rejects unapproved current schedules. `searchServices` matches exact numeric strings or case-insensitive partial names. Station searches use canonical IDs, returning only from/to occurrences in increasing sequence order. A reverse request requires an actual later occurrence; identical source/destination can describe a loop. At most50matches are returned with total/capped state; users refine the query. `stationChoices` rejects conflicting canonical station records across services.

`syntheticProvider.ts:createSyntheticProvider` fetches one app-owned, same-origin `public/data/railway-synthetic.json` through Fetch, validates declared synthetic provider/version and caches successful local data. It does not call IRCTC, scrape schedules, accept runtime private endpoints or download a nationwide graph. `useRailwayCatalog` guards lifecycle/abort/retry. RailwayPanel invalidates earlier searches when input or mode changes; late completion cannot restore a replaced result.

`App` adds Places/Trains to the existing New pin search context. `RailwayPanel` provides deliberate fictional-data opt-in, result selection, layer management, ordered paged stops, source/destination selects, station details, comparison and explicit failure/retry/empty states. No second map or router/store is introduced.

## Geometry and accuracy

`layers.ts:addTrainLayer/updateTrainLayer/removeTrainLayer/resolveTrain` manage independent selections. Each selected service/range owns color, visibility and accuracy. Service/range text plus stable dash patterns supplement color. `railwayMap` builds route segments and canonical shared markers; a missing intermediate station breaks the line. Shared station identity includes each service and occurrence numbers; the full ordered timetable remains accessible. Long hover labels are bounded; keyboard selection exposes details.

| Level | Meaning | Actual runtime support |
|---|---|---|
| L1 | Known station markers | Implemented with fictional canonical coordinates |
| L2 | Straight geographical connections between consecutive known stops | Implemented; explicitly never actual tracks |
| L3 | Estimated path through a railway network | No explorer support; existing bounded synthetic graph tests remain separate |
| L4 | Verified service-specific track geometry | Unavailable; requires accepted source and matching service evidence |

`trainMetrics` distinguishes scheduled cumulative-distance difference from known L2 straight-line sum. The latter is partial when coordinates are missing; it is neither actual track length nor travel distance. Duration is final arrival minus initial departure using service minutes, with arrival/departure fallbacks. Stops and unique station counts differ for loops. `compareTrains` reports common/different canonical scheduled stations, per-service metrics and minimal wrapped known-coordinate extent. If any selected reference is unavailable, shared/different claims are withheld rather than comparing a misleading subset. Shared track segments stay unavailable: common stations never prove common rails.

`MapView` reuses the keyed group layer registry, separate railway pane and incremental marker registry. Boundaries, groups, places and trains share one Leaflet map. Train style changes preserve unrelated geometry and marker DOM identity. Fit-all uses actual visible coordinates and a wrapped longitude frame, excluding the worldwide basemap. Train-only fitting uses combined known-coordinate extent, rather than combining incompatible longitude bounding frames.

## Persistence and safety

`domain/types.ts:RailwayLayer` stores **references and user style only**: layer/provider/catalog/service IDs, stop range, color, visibility and L1/L2. `domain/workspace.ts:parseRailwayLayers` validates max100layers/10000selected sequence-range stops, bounded identifiers, unique IDs, color, booleans and ranges. Unknown future schemas reject; unrecognized source/version references survive but remain unavailable. Extra imported timetable payload is not retained. No fallback silently substitutes a newer service.

Existing `geolens.workspace.v1` and `geolens.library.v1` remain the only workspace/library stores. Named collections and JSON/complete-library exports carry railway selections alongside groups and geography. The exact local catalog reconstructs service details on demand. Before first extension write the original raw workspace is backed up; invalid raw imports retain a separate backup. Browser quota denial leaves explicit session/export behavior, not a success claim. The service worker excludes datasets/config/providers/user state; offline shell support does not promise an offline timetable.

## Cost, tests and limits

Additional persistence seams: `tests/railway-collections.test.ts` retains exact unavailable references/styles through named collection interchange and rejects imported L4 claims. `tests/e2e/railway-migration.spec.ts` proves the original raw backup is created even before any group exists and remains unchanged after reload. Both exercise externally observable behavior rather than a second storage implementation.

Let S be total normalized stops, T services, U canonical stations, K selected occurrences and L selected layers. Number/name matching is linear in bounded train text. Ordered station search counts earlier source occurrences while scanning each service; it never materializes every pair. Matching is O(S+R), R≤50retained results; station-choice validation/sorting adds O(U log U) plus input traversal. Normalization includes sorting/validation of bounded input. Map construction is O(K) plus service/station lookup work per layer; occurrence arrays append in place internally rather than repeatedly copying a loop's prior occurrences. Derived marker/route memory is O(K). Train comparison uses sets over selected stops plus sorting station IDs, O(K log K) worst case and O(K) memory; station counts are canonical, not fuzzy text matches. Current bounds are defensive guards, not measured universal capacities.

Actual tests: `tests/railway-explorer.test.ts` covers ordered loops/reverse/name/number search, nullable coordinates, gaps, malformed persistence, stale comparison, reference roundtrip, disallowed current/historical data, provider errors/cancellation and result caps. Existing `railway.test.ts` and `railway-graph.test.ts` retain17foundation cases. `tests/e2e/multilayer-railway.spec.ts` executes real number/name/station controls, independent trains/groups, shared keyboard markers, persistence, unavailable refs, untrusted text, failure/retry/late responses, dark320/768/1440px axe checks and a1000point/20group/3train workload. Static root/nested tests verify production assets and restore in three engines plus installed Chrome/Edge. Test traffic outside loopback is intercepted. See [engineering evidence](../MULTILAYER_READINESS.md) for observed counts; tests do not certify real data or owner device acceptance.

No additional npm package/provider was installed for railway functionality. React, Leaflet, Fetch, AbortController, Maps/Sets and the existing group/domain/library seams suffice. Discoveries came from the existing source audit and bounded primary-source review. Dataset provenance is separate from MIT software licensing; a visible website, old repository or paid contractual feed is not a current no-cost redistribution entitlement. [Source decision](../release/MULTILAYER_RAILWAY_SOURCE.md).

Official resources: [Leaflet panes](https://leafletjs.com/reference.html#map-pane), [AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController), [Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API), [IRCTC TIES policy](https://contents.irctc.co.in/en/TIES_Policy.pdf), [DataMeet railway repository](https://github.com/datameet/railways). Existing graph adjacency/weighted edges/Dijkstra tradeoffs and why A* is not implemented are in033; do not invent a new A* module or call a shortest graph path a scheduled train.

Interview prompts: Why is station ID insufficient as a stop key? How do day offsets prevent negative overnight durations? Why withhold comparisons when one source version is unavailable? Why are shared stops insufficient to establish shared tracks? When would a protected provider require a backend?

Exercises:

- [ ] Trace90001 search through provider, selected range, map registry and collection export.
- [ ] Explain the A→B→A loop and verify both legal ordered station selections.
- [ ] Insert a null-coordinate intermediate fixture and prove no line bridges it.
- [ ] Export a collection, change its catalog version, import it and explain preserved unavailable references.
- [ ] Explain source rights, freshness, L1–L4 and the separate owner/public-release gates.
