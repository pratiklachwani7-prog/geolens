GL-LEARN-060: [Random action tests, default colors and map framing](docs/learning/060-model-tests-and-framing.md) - implementation notes; owner study pending.

GL-LEARN-059: [Exporting a live map and sharing it without a server](docs/learning/059-map-export-and-private-links.md) - implementation notes; owner study pending.
GL-LEARN-058: [Ranking and disambiguating search results](docs/learning/058-search-disambiguation.md) - implementation notes; owner study pending.

GL-LEARN-057: [Contextual grouping and draft colors](docs/learning/057-grouping-draft-state.md) - implementation notes; owner study pending.

GL-LEARN-056: [CI evidence provenance](docs/learning/056-ci-evidence-provenance.md) - implementation notes; owner study pending.

GL-LEARN-055: [Live entity choices and deletion](docs/learning/055-live-entity-choices.md). Owner study remains unchecked.

GL-LEARN-054: [Theme and feedback lifecycle](docs/learning/054-theme-and-feedback-lifecycle.md). Owner study remains unchecked.

GL-LEARN-053: [CI recovery and browser contracts](docs/learning/053-ci-recovery-and-browser-contracts.md). Owner study remains unchecked.

GL-LEARN-052: [Independent railway styles](docs/learning/052-independent-railway-styles.md). Owner study remains unchecked.

GL-LEARN-051: [Station autocomplete, resolution and preview lifecycle](docs/learning/051-station-autocomplete-and-resolution.md). Owner study remains unchecked.

GL-LEARN-050: [Persisted marker styles and shared colors](docs/learning/050-persisted-marker-styles.md). Owner study remains unchecked.

GL-LEARN-049: [Independent focus and map input](docs/learning/049-focus-and-map-input.md). Owner study remains unchecked.

# GeoLens learning handbook

Master continuation adds [GL-LEARN-048 consumer state boundaries, visible/atomic grouping, scoped measurement composition, center-preserving map resize and virtual-clock evidence](docs/learning/048-consumer-interaction-state.md). Links explain actual code, why it exists and interview questions; owner study boxes remain unchecked. Autocomplete, advanced styles, export and sharing are upcoming scope, not completed learning/implementation claims.

V2.10 preserves the appreciated visual direction while refining interactions. GL-LEARN-047 now links actual optional-renderer, station-symbol, pointer/viewport, ordered timetable and shared library-controller code. [Current audit/knowledge decisions](docs/design/v210/AUDIT_AND_TARGETS.md) distinguish partially verified behavior from pending deterministic colors, successful-add reset, primary Measure and coordinated themes. All owner study checkboxes remain unchecked.

V2.9adds [GL-LEARN-047 cartography, zoom-dependent rendering, collision budgets, pointer interactions and usability engineering](docs/learning/047-cartographic-experience-engineering.md). Research/audit concepts are distinguished from upcoming implementation; no owner study checkbox is completed. The prior knowledge-based candidate was rejected, so pattern compliance/green tests are not treated as owner usability evidence.

Comprehensive redesign adds [GL-LEARN-046 research traceability, context-sensitive product design, prototype critique and responsive composition](docs/learning/046-research-driven-product-design.md). Used in actual design and implementation: session drafts, task scroll memory, map/pane resizing, dark native controls, library organization and fixture-clock debugging. Not owner-studied; preserve all prior IDs and unchecked study boxes.

Targeted usability corrections add [GL-LEARN-045 CSS cascade, component variants, information architecture, responsive sizing and actual browser visual evidence](docs/learning/045-usability-cascade-layout.md). Connected to the implemented search/workspace/group changes and deterministic regressions. Used, not owner-studied; all prior IDs and checkboxes preserved.

Real railway continuation adds [GL-LEARN-044 real API contracts, canonical enquiry, content-version references, throttling/cancellation and source evidence](docs/learning/044-real-railway-provider.md). Actual adapter/UI/model/test paths and limits are documented; no new package/backend or owner study completion. Preserve001–043and all checkboxes.

V2.6 preparation adds [GL-LEARN-043 UX architecture, task journeys, discoverability and design-to-code boundaries](docs/learning/043-ux-architecture-preparation.md). Used for documentation/inventory only; no new frontend design implemented or approved. Antigravity research is awaited. Existing001–042and all owner study checkboxes remain unchanged.

Railway continuation adds [GL-LEARN-041 scheduled services/canonical station occurrences/shared synthetic layers](docs/learning/041-synthetic-railway-explorer.md) and [GL-LEARN-042 bounded build chunks/cache verification](docs/learning/042-bounded-build-chunks.md). Used, not owner-studied. Exact provider/search/geometry/persistence functions, tests, complexity, limitations, official resources, interview prompts and exercises are in those modules. Preserve all prior IDs and unchecked study status.

Multi-group mission adds [GL-LEARN-039 independent layers, many-to-many membership and bounded comparisons](docs/learning/039-independent-groups.md) and [GL-LEARN-040 saved snapshots/collections](docs/learning/040-group-snapshots-collections.md). Used, not owner-studied; preserve001–038and all checkboxes. Railway continuation learning follows actual implementation, not proposed references.

V2.4 adds [GL-LEARN-038 owner acceptance, local-network/zoom evidence and defect triage](docs/learning/038-owner-acceptance.md). Used for preparation, not yet studied by owner. Existing001–037and all study checkboxes remain unchanged.

## V2/V2.2 learning continuation

V2.3 adds [GL-LEARN-035 static serving/cache/rollback,036 bounded geometry/authority and037 release/provider/publication gates](docs/learning/035-release-verification.md). All are used, not yet studied; owner checkboxes remain unchecked.

All topics below are **used, not yet studied by owner**. Stable prior IDs001–027 are preserved.

| ID | Concept and actual module | Study/action evidence |
|---|---|---|
| GL-LEARN-028 | [Boundary source, geometry and layers](docs/learning/028-boundary-data.md) | Pinned36region data, independent layers/fit/hide/reload |
| GL-LEARN-029 | [Advanced spherical geometry](docs/learning/v2-spatial.md) |12independent reference/edge cases; radius/measurement browser journey |
| GL-LEARN-030 | [Local collections, groups and interchange](docs/learning/v2-workspaces.md) | Versioned backup/recovery, actual uploads/downloads, async race/storage denial |
| GL-LEARN-031 | [Adaptive explorer, tokens and input](docs/learning/031-responsive-explorer.md) | Hash navigation, sheets, drag/keyboard, fonts, motion, sampled labels |
| GL-LEARN-032 | [Browser evidence and limits](docs/learning/032-browser-verification.md) | Engine projects, responsive/axe matrix, physical-device distinctions |
| GL-LEARN-033 | [Railway schedule/graph foundations](docs/learning/v2-railway.md) |17synthetic tests; real data/provenance remains blocked |
| GL-LEARN-034 | [PWA and service workers](docs/learning/v21-pwa.md) |7worker tests; warmed Chromium offline-shell/cache-exclusion journey |

## GL-LEARN-027 — Map performance and stable identity

Used, not yet studied. [Measured map performance](docs/learning/027-map-performance.md): incremental Leaflet marker identity, keyboard activation/focus, effect separation, paged lists, lazy disclosure tables and honest before/after long-task measurement. Actual code and RED→GREEN browser seams are linked in the module.

Current V2 paths are repository-root relative; application/package/config/tests/assets/scripts now live in `frontend/`. Run npm snippets from that directory. Dated V1 evidence retains the original revision/path meaning. The storage key and V1 schema were not changed by this structural migration.

## GL-LEARN-026 — V2 repository architecture

Used during the approved frontend isolation migration, not yet studied by owner. [Dedicated module](docs/learning/026-repository-architecture.md) covers frontend/backend and client/server execution, static SPAs, monorepo fundamentals, modular/feature organization, package/lock/node_modules, build/env/output, TypeScript resolution/relative imports/aliases, API/CORS, local versus remote persistence, future PostgreSQL/PostGIS and CI cwd/cache configuration. It includes actual before/after files, examples, tradeoffs, tests, official resources, interview prompts and exercises. New concepts are implemented only where explicitly labeled; backend/DB remain reserved/planned.

Status of every entry below: **used in the project, not yet studied by the owner**. Work through [the study guide](docs/learning/STUDY_GUIDE.md), run `npm ci`, and use the exact versions/licenses in [DEPENDENCY_CATALOG](docs/DEPENDENCY_CATALOG.md). Original algorithms are local TypeScript, not hidden behind Turf. Git history supplies the relevant implementation revision; do not memorize an invented commit.

Each entry gives a mechanism, GeoLens execution flow, actual source/test references, an interview prompt and a practical exercise. Prerequisites build progressively: JavaScript functions → arrays/objects → TypeScript → browser events → React → spatial algorithms → integration/CI. Mark study completion only after personally explaining and reproducing the feature.

## GL-LEARN-001 — GIS, coordinates and reference systems

Priority: High · Difficulty: Beginner · Introduced: M1/M5.

GIS connects descriptive information to positions on Earth. Latitude measures north/south angle (−90…90); longitude measures east/west (−180…180). WGS84 is the geographic reference used by stored points; EPSG:4326 identifies a geographic CRS, while EPSG:3857 identifies the Web Mercator projection used by the map. A coordinate is not a pixel: a projection plus viewport converts between them. Degrees are not uniform meters, especially longitude near poles.

GeoLens stores `{lat, lon}` in `frontend/src/domain/types.ts` (`Point`, `Place`). `CoordinatesForm` → `validateCoordinates` in `frontend/src/domain/spatial.ts` → `App.addCustom` → workspace → map. Leaflet transforms the degrees to screen coordinates; we never store screen pixels as locations. Ranges and decimal syntax are validated; empty strings and exponent notation are rejected. Poles can be stored/calculated but Web Mercator clips their visual positions near ±85.05°.

Package/provider: no coordinate package; Leaflet handles projection. See [Leaflet CRS](https://leafletjs.com/reference-1.9.4.html#crs). Tests: `frontend/tests/geometry.spec.mjs`, browser custom-point cases. Prerequisite: numbers/functions. Interview: why does a longitude degree represent different distances at different latitudes? Exercise: add 0°,0°, then 90°,0°, and explain the map projection limitation.

- [ ] Explain CRS vs coordinates; reproduce validation; explain without AI.

## GL-LEARN-002 — Tile pyramids, zoom, basemaps and styles

Priority: High · Difficulty: Intermediate · Introduced: M3.

Interactive maps request a small set of square tiles for the visible viewport. XYZ tile coordinates identify horizontal/vertical index and zoom. Each higher zoom divides the world into more tiles; panning changes visible indices, not the stored locations. Raster tiles contain pixels with baked-in labels/style. Vector tiles contain geometry styled by a renderer and often use WebGL/GPU processing. Leaflet's raster/SVG/Canvas path meets this phase without introducing a vector service or WebGL pipeline.

In `frontend/src/map/MapView.tsx`, `L.tileLayer` uses the runtime XYZ URL, waits for user navigation, and reports loading/error/load events. The renderer, OSM basemap data, standard cartographic style and tile server are distinct responsibilities. Grid theme instead draws local Natural Earth geography without external tiles. No offline prefetch or forced automated panning.

Leaflet 1.9.4 was selected over MapLibre for this lightweight raster workspace after official documentation/release research. Install through `npm ci`. Test fixtures intercept tile URLs in `frontend/tests/e2e/*`; these verify integration/error handling, not public tile uptime. Resources: [tile policy](https://operations.osmfoundation.org/policies/tiles/), [tileLayer](https://leafletjs.com/reference-1.9.4.html#tilelayer). Interview: why doesn't an open-source renderer imply a free unlimited basemap? Exercise: switch to grid, disable network, and identify which features still work.

- [ ] Explain XYZ/zoom and raster vs vector; inspect layer events; reproduce grid mode.

## GL-LEARN-003 — Viewport, camera, bounds and map lifecycle

Priority: High · Difficulty: Intermediate · Introduced: M3/M9.

The camera is the center plus zoom; bounds describe an enclosing region. Fit-bounds chooses a camera that contains all points with padding for overlays. Reset returns to India; focus deliberately zooms to one point. `MapView` creates a single `L.Map` after its DOM container exists, observes container resizing, and removes listeners/layers/map on unmount. `moveend` writes normalized camera state back to React. A restored camera is respected until a user asks to fit/reset/focus.

`longitudeFrame` prevents a naive −179…179 box spanning almost the entire world. Map drawing shifts longitudes by a whole world copy near the current center. Controls and caption space affect fit padding. `ResizeObserver` invalidates dimensions without fabricating a new camera.

Package: Leaflet plus native ResizeObserver; actual file `frontend/src/map/MapView.tsx`. Tests: `frontend/tests/e2e/resilience.spec.ts` dateline/focus/initialization cases. Source reading: follow `MapRequest` from `App.askMap` into the map effect. Resource: [Leaflet map methods](https://leafletjs.com/reference-1.9.4.html#map). Interview: why must a DOM library have explicit effect cleanup in React? Exercise: focus Fiji, reload, and inspect persisted camera rather than assuming fit always runs.

- [ ] Trace request → camera → storage; reproduce dateline fit and resize.

## GL-LEARN-004 — React components, props, state and events

Priority: High · Difficulty: Beginner–Intermediate · Introduced: M2/M5.

React renders functions from props/state and updates the DOM when that state changes. Props flow down; callbacks carry user intent up. GeoLens keeps the authoritative workspace in `App` with `useReducer`; form text stays local to each form. A selected ID, not a copied selected-place object, keeps marker/list selection consistent. Conditional rendering handles search/coordinates and error/empty states. Keys preserve stable place identity while arrays reorder.

Read `frontend/src/App.tsx`, `frontend/src/ui/SearchPanel.tsx`, `frontend/src/ui/CoordinatesForm.tsx`, and `frontend/src/ui/PlaceCard.tsx`. An Add button calls the parent, the reducer returns a new workspace, React updates cards and MapView updates markers. `memo` plus stable callbacks prevents rebuilding every card when unrelated map settings change. This is an optimization, not a substitute for immutable state.

Packages: `react`, `react-dom` from npm, discovered via the proposed stack and official research; selected over manual DOM for explicit state/UI composition. Installed using `npm ci`; versions in catalog. Tests: both browser suites verify real interactions. Resource: [React Learn](https://react.dev/learn). Interview: why are array-index keys wrong for reordered locations? Exercise: remove `memo` temporarily in a scratch branch and compare large-list profiling, preserving behavior.

- [ ] Explain props vs state; follow add/remove/select; reproduce a small ordered list.

## GL-LEARN-005 — Hooks, effects, references and derived state

Priority: High · Difficulty: Intermediate · Introduced: M3/M4/M9.

`useState` stores local UI values, `useReducer` applies domain transitions, `useEffect` synchronizes with external systems, `useRef` stores mutable handles without triggering render, and `useMemo` caches derived calculations by dependency identity. `useCallback` preserves handler identity for memoized cards. Effects run after a commit and must clean up observers, abort controllers, timers and map instances.

`MapView.current` bridges imperative event listeners to the latest props. Rendering and marker effects are separated so a connection-mode change does not recreate every marker. `SpatialInfo` derives legs and pairwise comparisons from places; storing another total in state would risk drift. `SearchPanel` references the current abort controller/version to reject stale work.

Package: React, imported by the actual modules above; `eslint-plugin-react-hooks` checks rules/dependencies in `frontend/eslint.config.js`. Tests: persistence/reload, stale search and performance browser cases. Resource: [synchronizing effects](https://react.dev/learn/synchronizing-with-effects). Prerequisite: closures and object identity. Interview: what stale-closure bug would a permanently captured `onDrop` handler cause? Exercise: draw the distinction between render-derived data and effects that communicate with Leaflet/storage.

- [ ] Explain dependencies and cleanup; trace a callback closure; reproduce derived totals.

## GL-LEARN-006 — TypeScript contracts and runtime validation

Priority: High · Difficulty: Intermediate · Introduced: M2.

TypeScript checks declared shapes before execution; it does not make network JSON trustworthy. `Point`, `Place`, `Settings` and `Workspace` in `frontend/src/domain/types.ts` express the application's contracts. Discriminated action unions let `transition` choose behavior by `type`; generics let `sortPoints` retain extra place fields. Type-only imports disappear at runtime.

Unknown JSON must first be narrowed using record/type/range checks. `normalizePhoton` validates geometry/names; `restoreWorkspace` checks version, IDs, selected reference, coordinates, booleans, color syntax, camera and size, then reconstructs known fields. A cast alone would bypass these protections.

Packages: `typescript`, React/Leaflet/GeoJSON/Node type packages, discovered from official docs and npm metadata. Selected instead of untyped JavaScript for maintainability; Vite transpilation still requires separate `tsc --noEmit` checking. Tests: `frontend/tests/search.spec.mjs`, `frontend/tests/workspace.spec.mjs`. Resource: [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/intro.html). Interview: why does `JSON.parse(raw) as Workspace` not validate a workspace? Exercise: tamper with a saved `lineColor` to `url(evil)` in a synthetic fixture and explain recovery.

- [ ] Explain compile-time vs runtime safety; inspect narrowing; reproduce a discriminated union.

## GL-LEARN-007 — Geocoding, OSM data and disambiguation

Priority: High · Difficulty: Intermediate · Introduced: M4.

Geocoding converts a descriptive query into candidate locations. Reverse geocoding does the opposite; GeoLens does not use it. OSM models nodes, ways and relations, and tags describe places/POIs/administrative entities. Photon indexes this data and returns point candidates; a point is not a country's boundary and coverage is not universal.

`createGeocoder` → HTTP → `normalizePhoton` → candidate buttons → explicit confirmation → `App.add` → reducer/map. IDs include OSM type and ID to distinguish object namespaces. Administrative fields help distinguish identically named cities. Never auto-select the first candidate. Custom coordinates bypass search entirely.

Provider: Photon komoot demo, not an installed npm package, selected after evaluating Nominatim policy and alternatives. No key or billable service; endpoint in `frontend/public/config.json`. Runtime source `frontend/src/providers/photon.ts`; UI `SearchPanel`; tests `frontend/tests/search.spec.mjs` and ambiguity browser case. Official resource: [Photon](https://github.com/komoot/photon). Interview: why can two results both correctly be named Ahmedabad? Exercise: use the synthetic Springfield fixture and explain the state information before choosing.

- [ ] Distinguish geocoding/reverse/routing; normalize a fixture; explain provider coverage.

## GL-LEARN-008 — Fetch, async cancellation, stale results and failure states

Priority: High · Difficulty: Intermediate · Introduced: M4.

Async requests can finish out of order. Aborting saves work, but a request version is also needed to reject results that race cancellation or ignore a signal. `SearchPanel.invalidate` increments a version and aborts the old controller whenever text changes, work is skipped or the panel unmounts. Submit captures that version; only matching results/errors may update the UI. `finally` also checks the version so an old request cannot clear a newer loading state.

`createGeocoder` combines user cancellation and a 12-second timeout with `AbortSignal.any`, omits credentials, checks HTTP status, bounds response text and validates JSON. Empty, malformed, 429 and other failed responses have distinct behavior; none become fabricated places.

Package: native Fetch/AbortController, React UI; no Axios dependency needed. Files: `frontend/src/providers/photon.ts`, `frontend/src/ui/SearchPanel.tsx`. Tests: provider fixture and stale-response browser case. Resource: [AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController). Interview: why is abort alone insufficient protection against stale responses? Exercise: delay the first fixture response and change the query before it completes.

- [ ] Trace request version checks; reproduce cancellation/error/empty states independently.

## GL-LEARN-009 — Throttling, caching and compliant bulk entry

Priority: High · Difficulty: Intermediate · Introduced: M4/M5.

Debouncing waits for typing to pause; throttling limits request frequency. Neither automatically grants permission to query a public provider. GeoLens uses explicit submission, a 1.2-second minimum spacing for uncached requests and a 100-query session-memory cache. There is no autocomplete or automatic retry. The cache avoids repeated network queries and clones results to protect cached objects from caller mutation.

Pasted input is only a local queue: `parseBulk` splits newlines by default, optionally simple commas, and never queries by itself. The user initiates each Search next, confirms a candidate or skips. A city/address comma cannot be inferred reliably, so splitting is an explicit choice. Review progress counts reviewed items, not guaranteed successful additions.

Files: `workspace.parseBulk`, `photon.createGeocoder`, `SearchPanel`. Tests verify no automatic calls, cache hits, throttle rejection and ambiguity. Provider policy links in [DATA_PROVIDERS](docs/DATA_PROVIDERS.md). Interview: why can't a client throttle enforce aggregate usage across a popular website? Exercise: explain why large public deployment requires an operator/provider decision even if every tab is throttled.

- [ ] Compare debounce/throttle/cache; reproduce a manual queue; explain aggregate limits.

## GL-LEARN-010 — GeoJSON and boundary data

Priority: High · Difficulty: Intermediate · Introduced: M8.

GeoJSON describes geometries, Features with properties and FeatureCollections. Position arrays use **longitude first**, unlike Leaflet's common `[latitude, longitude]` calls. A Polygon includes rings; holes differ from exterior rings; a MultiPolygon holds separate polygon parts. Country outlines can therefore include islands and holes rather than a single bounding rectangle.

`frontend/scripts/update-boundaries.py` downloads one pinned Natural Earth revision, keeps geometry, reduces descriptive properties and records source/output hashes. `selectBoundaries` matches country codes, collects multiple features, and reports unsupported states instead of inventing center-point circles. `MapView` gives the collection to `L.geoJSON` on an independent toggle. Grid theme uses the same coarse dataset for context.

Dataset: Natural Earth public domain; types: `@types/geojson`; renderer: Leaflet. Tests: `frontend/tests/boundaries.test.ts`, browser boundary toggle. Resources: [RFC 7946](https://datatracker.ietf.org/doc/html/rfc7946), [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/). Edge cases: disputed sovereignty, omitted territories, generalized coastlines, unsupported states, dateline splits. Interview: why is a search point not a true boundary? Exercise: inspect one MultiPolygon and its rings without changing upstream geometry.

- [ ] Explain GeoJSON coordinate order/rings; trace boundary matching; explain licensing and accuracy.

## GL-LEARN-011 — Haversine distance and floating-point safety

Priority: High · Difficulty: Intermediate · Introduced: M7.

Haversine computes the central angle between two latitude/longitude positions on a sphere. GeoLens uses mean Earth radius 6371.0088 km: `h = sin²(Δφ/2) + cos φ1 cos φ2 sin²(Δλ/2)` then `2R asin(sqrt(h))`. Degree inputs are converted to radians. Clamping `h` to [0,1] prevents roundoff near antipodes from producing an invalid square root/arcsine.

`distanceKm` in `frontend/src/domain/spatial.ts` feeds consecutive legs, total path, shape/hull perimeter and bounded pairwise tables in `SpatialInfo`. Distances are geographical shortest great-circle approximations, never driving/walking/rail distances. They ignore elevation and ellipsoidal flattening; spherical error can be about 0.5% relative to ellipsoidal calculations ([GeoPy distance discussion](https://geopy.readthedocs.io/en/stable/#calculating-distance)). GeoPy is a reference, **not** an installed dependency.

Tests: London–Paris independent reference, equatorial arc and dateline cases. Prerequisite: trigonometry and radians. Interview: why use Haversine rather than Euclidean differences in degrees? Exercise: calculate one equatorial degree independently, then compare with a high-latitude longitude degree.

- [ ] Derive the formula at a high level; inspect clamp; explain approximation/error.

## GL-LEARN-012 — Bearings and geodesic arc rendering

Priority: Medium · Difficulty: Intermediate · Introduced: M7.

Initial bearing is the direction clockwise from true north when starting a shortest spherical arc. It is not a constant heading along a great circle. `bearing` uses `atan2` of spherical components and normalizes to [0,360). Coincident and antipodal points have no unique bearing and return null, displayed as Undefined.

`geodesicLine` uses spherical interpolation between endpoints, sampling no more than about three angular degrees per segment, then keeps adjacent longitudes continuous. This makes map lines broadly consistent with spherical distance rather than stretching across the dateline. Exact antipodal interpolation is ambiguous: the current visual fallback interpolates coordinates and is not a unique geodesic solution. Polygon fill remains planar while outline arcs are sampled.

Package: local TypeScript math; renderer consumes `[lat, lon]` samples. Files: `frontend/src/domain/spatial.ts`, `MapView`, `SpatialInfo`. Tests: `frontend/tests/geometry.spec.mjs`, `frontend/tests/connections.spec.mjs`. Prerequisites: Haversine, atan2, coordinate wrapping. Interview: why can a shortest path look curved on a flat map? Exercise: connect high-latitude cities and explain the initial bearing versus the changing heading.

- [ ] Explain atan2/null bearing; trace sampled arcs; describe antipodal limits honestly.

## GL-LEARN-013 — Longitude wrapping and circular ordering

Priority: High · Difficulty: Intermediate · Introduced: M6/M7.

Longitude lies on a circle; numeric min/max alone gives misleading bounds near ±180°. `longitudeFrame` normalizes to [0,360), sorts unique longitudes, finds the largest empty gap, and cuts the circle there. The remaining smallest span gives a consistent local west/east order and compact fit/hull coordinates. `wrapLongitude` returns a canonical [−180,180) value for storage.

The largest-gap search is O(n log n) from sorting; unwrapping any longitude in the resulting frame is O(1). Compass north/south sorts use latitude. Original order uses immutable sequence numbers; custom order uses the user's array. On an entire globe there is no unique absolute west-most place; equal largest gaps have a deterministic cut but interpretation remains local. Hull/fill across >180° or near poles is restricted.

Files: `spatial.longitudeFrame`, `sortPoints`, `MapView` fit/world offset; tests Fiji179/Samoa−171 and real marker fit. Resource: [GeoJSON antimeridian guidance](https://datatracker.ietf.org/doc/html/rfc7946#section-3.1.9). Interview: how do you find the minimal interval on a circle? Exercise: manually compute the largest gaps for 179°, −171°, and 170°.

- [ ] Reproduce largest-gap framing; explain local sorting limitations.

## GL-LEARN-014 — Ordered paths, polygons and degeneracy

Priority: High · Difficulty: Intermediate · Introduced: M6.

An open path with n places has up to n−1 consecutive edges. A closed outline adds the final-to-first edge; it is not all-to-all. Valid polygon fill needs at least three unique non-collinear points. User order can cause crossings: the UI explains the outline and suppresses ambiguous fill rather than treating it as a legal polygon area.

`visualization` generates edges and diagnostics. Cross products test orientation; segment intersection checks non-adjacent edges including touching/overlap. Collinear/duplicate cases, polar/global span and >300-point diagnostics disable fill appropriately. Above 300 points the O(n²) crossing check is intentionally skipped; the outline remains available. Polygon winding/area are not analytic features in this phase. No numeric area is fabricated.

Files: `frontend/src/domain/spatial.ts` (`cross`, `intersects`, `visualization`); tests `frontend/tests/connections.spec.mjs`. Alternatives: Turf/robust GIS engines would be justified for Phase 2 spherical topology, not required for this restricted visual module. Interview: why does changing input order change a polygon but not its hull? Exercise: order a square's corners as a bow tie, observe fill suppression and fix the order.

- [ ] Explain open vs closed topology; reproduce degeneracy/crossing handling.

## GL-LEARN-015 — Convex hull and monotone-chain algorithm

Priority: High · Difficulty: Intermediate–Advanced · Introduced: M6.

A convex hull is the smallest convex envelope around a point set in the chosen plane, like stretching a rubber band around pins. Interior points do not change it. GeoLens first unwraps longitudes and deduplicates positions, sorts by longitude then latitude, then builds lower and upper chains. While the latest turn is non-left/collinear, it removes the middle point. Each point enters/leaves a chain at most once: O(n log n) total time, O(n) space.

`hull` returns one/two points gracefully and excludes collinear interior points. `visualization(...,'hull')` closes a valid envelope; MapView draws it and SpatialInfo totals its perimeter. This is a local lon/lat-plane hull, not a spherical world envelope. >180°/polar data disables fill and warns.

Package: original TypeScript, selected instead of full Turf to keep a small testable interface. Files/tests: `spatial.hull`, `frontend/tests/connections.spec.mjs`, performance harness. Resource: [monotone chain explanation](https://en.wikibooks.org/wiki/Algorithm_Implementation/Geometry/Convex_hull/Monotone_chain). Interview: why doesn't the while loop make this O(n²) after sorting? Exercise: trace the two stacks for four corners and one center point.

- [ ] Trace both chains; explain amortized cost; reproduce collinear and interior-point cases.

## GL-LEARN-016 — Arrays, Sets, Maps, identity and immutable transitions

Priority: High · Difficulty: Beginner–Intermediate · Introduced: M5/M6.

Arrays represent user order. IDs represent identity independently of display names/indices. `transition` returns new arrays/objects for add/remove/move/edit, so React and memoization can trust identity changes. Sequence numbers preserve original input order through compass sorting and custom movement. Sets deduplicate longitude values/IDs; Maps deduplicate hull coordinates and hold query-cache entries.

`isDuplicate` checks provider ID or nearly equal coordinates, including +180°/−180° and coincident poles. A custom edit cannot move onto another point or edit a provider-defined place. Removing the selected place chooses an existing remaining ID. Persistence checks selected IDs actually exist. UI disabling is convenience; coordinate/name validation also lives in the reducer.

Files: `frontend/src/domain/workspace.ts`, `frontend/src/domain/spatial.ts`, `PlaceCard`. Tests: `frontend/tests/workspace.spec.mjs`. Prerequisite: object references and array operations. Interview: why is `splice` on existing state dangerous? Why include OSM object type in an ID? Exercise: reorder three places, restore original order, and show sequence numbers did not change.

- [ ] Explain identity vs order; trace immutable transitions; reproduce duplicate dateline regression.

## GL-LEARN-017 — Quadratic growth and measured safeguards

Priority: High · Difficulty: Intermediate · Introduced: M6/M7/M10.

All-to-all edges grow as n(n−1)/2: 50 points create 1,225 edges; 1,000 would create 499,500. GeoLens refuses all-to-all rendering and pairwise tables above 50, with a visible explanation. It still permits the points, path and hull. A 300-point bound prevents quadratic polygon intersection diagnostics from freezing larger workspaces. There is no arbitrary five/ten-place product limit.

`frontend/scripts/performance.mjs` measures local algorithms over repeated runs and reports median/max plus environment. `frontend/tests/e2e/performance.spec.ts` measures real 1,000-marker/label rendering and mode updates with network blocked. DOM cards, labels and React updates cost more than pure hull math, so algorithm speed alone does not prove UI responsiveness. Marker effects were separated from connection effects; cards are memoized. Large labeled workspaces still take seconds; the UI reports this limitation.

Files/evidence: `spatial.MAX_PAIR_POINTS`, `MapView`, `PlaceCard`, `docs/evidence/*performance.json`. Interview: why does a fast O(n log n) hull not make the whole app fast? Exercise: compute edge counts for 100 and 500, then compare DOM and algorithm measurements. Spatial indexing is deferred until justified.

- [ ] Explain time/space complexity; reproduce measurements; distinguish tested capacity from a guarantee.

## GL-LEARN-018 — LocalStorage, schemas and navigation durability

Priority: High · Difficulty: Intermediate · Introduced: M9.

localStorage is synchronous string storage scoped to an origin. It survives reload but can be disabled, cleared, quota-limited or edited by extensions/users; it is not a database or encryption. GeoLens serializes a version-1 workspace containing points/order/selected ID/settings/camera. `restoreWorkspace` validates all fields and reconstructs known properties, recovering defaults with an explicit warning for malformed/incompatible/oversized data. The current safe snapshot budget is 8 MB of JSON characters; browser quotas may be lower.

An observed bug showed why durability timing matters: a 200 ms debounce left a new point unsaved during immediate reload. The minimized browser test inspected empty storage immediately after Add; removing the delay fixed it. Current committed state saves immediately. Storage failures preserve in-memory work and warn the user.

Files: `App.readLocal`/save effect, `workspace.restoreWorkspace`; tests native corruption and real immediate-navigation regression. Resource: [MDN localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage). Interview: what would a schema migration need to preserve? Exercise: corrupt a synthetic version and explain fallback without claiming cloud backup exists.

- [ ] Explain synchronous durability, quotas and validation; reproduce the regression test.

## GL-LEARN-019 — Modular design, interfaces and future infrastructure

Priority: High · Difficulty: Intermediate · Introduced: M1.

Separate interfaces make complex behavior testable without a full map. Spatial functions accept points and return geometry/results; the workspace reducer accepts state/action and returns state; the provider accepts a query/signal and supports injected fetch/time; MapView owns the imperative renderer. This is dependency inversion at the actual external service seam, not a speculative microservice framework.

UI → domain/provider → renderer/storage flows are documented in the development plan. Real fixtures and network responses are two adapters behind the provider interface. A lightweight React error boundary catches render crashes; map/provider-specific failures preserve independent controls. Database/auth/cloud/railway graph requirements are future designs, not hidden current dependencies. PostGIS would become useful for persistent server-side spatial queries, not merely because the application displays coordinates.

Files: `frontend/src/domain/*`, `frontend/src/providers/photon.ts`, `frontend/src/map/MapView.tsx`, `frontend/src/main.tsx`; ADR 001 explains alternatives/tradeoffs. Interview: why don't we need Express/PostGIS for this phase? Exercise: sketch a second geocoder adapter without leaking provider-specific raw fields into the UI, then explain what a runtime config change can and cannot do.

- [ ] Trace module contracts; explain frontend-only choice; separate roadmap from implementation.

## GL-LEARN-020 — Testing, TDD, fixtures and regression evidence

Priority: High · Difficulty: Intermediate · Introduced: M2/M10.

Tests should observe behavior at agreed interfaces. Unit tests exercise pure geography; provider tests inject documented GeoJSON fixtures/fetch/time; real browser tests click the UI, use Leaflet and intercept external networks. This avoids service quota use, flaky internet and fabricated success. Native Node tests were used while npm installed; Vitest handles the additional TypeScript/dataset tests. Playwright drives Chromium; axe finds certain accessibility violations, not every usability issue.

RED→GREEN evidence is in `docs/evidence/TDD_LOG.md`. Initial missing-module failures establish absent features; explicit distance/persistence/dateline regressions provide sharper behavioral evidence. Source/style scaffolding is not claimed to be test-driven. The immediate-reload bug and footer contrast violation were observed before fixes. No coverage percentage is claimed because coverage instrumentation is not configured.

Packages: `vitest`, `@playwright/test`, `@axe-core/playwright`, Node test/assert; imports in frontend/tests/configs. Run `npm test`, build, then `npm run test:e2e`. Resources: [Vitest](https://vitest.dev/guide/), [Playwright](https://playwright.dev/docs/intro). Interview: what does a passing mocked API test fail to prove? Exercise: break longitude wrapping and confirm the targeted regression goes red.

- [ ] Explain each test layer; reproduce a real RED/GREEN cycle; distinguish runtime/fixture/live evidence.

## GL-LEARN-021 — Accessible, responsive interaction design

Priority: High · Difficulty: Intermediate · Introduced: M9/M10.

Accessibility includes semantics, focus order, keyboard actions, meaningful names, contrast, status announcements and alternatives to pointer-only actions. GeoLens uses labeled forms, native buttons, numbered markers with place names, up/down reorder buttons, a coordinate alternative to dropped pins, skip link, visible focus, native modal dialog with Escape/focus containment, and reduced-motion CSS. Selection includes number/outline, not color alone.

CSS grid creates the desktop sidebar/map shell; media queries stack it on small screens and allow panel collapse. ResizeObserver updates the map. The map supports keyboard pan/zoom; the list exposes equivalent location actions. Font/label density is a tradeoff in a map tool; browser zoom remains enabled. No external font requests are needed.

Files: `styles.css`, `ConfirmDialog`, `CoordinatesForm`, `MapView`, `PlaceCard`; browser mobile/axe/keyboard cases. Resource: [WCAG quick reference](https://www.w3.org/WAI/WCAG22/quickref/). Automated axe checks passed tested desktop/mobile states; they do not prove full screen-reader compatibility or every device. Interview: why prefer a native dialog to a visually similar div? Exercise: navigate add/reorder/clear using only Tab/Enter/Escape.

- [ ] Trace keyboard alternatives; reproduce focus/contrast checks; evaluate a screen reader personally.

## GL-LEARN-022 — Security, privacy, CSP and licensing

Priority: High · Difficulty: Intermediate · Introduced: M1/M10.

External strings remain untrusted even if an API is reputable. React escapes names; Leaflet tooltips receive DOM elements built with `textContent`, never raw provider HTML. Coordinates/colors/schema are validated; URLs must be HTTPS and cannot contain credentials. CSP restricts frontend/scripts/connect/image sources; inline frontend/scripts/eval are not allowed. Leaflet requires dynamically positioned inline style attributes, so the style policy accounts for them. Frame protection and other production headers belong to the hosting layer.

No private keys, analytics, accounts or remote workspace persistence. Photon sees submitted queries; OSM sees requested tiles/IP/referrer. Local storage is unencrypted. Code MIT does not replace data licenses: OSM/Photon-derived data is ODbL; Natural Earth is public domain; dependency notices remain separate. No unauthorized scraping or provider bypass.

Files: `photon.ts`, `workspace.ts`, `MapView`, `frontend/index.html`, `SECURITY.md`, provider notices. Tests include malicious name text rendering/storage denial. Audit reports known dependency advisories only. Resources: [OWASP XSS](https://owasp.org/www-community/attacks/xss/), [CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP). Interview: why is a Vite environment variable not a secret? Exercise: inspect the built bundle and identify every network origin.

- [ ] Explain trust boundaries, XSS sinks, CSP and data obligations; reproduce safe text rendering.

## GL-LEARN-023 — Vite, Node, modules, dependencies and quality tooling

Priority: High · Difficulty: Beginner–Intermediate · Introduced: M2.

Vite serves modules during development and creates optimized static assets for deployment. Current Vite uses Rolldown; TypeScript checking is a separate command. The browser entry is `frontend/index.html` → `frontend/src/main.tsx` → App. ESM imports connect modules; type-only imports are erased. Node 26 runs tooling and native TypeScript-stripping tests, not an application backend.

`frontend/package.json` defines direct versions/scripts; `frontend/package-lock.json` fixes the complete dependency graph and integrity hashes. Use `npm ci` to reproduce it. ESLint/TypeScript catch different errors; Prettier standardizes source formatting. A successful build does not prove runtime interaction, provider uptime or hosted CI success. Runtime `config.json` can change service endpoints without rebuilding; it cannot change compiled adapter semantics or override host CSP.

Packages: Vite, React plugin, TypeScript, ESLint/typescript-eslint/hooks plugin/globals, Prettier; exact imports/configs in catalog. Official resources: [Vite guide](https://vite.dev/guide/), [npm ci](https://docs.npmjs.com/cli/commands/npm-ci). Interview: dependency range vs lockfile vs installed version? Exercise: explain all scripts and why `npm run build` starts with `tsc --noEmit`.

- [ ] Trace the build pipeline; reproduce a lockfile install; explain each quality tool's limits.

## GL-LEARN-024 — Git, GitHub Actions and release provenance

Priority: High · Difficulty: Beginner–Intermediate · Introduced: M2/M11.

Git snapshots reviewed changes into commits; a branch names a changing history tip. A push publishes those commits to a remote; creating a repository alone does not publish uncommitted files. Conventional Commits explain intent. Public history must exclude credentials, personal workspaces, generated dependency folders and unnecessary machine paths. GeoLens uses the account's public noreply author identity.

`.github/workflows/ci.yml` checks the lockfile install, types, lint, formatting, unit/integration tests, build, audit and fixture-based Chromium tests on Linux/Node26. Actions are pinned to inspected commit SHAs; token permissions are read-only for contents. Artifacts retain browser reports/screenshots. CI is not deployment. A release tag identifies a verified source revision; production provider/hosting review remains separate.

Files: workflow, `.gitignore`, contributing/security policies, project status and final report. Tools: Git/GitHub CLI already available; no package import. Resources: [Git book](https://git-scm.com/book/en/v2), [GitHub Actions](https://docs.github.com/en/actions). Interview: why can a local build pass while Linux CI fails? Exercise: follow a workflow run to its exact head SHA and distinguish branch/release/deployment state.

- [ ] Inspect commits/diffs; trace hosted checks; explain source publication versus deployment.

## GL-LEARN-025 — Authentication planes and least-privilege permission diagnosis

Status: Used during V1 publication preparation; not yet studied by owner. Priority: High · Difficulty: Intermediate · Introduced: V1 continuation, 2026-12-15.

A connected ChatGPT GitHub app and an authenticated local `gh` process are separate authorization planes. A successful identity lookup proves who a credential represents, not that it may create a repository, push a workflow or inspect Actions. In this session the plugin was enabled and CLI identity succeeded, but repository creation returned HTTP 403. The API's accepted-permissions header identified `administration=write; repository_creation=write`; scopes were not disclosed by the identity endpoint. An empty recorded connector scope list is not proof that all connector actions are denied.

The safe execution flow is: inspect identity without printing credentials → inspect intended repository → scan existing history → use the authorized creation operation → inspect the exact permission failure → if necessary, let the owner complete the supported GitHub CLI browser/device flow. Never read or paste access tokens into project files or chat. Starting a login is not successful authentication; creating an empty repository is not a push; a push is not successful CI or deployment.

Tool: preinstalled GitHub CLI, no npm package. Actual operational references: [V1 readiness](docs/V1_RELEASE_READINESS.md), [auth evidence](docs/evidence/v1-auth-diagnosis-2026-12-15.md), [handover](docs/HANDOVER.md). Existing actions workflow remains `.github/workflows/ci.yml`; no production module implements login. New authorization is private GeoLens creation/push/verification only, with no history rewrite, visibility change, release, packages or external deployment.

Interview: why can `gh api user` succeed while `POST /user/repos` fails? How do you distinguish a missing permission from a missing repository without leaking credentials? Exercise: explain the trust/permission path and remote-commit verification using sanitized evidence, then describe how you would request only the access needed for this task. Resource: [GitHub CLI authentication](https://cli.github.com/manual/gh_auth_login).

- [ ] Explain app vs CLI authorization; interpret the sanitized 403; distinguish identity/create/push/CI/deploy; reproduce diagnosis without exposing secrets.
