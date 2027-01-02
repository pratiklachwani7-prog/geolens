import type { Mode, Point, SortOrder } from './types';

const radians = (n: number) => (n * Math.PI) / 180;

/** Mean-Earth spherical great-circle approximation, not a travel distance. */
export function distanceKm(a: Point, b: Point): number {
  const h =
    Math.sin(radians(b.lat - a.lat) / 2) ** 2 +
    Math.cos(radians(a.lat)) *
      Math.cos(radians(b.lat)) *
      Math.sin(radians(b.lon - a.lon) / 2) ** 2;
  return 6371.0088 * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, h))));
}

export const wrapLongitude = (lon: number) =>
  ((((lon + 180) % 360) + 360) % 360) - 180;

/** Cut the longitude circle at its largest empty gap; fit and sort share this frame. */
export function longitudeFrame(points: Point[]) {
  const values = [
    ...new Set(points.map((p) => ((p.lon % 360) + 360) % 360)),
  ].sort((a, b) => a - b);
  let gap = -1,
    start = values[0] ?? 0;
  for (let i = 0; i < values.length; i++) {
    const next =
      values[(i + 1) % values.length] + (i === values.length - 1 ? 360 : 0);
    if (next - values[i] > gap) {
      gap = next - values[i];
      start = next % 360;
    }
  }
  const unwrap = (lon: number) => start + ((((lon - start) % 360) + 360) % 360);
  return { unwrap, span: values.length < 2 ? 0 : 360 - gap };
}

export function sortPoints<T extends Point & { sequence: number }>(
  points: T[],
  order: SortOrder,
): T[] {
  const { unwrap } = longitudeFrame(points);
  const comparison = (a: T, b: T) => {
    switch (order) {
      case 'north':
        return b.lat - a.lat;
      case 'south':
        return a.lat - b.lat;
      case 'east':
        return unwrap(b.lon) - unwrap(a.lon);
      case 'west':
        return unwrap(a.lon) - unwrap(b.lon);
      case 'original':
        return a.sequence - b.sequence;
      default:
        return 0;
    }
  };
  return [...points].sort(comparison);
}

/** Nearest of eight compass names, for people who do not read degrees. */
export function compass(degrees: number): string {
  const names = [
    'north',
    'northeast',
    'east',
    'southeast',
    'south',
    'southwest',
    'west',
    'northwest',
  ];
  return names[Math.round((((degrees % 360) + 360) % 360) / 45) % 8];
}
/** Initial bearing in degrees clockwise from north; undefined at coincident/antipodal points. */
export function bearing(a: Point, b: Point): number | null {
  const y = Math.sin(radians(b.lon - a.lon)) * Math.cos(radians(b.lat));
  const x =
    Math.cos(radians(a.lat)) * Math.sin(radians(b.lat)) -
    Math.sin(radians(a.lat)) *
      Math.cos(radians(b.lat)) *
      Math.cos(radians(b.lon - a.lon));
  return Math.hypot(x, y) < 1e-12
    ? null
    : ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

export function validateCoordinates(
  latitude: string,
  longitude: string,
): Point | null {
  const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
  if (!decimal.test(latitude.trim()) || !decimal.test(longitude.trim()))
    return null;
  const lat = Number(latitude),
    lon = Number(longitude);
  return Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lon) <= 180
    ? { lat, lon }
    : null;
}

const cross = (a: Point, b: Point, c: Point) =>
  (b.lon - a.lon) * (c.lat - a.lat) - (b.lat - a.lat) * (c.lon - a.lon);

/** Andrew monotone chain in an unwrapped lon/lat plane. Not a spherical polygon. */
export function hull(points: Point[]): Point[] {
  const { unwrap } = longitudeFrame(points);
  const unique = new Map(
    points.map((p) => [
      `${p.lat},${wrapLongitude(p.lon)}`,
      { ...p, lon: unwrap(p.lon) },
    ]),
  );
  const sorted = [...unique.values()].sort(
    (a, b) => a.lon - b.lon || a.lat - b.lat,
  );
  if (sorted.length < 3) return sorted;
  const half = (items: Point[]) => {
    const result: Point[] = [];
    for (const p of items) {
      while (
        result.length >= 2 &&
        cross(result.at(-2)!, result.at(-1)!, p) <= 1e-10
      )
        result.pop();
      result.push(p);
    }
    return result;
  };
  return [
    ...half(sorted).slice(0, -1),
    ...half([...sorted].reverse()).slice(0, -1),
  ];
}

function intersects(a: Point, b: Point, c: Point, d: Point): boolean {
  const side = (n: number) => (Math.abs(n) < 1e-10 ? 0 : Math.sign(n));
  const o = [
    side(cross(a, b, c)),
    side(cross(a, b, d)),
    side(cross(c, d, a)),
    side(cross(c, d, b)),
  ];
  if (o[0] * o[1] < 0 && o[2] * o[3] < 0) return true;
  const on = (a: Point, b: Point, p: Point) =>
    p.lon >= Math.min(a.lon, b.lon) - 1e-10 &&
    p.lon <= Math.max(a.lon, b.lon) + 1e-10 &&
    p.lat >= Math.min(a.lat, b.lat) - 1e-10 &&
    p.lat <= Math.max(a.lat, b.lat) + 1e-10;
  return (
    (o[0] === 0 && on(a, b, c)) ||
    (o[1] === 0 && on(a, b, d)) ||
    (o[2] === 0 && on(c, d, a)) ||
    (o[3] === 0 && on(c, d, b))
  );
}

export const MAX_PAIR_POINTS = 50;
export function visualization(
  points: Point[],
  mode: Mode,
): {
  edges: [Point, Point][];
  polygon: Point[];
  canFill: boolean;
  warning: string;
} {
  const edges: [Point, Point][] = [];
  if (mode === 'markers')
    return { edges, polygon: [], canFill: false, warning: '' };
  if (mode === 'all') {
    if (points.length > MAX_PAIR_POINTS)
      return {
        edges,
        polygon: [],
        canFill: false,
        warning:
          'Joining every pair works with up to 50 places. Use a path or an outline for more.',
      };
    for (let i = 0; i < points.length; i++)
      for (let j = i + 1; j < points.length; j++)
        if (distanceKm(points[i], points[j]) > 1e-8)
          edges.push([points[i], points[j]]);
    return { edges, polygon: [], canFill: false, warning: '' };
  }
  const polygon = mode === 'hull' ? hull(points) : points;
  for (let i = 1; i < polygon.length; i++)
    if (distanceKm(polygon[i - 1], polygon[i]) > 1e-8)
      edges.push([polygon[i - 1], polygon[i]]);
  const closed = mode === 'shape' || mode === 'hull';
  if (closed && polygon.length >= 3) edges.push([polygon.at(-1)!, polygon[0]]);
  let warning = '';
  let canFill = closed && polygon.length >= 3;
  if (closed && hull(polygon).length < 3) {
    canFill = false;
    warning =
      'A non-degenerate shape needs at least three non-collinear unique points.';
  }
  if (closed && polygon.length > 300) {
    canFill = false;
    warning =
      'Fill disabled above 300 points: intersection diagnostics are bounded.';
  }
  const { unwrap, span } = longitudeFrame(polygon);
  if (closed && (span > 180 || polygon.some((p) => Math.abs(p.lat) > 80))) {
    canFill = false;
    warning =
      'Global or polar shape: planar hull/fill is approximate; fill disabled.';
  }
  if (canFill && mode === 'shape') {
    const local = polygon.map((p) => ({ ...p, lon: unwrap(p.lon) }));
    outer: for (let i = 0; i < local.length; i++)
      for (let j = i + 1; j < local.length; j++) {
        if (j === i + 1 || (i === 0 && j === local.length - 1)) continue;
        if (
          intersects(
            local[i],
            local[(i + 1) % local.length],
            local[j],
            local[(j + 1) % local.length],
          )
        ) {
          canFill = false;
          warning =
            'Self-intersecting outline: fill disabled. Reorder points or use the outline around all places.';
          break outer;
        }
      }
  }
  return { edges, polygon, canFill, warning };
}

/** Sample shortest great-circle arc, retaining continuous longitude across the dateline. */
export function geodesicLine(a: Point, b: Point): [number, number][] {
  const angular = distanceKm(a, b) / 6371.0088;
  const count = Math.max(1, Math.ceil((angular * 180) / Math.PI / 3));
  let previous = a.lon;
  const result: [number, number][] = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    let lat: number, lon: number;
    if (Math.abs(Math.sin(angular)) < 1e-10) {
      lat = a.lat + (b.lat - a.lat) * t;
      lon = a.lon + wrapLongitude(b.lon - a.lon) * t;
    } else {
      const u = Math.sin((1 - t) * angular) / Math.sin(angular),
        v = Math.sin(t * angular) / Math.sin(angular);
      const x =
        u * Math.cos(radians(a.lat)) * Math.cos(radians(a.lon)) +
        v * Math.cos(radians(b.lat)) * Math.cos(radians(b.lon));
      const y =
        u * Math.cos(radians(a.lat)) * Math.sin(radians(a.lon)) +
        v * Math.cos(radians(b.lat)) * Math.sin(radians(b.lon));
      const z = u * Math.sin(radians(a.lat)) + v * Math.sin(radians(b.lat));
      lat = (Math.atan2(z, Math.hypot(x, y)) * 180) / Math.PI;
      lon = (Math.atan2(y, x) * 180) / Math.PI;
    }
    lon = previous + wrapLongitude(lon - previous);
    previous = lon;
    result.push([lat, lon]);
  }
  return result;
}
