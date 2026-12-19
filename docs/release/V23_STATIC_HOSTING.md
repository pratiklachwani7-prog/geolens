# V2.3 static hosting, cache and rollback assessment

2026-12-19. Architecture decision: retain a static frontend, local storage and hash navigation; no backend, database, account service or paid resources. No host has been provisioned and public application deployment needs separate approval. Source publication does not deploy the application.

## Smallest suitable hosting shape

Build in `frontend/` with `npm ci` then `npm run build`; publish only `frontend/dist/` after provider, boundary and manual acceptance. Root origin is the simplest proposed target. For a subpath, rebuild with `npx vite build --base=/GeoLens/ --outDir=.release-check/nested`; never move a root build beneath a prefix and assume asset/worker paths adapt. Hash navigation avoids application route rewrites; missing files should remain 404 rather than HTML disguised as JavaScript.

| Option | Fit / remaining validation |
|---|---|
| Cloudflare Pages static | Supports the bundled `_headers` format; verify actual deployment response rules, limits and default cache behavior before acceptance. No Functions required. [Official headers](https://developers.cloudflare.com/pages/configuration/headers/), [limits](https://developers.cloudflare.com/pages/platform/limits/) |
| Netlify static | Supports `_headers`; actual account availability/free allocation and resulting cache behavior remain unverified. No Functions required. [Official headers](https://docs.netlify.com/manage/routing/headers/) |
| GitHub Pages | Serves static files but equivalent custom response-header control has not been established; do not claim this template is applied there. [Official description](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) |

These are architectural candidates, not a hosting recommendation/activation or free-capacity guarantee. No billing, DNS, workflow deployment permission or repository Pages setting changed.

## Headers and caching

`frontend/public/_headers` is a Cloudflare Pages/Netlify template. The read-only loopback harness interprets its simple rules; passing that harness is not proof of a host's rule-merging implementation. Translate and independently inspect on any other host.

| Resource | Intended response behavior |
|---|---|
| HTML/root, `sw.js`, manifest | Revalidate (`no-cache`); do not pin an old shell/worker |
| Runtime `config.json` | `no-store`; public configuration contains no credential |
| Content-hashed assets | One year, immutable; filenames change with content |
| Stable-name fonts/datasets | Revalidate; preserve license/source notices separately |

Root and nested tests verify MIME, status, cache fields, ETag/304, missing-file404, navigation, local boundaries, imports/exports and worker scope. Both layouts passed across three engines and installed Chrome/Edge. The local harness is loopback-only, has no write API and is not a production backend.

Security template: nosniff, strict-origin-when-cross-origin referrer, frame denial, camera/microphone denial, same-origin geolocation permission, CSP allowing only the current required tile/search origins and local resources. Leaflet requires inline style attributes; scripts do not allow inline/eval. Map attribution/referrer remain compatible with tile policy. HTTPS transport/HSTS are host decisions not tested by loopback HTTP. No CSP report collector, analytics or new data transmission was added. A provider change must review CSP, adapter format, license/attribution and privacy together.

The PWA caches only its bounded local shell/assets/fonts/icons, never provider responses, config, boundary datasets or user workspace records. HTTP response caching and worker cache storage are separate mechanisms. A warmed shell is not full offline mapping. No tile prefetch or offline tile package is authorized.

## Deployment acceptance and rollback (future authorized host)

1. Record approved source SHA, lockfile/build tool versions, build base and complete output hashes. Retain the previous verified artifact and its hashed assets. Review provider and SOI gates first.
2. On an approved HTTPS staging origin, inspect real GET/HEAD responses for HTML, JS/CSS, config, worker, manifest and dataset: MIME, CSP, cache, ETag/revalidation, missing404, scope and certificate. Verify no accidental public secrets or remote uploads.
3. Test fresh profile and existing warmed worker, two tabs, reload, offline shell and passive update. User-controlled local data must survive; do not force `skipWaiting`, clear all caches/storage or migrate records for a deploy.
4. Roll back by atomically restoring the previous HTML/worker/config and required immutable assets. Keep compatible old hashed assets for existing open clients. Verify both fresh and warmed clients; CDN invalidation, if needed, must be narrowly scoped to mutable resources.
5. Same-origin storage persists through rollback; changing origin/base may alter worker scope and workspace visibility. Back up with export before origin changes and import deliberately. There is no automatic cross-origin migration.

Real CDN/header/rollback observations remain pending because no deployment was performed. The local verified candidate cannot be described as publicly production-ready until these external gates are satisfied.
