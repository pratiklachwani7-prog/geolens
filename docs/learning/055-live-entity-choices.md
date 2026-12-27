# GL-LEARN-055 — Live entity choices and deletion

Status: corrective V2.11 implementation; owner study pending.

A group's existence and memberships belong to the canonical Workspace. An inspector, comparison checkbox or measurement scope owns only a reference to that entity. Hiding a missing reference in the rendered dropdown does not clear the stored view choice: Undo may restore the same stable ID and silently reactivate it.

The owner-workflow regression reproduced three such choices together. Canonical deletion succeeded, but after explicit recovery the comparison checkbox, Measure scope and new-place group assignment all returned to the deleted ID. A second valid comparison choice remained selected. This distinguished view-state lifetime from failed canonical deletion or an orphaned SVG.

`frontend/src/ui/useEntitySelection.ts` uses the current entity IDs to prune view choices before React commits. It does not copy entities or memberships into another store. Comparison, Measure, entry assignment, group inspector/pending deletion and assignment targets share the policy. Valid unrelated choices persist; Undo restores the entity without reviving a deleted choice.

React batches a parent entity creation and its inspector choice in one event. Rejecting every choice against the handler's old entity list would break newly created inspectors. Candidate choices are checked against the next render; a dedicated empty-group creation/deletion case caught this intermediate mistake. Conditional state adjustment is guarded by the entity-universe key or invalid choices and converges immediately; no asynchronous cleanup timer, forced remount or page reload is used.

Membership remains the supported ordered multi-membership model. Legacy Place.groupId is a compatibility input when an ordered array is absent. Group deletion preserves canonical places and other memberships. Explicit recovery snapshots and named-map previous saves are separate from active groups and renderer ownership. No storage version or explicit color choice changes here.

Tests: `v211-owner-groups.spec.ts` drives full owner A/B journeys and the coupled delete/recover choices; `group-lifecycle.test.ts` uses an independent expected-membership map across legacy/ordered inputs, moves/shares/hide/rename/delete/recovery/point deletion, ten recreation cycles and export/import after each step. Existing1000place/20group geometry/node-retention and Measure/search regressions are retained. These checks do not automatically close other owner reports or certify physical devices.

Files: App.tsx, ui/MeasurePanel.tsx, features/groups/GroupComparison.tsx, GroupAssignment.tsx and GroupPanel.tsx. [Audit](../design/v211/GROUP_STATE_AUDIT.md) records the ownership and remaining matrix.

- [ ] Explain existence, visibility, membership and view selection as different lifetimes.
- [ ] Reproduce the three stale choices and show why a dropdown fallback is insufficient.
- [ ] Demonstrate deletion/recovery preserving a different valid selection.
- [ ] Explain batched creation and why the inspector must validate against the next render.
- [ ] Trace legacy membership through deletion and interchange without changing semantics.

Interview prompt: why can deleted data disappear correctly yet a recovered entity regain an unwanted selection? Identify the state owner and demonstrate the missing invalidation seam.

A result cache also owns a lifetime: if its output displays group/place names, those names belong in its validity stamp. The rename regression reproduced correct canonical options alongside stale descriptive results. Names now invalidate the comparison until explicit recalculation; geometry algorithms and chosen groups remain unchanged.
