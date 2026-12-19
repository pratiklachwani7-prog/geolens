"""Read-only bounded planar boundary checks; no GIS/legal certification."""
import argparse
import hashlib
import json
import math
import pathlib
import sys

EPS = 1e-10
LIMITS = {'vertices': 10000, 'ringVertices': 1000, 'rings': 200,
          'features': 100, 'segmentPairs': 2000000, 'inputBytes': 2000000}


def cross(a, b, c):
    return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])


def on_segment(a, b, p):
    return abs(cross(a, b, p)) <= EPS and all(
        min(a[i], b[i])-EPS <= p[i] <= max(a[i], b[i])+EPS for i in (0, 1))


def intersection(a, b, c, d):
    """Return none, point, proper crossing or positive-length overlap."""
    x, y, z, w = cross(a, b, c), cross(a, b, d), cross(c, d, a), cross(c, d, b)
    if x*y < -EPS*EPS and z*w < -EPS*EPS:
        return 'cross'
    if all(abs(value) <= EPS for value in (x, y, z, w)):
        axis = 0 if abs(a[0]-b[0]) >= abs(a[1]-b[1]) else 1
        overlap = min(max(a[axis], b[axis]), max(c[axis], d[axis])) - max(min(a[axis], b[axis]), min(c[axis], d[axis]))
        if overlap > EPS:
            return 'overlap'
    if any((on_segment(a, b, c), on_segment(a, b, d),
            on_segment(c, d, a), on_segment(c, d, b))):
        return 'point'
    return None


def location(point, ring):
    """-1 outside, 0 boundary, 1 inside; horizontal ray in lon/lat plane."""
    inside = False
    for a, b in zip(ring, ring[1:]):
        if on_segment(a, b, point):
            return 0
        if (a[1] > point[1]) != (b[1] > point[1]):
            x = a[0] + (point[1]-a[1])*(b[0]-a[0])/(b[1]-a[1])
            if x > point[0]:
                inside = not inside
    return 1 if inside else -1


def check_boundaries(data, catalog=None):
    counts = {'features': 0, 'polygons': 0, 'rings': 0, 'holes': 0,
              'vertices': 0, 'maxRingVertices': 0, 'segmentPairs': 0,
              'catalogBoundsChecked': 0}
    issues = []
    seen = set()
    catalog_by_id = {item['id']: item for item in catalog} if catalog is not None else None

    def issue(path, message):
        if len(issues) < 100:
            issues.append({'path': path, 'message': message})

    def pair(a, b, c, d):
        counts['segmentPairs'] += 1
        if counts['segmentPairs'] > LIMITS['segmentPairs']:
            raise ValueError('segment-pair budget exceeded')
        return intersection(a, b, c, d)

    def ring_valid(ring, path):
        if not isinstance(ring, list) or not 4 <= len(ring) <= LIMITS['ringVertices']:
            issue(path, 'ring vertex count outside budget/minimum')
            return False
        counts['vertices'] += len(ring)
        counts['maxRingVertices'] = max(counts['maxRingVertices'], len(ring))
        if counts['vertices'] > LIMITS['vertices']:
            raise ValueError('total vertex budget exceeded')
        for position in ring:
            if not isinstance(position, list) or len(position) != 2 or any(
                    isinstance(n, bool) or not isinstance(n, (int, float)) or not math.isfinite(n) for n in position):
                issue(path, 'invalid/nonfinite two-dimensional coordinate')
                return False
            if not -180 <= position[0] <= 180 or not -90 <= position[1] <= 90:
                issue(path, 'coordinate outside longitude/latitude range')
                return False
        if ring[0] != ring[-1] or len({tuple(p) for p in ring[:-1]}) < 3:
            issue(path, 'unclosed ring or fewer than three distinct vertices')
            return False
        if any(a == b for a, b in zip(ring, ring[1:])):
            issue(path, 'zero-length edge')
            return False
        area2 = sum(a[0]*b[1]-b[0]*a[1] for a, b in zip(ring, ring[1:]))
        if abs(area2) <= EPS:
            issue(path, 'degenerate planar area')
        edges = list(zip(ring, ring[1:]))
        for i, (a, b) in enumerate(edges):
            for j in range(i+1, len(edges)):
                if j == i+1 or (i == 0 and j == len(edges)-1):
                    continue
                if pair(a, b, *edges[j]):
                    issue(path, 'nonadjacent self-intersection/touch/overlap')
                    return False
        return abs(area2) > EPS

    def rings_intersect(first, second, allow_point=False):
        for a, b in zip(first, first[1:]):
            for c, d in zip(second, second[1:]):
                result = pair(a, b, c, d)
                if result and not (allow_point and result == 'point'):
                    return True
        return False

    try:
        features = data.get('features') if isinstance(data, dict) else None
        if not isinstance(data, dict) or data.get('type') != 'FeatureCollection' or not isinstance(features, list) or not 1 <= len(features) <= LIMITS['features']:
            raise ValueError('invalid/budget-exceeding FeatureCollection')
        counts['features'] = len(features)
        for index, feature in enumerate(features):
            path = f'features[{index}]'
            if not isinstance(feature, dict) or feature.get('type') != 'Feature':
                issue(path, 'invalid Feature')
                continue
            props = feature.get('properties')
            key = props.get('id') if isinstance(props, dict) else None
            if not isinstance(key, str) or not key or key in seen:
                issue(path, 'missing/duplicate string id')
                continue
            seen.add(key)
            geometry = feature.get('geometry')
            if not isinstance(geometry, dict) or geometry.get('type') not in ('Polygon', 'MultiPolygon'):
                issue(path, 'unsupported geometry')
                continue
            coordinates = geometry.get('coordinates')
            polygons = [coordinates] if geometry['type'] == 'Polygon' else coordinates
            if not isinstance(polygons, list) or not polygons or len(polygons) > LIMITS['rings']:
                issue(path, 'empty/oversized polygon collection')
                continue
            good_polygons = []
            for pi, polygon in enumerate(polygons):
                ppath = f'{path}.{key}.polygons[{pi}]'
                if not isinstance(polygon, list) or not polygon or len(polygon) > LIMITS['rings']:
                    issue(ppath, 'empty/oversized rings')
                    continue
                counts['polygons'] += 1
                counts['rings'] += len(polygon)
                counts['holes'] += len(polygon)-1
                if counts['rings'] > LIMITS['rings']:
                    raise ValueError('ring budget exceeded')
                validity = [ring_valid(ring, f'{ppath}.rings[{ri}]') for ri, ring in enumerate(polygon)]
                if not all(validity):
                    continue
                outer = polygon[0]
                for hi, hole in enumerate(polygon[1:]):
                    if location(hole[0], outer) != 1 or rings_intersect(outer, hole):
                        issue(ppath, 'hole outside/touching/crossing outer ring')
                    for other in polygon[1:hi+1]:
                        if rings_intersect(hole, other) or location(hole[0], other) >= 0 or location(other[0], hole) >= 0:
                            issue(ppath, 'holes overlap/touch/nest')
                good_polygons.append(polygon)
            def in_polygon(point, polygon):
                return location(point, polygon[0]) == 1 and all(location(point, hole) == -1 for hole in polygon[1:])
            for pi, polygon in enumerate(good_polygons):
                for other in good_polygons[:pi]:
                    if any(rings_intersect(ring, ring2, allow_point=True) for ring in polygon for ring2 in other) or any(in_polygon(p, other) for p in polygon[0][:-1]) or any(in_polygon(p, polygon) for p in other[0][:-1]):
                        issue(path, 'MultiPolygon components overlap/cross/share edges')
            if catalog_by_id is not None:
                entry = catalog_by_id.get(key)
                if entry is None:
                    issue(path, 'id missing in catalog')
                elif len(good_polygons) == len(polygons):
                    points = [p for polygon in good_polygons for ring in polygon for p in ring]
                    bounds = [min(p[0] for p in points), min(p[1] for p in points), max(p[0] for p in points), max(p[1] for p in points)]
                    expected = entry.get('bounds')
                    if not isinstance(expected, list) or len(expected) != 4 or any(not isinstance(n, (int, float)) or not math.isfinite(n) for n in expected) or any(abs(a-b) > 1e-6 for a, b in zip(bounds, expected)):
                        issue(path, 'catalog bounds do not match geometry extrema within 1e-6 degrees')
                    else:
                        counts['catalogBoundsChecked'] += 1
        if catalog_by_id is not None and seen != set(catalog_by_id):
            issue('catalog', 'catalog/geometry id sets differ')
    except (ValueError, TypeError, KeyError, IndexError) as error:
        issue('collection', str(error))
    return {'ok': not issues, 'counts': counts, 'issues': issues, 'limits': LIMITS,
            'method': 'Bounded planar lon/lat checks with 1e-10 degree-based orientation tolerance; catalog extrema tolerance 1e-6 degrees.',
            'limitations': ['Not full OGC validity, exact robust predicates, geodesic topology or legal/SOI conformity certification.',
                            'No cross-feature seam/overlap or authoritative territorial comparison; component point touches permitted.',
                            'No reprojection/repair/simplification; source and catalog are read only.']}


def main():
    root = pathlib.Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--asset', type=pathlib.Path, default=root/'public/data/india-adm1.geojson')
    parser.add_argument('--catalog', type=pathlib.Path, default=root/'src/features/boundaries/indian-regions.json')
    args = parser.parse_args()
    try:
        for path in (args.asset, args.catalog):
            if path.stat().st_size > LIMITS['inputBytes']:
                raise ValueError('input byte budget exceeded')
        raw = args.asset.read_bytes()
        report = check_boundaries(json.loads(raw), json.loads(args.catalog.read_bytes()))
        report.update({'asset': 'frontend/public/data/india-adm1.geojson' if args.asset == root/'public/data/india-adm1.geojson' else args.asset.name,
                       'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest()})
    except (OSError, ValueError) as error:
        report = {'ok': False, 'issues': [{'path': 'input', 'message': str(error)}]}
    print(json.dumps(report, indent=2, allow_nan=False))
    return 0 if report['ok'] else 1


if __name__ == '__main__':
    sys.exit(main())
