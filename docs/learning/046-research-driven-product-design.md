# GL-LEARN-046 — Research-driven product design

Used in the comprehensive redesign and implementation; not studied by the owner. Existing learning IDs and unchecked study boxes are preserved. Knowledge source: supplied AI Design Intelligence System V1.0.0, with exact file hashes in docs/design/redesign/knowledge-base-snapshot.json.

## Context before style

PAT-18 and INS-34 distinguish a context-matched product from an unmotivated pile-up of popular visual patterns. A mapping utility needs persistent spatial context and efficient repeated tasks. Portfolio showreel choreography (REF-02), liquid navigation (REF-10) and experimental scroll effects (REF-17) do not become requirements merely because they are attractive. The decision framework compares product domain, task frequency, input method, accessibility and performance.

GeoLens compared map-first, list-first and command-first prototypes. The actual1440px captures measured1088px map width for the352px map-first inspector, versus720px for list-first. The command overlay covered important geography. These observations support selecting the cartographic workbench; they do not establish owner preference or production quality. Source: WORKSPACE_DESIGN.md, DESIGN_REVIEW.md and prototype.html under docs/design/redesign; test: frontend/tests/design/prototype.spec.ts.

## Traceability and evidence levels

RESEARCH_INTEGRATION.md maps actual INS/PAT IDs to GeoLens problems, proposed code and evidence. Observed source behavior, creator claims, design inference and tested implementation are different evidence levels. The KB manifest has stale inaccessible-source metadata inconsistent with later completion reports; that discrepancy is recorded rather than silently converted into independent verification. Its unexecuted comparative evaluation is not a GeoLens score.

Exercise: explain why a successful static KB validator or attractive prototype cannot prove provider handling, storage safety or physical-device usability. Interview: when should a designer reject a reference pattern even if its implementation is technically sound?

## Systematic geometry and hierarchy

PAT-01/02/06 and INS-01–03/12–15 motivate4px spacing, consistent alignment rails, readable body text, tabular coordinates and intentional nested radii. Those rules should reduce arbitrary visual decisions; they are not a mandate to make every control a rounded card. PAT-04/05 separates chrome color budgeting and dark surface luminance from actual data-series colors. User-chosen group/train colors must remain independent.

The prototype's first review found an unreadable theme control, light ocean in dark mode, loose rows and a small/platform-dependent icon. Iteration2corrected them and was rerendered. This is meaningful critique of actual output, not a perfect-score claim. Relevant source: prototype.html; captures: docs/evidence/redesign/prototype/iteration-1 and candidate-*.

## Responsive composition and honest acceptance

PAT-03/10 treats phones/tablets/desktops as different compositions, not scaled screenshots. Safe areas and dynamic viewport units are helpful, but do not certify a physical software keyboard or WebView. Maintain visible44px targets, keyboard alternatives and a useful map beside or above the task surface. Record full states, recovery, typography/zoom and device gaps.

Primary sources for implementation verification: [MDN VisualViewport](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport), [CSS viewport lengths](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length), [Capacitor workflow](https://capacitorjs.com/docs/basics/workflow). Capacitor packaging is a future separate build/native lifecycle, not something implied by a responsive web candidate. No native application or public deployment is produced by the design study.

- [ ] Trace one GeoLens decision to a real INS/PAT ID and its trade-off.
- [ ] Compare the three rendered compositions and explain their task costs.
- [ ] Inspect prototype iterations and identify the concrete corrections.
- [ ] Distinguish internal design approval, working-app verification and owner/device acceptance.

## Implementation lessons and debugging

PAT-10/11 became concrete in ExplorerShell: three primary destinations, a labelled search task, secondary Settings and per-task inspector scroll memory. A new browser test first observed240px becoming0after returning from Layers; the ref plus layout-effect restoration made that test GREEN. Another RED showed an unsubmitted query becoming empty after navigation. App now retains a bounded SearchDraft in session memory; SearchPanel still aborts requests and clears result state on unmount. Restoring a draft is not permission to submit it again.

PAT-03 became separate phone map/inspector grid rows. Expanding the inspector changes the map's available size; existing ResizeObserver invalidation keeps Leaflet accurate. The non-overlap browser test checks the map bottom against the pane top. Physical software keyboards remain a separate acceptance problem; CSS dynamic height is not proof of them.

PAT-04/05/07 exposed a real token-alias problem: changing ink to pale text in dark mode also made an old notification background pale while its foreground stayed white. The full-page contrast check caught the1.1ratio. The notification now has a deliberate dark action surface. A fixed storage warning also covered the new header Search; moving it into normal inspector flow preserved its alert and recovery message without blocking navigation. Layout correctness includes failure states, not just the attractive happy path.

Saved now separates actual current-map save, named workspaces, reusable groups and files/backups without changing library semantics. RailwayPanel.managementOnly reuses real layer controls in Layers without rendering an enquiry form. Existing tests retain cancellation, malformed/untrusted data, provider/version, reference-only persistence, quota, race, migration and recovery assertions while navigation steps legitimately change.

The visual-state capture initially hit the provider's intentional1200ms request guard instead of its intended503fixture. The correction advances the fixture browser clock between deliberate queries; it does not weaken the production limit or replace the expected503with a generic assertion. Compare fixture setup failures with actual product failures before editing passing functionality.

Code: frontend/src/ui/ExplorerShell.tsx, ui/SearchPanel.tsx, ui/PlaceCard.tsx, App.tsx, workbench.css, features/railway/RailwayPanel.tsx and features/workspaces/WorkspacePanel.tsx. Tests: e2e/redesign-shell, redesign-states, real-railway, workspaces-v2, visual-v21 and viewport-flow; static PWA lifecycle is isolated from provider-fixture files. [Readiness and limitations](../REDESIGN_READINESS.md).

- [ ] Reproduce a lost draft or scroll position with a browser regression before adding state.
- [ ] Explain why a display token alias can break a notification in dark mode.
- [ ] Explain why virtual time belongs in this fixture test while the live request guard stays unchanged.
