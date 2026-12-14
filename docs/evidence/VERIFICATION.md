# Observed local verification

Verified implementation: `ab821fcfc2da9ac9fe42046114c8087cf8017dac`. Final full browser run: 15 passed in 26.7s. Markdown local-link review checked 25 documents and found no broken local Markdown links before delivery. Git uses the public account's noreply author identity; no personal workspace or credentials are included.

Session: 2026-12-14 through 2026-12-15, Asia/Calcutta. Windows, Node 26.13.0, npm 11.12.1, Chromium headless160.0.8195.19. Commands executed through required RTK proxy; one test/browser worker. Results correspond to delivered local source; get its exact commit with `git log -1`. Hosted CI is separately blocked.

| Command                      | Observed result                                                                                                                                                |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`                   | Exit0: 2 Vitest +6 native Node tests; no failures; reference/dataset/provider/workspace/geometry assertions                                                    |
| `npm run typecheck`          | Exit0; `tsc --noEmit` also runs first in build                                                                                                                 |
| `npm run lint`               | Exit0; zero errors/warnings                                                                                                                                    |
| `npm run format:check`       | Exit0; all matched source/config/test/workflow files formatted                                                                                                 |
| `npm run build`              | Exit0; about 409KB JS /125KB gzip,33KB CSS /11KB gzip; exact content hash changes with source                                                                  |
| `npm run test:e2e`           | Exit0:15 tests on production preview, one Chromium worker; selected desktop/mobile axe states zero violations                                                  |
| `npm audit --json`           | Exit0; info/low/moderate/high/critical counts all 0; known-advisory result only                                                                                |
| `npm run perf`               | Exit0;30 samples per algorithm operation in algorithm-performance.json; not a browser benchmark                                                                |
| Controlled Photon HTTP smoke | HTTP200, FeatureCollection with two Ahmedabad candidates; photon-smoke.json; not live browser/CORS/end-to-end uptime proof                                     |
| Boundary maintenance         | Pinned source;177 features;262495-byte reduced asset; source/output SHA256 in boundary-source.json                                                             |
| Diff/secret review           | Diff whitespace checks clean at commit gate; known-secret and unnecessary personal-path patterns found no files; unsafe HTML sink scan found no source matches |

TDD/bug details: TDD_LOG.md. Browser reports/traces are generated in ignored playwright-report/test-results directories. Desktop/mobile PNGs are committed from fixture/local-grid capture, not public-tile availability evidence. Browser tests cover custom validation/edit/drop/reorder/clear, empty/error/stale/ambiguous search, manual bulk, country/state fallback, tile/init failures, corrupt/denied storage, all styles/modes/reset, dateline fit/camera restore, safe external text, cache lifetime, configuration gating and immediate reload durability.

Performance distinguishes algorithm timings from full DOM/UI/test overhead. Large labeled sets take seconds; no unlimited count or absolute responsiveness/coverage guarantee. No Docker/DB/heavy background services installed.

Publication: account identified; GraphQL create denied, REST create HTTP403; browser fallback unavailable. No remote push/CI/release/deployment result exists. PROJECT_STATUS has exact recovery commands.
