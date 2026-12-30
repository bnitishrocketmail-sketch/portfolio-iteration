// Packs the two hands of the Workflow page into one file: public/workflow/hands.bin
//   npm i --no-save meshoptimizer sharp && gunzip -k tools/hands/baked.json.gz
//   node tools/hands/pack.mjs tools/hands/baked.json tools/hands/nails.webp public/workflow/hands.bin 14000
// baked.json holds the sculpted hand at rest (shape, bones, smoothed normals) and the wire hand's quads. The shape is Blender Studio's
// human base mesh (CC0). The runtime's reader is src/lab/04-profile/hands/load.ts; the two must agree.
import {MeshoptEncoder as E,MeshoptSimplifier as S} from 'meshoptimizer';import fs from 'fs';import sharp from 'sharp'
await E.ready;await S.ready;const [src,nails,out,tris]=process.argv.slice(2),J=JSON.parse(fs.readFileSync(src)),bin=s=>{const b=Buffer.from(s,'base64');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}
const parts=[],meta={},put=(k,u,count,stride)=>{meta[k]=[u.length,count,stride];parts.push(u)}
const u8=a=>new Uint8Array(a.buffer,a.byteOffset,a.byteLength),i16=v=>Math.round(Math.max(-1,Math.min(1,v))*32767)
// the skinned hand
const pos=new Float32Array(bin(J.pos)),nor=new Float32Array(bin(J.nor)),cal=new Float32Array(bin(J.cal)),uv=new Float32Array(bin(J.uv)),idx=new Uint8Array(bin(J.idx)),wt=new Float32Array(bin(J.wt)),tuck=new Float32Array(bin(J.tuck));let ix=new Uint32Array(bin(J.index))
if(+tris){const n=J.n,A=new Float32Array(n*3);A.set(nor);const [a,er]=S.simplifyWithAttributes(ix,pos,3,A,3,[.5,.5,.5],null,+tris*3,.02,['LockBorder']);ix=a;console.log('tris',ix.length/3,'error',er.toFixed(5))}
// only skin near a nail needs its place in the nail mask; everywhere else the mask is flat, so all of it can share one point
{const R=512,m=await sharp(nails).extractChannel(0).raw().toBuffer(),keep=new Uint8Array(J.n);let c=0;for(let t=0;t<ix.length;t+=3){const v=[ix[t],ix[t+1],ix[t+2]],x=v.map(i=>uv[i*2]*R),y=v.map(i=>uv[i*2+1]*R),x0=Math.max(0,Math.floor(Math.min(...x))-14),x1=Math.min(R-1,Math.ceil(Math.max(...x))+14),y0=Math.max(0,Math.floor(Math.min(...y))-14),y1=Math.min(R-1,Math.ceil(Math.max(...y))+14);let hit=false;for(let a=y0;a<=y1&&!hit;a++)for(let b=x0;b<=x1;b++)if(m[a*R+b]<135){hit=true;break}if(hit)for(const i of v)keep[i]=1}
 for(let i=0;i<J.n;i++)if(keep[i])c++;else uv[i*2]=uv[i*2+1]=.002;console.log('points near a nail',c)}
const [remap,n]=E.reorderMesh(ix,true,true)
const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<J.n;i++)if(remap[i]!==0xffffffff)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],pos[i*3+k]);hi[k]=Math.max(hi[k],pos[i*3+k])}
const s=Math.max(...hi.map((h,k)=>h-lo[k])),N=28+4,V=new Uint8Array(n*N),d=new DataView(V.buffer)
for(let i=0;i<J.n;i++){const m=remap[i];if(m===0xffffffff)continue;const o=m*N
 for(let k=0;k<3;k++)d.setUint16(o+k*2,Math.round((pos[i*3+k]-lo[k])/s*16383),true) // 0.02 mm steps
 d.setUint16(o+6,Math.round(tuck[i]*255),true)
 for(let k=0;k<3;k++){d.setInt16(o+8+k*2,i16(cal[i*3+k])>>3<<3,true);V[o+16+k]=Math.round(nor[i*3+k]*127)&255}
 d.setUint16(o+20,Math.round(uv[i*2]*4095),true);d.setUint16(o+22,Math.round(uv[i*2+1]*4095),true)
 let w=[0,1,2,3].map(k=>Math.round(wt[i*4+k]*255));w[0]+=255-w.reduce((a,b)=>a+b);for(let k=0;k<4;k++){V[o+24+k]=w[k]?idx[i*4+k]:0;V[o+28+k]=w[k]}}
put('hv',E.encodeVertexBuffer(V,n,N),n,N);put('hi',E.encodeIndexBuffer(u8(ix),ix.length,4),ix.length,4)
// the wire hand: quads. Vertices renumbered in the order the quads use them
const b=bin(J.wire),hl=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl)));let o=4+hl;const al=x=>x+(-x&3)
const P=new Uint16Array(b,o,h.v*3);o=al(o+h.v*6);const I=new Uint8Array(b,o,h.v*4);o+=h.v*4;const W=new Uint8Array(b,o,h.v*4);o+=h.v*4;const Nn=new Int8Array(b,o,h.v*3);o=al(o+h.v*3);const Q=new Uint16Array(b,o,h.q*4)
const jm=h.joints.map(q=>J.bones.findIndex(x=>'LeftHand'+x.n===q||x.n===q||(x.n==='Hand'&&q==='LeftHand')));if(jm.some(x=>x<0))throw Error('joint names '+h.joints)
const map=new Int32Array(h.v).fill(-1);let k2=0;const q=new Uint32Array(Q.length);Q.forEach((v,i)=>{if(map[v]<0)map[v]=k2++;q[i]=map[v]})
const Wv=new Uint8Array(k2*20),dw=new DataView(Wv.buffer);for(let v=0;v<h.v;v++){const m=map[v]*20;if(m<0)continue;for(let c=0;c<3;c++){dw.setUint16(m+c*2,P[v*3+c],true);dw.setInt8(m+16+c,Nn[v*3+c])}for(let c=0;c<4;c++){Wv[m+8+c]=W[v*4+c]?jm[I[v*4+c]]:0;Wv[m+12+c]=W[v*4+c]}}
put('wv',E.encodeVertexBuffer(Wv,k2,20),k2,20);put('wi',E.encodeIndexSequence(u8(q),q.length,4),q.length,4);put('nails',new Uint8Array(fs.readFileSync(nails)),1,1)
const r=v=>+v.toFixed(6),head=Buffer.from(JSON.stringify({bones:J.bones.map(x=>[x.n,x.p,x.t.map(r),x.q.map(r)]),canon:J.canon.map(r),home:J.home.map(a=>a.map(r)),hand:{lo:lo.map(r),s},wire:{lo:h.lo,s:h.s},meta})),pad=Buffer.alloc(-(head.length)&3,32),len=Buffer.alloc(4);len.writeUInt32LE(head.length+pad.length)
fs.writeFileSync(out,Buffer.concat([len,head,pad,...parts]));console.log(out,fs.statSync(out).size,'bytes',Object.fromEntries(Object.entries(meta).map(([k,v])=>[k,v[0]])),'verts',n)
