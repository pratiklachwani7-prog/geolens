import {
  distanceKm,
  longitudeFrame,
  wrapLongitude,
} from '../../domain/spatial';
import type { Point } from '../../domain/types';

export const MAX_SPATIAL_POINTS = 300;
export const EARTH_RADIUS_KM = 6371.0088;
export const MAX_MEASUREMENT_POINTS = 1000;
export const MAX_RADIUS_KM = 20000;

export function assertPoint(point: Point): void {
  if (
    !point ||
    !Number.isFinite(point.lat) ||
    !Number.isFinite(point.lon) ||
    Math.abs(point.lat) > 90 ||
    Math.abs(point.lon) > 180
  )
    throw new Error(
      'Coordinates must be finite latitude −90…90 and longitude −180…180.',
    );
}

export function assertPoints(points: readonly Point[], maximum: number): void {
  if (points.length > maximum)
    throw new Error(`This calculation supports at most ${maximum} points.`);
  points.forEach(assertPoint);
}

export type PairResult = { indices: [number, number]; km: number };
export type SpatialSummary = {
  closest: PairResult | null;
  farthest: PairResult | null;
  extremes: { north: number; south: number; east: number; west: number } | null;
  extent: {
    south: number;
    north: number;
    west: number;
    east: number;
    longitudeSpan: number;
    crossesDateline: boolean;
  } | null;
  center: Point | null;
};

/** Center is the midpoint of the minimum longitude-frame extent, not a centroid. */
export function spatialSummary(points: readonly Point[]): SpatialSummary {
  assertPoints(points, MAX_SPATIAL_POINTS);
  if (!points.length)
    return {
      closest: null,
      farthest: null,
      extremes: null,
      extent: null,
      center: null,
    };
  const { unwrap, span } = longitudeFrame([...points]);
  let north = 0,
    south = 0,
    east = 0,
    west = 0;
  let closest: PairResult | null = null,
    farthest: PairResult | null = null;
  points.forEach((p, i) => {
    if (p.lat > points[north].lat) north = i;
    if (p.lat < points[south].lat) south = i;
    if (unwrap(p.lon) > unwrap(points[east].lon)) east = i;
    if (unwrap(p.lon) < unwrap(points[west].lon)) west = i;
    for (let j = i + 1; j < points.length; j++) {
      const km = distanceKm(p, points[j]);
      if (!closest || km < closest.km) closest = { indices: [i, j], km };
      if (!farthest || km > farthest.km) farthest = { indices: [i, j], km };
    }
  });
  const westLon = wrapLongitude(points[west].lon),
    eastLon = wrapLongitude(points[east].lon);
  return {
    closest,
    farthest,
    extremes: { north, south, east, west },
    extent: {
      south: points[south].lat,
      north: points[north].lat,
      west: westLon,
      east: eastLon,
      longitudeSpan: span,
      crossesDateline: span > 0 && westLon > eastLon,
    },
    center: {
      lat: (points[north].lat + points[south].lat) / 2,
      lon: wrapLongitude(unwrap(points[west].lon) + span / 2),
    },
  };
}
