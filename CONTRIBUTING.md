# Contributing

Read the design, ADR, current status and provider rules first. Phase 1 changes should solve a documented user requirement. Discuss future-phase scope before adding infrastructure.

Use locked dependencies (`npm ci`), small branches and Conventional Commits. Add behavior/regression tests at the domain, provider, workspace or browser interface; observe a meaningful failure before fixing production behavior. Never call public map/search providers in tests. Keep learning docs and traceability current. Run typecheck, lint, tests, production build and affected browser tests. Check dependency audit, diff and secrets before publishing. Do not commit generated artifacts or personal workspace data. Direct review is not independent review.
