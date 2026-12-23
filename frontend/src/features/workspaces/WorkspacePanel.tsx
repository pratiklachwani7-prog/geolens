import { useEffect, useRef, useState } from 'react';
import type { Workspace } from '../../domain/types';
import {
  createEntry,
  createLibrary,
  deleteEntry,
  duplicateEntry,
  openEntry,
  persistLibrary,
  readLibrary,
  recoverDeleted,
  recoverLibrary,
  renameEntry,
  restorePrevious,
  saveActive,
} from './library';
import type { WorkspaceLibrary } from './library';
import { exportCollection, importCollection } from './library';
import { SavedGroups } from '../groups/SavedGroups';
import {
  exportLocations,
  exportWorkspace,
  importLocations,
  importWorkspace,
  MAX_IMPORT_CHARACTERS,
  mergeLocations,
} from './interchange';

function download(text: string, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function loadCollection(workspace: Workspace) {
  try {
    return readLibrary(localStorage, workspace);
  } catch {
    return {
      library: createLibrary(workspace),
      warning:
        'Browser storage is unavailable. Keep this page open and export your workspace.',
      needsRecovery: true,
    };
  }
}
export function WorkspacePanel({
  workspace,
  onOpen,
  onChange,
}: {
  workspace: Workspace;
  onOpen: (workspace: Workspace) => void;
  onChange: (workspace: Workspace) => void;
}) {
  const [loaded] = useState(() => loadCollection(workspace)),
    [library, setLibrary] = useState(loaded.library),
    [chosen, setChosen] = useState(loaded.library.activeId),
    [name, setName] = useState(
      loaded.library.entries.find(
        (entry) => entry.id === loaded.library.activeId,
      )?.name ?? 'My workspace',
    ),
    [status, setStatus] = useState(loaded.warning),
    [needsRecovery, setNeedsRecovery] = useState(loaded.needsRecovery),
    [pendingDelete, setPendingDelete] = useState(false),
    [format, setFormat] = useState<
      'workspace' | 'csv' | 'geojson' | 'collection'
    >('workspace');
  const [pendingCollection, setPendingCollection] =
    useState<WorkspaceLibrary | null>(null);
  const current = useRef({ workspace, library }),
    mounted = useRef(true),
    importRequest = useRef(0);
  useEffect(() => {
    current.current = { workspace, library };
  }, [workspace, library]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  function apply(
    operation: (library: WorkspaceLibrary) => WorkspaceLibrary,
    open = false,
  ) {
    if (needsRecovery) {
      setStatus(
        'Recover the collection explicitly before changing saved workspaces.',
      );
      return;
    }
    try {
      const next = operation(library);
      persistLibrary(localStorage, next);
      setLibrary(next);
      setChosen(next.activeId);
      const active = next.entries.find((e) => e.id === next.activeId)!;
      setName(active.name);
      setStatus('Workspace collection saved on this device.');
      if (open) onOpen(active.workspace);
    } catch (error) {
      setStatus(
        error instanceof Error
          ? `Workspace collection could not be saved: ${error.message}`
          : 'Storage is unavailable. Keep this page open.',
      );
    }
  }
  function exportFile(kind: 'workspace' | 'csv' | 'geojson') {
    try {
      download(
        kind === 'workspace'
          ? exportWorkspace(workspace)
          : exportLocations(workspace.places, kind),
        `geolens-${kind === 'workspace' ? 'workspace.json' : `locations.${kind === 'geojson' ? 'geojson' : 'csv'}`}`,
        kind === 'csv' ? 'text/csv;charset=utf-8' : 'application/json',
      );
      setStatus(
        'Export prepared. Store it securely; it contains your local coordinates.',
      );
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Export failed.');
    }
  }
  async function importFile(file: File | undefined) {
    if (!file) return;
    const request = ++importRequest.current;
    try {
      const targetId = library.activeId;
      if (file.size > MAX_IMPORT_CHARACTERS)
        throw new Error('File exceeds the 2 MB import budget.');
      const text = await file.text();
      if (!mounted.current || request !== importRequest.current) return;
      const latest = current.current;
      if (latest.library.activeId !== targetId)
        throw new Error(
          'Workspace changed while reading the file. Import cancelled; current work is unchanged.',
        );
      if (format === 'collection') {
        if (needsRecovery)
          throw new Error(
            'Recover the current collection before replacing it.',
          );
        setPendingCollection(importCollection(text));
        setStatus(
          'Collection validated. Confirm replacement below; current data is unchanged.',
        );
        return;
      }
      let next: Workspace,
        duplicates = 0;
      if (format === 'workspace') next = importWorkspace(text);
      else {
        const parsed = importLocations(text, format),
          merged = mergeLocations(latest.workspace, parsed.places);
        next = merged.workspace;
        duplicates = parsed.duplicates + merged.duplicates;
      }
      if (needsRecovery)
        throw new Error(
          'Recover the saved collection before importing a replacement. Export remains available.',
        );
      const saved = saveActive(
        saveActive(latest.library, latest.workspace),
        next,
      );
      persistLibrary(localStorage, saved);
      setLibrary(saved);
      onChange(next);
      setStatus(
        `Import complete. ${duplicates} duplicate location records skipped. Previous working state remains recoverable.`,
      );
    } catch (error) {
      if (!mounted.current || request !== importRequest.current) return;
      setStatus(
        error instanceof Error
          ? error.message
          : 'Import failed; workspace unchanged.',
      );
    }
  }
  return (
    <details className="appearance workspace-library" open>
      <summary>Saved workspaces & files</summary>
      <div className="appearance-body">
        <section
          className="library-current"
          aria-label="Current workspace save"
        >
          <h2>Current map</h2>
          <p>
            <strong>
              {library.entries.find((entry) => entry.id === library.activeId)
                ?.name ?? 'Current workspace'}
            </strong>
            <br />
            {workspace.places.length} places · {workspace.groups?.length ?? 0}{' '}
            groups · {workspace.railwayLayers?.length ?? 0} trains
          </p>
          <button
            className="primary wide"
            onClick={() => apply((lib) => saveActive(lib, workspace))}
          >
            Save current workspace
          </button>
        </section>
        <h2>Named workspaces</h2>
        <p className="hint">
          Named workspaces stay on this device. Save records a previous
          revision; switching also saves current work. No cloud account or
          backup service.
        </p>
        {needsRecovery && (
          <button
            className="secondary wide"
            onClick={() => {
              try {
                const recovered = recoverLibrary(localStorage, workspace);
                setLibrary(recovered);
                setChosen(recovered.activeId);
                setName(recovered.entries[0].name);
                setNeedsRecovery(false);
                setStatus(
                  'Collection recovered from current workspace. Previous raw collection was preserved separately.',
                );
              } catch {
                setStatus(
                  'Recovery could not be stored. Existing data remains unchanged; export your current workspace.',
                );
              }
            }}
          >
            Recover collection from current workspace
          </button>
        )}
        <label>
          Saved workspace
          <select
            aria-label="Saved workspace"
            value={chosen}
            onChange={(e) => {
              setChosen(e.target.value);
              setName(
                library.entries.find((item) => item.id === e.target.value)
                  ?.name ?? '',
              );
            }}
          >
            {library.entries.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.name}
                {entry.id === library.activeId ? ' (active)' : ''}
              </option>
            ))}
          </select>
        </label>
        <label>
          Workspace name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
          />
        </label>
        <div className="map-actions">
          <button
            className="secondary"
            onClick={() =>
              apply((lib) => openEntry(lib, workspace, chosen), true)
            }
          >
            Open workspace
          </button>
        </div>
        <div className="map-actions">
          <button
            className="secondary"
            onClick={() =>
              apply((lib) => createEntry(lib, workspace, name), true)
            }
          >
            Create workspace
          </button>
          <button
            className="secondary"
            onClick={() => apply((lib) => renameEntry(lib, chosen, name))}
          >
            Rename workspace
          </button>
          <button
            className="secondary"
            onClick={() => apply((lib) => duplicateEntry(lib, workspace), true)}
          >
            Duplicate workspace
          </button>
        </div>
        <button className="text-button" onClick={() => setPendingDelete(true)}>
          Delete selected workspace
        </button>
        {pendingDelete && (
          <div
            className="notice"
            role="group"
            aria-label="Confirm workspace deletion"
          >
            <p>
              Delete this saved entry? Its latest saved state stays recoverable
              until another deletion.
            </p>
            <button
              className="secondary"
              onClick={() => setPendingDelete(false)}
            >
              Keep saved workspace
            </button>
            <button
              className="secondary"
              onClick={() => {
                apply(
                  (lib) => deleteEntry(saveActive(lib, workspace), chosen),
                  true,
                );
                setPendingDelete(false);
              }}
            >
              Confirm workspace deletion
            </button>
          </div>
        )}
        <div className="map-actions">
          <button
            className="secondary"
            disabled={
              !library.entries.find((e) => e.id === library.activeId)?.previous
            }
            onClick={() =>
              apply((lib) => restorePrevious(lib, workspace), true)
            }
          >
            Restore previous save
          </button>
          <button
            className="secondary"
            disabled={!library.deleted}
            onClick={() =>
              apply((lib) => recoverDeleted(saveActive(lib, workspace)), true)
            }
          >
            Recover deleted workspace
          </button>
        </div>
        <SavedGroups workspace={workspace} library={library} onApply={apply} />
        <hr />
        <h2>Files and backups</h2>
        <p className="hint">
          Export a portable copy. Import format states whether it merges places
          or replaces a workspace or collection.
        </p>
        <label>
          Import file format
          <select
            aria-label="Import file format"
            value={format}
            onChange={(e) => setFormat(e.target.value as typeof format)}
          >
            <option value="workspace">
              GeoLens workspace JSON (replace current)
            </option>
            <option value="csv">CSV locations (merge)</option>
            <option value="geojson">GeoJSON Points (merge)</option>
            <option value="collection">
              GeoLens complete collection JSON (replace collection)
            </option>
          </select>
        </label>
        <button
          className="secondary"
          onClick={() => {
            try {
              download(
                exportCollection(saveActive(library, workspace)),
                'geolens-collection.json',
                'application/json',
              );
              setStatus('Complete collection export prepared.');
            } catch (error) {
              setStatus(
                error instanceof Error
                  ? error.message
                  : 'Collection export failed.',
              );
            }
          }}
        >
          Export complete collection
        </button>
        {pendingCollection && (
          <div role="group" aria-label="Confirm collection replacement">
            <p>
              Replace the complete local collection from this file? Current
              collection is backed up first.
            </p>
            <button
              className="secondary"
              onClick={() => setPendingCollection(null)}
            >
              Keep current collection
            </button>
            <button
              className="secondary"
              onClick={() => {
                try {
                  const previous = exportCollection(
                    saveActive(library, workspace),
                  );
                  localStorage.setItem(
                    'geolens.library.v1.previous-import',
                    previous,
                  );
                  persistLibrary(localStorage, pendingCollection);
                  setLibrary(pendingCollection);
                  setChosen(pendingCollection.activeId);
                  setPendingCollection(null);
                  onOpen(
                    pendingCollection.entries.find(
                      (e) => e.id === pendingCollection.activeId,
                    )!.workspace,
                  );
                } catch (error) {
                  setStatus(
                    error instanceof Error
                      ? error.message
                      : 'Collection replacement failed.',
                  );
                }
              }}
            >
              Confirm collection replacement
            </button>
          </div>
        )}
        <button
          className="text-button"
          onClick={() => {
            try {
              const raw = localStorage.getItem(
                'geolens.library.v1.previous-import',
              );
              if (!raw)
                throw new Error(
                  'No previous imported collection backup exists.',
                );
              setPendingCollection(importCollection(raw));
              setStatus(
                'Previous collection ready for explicit restore confirmation.',
              );
            } catch (error) {
              setStatus(
                error instanceof Error ? error.message : 'Restore failed.',
              );
            }
          }}
        >
          Restore previous collection import
        </button>
        <label>
          Import workspace or locations
          <input
            type="file"
            accept=".json,.csv,.geojson,application/json,text/csv"
            onChange={(e) => {
              void importFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </label>
        <p className="hint">
          Imports: at most 2 MB / 5,000 points. CSV headers latitude/longitude;
          name optional. GeoJSON accepts Point features only. JSON restores
          groups/styles. Coordinates are not sent to a geocoder.
        </p>
        <div className="map-actions">
          <button className="secondary" onClick={() => exportFile('workspace')}>
            Export workspace JSON
          </button>
          <button className="secondary" onClick={() => exportFile('csv')}>
            Export locations CSV
          </button>
          <button className="secondary" onClick={() => exportFile('geojson')}>
            Export locations GeoJSON
          </button>
        </div>
        <p className="hint">
          CSV text starting like a spreadsheet formula receives a protective
          apostrophe. Map screenshot export is not available: raster capture
          depends on provider/CORS/attribution rights.
        </p>
        {status && (
          <p className="search-status" role="status">
            {status}
          </p>
        )}
      </div>
    </details>
  );
}
