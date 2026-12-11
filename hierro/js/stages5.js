// Super Bible Bros — escenarios V (modo historia): el Valle de Elá, el Camino a Damasco,
// el Concilio de Nicea y Roma en llamas. Mismo sistema de capas pixel-art que stages.js.
(function () {
  'use strict';
  const PX = H.PX, S = PX.S, def = H.defStage, TAU = Math.PI * 2;
  const { R, disc, poly, line, halfDisc, glow, cloud, cypress, arch, flame, fadeDown, speckle, u } = S;
  const sh = H.shade;
  function hills(g, B, base, amp, seed, col, step) {
    const r = PX.rng(seed);
    const pts = [B.l - 10, base + 200];
    let x = B.l - 10;
    while (x < B.r + 30) { pts.push(x, base - amp * (0.45 + 0.55 * Math.sin(x * 0.012 + seed) * 0.5 + r() * 0.3)); x += step || 18; }
    pts.push(B.r + 30, base + 200);
    poly(g, pts, col);
  }
  function tent(g, x, by, w, h, c, c2) { poly(g, [x - w / 2, by, x, by - h, x + w / 2, by], c); poly(g, [x, by - h, x + w / 2, by, x + w * 0.15, by], c2); R(g, x - 1, by - 4, 2, 4, '#2a1a12'); }
  function palm(g, x, by, h) {
    for (let i = 0; i < h; i++) R(g, x + Math.sin(i * 0.08) * 3, by - i, 3, 1, i % 4 ? '#6a4a2a' : '#4a3020');
    const tx = x + Math.sin(h * 0.08) * 3 + 1, ty = by - h;
    for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.5; for (let j = 0; j < 14; j++) { const d = j, px = tx + Math.cos(a) * d * 1.2, py = ty + Math.sin(a) * d + j * j * 0.06; R(g, px, py, 2, 1, j > 9 ? '#4a6a2a' : '#3a5a22'); } }
    disc(g, tx, ty + 2, 2, '#7a4a1a');
  }
  function smoke(g, x, y, t, k, col) {
    for (let i = 0; i < 6; i++) { const ph = ((t * 0.004 + i / 6 + k) % 1), yy = y - ph * 120, xx = x + Math.sin(ph * 6 + k * 3) * 10 + ph * 30; g.globalAlpha = 0.35 * (1 - ph); disc(g, xx, yy, 6 + ph * 18, col); }
    g.globalAlpha = 1;
  }

  // =====================================================================
  // EL VALLE DE ELÁ (1 Sam 17) — los filisteos en un monte, Israel en el otro y el arroyo en medio
  // =====================================================================
  def({
    id: 'ela', name: ['El Valle de Elá', 'The Valley of Elah'], music: 'kosovo', story: true,
    main: { x1: -82, x2: 82, depth: 26 },
    soft: [[-64, -30, -30], [30, 64, -30]],
    spawns: [-46, 46, -16, 16],
    outline: [30, 18, 14],
    sky(g) {
      PX.bands(g, 0, 0, 640, 240, ['#3a5a8a', '#4a6a9a', '#6a84a8', '#8aa0b4', '#b0b8b4', '#d8c8a0', '#ecd294']);
      R(g, 0, 240, 640, 120, '#a08850');
      disc(g, 470, 120, 16, '#fff4d0'); glow(g, 470, 120, 70, '#fff0b0', 0.16, 4);
    },
    skyAnim(g, t) {
      g.globalAlpha = 0.7;
      for (let i = 0; i < 4; i++) { const x = ((t * (0.05 + i * 0.02) + i * 210) % 900) - 160; cloud(g, x, 40 + i * 26, 130, 16, ['#b8c0c8', '#e0e4e4', '#ffffff'], i + 40); }
      g.globalAlpha = 1;
    },
    layers: [
      { p: 0.03, draw(g, B) { hills(g, B, 232, 30, 3, '#8a8a7a', 22); } },
      {
        p: 0.08, draw(g, B) {
          // el monte de los filisteos (izquierda) y el de Israel (derecha)
          poly(g, [B.l - 10, 300, B.l - 10, 196, 60, 190, 150, 206, 250, 246, 260, 300], '#9a8250');
          poly(g, [B.r + 10, 300, B.r + 10, 192, 590, 186, 500, 204, 390, 246, 380, 300], '#8e7c4a');
          const r = PX.rng(5);
          for (let i = 0; i < 12; i++) { const x = B.l + 20 + i * 20, y = 198 + (x > 120 ? (x - 120) * 0.35 : 0); tent(g, x, y, 14, 10, '#7a3a2a', '#5a2a1e'); if (i % 3 === 0) { R(g, x + 6, y - 22, 1, 22, '#3a2a1a'); poly(g, [x + 7, y - 22, x + 15, y - 19, x + 7, y - 16], '#c8a030'); } }
          for (let i = 0; i < 12; i++) { const x = B.r - 20 - i * 20, y = 194 + (x < 520 ? (520 - x) * 0.35 : 0); tent(g, x, y, 14, 10, '#d8ccb0', '#b0a488'); if (i % 4 === 1) { R(g, x - 6, y - 22, 1, 22, '#3a2a1a'); poly(g, [x - 5, y - 22, x + 3, y - 19, x - 5, y - 16], '#2a4a8a'); } }
          // ejércitos: puntitos de lanzas y escudos
          for (let i = 0; i < 70; i++) { const x = B.l + 10 + r() * 230, y = 204 + r() * 30 + Math.max(0, x - 120) * 0.3; R(g, x, y, 2, 3, '#5a3a24'); R(g, x, y - 4, 1, 4, '#c8b080'); }
          for (let i = 0; i < 70; i++) { const x = B.r - 10 - r() * 230, y = 200 + r() * 30 + Math.max(0, 520 - x) * 0.3; R(g, x, y, 2, 3, '#e0d4b8'); R(g, x + 1, y - 4, 1, 4, '#8a6a3a'); }
          for (const x of [200, 260, 380, 440]) cypress(g, x, 262, 18, '#3a4a24', '#4a5a2a');
        },
      },
      {
        p: 0.16, draw(g, B) {
          R(g, B.l, 262, B.r - B.l, 120, '#9a8a4a');
          // el arroyo de las piedras lisas
          for (let x = B.l; x < B.r; x += 2) { const y = 276 + Math.sin(x * 0.03) * 4; R(g, x, y, 2, 7, '#5a8aa8'); R(g, x, y, 2, 1, '#a8d0e0'); }
          const r = PX.rng(17);
          for (let i = 0; i < 120; i++) { const x = B.l + r() * (B.r - B.l), y = 270 + r() * 20; disc(g, x, y, 1 + r(), r() < 0.5 ? '#c8c0a8' : '#a09880'); }
          for (let i = 0; i < 200; i++) { const x = B.l + r() * (B.r - B.l); R(g, x, 262 + r() * 40, 1, 2, '#7a7a3a'); }
        },
        anim(g, t) { for (let i = 0; i < 16; i++) { const x = ((i * 41 + t * 0.7) % 700) - 30; R(g, x, 278 + Math.sin(x * 0.03) * 4 + (i % 3), 3, 1, '#d8f0f8'); } },
      },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      poly(g, [X1 - 6, 0, X2 + 6, 0, X2 - 4, D + 28, X1 + 4, D + 28], '#8a6a3e');
      const r = PX.rng(9);
      for (let i = 0; i < 70; i++) { const x = X1 + r() * W, y = 6 + r() * (D + 16); disc(g, x, y, 1.5 + r() * 3, r() < 0.5 ? '#9a7a4a' : '#6a5030'); }
      fadeDown(g, X1 + 4, D + 10, W - 8, 40, '#2a1a10');
      R(g, X1 - 5, -3, W + 10, 7, '#7a8a3a'); R(g, X1 - 5, -3, W + 10, 1, '#9aaa4a');
      for (let x = X1; x < X2; x += 3) R(g, x, -5 - (x % 4 === 0 ? 2 : 0), 1, 3, '#6a7a30');
      // piedras lisas del arroyo junto al borde
      for (let i = 0; i < 5; i++) disc(g, u(-14) + i * 9, -1, 2.4, i % 2 ? '#d8d0c0' : '#b8b0a0');
      for (const S2 of soft) {
        const { X1: a, X2: b, Y } = S2;
        poly(g, [a - 3, Y, b + 3, Y, b - 4, Y + 10, a + 6, Y + 13], '#a08a60'); R(g, a - 3, Y, b - a + 6, 2, '#c8b080'); R(g, a, Y + 2, b - a, 1, '#6a5a3a');
      }
    },
    wfront(g, t) {
      for (let x = -800; x < 800; x += 2) { const y = u(30) + Math.sin(x * 0.02 + t * 0.03) * 2; R(g, x, y, 2, 30, '#3e6a88'); R(g, x, y, 2, 1, '#9ac8dc'); }
      for (let i = 0; i < 20; i++) { const x = ((i * 67 + t * 0.9) % 1400) - 700; R(g, x, u(30) + 3 + (i % 4), 4, 1, '#d8f0f8'); }
    },
  });

  // =====================================================================
  // EL CAMINO A DAMASCO (Hch 9) — desierto a mediodía, la ciudad amurallada al fondo
  // =====================================================================
  def({
    id: 'damasco', name: ['El Camino a Damasco', 'The Road to Damascus'], music: 'naufragio', story: true,
    main: { x1: -80, x2: 80, depth: 24 },
    soft: [[-58, -26, -28], [26, 58, -28], [-14, 14, -56]],
    spawns: [-44, 44, -16, 16],
    outline: [40, 24, 14],
    sky(g) {
      PX.bands(g, 0, 0, 640, 250, ['#5a9ad8', '#6aa6dc', '#80b4e0', '#9cc4e0', '#bcd4dc', '#dcdcc8', '#f0e0b0']);
      R(g, 0, 250, 640, 110, '#d8b878');
      disc(g, 320, 34, 20, '#ffffff'); glow(g, 320, 34, 120, '#fffbe0', 0.22, 5);
    },
    skyAnim(g, t) {
      // la luz del cielo, más fuerte que el sol (Hch 26:13): pulso lento
      const k = 0.5 + 0.5 * Math.sin(t * 0.01);
      g.globalAlpha = 0.07 + 0.06 * k; g.fillStyle = '#fffbe0';
      g.beginPath(); g.moveTo(300, 0); g.lineTo(340, 0); g.lineTo(420, 260); g.lineTo(220, 260); g.fill();
      g.globalAlpha = 1;
      for (let i = 0; i < 3; i++) { const x = ((t * 0.3 + i * 230) % 760) - 60, y = 80 + Math.sin(t * 0.02 + i) * 10; R(g, x - 3, y, 3, 1, '#3a2a2a'); R(g, x, y + 1, 1, 1, '#3a2a2a'); R(g, x + 1, y, 3, 1, '#3a2a2a'); }
    },
    layers: [
      { p: 0.03, draw(g, B) { hills(g, B, 236, 26, 11, '#c8a878', 26); hills(g, B, 244, 14, 12, '#b8986a', 20); } },
      {
        p: 0.08, draw(g, B) {
          // Damasco: murallas, puertas y torres
          const y0 = 236;
          R(g, 200, y0 - 26, 240, 26, '#d8c49a'); R(g, 200, y0 - 26, 240, 2, '#efe0b8');
          for (let x = 200; x < 440; x += 8) R(g, x, y0 - 30, 5, 4, '#d8c49a');
          for (const x of [196, 270, 360, 436]) { R(g, x - 6, y0 - 40, 14, 40, '#cbb48a'); R(g, x - 6, y0 - 40, 14, 2, '#e8d8b0'); for (let k = 0; k < 3; k++) R(g, x - 6 + k * 5, y0 - 44, 3, 4, '#cbb48a'); }
          arch(g, 312, y0 - 18, 16, 18, '#5a4028');
          for (let i = 0; i < 14; i++) { const x = 214 + i * 16, h = 6 + (i * 7) % 12; R(g, x, y0 - 26 - h, 10, h, i % 2 ? '#e8d8b8' : '#d0bc92'); }
          halfDisc(g, 330, y0 - 44, 10, '#c0a878');
          for (const x of [150, 175, 480, 505, 540]) palm(g, x, 250, 26 + (x % 9));
        },
      },
      {
        p: 0.16, draw(g, B) {
          R(g, B.l, 256, B.r - B.l, 120, '#d0ac70');
          // el camino
          poly(g, [B.l, 296, B.r, 270, B.r, 284, B.l, 312], '#e0c48a');
          const r = PX.rng(22);
          for (let i = 0; i < 160; i++) { const x = B.l + r() * (B.r - B.l), y = 258 + r() * 60; R(g, x, y, 2, 1, r() < 0.5 ? '#b89458' : '#e8cc98'); }
          for (let i = 0; i < 10; i++) { const x = B.l + r() * (B.r - B.l); R(g, x, 262 + r() * 20, 1, 4, '#6a7a3a'); R(g, x - 1, 262, 3, 1, '#7a8a4a'); }
        },
      },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      poly(g, [X1 - 6, 0, X2 + 6, 0, X2 - 4, D + 30, X1 + 4, D + 30], '#b08a58');
      const r = PX.rng(31);
      for (let y = 6; y < D + 20; y += 6) R(g, X1 + 2, y, W - 4, 1, '#9a7448');
      for (let i = 0; i < 40; i++) disc(g, X1 + r() * W, 8 + r() * D, 1 + r() * 2, '#c8a070');
      fadeDown(g, X1 + 4, D + 12, W - 8, 40, '#3a2414');
      R(g, X1 - 5, -2, W + 10, 6, '#e0c48a'); R(g, X1 - 5, -2, W + 10, 1, '#f4e0b0');
      // piedra miliaria romana
      const mx = u(58);
      R(g, mx - 4, -20, 8, 18, '#e8dcc0'); R(g, mx - 4, -20, 8, 2, '#fff8e0'); R(g, mx + 2, -18, 2, 16, '#c8b898');
      for (let k = 0; k < 3; k++) R(g, mx - 2, -15 + k * 4, 4, 1, '#8a7a5a');
      for (const S2 of soft) {
        const { X1: a, X2: b, Y } = S2;
        poly(g, [a - 2, Y, b + 2, Y, b, Y + 8, a + 4, Y + 11, a - 1, Y + 6], '#c0986a'); R(g, a - 2, Y, b - a + 4, 2, '#e8cc98');
      }
    },
    front(g, t) { g.globalAlpha = 0.35; for (let i = 0; i < 30; i++) { const x = ((i * 97 + t * (1.2 + (i % 3) * 0.4)) % 720) - 40, y = 230 + ((i * 53) % 120) + Math.sin(t * 0.05 + i) * 4; R(g, x, y, 3, 1, '#f0dcb0'); } g.globalAlpha = 1; },
  });

  // =====================================================================
  // EL CONCILIO DE NICEA (año 325) — la sala del palacio, los obispos sentados en gradas
  // =====================================================================
  const BISH = ['#b2222e', '#2a5a9a', '#e8e2d2', '#6a3a7a', '#2f7050', '#c8902a'];
  def({
    id: 'nicea', name: ['El Concilio de Nicea', 'The Council of Nicaea'], music: 'sofia', story: true,
    main: { x1: -78, x2: 78, depth: 22 },
    soft: [[-62, -28, -30], [28, 62, -30], [-16, 16, -60]],
    spawns: [-44, 44, -16, 16],
    outline: [24, 14, 20],
    sky(g) {
      PX.bands(g, 0, 0, 640, 360, ['#2a1a1a', '#3a2420', '#4a2e24', '#5a3a2a', '#6a4430', '#7a5038']);
    },
    layers: [
      {
        p: 0.04, draw(g, B) {
          // pared de mármol con arcos y mosaicos de oro
          R(g, B.l, 0, B.r - B.l, 260, '#c8b498');
          for (let y = 20; y < 260; y += 24) R(g, B.l, y, B.r - B.l, 1, '#b0a080');
          for (let x = B.l + 20; x < B.r; x += 80) {
            arch(g, x, 40, 44, 110, '#3a2a40');
            R(g, x + 4, 60, 36, 86, '#5a6a9a'); halfDisc(g, x + 22, 64, 18, '#7a8ab8');
            for (let k = 0; k < 10; k++) R(g, x + 6 + (k * 7) % 32, 66 + ((k * 13) % 70), 2, 2, '#e8d8a0');
            R(g, x - 6, 24, 8, 236, '#e8dcc8'); R(g, x - 6, 24, 2, 236, '#fff4e0'); R(g, x - 8, 20, 12, 6, '#d8c8a8');
          }
          R(g, B.l, 160, B.r - B.l, 10, '#d8a840'); R(g, B.l, 160, B.r - B.l, 2, '#f0d070');
          for (let x = B.l; x < B.r; x += 12) R(g, x + 3, 163, 6, 4, x % 24 ? '#b02a2a' : '#2a4a8a');
          // trono imperial al centro
          R(g, 300, 120, 40, 50, '#8a2a5a'); halfDisc(g, 320, 120, 20, '#8a2a5a'); R(g, 296, 164, 48, 8, '#d8a840');
          S.crossL(g, 320, 86, 22, '#e0b840', 2);
        },
      },
      {
        p: 0.1, draw(g, B) {
          // gradas con los obispos (318 padres)
          const r = PX.rng(318);
          for (let row = 0; row < 3; row++) {
            const y = 196 + row * 22;
            R(g, B.l, y, B.r - B.l, 22, row % 2 ? '#7a6248' : '#8a7054'); R(g, B.l, y, B.r - B.l, 2, '#a88a68');
            for (let x = B.l + 6 + row * 7; x < B.r; x += 14) {
              if (Math.abs(x - 320) < 26 && row === 0) continue;
              const c = BISH[(r() * BISH.length) | 0];
              R(g, x - 4, y - 10, 8, 10, c); R(g, x - 4, y - 10, 8, 2, '#f2efe6'); R(g, x - 1, y - 9, 2, 8, '#f2efe6');
              disc(g, x, y - 13, 3, '#d8a880'); R(g, x - 3, y - 11, 6, 3, r() < 0.6 ? '#e8e4dc' : '#5a4a3a'); R(g, x - 2, y - 16, 4, 1, '#e8e4dc');
            }
          }
        },
      },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      // estrado de mármol
      R(g, X1 - 6, 0, W + 12, D + 30, '#d8ccb8');
      for (let y = 8; y < D + 30; y += 8) R(g, X1 - 6, y, W + 12, 1, '#b8a890');
      for (let x = X1; x < X2; x += 16) R(g, x, 0, 1, D + 30, '#c0b49c');
      R(g, X1 - 8, -3, W + 16, 5, '#e8dcc8'); R(g, X1 - 8, -3, W + 16, 1, '#fff8e8');
      R(g, X1 + 20, 4, W - 40, 6, '#a02a3a'); R(g, X1 + 20, 4, W - 40, 1, '#d84a5a');
      fadeDown(g, X1 - 4, D + 20, W + 8, 30, '#1a1010');
      // el libro de los Evangelios sobre el atril, en medio del concilio
      R(g, -3, -16, 6, 14, '#8a5a2a'); R(g, -6, -20, 12, 4, '#d8a840'); R(g, -5, -24, 10, 4, '#c8202a'); R(g, -1, -24, 2, 4, '#f0d070');
      for (const S2 of soft) {
        const { X1: a, X2: b, Y } = S2;
        R(g, a, Y, b - a, 5, '#e8dcc8'); R(g, a, Y, b - a, 1, '#fff8e8'); R(g, a, Y + 5, b - a, 1, '#9a8a70');
        for (let x = a + 4; x < b - 2; x += 8) R(g, x, Y + 6, 2, 4, '#c8bca4');
      }
    },
    wanim(g, t) { for (const x of [-60, 60]) { glow(g, u(x), u(-46), 16, '#ffc860', 0.14 + 0.04 * Math.sin(t * 0.1 + x), 3); flame(g, u(x), u(-44), t, 1, x); R(g, u(x) - 1, u(-44), 2, 14, '#d8a840'); } },
  });

  // =====================================================================
  // ROMA EN LLAMAS (año 64) — el gran incendio; los tejados arden de noche
  // =====================================================================
  def({
    id: 'romafuego', name: ['Roma en llamas', 'Rome Ablaze'], music: 'roma', story: true,
    main: { x1: -80, x2: 80, depth: 24 },
    soft: [[-60, -28, -30], [28, 60, -30], [-14, 14, -58]],
    spawns: [-44, 44, -16, 16],
    outline: [22, 8, 8],
    sky(g) {
      PX.bands(g, 0, 0, 640, 260, ['#140608', '#2a0a0c', '#4a1010', '#6a1a10', '#8a2a12', '#b04016', '#d0601a']);
      R(g, 0, 260, 640, 100, '#3a1008');
    },
    skyAnim(g, t) { for (let i = 0; i < 5; i++) smoke(g, 60 + i * 130, 240, t, i * 0.21, '#2a1010'); },
    layers: [
      {
        p: 0.04, draw(g, B) {
          // los siete montes con palacios y templos en silueta
          hills(g, B, 250, 40, 7, '#2a0c0c', 24);
          for (let x = B.l + 10; x < B.r; x += 46) { const h = 20 + (x * 7) % 26; R(g, x, 232 - h, 30, h + 30, '#1e0808'); for (let k = 0; k < 4; k++) R(g, x + 3 + k * 7, 238 - h, 3, 10, '#ff8a2a'); }
          // el Circo Máximo
          R(g, 220, 222, 200, 22, '#2a0e0a'); for (let x = 224; x < 416; x += 10) arch(g, x, 226, 6, 10, '#ff7a20');
        },
        anim(g, t) { for (let i = 0; i < 14; i++) S.flame(g, 20 + i * 46 + (i % 3) * 7, 222 + (i % 4) * 6, t, 2.2, i); },
      },
      {
        p: 0.12, draw(g, B) {
          // casas (ínsulas) ardiendo más cerca
          for (let x = B.l; x < B.r; x += 38) {
            const h = 40 + ((x * 13) % 30), y = 300 - h;
            R(g, x, y, 34, h + 40, '#4a1a10'); R(g, x, y, 34, 2, '#7a2a14');
            poly(g, [x - 3, y, x + 17, y - 10, x + 37, y], '#6a2010');
            for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) R(g, x + 4 + k * 10, y + 8 + j * 12, 5, 6, (j + k + x) % 3 ? '#ffb040' : '#2a0a08');
          }
        },
        anim(g, t) { for (let i = 0; i < 12; i++) S.flame(g, 10 + i * 56 + (i % 2) * 18, 250 - (i % 3) * 8, t, 3, i + 5); },
      },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      // tejado de una ínsula: muros de ladrillo y tejas
      R(g, X1 + 2, 4, W - 4, D + 30, '#7a3a24');
      for (let y = 6; y < D + 30; y += 5) for (let x = X1 + 2 + ((y / 5) % 2) * 4; x < X2 - 2; x += 8) { R(g, x, y, 7, 4, '#8a4428'); R(g, x, y, 7, 1, '#a0583a'); }
      for (let x = X1 + 14; x < X2 - 10; x += 26) { R(g, x, 12, 8, 10, '#1a0806'); R(g, x + 1, 13, 6, 8, '#ff9a30'); }
      fadeDown(g, X1 + 2, D + 14, W - 4, 40, '#140404');
      R(g, X1 - 6, -4, W + 12, 8, '#b0502a');
      for (let x = X1 - 6; x < X2 + 6; x += 5) { R(g, x, -4, 4, 8, '#c86034'); R(g, x, -4, 4, 1, '#e8804a'); R(g, x + 4, -4, 1, 8, '#7a2a14'); }
      for (const S2 of soft) {
        const { X1: a, X2: b, Y } = S2;
        // andamios de madera (empiezan a arder)
        R(g, a, Y, b - a, 4, '#7a5030'); R(g, a, Y, b - a, 1, '#a07040');
        for (const x of [a + 3, b - 5]) R(g, x, Y + 4, 2, -Y - 4, '#5a3a22');
        line(g, a + 4, Y + 6, b - 6, -6, '#4a2e1a', 1);
      }
    },
    wanim(g, t) { for (const S2 of this.plats) if (S2.soft && S2.y < -40) { flame(g, u(S2.x1) + 3, u(S2.y), t, 1.2, 1); flame(g, u(S2.x2) - 3, u(S2.y), t, 1.2, 4); } },
    front(g, t) { for (let i = 0; i < 50; i++) { const x = ((i * 137 + t * (0.4 + (i % 3) * 0.3)) % 700) - 30, y = 360 - ((i * 71 + t * (0.7 + (i % 4) * 0.3)) % 400); R(g, x, y, 1, 1, i % 2 ? '#ff8a20' : '#ffd060'); } },
  });
})();
