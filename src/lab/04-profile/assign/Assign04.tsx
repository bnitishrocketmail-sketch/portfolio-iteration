import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { facts, hero, icon, img, projects, shot, stories, type AssignKey } from './studies.js';
import './assign.css';
import './assign-host.css';
import './assignment-phones.css'; /* the phone frames (ChatGPT's correction, 1 Jan 2027), after the page's own styles as its notes ask */

/* A qualifying assignment's page, in the style of ChatGPT's handoff (p491; 1 Jan 2027, Nitish: "I got one iteration done
   by ChatGPT, and here is an handoff guide … to implement the styles the GPT generated … the way I am planning to present
   these projects on their individual portfolio page").

   The handoff is a static preview: one script that builds each page's markup and one stylesheet. Both are brought in
   whole by tools/assignments/build.mjs — the markup builders as a module (studies.js), the styles scoped under .asg4
   (assign.css) — so what is on the page is the handoff's own cover, facts, chapters, switchers, captions and copy.
   What this file adds is what the preview's page shell did, done the portfolio's way, as its README asks ("Reuse the
   current project page, navigation … Keep the real portfolio navigation and existing keyboard behaviour"):
   - the head, the next-project card and the scrolling are Case04's; this is the study's body inside it;
   - "In this project" (the section index and "View all screens") takes the contact card's place in Case04's side column,
     through `slot`; it marks the chapter being read and jumps to one;
   - the switchers, the screen viewer (one screen, or all of a project's, with arrow keys, swipe and Escape), and
     CardGenius's category sum are the preview's own logic, bound to this page instead of to `document`.
   Left out of the preview: its own rail and shortcuts (keys 1–4, arrows between projects), its scroll line, its
   projects index. */
export default function Assign04({ k, slot, onProjects }: { k: AssignKey; slot: HTMLElement | null; onProjects: () => void }) {
  const p = projects[k];
  const root = useRef<HTMLDivElement>(null), dlg = useRef<HTMLDialogElement>(null);
  const [here, setHere] = useState(0);
  /* the second draft (p493): six chapters a page; on the phone "In this project" is a button under the facts that opens the
     chapters as a list (the side column's index is the desktop's) */
  const html = useMemo(() => hero(k) + facts(p) + `<button class="smallGuide" data-action="chapters">In this project ${icon('grid')}</button>` + stories[k](), [k, p]);
  const toProjects = useRef(onProjects); toProjects.current = onProjects; /* the parent hands a new function each render: read through a ref, so the page's listeners are bound once */
  const api = useRef<{ jump: (n?: number) => void; open: (mode: 'gallery' | 'zoom' | 'chapters', id?: string) => void }>({ jump: () => {}, open: () => {} });

  useEffect(() => {
    const el = root.current, viewer = dlg.current; if (!el || !viewer) return;
    const $ = <T extends Element = HTMLElement>(q: string, r: ParentNode = el) => r.querySelector<T>(q);
    const $$ = <T extends Element = HTMLElement>(q: string, r: ParentNode = el) => [...r.querySelectorAll<T>(q)];
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    /* Case04's scroller: its body on desktop, the page itself on the phone */
    const body = el.closest<HTMLElement>('.cs4-body'), head = el.closest('.cs4')?.querySelector<HTMLElement>('.cs4-head');
    const inBox = () => !!body && /auto|scroll/.test(getComputedStyle(body).overflowY) && body.scrollHeight > body.clientHeight + 1;
    const top = () => (inBox() ? Math.max(body!.getBoundingClientRect().top, head?.getBoundingClientRect().bottom ?? 0) : head && getComputedStyle(head).position !== 'static' ? head.getBoundingClientRect().bottom : 0) + 12;

    const jump = (n = 0) => {
      if (viewer.open) viewer.close();
      const dest = n ? $(`[data-section="${n}"]`) : null, behavior: ScrollBehavior = still.matches ? 'instant' : 'smooth';
      if (inBox()) body!.scrollTo({ top: dest ? dest.getBoundingClientRect().top - top() + body!.scrollTop : 0, behavior });
      else window.scrollTo({ top: dest ? dest.getBoundingClientRect().top - top() + window.scrollY : 0, behavior });
    };
    const mark = () => {
      const line = top() + (inBox() ? body!.clientHeight : innerHeight) * .36; let cur = 0;
      for (const s of $$('[data-section]')) if (s.getBoundingClientRect().top <= line) cur = +(s.dataset.section ?? 0);
      const sc = inBox() ? body! : document.scrollingElement!;
      if (sc.scrollTop < 3) cur = 0; else if (inBox() && sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4) cur = p.sections.length; /* the body's end is the study's end; on the phone the page goes on past it */
      setHere(cur);
    };

    /* the viewer: one screen at a time, or the project's whole set */
    let mode = '', slide = 0;
    const title = (t: string) => `<div class="dialogTop"><h2 id="asg4-modal-title">${t}</h2><button class="dismiss" data-action="close" aria-label="Close">${icon('close')}</button></div>`;
    const open = (m: 'gallery' | 'zoom' | 'chapters', id?: string) => {
      const g = p.gallery; mode = m; viewer.className = `asg4v ${m} ${k}`;
      if (m === 'gallery') viewer.innerHTML = title(p.title) + `<div class="galleryBody">${g.map(([a, t]) => shot(a, t)).join('')}</div>`;
      else if (m === 'chapters') viewer.innerHTML = title('In this project') + '<div class="jumpList">' + p.sections.map((n, i) => `<button data-jump="${i + 1}"><span>0${i + 1}</span>${n}${icon('arrow')}</button>`).join('') + '</div>';
      else {
        slide = Math.max(0, g.findIndex(x => x[0] === id)); const [asset, name] = g[slide];
        viewer.innerHTML = title(name) + `<div class="zoomarea"><button data-action="fit" aria-label="Change magnification">${img(asset, '', name, true)}</button></div><div class="zoomctrl"><button class="dismiss" data-step="-1" aria-label="Previous screen">${icon('back')}</button><button class="screenCount" data-action="gallery">${icon('grid')} ${slide + 1} / ${g.length}</button><button class="dismiss" data-step="1" aria-label="Next screen">${icon('arrow')}</button></div>`;
      }
      if (!viewer.open) viewer.showModal(); viewer.scrollTop = 0; $<HTMLButtonElement>('.dialogTop button', viewer)?.focus({ preventScroll: true });
    };
    const step = (by: number) => { const g = p.gallery; open('zoom', g[(slide + by + g.length) % g.length][0]); };
    api.current = { jump, open };

    /* CardGenius: the selected categories' sum (the preview's own arithmetic; its README: keep it apart from the screens' sample figures) */
    const amounts: Record<string, number> = { Travel: 6000, Shopping: 6000, Food: 6000, Fuel: 6000 };
    const spend = (name: string) => {
      const m = $('.moneyPanel'); if (!m) return;
      const r = $<HTMLInputElement>('input', m)!, all = $$('.cat[aria-pressed="true"]').map(n => n.dataset.cat!);
      const active = all.includes(name) ? name : all[0]; m.classList.toggle('empty', !active);
      $('.catmessage')!.textContent = all.length ? new Intl.ListFormat('en-IN').format(all) + ' selected' : 'Select a category to start';
      $('.moneyRow b')!.textContent = active || 'Monthly spend'; $('.moneyRow span')!.textContent = '₹' + (amounts[active] || 0).toLocaleString('en-IN');
      r.value = String(amounts[active] || 0); r.setAttribute('aria-label', 'Monthly ' + (active || 'category') + ' spend'); r.disabled = !active;
      $$<HTMLButtonElement>('button', m).forEach(b => { b.disabled = !active || +r.value >= 25000; });
      m.dataset.active = active || '';
      $('.calcTotal strong')!.textContent = '₹' + all.reduce((sum, n) => sum + amounts[n], 0).toLocaleString('en-IN');
      $$('.cat').forEach(b => b.classList.toggle('editing', active === b.dataset.cat));
    };
    if (k === 'c') spend('Travel');

    const click = (e: MouseEvent) => {
      const t = e.target as HTMLElement, b = t.closest('button');
      if (!b) { if (t === viewer) { const r = viewer.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) viewer.close(); } return; }
      const a = b.dataset;
      if (a.state !== undefined && b.getAttribute('aria-pressed') !== 'true') {
        const sw = b.closest<HTMLElement>('.switcher')!; sw.classList.add('switched'); if (sw.classList.contains('choice')) sw.dataset.booked = a.state;
        $$('[data-state]', sw).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        $$('[data-option]', sw).forEach(x => { x.hidden = x.dataset.option !== a.state; });
        requestAnimationFrame(mark);
      }
      if (a.go === 'projects') { if (viewer.open) viewer.close(); toProjects.current(); }
      if (a.jump) jump(+a.jump);
      if (a.zoom) open('zoom', a.zoom);
      if (a.step) step(+a.step);
      if (a.action === 'top') jump();
      if (a.action === 'gallery' || a.action === 'chapters') open(a.action);
      if (a.action === 'close') viewer.close();
      if (a.action === 'fit') { const z = $('.zoomarea', viewer)!; z.classList.toggle('fitted'); z.scrollTop = 0; }
      if (a.cat) { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); spend(a.cat); }
      if (a.amount) { const n = $('.moneyPanel')!.dataset.active || 'Travel'; amounts[n] = Math.min(25000, amounts[n] + Number(a.amount)); spend(n); }
    };
    const input = (e: Event) => { const t = e.target as HTMLInputElement; if (t.matches('.moneyPanel input')) { const n = $('.moneyPanel')!.dataset.active || 'Travel'; amounts[n] = Number(t.value); spend(n); } };
    const key = (e: KeyboardEvent) => { if (viewer.open && mode === 'zoom' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); e.stopPropagation(); step(e.key === 'ArrowLeft' ? -1 : 1); } };
    let tx = 0, ty = 0;
    const t0 = (e: TouchEvent) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; };
    const t1 = (e: TouchEvent) => { const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; if (mode === 'zoom' && Math.abs(dx) > 70 && Math.abs(dy) < Math.abs(dx) * .55) step(dx < 0 ? 1 : -1); };

    el.addEventListener('click', click); el.addEventListener('input', input); viewer.addEventListener('keydown', key);
    viewer.addEventListener('touchstart', t0, { passive: true }); viewer.addEventListener('touchend', t1, { passive: true });
    const onScroll = () => requestAnimationFrame(mark);
    body?.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll);
    const ro = new ResizeObserver(onScroll); ro.observe(el); mark();
    return () => {
      el.removeEventListener('click', click); el.removeEventListener('input', input); viewer.removeEventListener('keydown', key);
      viewer.removeEventListener('touchstart', t0); viewer.removeEventListener('touchend', t1);
      body?.removeEventListener('scroll', onScroll); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); ro.disconnect();
      if (viewer.open) viewer.close();
    };
  }, [k, p]);

  return (
    <div className={`asg4 ${k}`} ref={root}>
      <article className="story" dangerouslySetInnerHTML={{ __html: html }} />
      <dialog className="asg4v" ref={dlg} aria-labelledby="asg4-modal-title" />
      {slot && createPortal(
        <div className={`asg4 ${k} asg4-side`}>
          <div className="panel toc">
            <h3>In this project</h3>
            <nav aria-label="Sections of this project">
              {p.sections.map((name, i) => <button key={name} type="button" className={here === i + 1 ? 'here' : ''} aria-current={here === i + 1 ? 'true' : undefined} onClick={() => api.current.jump(i + 1)}><span>0{i + 1}</span>{name}</button>)}
            </nav>
            <button type="button" className="all" onClick={() => api.current.open('gallery')}>View all screens <span dangerouslySetInnerHTML={{ __html: icon('grid') }} /></button>
          </div>
        </div>, slot)}
    </div>
  );
}
