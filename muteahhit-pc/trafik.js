/* ================= TRAFİK: arabalar sokaklarda tur atar, herkes önündekini görür ve durur ================= */
import {T, clamp, lerp, rnd, tone} from './temel.js?v=ae16064d';
import {SOK, GIRIS} from './yol.js?v=ae16064d';
/* yoldaki herkes daire olarak tutulur: [x, z, yarıçap, sahibi] */
export const ENGEL = {L: [], ayir: []};
export const daireler = (o, x, z, h, hw, on, arka) => { const n = Math.max(1, Math.round((on + arka) / (hw * 1.25))), s = Math.sin(h), c = Math.cos(h); for (let i = 0; i <= n; i++) { const d = lerp(-arka + hw * .9, on - hw * .9, i / n); ENGEL.L.push([x + s * d, z + c * d, hw * 1.02, o]); } };
/* yol boyunca ilk engele kalan boşluk. nokta(d): d metre ilerideki [x, z] */
export function bosluk(nokta, hw, menzil, ben, adim = .8, atla) { const [x0, z0] = nokta(0), M = menzil + 4; const Y = ENGEL.L.filter(e => e[3] !== ben && Math.abs(e[0] - x0) < M && Math.abs(e[1] - z0) < M && !atla?.(e)); if (!Y.length) return menzil; for (let d = 0; d <= menzil; d += adim) { const [x, z] = nokta(d); for (const e of Y) if ((x - e[0]) ** 2 + (z - e[1]) ** 2 < (hw + e[2]) ** 2) return d; } return menzil; }
export const alanBos = (x0, x1, z0, z1, ben) => !ENGEL.L.some(e => e[3] !== ben && !e[3]?.insan && !e[3]?.sanal && e[0] + e[2] > x0 && e[0] - e[2] < x1 && e[1] + e[2] > z0 && e[1] - e[2] < z1);

/* köşeleri yuvarlatılmış yol: her metrede bir nokta */
export class Hat {
  constructor(N, r = 5, kapali = false) { const P = [], n = N.length; for (let i = 0; i < n; i++) { const b = N[i], a = kapali || i ? N[(i + n - 1) % n] : null, c = kapali || i < n - 1 ? N[(i + 1) % n] : null; if (!a || !c) { P.push(b); continue; } const da = Math.hypot(b[0] - a[0], b[1] - a[1]), dc = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(b[2] ?? r, da / 2, dc / 2), p = [b[0] + (a[0] - b[0]) / da * q, b[1] + (a[1] - b[1]) / da * q], s = [b[0] + (c[0] - b[0]) / dc * q, b[1] + (c[1] - b[1]) / dc * q]; for (let k = 0; k <= 10; k++) { const u = k / 10, a1 = u * Math.PI / 2, m = [p[0] + s[0] - b[0], p[1] + s[1] - b[1]]; /* dik köşede çeyrek daire */ P.push([m[0] + (p[0] - m[0]) * Math.cos(a1) + (s[0] - m[0]) * Math.sin(a1), m[1] + (p[1] - m[1]) * Math.cos(a1) + (s[1] - m[1]) * Math.sin(a1)]); } }
    if (kapali) P.push(P[0]); const X = [], Z = []; let kal = 0; for (let i = 1; i < P.length; i++) { const [x0, z0] = P[i - 1], [x1, z1] = P[i], L = Math.hypot(x1 - x0, z1 - z0); if (L < 1e-6) continue; let d = kal; for (; d < L; d += .5) { X.push(x0 + (x1 - x0) * d / L); Z.push(z0 + (z1 - z0) * d / L); } kal = d - L; } this.x = X; this.z = Z; this.kapali = kapali; this.L = X.length * .5; this.e = X.map((_, i) => { const a = this.yon(i * .5 - 1.5), b = this.yon(i * .5 + 1.5); return Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))) / 3; }); }
  i(s) { const n = this.x.length; let i = s / .5; if (this.kapali) i = (i % n + n) % n; else i = clamp(i, 0, n - 1.001); return i; }
  at(s) { const n = this.x.length, i = this.i(s), a = i | 0, b = this.kapali ? (a + 1) % n : Math.min(n - 1, a + 1), u = i - a; return [lerp(this.x[a], this.x[b], u), lerp(this.z[a], this.z[b], u)]; }
  yon(s) { const [a, b] = this.at(s - .6), [c, d] = this.at(s + .6); return Math.atan2(c - a, d - b); }
  egri(s) { return this.e[this.i(s) | 0] ?? 0; }
  yakin(x, z) { let en = 1e9, k = 0; for (let i = 0; i < this.x.length; i++) { const d = (this.x[i] - x) ** 2 + (this.z[i] - z) ** 2; if (d < en) { en = d; k = i; } } return k * .5; }
}
/* turlar yalnız sağa döner; ana caddeye çıkarken yol verir */
const tur = (s, k) => { const z = SOK[k] * s, t = s > 0 ? [[72.5, 3], [72.5, z], [-72.5, z], [-72.5, 3]] : [[-72.5, -3], [-72.5, z], [72.5, z], [72.5, -3]]; const h = new Hat(t.map(p => [...p, 5.6]), 5.6, true); const kx = -72.5 * s; h.dur = [[h.yakin(kx, s * 13.2), () => [Math.min(kx - 36 * s, kx + 12 * s), Math.max(kx - 36 * s, kx + 12 * s), s > 0 ? 1 : -5, s > 0 ? 5 : -1], s]]; h.dur.push([h.yakin(67 * s, 3 * s), null, s, 72.5 * s]); if (k === 0) h.dur.push([h.yakin(kx + s * 7.5, z), () => [kx - 2.2, kx + 2.2, Math.min(s * 42, s * 62), Math.max(s * 42, s * 62)], 0]); return h; };
const gecis = () => { const z = SOK[0], h = new Hat([[-395, 3], [72.5, 3, 5.6], [72.5, z, 5.6], [-72.5, z, 5.6], [-72.5, -3, 7.5], [-395, -3]], 5.6); h.dur = [[h.yakin(-72.5, 13.2), () => [-108, -44, -5, 5], 1], [h.yakin(-65, z), () => [-74.7, -70.3, 42, 62], 0], [h.yakin(67, 3), null, 1, 72.5]]; return h; };
export class Trafik {
  constructor(sahne, car) { this.hat = {g0: tur(1, 0), g1: tur(1, 1), k0: tur(-1, 0), k1: tur(-1, 1), b: gecis()};
    const D = [['b', 40, 0xc23a2e, 'oto', 11], ['k1', 60, 0xf1efe8, 'hb', 9], ['g1', 330, 0x3a4350, 'oto', 10], ['k0', 250, 0x2f7d5b, 'ticari', 8.5], ['g0', 90, 0xd9a521, 'hb', 9.5], ['b', 470, 0xb9bfc6, 'ticari', 10.5], ['k1', 380, 0x2a64ad, 'oto', 9]];
    this.L = D.map(([h, s, c, k, m]) => { const g = car(c, k); sahne.add(g); const [x, z] = this.hat[h].at(s); g.position.set(x, .03, z); return {g, h: this.hat[h], s, v: 0, m, on: k === 'hb' ? 1.95 : 2.2, bek: 0, korna: 0}; }); }
  adim(dt, me, gorunur) { this.L.forEach((c, i) => {
    const h = c.h, uz = Math.hypot(c.g.position.x - me.x, c.g.position.z - me.z); c.acik = i < gorunur; if (c.g.visible !== c.acik && uz > 40) c.g.visible = c.acik; if (!c.g.visible) { c.s += c.m * dt; if (!h.kapali && c.s > h.L - 3) c.s = 1; const [x, z] = h.at(c.s); c.g.position.set(x, .03, z); c.v = 0; if (!c.acik) return; if (uz > 60 && alanBos(x - 6, x + 6, z - 6, z + 6, c)) c.g.visible = true; else return; }
    const fren = 5, gor = 3.2 + c.v * c.v / (2 * fren) + c.v * .5, d = bosluk(q => h.at(c.s + c.on + q), 1.02, gor, c, .7, e => this.ayri(c, e)); let hed = c.m; for (let k = 2; k < 16; k += 2) { const e = h.egri(c.s + k); if (e > .02) hed = Math.min(hed, Math.max(3.4, Math.sqrt(2.6 / e)) + Math.max(0, k - 4) * .5); }
    if (d < gor) hed = Math.min(hed, Math.sqrt(Math.max(0, 2 * fren * (d - 1.5)))); for (const [s, alan, yaya, yx] of h.dur) { let u = s - c.s; if (h.kapali) { u = ((u % h.L) + h.L) % h.L; if (u > h.L / 2) u -= h.L; } if (u < -.4 || u > gor + 6) continue; const A = alan?.(), bos = (!A || alanBos(...A, c)) && !(yaya && this.yayaVar(yx ?? h.at(s)[0], yaya)); if (c.gec === s) { if (u < 0) c.gec = null; continue; } if (!alan ? bos && u < 6 : u < 1.1 && c.v < 1.4 && bos && (c.bekS = (c.bekS ?? 0) + dt) > .35) { c.gec = s; c.bekS = 0; continue; } hed = Math.min(hed, Math.sqrt(Math.max(0, 2 * 3 * (u - .4)))); }
    c.v += clamp(hed - c.v, -9 * dt, 2.6 * dt); if (c.v < .05 && hed < .05) c.v = 0; const n = c.v * dt; c.s += n; if (h.kapali) c.s %= h.L; else if (c.s > h.L - 3) { c.s = 1; c.v = 6; } const [x, z] = h.at(c.s), y = h.yon(c.s); c.g.position.set(x, .03, z); const don = Math.atan2(Math.sin(h.yon(c.s + 1.6) - y), Math.cos(h.yon(c.s + 1.6) - y)); c.g.rotation.y = y; if (n || don !== c.don) { c.g.userData.roll(n, clamp(don * 1.2, -.6, .6)); c.don = don; }
    /* önünde dikilen oyuncuya bir kez kısa korna */ c.bek = d < 2.2 && c.v < .2 ? c.bek + dt : 0; if (c.bek > 3.5 && uz < 9 && time() > c.korna) { c.korna = time() + 9; tone(392, .28, .05, 'square', 392); tone(494, .28, .04, 'square', 494); }
  }); }
  /* makine geri yanaşacaksa arkasındaki araba girişin gerisinde bekler */
  ayri(c, e) { return !!e[3]?.sanal && e[3].gec(c.g.position.x, Math.sin(c.g.rotation.y) > 0 ? 1 : -1); }
  yayaVar(x, s) { return ENGEL.L.some(e => e[3]?.insan && Math.abs(e[0] - x) < ((e[3].h ?? 0) > .3 && (x - e[0]) * e[3].d > 0 ? 4.6 : 2.9) && e[1] * s > 5.6 && e[1] * s < 9.6); }
  engelYaz() { for (const c of this.L) if (c.g.visible) daireler(c, c.g.position.x, c.g.position.z, c.g.rotation.y, .92, c.on, c.on); }
}
let bas = 0; const time = () => performance.now() / 1000 - bas;
/* kaldırımdaki yaya: girişte makine oynuyorsa, yan yolda araba geliyorsa kenarda bekler */
export function yayaBekle(x, z, d) { const s = Math.sign(z); for (const g of GIRIS) { if (g.s !== s) continue; const k = d > 0 ? g.a - .5 - x : x - g.b - .5; if (k > -.1 && k < .7) return !alanBos(g.a - 1, g.b + 1, Math.min(s * 5, s * 17), Math.max(s * 5, s * 17), null) && ENGEL.L.some(e => !e[3]?.sanal && e[3]?.oynar && Math.abs(e[1]) < 19 && Math.abs(e[1]) > 3.8 && e[0] > g.a - 3 && e[0] < g.b + 3 && e[1] * s > 0); }
  for (const q of [-75, 75]) { const k = d > 0 ? q - 5.3 - x : x - q - 5.3; if (k > -.1 && k < .7) return ENGEL.L.some(e => !e[3]?.insan && !e[3]?.sanal && Math.abs(e[0] - q) < 6 && e[1] * s > 4.6 && e[1] * s < 10.4) || ENGEL.L.some(e => !e[3]?.insan && (e[3]?.v ?? 0) > .8 && Math.abs(e[0] - q) < 5.4 && e[1] * s > 1.5 && e[1] * s < 20) || ENGEL.L.some(e => !e[3]?.insan && (e[3]?.v ?? 0) > .8 && Math.abs(e[1] - 3 * s) < 2 && (q - s * 2.5 - e[0]) * s > 0 && (q - s * 2.5 - e[0]) * s < 13 && q * s > 0); } return false; }
void T; void rnd;
