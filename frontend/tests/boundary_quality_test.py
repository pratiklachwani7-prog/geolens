"""Literal geometry fixtures; run with Python unittest, without GIS dependencies."""
import importlib.util
import pathlib
import json
import subprocess
import sys
import tempfile
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location('boundary_quality', ROOT / 'scripts/check-boundaries.py')
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


def feature(coordinates, kind='Polygon'):
    return {'type': 'Feature', 'properties': {'id': 'TEST'},
            'geometry': {'type': kind, 'coordinates': coordinates}}


def collection(item):
    return {'type': 'FeatureCollection', 'features': [item]}


class BoundaryQualityTests(unittest.TestCase):
    def check(self, item, **kwargs):
        return MODULE.check_boundaries(collection(item), **kwargs)

    def test_valid_outer_hole_and_disjoint_components(self):
        outer = [[0, 0], [6, 0], [6, 6], [0, 6], [0, 0]]
        hole = [[1, 1], [1, 2], [2, 2], [2, 1], [1, 1]]
        second = [[8, 0], [10, 0], [10, 2], [8, 2], [8, 0]]
        result = self.check(feature([[outer, hole], [second]], 'MultiPolygon'))
        self.assertTrue(result['ok'], result['issues'])
        self.assertEqual(result['counts']['holes'], 1)
        self.assertEqual(result['counts']['polygons'], 2)

    def test_bowtie_and_degenerate(self):
        for ring in ([[0, 0], [3, 3], [0, 3], [3, 0], [0, 0]],
                     [[0, 0], [1, 0], [2, 0], [0, 0]]):
            self.assertFalse(self.check(feature([ring]))['ok'])

    def test_outside_and_crossing_holes(self):
        outer = [[0, 0], [4, 0], [4, 4], [0, 4], [0, 0]]
        for hole in ([[5, 5], [6, 5], [6, 6], [5, 5]],
                     [[3, 1], [5, 1], [5, 2], [3, 1]]):
            self.assertFalse(self.check(feature([outer, hole]))['ok'])

    def test_overlapping_components(self):
        first = [[0, 0], [4, 0], [4, 4], [0, 4], [0, 0]]
        second = [[1, 1], [2, 1], [2, 2], [1, 2], [1, 1]]
        self.assertFalse(self.check(feature([[first], [second]], 'MultiPolygon'))['ok'])

    def test_unclosed_nonfinite_and_oversize(self):
        for ring in ([[0, 0], [2, 0], [0, 2], [1, 1]],
                     [[0, 0], [float('nan'), 0], [0, 2], [0, 0]],
                     [[0, 0]] * 1001):
            self.assertFalse(self.check(feature([ring]))['ok'])

    def test_catalog_bounds_must_contain_geometry(self):
        square = [[0, 0], [2, 0], [2, 2], [0, 2], [0, 0]]
        result = self.check(feature([square]), catalog=[{'id': 'TEST', 'bounds': [0, 0, 1, 1]}])
        self.assertFalse(result['ok'])

    def test_cli_failure_is_json_and_nonzero(self):
        with tempfile.TemporaryDirectory() as folder:
            asset = pathlib.Path(folder) / 'bad.geojson'
            catalog = pathlib.Path(folder) / 'catalog.json'
            asset.write_text(json.dumps(collection(feature([[[0, 0], [1, 0], [2, 0], [0, 0]]]))))
            catalog.write_text(json.dumps([{'id': 'TEST', 'bounds': [0, 0, 2, 0]}]))
            result = subprocess.run([sys.executable, str(ROOT / 'scripts/check-boundaries.py'), '--asset', str(asset), '--catalog', str(catalog)], capture_output=True, text=True, check=False)
            self.assertEqual(result.returncode, 1)
            self.assertFalse(json.loads(result.stdout)['ok'])


if __name__ == '__main__':
    unittest.main()
