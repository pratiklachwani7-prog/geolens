import { readFileSync, writeFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const roles = {
  leaflet: [
    'Interactive map, markers, raster/SVG/Canvas and GeoJSON',
    'src/map/MapView.tsx',
    'MapLibre considered; stable raster integration is lighter for Phase 1',
  ],
  react: [
    'Declarative UI, hooks, state',
    'src/App.tsx; src/ui/*; src/map/MapView.tsx',
    'Manual DOM would spread state synchronization',
  ],
  'react-dom': [
    'React browser root',
    'src/main.tsx',
    'Required React DOM renderer',
  ],
  '@types/leaflet': [
    'Leaflet type declarations',
    'src/map/MapView.tsx (implicit)',
    'No custom duplicated map types',
  ],
  '@types/geojson': [
    'Geometry type declarations',
    'src/domain/boundaries.ts; src/map/MapView.tsx; tests/boundaries.test.ts',
    'Standard exchange format, not a geometry implementation',
  ],
  '@types/react': [
    'React type declarations',
    'TSX modules (implicit)',
    'Matches React component/hook contracts',
  ],
  '@types/react-dom': [
    'DOM root types',
    'src/main.tsx (implicit)',
    'Matches React DOM renderer',
  ],
  '@types/node': [
    'Node tooling and test types',
    'configs/tests (implicit)',
    'Needed for file/process APIs outside browser',
  ],
  '@vitejs/plugin-react': [
    'React development/build transform integration',
    'vite.config.ts',
    'Official integration, no framework/server required',
  ],
  '@playwright/test': [
    'Real Chromium browser integration',
    'playwright.config.ts; tests/e2e/*',
    'Complements unit tests with actual UI/map behavior',
  ],
  '@axe-core/playwright': [
    'Automated accessibility checks',
    'tests/e2e/resilience.spec.ts',
    'Finds certain semantic/contrast issues; not full accessibility certification',
  ],
  '@eslint/js': [
    'JavaScript lint baseline',
    'eslint.config.js',
    'Recommended rules plus TypeScript/hook rules',
  ],
  eslint: [
    'Static code linting',
    'eslint.config.js / npm scripts',
    'Complements types and runtime tests',
  ],
  'eslint-plugin-react-hooks': [
    'Hooks ordering/dependency checks',
    'eslint.config.js',
    'Catches lifecycle/stale dependency mistakes',
  ],
  globals: [
    'Known browser/Node global definitions',
    'eslint.config.js',
    'Avoid ad hoc copied global-name lists',
  ],
  prettier: [
    'Source formatting',
    'package.json scripts; .prettierrc.json',
    'One deterministic formatter instead of manual style review',
  ],
  typescript: [
    'Type checking',
    'tsconfig.json / npm scripts',
    'Type contracts plus separate runtime validation',
  ],
  'typescript-eslint': [
    'TypeScript ESLint parser/rules',
    'eslint.config.js',
    'Official TypeScript/ESLint integration',
  ],
  vite: [
    'Dev server and static build',
    'vite.config.ts; index.html',
    'No SSR/backend needed; fast local static workflow',
  ],
  vitest: [
    'TypeScript and dataset tests',
    'vite.config.ts; tests/*.test.ts',
    'Shared Vite transforms; native Node tests retained for early TDD evidence',
  ],
};
let out =
  '# Direct dependency catalog\n\nGenerated from installed package metadata and package.json; package-lock.json pins transitive resolutions and integrity. Registry/official docs were used for discovery, stability, engines and license review. Install all with `npm ci`; no global packages are required. Node/Git/GitHub CLI were preinstalled; browser engine installed project-locally by Playwright into its standard cache.\n\n| Package | Version | License | Purpose / actual import or use | Selection / alternative |\n|---|---|---|---|---|\n';
for (const name of [
  ...Object.keys(pkg.dependencies),
  ...Object.keys(pkg.devDependencies),
]) {
  const meta = JSON.parse(
    readFileSync(`node_modules/${name}/package.json`, 'utf8'),
  );
  const [purpose, localSource, reason] = roles[name];
  const source = localSource.replace(
    /(^|[; /])(src\/|tests\/|[a-z.-]+\.config\.[a-z]+|package\.json|tsconfig\.json|index\.html)/g,
    '$1frontend/$2',
  );
  out += `| [${name}](https://www.npmjs.com/package/${name}) | ${meta.version} | ${typeof meta.license === 'string' ? meta.license : JSON.stringify(meta.license)} | ${purpose}; \`${source}\` | ${reason} |\n`;
}
out +=
  '\nNo Turf, Axios, router, database client, Express, PostGIS, Docker, telemetry SDK or paid map SDK is installed. Haversine/bearing/hull are small local algorithms; Fetch/AbortController/localStorage/ResizeObserver are browser APIs. Python stdlib is used only for optional pinned boundary maintenance; it is not an app runtime dependency. See DATA_PROVIDERS for geographical data terms. Upstream licenses/notices ship in installed package directories and must be retained by redistribution tooling.\n';
writeFileSync('../docs/DEPENDENCY_CATALOG.md', out);
console.log(
  'Updated dependency catalog for ' +
    Object.keys(roles).length +
    ' direct packages.',
);
