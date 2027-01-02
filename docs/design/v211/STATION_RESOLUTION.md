# Station resolution contract and source review

## Resolution order (2027-01-02)

1. An exact station code, or a station name only one station has, is used directly.
2. Otherwise the matching stations are offered as a choice, unique by code: whole name first, then names that start with the text, then names containing it as a word.
3. "Show all stations near this city" looks the place up in India and lists the provider's stations within 25 km, busiest first. Use it for terminals with other names, such as Hazrat Nizamuddin for Delhi.
4. With no matching station, the place lookup runs directly, India only.

General Places search still covers the world.

**Provider access.** Loko answers a refused request with HTTP 200 and plain text. The app now says so instead of showing a JSON error. Its public documentation says script and crawler requests are blocked and browser pages are accepted when a person is using them, so live results were not checked from scripts and no headers were altered. To check: open the app in a normal browser, choose Trains, then Between stations, and search Chennai to Delhi for a date within the provider's range. Until then, which Delhi terminals and Rajdhani trains Loko returns is unverified.

Reviewed2026-12-26 against current official [station search](https://loko.devh.in/docs/station-search), [nearby stations](https://loko.devh.in/docs/stations-nearby), [coordinate lookup](https://loko.devh.in/docs/station-coordinates) and [API usage](https://loko.devh.in/docs). This is documentation research, not live provider-data validation. Automated browsers remain fixture-only. Loko's source provenance/freshness acceptance is still open.

## Interaction

From/To are labeled comboboxes with debounced station suggestions, readable names/codes, keyboard arrows/Enter/Escape, touch selection and obsolete-request cancellation. No separate station-search buttons or code dropdowns. Editing invalidates a prior choice. Nearby/place lookup runs only on explicit Find trains; station suggestions use the existing no-key client architecture and visible privacy/source credit.

On submission, preserve an explicitly selected code. Otherwise use exactly one exact code or normalized exact station-name match. Never choose the first fuzzy match. Without an exact match, resolve the entered place through the existing deliberate Photon geocoder. Multiple geographical candidates require a choice. No usable location requests clarification.

A geographical choice can request Loko's bounded nearby endpoint with coordinates,25km radius, positive train eligibility and at most50stations. Validate echoed query, response size, station codes, coordinates, counts and finite distance metadata. Recompute spherical distance from verified coordinates and sort the eligible returned candidates; do not trust array order alone. Reject missing/malformed coordinates rather than guessing them.

Display the resolved station, straight-line distance, source and25km search extent, and allow changing it. The claim is nearest eligible station in the provider's returned local coverage, never universal dataset completeness or the nearest station served by a particular service. Route results can still return provider nearby alternatives; those remain explicit and distinct. Empty/inadequate coverage requires another station choice. No bulk downloads or service scanning.

## Lifecycle and limits

Serialize bounded provider requests under its existing400ms minimum-start spacing and15second timeout. Aborted queued requests must not fetch. Query/version guards stop late suggestions from replacing a newer choice. Hidden/inactive search must stop background suggestions while retaining drafts. Exact saved timetable restoration, repeated-stop order/date and no synthetic fallback remain unchanged.

The current nearby wire contract includes root lat/lng/radius/count and station code/name/lat/lng/distance_km/trains. Tests use invented values in this documented shape. This does not establish external service availability or production source acceptance. Keep provider credit visible wherever returned railway data is shown, including future exports.
