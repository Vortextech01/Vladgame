/* LA ESCALERA DIVINA — arte propio: santos, demonios de las pasiones, escenarios */
'use strict';
(function () {
  const G = window.G, A = G.Art, R = A.R, L = A.L, H = A.helpers;
  const base = A.SPECS.vlad;
  const mk = (o) => Object.assign({}, A.SPECS.jen, { cross: false, cape: null, kaftan: 0, under: null, trim: null, buckle: null, pauldron: false, shield: false, armor: false, mailPattern: false }, o);

  // ---------- Personajes jugables ----------
  Object.assign(A.SPECS, {
    baldwin: mk({
      torsoH: 13, skin: '#d8c0a8', skinD: '#a8907c', hair: '#c8b898', face: 'mask', hat: 'crownCoif',
      torso: '#ece6da', torsoD: '#b8b2a6', sleeve: '#cfc8bc', sleeveD: '#a8a296', belt: '#8a6a2a', buckle: '#e6c25a',
      emblem: 'jerusalem', cape: '#6a1a24', capeIn: '#2a0a10', weapon: 'sword', pants: '#3a3430', boots: '#4a3a2a', bootsD: '#2e241a',
    }),
    constantine: mk({
      torsoH: 13, skin: '#d8b090', skinD: '#a88060', hair: '#3a2416', face: 'none', hat: 'crest', halo: true,
      torso: '#b8903a', torsoD: '#7a5a20', sleeve: '#8a1a20', sleeveD: '#5a1014', belt: '#5a1014', kaftan: 4, under: '#8a1a20',
      emblem: 'chirho', cape: '#7a0e1a', capeIn: '#3a060c', weapon: 'sword', pants: '#7a5a3a', boots: '#6a4a2a', bootsD: '#4a321c',
      armor: false, pauldron: true,
    }),
    george: mk({
      torsoH: 13, skin: '#dcb898', skinD: '#ac8870', hair: '#5a3a1e', face: 'none', hat: 'curls', halo: true,
      torso: '#9aa0ac', torsoD: '#5a606c', sleeve: '#7a808c', sleeveD: '#4a505c', belt: '#5a3a1e', kaftan: 4, under: '#c01820',
      emblem: 'redcross', cape: '#b01820', capeIn: '#4a0a10', weapon: 'spear', pants: '#5a3a2a', boots: '#4a3020', bootsD: '#2e1c12',
      pauldron: true, mailPattern: true,
    }),
    michael: mk({
      torsoH: 13, skin: '#f0d8c0', skinD: '#c8a890', hair: '#e8c060', face: 'none', hat: 'curls', halo: true, diadem: '#c02030',
      torso: '#e6c25a', torsoD: '#a8822c', sleeve: '#f4ead4', sleeveD: '#c8bea8', belt: '#c02030', kaftan: 6, under: '#c02030', trim: '#fff0a0',
      wings: 'angel', wingSize: 1.25, cape: '#c02030', capeIn: '#5a0a14', weapon: 'sword', blade: '#ffe6a0', flameBlade: true,
      pants: '#f4ead4', boots: '#a8822c', bootsD: '#7a5a1e', pauldron: true,
    }),
  });
  A.SPECS.vlad.weapon = 'sword';

  // ---------- Demonios de las ocho pasiones ----------
  const demon = (o) => mk(Object.assign({ face: 'demon', hat: 'horns', hair: '#120808', weapon: 'kilij', legW: 3 }, o));
  Object.assign(A.SPECS, {
    d_gula: demon({ legH: 10, torsoH: 16, torsoW: 18, headW: 8, skin: '#7a8a5a', skinD: '#5a6a3e', torso: '#5a6a3a', torsoD: '#3a4a24', sleeve: '#6a7a4a', sleeveD: '#4a5a32', belt: '#2a1a10', weapon: 'mace', pants: '#3a2a1a', boots: '#2a1a10', hornCol: '#b8b090', eye: '#e8ff40' }),
    d_lujuria: demon({ torsoW: 9, skin: '#d8a0b0', skinD: '#a87080', torso: '#8a1a5a', torsoD: '#5a0a3a', sleeve: '#a0306a', sleeveD: '#6a1a4a', belt: '#e6c25a', kaftan: 11, hat: 'veil', wings: 'demon', wingCol: '#3a0a2a', wingIn: '#7a1a5a', wingSize: 0.8, eye: '#ff70c0' }),
    d_avaricia: demon({ torsoW: 14, torsoH: 14, skin: '#c8a040', skinD: '#8a6a20', torso: '#1a3a1a', torsoD: '#0e240e', sleeve: '#1a3a1a', sleeveD: '#0e240e', belt: '#e6c25a', trim: '#e6c25a', kaftan: 9, hat: 'crownHorns', hornCol: '#e6c25a', weapon: 'mace', shield: true, eye: '#40ff80' }),
    d_ira: demon({ legH: 11, torsoH: 14, torsoW: 14, skin: '#a02010', skinD: '#6a1006', torso: '#3a0a06', torsoD: '#1a0402', sleeve: '#7a1808', sleeveD: '#4a0c04', belt: '#ff6020', hornCol: '#2a1a10', weapon: 'kilij', flameBlade: true, blade: '#ffb060', eye: '#ffe040' }),
    d_tristeza: demon({ skin: '#8aa0c0', skinD: '#5a7090', torso: '#1a2030', torsoD: '#0e121e', sleeve: '#2a3048', sleeveD: '#161a2a', belt: '#3a4a6a', kaftan: 13, hat: 'hood', hatCol: '#22283a', weapon: 'none', eye: '#a0d0ff' }),
    d_acedia: demon({ legH: 11, torsoH: 15, torsoW: 16, skin: '#6a6a70', skinD: '#4a4a50', torso: '#3a3a42', torsoD: '#24242a', sleeve: '#4a4a52', sleeveD: '#2e2e34', belt: '#1a1a1e', kaftan: 8, hat: 'hood', hatCol: '#2a2a30', weapon: 'mace', eye: '#c0c0c0' }),
    d_vanagloria: demon({ torsoW: 10, skin: '#e0d0b8', skinD: '#b0a088', torso: '#1a6a7a', torsoD: '#0e4a56', sleeve: '#2a5aa8', sleeveD: '#1a3a7a', belt: '#e6c25a', trim: '#e6c25a', kaftan: 8, hat: 'peacock', cape: '#1a8a7a', capeIn: '#2a5aa8', capeSpots: true, weapon: 'kilij', blade: '#f0e8ff', eye: '#ffd040' }),
    d_soberbia: demon({ torsoH: 14, torsoW: 12, skin: '#b0a8a0', skinD: '#7a7470', torso: '#1a1a22', torsoD: '#0a0a10', sleeve: '#24242e', sleeveD: '#121218', belt: '#e6c25a', trim: '#e6c25a', kaftan: 9, hat: 'crownHorns', hornCol: '#2a2a30', wings: 'demon', wingSize: 1.4, wingCol: '#0a0a0e', wingIn: '#2a1a3a', weapon: 'sword', blade: '#b080ff', flameBlade: true, armor: true, eye: '#c080ff' }),
  });

  // ---------- Diablillo volador (se dibuja aparte) ----------
  A.imp = function (c, x, y, face, t, flash) {
    A.flash = flash || null;
    const f = Math.sin(t * 18) * 3;
    const bx = Math.round(x), by = Math.round(y);
    for (const s of [-1, 1]) {
      L(c, bx, by - 6, bx + s * 8, by - 10 - f, '#1a0608', 1);
      L(c, bx + s * 8, by - 10 - f, bx + s * 5, by - 4, '#3a0a14', 2);
    }
    R(c, bx - 3, by - 8, 6, 7, '#140406');
    R(c, bx - 2, by - 11, 5, 4, '#140406');
    R(c, bx - 3, by - 13, 1, 2, '#2a1a1a'); R(c, bx + 2, by - 13, 1, 2, '#2a1a1a');
    R(c, bx + (face > 0 ? 0 : -2), by - 10, 2, 1, '#ff3020');
    L(c, bx - face * 2, by - 2, bx - face * 6, by + 2 + f * 0.3, '#140406', 1);
    A.flash = null;
  };

  // ---------- Paletas y escenarios ----------
  A.PAL.heaven = { sky: ['#070a1c', '#1a2246', '#4e4466'], st: ['#cfc6b4', '#b4aa98', '#e2dacb', '#6a6258'], top: '#f0e6c8', amb: 0.22 };
  A.PAL.abyss = { sky: ['#040102', '#160405', '#360808'], st: ['#2e1c20', '#1e1216', '#40282c', '#0a0507'], top: '#7a1a1a', amb: 0.42 };
  A.extraBG = A.extraBG || {};
  A.extraBG.heaven = function (layer, s, W, Hh) {
    H.stars(s, 480, 200, 220, 77);
    const g = s.createRadialGradient(400, 0, 10, 400, 0, 260);
    g.addColorStop(0, 'rgba(255,230,160,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    s.fillStyle = g; s.fillRect(0, 0, 480, 270);
    layer(0.04, (c) => {
      // la Escalera de la Divina Ascensión
      const x0 = 60, y0 = 300, x1 = 600, y1 = -20;
      for (const off of [0, 14]) A.L(c, x0, y0 + off, x1, y1 + off, '#b08a3a', 2);
      for (let k = 0; k <= 30; k++) {
        const u = k / 30, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
        A.L(c, x, y, x, y + 14, '#8a6a2a', 1);
        if (k % 4 === 2) { R(c, x - 2, y - 7, 3, 7, '#1a1416'); R(c, x - 2, y - 9, 3, 2, '#c8a888'); }
        if (k % 7 === 5) { R(c, x + 5, y - 2, 4, 3, '#050203'); A.L(c, x + 5, y - 1, x - 1, y + 3, '#050203', 1); }
      }
    });
    layer(0.15, (c, r) => {
      for (let i = 0; i < 14; i++) {
        const x = r() * W, y = 150 + r() * 110, w = 40 + r() * 70;
        c.fillStyle = 'rgba(200,200,230,0.07)';
        for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + k * w * 0.25, y - (k % 2) * 6, w * 0.3, 10, 0, 0, 6.283); c.fill(); }
      }
    });
    layer(0.45, (c, r) => {
      for (let i = 0; i < 9; i++) {
        const x = r() * W, y = 200 + r() * 70, w = 60 + r() * 80;
        c.fillStyle = 'rgba(30,34,70,0.55)';
        for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + k * w * 0.2, y - (k % 2) * 8, w * 0.25, 14, 0, 0, 6.283); c.fill(); }
      }
    });
  };
  A.extraBG.abyss = function (layer, s, W, Hh) {
    const g = s.createLinearGradient(0, 160, 0, 270);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(200,40,10,0.35)');
    s.fillStyle = g; s.fillRect(0, 160, 480, 110);
    layer(0.08, (c, r) => {
      for (let i = 0; i < 20; i++) { const x = r() * W, y = 40 + r() * 140; R(c, x, y, 2, 1, '#ff3020'); R(c, x + 4, y, 2, 1, '#ff3020'); }
      H.ridge(c, W, Hh, 230, 30, 91, '#120304', [1, 2, 3, 5, 8]);
    });
    layer(0.3, (c, r) => {
      for (let x = 10; x < W; x += 50 + r() * 40) {
        const h = 60 + r() * 120;
        R(c, x, 0, 2, h, '#1a0a0a');
        for (let y = 0; y < h; y += 6) R(c, x - 1, y, 4, 3, '#2a1210');
      }
      for (let x = 0; x < W; x += 4) {
        const h = 14 + Math.sin(x * 0.11) * 8 + r() * 10;
        R(c, x, 270 - h, 4, h, '#2a0604');
        R(c, x + 1, 270 - h - 3, 2, 3, '#b02a10');
      }
    });
  };

  // ---------- Tiles especiales ----------
  A.drawTileX = function (c, t, px, py, x, y, ts, Gm) {
    const TL = G.TL;
    if (t === TL.SMOOTH) {
      c.drawImage(ts.solid[(x + y) % 4], px, py);
      c.fillStyle = 'rgba(230,240,255,0.35)'; c.fillRect(px, py, 16, 16);
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(px + 3, py, 1, 16); c.fillRect(px + 11, py, 2, 16);
    } else if (t === TL.THORN) {
      const r = G.rng(x * 31 + y * 17);
      for (let i = 0; i < 6; i++) {
        const x0 = px + r() * 16, y0 = py + r() * 16;
        L(c, x0, y0, x0 + (r() - 0.5) * 12, y0 + (r() - 0.5) * 12, '#2a0e10', 1);
        R(c, x0, y0, 1, 1, '#c02030');
      }
      R(c, px + 2, py + 6, 12, 2, '#1a080a');
    } else if (t === TL.CRUMBLE) {
      const k = Gm.crumbleT && Gm.crumbleT[x + ',' + y];
      const sh = k ? Math.round(Math.sin(Gm.t * 60) * 1) : 0;
      R(c, px + sh, py, 16, 6, '#7a6a52'); R(c, px + sh, py, 16, 1, '#a89878'); R(c, px + sh, py + 5, 16, 1, '#3a3024');
      R(c, px + 5 + sh, py + 1, 1, 4, '#3a3024'); R(c, px + 11 + sh, py + 2, 1, 3, '#3a3024');
    }
  };

  // Orbe para parar: una lámpara bendita colgando de la nada
  A.orb = function (c, x, y, t, cd) {
    const b = Math.round(Math.sin(t * 2.5) * 1.5);
    const lit = cd <= 0;
    R(c, x - 4, y - 4 + b, 8, 8, lit ? '#e6c25a' : '#6a5a3a');
    R(c, x - 3, y - 3 + b, 6, 6, lit ? '#ffe6a0' : '#4a3a24');
    R(c, x - 1, y - 7 + b, 2, 3, lit ? '#e6c25a' : '#6a5a3a');
    R(c, x - 5, y - 1 + b, 10, 2, lit ? '#b08a3a' : '#4a3a24');
    if (lit) { R(c, x, y - 1 + b, 1, 2, '#ff9a3a'); }
  };
  // Gárgola que escupe fuego
  A.gargoyle = function (c, x, y, dir, warn) {
    R(c, x - 6, y - 6, 12, 12, '#3a3036');
    R(c, x - 5, y - 5, 10, 10, '#4a4048');
    R(c, x + dir * 2 - 1, y - 3, 3, 2, warn ? '#ffb040' : '#1a0a0a');
    R(c, x + dir * 4 - 2, y + 1, 4, 3, warn ? '#ff6020' : '#140808');
    R(c, x - 6, y - 8, 2, 3, '#3a3036'); R(c, x + 4, y - 8, 2, 3, '#3a3036');
  };
})();
