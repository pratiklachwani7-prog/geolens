# GL-LEARN-060 — Random action tests, default colors and map framing

Status: Used in the V2.11 corrections; not yet studied by owner. Priority: High · Difficulty: Intermediate · Introduced: 2027-01-02.

**Random action tests.** A normal test follows one path that somebody thought of. A model test picks many actions at random and checks rules that must always hold: no group may refer to a missing place, nothing may be drawn for a deleted group, and a saved map must reopen unchanged. The random numbers come from a fixed seed, so a failure can be repeated exactly. `map-lifecycle-model.test.ts` found two groups with the same default color in 19 of 24 sequences, which the ordinary tests had missed.

**Default colors.** The old choice counted every color on the map together. Once places had used all eight, a new group could repeat another group's color. `createColorAllocator` now asks first which colors the *same kind* of item has not used.

**Framing.** Fitting a map to its places is not enough when buttons lie on top of the map. `framing.ts` measures the buttons and keeps room for a pin and its label. On a very short map it gives some of that room back, so the places never shrink to nothing.

**Secure origins.** Browsers offer some features only on `https` and on `localhost`. A phone that opens `http://192.168.x.x` gets no `crypto.randomUUID` and no `crypto.subtle`, so the app stopped before it drew anything, although every test on `127.0.0.1` passed. `webCrypto.ts` uses `getRandomValues`, which works everywhere, and a small SHA-256 that is compared with Node's own for 200 lengths. It only tells two schedules apart; never write your own code to protect secrets.

Files: `frontend/src/domain/workspace.ts`, `frontend/src/map/framing.ts`, `frontend/tests/map-lifecycle-model.test.ts`, `frontend/tests/e2e/map-framing.spec.ts`. Resource: [MDN, getBoundingClientRect](https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect). Interview: why must a random test use a seed? Exercise: add "hide a group" and "export, then import" to your own small model test and name the rule each could break.

- [ ] Repeat one sequence by its number; explain the color rule; explain why the padding is measured and not fixed.
