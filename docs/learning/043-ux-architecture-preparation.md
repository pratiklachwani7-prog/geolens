# GL-LEARN-043 — UX architecture before redesign

Status: used for **documentation preparation**, not implemented as a new frontend and not owner-studied. Builds on031responsive shell,032browser evidence and038owner acceptance. Actual deliverables: [feature inventory](../ux/FEATURE_INVENTORY.md), [reuse map](../ux/REUSE_MAP.md), [owner reports/tracker](../UX_REDESIGN_PREPARATION.md). No design package/provider/dependency installed.

Information architecture groups and names capabilities so users can find a task. A feature inventory records what exists; it does not itself choose future navigation. GeoLens already has five hash destinations in frontend/src/ui/ExplorerShell.tsx and App.tsx. Place search, group management, train search and saved-state operations cross these contexts. The preparation maps29existing capabilities to actual paths/actions/tests so a future IA proposal can improve access without deleting functionality.

A user journey models intent → entry → action → result → recovery. Task-oriented design asks how a user adds a point, compares two groups or reopens a saved collection, rather than starting from decorative panels. Existing SearchPanel.tsx candidate Add and CoordinatesForm.tsx Add point prove implementation exists; the owner's missing-direct-add report concerns experience/discoverability until a reproduction establishes otherwise. Keep report, implementation evidence and diagnosis distinct.

Progressive disclosure reveals advanced work when relevant, preserving primary actions and required warnings. Existing GroupPanel selects contextual controls, GroupComparison uses details and deliberate calculation, and SpatialInfo defers large tables. This is implemented context, not approval of current hierarchy. Future proposals must retain visible fictional-data/accuracy, transmission confirmation, destructive replacement and failure recovery while reducing competing controls.

Visual hierarchy, design systems and responsive composition define relationships among type, spacing, controls and useful map area. Existing styles.css tokens/fonts/breakpoints are implemented but rejected/unapproved for the next design. The missing Antigravity analysis must be evaluated for map-specific fit; no typography/grid/spacing values are invented here. Design-to-code means mapping each approved prototype action back to existing state/provider/library contracts, then verifying equivalent behavior and owner acceptance.

The architecture map separates reuse of domain/workspace.ts, domain/spatial.ts, features/groups/railway/workspaces logic and keyed Leaflet rendering from presentation components/layout. Recomposition must preserve canonical IDs, shared membership, exact railway refs, raw backups, cancellation, keyboard identity and bounded calculations. It does not justify a new map engine/backend or copied algorithms inside components.

There is no new runtime algorithm or complexity claim in this documentation. Inventory/reuse review scales with inspected features/modules; proposed implementation performance must be measured after actual changes. Verification now is source-reference/content review and bounded Markdown/link/token checks. Existing tests (navigation-v21, viewport-flow, resilience, multilayer-groups/railway, workspaces-v2, railway-migration) are future regression seams; their historical passes do not certify a future redesign or actual phone/tablet use.

Official accessibility reference already used by the project: [WCAG2.2](https://www.w3.org/TR/WCAG22/). This link is a learning reference, not a new compliance certification or fabricated Antigravity research conclusion. The forthcoming design applicability record must identify the actual supplied research source/revision and adaptation rather than claiming a design package implemented these principles.

Interview prompts: How does an inventory differ from an IA proposal? Why can Add exist in code while remaining undiscoverable? Which state contracts survive a visual redesign? Why are automated viewport checks insufficient for owner acceptance?

- [ ] Trace a place-add and saved-group-open journey through current entry/action/state/error/test seams.
- [ ] Explain the14owner reports without inventing screenshots, severity or root causes.
- [ ] After research arrives, map one principle to a GeoLens task and identify where the analogy fails.
- [ ] Compare an approved future prototype with existing callbacks/tests and name the changes requiring RED→GREEN.
