/* ================= GERÇEK DAĞLAR, veri: ilçenin çevresindeki gerçek arazinin yüksekliği iner =================
   Veri: Mapzen Terrain Tiles, AWS Open Data (SRTM, GMTED2010, ETOPO1). Tarayıcıda saklanır. */
import {ILCE} from './ilce.js?v=eddf40cc';
const YER = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium', DEPO = 'muteahhitpc-dag-1', N = 256;
async function karo(z, x, y) {
  const d = globalThis.caches ? await caches.open(DEPO).catch(() => null) : null, u = `${YER}/${z}/${x}/${y}.png`, es = await d?.match(u).catch(() => null), r = es ?? await fetch(u); if (!r.ok) throw Error('dağ ' + r.status); if (!es) d?.put(u, r.clone()).catch(() => {});
  const b = await createImageBitmap(await r.blob(), {colorSpaceConversion: 'none', premultiplyAlpha: 'none'}), c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(b, 0, 0); const p = g.getImageData(0, 0, N, N).data, h = new Float32Array(N * N); for (let i = 0; i < h.length; i++) h[i] = p[i * 4] * 256 + p[i * 4 + 1] + p[i * 4 + 2] / 256 - 32768; return h;
}
/* merkezin çevresinde 256 x 256 örnek. adim: iki örneğin arası, metre. ox, oz: merkezin ızgaradaki yeri */
async function pencere(e, b, z) {
  const r = e * Math.PI / 180, K = 2 ** z * N, cx = (b + 180) / 360 * K, cy = (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * K, x0 = Math.round(cx - N / 2), y0 = Math.round(cy - N / 2), y = new Float32Array(N * N), is = [];
  for (let ty = Math.floor(y0 / N); ty <= Math.floor((y0 + N - 1) / N); ty++) for (let tx = Math.floor(x0 / N); tx <= Math.floor((x0 + N - 1) / N); tx++) is.push(karo(z, tx, ty).then(h => { for (let j = Math.max(y0, ty * N); j < Math.min(y0 + N, (ty + 1) * N); j++) for (let i = Math.max(x0, tx * N); i < Math.min(x0 + N, (tx + 1) * N); i++) y[(j - y0) * N + i - x0] = h[(j - ty * N) * N + i - tx * N]; }));
  await Promise.all(is); return {adim: 156543.034 * Math.cos(r) / 2 ** z, ox: cx - x0, oz: cy - y0, y};
}
const HAZIR = new Map();
export async function dagAl(il, no, ms = 6500) {
  const k = il + ':' + no; if (HAZIR.has(k)) return HAZIR.get(k); const q = ILCE[il]?.[no]; if (!q || globalThis.DAG === 0) return null;
  try { const v = globalThis.DAG_DENE ? await globalThis.DAG_DENE(il, no) : await Promise.race([Promise.all([pencere(q[0] / 1e4, q[1] / 1e4, 11), pencere(q[0] / 1e4, q[1] / 1e4, 9)]), new Promise((_, r) => setTimeout(() => r(Error('süre')), ms))]); if (v) HAZIR.set(k, v); return v; } catch (e) { console.warn('dağ', e.message); return null; }
}
