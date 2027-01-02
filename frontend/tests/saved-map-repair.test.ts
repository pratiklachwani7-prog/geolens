import { describe, expect, it } from 'vitest';
import saved from './fixtures/saved-maps.json';
import { restoreWorkspace, transition } from '../src/domain/workspace';
import type { Workspace } from '../src/domain/types';
import {
  geographicalLayers,
  groupPoints,
  removeGroup,
} from '../src/features/groups/groups';
import {
  createLibrary,
  LIBRARY_KEY,
  readLibrary,
} from '../src/features/workspaces/library';

const open = (value: unknown) =>
  restoreWorkspace(JSON.stringify(value), { repair: true });
const main = saved.main as unknown as Workspace;
const legacy = saved.legacy as unknown as Workspace;

describe('maps saved by earlier versions', () => {
  it.each([
    ['legacy single membership', legacy],
    ['ordered membership', main],
  ])('opens %s unchanged and deletes its groups cleanly', (_, map) => {
    const result = open(map);
    expect(result).toMatchObject({ warning: '', repaired: 0 });
    let w = result.workspace;
    expect(groupPoints(w, 'west')).toHaveLength(3);
    for (const id of ['west', 'east']) {
      w = transition(w, { type: 'replace', workspace: removeGroup(w, id) });
      expect(w.groups?.some((g) => g.id === id)).toBe(false);
      expect(geographicalLayers(w).some((l) => l.id === `group:${id}`)).toBe(
        false,
      );
      expect(w.places).toHaveLength(4);
      expect(w.places.some((p) => p.groupId === id)).toBe(false);
    }
    expect(open(w).workspace.groups).toEqual([]);
  });

  it('does not redraw a deleted group through the map-wide mode', () => {
    let w = open({
      ...legacy,
      settings: { ...legacy.settings, mode: 'shape' },
    }).workspace;
    w = removeGroup(w, 'west');
    expect(w.settings.mode).toBe('markers');
    expect(w.groups!.find((g) => g.id === 'east')!.mode).toBe('shape');
    expect(w.groupRecovery!.mode).toBe('shape');
  });

  it('leaves the map-wide mode alone when other ungrouped places use it', () => {
    const map = structuredClone(legacy);
    delete map.places[3].groupId;
    map.settings.mode = 'path';
    expect(removeGroup(map, 'west').settings.mode).toBe('path');
  });

  it('keeps the map when only references are out of date', () => {
    const damaged = structuredClone(main) as Workspace;
    damaged.groups![0].pointIds!.push('city:deleted', 'city:Surat');
    damaged.groupRecovery!.pointIds!.push('city:deleted');
    damaged.places[0].groupId = 'deleted-group';
    damaged.selectedId = 'city:deleted';
    expect(restoreWorkspace(JSON.stringify(damaged)).warning).not.toBe('');
    const result = open(damaged);
    expect(result.warning).toBe('');
    expect(result.repaired).toBe(5);
    expect(result.workspace.places).toHaveLength(4);
    expect(result.workspace.groups![0].pointIds).toEqual(
      main.groups![0].pointIds,
    );
    expect(result.workspace.places[0].groupId).toBeUndefined();
    expect(result.workspace.selectedId).toBeNull();
    expect(restoreWorkspace(JSON.stringify(result.workspace)).warning).toBe('');
  });

  it('drops an unusable undo record rather than the map', () => {
    const damaged = structuredClone(main) as Workspace;
    damaged.groupRecovery = { id: 'x' } as never;
    const result = open(damaged);
    expect(result).toMatchObject({ warning: '', repaired: 1 });
    expect(result.workspace.groupRecovery).toBeUndefined();
    expect(result.workspace.groups).toHaveLength(2);
  });

  it('still refuses damaged content it cannot repair without guessing', () => {
    const damaged = structuredClone(main) as Workspace;
    damaged.places[0].lat = 400;
    expect(open(damaged).warning).not.toBe('');
  });

  it('opens a saved collection that contains an out-of-date reference', () => {
    const library = createLibrary(main, 'one');
    library.entries[0].workspace.groups![0].pointIds!.push('city:deleted');
    const values = new Map([[LIBRARY_KEY, JSON.stringify(library)]]);
    const result = readLibrary(
      {
        getItem: (k) => values.get(k) ?? null,
        setItem: (k, v) => void values.set(k, v),
      },
      main,
    );
    expect(result.needsRecovery).toBe(false);
    expect(result.library.entries[0].workspace.groups![0].pointIds).toEqual(
      main.groups![0].pointIds,
    );
  });
});
