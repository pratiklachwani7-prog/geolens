# V2 local workspaces, groups and interchange

Internally reviewed 2026-12-15; implementation is authorized by V2 workstream4. Runtime remains browser-only. Preserve V1 `geolens.workspace.v1`, version1 snapshots and the original data before introducing a collection. No remote account/database/provider requests.

## Interfaces and invariants

- `Workspace` gains optional groups and optional single `Place.groupId`; missing fields mean the unchanged V1 workspace. Stable group IDs, bounded names and HEX colors; removing a group unassigns its points and never deletes them. Visibility derives a map-visible list while the full workspace remains intact. One group per point is the simplest consistent model; groups are optional, so ungrouped points remain visible.
- A separate `geolens.library.v1` stores a versioned collection with active ID, named entries, current snapshot, one previous revision per entry and one recoverable deleted entry. All snapshots pass the existing runtime validator plus additive group checks. `geolens.workspace.v1.backup` is written once before the first collection write, preserving the exact original V1 string. Failed writes leave current in-memory state and prior library intact; surface a warning.
- Collection operations are pure functions; injected browser Storage is the only persistence adapter. Explicit Save captures current state, Open/Create first preserve the current active workspace, Duplicate copies current contents with a new identity, Delete requires confirmation and keeps recovery. No forced migration or overwrite on corrupt collection; recovery must be explicit and preserve the invalid raw string separately.
- `WorkspacePanel({workspace,onOpen,onChange})` provides actual named workspace/import/export controls; root owns App/map integration. `GroupPanel({workspace,onChange,onSelectGroup})` provides group controls and point assignment; root uses `visiblePlaces` for map/analysis and retains hidden data.

## Import/export

JSON workspace files are versioned snapshots, validated by `restoreWorkspace`; do not accept executable configuration or arbitrary object spread. CSV header fields: name,latitude,longitude plus optional kind/admin/countryCode; use an RFC4180-style state machine for quotes/commas/newlines, reject malformed quotes/duplicate headers, and output safe text. GeoJSON imports accept Point features only and bounded safe descriptive properties; no arbitrary geometries are silently presented as locations. Export workspace JSON, location CSV and GeoJSON Point collections. No geocoding of imported names.

Bound file text to2million characters, rows/features to5000, names/fields to domain limits and coordinates to legal ranges. Reject invalid records rather than partly committing them; deduplicate inside a valid import and against the existing workspace with a reported count. CSV export prefixes formula-like user text so spreadsheet tools do not interpret it as a formula; this is a deliberate safety transformation documented in the UI/handbook. Imported IDs are regenerated into a local namespace; current workspace JSON maintains its validated IDs/order/groups.

## Failure and acceptance

Meaningful RED/GREEN at approved pure library/group/import interfaces, plus focused browser journeys after root integration. Verify V1 restoration/backup, named create/save/open/rename/duplicate/delete/undo/previous recovery, invalid/corrupt/denied storage, group removal/visibility, malicious/excess/invalid coordinate imports, CSV quoting/formula export and roundtrips. No blanket TDD claim for markup. Existing8domain/integration and15browser regressions must remain intact. Browser file downloads are user-triggered and revoke Blob URLs; imported strings render as text.

No map screenshot export is implemented here: raster tile capture depends on cross-origin image/canvas rights and attribution; document that independent limitation rather than bypass CORS. Root may approve a local-vector-only export later as a distinct implementation.
