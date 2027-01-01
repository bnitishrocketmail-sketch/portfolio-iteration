/* The test version. Things not yet on the live link are tried behind flags in the address, each kept for the visit in
   sessionStorage: ?desk=on (the Night desk in the home's picture card), ?workflow=hands (the two hands on the Workflow
   page), ?assignments=on (the Projects page's two pills and the qualifying assignments).

   Since p510 the Night desk's flag is "the test version" as a whole (1 Jan 2027, Nitish, looking at the ?desk=on link:
   "add our new workflow to the workflow slide. The hands meeting 3D portfolio concept version of the workflow. And
   also, I don't see the project pages subcategory in this version. I think you have included that in another version,
   so let's bring it here"): with ?desk=on, the other tries are on too unless their own flag says otherwise
   (?workflow=off, ?assignments=off still end them). Without any flag the page is the live one, unchanged. */
export function deskTest(): boolean {
  try { const q = new URLSearchParams(location.search).get('desk'); if (q) sessionStorage.setItem('it04-desk', q); return (q ?? sessionStorage.getItem('it04-desk')) === 'on'; } catch { return false; }
}
