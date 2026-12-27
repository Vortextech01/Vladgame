// Mar de Estrellas — el puente del Alba: sala en 3D, tu almirante con capa, la tripulación y la mesa holográfica.
// Unidades en metros. +X mira hacia el ventanal (la proa), +Y arriba.
(function () {
  'use strict';
  const G = window.G, S = G.S;
  const { clamp, lerp } = G;
  const B = (G.Bridge = {});
  const ROOM = { x0: -11, x1: 8.6, z: 10, h: 6.6 };
  const CHAIR = { x: -3.6, z: 0, dais: 0.45 }, TABLE = { x: 2.6, z: 0, r: 1.55 };
  B.ROOM = ROOM;

  // ---------- aspecto del almirante (se puede cambiar en la portada) ----------
  const CAPES = { carmesi: [0x8e1626, 0xd4a64a], blanca: [0xe9e6df, 0xc9a24a], negra: [0x141418, 0xa8202c], azul: [0x172446, 0xd4a64a] };
  const HAIRS = { rubio: 0xe2c27a, castano: 0x5a3a22, negro: 0x17130f, plata: 0xc9ccd2 };
  B.CAPES = CAPES; B.HAIRS = HAIRS;
  B.look = { cape: 'carmesi', hair: 'castano' };
  try { const s = JSON.parse(localStorage.getItem('flota_look') || 'null'); if (s && CAPES[s.cape] && HAIRS[s.hair]) B.look = s; } catch (e) {}

  // ---------- emblema imperial: águila dorada ----------
  B.drawEagle = function (g, cx, cy, s, col) {
    g.save(); g.translate(cx, cy); g.scale(s, s); g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round';
    // alas abiertas: plumas que salen del hombro, de arriba hacia abajo
    for (const sd of [1, -1]) {
      for (let k = 0; k < 7; k++) {
        const th = (28 - k * 13) * Math.PI / 180, len = 0.92 - k * 0.075, w = 0.075 - k * 0.004;
        const sx = sd * 0.1, sy = -0.12 + k * 0.035, dx = sd * Math.cos(th), dy = -Math.sin(th);
        const ex = sx + dx * len, ey = sy + dy * len, nx = -dy * w, ny = dx * w;
        g.beginPath(); g.moveTo(sx + nx, sy + ny); g.quadraticCurveTo(sx + dx * len * 0.6 + nx * 1.4, sy + dy * len * 0.6 + ny * 1.4, ex, ey);
        g.quadraticCurveTo(sx + dx * len * 0.6 - nx * 1.4, sy + dy * len * 0.6 - ny * 1.4, sx - nx, sy - ny); g.closePath(); g.fill();
      }
    }
    g.beginPath(); g.ellipse(0, 0.06, 0.15, 0.3, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(0.01, -0.33, 0.105, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(0.08, -0.37); g.quadraticCurveTo(0.24, -0.36, 0.22, -0.28); g.lineTo(0.08, -0.29); g.fill();
    // cola en abanico y garras
    for (let k = -2; k <= 2; k++) { g.save(); g.translate(0, 0.3); g.rotate(k * 0.2); g.beginPath(); g.moveTo(-0.045, 0); g.lineTo(0, 0.4); g.lineTo(0.045, 0); g.fill(); g.restore(); }
    g.lineWidth = 0.035; for (const sd of [1, -1]) { g.beginPath(); g.moveTo(sd * 0.07, 0.28); g.lineTo(sd * 0.2, 0.42); g.moveTo(sd * 0.2, 0.42); g.lineTo(sd * 0.27, 0.4); g.moveTo(sd * 0.2, 0.42); g.lineTo(sd * 0.22, 0.5); g.stroke(); }
    // corona
    g.beginPath(); g.moveTo(-0.11, -0.45); g.lineTo(-0.13, -0.6); g.lineTo(-0.06, -0.52); g.lineTo(0, -0.64); g.lineTo(0.06, -0.52); g.lineTo(0.13, -0.6); g.lineTo(0.11, -0.45); g.closePath(); g.fill();
    g.restore();
  };
  B.emblemURL = function (size, bg) {
    const c = document.createElement('canvas'); c.width = c.height = size || 128;
    const g = c.getContext('2d');
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); }
    B.drawEagle(g, c.width / 2, c.height * 0.52, c.width * 0.5, '#d9ad52');
    return c.toDataURL();
  };
  function bannerTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 640;
    const g = c.getContext('2d');
    g.fillStyle = '#7a1220'; g.fillRect(0, 0, 256, 640);
    g.strokeStyle = '#d4a64a'; g.lineWidth = 10; g.strokeRect(14, 14, 228, 600);
    g.lineWidth = 3; g.strokeRect(28, 28, 200, 572);
    B.drawEagle(g, 128, 270, 110, '#d9ad52');
    g.fillStyle = '#d4a64a'; g.beginPath(); g.moveTo(14, 614); g.lineTo(128, 640); g.lineTo(242, 614); g.fill();
    return new THREE.CanvasTexture(c);
  }
  function screenTex(seed) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#06101c'; g.fillRect(0, 0, 256, 128);
    g.strokeStyle = 'rgba(120,200,255,.8)'; g.lineWidth = 1.5;
    g.beginPath(); for (let x = 0; x < 256; x += 4) g.lineTo(x, 70 + Math.sin(x * 0.05 + seed) * 22 + Math.sin(x * 0.17 + seed * 2) * 8); g.stroke();
    g.fillStyle = 'rgba(230,180,90,.85)'; for (let k = 0; k < 9; k++) g.fillRect(10 + k * 26, 120 - ((k * 37 + seed * 13) % 50), 14, 120);
    g.fillStyle = 'rgba(160,220,255,.9)'; g.font = '14px monospace'; g.fillText('FLOTA ' + (seed % 4 + 1) + ' · ' + (4200 + seed * 311 % 3000), 10, 20);
    return new THREE.CanvasTexture(c);
  }

  // ---------- personas ----------
  const M = {};
  function mats(env) {
    const std = (c, m, r, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, metalness: m, roughness: r, envMap: env, envMapIntensity: 0.6 }, o || {}));
    M.uniform = std(0x15151b, 0.1, 0.62); M.gray = std(0x4a4e58, 0.1, 0.7); M.gold = std(0xd4a64a, 0.95, 0.28); M.skin = std(0xe6c3a5, 0, 0.6);
    M.glove = std(0xeeeeea, 0, 0.55); M.boot = std(0x0b0b0d, 0.4, 0.22); M.silver = std(0xc8ccd4, 0.9, 0.3); M.eye = std(0x18202a, 0.2, 0.2);
    M.hair = {}; for (const k in HAIRS) M.hair[k] = std(HAIRS[k], 0.1, 0.5);
  }
  const cyl = (rt, rb, h, mat, seg) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 10), mat);
  const sph = (r, mat, w, h) => new THREE.Mesh(new THREE.SphereGeometry(r, w || 14, h || 10), mat);
  const box = (x, y, z, mat) => new THREE.Mesh(new THREE.BoxGeometry(x, y, z), mat);
  function limb(len, r0, r1, mat) { const g = new THREE.Group(), m = cyl(r1, r0, len, mat); m.position.y = -len / 2; g.add(m); return g; }
  // crea a una persona de pie mirando hacia +X
  function makePerson(o) {
    const P = { root: new THREE.Group(), o };
    const uni = o.uniform || M.uniform;
    const pelvis = new THREE.Group(); pelvis.position.y = 0.95; P.root.add(pelvis); P.pelvis = pelvis;
    for (const s of [1, -1]) {
      const hip = limb(0.47, 0.085, 0.075, uni); hip.position.z = 0.1 * s; pelvis.add(hip);
      const knee = limb(0.46, 0.07, 0.055, M.boot); knee.position.y = -0.47; hip.add(knee);
      const foot = box(0.26, 0.08, 0.1, M.boot); foot.position.set(0.06, -0.47, 0); knee.add(foot);
      P[s > 0 ? 'hipR' : 'hipL'] = hip; P[s > 0 ? 'kneeR' : 'kneeL'] = knee;
    }
    const torso = new THREE.Group(); pelvis.add(torso); P.torso = torso;
    const body = cyl(0.2, 0.165, 0.58, uni, 12); body.scale.set(0.78, 1, 1); body.position.y = 0.29; torso.add(body);
    const belt = cyl(0.17, 0.17, 0.06, o.cape ? M.gold : M.boot, 12); belt.scale.set(0.8, 1, 1); belt.position.y = 0.05; torso.add(belt);
    // botones y cordón
    for (let k = 0; k < 4; k++) { const b = sph(0.014, M.gold, 6, 4); b.position.set(0.155, 0.16 + k * 0.1, 0.04); torso.add(b); const b2 = b.clone(); b2.position.z = -0.04; torso.add(b2); }
    if (o.cape) { const cord = cyl(0.008, 0.008, 0.3, M.gold, 5); cord.rotation.x = 1.1; cord.position.set(0.15, 0.42, 0.06); torso.add(cord); }
    const collar = cyl(0.075, 0.09, 0.08, uni, 10); collar.position.y = 0.62; torso.add(collar);
    const neck = cyl(0.05, 0.055, 0.08, M.skin, 8); neck.position.y = 0.68; torso.add(neck);
    for (const s of [1, -1]) {
      const sh = limb(0.3, 0.065, 0.055, uni); sh.position.set(0, 0.54, 0.235 * s); torso.add(sh);
      const el = limb(0.27, 0.052, 0.045, uni); el.position.y = -0.3; sh.add(el);
      const hand = sph(0.05, o.cape ? M.glove : M.skin, 8, 6); hand.position.y = -0.29; el.add(hand);
      // charreteras de oro
      const ep = box(0.16, 0.035, 0.12, o.cape ? M.gold : M.silver); ep.position.set(0, 0.585, 0.205 * s); torso.add(ep);
      if (o.cape) for (let k = 0; k < 5; k++) { const fr = cyl(0.007, 0.007, 0.07, M.gold, 4); fr.position.set(-0.06 + k * 0.03, 0.545, 0.265 * s); torso.add(fr); }
      P[s > 0 ? 'shR' : 'shL'] = sh; P[s > 0 ? 'elR' : 'elL'] = el;
    }
    const head = new THREE.Group(); head.position.y = 0.82; torso.add(head); P.head = head;
    const skull = sph(0.115, M.skin, 16, 12); skull.scale.set(1, 1.12, 0.92); head.add(skull);
    for (const s of [1, -1]) { const e = sph(0.014, M.eye, 6, 4); e.position.set(0.1, 0.015, 0.04 * s); head.add(e); }
    const hm = M.hair[o.hair] || M.hair.castano; P.hairMeshes = [];
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.127, 16, 10, 0, Math.PI * 2, 0, 1.75), hm); cap.position.set(-0.012, 0.025, 0); cap.scale.set(1.02, 1.1, 0.98); head.add(cap); P.hairMeshes.push(cap);
    const back = sph(0.12, hm, 12, 8); back.scale.set(0.8, 1.05, 1.05); back.position.set(-0.05, -0.04, 0); head.add(back); P.hairMeshes.push(back);
    for (let k = 0; k < 5; k++) { const lock = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 5), hm); lock.position.set(0.085, 0.07, -0.08 + k * 0.04); lock.rotation.set(0, 0, 2.2 + (k % 2) * 0.2); head.add(lock); P.hairMeshes.push(lock); }
    if (o.cape) {
      // capa: malla que se mueve con el paso
      const cols = 9, rows = 13, geo = new THREE.BufferGeometry(), pos = new Float32Array(cols * rows * 3), idx = [];
      for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) { const a = r * cols + c, b = a + 1, d = a + cols, e = d + 1; idx.push(a, d, b, b, d, e); }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
      const cc = new Float32Array(cols * rows * 3), main = new THREE.Color(CAPES[o.capeKey][0]), trim = new THREE.Color(CAPES[o.capeKey][1]);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const e = c === 0 || c === cols - 1 || r === rows - 1, col = e ? trim : main; cc.set([col.r, col.g, col.b], (r * cols + c) * 3); }
      geo.setAttribute('color', new THREE.BufferAttribute(cc, 3));
      P.capeGeo = geo; P.capeDim = [cols, rows];
      P.capeOut = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.1, side: THREE.FrontSide }));
      P.capeIn = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: CAPES[o.capeKey][1], roughness: 0.5, metalness: 0.5, side: THREE.BackSide }));
      torso.add(P.capeOut); torso.add(P.capeIn);
      P.capeOut.frustumCulled = P.capeIn.frustumCulled = false;
    }
    P.phase = Math.random() * 6; P.t = Math.random() * 10;
    return P;
  }
  // pose: speed en m/s, sit de 0 a 1
  function pose(P, dt, speed, sit, turn) {
    P.t += dt;
    const amp = clamp(speed / 1.8, 0, 1.3);
    P.phase += dt * (4.2 + speed * 1.6) * (amp > 0.02 ? 1 : 0);
    const sw = Math.sin(P.phase);
    const idle = Math.sin(P.t * 1.3) * 0.02;
    P.hipL.rotation.z = lerp(0.55 * amp * sw, 1.5, sit); P.hipR.rotation.z = lerp(-0.55 * amp * sw, 1.5, sit);
    P.kneeL.rotation.z = lerp(-0.75 * amp * Math.max(0, -Math.cos(P.phase)), -1.55, sit);
    P.kneeR.rotation.z = lerp(-0.75 * amp * Math.max(0, Math.cos(P.phase)), -1.55, sit);
    P.shL.rotation.z = lerp(-0.42 * amp * sw, 0.55, sit); P.shR.rotation.z = lerp(0.42 * amp * sw, 0.55, sit);
    P.shL.rotation.x = 0.08; P.shR.rotation.x = -0.08;
    P.elL.rotation.z = lerp(0.25 + 0.3 * amp, 1.15, sit); P.elR.rotation.z = lerp(0.25 + 0.3 * amp, 1.15, sit);
    P.pelvis.position.y = lerp(0.95 + Math.abs(Math.cos(P.phase)) * 0.035 * amp + idle * 0.3, 0.52, sit);
    P.torso.rotation.z = lerp(-0.06 * amp, 0.08, sit);
    P.torso.rotation.x = clamp(-(turn || 0) * 0.05, -0.08, 0.08);
    P.head.rotation.y = Math.sin(P.t * 0.4) * 0.15 * (1 - amp) * (1 - sit);
    if (P.capeGeo) {
      const [cols, rows] = P.capeDim, a = P.capeGeo.attributes.position.array;
      const flow = clamp(speed * 0.22, 0, 0.75) * (1 - sit * 0.8);
      for (let r = 0; r < rows; r++) {
        const t = r / (rows - 1);
        for (let c = 0; c < cols; c++) {
          const u = (c / (cols - 1)) * 2 - 1, o = (r * cols + c) * 3;
          const wave = Math.sin(P.t * 3.4 + t * 5 - u * 1.3) * 0.035 * t * (0.25 + flow * 1.6) + Math.sin(P.t * 1.1 + u) * 0.01 * t;
          a[o] = -0.17 + 0.11 * u * u * (1 - t * 0.6) - Math.pow(t, 1.5) * (0.06 + flow) - wave - sit * t * 0.12;
          a[o + 1] = 0.6 - t * 1.32 + flow * t * t * 0.35 + sit * t * 0.35;
          a[o + 2] = u * (0.25 + t * 0.14);
        }
      }
      P.capeGeo.attributes.position.needsUpdate = true; P.capeGeo.computeVertexNormals();
    }
  }

  // ---------- la sala ----------
  let scene, cam, admiral, crew = [], holo, holoCol, holoGlow, env, prompt = '';
  const st = (B.st = { x: 5.2, z: 2.2, yaw: 0, speed: 0, sit: 0, sitting: false, sitT: null, camDist: 4.2, camYaw: 0, from: null });
  B.init = function (envMap) {
    env = envMap; mats(env);
    scene = new THREE.Scene();
    cam = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.05, 200);
    B.scene = scene; B.cam = cam;
    const std = (c, m, r, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, metalness: m, roughness: r, envMap: env, envMapIntensity: 0.8 }, o || {}));
    const floorM = std(0x1c1a21, 0.35, 0.62), wallM = std(0x1b1d26, 0.55, 0.5), trimM = std(0xd4a64a, 0.95, 0.3, { emissive: 0x3a2808 }), darkM = std(0x0d0e13, 0.6, 0.4);
    const carpetM = std(0x6a111d, 0, 0.92), lightM = new THREE.MeshBasicMaterial({ color: 0xffd9a0 });
    const W = ROOM, len = W.x1 - W.x0, mid = (W.x1 + W.x0) / 2;
    const add = (m, x, y, z) => { m.position.set(x, y, z); scene.add(m); return m; };
    add(box(len, 0.2, W.z * 2, floorM), mid, -0.1, 0);
    add(box(len, 0.2, W.z * 2, wallM), mid, W.h + 0.1, 0);
    // alfombra carmesí con bordes de oro
    add(box(len - 3.2, 0.02, 2.2, carpetM), mid - 1.6, 0.01, 0);
    for (const s of [1, -1]) add(box(len - 3.2, 0.025, 0.08, trimM), mid - 1.6, 0.012, 1.1 * s);
    // paredes laterales y trasera
    for (const s of [1, -1]) {
      add(box(len, W.h, 0.3, wallM), mid, W.h / 2, (W.z + 0.15) * s);
      add(box(len, 0.08, 0.05, trimM), mid, 1.0, (W.z - 0.02) * s);
      add(box(len, 0.08, 0.05, trimM), mid, W.h - 0.6, (W.z - 0.02) * s);
      // pilares y estandartes
      for (let k = 0; k < 5; k++) {
        const x = W.x0 + 1.6 + k * 3.7;
        add(box(0.7, W.h, 0.7, darkM), x, W.h / 2, (W.z - 0.35) * s);
        add(box(0.82, 0.18, 0.82, trimM), x, W.h - 0.3, (W.z - 0.35) * s);
        add(box(0.82, 0.12, 0.82, trimM), x, 0.06, (W.z - 0.35) * s);
        if (k < 4) {
          const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 3.25), new THREE.MeshStandardMaterial({ map: bannerTex(), roughness: 0.85, side: THREE.DoubleSide }));
          ban.position.set(x + 1.85, W.h - 2.4, (W.z - 0.05) * s); ban.rotation.y = s > 0 ? Math.PI : 0; scene.add(ban);
        }
      }
    }
    add(box(0.3, W.h, W.z * 2, wallM), W.x0 - 0.15, W.h / 2, 0);
    const door = add(box(0.1, 3.2, 2.4, darkM), W.x0 + 0.02, 1.6, 0);
    add(box(0.12, 0.1, 2.6, trimM), W.x0 + 0.04, 3.25, 0);
    const emb = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: new THREE.TextureLoader().load(B.emblemURL(256)), transparent: true }));
    emb.position.set(W.x0 + 0.08, 4.9, 0); emb.rotation.y = Math.PI / 2; scene.add(emb);
    // ventanal: marco con montantes; el hueco deja ver la batalla
    add(box(0.5, 1.15, W.z * 2, wallM), W.x1, 0.575, 0);
    add(box(0.5, 1.0, W.z * 2, wallM), W.x1, W.h - 0.5, 0);
    add(box(0.55, 0.1, W.z * 2, trimM), W.x1 - 0.02, 1.18, 0);
    add(box(0.55, 0.1, W.z * 2, trimM), W.x1 - 0.02, W.h - 1.02, 0);
    for (const z of [-9.8, -6.4, -3.2, 0, 3.2, 6.4, 9.8]) { add(box(0.5, W.h, z === 0 ? 0.12 : 0.26, darkM), W.x1, W.h / 2, z); add(box(0.52, W.h - 2.2, 0.04, trimM), W.x1 - 0.03, W.h / 2 + 0.07, z + 0.14); }
    const glass = add(new THREE.Mesh(new THREE.PlaneGeometry(W.z * 2, W.h - 2.15), new THREE.MeshBasicMaterial({ color: 0x3a5878, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false })), W.x1 - 0.2, W.h / 2 + 0.07, 0);
    glass.rotation.y = -Math.PI / 2;
    // luces del techo
    for (const z of [-5, 5]) add(box(len - 4, 0.04, 0.18, lightM), mid - 1, W.h - 0.02, z);
    add(box(8, 0.04, 0.3, lightM), CHAIR.x + 1, W.h - 0.02, 0);
    // consolas con su tripulación
    const consoleM = std(0x23262f, 0.6, 0.45);
    crew = [];
    [[-1.2, 1], [1.8, 1], [4.8, 1], [-1.2, -1], [1.8, -1], [4.8, -1]].forEach(([x, s], k) => {
      const z = 6.4 * s;
      const c = add(box(2.2, 1.0, 0.9, consoleM), x, 0.5, z + 0.45 * s);
      const top = add(box(2.3, 0.08, 1.0, darkM), x, 1.03, z + 0.45 * s); top.rotation.x = 0.35 * s;
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.9), new THREE.MeshBasicMaterial({ map: screenTex(k * 3 + 1) }));
      scr.position.set(x, 1.65, z + 0.9 * s); scr.rotation.y = s > 0 ? Math.PI : 0; scr.rotation.x = 0.12 * -s; scene.add(scr);
      const p = makePerson({ uniform: M.gray, hair: ['negro', 'castano', 'rubio', 'castano', 'negro', 'plata'][k] });
      p.root.position.set(x + 0.2, 0, z - 0.25 * s); p.root.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
      scene.add(p.root); crew.push(p);
    });
    // estrado y sillón de mando
    add(cyl(1.7, 1.85, CHAIR.dais, darkM, 32), CHAIR.x, CHAIR.dais / 2, CHAIR.z);
    add(cyl(1.72, 1.72, 0.05, trimM, 32), CHAIR.x, CHAIR.dais, CHAIR.z);
    const chair = new THREE.Group(); chair.position.set(CHAIR.x, CHAIR.dais, CHAIR.z); scene.add(chair);
    const leather = std(0x0f0f12, 0.25, 0.4);
    [[box(0.75, 0.16, 0.8, leather), 0.02, 0.48, 0], [box(0.16, 1.55, 0.86, leather), -0.38, 1.25, 0], [box(0.2, 0.06, 0.9, trimM), -0.38, 2.05, 0],
      [box(0.65, 0.1, 0.12, leather), 0.02, 0.78, 0.44], [box(0.65, 0.1, 0.12, leather), 0.02, 0.78, -0.44], [box(0.7, 0.03, 0.03, trimM), 0.02, 0.84, 0.44], [box(0.7, 0.03, 0.03, trimM), 0.02, 0.84, -0.44],
      [cyl(0.2, 0.3, 0.42, darkM, 12), 0, 0.2, 0]].forEach(([m, x, y, z]) => { m.position.set(x, y, z); chair.add(m); });
    const backEmb = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), new THREE.MeshBasicMaterial({ map: emb.material.map, transparent: true }));
    backEmb.position.set(-0.47, 1.55, 0); backEmb.rotation.y = -Math.PI / 2; chair.add(backEmb);
    // mesa holográfica
    add(cyl(TABLE.r, TABLE.r * 1.1, 1.0, darkM, 40), TABLE.x, 0.5, TABLE.z);
    add(cyl(TABLE.r * 0.96, TABLE.r * 0.96, 0.02, new THREE.MeshBasicMaterial({ color: 0x0a1a2c }), 40), TABLE.x, 1.015, TABLE.z);
    add(cyl(TABLE.r + 0.04, TABLE.r + 0.04, 0.05, trimM, 40), TABLE.x, 1.02, TABLE.z);
    holoGlow = add(new THREE.Mesh(new THREE.CylinderGeometry(TABLE.r * 0.98, TABLE.r * 0.98, 0.9, 40, 1, true), new THREE.MeshBasicMaterial({ color: 0x4a90c8, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })), TABLE.x, 1.5, TABLE.z);
    const hg = new THREE.BufferGeometry();
    hg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9000 * 3), 3).setUsage(THREE.DynamicDrawUsage));
    hg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(9000 * 3), 3).setUsage(THREE.DynamicDrawUsage));
    holo = new THREE.Points(hg, new THREE.PointsMaterial({ size: 0.07, vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
    holo.frustumCulled = false; scene.add(holo);
    // luz
    scene.add(new THREE.AmbientLight(0x6a6a7e, 0.95));
    scene.add(new THREE.HemisphereLight(0x7080a0, 0x201010, 0.35));
    const win = new THREE.DirectionalLight(0xbfd4ff, 0.7); win.position.set(1, 0.4, 0.2); scene.add(win);
    for (const [x, z] of [[-6, 0], [-1, 0], [4, 0], [CHAIR.x, 0]]) { const l = new THREE.PointLight(0xffd29a, 0.9, 16, 2); l.position.set(x, W.h - 0.6, z); scene.add(l); }
    const holoLight = new THREE.PointLight(0x6ab0ff, 0.35, 5, 2); holoLight.position.set(TABLE.x, 1.6, TABLE.z); scene.add(holoLight);
    B.rebuildAdmiral();
    addEventListener('resize', () => { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); });
  };
  B.rebuildAdmiral = function () {
    if (admiral) scene.remove(admiral.root);
    admiral = makePerson({ cape: true, capeKey: B.look.cape, hair: B.look.hair });
    scene.add(admiral.root); B.admiral = admiral;
    pose(admiral, 0.016, 0, st.sit);
  };
  B.setLook = function (k, v) {
    B.look[k] = v;
    try { localStorage.setItem('flota_look', JSON.stringify(B.look)); } catch (e) {}
    B.rebuildAdmiral();
  };

  // ---------- caminar, sentarse, mesa ----------
  const OBST = () => [[CHAIR.x, CHAIR.z, 1.95], [TABLE.x, TABLE.z, TABLE.r + 0.45]].concat([-1.2, 1.8, 4.8].flatMap((x) => [[x, 6.7, 1.3], [x, -6.7, 1.3]])).concat([0, 1, 2, 3, 4].flatMap((k) => [[ROOM.x0 + 1.6 + k * 3.7, 9.6, 0.75], [ROOM.x0 + 1.6 + k * 3.7, -9.6, 0.75]]));
  function collide() {
    for (const [ox, oz, r] of OBST()) { const dx = st.x - ox, dz = st.z - oz, d = Math.hypot(dx, dz); if (d < r && d > 1e-4) { st.x = ox + (dx / d) * r; st.z = oz + (dz / d) * r; } }
    st.x = clamp(st.x, ROOM.x0 + 0.5, ROOM.x1 - 0.55); st.z = clamp(st.z, -ROOM.z + 0.5, ROOM.z - 0.5);
  }
  B.near = function () {
    if (st.sitting || st.sitT) return '';
    const dc = Math.hypot(st.x - (CHAIR.x + 1.9), st.z - CHAIR.z), dt = Math.hypot(st.x - TABLE.x, st.z - TABLE.z);
    if (dc < 1.2) return 'chair';
    if (dt < TABLE.r + 1.0) return 'table';
    if (st.x > ROOM.x1 - 1.4) return 'window';
    return '';
  };
  B.sitDown = function () { st.sitT = { from: [st.x, st.z, st.yaw], t: 0, dir: 1 }; };
  B.standUp = function () { if (!st.sitting) return; st.sitting = false; st.sitT = { from: [CHAIR.x + 0.05, CHAIR.z, 0], t: 0, dir: -1 }; };
  B.placeAtWindow = function () { st.x = ROOM.x1 - 1.5; st.z = 2.2; st.yaw = 0; st.sit = 0; st.sitting = false; st.sitT = null; };
  // ctl: fwd, back, left, right, run; mode: 'walk' | 'seat' | 'title'
  B.update = function (dt, ctl, mode) {
    if (!scene) return;
    let speed = 0, turn = 0;
    if (st.sitT) {
      // animación para sentarse o pararse
      const T = st.sitT; T.t += dt / 0.9; const k = clamp(T.t, 0, 1), e = k * k * (3 - 2 * k);
      if (T.dir > 0) { st.x = lerp(T.from[0], CHAIR.x + 0.05, e); st.z = lerp(T.from[1], CHAIR.z, e); st.yaw = lerp(T.from[2], 0, e); st.sit = e; }
      else { st.x = lerp(CHAIR.x + 0.05, CHAIR.x + 2.0, e); st.sit = 1 - e; }
      if (k >= 1) { if (T.dir > 0) { st.sitting = true; B.onSeated && B.onSeated(); } else { st.sit = 0; st.x = CHAIR.x + 2.0; } st.sitT = null; }
    } else if (mode === 'walk' && !st.sitting) {
      const run = ctl.run ? 3.9 : 1.75;
      if (ctl.left) { st.yaw += 2.4 * dt; turn = 1; }
      if (ctl.right) { st.yaw -= 2.4 * dt; turn = -1; }
      const want = ctl.fwd ? run : ctl.back ? -1.1 : 0;
      st.speed = lerp(st.speed, want, 1 - Math.pow(0.002, dt));
      st.x += Math.cos(st.yaw) * st.speed * dt; st.z -= Math.sin(st.yaw) * st.speed * dt;
      collide();
      speed = Math.abs(st.speed);
    } else st.speed = 0;
    admiral.root.position.set(st.x, st.sit > 0 ? CHAIR.dais * clamp(st.sit * 3, 0, 1) : 0, st.z);
    admiral.root.rotation.y = st.yaw;
    pose(admiral, dt, speed, st.sit, turn);
    crew.forEach((p) => pose(p, dt, 0, 0));
    admiral.root.visible = !(mode === 'seat' && st.sitting);
    updateHolo();
    updateCam(dt, mode);
  };
  const cpos = new THREE.Vector3(), clook = new THREE.Vector3();
  function updateCam(dt, mode) {
    if (mode === 'title') {
      const tt = performance.now() / 1000;
      cam.position.set(st.x - 3.3 + Math.sin(tt * 0.15) * 0.2, 1.45, st.z - 1.9); cam.lookAt(st.x + 3, 2.05, st.z - 1.25);
      return;
    }
    if (mode === 'seat' && st.sitting) {
      cam.position.set(CHAIR.x + 0.25, CHAIR.dais + 1.5, CHAIR.z); cam.lookAt(ROOM.x1, CHAIR.dais + 1.75, CHAIR.z);
      return;
    }
    const d = st.camDist, a = st.yaw + st.camYaw;
    cpos.set(st.x - Math.cos(a) * d, 1.55 + d * 0.32, st.z + Math.sin(a) * d);
    cpos.x = clamp(cpos.x, ROOM.x0 + 0.35, ROOM.x1 - 0.35); cpos.z = clamp(cpos.z, -ROOM.z + 0.35, ROOM.z - 0.35); cpos.y = clamp(cpos.y, 0.6, ROOM.h - 0.3);
    clook.set(st.x + Math.cos(st.yaw) * 1.2, 1.5, st.z - Math.sin(st.yaw) * 1.2);
    const k = 1 - Math.pow(0.0008, dt);
    if (!B.camInit) { cam.position.copy(cpos); B.camInit = true; }
    cam.position.lerp(cpos, k); B.look3 = B.look3 ? B.look3.lerp(clook, k) : clook.clone();
    cam.lookAt(B.look3);
  }
  // la batalla en miniatura sobre la mesa, orientada como la ve el Alba
  function updateHolo() {
    const P = G.player, a = holo.geometry.attributes.position.array, c = holo.geometry.attributes.color.array;
    if (!P || !S.n) { holo.geometry.setDrawRange(0, 0); return; }
    const i0 = P.idx, h = S.h[i0], ch = Math.cos(h), sh = Math.sin(h), px = S.x[i0], py = S.y[i0], k = (TABLE.r * 0.92) / 6500;
    let n = 0;
    for (let i = 0; i < S.n && n < 9000; i += 2) {
      if (!S.alive[i]) continue;
      const dx = S.x[i] - px, dy = S.y[i] - py, fx = dx * ch + dy * sh, fz = -dx * sh + dy * ch;
      const r = Math.hypot(fx, fz) * k;
      if (r > TABLE.r * 0.95) continue;
      a[n * 3] = TABLE.x + fx * k; a[n * 3 + 1] = 1.35 + S.z[i] * k * 4; a[n * 3 + 2] = TABLE.z + fz * k;
      if (S.side[i]) { c[n * 3] = 0.35; c[n * 3 + 1] = 0.7; c[n * 3 + 2] = 1.2; } else { c[n * 3] = 1.3; c[n * 3 + 1] = 0.95; c[n * 3 + 2] = 0.45; }
      if (i === i0) { c[n * 3] = c[n * 3 + 1] = c[n * 3 + 2] = 1.5; }
      n++;
    }
    holo.geometry.setDrawRange(0, n);
    holo.geometry.attributes.position.needsUpdate = true; holo.geometry.attributes.color.needsUpdate = true;
    holoGlow.material.opacity = 0.12 + Math.sin(performance.now() / 600) * 0.03;
  }
})();
