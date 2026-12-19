# V2.3 manual acceptance record and owner guide

2026-12-19. Installed Windows Chrome/Edge automated static journeys passed. Real Android/iOS/iPad, macOS Safari, physical keyboards/touch, browser-toolbar zoom and physical PWA installation remain **PENDING**, not waived. Emulated WebKit is not Safari certification. No native toolbar zoom result was obtained before the Computer Use interruption.

## Safe local setup

Export a backup of any valuable existing workspace first. Prefer a new browser profile and synthetic places. Do not clear the owner's normal storage or replay destructive workflows. Run commands from `frontend/` using the project's RTK prefix:

```powershell
rtk proxy npm run build
rtk proxy node scripts/serve-static.mjs
```

Open `http://127.0.0.1:4176/`. Optional nested check requires `rtk proxy npx vite build --base=/GeoLens/ --outDir=.release-check/nested`, then `http://127.0.0.1:4176/GeoLens/`. This loopback-only harness simulates the header template; it is not a production server. Stop with Ctrl+C.

For a physical phone/tablet, the owner may use a trusted private Wi-Fi network: find the actual private interface IPv4 address with `ipconfig`, stop other preview processes and run the following with that address substituted:

```powershell
rtk proxy npm run preview -- --host <private-interface-IP> --port 4178 --strictPort
```

On the device open `http://<private-interface-IP>:4178/`. Bind only that private interface. Do not forward the port, use public Wi-Fi/tunnels, disable the firewall, or expose credentials/private workspace data. If blocked, record the limitation; any narrowly scoped temporary private-network firewall rule needs the owner/IT's separate decision. Stop the preview with Ctrl+C afterwards. Vite preview is only for this temporary check and does not apply the production `_headers` file.

LAN HTTP is generally not a secure context, unlike desktop loopback. PWA installation/service-worker and geolocation acceptance require a separately approved HTTPS environment on the physical device. Do not label those failed/unavailable LAN checks as product failures or successful installation. [Secure contexts reference](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts).

## Eight user journeys

Use the local grid and built-in/synthetic points where possible. Avoid unnecessary live search; Photon demo is for very occasional requests. A disconnected network can test local features but is not an implemented remote-disable mode.

1. Open Home/Explore/Edit/Library/Settings; use Back, rotate and resize. Check all controls, attribution, bottom sheets and focus remain usable.
2. Add five geographically separated built-in cities; select each in list/map, fit, reorder and try all five modes. Confirm straight-line distances never look like travel-time estimates.
3. Select Gujarat and another state/UT; change styles independently, hide/show, fit and reload. Read the generalized/de-facto disclaimer; do not infer official political conformity.
4. Add three synthetic shops with distinct valid coordinates; test invalid input and duplicate rejection, rename and focus. At 200% actual browser toolbar zoom, type in every destination without horizontal clipping. Restore zoom to 100% when finished.
5. Make a simple closed triangle, view area/perimeter, then reorder to a crossing outline and read its warning. Test radius and click measurement; confirm geography/routing limits remain visible.
6. Save a named collection, create/style/hide a group and reload. Confirm selection/order/settings survive, using only the disposable test profile.
7. Export the test collection, import into a separate disposable profile, compare point count/order; attempt an invalid small JSON/CSV fixture and confirm visible rejection without losing current work. Do not use private real locations in evidence.
8. On approved HTTPS, install the PWA using the browser's own menu, warm the shell, disconnect, reopen, then reconnect and inspect the passive update flow. Tiles/search/datasets/config/user data are not promised offline. Test real touch, virtual keyboard, orientation and standalone safe areas.

## Record before claiming acceptance

| Item | Required owner observation |
|---|---|
| Device | Model, OS version, browser/version, date, actual source revision and URL |
| Presentation | CSS width/height, orientation, toolbar zoom, text-size setting, input method |
| Each journey | Pass/fail/unavailable, exact failing step, expected/actual behavior |
| Evidence | Sanitized screenshot/recording; mark real device versus fixture; no credentials/private locations |
| PWA | HTTPS origin, install menu availability, standalone startup, warmed offline scope, update behavior |

Acceptance rows are intentionally blank until actually executed. Record reproducible failures as targeted engineering work; unavailable hardware remains pending. No blanket all-device, WCAG or security certification follows from these journeys.
