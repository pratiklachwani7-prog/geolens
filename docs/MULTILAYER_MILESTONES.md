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
| GRP-M6 | Domain/import/browser/keyboard/responsive/performance verification | COMPLETED scoped group checkpoint:68Vitest+6native,39Chromium incl5new cases, dark390px+14width existing matrix,1000points/20groups; final combined cross-engine/railway verification follows |
| RAIL-M0 | Audit normalization/graph/research | COMPLETED: ADR003; existing17synthetic cases, source decision |
| RAIL-M1 | Lawful current no-cost production provider | BLOCKED: existing rights/access/freshness prerequisites; synthetic provider may proceed |
| RAIL-M2 | Number/name/ordered station search and disambiguation | PENDING; synthetic scope authorized |
| RAIL-M3 | Service selection/ordered stops/times/station visualization | PENDING; synthetic scope authorized |
| RAIL-M4 | Explicit L1/L2 routes; honest higher-level limitations | PENDING; no verified actual tracks |
| RAIL-M5 | Independent trains/shared stations/comparison/fit | PENDING; synthetic scope authorized |
| RAIL-M6 | Validated railway workspace/collection snapshots | PENDING; synthetic scope authorized |
| RAIL-M7 | Integrated map/persistence/provider failures/browser/performance | PENDING; synthetic scope authorized |

No production-data completion implied by fixture architecture. SOI/provider-capacity/physical/HTTPS/public-deployment gates remain unresolved. Learning owner checkboxes unchanged.
