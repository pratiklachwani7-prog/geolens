import { expect, it, vi } from 'vitest';
import { createLokoProvider } from '../src/features/railway/lokoProvider';
import { lokoSchedule } from './fixtures/loko';

it('validates bounded nearby coverage and calculates distances from station coordinates instead of trusting order', async () => {
  const raw = {
    lat: 23,
    lng: 72,
    radius_km: 25,
    count: 2,
    stations: [
      {
        code: 'FAR',
        name: 'Farther fixture',
        lat: 23.05,
        lng: 72,
        distance_km: 5.56,
        trains: 2,
      },
      {
        code: 'NEAR',
        name: 'Nearest fixture',
        lat: 23.01,
        lng: 72,
        distance_km: 1.11,
        trains: 1,
      },
    ],
  };
  let request = '';
  const provider = createLokoProvider(async (url) => {
    request = String(url);
    return new Response(JSON.stringify(raw));
  });
  const found = await provider.nearbyStations(
    { lat: 23, lon: 72 },
    new AbortController().signal,
  );
  expect(found.map((s) => s.code)).toEqual(['NEAR', 'FAR']);
  expect(found[0].distanceKm).toBeCloseTo(1.112, 2);
  expect(request).toContain('radius_km=25&min_trains=1&limit=50');
  raw.stations[1].lat = null as unknown as number;
  await expect(
    provider.nearbyStations({ lat: 23, lon: 72 }, new AbortController().signal),
  ).rejects.toThrow(/coordinates/);
});

it('serializes simultaneous station enquiries and never transmits a cancelled queued query', async () => {
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  const calls: string[] = [];
  const provider = createLokoProvider(async (url) => {
    calls.push(String(url));
    await held;
    return new Response('[]');
  });
  const first = provider.searchStations('first', new AbortController().signal);
  const queued = provider
    .searchStations('second', new AbortController().signal)
    .then(
      (value) => ({ value }),
      (error) => ({ error }),
    );
  const abort = new AbortController();
  const second = provider.searchStations('obsolete', abort.signal);
  const rejection = expect(second).rejects.toThrow();
  abort.abort();
  release();
  await first;
  await rejection;
  expect(await queued).toEqual({ value: [] });
  expect(calls).toEqual([
    'https://lokox.devh.in/api/v1/search/station?q=first',
    'https://lokox.devh.in/api/v1/search/station?q=second',
  ]);
});

it.each([429, 500])(
  'keeps provider HTTP%s failures visible without fabricated results',
  async (status) => {
    const provider = createLokoProvider(
      async () => new Response('unavailable', { status }),
    );
    await expect(
      provider.searchTrains('invalid', new AbortController().signal),
    ).rejects.toThrow(status === 429 ? /rate limit/ : /HTTP500/);
  },
);
it('rejects oversized responses and a mismatched schedule identity', async () => {
  await expect(
    createLokoProvider(
      async () =>
        new Response('[]', { headers: { 'content-length': '2000001' } }),
    ).searchTrains('test', new AbortController().signal),
  ).rejects.toThrow(/2MB/);
  await expect(
    createLokoProvider(
      async () => new Response(JSON.stringify(lokoSchedule('00008'))),
    ).loadService('00007', new AbortController().signal),
  ).rejects.toThrow(/different train/);
});
it('preserves missing coordinates and rejects malformed scheduled clocks rather than inventing values', async () => {
  const raw = lokoSchedule();
  raw.stations[1].lat = null as unknown as number;
  raw.stations[1].lng = null as unknown as number;
  const service = await createLokoProvider(
    async () => new Response(JSON.stringify(raw)),
  ).loadService('00007', new AbortController().signal);
  expect(service.stations[1]).toMatchObject({ lat: null, lon: null });
  raw.stations[1].arr_time = '99:99';
  await expect(
    createLokoProvider(
      async () => new Response(JSON.stringify(raw)),
    ).loadService('00007', new AbortController().signal),
  ).rejects.toThrow(/clock/);
});
it('spaces provider requests and cancels a waiting request before transmitting it', async () => {
  vi.useFakeTimers();
  try {
    let calls = 0;
    const provider = createLokoProvider(async () => {
      calls++;
      return new Response('[]');
    });
    await provider.searchTrains('one', new AbortController().signal);
    const controller = new AbortController();
    const next = provider.searchTrains('two', controller.signal);
    const rejected = expect(next).rejects.toThrow();
    await vi.advanceTimersByTimeAsync(399);
    expect(calls).toBe(1);
    controller.abort();
    await rejected;
    expect(calls).toBe(1);
  } finally {
    vi.useRealTimers();
  }
});

it('returns canonical station choices and distinguishes actual nearby journey endpoints from whole-train terminals', async () => {
  const provider = createLokoProvider(
    async (url) =>
      new Response(
        JSON.stringify(
          String(url).includes('search/station')
            ? [
                { code: 'AAA', name: 'Contract Alpha' },
                { code: 'AAB', name: 'Contract Alpha East' },
              ]
            : {
                from: 'AAA',
                to: 'CCC',
                date: '2026-12-22',
                count: 1,
                trains: [
                  {
                    number: '00007',
                    name: 'Contract fixture',
                    from_code: 'ZZZ',
                    to_code: 'XXX',
                    from_stop: { stn_code: 'AAA' },
                    to_stop: { stn_code: 'CCD' },
                    runs_today: true,
                  },
                ],
              },
        ),
      ),
  );
  expect(
    await provider.searchStations('Alpha', new AbortController().signal),
  ).toEqual([
    { code: 'AAA', name: 'Contract Alpha' },
    { code: 'AAB', name: 'Contract Alpha East' },
  ]);
  expect(
    await provider.findTrains(
      'AAA',
      'CCC',
      '2026-12-22',
      new AbortController().signal,
    ),
  ).toEqual([
    {
      number: '00007',
      name: 'Contract fixture',
      fromCode: 'AAA',
      toCode: 'CCD',
      nearby: true,
      journeyDate: '2026-12-22',
      runsOnDate: true,
    },
  ]);
});

it('normalizes provider day1/overnight loops into canonical scheduled occurrences and versions content independently of retrieval time', async () => {
  const provider = createLokoProvider(
    async () => new Response(JSON.stringify(lokoSchedule())),
  );
  const first = await provider.loadService(
    '00007',
    new AbortController().signal,
  );
  expect(first.stops.map((s) => s.stationId)).toEqual([
    'IR:AAA',
    'IR:BBB',
    'IR:AAA',
    'IR:CCC',
  ]);
  expect(first.stops[0].arrivalMinutes).toBeNull();
  expect(first.stops[1].arrivalMinutes).toBe(1450);
  expect(first.stops.at(-1)?.departureMinutes).toBeNull();
  expect(first.stations).toHaveLength(3);
  expect(first.runningDays).toBe('1010101');
  expect(first.provenance.kind).toBe('current');
  expect(first.provenance.retrievedAt).toMatch(/^\d{4}-\d\d-\d\dT/);
  const second = await provider.loadService(
    '00007',
    new AbortController().signal,
  );
  expect(second.provenance.datasetVersion).toBe(
    first.provenance.datasetVersion,
  );
});

it('uses documented real-provider search and preserves exact leading-zero identity without accepting fuzzy numeric neighbors', async () => {
  const requests: { url: string; credentials?: RequestCredentials }[] = [];
  const provider = createLokoProvider(async (url, init) => {
    requests.push({ url: String(url), credentials: init?.credentials });
    return new Response(
      JSON.stringify([
        { '00007': 'Contract fixture seven' },
        { '00008': 'Contract fixture eight' },
      ]),
    );
  });
  expect(
    await provider.searchTrains('00007', new AbortController().signal),
  ).toEqual([{ number: '00007', name: 'Contract fixture seven' }]);
  expect(requests).toEqual([
    {
      url: 'https://lokox.devh.in/api/v1/search/train?q=00007',
      credentials: 'omit',
    },
  ]);
});

it('a refused request is explained instead of leaking a JSON parser error', async () => {
  const provider = createLokoProvider(
    async () =>
      new Response('Have a nice day!\nBlocked? See the documentation.', {
        headers: { 'Content-Type': 'text/plain' },
      }),
  );
  await expect(
    provider.searchStations('Delhi', new AbortController().signal),
  ).rejects.toThrow(/Loko did not accept this request/);
});

it('route results keep every returned train, running and exact-station services first', async () => {
  const stop = (stn_code: string) => ({ stn_code });
  const train = (i: number, to: string, runs_today: boolean) => ({
    number: String(10000 + i),
    name: `Contract ${i}`,
    from_stop: stop('MAS'),
    to_stop: stop(to),
    runs_today,
  });
  const trains = [
    ...Array.from({ length: 60 }, (_, i) => train(i, 'NZM', false)),
    train(60, 'NDLS', true),
    train(61, 'NZM', true),
  ];
  const provider = createLokoProvider(async () =>
    Response.json({ from: 'MAS', to: 'NZM', date: '2026-12-29', trains }),
  );
  const found = await provider.findTrains(
    'MAS',
    'NZM',
    '2026-12-29',
    new AbortController().signal,
  );
  expect(found).toHaveLength(62);
  expect(found.slice(0, 2).map((t) => t.number)).toEqual(['10061', '10060']);
});
