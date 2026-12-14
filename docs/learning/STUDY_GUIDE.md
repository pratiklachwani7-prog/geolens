# Study guide and code reading order

The handbook `toLearn.md` is the topic index. Read the development contract first to understand the problem before studying syntax. Learning status means used by the project, **not** mastered by the owner.

Study in this order:

1. WGS84 coordinates, Web Mercator and map tiles: distinguish stored degrees from projected screen positions.
2. Domain types and pure spatial functions: predict results on paper, then run focused tests.
3. Workspace transitions: immutable arrays, stable IDs, original order vs current order.
4. Geocoding adapter: parse an external GeoJSON response, normalize it, handle cancellation/error/cache.
5. React composition and Leaflet lifecycle: follow state into visual layers and selection back to state.
6. Local persistence: distrust JSON, validate it, recover gracefully.
7. Browser integration tests: understand why fixtures make tests reproducible without spending public service capacity.
8. CI and release evidence: distinguish a local pass from the actual hosted result.

For each topic, explain it without reading code, implement a tiny version in a scratch file, inspect the corresponding GeoLens source, then answer the interview prompt in toLearn.md. Mark checkboxes only after personal study. No certificates or learning completion are inferred from passing automated tests.

Deferred concepts: WebGL/vector tile rendering, spatial indexes, PostGIS, graph traversal and pathfinding are not implemented in Phase 1. Their appearance in the roadmap does not mean this application uses them.
