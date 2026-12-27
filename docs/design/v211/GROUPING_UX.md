# Corrective grouping interaction

Owner GROUP-004/GROUP-005 and part of UX-001 are independently reproduced, with the canonical membership model retained. This is consumer interaction correction, not a new workspace architecture or visual identity.

## Reproductions

Normal Places displayed five selection/group buttons before selection began. The contextual requirement is one compact Select control. Per-place overflow had no direct group target/Add/Move controls. `grouping-ux-red.json` records these two actual gaps after opening the correct Places list; the initial hidden-pane harness probe is archived separately.

The color RED is independent: open a group draft, type its name, create another group in Layers and return. The retained draft's default was still the now-used color. `group-draft-color-red.json` records the duplicate suggestion. Both panes previously stored a default suggestion as though it were an explicit choice.

## Implementation and scope

Normal mode exposes Select. Selection mode exposes count, Select all, Cancel/clear and contextual Create/Add after a nonempty selection. Finishing an assignment returns to normal; Cancel clears the selection and closes its form. Place focus remains independent. Select retains its descriptive accessible name. Cancel includes its visible word in the accessible name for speech input. Review caught and independently reproduced the intermediate label mismatch with an Axe rule; the correction retains this explicit regression.

Per-place overflow offers a group target and explicit Add/Move. Add shares memberships; Move replaces them through existing domain operations. The App action reads the latest committed canonical workspace, preserves camera/other fields and uses one stable callback, avoiding camera-only invalidation of memoized rows. Invalid operations remain visible warnings; no detached group collection or renderer reload was introduced. Target references use live-ID pruning.

`ui/useDataColorDraft.ts` represents only an optional explicit draft override. Without one, both creation panes derive the current least-used palette suggestion from committed places/groups/trains. Another entity taking a suggested color updates the uncommitted suggestion; a user-selected draft color survives pane changes. Committing resets the draft override, not stored entities or their explicit colors. Palette exhaustion retains the existing deterministic least-used policy.

Nine focused cases pass across Chromium/Firefox/WebKit: compact entry/contextual create/cancel, direct Add/Move/share/reload/marker retention and competing draft allocation/explicit override. Build and lint pass. Final affected72case regression passes across all three engines, including1000place/20group node-retention bounds, owner A/B, legacy/ordered drawing ownership, Measure and search. Full104unit/7native, build, lint and format pass; after the final accessible-name correction18focused three-engine cases also pass with the explicit speech-input label rule. Exact publication/CI follows. The earlier69pass/3fail run exposed only the obsolete always-visible0selected assertion. The updated eight-city test reenters selection and explicitly verifies0selected and every checkbox unchecked, retaining its geometry/color/reload/camera assertions. The matrix was rerun after the sticky-action and brief-notice changes, not as an unchanged benchmark replay. These local checks do not close the broad owner defect rows or device acceptance.

## Actual visual review

Fresh Chromium light phone normal/selection, dark desktop normal and phone overflow captures were inspected. Normal mode has the compact entry and retained identity; desktop still showed an unnecessary persistent success block, and phone selection actions could leave the viewport while selecting rows. The viewport-ratio-zero regression independently reproduced the scrolling problem. A sticky contextual bar now keeps Create/Add in view while selecting rows; an open assignment form remains normally scrollable. Successful assignment uses the existing brief routine notice instead of a persistent inline block. Fresh corrected phone selection/overflow and dark desktop captures were inspected, including actual visible Add/Move controls. Overall pane heading/density, overlay collisions, train hierarchy and the full width/touch matrix remain corrective G/H work. Original owner screenshots are unavailable; these are generated fixture captures.
