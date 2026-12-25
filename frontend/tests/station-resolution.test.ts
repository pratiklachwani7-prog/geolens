import { test, expect, vi } from 'vitest';
import { resolveStation } from '../src/features/railway/stationResolution';
import { createGeocoder } from '../src/providers/photon';

test('explicit multi-location resolution waits for the existing geocoder interval without transmitting cancelled work', async () => {
  vi.useFakeTimers();
  try {
    let requests = 0;
    const geocode = createGeocoder('https://example.test/api/', async () => {
      requests++;
      return new Response(
        JSON.stringify({ type: 'FeatureCollection', features: [] }),
      );
    });
    await geocode('first', new AbortController().signal);
    const result = geocode('second', new AbortController().signal, true).then(
      (value) => ({ value }),
      (error) => ({ error }),
    );
    await vi.advanceTimersByTimeAsync(1199);
    expect(requests).toBe(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(await result).toEqual({ value: [] });
    const abort = new AbortController();
    const cancelled = geocode('cancelled', abort.signal, true);
    const rejection = expect(cancelled).rejects.toThrow();
    abort.abort();
    await rejection;
    expect(requests).toBe(2);
  } finally {
    vi.useRealTimers();
  }
});

const point = {
  id: 'p',
  name: 'Contract landmark',
  lat: 23,
  lon: 72,
  sequence: 0,
  kind: 'city',
  countryCode: 'IN',
  admin: '',
  custom: false,
};
test('station resolution prefers an exact code and never silently chooses a fuzzy station or ambiguous place', async () => {
  let geographicalLookups = 0;
  const dependencies = {
    searchStations: async () => [
      { code: 'AAA', name: 'Alpha' },
      { code: 'AAB', name: 'Alpha East' },
    ],
    geocode: async () => {
      geographicalLookups++;
      return [point, { ...point, id: 'other', lon: 73 }];
    },
    nearbyStations: async () => [
      {
        code: 'CCC',
        name: 'Nearby',
        lat: 23.01,
        lon: 72,
        distanceKm: 1.112,
        trains: 3,
      },
    ],
  };
  const signal = new AbortController().signal;
  expect(await resolveStation('aaa', signal, dependencies)).toMatchObject({
    kind: 'station',
    station: { code: 'AAA' },
  });
  expect(geographicalLookups).toBe(0);
  expect(await resolveStation('Landmark', signal, dependencies)).toMatchObject({
    kind: 'choose-place',
    places: [point, expect.any(Object)],
  });
  expect(
    await resolveStation('Landmark', signal, dependencies, point),
  ).toMatchObject({
    kind: 'station',
    station: { code: 'CCC' },
    nearby: { distanceKm: 1.112, radiusKm: 25, placeName: 'Contract landmark' },
  });
  expect(
    await resolveStation('Nowhere', signal, {
      ...dependencies,
      geocode: async () => [point],
      nearbyStations: async () => [],
    }),
  ).toMatchObject({ kind: 'clarify' });
});
