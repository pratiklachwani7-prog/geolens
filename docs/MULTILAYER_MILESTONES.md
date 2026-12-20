# Multi-group and railway feature tracker

Original [sixteen milestones](MILESTONES.md):15complete, M12production railway BLOCKED. New feature milestones below are additional engineering scope, never a changed denominator. Owner rejects current aesthetics; [UAT tracker](UAT_ACCEPTANCE.md) retains personal/device acceptance separately. Antigravity redesign deferred until supplied. [Plan](plans/MULTILAYER_EXECUTION.md), [ADR](adr/003-independent-geographical-layers.md).

| ID | Acceptance | Current status / evidence |
|---|---|---|
| GRP-M0 | Existing model/render/storage/tests audit | COMPLETED: ADR003 audit, a01a68f baseline |
| GRP-M1 | Canonical shared references and independent geometry | COMPLETED locally: group-layers tests, independent map/shared marker journey |
| GRP-M2 | Five independent modes, consistent per-group colors/styles | COMPLETED locally: real five-mode/color/dash/width/fill workflows; ungrouped modes preserved |
| GRP-M3 | Bulk/direct membership, CRUD, order, fit, confirmation/recovery | COMPLETED locally: domain and browser mutation/reload/recovery checks |
| GRP-M4 | Detached saved groups and existing-library collections/interchange | COMPLETED locally: saved-groups tests; real export/import/backup/coordinate-reuse journey |
| GRP-M5 | Summaries, bounded multi-group metrics/overlap/union | COMPLETED for documented supported regional geometry: reference math and real lazy production comparison |
| GRP-M6 | Domain/import/browser/keyboard/responsive/performance verification | COMPLETED scoped group checkpoint:68Vitest+6native,39Chromium incl5new cases, dark390px+14width existing matrix,1000points/20groups; final combined140functional/48affected/12static/8installed checks pass; exact scope in report |
| RAIL-M0 | Audit normalization/graph/research | COMPLETED: ADR003; existing17synthetic cases, source decision |
| RAIL-M1 | Lawful current no-cost production provider | BLOCKED: existing rights/access/freshness prerequisites; synthetic provider may proceed |
| RAIL-M2 | Number/name/ordered station search and disambiguation | COMPLETED synthetic scope: exact number/name/canonical ordered station search, disambiguated service/range selections, loops/reverse/empty/capped/error/abort tests |
| RAIL-M3 | Service selection/ordered stops/times/station visualization | COMPLETED synthetic scope: paged ordered stops, day-offset times, nullable coordinates, keyboard shared station details |
| RAIL-M4 | Explicit L1/L2 routes; honest higher-level limitations | COMPLETED supported synthetic L1/L2 scope: gap-safe straight paths; L3/L4 and actual tracks unavailable |
| RAIL-M5 | Independent trains/shared stations/comparison/fit | COMPLETED synthetic scope: independent colors/visibility/removal, canonical shared markers, scheduled/straight metrics, incomplete-reference guard, wrapped fitting |
| RAIL-M6 | Validated railway workspace/collection snapshots | COMPLETED synthetic scope: exact source/version/range/style references, no timetable copies/fallback; collection roundtrip/invalid-L4 rejection and stale references verified |
| RAIL-M7 | Integrated map/persistence/provider failures/browser/performance | COMPLETED local synthetic scope:82Vitest+6native,140functional passes/4expected PWA skips,48final affected three-engine passes,12static and8installed Chrome/Edge passes, measured mixed1000point/20group/3train workload. Source publication/CI recorded separately in current report |

No production-data completion implied by fixture architecture. SOI/provider-capacity/physical/HTTPS/public-deployment gates remain unresolved. Learning owner checkboxes unchanged.
