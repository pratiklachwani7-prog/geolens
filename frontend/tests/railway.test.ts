import { describe, expect, it } from 'vitest';
import { normalizeService } from '../src/features/railway/railway';

function syntheticService() {
  return {
    serviceId: 'synthetic:overnight-loop',
    train: {
      id: 'synthetic:train',
      number: '00001',
      name: 'Synthetic loop demo',
    },
    timezone: 'Asia/Kolkata',
    provenance: {
      sourceId: 'geolens-synthetic',
      sourceUrl: null,
      license: 'MIT',
      datasetVersion: 'fixture-1',
      observedAt: '2026-12-15',
      kind: 'synthetic',
    },
    stations: [
      {
        id: 'synthetic:A',
        code: 'SYN_A',
        name: 'Synthetic Alpha',
        lat: 23,
        lon: 72,
      },
      {
        id: 'synthetic:B',
        code: 'SYN_B',
        name: 'Synthetic Beta',
        lat: 23.1,
        lon: 72.1,
      },
    ],
    stops: [
      {
        sequence: 1,
        stationId: 'synthetic:A',
        arrival: null,
        departure: { dayOffset: 0, time: '23:50' },
        distanceKm: 0,
      },
      {
        sequence: 2,
        stationId: 'synthetic:B',
        arrival: { dayOffset: 1, time: '00:10' },
        departure: { dayOffset: 1, time: '00:15' },
        distanceKm: 12,
      },
      {
        sequence: 3,
        stationId: 'synthetic:A',
        arrival: { dayOffset: 1, time: '00:40' },
        departure: null,
        distanceKm: 25,
      },
    ],
  };
}

describe('synthetic railway normalization', () => {
  it('preserves leading-zero identity, explicit overnight days and repeated stop occurrences', () => {
    const normalized = normalizeService(syntheticService());
    expect(normalized.train.number).toBe('00001');
    expect(normalized.provenance.kind).toBe('synthetic');
    expect(normalized.stops.map((s) => s.stationId)).toEqual([
      'synthetic:A',
      'synthetic:B',
      'synthetic:A',
    ]);
    expect(normalized.stops[0].arrivalMinutes).toBeNull();
    expect(normalized.stops[0].departureMinutes).toBe(1430);
    expect(normalized.stops[1].arrivalMinutes).toBe(1450);
    expect(normalized.stops[2].arrivalMinutes).toBe(1480);
    expect(normalized.stops[2].departureMinutes).toBeNull();
  });

  it.each([
    [
      'backwards overnight time',
      (raw: ReturnType<typeof syntheticService>) => {
        raw.stops[1].arrival = { dayOffset: 0, time: '00:10' };
      },
    ],
    [
      'missing station',
      (raw: ReturnType<typeof syntheticService>) => {
        raw.stops[1].stationId = 'unknown';
      },
    ],
    [
      'duplicate sequence',
      (raw: ReturnType<typeof syntheticService>) => {
        raw.stops[1].sequence = 1;
      },
    ],
    [
      'duplicate station identity',
      (raw: ReturnType<typeof syntheticService>) => {
        raw.stations[1].id = raw.stations[0].id;
      },
    ],
    [
      'decreasing rail distance',
      (raw: ReturnType<typeof syntheticService>) => {
        raw.stops[2].distanceKm = 1;
      },
    ],
    [
      'invalid provenance date',
      (raw: ReturnType<typeof syntheticService>) => {
        raw.provenance.observedAt = '2026-02-31';
      },
    ],
    [
      'no stop event',
      (raw: ReturnType<typeof syntheticService>) => {
        raw.stops[1].arrival = null;
        raw.stops[1].departure = null;
      },
    ],
  ] as const)(
    'rejects %s rather than inventing a plausible service',
    (_label, corrupt) => {
      const raw = syntheticService();
      corrupt(raw);
      expect(() => normalizeService(raw)).toThrow();
    },
  );

  it('does not accept an unapproved current timetable claim', () => {
    const raw = syntheticService();
    const current = {
      ...raw,
      provenance: {
        ...raw.provenance,
        sourceUrl: 'https://example.org/source',
        kind: 'current',
      },
    };
    expect(() => normalizeService(current)).toThrow(/current/i);
  });

  it('rejects non-string provenance even when string coercion resembles a known kind', () => {
    const raw = syntheticService();
    const boxedKind = {
      ...raw,
      provenance: {
        ...raw.provenance,
        sourceUrl: 'https://example.org/source',
        kind: Object('synthetic'),
      },
    };
    expect(() => normalizeService(boxedKind)).toThrow(/provenance/i);
  });

  it('validates coordinate/time/size limits and copies only known fields', () => {
    const invalidCoordinate = syntheticService();
    invalidCoordinate.stations[0].lat = 91;
    expect(() => normalizeService(invalidCoordinate)).toThrow(/coordinate/i);
    const invalidClock = syntheticService();
    invalidClock.stops[0].departure = { dayOffset: 0, time: '24:00' };
    expect(() => normalizeService(invalidClock)).toThrow(/clock/i);
    const excessive = syntheticService();
    excessive.stations = Array.from({ length: 1001 }, () => ({
      ...excessive.stations[0],
    }));
    expect(() => normalizeService(excessive)).toThrow(/1,000/);
    const raw = syntheticService();
    const normalized = normalizeService({ ...raw, unexpected: 'ignored' });
    expect(normalized).not.toHaveProperty('unexpected');
    normalized.stations[0].name = 'Edited normalized copy';
    expect(raw.stations[0].name).toBe('Synthetic Alpha');
  });
});
