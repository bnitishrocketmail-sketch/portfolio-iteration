# Night Desk D4 · Lower canvas extension

**For Claude** — Keep the existing 04 Profile homepage. Give the Night Desk artwork more room below the chair. The only changed scene layers are the background wall and Nitish with the chair. Retain the current composition until Nitish selects a different crop.

The original image ended midway down the chair. The old portrait had only 96 master pixels below the visible edge. The new canvas adds **1,954 pixels below the original**, bringing it from 5,917 × 3,963 to 5,917 × 5,917. The origin remains at the top left. Every layer retains its existing x, y and width. The seat, dark trouser legs, chair lift, base and casters are newly illustrated below the old crop. The desk already ends at y = 3,416, so it needs no extension.

## Which folder to use

- **04-Profile** contains the two replacement WebPs for the existing [04 Profile Night Desk test](https://portfolio-iteration-4ps8.vercel.app/lab/04-profile?desk=on). Start here for the homepage. Keep the site's existing layer set, masks, cards, name placement, parallax and mobile fallback.
- **D4-Web** contains the full 44-layer web handoff for the five-frame scene. **D4-Portfolio** contains the full-resolution source, grouped alternatives, prints and 16-bit master. Both retain the original folder structure and filenames. Each folder has its own placement data and viewer.
- **D4-Extended-Preview.html** opens offline. **Full scene** shows the new bounds. **Old crop** shows the original composition. **04 Profile** shows the picture area alone using the homepage assets and crop settings. The surrounding homepage text and floating cards stay on the actual site. Use **Reveal below** and **Copy crop values** to review placement.

## Existing Profile homepage

Copy the two files from `04-Profile/d4/` over their corresponding public assets. Merge the following dimensions into the homepage scene data. The full D4 packages use different raster rounding and a different wall format. Keep these homepage-specific files together.

| Asset under /d4/ | x | y | Width | Previous height | New height | New file pixels |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `room/wall.webp` | 0 | 0 | 5918 | 3964 | 5918 | 2959 × 2959 |
| `foreground/nitish-and-chair.webp` | 2054 | 1724 | 1786 | 2336 | 4290 | 893 × 2145 |

Use `04-Profile/profile-changes.json` for the exact before/after records and file hashes. Set the **artwork bounds** to 5917 × 5917, with the same top-left origin. Keep the existing **camera bounds** at 5917 × 3963 for the current view. Using the new height to re-centre or rescale the camera would move every visible object.

### Crop logic

Preserve the stored X, Y and zoom. Use the current framing calculation with the original height of 3963. Subtract `extraBelow * scale` from its final vertical translation. Apply one shared transform to the background and foreground stages, before their existing pointer offsets. A positive value reveals more space below. It never changes the portrait independently.

```js
// Same coordinate system as the existing 04 Profile picture area.
function nightDeskCrop(width, height, view, extraBelow = 0) {
  const frameW = 5917, frameH = 3963
  const k = Math.max(width / (frameW - 68), height / (frameH - 32)) * view.zoom
  const rangeX = Math.max(0, (frameW - width / k) / 2 - 34)
  const rangeY = Math.max(0, (frameH - height / k) / 2 - 16)
  const cx = frameW / 2 - view.x * rangeX / 100
  const cy = frameH / 2 - view.y * rangeY / 100
  const reveal = Math.max(0, Math.min(1954, extraBelow))
  return { k, x: width / 2 - cx * k, y: height / 2 - (cy + reveal) * k }
}
```

Use **0** as the default. **320** is a preview example at X 22, Y −60 and 1.25× zoom. At 1440 × 900 it shifts the crop by about 81 display pixels. Larger offsets can place the shoulders over a floating card. Check the live overlay at the selected width before settling on a value. The extra slider is for review only.

## Quality checks

All 23,449,071 pixels of the original 16-bit master frame match the same rectangle in the extended still. The old foreground and wall samples are preserved in the full-resolution sources. On the Profile cutout, one half-transparent padding row beyond the old frame was completed to remove a seam. The new lower section was checked with raised shadow contrast. The web cutouts are lossless WebP.

The current picture area was compared locally before and after the swap at 1025 × 900, 1280 × 720, 1363 × 936, 1440 × 900 and 1920 × 1080. The zero-offset crops matched at all five sizes. After integration, refresh stale image variants, keep lossless sources, and check the join at 100% and 200% on a dark screen. Check both pointer extremes and reduced motion. Keep the existing site and all unrelated artwork untouched.
