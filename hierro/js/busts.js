// Super Bible Bros — retratos de frente para la selección de personajes (como las tarjetas de
// los juegos de pelea): busto mirando al frente, con la cara visible y el objeto que distingue
// a cada santo en los iconos (las llaves de Pedro, las tablas de Moisés, el cáliz y el pan de
// Melquisedec...). Usa los colores y rasgos de su "app" (pelo, barba, coronas, cascos, mantos).
// Coordenadas: x en [-13, 13], y en [-18, 0] (0 = borde de abajo del retrato).
(function () {
  'use strict';
  const OUT = '#170d14';
  const TAU = Math.PI * 2;
  const sh = (c, k) => H.shade(c, k);

  // ---------- primitivas con contorno ----------
  function ln(c, a, b, w, col) {
    c.lineCap = 'round';
    c.strokeStyle = OUT; c.lineWidth = w + 0.5;
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
    c.strokeStyle = col; c.lineWidth = w;
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  }
  function pg(c, pts, col, lw) {
    c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
    c.fillStyle = col; c.fill();
    if (lw !== 0) { c.strokeStyle = OUT; c.lineWidth = lw || 0.36; c.lineJoin = 'round'; c.stroke(); }
  }
  function dt(c, x, y, r, col, lw) {
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill();
    if (lw !== 0) { c.strokeStyle = OUT; c.lineWidth = lw || 0.32; c.stroke(); }
  }
  function el(c, x, y, rx, ry, col, lw) {
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = col; c.fill();
    if (lw !== 0) { c.strokeStyle = OUT; c.lineWidth = lw || 0.32; c.stroke(); }
  }
  // espejo de una lista de puntos del lado derecho
  const mirror = (pts) => pts.concat(pts.slice().reverse().map((p) => [-p[0], p[1]]));
  function crossMark(c, x, y, k, col, w) {
    c.strokeStyle = col; c.lineWidth = w || 0.28; c.lineCap = 'butt';
    c.beginPath(); c.moveTo(x, y - k); c.lineTo(x, y + k); c.moveTo(x - k * 0.7, y - k * 0.3); c.lineTo(x + k * 0.7, y - k * 0.3); c.stroke();
  }

  // ---------- objetos (props) dibujados de frente ----------
  const PROP = {
    // ladrillo de adobe (Éx 5)
    ladrillo(c, x, y, k) { pg(c, [[x - 1.8 * k, y - 2.2 * k], [x + 1.8 * k, y - 2.2 * k], [x + 1.8 * k, y - 0.4 * k], [x - 1.8 * k, y - 0.4 * k]], '#a8542e'); ln(c, [x - 1.6 * k, y - 1.9 * k], [x + 1.6 * k, y - 1.9 * k], 0.25, '#c8744a'); },
    // cáliz de oro con vino (Gn 14:18)
    copa(c, x, y, k) {
      pg(c, [[x - 1.3 * k, y - 2.4 * k], [x + 1.3 * k, y - 2.4 * k], [x + 1.1 * k, y - 1.2 * k], [x + 0.5 * k, y - 0.6 * k], [x - 0.5 * k, y - 0.6 * k], [x - 1.1 * k, y - 1.2 * k]], '#e8b83a');
      el(c, x, y - 2.4 * k, 1.3 * k, 0.32 * k, '#8a1a2a', 0.25);
      ln(c, [x, y - 0.6 * k], [x, y + 0.6 * k], 0.45 * k, '#d8a830');
      dt(c, x, y - 0.1 * k, 0.32 * k, '#e8b83a', 0.22);
      pg(c, [[x - 0.9 * k, y + 0.9 * k], [x + 0.9 * k, y + 0.9 * k], [x + 0.4 * k, y + 0.5 * k], [x - 0.4 * k, y + 0.5 * k]], '#d8a830', 0.3);
      crossMark(c, x, y - 1.55 * k, 0.4 * k, '#8a1a2a', 0.2 * k);
      c.fillStyle = 'rgba(255,250,220,.8)'; c.fillRect(x - 0.95 * k, y - 2.1 * k, 0.22 * k, 0.8 * k);
    },
    // prósfora: pan redondo con el sello de la cruz
    pan(c, x, y, k) {
      el(c, x, y + 0.25 * k, 1.55 * k, 0.95 * k, '#a8743a');
      el(c, x, y - 0.25 * k, 1.35 * k, 0.85 * k, '#e2b06a');
      c.strokeStyle = '#8a5a2a'; c.lineWidth = 0.18 * k;
      c.strokeRect(x - 0.55 * k, y - 0.7 * k, 1.1 * k, 0.9 * k);
      crossMark(c, x, y - 0.2 * k, 0.4 * k, '#8a5a2a', 0.16 * k);
    },
    // las dos tablas de la Ley
    tablas(c, x, y, k) {
      for (const dx of [-0.95, 0.95]) {
        const X = x + dx * k;
        c.beginPath(); c.moveTo(X - 0.9 * k, y + 1.6 * k); c.lineTo(X - 0.9 * k, y - 1.2 * k); c.arc(X, y - 1.2 * k, 0.9 * k, Math.PI, 0); c.lineTo(X + 0.9 * k, y + 1.6 * k); c.closePath();
        c.fillStyle = '#d8d2c2'; c.fill(); c.strokeStyle = OUT; c.lineWidth = 0.32; c.stroke();
        c.fillStyle = '#7a7266';
        for (let i = 0; i < 4; i++) c.fillRect(X - 0.55 * k, y - 1.2 * k + i * 0.65 * k, 1.1 * k, 0.16 * k);
      }
    },
    // las llaves del Reino, oro y plata, cruzadas (Mt 16:19)
    llaves(c, x, y, k) {
      for (const [ang, cl] of [[-0.5, '#c8ccd4'], [0.5, '#e8b83a']]) {
        c.save(); c.translate(x, y); c.rotate(ang);
        ln(c, [0, 1.2 * k], [0, -2.6 * k], 0.38 * k, cl);
        c.lineWidth = 0.3 * k; c.strokeStyle = OUT; c.beginPath(); c.arc(0, 1.9 * k, 0.7 * k, 0, TAU); c.stroke();
        c.strokeStyle = cl; c.lineWidth = 0.32 * k; c.beginPath(); c.arc(0, 1.9 * k, 0.7 * k, 0, TAU); c.stroke();
        pg(c, [[0, -2.6 * k], [0.8 * k, -2.6 * k], [0.8 * k, -2.0 * k], [0.4 * k, -2.0 * k], [0.4 * k, -1.7 * k], [0, -1.7 * k]], cl, 0.25);
        c.restore();
      }
    },
    // evangeliario cerrado, cubierta de oro con cruz
    libro(c, x, y, k) {
      pg(c, [[x - 1.3 * k, y - 1.7 * k], [x + 1.3 * k, y - 1.7 * k], [x + 1.3 * k, y + 1.7 * k], [x - 1.3 * k, y + 1.7 * k]], '#8a1a2a');
      pg(c, [[x - 1.05 * k, y - 1.45 * k], [x + 1.05 * k, y - 1.45 * k], [x + 1.05 * k, y + 1.45 * k], [x - 1.05 * k, y + 1.45 * k]], '#e0b040', 0.2);
      crossMark(c, x, y + 0.1 * k, 0.9 * k, '#8a1a2a', 0.32 * k);
      for (const [dx, dy] of [[-0.7, -1.05], [0.7, -1.05], [-0.7, 1.05], [0.7, 1.05]]) dt(c, x + dx * k, y + dy * k, 0.17 * k, '#3a6ab0', 0);
    },
    // rollo abierto
    rollo(c, x, y, k) {
      pg(c, [[x - 1.4 * k, y - 1.4 * k], [x + 1.4 * k, y - 1.4 * k], [x + 1.4 * k, y + 1.6 * k], [x - 1.4 * k, y + 1.6 * k]], '#efe2bc');
      ln(c, [x - 1.6 * k, y - 1.5 * k], [x + 1.6 * k, y - 1.5 * k], 0.5 * k, '#c8a868');
      ln(c, [x - 1.6 * k, y + 1.7 * k], [x + 1.6 * k, y + 1.7 * k], 0.5 * k, '#c8a868');
      c.fillStyle = '#5a4030';
      for (let i = 0; i < 4; i++) c.fillRect(x - 1.0 * k, y - 0.9 * k + i * 0.62 * k, (i === 3 ? 1.2 : 2.0) * k, 0.15 * k);
    },
    // pez (el de Tobías, o el de Jonás)
    pez(c, x, y, k, col) {
      col = col || '#7aa8b8';
      pg(c, [[x - 2.2 * k, y], [x - 1.2 * k, y - 0.9 * k], [x + 0.6 * k, y - 0.9 * k], [x + 1.5 * k, y - 0.2 * k], [x + 2.3 * k, y - 0.9 * k], [x + 2.1 * k, y], [x + 2.3 * k, y + 0.9 * k], [x + 1.5 * k, y + 0.2 * k], [x + 0.6 * k, y + 0.8 * k], [x - 1.2 * k, y + 0.8 * k]], col);
      pg(c, [[x - 0.2 * k, y - 0.8 * k], [x + 0.4 * k, y - 1.4 * k], [x + 0.8 * k, y - 0.8 * k]], sh(col, -0.2), 0.25);
      c.fillStyle = sh(col, 0.3); c.fillRect(x - 1.4 * k, y + 0.1 * k, 2.2 * k, 0.3 * k);
      dt(c, x - 1.45 * k, y - 0.25 * k, 0.2 * k, '#101018', 0);
    },
    // rama de higuera con higos (Jn 1:48)
    higos(c, x, y, k) {
      ln(c, [x, y + 1 * k], [x + 0.4 * k, y - 2.2 * k], 0.3 * k, '#6a4424');
      for (const [dx, dy, a] of [[-1.0, -1.6, -0.6], [1.2, -2.4, 0.5], [-0.6, -3.0, -0.2]]) {
        c.save(); c.translate(x + dx * k, y + dy * k); c.rotate(a);
        pg(c, [[0, 0.9 * k], [-0.9 * k, 0.1 * k], [-0.7 * k, -0.6 * k], [-0.3 * k, -0.4 * k], [0, -1.0 * k], [0.3 * k, -0.4 * k], [0.7 * k, -0.6 * k], [0.9 * k, 0.1 * k]], '#4a8a3a', 0.25);
        c.restore();
      }
      for (const [dx, dy] of [[0.9, -0.8], [-0.2, -0.4], [0.6, 0.1]]) { el(c, x + dx * k, y + dy * k, 0.42 * k, 0.5 * k, '#6a2a5a', 0.22); dt(c, x + dx * k, y + (dy - 0.45) * k, 0.1 * k, '#3a5a2a', 0); }
    },
    // frasco de aceite (el Buen Samaritano, Lc 10:34)
    frasco(c, x, y, k) {
      el(c, x, y + 0.4 * k, 1.1 * k, 1.2 * k, '#9ad0c8');
      c.save(); c.beginPath(); c.ellipse(x, y + 0.4 * k, 1.1 * k, 1.2 * k, 0, 0, TAU); c.clip();
      c.fillStyle = '#c8b030'; c.fillRect(x - 1.2 * k, y + 0.3 * k, 2.4 * k, 1.4 * k); c.restore();
      c.strokeStyle = OUT; c.lineWidth = 0.32; c.beginPath(); c.ellipse(x, y + 0.4 * k, 1.1 * k, 1.2 * k, 0, 0, TAU); c.stroke();
      pg(c, [[x - 0.35 * k, y - 1.5 * k], [x + 0.35 * k, y - 1.5 * k], [x + 0.35 * k, y - 0.7 * k], [x - 0.35 * k, y - 0.7 * k]], '#9ad0c8', 0.28);
      pg(c, [[x - 0.4 * k, y - 2.0 * k], [x + 0.4 * k, y - 2.0 * k], [x + 0.3 * k, y - 1.5 * k], [x - 0.3 * k, y - 1.5 * k]], '#8a5a2a', 0.25);
      c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x - 0.7 * k, y - 0.2 * k, 0.25 * k, 0.8 * k);
    },
    // rayo (Hijo del Trueno)
    rayo(c, x, y, k) {
      pg(c, [[x + 0.6 * k, y - 3.4 * k], [x - 0.9 * k, y - 0.6 * k], [x + 0.1 * k, y - 0.6 * k], [x - 0.7 * k, y + 1.6 * k], [x + 1.2 * k, y - 1.3 * k], [x + 0.1 * k, y - 1.3 * k], [x + 1.0 * k, y - 3.4 * k]], '#ffe25a');
      c.fillStyle = '#fffbe0'; c.fillRect(x + 0.1 * k, y - 2.8 * k, 0.3 * k, 1.0 * k);
    },
    // fuego del cielo sobre la palma (1 Re 18:38)
    llama(c, x, y, k) {
      pg(c, [[x, y - 3.4 * k], [x + 1.2 * k, y - 1.2 * k], [x + 0.9 * k, y], [x - 0.9 * k, y], [x - 1.2 * k, y - 1.2 * k], [x - 0.4 * k, y - 2.0 * k]], '#ff7a22');
      pg(c, [[x + 0.1 * k, y - 2.2 * k], [x + 0.6 * k, y - 0.8 * k], [x + 0.4 * k, y], [x - 0.4 * k, y], [x - 0.6 * k, y - 0.8 * k]], '#ffd24a', 0);
    },
    // bolsa de monedas (Mateo el publicano)
    bolsa(c, x, y, k) {
      pg(c, [[x - 0.5 * k, y - 1.2 * k], [x + 0.5 * k, y - 1.2 * k], [x + 1.4 * k, y + 0.4 * k], [x + 1.0 * k, y + 1.3 * k], [x - 1.0 * k, y + 1.3 * k], [x - 1.4 * k, y + 0.4 * k]], '#8a5a2a');
      ln(c, [x - 0.6 * k, y - 1.0 * k], [x + 0.6 * k, y - 1.0 * k], 0.25 * k, '#d8a830');
      for (const [dx, dy] of [[-0.6, -1.5], [0.2, -1.7], [0.7, -1.4]]) dt(c, x + dx * k, y + dy * k, 0.35 * k, '#f0c840', 0.22);
    },
    // piedra (de la honda de David)
    piedra(c, x, y, k) { el(c, x, y, 0.75 * k, 0.6 * k, '#8a8478'); c.fillStyle = '#b8b2a4'; c.fillRect(x - 0.4 * k, y - 0.35 * k, 0.35 * k, 0.2 * k); },
    // honda colgando del puño
    honda(c, x, y, k) {
      c.strokeStyle = OUT; c.lineWidth = 0.45; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 0.6 * k, y + 2.2 * k, x + 0.3 * k, y + 3.4 * k); c.stroke();
      c.strokeStyle = '#a87a4a'; c.lineWidth = 0.22; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 0.6 * k, y + 2.2 * k, x + 0.3 * k, y + 3.4 * k); c.stroke();
      el(c, x + 0.3 * k, y + 3.6 * k, 0.55 * k, 0.4 * k, '#7a5030', 0.25);
    },
    // escuadra de constructor (Tomás, el arquitecto)
    escuadra(c, x, y, k) {
      pg(c, [[x - 0.3 * k, y - 3 * k], [x + 0.3 * k, y - 3 * k], [x + 0.3 * k, y - 0.3 * k], [x + 2.4 * k, y - 0.3 * k], [x + 2.4 * k, y + 0.3 * k], [x - 0.3 * k, y + 0.3 * k]], '#c8a050', 0.3);
      c.fillStyle = '#5a3a1a'; for (let i = 0; i < 5; i++) c.fillRect(x - 0.1 * k, y - 2.7 * k + i * 0.5 * k, 0.25 * k, 0.08 * k);
    },
    // pequeña cruz de mano (bendición)
    cruz(c, x, y, k) {
      ln(c, [x, y + 0.8 * k], [x, y - 2.6 * k], 0.45 * k, '#e0b040');
      ln(c, [x - 0.9 * k, y - 1.7 * k], [x + 0.9 * k, y - 1.7 * k], 0.45 * k, '#e0b040');
    },
  };

  // ---------- retrato de cada santo ----------
  // r = brazo derecho del santo (a la izquierda de quien mira), l = brazo izquierdo.
  //   h: posición de la mano; w: arma de H.WPN (con ang en grados: 180 = arriba, y s = escala);
  //   p: objeto de PROP (con k = escala y dx/dy desplazamiento respecto a la mano); open: mano abierta.
  // shield: escudo en el brazo izquierdo; both: un objeto sostenido con las dos manos al pecho.
  const U = 180;
  const B = (H.CS_BUST = {
    miguel: { r: { h: [-3.4, -4.6], w: 'espadaLarga', ang: U + 8, s: 1.7 }, l: { h: [2.8, -3.6], open: true } },
    gabriel: { r: { h: [-3.3, -4.4], w: 'lily', ang: U - 4, s: 1.5 }, l: { h: [2.6, -3.4], p: 'rollo', k: 0.95, dx: 0.2, dy: -1.6 } },
    rafael: { r: { h: [-3.5, -4.4], w: 'staff', ang: U + 4, s: 1.5 }, l: { h: [2.9, -3.6], p: 'pez', k: 0.85, dx: 0.2, dy: -0.4 } },
    jorge: { r: { h: [-3.5, -4.6], w: 'lance', ang: U - 4, s: 1.5 }, shield: true },
    constantino: { r: { h: [-3.5, -4.6], w: 'labarum', ang: U, s: 1.4 }, shield: true },
    balduino: { both: { h: [0, -3.4], w: 'longsword', ang: 0, s: 1.6 }, shield: false },
    vlad: { r: { h: [-3.5, -4.4], w: 'lance', ang: U + 3, s: 1.5 }, l: { h: [3.0, -3.0] } },
    esteban: { r: { h: [-3.4, -5.6], w: 'mace', ang: U + 10, s: 1.5 }, l: { h: [3.0, -3.0], p: 'cruz', k: 0.9 } },
    nevski: { r: { h: [-3.4, -4.8], w: 'sword', ang: U + 6, s: 1.6 }, shield: true },
    peresvet: { r: { h: [-3.5, -4.4], w: 'lance', ang: U + 4, s: 1.5 }, l: { h: [2.8, -3.6], p: 'cruz', k: 0.9 } },
    templario: { both: { h: [0, -3.4], w: 'greatsword', ang: 0, s: 1.45 } },
    pedro: { r: { h: [-3.3, -6.2], p: 'llaves', k: 1.35, dy: -1.8 }, l: { h: [2.8, -3.6], p: 'rollo', k: 0.95, dx: 0.2, dy: -1.6 } },
    andres: { r: { h: [-3.6, -4.4], w: 'saltire', ang: U + 4, s: 1.35 }, l: { h: [2.8, -3.6], p: 'rollo', k: 0.95, dx: 0.2, dy: -1.6 } },
    santiago: { r: { h: [-3.3, -6.4], p: 'rayo', k: 1.05, dy: -0.6, open: true }, l: { h: [2.8, -3.6], p: 'rollo', k: 0.95, dx: 0.2, dy: -1.6 } },
    mateo: { r: { h: [-3.0, -3.6], p: 'bolsa', k: 0.9, dy: -0.4 }, l: { h: [2.8, -3.6], p: 'rollo', k: 0.95, dx: 0.2, dy: -1.6 } },
    felipe: { r: { h: [-3.5, -4.4], w: 'crossStaff', ang: U + 3, s: 1.4 }, l: { h: [2.8, -3.6], p: 'libro', k: 1.0, dx: 0.2, dy: -1.6 } },
    bartolome: { r: { h: [-3.2, -4.2], p: 'higos', k: 0.95, dy: -0.4 }, l: { h: [2.8, -3.6], p: 'libro', k: 1.0, dx: 0.2, dy: -1.6 } },
    tadeo: { r: { h: [-3.4, -4.8], w: 'sword', ang: U + 6, s: 1.55 }, shield: true },
    matias: { r: { h: [-3.4, -4.6], w: 'axe', ang: U + 8, s: 1.6 }, l: { h: [2.8, -3.6], p: 'libro', k: 1.0, dx: 0.2, dy: -1.6 } },
    santiagojusto: { r: { h: [-3.4, -4.6], w: 'garrote', ang: U + 6, s: 1.6 }, l: { h: [2.8, -3.6], p: 'libro', k: 1.0, dx: 0.2, dy: -1.6 } },
    pablo: { r: { h: [-3.4, -4.8], w: 'sword', ang: U + 8, s: 1.55 }, l: { h: [2.8, -3.6], p: 'libro', k: 1.0, dx: 0.2, dy: -1.6 } },
    juan: { r: { h: [-3.5, -4.4], w: 'crossStaff', ang: U + 3, s: 1.45 }, l: { h: [2.8, -4.4], open: true } },
    marcos: { both: { h: [0, -3.2], p: 'libro', k: 1.0 } },
    lucas: { r: { h: [-3.2, -4.4], p: 'frasco', k: 0.9, dy: -0.6 }, l: { h: [2.8, -3.6], p: 'libro', k: 1.0, dx: 0.2, dy: -1.6 } },
    nicolas: { r: { h: [-3.0, -6.0], open: true, bless: true }, l: { h: [2.8, -3.6], p: 'libro', k: 1.0, dx: 0.2, dy: -1.6 } },
    basilio: { r: { h: [-3.5, -4.4], w: 'crossStaff', ang: U + 3, s: 1.45 }, l: { h: [2.8, -3.6], p: 'libro', k: 1.0, dx: 0.2, dy: -1.6 } },
    david: { r: { h: [-3.2, -5.2], p: 'honda', k: 0.9 }, l: { h: [2.8, -4.4], p: 'piedra', k: 0.9, dy: -0.8 } },
    salomon: { r: { h: [-3.4, -4.6], w: 'cetro', ang: U + 6, s: 1.5 }, l: { h: [2.8, -3.6], p: 'rollo', k: 0.95, dx: 0.2, dy: -1.6 } },
    melquisedec: { r: { h: [-3.4, -8.2], p: 'copa', k: 1.0, dy: -0.9 }, l: { h: [2.8, -3.8], p: 'pan', k: 1.25, dy: -0.9 } },
    jonas: { both: { h: [0, -3.4], p: 'pez', k: 1.7, col: '#5a8aa8' } },
    moises: { r: { h: [-3.5, -4.4], w: 'staff', ang: U + 4, s: 1.5 }, l: { h: [2.6, -3.4], p: 'tablas', k: 0.95, dy: -0.8 } },
    elias: { r: { h: [-3.0, -6.4], p: 'llama', k: 1.0, open: true, dy: -0.5 }, l: { h: [2.8, -3.6] } },
    sanson: { r: { h: [-3.4, -6.4], w: 'jawbone', ang: U + 30, s: 1.6 }, l: { h: [3.2, -3.6] } },
    ilya: { r: { h: [-3.4, -5.0], w: 'bigMace', ang: U + 14, s: 1.4 }, shield: true },
    sergio: { r: { h: [-3.5, -4.4], w: 'staff', ang: U + 4, s: 1.5 }, l: { h: [2.8, -3.6], p: 'rollo', k: 0.95, dx: 0.2, dy: -1.6 } },
    espiridon: { r: { h: [-3.5, -4.4], w: 'crook', ang: U + 3, s: 1.45 }, l: { h: [2.8, -3.6], p: 'libro', k: 1.0, dx: 0.2, dy: -1.6 } },
    crisostomo: { both: { h: [0, -3.2], p: 'libro', k: 1.05 }, r: null },
    simon: { r: { h: [-3.3, -4.8], w: 'dagger', ang: U + 10, s: 1.6 }, l: { h: [2.8, -3.6], p: 'libro', k: 1.0, dx: 0.2, dy: -1.6 } },
    teologo: { r: { h: [-3.0, -3.8], w: 'calamo', ang: U - 30, s: 1.4 }, l: { h: [2.8, -3.6], p: 'libro', k: 1.0, dx: 0.2, dy: -1.6 } },
    goliat: { r: { h: [-3.5, -4.6], w: 'lance', ang: U + 4, s: 1.5 }, l: { h: [3.0, -3.0] } },
    saulo: { r: { h: [-3.2, -4.8], p: 'piedra', k: 0.95, dy: -0.8 }, l: { h: [2.8, -3.6], p: 'rollo', k: 0.95, dx: 0.2, dy: -1.6 } },
    arrio: { r: { h: [-3.0, -6.0], open: true }, l: { h: [2.8, -3.6], p: 'rollo', k: 0.95, dx: 0.2, dy: -1.6 } },
    neron: { r: { h: [-3.0, -6.4], p: 'llama', k: 1.0, dy: -0.5 }, l: { h: [2.8, -3.6] } },
    dragon: { r: { h: [-3.2, -6.4], open: true }, l: { h: [3.2, -6.4], open: true } },
    faraon: { r: { h: [-3.5, -4.4], w: 'crook', ang: U + 4, s: 1.45 }, l: { h: [2.8, -3.6], p: 'ladrillo', k: 1.0, dy: -0.6 } },
    janes: { r: { h: [-3.5, -4.4], w: 'staff', ang: U + 4, s: 1.5 }, l: { h: [2.8, -4.6], open: true } },
    baal: { r: { h: [-3.2, -6.2], w: 'dagger', ang: U + 10, s: 1.5 }, l: { h: [3.0, -6.0], w: 'dagger', ang: U - 10, s: 1.5 } },
    persia: { r: { h: [-3.2, -6.4], open: true }, l: { h: [3.2, -6.4], open: true } },
    simonmago: { r: { h: [-3.5, -4.4], w: 'staff', ang: U + 4, s: 1.5 }, l: { h: [2.8, -4.4], p: 'bolsa', k: 0.9, dy: -0.4 } },
    majencio: { r: { h: [-3.4, -4.8], w: 'sword', ang: U + 8, s: 1.55 }, shield: true },
    tomas: { r: { h: [-3.0, -3.8], p: 'escuadra', k: 0.9, dy: 0.2 }, l: { h: [3.0, -3.6], w: 'hammer', ang: U - 20, s: 1.3 } },
  });
  H.csBust = (id) => B[id] || {};

  // ---------- cabeza de frente ----------
  function backHair(c, a, x0, y0, rx, ry) {
    const hs = a.hairStyle, hc = a.hair || '#3a2a1a';
    if (a.hood || a.greatHelm) return;
    if (hs === 'long' || hs === 'locks' || hs === 'wild') {
      const L = hs === 'locks' ? 6.4 : hs === 'long' ? 4.6 : 3.2;
      pg(c, mirror([[0, y0 - ry - 0.3], [rx + 0.4, y0 - ry * 0.6], [rx + 0.75, y0 + 0.6], [rx + 0.95, y0 + L * 0.7], [rx + 0.4, y0 + L]]), sh(hc, -0.15));
    }
  }
  function face(c, a, x0, y0, rx, ry) {
    const skin = a.skin;
    // orejas
    if (!a.greatHelm) for (const s of [-1, 1]) el(c, x0 + s * (rx - 0.05), y0 + 0.25, 0.42, 0.62, sh(skin, -0.1), 0.28);
    // óvalo con mandíbula
    c.beginPath();
    c.ellipse(x0, y0, rx, ry, 0, Math.PI, TAU);
    c.bezierCurveTo(x0 + rx, y0 + ry * 0.62, x0 + rx * 0.55, y0 + ry * 1.02, x0, y0 + ry * 1.05);
    c.bezierCurveTo(x0 - rx * 0.55, y0 + ry * 1.02, x0 - rx, y0 + ry * 0.62, x0 - rx, y0);
    c.closePath();
    c.fillStyle = skin; c.fill();
    c.save(); c.clip();
    c.fillStyle = sh(skin, -0.16); c.fillRect(x0 + rx * 0.5, y0 - ry, rx, ry * 2.2);
    c.restore();
    c.strokeStyle = OUT; c.lineWidth = 0.36; c.stroke();
  }
  function features(c, a, x0, y0, rx, ry) {
    if (a.demon) {
      for (const s of [-1, 1]) pg(c, [[x0 + s * 0.25, y0 - 0.1], [x0 + s * 1.35, y0 - 0.55], [x0 + s * 1.1, y0 + 0.25]], a.eye || '#ffdd33', 0.2);
      c.strokeStyle = OUT; c.lineWidth = 0.3; c.beginPath(); c.moveTo(x0 - 0.9, y0 + 1.4); c.lineTo(x0 + 0.9, y0 + 1.4); c.stroke();
      if (a.fangs) for (const s of [-1, 1]) pg(c, [[x0 + s * 0.65, y0 + 1.38], [x0 + s * 0.5, y0 + 1.95], [x0 + s * 0.35, y0 + 1.38]], '#fff', 0.15);
      return;
    }
    const hc = a.hair || '#3a2a1a', u = H.PIXEL ? Math.max(H.PXU || 0.25, 0.3) : 0.3;
    // ojos
    for (const s of [-1, 1]) {
      const ex = x0 + s * 0.8, ey = y0 + 0.05;
      c.fillStyle = '#f4eee4'; c.fillRect(ex - 0.42, ey - 0.2, 0.84, 0.44);
      c.fillStyle = '#1b1010'; c.fillRect(ex - u * 0.6 + s * 0.08, ey - 0.24, u * 1.2, 0.5);
      // ceja
      c.strokeStyle = sh(hc === '#f2f0ea' || hc === '#e8e4dc' || hc === '#ece8e0' ? '#9a948a' : hc, -0.15); c.lineWidth = 0.3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x0 + s * 0.32, y0 - 0.48); c.lineTo(x0 + s * 1.25, y0 - 0.62); c.stroke();
    }
    // nariz
    c.fillStyle = sh(a.skin, -0.25);
    c.beginPath(); c.moveTo(x0 + 0.05, y0 + 0.1); c.lineTo(x0 + 0.38, y0 + 0.95); c.lineTo(x0 - 0.2, y0 + 1.0); c.closePath(); c.fill();
    // boca
    if (a.beard && a.beard !== 'none') return;
    c.strokeStyle = '#6a2a22'; c.lineWidth = 0.24; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0 - 0.45, y0 + 1.5); c.lineTo(x0 + 0.45, y0 + 1.5); c.stroke();
  }
  function beard(c, a, x0, y0, rx, ry) {
    const bd = a.beard;
    if (!bd || bd === 'none' || a.greatHelm || a.mask) return;
    const bc = a.beardC || a.hair || '#3a2a1a';
    const L = bd === 'long' ? 3.4 : bd === 'pointed' ? 3.0 : bd === 'wild' ? 2.6 : 0.7;
    const yb = y0 + ry + L;
    let half;
    if (bd === 'pointed') half = [[rx + 0.05, y0 + 0.1], [rx, y0 + 1.0], [rx * 0.7, y0 + ry + 0.4], [rx * 0.3, yb - 1.0], [0, yb]];
    else if (bd === 'wild') half = [[rx + 0.1, y0 + 0.1], [rx + 0.25, y0 + 1.1], [rx + 0.1, y0 + ry + 0.6], [rx * 0.8, yb - 0.9], [rx * 0.55, yb - 0.3], [rx * 0.35, yb - 0.8], [0.1, yb]];
    else half = [[rx + 0.05, y0 + 0.1], [rx + 0.05, y0 + 1.0], [rx * 0.85, y0 + ry + L * 0.35], [rx * 0.55, yb - L * 0.12], [0, yb]];
    // la barba rodea la boca: deja ver nariz, labio y mejillas
    const outer = mirror(half);
    const inner = [[-rx + 0.45, y0 + 0.75], [-0.95, y0 + 1.15], [-0.75, y0 + 2.0], [0.75, y0 + 2.0], [0.95, y0 + 1.15], [rx - 0.45, y0 + 0.75]];
    pg(c, outer, bc, 0);
    // vuelve a pintar la piel de la zona de la boca
    c.beginPath(); c.moveTo(x0 - rx + 0.05, y0 - 0.3); c.lineTo(x0 + rx - 0.05, y0 - 0.3); for (let i = inner.length - 1; i >= 0; i--) c.lineTo(x0 + inner[i][0], inner[i][1]); c.closePath();
    c.fillStyle = a.skin; c.fill();
    c.fillStyle = sh(a.skin, -0.16); c.save(); c.clip(); c.fillRect(x0 + rx * 0.5, y0, rx, 3); c.restore();
    // contorno exterior de la barba
    c.beginPath(); outer.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
    c.strokeStyle = OUT; c.lineWidth = 0.36; c.stroke();
    c.beginPath(); inner.forEach((q, i) => (i ? c.lineTo(x0 + q[0], q[1]) : c.moveTo(x0 + q[0], q[1])));
    c.strokeStyle = sh(bc, -0.35); c.lineWidth = 0.2; c.stroke();

    // mechones
    c.strokeStyle = sh(bc, -0.25); c.lineWidth = 0.16;
    if (L > 1) for (const dx of [-0.9, -0.3, 0.3, 0.9]) { c.beginPath(); c.moveTo(x0 + dx, y0 + ry + 0.4); c.lineTo(x0 + dx * 0.8, yb - 0.5); c.stroke(); }
  }
  function beardMouth(c, a, x0, y0) {
    const bd = a.beard;
    if (!bd || bd === 'none' || a.greatHelm || a.mask) return;
    const bc = a.beardC || a.hair || '#3a2a1a';
    // bigote y boca encima
    pg(c, [[x0 - 1.05, y0 + 1.55], [x0 - 0.5, y0 + 1.05], [x0, y0 + 1.2], [x0 + 0.5, y0 + 1.05], [x0 + 1.05, y0 + 1.55], [x0 + 0.6, y0 + 1.45], [x0, y0 + 1.4], [x0 - 0.6, y0 + 1.45]], bc, 0.22);
    c.fillStyle = '#4a1a16'; c.fillRect(x0 - 0.4, y0 + 1.55, 0.8, 0.3);
  }
  function mustache(c, a, x0, y0) {
    if (!a.mustache) return;
    const m = a.mustache;
    // bigote largo y caído (Vlad, Esteban)
    pg(c, [[x0, y0 + 1.15], [x0 + 0.7, y0 + 1.1], [x0 + 1.25, y0 + 1.5], [x0 + 1.35, y0 + 2.6], [x0 + 1.0, y0 + 2.6], [x0 + 0.85, y0 + 1.75], [x0, y0 + 1.5], [x0 - 0.85, y0 + 1.75], [x0 - 1.0, y0 + 2.6], [x0 - 1.35, y0 + 2.6], [x0 - 1.25, y0 + 1.5], [x0 - 0.7, y0 + 1.1]], m, 0.24);
  }
  function topHair(c, a, x0, y0, rx, ry) {
    const hs = a.hairStyle, hc = a.hair || '#3a2a1a';
    if (a.hood || a.greatHelm) return;
    if (!hs || hs === 'bald') {
      for (const s of [-1, 1]) pg(c, [[x0 + s * (rx - 0.1), y0 - 0.9], [x0 + s * (rx + 0.25), y0 - 0.5], [x0 + s * (rx + 0.2), y0 + 0.5], [x0 + s * (rx - 0.15), y0 + 0.2]], hc, 0.25);
      if (a.forelock) pg(c, [[x0 - 0.5, y0 - ry + 0.05], [x0, y0 - ry - 0.3], [x0 + 0.5, y0 - ry + 0.05], [x0, y0 - ry + 0.6]], hc, 0.25);
      // brillo de la calva
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x0 - 0.9, y0 - ry + 0.45, 0.6, 0.25);
      return;
    }
    const hl = y0 - ry * 0.42; // línea del pelo
    if (hs === 'curly') {
      const pts = [];
      for (let i = 0; i <= 8; i++) { const t = Math.PI + (i / 8) * Math.PI; pts.push([x0 + Math.cos(t) * (rx + 0.25), y0 - 0.2 + Math.sin(t) * (ry + 0.3)]); }
      c.beginPath(); c.moveTo(x0 - rx - 0.25, y0 + 0.2);
      for (const p of pts) c.lineTo(p[0], p[1]);
      c.lineTo(x0 + rx + 0.25, y0 + 0.2); c.lineTo(x0 + rx * 0.8, hl + 0.2); c.lineTo(x0 + 0.3, hl); c.lineTo(x0 - rx * 0.8, hl + 0.2); c.closePath();
      c.fillStyle = hc; c.fill(); c.strokeStyle = OUT; c.lineWidth = 0.34; c.stroke();
      for (let i = 0; i <= 8; i++) { const t = Math.PI + (i / 8) * Math.PI; dt(c, x0 + Math.cos(t) * (rx + 0.1), y0 - 0.25 + Math.sin(t) * (ry + 0.15), 0.6, hc, 0.3); }
      for (const dx of [-1.1, -0.4, 0.35, 1.05]) dt(c, x0 + dx, hl + 0.05, 0.5, hc, 0.28);
      return;
    }
    if (hs === 'wild') {
      pg(c, [[x0 - rx - 0.3, y0 + 0.4], [x0 - rx - 0.7, y0 - 0.8], [x0 - rx - 0.1, y0 - 1.4], [x0 - rx - 0.4, y0 - ry - 0.1], [x0 - 0.9, y0 - ry - 0.2], [x0 - 0.5, y0 - ry - 0.9], [x0 + 0.2, y0 - ry - 0.3], [x0 + 0.9, y0 - ry - 0.8], [x0 + 1.2, y0 - ry - 0.1], [x0 + rx + 0.5, y0 - ry * 0.5], [x0 + rx + 0.15, y0 - 0.6], [x0 + rx + 0.5, y0 + 0.3], [x0 + rx - 0.1, y0 - 0.2], [x0 + rx * 0.7, hl + 0.3], [x0 + 0.5, hl + 0.35], [x0 + 0.1, hl - 0.05], [x0 - 0.5, hl + 0.4], [x0 - rx * 0.75, hl + 0.2], [x0 - rx + 0.1, y0 - 0.1]], hc);
      return;
    }
    // short / long / locks: casquete con raya en medio
    c.beginPath();
    c.moveTo(x0 - rx - 0.2, y0 + 0.3);
    c.ellipse(x0, y0 - 0.15, rx + 0.22, ry + 0.22, 0, Math.PI, TAU);
    c.lineTo(x0 + rx + 0.2, y0 + 0.3);
    c.quadraticCurveTo(x0 + rx * 0.75, hl - 0.1, x0 + 0.1, hl - 0.2);
    c.quadraticCurveTo(x0 - rx * 0.75, hl - 0.1, x0 - rx - 0.2, y0 + 0.3);
    c.closePath();
    c.fillStyle = hc; c.fill(); c.strokeStyle = OUT; c.lineWidth = 0.34; c.stroke();
    c.strokeStyle = sh(hc, -0.3); c.lineWidth = 0.16;
    c.beginPath(); c.moveTo(x0 + 0.1, hl - 0.25); c.lineTo(x0 + 0.1, y0 - ry - 0.1); c.stroke();
    if (hs === 'long' || hs === 'locks') {
      // mechones que caen delante de los hombros
      const L = hs === 'locks' ? 6.6 : 4.4;
      for (const s of [-1, 1]) pg(c, [[x0 + s * (rx + 0.25), y0 - 0.2], [x0 + s * (rx + 0.6), y0 + L * 0.6], [x0 + s * (rx + 0.35), y0 + L], [x0 + s * (rx - 0.35), y0 + L * 0.75], [x0 + s * (rx - 0.15), y0 + 0.6]], hc, 0.3);
      if (hs === 'locks') {
        c.strokeStyle = sh(hc, -0.35); c.lineWidth = 0.14;
        for (const s of [-1, 1]) for (const d of [0.05, 0.3]) { c.beginPath(); c.moveTo(x0 + s * (rx + d), y0 + 0.5); c.lineTo(x0 + s * (rx + d + 0.1), y0 + L * 0.85); c.stroke(); }
      }
    }
  }
  function headgear(c, a, x0, y0, rx, ry, t) {
    if (a.rays) {
      c.save(); c.globalAlpha *= 0.95;
      for (const s of [-1, 1]) for (const [ax, L] of [[0.15, 3.2], [0.55, 2.6], [-0.25, 2.4]]) {
        const bx = x0 + s * 0.8, by = y0 - ry + 0.2, ex = bx + s * ax * 3, ey = by - L;
        c.strokeStyle = '#ffd84a'; c.lineWidth = 0.55; c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); c.stroke();
        c.strokeStyle = '#fffbe0'; c.lineWidth = 0.25; c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); c.stroke();
      }
      c.restore();
    }
    if (a.hood) {
      // cogulla del gran esquema: cubre la cabeza hasta la frente
      const H2 = a.hood;
      c.beginPath();
      c.moveTo(x0 - rx - 0.15, y0 + 0.6);
      c.ellipse(x0, y0 - 0.3, rx + 0.85, ry + 0.85, 0, Math.PI, TAU);
      c.lineTo(x0 + rx + 0.15, y0 + 0.6);
      c.quadraticCurveTo(x0 + rx * 0.6, y0 - ry * 0.55, x0, y0 - ry * 0.62);
      c.quadraticCurveTo(x0 - rx * 0.6, y0 - ry * 0.55, x0 - rx - 0.15, y0 + 0.6);
      c.closePath(); c.fillStyle = H2; c.fill(); c.strokeStyle = OUT; c.lineWidth = 0.34; c.stroke();
      crossMark(c, x0, y0 - ry - 0.15, 0.55, a.hoodX || '#e8e2d2', 0.22);
    }
    if (a.shishak) {
      pg(c, [[x0 - rx - 0.35, y0 - 0.2], [x0 - rx - 0.1, y0 - ry * 0.9], [x0 - 0.6, y0 - ry - 0.9], [x0, y0 - ry - 2.6], [x0 + 0.6, y0 - ry - 0.9], [x0 + rx + 0.1, y0 - ry * 0.9], [x0 + rx + 0.35, y0 - 0.2]], a.shishak);
      c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(x0 - 0.9, y0 - ry - 0.4, 0.3, 1.3);
      ln(c, [x0 - rx - 0.35, y0 - 0.35], [x0 + rx + 0.35, y0 - 0.35], 0.4, '#d8b44a');
      ln(c, [x0, y0 - 0.4], [x0, y0 + 0.65], 0.3, a.shishak);
      dt(c, x0, y0 - ry - 2.6, 0.25, '#d8b44a', 0.2);
    }
    if (a.greatHelm) {
      const G = a.greatHelm;
      c.beginPath();
      c.moveTo(x0 - rx - 0.3, y0 + ry + 0.5); c.lineTo(x0 - rx - 0.35, y0 - ry + 0.3);
      c.quadraticCurveTo(x0, y0 - ry - 0.6, x0 + rx + 0.35, y0 - ry + 0.3); c.lineTo(x0 + rx + 0.3, y0 + ry + 0.5);
      c.quadraticCurveTo(x0, y0 + ry + 1.1, x0 - rx - 0.3, y0 + ry + 0.5); c.closePath();
      c.fillStyle = G.c; c.fill(); c.strokeStyle = OUT; c.lineWidth = 0.38; c.stroke();
      c.fillStyle = sh(G.c, -0.18); c.fillRect(x0 + rx * 0.45, y0 - ry + 0.3, rx * 0.6, ry * 2.2);
      c.fillStyle = '#14101a'; c.fillRect(x0 - rx - 0.1, y0 - 0.35, rx * 2 + 0.2, 0.5);
      if (G.cross) { c.fillStyle = G.cross; c.fillRect(x0 - 0.22, y0 - ry + 0.1, 0.44, ry * 2.1); c.fillRect(x0 - 1.3, y0 + 0.6, 2.6, 0.44); }
      c.fillStyle = '#14101a'; for (const dy of [1.2, 1.7]) for (const dx of [-1.3, -0.8, 0.8, 1.3]) c.fillRect(x0 + dx - 0.1, y0 + dy, 0.2, 0.2);
    }
    if (a.mask) {
      // la máscara de plata del Rey Leproso
      c.beginPath();
      c.moveTo(x0 - rx + 0.05, y0 - ry * 0.45);
      c.quadraticCurveTo(x0, y0 - ry * 0.75, x0 + rx - 0.05, y0 - ry * 0.45);
      c.bezierCurveTo(x0 + rx, y0 + ry * 0.6, x0 + rx * 0.5, y0 + ry, x0, y0 + ry * 1.02);
      c.bezierCurveTo(x0 - rx * 0.5, y0 + ry, x0 - rx, y0 + ry * 0.6, x0 - rx + 0.05, y0 - ry * 0.45);
      c.closePath(); c.fillStyle = a.mask; c.fill(); c.strokeStyle = OUT; c.lineWidth = 0.34; c.stroke();
      c.fillStyle = sh(a.mask, -0.2); c.fillRect(x0 + 0.05, y0 - 0.5, 0.25, 1.6);
      c.fillStyle = '#1b1418'; for (const s of [-1, 1]) c.fillRect(x0 + s * 0.8 - 0.42, y0 - 0.1, 0.84, 0.32);
      c.fillRect(x0 - 0.45, y0 + 1.4, 0.9, 0.18);
    }
    if (a.kalpak) {
      const K = a.kalpak;
      pg(c, [[x0 - rx - 0.45, y0 - ry * 0.35], [x0 - rx - 0.6, y0 - ry - 1.0], [x0 - 0.8, y0 - ry - 2.3], [x0 + 0.9, y0 - ry - 2.4], [x0 + rx + 0.55, y0 - ry - 1.2], [x0 + rx + 0.45, y0 - ry * 0.35]], K.c);
      c.fillStyle = sh(K.c, -0.2); c.fillRect(x0 + 0.7, y0 - ry - 2.0, rx * 0.7, 2.0);
      ln(c, [x0 - rx - 0.55, y0 - ry * 0.42], [x0 + rx + 0.55, y0 - ry * 0.42], 0.75, K.band || '#efe8d8');
      dt(c, x0, y0 - ry * 0.55 - 0.45, 0.42, K.jewel || '#e0b840', 0.26);
      if (K.feather) pg(c, [[x0 - 0.2, y0 - ry - 0.6], [x0 - 0.9, y0 - ry - 2.8], [x0 - 0.5, y0 - ry - 4.4], [x0 + 0.1, y0 - ry - 3.0], [x0 + 0.3, y0 - ry - 0.8]], K.feather, 0.28);
    }
    if (a.nemes) {
      const N = a.nemes;
      pg(c, [[x0 - rx - 0.3, y0 - ry * 0.3], [x0 - rx * 0.6, y0 - ry - 0.9], [x0 + rx * 0.6, y0 - ry - 0.9], [x0 + rx + 0.3, y0 - ry * 0.3], [x0 + rx + 1.0, y0 + ry + 2.6], [x0 + rx - 0.2, y0 + ry + 2.8], [x0 + rx - 0.3, y0 - ry * 0.25], [x0 - rx + 0.3, y0 - ry * 0.25], [x0 - rx + 0.2, y0 + ry + 2.8], [x0 - rx - 1.0, y0 + ry + 2.6]], N.c);
      for (const k of [0.2, 0.55, 0.9]) ln(c, [x0 - rx * 0.6, y0 - ry - 0.9 + k * 1.6], [x0 + rx * 0.6, y0 - ry - 0.9 + k * 1.6], 0.28, N.s);
      for (const s2 of [-1, 1]) for (const k of [0.3, 0.9, 1.5, 2.1]) ln(c, [x0 + s2 * (rx - 0.1), y0 + k * 1.1], [x0 + s2 * (rx + 0.8), y0 + k * 1.1], 0.26, N.s);
      dt(c, x0, y0 - ry - 0.5, 0.36, '#2a6a3a', 0.2);
    }
    if (a.crown) {
      const cy = y0 - ry * 0.55;
      pg(c, [[x0 - rx - 0.2, cy + 0.3], [x0 - rx - 0.3, cy - 1.4], [x0 - rx * 0.5, cy - 0.6], [x0, cy - 1.8], [x0 + rx * 0.5, cy - 0.6], [x0 + rx + 0.3, cy - 1.4], [x0 + rx + 0.2, cy + 0.3]], a.crown);
      for (const dx of [-rx * 0.55, 0, rx * 0.55]) dt(c, x0 + dx, cy - 0.15, 0.22, dx ? '#3a6ab0' : '#c03040', 0.15);
    }
    if (a.helmet) {
      // yelmo de bronce (Goliat)
      c.beginPath(); c.moveTo(x0 - rx - 0.4, y0 - ry * 0.15);
      c.quadraticCurveTo(x0 - rx - 0.5, y0 - ry - 1.3, x0, y0 - ry - 1.4); c.quadraticCurveTo(x0 + rx + 0.5, y0 - ry - 1.3, x0 + rx + 0.4, y0 - ry * 0.15);
      c.lineTo(x0 + rx * 0.5, y0 - ry * 0.35); c.lineTo(x0 - rx * 0.5, y0 - ry * 0.35); c.closePath();
      c.fillStyle = a.helmet; c.fill(); c.strokeStyle = OUT; c.lineWidth = 0.36; c.stroke();
      c.fillStyle = sh(a.helmet, -0.2); c.fillRect(x0 + rx * 0.35, y0 - ry - 0.8, rx * 0.55, ry * 0.9);
      ln(c, [x0 - rx - 0.35, y0 - ry * 0.3], [x0 + rx + 0.35, y0 - ry * 0.3], 0.4, sh(a.helmet, 0.2));
      if (a.crest) pg(c, [[x0 - 0.5, y0 - ry - 1.2], [x0 - 1.6, y0 - ry - 3.0], [x0 + 0.4, y0 - ry - 3.6], [x0 + 2.4, y0 - ry - 2.6], [x0 + 0.6, y0 - ry - 1.2]], a.crest, 0.3);
    }
    if (a.laurel) {
      for (const s2 of [-1, 1]) for (let i = 0; i < 4; i++) { const k = i / 3, lx = x0 + s2 * (rx * 0.25 + k * rx * 0.85), ly = y0 - ry * 0.55 + k * k * 0.8; pg(c, [[lx - 0.45, ly + 0.2], [lx + s2 * 0.1, ly - 0.55], [lx + 0.45, ly + 0.2], [lx, ly + 0.4]], a.laurel, 0.16); }
    }
    if (a.diadem) { ln(c, [x0 - rx - 0.1, y0 - ry * 0.5], [x0 + rx + 0.1, y0 - ry * 0.5], 0.42, a.diadem); dt(c, x0, y0 - ry * 0.5, 0.3, '#c03040', 0.2); }
    if (a.headband) ln(c, [x0 - rx - 0.1, y0 - ry * 0.4], [x0 + rx + 0.1, y0 - ry * 0.4], 0.42, a.headband);
    if (a.horns) {
      const hk = a.horns;
      for (const s of [-1, 1]) pg(c, [[x0 + s * 0.7, y0 - ry * 0.75], [x0 + s * (1.4 + hk), y0 - ry - 1.4 * hk], [x0 + s * 1.6, y0 - ry * 0.45]], a.hornC || '#e8dcc0', 0.3);
    }
  }

  // ---------- cuerpo ----------
  function wingsBack(c, a, t) {
    if (a.angel) {
      const wc = a.wingC || '#fff', wb = a.wingB || '#ddd', wt = a.wingT || '#f4dca0';
      for (const s of [-1, 1]) {
        pg(c, [[s * 2.5, -6.8], [s * 5.5, -12.5], [s * 9.5, -17.0], [s * 10.8, -13.0], [s * 10.2, -8.5], [s * 9.0, -3.5], [s * 6.5, -1.0], [s * 3.5, -4.0]], wb);
        pg(c, [[s * 2.5, -6.8], [s * 5.5, -12.5], [s * 9.5, -17.0], [s * 9.4, -12.0], [s * 7.0, -7.0], [s * 3.5, -5.0]], wc);
        c.strokeStyle = sh(wb, -0.2); c.lineWidth = 0.2;
        for (const f of [0.3, 0.55, 0.8]) { c.beginPath(); c.moveTo(s * (3 + f * 6), -6 - f * 8); c.lineTo(s * (4 + f * 6), -2 - f * 5); c.stroke(); }
        ln(c, [s * 5.5, -12.4], [s * 9.3, -16.6], 0.3, wt);
      }
    }
    if (a.wings) {
      const wc = a.wingColor || '#3a1626';
      for (const s of [-1, 1]) pg(c, [[s * 2.5, -6.5], [s * 7, -14], [s * 11, -12], [s * 9, -9.5], [s * 10, -6], [s * 7, -5.5], [s * 6.5, -2]], wc);
    }
  }
  function torso(c, a, bk) {
    const robe = a.robe || a.skin, sw = 5.4 * bk;
    // capa detrás de los hombros
    if (a.cape) pg(c, [[-sw - 0.9, -6.0], [-2.0, -8.0], [2.0, -8.0], [sw + 0.9, -6.0], [sw + 1.3, 0.6], [-sw - 1.3, 0.6]], a.cape);
    // cuello
    pg(c, [[-0.9, -9.4], [0.9, -9.4], [1.0, -7.4], [-1.0, -7.4]], sh(a.skin, -0.18), 0.3);
    if (a.demon) {
      pg(c, [[-1.6, -7.8], [1.6, -7.8], [sw - 0.6, -7.0], [sw + 0.2, -5.6], [sw - 0.2, 0.6], [-sw + 0.2, 0.6], [-sw - 0.2, -5.6], [-sw + 0.6, -7.0]], a.skin);
      c.strokeStyle = sh(a.skin, -0.3); c.lineWidth = 0.22;
      c.beginPath(); c.moveTo(0, -6.4); c.lineTo(0, 0); c.moveTo(-2.6, -4.2); c.quadraticCurveTo(-1.2, -3.2, 0, -4.0); c.quadraticCurveTo(1.2, -3.2, 2.6, -4.2); c.stroke();
      return;
    }
    // túnica
    pg(c, [[-1.6, -7.9], [1.6, -7.9], [sw - 0.7, -7.2], [sw + 0.2, -5.8], [sw + 0.5, 0.6], [-sw - 0.5, 0.6], [-sw - 0.2, -5.8], [-sw + 0.7, -7.2]], robe);
    c.fillStyle = sh(robe, -0.16); c.fillRect(sw * 0.45, -6.8, sw * 0.6, 7.4);
    // escote
    pg(c, [[-1.15, -7.9], [1.15, -7.9], [0, -6.0]], a.camel ? a.skin : sh(robe, -0.35), 0.28);
    if (a.trim) { c.strokeStyle = a.trim; c.lineWidth = 0.32; c.beginPath(); c.moveTo(-1.25, -7.8); c.lineTo(0, -5.8); c.lineTo(1.25, -7.8); c.stroke(); }
    if (a.camel) {
      c.strokeStyle = 'rgba(60,35,10,.5)'; c.lineWidth = 0.18;
      for (let y = -6.6; y < 0; y += 0.9) for (let x = -sw + 0.4; x < sw; x += 1.1) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 0.35, y + 0.5); c.stroke(); }
    }
    if (a.armor) {
      pg(c, [[-1.6, -7.5], [1.6, -7.5], [sw * 0.72, -6.6], [sw * 0.78, 0.6], [-sw * 0.78, 0.6], [-sw * 0.72, -6.6]], a.armor);
      c.fillStyle = sh(a.armor, -0.18); c.fillRect(0.3, -6.9, sw * 0.45, 7.4);
      c.strokeStyle = sh(a.armor, -0.3); c.lineWidth = 0.2; c.beginPath(); c.moveTo(0, -7.2); c.lineTo(0, 0.4); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-sw * 0.5, -6.3, 0.35, 2.4);
      if (a.mail) {
        c.strokeStyle = sh(a.armor, -0.28); c.lineWidth = 0.13;
        for (let y = -6.4; y < 0.4; y += 0.6) { c.beginPath(); for (let x = -sw * 0.75; x < sw * 0.75; x += 0.6) { c.moveTo(x, y); c.arc(x + 0.3, y, 0.3, Math.PI, 0, true); } c.stroke(); }
      }
    }
    if (a.mantle && !a.armor) {
      // himatión: cae del hombro izquierdo cruzando el pecho
      pg(c, [[1.2, -7.9], [sw - 0.6, -7.2], [sw + 0.3, -5.6], [sw + 0.6, 0.6], [-sw * 0.55, 0.6], [-sw * 0.1, -2.6], [0.5, -5.2]], a.mantle);
      c.strokeStyle = sh(a.mantle, -0.28); c.lineWidth = 0.2;
      for (const f of [0.3, 0.6]) { c.beginPath(); c.moveTo(1.0 + f * 2, -6.8 + f); c.lineTo(-sw * 0.3 + f * 3, 0.4); c.stroke(); }
    }
    if (a.omophorion) {
      // banda del obispo con cruces
      c.lineCap = 'butt';
      for (const [w, cl] of [[1.6, OUT], [1.15, '#f3efe6']]) {
        c.strokeStyle = cl; c.lineWidth = w;
        c.beginPath(); c.moveTo(-sw + 0.6, -6.6); c.quadraticCurveTo(0, -4.2, sw - 0.6, -6.6); c.moveTo(0, -5.4); c.lineTo(0, 0.8); c.stroke();
      }
      for (const [x, y] of [[-2.8, -5.7], [2.8, -5.7], [0, -2.6]]) crossMark(c, x, y + 0.2, 0.45, '#1a1a1a', 0.22);
    }
    if (a.schema) for (const [x, y] of [[-2.2, -4.6], [2.2, -4.6], [0, -2.0]]) crossMark(c, x, y, 0.6, a.schema, 0.22);
    if (a.crossC && !a.omophorion) {
      c.fillStyle = OUT; c.fillRect(-0.55, -6.6, 1.1, 6.4); c.fillRect(-2.0, -5.1, 4.0, 1.1);
      c.fillStyle = a.crossC; c.fillRect(-0.35, -6.4, 0.7, 6.0); c.fillRect(-1.8, -4.9, 3.6, 0.7);
    }
    if (a.cape) {
      // broche de la capa
      for (const s of [-1, 1]) pg(c, [[s * 1.4, -7.9], [s * (sw - 0.4), -7.1], [s * (sw + 0.3), -5.3], [s * (sw - 0.6), -5.9], [s * 1.9, -7.0]], a.cape, 0.3);
      dt(c, -1.6, -7.3, 0.4, '#e0b040', 0.25); dt(c, 1.6, -7.3, 0.4, '#e0b040', 0.25);
    }
    if (a.pauldron) {
      for (const s of [-1, 1]) {
        c.beginPath(); c.ellipse(s * (sw - 0.6), -6.4, 1.7, 1.3, 0, Math.PI, TAU); c.closePath();
        c.fillStyle = a.pauldron; c.fill(); c.strokeStyle = OUT; c.lineWidth = 0.32; c.stroke();
        if (a.pauldronT) { c.strokeStyle = a.pauldronT; c.lineWidth = 0.25; c.beginPath(); c.moveTo(s * (sw - 0.6) - 1.6, -6.35); c.lineTo(s * (sw - 0.6) + 1.6, -6.35); c.stroke(); }
      }
    }
    if (a.aventail) pg(c, [[-1.9, -9.0], [1.9, -9.0], [2.6, -7.4], [-2.6, -7.4]], a.aventail, 0.3);
  }

  // brazo de dos segmentos (hombro → codo → mano), codo hacia fuera
  function arm(c, a, side, hand, bk, lift) {
    const S = [side * (5.4 * bk - 1.1), -6.6];
    const l1 = 3.4, l2 = 3.3;
    const dx = hand[0] - S[0], dy = hand[1] - S[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.05);
    const ang = Math.atan2(dy, dx), cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
    const off = Math.acos(Math.max(-1, Math.min(1, cosA)));
    // codo hacia fuera del cuerpo
    const e1 = [S[0] + Math.cos(ang + off) * l1, S[1] + Math.sin(ang + off) * l1], e2 = [S[0] + Math.cos(ang - off) * l1, S[1] + Math.sin(ang - off) * l1];
    const E = side * e1[0] > side * e2[0] ? e1 : e2;
    const sleeve = a.demon ? a.skin : a.sleeve || a.robe || a.skin;
    const fore = a.demon ? a.skin : a.longSleeve || a.armor || a.mail ? sleeve : a.skin;
    const w = 1.55 * (a.limbK || 1) * bk;
    ln(c, S, E, w, sleeve);
    ln(c, E, hand, w * 0.9, fore);
    if (a.bracer && !a.demon) {
      const bx = E[0] + (hand[0] - E[0]) * 0.72, by = E[1] + (hand[1] - E[1]) * 0.72;
      ln(c, [bx, by], [E[0] + (hand[0] - E[0]) * 0.86, E[1] + (hand[1] - E[1]) * 0.86], w * 0.95, a.bracer);
    }
    return E;
  }
  function hand(c, a, p, open, bless) {
    const g = a.glove || a.skin;
    if (a.claws || a.demon) {
      dt(c, p[0], p[1], 0.8, a.skin, 0.32);
      for (const dx of [-0.5, 0, 0.5]) pg(c, [[p[0] + dx - 0.15, p[1] - 0.5], [p[0] + dx, p[1] - 1.5], [p[0] + dx + 0.15, p[1] - 0.5]], '#f0e8d8', 0.15);
      return;
    }
    if (open || bless) {
      // palma abierta hacia arriba (o bendiciendo)
      pg(c, [[p[0] - 0.75, p[1] + 0.5], [p[0] - 0.8, p[1] - 0.6], [p[0] - 0.45, p[1] - 1.5], [p[0] + 0.45, p[1] - 1.5], [p[0] + 0.8, p[1] - 0.4], [p[0] + 0.7, p[1] + 0.5]], g, 0.3);
      if (bless) { c.fillStyle = sh(g, -0.25); c.fillRect(p[0] - 0.1, p[1] - 0.6, 0.65, 0.4); }
      return;
    }
    el(c, p[0], p[1], 0.82, 0.74, g, 0.32);
    c.strokeStyle = sh(g, -0.28); c.lineWidth = 0.14;
    c.beginPath(); c.moveTo(p[0] - 0.5, p[1] - 0.05); c.lineTo(p[0] + 0.5, p[1] - 0.05); c.stroke();
  }
  function shieldOn(c, a, bk) {
    const S = a.shield;
    if (!S) return;
    const x = 3.4 * bk, y = -3.2;
    if (S.kind === 'round') {
      dt(c, x, y, 3.0, S.rim || '#c9a13c', 0.4);
      dt(c, x, y, 2.55, S.c, 0.25);
      if (S.cross) crossMark(c, x, y + 0.2, 1.6, S.cross, 0.55);
      dt(c, x, y, 0.5, S.rim || '#c9a13c', 0.25);
    } else {
      pg(c, [[x - 2.5, y - 3.0], [x + 2.5, y - 3.0], [x + 2.4, y + 0.4], [x, y + 3.2], [x - 2.4, y + 0.4]], S.c, 0.4);
      c.fillStyle = sh(S.c, -0.15); c.fillRect(x + 0.6, y - 2.7, 1.6, 3.2);
      if (S.cross) { c.fillStyle = S.cross; c.fillRect(x - 0.35, y - 2.7, 0.7, 5.2); c.fillRect(x - 2.1, y - 1.4, 4.2, 0.7); }
    }
  }
  function weapon(c, name, hnd, ang, s, t) {
    try { H.drawWeapon(c, name, hnd, ang, s, 1, t || 0); } catch (e) { /* arma desconocida */ }
  }
  function holdItem(c, a, spec, hp, t) {
    if (!spec) return;
    if (spec.w) weapon(c, spec.w, hp, spec.ang === undefined ? 180 : spec.ang, spec.s || 1.5, t);
    if (spec.p && PROP[spec.p]) PROP[spec.p](c, hp[0] + (spec.dx || 0), hp[1] + (spec.dy || 0), spec.k || 1, spec.col);
  }

  // dibujo completo: g ya está trasladado y escalado a unidades del busto
  H.drawBust = function (g, app, id, t) {
    const a = app, spec = B[id] || {}, bk = Math.min(1.18, Math.max(0.92, a.bulk || 1));
    const x0 = 0, y0 = -11.6, rx = 2.15 * (a.headK || 1) * (a.demon ? 1.05 : 1), ry = 2.5 * (a.headK || 1);
    g.lineJoin = 'round'; g.lineCap = 'round';
    // aureola
    if (a.halo) {
      dt(g, x0, y0 - 0.35, ry + 1.55, '#c98f22', 0.3);
      dt(g, x0, y0 - 0.35, ry + 1.2, '#f6d36b', 0);
      dt(g, x0, y0 - 0.35, ry + 0.75, '#fff0b0', 0);
    }
    wingsBack(g, a, t);
    // armas largas detrás del cuerpo (astas que suben por el lado)
    const R = spec.r, Lf = spec.l, BOTH = spec.both;
    const longW = (sp) => sp && sp.w && ['staff', 'crossStaff', 'crook', 'lance', 'labarum', 'saltire', 'lily', 'pitchfork', 'oar'].includes(sp.w);
    if (longW(R)) holdItem(g, a, { w: R.w, ang: R.ang, s: R.s }, R.h, t);
    if (longW(Lf)) holdItem(g, a, { w: Lf.w, ang: Lf.ang, s: Lf.s }, Lf.h, t);
    backHair(g, a, x0, y0, rx, ry);
    torso(g, a, bk);
    if (a.aventail) pg(g, [[x0 - rx - 0.5, y0 - 0.4], [x0 + rx + 0.5, y0 - 0.4], [x0 + rx + 0.8, y0 + 3.2], [x0 - rx - 0.8, y0 + 3.2]], a.aventail, 0.3);
    face(g, a, x0, y0, rx, ry);
    beard(g, a, x0, y0, rx, ry);
    if (!a.greatHelm && !a.mask) features(g, a, x0, y0, rx, ry);
    beardMouth(g, a, x0, y0);
    topHair(g, a, x0, y0, rx, ry);
    mustache(g, a, x0, y0);
    headgear(g, a, x0, y0, rx, ry, t);
    // espada sostenida con las dos manos, punta abajo (o un objeto al pecho)
    if (BOTH) {
      const hp = BOTH.h;
      if (BOTH.w) {
        // la empuñadura entre las manos y la hoja hacia abajo
        weapon(g, BOTH.w, [hp[0], hp[1] - 1.6], BOTH.ang || 0, BOTH.s || 1.5, t);
        arm(g, a, -1, [hp[0] - 0.6, hp[1] - 0.9], bk); arm(g, a, 1, [hp[0] + 0.6, hp[1] - 0.2], bk);
        hand(g, a, [hp[0] - 0.4, hp[1] - 0.9]); hand(g, a, [hp[0] + 0.4, hp[1] - 0.1]);
      } else {
        arm(g, a, -1, [hp[0] - 1.7, hp[1] + 0.4], bk); arm(g, a, 1, [hp[0] + 1.7, hp[1] + 0.4], bk);
        holdItem(g, a, BOTH, hp, t);
        hand(g, a, [hp[0] - 1.6, hp[1] + 0.5]); hand(g, a, [hp[0] + 1.6, hp[1] + 0.5]);
      }
    }
    if (a.shield && spec.shield !== false && spec.shield) { arm(g, a, 1, [2.6, -3.4], bk); shieldOn(g, a, bk); }
    for (const [side, sp] of [[-1, R], [1, Lf]]) {
      if (!sp) continue;
      arm(g, a, side, sp.h, bk);
      const isLong = longW(sp);
      // armas cortas y objetos delante de la mano o encima
      if (!isLong && sp.w) holdItem(g, a, { w: sp.w, ang: sp.ang, s: sp.s }, sp.h, t);
      if (sp.p && (sp.open || sp.p === 'copa' || sp.p === 'pan' || sp.p === 'llama' || sp.p === 'rayo' || sp.p === 'tablas' || sp.p === 'piedra')) {
        hand(g, a, sp.h, sp.open || sp.p === 'pan' || sp.p === 'llama' || sp.p === 'piedra' || sp.p === 'tablas', sp.bless);
        holdItem(g, a, { p: sp.p, k: sp.k, dx: sp.dx, dy: sp.dy, col: sp.col }, sp.h, t);
      } else {
        if (sp.p) holdItem(g, a, { p: sp.p, k: sp.k, dx: sp.dx, dy: sp.dy, col: sp.col }, sp.h, t);
        hand(g, a, sp.h, sp.open, sp.bless);
      }
    }
    // demonios: garras arriba amenazando
    if (a.demon && !R && !Lf && !BOTH) {
      arm(g, a, -1, [-3.6, -8.0], bk); hand(g, a, [-3.6, -8.0]);
      arm(g, a, 1, [3.6, -8.0], bk); hand(g, a, [3.6, -8.0]);
    }
  };
})();
