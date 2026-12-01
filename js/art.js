/* VLAD: THE ORTHODOX WARRIOR — arte procedural: personajes, tiles, fondos, utilería */
'use strict';
(function () {
  const G = window.G;
  const A = (G.Art = {});
  A.flash = null;

  function mk(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  A.mk = mk;
  function R(c, x, y, w, h, col) {
    c.fillStyle = A.flash || col;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function L(c, x0, y0, x1, y1, col, th) {
    th = th || 1;
    const dx = x1 - x0, dy = y1 - y0;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    c.fillStyle = A.flash || col;
    const o = Math.floor(th / 2);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      c.fillRect(Math.round(x0 + dx * t) - o, Math.round(y0 + dy * t) - o, th, th);
    }
  }
  A.R = R;
  A.L = L;
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if (f < 1) { r *= f; g *= f; b *= f; } else { r += (255 - r) * (f - 1); g += (255 - g) * (f - 1); b += (255 - b) * (f - 1); }
    return '#' + ((1 << 24) | ((r | 0) << 16) | ((g | 0) << 8) | (b | 0)).toString(16).slice(1);
  }
  A.shade = shade;

  // ---------- Cruz ortodoxa (tres travesaños, el inferior inclinado) ----------
  // El travesaño inferior sube hacia la izquierda del espectador (la derecha de Cristo).
  const CROSS_S = {
    w: 5,
    px: [[2, 0], [1, 1], [2, 1], [3, 1], [2, 2], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [2, 4], [2, 5], [2, 6], [2, 7], [2, 8]],
    sl: [[1, 6], [3, 7]],
  };
  const CROSS_B = (function () {
    const px = [];
    for (let y = 0; y <= 10; y++) px.push([3, y]);
    px.push([2, 1], [4, 1]);
    for (let x = 0; x <= 6; x++) if (x !== 3) px.push([x, 3]);
    return { w: 7, px, sl: [[1, 7], [2, 7], [4, 8], [5, 8]] };
  })();
  function crossPx(c, x, y, col, mirror, big, outline) {
    const C = big ? CROSS_B : CROSS_S;
    const all = C.px.concat(C.sl.map(([px, py]) => [mirror ? C.w - 1 - px : px, py]));
    if (outline) for (const [px, py] of all) R(c, x + px - 1, y + py - 1, 3, 3, outline);
    for (const [px, py] of all) R(c, x + px, y + py, 1, 1, col);
  }
  A.crossPx = crossPx;
  // cruz grande en vectores (títulos, HUD)
  A.bigCross = function (c, cx, cy, s, col) {
    c.fillStyle = col;
    const u = s;
    c.fillRect(cx - u * 0.5, cy - u * 5.5, u, u * 11);
    c.fillRect(cx - u * 1.5, cy - u * 4.5, u * 3, u);
    c.fillRect(cx - u * 3.5, cy - u * 2.5, u * 7, u);
    c.save();
    c.translate(cx, cy + u * 2.3);
    c.rotate(0.38);
    c.fillRect(-u * 2.6, -u * 0.5, u * 5.2, u);
    c.restore();
  };

  // ---------- Paletas por zona ----------
  const PAL = (A.PAL = {
    chapel: { sky: ['#07050a', '#120a10', '#1e1117'], st: ['#40352f', '#2e2522', '#4f423b', '#161110'], top: '#62544a', amb: 0.55 },
    castle: { sky: ['#04050c', '#131a30', '#3c2c46'], st: ['#3d3c48', '#2a2934', '#504e5c', '#131218'], top: '#6e6c7c', amb: 0.36 },
    forest: { sky: ['#03060a', '#0e191b', '#27352e'], st: ['#34291f', '#241d16', '#433629', '#100c09'], top: '#3d5e2c', amb: 0.42 },
    crypt: { sky: ['#030203', '#0c0809', '#150f10'], st: ['#312926', '#221c1b', '#3f3532', '#0e0b0b'], top: '#4c413c', amb: 0.66 },
    village: { sky: ['#0b0305', '#3a0d0a', '#962f12'], st: ['#3a2a20', '#291d16', '#4b372a', '#110a07'], top: '#463a30', amb: 0.3 },
    camp: { sky: ['#0e0406', '#3a0e0d', '#7a311a'], st: ['#3e3226', '#2c231a', '#504031', '#130e0a'], top: '#7a6440', amb: 0.34 },
    tent: { sky: ['#1a0607', '#2c0b0c', '#3e1111'], st: ['#3a2018', '#2a1610', '#4a2c20', '#130905'], top: '#8a1c1c', amb: 0.45 },
    marsh: { sky: ['#03070a', '#0c1a1e', '#21363a'], st: ['#2e2b20', '#201e16', '#3c3828', '#0e0d09'], top: '#3a5236', amb: 0.42 },
    city: { sky: ['#05040a', '#1c1022', '#5a2418'], st: ['#453b36', '#312a27', '#564943', '#151110'], top: '#6a5e56', amb: 0.36 },
    mountain: { sky: ['#050916', '#16223e', '#5a5470'], st: ['#4a4c58', '#363844', '#5e606c', '#1a1b22'], top: '#e6ecf4', amb: 0.34 },
    nightcamp: { sky: ['#02030a', '#0c1230', '#3a1c2a'], st: ['#3a3024', '#2a2219', '#4c3e30', '#120e0a'], top: '#6a5a40', amb: 0.4 },
    palace: { sky: ['#0a0608', '#170c10', '#22121a'], st: ['#4a3c34', '#362c27', '#5a4a40', '#181210'], top: '#8a7460', amb: 0.5 },
    pavilion: { sky: ['#03100a', '#06180f', '#0c2416'], st: ['#3a2c18', '#2a2010', '#4a3a20', '#120c06'], top: '#1a5a3a', amb: 0.42 },
  });
  const EARTH = { forest: 1, village: 1, camp: 1, tent: 1, marsh: 1, nightcamp: 1, pavilion: 1, mountain: 1 };

  // ---------- Tiles ----------
  const tileCache = {};
  A.tiles = function (theme) {
    if (tileCache[theme]) return tileCache[theme];
    const P = PAL[theme];
    const set = { solid: [], top: [], plat: makePlat(theme), spike: makeSpike(), door: makeDoor(), gate: makeGate(), water: makeWater() };
    for (let v = 0; v < 4; v++) set.solid.push(makeSolid(P, theme, v));
    set.crack = makeCrack(set.solid[0]);
    for (let v = 0; v < 3; v++) set.top.push(makeTop(P, theme, v));
    tileCache[theme] = set;
    return set;
  };
  function makeSolid(P, theme, v) {
    const cv = mk(16, 16), c = cv.getContext('2d'), r = G.rng(v * 977 + theme.length * 131 + 7);
    if (EARTH[theme]) {
      R(c, 0, 0, 16, 16, P.st[1]);
      for (let i = 0; i < 46; i++) R(c, (r() * 16) | 0, (r() * 16) | 0, 1, 1, r() < 0.5 ? P.st[0] : P.st[3]);
      for (let i = 0; i < 3; i++) {
        const x = (r() * 12) | 0, y = (r() * 12) | 0, w = 2 + ((r() * 3) | 0), h = 2 + ((r() * 2) | 0);
        R(c, x, y, w, h, P.st[2]);
        R(c, x, y + h - 1, w, 1, P.st[3]);
        R(c, x, y, w - 1, 1, shade(P.st[2], 1.15));
      }
    } else {
      R(c, 0, 0, 16, 16, P.st[3]);
      const bh = theme === 'chapel' ? 4 : 8;
      const bw = theme === 'chapel' ? 8 : theme === 'crypt' ? 16 : 8;
      for (let row = 0; row < 16 / bh; row++) {
        const off = (row + v) % 2 ? bw / 2 : 0;
        for (let x = -bw; x < 16; x += bw) {
          const bx = x + off, by = row * bh;
          const roll = r();
          const col = roll < 0.25 ? P.st[2] : roll < 0.7 ? P.st[0] : P.st[1];
          R(c, bx, by, bw - 1, bh - 1, col);
          R(c, bx, by, bw - 1, 1, shade(col, 1.12));
          R(c, bx, by + bh - 2, bw - 1, 1, shade(col, 0.75));
        }
      }
      for (let i = 0; i < 14; i++) R(c, (r() * 16) | 0, (r() * 16) | 0, 1, 1, r() < 0.5 ? P.st[3] : P.st[2]);
      if (theme === 'castle' && v === 3) { R(c, 3, 9, 3, 2, '#2c3a2a'); R(c, 4, 8, 1, 1, '#2c3a2a'); }
    }
    return cv;
  }
  function makeCrack(base) {
    const cv = mk(16, 16), c = cv.getContext('2d');
    c.drawImage(base, 0, 0);
    c.fillStyle = 'rgba(30,20,10,0.25)';
    c.fillRect(0, 0, 16, 16);
    L(c, 3, 0, 7, 6, '#0a0606', 1); L(c, 7, 6, 5, 11, '#0a0606', 1); L(c, 5, 11, 9, 16, '#0a0606', 1);
    L(c, 7, 6, 13, 8, '#0a0606', 1); L(c, 13, 8, 15, 13, '#0a0606', 1);
    R(c, 8, 5, 1, 1, '#a89878'); R(c, 6, 12, 1, 1, '#a89878'); R(c, 14, 9, 1, 1, '#a89878');
    return cv;
  }
  function makeWater() {
    const cv = mk(16, 16), c = cv.getContext('2d');
    c.fillStyle = 'rgba(10,28,34,0.92)';
    c.fillRect(0, 3, 16, 13);
    R(c, 0, 3, 16, 1, '#4a7a80');
    R(c, 2, 4, 5, 1, '#2a4a52');
    R(c, 10, 6, 4, 1, '#1e3a40');
    return cv;
  }
  function makeTop(P, theme, v) {
    const cv = mk(16, 21), c = cv.getContext('2d'), r = G.rng(v * 331 + theme.length * 17);
    const y0 = 5;
    if (theme === 'mountain') {
      R(c, 0, y0 - 1, 16, 4, '#e6ecf4');
      R(c, 0, y0 + 3, 16, 1, '#9aa4b8');
      for (let x = 0; x < 16; x++) if (r() < 0.35) R(c, x, y0 + 3, 1, 1 + ((r() * 3) | 0), '#c8d0e0');
      for (let x = 0; x < 16; x++) if (r() < 0.3) R(c, x, y0 - 2, 1, 1, '#ffffff');
    } else if (theme === 'forest' || theme === 'marsh') {
      R(c, 0, y0, 16, 3, P.top);
      R(c, 0, y0 + 3, 16, 1, shade(P.top, 0.6));
      for (let x = 0; x < 16; x++) {
        const h = (r() * 4) | 0;
        if (h) R(c, x, y0 - h, 1, h, r() < 0.5 ? P.top : shade(P.top, 1.25));
      }
      if (v === 1) { R(c, 6, y0 - 3, 1, 3, '#7a1622'); R(c, 5, y0 - 4, 3, 1, '#a02030'); }
    } else if (theme === 'village') {
      R(c, 0, y0, 16, 2, '#5a5048');
      R(c, 0, y0 + 2, 16, 1, '#2a201a');
      for (let x = 0; x < 16; x += 1 + ((r() * 3) | 0)) R(c, x, y0 - 1, 1, 1, '#6a625a');
      if (v === 2) { R(c, 3, y0 - 2, 6, 2, '#1a120c'); R(c, 4, y0 - 2, 1, 1, '#c05020'); }
    } else if (theme === 'camp' || theme === 'nightcamp') {
      R(c, 0, y0, 16, 3, P.top);
      R(c, 0, y0 + 3, 16, 1, shade(P.top, 0.6));
      for (let i = 0; i < 6; i++) R(c, (r() * 16) | 0, y0 + ((r() * 3) | 0), 1, 1, shade(P.top, 1.3));
    } else if (theme === 'tent' || theme === 'pavilion') {
      const pv = theme === 'pavilion';
      R(c, 0, y0, 16, 4, pv ? '#14502e' : '#7a1418');
      R(c, 0, y0, 16, 1, pv ? '#2a7a4a' : '#a82a22');
      R(c, 0, y0 + 4, 16, 1, pv ? '#06200f' : '#3a0808');
      for (let x = (v * 3) % 4; x < 16; x += 4) { R(c, x, y0 + 2, 2, 1, '#d0a040'); R(c, x + 1, y0 + 1, 1, 1, '#d0a040'); }
    } else {
      R(c, 0, y0, 16, 2, P.top);
      R(c, 0, y0 + 2, 16, 1, shade(P.top, 0.7));
      if (theme === 'castle') {
        for (let x = 0; x < 16; x++) if (r() < 0.22) R(c, x, y0 - 1, 1, 1, '#cfd4e0');
        if (v === 0) { R(c, 2, y0 - 1, 5, 1, '#cfd4e0'); }
      }
      if (theme === 'city' && v === 2) { R(c, 4, y0 - 2, 4, 2, '#5a4e46'); R(c, 9, y0 - 1, 2, 1, '#4a3e38'); }
      if (theme === 'crypt' && v === 1) { R(c, 9, y0 - 2, 3, 2, '#b8ae98'); R(c, 10, y0 - 1, 1, 1, '#2a2020'); }
    }
    return cv;
  }
  function makePlat(theme) {
    const cv = mk(16, 8), c = cv.getContext('2d');
    const stone = theme === 'chapel' || theme === 'crypt' || theme === 'palace' || theme === 'city' || theme === 'mountain';
    if (stone) {
      R(c, 0, 0, 16, 5, '#4c423c');
      R(c, 0, 0, 16, 1, '#6a5e54');
      R(c, 0, 4, 16, 1, '#221c1a');
      R(c, 7, 0, 1, 5, '#2a2220');
      R(c, 3, 5, 3, 2, '#2e2624');
      R(c, 11, 5, 3, 2, '#2e2624');
    } else {
      R(c, 0, 0, 16, 5, '#5c3e26');
      R(c, 0, 0, 16, 1, '#86603e');
      R(c, 0, 4, 16, 1, '#2a1a0e');
      R(c, 2, 2, 5, 1, '#4a301c');
      R(c, 9, 3, 4, 1, '#4a301c');
      R(c, 1, 1, 1, 1, '#9a9aa0');
      R(c, 14, 1, 1, 1, '#9a9aa0');
      R(c, 7, 5, 2, 3, '#3a2616');
    }
    return cv;
  }
  function makeSpike() {
    const cv = mk(16, 16), c = cv.getContext('2d');
    const hs = [11, 8, 12, 9];
    for (let i = 0; i < 4; i++) {
      const x = i * 4, h = hs[i];
      R(c, x + 1, 16 - h + 2, 3, h - 2, '#5e4028');
      R(c, x + 1, 16 - h + 2, 1, h - 2, '#7a5636');
      R(c, x + 2, 16 - h, 1, 2, '#c8b898');
      R(c, x + 2, 16 - h + 3, 1, 2, '#6a0a0a');
    }
    R(c, 0, 14, 16, 2, '#2a1a10');
    return cv;
  }
  function makeDoor() {
    const cv = mk(16, 16), c = cv.getContext('2d');
    R(c, 0, 0, 16, 16, '#4a2e1a');
    for (let x = 0; x < 16; x += 4) { R(c, x, 0, 1, 16, '#2a180c'); R(c, x + 1, 0, 1, 16, '#5e3c24'); }
    R(c, 0, 3, 16, 2, '#2c2c32');
    R(c, 0, 11, 16, 2, '#2c2c32');
    R(c, 2, 3, 1, 1, '#6a6a74');
    R(c, 12, 11, 1, 1, '#6a6a74');
    return cv;
  }
  function makeGate() {
    const cv = mk(16, 16), c = cv.getContext('2d');
    for (let x = 1; x < 16; x += 5) { R(c, x, 0, 2, 16, '#1e1e24'); R(c, x, 0, 1, 16, '#4a4a56'); }
    R(c, 0, 6, 16, 2, '#1e1e24');
    return cv;
  }

  // ---------- Fondos con parallax ----------
  const bgCache = {};
  function ridge(c, W, H, base, amp, seed, col, ks, cap, capH) {
    const r = G.rng(seed);
    const hs = ks.map((k) => ({ k, a: (0.5 + r() * 0.5) / Math.pow(k, 0.75), p: r() * 6.283 }));
    const ys = [];
    for (let x = 0; x < W; x++) {
      let v = 0;
      for (const h of hs) v += h.a * Math.sin((6.283 * h.k * x) / W + h.p);
      const y = Math.round(base - amp * v);
      ys.push(y);
      R(c, x, y, 1, H - y, col);
      if (cap && v > 0.45) R(c, x, y, 1, capH ? Math.round(capH * (v - 0.3)) : 2, cap);
    }
    return ys;
  }
  function gradient(c, w, h, cols) {
    const g = c.createLinearGradient(0, 0, 0, h);
    cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }
  function stars(c, w, h, n, seed) {
    const r = G.rng(seed);
    for (let i = 0; i < n; i++) {
      const b = r();
      c.fillStyle = b > 0.9 ? '#e8e4ff' : b > 0.6 ? '#8a88a8' : '#4a4860';
      c.fillRect((r() * w) | 0, (r() * h) | 0, 1, 1);
    }
  }
  function moon(c, x, y, r, col, glow) {
    const g = c.createRadialGradient(x, y, r * 0.5, x, y, r * 4);
    g.addColorStop(0, glow);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
    for (let dy = -r; dy <= r; dy++) {
      const w = Math.round(Math.sqrt(r * r - dy * dy));
      R(c, x - w, y + dy, w * 2, 1, col);
    }
    const dark = shade(col, 0.85);
    R(c, x - r * 0.4, y - r * 0.3, r * 0.35, r * 0.3, dark);
    R(c, x + r * 0.2, y + r * 0.2, r * 0.45, r * 0.35, dark);
    R(c, x - r * 0.1, y - r * 0.7, r * 0.2, r * 0.2, dark);
  }
  function pine(c, x, base, h, col) {
    R(c, x - 1, base - h * 0.2, 2, h * 0.2 + 2, col);
    const levels = 5;
    for (let i = 0; i < levels; i++) {
      const ly = base - h * 0.15 - (i * h * 0.8) / levels;
      const lw = (h * 0.42 * (levels - i)) / levels;
      for (let k = 0; k < 6; k++) R(c, x - lw * (1 - k / 6), ly - k * (h * 0.04), lw * 2 * (1 - k / 6), 2, col);
    }
  }
  function deadTree(c, x, base, h, col, seed) {
    const r = G.rng(seed);
    L(c, x, base, x + (r() - 0.5) * 6, base - h, col, 3);
    for (let i = 0; i < 6; i++) {
      const by = base - h * (0.35 + r() * 0.6);
      const dir = r() < 0.5 ? -1 : 1;
      const len = 6 + r() * h * 0.3;
      const ex = x + dir * len, ey = by - len * (0.3 + r() * 0.6);
      L(c, x, by, ex, ey, col, 1 + (r() < 0.4 ? 1 : 0));
      L(c, ex, ey, ex + dir * len * 0.4, ey - len * 0.3, col, 1);
    }
  }
  function house(c, x, base, w, h, col, glow, r, burnt) {
    R(c, x, base - h, w, h, col);
    const rh = w * 0.55;
    for (let i = 0; i < rh; i++) {
      const ww = w + 4 - (i * (w + 4)) / rh;
      if (burnt && i > rh * 0.5 && r() < 0.5) continue;
      R(c, x - 2 + (w + 4 - ww) / 2, base - h - i, ww, 1, col);
    }
    if (glow) {
      R(c, x + w * 0.25, base - h * 0.6, 3, 4, glow);
      if (w > 30) R(c, x + w * 0.65, base - h * 0.6, 3, 4, glow);
    }
    if (burnt) {
      L(c, x + w * 0.3, base - h - rh * 0.5, x + w * 0.5, base - h - rh * 1.1, col, 2);
    }
  }
  function church(c, x, base, col, crossCol) {
    // iglesia de madera rumana: nave + torre alta con aguja y cruz ortodoxa
    house(c, x, base, 46, 22, col, '#c86a28', G.rng(5), false);
    R(c, x + 30, base - 52, 12, 52, col);
    for (let i = 0; i < 34; i++) R(c, x + 36 - (12 - i * 0.35) / 2, base - 52 - i, Math.max(1, 12 - i * 0.35), 1, col);
    crossPx(c, x + 33, base - 98, crossCol, false, true);
    R(c, x + 34, base - 44, 2, 4, '#d0802a');
  }
  function tent(c, x, base, w, h, col, edge) {
    R(c, x, base - h, w, h, col);
    const rh = w * 0.45;
    for (let i = 0; i < rh; i++) {
      const t = i / rh;
      const ww = (w + 6) * (1 - t) * (1 - t * 0.1);
      R(c, x + w / 2 - ww / 2, base - h - i, ww, 1, col);
    }
    R(c, x + w / 2 - 0.5, base - h - rh - 8, 1, 8, col);
    R(c, x + w / 2 - 1.5, base - h - rh - 10, 3, 3, edge || col);
    if (edge) {
      R(c, x, base - h, w, 1, edge);
      for (let i = x + 3; i < x + w - 2; i += 6) R(c, i, base - h + 1, 2, 2, edge);
    }
  }
  function tug(c, x, base, col) {
    // estandarte de cola de caballo (tuğ)
    R(c, x, base - 70, 1, 70, col);
    R(c, x - 1, base - 73, 3, 3, col);
    for (let i = 0; i < 14; i++) R(c, x - 3 + Math.sin(i * 0.5), base - 68 + i, 7 - i * 0.3, 1, col);
  }
  function arches(c, W, H, col, dark, span, colW, top) {
    R(c, 0, 0, W, H, col);
    for (let x = 0; x < W; x += span) {
      const ox = x + colW, ow = span - colW;
      const r = ow / 2;
      for (let yy = top; yy < H; yy++) {
        let w = ow;
        if (yy < top + r) {
          const dy = top + r - yy;
          w = 2 * Math.sqrt(Math.max(0, r * r - dy * dy));
        }
        R(c, ox + (ow - w) / 2, yy, w, 1, dark);
      }
    }
  }

  A.helpers = { ridge, gradient, stars, moon, pine, deadTree, house, church, tent, tug, arches, mk, shade };
  A.EARTH = EARTH;
  A.bg = function (theme) {
    if (bgCache[theme]) return bgCache[theme];
    const P = PAL[theme];
    const W = 640, H = 270;
    const sky = mk(480, 270), s = sky.getContext('2d');
    gradient(s, 480, 270, P.sky);
    const layers = [];
    const layer = (par, fn, tileY) => {
      const cv = mk(W, H);
      fn(cv.getContext('2d'), G.rng(par * 1000 + theme.length));
      layers.push({ cv, par, tileY });
    };
    if (theme === 'marsh' || theme === 'mountain' || theme === 'nightcamp' || theme === 'city') {
      stars(s, 480, 160, theme === 'mountain' ? 200 : 90, 17);
      if (theme === 'marsh') moon(s, 320, 70, 17, '#d8dcc8', 'rgba(170,200,190,0.18)');
      if (theme === 'mountain') {
        moon(s, 90, 46, 12, '#f0ece0', 'rgba(200,210,240,0.2)');
        const g = s.createLinearGradient(0, 150, 0, 270);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(255,170,120,0.25)');
        s.fillStyle = g; s.fillRect(0, 150, 480, 120);
      }
      if (theme === 'nightcamp' || theme === 'city') {
        const g = s.createRadialGradient(240, 320, 40, 240, 320, 320);
        g.addColorStop(0, theme === 'city' ? 'rgba(255,110,40,0.35)' : 'rgba(255,120,50,0.2)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        s.fillStyle = g; s.fillRect(0, 0, 480, 270);
      }
    }
    if (theme === 'castle' || theme === 'forest') {
      stars(s, 480, 170, theme === 'castle' ? 160 : 70, 3);
      if (theme === 'castle') moon(s, 370, 58, 20, '#e8dfc6', 'rgba(220,200,170,0.22)');
      else moon(s, 110, 50, 15, '#c8d4c0', 'rgba(160,200,170,0.16)');
    }
    if (theme === 'village' || theme === 'camp') {
      stars(s, 480, 90, 30, 9);
      const g = s.createRadialGradient(240, 300, 40, 240, 300, 300);
      g.addColorStop(0, theme === 'village' ? 'rgba(255,120,40,0.35)' : 'rgba(220,80,30,0.25)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      s.fillStyle = g;
      s.fillRect(0, 0, 480, 270);
    }
    if (A.extraBG && A.extraBG[theme]) A.extraBG[theme](layer, s, W, H);
    switch (theme) {
      case 'castle':
        layer(0.06, (c) => ridge(c, W, H, 175, 55, 11, '#121426', [1, 2, 3, 5, 8, 13, 21], '#2a2e46'));
        layer(0.2, (c, r) => {
          const ys = ridge(c, W, H, 228, 22, 12, '#0c0d18', [1, 2, 3, 6]);
          // Poenari en lo alto del risco
          const cx = 380, by = ys[cx] + 4;
          R(c, cx - 30, by - 50, 60, 50, '#0c0d18');
          for (let i = 0; i < 4; i++) {
            const tx = cx - 34 + i * 22, th = 66 + (i % 2) * 14;
            R(c, tx, by - th, 12, th, '#0c0d18');
            for (let k = 0; k < 14; k++) R(c, tx + 6 - (14 - k) / 2, by - th - k, 14 - k, 1, '#0c0d18');
            if (r() < 0.8) R(c, tx + 5, by - th + 14, 2, 3, '#d08a30');
          }
          for (let x = cx - 30; x < cx + 30; x += 4) R(c, x, by - 53, 2, 3, '#0c0d18');
          R(c, cx - 4, by - 30, 2, 3, '#d08a30');
          crossPx(c, cx + 9, by - 104, '#2a2c44', false, true);
        });
        layer(0.5, (c) => {
          // muralla cercana con almenas y saeteras
          R(c, 0, 185, W, 85, '#15141c');
          for (let x = 0; x < W; x += 16) R(c, x, 177, 9, 8, '#15141c');
          for (let x = 24; x < W; x += 64) { R(c, x, 205, 2, 12, '#08070c'); R(c, x - 2, 209, 6, 2, '#08070c'); }
          for (let x = 0; x < W; x += 32) R(c, x, 186, 32, 1, '#1d1c26');
        });
        break;
      case 'forest':
        layer(0.06, (c) => ridge(c, W, H, 165, 45, 21, '#0b1414', [1, 2, 3, 5, 9, 14], '#1a2626'));
        layer(0.22, (c, r) => {
          ridge(c, W, H, 225, 12, 22, '#081010', [1, 2, 4]);
          for (let i = 0; i < 46; i++) pine(c, r() * W, 222 + r() * 14, 34 + r() * 46, '#081010');
          for (let i = 0; i < 7; i++) { const x = r() * W; R(c, x, 196 + r() * 10, 1, 40, '#0a1212'); }
        });
        layer(0.5, (c, r) => {
          for (let i = 0; i < 6; i++) deadTree(c, 30 + i * 105 + r() * 40, 270, 120 + r() * 90, '#040706', i * 7 + 3);
          const g = c.createLinearGradient(0, 170, 0, 270);
          g.addColorStop(0, 'rgba(90,120,110,0)');
          g.addColorStop(1, 'rgba(90,120,110,0.12)');
          c.fillStyle = g;
          c.fillRect(0, 170, W, 100);
        });
        break;
      case 'village':
        layer(0.05, (c, r) => {
          for (let i = 0; i < 9; i++) {
            const x = r() * W, y = 40 + r() * 80;
            const g = c.createRadialGradient(x, y, 4, x, y, 40 + r() * 40);
            g.addColorStop(0, 'rgba(20,8,8,0.5)');
            g.addColorStop(1, 'rgba(20,8,8,0)');
            c.fillStyle = g;
            c.fillRect(x - 90, y - 90, 180, 180);
          }
          ridge(c, W, H, 200, 25, 31, '#1e0b09', [1, 2, 3, 5]);
        });
        layer(0.22, (c, r) => {
          R(c, 0, 230, W, 40, '#120605');
          let x = 0;
          while (x < W - 40) {
            const w = 28 + r() * 26;
            if (x > 260 && x < 330) { church(c, x, 232, '#120605', '#e8b850'); x += 70; continue; }
            house(c, x, 232, w, 16 + r() * 10, '#120605', r() < 0.6 ? '#d0601e' : null, r, r() < 0.6);
            x += w + 8 + r() * 20;
          }
        });
        layer(0.5, (c, r) => {
          for (let x = 10; x < W; x += 14 + r() * 30) {
            const h = 10 + r() * 26;
            R(c, x, 270 - h, 3, h, '#0a0403');
            if (r() < 0.3) L(c, x, 270 - h, x + 18, 270 - h - 8 + r() * 16, '#0a0403', 2);
          }
        });
        break;
      case 'camp':
        layer(0.05, (c) => ridge(c, W, H, 195, 30, 41, '#200b0a', [1, 2, 3, 5, 8]));
        layer(0.22, (c, r) => {
          R(c, 0, 228, W, 42, '#160809');
          let x = 6;
          while (x < W - 30) {
            const big = r() < 0.2;
            const w = big ? 60 : 26 + r() * 18;
            tent(c, x, 232, w, big ? 22 : 12 + r() * 6, '#160809', big ? '#3a1410' : null);
            if (r() < 0.35) tug(c, x + w + 4, 232, '#160809');
            x += w + 6 + r() * 16;
          }
          for (let i = 0; i < 5; i++) {
            const fx = r() * W;
            const g = c.createRadialGradient(fx, 232, 2, fx, 232, 26);
            g.addColorStop(0, 'rgba(255,140,50,0.45)');
            g.addColorStop(1, 'rgba(255,80,20,0)');
            c.fillStyle = g;
            c.fillRect(fx - 30, 200, 60, 40);
          }
        });
        layer(0.5, (c, r) => {
          for (let x = 0; x < W; x += 7) {
            const h = 36 + Math.sin(x * 0.3) * 4 + r() * 6;
            R(c, x, 270 - h, 5, h, '#0c0404');
            R(c, x + 1, 270 - h - 3, 3, 3, '#0c0404');
            R(c, x + 2, 270 - h - 5, 1, 2, '#0c0404');
          }
          for (let x = 60; x < W; x += 150) {
            for (let k = 0; k < 4; k++) L(c, x + k * 5, 270, x + k * 5 + 8, 190, '#0c0404', 1);
          }
        });
        break;
      case 'crypt':
        layer(0.15, (c) => {
          arches(c, W, H, '#130e0f', '#080506', 80, 16, 40);
          for (let x = 0; x < W; x += 80) { R(c, x, 0, 16, H, '#181213'); R(c, x + 2, 0, 1, H, '#211a1a'); }
        }, true);
        layer(0.35, (c, r) => {
          for (let x = 8; x < W; x += 40) {
            for (let y = 20; y < H; y += 46) {
              R(c, x, y, 18, 12, '#0a0707');
              for (let k = 0; k < 3; k++) {
                if (r() < 0.75) {
                  R(c, x + 2 + k * 5, y + 6, 4, 4, '#4e463e');
                  R(c, x + 3 + k * 5, y + 7, 1, 1, '#0a0707');
                  R(c, x + 5 + k * 5, y + 7, 1, 1, '#0a0707');
                }
              }
              if (r() < 0.25) { R(c, x + 20, y + 4, 1, 8, '#c8bea0'); R(c, x + 20, y + 2, 1, 2, '#ffb050'); }
            }
          }
        }, true);
        break;
      case 'chapel':
        layer(0.1, (c, r) => {
          R(c, 0, 0, W, H, '#150c10');
          for (let x = 30; x < W; x += 110) {
            const wy = 50, ww = 26, wh = 110;
            for (let yy = 0; yy < wh; yy++) {
              const dy = Math.max(0, ww / 2 - yy);
              const w = yy < ww / 2 ? 2 * Math.sqrt(Math.max(0, (ww / 2) ** 2 - dy * dy)) : ww;
              R(c, x + (ww - w) / 2, wy + yy, w, 1, '#0a0608');
            }
            const cols = ['#1d2a62', '#601824', '#6a5422', '#1d2a62', '#2a4a3a'];
            for (let yy = 8; yy < wh - 4; yy += 6)
              for (let xx = 3; xx < ww - 3; xx += 5) R(c, x + xx, wy + yy, 4, 5, cols[(xx + yy + x) % 5]);
            R(c, x + ww / 2 - 1, wy + 4, 2, wh - 6, '#0a0608');
            R(c, x + 2, wy + 50, ww - 4, 2, '#0a0608');
          }
        });
        layer(0.3, (c, r) => {
          // iconos bizantinos en las paredes
          for (let x = 80; x < W; x += 160) {
            const y = 120;
            R(c, x - 1, y - 1, 32, 42, '#3a2a12');
            R(c, x, y, 30, 40, '#9a7a32');
            R(c, x + 2, y + 2, 26, 36, '#b8923c');
            const g = c.createRadialGradient(x + 15, y + 12, 1, x + 15, y + 12, 8);
            g.addColorStop(0, '#f0d070');
            g.addColorStop(1, '#c8a040');
            c.fillStyle = g;
            c.beginPath();
            c.arc(x + 15, y + 12, 7, 0, 6.283);
            c.fill();
            R(c, x + 12, y + 9, 6, 7, '#c89a78');
            R(c, x + 12, y + 8, 6, 2, '#3a2216');
            R(c, x + 8, y + 17, 14, 19, '#5a1420');
            R(c, x + 10, y + 17, 10, 19, '#1c2a5a');
            R(c, x + 14, y + 19, 2, 6, '#e8c050');
            R(c, x + 12, y + 21, 6, 1, '#e8c050');
            // lámpara colgante (candela)
            R(c, x + 15, 0, 1, y - 30, '#2a2018');
            R(c, x + 12, y - 30, 7, 5, '#7a1018');
            R(c, x + 13, y - 31, 5, 1, '#b08a3a');
          }
        });
        layer(0.55, (c) => {
          for (let x = 0; x < W; x += 213) {
            R(c, x, 0, 18, H, '#0d0709');
            R(c, x + 3, 0, 2, H, '#1a1014');
            R(c, x - 3, 30, 24, 6, '#0d0709');
          }
        });
        break;
      case 'tent':
        layer(0.1, (c) => {
          for (let x = 0; x < W; x += 16) {
            R(c, x, 0, 8, H, '#4c0d11');
            R(c, x + 8, 0, 8, H, '#3a080c');
            R(c, x + 7, 0, 1, H, '#5e1418');
          }
          R(c, 0, 24, W, 6, '#7a5a1e');
          for (let x = 0; x < W; x += 12) {
            for (let k = 0; k < 6; k++) R(c, x + k, 30 + Math.round(Math.sin((k / 6) * Math.PI) * 6), 2, 2, '#b08a30');
          }
          for (let x = 4; x < W; x += 24) { R(c, x, 60, 3, 3, '#a8822c'); R(c, x + 1, 63, 1, 2, '#a8822c'); }
        });
        layer(0.3, (c) => {
          for (let x = 40; x < W; x += 120) {
            R(c, x, 0, 1, 80, '#2a1a0a');
            R(c, x - 5, 80, 11, 8, '#8a6a2a');
            R(c, x - 3, 88, 7, 4, '#6a4a1a');
            R(c, x - 4, 81, 9, 2, '#e8b050');
          }
          R(c, 0, 220, W, 50, '#2a0a0a');
          for (let x = 30; x < W; x += 200) {
            R(c, x, 200, 80, 22, '#3a0e0e');
            R(c, x, 198, 80, 3, '#8a6a2a');
            R(c, x + 6, 192, 14, 8, '#5a1414');
            R(c, x + 60, 192, 14, 8, '#5a1414');
          }
        });
        break;
      case 'marsh':
        layer(0.05, (c) => {
          ridge(c, W, H, 200, 14, 51, '#0b1514', [1, 2, 3, 5]);
          for (let y = 206; y < 270; y += 5) for (let x = (y * 7) % 23; x < W; x += 31) R(c, x, y, 8 + (x % 5), 1, 'rgba(120,160,160,0.12)');
        });
        layer(0.22, (c, r) => {
          for (let i = 0; i < 9; i++) {
            const x = r() * W, h = 50 + r() * 40, col = '#071010';
            L(c, x, 270, x + 2, 270 - h, col, 4);
            for (let k = 0; k < 14; k++) {
              const bx = x + 2 + (r() - 0.5) * 30, by = 270 - h + r() * 14;
              L(c, x + 2, 270 - h + 4, bx, by, col, 1);
              L(c, bx, by, bx + (r() - 0.5) * 4, by + 20 + r() * 26, col, 1);
            }
          }
          R(c, 0, 248, W, 22, '#071010');
        });
        layer(0.55, (c, r) => {
          for (let x = 0; x < W; x += 2 + r() * 4) {
            const h = 20 + r() * 40;
            L(c, x, 270, x + (r() - 0.5) * 6, 270 - h, '#030706', 1);
            if (r() < 0.2) R(c, x - 1, 270 - h - 4, 2, 6, '#05100c');
          }
          const g = c.createLinearGradient(0, 160, 0, 270);
          g.addColorStop(0, 'rgba(120,150,150,0)'); g.addColorStop(1, 'rgba(120,150,150,0.16)');
          c.fillStyle = g; c.fillRect(0, 160, W, 110);
        });
        break;
      case 'city':
        layer(0.05, (c, r) => {
          for (let i = 0; i < 7; i++) {
            const x = r() * W, y = 40 + r() * 70;
            const g = c.createRadialGradient(x, y, 4, x, y, 50);
            g.addColorStop(0, 'rgba(18,8,10,0.55)'); g.addColorStop(1, 'rgba(18,8,10,0)');
            c.fillStyle = g; c.fillRect(x - 60, y - 60, 120, 120);
          }
          ridge(c, W, H, 215, 12, 61, '#1a0c10', [1, 2, 3]);
        });
        layer(0.2, (c, r) => {
          const col = '#100709';
          R(c, 0, 222, W, 48, col);
          for (let x = 0; x < W; x += 10) R(c, x, 216, 6, 6, col);
          // Torre Chindia
          const tx = 200;
          R(c, tx, 92, 26, 140, col);
          for (let k = 0; k < 18; k++) R(c, tx + 13 - (28 - k * 1.5) / 2, 92 - k, 28 - k * 1.5, 1, col);
          for (let x = tx - 2; x < tx + 28; x += 4) R(c, x, 88, 2, 4, col);
          R(c, tx - 2, 92, 30, 3, col);
          R(c, tx + 11, 120, 3, 5, '#d07028'); R(c, tx + 11, 150, 3, 5, '#d07028');
          crossPx(c, tx + 10, 62, '#3a2418', false, true);
          // Mitropolia: iglesia con torres
          const cx = 420;
          R(c, cx, 170, 80, 60, col);
          for (const [ox, h] of [[6, 40], [34, 56], [62, 40]]) {
            R(c, cx + ox, 170 - h, 12, h, col);
            for (let k = 0; k < 10; k++) R(c, cx + ox + 6 - (14 - k * 1.3) / 2, 170 - h - k, 14 - k * 1.3, 1, col);
            crossPx(c, cx + ox + 3, 170 - h - 22, '#c8a040', false, true);
          }
          for (let x = 20; x < W; x += 90) if (x < 190 || x > 240) {
            house(c, x, 222, 34, 14 + r() * 10, col, r() < 0.5 ? '#d06020' : null, r, true);
          }
        });
        layer(0.5, (c, r) => {
          for (let x = 0; x < W; x += 80 + r() * 60) {
            const h = 40 + r() * 50;
            R(c, x, 270 - h, 14, h, '#080405');
            R(c, x + 14, 270 - h + 20, 30, 6, '#080405');
            for (let k = 0; k < 6; k++) R(c, x + 14 + k * 5, 270 - h + 26, 4, 3 + r() * 6, '#080405');
          }
        });
        break;
      case 'mountain':
        layer(0.05, (c) => ridge(c, W, H, 150, 80, 71, '#1c2036', [1, 2, 3, 5, 8, 13], '#b8c2d8', 22));
        layer(0.18, (c, r) => {
          ridge(c, W, H, 205, 40, 72, '#10131f', [1, 2, 3, 6, 10], '#7a849c', 10);
          for (let i = 0; i < 40; i++) {
            const x = r() * W, b = 240 + r() * 20, h = 26 + r() * 30;
            pine(c, x, b, h, '#0c101c');
            R(c, x - h * 0.2, b - h * 0.5, h * 0.4, 1, '#8a94a8');
          }
        });
        layer(0.5, (c, r) => {
          for (let x = 0; x < W; x += 60 + r() * 80) {
            const w = 30 + r() * 40, h = 20 + r() * 40;
            for (let k = 0; k < h; k++) R(c, x + k * 0.3, 270 - k, w - k * 0.6, 1, '#070a12');
            R(c, x + h * 0.3, 270 - h, w - h * 0.6, 2, '#9aa4b8');
          }
        });
        break;
      case 'nightcamp':
        layer(0.05, (c) => ridge(c, W, H, 195, 28, 81, '#0c1024', [1, 2, 3, 5]));
        layer(0.2, (c, r) => {
          const col = '#0a0a16';
          R(c, 0, 228, W, 42, col);
          // pabellón del sultán al fondo
          const px = 300;
          tent(c, px, 232, 110, 34, col, '#a8822c');
          R(c, px + 54, 160, 2, 30, col);
          R(c, px + 50, 156, 10, 6, '#c8a040');
          let x = 6;
          while (x < W - 30) {
            if (x > px - 40 && x < px + 120) { x = px + 125; continue; }
            const w = 26 + r() * 22;
            tent(c, x, 232, w, 12 + r() * 8, col, null);
            if (r() < 0.6) R(c, x + w / 2 - 2, 226, 4, 5, '#e0802a');
            if (r() < 0.3) tug(c, x + w + 4, 232, col);
            x += w + 8 + r() * 14;
          }
          for (let i = 0; i < 9; i++) {
            const fx = r() * W;
            const g = c.createRadialGradient(fx, 234, 2, fx, 234, 30);
            g.addColorStop(0, 'rgba(255,140,50,0.5)'); g.addColorStop(1, 'rgba(255,80,20,0)');
            c.fillStyle = g; c.fillRect(fx - 32, 200, 64, 50);
          }
        });
        layer(0.5, (c, r) => {
          for (let x = 0; x < W; x += 7) {
            const h = 30 + Math.sin(x * 0.27) * 5 + r() * 6;
            R(c, x, 270 - h, 5, h, '#05050a');
            R(c, x + 1, 270 - h - 3, 3, 3, '#05050a');
          }
        });
        break;
      case 'palace':
        layer(0.1, (c) => {
          arches(c, W, H, '#1a1014', '#0c0709', 106, 22, 50);
          for (let x = 0; x < W; x += 106) { R(c, x, 0, 22, H, '#22161a'); R(c, x + 3, 0, 2, H, '#2e1e22'); R(c, x - 2, 44, 26, 6, '#2e1e22'); }
        });
        layer(0.3, (c) => {
          // estandartes de Valaquia: el águila con la cruz en el pico
          for (let x = 70; x < W; x += 160) {
            R(c, x, 20, 1, 30, '#5a4a2a');
            R(c, x - 14, 50, 30, 70, '#6a1420');
            R(c, x - 14, 50, 30, 2, '#c8a040');
            for (let k = 0; k < 6; k++) R(c, x - 14 + k * 5, 120, 4, 4 + (k % 2) * 3, '#6a1420');
            R(c, x - 6, 76, 14, 10, '#c8a040');
            R(c, x - 10, 72, 6, 4, '#c8a040'); R(c, x + 6, 72, 6, 4, '#c8a040');
            R(c, x - 1, 66, 4, 7, '#c8a040');
            crossPx(c, x + 3, 58, '#f0d070', false, false);
            R(c, x - 2, 86, 6, 10, '#c8a040');
          }
          R(c, 0, 238, W, 32, '#2a0c10');
          for (let x = 0; x < W; x += 8) R(c, x, 238, 4, 2, '#8a6a2a');
        });
        break;
      case 'pavilion':
        layer(0.1, (c) => {
          for (let x = 0; x < W; x += 16) {
            R(c, x, 0, 8, H, '#0e3a24');
            R(c, x + 8, 0, 8, H, '#082a18');
            R(c, x + 7, 0, 1, H, '#145a34');
          }
          R(c, 0, 22, W, 8, '#8a6a1e');
          for (let x = 0; x < W; x += 12) for (let k = 0; k < 6; k++) R(c, x + k, 30 + Math.round(Math.sin((k / 6) * Math.PI) * 7), 2, 2, '#d0a840');
          for (let x = 8; x < W; x += 32) {
            R(c, x, 70, 6, 6, '#c8a040'); R(c, x + 1, 71, 4, 4, '#8a1420');
            R(c, x + 2, 140, 2, 2, '#c8a040');
          }
        });
        layer(0.3, (c) => {
          for (let x = 30; x < W; x += 100) {
            R(c, x, 0, 1, 70, '#3a2a0a');
            R(c, x - 6, 70, 13, 9, '#b08a30'); R(c, x - 4, 79, 9, 5, '#7a5a1a'); R(c, x - 5, 71, 11, 2, '#ffd070');
          }
          // trono
          const tx = 300;
          R(c, tx, 150, 60, 80, '#4a3410'); R(c, tx + 4, 154, 52, 72, '#7a1420');
          R(c, tx - 6, 140, 72, 12, '#c8a040'); R(c, tx + 26, 124, 8, 16, '#c8a040');
          R(c, 0, 230, W, 40, '#0a2414');
        });
        break;
    }
    const res = { sky, layers };
    bgCache[theme] = res;
    return res;
  };

  // ---------- Fuego ----------
  A.flame = function (c, x, y, t, s) {
    s = s || 1;
    const f = Math.sin(t * 19 + x * 1.7) * 0.5 + Math.sin(t * 13.3 + y * 0.9) * 0.5;
    const h = (6 + f * 1.6) * s;
    R(c, x - 2 * s, y - h * 0.55, 4 * s, h * 0.55, '#b02a14');
    R(c, x - 1.5 * s, y - h * 0.85 + f, 3 * s, h * 0.65, '#ff7a22');
    R(c, x - 0.5 * s, y - h * 0.6 + f * 0.5, 1 * s + 0.5, h * 0.4, '#ffd27a');
    R(c, x - 0.5 * s + Math.round(f), y - h + f, 1, 2 * s, '#ff9a3a');
  };
  A.torch = function (c, x, y, t, theme) {
    if (theme === 'village') {
      R(c, x - 7, y - 3, 14, 3, '#1a0e08');
      L(c, x - 6, y - 2, x + 5, y - 6, '#2a1608', 2);
      A.flame(c, x - 2, y - 4, t, 2);
      A.flame(c, x + 3, y - 3, t + 1.3, 1.5);
      return;
    }
    if (theme === 'camp' || theme === 'nightcamp' || theme === 'mountain') {
      R(c, x - 1, y - 14, 2, 14, '#2a1a0e');
      R(c, x - 4, y - 16, 8, 3, '#3a3036');
      R(c, x - 3, y - 13, 6, 1, '#2a2026');
      A.flame(c, x, y - 16, t, 1.5);
      return;
    }
    const indoor = theme === 'chapel' || theme === 'crypt' || theme === 'tent' || theme === 'palace' || theme === 'pavilion';
    if (indoor) {
      if (theme === 'pavilion') {
        R(c, x - 1, y - 16, 2, 16, '#8a6a2a');
        R(c, x - 3, y - 2, 6, 2, '#8a6a2a');
        R(c, x - 3, y - 20, 6, 4, '#c8a040');
        A.flame(c, x, y - 20, t, 1);
        return;
      }
      if (theme === 'chapel' || theme === 'palace') {
        // candelabro alto de iglesia
        R(c, x - 1, y - 14, 2, 14, '#8a6a2a');
        R(c, x - 4, y - 2, 8, 2, '#8a6a2a');
        R(c, x - 3, y - 15, 6, 1, '#b08a3a');
        for (const dx of [-2, 0, 2]) { R(c, x + dx, y - 19, 1, 4, '#e8e0c8'); A.flame(c, x + dx + 0.5, y - 19, t + dx, 0.6); }
        return;
      }
      R(c, x - 2, y - 9, 4, 2, '#2a2420');
      R(c, x - 1, y - 14, 2, 6, '#5a3a22');
      A.flame(c, x, y - 14, t, 1);
      return;
    }
    R(c, x - 1, y - 20, 2, 20, '#3a2616');
    R(c, x - 3, y - 22, 6, 3, '#2a2420');
    A.flame(c, x, y - 22, t, 1.3);
  };

  // ---------- Troiță: cruz-santuario rumana (punto de guardado) ----------
  A.altar = function (c, x, y, lit, t) {
    R(c, x - 9, y - 3, 18, 3, '#3a3430');
    R(c, x - 8, y - 4, 16, 1, '#4e4640');
    const wood = '#5c3c22', woodL = '#7c5432';
    R(c, x - 1, y - 38, 3, 35, wood);
    R(c, x - 1, y - 38, 1, 35, woodL);
    R(c, x - 4, y - 34, 9, 2, wood);
    R(c, x - 9, y - 28, 19, 3, wood);
    R(c, x - 9, y - 28, 19, 1, woodL);
    L(c, x - 6, y - 15, x + 6, y - 10, wood, 2);
    // tejadillo
    for (let i = 0; i < 6; i++) R(c, x - 1 - i * 1.8, y - 46 + i, 3 + i * 3.6, 1, i === 5 ? '#6a4a2a' : '#3a2416');
    // icono en el cruce
    R(c, x - 3, y - 29, 7, 7, '#a8822c');
    R(c, x - 2, y - 28, 5, 5, '#2a1a24');
    R(c, x - 1, y - 28, 3, 2, lit ? '#f0d070' : '#8a7030');
    R(c, x, y - 27, 1, 1, '#d8b898');
    // rushnyk: paño bordado colgado
    for (const sx of [-9, 8]) {
      R(c, x + sx, y - 25, 2, 9, '#e6dece');
      R(c, x + sx, y - 22, 2, 1, '#a01c20');
      R(c, x + sx, y - 19, 2, 1, '#a01c20');
    }
    for (const dx of [-6, 5]) {
      R(c, x + dx, y - 9, 2, 5, '#e8e0c8');
      if (lit) A.flame(c, x + dx + 1, y - 9, t + dx, 0.6);
    }
  };

  // ---------- Objetos ----------
  A.item = function (c, kind, x, y, t) {
    const b = Math.round(Math.sin(t * 3) * 1.5);
    y += b;
    switch (kind) {
      case 'relic': // Alas del Arcángel
        for (const m of [-1, 1]) {
          for (let i = 0; i < 6; i++) R(c, x + m * (1 + i) - (m < 0 ? 1 : 0), y - 4 + i * 0.6 - (5 - i) * 0.4, 1, 6 - i * 0.7, i % 2 ? '#e8e0c8' : '#fff6dc');
        }
        R(c, x - 1, y - 3, 2, 4, '#e6c25a');
        break;
      case 'flask':
        R(c, x - 3, y - 5, 6, 7, '#c8d0d8');
        R(c, x - 2, y - 3, 4, 5, '#9a1420');
        R(c, x - 1, y - 7, 2, 2, '#c8d0d8');
        R(c, x - 1, y - 8, 2, 1, '#6a4a2a');
        R(c, x - 2, y - 4, 1, 2, '#ffffff');
        break;
      case 'vida':
        R(c, x - 4, y - 4, 3, 3, '#a8141e');
        R(c, x + 1, y - 4, 3, 3, '#a8141e');
        R(c, x - 4, y - 2, 8, 2, '#a8141e');
        R(c, x - 3, y, 6, 1, '#a8141e');
        R(c, x - 2, y + 1, 4, 1, '#a8141e');
        R(c, x - 1, y + 2, 2, 1, '#a8141e');
        crossPx(c, x - 2, y - 6, '#f0d070', false, false);
        break;
      case 'key':
        R(c, x - 4, y - 2, 4, 4, '#e6c25a');
        R(c, x - 3, y - 1, 2, 2, '#3a2a10');
        R(c, x, y - 1, 6, 2, '#e6c25a');
        R(c, x + 4, y + 1, 1, 2, '#e6c25a');
        R(c, x + 2, y + 1, 1, 2, '#e6c25a');
        break;
      case 'lunge':
        L(c, x - 6, y + 6, x + 4, y - 4, '#8a6a3a', 1);
        L(c, x + 3, y - 3, x + 6, y - 6, '#e8ecf4', 2);
        R(c, x + 6, y - 7, 1, 1, '#ffffff');
        R(c, x + 1, y - 3, 3, 2, '#b01828');
        R(c, x - 2, y + 1, 2, 2, '#e6c25a');
        break;
      case 'medal':
        for (let dy = -5; dy <= 5; dy++) { const w = Math.round(Math.sqrt(25 - dy * dy)); R(c, x - w, y + dy, w * 2 + 1, 1, '#e6c25a'); }
        for (let dy = -4; dy <= 4; dy++) { const w = Math.round(Math.sqrt(16 - dy * dy)); R(c, x - w, y + dy, w * 2 + 1, 1, '#3a2a10'); }
        R(c, x - 3, y + 1, 5, 1, '#3a9a4a'); R(c, x + 1, y - 2, 2, 3, '#3a9a4a'); R(c, x - 3, y - 1, 1, 2, '#3a9a4a'); R(c, x + 2, y - 3, 2, 1, '#3a9a4a');
        R(c, x - 1, y - 3, 1, 3, '#c02030'); R(c, x - 2, y - 2, 3, 1, '#c02030');
        break;
      case 'ilie':
        L(c, x + 3, y - 7, x - 2, y, '#fff6c0', 2);
        L(c, x - 2, y, x + 2, y, '#fff6c0', 2);
        L(c, x + 2, y, x - 3, y + 7, '#fff6c0', 2);
        R(c, x + 2, y - 7, 1, 1, '#8ab8ff'); R(c, x - 3, y + 6, 1, 1, '#8ab8ff');
        break;
      case 'bag':
        R(c, x - 4, y - 3, 8, 6, '#6a4224');
        R(c, x - 2, y - 5, 4, 2, '#6a4224');
        R(c, x - 3, y - 4, 6, 1, '#3a2010');
        R(c, x - 1, y - 1, 2, 2, '#e6c25a');
        break;
    }
  };
  A.coin = function (c, x, y, t) {
    const w = Math.abs(Math.cos(t * 8)) > 0.4 ? 3 : 1;
    R(c, x - w / 2, y - 1.5, w, 3, '#f0c850');
    R(c, x - w / 2, y - 1.5, 1, 1, '#fff0a0');
  };
  A.bloodPool = function (c, x, y, t) {
    R(c, x - 8, y - 1, 16, 1, '#5a0408');
    R(c, x - 6, y - 2, 12, 1, '#7a0a10');
    const p = 0.5 + Math.sin(t * 4) * 0.5;
    R(c, x - 1, y - 12 - p * 2, 2, 8, '#c02030');
    R(c, x - 3, y - 10 - p * 2, 6, 2, '#c02030');
  };

  // ---------- Especificaciones de personajes ----------
  const base = {
    legH: 10, legW: 3, torsoH: 12, torsoW: 10, headH: 8, headW: 7,
    skin: '#c99c78', skinD: '#9a7258', hair: '#2a1a10', pants: '#3a2a24', pantsD: '#2a1e1a', boots: '#4a2e1a', bootsD: '#2e1c10',
    belt: '#1a1210', steel: '#8a8e9a', gold: '#e6c25a',
  };
  const S = (A.SPECS = {
    vlad: Object.assign({}, base, {
      torsoH: 13, skin: '#e4c6a8', skinD: '#b8927a', hair: '#0e0909', pants: '#2c201e', pantsD: '#1c1414', boots: '#3c2616', bootsD: '#24160e',
      torso: '#7e1222', torsoD: '#4a0a14', sleeve: '#2e2428', sleeveD: '#1e181c', belt: '#1a1210', buckle: '#d8b050',
      cape: '#5e0c18', capeIn: '#22050a', trim: '#c9a24a', hat: 'vlad', face: 'mustache', weapon: 'sword', cross: true, pauldron: true,
    }),
    jen: Object.assign({}, base, {
      torso: '#28366e', torsoD: '#18214a', under: '#8c2424', sleeve: '#28366e', sleeveD: '#1a2450', belt: '#c29632', kaftan: 7,
      hat: 'bork', hatCol: '#ece6d6', hatD: '#b6b0a2', face: 'beard', pants: '#7a2020', pantsD: '#5a1818', boots: '#7a4a1e', bootsD: '#5a3416', weapon: 'yatagan',
    }),
    arq: Object.assign({}, base, {
      torso: '#4c5432', torsoD: '#343a22', under: '#a0702a', sleeve: '#4c5432', sleeveD: '#343a22', belt: '#7a2a1a', kaftan: 6,
      hat: 'turban', hatCol: '#e4ddc8', hatD: '#aea692', hatTop: '#a8241c', face: 'beard', weapon: 'bow', pants: '#5a4a30',
    }),
    lan: Object.assign({}, base, {
      torso: '#5c606a', torsoD: '#3c3e46', under: '#7a1e1e', sleeve: '#4a4c54', sleeveD: '#33353c', belt: '#3a2210', kaftan: 5,
      hat: 'helmet', mail: '#5c606a', face: 'beard', weapon: 'spear', shield: true, mailPattern: true,
    }),
    agha: Object.assign({}, base, {
      legH: 12, legW: 4, torsoH: 15, torsoW: 14, headH: 9, headW: 8,
      torso: '#701422', torsoD: '#460a14', under: '#e0c070', sleeve: '#701422', sleeveD: '#460a14', trim: '#d8b050', belt: '#d8b050', kaftan: 9,
      hat: 'bork', hatCol: '#f2ecdc', hatD: '#bcb4a2', plume: true, face: 'beard', hair: '#120a08', weapon: 'mace', pants: '#2a1e3a', boots: '#5a2a12',
    }),
    bey: Object.assign({}, base, {
      torsoH: 13, torsoW: 12,
      torso: '#2e2440', torsoD: '#1c1628', under: '#a8841e', sleeve: '#2e2440', sleeveD: '#1c1628', trim: '#e0b84a', belt: '#a01818', kaftan: 8,
      armor: true, hat: 'turbanBig', hatCol: '#efe8d6', hatD: '#b4ac98', hatTop: '#a01818', face: 'beard', hair: '#160c08', weapon: 'kilij',
      pants: '#5a1414', boots: '#6a4a1a',
    }),
    priest: Object.assign({}, base, {
      torso: '#141216', torsoD: '#0a090c', sleeve: '#141216', sleeveD: '#0a090c', belt: '#141216', kaftan: 10,
      hat: 'kamilavka', face: 'longbeard', hair: '#9a968e', skin: '#d8b49a', weapon: 'cross', boots: '#141216', bootsD: '#0a090c', pants: '#141216',
    }),
    akinci: Object.assign({}, base, {
      torso: '#8a2a1a', torsoD: '#5a1a10', under: '#c8a040', sleeve: '#8a2a1a', sleeveD: '#5a1a10', belt: '#3a2418', kaftan: 5,
      hat: 'kalpak', hatCol: '#4a3020', face: 'mustache', weapon: 'kilij', pants: '#3a3a5a', boots: '#2a1a10',
    }),
    tufek: Object.assign({}, base, {
      torso: '#3a4a7a', torsoD: '#24305a', under: '#8c2424', sleeve: '#3a4a7a', sleeveD: '#24305a', belt: '#c29632', kaftan: 7,
      hat: 'bork', hatCol: '#ece6d6', hatD: '#b6b0a2', face: 'beard', weapon: 'gun', pants: '#7a2020', boots: '#7a4a1e',
    }),
    deli: Object.assign({}, base, {
      legH: 11, torsoH: 13, torsoW: 12,
      torso: '#6a3a1a', torsoD: '#40220e', under: '#c8a040', sleeve: '#6a3a1a', sleeveD: '#40220e', belt: '#a01818', kaftan: 6,
      hat: 'wings', hatCol: '#2a1a10', face: 'beard', hair: '#1a0e08', weapon: 'kilij', cape: '#c8962a', capeIn: '#7a5414', capeSpots: true,
      pants: '#2a2a2a', boots: '#4a2410',
    }),
    radu: Object.assign({}, base, {
      skin: '#ead0b4', skinD: '#c0a088', hair: '#4a2c18',
      torso: '#1e4a3a', torsoD: '#123024', under: '#d8b050', sleeve: '#1e4a3a', sleeveD: '#123024', trim: '#d8b050', belt: '#d8b050', kaftan: 7,
      hat: 'kalpak', hatCol: '#2a1a12', jewel: true, plume: true, face: 'mustache', weapon: 'kilij', cape: '#3a1440', capeIn: '#140610',
      pants: '#2a1a2a', boots: '#3a2416',
    }),
    mehmed: Object.assign({}, base, {
      torsoH: 13, torsoW: 12,
      torso: '#e2d0a4', torsoD: '#a8946a', under: '#8a1420', sleeve: '#e2d0a4', sleeveD: '#a8946a', trim: '#e0b84a', belt: '#1a6a3a', kaftan: 9,
      hat: 'turbanBig', hatCol: '#f8f2e4', hatD: '#c0b8a4', hatTop: '#8a1420', face: 'beard', hair: '#2a1a10', weapon: 'kilij',
      cape: '#6a1020', capeIn: '#d8b050', pants: '#3a1a4a', boots: '#7a2a1a',
    }),
    widow: Object.assign({}, base, {
      torso: '#3a1a1a', torsoD: '#281010', sleeve: '#3a1a1a', sleeveD: '#281010', belt: '#7a1a1a', kaftan: 10, torsoW: 9,
      hat: 'scarf', hatCol: '#d8d0c0', face: 'none', weapon: 'none', skin: '#d4a888', boots: '#2a1a10', pants: '#3a1a1a',
    }),
  });

  // ---------- Dibujo de humanoides ----------
  function cape(c, s, p, x0, yTop) {
    const ext = p.capeExt || 0, t = p.t || 0;
    const n = 5 + Math.round(ext * 5);
    for (let k = 0; k < n; k++) {
      const x = x0 - k;
      const top = yTop + Math.round(k * (0.7 - ext * 0.45));
      const bot = Math.round(-2 - ext * k * 1.5 + Math.sin(t * 8 + k * 0.8) * (0.4 + ext * 1.3) + (p.capeLift || 0) * k * 0.6);
      if (bot > top) R(c, x, top, 1, bot - top, k >= n - 1 ? s.capeIn : k === 0 ? s.capeIn : s.cape);
      if (s.capeSpots && bot > top) for (let yy = top + ((k * 3) % 4); yy < bot - 1; yy += 4) R(c, x, yy, 1, 1, '#3a2410');
    }
  }
  function head(c, s, x, y, p) {
    const w = s.headW, h = s.headH;
    const l = x - Math.floor(w / 2);
    R(c, l, y, w, h, s.skin);
    R(c, l, y + h - 2, 2, 2, s.skinD);
    if (s.face !== 'none' || s.hat === 'scarf') {
      R(c, l + w - 3, y + 3, 1, 1, '#140808');
      R(c, l + w - 4, y + 2, 2, 1, s.hair === '#9a968e' ? '#6a665e' : s.hair);
    }
    R(c, l + w, y + 4, 1, 1, s.skinD);
    switch (s.face) {
      case 'mask':
        R(c, l + 1, y + 1, w, h - 2, '#c4c8d0');
        R(c, l + 1, y + 1, w, 1, '#e6eaf0');
        R(c, l + w - 3, y + 3, 2, 1, '#121216');
        R(c, l + w - 1, y + 5, 1, 2, '#9a9ea8');
        break;
      case 'demon':
        R(c, l + w - 3, y + 3, 2, 1, s.eye || '#ff3020');
        R(c, l + w - 2, y + 6, 1, 1, '#f0e8d8');
        R(c, l + w - 4, y + 6, 1, 1, '#f0e8d8');
        break;
        R(c, l + w - 4, y + 5, 5, 1, s.hair);
        R(c, l + w, y + 6, 1, 2, s.hair);
        R(c, l + w - 5, y + 6, 1, 2, s.hair);
        break;
      case 'beard':
        R(c, l + w - 4, y + 5, 5, 1, s.hair);
        R(c, l + 2, y + 6, w - 1, 2, s.hair);
        R(c, l + 3, y + h, w - 3, 2, s.hair);
        break;
      case 'longbeard':
        R(c, l + w - 4, y + 5, 5, 1, s.hair);
        R(c, l + 2, y + 6, w - 1, 2, s.hair);
        R(c, l + 2, y + h, w - 1, 6, s.hair);
        R(c, l + 3, y + h + 6, w - 3, 2, s.hair);
        break;
    }
    switch (s.hat) {
      case 'crownCoif':
        R(c, l - 1, y - 1, 3, h + 4, '#e8e4dc'); R(c, l - 1, y - 1, w + 1, 2, '#e8e4dc'); R(c, l, y + h, w - 1, 2, '#d8d4cc');
        R(c, l - 1, y - 3, w + 2, 2, '#e6c25a');
        for (const dx of [0, 3, 6]) R(c, l + dx, y - 5, 1, 2, '#e6c25a');
        R(c, l + 3, y - 3, 1, 1, '#c02030');
        break;
      case 'crest':
        R(c, l - 1, y - 2, w + 2, 4, '#c8a040'); R(c, l, y - 4, w, 2, '#d8b050'); R(c, l + w - 2, y + 1, 2, 4, '#b08a30');
        R(c, l - 3, y - 7, w + 4, 3, '#b01828'); R(c, l - 2, y - 8, w + 2, 1, '#d02a34');
        R(c, l - 1, y - 2, w + 2, 1, '#f0d070');
        break;
      case 'curls':
        R(c, l - 1, y - 2, w + 1, 3, s.hair); R(c, l - 1, y, 3, h - 1, s.hair);
        for (let i = 0; i < w; i += 2) R(c, l + i, y - 3, 1, 1, s.hair);
        if (s.diadem) R(c, l - 1, y - 1, w + 1, 1, s.diadem);
        break;
      case 'horns':
      case 'crownHorns':
        R(c, l, y - 1, w - 1, 2, s.hair);
        L(c, l + 1, y - 1, l - 3, y - 7, s.hornCol || '#d8d0c0', 2); L(c, l - 3, y - 7, l - 2, y - 10, s.hornCol || '#d8d0c0', 1);
        L(c, l + w - 2, y - 1, l + w + 1, y - 7, s.hornCol || '#d8d0c0', 2); L(c, l + w + 1, y - 7, l + w, y - 10, s.hornCol || '#d8d0c0', 1);
        if (s.hat === 'crownHorns') {
          R(c, l - 1, y - 3, w + 2, 2, '#1a1418'); R(c, l - 1, y - 3, w + 2, 1, '#e6c25a');
          for (const dx of [0, 3, 6]) R(c, l + dx, y - 6, 1, 3, '#e6c25a');
          R(c, l + 3, y - 3, 1, 1, '#8a20c0');
        }
        break;
      case 'hood':
        R(c, l - 2, y - 2, w + 3, 3, s.hatCol); R(c, l - 2, y, 4, h + 4, s.hatCol); R(c, l + w - 1, y - 1, 2, 3, s.hatCol);
        R(c, l - 1, y - 3, w, 1, A.shade(s.hatCol, 1.3));
        break;
      case 'veil':
        R(c, l - 1, y - 1, w + 2, 3, '#c8609a'); R(c, l - 2, y + 1, 3, h + 5, '#c8609a'); R(c, l + 2, y + 5, w - 1, 3, 'rgba(232,150,190,0.85)');
        break;
      case 'peacock':
        for (let k = 0; k < 7; k++) {
          const a = -Math.PI / 2 + (k - 3) * 0.32, tx = l + 2 + Math.cos(a) * 14, ty = y + 2 + Math.sin(a) * 14;
          L(c, l + 2, y + 2, tx, ty, k % 2 ? '#1a8a7a' : '#2a5aa8', 2);
          R(c, tx - 1, ty - 1, 3, 3, '#e6c25a'); R(c, tx, ty, 1, 1, '#1a2a6a');
        }
        R(c, l, y - 1, w - 1, 2, s.hair);
        break;
      case 'vlad':
        R(c, l - 1, y + 1, 3, h + 3, s.hair);
        R(c, l - 2, y + h - 1, 3, 4, s.hair);
        R(c, l, y, w - 2, 2, s.hair);
        R(c, l - 1, y - 2, w + 2, 2, '#3a2418');
        for (let i = 0; i < w + 2; i += 2) R(c, l - 1 + i, y - 2, 1, 1, '#efe6d0');
        R(c, l, y - 6, w, 4, '#8c1420');
        R(c, l + 1, y - 6, w - 2, 1, '#b02434');
        R(c, l - 1, y - 5, 1, 3, '#6a0e18');
        R(c, l + w - 3, y - 5, 2, 2, s.gold);
        R(c, l + w - 3, y - 5, 1, 1, '#fff3b0');
        L(c, l + w - 2, y - 6, l + 1, y - 12, '#e2dccc', 1);
        L(c, l + w - 1, y - 7, l + 2, y - 11, '#a8a090', 1);
        break;
      case 'bork':
        R(c, l - 1, y - 2, w + 2, 3, s.hatD);
        R(c, l, y - 11, w - 1, 10, s.hatCol);
        R(c, l - 1, y - 12, w - 2, 2, s.hatCol);
        R(c, l - 4, y - 11, 3, 15, s.hatD);
        R(c, l - 3, y - 11, 1, 15, s.hatCol);
        R(c, l + w - 3, y - 5, 2, 3, '#d8b050');
        if (s.plume) { L(c, l + w - 3, y - 6, l + w + 1, y - 18, '#e8c04a', 2); L(c, l + w - 1, y - 9, l + w + 3, y - 16, '#fff0a0', 1); }
        break;
      case 'turban':
        R(c, l - 1, y - 4, w + 2, 5, s.hatCol);
        R(c, l, y - 5, w, 1, s.hatCol);
        R(c, l + 1, y - 7, w - 3, 3, s.hatTop);
        R(c, l - 1, y - 2, w + 2, 1, s.hatD);
        break;
      case 'turbanBig':
        R(c, l - 2, y - 6, w + 4, 7, s.hatCol);
        R(c, l - 1, y - 8, w + 2, 2, s.hatCol);
        R(c, l + 1, y - 11, w - 2, 4, s.hatTop);
        R(c, l - 2, y - 3, w + 4, 1, s.hatD);
        R(c, l - 1, y - 6, w + 3, 1, s.hatD);
        R(c, l + w - 2, y - 5, 2, 2, '#d02020');
        R(c, l + w - 2, y - 5, 1, 1, '#ff8080');
        L(c, l + w - 1, y - 6, l + w + 2, y - 15, '#f0f0f0', 1);
        L(c, l + w - 2, y - 7, l + w, y - 14, '#c8c8c8', 1);
        break;
      case 'helmet':
        R(c, l - 1, y - 1, w + 2, 3, s.steel);
        R(c, l, y - 3, w, 2, s.steel);
        R(c, l + 1, y - 5, w - 2, 2, s.steel);
        R(c, l + 2, y - 7, w - 4, 2, shade(s.steel, 1.2));
        R(c, l + 3, y - 9, 1, 2, '#c8ccd4');
        R(c, l - 1, y + 2, 3, h, s.mail);
        R(c, l + w - 2, y + 1, 1, 3, s.steel);
        R(c, l, y - 3, w, 1, shade(s.steel, 1.25));
        break;
      case 'kamilavka':
        R(c, l - 1, y + 1, 2, h + 2, s.hair);
        R(c, l - 1, y - 6, w + 2, 6, '#0c0a0c');
        R(c, l - 2, y - 7, w + 4, 1, '#1e1a1e');
        R(c, l - 2, y - 6, 1, 8, '#0c0a0c');
        break;
      case 'kalpak':
      case 'wings':
        R(c, l - 1, y - 6, w + 2, 7, s.hatCol);
        R(c, l - 1, y - 1, w + 2, 1, shade(s.hatCol, 0.6));
        R(c, l, y - 7, w, 1, shade(s.hatCol, 1.3));
        if (s.jewel) { R(c, l + w - 3, y - 5, 2, 2, '#d02020'); R(c, l + w - 3, y - 5, 1, 1, '#ff9090'); }
        if (s.plume) L(c, l + w - 2, y - 6, l + w - 5, y - 15, '#f0ece0', 1);
        if (s.hat === 'wings') {
          for (let k = 0; k < 3; k++) {
            L(c, l + 1 - k, y - 6, l - 7 - k * 2, y - 20 + k * 3, k % 2 ? '#c8b890' : '#f0e8d0', 2);
            L(c, l + 3 + k, y - 6, l + 8 + k * 2, y - 21 + k * 3, k % 2 ? '#c8b890' : '#f0e8d0', 2);
          }
        }
        break;
      case 'scarf':
        R(c, l - 1, y - 1, w + 1, 3, s.hatCol);
        R(c, l - 2, y + 1, 3, h + 2, s.hatCol);
        R(c, l - 1, y + h - 1, 4, 3, s.hatCol);
        R(c, l, y - 1, w - 1, 1, '#a01818');
        break;
    }
  }
  function weapon(c, s, x, y, a, p) {
    const cs = Math.cos(a), sn = Math.sin(a);
    const px = -sn, py = cs;
    switch (s.weapon) {
      case 'sword': {
        const len = 17;
        L(c, x - cs * 3, y - sn * 3, x, y, '#2a1a10', 2);
        R(c, x - cs * 4 - 1, y - sn * 4 - 1, 2, 2, s.gold);
        L(c, x + px * 3, y + py * 3, x - px * 3, y - py * 3, s.gold, 1);
        L(c, x + cs * 1, y + sn * 1, x + cs * len, y + sn * len, p.blade || s.blade || '#e2e6ee', 2);
        if (s.flameBlade || p.flameBlade) for (let k = 4; k < len; k += 3) R(c, x + cs * k + (Math.sin((p.t || 0) * 20 + k) > 0 ? 1 : -1), y + sn * k - 2, 1, 2, k % 2 ? '#ffb040' : '#ff6020');
        L(c, x + cs * 2 + px * 0.6, y + sn * 2 + py * 0.6, x + cs * (len - 2) + px * 0.6, y + sn * (len - 2) + py * 0.6, '#8a909e', 1);
        if (p.glint) R(c, x + cs * len - 1, y + sn * len - 1, 3, 3, '#ffffff');
        break;
      }
      case 'yatagan': {
        L(c, x - cs * 3, y - sn * 3, x, y, '#e6dcc0', 2);
        R(c, x - cs * 4 - 1, y - sn * 4 - 1, 3, 2, '#e6dcc0');
        const mx = x + cs * 8 + px * 1, my = y + sn * 8 + py * 1;
        L(c, x + cs, y + sn, mx, my, '#d0d4dc', 2);
        const a2 = a - 0.45;
        L(c, mx, my, mx + Math.cos(a2) * 6, my + Math.sin(a2) * 6, '#d0d4dc', 1);
        if (p.glint) R(c, mx + Math.cos(a2) * 6 - 1, my + Math.sin(a2) * 6 - 1, 3, 3, p.glint);
        break;
      }
      case 'kilij': {
        L(c, x - cs * 4, y - sn * 4, x, y, '#3a2010', 2);
        L(c, x + px * 3, y + py * 3, x - px * 3, y - py * 3, '#e0b84a', 1);
        const mx = x + cs * 11, my = y + sn * 11;
        L(c, x + cs, y + sn, mx, my, '#d8dce4', 2);
        const a2 = a + 0.5;
        const ex = mx + Math.cos(a2) * 8, ey = my + Math.sin(a2) * 8;
        L(c, mx, my, ex, ey, '#d8dce4', 2);
        R(c, ex - 1, ey - 1, 2, 2, '#ffffff');
        if (p.glint) R(c, ex - 2, ey - 2, 4, 4, p.glint);
        break;
      }
      case 'bow': {
        const d = p.draw || 0;
        for (let i = -8; i <= 8; i++) R(c, x + 3 - (i * i) / 22, y + i, 1, 1, i === -8 || i === 8 ? '#c8b080' : '#7a4a24');
        const sx = x - d * 6;
        L(c, x + 0, y - 8, sx, y, '#d8d0c0', 1);
        L(c, sx, y, x + 0, y + 8, '#d8d0c0', 1);
        if (d > 0.05) {
          L(c, sx, y, x + 10, y, '#a08060', 1);
          R(c, x + 10, y - 1, 2, 3, '#c8ccd4');
          if (p.glint) R(c, x + 10, y - 1, 3, 3, p.glint);
        }
        break;
      }
      case 'spear': {
        L(c, x - cs * 12, y - sn * 12, x + cs * 20, y + sn * 20, '#6a4626', 1);
        L(c, x + cs * 20, y + sn * 20, x + cs * 25, y + sn * 25, p.blade || '#d0d4dc', 2);
        R(c, x + cs * 19 - 1, y + sn * 19 - 1, 2, 2, '#a01818');
        if (p.glint) R(c, x + cs * 25 - 1, y + sn * 25 - 1, 3, 3, p.glint);
        break;
      }
      case 'mace': {
        L(c, x - cs * 3, y - sn * 3, x + cs * 12, y + sn * 12, '#5a3a20', 2);
        const hx = x + cs * 14, hy = y + sn * 14;
        R(c, hx - 3, hy - 3, 6, 6, '#50545c');
        R(c, hx - 1, hy - 5, 2, 10, '#7a7e88');
        R(c, hx - 5, hy - 1, 10, 2, '#7a7e88');
        R(c, hx - 2, hy - 2, 2, 2, '#a8acb4');
        if (p.glint) R(c, hx - 3, hy - 3, 6, 6, p.glint);
        break;
      }
      case 'gun': {
        L(c, x - cs * 6, y - sn * 6, x + cs * 6, y + sn * 6, '#5a3a20', 2);
        L(c, x + cs * 4 + px, y + sn * 4 + py, x + cs * 20 + px, y + sn * 20 + py, '#3e4048', 1);
        R(c, x + cs * 20 + px - 1, y + sn * 20 + py - 1, 2, 2, '#6a6c74');
        if (p.glint) R(c, x + cs * 21 + px - 2, y + sn * 21 + py - 2, 4, 4, p.glint);
        break;
      }
      case 'cross':
        crossPx(c, x - 2, y - 9, '#e6c25a', p.face < 0, false, '#3a2a10');
        break;
      default:
        if (A.extraWeapon) A.extraWeapon(c, s.weapon, x, y, a, p, cs, sn, px, py);
    }
  }
  function arm(c, s, sx, sy, a, col, p) {
    const hx = sx + Math.cos(a) * 7, hy = sy + Math.sin(a) * 7;
    L(c, sx, sy, hx, hy, col, 2);
    R(c, hx - 1, hy - 1, 2, 2, s.skin);
    if (p) {
      if (p.flask) {
        R(c, hx - 1, hy - 5, 3, 4, '#c8d0d8');
        R(c, hx - 1, hy - 3, 3, 2, '#9a1420');
      } else weapon(c, s, hx, hy, p.wAng != null ? p.wAng : a - 0.6, p);
    }
  }
  function shield(c, s, cx, cy) {
    const r = 6;
    for (let dy = -r; dy <= r; dy++) {
      const w = Math.round(Math.sqrt(r * r - dy * dy) * 0.55);
      R(c, cx - w, cy + dy, w * 2 + 1, 1, Math.abs(dy) === r ? '#c8a040' : '#8a1a14');
      R(c, cx - w, cy + dy, 1, 1, '#c8a040');
      R(c, cx + w, cy + dy, 1, 1, '#c8a040');
    }
    R(c, cx - 1, cy - 1, 3, 3, '#b8bcc6');
    R(c, cx, cy - 4, 1, 2, '#c8a040');
    R(c, cx, cy + 3, 1, 2, '#c8a040');
  }

  function emblem(c, kind, x, y, mirror) {
    const g = '#e6c25a';
    if (kind === 'jerusalem') {
      R(c, x - 2, y - 3, 5, 7, '#f0ece2');
      for (let i = -2; i <= 2; i++) { R(c, x, y + i, 1, 1, g); R(c, x + i, y, 1, 1, g); }
      for (const [dx, dy] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) R(c, x + dx, y + dy, 1, 1, g);
    } else if (kind === 'chirho') {
      for (let i = -3; i <= 3; i++) R(c, x, y + i, 1, 1, g);
      const m = mirror ? -1 : 1;
      R(c, x + m, y - 3, 1, 1, g); R(c, x + 2 * m, y - 2, 1, 1, g); R(c, x + m, y - 1, 1, 1, g);
      for (const k of [-2, -1, 1, 2]) { R(c, x + k, y + 1 + k, 1, 1, g); R(c, x + k, y + 1 - k, 1, 1, g); }
    } else if (kind === 'redcross') {
      R(c, x - 2, y - 3, 5, 7, '#f0ece2');
      R(c, x, y - 3, 1, 7, '#c01820'); R(c, x - 2, y - 1, 5, 1, '#c01820');
    }
  }
  function wings(c, s, p, x0, y0) {
    const t = p.t || 0, sz = s.wingSize || 1;
    const flap = Math.sin(t * (s.wings === 'angel' ? 5 : 7)) * 0.12 + (p.wingLift || 0);
    if (s.wings === 'angel') {
      for (let k = 0; k < 7; k++) {
        const a = -2.95 + k * 0.24 + flap, len = (11 + k * 2.2) * sz;
        L(c, x0, y0, x0 + Math.cos(a) * len, y0 + Math.sin(a) * len, k % 2 ? '#e8e2d2' : '#fffaf0', 2);
        R(c, x0 + Math.cos(a) * len - 1, y0 + Math.sin(a) * len - 1, 2, 2, '#e6c25a');
      }
    } else {
      const tips = [];
      for (let k = 0; k < 4; k++) {
        const a = -2.85 + k * 0.38 + flap, len = (13 + k * 2) * sz;
        tips.push([x0 + Math.cos(a) * len, y0 + Math.sin(a) * len]);
      }
      for (let k = 0; k < 3; k++) L(c, tips[k][0], tips[k][1] + 4, tips[k + 1][0], tips[k + 1][1] + 4, s.wingIn || '#3a0a14', 4);
      for (const [tx, ty] of tips) L(c, x0, y0, tx, ty, s.wingCol || '#120408', 1);
    }
  }
  A.human = function (c, s, p) {
    const lh = s.legH, th = s.torsoH, tw = s.torsoW, hh = s.headH;
    const lean = Math.round(p.lean || 0);
    const hipY = Math.round(-lh + (p.crouch || 0) + (p.bob || 0));
    const tTop = hipY - th;
    const half = Math.floor(tw / 2);
    const shY = tTop + 3, shX = lean + half - 3, bshX = lean - half + 3;
    const hx = lean + 1, hTop = tTop - hh + 1;
    if (s.wings) wings(c, s, p, lean - half + 2, tTop + 2);
    if (s.cape) cape(c, s, p, lean - half + 2, tTop + 1);
    if (s.weapon !== 'none') arm(c, s, bshX, shY, p.arm2 != null ? p.arm2 : 1.35, s.sleeveD || s.torsoD, null);
    const sw = p.legSwing || 0, ph0 = (p.walk || 0) * Math.PI * 2;
    for (let i = 0; i < 2; i++) {
      const ph = ph0 + i * Math.PI;
      let fx = (i ? 2 : -2) + Math.sin(ph) * sw, fy = -Math.max(0, Math.cos(ph)) * sw * 0.55;
      if (p.legs) { fx = p.legs[i][0]; fy = p.legs[i][1]; }
      const lx = (i ? 1 : -2) + Math.round(lean * 0.4);
      L(c, lx, hipY, fx, fy - 3, i ? s.pants : s.pantsD, s.legW);
      R(c, fx - 1, fy - 3, s.legW + 1, 3, i ? s.boots : s.bootsD);
      R(c, fx + s.legW, fy - 2, 1, 2, i ? s.boots : s.bootsD);
    }
    if (s.kaftan) {
      const k = s.kaftan;
      for (let y = 0; y < k; y++) {
        const ww = tw + Math.floor(y * 0.5);
        const sx = lean - Math.floor(ww / 2) - Math.round((p.skirt || 0) * y * 0.35);
        R(c, sx, hipY - 1 + y, ww, 1, y === k - 1 ? s.torsoD : s.torso);
        R(c, sx, hipY - 1 + y, 1, 1, s.torsoD);
      }
      if (s.under) R(c, lean + half - 2, hipY - 1, 2, k - 1, s.under);
      if (s.trim) R(c, lean + half - 3, hipY - 1, 1, k, s.trim);
    }
    R(c, lean - half, tTop, tw, th, s.torso);
    R(c, lean - half, tTop, 2, th, s.torsoD);
    if (s.mailPattern) for (let yy = tTop + 1; yy < hipY - 3; yy += 2) for (let xx = lean - half + 1; xx < lean + half; xx += 2) R(c, xx, yy, 1, 1, s.torsoD);
    if (s.armor) {
      for (let yy = tTop + 3; yy < hipY - 3; yy += 2) R(c, lean - half + 2, yy, tw - 3, 1, '#8a8e9a');
      R(c, lean - half + 2, tTop + 2, tw - 3, 1, s.trim);
    }
    if (s.under && !s.armor) R(c, lean + half - 3, tTop + 2, 2, th - 3, s.under);
    if (s.trim) { R(c, lean + half - 1, tTop, 1, th, s.trim); R(c, lean - half, tTop, tw, 1, s.trim); }
    R(c, lean - half, hipY - 3, tw, 2, s.belt);
    if (s.buckle) R(c, lean + 1, hipY - 3, 2, 2, s.buckle);
    if (s.emblem) emblem(c, s.emblem, lean - 1, tTop + 5, p.face < 0);
    if (s.cross) {
      // la cruz ortodoxa dorada bordada en el pecho del Voivoda
      R(c, lean - 4, tTop + 1, 7, 9, '#4a0610');
      crossPx(c, lean - 3, tTop + 1, '#f4d060', p.face < 0, false);
    }
    if (s.pauldron) {
      R(c, shX - 3, tTop - 1, 6, 3, '#6a6e7a');
      R(c, shX - 3, tTop - 1, 6, 1, '#a0a4b0');
      R(c, shX - 3, tTop + 2, 6, 1, '#3a3c44');
    }
    R(c, hx - 1, tTop - 1, 3, 2, s.skinD);
    if (s.halo) {
      c.strokeStyle = A.flash || 'rgba(240,204,90,0.9)'; c.lineWidth = 1;
      c.beginPath(); c.arc(hx, hTop + 2, 7, 0, 6.283); c.stroke();
      c.fillStyle = A.flash || 'rgba(240,204,90,0.22)'; c.fill();
    }
    head(c, s, hx, hTop, p);
    if (s.shield && !p.noShield) shield(c, s, lean + half + 1, tTop + 6 + (p.shieldDown ? 5 : 0));
    if (s.weapon !== 'none') arm(c, s, shX, shY, p.arm != null ? p.arm : 1.1, s.sleeve || s.torso, p);
    else R(c, shX - 1, shY, 2, 7, s.sleeve);
  };

  // Dibuja una entidad en coordenadas de pies, con orientación y escala
  A.drawEntity = function (c, spec, x, y, face, pose, opts) {
    opts = opts || {};
    c.save();
    c.translate(Math.round(x), Math.round(y));
    if (opts.rot) c.rotate(opts.rot);
    const sc = opts.scale || 1;
    c.scale(face * sc, sc);
    if (opts.alpha != null) c.globalAlpha = opts.alpha;
    pose.face = face;
    A.flash = opts.flash || null;
    A.human(c, spec, pose);
    A.flash = null;
    c.restore();
  };
})();
