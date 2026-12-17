import { describe, expect, it } from 'vitest';
import {
  spatialSummary,
  MAX_SPATIAL_POINTS,
} from '../src/features/spatial/analysis';
import {
  radiusCircle,
  radiusMembers,
  measurePolyline,
} from '../src/features/spatial/measurements';
import { polygonArea } from '../src/features/spatial/polygon';

describe('bounded spatial analysis', () => {
  it('finds actual closest/farthest occurrences and dateline-safe extent', () => {
    const points = [
      { lat: 0, lon: 179 },
      { lat: 0, lon: -179 },
      { lat: 10, lon: 178 },
    ];
    const result = spatialSummary(points);
    expect(result.closest?.indices).toEqual([0, 1]);
    expect(result.closest?.km).toBeCloseTo(222.39, 1);
    expect(result.farthest?.indices).toEqual([1, 2]);
    expect(result.extent).toEqual({
      south: 0,
      north: 10,
      west: 178,
      east: -179,
      longitudeSpan: 3,
      crossesDateline: true,
    });
    expect(result.center).toEqual({ lat: 5, lon: 179.5 });
    expect(result.extremes).toEqual({ north: 2, south: 0, east: 1, west: 2 });
    expect(points[0].lon).toBe(179);
  });
  it('handles empty/single/duplicate points and keeps stable first-occurrence ties', () => {
    expect(spatialSummary([]).center).toBeNull();
    const one = spatialSummary([{ lat: 90, lon: 180 }]);
    expect(one.center).toEqual({ lat: 90, lon: -180 });
    expect(one.closest).toBeNull();
    const duplicate = spatialSummary([
      { lat: 1, lon: 2 },
      { lat: 1, lon: 2 },
      { lat: 1, lon: 2 },
    ]);
    expect(duplicate.closest).toEqual({ indices: [0, 1], km: 0 });
    expect(duplicate.farthest).toEqual({ indices: [0, 1], km: 0 });
  });
  it('rejects invalid coordinates and oversized pair analysis before work', () => {
    for (const p of [
      { lat: NaN, lon: 0 },
      { lat: 0, lon: Infinity },
      { lat: 91, lon: 0 },
      { lat: 0, lon: -181 },
    ])
      expect(() => spatialSummary([p])).toThrow(/Coordinates/);
    expect(() =>
      spatialSummary(
        Array.from({ length: MAX_SPATIAL_POINTS + 1 }, () => ({
          lat: 0,
          lon: 0,
        })),
      ),
    ).toThrow(/at most 300/);
  });
});

describe('geodesic radius and click measurement', () => {
  it('uses great-circle membership across the dateline, includes the boundary and coincident points', () => {
    const center = { lat: 0, lon: 179 };
    const points = [
      center,
      { lat: 0, lon: -180 },
      { lat: 0, lon: -179 },
      { lat: 10, lon: 179 },
    ];
    expect(radiusMembers(points, center, 112)).toEqual([0, 1]);
    expect(radiusMembers(points, center, 111.1950802335)).toEqual([0, 1]);
    expect(radiusMembers(points, center, 0)).toEqual([0]);
    expect(
      radiusMembers([{ lat: 90, lon: -180 }], { lat: 90, lon: 50 }, 0),
    ).toEqual([0]);
  });
  it('builds a closed bounded circle even at a pole and across the dateline', () => {
    const circle = radiusCircle({ lat: 90, lon: 0 }, 100, 12);
    expect(circle).toHaveLength(13);
    expect(circle.at(-1)).toEqual(circle[0]);
    for (const p of circle) {
      expect(p.lat).toBeCloseTo(89.10068, 4);
      expect(Number.isFinite(p.lon)).toBe(true);
      expect(Math.abs(p.lon)).toBeLessThanOrEqual(180);
    }
    const dateline = radiusCircle({ lat: 0, lon: 179.9 }, 100, 12);
    expect(dateline.some((p) => p.lon < -179)).toBe(true);
    expect(dateline.some((p) => p.lon > 179)).toBe(true);
    const equator = radiusCircle({ lat: 0, lon: 0 }, 111.1950802335, 12);
    expect(equator[0].lat).toBeCloseTo(1, 9);
    expect(equator[0].lon).toBeCloseTo(0, 9);
    expect(equator[3].lat).toBeCloseTo(0, 9);
    expect(equator[3].lon).toBeCloseTo(1, 9);
  });
  it('sums ordered click segments and reports initial bearings without a closing edge', () => {
    const line = measurePolyline([
      { lat: 0, lon: 0 },
      { lat: 0, lon: 1 },
      { lat: 1, lon: 1 },
    ]);
    expect(line.km).toBeCloseTo(222.39016, 4);
    expect(line.segments.map((s) => s.bearing)).toEqual([90, 0]);
    expect(line.segments.map((s) => [s.from, s.to])).toEqual([
      [0, 1],
      [1, 2],
    ]);
    expect(measurePolyline([])).toEqual({ km: 0, segments: [] });
    expect(
      measurePolyline([
        { lat: 0, lon: 0 },
        { lat: 0, lon: 0 },
      ]).segments[0].bearing,
    ).toBeNull();
    expect(
      measurePolyline([
        { lat: 0, lon: 0 },
        { lat: 0, lon: 180 },
      ]).segments[0].bearing,
    ).toBeNull();
  });
  it('rejects unsafe radius, sampling and click budgets and invalid coordinates', () => {
    for (const radius of [-1, NaN, Infinity, 20001]) {
      expect(() => radiusMembers([], { lat: 0, lon: 0 }, radius)).toThrow(
        /Radius/,
      );
      expect(() => radiusCircle({ lat: 0, lon: 0 }, radius)).toThrow(/Radius/);
    }
    for (const count of [0, 11, 12.5, 257, Infinity])
      expect(() => radiusCircle({ lat: 0, lon: 0 }, 1, count)).toThrow(
        /segments/,
      );
    expect(() => radiusMembers([], { lat: -91, lon: 0 }, 1)).toThrow(
      /Coordinates/,
    );
    expect(() => measurePolyline([{ lat: 0, lon: NaN }])).toThrow(
      /Coordinates/,
    );
    expect(() =>
      measurePolyline(Array.from({ length: 1001 }, () => ({ lat: 0, lon: 0 }))),
    ).toThrow(/at most 1000/);
    expect(() =>
      radiusMembers(
        Array.from({ length: 5001 }, () => ({ lat: 0, lon: 0 })),
        { lat: 0, lon: 0 },
        1,
      ),
    ).toThrow(/at most 5000/);
  });
});

describe('validated spherical polygon area', () => {
  it('matches the independent spherical octant area, regardless of winding or explicit closure', () => {
    const octant = [
      { lat: 0, lon: 0 },
      { lat: 0, lon: 90 },
      { lat: 90, lon: 0 },
    ];
    // A unit sphere octant is 1/8 of 4π: 63,758,235.1216 km² at mean Earth radius.
    expect(polygonArea(octant).areaKm2).toBeCloseTo(63758235.1216, 3);
    expect(polygonArea([...octant].reverse()).areaKm2).toBeCloseTo(
      63758235.1216,
      3,
    );
    expect(polygonArea([...octant, octant[0]]).areaKm2).toBeCloseTo(
      63758235.1216,
      3,
    );
    expect(polygonArea(octant).reason).toBeNull();
  });
  it('treats a dateline crossing as a short edge and supports a polar cap triangle', () => {
    const dateline = [
      { lat: 0, lon: 179 },
      { lat: 0, lon: -179 },
      { lat: 1, lon: -179 },
      { lat: 1, lon: 179 },
    ];
    const ordinary = dateline.map((p) => ({
      lat: p.lat,
      lon: p.lon < 0 ? p.lon + 180 : p.lon - 180,
    }));
    expect(polygonArea(dateline).areaKm2).toBeCloseTo(
      polygonArea(ordinary).areaKm2!,
      6,
    );
    expect(polygonArea(dateline).areaKm2).toBeGreaterThan(24000);
    expect(polygonArea(dateline).areaKm2).toBeLessThan(25000);
    const polar = polygonArea([
      { lat: 89, lon: 0 },
      { lat: 89, lon: 120 },
      { lat: 89, lon: -120 },
    ]);
    expect(polar.reason).toBeNull();
    expect(polar.areaKm2).toBeGreaterThan(15000);
    expect(polar.areaKm2).toBeLessThan(17000);
  });
  it('refuses bow ties, degenerate/repeated vertices, retraced edges and antipodal ambiguity', () => {
    const invalid = [
      [],
      [
        { lat: 0, lon: 0 },
        { lat: 0, lon: 1 },
        { lat: 0, lon: 2 },
      ],
      [
        { lat: 0, lon: 0 },
        { lat: 1, lon: 1 },
        { lat: 0, lon: 1 },
        { lat: 1, lon: 0 },
      ],
      [
        { lat: 0, lon: 0 },
        { lat: 1, lon: 1 },
        { lat: 0, lon: 0 },
        { lat: 1, lon: 0 },
      ],
      [
        { lat: 0, lon: 0 },
        { lat: 0, lon: 2 },
        { lat: 0, lon: 1 },
        { lat: 1, lon: 1 },
        { lat: 1, lon: 0 },
      ],
      [
        { lat: 0, lon: 0 },
        { lat: 0, lon: 180 },
        { lat: 10, lon: 10 },
      ],
    ];
    for (const points of invalid) {
      const result = polygonArea(points);
      expect(result.areaKm2).toBeNull();
      expect(result.reason).toBeTruthy();
    }
  });
  it('refuses invalid/oversized/global outlines and coincident pole aliases without mutating input', () => {
    expect(polygonArea([{ lat: NaN, lon: 0 }]).reason).toMatch(/Coordinates/);
    expect(
      polygonArea(Array.from({ length: 301 }, () => ({ lat: 0, lon: 0 })))
        .reason,
    ).toMatch(/at most 300/);
    const global = [
      { lat: 0, lon: 0 },
      { lat: 0, lon: 120 },
      { lat: 0, lon: -120 },
    ];
    expect(polygonArea(global).areaKm2).toBeNull();
    const poleAliases = [
      { lat: 90, lon: 0 },
      { lat: 0, lon: 0 },
      { lat: 90, lon: 90 },
      { lat: 0, lon: 90 },
    ];
    expect(polygonArea(poleAliases).reason).toMatch(/Repeated/);
    const before = JSON.stringify(poleAliases);
    polygonArea(poleAliases);
    expect(JSON.stringify(poleAliases)).toBe(before);
  });
  it('detects crossing arcs at metre scale instead of accepting unequal bow-tie lobes', () => {
    const smallCrossing = [
      { lat: 0, lon: 0 },
      { lat: 0.00002, lon: 0.00002 },
      { lat: 0, lon: 0.00002 },
      { lat: 0.00001, lon: 0 },
    ];
    expect(polygonArea(smallCrossing).reason).toMatch(/Self-intersecting/);
  });
});
