# GL-LEARN-053 — CI recovery and browser contracts

Status: implemented and exercised during V2.11 recovery; owner study remains pending.

## Exact revisions and evidence

A workflow conclusion belongs to its `headSha`, not whichever commit a branch names later. Retrieve complete logs with `gh run view <id> --log`, identify the first failed step, and inspect artifact contents before treating a large archive as fresh evidence. In run51946611101, formatting failed before browsers ran; the artifact contained historical captures. Reproducing Prettier against those exact ten Git blobs isolated the cause without resetting the checkout. Windows/Ubuntu and patch-version differences did not explain this failure.

Source files: `.github/workflows/ci.yml`, `frontend/package-lock.json`, `docs/evidence/v211/CI_RECOVERY.md`. Publication and hosted success do not establish public deployment, owner acceptance or provider data rights.

## Preserve behavior when navigation changes

Browser tests should exercise the visible current journey. Places/Trains/Layers/Measure/Maps replaced older destinations; sheet sizing became contextual; saved maps became cards; successful search adds now clear results. Update navigation and assert the same underlying storage, geometry, deletion recovery, imports, focus and performance properties. Keep explicit assertions for newly approved behavior. Do not remove a test or raise timeouts to conceal a stale selector or real defect.

The railway browser contracts now pass owned loop, overnight, shared-station and null-coordinate data through the documented Loko wire shape. Fixtures intercept every external request and block service workers. The production application never fetches those invented timetables. Saved references require a deliberate exact-version restore; unavailable legacy references remain preserved without substituting a new timetable. Domain-only synthetic tests remain useful and isolated.

Source files: `frontend/tests/fixtures/railway-wire.ts`, `frontend/tests/e2e/multilayer-railway.spec.ts`, `railway-migration.spec.ts`, `workspaces-v2.spec.ts`, `frontend/tests/release/`. The original railway browser source is archived as text for coverage comparison. Target map SVG panes when counting geometry: style-preview SVGs are legitimate separate elements.

## Accessibility regressions are product defects

The retained full-page assertions found color-only attribution links, a comparison action that removed its focused button without transferring focus, and train buttons whose accessible names omitted their visible “Preview journey” text. Fixes retain underlines, focus the newly opened comparison summary, and include the visible label in the accessible name. A compact sheet also reopens to medium when its primary task is explicitly activated. These changes preserve camera, drafts and workspace data.

Source files: `frontend/src/experience.css`, `features/groups/GroupComparison.tsx`, `features/railway/RealRailwaySearch.tsx`, `ui/ExplorerShell.tsx`. Fixture screenshots and desktop emulation still do not certify physical devices.

## Practice

- [ ] Explain the difference between source commit, remote ref, exact workflow result and deployment.
- [ ] Reproduce a formatting failure from Git blobs without changing the working tree.
- [ ] Trace one original regression through its updated visible journey and explain why each assertion remains necessary.
- [ ] Demonstrate keyboard focus and visible-label naming before and after the correction.

Interview prompt: when a UI test times out after an approved navigation change, how do you distinguish a stale selector from lost functionality? Use logs, rendered state, source and a focused RED → GREEN reproduction; a passing build alone cannot answer it.
