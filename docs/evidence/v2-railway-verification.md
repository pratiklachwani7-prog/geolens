# V2 railway bounded-slice evidence

Date: 2026-12-15. Source added after the coordinator confirmed verified frontend migration commit `2f998de`. No Git commit/push or shared App/map/workspace mutation performed by this slice. No real timetable dataset, restricted endpoint or live-provider request used.

## Observed test-first sequence

All commands ran from `frontend/` via required `rtk proxy`; Vitest config uses one worker.

| Slice                                           | RED actually observed                                                                                                                                                                                                            | GREEN actually observed                                                                    |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Normalize explicit-day synthetic overnight loop | `npx vitest run tests/railway.test.ts`, exit1: explicit unimplemented-function error, one failed test                                                                                                                            | Same command, exit0, one passed test after normalization implementation                    |
| Semantic validation and current-data guard      | Same command, exit1: eight new expected-throw assertions failed while original test passed; backwards events, missing station, duplicate sequence/station, decreasing distance, invalid date, no event, unapproved current claim | Same command, exit0, nine tests passed after targeted validation                           |
| Minimum-weight graph route                      | `npx vitest run tests/railway-graph.test.ts`, exit1: explicit unimplemented-function error                                                                                                                                       | Same command, exit0, one test passed; weighted alternate route, disconnected/reverse cases |
| Graph input/budget safety                       | Same command, exit1: four validation tests failed, two behavioral tests passed                                                                                                                                                   | Combined suite exit0 after nonnegative/finite weight, node/direction and budget validation |

Final focused command: `rtk proxy npx vitest run tests/railway.test.ts tests/railway-graph.test.ts` → exit0, **2 files / 17 tests passed**. Additional limit/copy tests cover invalid coordinates/clock, excessive arrays, unknown-field removal and copy isolation. This count is scoped, not the full project count.

`rtk proxy npx prettier --write src/features/railway/*.ts tests/railway*.test.ts` → exit0. `rtk proxy npx eslint src/features/railway tests/railway*.test.ts --max-warnings 0` → exit0, no warnings.

Global `npm run typecheck` was attempted once while parallel workspace work was in progress. It reported errors in concurrent `workspaces-v2*.test.ts` UUID/group inference, no railway file. The coordinator was notified; this is **not** a claim that global typecheck/build/browser verification passed. Full integration gates remain the coordinator's responsibility after concurrent work settles.

## Evidence boundaries

All schedules/station names in tests are explicitly synthetic. No real train availability, current timing, travel recommendation, actual track route, live position, provider permission or nationwide graph capability is inferred. `normalizeService` validates a data shape; it cannot confer upstream rights. Current timetable claims are blocked explicitly. The library is isolated and unused by runtime UI until deliberately integrated.
