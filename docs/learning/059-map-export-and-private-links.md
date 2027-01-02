# GL-LEARN-059 — Exporting a live map and sharing it without a server

Status: Used in export and sharing; not yet studied by owner. Priority: High · Difficulty: Advanced · Introduced: 2027-01-02.

**Export.** A browser refuses to read pixels back from a canvas that contains an image from another site unless that site allows it (CORS). Such a canvas is *tainted*. `captureMap` therefore treats a refused tile as an error and saves nothing, because a map with missing tiles would look finished but be wrong. The PDF is written by hand: a header, numbered objects, a JPEG stream and a table of byte positions.

**Sharing.** The part of an address after `#` never leaves the browser, so a map can travel inside a link without any server. The data is compressed, then encoded with URL-safe characters. A link is untrusted input: `shareLink` limits its length *and* the unpacked size, because a tiny compressed text can expand to gigabytes. It then runs the same strict validation as a file import and asks before opening. Anyone holding the link can read the map, so your own pins are left out unless you tick the box.

Files: `frontend/src/features/export/`, `frontend/src/features/share/shareLink.ts`, `frontend/tests/share-export.test.ts`. Resource: [MDN, CORS-enabled images](https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/CORS_enabled_image). Interview: why check the size while unpacking rather than after? Exercise: add a version 2 link format while version 1 links keep working.

- [ ] Explain a tainted canvas; trace a link from address to saved map; explain both size limits.
