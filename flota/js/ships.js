// Mar de Estrellas — modelos de las naves (diseños propios), hechos con piezas: cascos, aletas, torres y motores.
// El eje +X es la proa. Todas miden unos 10 de largo (de -5 a +5).
(function () {
  'use strict';
  const G = window.G;

  function Builder() { this.p = []; this.c = []; this.g = []; }
  Builder.prototype.tri = function (a, b, c, col, glow) {
    this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    for (let k = 0; k < 3; k++) { this.c.push(col[0], col[1], col[2]); this.g.push(glow || 0); }
  };
  Builder.prototype.quad = function (a, b, c, d, col, glow) { this.tri(a, b, c, col, glow); this.tri(a, c, d, col, glow); };
  // casco: anillos [x, puntos (y,z)...] del mismo número de puntos
  Builder.prototype.loft = function (rings, col, capFront, capBack, backCol, backGlow) {
    for (let r = 0; r < rings.length - 1; r++) {
      const A = rings[r], B = rings[r + 1], n = A.pts.length;
      const cc = typeof col === 'function' ? col(r) : col;
      for (let q = 0; q < n; q++) {
        const q2 = (q + 1) % n;
        this.quad([A.x, A.pts[q][0], A.pts[q][1]], [B.x, B.pts[q][0], B.pts[q][1]], [B.x, B.pts[q2][0], B.pts[q2][1]], [A.x, A.pts[q2][0], A.pts[q2][1]], cc);
      }
    }
    const cap = (R, cc, gl) => { const n = R.pts.length; let cy = 0, cz = 0; R.pts.forEach((p) => { cy += p[0]; cz += p[1]; }); cy /= n; cz /= n; for (let q = 0; q < n; q++) this.tri([R.x, cy, cz], [R.x, R.pts[q][0], R.pts[q][1]], [R.x, R.pts[(q + 1) % n][0], R.pts[(q + 1) % n][1]], cc, gl); };
    if (capFront) cap(rings[rings.length - 1], typeof col === 'function' ? col(rings.length - 2) : col);
    if (capBack) cap(rings[0], backCol || col, backGlow);
  };
  // caja con tapa superior estrechada (taper) y desplazada hacia atrás (lean)
  Builder.prototype.box = function (cx, cy, cz, sx, sy, sz, col, o) {
    o = o || {};
    const tx = o.taper === undefined ? 1 : o.taper, tz = o.taperZ === undefined ? tx : o.taperZ, lean = o.lean || 0, fx = o.front === undefined ? 1 : o.front;
    const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
    const ux0 = cx - (sx / 2) * tx + lean, ux1 = cx + (sx / 2) * tx + lean, uz0 = cz - (sz / 2) * tz, uz1 = cz + (sz / 2) * tz;
    // la cara delantera puede afilarse (front < 1)
    const fz0 = cz - (sz / 2) * fx, fz1 = cz + (sz / 2) * fx;
    const P = { a: [x0, y0, z0], b: [x1, y0, fz0], c: [x1, y0, fz1], d: [x0, y0, z1], e: [ux0, y1, uz0], f: [ux1, y1, cz - (sz / 2) * tz * fx], g: [ux1, y1, cz + (sz / 2) * tz * fx], h: [ux0, y1, uz1] };
    const top = o.topCol || col, gl = o.glow || 0;
    this.quad(P.a, P.b, P.c, P.d, col, gl); this.quad(P.e, P.h, P.g, P.f, top, gl);
    this.quad(P.a, P.e, P.f, P.b, col, gl); this.quad(P.d, P.c, P.g, P.h, col, gl);
    this.quad(P.b, P.f, P.g, P.c, o.frontCol || col, o.frontGlow || gl); this.quad(P.a, P.d, P.h, P.e, o.backCol || col, o.backGlow || gl);
  };
  // cilindro a lo largo de X (motores, cañones)
  Builder.prototype.tube = function (x0, x1, cy, cz, r0, r1, n, col, capCol, capGlow) {
    const ring = (x, r) => ({ x, pts: Array.from({ length: n }, (_, k) => { const a = (k / n) * Math.PI * 2; return [cy + Math.cos(a) * r, cz + Math.sin(a) * r]; }) });
    this.loft([ring(x0, r0), ring(x1, r1)], col, true, true, capCol, capGlow);
  };
  // fila de ventanas encendidas a un costado
  Builder.prototype.lights = function (x0, x1, y, z, n, col, side) {
    const step = (x1 - x0) / n, s = side || 1;
    for (let k = 0; k < n; k++) { const x = x0 + step * (k + 0.2); this.quad([x, y, z], [x + step * 0.55, y, z], [x + step * 0.55, y + 0.05, z], [x, y + 0.05, z], col, 1); if (s === 2) this.quad([x, y, -z], [x, y + 0.05, -z], [x + step * 0.55, y + 0.05, -z], [x + step * 0.55, y, -z], col, 1); }
  };
  Builder.prototype.geo = function () {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    geo.setAttribute('aGlow', new THREE.Float32BufferAttribute(this.g, 1));
    // coordenadas de textura planas según la cara (paneles del casco)
    const p = this.p, uv = new Float32Array((p.length / 3) * 2);
    for (let t = 0; t < p.length; t += 9) {
      const ax = p[t + 3] - p[t], ay = p[t + 4] - p[t + 1], az = p[t + 5] - p[t + 2], bx = p[t + 6] - p[t], by = p[t + 7] - p[t + 1], bz = p[t + 8] - p[t + 2];
      const nx = Math.abs(ay * bz - az * by), ny = Math.abs(az * bx - ax * bz), nz = Math.abs(ax * by - ay * bx);
      for (let v = 0; v < 3; v++) {
        const x = p[t + v * 3], y = p[t + v * 3 + 1], z = p[t + v * 3 + 2], o = ((t / 3) + v) * 2;
        if (ny >= nx && ny >= nz) { uv[o] = x * 0.22; uv[o + 1] = z * 0.22; }
        else if (nz >= nx) { uv[o] = x * 0.22; uv[o + 1] = y * 0.22; }
        else { uv[o] = z * 0.22; uv[o + 1] = y * 0.22; }
      }
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    return geo;
  };

  const rgb = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
  // anillo de casco tipo "hoja": rombo achatado con filos laterales
  const blade = (x, w, h, keel) => ({ x, pts: [[h, 0], [h * 0.55, w * 0.62], [0, w], [-h * 0.5, w * 0.6], [-(keel || h), 0], [-h * 0.5, -w * 0.6], [0, -w], [h * 0.55, -w * 0.62]] });
  const slab = (x, w, h) => ({ x, pts: [[h, w * 0.8], [h * 0.4, w], [-h, w], [-h, -w], [h * 0.4, -w], [h, -w * 0.8]] });

  // ---------- IMPERIO: marfil, oro, líneas largas ----------
  const IV = rgb(0xece6d8), IV2 = rgb(0xc9c2b2), GOLD = rgb(0xd9ad52), DARK = rgb(0x3a3630), ENG = rgb(0xffb45c), WIN = rgb(0xffe3a8), RED = rgb(0x9c1f2a);
  function impEngines(b, x, ys, r, len) { ys.forEach(([y, z]) => { b.tube(x - len, x, y, z, r * 0.9, r, 8, DARK, ENG, 1); }); }
  function impBattleship(b, accent) {
    b.loft([blade(-4.4, 0.62, 0.42), blade(-3.6, 0.86, 0.55), blade(-1.6, 0.95, 0.62, 0.5), blade(1.2, 0.78, 0.5, 0.42), blade(3.4, 0.4, 0.28), blade(5.2, 0.04, 0.04)], (r) => (r % 2 ? IV : IV2), true, true, DARK);
    // lomo y torre de mando
    b.box(-1.4, 0.78, 0, 3.6, 0.36, 0.16, IV, { taper: 0.7, lean: -0.4, topCol: GOLD });
    b.box(-2.3, 1.02, 0, 1.1, 0.42, 0.5, IV2, { taper: 0.75, lean: -0.15 });
    b.box(-2.35, 1.3, 0, 0.7, 0.14, 0.62, DARK, { frontCol: WIN, frontGlow: 1 });
    // alas en flecha
    for (const s of [1, -1]) {
      b.quad([-0.8, 0, 0.9 * s], [-3.9, 0, 1.75 * s], [-4.3, 0.06, 1.6 * s], [-1.8, 0.1, 0.88 * s], IV);
      b.quad([-3.9, 0, 1.75 * s], [-4.3, 0.06, 1.6 * s], [-4.25, -0.05, 1.62 * s], [-3.85, -0.08, 1.74 * s], accent || GOLD);
      b.box(-3.3, 0.02, 1.48 * s, 1.4, 0.16, 0.14, accent || GOLD);
    }
    // franja dorada y ventanas
    b.box(0.5, 0.36, 0.72, 3.8, 0.05, 0.04, accent || GOLD); b.box(0.5, 0.36, -0.72, 3.8, 0.05, 0.04, accent || GOLD);
    b.lights(-3.2, 1.8, 0.12, 0.94, 14, WIN, 2);
    impEngines(b, -4.4, [[0.12, 0], [-0.08, 0.34], [-0.08, -0.34]], 0.2, 0.55);
  }
  function impEscort(b) {
    b.loft([blade(-3.6, 0.36, 0.26), blade(-2.6, 0.44, 0.3), blade(1.5, 0.3, 0.22), blade(4.6, 0.03, 0.03)], (r) => (r % 2 ? IV : IV2), true, true, DARK);
    b.box(-1.6, 0.36, 0, 1.4, 0.22, 0.22, IV2, { taper: 0.6, lean: -0.2, topCol: GOLD });
    for (const s of [1, -1]) b.quad([-1.2, 0, 0.4 * s], [-3.4, 0, 1.0 * s], [-3.6, 0.04, 0.9 * s], [-2.4, 0.05, 0.42 * s], IV);
    b.lights(-2.5, 1, 0.06, 0.42, 6, WIN, 2);
    impEngines(b, -3.6, [[0, 0]], 0.2, 0.4);
  }
  function impHeavy(b) {
    impBattleship(b);
    // baterías extra a los costados
    for (const s of [1, -1]) { b.box(0.2, 0.05, 1.0 * s, 2.6, 0.5, 0.42, IV2, { taper: 0.85, topCol: IV, front: 0.4 }); b.tube(1.2, 2.6, 0.18, 1.0 * s, 0.08, 0.06, 6, DARK); b.tube(1.2, 2.6, -0.05, 1.0 * s, 0.08, 0.06, 6, DARK); }
    b.box(-0.2, 0.68, 0, 1.6, 0.22, 0.7, IV2, { taper: 0.8, topCol: GOLD });
  }
  // portanaves imperial: casco ancho y plano con cubierta de vuelo y hangares iluminados
  function impCarrier(b) {
    b.loft([slab(-4.4, 1.2, 0.34), slab(-3.4, 1.45, 0.42), slab(1.6, 1.35, 0.4), slab(3.8, 0.7, 0.26), blade(4.6, 0.12, 0.1)], (r) => (r % 2 ? IV : IV2), true, true, DARK);
    b.box(-0.4, 0.44, 0, 6.6, 0.05, 2.1, DARK);
    for (let k = 0; k < 7; k++) b.box(-3.2 + k * 0.95, 0.47, 0, 0.5, 0.02, 0.08, WIN, { glow: 1 });
    for (const s of [1, -1]) { b.box(0.2, 0, 1.42 * s, 5.4, 0.3, 0.14, DARK, { frontCol: WIN, frontGlow: 1 }); b.box(0.4, 0.3, 1.38 * s, 5.0, 0.04, 0.05, GOLD); }
    b.box(-2.4, 0.86, 1.05, 1.5, 0.75, 0.34, IV, { taper: 0.8, topCol: GOLD }); b.box(-2.45, 1.14, 1.05, 0.9, 0.12, 0.38, DARK, { frontCol: WIN, frontGlow: 1 });
    impEngines(b, -4.4, [[0, 0.7], [0, 0], [0, -0.7]], 0.2, 0.5);
  }
  // el Alba: cisne blanco de alas hacia delante, oro y carmesí
  function alba(b) {
    b.loft([blade(-4.8, 0.55, 0.42), blade(-4.0, 0.8, 0.58), blade(-1.8, 0.9, 0.7, 0.5), blade(1.0, 0.7, 0.55, 0.45), blade(3.6, 0.34, 0.3), blade(5.6, 0.03, 0.03)], (r) => (r % 2 ? IV : rgb(0xf6f2ea)), true, true, DARK);
    // alas que se curvan hacia la proa
    for (const s of [1, -1]) {
      b.loft([
        { x: -3.8, pts: [[0.06, 0.8 * s], [0.06, 1.0 * s], [-0.06, 1.0 * s], [-0.06, 0.8 * s]] },
        { x: -2.2, pts: [[0.08, 1.4 * s], [0.08, 2.0 * s], [-0.08, 2.0 * s], [-0.08, 1.4 * s]] },
        { x: 0.4, pts: [[0.06, 1.7 * s], [0.06, 2.25 * s], [-0.06, 2.25 * s], [-0.06, 1.7 * s]] },
        { x: 2.6, pts: [[0.03, 1.55 * s], [0.03, 1.75 * s], [-0.03, 1.75 * s], [-0.03, 1.55 * s]] },
      ], IV, true, true);
      b.box(0.4, 0, 2.27 * s, 2.4, 0.05, 0.05, GOLD); b.box(-2.2, 0, 2.02 * s, 1.6, 0.06, 0.05, RED);
      b.lights(-2.6, 1.2, 0.09, 1.9 * s, 8, WIN);
    }
    b.box(-1.2, 0.86, 0, 4.2, 0.4, 0.2, IV, { taper: 0.72, lean: -0.5, topCol: GOLD });
    b.box(-2.5, 1.12, 0, 1.3, 0.5, 0.62, rgb(0xf6f2ea), { taper: 0.7, lean: -0.2 });
    b.box(-2.55, 1.45, 0, 0.8, 0.16, 0.74, DARK, { frontCol: WIN, frontGlow: 1 });
    b.box(0.8, 0.5, 0.6, 4, 0.06, 0.05, RED); b.box(0.8, 0.5, -0.6, 4, 0.06, 0.05, RED);
    b.lights(-3.6, 2.2, 0.15, 0.89, 18, WIN, 2);
    impEngines(b, -4.8, [[0.16, 0], [-0.1, 0.36], [-0.1, -0.36], [0.4, 0.28], [0.4, -0.28]], 0.19, 0.6);
  }

  // ---------- REPÚBLICA: gris verdoso, bloques, proa de pico ----------
  const RG = rgb(0x84948c), RG2 = rgb(0x6a7a74), RD = rgb(0x3a4644), RENG = rgb(0x6fd0ff), RWIN = rgb(0xbfe8ff), RBL = rgb(0x3d6c9c);
  function repBattleship(b, accent) {
    b.loft([slab(-4.2, 0.8, 0.5), slab(-1.0, 0.9, 0.55), slab(2.0, 0.7, 0.42), slab(3.0, 0.35, 0.25)], (r) => (r % 2 ? RG : RG2), true, true, RD);
    // pico delantero (cañón de proa)
    b.box(4.0, 0.0, 0, 2.2, 0.22, 0.3, RG2, { taper: 0.9, front: 0.5 });
    // superestructura escalonada
    b.box(-1.6, 0.75, 0, 2.6, 0.4, 1.0, RG, { taper: 0.85, topCol: RG2 });
    b.box(-2.0, 1.1, 0, 1.2, 0.34, 0.6, RG2, { taper: 0.9 });
    b.box(-2.0, 1.32, 0, 0.9, 0.1, 0.64, RD, { frontCol: RWIN, frontGlow: 1 });
    // cápsulas de armas a los costados
    for (const s of [1, -1]) { b.box(-0.6, -0.1, 1.05 * s, 3.4, 0.36, 0.32, RG2, { front: 0.6 }); b.box(-0.6, -0.1, 1.22 * s, 3.0, 0.08, 0.02, accent || RBL); }
    b.lights(-3.6, 1.6, 0.05, 0.92, 10, RWIN, 2);
    // motor: bloque con cuatro toberas
    b.box(-4.5, 0, 0, 0.6, 0.9, 1.5, RD);
    for (const [y, z] of [[0.22, 0.4], [0.22, -0.4], [-0.22, 0.4], [-0.22, -0.4]]) b.box(-4.85, y, z, 0.1, 0.3, 0.3, RENG, { glow: 1 });
  }
  function repEscort(b) {
    b.box(0, 0, 0, 6.6, 0.45, 1.0, RG, { taper: 0.75, front: 0.15, topCol: RG2 });
    b.box(-1.4, 0.38, 0, 1.6, 0.3, 0.5, RG2, { taper: 0.85 });
    b.lights(-2.4, 1.4, 0.0, 0.48, 6, RWIN, 2);
    b.box(-3.4, 0, 0, 0.3, 0.38, 0.7, RD); b.box(-3.58, 0, 0, 0.06, 0.24, 0.5, RENG, { glow: 1 });
  }
  function repDread(b) {
    repBattleship(b);
    for (const s of [1, -1]) b.box(0.4, 0.1, 0.95 * s, 3.2, 0.55, 0.45, RG2, { taper: 0.85, topCol: RG, front: 0.45 });
    b.box(-0.4, 0.75, 0, 1.8, 0.3, 0.8, RG, { taper: 0.8 });
  }
  function repHeavy(b) {
    // portanaves: cubierta ancha y plana
    b.box(0, 0, 0, 8.6, 0.5, 2.6, RG2, { taper: 0.92, front: 0.55, topCol: RG });
    b.box(-0.5, 0.32, 0, 7.4, 0.06, 1.7, RD);
    for (let k = 0; k < 6; k++) b.box(-3 + k * 1.1, 0.36, 0, 0.6, 0.02, 0.12, RWIN, { glow: 1 });
    b.box(-2.2, 0.75, 1.0, 1.8, 0.8, 0.4, RG, { taper: 0.85 }); b.box(-2.2, 1.05, 1.0, 1.0, 0.1, 0.44, RD, { frontCol: RWIN, frontGlow: 1 });
    b.lights(-3.8, 3.2, -0.1, 1.31, 14, RWIN, 2);
    b.box(-4.5, 0, 0, 0.5, 0.6, 2.2, RD);
    for (const z of [-0.7, 0, 0.7]) b.box(-4.78, 0, z, 0.08, 0.36, 0.42, RENG, { glow: 1 });
  }

  // tipos: 0 escolta, 1 acorazado, 2 pesada, 3 insignia, 4 el Alba
  G.Ships = {
    // largo de popa a partir del centro (para poner el brillo del motor)
    rear: [[3.7, 4.8, 4.8, 4.8, 5.3, 4.6], [3.6, 4.9, 4.9, 4.9, 4.9, 4.8]],
    build(side, type) {
      const b = new Builder();
      if (side === 0) [impEscort, impBattleship, impHeavy, (x) => impBattleship(x, RED), alba, impCarrier][type](b);
      else [repEscort, repBattleship, repDread, (x) => repBattleship(x, rgb(0xd0d8e0)), repBattleship, repHeavy][type](b);
      return b.geo();
    },
    // textura de paneles del casco
    panelTex() {
      const c = document.createElement('canvas'); c.width = c.height = 512;
      const g = c.getContext('2d');
      g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, 512, 512);
      for (let k = 0; k < 260; k++) {
        const w = 16 + Math.random() * 90, h = 8 + Math.random() * 40, x = Math.random() * 512, y = Math.random() * 512, v = 190 + Math.random() * 60;
        g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; g.fillRect(x, y, w, h);
        g.strokeStyle = 'rgba(40,40,40,.55)'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, w, h);
      }
      g.strokeStyle = 'rgba(30,30,30,.5)';
      for (let k = 0; k < 512; k += 64) { g.beginPath(); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); }
      for (let k = 0; k < 90; k++) { g.fillStyle = 'rgba(60,60,60,.5)'; g.fillRect(Math.random() * 512, Math.random() * 512, 3, 3); }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
      return t;
    },
  };
})();
