# Groups and fictional railway explorer — functional guide

Targeted usability update: Maps offers Places search and Trains directly; Add location opens the shared editor without leaving the active map. Location actions and coordinates are available through each row disclosure, with Focus directly available. Group assignment and group controls precede long lists. Save/view actions at the workspace footer open the existing Saved library. New pin and Layers access remain compatible. [Correction report](ux/USABILITY_CORRECTIONS.md).

Real railway update2026-12-21: New pin→Trains now defaults to real Loko enquiry. Search number/name or explicitly find/select station codes plus date, load the desired schedule, review actual range/nearby alternatives, then Add real journey. Saved references include optional date/retrieval metadata; reload each deliberately and review a changed version. The fictional workflow below now requires explicit demo opt-in. [Current evidence/source limits](REAL_RAILWAY_READINESS.md); no live running/booking/verified tracks or automatic fictional fallback.

This documents the approved functional extension, not owner design acceptance. The current frontend was rejected; final redesign awaits Antigravity analysis. Use a disposable browser profile or exported backup for experiments. All workspaces are browser-local and unencrypted.

## Independent groups

1. Add places through New pin or import existing points in Saved. In Layers, create a named group and select it to reveal contextual controls.
2. Choose that group's color, visibility, mode, solid/dashed line, width and fill opacity. Five modes operate independently: markers, connected path, all-to-all, closed shape and convex hull. Global Maps controls affect ungrouped places; groups retain their own modes.
3. Select points in the place list and use the bulk assignment controls to add membership to an existing/new group or move membership. Add preserves other memberships; move removes them. New pin's target group assigns a newly added point directly. A shared physical point remains one canonical record and one marker, with multicolor/text membership identity.
4. Select a group to rename, reorder/remove members, fit, duplicate, delete with confirmation or recover the most recently removed group. Removing a member/group does not delete its physical point. Deleting the point prunes all its memberships.
5. Group summaries show counts, ordered path/perimeter, spherical area where valid, midpoint of wrapped extent and bounds. Select2–10groups for contextual distance/common-membership comparisons. Polygon intersection/union is available only for supported valid regional polygons; an explanation replaces unsupported results. Values are approximations, not surveying/road-routing measurements.

At most50points per all-to-all layer,300polygon vertices and9000estimated aggregate rendered edges are supported. Expensive output is explicitly suppressed with a warning. Storage guards allow2000groups; this is not a claim that every maximum configuration renders smoothly.

## Saved groups and collections

In Saved, save a detached snapshot of a current group. Rename/recolor/duplicate/delete/recover saved snapshots separately from the live map; later edits do not mutate their source. Add a snapshot into the current workspace: matching coordinates reuse canonical points; conflicting IDs at different coordinates are remapped.

Named saved workspaces are collections of geography, independent groups, preferences and railway selections. Save/open/rename/duplicate/delete/previous-save recovery use the existing library. Workspace JSON captures one current map; complete collection export/import captures the library and saved groups. Import replacement asks for confirmation and preserves a previous library backup. Keep file exports outside browser storage. File imports are bounded2MB; the internal library guard is8millioncharacters and browser quota may be smaller. A large previous-library backup exceeding the file-import bound needs external export/manual recovery rather than a promised one-click restore.

Old place/group workspaces remain readable. Before an extension write the raw workspace is retained once as a pre-layers backup; malformed raw state is retained separately. Do not clear browser storage to diagnose an error before exporting/backing it up.

## Fictional train workflows

1. In New pin, select **Search for → Trains** and deliberately enable **Use fictional train data for search**. Existing saved railway references load the exact local catalog for restoration. No live/real train search is performed.
2. Search90001 to see two distinct fictional service matches; search `Loop` for a partial name. Results show service/range identity; add the desired result explicitly. Add another result to compare on the same map alongside places/groups/boundaries.
3. For station search select canonical source/destination options. Synthetic Alpha and Synthetic Alpha Junction are different IDs; codes disambiguate names. A→A returns a real ordered loop occurrence in the fixture, and B→A is permitted only when A appears later. No synthetic result means real services were not searched.
4. Each selected train has independent visibility/color, selection, removal, fit and L1/L2 accuracy. L1shows known station markers. L2draws straight geographical connections between consecutive known stops; these are not railway tracks. Missing coordinates break a path. All train routes remain separate.
5. Open ordered stop details for D+0/D+1 Asia/Kolkata arrival/departure, scheduled cumulative distance and nullable location. Shared station markers expose all service identities by hover/focus/selection; keyboard activation opens station details. Full stop lists are paged50at a time.
6. Select two or more comparison checkboxes for common/different scheduled station IDs, stop/unique counts, duration, scheduled distance, known straight-line sum and extent. Shared track segments are unavailable. If a selected catalog reference cannot resolve, comparison is explicitly incomplete; its stored selection survives without a substituted timetable.
7. Save/export the workspace or collection. Only source/version/service/stop-range references and user styles are retained, not a separate copied timetable. Reload reconstructs details only from the matching app-owned catalog. Offline shell support does not cache railway datasets; offline details may be unavailable.

**Fit all visible layers** combines visible geography, selected countries/Indian regions and known train coordinates on the existing map. **Fit visible trains** excludes geographic groups. Neither includes the worldwide basemap as a selected dataset. L3network estimates/L4verified service tracks, live status, booking and real operational validity are unavailable.

## Feedback checkpoint

Use the [owner guide](release/V23_MANUAL_ACCEPTANCE.md) and [UAT tracker](UAT_ACCEPTANCE.md) for actual browser/device/zoom/keyboard evidence. Generated fixture screenshots under evidence/multilayer are automation artifacts, not owner screenshots or visual approval. Provide Antigravity analysis and subsequent scoped design instructions for the next UX phase. Production railway integration separately requires the [source package](release/MULTILAYER_RAILWAY_SOURCE.md).
