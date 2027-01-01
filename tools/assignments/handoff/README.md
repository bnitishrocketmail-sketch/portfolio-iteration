# Interview assignments · portfolio handoff v2

## Brief for Claude

Add the four interview design challenges to Nitish Bhardwaj’s [Projects browser](https://portfolio-iteration-4ps8.vercel.app/lab/04-profile/projects). Preserve the existing work and its order, portfolio shell, typography, theme control, routes and navigation. Use the host Projects card and case-study header components. This package supplies the proposed artwork, copy, reading order and interactions for the four additions. The Lab studies have a separate handoff.

Open **index.html** locally. No installation or network is required. It opens on Projects. In Focus, choose any narrow card, then open the large card. All four is an optional review view. Below 901 px the same cards stack or sit in two columns. In a case, the numbered contents navigate the article. On mobile, use In this project below the facts. Try the tabs and select a screen to enlarge it. Arrow keys step through screens in the viewer, Escape closes it. Keys 1–4 jump to the assignments.

## Artwork placement

| Surface | Files | How to use |
| --- | --- | --- |
| Expanded Projects card | thumbnails/{slug}.png | 1400 × 1512. The source layout is 700 × 756. Centre the artwork and keep its ratio. Overlay the live title and summary at the top, with metadata, tags and an open button at the bottom. |
| Collapsed card | Same thumbnail | Put a small version at the top of the vertical title rail. Keep the text and tap target available for keyboard and touch. |
| Inside a project | covers/{slug}.png | 1980 × 900, 2.2 to 1. This is the large hero with the project-specific headline. Keep it inside the article, above the metadata. |
| Reference states | listing/*.png | Desktop mockups of the Projects page with each entry expanded. Use these for visual checks only. |

All four thumbnails are separately composed. They use the original project artwork, with space left for HTML labels. For responsive layers and hover movement see thumbnail() in studies.js and the end of style.css. Use either the rendered asset or the live layers in a given slot. Keep the title, description and action outside the image. Hero and thumbnail share a slug. Use the PNGs in this package for this revision.

## Reading order

Keep each chapter in the document in sequence, including sections immediately after its opening panel. Tabs compare cases inside a step. The numbered chapter list takes people through the original presentation. The gallery supplements the case. The primary narrative must still make sense if the visitor never opens the gallery.

| Route in preview | 01 | 02 | 03 | 04 | 05 | 06 |
| --- | --- | --- | --- | --- | --- | --- |
| #spinny | Drop-off and assumed split | Two entry paths and walkthrough | Car page, slot and checkout | Confirmation, Home and return | Post-drive loan choices, expiry and loss | Trade-offs and open assumptions |
| #yesmadam | Trust problem | Calls and eight-product review | Household, journey and features | First booking, visit and repeat flow | Outside-app updates and decisions | What to measure and future scope |
| #oneapp | Problem, service and proposed partner | Martin, Eleni and shared journey | Discovery, setup, availability and sheets | Booking, tracking, approvals and bill | Native updates and market configuration | Launch constraints |
| #cardgenius | Risk of asking too much | Three hypotheses | Category selection | Spend inputs | Results drawer and card detail | Playground and discarded steps |

**presentation-order.csv** pairs source frames with web chapters. Chapter 00 means the cover. The headings are grouped and condensed for scrolling. CashKaro’s rationale and annotated canvas are read left to right, then its Playground. The Spinny walkthrough uses the supplied screens in sequence, with the fuller Figma prototype available through the source file. **figma-sources.csv** maps every supplied export to its node. Keep the source links in the implementation notes.

## Interaction details

Use studies.js for chapter copy, default states and asset references. Preserve a visible active tab, keyboard controls, single-tap screen enlargement, next/previous, fit, close, scroll position on return and reduced motion. The preview uses local shortcuts on the icon rail. Keep the actual site’s navigation in production. Scope CSS to the new project pages and load large gallery images on demand. At 1363 × 936 the reference has a 70 px left rail, a roughly 900 px article, 31 px gap and a 275 px right rail.

- **Spinny** keeps the free visit as the default. The assumed 60/40 split is labelled in the article. The refundable amount, hold period and loan results are examples for this assignment.
- **YesMadam** separates fieldwork from the comparison of eight products. The later measures are questions to test. The free first hour is a proposal. Preserve the distinction between a lock-screen message and an unlocked photo.
- **OneApp** uses two working scenarios and a proposed partnership. A customer approves extra work before the amount changes. The shared stages stay the same when the market switches.
- **CardGenius** is the BankKaro concept for the CashKaro assignment. The selector sums only selected monthly expenses. No recommendation or savings model is implied. The static screen values are separate examples. The year is omitted because it was absent from the source.

All four are interview assignments. Preserve that label and avoid implying a production release, an active partnership or measured impact. The full presentation files and the live portfolio were left unchanged. The bundled Outfit font carries its OFL licence in assets.

