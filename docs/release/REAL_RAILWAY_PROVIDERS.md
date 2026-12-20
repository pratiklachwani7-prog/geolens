# Real railway provider comparison and acceptance

2026-12-21. Owner real-data brief and [implementation plan](../plans/REAL_RAILWAY_INTEGRATION.md) supersede synthetic-only normal search. New providers were evaluated; historical blockers were not simply repeated. Public source publication remains separate from public application deployment.

| Candidate | Search/timetable/coordinates/geometry | Access/cost/client/backend | Provenance/freshness/rights assessment |
|---|---|---|---|
| Loko — selected direct client | Number/name, station search, dated station-pair enquiry, scheduled stops; embedded coordinates. GeoJSON endpoint exists | No key;4requests/second/path, stronger application-wide400ms spacing; no backend | Current December2026terms permit third-party clients. Aggregates third-party information; upstream dataset/refresh/validity/geometry license and authority unspecified. No persistent response cache or track rendering |
| Qrail — alternative, not enabled | Free plan advertises schedules/between-stations. Name/station search, coordinates and geometry contract not verified; public docs landing lacks complete contracts | Advertised₹0/100requests/day; account/key. Protected key would require minimal backend, never Vite/public config | Provider-specific display/retention/provenance/validity details need account documentation/clarification; not inferred from plan marketing |
| IRCTC TIES | Contracted train-information access | Charged/contractual; outside no-paid scope | Existing policy review retained; no entitlement/credential obtained |
| Government open timetable | Historical catalog | Public dataset, not a current enquiry feed | Catalog reports2018update; do not use as current operational schedule |
| Licensed infrastructure/OSM | Potential track network, not scheduled service association | Dataset license/processing obligations; no nationwide download | Infrastructure does not establish a train-specific path; no L3/L4claim without accepted geometry/provenance |

Primary sources inspected: [Loko product](https://devh.in/products/loko/), [API contracts](https://loko.devh.in/docs), [current terms](https://loko.devh.in/terms), [Qrail plans](https://www.qrail.in/developers), [Qrail API landing](https://api.qrail.in/), [Qrail terms](https://www.qrail.in/terms), [IRCTC policy](https://contents.irctc.co.in/en/TIES_Policy.pdf), [government catalog](https://data.gov.in/catalog/indian-railways-train-time-table). Existing policy findings were not expanded into an unpaid entitlement.

## Loko terms discrepancy and technical observations

Older indexed February2026terms say frontend-only and mention session protection. Live December2026terms, product and docs instead explicitly allow third-party clients at https://lokox.devh.in, CORS/no auth; a normal Playwright browser document request confirmed200/current wording. Python documentation requests returned403and were not retried with spoofed headers/session keys. No challenge/security bypass or contact submission occurred.

Use is limited to deliberate client enquiry; server automation/bulk collection require provider arrangement. No scraping, background polling, map-tile scan, live-position/PNR access or mass timetable expansion. The adapter sends no cookies/credentials, accepts only fixed documented endpoints, performs one request at a time, bounds responses/timeouts and never substitutes fiction. API schedule data stays in the current browser session; persisted workspaces contain train/version/stop-range/date/style references only. Unknown third-party retention rights are not treated as permission to bundle a timetable database.

One bounded12951schedule returned8stopping occurrences with8coordinates, not an independently certified operational timetable. ADI→MMCT returned nearby terminals, so the adapter reads actual from_stop/to_stop and the UI labels alternatives. A bounded12951route response was a240008byte FeatureCollection with line/station geometry; route properties report231hops/222matched and232stations including non-stopping points, with no source/license/authority fields. Geometry is deliberately not rendered or classified L4. Real station markers/straight connections use L1/L2; missing coordinates break lines. Provider data may differ from official publications; retrieval time is never a validity guarantee.

[Railway Board2026index](https://rb.indianrailways.gov.in/uploads/directorate/coaching/TAG_2026/TableNumberIndex.pdf) independently identifies12951/12952as Mumbai Central–New Delhi Tejas Rajdhani and12009/12010as the Mumbai–Ahmedabad Shatabdi pair. This corroborates service family, not every present-day stop/time/operating date. [Western Railway history](https://wr.indianrailways.gov.in/ministry/our-performance/preview/406) mentions a past Shatabdi extension, illustrating why a publication/name alone cannot certify current endpoints. No authoritative site was scraped for a replacement feed.

## Exact owner clarification draft

Use the [Loko contact page](https://loko.devh.in/contact); the agent has not sent it:

> Subject: GeoLens client enquiry — source, freshness and route terms
>
> GeoLens is a browser-local map project, with public source at https://github.com/pratiklachwani7-prog/geolens and no public app deployment yet. We use deliberate number/name/station-pair searches and selected schedules through your documented client API, without keys, polling or dataset downloads. Please confirm upstream timetable/coordinate sources and display rights, refresh cadence/effective validity, required attribution, session-only response handling and persistence of train/content-version references. What is the source/license of route GeoJSON, and is it estimated or verified service-specific geometry? Are bounded user-requested browser integration checks permitted? Please confirm any public-client usage conditions beyond the posted terms.

This is for production-source/track acceptance evidence; it is not a request to bypass restrictions. Existing current terms already support the bounded interactive client integration. Keep original M12/RAIL-M1 acceptance conditional/blocked until the recorded production-source criteria are established; working real UI does not resolve unspecified provenance/freshness.

Qrail fallback only: open [login](https://www.qrail.in/login), choose Register Here ([registration](https://www.qrail.in/register)), create a free account, select₹0Free and open My Account→API. Review full endpoint/usage documentation before generating a key. Do not paste it into chat or frontend; if this provider is chosen later, configure an ignored backend environment variable and secret-free example. No Qrail registration/key/payment is required for the selected no-key Loko client.
