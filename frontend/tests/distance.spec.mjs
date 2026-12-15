import { test } from 'node:test';
import assert from 'node:assert/strict';
import { distanceKm } from '../src/domain/spatial.ts';

test('London to Paris is approximately 343.56 km on a sphere', () => {
  assert.ok(
    Math.abs(
      distanceKm(
        { lat: 51.5074, lon: -0.1278 },
        { lat: 48.8566, lon: 2.3522 },
      ) - 343.56,
    ) < 0.5,
  );
});
