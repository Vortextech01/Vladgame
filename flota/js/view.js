// Mar de Estrellas — gráficos 3D (three.js): naves instanciadas, rayos, explosiones, fondo y cámaras.
(function () {
  'use strict';
  const G = window.G, S = G.S;
  const { clamp, lerp, rand, TAU } = G;
  const V = (G.View = {});
  let renderer, scene, camera, raycaster, plane;
  let meshes = [null, null], lists = [[], []], engines = [null, null];
  const COL = { hull: [0xe6dcc4, 0x8fa6b4], flag: [0xf3c75e, 0xd8684a], player: 0xffe08a, beam: [[1, 0.82, 0.5], [0.45, 0.95, 0.85]], engine: [0xffb060, 0x60e0ff] };
  V.COL = COL;

  // ---------- texturas hechas a mano ----------
  function glowTex(inner, outer) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, inner || 'rgba(255,255,255,1)'); gr.addColorStop(0.25, inner || 'rgba(255,255,255,.8)'); gr.addColorStop(1, outer || 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); return t;
  }
  function skyTex() {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 1024;
    const g = c.getContext('2d');
    g.fillStyle = '#02030a'; g.fillRect(0, 0, c.width, c.height);
    // nubes de nebulosa
    const blobs = [['70,40,140', 0.22], ['30,80,150', 0.2], ['120,40,110', 0.14], ['20,110,130', 0.12], ['160,90,60', 0.06]];
    for (let k = 0; k < 140; k++) {
      const [rgb, a] = blobs[k % blobs.length];
      const x = (0.15 + 0.7 * Math.random()) * c.width + Math.sin(k) * 300, y = c.height * (0.3 + 0.4 * Math.random() + 0.12 * Math.sin(x / 300));
      const r = 60 + Math.random() * 260, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(' + rgb + ',' + a * (0.4 + Math.random() * 0.6) + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // franja de la galaxia
    for (let k = 0; k < 9000; k++) {
      const x = Math.random() * c.width, y = c.height * 0.5 + Math.sin(x / c.width * TAU) * 120 + (Math.random() + Math.random() + Math.random() - 1.5) * 160;
      const b = 120 + Math.random() * 135; g.fillStyle = 'rgba(' + b + ',' + b + ',' + (b + 20) + ',' + Math.random() * 0.5 + ')'; g.fillRect(x, y, 1, 1);
    }
    const t = new THREE.CanvasTexture(c); return t;
  }
  function planetTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const g = c.getContext('2d');
    for (let y = 0; y < 256; y++) {
      const k = Math.sin(y * 0.09) * 0.5 + Math.sin(y * 0.031 + 1) * 0.5;
      const r = 120 + k * 50, gg = 95 + k * 35, b = 90 + k * 20;
      g.fillStyle = 'rgb(' + (r | 0) + ',' + (gg | 0) + ',' + (b | 0) + ')'; g.fillRect(0, y, 512, 1);
    }
    for (let k = 0; k < 400; k++) { g.fillStyle = 'rgba(255,240,220,' + Math.random() * 0.08 + ')'; g.fillRect(Math.random() * 512, Math.random() * 256, 40 + Math.random() * 120, 1 + Math.random() * 3); }
    return new THREE.CanvasTexture(c);
  }

  // ---------- casco de las naves ----------
  // perfil: [x, medio ancho, media altura]; kind 0 = punta de lanza (nosotros), 1 = casco escalonado (ellos)
  function hullGeo(kind) {
    const prof = kind === 0
      ? [[4.6, 0, 0], [3.2, 0.32, 0.22], [1.2, 0.62, 0.42], [-1.8, 0.78, 0.55], [-3.4, 0.62, 0.5], [-3.7, 0.4, 0.32]]
      : [[3.8, 0.25, 0.2], [3.2, 0.8, 0.45], [0.5, 0.95, 0.62], [-1.0, 1.05, 0.7], [-3.2, 0.92, 0.6], [-3.6, 0.6, 0.42]];
    const rings = prof.map(([x, w, h]) => (kind === 0 ? [[x, h, 0], [x, 0, w], [x, -h, 0], [x, 0, -w]] : [[x, h, w], [x, -h, w], [x, -h, -w], [x, h, -w]]));
    const pos = [], col = [];
    const hull = [1, 1, 1], eng = kind === 0 ? [1, 0.55, 0.2] : [0.3, 0.85, 1];
    const push = (p, c) => { pos.push(p[0], p[1], p[2]); col.push(c[0], c[1], c[2]); };
    for (let r = 0; r < rings.length - 1; r++) {
      const a = rings[r], b = rings[r + 1];
      const shade = 0.82 + 0.18 * (r / rings.length);
      const cc = [hull[0] * shade, hull[1] * shade, hull[2] * shade];
      for (let q = 0; q < 4; q++) {
        const q2 = (q + 1) % 4;
        push(a[q], cc); push(b[q], cc); push(b[q2], cc);
        push(a[q], cc); push(b[q2], cc); push(a[q2], cc);
      }
    }
    // popa con el brillo del motor
    const L = rings[rings.length - 1];
    push(L[0], eng); push(L[2], eng); push(L[1], eng);
    push(L[0], eng); push(L[3], eng); push(L[2], eng);
    // puente / torre
    const tw = kind === 0 ? 0.22 : 0.35, th = kind === 0 ? 0.55 : 0.5, tx0 = kind === 0 ? -0.6 : -0.4, tx1 = kind === 0 ? -1.9 : -1.8, base = kind === 0 ? 0.48 : 0.66;
    const T = [[tx0, base, tw], [tx0, base + th, tw * 0.6], [tx1, base + th, tw * 0.6], [tx1, base, tw]];
    const cc = [0.9, 0.9, 0.95];
    for (const sgn of [1, -1]) { push([T[0][0], T[0][1], T[0][2] * sgn], cc); push([T[1][0], T[1][1], T[1][2] * sgn], cc); push([T[2][0], T[2][1], T[2][2] * sgn], cc); push([T[0][0], T[0][1], T[0][2] * sgn], cc); push([T[2][0], T[2][1], T[2][2] * sgn], cc); push([T[3][0], T[3][1], T[3][2] * sgn], cc); }
    push([T[1][0], T[1][1], tw * 0.6], cc); push([T[1][0], T[1][1], -tw * 0.6], cc); push([T[2][0], T[2][1], -tw * 0.6], cc);
    push([T[1][0], T[1][1], tw * 0.6], cc); push([T[2][0], T[2][1], -tw * 0.6], cc); push([T[2][0], T[2][1], tw * 0.6], cc);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.computeVertexNormals();
    return geo;
  }

  // ---------- efectos ----------
  const MAXB = 3600, MAXP = 2600;
  const B = { n: 0, x1: new Float32Array(MAXB), y1: new Float32Array(MAXB), z1: new Float32Array(MAXB), x2: new Float32Array(MAXB), y2: new Float32Array(MAXB), z2: new Float32Array(MAXB), life: new Float32Array(MAXB), max: new Float32Array(MAXB), r: new Float32Array(MAXB), g: new Float32Array(MAXB), b: new Float32Array(MAXB), spark: new Uint8Array(MAXB), sparked: new Uint8Array(MAXB), next: 0 };
  const Pp = { x: new Float32Array(MAXP), y: new Float32Array(MAXP), z: new Float32Array(MAXP), vx: new Float32Array(MAXP), vy: new Float32Array(MAXP), vz: new Float32Array(MAXP), life: new Float32Array(MAXP), max: new Float32Array(MAXP), size: new Float32Array(MAXP), kind: new Uint8Array(MAXP), next: 0 };
  let beamGeo, beamLines, partGeo, partPts, cannonMesh, cannonCore, cannonT = 0, gridMesh;
  const fx = (G.fx = {});
  fx.clear = () => { B.life.fill(0); Pp.life.fill(0); cannonT = 0; };
  fx.beam = (x1, y1, z1, x2, y2, z2, side, life, spark) => {
    const k = B.next; B.next = (B.next + 1) % MAXB;
    B.x1[k] = x1; B.y1[k] = y1; B.z1[k] = z1; B.x2[k] = x2; B.y2[k] = y2; B.z2[k] = z2;
    B.life[k] = B.max[k] = life || 0.38;
    const c = side === 2 ? [1, 1, 0.85] : side === 3 ? [1, 0.6, 0.6] : COL.beam[side];
    B.r[k] = c[0]; B.g[k] = c[1]; B.b[k] = c[2]; B.spark[k] = spark ? 1 : 0; B.sparked[k] = 0;
  };
  function part(x, y, z, size, life, kind, vx, vy, vz) {
    const k = Pp.next; Pp.next = (Pp.next + 1) % MAXP;
    Pp.x[k] = x; Pp.y[k] = y; Pp.z[k] = z; Pp.size[k] = size; Pp.life[k] = Pp.max[k] = life; Pp.kind[k] = kind;
    Pp.vx[k] = vx || 0; Pp.vy[k] = vy || 0; Pp.vz[k] = vz || 0;
  }
  // explosión: x,y del plano, z altura
  fx.boom = (x, y, z, sc, side, big) => {
    sc = sc || 1;
    part(x, y, z, 9 * sc, 0.9 + sc * 0.08, 0);
    part(x, y, z, 4 * sc, 0.35, 1);
    const n = big ? 26 : 3;
    for (let k = 0; k < n; k++) { const a = Math.random() * TAU, b = rand(-1, 1), s = (big ? 50 : 22) * Math.random(); part(x, y, z, big ? 3 : 1.6, rand(0.5, big ? 2.2 : 0.9), 2, Math.cos(a) * s, Math.sin(a) * s, b * s * 0.5); }
    if (big) { part(x, y, z, 80, 1.6, 3); part(x, y, z, 30, 2.4, 0); }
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
  fx.beamTo = (A, px, py, side) => {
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
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(innerWidth, innerHeight);
    host.appendChild(renderer.domElement);
    V.canvas = renderer.domElement;
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020309);
    camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 2, 90000);
    camera.position.set(0, 2500, 2000);
    raycaster = new THREE.Raycaster(); plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    scene.add(new THREE.AmbientLight(0x6070a0, 0.55));
    const sun = new THREE.DirectionalLight(0xfff0d8, 1.15); sun.position.set(0.6, 0.7, 0.35); scene.add(sun);
    const rim = new THREE.DirectionalLight(0x5070ff, 0.35); rim.position.set(-0.6, -0.3, -0.5); scene.add(rim);
    // cielo
    const sky = new THREE.Mesh(new THREE.SphereGeometry(60000, 48, 24), new THREE.MeshBasicMaterial({ map: skyTex(), side: THREE.BackSide, depthWrite: false }));
    sky.rotation.x = 0.5; scene.add(sky); V.sky = sky;
    // estrellas
    const sp = [], sc = [];
    for (let k = 0; k < 6000; k++) {
      const u = Math.random() * 2 - 1, a = Math.random() * TAU, r = 50000, q = Math.sqrt(1 - u * u);
      sp.push(Math.cos(a) * q * r, u * r, Math.sin(a) * q * r);
      const b = 0.5 + Math.random() * 0.5, t = Math.random(); sc.push(b * (t < 0.2 ? 1 : 0.85), b * 0.9, b * (t > 0.8 ? 1 : 0.85));
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3));
    scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true, depthWrite: false })));
    // planeta y sol
    const planet = new THREE.Mesh(new THREE.SphereGeometry(5200, 64, 32), new THREE.MeshPhongMaterial({ map: planetTex(), shininess: 4 }));
    planet.position.set(-16000, -9000, -26000); planet.rotation.z = 0.35; scene.add(planet); V.planet = planet;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(120,170,255,.5)', 'rgba(60,90,200,0)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    halo.scale.set(14500, 14500, 1); halo.position.copy(planet.position); scene.add(halo);
    const sunS = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,250,235,1)', 'rgba(255,200,120,0)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    sunS.scale.set(9000, 9000, 1); sunS.position.set(30000, 35000, 17500); scene.add(sunS);
    // rejilla táctica
    gridMesh = new THREE.GridHelper(24000, 48, 0x2a6a9a, 0x163650);
    gridMesh.material.transparent = true; gridMesh.material.opacity = 0.0; gridMesh.material.depthWrite = false; gridMesh.position.y = -40;
    scene.add(gridMesh);
    // rayos
    beamGeo = new THREE.BufferGeometry();
    beamGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAXB * 6), 3).setUsage(THREE.DynamicDrawUsage));
    beamGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(MAXB * 6), 3).setUsage(THREE.DynamicDrawUsage));
    beamLines = new THREE.LineSegments(beamGeo, new THREE.LineBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
    beamLines.frustumCulled = false; scene.add(beamLines);
    // partículas (explosiones)
    partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAXP * 3), 3).setUsage(THREE.DynamicDrawUsage));
    partGeo.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(MAXP), 1).setUsage(THREE.DynamicDrawUsage));
    partGeo.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(MAXP * 3), 3).setUsage(THREE.DynamicDrawUsage));
    partPts = new THREE.Points(partGeo, new THREE.ShaderMaterial({
      uniforms: { uScale: { value: innerHeight * 0.9 * renderer.getPixelRatio() } },
      vertexShader: 'attribute float aSize; attribute vec3 aCol; varying vec3 vCol; uniform float uScale; void main(){ vCol=aCol; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=max(1.5, aSize*uScale/-mv.z); gl_Position=projectionMatrix*mv; }',
      fragmentShader: 'varying vec3 vCol; void main(){ float d=length(gl_PointCoord-0.5)*2.0; float a=clamp(1.0-d,0.0,1.0); a=a*a; gl_FragColor=vec4(vCol*a,1.0); }',
      blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
    }));
    partPts.frustumCulled = false; scene.add(partPts);
    // cañón principal
    cannonMesh = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 1, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd890, blending: THREE.AdditiveBlending, transparent: true, opacity: 0, depthWrite: false }));
    cannonCore = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 1, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, blending: THREE.AdditiveBlending, transparent: true, opacity: 0, depthWrite: false }));
    scene.add(cannonMesh); scene.add(cannonCore);
    V.engTex = glowTex();
    addEventListener('resize', V.resize);
  };
  V.resize = () => {
    renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    if (partPts) partPts.material.uniforms.uScale.value = innerHeight * 0.9 * renderer.getPixelRatio();
  };

  // tras crear las flotas de una batalla
  V.build = () => {
    for (const s of [0, 1]) {
      if (meshes[s]) { scene.remove(meshes[s]); meshes[s].dispose && meshes[s].dispose(); }
      if (engines[s]) scene.remove(engines[s]);
      lists[s] = [];
      for (let i = 0; i < S.n; i++) if (S.side[i] === s) lists[s].push(i);
      const m = new THREE.InstancedMesh(hullGeo(s), new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x556677, flatShading: true, side: THREE.DoubleSide }), Math.max(1, lists[s].length));
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.frustumCulled = false;
      const c = new THREE.Color();
      lists[s].forEach((i, k) => {
        const f = G.fleets[S.fleet[i]];
        if (S.flag[i] === 2) c.setHex(COL.player);
        else if (S.flag[i] === 1) c.setHex(COL.flag[s]);
        else { c.setHex(COL.hull[s]); const t = (f.id % 4) * 0.035; c.offsetHSL(t - 0.05, 0, rand(-0.06, 0.04)); }
        m.setColorAt(k, c);
      });
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      scene.add(m); meshes[s] = m;
      const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lists[s].length * 3), 3).setUsage(THREE.DynamicDrawUsage));
      const e = new THREE.Points(eg, new THREE.PointsMaterial({ size: 3.2, map: V.engTex, color: COL.engine[s], blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
      e.frustumCulled = false; scene.add(e); engines[s] = e;
    }
    fx.clear();
  };

  // ---------- cámara ----------
  const cam = (V.cam = { tx: 0, ty: 0, zoom: 3200, chase: 1, pos: new THREE.Vector3(0, 2500, 2000), look: new THREE.Vector3(), orbit: 0 });
  V.focusOn = (x, y) => { cam.tx = x; cam.ty = y; };
  function updateCamera(dt) {
    const P = G.player;
    let wantPos = new THREE.Vector3(), wantLook = new THREE.Vector3();
    V.bridge = false;
    if (G.mode === 'pilot' && P) {
      const i = P.idx, h = S.h[i] + cam.orbit, c = Math.cos(h), s = Math.sin(h);
      if (cam.chase < 0.12) {
        // sentado en el puente: la cámara va dentro de la nave
        V.bridge = true;
        cam.pos.set(S.x[i] + c * 2.5, S.z[i] + 2.6, S.y[i] + s * 2.5);
        cam.look.set(S.x[i] + c * 200, S.z[i] + 1, S.y[i] + s * 200);
        camera.position.copy(cam.pos);
        if (G.shake > 0) { camera.position.x += rand(-1, 1) * G.shake * 0.6; camera.position.y += rand(-1, 1) * G.shake * 0.6; G.shake = Math.max(0, G.shake - dt * 1.4); }
        camera.lookAt(cam.look);
        return;
      }
      const back = 70 * cam.chase, up = 24 * cam.chase;
      wantPos.set(S.x[i] - c * back, S.z[i] + up, S.y[i] - s * back);
      wantLook.set(S.x[i] + c * 120, S.z[i] + 4, S.y[i] + s * 120);
      gridMesh.material.opacity = lerp(gridMesh.material.opacity, 0.05, 0.05);
    } else {
      wantPos.set(cam.tx, cam.zoom * 0.85, cam.ty + cam.zoom * 0.72);
      wantLook.set(cam.tx, 0, cam.ty);
      gridMesh.material.opacity = lerp(gridMesh.material.opacity, 0.32, 0.05);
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
    // naves
    for (const s of [0, 1]) {
      const m = meshes[s]; if (!m) continue;
      const a = m.instanceMatrix.array, ep = engines[s].geometry.attributes.position.array, L = lists[s];
      for (let k = 0; k < L.length; k++) {
        const i = L[k], o = k * 16;
        if (!S.alive[i]) { for (let q = 0; q < 16; q++) a[o + q] = 0; ep[k * 3 + 1] = -1e6; continue; }
        const c = Math.cos(S.h[i]), sn = Math.sin(S.h[i]), sc = S.scale[i];
        a[o] = c * sc; a[o + 1] = 0; a[o + 2] = sn * sc; a[o + 3] = 0;
        a[o + 4] = 0; a[o + 5] = sc; a[o + 6] = 0; a[o + 7] = 0;
        a[o + 8] = -sn * sc; a[o + 9] = 0; a[o + 10] = c * sc; a[o + 11] = 0;
        a[o + 12] = S.x[i]; a[o + 13] = S.z[i]; a[o + 14] = S.y[i]; a[o + 15] = 1;
        ep[k * 3] = S.x[i] - c * 3.8 * sc; ep[k * 3 + 1] = S.z[i]; ep[k * 3 + 2] = S.y[i] - sn * 3.8 * sc;
      }
      m.instanceMatrix.needsUpdate = true; engines[s].geometry.attributes.position.needsUpdate = true;
      // el brillo de motor se ve más en la vista de puente
      engines[s].material.size = G.mode === 'pilot' ? 3.4 : 9;
    }
    // rayos: un destello que viaja del cañón al blanco
    const bp = beamGeo.attributes.position.array, bc = beamGeo.attributes.color.array;
    for (let k = 0; k < MAXB; k++) {
      const o = k * 6;
      if (B.life[k] <= 0) { bc[o] = bc[o + 1] = bc[o + 2] = bc[o + 3] = bc[o + 4] = bc[o + 5] = 0; continue; }
      B.life[k] -= dt;
      const t = 1 - B.life[k] / B.max[k], head = Math.min(1, t * 1.6), tail = Math.max(0, t * 1.6 - 0.55);
      if (head >= 1 && B.spark[k] && !B.sparked[k]) { B.sparked[k] = 1; part(B.x2[k], B.y2[k], B.z2[k], 3.5, 0.25, 1); }
      bp[o] = lerp(B.x1[k], B.x2[k], tail); bp[o + 1] = lerp(B.z1[k], B.z2[k], tail); bp[o + 2] = lerp(B.y1[k], B.y2[k], tail);
      bp[o + 3] = lerp(B.x1[k], B.x2[k], head); bp[o + 4] = lerp(B.z1[k], B.z2[k], head); bp[o + 5] = lerp(B.y1[k], B.y2[k], head);
      const f = clamp(B.life[k] / B.max[k] * 1.6, 0, 1);
      bc[o] = B.r[k] * f * 0.5; bc[o + 1] = B.g[k] * f * 0.5; bc[o + 2] = B.b[k] * f * 0.5;
      bc[o + 3] = B.r[k] * f; bc[o + 4] = B.g[k] * f; bc[o + 5] = B.b[k] * f;
    }
    beamGeo.attributes.position.needsUpdate = true; beamGeo.attributes.color.needsUpdate = true;
    // partículas
    const pp = partGeo.attributes.position.array, ps = partGeo.attributes.aSize.array, pc = partGeo.attributes.aCol.array;
    for (let k = 0; k < MAXP; k++) {
      if (Pp.life[k] <= 0) { ps[k] = 0; pc[k * 3] = pc[k * 3 + 1] = pc[k * 3 + 2] = 0; continue; }
      Pp.life[k] -= dt;
      const t = 1 - Math.max(0, Pp.life[k]) / Pp.max[k];
      Pp.x[k] += Pp.vx[k] * dt; Pp.y[k] += Pp.vy[k] * dt; Pp.z[k] += Pp.vz[k] * dt;
      pp[k * 3] = Pp.x[k]; pp[k * 3 + 1] = Pp.z[k]; pp[k * 3 + 2] = Pp.y[k];
      let size, r, g, b;
      if (Pp.kind[k] === 0) { size = Pp.size[k] * (0.4 + Math.sqrt(t) * 1.2); const a = 1 - t; r = 1.2 * a; g = (0.9 - t * 0.6) * a; b = (0.6 - t * 0.6) * a; }
      else if (Pp.kind[k] === 1) { size = Pp.size[k] * (1 - t * 0.5); const a = 1 - t; r = g = b = 1.3 * a; }
      else if (Pp.kind[k] === 2) { size = Pp.size[k]; const a = (1 - t); r = 1 * a; g = 0.6 * a; b = 0.25 * a; }
      else { size = Pp.size[k] * (0.2 + t * 2.4); const a = (1 - t) * 0.5; r = 0.6 * a; g = 0.8 * a; b = 1 * a; }
      ps[k] = size; pc[k * 3] = Math.max(0, r); pc[k * 3 + 1] = Math.max(0, g); pc[k * 3 + 2] = Math.max(0, b);
    }
    partGeo.attributes.position.needsUpdate = true; partGeo.attributes.aSize.needsUpdate = true; partGeo.attributes.aCol.needsUpdate = true;
    // cañón
    if (cannonT > 0) { cannonT -= dt; const a = clamp(cannonT / 1.2, 0, 1); cannonMesh.material.opacity = a * 0.55; cannonCore.material.opacity = a; cannonMesh.scale.x = cannonMesh.scale.z = 0.6 + a; }
    else { cannonMesh.material.opacity = 0; cannonCore.material.opacity = 0; }
    V.sky.rotation.y += dt * 0.002;
    updateCamera(cdt === undefined ? dt : cdt);
    renderer.render(scene, camera);
  };
})();
