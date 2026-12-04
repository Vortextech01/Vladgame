// Super Bible Bros — poses por estado y biblioteca de movimientos.
(function () {
  'use strict';
  const A = H.ANIM;
  const P = H.pose;
  const k = (ph, o) => [ph, P(o)];

  // animaciones extra
  A.lowKick = [k(0, { t: 20, fl1: 60, fl2: -110, bl1: 10, bl2: -100, fa1: 40, fa2: 60 }), k(1, { t: 14, fl1: 88, fl2: -4, bl1: 10, bl2: -100, fa1: 30, fa2: 60 }), k(2, { t: 14, fl1: 86, fl2: -6, bl1: 10, bl2: -100 }), k(3, { t: 20, fl1: 70, fl2: -105, bl1: 10, bl2: -100 })];
  A.smashPunch = [k(0, { t: -12, fa1: -60, fa2: 100, ba1: 60, ba2: 50, fl1: 30, bl1: -26 }), k(1, { t: 26, fa1: 92, fa2: 0, ba1: -50, ba2: 60, x: 2.4, fl1: 44, fl2: -12, bl1: -36 }), k(2, { t: 24, fa1: 90, fa2: 4, ba1: -50, x: 2.4, fl1: 44, fl2: -12, bl1: -36 }), k(3, {})];
  A.bigSlap = [k(0, { t: -14, fa1: 215, fa2: 20, ba1: -40, ba2: 40, fl1: 28, bl1: -24 }), k(1, { t: 26, fa1: 100, fa2: -6, x: 2.2, fl1: 44, fl2: -12, bl1: -36 }), k(2, { t: 28, fa1: 60, fa2: -10, x: 2.2, fl1: 44, fl2: -12, bl1: -36 }), k(3, {})];
  A.nairKick = [k(0, { fl1: 40, fl2: -100, bl1: -20, bl2: -60 }), k(1, { fl1: 85, fl2: -2, bl1: -30, bl2: -40, t: -10, fa1: 50, ba1: -50 }), k(2, { fl1: 82, fl2: -6, bl1: -30, bl2: -40, t: -10, fa1: 50, ba1: -50 }), k(3, {})];
  A.roll = [k(0, { fl1: 80, fl2: -130, bl1: 60, bl2: -120, fa1: 60, fa2: 90, ba1: 50, ba2: 90, t: 40 }), k(1, { r: 180, fl1: 80, fl2: -130, bl1: 60, bl2: -120, fa1: 60, fa2: 90, ba1: 50, ba2: 90, t: 40 }), k(2, { r: 360, fl1: 70, fl2: -120, bl1: 50, bl2: -110, t: 30 }), k(3, { r: 360 })];
  A.spot = [k(0, { t: -10 }), k(1, { t: -28, h: -20, fa1: -30, ba1: -40, fl1: 30, fl2: -40, bl1: -30, bl2: -30 }), k(2, { t: -28, h: -20, fa1: -30, ba1: -40, fl1: 30, fl2: -40, bl1: -30, bl2: -30 }), k(3, {})];
  A.climb = [k(0, { t: 5, fa1: 175, fa2: 0, ba1: 170, ba2: 0, fl1: -5, fl2: 0, bl1: 5 }), k(1, { t: 40, fa1: 60, ba1: 50, fl1: 90, fl2: -120, bl1: 0, bl2: -90 }), k(2, { t: 20, fl1: 60, fl2: -90 }), k(3, {})];
  A.lie = [k(0, { r: -90, t: 0, fa1: 60, ba1: -40, fl1: 10, bl1: -10 }), k(3, { r: -90, t: 0, fa1: 60, ba1: -40, fl1: 10, bl1: -10 })];
  A.getup = [k(0, { r: -90, fa1: 60, ba1: -40 }), k(1, { r: -40, t: 30, fl1: 80, fl2: -120 }), k(2, { r: 0, t: 20, fl1: 60, fl2: -90 }), k(3, {})];
  A.techPose = [k(0, { fl1: 70, fl2: -110, bl1: 10, bl2: -100, t: 20, fa1: 60, ba1: 50 }), k(3, {})];
  A.shove = [k(0, { t: -6, fa1: 40, fa2: 90, ba1: 40, ba2: 90 }), k(1, { t: 22, fa1: 90, fa2: 0, ba1: 88, ba2: 0, x: 1.5 }), k(2, { t: 22, fa1: 90, fa2: 0, ba1: 88, ba2: 0, x: 1.5 }), k(3, {})];

  // ---------- pose por estado ----------
  H.poseFor = function (f) {
    const s = f.state, st = f.st;
    const wIdle = f.app.wpn && H.WPN[f.app.wpn] ? H.WPN[f.app.wpn].idle : 0;
    const t = f.t;
    let p;
    switch (s) {
      case 'idle': case 'respawn': {
        const b = Math.sin(t * 0.07);
        // guardia de combate: piernas abiertas, pecho fuera, puño arriba
        p = P({ t: 3 + b * 1.5, h: -4, fa1: 38 + b * 3, fa2: 78, ba1: 18 - b * 2, ba2: 85, w: wIdle - 10, fl1: 24, fl2: -14 - Math.max(0, b) * 5, bl1: -22, bl2: -4 - Math.max(0, b) * 4 });
        if (f.def.idlePose) Object.assign(p, f.def.idlePose(t));
        break;
      }
      case 'walk': case 'dash': case 'run': {
        const run = s !== 'walk';
        f.walkPh = (f.walkPh || 0) + Math.abs(f.vx) * (run ? 0.2 : 0.26) + 0.02;
        const ph = f.walkPh, sn = Math.sin(ph), cs = Math.cos(ph);
        const A1 = run ? 46 : 26;
        p = P({
          t: run ? 18 : 6, h: run ? -8 : 0,
          fl1: A1 * sn + (run ? 10 : 0), fl2: -12 - (run ? 70 : 30) * Math.max(0, cs),
          bl1: -A1 * sn + (run ? 10 : 0), bl2: -12 - (run ? 70 : 30) * Math.max(0, -cs),
          fa1: -A1 * 0.9 * sn + 10, fa2: run ? 95 : 40, ba1: A1 * 0.9 * sn - 5, ba2: run ? 95 : 35, w: wIdle - (run ? 60 : 0),
        });
        if (s === 'dash' && f.sf < 3) { p.t = 26; p.fl1 = 50; p.bl1 = -40; }
        break;
      }
      case 'skid': p = P({ t: -16, fl1: 50, fl2: -20, bl1: -10, bl2: -60, fa1: -20, ba1: -40, w: wIdle }); break;
      case 'crouch': p = P({ t: 22, fl1: 70, fl2: -108, bl1: 10, bl2: -100, fa1: 40, fa2: 60, ba1: 20, ba2: 70, w: wIdle - 40 }); break;
      case 'jumpsquat': p = P({ t: 15, fl1: 50, fl2: -85, bl1: 0, bl2: -75, fa1: -20, ba1: -30, w: wIdle }); break;
      case 'land': { const kk = Math.max(0, 1 - f.sf / Math.max(1, f.lag)); p = H.lerpPose(P({ w: wIdle }), P({ t: 20, fl1: 60, fl2: -95, bl1: 5, bl2: -85, fa1: 30, ba1: 10, w: wIdle }), kk); break; }
      case 'air': {
        if (f.tumble) { p = P({ t: -10, r: -t * 14, fa1: 140, ba1: -120, fl1: 40, fl2: -60, bl1: -30, bl2: -40 }); break; }
        const up = H.clamp(-f.vy / 2.5, 0, 1);
        p = H.lerpPose(P({ t: 2, fl1: 18, fl2: -30, bl1: -14, bl2: -36, fa1: 55, fa2: 40, ba1: -45, ba2: 40, w: wIdle }), P({ t: 8, fl1: 45, fl2: -75, bl1: -12, bl2: -60, fa1: 35, fa2: 60, ba1: -25, ba2: 50, w: wIdle }), up);
        if (f.djT !== undefined && f.djT < 22) { p.r = (f.djT / 22) * 360; p.fl1 = 70; p.fl2 = -120; p.bl1 = 50; p.bl2 = -110; }
        break;
      }
      case 'airdodge': p = P({ t: 30, fl1: 80, fl2: -130, bl1: 60, bl2: -120, fa1: 60, fa2: 100, ba1: 50, ba2: 100, w: wIdle }); break;
      case 'helpless': p = P({ t: -6, h: -10, fa1: 150 + Math.sin(t * 0.3) * 10, fa2: 10, ba1: 160 + Math.cos(t * 0.3) * 10, ba2: 10, fl1: 8, fl2: -10, bl1: -10, bl2: -16, w: wIdle }); break;
      case 'shield': p = P({ t: 12, fa1: 75, fa2: 80, ba1: 60, ba2: 95, fl1: 35, fl2: -55, bl1: -18, bl2: -45, w: wIdle - 70 }); break;
      case 'hitstun': case 'grabbed': case 'locked': {
        if (s === 'hitstun' && f.tumble && !f.ground) p = P({ t: -10, r: -t * 18, fa1: 140, ba1: -120, fl1: 40, fl2: -60, bl1: -30, bl2: -40 });
        else p = P({ t: -20, h: -22, fa1: -40, fa2: -20, ba1: -60, ba2: -10, fl1: 22, fl2: -10, bl1: -26, bl2: -8, w: wIdle });
        break;
      }
      case 'down': p = P({ r: -90, t: 0, fa1: 60 + Math.sin(t * 0.1) * 4, ba1: -40, fl1: 10, bl1: -10 }); break;
      case 'dizzy': p = P({ t: -5 + Math.sin(t * 0.15) * 12, h: Math.sin(t * 0.2) * 20, fa1: -10, ba1: 10, w: wIdle }); break;
      case 'grabbing': p = P({ t: 15, fa1: 85, fa2: 10, ba1: 80, ba2: 10, fl1: 30, bl1: -20 }); break;
      case 'ledge': p = P({ t: 8, fa1: 172, fa2: 0, ba1: 168, ba2: 0, fl1: -4 + Math.sin(t * 0.05) * 3, fl2: 0, bl1: 6, bl2: -8, w: wIdle }); break;
      case 'shieldbreak': p = P({}); break;
      case 'attack': {
        const m = f.move;
        if (m.pose) p = m.pose(f, f.mf);
        else p = H.animAt(m.anim || 'punch', f.mf, m.S, m.E, m.T, {});
        if (m.charge !== undefined && f.chargeT > 0) { p.x += Math.sin(t * 1.7) * 0.25; }
        break;
      }
      case 'ultra': p = f.ultraPose ? f.ultraPose(f) : H.animAt('raise', 20, 10, 30, 40, {}); break;
      default: p = P({ w: wIdle });
    }
    return p;
  };

  // ---------- constructor de movimientos ----------
  const hit = (H.hb = function (f0, f1, b, x, y, r, d, a, bk, kg, o) {
    return Object.assign({ f: [f0, f1], b, x, y, r, d, a, bk, kg }, o || {});
  });
  H.mv = function (o) {
    if (o.hits && o.hits.length) {
      if (o.S === undefined) o.S = Math.min(...o.hits.map((h) => h.f[0]));
      if (o.E === undefined) o.E = Math.max(...o.hits.map((h) => h.f[1]));
    } else {
      if (o.S === undefined) o.S = Math.max(1, Math.floor(o.T * 0.3));
      if (o.E === undefined) o.E = Math.max(o.S + 1, Math.floor(o.T * 0.5));
    }
    return o;
  };
  // escala frames (sp) y poder (pw)
  function scale(m, sp, pw) {
    if (!m) return m;
    const f = (v) => Math.max(1, Math.round(v * sp));
    const o = Object.assign({}, m);
    o.T = f(m.T); o.S = f(m.S); o.E = f(m.E);
    if (m.iasa) o.iasa = f(m.iasa);
    if (m.charge !== undefined) o.charge = f(m.charge);
    if (m.next) o.next = [m.next[0], f(m.next[1])];
    if (m.landLag) o.landLag = Math.round(m.landLag * (0.6 + sp * 0.4));
    if (m.hits) o.hits = m.hits.map((h) => Object.assign({}, h, { f: [f(h.f[0]), f(h.f[1])], d: +(h.d * pw).toFixed(1) }));
    if (m.vel) o.vel = m.vel.map((v) => [f(v[0]), f(v[1]), v[2], v[3]]);
    return o;
  }
  H.scaleMove = scale;

  // ---------- conjuntos de normales ----------
  const SETS = {};
  SETS.fist = (o) => ({
    jab1: { anim: 'punch', T: 17, hits: [hit(3, 4, 'hF', 0.6, 0, 2.6, 3, 28, 10, 22)], next: ['jab2', 6], sfx: 'swing' },
    jab2: { anim: 'punch2', T: 18, hits: [hit(3, 4, 'hB', 0.6, 0, 2.6, 3, 28, 10, 22)], next: ['jab3', 6], sfx: 'swing' },
    jab3: { anim: 'kickJab', T: 32, hits: [hit(5, 7, 'fF', 0.4, 0, 3, 5, 361, 40, 110)], sfx: 'swing' },
    ftilt: { anim: 'kickF', T: 28, hits: [hit(7, 9, 'fF', 0.5, 0, 3.1, 9, 361, 30, 96), hit(7, 9, 'kF', 0, 0, 2.4, 8, 361, 26, 90)], sfx: 'swing' },
    utilt: { anim: 'uppercut', T: 30, hits: [hit(6, 10, 'hF', 0, -0.5, 3.1, 8, 93, 38, 115), hit(6, 9, 'head', 0, 0, 2.4, 7, 93, 38, 110)], sfx: 'swing' },
    dtilt: { anim: 'lowKick', T: 22, hits: [hit(5, 7, 'fF', 0.5, 0, 2.8, 6, 72, 40, 72)], crouchEnd: true, sfx: 'swing' },
    dashatk: { anim: 'dashKick', T: 38, hits: [hit(7, 10, 'fF', 0.5, 0, 3.4, 10, 45, 56, 76), hit(11, 16, 'fF', 0.5, 0, 3, 7, 45, 40, 70)], vel: [[1, 14, 2.1, null]], keepVel: true, slideK: 0.5, sfx: 'swing' },
    fsmash: { anim: 'smashPunch', T: 50, charge: 10, hits: [hit(15, 17, 'hF', 0.8, 0, 3.6, 17, 361, 32, 100, { fx: 'big' }), hit(15, 17, 'eF', 0, 0, 2.6, 14, 361, 30, 96)], sfx: 'swingH' },
    usmash: { anim: 'clap', T: 46, charge: 7, hits: [hit(10, 14, 'hF', 0, -0.4, 3.6, 15, 88, 34, 100, { fx: 'big' }), hit(10, 14, 'hB', 0, -0.4, 3.2, 14, 88, 34, 100)], sfx: 'swingH' },
    dsmash: { anim: 'splits', T: 46, charge: 4, hits: [hit(7, 9, 'fF', 0.4, 0, 3.4, 13, 28, 30, 96, { fx: 'big' }), hit(7, 9, 'fB', -0.4, 0, 3.4, 13, 28, 30, 96, { g: 1 })], sfx: 'swingH' },
    nair: { anim: 'nairKick', air: true, T: 40, landLag: 8, hits: [hit(4, 7, 'fF', 0.3, 0, 3.2, 10, 361, 22, 100), hit(8, 20, 'fF', 0.3, 0, 2.8, 6, 361, 12, 92)], sfx: 'swing' },
    fair: { anim: 'hammer', air: true, T: 42, landLag: 15, hits: [hit(13, 13, 'hF', 0, 0.4, 3.2, 15, 270, 20, 92, { fx: 'big', g: 0 }), hit(14, 16, 'hF', 0, 0, 3.4, 13, 361, 30, 100, { g: 0 })], sfx: 'swingH' },
    bair: { anim: 'kickB', air: true, T: 32, landLag: 10, hits: [hit(7, 10, 'fB', -0.3, 0, 3.2, 12, 361, 22, 104), hit(11, 15, 'fB', -0.3, 0, 2.6, 8, 361, 12, 96)], sfx: 'swing' },
    uair: { anim: 'flipUp', air: true, T: 32, landLag: 8, hits: [hit(5, 10, 'fF', 0, 0, 3.2, 8, 80, 30, 118)], sfx: 'swing' },
    dair: { anim: 'stomp', air: true, T: 42, landLag: 17, hits: [hit(12, 18, 'fF', 0, 0.5, 3.6, 13, 275, 28, 92, { fx: 'big' }), hit(12, 18, 'fB', 0, 0.5, 3.4, 13, 275, 28, 92), hit(12, 18, 'hip', 0, 2, 3.2, 12, 275, 26, 90), hit(18, 24, 'fF', 0, 0.5, 2.6, 8, 361, 15, 85)], sfx: 'swingH' },
  });
  SETS.slap = (o) => {
    const s = SETS.fist(o);
    s.jab1 = { anim: 'slap', T: 18, hits: [hit(4, 5, 'hF', 0.6, 0, 2.8, 3, 28, 10, 22, { fx: 'slap' })], next: ['jab2', 7], sfx: 'swing' };
    s.jab2 = { anim: 'backhand', T: 18, hits: [hit(4, 5, 'hF', 0.6, 0, 2.8, 3, 28, 10, 22, { fx: 'slap' })], next: ['jab3', 7], sfx: 'swing' };
    s.jab3 = { anim: 'bigSlap', T: 34, hits: [hit(7, 9, 'hF', 0.6, 0, 3.3, 6, 361, 45, 112, { fx: 'slap' })], sfx: 'swing' };
    s.ftilt = { anim: 'slap', T: 28, hits: [hit(7, 9, 'hF', 0.7, 0, 3.3, 9, 361, 30, 98, { fx: 'slap' })], sfx: 'swing' };
    s.fsmash = { anim: 'bigSlap', T: 50, charge: 10, hits: [hit(15, 17, 'hF', 0.8, 0, 3.8, 17, 361, 34, 101, { fx: 'slap', lag: 1.2 })], sfx: 'swingH' };
    return s;
  };
  SETS.staff = (o) => {
    const W = { wT: 'wT', wM: 'wM' };
    return {
      jab1: { anim: 'thrust', T: 19, hits: [hit(4, 5, W.wT, 0, 0, 2.6, 3, 28, 10, 25), hit(4, 5, W.wM, 0, 0, 2.2, 3, 28, 10, 25)], next: ['jab2', 7], sfx: 'swing' },
      jab2: { anim: 'backhand', T: 20, hits: [hit(4, 5, W.wT, 0, 0, 2.6, 3, 28, 10, 25), hit(4, 5, W.wM, 0, 0, 2.2, 3, 28, 10, 25)], next: ['jab3', 7], sfx: 'swing' },
      jab3: { anim: 'swingF', T: 32, hits: [hit(6, 8, W.wT, 0, 0, 3.2, 5, 361, 42, 110), hit(6, 8, W.wM, 0, 0, 2.6, 5, 361, 42, 110)], sfx: 'swing' },
      ftilt: { anim: 'swingF', T: 32, hits: [hit(8, 10, W.wT, 0, 0, 3.3, 10, 361, 30, 95), hit(8, 10, W.wM, 0, 0, 2.7, 9, 361, 28, 92)], sfx: 'swing' },
      utilt: { anim: 'swingUp', T: 32, hits: [hit(7, 13, W.wT, 0, 0, 3.4, 8, 96, 40, 114), hit(7, 13, W.wM, 0, 0, 2.6, 7, 96, 38, 108)], sfx: 'swing' },
      dtilt: { anim: 'swingLow', T: 24, hits: [hit(6, 8, W.wT, 0, 0, 3.0, 7, 25, 38, 70), hit(6, 8, W.wM, 0, 0, 2.4, 6, 25, 36, 68)], crouchEnd: true, sfx: 'swing' },
      dashatk: { anim: 'dashAtk', T: 38, hits: [hit(8, 12, W.wT, 0, 0, 3.2, 10, 48, 55, 76), hit(8, 12, W.wM, 0, 0, 2.6, 9, 48, 52, 74)], vel: [[1, 14, 2.1, null]], keepVel: true, slideK: 0.5, sfx: 'swing' },
      fsmash: { anim: 'swingOver', T: 52, charge: 12, hits: [hit(16, 18, W.wT, 0, 0, 3.9, 17, 361, 34, 100, { fx: 'big' }), hit(16, 18, W.wM, 0, 0, 3.0, 15, 361, 32, 96)], sfx: 'swingH' },
      usmash: { anim: 'swingUp', T: 48, charge: 8, hits: [hit(11, 16, W.wT, 0, 0, 4, 16, 90, 35, 100, { fx: 'big' }), hit(11, 16, W.wM, 0, 0, 3, 14, 94, 34, 98)], sfx: 'swingH' },
      dsmash: { anim: 'sweep2', T: 48, charge: 5, hits: [hit(8, 10, W.wT, 0, 0, 3.4, 14, 28, 30, 95, { fx: 'big' }), hit(8, 10, W.wM, 0, 0, 2.6, 12, 28, 30, 92), hit(14, 16, W.wT, 0, 0, 3.4, 13, 28, 30, 95, { g: 1 }), hit(14, 16, W.wM, 0, 0, 2.6, 11, 28, 30, 92, { g: 1 })], sfx: 'swingH' },
      nair: { anim: 'spin', air: true, T: 40, landLag: 8, hits: [hit(5, 9, W.wT, 0, 0, 3.2, 10, 361, 22, 100), hit(5, 9, W.wM, 0, 0, 2.6, 9, 361, 20, 98), hit(10, 18, W.wT, 0, 0, 2.8, 6, 361, 12, 92)], sfx: 'swing' },
      fair: { anim: 'swingOver', air: true, T: 40, landLag: 15, hits: [hit(11, 14, W.wT, 0, 0, 3.6, 13, 361, 30, 100, { fx: 'big' }), hit(11, 14, W.wM, 0, 0, 2.8, 11, 361, 28, 96)], sfx: 'swingH' },
      bair: { anim: 'kickB', air: true, T: 32, landLag: 10, hits: [hit(7, 10, 'fB', -0.3, 0, 3.2, 12, 361, 22, 104), hit(11, 15, 'fB', -0.3, 0, 2.6, 8, 361, 12, 96)], sfx: 'swing' },
      uair: { anim: 'uairW', air: true, T: 32, landLag: 8, hits: [hit(6, 12, W.wT, 0, 0, 3.4, 9, 80, 30, 118), hit(6, 12, W.wM, 0, 0, 2.6, 8, 80, 30, 112)], sfx: 'swing' },
      dair: { anim: 'swingDown', air: true, T: 42, landLag: 17, hits: [hit(11, 17, W.wT, 0, 0, 3.8, 13, 275, 28, 92, { fx: 'big' }), hit(11, 17, W.wM, 0, 0, 3.2, 12, 280, 26, 90), hit(11, 17, 'fF', 0, 0.5, 3, 11, 280, 24, 88)], sfx: 'swingH' },
    };
  };
  SETS.sword = (o) => {
    const s = SETS.staff(o);
    for (const n in s) {
      const m = s[n];
      m.hits = m.hits.map((h) => (h.b === 'wT' || h.b === 'wM' ? Object.assign({}, h, { r: h.r + 0.6 }) : h));
      if (['jab1', 'jab2', 'ftilt', 'utilt', 'dtilt', 'nair', 'fair', 'uair'].includes(n)) m.T = Math.max(m.T - 3, (m.hits[m.hits.length - 1].f[1] || 8) + 6);
    }
    s.jab1.anim = 'swingF'; s.jab2.anim = 'backhand';
    return s;
  };
  SETS.claw = (o) => {
    const s = SETS.fist(o);
    s.jab1 = { anim: 'swingF', T: 17, hits: [hit(3, 4, 'hF', 0.8, 0, 2.8, 3, 28, 10, 22, { fx: 'dark' })], next: ['jab2', 6], sfx: 'swing', wpn: 'claws' };
    s.jab2 = { anim: 'backhand', T: 18, hits: [hit(3, 4, 'hF', 0.8, 0, 2.8, 3, 28, 10, 22, { fx: 'dark' })], next: ['jab3', 6], sfx: 'swing', wpn: 'claws' };
    s.ftilt = { anim: 'swingF', T: 27, hits: [hit(7, 9, 'hF', 1, 0, 3.2, 9, 361, 30, 95, { fx: 'dark' })], sfx: 'swing', wpn: 'claws' };
    s.fsmash = { anim: 'swingOver', T: 50, charge: 10, hits: [hit(15, 17, 'hF', 1, 0, 3.8, 17, 361, 32, 100, { fx: 'dark' })], sfx: 'swingH', wpn: 'claws' };
    return s;
  };

  // Movimientos comunes (agarres, defensa, orillas)
  function common(o) {
    const pw = 1;
    return {
      grab: { anim: 'grab', T: 28, hits: [hit(5, 9, 'hF', 0.6, 0, 3.4, 0, 0, 0, 0, { grab: true }), hit(5, 9, 'body', 2.2, 0, 4.2, 0, 0, 0, 0, { grab: true })] },
      dashgrab: { anim: 'grab', T: 34, hits: [hit(7, 11, 'hF', 0.6, 0, 3.4, 0, 0, 0, 0, { grab: true }), hit(7, 11, 'body', 2.2, 0, 4.2, 0, 0, 0, 0, { grab: true })], vel: [[1, 9, 1.5, null]], keepVel: true },
      pummel: { anim: 'pummel', T: 18, S: 6, E: 7, frame: (f, M, mf) => { if (mf === 6 && f.grabbed) { const v = f.grabbed; v.addDamage(1.5); f.stats.dealt += 1.5; v.flash = 4; f.freeze = v.freeze = 4; M.fx.spark(v.x, v.y - 7, '#fff', 0.7); H.Audio.sfx('hit', 0.4); } if (f.grabbed) f.holdPos(f.grabbed); }, end: (f) => { if (f.grabbed) { f.setState('grabbing'); f.sf = 10; } } },
      fthrow: mkThrow('throwF', 9, 45, 60, 58, false, o.throws && o.throws.f),
      bthrow: mkThrow('throwB', 11, 45, 60, 72, true, o.throws && o.throws.b),
      uthrow: mkThrow('throwU', 7, 90, 70, 62, false, o.throws && o.throws.u),
      dthrow: mkThrow('throwD', 6, 72, 66, 40, false, o.throws && o.throws.d),
      rollF: { anim: 'roll', T: 30, S: 4, E: 18, intang: [4, 18], vel: [[1, 20, 2.0, null]], end: (f) => { f.F = -f.F; }, sfx: 'roll' },
      rollB: { anim: 'roll', T: 30, S: 4, E: 18, intang: [4, 18], vel: [[1, 20, -2.0, null]], sfx: 'roll' },
      spotdodge: { anim: 'spot', T: 24, S: 3, E: 17, intang: [3, 17] },
      // arranque de la Ultra: una embestida que TIENE que conectar
      ultraStrike: {
        anim: 'dashAtk', T: 34, S: 4, E: 19, grav: 0, noTurn: true,
        start: (f) => { f.ultraVictims = []; f.ultraCatchAt = 0; f.vy = 0; },
        vel: [[2, 17, 3.0, 0], [18, 22, 0.8, null]],
        hits: [hit(4, 19, 'body', 3.2, 0, 5.2, 0, 0, 0, 0, { ultraCatch: true }), hit(4, 19, 'hF', 1.5, 0, 4, 0, 0, 0, 0, { ultraCatch: true })],
        frame: (f, M, mf) => {
          if (mf % 2 === 0) M.fx.spark(f.x - f.F * 3 + H.rand(-2, 2), f.y - H.rand(2, 12), '#fff0a0', 0.8);
          if (f.ultraVictims.length && mf >= f.ultraCatchAt + 2) M.beginUltra(f);
        },
        end: (f, M) => {
          if (!f.ultraVictims.length) { M.fx.text(f.x, f.y - 20, H.L('¡Falló!', 'Missed!'), '#ffd0a0', 4, 50); H.Audio.sfx('back'); f.lag = 14; }
        },
        landKeep: true,
      },
      getup: { anim: 'getup', T: 30, S: 10, E: 20, intang: [0, 22] },
      getupRoll: { anim: 'getup', T: 34, S: 10, E: 22, intang: [0, 24], vel: [[1, 22, -1.7, null]] },
      getupAtk: { anim: 'getupAtk', T: 46, intang: [0, 20], hits: [hit(18, 22, 'fF', 0, 0, 3.2, 7, 361, 60, 50), hit(18, 22, 'fB', 0, 0, 3.2, 7, 361, 60, 50, { g: 1 })] },
      tech: { anim: 'techPose', T: 26, S: 8, E: 18, intang: [0, 20] },
      techRoll: { anim: 'roll', T: 36, S: 6, E: 22, intang: [0, 24], vel: [[1, 24, -1.8, null]] },
      ledgeClimb: { anim: 'climb', T: 30, S: 10, E: 20, intang: [0, 26], climbT: 22, climbX: 4 },
      ledgeRoll: { anim: 'roll', T: 46, S: 10, E: 34, intang: [0, 36], climbT: 16, climbX: 3, vel: [[17, 36, 2.0, null]] },
      ledgeAtk: { anim: 'getupAtk', T: 50, intang: [0, 24], climbT: 20, climbX: 4, hits: [hit(26, 30, 'fF', 0, 0, 3.4, 8, 361, 60, 22), hit(26, 30, 'hF', 0, 0, 3, 8, 361, 60, 22)] },
    };
  }
  function mkThrow(anim, d, a, bk, kg, back, ov) {
    ov = ov || {};
    const rel = ov.rel || 12;
    return Object.assign({
      anim, T: ov.T || 34, S: rel - 4, E: rel, throwF: rel,
      frame: (f, M, mf) => {
        const v = f.grabbed;
        if (!v) return;
        if (mf < rel) {
          const hp = f.pts ? [(f.pts.hF[0] + f.pts.hB[0]) / 2, (f.pts.hF[1] + f.pts.hB[1]) / 2] : [f.F * 5, -7];
          v.x = f.x + hp[0];
          v.y = f.y + hp[1] + 7;
          v.ground = f.ground && v.y >= f.y - 0.5 ? f.ground : null;
          if (v.y > f.y) v.y = f.y;
          v.vx = v.vy = v.kbx = v.kby = 0;
        } else if (mf === rel) {
          f.grabbed = null; v.grabber = null;
          const dir = back ? -f.F : f.F;
          if (back) v.x = f.x - f.F * 4;
          v.ground = null;
          if (v.y >= f.y - 0.5) v.y = f.y - 0.6;
          const r = v.takeHit({ d: ov.d || d, a: ov.a || a, bk: ov.bk || bk, kg: ov.kg || kg }, f, dir, M, { throw: true });
          if (ov.fx) M.fx.burst(v.x, v.y - 7, ov.fx, 1);
          M.fx.hitSpark(v.x, v.y - 7, (ov.d || d), ov.fxType);
          H.Audio.sfx('throw');
          H.Audio.sfx('hit', (ov.d || d) / 8);
          if (r && r.lag) f.freeze = Math.floor(r.lag * 0.6);
          if (ov.after) ov.after(f, v, M);
        }
      },
      end: (f) => { if (f.grabbed) { const v = f.grabbed; f.grabbed = null; v.grabber = null; v.setState('air'); } },
    }, ov.extra || {});
  }
  H.mkThrow = mkThrow;

  // Construye el moveset final de un personaje
  H.buildMoves = function (def) {
    const sp = (def.speed || 1) * 0.88, pw = def.power || 1; // ritmo global más rápido
    const base = SETS[def.style || 'fist'](def);
    const all = Object.assign({}, common(def), base, def.normals || {});
    const out = {};
    for (const n in all) {
      let m = all[n];
      if (!m) continue;
      const isNormal = n in base || (def.normals && n in def.normals);
      m = H.mv(Object.assign({}, m));
      if (isNormal && !m.noScale) m = scale(m, sp, pw);
      if (m.wpn === undefined && def.normalWpn && isNormal) m.wpn = def.normalWpn[n];
      if (def.normalFx && isNormal && m.hits) m.hits = m.hits.map((h) => (!h.fx && (h.b === 'wT' || h.b === 'wM') ? Object.assign({}, h, { fx: def.normalFx }) : h));
      out[n] = m;
    }
    for (const n in def.specials || {}) out[n] = H.mv(Object.assign({}, def.specials[n]));
    for (const n in out) {
      const m = out[n];
      if (m.hits && !/throw|pummel/.test(n)) m.hits = m.hits.map((h) => (h.grab || h.f[1] - h.f[0] >= 3 ? h : Object.assign({}, h, { f: [h.f[0], h.f[1] + 1] })));
    }
    for (const n in out) { out[n].name = n; if (out[n].air && out[n].landLag === undefined) out[n].landLag = 10; }
    // como en Smash: los aéreos y los tilts se pueden cortar poco después del último golpe,
    // para encadenar dos aéreos en un salto o seguir un combo
    const end = (m) => (m.hits || []).reduce((e, h) => (h.grab ? e : Math.max(e, h.f[1] || 0)), 0);
    for (const n of ['nair', 'fair', 'bair', 'uair', 'dair']) { const m = out[n]; if (m && m.iasa === undefined && m.hits && m.hits.length) m.iasa = Math.min(m.T, end(m) + 8); }
    for (const n of ['ftilt', 'utilt', 'dtilt']) { const m = out[n]; if (m && m.iasa === undefined && m.hits && m.hits.length) m.iasa = Math.min(m.T, end(m) + 11); }
    return out;
  };
})();
