# GL-LEARN-026 — Frontend isolation and reserved backend

Used in GeoLens V2, not yet studied by owner. Priority high, intermediate difficulty. ADR002 and the V2 restructuring addendum require this migration; no application rebuild or dependency upgrade. See root toLearn index and the execution plan for context.

## Before and after

Before: source, package/lock, browser tests and build configs lived at root. After: these same files live in `frontend/`; root retains docs/policies/CI and `backend/README.md`. Runtime still runs entirely in a browser, and V1's `geolens.workspace.v1` storage key/schema are unchanged. The repository has multiple responsibility directories but does not need an npm-workspaces orchestrator.

```text
frontend/                  independently installable application
  package.json             scripts + direct dependencies
  package-lock.json        unchanged resolved versions/integrities
  src/domain               pure types/state/geography
  src/map                  imperative Leaflet lifecycle
  src/providers            external geocoder adapter
  src/ui                   controlled React interface
  public/data              static versioned geometry
  tests                    unit/integration/browser journeys
  scripts                  frontend maintenance/measurement helpers
  vite.config.ts           dev/bundle + Vitest discovery
  tsconfig.json            TypeScript checks/module rules
  playwright.config.ts     browser discovery + production preview
backend/README.md          future rationale, not a server
.github/workflows/ci.yml   frontend working directory/cache/artifacts
docs/                     cross-project design/evidence/learning
```

## Concepts connected to the real files

| Concept | What / why / how | GeoLens implementation and exercise |
|---|---|---|
| Frontend, browser execution, SPA | Browser downloads HTML/CSS/JS and owns interaction/state; a single-page UI updates DOM without requiring server-rendered pages | `frontend/index.html` loads `src/main.tsx` → App; Leaflet/React execute in browser. Trace one add-point event without inventing a backend endpoint |
| Static site vs frontend-only runtime | A static server serves built assets; it need not execute business logic. A rich SPA can be statically hosted yet contact explicitly configured external APIs | `frontend/dist` is produced by Vite; preview serves it. Explain why preview is a server process but not the GeoLens application backend |
| Backend and client-server API boundary | Backend code executes under operator control and can protect secrets, coordinate shared access or persist server data; browser code is visible to users | `backend/README.md` reserves the responsibility. Photon is an external server, not our backend. Sketch an authorized railway-provider adapter before adding Express |
| Local vs remote persistence; database need | localStorage is origin-scoped synchronous strings; remote durability/accounts/sharing need separately designed server authorization/storage | `frontend/src/domain/workspace.ts` and App keep V1 data local. Postgres/PostGIS remain future options for persistent spatial queries, not requirements of a folder move |
| Modular/feature organization and separation | Place behavior behind cohesive interfaces so location, geometry, provider and rendering changes stay local. Folder names alone do not enforce dependency direction | Existing domain/provider/map/UI modules retained. Later feature modules are introduced only for actual V2 behavior. Find an import that would improperly couple domain math to Leaflet |
| Monorepo fundamentals | A repository may contain several packages/apps. Tooling orchestrators are optional; simple independent packages are sufficient when only one runtime exists | Root has no package.json; frontend has one package and lock. Explain why a nonexistent backend should not have fake CI scripts |
| Package manifest, lockfile, node_modules | Manifest declares direct dependencies/scripts, lock fixes transitive resolution/integrity, node_modules is generated installation output | `cd frontend && npm ci`; all versions preserved. Compare lock hash before/after migration and explain why node_modules was reinstalled instead of Git-moved |
| Build config/output/env | Build reads entry/config/public assets and emits optimized output. Frontend env/runtime config is shipped to users and cannot hold secrets | Vite/TS/HTML/public/config.json moved together. `frontend/dist` ignored. Inspect runtime config and CSP when proposing another provider origin |
| Relative imports/module resolution | Relative module paths are interpreted from the importing file, while tools/tests often resolve filesystem paths from cwd. Moving a whole subtree preserves internal imports, but cwd-based evidence outputs change | `tsconfig.json` uses Bundler resolution. `../../src/domain` in browser tests stays within frontend; capture path becomes `../docs/evidence` from frontend cwd. Explain the distinction |
| Absolute paths and aliases | Filesystem absolute paths are machine-specific; URL-root paths are origin-specific; TS aliases require matching bundler/test configuration | No new aliases were needed. `import.meta.env.BASE_URL` resolves public assets under the configured app base. Do not introduce a machine-specific absolute path into a bundle |
| API/CORS | Browser cross-origin fetch requires the provider's CORS permission; a frontend directory or client proxy is not authorization to bypass it | `frontend/src/providers/photon.ts` sends explicit queries; index CSP restricts origins. CORS/provider terms remain external constraints. Explain why moving directories does not fix a blocked API |
| CI cwd/cache/artifacts | CI shell commands must run where manifest/lock live; action cache/artifact paths are interpreted at repository root unless documented otherwise | workflow job defaults run in frontend; cache uses frontend/package-lock.json; reports use frontend paths, shared PNG/evidence stay docs. Reproduce installation/build from frontend in a fresh checkout |

## Actual configuration and execution flow

```yaml
defaults:
  run:
    working-directory: frontend
# setup-node input:
cache-dependency-path: frontend/package-lock.json
```

Developer enters frontend → npm ci reads preserved lock → Vite dev or tsc/build reads relocated configs → static config/country data resolve via BASE_URL → existing domain/map/UI behavior runs → Playwright starts production preview from the same cwd → screenshots/measurements write to root docs through parent-relative paths. Python geometry maintenance resolves its own file location rather than the shell's cwd.

No new package supplied the migration. Git mv preserves useful rename history; npm/Vite/TypeScript/Playwright are already selected dependencies. Alternatives rejected: a root manifest duplicate, a heavyweight monorepo orchestrator, an unnecessary Express/DB server and a simultaneous module/framework rewrite.

## Verification, failure cases and study

Migration acceptance requires npm ci, dev startup, asset/runtime UI and all original tests as well as types/lint/format/build/audit. A passing typecheck cannot detect a runtime fetch404 for countries or a wrong screenshot path. Existing browser journeys exercise real Leaflet with fixture external services, selected boundaries, custom points, search confirmation, shape modes and restoration. Keep dated evidence tied to its historical revision instead of rewriting old paths as though they never existed.

Interview prompts: package.json vs lockfile? Browser vs server execution? Why is a static SPA not limited to static content? When is PostGIS useful? CORS vs CSP? Why do relative imports survive a subtree move while CI cache paths break? Why not migrate localStorage merely because source files move? What do path aliases require across tsc/bundler/tests?

Exercise: from repository root enter frontend, install/build/test, inspect the resulting dist assets and network fixture paths, then explain how a separately designed backend would become a second package without changing existing browser calculations. Read source configs, trace one full user action and reproduce a tiny standalone Vite package yourself.

Official resources: [npm ci](https://docs.npmjs.com/cli/commands/npm-ci), [Vite guide](https://vite.dev/guide/), [TS module resolution](https://www.typescriptlang.org/docs/handbook/modules/theory.html), [GitHub workflow syntax](https://docs.github.com/en/actions/writing-workflows/workflow-syntax-for-github-actions), [MDN CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS).

- [ ] Explain before/after responsibilities and current versus future execution.
- [ ] Trace actual manifest, lock, configs, imports, env/static assets and CI paths.
- [ ] Reproduce install/build/tests and explain migration failures without AI.
