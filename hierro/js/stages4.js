// Super Bible Bros — escenarios IV (dinámicos, con peligros que se pueden apagar en las reglas):
// el Mar Rojo, el Lago Peipus y la Escalera Divina.
(function () {
  'use strict';
  const PX = H.PX, S = PX.S, def = H.defStage;
  const { R, disc, poly, line, glow, cloud, crossL, fadeDown, u } = S;
  const sh = H.shade;

  // ---------- comunes ----------
  const hazOn = () => H.settings.hazards !== false;
  const BAD = ['respawn', 'ko', 'out', 'ultra', 'locked'];
  const hittable = (f) => f.isAlive() && !BAD.includes(f.state) && !(f.invinc > 0) && !(f.intang > 0);
  // golpe de escenario: la "fuente" es un objeto falso con dirección F
  function strike(M, f, h, sx, sy, F) { M.applyHit(null, f, h, f.x, f.y - 8, { x: sx, y: sy, F: F || 1, vx: 0 }); }
  function target(M) {
    const live = M.fighters.filter((f) => f.isAlive() && f.state !== 'respawn' && f.state !== 'ko' && f.state !== 'out');
    return live.length ? live[(Math.random() * live.length) | 0] : null;
  }
  // flecha de aviso en el borde de la pantalla (coordenadas de pantalla)
  function edgeWarn(g, t, side, y, col) {
    if ((t >> 3) % 2) return;
    const x = side < 0 ? 10 : 630, d = side < 0 ? 1 : -1;
    poly(g, [x, y - 12, x, y + 12, x + d * 16, y], '#140c10');
    poly(g, [x + d * 2, y - 8, x + d * 2, y + 8, x + d * 13, y], col);
    R(g, x + d * 20 - 2, y - 10, 4, 13, '#140c10'); R(g, x + d * 20 - 1, y - 9, 2, 10, col);
    R(g, x + d * 20 - 2, y + 5, 4, 4, '#140c10'); R(g, x + d * 20 - 1, y + 6, 2, 2, col);
  }
  const scrY = (V, wy) => V.oy + wy * V.zw;

  // =====================================================================
  // 17) EL MAR ROJO (Éx 14) — el fondo del mar abierto; olas que vuelven y los carros del Faraón
  // =====================================================================
  const HZ_WAVE = H.hb(0, 0, 'hF', 0, 0, 14, 9, 28, 52, 74, { fx: 'water' });
  const HZ_CART = H.hb(0, 0, 'hF', 0, 0, 12, 12, 36, 50, 86);
  const RS = { next: 480, ev: null, flip: false };
  function chariot(g, X, d, t) {
    // carro egipcio con caballo al galope (px de mundo, suelo en y=0)
    const leg = (t >> 2) % 2;
    g.save(); g.translate(X, 0); g.scale(d, 1);
    // caballo
    poly(g, [8, -22, 30, -24, 36, -30, 42, -34, 46, -30, 40, -24, 36, -16, 10, -14], '#140c10');
    poly(g, [10, -21, 30, -23, 36, -29, 41, -32, 44, -30, 38, -24, 34, -17, 11, -16], '#e8e0cc');
    R(g, 36, -36, 3, 5, '#b02a24'); R(g, 40, -31, 2, 1, '#140c10');
    for (const [lx, k] of [[12, 0], [18, 1], [28, 0], [33, 1]]) { const s = (leg + k) % 2 ? 4 : -3; line(g, lx, -15, lx + s, -1, '#140c10', 3); line(g, lx, -15, lx + s, -2, '#d8d0bc', 1); }
    // varas y carro
    line(g, -10, -14, 12, -18, '#5a3a1a', 2);
    R(g, -22, -24, 14, 12, '#140c10'); R(g, -21, -23, 12, 10, '#c89a3a'); R(g, -21, -23, 12, 2, '#f0c860');
    disc(g, -14, -6, 7, '#140c10'); disc(g, -14, -6, 5, '#8a5a2a'); disc(g, -14, -6, 1.5, '#f0c860');
    const sp = (t * 0.4) % Math.PI;
    for (let i = 0; i < 3; i++) { const a = sp + (i * Math.PI) / 3; line(g, -14 - Math.cos(a) * 5, -6 - Math.sin(a) * 5, -14 + Math.cos(a) * 5, -6 + Math.sin(a) * 5, '#f0c860', 1); }
    // auriga con lanza y tocado
    R(g, -18, -36, 7, 13, '#140c10'); R(g, -17, -35, 5, 11, '#f0e8d8'); R(g, -17, -30, 5, 2, '#2a5aa8');
    disc(g, -14, -39, 3, '#b07850'); R(g, -18, -43, 8, 4, '#2a5aa8'); R(g, -18, -40, 2, 5, '#f0c860');
    line(g, -22, -30, 6, -46, '#5a3a1a', 1); poly(g, [6, -46, 10, -49, 7, -44], '#d8d8e0');
    g.restore();
  }
  def({
    id: 'marrojo', name: ['El Mar Rojo', 'The Red Sea'], music: 'galilea',
    main: { x1: -86, x2: 86, depth: 26 },
    soft: [[-62, -30, -30], [30, 62, -30], [-16, 16, -56]],
    spawns: [-50, 50, -18, 18],
    reset() { RS.next = 480; RS.ev = null; RS.flip = false; },
    tick(M) {
      if (M.phase !== 'play' || !hazOn()) return;
      if (!RS.ev) {
        if (--RS.next <= 0) {
          const dir = Math.random() < 0.5 ? 1 : -1;
          RS.ev = { type: RS.flip ? 'cart' : 'wave', dir, warn: 100, x: -dir * 215, hit: new Set() };
          RS.flip = !RS.flip; RS.next = 660 + Math.random() * 420;
        }
        return;
      }
      const e = RS.ev;
      if (e.warn > 0) { if (e.warn % 25 === 0) H.Audio.sfx(e.type === 'wave' ? 'water' : 'rock'); e.warn--; return; }
      const wave = e.type === 'wave';
      e.x += e.dir * (wave ? 3.4 : 3.1);
      if (!wave && M.frame % 6 === 0) M.fx.dust(e.x - e.dir * 12, 0, -e.dir, 1.2);
      for (const f of M.fighters) {
        if (e.hit.has(f) || !hittable(f)) continue;
        if (Math.abs(f.x - e.x) < (wave ? 16 : 13) && f.y > (wave ? -28 : -18) && f.y < 30) {
          e.hit.add(f);
          strike(M, f, wave ? HZ_WAVE : HZ_CART, e.x - e.dir * 10, f.y - 6, e.dir);
          if (wave) M.fx.burst(f.x, f.y - 8, '#bfe6ff', 1.1);
        }
      }
      if (Math.abs(e.x) > 230) RS.ev = null;
    },
    sky(g) {
      PX.bands(g, 0, 0, 640, 300, ['#2a1a3a', '#3e2246', '#5a2c4a', '#7a3a48', '#a04e44', '#c46a44', '#e08a4a', '#f0a85a']);
      R(g, 0, 300, 640, 60, '#f0a85a');
    },
    skyAnim(g, t) {
      // la columna de fuego y nube que guarda a Israel (Éx 14:19-20)
      const x = 520, fl = Math.sin(t * 0.08) * 2;
      glow(g, x, 140, 70, '#ffc070', 0.18, 4);
      for (let y = 30; y < 250; y += 3) { const w = 10 + Math.sin(y * 0.07 + t * 0.06) * 3 + (250 - y) * 0.03; R(g, x - w / 2 + fl * Math.sin(y * 0.05), y, w, 3, y % 9 ? '#ffb050' : '#ffe08a'); }
      for (let i = 0; i < 4; i++) cloud(g, x - 50 + ((t * 0.1 + i * 30) % 40), 14 + i * 6, 100, 22, ['#5a3a4a', '#8a5a5a', '#c88a6a'], i + 70);
      for (let i = 0; i < 3; i++) { const cx = ((t * (0.12 + i * 0.05) + i * 260) % 900) - 160; cloud(g, cx, 30 + i * 22, 160, 22, ['#4a2a40', '#6a3a48', '#8a4a4a'], i + 80); }
    },
    layers: [
      {
        // el camino por el fondo del mar, hacia el horizonte, entre dos murallas de agua
        p: 0.05, draw(g, B) {
          poly(g, [B.l, 300, 240, 232, 400, 232, B.r, 300, B.r, 420, B.l, 420], '#c8a070');
          for (let i = 0; i < 9; i++) { const k = i / 9; R(g, 300 - 20 - k * 160, 236 + k * 60, 40 + k * 320, 1, '#b08858'); }
          // murallas de agua (perspectiva)
          for (const s of [-1, 1]) {
            const xa = 320 + s * 80, xb = 320 + s * 420;
            poly(g, [xa, 232, xa, 120, xb, 30, xb, 320], '#1e5a7a');
            poly(g, [xa, 120, xa + s * 6, 120, xb + s * 6, 30, xb, 30], '#bfe6f0');
            for (let i = 0; i < 14; i++) { const k = i / 14, x = xa + (xb - xa) * k; R(g, x, 120 - 90 * k + 4, 2, 120 + 160 * k, i % 2 ? '#2a6a8a' : '#18506e'); }
          }
          // el pueblo cruzando a lo lejos
          const r = PX.rng(14);
          for (let i = 0; i < 26; i++) { const x = 270 + r() * 100, y = 236 + r() * 14; R(g, x, y - 5, 2, 5, r() < 0.5 ? '#5a3a2a' : '#7a5a3a'); R(g, x, y - 7, 2, 2, '#c89060'); }
        },
      },
      {
        // peces y medusas dentro de los muros de agua
        p: 0.08, anim(g, t) {
          for (let i = 0; i < 10; i++) {
            const s = i % 2 ? 1 : -1, k = ((t * 0.0015 + i * 0.13) % 1), x = 320 + s * (110 + k * 280), y = 120 + i * 13 - k * 50;
            R(g, x, y, 5, 2, '#8ac8d8'); R(g, x + (s > 0 ? -2 : 5), y - 1, 2, 4, '#6aa8c0');
          }
        },
      },
      {
        p: 0.14, draw(g, B) {
          // Moisés sobre la roca, con el bastón alzado (sólo de fondo)
          poly(g, [60, 330, 70, 290, 96, 276, 128, 284, 140, 330], '#6a4a3a');
          poly(g, [70, 290, 96, 276, 128, 284, 120, 290, 96, 284], '#8a6a52');
          R(g, 96, 252, 9, 26, '#140c10'); R(g, 97, 253, 7, 24, '#9a3a2a'); R(g, 97, 262, 7, 3, '#e8dcc0');
          disc(g, 100, 249, 4, '#c8946a'); R(g, 96, 249, 9, 6, '#e8e8e8');
          line(g, 104, 258, 114, 226, '#140c10', 3); line(g, 104, 258, 114, 226, '#8a6a3a', 1);
          R(g, B.l, 330, B.r - B.l, 120, '#b08858');
        },
      },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      // lecho del mar: arena mojada, algas, conchas
      poly(g, [X1 - 6, -2, X2 + 6, -2, X2 - 10, D + 40, X1 + 10, D + 40], '#a88458');
      fadeDown(g, X1 - 6, 10, W + 12, D + 40, '#3a2820');
      R(g, X1 - 6, -4, W + 12, 6, '#d8b480'); R(g, X1 - 6, -4, W + 12, 1, '#f0d8a8');
      for (let x = X1; x < X2; x += 7) R(g, x, 1, 3, 1, '#8a6a42');
      const r = PX.rng(31);
      for (let i = 0; i < 16; i++) { const x = X1 + 6 + r() * (W - 12), y = 6 + r() * (D + 10); disc(g, x, y, 1 + r() * 2, r() < 0.5 ? '#c89a6a' : '#7a5a3a'); }
      for (let i = 0; i < 7; i++) { const x = X1 + 10 + r() * (W - 20); disc(g, x, -4, 2, '#f0d8d0'); R(g, x - 1, -5, 2, 1, '#d8a8a0'); }
      // charcos que reflejan el cielo
      for (let i = 0; i < 4; i++) { const x = X1 + 20 + i * (W / 4); R(g, x, -3, 14, 2, '#e8a060'); R(g, x + 2, -3, 6, 1, '#f8d0a0'); }
      // corales y rocas bajo las plataformas
      for (const P of soft) {
        const { X1: a, X2: b, Y } = P, cx = (a + b) / 2;
        poly(g, [a - 2, Y + 1, b + 2, Y + 1, b - 4, Y + 9, cx + 4, Y + 12, cx - 4, Y + 12, a + 4, Y + 9], '#7a5a4a');
        R(g, a - 2, Y - 2, b - a + 4, 4, '#a87a5a'); R(g, a - 2, Y - 2, b - a + 4, 1, '#d8a888');
        for (let i = 0; i < 4; i++) { const x = a + 4 + i * ((b - a - 8) / 3); line(g, x, Y + 2, x + Math.sin(i) * 3, Y + 22 + i * 3, '#c84a4a', 2); disc(g, x + Math.sin(i) * 3, Y + 22 + i * 3, 2, '#e86a5a'); }
      }
      // algas
      for (let i = 0; i < 6; i++) { const x = X1 + 14 + i * (W / 6); line(g, x, -2, x - 3, -12, '#3a7a4a', 2); line(g, x + 2, -2, x + 5, -9, '#4a8a5a', 1); }
    },
    wanim(g, t) {
      const e = RS.ev;
      if (e && e.type === 'cart' && e.warn <= 0) chariot(g, u(e.x), e.dir, t);
    },
    wfront(g, t) {
      const e = RS.ev;
      if (e && e.type === 'wave') {
        // la ola rompe sobre el lecho y lo cruza
        const X = u(e.x), d = e.dir;
        if (e.warn > 0) {
          const k = 1 - e.warn / 100, sx = u(-d * 96);
          g.globalAlpha = 0.6;
          for (let i = 0; i < 6; i++) disc(g, sx + d * i * 6, -4 - ((t * 1.5 + i * 7) % 18) * k, 2 + k * 3, '#e8f6ff');
          g.globalAlpha = 1;
        } else {
          for (let i = 0; i < 46; i++) {
            const x = X - d * i * 2, h = Math.max(0, 92 - i * 1.4) * (0.75 + 0.25 * Math.sin(t * 0.3 + i));
            R(g, x, -h, 2, h + 20, i < 6 ? '#bfe6f0' : '#2a7aa0');
            if (i > 4) R(g, x, -h, 2, 3, '#e8f8ff');
          }
          poly(g, [X, -92, X + d * 22, -84, X + d * 26, -66, X + d * 10, -74, X, -60], '#e8f8ff');
          g.globalAlpha = 0.5; for (let i = 0; i < 8; i++) disc(g, X + d * (4 + (i * 7) % 20), -30 - ((t * 3 + i * 11) % 60), 2, '#ffffff'); g.globalAlpha = 1;
        }
      }
      // el mar a los lados, bajo el nivel del camino
      for (const s of [-1, 1]) {
        for (let x = u(96); x < 1400; x += 4) {
          const wx = s * x, y = u(14) + Math.sin(x * 0.02 + t * 0.05) * 4;
          R(g, wx - (s < 0 ? 4 : 0), y, 4, 260, '#1a4a66'); if ((x >> 2) % 7 === 0) R(g, wx, y, 4, 1, '#bfe6f0');
        }
      }
    },
    front(g, t, V) {
      const e = RS.ev;
      if (e && e.warn > 0) edgeWarn(g, t, -e.dir, scrY(V, -14), e.type === 'wave' ? '#9ad8ff' : '#f0c860');
    },
  });

  // =====================================================================
  // 18) EL LAGO PEIPUS (1242, San Alejandro Nevski) — el hielo se agrieta y los témpanos se hunden
  // =====================================================================
  const HZ_CRACK = H.hb(0, 0, 'hF', 0, 0, 14, 9, 86, 58, 70, { fx: 'water' });
  const HZ_COLD = H.hb(0, 0, 'hF', 0, 0, 14, 6, 84, 78, 18, { fx: 'water' });
  const PE = { next: 540, crack: null, broken: null, dunk: new Map() };
  const FLOE_T = 1100;
  function floe(x1, x2, ph) {
    return {
      x1, x2, y: 4,
      path(t) {
        let dy = Math.sin(t * 0.03 + ph) * 1.2, dx = 0;
        if (hazOn()) {
          const c = (t + ph * 200) % FLOE_T;
          if (c > 740 && c <= 800) dx = (t % 4 < 2 ? 0.6 : -0.6);
          else if (c > 800 && c <= 860) dy += ((c - 800) / 60) * 44;
          else if (c > 860 && c <= 960) dy += 44;
          else if (c > 960 && c <= 1060) dy += 44 * (1 - (c - 960) / 100);
        }
        return [dx, dy];
      },
      draw(g, X1, X2, Y) {
        R(g, X1 - 1, Y - 1, X2 - X1 + 2, 9, '#140c10');
        R(g, X1, Y, X2 - X1, 7, '#a8d0e0'); R(g, X1, Y, X2 - X1, 2, '#f0f8ff'); R(g, X1 + 3, Y + 5, X2 - X1 - 6, 2, '#6a9ab0');
        line(g, X1 + 8, Y + 2, X1 + 14, Y + 5, '#6a9ab0', 1);
      },
    };
  }
  def({
    id: 'peipus', name: ['El Lago Peipus', 'Lake Peipus'], music: 'monasterio',
    main: { x1: -88, x2: 88, depth: 18 },
    soft: [[-54, -22, -32], [22, 54, -32]],
    movers: [floe(-140, -108, 0), floe(108, 140, 2.5)],
    spawns: [-50, 50, -18, 18], camX: 80,
    reset() { PE.next = 540; PE.crack = null; PE.broken = null; PE.dunk.clear(); },
    tick(M, t) {
      if (PE.broken && --PE.broken.t <= 0) PE.broken = null;
      if (M.phase !== 'play' || !hazOn()) return;
      // agua helada: quien cae al lago sale escupido una vez (luego se hunde)
      for (const f of M.fighters) {
        if (!hittable(f) || f.y < 13 || f.y > 40 || Math.abs(f.x) < 90) continue;
        if ((PE.dunk.get(f) || -1e9) > t - 360) continue;
        PE.dunk.set(f, t);
        strike(M, f, HZ_COLD, f.x, f.y + 10, -Math.sign(f.x) || 1);
        M.fx.burst(f.x, 12, '#d8f0ff', 1.3); M.fx.ring(f.x, 12, '#bfe6ff', 9);
      }
      // grietas en el hielo
      if (PE.crack) {
        const c = PE.crack;
        if (c.warn % 22 === 0) H.Audio.sfx('rock');
        if (--c.warn <= 0) {
          M.shake(6); H.Audio.sfx('break'); H.Audio.sfx('water');
          for (let i = 0; i < 5; i++) M.fx.burst(c.x + (i - 2) * 8, -2, i % 2 ? '#e8f6ff' : '#9ad0e8', 1);
          for (const f of M.fighters) {
            if (!hittable(f) || Math.abs(f.x - c.x) > 20 || f.y < -24 || f.y > 4) continue;
            strike(M, f, HZ_CRACK, c.x, 6, Math.sign(f.x - c.x) || 1);
          }
          PE.broken = { x: c.x, t: 330 }; PE.crack = null;
        }
        return;
      }
      if (--PE.next <= 0) {
        const tg = target(M);
        PE.crack = { x: H.clamp((tg ? tg.x : 0) + H.rand(-10, 10), -66, 66), warn: 110 };
        PE.next = 620 + Math.random() * 380;
      }
    },
    sky(g) {
      PX.bands(g, 0, 0, 640, 300, ['#3a4a6a', '#4a5a7a', '#5a6c8a', '#6c7e9a', '#8090aa', '#96a6ba', '#aebaca', '#c6d0da']);
      R(g, 0, 300, 640, 60, '#c6d0da');
    },
    skyAnim(g, t) {
      for (let i = 0; i < 4; i++) { const x = ((t * (0.08 + i * 0.03) + i * 230) % 1000) - 200; cloud(g, x, 20 + i * 24, 200, 28, ['#6a7a92', '#8a9ab0', '#b0bccc'], i + 90); }
      glow(g, 140, 70, 36, '#fff4d8', 0.2, 3); disc(g, 140, 70, 10, '#f4eedc');
    },
    layers: [
      {
        // orilla con abedules y la Piedra del Cuervo
        p: 0.04, draw(g, B) {
          poly(g, [B.l, 238, 60, 226, 160, 232, 260, 222, 380, 230, 480, 220, 560, 228, B.r, 232, B.r, 260, B.l, 260], '#4a5a6a');
          const r = PX.rng(5);
          for (let x = B.l; x < B.r; x += 6 + r() * 6) { const h = 16 + r() * 18, y = 232 - (x % 40) * 0.05; R(g, x, y - h, 2, h, '#e8e8e0'); R(g, x - 3, y - h - 2, 8, 7, '#5a6a6a'); }
          poly(g, [430, 236, 446, 216, 470, 212, 488, 236], '#3a3e4a'); R(g, 452, 214, 14, 2, '#8a8e9a');
          R(g, B.l, 240, B.r - B.l, 200, '#d8e4ec');
        },
      },
      {
        // los ejércitos: la mesnada de Nevski con sus estandartes y la caballería que se hunde a lo lejos
        p: 0.08, anim(g, t) {
          for (let i = 0; i < 18; i++) { const x = 40 + i * 9, y = 252 + (i % 3) * 3; R(g, x, y - 9, 4, 9, '#5a2a2a'); disc(g, x + 2, y - 11, 2, '#c8a080'); R(g, x + 1, y - 15, 2, 4, '#8a8a92'); if (i % 4 === 0) { R(g, x + 4, y - 30, 1, 22, '#3a2a1a'); R(g, x + 5, y - 30, 9, 7, '#b02a24'); R(g, x + 8, y - 29, 2, 5, '#f0c860'); R(g, x + 6, y - 27, 6, 1, '#f0c860'); } }
          for (let i = 0; i < 10; i++) {
            const x = 430 + i * 14, sink = (i % 3 === 0) ? ((t * 0.05 + i * 13) % 30) : 0, y = 254 + sink * 0.4;
            g.save(); g.beginPath(); g.rect(x - 8, 220, 20, 254 - 220 + 1); g.clip();
            R(g, x - 5, y - 10, 12, 7, '#e8e8e8'); R(g, x - 1, y - 18, 5, 9, '#f0f0f0'); R(g, x, y - 16, 3, 1, '#140c10'); R(g, x + 1, y - 17, 1, 3, '#140c10');
            R(g, x - 2, y - 3, 2, 4, '#c8c8c8'); R(g, x + 4, y - 3, 2, 4, '#c8c8c8'); g.restore();
            if (sink) { R(g, x - 7, 253, 16, 2, '#4a6a7a'); R(g, x - 5, 252, 3, 1, '#e8f6ff'); }
          }
        },
      },
      {
        p: 0.14, draw(g, B) {
          R(g, B.l, 300, B.r - B.l, 200, '#b8ccd8');
          const r = PX.rng(9);
          for (let i = 0; i < 30; i++) { const x = B.l + r() * (B.r - B.l), y = 302 + r() * 40; R(g, x, y, 10 + r() * 30, 1, '#e8f2f8'); }
        },
      },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      // hielo grueso con nieve encima
      poly(g, [X1 - 4, 0, X2 + 4, 0, X2, D, X2 - 8, D + 6, X1 + 8, D + 6, X1, D], '#7ab0c8');
      R(g, X1, 4, W, D - 4, '#8ac0d8');
      for (let y = 6; y < D; y += 5) R(g, X1 + 2, y, W - 4, 1, '#a8d4e6');
      const r = PX.rng(44);
      for (let i = 0; i < 10; i++) { const x = X1 + 8 + r() * (W - 16), y = 4 + r() * (D - 6); line(g, x, y, x + 6 + r() * 8, y + 2 + r() * 4, '#5a8aa6', 1); }
      R(g, X1 - 4, -4, W + 8, 6, '#f4f8fc'); R(g, X1 - 4, -5, W + 8, 1, '#ffffff');
      for (let x = X1; x < X2; x += 9) R(g, x, 1, 5, 1, '#c8dce8');
      // agua oscura bajo el hielo
      fadeDown(g, X1, D + 4, W, 40, '#1a2e3e');
      // plataformas: placas de hielo flotando, con carámbanos
      for (const P of soft) {
        const { X1: a, X2: b, Y } = P;
        poly(g, [a - 2, Y, b + 2, Y, b - 3, Y + 7, a + 3, Y + 7], '#8ac0d8');
        R(g, a - 2, Y - 3, b - a + 4, 4, '#f4f8fc'); R(g, a, Y + 2, b - a, 1, '#c8e4f0');
        const rr = PX.rng(a & 255);
        for (let x = a + 2; x < b - 2; x += 4) { const h = 3 + rr() * 9; poly(g, [x, Y + 6, x + 3, Y + 6, x + 1.5, Y + 6 + h], '#bfe0ee'); }
      }
    },
    wanim(g, t) {
      if (PE.crack) {
        const X = u(PE.crack.x), k = 1 - PE.crack.warn / 110, n = 3 + Math.floor(k * 6);
        const r = PX.rng(Math.round(PE.crack.x * 10));
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2, len = (14 + r() * 26) * Math.min(1, 0.3 + k);
          line(g, X, -2, X + Math.cos(a) * len, -2 + Math.abs(Math.sin(a)) * len * 0.15, (t >> 2) % 2 ? '#1a3a5a' : '#2a5a7a', 1);
        }
        if ((t >> 3) % 2) R(g, X - u(20), -5, u(40), 1, '#5a9ac0');
      }
      if (PE.broken) {
        const X = u(PE.broken.x), a = Math.min(1, PE.broken.t / 40);
        g.globalAlpha = a;
        R(g, X - u(18), -3, u(36), 5, '#1a3a52');
        for (let i = 0; i < 5; i++) { const x = X - u(16) + i * u(7), b = Math.sin(t * 0.1 + i) * 1.5; poly(g, [x, -4 + b, x + 12, -5 + b, x + 14, -1 + b, x + 1, 0 + b], '#d8ecf6'); }
        g.globalAlpha = 1;
      }
    },
    wfront(g, t) {
      // el lago abierto a los lados del hielo
      for (const s of [-1, 1]) {
        for (let x = u(88); x < 1400; x += 4) {
          const wx = s * x, y = u(12) + Math.sin(x * 0.025 + t * 0.04) * 2;
          R(g, wx - (s < 0 ? 4 : 0), y, 4, 260, '#1e3a4e'); if ((x >> 2) % 9 === 0) R(g, wx, y, 4, 1, '#9ac8dc');
        }
      }
    },
    front(g, t) {
      g.globalAlpha = 0.7;
      for (let i = 0; i < 60; i++) { const x = ((i * 67 + t * (0.6 + (i % 3) * 0.3)) % 700) - 30 + Math.sin(t * 0.02 + i) * 6, y = ((i * 41 + t * (0.8 + (i % 4) * 0.25)) % 380) - 10; R(g, x, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2, '#ffffff'); }
      g.globalAlpha = 1;
    },
  });

  // =====================================================================
  // 19) LA ESCALERA DIVINA (San Juan Clímaco) — peldaños que suben al cielo; demonios con garfios
  // =====================================================================
  const LA = [-150, 34], LB = [130, -130], NR = 7, LT = 1260, HIDE = 0.94;
  const HZ_HOOK = H.hb(0, 0, 'hF', 0, 0, 12, 8, 300, 34, 46, { fx: 'dark' });
  const DM = { next: 600, ev: null };
  const lp = (i, t) => (((hazOn() ? t : 0) + (i * LT) / NR) % LT) / LT;
  const lpos = (p) => [LA[0] + (LB[0] - LA[0]) * p, LA[1] + (LB[1] - LA[1]) * p];
  function rung(i) {
    // la posición base es la del cuadro 0; path devuelve el desplazamiento desde ahí
    const b0 = lpos(i / NR);
    return {
      x1: b0[0] - 12, x2: b0[0] + 12, y: b0[1], idx: i,
      path(t) {
        const p = lp(i, t), q = lpos(p);
        return [q[0] - b0[0], p >= HIDE ? -600 : q[1] - b0[1]];
      },
      draw(g, X1, X2, Y, t, P) {
        if (Y < -1000) return;
        const p = lp(i, t), a = p > HIDE - 0.05 ? Math.max(0, (HIDE - p) / 0.05) : 1;
        g.globalAlpha = a;
        R(g, X1 - 1, Y - 1, X2 - X1 + 2, 6, '#140c10');
        R(g, X1, Y, X2 - X1, 4, '#c89a4a'); R(g, X1, Y, X2 - X1, 1, '#f8e0a0'); R(g, X1, Y + 3, X2 - X1, 1, '#7a5a2a');
        g.globalAlpha = 1;
      },
    };
  }
  def({
    id: 'escalera', name: ['La Escalera Divina', 'The Divine Ladder'], music: 'celestial',
    main: { x1: -80, x2: 80, depth: 30 },
    soft: [[30, 66, -30]],
    movers: Array.from({ length: NR }, (_, i) => rung(i)),
    spawns: [-46, 46, -16, 16], camX: 80,
    reset() { DM.next = 600; DM.ev = null; },
    tick(M, t) {
      // el peldaño que llega arriba se deshace en luz: quien vaya encima cae
      for (const P of M.stage.plats) {
        if (!P.mover || lp(P.mover.idx, t + 1) < HIDE) continue;
        for (const f of M.fighters) if (f.ground === P) { f.ground = null; f.vy = 0.2; if (f.state !== 'attack' && f.state !== 'hitstun') f.setState('air'); }
      }
      if (M.phase !== 'play' || !hazOn()) return;
      if (!DM.ev) {
        if (--DM.next <= 0) {
          const tg = target(M), dir = Math.random() < 0.5 ? 1 : -1;
          DM.ev = { dir, warn: 80, x: -dir * 200, y: H.clamp(tg ? tg.y - 8 : -20, -110, 10), hit: new Set() };
          DM.next = 540 + Math.random() * 380;
        }
        return;
      }
      const e = DM.ev;
      if (e.warn > 0) { if (e.warn % 20 === 0) H.Audio.sfx('dark'); e.warn--; return; }
      e.x += e.dir * 3.6;
      for (const f of M.fighters) {
        if (e.hit.has(f) || !hittable(f)) continue;
        if (Math.abs(f.x - e.x) < 13 && Math.abs(f.y - 8 - e.y) < 14) { e.hit.add(f); strike(M, f, HZ_HOOK, e.x - e.dir * 8, e.y - 6, e.dir); }
      }
      if (Math.abs(e.x) > 220) DM.ev = null;
    },
    sky(g) {
      // fondo de oro, como en el icono
      PX.bands(g, 0, 0, 640, 300, ['#f8e8a8', '#f4dc90', '#eed07a', '#e6c264', '#dcb050', '#cf9c44', '#bf8a3c', '#a87634']);
      R(g, 0, 300, 640, 60, '#a87634');
    },
    skyAnim(g, t) {
      // la luz arriba, donde termina la escalera
      const x = 520, y = 30;
      glow(g, x, y, 80, '#fffbe8', 0.35, 5);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + t * 0.004; line(g, x, y, x + Math.cos(a) * 90, y + Math.sin(a) * 90, '#fff4c8', 1); }
      crossL(g, x, y - 10, 22, '#ffffff', 2);
      // ángeles que acompañan a los que suben
      for (let i = 0; i < 3; i++) { const ax = 440 + i * 40 + Math.sin(t * 0.02 + i) * 6, ay = 60 + i * 18 + Math.cos(t * 0.03 + i) * 4; poly(g, [ax - 8, ay, ax, ay - 6, ax + 8, ay], '#ffffff'); R(g, ax - 1, ay - 2, 3, 8, '#f4eedc'); disc(g, ax, ay - 4, 2, '#f0c8a0'); }
    },
    layers: [
      {
        // el Sinaí y el monasterio al pie
        p: 0.04, draw(g, B) {
          poly(g, [B.l, 280, 40, 250, 120, 190, 170, 150, 210, 170, 260, 210, 340, 240, 420, 236, B.r, 270, B.r, 400, B.l, 400], '#a8683e');
          poly(g, [120, 190, 170, 150, 210, 170, 190, 180, 160, 168], '#c8885a');
          R(g, 240, 250, 60, 24, '#d8b888'); for (let x = 244; x < 296; x += 8) R(g, x, 256, 3, 5, '#5a3a2a'); poly(g, [262, 250, 270, 236, 278, 250], '#8a5a3a'); crossL(g, 270, 228, 8, '#5a3a2a', 1);
          R(g, B.l, 290, B.r - B.l, 120, '#8a5a34');
        },
      },
      {
        // la escalera del icono, con monjes que suben y demonios que tiran de ellos
        p: 0.08, anim(g, t) {
          const ax = 60, ay = 330, bx = 500, by = 60;
          line(g, ax, ay, bx, by, '#7a4a20', 2); line(g, ax + 10, ay + 6, bx + 10, by + 6, '#7a4a20', 2);
          for (let k = 0; k < 1; k += 0.04) { const x = ax + (bx - ax) * k, y = ay + (by - ay) * k; line(g, x, y, x + 10, y + 6, '#9a6a30', 1); }
          for (let i = 0; i < 7; i++) {
            const k = ((t * 0.0006 + i / 7) % 1), x = ax + (bx - ax) * k + 4, y = ay + (by - ay) * k - 2;
            R(g, x - 2, y - 8, 5, 8, '#2a1a14'); disc(g, x, y - 10, 2, '#c8946a'); R(g, x - 2, y - 13, 5, 2, '#2a1a14');
          }
          for (let i = 0; i < 3; i++) { const k = 0.2 + i * 0.25, x = ax + (bx - ax) * k - 16 + Math.sin(t * 0.05 + i) * 4, y = ay + (by - ay) * k + 16; poly(g, [x - 6, y, x, y - 6, x + 6, y, x, y + 6], '#140c10'); R(g, x - 1, y - 2, 1, 1, '#ff3a2a'); R(g, x + 1, y - 2, 1, 1, '#ff3a2a'); line(g, x + 4, y - 2, x + 14, y - 12, '#140c10', 1); }
        },
      },
    ],
    plat(g, M, soft) {
      const { X1, X2, W, D } = M;
      // roca del monte con la entrada de la cueva del asceta
      poly(g, [X1 - 6, -2, X2 + 6, -2, X2 - 4, D, X2 - 24, D + 40, X1 + 30, D + 46, X1 + 2, D], '#8a5a3a');
      R(g, X1 - 6, -4, W + 12, 6, '#c8946a'); R(g, X1 - 6, -4, W + 12, 1, '#e8c090');
      const r = PX.rng(66);
      for (let i = 0; i < 14; i++) { const x = X1 + 8 + r() * (W - 16), y = 6 + r() * (D + 20); R(g, x, y, 6 + r() * 12, 2, '#6a4228'); }
      fadeDown(g, X1, 20, W, D + 30, '#3a2214');
      S.arch(g, u(-40) - 8, 22, 16, 22, '#2a1810');
      for (const P of soft) {
        const { X1: a, X2: b, Y } = P;
        R(g, a, Y, b - a, 5, '#8a5a3a'); R(g, a, Y, b - a, 1, '#e8c090');
        poly(g, [a + 2, Y + 5, b - 2, Y + 5, (a + b) / 2 + 4, Y + 24, (a + b) / 2 - 4, Y + 24], '#6a4228');
        // San Juan Clímaco escribiendo, de fondo
        R(g, (a + b) / 2 - 2, Y - 12, 6, 12, '#2a1a14'); disc(g, (a + b) / 2 + 1, Y - 14, 2.5, '#c8946a'); R(g, (a + b) / 2 - 1, Y - 11, 4, 8, '#e8e0cc');
      }
    },
    wanim(g, t) {
      // largueros de la escalera (los peldaños son las plataformas móviles)
      const x0 = u(LA[0]), y0 = u(LA[1]), x1 = u(LB[0]), y1 = u(LB[1]);
      for (const o of [-u(12), u(12)]) { line(g, x0 + o, y0 + 2, x1 + o, y1 + 2, '#140c10', 4); line(g, x0 + o, y0 + 2, x1 + o, y1 + 2, '#9a6a30', 2); }
      glow(g, x1, y1, 40, '#fff4c8', 0.3, 3);
    },
    wfront(g, t) {
      const e = DM.ev;
      if (!e || e.warn > 0) return;
      // demonio volando con su garfio
      const X = u(e.x), Y = u(e.y), d = e.dir, fl = (t >> 2) % 2 ? -4 : 3;
      poly(g, [X - d * 4, Y - 2, X - d * 22, Y - 12 + fl, X - d * 14, Y + 2], '#140c10');
      poly(g, [X - 6, Y - 6, X + 6, Y - 6, X + 4, Y + 8, X - 4, Y + 8], '#1a0e14');
      disc(g, X + d * 2, Y - 9, 5, '#1a0e14'); poly(g, [X - 3, Y - 13, X - 1, Y - 19, X + 1, Y - 13], '#1a0e14'); poly(g, [X + 3, Y - 13, X + 5, Y - 19, X + 6, Y - 12], '#1a0e14');
      R(g, X + d * 3, Y - 10, 2, 1, '#ff3a2a'); R(g, X + d * 6, Y - 10, 1, 1, '#ff3a2a');
      line(g, X + d * 4, Y, X + d * 18, Y + 8, '#3a3a42', 2); line(g, X + d * 18, Y + 8, X + d * 16, Y + 14, '#8a8a96', 2);
      line(g, X - d * 4, Y + 6, X - d * 14, Y + 14 + fl, '#1a0e14', 1);
    },
    front(g, t, V) {
      const e = DM.ev;
      if (e && e.warn > 0) edgeWarn(g, t, -e.dir, scrY(V, e.y), '#ff5a4a');
      // polvo dorado que flota
      g.globalAlpha = 0.5;
      for (let i = 0; i < 24; i++) { const x = ((i * 89 + t * 0.3) % 680) - 20, y = 360 - ((i * 53 + t * (0.4 + (i % 3) * 0.2)) % 380); R(g, x, y, 1, 1, '#fff4c8'); }
      g.globalAlpha = 1;
    },
  });
})();
