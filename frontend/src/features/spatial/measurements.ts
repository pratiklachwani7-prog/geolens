import { bearing, distanceKm, wrapLongitude } from '../../domain/spatial';
import type { Point } from '../../domain/types';
import {
  assertPoint,
  assertPoints,
  EARTH_RADIUS_KM,
  MAX_MEASUREMENT_POINTS,
  MAX_RADIUS_KM,
} from './analysis';

export const MAX_RADIUS_POINTS = 5000;
const radians = (n: number) => (n * Math.PI) / 180;
const degrees = (n: number) => (n * 180) / Math.PI;

function assertRadius(km: number): void {
  if (!Number.isFinite(km) || km < 0 || km > MAX_RADIUS_KM)
    throw new Error(`Radius must be between 0 and ${MAX_RADIUS_KM} km.`);
}

/** Inclusive geodesic membership, with a 0.01 mm floating point tolerance. */
export function radiusMembers(
  points: readonly Point[],
  center: Point,
  km: number,
): number[] {
  assertPoints(points, MAX_RADIUS_POINTS);
  assertPoint(center);
  assertRadius(km);
  return points.flatMap((p, i) =>
    distanceKm(center, p) <= km + 1e-8 ? [i] : [],
  );
}

/** Display-only sampled geodesic circle. Longitudes are wrapped; split for map rendering. */
export function radiusCircle(
  center: Point,
  km: number,
  segments = 64,
): Point[] {
  assertPoint(center);
  assertRadius(km);
  if (!Number.isInteger(segments) || segments < 12 || segments > 256)
    throw new Error('Circle segments must be an integer between 12 and 256.');
  const lat = radians(center.lat),
    lon = radians(center.lon),
    angle = km / EARTH_RADIUS_KM;
  const origin = [
    Math.cos(lat) * Math.cos(lon),
    Math.cos(lat) * Math.sin(lon),
    Math.sin(lat),
  ];
  const north = [
    -Math.sin(lat) * Math.cos(lon),
    -Math.sin(lat) * Math.sin(lon),
    Math.cos(lat),
  ];
  const east = [-Math.sin(lon), Math.cos(lon), 0];
  const result: Point[] = [];
  for (let i = 0; i < segments; i++) {
    const heading = (2 * Math.PI * i) / segments;
    const v = origin.map(
      (coordinate, axis) =>
        coordinate * Math.cos(angle) +
        (north[axis] * Math.cos(heading) + east[axis] * Math.sin(heading)) *
          Math.sin(angle),
    );
    result.push({
      lat: degrees(Math.atan2(v[2], Math.hypot(v[0], v[1]))),
      lon: wrapLongitude(degrees(Math.atan2(v[1], v[0]))),
    });
  }
  result.push({ ...result[0] });
  return result;
}

export type PolylineMeasurement = {
  km: number;
  segments: { from: number; to: number; km: number; bearing: number | null }[];
};

/** Ordered map clicks form an open path. No implicit polygon closing segment. */
export function measurePolyline(points: readonly Point[]): PolylineMeasurement {
  assertPoints(points, MAX_MEASUREMENT_POINTS);
  const segments: PolylineMeasurement['segments'] = [];
  let km = 0;
  for (let to = 1; to < points.length; to++) {
    const from = to - 1,
      length = distanceKm(points[from], points[to]);
    km += length;
    segments.push({
      from,
      to,
      km: length,
      bearing: bearing(points[from], points[to]),
    });
  }
  return { km, segments };
}
