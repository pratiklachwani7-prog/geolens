# Multi-layer verification ledger

2026-12-20. All commands below run in frontend unless marked root; Windows, Node26.13.0, one configured test/browser worker. External requests intercepted in automated browser contexts. Direct internal review only; no independent reviewer or device acceptance.

| Command (each shell prefixed with rtk proxy) | Observed result |
|---|---|
| npm test |82Vitest/15files +6native, pass after final backup change |
| npm run build | Typecheck/root production build, pass |
| npx vite build --base=/GeoLens/ --outDir=.release-check/nested | Nested production build, pass after final backup change |
| npm run lint | Exit0/zero warnings after final source |
| npm run format:check | Exit0 after final source |
| npm run test:multilayer |140passed/4expected Firefox+WebKit PWA lifecycle skips/0failures;144scheduled before final backup guard/new migration case |
| npx playwright test --config=playwright.compat.config.ts multilayer-groups multilayer-railway railway-migration --reporter=list |48passed/0skips/0failures after final backup guard;16per engine |
| npm run test:static |12pass/0skip/0fail; root/nested across three engines,30.2s |
| npm run test:installed |8pass/0skip/0fail; Chrome159.0.8154.112/Edge159.0.4402.72,19.6s |
| python -m unittest tests/boundary_quality_test.py |7passed |
| python scripts/check-boundaries.py |36features/47polygons/4645vertices; zero issues, unchanged asset SHA2566b06f45221ae0f7fef7edb2d054652b6bc1652c131dc0749a7bc03c9b1b81824 |
| npm audit --json | Zero advisories,213total dependencies |
| python scripts/verify-repository.py | 85Markdown/255text files at final documentation checkpoint; zero local-link/size/common-token-pattern issues |
| git diff --check (root) | Exit0 after removing a trailing blank line and normalizing modified Markdown line endings |
| gh run view50622712947 / hosted logs | Exact1c7b187source success;82unit+6native,50Chromium regression,4static, full geometry/build/audit gates |

## RED → GREEN and retained coverage

Group tests initially exposed missing shared membership/independent geometry, snapshot semantics, comparison reference math and cached explicit animation. The group checkpoint preserves all old assertions and records68unit+6native/39Chromium plus final6affected passes. Group source cac7fe2 exact hosted CI50617298418success.

Railway unit seams cover ordered occurrence search, overnight/null coordinates, gaps, source/schema guards, stale reference comparison, cancellation and collection persistence. The stale comparison test first failed on missing completeness/unavailable IDs; final implementation withholds misleading subset station comparisons. New collection interchange checks retain unavailable exact refs and styles while rejecting imported L4 claims.

Full regression initially137pass/4expected skips/3matching dark-map contrast failures. A broad dark mist-token fix repaired secondary hover but caused the selected-mode contrast failure; it was replaced by a dedicated secondary-hover token. Final144case run140pass/4expected skips. Both failing reports remain in evidence/multilayer; no accessibility assertion was disabled.

A separate railway-only migration browser test then failed because the raw pre-extension backup existed only for group-schema migration. Extended the existing backup guard for railwaySchemaVersion1, preserving the original raw workspace once. Final48affected three-engine cases pass, including this new case in each engine. No duplicate storage system was added.

The full functional run excludes only the old expensive responsive visual matrix; the group checkpoint already reran its Chromium14width/five-destination workflow. New phone/group/train/dark axe and continuous viewport/text/keyboard coverage is fresh across all engines. Four expected non-Chromium PWA lifecycle skips remain explicit. CI runs the complete default Chromium suite including the old visual matrix and the new migration case.

Machine reports: [functional](multilayer-browser.json), [static](multilayer-static-browser.json), [installed](multilayer-installed-browser.json). Final scoped48case run observed in terminal, exit0,1.5minutes; no fabricated machine-report file. No automated live-provider, real railway, native-toolbar zoom, physical-device, legal/SOI or deployed HTTPS acceptance claimed.
