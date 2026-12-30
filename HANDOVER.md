# Handover: picking the portfolio up in a new chat

Written 29 Dec 2026, last updated at p486. Read this first, then `LOG.md`.

## Start

1. `git clone https://github.com/bnitishrocketmail-sketch/portfolio-iteration && cd portfolio-iteration && npm install`
2. Read `LOG.md`: the brief and references at the top, then section **04 Profile** (the live iteration). Its **History** list is newest first: every change since October, with Nitish's own words for each.
3. Live site: https://portfolio-iteration-4ps8.vercel.app/lab/04-profile. This is the link he shares. The bare domain `/` still redirects to an old iteration (`/lab/02b-field`, in `src/App.tsx`); he knows, and it's left as is until he says.

## How Nitish works (his rules)

- He makes the creative calls; Claude does the execution and checks it.
- One change at a time: build it, check it, ship it, then the next. Never batch.
- After every push, give him the page link and the commit.
- Say plainly when something isn't solved. Don't ship patches that move a problem around.
- Reuse 04's design system (tokens, components, icons). Never change the palette.
- Spacing is Claude's judgement (product-designer hygiene); he doesn't give pixel values.
- A change applies to phone and desktop unless he says otherwise.
- Motion values are his call: when a build has motion, ask once at the start (his values, a skill's defaults, or Claude's pick).
- If a fact or source can't be verified, drop it.
- "Glass morphed" means the rim highlight on the edge only: no see-through, frosting or blur.
- Report back in plain sentences that say what changed.
- New home ideas go on the test version (`?test=`, see below), which is now the live default.

## Publishing a change

```
scripts/ship.sh p487 "Subject" /abs/path/e487.txt
```

`e487.txt` holds the log entry, starting `- p487 — …` (what changed, his words, why). The script pulls, puts the entry at the top of **History** in `LOG.md`, runs `npx tsc -b && npx vite build` (nothing is committed if that fails), commits, pushes `main` and waits until GitHub reports Vercel's deploy green: `LIVE <sha> (Vercel: deployed)`. Set `SHIP_TRAILERS` to the session's commit attribution lines. **Next number: p487.** Update this file in the same commit when a change makes any line of it out of date (the next number, the open items).

## Checking a change

- Local: `npx tsc -b && npx vite build && npx vite preview --port 4173`.
- Screenshots with Playwright: desktop 1440×900 (also 1280×800), phone 390×844 with `isMobile`/`hasTouch`. Both themes: set localStorage `imakeuimove-theme` to `dark` or `light` before load.
- After the push, check it is live. Vercel's security check now stops headless browsers on the live site ("Failed to verify your browser"); don't try to get round it. Compare the stylesheet the live page links (`curl` the page, find `assets/index-*.css`) with the one in your build's `dist/assets`, and `grep` it for the change. Then send him the link.

## Where things are

- `src/lab/04-profile/Iteration04.tsx`: the shell, nav (desktop bar and highlight), home, URL flags.
- `profile.css`: tokens; desktop block `@media (min-width: 1025px)`; phone block. `case.css` (case studies), `datacards.css`, `workflow.css`.
- `DataCards04.tsx`: the home's multi-purpose card (Numbers, Squad, Available, Latest post) and the variants page `/lab/04-cards` (unlinked).
- `StackWidget04.tsx`: the second card (Dew, Vela; the globe slide is built but off: `WITH_GLOBE = false`). Shared motion constants `STACK_*` (Claude's picks, his to change).
- `PhoneNav04.tsx` (phone bottom bar), `PhoneRim04.ts` (phone rims), `Case04.tsx`, `Projects04.tsx`, `Workflow04.tsx`, `cases/`.
- `api/publish.ts`: publishing from his private Controls panel. Its password (`PUBLISH_KEY`) and `GITHUB_TOKEN` live only in the Vercel project's environment variables. Never put them in the repo or the browser. The Controls panel is for him alone; visitors must not get it.
- Routes: `/lab/04-profile/{projects,workflow,lab}`, case studies `/lab/04-profile/projects/:pid` (`magic-scale`, `lenskart-b`, `ar-try-on`, `fintech-motion`, `launches`), Lab pages `/lab/04-profile/lab/:lid` (`swiggy-nav`, `motion-system`, `coin-rig`, `ridequest`).

## URL flags (kept for the session in sessionStorage)

- `?test=off` shows the old home (4 project cards, Off duty). On by default: 3 project cards, See more link, the two multi-purpose cards.
- `?card=tiles` shows the earlier two square tiles; `?card=p1`…`m3` holds one data card.
- `?frame=open|solid`.
- `/lab/04-profile/workflow?workflow=hands` (p481, on test): the Workflow page with the two hands. `?workflow=hands-first` is the first default camera and pill places, kept at his request; `?workflow=off` ends the test. Without the flag the page is unchanged.

## Things that bite

- Rims (desktop): `.it04.open4.edgelit :is(…)` lists every container. The ring's strength follows each edge's facing to one top light (`--la`), so top and bottom edges are lit and sides stay bare. `:is()` counts at its heaviest selector, so a narrower rule after it can still lose. The nav bar's own rule repeats classes for this reason.
- Shadows: `--shadow-el` for cards, `--shadow-sm` for small shapes (the nav highlight).
- Phone: side margin `--gut: 16px`, page zoom .85, corners `--r`. Text inset in cards `--ci = --r × .8`.
- Phone bottom bar: since p437 the themes are swapped. The dark theme has the light bar (light grey at 86%, dark pill), the light theme the dark bar (#121212 at 86%, light pill). Each page keeps its own shadow strength.
- iPhone browsers draw plain round corners (WebKit has no `corner-shape`); Chrome gets the iOS curve.
- The Latest post card (`POST` in `DataCards04.tsx`) is updated by hand when he posts.
- Short desktop screens (p442): the stack widget's own height is the data card's above it. On a screen too short for that the project stack closes up first (`.it04.test4 .col4 > .stack4`, from its 57.5% peek down to 44% at most), then the widget gives. Every laptop-sized window lands at about 46%. The cards' pills keep their place on their card and their foot goes behind the card in front (`holeMask`'s `full`); the hover stops at the names (`CLEAR`). A real browser window is shorter than the screen (1440 × 900 is about 1440 × 780 inside Chrome), so check short sizes too.

- Safari's bars on iPhone: Safari 26 stops fixed layers at its bars and fills behind them with the body's colour. So on the phone the blurred picture is the body's own background (`public/bg-phone-{dark,light}.webp`, baked, mirrored to repeat). If the background picture changes, bake these again. Never put a full-screen fixed layer back on the phone.

## The two hands on the Workflow page (p481, on test)

- Code: `WorkflowHands04.tsx` (the field: opening, strokes, pills; `STROKES`), `hands/scene.ts` (three.js: the drawn hand, the wire hand, the glow, the camera; timings in `T`), `hands/place.ts` and its worker (nudges his pill places so no pill covers a hand and every skill has a clear straight line to the centre), `hands/load.ts`. Views, pill places and connections are at the top of `Workflow04.tsx` (`VIEW_HIS`, `HANDS_HIS`, `HANDS_FIRST`, `HANDS_PHONE`, `NODES_HANDS`, `EDGES_HANDS`).
- Artwork: `public/workflow/hands.bin` (201 KB), made by `tools/hands/pack.mjs` from the two sources beside it. `load.ts` and `pack.mjs` must agree.
- His rules for it: plays when the page opens, not on hover; the hands never touch; about 2.5 s; no pill on a hand; straight strokes only, behind the hands; only skills go to the centre; 4 to 5 strokes at a time. No WebGL: the pills and strokes still show. Reduced motion: it starts at the end.
- He worked it out in a private study page with live controls, which also keeps a realistic hand; that style is not in the portfolio.

## 05 Night desk (a new iteration, started 30 Dec, on test)

`/lab/05-night-desk` — not linked from 04, which stays the portfolio he has shared. The portfolio as one drawn scene: him at his desk at night, his projects framed on the wall, his devices on the desk each showing something live. Read **LOG.md → "05 Night desk"** for his brief in his own words and the history. Entries for it are filed with `SHIP_SECTION="05 Night desk" scripts/ship.sh pNNN …` (same number sequence as 04).

- Code: `src/lab/05-night-desk/` (`Iteration05.tsx`, `nightdesk.css`, `scene.json`). Its own lazy chunk, so 04's bundle does not carry it.
- Artwork: `public/d4/` (48 layers at half size, lossless WebP, 1.7 MB; the fonts the prints use; `prints/`, `phone/` and `screens/` hold a poster, the phone's three clips and its mask, made by hand, not by the script, which leaves those folders alone). Made by `python3 -I tools/d4/build-web-assets.py /path/to/D4-Portfolio public/d4 src/lab/05-night-desk/scene.json tools/d4/d5-additions` from his master package plus his D5 additions (in the repo) (`D4-Portfolio-Assets.zip`, 73 MB, with its own `D4-Handoff.md`). The master is **not in the repo**: ask him for the zip if the layers have to be re-cut. `scene.json` keeps the master's coordinates (5,917 × 3,963), so the handoff's numbers apply as written.
- Things that bite here: the stage is the master's size and is scaled and placed by ONE transform (no left/top, no per-layer rounding). In a frame the bezel is drawn on top of the art and the shade, which are bled 6 px under it — content put into a frame goes in that bled box, under the shade. The package's glass is NOT used (p451, his call: its grey veil dimmed his work); the shade is the glass's inner shadow and vignette only. The desk runs past the canvas to the window's edges (the two "run" strips). The static smoke layer is left out on purpose. The three depth boxes do not take the pointer; only the prints (and the test control) do. ANOTHER CHAT SHIPS TO THIS REPO AT THE SAME TIME (30 Dec: 04's Workflow hands), in the same number sequence: twice that day both took one number (p480, p481) and the later one was renumbered in LOG.md, its commit title left as it was. Right before a ship, `git fetch` and read the newest number in LOG.md across all iterations. After a pull that changes package.json, run `npm ci`. And `scripts/ship.sh` does not stop on a type error (`tsc -b && vite build` under `set -e` only stops if the last of the two fails): run `npx tsc -b` yourself first and read its output.
- Checking: compare a screenshot with the approved still (`reference/D4-Headphones.png` in the master). The page matched it at 1480 × 991 @2× (mean difference under 1 level of 255, no offset).
- Built so far: p446 the scene standing still, matching the approved still; p447–p448, p455 the parallax: four depths as a camera sees the room, in two strengths — Stronger (the default) and Current (p448's), switched by a small control at the foot of the page that is his test tool; p449–p459 the four project prints in the top frames (`Frames05.tsx`; each links to 04's project page): black and white and paused at rest, colour and playing under the pointer or the keyboard, clips fetched on first play; the frames' glass veil removed (inner shadow and vignette kept, smoothed), B AI on a light grey ground; Magic Scale's clip under its top separator on its own drawn-out ground, so the glasses never cross the name; p460 the UI motion frame (lower left); p461 Magic Scale's clip closer in on the phone (1.4×, the phone centred between the separators), pulling back only while the glasses fly (`MAGIC_CLOSE`); p463 the fourth print named "Landing pages" (04's project keeps its title "Launches & campaigns" — his decision, 30 Dec: the live site's project is not renamed), its phone 1.65× bigger, cut at the separator; p464 Loan & payment journeys: the name flush right at the top right on three lines, the phones 1.63× bigger and to the left; p465 the iPad's slideshow (`Screens05.tsx`): the live site's ten trip photos (`LIFE` less the kitchen one), drifting and dissolving, each with its caption at the lower left; p469 Magic Scale's line under the lower separator: "A frame (glasses) size measuring tool", from the live site's blurb without "patent pending"; p470 his D5 additions (tools/d4/d5-additions, merged by the asset script): the USB-C cable to the iPad, the Mac mini on the organizer with the sleeve's edge fill, the Apple Pencil on the iPad's top edge; p471 the time and the day and date at the iPad's upper right over the photos, the visitor's own, changing on the minute; p474 the watch's nightstand face (`Screens05.tsx`: `MEASURED` holds its display's corners, measured off the organizer layer; `SCREEN_ON` draws it after that layer): the time in green, the day in green, the date in grey where the alarm was; p475 the phone's three prototypes in turn (`Screens05.tsx`: `PROTOS`, clips in public/d4/phone; its display measured off the phone's layer): Swiggy's bottom navigation, RideQuest's way in, Magic Scale's entry point on a product page (his Drive recording, since Magic Scale's own screens are landscape); p476 the phone's screen refitted to its glass (the glass's edges measured, a thin even border) and cut by a mask picture for a smooth edge (`tools/d4/make-screen-mask.py` → public/d4/screens/phone-mask.webp; `public/d4/screens/` is not cleared by the asset script); p477 the phone's screen dimmed to about four fifths (a 22% black veil in nightdesk.css); p478 the monitor's apps (`Monitor05.tsx`, `monitor05.css`): Claude (dark), Figma, LottieFiles Creator, Rive, each a simplified window with text as bars and one thing moving, switched by a Command-Tab switcher drawn 1.8× so its ends show past his head; ChatGPT NOT in yet — its icon file is needed from him (`APPS` + one drawing); the monitor layer and its screen are one group (`.nd-grp`) so they share the monitor's own parallax; p479 the live smoke (`Smoke05.tsx`: a small canvas over the ashtray, strands as filled ribbons whose bends travel upward); p480, p482, p484 his micro-interaction cards floating in the room, which he prefers to the frame ("Cards do definitely work better than the frame"): the live home's six less B's — placed at p484 as he asked — the four wide ones left of the monitor in two columns stepping down (Success state, Persuasion nudges, Notification states, Micro interactions; each top level with the foot of the one before), the two small ones right of it (the Vector 3D plugin's coin, then Brand loader) (`Floats05.tsx`: `CARDS` places them), in their own depth box `float` between the desk and him; p483 the package's lower-left frame is OUT of the scene, with the UI motion print it held from p460 to p472, its test switch and its three recordings (his word: "you can remove the hidden frame from the code and recordings") — the asset script leaves that group out (`DROP_GROUPS`); the master package still has its layers, and its history is in LOG.md (p460–p473). His LottieFiles showreel folder on Drive (about 40 screen recordings of his micro-interactions) is reachable through the Google Drive connector if he asks for more of them; p485 a test tool for him, "Cards · Arrange" at the foot (`Floats05.tsx`: `useCards`, `CardsControl`): drag or arrow-nudge a card, Hide/Show it; kept in HIS browser only (localStorage `nd-cards-1`); "Copy layout" gives a line he pastes in chat — when he does, write those places (and leave out the hidden ones) in `CARDS` and give `LKEY` a new number; p486 B's card too ("Lenskart's AI assistant"), at the right under the loader — so all seven of the home's floating cards are in the room.
- Next: every piece of his 30 Dec brief is built (p446–p479) except ChatGPT on the monitor (needs its icon file from him: one entry in `APPS` and one drawing in `Monitor05.tsx`). The lower-left frame he first wanted for UI motion is gone at his word (p483); his micro-interactions are the floating cards. So what comes next is his to name. Known open things, none to be started unasked: the iPad's other content (he mentioned a music app; ideas were given in chat, he will decide later) and its glass reflection (his second priority); a phone layout (on a phone the scene is 390 × 261 and nothing is laid out for it); Safari has not been checked for any of the screens, the monitor or the smoke; when he has chosen the parallax strength, remove its switch; when the cards' places are settled, remove the Arrange tool (p485). A device's screen goes in `Screens05.tsx` (the iPad's slideshow is the pattern for a slot the package gives; the watch and the phone are the pattern for a screen measured off a layer, the phone with a mask from `tools/d4/make-screen-mask.py`; the monitor's content is `Monitor05.tsx`; the smoke is `Smoke05.tsx`).
- Motion values in 05 are Claude's picks until he changes them (he: "let's go with your first"). He reads prints closely: add nothing he did not name (p452: a footer and black bands he had not asked for came out).
- Waiting on his eye: the floating cards (p484 set them out as he asked; since p485 he can move and hide them himself with Arrange — what he sets is only in his browser until he pastes the copied line; their size; how far they float); the monitor (p478: the four app drawings are simplifications, his to direct; Claude in its dark theme; the switcher's size; the timing); the phone (p475–p477: Magic Scale's turn is his Drive recording of its entry point, his to swap; whether its edge and its fit to the glass now look right on his machine; how much it is dimmed); the size and timing of Magic Scale's move in and out (p461); whether "patent pending" goes back under Magic Scale on a second line (p469); the iPad's photos (p465: the live site's, until he sends others) and whether its day-and-date line stays (p471); which parallax strength stays (p455; then remove that switch).

## Open: waiting on Nitish

- p481: the two hands on Workflow are on test (`?workflow=hands`); his go-ahead makes them the live page. To confirm with him: the Design systems card's text (Claude's draft), that Motion design keeps the old Motion design system card's text, and how smoothly it runs on his Mac and iPhone (checked here only without a real graphics chip).
- p442: on short screens the pills on the two back project cards sit partly behind the card in front. He was told and shown; his call whether to keep that or keep the pills whole with less overlap (the widget would then be 95 px at 1280×800, not 123).
- p443: the Numbers card says "16 projects" (his 7 plus the nine on the site). Still his to confirm that none of his seven is already one of the nine.
- p440 (the phone bar's shadow, cut by Safari) and p444 (the phone bar's rim in the dark theme) are measured in Chrome only: ask him how they look on his iPhone. (p439, the black bars: he confirmed it fixed.)
- Seen at 1366×650 while checking p442, not touched: the Lottie Squad card's last line runs past the card's edge, and "Loan & payment journeys" meets its phone picture.
- Parked, don't start unasked: rig padding proposal, tools tile open state, the bare-domain redirect.
