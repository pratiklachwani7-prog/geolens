# V2 railway feasibility and bounded design

Review date: 2026-12-15. Status: research/design complete and a pure **synthetic normalization/graph prototype implemented and focused-test verified** after frontend migration `2f998de`. No real provider, runtime train-search panel, current timetable or live-train feature is claimed. The owner approved this research and a bounded lawful prototype, not restricted scraping, paid access or a nationwide routing system.

## Decision

Current Indian Railways timetable integration is **blocked by an unverified current, redistributable, technically usable data source**. Complete the data contracts and a deterministic synthetic normalization/graph prototype instead of presenting fabricated schedules. A real dataset being visible on a website does not establish API access or redistribution permission. No railway API request, CAPTCHA interaction, authenticated scrape or nationwide download was performed.

An old openly declared dataset is a possible future **historical** demonstration, not evidence of current services. DataMeet declares CC0, but its upstream collection provenance needs examination and its last observed repository commit is from 2016. Its linked collection blog could not be retrieved (connection closed); a [2019 public post by the collection author](https://www.mail-archive.com/datameet%40googlegroups.com/msg05812.html) describes station coordinates as scraped. This does not prove the archive is unlawful, but neither the README license label nor current portal availability resolves upstream schedule rights. No real-data subset was bundled under that uncertainty. Do not silently promote an archive into a live timetable.

## Source evaluation

| Source and primary link                                                                                                                                                                              | Access, cost and rate limits                                                                                                                                                                            | Rights / freshness / coverage                                                                                                                                                                                                                                                                                             | V2 result                                                                                                                                                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Ministry of Railways website policy](https://indianrailways.gov.in/footer/terms-of-use) and [official railway enquiry](https://enquiry.indianrail.gov.in/)                                          | Public pages; a supported reusable schedule API and quota were not established. No credentials or paid agreement obtained                                                                               | The policy search result states reproduction needs permission and acknowledgement; third-party material needs its rights holder's permission. An accessible enquiry page is not a bulk-data contract                                                                                                                      | Do not scrape or redistribute timetable responses. Obtain explicit suitable permission/API contract and current validity before integration                                                       |
| [Indian Railways Train Time Table, data.gov.in](https://www.data.gov.in/catalog/indian-railways-train-time-table)                                                                                    | Catalog is public; catalog API/ZIP links are shown, but fetched resource listing did not expose usable individual resources. No API key requested, no undocumented endpoint used; quota not established | Ministry contributor, released under NDSAP; displayed publication 2015-08-07 and update 2018-01-24. Specific downloadable resource/license/version must be checked, not inferred from catalog name. The fetched page also carries a sandbox caveat                                                                        | Candidate official historical source; current usable download and current service validity remain unverified. Not selected for production                                                         |
| [DataMeet Indian Railways repository](https://github.com/datameet/railways), [source README](https://raw.githubusercontent.com/datameet/railways/e0c538a1e41ae5eace454d2818902e1065608e16/README.md) | Public static GitHub files, no API key; use normal GitHub limits and pinned revision, not an operational API. Metadata inspected without downloading the large files                                    | Publisher explicitly declares CC0. Observed head `e0c538a1e41ae5eace454d2818902e1065608e16`, dated 2016-08-08. Collection provenance/current validity not independently established. Repository covers station points, train geometry and stop records; source schema alone does not prove geometry follows actual tracks | Potential archival candidate only. Not bundled as a current schedule or verified actual route. A narrowly selected historical sample needs a documented provenance decision before redistribution |
| [OpenStreetMap railway tagging](https://wiki.openstreetmap.org/wiki/Tag:railway%3Drail), [license](https://www.openstreetmap.org/copyright)                                                          | Open data extracts or permitted bounded queries; no provider/query entitlement inferred from the license. No extract or repeated Overpass requests downloaded                                           | ODbL attribution/share-alike duties; mapped rail geometry/station identifiers vary in completeness and date. Track infrastructure does not establish which track a specific train takes or its current timetable                                                                                                          | Future geometry candidate; requires bounded extract, topology/source-date validation and station snapping. Not a current timetable source                                                         |
| [Trains at a Glance official publication announcement](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=1963643&lang=2&reg=48)                                                                    | Public announcement/PDF-style publication; no reusable API quota, service contract or current machine-readable feed established                                                                         | Official announcement demonstrates publication of timetable information; it does not independently grant machine extraction/redistribution or verify the present schedule                                                                                                                                                 | Reference for manual verification after a permitted source is selected, not an automatic source                                                                                                   |
| [Third-party runs dataset example](https://huggingface.co/datasets/yadavsaurabh/indian-railways-runs)                                                                                                | Dataset card reports a large scraped collection; no small approved API or provider contract. No download performed                                                                                      | The card attributes collection to a third-party live-status cache. Dataset packaging/license does not establish upstream access/redistribution rights. Tens of GB are inappropriate for this bounded cycle                                                                                                                | Rejected for this cycle: upstream permission uncertainty, resource cost and live-data implications                                                                                                |

DataMeet metadata observed via GitHub API: `stations.json` 1,864,683 bytes, `trains.json` 14,768,598 bytes and `schedules.json` 82,174,280 bytes. Only metadata and the 2,209-byte README were inspected. No broad download was necessary to establish the blocking freshness/provenance issues.

A new current source must document: exact dataset/API URL, provider identity and contact, explicit permitted uses/redistribution, attribution, snapshot/validity interval, train/station coverage, day/calendar semantics, rate/cache limits, credentials policy, cost and reliability. These facts are currently unresolved, not guessed. Secrets must stay on a backend if a provider later requires them; that would trigger a minimal separate server design rather than embedding a private key in frontend config.

## Modular data contract

Contract fields below describe the design interface. Implemented fields are in `frontend/src/features/railway/railway.ts`; optional validity/calendar and route-geometry fields remain future design and are not fabricated backend endpoints.

```ts
type Provenance = {
  sourceId: string;
  sourceUrl: string;
  license: string;
  datasetVersion: string;
  observedAt: string;
  validFrom?: string;
  validUntil?: string;
  kind: "synthetic" | "historical" | "current";
};
type Station = {
  id: string; // source namespace plus station identifier
  code: string; // preserve spelling and leading zeros when present
  name: string;
  lat: number;
  lon: number;
};
type Train = { id: string; number: string; name: string };
type Stop = {
  sequence: number; // identifies an occurrence, not merely a station
  stationId: string;
  arrivalMinutes: number | null; // elapsed from service day zero
  departureMinutes: number | null;
  distanceKm: number | null; // provider's cumulative rail distance, not Haversine
};
type TrainService = {
  id: string;
  train: Train;
  stops: Stop[];
  provenance: Provenance;
  operatingDays?: number[];
};
type RouteGeometry = {
  level: 1 | 2 | 3 | 4;
  sourceVersion: string;
  geometry: GeoJSON.Geometry | null;
  missingSegments: number[];
};
```

`Train` identity and a dated `TrainService` are distinct: the same number may have changed schedules, directions or validity periods. Repeated station occurrences remain separate ordered stops. Do not key the stop list by station code. A station's name is descriptive, not a reliable unique identity.

Normalize explicit day offset plus `HH:MM` into elapsed service minutes: day-zero `23:50` is 1,430; day-one `00:10` is 1,450. Reject invalid times, missing day semantics, backwards event order, negative/decreasing cumulative distance, duplicate stop sequence, missing station references and invalid coordinates. Source/destination may have null arrival/departure respectively; do not invent times. Null differs from midnight. A train number remains a string.

## Provider seam and error semantics

```ts
interface RailwayProvider {
  metadata(): Provenance;
  searchTrains(query: string, signal: AbortSignal): Promise<Train[]>;
  getService(id: string, signal: AbortSignal): Promise<TrainService>;
  getStations(ids: string[], signal: AbortSignal): Promise<Station[]>;
}
```

A fixture adapter and an eventual permitted provider adapter can satisfy this interface. Search returns candidates; the user selects one. Cancellation/stale-response protection follows the existing geocoder pattern. Provider unavailable, rate-limited, malformed, expired, missing-coordinate and unknown-service failures stay explicit. No synthetic fallback is substituted into a failed real-data query. A fixture is labeled synthetic at its creation, transport and eventual UI boundary.

Future panel interface: `onLoad(selection: RailwayJourneySelection)`, where the implemented selection contains the normalized `service` (including stations, ordered stops and provenance) and `accuracyLevel: 1 | 2`. Passing only ordinary workspace `Place[]` loses loops because normal location duplicate prevention collapses repeated coordinates. A service selection must not silently rewrite V1 workspace duplicate semantics. The parent map coordinator can draw edges from stop occurrences and markers from unique station IDs after a real provider or explicitly labeled fixture view is designed. No such panel was added in this slice.

## Route accuracy levels

| Level | What is evidenced                                                              | Label and forbidden inference                                                                 |
| ----- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| 1     | Station coordinates and ordered scheduled-stop list from a versioned source    | “Scheduled station markers”; no tracks or live train movement implied                         |
| 2     | Geographic connections between ordered stops                                   | “Geographical connections between scheduled stops”; never exact track or rail travel distance |
| 3     | A computed path through a licensed, validated railway graph                    | “Estimated network path”; connectivity/shortest cost does not prove that train uses it        |
| 4     | Provider/authoritative verification tying the dated service to actual geometry | “Verified service route” only within documented provenance, validity and coverage             |

Synthetic graph tests are neither level-3 evidence about India nor a railway routing feature. No live tracking level is offered. Missing track segments must remain missing rather than connecting them with a plausible-looking claimed route.

## Future bounded graph design

Use track junction/endpoints as nodes and permitted track segments as edges. Preserve geometry, source ID/date, direction/access constraints and a nonnegative cost such as verified segment length. Stations must be snapped with a distance/tolerance and ambiguity report; nearby tracks may be disconnected, on a different gauge, or serve a different platform/direction.

An adjacency list gives O(V+E) graph storage. A small deterministic Dijkstra prototype can use an O(V²+E) implementation; replace with a heap O((V+E) log V) only if actual workloads justify it. Negative/NaN weights are invalid. A disconnected route returns unavailable. Equal-cost alternatives require deterministic tie handling, not claims of operational preference.

A* is researched only: Haversine distance is an admissible length heuristic only when every usable edge cost is at least the corresponding geodesic lower bound and costs represent compatible nonnegative distance units. Speed/time penalties, missing topology, tunnels and source-specific costs need another proof or a zero heuristic. Never assume a general arbitrary weighted graph admits a geographic heuristic.

## Internal review and executable bounded plan

1. Preserve V1 behavior and wait until the frontend directory migration is verified.
2. Implement normalization contracts and an isolated synthetic graph module only after source ownership is coordinated. No runtime provider integration or backend is required for this fixture-only slice.
3. RED tests: explicit overnight day offsets, repeated station visits, null endpoints, leading-zero identifiers, chronological/distance failures, bad coordinates, missing stations; graph alternate path, disconnected nodes and invalid weights.
4. GREEN: smallest pure validation/normalization and bounded path implementation, no network dependency.
5. Verify focused tests, type/lint and existing regressions. Add exact implemented paths and evidence only once they exist. No train-selection UI or real timetable claim unless a suitable permitted source is established.
6. Record real-data blocker and continue independent GeoLens workstreams. Do not make this blocker halt performance, state boundaries, spatial tools or local workspaces.

## Implemented bounded slice and verification

- `frontend/src/features/railway/railway.ts`: public `normalizeService(unknown)` validates/copies known fields, explicit day offsets, bounded station/stop arrays, station references/uniqueness, increasing stop sequence, chronological events, nondecreasing known distance, provenance date and HTTPS source URL. `current` claims are explicitly rejected while no current provider is approved. Normalizing historical metadata does not grant its source rights or establish freshness.
- Exported `RailwayService`, `RailwayStation`, `ScheduledStop`, `RailwayProvenance` and `RailwayJourneySelection` preserve source identifiers and repeated occurrences. No shared workspace type/storage schema is changed.
- `frontend/src/features/railway/graph.ts`: public `shortestPath` implements deterministic array-based Dijkstra for at most 1,000 nodes / 10,000 edges. Invalid/nonfinite/negative weights, duplicate/missing nodes and budget violations are rejected; directed edges default to one direction, bidirectionality is explicit. A disconnected result is null.
- `frontend/tests/railway.test.ts` and `frontend/tests/railway-graph.test.ts`: **17 focused tests passed**, single worker. Explicit unimplemented-function REDs and assertion-level validation REDs were observed before GREEN. Scoped ESLint and Prettier passed. Exact commands/evidence: [V2 railway verification](../evidence/v2-railway-verification.md).
- No dependency, network adapter, timetable dataset asset, backend, runtime train panel or graph-based India route was introduced. Current/real timetable UI remains blocked by the unresolved rights/current-provider requirements above. The parent coordinator owns full integrated type/build/browser verification.
