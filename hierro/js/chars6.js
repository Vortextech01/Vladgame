// Super Bible Bros — personajes VI. Cuatro luchadores cuyas mecánicas parten de arquetipos clásicos de los juegos de pelea de plataformas:
// el Rey Salomón (rey pesado de saltos múltiples que atrapa con el sello de su anillo), San Basilio el Grande (mago que refleja, detona
// luz a distancia y se cura), San Mateo (el cobrador: guarda proyectiles, saca números al azar y junta monedas) y Santiago Apóstol
// (pequeño y eléctrico: chispa, cabezazo cargado, zigzag veloz y rayo del cielo).
(function () {
  'use strict';
  const hb = H.hb, P = H.pose, TAU = Math.PI * 2, clamp = H.clamp, lerp = H.lerp;
  const CH = H.CHARS;
  const shoot = H.shoot, countProj = H.countProj, hand = H.handPos, holdCharge = H.holdCharge, ground = H.groundBelow;
  const groundY = (M, x, y) => { const Pl = ground(M, x, y - 2); return Pl ? Pl.y : null; };
  const foes = (M, f) => M.fighters.filter((o) => o !== f && o.isAlive() && o.team !== f.team && !['ko', 'respawn', 'locked', 'out'].includes(o.state));
  const sfx = (n, v) => H.Audio.sfx(n, v);
  const MI = (H.MOVEINFO = H.MOVEINFO || {});
  function glow(c, x, y, r, col, a) {
    if (r <= 0) return;
    const g = c.createRadialGradient(x, y, 0.5, x, y, r);
    g.addColorStop(0, H.rgba(col, a)); g.addColorStop(1, H.rgba(col, 0));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  // golpe directo en un círculo delante del luchador (para golpes cuyo efecto se decide al momento)
  function strike(f, M, dx, dy, r, h) {
    const x = f.x + f.F * dx, y = f.y + dy;
    let n = 0;
    for (const v of foes(M, f)) {
      if (!v.canBeHit()) continue;
      const b = v.hurtbox();
      if (!H.circRect(x, y, r, b[0], b[1], b[2], b[3])) continue;
      M.applyHit(f, v, h, v.x, v.y - 7, null);
      n++;
    }
    return n;
  }
  function bolt(c, x1, y1, x2, y2, col, w) {
    const n = 8;
    c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x1, y1);
    for (let i = 1; i < n; i++) { const k = i / n; c.lineTo(x1 + (x2 - x1) * k + (Math.random() - 0.5) * 3, y1 + (y2 - y1) * k + (Math.random() - 0.5) * 1.6); }
    c.lineTo(x2, y2); c.stroke();
  }
  function coin(c, x, y, s, a) {
    c.save(); c.translate(x, y); c.scale(Math.max(0.25, Math.abs(Math.cos(a || 0))), 1);
    c.fillStyle = '#d8a828'; c.strokeStyle = '#6a4a10'; c.lineWidth = 0.25;
    c.beginPath(); c.arc(0, 0, s, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#ffe680'; c.fillRect(-s * 0.2, -s * 0.55, s * 0.4, s * 1.1);
    c.restore();
  }
  // teletransporte en la dirección del stick (con golpe al reaparecer)
  function warpMove(col, o) {
    return Object.assign({
      T: 40, S: 18, E: 22, ledge: 16, helpless: true, drift: 0.7, sfx: 'light', intang: [4, 19], grav: 0,
      pose: () => P({ fa1: 140, fa2: 20, ba1: 140, ba2: 20, t: 0, h: -10, w: 100 }),
      hits: [hb(19, 22, 'body', 0, 0, 5, 6, 80, 42, 62, { fx: 'light' })],
      ai: { kind: 'recover', up: 70, side: 44 },
      start(f) { f.vx = 0; f.vy = 0; },
      frame(f, M, mf) {
        if (mf === 4) {
          let dx = f.ix, dy = f.iy; const m = Math.hypot(dx, dy); if (m < 0.3) { dx = 0; dy = -1; } else { dx /= m; dy /= m; }
          const main = M.stage.plats.filter((q) => !q.soft).sort((a2, b2) => (b2.x2 - b2.x1) - (a2.x2 - a2.x1))[0];
          if (f.cpu && main && (f.x < main.x1 || f.x > main.x2 || f.y > main.y + 1)) { const tx = clamp(f.x, main.x1 + 6, main.x2 - 6), ty = main.y - 6, l = Math.hypot(tx - f.x, ty - f.y) || 1; dx = (tx - f.x) / l; dy = (ty - f.y) / l; }
          f.mvar.d = [dx, dy]; M.fx.burst(f.x, f.y - 7, col, 0.8);
        }
        if (mf >= 6 && mf <= 17 && !f.mvar.stop) {
          const d = f.mvar.d, oy = f.y;
          f.x += d[0] * 4; f.y += d[1] * 4;
          for (const q of M.stage.plats) {
            if (f.x < q.x1 || f.x > q.x2) continue;
            if (d[1] > 0 && oy <= q.y + 0.5 && f.y >= q.y && !(q.soft && f.iy > 0.5)) { f.y = q.y; f.mvar.stop = 1; break; }
            if (!q.soft && f.y > q.y && f.y < q.y + (q.depth || 2) + 6) { f.y = q.y; f.mvar.stop = 1; break; }
          }
          f.vx = 0; f.vy = 0; if (d[1] < 0) f.ground = null;
          if (mf % 2 === 0) M.fx.add({ k: 'dot', x: f.x, y: f.y - 7, vx: 0, vy: 0, life: 14, max: 14, r: 1.2, c: col });
        }
        if (mf === 18) { M.fx.ring(f.x, f.y - 7, col, 8); if (f.mvar.d[0]) f.F = Math.sign(f.mvar.d[0]); }
      },
    }, o || {});
  }
  // ultra genérica: reúne a las víctimas delante y las castiga; cada personaje pone su escena
  function gatherUltra(o) {
    return {
      name: o.name, line: o.line, T: o.T || 176, lineT: 90, hit: o.hit, fx: o.fx || 'big',
      cam(U) { return { x: U.f.x * 0.55, y: -48, z: 3.5 }; },
      start(U, f, M) { U.data.vs = U.victims.map((v, i) => ({ v, x: v.x, y: v.y, i })); U.data.cx = f.x + f.F * 26; U.data.F = f.F; if (o.start) o.start(U, f, M); },
      update(U, f, M, t) {
        const d = U.data;
        f.ultraPose = () => (o.pose ? o.pose(t) : P({ fa1: 160, fa2: 0, ba1: 160, ba2: 0, t: -6, h: -15 }));
        for (const q of d.vs) {
          const v = q.v, k = clamp((t - 25) / 40, 0, 1), rx = (q.i - (d.vs.length - 1) / 2) * 6;
          v.x = lerp(q.x, d.cx + rx, k); v.y = lerp(q.y, o.vy || -24, k);
          if (t > 70 && t < 150 && t % 14 === 0) { v.addDamage(3); v.flash = 5; f.stats.dealt += 3; M.fx.hitSpark(v.x, v.y - 7, 8, o.fx || 'big'); sfx('hit', 1); }
        }
        if (o.update) o.update(U, f, M, t);
        if (t === 150) { M.shake(12); sfx(o.sfx || 'light'); }
      },
      drawBack(c, U, M, t) { if (t >= 0 && o.draw) o.draw(c, U.data, t, U.f, M); },
    };
  }

  // =====================================================================
  // REY SALOMÓN — rey pesado: varios saltos en el aire, atrapa y escupe con el sello,
  // lanza un demonio encadenado que rebota, gran salto con caída en picada y espadazo cargado.
  // =====================================================================
  CH.salomon = {
    id: 'salomon',
    name: ['Rey Salomón', 'King Solomon'],
    short: ['Salomón', 'Solomon'],
    title: ['El rey sabio', 'The Wise King'],
    bio: ['Hijo de David y rey de Israel. Pidió a Dios sabiduría en lugar de riquezas o la vida de sus enemigos, y recibió además riquezas y gloria (1 Re 3). Construyó el Templo de Jerusalén. Según una antigua tradición, un anillo con el sello de Dios le daba poder sobre los demonios, a los que puso a trabajar en el Templo.', 'Son of David and king of Israel. He asked God for wisdom instead of riches or the life of his enemies, and received riches and glory as well (1 Kgs 3). He built the Temple in Jerusalem. An ancient tradition says a ring bearing God’s seal gave him power over demons, whom he set to work on the Temple.'],
    app: { skin: '#d8a880', hair: '#2a1a10', hairStyle: 'long', beard: 'long', beardC: '#2a1a10', crown: '#e8c04a', robe: '#5a1a6a', mantle: '#c8202a', trim: '#e0b84a', robeLen: 0.92, belt: '#e0b84a', sleeve: '#5a1a6a', longSleeve: true, foot: '#5a3a1a', bulk: 1.25, scale: 1.12, halo: true, wpn: 'longsword' },
    alts: [{ robe: '#1a3a7a', sleeve: '#1a3a7a', mantle: '#e0b84a' }, { robe: '#e8e0cc', sleeve: '#e8e0cc', mantle: '#5a1a6a', crown: '#d8d8e0' }],
    stats: { weight: 124, run: 1.62, dashInit: 1.72, air: 0.95, jumpV: 2.55, djumpV: 2.05, jumps: 3, grav: 0.108, fall: 1.9, ff: 2.9 },
    style: 'sword', speed: 1.06, power: 1.12,
    trait: 'heavy',
    specials: {
      // Sello del Anillo: aspira hacia él y, si alcanza a alguien, lo encierra y lo escupe
      nspec: {
        anim: 'point', T: 50, S: 8, E: 34, sfx: 'dark', wpn: null,
        hits: [hb(8, 34, 'body', 7, -1, 6, 0, 0, 0, 0, { grab: true, auto: 'selloEscupe' })],
        ai: { kind: 'cmdgrab', range: [4, 26] },
        frame(f, M, mf) {
          if (mf < 8 || mf > 34) return;
          if (!f.ground) f.vy = Math.min(f.vy, 0.5);
          for (const v of foes(M, f)) {
            const dx = (v.x - f.x) * f.F;
            if (dx > 6 && dx < 34 && Math.abs(v.y - f.y) < 16 && v.canBeHit() && v.state !== 'grabbed') v.x -= f.F * 0.55;
          }
          if (mf % 3 === 0) M.fx.add({ k: 'dot', x: f.x + f.F * H.rand(14, 30), y: f.y - H.rand(2, 14), vx: -f.F * 1.6, vy: 0, life: 10, max: 10, r: 0.6, c: '#ffe08a' });
        },
        drawBack(c, f) {
          if (f.mf < 8 || f.mf > 34) return;
          const h = hand(f);
          glow(c, h[0], h[1], 5, '#ffe08a', 0.6);
          // la estrella del sello en el anillo, girando
          c.save(); c.translate(h[0], h[1]); c.rotate(f.mf * 0.2); c.strokeStyle = '#ffe08a'; c.lineWidth = 0.4;
          for (let i = 0; i < 2; i++) { c.beginPath(); for (let k = 0; k < 3; k++) { const a = (k * TAU) / 3 + i * Math.PI; c.lineTo(Math.cos(a) * 2.4, Math.sin(a) * 2.4); } c.closePath(); c.stroke(); }
          c.restore();
          c.strokeStyle = 'rgba(255,232,160,.5)'; c.lineWidth = 0.4;
          for (let i = 0; i < 3; i++) { const k = ((f.mf * 0.12 + i / 3) % 1); c.beginPath(); c.ellipse(h[0] + f.F * (4 + k * 22), h[1], 1 + k * 3, 2 + k * 7, 0, 0, TAU); c.stroke(); }
        },
        hit() {},
      },
      selloEscupe: H.mv(H.mkThrow('throwF', 10, 40, 52, 84, false, { rel: 22, T: 46, fxType: 'gold', after: (f, v, M) => { M.fx.text(v.x, v.y - 18, H.L('¡Sellado!', 'Sealed!'), '#ffe08a', 4, 40); sfx('light'); } })),
      // Demonio encadenado: lo lanza en arco y rebota por el escenario (máx. 1)
      sspec: {
        anim: 'throwF', T: 40, S: 12, E: 14, iasa: 34, sfx: 'swingH', wpnHide: true,
        ai: { kind: 'proj', range: [16, 90], dy: [-20, 8] },
        frame(f, M, mf) {
          if (mf !== 12 || countProj(M, f, 'diablilloAtado') >= 1) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'diablilloAtado', x: h[0], y: h[1] - 2, vx: f.F * 1.6, vy: -1.9, grav: 0.085, r: 3, life: 170, bounce: 0.82, softHit: true, rehit: 30,
            hit: { d: 11, a: 50, bk: 44, kg: 74, fx: 'dark' },
            update(p) { if (p.bounces > 2) { p.bounces = 0; p.b2 = (p.b2 || 0) + 1; if (p.b2 > 1) p.life = Math.min(p.life, 2); } },
            onHit(p, v, M) { p.vx = -p.vx * 0.6; p.vy = -1.6; sfx('dark'); },
            drawFn(c, p) {
              c.save(); c.translate(p.x, p.y); c.rotate(Math.sin(p.t * 0.3) * 0.4);
              glow(c, 0, 0, 5, '#ff4a3a', 0.25);
              c.fillStyle = '#7a1a22'; c.strokeStyle = '#2a0608'; c.lineWidth = 0.3;
              c.beginPath(); c.arc(0, 0, 2.6, 0, TAU); c.fill(); c.stroke();
              c.fillStyle = '#e8dcc0'; c.beginPath(); c.moveTo(-1.8, -1.6); c.lineTo(-1.2, -3.6); c.lineTo(-0.6, -2); c.fill(); c.beginPath(); c.moveTo(1.8, -1.6); c.lineTo(1.2, -3.6); c.lineTo(0.6, -2); c.fill();
              c.fillStyle = '#ffd040'; c.fillRect(-1.3, -0.8, 0.8, 0.6); c.fillRect(0.5, -0.8, 0.8, 0.6);
              // cadenas del sello
              c.strokeStyle = '#c8c8d0'; c.lineWidth = 0.35;
              for (let i = -1; i <= 1; i += 2) { c.beginPath(); c.ellipse(0, 0, 3, 1, i * 0.7, 0, TAU); c.stroke(); }
              c.restore();
            },
          });
        },
      },
      // Salto del Trono: gran salto; si hay suelo debajo cae en picada y suelta ondas a los lados
      uspec: {
        T: 72, S: 6, E: 70, ledge: 30, helpless: true, drift: 0.9, sfx: 'jump',
        pose: (f, mf) => (mf < 28 ? P({ fa1: 160, fa2: 0, w: 10, ba1: 150, ba2: 0, t: -4, fl1: 40, fl2: -80, bl1: 30, bl2: -70, h: -10 }) : P({ fa1: 120, fa2: 30, w: 120, ba1: 100, ba2: 20, t: 20, fl1: -10, fl2: -10, bl1: -20, bl2: -10, h: 10 })),
        vel: [[6, 20, 0.5, -4.1]],
        hits: [hb(6, 12, 'body', 0, 0, 4.2, 9, 85, 40, 66), hb(30, 70, 'fF', 0, 1, 4.2, 12, 75, 44, 80, { fx: 'big' })],
        ai: { kind: 'recover', up: 88, side: 18 },
        frame(f, M, mf) {
          if (mf === 28) f.mvar.plunge = groundY(M, f.x, f.y) !== null;
          if (mf > 28 && mf < 30 && !f.mvar.plunge) f.vy = Math.max(f.vy, 0);
          if (mf >= 30 && f.mvar.plunge) { f.vy = 5.2; f.vx *= 0.85; if (mf % 2 === 0) M.fx.add({ k: 'dot', x: f.x + H.rand(-3, 3), y: f.y - H.rand(2, 14), vx: 0, vy: -1, life: 10, max: 10, r: 0.9, c: '#ffe08a' }); }
        },
        land(f, M) {
          if (f.mf < 28 || !f.mvar.plunge) return;
          M.shake(9); sfx('rock'); M.fx.dust(f.x, f.y, 0, 3);
          for (const s of [-1, 1]) shoot(f, M, {
            kind: 'ondaTrono', x: f.x + s * 6, y: f.y - 2, vx: s * 2.2, vy: 0, r: 2.6, life: 26, solid: false, F: s,
            hit: { d: 6, a: 70, bk: 36, kg: 56, fx: 'gold' },
            drawFn(c, p) { glow(c, p.x, p.y, 5, '#ffe08a', 0.5); c.fillStyle = '#fff2b0'; c.save(); c.translate(p.x, p.y); c.rotate(p.t * 0.4); c.fillRect(-1.6, -0.4, 3.2, 0.8); c.fillRect(-0.4, -1.6, 0.8, 3.2); c.restore(); },
          });
          f.setState('land'); f.lag = 20; return true;
        },
      },
      // Juicio de la Espada: carga un espadazo descendente con superarmadura
      dspec: {
        anim: 'swingOver', T: 52, S: 14, E: 18, armor: [1, 14], armorK: 40, sfx: 'swingH',
        hits: [hb(14, 18, 'wT', 0, 0, 5.2, 14, 50, 46, 94, { fx: 'big' }), hb(14, 18, 'wM', 0, 0, 3.8, 11, 55, 40, 86)],
        ai: { kind: 'melee', charge: 30 },
        frame(f, M, mf) {
          if (holdCharge(f, mf, 10, 90)) { if (f.mvar.ch % 6 === 0) M.fx.add({ k: 'dot', x: f.x + H.rand(-6, 6), y: f.y - H.rand(10, 20), vx: 0, vy: 0.5, life: 14, max: 14, r: 0.8, c: '#fff6c0' }); return; }
          if (mf === 11) f.charge = (f.mvar.ch || 0) * 0.7;
          if (mf === 15) { M.shake(3 + (f.mvar.ch || 0) / 20); M.fx.dust(f.x + f.F * 9, f.y, 0, 1.6); }
        },
        drawBack(c, f) { const ch = f.mvar.ch || 0; if (f.mf <= 10 && ch > 0) glow(c, f.x, f.y - 9, 8 + ch * 0.1, ch >= 90 ? '#ffffff' : '#ffe08a', 0.2 + ch * 0.004); },
      },
    },
    ultra: gatherUltra({
      name: ['El Juicio de Salomón', 'The Judgment of Solomon'],
      line: ['«Dame, Señor, un corazón sabio para juzgar a tu pueblo»', '“Give me, Lord, a wise heart to judge your people”'],
      hit: { d: 30, a: 50, bk: 82, kg: 92 },
      pose: (t) => (t < 120 ? P({ fa1: 170, fa2: 0, w: 0, ba1: 160, ba2: 0, t: -6, h: -15 }) : P({ fa1: 40, fa2: 0, w: 100, ba1: 30, ba2: 20, t: 24, h: 10 })),
      update(U, f, M, t) { if (t === 122) { M.shake(14); sfx('swingH'); M.slow = Math.max(M.slow, 14); } },
      draw(c, d, t, f) {
        const k = clamp((t - 10) / 30, 0, 1), cx = d.cx;
        // el trono y el Templo de fondo
        c.save(); c.globalAlpha = 0.6 * k; c.fillStyle = '#1a0a24'; c.fillRect(cx - 240, -200, 480, 260); c.restore();
        for (let i = 0; i < 6; i++) { const x = cx - 75 + i * 30; c.fillStyle = H.rgba('#e8d8a8', 0.6 * k); c.fillRect(x - 2.5, -90, 5, 90); c.fillRect(x - 4, -92, 8, 3); }
        c.fillStyle = H.rgba('#d8a830', 0.7 * k); c.beginPath(); c.moveTo(cx - 90, -92); c.lineTo(cx, -118); c.lineTo(cx + 90, -92); c.closePath(); c.fill();
        // la gran espada del juicio baja del cielo y parte la escena en dos
        if (t > 40) {
          const q = clamp((t - 40) / 80, 0, 1), y = -190 + q * 160 + (t > 120 ? Math.min(40, (t - 120) * 8) : 0);
          glow(c, cx, y + 40, 30, '#fff6c0', 0.5);
          c.fillStyle = '#e8eef6'; c.strokeStyle = '#5a6a7a'; c.lineWidth = 0.6;
          c.beginPath(); c.moveTo(cx - 4, y); c.lineTo(cx + 4, y); c.lineTo(cx + 4, y + 70); c.lineTo(cx, y + 80); c.lineTo(cx - 4, y + 70); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = '#d8a830'; c.fillRect(cx - 14, y - 4, 28, 4); c.fillRect(cx - 2.5, y - 22, 5, 18); c.beginPath(); c.arc(cx, y - 24, 3.4, 0, TAU); c.fill();
        }
        if (t > 120 && t < 160) {
          const a = 1 - (t - 120) / 40;
          c.save(); c.globalAlpha = a; c.fillStyle = '#ffffff'; c.fillRect(cx - 1.5, -200, 3, 260); glow(c, cx, -24, 60, '#ffffff', 0.6 * a); c.restore();
        }
      },
    }),
  };
  MI.salomon = {
    trait: ['heavy', 'Gloria de Salomón', "Solomon's Glory", 'Pesado: sus smash tienen superarmadura, recibe menos empuje y tiene tres saltos en el aire.', 'Heavyweight: his smashes have super armor, he takes less knockback and has three air jumps.'],
    n: ['Sello del Anillo', 'Seal of the Ring', 'Atrae a los rivales; si atrapa a uno, lo encierra en el sello y lo escupe.', 'Pulls foes in; catching one seals it away and spits it out.'],
    s: ['Demonio encadenado', 'Chained Demon', 'Lanza en arco un demonio atado que rebota por el escenario.', 'Lobs a bound demon that bounces around the stage.'],
    u: ['Salto del Trono', 'Leap from the Throne', 'Gran salto; si hay suelo debajo, cae en picada y suelta ondas.', 'Huge leap; with ground below, he plunges and sends out shockwaves.'],
    d: ['Juicio de la Espada', 'Judgment of the Sword', 'Mantén para cargar un espadazo con superarmadura.', 'Hold to charge a super-armored sword strike.'],
  };

  // =====================================================================
  // SAN BASILIO EL GRANDE — mago: cristal que refleja, luz que se dirige y estalla,
  // teletransporte y respiración que cura (con un momento perfecto).
  // =====================================================================
  CH.basilio = {
    id: 'basilio',
    name: ['San Basilio el Grande', 'Saint Basil the Great'],
    short: ['Basilio', 'Basil'],
    title: ['El arzobispo de Cesarea', 'Archbishop of Caesarea'],
    bio: ['Arzobispo de Cesarea de Capadocia, uno de los tres Santos Jerarcas. Defendió la fe de Nicea, escribió la Divina Liturgia que lleva su nombre y fundó a las afueras de su ciudad la «Basiliada», una ciudad de misericordia con hospital, asilo y casa para los pobres. Sus homilías sobre los seis días de la creación se llaman el Hexamerón.', 'Archbishop of Caesarea in Cappadocia and one of the Three Holy Hierarchs. He defended the faith of Nicaea, wrote the Divine Liturgy that bears his name and founded the “Basiliad” outside his city, a city of mercy with a hospital, hostel and house for the poor. His homilies on the six days of creation are called the Hexaemeron.'],
    app: { skin: '#d4a07a', hair: '#1a120c', hairStyle: 'long', beard: 'long', beardC: '#1a120c', robe: '#2a2a3a', omophorion: true, trim: '#d8a830', crossC: '#1a1a1a', robeLen: 0.95, sleeve: '#e9e1d0', longSleeve: true, foot: '#2a1a10', halo: true, wpn: 'crossStaff' },
    alts: [{ robe: '#7a1a22', trim: '#e0b84a' }, { robe: '#e8e2d2', sleeve: '#c8b890', trim: '#2a5a9a' }],
    stats: { weight: 98, run: 1.8, dashInit: 1.88, air: 1.02, jumpV: 2.75, djumpV: 2.55, grav: 0.105, fall: 1.85 },
    style: 'staff', speed: 0.96, power: 1.06,
    // Médico de Cesarea: si pasa un rato sin recibir daño, se recupera poco a poco; con la Basiliada perfecta pega más fuerte
    tick(f, M, tr) {
      if (tr.lastD === undefined || f.damage > tr.lastD) tr.calm = 0;
      tr.lastD = f.damage; tr.calm = (tr.calm || 0) + 1;
      if (tr.calm > 240 && tr.calm % 120 === 0 && f.damage > 0) { f.damage = Math.max(0, f.damage - 1); tr.lastD = f.damage; if (f.t % 2 === 0) M.fx.add({ k: 'dot', x: f.x + H.rand(-3, 3), y: f.y - H.rand(4, 14), vx: 0, vy: -0.4, life: 22, max: 22, r: 0.7, c: '#9affb0' }); }
      if (tr.buffT > 0) tr.buffT--;
      if (tr.healCD > 0) tr.healCD--;
    },
    powerFn: (f, tr) => (tr.buffT > 0 ? 1.2 : 1),
    drawTrait(g, f, M, tr) { if (tr.buffT > 0) glow(g, f.x, f.y - 7, 10, '#9affb0', 0.16 + 0.05 * Math.sin(f.t * 0.3)); },
    specials: {
      // Refugio: cristal que gira a su alrededor, refleja proyectiles y golpea varias veces
      nspec: {
        T: 46, S: 6, E: 24, sfx: 'harp', pose: (f, mf) => P({ fa1: 95 + Math.sin(mf * 0.6) * 10, fa2: 0, w: 100, ba1: 95 - Math.sin(mf * 0.6) * 10, ba2: 0, t: -4, h: -6 }), reflect: [6, 24], reflectR: 11, reflectX: 0, intang: [6, 10],
        hits: [hb(6, 22, 'body', 0, 0, 7, 1.5, 60, 16, 14, { rehit: 5, fx: 'light' }), hb(23, 25, 'body', 0, 0, 8, 6, 60, 52, 64, { fx: 'light' })],
        ai: { kind: 'reflect' },
        frame(f, M) { if (!f.ground) f.vy = Math.min(f.vy, 0.35); },
        drawFront(c, f) {
          if (f.mf < 5 || f.mf > 26) return;
          const k = f.mf < 8 ? (f.mf - 5) / 3 : f.mf > 22 ? (26 - f.mf) / 4 : 1, cx = f.x, cy = f.y - 7;
          c.save(); c.globalAlpha = 0.55 * k;
          for (let i = 0; i < 6; i++) {
            const a = f.mf * 0.35 + (i * TAU) / 6, x = cx + Math.cos(a) * 9, y = cy + Math.sin(a) * 9 * 0.9;
            c.fillStyle = i % 2 ? '#bfe8ff' : '#e8f6ff'; c.beginPath(); c.moveTo(x, y - 3); c.lineTo(x + 1.6, y); c.lineTo(x, y + 3); c.lineTo(x - 1.6, y); c.closePath(); c.fill();
          }
          glow(c, cx, cy, 12, '#bfe8ff', 0.4);
          c.restore();
        },
      },
      // Luz del Hexamerón: una luz que avanza mientras mantienes B (arriba/abajo la guía) y estalla al soltar
      sspec: {
        anim: 'point', T: 34, S: 10, E: 14, iasa: 30, sfx: 'light',
        ai: { kind: 'proj', range: [20, 80], dy: [-14, 10], charge: 22 },
        frame(f, M, mf) {
          if (mf === 10) {
            if (!f.ground) f.vy = Math.min(f.vy, 0);
            const h = hand(f);
            f.mvar.orb = shoot(f, M, {
              kind: 'hexameron', x: h[0] + f.F * 3, y: h[1], vx: f.F * 1.9, vy: 0, r: 2, life: 120, solid: false, reflect: false, hit: null, pierce: 9,
              update(p, M) {
                if (p.boom) { if (++p.boomT > 7) p.kill(M, true); return; }
                const o = p.owner, held = o.state === 'attack' && o.mname === 'sspec' && o.mvar.orb === p && o.mf <= 12;
                if (held && p.t < 56) { p.vy = clamp((o.iy || 0) * 1.1, -1.1, 1.1); return; }
                const s = Math.min(p.t, 56);
                p.boom = 1; p.boomT = 0; p.vx = p.vy = 0; p.r = 5 + s * 0.07;
                p.hit = { d: 8 + s * 0.13, a: 55, bk: 42, kg: 70 + s * 0.4, fx: 'light' };
                p.hitLog = new Map();
                M.fx.burst(p.x, p.y, '#fff6c0', 0.8 + s * 0.012); M.fx.ring(p.x, p.y, '#ffe08a', p.r + 2); sfx('light'); M.shake(3);
              },
              drawFn(c, p) {
                if (p.boom) { glow(c, p.x, p.y, p.r * 2.2, '#fff6c0', 0.8 - p.boomT * 0.1); return; }
                glow(c, p.x, p.y, 4 + Math.sin(p.t * 0.5), '#ffe08a', 0.7);
                c.fillStyle = '#ffffff'; c.beginPath(); c.arc(p.x, p.y, 1.1, 0, TAU); c.fill();
              },
            });
          }
          if (f.mvar.orb && holdCharge(f, mf, 12, 56)) return;
        },
      },
      uspec: warpMove('#e8f6ff', { ai: { kind: 'recover', up: 70, side: 44 } }),
      // La Basiliada: respira y ora; pulsa B justo cuando el anillo se cierra para curarte más y ganar fuerza
      dspec: {
        anim: 'pray', T: 64, S: 30, E: 38, wpn: null,
        ai: { kind: 'trap', range: [70, 110] },
        start(f) { f.mvar.ring = 1; },
        frame(f, M, mf) {
          if (!f.ground) f.vy = Math.min(f.vy, 0.6);
          const tr = f.tr || (f.tr = {});
          if (mf > 6 && mf < 46 && !f.mvar.done && f.pressed('special')) {
            f.use('special'); f.mvar.done = 1;
            const perfect = mf >= 30 && mf <= 38;
            const heal = (perfect ? 9 : 3) * (tr.healCD > 0 ? 0.35 : 1);
            f.damage = Math.max(0, f.damage - heal); tr.lastD = f.damage;
            if (perfect) { tr.buffT = 480; M.fx.text(f.x, f.y - 24, H.L('¡Perfecto!', 'Perfect!'), '#9affb0', 4, 50); sfx('chargeFull'); }
            M.fx.text(f.x, f.y - 18, '−' + heal.toFixed(0) + '%', '#9affb0', 3.5, 40); M.fx.ring(f.x, f.y - 7, '#9affb0', perfect ? 12 : 7);
            tr.healCD = 600;
          }
          if (mf === 50 && !f.mvar.done) {
            f.mvar.done = 1;
            const heal = 4 * (tr.healCD > 0 ? 0.35 : 1);
            f.damage = Math.max(0, f.damage - heal); tr.lastD = f.damage; tr.healCD = 600;
            M.fx.text(f.x, f.y - 18, '−' + heal.toFixed(0) + '%', '#9affb0', 3.5, 40); M.fx.ring(f.x, f.y - 7, '#9affb0', 7);
          }
          if (mf % 4 === 0 && mf < 46) M.fx.add({ k: 'dot', x: f.x + H.rand(-5, 5), y: f.y - H.rand(0, 4), vx: 0, vy: -0.5, life: 20, max: 20, r: 0.6, c: '#9affb0' });
        },
        drawFront(c, f) {
          if (f.mvar.done || f.mf > 46) return;
          // el anillo se va cerrando; cuando coincide con el círculo interior es el momento perfecto
          const k = clamp(1 - f.mf / 34, 0, 1), cy = f.y - 8, on = f.mf >= 30 && f.mf <= 38;
          c.strokeStyle = on ? '#ffffff' : 'rgba(154,255,176,.8)'; c.lineWidth = on ? 0.8 : 0.5;
          c.beginPath(); c.arc(f.x, cy, 6 + k * 16, 0, TAU); c.stroke();
          c.strokeStyle = 'rgba(154,255,176,.45)'; c.lineWidth = 0.4; c.beginPath(); c.arc(f.x, cy, 6, 0, TAU); c.stroke();
        },
      },
    },
    ultra: gatherUltra({
      name: ['El Hexamerón', 'The Hexaemeron'],
      line: ['«En el principio creó Dios el cielo y la tierra»', '“In the beginning God created the heavens and the earth”'],
      hit: { d: 30, a: 60, bk: 80, kg: 90 },
      fx: 'light',
      pose: (t) => P({ fa1: 150, fa2: 10, w: 100, ba1: 120, ba2: 30, t: -4, h: -12 }),
      update(U, f, M, t) {
        const days = [['DÍA I · LA LUZ', 'DAY I · LIGHT'], ['DÍA II · EL FIRMAMENTO', 'DAY II · THE FIRMAMENT'], ['DÍA III · LA TIERRA', 'DAY III · THE LAND'], ['DÍA IV · LOS ASTROS', 'DAY IV · THE LIGHTS'], ['DÍA V · PECES Y AVES', 'DAY V · FISH AND BIRDS'], ['DÍA VI · LOS ANIMALES', 'DAY VI · THE BEASTS']];
        if (t >= 56 && t < 152 && (t - 56) % 16 === 0) { const i = (t - 56) / 16; M.fx.text(U.data.cx, -62, H.L(days[i][0], days[i][1]), '#fff6c0', 4, 22); sfx('harp'); }
      },
      draw(c, d, t) {
        const cx = d.cx, day = t < 56 ? -1 : Math.min(5, Math.floor((t - 56) / 16)), k = clamp((t - 6) / 30, 0, 1);
        c.save(); c.globalAlpha = 0.8 * k; c.fillStyle = day < 0 ? '#05040a' : ['#fff8e0', '#4a8ad8', '#3a7a3a', '#0a1a3a', '#2a6aa8', '#c89a50'][day]; c.fillRect(cx - 240, -200, 480, 260); c.restore();
        if (day === 0) glow(c, cx, -60, 120, '#ffffff', 0.8);
        if (day === 1) { c.fillStyle = 'rgba(200,232,255,.6)'; for (let i = 0; i < 8; i++) c.fillRect(cx - 200 + ((i * 53 + t * 2) % 400), -100 + (i % 3) * 14, 26, 4); c.fillStyle = '#2a5a9a'; c.fillRect(cx - 240, 0, 480, 30); }
        if (day === 2) { c.fillStyle = '#5a4a2a'; c.fillRect(cx - 240, -2, 480, 40); for (let i = 0; i < 10; i++) { const x = cx - 180 + i * 40; c.fillStyle = '#2a6a2a'; c.beginPath(); c.arc(x, -14, 7, 0, TAU); c.fill(); c.fillStyle = '#5a3a1a'; c.fillRect(x - 1, -8, 2, 8); } }
        if (day === 3) { glow(c, cx - 70, -80, 26, '#ffd040', 0.9); c.fillStyle = '#ffe080'; c.beginPath(); c.arc(cx - 70, -80, 10, 0, TAU); c.fill(); c.fillStyle = '#e8eef6'; c.beginPath(); c.arc(cx + 70, -84, 7, 0, TAU); c.fill(); for (let i = 0; i < 24; i++) c.fillRect(cx - 200 + ((i * 97) % 400), -150 + ((i * 61) % 110), 1, 1); }
        if (day === 4) { for (let i = 0; i < 8; i++) { const x = cx - 160 + ((i * 47 + t * 1.5) % 320), y = -90 + (i % 3) * 12; c.strokeStyle = '#1a1a1a'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(x - 4, y - 2); c.lineTo(x, y); c.lineTo(x + 4, y - 2); c.stroke(); } for (let i = 0; i < 6; i++) { const x = cx - 150 + ((i * 61 - t) % 300 + 300) % 300; c.fillStyle = '#e8a040'; c.beginPath(); c.ellipse(x, 10 + (i % 2) * 6, 3, 1.4, 0, 0, TAU); c.fill(); } }
        if (day === 5) { c.fillStyle = '#5a8a3a'; c.fillRect(cx - 240, -2, 480, 40); for (let i = 0; i < 6; i++) { const x = cx - 150 + i * 60; c.fillStyle = '#6a4a2a'; c.fillRect(x - 5, -9, 10, 5); c.fillRect(x - 5, -4, 1.4, 4); c.fillRect(x + 3.6, -4, 1.4, 4); c.fillRect(x + 4, -12, 3, 4); } }
        if (day >= 0) glow(c, cx, -26, 40, '#fff6c0', 0.3);
      },
    }),
  };
  MI.basilio = {
    trait: ['healer', 'Médico de Cesarea', 'Healer of Caesarea', 'Si pasa 4 s sin recibir daño, se cura 1 % cada 2 s.', 'After 4 s without taking damage, he heals 1% every 2 s.'],
    n: ['Refugio', 'Refuge', 'Cristal giratorio que refleja proyectiles y golpea varias veces.', 'A spinning crystal that reflects projectiles and hits several times.'],
    s: ['Luz del Hexamerón', 'Light of the Hexaemeron', 'Mantén: la luz avanza (arriba/abajo la guía); al soltar estalla.', 'Hold: the light travels (up/down steers it); release to detonate.'],
    u: ['Alas de la oración', 'Wings of Prayer', 'Teletransporte hacia donde apuntes.', 'Teleports where you aim.'],
    d: ['La Basiliada', 'The Basiliad', 'Se cura. Pulsa B cuando el anillo se cierre: cura más y +20 % de fuerza un rato.', 'Heals. Press B as the ring closes: heals more and +20% power for a while.'],
  };

  // =====================================================================
  // SAN MATEO — el cobrador: guarda proyectiles y los devuelve, el libro de cuentas saca un número
  // del 1 al 9, la mesa de impuestos lo impulsa, y su bolsa absorbe proyectiles y junta monedas.
  // =====================================================================
  const JUDGE = {
    1: { d: 2, a: 60, bk: 20, kg: 20 },
    2: { d: 5, a: 45, bk: 30, kg: 50 },
    3: { d: 6, a: 45, bk: 32, kg: 54, poison: 160 },
    4: { d: 8, a: 50, bk: 36, kg: 60 },
    5: { d: 9, a: 361, bk: 40, kg: 64, fx: 'fire', burn: 60 },
    6: { d: 11, a: 45, bk: 44, kg: 70 },
    7: { d: 8, a: 50, bk: 40, kg: 62, fx: 'gold' },
    8: { d: 12, a: 80, bk: 30, kg: 40, stun: 70, fx: 'light' },
    9: { d: 30, a: 40, bk: 62, kg: 110, fx: 'big', lag: 1.6 },
  };
  const addCoins = (f, M, n) => {
    const tr = f.tr || (f.tr = {});
    const was = tr.coins || 0;
    tr.coins = Math.min(9, was + n);
    if (tr.coins > was && f.t % 2 === 0) sfx('coin');
    if (was < 9 && tr.coins >= 9) { M.fx.text(f.x, f.y - 24, H.L('¡Bolsa llena!', 'Bag full!'), '#ffe680', 4, 50); M.fx.ring(f.x, f.y - 7, '#ffd84a', 9); }
  };
  CH.mateo = {
    id: 'mateo',
    name: ['San Mateo Apóstol', 'Saint Matthew the Apostle'],
    short: ['Mateo', 'Matthew'],
    title: ['El cobrador de impuestos', 'The Tax Collector'],
    bio: ['Leví, el publicano: cobraba impuestos en Cafarnaúm cuando Cristo pasó y le dijo «Sígueme». Se levantó, lo dejó todo y lo siguió (Mt 9:9). Escribió el primer Evangelio y, según la tradición, predicó y murió mártir en Etiopía.', 'Levi the publican: he was collecting taxes in Capernaum when Christ passed and said, “Follow me.” He got up, left everything and followed him (Mt 9:9). He wrote the first Gospel and, tradition says, preached and was martyred in Ethiopia.'],
    app: { skin: '#d4a07a', hair: '#4a2e18', hairStyle: 'curly', beard: 'short', beardC: '#4a2e18', headband: '#d8a830', robe: '#6a2a7a', mantle: '#b8302a', trim: '#e0b84a', robeLen: 0.7, belt: '#5a3a1a', sleeve: '#6a2a7a', longSleeve: true, foot: '#5a3a1a', boots: '#5a3a1a', halo: true, wpn: 'scroll' },
    alts: [{ robe: '#2a6a5a', sleeve: '#2a6a5a', mantle: '#e8dcc0' }, { robe: '#e8e0cc', sleeve: '#e8e0cc', mantle: '#6a2a7a', headband: '#6a2a7a' }],
    stats: { weight: 96, run: 1.8, dashInit: 1.9, air: 1.02, jumpV: 2.7, djumpV: 2.5 },
    style: 'fist', speed: 0.98, power: 0.98,
    // Cobrador: cada golpe que da le deja una moneda (máx. 9); con la bolsa llena, su Abajo+B suelta el tesoro
    onDealt(att, vic, h, r, M, proj, real) { if (real && !(r && r.countered)) addCoins(att, M, 1); },
    drawTrait(g, f, M, tr) {
      const n = tr.coins || 0, y = f.y + 2.6;
      for (let i = 0; i < 9; i++) {
        const x = f.x - 5.6 + i * 1.4;
        g.fillStyle = i < n ? (n >= 9 && f.t % 10 < 5 ? '#fff6b0' : '#e0b030') : 'rgba(10,0,6,.55)';
        g.beginPath(); g.arc(x, y, 0.55, 0, TAU); g.fill();
      }
    },
    specials: {
      // Embargo: guarda un proyectil enemigo en el bolsillo; la siguiente vez lo devuelve más fuerte
      nspec: {
        anim: 'point', T: 30, S: 4, E: 16, iasa: 24, sfx: 'swing',
        ai: { kind: 'reflect' },
        frame(f, M, mf) {
          const tr = f.tr || (f.tr = {});
          if (mf === 4 && tr.pocket) {
            const s = tr.pocket; tr.pocket = null; f.mvar.fired = 1;
            const h = hand(f);
            shoot(f, M, { kind: s.kind, r: s.r, drawFn: s.drawFn, color: s.color, x: h[0] + f.F * 3, y: h[1], vx: f.F * Math.max(2.2, s.sp * 1.15), vy: 0, life: 90, solid: false,
              hit: Object.assign({}, s.hit, { d: Math.round(s.hit.d * 1.5), kg: Math.min(110, (s.hit.kg || 60) * 1.1) }) });
            M.fx.text(f.x, f.y - 20, H.L('¡Con intereses!', 'With interest!'), '#ffe680', 4, 40);
            sfx('coin');
            return;
          }
          if (f.mvar.fired || tr.pocket || mf < 4 || mf > 16) return;
          const px = f.x + f.F * 6, py = f.y - 7;
          for (const p of M.projs) {
            if (p.dead || !p.hit || p.owner === f || (p.owner && p.owner.team === f.team) || p.reflect === false) continue;
            if (Math.hypot(p.x - px, p.y - py) > 9 + p.r) continue;
            tr.pocket = { kind: p.kind, r: p.r, drawFn: p.drawFn, color: p.color, hit: Object.assign({}, p.hit), sp: Math.hypot(p.vx, p.vy) };
            p.kill(M, true);
            M.fx.text(f.x, f.y - 20, H.L('¡Embargado!', 'Seized!'), '#ffe680', 4, 40);
            M.fx.ring(px, py, '#ffd84a', 6); sfx('coin');
            break;
          }
        },
        drawFront(c, f) {
          if (f.mf < 4 || f.mf > 16 || f.mvar.fired) return;
          c.strokeStyle = 'rgba(255,216,74,.7)'; c.lineWidth = 0.5; c.beginPath(); c.arc(f.x + f.F * 6, f.y - 7, 6 + Math.sin(f.mf) * 0.6, 0, TAU); c.stroke();
        },
      },
      // Las Cuentas: golpe con el libro que saca un número del 1 al 9
      sspec: {
        anim: 'swingF', T: 40, S: 12, E: 15, sfx: 'swingH',
        ai: { kind: 'melee' },
        start(f) { f.mvar.n = H.irand(1, 9); },
        frame(f, M, mf) {
          if (mf !== 13) return;
          const n = f.mvar.n, h = JUDGE[n];
          const hit = strike(f, M, 7, -8, 6, h);
          const say = { 1: ['¡Uy, error de cuentas!', 'Oops, miscounted!'], 7: ['¡Pago en monedas!', 'Paid in coin!'], 9: ['¡IMPUESTO MÁXIMO!', 'MAXIMUM TAX!'] }[n];
          M.fx.text(f.x + f.F * 8, f.y - 24, String(n), n === 9 ? '#ff4a3a' : '#ffe680', n === 9 ? 8 : 6, 40);
          if (say) M.fx.text(f.x + f.F * 8, f.y - 32, H.L(say[0], say[1]), '#fff6c0', 3.5, 40);
          if (n === 1) { f.addDamage(2); f.flash = 4; }
          if (n === 7) addCoins(f, M, 3);
          if (n === 9) { M.shake(8); sfx('coin'); }
          if (!hit && n === 9) M.fx.burst(f.x + f.F * 8, f.y - 8, '#ffd84a', 0.8);
        },
        drawFront(c, f) {
          if (f.mf < 12 || f.mf > 30) return;
          // el número en la página del libro
          const h = hand(f);
          c.fillStyle = '#f4ead0'; c.fillRect(h[0] - 2.6, h[1] - 6.4, 5.2, 4.6); c.strokeStyle = '#5a3a1a'; c.lineWidth = 0.3; c.strokeRect(h[0] - 2.6, h[1] - 6.4, 5.2, 4.6);
          c.fillStyle = f.mvar.n === 9 ? '#c8202a' : '#2a1a10'; c.font = 'bold 4px serif'; c.textAlign = 'center'; c.fillText(String(f.mvar.n), h[0], h[1] - 2.6);
        },
      },
      // ¡Sígueme!: se levanta de la mesa de impuestos de un salto
      uspec: {
        anim: 'headUp', T: 50, S: 4, E: 12, ledge: 10, helpless: true, drift: 1.05, sfx: 'jump',
        pose: (f, mf) => P({ fa1: 170, fa2: 0, ba1: 160, ba2: 0, t: -4, h: -14, fl1: 30, fl2: -60, bl1: -10, bl2: -40 }),
        vel: [[4, 16, 0.4, -3.05]],
        hits: [hb(2, 6, 'fF', 0, 2, 5, 7, 85, 46, 60, { fx: 'gold' }), hb(7, 16, 'body', 0, -2, 3.6, 3, 80, 30, 30)],
        ai: { kind: 'recover', up: 74, side: 20 },
        start(f) { f.mvar.tx = f.x; f.mvar.ty = f.y; },
        frame(f, M, mf) { if (mf === 3) { sfx('coin'); M.fx.dust(f.mvar.tx, f.mvar.ty, 0, 1); } if (mf > 4 && mf < 14 && mf % 2 === 0) M.fx.add({ k: 'dot', x: f.mvar.tx + H.rand(-4, 4), y: f.mvar.ty - 4, vx: H.rand(-0.6, 0.6), vy: -1.2, g: 0.1, life: 24, max: 24, r: 0.7, c: '#ffd84a' }); },
        drawBack(c, f) {
          if (f.mf > 26) return;
          const a = f.mf > 18 ? 1 - (f.mf - 18) / 8 : 1, x = f.mvar.tx, y = f.mvar.ty;
          c.save(); c.globalAlpha = a;
          c.fillStyle = '#7a4a24'; c.fillRect(x - 6, y - 5, 12, 1.4); c.fillRect(x - 5.4, y - 4, 1.2, 4); c.fillRect(x + 4.2, y - 4, 1.2, 4);
          for (let i = 0; i < 3; i++) coin(c, x - 3 + i * 2.6, y - 5.8, 0.8, i);
          c.restore();
        },
      },
      // Bolsa del tributo: absorbe proyectiles (+3 monedas); con la bolsa llena, suelta el tesoro de golpe
      dspec: {
        anim: 'counter', T: 36, S: 4, E: 26, sfx: 'swing',
        ai: { kind: 'reflect' },
        start(f) { const tr = f.tr || (f.tr = {}); if ((tr.coins || 0) >= 9) f.startMove('tesoro'); },
        frame(f, M, mf) {
          if (mf < 4 || mf > 26) return;
          const bx = f.x + f.F * 4, by = f.y - 6;
          for (const p of M.projs) {
            if (p.dead || !p.hit || p.owner === f || (p.owner && p.owner.team === f.team)) continue;
            if (Math.hypot(p.x - bx, p.y - by) > 7 + p.r) continue;
            p.kill(M, true); addCoins(f, M, 3);
            M.fx.text(f.x, f.y - 20, '+3', '#ffe680', 4, 30); M.fx.ring(bx, by, '#ffd84a', 5);
          }
        },
        drawFront(c, f) {
          if (f.mf < 3 || f.mf > 28) return;
          const x = f.x + f.F * 4, y = f.y - 6, n = (f.tr && f.tr.coins) || 0;
          c.fillStyle = '#8a6a3a'; c.strokeStyle = '#3a2410'; c.lineWidth = 0.35;
          c.beginPath(); c.ellipse(x, y + 1, 3 + n * 0.12, 3.4 + n * 0.12, 0, 0, TAU); c.fill(); c.stroke();
          c.fillStyle = '#c8a040'; c.fillRect(x - 1.6, y - 2.8, 3.2, 1);
          glow(c, x, y - 3, 3, '#ffd84a', 0.4);
        },
      },
      tesoro: {
        anim: 'swingF', T: 46, S: 10, E: 16, sfx: 'swingH', wpn: null,
        frame(f, M, mf) {
          if (mf === 10) {
            const tr = f.tr || (f.tr = {}); tr.coins = 0;
            strike(f, M, 9, -6, 11, { d: 20, a: 40, bk: 58, kg: 96, fx: 'gold' });
            M.fx.text(f.x + f.F * 10, f.y - 24, H.L('¡Tesoro en el cielo!', 'Treasure in heaven!'), '#ffe680', 4, 50);
            M.shake(7); sfx('coin'); sfx('hit', 1.5);
            for (let i = 0; i < 26; i++) M.fx.add({ k: 'dot', x: f.x + f.F * 6, y: f.y - 8, vx: f.F * H.rand(0.6, 3.2), vy: H.rand(-2.6, 0.4), g: 0.12, life: 40, max: 40, r: 0.8, c: H.pick(['#ffd84a', '#e0b030', '#fff6b0']) });
          }
        },
      },
    },
    ultra: gatherUltra({
      name: ['¡Cobro de Impuestos!', 'Tax Collection!'],
      line: ['«Dad al César lo que es del César, y a Dios lo que es de Dios»', '“Render to Caesar the things that are Caesar’s, and to God the things that are God’s”'],
      hit: { d: 30, a: 45, bk: 80, kg: 90 },
      fx: 'gold', sfx: 'coin', vy: -30,
      pose: (t) => P({ fa1: 90 + Math.sin(t * 0.8) * 50, fa2: 0, ba1: 70 + Math.cos(t * 0.8) * 40, ba2: 20, t: 10, w: 90 }),
      update(U, f, M, t) {
        const d = U.data;
        // los sacude cabeza abajo y salen las monedas
        if (t > 60 && t < 146) {
          for (const q of d.vs) { q.v.y += Math.sin(t * 1.1) * 2.2; q.v.F = t % 8 < 4 ? 1 : -1; }
          if (t % 3 === 0) for (const q of d.vs) M.fx.add({ k: 'dot', x: q.v.x + H.rand(-3, 3), y: q.v.y - 2, vx: H.rand(-1.4, 1.4), vy: H.rand(-0.4, 1), g: 0.14, life: 40, max: 40, r: 0.9, c: H.pick(['#ffd84a', '#e0b030', '#fff6b0']) });
          if (t % 12 === 0) { M.fx.text(d.cx + H.rand(-14, 14), -46 + H.rand(-6, 6), '−' + H.irand(10, 99) + ' den.', '#ffe680', 3.5, 26); sfx('coin'); }
        }
        if (t === 146) { M.fx.text(d.cx, -64, H.L('…y a Dios lo que es de Dios', '…and to God what is God’s'), '#fff6c0', 4, 40); M.fx.burst(d.cx, -40, '#fff6c0', 1.4); }
      },
      draw(c, d, t) {
        const cx = d.cx, k = clamp((t - 10) / 30, 0, 1);
        c.save(); c.globalAlpha = 0.55 * k; c.fillStyle = '#2a1a06'; c.fillRect(cx - 240, -200, 480, 260); c.restore();
        // montones de monedas que crecen
        for (let i = 0; i < 7; i++) { const x = cx - 60 + i * 20, hgt = Math.min(12, Math.max(0, (t - 60 - i * 6) * 0.15)); for (let j = 0; j < hgt; j++) coin(c, x, -1 - j * 1.1, 2.2, 0); }
        // el libro de cuentas gigante; al final se rompe y entra la luz
        if (t > 30) {
          const y = -96, rip = t > 140 ? Math.min(30, (t - 140) * 2) : 0;
          for (const s of [-1, 1]) {
            c.save(); c.translate(cx + s * (11 + rip), y); c.rotate(s * rip * 0.01);
            c.fillStyle = '#f4ead0'; c.strokeStyle = '#5a3a1a'; c.lineWidth = 0.6; c.fillRect(s < 0 ? -22 : 0, -14, 22, 28); c.strokeRect(s < 0 ? -22 : 0, -14, 22, 28);
            c.fillStyle = '#8a6a4a'; for (let r = 0; r < 6; r++) c.fillRect((s < 0 ? -19 : 3), -10 + r * 4, 16, 0.6);
            c.restore();
          }
          if (rip) glow(c, cx, y, 40, '#fff6c0', Math.min(0.8, rip / 30));
        }
      },
    }),
  };
  MI.mateo = {
    trait: ['tax', 'Cobrador', 'Tax Collector', 'Cada golpe que da le deja una moneda (máx. 9). Con la bolsa llena, Abajo+B suelta el tesoro.', 'Every hit he lands earns a coin (max 9). With a full bag, Down+B unleashes the treasure.'],
    n: ['Embargo', 'Seize', 'Guarda un proyectil enemigo; vuelve a pulsar para devolverlo más fuerte.', 'Pockets an enemy projectile; press again to send it back stronger.'],
    s: ['Las Cuentas', 'The Ledger', 'Golpe con el libro: sale un número del 1 al 9. ¡El 9 es devastador!', 'A ledger strike that rolls a number from 1 to 9. A 9 is devastating!'],
    u: ['¡Sígueme!', 'Follow Me!', 'Se levanta de la mesa de impuestos de un salto.', 'Springs up from the tax booth.'],
    d: ['Bolsa del tributo', 'Tribute Bag', 'Absorbe proyectiles (+3 monedas). Con 9 monedas, suelta el tesoro.', 'Absorbs projectiles (+3 coins). With 9 coins, unleashes the treasure.'],
  };

  // =====================================================================
  // SANTIAGO APÓSTOL — pequeño, ligero y eléctrico: chispa que corre por el suelo, cabezazo cargado,
  // zigzag relámpago para volver y rayo del cielo.
  // =====================================================================
  const ZAP = { fx: 'light', lag: 1.55 };
  const zapSpark = (M, x, y) => { for (let i = 0; i < 3; i++) M.fx.add({ k: 'line', x, y, vx: H.rand(-1.6, 1.6), vy: H.rand(-1.6, 1.6), life: 8, max: 8, c: '#fff36a' }); };
  CH.santiago = {
    id: 'santiago',
    name: ['Santiago Apóstol', 'Saint James the Apostle'],
    short: ['Santiago', 'James'],
    title: ['El Hijo del Trueno', 'The Son of Thunder'],
    bio: ['Hijo de Zebedeo y hermano de Juan. Cristo les puso por nombre «Boanerges, que quiere decir Hijos del Trueno» (Mc 3:17). Estuvo en la Transfiguración y en Getsemaní, y fue el primero de los Doce en morir mártir: Herodes lo mandó matar a espada (Hch 12:2).', 'Son of Zebedee and brother of John. Christ named them “Boanerges, which means Sons of Thunder” (Mk 3:17). He was at the Transfiguration and in Gethsemane, and was the first of the Twelve to be martyred: Herod had him killed by the sword (Acts 12:2).'],
    app: { skin: '#dcae88', hair: '#3a2414', hairStyle: 'curly', beard: 'short', beardC: '#3a2414', robe: '#2a6a8a', mantle: '#e0a020', robeLen: 0.5, belt: '#7a4a24', sleeve: '#2a6a8a', longSleeve: false, leg: '#dcae88', boots: '#6a4022', foot: '#6a4022', bracer: '#6a4022', halo: true, scale: 0.92 },
    alts: [{ robe: '#8a2a22', sleeve: '#8a2a22', mantle: '#2a6a8a' }, { robe: '#e8e0cc', sleeve: '#e8e0cc', mantle: '#e0a020' }],
    stats: { weight: 78, run: 2.3, dashInit: 2.35, air: 1.15, airAccel: 0.085, jumpV: 2.9, shortV: 1.85, djumpV: 2.65, grav: 0.12, fall: 2.2, ff: 3.3 },
    style: 'fist', speed: 0.86, power: 0.9,
    tick(f, M, tr) { if ((f.state === 'run' || f.state === 'dash') && f.t % 6 === 0) zapSpark(M, f.x - f.F * 2, f.y - H.rand(2, 10)); },
    specials: {
      // Chispa: bola eléctrica que, al tocar el suelo, corre por él (máx. 2)
      nspec: {
        anim: 'cast', T: 32, S: 10, E: 12, iasa: 26, sfx: 'buzz',
        ai: { kind: 'proj', range: [14, 100], dy: [-10, 6] },
        frame(f, M, mf) {
          if (mf !== 10 || countProj(M, f, 'chispa') >= 2) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'chispa', x: h[0], y: h[1], vx: f.F * 1.7, vy: f.ground ? -0.6 : 0.8, grav: 0.1, r: 2.1, life: 100, softHit: true,
            hit: Object.assign({ d: 6, a: 45, bk: 30, kg: 52 }, ZAP),
            onGround(p, Pl) { p.y = Pl.y - p.r; p.vy = 0; p.grav = 0; p.pl = Pl; p.vx = Math.sign(p.vx) * 1.9; },
            update(p) { if (p.pl && (p.x < p.pl.x1 || p.x > p.pl.x2)) { p.pl = null; p.grav = 0.1; } },
            drawFn(c, p) {
              glow(c, p.x, p.y, 4.5, '#fff36a', 0.55);
              c.fillStyle = '#fff36a'; c.beginPath(); c.arc(p.x, p.y, 1.5, 0, TAU); c.fill();
              for (let i = 0; i < 3; i++) { const a = Math.random() * TAU; bolt(c, p.x, p.y, p.x + Math.cos(a) * 3.4, p.y + Math.sin(a) * 3.4, '#ffffff', 0.3); }
            },
          });
        },
      },
      // Cabezazo del Trueno: mantén para cargar y sale disparado de cabeza (una vez por salto)
      sspec: {
        T: 48, S: 9, E: 26, once: true, sfx: 'wind',
        pose: (f, mf) => (mf < 9 ? P({ t: 30, h: 20, fa1: -40, fa2: 60, ba1: -50, ba2: 60, fl1: 40, fl2: -80, bl1: -20, bl2: -60, y: 2 }) : mf <= 26 ? P({ r: 80, t: 10, h: 10, fa1: -150, fa2: 0, ba1: -160, ba2: 0, fl1: 0, fl2: 0, bl1: -10, bl2: 0 }) : P({ t: 10, fa1: 40, ba1: 20 })),
        hits: [hb(9, 26, 'body', 2.5, 0, 4, 9, 40, 44, 70, ZAP)],
        ai: { kind: 'dash', range: [10, 70], charge: 18 },
        frame(f, M, mf) {
          if (holdCharge(f, mf, 7, 60)) { if (f.mvar.ch % 4 === 0) zapSpark(M, f.x, f.y - 7); return; }
          const ch = f.mvar.ch || 0;
          if (mf === 9) { f.charge = ch; f.vy = f.ground ? -0.5 : -0.3; sfx('buzz'); }
          if (mf >= 9 && mf <= 24) { f.vx = f.F * (2.5 + ch * 0.045) * (mf > 20 ? 0.6 : 1); if (!f.ground) f.vy = Math.min(f.vy, 0.25); if (mf % 2 === 0) zapSpark(M, f.x - f.F * 3, f.y - 7); }
          if (mf > 24) f.vx *= 0.7;
        },
        drawBack(c, f) { if (f.mf >= 9 && f.mf <= 24) { glow(c, f.x, f.y - 6, 8, '#fff36a', 0.35); for (let i = 0; i < 2; i++) bolt(c, f.x - f.F * 2, f.y - 6, f.x - f.F * 14, f.y - 4 - i * 4, 'rgba(255,243,106,.8)', 0.4); } },
      },
      // Relámpago: dos tramos veloces en las direcciones que marques
      uspec: {
        T: 44, S: 4, E: 22, ledge: 6, helpless: true, drift: 0.9, sfx: 'buzz', grav: 0,
        pose: () => P({ r: 0, t: 20, h: 10, fa1: -120, fa2: 0, ba1: -130, ba2: 0, fl1: -30, fl2: 0, bl1: -40, bl2: 0 }),
        hits: [hb(4, 11, 'body', 0, 0, 3.6, 3, 70, 30, 40, ZAP), hb(14, 20, 'body', 0, 0, 3.6, 4, 70, 40, 60, ZAP)],
        ai: { kind: 'recover', up: 78, side: 50 },
        start(f) { f.vx = 0; f.vy = 0; },
        frame(f, M, mf) {
          const dirNow = () => {
            let dx = f.ix, dy = f.iy; const m = Math.hypot(dx, dy);
            const main = M.stage.plats.filter((q) => !q.soft).sort((a2, b2) => (b2.x2 - b2.x1) - (a2.x2 - a2.x1))[0];
            if (f.cpu && main && (f.x < main.x1 || f.x > main.x2 || f.y > main.y + 1)) { const tx = clamp(f.x, main.x1 + 6, main.x2 - 6), ty = main.y - 6, l = Math.hypot(tx - f.x, ty - f.y) || 1; return [(tx - f.x) / l, (ty - f.y) / l]; }
            return m < 0.3 ? null : [dx / m, dy / m];
          };
          if (mf === 3) { f.mvar.d1 = dirNow() || [0, -1]; zapSpark(M, f.x, f.y - 7); }
          if (mf === 12) { const d2 = dirNow(); if (d2) { f.mvar.d2 = d2; sfx('buzz'); } }
          const seg = mf >= 4 && mf <= 11 ? f.mvar.d1 : mf >= 14 && mf <= 19 ? f.mvar.d2 : null;
          if (seg && !f.mvar.stop) {
            const oy = f.y;
            f.x += seg[0] * 4.6; f.y += seg[1] * 4.6;
            for (const q of M.stage.plats) {
              if (f.x < q.x1 || f.x > q.x2) continue;
              if (seg[1] > 0 && oy <= q.y + 0.5 && f.y >= q.y && !(q.soft && f.iy > 0.5)) { f.y = q.y; f.mvar.stop = 1; break; }
              if (!q.soft && f.y > q.y && f.y < q.y + (q.depth || 2) + 6) { f.y = q.y; f.mvar.stop = 1; break; }
            }
            f.vx = 0; f.vy = 0; if (seg[1] < 0) f.ground = null;
            if (seg[0]) f.F = Math.sign(seg[0]);
            M.fx.add({ k: 'dot', x: f.x, y: f.y - 6, vx: 0, vy: 0, life: 12, max: 12, r: 1.3, c: '#fff36a' });
          }
          if (mf === 12 && f.mvar.stop) f.mvar.stop = 0;
          if (mf > 20) { f.vy = Math.min(f.vy, 0.6); }
        },
      },
      // Rayo del cielo: un rayo baja sobre él; si lo alcanza, estalla a su alrededor
      dspec: {
        anim: 'raise', T: 56, S: 8, E: 40, sfx: 'buzz',
        ai: { kind: 'melee' },
        frame(f, M, mf) {
          if (!f.ground) f.vy = Math.min(f.vy, 0.4);
          if (mf !== 8) return;
          shoot(f, M, {
            kind: 'rayo', x: f.x, y: f.y - 120, vx: 0, vy: 7, r: 2.6, life: 40, solid: false, reflect: false, pierce: 3,
            hit: Object.assign({ d: 8, a: 80, bk: 38, kg: 64 }, ZAP),
            update(p, M) {
              p.x = f.x;
              if (p.y >= f.y - 16) {
                if (f.state === 'attack' && f.mname === 'dspec' && !f.mvar.burst) {
                  f.mvar.burst = 1;
                  strike(f, M, 0, -7, 12, Object.assign({ d: 14, a: 80, bk: 52, kg: 92 }, ZAP));
                  M.fx.burst(f.x, f.y - 7, '#fff36a', 1.4); M.fx.ring(f.x, f.y - 7, '#ffffff', 13); M.shake(7); sfx('light');
                  M.fx.text(f.x, f.y - 26, H.L('¡Fuego del cielo!', 'Fire from heaven!'), '#fff36a', 4, 40);
                }
                p.kill(M, true);
              }
            },
            drawFn(c, p) { glow(c, p.x, p.y, 6, '#fff36a', 0.5); bolt(c, p.x, Math.max(p.y - 90, p.y - p.t * 7), p.x, p.y, '#fff8c0', 1.1); bolt(c, p.x, Math.max(p.y - 90, p.y - p.t * 7), p.x, p.y, '#ffe040', 0.5); },
          });
        },
        drawFront(c, f) { if (f.mvar.burst && f.mf < 30) { for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6 + f.mf * 0.3; bolt(c, f.x, f.y - 7, f.x + Math.cos(a) * 12, f.y - 7 + Math.sin(a) * 12, '#fff36a', 0.5); } } },
      },
    },
    ultra: gatherUltra({
      name: ['¡Hijos del Trueno!', 'Sons of Thunder!'],
      line: ['«Boanerges, que quiere decir Hijos del Trueno»', '“Boanerges, which means Sons of Thunder”'],
      hit: { d: 30, a: 60, bk: 82, kg: 92 },
      fx: 'light',
      pose: (t) => P({ fa1: 170, fa2: 0, ba1: 40, ba2: 30, t: -6, h: -14 }),
      start(U, f) { const J = CH.teologo; U.data.john = J ? J.app : null; },
      update(U, f, M, t) {
        if (t > 60 && t < 150 && t % 14 === 0) { M.shake(5); sfx('light'); }
      },
      draw(c, d, t, f) {
        const cx = d.cx, k = clamp((t - 10) / 30, 0, 1);
        c.save(); c.globalAlpha = 0.7 * k; c.fillStyle = '#0a0a1e'; c.fillRect(cx - 240, -200, 480, 260); c.restore();
        // nubes de tormenta
        c.fillStyle = H.rgba('#2a2a40', k); for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(cx - 120 + i * 30, -110 + (i % 2) * 6, 22, 10, 0, 0, TAU); c.fill(); }
        // Juan llega al lado de su hermano
        if (d.john && t > 20) {
          const a = clamp((t - 20) / 16, 0, 1);
          c.save(); c.globalAlpha = a;
          H.drawFighter(c, { app: d.john, x: f.x - d.F * 10, y: f.y, F: d.F, pose: P({ fa1: 170, fa2: 0, ba1: 40, ba2: 30, t: -6, h: -14 }), grounded: true, t, wpn: null });
          c.restore();
          if (t > 40 && t % 10 < 5) { bolt(c, f.x - d.F * 10 + d.F * 2, f.y - 18, cx, -26, '#fff36a', 0.6); bolt(c, f.x + d.F * 2, f.y - 18, cx, -26, '#fff36a', 0.6); }
        }
        // rayos que caen sobre los rivales
        if (t > 60 && t < 152 && t % 14 < 6) { bolt(c, cx + H.rand(-8, 8), -120, cx, -26, '#fffbe0', 1.4); bolt(c, cx + H.rand(-8, 8), -120, cx, -26, '#ffe040', 0.6); glow(c, cx, -26, 30, '#fff36a', 0.6); }
      },
    }),
  };
  MI.santiago = {
    trait: ['thunder', 'Hijo del Trueno', 'Son of Thunder', 'Ligero y veloz. Sus ataques eléctricos paralizan un instante más al rival.', 'Light and fast. His electric attacks paralyze the foe a moment longer.'],
    n: ['Chispa', 'Spark', 'Bola eléctrica que corre por el suelo (máx. 2).', 'An electric ball that runs along the ground (max 2).'],
    s: ['Cabezazo del Trueno', 'Thunder Headbutt', 'Mantén para cargar y sale disparado de cabeza.', 'Hold to charge, then launch headfirst.'],
    u: ['Relámpago', 'Lightning Zigzag', 'Dos tramos veloces: cambia de dirección a mitad.', 'Two quick dashes: change direction midway.'],
    d: ['Rayo del cielo', 'Fire from Heaven', 'Cae un rayo; si te alcanza, estalla a tu alrededor.', 'A bolt strikes; if it reaches you, it bursts around you.'],
  };

  for (const id of ['salomon', 'basilio', 'mateo', 'santiago']) CH[id].trait = MI[id].trait[0];
})();
