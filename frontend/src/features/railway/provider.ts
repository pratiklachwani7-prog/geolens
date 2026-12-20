import { normalizeService } from './railway';
import type { RailwayService, RailwayStation } from './railway';

export type RailwayQuery =
  | { kind: 'train'; text: string }
  | { kind: 'stations'; fromId: string; toId: string };
export type RailwayMatch = {
  service: RailwayService;
  fromSequence: number;
  toSequence: number;
  journeyDate?: string;
};
export type RailwaySearchResult = {
  matches: RailwayMatch[];
  total: number;
  capped: boolean;
};
export type RailwayProvider = {
  id: string;
  load: (signal: AbortSignal) => Promise<unknown[]>;
};
export const MAX_RAILWAY_RESULTS = 50;
export function stationChoices(
  services: readonly RailwayService[],
): RailwayStation[] {
  const stations = new Map<string, RailwayStation>(),
    codes = new Map<string, string>();
  for (const service of services)
    for (const station of service.stations) {
      const previous = stations.get(station.id),
        previousCode = codes.get(station.code.toUpperCase());
      if (
        (previous && JSON.stringify(previous) !== JSON.stringify(station)) ||
        (previousCode && previousCode !== station.id)
      )
        throw new Error('Conflicting canonical station records.');
      stations.set(station.id, station);
      codes.set(station.code.toUpperCase(), station.id);
    }
  return [...stations.values()].sort(
    (a, b) => a.name.localeCompare(b.name) || a.code.localeCompare(b.code),
  );
}
/** O(stops + retained results), preserves every ordered occurrence, including loops. */
export function searchServices(
  services: readonly RailwayService[],
  query: RailwayQuery,
): RailwaySearchResult {
  if (
    services.length > 200 ||
    services.reduce((n, s) => n + s.stops.length, 0) > 10000
  )
    throw new Error('Railway catalog exceeds its bounded service/stop budget.');
  let total = 0;
  const matches: RailwayMatch[] = [];
  const add = (
    service: RailwayService,
    fromSequence: number,
    toSequence: number,
  ) => {
    total++;
    if (matches.length < MAX_RAILWAY_RESULTS)
      matches.push({ service, fromSequence, toSequence });
  };
  if (query.kind === 'train') {
    const text = query.text.trim();
    if (!text || text.length > 160)
      throw new Error('Enter a train number or name of1–160characters.');
    const numeric = /^\d+$/.test(text),
      needle = text.toLocaleLowerCase();
    for (const service of services)
      if (
        numeric
          ? service.train.number === text
          : service.train.name.toLocaleLowerCase().includes(needle)
      )
        add(service, service.stops[0].sequence, service.stops.at(-1)!.sequence);
  } else {
    const known = new Set(stationChoices(services).map((s) => s.id));
    if (!known.has(query.fromId) || !known.has(query.toId))
      throw new Error('Select canonical source and destination stations.');
    for (const service of services) {
      const previous: number[] = [];
      for (const stop of service.stops) {
        if (stop.stationId === query.toId) {
          const count = previous.length;
          total += count;
          for (
            let i = 0;
            i < count && matches.length < MAX_RAILWAY_RESULTS;
            i++
          )
            matches.push({
              service,
              fromSequence: previous[i],
              toSequence: stop.sequence,
            });
        }
        if (stop.stationId === query.fromId) previous.push(stop.sequence);
      }
    }
  }
  return { matches, total, capped: total > MAX_RAILWAY_RESULTS };
}
export async function searchRailway(
  provider: RailwayProvider,
  query: RailwayQuery,
  signal: AbortSignal,
): Promise<RailwaySearchResult> {
  const services = await loadRailwayServices(provider, signal);
  return searchServices(services, query);
}
export async function loadRailwayServices(
  provider: RailwayProvider,
  signal: AbortSignal,
): Promise<RailwayService[]> {
  if (signal.aborted) throw new DOMException('Search aborted', 'AbortError');
  const combined = AbortSignal.any([signal, AbortSignal.timeout(10000)]);
  const raw = await new Promise<unknown[]>((resolve, reject) => {
    const aborted = () =>
      reject(
        combined.reason ?? new DOMException('Search aborted', 'AbortError'),
      );
    combined.addEventListener('abort', aborted, { once: true });
    Promise.resolve()
      .then(() => provider.load(combined))
      .then(resolve, reject)
      .finally(() => combined.removeEventListener('abort', aborted));
  });
  if (combined.aborted) throw combined.reason;
  if (
    !Array.isArray(raw) ||
    raw.length > 200 ||
    JSON.stringify(raw).length > 2_000_000
  )
    throw new Error('Railway provider response exceeds2MB/200service budget.');
  const services = raw.map((value) => normalizeService(value));
  stationChoices(services);
  return services;
}
