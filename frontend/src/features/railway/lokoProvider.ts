import { normalizeService } from './railway';
import type { RailwayService } from './railway';
import type { Point } from '../../domain/types';
import { distanceKm } from '../../domain/spatial';
export const LOKO_ID = 'loko';
export const LOKO_BASE = 'https://lokox.devh.in';
export type TrainOption = {
  number: string;
  name: string;
  fromCode?: string;
  toCode?: string;
  nearby?: boolean;
  journeyDate?: string;
  runsOnDate?: boolean;
};
export type StationOption = { code: string; name: string };
export type NearbyStation = StationOption &
  Point & { distanceKm: number; trains: number };
const finite = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' &&
  Number.isFinite(value) &&
  value >= min &&
  value <= max;
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error('Invalid Loko record.');
  return value as Record<string, unknown>;
}
function text(value: unknown, max = 160): string {
  if (typeof value !== 'string' || !value.trim() || value.length > max)
    throw new Error('Invalid Loko text.');
  return value.trim();
}
function numberId(value: unknown) {
  const n = text(value, 8);
  if (!/^\d{1,8}$/.test(n))
    throw new Error('Train number must remain a digit string.');
  return n;
}
function code(value: unknown) {
  const c = text(value, 16).toUpperCase();
  if (!/^[A-Z0-9]{1,16}$/.test(c))
    throw new Error('Invalid canonical station code.');
  return c;
}
async function schedule(
  value: unknown,
  expected: string,
): Promise<RailwayService> {
  const raw = record(value);
  if (numberId(raw.train_number) !== expected)
    throw new Error('Loko returned a different train number.');
  const stations = new Map<
    string,
    {
      id: string;
      code: string;
      name: string;
      lat: number | null;
      lon: number | null;
    }
  >();
  const stops = list(raw.stations, 1000)
    .filter((item) => record(item).is_stop !== false)
    .map((item, i) => {
      const s = record(item),
        c = code(s.code);
      if (s.is_stop !== true)
        throw new Error('Loko stop classification is unavailable.');
      if (
        typeof s.day !== 'number' ||
        !Number.isInteger(s.day) ||
        s.day < 1 ||
        s.day > 366
      )
        throw new Error('Invalid Loko service day.');
      const event = (v: unknown) =>
        v === null || v === undefined || v === ''
          ? null
          : { dayOffset: (s.day as number) - 1, time: text(v, 5) };
      const has =
        s.lat !== null &&
        s.lat !== undefined &&
        s.lng !== null &&
        s.lng !== undefined;
      const station = {
        id: 'IR:' + c,
        code: c,
        name: text(s.name),
        lat: has ? (s.lat as number) : null,
        lon: has ? (s.lng as number) : null,
      };
      const previous = stations.get(c);
      if (previous && JSON.stringify(previous) !== JSON.stringify(station))
        throw new Error('Conflicting repeated station data.');
      stations.set(c, station);
      return {
        sequence: i + 1,
        stationId: station.id,
        arrival: event(s.arr_time),
        departure: event(s.dep_time),
        distanceKm: s.distance_km ?? null,
      };
    });
  const runningDays =
    raw.running_days === undefined ? undefined : text(raw.running_days, 40);
  const payload = {
    serviceId: 'loko:' + expected,
    train: {
      id: 'IR:' + expected,
      number: expected,
      name: text(raw.train_name),
    },
    timezone: 'Asia/Kolkata',
    stations: [...stations.values()],
    stops,
  };
  const bytes = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(JSON.stringify([payload, runningDays])),
  );
  const version = [...new Uint8Array(bytes)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const retrievedAt = new Date().toISOString();
  const normalized = normalizeService(
    {
      ...payload,
      provenance: {
        sourceId: LOKO_ID,
        sourceUrl: 'https://loko.devh.in/docs',
        license: 'Loko client API terms; upstream sources unspecified',
        datasetVersion: 'loko-sha256:' + version,
        observedAt: retrievedAt.slice(0, 10),
        retrievedAt,
        kind: 'current',
      },
    },
    'loko',
  );
  return { ...normalized, ...(runningDays ? { runningDays } : {}) };
}
function list(value: unknown, max = 200): unknown[] {
  if (!Array.isArray(value) || value.length > max)
    throw new Error('Loko result budget exceeded or invalid list.');
  return value;
}
async function json(response: Response): Promise<unknown> {
  if (!response.ok)
    throw new Error(
      response.status === 429
        ? 'Loko rate limit reached. Wait before retrying.'
        : `Loko request failed (HTTP${response.status}). No fictional fallback.`,
    );
  if (Number(response.headers.get('content-length')) > 2_000_000)
    throw new Error('Loko response exceeds2MB.');
  const reader = response.body?.getReader();
  if (!reader) throw new Error('Empty Loko response.');
  const decoder = new TextDecoder();
  let size = 0,
    raw = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 2_000_000) throw new Error('Loko response exceeds2MB.');
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
    try {
      return JSON.parse(raw);
    } catch {
      // Loko refuses a request with HTTP 200 and plain text.
      throw new Error(
        'Loko did not accept this request. Saved trains are unaffected. Try again later; loko.devh.in/docs explains its access rules.',
      );
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}
export function createLokoProvider(fetcher: typeof fetch = fetch) {
  let pending = 0,
    nextStart = 0;
  let tail = Promise.resolve();
  async function request(path: string, signal: AbortSignal, body?: unknown) {
    signal.throwIfAborted();
    if (pending >= 4)
      throw new Error('Railway searches are busy. Please wait a moment.');
    pending++;
    const previous = tail;
    let release!: () => void;
    tail = new Promise<void>((resolve) => {
      release = resolve;
    });
    const combined = AbortSignal.any([signal, AbortSignal.timeout(15000)]);
    try {
      await previous;
      combined.throwIfAborted();
      const delay = Math.max(0, nextStart - Date.now());
      if (delay)
        await new Promise<void>((resolve, reject) => {
          const aborted = () => {
            clearTimeout(timer);
            reject(combined.reason);
          };
          const timer = setTimeout(() => {
            combined.removeEventListener('abort', aborted);
            resolve();
          }, delay);
          combined.addEventListener('abort', aborted, { once: true });
        });
      combined.throwIfAborted();
      nextStart = Date.now() + 400;
      const response = await fetcher(LOKO_BASE + path, {
        method: body === undefined ? 'GET' : 'POST',
        credentials: 'omit',
        cache: 'no-store',
        signal: combined,
        ...(body === undefined
          ? {}
          : {
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(body),
            }),
      });
      const result = await json(response);
      combined.throwIfAborted();
      return result;
    } finally {
      pending--;
      release();
    }
  }
  return {
    id: LOKO_ID,
    async searchTrains(
      query: string,
      signal: AbortSignal,
    ): Promise<TrainOption[]> {
      const q = text(query);
      const rows = list(
        await request(
          '/api/v1/search/train?q=' + encodeURIComponent(q),
          signal,
        ),
      );
      return rows
        .map((row) => {
          const entry = Object.entries(record(row));
          if (entry.length !== 1)
            throw new Error('Invalid Loko train search result.');
          return { number: numberId(entry[0][0]), name: text(entry[0][1]) };
        })
        .filter((row) => !/^\d+$/.test(q) || row.number === q)
        .slice(0, 50);
    },
    async loadService(number: string, signal: AbortSignal) {
      const n = numberId(number);
      return schedule(
        await request('/api/v1/train/schedule', signal, { train: n }),
        n,
      );
    },
    async searchStations(
      query: string,
      signal: AbortSignal,
    ): Promise<StationOption[]> {
      const rows = list(
        await request(
          '/api/v1/search/station?q=' + encodeURIComponent(text(query, 80)),
          signal,
        ),
      );
      return rows
        .map((row) => {
          const r = record(row);
          return { code: code(r.code), name: text(r.name) };
        })
        .slice(0, 50);
    },
    async nearbyStations(
      point: Point,
      signal: AbortSignal,
    ): Promise<NearbyStation[]> {
      if (!finite(point.lat, -90, 90) || !finite(point.lon, -180, 180))
        throw new Error('Invalid place coordinates.');
      const raw = record(
        await request(
          `/api/v1/stations/near?lat=${point.lat}&lng=${point.lon}&radius_km=25&min_trains=1&limit=50`,
          signal,
        ),
      );
      if (
        raw.lat !== point.lat ||
        raw.lng !== point.lon ||
        raw.radius_km !== 25 ||
        !finite(raw.count, 0, 100000) ||
        !Number.isInteger(raw.count)
      )
        throw new Error('Nearby station coverage does not match this place.');
      const rows = list(raw.stations, 50);
      if (raw.count < rows.length)
        throw new Error('Invalid nearby station coverage count.');
      const seen = new Set<string>();
      return rows
        .map((value) => {
          const row = record(value),
            c = code(row.code);
          if (seen.has(c))
            throw new Error('Conflicting nearby station identities.');
          seen.add(c);
          if (!finite(row.lat, -90, 90) || !finite(row.lng, -180, 180))
            throw new Error(
              'Nearby station coordinates are unavailable. Choose a station instead.',
            );
          if (
            !finite(row.trains, 0, 100000) ||
            !Number.isInteger(row.trains) ||
            !finite(row.distance_km, 0, 26)
          )
            throw new Error(
              'Nearby station eligibility or distance is unavailable.',
            );
          const station = {
            code: c,
            name: text(row.name),
            lat: row.lat,
            lon: row.lng,
            trains: row.trains,
          };
          return { ...station, distanceKm: distanceKm(point, station) };
        })
        .filter((s) => s.trains > 0 && s.distanceKm <= 25)
        .sort(
          (a, b) => a.distanceKm - b.distanceKm || a.code.localeCompare(b.code),
        );
    },
    async findTrains(
      from: string,
      to: string,
      date: string,
      signal: AbortSignal,
    ): Promise<TrainOption[]> {
      const f = code(from),
        t = code(to);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !Number.isFinite(Date.parse(date + 'T00:00:00Z')) ||
        new Date(date + 'T00:00:00Z').toISOString().slice(0, 10) !== date
      )
        throw new Error('Choose a valid journey date.');
      const raw = record(
        await request('/api/v1/search/route', signal, { from: f, to: t, date }),
      );
      if (raw.from !== f || raw.to !== t || raw.date !== date)
        throw new Error('Loko returned a different station/date query.');
      return list(raw.trains, 500)
        .map((row) => {
          const r = record(row),
            fromCode = code(record(r.from_stop).stn_code),
            toCode = code(record(r.to_stop).stn_code);
          if (r.runs_today !== undefined && typeof r.runs_today !== 'boolean')
            throw new Error('Invalid operation-date flag.');
          return {
            number: numberId(r.number),
            name: text(r.name),
            fromCode,
            toCode,
            nearby: fromCode !== f || toCode !== t,
            journeyDate: date,
            ...(typeof r.runs_today === 'boolean'
              ? { runsOnDate: r.runs_today }
              : {}),
          };
        })
        .sort(
          (a, b) =>
            Number(a.runsOnDate === false) - Number(b.runsOnDate === false) ||
            Number(a.nearby) - Number(b.nearby),
        );
    },
  };
}
export const lokoProvider = createLokoProvider();
