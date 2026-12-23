# Static deployment

Current2026-12-23: public source publication to the existing intended repository is authorized; the older private-source-only statement below is historical. Public application deployment remains separately unapproved. [Redesign readiness checklist](REDESIGN_READINESS.md) records current owner/device/source/provider/SOI/host gates. Local static-header/cache tests exercise repository templates, not an actual public host. No native wrapper, signing/store publication, paid service or new backend is included.

After V2 isolation, run npm install/build/preview commands from `frontend/`; deployable output is `frontend/dist`. Root docs/CI/backend reservation are not build output. Historical V1 commands refer to the earlier root layout.

No production hosting or billable service is provisioned by this repository. Source publication and CI are separate from deployment.

The 2026-12-15 continuation authorizes a **private GeoLens source repository and normal main push only**. It does not authorize deployment, publishing packages, creating releases/tags or changing repository visibility. Local demonstration instructions are in [DEMO_GUIDE](DEMO_GUIDE.md); deployment remains a future owner decision even after CI passes.

1. Run `npm ci` using the checked-in lockfile, then `npm run build`.
2. Serve `dist/` from an HTTPS static host. Root-path hosting is the default; for a subpath configure Vite `base` before build. Assets/config/data requests use `import.meta.env.BASE_URL`.
3. Before recurring/public traffic, select an expressly permitted provider/capacity arrangement. Photon currently permits only very occasional searches on its demo; this is not covered by per-browser 1.2s spacing. No hosted geocoder is provisioned by this task. Edit deployed `config.json` without rebuilding after an approved choice; avoid caching this file indefinitely. No secrets in it.
4. Set headers: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Content-Security-Policy` with `frame-ancestors 'none'` plus the document's source restrictions. Adjust allowed service origins deliberately. No inline scripts or eval. Leaflet positioning/color controls use inline style attributes; style restrictions must account for this.
5. Manually smoke-test search with one non-sensitive query, attribution, boundary display, tiles and storage. Do not run automated tile scanning on public OSM. Automated smoke tests use fixtures.
6. Check runtime network origins, errors and cache behavior. Document actual deployed URL and evidence; none is claimed merely by creating GitHub CI.

Rollback: redeploy previous verified `dist` with compatible version-1 workspace handling. Never delete users' browser workspaces to force a migration.
