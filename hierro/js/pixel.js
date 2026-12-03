// Hierro con Hierro — render pixel-art: mundo a baja resolución y luchadores con contorno nítido.
(function () {
  'use strict';
  const PX = (H.PX = { W: 640, H: 360 });
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  PX.mk = mk;
  PX.canvas = mk(PX.W, PX.H);
  PX.ctx = PX.canvas.getContext('2d');
  // lienzo del sprite: el origen (pies) en OX,OY
  const SP = 192, OX = 96, OY = 142;
  PX.SP = SP; PX.OX = OX; PX.OY = OY;
  const spc = mk(SP, SP), sx = spc.getContext('2d', { willReadFrequently: true });
  PX.spriteCanvas = spc;
  const OUTLINE = [20, 12, 24];

  // Umbral de alfa + contorno de 1 px: convierte el dibujo vectorial en pixel-art
  function crisp(c, w, h, outline) {
    const id = c.getImageData(0, 0, w, h), d = id.data, n = w * h;
    const A = PX._mask && PX._mask.length === n ? PX._mask : (PX._mask = new Uint8Array(n));
    for (let i = 0, j = 3; i < n; i++, j += 4) {
      if (d[j] >= 110) { A[i] = 1; d[j] = 255; } else { A[i] = 0; d[j] = 0; }
    }
    if (outline) {
      const [r, g, b] = outline;
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) {
          if (A[i]) continue;
          if (A[i - 1] || A[i + 1] || A[i - w] || A[i + w]) { const j = i * 4; d[j] = r; d[j + 1] = g; d[j + 2] = b; d[j + 3] = 255; }
        }
      }
    }
    c.putImageData(id, 0, 0);
  }
  PX.crisp = crisp;

  // Dibuja el luchador en el lienzo de sprite (z = píxeles por unidad)
  PX.renderSprite = function (o, z) {
    sx.setTransform(1, 0, 0, 1, 0, 0);
    sx.clearRect(0, 0, SP, SP);
    sx.setTransform(z, 0, 0, z, OX + (o.fx || 0), OY + (o.fy || 0));
    H.PIXEL = true; H.PXU = 1 / z;
    H.drawFighter(sx, Object.assign({}, o, { x: 0, y: 0, alpha: undefined }));
    sx.globalAlpha = 1;
    H.PIXEL = false;
    sx.setTransform(1, 0, 0, 1, 0, 0);
    crisp(sx, SP, SP, o.outline === null ? null : (o.outline || OUTLINE));
    return spc;
  };

  // Retrato en pixel-art a cualquier escala (para menús y HUD)
  const cache = new Map();
  PX.portrait = function (c, app, x, y, scale, F, pose, t, opts) {
    opts = opts || {};
    const p = Math.max(2, Math.round(scale / 3.1));
    const z = scale / p;
    const key = JSON.stringify([app.id || app.robe || app.skin, app.alt || 0, Math.round(z * 10), F || 1, opts.wpn === null ? 0 : 1, opts.mono || 0, pose ? Object.keys(pose).map((k) => Math.round(pose[k])).join(',') : '', app.robe, app.mantle, app.hair, app.skin]);
    let img = cache.get(key);
    if (!img) {
      PX.renderSprite(Object.assign({ F: F || 1, pose: pose || H.pose({}), app, grounded: true, t: 0 }, opts), z);
      img = mk(SP, SP);
      img.getContext('2d').drawImage(spc, 0, 0);
      cache.set(key, img);
      if (cache.size > 400) cache.delete(cache.keys().next().value);
    }
    const sm = c.imageSmoothingEnabled;
    c.imageSmoothingEnabled = false;
    const a = c.globalAlpha;
    if (opts.alpha !== undefined) c.globalAlpha = a * opts.alpha;
    c.drawImage(img, Math.round(x - OX * p), Math.round(y - OY * p), SP * p, SP * p);
    c.globalAlpha = a;
    c.imageSmoothingEnabled = sm;
  };

  // utilidades de pixel-art para escenarios
  PX.rect = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  // degradado en bandas (con tramado entre bandas)
  PX.bands = function (c, x, y, w, h, cols, dither) {
    const n = cols.length, bh = h / n;
    for (let i = 0; i < n; i++) {
      const y0 = Math.round(y + i * bh), y1 = Math.round(y + (i + 1) * bh);
      c.fillStyle = cols[i];
      c.fillRect(x, y0, w, y1 - y0);
      if (dither !== false && i < n - 1) {
        c.fillStyle = cols[i + 1];
        for (let xx = x + ((y1 - 1) & 1); xx < x + w; xx += 2) c.fillRect(xx, y1 - 1, 1, 1);
        c.fillStyle = cols[i];
        for (let xx = x + (y1 & 1); xx < x + w; xx += 2) c.fillRect(xx, y1, 1, 1);
      }
    }
  };
  // número pseudoaleatorio con semilla
  PX.rng = function (seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  // disco pixelado
  PX.disc = function (c, cx, cy, r, col) {
    c.fillStyle = col;
    for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); c.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); }
  };
  // silueta de colinas/montañas (función de altura)
  PX.ridge = function (c, x0, x1, base, fn, col) {
    c.fillStyle = col;
    for (let x = x0; x < x1; x++) { const h = Math.round(fn(x)); c.fillRect(x, base - h, 1, h + 400); }
  };
})();
