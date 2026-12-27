# Fresh CI evidence

The shutdown investigation found that the workflow uploaded broad tracked evidence directories. Runs that failed before browsers still attached hundreds of historical files. Those artifacts did not establish fresh browser verification. The owner corrective brief explicitly requires this distinction.

`frontend/scripts/ci-evidence.py begin` records candidate evidence paths, modification times, lengths and SHA256 hashes before verification. `collect`, run even after failure, copies only newly created or rewritten files into the ignored staging directory. Rewriting identical bytes counts as a fresh capture because the file was actually written again. Existing repository evidence is never deleted. The manifest records exact GitHub commit/run identifiers, UTC timestamps, relative source paths, lengths and hashes; file presence alone is not a passing test or visual review.

Application and static Playwright suites use separate output directories so static cleanup cannot overwrite application traces. The application HTML report also has a dedicated directory. Only the staged directory is uploaded. Historical captures remain in Git for provenance and comparison, outside the current run artifact unless a test actually regenerates them.

Three Python contract checks verify exclusion/preservation of historical files, inclusion of new and identically regenerated output with hashes, and separate application/static failure outputs. Local integration ran one renamed-comparison browser case and all six root/nested static cases. Of1194baseline files, the collector staged only4fresh files (535870bytes): the static JSON report, two suite completion records and the application HTML report. The manifest is retained as `docs/evidence/v211/ci-evidence-local.json`, with null hosted identifiers because this was a local probe. Exact hosted verification remains required after publication.

No tests, assertions, timeout, worker limit, browser coverage, security checks or quality gates were removed. This changes artifact provenance and output isolation only. CI remains fixture-only; live-provider observations must be separately labelled and never substituted for deterministic regression evidence.

## Hosted packaging correction

Exact402d09be7338be5a4b5c84197b65d20440102279/[run52131683624](https://github.com/pratiklachwani7-prog/geolens/actions/runs/52131683624) passed104unit/7native,3collector contracts,110browser and6static cases plus required gates. Its downloaded12491554byte artifact contained a manifest for144fresh files, but three declared paths were missing: both hidden .last-run.json suite records and the application HTML report under .release-check. The141other files were present; historical RED/worker reports were correctly excluded. This is an actual post-upload verification failure despite successful Actions steps.

Root cause: upload-artifact excludes hidden paths by default. Collection preserved those known test outputs correctly, but upload filtered the staged internal paths. The upload now explicitly includes hidden files **only within the bounded evidence staging directory**. Repository/home/credential directories are not artifact inputs. Exact corrective hosted publication, download and all144-or-current manifest hash checks remain required; local collector success alone does not establish hosted packaging correctness.
