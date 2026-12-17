# V2 Indian administrative boundaries

Date: 2026-12-15. Workstream 2. Design internally reviewed against the approved V2 mission; implementation approval is already supplied by that mission. This document records research and the intended implementation contract, not an assertion that the UI is implemented yet.

## Selection and measured payload

Use the **Natural Earth 1:50m admin-1 repository snapshot**, filtered to `adm0_a3 === 'IND'`, with geometry retained exactly and descriptive properties reduced. The successfully inspected source contains **36 Indian features**, including Telangana, Ladakh, separate Jammu and Kashmir, and merged Dadra and Nagar Haveli and Daman and Diu. It includes the five pilot states Gujarat, Maharashtra, Rajasthan, Madhya Pradesh and Tamil Nadu.

- Source: [pinned GeoJSON](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_50m_admin_1_states_provinces.geojson).
- Revision: `ca96624a56bd078437bca8184e78163e5039ad19`.
- Source bytes observed: 2,325,694. Source SHA256: `69a0e06e640b2d505858ae1cb63034e4677f3000b35a98e16312932b98c426b9`.
- A temporary in-memory India reduction with just source code/name properties measured 105,297 bytes. The final artifact will include additional IDs/attribution metadata and record its own actual byte count/hash.
- No additional coordinate simplification is planned. The dataset is already generalized at 1:50m; this is a regional exploration layer, not street-scale/legal/survey geometry. WGS84 longitude/latitude GeoJSON is consumed by Leaflet.
- Source attribute review found `type_en` incorrectly labels Himachal Pradesh as a Union Territory and leaves Gujarat null. Do not propagate those types as truth. The catalog will explicitly classify the eight known UT IDs (`IN-AN`, `IN-CH`, `IN-DH`, `IN-DL`, `IN-JK`, `IN-LA`, `IN-LD`, `IN-PY`), classify the remaining supported features as states, retain `sourceType`, and record the metadata correction separately from untouched geometry. Source IDs are not proof that every descriptive property is correct.
- [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/) place the data in the public domain and permit modification/dissemination. Credit “Made with Natural Earth” voluntarily, link its terms, and identify the pinned snapshot/generalization.

The [50m download page](https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-1-states-provinces/) advertises release 5.1.1 but also has outdated prose saying only US/Canada are covered. **Actual pinned file inspection**, not that stale prose, establishes the 36 India features. This repository snapshot is not claimed to be a newly certified administrative census or a semantically versioned release.

## Alternatives and constraints

| Candidate | Verified finding | Decision |
|---|---|---|
| Survey of India ABDB | Official state/district/subdistrict listing exists. Current download licensing, usable machine-readable artifact and retrieval path were not established without owner interaction | Preferred standard for political boundary conformance; do not invent redistribution permission or claim conformance from a catalogue listing |
| geoBoundaries current IND ADM1 | API metadata reports 36 features, reference year **2011**, build Nov 2026, DataMeet source and **CC BY 2.5 India**, not blanket CC BY4. The simplified LFS object advertises 5,103,747 bytes. API download returned403 and public LFS media retrieval reset the connection | Do not repeatedly retry or bypass restrictions. DataMeet itself warns about shifts, older delimitation, naming issues and Telangana. Not selected for this cycle |
| Natural Earth 10m global admin1 | GitHub reports 40,726,851-byte GeoJSON; source is public domain, but broader/heavier than needed | Avoid unnecessary global download |
| Natural Earth 50m admin1 | 2.33MB bounded source, 36 observed India units, ~105KB geometry/property reduction, source administrative identifiers | Selected for a truthful generalized layer, with provenance and political-boundary caveats |

Primary alternative metadata: [geoBoundaries API](https://www.geoboundaries.org/api/current/gbOpen/IND/ADM1/), [DataMeet state-source caveats/license](https://projects.datameet.org/maps/states/), [SOI ABDB catalogue](https://surveyofindia.gov.in/pages/administrative-boundary-data-base-abdb-).

Classification cross-check: [Ministry of Home Affairs annual report, chapter 6](https://www.mha.gov.in/sites/default/files/AREnglish_24032026.pdf) lists the eight UTs; the [Government of Himachal Pradesh state history](https://himachal.nic.in/Content/HtmlPage?qs=LdEF+AuYkB4CxHJY+d8E%2FA%3D%3D) confirms its full statehood. Curated classification corrects source descriptive metadata only; it does not change territorial geometry or imply SOI conformance.

## Political boundary and publication treatment

Natural Earth's default is a **de facto** view; disputed areas/claims can differ from India's official presentation. A disclaimer does not prove legal conformance. The [DST 2021 Guidelines, paragraph xiii](https://www.dst.gov.in/static/uploads/2025/10/09f91b3cfaabff1da35240951e0acb6b.pdf) identify Survey of India maps/digital boundary data as the standard for political maps, and say others may publish maps adhering to those standards. This engineering review does not certify compliance or replace jurisdiction-specific legal review.

Keep the source view explicit in the UI, dataset notices and documentation. Do not describe generalized features as official current political boundaries. No public application deployment is authorized. Before public deployment/political-map publication, verify the actual geometries and disputed-border policy against SOI standards and applicable requirements; block any unsupported accuracy claim. Do not manufacture disputed/omitted geometry, claim a country centroid is a boundary or silently “correct” the dataset.

## Module and state contract

Planned ownership after the repository migration: `frontend/src/features/boundaries/*`, `frontend/public/data/india-*`, `frontend/scripts/update-indian-boundaries.py` and focused tests. App/MapView integration is coordinated separately.

- Build a small catalog with source-backed IDs, `sourceId`, source ISO attribute, canonical display name, alternate names, administrative level 1, country IN, state/UT type, center/bounds and provenance.
- Preserve source IDs/ISO attributes even where Natural Earth uses legacy codes (`IN-OR`, `IN-UT`, `IN-CT`, `IN-TG`). Alias matching is explicit and does not claim these are the current official ISO assignment. Never reassign geometry based only on a fuzzy display-name match.
- UI state selection uses the catalog ID. A provider point can associate only when country is explicitly IN and entity kind is state/administrative region, then only through a known identifier/controlled exact alias. A city named Gujarat outside India must not resolve to a state polygon. Manual catalog selection works independently of geocoding coverage.
- Separate geometry fetch/cache from selection. Lazy load one local India FeatureCollection only when needed, validate polygons/multipolygons/rings/finite ranges, and reuse it. Existing countries remain intact. No network geocoding is needed to select states.
- Return selected features plus unmatched IDs/entities; marker fallback remains explicit. Multiple state outlines, independent visibility/style and fit-boundary integration use the same source geometry. Bounds are from coordinates, not a guessed rectangle around a center.

## Test and acceptance plan

1. Establish RED for pilot source IDs and aliases, wrong-country/type rejection, unknown ID fallback and geometry validation.
2. Generate the bounded artifact with immutable source pin and hashes; verify 36 unique source-backed IDs, all five pilots, polygon closure and finite coordinate ranges. Record counts/types/bytes; do not assert survey accuracy.
3. Implement the catalog/loader/matcher with no new package unless demonstrated need; run focused tests GREEN and retain existing country tests.
4. Parent integrates independent state selection/highlighting, source notices, style/opacity, multiple selection and fit-to-boundary. Browser fixtures prove local assets and marker/country behavior remain intact; no public tile/search traffic.
5. Record pilot verification before expanding the same catalog to all observed supported features. All 36 source features may be offered as generalized source-view regions; coverage is **not** a claim of authoritative current borders. Any missing feature is unavailable rather than fabricated.
6. Update feature traceability, learning IDs, dataset notices, measured performance and checkpoint. Full source behavior verification and migration regression run remain required before the workstream is declared complete.

## Implemented slice and verification

The pinned 50m artifact now supplies all 36 observed regions (28 states and 8 union territories), including the five pilots, through a 109,158-byte local asset. The generated catalog retains source identifiers/types and documents metadata corrections; geometry is unchanged. `indianRegions.ts` provides exact catalog lookup and guarded place matching, `indianBoundaries.ts` provides bounded validation, cached loading and multi-selection, and `IndianBoundaryPanel.tsx` supplies independent selection, fit callbacks and optional appearance controls. Catalog bounds use west/south/east/north order; centers are bounding-box midpoints. Generic administrative provider entities require explicit level 1 before matching.

Focused RED/GREEN tests cover pilot aliases, country/type/level rejection, source coverage and metadata, malformed geometry, loader coalescing/retry and selection/fallback. The six new boundary tests and existing country test passed together; focused ESLint passed. Integrated App/map, workspace persistence and fixture browser verification belong to the parent integration checkpoint and are not certified by this isolated slice.
