# Phase 1 direct security review

V1 continuation, 2026-12-15: re-reviewed unchanged production source and runtime configuration. Fresh audit reported zero known advisories; all three preserved revisions and 80 unique blobs passed known-secret pattern and tracked-artifact checks. These scans are bounded evidence, not a security certification. Local `.env*` files were absent; node_modules/dist remain ignored. The owner authorized **private GeoLens creation/main push only**, with no visibility/release/deployment change. Sanitized permission diagnosis is in evidence/v1-auth-diagnosis-2026-12-15.md; credentials and device codes are not recorded in project files.

Scope: TypeScript/React/Leaflet frontend, runtime config, network/storage adapters, dependency lockfile and GitHub Actions. Direct internal review only; no independent reviewer or penetration-test certification.

## Findings

No critical/high issue was identified in reviewed source. `npm audit --json` returned zero known advisories across severities at the observed local check (see evidence/VERIFICATION). This is a bounded review, not a guarantee of security.

| Check / evidence                                                                                                             | Result                                                                                                                                                                                                         |
| ---------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| External text: `frontend/src/map/MapView.tsx` marker and tooltip use `textContent`; React renders candidate/card text                 | No provider HTML sink; browser malicious-name fixture remained text and did not create an image/script                                                                                                         |
| `frontend/src/providers/photon.ts` `readConfig`; fetch adapter omits credentials, constrains query/response, validates Point geometry | HTTPS URLs without embedded credentials; cancellation/timeout/status checks; production CSP must explicitly permit a replacement origin                                                                        |
| `frontend/src/domain/workspace.ts` `restoreWorkspace`; coordinate/color/camera/version/ID validation                                  | Reconstruct known properties; reject invalid schema/oversized snapshots; storage denied/corrupt fixtures show warnings                                                                                         |
| `frontend/index.html` CSP                                                                                                             | Restricts scripts, network/image origins, object/base/form sources. No inline/eval scripts. Inline styles remain allowed for Leaflet's dynamic layout/color attributes; host frame protections require headers |
| Public config and source                                                                                                     | No private API key, auth token, account/password feature, analytics SDK or remote location database                                                                                                            |
| `.github/workflows/ci.yml`                                                                                                   | Action SHAs pinned after checking upstream refs, contents read permission, bounded timeout and artifact retention; deterministic provider fixtures                                                             |
| Source/diff secret-pattern review                                                                                            | Known GitHub/AWS/private-key patterns and unnecessary local personal paths checked before publication. Pattern scanning is not a comprehensive secret detector                                                 |

## Deployment risks retained explicitly

1. Runtime providers see submitted queries/tile viewports and associated connection metadata. Users are told before search; no sensitive-address promise is made. Browser-local workspace is unencrypted.
2. Demo services cannot guarantee aggregate capacity; client spacing is not a site-wide rate limiter. A popular/public deployment requires permitted service/operator capacity, not a bypass.
3. User-selected colors can reduce map contrast; data does not execute as HTML. The static host must supply HTTPS, nosniff, referrer and frame-protection headers. Meta CSP alone cannot set frame-ancestors.
4. Dependency and provider policies change. Maintain lockfile/audits and re-review provider terms before expansion. No security SLA or universal accessibility compliance claimed.

Reporting procedure: root SECURITY.md. No destructive operation, credential exposure, paid provisioning, unauthorized scraping or unrelated filesystem modification was needed.
