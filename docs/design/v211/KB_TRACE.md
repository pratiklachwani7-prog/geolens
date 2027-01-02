# Knowledge Base trace, 2 January 2027

Source: Knowledge Base V1.4.0 (99 rules, 67 references). Skills used: `project-engineering-workflow` as the main one, with `responsive-design` and `ux-architect` rules where they applied. Each row names the rule, what changed and the test that would fail without it.

| Work | Rules | Change | Evidence |
|---|---|---|---|
| GL11-M13 map style choice | UX-005, UX-008, A11Y-002, A11Y-004 | Picture choices with a name, a tick and a note, usable by keyboard | `v211-refinements.spec.ts`, "map styles can be compared and chosen by keyboard" at 320, 390 and 1280px |
| GL11-M06 plain wording | UX-003 for error texts; otherwise the owner's brief | "Workspace" became "map"; each panel says what it does; directions are named, not only numbers | `spatial.test.ts` compass test; wording used by the browser tests |
| Saved maps | TYPO-001 | Saved maps are compact cards. The open map shows its real counts, not the last saved ones | `v211-refinements.spec.ts`, "saved maps" |
| 400% zoom | A11Y-007, RESP-001 | The map and panel keep a usable height at 320x256 | `responsive-accessibility.spec.ts` |
| Framing of added places | RESP-003 | Pins are fitted below the map buttons, measured at run time | `framing.test.ts`, `map-framing.spec.ts` (failed at 360 and 390px before) |
| Focus icon in dark mode | A11Y-001 | Icon lines use the text color; contrast at least 3 | `map-framing.spec.ts` (1.3 before) |
| Tile notice | A11Y-006, UX-008 | The notice can be hidden and does not return while the map moves | `map-framing.spec.ts` |
| GROUP-005 default colors | No rule; owner defect | A new group or train takes a color that its own kind does not use yet | `map-lifecycle-model.test.ts` (19 of 24 sequences failed before) |
| GROUP-003, MAP-001 lifecycle | REL-001 | 24 seeded sequences of 120 actions check references, drawing and saved copies after every step; changes from another tab are adopted, not overwritten | `map-lifecycle-model.test.ts`, `saved-map-restoration.spec.ts` |
| Imported files and links | SEC-014, SEC-016 | Size, count and shape limits; anything invalid is refused whole | `import-export-v2.test.ts`, `export-share.spec.ts` |
| Map notices | A11Y-006 | One stack; brief success, lasting warnings | `v211-refinements.spec.ts`, notice tests |
| Page security policy | SEC-013 | Scripts and connections are limited to named sources | `index.html`, `public/_headers`, release browser tests |
| Station search | PERF-006 | Waits before asking and ignores old answers | `v211-stations.spec.ts` |

Exceptions: SEC-009, SEC-010, SEC-012, SEC-015 and SEC-017 to SEC-019 concern accounts and servers, which this app does not have. PERF-003 skeletons are not used: loading is shown in words because results have no fixed shape.
