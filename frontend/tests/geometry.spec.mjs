import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  longitudeFrame,
  sortPoints,
  bearing,
  validateCoordinates,
} from '../src/domain/spatial.ts';

test('wrapped geographic ordering fits Fiji and Samoa across a short longitude interval', () => {
  const points = [
    { lat: -17, lon: 179, sequence: 1 },
    { lat: -14, lon: -171, sequence: 0 },
  ];
  const frame = longitudeFrame(points);
  assert.equal(frame.span, 10);
  assert.deepEqual(
    sortPoints(points, 'west').map((p) => p.lon),
    [179, -171],
  );
  assert.deepEqual(
    sortPoints(points, 'original').map((p) => p.sequence),
    [0, 1],
  );
  assert.deepEqual(
    sortPoints(points, 'north').map((p) => p.lat),
    [-14, -17],
  );
  assert.equal(
    Math.round(bearing({ lat: 0, lon: 179 }, { lat: 0, lon: -179 })),
    90,
  );
  assert.equal(validateCoordinates('', '12'), null);
  assert.equal(validateCoordinates('91', '12'), null);
  assert.equal(validateCoordinates('1e2', '12'), null);
  assert.deepEqual(validateCoordinates('-90', '180'), { lat: -90, lon: 180 });
});
