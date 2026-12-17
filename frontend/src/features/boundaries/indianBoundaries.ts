import type {
  Feature,
  FeatureCollection,
  MultiPolygon,
  Polygon,
} from 'geojson';
import { findIndianRegion, matchIndianPlace } from './indianRegions';
import type { IndianRegion } from './indianRegions';

export type IndianBoundaryProperties = Pick<
  IndianRegion,
  | 'id'
  | 'name'
  | 'sourceId'
  | 'sourceIso'
  | 'sourceName'
  | 'sourceType'
  | 'kind'
>;
export type IndianBoundaryData = FeatureCollection<
  Polygon | MultiPolygon,
  IndianBoundaryProperties
>;
type Fetcher = (input: string, init?: RequestInit) => Promise<Response>;
const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Structural/range validation. This is not a legal-boundary or survey/topology certification. */
export function validateIndianBoundaries(value: unknown): IndianBoundaryData {
  if (
    !record(value) ||
    value.type !== 'FeatureCollection' ||
    !Array.isArray(value.features) ||
    value.features.length < 1 ||
    value.features.length > 36
  )
    throw new Error('Invalid Indian boundary collection.');
  const seen = new Set<string>();
  let vertices = 0;
  const features: Feature<Polygon | MultiPolygon, IndianBoundaryProperties>[] =
    [];
  for (const feature of value.features) {
    if (
      !record(feature) ||
      feature.type !== 'Feature' ||
      !record(feature.properties) ||
      !record(feature.geometry)
    )
      throw new Error('Invalid Indian boundary feature.');
    const p = feature.properties;
    const region =
      typeof p.id === 'string' ? findIndianRegion(p.id) : undefined;
    if (
      !region ||
      p.id !== region.id ||
      p.sourceId !== region.sourceId ||
      seen.has(region.id)
    )
      throw new Error(
        'Unknown, inconsistent or duplicate Indian boundary identifier.',
      );
    seen.add(region.id);
    const geometry = feature.geometry;
    if (
      !['Polygon', 'MultiPolygon'].includes(String(geometry.type)) ||
      !Array.isArray(geometry.coordinates)
    )
      throw new Error('Invalid Indian polygon geometry.');
    const polygons =
      geometry.type === 'Polygon'
        ? [geometry.coordinates]
        : geometry.coordinates;
    if (polygons.length < 1) throw new Error('Empty Indian polygon geometry.');
    for (const polygon of polygons) {
      if (!Array.isArray(polygon) || polygon.length < 1)
        throw new Error('Invalid polygon rings.');
      for (const ring of polygon) {
        if (!Array.isArray(ring) || ring.length < 4)
          throw new Error(
            'A boundary ring needs at least four closed positions.',
          );
        for (const coordinate of ring) {
          vertices++;
          if (vertices > 20_000)
            throw new Error('Indian boundary vertex budget exceeded.');
          if (
            !Array.isArray(coordinate) ||
            coordinate.length !== 2 ||
            !coordinate.every(
              (n) => typeof n === 'number' && Number.isFinite(n),
            ) ||
            Math.abs(coordinate[0]) > 180 ||
            Math.abs(coordinate[1]) > 90
          )
            throw new Error('Invalid Indian boundary coordinate.');
        }
        const first = ring[0] as number[],
          last = ring.at(-1) as number[];
        if (first[0] !== last[0] || first[1] !== last[1])
          throw new Error('Indian boundary ring is not closed.');
      }
    }
    features.push({
      type: 'Feature',
      geometry: geometry as unknown as Polygon | MultiPolygon,
      properties: {
        id: region.id,
        name: region.name,
        sourceId: region.sourceId,
        sourceIso: region.sourceIso,
        sourceName: region.sourceName,
        sourceType: region.sourceType,
        kind: region.kind,
      },
    });
  }
  return { type: 'FeatureCollection', features };
}

/** Cache/coalesce only this local static asset, with explicit retry after failure. No geocoding. */
export function createIndianBoundaryLoader(
  fetcher: Fetcher = fetch,
  assetUrl = 'data/india-adm1.geojson',
): () => Promise<IndianBoundaryData> {
  let pending: Promise<IndianBoundaryData> | null = null;
  return () => {
    if (!pending)
      pending = (async () => {
        const response = await fetcher(assetUrl, {
          signal: AbortSignal.timeout(10_000),
        });
        if (!response.ok)
          throw new Error(
            `Indian boundaries unavailable (${response.status}). Markers remain available.`,
          );
        const raw = await response.text();
        if (raw.length > 1_000_000)
          throw new Error('Indian boundary response exceeds safe size.');
        return validateIndianBoundaries(JSON.parse(raw));
      })().catch((error: unknown) => {
        pending = null;
        throw error;
      });
    return pending;
  };
}

export type IndianPlaceCandidate = {
  countryCode: string;
  kind: string;
  name: string;
  administrativeLevel?: number;
};

/** Selection is independent of marker visibility; unknown/missing IDs never create geometry. */
export function selectIndianBoundaries(
  data: IndianBoundaryData,
  ids: string[],
  places: IndianPlaceCandidate[] = [],
): {
  features: IndianBoundaryData['features'];
  missing: string[];
  matchedIds: string[];
} {
  const requested = [
    ...ids,
    ...places
      .map((place) => matchIndianPlace(place)?.id)
      .filter((id): id is string => Boolean(id)),
  ];
  const index = new Map(
    data.features.map((feature) => [feature.properties.id, feature]),
  );
  const features: IndianBoundaryData['features'] = [],
    missing: string[] = [],
    matchedIds: string[] = [];
  const seen = new Set<string>();
  for (const requestedId of requested) {
    const region = findIndianRegion(requestedId);
    const id = region?.id ?? requestedId;
    if (seen.has(id)) continue;
    seen.add(id);
    const feature = index.get(id);
    if (feature) {
      features.push(feature);
      matchedIds.push(id);
    } else missing.push(requestedId);
  }
  return { features, missing, matchedIds };
}
