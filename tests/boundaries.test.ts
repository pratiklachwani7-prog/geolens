import { it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { selectBoundaries } from '../src/domain/boundaries';
import type { FeatureCollection } from 'geojson';

it('highlights multiple available countries and reports unavailable states without fabricating geometry', () => {
  const data = JSON.parse(
    readFileSync('public/data/countries.geojson', 'utf8'),
  ) as FeatureCollection;
  const result = selectBoundaries(data, [
    { kind: 'country', countryCode: 'IN', name: 'India' },
    { kind: 'country', countryCode: 'FR', name: 'France' },
    { kind: 'state', countryCode: 'IN', name: 'Gujarat' },
  ]);
  expect(result.features).toHaveLength(2);
  expect(result.missing).toEqual(['Gujarat']);
  expect(
    result.features.every(
      (f) =>
        f.geometry.type === 'Polygon' || f.geometry.type === 'MultiPolygon',
    ),
  ).toBe(true);
});
