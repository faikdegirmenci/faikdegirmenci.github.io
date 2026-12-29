/* ================= TEMEL: malzemeler, kutu toplayıcı, çarpışma, ses, insanlar ================= */
import * as T from './three.module.min.js';
export {T};
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
export const seeded = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

/* --- dokular: hepsi burada çizilir, metreye göre döşenir --- */
const cv = (n, f, m = n) => { const c = document.createElement('canvas'); c.width = n; c.height = m; f(c.getContext('2d'), n, m); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const noise = (g, n, k, a, lo = 0, hi = 255, s = 2) => { for (let i = 0; i < k; i++) { const v = rnd(lo, hi) | 0; g.fillStyle = `rgba(${v},${v},${v},${a})`; g.fillRect(Math.random() * n, Math.random() * n, rnd(1, s), rnd(1, s)); } };
const fill = (g, n, c) => { g.fillStyle = c; g.fillRect(0, 0, n, n); };
const TX = {
  grass: [6, cv(512, (g, n) => { fill(g, n, '#7fa24f'); for (let i = 0; i < 9000; i++) { g.strokeStyle = `hsla(${rnd(76, 98)},${rnd(34, 48)}%,${rnd(34, 50)}%,.5)`; const x = Math.random() * n, y = Math.random() * n; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-3, 3), y - rnd(3, 8)); g.stroke(); } })],
  dirt: [5, cv(512, (g, n) => { fill(g, n, '#a9835a'); noise(g, n, 9000, .1, 0, 255, 4); for (let i = 0; i < 240; i++) { g.fillStyle = pick(['#8d6b47', '#c09c70', '#77593a']); g.beginPath(); g.arc(Math.random() * n, Math.random() * n, rnd(1, 4), 0, 7); g.fill(); } })],
  asphalt: [6, cv(512, (g, n) => { fill(g, n, '#565b63'); noise(g, n, 16000, .12, 0, 255, 2.5); })],
  paving: [2.4, cv(256, (g, n) => { fill(g, n, '#b9b6ad'); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `hsl(40,6%,${rnd(68, 76)}%)`; g.fillRect(x * 64 + (y % 2) * 32 + 1.5, y * 32 + 1.5, 61, 29); if (y % 2 && x === 3) g.fillRect(-32 + 1.5, y * 32 + 1.5, 61, 29); } noise(g, n, 2500, .06); })],
  concrete: [4, cv(512, (g, n) => { fill(g, n, '#b7b6b0'); noise(g, n, 12000, .06, 0, 255, 3); g.strokeStyle = '#00000014'; for (let i = 0; i <= n; i += 128) { g.beginPath(); g.moveTo(0, i); g.lineTo(n, i); g.stroke(); } })],
  brick: [1.2, cv(256, (g, n) => { fill(g, n, '#cfc4b4'); for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) { const X = x * 64 + (y % 2) * 32, w = [X, X - n]; g.fillStyle = `hsl(${rnd(14, 20)},${rnd(48, 58)}%,${rnd(48, 57)}%)`; for (const q of w) { g.fillRect(q + 2, y * 42.7 + 2, 60, 38); } g.fillStyle = '#00000022'; for (const q of w) for (let i = 0; i < 4; i++) g.fillRect(q + 8 + i * 14, y * 42.7 + 8, 7, 26); } })],
  plaster: [3, cv(256, (g, n) => { fill(g, n, '#f6f5f2'); noise(g, n, 4000, .035, 0, 255, 3); })],
  wood: [1.6, cv(256, (g, n) => { for (let y = 0; y < 8; y++) { g.fillStyle = `hsl(30,${rnd(38, 46)}%,${rnd(46, 55)}%)`; g.fillRect(0, y * 32, n, 31); g.strokeStyle = '#5a371822'; for (let i = 0; i < 6; i++) { g.beginPath(); const q = y * 32 + rnd(2, 30); g.moveTo(0, q); g.bezierCurveTo(80, q + rnd(-3, 3), 160, q + rnd(-3, 3), n, q); g.stroke(); } } })],
  roof: [2, cv(256, (g, n) => { fill(g, n, '#a34a2c'); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(14,${rnd(52, 62)}%,${rnd(40, 50)}%)`; g.beginPath(); g.roundRect(x * 32 + (y % 2) * 16 - 8, y * 32 + 2, 30, 34, 8); g.fill(); } })],
};
/* kutular büyüyüp küçülse de doku metreye göre aynı kalır */
const worldUV = (m, size) => { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
#ifdef USE_MAP
{ mat4 wm = modelMatrix;
#ifdef USE_INSTANCING
 wm = modelMatrix * instanceMatrix;
#endif
 vec3 wp = (wm * vec4(position, 1.)).xyz, wn = abs(normalize(mat3(wm) * normal)); vMapUv = (wn.y > .6 ? wp.xz : wn.x > .6 ? vec2(wp.z, wp.y) : wp.xy) / ${size.toFixed(2)};
#ifdef USE_EMISSIVEMAP
 vEmissiveMapUv = vMapUv;
#endif
}
#endif`); }; m.customProgramCacheKey = () => 'wuv' + size; return m; };
const std = (color, o = {}) => new T.MeshStandardMaterial({color, roughness: .85, ...o}), tx = (k, color = 0xffffff, o = {}) => worldUV(std(color, {map: TX[k][1], ...o}), TX[k][0]);
export const M = {
  grass: tx('grass'), dirt: tx('dirt'), asphalt: tx('asphalt', 0xffffff, {roughness: .95}), paving: tx('paving'), concrete: tx('concrete'), brick: tx('brick'), plaster: tx('plaster'), cream: tx('plaster', 0xf3e3c4), sage: tx('plaster', 0xb9cbb0), clay: tx('plaster', 0xd98f63), sky: tx('plaster', 0x9cc0d6), wood: tx('wood'), darkwood: tx('wood', 0x8a6a52), roof: tx('roof'),
  white: std(0xf7f7f4), line: std(0xf2f2ee, {roughness: .7}), dark: std(0x262c36, {roughness: .6}), steel: std(0x8d97a3, {metalness: .6, roughness: .4}), rebar: std(0x8a4b2f, {roughness: .7}), glass: std(0x9fc7dd, {roughness: .08, metalness: .3, transparent: true, opacity: .42}), yellow: std(0xf4b01c, {roughness: .5}), orange: std(0xf0641e, {roughness: .55}), blue: std(0x2a64ad, {roughness: .6}), red: std(0xc23a2e, {roughness: .55}), green: std(0x2f8f5b), navy: std(0x17233c, {roughness: .5}), rubber: std(0x1b1d21, {roughness: .95}), leaf: std(0x5b9446), leaf2: std(0x76a94e), leaf3: std(0x3f7a44), trunk: std(0x7a5638), wet: std(0x84878a, {roughness: .3}), lamp: std(0xfff1cf, {emissive: 0xffdf9e, emissiveIntensity: 0}), screen: std(0x10182a, {emissive: 0x4d8dff, emissiveIntensity: .7}), fabric: std(0x3f5f8f, {roughness: 1}), water: std(0x3f86a8, {roughness: .12, metalness: .2}), sand: tx('dirt', 0xffe9bd),
};
const paints = new Map(); export const paintMat = c => { if (!paints.has(c)) paints.set(c, tx('plaster', c)); return paints.get(c); };
export const colorMat = (c, o) => std(c, o);

/* --- yazılı tabela --- */
export function sign(lines, {w = 512, h = 256, bg = '#f4b01c', fg = '#17233c', r = 0} = {}) {
  const t = cv(w, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); if (r) { g.strokeStyle = fg; g.lineWidth = r; g.strokeRect(r, r, W - 2 * r, H - 2 * r); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const total = lines.reduce((s, l) => s + l[1], 0); let y = (H - total) / 2; for (const [text, size] of lines) { let z = size * .8; do { g.font = `800 ${z}px "Plus Jakarta Sans", sans-serif`; z -= 2; } while (g.measureText(text).width > W * .9 && z > 10); g.fillText(text, W / 2, y + size / 2); y += size; } }, h);
  t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return new T.MeshStandardMaterial({map: t, roughness: .6});
}
export function board(w, h, mat) { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.castShadow = true; return m; }

/* --- kutu toplayıcı: aynı malzemeden bütün kutular tek çizimde --- */
const cube = new T.BoxGeometry(1, 1, 1), mx = new T.Matrix4(), q0 = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v0 = new T.Vector3(), v1 = new T.Vector3();
export function boxes(solids = null, toWorld = (x, z) => [x, z]) {
  const sets = new Map();
  return {
    solid(w, h, d, x, y, z) { const [X, Z] = toWorld(x, z); solids?.push({x0: X - w / 2, x1: X + w / 2, y0: y, y1: y + h, z0: Z - d / 2, z1: Z + d / 2}); },
    box(m, w, h, d, x, y, z, hard = true, ry = 0, rz = 0) { // y: kutunun altı
      if (w <= 0 || h <= 0 || d <= 0) return; if (!sets.has(m)) sets.set(m, []); q0.setFromEuler(new T.Euler(0, ry, rz)); sets.get(m).push(new T.Matrix4().compose(v0.set(x, y + h / 2, z), q0, v1.set(w, h, d))); if (hard) this.solid(w, h, d, x, y, z);
    },
    done(parent) { for (const [m, list] of sets) { const o = new T.InstancedMesh(cube, m, list.length); list.forEach((q, i) => o.setMatrixAt(i, q)); o.castShadow = m !== M.glass; o.receiveShadow = true; parent.add(o); } sets.clear(); },
  };
}
export const drop = g => { for (const c of [...g.children]) { g.remove(c); c.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); } };
export const mesh = (g, geo, mat, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
export const cube1 = cube; export const bx = (g, m, w, h, d, x, y, z) => { const o = mesh(g, cube, m, x, y, z); o.scale.set(w, h, d); return o; };
export const wheelGeo = new T.CylinderGeometry(1, 1, 1, 20).rotateX(Math.PI / 2);
export const wheel = (g, x, y, z, r, w) => { const h = new T.Group(); h.position.set(x, y, z); const a = mesh(h, wheelGeo, M.rubber); a.scale.set(r, r, w); const b = mesh(h, wheelGeo, M.steel); b.scale.set(r * .55, r * .55, w + .03); g.add(h); return h; };
/* pah kırılmış kutu: araçlar ve insanlar için */
const rcache = new Map(); export function rbox(w, h, d, r = .08) { const k = [w, h, d, r].join(); if (rcache.has(k)) return rcache.get(k); const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2); const b = Math.min(r, d / 3), g = new T.ExtrudeGeometry(s, {depth: d - 2 * b, bevelEnabled: true, bevelSize: b * .6, bevelThickness: b, bevelSegments: 3, curveSegments: 5}); g.translate(0, 0, -(d - 2 * b) / 2); rcache.set(k, g); return g; }

/* --- insanlar --- */
const SKIN = [0xe3b08c, 0xd39a72, 0xb97d56, 0xefc4a4], headG = new T.SphereGeometry(.15, 18, 14), armG = new T.CapsuleGeometry(.055, .46, 4, 10), legG = new T.CapsuleGeometry(.08, .62, 4, 10), hatG = new T.SphereGeometry(.18, 18, 10, 0, 7, 0, 1.65), brimG = new T.CylinderGeometry(.21, .21, .025, 20);
export function person({shirt = 0x3c6ea8, pants = 0x2c3444, helmet = 0, vest = 0, skin = pick(SKIN), hair = 0x2a2018, belly = 0, tache = false} = {}) {
  const g = new T.Group(), sk = std(skin), sh = std(shirt), pa = std(pants), limb = (geo, m, x, y, len) => { const p = new T.Group(); p.position.set(x, y, 0); const o = mesh(p, geo, m, 0, -len / 2, 0); g.add(p); return p; };
  const L = [limb(legG, pa, -.11, .86, .76), limb(legG, pa, .11, .86, .76)]; for (const l of L) mesh(l, rbox(.13, .09, .27, .035), M.rubber, 0, -.8, .05);
  const body = new T.Group(); g.add(body); const torso = (m, r, len, y) => { const o = mesh(body, new T.CapsuleGeometry(r, len, 6, 18), m, 0, y, belly * .35); o.scale.set(1.12, 1, .78 + belly * 2.4); }; torso(sh, .185, .3, 1.16); if (vest) { torso(std(vest), .195, .22, 1.19); for (const y of [1.12, 1.24]) { const b = mesh(body, new T.CylinderGeometry(.2, .2, .035, 20), M.white, 0, y, belly * .35); b.scale.set(1.12, 1, .78 + belly * 2.4); } } mesh(body, new T.CylinderGeometry(.19, .185, .06, 18), M.dark, 0, .93, 0).scale.set(1, 1, .8); mesh(g, new T.CylinderGeometry(.06, .07, .12, 12), sk, 0, 1.47, 0);
  const A = [limb(armG, sh, -.245, 1.38, .52), limb(armG, sh, .245, 1.38, .52)]; for (const a of A) mesh(a, new T.SphereGeometry(.062, 10, 8), sk, 0, -.56, 0);
  const head = new T.Group(); head.position.y = 1.62; g.add(head); mesh(head, headG, sk).scale.set(1, 1.14, 1.02); mesh(head, new T.SphereGeometry(.025, 8, 6), sk, 0, -.01, .155); for (const x of [-.055, .055]) mesh(head, new T.SphereGeometry(.017, 8, 6), M.dark, x, .03, .138); if (tache) mesh(head, rbox(.11, .028, .03, .012), std(hair), 0, -.055, .15);
  if (helmet) { mesh(head, hatG, std(helmet, {roughness: .35}), 0, .04, 0); mesh(head, brimG, std(helmet, {roughness: .35}), 0, .04, .03); } else { const h = mesh(head, new T.SphereGeometry(.163, 18, 12, 0, 7, 0, 1.5), std(hair), 0, .03, -.015); h.rotation.x = -.25; }
  let t = Math.random() * 9;
  g.userData.anim = (dt, speed, work = 0) => { t += dt * (speed ? 4 + speed * 2.2 : work ? 7 : 1.5); const s = speed ? Math.sin(t) * .6 : 0; L[0].rotation.x = s; L[1].rotation.x = -s; A[0].rotation.x = work ? -.95 + Math.sin(t) * .35 : -s * .8; A[1].rotation.x = work ? -.85 + Math.sin(t + .6) * .35 : s * .8; A[0].rotation.z = -.08; A[1].rotation.z = .08; body.scale.y = 1 + (speed ? 0 : Math.sin(t) * .008); head.rotation.y = speed ? 0 : Math.sin(t * .35) * .25; };
  g.userData.anim(0, 0); return g;
}

/* --- çarpışma --- */
export const SOLID = {fixed: [], sets: []}; const base = new Map(), CELL = 10;
export function addFixed(list, cells = base) { for (const b of list) for (let x = Math.floor(b.x0 / CELL); x <= Math.floor(b.x1 / CELL); x++) for (let z = Math.floor(b.z0 / CELL); z <= Math.floor(b.z1 / CELL); z++) { const k = x + ',' + z; (cells.get(k) ?? cells.set(k, []).get(k)).push(b); } }
const skin = new Map(); export function setSkin(list) { skin.clear(); addFixed(list, skin); }
const NONE = []; export function near(x, z, f) { for (let i = -1; i < 2; i += 2) for (let j = -1; j < 2; j += 2) { const k = Math.floor((x + i * .5) / CELL) + ',' + Math.floor((z + j * .5) / CELL); for (const b of base.get(k) ?? NONE) if (f(b)) return true; for (const b of skin.get(k) ?? NONE) if (f(b)) return true; } for (const s of SOLID.sets) if (x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1) for (const b of s.list) if (f(b)) return true; return false; }
export const blocked = (x, z, y0, y1, r) => near(x, z, b => x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1 && y1 > b.y0 && y0 < b.y1);
export function floorAt(x, z, top, r, base) { let y = base; near(x, z, b => { if (x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1 && b.y1 <= top && b.y1 > y) y = b.y1; }); return y; }

/* --- ses: hepsi tarayıcıda üretilir --- */
let ac = null, out = null, nb = null; const loops = {};
export const SND = {on: true, wake() { if (ac) { ac.resume?.(); return; } try { ac = new AudioContext(); } catch { return; } out = ac.createGain(); out.gain.value = SND.on ? SND.lv : 0; out.connect(ac.destination); nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; },
  lv: .55, level(v) { SND.lv = v * .7; if (out && SND.on) out.gain.value = SND.lv; }, mute(v) { SND.on = !v; if (out) out.gain.value = v ? 0 : SND.lv; }};
const env = (t, a, d, v) => { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(out); return g; };
export function noiseHit(freq = 800, len = .1, vol = .2, type = 'bandpass', q = .8) { if (!ac) return; const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = nb; f.type = type; f.frequency.value = freq; f.Q.value = q; s.connect(f); f.connect(env(t, .004, len, vol)); s.start(t, Math.random()); s.stop(t + len + .1); }
export function tone(freq, len = .15, vol = .15, type = 'sine', to = freq, at = 0) { if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len); o.connect(env(t, .008, len, vol)); o.start(t); o.stop(t + len + .1); }
export const sfx = {step: g => noiseHit(g ? 500 : 1100, .06, .09), coin: () => { tone(880, .1, .12, 'triangle'); tone(1320, .22, .12, 'triangle', 1320, .08); }, ok: () => [523, 659, 784].forEach((f, i) => tone(f, .25, .12, 'triangle', f, i * .08)), bad: () => tone(220, .4, .16, 'sawtooth', 110), click: () => noiseHit(2400, .03, .16), thud: () => { tone(90, .3, .4, 'sine', 40); noiseHit(300, .2, .3, 'lowpass'); }, clank: () => { tone(620, .18, .1, 'square', 580); tone(1430, .2, .07, 'triangle', 1400); }, phone: () => { tone(1180, .08, .08); tone(1560, .1, .08, 'sine', 1560, .07); },
  babble(n, base = 120) { for (let i = 0; i < Math.min(16, n / 4); i++) tone(base * rnd(.85, 1.3), .07, .07, 'sawtooth', base * rnd(.8, 1.2), i * .085 + rnd(0, .02)); }};
export function hum(k, vol, freq = 60) { // motor, mikser, beton: sürekli ses
  if (!ac) return; let L = loops[k]; if (!L) { if (vol <= 0) return; const o = ac.createOscillator(), n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), ng = ac.createGain(); o.type = 'sawtooth'; n.buffer = nb; n.loop = true; f.type = 'lowpass'; f.frequency.value = k === 'yagmur' ? 5200 : k === 'beton' || k === 'rulo' ? 1500 : 420; ng.gain.value = k === 'beton' || k === 'rulo' || k === 'yagmur' ? 1 : .35; g.gain.value = 0; if (k !== 'beton' && k !== 'rulo' && k !== 'yagmur') o.connect(f); n.connect(ng); ng.connect(f); f.connect(g); g.connect(out); o.start(); n.start(); L = loops[k] = {o, g}; }
  L.g.gain.setTargetAtTime(vol, ac.currentTime, .08); L.o.frequency.setTargetAtTime(freq, ac.currentTime, .1);
}
