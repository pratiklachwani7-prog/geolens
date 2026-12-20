import { expect, it } from 'vitest';
import {
  groupSummary,
  compareGroups,
  overlapGroups,
} from '../src/features/groups/comparison';
import type { Place } from '../src/domain/types';
const points = (coords: number[][]): Place[] =>
  coords.map(([lon, lat], i) => ({
    id: String(i),
    name: String(i),
    lat,
    lon,
    kind: 'custom',
    admin: '',
    countryCode: '',
    custom: true,
    sequence: i,
  }));
it('measures an equatorial degree path and bounded cross-group closest/farthest', () => {
  const a = points([
      [0, 0],
      [1, 0],
    ]),
    b = points([
      [2, 0],
      [3, 0],
    ]);
  expect(groupSummary(a, 'path').pathKm).toBeCloseTo(111.19508, 4);
  const pair = compareGroups(a, b);
  expect(pair.closest?.km).toBeCloseTo(111.19508, 4);
  expect(pair.farthest?.km).toBeCloseTo(333.58524, 4);
  expect(pair.centerDistanceKm).toBeCloseTo(222.39016, 4);
  expect(() =>
    compareGroups(Array(501).fill(a[0]), Array(501).fill(b[0])),
  ).toThrow(/budget/);
});
it('clips supported regional rectangles and refuses invalid/global outlines', async () => {
  const a = points([
      [0, 0],
      [2, 0],
      [2, 1],
      [0, 1],
    ]),
    b = points([
      [1, 0],
      [3, 0],
      [3, 1],
      [1, 1],
    ]);
  const result = await overlapGroups(a, b);
  // Equal-area cylindrical rectangle: R² × one degree longitude × sin(one degree latitude).
  expect(result.intersectionKm2).toBeCloseTo(12363.718145, 3);
  expect(result.unionKm2).toBeCloseTo(37091.154435, 3);
  expect(
    (
      await overlapGroups(
        points([
          [0, 0],
          [1, 1],
          [0, 1],
          [1, 0],
        ]),
        b,
      )
    ).reason,
  ).toMatch(/polygon|intersect/i);
  expect(
    (
      await overlapGroups(
        points([
          [0, 0],
          [100, 0],
          [100, 10],
          [0, 10],
        ]),
        b,
      )
    ).reason,
  ).not.toBeNull();
});
