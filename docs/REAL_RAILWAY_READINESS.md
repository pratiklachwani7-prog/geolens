# Real Indian railway integration — engineering report

2026-12-21. Baseline cb563df11672674aa642da408ca9e539310833b7, clean main. **Real enquiry implemented and observed through the app; all local verification passed; source pushed and exact hosted CI passed.** Normal Trains search no longer uses fictional services. This does not certify authoritative track geometry, timetable validity or public deployment. [Plan](plans/REAL_RAILWAY_INTEGRATION.md), [provider comparison/clarification draft](release/REAL_RAILWAY_PROVIDERS.md).

## 1–2. Selected provider and permission/provenance

Loko's current third-party client terms were confirmed from a normal browser session, resolving the older indexed frontend-only restriction. The adapter uses its fixed documented API directly with omitted credentials, no private key/backend. Server access/bulk use is not authorized by this client integration. Upstream source chain, refresh cadence/effective validity and track licensing/authority remain unspecified. References rather than timetable datasets are persisted; no real schedule is bundled as a fixture/database. See linked primary evidence and exact owner message.

Qrail's free keyed alternative was evaluated, not integrated; no paid registration/key or infrastructure. The old government catalog is historical, not a current timetable feed. Official Railway Board publication corroborates the queried train families, not each live stop/time or operating date. No restricted/internal endpoint, session-key reconstruction, challenge bypass or website scraping.

## 3–8. Actual searches, timetables, coordinates and shared map

Bounded client UI checks used the actual GeoLens production preview with only loopback and the selected railway API permitted; public tile/geocoder calls blocked. These are headless Playwright client UI checks and generated engineering observations, not owner UAT or normal CI. [Initial search evidence](evidence/real-railway/live-initial.json), [successful canonical-code/save/restore continuation](evidence/real-railway-live.json), [generated two-train capture](evidence/real-railway/live-two-trains.png).

| Actual query/check | Observed result |
|---|---|
|12951 | Mumbai Ctrl–New Delhi Tejas Rajdhani result; selected schedule8stopping occurrences/8coordinate-bearing canonical stations |
|12952 | Reverse Tejas Rajdhani result;8stopping occurrences/8coordinates |
|12009 /12010 | Ahmedabad Shatabdi /Ahmedabad–Mumbai Ctrl Shatabdi provider results; no hardcoded expected schedule/name mapping |
|Partial name Rajdhani |10provider results in the observed shortlist |
|Invalid99999999 | Zero exact numeric matches; no fictional fallback |
|ADI→MMCT,2026-12-22 |23provider candidates, with nearby BDTS/DDR alternatives explicitly labeled |
|BRC→NDLS,2026-12-22 |13provider candidates; nearby CYI/NZM alternatives distinguished |
|Ambiguous station | Broad Mumbai shortlist did not contain the smoke harness's assumed MMCT choice. The harness stopped; exact MMCT code lookup returned20ranked choices including MMCT. No terminal was silently substituted |
|Two real services | Both journeys present on one map,8deduplicated shared station markers,8common canonical station IDs, independent saved colors, plus a generated3point geographical group |
|Save/reload | Named workspace saved with exact source/content-version/stop-range/styles/retrieval references. Reload made zero automatic real-provider calls; explicit loads restored both exact versions. No timetable payload or credential stored |

The first live check intentionally remains recorded as failed at its **station-shortlist assumption**, after successful real train/name/invalid searches and map comparison. It was not a provider-error fallback or a discarded failure. The continuation used canonical code selection and passed. These two bounded client stages made10and12data requests; a separate exact-code diagnostic made1. Contract/provenance observations used5data requests and the fixture-routing incident below2. No polling/catalog expansion or repeated server API loop; dates/times reflect observations and may change.

Runtime accuracy is **L1actual scheduled station markers /L2straight geographical connections**. Gaps at missing coordinates, ordered repeats/overnight day offsets and independent layers/comparisons reuse the established engine. Non-stopping points are excluded. The route metadata reports231hops/222matched and232stations including non-stopping points, without source/license/authority fields. These are not232scheduled stops;9unmatched hops also need clarification. [Metadata evidence](evidence/real-railway/geometry-summary.json). No L3/L4track rendering, verified shared segments, live running or booking. Reported8/8coordinate coverage applies only to the two observed schedules, not every train.

Operating-day metadata is displayed without assuming every train runs daily or interpreting an undocumented bitmap. Station-pair queries carry an explicit date/provider flag. Timetable retrieval time is distinct from absent effective validity; verify with official railway enquiry before travel. Malformed/backward/ambiguous event data fails visibly instead of inventing values.

## 9. Implementation/backend/security

Existing domain/layer/map/library logic is reused. lokoProvider.ts implements train/station/pair/schedule operations, untrusted streaming JSON validation, exact numeric matching, canonical station codes, actual journey endpoints, missing coordinates, one in-flight request,400msper-instance spacing and15second timeout/cancellation. This is not an aggregate IP quota guarantee; server429remains visible and is not automatically retried. RealRailwaySearch controls explicit search→load→add and saved-reference reload, invalidating stale work. App validates cross-service station consistency before accepting a response; malformed external data cannot crash shared details or replace existing layers.

The approved Loko normalization path is explicit; arbitrary current data remains rejected. Content SHA256versions exclude retrieval time. Optional journeyDate/retrievedAt metadata is validated in the existing reference schema, with old workspaces preserved. Exact version mismatch remains unavailable, with a reviewed new selection required. Labeled synthetic demo stays opt-in, and never supplies real-provider results/errors. No automatic real fetch on workspace opening, no persistent response/user-data/railway cache, no native control/backend/key/package installation. CSP adds only the exact selected API host in HTML and static headers; all other protections/PWAbounds retained.

## 10–11. Verification and Git

| Check | Actual evidence |
|---|---|
|Unit/native |91Vitest/17files +6native pass after retrieval metadata; required old foundation cases retained |
|Real-adapter fixture journeys |21three-engine passes after service-worker fixture isolation, including320/768/1440dark axe, shared data rejection, save/restore, station/date/nearby selection and errors. Final full run includes retrieval metadata and all7real-provider cases per engine |
|Full affected browser config | 155pass/4expected PWA skips/0failure/0flaky;159scheduled, one worker. Excludes old visual matrix and3unchanged benchmark workloads per engine. Initial142pass/4skips/1WebKit fixture failure retained |
|Root/nested builds | Both final source builds pass; app153.19KB, lazy railway22.88KB, largest vendor218.21KB; unchanged512KiB/80entry shell limits |
|Static/installed browser | 12static cases pass across3engines;8installed Chrome/Edge cases pass for root/nested CSP and mixed real-adapter fixtures. Chrome159.0.8154.112, Edge159.0.4402.72 |
|Lint/format/audit/docs | Lint/format pass; audit0; bounded Markdown/local-link/common-token checks pass; final diff review recorded before commit. No dependency/lockfile change |
|Hosted CI/Git | Source419ce84ddfcef7b221422211c39793bfad5ce9a0normally pushed/matched remote; exact run50676009037success,91unit+6native/57Chromium/4static plus required gates. Final documentation checkpoint follows; own tip/remote/CI verified in final response |

TDD seams: loko-provider/loko-layers cover exact IDs, overnight loops, identity/status/size/clock/date/metadata and throttled cancellation. Browser RED→GREEN exposed missing real controls, CSP exclusion and cross-service station acceptance failure. Old synthetic tests were preserved; only the explicit-demo notice assertion moved after demo opt-in to match the new normal mode.

**Fixture-routing incident:** two local WebKit runs each escaped one post-reload fixture POST through service-worker routing and received404for invented train00007. No credentials/PNR/owner data. [Incident record](evidence/real-railway/fixture-routing-incident.json), [initial full report](evidence/real-railway/browser-before-worker-fixture-fix.json). External-provider fixture files now block service workers and assert no controller after reload; separate PWA tests preserve actual worker coverage. This changes the test harness, not production worker policy, and prevents live requests in normal CI. The corrected21case cross-engine run passed.

No independent reviewer claimed. Final diff/history/common-secret-pattern/Markdown/local-link checks passed; [actual source publication](evidence/real-railway-publication.md) records the exact observed commit/run. Prior generated fixture updates are retained separately before historical filenames are restored; no owner screenshot or unchanged benchmark improvement is invented.

## 12–15. Milestones, remaining blockers and owner action

Original status remains **15/16, V2-M12BLOCKED**. Group milestones7/7. Railway foundation7/8, RAIL-M1final production-source acceptance still blocked; real permitted-client functionality now extends M2–M7rather than replacing it with more fiction. Actual searches/map/save work, but unspecified upstream provenance and validity/refresh criteria have not been fabricated as accepted production data. No automatic milestone closure from HTTPsuccess or fixture/live smoke alone. L3/L4geometry is a separate unresolved data/rights/accuracy issue.

No login/payment is required for the selected provider. Exact remaining owner action for production-source sign-off: send the prepared [Loko clarification message](release/REAL_RAILWAY_PROVIDERS.md) through its contact page and provide the response about sources/display rights, refresh/effective validity, attribution/session handling and GeoJSONlicense/authority. No message was sent by the agent. Qrail free registration guidance is optional fallback only; never paste a key into chat/frontend/Git.

The frontend remains owner-rejected; comprehensive design awaits Antigravity documents/reviewed prototypes and explicit approval. SOI/provider-capacity/physical-device/HTTPS/deployment gates remain separate. Next development checkpoint is provider evidence reconciliation/any necessary adapter correction or the separately approved UX proposal. No public application deployment performed.
