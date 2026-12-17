# V2.2 bounded security and data review

2026-12-17, root self-review using security-best-practices and ponytail-review guidance; no independent audit claim. Scope: frontend React/TypeScript, import/storage/provider/map/PWA boundaries and source/data licenses. No backend/authentication exists to review.

| Item | Evidence / result |
|---|---|
| Dependencies | npm audit --json exit0, all severities0;20direct packages, lock resolution preserved, no runtime dependency added |
| Untrusted rendering | Source search found no innerHTML/dangerouslySetInnerHTML/eval/Function/document.write/postMessage sinks; React escapes labels, marker/tooltip textContent;3engine malicious-name regression passes |
| Files/storage | Known-field reconstruction, coordinate/color/schema/count limits;2MB/5000import budget, duplicate handling, CSVformula protection; actual malformed/race/storage-denial/recovery journeys pass |
| External transmission | Visible raster tiles disclose viewports to the configured provider; explicit Photon submits disclose queries. No autocomplete/batch, runtime config public; automated public tiles/search intercepted; no analytics/credentials shipped |
| PWA | Same-origin static destination/path allowlist; non-GET/query/auth/private/no-store/opaque/error/oversize excluded;80entries/512KiB each; no tile/provider/config/data/user caching; actual Chromium offline/update checks pass |
| CSP/headers | Existing meta CSP restricts origins/scripts/object/base/form; style unsafe-inline retained for Leaflet dynamic styling, no unsafe-eval. Meta CSP does not establish hosting frame-ancestors/nosniff/referrer/header policy; actual hosted headers unverified because no deployment |
| Secrets/docs | verify-repository.py reads tracked/untracked project text, common token/private-key patterns, local links and600line Markdown limit; no findings. Values are never printed on a finding. This is not a comprehensive secret detector |
| Data/fonts | Natural Earth public-domain pinned generalized geography;36units validated, no SOI political certification. Fonts carry complete SIL OFL/source/hash manifests. Real railway redistribution/freshness unresolved |

No confirmed critical/high finding remains within this bounded review. Release limitations remain provider capacity/policy, political-map conformity, actual hosting headers/device tests and unavailable railway source. Local browser storage is unencrypted and may be cleared/evicted; exports are the user's portable backup. No universal security, legal or WCAG certification is implied.
