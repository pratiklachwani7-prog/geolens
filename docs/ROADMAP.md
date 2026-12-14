# Roadmap

V1 continuation, 2026-12-15: [Proposal 002](designs/002-next-phase-proposal.md) covers a licensed India administrative-boundary pilot, explicit geographic accuracy models, lawful railway data/geometry and measured large-workspace optimization. Proposal only; owner design approval is required before implementing any of these workstreams. Private source publication and existing CI are authorized; releases/packages/deployment are not.

Phase 1: core map/spatial explorer; current authorized scope. Country boundaries supported where matched; state geometry is a reported limitation.

Phase 2: design spatial queries, radius/group/filter tools, richer comparisons and properly licensed state boundaries after assessing spherical topology requirements. No speculative endpoints now.

Phase 3: optional accounts, collections, cloud persistence, sharing, import/export, custom layers and collaboration; privacy and schema migration design first.

Phase 4: Indian train identity, source/destination, schedules, station ordering and stops. Obtain lawful, reliable schedule provider; distinguish a line joining stops from railway tracks.

Phase 5: licensed actual rail geometry, network graphs, traversal/pathfinding, route comparisons and intermediate infrastructure. Graph data quality and topology need independent validation.

Phase 6: provider redundancy, observability, scalable hosting, performance and mobile/accessibility expansion. Only add backend/PostGIS/caching infrastructure when measured requirements justify it.
