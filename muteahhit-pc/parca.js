/* ================= BÖLGE İŞİNİN PARÇALARI: Blender'da kuruldu, gölgesi köşesine pişti. Bölgenin dosyası o iş yaklaşınca iner ================= */
import {T, tazele, bekle} from './temel.js?v=e9044ad4';
import {acikYukle, renkli} from './oda.js?v=e9044ad4';
const K = new Map(), v = new T.Vector3(), al = is => { if (!K.has(is)) K.set(is, acikYukle(`./varlik/yore/${is}.glb`).then(G => { const N = new Map(), m = new T.Matrix4(); G.updateMatrixWorld(true); for (const q of G.children) { m.copy(q.matrixWorld).invert(); const L = []; q.traverse(o => { if (o.isMesh) L.push([o.geometry, o.material, new T.Matrix4().multiplyMatrices(m, o.matrixWorld)]); }); N.set(q.name, L); } return N; }).catch(e => { console.error('parça', is, e); K.delete(is); return new Map(); })); return K.get(is); };
export const parcaHazir = al;
/* is: dosya, ad: parça. Hemen boş bir tutamak döner, içi dosya inince dolar; tutamak taşınıp döndürülebilir */
export function parca(g, is, ad, x = 0, y = 0, z = 0, ry = 0, k = 1) {
  const h = new T.Group(); h.position.set(x, y, z); h.rotation.y = ry; h.scale.setScalar(k); g.add(h);
  h.hazir = al(is).then(N => { for (const [geo, m, M] of N.get(ad) ?? []) { const o = new T.Mesh(geo, m); M.decompose(o.position, o.quaternion, o.scale); o.castShadow = o.receiveShadow = true; o.userData.kalsin = true; o.userData.ad = m.name; h.add(o); } tazele(h); return h; }); bekle.push(h.hazir); return h;
}
/* parçanın bir malzemesini renkli kopyasıyla değiştirir; v false ise eskisi döner */
const R = new Map(); export function boya(h, ad, renk, isi, ac) { for (const o of h.children) if (o.userData.ad === ad) { o.userData.asil ??= o.material; const k = o.userData.asil.uuid + renk; if (!R.has(k)) R.set(k, renkli(o.userData.asil, renk, isi)); o.material = ac ? R.get(k) : o.userData.asil; } }
void v;
/* aynı parçadan çok sayıda: tek çizim. L: yer matrisleri; say(k) ilk k tanesini gösterir */
export function parcaCok(g, is, ad, L) {
  const h = new T.Group(); g.add(h); let n = L.length; h.say = k => { n = Math.min(L.length, Math.max(0, k | 0)); for (const o of h.children) o.count = n; h.visible = n > 0; };
  h.hazir = al(is).then(N => { const q = new T.Matrix4(); for (const [geo, m, M] of N.get(ad) ?? []) { const o = new T.InstancedMesh(geo, m, L.length); L.forEach((y, i) => o.setMatrixAt(i, q.multiplyMatrices(y, M))); o.castShadow = o.receiveShadow = true; o.userData.kalsin = true; o.userData.ad = m.name; o.computeBoundingSphere(); o.count = n; h.add(o); } tazele(h); return h; }); bekle.push(h.hazir); return h;
}
