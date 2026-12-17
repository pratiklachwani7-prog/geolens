# GL-LEARN-031 — Responsive cartographic application

Status: used, not studied. Related IDs032browser compatibility and027performance. Existing React19.3.1/Leaflet1.9.4/plain CSS are retained; no router/UI/animation package. The design skill's marketing template was rejected after actual screenshot audit; owner palette/fonts and map tasks drove the interface. [Design/review/plan](../designs/v21-responsive-design.md), [font provenance](../designs/v21-typography.md).

`ExplorerShell.useDestination` validates a hash against five destinations and listens for hashchange. Anchors give direct links and Back; one App reducer and one MapView survive navigation. A router would add little for five local screens without server routes. App owns state, feature panels own controlled UI/domain modules, Shell owns layout/sheet interaction. Home actions invoke real editor/mode/import flows; Saved uses actual local collections.

Tokens centralize navy/royal/periwinkle/lavender/peach/coral primitives and semantic text/surface/border/focus. Dark theme remaps semantic tokens. A selected Search tab originally used dark royal on dark paper (1.48:1); axe reproduced it, semantic foreground fixed it. White on coral fails text contrast, so navy is used. Color does not replace selected rings/pressed states.

Self-hosted variable WOFF2 fonts use swap/system fallback: Bricolage Grotesque headings, Figtree body. Native font loading avoids runtime tracking requests; Latin subsets need installed fallbacks for Indic names. Tabular numbers stabilize coordinates/measurements. CSS fluid headings adapt without disabling browser zoom.

Layout: desktop rail + map +380px panel; tablet320px panel; phone bottom nav + map sheet. dvh follows changing browser viewport, vh is fallback; env(safe-area-inset-*) reserves device cutouts/home indicator. Scroll panels have min-height0, bounded overflow and no horizontal page scroll. ResizeObserver calls Leaflet.invalidateSize after layout changes. A hidden phone editor/layers surface also hides the underlying map from focus/accessibility so attribution cannot collide with navigation.

Sheet has peek/medium/expanded states. Pointer capture preserves a drag until release; explicit Expand/Minimize buttons and arrow/Enter/Space handling avoid essential drag-only behavior. Reorder handles move visible cards within a page; original move-up/down buttons are keyboard and cross-page alternatives. Pointer cancellation clears pending drag. Original sequence survives custom ordering.

Creation animation uses SVG paths only for explicit actions with2–50points, then returns to ordinary rendering; CSS reveals edges/waypoints/area once. Camera updates do not create a new token. Reduced motion skips SVG creation animation and CSS transitions. Long lists use100cards/page; dense maps sample at most100permanent labels plus the selected pin, retain all markers and show the policy explicitly.

Files: `frontend/src/ui/ExplorerShell.tsx`, `PlaceList.tsx`, `PlaceCard.tsx`, `frontend/src/App.tsx`, `frontend/src/styles.css`, map modules. Tests: navigation, reorder, creation-motion, dense-labels, visual matrix and preserved original browser journeys. Actual captures use fixtures, not production data replacement. Automated checks do not certify screen readers or physical devices.

Official study: [React state](https://react.dev/learn/sharing-state-between-components), [MDN Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events), [env](https://developer.mozilla.org/en-US/docs/Web/CSS/env), [viewport lengths](https://developer.mozilla.org/en-US/docs/Web/CSS/length), [ResizeObserver](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver), [WCAG2.2](https://www.w3.org/TR/WCAG22/). Native APIs were chosen over a gesture framework because the state machine is small and has button alternatives.

Interview: distinguish CSS pixels, device pixels, layout viewport, visual viewport and safe area. Why doesn't overflow:hidden fix an inaccessible form? Exercise: resize across759/760, enter coordinates in landscape, operate the sheet entirely by keyboard, enable reduced motion and follow a path creation token through MapView.

- [ ] Trace and explain the layout/input/state flow; reproduce one regression.
