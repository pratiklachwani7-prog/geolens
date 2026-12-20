# V2 railway engineering learning module

Continuation note2026-12-20: [GL-LEARN-041](041-synthetic-railway-explorer.md) now implements the **fictional** provider/search/multi-train explorer and reference-only collections. This module retains the original normalization/graph slice and its dated evidence below; real production providers, A* and actual tracks remain unavailable. No owner study completion implied.

Status: pure synthetic normalization and bounded Dijkstra are implemented; provider/API/A* and actual railway integration remain researched/design only. **Not yet studied by owner.** No current timetable provider or live tracking feature is implemented. The parent learning index assigns a stable learning ID. Review [the feasibility design](../designs/v2-railway-feasibility.md) first.

## Scheduled service versus live movement

A train name/number identifies a service family; a dated timetable describes intended stops/times; actual running data records what happened. These are different data contracts. GeoLens must not promote an old timetable or an unverified cache into a current live feed. The real-source feasibility table distinguishes access, licensing, freshness and redistribution instead of assuming every public page is an API.

Provider/package: no installed railway API package. Primary research covers the official Ministry policy, data.gov catalog, DataMeet archive and OSM. DataMeet declares CC0 but its 2016 snapshot/provenance cannot establish current operation. Official API rights/current data remain a blocker. This is why a fixture-only prototype is safer than a fake live integration.

Interview: why can a correctly parsed timetable still be wrong for today? Exercise: specify the metadata required to decide whether a schedule is current, historical, synthetic or expired. Never mark the owner's study task completed automatically.

## Identifiers, service days and repeated stops

Station codes and train numbers are strings. Names are not unique keys. A train can visit the same station more than once; the ordered stop occurrence needs its own sequence. Source namespaces prevent unrelated providers' IDs colliding. Keep source/dataset versions with every normalized service.

Day offsets prevent midnight ambiguity. `23:50` on day zero precedes `00:10` on day one even though its clock value is numerically larger. Normalize to elapsed service minutes. Null endpoint events are different from `00:00`; arrival/departure must not be guessed. Reject backwards events and decreasing cumulative rail distance rather than quietly sorting a malformed timetable into a plausible sequence.

Algorithm: parsing O(n+s) over stops/stations with Sets for identity lookup; space O(n+s). Actual source: `frontend/src/features/railway/railway.ts`, public `normalizeService`; actual tests: `frontend/tests/railway.test.ts`. It reconstructs known fields rather than propagating extra properties, validates dates/coordinates, preserves repeated occurrences and explicitly rejects an unapproved current-data claim. Time-zone support is explicitly Asia/Kolkata for this bounded prototype; no silent source day-base conversion is made.

Interview: why is `Map<stationCode, stop>` lossy for a loop service? Exercise: model origin → junction → origin → destination overnight, including a null origin arrival and a repeated station occurrence with a later sequence.

## Geometry evidence levels

Station markers (level1), lines joining stops (level2), estimated graph paths (level3) and verified actual service geometry (level4) convey different evidence. A clean-looking line does not become a railway track because it connects railway stations. Haversine distance is geography; a provider's rail distance follows its timetable/network and must be labeled separately.

OSM track geometry carries ODbL obligations and may lack topology/route associations. A permissible, complete infrastructure graph still does not identify which of several tracks a particular train uses. This distinction keeps a future GeoLens railway UI honest and explains missing segments instead of inventing them.

Interview: what additional evidence turns an estimated path into a verified service route? Exercise: annotate four visual examples with the strongest defensible evidence level and identify the unsupported claims.

## Weighted graphs, Dijkstra and A*

A graph stores nodes and edges; an adjacency list groups outgoing edges per node in O(V+E) space. Dijkstra repeatedly settles the unsettled node with smallest known nonnegative cost, then relaxes neighboring edges. A small array-based version costs O(V²+E); a priority queue can reduce larger sparse workloads to O((V+E) log V), at the cost of added implementation machinery.

Missing connectivity is a real result. Negative/NaN weights invalidate the algorithm's assumptions. Deterministic tie handling helps reproducible tests but does not establish operational route preference. Station snapping needs tolerance/ambiguity checks because geographically adjacent rail segments may not connect.

A* adds a heuristic to prioritize promising nodes. It is not inherently more accurate than Dijkstra. For distance-weighted rail geometry, geodesic distance can be a lower bound only after the edge-cost relationship is verified. Arbitrary synthetic weights do not justify that heuristic. A zero heuristic is safer when no admissibility proof exists.

Actual Dijkstra source: `frontend/src/features/railway/graph.ts`, public `shortestPath`; actual tests: `frontend/tests/railway-graph.test.ts`. Graph size is bounded to 1,000 nodes / 10,000 edges, no heap dependency. Edges default to directed; reverse travel is allowed only by an explicit bidirectional flag. Nodes are considered in deterministic lexicographic order for equal costs. The implementation validates the complete graph before returning a path, even if origin equals destination. A* is **not implemented**.

Interview: why does a negative edge break Dijkstra's settle-once reasoning? When is Haversine admissible for A*? Exercise: draw a five-node graph in which the fewest-edge route is not the minimum-weight route; trace distance/predecessor updates manually, then include a disconnected destination.

## Implementation and verification checklist

- [ ] Distinguish researched/design topics from implemented code.
- [ ] Inspect actual normalization/graph source and tests after the parent migration/ownership checkpoint.
- [ ] Reproduce overnight, repeated-stop and invalid-data cases without network calls.
- [ ] Explain algorithm time/space complexity and its assumptions.
- [ ] Explain why fixture results do not prove a real Indian train follows a route.
- [ ] Read the particular source license/metadata before redistributing a real dataset.

Official references: [Ministry policy](https://indianrailways.gov.in/footer/terms-of-use), [data.gov timetable catalog](https://www.data.gov.in/catalog/indian-railways-train-time-table), [DataMeet source](https://github.com/datameet/railways), [OSM license](https://www.openstreetmap.org/copyright). No package installation command is needed because no railway dependency has been selected.

Run the focused suite from `frontend/`: `npm exec -- vitest run tests/railway.test.ts tests/railway-graph.test.ts`. Seventeen tests passed at this slice's verification gate; the full application gate belongs to the coordinator. TDD evidence is [recorded separately](../evidence/v2-railway-verification.md). The fixture lives in the test file and is visibly named Synthetic; it is not a bundled real timetable, not a failed-provider fallback and not a runtime train-search result.
