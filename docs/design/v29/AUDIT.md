# V2.9 critical workflow audit and acceptance targets

Baseline: a0f94d256dc4b0b15598e4ce2fb4e08a01316527, rejected by the owner. This is the implementing agent's fresh critical audit beyond the owner's list, not a claim of an independent third-party reviewer or a new owner study. New source implementation has not started.

## Evidence and why the last redesign failed

Fresh fixture-only audit test passed in15.3s after correcting two audit-script assumptions about existing control names and selected-group editing. Those were fixture navigation corrections, not product fixes. It actually added Ahmedabad/Vadodara/Dahod/Surat to one group and Ajmer/Beawar/Jodhpur/Jaipur to another, selected group geometry, compared groups, searched/loaded/added two30-stop contract-fixture trains, compared them, viewed zoom levels, Saved/import error/coordinates/boundaries/settings/themes and phone snap states.21states ×390/820/1440plus2mobile states =65captures. [Raw observations](../../evidence/v29/baseline-observations.json), [run](../../evidence/v29/baseline.json), [capture directory](../../evidence/v29/before). Schedules are invented wire-contract fixtures, not actual trains; no provider was contacted. Local Atlas was used for deterministic map imagery; these captures do not certify the live OSM raster appearance.

Viewed actual phone train results, desktop schedule preview/country railway density, tablet layer/group controls, workspace/city group rows and prior current-source dark/error states. The baseline's supposedly selected train preview leaves the map showing the previously focused geographical group. The map does not preview that train until Add. This is a workflow failure that a valid adapter and green normalization tests do not catch.

The previous work improved tokens and shell geometry but retained the engineering forms as the product. It optimized the number of navigation links and preserved the old component composition instead of designing the Search→Preview→Add→Manage journey. Native controls filled the first fold; source paragraphs, persistent explanations and unrelated geometry controls competed with results. PAT-02means alignment rails, not a mandate for three primary destinations. Pattern compliance and an ordinal internal79.2%score were mistaken for evidence of coherent usability. The owner rejection invalidates that selection as the current product direction. The functional seams remain useful; the old presentation and score do not constrain the new design.

## Measured baseline friction

At390×900, the main search inspector has389px scrollable height. Search results occupy an811px flow, preview1036px, one added train2267px and two-train comparison3223px. The two-group comparison flow is2101px. Saved is1581px. These are content-height observations, not a measured number of human swipes. The raw controls count includes hidden disclosure descendants; it is not a count of visible first-fold targets.

| Defect | Evidence / source mechanism | Required correction |
|---|---|---|
| UX9-D01 P1 | Train View/Load schedule does not draw or fit a map preview before persistence; schedule-preview-1440 | Temporary preview layer, visibly separate from added layers; Add remains deliberate and the workspace is unchanged until it succeeds |
| UX9-D02 P1 | Train search begins with Search for selector, fictional checkbox, technical copy, method dropdown; railway-entry-* | Direct Places/Trains task, clear number/name versus station-pair modes; real-only normal UI, no fictional controls |
| UX9-D03 P1 | Add action and useful preview are below result forms;1036px preview at389px pane | Sticky primary preview/Add bar; timeline beside/above map preview, clear return-to-results and immediate second train |
| UX9-D04 P1 | Country-railway-1440shows intermediate stations as large ordinary pins in an overlapping chain | Dedicated terminal/intermediate/shared/selected railway symbols; zoom-aware visibility and label collision policy; accessible stop list |
| UX9-D05 P2 | Added-train/compare3223px inspector; search and selected layer management repeated | Search owns results/preview/add only; one coherent Layers experience owns visibility/color/focus/comparison/remove |
| UX9-D06 P2 | Full-width rail source band, permanent geometry card and unrelated ungrouped selector remain on every task | Compact source/accuracy status with contextual details; geometry tools appear for an explicit connection/measure task |
| UX9-D07 P2 | Layer group selection expands rename/mode/line/fill fields inside the row list, pushing peers away; layers-groups-820 | Compact identifiable rows and one selected entity inspector; common actions direct, advanced controls secondary |
| UX9-D08 P1 | Selected Jaipur belongs to Rajasthan, while Group for selected place says Ungrouped; screenshot/source reads deprecated place.groupId | Use actual canonical many-to-many memberships in a checked membership editor; do not infer membership from the legacy single-group field |
| UX9-D09 P2 | Workspace metrics say Selected places0after all8visible places are grouped; SpatialInfo receives ungroupedPlaces | State the chosen measurement scope and count accurately; global ungrouped geometry is not the user's selected set |
| UX9-D10 P2 | Fixed352/304px desktop pane; phone snap buttons/cycle are the primary affordance | Direct divider/sheet dragging, constrained sizes/snaps, remembered UI preference, synchronized map, keyboard alternatives |
| UX9-D11 P2 | Current narrow search/route workflows use one tall form scroller; keyboard handling relies on viewport CSS | Task-specific views and sticky actions; content/gesture ownership; VisualViewport enhancement and shortened-height checks |
| UX9-D12 P2 | Grid Atlas has coarse country context with weak regional hierarchy; standard raster is separate and lacks an authored dark counterpart | Research lawful muted/street/dark alternatives; zoom-aware country/state context and real attribution, no invented district/city geometry |
| UX9-D13 P2 | Geographical labels still collide at wide zoom; same-style railway pins amplify it | Screen-space prioritization for selected/terminal/shared labels and hover/focus/list equivalents, bounded update work |
| UX9-D14 P2 | Raw operating-day code/retrieval encodings sit near primary information | Human time labels; unknown operating-day meaning stays unknown; raw code only in technical details |
| UX9-D15 P2 | Save current workspace in map footer only navigates to Saved; it does not save | Clear Save map flow with actual library write/result, distinct from Open library; never fake confirmation |
| UX9-D16 P2 | Saved still mixes current map, named operations, groups and files in1581px flow | Maps/Groups/Files intent views with recognizable saved rows and explicit merge/replace/recovery paths |
| UX9-D17 P2 | Jaipur added notification persists into later group management and obscures the map | Ordinary add/selection feedback inline; infrequent meaningful alerts, no toast for routine navigation |
| UX9-D18 P2 | A train's draft/preview/selected entity can disappear on navigation; place draft alone was retained | Preserve resolved search/preview context in bounded session state while aborting stale in-flight requests; never auto-submit on return |

P1/P2 are engineering priorities for this milestone, not owner severity labels. No data loss or mathematical failure is alleged from these screenshots. Geometry/provider/library/regression contracts are retained.

## Complete feature/journey coverage

Feature IDs refer to the existing29-capability inventory. Source review and prior passing functional evidence supplement the fresh visual audit; unchanged PWA/geometry matrices are not rerun merely to call them fresh.

| Capabilities | Current friction / preservation boundary | V2.9intent and acceptance |
|---|---|---|
| F01 navigation/map, F28 preferences | State/camera stable but fixed layout and unrelated chrome | Direct map tool destinations, resizable/remembered pane and gesture ownership; one map survives all changes |
| F02/F03 place search/add, F06 bulk | Repeated selectors plus long lists; explicit requests/duplicates/cancel already safe | Search is the first field; direct result Add, clearly queued multi-entry, no automatic transmission or new provider |
| F04/F05/F07 edit/custom/order | Coordinate editing changes task; management disclosures and pagination work | Contextual selected-place editor, coordinate/map-pin alternatives, direct ordering with keyboard controls and original sequence recovery |
| F08/F09/F10 membership/group/style | Legacy membership dropdown contradicts canonical state; selected forms dominate peers | Visual layer rows; checked many-to-many membership; create/rename/style/hide/focus/duplicate/remove/recover/save without rebuilding group rules |
| F11/F12/F13 connect/measure/compare | Similar mode labels with different scope;0selected count; technical comparison output | Explicit active scope, recognizable geometry controls, readable summaries with advanced numbers available; guarded mathematics unchanged |
| F14 boundaries/F27 basemap | Limited hierarchy, long checkbox/source flow; no district/city assets | Zoom-aware available country/state context; selected overlays independent; unavailable levels explicitly absent; legal/SOI gate preserved |
| F15/F16 radius/click measurement | Buried below list/metrics; saved radius and temporary clicks differ | Direct Measure/Radius entry, contextual result and Finish/Clear; same persisted versus ephemeral semantics |
| F17/F18 railway enquiry/preview/add | Nested form, no map preview, primary Add below the fold | Real provider mode tabs, compact result cards, temporary route preview, timeline and sticky Add, readable provenance/unknown days |
| F19/F20 railway management/comparison | Duplicate long management and large station pins | One visual Layers section, independent routes/styles, terminal/dot hierarchy, shared IDs and clear comparison completeness |
| F21/F22/F23/F24 saved groups/maps/files | Long mixed flow; Save label sometimes only navigates | Intent views, actual save result, detached group/collection and exact rail refs, explicit add/replace, validated import/export and recovery/quota/race safeguards |
| F25/F26 theme/units | Technically functional but many native-form rows | Cohesive tokens, readable states and contextual units; app versus map theme remains deliberate |
| F29 PWA | Shell cache80entries/512KiB, passive update, no provider/config/data caching | Preserve policy and root/nested scope/offline work; optional heavy renderer must not become an offline-shell dependency or bypass cache limits |

## Pre-implementation usability targets, scenarios A–K

Interaction counts exclude typing characters and ordinary scrolling; count purposeful control activations, selected options and confirmations. Final evidence must record actual counts and scroll, not infer them from a screenshot. A target is not yet a pass.

| Scenario | Target before implementation | Required proof |
|---|---|---|
| A four Gujarat cities/group/color | Search reachable in1activation, each deliberate search+Add2; group from selected points via one clear grouping action, name/color and confirmation | Actual four additions and exact memberships/color; no hidden API call or duplicate addition |
| B Rajasthan/compare | Same repeated-add flow; comparison reachable within2activations from Layers; both group identities and readable outcome together | Both groups retained, shared membership not lost, independent geometry and bounded comparison |
| C Dadar–Ajmer enquiry/preview/add | Number/name path ≤5activations before Add excluding text; station-pair path ≤8including canonical selections/date; no unrelated settings or mandatory full-panel scroll to Add | Real adapter fixtures plus separate bounded live-provider smoke when appropriate; preview does not persist; timeline + source/destination + sticky Add |
| D another train/manage/compare | Retained results; second View stops + Add ≤2activations once a result is available; management via one layer selection | Two independent refs/colors/styles, shared-station comparison and clear scheduled-versus-live wording |
| E country railway view | Terminals/selected/shared stations prioritized; intermediate symbols do not form a chain of city pins | Same dense fixture at country/region zoom; visual footprint and marker/label counts recorded |
| F station inspection | Hover/focus/selection or one44px stop-row action reveals details; full ordered occurrences remain accessible | Zoom-adaptive symbols/labels, keyboard selection, null-coordinate gaps and shared IDs retained |
| G desktop divider | Pointer drag resizes smoothly within constraints; collapse/expand thresholds; keyboard alternative; size survives reload | Pointer/keyboard tests, same map node, bounded preference parsing/storage failure, no remount |
| H phone bottom sheet | Direct handle drag with three snaps; scrolling never drags map; primary search/Add reachable in every valid snap/keyboard layout |320–430and short landscape, emulated touch/viewport changes; actual physical keyboard remains separate |
| I mixed saved map | Save result reflects actual write; Maps view restores groups and exact railway refs with explicit schedule reload | Invalid/quota/race/migration and detached snapshots retained; no timetable substitution |
| J basemap/boundaries | Change style via direct map control; regional hierarchy without showing every admin level | Attribution always visible; dark/streets/muted context;36state dataset truthful, district/city unavailable unless sourced |
| K provider/missing-data errors | Inline recoverable error, no fiction controls/results/fallback; map remains usable | Request/rate/cancel/version guards, safe null gaps, human retrieval/validity labels and preserved prior workspace |

## Audit conclusion and next action

The rejected shell is a recoverable functional baseline, not the next design template. Select a new concept only after rendered phone/tablet/desktop journeys show a different task structure, genuine route preview, compact entity management and cartographic hierarchy. Then implement through scoped behavior tests and actual screenshot corrections. No owner acceptance or source/host gate is closed by this audit.
