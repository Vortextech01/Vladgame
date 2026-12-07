// Super Bible Bros — escenarios III (grandes, con plataformas móviles):
// el Bosque de Valaam, la Fortaleza de Smederevo, Meteora y el Naufragio de San Pablo.
(function () {
  'use strict';
  const PX = H.PX, S = PX.S, def = H.defStage, TAU = Math.PI * 2;
  const { R, disc, poly, line, glow, onion, crossL, cloud, pine, arch, flame, fadeDown, clipX, windows, speckle, u } = S;
  const sh = H.shade;

  // ---------- piezas comunes ----------
  function ridge(g, B, base, amp, seed, col, step) {
    const r = PX.rng(seed);
    const pts = [B.l, base + 260];
    let x = B.l;
    while (x < B.r + 20) { pts.push(x, base - amp * (0.25 + r() * 0.75)); x += (step || 10) + r() * 24; }
    pts.push(B.r + 20, base + 260);
    poly(g, pts, col);
  }
  function merlons(g, x1, x2, y, w, gap, h, c) { for (let x = x1; x + w <= x2; x += w + gap) R(g, x, y - h, w, h, c); }
  function bricks(g, x, y, w, h, c1, c2, bw, bh) {
    bw = bw || 12; bh = bh || 6;
    clipX(g, x, w, () => { for (let yy = y; yy < y + h; yy += bh) for (let xx = x - ((Math.round((yy - y) / bh)) % 2 ? bw / 2 : 0); xx < x + w; xx += bw) { R(g, xx + 1, yy + 1, bw - 2, bh - 2, c1); R(g, xx + 1, yy + 1, bw - 2, 1, c2); } });
  }
  function bird(g, x, y, c, f) { R(g, x - 2, y - (f ? 1 : 0), 2, 1, c); R(g, x, y, 1, 1, c); R(g, x + 1, y - (f ? 1 : 0), 2, 1, c); }
  function banner(g, x, y, t, c, cross, k) {
    k = k || 0;
    R(g, x, y, 1, 26, '#3a2a1a');
    for (let i = 0; i < 14; i++) { const w = Math.sin(t * 0.12 + i * 0.5 + k) * 1.3; R(g, x + 1 + i, y + 1 + w, 1, 10 - i * 0.25, i % 3 ? c : sh(c, -0.15)); }
    if (cross) { const w = Math.sin(t * 0.12 + 3 + k); R(g, x + 6, y + 2 + w, 1, 7, cross); R(g, x + 4, y + 4 + w, 5, 1, cross); }
  }
  // sube todas las capas de fondo: en los escenarios grandes la cámara de juego va más baja que la vista de reposo
  function lift(layers, sy) {
    return layers.map((L) => {
      const o = Object.assign({}, L);
      if (L.draw) o.draw = function (g, B) { g.translate(0, -sy); L.draw.call(this, g, { l: B.l, r: B.r, t: B.t + sy, b: B.b + sy }); g.translate(0, sy); };
      if (L.anim) o.anim = function (g, t, V) { g.translate(0, -sy); L.anim.call(this, g, t, V); g.translate(0, sy); };
      return o;
    });
  }
  // tabla con contorno (las plataformas móviles no pasan por el filtro de contorno)
  function plank(g, X1, X2, Y, c, hi, dk) {
    R(g, X1 - 1, Y - 1, X2 - X1 + 2, 8, '#140c10');
    R(g, X1, Y, X2 - X1, 6, c); R(g, X1, Y, X2 - X1, 1, hi); R(g, X1, Y + 5, X2 - X1, 1, dk);
    for (let x = X1 + 6; x < X2 - 2; x += 9) R(g, x, Y + 1, 1, 4, dk);
  }
  function rope(g, x0, y0, x1, y1, c) { line(g, x0, y0, x1, y1, '#140c10', 2); line(g, x0, y0, x1, y1, c, 1); }
  function chain(g, x, y0, y1, t) {
    R(g, x - 1, y0, 3, y1 - y0, '#140c10');
    for (let y = y0; y < y1; y += 4) R(g, x, y, 1, 3, ((y >> 2) + (t >> 4)) % 2 ? '#9a9aa6' : '#6a6a76');
  }
  // árbol frondoso
  function oak(g, x, by, h, cols, seed) {
    const r = PX.rng(seed);
    poly(g, [x - h * 0.07, by, x + h * 0.07, by, x + h * 0.035, by - h * 0.62, x - h * 0.035, by - h * 0.62], cols[0]);
    R(g, x - h * 0.03, by - h * 0.6, Math.max(1, h * 0.02), h * 0.58, cols[1]);
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (r() - 0.5) * 2.4, d = h * (0.12 + r() * 0.18);
      cloud(g, x + Math.cos(a) * d - h * 0.26, by - h * 0.78 + Math.sin(a) * d * 0.55, h * 0.52, h * 0.24, [cols[2], cols[3], cols[4]], seed + i);
    }
  }
  function birch(g, x, by, h, leaf, leaf2, seed) {
    R(g, x - 1, by - h, 3, h, '#e8e4d8'); R(g, x + 1, by - h, 1, h, '#b8b4a8');
    const r = PX.rng(seed);
    for (let y = by - h; y < by; y += 4 + r() * 5) R(g, x - 1, y, 2 + (r() < 0.5), 1, '#2a2622');
    cloud(g, x - h * 0.2, by - h * 1.08, h * 0.4, h * 0.3, [sh(leaf, -0.2), leaf, leaf2], seed);
  }
  function rays(g, t, x, y, n, len, spread, col, a0) {
    g.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i - (n - 1) / 2) * spread, w = 0.035 + 0.02 * Math.sin(i * 1.7);
      g.globalAlpha = 0.07 + 0.05 * Math.sin(t * 0.02 + i * 1.3);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a - w) * len, y + Math.sin(a - w) * len); g.lineTo(x + Math.cos(a + w) * len, y + Math.sin(a + w) * len); g.fill();
    }
    g.globalAlpha = 1;
  }
  // iglesia de madera rusa (tamaño en px de capa)
  function woodChurch(g, x, by, s, wall, roof, dome, gold) {
    R(g, x - 10 * s, by - 14 * s, 20 * s, 14 * s, wall);
    for (let y = by - 14 * s; y < by; y += 2 * s) R(g, x - 10 * s, y, 20 * s, Math.max(1, s * 0.5), sh(wall, -0.2));
    poly(g, [x - 12 * s, by - 14 * s, x + 12 * s, by - 14 * s, x, by - 24 * s], roof);
    R(g, x - 2 * s, by - 30 * s, 4 * s, 7 * s, wall);
    onion(g, x, by - 30 * s, 6 * s, 8 * s, dome, sh(dome, 0.25), sh(dome, -0.25));
    crossL(g, x, by - 44 * s, 7 * s, gold, Math.max(1, Math.round(s)));
  }

  // =====================================================================
  // 13) BOSQUE DE VALAAM — grande: árboles gigantes, cascada, la ermita y el columpio
  // =====================================================================
  const SW_L = 58;
  function swingPath(A, w, L) { return (t) => { const th = A * Math.sin(t * w); return [Math.sin(th) * L, L * (1 - Math.cos(th))]; }; }
  def({
    id: 'valaam', name: ['Bosque de Valaam', 'Valaam Forest'], music: 'valaam', big: true, minZ: 1.9,
    main: { x1: -150, x2: 150, depth: 34 },
    soft: [[-148, -106, -38], [106, 148, -38], [-90, -54, -70], [54, 90, -70], [-26, 26, -46]],
    movers: [{
      x1: -16, x2: 16, y: -104, path: swingPath(0.62, 0.017, SW_L),
      draw(g, X1, X2, Y) {
        const px = u(0), py = u(-104 - SW_L);
        rope(g, px - 6, py, X1 + 3, Y, '#c8a870'); rope(g, px + 6, py, X2 - 3, Y, '#c8a870');
        plank(g, X1, X2, Y, '#8a5a32', '#c89058', '#4a2a18');
        R(g, X1 + 1, Y - 2, 3, 3, '#c8a870'); R(g, X2 - 4, Y - 2, 3, 3, '#c8a870');
      },
    }],
    spawns: [-100, 100, -40, 40], camY: -44, camX: 100, camBottom: 60,
    blast: { l: -310, r: 310, t: -260, b: 140 }, respawn: { x: 0, y: -132 },
    outline: [14, 18, 12],
    sky(g) {
      PX.bands(g, 0, 0, 640, 300, ['#1e3a5a', '#2e5a78', '#4a7e8e', '#78a49a', '#a8c4a0', '#d8d8a0', '#f4e2a4', '#ffe8b0']);
      R(g, 0, 300, 640, 60, '#ffe8b0');
      glow(g, 470, 150, 120, '#fff2c8', 0.2, 6);
      disc(g, 470, 150, 22, '#fff6dc'); disc(g, 470, 150, 15, '#ffffff');
    },
    skyAnim(g, t) {
      g.globalAlpha = 0.5;
      for (let i = 0; i < 4; i++) { const x = ((t * (0.08 + i * 0.03) + i * 210) % 900) - 200; cloud(g, x, 30 + i * 26, 130, 20, ['#8aa8b0', '#c8d8d0', '#f4f0e0'], i + 7); }
      g.globalAlpha = 1;
      for (let i = 0; i < 5; i++) { const x = ((t * 0.35 + i * 131) % 760) - 60, y = 70 + Math.sin(t * 0.04 + i) * 10 + i * 8; bird(g, x, y, '#2a3a3a', (t >> 3) % 2); }
    },
    layers: lift([
      {
        // el lago Ládoga y el monasterio de la Transfiguración en su isla
        p: 0.03, draw(g, B) {
          R(g, B.l, 228, B.r - B.l, 420, '#7aa8b8');
          for (let y = 232; y < 280; y += 5) R(g, B.l, y, B.r - B.l, 1, '#9cc4cc');
          ridge(g, B, 232, 16, 3, '#5a7a6a', 14);
          poly(g, [90, 232, 120, 214, 250, 210, 290, 232], '#4a6a52');
          // monasterio: muros blancos, cúpulas azules, campanario
          R(g, 140, 198, 90, 16, '#f0ece4'); R(g, 140, 198, 90, 2, '#c8c4bc');
          windows(g, 146, 204, 10, 1, 8, 0, 2, 3, '#f0ece4', '#5a6a8a', 3, 1);
          R(g, 170, 176, 30, 22, '#f4f0e8');
          for (const [x, s] of [[185, 1.4], [174, 0.8], [196, 0.8]]) { R(g, x - 4 * s, 176 - 6 * s, 8 * s, 6 * s, '#f4f0e8'); onion(g, x, 176 - 6 * s, 8 * s, 10 * s, '#3a6ab8', '#7aa0e0', '#24488a'); crossL(g, x, 176 - 22 * s, 6 * s, '#f0c840'); }
          R(g, 216, 160, 10, 38, '#f4f0e8'); R(g, 218, 166, 6, 6, '#6a7a9a'); onion(g, 221, 160, 8, 9, '#3a6ab8', '#7aa0e0', '#24488a'); crossL(g, 221, 144, 6, '#f0c840');
          g.globalAlpha = 0.35; R(g, 140, 236, 90, 8, '#f0ece4'); R(g, 182, 244, 8, 10, '#3a6ab8'); g.globalAlpha = 1;
        },
        anim(g, t) { for (let i = 0; i < 14; i++) { const x = (i * 53 + t * 0.2) % 700 - 30, y = 240 + (i * 7) % 36; if ((t + i * 13) % 40 < 20) R(g, x, y, 3, 1, '#e8f4f4'); } },
      },
      { p: 0.06, draw(g, B) { const r = PX.rng(5); for (let x = B.l; x < B.r; x += 4 + r() * 5) pine(g, x, 262 + r() * 6, 22 + r() * 18, '#3a5a4e', null, '#456a5a'); R(g, B.l, 262, B.r - B.l, 420, '#3a5a4e'); } },
      {
        // la cascada entre los riscos
        p: 0.1, draw(g, B) {
          poly(g, [B.r + 10, 330, B.r + 10, 120, 600, 110, 560, 140, 548, 330], '#4a4a4a');
          poly(g, [B.l - 10, 330, B.l - 10, 150, 30, 140, 70, 170, 84, 330], '#4a4a4a');
          for (let i = 0; i < 18; i++) { R(g, 556 + (i % 5) * 14, 130 + i * 11, 10, 2, '#5e5e5e'); R(g, 4 + (i % 4) * 16, 160 + i * 9, 12, 2, '#5e5e5e'); }
          poly(g, [560, 140, 600, 110, 600, 120, 566, 146], '#5a8a42');
          R(g, 520, 132, 36, 6, '#4a4a4a'); R(g, 518, 128, 40, 5, '#5a8a42');
          R(g, 522, 138, 32, 160, '#bce4ec');
          R(g, 490, 288, 100, 30, '#8ac4d4');
          const r = PX.rng(9); for (let x = B.l; x < B.r; x += 5 + r() * 4) pine(g, x, 300 + r() * 8, 26 + r() * 18, '#24402e', null, '#2c4a36');
          R(g, B.l, 300, B.r - B.l, 420, '#24402e');
        },
        anim(g, t) {
          for (let i = 0; i < 24; i++) { const y = 138 + ((t * 2.2 + i * 37) % 156), x = 523 + (i * 7) % 30; R(g, x, y, 2, 7, '#ffffff'); R(g, x + 1, y + 7, 1, 4, '#e0f4f8'); }
          g.globalAlpha = 0.45; for (let i = 0; i < 6; i++) { const k = (t * 0.05 + i) % 6; disc(g, 538 + Math.sin(i * 2 + t * 0.03) * 22, 292 - k * 3, 9 + k * 2, '#f4fcff'); } g.globalAlpha = 1;
        },
      },
      {
        p: 0.18, draw(g, B) {
          const r = PX.rng(14);
          for (let x = B.l; x < B.r; x += 18 + r() * 26) { if (r() < 0.45) birch(g, x, 330, 50 + r() * 30, '#6a9a4a', '#a8c868', x | 0); else oak(g, x, 334, 70 + r() * 40, ['#2a2016', '#3a2c1e', '#1e3a22', '#2c5230', '#3e6c3a'], x | 0); }
          R(g, B.l, 326, B.r - B.l, 420, '#1a2c1a');
        },
      },
      { p: 0.24, anim(g, t) { g.globalAlpha = 0.22; for (let i = 0; i < 5; i++) { const x = ((t * (0.15 + i * 0.04) + i * 190) % 900) - 220; R(g, x, 320 + i * 7, 240, 6, '#e8f0e0'); } g.globalAlpha = 1; } },
    ], 62),
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      // la tierra del bosque y su risco
      poly(g, [X1 - 4, 4, X2 + 4, 4, X2 - 46, D + 110, X1 + 46, D + 110], '#4a3424');
      for (let i = 0; i < 16; i++) { const x = X1 + 12 + (W * i) / 16; R(g, x, 12 + (i % 3) * 9, 22, 3, '#5a4230'); line(g, x + 4, 6, x + 14 - (i % 2) * 20, D + 50 + (i % 4) * 12, '#3a2618', 2); }
      speckle(g, X1, 6, W, D + 40, ['#6a5040', '#3a2818', '#7a7a6a'], 140, 3);
      fadeDown(g, X1 + 20, D + 30, W - 40, 80, '#0e140c');
      R(g, X1 - 3, -2, W + 6, 8, '#3e7a32'); R(g, X1 - 3, -3, W + 6, 2, '#7ac05a');
      for (let x = X1; x < X2; x += 5) { R(g, x, -5 - ((x * 7) % 3), 1, 3, '#6aae4a'); if ((x >> 2) % 7 === 0) { R(g, x + 2, 6, 3, 4, '#2e5a28'); } }
      for (let x = X1 + 30; x < X2 - 20; x += 64) { R(g, x, -4, 2, 2, '#f8f0f8'); R(g, x + 1, -5, 1, 1, '#f0d040'); }
      // árboles gigantes con plataformas-casa en las ramas
      for (const sgn of [-1, 1]) {
        const tx = u(127 * sgn);
        poly(g, [tx - 22, 0, tx + 22, 0, tx + 13, u(-118), tx - 13, u(-118)], '#3a2a1c');
        R(g, tx - 6, u(-118), 6, u(118), '#4e3a26'); R(g, tx + 6, u(-110), 3, u(100), '#2a1c12');
        for (let y = -16; y > u(-118); y -= 14) R(g, tx - 11, y, 4, 7, '#2a1c12');
        poly(g, [tx - 30, 0, tx - 16, -16, tx - 4, 0], '#3a2a1c'); poly(g, [tx + 30, 0, tx + 16, -16, tx + 4, 0], '#3a2a1c');
        // rama hacia la plataforma alta
        poly(g, [tx - sgn * 4, u(-60), tx - sgn * 4, u(-66), u(72 * sgn), u(-72), u(72 * sgn), u(-68)], '#3a2a1c');
        for (let i = 0; i < 6; i++) cloud(g, tx - 110 + i * 34 - (sgn > 0 ? 40 : 0), u(-150) + (i % 2) * 18, 80, 40, ['#1e3a22', '#2c5230', '#4a7e3e'], 30 + i + sgn);
      }
      for (const S2 of soft) {
        const { X1: a, X2: b, Y } = S2;
        if (Y === u(-46)) continue;
        R(g, a, Y, b - a, 6, '#7a5232'); R(g, a, Y, b - a, 1, '#b07c4a'); R(g, a, Y + 5, b - a, 2, '#3a2418');
        for (let x = a + 4; x < b; x += 8) R(g, x, Y + 1, 1, 4, '#4e3220');
        for (const x of [a + 4, b - 6]) { R(g, x, Y + 6, 2, 12, '#4e3220'); line(g, x + 1, Y + 16, x + (x < (a + b) / 2 ? 12 : -10), Y + 6, '#4e3220', 2); }
        for (let x = a; x < b; x += 7) R(g, x, Y - 5, 2, 5, '#6a4628'); R(g, a, Y - 6, b - a, 1, '#8a5a34');
        cloud(g, a - 8, Y + 4, 30, 12, ['#1e3a22', '#2c5230', '#4a7e3e'], (a & 255) + 2);
        cloud(g, b - 22, Y + 6, 30, 12, ['#1e3a22', '#2c5230', '#4a7e3e'], (b & 255) + 3);
      }
      // la ermita de troncos con su cúpula de bulbo y cruz
      const cx = 0, wl = u(-22), wr = u(22), wt = u(-30), rt = u(-46);
      R(g, wl, wt, wr - wl, -wt, '#8a5a34');
      for (let y = wt; y < 0; y += 5) { R(g, wl, y, wr - wl, 4, '#9a6a3c'); R(g, wl, y + 4, wr - wl, 1, '#5a3820'); R(g, wl - 3, y + 1, 3, 3, '#b08050'); R(g, wr, y + 1, 3, 3, '#b08050'); }
      arch(g, -9, -30, 18, 30, '#2a1a10'); R(g, -7, -24, 14, 24, '#4a2a18'); R(g, -1, -24, 1, 24, '#2a1a10');
      R(g, -6, wt + 6, 12, 12, '#f0c860'); R(g, -5, wt + 7, 10, 10, '#a03020'); disc(g, 0, wt + 11, 2.5, '#f0d8a8'); R(g, -1, wt + 7, 2, 1, '#ffe080');
      for (const x of [wl + 10, wr - 18]) { R(g, x, wt + 10, 8, 10, '#2a1a10'); R(g, x + 1, wt + 11, 6, 8, '#ffc860'); R(g, x + 4, wt + 11, 1, 8, '#2a1a10'); }
      poly(g, [wl - 12, wt + 2, wr + 12, wt + 2, wr + 2, rt, wl - 2, rt], '#4a6a7a');
      for (let i = 0; i < 9; i++) { const y = wt + 2 - (i * (wt + 2 - rt)) / 9; R(g, wl - 12 + i * 1.1, y, wr - wl + 24 - i * 2.2, 1, '#6a8a9a'); }
      R(g, wl - 2, rt, wr - wl + 4, 2, '#8aaaba');
      R(g, cx - 7, rt - 10, 14, 10, '#9a6a3c'); R(g, cx - 7, rt - 10, 14, 1, '#c89058');
      onion(g, cx, rt - 10, 18, 22, '#5a8a9a', '#a8d0d8', '#2e5a6a');
      for (let i = 0; i < 4; i++) R(g, cx - 7 + i * 4, rt - 28 + (i % 2), 1, 14, '#4a7a8a');
      crossL(g, cx, rt - 54, 22, '#f0c840', 2); R(g, cx - 4, rt - 40, 9, 1, '#f0c840');
      // campanita y leña
      R(g, wr + 14, -24, 2, 24, '#4e3220'); R(g, wr + 28, -24, 2, 24, '#4e3220'); R(g, wr + 12, -26, 20, 3, '#5a3a24'); poly(g, [wr + 19, -22, wr + 24, -22, wr + 25, -14, wr + 18, -14], '#c8a040');
      for (let i = 0; i < 4; i++) R(g, wl - 30, -4 - i * 4, 18, 4, i % 2 ? '#7a5232' : '#8a6040');
    },
    wanim(g, t) {
      // la campana se mece
      const s = Math.round(Math.sin(t * 0.05) * 2);
      R(g, u(22) + 21 + s, -14, 2, 2, '#8a6a20');
      // luciérnagas cerca de los árboles
      for (let i = 0; i < 12; i++) {
        const x = u(((i * 73) % 300) - 150) + Math.sin(t * 0.02 + i) * 14, y = u(-20 - ((i * 37) % 80)) + Math.cos(t * 0.027 + i * 2) * 8;
        if ((t + i * 17) % 90 < 60) { R(g, x, y, 1, 1, '#fff8a0'); g.globalAlpha = 0.3; R(g, x - 1, y - 1, 3, 3, '#f8f0a0'); g.globalAlpha = 1; }
      }
    },
    front(g, t) {
      rays(g, t, 560, -40, 6, 520, 0.11, '#fff4c8', Math.PI * 0.72);
      for (let i = 0; i < 14; i++) {
        const y = ((t * (0.4 + (i % 4) * 0.1) + i * 61) % 420) - 30, x = ((i * 97 + Math.sin(t * 0.02 + i) * 30 + t * 0.2) % 700) - 30;
        const c = ['#c8a030', '#a86a20', '#7aa040', '#d07a28'][i % 4];
        R(g, x, y, 2, 1, c); R(g, x + ((t >> 4) + i) % 2, y + 1, 1, 1, sh(c, -0.2));
      }
    },
  });

  // =====================================================================
  // 14) FORTALEZA DE SMEDEREVO — grande: torre con la cruz de ladrillo, montacargas de cadenas
  // =====================================================================
  const liftPath = (amp, w, ph) => (t) => [0, -amp + amp * Math.cos(t * w + ph)];
  function chainLift(cx) {
    return {
      x1: cx - 14, x2: cx + 14, y: -14, path: liftPath(36, 0.0125, cx < 0 ? 0 : Math.PI),
      draw(g, X1, X2, Y, t) {
        const top = u(-120);
        chain(g, X1 + 3, top, Y, t); chain(g, X2 - 4, top, Y, t);
        R(g, X1 - 1, Y - 1, X2 - X1 + 2, 9, '#140c10');
        R(g, X1, Y, X2 - X1, 7, '#7a5a3a'); R(g, X1, Y, X2 - X1, 1, '#b08a5a'); R(g, X1, Y + 6, X2 - X1, 1, '#3a2a1a');
        R(g, X1 + 2, Y + 2, X2 - X1 - 4, 2, '#5a5a66'); for (let x = X1 + 4; x < X2 - 2; x += 8) R(g, x, Y + 1, 2, 5, '#3a3a44');
      },
    };
  }
  def({
    id: 'smederevo', name: ['Fortaleza de Smederevo', 'Smederevo Fortress'], music: 'smederevo', big: true, minZ: 1.9,
    main: { x1: -170, x2: 170, depth: 30 },
    soft: [[-162, -120, -32], [120, 162, -32], [-38, 38, -72]],
    movers: [chainLift(-86), chainLift(86)],
    spawns: [-110, 110, -40, 40], camY: -44, camX: 110, camBottom: 60,
    blast: { l: -325, r: 325, t: -260, b: 140 }, respawn: { x: 0, y: -125 },
    outline: [22, 14, 16],
    sky(g) {
      PX.bands(g, 0, 0, 640, 280, ['#3a74c0', '#4a86cc', '#5c98d4', '#74aad8', '#8cbcdc', '#a8cce0', '#c4dce4', '#dce8e4']);
      R(g, 0, 280, 640, 80, '#dce8e4');
      glow(g, 140, 70, 70, '#fffbe8', 0.18, 4); disc(g, 140, 70, 16, '#fffbe8');
    },
    skyAnim(g, t) {
      for (let i = 0; i < 5; i++) { const x = ((t * (0.1 + i * 0.03) + i * 190) % 960) - 220; cloud(g, x, 26 + i * 24, 150 - i * 12, 26, ['#a8bcd4', '#e4ecf4', '#ffffff'], i + 11); }
      for (let i = 0; i < 4; i++) { const x = ((t * 0.4 + i * 160) % 760) - 60; bird(g, x, 100 + Math.sin(t * 0.05 + i) * 8 + i * 9, '#2a3a5a', (t >> 3) % 2); }
    },
    layers: lift([
      { p: 0.03, draw(g, B) { ridge(g, B, 238, 34, 7, '#6a8aa4', 16); ridge(g, B, 248, 18, 8, '#5a7a8a', 12); } },
      {
        // el Danubio
        p: 0.06, draw(g, B) {
          R(g, B.l, 250, B.r - B.l, 420, '#5a8aac');
          for (let y = 254; y < 300; y += 4) R(g, B.l, y, B.r - B.l, 1, y % 8 ? '#6a9abc' : '#4e7ea0');
          ridge(g, { l: B.l, r: B.r }, 252, 8, 9, '#4e7a4a', 8);
        },
        anim(g, t) {
          for (let i = 0; i < 20; i++) { const x = (i * 41 + t * 0.3) % 720 - 40, y = 258 + (i * 9) % 40; if ((t + i * 11) % 50 < 26) R(g, x, y, 4, 1, '#d8ecf8'); }
          for (let i = 0; i < 2; i++) {
            const x = ((t * (0.18 + i * 0.07) + i * 380) % 900) - 130, y = 268 + i * 16;
            poly(g, [x, y, x + 26, y, x + 22, y + 5, x + 4, y + 5], '#4a3020'); R(g, x + 12, y - 22, 1, 22, '#3a2a1a');
            poly(g, [x + 13, y - 21, x + 25, y - 6, x + 13, y - 4], '#e8dcc0'); R(g, x + 16, y - 16, 1, 5, '#a02020'); R(g, x + 14, y - 14, 5, 1, '#a02020');
          }
        },
      },
      {
        // las murallas triangulares y la iglesia de San Jorge al otro lado
        p: 0.12, draw(g, B) {
          R(g, B.l, 286, B.r - B.l, 420, '#6a7a4a');
          for (let x = B.l + 10; x < B.r; x += 78) {
            R(g, x, 236, 24, 54, '#a8946e'); bricks(g, x, 236, 24, 54, '#b4a07a', '#c4b08a', 8, 5);
            merlons(g, x - 2, x + 26, 236, 5, 3, 5, '#a8946e');
            R(g, x + 24, 258, 54, 30, '#9c8862'); bricks(g, x + 24, 258, 54, 30, '#a8946e', '#b8a47e', 10, 5); merlons(g, x + 24, x + 78, 258, 5, 4, 4, '#9c8862');
            R(g, x + 10, 250, 4, 8, '#2a2018');
          }
          // iglesia
          R(g, 430, 238, 46, 30, '#e8dcc4'); R(g, 430, 238, 46, 2, '#c8b89c'); arch(g, 448, 252, 10, 16, '#5a4a3a');
          R(g, 444, 222, 18, 16, '#e8dcc4'); S.dome(g, 453, 222, 10, '#9a5a3a', '#c8845a', '#6a3a22', true);
          crossL(g, 453, 200, 9, '#f0c840');
        },
      },
      { p: 0.2, anim(g, t) { g.globalAlpha = 0.15; for (let i = 0; i < 4; i++) { const x = ((t * (0.25 + i * 0.05) + i * 230) % 950) - 250; R(g, x, 318 + i * 8, 260, 5, '#ffffff'); } g.globalAlpha = 1; } },
    ], 62),
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      // la orilla: talud de piedra sobre el río
      poly(g, [X1 - 6, 4, X2 + 6, 4, X2 - 20, D + 100, X1 + 20, D + 100], '#7a6a52');
      bricks(g, X1 - 6, 4, W + 12, D + 30, '#86765c', '#9a8a6e', 16, 8);
      fadeDown(g, X1, D + 10, W, 90, '#2a3a4a');
      // patio empedrado
      R(g, X1 - 3, -3, W + 6, 6, '#a89880'); R(g, X1 - 3, -3, W + 6, 1, '#d0c4a8');
      for (let x = X1; x < X2; x += 10) R(g, x, 0, 1, 3, '#7a6a52');
      // murallas laterales con adarve (plataformas bajas) y torretas en las puntas
      for (const S2 of soft) {
        const { X1: a, X2: b, Y } = S2;
        if (Y !== u(-32)) continue;
        R(g, a, Y, b - a, -Y, '#9c8862'); bricks(g, a, Y, b - a, -Y, '#a8946e', '#bca882', 10, 6);
        merlons(g, a - 2, b + 2, Y, 7, 5, 7, '#a8946e');
        R(g, (a + b) / 2 - 7, -26, 14, 26, '#2a2018'); arch(g, (a + b) / 2 - 7, -26, 14, 26, '#2a2018');
        for (const sx of [a - 18, b + 4]) if (sx < X1 - 4 || sx > X2 - 14) { /* fuera del patio */ }
      }
      for (const sx of [X1 - 4, X2 - 20]) {
        R(g, sx, u(-50), 24, u(50), '#988460'); bricks(g, sx, u(-50), 24, u(50), '#a8946e', '#b8a47e', 8, 6);
        merlons(g, sx - 2, sx + 26, u(-50), 5, 3, 6, '#a8946e'); R(g, sx + 10, u(-40), 4, 10, '#2a2018');
      }
      // vigas de los montacargas
      for (const sgn of [-1, 1]) {
        const cx = u(86 * sgn), by = u(-120);
        R(g, cx - u(20), by - 6, u(40), 7, '#5a3e26'); R(g, cx - u(20), by - 6, u(40), 1, '#8a6a42');
        R(g, cx - 4, by - 14, 8, 8, '#4a3220'); disc(g, cx, by - 10, 5, '#6a4a2e'); R(g, cx - 1, by - 15, 2, 10, '#3a2618');
        const wx = u(sgn > 0 ? 40 : -40), ex = u(sgn > 0 ? 118 : -118);
        line(g, wx, u(-72), cx - u(18) * sgn, by - 2, '#5a3e26', 3); line(g, ex, u(-32), cx + u(18) * sgn, by - 2, '#5a3e26', 3);
      }
      // torre del homenaje (Jerina) con la cruz de ladrillo
      const kx1 = u(-38), kx2 = u(38), ky = u(-72);
      R(g, kx1, ky, kx2 - kx1, -ky, '#9a8460'); bricks(g, kx1, ky, kx2 - kx1, -ky, '#a8926c', '#bca680', 10, 6);
      for (let y = ky + 26; y < -8; y += 34) R(g, kx1, y, kx2 - kx1, 3, '#b04a30');
      R(g, kx1, ky, 6, -ky, '#7a6a4a'); R(g, kx2 - 6, ky, 6, -ky, '#7a6a4a');
      // la cruz y la inscripción en ladrillo rojo
      const ccx = 0, ccy = ky + 52;
      R(g, ccx - 5, ccy - 32, 10, 60, '#b8482c'); R(g, ccx - 22, ccy - 18, 44, 10, '#b8482c');
      R(g, ccx - 3, ccy - 30, 2, 56, '#d86a48'); R(g, ccx - 20, ccy - 16, 40, 2, '#d86a48');
      for (let i = 0; i < 6; i++) R(g, ccx - 34 + i * 12, ccy + 34, 8, 3, '#b8482c');
      arch(g, -12, -34, 24, 34, '#1e140e'); for (let i = 0; i < 5; i++) R(g, -12, -26 + i * 5, 24, 1, '#3a2a1a');
      for (const x of [kx1 + 12, kx2 - 18]) { R(g, x, ky + 20, 6, 14, '#1e140e'); R(g, x + 1, ky + 22, 4, 10, '#f0a850'); }
      merlons(g, kx1 - 3, kx2 + 3, ky, 9, 6, 9, '#a8926c'); R(g, kx1 - 3, ky - 2, kx2 - kx1 + 6, 3, '#c4b08a');
      R(g, 0, ky - 9 - 46, 1, 46, '#3a2a1a');
    },
    wanim(g, t) {
      banner(g, 0, u(-72) - 55, t, '#b01e24', '#f0f0f0', 0);
      banner(g, u(-141), u(-32) - 36, t, '#2a3a8a', '#f0c840', 1);
      banner(g, u(141), u(-32) - 36, t, '#b01e24', '#f0c840', 2);
      for (const x of [u(-60), u(60), u(-118), u(118)]) { R(g, x - 1, -16, 2, 6, '#3a2a1a'); flame(g, x, -16, t, 0.9, x); }
    },
  });

  // =====================================================================
  // 15) METEORA — grande: monasterio sobre la columna de roca, canastas colgantes
  // =====================================================================
  function basket(cx, ph) {
    return {
      x1: cx - 10, x2: cx + 10, y: -40, path: (t) => [0, 38 * Math.sin(t * 0.0115 + ph)],
      draw(g, X1, X2, Y, t) {
        const top = u(-128), mx = (X1 + X2) / 2;
        rope(g, mx, top, mx, Y - 22, '#c8a870');
        rope(g, mx, Y - 22, X1 + 1, Y, '#b89860'); rope(g, mx, Y - 22, X2 - 1, Y, '#b89860');
        R(g, X1 - 1, Y - 1, X2 - X1 + 2, 4, '#140c10');
        R(g, X1, Y, X2 - X1, 3, '#a08050'); R(g, X1, Y, X2 - X1, 1, '#d0b080');
        // la red
        g.globalAlpha = 0.85;
        for (let i = 0; i < 5; i++) { const y = Y + 3 + i * 3, w = (X2 - X1) * (1 - i * 0.14); for (let x = mx - w / 2; x < mx + w / 2; x += 3) R(g, x, y, 1, 3, '#8a6a40'); R(g, mx - w / 2, y, w, 1, '#8a6a40'); }
        g.globalAlpha = 1;
      },
    };
  }
  def({
    id: 'meteora', name: ['Meteora', 'Meteora'], music: 'meteora', big: true, minZ: 1.9,
    main: { x1: -94, x2: 94, depth: 40 },
    soft: [[-176, -134, -12], [134, 176, -12], [-66, -26, -46], [26, 66, -46], [-14, 14, -84]],
    movers: [basket(-114, 0), basket(114, Math.PI)],
    spawns: [-60, 60, -20, 20], camY: -40, camX: 105, camBottom: 60,
    blast: { l: -330, r: 330, t: -260, b: 140 }, respawn: { x: 0, y: -120 },
    outline: [26, 12, 20],
    sky(g) {
      PX.bands(g, 0, 0, 640, 300, ['#2a1a4a', '#4a2a5e', '#6e3a66', '#9a4a62', '#c4605a', '#e08458', '#f4a860', '#ffd07a']);
      R(g, 0, 300, 640, 60, '#ffd07a');
      glow(g, 330, 250, 150, '#ffe0a0', 0.22, 6);
      disc(g, 330, 250, 30, '#fff0c0'); disc(g, 330, 250, 22, '#fffae0');
      for (let i = 0; i < 5; i++) R(g, 290 + i * 4, 238 + i * 6, 80 - i * 8, 1, '#f8b870');
    },
    skyAnim(g, t) {
      g.globalAlpha = 0.55;
      for (let i = 0; i < 4; i++) { const x = ((t * (0.06 + i * 0.025) + i * 230) % 980) - 240; cloud(g, x, 40 + i * 30, 170, 18, ['#6a3a5a', '#b45a62', '#f09a72'], i + 21); }
      g.globalAlpha = 1;
    },
    layers: lift([
      {
        p: 0.03, draw(g, B) {
          ridge(g, B, 250, 40, 12, '#8a5a6a', 18);
          const r = PX.rng(33);
          for (let i = 0; i < 9; i++) {
            const x = B.l + 30 + i * ((B.r - B.l - 60) / 8) + (r() - 0.5) * 30, h = 70 + r() * 70, w = 22 + r() * 18;
            poly(g, [x - w / 2, 260, x - w * 0.42, 260 - h * 0.8, x - w * 0.2, 260 - h, x + w * 0.25, 260 - h, x + w * 0.45, 260 - h * 0.75, x + w / 2, 260], '#7a4e64');
            R(g, x - w * 0.18, 260 - h, w * 0.1, h, '#8a5c70');
            if (i % 2) { R(g, x - 6, 260 - h - 6, 12, 6, '#c89a9a'); R(g, x - 7, 260 - h - 8, 14, 2, '#9a4a4a'); crossL(g, x + 4, 260 - h - 16, 6, '#ffd890'); }
          }
          R(g, B.l, 258, B.r - B.l, 420, '#a07070');
        },
      },
      {
        p: 0.08, draw(g, B) {
          const r = PX.rng(47);
          for (const [x, h, w, mon] of [[40, 190, 70, 1], [150, 150, 56, 0], [480, 200, 80, 2], [600, 160, 60, 0], [-60, 170, 60, 0], [720, 180, 70, 1]]) {
            const by = 330;
            poly(g, [x - w / 2, by, x - w * 0.46, by - h * 0.7, x - w * 0.3, by - h, x + w * 0.3, by - h, x + w * 0.48, by - h * 0.6, x + w / 2, by], '#5a3a4c');
            R(g, x - w * 0.3, by - h, w * 0.18, h, '#6a4658');
            for (let k = 0; k < 6; k++) R(g, x - w * 0.4 + r() * w * 0.7, by - h + 10 + r() * h * 0.8, 6 + r() * 10, 2, '#4a2e3e');
            if (mon) {
              const ty = by - h;
              R(g, x - w * 0.28, ty - 14, w * 0.56, 14, '#e8d0b8'); R(g, x - w * 0.3, ty - 17, w * 0.6, 3, '#b0503e');
              windows(g, x - w * 0.24, ty - 11, 5, 1, 7, 0, 2, 3, '#e8d0b8', '#5a3a3a', 2, 1);
              R(g, x - 6, ty - 26, 12, 9, '#e8d0b8'); S.dome(g, x, ty - 26, 7, '#b0503e', '#d07a5e', '#7a3a2e', false); crossL(g, x, ty - 42, 8, '#ffd890');
              if (mon === 2) { R(g, x + w * 0.2, ty - 30, 8, 16, '#e8d0b8'); R(g, x + w * 0.2 - 1, ty - 32, 10, 2, '#b0503e'); }
            }
          }
        },
      },
      { p: 0.13, draw(g, B) { R(g, B.l, 318, B.r - B.l, 420, '#3a2434'); const r = PX.rng(51); for (let x = B.l; x < B.r; x += 4 + r() * 6) S.cypress(g, x, 322, 10 + r() * 14, '#2a1a28'); } },
      {
        p: 0.16, anim(g, t) {
          for (let i = 0; i < 3; i++) {
            const x = ((t * (0.3 + i * 0.1) + i * 260) % 900) - 120, y = 130 + i * 30 + Math.sin(t * 0.03 + i) * 12, f = Math.sin(t * 0.12 + i) > 0;
            R(g, x - 6, y - (f ? 2 : -1), 6, 1, '#2a1424'); R(g, x, y, 3, 2, '#2a1424'); R(g, x + 3, y - (f ? 2 : -1), 6, 1, '#2a1424');
          }
          g.globalAlpha = 0.25; for (let i = 0; i < 5; i++) { const x = ((t * (0.12 + i * 0.03) + i * 200) % 1000) - 250; R(g, x, 300 + i * 9, 280, 7, '#ffd8b0'); } g.globalAlpha = 1;
        },
      },
    ], 62),
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      // las columnas de roca (central y laterales)
      const pillar = (a, b, top, bot, seed) => {
        const r = PX.rng(seed), w = b - a;
        poly(g, [a - 4, top + 4, b + 4, top + 4, b + w * 0.12, top + (bot - top) * 0.45, b - w * 0.05, bot, a + w * 0.05, bot, a - w * 0.12, top + (bot - top) * 0.45], '#7a5a52');
        R(g, a + w * 0.12, top + 4, w * 0.12, bot - top, '#94706a');
        R(g, b - w * 0.18, top + 4, w * 0.14, bot - top, '#5e4440');
        for (let i = 0; i < 26; i++) { const y = top + 10 + r() * (bot - top - 20), x = a + r() * w; R(g, x, y, 8 + r() * 16, 2, '#5a403c'); R(g, x + 2, y - 1, 6, 1, '#a07c74'); }
        fadeDown(g, a - w * 0.2, top + (bot - top) * 0.35, w * 1.4, (bot - top) * 0.65, '#24141c');
      };
      pillar(X1, X2, 0, D + 260, 5);
      for (const S2 of soft) if (S2.Y === u(-12)) pillar(S2.X1, S2.X2, S2.Y, D + 260, S2.X1 & 255);
      for (const S2 of soft) if (S2.Y === u(-12)) { R(g, S2.X1 - 3, S2.Y - 2, S2.X2 - S2.X1 + 6, 5, '#6a8a4a'); R(g, S2.X1 - 3, S2.Y - 3, S2.X2 - S2.X1 + 6, 1, '#9ac06a'); }
      R(g, X1 - 4, -3, W + 8, 6, '#c8b090'); R(g, X1 - 4, -3, W + 8, 1, '#e8d8b8');
      // andamios de madera con los cabrestantes en las orillas
      for (const sgn of [-1, 1]) {
        const ex = u(88 * sgn), cx = u(114 * sgn), top = u(-128);
        for (const x of [ex - 8, ex + 6]) { R(g, x, top, 3, -top, '#5a3e2a'); R(g, x, top, 1, -top, '#8a6a4a'); }
        for (let y = top + 16; y < -10; y += 30) { line(g, ex - 7, y, ex + 7, y + 30, '#4a3220', 2); line(g, ex + 7, y, ex - 7, y + 30, '#4a3220', 2); }
        const bx = Math.min(ex - 12, cx - 10), bw = Math.abs(cx - ex) + 24;
        R(g, bx, top - 4, bw, 6, '#5a3e2a'); R(g, bx, top - 4, bw, 1, '#8a6a4a');
        line(g, ex, top + 30, cx - 6 * sgn, top + 2, '#4a3220', 2);
        poly(g, [ex - 12, top - 4, ex + 12, top - 4, ex, top - 18], '#9a4a3a');
        disc(g, cx, top + 5, 5, '#6a4a2e'); R(g, cx - 1, top, 2, 10, '#3a2618');
        disc(g, ex, top + 10, 4, '#6a4a2e'); R(g, ex - 5, top + 9, 10, 2, '#3a2618');
      }
      // el monasterio: celdas, refectorio y el katholikón con su cúpula
      for (const S2 of soft) {
        const { X1: a, X2: b, Y } = S2;
        if (Y !== u(-46)) continue;
        R(g, a, Y, b - a, -Y, '#e4ccb0'); R(g, a, Y + 8, b - a, 3, '#c8a888');
        for (let y = Y + 18; y < -10; y += 24) windows(g, a + 8, y, Math.floor((b - a - 10) / 18), 1, 18, 0, 5, 8, '#e4ccb0', '#3a2428', (a & 63) + y, 1);
        poly(g, [a - 6, Y + 2, b + 6, Y + 2, b - 4, Y - 10, a + 4, Y - 10], '#b4503e');
        for (let x = a; x < b; x += 5) R(g, x, Y - 8, 1, 10, '#8a3a2e');
        R(g, a - 6, Y, b - a + 12, 2, '#d8705a');
        // balcón de madera colgado
        R(g, a + 6, Y + 36, b - a - 12, 4, '#6a4a2e'); for (let x = a + 8; x < b - 6; x += 6) R(g, x, Y + 40, 1, 6, '#4a3220');
      }
      const kx1 = u(-24), kx2 = u(24), ky = u(-56);
      R(g, kx1, ky, kx2 - kx1, -ky, '#d8b898'); bricks(g, kx1, ky, kx2 - kx1, -ky, '#dcbc9c', '#ecd0b4', 10, 5);
      for (let y = ky + 10; y < -4; y += 14) R(g, kx1, y, kx2 - kx1, 2, '#b4503e');
      arch(g, -10, -30, 20, 30, '#2a1418'); R(g, -8, -22, 16, 22, '#5a2a22');
      R(g, -6, ky + 16, 12, 14, '#f0c860'); R(g, -5, ky + 17, 10, 12, '#7a2a24'); disc(g, 0, ky + 22, 3, '#f0d0a0');
      poly(g, [kx1 - 6, ky + 2, kx2 + 6, ky + 2, kx2 - 6, ky - 8, kx1 + 6, ky - 8], '#b4503e');
      const dy = u(-84);
      R(g, -18, ky - 8, 36, dy - ky + 12 + 8, '#e4ccb0');
      for (let i = 0; i < 4; i++) arch(g, -14 + i * 8, ky - 18, 4, 10, '#3a2428');
      S.dome(g, 0, dy + 4, 20, '#b4503e', '#d8785e', '#7a3424', true);
      crossL(g, 0, dy - 40, 22, '#ffd060', 2); R(g, -4, dy - 26, 9, 1, '#ffd060');
    },
    wanim(g, t) {
      // la lámpara del katholikón parpadea y el humo del incienso sube
      if ((t >> 4) % 5) R(g, -1, u(-56) + 30, 2, 2, '#ffe080');
      g.globalAlpha = 0.35;
      for (let i = 0; i < 5; i++) { const k = (t * 0.4 + i * 14) % 70; disc(g, u(-50) + Math.sin(k * 0.1 + i) * 4, u(-46) - 14 - k, 2 + k * 0.05, '#f0e8e0'); }
      g.globalAlpha = 1;
    },
    front(g, t) {
      g.globalAlpha = 0.18;
      for (let i = 0; i < 4; i++) { const x = ((t * (0.35 + i * 0.08) + i * 260) % 1000) - 260; R(g, x, 334 + i * 6, 300, 8, '#ffe0c0'); }
      g.globalAlpha = 1;
    },
  });

  // =====================================================================
  // 16) EL NAUFRAGIO DE SAN PABLO (Hch 27) — grande: la nave en la tormenta, rayos con aviso
  // =====================================================================
  const sway = (t) => Math.sin(t * 0.018);
  const HZ_BOLT = H.hb(0, 0, 'hF', 0, 0, 10, 14, 80, 48, 92, { fx: 'light' });
  const ZAP = { next: 420, warn: 0, x: 0, flash: 0, bolt: 0 };
  function yard(x1, x2, y, amp) {
    return {
      x1, x2, y, path: (t) => [amp * sway(t), 0],
      draw(g, X1, X2, Y) {
        R(g, X1 - 1, Y - 1, X2 - X1 + 2, 6, '#140c10');
        R(g, X1, Y, X2 - X1, 4, '#7a5432'); R(g, X1, Y, X2 - X1, 1, '#b07c4a');
        R(g, X1 - 2, Y + 1, 3, 3, '#4a3020'); R(g, X2 - 1, Y + 1, 3, 3, '#4a3020');
      },
    };
  }
  def({
    id: 'naufragio', name: ['El Naufragio de San Pablo', "St. Paul's Shipwreck"], music: 'naufragio', big: true, minZ: 1.9,
    main: { x1: -140, x2: 140, depth: 24 },
    soft: [[-138, -100, -22], [100, 138, -22]],
    movers: [yard(-56, -12, -62, 5), yard(12, 56, -62, 5), Object.assign(yard(-11, 11, -100, 8), {
      draw(g, X1, X2, Y) {
        R(g, X1 - 1, Y - 1, X2 - X1 + 2, 14, '#140c10');
        R(g, X1, Y, X2 - X1, 12, '#7a5432'); R(g, X1, Y, X2 - X1, 2, '#b07c4a');
        for (let x = X1 + 3; x < X2 - 1; x += 5) R(g, x, Y + 3, 1, 8, '#4a3020');
      },
    })],
    spawns: [-90, 90, -40, 40], camY: -42, camX: 100, camBottom: 60,
    blast: { l: -310, r: 310, t: -260, b: 130 }, respawn: { x: 0, y: -132 },
    outline: [10, 14, 18],
    reset() { Object.assign(ZAP, { next: 420, warn: 0, x: 0, flash: 0, bolt: 0 }); },
    tick(M, t) {
      if (ZAP.flash > 0) ZAP.flash--;
      if (ZAP.bolt > 0) ZAP.bolt--;
      if (M.phase !== 'play' || H.settings.hazards === false) return;
      if (ZAP.warn > 0) {
        if (ZAP.warn % 20 === 0) H.Audio.sfx('shield');
        if (--ZAP.warn === 0) {
          ZAP.bolt = 16; ZAP.flash = 10;
          M.shake(7);
          H.Audio.sfx('light'); H.Audio.sfx('hit', 1.6);
          M.fx.burst(ZAP.x, -2, '#e8f4ff', 1.6); M.fx.ring(ZAP.x, -4, '#bfe6ff', 12);
          for (const f of M.fighters) {
            if (!f.isAlive() || ['respawn', 'ko', 'out', 'ultra', 'locked'].includes(f.state) || f.invinc > 0 || f.intang > 0) continue;
            if (Math.abs(f.x - ZAP.x) < 11 && f.y > -150) M.applyHit(null, f, HZ_BOLT, f.x, f.y - 8, { x: ZAP.x, y: f.y - 30, F: Math.sign(f.x - ZAP.x) || 1, vx: 0 });
          }
        }
        return;
      }
      if (--ZAP.next <= 0) {
        const live = M.fighters.filter((f) => f.isAlive() && f.state !== 'respawn');
        const tg = live.length ? live[(Math.random() * live.length) | 0] : null;
        ZAP.x = H.clamp((tg ? tg.x : 0) + H.rand(-14, 14), -132, 132);
        ZAP.warn = 95; ZAP.next = 600 + Math.random() * 420;
      }
    },
    sky(g) {
      PX.bands(g, 0, 0, 640, 300, ['#0a1216', '#101c20', '#16262a', '#1e3232', '#283e3c', '#344a46', '#405650', '#4c625a']);
      R(g, 0, 300, 640, 60, '#4c625a');
    },
    skyAnim(g, t) {
      for (let i = 0; i < 6; i++) { const x = ((t * (0.25 + i * 0.06) + i * 170) % 1000) - 260; cloud(g, x, 6 + i * 20, 200, 30, ['#0a1214', '#1a2828', '#2a3a3a'], i + 41); }
      // relámpagos lejanos
      const k = t % 331;
      if (k < 8 || (k > 14 && k < 18)) {
        g.globalAlpha = 0.25; R(g, 0, 0, 640, 360, '#d8ecf0'); g.globalAlpha = 1;
        const r = PX.rng((t / 331) | 0), x0 = 80 + r() * 480;
        let x = x0, y = 0; g.fillStyle = '#f4fbff';
        while (y < 200) { const nx = x + (r() - 0.5) * 22, ny = y + 8 + r() * 12; line(g, x, y, nx, ny, '#f4fbff', 2); x = nx; y = ny; }
      }
    },
    layers: lift([
      {
        // Malta a lo lejos
        p: 0.03, draw(g, B) {
          poly(g, [B.l, 262, 40, 250, 120, 236, 180, 240, 230, 228, 300, 236, 330, 250, 360, 262], '#1e2c2a');
          R(g, 200, 222, 2, 8, '#2a3a36'); R(g, 197, 224, 8, 1, '#2a3a36');
          R(g, B.l, 258, B.r - B.l, 420, '#20383a');
        },
      },
      {
        p: 0.07, anim(g, t) {
          for (let k = 0; k < 3; k++) {
            const y0 = 262 + k * 14, c = ['#2a4446', '#2e4c4c', '#335454'][k], cf = ['#5a7a7a', '#6a8a88', '#7a9a96'][k];
            for (let x = -60; x < 700; x += 3) {
              const y = y0 + Math.sin(x * 0.03 + t * (0.03 + k * 0.012) + k * 2) * (3 + k * 2) + Math.sin(x * 0.011 - t * 0.02) * 4;
              R(g, x, y, 3, 200, c); if (Math.sin(x * 0.03 + t * (0.03 + k * 0.012) + k * 2) > 0.85) R(g, x, y, 3, 1, cf);
            }
          }
        },
      },
      {
        p: 0.14, anim(g, t) {
          for (let x = -100; x < 760; x += 3) {
            const s = Math.sin(x * 0.018 + t * 0.045), y = 316 + s * 10 + Math.sin(x * 0.05 - t * 0.03) * 3;
            R(g, x, y, 3, 200, '#1e3a3e'); if (s > 0.7) { R(g, x, y, 3, 2, '#a8c8c4'); if ((x + t) % 9 === 0) R(g, x, y - 3, 1, 2, '#e0f0ec'); }
          }
        },
      },
    ], 96),
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      // el casco: popa a la izquierda, proa a la derecha
      const wl = u(34);
      poly(g, [X1 - 18, -10, X2 + 34, -24, X2 + 14, 10, X2 - 10, wl, X1 + 20, wl, X1 - 8, 14], '#5a3a22');
      for (let y = 4; y < wl; y += 7) R(g, X1 - 4 + (y > 20 ? 14 : 0), y, W + 10 - (y > 20 ? 30 : 0), 2, '#3e2614');
      R(g, X1, 6, W, 3, '#8a5a32'); R(g, X1 - 10, 2, W + 30, 2, '#9a6a3a');
      for (let x = X1 + 20; x < X2 - 20; x += 26) { disc(g, x, 13, 3, '#24160c'); R(g, x - 1, 16, 2, 8, '#3e2614'); }
      // ojo de proa y espolón
      poly(g, [X2 + 34, -24, X2 + 56, -30, X2 + 30, -14], '#7a4e2c');
      disc(g, X2 - 4, 0, 5, '#f0e8d8'); disc(g, X2 - 4, 0, 2.5, '#203050');
      // cubierta
      R(g, X1 - 3, -3, W + 6, 5, '#a07848'); R(g, X1 - 3, -3, W + 6, 1, '#d0a870');
      for (let x = X1; x < X2; x += 12) R(g, x, -2, 1, 4, '#6a4a2a');
      // castillos de popa y proa
      for (const S2 of soft) {
        const { X1: a, X2: b, Y } = S2;
        R(g, a, Y, b - a, -Y, '#7a4e2c'); for (let y = Y + 4; y < 0; y += 6) R(g, a, y, b - a, 1, '#5a3a22');
        R(g, a - 2, Y - 2, b - a + 4, 3, '#a07848'); R(g, a - 2, Y - 2, b - a + 4, 1, '#d0a870');
        for (let x = a; x < b; x += 6) R(g, x, Y - 8, 2, 6, '#6a4a2a'); R(g, a, Y - 9, b - a, 2, '#8a6a42');
        R(g, (a < 0 ? b - 2 : a), Y, 2, -Y, '#5a3a22');
      }
      // timón de espadilla en la popa
      line(g, X1 - 6, u(-22), X1 - 30, wl + 10, '#4a3020', 5); poly(g, [X1 - 36, wl - 6, X1 - 24, wl - 8, X1 - 26, wl + 20, X1 - 38, wl + 18], '#5a3a22');
      // carga: sacos de trigo y ánforas (Hch 27:38)
      for (let i = 0; i < 3; i++) { R(g, u(-86) + i * 10, -10, 9, 8, '#c8b080'); R(g, u(-86) + i * 10, -10, 9, 1, '#e0d0a0'); }
      for (let i = 0; i < 3; i++) { const x = u(78) + i * 9; poly(g, [x, -2, x + 6, -2, x + 7, -10, x + 4, -16, x + 2, -16, x - 1, -10], '#b4603a'); R(g, x + 2, -18, 3, 2, '#8a4a2a'); }
    },
    wanim(g, t) {
      const s = sway(t), top = u(-118), mx = Math.round(u(8) * s);
      // mástil (oscila con la nave) y la vela con la cruz
      line(g, -1, 0, mx - 1, top, '#140c10', 6); line(g, 0, 0, mx, top, '#6a4428', 4); line(g, 1, 0, mx + 1, top, '#9a6a3a', 1);
      const yx = Math.round(u(5) * s), yy = u(-62), sx1 = u(-54) + yx, sx2 = u(54) + yx;
      const bil = Math.sin(t * 0.06) * 4 + 10;
      R(g, sx1, yy + 4, sx2 - sx1, 4, '#140c10');
      for (let x = sx1; x < sx2; x++) {
        const k = (x - sx1) / (sx2 - sx1), b = Math.sin(Math.PI * k) * bil, h = u(36) + b;
        R(g, x, yy + 5, 1, h, k < 0.05 || k > 0.95 ? '#8a7a5a' : (x & 7) ? '#e0d4b4' : '#c8bc9c');
        R(g, x, yy + 5 + h, 1, 1, '#140c10');
      }
      const ccx = Math.round((sx1 + sx2) / 2), ccy = yy + 5 + u(16);
      R(g, ccx - 5, ccy - 26, 10, 52 + bil * 0.6, '#b01e24'); R(g, ccx - 24, ccy - 10, 48, 10, '#b01e24');
      // jarcia
      rope(g, sx1, yy + 2, u(-138), -4, '#3a2a1a'); rope(g, sx2, yy + 2, u(138), -4, '#3a2a1a');
      rope(g, mx, top + 6, u(-120), u(-22) - 4, '#3a2a1a'); rope(g, mx, top + 6, u(150), -20, '#3a2a1a');
      // linterna en la popa
      R(g, u(-136), u(-22) - 18, 2, 16, '#3a2a1a'); R(g, u(-138), u(-22) - 24, 6, 7, '#140c10'); R(g, u(-137), u(-22) - 23, 4, 5, (t >> 3) % 6 ? '#ffc860' : '#ffe8a0');
      // aviso del rayo en cubierta
      if (ZAP.warn > 0) {
        const X = u(ZAP.x), a = 0.35 + 0.35 * Math.sin(t * 0.5);
        g.globalAlpha = a * 0.5; R(g, X - u(11), -600, u(22), 600, '#bfe6ff');
        g.globalAlpha = a; R(g, X - u(11), -4, u(22), 3, '#e8f6ff');
        for (let i = 0; i < 3; i++) { const yy2 = -10 - ((t * 2 + i * 20) % 60); R(g, X - 1 + Math.sin(t + i) * 8, yy2, 2, 4, '#e8f6ff'); }
        g.globalAlpha = 1;
      }
    },
    wfront(g, t) {
      if (ZAP.bolt > 0) {
        const X = u(ZAP.x), r = PX.rng(((t / 3) | 0) + 7);
        let x = X, y = -800;
        g.globalAlpha = Math.min(1, ZAP.bolt / 8);
        while (y < 0) { const nx = X + (r() - 0.5) * 30, ny = Math.min(0, y + 20 + r() * 30); line(g, x, y, nx, ny, '#7ab8ff', 8); line(g, x, y, nx, ny, '#ffffff', 3); x = nx; y = ny; }
        glow(g, X, -4, 30, '#e8f6ff', 0.6, 3);
        g.globalAlpha = 1;
      }
      // mar al frente, sobre la línea de flotación
      for (let x = -1400; x < 1400; x += 4) {
        const s = Math.sin(x * 0.012 + t * 0.05), y = u(30) + s * 7 + Math.sin(x * 0.04 - t * 0.04) * 3;
        R(g, x, y, 4, 220, '#183236'); if (s > 0.65) R(g, x, y, 4, 2, '#cfe6e2');
      }
      g.globalAlpha = 0.5;
      for (let x = -1400; x < 1400; x += 4) { const y = u(30) - 4 + Math.sin(x * 0.02 - t * 0.06) * 5; R(g, x, y, 4, 4, '#2e5254'); }
      g.globalAlpha = 1;
    },
    front(g, t) {
      if (ZAP.flash > 0) { g.globalAlpha = ZAP.flash / 14; R(g, 0, 0, 640, 360, '#f0f8ff'); g.globalAlpha = 1; }
      g.globalAlpha = 0.45;
      for (let i = 0; i < 90; i++) { const x = ((i * 53 + t * 5) % 760) - 60, y = ((i * 97 + t * 11) % 400) - 20; line(g, x, y, x - 4, y + 10, '#a8c4cc', 1); }
      g.globalAlpha = 1;
    },
  });
})();
