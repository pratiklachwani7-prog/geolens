# Comprehensive frontend redesign execution

Superseded candidate: owner V2.9REJECTS a0f94d2despite satisfactory functional tests. [Current UX9execution](../v29/EXECUTION.md) and [critical audit](../v29/AUDIT.md) replace this design direction. Do not interpret historical completion or internal review below as owner approval.

Authorized2026-12-23. Branch: redesign/research-driven-workspace, based on dfcc494. [Research integration](RESEARCH_INTEGRATION.md). Original15/16, groups7/7, railway7/8 remain unchanged; M12/RAIL-M1production-source gates stay blocked. Owner frontend remains CHANGES_REQUESTED; physical-device acceptance pending.

## Stages and checks

1. Recover actual refs/CI, read current source/research, capture/view baseline. Done: exact refs/CI/build/21fresh fixture captures. No historical regression matrix or live provider queries repeated.
2. Compare map-first, list-first and command-first task compositions; document journeys, responsive wireframes, tokens and high-fidelity prototype. Internal review selects the candidate; owner already authorizes implementation.
3. Implement presentation with a single map/reducer/library, preserving provider requests and existing mathematical/storage contracts. Production behavior changes use approved browser/domain/provider/workspace seams and meaningful RED→GREEN.
4. Capture actual built output, inspect phone/tablet/desktop plus empty/loading/error/dark states; correct observed defects and repeat affected checks.
5. Run preserved behavioral coverage, new responsive/navigation tests, three engines, installed browsers, performance/identity and PWA/root/nested production checks. Maintain one worker and fixture-blocked external traffic.
6. Integrate verified branch safely into main, normally push existing repository and verify exact-head hosted CI. Record learning, traceability, deployment configuration/gates and continuation state. Stop for owner/device acceptance; no public/native deployment.

## Current audit: observed causes

| Evidence | Remaining design problem | Functional contract to preserve |
|---|---|---|
| before/workspace-groups-1440.png | Five permanent destinations and repeated Search/Places/Add entry points; topbar and mode bar occupy large map area; sidebar rows have redundant containment. | One map, deliberate repeated addition, five visualization modes and source scope warnings. |
| before/groups-820.png | Theme/units/appearance/boundaries precede groups; group creation/comparison requires a long settings panel; tablet map toolbar wraps into several rows. | Independent group modes/colors/visibility, many-to-many membership, comparisons and bounds. |
| before/search-390.png | Recent metadata fix works, but top-level tasks still cost a separate destination; controls and repeated headings compete with results and current workspace. | Correct name/type/region/Add, coordinates disclosure, Added indicators, cancellation, manual bulk queue. |
| before/trains-390.png and saved-* | Search, active train layers, metadata and management share long panel; saved snapshots/collections/import need stronger grouping. | Real Loko client by default, explicit demo opt-in, no fiction fallback, reference-only saves and exact restore. |

This is a presentation critique of actual rendered screenshots, not a claim the owner approved any previous correction. An earlier green build/axe run does not settle usability.

## Feature-preservation checklist

| Domain | Reuse boundary | Required journey evidence |
|---|---|---|
| Places | photon adapter, SearchPanel, CoordinatesForm, workspace reducer | Deliberate search, disambiguation, repeat Add, no-result/error/cancel, coordinates/drop, bulk, duplicates, edit/order/remove/reload |
| Geometry | spatial/domain functions, groupLayers/markers | All5modes, selected marker identity, large lists/edge budgets, dateline fits, measurement/area/bearing/radius |
| Groups | canonical membership, GroupPanel/Assignment/Comparison | Two colored independent geometries, shared points, create/edit/style/visibility/fit, add vs move, bounded comparison, detached saved groups |
| Railways | Loko and explicit demo adapters, RailwayPanel/layers | Number/name and canonical pair/date, two trains with groups, color/visibility/fit/stops/comparison/remove, errors with no fallback, exact reference restore |
| Boundaries | country/36India datasets and selectors | Independent select/style/visibility/fit, marker fallback, attribution and political-accuracy limits |
| Library | existing workspace/library/interchange | Named saves/open/rename/duplicate/delete/recovery, mixed maps, JSON/CSV/GeoJSON, validation/races/quota/backup/migration |
| Shell | presentation only | Fewer coherent tasks, legacy hashes/Back, one map, keyboard/non-drag routes, touch44px,320–1920px, portrait/landscape,200%text, dark/reduced motion |
| Build/PWA | existing bundler/service worker/config/header templates | Root/nested assets/scope/cache exclusion, bounded chunks, passive update/offline shell, CSP/headers and provider policy preserved |

## UX milestone ledger (new brief supersedes older meanings)

| ID | Current deliverable | Status |
|---|---|---|
| UX-M0 | Fresh existing frontend audit | COMPLETE scoped baseline audit; owner/device evaluation remains separate |
| UX-M1 | KB integration | COMPLETE design basis: actual source version,22analyses,IDs,skills,conflicts and hash snapshot; actual code/evidence mapping recorded |
| UX-M2 | Information architecture | COMPLETE: three alternatives rendered; map-first direction selected internally |
| UX-M3 | User journeys/placement | COMPLETE design specification and feature-preservation map |
| UX-M4 | Responsive wireframes | COMPLETE design scope: phone/tablet/desktop composition and input rules |
| UX-M5 | Design system | COMPLETE implemented tokens; working-app contrast/native-control/state verification recorded |
| UX-M6 | High-fidelity prototypes/internal review | COMPLETE: actual local renders, two iterations, direct critique and internal implementation approval |
| UX-M7 | Frontend implementation | COMPLETE: selected workbench, preserved functional seams and actual regression-driven corrections |
| UX-M8 | Browser/responsive verification | COMPLETE in automated/local scope; actual devices remain separate |
| UX-M9 | Visual/performance verification | COMPLETE scoped internal critique, corrective iterations, bounded DOM and local frame/CLS probes; field/device gaps recorded |
| UX-M10 | Physical-device acceptance | PENDING_OWNER/HARDWARE |
| UX-M11 | Final owner approval/readiness handover | PENDING_OWNER; source publication is not deployment approval |

## Resource and publication constraints

Measured about5.0GiB free RAM before fresh build/capture. One browser/test worker; no new heavyweight package. Browser captures intercept all external traffic and block workers, while separate PWA lifecycle tests retain real workers. Preserve all history and initial clean main. No force push, public host provisioning, paid service or native signing/store publishing.

Current verification and source publication are consolidated in [REDESIGN_READINESS](../../REDESIGN_READINESS.md). UX-M0–M9are complete in their stated engineering/design scope; M10physical and M11final owner approval remain pending. No original/group/railway milestone is promoted by this ledger.
