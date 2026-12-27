"""Stage only evidence written by this CI run; never remove repository evidence."""
import argparse
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import shutil


def candidates(root):
    docs = root / "docs/evidence"
    browser = root / "frontend/.release-check/ci-browser"
    paths = [p for p in docs.rglob("*") if p.suffix in {".png", ".json"}]
    paths.extend(browser.rglob("*"))
    return sorted(p for p in paths if p.is_file() and not p.is_symlink())


def signature(path):
    stat = path.stat()
    return [stat.st_mtime_ns, stat.st_size, hashlib.sha256(path.read_bytes()).hexdigest()]


def begin(root):
    folder = root / "frontend/.release-check"
    folder.mkdir(parents=True, exist_ok=True)
    baseline = {p.relative_to(root).as_posix(): signature(p) for p in candidates(root)}
    record = {
        "startedAt": datetime.now(timezone.utc).isoformat(),
        "headSha": os.environ.get("GITHUB_SHA"),
        "runId": os.environ.get("GITHUB_RUN_ID"),
        "baseline": baseline,
    }
    (folder / "ci-evidence-start.json").write_text(json.dumps(record), encoding="utf-8")
    return record


def collect(root):
    folder = root / "frontend/.release-check"
    record = json.loads((folder / "ci-evidence-start.json").read_text(encoding="utf-8"))
    destination = folder / "ci-evidence"
    destination.mkdir(parents=True, exist_ok=True)
    files = []
    for path in candidates(root):
        relative = path.relative_to(root).as_posix()
        current = signature(path)
        if record["baseline"].get(relative) == current:
            continue
        target = destination / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(path, target)
        files.append({"path": relative, "bytes": current[1], "sha256": current[2]})
    manifest = {
        "method": "New or rewritten files since the pre-verification baseline; historical files excluded.",
        "startedAt": record["startedAt"],
        "collectedAt": datetime.now(timezone.utc).isoformat(),
        "headSha": record["headSha"],
        "runId": record["runId"],
        "files": files,
    }
    (destination / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    return manifest


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["begin", "collect"])
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[2]
    result = begin(root) if args.action == "begin" else collect(root)
    print(json.dumps({"action": args.action, "files": len(result.get("files", result.get("baseline", {})))}))
