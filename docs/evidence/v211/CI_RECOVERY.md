# Hosted CI recovery — 2026-12-26

## Run14: formatting failure

[Run51946611101](https://github.com/pratiklachwani7-prog/geolens/actions/runs/51946611101), exact development commit `68d6ee2b08810635bd27ddfe44835b0f9cdaec96`, failed in26seconds. Complete logs were retrieved to ignored `frontend/.release-check/ci-recovery/51946611101.log`. The failed step was `npm run format:check`, exit1; typecheck/lint succeeded and tests/builds had not executed.

Prettier reported ten files: App.tsx, experience.css, RailwayPanel.tsx, RealRailwaySearch.tsx, MapView.tsx, real-railway-recovery.spec.ts, real-railway.spec.ts, usability-evidence.spec.ts, v211-stations.spec.ts and v29-experience.spec.ts. Reading those exact committed blobs into an ignored isolated directory and running the installed formatter reproduced the same ten warnings. No checkout/reset or owner work was overwritten.

Hosted Ubuntu used Node26.15.0/npm11.21.3 and `npm ci`; local Windows used Node26.13.0/npm11.12.1 with the same lockfile and Prettier3.10.3. The exact-file reproduction establishes a committed formatting defect, not a Linux/Node discrepancy. Correction9a6b222formatted those files; its hosted format step passed. Current full format checks also pass after formatting newly edited tests.

The downloaded685-file artifact contains historical `docs/evidence` files and no `frontend/test-results` results. A sampled `mobile.png` matches the68d6ee2Git blob (SHA256b0a8914083101f909e175382a5cfd207393fc757dbd76813337537143ffcbdb9). The65.4MiBarchive is not evidence that browsers ran before formatting failed. Raw downloads stay ignored rather than republishing redundant archives.

## Subsequent run: stale browser contracts and real defects

[Run51946786152](https://github.com/pratiklachwani7-prog/geolens/actions/runs/51946786152), exact correction `9a6b222d9e635fa8f6853365b72e846f6f74fe8d`, passed install/type/lint/format/unit/native/geometry/root+nested builds/audit, then exceeded the existing15minute job limit in the full90-case browser suite. Complete logs and artifact were retrieved under the same ignored recovery directory. This run is CANCELLED by timeout, not successful CI.

Artifact error contexts confirm old tests requested Workspace/Saved/global search links, permanent sheet buttons, auto-selected group editors and production synthetic-catalog controls that the approved redesign removed. The correction is to use the current visible navigation/intent/inspector and real-adapter wire fixtures while preserving geometry, persistence, identity, migration, cancellation, injection, accessibility and performance assertions. No test disabling, assertion weakening, quality-gate removal or timeout increase is justified by this evidence.

Actual regressions found during adaptation:

- A rejected group creation already preserved drafts; removal still left the selected inspector on a nonexistent group. Successful removal now clears that inspector selection; the original removal/recovery/member-order workflow passes.
- The aggregate renderer budget hid the actionable all-to-all50-point warning behind a generic edge warning. Over-limit all-to-all consumes zero renderer edges and retains the original bounded geometry warning visibly on the map. No quadratic connections are generated.
- Returning through Places reset the active list intent to Find, collapsing the scrollable list before restoration. The navigation wrapper now preserves the active Places intent; only explicit new/search actions switch to Find. The helper also avoids clicking an already active intent. The original240pxscroll assertion now passes.

## Current verification and remaining work

### Full application reconciliation

Development slice `5b33195887bcca3b9d6a8685236ff0b088bd4f4d` was normally pushed and its exact remote ref verified. [Run51963956072](https://github.com/pratiklachwani7-prog/geolens/actions/runs/51963956072) for13df03a timed out; [run51965411883](https://github.com/pratiklachwani7-prog/geolens/actions/runs/51965411883) for5b33195 completed with74passed/18failed browser cases in11.2minutes. Complete logs for both are saved in the ignored recovery directory. The18later failures match the locally reproduced stale navigation, collapsed-sheet, old saved-dropdown and successful-add reset contracts; no new external infrastructure blocker was found. Static execution did not run after the failed browser step.

The corrected full application suite now passes **92/92**, zero skips/flaky/failures, with normal test timeouts and one worker in162.5seconds. Report: `ci-full-regression.json`. All101Vitest/7native tests, type/build/root+nested, lint and format pass. No workflow timeout or quality gate changed. The old saved-dropdown counts are now saved-card counts; canonical group membership is asserted by `pointIds`; cancel/confirm deletion, recovery, deduplication, malformed input, stale file races and blocked-storage session export remain tested. Motion/reduced-motion, dateline focus/camera, all visualization modes, larger text and responsive screenshots remain covered.

Additional actual product defects found through retained assertions: newly opened group comparison did not receive keyboard focus after its triggering button disappeared; explicit activation of the current task did not reopen its compact sheet; railway “Preview journey” buttons had accessible names omitting that visible label. Focus now transfers to the comparison summary, compact task activation reopens to medium, and accessible preview names include the visible text. The focused RED cases were reproduced before corrections; all are green in the complete92-case run. New captures use V2.11 regression paths instead of overwriting historical redesign evidence. Learning053 and feature traceability are updated. Installed Windows Chrome/Edge12/12root+nested/static/PWA cases also pass in28.8seconds (ci-installed-verification.json). Exact corrective hosted success remains required before calling CI resolved.

Railway continuation: all ten former synthetic-browser coverage cases now use the existing owned loop/null/shared data converted to documented Loko wire responses, with unique service numbers. The original test source is archived as text in `frontend/tests/fixtures/multilayer-railway.pre-v211.spec.txt`. Coverage remains: mixed1000-place/20-group/3-train performance and unrelated DOM identity; independent trains/groups/accuracy/visibility/reference export and deliberate restoration; unavailable-version preservation; literal injection safety; ordered/loop/reverse/overnight station search; retry without fallback; stale-response cancellation; dark320/768/1440controls and accessibility. The separate raw pre-layer migration backup assertion remains byte-for-byte and passes after deliberate restoration. No invented timetable is reachable in production.

The adapted route selectors target the railway SVG pane: new style-preview SVGs legitimately share route colors and must not inflate geometry counts. A real full-page Axe failure exposed color-only attribution links; they are now persistently underlined. All11railway/migration cases pass in23.2seconds. All6Chromium static root/nested cases pass in11.7seconds, retaining security/cache/ETag304/missing-asset404/coordinate/radius/named-save/export/320px/worker-scope/offline assertions. Legacy synthetic references remain preserved and unavailable; their removed production JSON now correctly returns404. Exact real-adapter references restore only after an explicit load. Reports: `ci-railway-adaptation.json` and `ci-static-adaptation.json`. Build/type/lint/format pass. This is scoped evidence; full application CI is still pending.

Current production map-toolbar/legend changes were preserved across shutdown and have15focused control cases across three engines, including16width checks and independent group/marker toggles. These tests are not the full release matrix. The full legacy browser/static suite adaptation remains in progress, especially synthetic-only railway browser workflows; synthetic domain fixtures remain isolated in tests. Current source remains a development checkpoint; main is unchanged and no public application was deployed.

Retrieve exact subsequent run results automatically after each publication. Record failures, diagnose/reproduce, correct, run affected checks, publish and verify the remote commit. Preserve one browser worker, all quality gates and stable main. Do not repeat blocked authentication operations or present a partial hosted run as complete.

## Theme checkpoint: version-specific worker fixture

[Run51969935216](https://github.com/pratiklachwani7-prog/geolens/actions/runs/51969935216), exact `5c412e916c9eba489a21c736b6611170760e44ce`, failed `npm test` after type/lint/format passed. Complete logs: ignored `frontend/.release-check/ci-recovery/51969935216.log`. Vitest reported100passed/1failed: the activation fixture listed v1 as current and expected it preserved, while the intentional worker-v2 update correctly removed it. The same VM test fails locally on Windows with the exact additional v1 deletion; this is not a Linux/infrastructure discrepancy. Build/browser/static steps did not run. Upload logs list687historical files, not fresh browser results; another large artifact download was not relevant to this unit assertion.

The corrected fixture includes obsolete v1 and active v2. Its exact deletion assertion requires removal of only old/v1 caches, preserving v2, another GeoLens scope and unrelated applications. A new test verifies only the exact same-scope initializer script is cached, rejecting query data, other paths/origins and non-script requests. No assertion, byte/entry limit, activation policy or runtime behavior was weakened. Focused worker8/8 and full102Vitest/7native tests pass locally; `pwa-version-green.json` records the focused result. Owner corrective brief2026-12-27now prioritizes the nineteen owner-observed defects before new features. Exact corrective hosted verification remains required.

## Resolved earlier exact hosted checkpoint

Corrective commit 3ae9f637a2f83c86e6d421a3e312e33c303e8796 was normally pushed and exact remote verified. [Workflow51967291131](https://github.com/pratiklachwani7-prog/geolens/actions/runs/51967291131) **SUCCESS**:101Vitest/7native, geometry, root/nested builds, audit0,92application browser cases in2.5minutes and6static cases in10.6seconds. Complete final logs are saved under the ignored recovery directory. Local three-engine static verification:14passed/4pre-existing worker-lifecycle exclusions, zero failures; installed Chrome/Edge12passed. Reports: ci-static-final.json and ci-installed-verification.json. This resolves the reported CI failure and subsequent reproduced failures without disabling tests, changing bounds or raising timeouts. Main remains dfcc494; source/device/owner/deployment gates remain separate. Continue V2.11 theme/notices and other remaining milestones.

Current corrective protocol checks:102unit/7native,7focused PWA/theme browser and6root/nested static cases pass, including passive updates, offline initializer and scope isolation. Formatting and read-only repository hygiene pass. Reports: pwa-corrective-browser.json and pwa-corrective-static.json. No production worker code changed in this correction. New owner defect register remains19reported/0closed.

## Worker correction verified remotely

Exact20b9265d8242a9bed554d033d95ba630a520aa79matches remote development. Workflow52126614295(https://github.com/pratiklachwani7-prog/geolens/actions/runs/52126614295)SUCCESS:102unit/7native, geometry, build root/nested, audit0,97application browser and6static cases. Complete logs saved in the ignored recovery directory. This closes corrective phase A, not the nineteen owner defects; architecture-led B/Cinvestigation continues.

## Group corrections and artifact integrity

2f553b20165e8d7288835932acdbb6b862d96aa8/[52129945796](https://github.com/pratiklachwani7-prog/geolens/actions/runs/52129945796)SUCCESS:104unit/7native,101browser,6static and required gates; deletion/recovery prunes obsolete group view IDs. ac6ec0b06c62995cf1d4868be932712322137a65/[52131071429](https://github.com/pratiklachwani7-prog/geolens/actions/runs/52131071429)SUCCESS:104unit/7native,110browser,6static and required gates; renamed group/place descriptions invalidate old comparisons, with legacy/ordered renderer ownership probes retained. Exact remote comparisons and complete logs are saved.

402d09be7338be5a4b5c84197b65d20440102279/[52131683624](https://github.com/pratiklachwani7-prog/geolens/actions/runs/52131683624)passed the same core110browser/6static gates plus3collector contracts. Its downloaded artifact exposed a separate integrity failure: upload-artifact's default hidden-path filtering omitted3of144declared files. No quality assertion was weakened; the bounded staging upload explicitly includes hidden files. a65d56d3718c13f0cdf9e5659573c953216686fa/[52132470011](https://github.com/pratiklachwani7-prog/geolens/actions/runs/52132470011)SUCCESS and downloaded all144files with zero missing/hash mismatches. [Protocol and evidence](../../design/v211/CI_EVIDENCE.md). Historical repository images are no longer uploaded merely because they exist.

## Two stale browser tests, corrected 2027-01-02

The hosted run for `ded87ae` failed `redesign-shell` (scroll restore) and `usability` (bulk grouping). Neither was a product fault: the more compact workspace no longer scrolled at the test's height, and grouping now starts with an explicit Select step. The first test uses a shorter window and the second performs the Select step. Their assertions are unchanged.

Result: run [53269991565](https://github.com/pratiklachwani7-prog/geolens/actions/runs/53269991565) succeeded for `d2c1eb3855094684c339964ff116bfed9160593e`, matching the remote branch. That push also updated the linter's pattern matcher, because three new advisories would have failed `npm audit`.

## Group fix and export checkpoint, 2027-01-02

Run [53279784073](https://github.com/pratiklachwani7-prog/geolens/actions/runs/53279784073) succeeded for `cd9960f` (deleted groups stay deleted). Run [53282916115](https://github.com/pratiklachwani7-prog/geolens/actions/runs/53282916115) succeeded for `7ce5e775d193c1a6790aeaafe2adbf6aeaa807b4` (export, sharing, basemaps, phone and touch). Both matched the remote branch.

The newest specs then ran in Firefox and WebKit. Two failures were the test's own clipboard permission, which only Chromium accepts. Two were a real fault: WebKit sends no error event for a cancelled tile, so the map said "Loading map tiles" forever. The map now also checks for tiles that finished without a picture. The new regression test fails without that change.

## Wording, map styles and audit fixes, 2027-01-02

Run [53300159089](https://github.com/pratiklachwani7-prog/geolens/actions/runs/53300159089) succeeded for `b089456`, which matched the remote branch.

Local results on the same source: 159 unit and 7 native tests; Chromium 159 passed; Firefox and WebKit 304 passed, 14 skipped. Skipped cases are touch, offline and rendering checks that need Chromium; they ran there.

The first push of this work, `16d327e`, failed [run 53299279871](https://github.com/pratiklachwani7-prog/geolens/actions/runs/53299279871) with 158 of 159 browser tests passing. Framing places below the map buttons had cost a zoom level, so two pins overlapped at 390px. The touch-size check was kept and the framing corrected.

An earlier three-engine run on the older build had four failures. Two were missing trace files, because a second run that I started at the same time cleared the shared results folder. One WebKit case passed its time limit, and one Firefox case restored 1,000 places in 10.8 seconds against a limit of 10 while other work was running. All four passed in the final run.
