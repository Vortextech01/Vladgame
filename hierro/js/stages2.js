// Super Bible Bros — escenarios II: Poenari y Santa Sofía (grandes), la Guerra en el Cielo,
// el Campo de Kosovo y el Monte Athos. Mismo sistema de capas pixel-art que stages.js.
(function () {
  'use strict';
  const PX = H.PX, S = PX.S, def = H.defStage, Z = H.Z, TAU = Math.PI * 2;
  const { R, disc, poly, line, halfDisc, glow, dome, onion, cross3, crossL, cloud, pine, cypress, arch, flame, crispText, fadeDown, clipX, windows, speckle, u } = S;
  const sh = H.shade;

  // ---------- piezas comunes ----------
  function ridge(g, B, base, amp, seed, col, snow) {
    const r = PX.rng(seed);
    let pts = [B.l, base + 200];
    let x = B.l, y = base - amp * 0.5;
    while (x < B.r + 20) { pts.push(x, y); x += 10 + r() * 26; y = base - amp * (0.25 + r() * 0.75); }
    pts.push(B.r + 20, base + 200);
    poly(g, pts, col);
    if (snow) for (let i = 2; i < pts.length - 2; i += 2) { const px = pts[i], py = pts[i + 1]; if (py < base - amp * 0.7) poly(g, [px - 7, py + 6, px, py, px + 7, py + 6, px + 2, py + 4, px - 2, py + 5], snow); }
  }
  function merlons(g, x1, x2, y, w, gap, h, c) { for (let x = x1; x + w <= x2; x += w + gap) R(g, x, y - h, w, h, c); }
  function bricks(g, x, y, w, h, c1, c2, bw, bh) {
    bw = bw || 12; bh = bh || 6;
    clipX(g, x, w, () => { for (let yy = y; yy < y + h; yy += bh) for (let xx = x - ((yy / bh) % 2 ? bw / 2 : 0); xx < x + w; xx += bw) { R(g, xx + 1, yy + 1, bw - 2, bh - 2, c1); R(g, xx + 1, yy + 1, bw - 2, 1, c2); } });
  }
  function banner(g, x, y, t, c, cross, k) {
    k = k || 0;
    R(g, x, y, 1, 22, '#3a2a1a');
    for (let i = 0; i < 12; i++) { const w = Math.sin(t * 0.12 + i * 0.5 + k) * 1.2; R(g, x + 1 + i, y + 1 + w, 1, 9 - i * 0.25, i % 3 ? c : sh(c, -0.15)); }
    if (cross) { R(g, x + 5, y + 2 + Math.sin(t * 0.12 + 2.5 + k), 1, 6, cross); R(g, x + 3, y + 4 + Math.sin(t * 0.12 + 2.5 + k), 5, 1, cross); }
  }
  function bird(g, x, y, c, f) { R(g, x - 2, y - (f ? 1 : 0), 2, 1, c); R(g, x, y, 1, 1, c); R(g, x + 1, y - (f ? 1 : 0), 2, 1, c); }

  // =====================================================================
  // 8) FORTALEZA DE POENARI — grande: torres y adarves sobre la peña, de noche
  // =====================================================================
  def({
    id: 'poenari', name: ['Fortaleza de Poenari', 'Poenari Fortress'], music: 'poenari', big: true, minZ: 1.9,
    main: { x1: -168, x2: 168, depth: 30 },
    soft: [[-150, -108, -34], [-84, -44, -30], [44, 84, -30], [108, 150, -34], [-130, -88, -70], [88, 130, -70], [-26, 26, -56], [-16, 16, -92]],
    spawns: [-110, 110, -40, 40], camY: -40, camX: 110, camBottom: 60,
    blast: { l: -320, r: 320, t: -250, b: 140 }, respawn: { x: 0, y: -125 },
    outline: [18, 10, 20],
    sky(g) {
      PX.bands(g, 0, 0, 640, 280, ['#0e0616', '#170a22', '#22102c', '#341634', '#4a1c38', '#6a2638', '#8e3434', '#b04a30']);
      R(g, 0, 280, 640, 80, '#2a1422');
      glow(g, 470, 74, 70, '#f8d8c0', 0.1, 4);
      disc(g, 470, 74, 27, '#e8d4bc'); disc(g, 466, 70, 25, '#f8ead6');
      for (const [x, y, r] of [[462, 66, 4], [478, 80, 3], [470, 88, 2], [482, 64, 2]]) disc(g, x, y, r, '#e0ccb4');
    },
    skyAnim(g, t) {
      const r = PX.rng(31);
      for (let i = 0; i < 70; i++) { const x = r() * 640, y = r() * 150, ph = r() * 6; if (Math.sin(t * 0.04 + ph * 3) > 0) R(g, x, y, 1, 1, '#d8c8e8'); }
      g.globalAlpha = 0.35;
      for (let i = 0; i < 3; i++) { const x = ((t * (0.12 + i * 0.04) + i * 240) % 900) - 200; cloud(g, x, 40 + i * 22, 120, 16, ['#3a1a34', '#4a2240', '#5a2c4a'], i + 3); }
      g.globalAlpha = 1;
      for (let i = 0; i < 6; i++) { const x = ((t * 0.5 + i * 97) % 760) - 60, y = 90 + Math.sin(t * 0.05 + i) * 14 + i * 6; bird(g, x, y, '#120810', (t >> 3) % 2); }
    },
    layers: [
      { p: 0.03, draw(g, B) { ridge(g, B, 250, 90, 11, '#3a2440', '#c8b4cc'); } },
      { p: 0.08, draw(g, B) { ridge(g, B, 268, 60, 23, '#26142e'); const r = PX.rng(4); for (let x = B.l; x < B.r; x += 5 + r() * 5) pine(g, x, 276, 12 + r() * 10, '#1a0e22'); R(g, B.l, 274, B.r - B.l, 100, '#1a0e22'); } },
      {
        p: 0.14, draw(g, B) {
          // el valle del Argeș con su río y una aldea
          R(g, B.l, 286, B.r - B.l, 100, '#140a1a');
          for (let x = B.l; x < B.r; x += 2) R(g, x, 300 + Math.sin(x * 0.02) * 6, 2, 3, '#4a3a5a');
          windows(g, 60, 290, 14, 1, 9, 0, 2, 2, '#2a1a2a', '#ffb860', 5, 0.5);
          windows(g, 470, 294, 10, 1, 8, 0, 2, 2, '#2a1a2a', '#ffb860', 8, 0.5);
        },
      },
      { p: 0.22, anim(g, t) { g.globalAlpha = 0.18; for (let i = 0; i < 5; i++) { const x = ((t * 0.2 + i * 170) % 900) - 150; R(g, x, 296 + i * 6, 220, 5, '#d8b8c8'); } g.globalAlpha = 1; } },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      // la peña bajo la fortaleza
      poly(g, [X1 - 6, 4, X2 + 6, 4, X2 - 30, D + 90, X1 + 30, D + 90], '#3a2a34');
      for (let i = 0; i < 18; i++) { const x = X1 + (W * i) / 18; line(g, x, 10 + (i % 3) * 8, x + 18, D + 40 + (i % 4) * 10, '#2a1c26', 2); }
      fadeDown(g, X1 + 10, D + 30, W - 20, 50, '#120a12');
      // muros del patio
      R(g, X1, -2, W, 22, '#5a4a52');
      bricks(g, X1, 0, W, 20, '#665660', '#7a6a72');
      R(g, X1 - 3, -4, W + 6, 5, '#8e7e84'); R(g, X1 - 3, -4, W + 6, 1, '#b0a0a6');
      // torre del homenaje (central) con portón
      const kx1 = u(-26), kx2 = u(26), ky = u(-56), ty = u(-92);
      R(g, kx1, ky, kx2 - kx1, -ky, '#4e3e48'); bricks(g, kx1, ky, kx2 - kx1, -ky, '#58484e', '#6a5a62', 10, 6);
      R(g, u(-16), ty, u(32), ky - ty, '#4a3a44'); bricks(g, u(-16), ty, u(32), ky - ty, '#54444c', '#66565e', 10, 6);
      arch(g, -14, -38, 28, 38, '#120a10'); for (let i = 0; i < 4; i++) R(g, -14, -24 + i * 6, 28, 1, '#3a2a22');
      for (const x of [-40, 30]) { R(g, x, ky + 14, 4, 12, '#120a10'); R(g, x + 1, ky + 15, 2, 10, '#e8904a'); }
      R(g, -6, ty + 18, 4, 10, '#120a10'); R(g, -5, ty + 19, 2, 8, '#ffb860');
      merlons(g, kx1 - 2, kx2 + 2, ky, 8, 5, 7, '#5e4e58'); merlons(g, u(-16) - 2, u(16) + 2, ty, 7, 5, 7, '#5e4e58');
      // torres laterales y adarves de madera
      for (const S2 of soft) {
        const { X1: a, X2: b, Y } = S2;
        if (Y <= u(-60) && Y > u(-80)) {
          R(g, a, Y, b - a, -Y, '#4a3a44'); bricks(g, a, Y, b - a, -Y, '#54444c', '#685860', 10, 6);
          for (let k = 0; k < 3; k++) { R(g, (a + b) / 2 - 2, Y + 30 + k * 40, 4, 12, '#120a10'); }
          merlons(g, a - 2, b + 2, Y, 8, 6, 7, '#5e4e58');
          poly(g, [a - 3, Y - 7, (a + b) / 2, Y - 46, b + 3, Y - 7], '#5a1a24'); poly(g, [(a + b) / 2, Y - 46, b + 3, Y - 7, (a + b) / 2 + 4, Y - 7], '#3a0e18');
          crossL(g, (a + b) / 2, Y - 60, 13, '#e0b840');
        } else if (Y > u(-60) && Y < u(-20) && (a < u(-100) || b > u(100) || Math.abs(a + b) > u(60))) {
          R(g, a, Y, b - a, 5, '#6a4a32'); R(g, a, Y + 4, b - a, 1, '#3a2a1a');
          for (const x of [a + 6, b - 8]) { R(g, x, Y + 5, 3, -Y - 5, '#4a3020'); line(g, x + 1, Y + 14, x + (x < (a + b) / 2 ? 14 : -12), Y + 4, '#4a3020', 2); }
          for (let x = a; x < b; x += 6) R(g, x, Y - 5, 2, 5, '#5a3a24');
          R(g, a, Y - 6, b - a, 2, '#6a4a32');
        } else if (Y === u(-56) || Y === u(-92)) {
          // ya dibujadas en la torre central
        }
      }
      // almenas del muro exterior
      merlons(g, X1 - 3, X1 + 40, -4, 8, 6, 8, '#5e4e58'); merlons(g, X2 - 40, X2 + 3, -4, 8, 6, 8, '#5e4e58');
    },
    wanim(g, t) {
      for (const x of [u(-150), u(-60), u(60), u(150), u(-24), u(24)]) { R(g, x - 1, -18, 2, 5, '#3a2a1a'); flame(g, x, -18, t, 0.9, x); }
      banner(g, 0, u(-92) - 30, t, '#8a1420', '#e0b840', 0);
      banner(g, u(-109), u(-70) - 70, t, '#1a3a6a', '#e0b840', 1);
      banner(g, u(109), u(-70) - 70, t, '#8a1420', '#e0b840', 2);
    },
    front(g, t) {
      g.globalAlpha = 0.16;
      for (let i = 0; i < 4; i++) { const x = ((t * (0.3 + i * 0.1) + i * 200) % 900) - 200; R(g, x, 330 + i * 8, 260, 6, '#e8c8d8'); }
      g.globalAlpha = 1;
    },
  });

  // =====================================================================
  // 9) SANTA SOFÍA — grande: bajo la gran cúpula de oro, columnas y galerías
  // =====================================================================
  def({
    id: 'sofia', name: ['Santa Sofía', 'Hagia Sophia'], music: 'sofia', big: true, minZ: 1.95,
    main: { x1: -160, x2: 160, depth: 26 },
    soft: [[-150, -96, -46], [96, 150, -46], [-64, -24, -32], [24, 64, -32], [-34, 34, -78]],
    spawns: [-100, 100, -40, 40], camY: -42, camX: 100, camBottom: 60,
    blast: { l: -310, r: 310, t: -250, b: 130 }, respawn: { x: 0, y: -125 },
    outline: [26, 14, 8],
    sky(g) {
      PX.bands(g, 0, 0, 640, 360, ['#1a1008', '#2a1a0c', '#3a2610', '#4a3214', '#3a2812', '#2a1c0e'], true);
      // la gran cúpula de mosaico dorado
      halfDisc(g, 320, 196, 250, '#5a3e14');
      halfDisc(g, 320, 196, 236, '#a8782a');
      for (let r = 236; r > 40; r -= 14) halfDisc(g, 320, 196, r, r % 28 ? '#b8862e' : '#c89a38');
      for (let i = 0; i <= 40; i++) { const a = Math.PI + (i / 40) * Math.PI; line(g, 320 + Math.cos(a) * 60, 196 + Math.sin(a) * 60, 320 + Math.cos(a) * 236, 196 + Math.sin(a) * 236, '#8a6420', 1); }
      // anillo de ventanas en la base de la cúpula
      for (let i = 0; i < 20; i++) { const x = 92 + i * 24; arch(g, x, 168, 8, 22, '#fff4d0'); R(g, x + 1, 178, 6, 1, '#f0d890'); }
      R(g, 70, 190, 500, 6, '#6a4a1a'); R(g, 70, 190, 500, 1, '#d8b058');
      // medallón central con la Cruz
      disc(g, 320, 44, 36, '#c8a040'); disc(g, 320, 44, 32, '#1a3a7a'); disc(g, 320, 44, 30, '#24448a');
      crossL(g, 320, 22, 44, '#f0c850', 4); R(g, 318, 22, 4, 44, '#f0c850');
      // muros de mármol abajo
      R(g, 0, 196, 640, 164, '#6a6458');
      for (let x = 0; x < 640; x += 40) { R(g, x, 196, 38, 164, (x / 40) % 2 ? '#7a7466' : '#706a5e'); for (let k = 0; k < 6; k++) line(g, x + 4 + k * 6, 200, x + 10 + k * 4, 350, '#5e584e', 1); }
    },
    skyAnim(g, t) {
      g.globalAlpha = 0.09;
      for (let i = 0; i < 9; i++) { const x = 100 + i * 52 + Math.sin(t * 0.004 + i) * 6; poly(g, [x, 180, x + 10, 180, x + 70 + i * 4, 360, x + 30 + i * 4, 360], '#fff4c8'); }
      g.globalAlpha = 1;
    },
    layers: [
      {
        p: 0.05, draw(g, B) {
          // pechinas con serafines de seis alas
          for (const [x, d] of [[60, 1], [580, -1]]) {
            poly(g, [x - 70 * d, 200, x + 80 * d, 200, x, 330], '#4a3412');
            for (let k = 0; k < 3; k++) { poly(g, [x, 250, x - 24 + k * 16, 214 - k * 3, x - 14 + k * 16, 222], k % 2 ? '#c84a2a' : '#e8a040'); poly(g, [x, 254, x - 22 + k * 15, 286 + k * 2, x - 10 + k * 14, 280], k % 2 ? '#e8a040' : '#c84a2a'); }
            disc(g, x, 250, 6, '#e8c8a0'); R(g, x - 5, 243, 10, 2, '#f0c850');
          }
        },
      },
      {
        p: 0.12, draw(g, B) {
          // dos pisos de arcadas con columnas verdes y de pórfido
          R(g, B.l, 236, B.r - B.l, 140, '#4a4236');
          for (let x = B.l + 10; x < B.r; x += 30) { arch(g, x, 214, 22, 34, '#1e1810'); arch(g, x + 3, 248, 16, 30, '#2a2014'); R(g, x - 4, 214, 4, 70, x % 60 ? '#2e6a52' : '#7a2a2e'); R(g, x - 5, 212, 6, 3, '#d8b058'); }
          R(g, B.l, 244, B.r - B.l, 3, '#d8c8a0'); for (let x = B.l; x < B.r; x += 4) R(g, x, 238, 1, 6, '#c8b890');
        },
      },
      {
        p: 0.2, draw(g, B) {
          // grandes pilares y polycandela lejanos
          for (const x of [40, 600]) { R(g, x - 16, 180, 32, 200, '#5a5246'); R(g, x + 6, 180, 10, 200, '#4a4238'); R(g, x - 18, 178, 36, 5, '#c8a050'); }
        },
        anim(g, t) {
          for (const [x, y, r] of [[170, 214, 26], [470, 214, 26]]) {
            line(g, x, 120, x, y - 2, '#3a2a14', 1);
            for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, px = x + Math.cos(a) * r, py = y + Math.sin(a) * 4; R(g, px, py, 2, 2, '#8a6420'); if ((i + (t >> 4)) % 5) R(g, px, py - 2, 2, 2, '#ffd870'); }
            glow(g, x, y, 40, '#ffcc66', 0.08, 3);
          }
        },
      },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      // suelo de mármol con el omphalion
      R(g, X1, 0, W, D + 70, '#3a3228');
      R(g, X1, -3, W, 8, '#d8d0c0'); R(g, X1, -3, W, 1, '#f4ecdc'); R(g, X1, 4, W, 2, '#8a8270');
      for (let x = X1 + 8; x < X2 - 8; x += 22) { R(g, x, -2, 18, 5, (x / 22) % 2 ? '#b8b0a0' : '#c8c0b0'); R(g, x + 6, -1, 6, 3, (x / 22) % 3 ? '#6a2a2e' : '#2e6a52'); }
      for (const [r, c] of [[24, '#5a1a24'], [19, '#8a8270'], [14, '#2e6a52'], [9, '#c8c0b0'], [5, '#7a2a2e']]) R(g, -r, -3, r * 2, 6, c);
      bricks(g, X1, 6, W, D + 20, '#4a4034', '#5a5042', 16, 8);
      fadeDown(g, X1, D + 20, W, 50, '#140e08');
      // galerías laterales sostenidas por columnas
      for (const S2 of soft) {
        const { X1: a, X2: b, Y } = S2;
        if (Y === u(-46)) {
          for (const x of [a + 8, (a + b) / 2, b - 8]) { R(g, x - 3, Y + 6, 6, -Y - 6, '#2e6a52'); R(g, x - 1, Y + 6, 2, -Y - 6, '#4a8a6a'); R(g, x - 5, Y + 3, 10, 4, '#d8b058'); R(g, x - 5, -6, 10, 4, '#c8c0b0'); }
          R(g, a - 2, Y, b - a + 4, 5, '#d8d0c0'); R(g, a - 2, Y, b - a + 4, 1, '#f4ecdc');
          for (let x = a; x < b; x += 10) { R(g, x, Y - 10, 8, 10, '#c8c0b0'); R(g, x + 2, Y - 8, 4, 6, '#7a2a2e'); }
          R(g, a - 2, Y - 12, b - a + 4, 2, '#e8e0d0');
        } else if (Y === u(-32)) {
          // ambones de mármol
          R(g, a, Y, b - a, -Y, '#b8b0a0'); R(g, a, Y, b - a, 4, '#d8d0c0');
          for (let x = a + 4; x < b - 4; x += 12) { arch(g, x, Y + 10, 8, -Y - 12, '#8a8270'); }
          R(g, a, Y, b - a, 1, '#f4ecdc');
        } else {
          // el gran polycandelon: un aro de bronce colgado de cadenas
          const m = (a + b) / 2;
          for (const x of [a + 6, m, b - 6]) for (let y = Y - 3; y > Y - 150; y -= 4) R(g, x - 1, y, 2, 3, '#6a4a1a');
          R(g, a, Y, b - a, 5, '#8a6420'); R(g, a, Y, b - a, 1, '#d8a848'); R(g, a + 2, Y + 5, b - a - 4, 2, '#5a3e12');
          for (let x = a + 4; x < b; x += 9) { R(g, x, Y + 7, 3, 4, '#d8e8f0'); }
          crossL(g, m, Y + 9, 12, '#d8a848', 2);
        }
      }
    },
    wanim(g, t) {
      for (const S2 of this.plats) if (S2.soft && S2.y < -60) { const a = u(S2.x1), b = u(S2.x2); for (let x = a + 4; x < b; x += 9) flame(g, x + 1, u(S2.y) - 1, t, 0.6, x); glow(g, (a + b) / 2, u(S2.y), 60, '#ffcc66', 0.06, 3); }
    },
    front(g, t) {
      for (let i = 0; i < 40; i++) { const x = (i * 97 + Math.sin(t * 0.01 + i) * 20) % 640, y = (i * 53 + t * 0.08 * (1 + (i % 3))) % 360; R(g, x, 360 - y, 1, 1, '#ffe8a8'); }
    },
  });

  // =====================================================================
  // 10) LA GUERRA EN EL CIELO — Apocalipsis 12: el dragón y los ejércitos de ángeles
  // =====================================================================
  def({
    id: 'guerra', name: ['La Guerra en el Cielo', 'The War in Heaven'], music: 'guerra',
    main: { x1: -78, x2: 78, depth: 20 },
    soft: [[-62, -28, -34], [28, 62, -34], [-18, 18, -64]],
    spawns: [-48, 48, -16, 16],
    outline: [34, 8, 16],
    sky(g) {
      PX.bands(g, 0, 0, 640, 360, ['#14040c', '#260810', '#3e0e14', '#5c1616', '#842416', '#ac3c18', '#d46424', '#ec9434', '#f8c054']);
      glow(g, 320, 0, 170, '#fff0c0', 0.12, 5);
    },
    skyAnim(g, t) {
      g.globalAlpha = 0.16;
      for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.16 + Math.sin(t * 0.01) * 0.04; poly(g, [320, -10, 320 + Math.cos(a - 0.03) * 520, -10 - Math.sin(a - 0.03) * -520, 320 + Math.cos(a + 0.03) * 520, -10 - Math.sin(a + 0.03) * -520], '#fff4c8'); }
      g.globalAlpha = 1;
      // estrellas que caen (Ap 12:4)
      for (let i = 0; i < 6; i++) { const k = ((t * 0.7 + i * 61) % 240) / 240, x = 60 + i * 100 + k * 60, y = k * 260; line(g, x, y, x - 10, y - 14, '#fff0b0', 1); R(g, x, y, 2, 2, '#ffffff'); }
      if (t % 300 < 6) { g.globalAlpha = 0.25; R(g, 0, 0, 640, 360, '#fff8e0'); g.globalAlpha = 1; }
    },
    layers: [
      {
        p: 0.03, draw(g, B) {
          // el gran dragón rojo de siete cabezas
          const pts = [];
          for (let i = 0; i <= 60; i++) { const k = i / 60; pts.push([40 + k * 560, 150 + Math.sin(k * 9) * 38 + Math.sin(k * 3.1) * 20]); }
          for (let i = 0; i < pts.length - 1; i++) { const w = 4 + Math.sin((i / 60) * Math.PI) * 16; line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], '#3e0810', w); }
          for (let i = 0; i < pts.length - 1; i += 2) R(g, pts[i][0] - 2, pts[i][1] - 6, 3, 3, '#6a1218');
          // alas
          poly(g, [300, 150, 200, 40, 250, 70, 180, 60, 270, 120], '#34060c'); poly(g, [340, 150, 450, 30, 410, 72, 480, 60, 380, 120], '#34060c');
          // siete cuellos y cabezas con coronas
          for (let h = 0; h < 7; h++) {
            const x0 = 470 + h * 6, y0 = 160, x1 = 470 + (h - 3) * 26, y1 = 80 + Math.abs(h - 3) * 10;
            line(g, x0, y0, x1, y1, '#3e0810', 6);
            poly(g, [x1 - 8, y1, x1 + 6, y1 - 4, x1 + 12, y1 + 2, x1 + 2, y1 + 6], '#4e0a12');
            R(g, x1 + 4, y1 - 2, 2, 1, '#ffb030'); R(g, x1 - 4, y1 - 8, 8, 2, '#c8a040'); for (let k = 0; k < 3; k++) R(g, x1 - 4 + k * 3, y1 - 10, 1, 2, '#c8a040');
          }
        },
      },
      { p: 0.08, draw(g, B) { const r = PX.rng(6); for (let x = B.l; x < B.r; x += 60 + r() * 40) cloud(g, x, 200 + r() * 40, 140, 34, ['#4a1418', '#6a2420', '#c86a30'], (x | 0) + 9); } },
      {
        p: 0.14, anim(g, t) {
          // las huestes de ángeles contra los demonios
          for (let i = 0; i < 26; i++) {
            const bx = (i * 47) % 640, by = 70 + ((i * 29) % 120), x = bx + Math.sin(t * 0.03 + i) * 16, y = by + Math.cos(t * 0.04 + i * 2) * 8;
            if (i % 3) { R(g, x - 3, y, 2, 1, '#fff4d8'); R(g, x + 2, y, 2, 1, '#fff4d8'); R(g, x - 1, y, 2, 3, '#ffffff'); R(g, x - 1, y - 2, 2, 1, '#ffd860'); }
            else { R(g, x - 1, y, 3, 3, '#1a0610'); R(g, x - 3, y - 1, 2, 1, '#1a0610'); R(g, x + 2, y - 1, 2, 1, '#1a0610'); }
            if ((t + i * 13) % 90 < 3) R(g, x - 2, y - 2, 5, 5, '#ffffff');
          }
        },
      },
      { p: 0.24, draw(g, B) { const r = PX.rng(14); for (let x = B.l; x < B.r; x += 50 + r() * 30) cloud(g, x, 286 + r() * 30, 120, 30, ['#a84a28', '#d8783a', '#f4b45a'], (x | 0) + 3); R(g, B.l, 318, B.r - B.l, 80, '#d8783a'); } },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      // isla flotante: roca con grietas de luz
      poly(g, [X1 - 4, 0, X2 + 4, 0, X2 - 10, 24, X2 - 40, 60, 20, 110, -30, 80, X1 + 30, 50, X1 + 6, 22], '#3a2a30');
      poly(g, [X1 + 10, 10, 0, 10, 10, 90, -30, 76, X1 + 30, 46], '#2a1c22');
      for (const [x0, y0, x1, y1] of [[-40, 10, -20, 50], [-20, 50, 0, 70], [30, 12, 20, 44], [20, 44, 36, 66], [60, 8, 50, 30]]) line(g, x0 * 2, y0, x1 * 2, y1, '#ffb040', 1);
      // losa de mármol y oro con columnas rotas
      R(g, X1, -4, W, 8, '#e8e0d4'); R(g, X1, -4, W, 1, '#ffffff'); R(g, X1, 3, W, 2, '#c8a040');
      for (let x = X1 + 10; x < X2 - 10; x += 30) { R(g, x, 4, 2, 4, '#c8a040'); }
      for (const [x, h] of [[X1 + 8, 26], [X1 + 22, 14], [X2 - 26, 22], [X2 - 12, 34]]) { R(g, x, -4 - h, 8, h, '#e8e0d4'); R(g, x + 5, -4 - h, 3, h, '#c8c0b4'); R(g, x - 1, -6 - h, 10, 3, '#d8b058'); poly(g, [x, -4 - h, x + 3, -8 - h, x + 8, -4 - h], '#e8e0d4'); }
      for (const S2 of soft) {
        const { X1: a, X2: b, Y } = S2;
        cloud(g, a - 6, Y - 6, b - a + 12, 16, ['#e0b070', '#f8e0b0', '#ffffff'], a + 99);
        R(g, a, Y, b - a, 2, '#f0c850');
        if (b - a < u(40)) { crossL(g, (a + b) / 2, Y - 26, 22, '#f0c850', 2); }
      }
    },
    wanim(g, t) {
      for (let i = 0; i < 8; i++) { const x = u(-70) + i * u(20), y = u(30) + Math.sin(t * 0.05 + i) * 6 + i * 3; R(g, x, y, 4, 3, '#3a2a30'); R(g, x, y, 4, 1, '#5a4048'); }
      glow(g, 0, u(-90), 30, '#fff4c8', 0.08 + 0.04 * Math.sin(t * 0.06), 3);
    },
    front(g, t) { for (let i = 0; i < 40; i++) { const x = ((i * 137 + t * (0.3 + (i % 3) * 0.2)) % 700) - 30, y = 360 - ((i * 71 + t * (0.5 + (i % 4) * 0.2)) % 400); R(g, x, y, 1, 1, i % 2 ? '#ffb040' : '#ffe070'); } },
  });

  // =====================================================================
  // 11) CAMPO DE KOSOVO — peonías rojas, Gračanica y el atardecer de 1389
  // =====================================================================
  def({
    id: 'kosovo', name: ['Campo de Kosovo', 'Field of Kosovo'], music: 'kosovo',
    main: { x1: -84, x2: 84, depth: 24 },
    soft: [[-62, -26, -32], [26, 62, -32]],
    spawns: [-50, 50, -18, 18],
    outline: [26, 12, 22],
    sky(g) {
      PX.bands(g, 0, 0, 640, 250, ['#241838', '#3e2048', '#5e2a4e', '#843450', '#ac4a4a', '#d0683e', '#e8903c', '#f6be58']);
      R(g, 0, 250, 640, 110, '#5a3040');
      halfDisc(g, 320, 236, 32, '#ffe090'); glow(g, 320, 230, 90, '#ffc860', 0.12, 4);
    },
    skyAnim(g, t) {
      g.globalAlpha = 0.6;
      for (let i = 0; i < 4; i++) { const x = ((t * (0.08 + i * 0.03) + i * 180) % 900) - 150; cloud(g, x, 60 + i * 30, 140, 18, ['#8a3a4a', '#c8604a', '#f0a060'], i + 21); }
      g.globalAlpha = 1;
      // mirlos (kos) en bandada
      for (let i = 0; i < 14; i++) { const x = ((t * 0.6 + i * 23) % 800) - 80, y = 120 + Math.sin(t * 0.03 + i * 0.7) * 12 + (i % 4) * 6; bird(g, x, y, '#1a0e18', ((t >> 3) + i) % 2); }
    },
    layers: [
      { p: 0.03, draw(g, B) { ridge(g, B, 248, 34, 41, '#6a3a5a'); ridge(g, B, 256, 22, 43, '#5a2e4c'); } },
      {
        p: 0.09, draw(g, B) {
          // Gračanica sobre la colina: muros de franjas de ladrillo y piedra, cinco cúpulas
          poly(g, [140, 260, 230, 226, 320, 218, 410, 226, 500, 260], '#4a2a40');
          const x = 320, base = 222;
          for (let y = 0; y < 30; y++) R(g, x - 40, base - y, 80, 1, y % 4 < 2 ? '#c88a5a' : '#e8d4b0');
          poly(g, [x - 44, base - 30, x, base - 44, x + 44, base - 30], '#7a3a2a');
          for (const [dx, h, w] of [[-26, 46, 10], [26, 46, 10], [-14, 54, 10], [14, 54, 10], [0, 70, 14]]) {
            for (let y = 0; y < h - 20; y++) R(g, x + dx - w / 2, base - 30 - y, w, 1, y % 4 < 2 ? '#c88a5a' : '#e8d4b0');
            halfDisc(g, x + dx, base - 10 - h, w / 2 + 1, '#6a4a3a'); crossL(g, x + dx, base - 26 - h, 8, '#e0b840');
          }
          for (const cx of [250, 270, 380, 400]) cypress(g, cx, 236, 26, '#1a2a1e', '#2a3a2a');
        },
      },
      {
        p: 0.16, draw(g, B) {
          R(g, B.l, 262, B.r - B.l, 120, '#3a3a24');
          const r = PX.rng(8);
          for (let x = B.l; x < B.r; x += 26 + r() * 30) { poly(g, [x, 266, x + 9, 254, x + 18, 266], r() < 0.5 ? '#e8dcc0' : '#c8b890'); }
          for (let x = B.l + 10; x < B.r; x += 60) { R(g, x, 236, 1, 30, '#2a1a12'); R(g, x + 1, 237, 9, 6, (x / 60) % 2 ? '#b8202a' : '#f2efe6'); R(g, x + 5, 237, 1, 6, (x / 60) % 2 ? '#f2efe6' : '#b8202a'); R(g, x + 2, 239, 7, 1, (x / 60) % 2 ? '#f2efe6' : '#b8202a'); }
          for (let x = B.l; x < B.r; x += 4) R(g, x, 250 + (x % 7), 1, 12, '#2a1a12');
        },
      },
      {
        p: 0.28, draw(g, B) {
          // el campo de peonías
          R(g, B.l, 290, B.r - B.l, 120, '#3a5a24');
          const r = PX.rng(12);
          for (let i = 0; i < 900; i++) { const x = B.l + r() * (B.r - B.l), y = 292 + r() * 80; R(g, x, y, 2, 2, r() < 0.8 ? '#c8202a' : '#e84a5a'); R(g, x, y + 2, 1, 1, '#2a4a1a'); }
        },
        anim(g, t) { for (let i = 0; i < 30; i++) { const x = ((i * 53 + t * 0.6) % 700) - 30, y = 280 + ((i * 17) % 50) + Math.sin(t * 0.05 + i) * 4; R(g, x, y, 1, 1, '#e84a5a'); } },
      },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      // la colina de tierra con hierba y peonías
      poly(g, [X1 - 4, 0, X2 + 4, 0, X2 - 6, D + 30, X1 + 6, D + 30], '#5a3a26');
      const r = PX.rng(7);
      for (let i = 0; i < 60; i++) { const x = X1 + r() * W, y = 10 + r() * (D + 10); disc(g, x, y, 1 + r() * 2, r() < 0.5 ? '#6a4a32' : '#4a2e1e'); }
      for (let i = 0; i < 10; i++) { const x = X1 + 10 + r() * (W - 20); line(g, x, 6, x + (r() - 0.5) * 20, 24 + r() * 20, '#3a2414', 1); }
      fadeDown(g, X1 + 6, D + 10, W - 12, 40, '#1a0e0e');
      R(g, X1 - 3, -3, W + 6, 7, '#4a7a2a'); R(g, X1 - 3, -3, W + 6, 1, '#6a9a3a');
      for (let x = X1; x < X2; x += 3) R(g, x, -5 - (x % 3), 1, 3, '#5a8a32');
      for (let x = X1 + 2; x < X2; x += 5 + r() * 6) { R(g, x, -7, 3, 3, '#c8202a'); R(g, x + 1, -8, 1, 1, '#e84a5a'); R(g, x + 1, -4, 1, 3, '#2a5a1a'); }
      for (const S2 of soft) {
        const { X1: a, X2: b, Y } = S2;
        R(g, a, Y, b - a, 5, '#7a5432'); R(g, a, Y, b - a, 1, '#a07a4a'); R(g, a, Y + 4, b - a, 1, '#3a2a1a');
        for (const x of [a + 5, b - 7]) { R(g, x, Y + 5, 3, -Y - 5, '#5a3a22'); }
        line(g, a + 6, Y + 6, b - 8, -4, '#4a3020', 2); line(g, b - 6, Y + 6, a + 8, -4, '#4a3020', 2);
      }
    },
    wanim(g, t) {
      for (const S2 of this.plats) if (S2.soft) { const a = u(S2.x1), b = u(S2.x2); banner(g, a + 2, u(S2.y) - 22, t, '#b8202a', '#f2efe6', a); banner(g, b - 14, u(S2.y) - 22, t, '#f2efe6', '#b8202a', b); }
    },
    front(g, t) { for (let i = 0; i < 24; i++) { const x = ((i * 89 + t * (0.8 + (i % 3) * 0.3)) % 720) - 40, y = ((i * 47) % 300) + Math.sin(t * 0.04 + i) * 10; R(g, x, y, 2, 1, i % 2 ? '#d8202a' : '#f05060'); } },
  });

  // =====================================================================
  // 12) MONTE ATHOS — Simonopetra sobre la peña, balcones de madera y el Egeo al alba
  // =====================================================================
  def({
    id: 'athos', name: ['Monte Athos', 'Mount Athos'], music: 'athos2',
    main: { x1: -86, x2: 86, depth: 30 },
    soft: [[-70, -34, -36], [34, 70, -36], [-22, 22, -70]],
    spawns: [-52, 52, -18, 18],
    outline: [22, 16, 28],
    sky(g) {
      PX.bands(g, 0, 0, 640, 250, ['#2a3a6a', '#3e4e82', '#5e6a98', '#8a7ea6', '#c08ca0', '#e4a690', '#f6c690', '#fde4b0']);
      R(g, 0, 250, 640, 110, '#3a6a98');
      glow(g, 170, 236, 80, '#fff0c0', 0.16, 4); halfDisc(g, 170, 246, 18, '#fff4d0');
    },
    skyAnim(g, t) {
      for (let i = 0; i < 8; i++) { const x = ((t * 0.3 + i * 90) % 760) - 60, y = 100 + Math.sin(t * 0.04 + i) * 10 + (i % 3) * 14; bird(g, x, y, '#f4f4f0', ((t >> 4) + i) % 2); }
    },
    layers: [
      {
        p: 0.03, draw(g, B) {
          // la cumbre de mármol del Athos con su capilla
          poly(g, [300, 250, 470, 60, 520, 90, 640, 250], '#8a8ab0'); poly(g, [470, 60, 520, 90, 560, 170, 500, 120], '#b8b8d0');
          poly(g, [458, 80, 470, 60, 482, 78, 474, 86], '#f4f4f8');
          R(g, 467, 54, 6, 6, '#f8f0e0'); crossL(g, 470, 46, 8, '#e0b840');
          cloud(g, 400, 116, 180, 22, ['#d8c0c8', '#f0dcd8', '#ffffff'], 77);
        },
      },
      {
        p: 0.07, draw(g, B) {
          R(g, B.l, 250, B.r - B.l, 140, '#3e70a0');
          for (let x = B.l; x < B.r; x += 3) R(g, x, 254 + ((x * 7) % 20), 2, 1, '#5a8ab8');
          for (let i = 0; i < 40; i++) R(g, 140 + ((i * 13) % 70), 252 + i * 2, 6 + (i % 4) * 3, 1, '#fff0c0');
          ridge(g, { l: 0, r: 120 }, 254, 10, 5, '#5a6a8a');
        },
      },
      {
        p: 0.13, draw(g, B) {
          // Simonopetra: pisos de balcones de madera sobre la roca
          poly(g, [430, 380, 450, 220, 470, 196, 540, 190, 566, 210, 590, 380], '#7a6a5a');
          poly(g, [540, 190, 566, 210, 590, 380, 530, 380], '#5a4e42');
          R(g, 456, 120, 110, 80, '#e8dcc8'); R(g, 530, 120, 36, 80, '#c8bca8');
          for (let k = 0; k < 4; k++) { R(g, 450, 130 + k * 18, 122, 3, '#7a3a1e'); R(g, 450, 133 + k * 18, 122, 1, '#4a2410'); for (let x = 452; x < 570; x += 6) R(g, x, 126 + k * 18, 1, 4, '#5a2a14'); }
          windows(g, 462, 138, 12, 3, 9, 18, 3, 4, '#3a2a1e', '#ffd890', 17, 0.3);
          poly(g, [452, 120, 510, 104, 570, 120], '#9a4a2a');
          R(g, 494, 86, 12, 20, '#e8dcc8'); poly(g, [492, 86, 500, 74, 508, 86], '#9a4a2a'); crossL(g, 500, 64, 10, '#e0b840');
        },
      },
      {
        p: 0.22, draw(g, B) { const r = PX.rng(19); for (let x = B.l; x < B.r; x += 40 + r() * 60) { if (x > 120 && x < 520) continue; cypress(g, x, 300, 40 + r() * 20, '#1e3a2a', '#2a4a34'); } R(g, B.l, 300, B.r - B.l, 80, '#4a5a3a'); },
        anim(g, t) { const x = 80 + ((t * 0.08) % 500), y = 268 + Math.sin(t * 0.05) * 1.5; poly(g, [x - 10, y, x + 10, y, x + 7, y + 4, x - 7, y + 4], '#e8dcc8'); R(g, x - 10, y + 2, 20, 1, '#2a4a8a'); R(g, x, y - 12, 1, 12, '#5a3a22'); poly(g, [x + 1, y - 11, x + 8, y - 4, x + 1, y - 3], '#f8f4ea'); },
      },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      // la terraza de piedra sobre el acantilado
      poly(g, [X1 - 4, 0, X2 + 4, 0, X2 - 8, D + 60, X1 + 14, D + 60], '#7a6a5a');
      for (let y = 8; y < D + 50; y += 9) { R(g, X1 + 4 + (y % 5), y, W - 10, 1, '#6a5a4c'); }
      fadeDown(g, X1 + 10, D + 20, W - 20, 50, '#2a3a5a');
      R(g, X1 - 2, -3, W + 4, 6, '#d8ccb4'); R(g, X1 - 2, -3, W + 4, 1, '#f4ecdc');
      for (let x = X1; x < X2; x += 14) R(g, x, -2, 1, 4, '#a89c88');
      for (const S2 of soft) {
        const { X1: a, X2: b, Y } = S2;
        if (Y === u(-70)) {
          // espadaña con su campana
          R(g, a + 4, Y, b - a - 8, -Y, '#e8dcc8'); R(g, b - 14, Y, 10, -Y, '#c8bca8');
          for (let y = Y + 6; y < -2; y += 7) { R(g, a + 4, y, b - a - 8, 1, '#d2c4ac'); for (let x = a + 6 + ((y >> 2) % 2) * 6; x < b - 6; x += 12) R(g, x, y - 6, 1, 6, '#d8ccb6'); }
          R(g, a + 4, Y, 2, -Y, '#f8f0e0');
          arch(g, (a + b) / 2 - 7, -26, 14, 26, '#4a2a18'); R(g, (a + b) / 2 - 1, -24, 1, 24, '#2a160c');
          R(g, (a + b) / 2 - 16, Y + 44, 32, 30, '#c8a040'); R(g, (a + b) / 2 - 14, Y + 46, 28, 26, '#8a2a1e'); crossL(g, (a + b) / 2, Y + 52, 14, '#f0d070');
          arch(g, (a + b) / 2 - 8, Y + 10, 16, 22, '#2a2a3a');
          R(g, a, Y - 2, b - a, 5, '#d8ccb4'); poly(g, [a - 2, Y - 2, (a + b) / 2, Y - 18, b + 2, Y - 2], '#9a4a2a');
          crossL(g, (a + b) / 2, Y - 32, 14, '#e0b840');
        } else {
          // balcones de madera con ménsulas
          R(g, a, Y, b - a, 5, '#8a4a24'); R(g, a, Y, b - a, 1, '#b8703a'); R(g, a, Y + 4, b - a, 1, '#4a2410');
          for (let x = a + 4; x < b; x += 14) line(g, x, Y + 5, x + (x < (a + b) / 2 ? 10 : -10), Y + 20, '#5a2a14', 2);
          for (let x = a; x <= b; x += 5) R(g, x, Y - 8, 1, 8, '#6a3418');
          R(g, a, Y - 9, b - a + 1, 2, '#8a4a24');
          R(g, a + 6, Y + 5, b - a - 12, -Y - 5, '#e8dcc8');
          for (let y = Y + 10; y < -2; y += 7) R(g, a + 6, y, b - a - 12, 1, '#d6c8b0');
          const sh = a < 0 ? b - 14 : a + 6; R(g, sh, Y + 5, 8, -Y - 5, '#c4b69e');
          windows(g, a + 10, Y + 14, 4, 2, 12, 16, 3, 5, '#3a2a1e', '#ffd890', a, 0.4);
          // tejadillo de teja bajo el balcón y una parra
          for (let x = a + 4; x < b - 4; x += 4) R(g, x, Y + 6, 3, 3, (x >> 2) % 2 ? '#a8502a' : '#8a3a1e');
          for (let k = 0; k < 18; k++) R(g, (a < 0 ? a + 8 : b - 12) + Math.round(Math.sin(k * 1.7) * 3), Y + 10 + k * 3, 3, 2, k % 3 ? '#3a6a2a' : '#5a8a3a');
        }
      }
    },
    wanim(g, t) {
      const S2 = this.plats.find((p) => p.soft && p.y < -60);
      if (S2) { const m = u((S2.x1 + S2.x2) / 2), Y = u(S2.y), a = Math.sin(t * 0.05) * 0.4; const bx = m + Math.sin(a) * 4; R(g, m - 1, Y + 10, 2, 3, '#3a3020'); poly(g, [bx - 5, Y + 20, bx + 5, Y + 20, bx + 3, Y + 12, bx - 3, Y + 12], '#c8a040'); R(g, bx - 1, Y + 20, 2, 2, '#8a6a20'); }
    },
    front(g, t) { g.globalAlpha = 0.12; for (let i = 0; i < 3; i++) { const x = ((t * (0.2 + i * 0.06) + i * 260) % 900) - 200; R(g, x, 320 + i * 10, 300, 8, '#fff4e0'); } g.globalAlpha = 1; },
  });
})();
