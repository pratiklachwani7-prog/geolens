import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  visualization,
  hull,
  distanceKm,
  geodesicLine,
} from '../src/domain/spatial.ts';

test('connection modes distinguish open paths, ordered outlines, crossing shapes and hulls', () => {
  const p = [
    { lat: 0, lon: 0 },
    { lat: 0, lon: 2 },
    { lat: 2, lon: 2 },
    { lat: 2, lon: 0 },
    { lat: 1, lon: 1 },
  ];
  assert.equal(visualization(p, 'markers').edges.length, 0);
  assert.equal(visualization(p.slice(0, 3), 'path').edges.length, 2);
  assert.equal(visualization(p.slice(0, 3), 'shape').edges.length, 3);
  assert.equal(visualization(p.slice(0, 3), 'shape').canFill, true);
  assert.equal(visualization(p.slice(0, 3), 'all').edges.length, 3);
  assert.equal(hull(p).length, 4);
  assert.equal(
    hull([
      { lat: 0, lon: 0 },
      { lat: 1, lon: 1 },
      { lat: 2, lon: 2 },
    ]).length,
    2,
  );
  assert.equal(visualization([p[0], p[2], p[1], p[3]], 'shape').canFill, false);
  assert.match(
    visualization([p[0], p[2], p[1], p[3]], 'shape').warning,
    /intersect/,
  );
  assert.equal(
    visualization(
      Array.from({ length: 51 }, (_, i) => ({ lat: i, lon: i })),
      'all',
    ).edges.length,
    0,
  );
  assert.match(visualization([p[0]], 'shape').warning, /three/);
  const line = geodesicLine({ lat: 0, lon: 179 }, { lat: 0, lon: -179 });
  assert.ok(Math.abs(line.at(-1)[1] - line[0][1]) < 3);
  assert.ok(Math.abs(distanceKm(p[0], p[1]) - 222.39) < 0.1);
});
