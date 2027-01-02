/* ================= SES: kayıtlar, sürekli sesler, ortam ve müzik =================
   Dört ayrı kol var: müzik, konuşma, efekt, ortam. Hepsi ana düzeyden geçer.
   Kayıtlar CC0 (ses/kisa.webm, ses/d_*.webm, ses/m/*.webm); inmeden önce tarayıcının ürettiği sesler çalar. */
const P2 = Math.PI * 2, kis = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), sec = L => L[Math.random() * L.length | 0];
let ac = null, ana = null, out = null, ekr = null, ortam = null, mzk = null, nb = null, KISA = null, KL = null; const loops = {}, tampon = {}, son = {};
const kare = v => v * v; /* kulak düzeyi kareyle duyar: sürgünün ortası gerçekten yarım ses olur */
export const SND = {
  on: true, duzey: {genel: .8, muzik: .5, konusma: 1, efekt: .8}, get ac() { return ac; },
  wake() {
    if (ac) { ac.resume?.(); return; } try { ac = new AudioContext(); } catch { return; }
    ana = ac.createGain(); const sik = ac.createDynamicsCompressor(); sik.threshold.value = -7; sik.knee.value = 6; sik.ratio.value = 12; sik.attack.value = .004; sik.release.value = .18; ana.connect(sik); sik.connect(ac.destination);
    [out, ekr, ortam, mzk] = [1, 1, 1, 1].map(() => { const g = ac.createGain(); g.connect(ana); return g; });
    nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    SND.ayarla(); Promise.all([fetch('./ses/kisa.json').then(r => r.json()), fetch('./ses/kisa.webm').then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b))]).then(([l, b]) => { KL = l; KISA = b; }).catch(() => {});
  },
  ayarla(y) { Object.assign(SND.duzey, y); if (!ac) return; const {genel, muzik, efekt} = SND.duzey, t = ac.currentTime, k = (g, v) => g.gain.setTargetAtTime(v, t, .05); k(ana, SND.on ? kare(genel) * 1.15 : 0); k(out, kare(efekt) * 1.1); k(ekr, kare(efekt) * 1.1); k(ortam, kare(efekt)); k(mzk, kare(muzik) * 1.7 / (1 + .6 * kare(muzik))); SND.degisti?.(); },
  mute(v) { SND.on = !v; SND.ayarla(); }, get konusma() { return SND.on ? kis(kare(SND.duzey.genel) * kare(SND.duzey.konusma) * 1.3, 0, 1) : 0; }
};
/* ---- yankı: boş dairede kısa ve parlak, tünelde uzun ve boğuk. Darbe cevabı burada hesaplanır, kayıt inmez ---- */
const YANKI = {daire: {sn: 1.3, on: .006, dus: 5.2, ac: .62, kap: .16, erken: [[.009, .8], [.014, .7], [.019, .62], [.027, .5], [.034, .42], [.047, .3]]}, tunel: {sn: 3.9, on: .022, dus: 1.75, ac: .30, kap: .05, erken: [[.023, .8], [.046, .62], [.069, .5], [.12, .5], [.21, .42], [.33, .3], [.52, .2]]}}, yk = {};
/* sn: süre, dus: sönme hızı, ac/kap: baştaki ve sondaki parlaklık, erken: ilk yansımalar [saniye, güç] */
const darbe = Y => { const h = ac.sampleRate, n = h * Y.sn | 0, b = ac.createBuffer(2, n, h); let e = 0; for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let y = 0, g = 1, p = 1; const N = nb.getChannelData(0), gc = Math.exp(-Y.dus / h), pc = Math.exp(-4.8 / Y.sn / h), i0 = h * Y.on | 0; for (let i = i0; i < n; i++) { y += (N[(i * (k ? 1 : 3) + k * 7919) % N.length] - y) * (Y.kap + (Y.ac - Y.kap) * p); d[i] = y * g * Math.min(1, (i - i0) / h * 40 + .15); g *= gc; p *= pc; } for (const [t, g] of Y.erken) { const q = (t * (k ? 1.07 : 1)) * h | 0; for (let i = 0; i < 40 && q + i < n; i++) d[q + i] += g * .55 * Math.exp(-i / 9) * (k ^ (q & 1) ? 1 : -1) * (i ? .5 : 1); } for (let i = 0; i < n; i++) e += d[i] * d[i]; } const m = 1 / Math.sqrt(e / 2); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] *= m; } return b; };
/* H: {daire: 0-1, tunel: 0-1} */ export const yankiAdim = H => { if (!ac || ac.state !== 'running') return; const t = ac.currentTime; for (const k in YANKI) { const v = H?.[k] ?? 0; let Y = yk[k]; if (!Y) { if (v < .02) continue; const c = ac.createConvolver(); c.normalize = false; c.buffer = darbe(YANKI[k]); Y = yk[k] = {g: ac.createGain(), s: ac.createGain(), c, v: 0, bag: 0}; Y.g.gain.value = 0; Y.g.connect(c); c.connect(ana); Y.s.gain.value = 0; Y.s.connect(c); } if (v >= .02 && !Y.bag) { out.connect(Y.g); Y.bag = 1; } else if (v < .02 && Y.bag && t - Y.z > 3) { out.disconnect(Y.g); Y.bag = 0; } if (v >= .02) Y.z = t; if (Math.abs(v - Y.v) > .004) { Y.v = v; Y.g.gain.setTargetAtTime(v, t, .18); Y.s.gain.setTargetAtTime(v, t, .18); } } };
/* konuşma da aynı yerde çınlar: yalnız yankılı yerde ses düzenine bağlanır */ export const sesBagla = el => { if (!ac || ac.state !== 'running') return el; const L = Object.values(yk).filter(y => y.v > .02); if (!L.length) return el; try { const n = ac.createMediaElementSource(el); n.connect(ac.destination); for (const y of L) n.connect(y.s); el.addEventListener('ended', () => setTimeout(() => n.disconnect(), 3000)); } catch {} return el; };
const EKRAN = new Set(['para', 'kasa', 'onay', 'hata', 'tik', 'ac', 'kapa', 'alkis']); /* ekranın sesleri dünyada yankılanmaz */
/* ---- kısa kayıtlar: v güç, hiz perde, yon -1 sol 1 sağ, gec saniye sonra ---- */
export function cal(ad, {v = 1, hiz = 1, yon = 0, gec = 0, bus = EKRAN.has(ad) ? ekr : out, boguk = 0} = {}) {
  if (!ac) return true; const L = KL?.[ad]; if (!L) return false; let i = Math.random() * L.length | 0; if (L.length > 1 && i === son[ad]) i = (i + 1) % L.length; son[ad] = i;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = KISA; s.playbackRate.value = hiz * rnd(.96, 1.05); g.gain.value = v; let u = s; if (boguk) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = boguk; u.connect(f); u = f; } if (yon) { const p = ac.createStereoPanner(); p.pan.value = kis(yon, -1, 1); u.connect(p); u = p; } u.connect(g); g.connect(bus ?? out); s.start(ac.currentTime + gec, L[i][0], L[i][1]); return true;
}
const env = (t, a, d, v, bus = out) => { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(bus); return g; };
export function noiseHit(freq = 800, len = .1, vol = .2, type = 'bandpass', q = .8) { if (!ac) return; const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = nb; f.type = type; f.frequency.value = freq; f.Q.value = q; s.connect(f); f.connect(env(t, .004, len, vol)); s.start(t, Math.random()); s.stop(t + len + .1); }
export function tone(freq, len = .15, vol = .15, type = 'sine', to = freq, at = 0) { if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len); o.connect(env(t, .008, len, vol, ekr)); o.start(t); o.stop(t + len + .1); }
export const sfx = {
  step: z => cal(z || 'tas', {v: z === 'cim' ? .8 : z === 'ahsap' ? 1.25 : .68}) || noiseHit(z === 'cim' ? 500 : 1100, .06, .09),
  coin: () => cal('para', {v: .8}) || (tone(880, .1, .12, 'triangle'), tone(1320, .22, .12, 'triangle', 1320, .08)), kasa: () => cal('kasa', {v: .9}) || sfx.coin(),
  ok: () => cal('onay', {v: .8}) || [523, 659, 784].forEach((f, i) => tone(f, .25, .12, 'triangle', f, i * .08)), bad: () => cal('hata', {v: .9}) || tone(220, .4, .16, 'sawtooth', 110),
  click: () => cal('tik') || noiseHit(2400, .03, .16), tak: () => cal('ac', {v: .8}) || noiseHit(1800, .05, .12), iyi: () => cal('onay', {v: .7, hiz: 1.12}) || tone(784, .2, .1, 'triangle'), ac: () => cal('ac') || sfx.click(), kapa: () => cal('kapa') || sfx.click(),
  thud: () => cal('tok') || (tone(90, .3, .4, 'sine', 40), noiseHit(300, .2, .3, 'lowpass')), clank: () => cal('sin') || (tone(620, .18, .1, 'square', 580), tone(1430, .2, .07, 'triangle', 1400)),
  kagit: () => cal('kagit') || noiseHit(3200, .1, .1), kapi: kapanir => cal(kapanir ? 'kapik' : 'kapi', {v: .8}), araba: () => cal('araba'), mars: () => cal('mars', {hiz: .86}), cay: () => cal('cay', {v: .9}), bardak: () => cal('bardak'), alkis: () => cal('alkis'),
  phone: () => { tone(1180, .08, .24, 'triangle'); tone(1560, .12, .24, 'triangle', 1560, .07); }, stamp: () => { cal('tok', {v: .7, hiz: 1.3}) || noiseHit(900, .06, .2); cal('kagit', {v: .6}); }, tik: () => sfx.click(), deprem: () => { if (window.ULKE === 'no') { /* fırtına: kabaran rüzgâr dalgaları, gıcırdayan ahşap */ for (let i = 0; i < 6; i++) setTimeout(() => { noiseHit(rnd(320, 520), 1.9, .34, 'bandpass', 1.4); noiseHit(rnd(900, 1500), 1.5, .12, 'bandpass', 2); if (i % 2) tone(rnd(150, 210), .5, .05, 'sawtooth', rnd(110, 150)); }, i * 850); return; } for (let i = 0; i < 22; i++) tone(rnd(34, 62), .42, .32, 'triangle', rnd(30, 50), i * .25); noiseHit(150, 5.4, .5, 'lowpass'); noiseHit(420, 5, .14, 'bandpass'); },
  babble(n, base = 120) { for (let i = 0; i < Math.min(16, n / 4); i++) tone(base * rnd(.85, 1.3), .07, .05, 'sawtooth', base * rnd(.8, 1.2), i * .085 + rnd(0, .02)); }
};
/* ---- sürekli sesler: motor, vinç, beton, su… ---- */
const donguAl = ad => tampon[ad] ??= fetch(`./ses/d_${ad}.webm`).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).catch(() => null);
/* motor kaydıyla çalanlar: [perde katsayısı, süzgeç Hz, güç] */
const MOTOR = {motor: [1 / 62, 2100, 2.6, 'motor'], kepce: [1 / 78, 1700, 3, 'dizel'], palet: [1 / 66, 1400, 2.8, 'dizel'], mikser: [1 / 70, 1500, 3.2, 'dizel'], pompa: [1 / 72, 1700, 3, 'dizel'], sondaj: [1 / 74, 1700, 2.8, 'dizel']};
export const humSus = () => { for (const k in loops) hum(k, 0); }; /* bütün makine sesleri susar */
export function hum(k, vol, freq = 60) {
  if (!ac) return; let L = loops[k]; const mk = MOTOR[k];
  if (!L) { if (vol <= 0) return; const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; g.gain.value = 0; f.connect(g); g.connect(out); L = loops[k] = {g, f};
    if (mk) { f.frequency.value = mk[1]; donguAl(mk[3]).then(b => { if (!b) { delete MOTOR[k]; delete loops[k]; return; } const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.connect(f); s.start(0, Math.random() * b.duration); L.s = s; }); }
    else { const o = ac.createOscillator(), n = ac.createBufferSource(), ng = ac.createGain(), gur = ['beton', 'rulo', 'yagmur', 'su', 'ruzgar', 'ates'].includes(k); o.type = 'sawtooth'; n.buffer = nb; n.loop = true; f.frequency.value = k === 'yagmur' ? 5200 : k === 'su' ? 3000 : gur ? 1500 : 420; ng.gain.value = gur ? 1 : .35; if (!gur) o.connect(f); n.connect(ng); ng.connect(f); o.start(); n.start(0, Math.random()); L.o = o; } }
  const t = ac.currentTime; L.g.gain.setTargetAtTime(vol * (mk ? mk[2] : 1), t, .08); if (mk) { if (L.s) L.s.playbackRate.setTargetAtTime(kis(freq * mk[0], .45, 2.7), t, .12); L.f.frequency.setTargetAtTime(mk[1] * (.6 + kis(freq * mk[0], .4, 2.4) * .5), t, .15); } else L.o.frequency.setTargetAtTime(freq, t, .1);
}
/* ---- ortam: kuş, şehir uğultusu, gece böcekleri, yağmur, dere, deniz, çarşı kalabalığı ---- */
const DO = {}; const donguSes = (ad, v, boguk = 20000) => {
  let L = DO[ad]; if (!L) { if (v < .01) return; const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.value = boguk; g.gain.value = 0; f.connect(g); g.connect(ortam); L = DO[ad] = {f, g, v: 0}; donguAl(ad).then(b => { if (b) { L.b = b; } }); }
  if (L.b && !L.s && v >= .01) { const s = L.s = ac.createBufferSource(); s.buffer = L.b; s.loop = true; s.connect(L.f); s.start(0, Math.random() * L.b.duration); } else if (L.s && v < .01 && L.v < .01 && ac.currentTime - (L.z ?? 0) > 4) { L.s.stop(); L.s = null; } if (v >= .01) L.z = ac.currentTime;
  L.v = v; L.g.gain.setTargetAtTime(v, ac.currentTime, .7); L.f.frequency.setTargetAtTime(boguk, ac.currentTime, .25);
};
export const ortamSes = (ad, v, boguk) => { if (ac && ac.state === 'running') donguSes(ad, v, boguk); }, sesKolu = () => ac && ac.state === 'running' ? {ac, ortam, out} : null;
/* D: {acik, saat, hava, ic, arac, deniz, dere (uzaklık), kalabalik 0-1, bolge, is} S: [{x, z, tur}] çalışan şantiyeler, me: {x, z, yaw} */
let isT = 2, martiT = 9; export function ortamAdim(dt, D, S = [], me = null) {
  if (!ac || ac.state !== 'running') return; if (!D.acik) { for (const k in DO) donguSes(k, 0); return; }
  const gun = D.saat >= 5.5 && D.saat < 20, erken = D.saat >= 5.5 && D.saat < 9, yag = D.hava === 'yagmur', kar = D.hava === 'kar', ic = D.ic ? 1 : 0, bg = ic ? 900 : D.arac ? 1500 : 20000, k = ic ? .45 : D.arac ? .4 : 1;
  donguSes('kus', D.deniz || yag || kar || !gun ? 0 : (erken ? 1 : .72) * k, bg); donguSes('gece', gun || yag || kar || D.deniz ? 0 : .8 * k, bg); donguSes('sehir', D.deniz ? 0 : (gun ? 1 : .45) * (kar ? .5 : 1) * k, bg);
  donguSes('yagmur', yag ? ic ? .5 : D.arac ? .6 : 1 : 0, ic ? 700 : D.arac ? 1800 : 20000); donguSes('cam', yag && (ic || D.arac) ? .8 : 0); donguSes('yaprak', !D.deniz && (kar || !gun) ? .8 * k : 0, bg);
  donguSes('akarsu', !D.deniz && D.dere < 45 ? kare(1 - D.dere / 45) * k : 0, bg); donguSes('deniz', D.deniz ? .9 : 0); donguSes('kalabalik', D.kalabalik > .02 ? D.kalabalik * (ic ? .9 : k) : 0, 4000);
  if (D.deniz && gun && !yag && (martiT -= dt) < 0) { martiT = rnd(7, 22); cal('marti', {v: rnd(.4, .9), yon: rnd(-.8, .8), bus: ortam}); }
  /* çalışan şantiyenin sesleri: uzaktan boğuk, yakından net, geldiği yönden */
  if ((isT -= dt) < 0) { isT = rnd(.35, 1.5); if (me && !ic) for (const s of S) { const dx = s.x - me.x, dz = s.z - me.z, d = Math.hypot(dx, dz); if (d > 62) continue; const y = Math.atan2(-dx, -dz) - me.yaw, tur = sec({dig: ['kurek', 'demir', 'kurek'], found: ['demir', 'cekic', 'tahta', 'sin'], kaba: ['cekic', 'cekic', 'tahta', 'demir', 'sin'], ince: ['matkap', 'cekic', 'tahta', 'cekic']}[s.tur] ?? ['cekic']), v = kare(1 - d / 62) * (D.is ? .3 : .75) * (D.arac ? .4 : 1), n = tur === 'cekic' ? 2 + Math.random() * 4 | 0 : 1; for (let i = 0; i < n; i++) cal(tur, {v: v * rnd(.7, 1), yon: -Math.sin(y) * .85, gec: i * rnd(.3, .42), bus: ortam, boguk: 1400 + 9000 * kare(1 - d / 62)}); isT += n * .3; break; } }
}
/* ---- müzik ---- */
const JPM = window.ULKE === 'jp', NOM = window.ULKE === 'no'; const LISTE = NOM ? {menu: ['sahil'], gun: ['kirsal', 'kolay', 'guz', 'kedi', 'cicekci', 'sahil'], aksam: ['barmen', 'yuva', 'yildiz', 'caz', 'sahil'], yagmur: ['orman', 'yagmurlu', 'caz'], is: ['dukkan', 'carsi'], toren: ['gunesli', 'kent']} : JPM ? {menu: ['tokyo'], gun: ['bahar', 'tokyo', 'guz', 'kolay', 'kedi', 'caz'], aksam: ['tokyo', 'yuva', 'yildiz', 'barmen', 'guz'], yagmur: ['orman', 'yagmurlu', 'tokyo'], is: ['dukkan', 'carsi'], toren: ['gunesli', 'kent']} : {menu: ['acilis'], gun: ['kirsal', 'cicekci', 'kedi', 'cay', 'kolay'], aksam: ['barmen', 'sahil', 'yuva', 'yildiz'], yagmur: ['orman', 'yagmurlu'], is: ['dukkan', 'carsi'], toren: ['gunesli', 'kent']};
export const RADYO = NOM ? [['Kafe Radyo', ['caz', 'barmen', 'guz', 'kedi', 'yildiz']], ['Yol FM', ['yaz', 'funk', 'yol', 'gitar', 'bossa', 'gunesli']], ['Fiyort FM', ['sahil', 'kirsal', 'yuva', 'orman', 'kolay']]] : JPM ? [['Kissa Radyo', ['caz', 'bahar', 'guz', 'kedi', 'barmen', 'yildiz']], ['Yol FM', ['yaz', 'funk', 'yol', 'gitar', 'bossa', 'gunesli']], ['Tokyo FM', ['tokyo', 'bahar', 'guz', 'yuva', 'yildiz']]] : [['Radyo Kahve', ['cay', 'kedi', 'barmen', 'cicekci', 'sahil', 'kirsal']], ['Yol FM', ['yaz', 'funk', 'yol', 'gitar', 'bossa', 'gunesli']], ['Düğün FM', ['cingene', 'pazar', 'sark', 'darbuka']]];
/* X: {konusuyor(), yazi(istasyon, parça)} ; adim(dt, {kol, radyo, kisik}) */
export const muzikYap = X => {
  let ad = null, kol = '', D = null, sus = 0, bek = 0; const sira = {}, gecmis = {}; fetch('./ses/m/liste.json').then(r => r.json()).then(l => ad = l).catch(() => {});
  const sonraki = k => { const L = k.startsWith('radyo') ? RADYO[+k[5]][1] : LISTE[k]; if (!sira[k]?.length) { sira[k] = [...L].sort(() => Math.random() - .5); if (L.length > 1 && sira[k][0] === gecmis[k]) sira[k].push(sira[k].shift()); } return gecmis[k] = sira[k].shift(); };
  const birak = (d, sn) => { if (!d) return; const t = ac.currentTime; d.g.gain.cancelScheduledValues(t); d.g.gain.setTargetAtTime(0, t, sn / 3); d.bit = 1; setTimeout(() => { d.el.pause(); d.el.removeAttribute('src'); d.n.disconnect(); d.g.disconnect(); }, sn * 1000 + 300); };
  const koy = (p, sn, don) => { const el = new Audio(`./ses/m/${p}.webm`); el.loop = !!don; el.preload = 'auto'; const n = ac.createMediaElementSource(el), g = ac.createGain(); g.gain.value = 0; n.connect(g); g.connect(F); g.gain.setTargetAtTime(1, ac.currentTime, sn / 3); el.play().catch(() => {}); return {el, n, g, p}; };
  let F = null; const M = {
    get calan() { return D ? ad?.[D.p] : null; }, get kol() { return kol; }, RADYO, sustur() { birak(D, .6); D = null; kol = ''; },
    adim(dt, {kol: k = '', kisik = 1, boguk = 0}) {
      if (!ac || ac.state !== 'running' || !ad) return; if (!F) { F = ac.createBiquadFilter(); F.type = 'lowpass'; F.frequency.value = 20000; F.g = ac.createGain(); F.connect(F.g); F.g.connect(mzk); }
      if (!SND.on || SND.duzey.muzik * SND.duzey.genel < .01) { if (D) M.sustur(); return; }
      /* konuşan varken müzik geri çekilir, sonra yavaşça döner */ sus += ((X.konusuyor() ? 1 : 0) - sus) * Math.min(1, dt * (X.konusuyor() ? 6 : 1.4)); F.g.gain.value = kisik * (1 - sus * .66); F.frequency.setTargetAtTime(boguk ? 640 : 20000, ac.currentTime, .2);
      if (k !== kol) { const hizli = k.startsWith('radyo') || kol.startsWith('radyo') || k === 'is' || k === 'toren'; birak(D, hizli ? .8 : 3); D = null; bek = k ? kol === '' || hizli ? .2 : 2 : 0; kol = k; return; } if (!k) return;
      if (D) { const e = D.el; if (e.ended || e.error) { birak(D, .05); D = null; /* sokakta müzik ara verir, sessizlik de oyunun parçası */ bek = k === 'gun' || k === 'aksam' || k === 'yagmur' ? 28 + Math.random() * 45 : .7; } return; }
      if ((bek -= dt) > 0) return; const p = sonraki(k); D = koy(p, k === 'is' || k.startsWith('radyo') ? .8 : 2.5, k === 'is' || k === 'menu'); if (k.startsWith('radyo')) X.yazi?.(RADYO[+k[5]][0], ad[p][0]);
    }
  }; return M;
};
