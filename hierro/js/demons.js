// Hierro con Hierro — demonios (sólo CPU) y sus variantes por pasión.
(function () {
  'use strict';
  const hb = H.hb, P = H.pose, TAU = Math.PI * 2, shoot = H.shoot, countProj = H.countProj, hand = H.handPos;
  const DM = (H.DEMONS = {});

  DM.diablillo = {
    id: 'diablillo', demon: true,
    name: ['Diablillo', 'Imp'],
    app: { demon: true, skin: '#8a2a3a', horns: 0.8, hornC: '#e8dcc0', tail: true, wings: true, wingColor: '#3a1020', claws: true, eye: '#ffd23a', fangs: true, scale: 0.86, loin: '#2a1018', leg: '#6a1a2a', foot: '#2a0a10' },
    stats: { weight: 76, run: 2.2, dashInit: 2.2, air: 1.25, airAccel: 0.085, jumps: 2, jumpV: 2.8, djumpV: 2.45, grav: 0.095, fall: 1.65 },
    style: 'claw', speed: 0.85, power: 0.86,
    specials: {
      nspec: {
        anim: 'cast', T: 30, S: 9, E: 11, iasa: 26,
        ai: { kind: 'proj', range: [15, 100], dy: [-10, 6] },
        frame(f, M, mf) {
          if (mf !== 9 || countProj(M, f, 'imfire') >= 2) return;
          const h = [f.x + f.pts.head[0] + f.F * 1.5, f.y + f.pts.head[1] + 0.6];
          shoot(f, M, {
            kind: 'imfire', x: h[0], y: h[1], vx: f.F * 2.0, vy: 0.2, grav: 0.05, r: 1.8, life: 80, bounce: 0.55,
            hit: { d: 5, a: 361, bk: 25, kg: 50, fx: 'fire', burn: 60 },
            drawFn(c, p) { const g = c.createRadialGradient(p.x, p.y, 0.2, p.x, p.y, 3); g.addColorStop(0, '#fff0a0'); g.addColorStop(0.5, '#ff6a20'); g.addColorStop(1, 'rgba(200,30,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, 3, 0, TAU); c.fill(); },
          });
          H.Audio.sfx('fire');
        },
      },
      sspec: { anim: 'dashAtk', T: 38, S: 6, E: 14, once: true, wpn: 'claws', vel: [[4, 14, 2.6, null]], hits: [hb(6, 14, 'hF', 1, 0, 3.4, 9, 40, 40, 80, { fx: 'dark' })], ai: { kind: 'dash', range: [6, 38] }, frame(f) { if (!f.ground && f.mf < 15) f.vy = Math.min(f.vy, 0.2); }, sfx: 'swing' },
      uspec: {
        T: 44, S: 4, E: 22, ledge: 4, helpless: true, drift: 1.1,
        pose: (f, mf) => P({ fa1: 120, ba1: -120, fl1: 30, fl2: -60, bl1: -20, bl2: -50 }),
        vel: [[4, 22, null, -2.6]],
        hits: [hb(4, 22, 'body', 0, 0, 4, 2.5, 80, 30, 40, { rehit: 7, fx: 'dark' })],
        ai: { kind: 'recover', up: 56, side: 24 },
        sfx: 'wind',
      },
      dspec: { anim: 'swingDown', T: 40, S: 10, E: 14, wpn: 'pitchfork', hits: [hb(10, 14, 'wT', 0, 0, 3.4, 10, 270, 25, 85, { fx: 'dark' }), hb(10, 14, 'wM', 0, 0, 2.6, 8, 70, 40, 80)], ai: { kind: 'melee' }, sfx: 'swingH' },
    },
  };
  DM.bruto = {
    id: 'bruto', demon: true,
    name: ['Demonio Bruto', 'Brute Demon'],
    app: { demon: true, skin: '#5a1f1f', horns: 1.35, hornC: '#d8cbb0', tail: true, wings: false, claws: true, eye: '#ff6a2a', fangs: true, scale: 1.16, bulk: 1.45, limbK: 1.35, loin: '#1a0a0a', leg: '#4a1515', foot: '#1a0808' },
    stats: { weight: 122, run: 1.75, dashInit: 1.9, air: 0.98, jumpV: 2.6, djumpV: 2.35, grav: 0.11, fall: 2.0, ff: 3.0, grabDist: 7 },
    style: 'fist', speed: 1.1, power: 1.18,
    normals: { usmash: { anim: 'headUp', T: 46, charge: 7, hits: [hb(10, 14, 'head', 0, -2, 4.4, 15, 88, 36, 100, { fx: 'dark' })], sfx: 'swingH' } },
    specials: {
      nspec: {
        T: 44, S: 10, E: 30, iasa: 40,
        pose: (f, mf) => P({ t: 25, h: 15, fa1: 20, ba1: 10, fl1: 30, bl1: -20 }),
        ai: { kind: 'proj', range: [6, 30], dy: [-8, 4] },
        frame(f, M, mf) {
          if (mf >= 10 && mf <= 30 && mf % 3 === 0) {
            const h = [f.x + f.pts.head[0] + f.F * 1.5, f.y + f.pts.head[1] + 0.6];
            shoot(f, M, { kind: 'breath', x: h[0], y: h[1], vx: f.F * 1.8 + H.rand(-0.2, 0.2), vy: H.rand(-0.15, 0.15), r: 2.2, life: 14, solid: false, reflect: false, hit: { d: 1.6, a: 30, bk: 18, kg: 20, fx: 'fire' }, drawFn(c, p) { const k = p.t / 14; c.fillStyle = 'rgba(255,' + Math.floor(200 - k * 150) + ',40,' + (1 - k) + ')'; c.beginPath(); c.arc(p.x, p.y, 1.5 + k * 2.5, 0, TAU); c.fill(); } });
            if (mf % 9 === 0) H.Audio.sfx('fire');
          }
        },
      },
      sspec: { anim: 'headUp', T: 50, S: 8, E: 20, once: true, armor: [6, 20], armorK: 140, vel: [[6, 20, 2.5, null]], hits: [hb(8, 20, 'head', 1, 0, 4.4, 15, 361, 45, 90, { fx: 'dark' })], ai: { kind: 'dash', range: [8, 44] }, frame(f) { if (!f.ground && f.mf < 20) f.vy = Math.min(f.vy, 0.3); }, sfx: 'swingH' },
      uspec: { T: 56, S: 6, E: 20, ledge: 6, helpless: true, drift: 0.65, pose: () => P({ fa1: 175, ba1: 175, fa2: 0, ba2: 0, t: -4 }), vel: [[6, 18, null, -2.8]], hits: [hb(6, 12, 'hF', 0, -2, 4.6, 10, 80, 50, 92, { fx: 'dark' })], ai: { kind: 'recover', up: 50, side: 10 }, sfx: 'swingH' },
      dspec: {
        anim: 'stomp', T: 46, S: 14, E: 16, armor: [4, 14], armorK: 999,
        hits: [hb(14, 16, 'fF', 4, 0, 5, 13, 80, 50, 88, { fx: 'dark' }), hb(14, 16, 'fB', -4, 0, 5, 13, 80, 50, 88, { g: 1, fx: 'dark' })],
        ai: { kind: 'melee' },
        frame(f, M, mf) { if (!f.ground && mf >= 8) { f.vy = Math.max(f.vy, 3.1); if (mf > 14) f.mf = 14; } if (mf === 15 && f.ground) { M.shake(4); M.fx.dust(f.x, f.y, 1, 2); M.fx.dust(f.x, f.y, -1, 2); H.Audio.sfx('rock'); } },
        land(f, M) { if (f.mf >= 8) { f.mf = 13; return true; } },
        landKeep: true,
        sfx: 'swingH',
      },
    },
  };
  DM.espectro = {
    id: 'espectro', demon: true,
    name: ['Espectro', 'Wraith'],
    app: { demon: true, skin: '#3a2a5a', horns: 0.6, hornC: '#9a8ab8', tail: false, wings: true, wingColor: '#1a1030', claws: true, eye: '#7af0ff', scale: 0.98, loin: '#140a24', leg: '#2a1e44', foot: '#140a24', ghost: true },
    stats: { weight: 84, run: 1.95, air: 1.2, jumps: 2, jumpV: 2.6, djumpV: 2.3, grav: 0.072, fall: 1.35, ff: 2.4 },
    style: 'claw', speed: 0.95, power: 0.95,
    specials: {
      nspec: {
        anim: 'point', T: 36, S: 10, E: 12, iasa: 30,
        ai: { kind: 'proj', range: [20, 130], dy: [-20, 10] },
        frame(f, M, mf) {
          if (mf !== 10 || countProj(M, f, 'orb') >= 1) return;
          const h = hand(f);
          const tgt = M.enemies(f)[0];
          shoot(f, M, {
            kind: 'orb', x: h[0], y: h[1], vx: f.F * 1.5, vy: 0, r: 2.6, life: 120, solid: false,
            hit: { d: 9, a: 50, bk: 40, kg: 75, fx: 'dark' },
            update(p) { if (tgt && tgt.isAlive()) { p.vy += H.clamp((tgt.y - 7 - p.y) * 0.003, -0.03, 0.03); p.vy *= 0.98; } },
            drawFn(c, p) { const g = c.createRadialGradient(p.x, p.y, 0.3, p.x, p.y, 4); g.addColorStop(0, '#e0b0ff'); g.addColorStop(0.5, '#6a2aaa'); g.addColorStop(1, 'rgba(40,0,80,0)'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, 4, 0, TAU); c.fill(); },
          });
          H.Audio.sfx('dark');
        },
      },
      sspec: { anim: 'dashAtk', T: 40, S: 6, E: 16, once: true, intang: [4, 14], vel: [[4, 16, 2.9, null]], hits: [hb(12, 16, 'hF', 1, 0, 3.6, 10, 40, 40, 85, { fx: 'dark' })], ai: { kind: 'dash', range: [8, 50] }, frame(f) { if (!f.ground && f.mf < 17) f.vy = Math.min(f.vy, 0.1); }, sfx: 'dark' },
      uspec: {
        T: 40, S: 10, E: 18, ledge: 18, helpless: true, drift: 0.6, intang: [4, 18],
        pose: () => P({ t: 20, fa1: 60, ba1: 50, fl1: 40, fl2: -80 }),
        ai: { kind: 'recover', up: 66, side: 40, teleport: true },
        frame(f, M, mf) {
          if (mf === 1) { f.vx = 0; f.vy = 0; f.mvar.dx = H.clamp(f.ix, -1, 1); f.mvar.dy = f.iy < -0.3 ? -1 : f.iy > 0.3 ? 0.3 : -1; const m = Math.hypot(f.mvar.dx, f.mvar.dy) || 1; f.mvar.dx /= m; f.mvar.dy /= m; M.fx.burst(f.x, f.y - 7, '#6a2aaa', 0.8); H.Audio.sfx('dark'); }
          if (mf < 12) { f.vx = 0; f.vy = 0; f.noGrav = true; }
          if (mf === 12) { f.x += f.mvar.dx * 60; f.y += f.mvar.dy * 60; f.ground = null; f.noGrav = false; M.fx.burst(f.x, f.y - 7, '#6a2aaa', 0.8); }
        },
        drawBack(c, f) { if (f.mf < 12) { c.globalAlpha = 0.3; } },
      },
      dspec: {
        anim: 'raise', T: 44, S: 12, E: 18,
        ai: { kind: 'trap', range: [10, 30] },
        frame(f, M, mf) {
          if (mf !== 12) return;
          const x = f.x + f.F * 16, Pl = H.groundBelow(M, x, f.y - 6);
          if (!Pl) return;
          shoot(f, M, { kind: 'curse', x, y: Pl.y - 6, vx: 0, vy: 0, r: 4.5, life: 30, solid: false, pierce: 9, reflect: false, hit: { d: 6, stun: 40, a: 0, bk: 0, kg: 0, fx: 'dark' }, update(p) { if (p.t < 6) p.hit = null; else if (p.t === 6) p.hit = { d: 6, stun: 40, a: 0, bk: 0, kg: 0, fx: 'dark' }; }, drawFn(c, p) { const h = Math.min(16, p.t * 3); c.fillStyle = 'rgba(80,20,140,.6)'; c.fillRect(p.x - 3, Pl.y - h, 6, h); c.strokeStyle = '#c080ff'; c.lineWidth = 0.4; c.strokeRect(p.x - 3, Pl.y - h, 6, h); } });
          H.Audio.sfx('dark');
        },
      },
    },
  };

  // Variantes por pasión (para el modo Clásico)
  H.PASSIONS = [
    { id: 'gula', base: 'bruto', name: ['Demonio de la Gula', 'Demon of Gluttony'], skin: '#5a4a1a', eye: '#c8ff40', stage: 'galilea', line: ['«No sólo de pan vivirá el hombre»', '“Man shall not live by bread alone”'] },
    { id: 'lujuria', base: 'espectro', name: ['Demonio de la Lujuria', 'Demon of Lust'], skin: '#7a2a5a', eye: '#ff8ad0', stage: 'constantinopla', line: ['«Bienaventurados los de limpio corazón»', '“Blessed are the pure in heart”'] },
    { id: 'avaricia', base: 'diablillo', name: ['Demonio de la Avaricia', 'Demon of Greed'], skin: '#8a6a1a', eye: '#fff07a', stage: 'catacumbas', line: ['«Raíz de todos los males es el amor al dinero»', '“The love of money is the root of all evil”'] },
    { id: 'ira', base: 'bruto', name: ['Demonio de la Ira', 'Demon of Wrath'], skin: '#8a1a10', eye: '#ffb020', stage: 'roma', line: ['«Airaos, pero no pequéis»', '“Be angry, and do not sin”'] },
    { id: 'tristeza', base: 'espectro', name: ['Demonio de la Tristeza', 'Demon of Despair'], skin: '#2a3a5a', eye: '#a0c8ff', stage: 'celestial', line: ['«Bienaventurados los que lloran, porque serán consolados»', '“Blessed are those who mourn, for they shall be comforted”'] },
    { id: 'acedia', base: 'diablillo', name: ['Demonio de la Acedia', 'Demon of Sloth'], skin: '#4a4a52', eye: '#d0d0d0', stage: 'monasterio', line: ['«Velad y orad»', '“Watch and pray”'] },
    { id: 'vanagloria', base: 'espectro', name: ['Demonio de la Vanagloria', 'Demon of Vainglory'], skin: '#5a2a7a', eye: '#ffd8ff', stage: 'roma', two: true, line: ['«No a nosotros, Señor, sino a tu nombre da gloria»', '“Not to us, O Lord, but to Your name give glory”'] },
    { id: 'soberbia', base: 'bruto', name: ['Demonio de la Soberbia', 'Demon of Pride'], skin: '#1a1218', eye: '#ffd84a', hornC: '#d9b44a', stage: 'juicio', boss: true, line: ['«Dios resiste a los soberbios y da gracia a los humildes»', '“God resists the proud, but gives grace to the humble”'] },
  ];
  H.passionApp = function (p) {
    const base = DM[p.base];
    return Object.assign({}, base.app, { skin: p.skin, eye: p.eye, leg: H.shade(p.skin, -0.2) }, p.hornC ? { hornC: p.hornC } : {}, p.boss ? { scale: 1.26 } : {});
  };
})();
