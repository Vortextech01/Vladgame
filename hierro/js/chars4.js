// Super Bible Bros — personajes IV: Vlad, San Rafael, San Alejandro Nevski, el Templario,
// San Andrés, San Peresvet y San Esteban el Grande. Además, atuendos más fuertes para todos.
(function () {
  'use strict';
  const hb = H.hb, P = H.pose, TAU = Math.PI * 2;
  const CH = H.CHARS;
  const shoot = H.shoot, countProj = H.countProj, hand = H.handPos, holdCharge = H.holdCharge, ground = H.groundBelow;
  const tip = (f) => [f.x + f.pts.wT[0], f.y + f.pts.wT[1]];
  function glow(c, x, y, r, col, a) {
    if (r <= 0) return;
    const g = c.createRadialGradient(x, y, 0.5, x, y, r);
    g.addColorStop(0, H.rgba(col, a)); g.addColorStop(1, H.rgba(col, 0));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  const groundY = (M, x, y) => { const Pl = ground(M, x, y - 2); return Pl ? Pl.y : null; };
  // estaca que brota del suelo
  function stake(c, x, gy, h, w) {
    if (h <= 0) return;
    c.fillStyle = '#6a4224'; c.strokeStyle = '#1e120a'; c.lineWidth = 0.4;
    c.beginPath(); c.moveTo(x - w, gy); c.lineTo(x - w * 0.8, gy - h + w * 2); c.lineTo(x, gy - h); c.lineTo(x + w * 0.8, gy - h + w * 2); c.lineTo(x + w, gy); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#8a5a30'; c.fillRect(x - w * 0.3, gy - h + w * 2.4, w * 0.5, h - w * 2.6);
  }
  // contraataque genérico: voltea, congela y lanza el golpe de respuesta
  const counterTo = (next, txt, col) => function (me, att, h, M, proj) {
    me.F = H.sign((proj ? proj.x : att.x) - me.x) || me.F;
    if (proj) proj.kill(M);
    if (att && !proj) att.freeze = 20;
    me.startMove(next); me.intang = 16;
    M.fx.ring(me.x, me.y - 7, col || '#ffffff', 9); H.Audio.sfx('counter');
    if (txt) M.fx.text(me.x, me.y - 22, H.L(txt[0], txt[1]), '#ffe8e0', 4, 40);
  };

  // ======================= VLAD III DRĂCULEA =======================
  CH.vlad = {
    id: 'vlad',
    name: ['Vlad III Drăculea', 'Vlad III Drăculea'],
    title: ['El Voivoda de Valaquia', 'Voivode of Wallachia'],
    bio: ['Príncipe ortodoxo de Valaquia y caballero de la Orden del Dragón. Defendió la Cruz desde Poenari frente a la invasión de 1462.', 'Orthodox prince of Wallachia and knight of the Order of the Dragon. He defended the Cross from Poenari against the invasion of 1462.'],
    app: { skin: '#e4bc9e', hair: '#18100e', hairStyle: 'long', beard: 'none', mustache: '#18100e', kalpak: { c: '#8a1420', band: '#efe6d0', jewel: '#e0b840', feather: '#f2efe6' }, robe: '#6a0f1a', robeLen: 0.62, belt: '#d8b44a', sleeve: '#6a0f1a', longSleeve: true, crossC: '#e0b840', leg: '#2a1618', boots: '#1a1010', foot: '#1a1010', bracer: '#2e2c36', pauldron: '#2e2c36', pauldronT: '#d8b44a', cape: '#16090c', wpn: 'longsword' },
    alts: [{ robe: '#1a2a4a', sleeve: '#1a2a4a', kalpak: { c: '#1a2a4a', band: '#efe6d0', jewel: '#e0b840', feather: '#f2efe6' } }, { robe: '#262428', sleeve: '#262428', cape: '#6a0f1a', kalpak: { c: '#262428', band: '#d8b44a', jewel: '#c8202a', feather: '#c8202a' } }],
    stats: { weight: 104, run: 2.0, dashInit: 2.1, air: 1.05, jumpV: 2.75, djumpV: 2.5 },
    style: 'sword', speed: 0.96, power: 1.1,
    specials: {
      // Estacas del Voivoda: brotan tres estacas del suelo delante de él
      nspec: {
        anim: 'raise', T: 48, S: 12, E: 24, iasa: 40, sfx: 'rock',
        ai: { kind: 'proj', range: [12, 48], dy: [-10, 4] },
        frame(f, M, mf) {
          if (mf !== 12 && mf !== 17 && mf !== 22) return;
          const i = (mf - 12) / 5, x = f.x + f.F * (13 + i * 10), gy = groundY(M, x, f.y);
          if (gy === null || Math.abs(gy - f.y) > 30) return;
          shoot(f, M, {
            kind: 'estaca', x, y: gy - 6, vx: 0, vy: 0, r: 3.4, life: 30, solid: false, pierce: 9, reflect: false, hit: null,
            update(p, M) { if (p.t === 3) { p.hit = { d: 6, a: 82, bk: 34, kg: 72, fx: 'big' }; H.Audio.sfx('rock'); M.fx.dust(x, gy, 0, 0.8); } if (p.t > 12) p.hit = null; },
            drawFn(c, p) { const k = p.t < 4 ? p.t / 4 : p.t > 22 ? Math.max(0, 1 - (p.t - 22) / 8) : 1; stake(c, p.x, gy, 15 * k, 1.5); },
          });
        },
      },
      // Carga del Dragón: tajo en carrera
      sspec: {
        anim: 'thrust', T: 40, S: 6, E: 14, once: true, sfx: 'swingH',
        vel: [[4, 14, 3.9, null]],
        hits: [hb(6, 14, 'wT', 0, 0, 3.8, 11, 40, 46, 88, { fx: 'big' }), hb(6, 14, 'body', 1, 0, 3.6, 8, 45, 40, 78)],
        ai: { kind: 'dash', range: [10, 60] },
        frame(f, M, mf) { if (!f.ground && mf <= 14) f.vy = Math.min(f.vy, 0.1); if (mf > 4 && mf < 14) M.fx.add({ k: 'dot', x: f.x - f.F * 3, y: f.y - H.rand(3, 13), vx: -f.F * 0.3, vy: 0, life: 14, max: 14, r: 1, c: '#b8202a' }); },
      },
      // Ascenso del Dragón: tajo giratorio hacia arriba
      uspec: {
        T: 50, S: 3, E: 22, ledge: 6, helpless: true, drift: 1, sfx: 'swingH',
        pose: (f, mf) => P({ fa1: 170, fa2: 0, w: 5, ba1: 50, ba2: 40, t: -4, fl1: 30, fl2: -60, bl1: -10, bl2: -40, r: mf > 4 && mf < 20 ? (mf - 4) * 45 : 0 }),
        vel: [[3, 20, 0.6, -3.25]],
        hits: [hb(3, 6, 'wT', 0, 0, 4, 9, 80, 50, 80, { fx: 'big' }), hb(7, 20, 'wT', 0, 0, 3.6, 2, 80, 30, 20, { rehit: 4 }), hb(21, 23, 'wT', 0, 0, 4.4, 5, 75, 60, 96, { fx: 'big' })],
        ai: { kind: 'recover', up: 66, side: 20 },
        frame(f, M, mf) { if (mf % 3 === 0 && mf < 22) M.fx.add({ k: 'dot', x: f.x + H.rand(-4, 4), y: f.y - H.rand(4, 12), vx: 0, vy: 0.4, life: 16, max: 16, r: 0.9, c: '#c8202a' }); },
      },
      // Parada y ejecución (como en VLAD)
      dspec: {
        anim: 'counter', T: 40, S: 4, E: 22, counter: [4, 22],
        ai: { kind: 'counter' },
        onCounter: counterTo('ejecucion', ['¡Ejecución!', 'Execution!'], '#ff5a5a'),
      },
      ejecucion: { anim: 'swingOver', T: 36, hits: [hb(5, 8, 'wT', 0, 0, 4.8, 16, 361, 64, 88, { fx: 'big', lag: 1.4 }), hb(5, 8, 'wM', 0, 0, 3.6, 13, 361, 60, 84)], vel: [[1, 6, 1.6, null]], sfx: 'swingH' },
    },
    ultra: {
      name: ['La Noche del Voivoda', 'The Voivode’s Night'],
      line: ['«¡Por la Cruz y por Valaquia!»', '“For the Cross and for Wallachia!”'],
      T: 180, lineT: 90,
      hit: { d: 28, a: 75, bk: 80, kg: 90 },
      fx: 'big',
      cam(U) { return { x: U.f.x * 0.5, y: -45, z: 3.6 }; },
      start(U, f, M) { U.data.vs = U.victims.map((v, i) => ({ v, x: v.x, y: v.y, i })); U.data.st = []; H.Audio.sfx('dark'); },
      update(U, f, M, t) {
        const d = U.data;
        f.ultraPose = () => (t < 130 ? P({ fa1: 178, fa2: 0, w: 0, ba1: 150, ba2: 10, t: -6, h: -15 }) : H.animAt('swingDown', Math.min(20, (t - 130) * 0.6), 6, 10, 20, {}));
        for (const o of d.vs) {
          const v = o.v;
          if (t >= 30 && t < 140 && (t - 30) % 14 === 0) {
            const k = ((t - 30) / 14) % 2 ? 1 : -1;
            d.st.push({ x: v.x + k * H.rand(2, 6), gy: o.y, t0: t, h: H.rand(14, 22) });
            v.addDamage(3); v.flash = 5; f.stats.dealt += 3; M.fx.hitSpark(v.x, v.y - 7, 9, 'big'); M.shake(4); H.Audio.sfx('rock');
          }
          v.y = o.y - (t >= 30 && t < 140 ? 6 + Math.abs(Math.sin((t - 30) * 0.23)) * 6 : 0);
        }
        if (t === 140) { M.shake(12); H.Audio.sfx('hit', 3); }
      },
      drawBack(c, U, M, t) {
        if (t < 0) return;
        const f = U.f, k = Math.min(1, t / 30);
        c.save();
        c.globalAlpha = 0.55 * k; c.fillStyle = '#3a0408'; c.fillRect(f.x - 400, -400, 800, 520);
        c.globalAlpha = k;
        glow(c, f.x - f.F * 30, -96, 40, '#ff3a2a', 0.5);
        c.fillStyle = '#c8202a'; c.beginPath(); c.arc(f.x - f.F * 30, -96, 18, 0, TAU); c.fill();
        c.fillStyle = '#e83a2a'; c.beginPath(); c.arc(f.x - f.F * 30 - 4, -99, 13, 0, TAU); c.fill();
        // Poenari en la peña
        c.fillStyle = '#12060a';
        const bx = f.x - f.F * 70;
        c.beginPath(); c.moveTo(bx - 40, 20); c.lineTo(bx - 22, -40); c.lineTo(bx - 8, -46); c.lineTo(bx + 10, -38); c.lineTo(bx + 30, 20); c.fill();
        c.fillRect(bx - 18, -64, 8, 22); c.fillRect(bx - 6, -58, 22, 14); c.fillRect(bx + 10, -70, 7, 26);
        for (const [tx, ty] of [[bx - 18, -64], [bx + 10, -70]]) { c.beginPath(); c.moveTo(tx - 1, ty); c.lineTo(tx + 4, ty - 7); c.lineTo(tx + 9, ty); c.fill(); }
        c.restore();
      },
      draw(c, U, M, t) {
        if (t < 0) return;
        for (const s of U.data.st) { const a = t - s.t0, k = a < 4 ? a / 4 : a > 40 ? Math.max(0, 1 - (a - 40) / 10) : 1; stake(c, s.x, s.gy, s.h * k, 1.6); }
      },
    },
  };

  // ======================= SAN RAFAEL ARCÁNGEL =======================
  CH.rafael = {
    id: 'rafael',
    name: ['San Rafael Arcángel', 'Saint Raphael the Archangel'],
    title: ['La Medicina de Dios', 'The Medicine of God'],
    bio: ['Acompañó a Tobías en su viaje, sanó a Tobit y ató al demonio Asmodeo. Su nombre significa «Dios sana».', 'He walked with Tobias on his journey, healed Tobit and bound the demon Asmodeus. His name means “God heals.”'],
    app: { skin: '#e8c2a2', hair: '#6a3a1a', hairStyle: 'curly', beard: 'none', robe: '#2f7a5e', mantle: '#efe2c0', robeLen: 0.82, belt: '#d8a840', sleeve: '#2f7a5e', longSleeve: true, boots: '#7a5030', foot: '#7a5030', bracer: '#d8a840', halo: true, angel: true, wingC: '#fffdf6', wingB: '#d4e6da', wingT: '#f0ecd8', wpn: 'staff' },
    alts: [{ robe: '#5a3a8a', sleeve: '#5a3a8a' }, { robe: '#2a5a9a', sleeve: '#2a5a9a', mantle: '#f2d890' }],
    stats: { weight: 90, run: 2.1, dashInit: 2.15, air: 1.2, airAccel: 0.08, jumps: 2, jumpV: 2.8, djumpV: 2.45, grav: 0.1, fall: 1.7 },
    style: 'staff', speed: 0.92, power: 0.96,
    specials: {
      // Bálsamo: frasco que cae en arco; si acierta, Rafael se cura un poco
      nspec: {
        anim: 'cast', T: 36, S: 12, E: 14, iasa: 30, sfx: 'swing',
        ai: { kind: 'proj', range: [20, 90], dy: [-6, 12] },
        frame(f, M, mf) {
          if (mf !== 12 || countProj(M, f, 'balsamo') > 1) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'balsamo', x: h[0], y: h[1] - 2, vx: f.F * 2.2, vy: -2.0, grav: 0.11, r: 2.4, life: 90,
            hit: { d: 8, a: 50, bk: 36, kg: 70, fx: 'light' },
            onHit(p, vic, M) { f.damage = Math.max(0, f.damage - 3); M.fx.text(f.x, f.y - 22, '+3%', '#a8ffb0', 4, 36); },
            onDie(p, M) { for (let i = 0; i < 8; i++) M.fx.add({ k: 'dot', x: p.x, y: p.y, vx: H.rand(-1, 1), vy: -H.rand(0.3, 1.4), life: 22, max: 22, r: 0.7, c: '#9affc0', g: 0.06 }); H.Audio.sfx('water'); },
            drawFn(c, p) { glow(c, p.x, p.y, 5, '#8affb8', 0.5); c.fillStyle = '#e8f8f0'; c.strokeStyle = '#2a4a3a'; c.lineWidth = 0.3; c.beginPath(); c.ellipse(p.x, p.y, 1.3, 1.8, p.t * 0.2, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#d8a840'; c.fillRect(p.x - 0.5, p.y - 2.6, 1, 1); },
          });
        },
      },
      // Viajero: se desliza veloz con el bastón girando
      sspec: {
        T: 40, S: 5, E: 20, once: true, intang: [3, 8], sfx: 'wind',
        pose: (f, mf) => P({ fa1: 95, fa2: 0, w: mf * 40, ba1: -30, ba2: 30, t: 20, fl1: 40, fl2: -40, bl1: -30, bl2: -30 }),
        vel: [[4, 20, 3.2, null]],
        hits: [hb(5, 18, 'wM', 0, 0, 4.2, 2.4, 45, 22, 10, { rehit: 4, fx: 'light' }), hb(19, 21, 'wT', 0, 0, 4.4, 6, 42, 48, 84, { fx: 'light' })],
        ai: { kind: 'dash', range: [10, 58] },
        frame(f, M, mf) { if (!f.ground && mf <= 20) f.vy = Math.min(f.vy, 0.1); if (mf % 2 === 0 && mf < 20) M.fx.add({ k: 'dot', x: f.x - f.F * 4, y: f.y - H.rand(2, 12), vx: -f.F * 0.5, vy: 0, life: 16, max: 16, r: 0.9, c: '#d8ffe8' }); },
      },
      uspec: {
        T: 50, S: 3, E: 28, ledge: 6, helpless: true, drift: 1.25, sfx: 'wind',
        pose: (f, mf) => P({ fa1: 165, fa2: 10, w: 0, ba1: 150, ba2: 10, t: -2, fl1: 20, fl2: -40, bl1: -10, bl2: -30 }),
        vel: [[3, 10, null, -3.3], [14, 22, null, -2.9]],
        hits: [hb(3, 9, 'body', 0, 0, 4.4, 5, 85, 34, 30, { fx: 'light' }), hb(14, 22, 'wT', 0, 0, 4.2, 7, 80, 52, 92, { fx: 'light' })],
        ai: { kind: 'recover', up: 76, side: 24 },
        frame(f, M, mf) { if (mf === 3 || mf === 14) { H.Audio.sfx('djump'); M.fx.ring(f.x, f.y - 3, '#d8ffe8', 5); } },
      },
      // Sanación: mantén Especial para curarte (con espera entre usos)
      dspec: {
        anim: 'pray', T: 30, S: 8, E: 10, sfx: 'harp',
        ai: { kind: 'melee' },
        start(f) { f.mvar.healed = 0; },
        frame(f, M, mf) {
          if (mf === 8 && (f.healCD || 0) <= 0 && (f.held.special || (f.cpuHold && f.cpuHold > 0)) && f.mvar.healed < 12) {
            f.mf = 7;
            if (f.cpuHold) f.cpuHold--;
            f.mvar.t = (f.mvar.t || 0) + 1;
            if (f.mvar.t % 8 === 0) { f.damage = Math.max(0, f.damage - 1); f.mvar.healed++; M.fx.add({ k: 'dot', x: f.x + H.rand(-5, 5), y: f.y - H.rand(0, 4), vx: 0, vy: -0.6, life: 26, max: 26, r: 0.9, c: '#9affc0' }); }
          }
          if (mf === 9 && f.mvar.healed > 0) { f.healCD = 420; M.fx.text(f.x, f.y - 22, '+' + f.mvar.healed + '%', '#a8ffb0', 4, 40); }
        },
        drawBack(c, f) { glow(c, f.x, f.y - 8, 12, '#9affc0', 0.35 + 0.15 * Math.sin(f.t * 0.3)); },
      },
    },
    ultra: {
      name: ['Las Cadenas de Asmodeo', 'The Chains of Asmodeus'],
      line: ['«Yo soy Rafael, uno de los siete ángeles que están ante el Señor»', '“I am Raphael, one of the seven angels who stand before the Lord”'],
      T: 176, lineT: 92,
      hit: { d: 26, a: 60, bk: 80, kg: 90 },
      fx: 'light',
      cam(U) { return { x: U.f.x * 0.6, y: -45, z: 3.6 }; },
      start(U, f) { U.data.vs = U.victims.map((v, i) => ({ v, x: v.x, y: v.y, i })); U.data.cx = f.x + f.F * 24; },
      update(U, f, M, t) {
        const d = U.data;
        f.ultraPose = () => P({ fa1: 120, fa2: -10, w: 0, ba1: 140, ba2: 20, t: -6, h: -10 });
        for (const o of d.vs) {
          const v = o.v, k = H.clamp((t - 30) / 40, 0, 1);
          v.x = H.lerp(o.x, d.cx + (o.i - (d.vs.length - 1) / 2) * 5, k);
          v.y = H.lerp(o.y, -16, k) + Math.sin(t * 0.2 + o.i) * 1.2;
          if (t > 70 && t < 150 && t % 16 === 0) { v.addDamage(3); v.flash = 5; f.stats.dealt += 3; M.fx.hitSpark(v.x, v.y - 7, 8, 'light'); H.Audio.sfx('shield'); }
        }
        if (t === 150) { f.damage = Math.max(0, f.damage - 10); M.fx.text(f.x, f.y - 24, '+10%', '#a8ffb0', 5, 50); M.shake(10); H.Audio.sfx('light'); }
      },
      drawBack(c, U, M, t) {
        if (t < 0) return;
        const d = U.data, k = Math.min(1, t / 30), cy = -24;
        c.save(); c.globalAlpha = k;
        glow(c, d.cx, cy, 40, '#b8ffd8', 0.45);
        c.strokeStyle = '#d8ffe8'; c.lineWidth = 0.8;
        c.beginPath(); c.arc(d.cx, cy, 26, 0, TAU); c.stroke();
        c.beginPath(); c.arc(d.cx, cy, 21, 0, TAU); c.stroke();
        for (let i = 0; i < 7; i++) { const a = t * 0.02 + (i / 7) * TAU; c.fillStyle = '#fff8d8'; c.beginPath(); c.arc(d.cx + Math.cos(a) * 23.5, cy + Math.sin(a) * 23.5, 1.3, 0, TAU); c.fill(); }
        c.restore();
      },
      draw(c, U, M, t) {
        if (t < 30) return;
        const d = U.data, cy = -24;
        c.save();
        for (const o of d.vs) {
          for (let j = 0; j < 4; j++) {
            const a = (j / 4) * TAU + 0.6, ex = d.cx + Math.cos(a) * 26, ey = cy + Math.sin(a) * 26, vx = o.v.x, vy = o.v.y - 7;
            c.strokeStyle = '#f8f0c0'; c.lineWidth = 0.7; c.setLineDash([1.2, 0.9]);
            c.beginPath(); c.moveTo(ex, ey); c.lineTo(vx, vy); c.stroke();
          }
        }
        c.setLineDash([]); c.restore();
      },
    },
  };

  // ======================= SAN ALEJANDRO NEVSKI =======================
  CH.nevski = {
    id: 'nevski',
    name: ['San Alejandro Nevski', 'Saint Alexander Nevsky'],
    title: ['Príncipe de Nóvgorod', 'Prince of Novgorod'],
    bio: ['Príncipe ruso que defendió la fe ortodoxa en la Batalla del Hielo y terminó su vida como monje. «Dios no está en la fuerza, sino en la verdad».', 'Russian prince who defended the Orthodox faith at the Battle on the Ice and ended his life as a monk. “God is not in might, but in truth.”'],
    app: { skin: '#e4be9e', hair: '#7a4a22', hairStyle: 'long', beard: 'short', beardC: '#7a4a22', shishak: '#c0c8d2', aventail: '#8a929e', robe: '#2a3a6a', armor: '#a4aeba', mail: true, robeLen: 0.62, belt: '#d8a840', sleeve: '#a4aeba', longSleeve: true, leg: '#a8202a', boots: '#7a2a14', foot: '#7a2a14', cape: '#a8202a', pauldron: '#a4aeba', halo: true, wpn: 'sword', shield: { kind: 'heater', c: '#a8202a', cross: '#e0b840' } },
    alts: [{ cape: '#1a3a6a', robe: '#6a1a1a', leg: '#1a3a6a', shield: { kind: 'heater', c: '#1a3a6a', cross: '#e0b840' } }, { cape: '#2a2a2a', shishak: '#d8b44a', pauldron: '#d8b44a' }],
    stats: { weight: 112, run: 1.85, dashInit: 1.95, air: 1.0, jumpV: 2.65, djumpV: 2.45, fall: 1.85 },
    style: 'sword', speed: 1.04, power: 1.12,
    specials: {
      // Hielo del lago: una ola de hielo recorre el suelo y congela un instante
      nspec: {
        anim: 'swingLow', T: 42, S: 12, E: 14, iasa: 36, sfx: 'swingH',
        ai: { kind: 'proj', range: [15, 110], dy: [-6, 4] },
        frame(f, M, mf) {
          if (mf !== 12 || countProj(M, f, 'hielo') > 0) return;
          const gy = groundY(M, f.x + f.F * 6, f.y);
          if (gy === null) { M.fx.spark(f.x + f.F * 6, f.y - 4, '#c8f0ff', 0.6); return; }
          shoot(f, M, {
            kind: 'hielo', x: f.x + f.F * 6, y: gy - 3, vx: f.F * 2.0, vy: 0, r: 3, life: 48, solid: false,
            hit: { d: 7, a: 70, bk: 34, kg: 64, fx: 'ice' },
            onHit(p, vic) { vic.freeze += 14; },
            update(p, M) { const g = groundY(M, p.x, p.y + 3); if (g === null) p.kill(M); else p.y = g - 3; if (p.t % 3 === 0) M.fx.add({ k: 'dot', x: p.x, y: p.y + 2, vx: 0, vy: -0.3, life: 18, max: 18, r: 0.7, c: '#e0f8ff' }); },
            drawFn(c, p) {
              const g = p.y + 3;
              for (let i = 0; i < 4; i++) { const x = p.x - p.F * i * 2.6, h = (5 - i) * 1.4 + Math.sin(p.t * 0.6 + i) * 0.5; c.fillStyle = i % 2 ? '#bfe8f8' : '#e8fbff'; c.strokeStyle = '#4a7a9a'; c.lineWidth = 0.3; c.beginPath(); c.moveTo(x - 1.4, g); c.lineTo(x, g - h); c.lineTo(x + 1.4, g); c.closePath(); c.fill(); c.stroke(); }
            },
          });
        },
      },
      // Carga de la druzhina: embestida con escudo, con armadura
      sspec: {
        anim: 'shove', T: 44, S: 6, E: 18, once: true, armor: [4, 18], armorK: 12, sfx: 'swingH',
        vel: [[4, 18, 3.0, null]],
        hits: [hb(6, 18, 'hB', 1.5, 0, 4.6, 10, 40, 52, 84, { fx: 'big' }), hb(6, 18, 'body', 1.5, 0, 4, 8, 45, 48, 78)],
        ai: { kind: 'dash', range: [10, 56] },
        frame(f, M, mf) { if (!f.ground && mf <= 18) f.vy = Math.min(f.vy, 0.2); if (f.ground && mf % 4 === 0 && mf < 18) M.fx.dust(f.x, f.y, -f.F, 0.6); },
      },
      uspec: {
        anim: 'uppercut', T: 50, S: 4, E: 22, ledge: 6, helpless: true, drift: 0.9, sfx: 'swingH',
        vel: [[4, 20, 0.5, -3.15]],
        hits: [hb(4, 8, 'wT', 0, 0, 4.2, 10, 82, 52, 82, { fx: 'big' }), hb(9, 22, 'wT', 0, 0, 3.4, 4, 80, 40, 60)],
        ai: { kind: 'recover', up: 62, side: 18 },
      },
      // Hielo quebrado: pisotón que levanta picos de hielo a ambos lados (en el aire, cae en picada)
      dspec: {
        T: 44, S: 6, E: 28, sfx: 'swingH',
        pose: (f, mf) => P({ fa1: 20, fa2: -10, w: -20, ba1: 120, ba2: 30, t: 14, h: 10, fl1: 70, fl2: -110, bl1: 30, bl2: -80 }),
        hits: [hb(6, 28, 'wT', 0, 0, 3.6, 11, 280, 32, 80, { fx: 'ice' }), hb(6, 28, 'fF', 0, 0.5, 3, 9, 280, 28, 78)],
        ai: { kind: 'trap', range: [4, 22] },
        start(f) { if (f.ground) { f.vy = -1.8; f.ground = null; f.state = 'attack'; } },
        frame(f, M, mf) { if (mf > 5 && mf < 30) f.vy = Math.max(f.vy, 3.6); },
        land(f, M) {
          if (f.mf < 5) return;
          for (const d of [-1, 1]) for (let i = 0; i < 3; i++) {
            const x = f.x + d * (6 + i * 6), gy = groundY(M, x, f.y);
            if (gy === null) continue;
            shoot(f, M, {
              kind: 'pico', x, y: gy - 4, vx: 0, vy: 0, r: 3, life: 26, solid: false, pierce: 9, reflect: false, F: d, hit: null,
              update(p) { if (p.t === 2 + i * 3) p.hit = { d: 6, a: 80, bk: 40, kg: 62, fx: 'ice' }; if (p.t > 8 + i * 3) p.hit = null; },
              drawFn(c, p) { const a = p.t - i * 3, k = a < 0 ? 0 : a < 3 ? a / 3 : Math.max(0, 1 - (a - 12) / 10); if (k <= 0) return; c.fillStyle = '#e0f8ff'; c.strokeStyle = '#4a7a9a'; c.lineWidth = 0.3; c.beginPath(); c.moveTo(p.x - 2, gy); c.lineTo(p.x + d * 0.6, gy - 10 * k); c.lineTo(p.x + 2, gy); c.closePath(); c.fill(); c.stroke(); },
            });
          }
          M.shake(5); H.Audio.sfx('break'); M.fx.dust(f.x, f.y, 0, 1.4);
          f.setState('land'); f.lag = 14;
          return true;
        },
      },
    },
    ultra: {
      name: ['La Batalla del Hielo', 'The Battle on the Ice'],
      line: ['«Dios no está en la fuerza, sino en la verdad»', '“God is not in might, but in truth”'],
      T: 178, lineT: 92,
      hit: { d: 28, a: 82, bk: 82, kg: 90 },
      fx: 'ice',
      cam(U) { return { x: U.f.x * 0.5, y: -40, z: 3.6 }; },
      start(U) { U.data.vs = U.victims.map((v, i) => ({ v, x: v.x, y: v.y, i })); },
      update(U, f, M, t) {
        f.ultraPose = () => (t < 110 ? P({ fa1: 150, fa2: 0, w: 10, ba1: 40, ba2: 60, t: -4, h: -10 }) : H.animAt('slam', Math.min(20, (t - 110) * 0.7), 6, 10, 20, {}));
        for (const o of U.data.vs) {
          const v = o.v;
          if (t > 40 && t < 110) v.y = o.y + Math.min(6, (t - 40) * 0.12);
          if (t >= 110) v.y = o.y + 6 - Math.min(40, (t - 110) * 1.6);
          if (t > 40 && t < 150 && t % 15 === 0) { v.addDamage(3); v.flash = 5; f.stats.dealt += 3; M.fx.hitSpark(v.x, v.y - 7, 8, 'ice'); H.Audio.sfx('break'); }
        }
        if (t === 110) { M.shake(14); H.Audio.sfx('water'); }
      },
      drawBack(c, U, M, t) {
        if (t < 0) return;
        const f = U.f, k = Math.min(1, t / 25);
        c.save();
        c.globalAlpha = 0.6 * k; c.fillStyle = '#cfe8f4'; c.fillRect(f.x - 400, -400, 800, 400);
        c.globalAlpha = 0.8 * k; c.fillStyle = '#e8f6ff'; c.fillRect(f.x - 400, -2, 800, 30);
        c.strokeStyle = '#4a7a9a'; c.lineWidth = 0.5;
        for (const o of U.data.vs) {
          const cr = Math.min(1, Math.max(0, (t - 30) / 40));
          for (let j = 0; j < 6; j++) { const a = (j / 6) * Math.PI + 0.2; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(o.x + Math.cos(a) * 18 * cr, o.y + Math.sin(a) * 4 * cr); c.stroke(); }
        }
        c.restore();
      },
      draw(c, U, M, t) {
        if (t < 110) return;
        for (const o of U.data.vs) {
          const a = t - 110, k = Math.max(0, 1 - a / 60);
          c.fillStyle = H.rgba('#e8fbff', 0.9 * k); c.fillRect(o.x - 5, o.v.y - 4, 10, o.y - o.v.y + 10);
          c.fillStyle = H.rgba('#9ad8f0', 0.8 * k); c.fillRect(o.x - 2.5, o.v.y - 4, 5, o.y - o.v.y + 10);
        }
      },
    },
  };

  // ======================= CABALLERO TEMPLARIO =======================
  CH.templario = {
    id: 'templario',
    name: ['Caballero Templario', 'Knight Templar'],
    title: ['Pobre soldado de Cristo', 'Poor Fellow-Soldier of Christ'],
    bio: ['Monje y guerrero a la vez, juró proteger a los peregrinos camino de Jerusalén. Su lema: «No a nosotros, Señor, sino a tu Nombre da gloria».', 'Monk and warrior at once, sworn to protect pilgrims on the road to Jerusalem. His motto: “Not to us, O Lord, but to Your Name give glory.”'],
    app: { skin: '#d8b090', hair: '#4a3a2a', hairStyle: 'short', beard: 'none', greatHelm: { c: '#bcc4ce', cross: '#c8202a' }, robe: '#f2efe6', crossC: '#c8202a', robeLen: 0.82, belt: '#4a3a2a', sleeve: '#8a94a2', longSleeve: true, leg: '#8a94a2', boots: '#5a5a64', foot: '#5a5a64', glove: '#5a5a64', pauldron: '#a4aeba', cape: '#f2efe6', bulk: 1.12, scale: 1.05, wpn: 'greatsword' },
    alts: [{ robe: '#1c1c1e', cape: '#1c1c1e', crossC: '#f2efe6' }, { greatHelm: { c: '#d8b44a', cross: '#c8202a' }, pauldron: '#d8b44a' }],
    stats: { weight: 122, run: 1.75, dashInit: 1.85, air: 0.95, jumpV: 2.55, djumpV: 2.35, grav: 0.11, fall: 1.95, ff: 3.0 },
    style: 'sword', speed: 1.12, power: 1.2,
    specials: {
      // Tajo de luz: carga y suelta una onda en media luna
      nspec: {
        anim: 'swingF', T: 40, S: 10, E: 12, iasa: 34, sfx: 'swingH',
        ai: { kind: 'proj', range: [15, 100], dy: [-10, 6], charge: 30 },
        frame(f, M, mf) {
          if (holdCharge(f, mf, 9, 50)) return;
          if (mf !== 10) return;
          const ch = f.mvar.ch || 0, h = hand(f);
          shoot(f, M, {
            kind: 'onda', x: h[0] + f.F * 4, y: h[1], vx: f.F * (2.2 + ch * 0.02), vy: 0, r: 3 + ch * 0.05, life: 34, pierce: 1, solid: false,
            hit: { d: 6 + ch * 0.18, a: 40, bk: 40 + ch * 0.4, kg: 60 + ch * 0.5, fx: 'light' },
            drawFn(c, p) { const k = 1 - p.t / 34; c.strokeStyle = H.rgba('#fff8e0', 0.9 * k + 0.1); c.lineWidth = 1.2; c.beginPath(); c.arc(p.x - p.F * p.r, p.y, p.r * 1.6, p.F > 0 ? -1.1 : Math.PI - 1.1, p.F > 0 ? 1.1 : Math.PI + 1.1); c.stroke(); c.strokeStyle = H.rgba('#c8202a', 0.8 * k); c.lineWidth = 0.5; c.stroke(); },
          });
        },
      },
      // Carga del Temple: tajo pesado en carrera, con armadura
      sspec: {
        anim: 'swingOver', T: 48, S: 10, E: 18, once: true, armor: [4, 16], armorK: 16, sfx: 'swingH',
        vel: [[3, 12, 2.8, null]],
        hits: [hb(10, 18, 'wT', 0, 0, 4.6, 15, 40, 56, 92, { fx: 'big' }), hb(10, 18, 'wM', 0, 0, 3.8, 12, 45, 50, 84)],
        ai: { kind: 'dash', range: [10, 50] },
        frame(f, M, mf) { if (!f.ground && mf <= 16) f.vy = Math.min(f.vy, 0.25); },
      },
      uspec: {
        anim: 'swingUp', T: 54, S: 6, E: 20, ledge: 8, helpless: true, drift: 0.75, sfx: 'swingH',
        vel: [[5, 18, 0.4, -3.05]],
        hits: [hb(6, 10, 'wT', 0, 0, 4.6, 12, 85, 56, 86, { fx: 'big' }), hb(11, 20, 'wT', 0, 0, 3.6, 5, 80, 44, 64)],
        ai: { kind: 'recover', up: 56, side: 14 },
      },
      // Clavar la espada: en el aire cae en picada; en el suelo hace temblar la tierra
      dspec: {
        T: 50, S: 8, E: 30, sfx: 'swingH',
        pose: (f, mf) => P({ fa1: -5, fa2: 0, w: 0, ba1: -5, ba2: 0, t: 18, h: 12, fl1: 50, fl2: -90, bl1: 20, bl2: -70 }),
        hits: [hb(8, 30, 'wT', 0, 0, 3.8, 13, 270, 36, 86, { fx: 'big' })],
        ai: { kind: 'trap', range: [4, 18] },
        start(f) { if (f.ground) { f.vy = -2.4; f.ground = null; f.state = 'attack'; } },
        frame(f, M, mf) { if (mf > 7 && mf < 32) f.vy = Math.max(f.vy, 3.9); },
        land(f, M) {
          if (f.mf < 7) return;
          shoot(f, M, { kind: 'temblor', x: f.x, y: f.y - 3, vx: 0, vy: 0, r: 14, life: 8, solid: false, pierce: 9, reflect: false, hit: { d: 9, a: 75, bk: 46, kg: 70, fx: 'big' }, drawFn(c, p) { c.strokeStyle = H.rgba('#fff4d0', 1 - p.t / 8); c.lineWidth = 1; c.beginPath(); c.ellipse(p.x, p.y + 3, 6 + p.t * 2.4, 2 + p.t * 0.5, 0, 0, TAU); c.stroke(); } });
          M.shake(7); H.Audio.sfx('rock'); M.fx.dust(f.x, f.y, 0, 2);
          f.setState('land'); f.lag = 18;
          return true;
        },
      },
    },
    ultra: {
      name: ['Non Nobis, Domine', 'Non Nobis, Domine'],
      line: ['«No a nosotros, Señor, sino a tu Nombre da gloria»', '“Not to us, O Lord, but to Your Name give glory”'],
      T: 175, lineT: 90,
      hit: { d: 30, a: 80, bk: 82, kg: 90 },
      fx: 'big',
      cam(U) { return { x: U.f.x * 0.5, y: -55, z: 3.4 }; },
      start(U, f) { U.data.vs = U.victims.map((v, i) => ({ v, x: v.x, y: v.y, i })); U.data.sx = U.victims.length ? U.victims[0].x : f.x + f.F * 20; },
      update(U, f, M, t) {
        f.ultraPose = () => P({ fa1: 178, fa2: 0, w: 0, ba1: 168, ba2: 0, t: -8, h: -20 });
        for (const o of U.data.vs) {
          const v = o.v;
          if (t > 40 && t < 118 && t % 13 === 0) { v.addDamage(2.5); v.flash = 4; f.stats.dealt += 2.5; M.fx.hitSpark(v.x, v.y - 7, 7, 'light'); H.Audio.sfx('shield'); }
          if (t >= 120) v.y = o.y - Math.min(30, (t - 120) * 1.4);
        }
        if (t === 120) { M.shake(16); H.Audio.sfx('hit', 3); for (const o of U.data.vs) { o.v.addDamage(6); f.stats.dealt += 6; } }
      },
      drawBack(c, U, M, t) {
        if (t < 0) return;
        const x = U.data.sx, k = Math.min(1, t / 30);
        c.save();
        glow(c, x, -40, 50, '#fff4c8', 0.5 * k);
        if (t >= 120) { const a = Math.min(1, (t - 120) / 10), q = Math.max(0, 1 - (t - 120) / 50); c.globalAlpha = q; c.fillStyle = '#fff8e0'; c.fillRect(x - 80 * a, -3, 160 * a, 6); c.fillRect(x - 3, -120 * a, 6, 120 * a + 4); }
        c.restore();
      },
      draw(c, U, M, t) {
        if (t < 0) return;
        const x = U.data.sx, fall = t < 100 ? -230 + t * 1.2 : Math.min(-6, -110 + (t - 100) * 5.2);
        c.save(); c.translate(x, fall);
        c.globalAlpha = Math.min(1, t / 20);
        glow(c, 0, -30, 26, '#fff4c8', 0.7);
        c.fillStyle = '#eef2f8'; c.strokeStyle = '#3a4050'; c.lineWidth = 0.8;
        c.beginPath(); c.moveTo(-5, -60); c.lineTo(5, -60); c.lineTo(5, 18); c.lineTo(0, 30); c.lineTo(-5, 18); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#c8202a'; c.fillRect(-1.2, -54, 2.4, 60);
        c.fillStyle = '#8a8f98'; c.fillRect(-17, -66, 34, 6); c.strokeRect(-17, -66, 34, 6);
        c.fillStyle = '#3a2a1a'; c.fillRect(-2.5, -86, 5, 20);
        c.fillStyle = '#d8b44a'; c.beginPath(); c.arc(0, -88, 4, 0, TAU); c.fill(); c.stroke();
        c.restore();
      },
    },
  };

  // ======================= SAN ANDRÉS APÓSTOL =======================
  CH.andres = {
    id: 'andres',
    name: ['San Andrés Apóstol', 'Saint Andrew the Apostle'],
    title: ['El Protoclito, el primer llamado', 'The First-Called'],
    bio: ['Pescador de Galilea y el primero en seguir a Cristo. Llevó el Evangelio a Escitia, la tierra que hoy es Rumanía, y murió en una cruz en forma de X.', 'A Galilean fisherman and the first to follow Christ. He brought the Gospel to Scythia, today’s Romania, and died on an X-shaped cross.'],
    app: { skin: '#c99a72', hair: '#d8d4cc', hairStyle: 'wild', beard: 'wild', beardC: '#dcd8d0', robe: '#2f7050', mantle: '#c8902a', robeLen: 0.9, sleeve: '#2f7050', longSleeve: false, belt: '#6a4426', bracer: '#6a4426', boots: '#6a4426', foot: '#6a4426', halo: true, wpn: 'saltire' },
    alts: [{ robe: '#8a2a2a', sleeve: '#8a2a2a', mantle: '#d8c8a0' }, { robe: '#2a4a7a', sleeve: '#2a4a7a', mantle: '#e0b84a' }],
    stats: { weight: 100, run: 1.9, dashInit: 2.0, air: 1.08, jumpV: 2.75, djumpV: 2.5 },
    style: 'staff', speed: 1.0, power: 1.04,
    specials: {
      // Cruz aspada: la lanza girando como bumerán y vuelve
      nspec: {
        anim: 'cast', T: 38, S: 12, E: 14, iasa: 32, sfx: 'swingH', wpnHide: true,
        ai: { kind: 'proj', range: [15, 80], dy: [-10, 6] },
        frame(f, M, mf) {
          if (mf !== 12 || countProj(M, f, 'aspa') > 0) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'aspa', x: h[0], y: h[1] - 2, vx: f.F * 3.0, vy: 0, r: 2.8, life: 110, pierce: 9, rehit: 18, solid: false,
            hit: { d: 6, a: 45, bk: 30, kg: 62, fx: 'gold' },
            update(p, M) {
              p.vx -= p.F * 0.1;
              if (p.t > 30) { const dy = (f.y - 8) - p.y; p.vy = H.clamp(dy * 0.06, -1.2, 1.2); if (Math.hypot(f.x - p.x, f.y - 8 - p.y) < 5) p.kill(M, true); }
            },
            drawFn(c, p) {
              c.save(); c.translate(p.x, p.y); c.rotate(p.t * 0.5);
              c.strokeStyle = '#2a1a0a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-4, -4); c.lineTo(4, 4); c.moveTo(4, -4); c.lineTo(-4, 4); c.stroke();
              c.strokeStyle = '#e0b84a'; c.lineWidth = 0.9; c.stroke();
              c.restore();
            },
          });
        },
      },
      // Red de Galilea: atrapa y jala al rival hacia Andrés
      sspec: {
        anim: 'throwF', T: 42, S: 12, E: 14, iasa: 36, sfx: 'swing',
        ai: { kind: 'proj', range: [10, 50], dy: [-8, 6] },
        frame(f, M, mf) {
          if (mf !== 12 || countProj(M, f, 'red') > 0) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'red', x: h[0] + f.F * 2, y: h[1], vx: f.F * 2.6, vy: -0.2, grav: 0.02, r: 3.2, life: 22, solid: false,
            hit: { d: 5, a: 150, bk: 38, kg: 22, fx: 'water' },
            onHit(p, vic) { vic.freeze += 10; },
            drawFn(c, p) {
              const r = 2 + Math.min(3, p.t * 0.25);
              c.strokeStyle = '#d8c8a0'; c.lineWidth = 0.35;
              for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(p.x + i * r * 0.4, p.y - r); c.lineTo(p.x + i * r * 0.4, p.y + r); c.stroke(); c.beginPath(); c.moveTo(p.x - r, p.y + i * r * 0.4); c.lineTo(p.x + r, p.y + i * r * 0.4); c.stroke(); }
              c.strokeStyle = '#8a6a3a'; c.lineWidth = 0.3; c.beginPath(); c.moveTo(f.x + f.pts.hF[0], f.y + f.pts.hF[1]); c.lineTo(p.x, p.y); c.stroke();
            },
          });
        },
      },
      uspec: {
        T: 50, S: 3, E: 24, ledge: 6, helpless: true, drift: 1, sfx: 'wind',
        pose: (f, mf) => P({ fa1: 170, fa2: 0, w: mf * 35, ba1: 150, ba2: 0, t: -4, fl1: 25, fl2: -50, bl1: -10, bl2: -35 }),
        vel: [[3, 22, null, -3.15]],
        hits: [hb(3, 21, 'wT', 0, 0, 4, 2.2, 88, 26, 14, { rehit: 4, fx: 'gold' }), hb(22, 24, 'wT', 0, 0, 4.6, 6, 82, 56, 98, { fx: 'gold' })],
        ai: { kind: 'recover', up: 66, side: 18 },
      },
      // Golpe en aspa: clava la cruz en el suelo y estalla en X
      dspec: {
        anim: 'slam', T: 46, S: 12, E: 16, sfx: 'swingH',
        hits: [hb(12, 16, 'wT', 0, 0, 4.6, 12, 80, 50, 80, { fx: 'gold' })],
        ai: { kind: 'melee' },
        frame(f, M, mf) {
          if (mf !== 14) return;
          const t0 = tip(f), gy = groundY(M, t0[0], f.y) ?? t0[1];
          for (const d of [-1, 1]) shoot(f, M, { kind: 'x', x: t0[0] + d * 3, y: gy - 6, vx: d * 1.4, vy: -1.4, r: 2.4, life: 18, solid: false, pierce: 9, reflect: false, F: d, hit: { d: 5, a: 60, bk: 36, kg: 60, fx: 'gold' }, drawFn(c, p) { c.strokeStyle = H.rgba('#ffe08a', 1 - p.t / 18); c.lineWidth = 1; c.beginPath(); c.moveTo(p.x - 2, p.y - 2); c.lineTo(p.x + 2, p.y + 2); c.moveTo(p.x + 2, p.y - 2); c.lineTo(p.x - 2, p.y + 2); c.stroke(); } });
          M.shake(4); H.Audio.sfx('rock');
        },
      },
    },
    ultra: {
      name: ['La Cruz de San Andrés', 'The Cross of Saint Andrew'],
      line: ['«¡Hemos hallado al Mesías!»', '“We have found the Messiah!”'],
      T: 176, lineT: 90,
      hit: { d: 28, a: 55, bk: 82, kg: 90 },
      fx: 'gold',
      cam(U) { return { x: U.f.x * 0.55, y: -48, z: 3.5 }; },
      start(U, f) { U.data.vs = U.victims.map((v, i) => ({ v, x: v.x, y: v.y, i })); U.data.cx = f.x + f.F * 26; },
      update(U, f, M, t) {
        const d = U.data;
        f.ultraPose = () => P({ fa1: 160, fa2: 0, w: 0, ba1: 160, ba2: 0, t: -6, h: -15 });
        for (const o of d.vs) {
          const v = o.v, k = H.clamp((t - 25) / 40, 0, 1), a = t > 70 ? (t - 70) * 0.06 : 0;
          const rx = (o.i - (d.vs.length - 1) / 2) * 6;
          v.x = H.lerp(o.x, d.cx + Math.cos(a) * rx, k);
          v.y = H.lerp(o.y, -26 + Math.sin(a) * rx, k);
          if (t > 70 && t < 150 && t % 14 === 0) { v.addDamage(3); v.flash = 5; f.stats.dealt += 3; M.fx.hitSpark(v.x, v.y - 7, 8, 'gold'); H.Audio.sfx('hit', 1); }
        }
        if (t === 150) { M.shake(12); H.Audio.sfx('light'); }
      },
      drawBack(c, U, M, t) {
        if (t < 0) return;
        const d = U.data, k = Math.min(1, t / 30), spin = t > 70 ? (t - 70) * 0.06 : 0;
        c.save(); c.translate(d.cx, -33); c.rotate(spin); c.globalAlpha = k;
        glow(c, 0, 0, 44, '#ffe8a0', 0.5);
        for (const a of [Math.PI / 4, -Math.PI / 4]) {
          c.save(); c.rotate(a);
          c.fillStyle = '#7a5230'; c.strokeStyle = '#2a1a0a'; c.lineWidth = 0.8;
          c.fillRect(-3, -42, 6, 84); c.strokeRect(-3, -42, 6, 84);
          c.fillStyle = '#f0c850'; c.fillRect(-1, -42, 2, 84);
          c.restore();
        }
        c.restore();
      },
    },
  };

  // ======================= SAN ALEJANDRO PERESVET =======================
  CH.peresvet = {
    id: 'peresvet',
    name: ['San Alejandro Peresvet', 'Saint Alexander Peresvet'],
    title: ['El monje guerrero', 'The Warrior Monk'],
    bio: ['Monje de la Lavra de la Trinidad, bendecido por San Sergio de Rádonezh. En Kulikovo salió a combatir con el hábito monástico y sin armadura.', 'A monk of the Trinity Lavra, blessed by Saint Sergius of Radonezh. At Kulikovo he rode out to battle in his monastic habit, without armor.'],
    app: { skin: '#dcb492', hair: '#3a2a1a', hairStyle: 'long', beard: 'long', beardC: '#3a2a1a', hood: '#16141c', hoodX: '#e8e2d2', robe: '#1c1a22', schema: '#e8e2d2', robeLen: 0.92, belt: '#3a2a1a', sleeve: '#1c1a22', longSleeve: true, boots: '#2a1a10', foot: '#2a1a10', bracer: '#3a2a1a', bulk: 1.1, halo: true, wpn: 'lance' },
    alts: [{ robe: '#2a1a12', sleeve: '#2a1a12', hood: '#2a1a12' }, { schema: '#d8b44a', hoodX: '#d8b44a' }],
    stats: { weight: 108, run: 1.95, dashInit: 2.05, air: 1.0, jumpV: 2.7, djumpV: 2.5 },
    style: 'staff', speed: 1.02, power: 1.12,
    specials: {
      // Oración: carga una bendición y estalla en luz a su alrededor
      nspec: {
        anim: 'raise', T: 40, S: 10, E: 14, sfx: 'light',
        ai: { kind: 'melee', charge: 30 },
        frame(f, M, mf) {
          if (holdCharge(f, mf, 9, 60)) return;
          if (mf === 10) { const ch = f.mvar.ch || 0; M.fx.ring(f.x, f.y - 8, '#fff4c0', 8 + ch * 0.12); M.shake(2 + ch * 0.05); }
        },
        hits: [hb(10, 14, 'body', 0, -1, 7, 7, 70, 44, 60, { fx: 'light', scale: 'ch' })],
        hit(f, vic, h, M) { const ch = f.mvar.ch || 0; vic.addDamage(ch * 0.12); },
        drawBack(c, f) { const ch = f.mvar.ch || 0; if (f.mf < 16) glow(c, f.x, f.y - 8, 8 + ch * 0.15, '#fff4c0', 0.5); },
      },
      // Embestida de Kulikovo: carga larga con la lanza
      sspec: {
        anim: 'thrust', T: 50, S: 8, E: 24, once: true, sfx: 'swingH',
        vel: [[6, 24, 3.7, null]],
        hits: [hb(8, 24, 'wT', 0, 0, 3.8, 12, 35, 52, 90, { fx: 'big' }), hb(8, 24, 'wM', 0, 0, 3, 8, 40, 44, 78)],
        ai: { kind: 'dash', range: [14, 80] },
        frame(f, M, mf) { if (!f.ground && mf <= 24) f.vy = Math.min(f.vy, 0.15); if (f.ground && mf % 3 === 0 && mf < 24) { M.fx.dust(f.x, f.y, -f.F, 0.7); if (mf % 6 === 0) H.Audio.sfx('step'); } },
      },
      uspec: {
        T: 52, S: 4, E: 24, ledge: 8, helpless: true, drift: 0.85, sfx: 'swing',
        pose: (f, mf) => P({ fa1: 178, fa2: 0, w: -2, ba1: 30, ba2: 40, t: -4, fl1: 30, fl2: -60, bl1: -15, bl2: -45, r: mf > 6 && mf < 22 ? -(mf - 6) * 22.5 : 0 }),
        vel: [[4, 22, null, -3.1]],
        hits: [hb(4, 9, 'wT', 0, 0, 4, 10, 85, 50, 84, { fx: 'big' }), hb(10, 24, 'wT', 0, 0, 3.4, 4, 85, 40, 60)],
        ai: { kind: 'recover', up: 64, side: 16 },
      },
      // Ni un paso atrás: contraataque con la lanza
      dspec: {
        anim: 'counter', T: 40, S: 4, E: 22, counter: [4, 22],
        ai: { kind: 'counter' },
        onCounter: counterTo('lanzada', ['¡Ni un paso atrás!', 'Not one step back!'], '#fff4c0'),
      },
      lanzada: { anim: 'thrust', T: 34, hits: [hb(5, 9, 'wT', 0, 0, 4.4, 14, 361, 62, 86, { fx: 'big' }), hb(5, 9, 'wM', 0, 0, 3.4, 11, 361, 58, 80)], vel: [[1, 8, 1.8, null]], sfx: 'swingH' },
    },
    ultra: {
      name: ['Duelo de Kulikovo', 'The Duel at Kulikovo'],
      line: ['«¡Con la Cruz de Cristo por armadura!»', '“With the Cross of Christ for armor!”'],
      T: 175, lineT: 88,
      hit: { d: 30, a: 40, bk: 84, kg: 90 },
      fx: 'big',
      cam(U) { return { x: U.f.x * 0.6, y: -40, z: 3.6 }; },
      start(U, f, M) {
        const m = M.stage.main;
        U.data.dir = f.F; U.data.x0 = f.x - f.F * 50; U.data.x1 = f.x + f.F * 70; U.data.oy = f.y;
        U.data.vs = U.victims.map((v) => ({ v, x: v.x, y: v.y, caught: false }));
        f.ground = null;
      },
      update(U, f, M, t) {
        const d = U.data;
        f.F = d.dir;
        f.ultraPose = () => P({ fa1: 90, fa2: -5, w: -3, ba1: 60, ba2: 40, t: 8, fl1: 70, fl2: -80, bl1: 50, bl2: -70 });
        const k = H.clamp((t - 40) / 70, 0, 1);
        f.x = H.lerp(d.x0, d.x1, H.ease.in(k));
        f.y = -9;
        if (t > 40 && t < 110 && t % 7 === 0) { H.Audio.sfx('step'); M.fx.dust(f.x - f.F * 5, 0, -f.F, 0.9); }
        for (const o of d.vs) {
          const v = o.v;
          if (!o.caught && (v.x - f.x) * f.F < 12 && t > 40) { o.caught = true; v.addDamage(10); v.flash = 8; f.stats.dealt += 10; M.fx.hitSpark(v.x, v.y - 7, 16, 'big'); M.shake(14); H.Audio.sfx('hit', 2.6); M.slow = 20; }
          if (o.caught) { v.x = f.x + f.F * 14; v.y = f.y - 6; v.F = -f.F; }
        }
      },
      drawBack(c, U, M, t) {
        if (t < 0) return;
        const f = U.f, k = Math.min(1, t / 25);
        c.save(); c.globalAlpha = 0.35 * k; c.fillStyle = '#e8d8b0';
        for (let i = 0; i < 12; i++) c.fillRect(f.x - 300 + ((i * 53 + t * 6) % 600), -60 + (i % 4) * 14, 30, 1.2);
        c.restore();
        H.drawHorse(c, f.x, 0, f.F, t * 1.4, '#3a2a22', '#1c1a22');
      },
      end(U, f, M) { f.y = 0; f.x = H.clamp(f.x, M.stage.main.x1 + 6, M.stage.main.x2 - 6); f.ground = M.stage.plats[0]; },
    },
  };

  // ======================= SAN ESTEBAN EL GRANDE =======================
  CH.esteban = {
    id: 'esteban',
    name: ['San Esteban el Grande', 'Saint Stephen the Great'],
    title: ['Atleta de Cristo', 'Athlete of Christ'],
    bio: ['Príncipe de Moldavia y primo de Vlad. Ganó decenas de batallas defendiendo a los cristianos, y después de cada victoria levantaba una iglesia o un monasterio.', 'Prince of Moldavia and cousin of Vlad. He won dozens of battles defending Christians, and after each victory he raised a church or a monastery.'],
    app: { skin: '#e2ba98', hair: '#5a3418', hairStyle: 'long', beard: 'none', mustache: '#5a3418', crown: '#e0b840', robe: '#2a4a8a', mantle: '#a82a2a', robeLen: 0.8, belt: '#d8b44a', sleeve: '#2a4a8a', longSleeve: true, boots: '#6a1a1a', foot: '#6a1a1a', bracer: '#d8b44a', halo: true, wpn: 'mace' },
    alts: [{ robe: '#6a1a2a', sleeve: '#6a1a2a', mantle: '#1a3a6a' }, { robe: '#2a5a3a', sleeve: '#2a5a3a', mantle: '#d8c890' }],
    stats: { weight: 106, run: 1.95, dashInit: 2.0, air: 1.04, jumpV: 2.7, djumpV: 2.5 },
    style: 'sword', speed: 1.0, power: 1.1,
    specials: {
      // Arqueros moldavos: una lluvia de flechas cae delante
      nspec: {
        anim: 'point', T: 44, S: 12, E: 14, iasa: 38, sfx: 'swing',
        ai: { kind: 'proj', range: [20, 70], dy: [-12, 6] },
        frame(f, M, mf) {
          if (mf !== 12 || countProj(M, f, 'flecha') > 2) return;
          for (let i = 0; i < 4; i++) {
            shoot(f, M, {
              kind: 'flecha', x: f.x + f.F * (14 + i * 9) - f.F * 22, y: f.y - 80 - i * 6, vx: f.F * 0.7, vy: 2.6, r: 1.6, life: 70,
              hit: { d: 4, a: 70, bk: 26, kg: 46, fx: 'big' },
              drawFn(c, p) { const a = Math.atan2(p.vy, p.vx), ca = Math.cos(a), sa = Math.sin(a); c.strokeStyle = '#5a3a1a'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(p.x - ca * 6, p.y - sa * 6); c.lineTo(p.x, p.y); c.stroke(); c.fillStyle = '#d8d8e0'; c.beginPath(); c.moveTo(p.x + ca * 1.5, p.y + sa * 1.5); c.lineTo(p.x - sa * 0.8, p.y + ca * 0.8); c.lineTo(p.x + sa * 0.8, p.y - ca * 0.8); c.fill(); c.fillStyle = '#f2efe6'; c.fillRect(p.x - ca * 6 - 0.5, p.y - sa * 6 - 0.5, 1, 1); },
            });
          }
        },
      },
      // Carga de los răzeși: golpe de maza en carrera
      sspec: {
        anim: 'swingF', T: 42, S: 8, E: 16, once: true, sfx: 'swingH',
        vel: [[4, 16, 3.4, null]],
        hits: [hb(8, 16, 'wT', 0, 0, 4, 12, 45, 50, 86, { fx: 'big' }), hb(8, 16, 'wM', 0, 0, 3, 9, 45, 44, 78)],
        ai: { kind: 'dash', range: [10, 56] },
        frame(f, M, mf) { if (!f.ground && mf <= 16) f.vy = Math.min(f.vy, 0.15); },
      },
      uspec: {
        anim: 'uppercut', T: 50, S: 3, E: 22, ledge: 6, helpless: true, drift: 1, sfx: 'swingH',
        vel: [[3, 20, 0.5, -3.2]],
        hits: [hb(3, 7, 'wT', 0, 0, 4.4, 10, 84, 52, 84, { fx: 'big' }), hb(8, 22, 'wT', 0, 0, 3.6, 4, 82, 40, 60)],
        ai: { kind: 'recover', up: 64, side: 18 },
      },
      // Fortaleza: golpe de maza al suelo con onda a ambos lados (en el aire, cae en picada)
      dspec: {
        T: 46, S: 7, E: 28, sfx: 'swingH',
        pose: (f, mf) => P({ fa1: 30, fa2: -10, w: -10, ba1: 110, ba2: 40, t: 14, h: 10, fl1: 70, fl2: -110, bl1: 30, bl2: -80 }),
        hits: [hb(7, 28, 'wT', 0, 0, 3.8, 12, 280, 32, 80, { fx: 'big' })],
        ai: { kind: 'trap', range: [4, 18] },
        start(f) { if (f.ground) { f.vy = -2.0; f.ground = null; f.state = 'attack'; } },
        frame(f, M, mf) { if (mf > 6 && mf < 30) f.vy = Math.max(f.vy, 3.5); },
        land(f, M) {
          if (f.mf < 6) return;
          for (const d of [-1, 1]) shoot(f, M, { kind: 'onda', x: f.x + d * 4, y: f.y - 2, vx: d * 1.8, vy: 0, r: 2.6, life: 20, solid: false, pierce: 9, reflect: false, F: d, hit: { d: 6, a: 70, bk: 40, kg: 60, fx: 'big' }, drawFn(c, p) { const k = 1 - p.t / 20; c.strokeStyle = H.rgba('#f8e8c0', k); c.lineWidth = 1; c.beginPath(); c.arc(p.x, p.y + 2, 3 + p.t * 0.2, Math.PI, 0); c.stroke(); } });
          M.shake(5); H.Audio.sfx('rock'); M.fx.dust(f.x, f.y, 0, 1.5);
          f.setState('land'); f.lag = 14;
          return true;
        },
      },
    },
    ultra: {
      name: ['Atleta de Cristo', 'Athlete of Christ'],
      line: ['«Tras cada victoria, una iglesia para Dios»', '“After every victory, a church for God”'],
      T: 178, lineT: 92,
      hit: { d: 28, a: 60, bk: 82, kg: 90 },
      fx: 'big',
      cam(U) { return { x: U.f.x * 0.5, y: -45, z: 3.5 }; },
      start(U, f) { U.data.vs = U.victims.map((v, i) => ({ v, x: v.x, y: v.y, i })); U.data.ox = f.x; U.data.oy = f.y; U.data.ghost = []; },
      update(U, f, M, t) {
        const d = U.data;
        f.ultraPose = () => H.animAt('swingF', (t % 14) * 1.4, 6, 10, 20, {});
        const tg = d.vs.length ? d.vs[0] : null;
        if (t >= 30 && t < 130 && tg) {
          const side = Math.floor((t - 30) / 10) % 2 ? 1 : -1;
          f.x = tg.x - side * 12; f.F = side; f.y = tg.y;
          if ((t - 30) % 10 === 4) {
            d.ghost.push({ x: f.x, y: f.y, F: f.F, t0: t });
            for (const o of d.vs) { o.v.addDamage(2.5); o.v.flash = 4; f.stats.dealt += 2.5; M.fx.hitSpark(o.v.x, o.v.y - 7, 8, 'big'); }
            H.Audio.sfx('hit', 1.1); M.shake(3);
          }
        }
        if (t === 130) { f.x = d.ox; f.y = d.oy; f.F = tg ? H.sign(tg.x - f.x) || 1 : f.F; }
        if (t === 150) { M.shake(12); H.Audio.sfx('ko'); }
      },
      drawBack(c, U, M, t) {
        if (t < 0) return;
        const f = U.f, k = Math.min(1, t / 30), mx = (U.data.vs[0] ? U.data.vs[0].x : f.x);
        c.save();
        c.globalAlpha = 0.5 * k; c.fillStyle = '#c8ccd4';
        for (let i = 0; i < 8; i++) { const y = -20 - i * 9 + Math.sin(t * 0.03 + i) * 3; c.fillRect(f.x - 300 + ((i * 70 + t * (i % 2 ? 0.6 : -0.6)) % 600 + 600) % 600, y, 120, 5); }
        if (t > 120) {
          // el monasterio que se levanta tras la victoria
          const r = Math.min(1, (t - 120) / 30);
          c.globalAlpha = r; c.fillStyle = '#efe6d2'; c.strokeStyle = '#4a3a2a'; c.lineWidth = 0.6;
          const bx = mx, by = -4;
          c.fillRect(bx - 22, by - 26 * r, 44, 26 * r); c.strokeRect(bx - 22, by - 26 * r, 44, 26 * r);
          c.fillStyle = '#5a3a2a'; c.beginPath(); c.moveTo(bx - 26, by - 26 * r); c.lineTo(bx, by - 40 * r); c.lineTo(bx + 26, by - 26 * r); c.fill();
          c.fillStyle = '#efe6d2'; c.fillRect(bx - 5, by - 52 * r, 10, 16 * r);
          c.fillStyle = '#5a3a2a'; c.beginPath(); c.moveTo(bx - 7, by - 52 * r); c.lineTo(bx, by - 62 * r); c.lineTo(bx + 7, by - 52 * r); c.fill();
          c.fillStyle = '#e0b840'; c.fillRect(bx - 0.6, by - 70 * r, 1.2, 8); c.fillRect(bx - 2.5, by - 67 * r, 5, 1.2);
        }
        c.restore();
      },
      draw(c, U, M, t) {
        if (t < 0) return;
        for (const g of U.data.ghost) {
          const a = t - g.t0; if (a > 16) continue;
          c.save(); c.globalAlpha = 0.5 * (1 - a / 16); c.strokeStyle = '#fff8e0'; c.lineWidth = 1.4;
          c.beginPath(); c.arc(g.x + g.F * 6, g.y - 8, 8, g.F > 0 ? -1.4 : Math.PI - 1.4, g.F > 0 ? 1.0 : Math.PI + 1.0); c.stroke(); c.restore();
        }
      },
    },
  };

  // ======================= atuendos más fuertes para los demás =======================
  const STYLE = {
    moises: { bracer: '#6a4426', boots: '#5a3a22', sash: '#d8a840' },
    elias: { bracer: '#3a2a1a', boots: '#3a2a1a', scarf: '#c8502a' },
    nicolas: { bracer: '#e0b84a', boots: '#3a2a20' },
    pedro: { bracer: '#5a3a22', boots: '#4a3020', sash: '#d9a63a' },
    pablo: { armor: '#b8bfca', pauldron: '#c8ccd4', pauldronT: '#e0b84a', bracer: '#c8ccd4', boots: '#5a4030', belt: '#e0b84a' },
    juan: { bracer: '#4a2a14', boots: '#4a2a14' },
    david: { headband: '#b02a2a', scarf: '#b02a2a', bracer: '#7a4a22', boots: '#7a5030' },
    sanson: { bracer: '#d9b44a', belt: '#d9b44a', boots: '#3a2a14' },
    miguel: { pauldron: '#e0b040', pauldronT: '#fff0a0', bracer: '#e0b040', boots: '#c89020' },
    gabriel: { bracer: '#d8a840', sash: '#3a6ab0' },
    jorge: { pauldron: '#9aa4b0', bracer: '#9aa4b0', boots: '#4a4a54' },
    constantino: { pauldron: '#d8b048', bracer: '#d8b048', boots: '#6a4020' },
    balduino: { pauldron: '#9aa4b0', bracer: '#9aa4b0', boots: '#4a4a54', glove: '#5a5a64' },
  };
  for (const id in STYLE) if (CH[id]) Object.assign(CH[id].app, STYLE[id]);
})();
