# GeoLens

**Owner review:** [V2.4 UAT guide](docs/release/V23_MANUAL_ACCEPTANCE.md) and [acceptance tracker](docs/UAT_ACCEPTANCE.md). Start desktop inspection from frontend with `npm run dev -- --port 5173 --strictPort`, then open http://127.0.0.1:5173/#home. Frontend approval and physical-device checks are pending owner feedback; no speculative redesign or public deployment.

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

- **Home:** find a place, custom pin, path, area, import and continue current map.
- **Maps:** select/focus/reorder places, five visualization modes, distance/bearing/perimeter/pairs, advanced spatial tools, radius and temporary click measurements. Phone details sheet supports buttons, keyboard and dragging.
- **New pin:** deliberate worldwide search, pasted local queue, coordinates and custom-point editing. Map drop has coordinate-entry alternative.
- **Layers:** basemap, markers/labels/countries,36Indian states/UTs independently styled/fitted, local groups, app theme and km/mi display.
- **Saved:** actual named local maps with save/open/rename/duplicate/delete recovery, previous save, JSON/CSV/GeoJSON imports and exports. Keep exported backups: browser storage is local, unencrypted and can be cleared or evicted.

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

Railway research and17synthetic schedule/graph tests exist. Real timetable search is blocked by source rights/provenance/freshness; no fictional schedules/live tracking/verified track geometry. [Research](docs/designs/v2-railway-feasibility.md).

## Repository and learning

`frontend/` contains app/package/assets/tests/scripts. `backend/README.md` reserves future architecture only; no server/database/authentication is needed. Root holds docs/policies/GitHub workflow. History is preserved. New public source-repository creation/push is authorized; unchanged CLI creation permissions still block publication. No existing visibility changes, force push, release/package/public app deployment or paid service.

[Feature-to-code map](docs/FEATURE_CODE_MAP.md) · [Dependency catalog](docs/DEPENDENCY_CATALOG.md) · [Learning handbook](toLearn.md) · [ADRs](docs/adr/001-lightweight-spatial-workspace.md) · [Handover](docs/HANDOVER.md) · [Documentation index](docs/README.md).

MIT applies to original code; datasets and self-hosted fonts retain separate notices. No affiliation with other products named GeoLens; naming collision remains documented for future branding review.
# geolens
