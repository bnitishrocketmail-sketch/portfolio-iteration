# Portfolio design assignments

## Implementation brief for Claude

Add these four interview assignments to Nitish Bhardwaj’s existing [Projects browser](https://portfolio-iteration-4ps8.vercel.app/lab/04-profile/projects). Reuse the current project page, navigation, font, panel spacing, colour modes and route transitions. Keep the existing projects and their order intact. The four additions can follow the shipped work in an assignment group.

Open **index.html** locally to see the proposal. It runs without a build or network connection. The demo opens on Spinny. The Projects link shows the four new entries, and keys 1 through 4 go straight to an assignment. Use the arrow keys to change projects, or to step through screens when the lightbox is open. Escape closes the lightbox or returns to Projects.

The demo is a visual reference. The five icons on the left act as local shortcuts here. Keep the real portfolio navigation and existing keyboard behaviour on the live site. The reference borrows the project opening from [Magic Scale](https://portfolio-iteration-4ps8.vercel.app/lab/04-profile/projects/magic-scale) and the interactive display pattern from [B](https://portfolio-iteration-4ps8.vercel.app/lab/04-profile/projects/lenskart-b).

## Files to use

| File | Purpose |
| --- | --- |
| index.html | Local review entry point. Keep the assets folder alongside it. |
| studies.js | Case copy, per-project data, screen order, cover composition, interactive examples and navigation. The projects object contains all labels and gallery captions. |
| style.css | Visual reference, including cover composition and responsive layouts. Scope styles to the new cases during integration. |
| covers/ | Four standalone 1980 × 900 PNG covers, one per project. Apply the host panel radius when placing them. |
| assets/ | 61 original project screens and studies, 19 supporting images, the Outfit variable font and its OFL licence. |
| figma-sources.csv | The Figma file and node behind every exported asset. These links belong in the handoff. Leave them out of the public UI. |

For a simple cover, use the PNG in covers/. For the subtle hover motion, use the separate layers in the hero function. Keep a clear accessible name on the artwork either way. Reuse the portfolio’s existing Outfit font where available. For the published portfolio, load only the current project and defer full-size gallery images until needed.

## Opening and navigation

At a 1363 × 936 desktop viewport the reference uses a 70 px left rail, a 24 px gap, a roughly 900 px article, a 31 px gutter and a 275 px right rail. The 28 px project title sits below Projects, opposite a short description and compact tags. The main column starts with the 2.2 to 1 cover and a five-field information strip. The strip uses “Brief from” and “Interview assignment” to distinguish these exercises from client work.

On desktop, scroll the article beneath the fixed translucent header. The Next project panel stays visible. For these individual assignments the second sidebar panel becomes a section index and screen gallery. If the site already supplies contact details globally, retain them. The local preview cycles through the four new projects. Use the host’s full project order in production.

Below 901 px the page uses regular document scrolling. Below 641 px the metadata wraps into two columns, comparisons stack or swipe, and the next project follows the story. Screen crops in the article are intentional. Opening a screen displays the complete export, including tall frames. Keep the modal dismissible with Escape and support keyboard and touch navigation. Respect reduced motion.

## What each page should demonstrate

| Page | Reader action | Design decision |
| --- | --- | --- |
| Spinny | Switch the booking option, then explore expiry, availability and payment states. | The test drive date stays fixed as the reservation endpoint changes. Loan updates stay near the price. |
| YesMadam | Follow the shortlist, sitter profile, care notes and first booking. Compare a repeat booking with an unavailable sitter. | The first visit needs evidence of trust. A familiar sitter and saved preferences shorten the next one. |
| OneApp | Switch between the launch and the hub. Compare the same booking and extra-work request in Germany and Greece. | Discovery and payment vary locally. The customer decides whether to approve a repair before final billing. |
| CardGenius | Select categories and adjust a monthly amount. Open the recommendation and card detail states. | Show the first recommendation within the input flow. Preserve the expense total and make the fee and breakdown inspectable. |

The category selector in this preview recalculates the sum of selected expenses. The original CardGenius screens have separate illustrative amounts. They do not define a savings formula. Keep the demo sum separate from those static examples.

## Source references

- [Spinny case and decisions](https://www.figma.com/design/PvQ84mTgWpZOn6WFYK4T2W/Spinny-Test-Drive-and-Booking?node-id=44-86) and [end-to-end screens](https://www.figma.com/design/PvQ84mTgWpZOn6WFYK4T2W/Spinny-Test-Drive-and-Booking?node-id=158-1278)
- [YesMadam final presentation](https://www.figma.com/design/crKisnAJqojPaBdeRN7yOQ/YesMadam-babysitter-challenge--design?node-id=102-2) and [final flow](https://www.figma.com/design/crKisnAJqojPaBdeRN7yOQ/YesMadam-babysitter-challenge--design?node-id=61-47)
- [OneApp presentation](https://www.figma.com/design/y4TQO7VRuod87rfrsZ4P2E/2026_Digital-Design-Challange_Assets?node-id=119439-16975) and [regional UI](https://www.figma.com/design/y4TQO7VRuod87rfrsZ4P2E/2026_Digital-Design-Challange_Assets?node-id=119065-6459)
- [CashKaro final flow](https://www.figma.com/design/YswNe5I8qptvgEESNs8TYT/Nitish-s-UI-UX-Assignment---Cash-Karo?node-id=1-788) and [early explorations](https://www.figma.com/design/YswNe5I8qptvgEESNs8TYT/Nitish-s-UI-UX-Assignment---Cash-Karo?node-id=1-1425)

## Copy checks

The page copy is adapted from the assignments. Keep all four labelled as concepts. The closing questions are proposed validation work. The €25 repair, partner arrangement, booking terms, loan examples, childcare scenario and credit-card values belong to the exercise. CashKaro is the assignment source and the app artwork says CardGenius by BankKaro. The year was left off that entry because it was not established in the source.

Use the host site’s approved logo assets where available. The YesMadam and CardGenius names in the covers are typographic treatments. The source photography and product artwork come from the supplied Figma files. No source Figma file or live site was edited.
