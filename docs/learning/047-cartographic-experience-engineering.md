# GL-LEARN-047 — Cartography and experience engineering

Introduced during V2.9audit/research. Owner study remains unchecked. Implementation/test references will be added as the new slices actually exist; a proposed technique is not a verified feature. [Audit/targets](../design/v29/AUDIT.md), [research](../design/v29/KNOWLEDGE_AND_CARTOGRAPHY.md), [current ledger](../design/v29/EXECUTION.md).

## Cartographic hierarchy and tile choices

Implementation checkpoint: `src/map/detailedBasemap.ts` is an optional lazy base renderer with local worker and source-origin validation; `src/map/railwayMarkers.ts` owns dedicated station symbols/collision priority; `ExplorerShell.tsx` owns pointer/rAF/viewport sizing; `RailwaySchedule.tsx` keeps ordered occurrences and human source time; `WorkspacePanel.tsx` shares one guarded Save controller. `tests/e2e/v29-experience.spec.ts` covers five focused browser seams; complete compatibility/static/PWA/owner verification remains pending. The ~996kB optional module exceeds the unchanged512KiBcache response cap, so fallback is a correctness requirement, not just a loading decoration. [ADR005](../adr/005-direct-task-canvas.md). Synthetic catalog/provider/hook are now isolated under tests/fixtures.

A basemap supplies orientation while the user's groups/routes supply the main argument. International, state, local administrative, road/water/place and user layers should not share one visual weight or appear at every zoom. A data source's existence does not establish legal boundary accuracy; absent district/city geometry cannot be invented. Attribution and data licenses are separate from MIT application code.

Raster tiles arrive as already painted images. Vector tiles deliver features for a client renderer/style, enabling scale-dependent weights, labels and dark palettes but adding GPU/worker/bundle cost. The V2.9research found a current CARTO key requirement and a no-key OpenFreeMap option. Neither a familiar URL nor a free-data license establishes hosted-service permission or SLA. Leaflet can retain existing overlays with an optional GL basemap bridge; full renderer migration is not automatically necessary. Research is not installation or successful integration.

## Zoom-dependent symbols and label collision

Railway station identity and stop occurrence are different: a shared station can appear in several services or repeatedly within one journey. Deduplicating symbols must not erase ordered timetable occurrences. Terminals, intermediate stops, shared stations and selected stations need different shape/scale/priority, beyond color alone. Low zoom should not show a chain of full city pins. Labels require screen-space priority/collision decisions and hover/focus/list alternatives, not only a global point-count cutoff.

Straight links between known stops remain schematic geographical connections. Missing coordinates create gaps; no missing track is reconstructed. Scheduled data is not live train location. Retrieval time, journey date and validity are different facts. An operating-day encoding must remain unverified until its meaning is established.

## Adaptive panels and pointer ownership

CSS width checks do not prove a natural responsive workflow. Pointer capture, drag thresholds, constrained widths/heights and snap positions need a deliberate model. A handle owns its gesture; scrolling content and the map must not receive the same drag. Keyboard separators/buttons remain alternatives, not a reason to omit direct touch dragging. rAF-bounded updates and existing map ResizeObserver avoid remounting the map for each movement.

Safe-area and dynamic viewport units help, but virtual keyboards also change the visual viewport and focused-input visibility. Browser emulation can test some resize/gesture paths; it cannot certify actual Android/iPhone/iPad/Safari behavior. Persist UI sizing separately with bounded validation and graceful storage failure; never reset geographical workspaces to change a panel.

## Journey design, visual regression and performance evidence

The a0f94d2baseline had valid adapters and green tests while Load schedule did not preview the train on the map before Add. It also displayed a legacy single-group field that contradicted canonical memberships. Source contracts, visible workflow and actual owner acceptance need different evidence.

Define interaction/scroll/readability targets before implementation, then compare the same scene/state/viewport. A screenshot is not a human study and an ordinal critic score is not owner acceptance. Include empty/loading/error/long names/dense routes/keyboard/dark/drag states. Correct discovered defects and retain both before and after, rather than generating images as a checklist.

The current PWA bounds cache entries and decoded response bytes; a large optional map renderer cannot silently become required for offline shell startup. Measure actual built assets, rendering/memory and interaction before adopting it. Domain timing, DOM restore time, frame feedback, CLS and field INP measure different things. Never rename one as another.

- [ ] Explain raster versus vector styling, renderer cost and provider permission.
- [ ] Design a terminal/intermediate/shared/selected station symbol hierarchy.
- [ ] Explain station identity versus ordered service occurrence.
- [ ] Define a screen-space label budget and accessible alternative.
- [ ] Explain pointer capture, snapping, scrolling ownership and keyboard alternatives.
- [ ] Distinguish layout viewport, visual viewport and actual software-keyboard testing.
- [ ] Compare a full user journey against an implementation-module form.
- [ ] Explain why green regression and an internal score did not prevent owner rejection.
- [ ] Explain optional renderer loading versus the bounded offline-shell cache.
