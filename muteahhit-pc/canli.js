/* Akan inşaat: her parçanın ne zaman geleceği köşesinde yazılı, ekran kartı ilerlemeye göre yerine koyar. Sahne yeniden kurulmaz, hiçbir şey ışınlanmaz. */
import {T, M, ortak, clamp, lerp, seeded} from './temel.js?v=72d43471';

const KOD = `vec3 transformed = vec3(position);
{ float g = clamp((uK - aT.x) / max(.0001, aT.y - aT.x), 0., 1.), c = 1. - clamp((uK - aT.z) / max(.0001, aT.w - aT.z), 0., 1.); g = g * g * (3. - 2. * g);
 if (aO.w < .5) { transformed = aO.xyz + (transformed - aO.xyz) * min(1., g * 2.4); transformed.y += (1. - g) * .5; }
 else if (aO.w < 1.5) transformed.y = aO.y + (transformed.y - aO.y) * g;
 else if (aO.w < 2.5) transformed.x = aO.x + (transformed.x - aO.x) * g;
 else transformed.z = aO.z + (transformed.z - aO.z) * g;
 if (c < 1.) { transformed = aO.xyz + (transformed - aO.xyz) * c; transformed.y = mix(min(transformed.y, max(.05, aO.y - 3.)), transformed.y, c); }
 if (g <= 0. || c <= 0.) transformed = aO.xyz; }`, BAS = 'attribute vec4 aT;attribute vec4 aO;uniform float uK;\n';
const yama = (s, u) => { s.uniforms.uK = u; s.vertexShader = BAS + s.vertexShader.replace('#include <begin_vertex>', KOD); }, cep = new WeakMap(), golgeM = new WeakMap();
const canliM = (m, u) => { if (!cep.has(u)) cep.set(u, new Map()); const C = cep.get(u); if (!C.has(m)) { const k = m.clone(); k.onBeforeCompile = (s, r) => { yama(s, u); /* ortak malzeme kendi satırını begin_vertex'e ekler, o yüzden önce o, sonra bu */ if (m.onBeforeCompile !== T.Material.prototype.onBeforeCompile) { s.vertexShader = s.vertexShader.replace(KOD, '#include <begin_vertex>'); m.onBeforeCompile(s, r); s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', KOD); } }; k.customProgramCacheKey = () => m.customProgramCacheKey() + 'canli'; C.set(m, k); } return C.get(m); };
const golge = u => { if (!golgeM.has(u)) { const d = new T.MeshDepthMaterial({depthPacking: T.RGBADepthPacking}); d.onBeforeCompile = s => yama(s, u); d.customProgramCacheKey = () => 'canliGolge'; golgeM.set(u, d); } return golgeM.get(u); };

const cube = new T.BoxGeometry(1, 1, 1), P = cube.attributes.position.array, N = cube.attributes.normal.array, IX = cube.index.array, q0 = new T.Quaternion(), e0 = new T.Euler(), v0 = new T.Vector3(), v1 = new T.Vector3(), n3 = new T.Matrix3();
/* boxes ile aynı arayüz; son değer [başla, bitir, tür, kalk, bitti]. tür 0: yukarıdan konur, 1: yerden yükselir, 2: x boyunca yayılır, 3: z boyunca */
export function canliKutu(u, solids = null, toWorld = (x, z) => [x, z]) {
  const sets = new Map(); return {
    oto: null, sabit: null, solid(w, h, d, x, y, z) { const [X, Z] = toWorld(x, z); solids?.push({x0: X - w / 2, x1: X + w / 2, y0: y, y1: y + h, z0: Z - d / 2, z1: Z + d / 2}); },
    box(m, w, h, d, x, y, z, hard = true, ry = 0, rz = 0, tm = null) { if (w <= 0 || h <= 0 || d <= 0) return; tm ??= this.sabit ?? this.oto?.(x, y, z, w, h, d, m) ?? [-1, 0, 0]; if (!sets.has(m)) sets.set(m, []); sets.get(m).push([new T.Matrix4().compose(v0.set(x, y + h / 2, z), q0.setFromEuler(e0.set(0, ry, rz)), v1.set(w, h, d)), tm, tm[2] === 2 ? x - w / 2 : x, y, tm[2] === 3 ? z - d / 2 : z]); if (hard) this.solid(w, h, d, x, y, z); },
    done(parent) {
      const top = new Map(), out = []; for (const [m, l] of sets) { const k = ortak(m) ?? m; (top.get(k) ?? top.set(k, []).get(k)).push([m, l]); }
      for (const [k, L] of top) { const n = L.reduce((a, [, l]) => a + l.length, 0), oz = k !== L[0][0], p = new Float32Array(n * 72), q = new Float32Array(n * 72), t = new Float32Array(n * 96), o = new Float32Array(n * 96), c = oz && new Float32Array(n * 72), e = oz && new Float32Array(n * 72), ix = new Uint32Array(n * 36); let b = 0;
        for (const [m, l] of L) { const par = oz ? m.emissiveIntensity * (m.emissive.r + m.emissive.g + m.emissive.b) / 3 : 0; for (const [M4, tm, ox, oy, oz_] of l) { n3.getNormalMatrix(M4); for (let i = 0; i < 24; i++) { const a = b * 24 + i; v0.fromArray(P, i * 3).applyMatrix4(M4).toArray(p, a * 3); v1.fromArray(N, i * 3).applyMatrix3(n3).normalize().toArray(q, a * 3); t[a * 4] = tm[0]; t[a * 4 + 1] = tm[1]; t[a * 4 + 2] = tm[3] ?? 90; t[a * 4 + 3] = tm[4] ?? 91; o[a * 4] = ox; o[a * 4 + 1] = oy; o[a * 4 + 2] = oz_; o[a * 4 + 3] = tm[2] ?? 0; if (oz) { c[a * 3] = m.color.r; c[a * 3 + 1] = m.color.g; c[a * 3 + 2] = m.color.b; e[a * 3] = m.roughness; e[a * 3 + 1] = m.metalness; e[a * 3 + 2] = par; } } for (let i = 0; i < 36; i++) ix[b * 36 + i] = IX[i] + b * 24; b++; } }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(q, 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 48), 2)); g.setAttribute('aT', new T.BufferAttribute(t, 4)); g.setAttribute('aO', new T.BufferAttribute(o, 4)); if (oz) { g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('rme', new T.BufferAttribute(e, 3)); } g.setIndex(new T.BufferAttribute(ix, 1));
        const s = new T.Mesh(g, canliM(k, u)); s.customDepthMaterial = golge(u); s.castShadow = !k.transparent; s.receiveShadow = true; s.userData.kutu = 1; parent.add(s); out.push(s); } return out;
    }
  };
}
/* duvar tuğla tuğla örülür. zaman(u, v): duvar boyunca ve yükseklikte 0-1 arası yer için [başla, bitir, ...] */
export function orgu(C, m, axis, c, a0, a1, y, h, th, holes, zaman, {en = 1.05, boy = .2} = {}) {
  const nk = Math.max(1, Math.round(h / boy)), hk = h / nk, put = (p, q, k) => { if (q - p < .03) return; const w = q - p, x = (p + q) / 2, tm = zaman((x - a0) / (a1 - a0), k / nk, k); axis === 'x' ? C.box(m, w, hk, th, x, y + k * hk, c, false, 0, 0, tm) : C.box(m, th, hk, w, c, y + k * hk, x, false, 0, 0, tm); };
  for (let k = 0; k < nk; k++) { const mid = (k + .5) * hk, H = holes.filter(q => mid > q[2] && mid < q[3]).sort((p, q) => p[0] - q[0]); const dilim = []; let at = a0; for (const [a, b] of H) { if (a > at) dilim.push([at, a]); at = Math.max(at, b); } if (at < a1) dilim.push([at, a1]);
    for (const [p, q] of dilim) { const kay = k % 2 ? en / 2 : 0; let s = p, e = Math.min(q, Math.ceil((p - a0 - kay + .001) / en) * en + a0 + kay); while (s < q - .001) { put(s, Math.min(q, e), k); s = e; e += en; if (e > q - .12) e = q; if (s >= q) break; } } }
}
/* sıva ve boya: tuğlanın üstüne önce sıva, sonra renk yukarıdan aşağı iner */
export function sivaM(u, ust, {renk = 0xffffff, rough = 1, metal = 0, tas = null}) {
  const m = M.plaster, k = m.clone(), col = new T.Color(renk); k.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); Object.assign(s.uniforms, {uK: u, uTugla: {value: M.brick.map}, uTas: {value: tas ?? M.brick.map}, uSon: {value: col}, uUst: {value: ust}, uRM: {value: new T.Vector3(rough, metal, tas ? 1 : 0)}});
    s.vertexShader = 'varying vec3 vWp;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvWp = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = 'varying vec3 vWp;uniform float uK, uUst;uniform sampler2D uTugla, uTas;uniform vec3 uSon, uRM;float boyali = 0.;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
{ float a = vWp.x + vWp.z, dl = sin(a * 3.1) * .1 + sin(a * 7.3 + vWp.y * 2.) * .06, ser = fract(sin(floor(a / .62) * 12.9898) * 43758.5) * .55;
 float s1 = smoothstep(-.06, .06, vWp.y - mix(uUst + .6, -.8, clamp(uK / .4, 0., 1.)) + dl), s2 = smoothstep(-.02, .02, vWp.y - mix(uUst + .8, -.9, clamp((uK - .44) / .52, 0., 1.)) + ser);
 vec3 tx = diffuseColor.rgb, br = texture2D(uTugla, vMapUv * 2.).rgb, son = uRM.z > .5 ? texture2D(uTas, vMapUv).rgb : tx * uSon; diffuseColor.rgb = mix(mix(br, tx * vec3(.53, .52, .49), s1), son, s2); boyali = s2; }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, uRM.x, boyali * step(uRM.x, .99));').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, uRM.y, boyali);'); };
  k.customProgramCacheKey = () => m.customProgramCacheKey() + 'siva'; return k;
}
/* çim ortadan dışarı yayılır */
export function cimM(u, x, z, R = 27) { const m = M.grass, k = m.clone(); k.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); s.uniforms.uK = u; s.uniforms.uM = {value: new T.Vector3(x, z, R)}; s.vertexShader = 'varying vec3 vWp;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvWp = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = 'varying vec3 vWp;uniform float uK;uniform vec3 uM;\n' + s.fragmentShader.replace('#include <map_fragment>', '{ vec2 q = vWp.xz - uM.xy; float a = atan(q.y, q.x); if (length(q) + sin(a * 9.) * .7 + sin(a * 23.) * .35 > uK * uM.z) discard; }\n#include <map_fragment>'); }; k.customProgramCacheKey = () => m.customProgramCacheKey() + 'cim'; return k; }
void lerp; void clamp; void seeded;
