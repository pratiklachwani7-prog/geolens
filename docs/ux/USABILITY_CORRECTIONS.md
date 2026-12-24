# Targeted usability corrections

V2.9owner rejection supersedes the earlier presentation acceptance direction. Historical UX-001–014functional fixes remain recorded; a new [critical UX9defect audit](../design/v29/AUDIT.md) and [14milestone ledger](../design/v29/EXECUTION.md) track full experience engineering. Do not call the rejected a0f94d2interface owner-accepted or repeat a palette-only correction.

Owner scope, 2026-12-21: functional UI organization and responsive defects are authorized. Comprehensive identity/navigation redesign awaits Antigravity review and owner approval. Owner frontend acceptance remains CHANGES_REQUESTED; physical devices pending. Original milestones 15/16, groups 7/7, railway 7/8; M12 and RAIL-M1 retain production-source blockers.

## Feature organization audit

| Feature / objective | Previous entry / frequency | Related features / problem | Target placement |
|---|---|---|---|
| Search/add places | New pin / frequent | Map, groups; map search navigated away | Inline map search plus compatible New pin entry |
| Coordinates, bulk entry | New pin / occasional | Same point creation; repeated navigation | Shared editor in workspace search |
| Selected places | Maps and New pin / frequent | Selection, focus, ordering, membership; tall rows | Compact rows, direct Add, explicit memberships |
| Group assignment | Below location list / frequent | Multi-selection, create/color; undiscoverable grouping | Retain assignment next to locations; group controls also in map |
| Group geometry/style | Layers / frequent | Independent visible layers; separated from points | Group panel available in map and Layers compatibility entry |
| Group comparison | Group panel / advanced | Measurements, bounded polygon math | Existing expandable comparison beside groups |
| Trains | New pin select / frequent | Shared map; obscure entry | Named Trains workspace action, shared existing editor |
| Train layers/details | Train search / occasional | Color, visibility, fit, comparisons | Compact layer list and selected-train controls; timetable disclosure retained |
| Distance/area | Maps / frequent | Current ungrouped geometry | Preserve contextual metrics |
| Radius/bearings | Maps / advanced | Geometry and map click tools | Existing disclosure retained |
| Save/open/manage | Saved / occasional | Groups, collections, mixed train workspaces | Save/view actions at workspace footer; existing single library |
| Import/export | Saved / advanced | Backups, GeoJSON, all local entries | Existing saved destination; no main-sidebar library duplication |
| Themes/units/boundaries/basemap | Layers / occasional | Preferences and accuracy warnings | Existing settings destination; no new permanent tabs |

No algorithm, request contract, schema or persistence replacement. Photon category normalization now distinguishes explicitly tagged railway stations from unspecified station types; entity names/coordinates remain unchanged. Existing hash destinations stay compatible. Map controls remain one shared Leaflet instance. Duplicate access is intentional compatibility during targeted correction, not a finalized navigation design.

## Defect tracker

All rows have pending owner acceptance. Source paths relative to frontend/src. Capture keys below identify before/after evidence; automated results are recorded in the verification ledger.

| ID / reported defect | Root cause / correction | Source / regression seam | Capture key / status |
|---|---|---|---|
| UX-001 feature arrangement | Editor and map split; inline search and named domain actions | App, ExplorerShell / usability, navigation | W / implemented; local behavioral checks passed |
| UX-002 malformed results | Entire result was generic button; inline metadata; separate copy/type/region/action | ui/SearchPanel, styles / usability | S / implemented; local behavioral checks passed |
| UX-003 Add discoverability | Map search navigated away; Add in selected places and inline repeated search | App / usability | S/L / implemented; local behavioral checks passed |
| UX-004 phone/tablet | Tall headings, cramped sheet; compact header and explicit search-sheet request | ExplorerShell, styles / viewport, usability | S/G/T / implemented; local behavioral checks passed |
| UX-005 excessive spacing | Nested result container/button padding; compact row styles | styles / screenshots | S/G / implemented; local behavioral checks passed |
| UX-006 alignment | Default centered button text and inline metadata | SearchPanel, styles / usability | S/T / implemented; local behavioral checks passed |
| UX-007 oversized controls | Global primary look and permanent action rows; neutral base, explicit primary and contextual location disclosure | styles, SearchPanel / visual evidence | S/L / implemented; local behavioral checks passed |
| UX-008 decoration | Promotional destination headings and permanent kicker | ExplorerShell / navigation | W / implemented; local behavioral checks passed |
| UX-009 saved organization | Saved entry distant from active workspace | App footer / usability, workspaces | V / implemented; local behavioral checks passed |
| UX-010 groups | Controls in settings, membership not visible in location rows | App, PlaceList, PlaceCard / multilayer-groups | G/L / implemented; local behavioral checks passed |
| UX-011 railways | Search hidden in editor selector; result content was action label | App, RealRailwaySearch / real-railway | T/R / implemented; local behavioral checks passed |
| UX-012 scrolling | Large result controls and headers; compact hierarchy/disclosure | styles / continuous resize and screenshots | S/G / implemented; local behavioral checks passed |
| UX-013 hierarchy | Name/type/admin/actions visually merged | SearchPanel, RealRailwaySearch / usability | S/T / implemented; local behavioral checks passed |
| UX-014 component consistency | Generic blue button rule; neutral default, explicit action variants | styles / accessibility + screenshots | S/T / implemented; local behavioral checks passed |

## Evidence protocol

`tests/e2e/usability.spec.ts`: deterministic Photon-shaped Dahod town/admin/station fixtures; these are test entities, not new geographic assertions. Before capture flag UI_BEFORE records the actual baseline application. New behavior failed first on missing separate Town text. All external requests intercepted; service workers blocked. Three baseline search captures are in `docs/evidence/usability/before-search-{390,820,1440}.png`. After screenshots are actual rendered app captures, not design mockups or owner evidence. Root screenshot/ was absent; the reported owner screenshot was not available as a local image.

Additional baseline capture uses an isolated detached worktree at 064ced40, sharing installed dependencies through a junction; it does not alter main history or owner data. No public services are needed.

## Remaining acceptance

Owner must review corrected search/add/group/rail/saved flows on actual devices. Virtual keyboard and toolbar zoom fidelity cannot be certified by viewport emulation. Antigravity-led comprehensive redesign and political-boundary/provider deployment gates remain separate. Known large-library import/backup size mismatch remains documented in prior readiness and is outside this UI correction.

## Paired capture index

All keys refer to actual screenshots at390/820/1440px in [before](../evidence/usability/before/) and [after](../evidence/usability/after/). S=search, W=workspace-groups (map and independent colors), L=locations (compact list), G=groups, T=trains, R=two-trains, V=saved. For each key the same filename/width exists in both directories. Phone evidence is390px, tablet820px, desktop1440px. [Evidence description](../evidence/usability/README.md).

## Verification ledger

- Unit91Vitest +7native pass; lint and root/nested builds pass.
- Initial affected suite107pass/1WebKit mixed-fixture marker wait failure; exact report retained in usability-browser-initial.json. Three isolated WebKit diagnostics then passed unchanged assertions. No timing assertion weakened.
- New RED loops: malformed Town metadata, grouping below list, stale Coordinates mode when reopening map search, explicit railway category normalization. All four reached GREEN. An additional compact-row disclosure test failed before implementation and passed afterward.
- Broad affected111case three-engine suite passed. After final row disclosure,18focused three-engine cases and3custom-edit/remove/ordering cases passed; no old assertion removed. Root/nested static12cases pass across three engines, including CSP/cache/PWA and restored group/railway references. Installed Chrome159.0.8154.112 and Edge159.0.4402.72:8cases pass, with both path scopes. Hosted publication follows.
- Review performed directly using actual code and screenshots; no independent reviewer claim.

Direct code review found and corrected shared-results flex leakage, stale coordinate-mode entry, overly broad station naming and an accidentally removed Home primary layout rule. Screenshot review also corrected the tablet search-row wrap threshold and removed the inherited border from the phone sheet handle. No domain data, provider request policy, timetable reference or PWA caching policy changed. The transient initial WebKit five-second marker wait did not reproduce in three diagnostics or the broad111case rerun; it remains disclosed rather than assigned an invented root cause.

Final two CSS review corrections were checked through refreshed actual captures and focused long-name/theme/keyboard cases; no full unchanged matrix replay. Required111case broad matrix preceded the compact disclosure;18final focused cases plus3edit/remove/ordering cases verify that later change. Static and installed matrices cover root/nested paths. Generated historical regression captures/reports were copied into evidence/usability/regression-refresh before original tracked bytes were restored. Current reports: usability-browser.json, usability-final-focused.json, usability-static.json and usability-installed.json.

## Owner review checkpoint

1. Search Dahod or another ambiguous place; inspect type/region, add several results in Maps, clear/edit a query and confirm immediate markers.
2. Select Gujarat cities and Rajasthan cities, choose colors/modes, hide/show and compare. Inspect membership labels and Actions and coordinates, including keyboard reordering.
3. Open Trains, search a real number/name or canonical station pair/date, load/add two schedules and use layer selection/color/visibility/fit/timetable/comparison. Straight connections must remain labeled as L2 rather than tracks; fiction requires explicit opt-in.
4. Use workspace-footer save/view actions; save and reopen a mixed geographical/train workspace. Existing reference-only timetable reload behavior remains explicit.
5. Record actual phone/tablet/desktop, browser, viewport/orientation and keyboard behavior, then approve or report each remaining UX issue with a screenshot. All visual/device approval remains pending until that response.

Stop after verified source publication and hosted CI. Continue the comprehensive redesign only after Antigravity analysis and owner design approval. No public deployment has been performed.

## Hosted accessibility correction

Initial source14eb419 hosted run50733980355 failed with62/63browser passes: existing full-page axe check reproduced a label-content-name-mismatch. The disclosure said Actions and coordinates while its aria-label said Actions for Ahmedabad. Local reproduction failed identically. The correction includes the visible phrase in its accessible name, updates corresponding interaction steps without removing assertions, makes Added result names match their visible state, and uses visible Load schedule text matching the train action name. Extra axe assertions cover added place results and populated train results. Corrective24case three-engine verification passed; corrected exact-head CI follows. This is a real regression fixed in this cycle, separate from the non-reproduced initial WebKit wait.

The accessible-name fix allowed the existing test to reach its later resize/zoom sequence, exposing a deterministic map crash in Chromium/Firefox (and the same path under WebKit). Trace: removed tile layer _resetView accessed null.getCenter after Fit places. MapView cleanup called tile.off() before tile.remove(); Leaflet1.9.4 Layer._layerAdd registers a once-remove listener that performs map.off(events,this), so removing all listeners first suppressed its internal unsubscription. Cleanup now removes the tile before clearing remaining listeners. This is a lifecycle correction, not a map library or geometry replacement. Existing responsive/accessibility test assertions remain unchanged. Final24case three-engine verification passed after cleanup order correction; populated place/train result axe assertions and refreshed captures also pass.

Corrected source77094315ca193aaaf8cc3188d710ae16a40ac33a is normally pushed/matches remote. Final source verification repeated the affected root/nested static12cases and installed Chrome/Edge8cases after the tile lifecycle correction; all pass. Accessible-name/lifecycle24case report is usability-accessible-names.json. Actual captures were refreshed and reviewed after the semantic correction. Exact hosted run50735257427completed SUCCESS for corrected source77094315. Final documentation-only own tip/CI is verified separately in Git/final response. Stop for owner review; all14defects retain pending owner acceptance.
