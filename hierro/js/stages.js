// Super Bible Bros — escenarios en pixel-art: capas con parallax pre-renderizadas + animación.
// Coordenadas de las capas: "pantalla en reposo" de 640×360 (cámara en 0, camY). Escala del mundo: Z px por unidad.
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const PX = H.PX;
  const Z = (H.Z = 2.8);
  const u = (v) => Math.round(v * Z);
  const sh = H.shade;

  // ---------- utilidades de pixel-art ----------
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const disc = (g, cx, cy, r, c) => PX.disc(g, cx, cy, Math.max(0.5, r), c);
  function poly(g, pts, c) { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); }
  function line(g, x0, y0, x1, y1, c, w) {
    w = w || 1; g.fillStyle = c;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + ((x1 - x0) * i) / n - (w - 1) / 2), Math.round(y0 + ((y1 - y0) * i) / n - (w - 1) / 2), w, w);
  }
  function halfDisc(g, cx, by, r, c) { g.fillStyle = c; for (let y = -Math.round(r); y <= 0; y++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - y * y))); g.fillRect(Math.round(cx - w), Math.round(by + y), w * 2 + 1, 1); } }
  function glow(g, cx, cy, r, c, a, n) { n = n || 4; const o = g.globalAlpha; g.globalAlpha = o * a; for (let i = 0; i < n; i++) disc(g, cx, cy, r * (1 - i / n), c); g.globalAlpha = o; }
  function dome(g, cx, by, r, c, hi, shd, lightRight) {
    for (let y = -Math.round(r); y <= 0; y++) {
      const w = Math.round(Math.sqrt(Math.max(0, r * r - y * y)));
      R(g, cx - w, by + y, w * 2 + 1, 1, c);
      const s = lightRight ? -1 : 1;
      if (w > 1) { R(g, s > 0 ? cx + w * 0.45 : cx - w, by + y, w * 0.55 + 1, 1, shd); R(g, cx - s * w * 0.55 - (s > 0 ? 0 : w * 0.2), by + y, Math.max(1, w * 0.22), 1, hi); }
    }
  }
  function onion(g, cx, by, w, h, c, hi, shd) {
    for (let y = 0; y < h; y++) {
      const s = y / h;
      const hw = (w / 2) * (s < 0.3 ? 0.78 + 0.22 * Math.sin((s / 0.3) * Math.PI / 2) : Math.pow(Math.cos(((s - 0.3) / 0.7) * Math.PI / 2), 1.5));
      const yy = by - y;
      R(g, cx - hw, yy, hw * 2 + 1, 1, c);
      if (hw > 1.5) { R(g, cx + hw * 0.35, yy, hw * 0.65 + 1, 1, shd); R(g, cx - hw * 0.55, yy, Math.max(1, hw * 0.25), 1, hi); }
    }
  }
  function cross3(g, cx, top, h, c) {
    R(g, cx, top, 1, h, c); R(g, cx - 1, top + 2, 3, 1, c); R(g, cx - 3, top + 4, 7, 1, c);
    R(g, cx - 2, top + h - 4, 1, 1, c); R(g, cx - 1, top + h - 4, 1, 1, c); R(g, cx + 1, top + h - 5, 1, 1, c); R(g, cx + 2, top + h - 5, 1, 1, c);
  }
  function crossL(g, cx, top, h, c, w) { w = w || 1; R(g, cx - (w >> 1), top, w, h, c); R(g, cx - Math.round(h * 0.3), top + Math.round(h * 0.28), Math.round(h * 0.6) + 1, w, c); }
  function cloud(g, x, y, w, h, cols, seed) {
    const r = PX.rng(seed * 31 + 7), n = Math.max(3, Math.round(w / (h * 0.55)));
    const P = [];
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), cx = x + w * (0.08 + 0.84 * k) + (r() - 0.5) * 6;
      const rr = h * (0.3 + 0.32 * Math.sin(Math.PI * k)) * (0.8 + r() * 0.4);
      P.push([cx, y + h - rr * 0.95, rr]);
    }
    for (const [cx, cy, rr] of P) disc(g, cx, cy + Math.max(1, rr * 0.2), rr, cols[0]);
    for (const [cx, cy, rr] of P) disc(g, cx, cy, rr * 0.9, cols[1]);
    for (const [cx, cy, rr] of P) disc(g, cx - rr * 0.12, cy - rr * 0.32, rr * 0.55, cols[2]);
  }
  function pine(g, x, by, h, c, snow, c2) {
    R(g, x - 1, by - h * 0.2, 2, h * 0.2, '#2a1a14');
    const tiers = 4;
    for (let i = 0; i < tiers; i++) {
      const ty = by - h * 0.15 - (i * h * 0.8) / tiers, tw = (h * 0.42) * (1 - i / (tiers + 0.6)), th = h * 0.32;
      poly(g, [x - tw, ty, x + tw, ty, x, ty - th], c);
      if (c2) poly(g, [x, ty, x + tw, ty, x, ty - th], c2);
      if (snow) { R(g, x - tw * 0.7, ty - th * 0.22, tw * 0.9, 1, snow); R(g, x - 1, ty - th + 1, 2, 2, snow); }
    }
  }
  function cypress(g, x, by, h, c, c2) { for (let y = 0; y < h; y++) { const s = y / h, w = Math.max(1, (h * 0.13) * Math.sin(Math.PI * Math.min(1, s * 1.1 + 0.05)) * (1 - s * 0.4)); R(g, x - w, by - y, w * 2, 1, c); if (c2) R(g, x, by - y, w, 1, c2); } }
  function umbrella(g, x, by, h, c, c2) { line(g, x, by, x + 2, by - h * 0.7, '#3a2a22', 2); cloud(g, x - h * 0.55, by - h, h * 1.2, h * 0.38, [c2 || c, c, sh(c, 0.18)], x | 0); }
  function arch(g, x, y, w, h, c) { const r = w / 2; R(g, x, y + r, w, h - r, c); halfDisc(g, x + r - 0.5, y + r, r - 0.5, c); }
  function windows(g, x, y, cols, rows, dx, dy, ww, wh, c, lit, seed, p) {
    const r = PX.rng(seed || 3);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) R(g, x + i * dx, y + j * dy, ww, wh, r() < (p === undefined ? 0.6 : p) ? lit : c);
  }
  function speckle(g, x, y, w, h, cols, n, seed) { const r = PX.rng(seed || 9); for (let i = 0; i < n; i++) R(g, x + r() * w, y + r() * h, 1 + (r() < 0.3), 1, cols[(r() * cols.length) | 0]); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function fadeDown(g, x, y, w, h, col) {
    x = Math.round(x); y = Math.round(y);
    g.fillStyle = col || '#140a10';
    for (let j = 0; j < h; j++) { const d = (j / h) * 18; for (let i = 0; i < w; i++) if (BAYER[((x + i) & 3) + (((y + j) & 3) << 2)] < d) g.fillRect(x + i, y + j, 1, 1); }
    g.fillRect(x, y + h, w, 30);
    g.clearRect(x - 50, y + h + 30, w + 100, 600);
  }
  function clipX(g, x, w, fn) { g.save(); g.beginPath(); g.rect(x, -2000, w, 4000); g.clip(); fn(); g.restore(); }
  function ditherFill(g, x, y, w, h, c, d) {
    g.fillStyle = c; d *= 16;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (BAYER[((x + i) & 3) + (((y + j) & 3) << 2)] < d) g.fillRect(x + i, y + j, 1, 1);
  }
  // texto nítido (inscripciones)
  const tcv = PX.mk(256, 32), tg = tcv.getContext('2d', { willReadFrequently: true });
  function crispText(g, s, x, y, size, col, align) {
    tg.setTransform(1, 0, 0, 1, 0, 0); tg.clearRect(0, 0, 256, 32);
    tg.font = 'bold ' + size + 'px Georgia, serif'; tg.textBaseline = 'middle'; tg.textAlign = 'left';
    const w = Math.min(254, Math.ceil(tg.measureText(s).width) + 2);
    tg.fillStyle = col; tg.fillText(s, 1, 16);
    PX.crisp(tg, 256, 32, null);
    g.drawImage(tcv, 0, 0, w, 32, Math.round(x - (align === 'center' ? w / 2 : 0)), Math.round(y - 16), w, 32);
  }
  function flame(g, x, y, t, s, k) {
    s = s || 1; k = k || 0;
    const h = Math.round((4 + Math.sin(t * 0.31 + k * 2.1) * 1.2 + Math.sin(t * 0.73 + k) * 0.8) * s);
    glow(g, x, y - h / 2, 9 * s, '#ffb050', 0.14, 3);
    R(g, x - 1, y - h, 2, h, '#ff9a2a'); R(g, x - 1 + ((t >> 3) + k) % 2 * 0, y - h + 1, 2, Math.max(1, h - 2), '#ffd25a'); R(g, x, y - h - 1, 1, 1, '#ffb040');
  }
  const S = (PX.S = { R, disc, poly, line, halfDisc, glow, dome, onion, cross3, crossL, cloud, pine, cypress, arch, flame, crispText, ditherFill });

  // ---------- definición de escenarios ----------
  const ST = (H.STAGES = []);
  function def(o) {
    o.plats = [];
    const m = o.main;
    o.plats.push({ x1: m.x1, x2: m.x2, y: 0, depth: m.depth, soft: false, main: true });
    for (const p of o.soft || []) o.plats.push({ x1: p[0], x2: p[1], y: p[2], depth: 2, soft: true });
    // plataformas móviles: {x1, x2, y, path(t) → [dx, dy], draw(g, X1, X2, Y, t)}
    for (const mv of o.movers || []) o.plats.push({ x1: mv.x1, x2: mv.x2, y: mv.y, depth: 2, soft: true, mover: mv, bx1: mv.x1, bx2: mv.x2, by: mv.y });
    o.ledges = [
      { x: m.x1, y: 0, side: -1, plat: o.plats[0], occ: null },
      { x: m.x2, y: 0, side: 1, plat: o.plats[0], occ: null },
    ];
    o.respawn = o.respawn || { x: 0, y: -62 };
    o.blast = o.blast || { l: m.x1 - 160, r: m.x2 + 160, t: -185, b: 120 };
    o.camY = o.camY === undefined ? -28 : o.camY;
    o.camX = o.camX === undefined ? 70 : o.camX;
    o.layers = o.layers || [];
    ST.push(o);
    return o;
  }
  H.defStage = def;
  Object.assign(S, { fadeDown, clipX, windows, speckle, umbrella, halfDisc, u, rect: R });
  H.resetStage = function (st) {
    for (const L of st.ledges) L.occ = null;
    st._mt = 0;
    for (const P of st.plats) if (P.mover) { P.x1 = P.bx1; P.x2 = P.bx2; P.y = P.by; }
    if (st.reset) st.reset();
  };
  // cada cuadro de juego: mueve las plataformas (y lo que va encima) y corre los peligros del escenario
  H.tickStage = function (M) {
    const st = M.stage;
    const t = (st._mt = (st._mt || 0) + 1);
    for (const P of st.plats) {
      if (!P.mover) continue;
      const d = P.mover.path(t);
      const nx = P.bx1 + d[0], dx = nx - P.x1;
      P.oy = P.y;
      P.x1 = nx; P.x2 = P.bx2 + d[0]; P.y = P.by + d[1];
      for (const f of M.fighters) if (f.ground === P) { f.x += dx; f.y = P.y; }
      for (const it of M.items || []) if (it.ground === P) { it.x += dx; it.y = P.y; }
    }
    if (st.tick) st.tick(M, t);
  };
  // dibuja las plataformas móviles en su posición actual (px de mundo)
  H.drawMovers = function (g, st, t) {
    for (const P of st.plats) if (P.mover) P.mover.draw(g, u(P.x1), u(P.x2), u(P.y), t, P);
  };

  // pre-renderizado
  function build(st) {
    if (st._built) return;
    st._built = true;
    const sky = PX.mk(640, 360), sg = sky.getContext('2d');
    st.sky(sg);
    st._sky = sky;
    for (const L of st.layers) {
      L.mx = Math.ceil(st.camX * 1.8 * Z * L.p) + 6;
      L.my = Math.ceil(70 * Z * L.p) + 6;
      if (!L.draw) continue;
      const cv = PX.mk(640 + 2 * L.mx, 360 + 2 * L.my), c = cv.getContext('2d', { willReadFrequently: true });
      c.translate(L.mx, L.my);
      L.draw(c, { l: -L.mx, r: 640 + L.mx, t: -L.my, b: 360 + L.my });
      c.setTransform(1, 0, 0, 1, 0, 0);
      if (L.crisp !== false) PX.crisp(c, cv.width, cv.height, L.outline || null);
      L.cv = cv;
    }
    // escenario sólido (en px de mundo)
    let x1 = st.main.x1, x2 = st.main.x2, y1 = -20;
    for (const P of st.plats) { x1 = Math.min(x1, P.x1); x2 = Math.max(x2, P.x2); y1 = Math.min(y1, P.y); }
    const bx = Math.floor((x1 - 40) * Z), by = Math.floor((y1 - 90) * Z), bw = Math.ceil((x2 + 40) * Z) - bx, bh = Math.ceil(110 * Z) - by;
    const pc = PX.mk(bw, bh), pg = pc.getContext('2d', { willReadFrequently: true });
    pg.translate(-bx, -by);
    const px = st.plats.map((P) => ({ X1: u(P.x1), X2: u(P.x2), Y: u(P.y), W: u(P.x2) - u(P.x1), D: u(P.depth || 2), P }));
    st.plat(pg, px[0], px.slice(1).filter((q) => !q.P.mover));
    pg.setTransform(1, 0, 0, 1, 0, 0);
    PX.crisp(pg, bw, bh, st.outline || [22, 12, 22]);
    st._plat = pc; st._pb = { x: bx, y: by };
  }

  // offset de una capa con parallax p
  function off(st, cam, p, L) {
    const dx = -cam.x * Z * p, dy = -(cam.y - st.camY) * Z * p;
    return L ? [Math.round(H.clamp(dx, -L.mx, L.mx)), Math.round(H.clamp(dy, -L.my, L.my))] : [Math.round(dx), Math.round(dy)];
  }
  // V: {cam, t, zw, ox, oy}
  function renderBG(g, st, V) {
    build(st);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(st._sky, 0, 0);
    if (st.skyAnim) st.skyAnim(g, V.t, V);
    for (const L of st.layers) {
      const [dx, dy] = off(st, V.cam, L.p, L);
      if (L.cv) g.drawImage(L.cv, dx - L.mx, dy - L.my);
      if (L.anim) { g.setTransform(1, 0, 0, 1, dx, dy); L.anim(g, V.t, V); g.setTransform(1, 0, 0, 1, 0, 0); }
    }
  }
  function renderPlat(g, st, V) {
    build(st);
    const k = V.zw / Z;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    g.drawImage(st._plat, Math.round(V.ox + st._pb.x * k), Math.round(V.oy + st._pb.y * k), Math.round(st._plat.width * k), Math.round(st._plat.height * k));
    if (st.wanim || st.movers) { g.setTransform(k, 0, 0, k, V.ox, V.oy); if (st.wanim) st.wanim(g, V.t, V); if (st.movers) H.drawMovers(g, st, V.t); g.setTransform(1, 0, 0, 1, 0, 0); }
  }
  function renderFront(g, st, V) {
    const k = V.zw / Z;
    if (st.wfront) { g.setTransform(k, 0, 0, k, V.ox, V.oy); st.wfront(g, V.t, V); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (st.front) st.front(g, V.t, V);
  }
  function restView(st, t) {
    const cam = { x: 0, y: st.camY, z: Z * 2 };
    return { cam, t, zw: Z, ox: 320, oy: Math.round(180 - st.camY * Z) };
  }
  const previews = {};
  function preview(st) {
    if (previews[st.id]) return previews[st.id];
    const cv = PX.mk(640, 360), g = cv.getContext('2d');
    if (st.reset) st.reset(); // sin peligros a medias de un combate anterior
    const V = restView(st, 400);
    renderBG(g, st, V); renderPlat(g, st, V); renderFront(g, st, V);
    previews[st.id] = cv;
    return cv;
  }
  H.StageR = { renderBG, renderPlat, renderFront, preview, build, restView };

  // =====================================================================
  // 1) EL JUICIO FINAL — losa de mármol sobre el abismo; la luz de Cristo arriba
  // =====================================================================
  function angel(g, x, y, d) {
    poly(g, [x - d * 1, y + 2, x - d * 10, y - 8, x - d * 7, y + 4], '#e8d8b8');
    poly(g, [x - d * 1, y + 3, x - d * 9, y - 3, x - d * 4, y + 6], '#fff8ea');
    poly(g, [x - 3, y + 2, x + 3, y + 2, x + 4, y + 14, x - 4, y + 14], '#f6eedc');
    R(g, x + (d > 0 ? 1 : -4), y + 3, 3, 11, '#d8c8a8');
    disc(g, x, y - 1, 2.2, '#f0c8a0');
    R(g, x - 2, y - 5, 5, 1, '#ffd86a');
    line(g, x + d * 2, y, x + d * 9, y - 5, '#f0c040');
    R(g, x + d * 9 - 1, y - 7, 3, 4, '#ffd860');
  }
  const ANG = [];
  for (let i = 0; i < 7; i++) { const a = Math.PI * (0.12 + (0.76 * i) / 6); ANG.push([320 + Math.cos(a) * 300, 34 + Math.sin(a) * 104, Math.cos(a) > 0 ? -1 : 1]); }
  def({
    id: 'juicio', name: ['El Juicio Final', 'The Last Judgment'], music: 'juicio',
    main: { x1: -76, x2: 76, depth: 24 },
    soft: [[-58, -26, -26], [26, 58, -26], [-16, 16, -50]],
    spawns: [-46, 46, -16, 16],
    outline: [30, 8, 24],
    sky(g) {
      PX.bands(g, 0, 0, 640, 360, ['#fff4d0', '#fbdf9c', '#f0b878', '#d08a60', '#9a4c52', '#5e2440', '#34102c', '#2a0a1e', '#4a1016', '#7a1c12']);
      glow(g, 320, 4, 190, '#fff6dc', 0.22, 6);
      disc(g, 320, 4, 44, '#fff6d8'); disc(g, 320, 4, 30, '#ffffff');
      R(g, 314, -8, 12, 60, '#fff2c0'); R(g, 298, 8, 44, 11, '#fff2c0');
      R(g, 317, -8, 6, 58, '#ffffff'); R(g, 301, 11, 38, 5, '#ffffff');
      const r = PX.rng(4);
      for (let i = 0; i < 40; i++) R(g, r() * 640, 150 + r() * 70, 1, 1, '#c87a6a');
    },
    skyAnim(g, t) {
      g.globalAlpha = 0.09; g.fillStyle = '#fff2c0';
      for (let i = 0; i < 14; i++) {
        const a = t * 0.0015 + (i * TAU) / 14;
        g.beginPath(); g.moveTo(320, 4); g.lineTo(320 + Math.cos(a) * 800, 4 + Math.sin(a) * 800); g.lineTo(320 + Math.cos(a + 0.1) * 800, 4 + Math.sin(a + 0.1) * 800); g.fill();
      }
      g.globalAlpha = 1;
    },
    layers: [
      { p: 0.05, draw(g) { for (let i = 0; i < 24; i++) { const a = Math.PI * (0.0 + i / 23); cloud(g, 320 + Math.cos(a) * 340 - 46, 30 + Math.sin(a) * 118 - 12, 92 + (i % 3) * 16, 30 + (i % 2) * 8, ['#6a2e48', '#b4706a', '#f6cc94'], i); } } },
      {
        p: 0.07, draw(g) { for (const [x, y, d] of ANG) angel(g, x, y - 18, d); },
        anim(g, t) {
          ANG.forEach(([x, y, d], i) => {
            const ph = (t + i * 70) % 300;
            if (ph < 60) { const r = 4 + ph * 0.6; g.globalAlpha = 1 - ph / 60; g.strokeStyle = '#fff4c0'; g.lineWidth = 1; g.beginPath(); g.arc(Math.round(x + d * 10), Math.round(y - 24), r, d > 0 ? -1.2 : Math.PI - 0.6, d > 0 ? 0.6 : Math.PI + 1.2); g.stroke(); g.globalAlpha = 1; }
          });
        },
      },
      {
        p: 0.12, draw(g, B) {
          const r = PX.rng(21);
          PX.ridge(g, B.l, B.r, 360, (x) => { const e = Math.min(1, Math.abs(x - 320) / 320); return 30 + e * e * 120 + (r() * 30) * (0.4 + e) + Math.abs(Math.sin(x * 0.09)) * 22; }, '#1e0810');
          for (let i = 0; i < 70; i++) { let x = B.l + r() * (B.r - B.l), y = 270 + r() * 80; for (let k = 0; k < 8; k++) { R(g, x, y, 1, 2, k % 3 ? '#c8401a' : '#ff9a3a'); x += (r() - 0.5) * 3; y += 2; } }
        },
        anim(g, t) {
          for (let k = 0; k < 30; k++) {
            const x = (k * 97) % 780 - 70, h = 26 + 10 * Math.sin(t * 0.13 + k * 1.7) + 6 * Math.sin(t * 0.37 + k), b = 352 - (k % 3) * 8, bw = 9 + (k % 3) * 2;
            for (const [kw, kh, col] of [[1, 1, '#b8281a'], [0.68, 0.8, '#ff6a20'], [0.38, 0.55, '#ffc850']]) {
              const hh = h * kh;
              for (let j = 0; j < hh; j += 2) { const q = j / hh, w = bw * kw * Math.pow(1 - q, 0.75), o = Math.sin(t * 0.3 + j * 0.25 + k) * 2 * q; R(g, x - w + o, b - j - 2, w * 2 + 1, 2, col); }
            }
          }
        },
      },
      {
        p: 0.22, draw(g) {
          for (const [cx, cy, w] of [[70, 196, 110], [570, 186, 120]]) {
            poly(g, [cx - w / 2, cy, cx + w / 2, cy, cx + w * 0.3, cy + 18, cx + 6, cy + 42, cx - w * 0.25, cy + 22], '#7a2420');
            poly(g, [cx - w / 2, cy, cx + w / 2, cy, cx + w * 0.3, cy + 14, cx + 6, cy + 36, cx - w * 0.25, cy + 18], '#3a1a2e');
            R(g, cx - w / 2, cy - 2, w, 3, '#5a3a48');
            for (let i = 0; i < 4; i++) {
              const tx = cx - w / 2 + 12 + i * (w / 4.2);
              if (i % 2) { R(g, tx, cy - 3, 14, 3, '#1a0a12'); R(g, tx + 14, cy - 12, 4, 10, '#8a8490'); }
              else { R(g, tx, cy - 14, 8, 14, '#9a94a0'); halfDisc(g, tx + 3.5, cy - 13, 4, '#9a94a0'); R(g, tx + 6, cy - 16, 2, 16, '#5a5462'); crossL(g, tx + 4, cy - 12, 7, '#5a5462'); }
            }
          }
        },
        anim(g, t) {
          for (let i = 0; i < 16; i++) {
            const bx = i % 2 ? 570 + ((i * 23) % 80) - 40 : 70 + ((i * 29) % 70) - 35, ph = (t * 0.45 + i * 41) % 210;
            const y = 186 - ph, x = bx + Math.sin(ph * 0.05 + i) * 5;
            g.globalAlpha = Math.max(0, 1 - ph / 210);
            R(g, x - 1, y - 1, 3, 3, '#fff0c0'); R(g, x, y, 1, 1, '#ffffff'); R(g, x, y + 2, 1, 2, '#ffe0a0');
          }
          g.globalAlpha = 1;
        },
      },
      {
        p: 0.45, anim(g, t) {
          for (let i = 0; i < 30; i++) { const y = 380 - ((t * (0.5 + (i % 4) * 0.2) + i * 47) % 420), x = (i * 131 + Math.sin(t * 0.02 + i) * 14) % 720 - 40; R(g, x, y, 1 + (i % 3 === 0), 1 + (i % 3 === 0), i % 2 ? '#ff9a3a' : '#ffd070'); }
        },
      },
    ],
    plat(g, M, soft) {
      const { X1, X2, W } = M;
      const pts = [X1 - 4, 14];
      const r = PX.rng(5);
      for (let i = 0; i <= 12; i++) { const x = X1 + (W * i) / 12, e = 1 - Math.abs(x) / X2; pts.push(x, 18 + Math.pow(Math.max(0, e), 0.7) * 120 + (r() - 0.5) * 18); }
      pts.push(X2 + 4, 14);
      poly(g, pts, '#8a2a22');
      poly(g, pts.map((v, i) => (i % 2 ? v - 7 : v)), '#3e2034');
      poly(g, pts.map((v, i) => (i % 2 ? Math.max(14, v - 26) : v * 0.97)), '#4e2a40');
      for (let i = 0; i < 26; i++) { const x = X1 + 16 + r() * (W - 32), y = 26 + r() * 50 * (1 - Math.abs(x) / X2); R(g, x, y, 4 + r() * 10, 1, '#2a1022'); }
      for (let i = 0; i < 6; i++) { let x = X1 + 40 + r() * (W - 80), y = 30; for (let k = 0; k < 14; k++) { R(g, x, y, 1, 3, '#ff7a2a'); x += (r() - 0.5) * 4; y += 3; } }
      R(g, X1 - 2, 0, W + 4, 18, '#d8ccb8');
      for (let x = X1 + 10; x < X2; x += 26) R(g, x, 5, 1, 9, '#b8ab96');
      for (let i = 0; i < 14; i++) { const x = X1 + r() * W; line(g, x, 5, x + 6, 13, '#c4b8a4'); }
      R(g, X1 - 2, 0, W + 4, 2, '#fffaf0'); R(g, X1 - 2, 2, W + 4, 2, '#ece2d0');
      R(g, X1 - 2, 14, W + 4, 5, '#d8a23a'); R(g, X1 - 2, 14, W + 4, 1, '#ffe08a'); R(g, X1 - 2, 18, W + 4, 1, '#8a5a1a');
      R(g, -1, 4, 3, 10, '#e8b84a'); R(g, -5, 7, 11, 3, '#e8b84a'); R(g, 0, 4, 1, 10, '#fff0a0');
      for (const S of soft) {
        const { X1: a, X2: b, Y } = S;
        for (let x = a + 4; x <= b - 4; x += 7) disc(g, x, Y + 6, 6, '#c8a0a0');
        for (let x = a + 4; x <= b - 4; x += 7) disc(g, x, Y + 4, 5, '#f4e2d0');
        for (let x = a + 6; x <= b - 6; x += 9) disc(g, x - 1, Y + 2, 3, '#fffaf0');
        R(g, a, Y, b - a, 2, '#fffaf0'); R(g, a + 2, Y + 2, b - a - 4, 1, '#f0c870');
      }
    },
    wanim(g, t) {
      for (let i = 0; i < 6; i++) { const ph = (t * 0.6 + i * 50) % 120, x = -150 + ((i * 61) % 300); g.globalAlpha = 1 - ph / 120; R(g, x, -ph * 0.6 - 4, 1, 1, '#fff6c0'); }
      g.globalAlpha = 1;
    },
  });

  // =====================================================================
  // 2) CONSTANTINOPLA — muralla teodosiana al atardecer, Santa Sofía al fondo
  // =====================================================================
  function banner(g, x, y, t, k, c, w, h) {
    w = w || 10; h = h || 7;
    R(g, x, y - 2, 1, h + 10, '#3a2a22');
    for (let i = 0; i < w; i++) { const o = Math.round(Math.sin(t * 0.12 + i * 0.6 + k) * (i / w) * 2); R(g, x + 1 + i, y + o, 1, h, c); }
    R(g, x + 1 + w / 2 - 1, y + 1 + Math.round(Math.sin(t * 0.12 + 3 + k)), 2, h - 2, '#f0c860'); R(g, x + 1 + w / 2 - 3, y + 3 + Math.round(Math.sin(t * 0.12 + 3 + k)), 6, 1, '#f0c860');
  }
  def({
    id: 'constantinopla', name: ['Constantinopla', 'Constantinople'], music: 'constantinopla',
    main: { x1: -80, x2: 80, depth: 28 },
    soft: [[-62, -30, -24], [30, 62, -24]],
    spawns: [-48, 48, -16, 16],
    outline: [34, 16, 26],
    sky(g) {
      PX.bands(g, 0, 0, 640, 214, ['#1c1d48', '#2e2a62', '#4a3474', '#7a3e78', '#b04e6e', '#de6a5e', '#f48e58', '#fab868', '#fcd88a']);
      R(g, 0, 214, 640, 146, '#2a2048');
      const r = PX.rng(8);
      for (let i = 0; i < 50; i++) R(g, r() * 640, r() * 70, 1, 1, r() < 0.3 ? '#ffffff' : '#9a8ac8');
      glow(g, 470, 200, 70, '#ffd890', 0.22, 4);
      disc(g, 470, 200, 24, '#ffe8a0'); disc(g, 470, 200, 20, '#fff6d0');
      for (const [x, y, w] of [[60, 120, 150], [380, 140, 200], [200, 160, 120], [520, 110, 110]]) { R(g, x, y, w, 3, '#e88a78'); R(g, x + 8, y + 3, w - 16, 2, '#f8b888'); R(g, x + 20, y - 2, w * 0.5, 2, '#c86a78'); }
    },
    layers: [
      {
        p: 0.04, draw(g, B) {
          PX.ridge(g, B.l, B.r, 216, (x) => 8 + Math.sin(x * 0.02) * 5 + Math.sin(x * 0.057) * 3, '#6a4a7a');
          R(g, 548, 196, 8, 18, '#4a3058'); R(g, 546, 192, 12, 4, '#5a3a68'); R(g, 551, 186, 2, 6, '#4a3058'); R(g, 540, 212, 24, 3, '#4a3058');
        },
      },
      {
        p: 0.08, crisp: false, draw(g, B) { PX.bands(g, B.l, 214, B.r - B.l, 160, ['#7a4a78', '#5e3a6e', '#46305e', '#34264e', '#261c40']); },
        anim(g, t) {
          const r = PX.rng(1 + ((t >> 3) % 6));
          for (let i = 0; i < 40; i++) { const y = 216 + r() * 40, x = 470 + (r() - 0.5) * (12 + (y - 214) * 1.4); R(g, x, y, 2 + r() * 6, 1, r() < 0.5 ? '#ffe0a0' : '#f8a870'); }
          for (let i = 0; i < 26; i++) R(g, (i * 53 + t * 0.2) % 700 - 30, 222 + (i * 7) % 40, 4, 1, '#8a5a88');
          for (let k = 0; k < 2; k++) {
            const x = ((t * (0.12 + k * 0.05) + k * 400) % 820) - 90, y = 226 + k * 10;
            R(g, x, y, 26, 3, '#2a1820'); R(g, x + 2, y + 3, 22, 1, '#1a1018'); R(g, x - 2, y - 1, 3, 2, '#2a1820'); R(g, x + 25, y - 2, 3, 3, '#2a1820');
            R(g, x + 12, y - 22, 1, 22, '#2a1820'); poly(g, [x + 13, y - 22, x + 13, y - 4, x + 26, y - 6], '#e8c8a8'); poly(g, [x + 13, y - 22, x + 13, y - 4, x + 18, y - 8], '#c89a88');
            for (let o = 0; o < 6; o++) R(g, x + 3 + o * 4, y + 3 + ((t >> 3) + o) % 2, 1, 3, '#2a1820');
          }
        },
      },
      {
        p: 0.14, draw(g) {
          const base = 238, r = PX.rng(12);
          for (let x = -40; x < 700; x += 9 + r() * 8) { const h = 8 + r() * 14, w = 10 + r() * 8; R(g, x, base - h, w, h, r() < 0.5 ? '#9a5a5a' : '#8a4e58'); R(g, x - 1, base - h - 2, w + 2, 2, '#6a2e3a'); if (r() < 0.6) R(g, x + 3, base - h + 4, 2, 2, '#ffcf70'); }
          for (const x of [90, 150, 360, 520, 600]) cypress(g, x, base, 22 + (x % 7), '#2e2238');
          // Santa Sofía
          R(g, 168, 192, 136, 46, '#c47a62'); R(g, 168, 192, 40, 46, '#9a5a5a');
          for (const bx of [170, 288]) { R(g, bx, 184, 16, 54, '#b46a5a'); R(g, bx, 184, 6, 54, '#8a4a52'); R(g, bx - 1, 182, 18, 3, '#d88a6a'); }
          dome(g, 206, 192, 20, '#7a86a2', '#c8d0de', '#56607e', true); dome(g, 268, 192, 20, '#7a86a2', '#c8d0de', '#56607e', true);
          R(g, 210, 168, 62, 24, '#cc8268'); R(g, 210, 168, 18, 24, '#9a5a5a');
          for (let i = 0; i < 14; i++) R(g, 213 + i * 4, 174, 2, 6, i % 3 ? '#ffd27a' : '#4a2a30');
          dome(g, 241, 168, 34, '#7a86a2', '#d8deea', '#56607e', true);
          R(g, 241, 130, 1, 4, '#f0c860'); R(g, 239, 131, 5, 1, '#f0c860');
          windows(g, 176, 200, 14, 3, 9, 11, 3, 5, '#5a2a34', '#ffd27a', 7, 0.55);
          // Santa Irene, Santos Apóstoles, columna de Constantino
          R(g, 330, 206, 40, 32, '#b46a5a'); dome(g, 350, 206, 13, '#7a86a2', '#c8d0de', '#56607e', true); windows(g, 334, 214, 5, 2, 7, 9, 2, 4, '#5a2a34', '#ffd27a', 4, 0.5);
          R(g, 420, 200, 62, 38, '#b8705e'); for (const [x, y, rr] of [[451, 200, 12], [431, 204, 8], [471, 204, 8]]) dome(g, x, y, rr, '#7a86a2', '#c8d0de', '#56607e', true);
          windows(g, 424, 210, 8, 2, 7, 10, 2, 4, '#5a2a34', '#ffd27a', 9, 0.5);
          R(g, 392, 150, 6, 88, '#b88a80'); R(g, 392, 150, 2, 88, '#8a5a60'); R(g, 389, 147, 12, 4, '#d8a890'); R(g, 393, 138, 4, 9, '#e0b060'); R(g, 389, 140, 2, 2, '#e0b060');
          R(g, 110, 150, 4, 88, '#c89a88'); R(g, 109, 140, 6, 10, '#c89a88'); R(g, 111, 132, 2, 8, '#c89a88');
        },
      },
      {
        p: 0.3, draw(g, B) {
          const top = 254;
          R(g, B.l, top, B.r - B.l, 140, '#a88c80');
          for (let y = top + 6; y < 360; y += 10) R(g, B.l, y, B.r - B.l, 3, '#7a3c34');
          for (let x = B.l; x < B.r; x += 9) R(g, x, top - 5, 6, 5, '#a88c80');
          for (let tx = B.l + 30; tx < B.r; tx += 118) {
            R(g, tx, 214, 30, 150, '#b8988a'); R(g, tx + 22, 214, 8, 150, '#d0b0a0'); R(g, tx, 214, 5, 150, '#8a6c64');
            for (let y = 220; y < 360; y += 10) R(g, tx, y, 30, 3, '#8a4438');
            for (let x = tx; x < tx + 30; x += 8) R(g, x, 208, 5, 6, '#b8988a');
            R(g, tx + 13, 228, 4, 9, '#2a1418'); R(g, tx + 13, 246, 4, 9, '#2a1418');
          }
        },
        anim(g, t, V) {
          let k = 0;
          for (let tx = -(Math.ceil(70 * 1.8 * Z * 0.3) + 6) + 30; tx < 700; tx += 118) { banner(g, tx + 14, 192, t, k++, '#5a2a7a', 12, 8); flame(g, tx + 4, 210, t, 0.8, k); }
          for (let i = 0; i < 5; i++) { const x = (t * (0.6 + i * 0.13) + i * 160) % 760 - 60, y = 90 + i * 17 + Math.sin(t * 0.05 + i) * 6, w = (t >> 3) % 2; R(g, x, y, 2, 1, '#2a1a2a'); R(g, x + 2, y + 1 - w, 1, 1, '#2a1a2a'); R(g, x - 1, y - 1 + w, 1, 1, '#2a1a2a'); R(g, x + 3, y - w, 1, 1, '#2a1a2a'); }
        },
      },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      R(g, X1, -14, W, 14, '#9a7c70');
      for (let x = X1 + 2; x < X2 - 8; x += 15) { R(g, x, -22, 9, 10, '#a88a7c'); R(g, x, -22, 9, 2, '#d8c0a8'); R(g, x, -20, 2, 8, '#8a6c60'); }
      R(g, X1, -14, W, 2, '#c8ac9a');
      R(g, X1, 0, W, D + 70, '#b89a88');
      for (let y = 10; y < D + 70; y += 13) { R(g, X1, y, W, 3, '#8a4438'); R(g, X1, y, W, 1, '#a85848'); }
      const r = PX.rng(3);
      clipX(g, X1, W, () => { for (let y = 13; y < D + 70; y += 13) for (let x = X1 + ((y / 13) % 2) * 9; x < X2; x += 18) R(g, x, y + 3, 1, 10, '#9a7c6c'); });
      speckle(g, X1, 4, W, D + 60, ['#c8aa96', '#a88a78'], 200, 7);
      for (const tx of [X1, X2 - 30]) { R(g, tx, 0, 30, D + 70, '#c4a492'); R(g, tx + (tx < 0 ? 0 : 24), 0, 6, D + 70, tx < 0 ? '#9a7a6c' : '#dcbcaa'); R(g, tx + 13, 14, 4, 12, '#2a1418'); R(g, tx + 13, 44, 4, 12, '#2a1418'); }
      R(g, X1, 0, W, 3, '#f0d8c0'); R(g, X1, 3, W, 2, '#c8ac96');
      fadeDown(g, X1, D + 30, W, 40, '#3a2028');
      for (const S of soft) {
        const { X1: a, X2: b, Y } = S;
        R(g, a + 4, Y + 4, 3, -Y - 4, '#5a3418'); R(g, b - 7, Y + 4, 3, -Y - 4, '#5a3418');
        line(g, a + 6, Y + 6, (a + b) / 2, Y + 18, '#5a3418', 2); line(g, b - 6, Y + 6, (a + b) / 2, Y + 18, '#5a3418', 2);
        R(g, a, Y, b - a, 5, '#9a6234'); R(g, a, Y, b - a, 1, '#d8a060'); R(g, a, Y + 4, b - a, 1, '#5a3418');
        for (let x = a + 7; x < b; x += 8) R(g, x, Y + 1, 1, 3, '#7a4a28');
        const m = Math.round((a + b) / 2);
        R(g, m - 7, Y + 5, 14, 16, '#5a2a7a'); R(g, m - 7, Y + 5, 3, 16, '#4a1e66'); R(g, m - 1, Y + 7, 2, 11, '#f0c860'); R(g, m - 4, Y + 10, 8, 2, '#f0c860');
        for (let x = m - 7; x < m + 7; x += 2) R(g, x, Y + 21, 1, 2, '#f0c860');
      }
    },
    wanim(g, t, V) { const M = V.st || this; for (const x of [u(-80) + 15, u(80) - 15]) flame(g, x, -26, t, 1.1, x); },
  });

  // =====================================================================
  // 3) ROMA — el puente Milvio; en el cielo, la señal de la Cruz
  // =====================================================================
  function chiRho(g, cx, cy, s, c, core) {
    for (const [col, w] of [[c, 5], [core, 2]]) {
      line(g, cx - s * 0.55, cy - s * 0.4, cx + s * 0.55, cy + s * 0.55, col, w);
      line(g, cx + s * 0.55, cy - s * 0.4, cx - s * 0.55, cy + s * 0.55, col, w);
      line(g, cx, cy - s, cx, cy + s * 0.85, col, w);
    }
    g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.arc(cx + s * 0.22, cy - s * 0.68, s * 0.28, -Math.PI / 2 - 0.2, Math.PI / 2 + 0.2); g.stroke();
    g.strokeStyle = core; g.lineWidth = 2; g.beginPath(); g.arc(cx + s * 0.22, cy - s * 0.68, s * 0.28, -Math.PI / 2 - 0.2, Math.PI / 2 + 0.2); g.stroke();
  }
  def({
    id: 'roma', name: ['Roma · Puente Milvio', 'Rome · Milvian Bridge'], music: 'roma',
    main: { x1: -84, x2: 84, depth: 26 },
    soft: [[-68, -42, -22], [42, 68, -22], [-17, 17, -44]],
    spawns: [-52, 52, -18, 18],
    outline: [30, 22, 20],
    sky(g) {
      PX.bands(g, 0, 0, 640, 240, ['#2a5aa8', '#3a6cb8', '#4e80c4', '#6a98d0', '#88b0da', '#a8c6e2', '#c8dae6', '#e4e4dc']);
      R(g, 0, 240, 640, 120, '#c8d0c8');
      glow(g, 320, 66, 90, '#fff8d8', 0.25, 5);
      disc(g, 320, 66, 24, '#fffbe8');
      chiRho(g, 320, 64, 34, '#f8c850', '#fffbe8');
    },
    skyAnim(g, t) {
      g.globalAlpha = 0.08 + 0.04 * Math.sin(t * 0.03); g.fillStyle = '#fff4c0';
      for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12 + t * 0.001; g.beginPath(); g.moveTo(320, 66); g.lineTo(320 + Math.cos(a) * 300, 66 + Math.sin(a) * 300); g.lineTo(320 + Math.cos(a + 0.08) * 300, 66 + Math.sin(a + 0.08) * 300); g.fill(); }
      g.globalAlpha = 1;
    },
    layers: [
      {
        p: 0.03, anim(g, t) {
          for (let i = 0; i < 6; i++) {
            const x = ((i * 190 + t * (0.05 + i * 0.01)) % 900) - 160, y = 20 + (i * 37) % 120;
            g.drawImage(romaCloud(i), Math.round(x), y);
          }
        },
      },
      {
        p: 0.08, draw(g, B) {
          PX.ridge(g, B.l, B.r, 222, (x) => 16 + Math.sin(x * 0.012) * 10 + Math.sin(x * 0.041) * 4, '#8aa0bc');
          const base = 230, r = PX.rng(14);
          for (let x = B.l; x < B.r; x += 6 + r() * 10) { const h = 6 + r() * 14; R(g, x, base - h, 8 + r() * 6, h + 20, r() < 0.5 ? '#c4b49c' : '#b8a68e'); R(g, x - 1, base - h - 1, 10, 2, '#b06a50'); }
          // Coliseo
          R(g, 120, 186, 86, 46, '#d0b088'); R(g, 120, 186, 86, 2, '#e8d0a8');
          for (let j = 0; j < 3; j++) for (let i = 0; i < 10; i++) arch(g, 124 + i * 8.4, 192 + j * 13, 5, 9, j === 0 ? '#8a7258' : '#9a8266');
          R(g, 200, 178, 10, 54, '#c4a47c');
          // Panteón
          R(g, 260, 210, 40, 22, '#c8b494'); dome(g, 280, 210, 18, '#b8a688', '#e0d0b0', '#8a7a64', false);
          poly(g, [252, 214, 276, 202, 300, 214], '#d8c8a8'); for (let i = 0; i < 6; i++) R(g, 255 + i * 8, 214, 2, 16, '#e4d8c0');
          // acueducto
          R(g, 380, 196, B.r - 380, 6, '#c0a07c');
          for (let x = 380; x < B.r; x += 18) { R(g, x, 202, 5, 30, '#b8966e'); }
          for (let x = 390, i = 0; i < 12; i++, x += 46) umbrella(g, x - 260 + (i % 3) * 13, 232, 26, '#4a6a44', '#34502e');
          for (const x of [70, 230, 330, 360, 440, 600]) cypress(g, x, 232, 30, '#2e4a34', '#244028');
        },
      },
      {
        p: 0.16, draw(g, B) {
          R(g, B.l, 236, B.r - B.l, 40, '#6a8a4a'); R(g, B.l, 236, B.r - B.l, 3, '#8aa860');
          const r = PX.rng(31);
          for (let i = 0; i < 9; i++) {
            const x = 40 + i * 70 + r() * 20, y = 250 + r() * 10;
            poly(g, [x, y, x + 9, y - 10, x + 18, y], i % 3 ? '#e8e0cc' : '#b84a3a'); poly(g, [x + 9, y - 10, x + 18, y, x + 12, y], '#b8ac96');
          }
          for (let i = 0; i < 70; i++) { const x = 20 + r() * 600, y = 254 + r() * 14; R(g, x, y, 1, 3, '#7a2a24'); R(g, x, y - 1, 1, 1, '#d8a888'); }
          for (let i = 0; i < 40; i++) R(g, B.l + r() * (B.r - B.l), 268 + r() * 8, 1, 3 + r() * 3, '#4a6a34');
        },
        anim(g, t) {
          for (let i = 0; i < 4; i++) {
            const x = 70 + i * 160, y = 226;
            R(g, x, y, 1, 30, '#4a3424'); R(g, x - 5, y + 2, 11, 1, '#4a3424');
            for (let k = 0; k < 9; k++) { const o = Math.round(Math.sin(t * 0.1 + k * 0.5 + i) * (k / 9) * 1.5); R(g, x - 4 + k, y + 3 + o, 1, 11, '#6a2a7a'); }
            R(g, x - 1, y + 5 + Math.round(Math.sin(t * 0.1 + 2 + i)), 3, 6, '#f0c860');
            if ((t + i * 37) % 90 < 3) R(g, x, y - 1, 1, 1, '#ffffff');
          }
        },
      },
      {
        p: 0.3, crisp: false, draw(g, B) { PX.bands(g, B.l, 268, B.r - B.l, 140, ['#5a8a9a', '#4a7a8a', '#3a687c', '#2e5a6e', '#244c60']); },
        anim(g, t) {
          for (let i = 0; i < 50; i++) { const y = 272 + (i * 13) % 80, x = ((i * 89 + t * (0.3 + (i % 3) * 0.15)) % 760) - 60; R(g, x, y, 5 + (i % 4) * 2, 1, i % 3 ? '#8ab8c4' : '#c8e0e4'); }
        },
      },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      R(g, X1, -12, W, 12, '#cbbb98'); R(g, X1, -14, W, 3, '#ece0c4'); for (let x = X1 + 10; x < X2; x += 22) R(g, x, -11, 1, 11, '#a89878');
      R(g, X1, 0, W, D + 80, '#c4b08c');
      clipX(g, X1, W, () => { for (let y = 18; y < D + 80; y += 9) for (let x = X1 + ((y / 9) % 2) * 8; x < X2; x += 16) { R(g, x, y, 16, 1, '#a8946e'); R(g, x, y, 1, 9, '#a8946e'); } });
      const cs = [-0.56, 0, 0.56];
      for (const k of cs) { const cx = Math.round(k * X2), r = 34; g.clearRect(cx - r, 40, r * 2, 200); for (let y = -r; y <= 0; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); g.clearRect(cx - w, 40 + y, w * 2, 1); } }
      g.strokeStyle = '#e4d4b4'; g.lineWidth = 4;
      for (const k of cs) { const cx = Math.round(k * X2); g.beginPath(); g.arc(cx, 40, 37, Math.PI, 0); g.stroke(); for (let a = 0; a <= 12; a++) { const an = Math.PI + (a / 12) * Math.PI; R(g, cx + Math.cos(an) * 37, 40 + Math.sin(an) * 37, 1, 1, '#a8946e'); } }
      R(g, X1, 0, W, 18, '#d8c8a8'); R(g, X1, 0, W, 3, '#f6eedc'); R(g, X1, 15, W, 3, '#b8a27e');
      for (let x = X1 + 12; x < X2; x += 24) R(g, x, 3, 1, 12, '#c0ae8c');
      fadeDown(g, X1, D + 34, W, 36, '#5a6a70');
      // arco de triunfo en el centro (su ático es la plataforma alta)
      const top = u(-44);
      R(g, -44, top, 88, -top, '#e4d6b8');
      g.clearRect(-18, top + 40, 36, -top - 40);
      for (let y = -18; y <= 0; y++) { const w = Math.round(Math.sqrt(324 - y * y)); g.clearRect(-w, top + 40 + y, w * 2, 1); }
      R(g, -44, top, 88, 22, '#ecdcc0'); R(g, -46, top, 92, 3, '#fff4e0'); R(g, -44, top + 21, 88, 2, '#b8a27e');
      for (const x of [-40, -27, 22, 35]) { R(g, x, top + 24, 4, -top - 24, '#f4ead4'); R(g, x + 3, top + 24, 1, -top - 24, '#c8b896'); }
      R(g, -44, top + 22, 2, -top - 22, '#c8b896');
      crispText(g, 'IN·HOC·SIGNO', 0, top + 8, 8, '#8a6a3a', 'center'); crispText(g, 'VINCES', 0, top + 16, 8, '#8a6a3a', 'center');
      for (const S of soft) {
        if (S.Y === top) continue;
        const { X1: a, X2: b, Y } = S, m = (a + b) / 2;
        for (const x of [a + 10, b - 14]) { R(g, x, Y + 5, 5, -Y - 5, '#e0d2b2'); R(g, x + 4, Y + 5, 1, -Y - 5, '#b8a27e'); R(g, x - 2, Y + 4, 9, 3, '#ece0c4'); }
        R(g, a, Y, b - a, 5, '#e4d6b8'); R(g, a, Y, b - a, 1, '#fffaf0'); R(g, a, Y + 4, b - a, 1, '#b8a27e');
        R(g, m - 1, Y - 14, 2, 14, '#7a5a3a'); R(g, m - 5, Y - 14, 10, 2, '#c89a3a'); R(g, m - 3, Y - 17, 6, 3, '#e0b050');
      }
    },
    wfront(g, t, V) {
      const y0 = u(26) + 30;
      R(g, -900, y0, 1800, 260, '#3a6a80');
      for (let i = 0; i < 60; i++) { const x = ((i * 67 + t * 0.6) % 1200) - 600, y = y0 + 3 + (i * 11) % 60; R(g, x, y, 6 + (i % 3) * 3, 1, i % 2 ? '#8ab8c8' : '#5a8aa0'); }
      R(g, -900, y0, 1800, 2, '#a8d0dc');
    },
  });
  const rcl = {};
  function romaCloud(i) {
    if (rcl[i]) return rcl[i];
    const c = PX.mk(120, 50), g = c.getContext('2d', { willReadFrequently: true });
    cloud(g, 4, 6, 100 + (i % 3) * 6, 34 - (i % 2) * 6, ['#b8c4d8', '#eef0f2', '#ffffff'], i + 3);
    PX.crisp(g, 120, 50, null);
    return (rcl[i] = c);
  }

  // =====================================================================
  // 4) MAR DE GALILEA — la barca de Pedro en la tormenta
  // =====================================================================
  function waveBand(g, t, base, amp, sp, k, col, crest, foam, x0, x1) {
    for (let x = x0; x < x1; x += 2) {
      const h = Math.round(base + Math.sin(x * k + t * sp) * amp + Math.sin(x * k * 2.3 - t * sp * 1.4) * amp * 0.45);
      R(g, x, h, 2, 400, col); R(g, x, h, 2, 1, crest);
      if (foam && Math.sin(x * k + t * sp) > 0.82) R(g, x, h - 1, 2, 2, foam);
    }
  }
  def({
    id: 'galilea', name: ['Mar de Galilea', 'Sea of Galilee'], music: 'galilea',
    main: { x1: -80, x2: 80, depth: 22 },
    soft: [[-76, -52, -15], [52, 76, -15], [-15, 15, -42]],
    spawns: [-40, 40, -14, 14],
    outline: [8, 10, 18],
    sky(g) {
      PX.bands(g, 0, 0, 640, 210, ['#06080f', '#0a1020', '#0e1a2e', '#14243a', '#1a2e44', '#22384e', '#2c4458']);
      R(g, 0, 210, 640, 150, '#10202c');
      g.globalAlpha = 0.16; g.fillStyle = '#e8d8a8';
      g.beginPath(); g.moveTo(560, 0); g.lineTo(600, 0); g.lineTo(520, 210); g.lineTo(440, 210); g.fill();
      g.globalAlpha = 1;
    },
    skyAnim(g, t) {
      const cyc = 430, ph = t % cyc, n = Math.floor(t / cyc);
      if (ph < 14) {
        g.globalAlpha = ((14 - ph) / 14) * 0.35; R(g, 0, 0, 640, 360, '#c8d8ff'); g.globalAlpha = 1;
        if (ph < 8) {
          const r = PX.rng(n * 7 + 3);
          let x = 60 + r() * 520, y = 0;
          while (y < 205) { const nx = x + (r() - 0.5) * 26, ny = y + 8 + r() * 12; line(g, x, y, nx, ny, '#a8c8ff', 3); line(g, x, y, nx, ny, '#ffffff', 1); x = nx; y = ny; }
        }
      }
    },
    layers: [
      {
        p: 0.03, draw(g, B) {
          for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) cloud(g, B.l + i * 110 - row * 40 + (row % 2) * 50, -10 + row * 34, 150, 44, ['#080c16', row < 2 ? '#141c2c' : '#1a2436', '#2a3850'], row * 10 + i);
        },
      },
      { p: 0.06, draw(g, B) { PX.ridge(g, B.l, B.r, 214, (x) => 7 + Math.sin(x * 0.03) * 4 + Math.sin(x * 0.011) * 4, '#0c141e'); }, anim(g, t) { for (let i = 0; i < 9; i++) { if (((t >> 4) + i * 3) % 11 === 0) continue; R(g, 60 + i * 61 + (i % 3) * 7, 208 - (i % 2) * 2, 1, 1, '#ffc860'); } } },
      { p: 0.12, anim(g, t, V) { waveBand(g, t, 222, 3, 0.05, 0.06, '#10222e', '#2a4654', null, -80, 720); } },
      { p: 0.25, anim(g, t, V) { waveBand(g, t, 250, 6, 0.07, 0.04, '#13303e', '#3a6070', '#a8c4cc', -100, 740); } },
    ],
    plat(g, M, soft) {
      const { X1, X2, W } = M;
      const hull = [X1 - 30, -40, X1 - 12, 0, X2 + 12, 0, X2 + 34, -50, X2 + 26, -6, X2 - 14, 52, X1 + 18, 56, X1 - 24, -4];
      poly(g, hull, '#5a3a22');
      for (let y = 6; y < 56; y += 7) { R(g, X1 - 30, y, W + 70, 1, '#3e2614'); R(g, X1 - 30, y + 1, W + 70, 1, '#7a5232'); }
      g.globalCompositeOperation = 'destination-in'; poly(g, hull, '#000'); g.globalCompositeOperation = 'source-over';
      poly(g, [X1 + 10, 34, X2 - 6, 34, X2 - 14, 52, X1 + 18, 56], '#2e2014');
      R(g, X2 + 30, -54, 4, 8, '#4a2e1a'); R(g, X1 - 32, -44, 4, 6, '#4a2e1a');
      R(g, X1 - 10, -8, W + 22, 2, '#8a6038'); for (let x = X1 - 8; x < X2 + 10; x += 18) R(g, x, -8, 2, 8, '#6a4426');
      R(g, X1 - 10, 0, W + 20, 4, '#b08050'); R(g, X1 - 10, 0, W + 20, 1, '#d0a070');
      for (let y = 10; y < 30; y += 3) for (let x = u(-58); x < u(-8); x += 3) R(g, x + (y % 2), y, 1, 1, '#2a2418');
      for (const bx of [u(20), u(30)]) { R(g, bx, -14, 10, 14, '#6a4426'); R(g, bx, -14, 10, 2, '#8a6038'); R(g, bx, -9, 10, 1, '#3e2614'); }
      R(g, -3, -178, 6, 178, '#6a4426'); R(g, -3, -178, 2, 178, '#8a6038');
      const yy = u(-42);
      R(g, -42, yy, 84, 5, '#7a4e2c'); R(g, -42, yy, 84, 1, '#a87a4a');
      R(g, -38, yy + 5, 76, 7, '#d8c8a8'); for (let x = -34; x < 38; x += 12) R(g, x, yy + 5, 2, 7, '#8a7a5a');
      line(g, 0, -178, X2 + 32, -52, '#2a1a10'); line(g, 0, -178, X1 - 30, -42, '#2a1a10'); line(g, -40, yy, X1 + 6, -8, '#2a1a10'); line(g, 40, yy, X2 - 6, -8, '#2a1a10');
      for (const S of soft) {
        if (S.Y === yy) continue;
        const { X1: a, X2: b, Y } = S;
        R(g, a, Y, b - a, -Y, '#6a4426'); for (let y = Y + 6; y < 0; y += 6) R(g, a, y, b - a, 1, '#4a2e1a');
        R(g, a, Y, b - a, 4, '#b08050'); R(g, a, Y, b - a, 1, '#d0a070');
        R(g, a + (b - a) / 2 - 3, Y + 10, 6, 8, '#2a1a10');
      }
    },
    wanim(g, t) {
      const sw = Math.sin(t * 0.05) * 5, y = u(-30);
      line(g, 3, y - 10, 3 + sw, y, '#2a1a10');
      R(g, 1 + sw, y, 5, 6, '#3a2a1a'); R(g, 2 + sw, y + 1, 3, 4, '#ffd060');
      glow(g, 3.5 + sw, y + 3, 14, '#ffc060', 0.16, 3);
    },
    wfront(g, t) { waveBand(g, t, 58, 7, 0.08, 0.035, '#0e2632', '#4a7a8a', '#d8eef0', -800, 800); },
    front(g, t) {
      g.globalAlpha = 0.55;
      for (let i = 0; i < 150; i++) { const x = ((i * 173 + t * 3.2) % 720) - 40, y = ((i * 97 + t * 9) % 400) - 20; for (let k = 0; k < 4; k++) R(g, x - k, y + k * 2, 1, 2, '#9ab0c8'); }
      g.globalAlpha = 1;
    },
  });

  // =====================================================================
  // 5) CATACUMBAS — Roma subterránea, frescos de los primeros cristianos
  // =====================================================================
  function icon(g, kind, x, y) {
    const c = '#5a3a2a';
    if (kind === 0) { line(g, x - 6, y, x + 4, y, c); line(g, x - 6, y, x - 8, y - 2, c); line(g, x - 6, y, x - 8, y + 2, c); line(g, x + 4, y, x + 6, y - 2, c); line(g, x + 4, y, x + 6, y + 2, c); }
    else if (kind === 1) { line(g, x - 3, y - 3, x + 3, y + 3, c); line(g, x + 3, y - 3, x - 3, y + 3, c); R(g, x, y - 4, 1, 9, c); R(g, x + 1, y - 4, 2, 1, c); R(g, x + 2, y - 3, 1, 2, c); R(g, x + 1, y - 1, 2, 1, c); }
    else if (kind === 2) { R(g, x, y - 4, 1, 8, c); R(g, x - 2, y - 3, 5, 1, c); line(g, x - 4, y + 2, x, y + 4, c); line(g, x + 4, y + 2, x, y + 4, c); }
    else { R(g, x - 3, y, 6, 2, c); R(g, x + 2, y - 2, 2, 2, c); R(g, x - 4, y - 1, 2, 1, c); R(g, x + 4, y - 1, 2, 1, '#5a7a3a'); }
  }
  function fresco(g, x, y, w, h, kind) {
    R(g, x - 2, y - 2, w + 4, h + 4, '#6a4a34'); R(g, x, y, w, h, '#d8c8a8'); R(g, x, y, w, 1, '#a0402a'); R(g, x, y + h - 1, w, 1, '#a0402a');
    const cx = x + w / 2, cy = y + h / 2;
    if (kind === 'jonas') { R(g, x + 3, cy + 2, w - 6, 5, '#4a7a8a'); disc(g, cx - 4, cy + 1, 5, '#6a5a6a'); poly(g, [cx + 1, cy + 1, cx + 7, cy - 3, cx + 7, cy + 4], '#6a5a6a'); R(g, cx - 9, cy - 4, 2, 4, '#c87a5a'); }
    else if (kind === 'paloma') { disc(g, cx, cy, 3, '#f4f0e8'); poly(g, [cx - 1, cy, cx - 7, cy - 4, cx - 2, cy + 2], '#e8e0d0'); R(g, cx + 3, cy, 2, 1, '#c8803a'); line(g, cx + 4, cy + 1, cx + 7, cy + 3, '#5a7a3a'); }
    else if (kind === 'panes') { R(g, cx - 7, cy + 1, 14, 6, '#a07a4a'); for (let i = 0; i < 5; i++) disc(g, cx - 5 + i * 2.5, cy, 2, '#d8a050'); R(g, cx - 6, cy - 5, 5, 2, '#7a8aa0'); R(g, cx + 2, cy - 5, 5, 2, '#7a8aa0'); }
    else if (kind === 'chi') { g.strokeStyle = '#5a7a3a'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, Math.min(w, h) * 0.36, 0, TAU); g.stroke(); icon(g, 1, cx, cy); R(g, x + 3, cy - 1, 2, 3, '#a0402a'); R(g, x + w - 5, cy - 1, 2, 3, '#a0402a'); }
    else if (kind === 'orante') { R(g, cx - 2, cy - 2, 4, 9, '#a0402a'); disc(g, cx, cy - 4, 2, '#d8a888'); line(g, cx - 2, cy - 1, cx - 6, cy - 6, '#a0402a'); line(g, cx + 2, cy - 1, cx + 6, cy - 6, '#a0402a'); }
  }
  let vign = null;
  def({
    id: 'catacumbas', name: ['Catacumbas de Roma', 'Catacombs of Rome'], music: 'catacumbas',
    main: { x1: -74, x2: 74, depth: 26 },
    soft: [[-60, -30, -27], [30, 60, -27], [-12, 12, -52]],
    spawns: [-46, 46, -16, 16],
    outline: [14, 8, 6],
    sky(g) {
      R(g, 0, 0, 640, 360, '#120a08');
      for (let i = 0; i < 9; i++) {
        const k = 1 - i / 9, w = 120 + k * 560, h = 80 + k * 300, x = 320 - w / 2, y = 196 - h * 0.62;
        const col = ['#5a4030', '#523a2c', '#4a3428', '#422e24', '#3a2820', '#30221c', '#281c16', '#201610', '#18100c'][i];
        R(g, x, y + w / 2, w, h, col); halfDisc(g, 320, y + w / 2, w / 2, col);
        const inner = w * 0.86;
        R(g, 320 - inner / 2, y + w / 2 + 6, inner, h, sh(col, -0.1)); halfDisc(g, 320, y + w / 2 + 6, inner / 2, sh(col, -0.1));
      }
      glow(g, 320, 186, 30, '#ffb060', 0.25, 3);
      speckle(g, 0, 0, 640, 360, ['#2a1c14', '#4a3426', '#6a4a36'], 900, 5);
    },
    layers: [
      {
        p: 0.1, draw(g, B) {
          for (const side of [-1, 1]) {
            const x0 = side < 0 ? B.l : 470, x1 = side < 0 ? 170 : B.r;
            R(g, x0, 40, x1 - x0, 320, '#5a4030');
            speckle(g, x0, 40, x1 - x0, 320, ['#6a4a36', '#4a3426', '#735038'], 500, side + 3);
            const r = PX.rng(side + 40);
            for (let row = 0; row < 6; row++) for (let x = x0 + 8; x < x1 - 30; x += 36) {
              const y = 60 + row * 32;
              if ((side < 0 && x > 110 && row > 1 && row < 4) || (side > 0 && x < 540 && row > 1 && row < 4)) continue;
              if (r() < 0.35) { R(g, x, y, 30, 16, '#1a0e0a'); R(g, x, y, 30, 2, '#0e0806'); }
              else { R(g, x, y, 30, 16, '#a89880'); R(g, x, y + 15, 30, 1, '#7a6a58'); R(g, x + 29, y, 1, 16, '#7a6a58'); icon(g, (r() * 4) | 0, x + 15, y + 8); }
            }
          }
          fresco(g, 98, 128, 52, 40, 'jonas'); fresco(g, 500, 128, 52, 40, 'panes');
          fresco(g, 30, 236, 36, 30, 'paloma'); fresco(g, 576, 236, 36, 30, 'orante');
          fresco(g, 290, 30, 60, 46, 'chi');
        },
      },
      {
        p: 0.2, draw(g) {
          for (const [x, d] of [[150, 1], [196, 1], [450, -1], [494, -1]]) {
            R(g, x - 3, 238, 7, 10, '#1a100c'); disc(g, x, 234, 3, '#1a100c'); R(g, x - 4, 246, 9, 4, '#1a100c'); R(g, x + d * 3, 240, 3, 2, '#1a100c');
          }
        },
        anim(g, t) {
          for (const [x, d, k] of [[150, 1, 0], [196, 1, 1], [450, -1, 2], [494, -1, 3]]) { R(g, x + d * 5, 236, 1, 5, '#e8e0c8'); flame(g, x + d * 5, 236, t, 0.7, k); }
          for (const [x, y, k] of [[230, 40, 0], [410, 40, 1], [60, 110, 2], [580, 110, 3]]) {
            const sw = Math.sin(t * 0.03 + k) * 2;
            line(g, x, y - 40, x + sw, y, '#2a1c14'); R(g, x - 4 + sw, y, 9, 3, '#8a6a2a'); R(g, x - 2 + sw, y + 3, 5, 1, '#6a4a1a'); flame(g, x + 3 + sw, y, t, 0.8, k + 5);
          }
          for (let i = 0; i < 26; i++) { const x = 300 + Math.sin(t * 0.004 + i * 2.1) * 120 + (i % 5) * 9, y = 120 + ((t * 0.08 + i * 23) % 140); g.globalAlpha = 0.5; R(g, x, y, 1, 1, '#ffd8a0'); }
          g.globalAlpha = 1;
        },
      },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      R(g, X1, 0, W, D + 70, '#6a4a34');
      clipX(g, X1, W, () => { for (let y = 6; y < D + 70; y += 11) for (let x = X1 + ((y / 11) % 2) * 11; x < X2; x += 22) { R(g, x, y, 22, 1, '#4a3424'); R(g, x, y, 1, 11, '#4a3424'); } });
      speckle(g, X1, 4, W, D + 60, ['#7a5a40', '#5a3e2c', '#8a6a4c'], 260, 12);
      R(g, X1, 0, W, 3, '#a88660'); R(g, X1, 3, W, 2, '#8a6a4c');
      fadeDown(g, X1, D + 20, W, 44, '#1a100a');
      R(g, -54, -40, 108, 6, '#d8ccb4'); R(g, -54, -40, 108, 1, '#f0e8d8');
      R(g, -50, -34, 100, 34, '#b8a890'); R(g, -50, -34, 4, 34, '#9a8a72');
      for (let x = -44; x < 44; x += 4) { if (Math.abs(x) < 14) continue; for (let y = -30; y < -4; y++) R(g, x + Math.round(Math.sin(y * 0.4) * 1.5), y, 1, 1, '#9a8a72'); }
      g.strokeStyle = '#8a7a62'; g.lineWidth = 1; g.beginPath(); g.arc(0, -17, 10, 0, TAU); g.stroke(); icon(g, 1, 0, -17);
      R(g, -46, -48, 3, 8, '#f0e8d0'); R(g, 43, -48, 3, 8, '#f0e8d0');
      for (const S of soft) {
        const { X1: a, X2: b, Y } = S;
        if (S.P.x2 - S.P.x1 < 30) {
          line(g, a + 4, Y, 0, Y - 110, '#3a2a1a'); line(g, b - 4, Y, 0, Y - 110, '#3a2a1a'); R(g, 0, Y - 300, 1, 190, '#3a2a1a');
          R(g, a, Y, b - a, 4, '#b08a3a'); R(g, a, Y, b - a, 1, '#e8c060'); R(g, a + 2, Y + 4, b - a - 4, 2, '#7a5a1a');
          for (let x = a + 3; x < b; x += 8) R(g, x, Y + 6, 3, 3, '#8a6a2a');
          continue;
        }
        R(g, a, Y, b - a, 6, '#8a6a4c'); R(g, a, Y, b - a, 1, '#b0906a'); R(g, a, Y + 5, b - a, 1, '#4a3424');
        for (const x of [a + 6, b - 12]) poly(g, [x, Y + 6, x + 6, Y + 6, x + 3, Y + 16], '#6a4a34');
        R(g, (a + b) / 2 - 5, Y - 4, 10, 4, '#8a6a2a'); R(g, (a + b) / 2 + 4, Y - 3, 3, 2, '#8a6a2a');
      }
    },
    wanim(g, t) {
      flame(g, -44.5, -48, t, 1, 1); flame(g, 44.5, -48, t, 1, 2);
      for (const S of this.plats) if (S.soft) {
        const a = u(S.x1), b = u(S.x2), Y = u(S.y);
        if (S.x2 - S.x1 < 30) { for (let x = a + 4; x < b; x += 8) flame(g, x, Y + 6, t, 0.6, x); }
        else flame(g, (a + b) / 2 + 6, Y - 3, t, 0.8, a);
      }
    },
    front(g) {
      if (!vign) {
        vign = PX.mk(640, 360); const v = vign.getContext('2d');
        for (let i = 0; i < 6; i++) { const k = i / 6; v.globalAlpha = 0.16; v.fillStyle = '#080402'; v.fillRect(0, 0, 640, 18 + i * 6); v.fillRect(0, 0, 40 - i * 6, 360); v.fillRect(600 + i * 6, 0, 40, 360); }
      }
      g.drawImage(vign, 0, 0);
    },
  });

  // =====================================================================
  // 6) MONASTERIO EN LA NIEVE — cúpulas de cebolla, campanas y aurora
  // =====================================================================
  def({
    id: 'monasterio', name: ['Monasterio en la Nieve', 'Snowbound Monastery'], music: 'monasterio',
    main: { x1: -82, x2: 82, depth: 26 },
    soft: [[-58, -26, -30], [26, 58, -30]],
    spawns: [-50, 50, -18, 18],
    outline: [16, 20, 40],
    sky(g) {
      PX.bands(g, 0, 0, 640, 250, ['#0a0e26', '#121a3a', '#1a284e', '#243866', '#30487a', '#40608e', '#5a7aa2', '#7a92b4']);
      R(g, 0, 250, 640, 110, '#9aaac8');
      disc(g, 116, 62, 15, '#e8ecf0'); disc(g, 120, 59, 13, '#f8f8f0'); R(g, 112, 60, 3, 2, '#d0d4dc'); R(g, 122, 66, 2, 2, '#d0d4dc');
      glow(g, 118, 62, 40, '#c8d8ff', 0.12, 3);
    },
    skyAnim(g, t) {
      const r = PX.rng(77);
      for (let i = 0; i < 90; i++) { const x = r() * 640, y = r() * 170, ph = r() * 6; if (Math.sin(t * 0.05 + ph * 3) > -0.4) R(g, x, y, 1, 1, Math.sin(t * 0.05 + ph * 3) > 0.7 ? '#ffffff' : '#9aa8d0'); }
      g.globalAlpha = 0.13;
      for (let b = 0; b < 3; b++) for (let x = 0; x < 640; x += 2) { const y = 40 + b * 14 + Math.sin(x * 0.012 + t * 0.006 + b) * 18 + Math.sin(x * 0.03 - t * 0.01) * 6; R(g, x, y, 2, 10 + Math.sin(x * 0.05 + b) * 4, b === 1 ? '#7af0c0' : '#5ad8a0'); }
      g.globalAlpha = 1;
    },
    layers: [
      {
        p: 0.04, draw(g, B) {
          const r = PX.rng(2);
          for (let i = 0; i < 9; i++) {
            const cx = B.l + i * ((B.r - B.l) / 8) + (r() - 0.5) * 40, h = 50 + r() * 50, w = 80 + r() * 50, base = 236;
            poly(g, [cx - w, base, cx, base - h, cx + w, base], '#7a8ab4');
            poly(g, [cx - w, base, cx, base - h, cx - w * 0.15, base], '#5a6a98');
            poly(g, [cx - w * 0.28, base - h * 0.72, cx, base - h, cx + w * 0.3, base - h * 0.7, cx + w * 0.1, base - h * 0.62, cx - w * 0.1, base - h * 0.66], '#e8eef8');
          }
        },
      },
      { p: 0.1, draw(g, B) { const r = PX.rng(5); R(g, B.l, 236, B.r - B.l, 140, '#14243a'); for (let x = B.l; x < B.r; x += 7 + r() * 5) pine(g, x, 240, 20 + r() * 16, '#14243a', '#b8c8e0'); } },
      {
        p: 0.18, draw(g, B) {
          R(g, B.l, 236, B.r - B.l, 140, '#c8d2e6');
          R(g, 60, 214, 520, 26, '#d8dce8'); R(g, 60, 214, 520, 2, '#f4f8ff');
          for (let x = 60; x < 580; x += 8) R(g, x, 210, 5, 4, '#d8dce8');
          for (const tx of [60, 230, 410, 566]) { R(g, tx - 6, 190, 18, 50, '#e0e4ee'); R(g, tx + 6, 190, 6, 50, '#a8b0c8'); poly(g, [tx - 8, 190, tx + 3, 168, tx + 14, 190], '#2a6a5a'); poly(g, [tx + 3, 168, tx + 14, 190, tx + 6, 190], '#1a4a40'); R(g, tx - 8, 189, 22, 2, '#f4f8ff'); cross3(g, tx + 3, 159, 10, '#e8c060'); }
          // catedral de cinco cúpulas
          R(g, 268, 150, 104, 90, '#e4e8f2'); R(g, 340, 150, 32, 90, '#a8b0c8');
          for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) arch(g, 276 + i * 20, 168 + j * 22, 6, 12, (i + j) % 3 ? '#ffcf6a' : '#3a4060');
          R(g, 266, 148, 108, 3, '#f8faff');
          for (const [x, y, w, h, gold] of [[284, 148, 22, 26, 0], [356, 148, 22, 26, 0], [320, 140, 30, 36, 1], [300, 120, 0, 0, 0]]) {
            if (!w) continue;
            R(g, x - w * 0.3, y - 8, w * 0.6, 8, '#e4e8f2');
            onion(g, x, y - 8, w, h, gold ? '#e8b848' : '#2a4a9a', gold ? '#fff0a0' : '#5a7ad0', gold ? '#9a6a20' : '#1a2a6a');
            if (!gold) for (let k = 0; k < 8; k++) R(g, x - w * 0.3 + ((k * 7) % (w * 0.6)), y - 12 - ((k * 5) % (h * 0.6)), 1, 1, '#f0d060');
            R(g, x - 4, y - 9 - h * 0.25, 8, 2, '#f4f8ff');
            cross3(g, x, y - 8 - h - 11, 12, '#f0c860');
          }
          // campanario
          R(g, 430, 120, 30, 120, '#e0e4ee'); R(g, 452, 120, 8, 120, '#a8b0c8');
          arch(g, 438, 134, 14, 20, '#2a2e48'); arch(g, 438, 170, 14, 16, '#2a2e48');
          poly(g, [426, 120, 445, 82, 464, 120], '#2a6a5a'); poly(g, [445, 82, 464, 120, 452, 120], '#1a4a40'); R(g, 426, 119, 38, 2, '#f4f8ff');
          onion(g, 445, 86, 10, 12, '#e8b848', '#fff0a0', '#9a6a20'); cross3(g, 445, 63, 12, '#f0c860');
          windows(g, 80, 222, 22, 1, 23, 0, 3, 5, '#5a6080', '#ffcf6a', 13, 0.5);
        },
        anim(g, t) {
          const a = Math.sin(t * 0.06) * 0.5;
          const bx = 445 + Math.sin(a) * 3, by = 144;
          R(g, 444, 136, 2, 4, '#3a3020'); poly(g, [bx - 5, by + 6, bx + 5, by + 6, bx + 3, by - 2, bx - 3, by - 2], '#c8a040'); R(g, bx - 1, by + 6, 2, 2, '#8a6a20');
          for (let i = 0; i < 6; i++) { const ph = (t * 0.3 + i * 30) % 120; g.globalAlpha = 0.4 * (1 - ph / 120); disc(g, 300 + i * 2 + ph * 0.15, 140 - ph * 0.4 - 10, 2 + ph * 0.04, '#d8dce8'); }
          g.globalAlpha = 1;
          for (let i = 0; i < 5; i++) { const x = 70 + ((t * 0.15 + i * 16) % 500); R(g, x, 202, 3, 8, '#1a1a24'); R(g, x + 1, 199, 2, 3, '#1a1a24'); flame(g, x + 3, 202, t, 0.5, i); }
        },
      },
      { p: 0.34, draw(g, B) { const r = PX.rng(9); for (let x = B.l; x < B.r; x += 30 + r() * 40) { if (x > 130 && x < 510) continue; pine(g, x, 290, 60 + r() * 40, '#1a3a3a', '#e8eef8', '#122a2c'); } R(g, B.l, 280, B.r - B.l, 120, '#dce4f2'); for (let x = B.l; x < B.r; x += 6) disc(g, x, 280, 4 + (x % 3), '#eef2fa'); } },
      { p: 0.3, anim(g, t) { for (let i = 0; i < 80; i++) { const x = ((i * 113 + Math.sin(t * 0.01 + i) * 20 + t * 0.15) % 700) - 30, y = ((i * 71 + t * (0.25 + (i % 3) * 0.08)) % 380) - 10; R(g, x, y, 1, 1, '#e8eef8'); } } },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      R(g, -2, -130, 4, 130, '#3a2a22'); R(g, -12, -112, 24, 3, '#3a2a22'); R(g, -7, -122, 14, 2, '#3a2a22'); line(g, -8, -40, 8, -46, '#3a2a22', 3);
      poly(g, [-16, -126, 0, -142, 16, -126], '#4a3428'); R(g, -16, -128, 32, 3, '#f4f8ff'); R(g, -12, -114, 24, 2, '#f4f8ff');
      R(g, X1, 0, W, D + 70, '#4e5870');
      clipX(g, X1, W, () => { for (let y = 6; y < D + 70; y += 10) for (let x = X1 + ((y / 10) % 2) * 10; x < X2; x += 20) { R(g, x + 1, y + 1, 18, 8, '#5e6a84'); R(g, x + 1, y + 1, 18, 1, '#6e7a94'); } });
      fadeDown(g, X1, D + 26, W, 40, '#1a2034');
      R(g, X1 - 3, -3, W + 6, 9, '#eef4ff');
      for (let x = X1; x <= X2; x += 6) disc(g, x, -2, 3, '#f8fbff');
      R(g, X1 - 3, 5, W + 6, 2, '#b8c8e0');
      const r = PX.rng(4);
      for (let x = X1 + 2; x < X2 - 2; x += 5 + r() * 6) { const L = 3 + r() * 9; for (let k = 0; k < L; k++) R(g, x, 7 + k, k < L * 0.5 ? 2 : 1, 1, k % 3 ? '#cfe6f8' : '#ffffff'); }
      for (const S of soft) {
        const { X1: a, X2: b, Y } = S;
        line(g, a + 4, Y + 4, a + 14, Y + 16, '#4a3020', 2); line(g, b - 4, Y + 4, b - 14, Y + 16, '#4a3020', 2);
        R(g, a, Y, b - a, 4, '#6a4a32'); R(g, a, Y + 3, b - a, 1, '#3a2a1a');
        R(g, a - 1, Y - 2, b - a + 2, 3, '#f0f6ff'); for (let x = a; x <= b; x += 5) disc(g, x, Y - 2, 2, '#f8fbff');
        R(g, (a + b) / 2, Y + 4, 1, 6, '#3a2a1a');
      }
    },
    wanim(g, t) {
      for (const S of this.plats) if (S.soft) { const m = u((S.x1 + S.x2) / 2), Y = u(S.y); const sw = Math.sin(t * 0.04 + m) * 1.5; R(g, m - 2 + sw, Y + 10, 5, 6, '#3a2a1a'); R(g, m - 1 + sw, Y + 11, 3, 4, '#ffd060'); glow(g, m + sw, Y + 13, 12, '#ffc870', 0.14, 3); }
    },
    front(g, t) {
      for (let i = 0; i < 46; i++) { const x = ((i * 157 + Math.sin(t * 0.015 + i) * 30 + t * 0.4) % 720) - 40, y = ((i * 89 + t * (0.7 + (i % 4) * 0.15)) % 400) - 20; R(g, x, y, 2, 2, '#ffffff'); }
    },
  });

  // =====================================================================
  // 7) JERUSALÉN CELESTIAL — calle de oro, muralla de jaspe, el río de la vida
  // =====================================================================
  const GEMS = ['#7ab89a', '#3a5ab8', '#a8b8c8', '#2a9a5a', '#c86a4a', '#b83a3a', '#d8c84a', '#5ab8b8', '#e8a84a', '#7ac86a', '#c84a6a', '#8a5ac8'];
  def({
    id: 'celestial', name: ['Jerusalén Celestial', 'Heavenly Jerusalem'], music: 'celestial',
    main: { x1: -90, x2: 90, depth: 24 },
    soft: [],
    spawns: [-56, 56, -20, 20],
    outline: [90, 60, 40],
    sky(g) {
      PX.bands(g, 0, 0, 640, 240, ['#c8c0e4', '#e0d0e8', '#f0dcd8', '#f8e6c8', '#fdf0d0', '#fff6dc', '#fffbea']);
      R(g, 0, 240, 640, 120, '#fff4d0');
      g.strokeStyle = '#7ad8a8'; g.globalAlpha = 0.35; g.lineWidth = 6; g.beginPath(); g.arc(320, 170, 150, Math.PI, 0); g.stroke(); g.globalAlpha = 0.2; g.lineWidth = 4; g.strokeStyle = '#a8f0c8'; g.beginPath(); g.arc(320, 170, 160, Math.PI, 0); g.stroke(); g.globalAlpha = 1;
      glow(g, 320, 150, 120, '#ffffff', 0.25, 5);
    },
    layers: [
      { p: 0.03, draw(g, B) { for (let i = 0; i < 10; i++) cloud(g, B.l + i * 80 - 30, 210 - (i % 3) * 10, 120, 34, ['#e8c8c8', '#fff0e8', '#ffffff'], i + 50); } },
      {
        p: 0.08, draw(g) {
          const x0 = 150, x1 = 490, top = 150, base = 232;
          for (let i = 0; i < 12; i++) R(g, x0 - 8 + i, base - 24 + i * 2, x1 - x0 + 16 - i * 2, 2, GEMS[i]);
          R(g, x0, top, x1 - x0, base - 24 - top, '#9ad8b8'); R(g, x0, top, x1 - x0, 2, '#d8fff0');
          for (let x = x0; x < x1; x += 8) R(g, x, top - 4, 5, 4, '#9ad8b8');
          for (let i = 0; i < 18; i++) R(g, x0 + 4 + i * 19, top + 6, 1, base - 30 - top, '#b8f0d8');
          for (const tx of [x0 - 6, 236, 306, 376, x1 - 12]) { R(g, tx, top - 30, 18, base - 24 - top + 30, '#f0c860'); R(g, tx + 12, top - 30, 6, base - 24 - top + 30, '#c89a30'); R(g, tx, top - 30, 18, 2, '#fff4c0'); for (let x = tx; x < tx + 18; x += 6) R(g, x, top - 34, 4, 4, '#f0c860'); }
          for (const gx of [196, 320, 444]) {
            arch(g, gx - 11, 178, 22, 30, '#fff8dc'); arch(g, gx - 8, 182, 16, 26, '#fffef4');
            disc(g, gx, 172, 7, '#f8f4f0'); disc(g, gx - 1, 171, 5, '#ffffff'); R(g, gx + 3, 174, 2, 2, '#f0d8e0');
          }
          for (let i = 0; i < 14; i++) { const x = 170 + i * 22, h = 20 + ((i * 37) % 30); R(g, x, top - h, 12, h, '#f8d878'); R(g, x + 9, top - h, 3, h, '#d8a840'); R(g, x + 3, top - h + 4, 2, 3, '#ffffff'); }
        },
      },
      {
        p: 0.16, crisp: false, draw(g, B) { PX.bands(g, B.l, 232, B.r - B.l, 40, ['#e8f8ff', '#d0f0fa', '#bce6f4']); R(g, B.l, 272, B.r - B.l, 120, '#e8c860'); },
        anim(g, t) { for (let i = 0; i < 30; i++) { if ((i * 7 + (t >> 3)) % 5) continue; R(g, (i * 71) % 660 - 10, 236 + (i * 13) % 34, 3, 1, '#ffffff'); } },
      },
      {
        p: 0.26, draw(g, B) {
          poly(g, [300, 262, 340, 262, 420, 380, 220, 380], '#8ad8f8'); poly(g, [312, 262, 328, 262, 360, 380, 280, 380], '#bcecfc');
          R(g, B.l, 262, B.r - B.l, 2, '#fff0a0');
          for (const [x, d] of [[200, -1], [440, 1], [90, -1], [550, 1]]) {
            const big = x === 200 || x === 440, h = big ? 90 : 60;
            R(g, x - 3, 300 - h * 0.45, 6, h * 0.45, '#a87a3a'); R(g, x - 3, 300 - h * 0.45, 2, h * 0.45, '#c89a50');
            cloud(g, x - h * 0.55, 300 - h, h * 1.1, h * 0.6, ['#2a7a3a', '#3a9a4a', '#6ac86a'], x);
            const r = PX.rng(x);
            for (let i = 0; i < 12; i++) R(g, x - h * 0.4 + r() * h * 0.8, 300 - h + 8 + r() * h * 0.4, 2, 2, GEMS[i]);
          }
        },
        anim(g, t) { for (let i = 0; i < 16; i++) { const k = ((t * 0.01 + i / 16) % 1), y = 262 + k * 118, w = 8 + k * 60; R(g, 320 + Math.sin(i * 2.3) * w * 0.5, y, 3 + k * 6, 1, '#ffffff'); } },
      },
      {
        p: 0.4, anim(g, t) {
          for (let i = 0; i < 36; i++) { const y = 380 - ((t * (0.25 + (i % 3) * 0.1) + i * 37) % 400), x = (i * 89 + Math.sin(t * 0.02 + i) * 12) % 700 - 30; g.globalAlpha = 0.7; R(g, x, y, 2, 2, i % 3 ? '#fff6c0' : '#ffffff'); }
          g.globalAlpha = 1;
          for (let i = 0; i < 2; i++) { const x = ((t * (0.35 + i * 0.1) + i * 380) % 900) - 130, y = 70 + i * 50 + Math.sin(t * 0.04 + i) * 8, w = Math.sin(t * 0.25 + i) > 0 ? -3 : 1; R(g, x, y, 6, 3, '#ffffff'); poly(g, [x + 1, y, x + 5, y, x + 3, y + w * 2 - 2], '#fff4dc'); R(g, x + 6, y - 1, 2, 2, '#f0c8a0'); R(g, x + 6, y - 3, 3, 1, '#ffd86a'); }
        },
      },
    ],
    plat(g, M) {
      const { X1, X2, W } = M;
      for (let i = 0; i < 12; i++) { const y = 12 + i * 6, inset = i * 12; R(g, X1 + inset, y, W - inset * 2, 6, GEMS[i]); R(g, X1 + inset, y, W - inset * 2, 1, sh(GEMS[i], 0.4)); R(g, X1 + inset, y + 5, W - inset * 2, 1, sh(GEMS[i], -0.3)); }
      R(g, X1, 0, W, 12, '#e8b840'); R(g, X1, 0, W, 2, '#fffbe0'); R(g, X1, 2, W, 2, '#ffe890'); R(g, X1, 11, W, 1, '#a87a20');
      for (let x = X1 + 10; x < X2 - 10; x += 34) poly(g, [x, 12, x + 6, 12, x + 14, 2, x + 8, 2], '#fff2b0');
      for (const x of [X1, X2]) { disc(g, x, 6, 8, '#e8e0e8'); disc(g, x - 1, 5, 6, '#f8f4f0'); R(g, x - 3, 2, 3, 2, '#ffffff'); }
    },
    wanim(g, t) { for (let i = 0; i < 8; i++) { const ph = (t + i * 40) % 160; if (ph < 12) { const x = u(-80) + ((i * 53) % u(160)); R(g, x - 2, 5, 5, 1, '#ffffff'); R(g, x, 3, 1, 5, '#ffffff'); } } },
  });
})();
