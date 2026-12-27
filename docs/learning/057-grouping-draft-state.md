# GL-LEARN-057 — Contextual grouping and draft colors

Status: implementation under corrective verification; owner study pending.

Canonical group membership, place focus, temporary bulk selection and a draft's suggested color have different lifetimes. Reuse the existing membership operations for direct and bulk actions; do not create a second group collection in a menu. Add shares memberships; Move removes other memberships while preserving the one canonical place.

A suggested color is derived data until the user explicitly chooses it. Storing the initial suggestion as an override makes a retained draft stale when another pane creates an entity. `frontend/src/ui/useDataColorDraft.ts` stores a nullable user override and otherwise derives the current allocation. Both GroupAssignment and GroupPanel use it. Committing resets the draft override; existing colors stay unchanged, and palette exhaustion follows deterministic least-used selection.

The stable per-place event callback reads the latest committed Workspace reference in App. It avoids replacing the camera with an old captured workspace and avoids giving every memoized PlaceCard a new callback on camera-only changes. That reference is not another mutable entity store.

Tests: `frontend/tests/e2e/v211-grouping-ux.spec.ts` reproduces the five-button normal block, absent direct Add/Move and stale draft color. It verifies sharing versus moving, persistence, unrelated marker retention, explicit color preservation and cancellation independently of focus. [Implementation and visual review](../design/v211/GROUPING_UX.md).

- [ ] Explain canonical membership versus focus and temporary selection.
- [ ] Demonstrate Add versus Move with a shared place and reload.
- [ ] Reproduce the competing draft default and preserve a user override.
- [ ] Explain why a callback must preserve the latest camera and workspace.
- [ ] Compare rectangular visibility, viewport reachability and actual visual inspection.
