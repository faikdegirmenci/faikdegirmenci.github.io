/* ================= GÖKYÜZÜ VE IŞIK: gerçek gökyüzü fotoğrafları saate ve havaya göre birbirine geçer ================= */
import {T, clamp, lerp, GECEU} from './temel.js?v=00e18d9f';
const AD = ['sabah', 'gunduz', 'ikindi', 'aksam', 'kapali'], BIL = await fetch('./varlik/gok/gok.json').then(r => r.json()), LD = new T.TextureLoader();
export const gokHazir = []; const RES = Object.fromEntries(AD.map(k => { let ok; gokHazir.push(new Promise(r => { ok = r; })); const t = LD.load(`./varlik/gok/${k}.jpg`, ok, undefined, ok); t.wrapS = T.RepeatWrapping; t.minFilter = T.LinearFilter; t.generateMipmaps = false; return [k, t]; }));
// saat, gökyüzü, ışık gücü, güneş gücü, güneş rengi, gece payı
const GUN = [[0, 'aksam', .16, .46, 0x9fb4ff, 1], [4.8, 'aksam', .16, .42, 0x9fb4ff, 1], [6, 'sabah', .5, .9, 0xffb27a, .25], [7.2, 'sabah', .92, 3.4, 0xffcf9c, 0], [9.5, 'gunduz', 1, 5.4, 0xffeed6, 0], [12.5, 'gunduz', 1.05, 6, 0xfff4e6, 0], [15.5, 'gunduz', 1, 5.4, 0xffefd8, 0], [17, 'ikindi', .95, 4.6, 0xffd8a4, 0], [18.6, 'ikindi', .8, 3.4, 0xffb572, 0], [19.5, 'aksam', .55, 1, 0xff9a66, .2], [20.8, 'aksam', .24, .44, 0xa9b4ff, .85], [22, 'aksam', .16, .46, 0x9fb4ff, 1], [24, 'aksam', .16, .46, 0x9fb4ff, 1]].map(([h, k, g, s, c, n]) => ({h, k, g, s, c: new T.Color(c), n}));
const SR = new T.Vector3(), SU = new T.Vector3();
export function gokYap(scene, gl) {
  const u = {a: {value: RES.gunduz}, b: {value: RES.gunduz}, c: {value: RES.kapali}, k: {value: 0}, w: {value: 0}, da: {value: 0}, db: {value: 0}, dc: {value: 0}, g: {value: 1}, n: {value: 0}, t: {value: new T.Vector3(1, 1, 1)}, f: {value: new T.Color()}, z: {value: new T.Color(.16, .15, .12)}, m: {value: 60}, s: {value: new T.Vector3(0, 1, 0)}, y: {value: 0}, zaman: {value: 0}};
  const mat = new T.ShaderMaterial({side: T.BackSide, depthWrite: false, fog: false, uniforms: u, vertexShader: 'varying vec3 v;void main(){v=(modelMatrix*vec4(position,0.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 v;uniform sampler2D a,b,c;uniform float k,w,da,db,dc,g,n,m,y,zaman;uniform vec3 t,f,z,s;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 al(sampler2D q,vec3 d,float r){float e=asin(clamp(d.y,-1.,1.));vec2 uv=vec2(fract((atan(d.z,d.x)-r)/6.2831853+.5),1.-(512.-e*325.949)/520.);vec3 x=pow(texture2D(q,uv).rgb,vec3(2.2));return x/(1.002-min(x,vec3(1.)));}
void main(){vec3 d=normalize(v),e=normalize(vec3(d.x,max(d.y,.002),d.z)),r=mix(al(a,e,da),al(b,e,db),k)*t;float l=dot(r,vec3(.33));r=mix(r,al(c,e,dc)*1.05,w)*g;
 if(n>.01){vec3 q=mix(vec3(.02,.034,.075),vec3(.006,.011,.032),sqrt(max(e.y,0.)));q+=l*vec3(.05,.06,.1);vec3 i=floor(d*190.),o=fract(d*190.)-.5;float p=step(.9965,h1(i))*smoothstep(.32,.0,length(o))*(.5+.5*sin(zaman*2.+h1(i+3.)*40.));q+=p*vec3(.9,.95,1.1)*smoothstep(.03,.3,d.y)*(1.-w);float ay=dot(d,normalize(vec3(-s.x,abs(s.y)*.8+.35,.5)));q+=vec3(1.5,1.55,1.7)*smoothstep(.99984,.9999,ay)*(1.-w)+vec3(.12,.15,.24)*pow(max(ay,0.),180.)*(1.-w*.7);r=mix(r,q*(1.-w*.6),smoothstep(0.,1.,n)*n);}
 r=min(r,vec3(m));r=mix(r,f,smoothstep(.09,-.005,d.y)*.85);if(d.y<0.)r=mix(f,z*g,y);gl_FragColor=vec4(r,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}), kubbe = new T.Mesh(new T.SphereGeometry(900, 32, 20), mat); kubbe.frustumCulled = false; kubbe.renderOrder = -10; scene.add(kubbe);
  scene.fog = new T.Fog(0xbfd9ea, 150, 1150); scene.background = null; scene.backgroundRotation?.set(0, 0, 0);
  /* gölge haritaları: yakın ±36 metre ince, uzak ±270 metre kaba; her birinden iki tane. Haritanın yönü adım adım değişir ki kenarlar kıpırdamasın, adımlar birbirine yumuşak geçer */
  const YK = 36, UZ = 270, GK = [0, 1, 2, 3].map(i => { const l = new T.DirectionalLight(0x000000, 0), h = l.shadow, r = i < 2 ? YK : UZ; l.castShadow = true; h.mapSize.set(i < 2 ? 1536 : 2048, i < 2 ? 1536 : 2048); Object.assign(h.camera, {left: -r, right: r, top: r, bottom: -r, near: 1, far: i < 2 ? 230 : 900}); h.bias = i < 2 ? -.0004 : -.0006; h.normalBias = i < 2 ? .045 : .35; h.autoUpdate = false; h.intensity = 0; if (i > 1) l.layers.enable(5); scene.add(l, l.target); return l; });
  const sun = new T.DirectionalLight(0xffffff, 3); scene.add(sun, sun.target); const yon = [new T.Vector3(), new T.Vector3()], uzM = new T.Vector3(1e9, 0, 0); let ak = 0, gec = 0, gecB = 0, sonAd = -99, ilk = 1, uzGerek = 0, kn = 0, taze = 0;
  /* harita, ışığın gözünden tam piksele oturur: oyuncu yürürken gölge kenarı kaymaz */
  const oturt = (l, s, at, y0, d) => { const c = l.shadow, t = 2 * c.camera.right / c.mapSize.x, r = SR.set(s.z, 0, -s.x).normalize(), y = SU.crossVectors(s, r), a = at.x * r.x + at.z * r.z + y0 * r.y, b = at.x * y.x + at.z * y.z + y0 * y.y; l.target.position.set(at.x, y0, at.z).addScaledVector(r, Math.round(a / t) * t - a).addScaledVector(y, Math.round(b / t) * t - b); l.position.copy(l.target.position).addScaledVector(s, d); };
  const golgeYon = (s, at, z) => {
    if (api.sabit) { oturt(GK[ak], s, at, at.y, 115); return; } if (z < gecB || z < sonAd) { gecB = sonAd = z - 99; gec = 0; }
    if (ilk || api.golgeYenile || !gec && yon[ak].dot(s) < .8) { ilk = api.golgeYenile = gec = 0; yon[ak].copy(s); sonAd = z; uzGerek |= 1 << ak; taze |= 1 << ak; }
    else if (!gec && yon[ak].dot(s) < .9997 && z - sonAd > 3.4) { gec = 1e-4; gecB = z; yon[1 - ak].copy(s); uzGerek |= 2 >> ak; taze |= 2 >> ak; }
    let k = 0; if (gec) { gec = clamp((z - gecB) / 1.5, 1e-4, 1); k = gec * gec * (3 - 2 * gec); if (gec >= 1) { ak = 1 - ak; gec = 0; k = 0; sonAd = z; } }
    if (Math.hypot(uzM.x - at.x, uzM.z - at.z) > 60) { uzM.copy(at); uzGerek |= gec ? 3 : 1 << ak; } for (const i of [0, 1]) { const w = i === ak ? 1 - k : k; GK[i].shadow.intensity = GK[i + 2].shadow.intensity = w; oturt(GK[i], yon[i], at, at.y, 115); if (uzGerek >> i & 1) oturt(GK[i + 2], yon[i], uzM.x > 1e8 ? at : uzM, 0, 420); }
  };
  /* uzak haritaya yalnız yerinde duranlar girer: giden arabanın gölgesi yolda kalmasın. n: yakın haritanın boyu, sik: kaç karede bir */
  const uzK = new T.PerspectiveCamera(1, 1, .1, .2), uzR = new T.WebGLRenderTarget(1, 1), bosM = new T.MeshBasicMaterial(); uzK.position.set(0, -9000, 0); uzK.layers.set(5); const dur = o => { const u = o.userData; if (u.kim || u.roll !== undefined || u.yolda !== undefined || o.isSkinnedMesh || o.isCamera) return; if (o.isMesh && o.castShadow) o.layers.enable(5); for (const c of o.children) dur(c); };
  const golgeCiz = (gl, n, sik, hizli) => { gl.shadowMap.autoUpdate = false; for (const i of [0, 1]) { const h = GK[i].shadow; if (h.mapSize.x !== n) { h.mapSize.set(n, n); h.map?.dispose(); h.map = null; taze |= 1 << i; } }
    if (uzGerek && !api.sabit) { for (const c of scene.children) dur(c); const o = scene.overrideMaterial, t = gl.getRenderTarget(), ac = gl.autoClear; for (const i of [0, 1]) GK[i + 2].shadow.needsUpdate = !!(uzGerek >> i & 1); uzGerek = 0; gl.shadowMap.needsUpdate = true; scene.overrideMaterial = bosM; gl.autoClear = true; gl.setRenderTarget(uzR); gl.render(scene, uzK); gl.setRenderTarget(t); gl.autoClear = ac; scene.overrideMaterial = o; }
    const s = kn++ % sik === 0; for (const i of [0, 1]) { const h = GK[i].shadow; h.needsUpdate = !!(taze >> i & 1) || !!api.sabit && i === ak || h.intensity > 0 && s && (hizli || !gec || i !== ak); if (h.needsUpdate) gl.shadowMap.needsUpdate = true; } taze = 0; };
  /* yansıma ve dolgu ışığı: kubbe küçük bir küpe çekilir, gökyüzü değiştikçe yenilenir */
  const es = new T.Scene(), ek = new T.Mesh(kubbe.geometry, mat), rt = new T.WebGLCubeRenderTarget(128, {type: T.HalfFloatType}), kc = new T.CubeCamera(.1, 2000, rt), pm = new T.PMREMGenerator(gl); ek.frustumCulled = false; es.add(ek); let env = null, imza = '', son = -9;
  const cevre = () => { const f = u.y.value, m = u.m.value; u.y.value = 1; u.m.value = 5; kc.update(gl, es); u.y.value = f; u.m.value = m; const e = pm.fromCubemap(rt.texture, env); env = e; scene.environment = e.texture; };
  const A = new T.Color(), B = new T.Color(), KAR = new T.Color(1.1, 1.13, 1.2), api = {golgeCiz, night: 0, wet: 0, tint: [1, 1, 1], kar: 0, sun, gunes: u.s.value};
  api.light = (h, at, zaman = 0) => {
    let i = 0; while (GUN[i + 1].h < h) i++; const P = GUN[i], Q = GUN[i + 1], k = (h - P.h) / (Q.h - P.h), w = api.wet, day = lerp(P.g, Q.g, k), gece = lerp(P.n, Q.n, k), ang = clamp((h - 5) / 15.5, .05, .95) * Math.PI, s = u.s.value.set(Math.cos(ang) * .95, Math.sin(ang) * .66 + .07, -.52).normalize(), az = Math.atan2(s.z, s.x);
    u.a.value = RES[P.k]; u.b.value = RES[Q.k]; u.k.value = k; u.w.value = w * .96; u.da.value = az - BIL[P.k].az; u.db.value = az - BIL[Q.k].az; u.dc.value = az * .3; u.g.value = day; u.n.value = gece; u.t.value.set(...api.tint); u.zaman.value = zaman;
    A.setRGB(...BIL[P.k].uf); B.setRGB(...BIL[Q.k].uf); A.lerp(B, k); A.setRGB(A.r * api.tint[0], A.g * api.tint[1], A.b * api.tint[2]); B.setRGB(...BIL.kapali.uf).multiplyScalar(1.5); A.lerp(B, w).multiplyScalar(day); B.setRGB(.022, .034, .07); A.lerp(B, gece * .92); u.f.value.copy(A); scene.fog.color.copy(A); /* gerçek dağlar varken hava kilometrelerce açıktır */ scene.fog.near = api.acik ? 20 : 150 - w * 110; scene.fog.far = api.acik ? 6200 - w * 5300 : 1250 - w * 640;
    u.z.value.setRGB(.17, .16, .125); if (api.kar) u.z.value.lerp(KAR, .5 * api.kar);
    sun.color.lerpColors(P.c, Q.c, k); sun.intensity = lerp(P.s, Q.s, k) * (1 - w * .86); sun.target.position.copy(at); sun.position.copy(at).addScaledVector(s, 115); golgeYon(s, at, zaman); kubbe.position.copy(at); api.night = gece; GECEU.uGe.value = gece * (1 - w * .3); scene.environmentIntensity = lerp(lerp(.95, 1.15, w), 2.3, gece) * (api.los ?? 1);
    const g = [h * 5 | 0, w * 8 | 0, api.tint, api.kar].join(); if (g !== imza && (zaman - son > 3 || zaman < son || !env)) { imza = g; son = zaman; api.isikNo = g; cevre(); }
  };
  api.yenile = () => { imza = ''; son = -9; api.golgeYenile = 1; }; return api;
}
