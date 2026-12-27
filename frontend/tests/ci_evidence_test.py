import importlib.util
import json
from pathlib import Path
import tempfile
import unittest


SPEC = importlib.util.spec_from_file_location(
    "ci_evidence", Path(__file__).parents[1] / "scripts" / "ci-evidence.py"
)


class EvidenceTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.docs = self.root / "docs/evidence"
        self.docs.mkdir(parents=True)

    def module(self):
        module = importlib.util.module_from_spec(SPEC)
        SPEC.loader.exec_module(module)
        return module

    def test_historical_evidence_is_excluded_and_preserved(self):
        old = self.docs / "old.png"
        old.write_bytes(b"historical")
        module = self.module()
        module.begin(self.root)
        result = module.collect(self.root)
        self.assertEqual(result["files"], [])
        self.assertEqual(old.read_bytes(), b"historical")

    def test_new_and_regenerated_evidence_have_hashes_and_relative_paths(self):
        regenerated = self.docs / "same.png"
        regenerated.write_bytes(b"same capture")
        module = self.module()
        module.begin(self.root)
        # Identical output is still fresh when a test actually writes it again.
        import os
        stamp = regenerated.stat().st_mtime_ns
        os.utime(regenerated, ns=(stamp + 1000000, stamp + 1000000))
        (self.docs / "new.json").write_text('{"passed": true}')
        result = module.collect(self.root)
        self.assertEqual({f["path"] for f in result["files"]}, {
            "docs/evidence/same.png", "docs/evidence/new.json"
        })
        for entry in result["files"]:
            self.assertEqual(len(entry["sha256"]), 64)
            copied = self.root / "frontend/.release-check/ci-evidence" / entry["path"]
            self.assertTrue(copied.is_file())

    def test_failure_outputs_are_retained_in_separate_suite_directories(self):
        module = self.module()
        module.begin(self.root)
        for suite in ["application", "static"]:
            path = self.root / "frontend/.release-check/ci-browser" / suite / "trace.zip"
            path.parent.mkdir(parents=True)
            path.write_bytes(suite.encode())
        manifest = module.collect(self.root)
        self.assertEqual(len(manifest["files"]), 2)
        saved = self.root / "frontend/.release-check/ci-evidence/manifest.json"
        self.assertEqual(json.loads(saved.read_text())["files"], manifest["files"])


if __name__ == "__main__":
    unittest.main()
