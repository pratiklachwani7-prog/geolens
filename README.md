# GeoLens

**V2.10 experience refinement is active.** The owner appreciates the current visual direction; preserve it while completing V2.9 verification and improving usability. [Current recovery, scope and milestones](docs/design/v210/EXECUTION.md), [V2.9 audit/targets](docs/design/v29/AUDIT.md), [rendered concept selection](docs/design/v29/CONCEPT_REVIEW.md). Current implementation is a local, partially verified candidate, not a published completion or final owner/device acceptance.

Places, Trains, Layers and Maps share one retained Leaflet map. Places separates finding from the on-map list; Layers separates groups, trains and boundaries; Maps separates saved maps, reusable groups and files. The inspector supports remembered resizing and an adaptive sheet. Measure currently has a visible map tool; V2.10 will make it a primary task. Settings remains secondary. Original geometry, library and real-provider guards remain in place. No public deployment.

**Current functional extension:** independent groups, saved snapshots/collections, bounded spatial comparisons and a shared-map railway explorer share the existing map. [Usage](docs/MULTILAYER_USAGE.md), [engineering report](docs/MULTILAYER_READINESS.md), [feature tracker](docs/MULTILAYER_MILESTONES.md). Earlier owner feedback rejected the previous interface; the redesigned candidate awaits owner review. [UAT guide](docs/release/V23_MANUAL_ACCEPTANCE.md) and [acceptance tracker](docs/UAT_ACCEPTANCE.md) retain actual device/visual gates. Start locally from frontend with `npm run dev -- --port 5173 --strictPort`, then open http://127.0.0.1:5173/#map. No public app deployment.

**Real railway enquiry:** open Trains, deliberately search a number/name or canonical station pair/date, preview the schedule and map, then Add. Nearby-terminal alternatives are labeled. Saved real references require explicit reload; changed content never substitutes for an old version. Fictional controls are absent from normal production; legacy references are preserved, and synthetic catalogs/providers live only in tests. [Provider evidence](docs/release/REAL_RAILWAY_PROVIDERS.md), [integration report](docs/REAL_RAILWAY_READINESS.md). Production provenance/refresh/validity acceptance remains distinct from working real enquiry.

Source: [pratiklachwani7-prog/geolens](https://github.com/pratiklachwani7-prog/geolens). V2.3 [engineering acceptance](docs/release/V23_RELEASE_ACCEPTANCE.md), [milestones](docs/MILESTONES.md), [manual-device guide](docs/release/V23_MANUAL_ACCEPTANCE.md), [static hosting/rollback](docs/release/V23_STATIC_HOSTING.md). Public application deployment has not been performed.

A local geographic workspace for collecting places, exploring their arrangement and keeping maps on your device. React/Leaflet frontend; no account or running backend.

## Run locally

Node26+, npm and Git. All application commands run inside frontend:

```powershell
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite. Built-in examples and **Local grid** work without public tile/geocoder calls. Ordinary search is explicit and results require confirmation. Queries leave the browser for the configured provider; do not send private addresses.

## Explore

- **Workspace:** select/focus/reorder places, ungrouped geometry, distance/bearing/perimeter/pairs, radius and temporary measurements. Map actions holds camera commands. Phone inspector resizes the map and has button/keyboard/drag alternatives.
- **Search:** direct Places/Trains tasks; deliberate enquiry, pasted local queue, coordinates and custom-point editing. Normal railway search uses the real Loko client only. Map drop has a coordinate alternative; drafts survive task changes without automatic resubmission. V2.10 successful-add reset and discoverable grouping are pending refinements.
- **Layers:** independent ordered groups/shared membership/styles/comparison, active train management,36Indian states/UTs with independent style/visibility/fit. Group modes are separate from global ungrouped geometry.
- **Export and share:** Map actions → Export or share saves the visible map as PNG or PDF with its legend, scale and credits, or copies a private link. The link holds the map itself: nothing is uploaded, but anyone with the link can read it. Your own pins are left out unless you include them.
- **Settings:** secondary header button; app light/dark theme, km/mi display, basemap/markers/labels/countries and explicit reset.
- **Saved:** named local maps/collections and detached reusable groups with save/open/rename/duplicate/delete recovery, previous save, JSON/CSV/GeoJSON and complete-library interchange. Train references/styles coexist with geography. Keep exported backups: browser storage is local, unencrypted and can be cleared or evicted.

Connected path stays open; closed shape follows order; convex hull ignores interior/order; all-to-all is limited50points. Lines are geographic connections, never road/rail travel routes. Spherical calculations/generalized fills are not surveying tools. Dense maps keep all points but sample permanent labels; select any pin for its name. Lists show100rows/page; move buttons remain alternatives to dragging.

## Verify

```powershell
cd frontend
npm run typecheck
npm run lint
npm test
npm run format:check
npm run build
npm run test:e2e
npx playwright install firefox webkit
npm run test:compat
npm audit
python scripts/verify-repository.py
```

One test/browser worker; automated tests intercept public map/search services. Browser tests use the production preview. Compatibility config covers Chromium/Firefox/WebKit; engines install into Playwright's standard user cache. Actual device/zoom/keyboard/store testing remains a separate checklist. [Latest evidence and limitations](docs/V22_READINESS.md), [16milestones](docs/MILESTONES.md), [continuation checkpoint](docs/AUTONOMOUS_SESSION_STATUS.md).

Profiler (unique evidence name; never overwrites an existing run): `node scripts/profile-workspaces.mjs my-desktop-run`, or append `mobile` for390px fixtures. Timings include automation/paint overhead, not field Core Web Vitals.

## Data, privacy and readiness

Default raster tiles: OpenStreetMap standard, visible attribution, normal browser caching, no prefetch/offline download. Photon public demo is for **very occasional manual searches**, no availability guarantee or aggregate traffic entitlement. No autocomplete/background batch geocoding. Before recurring/public hosting, resolve provider/operator capacity and policy. Runtime `frontend/public/config.json` is public configuration, never credentials. [Providers/terms](docs/DATA_PROVIDERS.md).

Natural Earth country/state outlines are pinned, public domain, generalized/de-facto;36Indian source units, no districts/non-Indian states. SOI political conformity is not certified; licenses/disclaimers do not establish accuracy/compliance. [Source research](docs/designs/v2-indian-boundaries.md).

PWA manifest/icons and bounded local shell cache are implemented. Warmed controlled visits can reload the shell offline; no full offline maps, tiles, geocoder/config/dataset/user-data caching. Updates wait for app tabs to close, without forced reload. [Mobile/PWA limits and future Capacitor plan](docs/designs/v21-mobile-readiness.md). No native SDK/store publishing or app deployment performed.

Real railway enquiry uses Loko's posted third-party-client terms, without a key/backend. Queries go to Loko only after deliberate actions; no PNR, background polling or synthetic fallback. The multi-train renderer supports L1scheduled station markers/L2straight connections, gaps at unknown coordinates, independent styles/comparisons and reference-only saves. Retrieval time does not establish timetable validity, operation date or verified tracks. Historical fictional fixtures are test-only. [Current source decision](docs/release/REAL_RAILWAY_PROVIDERS.md).

## Repository and learning

`frontend/` contains app/package/assets/tests/scripts. `backend/README.md` reserves future architecture only; no server/database/authentication is needed. Root holds docs/policies/GitHub workflow. History is preserved and source publication to the existing public repository is authorized. Inspect the current engineering report for exact commits/CI. No existing visibility changes, force push, release/package/public app deployment or paid service.

[Feature-to-code map](docs/FEATURE_CODE_MAP.md) · [Dependency catalog](docs/DEPENDENCY_CATALOG.md) · [Learning handbook](toLearn.md) · [ADRs](docs/adr/001-lightweight-spatial-workspace.md) · [Handover](docs/HANDOVER.md) · [Documentation index](docs/README.md).

MIT applies to original code; datasets and self-hosted fonts retain separate notices. No affiliation with other products named GeoLens; naming collision remains documented for future branding review.
# geolens
