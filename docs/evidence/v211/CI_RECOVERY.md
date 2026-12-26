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

Railway continuation: all ten former synthetic-browser coverage cases now use the existing owned loop/null/shared data converted to documented Loko wire responses, with unique service numbers. The original test source is archived as text in `frontend/tests/fixtures/multilayer-railway.pre-v211.spec.txt`. Coverage remains: mixed1000-place/20-group/3-train performance and unrelated DOM identity; independent trains/groups/accuracy/visibility/reference export and deliberate restoration; unavailable-version preservation; literal injection safety; ordered/loop/reverse/overnight station search; retry without fallback; stale-response cancellation; dark320/768/1440controls and accessibility. The separate raw pre-layer migration backup assertion remains byte-for-byte and passes after deliberate restoration. No invented timetable is reachable in production.

The adapted route selectors target the railway SVG pane: new style-preview SVGs legitimately share route colors and must not inflate geometry counts. A real full-page Axe failure exposed color-only attribution links; they are now persistently underlined. All11railway/migration cases pass in23.2seconds. All6Chromium static root/nested cases pass in11.7seconds, retaining security/cache/ETag304/missing-asset404/coordinate/radius/named-save/export/320px/worker-scope/offline assertions. Legacy synthetic references remain preserved and unavailable; their removed production JSON now correctly returns404. Exact real-adapter references restore only after an explicit load. Reports: `ci-railway-adaptation.json` and `ci-static-adaptation.json`. Build/type/lint/format pass. This is scoped evidence; full application CI is still pending.

Current production map-toolbar/legend changes were preserved across shutdown and have15focused control cases across three engines, including16width checks and independent group/marker toggles. These tests are not the full release matrix. The full legacy browser/static suite adaptation remains in progress, especially synthetic-only railway browser workflows; synthetic domain fixtures remain isolated in tests. Current source remains a development checkpoint; main is unchanged and no public application was deployed.

Retrieve exact subsequent run results automatically after each publication. Record failures, diagnose/reproduce, correct, run affected checks, publish and verify the remote commit. Preserve one browser worker, all quality gates and stable main. Do not repeat blocked authentication operations or present a partial hosted run as complete.
