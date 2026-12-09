// Super Bible Bros — personajes VII. Cada uno parte de un arquetipo distinto de los juegos de pelea de plataformas
// y trae golpes normales propios, para que no se sientan iguales:
// San Miguel (rehecho: espada larguísima, llamas de tres niveles, ala de fuego cuando va perdiendo),
// Jonás (pequeño de muchos saltos que se traga al rival y copia su especial) y
// Melquisedec (rey y sacerdote: cambia de postura y con ella de peso, velocidad y especiales).
(function () {
  'use strict';
  const hb = H.hb, P = H.pose, TAU = Math.PI * 2, clamp = H.clamp, lerp = H.lerp, sign = H.sign;
  const CH = H.CHARS;
  const shoot = H.shoot, countProj = H.countProj, hand = H.handPos, holdCharge = H.holdCharge, ground = H.groundBelow;
  const MI = (H.MOVEINFO = H.MOVEINFO || {});
  const sfx = (n, v) => H.Audio.sfx(n, v);
  const BAD = ['ko', 'respawn', 'locked', 'out'];
  const foes = (M, f) => M.fighters.filter((o) => o !== f && o.isAlive() && o.team !== f.team && !BAD.includes(o.state));
  const nearest = (M, f) => { let b = null, bd = 1e9; for (const o of foes(M, f)) { const d = Math.hypot(o.x - f.x, o.y - f.y); if (d < bd) { bd = d; b = o; } } return b; };
  function glow(c, x, y, r, col, a) {
    if (r <= 0) return;
    const g = c.createRadialGradient(x, y, 0.5, x, y, r);
    g.addColorStop(0, H.rgba(col, a)); g.addColorStop(1, H.rgba(col, 0));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  // golpe en un círculo (para golpes cuya posición se decide al momento); 'once' evita repetir víctima
  function strike(f, M, x, y, r, h, once) {
    let n = 0;
    for (const v of foes(M, f)) {
      if (!v.canBeHit()) continue;
      if (once && once.has(v)) continue;
      const b = v.hurtbox();
      if (!H.circRect(x, y, r, b[0], b[1], b[2], b[3])) continue;
      if (once) once.add(v);
      M.applyHit(f, v, h, v.x, v.y - 7, null);
      n++;
    }
    return n;
  }
  const strikeF = (f, M, dx, dy, r, h, once) => strike(f, M, f.x + f.F * dx, f.y + dy, r, h, once);
  // plataforma principal y dirección para que la CPU vuelva
  const mainPlat = (M) => M.stage.plats.filter((q) => !q.soft).sort((a, b) => (b.x2 - b.x1) - (a.x2 - a.x1))[0];
  function stickDir(f, M, cpuHome) {
    const main = mainPlat(M);
    if (f.cpu && cpuHome && main && (f.x < main.x1 || f.x > main.x2 || f.y > main.y + 1)) {
      const tx = clamp(f.x, main.x1 + 6, main.x2 - 6), ty = main.y - 8, l = Math.hypot(tx - f.x, ty - f.y) || 1;
      return [(tx - f.x) / l, (ty - f.y) / l];
    }
    const m = Math.hypot(f.ix, f.iy);
    return m < 0.35 ? null : [f.ix / m, f.iy / m];
  }
  // avanza en línea recta y se detiene al tocar suelo
  function glide(f, M, d, sp) {
    const oy = f.y;
    f.x += d[0] * sp; f.y += d[1] * sp;
    for (const q of M.stage.plats) {
      if (f.x < q.x1 || f.x > q.x2) continue;
      if (d[1] > 0 && oy <= q.y + 0.5 && f.y >= q.y && !(q.soft && f.iy > 0.5)) { f.y = q.y; return true; }
      if (!q.soft && f.y > q.y && f.y < q.y + (q.depth || 2) + 6) { f.y = q.y; return true; }
    }
    f.vx = 0; f.vy = 0; if (d[1] < 0) f.ground = null;
    return false;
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
  // ocultar a un luchador (tragado por el pez de Jonás)
  const MP = H.Match.prototype, df0 = MP.drawFighter;
  MP.drawFighter = function (g, f, V) { if (f.hidden) return; df0.call(this, g, f, V); };
  H.K7 = { glow, strike, strikeF, foes, nearest, stickDir, glide, gatherUltra, mainPlat, sfx };

  // ---------- armas nuevas ----------
  Object.assign(H.WPN, {
    espadaLarga: { len: 10.5, grip: 0, idle: 30 },
    ancla: { len: 5.2, grip: 0.08, idle: 60 },
    pincel: { len: 6.2, grip: 0.25, idle: 80 },
    arco: { len: 5.6, grip: 0.5, idle: 0 },
    garrote: { len: 5.6, grip: 0.05, idle: 50 },
    calamo: { len: 3.4, grip: 0.1, idle: 30 },
    cetro: { len: 6, grip: 0.2, idle: 90 },
  });
  const OUT = '#1a0e10';
  const dw0 = H.drawWeapon;
  H.drawWeapon = function (c, name, hnd, ang, s, F, t) {
    const W = H.WPN[name];
    if (!W || !['espadaLarga', 'ancla', 'pincel', 'arco', 'garrote', 'calamo', 'cetro'].includes(name)) return dw0.call(this, c, name, hnd, ang, s, F, t);
    const r = ang * H.D2R, d = [F * Math.sin(r), Math.cos(r)], n = [-d[1], d[0]];
    const L = W.len * s;
    const a = [hnd[0] - d[0] * L * W.grip, hnd[1] - d[1] * L * W.grip];
    const Pt = (u, v) => [a[0] + d[0] * u + n[0] * v, a[1] + d[1] * u + n[1] * v];
    const ln = (p, q, w, col) => { c.lineCap = 'round'; c.strokeStyle = OUT; c.lineWidth = w + 0.5 * s; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); };
    const pg = (pts, col) => { c.fillStyle = col; c.strokeStyle = OUT; c.lineWidth = 0.3 * s; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); c.stroke(); };
    const dt = (p, rr, col) => { c.fillStyle = col; c.strokeStyle = OUT; c.lineWidth = 0.3 * s; c.beginPath(); c.arc(p[0], p[1], rr, 0, TAU); c.fill(); c.stroke(); };
    switch (name) {
      case 'espadaLarga': {
        // la espada de fuego del Arcángel: hoja larguísima y estrecha
        pg([Pt(0.8 * s, -0.32 * s), Pt(L - 1.4 * s, -0.3 * s), Pt(L, 0.15 * s), Pt(L - 1.4 * s, 0.3 * s), Pt(0.8 * s, 0.32 * s)], '#f4f0e0');
        c.globalAlpha = 0.55 + 0.25 * Math.sin((t || 0) * 0.3); ln(Pt(1.2 * s, 0), Pt(L - 0.8 * s, 0), 0.22 * s, '#ff9a2a'); c.globalAlpha = 1;
        ln(Pt(0.6 * s, -1.3 * s), Pt(0.6 * s, 1.3 * s), 0.45 * s, '#e0b040');
        ln(Pt(-1.5 * s, 0), Pt(0.5 * s, 0), 0.42 * s, '#5a2a1a');
        dt(Pt(-1.7 * s, 0), 0.4 * s, '#e0b040');
        break;
      }
      case 'ancla': {
        ln(Pt(0, 0), Pt(L, 0), 0.5 * s, '#7a828c');
        ln(Pt(L - 0.3 * s, -2.2 * s), Pt(L - 0.3 * s, 2.2 * s), 0.55 * s, '#7a828c');
        ln(Pt(L - 0.3 * s, -2.2 * s), Pt(L - 1.6 * s, -2.6 * s), 0.5 * s, '#7a828c');
        ln(Pt(L - 0.3 * s, 2.2 * s), Pt(L - 1.6 * s, 2.6 * s), 0.5 * s, '#7a828c');
        ln(Pt(1 * s, -1 * s), Pt(1 * s, 1 * s), 0.45 * s, '#7a828c');
        dt(Pt(-0.4 * s, 0), 0.55 * s, '#9aa2ac');
        break;
      }
      case 'pincel': {
        ln(Pt(0, 0), Pt(L - 1.2 * s, 0), 0.32 * s, '#b07a3a');
        ln(Pt(L - 1.3 * s, 0), Pt(L - 0.9 * s, 0), 0.4 * s, '#c8c8d0');
        pg([Pt(L - 0.9 * s, -0.4 * s), Pt(L + 0.6 * s, -0.25 * s), Pt(L + 1.1 * s, 0), Pt(L + 0.6 * s, 0.25 * s), Pt(L - 0.9 * s, 0.4 * s)], '#c8302a');
        break;
      }
      case 'arco': {
        const tip1 = Pt(0, 0), tip2 = Pt(L, 0), mid = Pt(L / 2, -1.4 * s);
        c.lineCap = 'round';
        for (const [w, col] of [[0.9 * s, OUT], [0.45 * s, '#8a5a2a']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(tip1[0], tip1[1]); c.quadraticCurveTo(mid[0] * 2 - (tip1[0] + tip2[0]) / 2, mid[1] * 2 - (tip1[1] + tip2[1]) / 2, tip2[0], tip2[1]); c.stroke(); }
        c.strokeStyle = '#e8e0cc'; c.lineWidth = 0.15 * s; c.beginPath(); c.moveTo(tip1[0], tip1[1]); c.lineTo(tip2[0], tip2[1]); c.stroke();
        break;
      }
      case 'garrote': {
        ln(Pt(0, 0), Pt(L * 0.6, 0), 0.5 * s, '#6a4424');
        pg([Pt(L * 0.55, -0.6 * s), Pt(L, -1 * s), Pt(L + 0.4 * s, 0), Pt(L, 1 * s), Pt(L * 0.55, 0.6 * s)], '#7a5030');
        dt(Pt(L * 0.8, -0.7 * s), 0.25 * s, '#4a2e18'); dt(Pt(L * 0.9, 0.6 * s), 0.25 * s, '#4a2e18');
        break;
      }
      case 'calamo': {
        ln(Pt(0, 0), Pt(L, 0), 0.3 * s, '#d8c08a');
        pg([Pt(L, -0.25 * s), Pt(L + 0.9 * s, 0), Pt(L, 0.25 * s)], '#2a1a14');
        break;
      }
      case 'cetro': {
        ln(Pt(0, 0), Pt(L, 0), 0.4 * s, '#d8a840');
        dt(Pt(L + 0.6 * s, 0), 0.9 * s, '#e8f0ff');
        glow(c, ...Pt(L + 0.6 * s, 0), 2.4 * s, '#fff4c0', 0.5);
        break;
      }
    }
  };

  // =====================================================================
  // SAN MIGUEL ARCÁNGEL (rehecho) — espada larguísima (mucho alcance, golpes algo más lentos),
  // llamas que se cargan en tres niveles, llamas en sombra que rodean al rival, golpe de ala en
  // cualquier dirección (o una ráfaga de tajos), y una barrera que devuelve el golpe.
  // Ala de fuego: si va perdiendo, gana un salto extra, más velocidad y superarmadura al cargar smash.
  // =====================================================================
  const MG = CH.miguel;
  MG.app = Object.assign({}, MG.app, { wpn: 'espadaLarga' });
  MG.stats = Object.assign({}, MG.stats, { weight: 92, run: 2.0, dashInit: 2.1, fall: 1.9, ff: 3.0 });
  MG.speed = 1.0; MG.power = 1.05;
  MG.normals = {
    // estocada larguísima: la punta es la que más pega
    fsmash: { anim: 'thrust', T: 58, charge: 12, hits: [hb(17, 20, 'wT', 0.6, 0, 3.6, 19, 361, 34, 98, { fx: 'fire' }), hb(17, 20, 'wM', 0, 0, 2.6, 13, 361, 30, 88)], sfx: 'swingH' },
    dtilt: { anim: 'swingLow', T: 30, hits: [hb(8, 10, 'wT', 0, 0, 3.2, 8, 30, 36, 64, { fx: 'fire' }), hb(8, 10, 'wM', 0, 0, 2.4, 6, 30, 34, 60)], crouchEnd: true, sfx: 'swing' },
    fair: { anim: 'swingF', air: true, T: 42, landLag: 14, hits: [hb(10, 13, 'wT', 0, 0, 3.6, 13, 361, 30, 98, { fx: 'fire' }), hb(10, 13, 'wM', 0, 0, 2.8, 10, 361, 26, 92)], sfx: 'swingH' },
    // estocada hacia abajo: alza la espada y la clava bajo sus pies; la punta al principio hunde (meteoro)
    dair: {
      air: true, T: 44, landLag: 16, sfx: 'swingH',
      pose(f, mf) {
        const up = P({ t: -4, h: -4, fa1: 168, fa2: 8, w: 4, ba1: 130, ba2: 20, fl1: 70, fl2: -100, bl1: 40, bl2: -90 });
        const dn = P({ t: 10, h: 8, fa1: 12, fa2: 0, w: -12, ba1: 20, ba2: 10, fl1: 40, fl2: -70, bl1: 20, bl2: -60 });
        if (mf < 9) return H.lerpPose(H.BASE, up, Math.min(1, mf / 6), {});
        if (mf < 12) return H.lerpPose(up, dn, (mf - 8) / 3, {});
        return dn;
      },
      hits: [
        hb(10, 12, 'wT', 0, 0, 3.4, 16, 270, 22, 84, { fx: 'fire', lag: 1.3 }),
        hb(10, 12, 'wM', 0, 0, 2.6, 11, 60, 30, 80, { fx: 'fire' }),
        hb(13, 22, 'wT', 0, 0, 2.8, 8, 65, 26, 70),
      ],
      drawFront(c, f) { if (f.mf >= 9 && f.mf <= 14) { const h = hand(f); glow(c, h[0], h[1] + 6, 6, '#ffb050', 0.4); } },
    },
  };
  MG.tick = function (f, M, tr) {
    // ala de fuego: va perdiendo en vidas, o lleva mucho daño
    let best = 0;
    for (const o of M.fighters) if (o !== f && o.team !== f.team) best = Math.max(best, o.stocks);
    const on = !M.training && (f.stocks < best || f.damage >= 120);
    if (!tr.base) tr.base = { run: f.st.run, dashInit: f.st.dashInit, air: f.st.air, jumps: f.st.jumps };
    if (on && !tr.wing) {
      tr.wing = true;
      Object.assign(f.st, { run: tr.base.run * 1.1, dashInit: tr.base.dashInit * 1.1, air: tr.base.air * 1.1, jumps: tr.base.jumps + 1 });
      if (f.state !== 'respawn') { M.fx.text(f.x, f.y - 24, H.L('¡Ala de fuego!', 'Wing of Fire!'), '#ffb050', 5, 60); M.fx.ring(f.x, f.y - 8, '#ff9a2a', 12); sfx('fire'); }
    } else if (!on && tr.wing) { tr.wing = false; Object.assign(f.st, tr.base); }
    if (tr.wing) {
      if (f.state === 'attack' && /smash$/.test(f.mname || '') && f.mf <= (f.move.S || 10)) f.armor = Math.max(f.armor || 0, 70);
      if (f.t % 7 === 0) M.fx.ember(f.x - f.F * 4 + H.rand(-2, 2), f.y - H.rand(8, 15));
    }
  };
  MG.powerFn = (f, tr) => (tr.wing ? 1.08 : 1);
  MG.drawTrait = function (g, f, M, tr) {
    if (!tr.wing || f.state === 'ultra') return;
    const sc = f.app.scale || 1, x = f.x - f.F * 2 * sc, y = f.y - 11 * sc, fl = Math.sin(f.t * 0.2) * 2;
    g.save(); g.globalAlpha = 0.55 + 0.2 * Math.sin(f.t * 0.3);
    g.fillStyle = '#ff7a20';
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - f.F * 10, y - 12 + fl, x - f.F * 18, y - 6 + fl); g.quadraticCurveTo(x - f.F * 12, y - 2, x - f.F * 16, y + 4 + fl); g.quadraticCurveTo(x - f.F * 8, y + 2, x, y + 3); g.fill();
    g.fillStyle = '#ffe08a'; g.globalAlpha *= 0.6;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - f.F * 8, y - 8 + fl, x - f.F * 12, y - 4 + fl); g.quadraticCurveTo(x - f.F * 6, y, x, y + 2); g.fill();
    g.restore();
  };
  // niveles del fulgor: azul, rojo y morado
  const FL = {
    1: { c: '#3a8aff', c2: '#d8ecff', name: ['¡Fulgor!', 'Flare!'] },
    2: { c: '#ff3a24', c2: '#ffd8a8', name: ['¡Megafulgor!', 'Megaflare!'] },
    3: { c: '#a63aff', c2: '#f2d8ff', name: ['¡Gigafulgor!', 'Gigaflare!'] },
  };
  const flLv = (ch) => (ch >= 90 ? 3 : ch >= 35 ? 2 : 1);
  function flDraw(c, p, lv, pulse) {
    const C = FL[lv];
    glow(c, p.x, p.y, p.r * 2.6 * pulse, C.c, 0.7);
    c.fillStyle = C.c; c.beginPath(); c.arc(p.x, p.y, p.r * 0.85, 0, TAU); c.fill();
    c.fillStyle = C.c2; c.beginPath(); c.arc(p.x, p.y, p.r * 0.5, 0, TAU); c.fill();
  }
  // estallido del fulgor (crece y se apaga); el morado es enorme
  function flBoom(f, M, x, y, lv) {
    const C = FL[lv], R = lv === 3 ? 15 : lv === 2 ? 9 : 5.5;
    const H3 = lv === 3 ? { d: 24, a: 45, bk: 60, kg: 92, fx: 'fire', lag: 1.5 } : lv === 2 ? { d: 14, a: 45, bk: 46, kg: 80, fx: 'fire', lag: 1.2 } : { d: 8, a: 55, bk: 40, kg: 70, fx: 'fire' };
    shoot(f, M, {
      kind: 'fulgorBoom', x, y, vx: 0, vy: 0, r: 2, life: lv === 3 ? 34 : 24, solid: false, reflect: false, pierce: 9,
      hit: H3,
      update(p) { p.r = Math.min(R, 2 + p.t * (R / 8)); if (p.t === 1) { M.shake(lv * 3); sfx('fire'); if (lv > 1) sfx('hit', lv); } if (p.t > 12) p.hit = null; },
      drawFn(c, p) { const k = 1 - p.t / p.life0; glow(c, p.x, p.y, p.r * 2.1, C.c, 0.85 * k); glow(c, p.x, p.y, p.r * 1.1, C.c2, 0.9 * k); },
    }).life0 = lv === 3 ? 34 : 24;
  }
  MG.specials = Object.assign({}, MG.specials, {
    // Fulgor / Megafulgor / Gigafulgor: mantén para cargar. El color de la carga dice el nivel:
    // AZUL (fulgor: se pega al rival y estalla), ROJO (megafulgor: estalla al tocar) y MORADO
    // (gigafulgor: una esfera lenta que revienta en una explosión enorme).
    nspec: {
      anim: 'cast', T: 42, S: 12, E: 14, iasa: 32, sfx: 'fire',
      ai: { kind: 'proj', range: [16, 120], dy: [-14, 8], charge: 70 },
      frame(f, M, mf) {
        if (holdCharge(f, mf, 10, 90)) {
          const ch = f.mvar.ch;
          if (ch === 35) { M.fx.ring(f.x, f.y - 8, FL[2].c, 8); sfx('chargeFull'); }
          if (ch === 90) { M.fx.ring(f.x, f.y - 8, FL[3].c, 12); M.shake(3); }
          if (ch % 4 === 0) M.fx.spark(f.x + H.rand(-5, 5), f.y - H.rand(2, 16), FL[flLv(ch)].c, 0.5);
          if (!f.ground) f.vy = Math.min(f.vy, 0.5);
          return;
        }
        if (mf !== 12) return;
        const ch = f.mvar.ch || 0, lv = flLv(ch), h = hand(f), C = FL[lv];
        M.fx.text(f.x, f.y - 22, H.T(C.name), C.c2, lv + 2, 36);
        if (lv === 1) {
          // fulgor: uno a la vez; se pega al rival y estalla después
          if (countProj(M, f, 'fulgor') > 0) { M.fx.spark(h[0], h[1], C.c, 0.5); return; }
          shoot(f, M, {
            kind: 'fulgor', x: h[0] + f.F * 2, y: h[1], vx: f.F * 1.9, vy: 0, r: 2, life: 100, solid: true, pierce: 1,
            hit: { d: 2, a: 70, bk: 2, kg: 0, fx: 'fire', lag: 0.6 },
            update(p, M) {
              if (p.stuck) {
                const v = p.stuck;
                p.x = v.x; p.y = v.y - 8; p.vx = p.vy = 0;
                if (p.t - p.t0 >= 40 || !v.isAlive() || v.state === 'ko') { flBoom(f, M, p.x, p.y, 1); p.kill(M, true); }
                return;
              }
              const tg = nearest(M, f);
              if (tg && p.t > 6) { const dy = tg.y - 7 - p.y; p.vy = clamp(p.vy + Math.sign(dy) * 0.05, -0.7, 0.7); }
            },
            onHit(p, v) { p.stuck = v; p.t0 = p.t; p.hit = null; p.life = 999; p.solid = false; },
            onDie(p, M, silent) { if (!silent && !p.stuck) flBoom(f, M, p.x, p.y, 1); },
            drawFn(c, p) { flDraw(c, p, 1, p.stuck ? 1 + 0.4 * Math.sin(p.t * 0.8) : 1); },
          });
          return;
        }
        // megafulgor (rojo) y gigafulgor (morado): esfera que revienta al tocar o al apagarse
        shoot(f, M, {
          kind: lv === 3 ? 'gigafulgor' : 'megafulgor', x: h[0] + f.F * 3, y: h[1] - (lv === 3 ? 2 : 0), vx: f.F * (lv === 3 ? 0.9 : 1.5), vy: 0,
          r: lv === 3 ? 4.5 : 3, life: lv === 3 ? 56 : 64, solid: true, reflect: lv !== 3,
          hit: { d: 1, a: 60, bk: 4, kg: 0, fx: 'fire', lag: 0.4 },
          onDie(p, M) { if (!p.boomed) { p.boomed = true; flBoom(p.owner || f, M, p.x, p.y, lv); } },
          update(p, M) { if (p.t % 2 === 0) M.fx.spark(p.x + H.rand(-p.r, p.r), p.y + H.rand(-p.r, p.r), C.c, 0.3); },
          drawFn(c, p) { flDraw(c, p, lv, 1); },
        });
        if (lv === 3) { M.shake(4); sfx('dark'); }
      },
      drawBack(c, f) {
        const ch = f.mvar && f.mvar.ch;
        if (f.mf > 12 || !ch) return;
        const C = FL[flLv(ch)], h = hand(f), k = Math.min(1, ch / 90);
        // aura de carga alrededor del arcángel, del color del nivel
        glow(c, f.x, f.y - 8, 9 + k * 5 + Math.sin(f.t * 0.5), C.c, 0.35 + 0.2 * k);
        glow(c, h[0], h[1], 2.5 + ch * 0.06, C.c2, 0.8);
      },
    },
    // Llamas en sombra: tres llamas buscan al rival, lo rodean y estallan
    sspec: {
      anim: 'cast', T: 44, S: 14, E: 16, iasa: 38, sfx: 'dark',
      ai: { kind: 'proj', range: [20, 120], dy: [-24, 12] },
      frame(f, M, mf) {
        if (!f.ground) f.vy = Math.min(f.vy, 0.6);
        if (mf !== 14) return;
        if (countProj(M, f, 'sombra') > 0) { M.fx.spark(f.x + f.F * 5, f.y - 8, '#ff9a2a', 0.5); return; }
        const tg = nearest(M, f), h = hand(f);
        for (let i = 0; i < 3; i++) {
          shoot(f, M, {
            kind: 'sombra', x: h[0], y: h[1], vx: f.F * 1.3, vy: -0.9 + i * 0.9, r: 2, life: 160, solid: false, pierce: 0, tg, i,
            hit: { d: 5, a: 70, bk: 38, kg: 52, fx: 'fire' },
            update(p, M) {
              const tg = p.tg;
              if (!tg || !tg.isAlive() || tg.state === 'respawn') { p.vx *= 0.96; p.vy *= 0.96; return; }
              if (p.t < 26) {
                p.vx = clamp(p.vx + (tg.x - p.x) * 0.01, -2.4, 2.4); p.vy = clamp(p.vy + (tg.y - 7 - p.y) * 0.01, -2.4, 2.4);
              } else if (p.t < 100) {
                const a = p.t * 0.13 + p.i * 2.09, tx = tg.x + Math.cos(a) * 11, ty = tg.y - 7 + Math.sin(a) * 8;
                p.vx = (tx - p.x) * 0.25; p.vy = (ty - p.y) * 0.25;
              } else { p.vx = (tg.x - p.x) * 0.5; p.vy = (tg.y - 7 - p.y) * 0.5; p.r = 4.5; }
            },
            onDie(p, M) { M.fx.burst(p.x, p.y, '#ff8a2a', 0.7); },
            drawFn(c, p) { glow(c, p.x, p.y, 5, '#7a1a2a', 0.7); glow(c, p.x, p.y, 3, '#ff9a2a', 0.7); c.fillStyle = '#2a0a10'; c.beginPath(); c.arc(p.x, p.y, 1.2, 0, TAU); c.fill(); },
          });
        }
      },
    },
    // Golpe de ala: elige dirección y cruza el aire con la espada; sin dirección, ráfaga de tajos
    uspec: {
      T: 48, S: 10, E: 26, ledge: 14, helpless: true, drift: 0.8, grav: 0, sfx: 'wind',
      pose: (f, mf) => (mf < 10 ? P({ t: 20, fa1: -40, fa2: 30, ba1: 30, ba2: 60, w: 160, fl1: 50, fl2: -90, bl1: 10, bl2: -70, y: 2 }) : f.mvar.d ? P({ t: 10, fa1: 90, fa2: 0, w: 90, ba1: -60, ba2: 20, fl1: -10, fl2: -20, bl1: -30, bl2: -10 }) : P({ r: -(mf * 40) % 360, fa1: 90, fa2: 0, w: 90, ba1: -90, t: 0 })),
      ai: { kind: 'recover', up: 66, side: 52 },
      start(f) { f.vx *= 0.3; f.vy = Math.min(f.vy, 0); },
      frame(f, M, mf) {
        if (mf < 10) { f.vy = Math.min(f.vy + 0.02, 0.15); f.vx *= 0.85; if (mf % 2) M.fx.ember(f.x + H.rand(-3, 3), f.y - H.rand(2, 12)); return; }
        if (mf === 10) { f.mvar.d = stickDir(f, M, true); f.mvar.once = new Set(); if (f.mvar.d) { if (f.mvar.d[0]) f.F = sign(f.mvar.d[0]); sfx('swingH'); } }
        const d = f.mvar.d;
        if (d && mf <= 18 && !f.mvar.stop) {
          if (glide(f, M, d, 5.4)) f.mvar.stop = 1;
          strikeF(f, M, 4, -7, 7, { d: 11, a: 50, bk: 44, kg: 80, fx: 'fire', burn: 45 }, f.mvar.once);
          M.fx.add({ k: 'dot', x: f.x, y: f.y - 7, vx: 0, vy: 0, life: 14, max: 14, r: 1.6, c: '#ff9a2a' });
        }
        if (!d && mf <= 30) {
          f.vy = -0.55; f.vx = 0;
          if (mf % 3 === 0 && mf < 28) strikeF(f, M, 2, -8, 9, { d: 2, a: 85, bk: 24, kg: 8, fx: 'fire' });
          if (mf === 30) { strikeF(f, M, 2, -10, 10, { d: 6, a: 80, bk: 52, kg: 92, fx: 'fire' }); M.fx.ring(f.x, f.y - 10, '#ffb050', 10); }
        }
        if (mf > 18 && d) f.vy = Math.min(f.vy + 0.08, 0.8);
      },
      drawBack(c, f) {
        if (f.mf >= 10 && !f.mvar.d && f.mf <= 30) { c.strokeStyle = 'rgba(255,180,80,.6)'; c.lineWidth = 0.6; for (let i = 0; i < 4; i++) { const a = f.mf * 0.9 + i * 1.57; c.beginPath(); c.arc(f.x, f.y - 8, 9, a, a + 0.9); c.stroke(); } }
      },
    },
    // Escudo de luz: refleja proyectiles y, si te golpean, contraataca con un tajo a ambos lados
    dspec: {
      T: 40, S: 5, E: 28, counter: [5, 28], reflect: [5, 28], reflectR: 9, reflectX: 1, sfx: 'shield', wpn: 'espadaLarga',
      pose: () => P({ t: -6, fa1: 150, fa2: 10, w: 90, ba1: 60, ba2: 70, fl1: 20, fl2: -20, bl1: -20, bl2: -20 }),
      ai: { kind: 'counter' },
      frame(f, M, mf) { if (!f.ground) f.vy = Math.min(f.vy, 0.4); },
      drawBack(c, f) { if (f.mf >= 5 && f.mf <= 28) { c.strokeStyle = H.rgba('#fff0b0', 0.5 + 0.3 * Math.sin(f.mf)); c.lineWidth = 0.6; c.beginPath(); c.arc(f.x + f.F * 2, f.y - 8, 9, 0, TAU); c.stroke(); glow(c, f.x + f.F * 2, f.y - 8, 10, '#fff0b0', 0.25); } },
      onCounter(me, att, h, M, proj) {
        me.F = sign((proj ? proj.x : att.x) - me.x) || me.F;
        if (att && !proj) att.freeze = 20;
        me.startMove('escudoTajo'); me.intang = 16;
        M.fx.ring(me.x, me.y - 7, '#fff0b0', 10); M.fx.text(me.x, me.y - 22, H.L('¡Quién como Dios!', 'Who is like God!'), '#fff0b0', 4, 46);
        sfx('counter'); M.slow = Math.max(M.slow, 8);
      },
    },
    escudoTajo: { anim: 'sweep2', T: 36, wpn: 'espadaLarga', hits: [hb(5, 9, 'wT', 0, 0, 4, 14, 40, 60, 84, { fx: 'fire' }), hb(5, 9, 'wM', 0, 0, 3.2, 12, 40, 58, 80, { fx: 'fire' }), hb(5, 9, 'body', -6, -6, 5, 12, 40, 58, 80, { g: 1, dir: -1 })], sfx: 'swingH' },
  });
  MI.miguel = {
    trait: ['ala', 'Ala de fuego', 'Wing of Fire', 'Espada larguísima; su aéreo abajo clava la espada y hunde. Si va perdiendo (o pasa de 120 %): salto extra, más velocidad y superarmadura al cargar smash.', 'A very long sword; his down-air plunges it and spikes. When behind (or above 120%): extra jump, more speed and super armor while charging smashes.'],
    n: ['Fulgor', 'Flare', 'Mantén para cargar. AZUL: fulgor que se pega y estalla. ROJO: megafulgor que revienta al tocar. MORADO: gigafulgor, explosión enorme.', 'Hold to charge. BLUE: a flare that sticks and bursts. RED: a megaflare that blows up on contact. PURPLE: gigaflare, a huge explosion.'],
    s: ['Llamas en sombra', 'Shadow Flames', 'Tres llamas buscan al rival, lo rodean y estallan.', 'Three flames seek the foe, circle them and burst.'],
    u: ['Golpe de ala', 'Wing Strike', 'Cruza el aire hacia donde apuntes; sin dirección, ráfaga de tajos.', 'Dash through the air where you aim; with no direction, a flurry of slashes.'],
    d: ['Escudo de luz', 'Shield of Light', 'Refleja proyectiles; si te golpean, tajo a ambos lados.', 'Reflects projectiles; if struck, slashes both sides.'],
  };
  MG.trait = 'ala';

  // el gran pez (mirando a +x, boca a la derecha); open: 0..1 abre la mandíbula
  function drawGreatFish(c, x, y, F, sc, open, t, clipX) {
    c.save(); c.translate(x, y); c.scale(F * sc, sc);
    if (clipX !== undefined) { c.beginPath(); c.rect(clipX, -60, 200, 120); c.clip(); }
    const OUTL = '#0a1a24', body = '#2e6a8a', back = '#1e4a66', belly = '#bcd8e0';
    const sw = Math.sin((t || 0) * 0.12) * 4;
    c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = OUTL; c.lineWidth = 1.6;
    const jaw = 4 + open * 20;
    // aleta de la cola
    c.fillStyle = back;
    c.beginPath(); c.moveTo(-60, -5); c.quadraticCurveTo(-74, -16, -86 + sw * 0.4, -30 + sw); c.quadraticCurveTo(-78, -6, -76, 0); c.quadraticCurveTo(-78, 6, -86 - sw * 0.4, 28 + sw); c.quadraticCurveTo(-74, 16, -60, 5); c.closePath(); c.fill(); c.stroke();
    // aleta dorsal
    c.beginPath(); c.moveTo(-4, -25); c.quadraticCurveTo(-14, -40, -30, -38); c.quadraticCurveTo(-26, -30, -32, -22); c.closePath(); c.fill(); c.stroke();
    // cuerpo
    c.fillStyle = body;
    c.beginPath();
    c.moveTo(42, -6);
    c.bezierCurveTo(40, -20, 24, -28, 2, -27);
    c.bezierCurveTo(-24, -26, -46, -18, -62, -6);
    c.lineTo(-62, 6);
    c.bezierCurveTo(-46, 18, -20, 25, 4, 24);
    c.lineTo(30, 14);
    c.closePath(); c.fill(); c.stroke();
    // lomo más oscuro y vientre claro a rayas
    c.save(); c.clip();
    c.fillStyle = back; c.beginPath(); c.ellipse(-8, -26, 58, 12, 0, 0, TAU); c.fill();
    c.fillStyle = belly; c.beginPath(); c.ellipse(-6, 24, 54, 13, 0, 0, TAU); c.fill();
    c.strokeStyle = '#8ab0c0'; c.lineWidth = 0.9;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(20 - i * 10, 13 + i * 0.4); c.lineTo(14 - i * 10, 24); c.stroke(); }
    // escamas
    c.strokeStyle = 'rgba(10,26,36,.35)'; c.lineWidth = 0.7;
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const sx = -44 + i * 10 + (r % 2) * 5, sy = -14 + r * 8; c.beginPath(); c.arc(sx, sy, 4, -0.4 * Math.PI, 0.4 * Math.PI); c.stroke(); }
    c.restore();
    // branquia y aleta pectoral
    c.strokeStyle = OUTL; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(14, -16); c.quadraticCurveTo(6, -2, 14, 12); c.stroke();
    c.fillStyle = back; c.beginPath(); c.moveTo(6, 6); c.quadraticCurveTo(-4, 20, -14, 22 + sw * 0.3); c.quadraticCurveTo(-6, 12, -2, 4); c.closePath(); c.fill(); c.stroke();
    // boca: interior, dientes y mandíbula que baja
    c.fillStyle = '#5a1420';
    c.beginPath(); c.moveTo(42, -6); c.lineTo(22, 2); c.lineTo(30 + open * 6, 8 + jaw); c.lineTo(48, -2 + jaw * 0.6); c.closePath(); c.fill();
    c.fillStyle = '#c84a5a'; c.beginPath(); c.ellipse(30, 6 + jaw * 0.6, 7, 2.5 + open * 2, -0.2, 0, TAU); c.fill();
    c.fillStyle = '#f4f0e4';
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(40 - i * 4.5, -6 + i * 2); c.lineTo(38 - i * 4.5, -1 + i * 2); c.lineTo(36 - i * 4.5, -5 + i * 2); c.fill(); }
    // mandíbula inferior
    c.fillStyle = belly;
    c.beginPath(); c.moveTo(24, 4); c.lineTo(48, -2 + jaw * 0.6); c.quadraticCurveTo(46, 8 + jaw, 30 + open * 6, 12 + jaw); c.quadraticCurveTo(20, 14 + jaw * 0.5, 18, 10); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#f4f0e4';
    for (let i = 0; i < 3; i++) { const bx = 44 - i * 5, by = -1 + jaw * 0.6 + i * (1.5 + open * 2); c.beginPath(); c.moveTo(bx, by); c.lineTo(bx - 1.5, by - 4); c.lineTo(bx - 3, by); c.fill(); }
    // labio superior
    c.strokeStyle = OUTL; c.lineWidth = 1.6; c.beginPath(); c.moveTo(42, -6); c.lineTo(22, 2); c.stroke();
    // ojo
    c.fillStyle = '#f4f0e4'; c.beginPath(); c.arc(24, -14, 4.2, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#0a1a24'; c.beginPath(); c.arc(25.5, -14, 2.2, 0, TAU); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(26.5, -15.2, 0.8, 0, TAU); c.fill();
    c.strokeStyle = OUTL; c.lineWidth = 1.4; c.beginPath(); c.moveTo(18, -20); c.lineTo(29, -18.5); c.stroke();
    c.restore();
  }
  // =====================================================================
  // JONÁS — pequeño, ligero y de cinco saltos (cae despacio). El gran pez se traga al rival:
  // pulsa B para escupirlo o ↓ para tragarlo y copiar su especial normal.
  // Ancla cargable, chorro de ballena que sube y cae, y "al fondo del mar" (piedra con superarmadura).
  // =====================================================================
  const SPIT = { d: 9, a: 32, bk: 52, kg: 62 };
  function release(f, M, how) {
    const v = f.grabbed;
    if (!v) return null;
    f.grabbed = null; v.grabber = null; v.hidden = false; v.invinc = 0;
    v.x = f.x + f.F * (how === 'spit' ? 7 : -5); v.y = f.y - 1; v.ground = null;
    return v;
  }
  // copia el especial normal del rival: los callbacks van protegidos (algunos dependen de su dueño)
  function safeMove(m) {
    const o = Object.assign({}, m);
    for (const k of ['start', 'frame', 'land', 'end', 'drawBack', 'drawFront']) if (typeof m[k] === 'function') { const fn = m[k]; o[k] = function () { try { return fn.apply(this, arguments); } catch (e) { return undefined; } }; }
    if (typeof m.pose === 'function') { const fn = m.pose; o.pose = function () { try { return fn.apply(this, arguments); } catch (e) { return P({ fa1: 80, fa2: 10 }); } }; }
    return o;
  }
  CH.jonas = {
    id: 'jonas',
    name: ['El profeta Jonás', 'Jonah the Prophet'],
    short: ['Jonás', 'Jonah'],
    title: ['El del gran pez', 'Of the Great Fish'],
    bio: ['Huyó de Dios en un barco rumbo a Tarsis; en la tormenta lo echaron al mar y un gran pez se lo tragó. Pasó tres días y tres noches en su vientre (Jon 2:1) y, al salir, predicó en Nínive, que se arrepintió. Cristo lo dio como señal de su propia resurrección (Mt 12:40).', 'He fled from God on a ship bound for Tarshish; in the storm he was thrown into the sea and a great fish swallowed him. He spent three days and three nights in its belly (Jonah 1:17) and, once out, preached in Nineveh, which repented. Christ gave him as the sign of His own resurrection (Mt 12:40).'],
    app: { skin: '#dcae88', hair: '#5a3a1a', hairStyle: 'curly', beard: 'short', beardC: '#5a3a1a', robe: '#3a8aa8', mantle: '#e8d8a8', robeLen: 0.5, belt: '#6a4a24', sleeve: '#3a8aa8', longSleeve: false, leg: '#dcae88', foot: '#6a4a24', halo: true, scale: 0.84, headK: 1.12 },
    alts: [{ robe: '#d8a040', sleeve: '#d8a040', mantle: '#3a8aa8' }, { robe: '#e8e0cc', sleeve: '#e8e0cc', mantle: '#8a3a6a' }],
    stats: { weight: 72, run: 1.95, dashInit: 2.05, air: 1.0, airAccel: 0.08, jumps: 5, jumpV: 2.45, shortV: 1.6, djumpV: 1.72, grav: 0.085, fall: 1.5, ff: 2.4 },
    style: 'fist', speed: 0.88, power: 0.98,
    normals: {
      jab1: { anim: 'punch', T: 14, hits: [hb(2, 3, 'hF', 0.6, 0, 2.6, 2, 20, 8, 20)], next: ['jab2', 5], sfx: 'swing' },
      jab2: { anim: 'punch2', T: 15, hits: [hb(2, 3, 'hB', 0.6, 0, 2.6, 2, 20, 8, 20)], next: ['rapid', 5], sfx: 'swing' },
      // ráfaga de puñetazos mientras mantengas Ataque, con remate
      rapid: { anim: 'punch', T: 20, hits: [hb(2, 3, 'hF', 1, 0, 3, 0.8, 361, 6, 8), hb(6, 7, 'hB', 1, 0, 3, 0.8, 361, 6, 8, { g: 1 }), hb(10, 11, 'hF', 1, 0, 3, 0.8, 361, 6, 8, { g: 2 }), hb(14, 15, 'hB', 1, 0, 3, 0.8, 361, 6, 8, { g: 3 })], sfx: 'swing',
        // mientras mantengas Ataque sigue la ráfaga; al soltar, remate
        end(f) { f.startMove(f.held.attack || (f.cpu && H.chance(0.6)) ? 'rapid' : 'rapidFin'); } },
      rapidFin: { anim: 'kickJab', T: 30, hits: [hb(5, 7, 'fF', 0.5, 0, 3.2, 4, 361, 46, 110)], sfx: 'swing' },
      // patada en barrena hacia abajo (varios golpes)
      dair: { anim: 'stomp', air: true, T: 40, landLag: 12, hits: [hb(6, 24, 'fF', 0, 0.5, 3, 1.4, 270, 12, 8, { rehit: 4 }), hb(25, 27, 'fF', 0, 0.5, 3.2, 3, 285, 30, 70, { g: 1 })], sfx: 'swing' },
      // tres patadas giratorias hacia delante
      fair: { anim: 'kickF', air: true, T: 40, landLag: 10, hits: [hb(5, 7, 'fF', 0.4, 0, 3, 3, 361, 10, 10), hb(10, 12, 'fF', 0.4, 0, 3, 3, 361, 10, 10, { g: 1 }), hb(16, 18, 'fF', 0.4, 0, 3.2, 5, 40, 34, 96, { g: 2 })], sfx: 'swing' },
      bair: { anim: 'kickB', air: true, T: 32, landLag: 9, hits: [hb(6, 9, 'fB', -0.4, 0, 3.3, 12, 361, 22, 106), hb(10, 15, 'fB', -0.4, 0, 2.6, 7, 361, 12, 96)], sfx: 'swing' },
      uair: { anim: 'flipUp', air: true, T: 26, landLag: 6, hits: [hb(4, 8, 'fF', 0, 0, 3.2, 7, 80, 32, 110)], sfx: 'swing' },
    },
    tick(f, M, tr) {
      // el que se tragó: si el movimiento se corta (lo golpean, etc.), el rival sale
      const v = tr.eaten;
      if (v && !(f.state === 'attack' && f.mname === 'tragar' && f.grabbed === v)) {
        v.hidden = false; if (v.grabber === f) { v.grabber = null; v.setState('air'); } if (f.grabbed === v) f.grabbed = null; tr.eaten = null;
      }
      // pierde la copia al caer
      if ((f.state === 'ko' || f.state === 'respawn') && tr.copy) { tr.copy = null; f.moves = f.def.moves; }
    },
    drawTrait(g, f, M, tr) {
      if (!tr.copy || !f.pts) return;
      // gorro con los colores de quien copió
      const app = tr.copyApp || {}, sc = f.app.scale || 1, hx = f.x + f.pts.head[0], hy = f.y + f.pts.head[1] - f.pts.hr;
      g.fillStyle = app.mantle || app.robe || '#c8302a'; g.strokeStyle = '#1a0e10'; g.lineWidth = 0.25;
      g.beginPath(); g.moveTo(hx - 2.4 * sc, hy + 0.6); g.lineTo(hx + 2.4 * sc, hy + 0.6); g.lineTo(hx + f.F * 1.2, hy - 3 * sc); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = app.robe || '#fff'; g.fillRect(hx - 2.4 * sc, hy, 4.8 * sc, 0.9);
      g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(hx + f.F * 1.2, hy - 3 * sc, 0.6, 0, TAU); g.fill();
    },
    specials: {
      // El gran pez: aspira; si atrapa al rival se lo traga
      nspec: {
        T: 46, S: 8, E: 30, sfx: 'wind', wpn: null,
        pose: () => P({ t: -8, h: -6, fa1: 70, fa2: 30, ba1: 80, ba2: 30, fl1: 20, fl2: -10, bl1: -20, bl2: -10 }),
        hits: [hb(8, 30, 'body', 5, -1, 5, 0, 0, 0, 0, { grab: true, auto: 'tragar' })],
        ai: { kind: 'cmdgrab', range: [4, 22] },
        frame(f, M, mf) {
          if (mf < 8 || mf > 30) return;
          if (!f.ground) f.vy = Math.min(f.vy, 0.35);
          if (holdCharge(f, mf, 26, 50)) { /* mantener: sigue aspirando */ }
          for (const v of foes(M, f)) {
            const dx = (v.x - f.x) * f.F;
            if (dx > 4 && dx < 30 && Math.abs(v.y - f.y) < 14 && v.canBeHit() && v.state !== 'grabbed') v.x -= f.F * 0.5;
          }
          if (mf % 2 === 0) M.fx.add({ k: 'dot', x: f.x + f.F * H.rand(10, 28), y: f.y - H.rand(2, 12), vx: -f.F * 1.8, vy: 0, life: 9, max: 9, r: 0.6, c: '#bfe6f0' });
        },
        drawBack(c, f) {
          if (f.mf < 8 || f.mf > 30) return;
          // la cabeza del gran pez, con la boca abierta, delante de Jonás
          const op = Math.min(1, (f.mf - 8) / 6) * (f.mf > 26 ? (30 - f.mf) / 4 : 1);
          c.save(); c.globalAlpha = 0.92;
          drawGreatFish(c, f.x - f.F * 6, f.y - 8, f.F, 0.24, op, f.t, -6);
          c.restore();
          c.strokeStyle = 'rgba(191,230,240,.5)'; c.lineWidth = 0.4;
          for (let i = 0; i < 3; i++) { const k = ((f.mf * 0.15 + i / 3) % 1); c.beginPath(); c.ellipse(f.x + f.F * (8 + (1 - k) * 18), f.y - 7, 1 + (1 - k) * 2, 2 + (1 - k) * 6, 0, 0, TAU); c.stroke(); }
        },
      },
      // con el rival dentro: camina; B = escupir; ↓ = tragar y copiar
      tragar: {
        T: 240, S: 1, E: 2, wpn: null,
        pose: (f) => P({ t: 6, h: -4, fa1: 50, fa2: 60, ba1: 40, ba2: 60, fl1: 20 + Math.sin(f.t * 0.3) * 15, fl2: -20, bl1: -20 - Math.sin(f.t * 0.3) * 15, bl2: -20, y: 0.5 }),
        start(f) { const tr = f.tr || (f.tr = {}); tr.eaten = f.grabbed; },
        frame(f, M, mf) {
          const v = f.grabbed;
          if (!v) { f.setState(f.ground ? 'idle' : 'air'); return; }
          v.hidden = true; v.x = f.x; v.y = f.y - 2; v.vx = v.vy = v.kbx = v.kby = 0; v.invinc = 2;
          // camina despacio y puede saltar
          if (f.ground) { f.vx = f.ix * 0.7; if (Math.abs(f.ix) > 0.3) f.F = sign(f.ix); if (f.pressed('jump')) { f.use('jump'); f.vy = -2.1; f.ground = null; } }
          else f.airDrift(0.6);
          if (mf < 8) return;
          const cpuAct = f.cpu && mf > 20 + (f.port * 7) % 30;
          if ((f.pressed('special') && f.iy < 0.5) || f.pressed('attack') || (cpuAct && H.chance(0.5))) {
            f.use('special'); f.use('attack');
            const w = release(f, M, 'spit');
            if (w) { w.takeHit(SPIT, f, f.F, M, { throw: true }); M.fx.burst(w.x, w.y - 7, '#bfe6f0', 1); sfx('water'); M.fx.text(w.x, w.y - 18, H.L('¡Fuera!', 'Out!'), '#bfe6f0', 4, 34); }
            f.mvar.end = 1; f.setState(f.ground ? 'idle' : 'air'); return;
          }
          if ((f.pressed('special') && f.iy >= 0.5) || (f.iy >= 0.7 && f.flickY <= 2) || cpuAct || mf > 200) {
            f.use('special');
            const w = release(f, M, 'copy');
            if (w) {
              w.addDamage(6); f.stats.dealt += 6; w.flash = 6; w.vy = -1.2; w.kbx = -f.F * 0.6; w.setState('air'); w.invinc = 20;
              const vm = w.def.moves && w.def.moves.nspec;
              if (vm && !w.demon && w.def.id !== 'jonas') {
                const tr = f.tr; tr.copy = w.def.id; tr.copyApp = w.app;
                f.moves = Object.assign({}, f.def.moves, { nspec: safeMove(vm) });
                M.fx.text(f.x, f.y - 22, H.L('¡Copiado: ', 'Copied: ') + H.T(w.def.short || w.def.name) + '!', '#ffe08a', 4, 60);
                sfx('chargeFull');
              }
              M.fx.ring(f.x, f.y - 7, '#bfe6f0', 9);
            }
            f.setState(f.ground ? 'idle' : 'air');
          }
        },
        drawFront(c, f) {
          // Jonás con las mejillas llenas: una burbuja de pez
          c.fillStyle = 'rgba(58,138,168,.35)'; c.beginPath(); c.ellipse(f.x, f.y - 8, 7, 8, 0, 0, TAU); c.fill();
          c.strokeStyle = 'rgba(191,230,240,.8)'; c.lineWidth = 0.4; c.stroke();
        },
      },
      // Ancla: en el suelo se carga; en el aire, dos golpes
      sspec: {
        anim: 'swingOver', T: 50, S: 14, E: 18, wpn: 'ancla', sfx: 'swingH',
        hits: [hb(14, 18, 'wT', 0, 0, 3.8, 12, 40, 44, 90, { fx: 'big' }), hb(14, 18, 'wM', 0, 0, 3, 10, 40, 40, 86)],
        ai: { kind: 'dash', range: [6, 26], charge: 30 },
        start(f) { f.mvar.air = !f.ground; },
        frame(f, M, mf) {
          if (!f.mvar.air && holdCharge(f, mf, 10, 80)) { f.vx = f.ix * 0.4; if (f.mvar.ch % 10 === 0) M.fx.spark(f.x - f.F * 3, f.y - 12, '#bfe6f0', 0.5); return; }
          if (mf === 14) { const ch = f.mvar.ch || 0; f.charge = ch; if (ch >= 80) { M.fx.text(f.x, f.y - 22, H.L('¡Ancla a fondo!', 'Anchor down!'), '#bfe6f0', 4, 40); } }
          if (f.mvar.air) { f.vy = Math.min(f.vy, 0.6); if (mf === 30) strikeF(f, M, 6, -6, 6, { d: 8, a: 45, bk: 40, kg: 70, fx: 'big' }); }
        },
      },
      // Chorro de ballena: sube con un gancho y cae en picada; al aterrizar suelta una ola
      uspec: {
        T: 70, S: 4, E: 60, ledge: 24, drift: 0.5, sfx: 'water', wpn: null,
        pose: (f, mf) => (mf < 22 ? P({ fa1: 170, fa2: 0, ba1: 160, ba2: 0, t: -4, h: -10, fl1: 10, fl2: -20, bl1: -10, bl2: -40 }) : P({ t: 30, fa1: -150, fa2: 0, ba1: -160, fl1: 40, fl2: -60, bl1: 20, bl2: -60, r: 20 })),
        hits: [hb(4, 14, 'hF', 0, 0, 3.6, 7, 85, 30, 40), hb(22, 60, 'fF', 0, 0.5, 3.2, 6, 270, 24, 40, { g: 1 })],
        ai: { kind: 'recover', up: 50, side: 10 },
        start(f) { f.vy = -3.3; f.vx *= 0.3; f.ground = null; },
        frame(f, M, mf) {
          if (mf < 22) { f.vy = Math.min(f.vy + 0.12, 0); if (mf % 2) M.fx.add({ k: 'dot', x: f.x + H.rand(-2, 2), y: f.y + 1, vx: 0, vy: 0.6, life: 16, max: 16, r: 0.9, c: '#bfe6f0' }); }
          else {
            // sólo cae en picada si hay suelo debajo; si no, queda indefenso y cae normal
            if (mf === 22 && !ground(M, f.x, f.y)) { f.setState('helpless'); return; }
            f.vy = 3.8; f.vx = f.ix * 0.5; if (mf >= 59) f.setState('helpless');
          }
        },
        land(f, M) {
          if (f.mf < 22) return;
          for (const d of [f.F]) shoot(f, M, { kind: 'olaJonas', x: f.x + d * 4, y: f.y - 2, vx: d * 2, vy: 0, r: 3, life: 30, solid: false, pierce: 9, F: d, hit: { d: 6, a: 50, bk: 40, kg: 50, fx: 'water' },
            drawFn(c, p) { const k = 1 - p.t / 30; c.fillStyle = H.rgba('#3a8aa8', 0.9 * k); c.beginPath(); c.moveTo(p.x - 4, p.y + 2); c.quadraticCurveTo(p.x, p.y - 6 * k - 2, p.x + 4, p.y + 2); c.fill(); c.fillStyle = H.rgba('#e8f8ff', k); c.fillRect(p.x - 1, p.y - 4 * k, 2, 1); } });
          M.fx.burst(f.x, f.y - 2, '#bfe6f0', 1); M.shake(4); sfx('water');
          f.setState('land'); f.lag = 12; return true;
        },
      },
      // Al fondo del mar: se vuelve pesado como piedra (superarmadura); B otra vez o soltar para salir
      dspec: {
        T: 130, S: 6, E: 120, wpn: null, sfx: 'rock', armor: [6, 120], armorK: 120,
        pose: () => P({ t: 60, h: 40, fa1: 30, fa2: 120, ba1: 20, ba2: 120, fl1: 100, fl2: -150, bl1: 90, bl2: -150, y: 4 }),
        ai: { kind: 'melee' },
        start(f) { f.mvar.once = new Set(); },
        frame(f, M, mf) {
          f.vx = 0;
          // cayendo golpea; en el suelo sólo pesa
          if (!f.ground) { f.vy = 4.2; if (mf >= 6) strikeF(f, M, 0, -3, 6, { d: 14, a: 75, bk: 50, kg: 80, fx: 'big' }, f.mvar.once); }
          else if (!f.mvar.landed) { f.mvar.landed = 1; M.shake(5); M.fx.dust(f.x, f.y, 0, 1.6); sfx('rock'); strikeF(f, M, 0, -3, 8, { d: 8, a: 60, bk: 40, kg: 60, fx: 'big' }, f.mvar.once); }
          if (mf > 26 && mf < 120 && (f.pressed('special') || (!f.held.special && !f.cpu && mf > 30) || (f.cpu && mf > 60))) { f.use('special'); f.mf = 120; }
        },
        drawFront(c, f) {
          if (f.mf < 6 || f.mf > 120) return;
          // roca envuelta en algas
          c.fillStyle = '#5a6270'; c.strokeStyle = '#1a0e10'; c.lineWidth = 0.4;
          c.beginPath(); c.moveTo(f.x - 7, f.y); c.lineTo(f.x - 8, f.y - 6); c.lineTo(f.x - 4, f.y - 12); c.lineTo(f.x + 4, f.y - 12); c.lineTo(f.x + 8, f.y - 6); c.lineTo(f.x + 7, f.y); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = '#7a8290'; c.fillRect(f.x - 4, f.y - 11, 5, 2);
          c.strokeStyle = '#3a7a4a'; c.lineWidth = 0.7; for (const k of [-5, -1, 3]) { c.beginPath(); c.moveTo(f.x + k, f.y - 12); c.quadraticCurveTo(f.x + k + 2, f.y - 7, f.x + k - 1, f.y - 2); c.stroke(); }
        },
      },
    },
    ultra: gatherUltra({
      name: ['¡El gran pez!', 'The Great Fish!'],
      line: ['«Y el Señor dispuso un gran pez que se tragara a Jonás»', '“And the Lord provided a great fish to swallow up Jonah”'],
      hit: { d: 30, a: 60, bk: 82, kg: 92 }, fx: 'water', sfx: 'water',
      pose: (t) => P({ fa1: 160, fa2: 0, ba1: 150, ba2: 0, t: -6, h: -12 }),
      draw(c, d, t, f) {
        const cx = d.cx, k = clamp((t - 10) / 30, 0, 1);
        c.save(); c.globalAlpha = 0.6 * k; c.fillStyle = '#0a2a3e'; c.fillRect(cx - 240, -200, 480, 260); c.restore();
        // olas
        c.fillStyle = H.rgba('#2a6a8a', k); for (let x = cx - 200; x < cx + 200; x += 6) { const y = 10 + Math.sin(x * 0.08 + t * 0.15) * 3; c.fillRect(x, y, 6, 40); }
        // el pez surge, abre la boca y se los traga
        const rise = clamp((t - 20) / 40, 0, 1), y0 = 40 - rise * 64, open = t < 120 ? clamp((t - 40) / 20, 0, 1) : clamp(1 - (t - 120) / 10, 0, 1);
        drawGreatFish(c, cx + d.F * 40, y0, -d.F, 1.25, open, t);
      },
    }),
  };
  MI.jonas = {
    trait: ['puff', 'Cinco saltos', 'Five Jumps', 'Pequeño y ligero: cinco saltos en el aire y cae despacio. Mantén Ataque para la ráfaga de puños.', 'Small and light: five air jumps and a slow fall. Hold Attack for the punch flurry.'],
    n: ['El gran pez', 'The Great Fish', 'Aspira y se traga al rival. B: lo escupe. ↓: lo traga y copia su especial normal.', 'Inhale and swallow the foe. B: spit them out. ↓: swallow and copy their neutral special.'],
    s: ['Ancla', 'Anchor', 'En el suelo, mantén para cargar un golpe tremendo; en el aire, dos golpes.', 'On the ground, hold to charge a huge blow; in the air, two hits.'],
    u: ['Chorro de ballena', 'Whale Spout', 'Sube con un gancho y cae en picada; al aterrizar suelta una ola.', 'Rise with an uppercut and plunge; landing sends out a wave.'],
    d: ['Al fondo del mar', 'Down to the Depths', 'Pesa como piedra: cae en picada y aguanta golpes mientras mantengas B.', 'Heavy as stone: plunges and withstands hits while you hold B.'],
  };
  CH.jonas.trait = 'puff';

  // =====================================================================
  // MELQUISEDEC — rey de Salem y sacerdote del Dios Altísimo (Gn 14:18). ↓B cambia de postura:
  // REY: pesado, lento y fuerte (espada de Salem que vuelve, diezmo, torre de Salem).
  // SACERDOTE: ligero, rápido y flotante (rayos de lo alto, pan y vino, ascenso de luz).
  // =====================================================================
  const REY_APP = { skin: '#d8a478', hair: '#e8e4dc', hairStyle: 'long', beard: 'long', beardC: '#e8e4dc', crown: '#e8c04a', robe: '#8a1a2a', mantle: '#e0b84a', trim: '#e0b84a', robeLen: 0.9, belt: '#e0b84a', sleeve: '#8a1a2a', longSleeve: true, foot: '#5a3a1a', halo: true, wpn: 'greatsword', bulk: 1.08 };
  const SAC_APP = { skin: '#d8a478', hair: '#e8e4dc', hairStyle: 'long', beard: 'long', beardC: '#e8e4dc', diadem: '#e8c04a', robe: '#f4f0e8', mantle: '#4a6ab0', trim: '#e0b84a', robeLen: 0.95, belt: '#e0b84a', sleeve: '#f4f0e8', longSleeve: true, foot: '#c8a878', halo: true, wpn: 'cetro' };
  const SAC_STATS = { weight: 86, run: 2.3, dashInit: 2.35, air: 1.25, airAccel: 0.09, jumps: 2, jumpV: 2.85, djumpV: 2.5, grav: 0.09, fall: 1.6, ff: 2.6 };
  const REY_STATS = { weight: 118, run: 1.6, dashInit: 1.7, air: 0.95, airAccel: 0.065, jumps: 1, jumpV: 2.6, djumpV: 2.35, grav: 0.11, fall: 1.95, ff: 2.9 };
  const cambio = {
    T: 22, S: 6, E: 8, intang: [1, 10], sfx: 'light', wpn: null,
    pose: () => P({ fa1: 160, fa2: 0, ba1: 150, ba2: 0, t: -6, h: -12 }),
    ai: { kind: 'melee' },
    frame(f, M, mf) {
      if (!f.ground) f.vy = Math.min(f.vy, 0.3);
      if (mf !== 6) return;
      const tr = f.tr || (f.tr = {}), toSac = tr.stance !== 'sac';
      setStance(f, toSac ? 'sac' : 'rey');
      M.fx.ring(f.x, f.y - 8, toSac ? '#bfd8ff' : '#ffb050', 11); M.fx.burst(f.x, f.y - 8, toSac ? '#fff8e0' : '#ff9a2a', 0.9);
      M.fx.text(f.x, f.y - 24, toSac ? H.L('¡Sacerdote!', 'Priest!') : H.L('¡Rey!', 'King!'), toSac ? '#bfd8ff' : '#ffb050', 4, 40);
      sfx(toSac ? 'harp' : 'swingH');
    },
  };
  function setStance(f, s) {
    const tr = f.tr || (f.tr = {}), D = f.def;
    if (!tr.stBase) {
      // stats ya multiplicados del rey; los del sacerdote se derivan con las mismas proporciones
      tr.stBase = Object.assign({}, f.st);
      tr.stSac = Object.assign({}, f.st);
      for (const k in SAC_STATS) if (REY_STATS[k]) tr.stSac[k] = f.st[k] * (SAC_STATS[k] / REY_STATS[k]);
      tr.appRey = f.app; tr.appSac = Object.assign({}, SAC_APP, f.app.alt === 2 ? { mantle: '#8a1a2a' } : f.app.alt === 1 ? { mantle: '#2a7a4a' } : {});
    }
    tr.stance = s;
    const jl = f.st.jumps - f.jumps;
    Object.assign(f.st, s === 'sac' ? tr.stSac : tr.stBase);
    f.jumps = Math.max(0, f.st.jumps - jl);
    f.moves = s === 'sac' ? D.movesSac : D.moves;
    f.app = s === 'sac' ? tr.appSac : tr.appRey;
  }
  CH.melquisedec = {
    id: 'melquisedec',
    name: ['Melquisedec', 'Melchizedek'],
    short: ['Melquisedec', 'Melchizedek'],
    title: ['Rey y sacerdote', 'King and Priest'],
    bio: ['Rey de Salem y sacerdote del Dios Altísimo: salió al encuentro de Abraham con pan y vino, lo bendijo, y Abraham le dio el diezmo de todo (Gn 14:18-20). «Tú eres sacerdote para siempre según el orden de Melquisedec» (Sal 110:4): la Carta a los Hebreos lo ve como figura de Cristo, rey de justicia y de paz (Heb 7).', 'King of Salem and priest of God Most High: he went out to meet Abraham with bread and wine, blessed him, and Abraham gave him a tenth of everything (Gen 14:18-20). “You are a priest forever after the order of Melchizedek” (Ps 110:4): the Letter to the Hebrews sees him as a figure of Christ, king of righteousness and of peace (Heb 7).'],
    app: REY_APP,
    alts: [{ robe: '#1a4a7a', sleeve: '#1a4a7a', alt: 1 }, { robe: '#3a2a5a', sleeve: '#3a2a5a', mantle: '#c8c8d0', alt: 2 }],
    stats: REY_STATS,
    style: 'sword', speed: 1.1, power: 1.18,
    tick(f, M, tr) {
      if (!tr.stance) setStance(f, 'rey');
      if ((f.state === 'respawn') && tr.stance === 'sac' && f.sf === 1) { /* conserva la postura */ }
      if (tr.stance === 'sac' && f.t % 9 === 0) M.fx.add({ k: 'dot', x: f.x + H.rand(-4, 4), y: f.y - H.rand(2, 14), vx: 0, vy: -0.3, life: 16, max: 16, r: 0.5, c: '#fff4c0' });
    },
    drawTrait(g, f, M, tr) {
      // indicador de postura
      const y = f.y + 2.4, sac = tr.stance === 'sac';
      g.fillStyle = 'rgba(10,0,6,.75)'; g.fillRect(f.x - 4.3, y - 0.3, 8.6, 1.6);
      g.fillStyle = sac ? '#bfd8ff' : '#ff9a2a'; g.fillRect(sac ? f.x : f.x - 4, y, 4, 1);
    },
    specials: {
      // REY — Espada de Salem: la lanza girando y vuelve (máx. 1)
      nspec: {
        anim: 'throwF', T: 40, S: 12, E: 14, iasa: 34, sfx: 'swingH', wpn: null,
        ai: { kind: 'proj', range: [14, 70], dy: [-12, 8] },
        frame(f, M, mf) {
          if (mf !== 12) return;
          if (countProj(M, f, 'salem') > 0) { M.fx.spark(f.x + f.F * 5, f.y - 8, '#ffb050', 0.5); return; }
          const h = hand(f);
          shoot(f, M, {
            kind: 'salem', x: h[0], y: h[1], vx: f.F * 3, vy: 0, r: 4, life: 90, solid: false, reflect: true, pierce: 9, rehit: 10,
            hit: { d: 6, a: 50, bk: 36, kg: 56, fx: 'fire' },
            update(p, M) {
              if (p.t < 18) p.vx *= 0.94;
              else if (p.t < 26) { p.vx *= 0.85; if (p.t === 25) p.hit = { d: 9, a: 60, bk: 46, kg: 78, fx: 'fire' }; }
              else { const dx = f.x - p.x, dy = f.y - 8 - p.y, l = Math.hypot(dx, dy) || 1; p.vx = (dx / l) * 3.2; p.vy = (dy / l) * 3.2; if (l < 5) p.kill(M, true); }
            },
            drawFn(c, p) { c.save(); c.translate(p.x, p.y); c.rotate(p.t * 0.6); H.drawWeapon(c, 'greatsword', [-3, 0], 90, 0.9, 1, p.t); c.restore(); glow(c, p.x, p.y, 6, '#ff9a2a', 0.35); },
          });
        },
      },
      // REY — Diezmo: agarre en carrera; quita el diezmo de su daño y lo cura
      sspec: {
        anim: 'dashAtk', T: 44, S: 8, E: 18, once: true, sfx: 'swing', wpn: null,
        vel: [[6, 16, 2.4, null]], keepVel: true,
        hits: [hb(8, 18, 'hF', 0.6, 0, 3.6, 0, 0, 0, 0, { grab: true, auto: 'diezmoTiro' })],
        ai: { kind: 'dash', range: [8, 40] },
        frame(f, M, mf) { if (!f.ground && mf <= 18) f.vy = Math.min(f.vy, 0.2); },
      },
      diezmoTiro: H.mv(H.mkThrow('throwF', 6, 40, 50, 60, false, {
        rel: 20, T: 40, fxType: 'gold',
        after: (f, v, M) => {
          const tithe = clamp(Math.round(v.damage * 0.1), 3, 14);
          v.addDamage(tithe); f.stats.dealt += tithe; f.damage = Math.max(0, f.damage - tithe);
          M.fx.text(v.x, v.y - 20, H.L('¡Diezmo! ', 'Tithe! ') + tithe + '%', '#ffe08a', 4, 50); sfx('coin');
        },
      })),
      // REY — Torre de Salem: sube con la espada en alto y cae con una columna de fuego
      uspec: {
        T: 58, S: 4, E: 44, ledge: 26, helpless: true, drift: 0.7, sfx: 'swingH',
        pose: (f, mf) => (mf < 24 ? P({ fa1: 175, fa2: 0, w: 0, ba1: 165, ba2: 0, t: -4, h: -12, fl1: 20, fl2: -40, bl1: -10, bl2: -30 }) : P({ fa1: 20, fa2: 0, w: 160, ba1: 30, t: 20, fl1: 60, fl2: -90, bl1: 10, bl2: -60 })),
        hits: [hb(4, 20, 'wT', 0, 0, 3.6, 2, 90, 30, 10, { rehit: 4, fx: 'fire' }), hb(26, 44, 'wT', 0, 0, 4, 10, 280, 30, 80, { g: 1, fx: 'fire' })],
        ai: { kind: 'recover', up: 56, side: 14 },
        start(f) { f.vy = -3.2; f.vx *= 0.4; f.ground = null; },
        frame(f, M, mf) { if (mf < 24) f.vy = Math.min(f.vy + 0.08, 0.1); else f.vy = 3.5; if (mf % 3 === 0) M.fx.ember(f.x + H.rand(-2, 2), f.y - H.rand(4, 18)); },
        land(f, M) {
          if (f.mf < 24) return;
          strikeF(f, M, 0, -8, 13, { d: 12, a: 80, bk: 56, kg: 84, fx: 'fire' });
          M.fx.burst(f.x, f.y - 6, '#ff9a2a', 1.4); M.shake(6); sfx('fire');
          f.setState('land'); f.lag = 18; return true;
        },
      },
      dspec: cambio,
    },
    ultra: gatherUltra({
      name: ['Sacerdote para siempre', 'A Priest Forever'],
      line: ['«Tú eres sacerdote para siempre según el orden de Melquisedec»', '“You are a priest forever after the order of Melchizedek”'],
      hit: { d: 30, a: 60, bk: 82, kg: 92 }, fx: 'light',
      pose: (t) => P({ fa1: 170, fa2: 0, ba1: 160, ba2: 0, t: -6, h: -14 }),
      draw(c, d, t, f) {
        const cx = d.cx, k = clamp((t - 10) / 30, 0, 1);
        c.save(); c.globalAlpha = 0.6 * k; c.fillStyle = '#2a1a08'; c.fillRect(cx - 240, -200, 480, 260); c.restore();
        // pan y vino sobre el altar, y la luz de lo alto
        glow(c, cx, -60, 60 * k, '#fff4c0', 0.5);
        c.fillStyle = H.rgba('#c89a5a', k); c.beginPath(); c.ellipse(cx - 12, -52, 8, 4, 0, 0, TAU); c.fill();
        c.fillStyle = H.rgba('#e0b84a', k); c.fillRect(cx + 8, -58, 6, 6); c.fillRect(cx + 10, -52, 2, 5); c.fillRect(cx + 7, -47, 8, 1.5);
        c.fillStyle = H.rgba('#8a1a2a', k); c.fillRect(cx + 9, -57, 4, 2);
        if (t > 60 && t < 152 && t % 14 < 8) for (let i = 0; i < 5; i++) { c.strokeStyle = H.rgba('#fff8e0', 0.8); c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx - 40 + i * 20, -140); c.lineTo(cx - 6 + i * 3, -26); c.stroke(); }
      },
    }),
  };
  // especiales del sacerdote
  const SAC_SPECIALS = {
    // Rayos del Altísimo: tres rayos en abanico que caen de lo alto
    nspec: {
      anim: 'raise', T: 40, S: 12, E: 26, iasa: 34, sfx: 'light',
      ai: { kind: 'proj', range: [14, 80], dy: [-10, 20] },
      frame(f, M, mf) {
        if (!f.ground) f.vy = Math.min(f.vy, 0.3);
        if (mf !== 12) return;
        for (let i = 0; i < 3; i++) {
          const x = f.x + f.F * (16 + i * 13);
          shoot(f, M, {
            kind: 'rayoAlt', x, y: f.y - 70, vx: 0, vy: 0, r: 2.2, life: 22 + i * 4, solid: false, reflect: false, pierce: 3, delay: i * 4, x0: x, y1: f.y,
            hit: { d: 7, a: 80, bk: 40, kg: 58, fx: 'light' },
            update(p) { if (p.t < p.delay) { p.y = -999; return; } p.x = p.x0; p.y = p.y1 - 70 + Math.min(70, (p.t - p.delay) * 9); },
            drawFn(c, p) { if (p.y < -900) return; c.strokeStyle = 'rgba(255,248,224,.85)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(p.x, p.y - 60); c.lineTo(p.x, p.y); c.stroke(); glow(c, p.x, p.y, 5, '#fff4c0', 0.7); },
          });
        }
      },
    },
    // Pan y vino: un cáliz de luz queda flotando y daña a quien pase (máx. 1)
    sspec: {
      anim: 'cast', T: 36, S: 10, E: 12, iasa: 30, sfx: 'harp',
      ai: { kind: 'proj', range: [10, 50], dy: [-14, 8] },
      frame(f, M, mf) {
        if (mf !== 10) return;
        for (const p of M.projs) if (p.owner === f && p.kind === 'caliz') p.kill(M);
        const h = hand(f);
        shoot(f, M, {
          kind: 'caliz', x: h[0] + f.F * 6, y: h[1], vx: f.F * 1.4, vy: 0, r: 4.5, life: 200, solid: false, reflect: false, pierce: 99, rehit: 22,
          hit: { d: 3, a: 70, bk: 24, kg: 30, fx: 'light' },
          update(p) { p.vx *= 0.93; p.vy = Math.sin(p.t * 0.08) * 0.1; },
          drawFn(c, p) {
            const a = Math.min(1, p.life / 30);
            glow(c, p.x, p.y, 8, '#fff4c0', 0.45 * a);
            c.globalAlpha = a; c.fillStyle = '#e0b84a'; c.fillRect(p.x - 2, p.y - 3, 4, 3); c.fillRect(p.x - 0.5, p.y, 1, 2.5); c.fillRect(p.x - 1.8, p.y + 2.4, 3.6, 0.8);
            c.fillStyle = '#8a1a2a'; c.fillRect(p.x - 1.6, p.y - 2.8, 3.2, 1); c.globalAlpha = 1;
          },
        });
      },
    },
    // Ascenso de luz: sube rápido entre rayos (no queda indefenso si no golpea nada)
    uspec: {
      anim: 'raise', T: 40, S: 4, E: 20, ledge: 8, helpless: true, drift: 1.1, sfx: 'light', grav: 0,
      vel: [[4, 20, null, -3.4]],
      hits: [hb(4, 20, 'body', 0, -2, 5, 2, 90, 26, 10, { rehit: 5, fx: 'light' }), hb(21, 23, 'body', 0, -6, 6, 6, 80, 52, 86, { g: 1, fx: 'light' })],
      ai: { kind: 'recover', up: 74, side: 22 },
      frame(f, M, mf) { if (mf % 2 === 0) M.fx.add({ k: 'dot', x: f.x + H.rand(-3, 3), y: f.y + 1, vx: 0, vy: 0.4, life: 18, max: 18, r: 0.8, c: '#fff4c0' }); },
    },
    dspec: cambio,
  };
  MI.melquisedec = {
    trait: ['stance', 'Rey y sacerdote', 'King and Priest', '↓B cambia de postura. REY: pesado y fuerte. SACERDOTE: ligero, veloz, dos saltos y especiales de luz.', '↓B switches stance. KING: heavy and strong. PRIEST: light, fast, two jumps and light specials.'],
    n: ['Espada de Salem / Rayos', 'Sword of Salem / Rays', 'Rey: lanza la espada y vuelve. Sacerdote: tres rayos de lo alto.', 'King: the sword flies out and returns. Priest: three rays from above.'],
    s: ['Diezmo / Pan y vino', 'Tithe / Bread and Wine', 'Rey: agarre que quita el 10 % del daño del rival y te lo cura. Sacerdote: un cáliz de luz que daña al pasar.', "King: a grab that takes 10% of the foe's damage and heals you. Priest: a chalice of light that harms whoever passes."],
    u: ['Torre de Salem / Ascenso', 'Tower of Salem / Ascent', 'Rey: sube y cae con fuego. Sacerdote: sube veloz entre rayos.', 'King: rises and crashes with fire. Priest: rises fast amid rays.'],
    d: ['Cambio de postura', 'Switch Stance', 'Rey ⇄ Sacerdote, con un destello intangible.', 'King ⇄ Priest, with an intangible flash.'],
  };
  CH.melquisedec.trait = 'stance';
  // el juego de movimientos del sacerdote se construye cuando se construyen los demás (main.js)
  const bm0 = H.buildMoves;
  H.buildMoves = function (def) {
    const out = bm0(def);
    if (def.id === 'melquisedec' && !def._buildingSac) {
      def._buildingSac = true;
      const sac = Object.assign({}, def, { style: 'staff', speed: 0.82, power: 0.9, app: SAC_APP, specials: SAC_SPECIALS, normalFx: 'light' });
      def.movesSac = H.buildMoves(sac);
      def._buildingSac = false;
    }
    return out;
  };
})();
