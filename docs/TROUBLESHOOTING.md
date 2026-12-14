# Troubleshooting

| Symptom                     | Check and recovery                                                                                                                                                |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Search unavailable          | Confirm internet/CORS, configured Photon origin and service policy; retry manually after the delay. No fabricated fallback results. Custom coordinates still work |
| Empty search                | Try a more specific city/state/country or alternate language spelling; coverage depends on OSM/Photon                                                             |
| Map tile failure            | Check network, OSM policy and config; retry the basemap or choose local grid. Never bypass provider blocks                                                        |
| Missing outline             | Country-code/type must match bundled Natural Earth; state/district coverage is unavailable; marker remains useful                                                 |
| Points lost after reload    | Private mode/site clearing/storage denied can prevent persistence. Read visible warning; keep the page open until done                                            |
| Corrupt workspace warning   | App safely recovers default state; reset local workspace if desired; do not paste sensitive localStorage in issues                                                |
| All-pairs unavailable       | More than 50 points exceeds the explicit edge budget; use path/hull or remove points                                                                              |
| Unexpected shape            | User ordering can cross; hull ignores order. Crossing/degenerate geometry suppresses fill. Global planar limitations apply                                        |
| Install/build fails         | Use supported Node, `npm ci`, read actual error; do not delete unrelated folders or globally replace Node                                                         |
| Browser tests cannot launch | `npx playwright install chromium`; one worker; defer only checks requiring missing RAM/browser and report accurately                                              |

Reproduce with synthetic coordinates and record the exact failing command, exit and browser version before changing code. Preserve the lockfile and existing work.
