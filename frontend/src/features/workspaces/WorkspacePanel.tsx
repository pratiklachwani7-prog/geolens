import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { Ref } from 'react';
import type { Workspace } from '../../domain/types';
import {
  createEntry,
  createLibrary,
  deleteEntry,
  duplicateEntry,
  openEntry,
  persistLibrary,
  LIBRARY_KEY,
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
        'Browser storage is unavailable. Keep this page open and export your map.',
      needsRecovery: true,
    };
  }
}
export type LibraryControl = {
  save: () => void;
  /** Saves the current map, then opens this one as a new entry. */
  openShared: (name: string, shared: Workspace) => boolean;
};
export function WorkspacePanel({
  workspace,
  onOpen,
  onChange,
  saveControl,
  onNotice,
  onName,
  active = true,
}: {
  workspace: Workspace;
  onOpen: (workspace: Workspace) => void;
  onChange: (workspace: Workspace) => void;
  saveControl?: Ref<LibraryControl>;
  onNotice?: (message: string, kind?: 'routine' | 'warning') => void;
  onName?: (name: string) => void;
  active?: boolean;
}) {
  const [loaded] = useState(() => loadCollection(workspace)),
    [library, setLibrary] = useState(loaded.library),
    [chosen, setChosen] = useState(loaded.library.activeId),
    [name, setName] = useState(
      loaded.library.entries.find(
        (entry) => entry.id === loaded.library.activeId,
      )?.name ?? 'My map',
    ),
    [status, setStatus] = useState(loaded.warning),
    [needsRecovery, setNeedsRecovery] = useState(loaded.needsRecovery),
    [pendingDelete, setPendingDelete] = useState(false),
    [format, setFormat] = useState<
      'workspace' | 'csv' | 'geojson' | 'collection'
    >('workspace');
  const [pendingCollection, setPendingCollection] =
    useState<WorkspaceLibrary | null>(null);
  const [intent, setIntent] = useState<'maps' | 'groups' | 'files'>('maps');
  const current = useRef({ workspace, library }),
    mounted = useRef(true),
    importRequest = useRef(0);
  const openName = library.entries.find(
    (entry) => entry.id === library.activeId,
  )?.name;
  useEffect(() => {
    if (openName) onName?.(openName);
  }, [openName, onName]);
  useEffect(() => {
    current.current = { workspace, library };
  }, [workspace, library]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    // Another tab may have saved or deleted maps; saving this tab's older copy
    // would undo that.
    const refresh = () => {
      try {
        const latest = readLibrary(localStorage, current.current.workspace);
        if (
          latest.needsRecovery ||
          localStorage.getItem(LIBRARY_KEY) === null ||
          JSON.stringify(latest.library) ===
            JSON.stringify(current.current.library)
        )
          return;
        setLibrary(latest.library);
        setChosen(latest.library.activeId);
        setName(
          latest.library.entries.find((e) => e.id === latest.library.activeId)!
            .name,
        );
      } catch {
        /* Storage is unavailable; keep this tab's copy. */
      }
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === LIBRARY_KEY) refresh();
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', refresh);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pageshow', refresh);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);
  useEffect(() => {
    if (!active) importRequest.current++;
  }, [active]);
  function apply(
    operation: (library: WorkspaceLibrary) => WorkspaceLibrary,
    open = false,
    notify = false,
  ) {
    if (needsRecovery) {
      setStatus('Rebuild your saved maps before changing them.');
      if (notify)
        onNotice?.(
          'Recover the collection explicitly in Maps before saving. Current work is unchanged.',
          'warning',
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
      setStatus('Maps saved on this device.');
      if (notify) onNotice?.('Map saved on this device.');
      if (open) onOpen(active.workspace);
      return true;
    } catch (error) {
      setStatus(
        error instanceof Error
          ? `Workspace collection could not be saved: ${error.message}`
          : 'Storage is unavailable. Keep this page open.',
      );
      if (notify)
        onNotice?.(
          'Map could not be saved. Keep this page open and export from Maps → Files.',
          'warning',
        );
    }
  }
  useImperativeHandle(saveControl, () => ({
    save: () => void apply((lib) => saveActive(lib, workspace), false, true),
    openShared: (name, shared) =>
      !!apply((lib) => {
        const next = createEntry(lib, workspace, name);
        return {
          ...next,
          entries: next.entries.map((entry) =>
            entry.id === next.activeId
              ? { ...entry, workspace: shared }
              : entry,
          ),
        };
      }, true),
  }));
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
          'The map changed while the file was being read. Import cancelled; your map is unchanged.',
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
          : 'Import failed; your map is unchanged.',
      );
    }
  }
  return (
    <section className="workspace-library">
      <div className="appearance-body">
        <div className="entry-tabs" role="group" aria-label="Library section">
          {(['maps', 'groups', 'files'] as const).map((tab) => (
            <button
              key={tab}
              aria-pressed={intent === tab}
              onClick={() => setIntent(tab)}
            >
              {tab === 'maps' ? 'Maps' : tab === 'groups' ? 'Groups' : 'Files'}
            </button>
          ))}
        </div>
        <div hidden={intent !== 'maps'}>
          <section className="library-current" aria-label="Current map save">
            <h2>Current map</h2>
            <p>
              <strong>{openName ?? 'Current map'}</strong>
              <br />
              {workspace.places.length} places · {workspace.groups?.length ?? 0}{' '}
              groups · {workspace.railwayLayers?.length ?? 0} trains
            </p>
            <button
              className="primary wide"
              onClick={() => apply((lib) => saveActive(lib, workspace))}
            >
              Save this map
            </button>
          </section>
          <h2>Saved maps</h2>
          <p className="hint">
            Saved maps stay on this device. Opening another map saves this one
            first. There is no cloud backup, so export a file to keep a copy.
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
                    'Your saved maps were rebuilt from this map. The unreadable copy was kept separately.',
                  );
                } catch {
                  setStatus(
                    'Recovery could not be stored. Nothing was changed. Export this map to keep a copy.',
                  );
                }
              }}
            >
              Rebuild saved maps from this map
            </button>
          )}
          <div className="saved-map-cards" aria-label="Saved maps">
            {library.entries.map((entry) => {
              // The open map changes before it is saved, so show what is on screen.
              const shown =
                entry.id === library.activeId ? workspace : entry.workspace;
              return (
                <button
                  className="saved-map-card"
                  key={entry.id}
                  aria-pressed={chosen === entry.id}
                  onClick={() => {
                    setChosen(entry.id);
                    setName(entry.name);
                  }}
                >
                  <svg viewBox="0 0 48 48" aria-hidden="true">
                    <path d="m6 34 12-23 22 25Z M18 11l7 18 15 7" />
                    <circle cx="18" cy="11" r="3" />
                    <circle cx="6" cy="34" r="3" />
                    <circle cx="40" cy="36" r="3" />
                  </svg>
                  <span>
                    <strong>{entry.name}</strong>
                    <small>
                      {shown.places.length} places · {shown.groups?.length ?? 0}{' '}
                      groups · {shown.railwayLayers?.length ?? 0} trains
                      {entry.id === library.activeId ? ' · Open now' : ''}
                    </small>
                  </span>
                </button>
              );
            })}
          </div>
          <button
            className="secondary wide"
            onClick={() =>
              apply((lib) => openEntry(lib, workspace, chosen), true)
            }
          >
            Open selected map
          </button>
          <details className="library-management" open>
            <summary>Create or manage maps</summary>
            <div>
              <label>
                Map name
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
                    apply((lib) => createEntry(lib, workspace, name), true)
                  }
                >
                  Create map
                </button>
                <button
                  className="secondary"
                  onClick={() => apply((lib) => renameEntry(lib, chosen, name))}
                >
                  Rename map
                </button>
                <button
                  className="secondary"
                  onClick={() =>
                    apply((lib) => duplicateEntry(lib, workspace), true)
                  }
                >
                  Duplicate map
                </button>
              </div>
              <button
                className="text-button"
                onClick={() => setPendingDelete(true)}
              >
                Delete selected map
              </button>
              {pendingDelete && (
                <div
                  className="notice"
                  role="group"
                  aria-label="Confirm map deletion"
                >
                  <p>
                    Delete this saved entry? Its latest saved state stays
                    recoverable until another deletion.
                  </p>
                  <button
                    className="secondary"
                    onClick={() => setPendingDelete(false)}
                  >
                    Keep saved map
                  </button>
                  <button
                    className="secondary"
                    onClick={() => {
                      apply(
                        (lib) =>
                          deleteEntry(saveActive(lib, workspace), chosen),
                        true,
                      );
                      setPendingDelete(false);
                    }}
                  >
                    Confirm map deletion
                  </button>
                </div>
              )}
              <div className="map-actions">
                <button
                  className="secondary"
                  disabled={
                    !library.entries.find((e) => e.id === library.activeId)
                      ?.previous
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
                    apply(
                      (lib) => recoverDeleted(saveActive(lib, workspace)),
                      true,
                    )
                  }
                >
                  Recover deleted map
                </button>
              </div>
            </div>
          </details>
        </div>
        <div hidden={intent !== 'groups'}>
          <SavedGroups
            workspace={workspace}
            library={library}
            onApply={apply}
          />
        </div>
        <div hidden={intent !== 'files'}>
          <h2>Files and backups</h2>
          <p className="hint">
            Export a portable copy. Import format states whether it merges
            places or replaces a map or all saved maps.
          </p>
          <label>
            Import file format
            <select
              aria-label="Import file format"
              value={format}
              onChange={(e) => setFormat(e.target.value as typeof format)}
            >
              <option value="workspace">
                GeoLens map file (replaces this map)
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
            Import a map or places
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
            Imports: at most 2 MB / 5,000 points. CSV headers
            latitude/longitude; name optional. GeoJSON accepts Point features
            only. JSON restores groups/styles. Coordinates are not sent to a
            geocoder.
          </p>
          <div className="map-actions">
            <button
              className="secondary"
              onClick={() => exportFile('workspace')}
            >
              Export map file (JSON)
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
        </div>
        {status && (
          <p className="search-status" role="status">
            {status}
          </p>
        )}
      </div>
    </section>
  );
}
