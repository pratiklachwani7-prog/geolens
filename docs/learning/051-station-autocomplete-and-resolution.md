# GL-LEARN-051 — Station autocomplete and bounded resolution

- [ ] Owner study/review

## What and why

Autocomplete suggests station identities while a person types. Resolution decides what an unselected query means on deliberate submission. They are separate operations: a fuzzy suggestion is never automatically accepted as the intended station.

From/To are comboboxes with labeled listboxes, active-descendant keyboard navigation, Enter selection, Escape dismissal and pointer selection.550msdebouncing avoids per-keystroke enquiries. Editing, blur, navigation and submission cancel obsolete suggestions; version/abort checks prevent late responses replacing newer input. Drafts survive task navigation. Suggestions show the provider's available name/code; missing locality metadata is not invented.

## Exact identity before geography

The resolver checks an exact normalized code, then a unique exact station name. Ambiguous station names require selection. Otherwise it uses the existing Photon geocoder only after Find trains. Multiple geographical candidates require an explicit choice. That choice is invalidated by editing the query.

For one geographical point, the documented Loko nearby endpoint supplies a bounded25kmcandidate set, with a positive-train eligibility filter and50-result limit. The adapter validates station codes, coordinates, count, echoed query and numeric metadata. It recomputes spherical distances from returned coordinates using the existing `distanceKm`, sorts eligible candidates and presents the selected station, distance and coverage. Missing coordinates or empty coverage requests clarification.

This establishes the closest eligible candidate in the provider's returned local coverage. It does not independently certify source coordinates, national coverage or that the station is served by a particular train. The existing dated route enquiry separately identifies nearby service alternatives. Original production provenance/freshness and L3alignment gates remain open.

## Request and storage boundaries

The client serializes a maximum of four pending requests with the existing400msstart spacing,15second deadline and2MBresponse budget. Aborted queued work never fetches. Explicit multi-place geographical lookup waits for the existing1200msgeocoder interval; ordinary manual search retains its prior guard. No background retries, dataset scan, account or backend was introduced.

Train timetable content remains in session memory. Saved maps retain exact references, not fetched schedules or search history. Source credit is visible beside returned data and on the map. Natural Earth and railway credits share Leaflet's attribution flow instead of overlapping absolute bands.

## Preview layout correction

The regression suite exposed a sticky footer covering timetable controls. The preview now has a bounded scrollable schedule and static essential action row. After adding, useful Style/Focus/Remove actions replace a disabled button. New search resets the current query/results without removing routes. Shared inspection state lets Style open that exact saved layer. Routine loaded/updated paragraphs were removed; changed-version warnings remain persistent.

## Implementation and evidence

- `features/railway/StationAutocomplete.tsx`, `stationResolution.ts`, `RealRailwaySearch.tsx`: accessible suggestions, identity/ambiguity/coverage decisions and consumer flow.
- `features/railway/lokoProvider.ts`, `providers/photon.ts`: bounded serialized requests, coordinate validation and cancelable spacing.
- `features/railway/{RailwayPanel,RailwaySchedule}.tsx`, `App.tsx`, `experience.css`: shared inspection and non-overlapping preview/actions.
- `map/MapView.tsx`: trusted constant attribution, keyed geometry retained.
- `tests/{loko-provider,station-resolution}.test.ts`: documented wire fixtures, cancellation, identity, coverage and timing.
- `tests/e2e/v211-{stations,journeys}.spec.ts`: public workflows, ambiguity, stale suggestions, mobile/desktop axe and selective removal.
- `docs/evidence/v211/stations-cross-browser.json`:15passes; `journey-actions-cross-browser.json`:3passes; `railway-affected-final.json`:17affected Chromium passes. Full release matrices are still pending.

## Placement questions

1. How do debouncing, cancellation and version guards solve different problems?
2. Why does a fuzzy match not establish identity?
3. What does nearest-neighbor selection require besides a distance formula?
4. Why distinguish geographical proximity from train service coverage?
5. Why bound both response size and queued request count?
6. Why should a schedule scroll independently of its essential action row?
7. Why does source credit belong beside data rather than only in Settings?
