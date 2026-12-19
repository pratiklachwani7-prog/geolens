# GeoLens V2.2 final engineering report

Historical Dec17 snapshot. Current release/publication status is in [V23_READINESS](V23_READINESS.md) and [publication evidence](evidence/v23-publication.md); no-origin/auth blocker statements below are no longer current. Preserve the dated measurements and original acceptance meaning.

Verified2026-12-17 Asia/Calcutta. **14of16milestones complete,0in progress,2blocked,0other pending/deferred.** Bounded local development is complete; public production release is not certified or performed. [Authoritative milestone ledger](MILESTONES.md), [persistent next action](AUTONOMOUS_SESSION_STATUS.md).

## Git and architecture

Source integration **d8a0a65**, railway foundation c1c15f9, preserved migration2f998de/performance477b2b9 and earlier history. Final documentation-only checkpoint follows; `git log -1 --oneline` gives its own exact hash. Main branch; final status verified clean after that commit. No origin/remote push/hosted CI/deployment/release/package/store publication. Source/publication permission is separate from application release permission.

Application/package/assets/tests/scripts remain in frontend. Backend is README-only: no demonstrated server/database/authentication requirement, no containers or new runtime dependency.20direct packages/lock versions retained. Original V1 key/version preserved with validated optional groups/exploration and a backed-up named library. Local data is unencrypted/origin-bound and can be evicted; exports are portable backups.

## Product completion

| Area | Verified implementation / limitation |
|---|---|
| Frontend | Five functional destinations/one Leaflet map: Home,Maps,New pin,Layers,Saved; licensed local fonts,semantic navy/royal/periwinkle tokens,light/dark,units,adaptive sheets/panels |
| Interaction | Stable keyboard marker focus; all5original modes; pointer ordering with keyboard alternatives; bounded explicit creation animation honors reduced motion; dense maps sample labels while retaining every marker |
| India boundaries |36source states/UTs,109,158bytes/4,645vertices; pinned/public-domain Natural Earth50m; multi-select, independent style/visibility/fit,Polygon/MultiPolygon,aliases,validated lazy data, country regression/fallback |
| Geography | Ordering/bearings/spherical distances/path/perimeter/hull; bounded pairs/extremes/dateline-safe extent midpoint,validated spherical polygon area,radius/membership,presets and temporary click measurement. Closed order/hull/admin boundaries remain distinct; no road/rail route claim |
| Workspaces/files | Named create/rename/open/duplicate/delete safeguards,previous/deleted recovery,V1backup/reload,groups/assignment/colors/visibility,JSON/CSV/GeoJSON validation/dedupe/actual uploads/downloads,race/storage failures.2MB/5000import limits |
| Railway — BLOCKED |17synthetic schedule/graph cases and bounded Dijkstra foundation complete; suitable redistribution/provenance/reliable timetable source unavailable. No real train search/current schedules/live tracking/verified track geometry |
| PWA readiness | Manifest/icons, bounded static local shell cache, Chromium offline warm reload/two-tab passive update. No tile/provider/config/dataset/user caching, no full offline maps. Actual physical install and other-engine lifecycle checks not claimed |

## Test and responsive matrices

**52Vitest cases in10files +6native Node cases pass.** Production browser run102scheduled cases: **98passed,4explicit skips,0unexpected,0flaky** in~4minutes, one worker. [Exact JSON](evidence/v22-cross-browser.json).

| Engine | Browser cases | Responsive/accessibility/workflows |
|---|---|---|
| Chromium |34passed |14widths×5destinations,landscape,continuous/intermediate resize,200%CSS text entry,15dark axe screens,all functional journeys,2PWA lifecycle cases |
| Firefox |32passed/2skipped |Same responsive/functional matrix;2Chromium-only PWA lifecycle cases skipped |
| WebKit |32passed/2skipped |Same responsive/functional matrix;2Chromium-only PWA lifecycle cases skipped |

Widths320,360,375,390,414,430,600,768,820,1024,1280,1366,1440,1920. Portrait heights844/1000; landscape844×390 coordinate entry; additional continuous resize at840height,390×700 with200%CSS text. No unintended page overflow in these tests. Detailed actual-render review320/390/430/768/1024/1280/1440/1920 plus all5screens in light/dark phone/tablet/desktop. Actual virtual keyboards, browser-toolbar zoom, Android/iOS/iPadOS/Safari/Edge hardware and screen readers remain manual; WebKit≠physical Apple certification.

Screenshots/matrix JSON: [evidence/v21](evidence/v21). Generated actual local-grid fixtures, not public tiles/user screenshots. Examples: [desktop](evidence/v21/chromium-1440-map-light.png), [phone](evidence/v21/chromium-390-map-light.png), [dark saved](evidence/v21/chromium-390-saved-dark.png). Fixed dark-tab1.48:1 contrast,country fill covering connections,200%text header/nav overflow; removed decorative rail slogan. Saved primary controls now start open. No independent-review/universal WCAG claim.

## Performance

Single local run/scenario with automation/DOM/paint overhead and blocked public providers; no field Core Web Vitals or universal device promise. Desktop14scenarios,phone6; first cold context~1.5s even at smaller counts, so point-count timings are not a monotonic guarantee.

|1000point labeled fixture|Restore/markers|Selection|Hull|
|---|---:|---:|---:|
|Before identity optimization|3242ms|3547ms|607ms|
|Verified performance checkpoint|2845ms|102ms|173ms|
|Integrated before label sampling|2182ms|128ms|265ms|
|Final1440px desktop|530ms|84ms|218ms|
|Final390px phone|575ms|102ms|183ms|

Local budgets satisfied: desktop1000restore<=1500/select<=250/hull<=500ms;phone<=2000/500/700ms. Shared pan<=250/zoom<=750/reorder+remove<=500ms observed; final desktop35/460/132/248ms,phone32/332/133/253ms.100cards/page,<=101permanent dense labels,50all-pairs/300quadratic-analysis/1000measurement guards. JS470.47KB(~143.79KB gzip),CSS42.13KB,fonts97,992bytes; JS below500KiB budget/512KiB SW body limit. [Desktop data](evidence/v2-performance-v22-final-desktop.json), [phone data](evidence/v2-performance-v22-final-mobile.json), [method/design](designs/v2-performance.md).

## Security, documentation and publication

TypeScript/build/lint/format pass; dependency audit0advisories/all severities. Bounded common token/private-key/local-link/600line Markdown check no findings. Source/data-flow/import/storage/PWA self-review found no remaining confirmed critical/high issue within scope; no independent/security certification. Two upstream OFL EOL spaces preserved with narrowly scoped .gitattributes exception. [Checks](evidence/v22-final-checks.json), [security review](evidence/v22-security-review.md).

Learning001–034 preserved/extended, none marked studied. toLearn,feature map,dependency catalog,designs/research/ADRs/checkpoint/handover updated with actual paths,tests,algorithms,tradeoffs,official sources and exercises. Old refreshed artifacts retained under evidence/v22-retained before original historical bytes restored.

GitHub — BLOCKED: same fine-grained CLI PAT/account/no overrides; intended target connector404,no origin. Prior create403 not retried unchanged. Exact owner action/continuation command is in the checkpoint: grant new-repo creation/contents/workflow access or create the new empty public GeoLens repo and grant this CLI access; then inspect owner/visibility/history,normal main/upstream push,remote SHA and actual CI. No existing visibility/history overwrite.

## Release/manual next actions

- [ ] Physical Android/iPhone/iPad: install/standalone,safe areas,chrome/keyboard,orientation/split screen,44px targets,gestures,files,accessibility text,resume/eviction/update lifecycle.
- [ ] Actual browser-toolbar zoom/OS text scaling/screen-reader and Safari/Edge device checks. Automated CSS text resizing is separate evidence.
- [ ] SOI political-map conformity/source review: Natural Earth is generalized/de-facto,not certified; districts/non-Indian states unavailable. License/disclaimer is not conformance.
- [ ] Permitted aggregate tile/geocoder capacity: Photon demo very-occasional-only; public hosting needs provider/operator review.
- [ ] HTTPS/static MIME/revalidating SW/hosting security headers and separately approved app deployment; no such deployment is authorized now.

Future native packaging requirements/toolchain/permissions/WebView/lifecycle/storage migration are researched in [mobile readiness](designs/v21-mobile-readiness.md); no native SDK/signing/store action performed. **Exact next development action:** resume M15 when repository credentials/access change; do not replay completed milestones/live provider calls merely to resume. M12requires suitable permitted railway data independently.
