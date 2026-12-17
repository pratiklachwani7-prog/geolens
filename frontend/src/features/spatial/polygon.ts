import type { Point } from '../../domain/types';
import { assertPoints, EARTH_RADIUS_KM, MAX_SPATIAL_POINTS } from './analysis';

type Vector = [number, number, number];
export type PolygonArea = { areaKm2: number | null; reason: string | null };
const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vector, b: Vector): Vector => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const norm = (a: Vector) => Math.hypot(...a);
const unit = (a: Vector): Vector => {
  const length = norm(a);
  return a.map((n) => n / length) as Vector;
};
const angle = (a: Vector, b: Vector) =>
  Math.atan2(norm(cross(a, b)), dot(a, b));
const onArc = (a: Vector, b: Vector, p: Vector) =>
  Math.abs(dot(unit(cross(a, b)), p)) < 1e-10 &&
  Math.abs(angle(a, p) + angle(p, b) - angle(a, b)) < 1e-9;
const vector = (p: Point): Vector => {
  const lat = (p.lat * Math.PI) / 180,
    lon = (p.lon * Math.PI) / 180;
  return [
    Math.cos(lat) * Math.cos(lon),
    Math.cos(lat) * Math.sin(lon),
    Math.sin(lat),
  ];
};
const fail = (reason: string): PolygonArea => ({ areaKm2: null, reason });

function intersects(a: Vector, b: Vector, c: Vector, d: Vector): boolean {
  // Normalize plane normals first: an absolute raw-cross threshold misses
  // crossings between short edges because their normals scale with edge length.
  const intersection = cross(unit(cross(a, b)), unit(cross(c, d))),
    length = norm(intersection);
  if (length < 1e-12)
    return onArc(a, b, c) || onArc(a, b, d) || onArc(c, d, a) || onArc(c, d, b);
  const p = intersection.map((n) => n / length) as Vector;
  return (
    (onArc(a, b, p) && onArc(c, d, p)) ||
    (onArc(a, b, p.map((n) => -n) as Vector) &&
      onArc(c, d, p.map((n) => -n) as Vector))
  );
}

/**
 * Great-circle spherical excess, not an ellipsoidal/cadastral area.
 * Conservatively accepts simple minor-arc polygons in a common open hemisphere.
 * Explicit closing vertex is optional; winding does not change the result.
 */
export function polygonArea(points: readonly Point[]): PolygonArea {
  try {
    assertPoints(points, MAX_SPATIAL_POINTS);
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Invalid polygon.');
  }
  const vertices = points.map(vector);
  if (vertices.length > 1 && angle(vertices[0], vertices.at(-1)!) < 1e-12)
    vertices.pop();
  const count = vertices.length;
  if (count < 3) return fail('Area needs at least three distinct vertices.');
  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++)
      if (angle(vertices[i], vertices[j]) < 1e-12)
        return fail('Repeated vertices make the polygon ambiguous.');
    const edgeAngle = angle(vertices[i], vertices[(i + 1) % count]);
    if (edgeAngle >= Math.PI - 1e-9)
      return fail('Antipodal edges have no unique shortest great-circle arc.');
    const a = vertices[(i + count - 1) % count],
      b = vertices[i],
      c = vertices[(i + 1) % count];
    if (onArc(a, b, c) || onArc(b, c, a))
      return fail('Retraced or overlapping polygon edges.');
  }
  const total = vertices.reduce<Vector>(
    (sum, v) => [sum[0] + v[0], sum[1] + v[1], sum[2] + v[2]],
    [0, 0, 0],
  );
  const length = norm(total);
  if (length < 1e-12)
    return fail('Global polygon has no unambiguous local interior.');
  const center = total.map((n) => n / length) as Vector;
  if (vertices.some((v) => dot(center, v) <= 1e-10))
    return fail(
      'Area requires vertices inside a common open hemisphere; this global outline is unsupported.',
    );
  for (let i = 0; i < count; i++)
    for (let j = i + 1; j < count; j++) {
      if (j === i + 1 || (i === 0 && j === count - 1)) continue;
      if (
        intersects(
          vertices[i],
          vertices[(i + 1) % count],
          vertices[j],
          vertices[(j + 1) % count],
        )
      )
        return fail(
          'Self-intersecting or touching polygon edges; reorder the outline.',
        );
    }
  let excess = 0;
  for (let i = 0; i < count; i++) {
    const a = vertices[i],
      b = vertices[(i + 1) % count];
    excess +=
      2 *
      Math.atan2(
        dot(center, cross(a, b)),
        1 + dot(center, a) + dot(a, b) + dot(b, center),
      );
  }
  const area = Math.abs(excess);
  if (area <= 1e-14)
    return fail('Degenerate polygon has no measurable spherical area.');
  if (area >= 2 * Math.PI - 1e-10)
    return fail('Hemisphere-sized or global polygon area is unsupported.');
  return { areaKm2: area * EARTH_RADIUS_KM ** 2, reason: null };
}
