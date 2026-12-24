# GeoLens V2.4 authoritative owner UAT tracker

V2.9owner feedback explicitly REJECTS a0f94d2. Current [audit](design/v29/AUDIT.md)/[UX9-M13](design/v29/EXECUTION.md) retain CHANGES_REQUESTED and physical-device pending status. New concept selection/implementation is authorized autonomously; owner acceptance remains a later real review.

Current2026-12-23: the comprehensive redesign is implemented and undergoing final automated verification. Use [current owner acceptance guide](release/REDESIGN_OWNER_ACCEPTANCE.md) for exact Workspace/Layers/Saved/Search/Settings labels. Older five-destination instructions and awaiting-research phase below are historical. All owner visual/device acceptance rows remain pending or CHANGES_REQUESTED; no individual row is silently accepted.

Targeted usability fixes authorized2026-12-21 and tracked in [UX corrections](ux/USABILITY_CORRECTIONS.md). Implementation and automated evidence do not change owner CHANGES_REQUESTED or physical-device acceptance. Owner must review corrected search/map/groups/railways/saved flows.

V2.6 supplied actual owner report details UF01–UF14, consolidated in [UX preparation](UX_REDESIGN_PREPARATION.md). Reports cover feature arrangement/complexity/hierarchy, search results/direct-add discoverability, card/spacing/margins/decorative content/appearance, phone/tablet/other-device experience and Saved organization. They are untriaged owner reports, not invented captures or fixed defects. All acceptance rows below remain unchanged/unaccepted.

2026-12-20 owner feedback: **overall frontend design and responsive experience REJECTED / CHANGES_REQUESTED** in the new multi-group/railway mission. No individual-screen or physical-device acceptance was granted. Comprehensive redesign awaits Antigravity research; approved functional implementation proceeds per [feature tracker](MULTILAYER_MILESTONES.md). This supersedes the former UAT-only execution stop; existing row evidence is preserved, no invented screenshot or specific visual defect.

Phase: **CHANGES_REQUESTED — AWAITING ANTIGRAVITY ANALYSIS AND SCOPED UX INSTRUCTIONS**. Approved functional extension and verification are documented in [current readiness](MULTILAYER_READINESS.md)/[usage](MULTILAYER_USAGE.md); this does not grant owner visual/device acceptance. Original implementation milestones remain **15/16complete, M12blocked**. This tracker does not add or rename original milestones. No owner visual approval, physical-device pass, final release approval or owner study completion has been supplied. Agent automation cannot set those statuses.

Historical V2.4 preparation baseline: b7fa170e6597e6ee81af1054f36826f650e22206, clean main matching origin/main; [hosted CI50480413498](https://github.com/pratiklachwani7-prog/geolens/actions/runs/50480413498) success. Runtime frontend was unchanged during that preparation; the later functional extension is verified separately. Record actual `git log -1 --format=%H` with each owner submission. [Single owner guide](release/V23_MANUAL_ACCEPTANCE.md), [preparation evidence](evidence/v24-uat-preparation.json), [release gates](release/V23_RELEASE_ACCEPTANCE.md).

## Recording rules

**PENDING_OWNER** means no owner result. **CHANGES_REQUESTED** requires the reported issue/evidence. **ACCEPTED_OWNER** requires explicit owner acceptance for the named screen/device/theme/revision. **PENDING_HARDWARE** or **PENDING_HTTPS** is not a pass or product failure. No device availability has been assumed; owner should identify actual available devices first. Scope a pass to the tested environment; do not inherit it across browsers/devices. Preserve feedback and defect history; materially affected accepted rows reopen after a change.

## Visual acceptance — all five destinations

Every row covers typography, palette, alignment, hierarchy, map balance, button placement, navigation, clarity, light/dark, empty/loading/error states where observed and responsive behavior, as detailed in the guide. Unknown transient states stay not observed rather than silently passed.

| ID | Actual label / URL hash | Implementation evidence | Owner status | Owner evidence / defects / accepted revision |
|---|---|---|---|---|
| VIS-HOME | Home / #home | ExplorerShell/App; existing navigation/visual fixtures | PENDING_OWNER | None supplied |
| VIS-MAP | Maps / #map | MapView/ExplorerShell; modes, sheet and viewport fixtures | PENDING_OWNER | None supplied |
| VIS-NEW | New pin / #new | CoordinatesForm/SearchPanel/PlaceCard; validation/editor fixtures | PENDING_OWNER | None supplied |
| VIS-LAYERS | Layers / #layers | App/Appearance/IndianBoundaryPanel/GroupPanel; layers/theme fixtures | PENDING_OWNER | None supplied |
| VIS-SAVED | Saved / #saved | WorkspacePanel/library/interchange; file/recovery fixtures | PENDING_OWNER | None supplied |

Overall design identity, typography, hierarchy and responsive ease of use: **CHANGES_REQUESTED — owner rejects current frontend**. Individual screen scope remains unaccepted; implementation/internal review is not approval. Await supplied design analysis before redesign.

## Functional acceptance

| ID | Owner journey defined in guide | Owner status | Evidence / defect IDs |
|---|---|---|---|
| FLOW-01 | Five destinations, Back/Forward and retained map state | PENDING_OWNER | None supplied |
| FLOW-02 | City comparison, focus, ordering and five modes | PENDING_OWNER | None supplied |
| FLOW-03 | Multiple Indian states/UTs, style/hide/fit/reload | PENDING_OWNER | None supplied |
| FLOW-04 | Three shops, point edit, duplicate and invalid coordinates | PENDING_OWNER | None supplied |
| FLOW-05 | Closed shape, area/perimeter, radius and distance | PENDING_OWNER | None supplied |
| FLOW-06 | Save/name/create/reopen/reload | PENDING_OWNER | None supplied |
| FLOW-07 | JSON round trip, point exports, invalid-file recovery | PENDING_OWNER | None supplied |
| FLOW-08 | Narrow physical screen, sheets, touch, keyboard and scrolling | PENDING_OWNER | None supplied |

## Actual browser/device matrix

Each applicable row includes both themes, orientation/resize, touch/map pinch where supported, browser/page zoom, large text, keyboard, navigation, saved restoration and files. Record model/OS/browser/version, actual input method and screenshots. The owner controls the device; the agent is prohibited from native desktop/screen/input control.

| ID | Target | Automated evidence, separate from owner acceptance | Owner status / availability |
|---|---|---|---|
| DEVICE-WIN-CHROME | Windows desktop Chrome | V23 installed Chrome static4-case matrix shared with Edge; exact versions in JSON | PENDING_OWNER; availability to confirm |
| DEVICE-WIN-EDGE | Windows desktop Edge | V23 installed Edge static matrix; no toolbar zoom claimed | PENDING_OWNER; availability to confirm |
| DEVICE-WIN-LAPTOP | Windows laptop/trackpad/short window | Emulated widths/resize only | PENDING_OWNER; availability to confirm |
| DEVICE-ANDROID-PHONE | Physical Android phone/Chrome | Chromium viewport emulation only | PENDING_OWNER; availability to confirm |
| DEVICE-ANDROID-TABLET | Physical Android tablet/Chrome | Tablet viewport emulation only | PENDING_OWNER; availability to confirm |
| DEVICE-IPHONE | Physical iPhone/Safari | Windows WebKit emulation only | PENDING_OWNER; availability to confirm |
| DEVICE-IPAD | Physical iPad/Safari/split view | Windows WebKit emulation only | PENDING_OWNER; availability to confirm |
| DEVICE-MAC-SAFARI | Actual macOS Safari | Windows WebKit is not this browser/device | PENDING_OWNER; availability to confirm |
| DEVICE-PWA | Physical install/standalone/update/offline shell | V23 production Chromium lifecycle and root/nested scope only | PENDING_HTTPS and owner/device availability |

## Defects and feedback

No owner defect report or screenshot received at preparation time. Do not invent defects, screenshot evidence, severity assignments or sign-off. Follow the guide's feedback template. On receipt assign a stable `UAT-DEF-001` onward, classify visual/functional/environment, record steps/impact/source/evidence, reproduce before changing code, record the targeted plan and fix/test commit, then ask the owner to retest affected rows. Unavailable environments stay pending; visual preferences do not justify an unsolicited redesign.

| Defect ID | Related acceptance IDs | Owner report / expected vs actual | Classification / impact | State / reproducibility / fix / retest |
|---|---|---|---|---|
| — | — | No feedback received | Unassigned | Awaiting owner |

## Separate release limitations

SOI conformity **BLOCKED**, recurring public provider capacity **BLOCKED**, production railway M12 **BLOCKED**, physical acceptance **PENDING_OWNER**, actual HTTPS-host acceptance **NOT PERFORMED**, public deployment **NOT AUTHORIZED**. No documentation entry resolves these. [Detailed ledger](release/V23_RELEASE_ACCEPTANCE.md). No new feature cycle, package, tag, deployment or paid service is part of UAT preparation.

Exit from preparation: verified local startup and scoped fixture smoke; guide/tracker/learning/checkpoint published. **Stop owner-dependent work here.** Next step is owner inspection and evidence; only that feedback determines any frontend polish. Original milestone count remains15/16.
