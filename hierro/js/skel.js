// Super Bible Bros — esqueleto, poses, animaciones y dibujo de personajes.
(function () {
  'use strict';
  const D2R = H.D2R;
  const SK = (H.SK = { th: 3.3, sh: 3.25, to: 4.55, nk: 0.55, hr: 1.36, ua: 2.75, fa: 2.5 });

  // Pose base (ángulos en grados; extremidades medidas desde "hacia abajo", + = hacia adelante)
  const BASE = (H.BASE = { x: 0, y: 0, t: 5, h: 0, r: 0, fa1: 20, fa2: 50, ba1: -6, ba2: 40, fl1: 14, fl2: -8, bl1: -12, bl2: -6, w: 0, wb: 0, sx: 1, sy: 1 });
  const FIELDS = Object.keys(BASE);
  H.pose = (o) => Object.assign({}, BASE, o);
  H.lerpPose = function (a, b, t, out) {
    out = out || {};
    for (const k of FIELDS) out[k] = a[k] + (b[k] - a[k]) * t;
    return out;
  };

  // ---------- armas ----------
  const WPN = (H.WPN = {
    staff: { len: 11, grip: 0.32, idle: 105 },
    crossStaff: { len: 11.5, grip: 0.3, idle: 105 },
    crook: { len: 10, grip: 0.3, idle: 105 },
    sword: { len: 5.6, grip: 0, idle: 40 },
    jawbone: { len: 3.6, grip: 0.1, idle: 60 },
    axe: { len: 5.5, grip: 0.08, idle: 70 },
    oar: { len: 11, grip: 0.4, idle: 100 },
    keys: { len: 2.2, grip: 0, idle: 10 },
    scroll: { len: 2.4, grip: 0.5, idle: 90 },
    tablets: { len: 4.2, grip: 0.1, idle: 100 },
    pitchfork: { len: 10, grip: 0.3, idle: 105 },
    lance: { len: 13, grip: 0.3, idle: 80 },
    harp: { len: 3.6, grip: 0.1, idle: 90 },
    sling: { len: 3.2, grip: 0, idle: 0 },
    claws: { len: 1.4, grip: 0, idle: 0 },
    flameSword: { len: 6.8, grip: 0, idle: 40 },
    longsword: { len: 7, grip: 0, idle: 40 },
    lily: { len: 10, grip: 0.3, idle: 100 },
    trumpet: { len: 4.6, grip: 0, idle: 60 },
    labarum: { len: 12.5, grip: 0.32, idle: 100 },
    mace: { len: 5.4, grip: 0.04, idle: 45 },
    hammer: { len: 5.2, grip: 0.06, idle: 50 },
    dagger: { len: 3.4, grip: 0, idle: 30 },
    gospel: { len: 3, grip: 0.4, idle: 85 },
    bigMace: { len: 6.4, grip: 0.04, idle: 45 },
    saltire: { len: 11.5, grip: 0.3, idle: 100 },
    greatsword: { len: 8.6, grip: 0, idle: 35 },
  });

  // ---------- cinemática directa ----------
  function rot(p, c, cs, sn) {
    const dx = p[0] - c[0], dy = p[1] - c[1];
    p[0] = c[0] + dx * cs - dy * sn;
    p[1] = c[1] + dx * sn + dy * cs;
  }
  H.fk = function (p, app, F, grounded, wpnName) {
    const s = app.scale || 1, lk = app.legK || 1;
    const th = SK.th * s * lk, sh = SK.sh * s * lk, to = SK.to * s * (app.torsoK || 1), ua = SK.ua * s, fa = SK.fa * s, hr = SK.hr * s * (app.headK || 1), nk = SK.nk * s;
    const dn = (a, l) => { const r = a * D2R; return [F * Math.sin(r) * l, Math.cos(r) * l]; };
    const up = (a, l) => { const r = a * D2R; return [F * Math.sin(r) * l, -Math.cos(r) * l]; };
    const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
    const hip = [p.x * F, -(th + sh) + p.y];
    const kF = add(hip, dn(p.fl1, th)), fF = add(kF, dn(p.fl1 + p.fl2, sh));
    const kB = add(hip, dn(p.bl1, th)), fB = add(kB, dn(p.bl1 + p.bl2, sh));
    const neck = add(hip, up(p.t, to));
    const head = add(neck, up(p.t + p.h, nk + hr));
    const sho = add(neck, up(p.t, -0.5 * s));
    const shF = [sho[0] + F * 0.25 * s, sho[1]], shB = [sho[0] - F * 0.3 * s, sho[1]];
    const eF = add(shF, dn(p.fa1, ua)), hF = add(eF, dn(p.fa1 + p.fa2, fa));
    const eB = add(shB, dn(p.ba1, ua)), hB = add(eB, dn(p.ba1 + p.ba2, fa));
    const wn = wpnName !== undefined ? wpnName : app.wpn;
    const W = wn && WPN[wn];
    const wa = p.fa1 + p.fa2 + p.w;
    const wd = dn(wa, 1);
    let wT = hF, wM = hF, wBt = hF;
    if (W) {
      const L = W.len * s;
      wT = [hF[0] + wd[0] * L * (1 - W.grip), hF[1] + wd[1] * L * (1 - W.grip)];
      wBt = [hF[0] - wd[0] * L * W.grip, hF[1] - wd[1] * L * W.grip];
      wM = [hF[0] + wd[0] * L * (1 - W.grip) * 0.55, hF[1] + wd[1] * L * (1 - W.grip) * 0.55];
    }
    const pts = { hip, kF, fF, kB, fB, neck, head, sho, shF, shB, eF, hF, eB, hB, wT, wM, wBt };
    const center = add(hip, up(p.t, to * 0.45));
    pts.body = center;
    if (p.r) {
      const a = F * p.r * D2R, cs = Math.cos(a), sn = Math.sin(a);
      for (const k in pts) if (k !== 'body') rot(pts[k], center, cs, sn);
    }
    if (grounded) {
      let m = Math.max(pts.fF[1], pts.fB[1]);
      if (p.r || p.t > 60 || p.t < -60) m = Math.max(m, pts.kF[1], pts.kB[1], pts.head[1] + hr * 0.9, pts.hip[1] + 0.6 * s);
      else m = Math.max(m, pts.kF[1] - 0.2, pts.kB[1] - 0.2);
      for (const k in pts) pts[k][1] -= m;
    }
    pts.F = F; pts.s = s; pts.hr = hr; pts.wa = wa; pts.wpn = wn;
    pts.ba = p.ba1 + p.ba2 + p.wb;
    pts.rot = p.r || 0;
    pts.t = p.t;
    return pts;
  };

  // ---------- animaciones por fases ----------
  // Cada clave: [fase, pose parcial]; fase 0..1 = arranque, 1..2 = golpe activo, 2..3 = recuperación
  const A = (H.ANIM = {});
  const k = (ph, o) => [ph, o];
  A.punch = [k(0, { t: 8, fa1: 0, fa2: 110, ba1: 25, ba2: 70, fl1: 24 }), k(1, { t: 16, fa1: 88, fa2: 2, ba1: -20, ba2: 80, x: 0.8, fl1: 26 }), k(2, { t: 14, fa1: 84, fa2: 8, x: 0.8 }), k(3, {})];
  A.punch2 = [k(0, { t: 12, fa1: 60, fa2: 40, ba1: -10, ba2: 120 }), k(1, { t: 18, ba1: 88, ba2: 2, fa1: -15, fa2: 90, x: 1 }), k(2, { t: 18, ba1: 84, ba2: 6, x: 1 }), k(3, {})];
  A.kickJab = [k(0, { t: -4, fl1: 55, fl2: -105, fa1: 10, fa2: 80 }), k(1, { t: -14, fl1: 96, fl2: -2, fa1: -30, ba1: 30, x: 0.6 }), k(2, { t: -12, fl1: 88, fl2: -12 }), k(3, {})];
  A.slap = [k(0, { t: -6, fa1: 200, fa2: 30, ba1: -20, ba2: 30 }), k(1, { t: 18, fa1: 96, fa2: -4, x: 1 }), k(2, { t: 20, fa1: 62, fa2: -10, x: 1 }), k(3, {})];
  A.backhand = [k(0, { t: 12, fa1: 30, fa2: 125 }), k(1, { t: -6, fa1: 100, fa2: 0, x: 0.6 }), k(2, { t: -8, fa1: 118, fa2: 0, x: 0.6 }), k(3, {})];
  A.swingF = [k(0, { t: -8, fa1: 210, fa2: 10, w: 15, fl1: 22, bl1: -22 }), k(1, { t: 18, fa1: 96, fa2: 0, w: 0, x: 1.4, fl1: 34, bl1: -30 }), k(2, { t: 20, fa1: 55, fa2: 5, w: 8, x: 1.4, fl1: 34, bl1: -30 }), k(3, {})];
  A.swingOver = [k(0, { t: -14, fa1: 192, fa2: 0, w: 0, ba1: 160, ba2: 10 }), k(1, { t: 24, fa1: 82, fa2: 0, w: 0, ba1: 70, x: 2, fl1: 38, fl2: -14, bl1: -32 }), k(2, { t: 26, fa1: 40, fa2: 0, w: 5, ba1: 40, x: 2, fl1: 38, fl2: -14, bl1: -32 }), k(3, {})];
  A.swingUp = [k(0, { t: 14, fa1: 35, fa2: 25, w: 45, fl1: 50, fl2: -80, bl1: -10, bl2: -60 }), k(1, { t: -4, fa1: 150, fa2: 0, w: 0 }), k(2, { t: -14, fa1: 210, fa2: 0, w: 0, h: -15 }), k(3, {})];
  A.swingLow = [k(0, { t: 26, fa1: -35, fa2: 20, w: 25, fl1: 70, fl2: -105, bl1: 10, bl2: -100 }), k(1, { t: 30, fa1: 72, fa2: 0, w: 12, fl1: 70, fl2: -105, bl1: 10, bl2: -100 }), k(2, { t: 30, fa1: 95, fa2: 0, w: 12, fl1: 70, fl2: -105, bl1: 10, bl2: -100 }), k(3, { t: 20, fl1: 70, fl2: -105, bl1: 10, bl2: -100 })];
  A.thrust = [k(0, { t: -4, fa1: -22, fa2: 112, w: 0, fl1: 20 }), k(1, { t: 18, fa1: 90, fa2: 0, w: 0, x: 1.8, fl1: 40, fl2: -10, bl1: -30 }), k(2, { t: 18, fa1: 88, fa2: 2, w: 0, x: 1.8, fl1: 40, fl2: -10, bl1: -30 }), k(3, {})];
  A.spin = [k(0, { fa1: 60, ba1: -60, fl1: 50, fl2: -90, bl1: -20, bl2: -90 }), k(1, { r: 0, fa1: 95, fa2: 0, ba1: -95, ba2: 0, fl1: 60, fl2: -30, bl1: -50, bl2: -30, w: 0 }), k(2, { r: 360, fa1: 95, fa2: 0, ba1: -95, ba2: 0, fl1: 60, fl2: -30, bl1: -50, bl2: -30, w: 0 }), k(3, { r: 360 })];
  A.kickF = [k(0, { fl1: 30, fl2: -115, t: -2, fa1: 30, fa2: 70 }), k(1, { fl1: 96, fl2: 0, t: -20, fa1: -40, ba1: -60 }), k(2, { fl1: 90, fl2: -10, t: -18, fa1: -40, ba1: -60 }), k(3, {})];
  A.kickB = [k(0, { t: 22, bl1: -20, bl2: -100, fl1: 40, fl2: -80 }), k(1, { t: 36, bl1: -100, bl2: -4, h: -20, fa1: 60, ba1: 40 }), k(2, { t: 32, bl1: -94, bl2: -14, h: -18, fa1: 60, ba1: 40 }), k(3, {})];
  A.flipUp = [k(0, { r: 0, fl1: 25, fl2: -70, t: 5 }), k(1, { r: -120, fl1: 150, fl2: 0, t: -10 }), k(2, { r: -260, fl1: 170, fl2: -10, t: -10 }), k(3, { r: -360 })];
  A.uairW = [k(0, { fa1: 55, fa2: 0, w: 0, fl1: 30, fl2: -60 }), k(1, { fa1: 140, fa2: 0, w: 0, t: -6 }), k(2, { fa1: 245, fa2: 0, w: 0, t: -10 }), k(3, {})];
  A.stomp = [k(0, { fl1: 80, fl2: -130, bl1: 60, bl2: -120, fa1: 140, ba1: 140, fa2: 0, ba2: 0, y: -2 }), k(1, { fl1: 6, fl2: 0, bl1: -6, bl2: 0, fa1: 160, ba1: 165, y: 1 }), k(2, { fl1: 6, fl2: 0, bl1: -6, bl2: 0, fa1: 160, ba1: 165, y: 1 }), k(3, {})];
  A.swingDown = [k(0, { fa1: 175, fa2: 0, w: 0, t: -10, fl1: 60, fl2: -90 }), k(1, { fa1: 12, fa2: 0, w: 0, t: 22, fl1: 40, fl2: -60 }), k(2, { fa1: -14, fa2: 0, w: 0, t: 22 }), k(3, {})];
  A.hammer = [k(0, { fa1: 195, ba1: 195, fa2: 10, ba2: 10, t: -10 }), k(1, { fa1: 72, ba1: 70, fa2: 0, ba2: 0, t: 20 }), k(2, { fa1: 30, ba1: 30, t: 22 }), k(3, {})];
  A.uppercut = [k(0, { fa1: 10, fa2: 130, fl1: 70, fl2: -110, bl1: 0, bl2: -90, t: 15 }), k(1, { fa1: 170, fa2: 5, t: -10, fl1: 12, fl2: -5, bl1: -15 }), k(2, { fa1: 176, fa2: 5, t: -12, fl1: 12, fl2: -5, bl1: -15 }), k(3, {})];
  A.headUp = [k(0, { t: 30, h: 20, fl1: 50, fl2: -90 }), k(1, { t: -20, h: -30, fa1: -40, ba1: -50 }), k(2, { t: -18, h: -25 }), k(3, {})];
  A.dashAtk = [k(0, { t: 20, fa1: -30, fl1: 30, bl1: -30 }), k(1, { t: 40, fa1: 86, fa2: 0, w: 0, ba1: -60, fl1: 72, fl2: -10, bl1: -60, bl2: -10, x: 2 }), k(2, { t: 38, fa1: 84, fa2: 4, w: 0, ba1: -60, fl1: 70, fl2: -12, bl1: -58, bl2: -12, x: 2 }), k(3, {})];
  A.dashKick = [k(0, { t: 10, fl1: 40, fl2: -100 }), k(1, { t: -30, r: 0, fl1: 100, fl2: 0, bl1: 30, bl2: -60, fa1: -40, ba1: -50 }), k(2, { t: -28, fl1: 96, fl2: -6, bl1: 30, bl2: -60, fa1: -40, ba1: -50 }), k(3, {})];
  A.splits = [k(0, { fl1: 30, fl2: -95, bl1: -30, bl2: -95, fa1: 20, ba1: -20 }), k(1, { fl1: 90, fl2: 0, bl1: -90, bl2: 0, fa1: 140, ba1: 150, t: 0 }), k(2, { fl1: 90, fl2: 0, bl1: -90, bl2: 0, fa1: 140, ba1: 150 }), k(3, {})];
  A.sweep2 = [k(0, { t: 24, fa1: -50, fa2: 0, w: 30, fl1: 60, fl2: -100, bl1: 0, bl2: -90 }), k(1, { t: 30, fa1: 75, fa2: 0, w: 20, fl1: 60, fl2: -100, bl1: 0, bl2: -90 }), k(2, { t: -20, fa1: -95, fa2: 0, w: -10, fl1: 60, fl2: -100, bl1: 0, bl2: -90 }), k(3, {})];
  A.clap = [k(0, { fa1: 120, fa2: 30, ba1: -60, ba2: 20, t: -6 }), k(1, { fa1: 175, fa2: 0, ba1: 185, ba2: 0, t: -6 }), k(2, { fa1: 178, fa2: 0, ba1: 182, ba2: 0, t: -6 }), k(3, {})];
  A.cast = [k(0, { fa1: 210, fa2: 20, t: -10, fl1: 26, bl1: -24 }), k(1, { fa1: 88, fa2: 0, w: 0, t: 15, fl1: 30, bl1: -26 }), k(2, { fa1: 72, fa2: 0, w: 0, t: 14, fl1: 30, bl1: -26 }), k(3, {})];
  A.point = [k(0, { fa1: 40, fa2: 60, t: -4 }), k(1, { fa1: 105, fa2: 0, w: 0, t: 6 }), k(2, { fa1: 105, fa2: 0, w: 0, t: 6 }), k(3, {})];
  A.raise = [k(0, { fa1: 60, ba1: 60 }), k(1, { fa1: 172, fa2: 0, ba1: 168, ba2: 0, t: -8, h: -20, w: 0 }), k(2, { fa1: 172, fa2: 0, ba1: 168, ba2: 0, t: -8, h: -20, w: 0 }), k(3, {})];
  A.slam = [k(0, { fa1: 192, fa2: 0, w: 0, t: -10, ba1: 170 }), k(1, { fa1: 38, fa2: 0, w: 0, t: 32, ba1: 30, fl1: 42, fl2: -60, bl1: -20 }), k(2, { fa1: 36, fa2: 0, w: 0, t: 32, ba1: 30, fl1: 42, fl2: -60, bl1: -20 }), k(3, {})];
  A.grab = [k(0, { t: 10, fa1: 40, ba1: 40 }), k(1, { t: 25, fa1: 90, fa2: 0, ba1: 85, ba2: 0, x: 1 }), k(2, { t: 25, fa1: 90, fa2: 0, ba1: 85, ba2: 0, x: 1 }), k(3, {})];
  A.pummel = [k(0, { t: 15, fa1: 85, fa2: 10, ba1: 80, ba2: 10 }), k(1, { t: 24, h: 22, fa1: 75, fa2: 10, ba1: 70, ba2: 10, fl1: 70, fl2: -90 }), k(2, { t: 15, fa1: 85, fa2: 10, ba1: 80, ba2: 10 }), k(3, { t: 15, fa1: 85, fa2: 10, ba1: 80, ba2: 10 })];
  A.throwF = [k(0, { t: -10, fa1: 60, ba1: 60, fa2: 60, ba2: 60 }), k(1, { t: 25, fa1: 95, fa2: 0, ba1: 95, ba2: 0, x: 1.5, fl1: 40, bl1: -30 }), k(2, { t: 25, fa1: 95, fa2: 0, ba1: 95, ba2: 0, x: 1.5, fl1: 40, bl1: -30 }), k(3, {})];
  A.throwB = [k(0, { t: 10, fa1: 80, ba1: 80 }), k(1, { t: -28, fa1: -70, ba1: -60, h: -20, fl1: 30, bl1: -40 }), k(2, { t: -28, fa1: -70, ba1: -60, h: -20 }), k(3, {})];
  A.throwU = [k(0, { fa1: 80, ba1: 80, fl1: 60, fl2: -100, t: 12 }), k(1, { fa1: 178, ba1: 178, fa2: 0, ba2: 0, t: -12 }), k(2, { fa1: 178, ba1: 178, fa2: 0, ba2: 0, t: -12 }), k(3, {})];
  A.throwD = [k(0, { fa1: 175, ba1: 175, t: -8 }), k(1, { fa1: 40, ba1: 40, t: 34, fl1: 60, fl2: -100 }), k(2, { fa1: 40, ba1: 40, t: 34, fl1: 60, fl2: -100 }), k(3, {})];
  A.getupAtk = [k(0, { r: -80, fa1: 40 }), k(1, { r: -40, fl1: 100, fl2: 0, bl1: -100, bl2: 0, fa1: 140, ba1: -140 }), k(2, { r: 0, fl1: 90, bl1: -90 }), k(3, {})];
  A.counter = [k(0, { t: -8, fa1: 125, fa2: 30, ba1: 70, ba2: 90 }), k(1, { t: -8, fa1: 125, fa2: 30, ba1: 70, ba2: 90 }), k(2, { t: -8, fa1: 125, fa2: 30, ba1: 70, ba2: 90 }), k(3, {})];
  A.pray = [k(0, { fl1: 85, fl2: -85, bl1: 0, bl2: -90, fa1: 40, fa2: 105, ba1: 45, ba2: 100, t: 2, h: 10 }), k(3, { fl1: 85, fl2: -85, bl1: 0, bl2: -90, fa1: 40, fa2: 105, ba1: 45, ba2: 100, t: 2, h: 10 })];
  for (const n in A) A[n] = A[n].map(([ph, o]) => [ph, H.pose(o)]);

  H.animAt = function (name, mf, S, E, T, out) {
    const K = typeof name === 'string' ? A[name] : name;
    if (!K) return H.pose({});
    let ph;
    if (mf < S) ph = S > 0 ? mf / S : 1;
    else if (mf <= E) ph = 1 + (E > S ? (mf - S) / (E - S) : 1);
    else ph = 2 + (T > E ? (mf - E) / (T - E) : 1);
    ph = Math.min(ph, 3);
    let i = 0;
    while (i < K.length - 1 && K[i + 1][0] <= ph) i++;
    const a = K[i], b = K[Math.min(i + 1, K.length - 1)];
    if (a === b || b[0] === a[0]) return Object.assign(out || {}, a[1]);
    let t = (ph - a[0]) / (b[0] - a[0]);
    t = ph < 1 ? H.ease.in(t) : ph < 2 ? t : H.ease.out(t);
    return H.lerpPose(a[1], b[1], t, out);
  };

  // ---------- dibujo ----------
  const OUT = '#170d14';
  let MONO = null;
  const col = (c) => MONO || c;
  function limb(c, a, b, w, color, flat) {
    c.strokeStyle = MONO ? MONO : OUT;
    c.lineWidth = w + 0.55;
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
    c.strokeStyle = col(color);
    c.lineWidth = w;
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
    if (!MONO && !flat && w > 0.6 && typeof color === 'string' && color[0] === '#') {
      // volumen: franja oscura del lado de la sombra (abajo-derecha)
      let nx = -(b[1] - a[1]), ny = b[0] - a[0];
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      if (nx + ny < 0) { nx = -nx; ny = -ny; }
      const o = w * 0.3;
      c.strokeStyle = H.shade(color, -0.24);
      c.lineWidth = w * 0.38;
      c.beginPath(); c.moveTo(a[0] + nx * o, a[1] + ny * o); c.lineTo(b[0] + nx * o, b[1] + ny * o); c.stroke();
    }
  }
  function dot(c, p, r, color, outline) {
    c.fillStyle = col(color);
    c.beginPath(); c.arc(p[0], p[1], r, 0, Math.PI * 2); c.fill();
    if (outline !== false) { c.strokeStyle = MONO || OUT; c.lineWidth = 0.35; c.stroke(); }
  }
  function poly(c, pts, color, lw) {
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath();
    c.fillStyle = col(color);
    c.fill();
    c.strokeStyle = MONO || OUT;
    c.lineWidth = lw || 0.4;
    c.stroke();
  }
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  H.drawWeapon = function (c, name, hand, ang, s, F, t) {
    const W = WPN[name];
    if (!W) return;
    const r = ang * D2R, d = [F * Math.sin(r), Math.cos(r)], n = [-d[1], d[0]];
    const L = W.len * s;
    const a = [hand[0] - d[0] * L * W.grip, hand[1] - d[1] * L * W.grip];
    const b = [hand[0] + d[0] * L * (1 - W.grip), hand[1] + d[1] * L * (1 - W.grip)];
    const P = (u, v) => [a[0] + d[0] * u + n[0] * v, a[1] + d[1] * u + n[1] * v];
    c.lineCap = 'round';
    switch (name) {
      case 'staff': case 'pitchfork': case 'lance': case 'oar':
        limb(c, a, b, 0.75 * s, name === 'lance' ? '#d9c8a0' : '#7a5230');
        if (name === 'staff') dot(c, b, 0.55 * s, '#8d6238');
        if (name === 'pitchfork') {
          const base = P(L - 1.8 * s, 0);
          for (const o of [-0.9, 0, 0.9]) limb(c, [base[0] + n[0] * o * s, base[1] + n[1] * o * s], P(L, o * s), 0.3 * s, '#3a2a2a');
          limb(c, P(L - 1.8 * s, -0.95 * s), P(L - 1.8 * s, 0.95 * s), 0.35 * s, '#3a2a2a');
        }
        if (name === 'lance') { poly(c, [P(L, -0.5 * s), P(L + 2 * s, 0), P(L, 0.5 * s)], '#e8e8f0'); poly(c, [P(L - 3 * s, 0), P(L - 4.5 * s, 1.6 * s), P(L - 2.2 * s, 0.4 * s)], '#c0303a', 0.2); }
        if (name === 'oar') poly(c, [P(L - 3.2 * s, -0.4 * s), P(L, -0.9 * s), P(L + 0.3 * s, 0), P(L, 0.9 * s), P(L - 3.2 * s, 0.4 * s)], '#9a6a3a');
        break;
      case 'crossStaff':
        limb(c, a, b, 0.55 * s, '#7a5230');
        limb(c, P(L - 1.4 * s, -1.1 * s), P(L - 1.4 * s, 1.1 * s), 0.5 * s, '#d9b44a');
        limb(c, P(L - 2.6 * s, 0), P(L + 0.2 * s, 0), 0.5 * s, '#d9b44a');
        break;
      case 'crook': {
        limb(c, a, b, 0.6 * s, '#8a5a32');
        c.strokeStyle = MONO || OUT; c.lineWidth = 1.15 * s;
        c.beginPath(); c.arc(...P(L, F * -1.2 * s), 1.2 * s, 0, Math.PI * 2); c.stroke();
        const ctr = P(L, -1.2 * s);
        c.strokeStyle = col('#8a5a32'); c.lineWidth = 0.6 * s;
        c.beginPath(); c.arc(ctr[0], ctr[1], 1.2 * s, 0, Math.PI * 2); c.stroke();
        break;
      }
      case 'sword': {
        const g1 = P(0.7 * s, -1.1 * s), g2 = P(0.7 * s, 1.1 * s);
        poly(c, [P(0.8 * s, -0.38 * s), P(L - 0.9 * s, -0.33 * s), P(L, 0), P(L - 0.9 * s, 0.33 * s), P(0.8 * s, 0.38 * s)], '#dfe6ef', 0.3);
        limb(c, P(0.9 * s, 0), P(L - 1 * s, 0), 0.12 * s, '#9aa6b8');
        limb(c, g1, g2, 0.45 * s, '#c9a13c');
        dot(c, P(-0.5 * s, 0), 0.4 * s, '#c9a13c');
        break;
      }
      case 'flameSword': case 'longsword': {
        const fl = name === 'flameSword';
        if (fl && !MONO) {
          c.save(); c.globalAlpha *= 0.9;
          const wob = (k) => Math.sin(t * 0.5 + k * 2.3) * 0.35 * s;
          poly(c, [P(0.9 * s, -0.9 * s), P(L * 0.45, -1.1 * s + wob(1)), P(L * 0.8, -0.8 * s + wob(2)), P(L + 1.4 * s, wob(3)), P(L * 0.8, 0.8 * s + wob(4)), P(L * 0.45, 1.1 * s + wob(5)), P(0.9 * s, 0.9 * s)], '#ff8a2a', 0.0001);
          poly(c, [P(1 * s, -0.55 * s), P(L * 0.6, -0.6 * s + wob(6)), P(L + 0.6 * s, wob(7)), P(L * 0.6, 0.6 * s + wob(8)), P(1 * s, 0.55 * s)], '#ffd860', 0.0001);
          c.restore();
        }
        poly(c, [P(0.8 * s, -0.38 * s), P(L - 0.9 * s, -0.33 * s), P(L, 0), P(L - 0.9 * s, 0.33 * s), P(0.8 * s, 0.38 * s)], fl ? '#fff4d8' : '#dfe6ef', 0.3);
        limb(c, P(0.9 * s, 0), P(L - 1 * s, 0), 0.12 * s, fl ? '#ffc040' : '#9aa6b8');
        limb(c, P(0.7 * s, -1.4 * s), P(0.7 * s, 1.4 * s), 0.45 * s, '#c9a13c');
        limb(c, P(-0.9 * s, 0), P(0.6 * s, 0), 0.4 * s, '#5a3a22');
        dot(c, P(-1.1 * s, 0), 0.42 * s, '#c9a13c');
        break;
      }
      case 'lily':
        limb(c, a, b, 0.45 * s, '#6a8a3a');
        for (const [u, v] of [[L - 0.3 * s, 0], [L - 1.6 * s, 0.9 * s], [L - 2.6 * s, -0.8 * s]]) { poly(c, [P(u - 0.6 * s, v), P(u + 0.4 * s, v - 0.8 * s), P(u + 1 * s, v), P(u + 0.4 * s, v + 0.8 * s)], '#fbf8f0', 0.25); dot(c, P(u + 0.2 * s, v), 0.22 * s, '#f0c840', false); }
        poly(c, [P(L * 0.55, 0), P(L * 0.62, 0.9 * s), P(L * 0.7, 0)], '#5a8a3a', 0.2);
        break;
      case 'trumpet':
        limb(c, P(0, 0), P(L - 0.8 * s, 0), 0.4 * s, '#e0b040');
        poly(c, [P(L - 1.2 * s, -0.3 * s), P(L + 0.2 * s, -1.1 * s), P(L + 0.2 * s, 1.1 * s), P(L - 1.2 * s, 0.3 * s)], '#f0c850', 0.3);
        dot(c, P(L * 0.4, 0), 0.3 * s, '#c8902a');
        break;
      case 'labarum': {
        limb(c, a, b, 0.5 * s, '#6a4a2a');
        limb(c, P(L - 3.4 * s, -2 * s), P(L - 3.4 * s, 2 * s), 0.35 * s, '#c9a13c');
        const sw = Math.sin(t * 0.12) * 0.3 * s;
        poly(c, [P(L - 3.4 * s, -1.8 * s), P(L - 3.4 * s, 1.8 * s), P(L - 7.2 * s + sw, 1.7 * s), P(L - 7 * s + sw, -1.9 * s)], '#6a2a7a', 0.3);
        const ce = P(L - 5.2 * s + sw * 0.5, 0);
        c.strokeStyle = MONO || col('#f0c860'); c.lineWidth = 0.3 * s;
        c.beginPath(); c.moveTo(ce[0] - 0.8 * s, ce[1] - 0.8 * s); c.lineTo(ce[0] + 0.8 * s, ce[1] + 0.8 * s); c.moveTo(ce[0] + 0.8 * s, ce[1] - 0.8 * s); c.lineTo(ce[0] - 0.8 * s, ce[1] + 0.8 * s); c.stroke();
        c.strokeStyle = MONO || col('#f0c860'); c.lineWidth = 0.45 * s;
        c.beginPath(); c.arc(...P(L - 0.6 * s, 0), 0.9 * s, 0, Math.PI * 2); c.stroke();
        break;
      }
      case 'mace': {
        limb(c, P(0, 0), P(L - 1.4 * s, 0), 0.45 * s, '#5a3a22');
        const hd = P(L - 0.9 * s, 0);
        for (const k of [0, 1, 2, 3]) { const a = (k / 4) * Math.PI + (t || 0) * 0; const dx = Math.cos(a) * 1.25 * s, dy = Math.sin(a) * 1.25 * s; limb(c, [hd[0] - dx, hd[1] - dy], [hd[0] + dx, hd[1] + dy], 0.55 * s, '#aab2bc', true); }
        dot(c, hd, 0.85 * s, '#c8ced6');
        dot(c, P(L + 0.1 * s, 0), 0.35 * s, '#d8b44a');
        break;
      }
      case 'hammer': {
        limb(c, a, P(L - 0.6 * s, 0), 0.45 * s, '#8a5a32');
        const hd = P(L - 0.6 * s, 0);
        limb(c, [hd[0] - n[0] * 1.5 * s, hd[1] - n[1] * 1.5 * s], [hd[0] + n[0] * 1.5 * s, hd[1] + n[1] * 1.5 * s], 1.1 * s, '#9aa2ac', true);
        limb(c, [hd[0] - n[0] * 1.4 * s, hd[1] - n[1] * 1.4 * s], [hd[0] - n[0] * 0.2 * s, hd[1] - n[1] * 0.2 * s], 0.35 * s, '#c8d0d8', true);
        break;
      }
      case 'dagger':
        poly(c, [P(0.6 * s, -0.35 * s), P(L - 0.6 * s, -0.3 * s), P(L, 0), P(L - 0.6 * s, 0.3 * s), P(0.6 * s, 0.35 * s)], '#e4eaf2', 0.3);
        limb(c, P(0.5 * s, -0.9 * s), P(0.5 * s, 0.9 * s), 0.35 * s, '#c9a13c', true);
        limb(c, P(-0.9 * s, 0), P(0.4 * s, 0), 0.35 * s, '#4a2a1a', true);
        break;
      case 'gospel': {
        const ce = P(L * 0.5, 0);
        poly(c, [[ce[0] - 1.5 * s, ce[1] - 1.9 * s], [ce[0] + 1.5 * s, ce[1] - 1.9 * s], [ce[0] + 1.5 * s, ce[1] + 1.9 * s], [ce[0] - 1.5 * s, ce[1] + 1.9 * s]], '#b8862a', 0.3);
        limb(c, [ce[0], ce[1] - 1.3 * s], [ce[0], ce[1] + 1.3 * s], 0.35 * s, '#fff0b0', true);
        limb(c, [ce[0] - 0.9 * s, ce[1] - 0.4 * s], [ce[0] + 0.9 * s, ce[1] - 0.4 * s], 0.35 * s, '#fff0b0', true);
        break;
      }
      case 'bigMace': {
        limb(c, P(0, 0), P(L - 1.8 * s, 0), 0.6 * s, '#4a2e1a');
        const hd = P(L - 1.2 * s, 0);
        for (const k of [0, 1, 2, 3]) { const an = (k / 4) * Math.PI; const dx = Math.cos(an) * 1.7 * s, dy = Math.sin(an) * 1.7 * s; limb(c, [hd[0] - dx, hd[1] - dy], [hd[0] + dx, hd[1] + dy], 0.7 * s, '#8a929c', true); }
        dot(c, hd, 1.15 * s, '#b0b8c2');
        break;
      }
      case 'saltire': {
        limb(c, a, b, 0.55 * s, '#7a5230');
        const ce = P(L - 1.6 * s, 0), q = 1.5 * s;
        limb(c, [ce[0] - q, ce[1] - q], [ce[0] + q, ce[1] + q], 0.55 * s, '#d9b44a', true);
        limb(c, [ce[0] + q, ce[1] - q], [ce[0] - q, ce[1] + q], 0.55 * s, '#d9b44a', true);
        break;
      }
      case 'greatsword': {
        poly(c, [P(0.8 * s, -0.5 * s), P(L - 1.1 * s, -0.45 * s), P(L, 0), P(L - 1.1 * s, 0.45 * s), P(0.8 * s, 0.5 * s)], '#e4eaf2', 0.3);
        limb(c, P(0.9 * s, 0), P(L - 1.2 * s, 0), 0.14 * s, '#9aa6b8', true);
        limb(c, P(0.7 * s, -1.6 * s), P(0.7 * s, 1.6 * s), 0.5 * s, '#8a8f98', true);
        limb(c, P(-1.4 * s, 0), P(0.6 * s, 0), 0.42 * s, '#3a2a1a', true);
        dot(c, P(-1.6 * s, 0), 0.45 * s, '#8a8f98');
        break;
      }
      case 'jawbone':
        poly(c, [P(0, -0.3 * s), P(L * 0.6, -0.6 * s), P(L, -0.1 * s), P(L, 0.6 * s), P(L * 0.55, 0.2 * s), P(0, 0.35 * s)], '#efe6cf', 0.3);
        for (let i = 0; i < 4; i++) dot(c, P(L * (0.45 + i * 0.13), -0.55 * s), 0.18 * s, '#fff', false);
        break;
      case 'axe':
        limb(c, a, b, 0.5 * s, '#6e4a2a');
        poly(c, [P(L - 1.6 * s, 0), P(L - 2.2 * s, 2.2 * s), P(L + 0.2 * s, 2.4 * s), P(L - 0.2 * s, 0)], '#b8c0c8', 0.3);
        break;
      case 'keys':
        limb(c, hand, P(L, -0.5 * s), 0.25 * s, '#e3c04a');
        limb(c, hand, P(L * 0.9, 0.6 * s), 0.25 * s, '#cfd6de');
        dot(c, P(L, -0.5 * s), 0.35 * s, '#e3c04a');
        dot(c, P(L * 0.9, 0.6 * s), 0.35 * s, '#cfd6de');
        break;
      case 'scroll':
        limb(c, P(0, 0), P(L, 0), 1.0 * s, '#efe0b8');
        dot(c, P(0, 0), 0.55 * s, '#b48a4a');
        dot(c, P(L, 0), 0.55 * s, '#b48a4a');
        break;
      case 'tablets':
        poly(c, [P(0, -1.7 * s), P(L - 0.8 * s, -1.7 * s), P(L, -0.9 * s), P(L, 1.7 * s), P(0, 1.7 * s)], '#a9a196', 0.4);
        c.strokeStyle = MONO || 'rgba(60,50,40,.7)'; c.lineWidth = 0.15 * s;
        for (let i = 1; i < 4; i++) { const p1 = P(i * 0.9 * s, -1.2 * s), p2 = P(i * 0.9 * s, 1.2 * s); c.beginPath(); c.moveTo(...p1); c.lineTo(...p2); c.stroke(); }
        break;
      case 'harp':
        c.strokeStyle = MONO || OUT; c.lineWidth = 0.75 * s;
        c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...P(L * 0.5, -2.2 * s), ...b); c.stroke();
        c.strokeStyle = col('#d8a83a'); c.lineWidth = 0.45 * s;
        c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...P(L * 0.5, -2.2 * s), ...b); c.stroke();
        limb(c, a, b, 0.35 * s, '#d8a83a');
        c.strokeStyle = col('rgba(255,250,220,.8)'); c.lineWidth = 0.08 * s;
        for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(...P(L * i / 5, 0)); c.lineTo(...P(L * i / 5, -1.3 * s)); c.stroke(); }
        break;
      case 'sling': {
        const sw = Math.sin((t || 0) * 0.5) * 1.5;
        c.strokeStyle = col('#6b4a2a'); c.lineWidth = 0.18 * s;
        c.beginPath(); c.moveTo(...hand); c.quadraticCurveTo(...P(L * 0.5, sw * s), ...P(L, 0)); c.stroke();
        dot(c, P(L, 0), 0.45 * s, '#8a8070');
        break;
      }
      case 'claws':
        for (const o of [-0.5, 0, 0.5]) limb(c, hand, P(L, o * s), 0.18 * s, '#efe6d0');
        break;
    }
  };

  // Dibuja un personaje. o = {x,y,F,pose,app,grounded,mono,alpha,wpn,t}
  H.drawFighter = function (c, o) {
    const app = o.app, F = o.F, s = app.scale || 1;
    const wpn = o.wpn !== undefined ? o.wpn : app.wpn;
    const P = H.fk(o.pose, app, F, o.grounded, wpn);
    MONO = o.mono || null;
    c.save();
    c.translate(o.x, o.y);
    if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const skin = app.skin, dk = (hex) => H.shade(hex, -0.28);
    const legW = 1.15 * s * (app.limbK || 1), armW = 0.95 * s * (app.limbK || 1);
    const t = o.t || 0;

    // halo
    if (app.halo && !MONO && H.PIXEL) {
      const hp = P.head, u = H.PXU;
      c.fillStyle = '#c98f22'; c.beginPath(); c.arc(hp[0] - F * 0.35 * s, hp[1] - 0.25 * s, P.hr * 1.72 + u, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f6d36b'; c.beginPath(); c.arc(hp[0] - F * 0.35 * s, hp[1] - 0.25 * s, P.hr * 1.72, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff0b0'; c.beginPath(); c.arc(hp[0] - F * 0.35 * s, hp[1] - 0.25 * s, P.hr * 1.4, 0, Math.PI * 2); c.fill();
    } else if (app.halo && !MONO) {
      const hp = P.head;
      c.save();
      c.globalAlpha *= 0.9;
      const g = c.createRadialGradient(hp[0], hp[1], P.hr * 0.6, hp[0], hp[1], P.hr * 2.1);
      g.addColorStop(0, 'rgba(255,230,140,.0)');
      g.addColorStop(0.55, 'rgba(255,220,110,.55)');
      g.addColorStop(0.75, 'rgba(240,190,70,.9)');
      g.addColorStop(1, 'rgba(255,210,90,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(hp[0] - F * 0.3 * s, hp[1] - 0.2 * s, P.hr * 2.1, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    // alas de demonio (detrás)
    if (app.wings) {
      const base = mix(P.neck, P.hip, 0.25);
      const flap = Math.sin(t * 0.3) * 0.6;
      const wc = col(app.wingColor || '#3a1626');
      for (const side of [1, 0.75]) {
        poly(c, [base, [base[0] - F * 3 * s * side, base[1] - (4.5 + flap * 2) * s * side], [base[0] - F * 7 * s * side, base[1] - (3 + flap) * s * side], [base[0] - F * 5.5 * s * side, base[1] - 0.5 * s], [base[0] - F * 6 * s * side, base[1] + 1.5 * s], [base[0] - F * 2.5 * s, base[1] + 1 * s]], wc, 0.35);
      }
    }
    // bufanda larga al viento
    if (app.scarf && !MONO) {
      const nb = mix(P.neck, P.hip, 0.06), wv = Math.sin(t * 0.18), wv2 = Math.sin(t * 0.18 + 1.6);
      const spd = o.grounded ? 0.5 : 1;
      for (const [len, ph, wd] of [[6.5, wv, 0.75], [5, wv2, 0.6]]) {
        const p1 = [nb[0] - F * len * 0.45 * s, nb[1] + (0.6 + ph * 0.8 * spd) * s], p2 = [nb[0] - F * len * s, nb[1] + (1.2 + ph * 1.6 * spd) * s];
        c.strokeStyle = OUT; c.lineWidth = wd * s + 0.55;
        c.beginPath(); c.moveTo(...nb); c.quadraticCurveTo(...p1, ...p2); c.stroke();
        c.strokeStyle = app.scarf; c.lineWidth = wd * s;
        c.beginPath(); c.moveTo(...nb); c.quadraticCurveTo(...p1, ...p2); c.stroke();
      }
    }
    // capa
    if (app.cape) {
      const wv = Math.sin(t * 0.15) * 0.5 + (o.grounded ? 0 : 0.8);
      const sh = P.neck, hp = P.hip, kn = mix(P.kB, P.kF, 0.5);
      poly(c, [[sh[0] + F * 0.5 * s, sh[1] + 0.2 * s], [sh[0] - F * 1.3 * s, sh[1]], [hp[0] - F * (2.4 + wv) * s, hp[1] + 0.6 * s], [kn[0] - F * (3.6 + wv * 1.6) * s, kn[1] + 1.4 * s], [kn[0] - F * 1.4 * s, kn[1] + 1.9 * s], [hp[0] + F * 0.3 * s, hp[1]]], app.cape, 0.4);
    }
    // alas de ángel (plumas)
    if (app.angel) {
      const base = mix(P.neck, P.hip, 0.18);
      const flap = o.grounded ? Math.sin(t * 0.08) * 0.08 : Math.sin(t * 0.35) * 0.35;
      const SH = [[0, 0], [-1.3, -4.6], [-3.6, -7.6], [-6.6, -8.4], [-8.6, -6.6], [-8.4, -4.2], [-7.4, -3.4], [-7.8, -1.6], [-6.6, -1.2], [-6.8, 0.8], [-5.5, 0.9], [-5.4, 2.8], [-4.1, 2.6], [-3.6, 4.3], [-2.4, 3.6], [-1.2, 2.4]];
      for (const [k, dx, dy, colr] of [[0.66, 0.9, -0.6, app.wingB || "#d8ccb4"], [0.78, 0, 0, app.wingC || "#f8f4ea"]]) {
        const a = flap + (k < 1 ? 0.12 : 0), cs = Math.cos(a), sn = Math.sin(a);
        const pts = SH.map(([x, y]) => { const X = x * k, Y = y * k; return [base[0] + F * (X * cs - Y * sn + dx) * s, base[1] + (X * sn + Y * cs + dy) * s]; });
        poly(c, pts, colr, 0.4);
        if (k > 0.7) { const cov = [0, 1, 2, 3, 4].map((i) => SH[i]).concat([[-6.4, -4.6], [-3.6, -2.4], [-1.2, 0]]).map(([x, y]) => [base[0] + F * (x * k * cs - y * k * sn) * s, base[1] + (x * k * sn + y * k * cs) * s]); poly(c, cov, app.wingT || '#efe2c0', 0.25); }
      }
    }
    // cola
    if (app.tail) {
      const tb = P.hip;
      c.strokeStyle = MONO || OUT; c.lineWidth = 0.9 * s;
      const tw = Math.sin(t * 0.12) * 2 * s;
      const p1 = [tb[0] - F * 3 * s, tb[1] + 1 * s], p2 = [tb[0] - F * 5 * s, tb[1] - 2 * s + tw];
      c.beginPath(); c.moveTo(...tb); c.quadraticCurveTo(...p1, ...p2); c.stroke();
      c.strokeStyle = col(app.skin); c.lineWidth = 0.5 * s;
      c.beginPath(); c.moveTo(...tb); c.quadraticCurveTo(...p1, ...p2); c.stroke();
      poly(c, [p2, [p2[0] - F * 1.2 * s, p2[1] - 0.6 * s], [p2[0] - F * 0.2 * s, p2[1] - 1.3 * s]], app.skin, 0.3);
    }
    // arma en la mano de atrás (p. ej. arpa) — detrás del cuerpo
    if (o.wpnB) H.drawWeapon(c, o.wpnB, P.hB, P.ba, s, F, t);
    // brazo trasero
    const sleeve = app.sleeve || app.robe || app.skin;
    dot(c, P.shB, armW * 0.78, dk(app.pauldron || sleeve));
    limb(c, P.shB, P.eB, armW * 1.3, dk(sleeve));
    limb(c, P.eB, P.hB, armW * 1.12, dk(app.longSleeve ? sleeve : skin));
    if (app.bracer) limb(c, mix(P.eB, P.hB, 0.42), mix(P.eB, P.hB, 0.92), armW * 1.3, dk(app.bracer), true);
    dot(c, P.hB, 0.6 * s, dk(app.glove || skin));
    if (app.shield && !o.noShield) {
      const S = app.shield, hb = P.hB, r = 2.5 * s;
      if (S.kind === 'round') { dot(c, hb, r, S.c); c.strokeStyle = MONO || col(S.rim || '#c9a13c'); c.lineWidth = 0.4 * s; c.beginPath(); c.arc(hb[0], hb[1], r * 0.86, 0, Math.PI * 2); c.stroke(); dot(c, hb, 0.5 * s, S.rim || '#c9a13c', false); }
      else poly(c, [[hb[0] - r, hb[1] - r * 1.05], [hb[0] + r, hb[1] - r * 1.05], [hb[0] + r * 0.95, hb[1] + r * 0.2], [hb[0], hb[1] + r * 1.4], [hb[0] - r * 0.95, hb[1] + r * 0.2]], S.c, 0.4);
      if (S.cross) { c.strokeStyle = MONO || col(S.cross); c.lineWidth = 0.55 * s; c.beginPath(); c.moveTo(hb[0], hb[1] - r * 0.85); c.lineTo(hb[0], hb[1] + (S.kind === 'round' ? r * 0.85 : r * 1.1)); c.moveTo(hb[0] - r * 0.8, hb[1] - r * 0.2); c.lineTo(hb[0] + r * 0.8, hb[1] - r * 0.2); c.stroke(); }
    }
    // pierna trasera
    const legC = app.leg || skin;
    limb(c, P.hip, P.kB, legW * 1.3, dk(app.thigh || legC));
    limb(c, P.kB, P.fB, legW * 1.05, dk(legC));
    if (app.boots) limb(c, mix(P.kB, P.fB, 0.35), P.fB, legW * 1.25, dk(app.boots), true);
    foot(c, P.fB, P.kB, s, F, dk(app.boots || app.foot || '#5a3a22'));
    // pierna delantera (si la túnica es corta, delante del cuerpo después)
    const longRobe = app.robe && (app.robeLen || 0) > 0.6;
    if (longRobe) frontLeg(c, P, app, legW, legC, s, F);
    // torso / túnica
    drawTorso(c, P, app, F, s);
    if (!longRobe) {
      frontLeg(c, P, app, legW, legC, s, F);
      if (app.robe && app.robeLen) drawHem(c, P, app, F, s);
    }
    if (app.sash) {
      const a = mix(P.neck, P.shB, 0.2), b = mix(P.hip, P.kF, 0.08);
      limb(c, [a[0] - F * 0.6 * s, a[1]], [b[0] + F * 1.0 * s, b[1]], 0.75 * s, app.sash, true);
    }
    // cabeza
    drawHead(c, P, app, F, s, t);
    // brazo delantero + arma
    const wFront = wpn && o.wpnBehind;
    if (wFront) H.drawWeapon(c, wpn, P.hF, P.wa, s, F, t);
    limb(c, P.shF, P.eF, armW * 1.3, sleeve);
    limb(c, P.eF, P.hF, armW * 1.12, app.longSleeve ? sleeve : skin);
    if (app.bracer) limb(c, mix(P.eF, P.hF, 0.42), mix(P.eF, P.hF, 0.92), armW * 1.3, app.bracer, true);
    if (app.pauldron) { dot(c, P.shF, armW * 0.95, app.pauldron); if (app.pauldronT) dot(c, P.shF, armW * 0.45, app.pauldronT, false); }
    else dot(c, P.shF, armW * 0.7, sleeve, false);
    if (wpn && !wFront) H.drawWeapon(c, wpn, P.hF, P.wa, s, F, t);
    if (app.claws && !wpn) H.drawWeapon(c, 'claws', P.hF, P.wa, s, F, t);
    dot(c, P.hF, 0.62 * s, app.glove || skin);
    c.restore();
    MONO = null;
    return P;
  };

  function frontLeg(c, P, app, legW, legC, s, F) {
    limb(c, P.hip, P.kF, legW * 1.3, app.thigh || legC);
    limb(c, P.kF, P.fF, legW * 1.05, legC);
    if (app.boots) limb(c, mix(P.kF, P.fF, 0.35), P.fF, legW * 1.25, app.boots, true);
    foot(c, P.fF, P.kF, s, F, app.boots || app.foot || '#5a3a22');
  }
  function foot(c, f, k, s, F, color) {
    const p = [f[0] + F * 0.55 * s, f[1] - 0.15 * s];
    c.fillStyle = col(color);
    c.strokeStyle = MONO || OUT;
    c.lineWidth = 0.3;
    c.beginPath();
    c.ellipse(p[0], p[1], 0.95 * s, 0.5 * s, 0, 0, Math.PI * 2);
    c.fill(); c.stroke();
  }

  function drawTorso(c, P, app, F, s) {
    const u = [P.neck[0] - P.hip[0], P.neck[1] - P.hip[1]];
    const ul = Math.hypot(u[0], u[1]) || 1;
    const un = [u[0] / ul, u[1] / ul];
    const pf = [-un[1] * F, un[0] * F]; // perpendicular "hacia adelante"
    const fw = (app.bulk || 1) * s;
    const sp = (base, f, up) => [base[0] + pf[0] * f * F * fw + un[0] * up * s, base[1] + pf[1] * f * F * fw + un[1] * up * s];
    const shF = sp(P.neck, 1.4, -0.3), shB = sp(P.neck, -1.6, -0.3);
    const wF = sp(P.hip, 1.05, 0.2), wB = sp(P.hip, -1.12, 0.2);
    const chest = sp(mix(P.neck, P.hip, 0.3), 1.55, 0), lat = sp(mix(P.neck, P.hip, 0.32), -1.5, 0);
    if (app.demon) {
      const chest = sp(P.neck, 1.55, -1.6), belly = sp(P.hip, 1.2, 1.2);
      poly(c, [shB, sp(P.neck, -0.2, 0.3), shF, chest, belly, wF, wB], app.skin, 0.45);
      c.strokeStyle = MONO || H.rgba('#000000', 0.25); c.lineWidth = 0.2;
      c.beginPath(); c.moveTo(...sp(P.neck, 0.6, -1.4)); c.lineTo(...sp(P.hip, 0.6, 1.5)); c.stroke();
      if (app.loin) poly(c, [sp(P.hip, -1.4, 0.5), sp(P.hip, 1.4, 0.5), mix(P.hip, P.kF, 0.45), mix(P.hip, P.kB, 0.45)], app.loin, 0.35);
      return;
    }
    const robe = app.robe;
    const len = app.robeLen || 0.5;
    // dobladillo: sobre ambas piernas
    const legPt = (k, f, frac) => {
      const thL = 1, a = frac * 2;
      if (a <= thL) return mix(P.hip, k, a);
      return mix(k, f, a - 1);
    };
    const hf = legPt(P.kF, P.fF, len), hb = legPt(P.kB, P.fB, len);
    const flare = 0.9 * s * (len > 0.6 ? 1.3 : 0.8);
    const front = hf[0] * F > hb[0] * F ? hf : hb, back = front === hf ? hb : hf;
    const hemF = [front[0] + F * flare, front[1] + 0.2 * s], hemB = [back[0] - F * flare, back[1] + 0.2 * s];
    const pts = [shB, sp(P.neck, -0.4, 0.25), sp(P.neck, 0.5, 0.25), shF, chest, wF, hemF, mix(hemF, hemB, 0.5).map((v, i) => v + (i ? 0.35 * s : 0)), hemB, wB, lat];
    poly(c, pts, robe, 0.45);
    if (!MONO) {
      // sombra del lado de atrás y pliegue del pecho
      c.fillStyle = H.shade(robe, -0.2);
      c.beginPath(); c.moveTo(...shB); c.lineTo(...sp(P.neck, -0.7, 0.3)); c.lineTo(...sp(mix(P.neck, P.hip, 0.5), -0.6, 0)); c.lineTo(...mix(wB, hemB, 0.6)); c.lineTo(...hemB); c.lineTo(...wB); c.lineTo(...lat); c.closePath(); c.fill();
      c.strokeStyle = H.shade(robe, -0.3); c.lineWidth = 0.22 * s;
      const pc = sp(mix(P.neck, P.hip, 0.42), 0.35, 0);
      c.beginPath(); c.moveTo(...sp(mix(P.neck, P.hip, 0.2), 0.2, 0)); c.quadraticCurveTo(...pc, ...sp(mix(P.neck, P.hip, 0.44), 1.3, 0)); c.stroke();
    }
    // manto exterior en diagonal
    if (app.mantle) {
      const m = [shB, sp(P.neck, 0.3, 0.2), sp(P.neck, 0.9, 0.0), mix(wF, hemF, len > 0.6 ? 0.45 : 0.2), mix(hemF, hemB, 0.55), hemB, wB];
      poly(c, m, app.mantle, 0.4);
    }
    if (app.camel) {
      c.strokeStyle = MONO || 'rgba(60,35,10,.45)'; c.lineWidth = 0.18;
      for (let i = 1; i < 6; i++) {
        const a = mix(shB, hemB, i / 6), b = mix(shF, hemF, i / 6);
        c.beginPath(); c.moveTo(...a); c.lineTo(...mix(a, b, 0.33)); c.moveTo(...mix(a, b, 0.5)); c.lineTo(...mix(a, b, 0.8)); c.stroke();
      }
    }
    if (app.omophorion) {
      // banda blanca con cruces (obispo)
      const a = sp(P.neck, -1.2, 0.1), b = sp(P.neck, 1.0, 0.1), d = mix(wF, hemF, 0.35);
      c.strokeStyle = MONO || OUT; c.lineWidth = 1.25 * s;
      c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.stroke();
      c.strokeStyle = col('#f3efe6'); c.lineWidth = 0.9 * s;
      c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.stroke();
      for (const q of [mix(b, d, 0.35), mix(b, d, 0.75), mix(a, b, 0.4)]) {
        c.strokeStyle = col('#1a1a1a'); c.lineWidth = 0.22 * s;
        c.beginPath(); c.moveTo(q[0] - 0.35 * s, q[1]); c.lineTo(q[0] + 0.35 * s, q[1]); c.moveTo(q[0], q[1] - 0.35 * s); c.lineTo(q[0], q[1] + 0.35 * s); c.stroke();
      }
    }
    if (app.belt) {
      c.strokeStyle = MONO || OUT; c.lineWidth = 0.85 * s;
      const b1 = sp(P.hip, -1.3, 0.9), b2 = sp(P.hip, 1.25, 0.9);
      c.beginPath(); c.moveTo(...b1); c.lineTo(...b2); c.stroke();
      c.strokeStyle = col(app.belt); c.lineWidth = 0.55 * s;
      c.beginPath(); c.moveTo(...b1); c.lineTo(...b2); c.stroke();
    }
    if (app.armor) {
      poly(c, [sp(P.neck, -1.1, 0.4), sp(P.neck, 1.1, 0.4), sp(P.hip, 1.05, 1.2), sp(P.hip, -1.15, 1.2)], app.armor, 0.35);
    }
    if (app.mail && !MONO) {
      c.strokeStyle = H.shade(app.armor || robe, -0.25); c.lineWidth = 0.12 * s;
      for (let i = 1; i < 7; i++) { const a = mix(shB, wB, i / 7), b = mix(shF, wF, i / 7); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); }
    }
    if (app.schema && !MONO) {
      c.strokeStyle = app.schema; c.lineWidth = 0.22 * s;
      for (const [u, v] of [[0.28, 0.25], [0.62, -0.25], [0.85, 0.3]]) {
        const q = sp(mix(P.neck, P.hip, u), v, 0);
        c.beginPath(); c.moveTo(q[0], q[1] - 0.6 * s); c.lineTo(q[0], q[1] + 0.6 * s); c.moveTo(q[0] - 0.4 * s, q[1] - 0.2 * s); c.lineTo(q[0] + 0.4 * s, q[1] - 0.2 * s); c.stroke();
      }
    }
    if (app.crossC) {
      const top = mix(P.neck, P.hip, 0.12), bot = mix(P.neck, P.hip, 0.92), mid = mix(P.neck, P.hip, 0.38);
      const n = [P.hip[1] - P.neck[1], -(P.hip[0] - P.neck[0])], nl = Math.hypot(n[0], n[1]) || 1, ax = [n[0] / nl * 0.95 * s, n[1] / nl * 0.95 * s];
      const off = [F * 0.15 * s, 0];
      c.strokeStyle = MONO || col(app.crossC); c.lineWidth = 0.6 * s;
      c.beginPath(); c.moveTo(top[0] + off[0], top[1]); c.lineTo(bot[0] + off[0], bot[1]); c.moveTo(mid[0] - ax[0] + off[0], mid[1] - ax[1]); c.lineTo(mid[0] + ax[0] + off[0], mid[1] + ax[1]); c.stroke();
    }
    if (app.trim) {
      c.strokeStyle = col(app.trim); c.lineWidth = 0.35 * s;
      c.beginPath(); c.moveTo(...hemB); c.lineTo(...hemF); c.stroke();
    }
  }
  function drawHem(c, P, app, F, s) { /* la túnica corta ya cubre la cadera */ }

  function drawHead(c, P, app, F, s, t) {
    const h = P.head, r = P.hr;
    const hc = app.hair || '#3a2a1a', bc = app.beardC || hc;
    const fx = (dx, dy) => [h[0] + F * dx * r, h[1] + dy * r];
    // pelo trasero
    c.lineJoin = 'round';
    if (app.hairStyle === 'long' || app.hairStyle === 'locks' || app.hairStyle === 'wild') {
      const lenK = app.hairStyle === 'locks' ? 3.2 : app.hairStyle === 'long' ? 2.1 : 1.6;
      poly(c, [fx(-0.2, -0.95), fx(-1.15, -0.4), fx(-1.35, 0.6 * lenK), fx(-0.5, 0.75 * lenK), fx(0.1, 0.3)], hc, 0.4);
      if (app.hairStyle === 'locks') {
        c.strokeStyle = MONO || H.rgba('#000000', 0.35); c.lineWidth = 0.15;
        for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(...fx(-0.5 - i * 0.2, 0)); c.lineTo(...fx(-0.7 - i * 0.18, 0.6 * lenK)); c.stroke(); }
      }
    }
    // cuernos (demonio) detrás
    if (app.horns) {
      const hk = app.horns;
      poly(c, [fx(-0.1, -0.75), fx(-0.6 * hk, -1.9 * hk), fx(0.25, -1.0)], app.hornC || '#e8dcc0', 0.3);
      poly(c, [fx(0.5, -0.7), fx(0.4 + 0.5 * hk, -1.85 * hk), fx(0.85, -0.5)], app.hornC || '#e8dcc0', 0.3);
    }
    // cabeza con mandíbula marcada
    dot(c, h, r, app.skin);
    if (!app.demon) {
      const jw = [fx(-0.55, 0.35), fx(-0.1, 0.95), fx(0.55, 1.08), fx(0.98, 0.72), fx(1.02, 0.2)];
      c.beginPath(); c.moveTo(...jw[0]); for (const q of jw) c.lineTo(...q); c.lineTo(...fx(0.2, -0.2)); c.closePath();
      c.fillStyle = col(app.skin); c.fill();
      c.beginPath(); c.moveTo(...jw[0]); for (const q of jw) c.lineTo(...q);
      c.strokeStyle = MONO || OUT; c.lineWidth = 0.3; c.stroke();
      if (!MONO) { c.strokeStyle = H.shade(app.skin, -0.22); c.lineWidth = 0.13 * r; c.beginPath(); c.moveTo(...fx(0.25, 0.25)); c.lineTo(...fx(0.55, 0.62)); c.stroke(); }
    }
    // oreja
    dot(c, fx(-0.2, 0.05), 0.28 * r, H.shade(app.skin, -0.12));
    // pelo superior
    const hs = app.hairStyle;
    if (hs && hs !== 'bald') {
      c.beginPath();
      if (hs === 'curly') {
        for (let i = 0; i < 6; i++) { const a = Math.PI * (1.05 + i * 0.17); c.moveTo(h[0] + Math.cos(a) * r * F * 0.9 + 0.5 * r, h[1] + Math.sin(a) * r * 0.9); c.arc(h[0] + Math.cos(a) * r * 0.85 * F, h[1] + Math.sin(a) * r * 0.85, r * 0.42, 0, Math.PI * 2); }
        c.fillStyle = col(hc); c.fill(); c.strokeStyle = MONO || OUT; c.lineWidth = 0.3; c.stroke();
      } else if (hs === 'wild') {
        poly(c, [fx(0.75, -0.55), fx(0.55, -1.2), fx(0.2, -1.05), fx(-0.1, -1.45), fx(-0.4, -1.05), fx(-0.95, -1.25), fx(-1.0, -0.7), fx(-1.4, -0.4), fx(-1.0, 0.1), fx(-0.6, -0.4), fx(0.2, -0.7)], hc, 0.35);
      } else {
        poly(c, [fx(0.85, -0.45), fx(0.6, -0.95), fx(-0.1, -1.12), fx(-0.85, -0.8), fx(-1.08, -0.1), fx(-0.6, 0.2), fx(-0.45, -0.45), fx(0.3, -0.6)], hc, 0.35);
      }
    } else if (hs === 'bald') {
      poly(c, [fx(-0.95, -0.35), fx(-1.05, 0.15), fx(-0.55, 0.35), fx(-0.6, -0.1)], hc, 0.3);
    }
    if (app.tonsure || app.forelock) poly(c, [fx(0.1, -0.98), fx(0.55, -0.92), fx(0.35, -0.55)], hc, 0.3);
    // ojos
    if (app.demon) {
      c.fillStyle = MONO || app.eye || '#ffdd33';
      c.beginPath(); c.moveTo(...fx(0.2, -0.25)); c.lineTo(...fx(0.85, -0.1)); c.lineTo(...fx(0.3, 0.05)); c.closePath(); c.fill();
      if (!MONO) { c.save(); c.globalAlpha *= 0.4; dot(c, fx(0.55, -0.12), 0.5 * r, app.eye || '#ffdd33', false); c.restore(); }
      c.strokeStyle = MONO || OUT; c.lineWidth = 0.25;
      c.beginPath(); c.moveTo(...fx(0.4, 0.45)); c.lineTo(...fx(0.95, 0.35)); c.stroke();
      if (app.fangs) { poly(c, [fx(0.55, 0.38), fx(0.62, 0.7), fx(0.7, 0.38)], '#fff', 0.15); }
    } else {
      c.fillStyle = MONO || '#1b1010';
      if (H.PIXEL) { const e = fx(0.5, -0.12), u = Math.max(H.PXU, 0.22 * r); c.fillRect(e[0] - u / 2, e[1] - u * 0.75, u, u * 1.5); }
      else { c.beginPath(); c.arc(...fx(0.52, -0.12), 0.16 * r, 0, Math.PI * 2); c.fill(); }
      c.strokeStyle = MONO || H.shade(hc, -0.15); c.lineWidth = 0.24 * r;
      c.beginPath(); c.moveTo(...fx(0.22, -0.46)); c.lineTo(...fx(0.62, -0.38)); c.lineTo(...fx(0.86, -0.26)); c.stroke();
      if (!MONO) { c.strokeStyle = '#2a1a18'; c.lineWidth = 0.1 * r; c.beginPath(); c.moveTo(...fx(0.62, 0.58)); c.lineTo(...fx(0.9, 0.55)); c.stroke(); }
      // nariz
      poly(c, [fx(0.92, -0.15), fx(1.12, 0.18), fx(0.9, 0.22)], app.skin, 0.25);
    }
    // barba
    const bd = app.beard;
    if (bd && bd !== 'none') {
      const L = bd === 'long' ? 1.9 : bd === 'pointed' ? 2.1 : bd === 'wild' ? 1.6 : 1.0;
      const pts = [fx(-0.25, 0.1), fx(0.25, 0.45), fx(0.95, 0.38), fx(0.85, 0.75)];
      if (bd === 'pointed') pts.push(fx(0.45, 0.6 + L), fx(0.0, 0.9));
      else if (bd === 'wild') pts.push(fx(0.6, 0.55 + L), fx(0.25, 0.45 + L * 0.8), fx(-0.1, 0.55 + L * 0.9), fx(-0.35, 0.8));
      else pts.push(fx(0.5, 0.5 + L), fx(0.0, 0.4 + L * 0.85), fx(-0.35, 0.8));
      poly(c, pts, bc, 0.35);
      c.strokeStyle = MONO || H.rgba('#000000', 0.25); c.lineWidth = 0.15;
      c.beginPath(); c.moveTo(...fx(0.45, 0.55)); c.lineTo(...fx(0.62, 0.48)); c.stroke();
    }
    if (app.mustache) {
      const mc = app.mustache;
      poly(c, [fx(0.55, 0.42), fx(1.02, 0.38), fx(0.98, 0.55), fx(0.7, 0.62), fx(0.4, 1.15), fx(0.28, 1.05), fx(0.45, 0.6)], mc, 0.25);
    }
    if (app.rays) {
      // los rayos de luz de Moisés (Éxodo 34:29)
      c.save();
      c.globalAlpha *= 0.85;
      for (const dx of [0.15, -0.35]) {
        const b = fx(dx, -0.95);
        poly(c, [[b[0] - 0.25 * s, b[1]], [b[0] + F * 0.35 * s + dx * 0.6 * F, b[1] - 2.0 * s], [b[0] + 0.3 * s, b[1]]], '#fff0a8', 0.15);
      }
      c.restore();
    }
    if (app.hood) {
      // cogulla monástica (esquema) con cruces
      poly(c, [fx(1.0, -0.35), fx(0.75, -1.05), fx(0.0, -1.3), fx(-0.95, -1.0), fx(-1.35, 0.0), fx(-1.4, 1.6), fx(-0.5, 1.9), fx(-0.35, 0.4), fx(0.05, -0.62), fx(0.75, -0.62)], app.hood, 0.35);
      if (!MONO) { c.strokeStyle = app.hoodX || '#e8e2d2'; c.lineWidth = 0.16 * r; const q = fx(-0.45, -0.75); c.beginPath(); c.moveTo(q[0], q[1] - 0.3 * r); c.lineTo(q[0], q[1] + 0.32 * r); c.moveTo(q[0] - 0.22 * r, q[1] - 0.06 * r); c.lineTo(q[0] + 0.22 * r, q[1] - 0.06 * r); c.stroke(); }
    }
    if (app.kalpak) {
      const K = app.kalpak;
      poly(c, [fx(0.85, -0.5), fx(0.75, -1.05), fx(0.1, -1.45), fx(-0.7, -1.55), fx(-1.25, -1.1), fx(-1.05, -0.55)], K.c, 0.35);
      c.strokeStyle = MONO || OUT; c.lineWidth = 0.55 * r; c.beginPath(); c.moveTo(...fx(-1.08, -0.5)); c.lineTo(...fx(0.9, -0.5)); c.stroke();
      c.strokeStyle = col(K.band || '#efe8d8'); c.lineWidth = 0.32 * r; c.beginPath(); c.moveTo(...fx(-1.05, -0.5)); c.lineTo(...fx(0.88, -0.5)); c.stroke();
      dot(c, fx(0.35, -0.85), 0.24 * r, K.jewel || '#e0b840');
      if (K.feather) poly(c, [fx(0.25, -0.95), fx(-0.2, -2.1), fx(-0.65, -2.45), fx(-0.35, -1.85), fx(0.05, -1.0)], K.feather, 0.25);
    }
    if (app.shishak) {
      poly(c, [fx(-1.05, 0.05), fx(-1.0, -0.6), fx(-0.4, -1.2), fx(0.0, -2.1), fx(0.35, -1.2), fx(0.95, -0.65), fx(1.02, -0.4), fx(-0.1, -0.45)], app.shishak, 0.35);
      if (app.aventail) poly(c, [fx(-1.05, -0.2), fx(-1.25, 1.05), fx(-0.35, 1.15), fx(-0.2, 0.1)], app.aventail, 0.3);
      dot(c, fx(0.0, -2.1), 0.18 * r, '#d8b44a', false);
      c.strokeStyle = MONO || col('#d8b44a'); c.lineWidth = 0.18 * r; c.beginPath(); c.moveTo(...fx(-1.0, -0.55)); c.lineTo(...fx(1.0, -0.52)); c.stroke();
    }
    if (app.greatHelm) {
      const G = app.greatHelm;
      poly(c, [fx(-1.08, 1.0), fx(-1.12, -0.8), fx(-0.6, -1.12), fx(0.7, -1.12), fx(1.12, -0.85), fx(1.18, 0.95), fx(0.4, 1.1)], G.c, 0.4);
      c.fillStyle = MONO || '#14101a';
      const e = fx(0.62, -0.2), u = H.PIXEL ? Math.max(H.PXU, 0.2 * r) : 0.2 * r;
      c.fillRect(Math.min(e[0], fx(-0.05, -0.2)[0]), e[1] - u * 0.5, Math.abs(e[0] - fx(-0.05, -0.2)[0]) + u, u);
      if (G.cross && !MONO) { c.strokeStyle = G.cross; c.lineWidth = 0.2 * r; const q = fx(0.72, 0.5); c.beginPath(); c.moveTo(q[0], q[1] - 0.35 * r); c.lineTo(q[0], q[1] + 0.4 * r); c.moveTo(q[0] - 0.25 * r, q[1]); c.lineTo(q[0] + 0.25 * r, q[1]); c.stroke(); }
    }
    if (app.nemes) {
      // tocado nemes del Faraón, a rayas, con la cobra (uraeus) en la frente
      const N = app.nemes;
      poly(c, [fx(0.88, -0.5), fx(0.7, -1.1), fx(-0.2, -1.3), fx(-1.0, -1.0), fx(-1.35, -0.1), fx(-1.55, 1.9), fx(-0.65, 1.95), fx(-0.45, 0.5), fx(-0.15, -0.45), fx(0.5, -0.5)], N.c, 0.35);
      if (!MONO) {
        c.strokeStyle = N.s; c.lineWidth = 0.14 * r;
        for (const k of [-0.95, -0.6, -0.25]) { c.beginPath(); c.moveTo(...fx(0.75 + k * 0.1, k)); c.lineTo(...fx(-1.2 - (k + 1) * 0.1, k + 0.15)); c.stroke(); }
        for (const k of [0.35, 0.85, 1.35]) { c.beginPath(); c.moveTo(...fx(-0.55, k)); c.lineTo(...fx(-1.45, k + 0.05)); c.stroke(); }
      }
      dot(c, fx(0.62, -0.85), 0.22 * r, '#e0b840');
      dot(c, fx(0.7, -1.05), 0.16 * r, '#2a6a3a');
    }
    if (app.crown) poly(c, [fx(-0.8, -0.75), fx(-0.85, -1.45), fx(-0.4, -1.1), fx(0.0, -1.55), fx(0.4, -1.1), fx(0.8, -1.4), fx(0.75, -0.7)], app.crown, 0.3);
    if (app.laurel) {
      // corona de laurel (césares)
      for (let i = 0; i < 6; i++) { const k = i / 5, q = fx(-1.0 + k * 1.85, -0.5 - Math.sin(k * Math.PI) * 0.18); poly(c, [[q[0] - 0.32 * r, q[1]], [q[0], q[1] - 0.42 * r], [q[0] + 0.32 * r, q[1]], [q[0], q[1] + 0.2 * r]], app.laurel, 0.12); }
    }
    if (app.helmet) poly(c, [fx(-1.05, 0.0), fx(-0.9, -0.8), fx(0.0, -1.15), fx(0.85, -0.8), fx(1.0, -0.2), fx(0.3, -0.35), fx(0.1, 0.1)], app.helmet, 0.35);
    if (app.crest) poly(c, [fx(0.35, -1.05), fx(0.1, -1.75), fx(-0.6, -1.95), fx(-1.5, -1.5), fx(-1.7, -0.6), fx(-1.1, -0.95), fx(-0.4, -1.2)], app.crest, 0.3);
    if (app.mask) {
      poly(c, [fx(0.05, -0.75), fx(0.95, -0.62), fx(1.14, -0.1), fx(1.08, 0.35), fx(0.78, 0.8), fx(0.15, 0.7)], app.mask, 0.3);
      c.fillStyle = MONO || '#1b1418';
      const e = fx(0.55, -0.18), u = H.PIXEL ? Math.max(H.PXU, 0.2 * r) : 0.2 * r;
      c.fillRect(e[0] - u * 1.2, e[1] - u * 0.5, u * 2.4, u);
    }
    if (app.diadem) { c.strokeStyle = MONO || col(app.diadem); c.lineWidth = 0.45; c.beginPath(); c.moveTo(...fx(-1.0, -0.45)); c.lineTo(...fx(0.85, -0.6)); c.stroke(); dot(c, fx(0.6, -0.6), 0.25 * r, '#c03040'); }
    if (app.headband) { c.strokeStyle = col(app.headband); c.lineWidth = 0.4; c.beginPath(); c.moveTo(...fx(-1.0, -0.4)); c.lineTo(...fx(0.85, -0.55)); c.stroke(); }
  }

  // Retrato rápido (para menús): dibuja con escala y pose
  H.drawPortrait = function (c, app, x, y, scale, F, pose, t, opts) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    H.drawFighter(c, Object.assign({ x: 0, y: 0, F: F || 1, pose: pose || H.pose({}), app, grounded: true, t: t || 0 }, opts || {}));
    c.restore();
  };
})();
