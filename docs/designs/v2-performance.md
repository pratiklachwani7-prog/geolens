# V2 performance design and internal review

## Final V2.2 integration profile

2026-12-17: dense-map RED observed1000permanent tooltips; GREEN samples at most100plus selected label above200points, preserves all markers and keyboard focus, explicit notice. Final desktop14scenarios and390pxmobile6scenarios: `../evidence/v2-performance-v22-final-desktop.json`, `../evidence/v2-performance-v22-final-mobile.json`. Integrated before sampling1000labeled restore2182ms/select128ms; after desktop530/84ms/hull218ms, phone575/102ms/hull183ms. Desktop reorder132/pan35/zoom460/remove248ms; phone133/32/332/253ms. Labels-off restore438msdesktop/446msphone. First cold context costs~1.5s even at smaller counts; these are one-sample automation/paint measurements, not monotonic scaling guarantees or field Core Web Vitals.

Local1000labeled budgets satisfied: desktop restore<=1500/select<=250/hull<=500ms; phone restore<=2000/select<=500/hull<=700ms. Shared pan<=250/zoom<=750/reorder+remove<=500ms,100DOMcards and<=101permanent dense labels. Production JS470.47KB (~143.79KB gzip), CSS42.13KB, local fonts97,992bytes; JS below500KiB budget and worker512KiB response limit. No clustering/WebGL/framework migration was justified after this measured improvement. Provider requests blocked, one browser, no test/profile concurrency in final matrices.

Owner-approved,2026-12-15. Migration commit2f998de verified before behavior changes. Reproducible production profile: frontend/scripts/profile-workspaces.mjs,7counts10/25/50/100/250/500/1000 ×labels on/off, external services blocked, local grid, one Chromium context/worker at a time. Timings include automation/DOM/paint overhead; browser long-task observer and optional heap metrics are approximate, not universal benchmarks.

Baseline evidence: docs/evidence/v2-performance-before.json. At1000: labels off restores~595ms/select303ms; labels on restores3242ms/select3547ms. At500 with labels select970ms. Smaller counts are mostly tens/hundreds of ms. Long tasks grow16at1000labels. This identifies DOM/layer work rather than pure hull math as the immediate bottleneck.

## Selected changes and alternatives

1. Keep marker identity for stable location IDs, update only changed position/index/name/style/selection/tooltip; remove only deleted IDs. Current selection/pan clears and recreates every DOM marker, also losing keyboard focus. Test the user-visible focus regression before implementation. No renderer migration needed.
2. Separate static grid/country layers from selection/camera-driven connection changes. Preserve current sampled geography and country behavior; stable layer ownership/cleanup keeps observers/listeners bounded.
3. Bound visible location cards with explicit100-row pagination rather than limiting locations or implementing a complex virtual-scroller. Global ordering/numbering/keyboard actions retained. Selection from a marker reveals its page. Measure DOM reduction and before/after latency; no claim of unlimited points.
4. Render expensive distance table rows only when details are opened; keep derived distance computations pure/memoized. All-pairs50 and crossing300 safeguards retained. Large labels may still overlap; no automatic hidden-label policy until further evidence warrants it.

Rejected for this measured bottleneck: worker geometry, spatial database, clustering, WebGL migration and broad framework rewrite. They do not solve the demonstrated replacement/focus/list costs proportionately.

Internal review: preserve external interfaces and storage schema, safe textContent labels, numbering/reorder/removal/selection, actual map cleanup and existing tests. New browser regressions verify keyboard focus, paging and label/marker synchronization. Pure layers remain Leaflet. Compare exact same production profiling scenarios after changes; record regressions as well as gains. One browser worker and local fixtures protect resources/providers. Root owns shared App/map/UI; other agents do not edit them.

Learning updates: stable identity/incremental DOM, effect dependency separation, pagination/lazy details, long tasks/memory measurement. Acceptance: original8+15tests pass; new behavioral regressions pass; evidence reports real before/after, limitations and any unavailable metrics.

## Observed after profile (2026-12-16)

Same14 scenarios, one production Chromium worker, external services blocked. See `../evidence/v2-performance-after.json`. At1000 labeled places: restore3242→2845ms, selection3547→102ms, hull607→173ms, observed long tasks16→3. At1000 without labels: restore595→417ms, selection303→66ms, hull765→117ms.500 labeled selection970→100ms. Initial label creation remains expensive; hiding labels remains useful. One sample/scenario, automation/paint included, optional Chromium heap/long-task metrics, no universal performance claim. No unexplained test-based performance threshold added.

Behavioral RED evidence: marker Enter initially did not select; after explicit keyboard activation selection worked but focused marker disappeared; stable marker registry fixed it.250-place list initially rendered250cards instead of100; paging preserves global order and marker selection reveals its page. Closed measurement details initially retained2tables; lazy mounting removes rows until requested. All3 new browser regressions green on production build.
