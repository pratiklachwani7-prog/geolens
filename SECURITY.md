# Security and privacy

V2.2 adds bounded untrusted file imports, validated local collections/recovery and a local-static-only service worker. Actual file/storage/race/PWA tests and the bounded security review are recorded in [V22_READINESS](docs/V22_READINESS.md) and [security evidence](docs/evidence/v22-security-review.md). No credentials/accounts/cloud persistence were added. Export backups remain necessary for unencrypted browser-local data; full offline maps and hosting security headers are not claimed.

Report vulnerabilities privately using the repository's private vulnerability reporting feature if enabled; otherwise contact the maintainer through their GitHub profile without posting exploit details publicly. Do not include credentials or personal location workspaces in reports. Only the current main branch receives fixes; no response-time guarantee.

The browser application has no authentication, server database or private keys. All shipped configuration is public. Provider data and localStorage are untrusted. External text is rendered as text, not HTML. Storage is unencrypted; do not use it for sensitive locations. Search requests and viewed basemap tiles leave the browser to their named providers. No analytics.

Deploy `dist` over HTTPS with CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` and `frame-ancestors 'none'` via host headers. Keep browser referrers for OSM identification. Leaflet needs dynamically positioned inline style attributes; document this narrowly in CSP rather than permitting inline scripts. Development Vite has different requirements from production.

Before upgrading dependencies run the lockfile install, audit and all checks. A clean npm audit is evidence only about known advisories at that time, not proof of security.
