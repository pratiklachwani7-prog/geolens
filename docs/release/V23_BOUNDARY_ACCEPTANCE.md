# V2.3 Indian boundary acceptance

Reviewed 2026-12-19 Asia/Calcutta against Workstream C. This is a bounded source/regulatory engineering review, not independent final review, legal advice or a conformity certificate. No dataset replacement or runtime change was made. Geometry checks and browser acceptance are tracked by the integrating workstream; recommendations below are not passing results.

## Acceptance decision

| Dimension | Finding | Acceptance |
| --- | --- | --- |
| Dataset rights | Natural Earth public domain, modification and electronic dissemination permitted; attribution optional | Rights established for the selected Natural Earth data |
| Artifact identity | Local bytes/hash match the recorded pinned reduction | Verified locally in this review |
| Named coverage | 36 entries, 28 states and 8 UTs; separate Ladakh/J&K, Telangana and merged DNH/DD present | Coverage/classification established; territorial completeness not implied |
| Identifiers | Source-backed application IDs, controlled aliases; no official LGD/Census/GST crosswalk | Suitable internal keys; not certified current official codes |
| Freshness | Source snapshot pinned; no per-feature effective/review date established | Unknown geographical freshness |
| Geometry/topology | Existing structural checks are separate from full topology and rendering | Parent quality report required |
| Political boundary conformity | No comparison/acceptance against SOI standard obtained | Unverified; public political-map deployment gate remains open |

Engineering recommendation: retain the reviewed source and explicit generalized-source notices for the existing local explorer. Do not characterize the layer as official, current surveyed borders or SOI conformant. A disclaimer does not close the political-map acceptance gate. This review does not declare source-repository publication either unlawful or legally certified; source-publication authorization and dataset rights are separate from a public application's political-map acceptance. Public app deployment remains unauthorized in this project.

## Exact source and local observation

Pinned [Natural Earth admin-1 GeoJSON](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_50m_admin_1_states_provinces.geojson), revision `ca96624a56bd078437bca8184e78163e5039ad19`, nominal 1:50 million generalization. Maintenance filters `adm0_a3 == IND`, reduces properties and retains geometry; no additional coordinate simplification is recorded. Source-side generalization still limits small territories, coastlines and local-scale interpretation.

- Existing source evidence: [v2-indian-boundary-source.json](../evidence/v2-indian-boundary-source.json); original retrieval 2026-12-15. Source size/hash are historical recorded evidence, not a new download: 2,325,694 bytes / `69a0e06e640b2d505858ae1cb63034e4677f3000b35a98e16312932b98c426b9`.
- Recomputed local `frontend/public/data/india-adm1.geojson`: **109,158 bytes**, SHA256 `6b06f45221ae0f7fef7edb2d054652b6bc1652c131dc0749a7bc03c9b1b81824`.
- Local catalog: 36 entries, 28 state / 8 union-territory classifications. Local geometry types: 33 Polygon, 3 MultiPolygon. Previously recorded vertex count 4,645; topology/holes acceptance must use the parent's current checker report rather than treating that historical count as certification.
- Gujarat's null source type and Himachal Pradesh's incorrect UT source type are corrected in catalog classification with original source types retained. These are metadata corrections, not territorial edits.
- The [Natural Earth 50m page](https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-1-states-provinces/) lists release 5.1.1 and still contains US/Canada-only prose. Neither the page title/version nor retrieval date establishes Indian feature freshness or means the pinned Git snapshot is a certified 2026 boundary release.

The [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/) permit personal, educational and commercial use, changes and dissemination without mandatory attribution; they disclaim accuracy responsibility. Preserve voluntary credit “Made with Natural Earth”, source revision and separate dataset notice. MIT application licensing does not replace dataset provenance. The [disputed-boundaries policy](https://www.naturalearthdata.com/about/disputed-boundaries-policy/) describes the default de facto viewpoint and additional worldviews. GeoLens has not established that this extracted geometry implements an India-specific worldview.

## Coverage and identifier interpretation

The [Election Commission FAQ, Q8/Q9](https://www.eci.gov.in/faq/1/6?hl=en-US) lists 28 states and 8 UTs, including Telangana, Ladakh and merged DNH/DD. Its older wording elsewhere is not used to infer every current administrative detail. [MHA's 2024–25 annual report, chapter 6](https://www.mha.gov.in/sites/default/files/AREnglish_24032026.pdf) independently lists the eight UTs. The following internal-key/name audit matches those units; this establishes named coverage, not territorial extent or code-standard equivalence.

| Internal application IDs | Catalog units |
| --- | --- |
| IN-AP, IN-AR, IN-AS, IN-BR | Andhra Pradesh; Arunachal Pradesh; Assam; Bihar |
| IN-CT, IN-GA, IN-GJ, IN-HR | Chhattisgarh; Goa; Gujarat; Haryana |
| IN-HP, IN-JH, IN-KA, IN-KL | Himachal Pradesh; Jharkhand; Karnataka; Kerala |
| IN-MP, IN-MH, IN-MN, IN-ML | Madhya Pradesh; Maharashtra; Manipur; Meghalaya |
| IN-MZ, IN-NL, IN-OR, IN-PB | Mizoram; Nagaland; Odisha; Punjab |
| IN-RJ, IN-SK, IN-TN, IN-TG | Rajasthan; Sikkim; Tamil Nadu; Telangana |
| IN-TR, IN-UP, IN-UT, IN-WB | Tripura; Uttar Pradesh; Uttarakhand; West Bengal |
| IN-AN, IN-CH, IN-DH, IN-DL | Andaman and Nicobar Islands; Chandigarh; Dadra and Nagar Haveli and Daman and Diu; Delhi |
| IN-JK, IN-LA, IN-LD, IN-PY | Jammu and Kashmir; Ladakh; Lakshadweep; Puducherry |

`sourceId` values such as `IND-3264` identify Natural Earth features. `sourceIso` is a source attribute, not proof of a current ISO assignment. Legacy `IN-OR`, `IN-CT`, `IN-TG`, `IN-UT` remain stable application keys; modern-looking aliases do not convert them into an authoritative code register. Official numeric LGD, Census and GST codes are distinct systems and must not be inferred or equated. No verified official code crosswalk is shipped. Stable source IDs and country/type/administrative-level constraints protect matching better than unrestricted name matching.

## Indian political-map standard and unresolved evidence

[DST Guidelines dated 15 February 2021](https://www.dst.gov.in/static/uploads/2025/10/09f91b3cfaabff1da35240951e0acb6b.pdf), paragraph 8(xiii), designate SOI published maps/digital boundaries as the standard for India's political maps at any scale, including national/state/other boundaries; publication by others is described subject to adherence. Their general liberalization language must not be read as proof that arbitrary openly licensed borders satisfy that provision. The [National Geospatial Policy 2022](https://dst.gov.in/sites/default/files/National%20Geospatial%20Policy.pdf), section 1.2, builds on the 2021 Guidelines; that context does not certify this dataset.

The [SOI political-map catalogue](https://surveyofindia.gov.in/pages/political-map-of-india) currently lists English 13th Edition/2026 at 1:4 million. The [SOI ABDB catalogue](https://surveyofindia.gov.in/pages/administrative-boundary-data-base-abdb-) links state/district/subdistrict data and metadata. A public listing/free map download does not by itself establish the precise machine-readable dataset's redistribution terms, effective date or equivalence with the GeoLens polygons. No SOI artifact has been substituted or traced to manufacture missing boundaries.

SOI also lists a [Geospatial Data Standards in India–2026 report](https://surveyofindia.gov.in/pages/report-on-geospatial-data-standards-in-india-2026), page marked updated 17 December 2026. The linked PDF and ABDB RAR were not accessible through the browsing tool in this review. No restricted access was bypassed, repeated bulk download attempted or report contents inferred from its title. KnowIndia pages were likewise unavailable; the primary ECI/MHA sources above support coverage. This bounded review does not establish an exhaustive inventory of all current legal instruments or jurisdiction-specific obligations.

Production acceptance requires a documented applicable SOI reference, its edition/date and usable rights; an explicit comparison covering disputed national borders, J&K/Ladakh, Arunachal Pradesh, UT enclaves/islands and state boundaries; a recorded disposition for discrepancies; and competent release review of the intended map presentation and jurisdiction. Compare base-map/country/state overlays together, since compatible individual files do not establish a compatible combined political depiction. If comparison or applicable interpretation remains unresolved, keep the political-map acceptance item blocked, with an owner and exact missing evidence. Do not silently patch claims or certify conformity from counts, labels or a render screenshot.

## Geometry and rendering acceptance checklist for parent

1. Reconcile hash, 36 unique IDs, catalog/source identity, coordinates and geometry count. Reject absent/nonfinite/out-of-range coordinates, empty geometries and rings with insufficient distinct vertices; verify closure, nonzero area and no invalid consecutive duplicates.
2. Check self-intersections, collinear overlaps, nonadjacent ring touches/crossings, holes contained in the correct outer ring and mutually valid rings/components. Separate structural validity, topology validity and legal/territorial accuracy. Bound numerical tolerances; do not claim exact robust global topology from a simple planar test.
3. Report actual holes/components from the local asset. If it contains no holes, exercise a synthetic Polygon/MultiPolygon with holes to verify renderer/validator behavior, without describing synthetic geometry as source coverage. Test disjoint islands/UT enclaves; retain component identity.
4. Investigate shared-edge gaps/overlaps using an appropriate tolerance and scale-aware baseline. Intended enclaves/disputed views and generalized coasts need explicit interpretation; area differences alone cannot establish official correctness. Do not auto-snap or invent geometry to make counts/union tests pass.
5. Exercise all five pilots, all eight UTs, Ladakh/J&K and multiple selections. Verify exact canonical matching, foreign/city/admin-level rejection, no duplicated highlights, independent visibility/fill/outline/opacity and missing-data fallback. Clearing selection must remove outlines without deleting locations.
6. Fit from actual geometry/catalog extrema, including islands and tiny UTs; test single/multiple selections, container resize and screen padding. Confirm all selected components remain visible and interactive; distinguish bounding-box midpoint from centroid or capital.
7. Verify hole transparency and MultiPolygon components in actual rendering, source notice/attribution and light/dark appearance. Keep country/state layer distinctions and the source-view caveat visible. Assess that base-map labels/lines do not imply an unverified territorial agreement.
8. Record fixture-only lazy-load/cache/retry checks, bounded bytes/vertices, selection/fit timings and mobile/desktop render evidence. Never contact public map/search services in automated tests. Preserve source bytes unless a concrete defect and reviewed correction justify a change; replacement requires new provenance/rights/conformity review.

## Workstream handoff

Source/regulatory research is complete within the stated limits. Local artifact identity and named coverage were observed directly. Freshness and SOI conformity remain unresolved; geometry/browser acceptance remains separately owned. Parent should link its actual checker/test evidence here or in the consolidated release record, without turning this checklist into a pass claim. No new test/build run was needed for this documentation-only slice and no runtime behavior was modified.
