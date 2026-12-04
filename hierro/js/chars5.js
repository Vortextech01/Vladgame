// Super Bible Bros — personajes V (santos del Nuevo Testamento y de la Iglesia), cada uno con un estilo de juego propio:
// San Ilyá de Múrom (luchador de agarres), San Sergio de Rádonezh y su oso (invocador), San Espiridón (cambia de elemento),
// San Juan Crisóstomo (medidor de elocuencia), San Simón el Zelote (ofensiva rápida), San Juan el Teólogo (trampas y teletransporte)
// y Santo Tomás Apóstol (constructor).
(function () {
  'use strict';
  const hb = H.hb, P = H.pose, TAU = Math.PI * 2, clamp = H.clamp, lerp = H.lerp;
  const CH = H.CHARS;
  const shoot = H.shoot, countProj = H.countProj, hand = H.handPos, holdCharge = H.holdCharge, ground = H.groundBelow;
  const tip = (f) => [f.x + f.pts.wT[0], f.y + f.pts.wT[1]];
  const groundY = (M, x, y) => { const Pl = ground(M, x, y - 2); return Pl ? Pl.y : null; };
  const foes = (M, f) => M.fighters.filter((o) => o !== f && o.isAlive() && o.team !== f.team && o.state !== 'ko' && o.state !== 'respawn');
  const nearest = (M, f, x, y) => { let b = null, bd = 1e9; for (const o of foes(M, f)) { const d = Math.hypot(o.x - x, o.y - y); if (d < bd) { bd = d; b = o; } } return b; };
  function glow(c, x, y, r, col, a) {
    if (r <= 0) return;
    const g = c.createRadialGradient(x, y, 0.5, x, y, r);
    g.addColorStop(0, H.rgba(col, a)); g.addColorStop(1, H.rgba(col, 0));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  const sfx = (n, v) => H.Audio.sfx(n, v);
  // Ultra genérica: reúne a las víctimas delante y las castiga; cada personaje pone su escena
  function gatherUltra(o) {
    return {
      name: o.name, line: o.line, T: o.T || 176, lineT: 90, hit: o.hit, fx: o.fx || 'big',
      cam(U) { return { x: U.f.x * 0.55, y: -48, z: 3.5 }; },
      start(U, f) { U.data.vs = U.victims.map((v, i) => ({ v, x: v.x, y: v.y, i })); U.data.cx = f.x + f.F * 26; U.data.F = f.F; if (o.start) o.start(U, f); },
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
  // información para la lista de movimientos
  const INFO = (o) => o;
  const MI = H.MOVEINFO = H.MOVEINFO || {};

  // ======================= SAN ILYÁ DE MÚROM =======================
  const BURY = hb(0, 0, 'body', 0, 0, 1, 9, 90, 0, 0, { stun: 58, fx: 'big' });
  const SLAM = hb(0, 0, 'body', 0, 0, 1, 10, 80, 48, 78, { fx: 'big' });
  function quake(f, M) {
    M.shake(8); sfx('rock'); M.fx.dust(f.x, f.y, 0, 3); M.fx.ring(f.x, f.y - 1, '#e8d0a0', 14);
    for (const v of foes(M, f)) {
      if (Math.abs(v.x - f.x) > 17 || Math.abs(v.y - f.y) > 12 || !v.canBeHit()) continue;
      const r = M.applyHit(f, v, v.ground ? BURY : SLAM, v.x, v.y - 3);
      if (v.ground && r && r.kb !== undefined && !r.armored) M.fx.text(v.x, v.y - 18, H.L('¡Enterrado!', 'Buried!'), '#e8d0a0', 4, 40);
    }
  }
  CH.ilya = {
    id: 'ilya',
    name: ['San Ilyá de Múrom', 'Saint Ilya of Murom'],
    title: ['El bogatyr de la Rus', 'The Bogatyr of Rus'],
    bio: ['No pudo caminar hasta los 33 años; sanado por unos peregrinos, defendió la Rus con fuerza legendaria y terminó sus días como monje en las Cuevas de Kiev, donde reposan sus reliquias.', 'Unable to walk until 33, he was healed by pilgrims, defended Rus with legendary strength and ended his days as a monk of the Kiev Caves, where his relics rest.'],
    app: { skin: '#e0b08c', hair: '#7a5a32', hairStyle: 'short', beard: 'long', beardC: '#8a6a3a', shishak: '#b8c0ca', aventail: '#7a828e', robe: '#7a1e22', armor: '#9aa4b0', mail: true, robeLen: 0.6, belt: '#c8a040', sleeve: '#9aa4b0', longSleeve: true, leg: '#3a4a2a', boots: '#5a3a1a', foot: '#5a3a1a', cape: '#3a2a5a', bulk: 1.3, scale: 1.14, limbK: 1.2, halo: true, wpn: 'bigMace', shield: { kind: 'round', c: '#7a1e22', rim: '#c9a13c', cross: '#e0c060' } },
    alts: [{ robe: '#2a4a2a', cape: '#7a1e22' }, { robe: '#2a2a3a', shishak: '#d8b048', cape: '#c8a040' }],
    stats: { weight: 134, run: 1.62, dashInit: 1.8, air: 0.9, jumpV: 2.5, djumpV: 2.3, grav: 0.115, fall: 2.05, ff: 3.1, grabDist: 7 },
    style: 'sword', speed: 1.15, power: 1.26,
    grabHold: 1.5, throwMul: 1.3,
    normals: {
      fsmash: { anim: 'swingOver', T: 58, charge: 12, armor: [1, 20], armorK: 60, hits: [hb(20, 23, 'wT', 0, 0, 5, 20, 361, 36, 100, { fx: 'big' }), hb(20, 23, 'wM', 0, 0, 3.6, 16, 361, 34, 96)], sfx: 'swingH' },
    },
    specials: {
      // Abrazo del oso: agarre especial que no se puede escudar y termina en un azote al suelo
      nspec: {
        anim: 'grab', T: 44, S: 7, E: 13, sfx: 'swingH',
        hits: [hb(7, 13, 'body', 2.5, 0, 5, 0, 0, 0, 0, { grab: true, auto: 'osoSlam' })],
        ai: { kind: 'cmdgrab', range: [4, 14] },
        hit() {},
      },
      osoSlam: H.mv(H.mkThrow('throwD', 17, 75, 62, 92, false, { rel: 18, T: 48, fxType: 'big', after: (f, v, M) => { M.shake(8); M.fx.dust(v.x, v.y, 0, 2); sfx('rock'); } })),
      // Carga de Múrom: embestida de hombro con superarmadura
      sspec: {
        anim: 'shove', T: 46, S: 5, E: 22, once: true, armor: [3, 22], armorK: 75, sfx: 'swingH',
        vel: [[4, 22, 2.4, null]],
        hits: [hb(5, 22, 'body', 2, 0, 4.4, 13, 38, 58, 88, { fx: 'big' })],
        ai: { kind: 'melee' },
        frame(f, M, mf) { if (!f.ground && mf <= 22) f.vy = Math.min(f.vy, 0.4); if (f.ground && mf % 4 === 0) M.fx.dust(f.x, f.y, 0, 1); },
      },
      // Torbellino de maza
      uspec: {
        T: 52, S: 3, E: 24, ledge: 8, helpless: true, drift: 0.7, sfx: 'swingH',
        pose: (f, mf) => P({ r: mf < 24 ? mf * 30 : 0, fa1: 90, fa2: 0, w: 0, ba1: -90, ba2: 0, t: 0, fl1: 30, fl2: -50, bl1: -20, bl2: -40 }),
        vel: [[3, 22, 0.5, -2.65]],
        hits: [hb(3, 20, 'wT', 0, 0, 3.8, 2, 70, 24, 14, { rehit: 5 }), hb(21, 24, 'wT', 0, 0, 4.6, 8, 70, 56, 96, { fx: 'big' })],
        ai: { kind: 'recover', up: 52, side: 14 },
      },
      // Golpe a la tierra: entierra a los que están en el suelo; en el aire cae en picada
      dspec: {
        anim: 'stomp', T: 52, S: 16, E: 18, sfx: 'swingH', armor: [4, 16], armorK: 999,
        ai: { kind: 'melee' },
        hits: [hb(16, 17, 'fF', 3, 0, 3, 1, 90, 10, 10)],
        start(f) { if (!f.ground) { f.mvar.air = 1; f.vy = -1.4; } },
        frame(f, M, mf) { if (f.mvar.air && mf > 6) f.vy = Math.max(f.vy, 4.0); if (!f.mvar.air && mf === 16) quake(f, M); },
        land(f, M) { if (!f.mvar.air || f.mf < 6) return; quake(f, M); f.setState('land'); f.lag = 18; return true; },
      },
    },
    ultra: gatherUltra({
      name: ['La Fuerza de Múrom', 'The Might of Murom'],
      line: ['«¡Por la tierra de la Rus!»', '“For the land of Rus!”'],
      hit: { d: 34, a: 45, bk: 84, kg: 92 },
      pose: (t) => P({ fa1: t > 70 ? 60 + Math.sin(t * 0.3) * 70 : 170, fa2: 0, ba1: t > 70 ? 60 + Math.sin(t * 0.3) * 70 : 170, ba2: 0, t: 8, h: -10 }),
      draw(c, d, t, f) {
        // arranca un roble y lo blande
        const a = t < 70 ? -1.4 : -1.4 + Math.sin((t - 70) * 0.3) * 1.6;
        c.save(); c.translate(f.x + d.F * 2, f.y - 14); c.rotate(a * d.F);
        c.fillStyle = '#5a3a22'; c.fillRect(-1.6, -40, 3.2, 40);
        c.fillStyle = '#2c5230'; for (const [x, y, r] of [[0, -44, 9], [-6, -38, 7], [6, -38, 7], [0, -34, 6]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
        c.fillStyle = '#4a7e3e'; c.beginPath(); c.arc(-2, -46, 5, 0, TAU); c.fill();
        c.restore();
      },
    }),
  };
  MI.ilya = {
    trait: ['grappler', 'Bogatyr', 'Bogatyr', 'Agarres que duran 50% más, lanzamientos +30% y smash adelante con superarmadura.', 'Grabs last 50% longer, throws +30%, armored forward smash.'],
    n: ['Abrazo del oso', 'Bear Hug', 'Agarre especial: azota al rival contra el suelo.', 'Command grab that slams the foe.'],
    s: ['Carga de Múrom', 'Murom Charge', 'Embestida de hombro con superarmadura.', 'Armored shoulder charge.'],
    u: ['Torbellino de maza', 'Mace Whirl', 'Sube girando la maza.', 'Rises spinning his mace.'],
    d: ['Golpe a la tierra', 'Earth Stomp', 'Entierra a los rivales cercanos; en el aire, picada.', 'Buries nearby foes; dives in the air.'],
  };

  // ======================= SAN SERGIO DE RÁDONEZH (y el oso) =======================
  function bearDraw(c, p) {
    const x = p.x, y = p.gy !== undefined ? p.gy : p.y + 5, F = p.F, w = p.walkT || 0, sw = p.sw > 0, fed = p.fed > 0;
    c.save(); c.translate(x, y); c.scale(F, 1);
    if (p.charge > 0 || fed) glow(c, 0, -5, 10, fed ? '#ffe08a' : '#ff8a5a', 0.3);
    const leg = (dx, ph) => { const k = Math.sin(w * 0.25 + ph) * 1.2; c.fillStyle = '#4a2c18'; c.fillRect(dx - 1 + k * 0.3, -3, 2.2, 3); };
    leg(-4, 0); leg(3, Math.PI);
    c.fillStyle = '#6a4024'; c.strokeStyle = '#1e120a'; c.lineWidth = 0.35;
    c.beginPath(); c.ellipse(-0.5, -5.5, 6.2, 3.8, 0, 0, TAU); c.fill(); c.stroke();
    leg(-2, 1.5); leg(4.5, 4);
    c.fillStyle = '#7a4c2a'; c.beginPath(); c.arc(5.2, -7.4, 2.8, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.arc(3.8, -9.8, 0.9, 0, TAU); c.arc(6.2, -9.9, 0.9, 0, TAU); c.fill();
    c.fillStyle = '#c8a070'; c.beginPath(); c.ellipse(7.4, -6.8, 1.4, 1, 0, 0, TAU); c.fill();
    c.fillStyle = '#140a06'; c.fillRect(8.3, -7.2, 0.8, 0.8); c.fillRect(5.6, -8.4, 0.7, 0.7);
    if (sw) { c.strokeStyle = 'rgba(255,240,220,.85)'; c.lineWidth = 0.6; c.beginPath(); c.arc(6, -6, 6, -1.2, 0.8); c.stroke(); c.fillStyle = '#5a3420'; c.fillRect(7.5, -8, 2, 4); }
    c.restore();
  }
  function bearOf(M, f) { return M.projs.find((p) => p.kind === 'oso' && p.owner === f && !p.dead); }
  const BEAR_SWIPE = { d: 7, a: 50, bk: 45, kg: 70, fx: 'hit' }, BEAR_CHARGE = { d: 9, a: 40, bk: 55, kg: 80, fx: 'big' };
  function summonBear(f, M) {
    const gy = groundY(M, f.x + f.F * 8, f.y) ?? f.y;
    shoot(f, M, {
      kind: 'oso', x: f.x + f.F * 8, y: gy - 5, gy, vx: 0, vy: 0, r: 5.5, life: 720, solid: false, reflect: false, pierce: 9999, rehit: 30, hit: null, back: false,
      sw: 0, cd: 30, charge: 0, fed: 0, walkT: 0,
      update(p, M) {
        p.vy = 0; p.walkT++;
        if (p.fed > 0) p.fed--;
        const Pl = ground(M, p.x, p.gy - 3);
        if (!Pl || Pl.y > p.gy + 2) { p.gy += 2.4; if (p.gy > M.stage.blast.b) p.kill(M, true); }
        else p.gy = Pl.y;
        const tg = nearest(M, f, p.x, p.gy);
        let vx = 0;
        if (tg) {
          const dx = tg.x - p.x, dy = tg.y - p.gy, dir = Math.sign(dx) || p.F;
          p.F = dir;
          if (p.charge > 0) { p.charge--; vx = dir * 1.5; }
          else if (Math.abs(dx) > 8) vx = dir * (p.fed > 0 ? 0.75 : 0.5);
          if (--p.cd <= 0 && Math.abs(dx) < 11 && Math.abs(dy) < 12 && p.charge <= 0) { p.sw = 10; p.cd = p.fed > 0 ? 40 : 62; p.hitLog = new Map(); sfx('swing'); }
        }
        if (Pl && (p.x + vx < Pl.x1 + 2 || p.x + vx > Pl.x2 - 2)) vx = 0;
        p.x += vx; p.walkT += Math.abs(vx) * 2;
        if (p.sw > 0) p.sw--;
        const mul = p.fed > 0 ? 1.5 : 1;
        p.hit = p.charge > 0 ? Object.assign({}, BEAR_CHARGE, { d: BEAR_CHARGE.d * mul }) : p.sw > 0 && p.sw < 7 ? Object.assign({}, BEAR_SWIPE, { d: BEAR_SWIPE.d * mul }) : null;
        p.y = p.gy - 5;
        // come pan
        for (const q of M.projs) if (q.kind === 'pan' && q.owner === f && q.loaf && !q.dead && Math.abs(q.x - p.x) < 7 && Math.abs(q.y - p.gy) < 6) { q.kill(M, true); p.fed = 360; p.life += 300; M.fx.text(p.x, p.gy - 14, H.L('¡Ñam!', 'Munch!'), '#ffe08a', 3.5, 30); sfx('chargeFull'); }
      },
      onDie(p, M) { M.fx.smoke(p.x, p.gy - 4); },
      drawFn: bearDraw,
    });
    M.fx.dust(f.x + f.F * 8, gy, 0, 2);
    M.fx.text(f.x + f.F * 8, gy - 16, H.L('¡Grrr!', 'Grrr!'), '#e8c8a0', 3.5, 30);
  }
  CH.sergio = {
    id: 'sergio',
    name: ['San Sergio de Rádonezh', 'Saint Sergius of Radonezh'],
    title: ['Higúmeno de toda la Rus', 'Hegumen of All Rus'],
    bio: ['Ermitaño en el bosque que compartía su pan con un oso. Fundó la Lavra de la Trinidad y bendijo a Dimitri Donskói antes de Kulikovo, enviándole a los monjes Peresvet y Osliabia.', 'A forest hermit who shared his bread with a bear. He founded the Trinity Lavra and blessed Dmitry Donskoy before Kulikovo, sending him the monks Peresvet and Oslyabya.'],
    app: { skin: '#dcb492', hair: '#b8b0a0', hairStyle: 'long', beard: 'long', beardC: '#c0b8a8', hood: '#2a2420', hoodX: '#e8e2d2', robe: '#2e2822', schema: '#e8e2d2', robeLen: 0.95, belt: '#3a2a1a', sleeve: '#2e2822', longSleeve: true, foot: '#3a2a1a', boots: '#3a2a1a', halo: true, wpn: 'staff' },
    alts: [{ robe: '#4a3422', sleeve: '#4a3422', hood: '#4a3422' }, { robe: '#3a3e44', sleeve: '#3a3e44', hood: '#22262c' }],
    stats: { weight: 96, run: 1.75, dashInit: 1.85, air: 1.0, jumpV: 2.7, djumpV: 2.5 },
    style: 'staff', speed: 1.0, power: 0.95,
    onTaken(me, att, h, r, M, proj, real) { if (!real || !att) return; const b = bearOf(M, me); if (b && b.charge <= 0) { b.charge = 45; M.fx.text(b.x, b.gy - 14, '!', '#ff8a5a', 4, 24); } },
    specials: {
      // El oso del bosque: aparece y pelea solo; si ya está, carga contra el rival
      nspec: {
        anim: 'point', T: 32, S: 10, E: 12, iasa: 26, sfx: 'swing',
        ai: { kind: 'proj', range: [6, 70], dy: [-10, 8] },
        frame(f, M, mf) {
          if (mf !== 10) return;
          const b = bearOf(M, f);
          if (b) { b.charge = 50; M.fx.text(b.x, b.gy - 14, H.L('¡Ve!', 'Go!'), '#ffe8c0', 3.5, 30); sfx('swingH'); }
          else summonBear(f, M);
        },
      },
      // Pan del ermitaño: pan en arco; en el suelo, el oso lo come y se enfurece
      sspec: {
        anim: 'throwF', T: 34, S: 10, E: 12, iasa: 28, sfx: 'swing',
        ai: { kind: 'proj', range: [15, 70], dy: [-14, 6] },
        frame(f, M, mf) {
          if (mf !== 10 || countProj(M, f, 'pan') >= 2) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'pan', x: h[0], y: h[1], vx: f.F * 1.6, vy: -2.1, grav: 0.11, r: 2, life: 420, softHit: true, reflect: true,
            hit: { d: 5, a: 45, bk: 32, kg: 45 },
            onGround(p, Pl) { p.y = Pl.y - 1; p.vx = 0; p.vy = 0; p.grav = 0; p.hit = null; p.loaf = true; p.solid = false; },
            drawFn(c, p) { c.save(); c.translate(p.x, p.y); if (!p.loaf) c.rotate(p.t * 0.25); c.fillStyle = '#c88a3a'; c.strokeStyle = '#4a2a10'; c.lineWidth = 0.3; c.beginPath(); c.ellipse(0, 0, 2.2, 1.4, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#e8b870'; c.fillRect(-1.2, -0.9, 2.2, 0.5); c.restore(); },
          });
        },
      },
      // Palomas de la Lavra
      uspec: {
        T: 50, S: 4, E: 24, ledge: 6, helpless: true, drift: 0.95, sfx: 'wind',
        pose: (f, mf) => P({ fa1: 165, fa2: 0, w: 0, ba1: 160, ba2: 0, t: -4, h: -18, fl1: 15, fl2: -30, bl1: -10, bl2: -25 }),
        vel: [[4, 24, null, -3.0]],
        hits: [hb(4, 22, 'body', 0, -2, 4.4, 2.5, 80, 30, 18, { rehit: 6, fx: 'light' }), hb(23, 24, 'head', 0, -2, 4.6, 5, 80, 50, 80, { fx: 'light' })],
        ai: { kind: 'recover', up: 64, side: 18 },
        drawFront(c, f) {
          if (f.mf < 4 || f.mf > 26) return;
          for (let i = 0; i < 4; i++) {
            const a = f.mf * 0.35 + (i * TAU) / 4, x = f.x + Math.cos(a) * 6, y = f.y - 8 + Math.sin(a) * 4;
            c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x, y, 1.3, 0.8, 0, 0, TAU); c.fill();
            c.fillRect(x - 1.8, y - 1.4 + Math.sin(f.mf + i) * 0.6, 1.4, 0.6); c.fillRect(x + 0.6, y - 1.4 - Math.sin(f.mf + i) * 0.6, 1.4, 0.6);
          }
        },
      },
      // Fuente de Rádonezh: brota un manantial delante; cura a Sergio si está dentro
      dspec: {
        anim: 'slam', T: 40, S: 10, E: 12, sfx: 'swing',
        ai: { kind: 'trap', range: [8, 30] },
        frame(f, M, mf) {
          if (mf !== 11 || countProj(M, f, 'fuente') > 0) return;
          const x = f.x + f.F * 14, gy = groundY(M, x, f.y) ?? f.y;
          shoot(f, M, {
            kind: 'fuente', x, y: gy - 8, gy, vx: 0, vy: 0, r: 5, life: 110, solid: false, reflect: false, pierce: 9999, rehit: 9, hit: null,
            update(p, M) {
              p.hit = p.t >= 26 && p.t < 80 ? { d: 2.5, a: 88, bk: 42, kg: 24, fx: 'water' } : null;
              if (p.t === 26) sfx('water');
              if (p.t >= 26 && p.t % 12 === 0 && Math.abs(f.x - p.x) < 7 && Math.abs(f.y - p.gy) < 4 && f.damage > 0) { f.damage = Math.max(0, f.damage - 1); M.fx.add({ k: 'dot', x: f.x, y: f.y - 10, vx: 0, vy: -0.5, life: 20, max: 20, r: 0.8, c: '#9affc0' }); }
            },
            drawFn(c, p) {
              if (p.t < 26) { for (let i = 0; i < 4; i++) { const k = (p.t * 0.6 + i * 5) % 8; c.fillStyle = 'rgba(160,220,255,.8)'; c.beginPath(); c.arc(p.x - 3 + i * 2, p.gy - k, 0.6, 0, TAU); c.fill(); } return; }
              const h = p.t < 80 ? Math.min(22, (p.t - 26) * 2.5) : Math.max(0, 22 - (p.t - 80) * 1.2);
              c.fillStyle = 'rgba(120,200,255,.55)'; c.fillRect(p.x - 3.5, p.gy - h, 7, h);
              c.fillStyle = 'rgba(230,250,255,.85)'; for (let i = 0; i < 5; i++) c.fillRect(p.x - 3 + ((i * 7 + p.t) % 6), p.gy - h + ((i * 5 + p.t * 2) % Math.max(1, h)), 0.7, 2);
              c.fillStyle = 'rgba(200,240,255,.8)'; c.beginPath(); c.ellipse(p.x, p.gy - h, 4.5, 1.6, 0, 0, TAU); c.fill();
            },
          });
        },
      },
    },
    ultra: gatherUltra({
      name: ['El Oso de Rádonezh', 'The Bear of Radonezh'],
      line: ['«Adquiere el espíritu de paz…»', '“Acquire the spirit of peace…”'],
      hit: { d: 30, a: 50, bk: 82, kg: 90 },
      sfx: 'rock',
      draw(c, d, t, f) {
        // un oso enorme se levanta detrás de las víctimas y las aplasta
        const k = clamp((t - 30) / 40, 0, 1), sl = t > 140 ? Math.min(1, (t - 140) / 10) : 0;
        c.save(); c.translate(d.cx, -6); c.scale(d.F * (1 + 1.6 * k), 1 + 1.6 * k); c.rotate(sl * 0.5);
        bearDraw(c, { x: -2, gy: 0, F: -1, walkT: 0, sw: t > 140 ? 5 : 0, charge: 1, fed: 0 });
        c.restore();
      },
    }),
  };
  MI.sergio = {
    trait: ['bear', 'Amigo del oso', 'Friend of the Bear', 'El oso pelea por su cuenta; si golpean a Sergio, carga contra el agresor.', 'The bear fights on its own; if Sergius is hit, it charges the attacker.'],
    n: ['El oso del bosque', 'Forest Bear', 'Llama al oso; si ya está, lo manda a cargar.', 'Summons the bear; if out, sends it charging.'],
    s: ['Pan del ermitaño', "Hermit's Bread", 'Pan en arco; si el oso lo come, se enfurece y dura más.', 'Arcing bread; if the bear eats it, it gets stronger and stays longer.'],
    u: ['Palomas de la Lavra', 'Doves of the Lavra', 'Sube rodeado de palomas.', 'Rises surrounded by doves.'],
    d: ['Fuente de Rádonezh', 'Spring of Radonezh', 'Brota un manantial que lanza y cura a Sergio.', 'A spring bursts out; it launches foes and heals Sergius.'],
  };

  // ======================= SAN ESPIRIDÓN DE TRIMITUNTE =======================
  const ELS = ['fuego', 'agua', 'tierra'];
  const ELC = { fuego: '#ff7a2a', agua: '#5ac0ff', tierra: '#c8864a' };
  const ELN = { fuego: ['Fuego', 'Fire'], agua: ['Agua', 'Water'], tierra: ['Tierra', 'Earth'] };
  const elOf = (f) => (f.tr && f.tr.el) || 'fuego';
  CH.espiridon = {
    id: 'espiridon',
    name: ['San Espiridón', 'Saint Spyridon'],
    title: ['El obispo pastor de Trimitunte', 'Shepherd-Bishop of Trimythous'],
    bio: ['Pastor de ovejas hecho obispo. En el Concilio de Nicea apretó un ladrillo: subió fuego, corrió agua y en su mano quedó barro, para mostrar que Uno puede ser Tres.', 'A shepherd made bishop. At the Council of Nicaea he squeezed a brick: fire rose, water ran down and clay stayed in his hand, showing how One can be Three.'],
    app: { skin: '#c99a72', hair: '#e8e4dc', hairStyle: 'long', beard: 'long', beardC: '#eeeae2', kalpak: { c: '#c8a860', band: '#8a6a3a' }, robe: '#7a2a3a', omophorion: true, trim: '#e0b84a', robeLen: 0.95, sleeve: '#e9e1d0', longSleeve: true, foot: '#5a3a22', halo: true, wpn: 'crook' },
    alts: [{ robe: '#2a4a6a' }, { robe: '#3a5a2a', kalpak: { c: '#a8885a', band: '#5a3a22' } }],
    stats: { weight: 100, run: 1.8, dashInit: 1.9, air: 1.05, jumpV: 2.75, djumpV: 2.5 },
    style: 'staff', speed: 1.0, power: 1.0,
    tick(f, M, tr) { if (!tr.el) tr.el = 'fuego'; },
    drawTrait(g, f, M, tr) {
      const el = tr.el || 'fuego', x = f.x, y = f.y + Math.min(f.pts.head[1], f.pts.hF[1]) - f.pts.hr - 5;
      g.fillStyle = ELC[el];
      if (el === 'fuego') { g.beginPath(); g.moveTo(x, y - 2.2 - Math.sin(f.t * 0.4) * 0.4); g.lineTo(x + 1.2, y); g.lineTo(x - 1.2, y); g.fill(); }
      else if (el === 'agua') { g.beginPath(); g.arc(x, y, 1, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - 0.9, y - 0.3); g.lineTo(x, y - 2.2); g.lineTo(x + 0.9, y - 0.3); g.fill(); }
      else { g.fillRect(x - 1.4, y - 1.6, 2.8, 1.6); g.fillStyle = '#8a5a2a'; g.fillRect(x - 1.4, y - 0.5, 2.8, 0.3); }
    },
    specials: {
      // Disparo según el elemento: bola de fuego / chorro que empuja / ladrillo pesado
      nspec: {
        anim: 'cast', T: 34, S: 10, E: 12, iasa: 28, sfx: 'swing',
        ai: { kind: 'proj', range: [12, 90], dy: [-10, 6] },
        frame(f, M, mf) {
          if (mf !== 10) return;
          const el = elOf(f), h = hand(f);
          if (el === 'fuego') {
            if (countProj(M, f, 'fuegoE') >= 2) return;
            shoot(f, M, { kind: 'fuegoE', x: h[0], y: h[1], vx: f.F * 2.4, vy: 0, r: 2.2, life: 60, hit: { d: 7, a: 40, bk: 40, kg: 60, fx: 'fire', burn: 60 },
              drawFn(c, p) { glow(c, p.x, p.y, 5, '#ff8a2a', 0.6); c.fillStyle = '#ffd060'; c.beginPath(); c.arc(p.x, p.y, 1.6, 0, TAU); c.fill(); if (p.t % 3 === 0) M.fx.ember(p.x - p.F * 2, p.y); } });
            sfx('fire');
          } else if (el === 'agua') {
            shoot(f, M, { kind: 'aguaE', x: h[0], y: h[1], vx: f.F * 2.8, vy: 0, r: 3.6, life: 26, pierce: 3, reflect: true, hit: { d: 3, a: 18, bk: 62, kg: 18, fx: 'water' },
              drawFn(c, p) { c.fillStyle = 'rgba(120,200,255,.75)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(p.x - p.F * i * 1.8, p.y + Math.sin(p.t * 0.6 + i) * 0.7, p.r * (1 - i * 0.15), 0, TAU); c.fill(); } } });
            sfx('water');
          } else {
            if (countProj(M, f, 'ladrillo') >= 1) return;
            shoot(f, M, { kind: 'ladrillo', x: h[0], y: h[1] - 1, vx: f.F * 1.5, vy: -1.9, grav: 0.12, r: 2.3, life: 90, hit: { d: 12, a: 60, bk: 45, kg: 80, fx: 'big' },
              onDie(p, M) { M.fx.dust(p.x, p.y, 0, 1); },
              drawFn(c, p) { c.save(); c.translate(p.x, p.y); c.rotate(p.t * 0.2); c.fillStyle = '#b4603a'; c.strokeStyle = '#3a1a0a'; c.lineWidth = 0.3; c.fillRect(-2.2, -1.2, 4.4, 2.4); c.strokeRect(-2.2, -1.2, 4.4, 2.4); c.fillStyle = '#d88a5a'; c.fillRect(-2, -1, 4, 0.5); c.restore(); } });
            sfx('swingH');
          }
        },
      },
      // Camino del pastor: patada barrida en avance
      sspec: {
        anim: 'lowKick', T: 38, S: 5, E: 16, once: true, sfx: 'swing',
        vel: [[4, 16, 2.6, null]],
        hits: [hb(5, 16, 'fF', 0.5, 0, 3.4, 8, 30, 42, 72), hb(5, 16, 'kF', 0, 0, 2.8, 7, 30, 40, 70)],
        ai: { kind: 'melee' },
        frame(f, M, mf) { if (f.ground && mf % 3 === 0) M.fx.dust(f.x, f.y, 0, 1); if (!f.ground) f.vy = Math.min(f.vy, 0.6); },
      },
      // Subida según el elemento
      uspec: {
        T: 50, S: 3, E: 24, ledge: 6, helpless: true, drift: 0.85, sfx: 'wind',
        pose: (f, mf) => P({ fa1: 170, fa2: 0, w: 0, ba1: 150, ba2: 0, t: -4, h: -12, fl1: 20, fl2: -40, bl1: -10, bl2: -30 }),
        vel: [[3, 22, null, -2.95]],
        hits: [hb(3, 20, 'body', 0, 2, 4.4, 2.2, 82, 28, 16, { rehit: 5 }), hb(21, 24, 'head', 0, -2, 4.6, 6, 82, 54, 88)],
        ai: { kind: 'recover', up: 64, side: 18 },
        start(f) {
          const el = elOf(f);
          f.mvar.el = el;
          if (el === 'tierra') { f.mvar.k = 1.08; } else if (el === 'agua') { f.mvar.k = 0.92; } else f.mvar.k = 1;
        },
        frame(f, M, mf) {
          const el = f.mvar.el;
          if (mf >= 3 && mf <= 22) f.vy *= f.mvar.k;
          if (mf % 2 === 0 && mf < 24) {
            if (el === 'fuego') M.fx.ember(f.x + H.rand(-2, 2), f.y + 1);
            else if (el === 'agua') M.fx.add({ k: 'dot', x: f.x + H.rand(-3, 3), y: f.y + 1, vx: H.rand(-0.3, 0.3), vy: 0.6, life: 14, max: 14, r: 0.8, c: '#8fd8ff' });
            else M.fx.dust(f.x, f.y + 2, 0, 1);
          }
        },
        drawBack(c, f) { if (f.mf < 24) glow(c, f.x, f.y - 2, 9, ELC[f.mvar.el || 'fuego'], 0.4); },
      },
      // El ladrillo de Nicea: cambia de elemento
      dspec: {
        anim: 'raise', T: 22, S: 6, E: 8, sfx: 'light',
        frame(f, M, mf) {
          if (mf !== 6) return;
          const tr = f.tr || (f.tr = {}), el = ELS[(ELS.indexOf(tr.el || 'fuego') + 1) % 3];
          tr.el = el;
          M.fx.ring(f.x, f.y - 7, ELC[el], 8);
          M.fx.text(f.x, f.y - 22, H.L(ELN[el][0], ELN[el][1]), ELC[el], 3.6, 30);
        },
        hits: [hb(6, 8, 'body', 0, 0, 5, 3, 60, 40, 20, { fx: 'light' })],
        ai: { kind: 'melee' },
      },
    },
    ultra: gatherUltra({
      name: ['El Ladrillo de Nicea', 'The Brick of Nicaea'],
      line: ['«Uno en esencia, tres en personas»', '“One in essence, three in persons”'],
      hit: { d: 30, a: 60, bk: 82, kg: 90 },
      pose: (t) => P({ fa1: 120, fa2: -10, ba1: 40, ba2: 30, t: -4 }),
      draw(c, d, t, f) {
        const x = d.cx, y = -30, k = clamp(t / 30, 0, 1);
        c.save(); c.globalAlpha = k;
        glow(c, x, y, 40, '#fff0c0', 0.4);
        // fuego que sube
        for (let i = 0; i < 10; i++) { const yy = y - 6 - ((t * 1.5 + i * 7) % 40); c.fillStyle = i % 2 ? '#ff7a2a' : '#ffd060'; c.beginPath(); c.arc(x + Math.sin(t * 0.2 + i) * 4, yy, 2.5 - (y - 6 - yy) * 0.04, 0, TAU); c.fill(); }
        // agua que baja
        for (let i = 0; i < 10; i++) { const yy = y + 6 + ((t * 1.5 + i * 7) % 40); c.fillStyle = 'rgba(120,200,255,.8)'; c.fillRect(x - 4 + ((i * 3) % 8), yy, 1.2, 3); }
        // el ladrillo de barro
        c.fillStyle = '#b4603a'; c.strokeStyle = '#3a1a0a'; c.lineWidth = 0.5; c.fillRect(x - 8, y - 4, 16, 8); c.strokeRect(x - 8, y - 4, 16, 8);
        c.fillStyle = '#d88a5a'; c.fillRect(x - 7, y - 3, 14, 1.4);
        c.restore();
      },
    }),
  };
  MI.espiridon = {
    trait: ['elements', 'Fuego, agua y barro', 'Fire, Water & Clay', 'Abajo+B cambia de elemento; su B y su Arriba+B cambian con él (icono sobre su cabeza).', 'Down+B switches element; his B and Up+B change with it (icon over his head).'],
    n: ['Fuego / Agua / Ladrillo', 'Fire / Water / Brick', 'Fuego: quema. Agua: empuja. Tierra: ladrillo pesado.', 'Fire burns. Water pushes. Earth: heavy brick.'],
    s: ['Camino del pastor', "Shepherd's Path", 'Patada barrida en avance.', 'Sliding kick.'],
    u: ['Subida elemental', 'Elemental Rise', 'Tierra sube más; agua menos pero planea mejor.', 'Earth rises higher; water lower but drifts.'],
    d: ['El ladrillo de Nicea', 'Brick of Nicaea', 'Cambia de elemento con un destello.', 'Switches element with a flash.'],
  };

  // ======================= SAN JUAN CRISÓSTOMO =======================
  CH.crisostomo = {
    id: 'crisostomo',
    name: ['San Juan Crisóstomo', 'Saint John Chrysostom'],
    title: ['Pico de Oro', 'The Golden-Mouthed'],
    bio: ['Arzobispo de Constantinopla, el más grande predicador de la Iglesia. Su Divina Liturgia se celebra cada domingo. Desterrado por denunciar a los poderosos, murió diciendo: «¡Gloria a Dios por todo!».', 'Archbishop of Constantinople and the Church’s greatest preacher; his Divine Liturgy is served every Sunday. Exiled for rebuking the powerful, he died saying: “Glory to God for all things!”'],
    app: { skin: '#d8ac88', hair: '#6a4a2a', hairStyle: 'bald', beard: 'short', beardC: '#6a4a2a', robe: '#efe6cc', omophorion: true, trim: '#d8a830', crossC: '#c8202a', robeLen: 0.95, sleeve: '#d8b048', longSleeve: true, foot: '#3a2a20', halo: true, wpn: 'gospel' },
    alts: [{ robe: '#b8202a', sleeve: '#e9e1d0' }, { robe: '#2a3a7a', sleeve: '#e0c060' }],
    stats: { weight: 90, run: 1.8, dashInit: 1.9, air: 1.05, jumpV: 2.7, djumpV: 2.5 },
    style: 'fist', speed: 0.98, power: 0.92,
    tick(f, M, tr) { tr.elo = Math.min(100, (tr.elo || 0) + 0.02); },
    onDealt(att, vic, h, r, M, proj, real) { if (proj && real) { const tr = att.tr || (att.tr = {}); const was = tr.elo || 0; tr.elo = Math.min(100, was + 16); if (was < 100 && tr.elo >= 100) { M.fx.text(att.x, att.y - 24, H.L('¡Elocuencia!', 'Eloquence!'), '#ffd860', 4, 40); sfx('chargeFull'); } } },
    drawTrait(g, f, M, tr) {
      const v = (tr.elo || 0) / 100, y = f.y + 2.4, w = 10;
      g.fillStyle = 'rgba(10,0,6,.75)'; g.fillRect(f.x - w / 2 - 0.3, y - 0.3, w + 0.6, 1.6);
      g.fillStyle = v >= 1 ? (f.t % 10 < 5 ? '#fff6b0' : '#ffd23a') : '#d8a830'; g.fillRect(f.x - w / 2, y, w * v, 1);
    },
    specials: {
      // Homilía: palabras doradas (cargable); con la Elocuencia llena sale la Gran Homilía
      nspec: {
        T: 36, S: 8, E: 10, iasa: 30, sfx: 'light',
        pose: (f, mf) => H.animAt('cast', mf, 8, 10, 36, {}),
        ai: { kind: 'proj', range: [15, 110], dy: [-8, 6], charge: 20 },
        frame(f, M, mf) {
          const tr = f.tr || (f.tr = {});
          if (tr.elo < 100 && holdCharge(f, mf, 8, 40)) return;
          if (mf !== 9) return;
          const h = hand(f), ch = f.mvar.ch || 0;
          if (tr.elo >= 100) {
            tr.elo = 0;
            shoot(f, M, { kind: 'granHomilia', x: h[0] + f.F * 3, y: h[1], vx: f.F * 1.8, vy: 0, r: 7, life: 70, pierce: 9, rehit: 10, solid: false, hit: { d: 5, a: 45, bk: 46, kg: 62, fx: 'light' },
              drawFn(c, p) { glow(c, p.x, p.y, 12, '#ffe08a', 0.55); c.font = 'bold 5px serif'; c.fillStyle = '#fff6c0'; c.textAlign = 'center'; c.fillText('ΑΩ', p.x, p.y + 1.6); } });
            M.fx.text(f.x, f.y - 24, H.L('¡Gloria a Dios por todo!', 'Glory to God for all!'), '#ffe08a', 4, 50);
          } else {
            shoot(f, M, { kind: 'palabra', x: h[0], y: h[1], vx: f.F * 2.3, vy: 0, r: 2.2 + ch * 0.05, life: 70, pierce: ch >= 40 ? 2 : 0, hit: { d: 4 + ch * 0.15, a: 35, bk: 32 + ch * 0.6, kg: 52, fx: 'light' },
              drawFn(c, p) { glow(c, p.x, p.y, p.r * 2.2, '#ffd860', 0.5); c.fillStyle = '#fff2b0'; for (let i = 0; i < 3; i++) c.fillRect(p.x - p.F * i * 1.6 - 0.6, p.y - 0.8 + Math.sin(p.t * 0.5 + i), 1.2, 1.6); } });
          }
        },
      },
      // Divina Liturgia: tres letras doradas giran a su alrededor; bloquean proyectiles
      sspec: {
        anim: 'raise', T: 34, S: 10, E: 12, iasa: 28, sfx: 'harp',
        ai: { kind: 'proj', range: [0, 14], dy: [-12, 6] },
        frame(f, M, mf) {
          if (mf !== 10 || countProj(M, f, 'letraOrb') > 0) return;
          for (let i = 0; i < 3; i++) shoot(f, M, {
            kind: 'letraOrb', x: f.x, y: f.y - 8, vx: 0, vy: 0, r: 2.2, life: 360, solid: false, reflect: false, pierce: 9999, rehit: 36, ph: (i * TAU) / 3, ch: 'ΙΧΘ'[i],
            hit: { d: 3, a: 60, bk: 30, kg: 30, fx: 'light' },
            update(p, M) {
              if (!f.isAlive() || f.state === 'ko') { p.kill(M, true); return; }
              const a = p.ph + p.t * 0.08; p.x = f.x + Math.cos(a) * 10; p.y = f.y - 8 + Math.sin(a) * 7; p.vx = p.vy = 0;
              for (const q of M.projs) if (q !== p && !q.dead && q.owner !== f && q.hit && q.reflect !== false && Math.hypot(q.x - p.x, q.y - p.y) < q.r + 3) { q.kill(M); M.fx.ring(p.x, p.y, '#ffe08a', 4); }
            },
            drawFn(c, p) { glow(c, p.x, p.y, 4, '#ffe08a', 0.5); c.font = 'bold 4px serif'; c.textAlign = 'center'; c.fillStyle = '#fff6c0'; c.fillText(p.ch, p.x, p.y + 1.4); },
          });
        },
      },
      // Palabra que eleva
      uspec: {
        T: 50, S: 4, E: 22, ledge: 6, helpless: true, drift: 0.95, sfx: 'light',
        pose: (f, mf) => P({ fa1: 175, fa2: 0, w: 0, ba1: 150, ba2: 10, t: -4, h: -14, fl1: 10, fl2: -20, bl1: -10, bl2: -25 }),
        vel: [[4, 22, null, -3.05]],
        hits: [hb(4, 20, 'fF', 0, 2, 4.4, 2, 85, 28, 14, { rehit: 5, fx: 'light' }), hb(21, 23, 'hF', 0, -2, 4.4, 6, 85, 50, 86, { fx: 'light' })],
        ai: { kind: 'recover', up: 66, side: 18 },
        drawBack(c, f) { if (f.mf < 22) { c.fillStyle = '#efe2b8'; c.fillRect(f.x - 6, f.y + 0.5, 12, 1.6); c.fillStyle = '#c8a040'; c.fillRect(f.x - 7, f.y + 0.2, 1.6, 2.2); c.fillRect(f.x + 5.4, f.y + 0.2, 1.6, 2.2); } },
      },
      // Pluma de oro: trampa que estalla en palabras (máx. 2)
      dspec: {
        anim: 'slam', T: 36, S: 10, E: 12, iasa: 30, sfx: 'swing',
        ai: { kind: 'trap', range: [4, 26] },
        frame(f, M, mf) {
          if (mf !== 11) return;
          const olds = M.projs.filter((p) => p.kind === 'pluma' && p.owner === f && !p.dead);
          if (olds.length >= 2) olds[0].kill(M, true);
          const x = f.x + f.F * 6, gy = groundY(M, x, f.y) ?? f.y;
          shoot(f, M, {
            kind: 'pluma', x, y: gy - 3, gy, vx: 0, vy: 0, r: 3.4, life: 720, solid: false, reflect: false, hit: null,
            update(p) { p.hit = p.t > 20 ? { d: 9, a: 72, bk: 48, kg: 75, fx: 'light' } : null; },
            onHit(p, v, M) { M.fx.burst(p.x, p.y, '#ffe08a', 1); },
            drawFn(c, p) { c.strokeStyle = '#2a1a0a'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(p.x, p.gy); c.lineTo(p.x + 2, p.gy - 7); c.stroke(); c.strokeStyle = '#e8c040'; c.lineWidth = 0.6; c.stroke(); c.fillStyle = p.t > 20 && p.t % 30 < 15 ? '#fff6b0' : '#d8a830'; c.beginPath(); c.ellipse(p.x + 2.6, p.gy - 7.5, 1, 2.4, 0.4, 0, TAU); c.fill(); },
          });
        },
      },
    },
    ultra: gatherUltra({
      name: ['La Divina Liturgia', 'The Divine Liturgy'],
      line: ['«¡Gloria a Dios por todo!»', '“Glory to God for all things!”'],
      hit: { d: 28, a: 50, bk: 80, kg: 90 },
      fx: 'light',
      draw(c, d, t) {
        glow(c, d.cx, -26, 46 * clamp(t / 40, 0, 1), '#ffe08a', 0.5);
        c.font = 'bold 6px serif'; c.textAlign = 'center';
        const words = ['ΦΩΣ', 'ΑΓΙΟΣ', 'ΔΟΞΑ', 'ΙΧΘΥΣ', 'ΑΜΗΝ', 'ΚΥΡΙΕ'];
        for (let i = 0; i < 12; i++) { const a = t * 0.05 + (i * TAU) / 12, r = 30 - Math.min(18, t * 0.12); c.fillStyle = i % 2 ? '#fff6c0' : '#ffd23a'; c.fillText(words[i % 6], d.cx + Math.cos(a) * r, -26 + Math.sin(a) * r * 0.7); }
      },
    }),
  };
  MI.crisostomo = {
    trait: ['meter', 'Pico de oro', 'Golden Mouth', 'Sus proyectiles que aciertan llenan la Elocuencia; llena, su B lanza la Gran Homilía.', 'Projectile hits fill Eloquence; when full, his B fires the Great Homily.'],
    n: ['Homilía', 'Homily', 'Palabras doradas cargables. Con la Elocuencia llena: Gran Homilía.', 'Chargeable golden words; with full Eloquence: Great Homily.'],
    s: ['Divina Liturgia', 'Divine Liturgy', 'Tres letras giran a su alrededor y bloquean proyectiles.', 'Three letters orbit him and block projectiles.'],
    u: ['Palabra que eleva', 'Uplifting Word', 'Sube sobre un pergamino.', 'Rises on a scroll.'],
    d: ['Pluma de oro', 'Golden Quill', 'Trampa que estalla en palabras (máx. 2).', 'Trap that bursts in words (max 2).'],
  };

  // ======================= SAN SIMÓN EL ZELOTE =======================
  CH.simon = {
    id: 'simon',
    name: ['San Simón el Zelote', 'Saint Simon the Zealot'],
    title: ['El apóstol del celo', 'The Zealous Apostle'],
    bio: ['Uno de los Doce, llamado «el Zelote» por su ardor. Según la tradición predicó hasta el Cáucaso y Abjasia, donde fue martirizado.', 'One of the Twelve, called “the Zealot” for his fervor. Tradition says he preached as far as the Caucasus and Abkhazia, where he was martyred.'],
    app: { skin: '#c48e66', hair: '#1e140c', hairStyle: 'curly', beard: 'short', beardC: '#1e140c', headband: '#b01e24', robe: '#3a5a2a', mantle: '#b01e24', robeLen: 0.55, belt: '#4a2a14', sleeve: '#3a5a2a', longSleeve: false, leg: '#c48e66', boots: '#5a3a22', foot: '#5a3a22', bracer: '#5a3a22', halo: true, wpn: 'dagger', scale: 0.97 },
    alts: [{ robe: '#5a2a5a', mantle: '#e0b84a', headband: '#e0b84a' }, { robe: '#2a2a2a', mantle: '#b01e24' }],
    stats: { weight: 86, run: 2.3, dashInit: 2.35, air: 1.22, airAccel: 0.09, jumpV: 2.9, shortV: 1.85, djumpV: 2.7, grav: 0.11, fall: 1.95, ff: 3.0 },
    style: 'sword', speed: 0.82, power: 0.86,
    // Celo: si el golpe conecta, se puede cancelar con un salto
    onDealt(att, vic, h, r, M, proj, real) { if (!proj && real && att.state === 'attack') { const tr = att.tr || (att.tr = {}); tr.hitMvar = att.mvar; } },
    tick(f, M, tr) {
      if (f.ground) tr.ss = 0;
      if (f.state === 'attack' && tr.hitMvar === f.mvar && f.pressed('jump') && !/uspec|ultra|throw|pummel|grab/.test(f.mname)) {
        f.use('jump'); tr.hitMvar = null;
        M.fx.ring(f.x, f.y - 6, '#ff6a5a', 4);
        if (f.ground) f.setState('jumpsquat');
        else if (f.jumps > 0) { f.setState('air'); f.jumps--; f.vy = -f.st.djumpV; f.djT = 0; sfx('djump'); }
      }
    },
    specials: {
      // Daga zelota: lanzamiento rápido (máx. 2)
      nspec: {
        anim: 'throwF', T: 24, S: 7, E: 8, iasa: 18, sfx: 'swing', wpnHide: true,
        ai: { kind: 'proj', range: [12, 90], dy: [-8, 6] },
        frame(f, M, mf) {
          if (mf !== 7 || countProj(M, f, 'daga') >= 2) return;
          const h = hand(f);
          shoot(f, M, { kind: 'daga', x: h[0], y: h[1], vx: f.F * 3.4, vy: 0.05, r: 1.4, life: 40, hit: { d: 4, a: 30, bk: 25, kg: 35 },
            drawFn(c, p) { c.save(); c.translate(p.x, p.y); c.scale(p.F, 1); c.fillStyle = '#e4eaf2'; c.fillRect(-1, -0.3, 3, 0.6); c.fillStyle = '#4a2a1a'; c.fillRect(-2.4, -0.35, 1.4, 0.7); c.fillStyle = '#c9a13c'; c.fillRect(-1.1, -0.8, 0.4, 1.6); c.restore(); } });
        },
      },
      // Celo ardiente: estocadas en avance; dos veces en el aire
      sspec: {
        anim: 'thrust', T: 34, S: 4, E: 16, sfx: 'swing',
        vel: [[3, 14, 3.1, 0]],
        hits: [hb(4, 12, 'wT', 0, 0, 3, 1.4, 40, 16, 6, { rehit: 3 }), hb(13, 16, 'wT', 0, 0, 3.6, 5, 38, 48, 84)],
        ai: { kind: 'dash' },
        start(f) { const tr = f.tr || (f.tr = {}); if (!f.ground) { tr.ss = (tr.ss || 0) + 1; if (tr.ss > 2) { f.setState('air'); } } },
        frame(f, M, mf) { if (mf % 3 === 0) M.fx.add({ k: 'dot', x: f.x - f.F * 3, y: f.y - 7, vx: -f.F * 0.3, vy: 0, life: 10, max: 10, r: 0.7, c: '#ff8a6a' }); },
      },
      // Salto del zelote: rodillazo ascendente
      uspec: {
        anim: 'uppercut', T: 46, S: 3, E: 16, ledge: 6, helpless: true, drift: 1.1, sfx: 'swing',
        vel: [[3, 16, 0.6, -3.4]],
        hits: [hb(3, 6, 'kF', 0, 0, 3.6, 8, 84, 46, 80), hb(7, 16, 'wT', 0, 0, 3, 4, 80, 40, 60)],
        ai: { kind: 'recover', up: 70, side: 22 },
      },
      // Barrida (suelo) / Picada (aire)
      dspec: {
        anim: 'lowKick', T: 36, S: 4, E: 16, sfx: 'swing',
        vel: [[3, 16, 2.5, null]],
        hits: [hb(4, 16, 'fF', 0.5, 0, 3.2, 7, 78, 46, 70)],
        ai: { kind: 'melee' },
        start(f) { if (!f.ground) f.startMove('picadaZelote'); },
        frame(f, M, mf) { if (mf % 3 === 0) M.fx.dust(f.x, f.y, 0, 1); },
      },
      picadaZelote: {
        anim: 'nairKick', T: 44, S: 4, E: 30, sfx: 'swing',
        vel: [[4, 30, 2.3, 2.7]],
        hits: [hb(4, 30, 'fF', 0, 0, 3.2, 8, 45, 40, 70)],
        land(f, M) { if (f.mf < 4) return; M.fx.dust(f.x, f.y, 0, 1); f.setState('land'); f.lag = 10; return true; },
      },
    },
    ultra: gatherUltra({
      name: ['El Celo de Tu Casa', 'Zeal for Your House'],
      line: ['«El celo de tu casa me consume»', '“Zeal for your house consumes me”'],
      hit: { d: 30, a: 40, bk: 80, kg: 90 },
      pose: (t) => P({ fa1: 60 + Math.sin(t * 1.3) * 50, fa2: 0, ba1: 40, ba2: 40, t: 14, w: 0 }),
      update(U, f, M, t) { if (t > 60 && t < 150) { f.x = U.data.cx - U.data.F * (6 + Math.sin(t * 0.7) * 4); if (t % 4 === 0) M.fx.add({ k: 'dot', x: U.data.cx + H.rand(-6, 6), y: -24 + H.rand(-8, 8), vx: 0, vy: 0, life: 8, max: 8, r: 1.4, c: '#ffffff' }); } },
      draw(c, d, t) { if (t > 60 && t < 150) { c.strokeStyle = 'rgba(255,240,240,.85)'; c.lineWidth = 0.6; for (let i = 0; i < 5; i++) { const a = t * 0.9 + i * 1.3; c.beginPath(); c.moveTo(d.cx + Math.cos(a) * 12, -24 + Math.sin(a) * 9); c.lineTo(d.cx - Math.cos(a) * 12, -24 - Math.sin(a) * 9); c.stroke(); } } },
    }),
  };
  MI.simon = {
    trait: ['zeal', 'Celo', 'Zeal', 'El más veloz. Si un golpe conecta, puedes cancelarlo con un salto y seguir el combo.', 'The fastest. If a hit connects, cancel it with a jump and keep the combo.'],
    n: ['Daga zelota', "Zealot's Dagger", 'Lanzamiento rápido (máx. 2).', 'Quick throw (max 2).'],
    s: ['Celo ardiente', 'Burning Zeal', 'Estocadas en avance; dos veces por salto.', 'Lunging stabs; twice per jump.'],
    u: ['Salto del zelote', "Zealot's Leap", 'Rodillazo ascendente.', 'Rising knee.'],
    d: ['Barrida / Picada', 'Sweep / Dive', 'En el suelo barre y lanza; en el aire patada en picada.', 'Sweeps on the ground; dive kick in the air.'],
  };

  // ======================= SAN JUAN APÓSTOL (joven y veloz; en su ultra, el anciano de Patmos) =======================
  // «Corrían los dos juntos, pero el otro discípulo corrió más aprisa que Pedro y llegó primero al sepulcro» (Jn 20:4)
  const JUAN_OLD = { skin: '#d8b090', hair: '#ece8e0', hairStyle: 'bald', beard: 'long', beardC: '#efebe3', robeLen: 0.95, longSleeve: true, leg: undefined, scale: 1 };
  CH.teologo = {
    id: 'teologo',
    name: ['San Juan Apóstol', 'Saint John the Apostle'],
    short: ['Juan Apóstol', 'John Apostle'],
    title: ['El discípulo que corrió más que Pedro', 'The Disciple Who Outran Peter'],
    bio: ['El discípulo amado y el más joven de los Doce. La mañana de la Resurrección corrió con Pedro al sepulcro, «pero el otro discípulo corrió más aprisa que Pedro y llegó primero» (Jn 20:4), y se aseguró de dejarlo por escrito. Ya anciano, desterrado en Patmos, recibió el Apocalipsis.', 'The beloved disciple and the youngest of the Twelve. On Resurrection morning he ran to the tomb with Peter, “but the other disciple outran Peter and reached the tomb first” (Jn 20:4), and he made sure to write it down. As an old man, exiled on Patmos, he received the Revelation.'],
    app: { skin: '#e6bc98', hair: '#6a3e1e', hairStyle: 'curly', beard: 'none', robe: '#2e7a46', mantle: '#c4302a', robeLen: 0.55, belt: '#e0b84a', sleeve: '#2e7a46', longSleeve: false, leg: '#e6bc98', boots: '#7a4a24', foot: '#7a4a24', bracer: '#7a4a24', halo: true, wpn: 'gospel', scale: 0.96 },
    alts: [{ robe: '#2a4a8a', sleeve: '#2a4a8a', mantle: '#e0b84a' }, { robe: '#e8e0cc', sleeve: '#e8e0cc', mantle: '#2e7a46' }],
    stats: { weight: 82, run: 2.75, dashInit: 2.7, air: 1.22, airAccel: 0.09, jumpV: 2.85, shortV: 1.85, djumpV: 2.6, grav: 0.115, fall: 2.1, ff: 3.2 },
    style: 'fist', speed: 0.84, power: 0.88,
    // Impulso: tras correr un rato, su siguiente golpe hace +20 %; contra Pedro, corre aún más
    tick(f, M, tr) {
      if (!tr.init) {
        tr.init = 1;
        if (M.fighters.some((o) => o !== f && o.def.id === 'pedro')) { tr.pedro = 1; f.st.run *= 1.08; f.st.dashInit *= 1.08; M.fx.text(f.x, f.y - 24, H.L('¡Te gano, Pedro!', 'Race you, Peter!'), '#ffe08a', 4, 80); }
      }
      if (f.state === 'run' || (f.state === 'dash' && f.sf > 4)) { tr.runT = (tr.runT || 0) + 1; if (tr.runT >= 24) { if (!(tr.momT > 0)) M.fx.ring(f.x, f.y - 6, '#ffe08a', 4); tr.momT = 45; } }
      else { tr.runT = 0; if (tr.momT > 0) tr.momT--; }
      if (tr.pT > 0) tr.pT--;
    },
    powerFn: (f, tr) => (tr.momT > 0 ? 1.2 : 1),
    onDealt(att, vic, h, r, M, proj, real) {
      if (!real) return;
      const tr = att.tr || (att.tr = {});
      if (!proj && tr.momT > 0) { tr.momT = 0; M.fx.burst(vic.x, vic.y - 7, '#ffe08a', 0.6); }
      if (vic.def.id === 'pedro' && !(tr.pT > 0)) { tr.pT = 900; M.fx.text(att.x, att.y - 24, H.L('¡Llegué primero! (Jn 20:4)', 'I got there first! (Jn 20:4)'), '#ffe08a', 4, 70); }
    },
    drawTrait(g, f, M, tr) {
      // líneas de velocidad al correr; brillo dorado con el impulso cargado
      const sp = Math.abs(f.vx);
      if (sp > 1.3 && f.state !== 'ultra') {
        g.strokeStyle = tr.momT > 0 ? 'rgba(255,224,138,.85)' : 'rgba(255,255,255,.6)'; g.lineWidth = 0.45;
        for (let i = 0; i < 4; i++) { const y = f.y - 2 - i * 3.2 - ((f.t + i * 3) % 4) * 0.3, x = f.x - Math.sign(f.vx) * (3 + (i % 2) * 2); g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.sign(f.vx) * (3 + sp * 2), y); g.stroke(); }
      }
      if (tr.momT > 0) glow(g, f.x, f.y - 7, 7, '#ffe08a', 0.25);
    },
    specials: {
      // Águila de Patmos: vuela y persigue un poco al rival
      nspec: {
        anim: 'cast', T: 34, S: 10, E: 12, iasa: 28, sfx: 'wind',
        ai: { kind: 'proj', range: [15, 120], dy: [-20, 10] },
        frame(f, M, mf) {
          if (mf !== 10 || countProj(M, f, 'aguila') > 0) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'aguila', x: h[0], y: h[1] - 2, vx: f.F * 2.0, vy: 0, r: 2.6, life: 110, hit: { d: 7, a: 45, bk: 40, kg: 60, fx: 'light' },
            update(p, M) { const tg = nearest(M, f, p.x, p.y); if (tg && p.t > 8) { const dy = tg.y - 7 - p.y; p.vy = clamp(p.vy + Math.sign(dy) * 0.05, -0.9, 0.9); } },
            drawFn(c, p) {
              const fl = Math.sin(p.t * 0.5) * 2;
              c.save(); c.translate(p.x, p.y); c.scale(p.F, 1);
              glow(c, 0, 0, 6, '#ffe8a0', 0.35);
              c.fillStyle = '#6a4a2a'; c.beginPath(); c.ellipse(0, 0, 2.6, 1.2, 0, 0, TAU); c.fill();
              c.fillStyle = '#8a6a3a'; c.beginPath(); c.moveTo(-1, -0.5); c.lineTo(-3, -3 - fl); c.lineTo(1, -0.6); c.fill(); c.beginPath(); c.moveTo(-1, 0.4); c.lineTo(-3, 2 + fl * 0.5); c.lineTo(1, 0.5); c.fill();
              c.fillStyle = '#f0ece0'; c.beginPath(); c.arc(2.4, -0.6, 1, 0, TAU); c.fill(); c.fillStyle = '#e0b030'; c.fillRect(3.2, -0.6, 1, 0.6);
              c.restore();
            },
          });
        },
      },
      // Carrera al sepulcro: un sprint relámpago que atraviesa al rival; sirve para volver al escenario (una vez por salto)
      sspec: {
        anim: 'dash', T: 34, S: 4, E: 17, once: true, sfx: 'wind',
        vel: [[3, 16, 3.7, 0]],
        hits: [hb(4, 14, 'body', 1.5, 0, 4.2, 1.6, 40, 14, 6, { rehit: 4 }), hb(15, 17, 'body', 2, 0, 4.6, 6, 38, 50, 80)],
        ai: { kind: 'dash' },
        frame(f, M, mf) {
          if (mf > 16) { f.vx *= 0.7; return; }
          if (mf >= 3 && mf % 2 === 0) M.fx.add({ k: 'dot', x: f.x - f.F * 2, y: f.y - 3 - (mf % 3) * 3, vx: -f.F * 0.6, vy: 0, life: 12, max: 12, r: 1.1, c: '#ffe08a' });
          if (f.ground && mf % 3 === 0) M.fx.dust(f.x, f.y, 0, 1);
        },
        drawBack(c, f) {
          if (f.mf < 3 || f.mf > 17) return;
          c.strokeStyle = 'rgba(255,240,200,.8)'; c.lineWidth = 0.6;
          for (let i = 0; i < 5; i++) { const y = f.y - 1 - i * 2.6; c.beginPath(); c.moveTo(f.x - f.F * 3, y); c.lineTo(f.x - f.F * (12 + (i % 2) * 6), y); c.stroke(); }
        },
      },
      // Arrebatado en el Espíritu: teletransporte en la dirección del stick
      uspec: {
        T: 40, S: 18, E: 22, ledge: 16, helpless: true, drift: 0.7, sfx: 'light', intang: [4, 19], grav: 0,
        pose: (f, mf) => P({ fa1: 140, fa2: 20, ba1: 140, ba2: 20, t: 0, h: -10 }),
        hits: [hb(19, 22, 'body', 0, 0, 5, 6, 80, 42, 62, { fx: 'light' })],
        ai: { kind: 'recover', up: 74, side: 46 },
        start(f) { f.vx = 0; f.vy = 0; },
        frame(f, M, mf) {
          if (mf === 4) {
            let dx = f.ix, dy = f.iy; const m = Math.hypot(dx, dy); if (m < 0.3) { dx = 0; dy = -1; } else { dx /= m; dy /= m; }
            // la CPU, fuera del escenario, apunta a la orilla más cercana
            const main = M.stage.plats.filter((q) => !q.soft).sort((a2, b2) => (b2.x2 - b2.x1) - (a2.x2 - a2.x1))[0];
            if (f.cpu && main && (f.x < main.x1 || f.x > main.x2 || f.y > main.y + 1)) { const tx = clamp(f.x, main.x1 + 6, main.x2 - 6), ty = main.y - 6, l = Math.hypot(tx - f.x, ty - f.y) || 1; dx = (tx - f.x) / l; dy = (ty - f.y) / l; }
            f.mvar.d = [dx, dy]; M.fx.burst(f.x, f.y - 7, '#fff4d0', 0.8);
          }
          if (mf >= 6 && mf <= 17 && !f.mvar.stop) {
            const d = f.mvar.d, oy = f.y;
            f.x += d[0] * 4.1; f.y += d[1] * 4.1;
            // no atraviesa el suelo: si baja, se detiene en la plataforma; si queda dentro de un bloque sólido, sale por arriba
            for (const q of M.stage.plats) {
              if (f.x < q.x1 || f.x > q.x2) continue;
              if (d[1] > 0 && oy <= q.y + 0.5 && f.y >= q.y && !(q.soft && f.iy > 0.5)) { f.y = q.y; f.mvar.stop = 1; break; }
              if (!q.soft && f.y > q.y && f.y < q.y + (q.depth || 2) + 6) { f.y = q.y; f.mvar.stop = 1; break; }
            }
            f.vx = 0; f.vy = 0; if (d[1] < 0) f.ground = null; if (mf % 2 === 0) M.fx.add({ k: 'dot', x: f.x, y: f.y - 7, vx: 0, vy: 0, life: 14, max: 14, r: 1.2, c: '#fff4d0' }); }
          if (mf === 18) { M.fx.ring(f.x, f.y - 7, '#fff4d0', 8); if (f.mvar.d[0]) f.F = Math.sign(f.mvar.d[0]); }
        },
      },
      // Sello: trampa que se arma y estalla al pisarla (máx. 3)
      dspec: {
        anim: 'point', T: 34, S: 10, E: 12, iasa: 28, sfx: 'swing',
        ai: { kind: 'trap', range: [4, 26] },
        frame(f, M, mf) {
          if (mf !== 10) return;
          const olds = M.projs.filter((p) => p.kind === 'sello' && p.owner === f && !p.dead);
          if (olds.length >= 3) olds[0].kill(M, true);
          const x = f.x + f.F * 6, gy = groundY(M, x, f.y);
          shoot(f, M, {
            kind: 'sello', x, y: gy !== null ? gy - 2 : f.y - 4, vx: 0, vy: 0, grav: gy !== null ? 0 : 0.12, r: 3.2, life: 900, solid: gy === null, softHit: true, reflect: false, hit: null, n: olds.length + 1,
            onGround(p, Pl) { p.y = Pl.y - 2; p.vy = 0; p.grav = 0; p.solid = false; },
            update(p) { p.hit = p.t > 30 && p.grav === 0 ? { d: 8, a: 75, bk: 48, kg: 70, fx: 'light' } : null; },
            onHit(p, v, M) { M.fx.burst(p.x, p.y, '#ff4a3a', 1.1); sfx('fire'); },
            drawFn(c, p) {
              const on = p.t > 30;
              if (on) glow(c, p.x, p.y, 5, '#ff4a3a', 0.25 + 0.15 * Math.sin(p.t * 0.2));
              c.fillStyle = '#9a1a1a'; c.strokeStyle = '#3a0808'; c.lineWidth = 0.35;
              c.beginPath(); c.ellipse(p.x, p.y + 1, 3, 1.2, 0, 0, TAU); c.fill(); c.stroke();
              c.fillStyle = on ? '#ffd060' : '#d8a040'; c.fillRect(p.x - 0.3, p.y - 0.2, 0.6, 2.2); c.fillRect(p.x - 1, p.y + 0.5, 2, 0.5);
            },
          });
        },
      },
    },
    ultra: (function () {
      const U0 = gatherUltra({
        name: ['El Hombre Inmortal', 'The Immortal Man'],
        line: ['«Yo, Juan, vuestro hermano… estaba en la isla llamada Patmos»', '“I, John, your brother… was on the island called Patmos”'],
        T: 200,
        hit: { d: 32, a: 70, bk: 84, kg: 92 },
        fx: 'light',
        vy: -26,
        pose: (t) => (t < 24 ? P({ fa1: 90, fa2: -40, ba1: 90, ba2: -40, t: 10, h: 8 }) : P({ fa1: 165, fa2: 0, w: 0, ba1: 40, ba2: 30, t: -6, h: -12 })),
        start(U, f) { U.data.young = f.app; U.data.oldApp = Object.assign({}, f.app, JUAN_OLD); },
        update(U, f, M, t) {
          // se transforma en el anciano de Patmos
          if (t === 18) { f.app = U.data.oldApp; M.fx.burst(f.x, f.y - 8, '#fff4d0', 1.6); M.shake(6); H.Audio.sfx('light'); }
          if (t > 60 && t < 160 && t % 12 === 0) { const i = (t - 60) / 12 | 0; if (i < 7) { const a = (i * TAU) / 7 + t * 0.02; M.fx.burst(U.data.cx + Math.cos(a) * 24, -26 + Math.sin(a) * 18, '#ffe08a', 0.7); H.Audio.sfx('trumpet'); } }
          if (t > 90 && t % 5 === 0) M.fx.add({ k: 'dot', x: U.data.cx + H.rand(-50, 50), y: -110, vx: H.rand(-0.3, 0.3), vy: 2.2, life: 40, max: 40, r: 1.2, c: H.pick(['#ff6a2a', '#ffd060', '#ffffff']) });
        },
        draw(c, d, t, f) {
          const k = clamp((t - 10) / 30, 0, 1), cx = d.cx;
          // cielo de Apocalipsis: luna de sangre, mar de cristal y siete candeleros
          c.save(); c.globalAlpha = 0.75 * k; c.fillStyle = '#2a0614'; c.fillRect(cx - 240, -200, 480, 260); c.restore();
          glow(c, cx + 34, -84, 30 * k, '#ff3a2a', 0.5);
          c.fillStyle = H.rgba('#b01818', k); c.beginPath(); c.arc(cx + 34, -84, 11, 0, TAU); c.fill();
          c.save(); c.globalAlpha = 0.5 * k; c.fillStyle = '#bfe8ff'; c.fillRect(cx - 240, 2, 480, 3); c.fillStyle = '#e8f8ff'; for (let i = 0; i < 12; i++) c.fillRect(cx - 230 + ((i * 41 + t) % 460), 3, 6, 0.6); c.restore();
          for (let i = 0; i < 7; i++) {
            const x = cx - 66 + i * 22, y = -4, on = t > 30 + i * 6;
            c.fillStyle = H.rgba('#d8a830', k); c.fillRect(x - 0.6, y - 16, 1.2, 16); c.fillRect(x - 3, y - 1, 6, 1.2); c.fillRect(x - 2.4, y - 17, 4.8, 1);
            if (on) { glow(c, x, y - 19, 5, '#ffb040', 0.7); c.fillStyle = '#ffe08a'; c.beginPath(); c.ellipse(x, y - 19 - Math.sin(t * 0.4 + i) * 0.3, 0.9, 1.8, 0, 0, TAU); c.fill(); }
          }
          // siete estrellas en la mano del anciano
          if (t > 24) for (let i = 0; i < 7; i++) { const a = t * 0.05 + (i * TAU) / 7, x = f.x + f.F * 2 + Math.cos(a) * 6, y = f.y - 22 + Math.sin(a) * 3; c.fillStyle = '#fff6c0'; c.fillRect(x - 0.5, y - 1.5, 1, 3); c.fillRect(x - 1.5, y - 0.5, 3, 1); }
          // los siete sellos se abren sobre las víctimas
          glow(c, cx, -26, 44 * k, '#fff4d0', 0.35);
          for (let i = 0; i < 7; i++) {
            const a = (i * TAU) / 7 + t * 0.02, x = cx + Math.cos(a) * 24, y = -26 + Math.sin(a) * 18, open = t > 60 + i * 12;
            c.fillStyle = open ? '#ffe08a' : '#9a1a1a'; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill();
            c.fillStyle = open ? '#ffffff' : '#ffd060'; c.fillRect(x - 0.3, y - 1.6, 0.6, 3.2); c.fillRect(x - 1.2, y - 0.6, 2.4, 0.6);
            if (open && t < 60 + i * 12 + 10) { c.strokeStyle = '#fff4d0'; c.lineWidth = 0.6; c.beginPath(); c.arc(x, y, 4 + (t - 60 - i * 12), 0, TAU); c.stroke(); }
          }
          // la Jerusalén celestial desciende al final
          if (t > 150) {
            const q = clamp((t - 150) / 30, 0, 1), y = -150 + q * 70;
            glow(c, cx, y, 40, '#fff8dc', 0.6 * q);
            c.save(); c.globalAlpha = q; c.strokeStyle = '#ffe08a'; c.lineWidth = 0.8; c.strokeRect(cx - 16, y - 10, 32, 20);
            for (let i = 0; i < 4; i++) { c.fillStyle = '#fff6c0'; c.fillRect(cx - 14 + i * 9, y - 13, 3, 4); }
            c.fillStyle = '#d8a830'; c.fillRect(cx - 0.6, y - 22, 1.2, 9); c.fillRect(cx - 2.8, y - 19, 5.6, 1.2);
            c.restore();
          }
        },
      });
      U0.end = (U, f) => { if (U.data.young) f.app = U.data.young; };
      U0.drawScreen = (c, U, M, t) => {
        const P5 = H.P5;
        if (t < 18 || t > 192) return;
        const a = Math.min(1, (t - 18) / 10, (192 - t) / 12);
        c.save(); c.globalAlpha = a;
        const g = c.createRadialGradient(H.W / 2, H.HT / 2, H.HT * 0.35, H.W / 2, H.HT / 2, H.HT * 0.9);
        g.addColorStop(0, 'rgba(60,0,20,0)'); g.addColorStop(1, 'rgba(60,0,20,.7)'); c.fillStyle = g; c.fillRect(0, 0, H.W, H.HT);
        c.restore();
        // retrato del anciano de Patmos que entra al transformarse
        const sl = Math.max(0, 1 - (t - 18) / 14) * -420;
        c.save(); c.globalAlpha = a;
        c.save(); c.translate(150 + sl, 0); c.fillStyle = P5.BLK; P5.para(c, -150, 150, 330, 440, 40); c.fill(); c.fillStyle = '#5a0a1a'; P5.para(c, -140, 160, 310, 420, 38); c.fill();
        c.beginPath(); P5.para(c, -140, 160, 310, 420, 38); c.clip(); P5.drawCut(c, U.data.oldApp || U.f.app, 30, 640, 30, { below: 6 }); c.restore();
        c.translate(H.W - 330 - sl * 0.6, 196); c.rotate(-0.05);
        c.fillStyle = P5.BLK; P5.para(c, -290, -42, 580, 58, 14); c.fill();
        P5.ransom(c, H.L('EL HOMBRE INMORTAL', 'THE IMMORTAL MAN'), 0, 4, 40, { align: 'center', seed: 7 });
        c.restore();
      };
      return U0;
    })(),
  };
  MI.teologo = {
    trait: ['race', 'Corrió más que Pedro', 'Outran Peter', 'El más veloz del juego. Tras correr un momento, su siguiente golpe hace +20 %. Si Pedro está en el combate, corre aún más.', 'The fastest in the game. After running for a moment, his next hit deals +20%. If Peter is in the match, he runs even faster.'],
    n: ['Águila de Patmos', 'Eagle of Patmos', 'Un águila que persigue al rival.', 'An eagle that homes in on the foe.'],
    s: ['Carrera al sepulcro', 'Race to the Tomb', 'Sprint relámpago que atraviesa al rival; también para volver al escenario.', 'Lightning sprint through the foe; also a recovery.'],
    u: ['Arrebatado en el Espíritu', 'Caught Up in the Spirit', 'Teletransporte hacia donde apuntes.', 'Teleports where you aim.'],
    d: ['Sello', 'Seal', 'Trampa que se arma y estalla al tocarla (máx. 3).', 'Trap that arms and bursts on contact (max 3).'],
  };

  // ======================= SANTO TOMÁS APÓSTOL =======================
  // bloques y andamios: plataformas temporales que se añaden al escenario
  function addTempPlat(M, P, life, owner, kind, draw) {
    P.temp = true;
    M.stage.plats.push(P);
    return shoot(owner, M, {
      kind, x: (P.x1 + P.x2) / 2, y: P.y, vx: 0, vy: 0, r: 1, life, solid: false, reflect: false, hit: null, back: true, plat: P,
      update(p) { p.x = (P.x1 + P.x2) / 2; p.y = P.y; },
      onDie(p, M) {
        const i = M.stage.plats.indexOf(P); if (i >= 0) M.stage.plats.splice(i, 1);
        for (const f of M.fighters) if (f.ground === P) { f.ground = null; if (['idle', 'walk', 'dash', 'run', 'crouch', 'land', 'skid'].includes(f.state)) f.setState('air'); }
        for (const it of M.items || []) if (it.ground === P) it.ground = null;
        M.fx.dust(p.x, P.y, 0, 2);
      },
      drawFn: (c, p) => draw(c, P, p),
    });
  }
  function drawBlock(c, P, p) {
    const x = P.x1, y = P.y, w = P.x2 - P.x1, h = P.depth, fade = p.life < 60 && (p.t >> 2) % 2;
    c.globalAlpha = fade ? 0.5 : 1;
    c.fillStyle = '#1e140e'; c.fillRect(x - 0.4, y - 0.4, w + 0.8, h + 0.8);
    c.fillStyle = '#a89070'; c.fillRect(x, y, w, h);
    c.fillStyle = '#c4ac88'; c.fillRect(x, y, w, 0.8);
    c.fillStyle = '#7a6448'; for (let yy = y + 3; yy < y + h; yy += 3) c.fillRect(x, yy, w, 0.4);
    for (let yy = y; yy < y + h; yy += 3) { const o = ((yy - y) / 3) % 2 ? 2.5 : 0; for (let xx = x + o; xx < x + w; xx += 5) c.fillRect(xx, yy, 0.4, 3); }
    c.globalAlpha = 1;
  }
  function drawScaffold(c, P, p) {
    const fade = p.life < 50 && (p.t >> 2) % 2; c.globalAlpha = fade ? 0.5 : 1;
    c.fillStyle = '#1e140e'; c.fillRect(P.x1 - 0.3, P.y - 0.3, P.x2 - P.x1 + 0.6, 2.2);
    c.fillStyle = '#9a6a3a'; c.fillRect(P.x1, P.y, P.x2 - P.x1, 1.6); c.fillStyle = '#c89058'; c.fillRect(P.x1, P.y, P.x2 - P.x1, 0.5);
    c.fillStyle = '#6a4424'; for (const x of [P.x1 + 1, P.x2 - 2]) c.fillRect(x, P.y + 1.6, 0.9, 8);
    c.strokeStyle = '#6a4424'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(P.x1 + 1.4, P.y + 9); c.lineTo(P.x2 - 1.6, P.y + 2); c.stroke();
    c.globalAlpha = 1;
  }
  const blocksOf = (M, f) => M.projs.filter((p) => p.kind === 'bloque' && p.owner === f && !p.dead && p.plat);
  CH.tomas = {
    id: 'tomas',
    name: ['Santo Tomás Apóstol', 'Saint Thomas the Apostle'],
    title: ['El constructor de la India', 'The Builder of India'],
    bio: ['Uno de los Doce. Tras tocar las llagas del Resucitado confesó: «¡Señor mío y Dios mío!». Carpintero de oficio, llevó el Evangelio hasta la India, donde murió atravesado por lanzas.', 'One of the Twelve. Touching the wounds of the Risen Lord he confessed: “My Lord and my God!” A carpenter by trade, he took the Gospel to India, where he died pierced by spears.'],
    app: { skin: '#b8865e', hair: '#4a2e18', hairStyle: 'curly', beard: 'short', beardC: '#4a2e18', robe: '#a8742a', mantle: '#5a7a3a', robeLen: 0.8, belt: '#4a2a14', sleeve: '#a8742a', longSleeve: false, bracer: '#5a3a22', foot: '#5a3a22', boots: '#5a3a22', halo: true, wpn: 'hammer' },
    alts: [{ robe: '#3a5a8a', mantle: '#c8902a' }, { robe: '#8a2a2a', mantle: '#d8d0b8' }],
    stats: { weight: 104, run: 1.85, dashInit: 1.95, air: 1.0, jumpV: 2.7, djumpV: 2.5 },
    style: 'sword', speed: 1.04, power: 1.08,
    specials: {
      // Clavos: abanico de tres clavos
      nspec: {
        anim: 'throwF', T: 30, S: 9, E: 10, iasa: 24, sfx: 'swing',
        ai: { kind: 'proj', range: [8, 50], dy: [-10, 6] },
        frame(f, M, mf) {
          if (mf !== 9) return;
          const h = hand(f);
          for (let i = -1; i <= 1; i++) shoot(f, M, { kind: 'clavo', x: h[0], y: h[1], vx: f.F * 2.9, vy: i * 0.45, r: 1.3, life: 24, hit: { d: 3, a: 40, bk: 28, kg: 30 },
            drawFn(c, p) { c.save(); c.translate(p.x, p.y); c.rotate(Math.atan2(p.vy, p.vx)); c.fillStyle = '#b8c0c8'; c.fillRect(-1.6, -0.25, 3.2, 0.5); c.fillRect(-1.8, -0.6, 0.5, 1.2); c.restore(); } });
        },
      },
      // Martillazo: si golpea uno de sus bloques, lo dispara como proyectil
      sspec: {
        anim: 'swingOver', T: 44, S: 12, E: 15, once: true, sfx: 'swingH',
        vel: [[4, 12, 1.8, null]],
        hits: [hb(12, 15, 'wT', 0, 0, 4.4, 13, 40, 52, 90, { fx: 'big' })],
        ai: { kind: 'melee' },
        frame(f, M, mf) {
          if (mf !== 12) return;
          for (const b of blocksOf(M, f)) {
            const P = b.plat, cx = (P.x1 + P.x2) / 2;
            if (Math.sign(cx - f.x) === f.F && Math.abs(cx - f.x) < 14 && f.y > P.y - 4 && f.y < P.y + P.depth + 10) {
              b.kill(M, true);
              shoot(f, M, { kind: 'bloqueLanzado', x: cx, y: P.y + P.depth / 2, vx: f.F * 2.8, vy: 0, r: 5, life: 60, pierce: 9, solid: false, reflect: false, hit: { d: 14, a: 40, bk: 55, kg: 85, fx: 'big' }, w: P.x2 - P.x1, h: P.depth,
                drawFn(c, p) { drawBlock(c, { x1: p.x - p.w / 2, y: p.y - p.h / 2, x2: p.x + p.w / 2, depth: p.h }, { life: 99, t: p.t }); } });
              M.shake(5); sfx('rock');
              break;
            }
          }
        },
      },
      // Andamio: construye una tabla bajo sus pies y salta desde ella
      uspec: {
        anim: 'swingUp', T: 50, S: 4, E: 20, ledge: 6, helpless: true, drift: 0.9, sfx: 'swingH',
        vel: [[6, 22, null, -2.95]],
        hits: [hb(6, 18, 'wT', 0, 0, 3.8, 3, 85, 30, 20, { rehit: 5 }), hb(19, 21, 'wT', 0, 0, 4.4, 6, 85, 50, 88)],
        ai: { kind: 'recover', up: 66, side: 16 },
        frame(f, M, mf) {
          if (mf !== 4) return;
          if (M.projs.some((p) => p.kind === 'andamio' && p.owner === f && !p.dead)) return;
          if (f.ground) return;
          addTempPlat(M, { x1: f.x - 7, x2: f.x + 7, y: f.y + 0.5, depth: 2, soft: true }, 240, f, 'andamio', drawScaffold);
          sfx('rock');
        },
      },
      // Construir: levanta un bloque de piedra delante (máx. 2). Sirve de muro y de plataforma
      dspec: {
        anim: 'slam', T: 40, S: 12, E: 14, iasa: 34, sfx: 'swingH',
        ai: { kind: 'trap', range: [6, 22] },
        hits: [hb(12, 14, 'wT', 0, 0, 3.2, 5, 80, 40, 50)],
        frame(f, M, mf) {
          if (mf !== 13) return;
          const x = f.x + f.F * 11, gy = groundY(M, x, f.y);
          if (gy === null || Math.abs(gy - f.y) > 4) { M.fx.smoke(x, f.y - 3); return; }
          const P = { x1: x - 5, x2: x + 5, y: gy - 12, depth: 12, soft: false };
          if (M.fighters.some((o) => o.isAlive() && o.x > P.x1 - 2.4 && o.x < P.x2 + 2.4 && o.y > P.y && o.y - 9 < gy)) { M.fx.smoke(x, gy - 4); return; }
          const olds = blocksOf(M, f); if (olds.length >= 2) olds[0].kill(M);
          addTempPlat(M, P, 600, f, 'bloque', drawBlock);
          M.shake(3); sfx('rock'); M.fx.dust(x, gy, 0, 2);
        },
      },
    },
    ultra: gatherUltra({
      name: ['El Palacio del Rey', "The King's Palace"],
      line: ['«¡Señor mío y Dios mío!»', '“My Lord and my God!”'],
      hit: { d: 30, a: 80, bk: 82, kg: 90 },
      sfx: 'rock',
      draw(c, d, t) {
        // levanta un palacio alrededor de las víctimas y se derrumba sobre ellas
        const k = clamp((t - 20) / 60, 0, 1), fall = t > 135 ? (t - 135) * 2.2 : 0;
        const x0 = d.cx - 22, w = 44, top = -60;
        for (let row = 0; row < 12; row++) {
          if (row / 12 > k) break;
          const y = -4 - row * 5 + (fall ? fall * (1 + row * 0.15) : 0);
          for (let i = 0; i < 9; i++) { if (row > 6 && (i < 2 || i > 6)) continue; c.fillStyle = (row + i) % 2 ? '#c4ac88' : '#a89070'; c.fillRect(x0 + i * 5 + (row % 2 ? 2.5 : 0), y, 4.6, 4.6); }
        }
        if (k >= 1 && !fall) { c.fillStyle = '#d8a830'; c.fillRect(d.cx - 0.6, top + 2, 1.2, 8); c.fillRect(d.cx - 2.4, top + 4, 4.8, 1.2); }
      },
    }),
  };
  MI.tomas = {
    trait: ['builder', 'Arquitecto', 'Architect', 'Construye bloques de piedra que sirven de muro y plataforma, y andamios en el aire.', 'Builds stone blocks that act as walls and platforms, and scaffolds in midair.'],
    n: ['Clavos', 'Nails', 'Abanico de tres clavos.', 'A fan of three nails.'],
    s: ['Martillazo', 'Hammer Blow', 'Golpe fuerte; si da a su bloque, lo dispara.', 'Heavy blow; hits his block to launch it.'],
    u: ['Andamio', 'Scaffold', 'Pone una tabla bajo sus pies y sube.', 'Places a plank underfoot and rises.'],
    d: ['Construir', 'Build', 'Levanta un bloque de piedra delante (máx. 2).', 'Raises a stone block ahead (max 2).'],
  };

  for (const id of ['ilya', 'sergio', 'espiridon', 'crisostomo', 'simon', 'teologo', 'tomas']) CH[id].trait = MI[id].trait[0];
})();
