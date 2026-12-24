# V2.9 experience exploration

Status: concepts/prototype implementation in progress, not yet selected. These replace the rejected a0f94d2composition rather than preserve it as a constraint. [Audit targets](AUDIT.md) govern selection. The working engine, source guards and library remain reuse boundaries.

## Distinct concepts to render

| Concept | Navigation and spatial composition | Search, rail and layer journey | Main risk to inspect |
|---|---|---|---|
| A Direct task canvas | Four visible jobs: Places, Trains, Layers, Maps; desktop narrow tool rail + resizable task inspector; phone bottom navigation + draggable sheet | Places/Trains are direct destinations rather than a Search for dropdown. Results replace unrelated forms. View stops draws a temporary route preview; sticky Add; compact layer rows lead to one entity inspector | Four destinations versus previous three must earn their place through lower search cost. Keep map width and first-fold actions useful |
| B Journey board | Explore/Compare/Maps across a top task bar; wider journey board with a horizontal stop timeline below the map | Strong route/schedule comparison composition; Places/Trains choice within Explore, comparative content near the map | Could over-prioritize trains, consume map height and hide ordinary place/group tasks; inspect phone reflow |
| C Canvas dock | Full canvas with bottom command dock, floating search and right contextual pane; phone keeps an overlaid sheet | Search results and entity controls are transient surfaces; most map space remains nominally available | Overlay can obscure spatial content, split attention or add dismiss/open work; inspect usable map area, not only raw canvas pixels |

All concepts render the same eight-city/two-group plus illustrative schedule scene using existing country/state data and Leaflet. Prototype schedules/symbols are explicitly labelled fixtures, not actual operating information. The prototype must not contact a public provider or persist into application workspace keys. It is design tooling, not a production build or permission to ship synthetic rail controls.

## Product visual basis for exploration

Use a restrained cartographic identity: ink-blue chrome, pale neutral land, blue-grey water, intentional user-layer colors and concise readable labels. Figtree stays local; metadata12–14px, form/body16px, task headings22–24px. Four-pixel spacing tokens and consistent icon strokes organize entity rows; selected geometry/color is data, not a reason to tint every control. Light/dark surfaces use semantic roles and actual contrast checks. No marketing hero, fake live state, ornamental charts or generic dashboard cards.

Primary search/preview actions remain visible; technical source/date/day encodings move to accessible details while accuracy and attribution remain understandable. Destructive safeguards and real errors stay. Group rows show identity/color/count/mode/visibility with contextual actions; no full properties form per list context. Pointer dragging is natural, with clickable snap/width choices and keyboard support as independent alternatives.

## Source decisions and conflicts

INS-12/22and PAT-07/10support direct task choice and pinned progression. PAT-02aligns row icon/name/actions, not a fixed destination count. PAT-03/11support adaptive drag/scroll ownership and retained context. PAT-04/05/18inform cartographic chrome without modifying user data colors. PAT-19requires actual rendered states and corrective review.

The local ui-ux-pro-max system query returned a Real-Time/Operations Landing, KPI dashboard and editorial font pair, which do not fit this utility; the narrower product query returned no match. Those direction suggestions are rejected, not persisted or copied. Its specific dragging-alternative guidance is relevant. [W3C guidance](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) confirms that keyboard equivalence alone is insufficient: a single-pointer non-drag alternative must also exist. The prototypes therefore retain clickable sizing/snaps as well as direct dragging; the owner explicitly wants dragging primary.

Vector integration remains a separate researched technical decision: [provider/dependency tradeoffs](KNOWLEDGE_AND_CARTOGRAPHY.md). Prototype map imagery uses licensed local geometry and clearly illustrative route points, not a claim that the external vector renderer or actual provider appearance has been verified.

## Selection evidence

Three compositions have been rendered and exercised. [Actual review and selected direction](CONCEPT_REVIEW.md): choose A, retain its direct task navigation and full-height desktop map. The evidence below is now an executed prototype obligation, not a production completion claim.

Render A/B/C at390×900,820×1180and1440×900with train results/preview and visual layer management. Inspect actual images; measure whether Add is in the visible pane and whether the usable map supports the route. Exercise pointer/keyboard panel changes, the transition from results to preview to Add, selected-entity style and the actual source/math-backed comparison view. Correct observed defects, compare task/scroll cost and document the internal choice. Final owner/device acceptance remains pending whatever concept is selected.
