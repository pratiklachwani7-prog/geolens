import { expect, it } from 'vitest';
import * as library from '../src/features/workspaces/library';
import { initialWorkspace } from '../src/domain/workspace';
import {
  addGroup,
  addMembers,
  updateGroup,
  groupPoints,
} from '../src/features/groups/groups';
it('remaps an identifier collision at different coordinates rather than replacing a real point', () => {
  const w = initialWorkspace();
  w.places = [
    {
      id: 'a',
      name: 'Original',
      lat: 1,
      lon: 2,
      kind: 'custom',
      admin: '',
      countryCode: '',
      custom: true,
      sequence: 0,
    },
  ];
  const grouped = addMembers(addGroup(w, 'G', '#1144cc', 'g'), 'g', ['a']);
  const lib = library.saveGroup(
    library.createLibrary(grouped, 'one'),
    grouped,
    'g',
  );
  const target = {
    ...initialWorkspace(),
    places: [{ ...w.places[0], lat: 8, lon: 9 }],
  };
  const next = library.addSavedGroup(target, lib.savedGroups![0], 'copy');
  expect(next.places).toHaveLength(2);
  expect(next.places[0]).toMatchObject({ id: 'a', lat: 8, lon: 9 });
  expect(groupPoints(next, 'copy')[0]).toMatchObject({ lat: 1, lon: 2 });
  expect(groupPoints(next, 'copy')[0].id).not.toBe('a');
});
it('saves detached group snapshots, reuses coincident locations and round-trips a collection', () => {
  let w = initialWorkspace();
  w.places = [
    {
      id: 'a',
      name: 'A',
      lat: 1,
      lon: 2,
      kind: 'custom',
      admin: '',
      countryCode: '',
      custom: true,
      sequence: 0,
    },
  ];
  w = addMembers(addGroup(w, 'Original', '#1144cc', 'g'), 'g', ['a']);
  let lib = library.saveGroup(
    library.createLibrary(w, 'first'),
    w,
    'g',
    'saved',
  );
  w = updateGroup(w, 'g', { color: '#ee6655' });
  expect(lib.savedGroups?.[0].workspace.groups?.[0].color).toBe('#1144cc');
  const target = {
    ...initialWorkspace(),
    places: [{ ...w.places[0], id: 'other' }],
  };
  const merged = library.addSavedGroup(target, lib.savedGroups![0], 'imported');
  expect(merged.places).toHaveLength(1);
  expect(groupPoints(merged, 'imported').map((p) => p.id)).toEqual(['other']);
  lib = library.renameSavedGroup(lib, 'saved', 'Reusable', '#147d70');
  lib = library.duplicateSavedGroup(lib, 'saved', 'copy');
  lib = library.deleteSavedGroup(lib, 'saved');
  lib = library.recoverSavedGroup(lib);
  expect(lib.savedGroups).toHaveLength(2);
  const round = library.importCollection(library.exportCollection(lib));
  expect(round.savedGroups?.find((g) => g.id === 'saved')?.name).toBe(
    'Reusable',
  );
  expect(round.entries[0].workspace.places).toHaveLength(1);
  expect(() => library.importCollection('{"format":"bad"}')).toThrow();
});
