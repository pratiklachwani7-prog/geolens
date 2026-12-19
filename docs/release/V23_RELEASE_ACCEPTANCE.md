# GeoLens V2.3 engineering acceptance

Verified 2026-12-19, Asia/Calcutta. This is a conditional local release candidate, not authorization for public application deployment. Source publication and the original sixteen milestones are tracked separately in [MILESTONES](../MILESTONES.md). No feature was restarted or user workspace migrated. All history, including the owner's `ce670ea` commit, is preserved.

## Verification and scope

The core includes all five map modes; deliberate search and coordinate entry; editable, ordered places; local Indian state/UT overlays; bounded distance/area/radius tools; named local workspaces/groups; validated JSON/CSV/GeoJSON interchange; responsive five-destination navigation; themes/fonts; and a bounded PWA shell. Existing runtime application code and dataset bytes are unchanged in V2.3. Production host headers, verification tooling and CI coverage were added.

| Check | Observed evidence | Limits |
|---|---|---|
| Functional regression | [JSON](../evidence/v23-regression.json): 95 passed, four expected Firefox/WebKit PWA skips, zero failures/flaky | Three unchanged expensive visual-matrix cases excluded explicitly; Dec17 visual/performance evidence remains historical |
| Static root and `/GeoLens/` | [JSON](../evidence/v23-static-browser.json): six passed across Chromium, Firefox, WebKit | Local static harness, not a hosted CDN |
| Actual Windows browsers | [JSON](../evidence/v23-installed-browser.json): four passed in installed Chrome and Edge, both prefixes | Desktop automation, not Android Chrome, mobile Edge or Safari |
| Geometry | [Report](../evidence/v23-boundary-geometry.json): 36 features, 47 rings, 4,645 vertices, zero issues; seven Python fixture tests | No actual holes; holes/multipart faults covered synthetically. Bounded planar checks, not full OGC/geodesic/legal certification |
| Unit/domain/native | 52 Vitest + six native Node cases passed | Known reference/fixture coverage, no invented coverage percentage |
| Final quality | Types, lint, formatting, root/nested builds, audit and repository hygiene recorded in [final checks](../evidence/v23-final-checks.json) | Dependency audit and bounded secret scan are not security certification |

Static browser journeys load five cities, fit Gujarat, add three custom shops, close a shape, inspect a 1km radius, save/rename/export/reload and use a 320px sheet. Fixtures intercept external requests; no public map/search load tests. Chromium additionally verifies root/nested PWA scope and warmed-shell offline startup. Full offline maps, railway controls, cloud sync, accounts and district coverage are absent.

Original learning001–034 and feature mappings remain intact; additions035–037 explain the new checks. There is no claim of independent review: direct internal diff/security review only. Root `screenshot/` contains no user-provided images; generated evidence is fixture-based and labeled accordingly.

## Separate public-release gates

| Gate | Status / exact next evidence |
|---|---|
| Railway M12 | BLOCKED. [Final bounded decision](V23_RAILWAY_DECISION.md). A core release without train controls is a proposed scope, never completion of M12. Resume V3 only with explicit usable rights, provenance, current schedule semantics and refresh/access commitments |
| Political boundary conformity | BLOCKED. [Acceptance review](V23_BOUNDARY_ACCEPTANCE.md). Obtain a permitted current SOI reference, document comparison of country/state overlays plus basemap, resolve discrepancies and record competent release acceptance |
| Recurring/public provider use | BLOCKED. [Capacity model and alternatives](V23_PROVIDER_READINESS.md). Select an expressly permitted service/operator capacity or separately implement and verify a deliberate remote-disable mode. Invalid runtime endpoints currently fall back to defaults; they are not an offline switch |
| Physical device/zoom | PENDING. Execute [manual guide](V23_MANUAL_ACCEPTANCE.md) on actual available Android/iOS/iPad/Safari devices; record toolbar zoom, touch/keyboard, rotation and real PWA installation |
| Actual HTTPS host | NOT PERFORMED; separate deployment approval required. [Architecture/rollback](V23_STATIC_HOSTING.md), then verify real response headers/cache/TLS/base path/update behavior |
| Source publication | Intended public repository is [pratiklachwani7-prog/geolens](https://github.com/pratiklachwani7-prog/geolens). Exact pushes and hosted CI are recorded in [publication evidence](../evidence/v23-publication.md) |

No external credential is required for the local core. Browser requests expose query text/viewport/IP to configured services; origin-local storage is unencrypted. Provider switching requires a compatible adapter, CSP origins, attribution and privacy review together; runtime configuration is not permission to transmit arbitrary data. No new backend or paid infrastructure is justified by current evidence.

## Recovery and disposition

The interrupted suite completed normally; no failing browser case required a runtime fix. The owner's README append contained UTF-16LE bytes after UTF-8 text: converted only the appended heading to UTF-8, preserving its text, with a Markdown NUL guard added to repository hygiene. Host-header tests first detected missing `nosniff`; the static header template fixed that observed gap. New geometry cases exercise valid and invalid public checker inputs.

Interrupted refreshes of historical browser artifacts were retained under `evidence/v23-retained/`; the original historical filenames retain their committed historical bytes. No saved financial/user location data was imported, cleared or changed. Final source commits use normal fast-forward pushes only. No tags, release objects, packages, store upload, deployment or visibility changes.

Next engineering work is gated acceptance, not rebuilding completed features. Preserve the original milestone count unless its own acceptance evidence changes. Performance remains the dated Dec17 single-run result (1,000 labels: desktop restore/select/hull 530/84/218ms, 390px emulation 575/102/183ms), not a fresh benchmark or universal device promise.
