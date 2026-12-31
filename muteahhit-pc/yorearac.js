/* ================= YÖRENİN ARACI: caddeden geçen taksi, traktör, yüklü kamyonet, kar küreme ================= */
import {T, bx, mesh, rbox, colorMat, birlestir, sign, board, tazele} from './temel.js?v=b5dea192';
import {aracYap} from './mal.js?v=b5dea192'; import {kamyon, sirketM} from './makine.js?v=b5dea192';
import {parca, parcaHazir, boya} from './parca.js?v=b5dea192';
const P = Math.PI, cm = (c, o = {}) => colorMat(c, {roughness: .45, ...o}), siyah = cm(0x15171b), M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), V = new T.Vector3(), BIR = new T.Vector3(1, 1, 1);
/* tekerlek: aynı parçanın kopyaları tek çizimde döner. L: [x, y, z, direksiyona uyar mı] */
const teker = (g, N, ad, L, r) => { let a = 0, sd = 0; const K = N.get(ad).map(([geo, m, M]) => { const o = new T.InstancedMesh(geo, m, L.length); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); return [o, M]; }), yaz = d => { for (const [o, M] of K) { L.forEach(([x, y, z, on], i) => { E.set(a, on ? d : 0, 0); o.setMatrixAt(i, M4.compose(V.set(x, y, z), Q.setFromEuler(E), BIR).multiply(M)); }); o.instanceMatrix.needsUpdate = true; } }; yaz(0); return (d, don = 0) => { if (!d && don === sd) return; a = (a + d / r) % (P * 2); sd = don; yaz(don); }; };
/* traktör ve römork; yük: zeytin, tahil, pamuk, saman */
async function traktor(renk, yuk) {
  const N = await parcaHazir('arac'), g = new T.Group(), on = new T.Group(), ro = new T.Group(), u = g.userData; g.add(on, ro); const t = parca(on, 'arac', 'traktor'); parca(ro, 'arac', 'romork'); parca(ro, 'arac', yuk); await t.hazir; boya(t, 'boya', renk, 0, true); ro.position.z = -3.55;
  const r1 = teker(on, N, 'teker_b', [[-.8, .72, -.55], [.8, .72, -.55]], .72), r2 = teker(on, N, 'teker_o', [[-.62, .42, 1.35, true], [.62, .42, 1.35, true]], .42), r3 = teker(ro, N, 'teker_r', [-1, 1].flatMap(a => [-1.05, 1.05].map(b => [a * .86, .38, b])), .38);
  u.roll = (n, don) => { r1(n, 0); r2(n, don); r3(n, 0); }; /* römork traktörün ardından yolu izler */ u.iz = (h, s, y) => { const [ax, az] = h.at(s - 1.5), [bx_, bz] = h.at(s - 5.4), a = Math.atan2(ax - bx_, az - bz), c = Math.cos(y), q = Math.sin(y), dx = (ax + bx_) / 2 - g.position.x, dz = (az + bz) / 2 - g.position.z; ro.position.set(dx * c - dz * q, 0, dx * q + dz * c); ro.rotation.y = a - y; };
  return [g, 2.1, 5.4, 7.2];
}
const yuklu = async (k, renk, ad) => { const g = aracYap(k, renk, renk); await parca(g, 'arac', ad, 0, .05, 0, 0, .95).hazir; return [g, 2.7, 2.7, 9]; };
export async function yoreArac(bolge, kar, car) {
  if (bolge === 'Ege') return traktor(0xc2382c, 'zeytin'); if (bolge === 'İç Anadolu') return traktor(0x2f7d4a, 'tahil'); if (bolge === 'Güneydoğu') return traktor(0xd9691e, 'pamuk');
  if (bolge === 'Doğu Anadolu' && !kar) return traktor(0x2a64ad, 'saman');
  if (bolge === 'Doğu Anadolu') { const g = kamyon(sirketM), s = new T.Group(), sa = cm(0xf2b21a, {side: T.DoubleSide, roughness: .4}); mesh(s, new T.CylinderGeometry(.62, .62, 3.1, 26, 1, true, P * .6, P * .84).rotateZ(P / 2), sa, 0, .7, 5.15).rotation.y = .2; { const o = bx(s, siyah, 3.1, .12, .06, 0, .13, 5.0); o.rotation.y = .2; } for (const a of [-.55, .55]) bx(s, siyah, .14, .14, 1.1, a, .72, 4.3); mesh(s, new T.CylinderGeometry(.08, .1, .16, 12), cm(0xff9a1a, {emissive: 0xff9a1a, emissiveIntensity: .9}), .5, 2.98, 2.6); g.add(birlestir(s)); g.userData.doldur(.55); g.userData.load.material = cm(0xf0f4f8, {roughness: .9}); return [g, 5.6, 4.1, 6.4]; }
  if (bolge === 'Karadeniz') return yuklu('pikap', 0x2d6fb0, 'cay');
  if (bolge === 'Akdeniz') return yuklu('pikap', 0xf2efe6, 'portakal');
  const g = car(0xf2b90c, 'oto'), s = new T.Group(), m = sign([['TAKSİ', 90]], {w: 256, h: 96, bg: '#ffd21f', fg: '#15171b'}); m.emissive.setHex(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = .35; mesh(s, rbox(.52, .17, .16, .04), siyah, 0, 0, 0); for (const a of [-1, 1]) { const b = board(.48, .15, m); b.position.set(0, 0, a * .083); b.rotation.y = a > 0 ? 0 : P; s.add(b); } s.position.set(0, 1.53, -.1); g.add(s); tazele(g); return [g, 2.2, 2.2, 11];
}
