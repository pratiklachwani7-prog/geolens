# Reserved GeoLens backend

No backend runtime is implemented or needed for current browser-local map exploration. The working application is in ../frontend; there is no backend install/start/test command and CI must not invent one.

Future responsibilities may include protected timetable providers, service-wide geocoding coordination/caching, licensed railway network processing, shareable workspaces/accounts and persistent spatial queries. These require demonstrated need plus explicit interface/privacy/security/data-license design. A possible stack is Node.js/TypeScript/Express and PostgreSQL/PostGIS only when justified; no database/container/cache/authentication service is provisioned now.

Moving frontend files does not make client credentials private. Never put private API keys in frontend environment variables or public runtime config. Browser local persistence remains browser-local and needs no server.

Decision and tradeoffs: ../docs/adr/002-frontend-isolation.md. V2 approved work continues without filling this directory with speculative infrastructure.
