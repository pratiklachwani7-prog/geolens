# V2.1 typography assets and integration guidance

Retrieved and verified: 2026-12-16. Scope: font assets and design guidance only;
the application stylesheet and visual integration are owned by the redesign.

## Selected fonts

Use **Bricolage Grotesque** for headings and **Figtree** for body text and controls,
as requested in the V2.1 brief. Two unmodified official Google Fonts Latin WOFF2
responses are stored locally. No npm dependency or runtime Google Fonts request
is needed. Self-hosting avoids disclosing visitors' font requests to a third party
and keeps the application usable when that service is unavailable.

| Family              | Local file in `frontend/public/fonts/`     | Normal weight range |  Bytes | CDN revision |
| ------------------- | ------------------------------------------ | ------------------- | -----: | ------------ |
| Bricolage Grotesque | `bricolage-grotesque-latin-variable.woff2` | 200–800             | 77,836 | v10          |
| Figtree             | `figtree-latin-variable.woff2`             | 300–900             | 20,156 | v9           |

Total font payload: **97,992 bytes (95.70 KiB)** before HTTP overhead. Variable
files cover the requested weight ranges without shipping one file per weight.
These are Latin subsets, not the complete families. Non-Latin place names must
fall back to installed system fonts; no Indic coverage is claimed. Italics are
not included. Avoid relying on synthetic italics for important distinctions.

The official [Google Fonts stylesheet request](https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&family=Figtree:wght@300..900&display=swap)
was retrieved with a modern browser user agent to select its Latin WOFF2
responses. Its Bricolage request includes optical sizes 12–96. Use
`font-optical-sizing: auto` where supported. The CSS supplies the weight ranges;
the local WOFF2 headers report version 1.0. CDN revisions v10/v9 and that container
version are recorded separately: neither is asserted to be an upstream semantic
family release version. The exact binary hashes identify this snapshot.

## Exact sources and integrity

The machine-readable [SOURCES.json](../../frontend/public/fonts/SOURCES.json)
contains the exact download URLs, license URLs, sizes, ranges and SHA-256 values.

**Bricolage Grotesque**

- [Official WOFF2 asset](https://fonts.gstatic.com/s/bricolagegrotesque/v10/3y9K6as8bTXq_nANBjzKo3IeZx8z6up5BeSl9D4dj_x9PpZBMlGIInE.woff2).
- SHA-256: `c85c2f55d133d94342abacbf91eaff0c57422b626e2f62c34bdd45b3c19c16a5`.
- [Pinned Google Fonts OFL notice](https://raw.githubusercontent.com/google/fonts/f2b2c93db528b83e98aba39a5d17ca0decd5ca63/ofl/bricolagegrotesque/OFL.txt),
  copied completely as `bricolage-grotesque-OFL.txt`.
- License SHA-256: `4b5a7d8f37f5602621c8a8d7358a6a2e71317e6c231c661e15aef0275d3e07ba`.
- Copyright 2022 Bricolage Grotesque Project Authors; upstream project:
  [ateliertriay/bricolage](https://github.com/ateliertriay/bricolage).

**Figtree**

- [Official WOFF2 asset](https://fonts.gstatic.com/s/figtree/v9/_Xms-HUzqDCFdgfMm4S9DQ.woff2).
- SHA-256: `4ba7d3d096695818fe0686be4f1e82c6b05134e18a22260336130335027462dd`.
- [Pinned Google Fonts OFL notice](https://raw.githubusercontent.com/google/fonts/979fa3c1cbe8271f2e435dc57a78d35e46944159/ofl/figtree/OFL.txt),
  copied completely as `figtree-OFL.txt`.
- License SHA-256: `140d37233e7f3ce7313798befa9600893bcceaf41a55fa0fa5ad52f7f657a268`.
- Copyright 2022 Figtree Project Authors; upstream project:
  [erikdkennedy/figtree](https://github.com/erikdkennedy/figtree).

Both fonts use **SIL Open Font License 1.1**. Retain their separate complete
copyright/license notices when redistributing the assets. Embedding with the app
is permitted by those notices. Do not describe the fonts as MIT licensed, sell
the font files alone, or imply author endorsement. The binaries were not edited;
local descriptive filenames do not change their internal font names. Future
updates should re-check sources, notices and hashes together.

## Integration guidance

Suggested declarations for the root hosting case:

```css
@font-face {
  font-family: "Bricolage Grotesque";
  font-style: normal;
  font-weight: 200 800;
  font-display: swap;
  src: url("/fonts/bricolage-grotesque-latin-variable.woff2") format("woff2");
}

@font-face {
  font-family: "Figtree";
  font-style: normal;
  font-weight: 300 900;
  font-display: swap;
  src: url("/fonts/figtree-latin-variable.woff2") format("woff2");
}
```

Resolve asset URLs through the project's configured Vite base and verify a
subpath build before adopting these declarations. Do not hand-build an origin
root URL in JavaScript for a deployment under a path prefix. Match any preload
URL to the actual resolved CSS URL to avoid duplicate downloads.

- Body/control stack: `'Figtree', ui-sans-serif, system-ui, -apple-system,
BlinkMacSystemFont, 'Segoe UI', sans-serif`.
- Heading stack: `'Bricolage Grotesque', 'Figtree', ui-sans-serif, system-ui,
sans-serif`.
- `font-display: swap` shows fallback text immediately. Inspect layout shift and
  clipped labels after the swap; no metric override is supplied without measured
  fallback metrics.
- Preload only a demonstrably critical font, starting with Figtree if useful.
  Use `as="font" type="font/woff2" crossorigin` for that local preload. Do not
  preload every font by default or add Google preconnects for self-hosted assets.
- Keep font requests same-origin. The app's existing CSP must allow these local
  fonts; this task introduces no remote font origin.
- Use `font-variant-numeric: tabular-nums lining-nums` on coordinate, length,
  measurement and area values. Verify actual alignment in the browser; feature
  requests gracefully fall back when a font lacks the requested glyph variant.
- Keep sentence case, meaningful labels and comfortable line lengths. Avoid
  tiny uppercase metadata as a substitute for hierarchy.

Suggested fluid scale, to be checked against the actual panels:

| Role                               | Suggested size                          | Line height | Weight  |
| ---------------------------------- | --------------------------------------- | ----------- | ------- |
| Page/workspace heading             | `clamp(1.5rem, 1.1rem + 1.6vw, 2.5rem)` | 1.1–1.2     | 650–750 |
| Panel heading                      | `clamp(1.125rem, 1rem + 0.5vw, 1.5rem)` | 1.25        | 600–700 |
| Body and primary controls          | `1rem`                                  | 1.5         | 400–500 |
| Compact labels and numeric details | `0.875rem`–`0.9375rem`                  | 1.4–1.5     | 450–550 |

Use relative units and permit text zoom; do not shrink controls to force the
layout to fit. Keep prose near 45–75 characters per line when space permits.

## Palette contrast decisions

Ratios below were calculated from the brief's exact sRGB hex colors using WCAG
relative luminance. Normal text needs 4.5:1; large text needs 3:1. Actual states,
transparency, overlays and rendered text still require integration checks.

| Foreground      | Background           |   Ratio | Decision for normal text       |
| --------------- | -------------------- | ------: | ------------------------------ |
| White           | Navy `#141B4D`       | 16.23:1 | Pass                           |
| White           | Royal blue `#2B3A9E` |  9.54:1 | Pass                           |
| White           | Periwinkle `#4F63D8` |  5.11:1 | Pass                           |
| Navy            | Mist `#E6EBFD`       | 13.66:1 | Pass                           |
| Navy            | Lavender `#EEF0FF`   | 14.33:1 | Pass                           |
| Navy            | Peach `#FFE9E0`      | 13.90:1 | Pass                           |
| White           | Coral `#F2745F`      |  2.82:1 | Fail, including large text     |
| Navy            | Coral `#F2745F`      |  5.75:1 | Pass; use for waypoint numbers |
| White           | Success `#3DBE8B`    |  2.35:1 | Fail                           |
| Navy            | Success `#3DBE8B`    |  6.91:1 | Pass                           |
| White           | Error `#E5484D`      |  3.91:1 | Fail                           |
| Navy            | Error `#E5484D`      |  4.15:1 | Fail                           |
| Error `#E5484D` | White                |  3.91:1 | Fail                           |

Preserve coral as the accent but use navy small text/numbers on it, including
waypoint badges. Use navy text on success surfaces. Keep error red for icons,
borders or decorative accents and render the message in navy on a light surface;
if filled error buttons or red text are introduced, choose and measure a darker
error tone. Communicate status with text/icons as well as color. Navy text on
white is 16.23:1; royal and periwinkle text on white are 9.54:1 and 5.11:1.

## Verification and remaining integration work

Checked both WOFF2 magic headers, declared container lengths and recorded
versions; verified binary and full-license SHA-256 hashes and SIL OFL 1.1 notices.
Only these two Latin WOFF2 files and their accompanying provenance/license files
were added. No browser, full test suite or application styling was run or changed
for this bounded asset task. The redesign owner must verify loading on root and
subpath builds, no third-party font requests, fallback text, Indic names, numeral
alignment, text zoom, layout stability and rendered-state contrast.
