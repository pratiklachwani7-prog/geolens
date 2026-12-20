import { expect, it, vi } from 'vitest';
import { createLokoProvider } from '../src/features/railway/lokoProvider';
import { lokoSchedule } from './fixtures/loko';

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
