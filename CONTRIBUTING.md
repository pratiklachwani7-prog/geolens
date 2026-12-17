# Contributing

V2.2: run application commands in frontend. `npm run test:compat` runs Chromium/Firefox/WebKit with one worker after `npx playwright install firefox webkit`. Preserve all public tile/geocoder interceptions and data/licenses; read docs/MILESTONES.md and the live checkpoint before changes. Physical-device/release gates remain separate from local tests.

Read the design, ADR, current status and provider rules first. Phase 1 changes should solve a documented user requirement. Discuss future-phase scope before adding infrastructure.

Use locked dependencies (`npm ci`), small branches and Conventional Commits. Add behavior/regression tests at the domain, provider, workspace or browser interface; observe a meaningful failure before fixing production behavior. Never call public map/search providers in tests. Keep learning docs and traceability current. Run typecheck, lint, tests, production build and affected browser tests. Check dependency audit, diff and secrets before publishing. Do not commit generated artifacts or personal workspace data. Direct review is not independent review.
