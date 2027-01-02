/* The test version. Things not yet on the live link are tried behind flags in the address, each kept for the visit in
   sessionStorage: ?desk=on (the Night desk in the home's picture card), ?workflow=hands (the two hands on the Workflow
   page), ?assignments=on (the Projects page's two pills and the qualifying assignments).

   Since p510 the Night desk's flag is "the test version" as a whole (1 Jan 2027, Nitish, looking at the ?desk=on link:
   "add our new workflow to the workflow slide. The hands meeting 3D portfolio concept version of the workflow. And
   also, I don't see the project pages subcategory in this version. I think you have included that in another version,
   so let's bring it here"): with ?desk=on, the other tries are on too unless their own flag says otherwise
   (?workflow=off, ?assignments=off still end them). Until p530, without any flag the page was the earlier live one. */
/* LIVE since p530 (2 Jan 2027, Nitish: "after all this, let's make this uh, portfolio replaced with the live one on the shared link everywhere. I mean,
   the link that is shared on my resume and LinkedIn"): the test version is what the shared link shows. The flag's default is turned round — on unless
   the address says ?desk=off, which still shows the portfolio as it was before (kept as the way back until he has looked the live one over; the old
   parallax and its files go when he says). Everything that asked `deskTest()` now gets yes by default: the Night desk home, the two-hands Workflow,
   the Projects pills and qualifying assignments, the taller Magic Scale clip, the Lab's new studies, thumbnails, Meal Box and Vela, the widget's
   Meal Box page. The name stays `deskTest` so the places that ask it read as before. */
export function deskTest(): boolean {
  try { const q = new URLSearchParams(location.search).get('desk'); if (q) sessionStorage.setItem('it04-desk', q); return (q ?? sessionStorage.getItem('it04-desk')) !== 'off'; } catch { return true; }
}

/* A try (p534, 2 Jan 2027): a fine grain over the phone's background picture, against its banding (Nitish, of the Workflow page on his phone: "Why am I
   seeing gradient banding"; then "Show me how it will look like. The grain option."). ?grain=1 | 2 | 3 is the strength (2 is Claude's pick), kept for
   the visit; ?grain=off ends it. Without it nothing changes and no grain file is fetched. The tiles: tools/phone-grain.py. The rules: profile.css, by
   the phone's background.
   ?grain=bake (p535) is the other way to the same end, for him to compare on his phone: no grain laid over, but the picture itself made again with the
   grain inside it (public/grain/bg-*.webp) — laid-over grain only softens the steps' edges, this takes the steps out. */
export function grainTry(): '1' | '2' | '3' | 'bake' | null {
  try { const q = new URLSearchParams(location.search).get('grain'); if (q) sessionStorage.setItem('it04-grain', q); const v = q ?? sessionStorage.getItem('it04-grain'); return v === '1' || v === '2' || v === '3' || v === 'bake' ? v : null; } catch { return null; }
}
