/* ================= IŞIĞI PİŞMİŞ ODA =================
   Oda ve eşya Blender'da kuruldu, ışığı orada hesaplandı. Üç katman saklanır: gün (gökyüzü ve güneşin sekmesi), lambalar, ocak ateşi.
   Saat değişince katmanların payı değişir; oda gündüz pencereden, akşam lambadan aydınlanır. */
import {T, tazele} from './temel.js?v=29e6e383';
import {GLTFLoader, MeshoptDecoder} from './kit.js?v=29e6e383';
import {alev} from './yorehatira.js?v=29e6e383';
/* ışık geçiren cam bütün sahneyi ikinci kez çizdirir: sıradan saydam cama çevrilir */
const camsiz = q => { const K = new Map(); q.scene.traverse(o => { if (!o.isMesh || !(o.material.transmission > 0)) return; if (!K.has(o.material)) K.set(o.material, new T.MeshStandardMaterial({name: o.material.name, map: o.material.map, color: o.material.color, roughness: .08, metalness: .1, transparent: true, opacity: .34, depthWrite: false})); o.material = K.get(o.material); }); return q; };
const yuk0 = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), yuk = {loadAsync: y => yuk0.loadAsync(y).then(camsiz)}, dok = new T.TextureLoader();
export const ODAU = {oG: {value: 1}, oL: {value: .3}, oA: {value: 1}, oC: {value: new T.Color(1, 1, 1)}, oK: {value: 1}, oV: {value: 0}, oD: {value: 0}};
const YAMA = (s, tur, u) => {
  Object.assign(s.uniforms, ODAU, u); const D = tur === 'doku';
  s.vertexShader = (D ? 'attribute vec2 isikUv; varying vec2 vIu;\n' : 'attribute vec4 isikG; attribute vec4 isikL; varying vec4 vG; varying vec4 vL;\n') + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (D ? 'vIu = isikUv;' : 'vG = isikG; vL = isikL;'));
  s.fragmentShader = `uniform float oG, oL, oA, oK; uniform vec3 oC;\n` + (D ? 'uniform sampler2D iG, iL, iA; varying vec2 vIu;\n' : 'varying vec4 vG; varying vec4 vL;\n') + s.fragmentShader.replace('#include <lights_fragment_maps>', `
    { ${D ? 'vec3 a_ = texture2D(iG, vIu).rgb, b_ = texture2D(iL, vIu).rgb; float c_ = texture2D(iA, vIu).r;' : 'vec3 a_ = vG.rgb, b_ = vL.rgb; float c_ = vL.a;'}
      vec3 E_ = (a_ * a_ * oC * oG + b_ * b_ * oL + c_ * c_ * oA * vec3(1.25, .5, .16)) * 4. * oK; irradiance += E_ * PI; float o_ = dot(E_, vec3(.3, .59, .11));
      #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
        { vec3 y_ = getIBLRadiance(geometryViewDir, geometryNormal, material.roughness); float p_ = dot(y_, vec3(.3, .59, .11)); radiance += E_ * (.55 + min(p_ * .9, 1.8)) * clamp(.25 + o_ * 1.4, 0., 1.) * mix(.38, 1.1, metalnessFactor); }
      #endif
    }`);
};
/* açık hava: göğün görünen payı ortam ışığını kısar, akşam tezgâh lambası yanar */
const YAMAD = s => { s.uniforms.oD = ODAU.oD; s.vertexShader = 'attribute vec4 isikG; attribute vec4 isikL; varying vec4 vG; varying vec4 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = isikG; vL = isikL;'); s.fragmentShader = 'uniform float oD; varying vec4 vG; varying vec4 vL;\n' + s.fragmentShader.replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n{ vec3 g_ = vG.rgb * vG.rgb * 4., l_ = vL.rgb * vL.rgb * 4. * oD; irradiance = irradiance * g_ + l_ * PI; iblIrradiance *= g_; radiance = radiance * min(g_ * 1.15, vec3(1.)) + l_ * .3; }'); };
const KIT = new Map(), isikli = (m, tur, u, ad) => { const k = m.uuid + tur; if (KIT.has(k)) return KIT.get(k); const n = m.clone(); n.vertexColors = false; n.envMapIntensity = 1; if (n.normalMap) n.normalScale.set(.9, .9); n.onBeforeCompile = tur === 'acik' ? YAMAD : s => YAMA(s, tur, u); n.customProgramCacheKey = () => 'oda' + tur; n.userData.kalsin = 1; void ad; KIT.set(k, n); return n; };
const doku = y => dok.loadAsync(y).then(t => { t.flipY = false; t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.anisotropy = 4; return t; }).catch(() => null);
/* evin iç kapısı kendi ışığını taşımaz: oda pişmişse odanın ortalama ışığını alır */
export const odaKapi = m => { const n = m.clone(); n.onBeforeCompile = s => { Object.assign(s.uniforms, ODAU); s.fragmentShader = 'uniform float oG, oL, oK, oV; uniform vec3 oC;\n' + s.fragmentShader.replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n{ vec3 E_ = (vec3(.30, .29, .27) * oC * oG + vec3(.36, .28, .19) * oL) * oK * PI; vec3 n_ = inverseTransformDirection(normal, viewMatrix); E_ *= .84 + .34 * n_.y + .12 * n_.x + .08 * n_.z; irradiance = mix(irradiance, E_, oV); iblIrradiance *= 1. - oV; }'); }; n.customProgramCacheKey = () => 'odakapi'; return n; };
/* ad: varlik/ev/<ad>.glb. Dönüş: grup, ateşi varsa alevi de içinde */
export async function odaYukle(ad, ates) {
  const y = `./varlik/ev/${ad}`, [q, g, l, a] = await Promise.all([yuk.loadAsync(y + '.glb'), doku(y + '_g.webp'), doku(y + '_l.webp'), ates ? doku(y + '_a.webp') : null]);
  const bos = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); bos.needsUpdate = true; const u = {iG: {value: g}, iL: {value: l}, iA: {value: a ?? bos}}, G = q.scene; const isi = [];
  G.traverse(o => { if (!o.isMesh) return; const A = o.geometry.attributes, D = !!A.uv1 && !A.color; o.userData.kalsin = true; if (!D && !A.color) { const m = o.material; if (m.emissive.getHex()) isi.push([m, m.emissiveIntensity]); return; } if (D) o.geometry.setAttribute('isikUv', A.uv1); else { o.geometry.setAttribute('isikG', A.color); o.geometry.setAttribute('isikL', A.color_1); } for (const k of ['uv1', 'color', 'color_1', 'color_2']) if (A[k]) o.geometry.deleteAttribute(k); o.material = isikli(o.material, D ? 'doku' : 'kose', u); if (o.material.emissiveIntensity && o.material.emissive.getHex()) isi.push([o.material, o.material.emissiveIntensity]); o.castShadow = false; o.receiveShadow = true; });
  if (ates) for (const [x, y_, z, k] of ates) alev(G, x, y_, z, k); tazele(G); G.userData.isi = isi; return G;
}
/* pişmiş malzemenin başka renkte ikizi */
export const renkli = (m, renk, isi = 0) => { const n = m.clone(); n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey; n.color.setHex(renk); if (isi) { n.emissive.setHex(renk); n.emissiveIntensity = isi; } return n; };
/* pazar gibi dışarıda duran, gölgesi köşeye pişmiş parça */
export async function acikYukle(yol) { const q = await yuk.loadAsync(yol), G = q.scene; G.traverse(o => { if (!o.isMesh) return; const A = o.geometry.attributes; if (A.color) { o.geometry.setAttribute('isikG', A.color); if (A.color_1) o.geometry.setAttribute('isikL', A.color_1); } for (const k of ['color', 'color_1', 'color_2']) if (A[k]) o.geometry.deleteAttribute(k); if (o.geometry.attributes.isikG) o.material = isikli(o.material, 'acik'); o.castShadow = o.receiveShadow = true; o.userData.kalsin = true; }); tazele(G); return G; }
/* başka eve geçince eskisi ekran kartından silinir */
export const odaBirak = g => g.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); const m = o.material; for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) m[k]?.dispose?.(); m.dispose?.(); });
/* her karede: gece 0-1, bulut 0-1 */
export const odaIsik = (gece, bulut, t) => { ODAU.oG.value = (1 - gece * .965) * (1 - bulut * .38); ODAU.oC.value.setRGB(1 - gece * .5, 1 - gece * .3, 1); ODAU.oL.value = .07 + bulut * .16 + gece * .8; ODAU.oD.value = Math.max(0, gece * 1.25 - .15); ODAU.oA.value = (.8 + .28 * Math.sin(t * 9.1) * Math.sin(t * 5.3) + .14 * Math.sin(t * 23)) * (.55 + gece * .6); };
