# GL-LEARN-042 — Static chunks, cache limits and verification

Used, not owner-studied. The functional extension pushed the original single entry to514.70KB. GeoLens's shell worker allows at most512KiB per cached response and80entries. Decimal KB and binary KiB differ; that build was near the limit even before future additions. Raising the warning/cache ceiling would not resolve the constrained-browser concern.

`frontend/vite.config.ts` uses the installed Vite8/Rolldown `output.codeSplitting.groups` to separate Leaflet and React/react-dom/scheduler. `strictExecutionOrder` preserves dependency side-effect execution. `App` lazily imports RailwayPanel; `features/groups/comparison.ts` lazily imports polygon-clipping. No duplicate Leaflet stylesheet import is needed in MapView because styles.css imports it once. These changes retain the worker's existing cache bounds and dataset exclusions.

The build emits separate map vendor, React vendor, app, runtime, railway and clipping modules. Each JSasset is below220KB in the verified build. This is a per-asset/cache improvement; total initial JS is not claimed to have decreased. More chunks add requests and require the static host to serve correct paths/content types/cache headers. Browser module caching avoids downloading unchanged stable assets on later visits; actual network behavior depends on the host.

Discovery: Vite's build warning, installed Rolldown type definitions and [official codeSplitting reference](https://rolldown.rs/reference/OutputOptions.codeSplitting). No extra package/global install. Build graphs are dependency relationships, not user workspaces; chunking does not migrate user data.

Verification: `npm run build` typechecks and builds root output; `npx vite build --base=/GeoLens/ --outDir=.release-check/nested` exercises nonroot URLs. `tests/release/static-build.spec.ts` validates host headers/cache/paths and shell; `multilayer-static.spec.ts` restores group/railway references and local dataset under both prefixes. `pwa-lifecycle.spec.ts` retains real Chromium warm offline and passive two-tab update checks. Worker unit cases test bounded response caching and exclusions. Firefox/WebKit worker lifecycle remains explicitly skipped by the pre-existing engine policy; ordinary application workflows are tested there.

Runtime module evaluation is linear in the executed module graph/code, with engine-specific parsing/JIT cost; chunk sizes alone do not prove load speed. The added build configuration has no per-map O(P²) operation. Representative restore/edit timings are measured separately, including automation and paint, in [readiness](../MULTILAYER_READINESS.md). No invented physical-device or field metric.

Interview prompts: Why is a smaller largest chunk different from less total JS? Why preserve side-effect order? Why must a nested-base build be tested separately? Why can an offline shell load while a dataset is unavailable?

- [ ] Read emitted module dependencies and compare raw/gzip sizes without double-counting shared vendors.
- [ ] Confirm each precached response stays within the unchanged worker bound.
- [ ] Reproduce root/nested static loading and explain no-cache JSON versus immutable hashed JS.
