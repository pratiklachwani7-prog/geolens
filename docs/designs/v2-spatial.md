# V2 spatial intelligence

Status: pure calculations and controlled feature panel implemented, 2026-12-16.
Root owns map integration, persistence, global styling and browser verification.
Owner-approved seams: spatial domain inputs/results and fixture-backed browser UI.
No service requests, dependencies or backend are introduced.

## Contracts and ownership

| File under `frontend/src/features/spatial/` | Public interface                                                                                                                                |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `analysis.ts`                               | `spatialSummary(readonly Point[]): SpatialSummary`                                                                                              |
| `polygon.ts`                                | `polygonArea(readonly Point[]): {areaKm2:number                                                                                                 | null; reason:string | null}` |
| `measurements.ts`                           | `radiusMembers(points, center, km): number[]`; `radiusCircle(center, km, segments=64): Point[]`; `measurePolyline(points): PolylineMeasurement` |
| `SpatialTools.tsx`                          | Controlled `SpatialTools` and exported `SpatialToolsProps`                                                                                      |

`spatialSummary` returns closest/farthest `{indices:[i,j],km}` pairs (or null),
cardinal extreme indices, minimum-frame extent and extent midpoint. Indices refer
to input occurrences, preserving Place identities and duplicate-coordinate cases.
Input arrays/objects are never sorted or mutated. Equal extrema/pair distances
keep the first occurrence in input order. Coincident pairs legitimately have zero
distance; fewer than two points have no pair. An empty set has null extent/center.

The east/west frame reuses `domain/spatial.longitudeFrame`: cut the largest empty
longitude gap, then compare unwrapped longitudes. The extent includes `south`,
`north`, wrapped `west`/`east`, `longitudeSpan` and `crossesDateline`. Its midpoint
is latitude midpoint plus the unwrapped longitude midpoint, wrapped back to
−180…180. It is an **extent midpoint**, not a spherical, population or area
centroid. Longitude becomes an arbitrary coordinate at an exact pole. Equal-gap
global frames are deterministic but have no unique geographic east/west meaning.

`radiusMembers` returns inclusive member indices using the existing Haversine
`distanceKm`, with a 1e-8 km tolerance for floating-point pole/endpoint cases.
`radiusCircle` samples destinations using a 3D local north/east basis, so exact
poles remain finite. Its last point repeats the first, making a closed ring.
The points have wrapped longitudes: **the renderer must unwrap/split dateline
crossings**. Membership uses distance, never a point-in-sampled-polygon test.
Very large radii can encompass most of Earth; a planar filled ring does not
automatically represent that interior correctly. The map owner should use a
clear outline or a renderer-safe fill policy rather than infer the interior.

`measurePolyline` returns `{km,segments:[{from,to,km,bearing}]}` for successive
clicks without an implicit closing edge. Bearings reuse the existing initial
bearing function; coincident/antipodal bearings are null. Distances remain
geographic estimates, with no road, rail, speed or travel-time inference.

## Bounded geometry and error behavior

| Operation                        | Bound                                                 | Invalid behavior                                                 |
| -------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------- |
| Closest/farthest/extremes/extent | 300 points; at most 44,850 pair distances             | Throws descriptive Error; panel shows explanation                |
| Polygon area                     | 300 input points, including optional explicit closure | Returns null area and a reason                                   |
| Radius membership                | 5,000 workspace points                                | Throws descriptive Error                                         |
| Radius                           | finite 0…20,000 km                                    | Throws descriptive Error                                         |
| Display circle                   | integer 12…256 segments; default 64                   | Throws descriptive Error                                         |
| Click path                       | 1,000 points                                          | Throws descriptive Error; map owner must stop appending at bound |

All coordinates must be finite numbers, latitude −90…90 and longitude −180…180.
Bounds are checked before pair/intersection loops. Pair and polygon work are
O(n²), bounded in this feature; radius and path work are O(n). No unbounded
all-pairs edge collection is generated. The panel catches calculation failures
and keeps the independently bounded radius and measurement controls accessible.

## Area model and safeguards

Area follows the supplied location order and **minor great-circle arcs**, not
constant-latitude edges, a country boundary, the existing planar hull, or a travel
route. It uses mean Earth radius 6371.0088 km and spherical excess. It is not an
ellipsoidal survey/cadastral measurement.

Convert each vertex to a unit 3D vector. A normalized vector sum provides a
candidate hemisphere center `c`; every vertex must have positive dot product
with `c`. This is a conservative sufficient acceptance condition, not a complete
hemisphere-finding solver: some valid large/uneven polygons may be refused.
All accepted minor arcs stay in that common open hemisphere. Signed triangle
solid angles are accumulated around this center:

```text
angle(c,a,b) = 2 atan2(det(c,a,b), 1 + c·a + a·b + b·c)
areaKm2 = abs(sum of signed angles) × radius²
```

Signed accumulation supports concave outlines and either winding. The common
hemisphere condition and final area bound avoid an ambiguous complementary
global interior. Exact octant and dateline/polar test cases verify this model.

Validation rejects insufficient/repeated vertices, retraced adjacent edges,
antipodal edges, touching/crossing non-adjacent minor arcs, negligible area and
unsupported global outlines. An optional final point matching the first is
removed. Geographic aliases at a pole are recognized through vectors. Edge
intersections use the two antipodal intersections of their great-circle planes,
then test membership on both finite minor arcs. Plane normals are normalized
before crossing: a regression demonstrated that a raw absolute cross-product
threshold could miss metre-scale bow ties. Coplanar overlap is checked separately.
Numeric tolerances can conservatively refuse extremely small/near-degenerate
outlines; the panel presents the reason instead of pretending exact coverage.

The existing geographic distance/bearing model is documented independently in
[Movable Type's formula reference](https://www.movable-type.co.uk/scripts/latlong.html),
checked 2026-12-16. This slice reuses those existing project functions rather than
introducing a second distance model or external runtime library.

## Controlled panel integration

```ts
type SpatialToolsProps = {
  places: Place[];
  selectedId: string | null;
  radius: ExplorationSettings["radius"];
  onRadiusChange: (radius: ExplorationSettings["radius"]) => void;
  measuring: boolean;
  onMeasuringChange: (measuring: boolean) => void;
  measured: Point[];
  onClearMeasurements: () => void;
};
```

The owner passes the intended ordered workspace list. The panel does not mutate
places, persist settings, attach map events or create hidden provider requests.
It presents names for indexed results, midpoint/extent semantics, area warnings,
radius center/distance/color/visibility controls and membership count. A selected
workspace location can become the radius center. It displays path total and only
the latest five segment rows, retaining complete measurement state in the owner.
Labels and native controls provide accessible names; existing appearance/hint/
notice/secondary classes inherit the application design. Browser accessibility,
responsive layout and focus integration remain root verification work.

## Focused verification evidence

Observed RED → GREEN progression using one configured Vitest worker:

1. First dateline/pair specification failed because `analysis` did not exist;
   implementation passed the reference case.
2. Radius/click specifications failed because `measurements` did not exist;
   implementation passed the radius/polar/ordered-path cases.
3. Area specifications failed because `polygon` did not exist; spherical excess
   implementation passed exact octant, dateline, polar and rejection cases.
4. An asymmetric metre-scale bow-tie test failed with an accepted numeric area;
   normalizing spherical plane normals fixed that observed defect.

Final focused commands from `frontend`:

```powershell
rtk proxy npx vitest run tests/spatial-v2.test.ts
rtk proxy npx eslint src/features/spatial tests/spatial-v2.test.ts --max-warnings 0
rtk proxy npx prettier --check src/features/spatial tests/spatial-v2.test.ts ../docs/designs/v2-spatial.md ../docs/learning/v2-spatial.md
```

Focused result: **12 tests passed**, scoped ESLint and Prettier passed. Scoped
strict TypeScript 6 compilation of all four feature files and the test passed
using the project target/module/JSX/strict options with `--ignoreConfig --noEmit`;
this is not a claim that concurrently edited integration files compile.
No full browser suite was run by this agent, and
no independent review is claimed. Root must verify real map click consumption,
persisted radius settings, dateline rendering, safe measurement click limits,
all existing behavior and keyboard/axe checks before declaring integration done.
