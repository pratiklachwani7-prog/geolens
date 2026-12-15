# V1 demonstration guide

Date: 2026-12-15. This is a **local demonstration**, not a deployed website or published release. GitHub publication is a separate checklist in PROJECT_STATUS. Use Node 26+, existing locked dependencies and a demo-only browser context so personal saved locations are not shown.

## Prepare

```sh
cd frontend
npm ci
npm run build
npm run preview -- --port 4173 --strictPort
```

Open http://127.0.0.1:4173. Preview is bound to loopback by project configuration; this does not expose a public service. Existing dependencies are already installed in the development workspace; `npm ci` is the reproducible clean-checkout path. Stop preview with Ctrl+C when finished.

For a provider-independent demonstration, open **Map appearance → Basemap → Local grid**. Bundled generalized Natural Earth geography and calculations work without external map tiles/search once the local server is serving assets. Do not describe this as downloaded offline OSM tiles.

## Five-minute walkthrough

1. Choose **Try five Indian cities**. Explain these are built-in illustrative centers, not fabricated search results.
2. Show **North → South**, then **Original input order** and a custom up/down move. Marker numbers track the list. Use **Fit places** and **Focus**.
3. Compare Markers only, Connected path, Closed shape, All-to-all and Convex hull. Explain why the hull ignores interior points/order and why edges are geographical connections, not roads or railway tracks.
4. Open consecutive distances/bearings and the pairwise table. State that V1 uses a mean-Earth spherical approximation and ignores elevation.
5. Add a named coordinate; drop a single pin; edit/rename it. Demonstrate an invalid latitude and duplicate prevention.
6. Change marker/line style, labels and fill. Resize to a narrow viewport or collapse the panel; show the keyboard alternative to pin placement. Reload to restore the local workspace.
7. Explain country-only coarse boundary coverage and explicit state fallback. Only use a very occasional non-sensitive live Photon query if needed; the built-in example needs none. Pasted lists are manually reviewed, not automatic geocoding.

Use Clear/Reset only in the demo context; the in-app confirmation is intentional. If the service/network fails, switch to grid/custom coordinates and explain the real error instead of substituting fake results.

## Limits to state clearly

- Photon currently permits **very occasional searches** on its demo server; no availability guarantee. A recurring/public web demo needs an approved service/capacity decision before hosting. No paid or self-hosted geocoder was provisioned here.
- Public OSM tiles are for policy-compliant human viewing with attribution/referrer/cache headers. Automated tests use fixtures. Never automate tile scans or offline downloads.
- Large labeled workspaces can take seconds and labels overlap. All-pairs/pairwise cap at 50 points; intersection diagnostics cap at 300. Chromium viewport checks do not certify every browser or screen reader.
- Browser storage is local, unencrypted, origin-scoped and not backed up. Public deployment requires separately authorized hosting/security/provider review.

## Images

Root `screenshot/` was checked and is absent. No user-provided images were substituted or invented. README keeps generated local-grid captures under `docs/evidence/`, labeled as fixture/automated evidence. Missing genuine user captures: desktop overview on intended live basemap, search disambiguation, custom-point editing, ordered/closed/hull comparison, distance details, boundary fallback, mobile/keyboard workflow. Add only reviewed non-sensitive images with correct relative `screenshot/...` paths when available.
