# Group state and renderer ownership audit

Corrective mission2026-12-27; foundation source20b9265. This is an evidence-led audit, not closure of all owner reports. [Defects](OWNER_DEFECTS.md), [ordered scope](CORRECTIVE_EXECUTION.md).

## Authoritative data and ownership

| Concern | Existing source and lifecycle | Finding / acceptance |
|---|---|---|
| Active places/groups | `domain/types.ts`, `workspace.ts`; one Workspace reducer in App | Stable IDs; no independent active group collection added |
| Membership | `features/groups/groups.ts`: ordered group.pointIds; missing arrays read legacy Place.groupId | Multi-membership preserved. Explicit old single-place assignment moves; additive assignment shares. Operations materialize ordered references. Legacy parsing/roundtrip remains under test, no silent model change |
| Group mutation | add/update/remove/recover/member/move/order functions; App replace validates through restoreWorkspace | Deletion removes active group and its legacy membership references, preserves places and other memberships; invalid restored state is rejected |
| Undo/history | Workspace.groupRecovery and named-map previous saves | Explicit detached recovery snapshots, not active groups or renderer inputs. Their presence is not group existence; restoring must not revive obsolete view choices |
| Current persistence | App synchronously writes committed workspace; legacy raw backup is kept before extension migration | Clean owner journeys show deletion persists after reload; older/mixed snapshots require separate probes |
| Named maps/import/export | WorkspacePanel/library/interchange | Detached validated snapshots; reopening active named map in owner B does not revive deleted groups. File reads use request/mounted/active-map guards; leaving Maps cancels pending imports |
| Place focus | workspace.selectedId and reducer focus/remove actions | Separate from group membership and bulk selection; no new focus coupling introduced |
| View references | App newGroupId, Measure scope, comparison ids, group inspector/form target | A confirmed defect: missing IDs were hidden by derived fallbacks but retained in local state. Explicit recovery of the same ID silently reactivated them |
| Map input | App mapWorkspace filters visible places but retains group definitions; legend reads canonical workspace | Visibility and existence remain distinct; hidden members do not become ungrouped; shared visible memberships retain a marker |
| Group geometry | geographicalLayers → `map/groupLayers.ts` keyed registry | `group:<id>` ownership; signatures cover points/mode/style/world offset; removal detaches group, children and SVG renderer. Owner A/B clean-workspace handles detach correctly |
| Ungrouped geometry | separate `__ungrouped__` owner and global mode | Deleting a group can legitimately return preserved places to an explicitly selected global mode. Distinguish newly derived ungrouped geometry from leaked group-owned nodes; do not reset the user's global mode to conceal this distinction |
| Markers/labels | keyed place marker registry, canonical station registry; scoped group identities/styles | Group removal preserves place marker nodes and restores independent identity; dedicated railway ownership remains separate. Broader import/rapid/async/hidden-state matrix is pending |
| Async comparison | result carries input stamp; bounded calculation is explicit | Changing inputs hides obsolete results. Retained selection IDs needed pruning before recovery; additional metadata/race probes remain |
| Color allocation | shared DATA_COLORS allocator and explicit style fields | Existing choices remain persisted; default draft timing/palette exhaustion and cross-interface consistency are phase D audit items, not marked fixed |

## Reproductions and correction boundary

Fresh fixture owner A adds Dahod/Godhra/Ahmedabad/Surat/Vadodara, groups three/adds two, changes hull mode, deletes while inspected, verifies canonical memberships/options/legend/Measure/owned SVG disconnection/preserved markers/camera, adds another place, reloads and verifies no resurrection. Owner B creates overlapping groups, compares them, deletes all, checks no orphaned paths/options/results, reopens the active named map and creates/saves/reloads a fresh group. Both pass on the clean current source; they do **not** dismiss owner GROUP-001/GROUP-002under other persisted/build states. Captures before/after were actually inspected. Initial selector-only probes are not claimed as product defects.

Minimal coupled RED: select First/Second comparison, scope Measure to First, select First in Layers, delete First and explicitly recover it. Canonical deletion succeeds, but comparison First becomes checked, Measure returns to First and new-place assignment selects First without new user choices. `group-reference-recovery-red.json` records all three incorrect values while Second remains correctly selected. This isolates retained view IDs from canonical deletion, named-map restoration and renderer cleanup.

Correction: `ui/useEntitySelection.ts` derives a live ID universe from canonical entities and prunes deleted choices before commit. It owns only view choices, never entities or memberships. Comparison, Measure, entry assignment, group inspector/pending deletion and assignment target use this policy. Valid unrelated choices persist. Explicit recovery restores the entity, not its deleted selection. Batched creation is validated against the next render so a new group still opens its inspector; a dedicated empty-create/delete regression caught and corrected an over-eager intermediate candidate.

No group data model, IDs, explicit colors, history, renderer/math, backend or state-management dependency was replaced. The reference-pruning slice is remotely verified below.

## Published reference checkpoint and descriptive-result correction

Reference pruning is published as `2f553b20165e8d7288835932acdbb6b862d96aa8`, verified against the remote development branch. Exact [run52129945796](https://github.com/pratiklachwani7-prog/geolens/actions/runs/52129945796) succeeded:104unit/7native,101application browser and6static cases plus geometry/build/lint/format/audit gates. Main remains unchanged. This verifies the identified subset of GROUP-003, not every owner-reported deletion condition.

A second independent RED renamed First group after calculating First/Second comparison. Canonical options showed Renamed group, while the retained result still said First group. The result stamp included IDs, modes and coordinates but omitted descriptive names. The correction includes group and place names in the stamp; it invalidates old text until explicit recalculation without clearing valid choices or requesting data. The failing report is `group-rename-red.json`; all three engines pass `group-rename-green.json` against the rebuilt production assets. An initial post-edit run used stale preview assets and is archived separately, never presented as verification of the correction.

All27 fresh affected cases pass across Chromium/Firefox/WebKit in group-ownership-matrix.json. Fresh ownership probes cover both legacy Place.groupId and ordered multi-memberships across path/shape/hull/all-to-all. Hide detaches old path handles; restore creates the owned geometry; deletion removes only the selected owner while preserving unrelated/shared markers and four canonical places, and reload retains deletion. Straight SVG segments may have zero-height bounds, so ownership is asserted through attached paths with line commands, detached handles and absence after removal, rather than an inappropriate rectangular visibility test. The fixture seeds once per browser context, not on reload. Selector, SVG-bound and fixture-reseed probes are archived as harness diagnostics, not product defects.

## Remaining matrix

Complete legacy/ordered sequence invariants, save/export/import after deletion, hidden/shared groups, Measure and comparison recovery, all-place deletion, empty/populated groups, rapid cycles, workspace replacement, delayed responses and renderer label/popup ownership. Preserve shape/path/hull/all-to-all limits and unrelated geometry/marker/camera identity. Test normal-mode and per-place assignment discoverability separately; the inspected current capture confirms an oversized disabled grouping block, to be redesigned in phase D. Investigate stale-build/worker provenance if a reported disappearance problem does not reproduce; owner screenshot files are currently unavailable.

## Persisted-state investigation, 2027-01-02

A fresh browser session did not show the owner's defects, so old saved data and other open copies were tested.

| Checked | Finding |
|---|---|
| Local storage | Three faults, all reproduced by a failing test first: an older tab overwrote newer changes (map and saved collection); one stale reference discarded the whole map; a deleted group's outline was redrawn by the map-wide mode |
| IndexedDB | Not used anywhere in `frontend/src` |
| Older maps | Fixtures in `tests/fixtures/saved-maps.json` were produced by running the group code at `d8a0a65` (single membership) and `dfcc494` (`main`). Both open unchanged and delete cleanly |
| Service worker | Network first for the page and its files, so an online visit gets the current build. Offline it can serve the last build. A tab left open keeps its old code until reloaded |
| Renderer | Group lines are SVG owned by group ID and were removed correctly. Ungrouped lines are painted on a shared canvas, which SVG-only checks cannot see; the new checks count both |
| `main` versus this branch | Same membership rules. `main` has all three faults above |

Deletion policy: places stay, all membership references go, the last removed group can be recovered. Repair only drops references; it never changes places, coordinates or styles, and imported files stay strict. If two tabs edit at the same moment, the last save wins.
