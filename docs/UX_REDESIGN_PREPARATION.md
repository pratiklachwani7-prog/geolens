# GeoLens V2.6 — UX architecture and frontend redesign preparation

Superseded preparation checkpoint2026-12-23: the owner supplied the required KB location and explicitly authorizes full creative redesign/internal selection/implementation. [Current UX-M0–M11 ledger](design/redesign/EXECUTION.md) supersedes the older milestone meanings and research/approval stops below. Current implementation and verification: [readiness](REDESIGN_READINESS.md). Owner CHANGES_REQUESTED and actual device acceptance are unchanged; do not reset the historical feedback rows.

Targeted correction amendment2026-12-21: owner separately authorizes functional usability/responsive fixes in [UX-001–014 tracker](ux/USABILITY_CORRECTIONS.md). This does not complete future comprehensive redesign milestones, Antigravity review or owner acceptance. The temporary shared map editor and compact components preserve existing domain/provider/library architecture.

Documentation-only preparation from the [verified V2.5 checkpoint](V25_CHECKPOINT.md). Runtime/business logic and previously verified data/models/tests are preserved. Current frontend is **REJECTED / CHANGES_REQUESTED**. This preparation approves no layout, palette, spacing system, navigation or frontend implementation.

## Deliverables and scope

- [Authoritative feature inventory](ux/FEATURE_INVENTORY.md):29capabilities, current entry points/actions/advanced flows, implementation dependencies, tests and owner-issue references; observed duplicated access/navigation friction.
- [Reusable architecture map](ux/REUSE_MAP.md): domain/math/map/layers/providers/normalization/persistence/interchange versus presentation/style/responsive orchestration, with preservation contracts and affected regression seams.
- Consolidated actual owner feedback below, separate UX milestone tracker, research dependencies and next activities.
- [GL-LEARN-043](learning/043-ux-architecture-preparation.md): documentation-stage IA/task/journey/disclosure/design-to-code concepts; no implemented-design claim or owner study completion.

No new dependency, refactor, benchmark, browser matrix, source/provider investigation, massive railway download, native computer control or deployment is needed for this preparation. Existing fixture evidence is historical/local automation, not fresh device observations. Root screenshot/ was checked and is absent; no owner capture was invented.

## Actual owner feedback

Source: owner-supplied V2.6 mission attachment dated2026-12-20, section4. These are actual reports; device/version/screenshot/reproduction details were not supplied. Severity, exact root causes and individual-screen acceptance remain untriaged. Existing automated responsive passes are not evidence against the owner's experience. IDs are stable for the next proposal and owner retest.

| ID | Owner report | Relevant inventory / investigation scope |
|---|---|---|
| UF01 | Improper arrangement of features | All entry points; group/train tools distributed between Layers/New pin, search/editor transitions |
| UF02 | Excessive complexity | F06/F08–24; amount of simultaneous controls and advanced state |
| UF03 | Poor information hierarchy | Primary versus infrequent actions, selected entity scope, status/measurements |
| UF04 | Poor search-result presentation | F02/F06/F17/F18; place ambiguity and train service/range identity |
| UF05 | Missing direct add-location actions | F03/F05; investigate entry-point discoverability. SearchPanel already has explicit candidate Add buttons and CoordinatesForm has Add point; do not claim absent domain capability |
| UF06 | Oversized location cards | F04/F07/F08; PlaceCard/PlaceList density while retaining accessible actions |
| UF07 | Unnecessary padding and spacing | Rich cards/forms/advanced panels; no replacement sizes decided |
| UF08 | Inconsistent margins | Shell/presentation/style composition; no new token scale adopted |
| UF09 | Excessive decorative content | Home/header/panel visual emphasis; preserve useful task/context information |
| UF10 | Poor visual appearance | Typography/palette/component hierarchy pending research/prototypes/owner review |
| UF11 | Unsatisfactory phone responsiveness | Current sheet/nav/scroll/entry/result interactions; actual device/input/zoom evidence pending |
| UF12 | Unsatisfactory tablet responsiveness | Map/panel balance and portrait/landscape task reachability; device evidence pending |
| UF13 | Unsatisfactory experience on other devices | Viewport/input/zoom variants; no assumed device availability or invented model |
| UF14 | Improper saved-workspace organization | F21–24; snapshot versus collection/current save, add/open/import/recovery terminology |

No specific report above has been marked fixed by this documentation. Overall owner acceptance remains CHANGES_REQUESTED; individual screen/device rows remain unaccepted in [UAT_ACCEPTANCE](UAT_ACCEPTANCE.md).

## Research availability and applicability gate

The supplied attachment is the **V2.6 mission brief**, not the completed Antigravity design knowledge base. No completed Antigravity analysis was identified in the supplied task files or repository-name search. Existing V2.1 plans/fixture screenshots were reviewed as historical implementation context, not reused as approved new design research. No external/unrelated folder was assumed to contain the missing analysis.

Once supplied, record each document/link/revision and map evidence to: information architecture, composition/grid, spacing/padding/margins, typography/hierarchy, task interactions/search, mobile/tablet/desktop adaptation, progressive disclosure, navigation, accessibility, anti-patterns and verification workflow. For each recommendation record owner goal, applicable GeoLens task, source evidence, adaptation, conflicts/limits and proposed validation. Do not copy proprietary interfaces.

Map-specific suitability questions: does the pattern preserve a useful map viewport and attribution; distinguish geographic/railway accuracy; support repeated/ambiguous entities; keep primary Add/search reachable; preserve selected context on navigation; expose safe destructive/import recovery; support keyboard/non-drag input; avoid transmitting a query before deliberate submit? A generic dashboard/marketing pattern is not automatically suitable. These are evaluation questions, not an invented Antigravity conclusion or approved visual proposal.

## Separate UX milestone tracker

| ID | Deliverable / dependency | Current status |
|---|---|---|
| UX-M0 | Existing frontend/architecture audit and actual owner feedback | COMPLETED documentation scope: inventory/reuse map/UF01–14, existing source/test/evidence review; no fresh owner-device session |
| UX-M1 | Supplied design knowledge-base analysis | BLOCKED awaiting completed Antigravity documents/reference links |
| UX-M2 | Information architecture redesign;M1 | PENDING; no final destination/navigation decisions |
| UX-M3 | User journeys/feature organization;M1/M2 | PENDING; current journeys inventoried, proposed journeys not approved |
| UX-M4 | Desktop/tablet/mobile wireframes;M2/M3 | PENDING |
| UX-M5 | Design system/spacing standards;M1/M4 | PENDING; existing tokens not newly approved |
| UX-M6 | High-fidelity visual prototypes;M4/M5 | PENDING |
| UX-M7 | Explicit owner design approval;M6 | PENDING_OWNER; no approval inferred from audit/automated tests |
| UX-M8 | Actual frontend implementation;M7 + explicit major-redesign approval | NOT_STARTED; business logic preserved |
| UX-M9 | Responsive/cross-browser verification;M8 | PENDING; choose affected regressions from proposal, no repeated unchanged matrix now |
| UX-M10 | Physical-device testing;owner hardware availability + candidate | PENDING_OWNER/HARDWARE; no native screen/input control |
| UX-M11 | Final owner approval and publication of accepted UX candidate;M9/M10 | PENDING; publication of this preparation is not UX approval/completion |

UX progress:1completed of12,1blocked,10pending/not-started/owner-dependent. Original engineering15/16, group7/7 and railway7/8scoped foundation ledgers remain separate. No denominator/status inflation.

## Proposed next activities and exact owner action

The next required input is the completed Antigravity analysis, its relevant reference links/files and scoped UX priorities. This is necessary to make the promised research-driven applicability assessment; the mission brief alone cannot substitute for its findings. Expected result: a traceable research assessment, then alternative task/IA/journey proposals and desktop/tablet/phone wireframes, followed by design standards/prototypes for owner review. No major frontend implementation begins before explicit approval of reviewed prototypes.

The owner should provide those relevant design files/links and identify any available device/screenshot evidence for UF11–13. Do not paste credentials or private addresses. Inventory, reuse boundaries and feedback recording are complete independently; stop here while the design knowledge base is missing. A permitted/current railway source package is optional separate production work, not a prerequisite for UX planning around the clearly fictional foundation.

Future validation must include search/add/disambiguation, editing/order/bulk membership, independent modes/styles/fit, comparisons, saved snapshot versus replacement/import/recovery, fictional train identity/accuracy, loading/error/empty states, keyboard/focus, text zoom and real device input. Preserve existing fixture tests and use scoped RED→GREEN after actual approved behavior/layout changes. Do not relabel automated emulation as physical or owner acceptance.
