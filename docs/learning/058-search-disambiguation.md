# GL-LEARN-058 — Ranking and disambiguating search results

Status: Used in the railway search; not yet studied by owner. Priority: High · Difficulty: Intermediate · Introduced: 2027-01-02.

A search for "Delhi" has several correct answers, so choosing one silently is a bug even when the choice is plausible. `rankStations` gives each station a small score (code, whole name, start of name, word in name) and removes repeats with a `Map` keyed by station code. `resolveStation` then returns a *discriminated union*: a station, a choice to make, or a message. TypeScript makes the screen handle each case.

Two related ideas: a stable sort keeps the provider's order among equal scores, and cutting a list (`slice`) before sorting it can hide the best results.

Files: `frontend/src/features/railway/stationResolution.ts`, `frontend/tests/station-resolution.test.ts`. Resource: [TypeScript narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html). Interview: why can HTTP 200 still be a failure? Exercise: add a rank for abbreviations and write the failing test first.

- [ ] Explain the ranking; trace "Delhi" through each result kind; explain deduplication by identity rather than by name.
