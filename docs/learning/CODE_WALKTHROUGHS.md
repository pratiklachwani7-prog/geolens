# Execution walkthroughs

Read the source alongside these explanations; file/function names are actual. This guide complements toLearn.md rather than replacing the code.

## Confirm a searched place

1. A user types into `SearchPanel`'s controlled input. Input changes call `invalidate`: abort old work, increment a version, clear obsolete results/status.
2. Submit invokes `createGeocoder` from `frontend/src/providers/photon.ts`. It validates the query, checks a session Map cache and the 1.2-second request gap, constructs a URL with URLSearchParams, and calls injected/native fetch with cancellation plus timeout.
3. HTTP errors do not become results. A bounded response is parsed and `normalizePhoton` checks FeatureCollection/Point geometry, finite coordinate ranges and usable text. OSM type+ID form stable IDs. Optional admin tags improve disambiguation.
4. Only a matching request version updates the result UI. Each result is a button; the user chooses it. `App.add` rejects duplicates and dispatches `add`.
5. `transition` validates the place again, assigns the next original sequence, appends it immutably and selects its ID. React renders the list; `MapView` builds the marker; a fit request moves the camera. The immediate save effect serializes the workspace.

Tests: provider native fixture, browser disambiguation/empty/error/stale cases and immediate-save regression. Replace the fetch adapter or deploy compatible runtime endpoint configuration; do not leak provider JSON into UI state.

## Paste a list safely

`parseBulk` only produces strings. Newlines preserve address commas; an explicit checkbox permits simple comma names. Prepare list sets queue/index/query and performs **zero network calls**. Search next submits exactly the current query. Confirming a place advances locally but never submits the next item. Skip aborts any current work and advances. The completed counter means reviewed items, including skips, not guaranteed geocoded additions.

## Add or edit a custom coordinate

`CoordinatesForm` holds the name/decimal strings. On submit, `validateCoordinates` rejects blanks/non-decimals/out-of-range values. `App.addCustom` creates a random custom ID or edits the selected custom place. The reducer enforces shape/name/duplicate constraints as well. Enabling pin mode allows one map click; Leaflet converts screen position to lat/lon, `wrapLongitude` canonicalizes longitude, App adds the point and exits pin mode. No reverse-geocoding request is made. Keyboard users can enter coordinates directly.

## Change order and understand geometry

Each card's up/down actions swap array positions. Sorting calls `sortPoints`, preserving original sequence numbers. Marker numbers always follow the current array. Markers mode creates no edges; path creates n−1; shape closes the final edge; all pairs enumerates i<j only within the explicit 50-point budget. Hull deduplicates/unpacks longitudes and uses two monotone-chain stacks; ordering does not change its envelope.

Shape diagnostics reject insufficient/collinear/crossing/global fill. Above 300 points, expensive intersection diagnostics are skipped and fill disabled with an explanation. `geodesicLine` samples spherical arcs for outlines. Visual fill and hull are local plane approximations, not spherical topology/area analysis.

`SpatialInfo` derives consecutive legs and initial bearings using the same ordered array. Total path remains a path total even if another visual mode is active; the label explicitly says so. Closed-shape/hull perimeter follows the actual closed-mode edges; pairwise data is separately bounded. There is no routing endpoint.

## Restore state without trusting it

`readLocal` catches blocked localStorage. `restoreWorkspace` accepts null as a fresh workspace, rejects unknown version/schema/oversize/invalid settings/camera/IDs, and copies only known properties. App saves each committed state immediately. The original debounce lost updates on quick reload, confirmed by the minimized browser storage assertion. Current tests verify both points and camera survive. A quota error warns without destroying in-memory work. Reset/clear use a native dialog; cancellation/Escape preserve data.

## Render without leaking HTML or resources

`MapView` owns one Leaflet instance, an observer, a tile layer and two independent overlay effects. A ref supplies current callbacks to long-lived map event handlers. Connections/boundaries can update independently of markers; memoized `PlaceCard` avoids unnecessary full card rendering. Every effect removes its resources. External names go into React text and DOM `textContent` elements, never a raw HTML string. Tile failures and initialization failures expose messages while controls remain available. Tests use local tile fixtures and bundled boundaries, so CI cannot consume donated public tile capacity.

## From code to published evidence

`npm ci` installs the lockfile. Typecheck, ESLint and Prettier inspect different static properties; unit/integration tests check domain/provider behavior; the production build exercises bundling; Playwright serves that build and interacts with real controls/Leaflet using intercepted networks. Axe checks selected accessibility properties. npm audit queries known advisories. `.github/workflows/ci.yml` repeats these checks on Linux/Node26. Only an observed hosted run proves CI, and neither CI nor a release tag proves a deployed public app.
