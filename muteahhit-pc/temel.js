/* ================= TEMEL: malzemeler, kutu toplayıcı, çarpışma, ses, insanlar ================= */
import * as T from './three.module.min.js?v=b70f9cac';
import {mergeGeometries, GLTFLoader, MeshoptDecoder, loadAvatar, AvatarAnimator, loadClipSet, clipSkeletonFor} from './kit.js?v=b70f9cac';
export {T};
/* AgX biraz solgun kalır: aynı eğrinin canlı hâli */
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('color = agxDefaultContrastApprox( color );', 'color = agxDefaultContrastApprox( color ); color = pow(max(color, vec3(0.)), vec3(1.14)); color = max(vec3(0.), mix(vec3(dot(color, vec3(.2126, .7152, .0722))), color, 1.28));');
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
  stone: [2.4, cv(512, (g, n) => { fill(g, n, '#8f877a'); let y = 0; while (y < n) { const h = Math.min(n - y, pick([64, 85, 64, 43])); let x = 0; while (x < n) { const w = Math.min(n - x, rnd(70, 170) | 0), W = n - x - w < 50 ? n - x : w, L = rnd(62, 78); g.fillStyle = `hsl(${rnd(30, 42)},${rnd(12, 22)}%,${L}%)`; g.beginPath(); g.roundRect(x + 3, y + 3, W - 6, h - 6, 7); g.fill(); g.fillStyle = '#ffffff22'; g.fillRect(x + 6, y + 5, W - 12, 3); g.fillStyle = '#00000026'; g.fillRect(x + 6, y + h - 9, W - 12, 4); x += W; } y += h; } noise(g, n, 9000, .06, 0, 255, 3); })],
  plaster: [3, cv(256, (g, n) => { fill(g, n, '#f6f5f2'); noise(g, n, 4000, .035, 0, 255, 3); })],
  wood: [1.6, cv(256, (g, n) => { for (let y = 0; y < 8; y++) { g.fillStyle = `hsl(30,${rnd(38, 46)}%,${rnd(46, 55)}%)`; g.fillRect(0, y * 32, n, 31); g.strokeStyle = '#5a371822'; for (let i = 0; i < 6; i++) { g.beginPath(); const q = y * 32 + rnd(2, 30); g.moveTo(0, q); g.bezierCurveTo(80, q + rnd(-3, 3), 160, q + rnd(-3, 3), n, q); g.stroke(); } } })],
  roof: [2, cv(256, (g, n) => { fill(g, n, '#a34a2c'); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(14,${rnd(52, 62)}%,${rnd(40, 50)}%)`; g.beginPath(); g.roundRect(x * 32 + (y % 2) * 16 - 8, y * 32 + 2, 30, 34, 8); g.fill(); } })],
};
/* gerçek yüzeyler: renk, kabartma, parlaklık. metre: bir karonun kapladığı alan */
const LD = new T.TextureLoader(), PBR = {}, SIZE = {grass: 2.6, dirt: 3.2, asphalt: 3.4, paving: 2, concrete: 3, plaster: 2.4, wood: 1.9, roof: 1.6, tile: 1.6};
const pbr = k => PBR[k] ??= (() => { const f = (e, c) => { const t = LD.load(`./varlik/doku/${k}_${e}.webp`); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (c) t.colorSpace = T.SRGBColorSpace; return t; }; return {map: f('c', 1), normalMap: f('n'), roughnessMap: k === 'grass' || k === 'asphalt' ? null : f('r')}; })();
const worldUV = (m, size, grass) => { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
#ifdef USE_MAP
{ mat4 wm = modelMatrix;
#ifdef USE_INSTANCING
 wm = modelMatrix * instanceMatrix;
#endif
 vec3 wp = (wm * vec4(position, 1.)).xyz, wn = abs(normalize(mat3(wm) * normal)); vMapUv = (wn.y > .6 ? wp.xz * vec2(1., -1.) : wn.x > .6 ? vec2(wp.z, wp.y) : wp.xy) / ${size.toFixed(2)};
#ifdef USE_NORMALMAP
 vNormalMapUv = vMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
 vRoughnessMapUv = vMapUv;
#endif
#ifdef USE_EMISSIVEMAP
 vEmissiveMapUv = vMapUv;
#endif
}
#endif`);
  if (grass) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'vec4 sampledDiffuseColor = texture2D(map, vMapUv); float big = texture2D(map, vMapUv * .071).g + texture2D(map, vMapUv * .017).g; sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, texture2D(map, vMapUv * .37).rgb, .4) * (.75 + big * 1.6) * mix(vec3(1.18, 1.05, .8), vec3(.92, 1.06, .95), smoothstep(.1, .5, big));  diffuseColor *= sampledDiffuseColor;'); }; m.customProgramCacheKey = () => 'wuv' + size + !!grass; return m; };
const std = (color, o = {}) => new T.MeshStandardMaterial({color, roughness: .85, ...o}), tx = (k, color = 0xffffff, o = {}) => SIZE[k] ? worldUV(std(color, {...pbr(k), roughness: 1, normalScale: new T.Vector2(1, 1), ...o}), SIZE[k], k === 'grass') : worldUV(std(color, {map: TX[k][1], ...o}), TX[k][0]);
const OLUK = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 4; const g = c.getContext('2d'); for (let x = 0; x < 64; x++) { g.fillStyle = `rgb(${127 + Math.sin(x / 64 * Math.PI * 2) * 105 | 0},128,215)`; g.fillRect(x, 0, 1, 4); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t; })(), oluk = c => worldUV(std(c, {map: TX.plaster[1], normalMap: OLUK, roughness: .45, metalness: .35}), .22);
export const M = {
  grass: tx('grass', 0xb9c48c, {roughnessMap: null, roughness: 1, normalScale: new T.Vector2(.45, .45)}), sac: oluk(0x1f5fa8), konteyner: oluk(0xe6e9ea), dirt: tx('dirt', 0xcfc2b2), asphalt: tx('asphalt', 0x85888d, {roughnessMap: null, roughness: .93}), paving: tx('paving', 0xd8d4cb), concrete: tx('concrete', 0xd9dcdf), brick: tx('brick'), stone: tx('stone'), plaster: tx('plaster'), cream: tx('plaster', 0xf3e3c4), sage: tx('plaster', 0xb9cbb0), clay: tx('plaster', 0xd98f63), sky: tx('plaster', 0x9cc0d6), wood: tx('wood', 0xe8d2b0), darkwood: tx('wood', 0x7a5a44), roof: tx('roof'),
  ofis: tx('plaster', 0xe4dccb), white: std(0xf7f7f4), line: std(0xf2f2ee, {roughness: .7}), dark: std(0x262c36, {roughness: .6}), steel: std(0x9aa3ad, {metalness: .85, roughness: .38}), rebar: std(0x8a4b2f, {roughness: .7}), glass: std(0x9fb9c6, {roughness: .03, metalness: .65, transparent: true, opacity: .4, envMapIntensity: 1.7}), yellow: std(0xf4b01c, {roughness: .5}), orange: std(0xf0641e, {roughness: .55}), blue: std(0x2a64ad, {roughness: .6}), red: std(0xc23a2e, {roughness: .55}), green: std(0x2f8f5b), navy: std(0x17233c, {roughness: .5}), rubber: std(0x1b1d21, {roughness: .95}), leaf: std(0x5b9446), leaf2: std(0x76a94e), leaf3: std(0x3f7a44), trunk: std(0x7a5638), wet: std(0x84878a, {roughness: .3}), lamp: std(0xfff1cf, {emissive: 0xffdf9e, emissiveIntensity: 0}), screen: std(0x10182a,  {emissive: 0x4d8dff, emissiveIntensity: .7}), fabric: std(0x3f5f8f, {roughness: 1}), water: std(0x2c5f74, {roughness: .06, metalness: .5}), sand: tx('concrete', 0xf0deb8, {roughnessMap: null, roughness: 1}),
};
const paints = new Map(); export const paintMat = c => { if (!paints.has(c)) paints.set(c, tx('plaster', c)); return paints.get(c); };
export const colorMat = (c, o) => std(c, o);
const YER = new Map(); export const yerel = m => { if (!YER.has(m)) { const k = m.clone(); k.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); s.vertexShader = s.vertexShader.replace('mat4 wm = modelMatrix;', 'mat4 wm = mat4(1.);'); }; k.customProgramCacheKey = () => m.customProgramCacheKey() + 'yerel'; YER.set(m, k); } return YER.get(m); };

M.lamp.userData.canli = 1;
/* --- yazılı tabela --- */
export function sign(lines, {w = 512, h = 256, bg = '#f4b01c', fg = '#17233c', r = 0} = {}) {
  const t = cv(w, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); if (r) { g.strokeStyle = fg; g.lineWidth = r; g.strokeRect(r, r, W - 2 * r, H - 2 * r); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const total = lines.reduce((s, l) => s + l[1], 0); let y = (H - total) / 2; for (const [text, size] of lines) { let z = size * .8; do { g.font = `800 ${z}px "Plus Jakarta Sans", sans-serif`; z -= 2; } while (g.measureText(text).width > W * .9 && z > 10); g.fillText(text, W / 2, y + size / 2); y += size; } }, h);
  t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return new T.MeshStandardMaterial({map: t, roughness: .6});
}
export function board(w, h, mat) { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.castShadow = true; return m; }

/* --- ortak malzeme: düz renkli parçaların rengi, parlaklığı ve ışığı köşelerde taşınır; hepsi tek çizimde --- */
const ortakYap = side => { const m = new T.MeshStandardMaterial({vertexColors: true, side}); m.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 rme;varying vec3 vRme;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRme = rme;'); s.fragmentShader = 'varying vec3 vRme;\n' + s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vRme.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vRme.y;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor * vRme.z;'); }; m.customProgramCacheKey = () => 'ortak'; return m; }, ORT = [ortakYap(T.FrontSide), ortakYap(T.DoubleSide)], parlak = m => m.emissiveIntensity * (m.emissive.r + m.emissive.g + m.emissive.b) / 3, nm = new T.Matrix3();
export const ortak = m => ORT.includes(m) ? m : m.isMeshStandardMaterial && !m.map && !m.normalMap && !m.emissiveMap && !m.transparent && !m.alphaTest && !m.vertexColors && !m.userData.canli && m.side !== T.BackSide && m.onBeforeCompile === T.Material.prototype.onBeforeCompile ? ORT[m.side === T.DoubleSide ? 1 : 0] : null;
/* --- kutu toplayıcı: aynı malzemeden bütün kutular tek çizimde --- */
const cube = new T.BoxGeometry(1, 1, 1), mx = new T.Matrix4(), q0 = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v0 = new T.Vector3(), v1 = new T.Vector3();
export function boxes(solids = null, toWorld = (x, z) => [x, z]) {
  const sets = new Map();
  return {
    solid(w, h, d, x, y, z) { const [X, Z] = toWorld(x, z); solids?.push({x0: X - w / 2, x1: X + w / 2, y0: y, y1: y + h, z0: Z - d / 2, z1: Z + d / 2}); },
    box(m, w, h, d, x, y, z, hard = true, ry = 0, rz = 0) { // y: kutunun altı
      if (w <= 0 || h <= 0 || d <= 0) return; if (!sets.has(m)) sets.set(m, []); q0.setFromEuler(new T.Euler(0, ry, rz)); sets.get(m).push(new T.Matrix4().compose(v0.set(x, y + h / 2, z), q0, v1.set(w, h, d))); if (hard) this.solid(w, h, d, x, y, z);
    },
    done(parent) { const P = cube.attributes.position.array, N = cube.attributes.normal.array, I = cube.index.array, top = new Map(); // aynı malzemeden kutular tek parça olur, düz renkliler ortak malzemede birleşir
      for (const [m, list] of sets) { const k = ortak(m) ?? m; (top.get(k) ?? top.set(k, []).get(k)).push([m, list]); } for (const [k, L] of top) { const n = L.reduce((a, [, l]) => a + l.length, 0), p = new Float32Array(n * 72), q = new Float32Array(n * 72), u = new Float32Array(n * 48), ix = new Uint32Array(n * 36), oz = k !== L[0][0], c = oz && new Float32Array(n * 72), e = oz && new Float32Array(n * 72); let b = 0; for (const [m, l] of L) { for (const M4 of l) { nm.getNormalMatrix(M4); for (let i = 0; i < 24; i++) { v0.fromArray(P, i * 3).applyMatrix4(M4).toArray(p, (b * 24 + i) * 3); v1.fromArray(N, i * 3).applyMatrix3(nm).normalize().toArray(q, (b * 24 + i) * 3); if (oz) { c.set([m.color.r, m.color.g, m.color.b], (b * 24 + i) * 3); e.set([m.roughness, m.metalness, parlak(m)], (b * 24 + i) * 3); } } for (let i = 0; i < 36; i++) ix[b * 36 + i] = I[i] + b * 24; b++; } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(q, 3)); g.setAttribute('uv', new T.BufferAttribute(u, 2)); if (oz) { g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('rme', new T.BufferAttribute(e, 3)); } g.setIndex(new T.BufferAttribute(ix, 1)); const o = new T.Mesh(g, k); o.userData.kutu = 1; o.castShadow = k !== M.glass; o.receiveShadow = true; parent.add(o); } sets.clear(); },
  };
}
export const drop = g => { for (const c of [...g.children]) { g.remove(c); c.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.userData.kutu) o.geometry.dispose(); }); } };
export const mesh = (g, geo, mat, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
export const cube1 = cube; export const bx = (g, m, w, h, d, x, y, z) => { const o = mesh(g, cube, m, x, y, z); o.scale.set(w, h, d); return o; };
export const wheelGeo = new T.CylinderGeometry(1, 1, 1, 20).rotateX(Math.PI / 2);
export const wheel = (g, x, y, z, r, w) => { const h = new T.Group(); h.position.set(x, y, z); const a = mesh(h, wheelGeo, M.rubber); a.scale.set(r, r, w); const b = mesh(h, wheelGeo, M.steel); b.scale.set(r * .55, r * .55, w + .03); g.add(h); return h; };
/* pah kırılmış kutu: araçlar ve insanlar için */
const rcache = new Map(); export function rbox(w, h, d, r = .08) { const k = [w, h, d, r].join(); if (rcache.has(k)) return rcache.get(k); const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2); const b = Math.min(r, d / 3), g = new T.ExtrudeGeometry(s, {depth: d - 2 * b, bevelEnabled: true, bevelSize: b * .6, bevelThickness: b, bevelSegments: 3, curveSegments: 5}); g.translate(0, 0, -(d - 2 * b) / 2); rcache.set(k, g); return g; }

/* --- kıpırdamayan şeyler: konumları bir kere hesaplanır, her karede yeniden gezilmez --- */
const ASIL = T.Object3D.prototype.updateMatrixWorld, dur = () => {}, oynar = o => { let v = false; o.traverse(c => { if (c.userData.anim || c.userData.canli) v = true; }); return v; };
export const tazele = o => { o.updateWorldMatrix(true, false); ASIL.call(o, true); };
export function dondur(g) { g.updateWorldMatrix(true, false); for (const c of g.children) { if (c.userData.anim || c.userData.canli) continue; if (oynar(c)) { dondur(c); continue; } ASIL.call(c, true); c.updateMatrixWorld = dur; } }
/* --- insanlar --- */
const SKIN = [0xe3b08c, 0xd39a72, 0xb97d56, 0xefc4a4], headG = new T.SphereGeometry(.15, 18, 14), armG = new T.CapsuleGeometry(.055, .46, 4, 10), legG = new T.CapsuleGeometry(.08, .62, 4, 10), hatG = new T.SphereGeometry(.18, 18, 10, 0, 7, 0, 1.65), brimG = new T.CylinderGeometry(.21, .21, .025, 20);
const SEHIR = ['Male_Adult_02', 'Female_Adult_05', 'Male_Adult_08', 'Female_Adult_09', 'Male_Adult_11', 'Female_Adult_07', 'Male_Adult_13', 'Female_Adult_14', 'Male_Adult_17', 'Female_Adult_01', 'Business_Female_02'], ISCI = ['Construction_Male_07', 'Construction_Male_04', 'Construction_Male_06', 'Construction_Male_02', 'Construction_Female_01'], ESNAF = ['Business_Male_04', 'Business_Male_06', 'Business_Male_07', 'Male_Adult_03', 'Male_Adult_04']; let sira = 0, isci = 0, esn = 0;
export const GOZ = new T.Vector3(); const klip = {}, ana = new Map(); const clips = k => klip[k] ??= loadClipSet(`./varlik/insan/rocketbox-anims-${k}.glb`); export const bekle = []; export const yuklenen = {n: 0, ok: 0};
const avatar = id => { if (!ana.has(id)) ana.set(id, loadAvatar(`./varlik/insan/${id}.glb`, {castShadow: true, receiveShadow: true}).then(a => { a.scene.traverse(o => { if (o.isMesh) { o.geometry.morphAttributes = {}; o.morphTargetInfluences = undefined; o.morphTargetDictionary = undefined; } }); return a; })); return ana.get(id); };
export function person({helmet = 0, vest = 0, belly = 0, tache = false, kim = '', hair = 0} = {}) {
  const g = new T.Group(); kim ||= helmet === 0xffffff ? 'Construction_Male_08' : helmet ? ISCI[isci++ % ISCI.length] : hair === 0x9a9a9a && belly ? 'Male_Adult_14' : hair === 0xd8d8d8 ? 'Female_Adult_06' : tache && !belly ? ESNAF[esn++ % ESNAF.length] : SEHIR[sira++ % SEHIR.length];
  let A = null, now = '', C = null, u = g.userData; u.kim = kim; u.kirli = true; g.updateMatrixWorld = function () { if (!u.kirli) return; u.kirli = false; ASIL.call(this, true); }; u.poz = ''; const cal = (n, o = {}) => { if (now === n || !A) return; now = n; const c = C.clipFor(n, u.av); if (c) A.play(c, {inPlace: true, fade: .3, ...o}); };
  yuklenen.n++; const p = avatar(kim).then(async a => { const v = a.clone(); C = await clips(clipSkeletonFor(v) ?? (kim.includes('Female') ? 'female' : 'male')); u.av = v; A = new AvatarAnimator(v, {fade: .3}); u.A = A; g.add(v.scene); v.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } if (o.isBone) { let m = false; o.traverse(c => { if (c.isMesh) m = true; }); if (!m) o.visible = false; } }); u.kirli = true; now = ''; cal('idle_breathe'); A.update(Math.random() * 4); yuklenen.ok++; }); bekle.push(p);
  const P0 = new T.Vector3(); let bir = 0; u.cal = cal; u.anim = (dt, speed) => { if (!A) return; bir += dt; g.getWorldPosition(P0); const uz = P0.distanceTo(GOZ); u.av.scene.visible = uz < 75; if (uz > 75 || (uz > 28 && bir < .06)) return; u.kirli = true; dt = bir; bir = 0; u.geriAl?.(); cal(u.poz || (speed ? 'walk' : u.klip?.() || 'idle_breathe')); A.update(dt * (speed && !u.poz ? clamp(speed / 1.35, .7, 1.8) : 1)); u.sonra?.(dt); }; return g;
}
/* bir grubun kıpırdamayan parçalarını malzemeye göre birleştirir */
export function birlestir(g, haric = []) { g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), sets = new Map(), sil = []; g.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isBatchedMesh || o.isSkinnedMesh) return; let p = o; while (p && p !== g) { if (haric.includes(p)) return; p = p.parent; } const m = o.material, k = ortak(m), M0 = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld), e = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); e.applyMatrix4(M0); if (M0.determinant() < 0) { for (const a of Object.values(e.attributes)) for (let i = 0; i < a.count; i += 3) for (let j = 0; j < a.itemSize; j++) { const x = a.array[(i + 1) * a.itemSize + j]; a.array[(i + 1) * a.itemSize + j] = a.array[(i + 2) * a.itemSize + j]; a.array[(i + 2) * a.itemSize + j] = x; } }
  const n = e.attributes.position.count; for (const q of Object.keys(e.attributes)) if (!['position', 'normal', 'uv', ...(k ? ['color', 'rme'] : [])].includes(q)) e.deleteAttribute(q); if (!e.attributes.uv) e.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); if (k && !e.attributes.rme) { const c = new Float32Array(n * 3), r = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = m.color.r; c[i * 3 + 1] = m.color.g; c[i * 3 + 2] = m.color.b; r[i * 3] = m.roughness; r[i * 3 + 1] = m.metalness; r[i * 3 + 2] = parlak(m); } e.setAttribute('color', new T.BufferAttribute(c, 3)); e.setAttribute('rme', new T.BufferAttribute(r, 3)); } const s = k ?? m; (sets.get(s) ?? sets.set(s, []).get(s)).push(e); sil.push(o); }); for (const o of sil) o.parent.remove(o); for (const [m, l] of sets) { const o = new T.Mesh(mergeGeometries(l), m); o.castShadow = o.receiveShadow = true; if (m.transparent) o.castShadow = false; g.add(o); } return g; }
/* bir aracın bütün tekerleri tek çizimde döner. L: [x, y, z, direksiyonla döner mi] */
export function tekerler(g, kalip, L, r, {eksen = 'x', olcek = null} = {}) { const k = kalip.isMesh ? kalip : kalip.children[0], o = new T.InstancedMesh(k.geometry, k.material, L.length), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = olcek ? new T.Vector3(...olcek) : new T.Vector3(1, 1, 1); let a = 0; const yaz = d => { L.forEach(([x, y, z, on], i) => { eksen === 'x' ? e.set(a, on ? d : 0, 0, 'YXZ') : e.set(0, Math.PI / 2 + (on ? d : 0), -a, 'YXZ'); o.setMatrixAt(i, m.compose(p.set(x, y, z), q.setFromEuler(e), s)); }); o.instanceMatrix.needsUpdate = true; }; yaz(0); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); let sd = 0; return (d, don = 0) => { if (!d && don === sd) return; a = (a + d / r) % (Math.PI * 2); sd = don; yaz(don); }; }
/* --- eşyalar --- */
const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), mal = new Map(); export const esya = ad => { if (!mal.has(ad)) mal.set(ad, gltf.loadAsync(`./varlik/esya/${ad}.glb`).then(q => { q.scene.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return q.scene; })); return mal.get(ad); };
export const koy = (g, ad, x, y, z, ry = 0, k = 1) => { const h = new T.Group(); h.position.set(x, y, z); h.rotation.y = ry; h.scale.setScalar(k); g.add(h); bekle.push(esya(ad).then(s => { h.add(s.clone()); tazele(h); })); return h; };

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
