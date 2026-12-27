# GL-LEARN-056 — CI evidence provenance

Status: implementation verified locally; owner study pending.

A large artifact can contain no fresh browser results. Uploading tracked screenshot folders after a unit failure gives historical captures a new download date without running the browser. Test logs and exact source identifiers are the authority for what executed.

The GeoLens workflow now records a pre-verification file baseline, then stages only evidence created or rewritten during that run. SHA256 identifies bytes; modification metadata also detects a test regenerating identical bytes. A manifest links relative paths and hashes to the exact hosted commit/run. Presence does not prove that a case passed or a human inspected the image.

Playwright clears its configured output directory. Giving application and static suites the same directory can destroy earlier failure traces. Dedicated output roots preserve both suites; the final collector runs after failure and never deletes source evidence.

Code: `frontend/scripts/ci-evidence.py`, `frontend/tests/ci_evidence_test.py`, `.github/workflows/ci.yml`. [Implementation and local verification](../design/v211/CI_EVIDENCE.md).

- [ ] Explain why an artifact upload after a failed unit test is not browser verification.
- [ ] Distinguish source identity, byte integrity, freshness, test outcome and visual acceptance.
- [ ] Demonstrate exclusion of historical files and inclusion of identically regenerated captures.
- [ ] Show how separate output roots preserve two suites' failure traces.

Interview prompt: how would you prove a screenshot was produced by the workflow under review rather than copied from the repository?
