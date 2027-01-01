/**
 * Presentation only. Insert once in Assign04's screen-figure helper.
 * Pass the existing trusted image markup, including its srcset and --ar.
 * Keep the viewer, cards, hero art and inline detail callouts on their original path.
 *
 * Distances below are logical pixels in the Figma export, independent of density.
 * A tall page can show its original action strip (foot) or the scrolled end
 * under its own original header (head). The full image stays available on click.
 */
const rules = {
  's-car':       { top:-5 },
  's-test':      { fade:58, bg:'#fff' },
  's-locked':    { fade:56, bg:'#fff' },
  's-home':      { foot:100, pad:7, fade:34 },
  's-booked':    { head:120, pad:24 },
  's-pending':   { head:120, pad:24 },
  's-done':      { head:120, pad:24 },
  's-short':     { head:120, pad:24 },
  's-tomorrow':  { head:120, pad:24 },
  's-expiry':    { head:120, pad:24, limit:770 },
  's-sold':      { head:120, pad:24, limit:778 },
  'y-open':      { top:14, cut:6, bg:'linear-gradient(#130c0a 20%, #fff 20%)' },
  'y-call':      { top:16, bg:'linear-gradient(#808080 20%, #fff 20%)' },
  'y-main':      { foot:73, fade:44, bg:'#f4f5f7' },
  'y-list':      { foot:79, limit:708 },
  'y-profile':   { foot:73, fade:44, bg:'#f4f5f7' },
  'y-notes':     { foot:73, fade:48, bg:'#f4f5f7' },
  'y-after':     { foot:73, fade:44, bg:'#f4f5f7' },
  'y-sit':       { head:106, bg:'#f4f5f7' },
  'y-pay':       { foot:73, cut:82, limit:688, bg:'#f4f5f7' },
  'y-unavailable':{ bg:'#f4f5f7' },
  'y-eta':       { fitted:true, bg:'#1c1c1f' },
  'y-alert':     { fitted:true, bg:'#1c1c1f' },
  'y-end':       { fitted:true, bg:'#1c1c1f' },
  'y-again':     { fitted:true, bg:'#1c1c1f' },
  'y-change':    { fitted:true, bg:'#1c1c1f' },
  'd-entry':     { top:6 },
  'd-launch':    { top:6, bg:'linear-gradient(#999 40%, #fff 40%)' },
  'd-germany':   { foot:107, limit:718 },
  'd-greece':    { foot:107 },
  'd-pick':      { foot:203, limit:569 },
  'd-grjob':     { foot:203, limit:579 },
  'd-date':      { top:6 },
  'd-gdate':     { top:6 },
  'd-order':     { foot:178, limit:652 },
  'd-gorder':    { foot:178, limit:652 },
  'd-wait':      { foot:107, limit:740 },
  'd-invite':    { foot:107, limit:720 },
  'd-stay':      { top:6 },
  'd-visit':     { foot:107, limit:734 },
  'd-add':       { top:6 },
  'd-eli':       { top:6 },
  'd-pay':       { foot:118 },
  'd-eleni':     { foot:118 },
  'd-done':      { foot:118, limit:667 },
  'c-entry':     { fitted:true, bg:'#292c34' },
  'c-error':     { fitted:true, bg:'#292c34' },
  'c-spend':     { fitted:true, bg:'#292c34' },
  'c-swipe':     { width:720, foot:207, pad:12, fade:88, bg:'#222834' },
  'c-final':     { width:720, foot:200, pad:12, fade:86, bg:'#242c3b' },
  'c-early':     { width:364, foot:99, pad:9, fade:42, cut:2 },
  'c-mid':       { width:364, foot:99, pad:9, limit:655, cut:2 }
};

export function assignmentPhone(id, imageHTML) {
  if (id === 'c-icons' || id === 'c-wire') return imageHTML;
  const r = rules[id] || {};
  const width = r.width || (id.startsWith('s-') ? 420 : 390);
  const unit = value => Number(((value || 0) * 100 / width).toFixed(4)) + 'cqw';
  const mode = r.fitted ? 'fit' : r.head ? 'end' : r.foot ? 'start' : 'still';
  const style = [
    '--af-fill:' + (r.bg || '#fff'),
    '--af-pin:' + unit(r.head || r.foot),
    '--af-pad:' + unit(r.pad),
    '--af-fade:' + unit(r.fade),
    '--af-y:' + unit(r.top),
    '--af-cut:' + unit(r.cut),
    '--af-limit:' + (r.limit ? unit(r.limit) : '100%')
  ].join(';');
  const pin = r.head || r.foot
    ? `<i class="af-pin" aria-hidden="true">${imageHTML}</i>`
    : '';
  return `<i class="af-glass af-${mode}" style="${style}"><i class="af-page">${imageHTML}</i>${pin}</i>`;
}

