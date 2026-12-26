# V2.11 source investigation — metadata checkpoint

Observed2026-12-26. This is source research in progress, not accepted production integration. Only public documentation and small metadata responses were read. No railway API enquiry, tiles, imagery, full boundary geometry, network dataset, credentials or paid service was requested.

## Railway geometry candidate

[Loko route documentation](https://loko.devh.in/docs/train-route-map) now describes a train-route GeoJSON endpoint, line/station features and matched/total hop counts. Its published example is dated25December2026. [Terms](https://loko.devh.in/terms) permit person-initiated app enquiries with visible attribution and prohibit scraping/bulk downloads; scripts/bots require a key. No key or origin impersonation was attempted.

The published route example does not include a track-source licence, network snapshot/version, independently checked alignment method or freshness record. Hop matching alone cannot establish the actual scheduled alignment. Next qualification must establish upstream rights/provenance, bounded geometry/size, identity/order and gaps, route-date/version meaning, abort/rate limits and accuracy wording. Fixture geometry can test a client but cannot supply that missing source evidence. Automated browsers remain fixture-only. Existing L1stations/L2schematic behavior remains; L3/L4and original M12/RAIL-M1are not marked accepted.

## Broader Indian administrative candidates

[Current ADM2 metadata](https://www.geoboundaries.org/api/current/gbOpen/IND/ADM2/) identifies736districts, represented year2021, source update2023, build November2026, Pathways Data/lgdirectory sources and **ODbL1.0**. Its reported maximum41402vertices exceeds the current single-ring1000vertex guard; the feature count also exceeds the100feature input guard. A recent build date is not a current administrative survey.

[ADM3 metadata](https://www.geoboundaries.org/api/current/gbOpen/IND/ADM3/) identifies6836subdistricts, represented year2018, the same source-update year and ODbL1.0, with reported maximum8835vertices. Subdistricts do not establish municipal, city or ward boundaries. Neither metadata response establishes SOI conformity, current legal boundaries or a validated parent/child hierarchy.

Do not assume all gbOpen assets use CC BY. Preserve dataset-specific licences separately from MIT code. A suitable integration needs bounded progressive regional packages, attribution/derivative-data obligations, exact source/version/hash, stable IDs/parent mapping, holes/topology/extent checks and honest dates. Existing100feature/10000vertex/1000ring-vertex/2MBguards are not relaxed to load a national file. No source geometry was downloaded or simplified in this investigation; current state/UT functionality remains unchanged.

## Basemap candidates

[OpenFreeMap quick start](https://openfreemap.org/quick_start/) lists Positron, Bright, Liberty, Dark and Fiord. [Current terms](https://openfreemap.org/tos/) provide best-effort availability and bounded optional offline provisions. GeoLens still permits no tile prefetch; this research does not change that guard. New styles must retain attribution, approved origins, overlays/camera and truthful fallback. Existing optional renderer cost/cache limits remain explicit.

[EOX licence conditions](https://cloudless.eox.at/license-non-commercial) distinguish freely attributable CC BY4.0 imagery for2016 from non-commercial/share-alike2018–2025imagery. [EOX FAQ](https://cloudless.eox.at/documentation/faq) permits the2016vintage in commercial embedded basemaps subject to attribution/fair use and no raw-tile dataset resale; no SLA. Any future imagery option must say2016/2017rather than imply current imagery. Actual WMTS endpoint/matrix/zoom/CORS/export and service limits still need inspection. No imagery option is enabled by this document.

Next: complete endpoint/licence/resource-budget review, then implement only suitable supported choices with fixture-based tests. Do not fabricate terrain, boundaries or a verified train alignment to fill a selector.
