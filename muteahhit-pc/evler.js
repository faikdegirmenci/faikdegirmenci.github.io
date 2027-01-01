/* ================= EVLERİN İÇİ: satın alınan eve göre oda baştan döşenir. Odalar Blender'da kuruldu, burada yalnız sırası gelen iner ================= */
import {T, SOLID, tazele} from './temel.js?v=9c074591';
import {YAKIN} from './ic.js?v=9c074591'; import {odaYukle, odaBirak, ODAU} from './oda.js?v=9c074591';
export const EVSTIL = {koy: 'koy', bahce: 'koy', dag: 'koy', tas: 'sahil', sahil: 'sahil', akdeniz: 'sahil', cam: 'modern', villa: 'modern', yali: 'konak', malik: 'konak', sato: 'konak'};
/* pişmiş odalar: ateşin yeri [x, y, z, boy] ve eşyanın çarpışma kutuları [x0, z0, x1, z1, yükseklik] */
const MUT_ = [[2.25, -4.39, 5.89, -3.76, .95], [5.15, -3.6, 5.89, -2.8, 2.1]];
const ODA = {
  konak: {ates: [[1.3, .1, 2.95, .8], [1.3, .12, 2.76, .55], [1.28, .12, 3.15, .6]], kutu: [...MUT_, [-5.89, 1.5, -4.9, 3.7, 1], [-3.95, 2.1, -2.95, 3.1, .4], [-3.62, .28, -2.78, .98, 1], [.8, 1.85, 1.6, 4.05, 1.3], [-2.75, 3.8, -1.25, 4.39, .9], [.4, 3.95, 1.05, 4.39, 2.1], [-4.05, -3.05, -2.75, -1.95, .8], [-5.89, -3.7, -5.28, -1.8, 2.3], [3.3, 1.8, 5.2, 4.1, 1], [1.6, 2.55, 2.35, 4.2, 2.2], [5.2, -1.15, 5.89, -.25, .9]]},
  koy: {ates: [[1.25, .1, 2.95, .8], [1.25, .12, 2.76, .55], [1.23, .12, 3.15, .6]], kutu: [...MUT_, [-5.89, 1.28, -4.78, 3.92, .8], [-3.86, 2, -3.25, 3.2, .46], [-3.65, .15, -2.85, 1, 1], [.72, 1.95, 1.53, 3.62, 1.3], [.5, 3.62, 1.4, 4.39, .5], [-.3, 3.75, .25, 4.25, .3], [-5.6, 3.8, -5.1, 4.3, 1], [-4.2, -2.93, -2.6, -2.07, .78], [-5.89, -3.37, -5.25, -2.07, 2.2], [3.35, 1.9, 5.25, 4.2, .75], [1.67, 2.55, 2.3, 4.17, 1.25], [5.28, -1.13, 5.89, -.22, .84]]},
  sahil: {kutu: [...MUT_, [-5.78, 1.28, -4.83, 3.92, .8], [-3.87, 2, -3.23, 3.2, .42], [-3.57, .22, -2.93, .9, 1.1], [.94, 1.9, 1.5, 4, .92], [-5.7, 3.7, -5.1, 4.3, 1.2], [-4.27, -2.97, -2.53, -2.03, .77], [-5.89, -3.37, -5.25, -2.07, 2.2], [3.32, 2, 5.28, 4.25, .75], [1.67, 2.52, 2.36, 4.2, 2.1], [5.3, -1.12, 5.89, -.28, .8]]},
  modern: {kutu: [...MUT_, [-5.87, 1.24, -4.82, 3.96, .7], [-3.85, 1.96, -3.15, 3.24, .36], [-3.6, .1, -2.7, 1, 1], [.95, 1.78, 1.53, 4.12, .52], [-5.65, 3.75, -5.15, 4.25, 1.2], [-4.27, -2.97, -2.53, -2.03, .77], [-5.85, -3.7, -5.38, -1.75, 2.2], [3.3, 1.98, 5.3, 4.35, .7], [1.67, 2.5, 2.36, 4.22, 2.35], [5.38, -1.14, 5.85, -.26, .75]]},
  kira: {kutu: [[.2, 3.5, 1.05, 4.3, 1], [-.25, 3.85, .15, 4.25, .4], [-5.89, -3.35, -5.38, -2.1, 1.9], [5.3, -1.15, 5.85, -.25, .82]]}
};
/* x, z: evin ortası; y: döşeme; eski: kiralık evin eşyası */
export function evStil(town, x, z, y, eski) {
  const HAZIR = {}, set = {x0: x - 7, x1: x + 7, z0: z - 6, z1: z + 6, list: []}; SOLID.sets.push(set); let simdi = '';
  const sec = k => { const s = EVSTIL[k] ?? 'kira'; simdi = s; if (s && !HAZIR[s]) { const g = HAZIR[s] = new T.Group(); g.position.set(x, y + .04, z); town.add(g); YAKIN.push([g, x, z]); odaYukle(s, ODA[s].ates).then(q => { q.traverse(o => { if (o.isMesh) o.castShadow = false; }); g.add(q); tazele(g); eski.userData.kapali = simdi === s; ODAU.oV.value = +(simdi !== '' && HAZIR[simdi].children.length > 0); for (const o in HAZIR) if (o !== simdi && HAZIR[o].children.length) { odaBirak(HAZIR[o]); town.remove(HAZIR[o]); YAKIN.splice(YAKIN.findIndex(a => a[0] === HAZIR[o]), 1); delete HAZIR[o]; } }).catch(e => console.error('oda', s, e)); } eski.userData.kapali = !!s && HAZIR[s].children.length > 0; ODAU.oV.value = +eski.userData.kapali; for (const q in HAZIR) HAZIR[q].userData.kapali = q !== s; set.list = s ? ODA[s].kutu.map(([a, b, c, d, h]) => ({x0: x + a, z0: z + b, x1: x + c, z1: z + d, y0: y, y1: y + h})) : []; };
  return {sec, pismis: () => simdi && HAZIR[simdi].children.length > 0};
}
