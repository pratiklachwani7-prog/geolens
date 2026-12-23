# GeoLens V2.4 owner UAT and physical-device guide

Current redesign navigation and owner review are in [REDESIGN_OWNER_ACCEPTANCE.md](REDESIGN_OWNER_ACCEPTANCE.md). It supersedes historical Home/Maps/New pin and Layers-as-settings instructions below. Keep the existing source, host, physical-device and owner gates; current automation is recorded in [readiness](../REDESIGN_READINESS.md).

This extends the existing V2.3 guide in place. The [UAT tracker](../UAT_ACCEPTANCE.md) is authoritative for owner acceptance; [MILESTONES](../MILESTONES.md) remains the separate implementation ledger. Automated tests passed within their scope; **no owner visual or physical-device acceptance has been granted**. Do not redesign before receiving feedback. No native desktop/screen/mouse/keyboard automation is permitted in this cycle.

## 1. Start on the Windows desktop

Open PowerShell and run these commands. Keep that terminal open while testing:

```powershell
Set-Location -LiteralPath 'C:\Users\FIRST\OneDrive\Desktop\Pratik\Vit\Codes\Web Development\Projects\Project 9 GeoLens\frontend'
rtk proxy npm run dev -- --port 5173 --strictPort
```

Open **http://127.0.0.1:5173/#home** in Chrome, then independently in Edge. Node26+ and the existing frontend dependencies are required. If dependencies are absent, run `rtk proxy npm ci` once in frontend, then start again. If the port is occupied, use an already known GeoLens server or stop your own previous server with Ctrl+C; do not kill unrelated processes. Strict port prevents a silent URL change. Stop your UAT server with Ctrl+C afterwards.

Export any valuable existing workspace before testing. Use a separate disposable browser profile with synthetic places; private/incognito sessions may discard storage and are unsuitable for testing restoration after browser closure. Stay on the same browser/profile/host/port for a restoration test: different origins have separate saved data. Do not clear ordinary browser data or use private addresses in evidence.

For the previously built production artifact, optionally use `rtk proxy node scripts/serve-static.mjs` from frontend and open **http://127.0.0.1:4176/#home**. The existing `dist/` must be present; no rebuild is needed for this documentation-only cycle. This static harness simulates production headers locally and is not a deployed backend. Do not compare saved collections across5173and4176 without exporting/importing.

The development server intentionally does not register a service worker (`frontend/src/pwa.ts`). PWA/offline acceptance must use a production build in a supported secure context, not development mode. Physical-device PWA/secure-context checks remain pending until an approved HTTPS environment exists; this guide does not authorize public hosting.

## 2. Connect a real phone/tablet temporarily

Put the PC and device on the same trusted private Wi-Fi. On the PC run `rtk proxy ipconfig`; find the **active Wi-Fi adapter's IPv4 address**, not loopback, a VPN or virtual-machine adapter. Keep that address private; do not commit it to public evidence. Typical private ranges begin10.,192.168., or172.16–31.

From frontend, the following prompts for that address and starts a separate development server bound only to it:

```powershell
$uatHostIp = Read-Host 'Enter the active private Wi-Fi IPv4 address shown by ipconfig'
rtk proxy npm run dev -- --host $uatHostIp --port 5174 --strictPort
```

On the phone/tablet type **http://YOUR_PC_PRIVATE_IPV4:5174/#home**, replacing `YOUR_PC_PRIVATE_IPV4` with that exact address. `localhost` on a phone refers to the phone, not the PC. Keep the PC awake. This LAN origin also has separate storage from the desktop loopback origin.

Do not use0.0.0.0, port forwarding, public Wi-Fi, tunnels, firewall disabling or permanent network changes. If connection is blocked, record **environment unavailable** and the visible error; any temporary narrowly scoped private-network firewall exception needs the owner/IT's separate decision. Stop the server with Ctrl+C after testing; no network/firewall settings were changed by the agent.

LAN HTTP is generally not a secure context, whereas loopback can be. Do not expect physical-device PWA installation, service workers or geolocation to work on this HTTP URL. Mark those checks **pending HTTPS**, not passed. [MDN secure contexts](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts). Do not bypass certificate warnings or enable browser security overrides.

## 3. What good should look like on every screen

Use the **actual navigation labels** Home, Maps, New pin, Layers and Saved. Start at100%zoom. In Layers set **App theme** to light, inspect every screen, then set dark and repeat. Navy/blue/periwinkle with coral selection accents should remain coherent; headings and body text should be readable with consistent alignment and spacing. Judge whether you personally approve this identity; automated evidence cannot make that decision.

On each screen inspect heading/button alignment, font sizes, color/contrast, clear primary action, selected navigation and understandable labels. The map should remain easy to reach and dominant on Maps; on narrow screens a temporarily expanded form/sheet may cover more of it. Controls/attribution must remain reachable. Look for horizontal page scrolling, overlapping buttons, clipped text, unexplained blank space, glare in dark theme or hard-to-find actions. Use Tab/Shift+Tab and Enter on desktop: focus must be visible and the order useful. A change of appearance that you prefer is valid feedback even when the app functions.

| Tracker ID / screen | What to do and inspect | Expected result / useful state to capture |
|---|---|---|
| VIS-HOME / Home | Inspect first-load empty state, quick actions, heading and map balance. Choose **Try five Indian cities** | Five illustrative cities appear; navigation/primary action is clear; empty state did not imply saved maps or accounts exist |
| VIS-MAP / Maps | Click **Fit places**, select a city in the list/map, reorder with arrows, try all five visualization buttons. Collapse/expand the panel or phone details sheet | Selection agrees between list/map, fitting leaves controls visible; path/closed shape/hull differ clearly; geography stays prominent and is never described as a road/rail route |
| VIS-NEW / New pin | Choose **Coordinates**; add a point using the values below, then edit it via its list-row pencil button. Try latitude91 | Labels/help remain readable; decimal fields and Add/Save buttons are reachable; valid add/edit changes the map/list; invalid latitude shows a nearby error without adding a point |
| VIS-LAYERS / Layers | Open Map appearance, choose **Local grid**, change App theme/units; open Indian states & union territories, select Gujarat and a second state/UT, fit/hide/show/style | Controls are grouped understandably, selected layers/styles act independently, text and active colors remain clear in both themes; data caveat remains visible |
| VIS-SAVED / Saved | Save/rename a test map, inspect list/actions and file controls; reload and reopen it | Current workspace and explicitly saved entry are understandable; names/count/order restore; empty/recovery/error notices are readable, not lost below controls |

## 4. Functional journeys with expected results

Use the local grid and built-in examples for most testing. Initial startup may request default public tiles before you select grid. Search only submits deliberately to Photon; its demo permits very occasional queries. Do not run repeated search/load tests. Grid selection or invalid config is not a verified switch disabling every remote request.

| ID | Steps | Expected result |
|---|---|---|
| FLOW-01 navigation | Visit all five destinations, use browser Back/Forward and return to Maps | Destination/selected nav agree; points remain; no duplicate maps or unexplained reset |
| FLOW-02 cities | Use the five-city example, focus two cities, reorder, compare path/hull/all-pairs | List/map selection follows; order affects path; numbers use geographical straight-line units, not travel times |
| FLOW-03 states | In Layers select Gujarat and a second region/UT, fit and give them different styles; hide one and reload | Independent choices/styles persist and fit is useful; no official conformity claim follows from an outline |
| FLOW-04 shops/edit | In a new disposable profile add Shop A23.0225/72.5715, Shop B23.0230/72.5720, Shop C23.0235/72.5715 via Coordinates. Edit Shop A's name; try duplicate coordinates and latitude91 | Three valid distinct places, successful rename, duplicate/invalid rejection without losing the valid places; decimal input practical with the virtual keyboard |
| FLOW-05 geometry | With only those three shops choose Closed shape, open Spatial tools, inspect area/perimeter and a1kmradius; try click measurement | Nonzero triangle area/perimeter, leg/measurement distances in selected units and radius shown; values are approximate geography, not surveying/routing. Crossing-shape warnings may be inspected separately using an intentionally crossing four-point order |
| FLOW-06 saved maps | In Saved enter a test name, Rename workspace, Save current workspace. Create another named workspace, select the first and Open workspace; reload | First entry reopens with its saved places/order/settings; no unexpected loss. Avoid Delete/Reset on valuable data |
| FLOW-07 files/errors | Export workspace JSON, then import it in a separate disposable profile using GeoLens workspace JSON format. Also export CSV/GeoJSON. Try a tiny `.json` file containing only `{}` | JSON restores the test workspace; point exports download; invalid JSON is rejected visibly without changing current work. CSV/GeoJSON represent points, not full styles/groups |
| FLOW-08 phone usability | On a physical device repeat navigation, point entry, save/reload and import/export; expand/minimize the details sheet with both handle and buttons | Touch targets usable, sheet stops sensible, map can be reached, keyboard does not permanently hide the submit button; browser Files/Downloads handoff is understandable |

For loading/error states: a first load can be brief; do not invent a slow state if none is visible. After the page loads, temporarily disconnect Wi-Fi only on your test device to inspect tile/search failure using at most one explicit search, then reconnect. Expected: understandable error/recovery, with local points/settings preserved and no fabricated result. On an uncached development-page reload while offline, server unavailability is expected; it is not an offline-shell test. Built-in missing/empty search responses depend on the provider; if not observed, record **not observed**, not passed. Invalid coordinate/file errors above are deterministic alternatives.

## 5. Actual browser, zoom, large text and touch

| Platform | Owner steps | Expected / record |
|---|---|---|
| Windows Chrome | Browser three-dot menu → Zoom; inspect all five screens at100%,125%,150%,200%. At200%type a coordinate and open/close sheets/panels. Use Ctrl+0 afterwards | Content reflows, nav/actions remain reachable, no clipped text/page overflow. Record menu's actual percentage; narrowing a test viewport alone is not toolbar zoom |
| Windows Edge | Settings and more (…) → Zoom; repeat the Chrome sequence independently, then restore100% | Same acceptance criteria; record Edge version and independent result |
| Windows laptop | Resize the actual window wide/narrow/short, test trackpad/map controls and keyboard focus | Map resizes without blank strips or lost selection; panels scroll independently where needed |
| Android Chrome phone/tablet | Open the LAN URL in Chrome; portrait/landscape; tap and pan/pinch the map, scroll a form, drag/use sheet buttons, type decimals, dismiss keyboard, export/import via Files | Map gestures and page/form scrolling distinguishable, bottom nav reachable, keyboard leaves fields/actions recoverable; restoration works in the same normal profile |
| iPhone Safari | Open the LAN URL in Safari; repeat Android actions. Scroll until browser bars expand/collapse, rotate, open keyboard, check bottom safe area | Controls avoid home indicator/browser bars, sheet/form scroll works, no permanent gap/clipping. Record any map pinch versus page-zoom confusion |
| iPad Safari | Repeat in portrait/landscape and, if available, split view and hardware keyboard | Navigation/map adapt, focus visible, fields and downloads usable. Record actual multitasking width rather than claiming a generic tablet pass |
| macOS Safari if available | Inspect all five screens, resize and use Safari's page zoom controls; repeat save/files/navigation | Record actual Safari/macOS version; Windows WebKit automation is not this check |

Also raise your device/browser text-size setting one step and repeat New pin, Layers and Saved; restore your original setting afterwards. Record its exact value if displayed. On a touch device distinguish **map pinch zoom** from **page/text magnification** and test both where supported. Do not change browser security settings or disable zoom. Unavailable hardware remains pending; tell us which devices you actually have.

[Chrome zoom instructions](https://support.google.com/chrome/answer/96810), [Edge accessibility/zoom instructions](https://support.microsoft.com/en-gb/accessibility/edge/accessibility-features-in-microsoft-edge). Browser toolbar zoom, OS text size and CSS-emulated large text are separate observations.

For physical PWA installation/standalone safe areas, pause until a separately approved production HTTPS origin is available. Then record install-menu availability, standalone opening, warmed-shell offline startup, two-tab/passive update and data preservation. No tile/search/dataset/config/user cache or full offline map is promised. Do not treat this pending gate as resolved by local documentation.

## 6. Screenshots and feedback to return

First desktop batch: one screenshot of each of the **five screens at100%light**, **Maps in dark**, and **New pin at200%with fields visible**. If you have a phone/tablet, add **Maps portrait and landscape**, **New pin with keyboard open**, and **Saved in dark**. Include every visible defect; avoid taking dozens of identical images. Inspect both themes on every screen even when no extra capture is needed. Keep attribution visible when a map is shown.

Use your device's normal screenshot tool manually. Share screenshots in this conversation or place them under root `screenshot/` with the feedback. Name examples: `uat-chrome-desktop-map-dark-100.png`, `uat-android-new-portrait-keyboard.png`. State which are real devices; browser emulation and generated fixture captures must be labeled separately. Include enough context to see the issue, but crop/redact private places, unrelated tabs, notifications, account details and private LAN IPs. Never provide tokens/passwords. No physical-device images have been invented or captured by the agent.

Return one record per problem, plus explicit screen approvals where appropriate:

```text
Source revision: output of git log -1 --format=%H
Tracker ID: VIS-NEW / FLOW-04 / DEVICE-ANDROID-PHONE (as applicable)
Device / OS / browser version:
Environment: desktop dev5173 / LAN dev5174 / production4176 / approved HTTPS
Theme / orientation / toolbar zoom / text size / input method:
Result: approve / changes requested / functional failure / unavailable / not observed
Steps: 1. ... 2. ...
Expected:
Actual:
Frequency: always / sometimes (how many attempts)
Screenshot filename(s):
Impact: data loss / blocks task / confusing or clipped / visual preference
Preferred adjustment (optional):
```

Also state **which devices are available** and whether you approve the overall palette, typography and five-screen organization. A general “looks good” is recorded only for the scope you explicitly reviewed; it does not accept untested devices, PWA or release gates. Feedback is triaged into visual/functional/environment issues, reproduced, then addressed with a targeted plan and affected regression checks. Materially changed screens return to owner review. **Stop here for owner feedback; do not mark acceptance complete on the owner's behalf.**
