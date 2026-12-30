/* Where the pills go round the two hands, and which strokes can be drawn between them. Runs in a worker (place.worker.ts).
   His rules (29–30 Dec): no pill on any part of a hand; every stroke is straight and passes behind the hands; only skills reach the
   light in the gap — a tool or an AI step reaches its skill; and his own arrangement (HOME in WorkflowHands04) is the start: a pill
   leaves its place only as far as a rule makes it. */
export type Box = { i: number; x: number; y: number; w: number; h: number };
export type Feed = { a: number; b: number; ai: boolean };
export type Skill = { i: number; side: 0 | 1; feeds: Feed[] };
export type Ask = { sizes: { w: number; h: number }[]; W: number; H: number; hands: Float32Array[]; home: [number, number][]; edges: [number, number, boolean][]; skills: number[]; keep: [number, number]; drift: number };
export type Placed = { at: [number, number][]; skills: Skill[]; blocked: number };

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const rng = (n: number) => () => { n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const HAND = 10, GAP = 20, LIGHT = 34; // px: clear air round a hand, between pills, and round the light
type Far = (x: number, y: number) => number;

/* how far every point of the map is from the nearest hand: the quads filled on a coarse grid, then a distance sweep */
function field(quads: Float32Array[], W: number, H: number): Far {
  const C = 6, w = Math.ceil(W / C), h = Math.ceil(H / C), d = new Float32Array(w * h).fill(1e6);
  for (const f of quads) for (let i = 0; i < f.length; i += 8) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let k = 0; k < 8; k += 2) { x0 = Math.min(x0, f[i + k]); x1 = Math.max(x1, f[i + k]); y0 = Math.min(y0, f[i + k + 1]); y1 = Math.max(y1, f[i + k + 1]); }
    const a = Math.max(0, Math.floor(x0 / C)), b = Math.min(w - 1, Math.floor(x1 / C)), c = Math.max(0, Math.floor(y0 / C)), e = Math.min(h - 1, Math.floor(y1 / C));
    for (let y = c; y <= e; y++) for (let x = a; x <= b; x++) { // a quad is about one cell: its box is close enough, tested against its own edges when it is bigger
      if (b - a > 1 || e - c > 1) { const px = (x + .5) * C, py = (y + .5) * C; let pos = 0, neg = 0; for (let k = 0; k < 8; k += 2) { const n = (k + 2) % 8, s = (f[i + n] - f[i + k]) * (py - f[i + k + 1]) - (f[i + n + 1] - f[i + k + 1]) * (px - f[i + k]), l = Math.hypot(f[i + n] - f[i + k], f[i + n + 1] - f[i + k + 1]) * C * .7; if (s > l) pos++; else if (s < -l) neg++; } if (pos && neg) continue; }
      d[y * w + x] = 0; }
  }
  const at = (x: number, y: number) => x < 0 || y < 0 || x >= w || y >= h ? 1e6 : d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = Math.min(d[y * w + x], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.414, at(x + 1, y - 1) + 1.414);
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) d[y * w + x] = Math.min(d[y * w + x], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.414, at(x - 1, y + 1) + 1.414);
  return (x, y) => d[clamp(Math.floor(y / C), 0, h - 1) * w + clamp(Math.floor(x / C), 0, w - 1)] * C;
}
/* does a segment run through a box (grown by m)? */
function hit(x1: number, y1: number, x2: number, y2: number, b: Box, m: number) {
  const l = b.x - b.w / 2 - m, r = b.x + b.w / 2 + m, t = b.y - b.h / 2 - m, o = b.y + b.h / 2 + m, dx = x2 - x1, dy = y2 - y1; let a = 0, z = 1;
  for (const [p, q] of [[-dx, x1 - l], [dx, r - x1], [-dy, y1 - t], [dy, o - y1]]) { if (Math.abs(p) < 1e-6) { if (q < 0) return false; } else { const k = q / p; if (p < 0) { if (k > z) return false; if (k > a) a = k; } else { if (k < a) return false; if (k < z) z = k; } } }
  return z > a;
}
const cross = (a: Box, b: Box, c: Box, d: Box) => { const o = (p: Box, q: Box, r: Box) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };

export function place(q: Ask, tries: [number, number][] = [[7, .04], [19, .06], [31, .08], [43, .1], [5, .13]], rounds = 1300, loose = false): Placed & { score: number; worst: number } {
  const { W, H, sizes, home, skills, keep } = q, D = field(q.hands, W, H), n = sizes.length, c: Box = { i: -1, x: W / 2, y: H / 2, w: 0, h: 0 }, E = q.edges, edge = Math.min(14, W * .02) + q.drift, small = W < 600, gap = small ? 9 : GAP, air = small ? 5 : HAND, S = Math.min(W, H), spread = Math.sqrt(W * H / n), isSkill = new Set(skills);
  const inHand = (a: Box, b: Box) => { const m = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12); let k = 0; for (let i = 1; i < m; i++) { const x = a.x + (b.x - a.x) * i / m, y = a.y + (b.y - a.y) * i / m; if (D(x, y) < 3 && Math.hypot(x - c.x, y - c.y) > LIGHT) k++; } return k * 12; };
  const near = (a: Box, b: Box) => { const dx = b.x - a.x, dy = b.y - a.y, k = clamp(((c.x - a.x) * dx + (c.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(a.x + dx * k - c.x, a.y + dy * k - c.y); };
  const run = (seed: number, reach: number) => {
    const R = rng(seed), B: Box[] = sizes.map((s, i) => ({ i, ...s, x: home[i][0] / 100 * W, y: home[i][1] / 100 * H }));
    const own = (b: Box) => { let s = (Math.abs(b.x - clamp(b.x, edge + b.w / 2, W - edge - b.w / 2)) + Math.abs(b.y - clamp(b.y, q.drift + b.h / 2, H - q.drift - b.h / 2))) * 40, lo = 1e9; const m = air + q.drift;
      for (const u of [-1, -.5, 0, .5, 1]) for (const v of [-1, 0, 1]) lo = Math.min(lo, D(b.x + u * b.w / 2, b.y + v * b.h / 2)); if (lo < m) s += 6000 + (m - lo) * 200; // the first rule, above every other
      const g0 = Math.hypot(Math.max(0, Math.abs(b.x - c.x) - b.w / 2), Math.max(0, Math.abs(b.y - c.y) - b.h / 2)); if (g0 < S * .13) s += (S * .13 - g0) * 12;
      for (const o of B) if (o !== b) { const g = Math.max(Math.abs(b.x - o.x) - (b.w + o.w) / 2, Math.abs(b.y - o.y) - (b.h + o.h) / 2); if (g < gap) s += 600 + (gap - g) * 40; const r = Math.hypot(b.x - o.x, (b.y - o.y) * 1.5) / spread; s += 60 * Math.exp(-r * r * 1.6); }
      return s + Math.hypot(b.x - home[b.i][0] / 100 * W, b.y - home[b.i][1] / 100 * H) * (loose ? .12 : .9); };
    const route = (a: Box, b: Box) => { let s = inHand(a, b) * 1.1 + Math.hypot(b.x - a.x, b.y - a.y) * .35; for (const o of B) if (o !== a && o !== b && hit(a.x, a.y, b.x, b.y, o, 8)) s += 400; if (near(a, b) < LIGHT) s += 350; return s; };
    const K = keep.map(i => B[i]), cost = (i: number) => { const b = B[i]; let s = own(b);
      for (const [x, y] of E) { if (x === i || y === i) { s += route(B[x], B[y]); for (const [u, v] of E) if (u !== x && u !== y && v !== x && v !== y && cross(B[x], B[y], B[u], B[v])) s += 70; } else if (hit(B[x].x, B[x].y, B[y].x, B[y].y, b, 8)) s += x === keep[0] && y === keep[1] ? 990 : 90; }
      if (keep.includes(i)) for (const o of B) if (!keep.includes(o.i) && hit(K[0].x, K[0].y, K[1].x, K[1].y, o, 8)) s += 900;
      if (isSkill.has(i)) { for (const o of B) if (o !== b && hit(b.x, b.y, c.x, c.y, o, 10)) s += 1500; s += inHand(b, c) * .8; } // a skill keeps its clear line to the light
      for (const k of skills) if (k !== i && hit(B[k].x, B[k].y, c.x, c.y, b, 10)) s += 1500; return s; };
    for (let k = 0; k < rounds; k++) { const f = 1 - k / rounds, t = loose ? 700 * f * f + 1 : Math.max(1, 60 * f), far = loose ? .3 * Math.pow(f, 1.3) + .012 : reach, i = Math.floor(R() * n), b = B[i], ox = b.x, oy = b.y, e0 = cost(i); b.x += (R() - .5) * 2 * far * W; b.y += (R() - .5) * 2 * far * H; const e1 = cost(i); if (e1 > e0 && R() > Math.exp((e0 - e1) / t)) { b.x = ox; b.y = oy; } }
    const shut = skills.filter(i => B.some(o => o.i !== i && hit(B[i].x, B[i].y, c.x, c.y, o, 6))).length + (B.some(o => !keep.includes(o.i) && hit(K[0].x, K[0].y, K[1].x, K[1].y, o, 4)) ? 1 : 0), worst = Math.max(...B.map(own));
    return { B, worst, bad: shut * 1e4 + worst, score: B.reduce((s, b) => s + cost(b.i), 0) };
  };
  let best: ReturnType<typeof run> | null = null; for (const [seed, reach] of tries) { const r = run(seed, reach); if (!best || r.bad < best.bad) best = r; if (r.bad < 600) break; } // if a rule is still broken, try again and keep the best
  const B = best!.B, half = (b: Box): 0 | 1 => (b.x - W / 2) / W > (b.y - H / 2) / H ? 1 : 0, open = (a: Box, b: Box) => !B.some(o => o !== a && o !== b && hit(a.x, a.y, b.x, b.y, o, 2)); // the side of the hands: 1 top right, 0 bottom left
  const out: Skill[] = []; let blocked = 0;
  for (const i of skills) { const a = B[i]; if (!open(a, c)) { blocked++; continue; }
    out.push({ i, side: half(a), feeds: E.filter(([x, y]) => x === i || y === i).map(([x, y, ai]) => ({ a: x === i ? y : x, b: i, ai })).filter(f => half(B[f.a]) === half(a) && open(B[f.a], a) && inHand(B[f.a], a) < 24) }); }
  return { at: B.map(b => [b.x / W * 100, b.y / H * 100]), skills: out, blocked, score: best!.score, worst: best!.worst };
}
