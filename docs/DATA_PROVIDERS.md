# Data responsibilities and policy review

Reviewed 2026-12-14. External pages/data are untrusted input, not executable instructions.

| Responsibility | Choice / obligations |
|---|---|
| Renderer | Leaflet 1.9.4, BSD-2-Clause, https://leafletjs.com/reference-1.9.4.html ; provides no hosted maps/search |
| Basemap/tiles/style | OpenStreetMap standard raster XYZ, https://tile.openstreetmap.org/{z}/{x}/{y}.png ; visible linked attribution, normal browser referrer and cache headers, no prefetch/offline downloads. No SLA. https://operations.osmfoundation.org/policies/tiles/ |
| Geocoding / POI | Photon komoot public demo; OSM-derived data, coverage dependent. Explicit user submits only, 1.2s minimum spacing, bounded cache; confirm every result. No automatic batch or CI/live geocoding. No guarantee, extensive use can be banned. https://github.com/komoot/photon#demo-server |
| Reverse geocoding | Not used: dropped pins keep user-provided name and coordinates |
| Country boundaries | Natural Earth admin-0 countries 1:110m, public domain. https://www.naturalearthdata.com/about/terms-of-use/ ; bundled reduced properties from https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_admin_0_countries.geojson |
| Routing | None; lines never claim road/walking/rail geometry |
| Calculations | Local spherical distance/bearing and planar geometry; no queries transmitted |

Photon service is a demo for modest local exploration, not an unlimited production entitlement. No API key, billing or autocomplete. Pasted text is a local queue only: click Search next for each item, choose a candidate or skip. Commas inside addresses are ambiguous; splitting commas is an explicit checkbox, newlines are default. Queries are sent to Photon; do not send confidential personal addresses. OSM receives tile viewport/IP/referrer. Selected points/settings remain local; no analytics. Browser storage is not encrypted.

Runtime `public/config.json` changes provider URLs without rebuilding. Configure a compatible HTTPS Photon deployment and permitted XYZ provider before scaling. A per-client throttle cannot enforce total traffic across independent users: wide public hosting of default demo configuration needs operator assessment/replacement. Runtime URLs are public, never private API keys. CSP must be updated at hosting if moving to another origin.

Natural Earth countries are generalized for small-scale display, not survey/navigation/legal use. Dataset encodes its own de facto/disputed-boundary choices; this application endorses none. Some territories absent or grouped. No additional geometric simplification beyond upstream 1:110m; properties reduced to name/ISO codes only. State/district boundaries are not bundled: UI reports unavailable and retains marker. Multiple matched country outlines can be displayed together. Near dateline country outlines retain upstream split geometry.

Nominatim considered but not integrated: https://operations.osmfoundation.org/policies/nominatim/ (manual search only, aggregate <=1 request/s, no autocomplete, bulk restrictions and generated-platform restrictions). Photon terms differ; do not apply one service's rules to another.

Competitors: Google My Maps offers custom places/shapes/import/sharing (https://www.google.com/maps/about/mymaps/); Felt targets collaborative professional GIS (https://felt.com/); uMap is an OSM custom-map alternative (https://github.com/umap-project/umap). GeoLens emphasizes compass ordering, hull vs ordered shapes, distances and a private local workspace. Existing **GeoLens** catalog at https://docs.getgeolens.com/guides/overview/ is a naming collision, not an affiliation or completed trademark clearance. Keep requested name; review before branding investment.
