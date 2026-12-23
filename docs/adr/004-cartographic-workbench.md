# ADR004: Cartographic workbench presentation

Status: accepted internally for implementation,2026-12-23. Owner visual/device acceptance is separate and remains CHANGES_REQUESTED.

## Context

The owner authorizes a full creative redesign, superseding older UX-only stops. Existing algorithms, Leaflet, models, provider contracts, local workspaces and Git history must survive. The required design foundation is the owner's AI Design Intelligence System V1.0.0 at E:/AI/DESIGN_INTELLIGENCE_SYSTEM; [consulted source snapshot](../design/redesign/knowledge-base-snapshot.json) and [integration](../design/redesign/RESEARCH_INTEGRATION.md) record source IDs and the manifest/provenance discrepancy.

## Decision

Use three primary destinations: Workspace, Layers and Saved. Search places or trains is a labelled header task; Settings is secondary. Default and old #home resolve to Workspace. Old #map/#new/#layers/#saved remain meaningful. Browser Back uses native hash history. The app keeps one mounted map and one existing reducer/library; no router or UI framework dependency is needed.

Desktop uses a352px left inspector and continuous map. Tablet720–1099 uses304px; below720 the inspector occupies its own row below the map. Expanding the phone inspector resizes the map rather than covering its markers. Explicit buttons and keyboard sheet controls remain available; short phone landscape uses two columns. Dynamic viewport/safe-area CSS is an enhancement, not a physical keyboard certification.

Ungrouped geometry uses a native selector; group-specific modes remain local to each group. Secondary camera commands use native Map actions disclosure. Layers exposes independent group, train-management and boundary sections. Train search and management share RailwayPanel callbacks/models; management-only presentation performs no enquiry. Saved uses the existing library and file handling.

Use semantic mineral/pine surfaces, locally licensed Figtree and compact separator rows. User group/train colors are data and retain their values. Dark local-country context changes presentation only; public tile imagery is never silently recolored. Permanent place labels show concise names; marker accessible identities retain complete group membership/order. Railway hover labels retain their source/service detail.

Search drafts remain session memory, bounded by existing input limits. Leaving search aborts requests and discards results; returning restores text/paste choices without resubmission. No search draft is added to browser persistence, backups or network traffic. Storage warnings participate in normal inspector flow so navigation remains reachable.

## Alternatives and consequences

List-first composition gave up half the map; command-overlay composition covered geographic entities and added open/dismiss work. Actual rendered alternatives and corrective iterations are in [design review](../design/redesign/DESIGN_REVIEW.md).

The header has fewer primary links, so existing browser tests legitimately change navigation steps and global-mode selectors while preserving feature assertions. Native details retain familiar keyboard behavior; disclosure menus require deliberate opening. Phone users trade simultaneous list height for map context and can expand the inspector explicitly. No platform-specific gesture system or animation library is introduced.

Domain/provider/storage code is reused. Source publication and passing automation cannot establish source freshness, actual tracks, SOI conformity, provider capacity, owner approval, physical-device behavior or public HTTPS hosting. These remain release gates in [redesign readiness](../REDESIGN_READINESS.md).
