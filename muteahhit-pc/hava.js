/* ================= HAVA: yere yakın pus, uzağın solması ve güneşe bakınca parlayan hava. Bütün yüzeyler, gökyüzü ve dağlar aynı hesabı kullanır ================= */
import {T} from './temel.js?v=16f9f299';
// a: yerdeki pusun yoğunluğu (1/metre), yüksekliği, her yükseklikte aynı olan solma, uzaklığın karesiyle artan solma; r: pusun rengi, g: güneş yönünde eklenen renk, s: güneşin yönü ve pusun toplanabildiği en uzun yol
/* hızlı görüntüde gök ve dağlar en son çizilir: binanın, yerin, arabanın kapattığı noktaları hiç boyanmaz. Yakın dünya derinliğin ilk %90'ına, dağlar son %10'una yazılır, gök en dibe oturur.
   Öbür çizimlerde (yansıma, efektli görüntü) eski sıra geçerlidir: önce uzak, sonra derinlik silinir, sonra yakın */
const UZ = {son: 0, L: []}, ILK = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(9, 3)), new T.MeshBasicMaterial({colorWrite: false, depthWrite: false})); ILK.geometry.setDrawRange(0, 0); ILK.frustumCulled = false; ILK.renderOrder = -1e3; ILK.userData.canli = 1; ILK.onBeforeRender = r => { if (UZ.son) r.getContext().depthRange(0, .9); };
export const uzakKat = (o, sira, {son = sira + 60, a = .9, sil = 0} = {}) => { o.renderOrder = sira; let ek = null; const once = (...q) => { if (UZ.son) q[0].getContext().depthRange(a, 1); ek?.(...q); }; Object.defineProperty(o, 'onBeforeRender', {get: () => once, set(f) { ek = f; }}); /* sonradan takılan iş de çalışır */ o.onAfterRender = r => { if (UZ.son) r.getContext().depthRange(0, .9); else if (sil) r.clearDepth(); }; UZ.L.push({o, sira, son}); return o; };
export const uzakSon = (gl, scene, cam) => { if (!ILK.parent) scene.add(ILK); if (UZ.L.length > 40) UZ.L = UZ.L.filter(({o}) => { let p = o; while (p.parent) p = p.parent; return p === scene; }); UZ.son = 1; /* dağ dilimi: örnek noktalarından biri bile bakış açısına düşmüyorsa çizilmez */ const e = cam.matrixWorld.elements, bx = -e[8], bz = -e[10], u = Math.hypot(bx, bz) || 1, dik = Math.abs(e[9]) > .55 || e[13] > 60, c = Math.cos(Math.min(1.5, Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) + .22)); for (const q of UZ.L) { q.o.renderOrder = q.son; const S = q.o.userData.dil; if (!S) continue; let v = dik; for (let i = 0; !v && i < S.length; i += 2) { const x = S[i] - e[12], z = S[i + 1] - e[14], d = Math.hypot(x, z); v = d < 160 || (x * bx + z * bz) / u > d * c; } q.o.visible = v; } gl.render(scene, cam); for (const q of UZ.L) { q.o.renderOrder = q.sira; if (q.o.userData.dil) q.o.visible = true; } UZ.son = 0; gl.getContext().depthRange(0, 1); };
export const PUS = {a: new Float32Array([.0002, 30, 0, 0]), r: new Float32Array(3), g: new Float32Array(3), s: new Float32Array([0, 1, 0, 1500])};
export const PUSU = {uPa: {value: PUS.a}, uPr: {value: PUS.r}, uPg: {value: PUS.g}, uPs: {value: PUS.s}};
export const PUSG = `uniform vec4 uPa;uniform vec3 uPr,uPg;uniform vec4 uPs;
vec3 pusRenk(vec3 n){float s=max(dot(n,uPs.xyz),0.),a=s*s,b=a*a,c=b*b;return uPr+uPg*(.1*a+.36*c+.42*c*c*c*c);}
float pusYer(float d,float y0,float dy){float e=exp(-y0/uPa.y),q=min(max(d-12.,0.),uPs.w);return uPa.x*q*(abs(dy)<.05*uPa.y?e:(e-exp(-max(y0+dy,-14.)/uPa.y))*uPa.y/dy);}
float pusPay(vec3 v){float d=length(v),q=uPa.w*d;return 1.-exp(-(pusYer(d,cameraPosition.y,v.y)+uPa.z*d+q*q));}
`;
/* three.js'in kendi sisi yerine geçer: renk karışımı ekran rengine çevrilmeden önce yapılır, böylece hızlı görüntüde de ufukla aynı tonda kalır */
const C = T.ShaderChunk; C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vPus;\n#endif'; C.fog_vertex = '#ifdef USE_FOG\nvPus = mvPosition.xyz * mat3(viewMatrix);\n#endif';
C.fog_pars_fragment = `#ifdef USE_FOG\nvarying vec3 vPus;\n${PUSG}#endif`; C.fog_fragment = '';
C.tonemapping_fragment = '#ifdef USE_FOG\ngl_FragColor.rgb = mix(gl_FragColor.rgb, pusRenk(normalize(vPus)), pusPay(vPus));\n#endif\n' + C.tonemapping_fragment;
for (const k in T.ShaderLib) if (T.ShaderLib[k].uniforms.fogColor) Object.assign(T.ShaderLib[k].uniforms, PUSU);
const TOZU = {uZ: {value: 0}, uKu: {value: new T.Vector3(11, 7, 15)}, uCz: {value: 0}, uSon: {value: 5}, uG: {value: 0}, uB: {value: 700}};
/* --- karanlıkta tozun içinde görünen ışık: koni tepeden uca söner, kenarı yumuşaktır. güç: malzemenin uGu değeri --- */
const KOV = `varying vec2 vU;varying float vK,vD,vP2;void main(){mat4 mo=modelMatrix;
#ifdef USE_INSTANCING
mo=modelMatrix*instanceMatrix;
#endif
vec4 v=viewMatrix*mo*vec4(position,1.);vec3 n=normalize((viewMatrix*mo*vec4(normal,0.)).xyz);vK=pow(abs(dot(n,normalize(-v.xyz))),1.7);vD=-v.z;vU=uv;vP2=(mo*vec4(position,1.)).z+position.x;gl_Position=projectionMatrix*v;}`;
export const isinM = (renk, guc = 1) => new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, forceSinglePass: true, uniforms: {uRk: {value: new T.Color(renk)}, uGu: {value: guc}, uZ: TOZU.uZ}, vertexShader: KOV, fragmentShader: `uniform vec3 uRk;uniform float uGu,uZ;varying vec2 vU;varying float vK,vD,vP2;
void main(){float u=1.-vU.y,b=.82+.18*sin(vP2*1.7+uZ*.5)*sin(vP2*.63-uZ*.31),a=vK*pow(max(0.,1.-u),1.35)*smoothstep(0.,.03,u)*b*uGu*smoothstep(.4,3.2,vD);gl_FragColor=vec4(uRk*a,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
/* tepesi 0 noktasında, ucu -y yönünde */ export const isinG = (r0, r1, L) => new T.CylinderGeometry(r0, r1, L, 28, 1, true).translate(0, -L / 2, 0);
/* --- havada asılı toz: kutu kameranın çevresinde döner, tünelin dışına taşanı görünmez --- */
export function tozBulutu(n, CZ) { const p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = Math.random() * 11; p[i * 3 + 1] = Math.random() * 7; p[i * 3 + 2] = Math.random() * 15; s[i] = Math.random(); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('ras', new T.BufferAttribute(s, 1)); TOZU.uCz.value = CZ;
  const o = new T.Points(g, new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: TOZU, vertexShader: `attribute float ras;uniform float uZ,uCz,uSon,uG,uB;uniform vec3 uKu;varying float vA;void main(){vec3 d=vec3(sin(uZ*.13+ras*40.)*.7,uZ*(.03+ras*.05),uZ*(.06+ras*.12)),q=mod(position+d-cameraPosition,uKu)-uKu*.5,w=q+cameraPosition;vec4 v=viewMatrix*vec4(w,1.);float z=w.z-uCz,l=-v.z;vA=uG*(.35+.65*ras)*(.6+.4*sin(uZ*(.7+ras)+ras*30.))*smoothstep(.5,1.6,l)*(1.-smoothstep(5.,7.4,length(q)))*step(length(vec2(w.x,w.y-1.6)),5.2)*step(-3.,z)*step(z,uSon);gl_Position=projectionMatrix*v;gl_PointSize=vA<=0.?0.:(.012+.02*ras*ras)*uB/max(l,.4);}`, fragmentShader: `varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.88,.68)*vA*pow(max(0.,1.-d),1.5),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})); o.frustumCulled = false; o.renderOrder = 4; o.userData.canli = 1; o.toz = TOZU; return o; }
/* --- güneşin parlaması: güneş gerçekten görünüyorsa yavaşça açılır, binanın ya da dağın arkasına girince söner. Görünüp görünmediğini ekran kartı sayar --- */
export function gunesParla(scene) {
  const G = {yon: new T.Vector3(0, 1, 0), renk: new T.Color(), guc: 0, v: 0}, DISK = new T.CircleGeometry(1, 12), Q = [], sayM = new T.ShaderMaterial({colorWrite: false, depthWrite: false, depthFunc: T.LessEqualDepth, uniforms: {}, vertexShader: 'void main(){vec4 v=viewMatrix*vec4(cameraPosition+(modelMatrix*vec4(position,1.)).xyz,1.);gl_Position=projectionMatrix*v;gl_Position.z=gl_Position.w;}', fragmentShader: 'void main(){gl_FragColor=vec4(0.);}'});
  /* ilk sayım dağlardan sonra, ötekiler her şey çizildikten sonra: üçü yan yana, parlaklık kademeli değişsin */
  for (const [i, [sira, kay]] of [[-6.5, 0], [2, -.012], [2, 0], [2, .012]].entries()) { const o = new T.Mesh(DISK, sayM), q = {o, sira, kay, son: 0, soru: null, acik: 0}; o.frustumCulled = false; o.renderOrder = sira; o.userData.canli = 1; Q.push(q); void i;
    o.onBeforeRender = (r, s, cam) => { q.acik = 0; if (cam !== G.cam || q.soru || G.guc <= 0) return; const gl = r.getContext(); q.soru = gl.createQuery(); gl.beginQuery(gl.ANY_SAMPLES_PASSED, q.soru); q.acik = 1; };
    o.onAfterRender = r => { if (q.acik) { const gl = r.getContext(); gl.endQuery(gl.ANY_SAMPLES_PASSED); q.acik = 0; q.bek = 0; } }; scene.add(o); }
  const u = {uR: {value: G.renk}, uV: {value: 0}, uO: {value: 1}, uY: {value: G.yon}, uB: {value: 1}}, p = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, uniforms: u, vertexShader: 'uniform vec3 uY;uniform float uO,uB;varying vec2 vU;void main(){vec4 v=projectionMatrix*viewMatrix*vec4(cameraPosition+uY*100.,1.);vU=position.xy;gl_Position=v.w<=0.?vec4(2.,2.,2.,1.):vec4(v.xy/v.w+position.xy*vec2(uO,1.)*1.5*uB,0.,1.);}', fragmentShader: `uniform vec3 uR;uniform float uV;varying vec2 vU;void main(){float d=length(vU),a=atan(vU.y,vU.x),k=max(0.,1.-d);float g=.5*pow(k,9.)+.16*pow(k,3.2)+.045*k*k;g+=pow(k,5.)*.16*pow(.5+.5*cos(a*6.+.6),14.)+.9*smoothstep(.022,.0,d);gl_FragColor=vec4(uR*g*uV,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})); p.frustumCulled = false; p.renderOrder = 6; p.userData.canli = 1; p.visible = false; scene.add(p);
  const yan = new T.Vector3(); let son = 0; G.adim = (gl, cam) => { const n = performance.now(), dt = Math.min(.1, (n - son) / 1000); son = n; G.cam = cam; const c = gl.getContext(); for (const q of Q) { q.o.visible = G.guc > 0; if (q.soru && !q.acik && c.getQueryParameter(q.soru, c.QUERY_RESULT_AVAILABLE)) { q.son = c.getQueryParameter(q.soru, c.QUERY_RESULT) ? 1 : 0; c.deleteQuery(q.soru); q.soru = null; } yan.set(G.yon.z, 0, -G.yon.x).normalize(); q.o.position.copy(G.yon).addScaledVector(yan, q.kay).multiplyScalar(500); q.o.scale.setScalar(4); q.o.lookAt(0, 0, 0); }
    const h = Q[0].son * (Q[1].son + Q[2].son + Q[3].son) / 3; G.v += (h - G.v) * Math.min(1, dt * 7); u.uV.value = G.v * G.guc; u.uO.value = 1 / cam.aspect; p.visible = u.uV.value > .004; }; return G;
}
