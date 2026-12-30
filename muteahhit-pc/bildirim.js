/* Oyun ekranındaki bildirimler: sağda kartlar, sağ altta tablet ve bekleyen iş sayısı */
import {sfx, tone} from './temel.js?v=2ce71cb6';
const S = (d, x = '') => `<svg viewBox="0 0 24 24" ${x}>${d}</svg>`, SIM = {
  para: S('<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.500 9.500v5M17.500 9.500v5"/>'), musteri: S('<circle cx="12" cy="8" r="3.800"/><path d="M4.500 20.500c.5-4.300 3.500-6.500 7.500-6.500s7 2.200 7.500 6.500"/>'), karar: S('<path d="M12 3.500L21.500 20h-19z"/><path d="M12 10v4.500M12 17.300v.1"/>'),
  bina: S('<path d="M5 21V4h14v17M3 21h18M9 8h1M14 8h1M9 12h1M14 12h1M10 21v-4h4v4"/>'), is: S('<path d="M14.500 5.500l4 4M13 7l4 4-8.500 8.500-4-4zM16 4l4 4 1-1-4-4z"/>'), bilgi: S('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.600v.1"/>'), satis: S('<circle cx="8" cy="15" r="4.500"/><path d="M11.500 11.500L20 3M16 7l3 3"/>'), dosya: S('<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>')
};
export function bildirimler(kok, simge) {
  simge.innerHTML = `<span id="tabRes"><svg viewBox="0 0 64 48"><rect x="1.500" y="1.500" width="61" height="45" rx="7" fill="#0d1420" stroke="#8fa3c2" stroke-width="2"/><rect x="7" y="6" width="50" height="36" rx="2.500" fill="#2c6fb8"/><path d="M7 34l13-11 9 7 8-8 20 14v4a2.500 2.500 0 0 1-2.500 2.500h-45A2.500 2.500 0 0 1 7 39.500z" fill="#5fae5a"/><path d="M30 34V17h11v17M33 21h1.500M37 21h1.500M33 25h1.500M37 25h1.500M33 29h1.500M37 29h1.500" fill="#f4efe4" stroke="#33455f" stroke-width="1.300"/><circle cx="50" cy="12" r="3" fill="#ffd766"/></svg><b id="tabSay" hidden></b></span><span id="tabYaz"><kbd>Tab</kbd><small></small></span>`;
  const say = simge.querySelector('#tabSay'), alt = simge.querySelector('small'), acik = new Map(), oldu = new Set(); let son = 0;
  const kart = ({id, tur, renk = '', baslik, yazi, sure = 0}) => {
    if (acik.has(id)) { const e = acik.get(id); if (e.b !== baslik) { e.b = baslik; e.k.querySelector('strong').textContent = baslik; } if (e.y !== yazi) { e.y = yazi; e.k.querySelector('p').innerHTML = yazi; } return; }
    const k = document.createElement('div'); k.className = `kart ${renk}`; k.innerHTML = `<i>${SIM[tur] ?? SIM.bilgi}</i><div><strong></strong><p></p></div>${sure ? `<u style="animation-duration:${sure}s"></u>` : ''}`; k.querySelector('strong').textContent = baslik; k.querySelector('p').innerHTML = yazi; kok.prepend(k); requestAnimationFrame(() => k.classList.add('ac')); acik.set(id, {k, sure, t: 0, b: baslik, y: yazi, kucuk: 0}); while (kok.children.length > 5) { const e = [...acik].find(([, v]) => v.sure); if (!e) break; kapat(e[0], true); }
  }, kapat = (id, hemen) => { const e = acik.get(id); if (!e) return; acik.delete(id); e.k.classList.remove('ac'); e.k.classList.add('git'); setTimeout(() => e.k.remove(), hemen ? 0 : 320); };
  const ses = r => { if (performance.now() - son < 500) return; son = performance.now(); if (r === 'kirmizi') { tone(392, .16, .12, 'triangle'); tone(294, .3, .12, 'triangle', 294, .15); } else if (r === 'yesil') { tone(784, .1, .1, 'triangle'); tone(1047, .24, .1, 'triangle', 1047, .1); } else sfx.phone(); };
  return {
    /* L: o an bekleyen işler. Yeni gelen kart açar, çözülen kendiliğinden gider */
    guncelle(L) { const var_ = new Set(L.map(x => x.id)); for (const x of L) { const yeni = !oldu.has(x.id); kart(x); if (yeni) { oldu.add(x.id); ses(x.renk); simge.classList.remove('titre'); void simge.offsetWidth; simge.classList.add('titre'); } } for (const [id, e] of acik) if (!e.sure && !var_.has(id)) { kapat(id); oldu.delete(id); } const n = L.length; say.hidden = !n; if (say.textContent !== String(n)) say.textContent = n; alt.textContent = n ? n > 1 ? `${n} iş bekliyor` : '1 iş bekliyor' : 'Tablet'; simge.classList.toggle('dolu', n > 0); },
    bilgi(baslik, yazi, tur = 'bilgi', renk = 'mavi', sure = 6) { kart({id: 'b' + Math.random(), tur, renk, baslik, yazi, sure}); },
    adim(dt) { for (const [id, e] of acik) { e.t += dt; if (e.sure && e.t > e.sure) kapat(id); else if (!e.sure && !e.kucuk && e.t > 9) { e.kucuk = 1; e.k.classList.add('kucuk'); } } },
    temizle() { for (const id of [...acik.keys()]) kapat(id, true); oldu.clear(); }, get sayi() { return acik.size; }
  };
}
