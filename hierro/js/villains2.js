// Super Bible Bros — villanos de la PARTE II del modo historia (sólo CPU), «los reyes de la tierra» (Sal 2:2):
// el Faraón y su mago Janés, los profetas de Baal, el Príncipe de Persia, Simón el Mago y Majencio.
(function () {
  'use strict';
  const hb = H.hb, P = H.pose, TAU = Math.PI * 2, clamp = H.clamp, sign = H.sign;
  const shoot = H.shoot, countProj = H.countProj, hand = H.handPos, ground = H.groundBelow;
  const { glow, nearest, sfx } = H.K7;
  const { shadowUnder, shadowTick, groundWave, line } = H.VILX;
  const VI = H.VILLAINS;
  const say = (f, M, es, en, col, sz, life) => M.fx.text(f.x, f.y - 30 * (f.app.scale || 1), H.L(es, en), col || '#fff', sz || 4, life || 44);

  // =====================================================================
  // EL FARAÓN (Éxodo 5–14) — «¿Quién es Jehová para que yo oiga su voz?» (Éx 5:2).
  // Pesado y orgulloso: ladrillos sin paja, los carros de Egipto y el corazón endurecido.
  // =====================================================================
  VI.faraon = {
    id: 'faraon', demon: true, villain: true,
    name: ['El Faraón', 'Pharaoh'], short: ['Faraón', 'Pharaoh'],
    title: ['«¿Quién es Jehová?»', '“Who is the LORD?”'],
    app: { skin: '#a8703e', hair: '#1a120a', hairStyle: 'bald', beard: 'pointed', beardC: '#1a1410', nemes: { c: '#e0b840', s: '#2a4a9a' }, robe: '#f2ece0', robeLen: 0.45, trim: '#e0b840', belt: '#e0b840', sleeve: '#a8703e', longSleeve: false, leg: '#a8703e', foot: '#c89a40', armor: '#3a6ab0', bulk: 1.12, scale: 1.14, wpn: 'crook' },
    stats: { weight: 118, walk: 1.0, run: 1.75, dashInit: 1.9, air: 0.98, jumpV: 2.7, djumpV: 2.45, grav: 0.1, fall: 1.85 },
    style: 'staff', speed: 1.02, power: 1.1,
    tick(f, M, tr) {
      shadowTick(f, M);
      if (tr.kb0 === undefined) tr.kb0 = f.kbTake;
      if (tr.hard > 0) { tr.hard--; f.kbTake = tr.kb0 * 0.68; if (f.t % 6 === 0) M.fx.add({ k: 'dot', x: f.x + H.rand(-4, 4), y: f.y - H.rand(4, 16), vx: 0, vy: -0.3, life: 18, max: 18, r: 0.8, c: '#8a8a9a' }); if (tr.hard === 0) say(f, M, '…', '…', '#c8c8d8', 3, 30); }
      else f.kbTake = tr.kb0;
    },
    drawUnder(g, f, M) { shadowUnder(g, f, M, '#8a6a1a'); if (f.tr && f.tr.hard > 0) glow(g, f.x, f.y - 9 * (f.app.scale || 1), 12, '#9a9aaa', 0.35); },
    specials: {
      // «No daréis más paja al pueblo para hacer ladrillo» (Éx 5:7)
      nspec: {
        anim: 'throwF', T: 34, S: 12, E: 14, iasa: 28, wpn: null,
        ai: { kind: 'proj', range: [20, 110], dy: [-14, 8] },
        frame(f, M, mf) {
          if (mf !== 13 || countProj(M, f, 'ladrillo') >= 2) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'ladrillo', x: h[0], y: h[1] - 1, vx: f.F * 2.3, vy: -1.3, grav: 0.08, r: 2, life: 80,
            hit: { d: 9, a: 45, bk: 30, kg: 66, fx: 'big' },
            drawFn(c, p) { c.save(); c.translate(p.x, p.y); c.rotate(p.t * 0.25 * p.F); c.fillStyle = '#a8542e'; c.fillRect(-2.2, -1.2, 4.4, 2.4); c.fillStyle = '#c8744a'; c.fillRect(-2.2, -1.2, 4.4, 0.6); c.strokeStyle = '#3a1a10'; c.lineWidth = 0.3; c.strokeRect(-2.2, -1.2, 4.4, 2.4); c.restore(); },
          });
          sfx('swing');
        },
      },
      // «Tomó seiscientos carros escogidos» (Éx 14:7): embestida en carro de guerra
      sspec: {
        T: 56, S: 10, E: 34, once: true, armor: [8, 34], armorK: 90, sfx: 'swingH',
        pose: (f, mf) => P({ t: 10, h: -6, fa1: 60, fa2: 30, ba1: 50, ba2: 40, fl1: 10, fl2: -10, bl1: -10, bl2: -10, w: 40 }),
        vel: [[8, 34, 3.1, null]],
        hits: [hb(10, 34, 'body', 5, 4, 6.5, 13, 40, 46, 84, { fx: 'big' })],
        ai: { kind: 'dash', range: [10, 70] },
        frame(f, M, mf) {
          if (!f.ground && mf < 34) f.vy = Math.min(f.vy, 0.4);
          if (mf === 10) say(f, M, '¡Los carros de Egipto!', 'The chariots of Egypt!', '#ffe08a');
          if (mf > 10 && mf < 34 && mf % 3 === 0) M.fx.dust(f.x - f.F * 6, f.y, -f.F, 1);
        },
        drawFront(c, f) {
          if (f.mf < 6 || f.mf > 38) return;
          const F = f.F, x = f.x, y = f.y, s = f.app.scale || 1, ph = f.t * 0.6;
          // caballo
          c.fillStyle = '#e8e0d0'; c.beginPath(); c.ellipse(x + F * 13 * s, y - 6 * s, 6 * s, 2.6 * s, 0, 0, TAU); c.fill();
          c.beginPath(); c.moveTo(x + F * 17 * s, y - 7 * s); c.lineTo(x + F * 21 * s, y - 12 * s); c.lineTo(x + F * 22.5 * s, y - 10 * s); c.lineTo(x + F * 19 * s, y - 5.5 * s); c.fill();
          c.fillStyle = '#c03030'; c.fillRect(x + F * 20 * s - 0.5, y - 14 * s, 1, 2.4 * s);
          c.strokeStyle = '#e8e0d0'; c.lineWidth = 1 * s;
          for (let i = 0; i < 4; i++) { const lx = x + F * (9 + (i % 2) * 7) * s, a = Math.sin(ph + i * 1.6) * 0.6; c.beginPath(); c.moveTo(lx, y - 4.5 * s); c.lineTo(lx + Math.sin(a) * 3 * s, y); c.stroke(); }
          // carro
          c.fillStyle = '#c89a30'; c.fillRect(x - 5 * s, y - 7 * s, 9 * s, 4 * s);
          c.strokeStyle = '#6a4a1a'; c.lineWidth = 0.6 * s; c.beginPath(); c.arc(x - 1 * s, y - 2.6 * s, 2.6 * s, 0, TAU); c.stroke();
          for (let i = 0; i < 6; i++) { const a = ph + i * TAU / 6; line(c, x - 1 * s, y - 2.6 * s, x - 1 * s + Math.cos(a) * 2.6 * s, y - 2.6 * s + Math.sin(a) * 2.6 * s, '#6a4a1a', 0.3); }
          line(c, x + F * 4 * s, y - 5 * s, x + F * 10 * s, y - 6 * s, '#6a4a1a', 0.6);
        },
      },
      // el cayado de los reyes: golpe que sube
      uspec: {
        T: 46, S: 6, E: 22, ledge: 6, helpless: true, drift: 0.9, wpn: 'crook', sfx: 'swingH',
        pose: (f, mf) => P({ r: Math.min(360, mf * 24), fa1: 170, fa2: 0, w: 0, ba1: 120, fl1: 40, fl2: -70, bl1: -20, bl2: -40 }),
        vel: [[6, 20, null, -2.9]],
        hits: [hb(6, 20, 'wT', 0, 0, 4, 3, 85, 30, 30, { rehit: 7 }), hb(20, 22, 'wT', 0, 0, 5, 7, 80, 50, 90, { fx: 'big' })],
        ai: { kind: 'recover', up: 58, side: 20 },
      },
      // «Y el corazón de Faraón se endureció» (Éx 7:13): coraza durante un rato
      dspec: {
        T: 40, S: 6, E: 30, armor: [2, 36], armorK: 999, sfx: 'shield',
        pose: () => P({ t: -4, h: -10, fa1: 40, fa2: 100, ba1: 30, ba2: 100, w: 0 }),
        ai: { kind: 'trap', range: [0, 70] },
        frame(f, M, mf) {
          if (mf !== 12) return;
          if (f.tr.hard > 0) { f.tr.hard += 60; return; }
          f.tr.hard = 360; M.shake(4); sfx('rock');
          say(f, M, '¡No dejaré ir al pueblo!', 'I will not let the people go!', '#d8d8e8');
        },
        drawFront(c, f) { if (f.mf >= 6 && f.mf <= 30) glow(c, f.x, f.y - 10, 14, '#c8c8d8', 0.4 * Math.sin((f.mf - 6) / 24 * Math.PI)); },
      },
    },
  };

  // =====================================================================
  // JANÉS, MAGO DE EGIPTO (Éx 7:11; 2 Tim 3:8) — «hicieron también lo mismo con sus encantamientos».
  // Culebras de vara, agua hecha sangre y ranas: imita, pero no puede vencer.
  // =====================================================================
  VI.janes = {
    id: 'janes', demon: true, villain: true,
    name: ['Janés el mago', 'Jannes the Magician'], short: ['Janés', 'Jannes'],
    title: ['Hechicero del Faraón', 'Sorcerer of Pharaoh'],
    app: { skin: '#9a6a3e', hair: '#1a120a', hairStyle: 'bald', beard: 'none', robe: '#1e1a26', mantle: '#c8a040', trim: '#c8a040', robeLen: 0.95, sleeve: '#1e1a26', longSleeve: true, belt: '#c8a040', headband: '#c8a040', foot: '#3a2a1a', torsoK: 0.95, wpn: 'staff' },
    stats: { weight: 84, run: 1.85, air: 1.12, airAccel: 0.075, jumpV: 2.8, djumpV: 2.6, grav: 0.09, fall: 1.65 },
    style: 'staff', speed: 0.96, power: 0.95,
    tick(f, M) { shadowTick(f, M); },
    drawUnder: (g, f, M) => shadowUnder(g, f, M, '#2a6a4a'),
    specials: {
      // «echó cada uno su vara, las cuales se volvieron culebras» (Éx 7:12)
      nspec: {
        anim: 'swingDown', T: 34, S: 10, E: 12, iasa: 28,
        ai: { kind: 'proj', range: [14, 110], dy: [-8, 8] },
        frame(f, M, mf) {
          if (mf !== 11 || countProj(M, f, 'culebra') >= 2) return;
          groundWave(f, M, f.F, {
            kind: 'culebra', v: 1.5, r: 2.4, life: 70, hit: { d: 7, a: 70, bk: 26, kg: 55, fx: 'dark', stun: 6 },
            draw(c, p) {
              c.strokeStyle = '#3a6a2a'; c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath();
              for (let i = 0; i < 7; i++) { const x = p.x - p.F * i * 1.2, y = p.y + 1.2 + Math.sin(p.t * 0.5 - i) * 0.7; i ? c.lineTo(x, y) : c.moveTo(x, y); }
              c.stroke(); c.fillStyle = '#4a8a3a'; c.beginPath(); c.ellipse(p.x + p.F * 0.6, p.y + 1, 1.2, 0.8, 0, 0, TAU); c.fill();
              c.fillStyle = '#c03030'; c.fillRect(p.x + p.F * 1.6, p.y + 1, p.F * 1, 0.25);
            },
          });
          sfx('dark');
        },
      },
      // «y los hechiceros de Egipto hicieron lo mismo» (Éx 7:22): ola de agua hecha sangre
      sspec: {
        anim: 'cast', T: 42, S: 14, E: 16, iasa: 36,
        ai: { kind: 'proj', range: [8, 60], dy: [-10, 8] },
        frame(f, M, mf) {
          if (mf !== 14) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'sangre', x: h[0], y: h[1], vx: f.F * 1.6, vy: 0, r: 3.4, life: 40, solid: false, pierce: 2, reflect: false,
            hit: { d: 8, a: 40, bk: 32, kg: 66, fx: 'dark' },
            drawFn(c, p) { const k = p.t / 40; c.fillStyle = H.rgba('#a8141e', 0.85 - k * 0.5); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(p.x - p.F * i * 1.6, p.y + Math.sin(p.t * 0.4 + i) * 1.2, 2.4 - i * 0.4, 0, TAU); c.fill(); } c.fillStyle = H.rgba('#ff6060', 0.6 - k * 0.4); c.fillRect(p.x - 1, p.y - 2, 1, 1); },
          });
          sfx('splash');
        },
      },
      // se eleva con un torbellino de arena
      uspec: {
        T: 44, S: 6, E: 24, ledge: 8, helpless: true, drift: 1.1, sfx: 'wind',
        pose: () => P({ t: -8, fa1: 150, fa2: 20, ba1: 140, ba2: 20, fl1: 20, fl2: -40, bl1: -10, bl2: -40 }),
        vel: [[6, 24, null, -2.6]],
        hits: [hb(6, 24, 'body', 0, 0, 4.4, 2, 80, 30, 20, { rehit: 6 })],
        ai: { kind: 'recover', up: 62, side: 28 },
        drawBack(c, f) { if (f.mf >= 6 && f.mf <= 24) glow(c, f.x, f.y - 6, 9, '#c8a060', 0.4); },
      },
      // «hicieron venir ranas sobre la tierra de Egipto» (Éx 8:7)
      dspec: {
        anim: 'raise', T: 44, S: 12, E: 18,
        ai: { kind: 'trap', range: [8, 60] },
        frame(f, M, mf) {
          if (mf !== 12 || countProj(M, f, 'rana') >= 4) return;
          for (let i = 0; i < 3; i++) {
            shoot(f, M, {
              kind: 'rana', x: f.x + f.F * (3 + i * 2), y: f.y - 4, vx: f.F * (0.7 + i * 0.35), vy: -1.6 - i * 0.2, grav: 0.09, r: 1.6, life: 150, solid: false, reflect: true,
              hit: { d: 4, a: 60, bk: 20, kg: 40 },
              update(p, M) { const q = ground(M, p.x, p.y - 3); if (q && p.vy > 0 && p.y >= q.y - 1.5) { p.y = q.y - 1.5; p.vy = -1.7; } },
              drawFn(c, p) { c.fillStyle = '#4a8a2a'; c.beginPath(); c.ellipse(p.x, p.y, 1.8, 1.2, 0, 0, TAU); c.fill(); c.fillStyle = '#e8f0d0'; c.fillRect(p.x + p.F * 0.6, p.y - 1.4, 0.6, 0.6); c.fillStyle = '#2a4a1a'; c.fillRect(p.x - 1.8, p.y + 0.6, 1, 0.6); c.fillRect(p.x + 0.8, p.y + 0.6, 1, 0.6); },
            });
          }
          say(f, M, '¡Ranas!', 'Frogs!', '#a8e080', 3, 30); sfx('dark');
        },
      },
    },
  };

  // =====================================================================
  // LOS PROFETAS DE BAAL (1 Reyes 18) — «clamaban a grandes voces y se sajaban con cuchillos».
  // Ligeros y frenéticos: dagas, la danza alrededor del altar y el frenesí que no obtiene respuesta.
  // =====================================================================
  VI.baal = {
    id: 'baal', demon: true, villain: true,
    name: ['Profeta de Baal', 'Prophet of Baal'], short: ['Baal', 'Baal'],
    title: ['«¡Baal, respóndenos!»', '“O Baal, hear us!”'],
    app: { skin: '#b88a5e', hair: '#14100c', hairStyle: 'long', beard: 'long', beardC: '#14100c', robe: '#8a1a1a', mantle: '#c86a2a', trim: '#e0b040', robeLen: 0.85, sleeve: '#8a1a1a', longSleeve: false, belt: '#e0b040', foot: '#3a2a1a', kalpak: { c: '#c8a040', band: '#8a1a1a', jewel: '#3a6ab0' }, wpn: 'dagger' },
    stats: { weight: 80, run: 2.05, dashInit: 2.1, air: 1.15, airAccel: 0.08, jumpV: 2.9, djumpV: 2.7, grav: 0.1, fall: 1.8 },
    style: 'fist', speed: 0.86, power: 0.92,
    tick(f, M, tr) {
      shadowTick(f, M);
      if (tr.dm0 === undefined) tr.dm0 = f.dmgMul;
      if (tr.frenzy > 0) {
        tr.frenzy--; f.dmgMul = tr.dm0 * 1.3;
        if (f.t % 5 === 0) M.fx.add({ k: 'dot', x: f.x + H.rand(-4, 4), y: f.y - H.rand(4, 14), vx: 0, vy: -0.5, life: 14, max: 14, r: 0.7, c: '#ff3a2a' });
        if (tr.frenzy === 0) say(f, M, '…pero no hubo voz', '…but there was no voice', '#c8b8b8', 3, 50);
      } else f.dmgMul = tr.dm0;
    },
    drawUnder(g, f, M) { shadowUnder(g, f, M, '#8a3a1a'); if (f.tr && f.tr.frenzy > 0) glow(g, f.x, f.y - 8, 10, '#ff3a2a', 0.3); },
    specials: {
      // daga arrojadiza
      nspec: {
        anim: 'throwF', T: 26, S: 8, E: 10, iasa: 20,
        ai: { kind: 'proj', range: [16, 110], dy: [-10, 8] },
        frame(f, M, mf) {
          if (mf !== 9 || countProj(M, f, 'daga') >= 2) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'daga', x: h[0], y: h[1], vx: f.F * 3, vy: 0, r: 1.4, life: 50,
            hit: { d: 5, a: 40, bk: 18, kg: 50 },
            drawFn(c, p) { line(c, p.x - p.F * 3, p.y, p.x + p.F * 2, p.y, '#d8d8e0', 0.8); line(c, p.x - p.F * 3.5, p.y, p.x - p.F * 2.2, p.y, '#6a4a2a', 1); },
          });
          sfx('swing');
        },
      },
      // «y saltaban cerca del altar que habían hecho» (18:26)
      sspec: {
        T: 40, S: 8, E: 22, once: true, sfx: 'swing',
        pose: (f, mf) => P({ r: mf >= 8 && mf <= 22 ? (mf - 8) * 26 : 0, t: 10, fa1: 120, fa2: 20, ba1: -100, fl1: 70, fl2: -20, bl1: -40, bl2: -60 }),
        vel: [[6, 8, 2.2, -1.9]],
        hits: [hb(8, 22, 'fF', 0, 0, 3.6, 8, 45, 30, 70), hb(8, 22, 'hF', 0, 0, 3, 6, 50, 26, 60)],
        ai: { kind: 'dash', range: [10, 50] },
      },
      // giro hacia arriba
      uspec: {
        T: 40, S: 4, E: 20, ledge: 6, helpless: true, drift: 1.1, sfx: 'swing',
        pose: (f, mf) => P({ r: Math.min(720, mf * 36), fa1: 150, ba1: -150, fl1: 40, fl2: -80, bl1: -30, bl2: -50 }),
        vel: [[4, 18, null, -2.8]],
        hits: [hb(4, 18, 'body', 0, 0, 4, 2, 85, 26, 20, { rehit: 6 }), hb(18, 20, 'body', 0, 0, 4.6, 5, 80, 46, 90)],
        ai: { kind: 'recover', up: 60, side: 26 },
      },
      // «y se sajaban con cuchillos y lancetas conforme a su costumbre» (18:28): frenesí
      dspec: {
        T: 40, S: 8, E: 22, wpn: 'dagger',
        pose: (f, mf) => P({ t: -10 + Math.sin(mf * 0.6) * 6, h: -16, fa1: 150 - Math.sin(mf * 0.5) * 40, fa2: 40, ba1: 160, ba2: 10 }),
        ai: { kind: 'trap', range: [20, 90] },
        frame(f, M, mf) {
          if (mf !== 14 || f.tr.frenzy > 0) return;
          f.tr.frenzy = 420; f.addDamage(4); f.flash = 5;
          M.fx.burst(f.x, f.y - 9, '#c01818', 0.6);
          say(f, M, '¡Baal, respóndenos!', 'O Baal, hear us!', '#ff8a6a'); sfx('dark');
        },
      },
    },
  };

  // =====================================================================
  // EL PRÍNCIPE DEL REINO DE PERSIA (Daniel 10:13) — el ángel caído que resistió veintiún días
  // al mensajero de Dios, hasta que vino Miguel. Jefe: grande, alado, con los arqueros «inmortales».
  // =====================================================================
  VI.persia = {
    id: 'persia', demon: true, villain: true,
    name: ['El Príncipe de Persia', 'The Prince of Persia'], short: ['Persia', 'Persia'],
    title: ['«Se me opuso durante veintiún días»', '“He withstood me one and twenty days”'],
    app: { demon: true, skin: '#3a2a4a', horns: 0.9, hornC: '#d8b040', tail: true, wings: true, wingColor: '#1a1028', claws: true, eye: '#ffb030', fangs: true, crown: '#d8b040', loin: '#5a2a6a', leg: '#2a1a3a', foot: '#1a1020', scale: 1.32, bulk: 1.25, limbK: 1.2 },
    stats: { weight: 128, run: 1.95, dashInit: 2.05, air: 1.12, airAccel: 0.08, jumps: 3, jumpV: 2.75, djumpV: 2.55, grav: 0.095, fall: 1.8, grabDist: 7.5 },
    style: 'claw', speed: 1.0, power: 1.15,
    tick(f, M, tr) {
      shadowTick(f, M);
      if (f.stocks <= 1 && !tr.rage && f.isAlive()) { tr.rage = 1; f.dmgMul *= 1.1; say(f, M, '¡Persia no caerá!', 'Persia shall not fall!', '#e0a0ff', 5, 60); M.shake(6); sfx('dark'); }
    },
    drawUnder: (g, f, M) => shadowUnder(g, f, M, '#6a2a9a'),
    specials: {
      // los arqueros «inmortales» de Persia: lluvia de flechas sobre el rival
      nspec: {
        anim: 'point', T: 44, S: 12, E: 14, iasa: 38,
        ai: { kind: 'proj', range: [20, 150], dy: [-40, 20] },
        frame(f, M, mf) {
          if (mf !== 12 || countProj(M, f, 'flecha') >= 3) return;
          const tg = nearest(M, f), cx = tg ? tg.x : f.x + f.F * 40, cy = tg ? tg.y : f.y;
          const n = f.tr.rage ? 5 : 4;
          for (let i = 0; i < n; i++) {
            const x = cx + (i - (n - 1) / 2) * 9 + H.rand(-2, 2);
            shoot(f, M, {
              kind: 'flecha', x: x - 30 * f.F, y: cy - 110 - i * 8, vx: f.F * 0.6, vy: 2.6, r: 1.4, life: 100, reflect: false,
              hit: { d: 5, a: 80, bk: 22, kg: 50 },
              drawFn(c, p) { const a = Math.atan2(p.vy, p.vx), dx = Math.cos(a), dy = Math.sin(a); line(c, p.x - dx * 6, p.y - dy * 6, p.x, p.y, '#8a6a3a', 0.5); c.fillStyle = '#d8d8e0'; c.fillRect(p.x - 0.5, p.y - 0.5, 1, 1.4); line(c, p.x - dx * 6, p.y - dy * 6, p.x - dx * 4.5 - 1, p.y - dy * 4.5, '#e8e0d0', 0.5); },
            });
          }
          say(f, M, '¡Inmortales!', 'Immortals!', '#e0c080', 3, 30); sfx('swing');
        },
      },
      // zarpazo de sombra con armadura
      sspec: {
        T: 46, S: 10, E: 22, once: true, armor: [6, 22], armorK: 110, sfx: 'swingH',
        pose: (f, mf) => P({ t: 22, h: -10, fa1: mf < 10 ? -40 : 100, fa2: 10, ba1: -60, ba2: 20, fl1: 60, fl2: -20, bl1: -40, bl2: -10 }),
        vel: [[8, 22, 2.8, null]],
        hits: [hb(10, 22, 'hF', 1, 0, 4.6, 13, 40, 44, 86, { fx: 'dark' })],
        ai: { kind: 'dash', range: [10, 60] },
        frame(f) { if (!f.ground) f.vy = Math.min(f.vy, 0.4); },
      },
      // alas negras
      uspec: {
        T: 50, S: 6, E: 28, ledge: 8, helpless: true, drift: 1.2, sfx: 'wind',
        pose: () => P({ t: -8, fa1: 150, fa2: 20, ba1: 140, ba2: 20, fl1: 30, fl2: -60, bl1: -10, bl2: -60 }),
        vel: [[6, 28, null, -2.75]],
        hits: [hb(6, 14, 'body', 0, 0, 5.5, 8, 80, 46, 80, { fx: 'dark' })],
        ai: { kind: 'recover', up: 85, side: 36 },
      },
      // «veintiún días»: anillos de resistencia que empujan y golpean
      dspec: {
        anim: 'raise', T: 60, S: 14, E: 44, armor: [10, 44], armorK: 999,
        ai: { kind: 'trap', range: [0, 44] },
        frame(f, M, mf) {
          if (mf === 14) say(f, M, '¡No pasarás!', 'You shall not pass!', '#c8a0ff');
          if (mf < 16 || mf > 40 || (mf - 16) % 12) return;
          shoot(f, M, {
            kind: 'anillo', x: f.x, y: f.y - 10, vx: 0, vy: 0, r: 6, life: 22, solid: false, reflect: false, pierce: 9,
            hit: { d: 6, a: 50, bk: 44, kg: 46, fx: 'dark' },
            update(p) { p.r = 6 + p.t * 1.1; p.x = f.x; p.y = f.y - 10; },
            drawFn(c, p) { const k = p.t / 22; c.strokeStyle = H.rgba('#9a5ad8', 0.85 - k * 0.7); c.lineWidth = 1.4 - k; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.stroke(); },
          });
          sfx('dark');
        },
      },
    },
  };

  // =====================================================================
  // SIMÓN EL MAGO (Hechos 8:9-24; la tradición de su vuelo en Roma) — «que se decía ser alguien grande».
  // Flotante: muchos saltos y poca gravedad. Hechicería, monedas para comprar el don y espejismos.
  // =====================================================================
  VI.simonmago = {
    id: 'simonmago', demon: true, villain: true,
    name: ['Simón el Mago', 'Simon Magus'], short: ['Simón Mago', 'Simon Magus'],
    title: ['«El gran poder de Dios», decían', '“The great power of God,” they said'],
    app: { skin: '#c8a078', hair: '#2a1a10', hairStyle: 'long', beard: 'pointed', beardC: '#2a1a10', robe: '#1a3a2a', mantle: '#5a1a6a', trim: '#d8b040', robeLen: 1, sleeve: '#1a3a2a', longSleeve: true, belt: '#d8b040', headband: '#d8b040', foot: '#2a1a10', wpn: 'staff' },
    stats: { weight: 86, run: 1.9, air: 1.3, airAccel: 0.09, jumps: 4, jumpV: 2.6, djumpV: 2.45, grav: 0.072, fall: 1.35, ff: 2.2 },
    style: 'staff', speed: 0.96, power: 1.0,
    tick(f, M, tr) {
      shadowTick(f, M);
      // última vida: «¡Mirad, vuelo!» — flota aún más
      if (f.stocks <= 1 && !tr.fly && f.isAlive()) { tr.fly = 1; f.st.grav *= 0.7; f.st.fall *= 0.8; f.st.jumps += 1; say(f, M, '¡Mirad, vuelo como un dios!', 'Behold, I fly like a god!', '#c8ffb0', 5, 70); sfx('wind'); }
      if (tr.fly && !f.ground && f.t % 4 === 0) M.fx.add({ k: 'dot', x: f.x + H.rand(-5, 5), y: f.y + H.rand(-2, 2), vx: 0, vy: 0.4, life: 16, max: 16, r: 0.9, c: '#2a0a3a' });
    },
    drawUnder(g, f, M) { shadowUnder(g, f, M, '#2a8a5a'); if (f.tr && f.tr.fly && !f.ground) glow(g, f.x, f.y, 9, '#3a0a5a', 0.4); },
    specials: {
      // orbe de hechicería que persigue despacio
      nspec: {
        anim: 'cast', T: 36, S: 12, E: 14, iasa: 30,
        ai: { kind: 'proj', range: [20, 150], dy: [-30, 20] },
        frame(f, M, mf) {
          if (mf !== 12 || countProj(M, f, 'hechizo') >= 2) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'hechizo', x: h[0], y: h[1], vx: f.F * 1.2, vy: 0, r: 2.4, life: 150, solid: false,
            hit: { d: 8, a: 45, bk: 30, kg: 62, fx: 'dark' },
            update(p, M) { const tg = nearest(M, f); if (!tg) return; const dx = tg.x - p.x, dy = tg.y - 8 - p.y, l = Math.hypot(dx, dy) || 1; p.vx += dx / l * 0.045; p.vy += dy / l * 0.045; const v = Math.hypot(p.vx, p.vy); if (v > 1.45) { p.vx *= 1.45 / v; p.vy *= 1.45 / v; } },
            drawFn(c, p) { glow(c, p.x, p.y, 6, '#7a2ab8', 0.6); c.fillStyle = '#1a0828'; c.beginPath(); c.arc(p.x, p.y, 1.6, 0, TAU); c.fill(); c.strokeStyle = '#b0ff90'; c.lineWidth = 0.35; c.beginPath(); c.arc(p.x, p.y, 2.2, p.t * 0.2, p.t * 0.2 + 4); c.stroke(); },
          });
          sfx('dark');
        },
      },
      // «Les ofreció dinero» (Hch 8:18): abanico de monedas
      sspec: {
        anim: 'throwF', T: 36, S: 10, E: 12, iasa: 30, wpn: null,
        ai: { kind: 'proj', range: [10, 80], dy: [-14, 10] },
        frame(f, M, mf) {
          if (mf !== 11) return;
          const h = hand(f);
          for (let i = -1; i <= 1; i++) {
            shoot(f, M, {
              kind: 'moneda', x: h[0], y: h[1], vx: f.F * 2.3, vy: -0.9 + i * 0.75, grav: 0.07, r: 1.3, life: 60,
              hit: { d: 4, a: 45, bk: 20, kg: 45 },
              drawFn(c, p) { const w = Math.abs(Math.cos(p.t * 0.4)) * 1.3 + 0.3; c.fillStyle = '#ffd23a'; c.beginPath(); c.ellipse(p.x, p.y, w, 1.3, 0, 0, TAU); c.fill(); c.strokeStyle = '#8a6a10'; c.lineWidth = 0.25; c.stroke(); },
            });
          }
          say(f, M, '«¡Dadme también este poder!»', '“Give me also this power!”', '#ffe08a', 3, 40); sfx('coin');
        },
      },
      // los demonios lo levantan por el aire
      uspec: {
        T: 52, S: 6, E: 30, ledge: 8, helpless: true, drift: 1.3, sfx: 'wind',
        pose: () => P({ t: -6, fa1: 160, fa2: 10, ba1: 150, ba2: 10, fl1: 10, fl2: -20, bl1: -6, bl2: -16 }),
        vel: [[6, 30, null, -2.4]],
        hits: [hb(6, 30, 'body', 0, 0, 4.4, 2, 80, 28, 20, { rehit: 7, fx: 'dark' })],
        ai: { kind: 'recover', up: 95, side: 44 },
        drawBack(c, f) {
          if (f.mf < 6 || f.mf > 30) return;
          for (const d of [-1, 1]) { const x = f.x + d * 6, y = f.y - 22 + Math.sin(f.t * 0.5) * 1.5; c.fillStyle = '#140c10'; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x, y - 3); c.lineTo(x + 4, y); c.lineTo(x, y + 3); c.fill(); c.fillStyle = '#ff3a2a'; c.fillRect(x - 0.8, y - 0.6, 0.5, 0.5); c.fillRect(x + 0.4, y - 0.6, 0.5, 0.5); }
        },
      },
      // espejismo: desaparece y reaparece detrás del rival
      dspec: {
        T: 44, S: 12, E: 26, sfx: 'dark',
        pose: (f, mf) => (mf < 12 ? P({ t: -6, fa1: 120, fa2: 40, ba1: 110, ba2: 40 }) : P({ t: 16, fa1: 90, fa2: 0, ba1: -40, ba2: 20, w: 90 })),
        ai: { kind: 'trap', range: [20, 110] },
        hits: [hb(16, 26, 'wT', 0, 0, 4, 10, 45, 40, 80, { fx: 'dark' })],
        frame(f, M, mf) {
          if (mf === 6) M.fx.burst(f.x, f.y - 8, '#3a0a5a', 0.8);
          if (mf !== 12) return;
          const tg = nearest(M, f);
          if (!tg) return;
          const nx = tg.x - tg.F * 9, q = ground(M, nx, tg.y - 6);
          if (!q && tg.ground) return;
          f.x = nx; f.y = tg.ground ? q.y : tg.y; f.F = tg.F; f.vx = 0; f.vy = 0; if (!tg.ground) f.ground = null;
          M.fx.burst(f.x, f.y - 8, '#3a0a5a', 0.8);
        },
      },
    },
  };

  // =====================================================================
  // MAJENCIO — emperador en Roma (306–312); cayó en el Tíber en el Puente Milvio.
  // Legionario: pilum, embestida con escudo, salto con espada y la tortuga de los pretorianos.
  // =====================================================================
  VI.majencio = {
    id: 'majencio', demon: true, villain: true,
    name: ['Majencio Augusto', 'Maxentius Augustus'], short: ['Majencio', 'Maxentius'],
    title: ['El usurpador de Roma', 'The Usurper of Rome'],
    app: { skin: '#d8a880', hair: '#2a1a10', hairStyle: 'short', beard: 'short', beardC: '#2a1a10', laurel: '#d8b040', armor: '#b89038', robe: '#8a1a1a', robeLen: 0.5, belt: '#5a3a1a', sleeve: '#8a1a1a', longSleeve: false, leg: '#d8a880', thigh: '#8a1a1a', foot: '#5a3a1a', cape: '#5a0a1a', pauldron: '#b89038', bulk: 1.15, scale: 1.08, wpn: 'sword', shield: { kind: 'round', c: '#8a1a1a', rim: '#d8b040' } },
    stats: { weight: 112, run: 1.95, dashInit: 2.0, air: 1.02, jumpV: 2.75, djumpV: 2.5, grav: 0.1, fall: 1.9 },
    style: 'sword', speed: 0.98, power: 1.1,
    tick(f, M, tr) {
      shadowTick(f, M);
      if (f.stocks <= 1 && !tr.rage && f.isAlive()) { tr.rage = 1; f.dmgMul *= 1.1; say(f, M, '¡Roma es mía!', 'Rome is mine!', '#ffb080', 5, 60); M.shake(5); }
    },
    drawUnder: (g, f, M) => shadowUnder(g, f, M, '#8a2a2a'),
    specials: {
      // el pilum de la legión
      nspec: {
        anim: 'throwF', T: 38, S: 14, E: 16, iasa: 32,
        ai: { kind: 'proj', range: [20, 120], dy: [-12, 8] },
        frame(f, M, mf) {
          if (mf !== 15 || countProj(M, f, 'pilum') >= 1) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'pilum', x: h[0], y: h[1] - 2, vx: f.F * 3.1, vy: -0.5, grav: 0.04, r: 2, life: 80,
            hit: { d: 10, a: 40, bk: 36, kg: 74, fx: 'big' },
            drawFn(c, p) { const a = Math.atan2(p.vy, p.vx), dx = Math.cos(a), dy = Math.sin(a); line(c, p.x - dx * 9, p.y - dy * 9, p.x - dx * 1, p.y - dy * 1, '#7a5430', 0.7); line(c, p.x - dx * 1, p.y - dy * 1, p.x + dx * 4, p.y + dy * 4, '#c8c8d0', 0.5); },
          });
          sfx('swingH');
        },
      },
      // embestida con el escudo
      sspec: {
        T: 46, S: 8, E: 22, once: true, armor: [6, 22], armorK: 100, sfx: 'swingH',
        pose: () => P({ t: 22, h: -10, fa1: 40, fa2: 60, ba1: 80, ba2: 10, fl1: 60, fl2: -30, bl1: -40, bl2: -10 }),
        vel: [[6, 22, 2.9, null]],
        hits: [hb(8, 22, 'body', 4, 0, 5, 11, 45, 50, 80, { fx: 'big' })],
        ai: { kind: 'dash', range: [10, 60] },
        frame(f) { if (!f.ground) f.vy = Math.min(f.vy, 0.4); },
      },
      // salto con tajo ascendente
      uspec: {
        anim: 'uppercut', T: 46, S: 6, E: 22, ledge: 6, helpless: true, drift: 0.95, sfx: 'swingH',
        vel: [[6, 20, null, -2.95]],
        hits: [hb(6, 22, 'wT', 0, 0, 4.2, 9, 85, 50, 86), hb(6, 22, 'wM', 0, 0, 3.4, 7, 85, 46, 80)],
        ai: { kind: 'recover', up: 60, side: 22 },
      },
      // la tortuga de los pretorianos: para golpes y proyectiles, y responde
      dspec: {
        T: 40, S: 4, E: 26, counter: [4, 26], sfx: 'shield',
        pose: () => P({ t: 8, h: -6, fa1: 50, fa2: 70, ba1: 90, ba2: 0, fl1: 30, fl2: -30, bl1: -20, bl2: -10 }),
        ai: { kind: 'counter' },
        drawBack(c, f) { if (f.mf >= 4 && f.mf <= 26) { c.fillStyle = H.rgba('#d8b040', 0.35); c.fillRect(f.x + f.F * 3 - 2, f.y - 16, 4, 15); } },
        onCounter(me, att, h, M, proj) {
          say(me, M, '¡Testudo!', 'Testudo!', '#ffd890', 4, 40);
          sfx('counter'); M.slow = Math.max(M.slow, 8);
          if (proj) { proj.vx *= -1.2; proj.owner = me; proj.F = -proj.F; me.setState(me.ground ? 'idle' : 'air'); return; }
          if (!att) return;
          att.takeHit({ d: 11, a: 40, bk: 40, kg: 80, stun: 20 }, me, sign(att.x - me.x) || me.F, M, {});
          M.fx.burst(att.x, att.y - 8, '#d8b040', 1);
          me.setState(me.ground ? 'idle' : 'air');
        },
      },
    },
  };
})();
