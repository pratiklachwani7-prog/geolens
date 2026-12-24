# Internal prototype review and selection

Owner V2.9decision2026-12-24: REJECTED. This internal self-review/79.2%score did not establish actual usable experience. [New audit explains the failure](../v29/AUDIT.md); [UX9execution](../v29/EXECUTION.md) supersedes the approval below. Preserve the record as historical evidence, not the current design constraint.

Reviewed actual local renderings2026-12-23. This is a direct agent review, not independent reviewer or owner approval. Research role: design-critic; PAT-18/19 and12-dimension scorecard. Browser captures are labelled prototype/fixture output; provider/save controls are illustrative. Production functionality is not certified by this review.

## Composition findings

| Direction / actual evidence | Finding | Decision |
|---|---|---|
| A map-first1440px:1088px map,352px inspector | About75.6%width remains map; primary task remains beside both independent geometries. Clear top navigation and less chrome than baseline. | Select, subject to corrections and working-app verification. |
| B list-first1440px:720px map,720px inspector | Half the width is consumed by a list that does not need720px; map prominence loses to empty row space. | Reject as default; retain bounded list/pagination rather than another permanent wide-list view. |
| C command-first1440px:1440px map plus400px overlay | Overlay covers important spatial content while managing entities; opening/dismissing it adds repeated task transitions. | Reject as primary architecture; a labelled search action can still open a focused inspector without a command-overlay dependency. |

## Prototype iteration1 defects

| ID | Severity / evidence | Pattern / cause | Correction and retest |
|---|---|---|---|
| PR-01 | P1: study theme switch has white text on white in light captures | PAT-07/19; prototype header inherits text color but button surface differs | Explicit contrasting study-control colors; rerender before implementation selection. |
| PR-02 | P1: large light ocean block in dark1440capture | PAT-05; map-country fill changed but map-region background stayed light | Dark map canvas surface; rerender. Production must theme local grid/context without recoloring actual external tile imagery or changing saved group colors. |
| PR-03 | P2: long rows consume most of inspector; few actual fields | PAT-01/02/06; row minimum/padding too generous | Reduce prototype row minimum68px; keep44px action targets. Production secondary actions should occupy a More disclosure instead of a second permanent44px line per location. |
| PR-04 | P2: small focus glyph and platform-dependent gear | PAT-10/18; icon hitbox/representation | Explicit44px focus target and SVG settings icon. Production icons must use consistent SVG strokes and accessible names. |
| PR-05 | P2: mobile row text ends at navigation edge | PAT-03; narrow nonmodal sheet intentionally scrolls, but visible remaining content needs a clear scroll path | Preserve one inspector scroll region and explicit expand/minimize. Working-app tests must reach last row, errors and actions at320px/short landscape/large text. |

Iteration1 captures and measured widths retained in evidence/redesign/prototype/iteration-1. Corrected captures retain the same content/viewports for comparison. No fabricated performance/user-preference score. Prototype interaction/full accessibility/physical-device dimensions are UNTESTED or illustrative; they are release blockers until checked on the working candidate.

## Internal implementation approval criteria

Proceed with A after PR-01–04rerender verification. Retain short persistent form labels, separate result actions and truthful async/storage states. Keep three primary destinations, labelled Search, secondary Settings and contextual Measurements. One map/reducer/library remains mounted. Preserve all old data/provider contracts, group/rail independence and existing protections. Compatibility hashes are inputs, not a reason to reintroduce redundant visible screens.

The production candidate must meet the preserved feature matrix and receive fresh three-engine/axe/viewport/performance/PWA/static testing, plus actual screenshot critique and correction. Owner and physical-device acceptance remain pending regardless of internal implementation approval.

## Iteration2 decision

Rerendered with the same fixture content and widths; prototype test passed. Viewed corrected light/dark1440captures: theme control is readable, dark ocean/canvas no longer has the light block, rows are denser and preserve focus targets, settings uses SVG. Phone and tablet captures remain in the prototype evidence set. **APPROVED FOR IMPLEMENTATION, direction A**, with PR-05reserved for actual-app320px/keyboard/scroll verification. This approval is internal design selection only. Production interaction, full accessibility, performance, device and owner acceptance are not inferred.

## Working-app critique and corrections

This is the implementing agent's internal review, not an independent reviewer or owner acceptance. Actual production screenshots and interaction tests supplement the prototype. Original content/390–820–1440viewports match the baseline captures; generated fixtures are labelled and are not owner screenshots.

| ID | Severity / actual evidence | Cause and concrete correction | Retest |
|---|---|---|---|
| WR-01 | P1 dark notification contrast1.1; full-page railway axe failure | Old ink alias became pale text and was also used as a background. Explicit dark notification surface | Corrected full Chromium64pass and cross-engine dark axe/rail cases |
| WR-02 | P1 storage warning intercepted header Search; quota/corrupt-storage tests timed out | Fixed banner covered a new action. Moved alert/recovery into inspector flow | Corrupt/quota/blocked-library journeys GREEN; navigation remains usable |
| WR-03 | P2 unsubmitted query lost across Layers; new regression RED | SearchPanel unmounted local draft. App retains bounded session draft, not results or request | GREEN, all three engines; no automatic provider request |
| WR-04 | P2 inspector scroll240→0on task return; regression RED | Shared scroller lacked per-task memory. Ref/layout-effect restoration | GREEN, all three engines |
| WR-05 | P2 phone Search icon lacked visible label; dense entry choices consumed result height | Visible Search text; taller search pane; inline choice rows; irrelevant group chooser omitted when no groups; tighter form spacing | Actual phone error/loading/results captures viewed;320–1920overflow/200%text/short-landscape checks pass |
| WR-06 | P1 actual WebKit dark selects had light native surface and pale text despite axe passing | Native control painting differed. Native color-scheme plus explicit closed-control appearance and chevron, retaining native selection | Before image retained in iteration-1; corrected actual dark390image viewed; final12theme/navigation cases pass |
| WR-07 | P2 WebKit color-picker fallback clipped hex inside44px | Wider bounded field, readable mono value, responsive group form columns | Corrected820group capture viewed, complete hex readable; final9group/capture/resize cases pass |
| WR-08 | P2 Saved primary save competed with management/file actions | Separate actual Current map summary/save, Named workspaces, reusable groups and Files/backups; no library rewrite |15three-engine saved-file/recovery cases in focused run pass; actual desktop Saved viewed |

## Diagnostic scorecard

Owner KB DESIGN_SCORECARD uses0–4, where3means good with documented gaps. These are internal diagnostic judgments from the cited evidence, not measured owner preference, independent certification or a fabricated perfect score.38/48=79.2%is a communication aid only.

| Dimension | Score | Evidence / remaining gap |
|---|---|---|
| Visual hierarchy |3| Map-first three-task shell; long provider/timetable inspections still require scrolling |
| Typography |3| Figtree roles, readable fields,200%text paths; actual device/font rendering pending |
| Color coherence |3| Pine/mineral semantic chrome, corrected dark/native controls; user-chosen data colors remain arbitrary |
| Layout composition |3|352/304pxinspector, useful map, phone non-overlap; owner composition preference pending |
| Spacing |3| Separator rows, aligned controls, responsive color fields; long heterogeneous metadata still wraps |
| Components |4| Native semantics and real empty/loading/error/cancel/save/recovery states verified in tested contexts |
| Responsiveness |3|320–1920, intermediate, landscape and zoom fixtures; physical keyboards/safe areas unverified |
| Interaction |4| Explicit actions, Back, non-drag controls, retained focus/draft/scroll and stable map identity in tested contexts |
| Accessibility |3| Automated axe/keyboard/zoom plus actual native-control review; manual assistive technology pending |
| Performance |3| Bounded1000points/20groups/3trains, retained unrelated geometry; local frame probe only, no field INP/device guarantee |
| Functional completeness |3| Existing place/group/rail/library/PWA journeys retained; external production source/host acceptance stays blocked |
| Product identity |3| Original cartographic workbench, restrained chrome, matching original SVG/installed icons; owner taste approval pending |

## PAT-19 hygiene applicability

Primary mobile navigation, logo, actual hash destinations/Back, form feedback, title/meta/favicon, narrow overflow, loading/error/recovery and source disclosures were exercised. No dead href="#", fake success, activity pulse or fabricated statistic is introduced. Contact links, marketing media, copyright-year footer and a mobile hamburger are N/A to this spatial workspace; labelled bottom navigation is its mobile navigation. Unknown hash routes resolve to Workspace; missing static assets return404. A custom public-host404and real host headers/installation remain future host checks. SVG/PNG artwork has explicit sizes; the local CLS probe observed0and an earlier0.001234sample, so no universal CLS=0claim is made.

**Internal decision: APPROVED as the engineering candidate with documented P2/P3 limitations; no unresolved P0/P1 in tested contexts. Public release/owner acceptance remains BLOCKED/PENDING by the separate readiness gates.** Close geography can still produce overlapping labels at wide zoom; Focus/zoom, concise names and the list provide alternatives. Physical touch/keyboard/screen-reader/installation and owner aesthetics remain untested, not approved by this score. See [readiness](../../REDESIGN_READINESS.md) for exact execution/publication evidence and source limitations.
