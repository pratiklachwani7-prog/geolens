import { describe, it, expect } from 'vitest';
import { distanceKm } from '../src/domain/spatial';

describe('geographical distance', () => {
  it('matches the known London to Paris great-circle distance to within 1 km', () => {
    expect(
      distanceKm({ lat: 51.5074, lon: -0.1278 }, { lat: 48.8566, lon: 2.3522 }),
    ).toBeCloseTo(343.56, 0);
  });
});
