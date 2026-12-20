# Bundled geographic datasets

Original application code is MIT. Dataset rights and source geography are separate.

- `countries.geojson`: reduced Natural Earth1:110m admin-0 countries, public domain; generalized source view, not legal/survey boundaries. Existing country maintenance evidence remains in root docs.
- `india-adm1.geojson`: Natural Earth1:50m admin-1, filtered to India at revision `ca96624a56bd078437bca8184e78163e5039ad19`;36features,109,158bytes,4,645vertices, upstream coordinates retained. Eight UT kinds curated separately from upstream descriptive errors; legacy aliases canonicalized. Public domain: [terms](https://www.naturalearthdata.com/about/terms-of-use/). No additional geometry simplification.

Full source/hash/retrieval/metadata evidence: repository `docs/evidence/v2-indian-boundary-source.json`; research `docs/designs/v2-indian-boundaries.md`; deterministic maintenance `frontend/scripts/update-indian-boundaries.py`. Source is generalized/de-facto and has not been certified against Survey of India political-map standards. A license/disclaimer does not establish political conformity. Districts and non-Indian states are not bundled and retain marker fallback. No public application deployment is authorized.
# App-owned synthetic railway fixture

`railway-synthetic.json` contains three deliberately fictional demonstration services and station records under the application's MIT license. Codes/names explicitly use Synthetic/SYN identifiers. Coordinates, clocks and distances are invented fixtures, never operational railway data or actual tracks. One station intentionally lacks coordinates; one schedule includes an overnight loop. No railway website/API was scraped or timetable downloaded to create this file. Its observation/version date is a fixture revision, not timetable validity. Dataset fetching is same-origin only and not included in the PWA data cache.
