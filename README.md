# GeoLens

**Don't just navigate geography. Understand it.**

A local geospatial workspace for seeing how places relate: ordered connections, closed outlines, all-pairs comparisons, convex hulls, geographical distances and compass ordering. Source, verification and publication status are in [PROJECT_STATUS](docs/PROJECT_STATUS.md). State/district boundary coverage remains partial; supported country outlines are included.

## Run locally

Use Node 26 or later, npm and a modern browser. Node 26 is required for the native TypeScript test runner used here; Node 26.13.0 was verified locally.

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite (normally http://127.0.0.1:5173). Development is local; no account, API key, backend or database required. `npm run build` produces `dist`; `npm run preview` serves the production build locally.

## Verification

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium --only-shell
npm run test:e2e
npm audit
```

Browser tests intercept external services. They must never consume public tile/search capacity. Scripts use one worker for constrained machines. `npm run perf` records local algorithm timings; it is not a promise of unlimited marker capacity. Formatting: `npm run format` / `npm run format:check`.

Browser tests serve the production build: run `npm run build` before `npm run test:e2e`. Test reports are generated under `playwright-report/`; `npx playwright show-report` opens them. Tests may refresh local screenshot/performance evidence; CI uploads its evidence as artifacts.

## Use the workspace

1. Start with **Try five Indian cities**, or search a name and confirm the right candidate. Nothing is added merely because it is the first search result.
2. **Paste list** accepts newlines; enable comma splitting only for simple names. Prepare list, Search next, choose a match or Skip for every item.
3. **Coordinates** adds a named decimal point. **Drop a pin** enables one click/tap; custom points can be edited and renamed. Escape cancels placement.
4. Use **Arrange by** for north/south/east/west/original order. Up/down buttons create a custom order. Focus moves to a place; Fit places frames the set; India view resets the camera.
5. Choose Markers only, Connected path, Closed shape, All-to-all or Convex hull. An ordered shape follows your list; a hull encloses outer points independently of order. Lines represent geography, never actual travel routes.
6. Open **Map appearance** for colors, line width, labels, fill, country boundaries or the local grid basemap. Open the distance details for consecutive legs, bearings and bounded pairwise comparisons.
7. The current workspace saves locally. Clear all removes points; Reset workspace also resets styling/camera. Both ask for in-app confirmation. Browser site-data clearing also removes the workspace.

Keyboard: native form/buttons, map arrow/zoom controls, marker Enter selection, up/down reorder buttons and a coordinate alternative to map clicking. Mobile has Show/Hide panel; Expand map enlarges the canvas, Escape exits. [Known limitations](docs/KNOWN_LIMITATIONS.md).

![GeoLens local-grid example workspace](docs/evidence/desktop.png)

Screenshot uses local Natural Earth geography; no public tiles were requested by the automated capture. [Mobile capture](docs/evidence/mobile.png).

## Provider and privacy notice

Search uses the [Photon demo](https://github.com/komoot/photon#demo-server), which permits reasonable project use and may throttle/ban extensive traffic without guarantees. Submit queries manually; pasted lists require one explicit search and selection per item. Search sends the query to Photon. Do not submit confidential personal addresses. OpenStreetMap receives the viewed tile area/IP/referrer under its [tile policy](https://operations.osmfoundation.org/policies/tiles/). No offline tile downloads, analytics or background geocoding. A public-scale deployment needs a provider/operator review; a per-browser throttle does not enforce aggregate traffic.

Workspace points, styles and camera stay in browser-local storage, which is unencrypted. Clearing site data removes them. Country outlines use Natural Earth; states may have no outline. Boundary choices and coarse geometry are not legal or sovereignty claims. [Provider details and licenses](docs/DATA_PROVIDERS.md).

## Engineering and learning

- [Product, architecture, design and acceptance](docs/DEVELOPMENT_PLAN.md)
- [Architectural decisions](docs/adr/001-lightweight-spatial-workspace.md)
- [Future roadmap](docs/ROADMAP.md)
- [Learning handbook](toLearn.md) and [reading order](docs/learning/STUDY_GUIDE.md)
- [Agent continuation](AGENTS.md)
- [Feature-to-code map](docs/FEATURE_CODE_MAP.md), [code walkthroughs](docs/learning/CODE_WALKTHROUGHS.md), [dependency catalog](docs/DEPENDENCY_CATALOG.md)
- [Documentation index](docs/README.md), [deployment](docs/DEPLOYMENT_GUIDE.md), [troubleshooting](docs/TROUBLESHOOTING.md)

MIT applies to original code. OpenStreetMap data and Natural Earth data retain separate terms. This project is unaffiliated with the existing GeoLens geospatial catalog product; naming collision is documented for future branding review.
