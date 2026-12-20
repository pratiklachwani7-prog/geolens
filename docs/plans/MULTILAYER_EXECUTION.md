# Multi-group and railway functional implementation plan

2026-12-20. Baseline a01a68f; inspect actual refs before publishing. [ADR003](../adr/003-independent-geographical-layers.md). [Feature tracker](../MULTILAYER_MILESTONES.md). Original15/16implementation and blocked M12 remain separate. Owner design approval is rejected/pending; no final UX redesign before Antigravity material.

1. Audit existing group/geometry/library and railway source/tests. Record bounded source delta, no repeated nationwide downloads/research.
2. RED→GREEN canonical ordered shared group memberships + persistence validation and independent map geometry. Preserve legacy controls/global ungrouped modes.
3. Extend functional group management, bulk selection/direct-add target, styling/order/visibility/fit/recovery; accessible contextual panels, no new design system.
4. Saved-group snapshots and collections through existing library; compatible import/export and corruption/quota/migration tests.
5. Independent summaries/contextual multi-group comparison including supported bounded overlap/union; numeric assumptions and literal reference tests.
6. Verify groups/browser/performance and logical commit.
7. Reuse normalized railway contracts; provider/search/ordered station pairs and explicit synthetic catalog. Loading/empty/failure/abort tests.
8. Multi-train layers, shared stations, timetable details, L1/L2 classifications, comparisons, fit and persistence. Real provider remains blocked.
9. Integrated single-map regression, keyboard/mobile/dark/axe, representative resource measurements and actual fixture screenshots. Preserve existing tests; update assertions only for intentional behavior without removing coverage.
10. Full affected unit/native/types/lint/format/build/audit/geometry/browser checks; bounded secrets/docs; learning/code maps/status; verified normal commits/push and exact-head hosted CI. No deployment/tag/paid service.

Do not stop at decorative controls. Every completed row needs executable behavior and observed verification. Milestones stay pending/in progress until that evidence exists. Keep checkpoint updated through long execution.
