/* ================= DURAN ARAÇLAR VE KAPILAR: hepsi birkaç çizimde, istenen gruba eklenip çıkarılır ================= */
import {T, M, clamp, lerp, mesh, colorMat, birlestir, addFixed, tazele, noiseHit, tone, GOZ} from './temel.js?v=5ddc81d5';
import {modelKoy} from './model.js?v=5ddc81d5'; import {yansit} from './yansima.js?v=5ddc81d5';
const m1 = new T.Matrix4(), m2 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3(), YOK = new T.Matrix4().makeScale(0, 0, 0), kol = new T.Color(), P = Math.PI;
/* aynı modelin çok kopyası: her parça tek çizim */
class Kopya {
  constructor(ana, model, max, boyali) { this.n = max; this.bos = Array.from({length: max}, (_, i) => max - 1 - i); this.par = []; this.ust = 0; model.updateMatrixWorld(true); model.traverse(o => { if (!o.isMesh) return; const L = []; if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m1); L.push(new T.Matrix4().multiplyMatrices(o.matrixWorld, m1)); } else L.push(o.matrixWorld.clone()); let mt = o.material; const bo = boyali && mt.isMeshPhysicalMaterial; if (bo) { mt = yansit(mt.clone(), 1); mt.color.setHex(0xffffff); } const I = new T.InstancedMesh(o.geometry, mt, max * L.length); I.count = 0; I.castShadow = !mt.transparent; I.receiveShadow = true; I.frustumCulled = false; I.userData.canli = 1; for (let i = 0; i < I.count; i++) I.setMatrixAt(i, YOK); ana.add(I); this.par.push({I, L, bo}); }); }
  al() { const i = this.bos.pop() ?? -1; if (i >= this.ust) { this.ust = i + 1; for (const {I, L} of this.par) { I.count = this.ust * L.length; } } return i; }
  koy(i, M4, renk) { if (i < 0) return; for (const {I, L, bo} of this.par) { L.forEach((l, k) => I.setMatrixAt(i * L.length + k, m2.multiplyMatrices(M4, l))); I.instanceMatrix.needsUpdate = true; if (bo) { L.forEach((_, k) => I.setColorAt(i * L.length + k, kol.setHex(renk ?? 0xffffff))); I.instanceColor.needsUpdate = true; } } }
  sil(i) { if (i < 0) return; for (const {I, L} of this.par) { L.forEach((_, k) => I.setMatrixAt(i * L.length + k, YOK)); I.instanceMatrix.needsUpdate = true; } this.bos.push(i); }
}
const RENK = [0xf1efe8, 0x9aa0a6, 0x2b3038, 0xc23a2e, 0x2a64ad, 0xe9e4d6, 0x4b5a4e, 0x7a1f2b, 0xb9bfc6, 0x1d3a5a];
export class Park {
  constructor(sahne, car, sade) { this.g = new T.Group(); sahne.add(this.g); const tur = ['oto', 'hb', 'ticari', 'suv']; this.yakin = tur.map(k => new Kopya(this.g, car(0xffffff, k, true), 14, true)); this.uzak = tur.map(k => new Kopya(this.g, sade(k), 130, true)); this.yakinG = [...this.yakin, ...this.uzak].flatMap(k => k.par.map(p => p.I)); this.gr = new Map(); this.t = 0; }
  /* L: [x, z, yön, tohum]; list: çarpışma listesi */
  ekle(ad, L, list) { this.sil(ad); const o = []; o.list = list; /* çarpışma yalnız çizilen aracındır: kut, adim'da listeye girer */ for (const [x, z, r, t = x * 7.3 + z] of L) { const a = Math.abs(Math.sin(t * 12.9898) * 43758.5), c = Math.abs(Math.cos(r)), n = Math.abs(Math.sin(r)), w = .92 * c + 2.15 * n, d = .92 * n + 2.15 * c; o.push({x, z, tur: [0, 1, 3, 1, 0, 2, 1, 3, 0, 2][Math.floor(a) % 10], renk: RENK[Math.floor(a * 7) % RENK.length], kut: [], M: m1.compose(p.set(x, .035, z), q.setFromAxisAngle(s.set(0, 1, 0), r), s.set(1, 1, 1)).clone(), k: null, i: -1}); if (Math.min(c, n) < .03) o.at(-1).kut.push({x0: x - w, x1: x + w, y0: 0, y1: 1.45, z0: z - d, z1: z + d}); else for (let i = -2; i < 3; i++) { const X = x + Math.sin(r) * i * .71, Z = z + Math.cos(r) * i * .71, k = .44 * c * n, hx = .9 * c + .43 * n - k, hz = .9 * n + .43 * c - k; o.at(-1).kut.push({x0: X - hx, x1: X + hx, y0: 0, y1: 1.45, z0: Z - hz, z1: Z + hz}); } } this.gr.set(ad, o); this.t = 0; }
  sil(ad) { const G = this.gr.get(ad); for (const a of G ?? []) { a.k?.sil(a.i); if (a.kat) for (const q of a.kut) { const n = G.list.indexOf(q); if (n >= 0) G.list.splice(n, 1); } } this.gr.delete(ad); }
  /* yakındaki ayrıntılı, uzaktaki sade modele geçer; çok uzaktaki çizilmez */
  adim(dt) { if ((this.t -= dt) > 0) return; this.t = .4; for (const L of this.gr.values()) for (const a of L) { const d = Math.hypot(a.x - GOZ.x, a.z - GOZ.z), u = this.uzak[a.tur]; let k = d < (a.k === this.yakin[a.tur] ? 34 : 30) ? this.yakin[a.tur] : d < 210 ? u : null; if (k === a.k) continue; let i = k ? k.al() : -1; if (k && i < 0) { if (a.k || k === u) continue; k = u; i = k.al(); if (i < 0) continue; } a.k?.sil(a.i); a.k = k; a.i = i; if (k) k.koy(i, a.M, a.renk); if (!!k !== !!a.kat) { a.kat = !!k; if (k) L.list.push(...a.kut); else for (const q of a.kut) { const n = L.list.indexOf(q); if (n >= 0) L.list.splice(n, 1); } } } }
}
/* --- kapılar: kasası, kanadı, kolu olan gerçek kapı; biri yaklaşınca ondan uzağa doğru açılır, arkasından kapanır --- */
const kutu = (g, m, w, h, d, x, y, z) => { const o = mesh(g, new T.BoxGeometry(w, h, d), m, x, y, z); return o; };
const kulp = (g, x, y, m, uzun) => { for (const z of [-1, 1]) { if (uzun) { mesh(g, new T.CylinderGeometry(.014, .014, .9, 10), m, x, y, z * .075); for (const k of [-.38, .38]) mesh(g, new T.CylinderGeometry(.01, .01, .055, 8).rotateX(P / 2), m, x, y + k, z * .048); } else { mesh(g, new T.CylinderGeometry(.026, .026, .012, 18).rotateX(P / 2), m, x, y, z * .028); mesh(g, new T.CylinderGeometry(.009, .009, .05, 8).rotateX(P / 2), m, x, y, z * .05); mesh(g, new T.BoxGeometry(.13, .018, .014), m, x - .055, y, z * .072); } } };
/* kanat menteşesi x=0'da. yakındaki kapı Blender modeli, uzaktaki iki kutu */
const kapiM = (ad, w, h, d, a, b, kd, ke) => { const r = {ahsap1: colorMat(a, {roughness: .5}), ahsap2: colorMat(b, {roughness: .55})}; return {w, h, kanat: g => modelKoy(g, 'kapi_' + ad, r), kasa: g => modelKoy(g, 'kasa_' + ad, r), sKanat: g => kutu(g, r.ahsap1, w, h, d, w / 2, h / 2, 0), sKasa: g => { for (const x of [-ke / 2, w + ke / 2]) kutu(g, r.ahsap2, ke, h + ke, kd, x, (h + ke) / 2, 0); kutu(g, r.ahsap2, w, ke, kd, w / 2, h + ke / 2, 0); }}; };
const TUR = {
  ev: kapiM('ev', 1.06, 2.2, .05, 0x6b3f24, 0x54301b, .27, .09), daire: kapiM('daire', .92, 2.1, .06, 0x8a5a35, 0x5e3b22, .18, .065), oda: kapiM('oda', .92, 2.1, .045, 0xf1eee6, 0xe6e2d8, .18, .065),
  cam: {w: .7, h: 2.3, kanat(g) { const m = colorMat(0x2a3038, {roughness: .4, metalness: .5}); for (const x of [.035, .665]) kutu(g, m, .07, 2.3, .05, x, 1.15, 0); for (const [y, h] of [[.06, .12], [1.05, .06], [2.265, .07]]) kutu(g, m, .57, h, .05, .35, y, 0); const c = kutu(g, M.glass, .57, 2.12, .016, .35, 1.18, 0); c.castShadow = false; kulp(g, .6, 1.12, colorMat(0xc7ccd2, {metalness: .9, roughness: .2}), 1); }, kasa: null}
};
export class Kapilar {
  constructor(sahne) { this.g = new T.Group(); sahne.add(this.g); this.t = {}; const yap = (f, n, ...a) => { if (!f) return null; const g = new T.Group(); f(g, ...a); birlestir(g); return new Kopya(this.g, g, n); }; for (const [k, t] of Object.entries(TUR)) this.t[k] = {t, yakin: {kanat: yap(t.kanat, t.sKanat ? 44 : 60), kasa: yap(t.kasa, 44)}, uzak: t.sKanat ? {kanat: yap(t.sKanat, 420), kasa: yap(t.sKasa, 420)} : null}; this.L = []; this.gr = new Map(); this.sn = 0; }
  /* x, z: açıklığın ortası, r: duvarın yönü (0: duvar x boyunca), w-h: açıklık. çift kanat için cift */
  ekle(ad, tur, x, y, z, r, w, h, {cift = tur === 'cam', gor = true} = {}) {
    const K = this.t[tur], n = cift ? 2 : 1, kw = w / n; for (let i = 0; i < n; i++) { const ay = i ? -1 : 1, d = {ad, K, x, y, z, r, ay, hx: x - Math.cos(r) * w / 2 * ay, hz: z + Math.sin(r) * w / 2 * ay, ox: kw / K.t.w, oy: h / K.t.h, a: 0, hed: 0, i: -1, j: -1, kasali: !i, S: null, gor}; this.sec(d, K.uzak ?? K.yakin); this.L.push(d); (this.gr.get(ad) ?? this.gr.set(ad, []).get(ad)).push(d); } this.sn = 0;
  }
  /* kapıyı ayrıntılı ya da sade takıma geçirir */
  sec(d, S) { if (d.S === S) return; const i = S.kanat.al(); if (i < 0 && d.S) return; this.birak(d); d.S = S; d.i = i; d.j = S.kasa && d.kasali ? S.kasa.al() : -1; this.yaz(d); if (d.j >= 0) this.kasaYaz(d); }
  birak(d) { if (!d.S) return; d.S.kanat.sil(d.i); if (d.j >= 0) d.S.kasa.sil(d.j); d.S = null; }
  yaz(d) { if (!d.gor) return d.S.kanat.koy(d.i, YOK); m1.compose(p.set(d.hx, d.y, d.hz), q.setFromEuler(e.set(0, d.r + (d.ay < 0 ? P : 0) + d.a, 0)), s.set(d.ox, d.oy, 1)); d.S.kanat.koy(d.i, m1.clone()); }
  kasaYaz(d) { d.S.kasa.koy(d.j, d.gor ? m1.compose(p.set(d.hx, d.y, d.hz), q.setFromEuler(e.set(0, d.r, 0)), s.set(d.ox, d.oy, 1)).clone() : YOK); }
  kilitle(ad, v) { for (const d of this.gr.get(ad) ?? []) d.kilit = v; }
  goster(ad, v) { for (const d of this.gr.get(ad) ?? []) if (d.gor !== v) { d.gor = v; this.yaz(d); if (d.j >= 0) this.kasaYaz(d); } }
  sil(ad) { const G = this.gr.get(ad); if (!G) return; for (const d of G) this.birak(d); this.gr.delete(ad); this.L = this.L.filter(d => d.ad !== ad); }
  adim(dt, K) { // K: [x, y, z] kişiler
    if ((this.sn -= dt) <= 0) { this.sn = .25; for (const d of this.L) if (d.K.uzak) { const u = Math.hypot(d.x - GOZ.x, d.y + 1 - GOZ.y, d.z - GOZ.z); if (d.S === d.K.uzak ? u < 11 : u > 13) this.sec(d, d.S === d.K.uzak ? d.K.yakin : d.K.uzak); } }
    for (const d of this.L) { if (d.kilit) { if (d.a) { d.a = d.hed = 0; this.yaz(d); } continue; } if (!d.gor || Math.abs(d.x - GOZ.x) + Math.abs(d.z - GOZ.z) > 60) continue; let en = 9, k = null; for (const o of K) { if (Math.abs(o[1] - d.y) > 1.3) continue; const u = Math.hypot(o[0] - d.x, o[2] - d.z); if (u < en) { en = u; k = o; } }
      if (en < 1.7 && !d.hed) { const on = (k[0] - d.x) * Math.sin(d.r) + (k[2] - d.z) * Math.cos(d.r) > 0 ? 1 : -1; d.hed = 1.75 * on * d.ay; if (en < 3 && k === K[0]) { noiseHit(1900, .05, .14); tone(210, .16, .018, 'sawtooth', 160, .06); } } else if (en > 2.5 && d.hed) { d.hed = 0; d.kap = 1; }
      if (d.a !== d.hed) { const f = d.hed - d.a, v = Math.sign(f) * Math.min(Math.abs(f), Math.max(.12, Math.abs(f) * (d.hed ? 5 : 3)) * dt); d.a = Math.abs(f) < .004 ? d.hed : d.a + v; if (d.kap && !d.hed && Math.abs(d.a) < .03) { d.kap = 0; if (Math.hypot(GOZ.x - d.x, GOZ.z - d.z) < 9) noiseHit(320, .09, .16, 'lowpass'); } this.yaz(d); } }
  }
}
void clamp; void lerp; void addFixed; void tazele;
