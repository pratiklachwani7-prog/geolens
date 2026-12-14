# Observed test-first evidence

2026-12-14, initial implementation session. No claim that scaffolding, prose or CSS followed TDD.

| Slice                                                  | RED observed (exit 1)                                                        | GREEN observed (exit 0)                                                                                  |
| ------------------------------------------------------ | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Spherical distance                                     | `node --test tests/distance.spec.mjs`: explicit unimplemented distance error | Same command: London–Paris within 0.5 km of 343.56 km                                                    |
| Longitude frame / coordinate validation / compass sort | `node --test tests/geometry.spec.mjs`: required exports absent               | Same command: Fiji/Samoa 10° frame, bearing and validation assertions pass                               |
| Connection modes / hull / degeneracy                   | `node --test tests/connections.spec.mjs`: required geometry interface absent | Same command: open/closed edge counts, crossing fill suppression, collinear hull and pair safeguard pass |
| Workspace / storage / pasted input                     | `node --test tests/workspace.spec.mjs`: implementation module absent         | Same command: duplicate/reorder/remove/restore/corruption assertions pass                                |
| Photon adapter                                         | `node --test tests/search.spec.mjs`: implementation module absent            | Same command: normalize/cache/throttle/malformed config assertions pass                                  |

The first RED included an explicit unimplemented function; later initial-module REDs establish absent interfaces, not assertion-level mutation sensitivity. Additional regressions must fail for their specific behavioral reason. Native Node runner was used while npm registry installation progressed, avoiding a second install process. Native tests remain in the default verification command and run on supported Node versions with type stripping (CI uses Node 26).

Subsequent observed behavioral regressions:

- Immediate navigation: browser test added a single custom point and inspected localStorage immediately; expected one, got zero. Removing the delayed save made the minimized and full reload cases pass.
- Dateline identity: native test used longitude +180 and −180 with different IDs at the same latitude; duplicate detection returned false. Circular longitude comparison made it pass.
- Search-panel remount: browser test searched the same query before/after switching to Coordinates; expected one network call, got two. Moving the adapter/cache to the application lifetime made it pass.
- Axe reported footer contrast 4.45:1 against a required 4.5:1. Darkening the text resolved the observed violation without excluding the rule.
- A camera-restoration test initially read the prior camera before the focus effect committed. The test now waits for the requested literal camera (−17,179,zoom10) before reloading; this corrects an asynchronous test assumption rather than adding an arbitrary delay.

Performance: an observed development 1,000-marker run took ~4.6s to load and ~4.7s to switch to hull (including test/UI overhead). Marker/connection effects were separated and cards memoized; production runs recorded in browser-performance.json remain multi-second for very large labeled sets. No cross-environment speed guarantee is claimed.
