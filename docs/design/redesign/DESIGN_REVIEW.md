# Internal prototype review and selection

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
