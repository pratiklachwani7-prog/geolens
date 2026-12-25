import type { Place } from '../domain/types';

export type ProviderConfig = { photonUrl: string; tileUrl: string };
export const defaults: ProviderConfig = {
  photonUrl: 'https://photon.komoot.io/api/',
  tileUrl: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
};

export function readConfig(value: unknown): ProviderConfig {
  const result = { ...defaults };
  if (typeof value !== 'object' || value === null) return result;
  for (const key of ['photonUrl', 'tileUrl'] as const) {
    const candidate = (value as Record<string, unknown>)[key];
    if (typeof candidate !== 'string' || candidate.length > 2000) continue;
    try {
      const url = new URL(candidate);
      if (url.protocol === 'https:' && !url.username && !url.password)
        result[key] = candidate;
    } catch {
      /* Invalid config uses documented defaults. */
    }
  }
  return result;
}

type Fetcher = (input: string | URL, init?: RequestInit) => Promise<Response>;
const record = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x);
const string = (x: unknown, max = 500) =>
  typeof x === 'string' ? x.slice(0, max) : '';

export function normalizePhoton(data: unknown): Place[] {
  if (
    !record(data) ||
    data.type !== 'FeatureCollection' ||
    !Array.isArray(data.features)
  )
    throw new Error('Search provider returned invalid data.');
  const results: Place[] = [];
  for (const f of data.features.slice(0, 20)) {
    if (
      !record(f) ||
      !record(f.geometry) ||
      f.geometry.type !== 'Point' ||
      !Array.isArray(f.geometry.coordinates) ||
      !record(f.properties)
    )
      continue;
    const [lon, lat] = f.geometry.coordinates,
      p = f.properties;
    if (
      typeof lat !== 'number' ||
      typeof lon !== 'number' ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      Math.abs(lat) > 90 ||
      Math.abs(lon) > 180
    )
      continue;
    const name = string(p.name) || string(p.city) || string(p.street);
    if (!name.trim()) continue;
    const osmType = string(p.osm_type, 1),
      osmId =
        typeof p.osm_id === 'number' && Number.isSafeInteger(p.osm_id)
          ? p.osm_id
          : null;
    const place: Place = {
      id:
        osmType && osmId !== null
          ? `osm:${osmType}:${osmId}`
          : `photon:${lat}:${lon}`,
      name,
      lat,
      lon,
      kind:
        p.osm_key === 'railway' &&
        ['station', 'halt'].includes(String(p.osm_value))
          ? `railway_${p.osm_value}`
          : string(p.osm_value, 100) || string(p.type, 100) || 'place',
      admin: [p.street, p.city, p.district, p.state, p.country]
        .filter((v): v is string => typeof v === 'string' && v !== name)
        .map((v) => v.slice(0, 250))
        .join(', ')
        .slice(0, 1500),
      countryCode: string(p.countrycode, 3).toUpperCase(),
      custom: false,
      sequence: 0,
    };
    if (!results.some((r) => r.id === place.id)) results.push(place);
  }
  return results;
}

/** Manual queries only. No background retries/autocomplete; repeated queries use session memory. */
export function createGeocoder(
  endpoint: string,
  fetcher: Fetcher = fetch,
  now: () => number = Date.now,
) {
  const cache = new Map<string, Place[]>();
  let lastRequest = -Infinity;
  return async (
    query: string,
    signal: AbortSignal,
    waitForSlot = false,
  ): Promise<Place[]> => {
    const q = query.trim(),
      key = q.toLocaleLowerCase();
    if (!q || q.length > 250)
      throw new Error('Enter a location name between 1 and 250 characters.');
    signal.throwIfAborted();
    const cached = cache.get(key);
    if (cached) return cached.map((p) => ({ ...p }));
    while (waitForSlot && now() - lastRequest < 1200) {
      signal.throwIfAborted();
      await new Promise<void>((resolve, reject) => {
        const cancel = () => {
          clearTimeout(timer);
          reject(signal.reason);
        };
        const timer = setTimeout(
          () => {
            signal.removeEventListener('abort', cancel);
            resolve();
          },
          1200 - (now() - lastRequest),
        );
        signal.addEventListener('abort', cancel, { once: true });
      });
    }
    signal.throwIfAborted();
    if (now() - lastRequest < 1200)
      throw new Error('Please wait a moment before another search.');
    lastRequest = now();
    const url = new URL(endpoint);
    url.searchParams.set('q', q);
    url.searchParams.set('limit', '6');
    url.searchParams.set('lang', 'en');
    const response = await fetcher(url, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
      credentials: 'omit',
      headers: { Accept: 'application/json' },
      referrerPolicy: 'strict-origin-when-cross-origin',
    });
    if (!response.ok)
      throw new Error(
        response.status === 429
          ? 'Search provider is rate limiting requests. Please try later.'
          : `Search unavailable (${response.status}). Try again later or add coordinates.`,
      );
    const raw = await response.text();
    if (raw.length > 1_000_000)
      throw new Error('Search response exceeds safe size.');
    const results = normalizePhoton(JSON.parse(raw));
    signal.throwIfAborted();
    if (cache.size >= 100) cache.delete(cache.keys().next().value!);
    cache.set(key, results);
    return results.map((p) => ({ ...p }));
  };
}
