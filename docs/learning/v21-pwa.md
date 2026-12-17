# V2.1 learning: bounded PWA shell

## PWA-L01 — Installation and offline behavior are separate

A manifest describes app identity, start path, icons and display. It does not make provider data available offline. GeoLens supplies 192/512 icons and relative base paths; installed presentation remains browser-dependent. A service worker adds carefully scoped fetch behavior. Read [the design and source references](../designs/v21-mobile-readiness.md) before making platform claims.

## PWA-L02 — Default exclusion protects data boundaries

The worker handles only exact shell navigation and known local static asset paths with appropriate browser destinations. Same-origin alone is insufficient: configuration, API responses and imported/user data can also be same-origin. Map tiles and geocoders are excluded even if a future provider is placed behind the same origin. Explicit CacheStorage entries are bounded by count and bytes; browser HTTP caches remain separate.

## PWA-L03 — Update lifecycle is part of data safety

Replacing code underneath an editing session can combine incompatible page and worker versions. GeoLens leaves new workers waiting and never forces a reload or claims existing clients. Cache cleanup touches only obsolete versions under this application's scoped cache prefix. No storage migration, workspace deletion or arbitrary unregister occurs.

## PWA-L04 — Evidence has layers

The initial four missing-module/artifact failures established RED; seven focused tests now execute the real worker with event/cache fakes and verify its resource boundary, fallback and cleanup behavior. These fast tests complement browser lifecycle tests; they cannot prove installability, iOS behavior or actual network interception. Warm shell availability differs from a complete precached build graph. Physical-device checks and online/offline recovery are recorded separately, never inferred from a passing VM test.
