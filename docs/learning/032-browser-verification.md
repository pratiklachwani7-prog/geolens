# GL-LEARN-032 — Browser evidence and limits

Status: used, not studied. Playwright1.66.0 and axe4.14.1 were already installed; no new dependency. Engines are versioned Playwright downloads in its standard user cache. `frontend/playwright.compat.config.ts` defines Chromium/Firefox/WebKit with one worker. Default config keeps the existing Chromium CI seam. Cross-engine tests need `npx playwright install firefox webkit` once.

`tests/e2e/visual-v21.spec.ts` runs14widths, five destinations, actual screenshots, dark axe checks and landscape coordinate submission. Other journeys exercise providers, imports/downloads, storage denial, marker focus, controls and PWA. Fixture routing blocks public map/search requests; browser tests must never probe public services for test convenience.

Use failures to distinguish product defects from obsolete expectations: wrong dark text was a real defect; moving country rendering into its own pane required the old canvas locator to name the new pane. The default line width deliberately changed3→5, so keyboard increment now persists6. Neither adjustment removes coverage. Exact-label form selectors can include option text; use the accessible combobox role/name for selects.

Screenshots show actual builds with local-grid fixtures. A screenshot alone doesn't prove a control works; tests also submit coordinates, switch destinations, open saved states, upload/download bytes and restore data. Axe checks only the rules it can automate. WebKit on Windows is not a real iPhone, iPad or Safari installation; Chromium is not a physical Android touch/keyboard/safe-area test. Browser zoom/OS text scaling and real virtual keyboards need the manual checklist.

Official study: [Playwright browser projects](https://playwright.dev/docs/test-projects), [emulation](https://playwright.dev/docs/emulation), [accessibility testing](https://playwright.dev/docs/accessibility-testing). Alternative: physical device/cloud farm; none provisioned or paid for. User-data preservation, no public provider requests and one worker constrain the harness.

Interview: what evidence does a green WebKit test provide, and what does it leave unknown? Exercise: reproduce a contrast failure, inspect its exact foreground/background, fix the semantic token, rerun the same test and document the limitation rather than claiming universal compliance.

- [ ] Explain engine/emulation/physical-device distinctions and reproduce a browser test.
