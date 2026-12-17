# GL-LEARN-027 — Measure and preserve map identity

V2.2 continuation: `dense-labels.spec.ts` observed1000tooltips before bounded sampling. Registry now keeps all markers but samples100permanent labels plus selected pin above200places, with visible policy text. Final1000labeled desktop restore530ms/select84ms versus integrated-before2182/128ms;390pxphone575/102ms. Same profiling method, one sample, no field INP claim. Explain why DOM tooltip creation can dominate spherical geometry and why selecting a suppressed label must reveal it without replacing focused marker DOM.

## Problem and evidence

At1000 labeled points, the original production fixture selected a place in~3547ms and replaced focused marker DOM. Geometry itself was not the primary bottleneck. Profile10/25/50/100/250/500/1000 with labels on/off before choosing architecture changes; keep fixtures, browser/CPU and method in evidence.

## Stable identity and effects

`frontend/src/map/markers.ts` owns one Leaflet layer and a registry keyed by place ID. New IDs create markers, changed fields update existing nodes/tooltips, removed IDs detach handlers/layers. Stable identity preserves keyboard focus and avoids wholesale DOM work. Enter/Space explicitly select; tooltip binding alone does not implement selection. Text uses textContent, never imported HTML.

`MapView.tsx` separates static background/country work, connection geometry and incremental markers. Dependency arrays should reflect each effect's actual inputs. Cleanup remains essential during unmount/reinitialization; performance optimizations must not leak observers/listeners or change geographic semantics.

## Bounded UI without losing data

`ui/PlaceList.tsx` shows100rows/page, preserves global numbering and move actions, and reveals marker-selected places on another page. Pagination bounds DOM without limiting saved locations. Closed `SpatialInfo` details do not mount tables; pair computation is lazy and still limited50points. Disclosure alone hides content visually but does not stop React building hidden rows.

## TDD and verification

`tests/e2e/performance-regressions.spec.ts` observed RED failures for marker activation/focus, list size and hidden tables, then passed GREEN. The same profiler recorded1000labeled selection~102ms after changes, while initial labels still cost~2845ms. This is one local sample with automation/paint overhead, not a guarantee or field INP. Optional heap/long-task metrics are browser-specific. Optimize measured user costs, then retain behavior tests.
