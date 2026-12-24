# ADR005: direct task canvas and optional detailed base renderer

Status: internally selected V2.9 direction; retained by V2.10 owner clarification. Implementation is partially verified, not a release/device/source acceptance.

## Decision

Retain Leaflet, domain algorithms, canonical group memberships, source/version references and existing storage. Replace Workspace/Layers/Saved plus nested search with direct Places/Trains/Layers/Maps tasks and focused intent views. V2.10 adds a primary Measure task. Settings stays secondary. [Three actual rendered concepts](../design/v29/CONCEPT_REVIEW.md) explain selection and rejected alternatives; no new aesthetic prototype cycle is needed.

Train enquiry and layer management are separate surfaces. A temporary `RailwayMatch` draws through the same guarded renderer without entering workspace persistence. Explicit Add creates the existing validated reference. Ordered timetable occurrences stay separate from deduplicated canonical station symbols. Dedicated railway symbols prioritize terminals, selected/shared stations and zoom-appropriate intermediate dots. Raw operating-day encodings remain explicitly unverified.

Use pointer capture and rAF for pane motion, ResizeObserver for the existing map, bounded separate layout preferences and keyboard/click alternatives. Keep one library controller mounted for header Save and Maps; invalidate pending file reads when its task becomes inactive. This preserves write/recovery/import safeguards and avoids competing library snapshots.

## Optional cartography cost

An optional lazy MapLibre6.23.1base layer through the0.1.4Leaflet bridge can use OpenFreeMap muted/dark styles without migrating overlays or adding a backend. Current build: optional main995.57kB, worker506.47kB, stylesheet71.20kB, before compression. The >500kBwarning is retained. The512KiBdecoded-response shell cache limit is unchanged: the optional main will not be cached, and Atlas must remain usable when the optional renderer/network/WebGL is unavailable. Offline, browser compatibility, memory and large-workspace checks are still release obligations.

Only `tiles.openfreemap.org` is added to explicit CSP/resource origins; its styles cannot direct arbitrary other origins. The worker is local under worker-src self; one worker is configured. No provider prefetch/offline dataset caching or service-worker policy expansion. Visible OpenFreeMap/OpenMapTiles/OSM attribution and separate dependency notices are required. Local generalized countries/36Indian state/UT boundaries are not SOI-certified; absent city/district geometry is never invented.

## Evidence and limits

Focused fixture tests prove preview-before-Add, canonical memberships, panel preference/click/keyboard sizing, shared library Save and optional GL load/503fallback while Leaflet feature nodes remain connected. A reproduced CSP block was corrected. Actual preview captures found retained scroll and tooltip-column defects, followed by corrective assertions/captures. These are deterministic invented provider contracts, not real timetables or live basemap-quality/capacity acceptance.

Official OpenFreeMap documentation/terms were reviewed; a bounded command-line style-metadata request returned403in this environment. Automated browsers use fixtures only, so real service availability is not certified. Full older navigation/railway regression adaptation and all static/PWA/compatibility/physical checks remain pending. Production railway provenance/freshness, L3/L4tracks, SOI/provider/public-host gates remain separate.
