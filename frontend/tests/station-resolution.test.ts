import { test, expect, vi } from 'vitest';
import {
  rankStations,
  resolveStation,
  stationsNear,
} from '../src/features/railway/stationResolution';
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

const delhi = [
  { code: 'DEC', name: 'DELHI CANTT' },
  { code: 'DLI', name: 'DELHI' },
  { code: 'NDLS', name: 'NEW DELHI' },
  { code: 'NDLS', name: 'NEW DELHI' },
  { code: 'DLX', name: 'DEHLI ON SOUND' },
];
const sources = (stations: { code: string; name: string }[]) => ({
  searchStations: async () => stations,
  geocode: async () => [] as (typeof point)[],
  nearbyStations: async () => [],
});

test('a city name offers its distinct stations instead of silently choosing one or asking about places', async () => {
  let geocoded = 0;
  const result = await resolveStation('Delhi', new AbortController().signal, {
    ...sources(delhi),
    geocode: async () => {
      geocoded++;
      return [];
    },
  });
  expect(result).toMatchObject({ kind: 'choose-station' });
  expect(
    result.kind === 'choose-station' && result.stations.map((s) => s.code),
  ).toEqual(['DLI', 'DEC', 'NDLS']);
  expect(geocoded).toBe(0);
});

test('a typed station code is exact even when names also match', async () => {
  expect(
    await resolveStation('nzm', new AbortController().signal, {
      ...sources([
        { code: 'NZMX', name: 'NZM YARD' },
        { code: 'NZM', name: 'HAZRAT NIZAMUDDIN' },
      ]),
    }),
  ).toMatchObject({ kind: 'station', station: { code: 'NZM' } });
});

test('station suggestions are unique and rank code, whole name, then word matches', () => {
  expect(rankStations('Delhi', delhi).map((s) => s.code)).toEqual([
    'DLI',
    'DEC',
    'NDLS',
    'DLX',
  ]);
  expect(
    rankStations('ms', [
      { code: 'MSX', name: 'MS PURAM' },
      { code: 'MS', name: 'CHENNAI EGMORE' },
    ])[0].code,
  ).toBe('MS');
});

test('railway place lookup stays in India and merges repeated records of one city', async () => {
  const place = { ...point, name: 'Delhi', lat: 28.65, lon: 77.23 };
  const signal = new AbortController().signal;
  const places = [
    { ...place, id: 'us', countryCode: 'US', lat: 42.27, lon: -74.91 },
    { ...place, id: 'city' },
    { ...place, id: 'state', lat: 28.66, lon: 77.2 },
  ];
  const nearby = {
    code: 'DLI',
    name: 'DELHI',
    lat: 28.66,
    lon: 77.22,
    distanceKm: 1.5,
    trains: 90,
  };
  let searched: { lat: number } | null = null;
  expect(
    await resolveStation('Delhi', signal, {
      ...sources([]),
      geocode: async () => places,
      nearbyStations: async (p) => {
        searched = p;
        return [nearby];
      },
    }),
  ).toMatchObject({ kind: 'station', station: { code: 'DLI' } });
  expect(searched!.lat).toBe(28.65);
  expect(
    await resolveStation('Delhi', signal, {
      ...sources([]),
      geocode: async () => [places[0]],
    }),
  ).toMatchObject({ kind: 'clarify', message: expect.stringMatching(/India/) });
});

test('stations near a city include differently named terminals, busiest first', async () => {
  const signal = new AbortController().signal;
  const near = (code: string, name: string, trains: number) => ({
    code,
    name,
    trains,
    lat: 28.6,
    lon: 77.2,
    distanceKm: 5,
  });
  const result = await stationsNear('Delhi', signal, {
    ...sources([]),
    geocode: async () => [{ ...point, name: 'Delhi' }],
    nearbyStations: async () => [
      near('HALT', 'SMALL HALT', 2),
      near('NZM', 'HAZRAT NIZAMUDDIN', 120),
      near('ANVT', 'ANAND VIHAR TERMINAL', 110),
    ],
  });
  expect(
    result.kind === 'choose-station' && result.stations.map((s) => s.code),
  ).toEqual(['NZM', 'ANVT', 'HALT']);
});
