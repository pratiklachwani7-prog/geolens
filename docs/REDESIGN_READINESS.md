# Research-driven GeoLens frontend redesign

Historical rejected-candidate report: owner V2.9feedback2026-12-24 rejects the a0f94d2frontend. It was not pushed or integrated; main/origin remain dfcc494and exact a0f94d2Actions lookup has no runs. [Current V2.9execution](design/v29/EXECUTION.md) supersedes the pending publication step below. Prior local tests remain historical functional evidence, not owner experience approval.

Local implementation and engineering verification are complete on redesign/research-driven-workspace; source publication/exact hosted CI is pending until observed in the publication record below. Owner frontend acceptance remains **CHANGES_REQUESTED**; physical devices and public HTTPS installation remain pending. Original milestones **15/16**, group **7/7**, railway **7/8** remain unchanged. M12/RAIL-M1 remain blocked on accepted production provenance/freshness; L3/L4 tracks are unverified.

## Delivered architecture

Three primary tasks—Workspace, Layers, Saved—with labelled global search and secondary Settings replace the former five destinations. The map remains mounted across tasks. The left inspector, compact map controls, phone pane/map resize, coherent Layers grouping, concise location rows and independent dark-country presentation implement the internally selected cartographic workbench. Native disclosure/selector controls retain keyboard alternatives. Real Loko enquiry and explicitly fictional demo retain their distinct paths; no fallback, backend or new paid provider is introduced.

Search drafts survive task changes in session memory; requests abort on unmount and returning never submits automatically. Existing saved workspaces, group membership, reference-only railway snapshots, interchange, backup, quota/race safeguards and PWA cache policies are preserved. Source algorithms and dataset bytes are unchanged.

Design basis: [research integration](design/redesign/RESEARCH_INTEGRATION.md), [wireframes/journeys/tokens](design/redesign/WORKSPACE_DESIGN.md), [prototype/internal review](design/redesign/DESIGN_REVIEW.md), [ADR004](adr/004-cartographic-workbench.md), [milestone ledger](design/redesign/EXECUTION.md), [learning046](learning/046-research-driven-product-design.md). Knowledge-base source hashes/version/counts and manifest caveat are recorded; source analyses are not a new verification of original media.

## Verification and visual corrections

- Initial shell test RED: five primary links instead of three. Implemented shell then GREEN.
- Initial full Chromium run:56pass/8fail. Root causes included outdated control placement expectations, dark notification foreground/background contrast, and a fixed storage banner obstructing header search. Corrected actual defects and migrated interactions while preserving behavioral assertions.
- Corrected full Chromium run:64/64pass. Subsequent query and scroll-retention regressions were RED, corrected and GREEN in all three engines. Full Firefox/WebKit coverage:130pass/4expected Chromium-only PWA skips. This broad run preserves provider, geometry, groups, trains, files, quota/race/migration, marker/geometry identity and offline/update seams.
- Actual phone/tablet/desktop screenshots were viewed, not merely generated. Corrections include visible phone Search, concise names/full accessible identities, normal-flow storage warnings, notification contrast, tighter forms/taller phone search, real train management in Layers, clearer Saved sections, WebKit native-select contrast and unclipped color hex fallback. Final9visual/group/resize cases pass after those corrections. [Severity-ranked critique and diagnostic scorecard](design/redesign/DESIGN_REVIEW.md).

| Check | Actual local result / evidence |
|---|---|
| Unit/native |91Vitest in17files +7native pass; domain/provider/library algorithms unchanged |
| Full browser stages |64Chromium pass;130Firefox/WebKit pass with4expected PWA skips; raw chromium-regression.json and firefox-webkit-regression.json |
| Final component changes |45rail/Saved/navigation cases passed in focused-fixture-debug.json;3new visual-fixture cases initially hit the intended1200ms request guard. Fixture clock corrected, production limit unchanged; corrected3pass, final-focused-browser.json21pass, final-theme-browser.json12pass, final-visual-browser.json9pass. These overlap; not unique-test totals |
| Responsive/accessibility |320/360/375/390/414/430/600/768/820/1024/1280/1366/1440/1920, additional intermediate/short landscape and200%text; keyboard/non-drag controls, full-page and component axe, dark themes; representative captures under evidence/redesign/verification, states and usability |
| Root/nested static |14pass/4expected Chromium-worker-only skips across three engines; headers, CSP, no-store config, immutable hashed assets,304/404, local workflows and worker scope; static-browser.json |
| Installed Windows browsers |12pass; Chrome159.0.8154.113and Edge159.0.4402.78. Final8targeted root/nested/static/named-library-offline cases pass after native-control correction; installed-browser.json and final-installed-browser.json |
| Geometry |7Python quality fixtures pass; actual36features/47rings/4645vertices,0issues; boundary-quality.json. Dataset bytes unchanged; not legal/SOI/full topology certification |
| Build/static tooling |Root and /GeoLens/ production builds, TypeScript, lint, format and diff checks pass; npm audit0vulnerabilities; bounded text/token-pattern/Markdown600/local-link hygiene0issues, not comprehensive secret-scanner certification |
| Large map / perceived rendering |Existing1000point/20group/3train probes retain marker and unrelated geometry identity. Chromium marker sample669ms/hull345ms; WebKit1333ms/hull244ms, mixed restore1141ms/color640ms including automation. Local frame probe23–40ms; CLS samples0and0.001234, not a universal zero/field INP/device claim |

Evidence paths above are relative to docs/evidence/redesign. Historic output files were restored byte-for-byte after preserving this cycle's generated copies under regression-artifacts; new tests write to the new cycle's folder. Original design baseline/prototype evidence remains separate. Figtree is the only active UI font; original SVG/favicon/192–512PNG installed artwork and manifest palette match the new identity. `node scripts/render-app-icons.mjs` regenerates artwork locally with the existing Playwright dependency and no network. No new npm dependency or lockfile change.

## Remaining engineering and acceptance limits

No unresolved reproduced functional regression in tested contexts. At wide map zoom, nearby permanent labels can still overlap; zoom/Focus and the location list provide alternatives. WebKit's automated Linux color control may use an editable hex fallback rather than a platform picker; it now shows the complete value and preserves behavior. Tiny cold-render layout-shift variance remains a measured observation with no isolated cause; this is not a CLS=0guarantee. Existing large-library backup/2MBUI restore limitation is unchanged. Physical touch, software keyboard, screen reader, platform picker, installation, live-provider capacity/source validity and owner aesthetics remain unverified or blocked as listed below.

## Publication record

Pending source commit/main integration/push and exact-head Actions observation. Initial main was clean dfcc4943da84d3b50dd5daff2eb9a982ed1bfe76 matching origin; historical ba41c5c ancestry is preserved. Design basis commit4bdabf0is separate from implementation. No deployment/release/tag/package publication is authorized by this checkpoint.

No live public provider calls are needed for this presentation verification. External-provider fixtures block service workers and intercept requests; separate offline/update tests retain real service workers. One worker is used throughout. Algorithm-only benchmarks are unchanged and are not rerun; DOM/marker/group/train checks are relevant because layout and labels changed.

## Deployment decision checklist

| Gate | Current status / exact next action |
|---|---|
| Owner desktop/phone/tablet aesthetics and workflows | CHANGES_REQUESTED; inspect this revision using the updated owner guide; record specific device/theme/task feedback |
| Actual iOS/Android/tablet/desktop input and installation | PENDING_HARDWARE; physical touch, virtual keyboard, screen reader, browser chrome/safe areas and installation cannot be certified by emulation |
| Permitted railway provenance, refresh, validity and capacity | BLOCKED; obtain an acceptable source agreement/package with explicit update/validity evidence, then verify; no massive dataset download |
| L3/L4 real track geometry | UNVERIFIED; L1 stations/L2 schematic connections are implemented and labelled separately |
| India boundary legal/SOI conformity | BLOCKED for legal/political authoritative representation; existing licensed generalized boundaries remain explicitly caveated |
| Public map/geocoder/rail capacity | PENDING_OWNER arrangement; current occasional demo enquiry and per-browser limits do not establish public-service capacity |
| HTTPS host, actual response headers/cache, nested paths and install | Local static harness verification only; choose an approved host later and test actual responses, scope and provider policy there |
| Public deployment | NOT AUTHORIZED; no host provisioning, publishing, signing, store release or deployment performed |

Existing static CSP/cache/header templates and bounded shell-only PWA caching remain the deployment baseline. Never put keys in public config, prefetch tiles, replace user storage or infer deployment approval from GitHub Actions. A possible future native wrapper requires separate platform/installation/provider decisions; no wrapper or SDK is needed for this web redesign.
