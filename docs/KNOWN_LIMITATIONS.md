# Known limitations and explicit boundaries

- Country boundaries are bundled at Natural Earth's generalized 1:110m scale. State/district outlines are unavailable and reported as marker fallbacks. Territories/disputed boundaries reflect upstream data, not a legal or sovereignty statement.
- Photon's current source documentation limits its demo to **very occasional searches**, with no SLA and provider-dependent place/POI coverage. Manual submission/spacing/cache do not authorize recurring bulk or public-scale usage. Built-in cities/local grid support the demonstration without live geocoding. A provider/capacity decision is required before recurring/public hosting; no paid or heavy self-hosted service was configured.
- OSM raster tiles require internet, valid referrers, attribution and policy-compliant interactive use. No offline tile download/cache, no automated tile-scanning validation. Grid theme retains coarse local geography and overlays.
- Distances/bearings use a mean-Earth sphere, ignore elevation and are not road/rail travel measurements. Spherical error can reach roughly 0.5% against ellipsoidal distance; not survey-grade. Exact antipodal arcs have no unique shortest direction; the visual interpolation fallback is not a unique geodesic solution.
- Hull/fill are local lon/lat planar approximations. Global spans >180° or points beyond ±80° suppress fill. Web Mercator visually clips the poles near ±85.05°. Country boundary world copies are not repeated as the user pans across multiple wrapped worlds.
- Intersection checks stop at 300 points with a visible fill warning. All-pairs edges and distance tables stop at 50 points (1,225 edges), while marker/path/hull views remain available.
- No small count cap is imposed. A real 1,000-marker/label run was measured and remains slower than small workspaces (seconds, environment dependent). Dense labels overlap and full location lists are not virtualized. Disabling labels helps; vector/canvas point rendering or virtualization should follow further profiling before promising large-scale support.
- Workspace is unencrypted browser-local storage with an 8-million-character snapshot safety budget; actual browser quotas can be lower. No backup, migration from unknown versions, multi-tab conflict resolution, cloud sharing or import/export. Last local save wins across tabs.
- Chromium desktop/mobile viewports and automated axe were tested. Firefox/WebKit, physical mobile devices, manual screen readers and broad WCAG conformance are not certified. User-chosen colors can lower marker/line contrast.
- Source/CI/release publication is separate from deployed hosting. No production deployment is claimed. Host security headers, provider capacity and runtime CSP/config must be reviewed before deployment.
- Existing GeoLens product naming collision recorded; no trademark clearance or affiliation claim.

Future work: ROADMAP. No listed limitation is silently counted as verified universal coverage.
