# V2.9 rendered concept selection

Internal review, 2026-12-24. This is agent inspection of actual fixture browser captures, not owner acceptance or real railway validation.

## Evidence and selection

`frontend/tests/v29/concepts.spec.ts` renders all three compositions at390,820and1440pixels, with the same local countries/states and invented railway contract fixture. It imports the existing group comparison engine rather than inventing comparison numbers. Images and raw bounds live in `docs/evidence/v29/concepts/`; the structured run is `docs/evidence/v29/concepts.json`. No public providers or application storage are used.

| Concept | Observed advantage | Observed cost | Decision |
|---|---|---|---|
| A: Direct task canvas | Direct Places/Trains/Layers/Maps; full-height desktop map; preview and persistent Add share a pane; visual rows fit tablet first fold | Four mobile tabs consume64px; the map needs an explicit usable minimum during sheet expansion | SELECT for implementation |
| B: Journey board | Horizontal timeline makes a scheduled journey legible without a long vertical panel | Permanent152px desktop timeline reduces map height; generic Explore conceals Places versus Trains; mobile collapses back to essentially the same sheet | Reject as global architecture; reuse timeline rhythm inside selected journey |
| C: Canvas dock | Broad continuous cartographic surface and lightweight floating inspector | Inspector occludes the map; lower dock competes with attribution/legend; Find again conflates Places/Trains | Reject as global architecture; reuse restrained contextual map tools |

Selection follows the actual tasks: A makes train discovery one primary navigation action without privileging trains over groups, and gives Layers a stable home. It changes the previous Workspace/Layers/Saved plus nested Search structure, rather than recoloring it. The map and its functional engine remain mounted.

## Corrections found by rendering

- The board used a fixed percentage column that ignored its resize control. The prototype test failed; it now uses the same constrained width variable and keyboard resize passes.
- The route disclaimer overlapped the zoom buttons. It now reserves their width; map credit also reserves the attribution corner.
- Mobile sheet actions were36px; changed to44px.
- Actual dark preview inspection revealed dark ink inherited from the light root despite updated variables. The body now resolves its own semantic foreground. A passing workflow assertion alone did not catch this visual defect.
- Endpoint and shared-station overlap in the invented dense fixture remains a production renderer obligation: use canonical deduplication, terminal priority, zoom-aware intermediate dots and collision-aware labels. Do not copy the simple prototype renderer wholesale.

The prototype is intentionally isolated. Its local Add/visibility controls demonstrate interaction only; it does not establish production persistence, provider behavior, full accessibility, saved-reference compatibility, real operating days or railway tracks. The production implementation must retain the existing guarded engine and verify those seams separately.

## Implementation targets

Use A with a resizable remembered desktop inspector, direct drag mobile sheet and click/keyboard alternatives. Search trains displays real enquiries only; preview draws and fits the temporary route before Add. Layers owns management; a selected layer replaces the list with a focused inspector. Saved maps, reusable groups and interchange become distinct library intents. Primary actions stay visible without scrolling through technical data. Source and raw encodings remain accessible in contextual details. Keep original milestone and owner/device gates unchanged.
