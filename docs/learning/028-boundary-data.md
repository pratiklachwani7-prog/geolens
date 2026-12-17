# GL-LEARN-028 — Source-backed administrative boundaries

Status: used, not yet studied by owner. No new runtime package: Leaflet1.9.4 and native Fetch; GeoJSON types are compile-time only. Source selection compared Natural Earth, geoBoundaries/DataMeet and official SOI catalogues; [actual research](../designs/v2-indian-boundaries.md) records evidence and rejected alternatives.

GeoJSON uses longitude/latitude arrays. Polygon rings can include holes; MultiPolygon represents disconnected parts such as islands. Do not replace either with a country center or a convex hull. The36-unit Indian layer preserves upstream generalized geometry and pins source revision/hash. Public-domain data terms are separate from application MIT code. SOI political conformity is not certified by a data license or disclaimer.

Actual flow: Layers → IndianBoundaryPanel → controlled exploration IDs/style → validated workspace replacement → MapView → cached `createIndianBoundaryLoader` → `selectIndianBoundaries` → noninteractive Leaflet GeoJSON. Manual region selection works with zero markers. The catalog canonicalizes legacy aliases and preserves source descriptive metadata; curated classification fixes source type errors without inventing geometry.

Country context uses its own lower pane; regions use a separate pane below connections/markers. Without pane separation a later country fill can cover route lines. Fit converts catalog `[west,south,east,north]` to Leaflet latitude/longitude bounds. Hiding regions retains selected IDs and styles for reload/export.

Loading coalesces concurrent requests, validates feature/geometry/range budgets and caches successful data; failure can retry rather than poison the cache. Geometry work is O(vertices); catalog matching is bounded36units. Avoid downloading a global40MB admin dataset into the browser for a~109KB local layer.

Files: `frontend/src/features/boundaries/indianRegions.ts`, `indianBoundaries.ts`, `IndianBoundaryPanel.tsx`; `frontend/src/map/MapView.tsx`; `frontend/public/data/india-adm1.geojson`; maintenance `frontend/scripts/update-indian-boundaries.py`.

Tests: `indian-boundaries.test.ts`, original `boundaries.test.ts`, browser `geospatial-v2.spec.ts` and country/state provider regression. They verify36coverage, aliases/metadata, coalescing/selection, rendering with no markers, fit and hidden selection restoration. This does not certify surveying/topology/political accuracy.

Official study: [RFC7946](https://www.rfc-editor.org/rfc/rfc7946), [Leaflet GeoJSON](https://leafletjs.com/reference-1.9.4.html#geojson), [map panes](https://leafletjs.com/reference-1.9.4.html#map-pane), [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/). The pinned source and DST/SOI references are in the research document.

Interview: why do source license, administrative completeness, geometric precision and political conformity require separate evidence? Exercise: hide markers, select Gujarat+Maharashtra, fit/hide/reload and trace IDs; compare Polygon and MultiPolygon without changing coordinates. Explain why a hull is not an administrative boundary.

- [ ] Reproduce the flow and explain the source limitations without AI.
