/* gelen ve giden makineler: yoldan girer, geri geri yanaşır, işi bitince kapıdan çıkıp gider. Vinç kurulur ve sökülür. */
import {T, clamp, lerp} from './temel.js?v=b70f9cac';
const egri = l => { const c = new T.CatmullRomCurve3(l.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'); c.arcLengthDivisions = 260; return c; }, KAPI = [[7.7, -11], [7.7, -17.5]], v = new T.Vector3(), w = new T.Vector3();
const acik = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
class Yolcu {
  constructor(o, parcalar, {bekle = 0, son = null, bitince = null} = {}) { this.o = o; this.p = parcalar; this.i = 0; this.s = 0; this.v = 0; this.bekle = bekle; this.son = son; this.bitince = bitince; this.bitti = false; o.userData.yolda = true; this.koy(0); }
  koy(s) { const {c, geri} = this.p[this.i], u = clamp(s / c.getLength(), 0, 1); c.getPointAt(u, v); c.getTangentAt(Math.min(.999, u), w); this.o.position.set(v.x, 0, v.z); this.o.rotation.y = Math.atan2(geri ? -w.x : w.x, geri ? -w.z : w.z); }
  adim(dt) {
    if (this.bitti) return true; if ((this.bekle -= dt) > 0) return false; const q = this.p[this.i], L = q.c.getLength(), kal = L - this.s, hed = Math.min(q.hiz, .5 + kal * (q.dur ? 1.1 : 9)); this.v = lerp(this.v, hed, Math.min(1, dt * 1.6)); const d = this.v * dt; this.s += d; this.o.userData.roll?.(d * (q.geri ? -1 : 1)); this.koy(this.s);
    if (this.s >= L - .03) { if (++this.i >= this.p.length) { this.i--; this.bitir(); return true; } this.s = 0; this.v = 0; } return false;
  }
  bitir() { if (this.bitti) return; this.bitti = true; this.i = this.p.length - 1; this.koy(1e9); if (this.son !== null) this.o.rotation.y = this.son; this.o.userData.yolda = false; this.bitince?.(); }
}
/* bulunduğu yerden kapıya, oradan yola karışır */
export function gidis(o, bitince, bekle = 0, hiz = 13) { const {x, z} = o.position, ileri = Math.cos(o.rotation.y) < .3 || z < -6; void ileri; return new Yolcu(o, [{c: egri([[x, z], [lerp(x, 7.7, .55), Math.min(z - 3.5, -6.5)], ...KAPI, [10.4, -22.6], [18, -24]]), hiz: Math.min(hiz, 4.6)}, {c: egri([[18, -24], [60, -24], [170, -24]]), hiz}], {bekle, bitince}); }
/* yoldan gelir, kapıyı geçer, geri geri yerine yanaşır */
export function gelis(o, x, z, son, {bekle = 0, ileri = false, hiz = 13, bitince = null} = {}) {
  const once = {c: egri([[-92, -24], [-30, -24], ileri ? [1, -24] : [17, -24]]), hiz, dur: !ileri}, sonra = ileri ? {c: egri([[1, -24], [6.2, -21.6], [7.7, -17], [7.7, -11], [lerp(x, 7.7, .5), lerp(z, -8, .5)], [x, z]]), hiz: Math.min(hiz, 4), dur: true} : {c: egri([[17, -24], [10.2, -22.4], [7.9, -17.6], [lerp(x, 7.7, .5), -11.5], [x, Math.min(z - 2.6, -7)], [x, z]].filter((q, i, a) => !i || Math.hypot(q[0] - a[i - 1][0], q[1] - a[i - 1][1]) > .4)), geri: true, hiz: 3.6, dur: true}; return new Yolcu(o, [once, sonra], {bekle, son, bitince});
}
/* vinç kendi gövdesini yukarı iter; sökülürken aynı yoldan iner */
class Vinc { /* önce gövde yükselir, sonra tepede kol uzar; sökülürken tersi */
  constructor(o, jib, H, kur, bitince, bekle = 0) { Object.assign(this, {o, jib, H, kur, bitince, bekle, t: 0, bitti: false}); o.userData.yolda = true; this.koy(kur ? 0 : 1); }
  koy(u) { const a = clamp(u / .68, 0, 1), b = clamp((u - .68) / .32, 0, 1), e = q => q * q * (3 - 2 * q); this.o.position.y = -(this.H + 3) * (1 - e(a)); if (this.jib) { this.jib.visible = b > 0; this.jib.scale.set(Math.max(.02, e(b)), Math.max(.02, Math.min(1, b * 3)), Math.max(.02, Math.min(1, b * 3))); } }
  adim(dt) { if (this.bitti) return true; if ((this.bekle -= dt) > 0) return false; this.t += dt / 8; this.koy(this.kur ? this.t : 1 - this.t); if (this.t >= 1) { this.bitir(); return true; } return false; }
  bitir() { if (this.bitti) return; this.bitti = true; this.koy(this.kur ? 1 : 0); this.o.userData.yolda = false; this.bitince?.(); }
}
export const kurulum = (o, jib, H, bitince, bekle = 0) => new Vinc(o, jib, H, true, bitince, bekle), sokum = (o, jib, H, bitince) => new Vinc(o, jib, H, false, bitince);
void acik;
