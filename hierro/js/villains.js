// Super Bible Bros — villanos del modo historia (sólo CPU). Todos llevan la «sombra del Dragón»:
// Goliat de Gat, Saulo el perseguidor, Arrio el hereje, Nerón el césar y el gran Dragón rojo (Ap 12).
(function () {
  'use strict';
  const hb = H.hb, P = H.pose, TAU = Math.PI * 2, clamp = H.clamp, sign = H.sign;
  const shoot = H.shoot, countProj = H.countProj, hand = H.handPos, holdCharge = H.holdCharge, ground = H.groundBelow;
  const { glow, strike, foes, nearest, sfx } = H.K7;
  const VI = (H.VILLAINS = {});

  // ---------- la sombra del Dragón (aura común) ----------
  function shadowUnder(g, f, M, col) {
    const sc = f.app.scale || 1, t = f.t;
    col = col || '#5a1a8a';
    for (let i = 0; i < 5; i++) {
      const ph = (t * 0.035 + i * 0.21) % 1, x = f.x + Math.sin(i * 2.3 + t * 0.05) * 4 * sc, y = f.y - 2 * sc - ph * 18 * sc, r = (3.4 - ph * 2.2) * sc;
      g.globalAlpha = 0.28 * (1 - ph); g.fillStyle = i % 2 ? '#140818' : col;
      g.beginPath(); g.ellipse(x, y, r, r * 1.4, 0, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  }
  function shadowTick(f, M) {
    if (f.t % 7 === 0 && f.state !== 'respawn') M.fx.add({ k: 'dot', x: f.x + H.rand(-4, 4) * (f.app.scale || 1), y: f.y - H.rand(2, 16) * (f.app.scale || 1), vx: 0, vy: -0.35, life: 22, max: 22, r: 0.8, c: '#3a1050' });
  }
  const line = (c, x0, y0, x1, y1, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  // onda que corre por el suelo
  function groundWave(f, M, dir, o) {
    const q = ground(M, f.x, f.y - 2);
    if (!q) return;
    shoot(f, M, {
      kind: o.kind || 'onda', x: f.x + dir * 4, y: q.y - 2, vx: dir * (o.v || 1.8), vy: 0, r: o.r || 3, life: o.life || 40, solid: false, F: dir, reflect: false,
      hit: o.hit,
      update(p, M) { const g2 = ground(M, p.x, p.y - 2); if (!g2 || Math.abs(g2.y - q.y) > 3) p.kill(M, true); if (o.upd) o.upd(p, M); },
      drawFn: o.draw,
    });
  }

  // =====================================================================
  // GOLIAT DE GAT (1 Sam 17) — un gigante con casco y cota de bronce, lanza «como rodillo de telar».
  // Pesado y lento; las piedras (proyectiles) le hacen daño de más: su frente está descubierta.
  // =====================================================================
  VI.goliat = {
    id: 'goliat', demon: true, villain: true,
    name: ['Goliat de Gat', 'Goliath of Gath'], short: ['Goliat', 'Goliath'],
    title: ['El campeón de los filisteos', 'Champion of the Philistines'],
    app: { skin: '#b07850', hair: '#1a120a', hairStyle: 'short', beard: 'pointed', beardC: '#1a120a', helmet: '#b8862e', crest: '#8a1a10', robe: '#5a2a1a', armor: '#a8782a', mail: true, robeLen: 0.5, belt: '#3a2410', sleeve: '#b07850', longSleeve: false, leg: '#b07850', boots: '#a8782a', foot: '#3a2410', bulk: 1.35, limbK: 1.3, scale: 1.55, wpn: 'lance', pauldron: '#a8782a' },
    stats: { weight: 150, walk: 0.9, run: 1.5, dashInit: 1.65, air: 0.82, jumpV: 2.55, djumpV: 2.25, grav: 0.11, fall: 2.0, ff: 2.9, grabDist: 8.5 },
    style: 'staff', speed: 1.18, power: 1.22,
    takeMul: (v, h, proj) => (proj ? (proj.kind === 'stone' ? 1.7 : 1.3) : 1),
    tick(f, M) { shadowTick(f, M); f.armor = Math.max(f.armor || 0, f.state === 'attack' ? 6 : 0); },
    drawUnder: (g, f, M) => shadowUnder(g, f, M, '#6a2a1a'),
    specials: {
      // la jabalina de bronce que llevaba entre los hombros (17:6)
      nspec: {
        anim: 'throwF', T: 40, S: 14, E: 16, iasa: 34, wpn: null,
        ai: { kind: 'proj', range: [20, 110], dy: [-10, 8] },
        frame(f, M, mf) {
          if (mf !== 15 || countProj(M, f, 'jabalina') >= 1) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'jabalina', x: h[0], y: h[1] - 2, vx: f.F * 2.9, vy: -0.55, grav: 0.035, r: 2, life: 90,
            hit: { d: 11, a: 40, bk: 40, kg: 78, fx: 'big' },
            drawFn(c, p) { const a = Math.atan2(p.vy, p.vx), dx = Math.cos(a), dy = Math.sin(a); line(c, p.x - dx * 9, p.y - dy * 9, p.x + dx * 3, p.y + dy * 3, '#6a4426', 0.8); c.fillStyle = '#d0a040'; c.beginPath(); c.moveTo(p.x + dx * 5.5, p.y + dy * 5.5); c.lineTo(p.x + dx * 2.5 - dy * 1.1, p.y + dy * 2.5 + dx * 1.1); c.lineTo(p.x + dx * 2.5 + dy * 1.1, p.y + dy * 2.5 - dx * 1.1); c.fill(); },
          });
          sfx('swingH');
        },
      },
      // «el asta de su lanza era como un rodillo de telar» (17:7): embestida con armadura
      sspec: {
        anim: 'thrust', T: 50, S: 12, E: 22, once: true, wpn: 'lance', armor: [4, 22], armorK: 120,
        vel: [[10, 20, 2.3, null]],
        hits: [hb(12, 22, 'wT', 0, 0, 4.2, 16, 361, 44, 92, { fx: 'big' }), hb(12, 22, 'wM', 0, 0, 3.4, 12, 361, 40, 86)],
        ai: { kind: 'dash', range: [10, 44] },
        frame(f, M, mf) { if (!f.ground && mf < 22) f.vy = Math.min(f.vy, 0.3); if (mf === 12) M.fx.text(f.x, f.y - 34, H.L('¡Ja!', 'Ha!'), '#ffd0a0', 3, 24); },
        sfx: 'swingH',
      },
      // salto del gigante: sube con la lanza en alto
      uspec: {
        T: 50, S: 6, E: 20, ledge: 6, helpless: true, drift: 0.8, wpn: 'lance',
        pose: () => P({ fa1: 170, fa2: 0, w: 0, ba1: 150, t: -6, fl1: 40, fl2: -80, bl1: -20, bl2: -40 }),
        vel: [[6, 20, null, -3.2]],
        hits: [hb(6, 20, 'wT', 0, 0, 4, 10, 85, 50, 90, { fx: 'big' })],
        ai: { kind: 'recover', up: 62, side: 18 },
        sfx: 'swingH',
      },
      // pisotón que hace temblar el valle: ondas a los dos lados
      dspec: {
        anim: 'stomp', T: 52, S: 16, E: 18, armor: [4, 18], armorK: 999,
        hits: [hb(16, 18, 'fF', 4, 0, 6, 13, 80, 50, 88, { fx: 'big' }), hb(16, 18, 'fB', -4, 0, 6, 13, 80, 50, 88, { g: 1 })],
        ai: { kind: 'melee' },
        frame(f, M, mf) {
          if (!f.ground && mf >= 10) { f.vy = Math.max(f.vy, 3.2); if (mf > 16) f.mf = 16; }
          if (mf === 17 && f.ground) {
            M.shake(6); M.fx.dust(f.x, f.y, 1, 3); M.fx.dust(f.x, f.y, -1, 3); sfx('rock');
            for (const d of [-1, 1]) groundWave(f, M, d, { v: 1.9, r: 3, life: 34, hit: { d: 8, a: 75, bk: 40, kg: 60, fx: 'big' }, draw(c, p) { c.fillStyle = '#8a6a44'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(p.x - p.F * i * 3 - 1.5, p.y + 2); c.lineTo(p.x - p.F * i * 3, p.y - 3 + i); c.lineTo(p.x - p.F * i * 3 + 1.5, p.y + 2); c.fill(); } } });
          }
        },
        land(f, M) { if (f.mf >= 10) { f.mf = 16; return true; } },
        landKeep: true, sfx: 'swingH',
      },
    },
  };

  // =====================================================================
  // SAULO DE TARSO — el perseguidor «respirando amenazas y muerte» (Hch 9:1), antes de Damasco.
  // Rápido y agresivo: piedras (Hch 7:58), cartas de arresto con cadenas, celo y los mantos.
  // =====================================================================
  VI.saulo = {
    id: 'saulo', demon: true, villain: true,
    name: ['Saulo el perseguidor', 'Saul the Persecutor'], short: ['Saulo', 'Saul'],
    title: ['Fariseo de fariseos', 'A Pharisee of Pharisees'],
    app: { skin: '#c48e66', hair: '#1a120c', hairStyle: 'short', beard: 'short', beardC: '#1a120c', robe: '#2e2436', mantle: '#e8e2d0', trim: '#2a3a8a', robeLen: 0.95, sleeve: '#2e2436', longSleeve: true, headband: '#14101a', belt: '#14101a', wpn: 'scroll', foot: '#3a2a1a' },
    stats: { weight: 92, run: 2.1, dashInit: 2.15, air: 1.2, airAccel: 0.08, jumpV: 2.85, djumpV: 2.65 },
    style: 'fist', speed: 0.86, power: 1.0,
    tick(f, M) { shadowTick(f, M); },
    drawUnder: (g, f, M) => shadowUnder(g, f, M),
    specials: {
      // las piedras de Esteban: él guardaba los mantos y consentía en su muerte
      nspec: {
        anim: 'throwF', T: 28, S: 8, E: 10, iasa: 22, wpn: null,
        ai: { kind: 'proj', range: [16, 100], dy: [-12, 8] },
        frame(f, M, mf) {
          if (mf !== 9 || countProj(M, f, 'piedra') >= 3) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'piedra', x: h[0], y: h[1], vx: f.F * 2.2, vy: -1.1, grav: 0.09, r: 1.5, life: 70,
            hit: { d: 6, a: 50, bk: 22, kg: 60 },
            drawFn(c, p) { c.fillStyle = '#8a8478'; c.strokeStyle = '#2a2420'; c.lineWidth = 0.3; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); c.stroke(); },
          });
          sfx('swing');
        },
      },
      // cartas del sumo sacerdote para llevar presos a Jerusalén (Hch 9:2): agarre con cadenas
      sspec: {
        T: 44, S: 8, E: 22, sfx: 'swing', wpn: 'scroll',
        pose: (f, mf) => P({ t: 18, fa1: 95, fa2: 0, ba1: 40, ba2: 40, fl1: 40 + Math.sin(mf * 0.7) * 25, fl2: -40, bl1: -30 - Math.sin(mf * 0.7) * 25, bl2: -40, w: 90 }),
        hits: [hb(8, 22, 'hF', 0.5, 0, 3, 0, 0, 0, 0, { grab: true, auto: 'cadenas' })],
        ai: { kind: 'dash', range: [8, 40] },
        frame(f, M, mf) { if (mf >= 8 && mf <= 22) { f.vx = f.F * (f.ground ? 2.6 : 1.8); if (!f.ground) f.vy = Math.min(f.vy, 0.5); } else f.vx *= 0.8; },
      },
      cadenas: H.mv(H.mkThrow('throwD', 12, 80, 30, 60, false, {
        rel: 18, T: 40, fxType: 'dark',
        after: (f, v, M) => { v.hitstun += 18; M.fx.text(f.x, f.y - 22, H.L('«¡Preso a Jerusalén!»', '“Bound to Jerusalem!”'), '#d8c8ff', 4, 40); sfx('break'); },
      })),
      // celo (Fil 3:6): giro ascendente de sombra
      uspec: {
        T: 46, S: 4, E: 24, ledge: 6, helpless: true, drift: 1, sfx: 'dark',
        pose: (f, mf) => P({ r: Math.min(720, mf * 30), fa1: 150, ba1: -150, fa2: 10, ba2: 10, fl1: 40, fl2: -80, bl1: -30, bl2: -50 }),
        vel: [[4, 22, null, -2.85]],
        hits: [hb(4, 22, 'body', 0, 0, 4.4, 2, 85, 30, 20, { rehit: 6, fx: 'dark' }), hb(22, 24, 'body', 0, 0, 5, 5, 80, 55, 100, { fx: 'dark' })],
        ai: { kind: 'recover', up: 60, side: 26 },
      },
      // los mantos (Hch 7:58): si le pegan, echa los mantos encima al atacante
      dspec: {
        T: 40, S: 4, E: 24, counter: [4, 24], sfx: 'shield', wpn: null,
        pose: () => P({ t: -6, fa1: 110, fa2: 60, ba1: 100, ba2: 70 }),
        ai: { kind: 'counter' },
        drawBack(c, f) { if (f.mf >= 4 && f.mf <= 24) { c.fillStyle = H.rgba('#b8a890', 0.45); c.fillRect(f.x - 5, f.y - 15, 10, 13); } },
        onCounter(me, att, h, M, proj) {
          M.fx.text(me.x, me.y - 24, H.L('¡Los mantos!', 'The cloaks!'), '#e8dcc0', 4, 46);
          sfx('counter'); M.slow = Math.max(M.slow, 8);
          if (proj) { proj.kill(M); me.setState(me.ground ? 'idle' : 'air'); return; }
          if (!att) return;
          att.takeHit({ d: 9, a: 45, bk: 30, kg: 70, stun: 30 }, me, sign(att.x - me.x) || me.F, M, {});
          att.hitstun += 26;
          M.fx.burst(att.x, att.y - 8, '#b8a890', 1);
          me.setState(me.ground ? 'idle' : 'air');
        },
      },
    },
  };

  // =====================================================================
  // ARRIO — presbítero de Alejandría: «hubo un tiempo en que el Hijo no era». Puso su herejía en
  // canciones populares (la «Talía»). Alto y flaco, pelea a distancia con notas y ondas de olvido.
  // =====================================================================
  VI.arrio = {
    id: 'arrio', demon: true, villain: true,
    name: ['Arrio el hereje', 'Arius the Heretic'], short: ['Arrio', 'Arius'],
    title: ['«Hubo un tiempo en que no era»', '“There was when He was not”'],
    app: { skin: '#c8b098', hair: '#2a2420', hairStyle: 'long', beard: 'long', beardC: '#2a2420', robe: '#1e1a22', mantle: '#3a3040', robeLen: 1, sleeve: '#1e1a22', longSleeve: true, belt: '#4a3a2a', foot: '#1a1410', scale: 1.1, torsoK: 0.9, limbK: 0.85, wpn: 'scroll' },
    stats: { weight: 86, run: 1.8, air: 1.12, airAccel: 0.075, jumpV: 2.8, djumpV: 2.6, grav: 0.09, fall: 1.6 },
    style: 'staff', speed: 0.95, power: 0.96,
    tick(f, M) { shadowTick(f, M); },
    drawUnder: (g, f, M) => shadowUnder(g, f, M, '#2a4a6a'),
    specials: {
      // la Talía: notas que ondulan
      nspec: {
        anim: 'point', T: 30, S: 8, E: 12, iasa: 24,
        ai: { kind: 'proj', range: [20, 140], dy: [-14, 10] },
        frame(f, M, mf) {
          if ((mf !== 8 && mf !== 12) || countProj(M, f, 'nota') >= 4) return;
          const h = hand(f), k = mf === 8 ? 1 : -1;
          shoot(f, M, {
            kind: 'nota', x: h[0], y: h[1], vx: f.F * 1.9, vy: 0, r: 1.8, life: 80, solid: false, k,
            hit: { d: 5, a: 45, bk: 24, kg: 55, fx: 'dark' },
            update(p) { p.vy = Math.sin(p.t * 0.2) * 0.5 * p.k; },
            drawFn(c, p) { c.fillStyle = '#c8b8e8'; c.beginPath(); c.ellipse(p.x, p.y, 1.3, 1, -0.4, 0, TAU); c.fill(); line(c, p.x + 1.1, p.y, p.x + 1.1, p.y - 3.5, '#c8b8e8', 0.4); line(c, p.x + 1.1, p.y - 3.5, p.x + 2.6, p.y - 2.5, '#c8b8e8', 0.4); },
          });
          sfx('harp');
        },
      },
      // «hubo un tiempo en que no era»: onda de olvido que deja aturdido
      sspec: {
        anim: 'cast', T: 44, S: 14, E: 16, iasa: 38,
        ai: { kind: 'proj', range: [12, 70], dy: [-10, 8] },
        frame(f, M, mf) {
          if (mf !== 14) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'olvido', x: h[0], y: h[1], vx: f.F * 1.4, vy: 0, r: 3.6, life: 46, solid: false, reflect: false,
            hit: { d: 7, a: 0, bk: 10, kg: 10, stun: 50, fx: 'dark' },
            drawFn(c, p) { const k = p.t / 46; c.strokeStyle = H.rgba('#8a6ac8', 0.8 - k * 0.5); c.lineWidth = 0.7; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(p.x - p.F * i * 2, p.y, 2 + i * 1.4, -1.1, 1.1); c.stroke(); } },
          });
          M.fx.text(f.x, f.y - 26, H.L('«Hubo un tiempo en que no era»', '“There was when He was not”'), '#b8a8e0', 3, 40);
          sfx('dark');
        },
      },
      // se eleva en un torbellino de sombra
      uspec: {
        T: 44, S: 6, E: 24, ledge: 8, helpless: true, drift: 1.1, sfx: 'wind',
        pose: () => P({ t: -8, fa1: 150, fa2: 20, ba1: 140, ba2: 20, fl1: 20, fl2: -40, bl1: -10, bl2: -40 }),
        vel: [[6, 24, null, -2.6]],
        hits: [hb(6, 24, 'body', 0, 0, 4.4, 2, 80, 30, 20, { rehit: 6, fx: 'dark' })],
        ai: { kind: 'recover', up: 64, side: 30 },
        drawBack(c, f) { if (f.mf >= 6 && f.mf <= 24) glow(c, f.x, f.y - 6, 9, '#5a3a8a', 0.4); },
      },
      // cisma: una grieta en el suelo delante de él
      dspec: {
        anim: 'raise', T: 46, S: 14, E: 18,
        ai: { kind: 'trap', range: [10, 34] },
        frame(f, M, mf) {
          if (mf !== 14 || countProj(M, f, 'cisma') >= 2) return;
          const x = f.x + f.F * 18, q = ground(M, x, f.y - 6);
          if (!q) return;
          shoot(f, M, {
            kind: 'cisma', x, y: q.y - 4, vx: 0, vy: 0, r: 4.2, life: 240, solid: false, pierce: 9, reflect: false, hit: null,
            update(p) { p.hit = p.t > 20 && p.t % 50 < 12 ? { d: 9, a: 85, bk: 40, kg: 70, fx: 'dark' } : null; },
            drawFn(c, p) {
              const on = p.t > 20 && p.t % 50 < 12;
              c.fillStyle = '#140818'; c.beginPath(); c.moveTo(p.x - 5, q.y); c.lineTo(p.x - 1, q.y - 1); c.lineTo(p.x + 1, q.y - 0.4); c.lineTo(p.x + 5, q.y); c.fill();
              if (on) { glow(c, p.x, q.y - 5, 8, '#8a4ac8', 0.6); c.fillStyle = H.rgba('#3a1a5a', 0.8); c.fillRect(p.x - 2, q.y - 12, 4, 12); }
            },
          });
          sfx('dark');
        },
      },
    },
  };

  // =====================================================================
  // NERÓN — césar de Roma; la ciudad ardió en el año 64 y culpó a los cristianos.
  // La lira (que tocaba mientras ardía), la antorcha, Roma en llamas y el número de su nombre.
  // =====================================================================
  VI.neron = {
    id: 'neron', demon: true, villain: true,
    name: ['Nerón César', 'Nero Caesar'], short: ['Nerón', 'Nero'],
    title: ['La bestia de Roma', 'The Beast of Rome'],
    app: { skin: '#e0b090', hair: '#b0602a', hairStyle: 'curly', beard: 'short', beardC: '#b0602a', laurel: '#d8b040', robe: '#f2ece0', mantle: '#6a1a5a', trim: '#d8b040', robeLen: 0.92, sleeve: '#f2ece0', longSleeve: false, belt: '#d8b040', foot: '#8a5a2a', bulk: 1.22, scale: 1.04, wpn: 'harp' },
    stats: { weight: 104, run: 1.85, air: 1.05, jumpV: 2.7, djumpV: 2.5 },
    style: 'fist', speed: 0.92, power: 1.06,
    tick(f, M) { shadowTick(f, M); if (f.t % 9 === 0) M.fx.add({ k: 'dot', x: f.x + H.rand(-5, 5), y: f.y - H.rand(0, 4), vx: 0, vy: -0.5, life: 18, max: 18, r: 0.6, c: '#ff8a2a' }); },
    drawUnder: (g, f, M) => shadowUnder(g, f, M, '#8a2a1a'),
    specials: {
      // la lira: ondas de sonido que atraviesan
      nspec: {
        T: 34, S: 10, E: 12, iasa: 28, wpn: 'harp',
        pose: (f, mf) => P({ t: -4, fa1: 70, fa2: 40, ba1: 60 + Math.sin(mf * 0.9) * 15, ba2: 70, w: 0 }),
        ai: { kind: 'proj', range: [16, 120], dy: [-10, 8] },
        frame(f, M, mf) {
          if (mf !== 10 || countProj(M, f, 'lira') >= 2) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'lira', x: h[0], y: h[1], vx: f.F * 1.7, vy: 0, r: 2.8, life: 70, solid: false, pierce: 1,
            hit: { d: 7, a: 40, bk: 28, kg: 62, fx: 'light' },
            drawFn(c, p) { c.strokeStyle = H.rgba('#ffd860', 0.85); c.lineWidth = 0.6; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(p.x - p.F * i * 1.8, p.y, 1.6 + i * 1.1, p.F > 0 ? -1 : Math.PI - 1, p.F > 0 ? 1 : Math.PI + 1); c.stroke(); } },
          });
          sfx('harp');
        },
      },
      // la antorcha: embestida de fuego
      sspec: {
        anim: 'dashAtk', T: 42, S: 8, E: 20, once: true, wpn: null,
        vel: [[6, 18, 2.6, null]],
        hits: [hb(8, 20, 'hF', 1, 0, 3.6, 11, 40, 44, 80, { fx: 'fire', burn: 90 })],
        ai: { kind: 'dash', range: [8, 44] },
        frame(f, M, mf) { if (!f.ground && mf < 20) f.vy = Math.min(f.vy, 0.3); if (mf % 2 === 0) M.fx.add({ k: 'dot', x: hand(f)[0], y: hand(f)[1], vx: -f.F * 0.3, vy: -0.4, life: 14, max: 14, r: 1, c: '#ff9a2a' }); },
        drawFront(c, f) { const h = hand(f); glow(c, h[0], h[1] - 1, 5, '#ffb040', 0.7); },
        sfx: 'fire',
      },
      // salto con un manto de llamas
      uspec: {
        T: 44, S: 4, E: 22, ledge: 6, helpless: true, drift: 1, sfx: 'fire',
        pose: () => P({ t: -6, fa1: 160, fa2: 10, ba1: 150, ba2: 20, fl1: 40, fl2: -80, bl1: -20, bl2: -50 }),
        vel: [[4, 20, null, -2.9]],
        hits: [hb(4, 20, 'body', 0, 0, 4.4, 3, 80, 30, 30, { rehit: 6, fx: 'fire', burn: 40 })],
        ai: { kind: 'recover', up: 60, side: 24 },
        drawBack(c, f) { if (f.mf >= 4 && f.mf <= 22) glow(c, f.x, f.y - 4, 8, '#ff7a20', 0.5); },
      },
      // ¡Roma arde!: columnas de fuego que brotan del suelo a los dos lados
      dspec: {
        anim: 'raise', T: 56, S: 16, E: 20,
        ai: { kind: 'trap', range: [6, 50] },
        frame(f, M, mf) {
          if (mf === 16) M.fx.text(f.x, f.y - 28, H.L('¡Que arda Roma!', 'Let Rome burn!'), '#ffb060', 4, 40);
          if (mf < 18 || mf > 42 || (mf - 18) % 8) return;
          const i = (mf - 18) / 8 + 1;
          for (const d of [-1, 1]) {
            const x = f.x + d * (8 + i * 10), q = ground(M, x, f.y - 6);
            if (!q) continue;
            shoot(f, M, {
              kind: 'llama', x, y: q.y - 6, vx: 0, vy: 0, r: 3.4, life: 26, solid: false, reflect: false, pierce: 9,
              hit: { d: 7, a: 85, bk: 36, kg: 60, fx: 'fire', burn: 60 },
              drawFn(c, p) { const k = 1 - p.t / 26, h = 14 * Math.min(1, p.t / 5) * (0.5 + k * 0.5); glow(c, p.x, q.y - h / 2, 7, '#ff8a20', 0.6 * k); c.fillStyle = H.rgba('#ffcf50', 0.9 * k); c.beginPath(); c.moveTo(p.x - 2.5, q.y); c.quadraticCurveTo(p.x - 1, q.y - h * 0.6, p.x, q.y - h); c.quadraticCurveTo(p.x + 1, q.y - h * 0.6, p.x + 2.5, q.y); c.fill(); },
            });
          }
          sfx('fire');
        },
      },
    },
  };

  // =====================================================================
  // EL GRAN DRAGÓN ROJO (Ap 12:3-9) — «la serpiente antigua, que se llama diablo y Satanás».
  // Siete cabezas con siete diademas y diez cuernos; con la cola arrastra las estrellas del cielo.
  // =====================================================================
  const HEADS = [[-0.95, -1.1], [-0.6, -1.35], [-0.25, -1.5], [0.1, -1.55], [0.45, -1.45], [0.8, -1.2], [1.1, -0.9]];
  function drawHeads(g, f, M) {
    const sc = f.app.scale || 1, t = f.t, F = f.F;
    const sh = f.pts ? [f.x + (f.pts.neck ? f.pts.neck[0] : 0), f.y + (f.pts.neck ? f.pts.neck[1] : -12 * sc)] : [f.x, f.y - 12 * sc];
    const ang = f.state === 'attack' && f.mname === 'nspec' ? 0.35 : 0;
    HEADS.forEach(([dx, dy], i) => {
      if (i === 3) return; // la del centro es la del cuerpo
      const sway = Math.sin(t * 0.06 + i * 1.3) * 1.2;
      const hx = sh[0] + F * (dx * 9 + ang * 6) * sc + sway, hy = sh[1] + dy * 7 * sc + Math.cos(t * 0.05 + i) * 0.8;
      const mx = (sh[0] + hx) / 2 - F * 1.5, my = (sh[1] + hy) / 2 + 1.5;
      // cuello
      g.strokeStyle = '#170d14'; g.lineWidth = 3.1 * sc; g.lineCap = 'round';
      g.beginPath(); g.moveTo(sh[0], sh[1] + 2); g.quadraticCurveTo(mx, my, hx, hy); g.stroke();
      g.strokeStyle = '#8a1018'; g.lineWidth = 2.2 * sc;
      g.beginPath(); g.moveTo(sh[0], sh[1] + 2); g.quadraticCurveTo(mx, my, hx, hy); g.stroke();
      // cabeza
      const hd = F * (dx > 0 ? 1 : dx < -0.5 ? -0.4 : 0.6) || F;
      g.fillStyle = '#170d14'; g.beginPath(); g.ellipse(hx + hd * 1.1, hy, 2.6 * sc, 1.6 * sc, 0, 0, TAU); g.fill();
      g.fillStyle = '#a81820'; g.beginPath(); g.ellipse(hx + hd * 1.1, hy, 2.2 * sc, 1.25 * sc, 0, 0, TAU); g.fill();
      g.fillStyle = '#ffd23a'; g.fillRect(hx + hd * 1.8 - 0.3, hy - 0.7, 0.6, 0.5);
      // cuernos (diez entre las siete) y diadema
      g.fillStyle = '#e8dcc0';
      g.beginPath(); g.moveTo(hx - hd * 0.3, hy - 0.8); g.lineTo(hx - hd * 1.6, hy - 2.6 * sc); g.lineTo(hx + hd * 0.2, hy - 1); g.fill();
      if (i % 2 === 0) { g.beginPath(); g.moveTo(hx + hd * 0.5, hy - 1); g.lineTo(hx - hd * 0.2, hy - 2.8 * sc); g.lineTo(hx + hd * 0.9, hy - 1); g.fill(); }
      g.fillStyle = '#e0b840'; g.fillRect(hx - 1, hy - 1.9 * sc, 2, 0.6);
      // fuego al rugir
      if (f.state === 'attack' && f.mname === 'nspec' && f.mf > 10 && f.mf < 34 && (i + f.mf) % 3 === 0) glow(g, hx + hd * 3.5, hy, 3, '#ff8a20', 0.7);
    });
  }
  VI.dragon = {
    id: 'dragon', demon: true, villain: true,
    name: ['El gran Dragón', 'The Great Dragon'], short: ['El Dragón', 'The Dragon'],
    title: ['La serpiente antigua', 'That Ancient Serpent'],
    app: { demon: true, skin: '#8a1018', horns: 1.4, hornC: '#e8dcc0', tail: true, wings: true, wingColor: '#3a0810', claws: true, eye: '#ffd23a', fangs: true, scale: 1.42, bulk: 1.4, limbK: 1.35, loin: '#2a0608', leg: '#6a0c14', foot: '#2a0608', crown: '#e0b840' },
    stats: { weight: 140, run: 1.85, dashInit: 2.0, air: 1.1, airAccel: 0.08, jumps: 4, jumpV: 2.7, djumpV: 2.5, grav: 0.095, fall: 1.8, ff: 2.8, grabDist: 8 },
    style: 'claw', speed: 1.05, power: 1.2,
    tick(f, M, tr) {
      shadowTick(f, M);
      // segunda fase: al quedarle la última vida, se enfurece
      if (f.stocks <= 1 && !tr.rage && f.isAlive()) { tr.rage = 1; f.dmgMul *= 1.15; M.fx.text(f.x, f.y - 40, H.L('¡LA IRA DEL DRAGÓN!', 'THE DRAGON’S WRATH!'), '#ff5030', 6, 70); M.shake(8); sfx('dark'); }
      if (tr.rage && f.t % 4 === 0) M.fx.add({ k: 'dot', x: f.x + H.rand(-7, 7), y: f.y - H.rand(4, 24), vx: 0, vy: -0.6, life: 16, max: 16, r: 1, c: '#ff4a20' });
    },
    drawUnder(g, f, M) { shadowUnder(g, f, M, '#8a1018'); if (f.state !== 'ko' && f.isAlive()) drawHeads(g, f, M); },
    specials: {
      // fuego de las siete bocas
      nspec: {
        T: 46, S: 10, E: 34, iasa: 42,
        pose: (f, mf) => P({ t: 20, h: 12, fa1: 30, ba1: 20, fl1: 30, bl1: -20 }),
        ai: { kind: 'proj', range: [6, 40], dy: [-14, 6] },
        frame(f, M, mf) {
          if (mf < 10 || mf > 34 || mf % 3) return;
          const h = [f.x + f.pts.head[0] + f.F * 2, f.y + f.pts.head[1] + 0.8];
          shoot(f, M, { kind: 'aliento', x: h[0], y: h[1], vx: f.F * 2.1 + H.rand(-0.2, 0.2), vy: H.rand(-0.3, 0.3), r: 2.6, life: 18, solid: false, reflect: false, hit: { d: 2, a: 30, bk: 20, kg: 25, fx: 'fire' }, drawFn(c, p) { const k = p.t / 18; c.fillStyle = 'rgba(255,' + Math.floor(210 - k * 160) + ',40,' + (1 - k) + ')'; c.beginPath(); c.arc(p.x, p.y, 1.8 + k * 3, 0, TAU); c.fill(); } });
          if (mf % 9 === 0) sfx('fire');
        },
      },
      // coletazo: la cola barre por detrás y por delante
      sspec: {
        T: 40, S: 10, E: 16, once: true,
        pose: (f, mf) => P({ r: mf >= 8 && mf <= 20 ? (mf - 8) * 30 : 0, t: 10, fa1: 60, ba1: -60, fl1: 50, fl2: -40, bl1: -40, bl2: -30 }),
        hits: [hb(10, 16, 'fF', 4, 0, 6, 14, 30, 46, 92, { fx: 'dark' }), hb(10, 16, 'fB', -6, 0, 6, 14, 150, 46, 92, { fx: 'dark' })],
        ai: { kind: 'melee' },
        frame(f) { if (!f.ground) f.vy = Math.min(f.vy, 0.4); },
        sfx: 'swingH',
      },
      // alas de dragón: sube muy alto
      uspec: {
        T: 50, S: 6, E: 30, ledge: 8, helpless: true, drift: 1.2, sfx: 'wind',
        pose: () => P({ t: -8, fa1: 150, fa2: 20, ba1: 140, ba2: 20, fl1: 30, fl2: -60, bl1: -10, bl2: -60 }),
        vel: [[6, 30, null, -2.7]],
        hits: [hb(6, 14, 'body', 0, 0, 6, 9, 80, 50, 80, { fx: 'dark' })],
        ai: { kind: 'recover', up: 90, side: 40 },
      },
      // «su cola arrastraba la tercera parte de las estrellas del cielo y las arrojó sobre la tierra» (Ap 12:4)
      dspec: {
        anim: 'raise', T: 58, S: 16, E: 20,
        ai: { kind: 'trap', range: [0, 90] },
        frame(f, M, mf) {
          if (mf === 16) { M.fx.text(f.x, f.y - 40, H.L('¡Caed, estrellas!', 'Fall, stars!'), '#ffe8a0', 4, 40); sfx('dark'); }
          const n = f.tr && f.tr.rage ? 5 : 3;
          if (mf < 18 || mf > 18 + (n - 1) * 6 || (mf - 18) % 6) return;
          const tg = nearest(M, f), cx = tg ? tg.x : f.x;
          const x = cx + H.rand(-26, 26);
          shoot(f, M, {
            kind: 'estrella', x, y: (tg ? tg.y : f.y) - 120, vx: H.rand(-0.2, 0.2), vy: 2.4, r: 2.4, life: 110,
            hit: { d: 9, a: 70, bk: 40, kg: 70, fx: 'light' },
            drawFn(c, p) { glow(c, p.x, p.y, 6, '#ffe8a0', 0.7); line(c, p.x, p.y, p.x - p.vx * 6, p.y - 10, H.rgba('#fff4c0', 0.6), 1.2); c.fillStyle = '#fffbe8'; c.fillRect(p.x - 0.8, p.y - 0.8, 1.6, 1.6); },
          });
          sfx('star');
        },
      },
    },
  };

  // retrato de cada villano (para la historia): arma en mano
  H.villainApp = (id) => VI[id].app;
  // utilidades para villains2.js
  H.VILX = { shadowUnder, shadowTick, groundWave, line };
})();
