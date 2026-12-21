# GL-LEARN-045 — Usability, CSS cascade and responsive evidence

Used in the targeted usability correction cycle; not yet studied by the owner. No new dependency. Preserve all earlier learning IDs and unchecked study status.

## Cascade and component variants

`frontend/src/styles.css` used `button, .secondary, .primary` to give every button a royal background, white text and pill radius. `ui/SearchPanel.tsx` rendered a result as a plain button containing inline spans. The result inherited the generic button presentation: centered content, merged metadata and a plus appended to coordinates. The owner defect was reproduced in actual fixture screenshots before changing it.

The correction gives base buttons a neutral surface and reserves the strong treatment for `.primary`. Result rows have separate `.result-copy` content and `.result-action` buttons. `.search-panel .results li` scopes the flex layout: `.results` is also used by GroupPanel, so an unscoped flex rule would unexpectedly rearrange group controls. Specificity selects which declarations win; CSS property inheritance is different. A button's background is a declaration matched directly by the generic selector, not a background inherited from its parent. Text color and font commonly inherit.

Exercise: inspect the matched rules for a result Add button, a primary Search button and a group row. Explain why changing only the background would leave the metadata hierarchy broken.

## Information architecture and disclosure

`App.tsx` reuses the same editor inside the map workspace. Places/Trains entry actions expose existing capabilities without adding another navigation or storage system. Existing New pin hashes remain compatible. Search results stay available after adding a result; added IDs disable the corresponding action. Manual submission, queue confirmation, cancellation and provider attribution remain intact. No autocomplete or background provider calls were introduced.

Group assignment moved before the paginated location list; its prior placement required scrolling past up to 100 rows. Membership names appear beside each place; Focus stays directly available while coordinates, edit/remove and both pointer/keyboard ordering controls use an explicit Actions and coordinates disclosure. Existing edit/remove/reorder assertions are preserved, with test interactions opening the disclosure first. Group controls are available in the map while Layers remains a compatibility access point. Saved entries themselves remain in the existing Saved destination; workspace save/view actions belong at the footer. Source warnings and timetable details retain disclosure rather than being deleted for appearance.

Exercise: add three locations, select them, create a group, change its color, compare with another group, and save the mixed map. Distinguish the canonical place from its many memberships.

## Flexible sizing, scrolling and touch

The search field can shrink through `min-width: 0`; its row can wrap at narrow widths. Result copy can wrap long provider names and administrative descriptions. Actions stay separate, remain keyboard reachable and retain 44px minimum target height. Compact padding reduces container size without shrinking touch targets. The existing sidebar provides the main scrolling region; no new nested scrolling list was added.

`ExplorerShell.tsx` tracks an explicit panel request alongside the selected sheet size. Reopening search after minimizing requests a usable sheet while preserving manual Expand/Minimize controls. The map and reducer remain mounted. The existing map ResizeObserver handles actual viewport changes. `100dvh` and safe-area handling remain in place; these cannot prove how an actual phone keyboard or browser toolbar behaves.

Exercise: continuously resize from 320px through tablet and desktop widths, use the keyboard instead of dragging, and explain which viewport evidence cannot establish physical-device acceptance.

## Tests and visual review

`tests/e2e/usability.spec.ts` covers separate metadata/Add actions, repeated map additions, long names in both themes, keyboard Enter, clear-and-focus, group assignment placement/membership and saved access. It first failed on missing Town text; a second loop failed on grouping below the list before that ordering was corrected. Tests intercept external requests and block service workers.

`usability-evidence.spec.ts` captures the actual built app with deterministic Photon/Loko wire fixtures, independent groups and two train layers at 390/820/1440px. Baseline captures come from detached source 064ced40. These are implemented UI screenshots, not design mockups, actual live timetable claims, physical devices or owner acceptance. Three-engine tests, axe and installed-browser tests answer different questions. A screenshot must still be reviewed for hierarchy, density and readability; a green build alone cannot answer those questions.

- [ ] Explain cascade versus inheritance using the original bug.
- [ ] Trace the inline search and group-assignment workflow in actual source.
- [ ] Review before/after captures and test long text, keyboard and touch alternatives.
- [ ] Explain automated viewport evidence versus owner physical-device acceptance.

Hosted CI caught a WCAG2.5.3 visible-label mismatch: Actions and coordinates was overridden by Actions for Ahmedabad. Include the complete visible phrase in the accessible name so voice-control users can name the control they see. The same principle applies to disabled Added result actions and Load schedule train actions. Existing full-page axe reproduced RED locally; corrected tests retain the original assertions and add populated-result axe coverage.

Leaflet cleanup order matters: MapView tile.remove() must run before tile.off(). Leaflet registers its own once-remove callback to unsubscribe map-level zoom/view events. Clearing listeners first suppressed that callback; a later Fit places used a removed tile with a null map and crashed the boundary. The existing expanded/resized/mobile axe journey reproduced this after its earlier label issue was fixed. Remove the resource through its lifecycle before clearing remaining callbacks; no formula or provider behavior changes.
