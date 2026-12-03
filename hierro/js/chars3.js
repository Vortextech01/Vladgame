// Hierro con Hierro — personajes III: San Miguel, San Gabriel, San Jorge, Constantino, Balduino IV.
(function () {
  'use strict';
  const hb = H.hb, P = H.pose, TAU = Math.PI * 2;
  const CH = H.CHARS;
  const shoot = H.shoot, countProj = H.countProj, hand = H.handPos, holdCharge = H.holdCharge, ground = H.groundBelow;
  const tip = (f) => [f.x + f.pts.wT[0], f.y + f.pts.wT[1]];
  function glow(c, x, y, r, col, a) {
    const g = c.createRadialGradient(x, y, 0.5, x, y, r);
    g.addColorStop(0, H.rgba(col, a)); g.addColorStop(1, H.rgba(col, 0));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  // caballo blanco (para San Jorge)
  function horse(c, x, y, F, t, col, cap) {
    const g = Math.sin(t * 0.55);
    c.save(); c.translate(x, y); c.scale(F, 1);
    c.strokeStyle = '#2a1a1a'; c.lineCap = 'round';
    for (const [lx, ph] of [[-4.5, 0], [-3, 2.2], [4, 1.1], [5.5, 3.1]]) {
      const a = Math.sin(t * 0.55 + ph) * 0.7;
      c.lineWidth = 1.3; c.beginPath(); c.moveTo(lx, -8); c.lineTo(lx + Math.sin(a) * 3, -4); c.lineTo(lx + Math.sin(a) * 4 + 0.8, 0); c.stroke();
      c.strokeStyle = col; c.lineWidth = 0.8; c.beginPath(); c.moveTo(lx, -8); c.lineTo(lx + Math.sin(a) * 3, -4); c.lineTo(lx + Math.sin(a) * 4 + 0.8, 0); c.stroke(); c.strokeStyle = '#2a1a1a';
    }
    c.fillStyle = col; c.lineWidth = 0.4;
    c.beginPath(); c.ellipse(0, -10 + g * 0.4, 7.5, 3.6, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(5, -11); c.lineTo(8.5, -17 + g * 0.3); c.lineTo(11.5, -15.5); c.lineTo(9.5, -13.5); c.lineTo(7, -8); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#d8d0c0'; c.beginPath(); c.moveTo(4.5, -12); c.lineTo(8, -18); c.lineTo(7.4, -13); c.fill();
    c.fillStyle = '#e8e0d0'; c.beginPath(); c.moveTo(-7, -11); c.quadraticCurveTo(-11, -9 + g, -10, -4); c.lineTo(-8.5, -9); c.fill();
    if (cap) { c.fillStyle = cap; c.beginPath(); c.moveTo(-6, -12); c.lineTo(5, -12); c.lineTo(6, -6.5); c.lineTo(-6.5, -6.5); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f2efe6'; c.fillRect(-0.6, -11.5, 1.2, 4.5); c.fillRect(-2, -10, 4, 1.2); }
    c.fillStyle = '#1a1010'; c.fillRect(9.7, -16.2, 0.6, 0.6);
    c.restore();
  }
  H.drawHorse = horse;
  function knight(c, x, y, F, t, a, shieldC, crossC) {
    c.save(); c.globalAlpha *= a;
    horse(c, x, y, F, t, '#f4f0ff', '#b8c8ff');
    c.fillStyle = '#e8eeff'; c.strokeStyle = '#3a4a8a'; c.lineWidth = 0.3;
    c.fillRect(x - 1.5, y - 20, 3, 8); c.beginPath(); c.arc(x, y - 21.5, 1.6, 0, TAU); c.fill();
    c.fillStyle = shieldC; c.fillRect(x - F * 2.5 - 1, y - 18, 2.4, 3.4);
    c.fillStyle = crossC; c.fillRect(x - F * 2.5 - 0.3, y - 17.6, 0.8, 2.6);
    c.strokeStyle = '#fffbe8'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(x - F * 2, y - 16); c.lineTo(x + F * 14, y - 18); c.stroke();
    c.restore();
  }

  // ======================= SAN MIGUEL ARCÁNGEL =======================
  CH.miguel = {
    id: 'miguel',
    name: ['San Miguel Arcángel', 'Saint Michael the Archangel'],
    title: ['Príncipe de la milicia celestial', 'Prince of the Heavenly Host'],
    bio: ['«¿Quién como Dios?» Venció al dragón y lo arrojó del cielo. Defiende a la Iglesia de Cristo en la batalla.', '“Who is like God?” He defeated the dragon and cast it out of heaven. He defends the Church of Christ in battle.'],
    app: { skin: '#e2b48c', hair: '#c8902a', hairStyle: 'curly', beard: 'none', robe: '#b02a2a', robeLen: 0.5, belt: '#7a5020', sleeve: '#b02a2a', armor: '#e0b040', leg: '#d8a070', thigh: '#b02a2a', foot: '#7a5020', halo: true, angel: true, wingC: '#fbf8f0', wingB: '#d8cdb8', wingT: '#f4dca0', wpn: 'flameSword' },
    alts: [{ robe: '#2a4a9a', sleeve: '#2a4a9a', thigh: '#2a4a9a' }, { robe: '#e8e4dc', sleeve: '#e8e4dc', thigh: '#e8e4dc', armor: '#b8c4d4' }],
    stats: { weight: 98, run: 2.05, dashInit: 2.1, air: 1.2, airAccel: 0.08, jumps: 2, jumpV: 2.8, djumpV: 2.45, fall: 1.75 },
    style: 'sword', speed: 0.94, power: 1.04,
    normalFx: 'fire',
    specials: {
      nspec: {
        anim: 'cast', T: 34, S: 11, E: 13, iasa: 28, sfx: 'light',
        ai: { kind: 'proj', range: [20, 130], dy: [-8, 6] },
        frame(f, M, mf) {
          if (mf !== 11) return;
          if (countProj(M, f, 'lux') > 0) { M.fx.spark(f.x + f.F * 6, f.y - 8, '#ffd', 0.5); return; }
          const h = hand(f);
          shoot(f, M, {
            kind: 'lux', x: h[0], y: h[1] - 1, vx: f.F * 3.3, vy: 0, r: 1.9, life: 46, pierce: 1,
            hit: { d: 7, a: 40, bk: 34, kg: 78, fx: 'light' },
            drawFn(c, p) {
              glow(c, p.x, p.y, 6, '#ffe8a0', 0.6);
              c.strokeStyle = '#fff8d8'; c.lineWidth = 1; c.beginPath(); c.moveTo(p.x - p.F * 7, p.y); c.lineTo(p.x + p.F * 2, p.y); c.stroke();
              c.fillStyle = '#ffd860'; c.beginPath(); c.moveTo(p.x + p.F * 4, p.y); c.lineTo(p.x + p.F * 1.5, p.y - 1.2); c.lineTo(p.x + p.F * 1.5, p.y + 1.2); c.fill();
            },
          });
        },
      },
      sspec: {
        anim: 'thrust', T: 40, S: 5, E: 18, once: true, sfx: 'fire',
        vel: [[4, 17, 3.0, 0]],
        hits: [hb(5, 15, 'wT', 0, 0, 3.6, 1.6, 40, 18, 8, { rehit: 3, fx: 'fire' }), hb(5, 15, 'body', 1, 0, 3.6, 1.6, 40, 18, 8, { rehit: 3 }), hb(16, 18, 'wT', 0, 0, 4.2, 6, 38, 52, 96, { fx: 'fire' })],
        ai: { kind: 'dash', range: [8, 52] },
        frame(f, M, mf) { if (mf <= 18) f.vy = 0; if (mf > 3 && mf < 18 && mf % 2) M.fx.ember(f.x - f.F * 4, f.y - H.rand(4, 12)); },
      },
      uspec: {
        T: 50, S: 4, E: 26, ledge: 6, helpless: true, drift: 1.1, sfx: 'wind',
        pose: (f, mf) => P({ fa1: 175, fa2: 0, w: 0, ba1: 140, ba2: 20, t: -4, h: -10, fl1: 25, fl2: -55, bl1: -10, bl2: -40 }),
        vel: [[4, 24, null, -3.1]],
        hits: [hb(4, 24, 'wT', 0, 0, 3.4, 1.8, 88, 30, 18, { rehit: 4, fx: 'fire' }), hb(4, 24, 'body', 0, -2, 4.2, 1.5, 88, 30, 18, { rehit: 4 }), hb(25, 27, 'wT', 0, 0, 4.4, 6, 80, 58, 102, { g: 1, fx: 'fire' })],
        ai: { kind: 'recover', up: 70, side: 24 },
        frame(f, M, mf) { if (mf % 3 === 0 && mf < 26) M.fx.add({ k: 'dot', x: f.x + H.rand(-4, 4), y: f.y + 1, vx: 0, vy: 0.5, life: 18, max: 18, r: 0.8, c: '#fff4d0' }); },
      },
      dspec: {
        T: 46, S: 7, E: 30, sfx: 'swingH',
        pose: (f, mf) => P({ fa1: 25, fa2: -10, w: -15, ba1: 110, ba2: 40, t: 12, h: 10, fl1: 70, fl2: -110, bl1: 30, bl2: -80 }),
        hits: [hb(7, 30, 'wT', 0, 0, 3.8, 12, 280, 30, 80, { fx: 'fire' }), hb(7, 30, 'fF', 0, 0.5, 3, 10, 280, 26, 78)],
        ai: { kind: 'trap', range: [4, 18] },
        start(f) { if (f.ground) { f.vy = -2.2; f.ground = null; f.state = 'attack'; } },
        frame(f, M, mf) { if (mf > 6 && mf < 32) f.vy = Math.max(f.vy, 3.4); if (mf > 5 && mf % 2) M.fx.ember(f.x + H.rand(-2, 2), f.y - 4); },
        land(f, M) {
          if (f.mf < 5) return;
          for (const d of [-1, 1]) {
            shoot(f, M, {
              kind: 'flama', x: f.x + d * 4, y: f.y - 2, vx: d * 1.6, vy: 0, r: 3, life: 26, solid: false, pierce: 9, reflect: false, F: d,
              hit: { d: 6, a: 75, bk: 42, kg: 62, fx: 'fire' },
              update(p) { if (p.t % 2 === 0) M.fx.ember(p.x, p.y); },
              drawFn(c, p) { const k = 1 - p.t / 26; c.fillStyle = H.rgba('#ff7a20', 0.9 * k); c.beginPath(); c.moveTo(p.x - 2.5, p.y + 2); c.quadraticCurveTo(p.x, p.y - 6 * k - 2, p.x + 2.5, p.y + 2); c.fill(); c.fillStyle = H.rgba('#ffe070', k); c.beginPath(); c.moveTo(p.x - 1.2, p.y + 2); c.quadraticCurveTo(p.x, p.y - 3 * k, p.x + 1.2, p.y + 2); c.fill(); },
            });
          }
          M.shake(4); H.Audio.sfx('fire'); M.fx.dust(f.x, f.y, 0, 1.6);
          f.setState('land'); f.lag = 14;
          return true;
        },
      },
    },
    ultra: {
      name: ['¿Quién como Dios?', 'Who Is Like God?'],
      line: ['«¡Quis ut Deus! El dragón es arrojado del cielo»', '“Quis ut Deus! The dragon is cast out of heaven”'],
      T: 170, lineT: 90,
      hit: { d: 30, a: 60, bk: 80, kg: 90 },
      fx: 'fire',
      cam(U) { return { x: U.f.x * 0.5, y: -60, z: 4.2 }; },
      start(U, f, M) { U.data.vs = U.victims.map((v, i) => ({ v, x: v.x, y: v.y, i })); U.data.ox = f.x; U.data.oy = f.y; H.Audio.sfx('light'); },
      update(U, f, M, t) {
        const d = U.data;
        f.ultraPose = () => (t < 60 ? P({ fa1: 178, fa2: 0, w: 0, ba1: 150, t: -6, h: -15, fl1: 15, fl2: -30, bl1: -10, bl2: -30 }) : H.animAt('swingDown', (t - 60) % 20, 6, 10, 20, {}));
        f.y = d.oy - Math.min(40, t * 0.8);
        for (const o of d.vs) {
          const v = o.v, k = Math.min(1, t / 50);
          v.x = H.lerp(o.x, f.x + f.F * (10 + o.i * 4), k);
          v.y = H.lerp(o.y, f.y - 4, k) + Math.sin(t * 0.3 + o.i) * 1.5;
          v.F = -f.F;
          if (t >= 60 && t < 140 && (t - 60) % 20 === 8) { v.addDamage(4); v.flash = 6; f.stats.dealt += 4; M.fx.hitSpark(v.x, v.y - 7, 10, 'fire'); M.shake(5); H.Audio.sfx('hit', 1.6); }
        }
        if (t === 140) { H.Audio.sfx('fire'); M.shake(10); }
      },
      drawBack(c, U, M, t) {
        if (t < 0) return;
        const a = Math.min(1, t / 30);
        c.save();
        c.globalAlpha = 0.5 * a; c.fillStyle = '#fff2c0';
        c.fillRect(U.f.x - 14, -300, 28, 400);
        c.globalAlpha = 0.25 * a; c.fillRect(U.f.x - 26, -300, 52, 400);
        if (t > 100) {
          const k = (t - 100) / 70, y = -150 + k * k * 320;
          c.globalAlpha = 0.85; c.fillStyle = '#2a0a14';
          c.translate(U.f.x - U.f.F * 40, y); c.rotate(k * 1.2);
          c.beginPath(); c.ellipse(0, 0, 18, 6, 0, 0, TAU); c.fill();
          c.beginPath(); c.moveTo(14, -2); c.quadraticCurveTo(26, -10, 30, -4); c.lineTo(24, 0); c.fill();
          c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-28, 8, -36, 2); c.lineTo(-30, 0); c.fill();
          c.beginPath(); c.moveTo(-4, -3); c.lineTo(-14, -20); c.lineTo(2, -6); c.moveTo(4, -3); c.lineTo(10, -22); c.lineTo(10, -5); c.fill();
          c.fillStyle = '#ff6020'; c.fillRect(26, -6, 1.5, 1.5);
        }
        c.restore();
      },
      draw(c, U, M, t) {
        if (t < 0) return; if (t >= 60 && t < 140) { const h = tip(U.f); glow(c, h[0], h[1], 10, '#ffb040', 0.7); } },
      end(U, f) { f.y = U.data.oy; },
    },
  };

  // ======================= SAN GABRIEL ARCÁNGEL =======================
  CH.gabriel = {
    id: 'gabriel',
    name: ['San Gabriel Arcángel', 'Saint Gabriel the Archangel'],
    title: ['Fortaleza de Dios', 'Strength of God'],
    bio: ['«Yo soy Gabriel, que estoy delante de Dios.» Mensajero del cielo que anunció la venida de Cristo.', '“I am Gabriel, who stands in the presence of God.” Heaven\'s messenger who announced the coming of Christ.'],
    app: { skin: '#ecc6a4', hair: '#e8d29a', hairStyle: 'long', beard: 'none', robe: '#f4f0e8', mantle: '#3a6ab0', robeLen: 0.92, belt: '#d8a840', sleeve: '#f4f0e8', longSleeve: true, foot: '#c8a878', halo: true, angel: true, wingC: '#ffffff', wingB: '#d8e2ee', wingT: '#eef2fc', wpn: 'lily' },
    alts: [{ mantle: '#b03a5a' }, { mantle: '#3a8a5a', robe: '#f4ecd8' }],
    stats: { weight: 84, run: 2.2, dashInit: 2.25, air: 1.25, airAccel: 0.085, jumps: 2, jumpV: 2.85, djumpV: 2.4, grav: 0.095, fall: 1.6, ff: 2.6 },
    style: 'staff', speed: 0.9, power: 0.92,
    specials: {
      nspec: {
        T: 34, S: 10, E: 12, iasa: 28, wpn: 'trumpet',
        pose: (f, mf) => P({ fa1: 95, fa2: -10, w: -5, ba1: 70, ba2: 40, t: -8, h: -12 }),
        ai: { kind: 'proj', range: [10, 70], dy: [-10, 8], charge: 25 },
        frame(f, M, mf) {
          if (holdCharge(f, mf, 9, 45)) return;
          if (mf !== 10) return;
          const ch = f.mvar.ch || 0, h = hand(f);
          H.Audio.sfx('trumpet');
          shoot(f, M, {
            kind: 'voz', x: h[0] + f.F * 3, y: h[1], vx: f.F * 2.1, vy: 0, r: 3 + ch * 0.05, life: 30, pierce: 9, rehit: 99, solid: false,
            hit: { d: 3 + ch * 0.14, a: 40, bk: 48 + ch * 0.4, kg: 40 + ch * 0.7, fx: 'light' },
            drawFn(c, p) {
              c.strokeStyle = H.rgba('#fff4c0', 1 - p.t / 30); c.lineWidth = 0.6;
              for (let i = 0; i < 3; i++) { const r = p.r * (0.6 + i * 0.35); c.beginPath(); c.arc(p.x - p.F * i * 2.5, p.y, r, p.F > 0 ? -1 : Math.PI - 1, p.F > 0 ? 1 : Math.PI + 1); c.stroke(); }
            },
          });
        },
      },
      sspec: {
        T: 34, S: 7, E: 12, once: true, intang: [3, 11], sfx: 'light',
        pose: (f, mf) => P({ fa1: 70, fa2: 0, w: 10, ba1: 40, ba2: 30, t: 14, h: 0, fl1: 40, fl2: -50, bl1: -20, bl2: -30 }),
        hits: [hb(9, 12, 'body', 0, 0, 5, 9, 50, 42, 72, { fx: 'light' })],
        ai: { kind: 'dash', range: [14, 40] },
        frame(f, M, mf) {
          if (mf <= 12) f.vy = Math.min(f.vy, 0);
          if (mf === 7) {
            const x0 = f.x;
            f.x += f.F * 26;
            for (let i = 0; i < 10; i++) M.fx.add({ k: 'dot', x: H.lerp(x0, f.x, i / 10), y: f.y - H.rand(2, 13), vx: 0, vy: -0.2, life: 22, max: 22, r: 1, c: '#fff8e0' });
            M.fx.ring(x0, f.y - 7, '#fff4c0', 6); M.fx.ring(f.x, f.y - 7, '#fff4c0', 7);
            const Pl = ground(M, f.x, f.y);
            if (f.ground && (!Pl || Pl.y !== f.ground.y)) { f.ground = null; f.state = 'attack'; }
          }
        },
      },
      uspec: {
        T: 50, S: 3, E: 30, ledge: 6, helpless: true, drift: 1.2, sfx: 'wind',
        pose: (f, mf) => P({ fa1: 160, fa2: 10, w: 10, ba1: 150, ba2: 10, t: -2, fl1: 20, fl2: -40, bl1: -10, bl2: -30 }),
        vel: [[3, 8, null, -3.2], [13, 18, null, -3.0], [23, 28, null, -2.7]],
        hits: [hb(3, 7, 'body', 0, 0, 4.4, 4, 85, 30, 30, { fx: 'light' }), hb(13, 17, 'body', 0, 0, 4.4, 4, 85, 30, 30, { fx: 'light' }), hb(23, 28, 'wT', 0, 0, 4, 6, 80, 55, 98, { fx: 'light' })],
        ai: { kind: 'recover', up: 78, side: 22 },
        frame(f, M, mf) { if (mf === 3 || mf === 13 || mf === 23) { H.Audio.sfx('djump'); M.fx.ring(f.x, f.y - 3, '#ffffff', 5); } },
      },
      dspec: {
        anim: 'raise', T: 40, S: 10, E: 12, sfx: 'light',
        ai: { kind: 'trap', range: [14, 34] },
        frame(f, M, mf) {
          if (mf !== 10) return;
          for (const p of M.projs) if (p.owner === f && p.kind === 'columna') p.life = Math.min(p.life, 4);
          const x = f.x + f.F * 22, Pl = ground(M, x, f.y - 2);
          const gy = Pl ? Pl.y : f.y;
          shoot(f, M, {
            kind: 'columna', x, y: gy - 10, vx: 0, vy: 0, r: 4.5, life: 46, solid: false, pierce: 9, reflect: false,
            hit: null,
            update(p, M) { if (p.t === 16) { p.hit = { d: 12, a: 88, bk: 52, kg: 86, fx: 'light' }; H.Audio.sfx('light'); M.shake(3); } if (p.t > 26) p.hit = null; if (p.hit) p.y = gy - 10 - Math.sin(p.t) * 6; },
            drawFn(c, p) {
              if (p.t < 16) { c.fillStyle = H.rgba('#fff4c0', 0.3 + 0.3 * Math.sin(p.t * 0.8)); c.fillRect(p.x - 4, gy - 1, 8, 1.2); return; }
              const k = Math.max(0, 1 - (p.t - 16) / 30);
              glow(c, p.x, gy - 20, 14, '#fff8d8', 0.6 * k);
              c.fillStyle = H.rgba('#fffbe8', 0.85 * k); c.fillRect(p.x - 3.5, gy - 120, 7, 120);
              c.fillStyle = H.rgba('#ffffff', k); c.fillRect(p.x - 1.5, gy - 120, 3, 120);
            },
          });
        },
      },
    },
    ultra: {
      name: ['La Trompeta Final', 'The Last Trumpet'],
      line: ['«¡Con trompeta de Dios, el Señor descenderá del cielo!»', '“With the trumpet of God, the Lord shall descend from heaven!”'],
      T: 180, lineT: 95,
      hit: { d: 26, a: 70, bk: 80, kg: 90 },
      fx: 'light',
      cam(U) { return { x: U.f.x * 0.6, y: -50, z: 3.6 }; },
      start(U) { U.data.vs = U.victims.map((v) => ({ v, x: v.x, y: v.y })); },
      update(U, f, M, t) {
        f.ultraPose = () => P({ fa1: 120, fa2: -20, w: -30, ba1: 80, ba2: 30, t: -10, h: -20 });
        f.wpnU = 'trumpet';
        if (t % 30 === 0 && t < 150) { H.Audio.sfx('trumpet'); M.shake(4); }
        for (const o of U.data.vs) {
          const v = o.v;
          v.y = o.y - Math.min(24, t * 0.3) + Math.sin(t * 0.2) * 1.2;
          v.x = o.x + Math.sign(o.x - f.x || 1) * Math.min(14, t * 0.12);
          if (t % 30 === 12 && t < 160) { v.addDamage(3); v.flash = 5; f.stats.dealt += 3; M.fx.hitSpark(v.x, v.y - 7, 8, 'light'); }
        }
      },
      drawBack(c, U, M, t) {
        if (t < 0) return;
        const f = U.f, k = Math.min(1, t / 40);
        c.save();
        c.globalAlpha = 0.45 * k; c.fillStyle = '#fff8e0';
        for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.22 + Math.sin(t * 0.02) * 0.05; c.beginPath(); c.moveTo(f.x, -260); c.lineTo(f.x + Math.cos(a - 0.05) * 600, -260 - Math.sin(a - 0.05) * -600); c.lineTo(f.x + Math.cos(a + 0.05) * 600, -260 - Math.sin(a + 0.05) * -600); c.fill(); }
        c.restore();
      },
      draw(c, U, M, t) {
        if (t < 0) return;
        const f = U.f, h = hand(f);
        for (let i = 0; i < 4; i++) {
          const r = ((t + i * 30) % 120) * 1.6;
          c.strokeStyle = H.rgba('#fff4c0', Math.max(0, 0.8 - r / 200)); c.lineWidth = 1.2;
          c.beginPath(); c.arc(h[0] + f.F * 4, h[1], r, 0, TAU); c.stroke();
        }
      },
      end(U, f) { f.wpnU = null; },
    },
  };

  // ======================= SAN JORGE =======================
  CH.jorge = {
    id: 'jorge',
    name: ['San Jorge', 'Saint George'],
    title: ['El megalomártir', 'The Great Martyr'],
    bio: ['Soldado romano que no negó a Cristo ante el emperador. La tradición lo pinta venciendo al dragón con su lanza.', 'A Roman soldier who would not deny Christ before the emperor. Tradition shows him slaying the dragon with his lance.'],
    app: { skin: '#e2b896', hair: '#5a3418', hairStyle: 'curly', beard: 'none', robe: '#f2efe6', robeLen: 0.55, crossC: '#c8202a', belt: '#6a4a2a', sleeve: '#9aa4b0', longSleeve: true, leg: '#8a94a2', thigh: '#9aa4b0', foot: '#4a4a54', halo: true, cape: '#b8202a', wpn: 'lance', shield: { kind: 'heater', c: '#f2efe6', cross: '#c8202a' } },
    alts: [{ cape: '#2a4a9a' }, { robe: '#c8202a', crossC: '#f2efe6', cape: '#2a2a2a', shield: { kind: 'heater', c: '#c8202a', cross: '#f2efe6' } }],
    stats: { weight: 110, run: 1.95, dashInit: 2.0, air: 1.0, jumpV: 2.7, djumpV: 2.5 },
    style: 'staff', speed: 1.02, power: 1.1,
    specials: {
      nspec: {
        anim: 'cast', T: 40, S: 13, E: 15, iasa: 34, sfx: 'swingH',
        ai: { kind: 'proj', range: [25, 140], dy: [-8, 6] },
        frame(f, M, mf) {
          if (mf !== 13 || countProj(M, f, 'jabalina') > 0) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'jabalina', x: h[0], y: h[1] - 1, vx: f.F * 2.9, vy: -0.45, grav: 0.035, r: 1.7, life: 80,
            hit: { d: 10, a: 361, bk: 36, kg: 86, fx: 'big' },
            drawFn(c, p) {
              const a = Math.atan2(p.vy, p.vx), ca = Math.cos(a), sa = Math.sin(a);
              c.strokeStyle = '#6a4a2a'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(p.x - ca * 8, p.y - sa * 8); c.lineTo(p.x + ca * 2, p.y + sa * 2); c.stroke();
              c.fillStyle = '#e8e8f0'; c.beginPath(); c.moveTo(p.x + ca * 4, p.y + sa * 4); c.lineTo(p.x + ca * 1.5 - sa, p.y + sa * 1.5 + ca); c.lineTo(p.x + ca * 1.5 + sa, p.y + sa * 1.5 - ca); c.fill();
            },
          });
        },
      },
      sspec: {
        anim: 'thrust', T: 46, S: 6, E: 18, once: true, armor: [4, 18], armorK: 14, sfx: 'swingH',
        vel: [[4, 18, 3.2, null]],
        hits: [hb(6, 18, 'wT', 0, 0, 3.8, 13, 35, 50, 90, { fx: 'big' }), hb(6, 18, 'wM', 0, 0, 3, 9, 40, 45, 80)],
        ai: { kind: 'dash', range: [10, 60] },
        frame(f, M, mf) { if (!f.ground && mf <= 18) f.vy = Math.min(f.vy, 0.2); if (f.ground && mf % 4 === 0 && mf < 18) { M.fx.dust(f.x, f.y, -f.F, 0.6); H.Audio.sfx('step'); } },
      },
      uspec: {
        T: 52, S: 4, E: 24, ledge: 8, helpless: true, drift: 0.8, sfx: 'swing',
        pose: (f, mf) => P({ fa1: 178, fa2: 0, w: -2, ba1: 30, ba2: 40, t: -4, fl1: 30, fl2: -60, bl1: -15, bl2: -45 }),
        vel: [[4, 22, null, -3.0]],
        hits: [hb(4, 9, 'wT', 0, 0, 4, 10, 85, 50, 85, { fx: 'big' }), hb(10, 24, 'wT', 0, 0, 3.2, 4, 85, 40, 60)],
        ai: { kind: 'recover', up: 62, side: 16 },
      },
      dspec: {
        anim: 'counter', T: 40, S: 4, E: 22, counter: [4, 22], wpnB: null,
        ai: { kind: 'counter' },
        onCounter(me, att, h, M, proj) {
          me.F = H.sign((proj ? proj.x : att.x) - me.x) || me.F;
          if (proj) proj.kill(M);
          if (att && !proj) att.freeze = 20;
          me.startMove('golpeEscudo'); me.intang = 16;
          M.fx.ring(me.x, me.y - 7, '#ffffff', 8); H.Audio.sfx('counter');
        },
      },
      golpeEscudo: { anim: 'punch2', T: 34, hits: [hb(5, 9, 'hB', 1.5, 0, 5, 13, 361, 60, 84, { fx: 'big' })], vel: [[1, 8, 1.4, null]], sfx: 'swingH' },
    },
    ultra: {
      name: ['El Matadragón', 'The Dragon Slayer'],
      line: ['«¡Por Cristo, vencedor de la muerte!»', '“For Christ, the conqueror of death!”'],
      T: 175, lineT: 85,
      hit: { d: 30, a: 42, bk: 82, kg: 90 },
      fx: 'big',
      cam(U, M) { return { x: U.f.x * 0.6, y: -40, z: 3.6 }; },
      start(U, f, M) {
        const m = M.stage.main;
        U.data.dir = f.F; U.data.x0 = H.clamp(f.x, m.x1 + 10, m.x2 - 10); U.data.x1 = f.F > 0 ? m.x2 - 6 : m.x1 + 6;
        U.data.dx = U.data.x1 + f.F * 36; U.data.vs = U.victims.map((v) => ({ v, caught: false, off: 0 })); U.data.oy = f.y; U.data.og = f.ground;
        f.ground = null;
      },
      update(U, f, M, t) {
        const d = U.data;
        f.F = d.dir;
        f.ultraPose = () => P({ fa1: 95, fa2: -10, w: -5, ba1: 60, ba2: 40, t: 6, fl1: 70, fl2: -80, bl1: 50, bl2: -70 });
        const k = H.clamp((t - 30) / 80, 0, 1);
        f.x = H.lerp(d.x0, d.x1, H.ease ? H.ease.io(k) : k);
        f.y = -9;
        if (t > 30 && t < 110 && t % 8 === 0) { H.Audio.sfx('step'); M.fx.dust(f.x - f.F * 5, 0, -f.F, 0.8); }
        for (const o of d.vs) {
          const v = o.v;
          if (!o.caught && (v.x - f.x) * f.F < 14) { o.caught = true; o.off = d.vs.filter((q) => q.caught).length; v.addDamage(6); v.flash = 6; M.fx.hitSpark(v.x, v.y - 7, 10, 'big'); H.Audio.sfx('hit', 1.5); }
          if (o.caught) { v.x = f.x + f.F * (16 + o.off * 3); v.y = f.y - 5; v.F = -f.F; }
        }
        if (t === 112) { M.shake(12); H.Audio.sfx('fire'); M.fx.burst(f.x + f.F * 22, -20, '#ffd860', 2); for (const o of d.vs) if (o.caught) { o.v.addDamage(6); f.stats.dealt += 12; } }
      },
      drawBack(c, U, M, t) {
        if (t < 0) return;
        const d = U.data, f = U.f;
        // el dragón
        const rise = Math.min(1, t / 30), fall = t > 112 ? Math.min(1, (t - 112) / 40) : 0;
        c.save();
        c.translate(d.dx, 30 - rise * 50 + fall * 70); c.scale(-d.dir, 1); c.rotate(fall * 0.8);
        c.fillStyle = '#2a4a2a'; c.strokeStyle = '#0e1a0e'; c.lineWidth = 0.5;
        c.beginPath(); c.moveTo(-6, 40); c.quadraticCurveTo(-14, 0, 0, -18); c.quadraticCurveTo(8, -28, 18, -26); c.lineTo(20, -22); c.lineTo(10, -20); c.quadraticCurveTo(4, -8, 8, 40); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#3a5a2a'; c.beginPath(); c.moveTo(-2, -10); c.lineTo(-26, -34); c.lineTo(-20, -14); c.lineTo(-30, -16); c.lineTo(-6, 0); c.fill(); c.stroke();
        c.fillStyle = '#ff4020'; c.fillRect(14, -25, 1.6, 1.4);
        if (t > 20 && t < 100 && t % 30 < 14) { c.fillStyle = 'rgba(255,140,40,.7)'; c.beginPath(); c.moveTo(19, -24); c.lineTo(40, -30); c.lineTo(40, -16); c.fill(); }
        c.restore();
        horse(c, f.x, 0, f.F, t, '#f4f2ec', '#b8202a');
      },
      end(U, f, M) { f.y = 0; f.ground = M.stage.plats[0]; },
    },
  };

  // ======================= CONSTANTINO =======================
  CH.constantino = {
    id: 'constantino',
    name: ['San Constantino', 'Saint Constantine'],
    title: ['Igual a los Apóstoles', 'Equal to the Apostles'],
    bio: ['Vio la Cruz en el cielo: «Con esta señal vencerás». Dio libertad a los cristianos y convocó el Concilio de Nicea.', 'He saw the Cross in the sky: “In this sign, conquer.” He freed the Christians and convened the Council of Nicaea.'],
    app: { skin: '#d8a880', hair: '#3a2a1a', beard: 'none', robe: '#ece4d0', robeLen: 0.5, belt: '#7a5020', sleeve: '#ece4d0', armor: '#d8b048', leg: '#d8a880', thigh: '#ece4d0', foot: '#6a4020', halo: true, cape: '#5a1a6a', diadem: '#f0c860', wpn: 'labarum', shield: { kind: 'round', c: '#a83a2a', rim: '#e0b040', cross: '#f0c860' } },
    alts: [{ cape: '#8a1a1a' }, { cape: '#1a3a6a', armor: '#c8ccd4' }],
    stats: { weight: 112, run: 1.85, dashInit: 1.95, air: 1.0, jumpV: 2.65, djumpV: 2.45, fall: 1.85 },
    style: 'staff', speed: 1.05, power: 1.12,
    specials: {
      nspec: {
        anim: 'raise', T: 40, S: 12, E: 14, iasa: 34, sfx: 'light',
        ai: { kind: 'proj', range: [15, 90], dy: [-10, 6] },
        frame(f, M, mf) {
          if (mf !== 12 || countProj(M, f, 'signo') > 0) return;
          shoot(f, M, {
            kind: 'signo', x: f.x + f.F * 6, y: f.y - 10, vx: f.F * 1.15, vy: 0, r: 4, life: 80, pierce: 3, rehit: 16, solid: false,
            hit: { d: 6, a: 60, bk: 42, kg: 70, fx: 'light' },
            drawFn(c, p) {
              glow(c, p.x, p.y, 7, '#ffe8a0', 0.55);
              c.strokeStyle = '#f8c850'; c.lineWidth = 1; const s = 2.6;
              c.beginPath(); c.moveTo(p.x - s, p.y - s); c.lineTo(p.x + s, p.y + s); c.moveTo(p.x + s, p.y - s); c.lineTo(p.x - s, p.y + s); c.moveTo(p.x, p.y - s * 1.4); c.lineTo(p.x, p.y + s * 1.4); c.stroke();
              c.beginPath(); c.arc(p.x + 0.8, p.y - s * 1.1, 0.9, -Math.PI / 2, Math.PI / 2); c.stroke();
            },
          });
        },
      },
      sspec: {
        anim: 'punch2', T: 42, S: 4, E: 16, once: true, armor: [3, 16], armorK: 12, reflect: [3, 16], reflectR: 6, reflectX: 3, sfx: 'swingH',
        vel: [[3, 14, 2.5, null]],
        hits: [hb(4, 16, 'hB', 1.5, 0, 4.6, 9, 45, 58, 62, { fx: 'big' })],
        ai: { kind: 'dash', range: [8, 44] },
        frame(f, M, mf) { if (!f.ground && mf <= 16) f.vy = Math.min(f.vy, 0.2); },
      },
      uspec: {
        T: 54, S: 5, E: 28, ledge: 8, helpless: true, drift: 0.8, sfx: 'wind',
        pose: (f, mf) => P({ fa1: 178, fa2: 0, w: 0, ba1: 120, ba2: 30, t: -4, fl1: 20, fl2: -40, bl1: -10, bl2: -30 }),
        vel: [[5, 26, null, -2.65]],
        hits: [hb(5, 26, 'wT', 0, 0, 4.2, 2, 88, 28, 16, { rehit: 5, fx: 'light' }), hb(27, 29, 'wT', 0, 0, 5, 7, 84, 58, 100, { g: 1, fx: 'light' })],
        ai: { kind: 'recover', up: 60, side: 14 },
        frame(f, M, mf) { if (mf % 4 === 0 && mf < 28) M.fx.add({ k: 'dot', x: f.x + H.rand(-3, 3), y: f.y, vx: 0, vy: 0.5, life: 20, max: 20, r: 0.9, c: '#f8d870' }); },
      },
      dspec: {
        anim: 'point', T: 44, S: 12, E: 14, sfx: 'swing',
        ai: { kind: 'trap', range: [10, 40] },
        frame(f, M, mf) {
          if (mf !== 12 || countProj(M, f, 'pilum') > 0) return;
          [12, 22, 32].forEach((dx, i) => {
            shoot(f, M, {
              kind: 'pilum', x: f.x + f.F * dx, y: f.y - 70 - i * 14, vx: 0, vy: 3.3, r: 1.8, life: 70, F: f.F, reflect: false,
              hit: { d: 7, a: 75, bk: 40, kg: 72, fx: 'hit' },
              onGround(p, Pl, M) { M.fx.dust(p.x, Pl.y, 0, 0.6); p.kill(M, true); },
              drawFn(c, p) { c.strokeStyle = '#6a4a2a'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(p.x, p.y - 9); c.lineTo(p.x, p.y); c.stroke(); c.fillStyle = '#c8ccd4'; c.beginPath(); c.moveTo(p.x, p.y + 3); c.lineTo(p.x - 0.8, p.y); c.lineTo(p.x + 0.8, p.y); c.fill(); },
            });
          });
        },
      },
    },
    ultra: {
      name: ['In Hoc Signo Vinces', 'In Hoc Signo Vinces'],
      line: ['«¡Con la señal de Cristo vencerás!»', '“By the sign of Christ you shall conquer!”'],
      T: 175, lineT: 90,
      hit: { d: 28, a: 45, bk: 80, kg: 90 },
      fx: 'light',
      cam(U) { return { x: U.f.x * 0.5, y: -50, z: 3.4 }; },
      start(U) { U.data.vs = U.victims.map((v) => ({ v, x: v.x, y: v.y })); },
      update(U, f, M, t) {
        f.ultraPose = () => P({ fa1: 178, fa2: 0, w: 0, ba1: 60, ba2: 30, t: -6, h: -15 });
        for (const o of U.data.vs) {
          const v = o.v;
          v.y = o.y - Math.min(10, t * 0.2);
          if (t > 50 && t < 150 && t % 14 === 0) { v.addDamage(2.5); v.flash = 4; f.stats.dealt += 2.5; M.fx.hitSpark(v.x + H.rand(-2, 2), v.y - 7, 6, 'light'); v.x += U.f.F * 0.8; }
        }
        if (t === 50) { M.shake(6); H.Audio.sfx('light'); }
      },
      drawBack(c, U, M, t) {
        if (t < 0) return;
        const f = U.f, k = Math.min(1, t / 40), cx = f.x, cy = -95;
        c.save();
        glow(c, cx, cy, 40, '#fff4c8', 0.7 * k);
        c.globalAlpha = k; c.strokeStyle = '#f8c850'; c.lineWidth = 4; const s = 16;
        c.beginPath(); c.moveTo(cx - s, cy - s); c.lineTo(cx + s, cy + s); c.moveTo(cx + s, cy - s); c.lineTo(cx - s, cy + s); c.moveTo(cx, cy - s * 1.5); c.lineTo(cx, cy + s * 1.5); c.stroke();
        c.beginPath(); c.arc(cx + 4, cy - s * 1.15, 5, -Math.PI / 2, Math.PI / 2); c.stroke();
        c.strokeStyle = '#ffffff'; c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(cx - s, cy - s); c.lineTo(cx + s, cy + s); c.moveTo(cx + s, cy - s); c.lineTo(cx - s, cy + s); c.moveTo(cx, cy - s * 1.5); c.lineTo(cx, cy + s * 1.5); c.stroke();
        c.restore();
      },
      draw(c, U, M, t) {
        if (t < 0) return;
        if (t < 45 || t > 160) return;
        const f = U.f;
        for (let i = 0; i < 6; i++) {
          const x = f.x - f.F * 90 + f.F * (((t - 45) * 2.4 + i * 26) % 200), y = 0, a = 0.75;
          c.save(); c.globalAlpha = a;
          c.fillStyle = '#fff2c8'; c.fillRect(x - 1.6, y - 13, 3.2, 9); c.beginPath(); c.arc(x, y - 14.5, 1.7, 0, TAU); c.fill();
          c.fillRect(x - 1.3, y - 4, 1, 4); c.fillRect(x + 0.3, y - 4, 1, 4);
          c.fillStyle = '#d8a83a'; c.beginPath(); c.arc(x + f.F * 2, y - 9, 3, 0, TAU); c.fill();
          c.strokeStyle = '#fff8e0'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(x - f.F * 1, y - 12); c.lineTo(x + f.F * 9, y - 15); c.stroke();
          c.restore();
        }
      },
    },
  };

  // ======================= BALDUINO IV =======================
  CH.balduino = {
    id: 'balduino',
    name: ['Balduino IV', 'Baldwin IV'],
    title: ['El rey leproso', 'The Leper King'],
    bio: ['Rey de Jerusalén enfermo de lepra desde niño. En Montgisard, con la Vera Cruz delante, venció a un ejército mucho mayor.', 'King of Jerusalem, a leper since childhood. At Montgisard, with the True Cross before him, he defeated a far larger army.'],
    app: { skin: '#d8b8a0', hair: '#c8b088', hairStyle: 'long', beard: 'none', mask: '#c8ccd6', crown: '#e0b840', robe: '#f2efe6', crossC: '#d8a830', robeLen: 0.85, belt: '#6a4a2a', sleeve: '#9aa4b0', longSleeve: true, leg: '#8a94a2', foot: '#4a4a54', cape: '#7a1a1a', wpn: 'longsword', shield: { kind: 'heater', c: '#f2efe6', cross: '#d8a830' } },
    alts: [{ cape: '#1a2a5a', robe: '#e8e0cc' }, { cape: '#2a2a2a', mask: '#d8b848', crossC: '#c8202a' }],
    stats: { weight: 92, run: 2.0, dashInit: 2.1, air: 1.08, jumpV: 2.75, djumpV: 2.55 },
    style: 'sword', speed: 0.95, power: 1.12,
    specials: {
      nspec: {
        anim: 'raise', T: 42, S: 8, E: 18, reflect: [6, 18], reflectR: 9, reflectX: 0, wpn: 'crossStaff', sfx: 'light',
        hits: [hb(9, 16, 'body', 0, -1, 7.5, 7, 60, 52, 60, { fx: 'light', rehit: 99 })],
        ai: { kind: 'melee' },
        hit(f) { f.damage = Math.max(0, f.damage - 2); f.M.fx.text(f.x, f.y - 22, H.L('¡La Vera Cruz!', 'The True Cross!'), '#fff4c0', 4, 40); },
        drawBack(c, f) { if (f.mf > 6 && f.mf < 20) glow(c, f.x, f.y - 12, 13, '#fff4c0', 0.6); },
      },
      sspec: {
        anim: 'thrust', T: 44, S: 7, E: 14, once: true, sfx: 'swingH',
        vel: [[5, 14, 3.4, null]],
        hits: [hb(7, 14, 'wT', 0, 0, 3.4, 12, 38, 45, 92, { fx: 'big' }), hb(7, 14, 'wM', 0, 0, 2.8, 8, 40, 40, 80)],
        ai: { kind: 'dash', range: [10, 56] },
        frame(f, M, mf) { if (!f.ground && mf <= 14) f.vy = Math.min(f.vy, 0.15); },
      },
      uspec: {
        T: 50, S: 2, E: 18, ledge: 6, helpless: true, drift: 0.9, sfx: 'swingH',
        pose: (f, mf) => (mf < 6 ? H.animAt('swingUp', mf + 4, 4, 8, 20, {}) : P({ fa1: 175, fa2: 0, w: 5, ba1: 40, ba2: 40, t: -6, fl1: 30, fl2: -60, bl1: -10, bl2: -40, r: mf > 8 && mf < 18 ? (mf - 8) * 36 : 0 })),
        vel: [[2, 16, 0.5, -3.2]],
        hits: [hb(2, 5, 'wT', 0, 0, 4, 11, 80, 60, 84, { fx: 'big' }), hb(2, 5, 'wM', 0, 0, 3.4, 9, 80, 55, 80), hb(6, 18, 'wT', 0, 0, 3.4, 4, 75, 40, 60)],
        ai: { kind: 'recover', up: 64, side: 20 },
      },
      dspec: {
        anim: 'counter', T: 42, S: 4, E: 24, counter: [4, 24],
        ai: { kind: 'counter' },
        onCounter(me, att, h, M, proj) {
          me.F = H.sign((proj ? proj.x : att.x) - me.x) || me.F;
          if (proj) proj.kill(M);
          if (att && !proj) att.freeze = 20;
          me.startMove('corteFe'); me.intang = 16;
          M.fx.ring(me.x, me.y - 7, '#fff3c0', 9); H.Audio.sfx('counter');
          M.fx.text(me.x, me.y - 22, H.L('¡Voluntad de hierro!', 'Iron will!'), '#e8ecff', 4, 40);
        },
      },
      corteFe: { anim: 'swingOver', T: 36, hits: [hb(5, 8, 'wT', 0, 0, 4.6, 14, 361, 64, 86, { fx: 'big', lag: 1.3 }), hb(5, 8, 'wM', 0, 0, 3.6, 12, 361, 60, 82)], vel: [[1, 6, 1.4, null]], sfx: 'swingH' },
    },
    ultra: {
      name: ['Montgisard', 'Montgisard'],
      line: ['«La Cruz de Cristo marcha delante de nosotros»', '“The Cross of Christ marches before us”'],
      T: 180, lineT: 95,
      hit: { d: 28, a: 40, bk: 80, kg: 90 },
      fx: 'big',
      cam(U) { return { x: U.f.x * 0.5, y: -45, z: 3.4 }; },
      start(U) { U.data.vs = U.victims.map((v) => ({ v, x: v.x, y: v.y })); },
      update(U, f, M, t) {
        f.ultraPose = () => (t < 120 ? P({ fa1: 178, fa2: 0, w: 0, ba1: 60, ba2: 40, t: -4, h: -10 }) : H.animAt('swingOver', Math.min(20, (t - 120) * 0.6), 6, 10, 20, {}));
        for (const o of U.data.vs) {
          const v = o.v;
          v.y = o.y - (t > 40 && t < 130 ? 4 + Math.abs(Math.sin(t * 0.25)) * 3 : 0);
          if (t > 40 && t < 130 && t % 12 === 0) { v.addDamage(2.5); v.flash = 4; f.stats.dealt += 2.5; M.fx.hitSpark(v.x, v.y - 7, 6, 'big'); H.Audio.sfx('hit', 0.8); }
        }
        if (t > 40 && t < 130 && t % 9 === 0) H.Audio.sfx('step');
      },
      drawBack(c, U, M, t) {
        if (t < 0) return;
        const f = U.f, k = Math.min(1, t / 30), cx = f.x - f.F * 6, cy = -70;
        c.save();
        glow(c, cx, cy, 34, '#fff4c8', 0.8 * k);
        c.globalAlpha = k; c.fillStyle = '#7a4a2a'; c.fillRect(cx - 2, cy - 18, 4, 36); c.fillRect(cx - 11, cy - 9, 22, 4);
        c.fillStyle = '#f0c860'; c.fillRect(cx - 2.6, cy - 19, 5.2, 2); c.fillRect(cx - 12, cy - 9.6, 2, 5.2); c.fillRect(cx + 10, cy - 9.6, 2, 5.2);
        c.restore();
      },
      draw(c, U, M, t) {
        if (t < 0) return;
        if (t < 30 || t > 140) return;
        const f = U.f;
        for (let i = 0; i < 4; i++) {
          const x = f.x - f.F * 110 + f.F * (((t - 30) * 2.6 + i * 38) % 230);
          knight(c, x, 0, f.F, t + i * 7, 0.7, '#f2efe6', '#c8202a');
        }
      },
    },
  };

  // ======================= SAN PEDRO: nueva Ultra, las Llaves del Reino =======================
  CH.pedro.ultra = {
    name: ['Las Llaves del Reino', 'The Keys of the Kingdom'],
    line: ['«Te daré las llaves del Reino de los Cielos»', '“I will give you the keys of the Kingdom of Heaven”'],
    T: 180, lineT: 95,
    hit: { d: 26, a: 70, bk: 80, kg: 90 },
    fx: 'gold',
    cam(U) { return { x: U.f.x * 0.5, y: -50, z: 3.6 }; },
    start(U, f) { U.data.vs = U.victims.map((v, i) => ({ v, x: v.x, y: v.y, i })); U.data.gx = f.x + f.F * 26; H.Audio.sfx('light'); },
    update(U, f, M, t) {
      const d = U.data;
      f.ultraPose = () => P({ fa1: 178, fa2: 0, w: 0, ba1: 150, ba2: 10, t: -6, h: -15 });
      for (const o of d.vs) {
        const v = o.v, k = H.clamp((t - 40) / 50, 0, 1);
        v.x = H.lerp(o.x, d.gx + (o.i - (d.vs.length - 1) / 2) * 5, k);
        v.y = H.lerp(o.y, -6, k) - Math.sin(t * 0.15 + o.i) * 2 * k;
        if (t > 90 && t < 160 && t % 14 === 0) { v.addDamage(3); v.flash = 5; f.stats.dealt += 3; M.fx.hitSpark(v.x, v.y - 7, 8, 'gold'); H.Audio.sfx('coin'); }
      }
      if (t === 160) { M.shake(10); H.Audio.sfx('rock'); }
    },
    drawBack(c, U, M, t) {
        if (t < 0) return;
      const d = U.data, x = d.gx, rise = Math.min(1, t / 35), open = t < 60 ? 0 : t < 150 ? Math.min(1, (t - 60) / 25) : Math.max(0, 1 - (t - 150) / 10);
      const top = -46 * rise;
      c.save();
      glow(c, x, top + 12, 30 * open + 4, '#fffbe0', 0.9);
      // marco de la puerta
      c.fillStyle = '#c89a30'; c.strokeStyle = '#4a3010'; c.lineWidth = 0.6;
      c.fillRect(x - 17, top, 4, 46 * rise); c.fillRect(x + 13, top, 4, 46 * rise);
      c.beginPath(); c.arc(x, top + 2, 17, Math.PI, 0); c.lineTo(x + 13, top + 2); c.arc(x, top + 2, 13, 0, Math.PI, true); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#fff8e0'; c.beginPath(); c.arc(x, top - 15, 2, 0, TAU); c.fill();
      // hojas de la puerta
      const w = 13 * (1 - open);
      c.fillStyle = '#e8c860';
      c.fillRect(x - 13, top + 2, w, 44 * rise); c.fillRect(x + 13 - w, top + 2, w, 44 * rise);
      c.fillStyle = '#b8862a';
      for (let i = 0; i < 4; i++) { c.fillRect(x - 13, top + 6 + i * 10, w, 0.8); c.fillRect(x + 13 - w, top + 6 + i * 10, w, 0.8); }
      c.restore();
    },
    draw(c, U, M, t) {
        if (t < 0) return;
      if (t < 20) return;
      const d = U.data, x = d.gx, y = -78, a = Math.min(1, (t - 20) / 20), sp = t > 60 ? (t - 60) * 0.03 : 0;
      c.save(); c.globalAlpha = a; c.translate(x, y);
      for (const [rot, col] of [[0.75 + sp, '#f0c850'], [-0.75 - sp, '#d8dde6']]) {
        c.save(); c.rotate(rot);
        c.fillStyle = col; c.strokeStyle = '#3a2a10'; c.lineWidth = 0.5;
        c.fillRect(-1, -14, 2, 22); c.strokeRect(-1, -14, 2, 22);
        c.beginPath(); c.arc(0, -16, 3.6, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = '#3a2a10'; c.beginPath(); c.arc(0, -16, 1.4, 0, TAU); c.fill();
        c.fillStyle = col; c.fillRect(1, 3, 4, 2); c.fillRect(1, 6.5, 3, 1.6); c.strokeRect(1, 3, 4, 2);
        c.restore();
      }
      c.restore();
    },
  };

  // Juan: más centrado en Cristo
  CH.juan.ultra.line = ['«¡He aquí el Cordero de Dios, que quita el pecado del mundo!»', '“Behold the Lamb of God, who takes away the sin of the world!”'];
  CH.david.bio = ['Pastor de Belén que venció a Goliat con una honda. De su linaje nació Cristo, el Hijo de David.', 'The Bethlehem shepherd who felled Goliath with a sling. From his line came Christ, the Son of David.'];
})();
