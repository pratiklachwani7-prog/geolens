# Real Indian railway integration plan

2026-12-21, owner real-data brief supersedes the synthetic-only runtime scope and UX-only stop for this functional integration. Baseline cb563df clean. No comprehensive redesign/native control/paid service/public deployment/history rewrite. Reuse existing normalization, layers, comparisons, map and library. Original M12/RAIL-M1 stay blocked until actual acceptance, never from HTTP/docs alone.

## Evidence and bounded selection

Fresh Loko documentation and December2026terms explicitly permit free third-party clients at https://lokox.devh.in without auth, CORS enabled,4requests/second/path. An older indexed February2026terms copy contains the obsolete frontend-only restriction; current browser terms returned200and match current product/docs. Python documentation requests returned403; no session/header/security bypass attempted. One ordinary browser search12951and its schedule returned real data; ADI→MMCT query returned nearby-terminal alternatives requiring explicit identity. No timetable was bundled as a real-data fixture or used as synthetic fallback.

Select Loko for deliberate direct browser enquiry, not scraping/server loops. Aggregate upstream provenance, refresh cadence/validity and track licensing/authority remain unspecified; never infer them from current retrieval. Keep track geometry unavailable pending evidence. No backend justified for this no-key client. Qrail advertises free100requests/day and API-key account; full name/station/coordinate/provenance contracts remain unverified. Compare and provide exact owner registration/clarification guidance separately, without paid registration or credential collection.

## Approved seams and implementation sequence

1. Provider adapter tests using documented/observed **response shapes with invented fixture values**, not fabricated expected real schedules: exact digit-string/name lookup, station selection, dated station-pair alternatives; bounded payload/status/abort/timeout/throttle validation.
2. Normalize Loko day1to existing day0, null origin/terminal events, repeated scheduled occurrences, skip explicitly non-stopping points; validate provider identity/order/coords. SHA256content version preserves exact references; retrieval instant is distinct from timetable validity. Default normalizer still rejects arbitrary current sources; accept only adapter-approved Loko input.
3. Extend existing add/resolve/map text for approved real services and date references, retaining synthetic paths/tests. Same L1/L2renderer, missing-coordinate gaps and shared marker identities. No invented L3/L4/track segments.
4. Normal Trains search defaults to real provider; fictional search remains separately explicit demo mode. Search summaries first, schedule only on explicit selection. Add real service into existing map, independent style/comparison/save, explicit ref reload with changed-version handling. Never substitute fiction on failure or ref mismatch; no automatic background real reload.
5. Fixture-only unit/browser/root+nested tests at provider/workspace/map/UI seams; one worker, block external tile/geocoder/API traffic in deterministic CI. Preserve original assertions and geometrical modes. Bounded live smoke is separate and user-requested, no loops/polling or quota-heavy schedule expansion.
6. Review actual source/results/permissions, update learning/code/provider/backend/acceptance/checkpoint records, required affected checks and normal commit/push/exact hosted CI. Decide original/new production milestones only from full observed criteria; retain authority/freshness/geometry limitations separately.

No new package is planned. Full unchanged visual/performance matrices are not rerun locally without an affected concern; integrated provider/layer/responsive/PWA/static seams and hosted required checks remain mandatory.
