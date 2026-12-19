# GL-LEARN-035 — Static builds, host headers and rollback

Used in V2.3; not yet studied by owner. Priority: High. Difficulty: Intermediate. Prerequisites:023 build pipeline,024 Git/CI,034 PWA. No new npm dependency.

A Vite development server can hide mistakes in a deployable static directory. `frontend/scripts/serve-static.mjs` exposes the actual root and nested artifacts on loopback; `frontend/tests/release/static-build.spec.ts` verifies navigation, MIME, missing files, cache/ETag and worker scope. `playwright.release.config.ts` selects three engines; `playwright.installed.config.ts` targets actual Windows browser binaries. Installed Chrome/Edge is stronger evidence than assuming engine emulation is the installed product; neither substitutes for physical mobile acceptance.

`frontend/public/_headers` supplies a host-specific response template. HTML/worker must revalidate, runtime config is no-store, content-hashed assets are immutable. Worker caches are separate from HTTP caching. CSP restricts origins and code execution but Leaflet still needs inline styles. Changing a provider requires compatible response semantics, CSP, attribution and privacy decisions together. Local interpretation of a template does not establish actual CDN behavior.

Follow [hosting/rollback](../release/V23_STATIC_HOSTING.md) and [manual acceptance](../release/V23_MANUAL_ACCEPTANCE.md). Exercise: build both bases, inspect config/worker response headers and explain why moving a root build under a prefix is insufficient. Interview: how can an immutable old asset remain safe while an immutable old HTML document prevents updates? Explain rollback for open clients without deleting local user data. Resources: [Cloudflare headers](https://developers.cloudflare.com/pages/configuration/headers/), [secure contexts](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts).

- [ ] Trace build → static response → browser/worker cache; reproduce both prefixes and explain actual-host limits.

# GL-LEARN-036 — Bounded geometry verification versus authority

Used in V2.3; not yet studied. Priority: High. Difficulty: Intermediate. Prerequisites:010 GeoJSON,028 boundary provenance. Tool: Python standard library, no GIS package/server.

`frontend/scripts/check-boundaries.py` checks the public asset/catalog interface: coordinate ranges, closure, degenerate rings, self-crossing, holes, multipart overlap and catalog bounds. `frontend/tests/boundary_quality_test.py` supplies valid and deliberately invalid fixtures. The actual dataset has no holes, so synthetic hole cases establish only checker behavior. Input/vertex/ring/pair budgets bound maintenance cost; this is not an unbounded geometry repair tool. It reports issues rather than silently rewriting licensed upstream geometry.

Numeric validity, a redistribution license, current administrative names and official political conformity are four different claims. Natural Earth public-domain permission and zero reported topology faults do not certify SOI alignment. Read [boundary acceptance](../release/V23_BOUNDARY_ACCEPTANCE.md); compare the recorded source SHA with [geometry evidence](../evidence/v23-boundary-geometry.json). Exercise: feed a closed bow-tie fixture and an exterior-crossing hole; explain both rejections without modifying real source data. Interview: why are floating-point planar segment checks not a complete spherical/OGC topology proof?

- [ ] Reproduce seven fixtures; distinguish topology, provenance, license and political acceptance.

# GL-LEARN-037 — Release gates, provider capacity and publication evidence

Used in V2.3; not yet studied. Priority: High. Difficulty: Intermediate. Prerequisites:009 throttling/cache,024–025 publication authorization.

A per-tab throttle cannot cap an entire public application's usage. [Provider estimates](../release/V23_PROVIDER_READINESS.md) expose sessions, viewports, tiles and cache assumptions for10/100/1000users; average daily traffic does not establish burst capacity or permission. No synthetic estimate is a provider SLA. Runtime-invalid endpoints currently fall back to defaults, so they are not a remote-disable switch.

The original sixteen [milestones](../MILESTONES.md) remain distinct from [release acceptance](../release/V23_RELEASE_ACCEPTANCE.md). A core-without-trains proposal cannot turn blocked production railway sourcing into completion. Source repository creation, pushing a SHA, hosted CI success and public deployment are distinct observable events. Match `git ls-remote origin refs/heads/main` to local HEAD and inspect Actions for that exact SHA; an older green run does not verify a newer push. Never print credentials or rewrite history to make a check green.

Exercise: calculate the cold-cache case and explain why no numeric Photon entitlement follows. Trace the actual [publication evidence](../evidence/v23-publication.md). Interview: what evidence closes source publication while public application readiness remains conditional? Resources: [OSMF tile policy](https://operations.osmfoundation.org/policies/tiles/), [GitHub Actions](https://docs.github.com/en/actions).

- [ ] Explain each open release gate; independently match a commit, remote ref and hosted run.
