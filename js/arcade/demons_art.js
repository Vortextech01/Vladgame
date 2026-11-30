/* LA ESCALERA DIVINA — los demonios de las ocho pasiones, dibujados como monstruos.
   Inspirados en el icono de la Escalera: negros, alados, con cola y cadenas, ojos encendidos.
   Cada uno es la corrupción de algo bueno que Dios creó. */
'use strict';
(function () {
  const G = window.G, A = G.Art;

  // utilidades de dibujo
  let FL = null; // color de destello al recibir golpe
  const col = (c) => FL || c;
  function poly(c, pts, fill) { c.fillStyle = col(fill); c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fill(); }
  function ell(c, x, y, rx, ry, fill, rot) { c.fillStyle = col(fill); c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, 6.283); c.fill(); }
  function line(c, x0, y0, x1, y1, w, stroke) { c.strokeStyle = col(stroke); c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
  function curve(c, pts, w, stroke) { c.strokeStyle = col(stroke); c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.stroke(); }
  function eye(c, x, y, r, iris, open) {
    if (open <= 0.05) { line(c, x - r, y, x + r, y, 1, '#000'); return; }
    c.save();
    c.globalAlpha *= 0.35; ell(c, x, y, r * 3, r * 3 * open, iris); c.restore();
    ell(c, x, y, r, r * open, '#fff6c8');
    ell(c, x, y, r * 0.55, r * 0.8 * open, iris);
    ell(c, x, y, r * 0.2, r * 0.6 * open, '#000');
  }
  function teeth(c, x0, y0, x1, y1, n, len, fill) {
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
      const dx = (x1 - x0) / n * 0.45;
      poly(c, [x - dx, y, x + dx, y, x, y + len], fill || '#e8dcb0');
    }
  }
  function tatters(c, x0, x1, y, len, t, fill, n) {
    n = n || 8;
    const pts = [x0, y];
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = x0 + (x1 - x0) * u;
      pts.push(x + Math.sin(t * 3 + i) * 2, y + len * (0.6 + 0.4 * Math.abs(Math.sin(i * 1.7 + t))));
    }
    pts.push(x1, y);
    poly(c, pts, fill);
  }
  function chain(c, x0, y0, x1, y1, t) {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 4));
    for (let i = 0; i < n; i++) {
      const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * 3.14) * 4;
      c.strokeStyle = col('#7a7a84'); c.lineWidth = 1;
      c.beginPath(); c.ellipse(x, y, 2, 1.4, i % 2 ? 0 : 1.57, 0, 6.283); c.stroke();
    }
  }
  function tail(c, x0, y0, len, t, fill) {
    const pts = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(x0 - u * len, y0 - Math.sin(u * 3 + t * 2) * 6 * u - u * u * 10); }
    curve(c, pts, 3, fill);
    const ex = pts[pts.length - 2], ey = pts[pts.length - 1];
    poly(c, [ex, ey - 4, ex - 6, ey, ex, ey + 4], fill);
  }
  function batWing(c, x, y, span, t, fill, inner, up) {
    const f = Math.sin(t * 4) * 0.25 + (up || 0);
    const tips = [];
    for (let k = 0; k < 4; k++) { const a = -2.6 + k * 0.42 - f; tips.push([x + Math.cos(a) * span * (0.7 + k * 0.1), y + Math.sin(a) * span * (0.7 + k * 0.1)]); }
    const pts = [x, y];
    for (let k = 0; k < 4; k++) { pts.push(tips[k][0], tips[k][1]); if (k < 3) pts.push((tips[k][0] + tips[k + 1][0]) / 2 + 3, (tips[k][1] + tips[k + 1][1]) / 2 + 9); }
    pts.push(x + 4, y + 10);
    poly(c, pts, inner);
    for (const [tx, ty] of tips) line(c, x, y, tx, ty, 1.5, fill);
  }

  // pose: cuánto levanta/baja la garra (-1..1) y cuánto abre la boca (0..1)
  function poseOf(e) {
    const s = e.state, st = e.st;
    let a = Math.sin(e.t * 2) * 0.15, mouth = 0.15 + 0.1 * Math.sin(e.t * 3), lean = 0;
    if (s === 'windup' || s === 'leapPrep' || s === 'dashPrep') { a = -1; lean = -0.15; }
    if (s === 'strike') { a = Math.min(1, -1 + st / 0.07); lean = 0.25; mouth = 0.6; }
    if (s === 'dash') { a = 0.6; lean = 0.4; mouth = 0.8; }
    if (s === 'cast' || s === 'roar' || s === 'phase' || s === 'pull') { mouth = 1; a = -0.6; }
    if (s === 'stagger' || s === 'hurt') { lean = -0.3; a = -0.3; mouth = 0.5; }
    if (s === 'nap') { mouth = 0; a = 0.8; lean = 0.2; }
    return { a, mouth, lean };
  }

  const D = {};
  // 1. GULA — la boca que nunca se llena: un saco hinchado con una boca en el vientre
  D.gula = function (c, e, P) {
    const t = e.t, br = Math.sin(t * 2) * 1.5;
    for (let i = 0; i < 7; i++) { const a = t * 3 + i * 0.9; ell(c, Math.cos(a) * 30, -50 + Math.sin(a * 1.3) * 22, 1, 1, '#101010'); }
    ell(c, -6, -2, 10, 4, '#1e2410'); ell(c, 14, -2, 10, 4, '#1e2410');
    ell(c, 0, -34, 34 + br, 30 + br, '#3e4a22');
    ell(c, -8, -40, 22, 18, '#4e5c2c');
    for (let i = 0; i < 5; i++) curve(c, [-20 + i * 9, -60, -16 + i * 9, -44, -22 + i * 9, -26], 1, '#5a2848');
    const mo = P.mouth;
    ell(c, 10, -32, 9 + mo * 6, 6 + mo * 16, '#120404');
    teeth(c, 2 - mo * 4, -38 - mo * 12, 18 + mo * 4, -38 - mo * 12, 6, 6 + mo * 3);
    teeth(c, 2 - mo * 4, -26 + mo * 12, 18 + mo * 4, -26 + mo * 12, 6, -6 - mo * 3);
    if (mo > 0.5) ell(c, 10, -30 + mo * 6, 5, 3, '#a02030');
    for (let i = 0; i < 3; i++) line(c, 6 + i * 5, -24 + mo * 12, 6 + i * 5, -16 + mo * 12 + Math.sin(t * 4 + i) * 3, 1, '#a8c040');
    ell(c, -4, -66, 10, 8, '#4e5c2c');
    poly(c, [-10, -70, -14, -80, -6, -72], '#d8d0b0'); poly(c, [2, -72, 4, -82, 8, -71], '#d8d0b0');
    eye(c, -6, -67, 1.6, '#d8ff40', 1); eye(c, 0, -69, 1.4, '#d8ff40', 1); eye(c, 5, -66, 1.6, '#d8ff40', 1);
    const ax = 26, ay = -44, aa = P.a * 1.3;
    const hx = ax + Math.cos(aa) * 14, hy = ay + Math.sin(aa) * 14;
    line(c, ax, ay, hx, hy, 7, '#3e4a22');
    const bx = hx + Math.cos(aa - 0.4) * 22, by = hy + Math.sin(aa - 0.4) * 22;
    poly(c, [hx, hy - 3, bx, by - 6, bx + 2, by + 6, hx, hy + 3], '#6a6a6e');
    line(c, hx, hy, bx, by - 3, 1, '#c8c8cc');
    line(c, bx - 4, by, bx, by + 6, 2, '#6a0a10');
  };
  // 2. LUJURIA — la máscara hermosa sobre un cuerpo de serpiente; al atacar, la máscara se abre en fauces
  D.lujuria = function (c, e, P) {
    const t = e.t;
    const pts = [];
    for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(-u * 34 + Math.sin(u * 7 + t * 2) * 5, -2 - Math.sin(u * 3.14) * 10 + u * 4); }
    curve(c, pts, 9, '#2a0612'); curve(c, pts, 5, '#4a0c20');
    for (let i = 0; i < 6; i++) { const x = -i * 6 - 4, y = -4 - Math.sin(i * 0.6) * 8; ell(c, x, y, 2, 2, '#8a1030'); line(c, x, y, x - 3, y - 4, 1, '#120206'); }
    curve(c, [0, -2, 2 + P.lean * 10, -30, 0 + P.lean * 14, -60], 10, '#1a0410');
    tatters(c, -12 + P.lean * 10, 12 + P.lean * 10, -66, 54, t, '#6a0a24', 9);
    tatters(c, -8 + P.lean * 10, 8 + P.lean * 10, -64, 40, t + 1, '#a01838', 6);
    const hx = P.lean * 14, hy = -72;
    const mo = P.mouth > 0.5 ? (P.mouth - 0.5) * 2 : 0;
    ell(c, hx, hy, 8, 10, '#ece0e0');
    ell(c, hx + 2, hy - 2, 1.8, 2.6, '#050002'); ell(c, hx - 3, hy - 2, 1.8, 2.6, '#050002');
    line(c, hx + 2, hy, hx + 2, hy + 6, 1, '#8a0a20'); line(c, hx - 3, hy, hx - 3, hy + 5, 1, '#8a0a20');
    if (mo > 0) {
      ell(c, hx, hy + 6 + mo * 6, 6, 3 + mo * 7, '#120004');
      teeth(c, hx - 5, hy + 4, hx + 5, hy + 4, 5, 3 + mo * 3);
      teeth(c, hx - 5, hy + 10 + mo * 10, hx + 5, hy + 10 + mo * 10, 5, -3 - mo * 3);
    } else line(c, hx - 2, hy + 6, hx + 3, hy + 6, 1, '#a02040');
    poly(c, [hx - 10, hy - 8, hx, hy - 16, hx + 10, hy - 8, hx + 6, hy + 2, hx - 6, hy + 2], '#3a0414');
    const sx = 6 + P.lean * 12, sy = -54, aa = P.a * 1.2 - 0.2;
    const ex = sx + Math.cos(aa) * 16, ey = sy + Math.sin(aa) * 16;
    line(c, sx, sy, ex, ey, 2, '#1a0410');
    for (let k = -2; k <= 2; k++) line(c, ex, ey, ex + Math.cos(aa + k * 0.18) * 14, ey + Math.sin(aa + k * 0.18) * 14, 1, '#0a0004');
    for (let i = 0; i < 3; i++) { const x = -20 + i * 18, y = -2; ell(c, x, y, 3, 2.5, '#a0102a'); line(c, x, y, x + 3, y - 5, 1, '#1a3010'); }
  };
  // 3. AVARICIA — encorvada bajo su saco de oro, atada por sus propias cadenas
  D.avaricia = function (c, e, P) {
    const t = e.t;
    ell(c, -16, -46, 18, 20, '#5a3a14');
    for (let i = 0; i < 9; i++) ell(c, -22 + (i % 3) * 7, -58 + Math.floor(i / 3) * 7, 3, 2, '#e6c25a');
    ell(c, 0, -34, 15, 24, '#2a2a1a', P.lean + 0.3);
    line(c, -4, -12, -8, 0, 4, '#2a2a1a'); line(c, 6, -12, 8, 0, 4, '#2a2a1a');
    chain(c, -14, -50, 14, -20, t); chain(c, 14, -52, -14, -18, t); chain(c, -2, -10, 22, 0, t);
    const hx = 12 + P.lean * 10, hy = -54;
    ell(c, hx, hy, 9, 8, '#3a3a24');
    poly(c, [hx - 8, hy - 6, hx - 6, hy - 13, hx - 3, hy - 7, hx, hy - 14, hx + 3, hy - 7, hx + 6, hy - 13, hx + 8, hy - 6], '#e6c25a');
    eye(c, hx + 2, hy, 3.5, '#40ff70', 1);
    teeth(c, hx - 3, hy + 5, hx + 7, hy + 5, 4, 3, '#e6c25a');
    if (e.blocks && ['chase', 'windup', 'patrol'].includes(e.state)) {
      ell(c, 22, -32, 6, 20, '#a8822c'); ell(c, 23, -32, 4, 16, '#e6c25a');
      ell(c, 24, -32, 2, 2, '#40ff70');
    }
    const sx = 10, sy = -40, aa = P.a * 1.3;
    const ex = sx + Math.cos(aa) * 20, ey = sy + Math.sin(aa) * 20;
    line(c, sx, sy, ex, ey, 3, '#3a3a24');
    for (let k = -1; k <= 1; k++) line(c, ex, ey, ex + Math.cos(aa + k * 0.3) * 10, ey + Math.sin(aa + k * 0.3) * 10, 1.5, '#e6c25a');
  };
  // 4. IRA — una bestia de piedra negra que arde por dentro
  D.ira = function (c, e, P) {
    const t = e.t, glow = 0.6 + 0.4 * Math.sin(t * 6), rage = 1 - e.hp / e.maxHp;
    for (let i = 0; i < 6; i++) { const x = -14 + i * 6, y = -80 - ((t * 30 + i * 13) % 30); c.globalAlpha = 0.35; ell(c, x, y, 4, 4, '#2a2a2a'); c.globalAlpha = 1; }
    line(c, -8, -20, -12, 0, 8, '#120806'); line(c, 8, -20, 10, 0, 8, '#120806');
    ell(c, 0 + P.lean * 10, -42, 22, 26, '#140806');
    const cr = `rgba(255,${120 + Math.round(60 * glow)},30,${0.6 + rage * 0.4})`;
    curve(c, [-10, -60, -4, -46, -12, -34, -6, -22], 1.5, cr); curve(c, [8, -58, 4, -44, 12, -30], 1.5, cr); curve(c, [-16, -44, 0, -40, 14, -46], 1, cr);
    const hx = 6 + P.lean * 14, hy = -70;
    ell(c, hx, hy, 11, 10, '#1a0a06');
    curve(c, [hx - 6, hy - 6, hx - 16, hy - 14, hx - 18, hy - 26, hx - 12, hy - 30], 4, '#2a1a10');
    curve(c, [hx + 6, hy - 6, hx + 14, hy - 16, hx + 12, hy - 28, hx + 18, hy - 32], 4, '#2a1a10');
    for (let i = 0; i < 7; i++) { const fx = hx - 12 + i * 4, fh = 8 + Math.sin(t * 12 + i * 2) * 4 + rage * 8; poly(c, [fx - 2, hy - 6, fx, hy - 6 - fh, fx + 2, hy - 6], i % 2 ? '#ff7a20' : '#ffd040'); }
    eye(c, hx + 2, hy - 1, 2.2, '#ffe040', 1); eye(c, hx + 8, hy - 1, 2, '#ffe040', 1);
    ell(c, hx + 4, hy + 5, 6, 2 + P.mouth * 4, '#ff5010');
    teeth(c, hx - 1, hy + 3, hx + 9, hy + 3, 4, 2 + P.mouth * 2);
    const sx = 14, sy = -54, aa = P.a * 1.4;
    const ex = sx + Math.cos(aa) * 22, ey = sy + Math.sin(aa) * 22;
    line(c, sx, sy, ex, ey, 8, '#140806');
    curve(c, [sx + 2, sy, (sx + ex) / 2, (sy + ey) / 2 + 2, ex, ey], 1.5, cr);
    const bx = ex + Math.cos(aa) * 26, by = ey + Math.sin(aa) * 26;
    poly(c, [ex, ey - 2, bx, by, ex, ey + 4], '#3a2a2a');
    line(c, ex, ey, bx, by, 1.5, '#ff9a30');
  };
  // 5. TRISTEZA — una figura velada que flota y llora sin consuelo
  D.tristeza = function (c, e, P) {
    const t = e.t;
    tatters(c, -14, 14, -58, 58, t, '#1c2436', 10);
    tatters(c, -10, 10, -56, 46, t + 2, '#2a3448', 7);
    poly(c, [-14, -58, -10, -76, 0, -84, 10, -76, 14, -58, 8, -52, -8, -52], '#2a3448');
    ell(c, 2, -66, 7, 9, '#040408');
    eye(c, 0, -68, 1.3, '#a0d0ff', 1); eye(c, 5, -68, 1.3, '#a0d0ff', 1);
    line(c, 0, -66, 0, -54 + Math.sin(t * 2) * 2, 1, '#0a0a14'); line(c, 5, -66, 5, -56, 1, '#0a0a14');
    for (let i = 0; i < 3; i++) { const y = -60 + ((t * 40 + i * 20) % 50); ell(c, 2 + i * 2, y, 1, 1.6, '#80b0ff'); }
    ell(c, 2, -58, 3, 1 + P.mouth * 4, '#000');
    for (const s of [-1, 1]) {
      const sx = s * 10, aa = 1.4 + (s > 0 ? P.a * 0.8 : 0) + Math.sin(t * 1.5 + s) * 0.1;
      const ex = sx + Math.cos(aa) * 34 * (s > 0 ? 1 : 0.9), ey = -54 + Math.sin(aa) * 34;
      curve(c, [sx, -54, (sx + ex) / 2 + s * 4, (-54 + ey) / 2, ex, ey], 2, '#1c2436');
      for (let k = -1; k <= 1; k++) line(c, ex, ey, ex + k * 2, ey + 6, 1, '#c8d8f0');
    }
  };
  // 6. ACEDIA — una masa desplomada que no quiere moverse; un reloj de arena le cuelga del cuello
  D.acedia = function (c, e, P) {
    const t = e.t, sleep = e.state === 'nap';
    ell(c, 0, -26, 36, 26 + Math.sin(t * 1.2) * 1.5, '#3a3a3c');
    ell(c, -10, -34, 24, 16, '#46464a');
    for (let i = 0; i < 5; i++) curve(c, [-30 + i * 14, -6, -28 + i * 14, -18, -32 + i * 14, -28], 1, '#2a2a2c');
    const hx = 22 + P.lean * 10, hy = -40;
    ell(c, hx, hy, 14, 11, '#4a4a4e');
    const op = sleep ? 0 : 0.25 + 0.2 * Math.abs(Math.sin(t * 0.5));
    eye(c, hx - 2, hy - 3, 3, '#d8c040', op); eye(c, hx + 7, hy - 3, 3, '#d8c040', op);
    ell(c, hx + 3, hy + 5, 7, 1.5 + P.mouth * 4, '#140c0c');
    line(c, hx + 3, hy + 6, hx + 3, hy + 14 + Math.sin(t) * 2, 1, '#8a8a70');
    chain(c, hx - 6, hy + 6, hx - 2, hy + 26, t);
    poly(c, [hx - 6, hy + 24, hx + 2, hy + 24, hx - 2, hy + 30, hx + 2, hy + 36, hx - 6, hy + 36, hx - 2, hy + 30], '#a8822c');
    ell(c, hx - 2, hy + 33, 2, 1.5, '#d8c890');
    const sx = 26, sy = -26, aa = 0.6 + P.a * 1.1;
    const ex = sx + Math.cos(aa) * 26, ey = sy + Math.sin(aa) * 26;
    line(c, sx, sy, ex, ey, 9, '#3a3a3c');
    for (let k = -1; k <= 1; k++) line(c, ex, ey, ex + Math.cos(aa + k * 0.35) * 9, ey + Math.sin(aa + k * 0.35) * 9, 2, '#1a1a1a');
    for (let i = 0; i < 6; i++) { const a2 = t * 0.4 + i; ell(c, Math.cos(a2) * 40, -40 + Math.sin(a2 * 0.7) * 20, 0.8, 0.8, '#8a8a80'); }
    if (sleep) { c.fillStyle = col('#c0c0d0'); c.font = '8px serif'; c.fillText('z', hx + 12, hy - 14 - (t * 8) % 10); }
  };
  // 7. VANAGLORIA — un espejo por rostro y una cola de ojos que solo quiere ser mirada
  D.vanagloria = function (c, e, P) {
    const t = e.t;
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI / 2 + (k - 4) * 0.28 + Math.sin(t) * 0.03, R = 46;
      const x = -4 + Math.cos(a) * R, y = -56 + Math.sin(a) * R;
      line(c, -4, -56, x, y, 2, k % 2 ? '#0e5a5a' : '#1a3a7a');
      ell(c, x, y, 5, 4, '#0e3a4a');
      const blink = Math.max(0, Math.sin(t * 2 + k * 1.3));
      eye(c, x, y, 2.2, '#40c0b0', 0.3 + blink * 0.7);
    }
    tatters(c, -10, 10, -58, 58, t, '#0e4a56', 8);
    poly(c, [-10, -58, 10, -58, 8, -30, -8, -30], '#1a6a7a');
    line(c, -10, -58, 10, -58, 2, '#e6c25a'); line(c, 0, -58, 0, -10, 1, '#e6c25a');
    const hx = 2 + P.lean * 12, hy = -72;
    ell(c, hx, hy, 9, 12, '#e6c25a');
    const g = c.createLinearGradient(hx - 8, hy - 10, hx + 8, hy + 10);
    g.addColorStop(0, FL || '#f0f4ff'); g.addColorStop(0.5, FL || '#8a9ab0'); g.addColorStop(1, FL || '#dce4f0');
    c.fillStyle = g; c.beginPath(); c.ellipse(hx, hy, 7, 10, 0, 0, 6.283); c.fill();
    line(c, hx - 4, hy - 6, hx + 2, hy + 4, 1, '#ffffff');
    if (P.mouth > 0.5) { ell(c, hx, hy + 2, 4, 5 * P.mouth, '#000'); teeth(c, hx - 3, hy - 1, hx + 3, hy - 1, 3, 2); }
    const sx = 8, sy = -50, aa = P.a * 1.3;
    const ex = sx + Math.cos(aa) * 14, ey = sy + Math.sin(aa) * 14;
    line(c, sx, sy, ex, ey, 2, '#1a6a7a');
    line(c, ex, ey, ex + Math.cos(aa) * 30, ey + Math.sin(aa) * 30, 1.5, '#e8f0ff');
  };
  // 8. SOBERBIA — el dragón de fauces abiertas del icono, coronado, con alas de murciélago
  D.soberbia = function (c, e, P) {
    const t = e.t, ph = e.phase || 1;
    batWing(c, -6, -70, 56, t, '#050308', '#1a0e26', P.a < 0 ? 0.3 : 0);
    const body = [];
    for (let i = 0; i <= 16; i++) { const u = i / 16; body.push(-30 + u * 40 + Math.sin(u * 6 + t) * 3, -4 - Math.sin(u * 3.14) * 14 - (u > 0.6 ? (u - 0.6) * 140 : 0)); }
    curve(c, body, 16, '#0a0610'); curve(c, body, 10, '#1a1028');
    for (let i = 2; i < body.length - 4; i += 4) ell(c, body[i], body[i + 1] - 4, 2, 1.5, '#3a2a50');
    tail(c, -30, -4, 30, t, '#0a0610');
    const nx = body[body.length - 2], ny = body[body.length - 1];
    const hx = nx + 6 + P.lean * 14, hy = ny - 8;
    const jaw = P.mouth;
    poly(c, [hx - 10, hy - 10, hx + 20, hy - 6, hx + 24, hy, hx + 4, hy + 2, hx - 8, hy + 4], '#140a1e');
    poly(c, [hx - 6, hy + 4, hx + 22, hy + 6 + jaw * 14, hx + 18, hy + 10 + jaw * 14, hx - 6, hy + 10], '#140a1e');
    if (jaw > 0.2) {
      c.save(); c.globalAlpha = 0.6 * jaw; ell(c, hx + 14, hy + 4 + jaw * 7, 9, 3 + jaw * 6, '#b060ff'); c.restore();
      teeth(c, hx + 2, hy + 1, hx + 22, hy + 1, 6, 4);
      teeth(c, hx + 2, hy + 6 + jaw * 12, hx + 20, hy + 6 + jaw * 12, 6, -4);
    }
    eye(c, hx + 6, hy - 5, 2, '#ff2020', 1); eye(c, hx, hy - 6, 1.6, '#ff2020', 1);
    if (ph >= 2) eye(c, hx + 12, hy - 4, 1.4, '#ff2020', 1);
    if (ph >= 3) { eye(c, hx - 4, hy - 2, 1.2, '#ff2020', 1); eye(c, hx + 16, hy - 3, 1.2, '#ff2020', 1); }
    poly(c, [hx - 8, hy - 9, hx - 6, hy - 20, hx - 2, hy - 12, hx + 2, hy - 22, hx + 5, hy - 12, hx + 9, hy - 20, hx + 10, hy - 8], '#e6c25a');
    curve(c, [hx - 6, hy - 8, hx - 18, hy - 16, hx - 20, hy - 26], 3, '#2a2030');
    const sx = nx + 2, sy = ny + 26, aa = P.a * 1.3;
    const ex = sx + Math.cos(aa) * 20, ey = sy + Math.sin(aa) * 20;
    line(c, sx, sy, ex, ey, 5, '#0a0610');
    for (let k = -1; k <= 1; k++) line(c, ex, ey, ex + Math.cos(aa + k * 0.3) * 12, ey + Math.sin(aa + k * 0.3) * 12, 1.5, '#c0a0ff');
    if (ph >= 3) for (let i = 0; i < 4; i++) curve(c, [body[i * 8] || 0, (body[i * 8 + 1] || 0) - 2, (body[i * 8] || 0) + 3, (body[i * 8 + 1] || 0) + 4], 1, '#c080ff');
  };

  // Dibuja un demonio. Al morir se deshace en ceniza.
  A.drawDemon = function (c, e) {
    const P = poseOf(e);
    const fn = D[e.passion.id];
    c.save();
    c.translate(Math.round(e.x), Math.round(e.y + (e.hover ? Math.sin(e.t * 1.5) * 2 : 0)));
    c.scale(e.face, 1);
    let alpha = e.alphaMul != null ? e.alphaMul : 1;
    if (e.dead) alpha *= Math.max(0, 1 - e.deathT / 1.6);
    if (e.isDecoy && G.Game.player && G.Game.player.wflags && G.Game.player.wflags.revealDecoys) alpha *= 0.3;
    c.globalAlpha = alpha;
    FL = e.flash > 0 ? '#ffffff' : e.glint > 0.18 ? (e.glintCol === '#ffffff' ? null : null) : null;
    if (e.dead) FL = e.deathT < 0.15 ? '#ffffff' : null;
    fn(c, e, P);
    FL = null;
    c.restore();
    c.globalAlpha = 1;
    if (e.glint > 0 && !e.dead) {
      const red = e.glintCol !== '#ffffff';
      c.save(); c.globalAlpha = Math.min(1, e.glint * 4);
      const gx = e.x + e.face * (e.w * 0.6), gy = e.y - e.h * 0.75;
      c.fillStyle = red ? '#ff2a2a' : '#ffffff';
      c.beginPath(); c.moveTo(gx, gy - 7); c.lineTo(gx + 2, gy - 2); c.lineTo(gx + 7, gy); c.lineTo(gx + 2, gy + 2); c.lineTo(gx, gy + 7); c.lineTo(gx - 2, gy + 2); c.lineTo(gx - 7, gy); c.lineTo(gx - 2, gy - 2); c.closePath(); c.fill();
      c.restore();
    }
    if (e.state === 'stagger' && Math.floor(e.t * 8) % 2 === 0) { A.R(c, e.x - 1, e.y - e.h - 14, 3, 6, '#f4d060'); A.R(c, e.x - 1, e.y - e.h - 6, 3, 2, '#f4d060'); }
  };
})();
