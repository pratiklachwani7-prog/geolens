# V2.3 external-provider readiness

Reviewed 2026-12-19 (Asia/Calcutta), Workstream D. Scope: source inspection and primary-policy research, not a load test, legal certification, deployment approval or provider integration change. No live tile/geocoder request was made. Documentation pages were retrieved; no service account, key, subscription or backend was created.

**Decision:** default configuration is suitable for a controlled local demonstration with very occasional manual search. Recurring small public and broader public usage are **not established as ready**. Photon demo capacity/permission is the clearest blocker; browser responsiveness and successful fixture tests do not establish hosted service capacity. Source repository publication is separate from application deployment.

## Evidence and current behavior

Primary sources checked on the review date:

- [OSMF Standard raster tile policy](https://operations.osmfoundation.org/policies/tiles/).
- [Photon upstream README, demo-server terms and requirements](https://raw.githubusercontent.com/komoot/photon/master/README.md).
- [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/).

Local evidence: [provider inventory](../DATA_PROVIDERS.md), [runtime configuration](../../frontend/public/config.json), [Photon adapter](../../frontend/src/providers/photon.ts), [map renderer](../../frontend/src/map/MapView.tsx), [document CSP/referrer policy](../../frontend/index.html), [service worker](../../frontend/public/sw.js), [font source/hash manifest](../../frontend/public/fonts/SOURCES.json), and separate [Bricolage Grotesque](../../frontend/public/fonts/bricolage-grotesque-OFL.txt)/[Figtree](../../frontend/public/fonts/figtree-OFL.txt) licenses. Historical inventory wording saying no state data is bundled is superseded by that inventory's V2.2 additions and [dataset notice](../../frontend/public/data/README.md).

| Source / access | Terms, public/commercial use and attribution | Rate/capacity, cost and authentication | Cache/offline, failure and privacy |
| --- | --- | --- | --- |
| OSM Standard HTTPS raster endpoint; directly requested by Leaflet | Interactive use conditional on policy; visible linked OSM credit required. Commercial continuity unguaranteed. | No published numeric allocation/SLA; donation-funded, no key or configured charge. Blocking possible. | Honor HTTP cache; no bulk/prefetch/offline download. Valid browser Referer required. Viewport/IP reach OSMF; do not transmit confidential data. See tile policy above. |
| Photon komoot public demo, manual HTTPS queries | README allows **very occasional searches**; other workloads need an owned instance. Apache-2.0 software licensing does not grant demo capacity. OSM-derived results retain separate data responsibilities; keep OSM credit visible. | No numeric production quota or availability guarantee stated. No configured key/fee; no commercial/public SLA established. | GeoLens has a 100-query session-memory cache, not shared/offline service storage. Queries/IP/origin reach operator; credentials omitted. Timeout/429/error requires user action; no background retry. |
| Bundled Natural Earth admin-0 and Indian admin-1 | Public domain, including commercial redistribution/modification; credit optional upstream and retained here. Rights do not certify geographic or political suitability. | No runtime upstream request/quota/key/fee; delivery consumes chosen static host capacity. | Local files, not service-worker dataset cache. Data load failure reports unavailable geometry/marker fallback. Origin host sees asset requests, not selected place coordinates in dataset URLs. |
| Bundled unmodified Bricolage Grotesque/Figtree Latin WOFF2 | SIL OFL 1.1 permits embedding/bundling, including commercial apps, with copyright/license retained. No standalone font sale; modified reserved-name conditions apply. App MIT does not replace OFL. | No runtime Google Fonts/CDN call/key/fee. 97,992 bytes total before transfer compression; static-host capacity applies. | Bounded shell worker may cache fonts; ordinary font fallback if unavailable. No runtime font-origin tracking. Source URLs identify provenance, not runtime dependencies. |
| Leaflet and installed client packages | Leaflet BSD-2-Clause; retain distribution notices. Libraries provide rendering, not hosted map/search rights. | Static bundled code; package registry is development tooling, not a runtime map service. | Hosted with application; no library-operated runtime endpoint identified in reviewed flow. |
| Railway | **Blocked**: no approved current production source. [Research](../designs/v2-railway-feasibility.md) and [verification](../evidence/v2-railway-verification.md). | No quota, tariff, key or capacity accepted. Synthetic fixtures establish none. | No live train/track service integrated; production rights, provenance and freshness remain unresolved. |

OSM-specific implementation review: the exact standard endpoint and linked credit are present. Leaflet uses `updateWhenIdle: true`, `keepBuffer: 1`; source adds no bulk downloader. Browser HTTP caching remains independent of the worker. The document uses `strict-origin-when-cross-origin`. Actual hosted headers and unobscured credit still require deployment acceptance; OSM policy expressly says source inspection alone is insufficient. A host override, proxy or restrictive browser can change observed behavior. No live validation is claimed.

Photon-specific implementation review: explicit submissions, minimum 1.2-second spacing per adapter instance, six requested results, 12-second timeout, 250-character query maximum and bounded response validation. Cache is lost on reload and does not deduplicate traffic across browsers. Per-browser spacing is an interaction guard, **not an aggregate service allowance**. Search-as-you-type support in Photon software does not authorize autocomplete against its demo. README recommends Java 21+ and approximately 95 GB planet data/64 GB RAM for smooth operation; global self-hosting is unsuitable for this constrained machine.

The worker bypasses cross-origin requests, query strings, configuration, datasets and user data; it only handles scoped shell/scripts/styles/fonts/icons. Therefore shell offline support does not promise offline basemaps or geocoding. Local workspace import, coordinates and calculations need no geocoder. Map tiles can still reveal the viewport around imported/private points when the online basemap is selected. Workspace storage/export is local and unencrypted; that is distinct from external-service privacy.

## Explicit aggregate demand model

Planning assumptions, not measured analytics or provider commitments:

- One user has two sessions/day; each session opens six substantially different viewports (initial view plus five pan/zoom views).
- Each viewport needs 24 raster tile references on a representative desktop. Overlap and warm browser cache satisfy 50%; 12 requests/view remain. This is a simplifying estimate, not Leaflet's exact request algorithm. First-use cache, mobile dimensions, DPR, interaction speed and zoom change it.
- Each session makes four explicit search submissions; 25% hit that adapter's session cache, leaving three network queries. No shared cache, automatic batching or background retries assumed.
- Illustrative transfer: 30 KiB/tile and 5 KiB/search response; actual compressed bytes vary. Hosting assets/datasets, conditional 304 traffic and protocol overhead excluded. Viewport count includes map visits across all destinations because the shell keeps one map mounted.

Formulas: tile requests/day = users × 2 × 6 × 24 × 0.5 = users × 144. Search requests/day = users × 2 × 4 × 0.75 = users × 6.

| Daily users | Sessions | Viewports | Tile requests/day | Search requests/day | Illustrative tile transfer/day | Search transfer/day |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 10 | 20 | 120 | 1,440 | 60 | 42.2 MiB | 0.29 MiB |
| 100 | 200 | 1,200 | 14,400 | 600 | 421.9 MiB | 2.93 MiB |
| 1,000 | 2,000 | 12,000 | 144,000 | 6,000 | 4,218.8 MiB | 29.30 MiB |

Sensitivity: zero tile-cache hits doubles tile counts to 2,880/28,800/288,000; zero search-cache hits raises queries to 80/800/8,000. Twice the viewports doubles tiles. These scenarios are neither ceilings nor entitlements. Daily averages hide bursts: 100 simultaneous uncached viewports at 24 tiles each can initiate roughly 2,400 tile requests before subsequent interaction; 100 simultaneous manual submissions can initiate 100 searches despite each browser respecting its throttle. Do not load-test shared public endpoints to validate this model.

Even the 10-user recurring model implies 60 demo searches/day; the README gives no basis to label that very occasional or approved. No scenario is certified supported. Static-host bandwidth/free-tier limits must be evaluated independently by the deployment workstream; no zero-cost hosting capacity is assumed.

## Release decision and smallest compliant path

| Intended use | Assessment with current defaults | Required next evidence or scope change |
| --- | --- | --- |
| Controlled local demonstration | Suitable with constraints | Prefer examples/local grid/coordinates; live manual searches only very occasionally. Keep notices and external-data disclosure. Automated tests remain fixture-only. |
| Recurring small public application | Not established as ready | Resolve search service permission/capacity or remove external search from that release. Verify real hosting referrer/cache/attribution behavior and choose acceptable service-failure expectations. A small audience is not a numeric exemption. |
| Broader public application | Not ready | Aggregate demand/burst budgets, permitted provider capacity, failure controls and hosting acceptance required. No existing default provides a production allocation. |

Smallest no-paid-service/no-heavy-backend proposal: a deliberately local-data release using existing examples, coordinates, local import/export and local grid; explicitly disable remote geocoding and remote basemap by release policy. This retains useful spatial exploration without outsourcing unknown demand. **Not implemented**: current config cannot reliably express disabled providers; absent/invalid URLs fall back to live defaults. A future small change needs explicit enable/disable settings and UI explanation, with tests ensuring zero external requests when disabled. Merely editing URLs to an invalid value is unsafe. This is a reduced product scope, not full online-map production readiness, and still needs boundary/device/hosting acceptance tracked elsewhere.

If online functionality is required, keep the direct-browser adapter architecture only after selecting a compatible service with documented permission, aggregate allowance, CORS, privacy, attribution and tolerable failure terms for the modeled workload. Existing configurable URLs reduce migration cost, but CSP must permit new origins and attribution must match their terms: the current renderer always labels OSM. Do not select an unreviewed free endpoint, treat an API key as private in runtime JSON, or silently proxy requests to hide identity. No free replacement is certified by this review. Any paid plan or heavy self-hosting requires separate authorization; neither is necessary for the reduced local-data path.

Acceptance owner must record: intended audience and feature scope, chosen service/terms date, explicit quota or operator agreement where needed, burst assumptions, expected outage behavior, privacy text, contact/attribution, actual hosted header/cache verification, and re-review trigger when traffic or policy changes. No operator contact was sent in this workstream. Railway and Indian boundary conformity remain separate blockers; see linked research. This review supplies a production decision, not a declaration that those blockers are closed.

## Verification performed

Read actual config/adapter/renderer/worker/font notices and primary policy pages; checked arithmetic locally and local Markdown links/line count. No runtime code changed, so no browser/build/load test rerun is necessary for this document. This is a separate agent's provider review for the coordinating agent, not an external legal/security certification. Final integration/publication evidence belongs in the coordinating release tracker.
