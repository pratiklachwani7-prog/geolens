# GeoLens workspace design specification

Candidate: **Cartographic workbench**. Research: [integration](RESEARCH_INTEGRATION.md). This is an original composition for the existing spatial utility, not a copied reference product or a marketing landing page. Owner authorizes internal review and implementation; final owner/device approval remains pending.

## Alternatives to render and review

| Direction | Structure | Benefit | Risk / selection criterion |
|---|---|---|---|
| A Map-first workbench | Compact horizontal header; left task inspector; continuous map; three primary destinations | Persistent spatial context, familiar task nouns, compact controls, one map across every task | Requires explicit phone sheet controls and disciplined secondary disclosure. Candidate to validate. |
| B List-first studio | Wide location/layer table occupies about half the desktop; map is secondary | Good for long data-entry/reorder sessions | Conflicts with owner map prominence; poor tablet map width. Compare before rejecting. |
| C Command-first canvas | Almost full map; search/management appears in a central command surface | Strong initial map presence | Repeated lookup and group/train management can require opening/dismissing overlays, adding task cost and obscuring map. Compare before rejecting. |

Prototype: prototype.html. Uses the installed Leaflet renderer and actual local Natural Earth country data, plus explicitly labelled deterministic city/group fixtures. Its controls illustrate composition, not provider/persistence behavior. It is not the production app. The built app must retain all actual forms, state, loading/errors and storage semantics.

## Proposed information architecture

Three primary destinations: **Workspace**, **Layers**, **Saved**. Global labelled **Search places or trains** opens the workspace search inspector; **Settings** is a secondary task. **Measurements** is a contextual workspace tool. No marketing Home page. Old #home is a compatibility alias; #map/#new/#layers/#saved remain meaningful deep-link inputs. This is a navigation change, not a data migration.

| Task | Placement and behavior |
|---|---|
| Search/add places or trains | Always-visible labelled search action; one shared inspector; Places/Trains choice, deliberate submit, repeated Add, contextual target group, coordinates/bulk alternatives. |
| Manage points | Workspace list; concise region and membership; Focus stays direct; secondary edit/coordinate/remove/reorder disclosure with non-drag controls. Selection stays synchronized with the same map. |
| Group/rail/boundary management | Layers inspector with clear subsections; group and train styles/visibility/fit/comparison close to their selected entities, boundaries independently addressable. Search can add another entity without abandoning the map. |
| Measure | Explicit contextual Measurements entry; current scope is stated; radius/bearings and pairwise details remain disclosed. Global ungrouped geometry selector is not confused with per-group mode. |
| Save/open/import/export | Current workspace footer save/view actions lead to Saved; named workspaces, reusable groups, mixed references and file operations reuse existing library. Actual save confirmation follows actual storage outcome. |
| Theme/units/basemap | Secondary Settings task; preserve App theme versus map imagery distinction, source attribution and all independent display toggles. |

```mermaid
flowchart LR
  W[Workspace and shared map] --> Q[Search: Places or Trains]
  Q --> D[Deliberate enquiry and disambiguation]
  D --> A[Add to current workspace or group]
  A --> W
  W --> L[Layers: groups / trains / boundaries]
  L --> C[Selected entity: style / visibility / focus / compare]
  C --> W
  W --> M[Measurements and spatial tools]
  W --> S[Saved: save / open / manage / interchange]
  W --> P[Settings]
```

## Responsive wireframes

Desktop1280–1920: header owns brand/navigation/search/settings, not a separate80px rail. Task inspector about352–384px, map fills remaining width. Header does not repeat destination headlines. Inspector has one main scroll region, stable title/actions and a workspace footer; contextual detail disclosures are not nested scrolling cards.

```text
GeoLens    Workspace  Layers  Saved       Search places or trains   Settings
───────────────────────────────────────────────────────────────────────────
Task title / contextual action │                               Map controls
Search or selected data        │
Entity rows and details        │           ONE SHARED MAP
                              │
Current workspace / save       │ Legend + source credit         Zoom/scale
```

Tablet720–1099: about304–320px inspector; remaining map width is protected. When height/available width cannot support two useful panes, use the phone composition rather than squeezing both. Portrait/landscape and touch+keyboard are explicitly tested. At600px the bottom-sheet composition is intentional because a304px inspector would leave an unhelpful map.

Phone320–719: compact brand/search/settings header, full map, bottom task navigation (Workspace/Layers/Saved), nonmodal details sheet with explicit expand/minimize and keyboard alternatives. Search may expand the sheet for input/results; minimizing returns map area. Saved/Settings can use a taller task view. Safe areas and shortened visual viewport must keep focused input and essential actions scrollable/reachable. No custom swipe-back gesture or gesture-only command.

```text
GeoLens    Search places/trains   Settings
────────────────────────────────────────
                MAP
Legend / attribution       Zoom / scale
──────────── sheet handle ──────────────
Task title          Expand / Minimize
Focused task / list / result controls
────────────────────────────────────────
    Workspace       Layers       Saved
          safe-area inset
```

## Design system

- Identity: precise cartographic utility; mineral/white structural surfaces, pine interactive accent, distinct unmodified geographical/railway series colors. No fake activity pulses, giant headings, decorative badges, hero glows, glass stack or promotional statistics (PAT-18).
- Type: locally licensed Figtree for readable UI; system monospace/tabular numerals for coordinates/order/measurements. Existing Bricolage may be removed from active styling; do not introduce external-font requests. Body/fields16px, metadata12–14px, task headings20–24px; avoid giant display type. text-wrap is progressive enhancement.
- Spacing:4/8/12/16/24/32px;2px only for optical correction. Buttons/input hitboxes44px minimum, concise chrome rather than shrinking touch targets. Lists are separator-based rows, not card-inside-card stacks.
- Surfaces/radii: primary panes are square/4px, controls6px, dialogs12px; child radii follow outer-minus-padding when actually nested. Accent reserved for meaningful actions/selection; selected items also have semantic state and a shape/weight indicator.
- Light tokens: canvas#e8eee8, surface#ffffff, surface-alt#f3f6f2, text#172d24, secondary#52645a, action#145343, action-text#ffffff, focus#99501e. Exact contrast must be measured, not assumed from hex values.
- Dark tokens: canvas#101c17, surface#17271f, elevated#21372c, overlay#2c4739, text#eef5ef, secondary#b6c9bb, action#75d9ac, action-text#10291c. Group/train colors retain original values and legends; application dark chrome does not falsely promise a dark external tile service.
- States: neutral base buttons, explicit primary/secondary/text/icon/destructive variants; visible focus, hover only as enhancement. Preserve correct accessible names including visible Add/Added/Load schedule text.
- Motion:180ms restrained opacity/transform where useful,130ms dismissal; frequent controls instant, reduced motion instant. Existing explicit geographic creation animation remains bounded and is not replayed on unrelated changes. No animation library or showcase effects.

## Interaction and compatibility contracts

One existing reducer, map instance, canonical membership and library. Preserve all old workspaces/backups and interchange versions. No backend, polling, autocomplete, new map/provider or storage. Native form semantics and keyboard/drag alternatives remain. Unknown hashes recover safely; browser Back restores an understandable task. Async failure cannot silently substitute fiction or re-open an unrelated task.

Maintain working-shell loading/error/empty/success paths. Manual Photon requests stay throttled/cancellable; real Loko search retains current limits, source/date/version semantics and explicit demo opt-in. Scheduled stop connections remain L1/L2 and never verified track geometry. Preserve geographical limitations and source notices at their relevant scope.

## Review gate and evidence

Render all3directions at1440px, candidate A at390/820px and dark mode. Check hierarchy, map share, field/list density, control discoverability and topology of tasks before internal selection. Record concrete defects, amend prototype, then implement. This document is not itself proof of final UI quality. Candidate screenshot checks and functional regression follow the execution ledger.
