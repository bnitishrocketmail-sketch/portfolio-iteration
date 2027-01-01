# Assignment phone frames

## Brief for Claude

Apply this correction to the four interview assignments in the existing 04 Profile portfolio. Use the same phone dimensions and corner treatment that Magic Scale and Lenskart use. Make each preview legible inside its frame, with space below the bottom action, and keep each full screen available on click.

Use the files in `patch/`. The interactive preview and the screenshots in `review/` are for visual comparison only. Keep the current high-resolution files, paths and source densities. This handoff supersedes only the phone presentation rules from the earlier assignment handoff.

### What went wrong

The original assignment components sized devices as a percentage of each panel. A taller Figma export made a taller phone. The gallery instead used a top-aligned cover crop, and several booking screens placed a “View full screen” badge over the UI. At 1440 × 900, one YesMadam row had three equal-width screens with heights of about 608, 905 and 608 px. The existing portfolio phone at that viewport measures 158 × 342.3 px.

### Scope

| Project route under `/lab/04-profile/projects/` | Phone screens | Visual check |
| --- | ---: | --- |
| `spinny-test-drive` | 16 | The loan states share a baseline. Both buttons fit above the bottom corners. |
| `yesmadam-babysitter` | 17 | Discover, Understand and Set up share a frame and action baseline. Lock screens retain their original home indicator. |
| `oneapp-home-services` | 19 | Check Germany and Greece. Compare the booking row, the extra-work request and the final bill. Home indicators line up. |
| `cardgenius` | 7 | Check the recommendation drawer and full card page. The action stays clear of the corners. |
| **Total** | **59** | The CardGenius wireframes and icon study are two additional gallery items. Keep them as boards. |

Leave all non-assignment projects, the Lab, Night Desk, thumbnails, hero artwork, inline detail illustrations, copy, tabs, order, page header and themes as they are. Preserve the full-size viewer, keyboard navigation, gestures and focus behavior. The review toolbar belongs only to the offline HTML.

## Implementation

1. In the source for `Assign04`, place `assignment-phones.mjs` and `assignment-phones.css` next to the assignment module. Keep `assignment-phones.d.mts` alongside for TypeScript. Import the stylesheet **after** the current assignment CSS. Keep the portfolio’s existing base CSS.

```js
import { assignmentPhone } from './assignment-phones.mjs';
import './assignment-phones.css';
```

2. Find the shared figure helper that outputs `figure.screenFig > button.screen[data-zoom]`. This is `shot(id, caption, extra)` in the earlier handoff. The article and the “View all screens” gallery should both call it. Change the single image expression inside that button. Use your existing image builder and variable names.

```diff
- ${img(id, '', name)}<span>${icon('more')}</span>
+ ${assignmentPhone(id, img(id, '', name))}<span>${icon('more')}</span>
```

The helper takes the existing trusted HTML string for an image, including `srcset`, `alt`, `--ar` and loading attributes. Keep the current button, accessible name, `data-zoom`, icon and caption. Each frame still has one click target. A repeated header or footer uses the same image URL and is hidden from assistive technology. No new image files, observers or event handlers are needed.

3. Leave the image builder in `.zoomarea` untouched. Its image should have natural proportions and square clipping bounds so all four source corners can be inspected. Keep the existing tap-to-fit, scrolling and next/previous logic. Apply the patch once in the figure helper. Wrapping the generic image function would also frame illustrations and the enlarged view.

4. Verify the result locally on the [assignment routes](https://portfolio-iteration-4ps8.vercel.app/lab/04-profile/projects?assignments=on). Append `?assignments=on` when the portfolio feature flag is off. Build from source. Do not edit deployed bundles.

### How the sizing works

- Read `--ph-w` on `.asg4` before entering the narrower `.story` query container. The registered CSS length resolves at the portfolio frame and is inherited by the story and dialog. Reading `12.2cqw` inside the story would measure the wrong container.
- Match `9 / 19.5`, the existing responsive corner radius, `--ios-k` and `--ios-shape`. Keep an actual 3 CSS px inset for the glass on every side. The border stays outside the content. An exported home indicator never gets a second one.
- The portfolio uses `clamp(125px, 12.2cqw, 158px)` on desktop. At 1024 px and below it sets `--ph-w` to 132 px and applies its own page scale. Keep that scale in the parent. Applying it again would make these phones too small.
- On narrow layouts, complete mobile rows wrap when three devices cannot fit. Preserve each caption with its phone. Gallery columns respond to available width. The magnifier sits on the top edge and the old bottom overlay is removed.
- The preview uses an original header or action strip for selected long screens. The rest of that export continues in the full-size view. The settings in `assignment-phones.mjs` are source measurements at design scale. Keep them unchanged when switching between equivalent 2×, 3× or 4× exports. If a design is recomposed later, recheck the corresponding entry.
- The raw full-screen view deliberately preserves the source UI and its own margins. All spacing corrections are in the presentation layer.

## Review and verification

Open `review/Portfolio-Phone-Preview.html` offline. The overview lines the four assignments up with Magic Scale. Choose a project, a section and a state, then switch between **Previous** and **Corrected**. **All screens** includes the gallery-only states. Click any phone to open the original export. The preview recreates the relevant sections. The PNGs show the correction rendered in a local copy of the actual portfolio shell.

| Browser viewport | Rendered reference width × height |
| --- | --- |
| 1440 × 900 | 158 × 342.3 px |
| 1280 × 800 | 151.3 × 327.7 px |
| 1080 × 710 | 127.8 × 277.0 px |
| 1025 × 680 | 125 × 270.8 px |
| 390 × 844 | 112.2 × 243.1 px after the portfolio's 0.85 scale |

The optional `check-phones.mjs` is a local Playwright check. Run it from a folder in the repository that resolves Playwright and has Chromium available. Pass the local development server origin.

```sh
node patch/check-phones.mjs http://localhost:5173
```

The script measures Magic Scale first, checks all assignment tab states and galleries against it, then tests the full viewer at desktop and mobile sizes. It checks relative CTA and home-indicator positions on known screens. Use the original full export to review the preview boundary whenever a footer changes. `review/verification.json` records the Chromium run on the local copy of the portfolio.

No changes were deployed. To roll back this presentation correction, restore the single image expression and remove the two imports. Keep the high-resolution asset handoff in place.
