/* ================= CEPHE: apartman duvarı, penceresi, kapısı, vitrini ve korkuluğu =================
   Her pencere tek bir düz karedir. Derinliği, çerçevesini, tülünü ve arkasındaki odayı gölgelendirici bakış açısına göre
   hesaplar: yakından içeri doğru girintili görünür, uzaktan titremez, binlercesi tek çizimde biter.
   Oda arkası yöntemi: J. van Dongen, "Interior Mapping" (2008). */
import {T, bekle} from './temel.js?v=98b26881';
export const GECE = {value: 0};
/* kare türleri */
export const K = {DUZ: 0, P2: 1, P3: 2, P1: 3, KAPIP: 4, FRANSIZ: 5, MERDIVEN: 6, VITRIN: 7, DUKKAN: 8, GIRIS: 9, KEPENK: 10, KAPALI: 12, KEMER: 13, PARAPET: 14, UZUN: 15, YATAY: 16, JKAPI: 17, KAFES: 18, GARAJ: 19, KEPENGI: 20, /* Norveç: küçük gözlü beyaz pencere, üç kanatlısı */ NPEN: 21, NPEN3: 22};
/* duvar kaplaması */
export const D = {SIVA: 0, MOZAIK: 1, TAS: 2, AHSAP: 3, TUGLA: 4, KESME: 5, PANEL: 6, BETON: 7, YALI: 8, METAL: 9, TUGLAMSI: 10, KARO: 11, ESKITAHTA: 12, OLUKLU: 13, /* Norveç: dikey çıtalı tahta, yatay boyalı tahta */ DIKEY: 14, YATAYT: 15}; /* 8 ve sonrası Japon evleri: bindirme yalı baskısı, dikey metal, taş desenli yalı, cephe karosu, eski tahta, oluklu sac */
export const B = {UST: 1, SOL: 2, SAG: 4, SOVE: 8, BANT: 16, KOYU: 32, PANCUR: 64, PARMAK: 128};
const L = new T.TextureLoader(), al = (ad, srgb, tekrar = 1) => { let ok; bekle.push(new Promise(r => { ok = r; })); const d = L.load(`./varlik/doku/${ad}.webp`, ok, undefined, ok); if (tekrar) d.wrapS = d.wrapT = T.RepeatWrapping; d.anisotropy = 4; if (srgb) d.colorSpace = T.SRGBColorSpace; return d; };
let UN = null; const un = () => UN ??= {uOda: {value: al('odalar', 1, 0)}, uSv: {value: al('plaster_c')}, uSn: {value: al('plaster_n')}, uGr: {value: al('gurultu')}, uGece: GECE};

const ORTAK = `
float h1(float p) { p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float ara(float x, float a, float b, float f) { return clamp((x - a) / f + .5, 0., 1.) * clamp((b - x) / f + .5, 0., 1.); }
/* T aralıkla dizilen w kalınlığında çizgiler; uzakta ortalamasına döner, titremez */
float cizgi(float x, float t, float w, float f) { float d = abs(fract(x / t + .5) - .5) * t; return mix(1. - smoothstep(max(0., w * .5 - f * .6), w * .5 + f * .6, d), w / t, clamp(f / t * 2. - .4, 0., 1.)); }
`;
const VS = `attribute vec2 aU; attribute vec4 aM; attribute vec4 aK; attribute vec4 aR; attribute vec4 aA;
varying vec2 vU; varying float vYer; flat varying vec4 vM; flat varying vec4 vK; flat varying vec4 vR; flat varying vec4 vA;
`;
const FS = `varying vec2 vU; varying float vYer; flat varying vec4 vM; flat varying vec4 vK; flat varying vec4 vR; flat varying vec4 vA;
uniform sampler2D uOda, uSv, uSn, uGr; uniform float uGece;
${ORTAK}
vec3 cN, cT, cY, cEm; vec4 gDel; vec3 gVur; float gIc, cRo, cMe, cSp; vec2 cF;
/* kaplama derzi: s taş ölçüsü, kay satır kayması. no: taşın kimliği */
float derz(vec2 p, vec2 s, float kay, float w, vec2 f, out vec2 no) { float r = floor(p.y / s.y), x = p.x / s.x + kay * mod(r, 2.); no = vec2(floor(x), r); vec2 q = vec2(fract(x), fract(p.y / s.y)) * s, e = min(q, s - q); vec2 k = 1. - smoothstep(vec2(w) - f * .5, vec2(w) + f * .5 + .0005, e); vec2 g = min(vec2(1.), 2. * w / max(f, vec2(1e-4))); return max(k.x * g.x, k.y * g.y); }
vec3 oda(vec2 p, vec3 v, float en, float sat, float sut) { /* perspektif resim: arka duvar resmin ortadaki yarısı */
 vec3 q = vec3(p.x / en, (p.y - 1.36) / 1.36, -1.), d = vec3(v.x / en, v.y / 1.36, -v.z / 2.1); vec3 k = abs(1. / d) - q / d; q += d * min(min(k.x, k.y), k.z); float s = 1. / (1. + clamp(q.z * .5 + .5, 0., 1.)); vec2 u = clamp(q.xy * s * .5 + .5, .015, .985);
 return textureLod(uOda, vec2(sut + u.x, 3. - sat + u.y) * .25, clamp(log2(sqrt(cF.x * cF.y) * 70.), 0., 4.)).rgb; }
vec3 cephe() {
 cN = normalize(vNormal); cY = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); cEm = vec3(0.); cRo = .93; cMe = 0.; cSp = .04; gIc = 0.; gDel = vec4(0.); gVur = vec3(0.);
 vec3 renk = vR.rgb * vR.rgb, aks = vA.rgb * vA.rgb; float yas = vA.a; int k = int(vK.x + .5), mt = int(mod(vK.z + .5, 16.)), cer = int(vK.z + .5) / 16, bit = int(vK.w + .5);
 vec3 nd = abs(dot(cN, cY)) > .7 ? vec3(0.) : normalize(cross(cY, cN)); cT = nd; bool yatik = dot(nd, nd) < .5;
 vec2 f = max(fwidth(vU), vec2(1e-4)); cF = f; float fm = max(f.x, f.y), W = vM.z, H = vM.w, toh = vK.y;
 vec2 p = vec2(vU.x - vM.x, vU.y - vM.y); if (k == 0) p.y = mod(p.y, H);
 vec4 gb = texture2D(uGr, vU * .043), ga = texture2D(uGr, vec2(vU.x * .31, vU.y * .017)); float nb = gb.g + (gb.r - .42) * .6, ns = ga.g;
 /* --- duvar --- */
 vec3 d = renk; vec2 no; vec3 nx = vec3(0.); float dz;
 if (yatik) { d *= .8 + .4 * nb; }
 else if (mt == 0 || mt == 7) { float y = clamp(1.4 - fm * 40., 0., 1.); if (y > 0.) d *= mix(1., texture2D(uSv, vU / 1.9).g / .827, .9 * y); if (y > 0.) nx = (texture2D(uSn, vU / 1.3).xyz * 2. - 1.) * y * (mt == 7 ? 2.2 : 1.5); if (mt == 7) d *= .82 + .4 * gb.b * nb * 1.6; }
 else if (mt == 1) { dz = derz(vU, vec2(.026), 0., .0016, f, no); d *= 1. - dz * .3; float y = clamp(1.3 - fm * 60., 0., 1.); d *= 1. + (h1(no.x * 1.7 + no.y * 57.3) - .5) * .34 * y; vec2 n2; derz(vU, vec2(.31), 0., .001, f, n2); d *= 1. + (h1(n2.x * 3.1 + n2.y * 17.7) - .5) * .09; cRo = .42; }
 else if (mt == 2) { dz = derz(vU, vec2(.82, .46), .5, .003, f, no); float r = h1(no.x * 5.3 + no.y * 31.7); d *= (.9 + r * .2) * (1. - dz * .5); d *= .86 + .3 * texture2D(uGr, vU * vec2(.5, .23) + r).b; cRo = .34; }
 else if (mt == 3) { dz = derz(vU.yx, vec2(2.7, .165), .37, .005, f.yx, no); float r = h1(no.x * 5.3 + no.y * 13.7); d *= (.8 + r * .36) * (1. - dz * .72) * (.8 + .42 * texture2D(uGr, vec2(vU.x * 6.1 + r * 3., vU.y * .31)).g); cRo = .62; }
 else if (mt == 4) { dz = derz(vU, vec2(.235, .073), .5, .0055, f, no); float r = h1(no.x * 5.3 + no.y * 31.7); d *= .74 + r * .5; d = mix(d, vec3(.5, .47, .43), dz * .8); }
 else if (mt == 5) { dz = derz(vU, vec2(.68, .36), .43, .006, f, no); float r = h1(no.x * 5.3 + no.y * 31.7), r2 = h1(no.x * 2.3 + no.y * 11.7); d *= .84 + r * .28; d = mix(d, d * vec3(1.05, .93, .78), r2 * .6); d *= .78 + .42 * texture2D(uGr, vU * .9 + r).g; d *= 1. - dz * .45; nx = vec3(r - .5, r2 - .5, 0.) * .12; }
 else if (mt == 6) { dz = derz(vU, vec2(1.18, .74), 0., .009, f, no); d *= (.97 + .06 * h1(no.x * 5.3 + no.y * 31.7)) * (1. - dz * .72); cRo = .42; cMe = .25; }
 else if (mt == 8) { float y = clamp(1.5 - f.y * 26., 0., 1.), r = vU.y / .152, t = fract(r), pn = floor(vU.x / 3.03 + .37 * mod(floor(r), 2.)); d *= 1. - .5 * (1. - smoothstep(.0, .1 + f.y * 5., t)) * mix(.35, 1., y); d *= 1. + .07 * (t - .5) * y; d *= .95 + .1 * h1(floor(r) * 3.1 + pn * 7.7) * y; d *= 1. - .45 * cizgi(vU.x, 3.03, .008, f.x); d *= .93 + .14 * texture2D(uGr, vec2(vU.x * .9, vU.y * 6.5)).b; nx = vec3(0., (.5 - t) * .22 * y, 0.); cRo = .68; }
 else if (mt == 9) { float y = clamp(1.5 - f.x * 14., 0., 1.), t = fract(vU.x / .3), a = smoothstep(.0, .08, t) * smoothstep(.42, .34, t); d *= mix(.9, .74 + .3 * a, y); d *= .96 + .08 * nb; nx = vec3((smoothstep(.0, .05, t) - smoothstep(.05, .1, t) - smoothstep(.33, .38, t) + smoothstep(.38, .43, t)) * -.7 * y, 0., 0.); cRo = .42; cMe = .35; }
 else if (mt == 10) { dz = derz(vU, vec2(.303, .0757), .5, .0042, f, no); float r = h1(no.x * 5.3 + no.y * 31.7), y = clamp(1.4 - fm * 24., 0., 1.); d *= mix(1., .82 + r * .34, y); d *= 1. - dz * .42; d *= 1. - .4 * max(cizgi(vU.x, 3.03, .008, f.x), cizgi(vU.y, .455, .006, f.y)); nx = vec3(r - .5, h1(r * 91.) - .5, 0.) * .1 * y; cRo = .72; }
 else if (mt == 11) { dz = derz(vU, vec2(.1, .05), 0., .0032, f, no); float r = h1(no.x * 1.7 + no.y * 57.3), y = clamp(1.4 - fm * 34., 0., 1.); d *= 1. + (r - .5) * .2 * y; vec2 n2; derz(vU, vec2(.6, .3), 0., .001, f, n2); d *= 1. + (h1(n2.x * 3.1 + n2.y * 17.7) - .5) * .06; d = mix(d, d * .6 + .06, dz * .7); nx = vec3(r - .5, h1(r * 71.) - .5, 0.) * .035 * y; cRo = .24; }
 else if (mt == 12) { dz = derz(vU, vec2(.182, 2.4), .0, .006, f, no); float r = h1(no.x * 5.3 + no.y * 13.7); d *= (.7 + r * .5) * (1. - dz * .75) * (.72 + .55 * texture2D(uGr, vec2(vU.y * .31 + r * 3., vU.x * 6.1)).g); d *= 1. - .5 * cizgi(vU.y, .78, .03, f.y); cRo = .85; }
 else if (mt == 13) { float y = clamp(1.5 - f.x * 24., 0., 1.), a = vU.x / .076 * 6.2832; d *= mix(.84, .7 + .3 * (sin(a) * .5 + .5), y); d = mix(d, vec3(.2, .085, .035), smoothstep(.52, .8, ns + (1.2 - min(vYer, 3.)) * .12) * yas * .9); nx = vec3(cos(a) * .55 * y, 0., 0.); cRo = .6; cMe = .2; }
 else if (mt == 14) { float y = clamp(1.5 - f.x * 15., 0., 1.), t = fract(vU.x / .15), a = smoothstep(.29, .33, t) * (1. - smoothstep(.67, .71, t)), e = smoothstep(.25, .30, t) * (1. - smoothstep(.30, .35, t)) + smoothstep(.65, .70, t) * (1. - smoothstep(.70, .75, t)); d *= mix(.93, .87 + .13 * a, y) * (1. - .46 * e * y); d *= .92 + .16 * texture2D(uGr, vec2(vU.x * 6.3, vU.y * .8)).b; d *= .96 + .08 * h1(floor(vU.x / .15) * 3.7) * y; nx = vec3((smoothstep(.65, .69, t) * (1. - smoothstep(.69, .75, t)) - smoothstep(.25, .31, t) * (1. - smoothstep(.31, .35, t))) * .5 * y, 0., 0.); cRo = .62; }
 else if (mt == 15) { float y = clamp(1.5 - f.y * 24., 0., 1.), r = vU.y / .148, t = fract(r), pn = floor(vU.x / 3.9 + .41 * mod(floor(r), 5.)); d *= 1. - .44 * (1. - smoothstep(.0, .09 + f.y * 5., t)) * mix(.35, 1., y); d *= .93 + .07 * smoothstep(0., .5, t); d *= .96 + .08 * h1(floor(r) * 3.1 + pn * 7.7) * y; d *= .92 + .16 * texture2D(uGr, vec2(vU.x * .8, vU.y * 6.3)).b; nx = vec3(0., (.5 - t) * .15 * y, 0.); cRo = .62; }
 float ao = 1., golge = 1.;
 if (!yatik) {
  if ((bit & 16) != 0) { float b = ara(p.y, -.01, .27, f.y); d = mix(d, aks * (.9 + .2 * nb), b); d *= 1. - .5 * ara(p.y, .27, .285, f.y) * min(1., .015 / f.y); d *= 1. - .34 * smoothstep(2.86, 3., p.y); }
  else if (mt == 0 && k != 14) d *= 1. - .22 * ara(p.y, .0, .014, f.y) * min(1., .014 / f.y);
  /* yaş: yağmur akıntısı, dipteki sıçrama, solma */
  d *= 1. - yas * .34 * smoothstep(.5, .78, ns) * (.4 + nb); d *= mix(1., .8 + .4 * nb, .35 + yas * .5); d = mix(d, vec3(dot(d, vec3(.3, .6, .1))) * vec3(1.02, 1., .95), yas * .16);
  d *= 1. - (.14 + .26 * yas) * smoothstep(1.15, .0, vYer + (nb - .5) * .8);
  if ((bit & 1) != 0) ao *= 1. - .5 * exp(-(H - p.y) / .62); if ((bit & 2) != 0) ao *= 1. - .4 * exp(-(p.x + W) / .5); if ((bit & 4) != 0) ao *= 1. - .4 * exp(-(W - p.x) / .5); ao *= 1. - .34 * exp(-max(vYer, 0.) / .3);
 }
 vec3 n = normalize(cN + cT * nx.x + cY * nx.y);
 if (k == 0 || k == 14 || yatik) { cN = n; if ((bit & 32) != 0) d = mix(d, vec3(.5, .48, .45), .55) * .6; return d * ao; }

 /* --- açıklık --- */
 float hw = 0., y0 = .9, y1 = 2.36, dr = .17, np = 2., th = .062, alt = 0., ust = 0., tur = 0.; /* tur 0 ev, 1 dükkân, 2 giriş, 3 merdiven, 4 kepenk, 5 kapalı balkon */
 if (k == 1) { hw = .78; } else if (k == 2) { hw = 1.14; y0 = .74; np = 3.; } else if (k == 3) { hw = .36; y0 = 1.34; np = 1.; } else if (k == 4) { hw = 1.02; y0 = .06; np = 3.; } else if (k == 5) { hw = .82; y0 = .1; y1 = 2.44; }
 else if (k == 6) { hw = .52; y0 = .3; y1 = 2.72; ust = .8; tur = 3.; } else if (k == 7) { hw = W - .13; y0 = .1; y1 = 2.72; dr = .2; np = max(1., floor(hw / .78 + .5)); alt = .32; ust = .46; tur = 1.; th = .05; } else if (k == 8) { hw = W - .13; y0 = .1; y1 = 2.72; dr = .2; np = max(2., floor(hw / .52 + .5)); ust = .46; tur = 1.; th = .05; }
 else if (k == 9) { hw = .92; y0 = .06; y1 = 2.52; dr = .3; ust = .42; tur = 2.; th = .075; } else if (k == 10) { hw = W - .13; y0 = .04; y1 = 2.74; dr = .16; tur = 4.; } else if (k == 12) { hw = W - .03; y0 = .96; y1 = 2.76; dr = .05; np = max(2., floor(hw / .42 + .5)); th = .034; ust = .0; tur = 5.; } else if (k == 13) { hw = .55; y0 = .8; y1 = 2.5; dr = .3; } else if (k == 15) { hw = .46; y0 = .5; np = 1.; }
 if (k == 16) { hw = .8; y0 = 1.74; y1 = 2.2; np = 1.; dr = .09; } else if (k == 17) { hw = .47; y0 = .1; y1 = 2.4; dr = .1; tur = 6.; } else if (k == 18) { hw = .88; y0 = .1; y1 = 2.16; dr = .12; np = 2.; tur = 7.; } else if (k == 19) { hw = W - .22; y0 = 0.; y1 = 2.42; dr = .3; tur = 8.; } else if (k == 20) { hw = 1.16; y0 = .5; y1 = 2.3; dr = .05; tur = 9.; } else if (k == 21) { hw = .5; y0 = .84; y1 = 2.3; np = 2.; th = .03; dr = .08; } else if (k == 22) { hw = 1.02; y0 = .7; y1 = 2.34; np = 4.; th = .03; dr = .08; }
 hw = min(hw, W - .12 * step(tur, 3.5)); gDel = vec4(-hw, hw, y0, y1); vec2 q0 = vec2(-hw, y0), bo = vec2(hw * 2., y1 - y0);
 float dx = abs(p.x) - hw;
 if ((tur < .5 && k != 16) || tur == 3.) {
  /* pancur */ if ((bit & 64) != 0) { float s = ara(dx, .07, .07 + hw * .92, f.x) * ara(p.y, y0 - .02, y1 + .02, f.y); vec3 pr = aks * (.62 + .5 * cizgi(p.y, .062, .03, f.y)); float ke = ara(dx, .13, .01 + hw * .92, f.x) * ara(p.y, y0 + .05, y1 - .05, f.y); pr = mix(aks, pr, ke); d = mix(d, pr, s); cRo = mix(cRo, .55, s); d *= 1. - .3 * ara(p.y, y0 - .07, y0 - .02, f.y) * step(.07, dx) * step(dx, .07 + hw * .92); }
  /* söve */ if ((bit & 8) != 0) { float s = ara(dx, -1e3, .115, f.x) * ara(p.y, y0 - .02, y1 + .115, f.y); vec3 so = aks * (.93 + .14 * nb); so *= 1. - .22 * ara(dx, .09, .115, f.x) * min(1., .025 / f.x); so *= 1. + .12 * ara(p.y, y1 + .09, y1 + .115, f.y); float gl = ara(dx, -1e3, .14, f.x) * ara(p.y, y0 - .02, y1 + .115, f.y) * (1. - s); d *= 1. - gl * .3; d = mix(d, so, s); }
  /* denizlik ve altındaki akıntı */ float dl = ara(dx, -1e3, .07, f.x), sy = y0 - .052; d = mix(d, vec3(.56, .54, .5) * (.85 + .3 * gb.b), dl * ara(p.y, sy, y0 + .01, f.y)); if (k != 5) { d *= 1. - .42 * dl * smoothstep(sy - .1, sy, p.y) * step(p.y, sy); float ak = clamp(1. - (sy - p.y) / 1.25, 0., 1.) * step(p.y, sy) * dl; d *= 1. - ak * (.06 + yas * .2) * (.35 + .5 * smoothstep(.3, .7, ns) + 1.5 * exp(-abs(dx + .01) * 22.)); }
 }
 float ic = ara(p.x, -hw, hw, f.x) * ara(p.y, y0, y1, f.y); if (k == 13) { float r = hw, c = y1 - r; if (p.y > c) ic *= clamp((r - length(vec2(p.x, p.y - c))) / fm + .5, 0., 1.); float e = p.y > c ? length(vec2(p.x, p.y - c)) - r : dx; float s = ara(e, 0., .16, fm) * step(y0, p.y); d = mix(d, aks * (.86 + .24 * gb.b), s); d *= 1. - .3 * ara(e, .16, .175, fm) * min(1., .015 / fm) * step(y0, p.y); }
 if (ic <= 0.) { cN = n; return d * ao; }
 vec3 v = vec3(dot(-vViewPosition, cT), dot(-vViewPosition, cY), dot(-vViewPosition, cN)); float iz = 1. / max(-v.z, 1e-3); vec2 pc = clamp(p, gDel.xz, gDel.yw), eg = v.xy * iz, q = pc + eg * dr; v = normalize(v);
 vec3 R; vec3 rn = cN; float ro = .5, me = 0., sp = .04; vec3 em = vec3(0.); float gd = dr;
 /* girintinin yan yüzleri */
 vec2 tt = vec2(q.x > hw ? (hw - pc.x) / (q.x - pc.x) : q.x < -hw ? (-hw - pc.x) / (q.x - pc.x) : 9., q.y > y1 ? (y1 - pc.y) / (q.y - pc.y) : q.y < y0 ? (y0 - pc.y) / (q.y - pc.y) : 9.); float t = min(tt.x, tt.y); vec2 vur = q;
 bool yan = t < 1.; if (yan) { vur = pc + (q - pc) * t; gd = dr * t; if (tt.x < tt.y) { rn = -sign(q.x) * cT; R = ((bit & 8) != 0 && tur < .5 ? aks : renk) * .92; } else { rn = -sign(q.y - y0) * cY; R = q.y < y0 ? vec3(.5, .48, .45) : renk * .8; } R *= 1. - .3 * t; ro = .85; if (tur == 1. || tur == 4.) R = mix(R, vec3(.12), .5); }
 else if (tur == 6.) { /* giriş kapısı: renkli kanat, dikey cam şerit, uzun kol */ vec2 r = q - q0; R = aks * (.86 + .2 * texture2D(uGr, vec2(r.y * .3 + toh, r.x * 5.)).g) * (1. - .35 * cizgi(r.x, .188, .006, f.x)); float c = ara(r.x, .13, .2, f.x) * ara(r.y, .35, 2., f.y), kl = ara(r.x, .8, .835, f.x) * ara(r.y, .55, 1.5, f.y); R = mix(R, vec3(.05, .06, .065), c); em = vec3(1., .78, .5) * c * uGece * .9; R = mix(R, vec3(.55), kl); ro = mix(.45, .1, c); me = kl * .7; sp = mix(.04, .12, c); float e = min(min(r.x, bo.x - r.x), bo.y - r.y); R = mix(vec3(.1, .1, .105), R, smoothstep(.04, .045 + fm, e)); }
 else if (tur == 7.) { /* eski evin sürgülü kafesli kapısı ve penceresi: buzlu camın önünde ince çıtalar */ vec2 r = q - q0; float pw = bo.x / np, a = mod(r.x, pw), e = min(min(a, pw - a), min(r.y, bo.y - r.y)), yn = step(h1(toh * 1.7), uGece * .6); vec3 cm = vec3(.42, .43, .4) * (.8 + .3 * nb); em = vec3(1.15, .85, .52) * yn * .55; R = cm; float ct = max(cizgi(r.x, .052, .017, f.x), cizgi(r.y, .5, .022, f.y)); vec3 ah = aks * (.8 + .3 * ns); ct = max(ct, 1. - smoothstep(.045, .05 + fm, e)); ct = max(ct, step(r.y, .32)); R = mix(R, ah, ct); em *= 1. - ct; ro = mix(.3, .75, ct); }
 else if (tur == 8.) { /* ev altı garaj: ışını kutunun duvarına kadar izler */ vec3 g0 = vec3(p.x / hw, (p.y - 1.21) / 1.21, -1.), dd = vec3(v.x / hw, v.y / 1.21, -v.z / 2.6); vec3 kk = abs(1. / dd) - g0 / dd; float tt2 = min(min(kk.x, kk.y), kk.z); vec3 g1 = g0 + dd * tt2; float de = clamp(g1.z * .5 + .5, 0., 1.); R = kk.y < min(kk.x, kk.z) ? (dd.y > 0. ? vec3(.34, .34, .33) : vec3(.3, .29, .27)) : vec3(.42, .42, .4); R *= mix(.75, .13, sqrt(de)) * (.85 + .3 * nb); if (kk.z < min(kk.x, kk.y)) { float raf = ara(g1.x, -.75, .1, .02) * step(.5, fract(g1.y * 2.1)) * .5; R = mix(R, vec3(.16, .11, .07), raf); } em = vec3(1., .9, .7) * uGece * .14 * (1. - de * .6); ro = .9; }
 else if (tur == 9.) { /* kapalı fırtına kepengi: düz sac kanatlar */ vec2 r = q - q0; R = aks * (.72 + .3 * smoothstep(.1, .5, abs(fract(r.y / .11) - .5) * 2.)) * (.9 + .2 * nb); R *= 1. - .5 * cizgi(r.x, .58, .012, f.x); R = mix(vec3(.3), R, smoothstep(.03, .035 + fm, min(min(r.x, bo.x - r.x), min(r.y, bo.y - r.y)))); ro = .5; me = .25; }
 else if (tur == 4.) { /* kepenk */ float s = fract(q.y / .085); R = aks * (.55 + .5 * smoothstep(0., .35, s) * smoothstep(1., .8, s)) * (.85 + .3 * nb); R = mix(R, aks * .82, clamp(f.y / .085 * 2. - .5, 0., 1.)); rn = normalize(cN + cY * (s - .5) * .7 * clamp(1.4 - f.y * 20., 0., 1.)); ro = .45; me = .35; }
 else { /* doğrama ve cam */
  vec2 r = q - q0; float pw = bo.x / np, no2 = floor(clamp(r.x / pw, 0., np - .01)), a = r.x - no2 * pw, lo = alt, hi = bo.y - ust; if (r.y > hi) { lo = hi; hi = bo.y; } if (k > 20) { /* kayıtlar: üstte kısa göz, altta iki göz */ float tr = bo.y * .68, mr = bo.y * .34; if (r.y > tr) lo = tr; else if (r.y > mr) { lo = mr; hi = tr; } else hi = mr; } if (k == 4 && no2 > .5) lo = r.y > .78 ? .78 : 0.; bool pano = (alt > 0. && r.y < alt) || (k == 4 && no2 > .5 && r.y < .78);
  if (pano) { lo = 0.; hi = k == 4 ? .78 : alt; } float e = min(min(a, pw - a), min(r.y - lo, hi - r.y)), g = smoothstep(th - fm * .55, th + fm * .55, e);
  vec3 cr = cer == 0 ? vec3(.78, .79, .78) : cer == 1 ? vec3(.17, .085, .045) : cer == 2 ? vec3(.055, .06, .068) : cer == 3 ? vec3(.36, .37, .38) : vec3(.5, .35, .2); float yk = clamp(1.5 - fm * 60., 0., 1.); cr *= 1. - .55 * yk * (1. - smoothstep(.0015, .004 + fm, e)); cr *= 1. - .35 * yk * ara(e, th - .012, th + .004, fm); ro = cer == 3 ? .35 : .38; me = cer == 3 ? .5 : 0.;
  vec2 tk = floor(vM.xy * 20. + .5) / 20.; toh = floor(toh + .5); float s1 = h1(toh * 7.31 + tk.x * 3.7 + tk.y * 1.9), s2 = h1(toh * 3.17 + tk.x * 9.1 + tk.y * 5.3), s3 = h1(s1 * 91.7 + no2 * 5.1 + 3.), s4 = h1(s2 * 37.9 + 11.);
  if (pano) { R = mix(cr, cr * .92, g); }
  else {
   vec3 ng = normalize(cN + cT * ((s3 - .5) * .022 + sin(q.y * 2.3 + s3 * 9.) * .0035) + cY * ((h1(s3 * 51.) - .5) * .018 + sin(q.x * 3.1 + s3 * 7.) * .003));
   vec3 gd2 = vec3(.012, .015, .017), pe; float gun = 1. - uGece;
   if (tur == 1.) { float dn = floor(toh / 16.); pe = oda(vec2(q.x, q.y), v, max(hw + .12, 1.2), 2. + floor(dn / 4.), mod(dn, 4.)); float ac = step(uGece * .3, s4); pe *= pe * .55 + .5; em = pe * mix(.27, .74 * ac + .03, uGece); }
   else if (tur == 2.) { pe = oda(q, v, 1.15, 1., 3.); em = pe * mix(.12, .75, uGece) * mix(vec3(1.), vec3(1.15, .95, .7), uGece); }
   else { float yan2 = step(s1, uGece * .62) * step(.02, uGece); vec3 lam = mix(vec3(1.2, .92, .6), vec3(.95, 1., 1.08), step(.78, s3)); vec2 c = q + eg * .1 - vec2(0., y0);
    float on = floor(s2 * 8.); 
    float am = clamp(1.25 - f.x * 11., 0., 1.), kv = sin(c.x * 34. + sin(c.x * 7. + s1 * 20.) * 1.7 + sin(c.y * .9 + s1 * 9.) * .5) * .5 + .5; float tul = 0.; vec3 tc = vec3(.62, .61, .575) * mix(.84, .7 + .3 * kv, am);
    if (tur == 5.) { float st = h1(s1 * 17. + no2 * 3.3); tul = st < .3 ? .0 : .82; if (st > .72) { tc = vec3(.5, .46, .38) * (.94 + .06 * cizgi(c.y, .06, .02, f.y)); tul = step(c.y, bo.y) * step(bo.y * (1. - h1(st * 40.)) , c.y) * .96; } }
    else if (tur == 3. || k == 16) { tul = .8; tc = vec3(.42, .46, .46); }
    else if (s4 < .56) { tul = .8; } else if (s4 < .74) { /* stor */ float al2 = bo.y * mix(.1, .62, s3); al2 = bo.y * mix(.1, .62, h1(s4 * 99.)); float s = smoothstep(al2 - f.y, al2 + f.y, c.y); tul = max(.0, s * .97); tc = mix(vec3(.56, .52, .44), vec3(.38, .4, .42), step(.65, s2)); } else if (s4 < .86) tul = .0; else tul = .72;
    vec3 yi = tc * tul; float per = step(.52, h1(s1 * 77.)); if (tur < .5 && per > 0. && k != 3) { float gn = bo.x * mix(.12, .24, s2), ke = 1. - smoothstep(gn - f.x, gn + f.x, min(c.x + hw, hw - c.x) + sin(c.y * 1.4) * .02); vec3 prn = s1 < .3 ? vec3(.36, .3, .22) : s1 < .5 ? vec3(.2, .07, .06) : s1 < .72 ? vec3(.24, .26, .27) : vec3(.15, .2, .17); float k2 = sin(c.x * 58. + sin(c.x * 11.) * 1.3) * .5 + .5; yi = mix(yi, prn * mix(.82, .6 + .5 * k2, am), ke); tul = mix(tul, 1., ke); }
    yi *= .62 + .38 * smoothstep(1.9, .9, c.y / bo.y * 1.6); gd2 += yi * .8; vec3 oe = vec3(0.); if (tul < .95 && (fm < .05 || yan2 > 0.)) oe = oda(q, v, max(W, 1.35), floor(on / 4.), mod(on, 4.)) * (gun * .1 + yan2 * 1.35 * lam); em = oe * (1. - tul) + yi * yan2 * lam * .85; if (tur == 3.) em = tc * lam * step(s4, .8) * uGece * .5; }
   float kir = .02 + .05 * yas; gd2 += kir * vec3(.5, .47, .42) * (.5 + ns); rn = normalize(mix(cN, ng, g)); R = mix(cr, gd2, g); em *= g; ro = mix(ro, .045, g); me *= 1. - g; sp = mix(.04, .13, g);
  }
  /* girintinin dibi köşelerde koyulaşır */ vec2 k3 = min(r, bo - r); R *= 1. - .34 * exp(-k3.y / .09) * step(r.y, bo.y) - .22 * exp(-k3.x / .08);
 }
 gVur = vec3(vur, gd); gIc = ic;
 /* parmaklık */ if ((bit & 128) != 0) { float c = max(cizgi(p.x, .125, .016, f.x), max(cizgi(p.y - y0 - .16, .52, .022, f.y), 0.)); c *= ara(p.x, -hw, hw, f.x) * ara(p.y, y0, y1, f.y); vec3 pr = s_(vR.a) ; R = mix(R, pr, c); ro = mix(ro, .5, c); sp = mix(sp, .04, c); em *= 1. - c; }
 float iao = mix(1., .72 + .28 * ao, 1.); cN = normalize(mix(n, rn, ic)); cRo = mix(cRo, ro, ic); cMe = mix(cMe, me, ic); cSp = mix(.04, sp, ic); cEm = em * ic;
 return mix(d * ao, R * iao, ic);
}
/* pencerenin girintisine düşen güneş gölgesi */
float cepheGolge(vec3 l) { if (gIc < .01) return 1.; float z = dot(l, normalize(vNormal)); if (z < .02) return 1. - gIc; vec2 s = gVur.xy + vec2(dot(l, cT), dot(l, cY)) / z * gVur.z; float f = .012 + gVur.z * .06; return mix(1., ara(s.x, gDel.x, gDel.y, f) * ara(s.y, gDel.z, gDel.w, f), gIc); }
`.replace('s_(vR.a)', 'mix(vec3(.02), vec3(.6), step(.5, vR.a))');

/* düz değişken Windows'ta köşe sırası uymazsa çok yavaş taklit edilir (karede 60 ms). Sıra ekran kartınınkine çevrilir; çevrilemiyorsa düz değişken hiç kullanılmaz */
let duz = true; export const cepheHazir = gl => { const e = gl.getContext().getExtension('WEBGL_provoking_vertex'); if (e) e.provokingVertexWEBGL(e.FIRST_VERTEX_CONVENTION_WEBGL); duz = !!e; };
const yama = (m, tur) => { m.onBeforeCompile = s => {
  Object.assign(s.uniforms, un()); s.vertexShader = VS + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvU = aU; vM = aM; vK = aK; vR = aR; vA = aA; vYer = (modelMatrix * vec4(position, 1.)).y;');
  if (tur === 'cephe') s.fragmentShader = s.fragmentShader.replace('void main() {', FS + 'void main() {').replace('#include <map_fragment>', 'diffuseColor.rgb = cephe();').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = cRo;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = cMe;').replace('#include <normal_fragment_maps>', 'normal = cN;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = cEm;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor = mix(vec3(cSp), diffuseColor.rgb, metalnessFactor); material.specularF90 = 1.;')
    .replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace(/(#if NUM_DIR_LIGHT_SHADOWS != 4 \|\| UNROLLED_LOOP_INDEX > 3\n)/, '$1 directLight.color *= cepheGolge(directLight.direction);\n'));
  else s.fragmentShader = `varying vec2 vU; varying float vYer; flat varying vec4 vM; flat varying vec4 vK; flat varying vec4 vR; flat varying vec4 vA;\n${ORTAK}\n` + s.fragmentShader.replace('#include <map_fragment>', `{ vec2 f = max(fwidth(vU), vec2(1e-4)), p = vU - vM.xy; float W = vM.z, H = vM.w, a = 0.; int k = int(vK.x + .5); vec3 r = vR.rgb * vR.rgb; 
   float ku = max(ara(p.y, H - .045, H, f.y), ara(p.y, .06, .085, f.y)), di = max(cizgi(p.x, max(1., W * 2. / max(1., floor(W * 2. / 1.15 + .5))), .035, f.x), 0.);
   if (k == 0) a = max(max(cizgi(p.x, .115, .015, f.x) * step(.07, p.y), ku), di);
   else if (k == 1) a = max(max(cizgi(p.y - .1, .165, .022, f.y), di), ku);
   else if (k == 2) { a = max(max(ku, di), 0.); float fr = 1. - abs(dot(normalize(vViewPosition), normalize(vNormal))); fr *= fr * fr; vec3 c = mix(vec3(.2, .26, .27), vec3(.42, .52, .62), fr); r = mix(c, r, a); a = max(a, mix(.3, .72, fr)); }
   else { float x = mod(p.x + .17, .34) - .17, y = p.y - H * .52; float h = length(vec2(x, y)) - .1, h2 = length(vec2(x, abs(y) - .24)) - .055; a = max(max(cizgi(p.x + .17, .34, .016, f.x) * step(.07, p.y), ku), max(1. - smoothstep(.006, .008 + f.x, abs(h)), 1. - smoothstep(.006, .008 + f.x, abs(h2)))); a = mix(a, .2, clamp(f.x * 9. - .4, 0., 1.)); }
   diffuseColor = vec4(r, clamp(a, 0., 1.)); if (a < .01) discard; }`); if (!duz) for (const k of ['vertexShader', 'fragmentShader']) s[k] = s[k].replaceAll('flat varying', 'varying'); };
  m.customProgramCacheKey = () => 'cephe-' + tur; m.userData.canli = 1; return m; };
let CM = null, KM = null;
export const cepheM = () => CM ??= yama(new T.MeshStandardMaterial({color: 0xffffff}), 'cephe');
export const korkulukM = () => KM ??= yama(new T.MeshLambertMaterial({color: 0xffffff, transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true}), 'korkuluk');

/* --- kare yığını: dört köşe, sıkı paketlenmiş bilgiler --- */
const S = v => Math.max(0, Math.min(255, Math.round(Math.sqrt(Math.max(0, v)) * 255)));
export class Kare { constructor(n = 512) { this.n = 0; this.ac(n); }
  ac(n) { const e = this, y = (T0, k) => new T0(n * 4 * k), k = (a, b) => { if (a) b.set(a.subarray(0, b.length)); return b; }; e.k = n; e.p = k(e.p, y(Float32Array, 3)); e.no = k(e.no, y(Int8Array, 4)); e.u = k(e.u, y(Float32Array, 2)); e.m = k(e.m, y(Float32Array, 4)); e.t = k(e.t, y(Uint8Array, 4)); e.r = k(e.r, y(Uint8Array, 4)); e.a = k(e.a, y(Uint8Array, 4)); }
  /* köşeler dıştan bakınca sol alt, sağ alt, sağ üst, sol üst. u: [s0, y0, s1, y1], m: [orta s, taban y, yarım en, boy], t: [tür, tohum, kaplama + 16 × doğrama, bitler], r: duvar rengi, a: ikinci renk, yas: eskime */
  ekle(A, Bk, C, Dk, u, m, t, r, a, yas = .4, ra = 0) { if (this.n >= this.k) this.ac(this.k * 2); const i = this.n++ * 4, P = this.p, ux = Bk[0] - A[0], uy = Bk[1] - A[1], uz = Bk[2] - A[2], vx = Dk[0] - A[0], vy = Dk[1] - A[1], vz = Dk[2] - A[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx = nx / l * 127; ny = ny / l * 127; nz = nz / l * 127;
    for (let j = 0; j < 4; j++) { const q = j === 0 ? A : j === 1 ? Bk : j === 2 ? C : Dk, w = i + j; P[w * 3] = q[0]; P[w * 3 + 1] = q[1]; P[w * 3 + 2] = q[2]; this.no[w * 4] = nx; this.no[w * 4 + 1] = ny; this.no[w * 4 + 2] = nz; this.u[w * 2] = j === 1 || j === 2 ? u[2] : u[0]; this.u[w * 2 + 1] = j > 1 ? u[3] : u[1]; this.m.set(m, w * 4); this.t.set(t, w * 4); this.r[w * 4] = S(r.r); this.r[w * 4 + 1] = S(r.g); this.r[w * 4 + 2] = S(r.b); this.r[w * 4 + 3] = ra * 255; this.a[w * 4] = S(a.r); this.a[w * 4 + 1] = S(a.g); this.a[w * 4 + 2] = S(a.b); this.a[w * 4 + 3] = yas * 255; } }
  geo() { const g = new T.BufferGeometry(), n = this.n * 4, bos = function () { this.array = null; } /* ekran kartına geçince bellekte ikinci kopyası durmaz */, k = (ad, a, b, s) => g.setAttribute(ad, new T.BufferAttribute(a.slice(0, n * b), b, s)); k('position', this.p, 3); k('normal', this.no, 4, true); k('aU', this.u, 2); k('aM', this.m, 4); k('aK', this.t, 4, false); k('aR', this.r, 4, true); k('aA', this.a, 4, true); /* kareler büyükten küçüğe dizilir: uzaktan bakınca bir noktadan ince kalan ayrıntı hiç çizilmez */ const E = new Float32Array(this.n), sir = new Uint32Array(this.n), pp = this.p, uz = (i, a, b) => Math.hypot(pp[(i * 4 + a) * 3] - pp[(i * 4 + b) * 3], pp[(i * 4 + a) * 3 + 1] - pp[(i * 4 + b) * 3 + 1], pp[(i * 4 + a) * 3 + 2] - pp[(i * 4 + b) * 3 + 2]); for (let i = 0; i < this.n; i++) { E[i] = Math.min(Math.max(uz(i, 0, 1), uz(i, 3, 2)), Math.max(uz(i, 1, 2), uz(i, 0, 3))); sir[i] = i; } sir.sort((a, b) => E[b] - E[a]); const ix = new Uint32Array(this.n * 6), kes = []; let kb = 4; for (let j = 0; j < this.n; j++) { const i = sir[j]; while (kb > .03 && E[i] < kb) { kes.push([kb, j * 6]); kb /= 1.25; } ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], j * 6); } g.userData.kes = kes; g.userData.hep = this.n * 6; g.setIndex(new T.BufferAttribute(ix, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); for (const a of [...Object.values(g.attributes), g.index]) a.onUpload(bos); return g; } }
/* uzaklığa göre ne kadarı çizilecek; bir ekran noktası bu uzaklıkta kaç metre ediyorsa ondan ince kareler atlanır */
const vk = new T.Vector3(), bk = new T.Box3(); export const INCELIK = {k: 1.1}; export const uzakta = (o, kat = 1) => { const g = o.geometry, K = g.userData.kes; if (!K?.length) return o; bk.copy(g.boundingBox).applyMatrix4(o.matrixWorld); let hazir = 0; o.onBeforeRender = (r, s, c) => { if (!c.isPerspectiveCamera) return; if (!hazir) { hazir = 1; bk.copy(g.boundingBox).applyMatrix4(o.matrixWorld); o.userData.kutu = bk.clone(); } const d = o.userData.kutu.distanceToPoint(vk.setFromMatrixPosition(c.matrixWorld)), m = d * 2 / c.projectionMatrix.elements[5] / Math.max(240, r.domElement.height) * INCELIK.k * kat; let n = g.userData.hep; for (const [b, j] of K) if (b <= m) { n = j; break; } g.setDrawRange(0, n); }; return o; };
