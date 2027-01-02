/* ================= SOKAK IŞIKLARI: tabelanın, lambanın çevresindeki parıltı ve ıslak yola düşen uzun yansıması =================
   Yansıma aynadaki görüntü değil, hesaptır: bakış yerden sekip ışığın dikey çubuğuna değiyor mu diye bakılır. Bu yüzden en hızlı görüntüde de çalışır. */
import {T, clamp} from './temel.js?v=16f9f299';
export const LU = {n: 12, a: {value: Array.from({length: 12}, () => new T.Vector4(0, 0, 0, 0))}, b: {value: Array.from({length: 12}, () => new T.Vector4(0, 0, 0, 1))}, g: {value: 0}, nem: {value: 0}};
const KAY = new Map(); let yeni = true, hep = [], yakin = [], yt = 0, sx = 1e9, sz = 0, H = null;
/* k: kaynağın adı, L: [x, z, alt, üst, yarı en, renk, parıltı, yansıma] */
const rk = new T.Color(); export const isikKoy = (k, L) => { KAY.set(k, L.map(([x, z, y0, y1, w, c, p = 1, y = 1]) => { rk.set(c); return {x, z, y0, y1, w, r: rk.r, g: rk.g, b: rk.b, p, y}; })); yeni = true; };
export const isikSil = k => { if (KAY.delete(k)) yeni = true; };
const HM = new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: {uG: LU.g}, vertexShader: `attribute vec3 yr,rn;attribute vec3 bo;varying vec2 vP,vH;varying vec3 vC;varying float vR;uniform float uG;
void main(){vec4 v=viewMatrix*vec4(yr,1.);float d=-v.z;vH=bo.xy;vR=bo.z;vP=position.xy*(bo.xy+bo.z);vC=rn*uG*smoothstep(1.2,7.,d)*(1.-smoothstep(150.,240.,d));v.xy+=vP;v.z-=.3;gl_Position=dot(vC,vec3(1.))<.002?vec4(2.,2.,2.,1.):projectionMatrix*v;}`, fragmentShader: `varying vec2 vP,vH;varying vec3 vC;varying float vR;
void main(){float d=length(max(abs(vP)-vH,0.))/vR,a=pow(max(0.,1.-d),2.6);gl_FragColor=vec4(vC*a,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}); HM.toneMapped = false; HM.userData.canli = 1;
function kur(sahne) { yeni = false; hep = [...KAY.values()].flat(); if (H) { sahne.remove(H); H.geometry.dispose(); H = null; } const L = hep.filter(e => e.p > 0); if (!L.length) return; const q = new T.PlaneGeometry(2, 2), g = new T.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); const Y = [], R = [], B = []; for (const e of L) { Y.push(e.x, (e.y0 + e.y1) / 2, e.z); const k = .34 * e.p; R.push(e.r * k, e.g * k, e.b * k); const hy = (e.y1 - e.y0) / 2; B.push(Math.min(e.w, .5) * .8, hy * .9, clamp(hy * .9 + e.w * .5, .7, 2.4)); } g.setAttribute('yr', new T.InstancedBufferAttribute(new Float32Array(Y), 3)); g.setAttribute('rn', new T.InstancedBufferAttribute(new Float32Array(R), 3)); g.setAttribute('bo', new T.InstancedBufferAttribute(new Float32Array(B), 3)); g.instanceCount = L.length; H = new T.Mesh(g, HM); H.frustumCulled = false; H.renderOrder = 13; H.userData.canli = 1; sahne.add(H); }
/* gece: 0-1, nem: yolun ıslaklığı, ayna: gerçek ayna çiziliyorsa hesap kapanır */
export function isikAdim(sahne, cam, gece, nem, dt) {
  if (yeni) { kur(sahne); yt = 0; } LU.g.value = gece; LU.nem.value = nem; if (H) H.visible = gece > .03; if (gece < .03 || nem < .01) { LU.g.value = gece < .03 ? 0 : gece; return; }
  const {x, z} = cam.position, e = cam.matrixWorld.elements, bx = -e[8], bz = -e[10], u = Math.hypot(bx, bz) || 1; if ((yt -= dt) <= 0 || Math.hypot(x - sx, z - sz) > 12) { yt = .8; sx = x; sz = z; yakin = hep.filter(q => q.y > 0 && Math.hypot(q.x - x, q.z - z) < 125); }
  for (const q of yakin) { const dx = q.x - x, dz = q.z - z, d = Math.hypot(dx, dz); q.on = (dx * bx + dz * bz) / u > -4; q.d = d / (.35 + q.y * (q.r + q.g + q.b) * .4) + (q.on ? 0 : 400); }
  yakin.sort((a, b) => a.d - b.d); const s = yakin[LU.n]?.d ?? 1e9; for (let i = 0; i < LU.n; i++) { const q = yakin[i], A = LU.a.value[i], B = LU.b.value[i]; if (!q || !q.on) { B.set(0, 0, 0, 1); continue; } /* listenin ucundaki sönerek girer ve çıkar, birden belirmez */ const k = q.y * clamp((s - q.d) / 14, 0, 1) * clamp((125 - Math.hypot(q.x - x, q.z - z)) / 30, 0, 1); A.set(q.x, q.z, q.y0, q.y1); B.set(q.r * k, q.g * k, q.b * k, q.w); }
}
export const YANSI = `
 if (uLg > .01 && uNem > .01 && vUst > .6) { vec3 vv = vDun - cameraPosition; float dd = length(vv.xz), yk2 = cameraPosition.y - vDun.y; vec2 uu = vv.xz / max(dd, .01); float pr = mix(.3, 1., cukur) * uNem; vec3 yy = vec3(0.); float dlg = (gu(dp * vec2(2.3) + uZa * .5) - .5) + (g3 - .5) * .7;
 for (int i = 0; i < 12; i++) { vec4 A = uLA[i], B = uLB[i]; vec2 L = A.xy - cameraPosition.xz; float D = dot(L, uu), u2 = D - dd; if (u2 < .05) continue; float la = L.x * uu.y - L.y * uu.x + dlg * (.1 + u2 * .045), h = u2 * yk2 / max(dd, .01), bl = .22 + u2 * mix(.11, .04, cukur), w = B.w + .05 + u2 * .016; yy += B.rgb * smoothstep(A.z - bl, A.z + bl * .4, h) * (1. - smoothstep(A.w - bl * .4, A.w + bl * 2.2, h)) * exp(-la * la / (w * w)); }
 float F2 = .09 + .91 * pow(1. - clamp(yk2 / length(vv), 0., 1.), 3.); outgoingLight += yy * F2 * pr * uLg * ISPAY; }
`;
