import type { Place, Point } from '../../domain/types';
import type { StationOption, NearbyStation } from './lokoProvider';

export type StationResolution =
  | {
      kind: 'station';
      station: StationOption;
      nearby?: { distanceKm: number; radiusKm: 25; placeName: string };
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

/** Exact identity first; no fuzzy first-result or session-catalog nearest guess. */
export async function resolveStation(
  query: string,
  signal: AbortSignal,
  sources: Sources,
  chosenPlace?: Place,
): Promise<StationResolution> {
  signal.throwIfAborted();
  if (!chosenPlace) {
    const options = await sources.searchStations(query, signal);
    signal.throwIfAborted();
    const exactCode = options.filter(
      (s) => normalized(s.code) === normalized(query),
    );
    const exactName = options.filter(
      (s) => normalized(s.name) === normalized(query),
    );
    const exact = [
      ...new Map(
        (exactCode.length ? exactCode : exactName).map((s) => [s.code, s]),
      ).values(),
    ];
    if (exact.length === 1) return { kind: 'station', station: exact[0] };
    if (exact.length > 1)
      return {
        kind: 'clarify',
        message:
          'Several stations share this name. Choose a station suggestion.',
      };
  }
  const places = chosenPlace
    ? [chosenPlace]
    : await sources.geocode(query, signal);
  signal.throwIfAborted();
  if (places.length > 1) return { kind: 'choose-place', places };
  if (!places.length)
    return {
      kind: 'clarify',
      message: 'Location not found. Choose a station name or code.',
    };
  const found = await sources.nearbyStations(places[0], signal);
  signal.throwIfAborted();
  if (!found.length)
    return {
      kind: 'clarify',
      message:
        'No eligible station found in Loko’s25km search coverage. Choose a station instead.',
    };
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
