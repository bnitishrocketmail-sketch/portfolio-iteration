# Night Desk D4 · Foreground cleanup

**For Claude** — Apply this as an asset swap to the existing Night Desk illustration. Choose the installed version below. Keep the current framing, extension, scale, movement and all other artwork. No changes to the scene or site code are required.

## Why these files belong together

Thin pieces of the monitor and uneven grey areas appeared beside Nitish’s hair and shoulders. They were in the portrait’s separate shadow layer and moved with him. The cutout also had rough edges along the hair, sleeves and chair. The small Profile sleeve fill extended outside the revised outline.

The new cutout follows the illustration’s original contours and keeps its interior shading. The cleaned shadow follows the silhouette and contains no light streaks. The sleeve fill stays inside the right sleeve. Faint remnants in the transparent area around the chair base have been cleared. The master remains a 16-bit grayscale PNG with alpha. WebP exports are lossless.

## Existing 04 Profile homepage

1. Inspect the **intrinsic pixel dimensions** of the currently installed `/d4/foreground/nitish-and-chair.webp`. Use the height of the file even when the page is cropped.
2. Select one source folder from this table. Copy the three files under its `d4/foreground/` into the existing public `/d4/foreground/` directory, keeping their names. Replace the three together.
3. Preserve the layer order, x/y positions, dimensions, original camera bounds and existing parallax transforms. Leave the wall, monitor, desk, desk contact shadow, masks, cards, text and mobile fallback as they are.
4. Refresh cached image variants if the old strokes still appear. Check that the three served files retain their alpha channels and original sizes.

| Installed portrait | Copy from | Scene placement of portrait |
| --- | --- | --- |
| 893 × 2,145 px | `04-Profile/d4/foreground/` | x 2054, y 1724, w 1786, h 4290 |
| 893 × 1,168 px | `04-Profile-Original-Crop/d4/foreground/` | x 2054, y 1724, w 1786, h 2336 |

If installing the earlier lower extension now, apply that handoff first, then use the 2,145 px version above. This patch preserves whichever canvas is already installed. The original-crop folder works on its own with the earlier homepage assets.

| Layer in draw order | File | What changed |
| --- | --- | --- |
| 78 · sleeve-fill | `sleeve-fill.webp` | Trimmed the existing 29 × 73 px helper to fit beneath the right sleeve. |
| 79 · portrait-cast | `edge-light-and-shadow.webp` | Replaced detached light streaks and smudges with a soft neutral shadow at 897 × 779 px. |
| 80 · portrait | `nitish-and-chair.webp` | Cleaned the cutout and transparent background at the installed size. |

## Other D4 formats

Use these only when updating the corresponding design source or the five-frame scene. The standalone scene has different raster rounding from the Profile homepage.

- **D4-Web** — Replace the two files in `foreground/`. The portrait is 892 × 2,145 px and its shadow is 897 × 778 px.
- **D4-Portfolio** — Replace the two 16-bit PNGs in `foreground/`. The portrait is 1,784 × 4,289 px at (2055, 1724). Its shadow is 1,793 × 1,556 px at (2049, 1713).
- **Grouped source** — If the design uses a single merged foreground, use `D4-Portfolio/ready/nitish-chair-with-shadow.png` at (2049, 1713), size 1,793 × 4,300 px, instead of the two separate layers. Stacking both would double the shadow.

The file map includes dimensions and SHA-256 values before and after the swap. If the installed assets have been edited independently, compare them before overwriting. The earlier embedded previews and flattened references retain the former edges. Use the new comparison for this correction.

## Verify the result

Open `D4-Edge-Preview.html` locally. The comparison uses the extended Profile assets and omits page overlays so the entire silhouette is visible. Choose Slate, Light or Dark to inspect the hair tips, right ear, sleeve folds, armrest gaps and casters. Choose Desk and drag the slider to move the cutout across the monitor. On a phone, use Before and Cleaned.

In a local copy of the Profile page, both portrait heights were checked at viewport widths of 1,025, 1,280, 1,363, 1,440 and 1,920 px. Foreground size and placement stayed the same in each comparison. The master and all three WebP portraits have one connected silhouette. The interior pixels checked for each file match their source.

**Separate homepage observation** — At the original crop near 1,363 × 936, the rounded dark corner above the right shoulder belongs to the Brand loader card (`.fl4.loader-card`). Hiding that overlay during inspection removed the corner. Leave its layout unchanged in this pass. If reviewing that overlap later, test the card independently before editing any artwork.

