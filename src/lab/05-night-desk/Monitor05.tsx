import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { CLAUDE, FIGMA, LOTTIE_CURVE, RIVE_R } from '../04-profile/toolmarks';
import './monitor05.css';

/* What the monitor shows (30 Dec, Nitish: "inside the monitor, we are going to show … Claude working with Claude, the
   Claude's UI little. I mean, I don't want to show much about … what is being written, but could be a little gibberish
   … not exactly a readable text. … the screens will be switched with the command tab … the other app, the screen will
   switch to is Figma. … ChatGPT, and other screen that you can switch to could be Lottie Files creator, and the other …
   is Rive"; motion: "your pick first").

   The apps he works in, one at a time, each a simplified drawing of its window: the panels where that app has them, in
   that app's colours, with every piece of text drawn as a bar, so nothing can be read. Then Command-Tab: the app
   switcher comes up over the middle of the screen, the highlight steps along the icons to the last one, the switcher
   goes and that app is in front — and so on round.

   Four of his five are here: Claude, Figma, LottieFiles Creator, Rive. ChatGPT waits for its icon file from him (the
   other four marks are the site's own vectors, toolmarks.ts); to add it: one entry in APPS, one drawing below.

   Drawn round him. He sits in front of the monitor and covers 41% of its screen — measured off the layers: the middle
   third of the width from top to foot, and more below his shoulders (at 80% down, everything from 16% to 83% across).
   What a visitor sees is the left third, the right third and the top corners. So each window's telling parts are at the
   sides — a list at the left, a panel at the right, a strip along the foot that shows at both ends — and what moves in
   each is in one of those: Claude's lines arriving in its right panel, a cursor at a frame on Figma's canvas, the
   playhead on Creator's timeline, the lit state on Rive's state machine.
   The switcher stands where macOS puts it, mid-screen, which is behind his head; so it is drawn about 1.8 times the
   size it would be on a display this big, and its first and last icons show at either side of his neck. The order is
   macOS's too — most recently used first — and each switch goes to the last icon, at the right, where the highlight can
   be seen arriving; that takes the four apps round in turn.

   The sheet is 2,560 × 1,440, the size the handoff gives for the monitor's content; the package's mask cuts it to the
   glass. On a 1440-wide window the screen is about 465 px across, so 1 px here is under a fifth of a pixel there:
   everything is drawn large and plain.
   Claude is drawn in its dark theme: a pale window this size behind his head would be the brightest thing in a night
   scene. His to change.
   Six and a half seconds an app; the switcher up for about a second (150 ms a step) — Claude's picks, his to change.
   Under reduced motion: Claude's window, still. Only the app in front is in the page, so only its animation runs. */

type AppId = 'claude' | 'figma' | 'creator' | 'rive';
const APPS: Record<AppId, { name: string; ground: string; mark: ReactNode }> = {
  claude: { name: 'Claude', ground: '#D97757', mark: <path transform="translate(13.85 13.85) scale(3.0125)" d={CLAUDE.path} fill="#FAF9F5" /> },
  figma: { name: 'Figma', ground: '#fff', mark: <g transform="translate(27.33 16) scale(.17708)" dangerouslySetInnerHTML={{ __html: FIGMA.body }} /> },
  creator: { name: 'Creator', ground: '#00DDB3', mark: <path transform="scale(4.1667)" d={LOTTIE_CURVE.path} fill="#fff" /> },
  rive: { name: 'Rive', ground: '#000', mark: <path transform="translate(16.75 20.45) scale(2.9546)" d={RIVE_R.path} fill="#fff" /> },
};
/* most recently used first. The last one is the one each switch goes to, so this start gives Claude, Figma, Creator, Rive */
const START: AppId[] = ['claude', 'rive', 'creator', 'figma'];
const STAY = 6500, STEP = 150, HOLD = 320;

/* a piece of text, as a bar */
const T = ({ w, c, h, x, y, o }: { w: number; c?: string; h?: number; x?: number; y?: number; o?: number }) =>
  <i className="mn-t" style={{ width: w, height: h, background: c, opacity: o, ...(x != null ? { position: 'absolute', left: x, top: y } : {}) } as CSSProperties} />;
const rows = <X,>(n: number, f: (i: number) => X) => Array.from({ length: n }, (_, i) => f(i));
const W1 = [300, 220, 340, 260, 190, 320, 240, 280, 210, 330, 250, 180, 290, 230]; /* line lengths, so lists do not look ruled */

function Claude() {
  const CODE: [number, [number, string][]][] = [ /* indent, then pieces: length and colour */
    [0, [[90, '#D97757'], [210, '#C2C0B6']]], [1, [[130, '#7FA7C9'], [60, '#8A8880'], [250, '#C2C0B6']]], [1, [[100, '#7FA7C9'], [320, '#9DBF9A']]], [2, [[180, '#C2C0B6'], [90, '#D97757']]],
    [2, [[260, '#C2C0B6'], [140, '#9DBF9A']]], [1, [[70, '#8A8880']]], [0, [[60, '#8A8880']]], [0, [[110, '#D97757'], [190, '#C2C0B6'], [80, '#7FA7C9']]],
    [1, [[230, '#C2C0B6'], [120, '#9DBF9A'], [70, '#8A8880']]], [1, [[150, '#7FA7C9'], [280, '#C2C0B6']]], [2, [[120, '#D97757'], [200, '#C2C0B6']]], [2, [[340, '#9DBF9A']]],
    [2, [[90, '#7FA7C9'], [170, '#C2C0B6'], [110, '#8A8880']]], [1, [[70, '#8A8880']]], [0, [[60, '#8A8880']]], [0, [[140, '#D97757'], [240, '#C2C0B6']]],
  ];
  return (
    <div className="mn-app mn-claude">
      <div className="mn-side" style={{ width: 500 }}>
        <div className="mn-r" style={{ gap: 18, marginBottom: 44 }}><svg viewBox="0 0 24 24" width="44" height="44"><path d={CLAUDE.path} fill="#D97757" /></svg><T w={130} h={24} c="#C2C0B6" /></div>
        <div className="mn-r" style={{ gap: 18, marginBottom: 30 }}><b className="mn-dot" style={{ background: '#D97757' }} /><T w={150} c="#C2C0B6" /></div>
        {rows(3, i => <div key={i} className="mn-r" style={{ gap: 18, marginBottom: 26 }}><b className="mn-sq" /><T w={[110, 150, 130][i]} /></div>)}
        <T w={90} h={12} o={.6} />
        <div style={{ marginTop: 22 }}>{rows(11, i => <div key={i} className={`mn-row${i === 2 ? ' on' : ''}`}><T w={W1[i]} c={i === 2 ? '#C2C0B6' : undefined} /></div>)}</div>
        <div className="mn-r mn-foot" style={{ gap: 18 }}><b className="mn-dot" style={{ background: '#C2C0B6', width: 52, height: 52 }} /><T w={170} c="#C2C0B6" /></div>
      </div>
      <div className="mn-chat">
        <div className="mn-bubble"><T w={420} c="#C2C0B6" /><T w={300} c="#C2C0B6" /></div>
        <div className="mn-r" style={{ gap: 20, alignItems: 'flex-start' }}>
          <svg className="mn-think" viewBox="0 0 24 24" width="48" height="48"><path d={CLAUDE.path} fill="#D97757" /></svg>
          <div className="mn-lines">{rows(7, i => <T key={i} w={[640, 700, 560, 680, 610, 720, 380][i]} c="#A8A69C" />)}</div>
        </div>
        <div className="mn-input"><T w={260} /><b className="mn-dot" style={{ background: '#D97757', width: 56, height: 56 }} /></div>
      </div>
      <div className="mn-artifact">
        <div className="mn-r mn-head"><T w={280} h={22} c="#C2C0B6" /><span className="mn-pills"><i className="on" /><i /></span></div>
        <div className="mn-code">
          {CODE.map(([ind, parts], i) => (
            <div key={i} className="mn-line" style={{ paddingLeft: ind * 56, animationDelay: `${.35 + i * .32}s` }}>{parts.map(([w, c], k) => <T key={k} w={w} c={c} h={18} />)}</div>
          ))}
          <i className="mn-caret" />
        </div>
      </div>
    </div>
  );
}

function Figma() {
  const FRAMES = [540, 900, 1260, 1700]; /* the last is the selected one, in the part of the canvas he does not cover */
  return (
    <div className="mn-app mn-figma">
      <div className="mn-side" style={{ width: 480 }}>
        <div className="mn-r" style={{ gap: 22, marginBottom: 34 }}><T w={70} c="#E6E6E6" /><T w={90} /></div>
        <T w={230} h={22} c="#E6E6E6" />
        <div className="mn-hr" />
        <T w={80} h={12} o={.7} />
        <div style={{ margin: '20px 0 8px' }}>{rows(3, i => <div key={i} className={`mn-row${i === 0 ? ' on' : ''}`}><T w={[150, 190, 120][i]} c={i === 0 ? '#E6E6E6' : undefined} /></div>)}</div>
        <div className="mn-hr" />
        <T w={90} h={12} o={.7} />
        <div style={{ marginTop: 20 }}>
          {rows(13, i => { const ind = [0, 1, 1, 2, 2, 1, 0, 1, 2, 2, 1, 0, 1][i]; return (
            <div key={i} className={`mn-row${i === 6 ? ' sel' : ''}`} style={{ paddingLeft: 20 + ind * 40 }}><b className={`mn-ic${[3, 8].includes(i) ? ' comp' : ''}`} /><T w={W1[i] * .62} c={i === 6 ? '#fff' : undefined} /></div>
          ); })}
        </div>
      </div>
      <div className="mn-canvas">
        {FRAMES.map((x, i) => (
          <div key={x} className={`mn-frame${i === 3 ? ' sel' : ''}`} style={{ left: x }}>
            <T w={[120, 150, 110, 140][i]} h={14} x={0} y={-36} c={i === 3 ? '#0D99FF' : '#8C8C8C'} />
            <i className="f-head" /><i className="f-card" /><i className="f-l" style={{ width: '62%' }} /><i className="f-l" style={{ width: '44%' }} /><i className="f-card s" /><i className="f-nav" />
            {i === 3 && <>{rows(4, k => <b key={k} className={`mn-h h${k}`} />)}<span className="mn-size"><T w={90} h={12} c="#fff" /></span></>}
          </div>
        ))}
        <div className="mn-cursor"><svg viewBox="0 0 24 24" width="46" height="46"><path d="M4 2 L20 12 L12 13.5 L8.5 21 Z" fill="#F24E1E" stroke="#fff" strokeWidth="1.2" /></svg><span><T w={84} h={12} c="#fff" /></span></div>
      </div>
      <div className="mn-side r" style={{ width: 480 }}>
        <div className="mn-r" style={{ gap: 30, marginBottom: 34 }}><T w={90} c="#E6E6E6" /><T w={120} /><span className="mn-share"><T w={70} h={14} c="#fff" /></span></div>
        {['Position', 'Layout', 'Appearance'].map((s, k) => (
          <div key={s}><div className="mn-hr" /><T w={[110, 90, 140][k]} h={14} c="#E6E6E6" /><div className="mn-grid">{rows(k === 2 ? 2 : 4, i => <span key={i} className="mn-box"><T w={[60, 80, 50, 70][i]} h={14} /></span>)}</div></div>
        ))}
        {rows(3, k => <div key={k}><div className="mn-hr" /><T w={[60, 80, 90][k]} h={14} c="#E6E6E6" /><div className="mn-r" style={{ gap: 18, marginTop: 22 }}><b className="mn-sw" style={{ background: ['#D9D9D9', '#0D99FF', '#1E1E1E'][k] }} /><T w={[130, 110, 150][k]} /></div></div>)}
      </div>
    </div>
  );
}

function Creator() {
  const KEYS = [[0, 26, 58, 90], [12, 44, 70], [0, 36, 64, 96], [20, 50, 82], [8, 40, 76], [0, 30, 60, 92]]; /* keyframes along each track, % of its length */
  return (
    <div className="mn-app mn-creator">
      <div className="mn-tools"><svg viewBox="0 0 24 24" width="44" height="44"><path d={LOTTIE_CURVE.path} fill="#00DDB3" /></svg>{rows(6, i => <b key={i} className="mn-sq" />)}<span className="mn-export"><T w={90} h={14} c="#0B2B26" /></span></div>
      <div className="mn-side" style={{ width: 440, top: 76, bottom: 420 }}>
        <T w={100} h={12} o={.7} />
        <div style={{ marginTop: 22 }}>{rows(8, i => <div key={i} className={`mn-row${i === 1 ? ' on' : ''}`} style={{ paddingLeft: 20 + [0, 1, 1, 0, 1, 1, 1, 0][i] * 36 }}><b className="mn-ic" /><T w={W1[i] * .6} c={i === 1 ? '#E8F0EF' : undefined} /></div>)}</div>
      </div>
      <div className="mn-stage"><div className="mn-board"><i className="c-a" /><i className="c-b" /><i className="c-c" /></div></div>
      <div className="mn-side r" style={{ width: 480, top: 76, bottom: 420 }}>
        <T w={130} h={14} c="#E8F0EF" />
        {rows(6, i => <div key={i} className="mn-prop"><T w={[100, 80, 110, 90, 120, 70][i]} /><span className="mn-box"><T w={[70, 90, 60, 80, 50, 70][i]} h={14} c="#E8F0EF" /></span><b className={`mn-key${[0, 1, 3].includes(i) ? ' on' : ''}`} /></div>)}
        <div className="mn-hr" /><T w={90} h={14} c="#E8F0EF" />
        <div className="mn-r" style={{ gap: 18, marginTop: 22 }}><b className="mn-sw" style={{ background: '#00DDB3' }} /><T w={130} /></div>
      </div>
      <div className="mn-time">
        <div className="mn-names">{rows(6, i => <div key={i} className="mn-r" style={{ gap: 16, height: 56 }}><b className="mn-ic" /><T w={W1[i + 3] * .55} /></div>)}</div>
        <div className="mn-tracks">
          <div className="mn-ruler">{rows(22, i => <i key={i} style={{ left: `${i * 4.76}%` }} />)}</div>
          {KEYS.map((ks, i) => <div key={i} className="mn-track"><i className="bar" style={{ left: `${ks[0]}%`, right: `${100 - ks[ks.length - 1]}%` }} />{ks.map(k => <b key={k} className="mn-key on" style={{ left: `${k}%` }} />)}</div>)}
          <i className="mn-play" />
        </div>
      </div>
    </div>
  );
}

function Rive() {
  /* the state machine along the foot: Entry and Any State at the left, the states across, Exit at the right. The lit state
     steps along them; the first and the last two are where he does not cover the strip */
  const STATES = [330, 760, 1190, 1620, 2010];
  return (
    <div className="mn-app mn-rive">
      <div className="mn-tools"><svg viewBox="0 0 22.507 20" width="44" height="40"><path d={RIVE_R.path} fill="#fff" /></svg>{rows(7, i => <b key={i} className="mn-sq" />)}<span className="mn-mode"><i /><i className="on" /></span></div>
      <div className="mn-side" style={{ width: 440, top: 76, bottom: 460 }}>
        <T w={110} h={12} o={.7} />
        <div style={{ marginTop: 22 }}>{rows(9, i => <div key={i} className={`mn-row${i === 3 ? ' on' : ''}`} style={{ paddingLeft: 20 + [0, 1, 2, 2, 1, 2, 2, 1, 0][i] * 36 }}><b className="mn-ic" /><T w={W1[i + 2] * .58} c={i === 3 ? '#fff' : undefined} /></div>)}</div>
      </div>
      <div className="mn-stage"><div className="mn-board"><i className="r-a" /><i className="r-b" /></div></div>
      <div className="mn-side r" style={{ width: 480, top: 76, bottom: 460 }}>
        <T w={110} h={14} c="#F0F0F0" />
        {rows(3, i => <div key={i} className="mn-prop"><b className="mn-ic" /><T w={[150, 120, 170][i]} />{i === 1 ? <span className="mn-box"><T w={50} h={14} c="#F0F0F0" /></span> : <span className={`mn-toggle${i === 0 ? ' on' : ''}`}><i /></span>}</div>)}
        <div className="mn-hr" /><T w={130} h={14} c="#F0F0F0" />
        <div className="mn-grid">{rows(4, i => <span key={i} className="mn-box"><T w={[60, 80, 50, 70][i]} h={14} /></span>)}</div>
      </div>
      <div className="mn-graph">
        <div className="mn-r mn-tabs" style={{ gap: 26 }}><T w={190} h={16} c="#F0F0F0" /><T w={120} h={16} /><T w={150} h={16} /></div>
        <svg className="mn-wires" viewBox="0 0 2560 400" preserveAspectRatio="none">
          <path d="M270 150 H330 M500 150 H760 M930 150 H1190 M1360 150 H1620 M1790 150 H2010 M2180 150 H2260 M270 290 C 420 290 520 240 760 190" />
        </svg>
        <span className="mn-node entry" style={{ left: 90, top: 118 }}><T w={90} h={14} c="#0F2A16" /></span>
        <span className="mn-node any" style={{ left: 90, top: 258 }}><T w={110} h={14} c="#0D2230" /></span>
        {STATES.map((x, i) => <span key={x} className="mn-node st" style={{ left: x, top: 110, animationDelay: `${i * 1.1}s` }}><T w={[100, 90, 110, 80, 100][i]} h={14} c="#D8D8D8" /></span>)}
        <span className="mn-node exit" style={{ left: 2260, top: 118 }}><T w={70} h={14} c="#2E0F0F" /></span>
      </div>
    </div>
  );
}

const DRAW: Record<AppId, () => ReactNode> = { claude: () => <Claude />, figma: () => <Figma />, creator: () => <Creator />, rive: () => <Rive /> };
const MENUS = [70, 60, 70, 90, 110, 80];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function MonitorScreen({ now }: { now: Date }) {
  const still = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [order, setOrder] = useState<AppId[]>(START);
  const [sel, setSel] = useState<number | null>(null); /* the switcher's highlighted place; null while it is down */
  useEffect(() => {
    if (still) return;
    const last = order.length - 1, ts: number[] = [];
    for (let k = 1; k <= last; k++) ts.push(window.setTimeout(() => setSel(k), STAY + (k - 1) * STEP));
    ts.push(window.setTimeout(() => { setSel(null); setOrder(o => [o[last], ...o.slice(0, last)]); }, STAY + (last - 1) * STEP + HOLD));
    return () => ts.forEach(clearTimeout);
  }, [order, still]);
  const front = order[0], h = now.getHours();
  return (
    <div className="mn">
      <div key={front} className="mn-win">{DRAW[front]()}</div>
      <div className="mn-bar">
        <b className="mn-apple" /><span className="mn-name">{APPS[front].name}</span>{MENUS.map((w, i) => <T key={i} w={w} h={14} c="#D0D0D0" />)}
        <span className="mn-right">{rows(4, i => <b key={i} className="mn-stat" />)}<span className="mn-clock">{DAYS[now.getDay()]} {now.getDate()} {MONTHS[now.getMonth()]}&nbsp;&nbsp;{h % 12 || 12}:{String(now.getMinutes()).padStart(2, '0')} {h < 12 ? 'AM' : 'PM'}</span></span>
      </div>
      <div className={`mn-switch${sel != null ? ' up' : ''}`} aria-hidden="true">
        {order.map((id, k) => (
          <span key={id} className={`mn-app-ic${k === sel ? ' on' : ''}`}>
            <svg viewBox="0 0 100 100" style={{ background: APPS[id].ground }}>{APPS[id].mark}</svg>
            <em>{APPS[id].name}</em>
          </span>
        ))}
      </div>
    </div>
  );
}
