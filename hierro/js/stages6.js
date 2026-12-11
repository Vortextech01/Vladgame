// Super Bible Bros — escenarios VI (modo historia, parte II): el Monte Carmelo, los cielos de Persia,
// el Foro Romano y el vientre del gran pez (escalada vertical con el agua que sube).
(function () {
  'use strict';
  const PX = H.PX, S = PX.S, def = H.defStage, TAU = Math.PI * 2;
  const { R, disc, poly, line, halfDisc, glow, cloud, cypress, arch, flame, fadeDown, u, crossL } = S;
  function hills(g, B, base, amp, seed, col, step) {
    const r = PX.rng(seed);
    const pts = [B.l - 10, base + 200];
    let x = B.l - 10;
    while (x < B.r + 30) { pts.push(x, base - amp * (0.45 + 0.55 * Math.sin(x * 0.012 + seed) * 0.5 + r() * 0.3)); x += step || 18; }
    pts.push(B.r + 30, base + 200);
    poly(g, pts, col);
  }
  function column(g, x, by, h, w, c, c2, cap) {
    R(g, x - w / 2, by - h, w, h, c);
    for (let k = 1; k < 3; k++) R(g, x - w / 2 + (w * k) / 3, by - h, 1, h, c2);
    R(g, x - w / 2 - 2, by - h - 3, w + 4, 3, cap || c); R(g, x - w / 2 - 2, by - 3, w + 4, 3, cap || c);
  }

  // =====================================================================
  // EL MONTE CARMELO (1 Reyes 18) — el altar de doce piedras de Elías, el de Baal enfrente,
  // el mar a lo lejos y la nubecilla «como la palma de la mano» (18:44)
  // =====================================================================
  def({
    id: 'carmelo', name: ['El Monte Carmelo', 'Mount Carmel'], music: 'meteora', story: true,
    main: { x1: -84, x2: 84, depth: 26 },
    soft: [[-62, -28, -30], [28, 62, -30], [-16, 16, -58]],
    spawns: [-50, 50, -22, 22],
    outline: [36, 18, 14],
    sky(g) {
      PX.bands(g, 0, 0, 640, 250, ['#2a3a6a', '#4a4a7a', '#7a5a7a', '#b06a6a', '#d88a5a', '#eab060', '#f4d088']);
      R(g, 0, 250, 640, 110, '#6a5a3a');
      disc(g, 120, 214, 22, '#ffe0a0'); glow(g, 120, 214, 90, '#ffc870', 0.22, 4);
    },
    skyAnim(g, t) {
      // la nubecilla que sube del mar
      const k = (t * 0.0015) % 1;
      g.globalAlpha = 0.85; cloud(g, 500 - k * 40, 200 - k * 60, 20 + k * 40, 6 + k * 6, ['#8a8aa8', '#b8b8c8', '#e8e0e0'], 7); g.globalAlpha = 1;
      for (let i = 0; i < 4; i++) { const x = ((t * 0.25 + i * 190) % 760) - 60, y = 70 + Math.sin(t * 0.02 + i * 2) * 8; R(g, x - 3, y, 3, 1, '#2a1a2a'); R(g, x, y + 1, 1, 1, '#2a1a2a'); R(g, x + 1, y, 3, 1, '#2a1a2a'); }
    },
    layers: [
      {
        p: 0.03, draw(g, B) {
          // el mar Grande
          R(g, B.l, 226, B.r - B.l, 30, '#4a6a8a');
          for (let x = B.l; x < B.r; x += 6) R(g, x, 228 + ((x * 7) % 9), 3, 1, '#8ab0c8');
          hills(g, B, 250, 20, 5, '#5a5a3a', 26);
        },
      },
      {
        p: 0.08, draw(g, B) {
          // la cumbre: el pueblo en las laderas y el altar de Baal con su toro, sin fuego
          poly(g, [B.l - 10, 330, B.l - 10, 250, 120, 236, 250, 222, 400, 226, 520, 240, B.r + 10, 250, B.r + 10, 330], '#7a6a3a');
          const r = PX.rng(18);
          for (let i = 0; i < 110; i++) { const x = B.l + r() * (B.r - B.l), y = 238 + r() * 26; R(g, x, y, 2, 3, ['#8a3a2a', '#d8ccb0', '#3a4a7a', '#6a5a3a'][i % 4]); R(g, x, y - 1, 2, 1, '#c8946a'); }
          // altar de Baal (izquierda)
          const ax = 150, ay = 228;
          R(g, ax - 14, ay - 10, 28, 10, '#8a7a6a'); R(g, ax - 14, ay - 10, 28, 2, '#a89888');
          poly(g, [ax - 10, ay - 10, ax - 8, ay - 16, ax + 8, ay - 16, ax + 10, ay - 10], '#6a4a2a');
          // los 450 alrededor (puntitos rojos)
          for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU, x = ax + Math.cos(a) * 26, y = ay - 4 + Math.sin(a) * 6; R(g, x, y - 4, 2, 4, '#9a1a1a'); R(g, x, y - 5, 2, 1, '#c8a040'); }
          for (const x of [40, 70, 560, 600]) cypress(g, x, 258, 18, '#3a4a24', '#4a5a2a');
        },
      },
      {
        p: 0.16, draw(g, B) {
          R(g, B.l, 262, B.r - B.l, 120, '#8a7a4a');
          const r = PX.rng(28);
          for (let i = 0; i < 120; i++) { const x = B.l + r() * (B.r - B.l), y = 264 + r() * 50; disc(g, x, y, 1 + r() * 2, r() < 0.5 ? '#9a8a5a' : '#6a5a34'); }
          for (let i = 0; i < 16; i++) { const x = B.l + r() * (B.r - B.l); R(g, x, 266 + r() * 20, 1, 4, '#5a6a2a'); }
        },
      },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      poly(g, [X1 - 6, 0, X2 + 6, 0, X2 - 2, D, X2 - 22, D + 36, X1 + 28, D + 42, X1 + 2, D], '#7a6448');
      const r = PX.rng(44);
      for (let i = 0; i < 18; i++) { const x = X1 + 8 + r() * (W - 16), y = 6 + r() * (D + 20); R(g, x, y, 8 + r() * 14, 2, '#5a4a34'); }
      fadeDown(g, X1, 18, W, D + 30, '#2a1a10');
      R(g, X1 - 6, -3, W + 12, 6, '#a08a5a'); R(g, X1 - 6, -3, W + 12, 1, '#c8b080');
      // el altar de Elías: doce piedras, la zanja con agua (18:32-35)
      const ex = u(0);
      R(g, ex - 26, -3, 52, 3, '#3a6a9a'); R(g, ex - 26, -3, 52, 1, '#8ac0e0');
      for (let k = 0; k < 12; k++) { const x = ex - 18 + (k % 6) * 6, y = -6 - Math.floor(k / 6) * 5; R(g, x, y, 6, 5, k % 2 ? '#a8a090' : '#8a8274'); R(g, x, y, 6, 1, '#c8c0b0'); }
      for (let k = 0; k < 5; k++) R(g, ex - 14 + k * 6, -14, 5, 2, '#6a4a2a');
      for (const S2 of soft) {
        const { X1: a, X2: b, Y } = S2;
        poly(g, [a - 2, Y, b + 2, Y, b - 2, Y + 8, (a + b) / 2, Y + 14, a + 2, Y + 8], '#8a7458'); R(g, a - 2, Y, b - a + 4, 2, '#b8a070');
      }
    },
  });

  // =====================================================================
  // LOS CIELOS DE PERSIA (Daniel 10) — la batalla invisible sobre Persépolis, junto al río Hidekel
  // =====================================================================
  def({
    id: 'persia', name: ['Los cielos de Persia', 'The Heavens over Persia'], music: 'juicio', story: true,
    main: { x1: -80, x2: 80, depth: 22 },
    soft: [[-62, -26, -32], [26, 62, -32], [-18, 18, -62]],
    spawns: [-46, 46, -16, 16],
    outline: [24, 12, 36],
    sky(g) {
      PX.bands(g, 0, 0, 640, 300, ['#0a0a22', '#141032', '#20143e', '#30184a', '#46205a', '#6a2a5a', '#8a3a5a', '#b05a5a']);
      R(g, 0, 300, 640, 60, '#3a2030');
      const r = PX.rng(91);
      for (let i = 0; i < 120; i++) R(g, r() * 640, r() * 200, 1, 1, r() < 0.2 ? '#fff8d0' : '#b8b0d8');
      disc(g, 520, 60, 12, '#f8f0d8'); disc(g, 525, 57, 11, '#20143e');
    },
    skyAnim(g, t) {
      // ejércitos invisibles: destellos de luz y de sombra que chocan en lo alto
      for (let i = 0; i < 6; i++) {
        const ph = (t * 0.01 + i * 0.37) % 1, x = 80 + i * 96 + Math.sin(t * 0.01 + i) * 20, y = 60 + Math.cos(t * 0.013 + i * 2) * 26;
        if (ph < 0.15) glow(g, x, y, 14 + ph * 60, i % 2 ? '#fff0b0' : '#9a5ad8', 0.3 * (1 - ph / 0.15));
      }
    },
    layers: [
      {
        p: 0.03, draw(g, B) {
          hills(g, B, 262, 30, 7, '#2a1a2a', 30);
          // el río Hidekel (Tigris)
          poly(g, [B.l, 300, B.r, 286, B.r, 296, B.l, 312], '#3a4a7a');
          for (let x = B.l; x < B.r; x += 9) R(g, x, 300 - (x - B.l) * 0.02 + ((x * 3) % 4), 4, 1, '#8a9ad8');
        },
      },
      {
        p: 0.08, draw(g, B) {
          // Persépolis: terraza, columnas con capiteles de toros y la Puerta de Todas las Naciones
          const y0 = 286;
          R(g, 140, y0 - 14, 360, 14, '#6a4a4a'); R(g, 140, y0 - 14, 360, 2, '#8a6a5a');
          for (let x = 150; x < 490; x += 20) { const h = 40 + ((x * 13) % 22); column(g, x, y0 - 14, h, 4, '#7a5a5a', '#5a3a3a', '#8a6a5a'); poly(g, [x - 5, y0 - 14 - h - 3, x, y0 - 14 - h - 8, x + 5, y0 - 14 - h - 3], '#8a6a5a'); }
          R(g, 300, y0 - 70, 40, 56, '#6a4a4a'); arch(g, 320, y0 - 14, 14, 30, '#2a1a22');
          for (let i = 0; i < 30; i++) { const x = 150 + i * 11, y = y0 - 4; R(g, x, y, 1, 3, '#d8a040'); }
          for (const x of [90, 120, 540, 570]) cypress(g, x, y0 + 4, 22, '#1a2a1a', '#24341f');
        },
        anim(g, t) { for (let i = 0; i < 8; i++) flame(g, 152 + i * 44, 270, t, 0.6, i); },
      },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      // losa voladora con relieves de la escalinata de Apadana
      poly(g, [X1 - 6, 0, X2 + 6, 0, X2 - 4, D + 10, (X1 + X2) / 2 + 30, D + 44, (X1 + X2) / 2 - 30, D + 44, X1 + 4, D + 10], '#7a5a6a');
      R(g, X1 - 6, -3, W + 12, 6, '#b89070'); R(g, X1 - 6, -3, W + 12, 1, '#e0c090');
      for (let x = X1 + 6; x < X2 - 10; x += 14) { R(g, x, 8, 6, 12, '#6a4a5a'); R(g, x + 1, 9, 4, 3, '#a8807a'); R(g, x + 2, 12, 2, 7, '#8a6a6a'); }
      for (let x = X1; x < X2; x += 8) poly(g, [x, D + 2, x + 4, D - 3, x + 8, D + 2], '#5a3a4a');
      fadeDown(g, X1 + 8, D + 6, W - 16, 40, '#1a0a1a');
      for (const S2 of soft) {
        const { X1: a, X2: b, Y } = S2;
        // nubes con brillo de oro
        for (let x = a; x < b; x += 6) disc(g, x + 3, Y + 3, 5, '#e8d8e8');
        R(g, a - 2, Y, b - a + 4, 2, '#fff0c0'); R(g, a, Y + 6, b - a, 2, '#b8a0c0');
      }
    },
    front(g, t) { g.globalAlpha = 0.25; for (let i = 0; i < 18; i++) { const x = ((i * 83 + t * 0.6) % 700) - 30, y = 300 + ((i * 41) % 60); R(g, x, y, 6, 1, '#d8c8f0'); } g.globalAlpha = 1; },
  });

  // =====================================================================
  // EL FORO ROMANO (Hch 8 y la tradición de Simón el Mago en Roma) — templos, la Vía Sacra y la tribuna
  // =====================================================================
  def({
    id: 'foro', name: ['El Foro Romano', 'The Roman Forum'], music: 'roma', story: true,
    main: { x1: -84, x2: 84, depth: 24 },
    soft: [[-64, -30, -32], [30, 64, -32], [-22, 22, -64], [-70, -40, -92], [40, 70, -92]],
    spawns: [-48, 48, -18, 18],
    outline: [30, 20, 20], camY: -40,
    sky(g) {
      PX.bands(g, 0, 0, 640, 260, ['#4a8ad0', '#5a96d4', '#72a6d8', '#90b8dc', '#b2cade', '#d4dcd8', '#ecdcc0']);
      R(g, 0, 260, 640, 100, '#c8b090');
      disc(g, 500, 50, 16, '#fffbe8'); glow(g, 500, 50, 80, '#fff4d0', 0.18, 4);
    },
    skyAnim(g, t) { g.globalAlpha = 0.8; for (let i = 0; i < 3; i++) { const x = ((t * (0.04 + i * 0.02) + i * 260) % 900) - 160; cloud(g, x, 40 + i * 30, 110, 14, ['#c8d0d8', '#e8ecf0', '#ffffff'], i + 60); } g.globalAlpha = 1; },
    layers: [
      {
        p: 0.03, draw(g, B) {
          // el Palatino con los palacios
          hills(g, B, 236, 34, 21, '#7a8a5a', 24);
          for (let x = 60; x < 600; x += 46) { R(g, x, 196 + ((x * 7) % 20), 30, 30, '#d8c8a8'); for (let k = 0; k < 4; k++) R(g, x + 3 + k * 7, 202 + ((x * 7) % 20), 3, 8, '#8a6a4a'); }
          for (const x of [40, 250, 430, 620]) cypress(g, x, 232, 26, '#2a4a24', '#3a5a2a');
        },
      },
      {
        p: 0.08, draw(g, B) {
          const y0 = 262;
          // templo de Saturno (columnas jónicas) y templo de Cástor y Pólux
          R(g, 60, y0 - 64, 110, 8, '#e8dcc0'); poly(g, [56, y0 - 64, 115, y0 - 84, 174, y0 - 64], '#e0d4b8');
          for (let x = 66; x < 170; x += 14) column(g, x, y0 - 8, 48, 6, '#f0e8d4', '#c8bca0', '#fff4e0');
          R(g, 58, y0 - 8, 118, 8, '#d8c8a8');
          for (let x = 440; x < 560; x += 16) column(g, x, y0 - 8, 58, 6, '#f0e8d4', '#c8bca0', '#fff4e0');
          R(g, 432, y0 - 72, 130, 8, '#e8dcc0');
          // arco con estatuas
          R(g, 270, y0 - 60, 100, 60, '#e8dcc0'); arch(g, 320, y0, 16, 36, '#6a5a4a'); arch(g, 290, y0, 7, 20, '#6a5a4a'); arch(g, 350, y0, 7, 20, '#6a5a4a');
          R(g, 270, y0 - 66, 100, 6, '#f4ecd8');
          for (const x of [282, 320, 358]) { R(g, x - 2, y0 - 78, 4, 12, '#c8b890'); disc(g, x, y0 - 80, 2, '#c8b890'); }
          // gente en la Vía Sacra
          const r = PX.rng(12);
          for (let i = 0; i < 60; i++) { const x = B.l + r() * (B.r - B.l), y = y0 - 2 + r() * 8; R(g, x, y - 5, 3, 5, ['#e8e2d2', '#8a2a2a', '#3a5a8a', '#c8a050'][i % 4]); disc(g, x + 1, y - 7, 1.4, '#c8946a'); }
        },
      },
      { p: 0.16, draw(g, B) { R(g, B.l, 272, B.r - B.l, 120, '#b8a888'); for (let x = B.l; x < B.r; x += 18) for (let y = 274; y < 360; y += 10) R(g, x + ((y / 10) % 2) * 9, y, 17, 1, '#a09070'); } },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      // la tribuna (Rostra) de mármol con espolones de barcos
      R(g, X1 - 4, 0, W + 8, D + 6, '#e8dcc0');
      for (let x = X1; x < X2; x += 24) { R(g, x + 2, 4, 20, D - 4, '#d8ccb0'); poly(g, [x + 8, D * 0.5, x + 16, D * 0.5 - 3, x + 16, D * 0.5 + 3], '#7a5a3a'); }
      R(g, X1 - 6, -3, W + 12, 5, '#f4ecd8'); R(g, X1 - 6, -3, W + 12, 1, '#ffffff');
      fadeDown(g, X1, D + 4, W, 30, '#5a4a3a');
      for (const S2 of soft) {
        const { X1: a, X2: b, Y } = S2;
        // cornisas sobre columnas
        R(g, a - 2, Y, b - a + 4, 4, '#e8dcc0'); R(g, a - 2, Y, b - a + 4, 1, '#fff8e8');
        for (let x = a + 3; x < b - 2; x += 8) R(g, x, Y + 4, 2, 3, '#c8bca0');
      }
    },
  });

  // =====================================================================
  // EL VIENTRE DEL GRAN PEZ (Jonás 2) — escalada: subir hasta la boca antes de que el agua te alcance.
  // «Me rodearon las aguas hasta el alma… mas tú sacaste mi vida de la sepultura» (Jon 2:5-6)
  // =====================================================================
  const TOP = -660, WALL = 90;
  const climbSoft = [
    [-62, -24, -36], [24, 62, -36], [-18, 18, -72], [-70, -38, -106], [38, 70, -110], [-20, 12, -146],
    [-66, -32, -182], [14, 46, -216], [-44, -12, -254], [44, 76, -282], [-10, 20, -318], [-74, -42, -350],
    [-30, 0, -390], [30, 62, -424], [-60, -28, -460], [-6, 24, -496], [44, 74, -528], [-44, -12, -566], [8, 40, -604],
  ];
  // plataformas que se mueven entre otras (huesos que suben y bajan, aletas que van y vienen)
  const climbMovers = [
    { x1: -10, x2: 18, y: -194, path: (t) => [Math.sin(t * 0.02) * 34, 0] },
    { x1: 50, x2: 76, y: -360, path: (t) => [0, Math.sin(t * 0.018) * 22] },
    { x1: -76, x2: -50, y: -500, path: (t) => [Math.sin(t * 0.025) * 18, Math.cos(t * 0.025) * 10] },
    { x1: -16, x2: 12, y: -634, path: (t) => [Math.sin(t * 0.03) * 28, 0] },
  ].map((m) => Object.assign(m, {
    draw(g, X1, X2, Y) { R(g, X1, Y, X2 - X1, 4, '#e8d8c0'); R(g, X1, Y, X2 - X1, 1, '#ffffff'); disc(g, X1 + 1, Y + 2, 3, '#e8d8c0'); disc(g, X2 - 1, Y + 2, 3, '#e8d8c0'); R(g, X1 + 2, Y + 4, X2 - X1 - 4, 1, '#b8a890'); },
  }));
  const CL = { water: 30, drip: null, dripT: 200, mouth: 0, goal: false, best: 0 };
  const climbHZ = H.hb(0, 0, 'hF', 0, 0, 8, 8, 70, 30, 40, { fx: 'water' });
  const teethHZ = H.hb(0, 0, 'hF', 0, 0, 8, 12, 270, 40, 60, { fx: 'big' });
  const BAD = ['respawn', 'ko', 'out', 'ultra', 'locked'];
  const hittable = (f) => f.isAlive() && !BAD.includes(f.state) && !(f.invinc > 0) && !(f.intang > 0);
  function mouthOpen(t) { return (t % 220) < 140; }
  const pez = def({
    id: 'pez', name: ['El vientre del gran pez', 'The Belly of the Great Fish'], music: 'catacumbas', story: true, storyOnly: true,
    main: { x1: -66, x2: 66, depth: 20 },
    soft: climbSoft,
    movers: climbMovers,
    spawns: [0, 20, -20, 40],
    outline: [40, 10, 18],
    camY: -40, camX: 30,
    blast: { l: -130, r: 130, t: TOP - 90, b: 220 },
    climb: { top: TOP },
    reset() { CL.water = 30; CL.drip = null; CL.dripT = 200; CL.goal = false; CL.best = 0; },
    // la cámara sigue a Jonás hacia arriba
    camFn(M, init) {
      const f = M.fighters[0];
      if (!f || init) return { x: 0, y: -40, z: H.Z * 2 };
      const y = f.state === 'ko' ? M.cam.y : Math.min(-30, f.y - 22);
      return { x: H.clamp(f.x * 0.5, -24, 24), y: Math.max(y, TOP + 20), z: H.Z * 2 };
    },
    tick(M, t) {
      const st = M.stage, play = M.phase === 'play';
      const f = M.fighters[0];
      // paredes del estómago: no se puede salir por los lados
      for (const o of M.fighters) { if (o.x < -WALL) { o.x = -WALL; if (o.vx < 0) o.vx = 0; if (o.kbx < 0) o.kbx *= -0.4; } if (o.x > WALL) { o.x = WALL; if (o.vx > 0) o.vx = 0; if (o.kbx > 0) o.kbx *= -0.4; } }
      if (!f) return;
      if (f.isAlive() && f.state !== 'ko') CL.best = Math.min(CL.best, f.y);
      // el agua sube, cada vez más rápido
      if (play && !CL.goal) {
        const prog = H.clamp(-CL.water / -TOP, 0, 1);
        if (M.phaseT > 150) CL.water -= 0.085 + prog * 0.07;
        // si el agua se queda muy lejos, se apura (para que siempre haya prisa)
        if (CL.water - f.y > 190) CL.water -= 0.25;
      }
      // el agua: tocarla es perder una vida
      if (f.state !== 'ko' && f.state !== 'out' && f.state !== 'respawn' && f.y > CL.water + 3) {
        M.ko(f); H.Audio.sfx('splash');
        CL.water = Math.min(30, CL.water + 46);
      }
      // reaparece en la plataforma más baja que quede por encima del agua
      let best = null;
      for (const P of st.plats) { if (!P.soft || P.mover) continue; if (P.y < CL.water - 42 && (!best || P.y > best.y)) best = P; }
      if (best) st.respawn = { x: (best.x1 + best.x2) / 2 + 18, y: best.y - 34 };
      // gotas de jugos que caen sobre Jonás
      if (play && !CL.goal) {
        if (!CL.drip && --CL.dripT <= 0) { CL.drip = { x: H.clamp(f.x + H.rand(-16, 16), -WALL + 6, WALL - 6), y: f.y - 150, warn: 50, vy: 0, hit: false }; CL.dripT = 70 + Math.random() * 60; }
        const d = CL.drip;
        if (d) {
          if (d.warn > 0) d.warn--;
          else {
            d.vy = Math.min(3.2, d.vy + 0.12); d.y += d.vy;
            if (!d.hit && hittable(f) && Math.abs(f.x - d.x) < 6 && f.y - 14 < d.y && f.y + 2 > d.y) { d.hit = true; M.applyHit(null, f, climbHZ, f.x, f.y - 8, { x: d.x, y: d.y, F: f.x >= d.x ? 1 : -1, vx: 0 }); }
            if (d.y > CL.water || d.hit) CL.drip = null;
          }
        }
      }
      // la boca: los dientes se cierran de vez en cuando
      CL.mouth = mouthOpen(t) ? 0 : 1;
      if (CL.mouth && hittable(f) && f.y < TOP + 14 && f.y > TOP - 22) M.applyHit(null, f, teethHZ, f.x, f.y - 8, { x: f.x, y: TOP - 20, F: f.F, vx: 0 });
      // ¡fuera! (2:10)
      if (!CL.goal && f.isAlive() && f.state !== 'ko' && f.y < TOP - 30 && mouthOpen(t)) {
        CL.goal = true; M.goal = true; f.vy = -2.2; f.invinc = 999;
        M.fx.text(f.x, f.y - 30, H.L('¡Fuera del pez!', 'Out of the fish!'), '#fff4c0', 6, 90);
        H.Audio.sfx('light'); M.endMatch();
      }
    },
    sky(g) {
      PX.bands(g, 0, 0, 640, 360, ['#1a0608', '#24080c', '#2e0c10', '#3a1014', '#46141a', '#521820', '#5e1c24', '#6a2028']);
    },
    skyAnim(g, t, V) {
      // costillas del pez que pasan al subir (parallax)
      const cy = V && V.cam ? V.cam.y : -40, off = ((-cy * 1.2) % 70 + 70) % 70;
      for (let y = -70 + off; y < 400; y += 70) {
        g.strokeStyle = '#7a2a2a'; g.lineWidth = 6; g.beginPath(); g.ellipse(320, y + 40, 300, 60, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
        g.strokeStyle = '#a84a3a'; g.lineWidth = 2; g.beginPath(); g.ellipse(320, y + 38, 300, 60, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
      }
      // luz al final, arriba (más fuerte cuanto más cerca)
      const k = H.clamp((-cy) / -TOP, 0, 1);
      glow(g, 320, -20, 120 + k * 120, '#fff0c0', 0.08 + k * 0.25, 5);
    },
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      // el fondo del estómago
      poly(g, [X1 - 30, 0, X2 + 30, 0, X2 + 30, D + 30, X1 - 30, D + 30], '#5a1a22');
      for (let x = X1 - 28; x < X2 + 28; x += 10) disc(g, x + 5, 2, 5, '#7a2a30');
      R(g, X1 - 30, -2, W + 60, 3, '#a84a4a');
      for (const S2 of soft) {
        const { X1: a, X2: b, Y } = S2;
        // repliegues de carne y cartílago
        poly(g, [a - 2, Y, b + 2, Y, b - 3, Y + 9, (a + b) / 2, Y + 13, a + 3, Y + 9], '#8a3a3a');
        R(g, a - 2, Y, b - a + 4, 2, '#e0a090'); R(g, a, Y + 3, b - a, 1, '#6a2028');
        for (let x = a + 2; x < b - 2; x += 7) disc(g, x, Y + 6, 1.4, '#b06060');
      }
    },
    wanim(g, t) {
      // las paredes del vientre
      for (const s of [-1, 1]) {
        const x0 = u(s * (WALL + 4));
        g.fillStyle = '#4a1218'; g.fillRect(s < 0 ? x0 - 300 : x0, u(TOP - 120), 300, u(-TOP + 300));
        for (let y = u(TOP - 120); y < u(200); y += 14) { disc(g, x0 + s * 3, y + Math.sin(y * 0.05 + t * 0.03) * 2, 7, '#6a1a22'); R(g, x0 - (s < 0 ? 2 : 0), y, 2, 14, '#8a3a3a'); }
      }
      // la boca abierta arriba (dientes)
      const ty = u(TOP), open = mouthOpen(pez._mt || 0), gap = open ? u(36) : u(6);
      g.fillStyle = '#2a0a0e'; g.fillRect(u(-WALL - 4), ty - u(40), u(2 * WALL + 8), u(16));
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
        const x = s * (gap + i * u(10));
        poly(g, [x, ty - u(24), x + s * u(10), ty - u(24), x + s * u(5), ty - u(10)], '#f4eedc');
        poly(g, [x, ty + u(4), x + s * u(10), ty + u(4), x + s * u(5), ty - u(10)], '#e8e0cc');
      }
      if (open) glow(g, 0, ty - u(30), u(30), '#fff4c8', 0.35);
    },
    wfront(g, t) {
      // la gota que cae
      const d = CL.drip;
      if (d) {
        if (d.warn > 0) { g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 0.5); R(g, u(d.x) - 1, u(d.y) - 6, 3, 6, '#c8e070'); g.globalAlpha = 1; }
        else { disc(g, u(d.x), u(d.y), 5, '#a8c850'); disc(g, u(d.x) - 1, u(d.y) - 2, 2, '#e8f8a0'); }
      }
      // el agua del mar que entra
      const wy = u(CL.water);
      g.fillStyle = 'rgba(30,70,90,0.82)'; g.fillRect(u(-WALL - 6), wy, u(2 * WALL + 12), u(400));
      for (let x = -WALL - 6; x < WALL + 6; x += 2) { const y = wy + Math.sin(x * 0.2 + t * 0.12) * 3; R(g, u(x), y, u(2), 3, '#7ab8c8'); }
      for (let i = 0; i < 12; i++) { const x = ((i * 23 + t * 0.4) % (2 * WALL)) - WALL; R(g, u(x), wy + 8 + (i % 4) * 6, 6, 1, '#a8d8e0'); }
    },
  });
  H.CLIMB = CL;
})();
