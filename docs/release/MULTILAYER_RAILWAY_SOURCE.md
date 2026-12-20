# Railway source decision — multi-layer continuation

2026-12-20 bounded delta review. Original M12 and new RAIL-M1 remain **BLOCKED**. No paid subscription, scraping, credential, real timetable download or public-provider automated test was used. Existing [V23 source decision](V23_RAILWAY_DECISION.md) and [foundation research](../designs/v2-railway-feasibility.md) remain authoritative background.

## Fresh observations

- [IRCTC TIES policy PDF](https://contents.irctc.co.in/en/TIES_Policy.pdf),9pages, Edition2025v2.1 effective20September2025, still describes contracted/charged access. Section2.4 covers train schedules; section15.7 constrains sharing. Public availability of the policy establishes neither a free service contract nor redistribution/persistence rights for GeoLens. No contract or credentials are present and paid resources are outside scope.
- [DataMeet railways](https://github.com/datameet/railways) commit metadata was refreshed via read-only `gh api repos/datameet/railways/commits --method GET -f per_page=1`. Latest observed commit `e0c538a1e41ae5eace454d2818902e1065608e16`, dated2016-08-08T07:20:00Z. An old repository/license is insufficient evidence of current train-specific schedules, matching stop occurrences, service validity and track accuracy. No nationwide dataset was fetched again.
- Railway Board reproduction/acknowledgment rules and exceptions retain the nuanced interpretation in the V23 decision; do not infer a categorical ban on all factual railway information. Conversely, a visible timetable page alone does not establish API access, automated use, currentness or storage/redistribution terms.

No newly accepted lawful, current, no-cost production provider was established by this review. Stop repeated equivalent searches/retries; continue the approved synthetic architecture.

## Implemented alternative

`frontend/public/data/railway-synthetic.json` is original app-owned MIT fictional data: three synthetic services, four canonical synthetic stations, a repeated visit, two services sharing a number, overnight timing and one explicitly unknown coordinate. Every service/station and the UI identify the synthetic status. Fixture observation2026-12-20 is not operational timetable validity. The adapter accepts only the declared fictional source/version. No real train/track/live claim.

The explorer supports search, independent selection, L1known markers/L2straight connections, comparisons and reference-only collections. Missing coordinates split routes; stale exact catalog references remain unavailable without substitution. Existing graph/Dijkstra foundation is synthetic and is not exposed as a scheduled train route. No L3/L4 production geometry.

## Unlock package

Production integration needs one source package with identifiable owner/provider, permitted access method and no-cost entitlement, explicit application display/redistribution/persistence terms, required attribution/license, a small representative sample, canonical station/service IDs, ordered occurrences, timezone/day offsets, coordinate provenance, timetable validity/observation/refresh plan and failure/version semantics. A production-source review must establish these facts before implementing an adapter or changing M12/RAIL-M1. A protected credential would justify a separately designed backend; it must never enter frontend config.

No owner login/payment action is currently requested. If the owner has a permitted current source, supply its terms and sample through the project; otherwise retain the clearly fictional demonstration. Frontend design work separately awaits the promised Antigravity analysis and scoped UX instructions. Public hosting still needs separate approval and all existing release gates.
