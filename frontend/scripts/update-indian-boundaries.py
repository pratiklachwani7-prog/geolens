"""Manual, bounded maintenance of public-domain Natural Earth India admin-1 data.

No additional coordinate simplification. Never called by tests/CI or app startup.
"""
import hashlib
import json
import subprocess
from pathlib import Path
from urllib.request import Request, urlopen

REVISION = 'ca96624a56bd078437bca8184e78163e5039ad19'
SOURCE = f'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/{REVISION}/geojson/ne_50m_admin_1_states_provinces.geojson'
SOURCE_SHA256 = '69a0e06e640b2d505858ae1cb63034e4677f3000b35a98e16312932b98c426b9'
MAX_SOURCE_BYTES = 3_000_000
UNION_TERRITORIES = {'IN-AN', 'IN-CH', 'IN-DH', 'IN-DL', 'IN-JK', 'IN-LA', 'IN-LD', 'IN-PY'}
DISPLAY_NAMES = {'IN-AN': 'Andaman and Nicobar Islands'}
ALIASES = {
    'IN-AN': ['Andaman & Nicobar Islands', 'Andaman and Nicobar'],
    'IN-CT': ['Chattisgarh', 'IN-CG'],
    'IN-DL': ['NCT of Delhi', 'National Capital Territory of Delhi', 'Delhi (NCT)'],
    'IN-OR': ['Orissa', 'IN-OD'],
    'IN-PY': ['Pondicherry'],
    'IN-TG': ['Telengana', 'IN-TS'],
    'IN-TN': ['Tamilnadu'],
    'IN-UT': ['Uttaranchal', 'IN-UK'],
}


def positions(geometry):
    polygons = [geometry['coordinates']] if geometry['type'] == 'Polygon' else geometry['coordinates']
    return [point for polygon in polygons for ring in polygon for point in ring]


def main():
    frontend = Path(__file__).resolve().parents[1]
    formatter = frontend / 'node_modules' / 'prettier' / 'bin' / 'prettier.cjs'
    if not formatter.is_file():
        raise ValueError('Run npm ci in frontend before maintaining generated source data')
    request = Request(SOURCE, headers={'User-Agent': 'GeoLens-Indian-boundary-maintenance/0.1'})
    with urlopen(request, timeout=45) as response:
        raw = response.read(MAX_SOURCE_BYTES + 1)
    if len(raw) > MAX_SOURCE_BYTES:
        raise ValueError('Upstream source exceeds bounded maintenance budget')
    if hashlib.sha256(raw).hexdigest() != SOURCE_SHA256:
        raise ValueError('Pinned source hash differs; review provenance before updating')
    upstream = json.loads(raw)
    selected = [f for f in upstream['features'] if f['properties'].get('adm0_a3') == 'IND']
    if len(selected) != 36:
        raise ValueError('Pinned India coverage changed unexpectedly')

    catalog, features = [], []
    vertex_count = 0
    for feature in selected:
        source, geometry = feature['properties'], feature['geometry']
        code = source['iso_3166_2']
        points = positions(geometry)
        vertex_count += len(points)
        west, south = min(p[0] for p in points), min(p[1] for p in points)
        east, north = max(p[0] for p in points), max(p[1] for p in points)
        name = DISPLAY_NAMES.get(code, source['name'])
        properties = {
            'id': code, 'name': name, 'sourceId': source['adm1_code'],
            'sourceIso': code, 'sourceName': source['name'],
            'sourceType': source['type_en'],
            'kind': 'union-territory' if code in UNION_TERRITORIES else 'state',
        }
        features.append({'type': 'Feature', 'properties': properties, 'geometry': geometry})
        catalog.append({
            **properties, 'countryCode': 'IN', 'administrativeLevel': 1,
            'aliases': list(dict.fromkeys([source['name'], name, *ALIASES.get(code, [])])),
            'bounds': [west, south, east, north],
            'center': {'lat': (south + north) / 2, 'lon': (west + east) / 2},
        })
    catalog.sort(key=lambda region: region['name'])
    features.sort(key=lambda feature: feature['properties']['id'])
    asset = frontend / 'public' / 'data' / 'india-adm1.geojson'
    index = frontend / 'src' / 'features' / 'boundaries' / 'indian-regions.json'
    asset.parent.mkdir(parents=True, exist_ok=True)
    index.parent.mkdir(parents=True, exist_ok=True)
    asset.write_text(json.dumps({'type': 'FeatureCollection', 'features': features}, separators=(',', ':')), encoding='utf-8')
    index.write_text(json.dumps(catalog, indent=2) + '\n', encoding='utf-8')
    subprocess.run(['node', str(formatter), '--write', str(index)], check=True, cwd=frontend)
    evidence = frontend.parent / 'docs' / 'evidence' / 'v2-indian-boundary-source.json'
    evidence.parent.mkdir(parents=True, exist_ok=True)
    evidence.write_text(json.dumps({
        'source': SOURCE, 'revision': REVISION, 'sourceBytes': len(raw),
        'sourceSha256': SOURCE_SHA256, 'assetSha256': hashlib.sha256(asset.read_bytes()).hexdigest(),
        'catalogSha256': hashlib.sha256(index.read_bytes()).hexdigest(),
        'assetBytes': asset.stat().st_size, 'features': len(features), 'vertices': vertex_count,
        'geometryTypes': sorted({feature['geometry']['type'] for feature in features}),
        'license': 'Natural Earth public domain', 'scale': '1:50m generalized',
        'coordinateChanges': 'None; filter to India and reduce properties only',
        'metadataCorrections': ['Himachal Pradesh classified as state; upstream type_en says Union Territory', 'Gujarat classified as state; upstream type_en is null'],
        'classificationReference': 'https://www.mha.gov.in/sites/default/files/AREnglish_24032026.pdf',
        'view': 'Natural Earth source/de facto view; Survey of India political-map conformity not certified',
        'retrievedOn': '2026-12-15',
    }, indent=2) + '\n', encoding='utf-8')
    print(evidence.read_text(encoding='utf-8'))


if __name__ == '__main__':
    main()
