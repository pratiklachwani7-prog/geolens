# ADR 001 — Browser spatial workspace

Accepted 2026-12-14 after internal design review.

V2.3 continuation,2026-12-19: the frontend-only decision is retained; the loopback static verification harness is tooling, not a production backend. V2 subsequently added licensed36Indian regions/local workspaces/spatial tools; V1-only state-coverage descriptions below are historical. Current [provider acceptance](../release/V23_PROVIDER_READINESS.md), [SOI gate](../release/V23_BOUNDARY_ACCEPTANCE.md) and [host/cache/rollback assessment](../release/V23_STATIC_HOSTING.md) constrain any public release. Photon demo use is very occasional, not recurring-public entitlement. No host provisioned.

Context: map exploration and a small local workspace do not require a server or database. The Windows machine has constrained free RAM.

Alternatives: MapLibre vector/WebGL provides GPU rendering and rich style layers but needs a compatible vector service and more setup; Leaflet raster/SVG supports all Phase 1 interactions with lower complexity. Choose stable Leaflet 1.9.4 (2.0 is prerelease). Raster map style cannot arbitrarily recolor labels; offer standard tiles and a local grid rather than misrepresenting recolored imagery as another provider.

React + TypeScript + Vite: declarative UI, explicit data contracts and static deploy output. Vanilla DOM would reduce dependencies but increase state/UI synchronization work. React selected for maintainability and the owner's learning objectives. Current registry versions and lockfile are authoritative; verify compatibility through install/build/CI, not version assumptions.

Turf vs custom: implement small audited spherical Haversine/bearing and monotone-chain planar hull with explicit geographic limitations. Avoid pulling all Turf for a few formulas. Tests use independently known references and adversarial geometry. Replace geometry module with robust spherical GIS library when Phase 2 requires global polygon analysis. GeoJSON stays the exchange format.

LocalStorage vs IndexedDB/PostGIS: synchronous versioned local snapshot is sufficient for bounded local workspaces. No remote collection. Storage failures are visible. Future cloud work needs separate privacy/account design. PostgreSQL/PostGIS, graph traversal and train data are deferred.

Photon vs Nominatim: Photon demo permits reasonable project queries with no guarantee; explicit submit, modest use and manual queue only. Nominatim's current public policy has additional generated-platform restrictions and aggregate application limits; do not integrate its public endpoint. Both derive coverage from OSM. Paid providers require owner billing approval and are excluded. Runtime JSON config permits service replacement without rebuilding. No client secret configuration.

Countries: bundled Natural Earth public-domain generalized geometries permit reproducible local boundary highlighting. Photon returns points, not exact boundaries. No claim of accurate state outlines or legal/disputed sovereignty. More precise/state datasets require separate source and licensing review.

Consequences: simple static hosting and deterministic local calculations; demo search/tiles are unsuitable for large public traffic without operator review. Geometry edges are visual geographical connections, not a routing product. Local planar hulls cannot be treated as accurate global area boundaries.
