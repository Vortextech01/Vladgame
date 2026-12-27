// Mar de Estrellas — gráficos 3D (three.js): naves instanciadas por clase, rayos de luz, explosiones,
// nebulosa, resplandor (bloom), cámaras y la vista desde el puente.
(function () {
  'use strict';
  const G = window.G, S = G.S;
  const { clamp, lerp, rand, TAU } = G;
  const V = (G.View = {});
  let renderer, scene, camera, raycaster, plane, composer, bloom, env, hullTex;
  let groups = [], engines = null, engList = [];
  const COL = { beam: [[1, 0.78, 0.42], [0.42, 0.7, 1]], engine: [[1, 0.6, 0.26], [0.36, 0.74, 1]] };
  V.COL = COL;
  const TYPE_MUL = [0.72, 0.86, 1.0, 0.9, 0.9, 0.95];
  V.quality = 2;

  // ---------- texturas ----------
  function glowTex(inner, outer) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, inner || 'rgba(255,255,255,1)'); gr.addColorStop(0.25, inner || 'rgba(255,255,255,.8)'); gr.addColorStop(1, outer || 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }
  // ruido de valor en 3D (para que la nebulosa no tenga costura)
  function hash(x, y, z) { let h = (x * 374761393 + y * 668265263 + z * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
  function vnoise(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
    const L = (a, b, t) => a + (b - a) * t;
    return L(L(L(hash(xi, yi, zi), hash(xi + 1, yi, zi), u), L(hash(xi, yi + 1, zi), hash(xi + 1, yi + 1, zi), u), v),
      L(L(hash(xi, yi, zi + 1), hash(xi + 1, yi, zi + 1), u), L(hash(xi, yi + 1, zi + 1), hash(xi + 1, yi + 1, zi + 1), u), v), w);
  }
  function fbm(x, y, z, oct) { let a = 0.5, s = 0; for (let o = 0; o < oct; o++) { s += a * vnoise(x, y, z); x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.5; } return s; }
  function skyTex() {
    const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), img = g.createImageData(W, H), d = img.data;
    const nx = 0.25, ny = 0.92, nz = 0.3; // plano de la galaxia
    for (let y = 0; y < H; y++) {
      const lat = (0.5 - y / H) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat);
      for (let x = 0; x < W; x++) {
        const lon = (x / W) * TAU, X = cl * Math.cos(lon), Y = sl, Z = cl * Math.sin(lon);
        const band = Math.exp(-((X * nx + Y * ny + Z * nz) ** 2) / 0.07);
        const n1 = fbm(X * 2.2 + 3, Y * 2.2, Z * 2.2, 5), n2 = fbm(X * 3.1 - 7, Y * 3.1 + 2, Z * 3.1, 4);
        const dust = Math.max(0, n1 - 0.42) * 2.2, glow = Math.max(0, n2 - 0.48) * 2.4;
        const k = band * 0.9 + 0.1;
        let r = 4 + k * (dust * 120 + glow * 40), gg = 4 + k * (dust * 28 + glow * 60), b = 10 + k * (dust * 70 + glow * 120);
        const core = Math.max(0, n1 + n2 - 1.25) * band * 300; r += core; gg += core * 0.8; b += core * 0.6;
        const o = (y * W + x) * 4; d[o] = Math.min(255, r); d[o + 1] = Math.min(255, gg); d[o + 2] = Math.min(255, b); d[o + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    // polvo de estrellas de la franja
    for (let k = 0; k < 7000; k++) { const x = Math.random() * W, y = H / 2 + (Math.random() + Math.random() + Math.random() - 1.5) * 120 + Math.sin(x / W * TAU) * 60, b = 150 + Math.random() * 105; g.fillStyle = 'rgba(' + b + ',' + b + ',' + (b + 15) + ',' + Math.random() * 0.55 + ')'; g.fillRect(x, y, 1, 1); }
    return new THREE.CanvasTexture(c);
  }
  function planetTex() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    const g = c.getContext('2d'), img = g.createImageData(1024, 512), d = img.data;
    for (let y = 0; y < 512; y++) for (let x = 0; x < 1024; x++) {
      const lon = x / 1024 * TAU, lat = (0.5 - y / 512) * Math.PI, X = Math.cos(lat) * Math.cos(lon), Y = Math.sin(lat), Z = Math.cos(lat) * Math.sin(lon);
      const n = fbm(X * 3 + Y * 0.5, Y * 9, Z * 3, 4), bands = Math.sin(Y * 22 + n * 6) * 0.5 + 0.5;
      const o = (y * 1024 + x) * 4;
      d[o] = 130 + bands * 70 + n * 30; d[o + 1] = 100 + bands * 45 + n * 20; d[o + 2] = 80 + bands * 25; d[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return new THREE.CanvasTexture(c);
  }
  function beamTex() {
    const c = document.createElement('canvas'); c.width = 4; c.height = 64;
    const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 64);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.38, 'rgba(90,90,90,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(0.62, 'rgba(90,90,90,1)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = gr; g.fillRect(0, 0, 4, 64);
    return new THREE.CanvasTexture(c);
  }

  // material del casco: metal con paneles, reflejo del espacio y ventanas que brillan
  function hullMat() {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: hullTex, bumpMap: hullTex, bumpScale: 0.012, metalness: 0.5, roughness: 0.36, flatShading: true, side: THREE.DoubleSide, envMap: env, envMapIntensity: 1.1 });
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow;\nvarying float vGlow;\nvarying vec3 vGlowC;')
        .replace('#include <color_vertex>', '#include <color_vertex>\nvGlow = aGlow;\nvGlowC = color.rgb;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;\nvarying vec3 vGlowC;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlowC * vGlow * 2.4;');
    };
    return m;
  }

  // ---------- efectos ----------
  const MAXB = 3600, MAXP = 3000;
  const B = { x1: new Float32Array(MAXB), y1: new Float32Array(MAXB), z1: new Float32Array(MAXB), x2: new Float32Array(MAXB), y2: new Float32Array(MAXB), z2: new Float32Array(MAXB), life: new Float32Array(MAXB), max: new Float32Array(MAXB), r: new Float32Array(MAXB), g: new Float32Array(MAXB), b: new Float32Array(MAXB), w: new Float32Array(MAXB), spark: new Uint8Array(MAXB), sparked: new Uint8Array(MAXB), next: 0 };
  const Pp = { x: new Float32Array(MAXP), y: new Float32Array(MAXP), z: new Float32Array(MAXP), vx: new Float32Array(MAXP), vy: new Float32Array(MAXP), vz: new Float32Array(MAXP), life: new Float32Array(MAXP), max: new Float32Array(MAXP), size: new Float32Array(MAXP), kind: new Uint8Array(MAXP), next: 0 };
  let beamGeo, beamLines, beamMesh, partGeo, partPts, cannonMesh, cannonCore, cannonT = 0, gridMesh, pointMat;
  const fx = (G.fx = {});
  fx.clear = () => { B.life.fill(0); Pp.life.fill(0); cannonT = 0; };
  fx.beam = (x1, y1, z1, x2, y2, z2, side, life, spark) => {
    const k = B.next; B.next = (B.next + 1) % MAXB;
    B.x1[k] = x1; B.y1[k] = y1; B.z1[k] = z1; B.x2[k] = x2; B.y2[k] = y2; B.z2[k] = z2;
    B.life[k] = B.max[k] = life || 0.38;
    const c = side === 2 ? [1, 0.95, 0.75] : side === 3 ? [0.75, 0.9, 1] : COL.beam[side];
    B.r[k] = c[0]; B.g[k] = c[1]; B.b[k] = c[2]; B.spark[k] = spark ? 1 : 0; B.sparked[k] = 0;
    B.w[k] = side >= 2 ? 1.8 : 1.0;
  };
  function part(x, y, z, size, life, kind, vx, vy, vz) {
    const k = Pp.next; Pp.next = (Pp.next + 1) % MAXP;
    Pp.x[k] = x; Pp.y[k] = y; Pp.z[k] = z; Pp.size[k] = size; Pp.life[k] = Pp.max[k] = life; Pp.kind[k] = kind;
    Pp.vx[k] = vx || 0; Pp.vy[k] = vy || 0; Pp.vz[k] = vz || 0;
  }
  // explosión: x,y del plano, z altura
  fx.boom = (x, y, z, sc, side, big) => {
    sc = sc || 1;
    part(x, y, z, 10 * sc, 0.9 + sc * 0.08, 0);
    part(x, y, z, 5 * sc, 0.3, 1);
    part(x, y, z, 7 * sc, 0.7, 3);
    const n = big ? 30 : 4;
    for (let k = 0; k < n; k++) { const a = Math.random() * TAU, b = rand(-1, 1), s = (big ? 55 : 26) * Math.random(); part(x, y, z, big ? 3 : 1.5, rand(0.5, big ? 2.4 : 1.1), 2, Math.cos(a) * s, Math.sin(a) * s, b * s * 0.5); }
    if (big) { part(x, y, z, 90, 1.8, 3); part(x, y, z, 34, 2.6, 0); part(x, y, z, 20, 0.5, 1); }
    G.Audio.sfx(big ? 'big' : 'boom', big ? 1 : 0.4);
  };
  function pick(f, nearX, nearY, tries) {
    let best = -1, bd = 1e18; const n = f.ships.length;
    if (!n) return -1;
    for (let t = 0; t < tries; t++) { const i = f.ships[(Math.random() * n) | 0]; if (!S.alive[i]) continue; const d = (S.x[i] - nearX) ** 2 + (S.y[i] - nearY) ** 2; if (d < bd) { bd = d; best = i; } }
    return best;
  }
  fx.volley = (A, T, focus, n) => {
    const fpx = T.x + (Math.cos(T.h) * T.rad * 0.2), fpy = T.y + Math.sin(T.h) * T.rad * 0.2;
    for (let k = 0; k < n; k++) {
      const a = pick(A, T.x, T.y, 3); if (a < 0) return;
      let tx, ty, tz;
      if (focus) { tx = fpx + rand(-14, 14); ty = fpy + rand(-14, 14); tz = rand(-6, 6); }
      else { const t = pick(T, A.x, A.y, 2); if (t < 0) return; tx = S.x[t] + rand(-6, 6); ty = S.y[t] + rand(-6, 6); tz = S.z[t] + rand(-3, 3); }
      const c = Math.cos(S.h[a]), s = Math.sin(S.h[a]);
      fx.beam(S.x[a] + c * 4, S.y[a] + s * 4, S.z[a], tx, ty, tz, focus ? (A.side === 0 ? 2 : 3) : A.side, rand(0.3, 0.45), Math.random() < 0.35);
    }
    if (Math.random() < 0.5) G.Audio.sfx('beam', 0.5);
  };
  // cazas de un portanaves: enjambres que pican sobre el blanco
  fx.fighters = (A, T, n) => {
    for (let k = 0; k < n; k++) {
      const t = pick(T, A.x, A.y, 2); if (t < 0) return;
      const a = Math.random() * TAU, r = rand(26, 70), ox = S.x[t] + Math.cos(a) * r, oy = S.y[t] + Math.sin(a) * r, oz = S.z[t] + rand(-12, 22);
      part(ox, oy, oz, 2.2, 0.25, 1);
      fx.beam(ox, oy, oz, S.x[t] + rand(-4, 4), S.y[t] + rand(-4, 4), S.z[t], A.side, rand(0.15, 0.25), Math.random() < 0.3);
    }
    if (Math.random() < 0.3) G.Audio.sfx('beam', 0.35);
  };
  fx.beamTo = (A, px, py) => {
    const a = pick(A, px, py, 3); if (a < 0) return;
    fx.beam(S.x[a], S.y[a], S.z[a], px + rand(-8, 8), py + rand(-8, 8), rand(-4, 4), A.side, 0.4, true);
  };
  fx.cannon = (x, y, z, h, L) => {
    cannonT = 1.2;
    cannonMesh.position.set(x + Math.cos(h) * L / 2, z, y + Math.sin(h) * L / 2);
    cannonMesh.rotation.set(0, -h, Math.PI / 2);
    cannonMesh.scale.set(1, L, 1);
    cannonCore.position.copy(cannonMesh.position); cannonCore.rotation.copy(cannonMesh.rotation); cannonCore.scale.copy(cannonMesh.scale);
    for (let k = 0; k < 30; k++) { const d = Math.random() * L; part(x + Math.cos(h) * d, y + Math.sin(h) * d, z, rand(6, 16), rand(0.4, 1), 1); }
  };

  // ---------- montaje ----------
  V.init = (host) => {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    renderer.setSize(innerWidth, innerHeight);
    host.appendChild(renderer.domElement);
    V.canvas = renderer.domElement; V.renderer = renderer;
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020309);
    camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 2, 90000);
    camera.position.set(0, 2500, 2000);
    raycaster = new THREE.Raycaster(); plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    // cielo y su reflejo en los cascos
    const skyT = skyTex();
    const pm = new THREE.PMREMGenerator(renderer);
    env = pm.fromEquirectangular(skyT).texture; pm.dispose();
    V.env = env;
    hullTex = G.Ships.panelTex();
    scene.add(new THREE.AmbientLight(0x6070a0, 0.35));
    scene.add(new THREE.HemisphereLight(0x8090c0, 0x302018, 0.35));
    const sun = new THREE.DirectionalLight(0xfff0d8, 1.3); sun.position.set(0.6, 0.7, 0.35); scene.add(sun);
    const rim = new THREE.DirectionalLight(0x6080ff, 0.5); rim.position.set(-0.6, -0.3, -0.5); scene.add(rim);
    const sky = new THREE.Mesh(new THREE.SphereGeometry(60000, 48, 24), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, depthWrite: false }));
    scene.add(sky); V.sky = sky;
    // estrellas
    const sp = [], sc = [];
    for (let k = 0; k < 7000; k++) {
      const u = Math.random() * 2 - 1, a = Math.random() * TAU, r = 50000, q = Math.sqrt(1 - u * u);
      sp.push(Math.cos(a) * q * r, u * r, Math.sin(a) * q * r);
      const b = 0.45 + Math.random() * 0.55, t = Math.random(); sc.push(b * (t < 0.2 ? 1 : 0.85), b * 0.9, b * (t > 0.8 ? 1 : 0.85));
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3));
    scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, depthWrite: false })));
    // planeta con atmósfera y el sol
    const planet = new THREE.Mesh(new THREE.SphereGeometry(5200, 96, 48), new THREE.MeshStandardMaterial({ map: planetTex(), roughness: 0.9, metalness: 0 }));
    planet.position.set(-16000, -9000, -26000); planet.rotation.z = 0.35; scene.add(planet); V.planet = planet;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(130,170,255,.55)', 'rgba(60,90,200,0)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    halo.scale.set(13800, 13800, 1); halo.position.copy(planet.position); scene.add(halo);
    const sunS = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,250,235,1)', 'rgba(255,190,110,0)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    sunS.scale.set(9000, 9000, 1); sunS.position.set(30000, 35000, 17500); scene.add(sunS);
    // rejilla táctica
    gridMesh = new THREE.GridHelper(24000, 48, 0x6a5020, 0x2a2414);
    gridMesh.material.transparent = true; gridMesh.material.opacity = 0.0; gridMesh.material.depthWrite = false; gridMesh.position.y = -40;
    scene.add(gridMesh);
    // rayos: líneas (se ven de lejos) + barras de luz (se ven de cerca)
    beamGeo = new THREE.BufferGeometry();
    beamGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAXB * 6), 3).setUsage(THREE.DynamicDrawUsage));
    beamGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MAXB * 6), 3).setUsage(THREE.DynamicDrawUsage));
    beamLines = new THREE.LineSegments(beamGeo, new THREE.LineBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
    beamLines.frustumCulled = false; scene.add(beamLines);
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.Float32BufferAttribute([0, -0.5, 0, 1, -0.5, 0, 1, 0.5, 0, 0, -0.5, 0, 1, 0.5, 0, 0, 0.5, 0, 0, 0, -0.5, 1, 0, -0.5, 1, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 0, 0, 0.5], 3));
    bg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
    beamMesh = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ map: beamTex(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide }), MAXB);
    beamMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); beamMesh.frustumCulled = false;
    beamMesh.setColorAt(0, new THREE.Color(1, 1, 1)); beamMesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    beamMesh.count = 0; scene.add(beamMesh);
    // puntos que brillan: explosiones y motores
    pointMat = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: innerHeight * 0.9 * renderer.getPixelRatio() } },
      vertexShader: 'attribute float aSize; attribute vec3 aCol; varying vec3 vCol; uniform float uScale; void main(){ vCol=aCol; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=clamp(aSize*uScale/-mv.z, 0.0, 400.0); if(aSize>0.0) gl_PointSize=max(gl_PointSize,1.6); gl_Position=projectionMatrix*mv; }',
      fragmentShader: 'varying vec3 vCol; void main(){ float d=length(gl_PointCoord-0.5)*2.0; float a=clamp(1.0-d,0.0,1.0); a=a*a; gl_FragColor=vec4(vCol*a,1.0); }',
      blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
    });
    partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAXP * 3), 3).setUsage(THREE.DynamicDrawUsage));
    partGeo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(MAXP), 1).setUsage(THREE.DynamicDrawUsage));
    partGeo.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(MAXP * 3), 3).setUsage(THREE.DynamicDrawUsage));
    partPts = new THREE.Points(partGeo, pointMat);
    partPts.frustumCulled = false; scene.add(partPts);
    // cañón principal
    cannonMesh = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 1, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd890, blending: THREE.AdditiveBlending, transparent: true, opacity: 0, depthWrite: false }));
    cannonCore = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 1, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, blending: THREE.AdditiveBlending, transparent: true, opacity: 0, depthWrite: false }));
    scene.add(cannonMesh); scene.add(cannonCore);
    // resplandor
    if (THREE.EffectComposer && THREE.UnrealBloomPass && THREE.RenderPass) {
      try {
        composer = new THREE.EffectComposer(renderer);
        composer.addPass(new THREE.RenderPass(scene, camera));
        bloom = new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.9, 0.5, 0.82);
        composer.addPass(bloom);
      } catch (e) { composer = null; }
    }
    G.Bridge && G.Bridge.init(env);
    V.setQuality(composer ? 2 : 0);
    addEventListener('resize', V.resize);
  };
  // 2: resplandor y alta resolución · 1: resplandor · 0: sin resplandor
  V.setQuality = (q) => {
    V.quality = composer ? q : 0;
    renderer.setPixelRatio(V.quality === 2 ? Math.min(devicePixelRatio || 1, 1.5) : 1);
    V.resize();
  };
  V.resize = () => {
    renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    if (composer) { composer.setPixelRatio && composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(innerWidth, innerHeight); }
    if (pointMat) pointMat.uniforms.uScale.value = innerHeight * 0.9 * renderer.getPixelRatio();
  };

  // tras crear las flotas de una batalla: una malla instanciada por bando y clase
  function typeOf(i) {
    if (S.flag[i] === 2) return 4;
    if (S.flag[i] === 1) return 3;
    return [2, 1, 0, 5][S.cls[i]]; // acorazado, crucero, destructor, portanaves
  }
  V.build = () => {
    groups.forEach((g) => { scene.remove(g.mesh); g.mesh.geometry.dispose(); });
    groups = [];
    const lists = {};
    for (let i = 0; i < S.n; i++) { const k = S.side[i] * 10 + typeOf(i); (lists[k] = lists[k] || []).push(i); }
    const mat = hullMat(), c = new THREE.Color();
    for (const key in lists) {
      const side = Math.floor(key / 10), type = key % 10, list = lists[key];
      const m = new THREE.InstancedMesh(G.Ships.build(side, type), mat, list.length);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false;
      list.forEach((i, k) => { c.setRGB(1, 1, 1); if (type < 3 || type === 5) c.offsetHSL(0, 0, rand(-0.07, 0.03)); m.setColorAt(k, c); });
      m.instanceColor.needsUpdate = true;
      scene.add(m);
      groups.push({ side, type, list, mesh: m, mul: TYPE_MUL[type], rear: G.Ships.rear[side][type] });
    }
    if (engines) scene.remove(engines);
    engList = [];
    groups.forEach((g) => g.list.forEach((i) => engList.push([i, g.mul, g.rear, g.side, g.type])));
    const eg = new THREE.BufferGeometry();
    eg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(engList.length * 3), 3).setUsage(THREE.DynamicDrawUsage));
    eg.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(engList.length), 1).setUsage(THREE.DynamicDrawUsage));
    const ec = new Float32Array(engList.length * 3);
    engList.forEach((e, k) => { const cc = COL.engine[e[3]]; ec[k * 3] = cc[0] * 0.9; ec[k * 3 + 1] = cc[1] * 0.9; ec[k * 3 + 2] = cc[2] * 0.9; });
    eg.setAttribute('aCol', new THREE.BufferAttribute(ec, 3));
    engines = new THREE.Points(eg, pointMat); engines.frustumCulled = false; scene.add(engines);
    fx.clear();
  };

  // ---------- cámara ----------
  const cam = (V.cam = { tx: 0, ty: 0, zoom: 3200, chase: 1, pos: new THREE.Vector3(0, 2500, 2000), look: new THREE.Vector3(), orbit: 0 });
  V.focusOn = (x, y) => { cam.tx = x; cam.ty = y; };
  const qY = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), tmpV = new THREE.Vector3();
  function setLens(fov, near) { if (camera.fov !== fov || camera.near !== near) { camera.fov = fov; camera.near = near; camera.updateProjectionMatrix(); } }
  function updateCamera(dt) {
    const P = G.player;
    V.bridge = false;
    if (V.inside && P) {
      // la batalla se ve por el ventanal: misma mirada que la cámara del puente, girada al rumbo de la nave
      const i = P.idx, bc = G.Bridge.cam;
      V.bridge = G.mode === 'pilot';
      qY.setFromAxisAngle(UP, -S.h[i]);
      camera.quaternion.copy(qY).multiply(bc.quaternion);
      tmpV.set(bc.position.x - G.Bridge.ROOM.x1, bc.position.y - 1.6, bc.position.z).multiplyScalar(0.04).applyQuaternion(qY);
      camera.position.set(S.x[i] + Math.cos(S.h[i]) * 9, S.z[i] + 4, S.y[i] + Math.sin(S.h[i]) * 9).add(tmpV);
      if (G.shake > 0) { camera.position.x += rand(-1, 1) * G.shake * 0.8; camera.position.y += rand(-1, 1) * G.shake * 0.8; G.shake = Math.max(0, G.shake - dt * 1.4); }
      setLens(bc.fov, 0.5);
      cam.pos.copy(camera.position);
      return;
    }
    setLens(55, 2);
    const wantPos = tmpV, wantLook = new THREE.Vector3();
    if (G.mode === 'pilot' && P) {
      const i = P.idx, h = S.h[i] + cam.orbit, c = Math.cos(h), s = Math.sin(h);
      const back = 70 * cam.chase, up = 24 * cam.chase;
      wantPos.set(S.x[i] - c * back, S.z[i] + up, S.y[i] - s * back);
      wantLook.set(S.x[i] + c * 120, S.z[i] + 4, S.y[i] + s * 120);
      gridMesh.material.opacity = lerp(gridMesh.material.opacity, 0.04, 0.05);
    } else {
      wantPos.set(cam.tx, cam.zoom * 0.85, cam.ty + cam.zoom * 0.72);
      wantLook.set(cam.tx, 0, cam.ty);
      gridMesh.material.opacity = lerp(gridMesh.material.opacity, 0.3, 0.05);
    }
    const k = 1 - Math.pow(G.mode === 'pilot' ? 0.0005 : 0.004, dt);
    cam.pos.lerp(wantPos, k); cam.look.lerp(wantLook, k);
    camera.position.copy(cam.pos);
    if (G.shake > 0) { camera.position.x += rand(-1, 1) * G.shake * 6; camera.position.y += rand(-1, 1) * G.shake * 6; G.shake = Math.max(0, G.shake - dt * 1.4); }
    camera.lookAt(cam.look);
  }
  V.snapCamera = () => { updateCamera(10); };

  // pantalla → plano de batalla
  const v2 = new THREE.Vector2(), hitP = new THREE.Vector3();
  V.worldAt = (sx, sy) => {
    v2.set((sx / innerWidth) * 2 - 1, -(sy / innerHeight) * 2 + 1);
    raycaster.setFromCamera(v2, camera);
    const r = raycaster.ray.intersectPlane(plane, hitP);
    return r ? { x: hitP.x, y: hitP.z } : null;
  };
  const pv = new THREE.Vector3();
  V.project = (x, y, z) => {
    pv.set(x, z || 0, y).project(camera);
    return { x: (pv.x * 0.5 + 0.5) * innerWidth, y: (-pv.y * 0.5 + 0.5) * innerHeight, ok: pv.z < 1 && pv.z > -1 };
  };
  V.camera = () => camera;

  // ---------- cuadro ----------
  V.render = (dt, cdt) => {
    const P = G.player;
    V.inside = !!G.Bridge && !!P && P.alive && (G.mode === 'walk' || G.mode === 'title' || (G.mode === 'pilot' && cam.chase < 0.12));
    const hide = V.inside && P ? P.idx : -1;
    // naves
    for (const g of groups) {
      const a = g.mesh.instanceMatrix.array, L = g.list;
      for (let k = 0; k < L.length; k++) {
        const i = L[k], o = k * 16;
        if (!S.alive[i] || i === hide) { for (let q = 0; q < 16; q++) a[o + q] = 0; continue; }
        const c = Math.cos(S.h[i]), sn = Math.sin(S.h[i]), sc = S.scale[i] * g.mul;
        a[o] = c * sc; a[o + 1] = 0; a[o + 2] = sn * sc; a[o + 3] = 0;
        a[o + 4] = 0; a[o + 5] = sc; a[o + 6] = 0; a[o + 7] = 0;
        a[o + 8] = -sn * sc; a[o + 9] = 0; a[o + 10] = c * sc; a[o + 11] = 0;
        a[o + 12] = S.x[i]; a[o + 13] = S.z[i]; a[o + 14] = S.y[i]; a[o + 15] = 1;
      }
      g.mesh.instanceMatrix.needsUpdate = true;
    }
    if (engines) {
      const ep = engines.geometry.attributes.position.array, es = engines.geometry.attributes.aSize.array;
      const far = G.mode === 'command' ? clamp(cam.zoom / 1400, 1, 4) : 1;
      for (let k = 0; k < engList.length; k++) {
        const [i, mul, rear] = engList[k];
        if (!S.alive[i] || i === hide) { es[k] = 0; continue; }
        const sc = S.scale[i] * mul, c = Math.cos(S.h[i]), sn = Math.sin(S.h[i]);
        ep[k * 3] = S.x[i] - c * rear * sc; ep[k * 3 + 1] = S.z[i]; ep[k * 3 + 2] = S.y[i] - sn * rear * sc;
        es[k] = sc * 1.5 * far * (0.9 + Math.random() * 0.2);
      }
      engines.geometry.attributes.position.needsUpdate = true; engines.geometry.attributes.aSize.needsUpdate = true;
    }
    // rayos: un destello que viaja del cañón al blanco
    const bp = beamGeo.attributes.position.array, bc = beamGeo.attributes.color.array, ba = beamMesh.instanceMatrix.array, bcol = beamMesh.instanceColor.array;
    const lineK = G.mode === 'command' ? clamp((cam.zoom - 250) / 2200, 0.12, 1) : 0.3;
    let nb = 0;
    for (let k = 0; k < MAXB; k++) {
      const o = k * 6;
      if (B.life[k] <= 0) { bc[o] = bc[o + 1] = bc[o + 2] = bc[o + 3] = bc[o + 4] = bc[o + 5] = 0; continue; }
      B.life[k] -= dt;
      const t = 1 - B.life[k] / B.max[k], head = Math.min(1, t * 1.6), tail = Math.max(0, t * 1.6 - 0.55);
      if (head >= 1 && B.spark[k] && !B.sparked[k]) { B.sparked[k] = 1; part(B.x2[k], B.y2[k], B.z2[k], 4, 0.25, 1); }
      const x1 = lerp(B.x1[k], B.x2[k], tail), y1 = lerp(B.z1[k], B.z2[k], tail), z1 = lerp(B.y1[k], B.y2[k], tail);
      const x2 = lerp(B.x1[k], B.x2[k], head), y2 = lerp(B.z1[k], B.z2[k], head), z2 = lerp(B.y1[k], B.y2[k], head);
      bp[o] = x1; bp[o + 1] = y1; bp[o + 2] = z1; bp[o + 3] = x2; bp[o + 4] = y2; bp[o + 5] = z2;
      const f = clamp(B.life[k] / B.max[k] * 1.6, 0, 1);
      bc[o] = B.r[k] * f * 0.4 * lineK; bc[o + 1] = B.g[k] * f * 0.4 * lineK; bc[o + 2] = B.b[k] * f * 0.4 * lineK;
      bc[o + 3] = B.r[k] * f * lineK; bc[o + 4] = B.g[k] * f * lineK; bc[o + 5] = B.b[k] * f * lineK;
      // barra de luz
      let dx = x2 - x1, dy = y2 - y1, dz = z2 - z1; const len = Math.hypot(dx, dy, dz);
      if (len < 0.5) continue;
      dx /= len; dy /= len; dz /= len;
      let ux = dz, uy = 0, uz = -dx; let ul = Math.hypot(ux, uz); if (ul < 1e-3) { ux = 1; uz = 0; ul = 1; } ux /= ul; uz /= ul;
      const vx = dy * uz - dz * uy, vy = dz * ux - dx * uz, vz = dx * uy - dy * ux, w = B.w[k], q = nb * 16;
      ba[q] = dx * len; ba[q + 1] = dy * len; ba[q + 2] = dz * len; ba[q + 3] = 0;
      ba[q + 4] = vx * w; ba[q + 5] = vy * w; ba[q + 6] = vz * w; ba[q + 7] = 0;
      ba[q + 8] = ux * w; ba[q + 9] = uy * w; ba[q + 10] = uz * w; ba[q + 11] = 0;
      ba[q + 12] = x1; ba[q + 13] = y1; ba[q + 14] = z1; ba[q + 15] = 1;
      bcol[nb * 3] = B.r[k] * f * 1.3; bcol[nb * 3 + 1] = B.g[k] * f * 1.3; bcol[nb * 3 + 2] = B.b[k] * f * 1.3;
      nb++;
    }
    beamGeo.attributes.position.needsUpdate = true; beamGeo.attributes.color.needsUpdate = true;
    beamMesh.count = nb; beamMesh.instanceMatrix.needsUpdate = true; beamMesh.instanceColor.needsUpdate = true;
    // partículas
    const pp = partGeo.attributes.position.array, ps = partGeo.attributes.aSize.array, pc = partGeo.attributes.aCol.array;
    for (let k = 0; k < MAXP; k++) {
      if (Pp.life[k] <= 0) { ps[k] = 0; pc[k * 3] = pc[k * 3 + 1] = pc[k * 3 + 2] = 0; continue; }
      Pp.life[k] -= dt;
      const t = 1 - Math.max(0, Pp.life[k]) / Pp.max[k];
      Pp.x[k] += Pp.vx[k] * dt; Pp.y[k] += Pp.vy[k] * dt; Pp.z[k] += Pp.vz[k] * dt;
      pp[k * 3] = Pp.x[k]; pp[k * 3 + 1] = Pp.z[k]; pp[k * 3 + 2] = Pp.y[k];
      let size, r, g, b;
      if (Pp.kind[k] === 0) { size = Pp.size[k] * (0.4 + Math.sqrt(t) * 1.2); const a = 1 - t; r = 1.4 * a; g = (1.0 - t * 0.65) * a; b = (0.6 - t * 0.6) * a; }
      else if (Pp.kind[k] === 1) { size = Pp.size[k] * (1 - t * 0.5); const a = 1 - t; r = g = b = 1.6 * a; }
      else if (Pp.kind[k] === 2) { size = Pp.size[k]; const a = (1 - t); r = 1.2 * a; g = 0.62 * a; b = 0.25 * a; }
      else { size = Pp.size[k] * (0.3 + t * 2.6); const a = (1 - t) * 0.4; r = 0.7 * a; g = 0.75 * a; b = 1 * a; }
      ps[k] = size; pc[k * 3] = Math.max(0, r); pc[k * 3 + 1] = Math.max(0, g); pc[k * 3 + 2] = Math.max(0, b);
    }
    partGeo.attributes.position.needsUpdate = true; partGeo.attributes.aSize.needsUpdate = true; partGeo.attributes.aCol.needsUpdate = true;
    // cañón
    if (cannonT > 0) { cannonT -= dt; const a = clamp(cannonT / 1.2, 0, 1); cannonMesh.material.opacity = a * 0.55; cannonCore.material.opacity = a; cannonMesh.scale.x = cannonMesh.scale.z = 0.6 + a; }
    else { cannonMesh.material.opacity = 0; cannonCore.material.opacity = 0; }
    V.sky.rotation.y += dt * 0.002;
    updateCamera(cdt === undefined ? dt : cdt);
    if (composer && V.quality > 0) composer.render();
    else renderer.render(scene, camera);
    if (V.inside) {
      // el puente se dibuja encima; el ventanal deja ver la batalla
      renderer.autoClear = false; renderer.clearDepth();
      renderer.render(G.Bridge.scene, G.Bridge.cam);
      renderer.autoClear = true;
    }
  };
})();
