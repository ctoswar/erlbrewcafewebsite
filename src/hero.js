
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* ══════════════════════════════════════════════════════════════════════
   ERLBREW HERO — a quiet night, in real 3D.
   · a cratered moon SPHERE, lit from one side (you see the terminator)
   · a cherry-blossom branch: real tube geometry + instanced 3D flowers
   · petals that are real curved meshes, tumbling and catching the moonlight
   · a camera that slowly drifts, so near/far layers genuinely parallax
   Pure-black sky, faint stars, soft bloom + vignette + grain.
   ══════════════════════════════════════════════════════════════════════ */

function markHeroReady(){
  if(window.__hero3dReady) return;
  window.__hero3dReady = true;
  window.dispatchEvent(new Event('hero3d:ready'));
}
function markHeroFailed(error){
  if(error) console.warn('Hero scene unavailable; keeping the static hero poster.', error);
  window.__hero3dReady = true;
  window.dispatchEvent(new Event('hero3d:failed'));
}

function initHero3D(){
  if(window.__erlbrewHero3dInit) return;
  window.__erlbrewHero3dInit = true;

  const canvases = document.querySelectorAll('#hero-webgl');
  for(let i = 1; i < canvases.length; i++) canvases[i].remove();
  const canvas = document.getElementById('hero-webgl');
  const hero   = document.getElementById('hero');
  if(!canvas || !hero){ markHeroFailed(); return; }


  let params;
  try{ params = new URLSearchParams(window.location.search); }catch(e){ params = new URLSearchParams(); }
  const captureMode = params.has('capture');
  const captureMobile = params.get('capture') === 'mobile';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduceMotion && !captureMode){ markHeroFailed(); return; }

  let renderer;
  try{
    renderer = new THREE.WebGLRenderer({ canvas, antialias:false, alpha:false, powerPreference:'high-performance' });
  }catch(error){ markHeroFailed(error); return; }
  renderer.setClearColor(0x000000, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  const DEVICE_DPR = window.devicePixelRatio || 1;
  const mobile = captureMobile || window.innerWidth < 768;
  let DPR = Math.min(DEVICE_DPR, mobile ? 1 : 1.5);
  renderer.setPixelRatio(DPR);

  const FOV = 38, CAM_Z = 56;
  const scene  = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x000000, 0.0042);          // far things sink into the dark
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 400);
  camera.position.set(0, 0, CAM_Z);

  const rad = d => d * Math.PI / 180;
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mod = (a, n) => ((a % n) + n) % n;
  function mulberry32(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  /* Fixed seeds keep the first frame byte-identical to the generated poster. */
  const R_STARS = mulberry32(31), R_PETALS = mulberry32(57);
  const spanHAt = z => 2 * Math.tan(rad(FOV / 2)) * (CAM_Z - z);

  const U = { uTime: { value: 0 } };

  /* ══ Post-processing ═════════════════════════════════════════════ */
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.55, 1.0);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const finish = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.55 }, uGrain: { value: 0.026 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform float uTime, uVig, uGrain; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec4 c = texture2D(tDiffuse, vUv);
        vec2 d = (vUv - 0.5) * vec2(1.0, 0.92);
        c.rgb *= mix(1.0 - uVig, 1.0, smoothstep(0.9, 0.28, length(d)));
        c.rgb *= smoothstep(0.0, 0.12, vUv.y);                   // soft fade into the page below
        float lum = dot(c.rgb, vec3(0.299, 0.587, 0.114));
        float n = h(vUv * vec2(1931.0, 1087.0) + fract(uTime * 0.37) * 91.0) - 0.5;
        c.rgb += n * uGrain * smoothstep(0.0, 0.2, lum);       // grain only where there is light — blacks stay black
        c.rgb += (h(vUv * 713.0 + 3.1) - 0.5) / 255.0;          // dither
        gl_FragColor = vec4(c.rgb, 1.0);
      }`
  });
  composer.addPass(finish);

  /* ══ Lights — one cool moon key, a faint warm fill ═══════════════ */
  const moonLight = new THREE.DirectionalLight(0xdfe8ff, 4.0); moonLight.position.set(-16, 13, 14);
  const warmFill  = new THREE.DirectionalLight(0xffd7bd, .7);  warmFill.position.set(14, -4, 18);
  scene.add(moonLight, warmFill, new THREE.HemisphereLight(0xb9c8ff, 0x1a0d12, .55));

  /* ══ 1 · THE MOON — a real sphere with craters + bump ═════════════ */
  function makeMoonMaps(){
    const W = 1536, H = 768, R = mulberry32(8), K = Math.min(window.innerWidth, window.innerHeight) < 720 ? .5 : .75;
    const col = document.createElement('canvas'), bmp = document.createElement('canvas');
    col.width = bmp.width = W * K; col.height = bmp.height = H * K;
    const c = col.getContext('2d'), b = bmp.getContext('2d'); c.scale(K, K); b.scale(K, K);
    c.fillStyle = '#e4dbc6'; c.fillRect(0, 0, W, H);
    b.fillStyle = '#808080'; b.fillRect(0, 0, W, H);
    const blob = (ctx, x, y, r, rgba) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, rgba); g.addColorStop(1, rgba.replace(/[\d.]+\)$/, '0)'));
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    };
    for(let i = 0; i < 26; i++){                           // maria: the dark "seas"
      const x = R() * W, y = H * (.2 + R() * .6), r = 110 + R() * 300;
      blob(c, x, y, r, 'rgba(96,88,80,.55)'); blob(b, x, y, r, 'rgba(100,100,100,.2)');
    }
    for(let i = 0; i < 180; i++){                          // fine mottling
      const x = R() * W, y = R() * H, r = 10 + R() * 50;
      blob(c, x, y, r, R() < .5 ? 'rgba(255,250,238,.07)' : 'rgba(90,84,78,.07)');
    }
    const crater = (x, y, r) => {
      let g = c.createRadialGradient(x, y, r * .15, x, y, r);
      g.addColorStop(0, 'rgba(80,74,66,.2)'); g.addColorStop(.7, 'rgba(80,74,66,.08)');
      g.addColorStop(.9, 'rgba(250,245,232,.22)'); g.addColorStop(1, 'rgba(250,245,232,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
      g = b.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(100,100,100,.55)'); g.addColorStop(.7, 'rgba(118,118,118,.35)');
      g.addColorStop(.9, 'rgba(170,170,170,.55)'); g.addColorStop(1, 'rgba(128,128,128,0)');
      b.fillStyle = g; b.beginPath(); b.arc(x, y, r, 0, 6.283); b.fill();
    };
    for(let i = 0; i < 280; i++){
      const r = 2.5 + Math.pow(R(), 4.2) * 40, x = R() * W, y = H * (.08 + R() * .84);
      crater(x, y, r); if(x < r) crater(x + W, y, r); if(x > W - r) crater(x - W, y, r);
    }
    const map = new THREE.CanvasTexture(col); map.colorSpace = THREE.SRGBColorSpace;
    const bump = new THREE.CanvasTexture(bmp);
    map.anisotropy = bump.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return { map, bump };
  }
  const moonMaps = makeMoonMaps();
  const moon = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 64), new THREE.MeshStandardMaterial({
    map: moonMaps.map, bumpMap: moonMaps.bump, bumpScale: 2.0, roughness: 1, metalness: 0,
    emissive: 0xffffff, emissiveMap: moonMaps.map, emissiveIntensity: .42, fog: false }));
  moon.rotation.y = -1.5; scene.add(moon);
  const moonZ = -46;

  const glowTex = (function(){
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const g = cv.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.45)');
    r.addColorStop(.6, 'rgba(255,255,255,.1)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const moonGlow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
    map: glowTex, color: new THREE.Color(.85, .9, 1.0).multiplyScalar(.1), transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  scene.add(moonGlow);

  /* faint stars */
  const stars = (function(){
    const N = 72, pos = new Float32Array(N * 3), seed = new Float32Array(N * 2);
    for(let i = 0; i < N; i++){
      pos[i*3] = (R_STARS() - .5) * 2; pos[i*3+1] = R_STARS() * .75 + .25;
      seed[i*2] = R_STARS() * 6.283; seed[i*2+1] = .5 + R_STARS() * 1.1;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 2));
    const m = new THREE.ShaderMaterial({
      uniforms: { uTime: U.uTime, uBox: { value: new THREE.Vector2(120, 60) } },
      vertexShader: `
        attribute vec2 aSeed; uniform float uTime; uniform vec2 uBox; varying float vA;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position.x * uBox.x, (position.y - .5) * uBox.y * 2., -110., 1.);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = 1.2 + aSeed.y * 1.3;
          vA = (.22 + .3 * aSeed.y) * (.6 + .4 * sin(uTime * (.6 + aSeed.y) + aSeed.x));
        }`,
      fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .1, d) * vA; if(a < .01) discard; gl_FragColor = vec4(.85, .9, 1., a); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p); return p;
  })();

  /* ══ 2 · 3D BLOSSOM + PETAL GEOMETRY ══════════════════════════════ */
  // a curved, cupped petal with a notched tip; vertex colours run deep pink (base) → pale (tip)
  function petalGeometry(len, wid, cup, notch){
    const g = new THREE.PlaneGeometry(1, 1, 6, 12), p = g.attributes.position, cols = [];
    const base = new THREE.Color(.90, .38, .56), tip = new THREE.Color(1.0, .90, .94);
    for(let i = 0; i < p.count; i++){
      const u = p.getY(i) + .5, v = p.getX(i) * 2;                   // u: base→tip 0..1, v: -1..1 across
      const env = Math.pow(Math.sin(Math.PI * (.04 + .92 * u)), .7) * (1 - .22 * u);
      const x = v * env * wid * .5;
      let y = u * len - notch * len * Math.pow(Math.max(0, u - .78) / .22, 1.4) * (1 - Math.abs(v));
      const z = cup * len * (.30 * v * v * env + .34 * u * u);
      p.setXYZ(i, x, y, z);
      const c = base.clone().lerp(tip, Math.pow(u, .75)); cols.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.computeVertexNormals();
    return g;
  }
  // a five-petal flower with a little golden heart, facing +z
  const flowerGeo = (function(){
    const parts = [];
    for(let k = 0; k < 5; k++){
      const g = petalGeometry(1, .86, .5, .14);
      g.rotateX(-.2); g.rotateZ(k * Math.PI * 2 / 5 + (k % 2) * .05);
      parts.push(g);
    }
    const heart = new THREE.SphereGeometry(.13, 12, 8); heart.translate(0, 0, .12);
    const hc = []; for(let i = 0; i < heart.attributes.position.count; i++) hc.push(.98, .78, .35);
    heart.setAttribute('color', new THREE.Float32BufferAttribute(hc, 3));
    parts.push(heart);
    return mergeGeometries(parts.map(g => g.index ? g : g));
  })();
  const flowerMat = new THREE.MeshStandardMaterial({
    vertexColors: true, side: THREE.DoubleSide, roughness: .62, metalness: 0,
    emissive: 0x4a1226, emissiveIntensity: .5 });

  /* ══ 3 · THE BRANCH ═══════════════════════════════════════════════ */
  const branch = new THREE.Group(); scene.add(branch);
  const branchZ = -5;
  {
    // coordinates in "screen-height" units from the top-right corner: (a → left, b → down, z → toward camera)
    const P = (a, b, z = 0) => new THREE.Vector3(-a, -b, z);
    const mainC = new THREE.CatmullRomCurve3([P(-.06, .00, -.02), P(.04, .055, .01), P(.12, .05, .06), P(.20, .11, .08), P(.28, .115, .02), P(.36, .17, -.06), P(.46, .165, -.11)]);
    const twigs = [
      [P(.20, .11, .08), P(.225, .17, .11), P(.205, .24, .06), P(.235, .295, .09)],
      [P(.28, .115, .02), P(.30, .07, -.03), P(.335, .03, -.07), P(.31, -.02, -.05)],
      [P(.36, .17, -.06), P(.385, .22, -.02), P(.365, .275, .03), P(.40, .325, .01)],
      [P(.12, .05, .06), P(.15, .005, .09), P(.2, -.03, .05)],
      [P(.46, .165, -.11), P(.50, .19, -.13), P(.54, .185, -.15)],
    ].map(a => new THREE.CatmullRomCurve3(a));
    const bark = new THREE.MeshStandardMaterial({ color: 0x3b2a22, roughness: .95 });
    const tube = (curve, r0, r1) => {
      const segs = 70, rs = 10, geo = new THREE.TubeGeometry(curve, segs, 1, rs, false), pa = geo.attributes.position, R = mulberry32(5);
      for(let i = 0; i <= segs; i++){
        const c = curve.getPointAt(i / segs), r = (r0 + (r1 - r0) * Math.pow(i / segs, .9)) * (1 + Math.sin(i * .8) * .06);
        for(let j = 0; j <= rs; j++){
          const k = i * (rs + 1) + j;
          pa.setXYZ(k, c.x + (pa.getX(k) - c.x) * r, c.y + (pa.getY(k) - c.y) * r, c.z + (pa.getZ(k) - c.z) * r);
        }
      }
      geo.computeVertexNormals();
      return new THREE.Mesh(geo, bark);
    };
    branch.add(tube(mainC, .0165, .0060));
    twigs.forEach(c => branch.add(tube(c, .0075, .0026)));

    // ~200 real 3D flowers, instanced
    const R = mulberry32(99), spots = [];
    const sample = (curve, n, spread, big) => { for(let i = 0; i < n; i++){
      const c = curve.getPointAt(Math.min(1, Math.pow(R(), .8))), a = R() * 6.283, d = Math.sqrt(R()) * spread;
      spots.push([c.x + Math.cos(a) * d, c.y + Math.sin(a) * d, c.z + (R() - .5) * .07, (big ? .0135 : .0095) * (.65 + R() * .7)]); } };
    sample(mainC, mobile ? 28 : 44, .05, true);
    twigs.forEach((c, i) => sample(c, i < 3 ? (mobile ? 18 : 28) : (mobile ? 10 : 14), .045, false));
    const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, spots.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), pv = new THREE.Vector3(), sv = new THREE.Vector3(), col = new THREE.Color();
    spots.forEach((s, i) => {
      e.set((R() - .5) * 1.3 + .1, (R() - .5) * 1.3 - .15, R() * 6.283); q.setFromEuler(e);
      m4.compose(pv.set(s[0], s[1], s[2]), q, sv.setScalar(s[3])); flowers.setMatrixAt(i, m4);
      const k = R(); col.setRGB(1, .88 + k * .12, .9 + k * .1).multiplyScalar(.82 + R() * .3); flowers.setColorAt(i, col);
    });
    flowers.frustumCulled = false; branch.add(flowers);
  }

  /* ══ 4 · FALLING PETALS — real meshes, tumbling in 3D ═════════════ */
  const petals = (function(){
    const N = mobile ? 16 : 42;
    const geo = petalGeometry(1, .72, .55, .12);
    const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({
      vertexColors: true, side: THREE.DoubleSide, roughness: .6, emissive: 0x4a1226, emissiveIntensity: .45 }), N);
    const P = [];
    for(let i = 0; i < N; i++){
      const z = -34 + R_PETALS() * 44, hH = spanHAt(z) * .5 + 6, hW = hH * 2.2;
      P.push({ x: (R_PETALS() * 2 - 1) * hW, y: (R_PETALS() * 2 - 1) * hH, z, hW, hH,
        sp: .55 + R_PETALS() * .9, sa: .5 + R_PETALS() * 1.3, sf: .3 + R_PETALS() * .5, ph: R_PETALS() * 6.283,
        r1: (R_PETALS() - .5) * 1.8, r2: (R_PETALS() - .5) * 1.8, r3: (R_PETALS() - .5) * 1.2, s: .7 + R_PETALS() * .8 });
    }
    mesh.frustumCulled = false; scene.add(mesh);
    return { mesh, P, N };
  })();
  let wide = true, scrollCur = 0;
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  function updatePetals(t){
    for(let i = 0; i < petals.N; i++){
      const a = petals.P[i];
      const y = mod(a.y - t * a.sp + a.hH, 2 * a.hH) - a.hH + scrollCur * 6;
      const x = mod(a.x - t * a.sp * .6 + a.hW, 2 * a.hW) - a.hW + Math.sin(t * a.sf + a.ph) * a.sa + (a.ph / 6.283 - .5) * 40 * scrollCur;
      const z = a.z + Math.cos(t * a.sf * .8 + a.ph) * a.sa * .6;
      _e.set(a.ph + t * a.r1, a.ph * 1.7 + t * a.r2, a.ph * 2.3 + t * a.r3); _q.setFromEuler(_e);
      let sc = a.s * 1.0 * (1 - scrollCur);
      if(wide){ const w = spanHAt(a.z) * camera.aspect; sc *= .3 + .7 * smooth(.14, .46, x / w + .5); }   // shrink over the headline column
      petals.mesh.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q, _s.setScalar(Math.max(.001, sc))));
    }
    petals.mesh.instanceMatrix.needsUpdate = true;
  }

  /* ══ 5 · LAYOUT ═══════════════════════════════════════════════════ */
  let CW = 1, CH = 1, bufW = 0, bufH = 0, bufDPR = 0;
  function resizeBuffers(){
    if(bufW === CW && bufH === CH && bufDPR === DPR) return;     // setting canvas.width even to the same value wipes it
    bufW = CW; bufH = CH; bufDPR = DPR;
    renderer.setPixelRatio(DPR);
    renderer.setSize(CW, CH, false);
    composer.setPixelRatio(DPR); composer.setSize(CW, CH);
  }
  function fit(){
    /* Use the real hero box. Locking the scene to a poster design ratio changed
       the composition on wide screens and blew the moon up to full height. */
    CW = hero.clientWidth || window.innerWidth;
    CH = hero.clientHeight || window.innerHeight;
    resizeBuffers();
    camera.aspect = CW / CH; camera.updateProjectionMatrix();
    /* Landscape gets the moon on the right at a readable size. Portrait and
       narrow windows keep the larger centered moon. */
    wide = camera.aspect >= 1.5;

    const at = (o, xf, yf, z) => { const h = spanHAt(z), w = h * camera.aspect; o.position.set((xf - .5) * w, (.5 - yf) * h, z); return { h, w }; };
    const mx = wide ? .70 : .5, my = wide ? .46 : .55;
    { const { h, w } = at(moon, mx, my, moonZ); const d = wide ? .46 * h : .62 * w; moon.scale.setScalar(d / 2);
      at(moonGlow, mx, my, moonZ - 1); moonGlow.scale.set(d * 2.8, d * 2.8, 1); }
    { const h = spanHAt(branchZ), w = h * camera.aspect;
      branch.position.set(w / 2, h / 2, branchZ); branch.scale.setScalar(wide ? h * 1.18 : Math.min(h * .72, w * 1.45)); }
    stars.material.uniforms.uBox.value.set(spanHAt(-110) * camera.aspect * .5, spanHAt(-110) * .5);
    bloom.resolution.set(CW, CH);
  }

  /* ══ 6 · LOOP ═════════════════════════════════════════════════════ */
  const ptr = { tx: 0, ty: 0, x: 0, y: 0 };
  if(window.matchMedia('(hover: hover) and (pointer: fine)').matches){
    hero.addEventListener('mousemove', e => {
      ptr.tx = (e.clientX / window.innerWidth - .5) * 2; ptr.ty = (e.clientY / window.innerHeight - .5) * 2;
    }, { passive: true });
    hero.addEventListener('mouseleave', () => { ptr.tx = 0; ptr.ty = 0; });
  }
  let visible = true, running = false, frameId = 0;

  /* Keep the same scene while scaling its resolution and post-processing to the device. */
  const TIERS = [
    { dpr: Math.min(DEVICE_DPR, mobile ? 1 : 1.5), samples: 0, bloom: false, ms: mobile ? 33 : 22 },
    { dpr: 1, samples: 0, bloom: false, ms: 33 },
  ];
  let tier = 0, ema = 16.7, slowMs = 0, fastMs = 0, warm = 0, lastDown = 0, flips = 0, lastRender = 0;
  function applyTier(n){
    tier = Math.max(0, Math.min(TIERS.length - 1, n)); const T = TIERS[tier];
    DPR = T.dpr;
    [composer.renderTarget1, composer.renderTarget2].forEach(r => { r.samples = T.samples; r.dispose(); });
    bloom.enabled = T.bloom;
    resizeBuffers();
    ema = 16.7; slowMs = fastMs = 0; warm = 0;
  }
  function govern(ms, now){
    if(++warm < 6) return;                                 // skip the frames right after boot / a tier change (buffer re-allocation)
    ms = Math.min(ms, 400);                                // one huge frame must not pin the average
    ema += (ms - ema) * (ema > 60 ? .5 : .08);             // react fast when frames are very slow
    const target = Math.max(16.7, TIERS[tier].ms);
    if(ema > target * 1.45){ slowMs += ms; fastMs = 0; }
    else if(ema < target * 1.12){ fastMs += ms; slowMs = 0; }
    else { slowMs = fastMs = 0; }
    if(slowMs > 1100 && tier < TIERS.length - 1){ applyTier(tier + 1); lastDown = now; flips++; }
    else if(fastMs > 12000 && tier > 0 && flips < 2 && now - lastDown > 30000){ applyTier(tier - 1); }
  }

  let elapsed = 0, last = performance.now();
  let revealed = false;
  function revealScene(){
    if(revealed) return;
    revealed = true;
    canvas.classList.add('is-ready');
    markHeroReady();                       // splash can lift on the first painted frame
    if(!captureMode){
      window.setTimeout(() => {            // crossfade has finished; drop the poster
        const poster = document.getElementById('hero-poster');
        const layer = poster && (poster.closest('.hero-poster') || poster);
        if(layer && layer.parentNode) layer.parentNode.removeChild(layer);
      }, 340);
    }
  }
  function renderFrame(t){
    U.uTime.value = t; finish.uniforms.uTime.value = t;
    moon.rotation.y = -1.5 + t * .012;
    branch.rotation.z = Math.sin(t * .45) * .006; branch.rotation.y = Math.sin(t * .3) * .02;
    updatePetals(t);
    // the camera drifts on its own and follows the mouse — near and far layers slide past each other
    camera.position.set(Math.sin(t * .13) * 2.6 + ptr.x * 4.2, Math.cos(t * .1) * 1.3 - ptr.y * 2.4, CAM_Z - scrollCur * 6);
    camera.lookAt(0, 0, 0);
    composer.render();
  }
  function tick(now){
    if(!running || !visible || document.hidden){ running = false; return; }
    const cap = TIERS[tier].ms;
    if(cap && now - lastRender < cap - 2){
      frameId = requestAnimationFrame(tick);
      return;
    }
    const ms = now - lastRender; lastRender = now;
    const dt = Math.min((now - last) / 1000, .05); last = now; elapsed += dt;
    ptr.x += (ptr.tx - ptr.x) * .05; ptr.y += (ptr.ty - ptr.y) * .05;
    scrollCur += (clamp01(window.scrollY / (CH * .75)) - scrollCur) * .07;   // the hero sits at the top of the page: no layout read needed
    renderFrame(elapsed);
    govern(ms, now);
    frameId = requestAnimationFrame(tick);
  }
  const stop = () => {
    running = false;
    cancelAnimationFrame(frameId);
  };
  const start = () => {
    if(revealed === false || captureMode) return;
    if(running || !visible || document.hidden) return;
    running = true;
    last = performance.now();
    frameId = requestAnimationFrame(tick);
  };
  if('IntersectionObserver' in window) new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if(visible) start(); else stop();
  }, { threshold: 0 }).observe(hero);
  document.addEventListener('visibilitychange', () => {
    if(document.hidden) stop(); else start();
  });
  let rsT = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rsT);
    rsT = setTimeout(() => {
      const w = hero.clientWidth || window.innerWidth, h = hero.clientHeight || window.innerHeight;
      if(w === CW && Math.abs(h - CH) < 80) return;        // phone URL-bar show/hide fires resize while scrolling — ignore it
      fit();
    }, 150);
  });
  fit();
  if(mobile || (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4 && DEVICE_DPR >= 2)) applyTier(1);
  renderFrame(0);
  /* Let the first frame reach the compositor before fading the poster out.
     The scene animation only starts after the 280ms crossfade completes. */
  requestAnimationFrame(() => requestAnimationFrame(revealScene));
  if(!captureMode) window.setTimeout(start, 360);
  window.addEventListener('pagehide', event => {
    stop();
    if(event.persisted) return;
    const geometries = new Set();
    const materials = new Set();
    const textures = new Set();
    scene.traverse(object => {
      if(object.geometry) geometries.add(object.geometry);
      for(const material of (Array.isArray(object.material) ? object.material : [object.material])){
        if(!material) continue;
        materials.add(material);
        for(const value of Object.values(material)) if(value?.isTexture) textures.add(value);
      }
    });
    geometries.forEach(geometry => geometry.dispose());
    textures.forEach(texture => texture.dispose());
    materials.forEach(material => material.dispose());
    composer.dispose();
    renderer.dispose();
  }, { once:true });
}

export { initHero3D };
