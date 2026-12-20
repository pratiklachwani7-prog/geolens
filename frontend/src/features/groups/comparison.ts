import type { Mode, Point } from '../../domain/types';
import {
  distanceKm,
  hull,
  longitudeFrame,
  visualization,
  wrapLongitude,
} from '../../domain/spatial';
import { polygonArea } from '../spatial/polygon';
import { EARTH_RADIUS_KM } from '../spatial/analysis';

/** Extent midpoint, not a mass centroid; O(n log n) wrapped longitude frame. */
export function groupExtent(points: Point[]) {
  if (!points.length) return null;
  const frame = longitudeFrame(points),
    xs = points.map((p) => frame.unwrap(p.lon));
  const west = Math.min(...xs),
    east = Math.max(...xs),
    south = Math.min(...points.map((p) => p.lat)),
    north = Math.max(...points.map((p) => p.lat));
  return {
    bounds: [west, south, east, north] as [number, number, number, number],
    center: { lat: (south + north) / 2, lon: wrapLongitude((west + east) / 2) },
  };
}
const length = (points: Point[], closed = false) =>
  points.reduce(
    (sum, p, i) => sum + (i ? distanceKm(points[i - 1], p) : 0),
    0,
  ) + (closed && points.length > 2 ? distanceKm(points.at(-1)!, points[0]) : 0);
export function groupSummary(points: Point[], mode: Mode) {
  const shape = visualization(points, mode),
    envelope = hull(points);
  const area =
    mode === 'shape' || mode === 'hull'
      ? polygonArea(shape.polygon)
      : { areaKm2: null, reason: 'Area requires closed shape or hull mode.' };
  return {
    count: points.length,
    pathKm: length(points),
    perimeterKm: points.length >= 3 ? length(points, true) : null,
    hullPerimeterKm: length(envelope, true),
    area,
    hullArea: polygonArea(envelope),
    extent: groupExtent(points),
    warning: shape.warning,
  };
}
export const COMPARISON_PAIR_BUDGET = 250_000;
export function compareGroups(a: Point[], b: Point[]) {
  if (a.length * b.length > COMPARISON_PAIR_BUDGET)
    throw new Error(
      'Cross-group pair budget exceeded (250,000). Reduce the selection.',
    );
  type Pair = { indices: [number, number]; km: number };
  let closest: Pair | null = null,
    farthest: Pair | null = null;
  for (let i = 0; i < a.length; i++)
    for (let j = 0; j < b.length; j++) {
      const km = distanceKm(a[i], b[j]);
      if (!closest || km < closest.km) closest = { indices: [i, j], km };
      if (!farthest || km > farthest.km) farthest = { indices: [i, j], km };
    }
  const ea = groupExtent(a),
    eb = groupExtent(b);
  return {
    closest,
    farthest,
    centerDistanceKm: ea && eb ? distanceKm(ea.center, eb.center) : null,
    combinedExtent: groupExtent([...a, ...b]),
  };
}
type Overlap = {
  intersectionKm2: number | null;
  unionKm2: number | null;
  reason: string | null;
};
/** Regional equal-area cylindrical straight-edge approximation, not geodesic Boolean geometry. */
export async function overlapGroups(a: Point[], b: Point[]): Promise<Overlap> {
  const fail = (reason: string): Overlap => ({
    intersectionKm2: null,
    unionKm2: null,
    reason,
  });
  if (a.length + b.length > 300)
    return fail('Polygon overlap budget is 300 total vertices.');
  for (const points of [a, b]) {
    const validity = polygonArea(points);
    if (validity.reason) return fail(validity.reason);
    if (!visualization(points, 'shape').canFill)
      return fail('Unsupported polygon outline.');
  }
  const extent = groupExtent([...a, ...b]);
  if (
    !extent ||
    extent.bounds[2] - extent.bounds[0] > 20 ||
    [...a, ...b].some((p) => Math.abs(p.lat) > 70) ||
    Math.max(...[...a, ...b].map((p) => p.lon)) -
      Math.min(...[...a, ...b].map((p) => p.lon)) >
      180
  )
    return fail(
      'Overlap supports regional polygons within 20° longitude, ±70° latitude, without dateline crossing.',
    );
  try {
    const clipping = await import('polygon-clipping');
    const project = (points: Point[]): [number, number][][] => {
      const ring = points.map(
        (p) =>
          [
            (EARTH_RADIUS_KM * p.lon * Math.PI) / 180,
            EARTH_RADIUS_KM * Math.sin((p.lat * Math.PI) / 180),
          ] as [number, number],
      );
      return [[...ring, ring[0]]];
    };
    const area = (polygons: [number, number][][][]) =>
      polygons.reduce(
        (sum, poly) =>
          sum +
          poly.reduce((total, ring, i) => {
            const value = Math.abs(
              ring.reduce((v, p, j) => {
                const q = ring[(j + 1) % ring.length];
                return v + p[0] * q[1] - q[0] * p[1];
              }, 0) / 2,
            );
            return total + (i === 0 ? value : -value);
          }, 0),
        0,
      );
    return {
      intersectionKm2: area(clipping.intersection(project(a), project(b))),
      unionKm2: area(clipping.union(project(a), project(b))),
      reason: null,
    };
  } catch {
    return fail('Polygon operation could not be resolved safely.');
  }
}
