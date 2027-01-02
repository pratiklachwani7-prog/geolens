import { newId } from '../../domain/webCrypto';
import type { Place, Workspace } from '../../domain/types';
import {
  isDuplicate,
  restoreWorkspace,
  createColorAllocator,
} from '../../domain/workspace';
import { validateCoordinates } from '../../domain/spatial';

export type LocationFormat = 'csv' | 'geojson';
export const MAX_IMPORT_CHARACTERS = 2_000_000;
export const MAX_IMPORT_POINTS = 5000;
function bounded(text: string) {
  if (text.length > MAX_IMPORT_CHARACTERS)
    throw new Error('Import exceeds the 2 MB text-size safety budget.');
  if (!text.trim()) throw new Error('Import file is empty.');
}
const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const field = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.slice(0, max) : '';

/** CSV state machine supports escaped quotes, commas and newlines inside quoted fields. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [],
    cell = '',
    quoted = false,
    closed = false;
  const pushRow = () => {
    row.push(cell);
    if (row.some((v) => v.trim())) rows.push(row);
    row = [];
    cell = '';
    closed = false;
    if (rows.length > MAX_IMPORT_POINTS + 1)
      throw new Error('Import supports at most 5,000 points.');
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
          closed = true;
        }
      } else cell += c;
      continue;
    }
    if (c === '"') {
      if (cell || closed) throw new Error('Malformed CSV quoting.');
      quoted = true;
      continue;
    }
    if (c === ',') {
      row.push(cell);
      cell = '';
      closed = false;
      continue;
    }
    if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      pushRow();
      continue;
    }
    if (closed) throw new Error('Unexpected text after a quoted CSV field.');
    cell += c;
  }
  if (quoted) throw new Error('Unclosed CSV quote.');
  if (cell || row.length) pushRow();
  return rows;
}

function makePlace(value: Record<string, unknown>, index: number): Place {
  const point = validateCoordinates(
    String(value.latitude ?? ''),
    String(value.longitude ?? ''),
  );
  if (!point)
    throw new Error(
      `Invalid coordinates in record ${index + 1}; no records were imported.`,
    );
  const rawName = value.name;
  if (
    rawName !== undefined &&
    (typeof rawName !== 'string' || rawName.length > 500)
  )
    throw new Error(`Invalid name in record ${index + 1}.`);
  return {
    ...point,
    id: `import:${newId()}`,
    name:
      typeof rawName === 'string' && rawName.trim()
        ? rawName.trim()
        : `Imported point ${index + 1}`,
    kind: field(value.kind, 100) || 'imported point',
    admin: field(value.admin, 1500),
    countryCode: field(value.countryCode, 3).toUpperCase(),
    custom: true,
    sequence: index,
  };
}
export function importLocations(
  text: string,
  format: LocationFormat,
): { places: Place[]; duplicates: number } {
  bounded(text);
  const candidates: Place[] = [];
  if (format === 'csv') {
    const rows = parseCsv(text.replace(/^\uFEFF/, ''));
    const header = rows.shift()?.map((v) => v.trim()) ?? [];
    if (
      new Set(header).size !== header.length ||
      !header.includes('latitude') ||
      !header.includes('longitude')
    )
      throw new Error(
        'CSV needs unique latitude and longitude headers; name is optional.',
      );
    rows.forEach((row, index) => {
      if (row.length !== header.length)
        throw new Error(`Wrong CSV field count in record ${index + 1}.`);
      const value: Record<string, unknown> = {};
      for (const name of [
        'name',
        'latitude',
        'longitude',
        'kind',
        'admin',
        'countryCode',
      ]) {
        const position = header.indexOf(name);
        if (position >= 0) value[name] = row[position];
      }
      candidates.push(makePlace(value, index));
    });
  } else {
    const value: unknown = JSON.parse(text);
    if (
      !record(value) ||
      value.type !== 'FeatureCollection' ||
      !Array.isArray(value.features) ||
      value.features.length > MAX_IMPORT_POINTS
    )
      throw new Error(
        'GeoJSON must be a FeatureCollection with at most 5,000 Point features.',
      );
    value.features.forEach((feature: unknown, index: number) => {
      if (
        !record(feature) ||
        feature.type !== 'Feature' ||
        !record(feature.geometry) ||
        feature.geometry.type !== 'Point' ||
        !Array.isArray(feature.geometry.coordinates) ||
        feature.geometry.coordinates.length < 2
      )
        throw new Error(
          `GeoJSON feature ${index + 1} must contain a Point geometry.`,
        );
      const [longitude, latitude] = feature.geometry.coordinates;
      if (typeof latitude !== 'number' || typeof longitude !== 'number')
        throw new Error('GeoJSON coordinates must be numeric.');
      candidates.push(
        makePlace(
          {
            ...(record(feature.properties)
              ? {
                  name: feature.properties.name,
                  kind: feature.properties.kind,
                  admin: feature.properties.admin,
                  countryCode: feature.properties.countryCode,
                }
              : {}),
            latitude,
            longitude,
          },
          index,
        ),
      );
    });
  }
  if (!candidates.length) throw new Error('No location records were found.');
  const places: Place[] = [];
  let duplicates = 0;
  for (const candidate of candidates) {
    if (isDuplicate(places, candidate)) {
      duplicates++;
      continue;
    }
    places.push({ ...candidate, sequence: places.length });
  }
  return { places, duplicates };
}
export function mergeLocations(
  workspace: Workspace,
  places: Place[],
): { workspace: Workspace; duplicates: number } {
  const result = [...workspace.places];
  const nextColor = createColorAllocator({
    ...workspace,
    places: [...workspace.places, ...places.filter((p) => !!p.style)],
  });
  let duplicates = 0,
    sequence = result.reduce((n, p) => Math.max(n, p.sequence + 1), 0);
  for (const place of places) {
    if (isDuplicate(result, place)) {
      duplicates++;
      continue;
    }
    result.push({
      ...place,
      sequence: sequence++,
      style: place.style ?? { color: nextColor() },
    });
  }
  return {
    workspace: {
      ...workspace,
      places: result,
      selectedId: workspace.selectedId,
    },
    duplicates,
  };
}
export function exportWorkspace(workspace: Workspace): string {
  const valid = restoreWorkspace(JSON.stringify(workspace));
  if (valid.warning) throw new Error('Cannot export an invalid map.');
  return JSON.stringify(
    { format: 'geolens-workspace', version: 1, workspace: valid.workspace },
    null,
    2,
  );
}
export function importWorkspace(text: string): Workspace {
  bounded(text);
  const parsed: unknown = JSON.parse(text);
  const candidate =
    record(parsed) && parsed.format === 'geolens-workspace'
      ? parsed.workspace
      : parsed;
  if (
    record(parsed) &&
    parsed.format === 'geolens-workspace' &&
    parsed.version !== 1
  )
    throw new Error('Unsupported map file version.');
  const result = restoreWorkspace(JSON.stringify(candidate));
  if (result.warning) throw new Error('Invalid or unsupported map file.');
  if (result.workspace.places.length > MAX_IMPORT_POINTS)
    throw new Error('An imported map supports at most 5,000 points.');
  return result.workspace;
}
function csvText(value: string): string {
  const safe = /^[\s]*[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}
export function exportLocations(
  places: Place[],
  format: LocationFormat,
): string {
  if (format === 'geojson')
    return JSON.stringify(
      {
        type: 'FeatureCollection',
        features: places.map((p) => ({
          type: 'Feature',
          properties: {
            name: p.name,
            kind: p.kind,
            admin: p.admin,
            countryCode: p.countryCode,
          },
          geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
        })),
      },
      null,
      2,
    );
  return [
    'name,latitude,longitude,kind,admin,countryCode',
    ...places.map((p) =>
      [
        csvText(p.name),
        String(p.lat),
        String(p.lon),
        csvText(p.kind),
        csvText(p.admin),
        csvText(p.countryCode),
      ].join(','),
    ),
  ].join('\r\n');
}
