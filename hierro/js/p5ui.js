// Super Bible Bros — estilo de menús «Persona 5»: rojo, negro y blanco, letras de nota de rescate,
// paneles inclinados, semitonos y estrellas. Se carga después de match.js y antes de main.js.
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const P5 = (H.P5 = {});
  const RED = (P5.RED = '#e3001b'), DRED = (P5.DRED = '#8a000f'), BLK = (P5.BLK = '#0b0b0d'), WHT = (P5.WHT = '#ffffff');
  const FONT = (H.FONT = '"Anton", "Archivo Black", Impact, "Arial Narrow", sans-serif');
  const FONTS = ['"Anton", Impact, sans-serif', '"Archivo Black", Impact, sans-serif', 'italic 900 _"Playfair Display", Georgia, serif', '"Bebas Neue", Impact, sans-serif'];
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const hash = (str) => { let h = 7; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 2147483646; return h + 1; };

  // ---------- texto general (sustituye al de los menús y al del HUD) ----------
  function txt(c, s, x, y, size, color, align, maxW) {
    c.font = size + 'px ' + FONT;
    c.textAlign = align || 'left';
    c.lineJoin = 'round';
    c.lineWidth = Math.max(3, size * 0.2);
    c.strokeStyle = BLK;
    if (maxW) { c.strokeText(s, x, y, maxW); c.fillStyle = color; c.fillText(s, x, y, maxW); return; }
    c.strokeText(s, x, y);
    c.fillStyle = color;
    c.fillText(s, x, y);
  }
  H.txt = txt;
  // cursiva fina para citas y ayudas
  P5.note = function (c, s, x, y, size, color, align, maxW) {
    c.font = 'italic ' + size + 'px "EB Garamond", Georgia, serif';
    c.textAlign = align || 'center';
    c.lineWidth = 4; c.strokeStyle = BLK; c.lineJoin = 'round';
    c.strokeText(s, x, y, maxW); c.fillStyle = color || WHT; c.fillText(s, x, y, maxW);
  };

  // ---------- semitono ----------
  const HT = {};
  function halftone(col, step, maxR) {
    const k = col + step + maxR;
    if (HT[k]) return HT[k];
    const W = 1280, Hh = 720, cv = mk(W, Hh), g = cv.getContext('2d');
    g.fillStyle = col;
    for (let y = 0; y < Hh + step; y += step) for (let x = (y / step) % 2 ? step / 2 : 0; x < W + step; x += step) {
      const d = Math.min(1, Math.hypot((W - x) / W, (Hh - y) / Hh) * 0.9);
      const r = maxR * (1 - d) ** 1.4;
      if (r < 0.4) continue;
      g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
    return (HT[k] = cv);
  }
  P5.halftone = halftone;

  // ---------- fondo ----------
  // v: 'red' (por defecto), 'black' (pantallas de datos) o 'white'
  P5.bg = function (c, t, v) {
    v = v || 'red';
    const base = v === 'black' ? '#141014' : v === 'white' ? '#f2efe8' : RED;
    const ray = v === 'black' ? 'rgba(227,0,27,.16)' : v === 'white' ? 'rgba(0,0,0,.07)' : 'rgba(0,0,0,.2)';
    c.fillStyle = base; c.fillRect(0, 0, H.W, H.HT);
    // rayos que giran despacio
    c.save(); c.translate(H.W * 0.72, H.HT * 0.62); c.rotate(t * 0.0012);
    c.fillStyle = ray;
    for (let i = 0; i < 14; i++) { c.rotate(TAU / 14); c.beginPath(); c.moveTo(0, 0); c.lineTo(-90, 1500); c.lineTo(90, 1500); c.closePath(); c.fill(); }
    c.restore();
    // semitono en la esquina
    c.globalAlpha = v === 'white' ? 0.25 : 0.55;
    c.drawImage(halftone(v === 'black' ? '#3a0008' : v === 'white' ? '#000' : '#7a000c', 14, 6), 0, 0);
    c.globalAlpha = 1;
    // franjas negras diagonales
    c.fillStyle = v === 'black' ? RED : BLK;
    c.beginPath(); c.moveTo(0, H.HT - 120); c.lineTo(H.W * 0.55, H.HT); c.lineTo(0, H.HT); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(H.W, 0); c.lineTo(H.W, 120); c.lineTo(H.W * 0.62, 0); c.closePath(); c.fill();
    c.fillStyle = v === 'white' ? RED : WHT;
    c.globalAlpha = 0.9;
    c.beginPath(); c.moveTo(0, H.HT - 132); c.lineTo(H.W * 0.55 + 24, H.HT); c.lineTo(H.W * 0.55 + 12, H.HT); c.lineTo(0, H.HT - 124); c.closePath(); c.fill();
    c.globalAlpha = 1;
    // estrellitas
    const r = rng(9);
    for (let i = 0; i < 12; i++) { const x = r() * H.W, y = r() * H.HT, s = 6 + r() * 10, tw = 0.5 + 0.5 * Math.sin(t * 0.05 + i * 2); star(c, x, y, s * (0.7 + tw * 0.3), v === 'black' ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.35)'); }
  };
  function star(c, x, y, r, col) {
    c.fillStyle = col; c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * TAU) / 10, rr = i % 2 ? r * 0.42 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath(); c.fill();
  }
  P5.star = star;

  // ---------- formas inclinadas ----------
  // paralelogramo: k = desplazamiento horizontal de la arista superior
  function para(c, x, y, w, h, k) { c.beginPath(); c.moveTo(x + k, y); c.lineTo(x + w + k, y); c.lineTo(x + w - k, y + h); c.lineTo(x - k, y + h); c.closePath(); }
  P5.para = para;
  // trozo irregular (como un papel recortado)
  function shard(c, x, y, w, h, seed) {
    const r = rng(seed || 3);
    c.beginPath();
    c.moveTo(x + r() * 10, y + r() * 8);
    c.lineTo(x + w * 0.5, y - r() * 6);
    c.lineTo(x + w + r() * 10, y + r() * 6);
    c.lineTo(x + w - r() * 8, y + h + r() * 6);
    c.lineTo(x + w * 0.45, y + h - r() * 4);
    c.lineTo(x - r() * 10, y + h + r() * 4);
    c.closePath();
  }
  P5.shard = shard;

  // botón inclinado: negro con letra blanca; seleccionado, blanco con sombra roja y letra negra
  P5.button = function (c, label, x, y, w, h, on, opts) {
    opts = opts || {};
    const k = Math.min(14, h * 0.28), size = opts.size || 22;
    c.save();
    if (on) {
      c.translate(x + w / 2, y + h / 2); c.rotate(-0.025); c.translate(-x - w / 2, -y - h / 2);
      c.fillStyle = RED; para(c, x + 7, y + 6, w, h, k); c.fill();
      c.fillStyle = opts.bg || WHT; para(c, x, y, w, h, k); c.fill();
      c.strokeStyle = BLK; c.lineWidth = 3; c.stroke();
    } else {
      c.fillStyle = opts.bg || BLK; para(c, x, y, w, h, k); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; para(c, x + 3, y + 3, w - 6, h - 6, k - 1); c.stroke();
    }
    c.font = size + 'px ' + FONT; c.textAlign = 'center';
    c.fillStyle = on ? opts.colorOn || BLK : opts.color || WHT;
    c.fillText(label, x + w / 2, y + h / 2 + size * 0.36, w - 2 * k - 10);
    c.restore();
  };

  // ---------- letras de nota de rescate ----------
  // cada letra en su recorte: blanco/negro/rojo, con tipografía y giro distintos
  P5.ransom = function (c, s, x, y, size, opts) {
    opts = opts || {};
    const r = rng(opts.seed || hash(s));
    const items = [];
    let W = 0;
    for (const ch of s) {
      if (ch === ' ') { items.push(null); W += size * 0.32; continue; }
      const f = FONTS[Math.floor(r() * FONTS.length)];
      const sz = size * (0.86 + r() * 0.28);
      const font = f.includes('_') ? f.replace('_', sz + 'px ') : sz + 'px ' + f;
      c.font = font;
      const tw = c.measureText(ch).width;
      const style = opts.mono ? 0 : Math.floor(r() * 3);
      const it = { ch, font, sz, tw, w: tw + sz * 0.22, rot: (r() - 0.5) * 0.22, dy: (r() - 0.5) * size * 0.14, style };
      items.push(it); W += it.w + size * 0.04;
    }
    let cx = opts.align === 'center' ? x - W / 2 : opts.align === 'right' ? x - W : x;
    const pal = opts.pal || [[WHT, BLK], [BLK, WHT], [RED, WHT]];
    for (const it of items) {
      if (!it) { cx += size * 0.32; continue; }
      const [bg, fg] = pal[it.style % pal.length];
      c.save();
      c.translate(cx + it.w / 2, y - size * 0.34 + it.dy); c.rotate(it.rot);
      const bh = it.sz * 1.05;
      c.fillStyle = BLK; c.fillRect(-it.w / 2 + 3, -bh / 2 + 4, it.w, bh);
      c.fillStyle = bg; c.fillRect(-it.w / 2, -bh / 2, it.w, bh);
      c.font = it.font; c.textAlign = 'center'; c.fillStyle = fg;
      c.fillText(it.ch, 0, it.sz * 0.36);
      c.restore();
      cx += it.w + size * 0.04;
    }
    return W;
  };

  // titular de pantalla: barra negra inclinada con texto en recortes
  P5.header = function (c, s, x, y, size, sub) {
    c.fillStyle = BLK; para(c, x - 40, y - size * 0.95, Math.min(H.W, s.length * size * 0.62 + 120), size * 1.25, 16); c.fill();
    P5.ransom(c, s, x, y, size);
    if (sub) P5.note(c, sub, x + 6, y + size * 0.62, 17, WHT, 'left');
  };

  // ---------- recortes de personaje (pegatina con borde blanco y sombra) ----------
  const CUT = new Map();
  // devuelve un lienzo con el busto del personaje; anchor abajo-centro
  // below: unidades del cuerpo que quedan por debajo del borde (6 = busto, 0 = cuerpo entero)
  P5.cutout = function (app, scale, pose, F, below) {
    below = below === undefined ? 6 : below;
    const key = (app.id || app.robe || '') + '|' + (app.alt || 0) + '|' + app.robe + app.mantle + app.hair + '|' + scale + '|' + (F || 1) + '|' + below + '|' + (pose ? pose._k || JSON.stringify(pose) : '');
    let cv = CUT.get(key);
    if (cv) return cv;
    // pixel-art en alta resolución (más detalle que el sprite del combate), luego ampliado p veces
    const p = Math.max(2, Math.round(scale / 9)), z = scale / p, zz = z / (app.scale || 1);
    const S = 480, ox = 240, oy = 400;
    const hi = mk(S, S), hg = hi.getContext('2d', { willReadFrequently: true });
    hg.setTransform(zz, 0, 0, zz, ox - (app.angel ? 0 : z * 0.6), oy);
    H.PIXEL = true; H.PXU = 1 / zz;
    H.drawFighter(hg, { app, F: F || 1, pose: pose || H.pose({ t: 4, w: H.WPN[app.wpn] ? H.WPN[app.wpn].idle : 0 }), grounded: true, t: 0, x: 0, y: 0 });
    H.PIXEL = false;
    return P5._finishCut(hi, hg, key, scale, p, z, ox, oy, below);
  };
  // retrato de frente (busto) con su objeto: mismo acabado pixelado y contorneado
  P5.bustCut = function (app, id, scale, below) {
    below = below === undefined ? 6 : below;
    const key = 'B|' + id + '|' + (app.alt || 0) + '|' + app.robe + app.mantle + app.hair + app.skin + '|' + scale + '|' + below;
    let cv = CUT.get(key);
    if (cv) return cv;
    const p = Math.max(2, Math.round(scale / 9)), z = scale / p;
    const S = 480, ox = 240, oy = 400;
    const hi = mk(S, S), hg = hi.getContext('2d', { willReadFrequently: true });
    hg.setTransform(z, 0, 0, z, ox, oy);
    H.PIXEL = true; H.PXU = 1 / z;
    try { H.drawBust(hg, app, id, 0); } finally { H.PIXEL = false; }
    return P5._finishCut(hi, hg, key, scale, p, z, ox, oy, below);
  };
  P5._finishCut = function (hi, hg, key, scale, p, z, ox, oy, below) {
    const S = 480;
    let cv;
    hg.setTransform(1, 0, 0, 1, 0, 0); hg.globalAlpha = 1;
    H.PX.crisp(hg, S, S, [20, 12, 24], true);
    const cw = Math.round(26 * z), ch = Math.round((24 - below) * z), cx0 = Math.round(ox - 13 * z), cy0 = Math.round(oy + below * z - 24 * z);
    const W = cw * p, Hh = ch * p;
    const src = mk(W, Hh), g = src.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(hi, cx0, Math.max(0, cy0), cw, ch - Math.max(0, -cy0), 0, Math.max(0, -cy0) * p, W, Hh - Math.max(0, -cy0) * p);
    // silueta
    const sil = mk(W, Hh), sg = sil.getContext('2d');
    sg.drawImage(src, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = WHT; sg.fillRect(0, 0, W, Hh);
    const blk = mk(W, Hh), bg = blk.getContext('2d');
    bg.drawImage(src, 0, 0); bg.globalCompositeOperation = 'source-in'; bg.fillStyle = BLK; bg.fillRect(0, 0, W, Hh);
    cv = mk(W + 24, Hh + 12);
    const c = cv.getContext('2d');
    const o = Math.max(3, Math.round(scale * 0.45));
    for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; c.drawImage(blk, 12 + Math.cos(a) * o + o * 1.6, 6 + Math.sin(a) * o + o, W, Hh); }
    for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; c.drawImage(sil, 12 + Math.cos(a) * o, 6 + Math.sin(a) * o, W, Hh); }
    c.drawImage(src, 12, 6);
    CUT.set(key, cv);
    if (CUT.size > 120) CUT.delete(CUT.keys().next().value);
    return cv;
  };
  P5.drawCut = function (c, app, cx, by, scale, opts) {
    opts = opts || {};
    const F = opts.F || (opts.pose && opts.pose._F) || 1;
    let cv = opts.bust && H.drawBust ? P5.bustCut(app, opts.bust, scale, opts.below) : P5.cutout(app, scale, opts.pose, F, opts.below);
    // mirando a la izquierda el dibujo queda corrido: se compensa
    if (F < 0 && !opts.bust) cx += scale * 1.3;
    if (opts.silhouette) {
      // silueta negra (personaje al azar, sin revelar)
      if (!cv._sil) { const k = document.createElement('canvas'); k.width = cv.width; k.height = cv.height; const g = k.getContext('2d'); g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0a0a0e'; g.fillRect(0, 0, k.width, k.height); cv._sil = k; }
      cv = cv._sil;
    }
    c.drawImage(cv, Math.round(cx - cv.width / 2), Math.round(by - cv.height));
  };

  // fondo de tarjeta: rojo con semitono y rayas
  P5.cardBg = function (c, x, y, w, h, col) {
    c.fillStyle = col || RED; c.fillRect(x, y, w, h);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.globalAlpha = 0.5; c.drawImage(halftone('#000', 8, 3.5), x - 1280 + w, y - 720 + h); c.globalAlpha = 1;
    c.fillStyle = 'rgba(0,0,0,.25)';
    for (let i = -2; i < 6; i++) { c.beginPath(); c.moveTo(x + i * w * 0.3, y + h); c.lineTo(x + i * w * 0.3 + w * 0.12, y + h); c.lineTo(x + i * w * 0.3 + w * 0.5, y); c.lineTo(x + i * w * 0.3 + w * 0.38, y); c.closePath(); c.fill(); }
    c.restore();
  };
})();
