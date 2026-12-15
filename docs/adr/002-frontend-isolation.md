# ADR002 — Isolated frontend with reserved backend

Accepted2026-12-15. User addendum explicitly requires frontend/backend organization. Runtime requirements still fit browser-local execution: maps, local analysis/workspaces/imports and public compatible providers need no secret-bearing backend today.

Decision: relocate existing application/package/config/tests/assets/utilities to frontend; preserve cohesive domain/provider/map/UI modules and locked versions. Reserve backend with documentation, no server entrypoint, dependencies, database or fake endpoints. Root keeps cross-project docs/policies/CI. Install/dev/build/test by `cd frontend`; no npm workspaces/Turborepo/Nx.

Alternatives: root frontend violates the new owner requirement; premature Express/PostGIS adds resource/security/deployment cost without a current need. Future protected railway APIs, aggregate geocoding coordination, accounts/cloud persistence or persistent spatial queries may justify a separately designed Node/TypeScript backend. Access/data licensing must be solved before coding it.

Consequences: CI cache/default-working-directory/artifact paths, helper outputs and documentation must migrate together. File movement does not migrate browser storage or change its origin/key/schema. A complete browser suite, not types alone, verifies map/GeoJSON/config assets and persistence. Dated historical evidence remains associated with its old revision/paths. Behavioral V2 changes follow in separate commits.
