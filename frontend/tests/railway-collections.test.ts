import { expect, it } from 'vitest';
import { initialWorkspace } from '../src/domain/workspace';
import {
  createLibrary,
  exportCollection,
  importCollection,
  duplicateEntry,
  openEntry,
} from '../src/features/workspaces/library';

it('collection interchange and switching retain exact unavailable train references and independent styles alongside geography', () => {
  const w = initialWorkspace();
  w.railwaySchemaVersion = 1;
  w.railwayLayers = [
    {
      id: 'train',
      providerId: 'unavailable-provider',
      catalogVersion: 'old-version',
      serviceId: 'old-service',
      fromSequence: 1,
      toSequence: 4,
      color: '#7755bb',
      visible: false,
      accuracyLevel: 1,
    },
  ];
  w.groupSchemaVersion = 2;
  w.groups = [
    {
      id: 'group',
      name: 'Preserved group',
      pointIds: [],
      visible: true,
      color: '#2255aa',
      mode: 'hull',
    },
  ];
  let library = createLibrary(w, 'original');
  library = duplicateEntry(library, w, 'copy');
  const restored = importCollection(exportCollection(library));
  const reopened = openEntry(restored, initialWorkspace(), 'original');
  const entry = reopened.entries.find((e) => e.id === 'original')!;
  expect(entry.workspace.railwayLayers).toEqual(w.railwayLayers);
  expect(entry.workspace.groups).toEqual(w.groups);
  expect(entry.workspace.railwayLayers![0].catalogVersion).toBe('old-version');
  const file = JSON.parse(exportCollection(restored));
  file.library.entries[0].workspace.railwayLayers[0].accuracyLevel = 4;
  expect(() => importCollection(JSON.stringify(file))).toThrow();
});
