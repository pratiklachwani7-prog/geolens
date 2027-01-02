import type { Place, Point } from '../../domain/types';
import type { StationOption, NearbyStation } from './lokoProvider';
import { distanceKm } from '../../domain/spatial';

export type StationResolution =
  | {
      kind: 'station';
      station: StationOption;
      nearby?: { distanceKm: number; radiusKm: 25; placeName: string };
    }
  | {
      kind: 'choose-station';
      stations: (StationOption & { distanceKm?: number })[];
      placeName?: string;
    }
  | { kind: 'choose-place'; places: Place[] }
  | { kind: 'clarify'; message: string };
type Sources = {
  searchStations: (
    query: string,
    signal: AbortSignal,
  ) => Promise<StationOption[]>;
  geocode: (query: string, signal: AbortSignal) => Promise<Place[]>;
  nearbyStations: (
    point: Point,
    signal: AbortSignal,
  ) => Promise<NearbyStation[]>;
};
const normalized = (value: string) =>
  value.normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase();

/** 0 code, 1 whole name, 2 name begins, 3 a word begins, 4 provider's looser match. */
function rank(query: string, station: StationOption) {
  const q = normalized(query),
    name = normalized(station.name);
  if (normalized(station.code) === q) return 0;
  if (name === q) return 1;
  if (name.startsWith(q)) return 2;
  return ` ${name}`.includes(` ${q}`) ? 3 : 4;
}

/** One entry per station code; equally good matches keep the provider's order. */
export function rankStations(query: string, options: StationOption[]) {
  return [...new Map(options.map((s) => [s.code, s])).values()]
    .map((station) => ({ station, rank: rank(query, station) }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ station }) => station);
}

/** Railway search covers India. Repeated records of one place within the
    25km station radius lead to the same stations, so only the first is kept. */
async function indianPlaces(
  query: string,
  signal: AbortSignal,
  sources: Sources,
) {
  const places: Place[] = [];
  for (const place of await sources.geocode(query, signal))
    if (
      place.countryCode === 'IN' &&
      !places.some(
        (p) =>
          normalized(p.name) === normalized(place.name) &&
          distanceKm(p, place) <= 25,
      )
    )
      places.push(place);
  signal.throwIfAborted();
  return places;
}

const placeMissing: StationResolution = {
  kind: 'clarify',
  message: 'No matching place in India. Choose a station name or code.',
};
const stationsMissing: StationResolution = {
  kind: 'clarify',
  message:
    'No eligible station found in Loko’s25km search coverage. Choose a station instead.',
};

/** Terminals serving a city often carry other names, so list them by traffic. */
export async function stationsNear(
  query: string,
  signal: AbortSignal,
  sources: Sources,
): Promise<StationResolution> {
  const places = await indianPlaces(query, signal, sources);
  if (!places.length) return placeMissing;
  const found = await sources.nearbyStations(places[0], signal);
  signal.throwIfAborted();
  if (!found.length) return stationsMissing;
  return {
    kind: 'choose-station',
    placeName: places[0].name,
    stations: [...found].sort((a, b) => b.trains - a.trains).slice(0, 12),
  };
}

/** Exact identity first; no fuzzy first-result or session-catalog nearest guess. */
export async function resolveStation(
  query: string,
  signal: AbortSignal,
  sources: Sources,
  chosenPlace?: Place,
): Promise<StationResolution> {
  signal.throwIfAborted();
  if (!chosenPlace) {
    const options = rankStations(
      query,
      await sources.searchStations(query, signal),
    );
    signal.throwIfAborted();
    const matching = options.filter((s) => rank(query, s) < 4);
    if (matching.length && rank(query, matching[0]) === 0)
      return { kind: 'station', station: matching[0] };
    if (matching.length === 1 && rank(query, matching[0]) === 1)
      return { kind: 'station', station: matching[0] };
    if (matching.length)
      return { kind: 'choose-station', stations: matching.slice(0, 12) };
  }
  const places = chosenPlace
    ? [chosenPlace]
    : await indianPlaces(query, signal, sources);
  if (places.length > 1) return { kind: 'choose-place', places };
  if (!places.length) return placeMissing;
  const found = await sources.nearbyStations(places[0], signal);
  signal.throwIfAborted();
  if (!found.length) return stationsMissing;
  return {
    kind: 'station',
    station: found[0],
    nearby: {
      distanceKm: found[0].distanceKm,
      radiusKm: 25,
      placeName: places[0].name,
    },
  };
}
