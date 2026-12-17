# V2 local workspaces, groups and safe file interchange

Status: implemented in modules and controls, owner study not completed. Parent integration and browser verification are separate evidence gates. Designed 2026-12-15; focused verification completed 2026-12-16. No extra package, backend, provider call or database was introduced.

## Versioned local collections and migration

A single JSON snapshot stores one current map; a named collection stores several independently identified snapshots. `frontend/src/features/workspaces/library.ts` defines a version1 `WorkspaceLibrary` with activeId and named entries. Each entry has current contents, one previous revision and timestamp; one deleted entry can be restored. IDs distinguish identity from names, so rename does not change references. Array operations remain immutable.

V1 `geolens.workspace.v1` and its version1 snapshot remain valid. New optional groups/exploration fields are validated in `frontend/src/domain/workspace.ts`; absence keeps old snapshots unchanged. The library uses a separate `geolens.library.v1` key. Before its first write, `persistLibrary` copies the exact current V1 raw string to `geolens.workspace.v1.backup` once. It validates before writing. Browser quota or denied-storage errors surface to the UI without committing new in-memory library state. A corrupt collection is read-only until explicit recovery; raw invalid data is backed up before replacing it.

Flow: WorkspacePanel Save → saveActive pure transition → snapshot through restoreWorkspace → persistLibrary adapter → state update. Open/Create first saves current work; Duplicate copies current data; Delete asks in-app confirmation and retains recovery; Restore previous swaps snapshots and keeps current work as the recoverable alternate. This is local durability, not cloud backup or multi-tab synchronization.

Prerequisites: objects/arrays, JSON, stable IDs and localStorage exceptions. Source/tests: `frontend/src/features/workspaces/library.ts`, `WorkspacePanel.tsx`, `frontend/tests/workspaces-v2.test.ts`. Complexity is linear in entries and serialized snapshot size; collection limit100 and JSON budget8million characters are explicit guards. Actual browser quota can be lower. Interview: why must validation and backup precede a migration write? Why doesn't a successful identity/name imply object identity? Exercise: save two camera states, switch workspaces, delete/recover one, then simulate quota denial and inspect unchanged data.

## Single-membership location groups

A group is `{id,name,color,visible}`; a Place optionally references one groupId. This is a deliberate simple single-membership model, not an implicit many-to-many join. Group removal unassigns members, preserving coordinates/order and unrelated points. `visiblePlaces` derives the display list from hidden group IDs; hiding does not mutate saved locations. `groupColor` returns a group color or the global marker color. Root map/list integration must use these helpers for actual visual behavior.

Source: `frontend/src/features/groups/groups.ts` and `GroupPanel.tsx`; types and restore whitelist in `frontend/src/domain/types.ts` / `workspace.ts`. Group controls create, rename, recolor, hide/show, select and assign the currently selected point. `frontend/tests/workspaces-v2-groups.test.ts` verifies removal, visibility, restore, and hostile metadata. Set membership makes visibility O(g+n), while simple group lookup per point is O(g); bounded group counts keep this practical.

Interview: how does deleting an organizational group differ from deleting its members? Why derive visibility instead of removing hidden points? Exercise: assign one point, hide its group, save/reload, remove the group and verify the point remains. Owner learning status must not be inferred from a passing test.

## JSON, CSV and GeoJSON imports

Serialization is converting typed state to transferable text; parsing alone does not validate meaning. `frontend/src/features/workspaces/interchange.ts` reconstructs known fields, validates legal coordinates and rejects malformed/oversized imports atomically. Workspace JSON uses `{format:'geolens-workspace',version:1,workspace}` and also accepts a plain valid version1 snapshot. It preserves groups, boundary styling and radius settings through the shared validator. Unknown schemas and invalid colors/IDs/camera are rejected.

CSV is not safely parsed by splitting every comma: quoted names may contain commas, escaped quotes or newlines. The small parseCsv state machine tracks quoted/unquoted/closed cells, then checks unique headers and row lengths. latitude/longitude are required; name is optional. GeoJSON uses `[longitude,latitude]` and imports FeatureCollections of Point features only. Non-Point shapes are rejected rather than incorrectly turning a polygon into a location. No imported names are geocoded.

Import limits:2million text characters, file UI2MB and5000 records. Every record validates before merge. `isDuplicate` removes repeated coordinate/ID locations inside an import and against the existing workspace; duplicate counts are shown. Imported point IDs are regenerated in a local namespace. Current implementation compares against accumulated points, so large unique batches have quadratic duplicate-check work; the explicit row budget prevents unbounded loads and future profiling can justify an index.

Source/tests: interchange.ts, `frontend/tests/import-export-v2.test.ts`; UI file input reads File.text, protects against workspace switching during asynchronous reads and cancels updates after unmount. Invalid files leave current work untouched. Imported descriptive strings remain text; no eval/HTML rendering or prototype property spread is used for accepted state.

Interview: JSON parse vs schema validation? Why does GeoJSON coordinate order differ from Leaflet lat/lon pairs? Why is partial import risky? Exercise: roundtrip a quoted multiline name, import duplicate points and a latitude91 error, then verify the rejected batch made no state change.

## Safe file export and browser limitations

User-triggered downloads create a Blob URL, attach/click/remove a temporary anchor and revoke the URL after the download starts. CSV text starting with formula-like characters receives a leading apostrophe, so a spreadsheet does not execute text as a formula. This intentionally transforms unsafe text and is disclosed in the panel. Numeric latitude/longitude remain numeric CSV cells. GeoJSON export uses Point features and safe descriptive properties; full JSON retains the complete validated workspace.

Map screenshot export is not implemented by these modules. Raster tile capture requires cross-origin canvas permission, provider rights and preserved attribution; source publication or a Blob API does not grant that permission. Do not bypass CORS or omit attribution to create an image.

Official study sources: [MDN localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage), [File.text via Blob](https://developer.mozilla.org/en-US/docs/Web/API/Blob/text), [URL.createObjectURL](https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static), [CSV RFC4180](https://www.rfc-editor.org/rfc/rfc4180), [GeoJSON RFC7946](https://www.rfc-editor.org/rfc/rfc7946). Existing native browser APIs were selected over new parsing/download dependencies because the bounded supported formats have small tested contracts.

## Actual verification and scope

Initial tests were run before the library/group/import interfaces existed and failed for missing modules; implementations then passed focused suites. This establishes absent-interface RED/GREEN, not mutation sensitivity for every branch. Focused cases verify collection switching/previous/deletion, raw backup/denied writes/corrupt reads, group semantics, optional exploration validation and interchange safety/roundtrips. Parent must still run integrated browser journeys after wiring the controls into the V2.1 shell. No independent reviewer or blanket TDD claim for markup.

Integrated journey specifications now live in `frontend/tests/e2e/workspaces-v2.spec.ts`. They cover real uploads/downloads, library recovery, group visibility/membership, reload, a delayed older file read and a throwing `localStorage` getter. These specifications have passed discovery/lint, but browser execution remains the coordinating agent's check. Each upload receives a request counter; only the latest selection may commit or report errors after an asynchronous read. `loadCollection` encloses the storage getter itself in `try/catch`, so blocked storage renders recovery guidance and keeps session export available. The name draft initializes from the active entry rather than the first stored entry.

- [ ] Explain collection identity, versioning, recovery and storage failure flow.
- [ ] Reproduce group hiding/removal without deleting points.
- [ ] Trace file read → parse → validate → deduplicate → merge → persist → render.
- [ ] Explain CSV quote states, spreadsheet safety and GeoJSON coordinate order.
- [ ] Reproduce exports/imports and explain actual format/performance limits without AI.
