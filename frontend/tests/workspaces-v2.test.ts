import { describe, expect, it } from 'vitest';
import { initialWorkspace } from '../src/domain/workspace';
import {
  createLibrary,
  saveActive,
  createEntry,
  openEntry,
  renameEntry,
  duplicateEntry,
  deleteEntry,
  recoverDeleted,
  restorePrevious,
  persistLibrary,
  readLibrary,
} from '../src/features/workspaces/library';

describe('named local workspace library', () => {
  it('saves and switches without losing a previous workspace, duplicates and recovers deletion', () => {
    const current = initialWorkspace();
    let library = createLibrary(current, 'original');
    const changed = { ...current, camera: { lat: 1, lon: 2, zoom: 6 } };
    library = saveActive(library, changed);
    library = createEntry(library, changed, 'Second', 'second');
    expect(library.entries).toHaveLength(2);
    expect(library.entries[0].workspace.camera.lat).toBe(1);
    library = renameEntry(library, 'second', 'Renamed');
    library = duplicateEntry(library, initialWorkspace(), 'copy');
    expect(library.entries.find((e) => e.id === 'copy')?.name).toContain(
      'Renamed',
    );
    library = deleteEntry(library, 'second');
    expect(library.entries.some((e) => e.id === 'second')).toBe(false);
    library = recoverDeleted(library);
    expect(library.entries.some((e) => e.id === 'second')).toBe(true);
    const opened = openEntry(library, initialWorkspace(), 'original');
    expect(
      opened.entries.find((e) => e.id === opened.activeId)?.workspace.camera
        .lat,
    ).toBe(1);
    expect(
      restorePrevious(saveActive(opened, initialWorkspace())).entries.find(
        (e) => e.id === 'original',
      )?.workspace.camera.lat,
    ).toBe(1);
  });

  it('backs up the V1 raw snapshot once and does not erase it on denied writes', () => {
    const map = new Map<string, string>();
    const raw = JSON.stringify(initialWorkspace());
    map.set('geolens.workspace.v1', raw);
    const storage = {
      getItem: (key: string) => map.get(key) ?? null,
      setItem: (key: string, value: string) => {
        map.set(key, value);
      },
    };
    const library = createLibrary(initialWorkspace(), 'original');
    persistLibrary(storage, library);
    expect(map.get('geolens.workspace.v1.backup')).toBe(raw);
    expect(readLibrary(storage, initialWorkspace()).library.activeId).toBe(
      'original',
    );
    expect(() =>
      persistLibrary(
        {
          ...storage,
          setItem: () => {
            throw new Error('Quota');
          },
        },
        library,
      ),
    ).toThrow(/Quota/);
    expect(map.get('geolens.workspace.v1')).toBe(raw);
  });

  it('leaves a corrupt collection untouched until explicit recovery', () => {
    const values = new Map([
      ['geolens.library.v1', '{broken'],
      ['geolens.workspace.v1', JSON.stringify(initialWorkspace())],
    ]);
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => {
        values.set(key, value);
      },
    };
    const loaded = readLibrary(storage, initialWorkspace());
    expect(loaded.needsRecovery).toBe(true);
    expect(values.get('geolens.library.v1')).toBe('{broken');
  });
});
