import { expect, it } from 'vitest';
import { normalizeService } from '../src/features/railway/railway';
import { createSyntheticProvider } from './fixtures/syntheticProvider';
import {
  searchServices,
  searchRailway,
  stationChoices,
} from '../src/features/railway/provider';
import { initialWorkspace, restoreWorkspace } from '../src/domain/workspace';
import {
  addTrainLayer,
  updateTrainLayer,
  railwayMap,
  compareTrains,
} from '../src/features/railway/layers';

it('preserves independent station role styles and shared memberships without fabricating major-stop metadata', () => {
  const service = normalizeService(serviceInput());
  let w = addTrainLayer(
    initialWorkspace(),
    { service, fromSequence: 1, toSequence: 4 },
    'one',
  );
  w = addTrainLayer(w, { service, fromSequence: 1, toSequence: 3 }, 'two');
  const stationStyle = {
    visibility: 'all',
    labels: 'none',
    terminal: { shape: 'square', size: 28, color: '#ad394b' },
    intermediate: { shape: 'circle', size: 14 },
    shared: { shape: 'diamond', size: 30, color: '#147d70' },
  } as const;
  const styled = updateTrainLayer(w, 'one', { stationStyle });
  expect(restoreWorkspace(JSON.stringify(styled)).workspace).toEqual(styled);
  expect(styled.railwayLayers![1]).toEqual(w.railwayLayers![1]);
  const view = railwayMap(styled.railwayLayers!, [service]);
  expect(view.stationStyles.get('rail:SYN:A')).toHaveLength(2);
  expect(view.stationStyles.get('rail:SYN:A')![0]).toMatchObject({
    style: stationStyle,
    terminal: true,
  });
  expect(() =>
    updateTrainLayer(w, 'one', {
      stationStyle: { ...stationStyle, visibility: 'major' as 'all' },
    }),
  ).toThrow();
});

it('persists independent route patterns width opacity and casing without altering reference identity or another train', () => {
  const service = normalizeService(serviceInput());
  let w = addTrainLayer(
    initialWorkspace(),
    { service, fromSequence: 1, toSequence: 4 },
    'one',
  );
  w = addTrainLayer(w, { service, fromSequence: 1, toSequence: 3 }, 'two');
  const before = w.railwayLayers![1];
  const styled = updateTrainLayer(w, 'one', {
    routeStyle: { pattern: 'dash-dot', width: 7, opacity: 0.4, casing: true },
  });
  expect(styled.railwayLayers![1]).toEqual(before);
  expect(restoreWorkspace(JSON.stringify(styled)).workspace).toEqual(styled);
  const line = railwayMap(styled.railwayLayers!, [service]).layers[0];
  expect(line).toMatchObject({
    width: 7,
    lineOpacity: 0.4,
    dashPattern: '12 5 2 5',
    casing: true,
  });
  expect(() =>
    updateTrainLayer(w, 'one', {
      routeStyle: { pattern: 'solid', width: 500, opacity: 1, casing: false },
    }),
  ).toThrow();
});

it('allocates new train colors around existing place and group choices without changing those choices', () => {
  const w = initialWorkspace();
  w.groups = [
    {
      id: 'a',
      name: 'Existing',
      color: '#147d70',
      pointIds: [],
      visible: true,
    },
  ];
  const service = normalizeService(serviceInput());
  const next = addTrainLayer(
    w,
    { service, fromSequence: 1, toSequence: 4 },
    'new',
  );
  expect(next.railwayLayers![0].color).not.toBe('#147d70');
  expect(next.groups).toEqual(w.groups);
});

it('withholds common/different station claims when a selected timetable is unavailable', () => {
  const service = normalizeService(serviceInput());
  const w = addTrainLayer(
    initialWorkspace(),
    {
      service,
      fromSequence: 1,
      toSequence: 4,
    },
    'known',
  );
  const known = w.railwayLayers![0];
  const result = compareTrains(
    [known, { ...known, id: 'stale', catalogVersion: 'unavailable' }],
    [service],
  );
  expect(result.unavailableLayerIds).toEqual(['stale']);
  expect(result.complete).toBe(false);
  expect(result.services).toHaveLength(1);
  expect(result.commonStationIds).toEqual([]);
  expect(result.differentStationIds).toEqual([]);
});

it('does not bridge over a missing-coordinate intermediate stop', () => {
  const raw = serviceInput();
  raw.stations.push({
    id: 'SYN:D',
    code: 'SYN_D',
    name: 'Synthetic Delta',
    lat: 23.5,
    lon: 72.5,
  });
  raw.stops.push({
    sequence: 5,
    stationId: 'SYN:D',
    arrival: { dayOffset: 1, time: '01:30' },
    departure: null,
    distanceKm: 50,
  });
  const service = normalizeService(raw),
    w = addTrainLayer(initialWorkspace(), {
      service,
      fromSequence: 1,
      toSequence: 5,
    });
  const map = railwayMap(w.railwayLayers ?? [], [service]);
  expect(map.stations).toHaveLength(3);
  expect(map.layers.map((layer) => layer.points.map((p) => p.id))).toEqual([
    ['rail:SYN:A', 'rail:SYN:B', 'rail:SYN:A'],
  ]);
});
it('aborts an in-flight provider response even when that provider completes later', async () => {
  let release: (value: unknown[]) => void = () => {};
  const pending = new Promise<unknown[]>((resolve) => {
    release = resolve;
  });
  const controller = new AbortController();
  const request = searchRailway(
    { id: 'delayed', load: () => pending },
    { kind: 'train', text: 'loop' },
    controller.signal,
  );
  controller.abort();
  await expect(request).rejects.toThrow();
  release([serviceInput()]);
});
it.each([
  { accuracyLevel: 3 },
  { accuracyLevel: 4 },
  { color: 'url(evil)' },
  { fromSequence: 4, toSequence: 1 },
  { visible: 'true' },
])('rejects invalid imported railway state %j', (changes) => {
  const service = normalizeService(serviceInput()),
    w = addTrainLayer(initialWorkspace(), {
      service,
      fromSequence: 1,
      toSequence: 4,
    });
  expect(
    restoreWorkspace(
      JSON.stringify({
        ...w,
        railwayLayers: w.railwayLayers!.map((l) => ({ ...l, ...changes })),
      }),
    ).warning,
  ).not.toBe('');
});
it('does not let the synthetic adapter load undeclared historical data', async () => {
  const provider = createSyntheticProvider(
    async () =>
      new Response(
        JSON.stringify([
          {
            ...serviceInput(),
            provenance: { ...serviceInput().provenance, kind: 'historical' },
          },
        ]),
      ),
    '/fixture',
  );
  await expect(provider.load(new AbortController().signal)).rejects.toThrow(
    /fictional/,
  );
});

export function serviceInput() {
  return {
    serviceId: 'synthetic:loop',
    train: {
      id: 'synthetic:train',
      number: '90001',
      name: 'Synthetic Loop Demonstration',
    },
    timezone: 'Asia/Kolkata',
    provenance: {
      sourceId: 'geolens-synthetic',
      sourceUrl: null,
      license: 'MIT',
      datasetVersion: 'fixture-2',
      observedAt: '2026-12-20',
      kind: 'synthetic',
    },
    stations: [
      { id: 'SYN:A', code: 'SYN_A', name: 'Synthetic Alpha', lat: 23, lon: 72 },
      {
        id: 'SYN:B',
        code: 'SYN_B',
        name: 'Synthetic Beta',
        lat: 23.1,
        lon: 72.1,
      },
      {
        id: 'SYN:C',
        code: 'SYN_C',
        name: 'Synthetic Alpha Junction',
        lat: null,
        lon: null,
      },
    ],
    stops: [
      {
        sequence: 1,
        stationId: 'SYN:A',
        arrival: null,
        departure: { dayOffset: 0, time: '23:50' },
        distanceKm: 0,
      },
      {
        sequence: 2,
        stationId: 'SYN:B',
        arrival: { dayOffset: 1, time: '00:10' },
        departure: { dayOffset: 1, time: '00:15' },
        distanceKm: 12,
      },
      {
        sequence: 3,
        stationId: 'SYN:A',
        arrival: { dayOffset: 1, time: '00:40' },
        departure: { dayOffset: 1, time: '00:45' },
        distanceKm: 25,
      },
      {
        sequence: 4,
        stationId: 'SYN:C',
        arrival: { dayOffset: 1, time: '01:00' },
        departure: null,
        distanceKm: 35,
      },
    ],
  };
}
it('preserves an explicit unavailable coordinate and never invents its map position', () => {
  const s = normalizeService(serviceInput());
  expect(s.stations[2]).toMatchObject({ lat: null, lon: null });
  expect(s.stops.map((stop) => stop.stationId)).toEqual([
    'SYN:A',
    'SYN:B',
    'SYN:A',
    'SYN:C',
  ]);
  const raw = serviceInput();
  raw.stations[2].lat = 23;
  expect(() => normalizeService(raw)).toThrow(/coordinate/);
});
it('searches exact numbers, partial names and ordered repeated station occurrences', () => {
  const a = normalizeService(serviceInput()),
    b = normalizeService({ ...serviceInput(), serviceId: 'synthetic:second' });
  expect(
    searchServices([a, b], { kind: 'train', text: '90001' }).matches,
  ).toHaveLength(2);
  expect(
    searchServices([a], { kind: 'train', text: 'loop' }).matches,
  ).toHaveLength(1);
  expect(
    searchServices([a], { kind: 'train', text: 'LOOP' }).matches,
  ).toHaveLength(1);
  expect(
    searchServices([a], { kind: 'train', text: '900' }).matches,
  ).toHaveLength(0);
  expect(
    searchServices([a], {
      kind: 'stations',
      fromId: 'SYN:A',
      toId: 'SYN:A',
    }).matches.map((m) => [m.fromSequence, m.toSequence]),
  ).toEqual([[1, 3]]);
  expect(
    searchServices([a], {
      kind: 'stations',
      fromId: 'SYN:B',
      toId: 'SYN:A',
    }).matches.map((m) => [m.fromSequence, m.toSequence]),
  ).toEqual([[2, 3]]);
  expect(
    searchServices([a], { kind: 'stations', fromId: 'SYN:C', toId: 'SYN:B' })
      .matches,
  ).toHaveLength(0);
  expect(
    stationChoices([a])
      .filter((s) => s.name.includes('Alpha'))
      .map((s) => s.code),
  ).toEqual(['SYN_A', 'SYN_C']);
});
it('propagates provider failure/abort and rejects oversized unapproved data', async () => {
  const query = { kind: 'train' as const, text: 'loop' };
  await expect(
    searchRailway(
      {
        id: 'failed',
        load: async () => {
          throw new Error('Provider unavailable');
        },
      },
      query,
      new AbortController().signal,
    ),
  ).rejects.toThrow(/unavailable/);
  const controller = new AbortController();
  controller.abort();
  await expect(
    searchRailway(
      { id: 'demo', load: async () => [serviceInput()] },
      query,
      controller.signal,
    ),
  ).rejects.toThrow(/abort/i);
  await expect(
    searchRailway(
      {
        id: 'unapproved',
        load: async () => [
          {
            ...serviceInput(),
            provenance: { ...serviceInput().provenance, kind: 'current' },
          },
        ],
      },
      query,
      new AbortController().signal,
    ),
  ).rejects.toThrow(/current/i);
  const result = searchServices(
    Array.from({ length: 60 }, (_, i) =>
      normalizeService({ ...serviceInput(), serviceId: `synthetic:${i}` }),
    ),
    query,
  );
  expect(result.total).toBe(60);
  expect(result.matches).toHaveLength(50);
  expect(result.capped).toBe(true);
});
it('keeps multiple services independent, deduplicates shared stations, breaks missing-coordinate routes and persists references', () => {
  const a = normalizeService(serviceInput()),
    b = normalizeService({ ...serviceInput(), serviceId: 'synthetic:second' });
  let w = addTrainLayer(
    initialWorkspace(),
    { service: a, fromSequence: 1, toSequence: 4 },
    'first',
  );
  w = addTrainLayer(
    w,
    { service: b, fromSequence: 1, toSequence: 3 },
    'second',
  );
  const map = railwayMap(w.railwayLayers ?? [], [a, b]);
  expect(map.stations).toHaveLength(2);
  expect(map.missing).toBe(1);
  expect(
    map.layers.every((layer) =>
      layer.points.every((p) => p.lat !== null && p.lon !== null),
    ),
  ).toBe(true);
  const compare = compareTrains(w.railwayLayers ?? [], [a, b]);
  expect(compare.commonStationIds).toEqual(['SYN:A', 'SYN:B']);
  expect(compare.services[0].durationMinutes).toBe(70);
  expect(compare.services[0].scheduledDistanceKm).toBe(35);
  const round = restoreWorkspace(JSON.stringify(w));
  expect(round.warning).toBe('');
  expect(round.workspace.railwayLayers).toHaveLength(2);
  expect(JSON.stringify(round.workspace.railwayLayers)).not.toContain(
    'stations',
  );
  expect(JSON.stringify(round.workspace.railwayLayers)).not.toContain(
    'arrivalMinutes',
  );
  const stale = {
    ...w,
    railwayLayers: w.railwayLayers?.map((layer) => ({
      ...layer,
      catalogVersion: 'old-fixture',
    })),
  };
  expect(restoreWorkspace(JSON.stringify(stale)).warning).toBe('');
  expect(
    railwayMap(stale.railwayLayers ?? [], [a, b]).unavailable,
  ).toHaveLength(2);
});
