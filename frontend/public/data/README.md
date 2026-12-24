# Bundled geographic datasets

Original application code is MIT. Dataset rights and source geography are separate.

- `countries.geojson`: reduced Natural Earth1:110m admin-0 countries, public domain; generalized source view, not legal/survey boundaries. Existing country maintenance evidence remains in root docs.
- `india-adm1.geojson`: Natural Earth1:50m admin-1, filtered to India at revision `ca96624a56bd078437bca8184e78163e5039ad19`;36features,109,158bytes,4,645vertices, upstream coordinates retained. Eight UT kinds curated separately from upstream descriptive errors; legacy aliases canonicalized. Public domain: [terms](https://www.naturalearthdata.com/about/terms-of-use/). No additional geometry simplification.

Full source/hash/retrieval/metadata evidence: repository `docs/evidence/v2-indian-boundary-source.json`; research `docs/designs/v2-indian-boundaries.md`; deterministic maintenance `frontend/scripts/update-indian-boundaries.py`. Source is generalized/de-facto and has not been certified against Survey of India political-map standards. A license/disclaimer does not establish political conformity. Districts and non-Indian states are not bundled and retain marker fallback. No public application deployment is authorized.
## Test-only railway fixtures

The app-owned MIT fictional catalog and its test provider are preserved under `frontend/tests/fixtures/`; they are no longer distributed as production public data or exposed by normal search. Invented station coordinates, overnight loops and missing-coordinate cases remain regression inputs, never operational timetables or verified tracks. Existing saved fictional references remain preserved and explicitly unavailable in normal production; no different timetable is substituted.
