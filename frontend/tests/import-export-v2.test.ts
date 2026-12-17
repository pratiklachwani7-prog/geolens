import { expect, it } from 'vitest';
import { initialWorkspace } from '../src/domain/workspace';
import {
  exportLocations,
  exportWorkspace,
  importLocations,
  importWorkspace,
  mergeLocations,
} from '../src/features/workspaces/interchange';

it('imports quoted CSV atomically, removes coordinate duplicates and exports safe spreadsheet text', () => {
  const imported = importLocations(
    'name,latitude,longitude\r\n"Place, one",23,72\r\nDuplicate,23,72\r\n"Line\nname",24,73',
    'csv',
  );
  expect(imported.places.map((p) => p.name)).toEqual([
    'Place, one',
    'Line\nname',
  ]);
  expect(imported.duplicates).toBe(1);
  const merged = mergeLocations(
    {
      ...initialWorkspace(),
      places: [{ ...imported.places[0], id: 'existing' }],
    },
    imported.places,
  );
  expect(merged.workspace.places).toHaveLength(2);
  expect(merged.duplicates).toBe(1);
  const unsafe = { ...imported.places[0], name: '=HYPERLINK("bad")' };
  expect(exportLocations([unsafe], 'csv')).toContain("'=HYPERLINK");
  expect(() =>
    importLocations('name,latitude,longitude\nBad,91,72', 'csv'),
  ).toThrow(/coordinate/i);
  expect(() =>
    importLocations('name,latitude,longitude\n"Bad,23,72', 'csv'),
  ).toThrow(/quot/i);
});

it('validates workspace and Point GeoJSON roundtrips and refuses oversized or executable-shaped data', () => {
  const workspace = initialWorkspace();
  expect(importWorkspace(exportWorkspace(workspace))).toEqual(workspace);
  const points = importLocations(
    JSON.stringify({
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {
            name: '<img onerror=alert(1)>',
            unexpected: { execute: 'no' },
          },
          geometry: { type: 'Point', coordinates: [72, 23] },
        },
      ],
    }),
    'geojson',
  );
  expect(points.places[0].name).toBe('<img onerror=alert(1)>');
  expect(
    importLocations(exportLocations(points.places, 'geojson'), 'geojson')
      .places[0].lat,
  ).toBe(23);
  expect(() =>
    importLocations(
      JSON.stringify({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            properties: {},
            geometry: { type: 'Polygon', coordinates: [] },
          },
        ],
      }),
      'geojson',
    ),
  ).toThrow(/Point/);
  expect(() => importWorkspace('{"version":99}')).toThrow(/workspace/i);
  expect(() => importLocations('x'.repeat(2_000_001), 'csv')).toThrow(/size/i);
});

it('workspace JSON retains groups and exploration rather than silently discarding them', () => {
  const workspace = {
    ...initialWorkspace(),
    groups: [
      { id: 'group', name: 'Study places', color: '#147d70', visible: false },
    ],
    exploration: {
      boundaryIds: ['IN-GJ'],
      boundaryStyle: {
        fillColor: '#147d70',
        outlineColor: '#123d35',
        opacity: 0.3,
        weight: 2,
      },
      radius: { centerId: null, km: 25, visible: true, color: '#147d70' },
    },
  };
  expect(importWorkspace(exportWorkspace(workspace))).toEqual(workspace);
});
