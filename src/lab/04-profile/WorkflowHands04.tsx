import { useEffect, useRef, type RefObject } from 'react';
import type { Ask, Placed, Skill } from './hands/place';
import type { Scene, View } from './hands/scene';
import './hands/hands.css';

/* The Workflow page's opening (Nitish, 29–30 Dec; on test: ?workflow=hands). Two hands come out of the dark, his and the AI's, and stop a
   breath apart; a light in Claude's colour comes up between them (2.5 s in all), then the skills and tools appear round them, from the
   centre outwards. It takes the orb's place; the pills are the page's own, cards and all.
   The strokes: only skills reach the light; a tool or an AI step reaches its skill. Straight, never bent. Four at a time — a fifth starts
   as the oldest fades, each a little before the last has arrived — by turns top right and bottom left. */
export const STROKES = { width: 1, atOnce: 4, every: .9, pillsIn: 1.3, drift: 6 };       // his values (30 Dec)
export type HandsNode = { id: string; kind: 'core' | 'tool' | 'flow' | 'ai' };
type Stroke = { a: number; b: number; ai: boolean; t0: number; end: number | null };     // b −1: the light

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const soft = (p: number) => { p = Math.min(1, Math.max(0, p)); return 1 - Math.pow(1 - p, 3); };
const mix = <X,>(l: X[]) => { for (let a = l.length - 1; a > 0; a--) { const b = Math.floor(Math.random() * (a + 1)); [l[a], l[b]] = [l[b], l[a]]; } return l; };

export function HandsField({ nodes, home, links, skills, view, mapRef, openId, onPlace }: {
  nodes: HandsNode[]; home: [number, number][]; links: [string, string, string?][]; skills: string[]; view: View;
  mapRef: RefObject<HTMLDivElement | null>; openId: string | null; onPlace: (at: [number, number][]) => void;
}) {
  const glRef = useRef<HTMLCanvasElement>(null), lineRef = useRef<HTMLCanvasElement>(null);
  const openR = useRef(openId); openR.current = openId; const placeR = useRef(onPlace); placeR.current = onPlace;
  const cfg = useRef({ nodes, home, links, skills, view });

  useEffect(() => {
    const { nodes, home, links, skills, view } = cfg.current, map = mapRef.current!, gl = glRef.current!, lines = lineRef.current!, g = lines.getContext('2d')!, shell = map.closest('.it04'), gone = new AbortController();
    const idx = Object.fromEntries(nodes.map((n, i) => [n.id, i])), els = nodes.map(n => map.querySelector<HTMLElement>(`[data-id="${n.id}"]`)!), still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = window.matchMedia('(max-width: 1024px)').matches, reach = STROKES.drift * (small ? .5 : 1);
    const drift = nodes.map(() => ({ ax: rand(2.5, 4.5), ay: rand(3, 5), px: rand(7, 12), py: rand(8, 13), fx: rand(0, 6.28), fy: rand(0, 6.28), x: 0, y: 0 }));
    const box = nodes.map(() => ({ x: 0, y: 0, w: 0, h: 0 })), c = { x: 0, y: 0, w: 0, h: 0 };
    let scene: Scene | null = null, W = 0, H = 0, raf = 0, last = 0, t = 0, opened = 2.5, inT = 0, clock = 0, placed: Placed | null = null, order: number[] = [], sig = '', dead = false;
    const want = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
    map.classList.add('hands'); map.classList.remove('live', 'in');

    /* the layout, worked out in a worker while the hands are on their way */
    const worker = new Worker(new URL('./hands/place.worker.ts', import.meta.url), { type: 'module' }); let ask = 0, wait = 0;
    const layout = () => {
      W = map.clientWidth; H = map.clientHeight; if (!W || !H) return; const dpr = Math.min(2, window.devicePixelRatio || 1); lines.width = Math.round(W * dpr); lines.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0); c.x = W / 2; c.y = H / 2;
      els.forEach((e, i) => { box[i].w = e.offsetWidth; box[i].h = e.offsetHeight; });
      const mouse = window.matchMedia('(hover: hover)').matches && !still, k = .9, hands = scene ? scene.outline(mouse ? [[0, 0], [k, k], [k, -k], [-k, k], [-k, -k]] : [[0, 0]]) : []; sig = '';
      const q: Ask = { sizes: box.map(b => ({ w: b.w, h: b.h })), W, H, hands, home, edges: links.map(([a, b, ai]) => [idx[a], idx[b], ai === 'ai']), skills: skills.map(s => idx[s]), keep: [idx.lottie, idx.msys], drift: reach };
      worker.postMessage({ id: ++ask, ask: q });
    };
    worker.onmessage = (e: MessageEvent<{ id: number; placed: Placed }>) => {
      if (e.data.id !== ask || dead) return; placed = e.data.placed; strokes = []; plan = [[], []];
      placed.at.forEach(([x, y], i) => { box[i].x = x / 100 * W; box[i].y = y / 100 * H; }); const d = box.map(b => Math.hypot(b.x - c.x, b.y - c.y)), lo = Math.min(...d), hi = Math.max(...d); order = d.map(v => (v - lo) / (hi - lo || 1));
      map.dataset.blocked = String(placed.blocked); placeR.current(placed.at);
    };

    /* the rhythm. A side tells one small story at a time: a tool reaches its skill, then that skill reaches the light */
    type Plan = Pick<Stroke, 'a' | 'b' | 'ai'>;
    let strokes: Stroke[] = [], plan: [Plan[], Plan[]] = [[], []], bag: [number[], number[]] = [[], []], turn: 0 | 1 = 1, next = 0; const lastOf = [-1, -1];
    const same = (p: Plan, q: Plan) => p.a === q.a && p.b === q.b || p.a === q.b && p.b === q.a;
    const story = (s: 0 | 1): Plan | null => {
      if (!plan[s].length) { const own = placed!.skills.filter(k => k.side === s); if (!own.length) return null;
        bag[s] = bag[s].filter(i => own.some(k => k.i === i)); if (!bag[s].length) bag[s] = mix(own.map(k => k.i)); if (bag[s][0] === lastOf[s] && bag[s].length > 1) bag[s].push(bag[s].shift()!);
        const i = lastOf[s] = bag[s].shift()!, k = own.find(o => o.i === i) as Skill, free = k.feeds.filter(f => !strokes.some(o => same(o, f)));
        if (free.length) plan[s].push(free[Math.floor(Math.random() * free.length)]); plan[s].push({ a: i, b: -1, ai: false }); }
      return plan[s].shift()!;
    };
    const begin = () => { const p = story(turn) ?? story(1 - turn as 0 | 1); turn = 1 - turn as 0 | 1; if (!p || strokes.some(o => o.end == null && same(o, p))) return; strokes.push({ ...p, t0: clock, end: null }); const on = strokes.filter(o => o.end == null); if (on.length > STROKES.atOnce) on[0].end = clock; };
    const trim = (p: number[], q: number[], b: { w: number; h: number }) => { const dx = q[0] - p[0], dy = q[1] - p[1], k = Math.min(dx ? b.w / 2 / Math.abs(dx) : 9, dy ? b.h / 2 / Math.abs(dy) : 9, 1); return [p[0] + dx * k, p[1] + dy * k]; };

    const pills = (dt: number) => {
      const T = STROKES.pillsIn, each = .5, live = !!placed && (t >= opened - .2 || !scene); if (!live) return; if (!map.classList.contains('live')) map.classList.add('live');
      inT = still ? T : inT + dt; if (!still) clock += dt; const done = inT >= T; if (done && !map.classList.contains('in')) map.classList.add('in');
      els.forEach((e, i) => { const d = drift[i], b = box[i], a = soft((inT / T - order[i] * (1 - each) * .9) / each), l = Math.hypot(b.x - c.x, b.y - c.y) || 1, back = (1 - a) * 22, k = still ? 0 : reach / 6; // each pill settles outward, away from the light; the open one holds still under its card
        if (openR.current !== nodes[i].id) { d.x = k * d.ax * Math.sin(6.283 * clock / d.px + d.fx); d.y = k * d.ay * Math.sin(6.283 * clock / d.py + d.fy); }
        const s = e.style; s.setProperty('--fx', `${(d.x - (b.x - c.x) / l * back).toFixed(2)}px`); s.setProperty('--fy', `${(d.y - (b.y - c.y) / l * back).toFixed(2)}px`); if (!done) s.setProperty('--in', a.toFixed(3)); else if (s.getPropertyValue('--in')) s.removeProperty('--in'); });
      g.clearRect(0, 0, W, H); if (!done) { next = clock; return; }
      if (still) { if (!strokes.length) for (let k = 0; k < STROKES.atOnce; k++) { begin(); strokes.forEach(o => { o.t0 = -99; }); } } else if (clock >= next) { begin(); next = clock + STROKES.every; }
      const fade = Math.min(.5, STROKES.every * .7), at = (i: number) => [box[i].x + drift[i].x, box[i].y + drift[i].y]; strokes = strokes.filter(k => k.end == null || clock - k.end < fade);
      g.strokeStyle = getComputedStyle(lines).color; g.lineWidth = STROKES.width; const open = openR.current == null ? -2 : idx[openR.current];
      for (const k of strokes) { if (k.a === open || k.b === open) continue; const p = Math.min(1, Math.max(0, (clock - k.t0) / (STROKES.every * 1.25))), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; if (e <= 0) continue;
        const A = at(k.a), Z = k.b < 0 ? [c.x, c.y] : at(k.b), a = trim(A, Z, box[k.a]), z = k.b < 0 ? Z : trim(Z, A, box[k.b]);
        g.globalAlpha = (k.ai ? .42 : .55) * (k.end == null ? 1 : 1 - (clock - k.end) / fade); g.setLineDash(k.ai ? [3, 4] : []); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + (z[0] - a[0]) * e, a[1] + (z[1] - a[1]) * e); g.stroke(); }
      g.setLineDash([]); g.globalAlpha = 1; map.dataset.strokes = String(strokes.length); // how many show (for checking the rhythm)
    };
    const tick = (now: number) => {
      const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
      if (scene) { if (still) t = 99; else t += dt; const free = t >= 2.1 && openR.current == null && !still ? 1 : 0, k = 1 - Math.exp(-3.2 * dt); cur.x += (want.x * free - cur.x) * k; cur.y += (want.y * free - cur.y) * k; // hover waits for the hands, and rests while a card is open
        const light = !!shell?.classList.contains('light'), s = [Math.min(t, opened).toFixed(4), cur.x.toFixed(4), cur.y.toFixed(4), light, W, H].join(); if (s !== sig) { sig = s; scene.frame(t, cur.x, cur.y, light); } } // nothing moved: draw nothing
      pills(dt); raf = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; const b = map.getBoundingClientRect(); want.x = Math.max(-1, Math.min(1, (e.clientX - b.left) / b.width * 2 - 1)); want.y = Math.max(-1, Math.min(1, (e.clientY - b.top) / b.height * 2 - 1)); }, leave = () => { want.x = want.y = 0; };
    addEventListener('pointermove', move, { passive: true }); document.documentElement.addEventListener('pointerleave', leave);
    const ro = new ResizeObserver(() => { scene?.size(); sig = ''; clearTimeout(wait); wait = window.setTimeout(layout, 140); });
    const go = () => { layout(); ro.observe(map); raf = requestAnimationFrame(tick); };
    /* the 3D part is its own chunk, fetched here. If it cannot run (no WebGL, or the file does not come), the page still has its pills and strokes */
    Promise.all([import('./hands/scene'), document.fonts?.ready]).then(async ([m]) => { opened = m.OPENED; const s = await m.makeScene(gl, '/workflow/hands.bin', view, gone.signal); if (dead) { s.dispose(); return; } scene = s; go(); })
      .catch(err => { if (dead) return; console.warn('The hands could not be shown.', err); gl.style.display = 'none'; go(); });
    return () => { dead = true; gone.abort(); cancelAnimationFrame(raf); clearTimeout(wait); ro.disconnect(); worker.terminate(); removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave); scene?.dispose(); map.classList.remove('hands', 'live', 'in'); };
  }, [mapRef]);

  return (<><canvas ref={lineRef} className="handln4" aria-hidden="true" /><canvas ref={glRef} className="handgl4" aria-hidden="true" /></>);
}
