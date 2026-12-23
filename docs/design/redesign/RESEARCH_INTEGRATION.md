# GeoLens research integration — comprehensive redesign

2026-12-23. Owner supplied `E:\AI\DESIGN_INTELLIGENCE_SYSTEM` after bounded local/connected-source discovery found no copy. The two current briefs authorize complete presentation redesign, internal prototype approval and implementation. Older approval-before-implementation instructions are superseded; final owner/device acceptance and deployment permission are not.

## Actual research version and integrity

Discovered V1.0.0, released2026-12-22:22reference analyses REF-01–22,36insights INS-01–36,20patterns PAT-01–20,6portable skills. No REF-23+ analysis/release was found in that directory. README, AGENTS, version, changelog, status, final report, manifest, reference progress/access reports, integration/GeoLens activation guides, decision framework, contradictions, catalog and pattern library were consulted. All22analyses were reviewed; for REF-13–22 the summary, implementation, reusable instructions, limitations, takeaways and confidence sections were prioritized over repetitive technique breakdowns. This is review of supplied analysis, not a new inspection of Instagram originals.

Applied skills: design-director, ux-architect, responsive-design, frontend-design-engineer and design-critic, activated at their respective stages. Existing project-engineering-workflow, tdd, verification-before-completion and ui-ux-pro-max remain complementary; project data/architecture restrictions win. The generic UI catalog proposed a marketing Hero/Features/CTA composition; this was rejected as inappropriate for a spatial utility. The knowledge base is referenced without copying its source archive or proprietary example interfaces into GeoLens.

Provenance discrepancy: source_manifest.json lists all22as FULLY_ANALYZED but has original_media_inspected=false, empty evidence arrays and an old inaccessible-source note. Later REFERENCE_PROGRESS/FINAL_REPORT describe completed inspections and source-specific gaps. Preserve that discrepancy; recommendations are supplied research claims to be tested in GeoLens. The KB's static validator pass is a reported result; its own live sandbox and matched with/without-skill evaluation were pending. Neither establishes GeoLens quality.

## Traceable decision matrix

Source shorthand: IC=02_RESEARCH_SYNTHESIS/INSIGHT_CATALOG.md; PL=03_UI_UX_KNOWLEDGE/DESIGN_PATTERN_LIBRARY.md; DF=DESIGN_DECISION_FRAMEWORK.md; CT=CONTRADICTIONS_AND_TRADEOFFS.md. Source paths are relative to the external KB. Implementation/evidence fields below are planned until execution records are added.

| IDs / source | GeoLens problem and application | Trade-off / planned implementation / evidence |
|---|---|---|
| INS-02/03/15; PAT-01/02/06; IC/PL, REF-03/04/06 | Current cards mix alignment rails, large chrome and numeric metadata. Use4px spacing, shared leading/text/action rails, tabular measurements and matched SVG strokes. | Legible16px fields and44px targets take priority over density. Semantic tokens, row components, alignment/target/large-text checks and screenshots. |
| INS-04/05/21/23; PAT-03/10; IC/PL, REF-07/19/21 | Phone navigation plus tall toolbars compete with the map. Give phone a map-first canvas, compact labelled task navigation and explicitly controllable sheet; tablet gets a purposeful panel/map composition. | No gesture-only controls or simulated native Dynamic Island. Safe areas/dynamic height, visual-viewport enhancement only where useful; emulation is not device acceptance. |
| INS-07/08/09/36; PAT-04/05/18; IC/PL/DF | Blue rounded chrome has equal emphasis everywhere. New cartographic identity uses neutral mineral surfaces, pine action color and actual independent data colors. Dark depth uses luminance. | The60:30:10guide applies to chrome, not group/train series. Preserve layer colors. Contrast and theme/visual tests; sRGB fallback for advanced color authoring. |
| INS-12–20; PAT-06–09; IC/PL, REF-09/12/20 | Search, contextual actions and states need hierarchy. Retain persistent labels, separate name/type/region/Add, native confirmations, understandable empty/error states and truthful Added/save feedback. | No decorative statistics, premature success, unrequested API requests or hidden destructive options. Existing provider/form/storage seams plus new task regressions. |
| INS-22/24; PAT-10/11; IC/PL/CT, REF-07/12/15/21 | Five destinations duplicate the workspace and spread group/train management. Choose fewer primary tasks, keep search visibly reachable and unify active-layer access. Library stays separate from current-map controls. | Legacy deep links remain compatibility inputs, not visual constraints. Preserve keyboard/Back and meaningful scroll context; don't introduce unnecessary carousels. |
| INS-25/26; PAT-12/13; IC/PL, REF-14/22 | Shell flashes and slow feedback would undermine an otherwise attractive redesign. Preserve one mounted map/reducer and keyed layer/marker identity. Show real pending/error feedback. | Deliberate query submission and cancellation remain authoritative. No optimistic provider or disk-save confirmation; no skeleton flash for cached responses. DOM identity, delayed-fixture, storage denial and performance evidence. |
| INS-27–29; PAT-14/15; IC/PL/CT, REF-01/11/13/21/22 | Spatial navigation and sheet transitions need continuity without latency. Use restrained short transitions, instant frequent controls and focus restoration. | Crisp utility transitions beat consumer springs here. Reduced motion; no drag/swipe-only action or animation package. Rapid-toggle and keyboard checks. |
| INS-30/31/34; PAT-16/17/18; IC/PL/DF, REF-02/08/10/17/18 | Avoid another generic showcase/dashboard. Reject magnetic buttons, liquid nav, reels/showreel choreography, fake activity dots, repeated eyebrow/card boilerplate and scroll hijacking. | A map gesture remains a real spatial interaction with list/keyboard alternatives, not experimental Drag Canvas decoration. Actual screenshot/taste review. |
| INS-32/33/35; PAT-19/20; IC/PL, REF-05/19 | Prevent a compiling prototype being labelled finished. Use precise component contracts, staged implementation and source-specific QA. | Contact links/copyright/media requirements are N/A where no such content exists; don't add irrelevant UI to satisfy a checklist. Record actual commands, evidence, gaps and owner gates. |

## Conflict decisions

- Persistent labelled search access wins over icon-only expanding search (CT3); the search form itself remains a deliberately submitted Places/Trains workflow.
- Top labels win over floating labels (CT2); never trade remembered input context for cosmetic compactness.
- Crisp, interruptible utility transitions win over overshoot springs (CT1). Native scrolling wins over horizontal scroll hijacking (CT5).
- Native disabled state remains appropriate for known duplicate additions and in-flight operations; adjacent status explains the reason. Do not globally replace disabled with aria-disabled without guarding handlers (CT6).
- Full-screen mapping needs a bounded, resize-aware canvas and independently scrollable controls; dynamic viewport guidance is adapted to this task, with zoom/short-landscape reflow tests rather than claiming viewport units solve virtual keyboards (CT8).
- Reference ratio/spacing suggestions are design heuristics, not physical-device or perceptual-performance certification. No gated prompt/item is invented.

## Implemented source mapping

| Decision / source | Concrete implementation | Verification seam |
|---|---|---|
| INS-03/12/22/36, PAT-02/06/10/18 | ExplorerShell three destinations/global Search/Settings; App composition; workbench.css rails and responsive layouts; no marketing Home | redesign-shell, navigation-v21, actual visual-v21 task captures |
| INS-04/05/21/23, PAT-03/10 | Separate phone map/pane rows; explicit sheet controls; dynamic viewport/safe-area styles; labelled phone Search | phone non-overlap, viewport-flow200%text/continuous resize, short landscape and static workflows |
| INS-07/09, PAT-04/05 | styles.css semantic pine/mineral roles, MapView.appTheme local context, independent saved data colors, readable notification surface | dark full-page axe and actual phone/tablet/desktop captures; group color/identity tests |
| INS-16/18/19/20, PAT-07/08/09 | PlaceCard direct Focus/ellipsis; unchanged explicit SearchPanel Add/errors/cancel; normal-flow storage alerts; Saved current/named/group/file sections | usability, resilience, real-railway, workspaces-v2, redesign-states; existing recovery confirmations retained |
| INS-24/25/26, PAT-11/12/13 | ExplorerShell per-task scroll refs; App/SearchPanel session drafts; same map/reducer; RailwayPanel.managementOnly in Layers | meaningful lost-query/lost-scroll RED→GREEN, no automatic enquiry, independent train/group/marker identity checks |
| INS-27/28/29, PAT-14/15 | Existing bounded explicit creation animation retained; frequent controls remain immediate; native details/select and reduced-motion rules | creation-motion, keyboard/non-drag actions, reduced motion and responsive captures |
| INS-33/35, PAT-19/20 | New cycle-specific evidence folders, exact publication checks, owner guide and ADR004; fixture files block workers, isolated PWA tests exercise actual lifecycle | root/nested static, installed browsers, CI, hygiene and readiness gates; no physical/owner pass inferred |

The spacing/color ratios are adapted heuristics. No unused reference effect, new animation/UI package, speculative backend or native wrapper is added. Exact evidence results are consolidated in [readiness](../../REDESIGN_READINESS.md); the older baseline record below retains its date/scope.

## Baseline verification record

Baseline dfcc4943da84d3b50dd5daff2eb9a982ed1bfe76 matches remote main, clean before branch creation; exact hosted50735845064SUCCESS verified2026-12-23. Fresh build and fixture-domain capture test pass;21screenshots in docs/evidence/redesign/before (7states ×390/820/1440), raw report docs/evidence/redesign-baseline.json. Actual phone search, tablet groups and desktop workspace captures were viewed. No live provider request or native control. Subsequent prototype/design/implementation findings must be added with observed outcomes.
