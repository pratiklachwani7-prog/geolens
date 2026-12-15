"""Reproducibly reduce public-domain country properties. Manual maintainer action only."""
import hashlib
import json
from pathlib import Path
from urllib.request import urlopen, Request

SOURCE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_110m_admin_0_countries.geojson'
root = Path(__file__).resolve().parents[1]
raw = urlopen(Request(SOURCE, headers={'User-Agent': 'GeoLens-boundary-maintenance/0.1'}), timeout=60).read()
data = json.loads(raw)
for feature in data['features']:
    p = feature['properties']
    feature['properties'] = {'name': p['NAME_EN'], 'code': p['ISO_A2_EH']}
target = root / 'public' / 'data' / 'countries.geojson'
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text(json.dumps(data, separators=(',', ':')), encoding='utf-8')
evidence = root.parent / 'docs' / 'evidence' / 'boundary-source.json'
evidence.parent.mkdir(parents=True, exist_ok=True)
evidence.write_text(json.dumps({'source': SOURCE, 'source_sha256': hashlib.sha256(raw).hexdigest(), 'output_sha256': hashlib.sha256(target.read_bytes()).hexdigest(), 'features': len(data['features']), 'bytes': target.stat().st_size, 'license': 'Natural Earth public domain'}, indent=2), encoding='utf-8')
print(evidence.read_text())
