# Handover: picking the portfolio up in a new chat

Written 29 Dec 2026, last updated at p445. Read this first, then `LOG.md`.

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
scripts/ship.sh p446 "Subject" /abs/path/e446.txt
```

`e446.txt` holds the log entry, starting `- p446 — …` (what changed, his words, why). The script pulls, puts the entry at the top of **History** in `LOG.md`, runs `npx tsc -b && npx vite build` (nothing is committed if that fails), commits, pushes `main` and waits until GitHub reports Vercel's deploy green: `LIVE <sha> (Vercel: deployed)`. Set `SHIP_TRAILERS` to the session's commit attribution lines. **Next number: p446.** Update this file in the same commit when a change makes any line of it out of date (the next number, the open items).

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

## Things that bite

- Rims (desktop): `.it04.open4.edgelit :is(…)` lists every container. The ring's strength follows each edge's facing to one top light (`--la`), so top and bottom edges are lit and sides stay bare. `:is()` counts at its heaviest selector, so a narrower rule after it can still lose. The nav bar's own rule repeats classes for this reason.
- Shadows: `--shadow-el` for cards, `--shadow-sm` for small shapes (the nav highlight).
- Phone: side margin `--gut: 16px`, page zoom .85, corners `--r`. Text inset in cards `--ci = --r × .8`.
- Phone bottom bar: since p437 the themes are swapped. The dark theme has the light bar (light grey at 86%, dark pill), the light theme the dark bar (#121212 at 86%, light pill). Each page keeps its own shadow strength.
- iPhone browsers draw plain round corners (WebKit has no `corner-shape`); Chrome gets the iOS curve.
- The Latest post card (`POST` in `DataCards04.tsx`) is updated by hand when he posts.
- Short desktop screens (p442): the stack widget's own height is the data card's above it. On a screen too short for that the project stack closes up first (`.it04.test4 .col4 > .stack4`, from its 57.5% peek down to 44% at most), then the widget gives. Every laptop-sized window lands at about 46%. The cards' pills keep their place on their card and their foot goes behind the card in front (`holeMask`'s `full`); the hover stops at the names (`CLEAR`). A real browser window is shorter than the screen (1440 × 900 is about 1440 × 780 inside Chrome), so check short sizes too.

- Safari's bars on iPhone: Safari 26 stops fixed layers at its bars and fills behind them with the body's colour. So on the phone the blurred picture is the body's own background (`public/bg-phone-{dark,light}.webp`, baked, mirrored to repeat). If the background picture changes, bake these again. Never put a full-screen fixed layer back on the phone.

## Open: waiting on Nitish

- p442: on short screens the pills on the two back project cards sit partly behind the card in front. He was told and shown; his call whether to keep that or keep the pills whole with less overlap (the widget would then be 95 px at 1280×800, not 123).
- p443: the Numbers card says "16 projects" (his 7 plus the nine on the site). Still his to confirm that none of his seven is already one of the nine.
- p440 (the phone bar's shadow, cut by Safari) and p444 (the phone bar's rim in the dark theme) are measured in Chrome only: ask him how they look on his iPhone. (p439, the black bars: he confirmed it fixed.)
- Seen at 1366×650 while checking p442, not touched: the Lottie Squad card's last line runs past the card's edge, and "Loan & payment journeys" meets its phone picture.
- Parked, don't start unasked: rig padding proposal, tools tile open state, the bare-domain redirect.
