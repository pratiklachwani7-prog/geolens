# Reserved GeoLens backend

Real railway continuation: selected Loko documented client access requires no private key; browser requests use the fixed public API directly, with deliberate actions and no polling. No backend is introduced. A Qrail/protected-key alternative would require a separately justified minimal secret-bearing server and provider permission, never a proxy to evade restrictions. [Current provider decision](../docs/release/REAL_RAILWAY_PROVIDERS.md).

No backend runtime is implemented or needed for current browser-local map exploration. The working application is in ../frontend; there is no backend install/start/test command and CI must not invent one.

Future responsibilities may include protected timetable providers, service-wide geocoding coordination/caching, licensed railway network processing, shareable workspaces/accounts and persistent spatial queries. These require demonstrated need plus explicit interface/privacy/security/data-license design. A possible stack is Node.js/TypeScript/Express and PostgreSQL/PostGIS only when justified; no database/container/cache/authentication service is provisioned now.

Moving frontend files does not make client credentials private. Never put private API keys in frontend environment variables or public runtime config. Browser local persistence remains browser-local and needs no server.

Decision and tradeoffs: ../docs/adr/002-frontend-isolation.md. V2 approved work continues without filling this directory with speculative infrastructure.

Multi-group/railway continuation: independent groups, local collections and the fictional train explorer still need no server. The adapter fetches app-owned same-origin synthetic JSON and stores source/version selection references in the established browser workspace. No accepted protected timetable contract/key or nationwide graph computation exists. See [ADR003](../docs/adr/003-independent-geographical-layers.md) and [source prerequisites](../docs/release/MULTILAYER_RAILWAY_SOURCE.md); revisit the backend only when a genuine requirement is established.
