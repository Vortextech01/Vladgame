/* LA ESCALERA DIVINA — escenarios de cada pasión, su versión purificada, sierras, incensarios,
   puntos de control, santuarios de virtud, enemigos menores y las armas de las virtudes */
'use strict';
(function () {
  const G = window.G, A = G.Art, R = A.R, L = A.L, H = A.helpers;

  // ---------- Paletas: cada pasión corrompe un lugar ----------
  Object.assign(A.PAL, {
    s_gula: { sky: ['#0a0c04', '#1c200a', '#3a3214'], st: ['#4a3a2a', '#36281c', '#5a4632', '#160e08'], top: '#6a7a28', amb: 0.4 },
    s_lujuria: { sky: ['#0c0208', '#2a0614', '#4a0a24'], st: ['#4a1a24', '#36101a', '#5e2230', '#16060a'], top: '#8a1a3a', amb: 0.42 },
    s_avaricia: { sky: ['#0a0804', '#1e1608', '#3a2a0c'], st: ['#5a4a24', '#3e3218', '#76602e', '#1a1408'], top: '#c8a040', amb: 0.4 },
    s_ira: { sky: ['#0e0202', '#3a0804', '#8a2808'], st: ['#2a1a16', '#1c100c', '#3a241e', '#0a0504'], top: '#ff6a20', amb: 0.34 },
    s_tristeza: { sky: ['#04060c', '#121a2a', '#26324a'], st: ['#3a4454', '#2a323e', '#4a5666', '#10141a'], top: '#6a7a90', amb: 0.46 },
    s_acedia: { sky: ['#0c0c0a', '#22201c', '#3c3a32'], st: ['#4a4842', '#38362f', '#5a5850', '#181714'], top: '#7a7868', amb: 0.44 },
    s_vanagloria: { sky: ['#02080a', '#0a2228', '#16404a'], st: ['#2a4a50', '#1c3640', '#3a6068', '#0a1618'], top: '#e6c25a', amb: 0.38 },
    s_soberbia: { sky: ['#030206', '#120a1e', '#2a1640'], st: ['#1e1828', '#14101c', '#2c2438', '#08060c'], top: '#8a50c0', amb: 0.4 },
    pure: { sky: ['#1a1a3a', '#6a5a7a', '#f0c890'], st: ['#d8cfbc', '#beb4a0', '#ece4d4', '#7a7264'], top: '#f8f0d8', amb: 0.12 },
  });
  A.EARTH.s_gula = 1; A.EARTH.s_ira = 1;

  const X = (A.extraBG = A.extraBG || {});
  const fog = (c, W, y0, col) => { const g = c.createLinearGradient(0, y0, 0, 270); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col); c.fillStyle = g; c.fillRect(0, y0, W, 270 - y0); };
  const glowSky = (s, x, y, r, col) => { const g = s.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); s.fillStyle = g; s.fillRect(0, 0, 480, 270); };

  // Gula: un banquete podrido, mesas sin fin, ganchos con carne, paredes de carne
  X.s_gula = function (layer, s, W) {
    glowSky(s, 240, 280, 260, 'rgba(140,160,40,0.25)');
    layer(0.08, (c, r) => {
      for (let x = 0; x < W; x += 30) { const h = 120 + r() * 80; R(c, x, 270 - h, 22, h, '#1a1608'); for (let y = 270 - h; y < 270; y += 18) R(c, x + 4, y, 14, 8, '#0e0c04'); }
    });
    layer(0.22, (c, r) => {
      for (let x = 0; x < W; x += 140) {
        R(c, x, 210, 120, 6, '#2a1a0c'); R(c, x + 6, 216, 4, 40, '#2a1a0c'); R(c, x + 110, 216, 4, 40, '#2a1a0c');
        for (let i = 0; i < 9; i++) { const fx = x + 8 + i * 12; c.fillStyle = ['#3a2a10', '#4a1a10', '#2a3010'][i % 3]; c.beginPath(); c.ellipse(fx, 206, 5 + r() * 3, 4 + r() * 4, 0, 0, 6.283); c.fill(); }
        R(c, x + 50, 196, 18, 10, '#c8c0a0'); R(c, x + 54, 190, 3, 6, '#c8c0a0');
      }
      for (let x = 30; x < W; x += 90) { R(c, x, 0, 1, 80 + r() * 40, '#3a3a30'); const y = 80 + r() * 40; L(c, x, y, x - 4, y + 6, '#5a5a50', 1); c.fillStyle = '#5a1a14'; c.beginPath(); c.ellipse(x - 3, y + 16, 6, 11, 0, 0, 6.283); c.fill(); }
    });
    layer(0.5, (c, r) => {
      for (let x = 0; x < W; x += 60) { c.fillStyle = '#3a1a1a'; c.beginPath(); c.ellipse(x + 20, 270, 40, 40 + r() * 30, 0, 0, 6.283); c.fill(); L(c, x + 4, 250, x + 30, 230, '#5a2a3a', 1); }
      fog(c, W, 150, 'rgba(120,140,40,0.2)');
    });
  };
  // Lujuria: velos rasgados, espejos rotos, rosas con espinas
  X.s_lujuria = function (layer, s, W) {
    glowSky(s, 240, 120, 240, 'rgba(180,20,80,0.25)');
    layer(0.08, (c, r) => {
      for (let x = 0; x < W; x += 22) { const h = 150 + r() * 120; c.fillStyle = x % 44 ? '#2a0410' : '#3a0618'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 22, 0); for (let k = 0; k < 5; k++) c.lineTo(x + 22 - k * 5, h - (k % 2) * 20); c.lineTo(x, h - 10); c.fill(); }
    });
    layer(0.25, (c, r) => {
      for (let x = 20; x < W; x += 120) {
        R(c, x, 120, 40, 90, '#1a060c'); R(c, x + 3, 123, 34, 84, '#4a3a48');
        for (let k = 0; k < 5; k++) L(c, x + 3 + r() * 34, 123 + r() * 84, x + 3 + r() * 34, 123 + r() * 84, '#1a060c', 1);
      }
      for (let x = 0; x < W; x += 8) { const h = 20 + r() * 30; L(c, x, 270, x + (r() - 0.5) * 10, 270 - h, '#1a0a08', 1); if (r() < 0.25) { c.fillStyle = '#8a0a24'; c.beginPath(); c.arc(x, 270 - h, 3, 0, 6.283); c.fill(); } }
    });
    layer(0.5, (c) => fog(c, W, 160, 'rgba(160,20,60,0.18)'));
  };
  // Avaricia: bóveda de oro, montañas de monedas, cadenas y jaulas
  X.s_avaricia = function (layer, s, W) {
    glowSky(s, 240, 290, 280, 'rgba(230,180,60,0.22)');
    layer(0.08, (c, r) => {
      for (let x = 0; x < W; x += 40) { R(c, x, 0, 6, 270, '#2a2010'); for (let y = 0; y < 270; y += 30) R(c, x, y, 40, 3, '#2a2010'); }
    });
    layer(0.22, (c, r) => {
      for (let i = 0; i < 6; i++) { const x = r() * W, w = 60 + r() * 60; for (let k = 0; k < w; k += 2) { const hh = Math.sin((k / w) * 3.14) * 40; R(c, x + k, 270 - hh - 20, 2, hh + 20, k % 6 ? '#8a6a20' : '#c8a040'); } }
      for (let x = 50; x < W; x += 130) {
        R(c, x, 0, 1, 60, '#5a5a60');
        R(c, x - 12, 60, 24, 34, '#1a1408'); for (let k = 0; k < 5; k++) R(c, x - 12 + k * 6, 60, 1, 34, '#8a8a90');
        R(c, x - 3, 80, 6, 12, '#c8c0a0'); R(c, x - 2, 76, 4, 4, '#c8c0a0');
      }
    });
    layer(0.5, (c, r) => { for (let x = 0; x < W; x += 30) { const y = r() * 120; for (let k = 0; k < 6; k++) { c.strokeStyle = '#3a3a40'; c.beginPath(); c.ellipse(x, y + k * 6, 2, 3, 0, 0, 6.283); c.stroke(); } } });
  };
  // Ira: campo de batalla ardiendo, espadas clavadas, ríos de lava
  X.s_ira = function (layer, s, W) {
    glowSky(s, 240, 300, 300, 'rgba(255,90,20,0.4)');
    layer(0.06, (c) => H.ridge(c, W, 270, 200, 40, 101, '#1a0604', [1, 2, 3, 6, 9]));
    layer(0.22, (c, r) => {
      for (let i = 0; i < 18; i++) { const x = r() * W, h = 20 + r() * 30, a = (r() - 0.5) * 0.6; L(c, x, 250, x + Math.sin(a) * h, 250 - h, '#2a2a2a', 2); L(c, x + Math.sin(a) * h * 0.8 - 4, 250 - h * 0.8, x + Math.sin(a) * h * 0.8 + 4, 250 - h * 0.8, '#2a2a2a', 1); }
      for (let x = 0; x < W; x += 3) { const h = 6 + Math.sin(x * 0.07) * 4; R(c, x, 270 - h, 3, h, x % 9 ? '#ff5010' : '#ffb030'); }
      R(c, 0, 250, W, 14, '#140604');
    });
    layer(0.5, (c, r) => { for (let x = 0; x < W; x += 40 + r() * 40) { const h = 40 + r() * 70; c.fillStyle = 'rgba(30,10,6,0.9)'; c.beginPath(); c.moveTo(x, 270); c.lineTo(x + 10, 270 - h); c.lineTo(x + 24, 270 - h * 0.6); c.lineTo(x + 30, 270); c.fill(); } });
  };
  // Tristeza: catedral inundada bajo la lluvia, estatuas que lloran
  X.s_tristeza = function (layer, s, W) {
    layer(0.08, (c) => {
      for (let x = 0; x < W; x += 80) {
        R(c, x, 0, 80, 270, '#0e1420');
        for (let yy = 0; yy < 120; yy++) { const w = yy < 18 ? 2 * Math.sqrt(Math.max(0, 324 - (18 - yy) ** 2)) : 36; R(c, x + 22 + (36 - w) / 2, 40 + yy, w, 1, '#1e2a3e'); }
        L(c, x + 40, 40, x + 30, 160, '#0e1420', 1); L(c, x + 34, 70, x + 52, 120, '#0e1420', 1);
      }
    });
    layer(0.25, (c, r) => {
      for (let x = 40; x < W; x += 110) {
        R(c, x, 180, 24, 70, '#141c2a'); R(c, x - 4, 250, 32, 6, '#141c2a');
        c.fillStyle = '#141c2a'; c.beginPath(); c.ellipse(x + 12, 176, 10, 12, 0, 0, 6.283); c.fill();
        R(c, x + 8, 174, 2, 1, '#8ab0e0'); R(c, x + 14, 174, 2, 1, '#8ab0e0'); L(c, x + 9, 176, x + 8, 200, '#3a5a8a', 1);
      }
      R(c, 0, 252, W, 18, 'rgba(30,50,80,0.7)');
      for (let x = 0; x < W; x += 9) R(c, x, 252 + (x % 3), 5, 1, '#4a6a9a');
    });
    layer(0.6, (c) => fog(c, W, 120, 'rgba(80,100,140,0.22)'));
  };
  // Acedia: un limbo gris de polvo, relojes rotos, telarañas, camas deshechas
  X.s_acedia = function (layer, s, W) {
    layer(0.08, (c) => fog(c, W, 0, 'rgba(120,115,100,0.25)'));
    layer(0.22, (c, r) => {
      for (let x = 30; x < W; x += 120) {
        const cy = 90 + r() * 60;
        c.strokeStyle = '#3a382e'; c.lineWidth = 3; c.beginPath(); c.arc(x, cy, 24, 0, 6.283); c.stroke();
        L(c, x, cy, x + 10, cy - 14, '#3a382e', 2); L(c, x, cy, x - 6, cy + 18, '#3a382e', 2);
        L(c, x - 20, cy + 10, x - 8, cy + 24, '#24221c', 1);
      }
      for (let x = 0; x < W; x += 160) { R(c, x + 20, 220, 70, 20, '#24221c'); R(c, x + 16, 206, 8, 34, '#24221c'); R(c, x + 30, 214, 50, 8, '#3a382e'); }
      for (let i = 0; i < 8; i++) { const x = r() * W; for (let k = 0; k < 6; k++) L(c, x, 0, x + Math.cos(k) * 30, Math.abs(Math.sin(k)) * 30, '#4a483e', 1); }
    });
    layer(0.6, (c) => fog(c, W, 140, 'rgba(110,105,90,0.3)'));
  };
  // Vanagloria: un salón de espejos, focos de luz, ojos de pavo real
  X.s_vanagloria = function (layer, s, W) {
    glowSky(s, 240, 0, 260, 'rgba(60,200,190,0.2)');
    layer(0.08, (c, r) => {
      for (let x = 0; x < W; x += 60) {
        R(c, x + 8, 40, 44, 180, '#c8a040'); R(c, x + 11, 43, 38, 174, '#1a3a44');
        const g = c.createLinearGradient(x + 11, 43, x + 49, 217); g.addColorStop(0, 'rgba(220,240,255,0.25)'); g.addColorStop(1, 'rgba(220,240,255,0)'); c.fillStyle = g; c.fillRect(x + 11, 43, 38, 174);
        R(c, x + 24, 120, 10, 20, '#0a1418'); R(c, x + 26, 112, 6, 8, '#0a1418');
      }
    });
    layer(0.25, (c, r) => {
      for (let x = 0; x < W; x += 100) { c.fillStyle = 'rgba(255,250,220,0.06)'; c.beginPath(); c.moveTo(x + 40, 0); c.lineTo(x + 10, 270); c.lineTo(x + 70, 270); c.fill(); }
      for (let i = 0; i < 12; i++) { const x = r() * W, y = 30 + r() * 120; c.fillStyle = '#0e5a5a'; c.beginPath(); c.ellipse(x, y, 6, 4, 0, 0, 6.283); c.fill(); R(c, x - 1, y - 1, 3, 2, '#40c0b0'); }
    });
  };
  // Soberbia: la torre de Babel en ruinas bajo un cielo de tormenta, el dragón enroscado
  X.s_soberbia = function (layer, s, W) {
    glowSky(s, 360, 60, 200, 'rgba(140,60,220,0.25)');
    layer(0.05, (c) => {
      const tx = 300;
      for (let k = 0; k < 9; k++) { const w = 120 - k * 11, y = 250 - k * 24; R(c, tx - w / 2, y, w, 24, k % 2 ? '#120c1a' : '#160e20'); for (let a = 0; a < w; a += 8) R(c, tx - w / 2 + a, y + 8, 3, 6, '#06040a'); }
      L(c, tx - 10, 34, tx + 20, 10, '#160e20', 4);
    });
    layer(0.2, (c, r) => {
      const pts = [];
      for (let x = 0; x <= W; x += 6) pts.push([x, 200 + Math.sin(x * 0.02) * 30]);
      c.strokeStyle = '#0a0612'; c.lineWidth = 18; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
      c.strokeStyle = '#1a1028'; c.lineWidth = 4; c.stroke();
      for (let i = 0; i < 4; i++) { const x = r() * W; L(c, x, 0, x + 10, 40, '#c8a0ff', 1); L(c, x + 10, 40, x, 70, '#c8a0ff', 1); }
    });
    layer(0.5, (c) => fog(c, W, 150, 'rgba(90,40,140,0.2)'));
  };
  // Purificado: amanecer dorado, luz, lirios
  X.pure = function (layer, s, W) {
    glowSky(s, 240, 20, 300, 'rgba(255,230,160,0.55)');
    H.stars(s, 480, 80, 40, 5);
    layer(0.06, (c) => {
      for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(255,240,200,0.08)'; c.beginPath(); c.moveTo(240, -20); c.lineTo(i * 70 - 40, 270); c.lineTo(i * 70 - 10, 270); c.fill(); }
      H.ridge(c, W, 270, 220, 24, 301, '#8a7a90', [1, 2, 3]);
    });
    layer(0.25, (c, r) => {
      for (let x = 0; x < W; x += 6) { const h = 4 + r() * 10; L(c, x, 270, x, 270 - h, '#4a7a3a', 1); if (r() < 0.18) { R(c, x - 1, 268 - h, 3, 2, '#fff8e8'); R(c, x, 267 - h, 1, 1, '#f0c850'); } }
      A.crossPx(c, 300, 140, '#f4d468', false, true);
    });
  };
  A.SIN_THEME = (id) => 's_' + id;

  // ---------- Sierras ----------
  A.saw = function (c, x, y, r, t) {
    const a = t * 14, n = 10;
    c.fillStyle = '#8a8e98';
    c.beginPath();
    for (let i = 0; i < n * 2; i++) { const rr = i % 2 ? r : r * 0.72, aa = a + (i / (n * 2)) * 6.283; c.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); }
    c.closePath(); c.fill();
    c.fillStyle = '#c8ccd6'; c.beginPath(); c.arc(x, y, r * 0.55, 0, 6.283); c.fill();
    c.fillStyle = '#3a3e48'; c.beginPath(); c.arc(x, y, r * 0.2, 0, 6.283); c.fill();
    c.strokeStyle = 'rgba(140,10,20,0.8)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, r * 0.85, a, a + 1); c.stroke();
  };
  A.rail = function (c, x0, y0, x1, y1) { c.strokeStyle = '#2a2630'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = '#4a4650'; c.lineWidth = 1; c.stroke(); };
  // Incensario: se golpea para recuperar vida
  A.censer = function (c, x, y, t, cd) {
    const sw = Math.sin(t * 2) * 3, ready = cd <= 0;
    L(c, x, y - 22, x + sw, y - 6, '#8a7a5a', 1);
    R(c, x + sw - 5, y - 6, 10, 3, ready ? '#c8a040' : '#5a4a30');
    R(c, x + sw - 4, y - 3, 8, 7, ready ? '#e6c25a' : '#6a5a3a');
    R(c, x + sw - 3, y + 4, 6, 2, ready ? '#a8822c' : '#4a3a24');
    if (ready) { for (let i = 0; i < 3; i++) R(c, x + sw - 2 + i * 2, y - 9 - ((t * 10 + i * 4) % 10), 1, 2, 'rgba(230,230,240,0.5)'); A.crossPx(c, x + sw - 2, y - 2, '#a01828', false, false); }
  };
  // Punto de control: una vela bajo una pequeña cruz
  A.checkpoint = function (c, x, y, lit, t) {
    R(c, x - 1, y - 24, 2, 24, '#5c3c22'); R(c, x - 5, y - 20, 11, 2, '#5c3c22'); R(c, x - 3, y - 23, 7, 1, '#5c3c22');
    L(c, x - 3, y - 13, x + 3, y - 10, '#5c3c22', 1);
    R(c, x + 4, y - 6, 2, 6, '#e8e0c8');
    if (lit) A.flame(c, x + 5, y - 6, t, 0.7);
  };
  // Santuario de la virtud
  A.shrine = function (c, x, y, t, taken, colr) {
    R(c, x - 14, y - 4, 28, 4, '#6a5a48'); R(c, x - 12, y - 6, 24, 2, '#8a7a62');
    R(c, x - 2, y - 40, 4, 34, '#8a7a62');
    if (!taken) {
      const b = Math.sin(t * 2) * 2;
      c.save(); c.globalAlpha = 0.5; c.fillStyle = colr; c.beginPath(); c.arc(x, y - 50 + b, 14, 0, 6.283); c.fill(); c.restore();
      A.crossPx(c, x - 3, y - 56 + b, '#fff6d0', false, true);
    }
  };
  // Enemigos menores
  A.crawler = function (c, x, y, face, t, col, flash) {
    A.flash = flash || null;
    const w = Math.sin(t * 10) * 2;
    R(c, x - 9, y - 9, 18, 7, '#120608');
    R(c, x - 7, y - 12, 14, 4, col);
    for (let i = 0; i < 4; i++) L(c, x - 7 + i * 5, y - 3, x - 9 + i * 5 + (i % 2 ? w : -w), y, '#120608', 1);
    R(c, x + face * 7 - 1, y - 10, 2, 2, '#ff3020');
    R(c, x + face * 9 - 1, y - 6, 3, 1, '#e8dcb0');
    A.flash = null;
  };
  A.turret = function (c, x, y, t, warn, flash) {
    A.flash = flash || null;
    R(c, x - 7, y - 14, 14, 14, '#1a0c10');
    R(c, x - 5, y - 12, 10, 10, warn ? '#ff8a40' : '#e8dcc0');
    R(c, x - 2, y - 9, 4, 4, '#000');
    R(c, x - 9, y - 16, 4, 3, '#1a0c10'); R(c, x + 5, y - 16, 4, 3, '#1a0c10');
    A.flash = null;
  };
  // Corrupción de las arenas: venas y ojos que desaparecen al purificar
  A.corruption = function (c, room, t, alpha) {
    if (alpha <= 0) return;
    c.save(); c.globalAlpha = alpha;
    const r = G.rng(room.w * 7 + room.h);
    for (let i = 0; i < 18; i++) {
      const x = 32 + r() * (room.w * 16 - 64), y = 40 + r() * 180;
      c.strokeStyle = '#4a0a1a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 4; k++) c.lineTo(x + (r() - 0.5) * 40, y + (r() - 0.5) * 30);
      c.stroke();
      if (i % 3 === 0) { const op = Math.max(0, Math.sin(t * 1.5 + i)); c.fillStyle = '#e8dcb0'; c.beginPath(); c.ellipse(x, y, 4, 3 * op + 0.3, 0, 0, 6.283); c.fill(); c.fillStyle = '#a01010'; c.beginPath(); c.arc(x, y, 1.5 * op + 0.2, 0, 6.283); c.fill(); }
    }
    c.restore();
  };
  A.lilies = function (c, room, k) {
    if (k <= 0) return;
    const r = G.rng(room.w * 13);
    for (let i = 0; i < 26; i++) {
      const x = 36 + r() * (room.w * 16 - 72), y = 15 * 16, h = (6 + r() * 8) * Math.min(1, k * 1.5);
      L(c, x, y, x, y - h, '#4a8a3a', 1);
      if (k > 0.5) { R(c, x - 1, y - h - 2, 3, 2, '#fffaf0'); R(c, x, y - h - 3, 1, 1, '#f0c850'); }
    }
  };

  // ---------- Armas de las virtudes ----------
  A.extraWeapon = function (c, type, x, y, a, p, cs, sn, px, py) {
    const blade = p.blade || '#e2e6ee';
    switch (type) {
      case 'staff': // Templanza: bastón ligero del ayuno
        L(c, x - cs * 10, y - sn * 10, x + cs * 20, y + sn * 20, '#8a6a3a', 1);
        R(c, x + cs * 20 - 1, y + sn * 20 - 1, 3, 3, blade);
        break;
      case 'lily': // Castidad: espada de plata con un lirio en la guarda
        L(c, x + cs, y + sn, x + cs * 19, y + sn * 19, blade, 2);
        L(c, x + px * 3, y + py * 3, x - px * 3, y - py * 3, '#c8c0a8', 1);
        R(c, x - cs * 3 - 1, y - sn * 3 - 2, 3, 3, '#fffaf0'); R(c, x - cs * 3, y - sn * 3 - 3, 1, 1, '#f0c850');
        break;
      case 'crook': // Desprendimiento: cayado de peregrino
        L(c, x - cs * 6, y - sn * 6, x + cs * 18, y + sn * 18, '#6a4a2a', 2);
        L(c, x + cs * 18, y + sn * 18, x + cs * 20 + px * 4, y + sn * 20 + py * 4, '#6a4a2a', 2);
        L(c, x + cs * 20 + px * 4, y + sn * 20 + py * 4, x + cs * 17 + px * 6, y + sn * 17 + py * 6, '#6a4a2a', 2);
        R(c, x + cs * 8, y + sn * 8, 2, 2, blade);
        break;
      case 'lambcross': // Mansedumbre: cruz del Cordero, corta y blanca
        L(c, x + cs, y + sn, x + cs * 14, y + sn * 14, blade, 2);
        L(c, x + cs * 9 + px * 4, y + sn * 9 + py * 4, x + cs * 9 - px * 4, y + sn * 9 - py * 4, blade, 2);
        break;
      case 'flail': { // Alegría: incensario de Pascua
        const t = p.t || 0, ex = x + cs * 10 + Math.sin(t * 8) * 2, ey = y + sn * 10 + 6;
        L(c, x, y, ex, ey, '#c8b080', 1);
        R(c, ex - 3, ey - 2, 6, 5, '#e6c25a'); R(c, ex - 1, ey - 5, 2, 3, blade);
        break;
      }
      case 'lantern': // Vigilancia: lanza con la lámpara de las vírgenes prudentes
        L(c, x - cs * 10, y - sn * 10, x + cs * 22, y + sn * 22, '#5a4a3a', 1);
        L(c, x + cs * 22, y + sn * 22, x + cs * 27, y + sn * 27, '#d0d4dc', 2);
        R(c, x + cs * 12 - 2, y + sn * 12 + 1, 4, 5, '#ffd060'); R(c, x + cs * 12 - 1, y + sn * 12 + 2, 2, 2, '#fff8d0');
        break;
      case 'shadow': // Modestia: hoja sencilla, sin brillo, que ve a través de las apariencias
        L(c, x + cs, y + sn, x + cs * 16, y + sn * 16, '#5a5a66', 2);
        L(c, x + cs * 2, y + sn * 2, x + cs * 15, y + sn * 15, blade, 1);
        break;
      case 'woodcross': // Humildad: una sencilla cruz de madera
        L(c, x - cs * 4, y - sn * 4, x + cs * 20, y + sn * 20, '#7a5432', 3);
        L(c, x + cs * 14 + px * 6, y + sn * 14 + py * 6, x + cs * 14 - px * 6, y + sn * 14 - py * 6, '#7a5432', 3);
        if (p.flameBlade) R(c, x + cs * 20 - 1, y + sn * 20 - 1, 3, 3, '#ffd060');
        break;
    }
  };
})();
