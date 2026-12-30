/* Two hands meeting: his, drawn like the site's illustrations, and the AI's, as a wire mesh. One sculpted hand is used twice; the AI's is
   its mirror image, as if he touched his monitor and the other hand touched it from the far side (Nitish, 29 Dec). They never touch: a
   gap stays, with a small light in it in Claude's colour. Worked out in the "Hands meeting study" artifact with him (29–30 Dec).
   Hand shape: Blender Studio human base meshes (CC0). */
import * as THREE from 'three';
import { loadHands, type Hands } from './load';

export type View = { az: number; el: number; roll: number; fov: number; zoom: number; fit: number };
/* the camera: around, height, tilt, perspective, zoom. fit: on a map wider than the one a view was composed on (1085 × 968), how far the
   hands follow the height instead of the width (0: width only). The two views in use are in Workflow04.tsx (VIEW_HIS, VIEW_FIRST). */
/* his timing and look: the hands travel 2.1 s, the light comes up over .75 s and ends the opening at 2.5 s */
export const T = { dur: 2.1, soft: .7, gap: 6, glow: 1, glowIn: .75, arcX: 14, arcY: 7, follow: 3.2, line: .8, fine: .4, dark: .17, fade: .17, ink: 2.6, rim: 1 };
const LIGHT_FROM = T.dur * .84;                       // the light waits until the last of the landing dies out
export const OPENED = Math.max(T.dur, LIGHT_FROM + T.glowIn);

const RAD = Math.PI / 180, WRIST = .158, SPAN = .323, ASPECT0 = 1085 / 968, CLAUDE = '#D97757';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/* one pose for both hands, in degrees added to the sculpted rest: [knuckle, middle, tip, sideways]. from: where each sets off, away from the gap */
type Pose = { hand: number[]; Index: number[]; Middle: number[]; Ring: number[]; Pinky: number[]; thumb: number[] };
const PLACE = { pitch: 6.9, yaw: 0, roll: -48.7 };
const TOUCH: Pose = { hand: [-8.2, -.5], Index: [-8.2, -7.2, -4.5, -1], Middle: [34, 38, 18.9, -7.6], Ring: [46, 41.8, 20.2, -8], Pinky: [62.6, 50.1, 22.5, -11.5], thumb: [9.1, -5.3, -.4, 10.4, -3.3, 2.5] };
const START: Pose = { hand: [17.8, -.5], Index: [21.8, 20.8, 13.5, -1], Middle: [40, 44, 22.9, -7.6], Ring: [50, 45.8, 24.2, -8], Pinky: [64.6, 52.1, 24.5, -11.5], thumb: [15.1, 4.7, 9.6, 10.4, -3.3, 2.5] };
const FROM = { me: [.17, -.012, .012], ai: [.235, -.02, -.03] };
const FINGERS = ['Index', 'Middle', 'Ring', 'Pinky'] as const, SIDEWAYS = { Index: 1, Middle: .5, Ring: -.5, Pinky: -1 };

/* one curve for everything: a short push off and a long landing (cubic-bezier .26,0, x2,1) */
function ease(p: number) {
  p = Math.min(1, Math.max(0, p)); const x1 = .26, x2 = .5 - .42 * T.soft; let u = p;
  for (let i = 0; i < 8; i++) { const v = 1 - u, x = 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u - p, d = 3 * v * v * x1 + 6 * v * u * (x2 - x1) + 3 * u * u * (1 - x2); u = Math.min(1, Math.max(0, u - x / Math.max(d, 1e-4))); }
  return u * u * (3 - 2 * u);
}
const span = (p: number, a: number, b: number) => ease((p - a) / (b - a));
const rise = (t: number) => { const p = Math.min(1, Math.max(0, (t - LIGHT_FROM) / T.glowIn)); return p * p * (3 - 2 * p); };

class Hand {
  g = new THREE.Group(); bones: Record<string, THREE.Bone> = {}; skeleton: THREE.Skeleton; root = new THREE.Group();
  private rest: Record<string, THREE.Quaternion> = {}; private home: THREE.Vector3; private side: 1 | -1; private q = new THREE.Quaternion(); private e = new THREE.Euler();
  constructor(H: Hands, side: 1 | -1) {
    this.side = side; const list: THREE.Bone[] = [];
    for (const [name, parent, t, q] of H.head.bones) { const b = new THREE.Bone(); b.name = name; b.position.fromArray(t); b.quaternion.fromArray(q); (parent < 0 ? this.root : list[parent]).add(b); list.push(b); this.bones[name] = b; this.rest[name] = b.quaternion.clone(); }
    this.root.updateMatrixWorld(true); this.skeleton = new THREE.Skeleton(list, list.map(b => b.matrixWorld.clone().invert()));
    const canon = new THREE.Group(); canon.matrixAutoUpdate = false; canon.matrix.fromArray(H.head.canon); canon.add(this.root);
    const turn = new THREE.Group(); turn.rotation.set(PLACE.roll * RAD, PLACE.yaw * RAD, PLACE.pitch * RAD, 'ZYX'); turn.add(canon);
    const flip = new THREE.Group(); if (side > 0) flip.scale.x = -1; flip.add(turn); this.g.add(flip);
    this.home = V().fromArray(H.head.home[side > 0 ? 0 : 1]);   // where the fingertip lands exactly on the glass
  }
  mesh(geo: THREE.BufferGeometry, mat: THREE.Material, order: number) { const m = new THREE.SkinnedMesh(geo, mat); m.frustumCulled = false; m.renderOrder = order; this.root.add(m); m.bind(this.skeleton, new THREE.Matrix4()); return m; }
  private set(b: string, flex: number, side = 0, twist = 0) { this.e.set(-flex * RAD, twist * RAD, side * RAD, 'ZXY'); this.bones[b].quaternion.copy(this.rest[b]).multiply(this.q.setFromEuler(this.e)); }
  /* the fingers and the wrist reach their final angle while the arm is still travelling, so the hand arrives already formed (Nitish, 29 Dec) */
  at(t: number) {
    const p = t / T.dur, f = FROM[this.side > 0 ? 'me' : 'ai'], m = 1 - span(p, 0, .96), L = (a: number, b: number, k: number) => a + (b - a) * k;
    this.g.position.copy(this.home).add(V((f[0] * m + T.gap * .0005) * this.side, f[1] * m, f[2] * m));
    let k = span(p, .03, .8); this.set('Hand', L(START.hand[0], TOUCH.hand[0], k), L(START.hand[1], TOUCH.hand[1], k));
    for (const n of FINGERS) { k = n === 'Index' ? span(p, .1, .8) : span(p, .05, .76); const A = START[n], Z = TOUCH[n]; this.set(n + '1', L(A[0], Z[0], k), L(A[3], Z[3], k) * SIDEWAYS[n]); this.set(n + '2', L(A[1], Z[1], k)); this.set(n + '3', L(A[2], Z[2], k)); }
    k = span(p, .08, .78); const A = START.thumb, Z = TOUCH.thumb; this.set('Thumb1', L(A[0], Z[0], k), L(A[3], Z[3], k), L(A[4], Z[4], k)); this.set('Thumb2', L(A[1], Z[1], k), L(A[5], Z[5], k)); this.set('Thumb3', L(A[2], Z[2], k));
  }
}

const SKIN_VS = `attribute vec3 calm;attribute float tuck;varying float vTuck;varying vec3 vCalm,vNorm,vEye,vWp;varying vec2 vNail;
#include <common>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
void main(){vNail=uv;vTuck=tuck;
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
#include <project_vertex>
#include <worldpos_vertex>
#include <shadowmap_vertex>
vNorm=transformedNormal;vCalm=normalMatrix*(skinMatrix*vec4(calm,0.)).xyz;vEye=-mvPosition.xyz;vWp=(modelMatrix*vec4(transformed,1.)).xyz;}`;
/* The drawn style, read off his illustrations (30 Dec): grey skin with a soft gradient, one crisp shadow shape, near-black where forms
   meet, a bright rim just inside the ink. calm is the normal with the small bumps smoothed away, so the shadow has a simple, drawn shape.
   The ring finger and the pinky (tuck) take their shadow from their own form alone: the hand's shadow on them fell in broken patches. */
const SKIN_FS = `uniform vec2 uVoid;uniform float uNight,uGlow,uRim;uniform vec3 uSun,uBack;uniform sampler2D uNails;varying float vTuck;varying vec3 vCalm,vNorm,vEye,vWp;varying vec2 vNail;
#include <common>
#include <packing>
#include <shadowmap_pars_fragment>
float sun(){float s=1.;
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
DirectionalLightShadow d=directionalLightShadows[0];s=getShadow(directionalShadowMap[0],d.shadowMapSize,d.shadowIntensity,d.shadowBias,d.shadowRadius,vDirectionalShadowCoord[0]);
#endif
return s;}
void main(){vec3 n=normalize(vCalm),d=normalize(vNorm),v=normalize(vEye);float vd=smoothstep(uVoid.x,uVoid.y,abs(vWp.x)),gd=length(vWp),nv=max(dot(n,v),0.),day=1.-uNight;
float tk=smoothstep(.25,.75,vTuck),sh=mix(sun(),.62,tk),l=dot(n,uSun)*.5+.5,lit=l*mix(.52,1.,sh),w=max(fwidth(lit),.004)*1.2+.006;
float s=smoothstep(.60-w,.60+w,lit),deep=1.-smoothstep(.27-w,.27+w,lit);
float body=mix(mix(.30,.50,s),mix(.53,.745,s),day)*mix(mix(.80,1.16,smoothstep(.25,1.,l)),1.,day*.7);body=mix(body,mix(.15,.36,day),deep*.75);
body*=mix(.72,1.,smoothstep(.0,.45,nv));                       // the form turns away
body*=mix(1.,mix(.34,.80,day),smoothstep(.03,.30,gd));         // the light falls off up the arm
float shine=texture2D(uNails,vNail,1.2).g,nw=max(fwidth(shine),.004),nail=1.-smoothstep(.475-nw,.475+nw,shine),line=smoothstep(.43,.45,shine)*(1.-smoothstep(.51,.53,shine));
body*=mix(1.,1.17,nail)*(1.-.5*line);                          // the nails: a touch lighter, a thin line round them
vec3 m=normalize(mix(n,d,.06));float up=dot(m,uBack),rw=.44*uRim*smoothstep(.05,.75,up),nd=max(dot(m,v),0.),a=max(fwidth(nd),.01),rim=(1.-smoothstep(rw-a,rw+a,nd))*smoothstep(.02,.25,up);
body=mix(body,mix(mix(.60,.86,day),mix(.93,.98,day),smoothstep(.1,.8,up))*mix(1.,mix(.45,.9,day),smoothstep(.06,.26,gd)),rim);
vec3 c=vec3(body*(1.-.1*tk));
vec3 g=normalize((viewMatrix*vec4(0.,0.,0.,1.)).xyz+vEye);float f=dot(m,g);                       // the light in the gap: a wash, and a drawn edge facing it
c=mix(c,vec3(.851,.467,.341)*mix(.75,1.25,s),clamp(uGlow*exp(-gd/.030)*(.35+.45*max(f,0.)),0.,.85));
c=mix(c,vec3(1.,.72,.58),clamp(smoothstep(.18,.24,f)*(1.-smoothstep(.40,.46,nd))*uGlow*exp(-gd/.055),0.,1.)*.9*(1.-max(line,nail*.8)));
c*=mix(1.,pow(1.-vd,1.8),mix(.25,1.,uNight));
gl_FragColor=vec4(c,1.-smoothstep(mix(.09,.35,uNight),1.,vd));}`;
/* the ink: the same mesh a little larger, seen from behind; heavier on the shadow side, as with a brush pen */
const INK_VS = `uniform float uInk;uniform vec2 uRes;uniform vec3 uSun;varying vec3 vWp;
#include <common>
#include <skinning_pars_vertex>
void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vWp=w.xyz;vec3 n=normalize(normalMatrix*objectNormal);vec4 p=projectionMatrix*viewMatrix*w;
vec2 o=n.xy;float l=length(o);o=l>1e-4?o/l*min(1.,l*1.6):vec2(0.);p.xy+=o*uInk*mix(1.25,.7,smoothstep(-.5,.7,dot(n,uSun)))*2./uRes*p.w;p.z+=.0006*p.w;gl_Position=p;}`;
const INK_FS = `uniform vec2 uVoid;varying vec3 vWp;void main(){gl_FragColor=vec4(vec3(.012),1.-smoothstep(.25,.9,smoothstep(uVoid.x,uVoid.y,abs(vWp.x))));}`;
/* the wire hand has no fill. pass 0: faint lines on the far side. pass 1: depth only, so near surfaces hide what is behind them.
   pass 2: the near lines and a soft highlight. Everything else stays see-through. */
const WIRE_VS = `attribute vec2 corner;varying vec2 vC;varying vec3 vN,vV,vW;
#include <common>
#include <skinning_pars_vertex>
void main(){vC=corner;
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vW=w.xyz;vec4 mv=viewMatrix*w;vV=-mv.xyz;vN=normalMatrix*objectNormal;gl_Position=projectionMatrix*mv;}`;
const WIRE_FS = `uniform vec2 uVoidAi;uniform vec3 uLine,uClaude;uniform float uW,uFine,uSheen,uFar,uFade,uPass,uGlow;varying vec2 vC;varying vec3 vN,vV,vW;
float ed(float x,float w){return 1.-smoothstep(w*.5-.5,w*.5+.5,x);}
void main(){vec2 f=max(fwidth(vC),vec2(1e-5)),a=vC/f,b=(1.-vC)/f;float l=max(max(ed(a.x,uW),ed(a.y,uW)),max(ed(b.x,uW*.8),ed(b.y,uW*.8))*uFine);
vec3 n=normalize(vN),v=normalize(vV);if(uPass<.5)n=-n;float face=max(dot(n,v),0.),d=length(vW),la=l*mix(uFade,1.,exp(-d*6.))*mix(.62,1.,smoothstep(.0,.6,face));
float g=uGlow*exp(-d/.016);la=max(la,l*min(1.,g*1.4));vec3 ln=mix(uLine,uClaude*1.12,smoothstep(.12,.5,uGlow*exp(-d/.014)));
float vis=1.-smoothstep(uVoidAi.x,uVoidAi.y,abs(vW.x));vis*=mix(vis,1.,.4);la*=vis;
if(uPass<.5){la*=uFar;gl_FragColor=vec4(uLine*la,la);return;}
float hi=pow(max(dot(n,normalize(normalize(vec3(-.35,.8,.5))+v)),0.),26.)*.8+pow(1.-face,3.)*.5,sa=clamp(hi,0.,1.)*uSheen*vis*(1.-la);
sa=min(1.-la,sa+g*.22*(1.-la));gl_FragColor=vec4(ln*la+mix(vec3(1.),uClaude,min(1.,g*4.))*sa,la+sa);}`;
/* the light hanging in the gap: a soft haze with no hard centre, always facing the camera */
const HALO_VS = 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const HALO_FS = `uniform float uGlow,uBloom;uniform vec3 uClaude;varying vec2 p;void main(){float r=length(p),a=.72*exp(-r*r/.000022)+.20*exp(-r*r/.00012)+uBloom*exp(-r/.015);a*=uGlow*smoothstep(.08,.05,r);
a+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;a=clamp(a,0.,1.);gl_FragColor=vec4(mix(uClaude,vec3(1.,.86,.76),.62*exp(-r*r/.000012))*a,a);}`;

export type Scene = {
  /* draw the opening at t seconds; hover −1…1 across and down (already eased) */
  frame: (t: number, hx: number, hy: number, light: boolean) => void;
  size: () => void;
  /* both hands at rest as flat quads on the map, seen straight on and from the ends of the hover's swing: what the pills keep clear of */
  outline: (swings: [number, number][]) => Float32Array[];
  dispose: () => void;
};

export async function makeScene(canvas: HTMLCanvasElement, url: string, view: View, signal?: AbortSignal): Promise<Scene> {
  const H = await loadHands(url, signal);
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.VSMShadowMap; r.shadowMap.autoUpdate = false;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, .01, 10);
  const u = {
    uVoid: { value: new THREE.Vector2(0, .2) }, uVoidAi: { value: new THREE.Vector2(0, .2) }, uNight: { value: 1 }, uGlow: { value: 0 }, uRim: { value: T.rim }, uSun: { value: V() }, uBack: { value: V() }, uNails: { value: H.nails },
    uInk: { value: 2 }, uRes: { value: new THREE.Vector2(1, 1) }, uLine: { value: new THREE.Color() }, uClaude: { value: new THREE.Color().setStyle(CLAUDE, THREE.LinearSRGBColorSpace) }, uW: { value: 1 }, uFine: { value: T.fine }, uSheen: { value: .1 }, uFar: { value: .1 }, uFade: { value: .6 }, uBloom: { value: .17 },
  };
  const over = { transparent: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } as const;
  const me = new Hand(H, 1), ai = new Hand(H, -1);
  const skin = new THREE.ShaderMaterial({ uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...u }, lights: true, transparent: true, depthWrite: true, vertexShader: SKIN_VS, fragmentShader: SKIN_FS });
  const body = me.mesh(H.skin, skin, 0); body.castShadow = body.receiveShadow = true;
  me.mesh(H.skin, new THREE.ShaderMaterial({ uniforms: u, transparent: true, side: THREE.BackSide, vertexShader: INK_VS, fragmentShader: INK_FS }), .5);
  for (const pass of [0, 1, 2]) ai.mesh(H.wire, new THREE.ShaderMaterial({ ...over, uniforms: { ...u, uPass: { value: pass } }, side: pass ? THREE.FrontSide : THREE.BackSide, depthWrite: pass === 1, colorWrite: pass !== 1, vertexShader: WIRE_VS, fragmentShader: WIRE_FS }), pass + 1);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(.16, .16), new THREE.ShaderMaterial({ ...over, uniforms: u, depthTest: false, depthWrite: false, vertexShader: HALO_VS, fragmentShader: HALO_FS })); halo.renderOrder = 9; halo.frustumCulled = false;
  /* the light follows the chosen view, not the hover */
  const key = new THREE.DirectionalLight(0xffffff, 1); key.position.set(-.6, .65, .4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -.42, right: .42, top: .42, bottom: -.42, near: .1, far: 2.2 }); key.shadow.bias = -.0006; key.shadow.normalBias = .0015; key.shadow.blurSamples = 16; key.shadow.radius = 9;
  const lamps = new THREE.Group(); lamps.add(key); sc.add(me.g, ai.g, halo, lamps, key.target);

  const aim = new THREE.Quaternion(), q = new THREE.Quaternion(), e = new THREE.Euler();
  let W = 0, Hh = 0, aspect = 1, tall = 0, px = 1, shadowT = -1;
  function look(hx: number, hy: number) { // hover swings the camera round the contact point
    aim.setFromEuler(e.set(-view.el * RAD, view.az * RAD, (view.roll + 18 * tall) * RAD, 'YXZ')); lamps.quaternion.copy(aim);
    const t = Math.tan(view.fov * RAD / 2), wide = SPAN * (1 - .36 * tall) / view.zoom * Math.pow(Math.max(1, aspect / ASPECT0), view.fit);
    cam.fov = 2 * Math.atan(t * 1.62 / aspect) / RAD; cam.updateProjectionMatrix();
    q.setFromEuler(e.set(hy * T.arcY * RAD, hx * T.arcX * RAD, 0, 'YXZ')).premultiply(aim); cam.quaternion.copy(q); cam.position.set(0, 0, wide / (2 * t * 1.62)).applyQuaternion(q); cam.updateMatrixWorld(true);
  }
  /* The hands come out of the dark, and the dark stands still in space (Nitish, 30 Dec). It has to close before the map's edge cuts an
     arm off, so find where each arm leaves the map when nothing hovers. */
  const probe = V();
  function shroud() {
    look(0, 0);
    for (const [sx, v] of [[1, u.uVoid], [-1, u.uVoidAi]] as const) { let end = T.dark;
      for (let k = .03; k < end; k += .004) { probe.set(sx * (WRIST + k), -.056 + k * .024, -.02 - k * .07).project(cam); if (Math.abs(probe.x) > 1 || Math.abs(probe.y) > 1) { end = k; break; } }
      v.value.set(WRIST + end - T.fade * Math.min(1, end / T.dark * 1.15), WRIST + end); }
  }
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; W = w; Hh = h; px = Math.min(2, window.devicePixelRatio || 1);
    r.setPixelRatio(px); r.setSize(w, h, false); cam.aspect = aspect = w / h; tall = Math.min(1, Math.max(0, (1.25 - aspect) / .75)); r.getDrawingBufferSize(u.uRes.value); // tall: 0 on a wide map, 1 on a phone's
    u.uInk.value = T.ink * px * Math.min(1.35, Math.max(.62, w / 1440)); u.uW.value = T.line * px; shroud();
  }
  function frame(t: number, hx: number, hy: number, light: boolean) {
    if (!W) return; const at = Math.min(t, T.dur);
    me.at(at); ai.at(at); u.uGlow.value = rise(t) * T.glow;
    u.uNight.value = light ? 0 : 1; u.uLine.value.setHex(light ? 0x1c1c1e : 0xf2f2f3, THREE.LinearSRGBColorSpace); u.uSheen.value = light ? .24 : .1; u.uFar.value = light ? .12 : .1; u.uFade.value = light ? .6 : .58; u.uBloom.value = light ? .26 : .17;
    look(hx, hy); u.uSun.value.copy(key.position).applyQuaternion(aim).normalize().transformDirection(cam.matrixWorldInverse); u.uBack.value.set(-.25, .86, -.44).applyQuaternion(aim).transformDirection(cam.matrixWorldInverse);
    halo.quaternion.copy(cam.quaternion); halo.visible = u.uGlow.value > .001;
    if (at !== shadowT) { r.shadowMap.needsUpdate = true; shadowT = at; } // once the hands are still, so is their shadow: hovering only redraws the picture
    r.render(sc, cam);
  }
  function outline(swings: [number, number][]) {
    ai.at(T.dur); ai.g.updateMatrixWorld(true); ai.skeleton.update(); const m = ai.root.children.find(o => (o as THREE.SkinnedMesh).isSkinnedMesh) as THREE.SkinnedMesh, n = H.quads.length / 3, pts = new Float32Array(H.quads.length), v = V(), out: Float32Array[] = [];
    for (let i = 0; i < n; i++) m.applyBoneTransform(i, v.fromArray(H.quads, i * 3)).applyMatrix4(m.matrixWorld).toArray(pts, i * 3);
    for (const [hx, hy] of swings) { look(hx, hy); for (const sx of [1, -1]) { const f = new Float32Array(n * 2); for (let i = 0; i < n; i++) { v.set(pts[i * 3] * sx, pts[i * 3 + 1], pts[i * 3 + 2]).project(cam); f[i * 2] = (v.x + 1) / 2 * W; f[i * 2 + 1] = (1 - v.y) / 2 * Hh; } out.push(f); } }
    return out;
  }
  size(); await r.compileAsync(sc, cam);
  return { frame, size, outline, dispose() { H.skin.dispose(); H.wire.dispose(); H.nails.dispose(); sc.traverse(o => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; m?.dispose?.(); }); key.shadow.dispose(); r.dispose(); } };
}
