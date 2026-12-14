# GeoLens agent entry point

Read `C:\Users\FIRST\.codex\RTK.md` when available; prefix shell commands with `rtk` (PowerShell builtins via `rtk proxy powershell -NoProfile -Command ...`).

Read docs/PROJECT_STATUS.md, docs/DEVELOPMENT_PLAN.md, docs/adr/001-lightweight-spatial-workspace.md and docs/DATA_PROVIDERS.md before changes. Owner authorized autonomous Phase 1 development, new public repository and verified publication. No paid resources or unapproved later phases. Preserve existing changes and never expose personal information or credentials.

Use project-engineering-workflow, tdd and verification-before-completion. Production behavior: meaningful RED → GREEN → review, scoped tests at approved domain/provider/workspace/browser seams. Systematic debugging for unknown failures. Update toLearn.md and feature traceability as code evolves. Never fabricate results or mark blocked checks complete. Use one test/browser worker on this constrained machine. Do not let automated browsers contact public map/search services; intercept with fixtures. No tile prefetch. Runtime service configuration does not authorize arbitrary data transmission.

Commands and continuation checkpoint are in README and PROJECT_STATUS. Do not rerun live provider requests in CI. No credentials in public runtime config. Keep code MIT and dataset licenses separate. Review actual remote state before publishing. No independent review claim without an actual reviewer.
