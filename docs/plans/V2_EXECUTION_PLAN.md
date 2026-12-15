# V2 autonomous execution plan

Date: 2026-12-15. Starting verified revision: `32b85e3`. This cycle is owner-approved, including internal design progression, implementation, directory migration and normal verified source pushes. No paid infrastructure, authentication feature, destructive history operation, release or public app deployment. V2 authorizes a new public source repository, superseding V1's private-creation instruction; **existing repository visibility must not be changed**. Preserve all history and V1 storage data.

## Ordered backlog and acceptance

| Order / ID | Work and dependencies | Acceptance / public test interface | Status |
|---|---|---|---|
| 0 / audit | Read missions/addendum, instructions, ADR/proposal, source/tests; resource guard | Clean baseline32b85e3, 8 domain/integration +15 browser tests, types/lint/format/build/audit observed | Verified |
| 1 / migration | Before behavioral work: frontend isolation; backend reserved README; CI/assets/scripts/docs paths | Existing lock versions and V1 key/schema unchanged; npm ci/dev/build/tests independently from frontend; complete baseline regressions pass; dedicated commit | In progress |
| 2 / performance | Deterministic10/25/50/100/250/500/1000 matrices after migration; labels on/off; bounded all-pairs | Before/after timings, long-task/memory where available; stable incremental marker updates, bounded list/details if warranted; user behavior regressions preserved | Planned |
| 3 / Indian boundaries | Research in parallel; pilot5 states then source-supported states/UT; no invented polygons | License/version/hash/size/provenance; canonical identifiers/aliases; lazy local geometry, independent styles/visibility/fit; country behavior retained | Research active |
| 4 / spatial intelligence | Existing sort/bearing reused; add bounded nearest/farthest/extremes/center/extent, valid area, measure clicks, radius | Pure independent reference cases including wrapping/degeneracy; user-accessible controls and safe budgets; geographical labels | Planned |
| 5 / local workspace | Preserve V1 snapshot; named saved collections, groups, JSON/CSV/GeoJSON import/export | Versioned validated storage with backup; no loss on migration/quota; create/open/rename/duplicate/delete recovery; malicious/oversize/duplicate import tests | Planned |
| 6 / UX | Refine existing app for new controls without renderer/framework replacement | Map focus; progressive disclosure; mobile/tablet/desktop + keyboard/axe; generated screenshots honestly labeled | Integrated with slices |
| 7 / railway | Parallel primary-source/license/freshness research; bounded lawful archival prototype if feasible, otherwise explicit blocker + fixture algorithms | Source/version/timetable identity and day offsets; four route-accuracy levels; never fictional current schedules or live tracking | Research active |
| 8 / publication | Inspect connector/CLI/environment without credentials; attempt only if conditions change | Intended repository owner/history/visibility checked; normal push and actual CI or precise external blocker; never delay independent work | Prior PAT remains; connector lookup404 |
| 9 / quality/learning | Every slice and final pass | Full tests/type/lint/format/build/audit/diff/secret checks, <=600-line Markdown, actual code map and learning concepts, precise resume checkpoint | Continuous |

## Migration design / internal review

Move the existing cohesive `src`, `public`, `tests`, `scripts`, package/lock, HTML, Vite/TS/ESLint/Prettier/Playwright configs into `frontend/` using Git moves. Do not restructure module internals or upgrade packages at the same time. Keep root docs, policy/license, GitHub workflow, screenshots convention and ignore rules. Reserve `backend/README.md` only: no current requirement justifies a running server/DB. Existing local storage origin/key `geolens.workspace.v1` and JSON schema are unchanged by moving files.

Affected relative dependencies: browser captures/performance output become `../../docs` from test cwd (frontend cwd uses `../docs`); scripts use frontend source/package/data but root documentation/evidence output; Python maintenance evidence uses parent root. CI defaults run inside frontend, npm cache references frontend/package-lock.json, artifact paths point frontend reports and root docs. Root generated dependencies are not moved as source; install frontend from unchanged lock using cache. Keep old generated folders ignored until safe cleanup, no unrelated deletion.

Current documentation paths/commands move to frontend equivalents; dated historical verification records retain their original revision/path semantics with a migration note. Root npm package is deliberately absent; no monorepo tooling, duplicated manifests or empty feature directory tree.

Internal review: the addendum deliberately changes repository organization while runtime remains frontend-only. Structural migration precedes feature work, is independently reversible by Git, and uses existing end-to-end journeys to catch missing assets/provider/camera/storage regressions. Owner design gate is satisfied by the V2 brief; proceed after this recorded review.

## Tests and division of work

Approved interfaces: pure spatial/domain transitions, storage/import library, boundary selection/loading, provider normalization and real browser UI with all public services intercepted. RED before implementation on new behavior; relocation is a non-behavioral refactor verified against baseline. One browser/test worker, no concurrent heavy test runs.

Root owns migration, App/map integration, performance and spatial/workspace coordination. Separate agents research boundaries and railways and own disjoint feature/test/data/docs paths after migration signal. No conflicting edits to shared App/types/map/CI; no invented independent review. Source and dataset changes get direct review plus tests before commits.

## Risks and constraints

~2GB available RAM and ~27GB free disk observed: bounded sequential browsers, cached project-local install, small data samples; no containers/DB/heavy Java geocoder. Boundary licenses/source dates/Indian political boundary standards must be documented rather than inferred from public access. Imported content never executes; file size/count/coordinate budgets enforced. Photon public demo is occasional-only; use examples/local fixtures for development. Railway freshness and provenance may block real schedules; that cannot block other slices.
