/* reads public/workflow/hands.bin (made by tools/hands/pack.mjs): the skinned hand, the wire hand and the bones they share */
import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

type Head = {
  bones: [string, number, [number, number, number], [number, number, number, number]][];
  canon: number[]; home: [number[], number[]];
  hand: { lo: number[]; s: number }; wire: { lo: number[]; s: number };
  meta: Record<'hv' | 'hi' | 'wv' | 'wi' | 'nails', [number, number, number]>;
};
export type Hands = { head: Head; skin: THREE.BufferGeometry; wire: THREE.BufferGeometry; quads: Float32Array; quadBones: Uint8Array; quadWeights: Float32Array; nails: THREE.Texture };

export async function loadHands(url: string, signal?: AbortSignal): Promise<Hands> {
  const res = await fetch(url, { signal }); if (!res.ok) throw new Error(`hands: ${res.status}`);
  const buf = await res.arrayBuffer(); await MeshoptDecoder.ready;
  const n = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))) as Head;
  let o = 4 + n; const part = {} as Record<keyof Head['meta'], Uint8Array<ArrayBuffer>>;
  for (const [k, [len]] of Object.entries(head.meta) as [keyof Head['meta'], number[]][]) { part[k] = new Uint8Array(buf, o, len); o += len; }
  const open = (k: 'hv' | 'hi' | 'wv' | 'wi', mode: 'ATTRIBUTES' | 'TRIANGLES' | 'INDICES') => { const [, c, s] = head.meta[k], out = new Uint8Array(c * s); MeshoptDecoder.decodeGltfBuffer(out, c, s, part[k], mode); return out; };
  const attr = (g: THREE.BufferGeometry, k: string, a: THREE.TypedArray, size: number) => g.setAttribute(k, new THREE.BufferAttribute(a, size));

  /* the skinned hand */
  const [, hc, hs] = head.meta.hv, hv = new DataView(open('hv', 'ATTRIBUTES').buffer), skin = new THREE.BufferGeometry();
  { const pos = new Float32Array(hc * 3), nor = new Float32Array(hc * 3), calm = new Float32Array(hc * 3), tuck = new Float32Array(hc), uv = new Float32Array(hc * 2), si = new Uint8Array(hc * 4), sw = new Float32Array(hc * 4), { lo, s } = head.hand;
    for (let i = 0; i < hc; i++) { const p = i * hs;
      for (let k = 0; k < 3; k++) { pos[i * 3 + k] = hv.getUint16(p + k * 2, true) / 16383 * s + lo[k]; calm[i * 3 + k] = hv.getInt16(p + 8 + k * 2, true) / 32767; nor[i * 3 + k] = hv.getInt8(p + 16 + k) / 127; }
      tuck[i] = hv.getUint16(p + 6, true) / 255; uv[i * 2] = hv.getUint16(p + 20, true) / 4095; uv[i * 2 + 1] = hv.getUint16(p + 22, true) / 4095;
      for (let k = 0; k < 4; k++) { si[i * 4 + k] = hv.getUint8(p + 24 + k); sw[i * 4 + k] = hv.getUint8(p + 28 + k) / 255; } }
    attr(skin, 'position', pos, 3); attr(skin, 'normal', nor, 3); attr(skin, 'calm', calm, 3); attr(skin, 'tuck', tuck, 1); attr(skin, 'uv', uv, 2); attr(skin, 'skinIndex', si, 4); attr(skin, 'skinWeight', sw, 4);
    skin.setIndex(new THREE.BufferAttribute(new Uint32Array(open('hi', 'TRIANGLES').buffer), 1)); }

  /* the wire hand: every quad keeps its own four corners, so its lines are drawn by the shader and the diagonals never show */
  const [, , ws] = head.meta.wv, wv = new DataView(open('wv', 'ATTRIBUTES').buffer), q = new Uint32Array(open('wi', 'INDICES').buffer), c4 = q.length, wire = new THREE.BufferGeometry();
  const pos = new Float32Array(c4 * 3), nor = new Float32Array(c4 * 3), si = new Uint8Array(c4 * 4), sw = new Float32Array(c4 * 4), corner = new Uint8Array(c4 * 2), ix = new Uint16Array(c4 / 4 * 6), { lo, s } = head.wire;
  for (let i = 0; i < c4; i++) { const p = q[i] * ws; let t = 0;
    for (let k = 0; k < 3; k++) { pos[i * 3 + k] = wv.getUint16(p + k * 2, true) / 65535 * s + lo[k]; nor[i * 3 + k] = wv.getInt8(p + 16 + k) / 127; }
    for (let k = 0; k < 4; k++) t += wv.getUint8(p + 12 + k);
    for (let k = 0; k < 4; k++) { si[i * 4 + k] = wv.getUint8(p + 8 + k); sw[i * 4 + k] = wv.getUint8(p + 12 + k) / t; }
    const c = i & 3; corner[i * 2] = c === 1 || c === 2 ? 1 : 0; corner[i * 2 + 1] = c > 1 ? 1 : 0; }
  for (let i = 0; i < c4 / 4; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
  attr(wire, 'position', pos, 3); attr(wire, 'normal', nor, 3); attr(wire, 'skinIndex', si, 4); attr(wire, 'skinWeight', sw, 4); attr(wire, 'corner', corner, 2); wire.setIndex(new THREE.BufferAttribute(ix, 1));

  const img = await createImageBitmap(new Blob([part.nails], { type: 'image/webp' })), nails = new THREE.Texture(img); nails.flipY = false; nails.needsUpdate = true;
  return { head, skin, wire, quads: pos, quadBones: si, quadWeights: sw, nails };
}
