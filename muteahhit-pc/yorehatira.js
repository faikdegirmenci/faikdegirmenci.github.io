/* ================= YÖRE HATIRASI: bölge işinden geriye kalan şey. İş sırasında da, biten binanın bahçesinde de aynı parça durur ================= */
import {T, M, mesh, bx, rbox, colorMat, bekle, tazele} from './temel.js?v=16f9f299';
import {agacAl} from './orman.js?v=16f9f299'; import {parca} from './parca.js?v=16f9f299';
const P = Math.PI, RM = new Map(), cm = (c, o = {}) => { const k = c + JSON.stringify(o); if (!RM.has(k)) RM.set(k, colorMat(c, {roughness: .8, ...o})); return RM.get(k); };
export const mozaik = (g, w, x, y, z) => parca(g, 'mozaik', 'mozaik', x, y, z, 0, w / 3.5);
/* taş kemer: yedi kama taşı. i: 0 sağ taban, 3 kilit taşı */
export const KEMER = {r: 1.55, R: 2.16, y: 1.95, d: .6, n: 7};
export const kamaG = i => { const {r, R, d, n} = KEMER, a0 = i / n * P + .012, a1 = (i + 1) / n * P - .012, k = i === 3 ? .16 : 0, s = new T.Shape(); s.absarc(0, 0, R + k, a0, a1, false); s.absarc(0, 0, r - k * .35, a1, a0, true); const q = new T.ExtrudeGeometry(s, {depth: d + k * .5, bevelEnabled: true, bevelSize: .018, bevelThickness: .018, bevelSegments: 2, curveSegments: 8}); q.translate(0, 0, -(d + k * .5) / 2); return q; };
/* ağaç modeli: yüklenince yerine konur */
export const agacKoy = (g, tur, x, y, z, e, ry = 0) => { const h = new T.Group(); h.position.set(x, y, z); h.rotation.y = ry; g.add(h); bekle.push(agacAl(tur, false).then(Q => { for (const [geo, m, , , , en, boy] of Q.yakin) { const o = mesh(h, geo, m); o.scale.set(e * en, e * boy, e * en); o.userData.kalsin = true; } tazele(h); }).catch(() => {})); return h; };
/* portakal ağacı: taç yaprak yaprak, meyve ayrı durur */
export const portakal = (g, x, y, z, k = 1, meyve = true) => { const h = new T.Group(); h.position.set(x, y, z); h.scale.setScalar(k); g.add(h); parca(h, 'sulama', 'agac'); const m = parca(h, 'sulama', 'meyve'); m.visible = meyve; h.userData.meyve = m; return h; };
/* tulumba ve taş yalak */
export const tulumba = (g, x, z) => { const h = parca(g, 'sondaj', 'tulumba', x, 0, z); bx(h, M.water, .6, .02, .46, .26, .46, 0).castShadow = false; return h; };
/* alev: kameraya dönen ince perde, biçimi gölgelendiricide kıpırdar */
const alevG = new T.PlaneGeometry(1, 1).translate(0, .5, 0); export const alevM = new T.ShaderMaterial({transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, blending: T.AdditiveBlending, uniforms: {zt: {value: 0}},
  vertexShader: `varying vec2 vU; varying float vF; void main() { vU = uv; vec4 c = modelMatrix * vec4(0., 0., 0., 1.); vF = fract(sin(dot(floor(c.xz * 7.), vec2(12.9898, 78.233))) * 437.58); vec3 d = normalize(vec3(cameraPosition.x - c.x, 0., cameraPosition.z - c.z)), r = vec3(d.z, 0., -d.x), e = normalize(cameraPosition - c.xyz), y = normalize(vec3(0., 1., 0.) - e * e.y * .55); vec3 w = c.xyz + r * position.x * length(modelMatrix[0].xyz) * .62 + y * position.y * length(modelMatrix[1].xyz) * .78; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
  fragmentShader: `uniform float zt; varying vec2 vU; varying float vF; float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); } float fb(vec2 p) { return n(p) * .55 + n(p * 2.1 + 3.7) * .3 + n(p * 4.3 + 9.1) * .15; }
    void main() { float t = zt * 1.7 + vF * 31., x = (vU.x - .5) * 2., y = vU.y; float a = fb(vec2(x * 1.7 + vF * 17., y * 2.1 - t)); x += (a - .5) * 1.5 * y; float w = .74 * pow(max(0., 1. - y), .62) * smoothstep(-.16, .22, y); float g = 1. - smoothstep(w * .2, w + .001, abs(x)); g *= smoothstep(y * 1.02 - .34, y * 1.02 + .12, a + .1) * smoothstep(0., .07, y); float k = g * (1. - y * .55); vec3 c = mix(vec3(1., .16, .015), vec3(1., .5, .08), smoothstep(.12, .55, k)); c = mix(c, vec3(1., .86, .5), smoothstep(.5, .95, k)); gl_FragColor = vec4(c * g * 1.9, 1.); #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}); alevM.fragmentShader = alevM.fragmentShader.replace('1.); #include', '1.);\n #include'); export const alev = (g, x, y, z, k = 1) => { const o = mesh(g, alevG, alevM, x, y, z); o.castShadow = o.receiveShadow = false; o.renderOrder = 4; o.scale.setScalar(k); o.userData.kalsin = true; o.onBeforeRender = () => { alevM.uniforms.zt.value = performance.now() / 1000 % 1000; }; return o; };
/* taş ocak: çatılmış odun, kor, iki kütük */
export const ocak = (g, x, z) => { const h = parca(g, 'don', 'ocak', x, 0, z); mesh(h, new T.SphereGeometry(.24, 14, 6).scale(1, .3, 1), cm(0x7a2408, {emissive: 0xff4a0a, emissiveIntensity: 1.2}), 0, .13, 0).castShadow = false; alev(h, 0, .16, 0, .85); return h; };
/* varagel direği: makara, halat, dibinde ortanca */
export const varagel = (g, x, z, h = 2.6) => { const q = parca(g, 'varagel', 'direk', x, 0, z); q.scale.y = h / 2.6; return q; };
export const ortanca = (g, L) => L.forEach(([x, z], i) => parca(g, 'varagel', 'ortanca' + i % 3, x, 0, z, i * 1.7, .9 + i % 2 * .16));

/* biten binanın bahçesi: giriş yolunun yanında, kemer yolun üstünde */
export function hatira(g, k) { const x = -1.2, z = -13.2;
  if (k === 'y_kemer') { parca(g, 'kemer', 'ayak', -5, 0, -14.1); for (let i = 0; i < 7; i++) parca(g, 'kemer', 'kama' + i, -5, KEMER.y, -14.1); }
  if (k === 'y_mozaik') { mesh(g, rbox(2.3, .22, 1.74, .04), M.stone, x, .11, z); mozaik(g, 2, x, .235, z); const c = bx(g, M.glass, 2.06, .03, 1.5, x, .28, z); c.castShadow = false; bx(g, M.dark, .05, .8, .05, x + 1, .4, z - 1.05); const l = bx(g, cm(0xeae3d2), .5, .3, .03, x + 1, .85, z - 1.08); l.rotation.x = -.5; }
  if (k === 'y_zeytin') { parca(g, 'zeytin', 'saksitas', x, 0, z); parca(g, 'zeytin', 'govde', x, .2, z, 1); agacKoy(g, 'zeytin', x, .16, z, .62, 1); }
  if (k === 'y_sulama') { for (const [a, b] of [[-.9, 0], [.35, -.5], [.5, .75]]) { parca(g, 'sulama', 'dip', x + a, 0, z + b); portakal(g, x + a, .1, z + b, .92); } }
  if (k === 'y_varagel') { varagel(g, x, z); ortanca(g, [[x - .5, z + .5], [x + .55, z + .4], [x + .1, z - .6], [x - .8, z - .2], [x + .8, z - .35]]); }
  if (k === 'y_sondaj') tulumba(g, x, z);
  if (k === 'y_don') ocak(g, x, z);
}
