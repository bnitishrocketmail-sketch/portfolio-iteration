import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { LAB_STUDIES, mountLab } from './lab.js';
import './lab.css';
import './lab-host.css';

/* A Lab study in ChatGPT's "Lab-Projects" handoff style (p517; Nitish, 2 Jan 2027, with the handoff: "if we haven't worked on
   it, let's go ahead and implement this. And we will keep the lab projects … in the lab section only"). Two studies:
   Multi-store bottom nav and Motion design system. The handoff is a self-running preview; tools/lab-study/build.mjs brings
   it in whole — its styles scoped under .lab4s (lab.css), its own scripts as one function (lab.js, mountLab) that runs
   them on this page. So the cover, the facts, the chapters, the live comparison, the prototype bench, the drop's timing
   diagram, the component library and the token map are the handoff's own, working as in its preview.
   What this file adds is the preview's page shell done the portfolio's way, as its README asks ("Reuse Nitish's existing
   Lab and the case-study shell. Keep the navigation rail, Lab back link, title, short summary, tags and facts strip"):
   - the head, the next-project card and the scrolling are Case04's; this is the study's body inside it;
   - "In this project" takes the contact card's place in Case04's side column (through `slot`), marks the chapter being
     read and jumps to one;
   - the five navigation prototypes are the site's own pages (public/cases/swiggy-nav/proto), framed; the handoff's
     controls are put into each frame once it has loaded (lab.js, configureFrame).
   Left out of the preview: its rail, header, projects index, routing, its scroll line, and its offline copies of the
   prototypes, the Lottie player and the rigs. */
export default function LabStudy04({ slug, slot, onLab, onOpen }: { slug: string; slot: HTMLElement | null; onLab: () => void; onOpen: (id: string) => void }) {
  const study = LAB_STUDIES[slug];
  const root = useRef<HTMLDivElement>(null), side = useRef<HTMLDivElement>(null);
  const [here, setHere] = useState(0);
  const nav = useRef({ onLab, onOpen }); nav.current = { onLab, onOpen }; /* the parent hands new functions each render: read through a ref, so the page is mounted once */
  const api = useRef<{ jump: (n: number) => void }>({ jump: () => {} });

  useEffect(() => {
    const el = root.current; if (!el || !study) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    /* Case04's scroller: its body on desktop, the page itself on the phone */
    const body = el.closest<HTMLElement>('.cs4-body'), head = el.closest('.cs4')?.querySelector<HTMLElement>('.cs4-head');
    const inBox = () => !!body && /auto|scroll/.test(getComputedStyle(body).overflowY) && body.scrollHeight > body.clientHeight + 1;
    const top = () => (inBox() ? Math.max(body!.getBoundingClientRect().top, head?.getBoundingClientRect().bottom ?? 0) : head && getComputedStyle(head).position !== 'static' ? head.getBoundingClientRect().bottom : 0) + 12;
    const jump = (dest: Element | null) => {
      const behavior: ScrollBehavior = still.matches ? 'instant' : 'smooth';
      if (inBox()) body!.scrollTo({ top: dest ? dest.getBoundingClientRect().top - top() + body!.scrollTop : 0, behavior });
      else window.scrollTo({ top: dest ? dest.getBoundingClientRect().top - top() + window.scrollY : 0, behavior });
    };
    const mark = () => {
      const line = top() + (inBox() ? body!.clientHeight : innerHeight) * .36; let cur = 0;
      for (const s of el.querySelectorAll<HTMLElement>('[data-section]')) if (s.getBoundingClientRect().top <= line) cur = +(s.dataset.section ?? 0);
      const sc = inBox() ? body! : document.scrollingElement!;
      if (sc.scrollTop < 3) cur = 0; else if (inBox() && sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4) cur = study.sections.length;
      setHere(cur);
    };
    let raf = 0; const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(mark); };
    const page = mountLab(el, slug, {
      mark: later, jump,
      tall: d => d.offsetHeight > (inBox() ? body!.clientHeight : innerHeight) - 105,
      wheel: dy => { if (inBox()) body!.scrollTop += dy; else window.scrollBy({ top: dy, behavior: 'instant' }); },
      go: id => (id === 'lab' ? nav.current.onLab() : nav.current.onOpen(id === 'nav' ? 'swiggy-nav' : 'motion-system')),
      side: () => side.current,
      proto: id => `/cases/swiggy-nav/proto/${id}.html`,
      original: slug === 'motion-system' ? '/lab/04-profile/motion' : '', /* the motion system's own pages are still there; the navigation study's earlier page is the one this replaces */
    });
    api.current = { jump: page.jump };
    body?.addEventListener('scroll', later, { passive: true }); window.addEventListener('scroll', later, { passive: true }); window.addEventListener('resize', later);
    const ro = new ResizeObserver(later); ro.observe(el); mark();
    return () => { cancelAnimationFrame(raf); page.stop(); body?.removeEventListener('scroll', later); window.removeEventListener('scroll', later); window.removeEventListener('resize', later); ro.disconnect(); el.replaceChildren(); };
  }, [slug, study]);

  if (!study) return null;
  return (<>
    <div className={`lab4s ${study.key}`} ref={root} />
    {slot && createPortal(
      <div className={`lab4s ${study.key} lab4s-side`} ref={side}>
        <div className="panel toc">
          <h3>In this project</h3>
          <nav aria-label="Sections of this project">
            {study.sections.map((name, i) => <button key={name} type="button" className={here === i + 1 ? 'here' : ''} aria-current={here === i + 1 ? 'true' : undefined} onClick={() => api.current.jump(i + 1)}><span>0{i + 1}</span>{name}</button>)}
          </nav>
        </div>
      </div>, slot)}
  </>);
}
