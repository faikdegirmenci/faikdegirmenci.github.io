/* ================= GÖKYÜZÜ VE IŞIK: gerçek gökyüzü fotoğrafları saate ve havaya göre birbirine geçer ================= */
import {T, clamp, lerp} from './temel.js?v=caa27c6b';
const AD = ['sabah', 'gunduz', 'ikindi', 'aksam', 'kapali'], BIL = await fetch('./varlik/gok/gok.json').then(r => r.json()), LD = new T.TextureLoader();
export const gokHazir = []; const RES = Object.fromEntries(AD.map(k => { let ok; gokHazir.push(new Promise(r => { ok = r; })); const t = LD.load(`./varlik/gok/${k}.jpg`, ok, undefined, ok); t.wrapS = T.RepeatWrapping; t.minFilter = T.LinearFilter; t.generateMipmaps = false; return [k, t]; }));
// saat, gökyüzü, ışık gücü, güneş gücü, güneş rengi, gece payı
const GUN = [[0, 'aksam', .16, .22, 0x9fb4ff, 1], [4.8, 'aksam', .16, .2, 0x9fb4ff, 1], [6, 'sabah', .5, .9, 0xffb27a, .25], [7.2, 'sabah', .92, 3.4, 0xffcf9c, 0], [9.5, 'gunduz', 1, 5.4, 0xffeed6, 0], [12.5, 'gunduz', 1.05, 6, 0xfff4e6, 0], [15.5, 'gunduz', 1, 5.4, 0xffefd8, 0], [17, 'ikindi', .95, 4.6, 0xffd8a4, 0], [18.6, 'ikindi', .8, 3.4, 0xffb572, 0], [19.5, 'aksam', .55, 1, 0xff9a66, .2], [20.8, 'aksam', .24, .26, 0xa9b4ff, .85], [22, 'aksam', .16, .22, 0x9fb4ff, 1], [24, 'aksam', .16, .22, 0x9fb4ff, 1]].map(([h, k, g, s, c, n]) => ({h, k, g, s, c: new T.Color(c), n}));
const SR = new T.Vector3(), SU = new T.Vector3();
export function gokYap(scene, gl) {
  const u = {a: {value: RES.gunduz}, b: {value: RES.gunduz}, c: {value: RES.kapali}, k: {value: 0}, w: {value: 0}, da: {value: 0}, db: {value: 0}, dc: {value: 0}, g: {value: 1}, n: {value: 0}, t: {value: new T.Vector3(1, 1, 1)}, f: {value: new T.Color()}, z: {value: new T.Color(.16, .15, .12)}, m: {value: 60}, s: {value: new T.Vector3(0, 1, 0)}, y: {value: 0}, zaman: {value: 0}};
  const mat = new T.ShaderMaterial({side: T.BackSide, depthWrite: false, fog: false, uniforms: u, vertexShader: 'varying vec3 v;void main(){v=(modelMatrix*vec4(position,0.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 v;uniform sampler2D a,b,c;uniform float k,w,da,db,dc,g,n,m,y,zaman;uniform vec3 t,f,z,s;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 al(sampler2D q,vec3 d,float r){float e=asin(clamp(d.y,-1.,1.));vec2 uv=vec2(fract((atan(d.z,d.x)-r)/6.2831853+.5),1.-(512.-e*325.949)/520.);vec3 x=pow(texture2D(q,uv).rgb,vec3(2.2));return x/(1.002-min(x,vec3(1.)));}
void main(){vec3 d=normalize(v),e=normalize(vec3(d.x,max(d.y,.002),d.z)),r=mix(al(a,e,da),al(b,e,db),k)*t;float l=dot(r,vec3(.33));r=mix(r,al(c,e,dc)*1.05,w)*g;
 if(n>.01){vec3 q=mix(vec3(.02,.034,.075),vec3(.006,.011,.032),sqrt(max(e.y,0.)));q+=l*vec3(.05,.06,.1);vec3 i=floor(d*190.),o=fract(d*190.)-.5;float p=step(.9965,h1(i))*smoothstep(.32,.0,length(o))*(.5+.5*sin(zaman*2.+h1(i+3.)*40.));q+=p*vec3(.9,.95,1.1)*smoothstep(.03,.3,d.y);float ay=dot(d,normalize(vec3(-s.x,abs(s.y)*.8+.35,.5)));q+=vec3(1.5,1.55,1.7)*smoothstep(.99972,.9998,ay)+vec3(.12,.15,.24)*pow(max(ay,0.),180.);r=mix(r,q*(1.-w*.6),smoothstep(0.,1.,n)*n);}
 r=min(r,vec3(m));r=mix(r,f,smoothstep(.09,-.005,d.y)*.85);if(d.y<0.)r=mix(f,z*g,y);gl_FragColor=vec4(r,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}), kubbe = new T.Mesh(new T.SphereGeometry(900, 32, 20), mat); kubbe.frustumCulled = false; scene.add(kubbe);
  scene.fog = new T.Fog(0xbfd9ea, 150, 1150); scene.background = null; scene.backgroundRotation?.set(0, 0, 0);
  const sun = new T.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 230}); sun.shadow.bias = -.0004; sun.shadow.normalBias = .045; scene.add(sun, sun.target);
  /* yansıma ve dolgu ışığı: kubbe küçük bir küpe çekilir, gökyüzü değiştikçe yenilenir */
  const es = new T.Scene(), ek = new T.Mesh(kubbe.geometry, mat), rt = new T.WebGLCubeRenderTarget(128, {type: T.HalfFloatType}), kc = new T.CubeCamera(.1, 2000, rt), pm = new T.PMREMGenerator(gl); ek.frustumCulled = false; es.add(ek); let env = null, imza = '', son = -9;
  const cevre = () => { const f = u.y.value, m = u.m.value; u.y.value = 1; u.m.value = 5; kc.update(gl, es); u.y.value = f; u.m.value = m; const e = pm.fromCubemap(rt.texture, env); env = e; scene.environment = e.texture; };
  const A = new T.Color(), B = new T.Color(), KAR = new T.Color(1.1, 1.13, 1.2), api = {night: 0, wet: 0, tint: [1, 1, 1], kar: 0, sun, gunes: u.s.value};
  api.light = (h, at, zaman = 0) => {
    let i = 0; while (GUN[i + 1].h < h) i++; const P = GUN[i], Q = GUN[i + 1], k = (h - P.h) / (Q.h - P.h), w = api.wet, day = lerp(P.g, Q.g, k), gece = lerp(P.n, Q.n, k), ang = clamp((h - 5) / 15.5, .05, .95) * Math.PI, s = u.s.value.set(Math.cos(ang), Math.sin(ang) * .95 + .08, -.42).normalize(), az = Math.atan2(s.z, s.x);
    u.a.value = RES[P.k]; u.b.value = RES[Q.k]; u.k.value = k; u.w.value = w * .96; u.da.value = az - BIL[P.k].az; u.db.value = az - BIL[Q.k].az; u.dc.value = az * .3; u.g.value = day; u.n.value = gece; u.t.value.set(...api.tint); u.zaman.value = zaman;
    A.setRGB(...BIL[P.k].uf); B.setRGB(...BIL[Q.k].uf); A.lerp(B, k); A.setRGB(A.r * api.tint[0], A.g * api.tint[1], A.b * api.tint[2]); B.setRGB(...BIL.kapali.uf).multiplyScalar(1.5); A.lerp(B, w).multiplyScalar(day); B.setRGB(.022, .034, .07); A.lerp(B, gece * .92); u.f.value.copy(A); scene.fog.color.copy(A); scene.fog.near = 150 - w * 110; scene.fog.far = 1250 - w * 640;
    u.z.value.setRGB(.17, .16, .125); if (api.kar) u.z.value.lerp(KAR, .5 * api.kar);
    sun.color.lerpColors(P.c, Q.c, k); sun.intensity = lerp(P.s, Q.s, k) * (1 - w * .86); sun.target.position.copy(at); B.setRGB(0, 0, 0); { /* gölge haritası oyuncuyla kayarken kenarlar titremesin: ışığın gözünden tam piksele oturtulur */ const t = 2 * sun.shadow.camera.right / sun.shadow.mapSize.x, r = SR.set(s.z, 0, -s.x).normalize(), y = SU.crossVectors(s, r), a = at.dot(r), b = at.dot(y); sun.target.position.addScaledVector(r, Math.round(a / t) * t - a).addScaledVector(y, Math.round(b / t) * t - b); } sun.position.copy(sun.target.position).addScaledVector(s, 115); kubbe.position.copy(at); api.night = gece; scene.environmentIntensity = lerp(lerp(.92, 1.15, w), 2.1, gece);
    const g = [h * 5 | 0, w * 8 | 0, api.tint, api.kar].join(); if (g !== imza && (zaman - son > 3 || zaman < son || !env)) { imza = g; son = zaman; cevre(); }
  };
  api.yenile = () => { imza = ''; son = -9; }; return api;
}
