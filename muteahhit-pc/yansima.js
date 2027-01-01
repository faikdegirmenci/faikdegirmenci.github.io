/* ================= YANSIMA: arabaların boyasına ve camına gökyüzü değil, bulunduğun sokak yansır =================
   sokak seviyesinden altı yöne küçük bir fotoğraf çekilir, kare başına bir yön; sonra pürüzlülüğe göre bulanıkları hazırlanır */
import {T} from './temel.js?v=9712c3b8';
const L = new Map(); let TEX = null;
/* k: malzemenin yansıma gücü */
export const yansit = (m, k = 1) => { L.set(m, k); if (TEX) m.envMap = TEX; return m; };
export function sokakYansimasi(gl, sahne, api) {
  const N = 128, rt = new T.WebGLCubeRenderTarget(N, {type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter}), kc = new T.CubeCamera(.4, 1400, rt), pm = new T.PMREMGenerator(gl);
  /* doğrudan ekrana çizilen modda fotoğraf da ekranın köşesine çizilir, oradan küpe geçer. Başka hedefe çizmek bütün gölgelendiricileri ikinci kez derletir ve oyunu dondurur */
  const ft = Object.assign(new T.FramebufferTexture(N, N), gl.getContext().getContextAttributes().alpha ? {} : {format: T.RGBFormat, internalFormat: 'RGB8'}), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), qs = new T.Scene(), qm = new T.ShaderMaterial({uniforms: {t: {value: ft}}, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D t;varying vec2 u;void main(){vec3 c=pow(texture2D(t,u).rgb,vec3(2.2));float m=max(c.r,max(c.g,c.b));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.62);gl_FragColor=vec4(c*(.72+2.7*m*m*m),1.);}'}); ft.minFilter = ft.magFilter = T.LinearFilter; { const q = new T.Mesh(new T.PlaneGeometry(2, 2), qm); q.frustumCulled = false; qs.add(q); }
  let env = null, yuz = -1, x = 1e9, z = 0, t0 = -99, im = '';
  const guc = () => { for (const [m, k] of L) m.envMapIntensity = k * Math.min(1.15, sahne.environmentIntensity ?? 1); /* fotoğrafta gecenin ışığı zaten var, ikinci kez güçlendirilmez */ };
  return {
    rt, /* goz: {x, y, z}; gizle: kendisi yansımaya girmeyecekler; ekran: doğrudan ekrana mı çiziliyor */
    adim(goz, t, imza, gizle, ekran) {
      guc(); if (yuz < 0) { const d = Math.hypot(goz.x - x, goz.z - z); if (env && api.ic && imza === im || t - t0 < 1.2 && t > t0 || d < 24 && imza === im && Math.abs(t - t0) < 40) return; x = goz.x; z = goz.z; im = imza; t0 = t; /* bina içindeyken önündeki caddeden çekilir */ api.ic ? kc.position.set(x, 1.2, 0) : kc.position.set(x, goz.y + 1.15, z); if (api.ic) x = 1e9; if (kc.coordinateSystem !== gl.coordinateSystem) { kc.coordinateSystem = gl.coordinateSystem; kc.updateCoordinateSystem(); } kc.updateMatrixWorld(true); yuz = 0; }
      const E = gizle().filter(o => o?.visible), tm = gl.toneMapping, ac = gl.autoClear, h = gl.getRenderTarget(), W = gl.domElement.width, H = gl.domElement.height, p = gl.getPixelRatio(); for (const o of E) o.visible = false; gl.autoClear = true;
      do {
        if (ekran && W > N && H > N) { const n = (N + .5) / p; gl.setRenderTarget(null); gl.setViewport(0, 0, n, n); gl.setScissor(0, 0, n, n); gl.setScissorTest(true); gl.toneMapping = T.AgXToneMapping; gl.toneMappingExposure = 1.38; gl.render(sahne, kc.children[yuz]); gl.setScissorTest(false); gl.copyFramebufferToTexture(ft); gl.setViewport(0, 0, W / p, H / p); }
        gl.toneMapping = T.NoToneMapping; rt.texture.generateMipmaps = yuz === 5; gl.setRenderTarget(rt, yuz); ekran ? gl.render(qs, qc) : gl.render(sahne, kc.children[yuz]); yuz++;
      } while (!env && yuz < 6);
      if (yuz > 5) { yuz = -1; env = pm.fromCubemap(rt.texture, env); if (TEX !== env.texture) { TEX = env.texture; for (const m of L.keys()) { m.envMap = TEX; m.needsUpdate = true; } } guc(); }
      gl.setRenderTarget(h); gl.toneMapping = tm; gl.autoClear = ac; for (const o of E) o.visible = true;
    }, yenile() { x = 1e9; t0 = -99; }
  };
}
