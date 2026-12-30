# Night desk · D5 update 2

**For Claude** — Add the Apple Pencil to Nitish’s landscape iPad. Keep the USB-C cable and Mac mini from the first update. Preserve all existing artwork, custom screen content, lighting, layout and parallax settings.

## Choose the starting point

- **Cable and Mac mini already installed** — Add just `desk/ipad/apple-pencil-shadow` and `desk/ipad/apple-pencil` with their matching extensions. Use the two new JSON records. If using the helper, update it and the JSON together. It reuses installed layers by ID and keeps their placements.
- **Original D4 scene** — Apply all seven transparent layers in this package. No earlier update is needed.

Choose `web/` for WebP or `master/` for PNG according to the existing manifest’s `edition`. Copy the required files into the current asset root, keeping the paths listed in that folder’s `additions.json`. Use the supplied `x, y, w, h` on the 5917 × 3963 canvas for either format. The web files use smaller raster dimensions.

## Placement and movement

| Detail | Draw order, back to front | What to check |
| --- | --- | --- |
| **Apple Pencil Pro** | `ipad` 61 → `apple-pencil-shadow` 61.25 → `apple-pencil` 61.5 → `ipad-clock` 62 | Both additions belong to `tablet`. The white barrel lies flush with the top edge and the tip points right. Keep the angle as exported. The contact shadow is clipped to the rim. Both pieces stay outside the replaceable screen mask. |
| Charging cable | `ipad-cable-shadow` 48 → `ipad-cable` 56 | Keep both in `tablet`. The plug meets the right edge, the cable drops behind the cup and the visible section ends behind the organizer’s left foot. |
| Mac mini | `organizer` 57 → `mac-mini-shadow` 57.5 → `mac-mini` 59 | Both additions belong to `shelf`. The silver computer rests on the top right with its front facing Nitish. The right sleeve overlaps its left edge. |
| Sleeve edge | `sleeve-fill` 78 → `portrait-cast` 79 → `portrait` 80 | Keep the edge fill with the foreground. Hide it with the shelf or computer to avoid a stray outline. |

Use straight alpha and normal source-over compositing. Sort by numeric `z` before drawing. For CSS, use sorted DOM order or assign consecutive integer indices after sorting. Apply one shared desktop transform. The Pencil moves with the iPad when the screen changes or the pointer moves.

## Optional integration helper

Use the parsed `additions.json` as `changes`. Pass the returned manifest into the existing mount call. Keep the existing host, paths, masks and options. With the original master shortcuts, the helper resolves desktop objects from D4’s component files so they overlap correctly.

```js
import {applyD5, showAddition} from './apply-d5.mjs'

const data = applyD5(window.D4_DATA, changes)
const studio = D4Scene.mount(host, {...existingOptions, data})
await studio.ready
```

To check the addition, call `showAddition(studio, data, 'pencil', false)` and then repeat with `true`. Only the Pencil and its contact shadow should change. Use `'cable'` and `'mini'` for the other two switches. The original D4 reference remains available for comparison.
