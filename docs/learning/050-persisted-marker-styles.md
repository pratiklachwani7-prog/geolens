# GL-LEARN-050 — Persisted marker styles and shared colors

- [ ] Owner study/review

## What and why

Data colors identify geographical objects; interface theme colors identify controls. Changing theme should not recolor a user's places. GeoLens allocates new colors from one curated palette across places, groups and trains. It selects a least-used color, breaking ties in stable palette order, and persists the result. Colors repeat when the palette is exhausted; names, shapes, numbers and shared membership displays remain necessary.

Existing places without a style retain the saved global marker color. No migration guesses whether a historical global color was an owner preference. Editing a place creates its own style. User-specified colors are preserved even if they collide with another layer. Bulk location import allocates from a reusable counter rather than repeatedly scanning the growing collection.

## How it works

Optional place styles carry color, shape,20–48px size, label visibility and an80-character custom label. The workspace validator rejects malformed styles and reconstructs only known fields. Whole-workspace files and library snapshots reuse that validator and preserve supported styles. Location-only CSV/GeoJSON remains a geographical interchange format; use the complete workspace file for full application settings.

Visible group colors temporarily override individual marker colors. Many-to-many membership remains one geographical record, with shared colors displayed together. Hiding/removing those memberships reveals the individual color; grouping never overwrites it. Global label visibility is the outer gate, and each marker may additionally hide its label. Custom labels use text nodes, including strings that look like HTML.

The Leaflet marker and its DOM node remain keyed by place ID. Size, shape, color, number, label and selected outline update in place. Styling is independent of focus and bulk selection. Selected markers keep their data color and gain an outline. The52pxouter marker target supports the largest preset without shrinking pointer access to the colored symbol.

The rejected-group limit case also exposed a success-boundary defect: the form previously closed and selected an absent group after validation failed. The operation now returns success/failure; only success advances the inspector. The draft and existing collection survive a failure.

## Source and evidence

- `frontend/src/domain/{types,workspace}.ts`: typed style, validation/copy, allocation and reducer actions.
- `frontend/src/features/groups/{groups,GroupAssignment,GroupPanel}.tsx` and `groups.ts`: color precedence/defaults and guarded creation.
- `frontend/src/features/railway/layers.ts`: shared allocation for new route references.
- `frontend/src/features/workspaces/interchange.ts`: bounded bulk allocation and retained null focus.
- `frontend/src/ui/{PlaceCard,PlaceList,PlaceStyleEditor}.tsx`, `map/markers.ts`: discoverable swatches and keyed rendering.
- `frontend/tests/place-styles.test.ts`, `railway-explorer.test.ts`: persistence, malformed input, precedence, allocation and import behavior.
- `docs/evidence/v211/styles-cross-browser.json`:6focused Chromium/Firefox/WebKit passes, including the2000-group rejection.
- `docs/evidence/v211/style-affected.json`:13affected Chromium passes; `styles/marker-editor-320.png` is an inspected local-fixture capture.

Full train route/station presets and the broader compatibility/performance matrix remain separate unfinished work.

## Placement questions

1. Why persist allocated colors instead of deriving them from list position?
2. Why preserve absent optional fields in backward-compatible storage?
3. How does presentation precedence differ from mutating the underlying record?
4. Why must an HTML-looking label be rendered as text?
5. How does keyed rendering preserve keyboard focus and reduce map churn?
6. Why must UI transitions depend on successful domain operations?
