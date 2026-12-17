import catalog from './indian-regions.json';

export type IndianRegion = {
  id: string;
  name: string;
  sourceId: string;
  sourceIso: string;
  sourceName: string;
  sourceType: string | null;
  kind: 'state' | 'union-territory';
  countryCode: 'IN';
  administrativeLevel: 1;
  aliases: string[];
  bounds: [west: number, south: number, east: number, north: number];
  /** Bounding-box midpoint, not a geographic centroid or a capital. */
  center: { lat: number; lon: number };
};

export const INDIAN_REGIONS = catalog as IndianRegion[];
export const INDIAN_BOUNDARY_NOTICE =
  'Natural Earth 1:50m generalized source/de facto boundaries. Not official or survey-grade; Survey of India political-map conformity is not certified.';

const normalize = (value: string) =>
  value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const identifiers = new Map(
  INDIAN_REGIONS.map((region) => [region.id.toUpperCase(), region]),
);
const aliases = new Map(
  INDIAN_REGIONS.flatMap((region) =>
    [region.id, region.sourceId, ...region.aliases].map(
      (alias) => [normalize(alias), region] as const,
    ),
  ),
);

/** Controlled exact aliases only. This is not a fuzzy geocoder. */
export function findIndianRegion(idOrAlias: string): IndianRegion | undefined {
  return (
    identifiers.get(idOrAlias.toUpperCase()) ??
    aliases.get(normalize(idOrAlias))
  );
}

/** Never match a foreign namesake, city, POI or unknown country to a state polygon. */
export function matchIndianPlace(place: {
  countryCode: string;
  kind: string;
  name: string;
  administrativeLevel?: number;
}): IndianRegion | undefined {
  const kind = place.kind.trim().toLowerCase();
  if (
    place.countryCode.toUpperCase() !== 'IN' ||
    ![
      'state',
      'administrative',
      'union-territory',
      'union_territory',
      'province',
    ].includes(kind) ||
    (kind === 'administrative' && place.administrativeLevel !== 1)
  )
    return undefined;
  return findIndianRegion(place.name);
}
