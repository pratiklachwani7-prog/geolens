# GL-LEARN-052 — Independent railway route styling

- [ ] Owner study/review

## What and why

Presentation preferences belong to each saved train layer, independently of the timetable reference. A dashed or solid line changes its appearance, never the underlying accuracy. L2still means an approximate connection between known scheduled stops.

An optional `routeStyle` extends the existing version1railway reference schema without rewriting legacy data. Absent styles keep the historical service-specific dash pattern,3pxwidth and0.85opacity. Present styles validate a closed pattern enum,1–10pxwidth,0.15–1opacity and boolean casing. Restoration reconstructs known fields. Unknown extra keys do not enter the application model.

## How it works

The inspector exposes four visual pattern buttons and two presets before an advanced disclosure. Color remains independently editable. Style changes flow through `updateTrainLayer`, the same parser used by save/import/library restoration. Whole-workspace serialization includes the optional style without saving timetable payloads.

The geographical renderer receives line opacity separately from polygon fill opacity. Casing is a wider white line behind each route segment; it increases contrast without changing geometry. Renderer signatures include style fields, so the changed route is rebuilt while unrelated keyed layer groups remain retained. The Leaflet map and station identity are preserved. Null-coordinate gaps continue to split segments.

## Files and evidence

- `domain/types.ts`, `domain/workspace.ts`: optional typed style and strict bounds.
- `features/railway/{layers,RouteStyleEditor,RailwayPanel}.tsx` and `layers.ts`: reference-safe updates, presets and explicit L2warning.
- `features/groups/groups.ts`, `map/groupLayers.ts`: separate line-opacity/casing fields and keyed signatures.
- `tests/railway-explorer.test.ts`: two-reference isolation, round-trip and invalid bounds.
- `tests/e2e/v211-journeys.spec.ts`: actual two-train style controls, SVGdash/width, stable map and save/reload.
- `docs/evidence/v211/route-style-cross-browser.json`:3focused passes; actual phone/desktop captures under `journeys/`.

## Station customization continuation

Optional `stationStyle` carries automatic/all/terminal visibility, automatic/all/hidden labels and separate terminal/intermediate/shared symbols. Each symbol validates shape,6–36pxsize and an optional explicit color. Absent colors follow the route. No major-stop mode exists because the source supplies no accepted classification.

A shared geographical station keeps one44pxtarget and one canonical identity. Visible memberships combine colors; the largest symbol size wins and explicit shape ties resolve by layer ID. Visibility is the union of visible memberships, so hiding one train's intermediate stops never hides a stop required by another visible train. Labels follow the same union; global label visibility remains the outer gate. Ordered timetable occurrences are unaffected. Diamond glyphs counter-rotate to remain readable.

`StationStyleEditor.tsx`, `layers.ts` stationStyles projection and `map/railwayMarkers.ts` implement this behavior. `station-style-cross-browser.json` records6focused cases across three engines, including the two-train styling and selective removal workflows. Current101unit/7native pass. Actual station phone capture was inspected; broader dense/physical/performance acceptance remains pending.

Whole-application release, source provenance, actual track geometry and owner/device acceptance remain open.

## Placement questions

1. Why keep presentation separate from schedule identity and geometry fidelity?
2. How can optional validated fields preserve backward compatibility?
3. Why distinguish line opacity from fill opacity?
4. What should a keyed renderer signature contain?
5. Why does a visual dash pattern never prove actual railway alignment?
