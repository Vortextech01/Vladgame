// Super Bible Bros — personajes I: Moisés, Elías, San Nicolás, San Pedro.
(function () {
  'use strict';
  const hb = H.hb, P = H.pose, TAU = Math.PI * 2;
  const CH = (H.CHARS = H.CHARS || {});
  const kf = (arr) => arr.map(([ph, o]) => [ph, P(o)]);
  H.kf = kf;
  const shoot = (H.shoot = function (f, M, o) { const p = new H.Proj(Object.assign({ owner: f, F: f.F }, o)); M.projs.push(p); return p; });
  const countProj = (H.countProj = (M, f, kind) => M.projs.filter((p) => p.owner === f && p.kind === kind && !p.dead).length);
  const hand = (H.handPos = (f, which) => { const q = f.pts[which || 'hF']; return [f.x + q[0], f.y + q[1]]; });
  // carga sostenida de un especial
  const holdCharge = (H.holdCharge = function (f, mf, at, max) {
    f.mvar.ch = f.mvar.ch || 0;
    // carga guardada (Juan): se suelta al instante; Escudo durante la carga la guarda
    if (f.def.storeCharge && mf === at) {
      if (f.storedCh > 0 && !f.mvar.ch) { f.mvar.ch = f.storedCh; f.storedCh = 0; return false; }
      if (f.held.shield && f.mvar.ch > 4) { f.storedCh = f.mvar.ch; f.M.fx.text(f.x, f.y - 20, H.L('Guardado', 'Stored'), '#8fd8ff', 3, 30); H.Audio.sfx('shield'); f.setState(f.ground ? 'idle' : 'air'); return true; }
    }
    if (mf === at && (f.held.special || (f.cpuHold && f.cpuHold > 0)) && f.mvar.ch < max) {
      f.mf = at - 1;
      f.mvar.ch++;
      if (f.cpuHold) f.cpuHold--;
      if (f.mvar.ch % 7 === 0) f.M.fx.spark(f.x + H.rand(-3, 3), f.y - H.rand(3, 12), '#fff0a0', 0.4);
      if (f.mvar.ch === max) H.Audio.sfx('chargeFull');
      return true;
    }
    return false;
  });
  const ground = (H.groundBelow = function (M, x, y) {
    let best = null;
    for (const P of M.stage.plats) if (x >= P.x1 && x <= P.x2 && P.y >= y - 0.5 && (!best || P.y < best.y)) best = P;
    return best;
  });
  const UP_RAISE = kf([[0, { fa1: 60, ba1: 60, t: 10 }], [1, { fa1: 175, fa2: 0, ba1: 168, ba2: 0, t: -6, h: -20, w: 0, fl1: 20, fl2: -40, bl1: -10, bl2: -30 }], [3, { fa1: 175, fa2: 0, ba1: 168, ba2: 0, t: -6, h: -20, w: 0, fl1: 10, fl2: -20, bl1: -10, bl2: -30 }]]);

  // ======================= MOISÉS =======================
  CH.moises = {
    id: 'moises',
    name: ['Moisés', 'Moses'],
    title: ['El legislador', 'The Lawgiver'],
    bio: ['Guió al pueblo de Dios fuera de la esclavitud: figura de Cristo, que nos libra del pecado. Su vara abre mares.', 'Led God\'s people out of slavery — a figure of Christ, who frees us from sin. His staff parts seas.'],
    app: { skin: '#c99a72', hair: '#ece8e0', hairStyle: 'long', beard: 'long', beardC: '#f1ede4', robe: '#8c2f2a', mantle: '#d9c8a8', robeLen: 0.95, belt: '#6a4a2a', sleeve: '#8c2f2a', longSleeve: true, halo: true, rays: true, wpn: 'staff', foot: '#6a4426' },
    alts: [{ robe: '#2a4a8c', sleeve: '#2a4a8c', mantle: '#e8e0c8' }, { robe: '#3a6a3a', sleeve: '#3a6a3a', mantle: '#c8b890' }],
    stats: { weight: 106, run: 1.75, dashInit: 1.9, air: 1.0, jumpV: 2.65, djumpV: 2.5, fall: 1.75 },
    style: 'staff', speed: 1.05, power: 1.08,
    specials: {
      nspec: {
        anim: 'cast', T: 36, S: 12, E: 14, iasa: 30, sfx: 'swing',
        ai: { kind: 'proj', range: [15, 90], dy: [-8, 4] },
        frame(f, M, mf) {
          if (mf !== 12) return;
          if (countProj(M, f, 'snake') > 0) { M.fx.spark(f.x + f.F * 6, f.y - 8, '#aaa', 0.5); return; }
          const h = hand(f);
          shoot(f, M, {
            kind: 'snake', x: h[0], y: h[1], vx: f.F * 1.3, vy: -0.6, grav: 0.12, r: 2.4, life: 150, rehit: 40, pierce: 2,
            hit: { d: 6, a: 55, bk: 40, kg: 60, fx: 'poison', poison: 120 },
            onGround(p, Pl) { p.y = Pl.y - 1; p.vy = 0; p.grav = 0; p.vx = p.F * 0.95; p.slither = Pl; },
            update(p, M) {
              if (p.slither && (p.x < p.slither.x1 || p.x > p.slither.x2)) { p.slither = null; p.grav = 0.12; }
              if (p.slither) p.y = p.slither.y - 1;
            },
            drawFn(c, p) {
              c.strokeStyle = '#1a2a10'; c.lineWidth = 1.5; c.lineCap = 'round';
              const seg = (w) => { c.beginPath(); for (let i = 0; i <= 8; i++) { const x = p.x - p.F * i * 0.9, y = p.y + Math.sin(p.t * 0.4 - i * 0.9) * 0.7 * (i / 8); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); };
              seg(); c.strokeStyle = '#6a8a2a'; c.lineWidth = 1.0; seg();
              c.fillStyle = '#7a9a32'; c.beginPath(); c.ellipse(p.x + p.F * 0.6, p.y - 0.2, 1.3, 0.85, 0, 0, TAU); c.fill();
              c.fillStyle = '#ffd030'; c.fillRect(p.x + p.F * 1.0 - 0.2, p.y - 0.6, 0.4, 0.4);
              if (p.t % 20 < 6) { c.strokeStyle = '#d02020'; c.lineWidth = 0.2; c.beginPath(); c.moveTo(p.x + p.F * 1.8, p.y); c.lineTo(p.x + p.F * 2.8, p.y - 0.3); c.stroke(); }
            },
          });
          H.Audio.sfx('swing');
        },
      },
      sspec: {
        anim: 'slam', T: 52, wpn: 'tablets', armor: [6, 18], armorK: 999, sfx: 'swingH',
        hits: [hb(19, 22, 'wT', 0, 0, 4.6, 18, 361, 42, 96, { fx: 'big' }), hb(19, 22, 'hF', 0, 0, 3.4, 15, 361, 40, 92)],
        ai: { kind: 'melee' },
        once: true,
        frame(f, M, mf) {
          if (mf === 1 && !f.ground) f.vy = Math.min(f.vy, -0.8);
          if (mf === 21 && f.ground) { M.fx.dust(f.x + f.F * 8, f.y, f.F, 1.6); H.Audio.sfx('rock'); M.shake(3); }
        },
      },
      uspec: {
        T: 54, S: 6, E: 32, ledge: 14, helpless: true, drift: 0.6, sfx: 'wind',
        pose: (f, mf) => H.animAt(UP_RAISE, mf, 6, 32, 54, {}),
        vel: [[6, 30, null, -2.25]],
        hits: [hb(6, 30, 'body', 0, 4, 5, 2, 85, 30, 25, { rehit: 6, fx: 'light' }), hb(31, 33, 'body', 0, 0, 5.5, 6, 80, 55, 100, { fx: 'fire', g: 1 })],
        ai: { kind: 'recover', up: 62, side: 16 },
        frame(f, M, mf) { if (mf > 4 && mf < 34 && mf % 3 === 0) M.fx.add({ k: 'puff', x: f.x + H.rand(-3, 3), y: f.y + 2, vx: 0, vy: 0.4, life: 26, max: 26, r: 2.4, c: '#efe8dc' }); },
        drawBack(c, f) {
          if (f.mf < 4 || f.mf > 36) return;
          const a = Math.min(1, (36 - f.mf) / 8);
          const g = c.createLinearGradient(f.x, f.y - 16, f.x, f.y + 30);
          g.addColorStop(0, 'rgba(255,250,235,0)'); g.addColorStop(0.3, 'rgba(250,245,230,' + 0.8 * a + ')'); g.addColorStop(1, 'rgba(255,190,90,0)');
          c.fillStyle = g;
          c.beginPath(); c.moveTo(f.x - 6, f.y - 16); c.lineTo(f.x + 6, f.y - 16); c.lineTo(f.x + 4, f.y + 30); c.lineTo(f.x - 4, f.y + 30); c.fill();
          c.fillStyle = 'rgba(255,170,60,' + 0.5 * a + ')';
          c.beginPath(); c.ellipse(f.x, f.y + 4, 1.6 + Math.sin(f.t) * 0.4, 8, 0, 0, TAU); c.fill();
        },
      },
      dspec: {
        anim: 'slam', T: 50, sfx: 'swingH',
        hits: [hb(16, 18, 'wT', 0, 0, 3.4, 9, 270, 25, 80)],
        ai: { kind: 'trap', range: [10, 26] },
        frame(f, M, mf) {
          if (!f.ground && mf > 14 && mf < 40) f.vy = Math.max(f.vy, 2.6);
          if (mf === 17 && f.ground) spawnGeyser(f, M, f.x + f.F * 17, f.y);
        },
        land(f, M) { if (f.mf >= 12) { spawnGeyser(f, M, f.x + f.F * 8, f.y); f.setState('land'); f.lag = 14; return true; } },
      },
    },
    ultra: {
      name: ['¡El Mar se Abre!', 'The Sea Parts!'],
      line: ['«¡Contemplad el poder de Dios!»', '“Behold the power of God!”'],
      T: 200, lineT: 110,
      hit: { d: 32, a: 48, bk: 72, kg: 88 },
      fx: 'water',
      cam(U, M) { return { x: 0, y: -40, z: 2.7 }; },
      start(U, f, M) { U.data.vs = U.victims.map((v) => ({ v, x: v.x, y: v.y })); H.Audio.sfx('water'); },
      update(U, f, M, t) {
        f.ultraPose = () => P({ fa1: 178, fa2: 0, ba1: 150, ba2: 10, t: -10, h: -25, w: 0 });
        const B = M.stage.blast;
        if (t === 60 || t === 90) { H.Audio.sfx('water'); M.shake(6); }
        for (const o of U.data.vs) {
          const v = o.v;
          if (t > 60 && t < 150) {
            const k = (t - 60) / 90;
            v.y = o.y - Math.sin(k * Math.PI) * 30 - k * 10;
            v.x = o.x + Math.sin(t * 0.2 + o.x) * 6;
            v.F = t % 16 < 8 ? 1 : -1;
            if (t % 10 === 0) { v.addDamage(2); v.flash = 3; M.fx.hitSpark(v.x, v.y - 7, 3, 'water'); }
          }
        }
        void B;
      },
      draw(c, U, M, t) {
        // murallas de agua que se levantan y caen sobre el escenario
        const m = M.stage.main;
        const rise = Math.min(1, t / 50), fall = t > 60 ? Math.min(1, (t - 60) / 30) : 0, gone = t > 150 ? (t - 150) / 50 : 0;
        c.save();
        c.globalAlpha = (1 - gone) * (fall > 0 ? 1 - fall * 0.35 : 1);
        for (const side of [-1, 1]) {
          const ex = side < 0 ? m.x1 - 40 : m.x2 + 40;
          const front = H.lerp(ex, side * 6, fall);
          const top = -150 * rise;
          const g = c.createLinearGradient(front, 0, ex + side * 90, 0);
          g.addColorStop(0, '#5ac8ff'); g.addColorStop(0.15, '#1a7ab8'); g.addColorStop(1, '#063a62');
          c.fillStyle = g;
          c.beginPath();
          c.moveTo(ex + side * 200, 40);
          c.lineTo(front, 40);
          for (let y = 40; y >= top; y -= 6) c.lineTo(front + side * (Math.sin(y * 0.1 + t * 0.3) * 3 - (40 - y) * 0.25 * (1 - fall)), y);
          c.lineTo(ex + side * 200, top);
          c.closePath();
          c.fill();
          c.fillStyle = 'rgba(230,250,255,.85)';
          for (let y = 40; y >= top; y -= 8) { c.beginPath(); c.arc(front + side * (Math.sin(y * 0.1 + t * 0.3) * 3 - (40 - y) * 0.25 * (1 - fall)), y, 1.4, 0, TAU); c.fill(); }
        }
        if (fall >= 1 && t < 150) {
          c.fillStyle = 'rgba(30,120,190,.25)';
          c.fillRect(m.x1 - 200, -70 - Math.sin(t * 0.1) * 4, m.x2 - m.x1 + 400, 120);
        }
        c.restore();
      },
      drawScreen(c, U, M, t) { if (t > 55 && t < 70) { c.fillStyle = 'rgba(200,240,255,' + (1 - Math.abs(t - 62) / 8) * 0.6 + ')'; c.fillRect(0, 0, H.W, H.HT); } },
    },
  };
  function spawnGeyser(f, M, x, y) {
    const Pl = ground(M, x, y - 4);
    if (!Pl) return;
    H.Audio.sfx('water');
    shoot(f, M, {
      kind: 'geyser', x, y: Pl.y - 6, vx: 0, vy: 0, r: 5, life: 34, solid: false, pierce: 9, reflect: false,
      hit: null,
      update(p) { if (p.t === 5) p.hit = { d: 12, a: 88, bk: 55, kg: 86, fx: 'water' }; if (p.t > 22) p.hit = null; p.y = Pl.y - 6 - Math.min(10, p.t * 1.5); p.r = 5 + Math.min(4, p.t * 0.4); },
      drawFn(c, p) {
        const h = Math.min(32, p.t * 4) * (p.t > 26 ? (34 - p.t) / 8 : 1);
        const g = c.createLinearGradient(0, Pl.y - h, 0, Pl.y);
        g.addColorStop(0, 'rgba(200,240,255,.95)'); g.addColorStop(1, 'rgba(40,140,220,.9)');
        c.fillStyle = g;
        c.beginPath(); c.moveTo(p.x - 3, Pl.y); c.quadraticCurveTo(p.x - 4 + Math.sin(p.t) * 1, Pl.y - h * 0.6, p.x - 1.5, Pl.y - h); c.lineTo(p.x + 1.5, Pl.y - h); c.quadraticCurveTo(p.x + 4, Pl.y - h * 0.6, p.x + 3, Pl.y); c.fill();
        c.fillStyle = 'rgba(220,248,255,.9)';
        for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(p.x + Math.sin(p.t * 0.7 + i * 2) * 3, Pl.y - h - 1 + i, 1.2, 0, TAU); c.fill(); }
      },
    });
  }

  // ======================= ELÍAS =======================
  CH.elias = {
    id: 'elias',
    name: ['Elías', 'Elijah'],
    title: ['El profeta de fuego', 'The Prophet of Fire'],
    bio: ['Hizo bajar fuego del cielo en el Carmelo y subió al cielo en un carro de fuego.', 'Called down fire on Carmel and rose to heaven in a chariot of fire.'],
    app: { skin: '#b98a64', hair: '#8a7c70', hairStyle: 'wild', beard: 'wild', beardC: '#7f7266', robe: '#7a5a3a', mantle: '#4e3620', robeLen: 0.85, belt: '#2a1a0e', sleeve: '#7a5a3a', longSleeve: false, halo: true, foot: '#5a3a22' },
    alts: [{ robe: '#6a3a2a', mantle: '#3a2a1a' }, { robe: '#5a5a6a', mantle: '#2a2a3a' }],
    stats: { weight: 96, run: 1.85, air: 1.15, djumpV: 2.7 },
    style: 'fist', speed: 1, power: 1,
    normals: {
      fsmash: { anim: 'smashPunch', T: 50, charge: 10, hits: [hb(15, 17, 'hF', 0.8, 0, 3.8, 16, 361, 32, 100, { fx: 'fire', burn: 90 }), hb(15, 17, 'eF', 0, 0, 2.6, 13, 361, 30, 96, { fx: 'fire' })], sfx: 'swingH', drawFront: fireFist },
      usmash: { anim: 'clap', T: 46, charge: 7, hits: [hb(10, 14, 'hF', 0, -1, 4, 15, 88, 34, 100, { fx: 'fire', burn: 60 }), hb(10, 14, 'hB', 0, -1, 3.4, 14, 88, 34, 100, { fx: 'fire' })], sfx: 'swingH', drawFront: fireFist },
    },
    specials: {
      nspec: {
        T: 40, S: 8, E: 12, iasa: 34,
        pose: (f, mf) => H.animAt('point', mf, 8, 12, 40, {}),
        ai: { kind: 'proj', range: [18, 80], dy: [-30, 10], charge: 40 },
        frame(f, M, mf) {
          if (holdCharge(f, mf, 8, 60)) return;
          if (mf === 9) {
            const ch = f.mvar.ch || 0;
            const tx = f.x + f.F * (18 + ch * 1.0);
            const Pl = ground(M, tx, f.y - 30);
            const ty = Pl ? Pl.y : f.y + 20;
            const d = 9 + ch * 0.12;
            shoot(f, M, {
              kind: 'fire', x: tx, y: Math.min(ty, f.y) - 90, vx: 0, vy: 5.5, r: 2.5, life: 60, solid: false, reflect: false, ty,
              hit: { d, a: 80, bk: 40, kg: 88, fx: 'fire', burn: 90 },
              update(p, M) {
                if (!p.boom && p.y >= p.ty - 1) { p.boom = 1; p.vy = 0; p.y = p.ty - 3; p.r = 6; p.life = 10; p.pierce = 9; H.Audio.sfx('fire'); M.fx.burst(p.x, p.ty - 2, '#ff9a3a', 1); M.shake(2); }
                if (!p.boom && p.t % 2 === 0) M.fx.ember(p.x, p.y - 3);
              },
              drawFn(c, p) {
                if (p.boom) {
                  const k = p.life / 10;
                  const g = c.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, 9);
                  g.addColorStop(0, 'rgba(255,255,220,' + k + ')'); g.addColorStop(0.4, 'rgba(255,170,60,' + k + ')'); g.addColorStop(1, 'rgba(255,60,20,0)');
                  c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, 9, 0, TAU); c.fill();
                  return;
                }
                const g = c.createLinearGradient(p.x, p.y - 26, p.x, p.y);
                g.addColorStop(0, 'rgba(255,120,40,0)'); g.addColorStop(1, 'rgba(255,230,150,1)');
                c.fillStyle = g;
                c.beginPath(); c.moveTo(p.x - 1.6, p.y - 26); c.lineTo(p.x + 1.6, p.y - 26); c.lineTo(p.x + 2.4, p.y); c.lineTo(p.x - 2.4, p.y); c.fill();
                c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(p.x, p.y, 2.2, 0, TAU); c.fill();
              },
            });
            H.Audio.sfx('light');
          }
        },
        drawFront(c, f, M) {
          if (f.mf !== 8 || !f.mvar.ch) return;
          const tx = f.x + f.F * (18 + f.mvar.ch), Pl = ground(M, tx, f.y - 30), ty = Pl ? Pl.y : f.y;
          c.strokeStyle = 'rgba(255,170,60,' + (0.5 + Math.sin(f.t * 0.5) * 0.3) + ')'; c.lineWidth = 0.5;
          c.beginPath(); c.ellipse(tx, ty, 5, 1.4, 0, 0, TAU); c.stroke();
        },
      },
      sspec: {
        anim: 'swingF', T: 38, S: 8, E: 12, reflect: [6, 16], reflectR: 9, once: true, wpn: null,
        hits: [hb(8, 11, 'hF', 1, 0, 4, 7, 361, 42, 60, { onHit: (a, v) => { v.F = -v.F; v.kbx = -v.kbx; } })],
        ai: { kind: 'reflect' },
        start(f) { if (!f.ground) f.vy = Math.min(f.vy, -0.9); },
        drawFront(c, f) {
          if (f.mf < 5 || f.mf > 18) return;
          const h = hand(f), k = (f.mf - 5) / 13;
          c.fillStyle = '#4e3620'; c.strokeStyle = '#170d14'; c.lineWidth = 0.35;
          c.beginPath(); c.moveTo(h[0], h[1]);
          c.quadraticCurveTo(h[0] + f.F * 6, h[1] - 6 + k * 8, h[0] + f.F * (8 - k * 4), h[1] + 4);
          c.quadraticCurveTo(h[0] + f.F * 3, h[1] + 3, h[0], h[1]);
          c.fill(); c.stroke();
        },
      },
      uspec: {
        T: 56, S: 4, E: 36, ledge: 10, helpless: true, drift: 0.95, sfx: 'wind',
        pose: (f, mf) => P({ fa1: 140 + Math.sin(mf * 0.8) * 30, fa2: 10, ba1: -140 - Math.sin(mf * 0.8) * 30, ba2: 10, t: 0, fl1: 30, fl2: -40, bl1: -20, bl2: -40, r: Math.sin(mf * 0.6) * 10 }),
        vel: [[4, 32, null, -2.15]],
        hits: [hb(4, 32, 'body', 0, 0, 6, 1.5, 90, 30, 20, { rehit: 5 }), hb(33, 36, 'body', 0, 0, 6.5, 5, 80, 60, 110, { g: 1 })],
        ai: { kind: 'recover', up: 64, side: 28 },
        drawBack(c, f) {
          if (f.mf > 40) return;
          c.strokeStyle = 'rgba(220,220,230,.55)'; c.lineWidth = 0.6;
          for (let i = 0; i < 6; i++) {
            const y = f.y + 4 - i * 4, w = 3 + i * 1.3;
            c.beginPath(); c.ellipse(f.x, y, w, 1.2, 0, (f.t * 0.5 + i) % TAU, ((f.t * 0.5 + i) % TAU) + 4.5); c.stroke();
          }
        },
      },
      dspec: {
        anim: 'cast', T: 40, S: 12, E: 14, iasa: 34,
        ai: { kind: 'proj', range: [15, 70], dy: [-14, 6] },
        frame(f, M, mf) {
          if (mf !== 12 || countProj(M, f, 'raven') >= 2) return;
          const h = hand(f);
          for (let i = 0; i < 2; i++) {
            shoot(f, M, {
              kind: 'raven', x: h[0], y: h[1] - i * 4, vx: f.F * (1.3 + i * 0.2), vy: 0, r: 2.2, life: 80, solid: false, pierce: 3, rehit: 12, ph: i * 2,
              hit: { d: 2.5, a: 45, bk: 25, kg: 30, fx: 'dark' },
              update(p) { p.vy = Math.sin(p.t * 0.15 + p.ph) * 0.6; },
              drawFn(c, p) {
                const fl = Math.sin(p.t * 0.6) * 1.5;
                c.fillStyle = '#141018';
                c.beginPath(); c.ellipse(p.x, p.y, 1.8, 0.9, 0, 0, TAU); c.fill();
                c.beginPath(); c.moveTo(p.x - 0.5, p.y); c.lineTo(p.x - p.F * 1.2, p.y - 2.5 * fl); c.lineTo(p.x + p.F * 0.8, p.y); c.fill();
                c.fillStyle = '#e0a020'; c.beginPath(); c.moveTo(p.x + p.F * 1.6, p.y - 0.3); c.lineTo(p.x + p.F * 2.6, p.y); c.lineTo(p.x + p.F * 1.6, p.y + 0.3); c.fill();
              },
            });
          }
          H.Audio.sfx('wind');
        },
      },
    },
    ultra: {
      name: ['Carro de Fuego', 'Chariot of Fire'],
      line: ['«¡El Señor vive, y en su presencia estoy!»', '“As the Lord lives, before whom I stand!”'],
      T: 175, lineT: 100,
      hit: { d: 30, a: 72, bk: 75, kg: 86 },
      fx: 'fire',
      dir: (v, f) => f.mvarU || 1,
      cam(U, M) { return { x: 0, y: -50, z: 2.6 }; },
      start(U, f, M) {
        const B = M.stage.blast;
        U.data.dir = f.F;
        f.mvarU = f.F;
        U.data.sx = f.F > 0 ? M.stage.main.x1 - 80 : M.stage.main.x2 + 80;
        U.data.ox = f.x; U.data.oy = f.y;
        U.data.att = new Set();
        H.Audio.sfx('fire');
        void B;
      },
      update(U, f, M, t) {
        const d = U.data, dir = d.dir;
        let cx, cy;
        if (t < 80) { cx = d.sx + dir * t * 3.6; cy = -4; }
        else { cx = d.sx + dir * (80 * 3.6 + (t - 80) * 1.5); cy = -4 - Math.pow(t - 80, 1.6) * 0.5; }
        d.cx = cx; d.cy = cy;
        f.x = cx - dir * 6; f.y = cy - 3; f.F = dir; f.ground = null;
        f.ultraPose = () => P({ fa1: 120, fa2: 10, ba1: 100, ba2: 20, t: 10, fl1: 20, bl1: -10 });
        for (const v of U.victims) {
          if (!d.att.has(v) && Math.abs(v.x - cx) < 12 && t < 85) { d.att.add(v); v.addDamage(6); M.fx.hitSpark(v.x, v.y - 7, 8, 'fire'); H.Audio.sfx('hit', 1.2); }
          if (d.att.has(v) && t < 96) { v.x = cx + dir * 8; v.y = cy - 2; v.F = -dir; if (t % 12 === 0) { v.addDamage(1.5); M.fx.ember(v.x, v.y - 6); } }
        }
        if (t % 3 === 0) M.fx.ember(cx + H.rand(-10, 10), cy - H.rand(0, 8));
      },
      end(U, f, M) {
        const m = M.stage.main;
        f.x = H.clamp(U.data.ox, m.x1 + 12, m.x2 - 12); f.y = -45; f.ground = null; f.vx = f.vy = 0; f.kbx = f.kby = 0; f.jumps = f.st.jumps || 1;
        f.ultraPose = null;
      },
      draw(c, U, M, t) {
        const d = U.data;
        if (d.cx === undefined) return;
        const x = d.cx, y = d.cy, F = d.dir;
        c.save();
        c.translate(x, y);
        c.scale(F, 1);
        const glow = c.createRadialGradient(0, -6, 2, 0, -6, 30);
        glow.addColorStop(0, 'rgba(255,240,180,.7)'); glow.addColorStop(1, 'rgba(255,120,30,0)');
        c.fillStyle = glow; c.beginPath(); c.arc(0, -6, 30, 0, TAU); c.fill();
        // caballos de fuego
        for (let i = 0; i < 2; i++) {
          const hx = 16 + i * 5, gal = Math.sin(t * 0.6 + i) * 2;
          c.fillStyle = i ? '#ff7a2a' : '#ffb44a';
          c.beginPath(); c.ellipse(hx, -6 - i, 5, 2.4, 0, 0, TAU); c.fill();
          c.beginPath(); c.moveTo(hx + 3, -7 - i); c.lineTo(hx + 7, -12 - i); c.lineTo(hx + 8.5, -11 - i); c.lineTo(hx + 5, -6 - i); c.fill();
          c.strokeStyle = c.fillStyle; c.lineWidth = 0.9;
          c.beginPath(); c.moveTo(hx - 3, -5); c.lineTo(hx - 4 - gal, 0); c.moveTo(hx + 3, -5); c.lineTo(hx + 4 + gal, 0); c.stroke();
          for (let j = 0; j < 4; j++) { c.fillStyle = 'rgba(255,230,120,.8)'; c.beginPath(); c.arc(hx - 4 + j * 2, -9 - i - Math.random() * 2, 0.8, 0, TAU); c.fill(); }
        }
        // carro
        c.fillStyle = '#ffcc55'; c.strokeStyle = '#a0400a'; c.lineWidth = 0.4;
        c.beginPath(); c.moveTo(-6, -10); c.lineTo(8, -10); c.lineTo(6, -2); c.lineTo(-6, -2); c.closePath(); c.fill(); c.stroke();
        c.strokeStyle = '#ff8a2a'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(8, -6); c.lineTo(14, -6); c.stroke();
        c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(-1, -1, 3.4, 0, TAU); c.fill(); c.stroke();
        c.strokeStyle = '#c0601a'; for (let i = 0; i < 4; i++) { const a = t * 0.5 + i * 0.8; c.beginPath(); c.moveTo(-1, -1); c.lineTo(-1 + Math.cos(a) * 3.4, -1 + Math.sin(a) * 3.4); c.stroke(); }
        c.restore();
      },
    },
  };
  function fireFist(c, f) {
    if (f.mf < (f.move.S - 4) || f.mf > f.move.E + 4) return;
    const h = hand(f);
    const g = c.createRadialGradient(h[0], h[1], 0.3, h[0], h[1], 4);
    g.addColorStop(0, 'rgba(255,250,200,.95)'); g.addColorStop(0.5, 'rgba(255,150,50,.7)'); g.addColorStop(1, 'rgba(255,60,20,0)');
    c.fillStyle = g; c.beginPath(); c.arc(h[0], h[1], 4, 0, TAU); c.fill();
  }

  // ======================= SAN NICOLÁS =======================
  CH.nicolas = {
    id: 'nicolas',
    name: ['San Nicolás', 'Saint Nicholas'],
    title: ['El obispo de Mira', 'Bishop of Myra'],
    bio: ['Defendió la fe en el Concilio de Nicea y repartía oro en secreto a los pobres.', 'Defended the faith at Nicaea and secretly gave gold to the poor.'],
    app: { skin: '#e0b08a', hair: '#f2f0ea', hairStyle: 'bald', beard: 'short', beardC: '#f4f2ec', robe: '#b2222e', robeLen: 0.95, sleeve: '#e9e1d0', longSleeve: true, omophorion: true, halo: true, trim: '#e0b84a', foot: '#3a2a20' },
    alts: [{ robe: '#2a5a9a', trim: '#e0b84a' }, { robe: '#e8e2d2', sleeve: '#c8b890', trim: '#c0302a' }],
    stats: { weight: 100, run: 1.85, air: 1.08 },
    style: 'slap', speed: 1, power: 1,
    specials: {
      nspec: {
        anim: 'cast', T: 32, S: 10, E: 12, iasa: 26,
        ai: { kind: 'proj', range: [15, 70], dy: [-16, 6] },
        frame(f, M, mf) {
          if (mf !== 10 || countProj(M, f, 'gold') >= 3) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'gold', x: h[0], y: h[1], vx: f.F * 1.5, vy: -1.7, grav: 0.09, r: 2.2, life: 110, bounce: 0.5, softHit: true,
            hit: { d: 6, a: 45, bk: 35, kg: 60, fx: 'gold' },
            onHit() { H.Audio.sfx('coin'); },
            drawFn(c, p) {
              c.save(); c.translate(p.x, p.y); c.rotate(p.t * 0.2 * p.F);
              c.fillStyle = '#c9932a'; c.strokeStyle = '#5a3a10'; c.lineWidth = 0.3;
              c.beginPath(); c.ellipse(0, 0.4, 1.9, 1.6, 0, 0, TAU); c.fill(); c.stroke();
              c.beginPath(); c.moveTo(-0.8, -1); c.lineTo(0.8, -1); c.lineTo(0.5, -1.8); c.lineTo(-0.5, -1.8); c.fill(); c.stroke();
              c.fillStyle = '#ffe680'; c.font = '1.8px serif'; c.textAlign = 'center'; c.fillText('✦', 0, 1.1);
              c.restore();
            },
          });
          H.Audio.sfx('coin');
        },
      },
      sspec: {
        anim: 'bigSlap', T: 44, S: 10, E: 14, once: true, sfx: 'swingH',
        vel: [[4, 14, 2.6, null]],
        hits: [hb(10, 14, 'hF', 0.8, 0, 4, 13, 361, 46, 92, { fx: 'slap', lag: 1.3 })],
        ai: { kind: 'dash', range: [8, 40] },
        start(f) { if (!f.ground) { f.vy = -0.5; } },
        frame(f, M, mf) { if (!f.ground && mf <= 14) f.vy = Math.min(f.vy, 0.2); if (mf === 12) H.Audio.sfx('swingH'); },
        hit(f, v, h, M) { M.fx.text(v.x, v.y - 18, H.pick(['¡Bofetada!', '¡Por Nicea!']), '#ffd0dc', 5, 40); },
      },
      uspec: {
        anim: 'uppercut', T: 50, S: 4, E: 16, ledge: 8, helpless: true, drift: 0.7,
        vel: [[4, 16, 0.5, -3.1]],
        hits: [hb(4, 7, 'hF', 0, 0, 3.8, 12, 80, 50, 96, { fx: 'slap' }), hb(8, 16, 'hF', 0, 0, 3, 5, 80, 40, 60, { g: 1 })],
        ai: { kind: 'recover', up: 52, side: 18 },
        sfx: 'swingH',
      },
      dspec: {
        anim: 'counter', T: 38, S: 5, E: 22, counter: [5, 22],
        ai: { kind: 'counter' },
        onCounter(me, att, h, M, proj) {
          me.F = H.sign((proj ? proj.x : att.x) - me.x) || me.F;
          if (proj) proj.kill(M);
          if (att && !proj) att.freeze = 22;
          me.startMove('counterSlap');
          me.intang = 18;
          M.fx.ring(me.x, me.y - 7, '#fff3c0', 8);
          M.fx.text(me.x, me.y - 20, '¡Homoúsios!', '#fff3c0', 5, 50);
          H.Audio.sfx('counter');
          M.slow = Math.max(M.slow, 10);
        },
      },
      counterSlap: { anim: 'bigSlap', T: 34, hits: [hb(6, 9, 'hF', 1, 0, 5, 14, 361, 62, 82, { fx: 'slap', lag: 1.4 })], vel: [[1, 8, 1.4, null]], sfx: 'swingH' },
    },
    ultra: {
      name: ['Concilio de Nicea', 'Council of Nicaea'],
      line: ['«¡Creo en un solo Dios!»', '“I believe in one God!”'],
      T: 160, lineT: 90,
      hit: { d: 16, a: 40, bk: 85, kg: 95 },
      fx: 'slap',
      catch(f, M) {
        const es = M.enemies(f).filter((o) => o.state !== 'respawn');
        es.sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x));
        const t = es[0];
        if (!t || Math.abs(t.x - f.x) > 80 || Math.abs(t.y - f.y) > 45) return [];
        return es.filter((o) => Math.abs(o.x - t.x) < 18 && Math.abs(o.y - t.y) < 18);
      },
      cam(U, M) { const v = U.victims[0] || U.f; return { x: (v.x + U.f.x) / 2, y: U.f.y - 14, z: 5.6 }; },
      start(U, f, M) { if (U.victims[0]) U.data.tx = U.victims[0].x - (H.sign(U.victims[0].x - f.x) || f.F) * 7; },
      update(U, f, M, t) {
        const v = U.victims[0];
        if (!v) { f.ultraPose = () => P({ fa1: 160, ba1: 150 }); return; }
        if (t < 14) { f.x = H.lerp(f.x, U.data.tx, 0.3); f.F = H.sign(v.x - f.x) || f.F; }
        const ph = t % 7;
        f.ultraPose = () => H.animAt(ph < 3 ? 'slap' : 'backhand', ph * 3, 6, 9, 20, {});
        if (t >= 14 && t < 140 && ph === 4) {
          for (const o of U.victims) { o.addDamage(1.2); o.flash = 3; o.F = -o.F; o.x += (Math.random() - 0.5) * 0.6; f.stats.dealt += 1.2; }
          M.fx.hitSpark(v.x, v.y - 9, 4, 'slap');
          H.Audio.sfx('slap');
          if (t % 21 === 4) M.fx.text(v.x + H.rand(-6, 6), v.y - 20, H.pick(['¡PLAF!', '¡ZAS!', 'Homoúsios', '¡PAF!']), '#ffd0dc', 4, 30);
        }
        if (t === 148) { f.ultraPose = () => H.animAt('bigSlap', 10, 10, 12, 30, {}); H.Audio.sfx('slap'); M.shake(8); }
      },
      drawBack(c, U, M, t) {
        // columnas y obispos del concilio
        const f = U.f, a = Math.min(1, t / 12) * 0.85;
        c.save();
        c.globalAlpha = a;
        c.fillStyle = 'rgba(30,20,40,.6)';
        c.fillRect(f.x - 80, f.y - 70, 160, 72);
        for (let i = -3; i <= 3; i++) {
          const x = f.x + i * 22;
          c.fillStyle = '#d8ccb4'; c.fillRect(x - 2.5, f.y - 60, 5, 60);
          c.fillStyle = '#efe4cc'; c.fillRect(x - 3.5, f.y - 62, 7, 3);
        }
        c.fillStyle = 'rgba(120,30,40,.8)';
        for (let i = -4; i <= 4; i++) { const x = f.x + i * 16 + 8; c.beginPath(); c.arc(x, f.y - 22, 2.2, 0, TAU); c.fill(); c.fillRect(x - 2.6, f.y - 20, 5.2, 10); }
        c.restore();
      },
    },
  };

  // ======================= SAN PEDRO =======================
  CH.pedro = {
    id: 'pedro',
    name: ['San Pedro', 'Saint Peter'],
    title: ['El pescador de hombres', 'Fisher of Men'],
    bio: ['Pescador de Galilea, corifeo de los apóstoles. Confesó: «Tú eres el Cristo, el Hijo del Dios viviente», y sobre esa fe, cuya roca es Cristo, se edifica la Iglesia.', 'A Galilean fisherman, chief of the apostles. He confessed: “You are the Christ, the Son of the living God,” and upon that faith, whose rock is Christ, the Church is built.'],
    app: { skin: '#c9946a', hair: '#cfcac2', hairStyle: 'curly', beard: 'short', beardC: '#d2cdc5', robe: '#2f5f9a', mantle: '#d9a63a', robeLen: 0.9, sleeve: '#2f5f9a', longSleeve: true, halo: true, wpn: 'keys', foot: '#5a3a22' },
    alts: [{ robe: '#7a2a2a', mantle: '#d9c8a0', sleeve: '#7a2a2a' }, { robe: '#3a6a5a', mantle: '#c99a3a', sleeve: '#3a6a5a' }],
    stats: { weight: 104, run: 1.8, air: 1.05 },
    style: 'fist', speed: 1, power: 1.05,
    normals: {
      fsmash: { anim: 'swingOver', T: 54, charge: 12, wpn: 'oar', hits: [hb(17, 19, 'wT', 0, 0, 4, 18, 361, 34, 100, { fx: 'big' }), hb(17, 19, 'wM', 0, 0, 3, 15, 361, 32, 96)], sfx: 'swingH' },
      usmash: { anim: 'swingUp', T: 48, charge: 8, wpn: 'oar', hits: [hb(11, 16, 'wT', 0, 0, 4, 16, 90, 35, 100, { fx: 'big' }), hb(11, 16, 'wM', 0, 0, 3, 14, 94, 34, 98)], sfx: 'swingH' },
      dsmash: { anim: 'sweep2', T: 50, charge: 5, wpn: 'oar', hits: [hb(8, 10, 'wT', 0, 0, 3.6, 14, 28, 30, 96, { fx: 'big' }), hb(14, 16, 'wT', 0, 0, 3.6, 13, 28, 30, 96, { g: 1 })], sfx: 'swingH' },
    },
    specials: {
      nspec: {
        anim: 'cast', T: 40, S: 12, E: 14, iasa: 36,
        ai: { kind: 'proj', range: [12, 55], dy: [-10, 6] },
        frame(f, M, mf) {
          if (mf !== 12 || countProj(M, f, 'net') >= 1) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'net', x: h[0], y: h[1], vx: f.F * 1.7, vy: -0.5, grav: 0.05, r: 4, life: 36,
            hit: { d: 4, stun: 44, a: 0, bk: 0, kg: 0, fx: 'hit' },
            onHit(p, v) { v.netT = 50; },
            drawFn(c, p) {
              const s = 1 + Math.min(1, p.t / 10) * 1.4;
              c.strokeStyle = 'rgba(230,220,190,.9)'; c.lineWidth = 0.2;
              for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(p.x + i * s, p.y - 2.5 * s); c.lineTo(p.x + i * s * 0.8, p.y + 2.5 * s); c.stroke(); c.beginPath(); c.moveTo(p.x - 2.5 * s, p.y + i * s); c.lineTo(p.x + 2.5 * s, p.y + i * s * 0.8); c.stroke(); }
              c.fillStyle = '#7a6a5a'; for (const [dx, dy] of [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]]) { c.beginPath(); c.arc(p.x + dx * s, p.y + dy * s, 0.5, 0, TAU); c.fill(); }
            },
          });
          H.Audio.sfx('throw');
        },
      },
      sspec: {
        anim: 'thrust', T: 38, S: 8, E: 11, once: true, wpn: 'sword', sfx: 'swing',
        vel: [[3, 10, 2.2, null]],
        hits: [hb(8, 11, 'wT', 0, 0, 3.4, 11, 40, 45, 88), hb(8, 11, 'wM', 0, 0, 2.8, 9, 40, 42, 84)],
        ai: { kind: 'dash', range: [6, 30] },
        frame(f) { if (!f.ground && f.mf <= 11) f.vy = Math.min(f.vy, 0.3); },
      },
      uspec: {
        T: 48, S: 3, E: 21, ledge: 6, helpless: true, drift: 0.75, sfx: 'swing',
        pose: (f, mf) => P({ fa1: 170 + Math.sin(mf * 0.9) * 25, fa2: 0, ba1: 120, ba2: 30, t: -6, fl1: 40, fl2: -80, bl1: -10, bl2: -40, w: mf * 40 }),
        vel: [[3, 18, null, -2.9]],
        hits: [hb(3, 18, 'hF', 0, -1, 3.6, 2, 85, 30, 20, { rehit: 4, fx: 'gold' }), hb(19, 21, 'hF', 0, -1, 4.2, 6, 75, 58, 105, { g: 1, fx: 'gold' })],
        ai: { kind: 'recover', up: 56, side: 16 },
        drawFront(c, f) { if (f.mf < 20) { const h = hand(f); c.strokeStyle = 'rgba(255,230,120,.6)'; c.lineWidth = 0.5; c.beginPath(); c.arc(h[0], h[1], 3.5, f.t, f.t + 4); c.stroke(); } },
      },
      dspec: {
        anim: 'slam', T: 48, S: 14, E: 16, sfx: 'swingH',
        hits: [hb(14, 22, 'fF', 0, 0.5, 3.2, 10, 270, 25, 85, { fx: 'big' })],
        ai: { kind: 'trap', range: [6, 22] },
        frame(f, M, mf) {
          if (!f.ground && mf > 10 && mf < 40) f.vy = Math.max(f.vy, 3);
          if (mf === 15 && f.ground) spawnRock(f, M, f.x + f.F * 10, f.y);
        },
        land(f, M) { if (f.mf >= 10) { spawnRock(f, M, f.x + f.F * 6, f.y); f.setState('land'); f.lag = 16; return true; } },
      },
    },
    ultra: {
      name: ['La Pesca Milagrosa', 'The Miraculous Catch'],
      line: ['«Echad la red a la derecha de la barca»', '“Cast the net on the right side of the boat”'],
      T: 190, lineT: 90,
      hit: { d: 22, a: 85, bk: 80, kg: 90 },
      fx: 'water',
      cam() { return { x: 0, y: -50, z: 2.8 }; },
      start(U, f, M) { U.data.vs = U.victims.map((v) => ({ v, x: v.x, y: v.y })); U.data.fish = 0; H.Audio.sfx('water'); },
      update(U, f, M, t) {
        f.ultraPose = () => (t < 40 ? H.animAt('cast', t, 20, 24, 40, {}) : H.animAt('throwU', Math.min(30, t - 40), 10, 14, 30, {}));
        const cy = t < 40 ? -140 + t * 3.2 : t < 70 ? -12 : -12 - (t - 70) * 0.9;
        U.data.ny = cy;
        for (const o of U.data.vs) {
          const v = o.v;
          if (t >= 40) {
            const k = Math.min(1, (t - 40) / 30);
            v.x = H.lerp(o.x, o.x * 0.25, k) + Math.sin(t * 0.3 + o.x) * 1.5;
            v.y = Math.min(o.y, cy + 4);
            if (t > 70 && t < 170 && t % 8 === 0) { v.addDamage(2); v.flash = 3; f.stats.dealt += 2; M.fx.hitSpark(v.x + H.rand(-3, 3), v.y - 7, 3, 'water'); U.data.fish = Math.min(153, U.data.fish + 13); }
          }
        }
        if (t > 70 && t % 4 === 0) M.fx.add({ k: 'dot', x: H.rand(-50, 50), y: cy + H.rand(-6, 6), vx: H.rand(-1, 1), vy: -H.rand(0.5, 1.5), g: 0.08, life: 30, max: 30, r: 1.2, c: H.pick(['#c0d8e8', '#8ab0c8', '#e0e8f0']) });
        if (t === 175) { U.data.fish = 153; M.shake(8); H.Audio.sfx('water'); }
      },
      draw(c, U, M, t) {
        const y = U.data.ny;
        if (y === undefined) return;
        c.save();
        c.strokeStyle = 'rgba(230,215,180,.85)'; c.lineWidth = 0.4;
        const w = 70;
        for (let i = -w; i <= w; i += 4) { c.beginPath(); c.moveTo(i, y - 16); c.quadraticCurveTo(i * 0.9, y, i * 0.6, y + 10); c.stroke(); }
        for (let j = 0; j < 7; j++) { c.beginPath(); c.moveTo(-w + j * 2, y - 16 + j * 4); c.quadraticCurveTo(0, y + j * 3, w - j * 2, y - 16 + j * 4); c.stroke(); }
        c.strokeStyle = '#7a5a3a'; c.lineWidth = 0.8;
        c.beginPath(); c.moveTo(-w, y - 16); c.lineTo(w, y - 16); c.stroke();
        c.restore();
      },
      drawScreen(c, U, M, t) {
        if (t > 70) H.txt(c, '🐟 ' + (U.data.fish || 0), H.W / 2, H.HT - 150, 40, '#cfe8ff', 'center');
      },
    },
  };
  function spawnRock(f, M, x, y) {
    const Pl = ground(M, x, y - 4);
    if (!Pl || x < Pl.x1 + 2 || x > Pl.x2 - 2) return;
    for (const p of M.projs) if (p.owner === f && p.kind === 'rock') p.life = Math.min(p.life, 10);
    H.Audio.sfx('rock');
    M.shake(3);
    shoot(f, M, {
      kind: 'rock', x, y: Pl.y - 5, vx: 0, vy: 0, r: 4.5, life: 110, solid: false, pierce: 9, reflect: false, back: false,
      hit: { d: 11, a: 85, bk: 50, kg: 90, fx: 'big' },
      update(p, M) {
        if (p.t > 10) p.hit = null;
        p.y = Pl.y - Math.min(9, p.t * 1.4);
        // bloquea proyectiles enemigos
        for (const q of M.projs) if (q !== p && q.owner !== p.owner && !q.dead && Math.abs(q.x - p.x) < 4 + q.r && q.y > Pl.y - 13 && q.y < Pl.y) { q.kill(M); M.fx.spark(q.x, q.y, '#ddd', 0.6); }
      },
      onDie(p, M) { M.fx.dust(p.x, Pl.y, 0, 1.2); },
      drawFn(c, p) {
        const h = Math.min(13, p.t * 2) * (p.life < 10 ? p.life / 10 : 1);
        c.fillStyle = '#8a7a6a'; c.strokeStyle = '#3a2a22'; c.lineWidth = 0.4;
        c.beginPath(); c.moveTo(p.x - 3.5, Pl.y); c.lineTo(p.x - 3, Pl.y - h * 0.8); c.lineTo(p.x - 1, Pl.y - h); c.lineTo(p.x + 2.5, Pl.y - h * 0.9); c.lineTo(p.x + 3.5, Pl.y); c.closePath(); c.fill(); c.stroke();
        c.strokeStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.moveTo(p.x - 1, Pl.y - h * 0.7); c.lineTo(p.x + 1, Pl.y - h * 0.4); c.stroke();
      },
    });
  }
})();
