# Targeted usability source publication

Baseline064ced40fec8bea72a00ed5e3fe976aa80f959e4 was clean, matched local/origin/main after fetch and had exact hosted run50726946050success. Intended existing public repository remains https://github.com/pratiklachwani7-prog/geolens; no duplicate creation, visibility change, force push, release/package or app deployment.

Local verification:91Vitest+7native,111broad affected three-engine cases;18final location/navigation/search/reorder cases plus3custom edit/remove/ordering and3final CSS/theme/keyboard cases.12root/nested static cases and8installed Chrome/Edge cases pass. One final-domain capture test passes and paired baseline captures are retained. Root/nested builds,lint,format,repository hygiene and diff checks pass. Initial107pass/1WebKit marker-wait failure retained; three isolated diagnostics and subsequent broad rerun passed without weakened assertions. Broad111case run precedes the final compact-row disclosure, whose affected behaviors were checked separately.

Generated fixture screenshots and old regression refreshes have explicit provenance in [capture guide](usability/README.md). They are neither physical-device nor owner visual approval. Original15/16/group7/7/railway7/8 are unchanged; production source M12/RAIL-M1, future Antigravity design review and owner acceptance remain open.

Verified source commit and exact hosted run follow after this local evidence checkpoint. Inspect latest Git refs and final engineering report for the current tip; never infer exact-head CI from an older successful run. Publication will be recorded below once observed.

Source14eb4194f589991d1d992dc74f3367e0e5b3f969 normally pushed/matched remote. [Exact hosted run50733980355](https://github.com/pratiklachwani7-prog/geolens/actions/runs/50733980355) failed:62/63browser cases passed; existing full-page axe caught the new disclosure accessible-name mismatch. All install/types/lint/format/unit/geometry/build/audit gates had passed; static step was skipped after the browser failure. Local reproduction confirmed the same defect. Corrective semantic labels and additional result-state axe coverage follow, with their own exact CI required.

Further local verification after the semantic correction reached and reproduced a stale tile view-event crash across all three engines. Root cause: MapView cleared all tile listeners before remove, suppressing Leaflet internal map-event cleanup. Removal order corrected; original failure and trace-derived console errors retained in usability-accessible-names-initial.json and usability-map-cleanup-failure.json. New24case three-engine verification covers the full responsive axe journey, compact row actions, search/Added state, group assignment and real train flow.

Corrective local result:24/24three-engine cases pass after both semantic-label and tile lifecycle corrections, including full-page axe after basemap/expanded/mobile interactions. Refreshed domain captures and populated train-result axe pass. Original assertions/timeouts retained. Corrective source commit and exact hosted CI follow.

## Verified corrected source

77094315ca193aaaf8cc3188d710ae16a40ac33a normally pushed and exact remote main matched. [Exact hosted run50735257427](https://github.com/pratiklachwani7-prog/geolens/actions/runs/50735257427) completed SUCCESS. All required gates passed, including corrected full browser suite and root/nested static checks. This supersedes initial failed14eb419run50733980355, whose cause/evidence is retained above. The final documentation-only checkpoint records this result; its own exact tip/remote/CI is verified in the final engineering response and Git, never inferred from this functional source run. No deployment or owner/device acceptance follows from source CI.
