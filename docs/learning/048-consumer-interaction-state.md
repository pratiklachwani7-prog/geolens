# GL-LEARN-048: consumer interaction state and responsive correctness

Implemented in the current V2.10 continuation, partially verified within the larger master mission. Owner study is not completed. See [execution](../design/v211/EXECUTION.md) for remaining verification and new features.

## Successful add as a state boundary

Search input, results, request identity and accepted workspace data are different state. GeoLens clears query/results only when `onAdd` returns true. `SearchPanel.tsx` aborts/increments its request version, resets the retained draft and focuses the existing input. Duplicate rejection leaves the draft/results available. An intentional bulk queue advances to its next item rather than reusing the old successful query. Navigation retains an unsubmitted draft; no automatic request is introduced.

Why: the owner should be ready for the next city without losing an unsuccessful enquiry. `tests/e2e/v210-experience.spec.ts` drives actual Enter/Search/Add with fixture Photon responses and a same-coordinate/different-ID duplicate. Virtual time advances the real rate guard; production throttling is never disabled.

Interview questions: Why use both AbortController and a monotonically increasing request version? Why should a rejected mutation preserve the form? How can clearing a draft accidentally change a controlled input in another component?

## Visible selection and atomic group creation

`GroupAssignment.tsx` exposes a selection count and Create/Add actions in the same Places task. It builds a validated next workspace using existing `addGroup`, `updateGroup`, `addMembers` or explicit `moveMembers`, then commits it once. The form does not navigate through unrelated tasks. Four-point groups default to a closed shape while the user can choose another supported mode. Add retains other memberships; Move is a separate deliberate operation.

Why: visibility and transaction boundaries prevent a technically implemented feature from being undiscoverable or partially applied. The owner8-city fixture searches/adds Ahmedabad, Vadodara, Dahod, Surat, Ajmer, Beawar, Jodhpur and Jaipur, creates two independent groups/colors/shapes and verifies save/reload. Further comparison/edit/recovery checks remain part of full regression.

Interview questions: What is the difference between additive membership and moving? Why build a next snapshot before calling onChange? Which local form states should reset only after success?

## Scoped composition without duplicating geometry

`MeasurePanel.tsx` provides pair selection, shape interpretation, tools and group comparison. It calls existing distance/bearing/group-summary functions and `SpatialInfo`; it does not implement another geometry engine. Its render-function child receives the selected `Place[]`, allowing the existing `SpatialTools` to use exactly the same group scope. The browser regression first demonstrated Berlin leaking into the London/Paris group radius choices, then verified its absence after the scope fix.

Why: presentation composition can change substantially while the validated mathematical seams remain stable. A restored camera is still authoritative; choosing a measurement is not permission to silently pan the map. The known London–Paris reference displays343.6km and preserves the map node and places.

Interview questions: When is a render function preferable to cloning children or adding global state? How do you avoid displaying one scope while calculating another? Why separate display rounding from mathematical accuracy?

## ResizeObserver and Leaflet's pixel origin

`MapView.tsx` observes its actual container, including pane and orientation changes. Leaflet's `invalidateSize` must adjust the pixel origin to preserve the geographical center. Setting pan false suppresses that adjustment; the reproduced desktop→phone change shifted saved latitude by about2.31degrees. The corrected call uses non-animated pan true and debounced moveend. This is a resize correction, not automatic refitting or a new camera implementation.

Why: CSS overflow checks alone cannot catch a valid-looking map that has moved away from the user's geometry. The browser test compares persisted camera latitude/longitude/zoom around a viewport change and preserves the same map. [Before](../evidence/v211/resize-before/phone-groups-light.png) and [after](../evidence/v211/interactions/phone-groups-light.png) are genuine local fixture captures. Physical device behavior remains unverified.

Interview questions: What is the difference between preserving center and preserving visible geographical extent? Why debounce moveend during drag resizing? How can an observer cause feedback loops or unexpected persistence writes?

## Virtual clocks, rendering and evidence

Fixture clocks control request guards and timers. They also control animation-frame callbacks. A screenshot immediately after resize can capture the old Canvas extent if scheduled redraws have not run. The capture test now advances frames before phone/tablet/desktop images; the earlier tablet block was not independently declared a production defect. The actual camera drift had a separate failing assertion and remained reproducible.

Why: test determinism must not create false product findings. Headless Chromium and automated accessibility checks are evidence within their scope, never proof of physical Safari, Samsung Internet, touch keyboards or owner approval.

Interview questions: How can fake time affect requestAnimationFrame? What evidence distinguishes a harness race from a product failure? Why keep raw failed reports and actual before/after captures?

- [ ] Explain successful-add reset versus rejected-add draft retention.
- [ ] Explain additive membership, explicit move and atomic snapshot updates.
- [ ] Explain scoped render-function composition and existing geometry reuse.
- [ ] Reproduce the difference between pan false and center-preserving invalidation.
- [ ] Explain virtual-clock capture settling and the limits of browser emulation.

Upcoming color allocation, autocomplete/nearest-neighbor coverage, advanced styles, boundary/track sources, PNG/PDF export and compressed sharing will receive concrete code references as they are implemented; they are not claimed complete by this lesson.
