import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  INDIAN_REGIONS,
  findIndianRegion,
  matchIndianPlace,
} from '../src/features/boundaries/indianRegions';
import {
  createIndianBoundaryLoader,
  selectIndianBoundaries,
  validateIndianBoundaries,
} from '../src/features/boundaries/indianBoundaries';

describe('source-backed Indian administrative catalog', () => {
  it('identifies the five pilot states by stable ID and controlled aliases', () => {
    for (const id of ['IN-GJ', 'IN-MH', 'IN-RJ', 'IN-MP', 'IN-TN']) {
      const region = findIndianRegion(id);
      expect(region?.id).toBe(id);
      expect(region?.sourceId).toMatch(/^IND-/);
    }
    expect(findIndianRegion('Tamilnadu')?.id).toBe('IN-TN');
    expect(findIndianRegion('Orissa')?.name).toBe('Odisha');
    expect(findIndianRegion('IN-OD')?.id).toBe('IN-OR');
    expect(findIndianRegion('Unknown state')).toBeUndefined();
  });

  it('does not treat a city or a foreign namesake as an Indian state', () => {
    expect(
      matchIndianPlace({ name: 'Gujarat', kind: 'state', countryCode: 'IN' })
        ?.id,
    ).toBe('IN-GJ');
    expect(
      matchIndianPlace({ name: 'Gujarat', kind: 'city', countryCode: 'IN' }),
    ).toBeUndefined();
    expect(
      matchIndianPlace({ name: 'Gujarat', kind: 'state', countryCode: 'PK' }),
    ).toBeUndefined();
    expect(
      matchIndianPlace({ name: 'Gujarat', kind: 'state', countryCode: '' }),
    ).toBeUndefined();
    expect(
      matchIndianPlace({
        name: 'Delhi',
        kind: 'administrative',
        countryCode: 'IN',
      }),
    ).toBeUndefined();
    expect(
      matchIndianPlace({
        name: 'Delhi',
        kind: 'administrative',
        countryCode: 'IN',
        administrativeLevel: 1,
      })?.id,
    ).toBe('IN-DL');
  });

  it('covers 36 source-backed regions while correcting explicit metadata defects', () => {
    expect(INDIAN_REGIONS).toHaveLength(36);
    expect(new Set(INDIAN_REGIONS.map((r) => r.id)).size).toBe(36);
    expect(
      INDIAN_REGIONS.filter((r) => r.kind === 'union-territory'),
    ).toHaveLength(8);
    expect(findIndianRegion('Himachal Pradesh')?.kind).toBe('state');
    expect(findIndianRegion('Himachal Pradesh')?.sourceType).toBe(
      'Union Territory',
    );
    expect(findIndianRegion('Gujarat')?.kind).toBe('state');
    expect(findIndianRegion('Ladakh')?.id).toBe('IN-LA');
    expect(
      findIndianRegion('Dadra and Nagar Haveli and Daman and Diu')?.id,
    ).toBe('IN-DH');
  });
});

describe('bounded local Indian boundary geometry', () => {
  const raw = readFileSync('public/data/india-adm1.geojson', 'utf8');

  it('validates real source polygons/multipolygons and rejects unclosed or non-finite rings', () => {
    expect(validateIndianBoundaries(JSON.parse(raw)).features).toHaveLength(36);
    const broken = JSON.parse(raw);
    const feature = broken.features.find(
      (f: { geometry: { type: string } }) => f.geometry.type === 'Polygon',
    );
    feature.geometry.coordinates[0].pop();
    expect(() => validateIndianBoundaries(broken)).toThrow(/closed|ring/i);
    feature.geometry.coordinates[0][0] = [NaN, 22];
    expect(() => validateIndianBoundaries(broken)).toThrow();
    const invalid = JSON.parse(raw);
    invalid.features[0].properties.id = 'untrusted-region';
    expect(() => validateIndianBoundaries(invalid)).toThrow(/identifier/i);
  });

  it('coalesces/cache-reuses a local asset load and exposes failures without fabricated geometry', async () => {
    let calls = 0;
    const loader = createIndianBoundaryLoader(async () => {
      calls++;
      return new Response(raw);
    }, '/data/india-adm1.geojson');
    const result = await Promise.all([loader(), loader()]);
    expect(result[0].features).toHaveLength(36);
    await loader();
    expect(calls).toBe(1);
    let fail = true;
    const retryable = createIndianBoundaryLoader(
      async () =>
        new Response(fail ? 'Unavailable' : raw, { status: fail ? 503 : 200 }),
    );
    await expect(retryable()).rejects.toThrow(/unavailable/i);
    fail = false;
    expect((await retryable()).features).toHaveLength(36);
  });

  it('selects multiple independent IDs and exact state matches without duplicating or inventing shapes', () => {
    const data = validateIndianBoundaries(JSON.parse(raw));
    const result = selectIndianBoundaries(
      data,
      ['IN-MH', 'IN-GJ', 'unknown'],
      [
        { name: 'Gujarat', kind: 'state', countryCode: 'IN' },
        { name: 'Tamil Nadu', kind: 'city', countryCode: 'IN' },
      ],
    );
    expect(result.features.map((f) => f.properties.id)).toEqual([
      'IN-MH',
      'IN-GJ',
    ]);
    expect(result.missing).toEqual(['unknown']);
    expect(
      selectIndianBoundaries({ ...data, features: [] }, ['IN-MH']).missing,
    ).toEqual(['IN-MH']);
  });
});
