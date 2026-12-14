# Static deployment

No production hosting or billable service is provisioned by this repository. Source publication and CI are separate from deployment.

1. Run `npm ci` using the checked-in lockfile, then `npm run build`.
2. Serve `dist/` from an HTTPS static host. Root-path hosting is the default; for a subpath configure Vite `base` before build. Assets/config/data requests use `import.meta.env.BASE_URL`.
3. Before public traffic, assess provider terms and expected volume. Replace the default demo Photon and donated raster service with a permitted operator-controlled configuration as needed. Edit deployed `config.json` without rebuilding; avoid caching this file indefinitely. No secrets in it.
4. Set headers: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Content-Security-Policy` with `frame-ancestors 'none'` plus the document's source restrictions. Adjust allowed service origins deliberately. No inline scripts or eval. Leaflet positioning/color controls use inline style attributes; style restrictions must account for this.
5. Manually smoke-test search with one non-sensitive query, attribution, boundary display, tiles and storage. Do not run automated tile scanning on public OSM. Automated smoke tests use fixtures.
6. Check runtime network origins, errors and cache behavior. Document actual deployed URL and evidence; none is claimed merely by creating GitHub CI.

Rollback: redeploy previous verified `dist` with compatible version-1 workspace handling. Never delete users' browser workspaces to force a migration.
