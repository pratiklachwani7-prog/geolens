# V2 spatial calculations: learning notes

## SPATIAL-V2-01 — Extent midpoint and longitude frames

Ordinary longitude minimum/maximum makes 179° and −179° appear 358° apart.
Cutting the largest empty gap on the longitude circle instead produces a 2°
extent. Reuse the same frame for east/west extremes, extent and midpoint so the
labels agree. The resulting midpoint is an extent midpoint: averaging bounds
does not produce a spherical centroid. Cardinal ties preserve input occurrences.

Code: `frontend/src/features/spatial/analysis.ts`; tests: dateline and duplicate
occurrences in `frontend/tests/spatial-v2.test.ts`.

## SPATIAL-V2-02 — Radius is a distance predicate

Membership means great-circle distance ≤ radius, independent of how many points
draw the visible circle. A sampled display ring is approximate; using it as the
membership boundary would change answers with zoom or sampling resolution.
The local 3D north/east basis also handles exact poles without dividing by a
vanishing cosine. Wrapped destination longitudes still require map splitting or
unwrapping at the dateline. A large spherical cap cannot safely inherit a planar
polygon fill interpretation.

Code: `measurements.ts`, `radiusMembers` / `radiusCircle`. Tests use known one-degree
equatorial destinations and the independently expected latitude of a 100 km
polar circle. The 0 km pole-alias case checks floating-point tolerance.

## SPATIAL-V2-03 — Validity comes before spherical area

Polygon vertices need an order. Changing the order changes the outline and can
make it cross itself. Great-circle edges also differ from straight lines in a
longitude/latitude chart. This feature checks the arcs in 3D, accepts an
unambiguous common hemisphere and sums signed solid angles. The area is spherical
and therefore a geographic estimate, not a surveyed land title area.

An octant gives an independent reference: one eighth of Earth's spherical area
is 63,758,235.1216 km² at radius 6371.0088 km. Reversing winding must preserve its
unsigned area. Dateline translation and a polar triangle exercise different
coordinate configurations. Degenerate, retraced, self-crossing, repeated and
antipodal outlines return a reason rather than a misleading result.

Code: `polygon.ts`. Conservative rejection of large/uneven outlines is explicit;
the averaged-vector hemisphere test is sufficient, not exhaustive.

## SPATIAL-V2-04 — A scale-dependent tolerance bug

Two great-circle plane normals are crossed to find potential intersections.
Unnormalized normals have magnitudes proportional to the sine of edge length.
An absolute threshold applied to their cross product can therefore interpret
short crossing edges as parallel. The metre-scale asymmetric bow-tie regression
first failed by receiving a non-null area, then passed after normalizing each
plane normal before crossing. A separate plane-membership check reduces false
arc inclusion near a line. This is why ordinary city-scale examples alone are
insufficient geometry verification.

## SPATIAL-V2-05 — Bounded work and controlled UI

Pair comparisons and polygon intersection diagnostics are quadratic. A 300-point
cap limits pairs to 44,850; linear radius membership can separately allow 5,000
workspace points, while click measurement allows 1,000 clicks. Reject before
expensive loops and explain the limit. Reusing input indices preserves caller
Place identity without copying records or inventing IDs.

`SpatialTools` only presents results and emits controlled setting changes. The
map owner retains events/state/persistence and enforces the click cap. Keeping
this seam separate allows deterministic tests without tiles, public geocoding,
browser automation or additional dependencies. Initial bearings are not constant
headings along a great circle, and geographic path length is not travel distance.

Traceability: V2 execution plan item 4; design and integration contract:
[v2-spatial.md](../designs/v2-spatial.md). Root updates the shared learning index,
feature matrix and integration evidence after wiring and browser verification.
