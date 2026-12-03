// Hierro con Hierro — personajes II: San Pablo, San Juan Bautista, David, Sansón.
(function () {
  'use strict';
  const hb = H.hb, P = H.pose, TAU = Math.PI * 2, kf = H.kf, shoot = H.shoot, countProj = H.countProj, hand = H.handPos, holdCharge = H.holdCharge, ground = H.groundBelow;
  const CH = H.CHARS;

  // ======================= SAN PABLO =======================
  const LETTERS = ['Romanos', 'Corintios', 'Gálatas', 'Efesios', 'Filipenses', 'Colosenses', 'Tesalonicenses', 'Timoteo', 'Tito', 'Filemón'];
  const LETTERS_EN = ['Romans', 'Corinthians', 'Galatians', 'Ephesians', 'Philippians', 'Colossians', 'Thessalonians', 'Timothy', 'Titus', 'Philemon'];
  const ARMOR = [['Cinturón de la verdad', 'Belt of truth'], ['Coraza de justicia', 'Breastplate of righteousness'], ['Calzado del evangelio de la paz', 'Shoes of the gospel of peace'], ['Escudo de la fe', 'Shield of faith'], ['Yelmo de la salvación', 'Helmet of salvation'], ['Espada del Espíritu', 'Sword of the Spirit']];
  CH.pablo = {
    id: 'pablo',
    name: ['San Pablo', 'Saint Paul'],
    title: ['El apóstol de las naciones', 'Apostle to the Nations'],
    bio: ['Perseguidor convertido por una luz en el camino de Damasco. Escribió catorce epístolas.', 'A persecutor converted by a light on the road to Damascus. He wrote fourteen epistles.'],
    app: { skin: '#c48e66', hair: '#2a1a12', hairStyle: 'bald', forelock: true, beard: 'pointed', beardC: '#2a1d14', robe: '#3a6a4a', mantle: '#b23a2a', robeLen: 0.95, sleeve: '#3a6a4a', longSleeve: true, halo: true, wpn: 'sword', foot: '#5a3a22' },
    alts: [{ robe: '#2a3a6a', mantle: '#c99a3a', sleeve: '#2a3a6a' }, { robe: '#6a5a3a', mantle: '#4a6a8a', sleeve: '#6a5a3a' }],
    stats: { weight: 94, run: 1.95, air: 1.15, airAccel: 0.075 },
    style: 'staff', speed: 0.92, power: 0.95,
    specials: {
      nspec: {
        anim: 'cast', T: 30, S: 9, E: 11, iasa: 25, wpn: 'scroll',
        ai: { kind: 'proj', range: [20, 140], dy: [-6, 4] },
        frame(f, M, mf) {
          if (mf !== 9 || countProj(M, f, 'letter') >= 2) return;
          const h = hand(f);
          f.letterI = ((f.letterI || 0) + 1) % LETTERS.length;
          const name = H.L(LETTERS[f.letterI], LETTERS_EN[f.letterI]);
          shoot(f, M, {
            kind: 'letter', x: h[0], y: h[1], vx: f.F * 2.6, vy: 0, r: 2.4, life: 70,
            hit: { d: 5, a: 361, bk: 22, kg: 55, fx: 'light' },
            drawFn(c, p) {
              c.save(); c.translate(p.x, p.y); c.rotate(Math.sin(p.t * 0.3) * 0.15);
              c.fillStyle = '#f1e2b8'; c.strokeStyle = '#6a4a2a'; c.lineWidth = 0.25;
              c.fillRect(-2.2, -1.3, 4.4, 2.6); c.strokeRect(-2.2, -1.3, 4.4, 2.6);
              c.fillStyle = '#b02a2a'; c.beginPath(); c.arc(0, 0, 0.6, 0, TAU); c.fill();
              c.restore();
              c.font = 'bold 2.4px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,240,200,.9)'; c.strokeStyle = 'rgba(40,20,10,.8)'; c.lineWidth = 0.4;
              c.strokeText(name, p.x, p.y - 2.6); c.fillText(name, p.x, p.y - 2.6);
              c.strokeStyle = 'rgba(255,240,200,.4)'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(p.x - p.F * 3, p.y); c.lineTo(p.x - p.F * 7, p.y); c.stroke();
            },
          });
          H.Audio.sfx('swing');
        },
      },
      sspec: {
        T: 46, S: 6, E: 16, once: true, sfx: 'light',
        pose: (f, mf) => H.animAt('dashAtk', mf, 6, 16, 46, {}),
        vel: [[6, 16, 2.8, null]],
        hits: [hb(7, 15, 'body', 1, 0, 4.6, 7, 40, 0, 0, { stun: 42, fx: 'light' })],
        ai: { kind: 'dash', range: [8, 44], stun: true },
        frame(f, M, mf) { if (!f.ground && mf <= 16) f.vy = Math.min(f.vy, 0.1); if (mf > 5 && mf < 17 && mf % 2) M.fx.add({ k: 'dot', x: f.x - f.F * 3, y: f.y - H.rand(2, 12), vx: -f.F * 0.5, vy: 0, life: 14, max: 14, r: 1, c: '#fff6d0' }); },
        hit(f, v, h, M) { M.fx.text(v.x, v.y - 18, H.L('¡Cegado!', 'Blinded!'), '#fff6d0', 4.5, 40); v.blindT = 42; },
        drawBack(c, f) {
          if (f.mf < 5 || f.mf > 18) return;
          const g = c.createRadialGradient(f.x, f.y - 7, 1, f.x, f.y - 7, 16);
          g.addColorStop(0, 'rgba(255,255,240,.85)'); g.addColorStop(1, 'rgba(255,240,200,0)');
          c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y - 7, 16, 0, TAU); c.fill();
          c.strokeStyle = 'rgba(255,250,220,.7)'; c.lineWidth = 0.6;
          for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + f.t * 0.1; c.beginPath(); c.moveTo(f.x + Math.cos(a) * 6, f.y - 7 + Math.sin(a) * 6); c.lineTo(f.x + Math.cos(a) * 14, f.y - 7 + Math.sin(a) * 14); c.stroke(); }
        },
      },
      uspec: {
        T: 46, S: 6, E: 20, ledge: 6, helpless: true, drift: 0.8, sfx: 'light',
        pose: (f, mf) => P({ fa1: 175, fa2: 0, ba1: 160, ba2: 10, t: -4, h: -25, fl1: 5, fl2: -10, bl1: -5, bl2: -12, w: 0 }),
        vel: [[6, 20, null, -3.25]],
        hits: [hb(6, 9, 'body', 0, 0, 4.8, 9, 85, 55, 90, { fx: 'light' }), hb(10, 20, 'hF', 0, 0, 3.4, 4, 85, 40, 50, { g: 1 })],
        ai: { kind: 'recover', up: 62, side: 12 },
        drawBack(c, f) {
          if (f.mf < 4 || f.mf > 26) return;
          const g = c.createLinearGradient(f.x, f.y - 40, f.x, f.y + 20);
          g.addColorStop(0, 'rgba(255,250,220,.0)'); g.addColorStop(0.4, 'rgba(255,250,220,.55)'); g.addColorStop(1, 'rgba(255,250,220,0)');
          c.fillStyle = g; c.fillRect(f.x - 4, f.y - 40, 8, 60);
        },
      },
      dspec: {
        anim: 'counter', T: 40, S: 4, E: 24, counter: [4, 24],
        ai: { kind: 'counter' },
        onCounter(me, att, h, M, proj) {
          if (proj) { proj.kill(M); }
          const tgt = att;
          me.intang = 20;
          me.startMove('viperShake');
          M.fx.text(me.x, me.y - 20, H.L('¡Ningún daño!', 'No harm!'), '#cfffc8', 4.5, 50);
          H.Audio.sfx('counter');
          if (tgt && tgt !== me && Math.hypot(tgt.x - me.x, tgt.y - me.y) < 40) {
            const r = M.applyHit(me, tgt, { d: 9, a: 50, bk: 55, kg: 80, fx: 'poison', poison: 240, unblockable: true }, tgt.x, tgt.y - 7, null);
            void r;
          }
          M.slow = Math.max(M.slow, 10);
        },
        drawFront(c, f) { if (f.mf > 2 && f.mf < 26) { const h = hand(f); c.strokeStyle = '#5a7a2a'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(h[0], h[1]); c.quadraticCurveTo(h[0] + f.F * 2, h[1] - 2 + Math.sin(f.t) * 1, h[0] + f.F * 3.5, h[1] + 1); c.stroke(); } },
      },
      viperShake: { anim: 'backhand', T: 24, S: 4, E: 8, intang: [0, 10] },
    },
    ultra: {
      name: ['La Armadura de Dios', 'The Armor of God'],
      line: ['«Vestíos de toda la armadura de Dios»', '“Put on the whole armor of God”'],
      T: 225, lineT: 100,
      hit: { d: 30, a: 45, bk: 78, kg: 92 },
      fx: 'light',
      cam(U, M) { return U.t < 100 ? { x: U.f.x, y: U.f.y - 10, z: 5.5 } : { x: 0, y: -40, z: 2.8 }; },
      start(U, f, M) { U.data.app = f.app; U.data.ox = f.x; U.data.dir = f.x > 0 ? -1 : 1; U.data.hit = new Set(); },
      update(U, f, M, t) {
        const d = U.data;
        const step = Math.floor(t / 16);
        if (t % 16 === 0 && step < 6) { H.Audio.sfx('light'); M.fx.burst(f.x, f.y - 7, '#fff2b0', 0.7); }
        if (t === 32) f.app = Object.assign({}, d.app, { armor: '#c9ccd4' });
        if (t === 64) f.app = Object.assign({}, f.app, { helmet: '#d9b44a' });
        f.ultraPose = () => (t < 96 ? P({ fa1: 100, fa2: 20, ba1: 60, ba2: 60, w: 70 }) : H.animAt('dashAtk', 10, 6, 12, 20, {}));
        if (t >= 100 && t < 160) {
          const k = (t - 100) / 60;
          const m = M.stage.main;
          const x0 = d.dir > 0 ? m.x1 + 5 : m.x2 - 5, x1 = d.dir > 0 ? m.x2 - 5 : m.x1 + 5;
          f.x = H.lerp(x0, x1, k); f.F = d.dir; f.y = 0; f.ground = M.stage.plats[0];
          for (const v of U.victims) if (!d.hit.has(v) && Math.abs(v.x - f.x) < 10) { d.hit.add(v); v.addDamage(8); v.flash = 6; M.fx.hitSpark(v.x, v.y - 7, 10, 'light'); H.Audio.sfx('hit', 1.5); }
          if (t % 2 === 0) M.fx.add({ k: 'dot', x: f.x - d.dir * 3, y: f.y - H.rand(2, 12), vx: -d.dir * 0.4, vy: 0, life: 20, max: 20, r: 1.2, c: '#fff6d0' });
        }
        if (t >= 160) { f.ultraPose = () => H.animAt('swingOver', 18, 16, 18, 30, {}); }
        if (t === 200) { M.shake(10); H.Audio.sfx('light'); }
        if (t === 224) f.app = d.app;
      },
      draw(c, U, M, t) {
        const f = U.f;
        if (t >= 48 && t < 200) {
          // escudo de la fe
          const x = f.x + f.F * 2.5, y = f.y - 7;
          c.fillStyle = '#e8e0c8'; c.strokeStyle = '#8a6a2a'; c.lineWidth = 0.4;
          c.beginPath(); c.ellipse(x, y, 2.4, 3.6, 0, 0, TAU); c.fill(); c.stroke();
          c.strokeStyle = '#c0302a'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(x, y - 2.6); c.lineTo(x, y + 2.6); c.moveTo(x - 1.6, y - 0.6); c.lineTo(x + 1.6, y - 0.6); c.stroke();
        }
        if (t >= 160 && t < 215) {
          const a = Math.min(1, (t - 160) / 10) * (t > 200 ? (215 - t) / 15 : 1);
          c.strokeStyle = 'rgba(255,250,220,' + a + ')'; c.lineWidth = 2.5;
          for (const v of U.victims) { c.beginPath(); c.moveTo(v.x - 8, v.y - 15); c.lineTo(v.x + 8, v.y + 1); c.moveTo(v.x + 8, v.y - 15); c.lineTo(v.x - 8, v.y + 1); c.stroke(); }
        }
      },
      drawScreen(c, U, M, t) {
        if (t >= 100) return;
        for (let i = 0; i <= Math.min(5, Math.floor(t / 16)); i++) {
          const a = Math.min(1, (t - i * 16) / 8);
          c.globalAlpha = a;
          H.txt(c, '✠ ' + H.T(ARMOR[i]), 60, 180 + i * 40, 26, '#fff4c8', 'left');
        }
        c.globalAlpha = 1;
        H.txt(c, H.L('Efesios 6:11-17', 'Ephesians 6:11-17'), 60, 430, 16, 'rgba(255,240,200,.7)', 'left');
      },
    },
  };

  // ======================= SAN JUAN BAUTISTA =======================
  CH.juan = {
    id: 'juan',
    name: ['San Juan Bautista', 'Saint John the Baptist'],
    title: ['La voz en el desierto', 'The Voice in the Wilderness'],
    bio: ['Vestido de pelo de camello, comía langostas y miel. Preparó el camino del Señor en el Jordán.', 'Clothed in camel hair, he ate locusts and honey. He prepared the way of the Lord at the Jordan.'],
    app: { skin: '#b07a52', hair: '#3a2414', hairStyle: 'wild', beard: 'wild', beardC: '#3a2414', robe: '#8f6c3c', camel: true, robeLen: 0.6, belt: '#4a2a14', mantle: null, sleeve: '#8f6c3c', longSleeve: false, leg: '#b07a52', halo: true, wpn: 'crossStaff', foot: '#5a3a22' },
    alts: [{ robe: '#6a5a3a', sleeve: '#6a5a3a' }, { robe: '#a8844a', sleeve: '#a8844a', belt: '#2a1a0a' }],
    stats: { weight: 92, run: 2.05, air: 1.12, jumpV: 2.85, djumpV: 2.65 },
    style: 'staff', speed: 0.95, power: 0.97,
    specials: {
      nspec: {
        T: 34, S: 8, E: 10, iasa: 28,
        pose: (f, mf) => H.animAt('point', mf, 8, 10, 34, {}),
        ai: { kind: 'proj', range: [10, 60], dy: [-8, 6], charge: 25 },
        frame(f, M, mf) {
          if (holdCharge(f, mf, 8, 45)) { if (f.mvar.ch % 6 === 0) M.fx.add({ k: 'dot', x: f.x + f.F * 6, y: f.y - 9, vx: H.rand(-0.3, 0.3), vy: -0.3, life: 14, max: 14, r: 0.8, c: '#8fd8ff' }); return; }
          if (mf === 9) {
            const ch = f.mvar.ch || 0, h = hand(f);
            shoot(f, M, {
              kind: 'water', x: h[0], y: h[1], vx: f.F * 2.2, vy: 0, r: 3 + ch * 0.05, life: 30 + ch * 0.4, pierce: 3, reflect: true,
              hit: { d: 3 + ch * 0.2, a: 30, bk: 45 + ch, kg: 45, fx: 'water' },
              drawFn(c, p) {
                c.fillStyle = 'rgba(120,200,255,.8)';
                for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(p.x - p.F * i * 1.6, p.y + Math.sin(p.t * 0.5 + i) * 0.8, p.r * (1 - i * 0.12), 0, TAU); c.fill(); }
                c.fillStyle = 'rgba(230,250,255,.9)'; c.beginPath(); c.arc(p.x, p.y - 0.5, p.r * 0.4, 0, TAU); c.fill();
              },
            });
            H.Audio.sfx('water');
          }
        },
      },
      sspec: {
        anim: 'cast', T: 36, S: 10, E: 12, iasa: 32,
        ai: { kind: 'proj', range: [10, 60], dy: [-12, 6] },
        frame(f, M, mf) {
          if (mf !== 10 || countProj(M, f, 'locust') >= 1) return;
          const h = hand(f);
          H.Audio.sfx('buzz');
          shoot(f, M, {
            kind: 'locust', x: h[0] + f.F * 3, y: h[1], vx: f.F * 0.9, vy: 0, r: 5, life: 100, solid: false, pierce: 99, rehit: 9,
            hit: { d: 1.4, a: 60, bk: 12, kg: 10, fx: 'hit' },
            update(p) { p.vy = Math.sin(p.t * 0.1) * 0.15; },
            drawFn(c, p) {
              c.fillStyle = '#6a7a2a';
              for (let i = 0; i < 14; i++) { const a = i * 2.4 + p.t * 0.3, r = 1.5 + (i % 4); c.beginPath(); c.ellipse(p.x + Math.cos(a) * r, p.y + Math.sin(a * 1.3) * r * 0.7, 0.7, 0.35, a, 0, TAU); c.fill(); }
            },
          });
        },
      },
      uspec: {
        T: 46, S: 4, E: 16, ledge: 8, helpless: true, drift: 0.8, sfx: 'swingH',
        pose: (f, mf) => P({ fa1: 178, fa2: 0, w: 0, ba1: 120, ba2: 40, t: -4, h: -18, fl1: 10, fl2: -20, bl1: -30, bl2: -60 }),
        vel: [[4, 16, null, -3.3]],
        hits: [hb(4, 8, 'wT', 0, 0, 4.2, 12, 88, 55, 95, { fx: 'light' }), hb(9, 16, 'wT', 0, 0, 3.4, 6, 85, 45, 60, { g: 1 })],
        ai: { kind: 'recover', up: 58, side: 14 },
      },
      dspec: {
        anim: 'slam', T: 48, S: 16, E: 18, wpn: 'axe', sfx: 'swingH',
        hits: [hb(16, 18, 'wT', 0, 0, 4.2, 15, 80, 45, 95, { fx: 'big' }), hb(16, 18, 'wM', 0, 0, 3, 13, 80, 42, 92)],
        ai: { kind: 'melee' },
        start(f) { f.mvar.air = !f.ground; },
        frame(f, M, mf) { if (!f.ground && mf > 12 && mf < 30) f.vy = Math.max(f.vy, 2.2); if (mf === 17 && f.ground) { M.fx.dust(f.x + f.F * 8, f.y, f.F, 1.3); H.Audio.sfx('rock'); } },
        hit(f, v, h, M) { if (f.mvar.air) { v.pendLaunch && (v.pendLaunch.ly = Math.abs(v.pendLaunch.ly)); } },
      },
    },
    ultra: {
      name: ['La Voz en el Desierto', 'The Voice in the Wilderness'],
      line: ['«¡Arrepentíos, porque el Reino de los Cielos se ha acercado!»', '“Repent, for the Kingdom of Heaven is at hand!”'],
      T: 165, lineT: 120,
      hit: { d: 30, a: 38, bk: 80, kg: 88 },
      fx: 'water',
      cam(U) { return { x: U.f.x * 0.5, y: -40, z: 2.8 }; },
      start(U, f, M) { U.data.vs = U.victims.map((v) => ({ v, x: v.x, y: v.y })); },
      update(U, f, M, t) {
        f.ultraPose = () => P({ fa1: 175, fa2: 0, w: 0, ba1: 90, ba2: 70, t: -14, h: -30, fl1: 25, bl1: -20 });
        if (t % 20 === 0 && t < 120) { M.shake(5); H.Audio.sfx('wind'); }
        const r = t * 1.4;
        for (const o of U.data.vs) {
          const v = o.v, dx = o.x - f.x;
          if (Math.abs(dx) < r || t > 60) {
            const s = H.sign(dx) || 1;
            v.x += s * 0.35;
            v.y = Math.min(o.y, o.y - Math.min(14, (t - 40) * 0.2));
            v.F = -s;
            if (t % 15 === 0) { v.addDamage(1.6); v.flash = 3; f.stats.dealt += 1.6; }
          }
        }
      },
      drawBack(c, U, M, t) {
        const f = U.f;
        c.save();
        for (let i = 0; i < 5; i++) {
          const r = (((t + 700) * 1.6 + i * 28) % 140);
          c.strokeStyle = 'rgba(255,240,200,' + (1 - r / 140) * 0.7 + ')';
          c.lineWidth = 1.2;
          c.beginPath(); c.arc(f.x, f.y - 10, r, 0, TAU); c.stroke();
        }
        // el Jordán sube
        const h = Math.min(18, t * 0.25);
        const m = M.stage.main;
        c.fillStyle = 'rgba(60,150,220,.45)';
        c.fillRect(m.x1 - 40, -h, m.x2 - m.x1 + 80, h + 2);
        c.restore();
      },
    },
  };

  // ======================= DAVID =======================
  CH.david = {
    id: 'david',
    name: ['David', 'David'],
    title: ['El joven pastor', 'The Shepherd Boy'],
    bio: ['Pastor de Belén que venció a Goliat con una honda y alegraba a Saúl con su arpa.', 'A Bethlehem shepherd who felled Goliath with a sling and soothed Saul with his harp.'],
    app: { skin: '#d6a57e', hair: '#a5521f', hairStyle: 'curly', beard: 'none', robe: '#cdb88a', robeLen: 0.45, belt: '#7a4a22', sleeve: '#cdb88a', longSleeve: false, leg: '#d6a57e', halo: true, wpn: 'crook', scale: 0.93, foot: '#7a5030' },
    alts: [{ robe: '#9ab8d8', sleeve: '#9ab8d8' }, { robe: '#d89a9a', sleeve: '#d89a9a' }],
    stats: { weight: 86, run: 2.15, dashInit: 2.15, air: 1.2, airAccel: 0.08, jumpV: 2.9, shortV: 1.8, djumpV: 2.75, grav: 0.105, fall: 1.85, ff: 2.9 },
    style: 'staff', speed: 0.88, power: 0.9,
    specials: {
      nspec: {
        T: 30, S: 8, E: 10, iasa: 24, wpn: 'sling',
        pose: (f, mf) => (mf <= 8 ? P({ fa1: 160 + Math.sin(f.t * 0.6) * 40, fa2: 10, ba1: 40, ba2: 40, t: -4 }) : H.animAt('cast', mf, 8, 10, 30, {})),
        ai: { kind: 'proj', range: [20, 150], dy: [-8, 6], charge: 30 },
        frame(f, M, mf) {
          if (holdCharge(f, mf, 8, 50)) { if (f.mvar.ch % 10 === 0) H.Audio.sfx('swing'); return; }
          if (mf === 9) {
            const ch = f.mvar.ch || 0, h = hand(f), full = ch >= 50;
            shoot(f, M, {
              kind: 'stone', x: h[0], y: h[1], vx: f.F * (2.3 + ch * 0.04), vy: -0.25, grav: 0.02, r: 1.6 + ch * 0.02, life: 90,
              hit: { d: 4 + ch * 0.24, a: 361, bk: 30, kg: 70 + ch * 0.4, fx: full ? 'big' : 'hit' },
              drawFn(c, p) { c.fillStyle = full ? '#fff0b0' : '#9a9080'; c.strokeStyle = '#3a3028'; c.lineWidth = 0.3; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); c.stroke(); if (full) { c.strokeStyle = 'rgba(255,240,180,.5)'; c.beginPath(); c.moveTo(p.x - p.F * 2, p.y); c.lineTo(p.x - p.F * 8, p.y); c.stroke(); } },
            });
            H.Audio.sfx('swingH');
          }
        },
      },
      sspec: {
        anim: 'swingF', T: 38, S: 9, E: 12, once: true, sfx: 'swing',
        hits: [hb(9, 12, 'wT', 0, 0, 3.8, 6, 20, 55, 15, { pull: true, fx: 'hit' })],
        ai: { kind: 'melee' },
        start(f) { if (!f.ground) f.vy = Math.min(f.vy, -0.6); },
        hit(f, v) { v.hitstun += 12; },
      },
      uspec: {
        T: 52, S: 3, E: 25, ledge: 6, helpless: true, drift: 1, sfx: 'swing',
        pose: (f, mf) => P({ r: Math.min(720, mf * 34), fa1: 150, ba1: -150, fa2: 10, ba2: 10, fl1: 40, fl2: -80, bl1: -30, bl2: -50, w: 40 }),
        vel: [[3, 22, null, -2.9]],
        hits: [hb(3, 22, 'body', 0, 0, 4.6, 1.8, 90, 35, 20, { rehit: 5 }), hb(23, 25, 'body', 0, 0, 5, 5, 80, 55, 105, { g: 1 })],
        ai: { kind: 'recover', up: 60, side: 22 },
      },
      dspec: {
        T: 40, S: 4, E: 22, wpnB: 'harp', wpn: null, reflect: [4, 20], reflectR: 9, reflectX: 2, sfx: 'harp',
        pose: (f, mf) => P({ ba1: 60, ba2: 70, wb: 60, fa1: 50 + Math.sin(mf * 0.8) * 15, fa2: 60, t: -4, h: 10 }),
        hits: [hb(6, 20, 'body', 0, 0, 7.5, 2, 60, 40, 10, { rehit: 7, fx: 'light', onHit: (a, v) => { if (v.demon) { v.hitstun += 25; a.M.fx.text(v.x, v.y - 18, H.L('¡Huye el mal espíritu!', 'The evil spirit flees!'), '#e8f0ff', 4, 40); } } })],
        ai: { kind: 'reflect' },
        frame(f, M, mf) { if (mf % 5 === 0 && mf < 22) M.fx.add({ k: 'text', x: f.x + H.rand(-6, 6), y: f.y - 10, vx: H.rand(-0.2, 0.2), vy: -0.4, life: 26, max: 26, str: H.pick(['♪', '♫']), c: '#fff6c0', size: 3.5 }); },
      },
    },
    ultra: {
      name: ['¡Goliat Cae!', 'Goliath Falls!'],
      line: ['«Yo vengo a ti en el nombre del Señor»', '“I come to you in the name of the Lord”'],
      T: 175, lineT: 80,
      hit: { d: 36, a: 42, bk: 82, kg: 94 },
      fx: 'big',
      cam(U, M) { return { x: 0, y: -45, z: 2.8 }; },
      start(U, f, M) { U.data.order = U.victims.slice().sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x)); U.data.sx = f.x; U.data.sy = f.y - 10; },
      update(U, f, M, t) {
        const d = U.data;
        f.ultraPose = () => (t < 60 ? P({ fa1: 160 + Math.sin(t * 0.7) * 50, fa2: 10, ba1: 40, ba2: 40, t: -4 }) : H.animAt('cast', 12, 8, 10, 24, {}));
        if (t < 60 && t % 8 === 0) H.Audio.sfx('swing');
        if (t >= 60) {
          const seg = Math.floor((t - 60) / 18), k = ((t - 60) % 18) / 18;
          const tg = d.order[seg];
          const from = seg === 0 ? [d.sx, d.sy] : d.order[seg - 1] ? [d.order[seg - 1].x, d.order[seg - 1].y - 7] : [d.sx, d.sy];
          if (tg) {
            d.px = H.lerp(from[0], tg.x, k); d.py = H.lerp(from[1], tg.y - 7, k) - Math.sin(k * Math.PI) * 10;
            if ((t - 60) % 18 === 17) { tg.addDamage(10); tg.flash = 8; M.fx.hitSpark(tg.x, tg.y - 7, 16, 'big'); M.shake(7); H.Audio.sfx('hit', 2.5); f.stats.dealt += 10; }
          } else { d.px = undefined; }
        }
      },
      drawBack(c, U, M, t) {
        // la silueta de Goliat que cae
        if (t < 90) return;
        const k = Math.min(1, (t - 90) / 60);
        c.save();
        c.globalAlpha = 0.45;
        c.translate(110, 0);
        c.rotate(k * 1.4);
        c.fillStyle = '#2a1a1a';
        c.fillRect(-9, -95, 18, 60); c.beginPath(); c.arc(0, -104, 9, 0, TAU); c.fill(); c.fillRect(-7, -35, 6, 35); c.fillRect(1, -35, 6, 35);
        c.fillStyle = '#6a6a6a'; c.beginPath(); c.arc(0, -108, 9.5, Math.PI, 0); c.fill();
        c.restore();
      },
      draw(c, U, M, t) {
        const d = U.data;
        if (d.px === undefined) return;
        const g = c.createRadialGradient(d.px, d.py, 0.5, d.px, d.py, 7);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, '#fff0a0'); g.addColorStop(1, 'rgba(255,220,120,0)');
        c.fillStyle = g; c.beginPath(); c.arc(d.px, d.py, 7, 0, TAU); c.fill();
        c.fillStyle = '#b8a890'; c.beginPath(); c.arc(d.px, d.py, 2.2, 0, TAU); c.fill();
      },
    },
  };

  // ======================= SANSÓN =======================
  CH.sanson = {
    id: 'sanson',
    name: ['Sansón', 'Samson'],
    title: ['El juez fuerte', 'The Strong Judge'],
    bio: ['Nazareo de fuerza prodigiosa: venció a un león con las manos y derribó el templo de Dagón.', 'A Nazirite of wondrous strength: he slew a lion barehanded and brought down the temple of Dagon.'],
    app: { skin: '#b57a4e', hair: '#2a1a10', hairStyle: 'locks', beard: 'short', beardC: '#2a1a10', robe: '#6a5a3a', robeLen: 0.45, belt: '#3a2a14', sleeve: '#b57a4e', longSleeve: false, leg: '#b57a4e', bulk: 1.3, scale: 1.12, limbK: 1.3, halo: true, foot: '#5a3a22' },
    alts: [{ robe: '#7a2a2a', belt: '#d9b44a' }, { robe: '#3a4a6a' }],
    stats: { weight: 128, run: 1.7, dashInit: 1.85, air: 0.95, jumpV: 2.6, djumpV: 2.35, grav: 0.11, fall: 2.0, ff: 3.0, grabDist: 7 },
    style: 'fist', speed: 1.1, power: 1.22,
    normals: {
      fsmash: { anim: 'swingOver', T: 52, charge: 12, wpn: 'jawbone', hits: [hb(16, 18, 'wT', 0, 0, 4.2, 17, 361, 34, 100, { fx: 'big' }), hb(16, 18, 'hF', 0, 0, 3.4, 15, 361, 32, 96)], sfx: 'swingH' },
    },
    throws: { f: { d: 11, kg: 70 }, b: { d: 13, kg: 80 }, d: { d: 8 } },
    specials: {
      nspec: {
        anim: 'cast', T: 36, S: 11, E: 13, iasa: 30, wpn: (f) => (countProj(f.M, f, 'jaw') ? null : 'jawbone'),
        ai: { kind: 'proj', range: [14, 70], dy: [-10, 6] },
        frame(f, M, mf) {
          if (mf !== 11 || countProj(M, f, 'jaw') >= 1) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'jaw', x: h[0], y: h[1], vx: f.F * 2.6, vy: 0, r: 2.6, life: 110, solid: false, pierce: 3, reflect: true,
            hit: { d: 8, a: 50, bk: 40, kg: 70, fx: 'big' },
            update(p, M) {
              p.vx -= p.F * 0.065;
              if (!p.back2 && H.sign(p.vx) !== p.F) { p.back2 = true; p.hitLog = new Map(); }
              if (p.back2) { const o = p.owner; p.vy = H.clamp((o.y - 8 - p.y) * 0.05, -1, 1); if (Math.hypot(o.x - p.x, o.y - 8 - p.y) < 4) { p.dead = true; } }
            },
            drawFn(c, p) { H.drawWeapon(c, 'jawbone', [p.x, p.y], p.t * 40, 1.1, 1, p.t); },
          });
          H.Audio.sfx('swingH');
        },
      },
      sspec: {
        anim: 'grab', T: 50, S: 8, E: 18, once: true, sfx: 'swingH',
        vel: [[6, 18, 2.3, null]],
        hits: [hb(8, 18, 'hF', 0.5, 0, 4, 0, 0, 0, 0, { grab: true })],
        ai: { kind: 'cmdgrab', range: [6, 36] },
        hit() {},
        frame(f, M, mf) { if (!f.ground && mf <= 18) f.vy = Math.min(f.vy, 0.3); },
        drawFront(c, f) {
          if (f.mf < 4 || f.mf > 22) return;
          // el león que salta junto a Sansón
          const x = f.x + f.F * 9, y = f.y - 6;
          c.save(); c.translate(x, y); c.scale(f.F, 1);
          c.fillStyle = '#c98a3a'; c.strokeStyle = '#3a2010'; c.lineWidth = 0.3;
          c.beginPath(); c.ellipse(-3, 1, 4.5, 2.4, 0, 0, TAU); c.fill(); c.stroke();
          c.fillStyle = '#8a4a1a'; c.beginPath(); c.arc(2, -0.5, 3.2, 0, TAU); c.fill(); c.stroke();
          c.fillStyle = '#d9a050'; c.beginPath(); c.arc(2.6, -0.3, 2, 0, TAU); c.fill();
          c.fillStyle = '#3a1a0a'; c.beginPath(); c.moveTo(3.4, 0.4); c.lineTo(4.8, 0.8); c.lineTo(3.4, 1.4); c.fill();
          c.restore();
        },
      },
      lionThrow: H.mv(H.mkThrow('throwD', 15, 40, 62, 88, false, { rel: 14, T: 40, fxType: 'big' })),
      uspec: {
        T: 54, S: 5, E: 14, ledge: 8, helpless: true, drift: 0.6, sfx: 'swingH',
        pose: (f, mf) => P({ fa1: 175, fa2: 0, ba1: 178, ba2: 0, t: -4, h: -10, fl1: 20, fl2: -40, bl1: -15, bl2: -30 }),
        vel: [[5, 17, null, -2.85]],
        hits: [hb(5, 12, 'hF', 0, -3, 5.2, 11, 85, 50, 95, { fx: 'big' })],
        ai: { kind: 'recover', up: 52, side: 10 },
        drawFront(c, f) {
          if (f.mf > 40) return;
          const h = hand(f);
          c.fillStyle = '#6a4a2a'; c.strokeStyle = '#2a1a0a'; c.lineWidth = 0.4;
          c.fillRect(h[0] - 6, h[1] - 7, 12, 6); c.strokeRect(h[0] - 6, h[1] - 7, 12, 6);
          c.strokeStyle = '#3a2614'; c.beginPath(); c.moveTo(h[0], h[1] - 7); c.lineTo(h[0], h[1] - 1); c.stroke();
          c.fillStyle = '#9a9a9a'; c.fillRect(h[0] - 5, h[1] - 5, 1, 1); c.fillRect(h[0] + 4, h[1] - 5, 1, 1);
        },
      },
      dspec: {
        anim: 'stomp', T: 46, S: 14, E: 16, armor: [4, 14], armorK: 999, sfx: 'swingH',
        hits: [hb(14, 16, 'fF', 4, 0, 5.2, 13, 85, 50, 90, { fx: 'big' }), hb(14, 16, 'fB', -4, 0, 5.2, 13, 85, 50, 90, { g: 1 })],
        ai: { kind: 'melee' },
        frame(f, M, mf) {
          if (!f.ground && mf >= 8 && mf < 40) { f.vy = Math.max(f.vy, 3.2); if (mf > 14) f.mf = 14; }
          if (mf === 15 && f.ground) { M.shake(5); M.fx.dust(f.x, f.y, 1, 2); M.fx.dust(f.x, f.y, -1, 2); H.Audio.sfx('rock'); }
        },
        land(f, M) {
          if (f.mf >= 8) { f.mf = 13; M.shake(5); M.fx.dust(f.x, f.y, 1, 2); M.fx.dust(f.x, f.y, -1, 2); H.Audio.sfx('rock'); return true; }
        },
        landKeep: true,
      },
    },
    ultra: {
      name: ['Derriba las Columnas', 'Bring Down the Pillars'],
      line: ['«Señor, acuérdate de mí, y fortaléceme»', '“O Lord, remember me, and strengthen me”'],
      T: 195, lineT: 90,
      hit: { d: 34, a: 75, bk: 80, kg: 90 },
      fx: 'big',
      cam() { return { x: 0, y: -50, z: 2.7 }; },
      start(U, f, M) { U.data.vs = U.victims.map((v) => ({ v, x: v.x, y: v.y })); },
      update(U, f, M, t) {
        f.ultraPose = () => P({ fa1: 95 + Math.sin(t * 0.8) * (t > 40 ? 3 : 0), fa2: 0, ba1: -95, ba2: 0, t: 8, h: -10, fl1: 30, fl2: -30, bl1: -25, bl2: -20, x: Math.sin(t * 1.3) * 0.2 });
        if (t > 40 && t < 100 && t % 6 === 0) M.shake(2 + (t - 40) / 15);
        if (t === 100) { M.shake(12); H.Audio.sfx('rock'); H.Audio.sfx('ko'); }
        if (t > 100 && t < 160) {
          if (t % 4 === 0) M.fx.dust(H.rand(-90, 90), 0, 0, 2);
          for (const o of U.data.vs) { const v = o.v; if (t % 9 === 0) { v.addDamage(2.2); v.flash = 4; f.stats.dealt += 2.2; M.fx.hitSpark(v.x, v.y - 9, 5, 'big'); } }
        }
      },
      drawBack(c, U, M, t) {
        const f = U.f;
        const a = Math.min(1, t / 20);
        c.save();
        c.globalAlpha = a;
        const crack = t > 60 ? Math.min(1, (t - 60) / 40) : 0, fall = t > 100 ? Math.min(1, (t - 100) / 30) : 0;
        for (const s of [-1, 1]) {
          const x = f.x + s * 9;
          c.save(); c.translate(x, 0); c.rotate(s * crack * 0.25 + s * fall * 0.6);
          c.fillStyle = '#cfc2a8'; c.strokeStyle = '#4a3a2a'; c.lineWidth = 0.5;
          c.fillRect(-2.6, -70, 5.2, 70); c.strokeRect(-2.6, -70, 5.2, 70);
          if (crack) { c.strokeStyle = '#2a1a10'; c.beginPath(); c.moveTo(-2, -30); c.lineTo(1, -36); c.lineTo(-1, -42); c.stroke(); }
          c.restore();
        }
        // el techo del templo
        c.fillStyle = '#b8a88a'; c.strokeStyle = '#4a3a2a';
        const ry = -72 + fall * 66;
        c.fillRect(-100, ry - 8, 200, 8); c.strokeRect(-100, ry - 8, 200, 8);
        c.beginPath(); c.moveTo(-104, ry - 8); c.lineTo(0, ry - 26); c.lineTo(104, ry - 8); c.closePath(); c.fill(); c.stroke();
        c.restore();
      },
    },
  };
  // agarre del león → lanzamiento automático
  CH.sanson.specials.sspec.hits[0].auto = 'lionThrow';
})();
