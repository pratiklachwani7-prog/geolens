# Direct dependency catalog

Comprehensive redesign2026-12-23 adds no dependency or lockfile change. Existing React/Leaflet, native HTML details/select, CSS Grid/dynamic viewport/safe-area media queries and locally licensed Figtree implement the workbench. Inspector scroll/drafts use session React state/refs; no router, UI kit, icon package, external font, animation library or native SDK is added. Owner KB files are read-only design inputs, not build/runtime dependencies. [ADR004](adr/004-cartographic-workbench.md), [readiness](REDESIGN_READINESS.md).

Real railway integration adds no package or paid resource. lokoProvider uses existing Fetch/AbortController/TextDecoder/ReadableStream/Map and Web Crypto SHA256for content versioning; RealRailwaySearch uses installed React/Leaflet seams. No key, Express/backend, database, Redis, Docker or SDK. Provider-response/data terms remain separate from MIT code; current source evidence is in [provider comparison](release/REAL_RAILWAY_PROVIDERS.md).

Railway continuation adds **no dependencies**: React/Leaflet/Fetch/AbortController/Map/Set, existing validation/library/map modules and original same-origin fictional JSON suffice. Installed Vite8/Rolldown codeSplitting.groups separates map/react vendors with strictExecutionOrder; lazy RailwayPanel and geometry chunks remain within unchanged PWA per-response limits. This reduces the largest asset, not claimed total initial JS. [Official Rolldown reference](https://rolldown.rs/reference/OutputOptions.codeSplitting), [learning042](learning/042-bounded-build-chunks.md). Backend remains reserved.

Multi-group addition: **polygon-clipping0.15.7 (MIT)**, exact project dependency discovered via npm/upstream API/license and verified registry metadata. Runtime Boolean intersection/union in frontend/src/features/groups/comparison.ts is lazy; its production chunk is27.27KB/8.68KBgzip at the group checkpoint. Transitive robust-predicates and splaytree are lockfile-pinned. [Upstream](https://github.com/mfogel/polygon-clipping). No Turf bundle, backend, global installation or paid service. Projection/validity safeguards are application responsibilities, not supplied geographical/legal certification.

Installed geometry package notices (including Unlicense robust-predicates and MIT splaytree) are copied without alteration to [public licenses](../frontend/public/licenses/README.md) and ship in static output; application/data/font licensing remains separate.

V2.3 adds no npm dependencies or lockfile changes. Geometry maintenance uses Python standard-library argparse/json/math/hashlib/unittest; static verification uses Node built-in HTTP/filesystem/path/crypto modules. Existing Playwright drives root/nested static and installed Windows browser tests. Header policies are host configuration, not an application backend. Actual installed browser versions and verification limits are in [V23 readiness](V23_READINESS.md).

Generated from installed package metadata and package.json; package-lock.json pins transitive resolutions and integrity. Registry/official docs were used for discovery, stability, engines and license review. Install all with `npm ci`; no global packages are required. Node/Git/GitHub CLI were preinstalled; browser engine installed project-locally by Playwright into its standard cache.

| Package | Version | License | Purpose / actual import or use | Selection / alternative |
|---|---|---|---|---|
| [leaflet](https://www.npmjs.com/package/leaflet) | 1.9.4 | BSD-2-Clause | Interactive map, markers, raster/SVG/Canvas and GeoJSON; `frontend/src/map/MapView.tsx` | MapLibre considered; stable raster integration is lighter for Phase 1 |
| [react](https://www.npmjs.com/package/react) | 19.3.1 | MIT | Declarative UI, hooks, state; `frontend/src/App.tsx; frontend/src/ui/*; frontend/src/map/MapView.tsx` | Manual DOM would spread state synchronization |
| [react-dom](https://www.npmjs.com/package/react-dom) | 19.3.1 | MIT | React browser root; `frontend/src/main.tsx` | Required React DOM renderer |
| [@eslint/js](https://www.npmjs.com/package/@eslint/js) | 10.0.1 | MIT | JavaScript lint baseline; `frontend/eslint.config.js` | Recommended rules plus TypeScript/hook rules |
| [@types/leaflet](https://www.npmjs.com/package/@types/leaflet) | 1.9.23 | MIT | Leaflet type declarations; `frontend/src/map/MapView.tsx (implicit)` | No custom duplicated map types |
| [@types/geojson](https://www.npmjs.com/package/@types/geojson) | 7946.0.16 | MIT | Geometry type declarations; `frontend/src/domain/boundaries.ts; frontend/src/map/MapView.tsx; frontend/tests/boundaries.test.ts` | Standard exchange format, not a geometry implementation |
| [@types/react](https://www.npmjs.com/package/@types/react) | 19.3.4 | MIT | React type declarations; `TSX modules (implicit)` | Matches React component/hook contracts |
| [@types/react-dom](https://www.npmjs.com/package/@types/react-dom) | 19.3.0 | MIT | DOM root types; `frontend/src/main.tsx (implicit)` | Matches React DOM renderer |
| [@types/node](https://www.npmjs.com/package/@types/node) | 26.6.12 | MIT | Node tooling and test types; `configs/tests (implicit)` | Needed for file/process APIs outside browser |
| [@vitejs/plugin-react](https://www.npmjs.com/package/@vitejs/plugin-react) | 6.3.1 | MIT | React development/build transform integration; `frontend/vite.config.ts` | Official integration, no framework/server required |
| [@playwright/test](https://www.npmjs.com/package/@playwright/test) | 1.66.0 | Apache-2.0 | Real Chromium browser integration; `frontend/playwright.config.ts; frontend/tests/e2e/*` | Complements unit tests with actual UI/map behavior |
| [@axe-core/playwright](https://www.npmjs.com/package/@axe-core/playwright) | 4.14.1 | MPL-2.0 | Automated accessibility checks; `frontend/tests/e2e/resilience.spec.ts` | Finds certain semantic/contrast issues; not full accessibility certification |
| [eslint](https://www.npmjs.com/package/eslint) | 10.17.0 | MIT | Static code linting; `frontend/eslint.config.js / npm scripts` | Complements types and runtime tests |
| [eslint-plugin-react-hooks](https://www.npmjs.com/package/eslint-plugin-react-hooks) | 7.1.1 | MIT | Hooks ordering/dependency checks; `frontend/eslint.config.js` | Catches lifecycle/stale dependency mistakes |
| [globals](https://www.npmjs.com/package/globals) | 17.15.0 | MIT | Known browser/Node global definitions; `frontend/eslint.config.js` | Avoid ad hoc copied global-name lists |
| [prettier](https://www.npmjs.com/package/prettier) | 3.10.3 | MIT | Source formatting; `frontend/package.json scripts; .prettierrc.json` | One deterministic formatter instead of manual style review |
| [typescript](https://www.npmjs.com/package/typescript) | 6.0.3 | Apache-2.0 | Type checking; `frontend/tsconfig.json / npm scripts` | Type contracts plus separate runtime validation |
| [typescript-eslint](https://www.npmjs.com/package/typescript-eslint) | 8.76.0 | MIT | TypeScript ESLint parser/rules; `frontend/eslint.config.js` | Official TypeScript/ESLint integration |
| [vite](https://www.npmjs.com/package/vite) | 8.4.3 | MIT | Dev server and static build; `frontend/vite.config.ts; frontend/index.html` | No SSR/backend needed; fast local static workflow |
| [vitest](https://www.npmjs.com/package/vitest) | 5.1.2 | MIT | TypeScript and dataset tests; `frontend/vite.config.ts; frontend/tests/*.test.ts` | Shared Vite transforms; native Node tests retained for early TDD evidence |

No Turf, Axios, router, database client, Express, PostGIS, Docker, telemetry SDK or paid map SDK is installed. Haversine/bearing/hull are small local algorithms; Fetch/AbortController/localStorage/ResizeObserver are browser APIs. Python stdlib is used only for optional pinned boundary maintenance; it is not an app runtime dependency. See DATA_PROVIDERS for geographical data terms. Upstream licenses/notices ship in installed package directories and must be retained by redistribution tooling.
