/* ================= GÖRÜNÜM: ıslak zeminde yansıma, yıpranmış asfalt, gece farları ve ışık huzmeleri, sinema odağı ================= */
import {YOLT} from './norkap.js?v=16f9f299';
import {T, M, clamp, lerp, mesh} from './temel.js?v=16f9f299';
import {VignetteEffect} from './kit.js?v=16f9f299';
import {mergeGeometries} from './kit.js?v=16f9f299'; import {LU, YANSI} from './isiklar.js?v=16f9f299';
const bosT = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); bosT.needsUpdate = true;
export const YER_ = {is: {value: 0}, yag: {value: 0}, za: {value: 0}, yt: {value: bosT}, ym: {value: new T.Matrix4()}, ya: {value: 0}};
const GUR = `
uniform float uIs,uYag,uZa,uYa,uLg,uNem;uniform vec4 uLA[12],uLB[12];uniform sampler2D uYt;uniform mat4 uYm;varying vec3 vDun;varying float vUst;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gu(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
`;
/* yüzeye yıpranma, su ve yansıma ekler. asfalt: yama, çatlak, yağ lekesi de gelir */
function islakYuzey(m, {asfalt = false, pay = 1} = {}) {
  const eski = m.onBeforeCompile, ad = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { eski(s, r); Object.assign(s.uniforms, {uIs: YER_.is, uYag: YER_.yag, uZa: YER_.za, uYt: YER_.yt, uYm: YER_.ym, uYa: YER_.ya, uLA: LU.a, uLB: LU.b, uLg: LU.g, uNem: LU.nem});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDun;varying float vUst;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvDun = (modelMatrix * vec4(transformed, 1.)).xyz; vUst = normalize(mat3(modelMatrix) * objectNormal).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GUR).replace('#include <map_fragment>', `#include <map_fragment>
 vec2 dp = vDun.xz; float g1 = gu(dp * .11 + 3.), g2 = gu(dp * .52 + 9.), g3 = gu(dp * 2.1); float yk = 1. - smoothstep(18., 60., length(vViewPosition));
 ${asfalt ? `{ vec2 h = dp / vec2(6.3, 2.9), c = floor(h), f = fract(h); float r = hs(c + 11.); vec2 e = min(f, 1. - f) * vec2(6.3, 2.9); float ic = step(r, .11) * smoothstep(.10, .14, min(e.x, e.y) + g3 * .05), ke = step(r, .11) * (1. - smoothstep(.02, .07, abs(min(e.x, e.y) + g3 * .05 - .12))); /* yama */ diffuseColor.rgb *= 1. - .15 * ic - .2 * ke * yk;
 float ca = abs(gu(dp * .75 + g3 * .9) - .5), cm = smoothstep(.5, .72, g1) * yk; diffuseColor.rgb *= 1. - .5 * cm * (1. - smoothstep(.004, .016, ca)); /* çatlak */
 float yg = smoothstep(.80, .93, gu(dp * 1.15 + 31.)) * smoothstep(.45, .7, g2); diffuseColor.rgb *= 1. - .3 * yg; diffuseColor.rgb *= .93 + .16 * g1 - .06 * g2; }` : `diffuseColor.rgb *= .9 + .17 * g1 - .07 * smoothstep(.55, .9, gu(dp * .9 + 5.));`}
 float cukur = smoothstep(.53, .66, g1 * .42 + g2 * .58 + (uIs - .55) * .12), su = uIs * mix(.36, 1., cukur) * step(.6, vUst) * ${pay.toFixed(2)};
 diffuseColor.rgb *= 1. - .5 * su;`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, .07, su);').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 vec2 dal = vec2(0.); if (su > .02) { normal = normalize(mix(normal, normalize(vNormal), su * .92)); if (uYag > .05) { vec2 q = dp * 3.1, i = floor(q), f = fract(q) - .5; float t = fract(uZa * 1.3 + hs(i)), d = length(f + (hs(i + 3.) - .5) * .5); dal = (f / max(d, .02)) * sin((d - t * .5) * 46.) * smoothstep(.09, .0, abs(d - t * .5)) * (1. - t) * uYag * yk; } dal += (vec2(gu(dp * 5. + uZa * .4), gu(dp * 5. + 40. - uZa * .4)) - .5) * .16; }`).replace('#include <opaque_fragment>', `
 if (uYa > .01 && su > .02) { vec4 q = uYm * vec4(vDun, 1.); vec2 u = q.xy / q.w; float dz = (1. - cukur) * .035 + .004; vec3 y = vec3(0.); for (int i = 0; i < 5; i++) { float k = (float(i) - 2.) * .5; vec3 t = textureLod(uYt, clamp(u + dal * .03 + vec2((g3 - .5) * dz * .3, k * dz), .002, .998), 0.).rgb; y += (t.r >= 0. && t.g >= 0. && t.b >= 0. ? min(t, vec3(3.)) : vec3(0.)) * (i == 2 ? .32 : .17); } float F = .05 + .95 * pow(1. - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0., 1.), 4.); outgoingLight = mix(outgoingLight, y, clamp(F * 1.35 + .05, 0., .74) * su * uYa); }` + YANSI.replace('ISPAY', `${(pay * 1.15).toFixed(2)}`) + `#include <opaque_fragment>`); }; m.customProgramCacheKey = () => ad + 'islak' + asfalt + pay; m.needsUpdate = true; }
islakYuzey(M.asphalt, {asfalt: true}); islakYuzey(M.paving, {pay: .44}); if (window.ULKE === 'no') islakYuzey(YOLT(), {pay: .62});

/* yerin aynası: sahne ters kamerayla küçük bir resme çizilir, yalnız yer ıslakken */
export class Ayna {
  constructor(gl, sahne) { this.gl = gl; this.sahne = sahne; this.cam = new T.PerspectiveCamera(); this.rt = new T.WebGLRenderTarget(400, 225, {type: T.HalfFloatType, samples: 0}); this.n = 0; this.gizle = []; }
  ciz(cam, kal) { const is = YER_.is.value; if (is < .06 || cam.position.y > 60) { YER_.ya.value = 0; return; } const her = [3, 2, 1][kal], en = [400, 640, 960][kal], w = en, h = Math.round(en / cam.aspect); if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h); YER_.ya.value = 1; /* kamera döndüyse ya da yürüdüyse beklemeden yenilenir */ const e = this.son ??= new Float32Array(16).fill(9), k = cam.matrixWorld.elements; let f = 0; for (let i = 0; i < 16; i++) f = Math.max(f, Math.abs(k[i] - e[i]) * (i > 11 ? .12 : 1)); f = Math.max(f, Math.abs((this.fov ?? 0) - cam.fov) * .03); if (this.n++ % her && f < .012) return; e.set(k); this.fov = cam.fov;
    const Y = .03, c = this.cam, V = AY.p.setFromMatrixPosition(cam.matrixWorld); if (V.y < Y + .05) return; const R = AY.r.extractRotation(cam.matrixWorld); const bak = AY.b.set(0, 0, -1).applyMatrix4(R).add(V); c.position.set(V.x, 2 * Y - V.y, V.z); c.up.set(0, 1, 0).applyMatrix4(R); c.up.y *= -1; c.up.negate(); c.up.set(0, 1, 0).applyMatrix4(R); c.up.reflect(AY.n); c.lookAt(bak.x, 2 * Y - bak.y, bak.z); c.near = cam.near; c.far = Math.min(cam.far, 900); c.fov = cam.fov; c.aspect = cam.aspect; c.updateMatrixWorld(true); c.projectionMatrix.copy(cam.projectionMatrix);
    YER_.ym.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    /* yerin altını kesen eğik ön düzlem */ const P = AY.pl.setFromNormalAndCoplanarPoint(AY.n, AY.o.set(0, Y + .02, 0)).applyMatrix4(c.matrixWorldInverse), cl = AY.c.set(P.normal.x, P.normal.y, P.normal.z, P.constant), m = c.projectionMatrix.elements, q = AY.q; q.x = (Math.sign(cl.x) + m[8]) / m[0]; q.y = (Math.sign(cl.y) + m[9]) / m[5]; q.z = -1; q.w = (1 + m[10]) / m[14]; cl.multiplyScalar(2 / cl.dot(q)); m[2] = cl.x; m[6] = cl.y; m[10] = cl.z + 1; m[14] = cl.w;
    const g = this.gl, eski = g.getRenderTarget(), ac = g.autoClear, gz = this.gizle.filter(o => o.visible); for (const o of gz) o.visible = false; YER_.yt.value = bosT; g.autoClear = true; g.setRenderTarget(this.rt); g.render(this.sahne, c); g.setRenderTarget(eski); g.autoClear = ac; YER_.yt.value = this.rt.texture; for (const o of gz) o.visible = true; }
}
const AY = {p: new T.Vector3(), b: new T.Vector3(), o: new T.Vector3(), n: new T.Vector3(0, 1, 0), r: new T.Matrix4(), pl: new T.Plane(), c: new T.Vector4(), q: new T.Vector4()};

/* --- ışık: farlar, stoplar, havada görünen huzme, yere düşen ışık. bir araç tek çizim --- */
const GECE = {g: {value: 0}, s: {value: 0}}; export const geceIsik = (g, s) => { GECE.g.value = g; GECE.s.value = s; };
const isikM = new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, forceSinglePass: true, uniforms: {uG: GECE.g, uS: GECE.s}, vertexShader: `attribute float tip;attribute vec2 kay;varying float vT;varying vec2 vU;varying float vK;
void main(){vT=tip;vU=uv;vec3 p=position;mat4 mo=modelMatrix;
#ifdef USE_INSTANCING
mo=modelMatrix*instanceMatrix;
#endif
vec4 v=viewMatrix*mo*vec4(p,1.);vK=1.;if(tip<1.5){vec3 yn=normalize((viewMatrix*mo*vec4(0.,0.,tip<.5?1.:-1.,0.)).xyz);vK=smoothstep(-.05,.55,dot(yn,normalize(-v.xyz)));v.xy+=kay*(.6+.4*vK);v.z+=.12;}else if(tip<2.5){vec3 n=normalize((viewMatrix*mo*vec4(normal,0.)).xyz);vK=pow(abs(dot(n,normalize(-v.xyz))),1.6);}gl_Position=projectionMatrix*v;}`, fragmentShader: `uniform float uG,uS;varying float vT;varying vec2 vU;varying float vK;
void main(){vec3 c;float a;if(vT<1.5){float d=length(vU-.5)*2.;a=(pow(max(0.,1.-d),2.6)*.85+smoothstep(.24,.08,d)*1.3)*vK*uG;c=vT<.5?vec3(1.,.93,.78)*1.5:vec3(1.,.09,.05)*1.1;}else if(vT<2.5){a=vK*pow(max(0.,1.-vU.y),1.7)*smoothstep(0.,.05,vU.y)*uG*(.05+uS*.3);c=vec3(1.,.92,.76);}else if(vT<3.5){float x=abs(vU.x-.5)*2.;a=(1.-smoothstep(.25,1.,x))*smoothstep(0.,.14,vU.y)*pow(max(0.,1.-vU.y),1.5)*uG*.36;c=vec3(1.,.9,.7);}else{a=0.;c=vec3(0.);}gl_FragColor=vec4(c*a,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}); isikM.toneMapped = false; isikM.userData.canli = 1;
const huzme = (r0, r1, L, tip) => { const g = new T.CylinderGeometry(r0, r1, L, 20, 1, true).translate(0, -L / 2, 0), n = g.attributes.position.count, u = g.attributes.uv; for (let i = 0; i < n; i++) u.setY(i, 1 - u.getY(i)); g.setAttribute('tip', new T.BufferAttribute(new Float32Array(n).fill(tip), 1)); g.setAttribute('kay', new T.BufferAttribute(new Float32Array(n * 2), 2)); return g; };
const parilti = (x, y, z, r, tip) => { const g = new T.PlaneGeometry(1, 1), k = new Float32Array(8), p = g.attributes.position; for (let i = 0; i < 4; i++) { k[i * 2] = p.getX(i) * r * 2; k[i * 2 + 1] = p.getY(i) * r * 2; p.setXYZ(i, x, y, z); } g.setAttribute('kay', new T.BufferAttribute(k, 2)); g.setAttribute('tip', new T.BufferAttribute(new Float32Array(4).fill(tip), 1)); return g; };
const kap = new Map();
/* araca far takar. on: burun z'si, ar: arka z'si (negatif), w: genişlik, y: far yüksekliği */
export function farTak(g, on, ar, w, y = .62, ys = .82) { const ad = [on, ar, w, y].join(); if (!kap.has(ad)) { const L = []; for (const s of [-1, 1]) { const x = s * (w / 2 - .3); L.push(parilti(x, y, on + .06, .42, 0), parilti(x, ys, ar - .08, .26, 1), huzme(.09, 1.7, 13, 2).rotateX(-Math.PI / 2 + .055).translate(x, y, on)); } const z = new T.PlaneGeometry(5.2, 15).rotateX(-Math.PI / 2), u = z.attributes.uv; for (let i = 0; i < 4; i++) u.setY(i, 1 - u.getY(i)); z.rotateY(Math.PI).translate(0, .035, on + 8.4); z.setAttribute('tip', new T.BufferAttribute(new Float32Array(4).fill(3), 1)); z.setAttribute('kay', new T.BufferAttribute(new Float32Array(8), 2)); { const p = z.attributes.position; for (let i = 0; i < 4; i++) u.setY(i, (p.getZ(i) - on - .9) / 15); } L.push(z); kap.set(ad, mergeGeometries(L.map(q => { const e = q.index ? q.toNonIndexed() : q; return e; }))); }
  const o = new T.Mesh(kap.get(ad), isikM); o.renderOrder = 3; o.frustumCulled = true; o.userData.canli = 1; g.add(o); FAR.push(o); return o; }
const FAR = []; export const farAc = v => { for (const o of FAR) o.visible = v; };
/* sokak lambalarının havada görünen konisi */
export function lambaKoni(sahne, L) { const g = huzme(.16, 2.5, 5.3, 2), o = new T.InstancedMesh(g, isikM, L.length), m = new T.Matrix4(); L.forEach(([x, z, s], i) => o.setMatrixAt(i, m.makeTranslation(x, 5.56, z - s * 1.44))); o.frustumCulled = false; o.renderOrder = 3; o.visible = false; sahne.add(o); FAR.push(o); return o; }

/* --- sinema: konuşurken arkası bulanık yakın çekim, hızda kenarlar akar --- */
const Efekt = Object.getPrototypeOf(VignetteEffect);
export class Sinema extends Efekt { constructor() { super('Sinema', `uniform float uOdak,uAcik,uHiz;uniform vec2 uMer;
void mainImage(const in vec4 inputColor,const in vec2 uv,const in float depth,out vec4 outputColor){vec3 c=inputColor.rgb;vec2 or=vec2(resolution.y/resolution.x,1.);
 if(uAcik>.002){float z=-getViewZ(depth),r=clamp((z-uOdak*1.25)/z,0.,1.)*uAcik;if(r>.0008){vec3 s=vec3(0.);float w=0.;for(int i=0;i<26;i++){float f=(float(i)+.5)/26.,a=float(i)*2.39996;vec2 q=uv+vec2(cos(a),sin(a))*sqrt(f)*r*or;float dz=-getViewZ(readDepth(q)),k=smoothstep(uOdak*1.05,uOdak*1.4,dz)+.015;vec3 t=min(textureLod(inputBuffer,q,0.).rgb,vec3(9.));k*=1.+2.2*smoothstep(.9,3.5,max(t.r,max(t.g,t.b)));s+=t*k;w+=k;}c=mix(c,s/w,smoothstep(.0008,.004,r));}}
 if(uHiz>.002){vec2 d=uv-uMer;float k=smoothstep(.16,.7,length(d/or*vec2(or.x,1.)*vec2(1.,1.)))*uHiz;if(k>.001){vec3 s=c;for(int i=1;i<9;i++)s+=textureLod(inputBuffer,uv-d*k*(float(i)/9.),0.).rgb;c=s/9.;}}
 outputColor=vec4(c,inputColor.a);}`, {attributes: 3, uniforms: new Map([['uOdak', new T.Uniform(3)], ['uAcik', new T.Uniform(0)], ['uHiz', new T.Uniform(0)], ['uMer', new T.Uniform(new T.Vector2(.5, .5))]])}); }
  ayar(odak, acik, hiz) { const u = this.uniforms; u.get('uOdak').value = odak; u.get('uAcik').value = acik; u.get('uHiz').value = hiz; } }

/* --- toz ve çamur: birleşmiş aracın alt kısmı köşe renginden kirlenir --- */
export function kirlet(g, boy = .7, guc = .4, renk = 0x8f7a5e) { const k = new T.Color(renk); g.traverse(o => { const c = o.isMesh && o.geometry.attributes.color, r = o.isMesh && o.geometry.attributes.rme; if (!c || o.userData.kirli || o.isInstancedMesh) return; if (!r) { if (!o.material.vertexColors) return; o.userData.kirli = 1; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const a = clamp(1 - p.getY(i) / boy, 0, 1) ** 1.3 * guc * (.75 + .25 * Math.sin(p.getX(i) * 9 + p.getZ(i) * 5)), t = c.getX(i); c.setXYZ(i, t * (1 - a * .25), t * (1 - a * .42), t * (1 - a * .62)); } return; } o.userData.kirli = 1; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = clamp(1 - y / boy, 0, 1) ** 1.3 * guc * (.75 + .25 * Math.sin(p.getX(i) * 9 + p.getZ(i) * 5)); if (a <= 0 || r.getZ(i) > .05) continue; c.setXYZ(i, lerp(c.getX(i), k.r, a), lerp(c.getY(i), k.g, a), lerp(c.getZ(i), k.b, a)); r.setXYZ(i, lerp(r.getX(i), .95, a), lerp(r.getY(i), 0, a), r.getZ(i)); } }); return g; }
void mesh;
