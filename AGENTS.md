# GeoLens agent entry point

Read the host's `RTK.md` when available; prefix shell commands with `rtk` (PowerShell builtins via `rtk proxy powershell -NoProfile -Command ...`).

Read docs/PROJECT_STATUS.md, docs/HANDOVER.md, docs/DEVELOPMENT_PLAN.md, docs/adr/001-lightweight-spatial-workspace.md and docs/DATA_PROVIDERS.md before changes. The 2026-12-15 continuation supersedes the initial public-repository plan: create a new **private `GeoLens`** repository, connect origin, push main normally, set upstream, verify remote and existing CI. Preserve `ba41c5c` and all history. Do not change an existing repository's visibility, force-push, overwrite unrelated history, create releases/tags, publish packages, deploy externally or add paid services. Future phases require design approval before implementation.

Use project-engineering-workflow, tdd and verification-before-completion. Production behavior: meaningful RED → GREEN → review, scoped tests at approved domain/provider/workspace/browser seams. Systematic debugging for unknown failures. Update toLearn.md and feature traceability as code evolves. Never fabricate results or mark blocked checks complete. Use one test/browser worker on this constrained machine. Do not let automated browsers contact public map/search services; intercept with fixtures. No tile prefetch. Runtime service configuration does not authorize arbitrary data transmission.

Commands and continuation checkpoint are in README and PROJECT_STATUS. Do not rerun live provider requests in CI. No credentials in public runtime config. Keep code MIT and dataset licenses separate. Review actual remote state before publishing. No independent review claim without an actual reviewer.

Human-readable Markdown must stay at or below 600 lines where safe. Split only when needed, at logical boundaries into numbered continuation files; preserve existing learning IDs. Check root `screenshot/` for genuine user-provided images and label generated fixture captures honestly. Keep HANDOVER, release readiness and the exact publication/CI evidence current.
