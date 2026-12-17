# V2.1 responsive product design

2026-12-16. Owner authorizes internal design review/implementation. Keep React/Leaflet/plain CSS, no second map or UI framework. This plan precedes major redesign.

## Actual audit and research

Inspected actual local-grid fixture screenshots `../evidence/v21-before-desktop.png` (1440px) and `../evidence/v21-before-mobile.png` (375px). Oversized repetitive desktop sidebar, three stacked map headers, tiny serif text; mobile scrolls through tools to reach geography and lacks persistent navigation. Editing/style/analysis compete. These are generated fixture captures, not user-provided images/public tiles.

ui-ux-pro-max system search returned marketing hero/wellness typography: rejected as unsuitable. Narrower map-navigation guidance supports keyboard pan/zoom/selection and non-drag alternatives. Owner palette/fonts/navigation take precedence.

## Identity and components

Calm geographic workspace: map first, concise tools, direct measurement. Central primitives: navy #141B4D, royal #2B3A9E, periwinkle #4F63D8, mist #E6EBFD, lavender #EEF0FF, peach #FFE9E0, coral #F2745F, success #3DBE8B, error #E5484D. Semantic surface/text/border/focus/selection/status map to light/navy-dark themes. Navy on coral; error messages dark text on light surface. Subtle lavender→peach gradient outside map, no busy motif on geography.

Licensed self-hosted Bricolage Grotesque headings/Figtree body, swap/fallback, no external font calls. Fluid clamp headings,16px base, tabular coordinates. Sentence case; remove repetitive uppercase metadata. See typography source/contrast document.

4px spacing scale,8/12/16/24/32 gaps. Major map/overview radius28; rows16/inputs14/pill actions. Thin borders/restrained shadows.44px touch targets, focus offset, distinct disabled/loading/error. Glass only over map with solid/reduced-transparency fallback. Real form labels and local validation.

## Five destinations and wireframes

Home: real search/add/path/area/import actions, current count and saved entry, same map context; no fabricated recent maps.

Map: signature large map, modes/tools, location list/measurements. Keep5 geographical modes, never travel routes. Plain navy pins in unordered mode, numbered path/shape. Selected coral plus noncolor ring. Royal5px round route; hull periwinkle18% fill/2px outline. Labels can be hidden for dense maps.

New pin/editor: deliberate search/paste confirmation/coordinates/edit/cancel; notice/empty/ambiguous/error. Drop pin has keyboard coordinate alternative. No automatic provider calls.

Layers: real basemap/markers/labels/countries/Indian regions/style/theme/units, all persisted. Visible source caveat.

Saved: actual library save/open/rename/duplicate/delete/recovery plus bounded JSON/CSV/GeoJSON. No fake profile. Immediate current snapshot persistence plus explicit library save; quota failures visible.

One reducer/map survive hash destinations; direct links and browser Back work without server routing. Nav Home, Maps, New pin, Layers, Saved.

Phone320–599: immersive viewport map, compact tools, bottom nav with safe-area inset. Scrollable destination surfaces; map details sheet peek/medium/expanded with handle and button/keyboard alternatives. Peek leaves map/attribution usable, fields scroll above keyboard, no page horizontal overflow.

Tablet600–1099: narrow rail, collapsible320–360panel plus map; narrow portrait can use sheet if geography gets unusable. Desktop1100+: compact rail,360–400 independently scrolling panel, remaining space map; collapse expands map. Existing ResizeObserver invalidates Leaflet.1920 extra width goes to map, not text.

Short landscape reduces header spacing, dvh with vh fallback,44px targets; scroll rather than clip. Safe-area gutters/nav; visual keyboard resizes viewport.200% zoom naturally narrower layout; decimal inputmode; no disabling zoom.

## Interaction, states and accessibility

Keep keyboard map pan/zoom/buttons, Enter/Space marker selection/focus. Order buttons remain alternatives to pointer drag. Sheet buttons supplement drag. Dialog trap/restore, skip link, polite status and nearby errors. Reduced motion/transparency respected.

One path creation animation only on explicit mode action, bounded small sets; no replay on pan/rerender; skip reduced-motion/large sets.150–250ms feedback. Loading/empty/provider ambiguity/storage/import/geolocation denial have real recovery. My-location permission only on click; coordinate-entry alternative.

## Phases and internal review

1. Verify/profile/commit performance separately.
2. Tokens/fonts/navigation/layout; five destination/Back test, actual light/dark phone/tablet/desktop images.
3. Recompose editor/layers/saved; boundaries/groups/import; preserve provider/storage/keyboard journeys.
4. Spatial tools/overlays/persisted radius and responsive details.
5. Chromium/Firefox/WebKit where supported;14 widths320–1920, landscape/zoom/large text/pointer/keyboard/safe areas/offline. Detailed captures320/390/430/768/1024/1280/1440/1920; real devices manual checklist.
6. Actual visual self-review removes an unnecessary decoration, rerender/axe/full checks. Honest lab timings, no invented field Core Web Vitals/universal compliance claims.

Internal review: map-first destinations resolve observed hierarchy, local fonts/existing renderer bound dependencies/data transmission, shared state preserves storage/seams. Owner scope authorizes implementation. Source/real-device limitations stay explicit.
