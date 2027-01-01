# Portfolio image replacements

**Claude, update only the image files listed in `replace.csv`.** Keep the current portfolio implementation and the approved designs. Use this package alongside `Portfolio-Claude-Handoff-v2.zip` and `Lab-Claude-Handoff.zip`. It supersedes only the matching PNGs in those handoffs.

## Why the images looked soft

The original Spinny car page was 420 px wide. The desktop viewer can display it at 490 CSS pixels, which needs 980 image pixels on a 2× screen. The browser had to enlarge the original. Some project thumbnails also had small images baked into a much larger canvas. Exporting that same canvas at a larger size would have preserved the blur.

I exported 61 screens and 10 supporting graphics from their Figma layers at 4×, recovered the matching 1024 px CashKaro burger illustration, and rendered the existing cards and covers again from their layers. The Spinny car page is now 1680 × 3648 px. Embedded photos and raster artwork retain the detail available in their originals.

## Files to replace

| Folder in the ZIP | Count | Use |
| --- | ---: | --- |
| `Portfolio-Assignments-v2/assets/` | 72 | Screens, detail graphics and artwork for the four assignments |
| `Portfolio-Assignments-v2/thumbnails/` | 4 | Projects cards, 2100 × 2268 px |
| `Portfolio-Assignments-v2/covers/` | 4 | Case study headers, 3300 × 1500 px |
| `Lab-Projects/covers/` | 2 | Multi-store navigation and Motion design system covers, 3300 × 1500 px |

## Implementation

1. Match each path to its existing image. If the project has moved, use the previous file hash and the placement in `replace.csv` to confirm the match. The same slug appears in both `covers` and `thumbnails`. Copy only matching PNGs, keeping current public paths. Leave unlisted files in place. Skip unused assets without adding new placements.
2. Keep the current CSS dimensions, aspect ratios, crops, object positioning, labels, copy, page order, tabs and interactions. Larger pixel counts do not change the intended display size. A few Figma bounds round by a pixel or two at export.
3. Where the card or cover uses live layers, retain those layers and replace the referenced images. Keep the Lab loop, navigation prototypes and motion components interactive. Use a cover PNG only where the current implementation uses a static cover.
4. Rebuild existing responsive image variants from the new masters and refresh stale image caches. Keep the current loading strategy. For an enlarged screen, verify the browser receives a sufficiently large candidate, such as at least 980 px for a 490 px viewer on a 2× display. Keep the previous HTML previews, PDF boards and listing screenshots out of the image pipeline.

## Acceptance check

Check the Projects cards, each header and the enlarged galleries at desktop and mobile widths. Inspect the Spinny timeline, YesMadam notification, OneApp specialist details and CardGenius spend labels. Verify the current source and displayed dimensions in the browser. Confirm the diff contains only image replacements, then report any unmatched paths separately. Leave the Figma files and any unrelated work untouched.
