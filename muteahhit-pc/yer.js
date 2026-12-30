/* ================= YER EKRANI: karşında görevli ya da makine, yanında iş. tablet çerçevesi yok, dünya canlı ================= */
import {T, clamp, lerp} from './temel.js?v=0604905c';
export const yerEkrani = ({cam, $, me, sfx, ses, SAAT}) => {
  let Y = null, t = 0, sy = 0; const P0 = new T.Vector3(), Q0 = new T.Quaternion(), P1 = new T.Vector3(), H1 = new T.Vector3(), M = new T.Matrix4(), Q1 = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), kis = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const poz = p => { if (Y?.kim?.userData && Y.ayakta) Y.kim.userData.poz = p; };
  const secenek = L => { Y.sec = L ?? []; $('yerSec').innerHTML = Y.sec.map((o, i) => `<button data-i="${i}" ${o.yok ? 'disabled' : ''}><kbd>${i + 1}</kbd><span>${kis(o.t)}${o.alt ? `<small>${kis(o.alt)}</small>` : ''}</span>${o.em ? `<em>${kis(o.em)}</em>` : ''}</button>`).join(''); $('yerSec').querySelectorAll('button').forEach(b => b.onclick = () => X.sec(+b.dataset.i)); };
  const X = {
    get acik() { return !!Y; }, get tanim() { return Y; },
    /* T: {ust, alt, kim, ad, ayakta, bak | cisim, sol, fov, soz, sec, fis, kapan} */
    ac(T2) { const ilk = !Y; Y = {...T2}; if (ilk) { t = 0; P0.copy(cam.position); Q0.copy(cam.quaternion); sy = cam.fov; } else { t = Math.min(t, .35); P0.copy(cam.position); Q0.copy(cam.quaternion); } $('yerEk').hidden = false; $('yerEk').style.setProperty('--sol', (Y.sol ?? .4) * 100 + 'vw'); $('yerUst').innerHTML = `<b>${kis(Y.ust ?? '')}</b><span>${kis(Y.alt ?? '')}</span>`; $('yerKapat').innerHTML = `<kbd>Esc</kbd>${Y.kapat ?? 'Kalk'}`; X.soz(Y.soz, Y.sec); X.fis(Y.fis); X.pano(Y.pano); },
    /* konuşma kutusu; L verilirse cevap düğmeleri */
    soz(m, L) { if (!Y) return; $('yerSoz').classList.toggle('bos', !m && !L?.length); $('yerSoz').children[0].textContent = Y.ad ?? ''; $('yerSoz').children[1].textContent = m ?? ''; secenek(L); if (m) { ses(m, Y.kim); poz('talk'); Y.sus = 1.6 + m.length * .055; } },
    sec(i) { const o = Y?.sec?.[i]; if (!o || o.yok) return false; sfx.click(); o.f(); return true; },
    /* sağdaki kart: makine, araba, ilan gibi tek bir şeyin kararı */
    fis(o) { if (!Y) return; Y.fis = o; const e = $('fis'); e.hidden = !o; if (!o) return; const n = Y.sec?.length ?? 0; e.innerHTML = `<h2>${kis(o.ad)}</h2>${o.alt ? `<small>${kis(o.alt)}</small>` : ''}${o.buyuk ? `<div class="buyuk">${kis(o.buyuk)}</div>` : ''}${o.cubuk !== undefined ? `<div class="cubuk"><i style="width:${clamp(o.cubuk, 0, 1) * 100}%"></i></div>` : ''}<dl>${(o.satir ?? []).map(([a, b]) => `<dt>${kis(a)}</dt><dd>${kis(b)}</dd>`).join('')}</dl>${o.yazi ? `<p>${kis(o.yazi)}</p>` : ''}${(o.dugme ?? []).map((d, i) => `<button data-i="${i}" class="${i || d.yok ? '' : 'ana2'}" ${d.yok ? 'disabled' : ''}><kbd>${i + 1 + n}</kbd><span>${kis(d.t)}${d.alt ? `<small>${kis(d.alt)}</small>` : ''}${d.tag?.length ? `<i>${d.tag.map(x => `<u class="${/^−|kayıp|zarar/.test(x) ? 'k' : /^\+|kâr|senin/.test(x) ? 'y' : ''}">${kis(x)}</u>`).join('')}</i>` : ''}</span>${d.em ? `<em>${kis(d.em)}</em>` : ''}</button>`).join('')}`; e.querySelectorAll('button').forEach(b => b.onclick = () => X.dug(+b.dataset.i)); },
    dug(i) { const d = Y?.fis?.dugme?.[i]; if (!d || d.yok) return false; sfx.click(); d.f(); return true; },
    /* geniş pano: ciz() {html, canli} döndürür; html değişince yeniden kurulur, canli değerler her seferinde yazılır */
    pano(o) { if (!Y) return; Y.pano = o; $('pano').hidden = !o; $('pano').dataset.h = ''; if (o) X.tik(1); },
    bastan() { t = 0; P0.copy(cam.position); Q0.copy(cam.quaternion); if (Y) Y.a = undefined; },
    tik(dt) { Y?.izle?.(dt); if (!Y?.pano || (Y.pt = (Y.pt ?? 0) - dt) > 0) return; Y.pt = .22; const r = Y.pano.ciz(), e = $('pano'); if (!r) return; if (e.dataset.h !== r.html) { e.dataset.h = r.html; e.innerHTML = r.html; e.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { if (b.disabled) return; sfx.click(); Y?.pano.yap(b.dataset.a, b.dataset.v); if (Y) { Y.pt = 0; X.tik(1); } }); } for (const [k, v] of Object.entries(r.canli ?? {})) { const d = e.querySelector(`[data-d="${k}"]`); if (!d) continue; if (typeof v === 'number') d.style.width = clamp(v, 0, 1) * 100 + '%'; else if (d.textContent !== v) d.textContent = v; } },
    tus(k) { if (!Y) return false; if (Y.pano) { const b = $('pano').querySelector(`[data-t="${k.replace(/^(Digit|Numpad)/, '')}"]`); if (b && !b.disabled) { b.click(); return true; } } const m = /^(?:Digit|Numpad)([1-9])$/.exec(k); if (!m) return false; const i = +m[1] - 1, n = Y.sec?.length ?? 0; return i < n ? X.sec(i) : X.dug(i - n); },
    kapa() { if (!Y) return; const y = Y; poz(''); Y = null; $('yerEk').hidden = true; $('fis').hidden = $('pano').hidden = true; cam.clearViewOffset(); cam.fov = sy; cam.updateProjectionMatrix(); y.kapan?.(); },
    /* kamera: kişiye oturur ya da cismin çevresinde ağır ağır döner; sahne sol boşluğun ortasına gelir */
    kam(dt) {
      if (!Y) return false; if (Y.kam) { Y.kam(dt); return true; } t = Math.min(1, t + dt * 1.7); const k = t * t * (3 - 2 * t), b = Y.bak, c = Y.cisim, W = innerWidth, H = innerHeight, sol = Y.sol ?? .4; if (Y.sus > 0 && (Y.sus -= dt) <= 0) poz('listen');
      if (c) { Y.a = (Y.a ?? c.a ?? 0) + dt * .07; const d = c.uz * (Y.yak ?? 1); P1.set(c.x + Math.sin(Y.a) * d, c.y + c.h, c.z + Math.cos(Y.a) * d); H1.set(c.x, c.y + (c.hy ?? c.h * .6), c.z); } else { P1.set(b.x, b.y, b.z); H1.set(b.hx, b.hy, b.hz); }
      M.lookAt(P1, H1, UP); Q1.setFromRotationMatrix(M); cam.position.lerpVectors(P0, P1, k); cam.quaternion.slerpQuaternions(Q0, Q1, k); cam.fov = lerp(sy, Y.fov ?? (c ? 46 : 40), k); cam.setViewOffset(W, H, (W / 2 - sol * W / 2) * k, H * (Y.asagi ?? (c ? .02 : .06)) * k, W, H); cam.updateProjectionMatrix();
      if (Y.ayakta && Y.kim) { const g = Y.kim, p = g.getWorldPosition(new T.Vector3()), r = Math.atan2(P1.x - p.x, P1.z - p.z) - (g.parent?.rotation.y ?? 0); g.rotation.y += Math.atan2(Math.sin(r - g.rotation.y), Math.cos(r - g.rotation.y)) * Math.min(1, dt * 5); } return true;
    },
  }; void me; void SAAT; return X;
};
