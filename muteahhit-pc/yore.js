/* ================= YÖRE: her bölgenin kaldırım taşı, çiçeği, semt pazarı ve sesi =================
   Pazar ofisin önünde kurulur: üç tezgâh, yörenin malı, satıcılar. Mal modelleri burada çizilir. */
import {JP, NO, DIS} from './ulke.js?v=16f9f299'; import {tezgahJ} from './japonsokak.js?v=16f9f299'; import {tezgahN} from './norsokak.js?v=16f9f299';
import {T, M, bx, mesh, person, colorMat, seeded, birlestir, zeminRenk, tone, noiseHit, rnd, SOLID} from './temel.js?v=16f9f299';
import {mergeGeometries} from './kit.js?v=16f9f299';
import {AGAC} from './yol.js?v=16f9f299'; import {ORMAN} from './bolge.js?v=16f9f299'; import {acikYukle, odaBirak} from './oda.js?v=16f9f299';
const P = Math.PI, RM = new Map(), cm = (c, o = {}) => { const k = c + JSON.stringify(o); if (!RM.has(k)) RM.set(k, colorMat(c, {roughness: .7, ...o})); return RM.get(k); }, cift = c => cm(c, {side: T.DoubleSide, roughness: .85});
/* renk: tente, ortu: tezgâh örtüsü, tas: kaldırım, cicek: [biçim, renkler], mal: üç tezgâh [yazı, sıralar], ikram: ekibe götürülen */
export const YORE = {
  Marmara: {renk: [0xc3312b, 0xf6f1e6], ortu: 0x1f4e79, tas: 0xd8d4cb, sak: 0x8b8f93, cicek: ['lale', [0xd42638, 0xf0b51c, 0xe36a94]], ikram: ['simit', 'Ekibe simit al'], esnaf: ['Male_Adult_17', 'Simitçi Rahmi', 'Male_Adult_04'],
    mal: ['SİMİT, POĞAÇA', 'ÇİÇEKÇİ', 'KESTANE, MISIR']},
  Ege: {renk: [0x2f6fae, 0xfbfaf5], ortu: 0x5d7a3a, tas: 0xf3eee0, sak: 0xfaf8f2, cicek: ['cali', [0xd6408a, 0xe86aa6, 0xb8327a]], ikram: ['zeytinli ekmek', 'Ekibe zeytinli ekmek al'], esnaf: ['Male_Adult_14', 'Zeytinci Hüseyin Dayı', 'Female_Adult_06'],
    mal: ['ZEYTİN, ZEYTİNYAĞI', 'ENGİNAR, OTLAR', 'İNCİR, LAVANTA']},
  Akdeniz: {renk: [0xf08a24, 0xfff6e6], ortu: 0x1f7a8c, tas: 0xeadfc6, sak: 0xc77d4f, cicek: ['cali', [0xf2562e, 0xf7a13b, 0xffffff]], ikram: ['portakal suyu', 'Ekibe portakal suyu al'], esnaf: ['Male_Adult_08', 'Portakalcı Süleyman', 'Female_Adult_14'],
    mal: ['PORTAKAL, LİMON', 'NAR, AVOKADO', 'DOMATES, BİBER']},
  Karadeniz: {renk: [0x1f6b45, 0xf4efdf], ortu: 0x8c2434, tas: 0xaaaca6, sak: 0x6b5a48, cicek: ['cali', [0x6d8fd6, 0x9a86d8, 0xd88ac0]], ikram: ['hamsi ekmek', 'Ekibe hamsi ekmek al'], esnaf: ['Male_Adult_03', 'Balıkçı İsmail', 'Female_Adult_05'],
    mal: ['TAZE HAMSİ', 'FINDIK, ÇAY', 'MISIR EKMEĞİ, PEYNİR']},
  'İç Anadolu': {renk: [0xb5532a, 0xf3e2bd], ortu: 0x7a2f2a, tas: 0xddcfaa, sak: 0xb4694a, cicek: ['cali', [0xd8352a, 0xf0c02e, 0xf6f0e0]], ikram: ['gözleme', 'Ekibe gözleme al'], esnaf: ['Male_Adult_11', 'Çömlekçi Galip Usta', 'Female_Adult_06'],
    mal: ['ÇÖMLEK', 'BUĞDAY, BAKLİYAT', 'ELMA, KAVUN']},
  'Doğu Anadolu': {renk: [0x2d4f7c, 0xe9e4d8], ortu: 0x8a3a2a, tas: 0xb9a79b, sak: 0x6f6a64, cicek: ['cali', [0xe0572a, 0xf2ede2, 0xe9b23a]], ikram: ['sıcak çorba', 'Ekibe sıcak çorba al'], esnaf: ['Male_Adult_13', 'Balcı Yusuf', 'Female_Adult_07'],
    mal: ['BAL, KAYMAK', 'KAŞAR PEYNİRİ', 'YÜN ÇORAP, ATKI']},
  Vestland: {renk: [0xb3241f, 0xf3f1ea], ortu: 0x23405f, tas: 0xc2c0ba, sak: 0x6f7478, cicek: ['cali', [0xc24a7c, 0xe7b6cc, 0xf2ece0]], ikram: ['karides', 'Ekibe karides al'], esnaf: ['Male_Adult_13', 'Balıkçı Einar', 'Female_Adult_07'],
    mal: ['LAKS, TORSK', 'REKER', 'KONGEKRABBE']},
  Kanto: {renk: [0xb3271e, 0xf6f1e6], ortu: 0x1f3a63, tas: 0xcbcac5, sak: 0x6f7478, cicek: ['cali', [0xe7a6bd, 0x8fa3d8, 0xf2ece0]], ikram: ['takoyaki', 'Ekibe takoyaki al'], esnaf: ['Male_J2', 'Takoyakici Kenji', 'Female_J7'],
    mal: ['たい焼き・団子', 'たこ焼き', '八百屋 やおはる']},
  'Güneydoğu': {renk: [0x8c1f33, 0xf0d79c], ortu: 0x2f5d50, tas: 0xe8cd94, sak: 0xcfa968, cicek: ['cali', [0xd9284a, 0xf4a0b0, 0xfbe9d0]], ikram: ['baklava', 'Ekibe baklava al'], esnaf: ['Male_Adult_02', 'Fıstıkçı Mehmet Emin', 'Male_Adult_17'],
    mal: ['BAHARAT, İSOT', 'ANTEP FISTIĞI', 'BAKIRCI']},
};

/* yardımcılar: saksı ve çiçek */
const golgeli = (g, f) => { const n = g.attributes.position.count, a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = f(i, g.attributes.position); g.setAttribute('ao', new T.BufferAttribute(a, 1)); return g; }, yesil = cm(0x4b7f38);
/* tezgâhlar Blender'da kuruldu: yörenin malı, tentesi, örtüsü, fiyat kartları. Bölge değişince o bölgeninki iner */
const PAZAR = {Marmara: 'marmara', Ege: 'ege', Akdeniz: 'akdeniz', Karadeniz: 'karadeniz', 'İç Anadolu': 'ic', 'Doğu Anadolu': 'dogu', 'Güneydoğu': 'guneydogu'};
/* çiçekler: sokak ağaçlarının dibinde taş saksı */
function saksilar(g, q, snow, L) { const [bicim, R] = q.cicek, C = R.map(() => []), Y = [], K = []; for (const [x, s] of L) { const z = s * 8.45; for (const [w, d, a, b] of [[1.1, .1, 0, -.5], [1.1, .1, 0, .5], [.1, .9, -.5, 0], [.1, .9, .5, 0]]) K.push(new T.BoxGeometry(w, .26, d).translate(x + a, .28, z + b)); for (let i = 0; i < 18; i++) { const a = i * 2.4 + x, r = .16 + seeded(i, x) * .24, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; Y.push(golgeli(new T.SphereGeometry(1, 5, 4).scale(.05, .1, .1).rotateY(a).translate(X, .4 + seeded(i, 5) * .08, Z), () => .7 + seeded(i, 6) * .5)); if (snow) continue; const c = C[(i + Math.abs(x | 0)) % R.length]; if (bicim === 'lale') { Y.push(golgeli(new T.CylinderGeometry(.006, .006, .3, 4).translate(X, .5, Z), () => 1)); c.push(new T.SphereGeometry(.036, 7, 5).scale(1, 1.5, 1).translate(X, .68 + seeded(i, 7) * .07, Z)); } else for (let k = 0; k < 3; k++) c.push(new T.IcosahedronGeometry(.034, 0).translate(X + (seeded(i, k) - .5) * .17, .5 + seeded(i, k + 4) * .1, Z + (seeded(i, k + 8) - .5) * .17)); } }
  mesh(g, mergeGeometries(K), cm(q.sak, {roughness: .95})); mesh(g, mergeGeometries(Y), snow ? cm(0xdfe7ee) : yesil); C.forEach((l, i) => l.length && mesh(g, mergeGeometries(l), cm(R[i], {roughness: .6}))); }

/* satıcı malını düzeltir, çevreye bakar; sen yaklaşınca sana döner, el eder, anlatır. Müşteri dinler, seçer */
const IS_ = {satici: [['work_table', 8], ['idle_look_around', 4], ['work_table', 6], ['idle_breathe', 3]], musteri: [['listen', 6], ['idle_look_around', 5], ['talk', 5]]};
function esnaf(m, dt, cam) { const u = m.userData, L = IS_[u.is ?? 'satici'], uz = Math.hypot(cam.x - m.position.x, cam.z - m.position.z), yakin = u.is !== 'musteri' && uz < 6.5; u.yon0 ??= m.rotation.y; u.sn = (u.sn ?? rnd(0, 6)) - dt; if (yakin !== u.yakin) { u.yakin = yakin; u.sn = 0; u.ad = yakin ? -1 : 0; }
  if (u.sn <= 0) { if (yakin) { u.ad++; u.poz = u.ad === 0 ? 'wave' : u.ad % 3 === 2 ? 'idle_breathe' : 'talk'; u.sn = u.ad === 0 ? 2.4 : 5; } else { u.ad = ((u.ad ?? 0) + 1) % L.length; [u.poz, u.sn] = L[u.ad]; u.sn *= rnd(.8, 1.3); } }
  let h = u.yon0; if (yakin) { const d = Math.atan2(cam.x - m.position.x, cam.z - m.position.z) - h, k = Math.atan2(Math.sin(d), Math.cos(d)); h += Math.max(-.75, Math.min(.75, k)); } const f = h - m.rotation.y; m.rotation.y += Math.atan2(Math.sin(f), Math.cos(f)) * Math.min(1, dt * 3.5); }
/* pazarın yeri: ofisin önündeki taş avlu */
const PZ = [[3.4, 13.1], [7.05, 13.1], [10.7, 13.1]], SET = {x0: 1, x1: 13, z0: 10, z1: 15.5, list: []}; SOLID.sets.push(SET);
export function yoreKur(scene, {region, name, il}, snow) {
  const q = YORE[region] ?? YORE.Marmara, g = new T.Group(), can = []; zeminRenk(q.tas); scene.add(g); if (name === 'Merkez') name = il;
  { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'), h = '#' + q.renk[0].toString(16).padStart(6, '0'); x.fillStyle = h; x.fillRect(0, 0, 1024, 512); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fffaf0'; q.mal.forEach((ad, i) => { let z = 92; do { x.font = `800 ${z}px "Plus Jakarta Sans",sans-serif`; z -= 3; } while (x.measureText(ad).width > 960); x.fillText(ad, 512, i * 128 + 66); }); const PAD = JP ? `朝市  ${name} pazarı`.toLocaleUpperCase('tr') : NO ? 'FISKETORGET, BALIK PAZARI' : `${name} PAZARI`.toLocaleUpperCase('tr'); let z = 84; do { x.font = `800 ${z}px "Plus Jakarta Sans",sans-serif`; z -= 3; } while (x.measureText(PAD).width > 960); x.fillStyle = '#ffd98a'; x.fillText(PAD, 512, 450); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.MeshStandardMaterial({map: t, roughness: .7});
    const lv = (s, i, w, H, X, Y, Z) => { const p = new T.PlaneGeometry(w, H), u = p.attributes.uv; for (let k = 0; k < 4; k++) u.setY(k, 1 - (i + 1 - u.getY(k)) / 4); mesh(s, p, m, X, Y, Z).castShadow = false; };
    PZ.forEach(([X, Z], i) => { const s = new T.Group(); s.position.set(X, .2, Z); s.rotation.y = P; lv(s, i, 2.2, .28, 0, 2.5, 1.375); bx(s, M.darkwood, 2.28, .35, .03, 0, 2.5, 1.355); for (const a of [-.9, .9]) bx(s, M.darkwood, .035, .4, .03, a, 2.42, 1.33); g.add(s); });
    /* iki direk arasında pazarın adı ve ışıklar */ const s = new T.Group(); s.position.set(7.05, .2, 11.15); s.rotation.y = P; for (const a of [-1, 1]) bx(s, M.darkwood, .1, 3.5, .1, a * 5.5, 1.75, 0); for (const a of [-1.6, 1.6]) bx(s, cm(0x3a3d42), .02, .28, .02, a, 3.32, 0); bx(s, M.darkwood, 11, .05, .05, 0, 3.45, 0); lv(s, 3, 3.6, .45, 0, 2.98, .03); bx(s, cm(q.renk[0]), 3.7, .53, .04, 0, 2.98, 0); const u = new T.Shape(); u.moveTo(-.11, 0); u.lineTo(.11, 0); u.lineTo(0, -.24); const U = new T.ShapeGeometry(u); for (let i = 0; i < 30; i++) { const a = -5.3 + i * .3655; if (Math.abs(a) < 2) continue; mesh(s, U, cift(q.renk[i % 2]), a, 3.42, .03); } for (let i = 0; i < 16; i++) { const a = -5.2 + i * .69; mesh(s, new T.SphereGeometry(.045, 8, 6), M.lamp, a, 3.38, -.06).castShadow = false; } g.add(s); }
  birlestir(g); /* saksılar altmışar metrelik parçalarda durur, uzaktakinin çiçeği çizilmez */ const SK = new Map(); if (!JP) for (const a of AGAC) { const k = Math.floor(a[0] / 60); (SK.get(k) ?? SK.set(k, []).get(k)).push(a); } for (const [k, L] of SK) { const G = new T.Group(), x = k * 60 + 30; saksilar(G, q, snow, L); birlestir(G); g.add(G); ORMAN.push(p => { G.visible = Math.hypot(Math.max(0, Math.abs(p.x - x) - 30), p.z) < 85; }); } for (const o of g.children) o.updateMatrixWorld = () => {};
  let gitti = false; const tz = new T.Group(); tz.position.set(7.05, .2, 13.1); tz.rotation.y = P; g.add(tz); (DIS ? Promise.resolve(NO ? tezgahN() : tezgahJ()) : acikYukle(`./varlik/pazar/${PAZAR[region] ?? 'marmara'}.glb`)).then(k => { if (gitti) return odaBirak(k); tz.add(k); tz.updateMatrixWorld(true); k.traverse(o => { o.updateMatrixWorld = () => {}; }); }).catch(e => console.error('pazar', e));
  const [k1, ad, k2] = q.esnaf, kisi = (kim, x, z, r) => { const m = person({kim}); m.position.set(x, .2, z); m.rotation.y = r; g.add(m); can.push(m); return m; }, satici = kisi(k1, 7.05, 14.0, P), _yan = kisi(k2, 3.55, 14.0, P - .15), alici = kisi('Female_Adult_01', 11.3, 11.5, .3); alici.userData.is = 'musteri';
  SET.list.length = 0; for (const [X, Z] of PZ) { SET.list.push({x0: X - 1.46, x1: X + 1.46, y0: 0, y1: 1.25, z0: Z - .95, z1: Z + .75}); for (const a of [-1.46, 1.46]) SET.list.push({x0: X + a - .05, x1: X + a + .05, y0: 0, y1: 2.4, z0: Z - 1.35, z1: Z - 1.25}); } for (const a of [1.55, 12.55]) SET.list.push({x0: a - .07, x1: a + .07, y0: 0, y1: 3.6, z0: 11.08, z1: 11.22}); SET.list.push({x0: 11.05, x1: 11.55, y0: 0, y1: 1.7, z0: 11.25, z1: 11.75, canli: alici});
  let acik = true; void _yan;
  return {q, ad, satici, on: [7.05, 11.6], get acik() { return acik; }, adim(dt, saat, cam) { acik = saat > 7 && saat < 21.5; const uz = Math.hypot(cam.x - 7, cam.z - 13); for (const m of can) { m.visible = acik; if (!acik || uz > 70) continue; esnaf(m, dt, cam); m.userData.anim(dt, 0); } SET.list.at(-1).y1 = acik ? 1.7 : 0; }, remove() { gitti = true; scene.remove(g); odaBirak(tz); g.traverse(o => { if (o.isMesh && o.parent === g) o.geometry.dispose(); }); }};
}
/* --- yörenin sesi: martı, ağustos böceği, dere, rüzgâr, güvercin --- */
let cir = 0, cirT = 0; export function yoreSes(dt, region, deniz, saat, hava, yaz) {
  const gun = saat > 6.5 && saat < 19.5; if (hava) return;
  if (deniz && gun && Math.random() < dt * .09) { const n = 2 + (Math.random() * 3 | 0), f = rnd(1050, 1350), v = rnd(.012, .026); for (let i = 0; i < n; i++) { tone(f, .16, v, 'triangle', f * 1.38, i * .34); tone(f * 1.38, .16, v, 'triangle', f * .82, i * .34 + .13); } }
  if ((region === 'Ege' || region === 'Akdeniz') && yaz && gun && saat > 9) { if ((cirT -= dt) < 0) { cir = cir ? 0 : 1; cirT = cir ? rnd(5, 11) : rnd(3, 8); } if (cir && Math.random() < dt * 21) noiseHit(rnd(5200, 6100), .035, .016, 'bandpass', 9); }
  if ((region === 'İç Anadolu' || region === 'Doğu Anadolu') && Math.random() < dt * .16) noiseHit(rnd(260, 480), rnd(1.4, 2.6), .028, 'bandpass', 1.4);
  if (region === 'Güneydoğu' && gun && Math.random() < dt * .12) { const f = rnd(420, 480), v = .016; tone(f, .22, v, 'sine', f * .86); tone(f * .92, .42, v, 'sine', f * .8, .28); tone(f, .2, v, 'sine', f * .84, .78); }
  if (region === 'Karadeniz' && gun && Math.random() < dt * .1) { const f = rnd(2900, 4200); for (let i = 0; i < 6; i++) tone(f * (i % 2 ? 1.18 : 1), .05, .014, 'sine', f, i * .07); }
}
