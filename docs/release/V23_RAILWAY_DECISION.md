# V2.3 railway production-data decision

Decision date: 2026-12-19, Asia/Calcutta. Workstream A final bounded investigation.
**V2-M12 remains BLOCKED.** Preserve its synthetic foundation and propose real
railway integration as a separately gated V3 milestone. This is a source and
engineering decision, not an independent final review or a legal opinion.

## Decision and scope

No reviewed candidate established all of: authorized usable access, suitable
display/cache/redistribution terms, current dated schedules, station-coordinate
provenance, and a maintainable refresh mechanism within the approved free scope.
This does **not** mean no lawful railway source exists. An official commercial
path is documented below, but paid services are outside authorization. A public
page or published API specification alone does not grant this application's access.

Stop repeated provider research for this release. No restricted scrape, CAPTCHA,
login, operational timetable query, API purchase, bulk download or credential
handling was performed. Public documentation and one small GitHub commit-metadata
response were inspected. Failed pages were not repeatedly retried to bypass access.
Search-index extracts are labeled below; they are not a live service check.

## Existing foundation reconciled with source

- `frontend/src/features/railway/railway.ts`: exported provenance, station,
  scheduled-stop, service and journey-selection contracts; pure
  `normalizeService(unknown)` validation. Train numbers remain strings; stop
  occurrences remain ordered even when a station repeats. Explicit day offsets
  become service-relative arrival/departure minutes, including overnight travel.
  Known fields are copied after validation; bad references, chronology, distances,
  coordinates and provenance are rejected. `current` provenance is rejected
  until an approved current provider exists.
- This is a normalization contract, **not an implemented provider adapter**.
  There is no production authentication, transport, schedule fetch, refresh,
  operational station registry or authorized real timetable processing pipeline.
  Coordinates are validated, not independently certified by normalization.
- `frontend/src/features/railway/graph.ts`: deterministic Dijkstra for synthetic
  graphs, at most 1,000 nodes / 10,000 edges; explicit edge direction,
  nonnegative finite weights and disconnected-result handling. It is not a
  validated Indian track graph or actual train routing engine.
- `frontend/tests/railway.test.ts` and `railway-graph.test.ts` retain the
  **17 synthetic foundation cases**. Existing observed evidence is
  [V2 railway verification](../evidence/v2-railway-verification.md). This
  documentation-only investigation did not rerun tests or change their status.
- No runtime railway control, real dataset asset, provider adapter or backend was
  added by this investigation. Preserve all existing foundation/history.

Prior detailed design: [V2 railway feasibility](../designs/v2-railway-feasibility.md).
The source-policy clarification below supersedes its broad permission-required
summary; the implementation blocker remains independently supported.

## Source/access/rights matrix

“Unverified” means not established for GeoLens, not necessarily absent from the
provider. A license on code does not automatically license its upstream data.

| Candidate / primary source                                                                                                                                                         | Access / authentication                                                                                                                                                                                    | License, redistribution, attribution                                                                                                                                                                                                               | Provenance, freshness, reliability, coverage                                                                                                                                                                                                                                                               | Cost / rate limits                                                                                                                                                                   | Suitability                                                                                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| [CRIS NTES project](https://www.cris.org.in/loadpage?page=proNTES), [official enquiry portal](https://enquiry.indianrail.gov.in/)                                                  | Public passenger interface; no authorized GeoLens machine interface/account established. CRIS project page retrieved; enquiry portal could not be retrieved by research tool.                              | Public descriptions do not supply an application-specific API/republication/cache grant. Attribution and redistribution contract unverified.                                                                                                       | Official system describes updated schedules with public stops, arrival/departure, distance/day count and near-real-time running information. Its operational update SLA, coordinate exports and reusable route geometry remain unverified. Indian railway passenger coverage, exact exclusions unverified. | Page access is not a free API entitlement; integration fees, quotas and rate limits unverified.                                                                                      | Authoritative enquiry source; no permitted production integration established.                                                      |
| [Railway Board NTES/IPIS API document](https://rb.indianrailways.gov.in/uploads/directorate/tele_comm/ImpLetters/API_based_NTES-IPIS_Integration.pdf)                              | Search-index evidence only; PDF retrieval unavailable. Indexed cover identifies LiveStation–951, CRIS/HUB/APIS-NTES-INFO v1.0 dated 18-Oct-2021. No endpoint invoked.                                      | A published integration specification is not an open-data license or client registration. Redistribution/attribution unverified.                                                                                                                   | Official institutional integration evidence, principally live-station enquiry; no verified full timetable/coordinate/track export or present SLA.                                                                                                                                                          | Auth mechanism, price and limits unverified from retrieved evidence.                                                                                                                 | Does not justify guessing endpoints or using institutional APIs.                                                                    |
| [IRCTC TIES Policy](https://contents.irctc.co.in/en/TIES_Policy.pdf), edition 2025 v2.1, effective 20-09-2025                                                                      | Official nine-page PDF retrieved. Registration, approval and signed agreement precede integration (§15.2). No application submitted.                                                                       | Contractual service, not an open dataset; §15.7 restricts third-party API/service sharing. Bulk redistribution/cache permission unverified. Logo approval required (§15.6).                                                                        | Dated train schedules are listed (§2.4); no verified station-coordinate/actual-track export or numerical freshness SLA.                                                                                                                                                                                    | Paid: general web integration ₹10 lakh and annual minimum ₹5 lakh, plus taxes; ₹0.25/enquiry plus taxes and ₹5 lakh security deposit (§§6,9,12). Numerical request quota unverified. | Credible authorized commercial route, incompatible with approved no-paid-services scope.                                            |
| [data.gov.in timetable catalog](https://data.gov.in/catalog/indian-railways-train-time-table), [portal terms](https://data.gov.in/terms-of-use)                                    | Non-www URL research rendering returned “No Result Found”; www retrieval unavailable. Search extract lists catalog/API/ZIP and two resources but no usable resource verified. API key/limits not obtained. | Portal identifies GODL-India for published datasets. Exact resource identity, complete license conditions and attribution must accompany any selected file; no file was selected. NDSAP is catalog policy metadata, not proof of current validity. | Search extract: Ministry of Railways; published 07-Aug-2015, updated 24-Jan-2018. Direct rendering has placeholder date, so not a valid freshness signal. Arrival/departure, route/distance and endpoint coverage described; complete current service coverage/coordinates unverified.                     | Public catalog; selected download/API entitlement, quota and operational SLA unverified.                                                                                             | Possible official archival candidate; no current retrievable production dataset established.                                        |
| [DataMeet railways](https://github.com/datameet/railways), [pinned README](https://raw.githubusercontent.com/datameet/railways/e0c538a1e41ae5eace454d2818902e1065608e16/README.md) | Public static repository; README/schema inspected, no nationwide JSON download. No dataset login.                                                                                                          | Publisher declares CC0. Upstream collection/rights chain remains unverified; retain provenance/credit even for a future permitted archival demo. No conclusion of illegality is made.                                                              | Station points, train names/numbers, geometry and stop/time/day fields documented. Latest commit independently rechecked as 08-Aug-2016; no operational freshness/SLA or current nationwide completeness. Train LineString schema does not certify actual track alignment.                                 | No purchase; normal hosting limits apply, not a contracted enquiry quota/SLA.                                                                                                        | Historical research only; not current train information. Existing provenance uncertainty blocks bundling a sample for this release. |
| [OpenStreetMap copyright/license](https://www.openstreetmap.org/copyright)                                                                                                         | Permitted extracts or provider-approved queries; no extracts/queries executed here.                                                                                                                        | ODbL; credit OpenStreetMap contributors and meet applicable database/share-alike duties. MIT application licensing does not replace dataset obligations.                                                                                           | Community station/track mapping, variable dates/completeness. Infrastructure does not establish train numbers, stop sequence, dated schedules or which actual track a service uses.                                                                                                                        | No data-license purchase; host/query quotas and production service access are separate and unverified.                                                                               | Potential future station/track input only, not a timetable provider or sufficient M12 solution.                                     |

## Primary evidence and important corrections

The [CRIS NTES description](https://cris.org.in/loadpage?page=proNTES) establishes
that genuine schedule/day-count information exists. It does not establish an
unrestricted public data API. The LiveStation document was encountered through
the official Railway Board search index; its cover metadata is the extent of
the verified specification evidence, not an assertion that its API is usable.

IRCTC's retrieved [TIES policy](https://contents.irctc.co.in/en/TIES_Policy.pdf)
is substantially stronger evidence than third-party “IRCTC API” advertising.
Its service terms do not establish permission to redistribute a static timetable
bundle. The restriction concerns API/service sharing; do not expand it into an
unsupported claim that all possible display of contracted responses is forbidden.

The [Railway Board copyright policy](https://rb.indianrailways.gov.in/policies/copyright-policy)
search extract permits accurate reproduction with prominent acknowledgment,
subject to misleading-use and explicitly identified third-party exceptions.
Direct page retrieval was unavailable. This differs from the older feasibility
note's permission-required summary. **Do not treat all railway website material
as categorically prohibited.** Equally, general webpage reproduction wording
does not by itself authorize automated enquiry access, certify a current complete
schedule dataset, or settle contractual service/cache restrictions. A dated
official timetable publication could merit a separate file-specific review if
actually supplied; it was not obtained or selected here.

The data.gov search extract and direct rendering disagree. The 2018 update is
catalog evidence, not a 2026 timetable certification. The absence of a resource
in this tool is not proof that the government has no downloadable dataset.

Bounded [GitHub metadata query](https://api.github.com/repos/datameet/railways/commits?per_page=1)
returned head `e0c538a1e41ae5eace454d2818902e1065608e16` and timestamp
`2016-08-08T07:20:00Z`. The primary README reconfirms CC0 and its sample schema.
An old publisher license label alone does not resolve upstream rights or service
freshness. Existing research already records the unavailable collection blog
and author discussion; repeating that failed fetch would not resolve the blocker.
No third-party API marketing claim was promoted to authorized-source status.

## Formal V3 prerequisite and acceptance gate

Resume a separately tracked **V3 railway-data milestone** only when a concrete
provider/resource package is available with all of the following:

1. Provider authority and written/public terms covering GeoLens display,
   redistribution or response-only use, caching/offline behavior, retention,
   attribution, derived geometry and termination. Identify any third-party rights.
2. A usable documented delivery mechanism, permitted sample and authentication
   model; confirmed no-cost entitlement within current scope, or separately
   authorized scope/budget change before any paid commitment. Keep secrets out of
   frontend runtime configuration and public history; review architecture if a
   protected credential would require a backend.
3. Dated timetable validity and timezone, refresh cadence, observed update time,
   stale/missing/cancelled-service behavior and demonstrable coverage. A recent
   download date alone is insufficient.
4. Identifiable station codes and coordinate provenance; train number/name and
   service identity; ordered stop occurrences, explicit day offsets, null endpoint
   events and independently checked sequences. Cover repeated station visits.
5. An independently licensed and versioned geometry source if geometry is used.
   Do not silently synthesize missing track connectivity or infer a train's route
   from a shortest path. Document source gaps and route-accuracy level.
6. Bounded adapter/security/licensing design, RED/GREEN contract tests using a
   permitted fixture, then root integration verification. Preserve the existing
   synthetic tests; they complement, rather than substitute for, real-provider
   interoperability/freshness tests. Never make routine CI query a live service.

Route labels remain: level 1 scheduled station markers; level 2 geographical
connections between scheduled stops; level 3 estimated network path; level 4
provider-verified actual service geometry for a dated service. Live tracking
requires its own authorized live source and is not implied by any of these.

## Separate core release-scope proposal

Allow the verified **core geographic explorer** to reach its release-candidate
acceptance independently of blocked railway data: five destinations, local
places/groups/workspaces, import/export/recovery, geographic visualization and
measurements, licensed boundary layers, responsive accessibility and the verified
PWA behavior, subject to their existing release limitations and final checks.

Exclude runtime train search, train selection, schedules, live movement and
claimed railway routing from this core release. Keep no nonfunctional railway
controls in the user flow. Preserve the source-only synthetic foundation and its
learning material for V3. Describe M12 as blocked and explicitly excluded from
core runtime scope; do not remove it from the original denominator or relabel
the milestone complete merely to improve the completion percentage.

This proposal does not authorize deployment, paid resources or release/tag
creation. Root owns shared milestone/release trackers and runtime verification.
No application/script/test/shared-tracker/Git file was edited for this decision.
