import { describe, it, expect } from 'vitest';
import { distanceKm, compass } from '../src/domain/spatial';

describe('compass names', () => {
  it('rounds to the nearest of eight directions and wraps at north', () => {
    expect([0, 22, 23, 141.7, 270, 337.4, 337.6, 359.9].map(compass)).toEqual([
      'north',
      'north',
      'northeast',
      'southeast',
      'west',
      'northwest',
      'north',
      'north',
    ]);
  });
});

describe('geographical distance', () => {
  it('matches the known London to Paris great-circle distance to within 1 km', () => {
    expect(
      distanceKm({ lat: 51.5074, lon: -0.1278 }, { lat: 48.8566, lon: 2.3522 }),
    ).toBeCloseTo(343.56, 0);
  });
});
