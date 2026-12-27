// Mar de Estrellas — simulación: naves, flotas, formaciones, combate, órdenes, IA y buque insignia.
(function () {
  'use strict';
  const G = window.G;
  const { clamp, lerp, wrap, rand, TAU, angTo } = G;
  const MAX = 16000;
  const S = (G.S = {
    n: 0, x: new Float32Array(MAX), y: new Float32Array(MAX), z: new Float32Array(MAX), vx: new Float32Array(MAX), vy: new Float32Array(MAX),
    h: new Float32Array(MAX), side: new Uint8Array(MAX), fleet: new Int16Array(MAX), alive: new Uint8Array(MAX), slot: new Int32Array(MAX),
    scale: new Float32Array(MAX), flag: new Uint8Array(MAX), jx: new Float32Array(MAX), jy: new Float32Array(MAX),
  });
  const R = (G.R = 540); // alcance de los cañones
  const SP = 7; // separación entre naves
  const BASE_SPEED = 52;
  const BASE_DMG = 0.0062; // bajas por nave que dispara y por segundo

  // ---------- formaciones ----------
  // arc: semiángulo con fuego completo · front: parte de la flota que puede disparar · speed · def: daño recibido de frente
  const FORMS = (G.FORMS = {
    line: { name: 'Línea', key: 'KeyZ', k: 'Z', arc: 1.15, front: 0.9, speed: 0.9, def: 1, desc: 'Máximo fuego de frente. Flancos débiles.' },
    wedge: { name: 'Cuña', key: 'KeyX', k: 'X', arc: 0.55, front: 0.5, speed: 1.15, def: 0.85, desc: 'Para penetrar el centro enemigo. Poca potencia de fuego.' },
    crescent: { name: 'Media luna', key: 'KeyC', k: 'C', arc: 1.55, front: 0.85, speed: 0.78, def: 1.05, desc: 'Envuelve al enemigo: fuego cruzado. Lenta.' },
    column: { name: 'Columna', key: 'KeyV', k: 'V', arc: 0.35, front: 0.22, speed: 1.4, def: 1.15, desc: 'Para moverse rápido. Casi no puede disparar.' },
    ring: { name: 'Anillo', key: 'KeyB', k: 'B', arc: Math.PI, front: 0.45, speed: 0.6, def: 0.9, noFlank: true, desc: 'Defensa en todas direcciones. Sin flancos, poco fuego.' },
  });
  G.FORM_LIST = ['line', 'wedge', 'crescent', 'column', 'ring'];

  function rowsSlots(widths) {
    const out = [];
    widths.forEach((w, r) => { for (let c = 0; c < w; c++) out.push([-r * SP, (c - (w - 1) / 2) * SP]); });
    return out;
  }
  const cache = new Map();
  function genSlots(form, n) {
    const key = form + '|' + n;
    if (cache.has(key)) return cache.get(key);
    let pts = [];
    if (n <= 0) pts = [];
    else if (form === 'line' || form === 'column') {
      const rows = form === 'line' ? Math.max(2, Math.round(Math.sqrt(n / 7))) : Math.ceil(n / Math.max(4, Math.round(Math.sqrt(n / 12))));
      const cols = Math.ceil(n / rows), w = [];
      let left = n; while (left > 0) { w.push(Math.min(cols, left)); left -= cols; }
      pts = rowsSlots(w);
    } else if (form === 'wedge') {
      const maxW = Math.max(5, Math.round(Math.sqrt(n) * 0.95)), w = [];
      let left = n, r = 0; while (left > 0) { const ww = Math.min(left, maxW, 1 + 2 * Math.floor(r * 0.75)); w.push(ww); left -= ww; r++; }
      pts = rowsSlots(w);
    } else if (form === 'crescent') {
      const T = Math.max(3, Math.round(Math.sqrt(n) / 6)), half = 1.25;
      const R0 = Math.max(60, (n * SP) / (2 * half * T) - (T * SP) / 2);
      const rings = [];
      for (let j = 0; j < T; j++) { const Rj = R0 + j * SP; rings.push({ Rj, cnt: Math.max(1, Math.round((2 * half * Rj) / SP)) }); }
      let total = rings.reduce((a, b) => a + b.cnt, 0), sc = n / total;
      let made = 0;
      rings.forEach((rg, j) => {
        const cnt = j === rings.length - 1 ? n - made : Math.round(rg.cnt * sc);
        for (let k = 0; k < cnt && made < n; k++, made++) { const th = cnt > 1 ? -half + (2 * half * k) / (cnt - 1) : 0; pts.push([-Math.cos(th) * rg.Rj, Math.sin(th) * rg.Rj]); }
      });
      // frente primero: ordena por x descendente en bandas
      pts.sort((a, b) => b[0] - a[0]);
    } else if (form === 'ring') {
      pts.push([0, 0]);
      let j = 1;
      while (pts.length < n) { const Rj = j * SP * 1.05, cnt = Math.floor((TAU * Rj) / SP); for (let k = 0; k < cnt && pts.length < n; k++) { const th = (k / cnt) * TAU; pts.push([Math.cos(th) * Rj, Math.sin(th) * Rj]); } j++; }
    }
    // centrar
    let mx = 0, my = 0; for (const p of pts) { mx += p[0]; my += p[1]; }
    mx /= pts.length || 1; my /= pts.length || 1;
    let rad = 0, flag = 0, best = 1e9;
    pts.forEach((p, i) => {
      p[0] -= mx; p[1] -= my; rad = Math.max(rad, Math.hypot(p[0], p[1]));
      const sc2 = form === 'ring' ? Math.hypot(p[0], p[1]) : p[0] * 1 + Math.abs(p[1]) * 1.6; // insignia: atrás y al centro
      if (sc2 < best) { best = sc2; flag = i; }
    });
    const res = { pts, rad: Math.max(30, rad), flag };
    if (cache.size > 400) cache.clear();
    cache.set(key, res);
    return res;
  }
  G.genSlots = genSlots;

  // ---------- estado ----------
  const Sim = (G.Sim = {});
  G.fleets = [];
  G.time = 0;
  G.log = [];
  G.stats = { lost: [0, 0], flagKills: 0, routed: [0, 0] };
  G.msg = (text, side, imp) => { G.log.push({ t: G.time, text, side: side === undefined ? -1 : side, imp: !!imp }); if (G.log.length > 60) G.log.shift(); };

  Sim.reset = () => {
    S.n = 0; G.fleets = []; G.time = 0; G.log = []; G.stats = { lost: [0, 0], flagKills: 0, routed: [0, 0] };
    G.player = null; G.over = null; G.combatAcc = 0; G.aiAcc = 0; G.slotAcc = 0;
    G.fx && G.fx.clear();
  };

  // o: side, name, cmdr, n, x, y, h, form, ai, color
  Sim.addFleet = (o) => {
    const f = {
      id: G.fleets.length, side: o.side, name: o.name, short: o.short || o.name, cmdr: o.cmdr, n0: o.n, alive: o.n, ships: [],
      x: o.x, y: o.y, h: o.h || 0, tx: o.x, ty: o.y, th: o.h || 0, form: o.form || 'line', order: { type: 'hold' }, pending: [],
      coh: 1, lastHit: -99, firing: null, inc: [], kAcc: 0, routed: false, gone: false, goneT: 0, flag: -1, flagHP: 12, flagDead: false,
      ai: o.ai || null, aiT: Math.random() * 1.2, script: o.script || null, color: o.color, dealt: 0, cx: o.x, cy: o.y, flankT: -99, charged: false,
      personality: o.personality || 'balanced', speedMul: o.speedMul || 1,
    };
    G.fleets.push(f);
    const sl = genSlots(f.form, o.n);
    f.slots = sl.pts; f.rad = sl.rad; f.flagSlot = sl.flag;
    const c = Math.cos(f.h), s = Math.sin(f.h);
    for (let k = 0; k < o.n; k++) {
      const i = S.n++;
      S.side[i] = o.side; S.fleet[i] = f.id; S.alive[i] = 1; S.slot[i] = k; S.flag[i] = 0;
      const p = f.slots[k];
      S.x[i] = f.x + p[0] * c - p[1] * s + rand(-2, 2); S.y[i] = f.y + p[0] * s + p[1] * c + rand(-2, 2);
      S.z[i] = rand(-1, 1) * (8 + Math.random() * 10); S.vx[i] = S.vy[i] = 0; S.h[i] = f.h;
      S.scale[i] = Math.random() < 0.08 ? 1.45 : rand(0.8, 1.1);
      S.jx[i] = rand(-1, 1); S.jy[i] = rand(-1, 1);
      f.ships.push(i);
    }
    // buque insignia de la flota
    const fi = f.ships[f.flagSlot];
    S.flag[fi] = 1; S.scale[fi] = 2.4; S.z[fi] = 0; f.flag = fi;
    return f;
  };
  // el jugador: su nave es el buque insignia de una flota
  Sim.setPlayer = (f, name) => {
    const i = f.flag;
    S.flag[i] = 2; S.scale[i] = 3.1;
    G.player = { idx: i, fleet: f, name, hp: 100, hpMax: 100, lastHit: -99, v: 0, cd: 0, charge: 0, cannonCd: 0, alive: true, kills: 0, exposed: 0 };
    f.flagHP = 999; // el jugador usa su propia barra de vida
  };

  // ---------- órdenes (con retraso de transmisión) ----------
  Sim.delayFor = (f) => {
    if (f.side !== 0 || !G.player) return 0.8;
    if (f === G.player.fleet) return 0.25;
    const i = G.player.idx, d = Math.hypot(f.x - S.x[i], f.y - S.y[i]);
    return 0.6 + d / 1100;
  };
  Sim.order = (f, ord, quiet) => {
    if (f.routed || f.gone) return false;
    const delay = Sim.delayFor(f);
    ord.sent = G.time;
    f.pending = f.pending.filter((p) => !(p.ord.type === ord.type && ord.type === 'form'));
    f.pending.push({ at: G.time + delay, ord });
    if (!quiet && f.side === 0) G.Audio.sfx('order');
    return true;
  };
  function apply(f, ord) {
    if (ord.type === 'form') {
      if (ord.form !== f.form) { f.form = ord.form; reslot(f, true); if (f.side === 0) G.msg(f.short + ': formación en ' + FORMS[ord.form].name.toLowerCase() + '.', 0); }
      return;
    }
    if (ord.type === 'move') { f.order = { type: 'move', x: ord.x, y: ord.y, h: ord.h }; }
    else if (ord.type === 'attack' || ord.type === 'focus') { f.order = { type: ord.type, fid: ord.fid, charge: !!ord.charge }; f.charged = false; }
    else if (ord.type === 'hold') f.order = { type: 'hold', x: f.x, y: f.y };
    else if (ord.type === 'retreat') f.order = { type: 'retreat' };
    else if (ord.type === 'follow') f.order = { type: 'follow' };
    if (f.side === 0 && !ord.silent) {
      const T = ord.fid !== undefined ? G.fleets[ord.fid] : null;
      const txt = { move: 'en marcha.', attack: T ? (ord.charge ? 'cargando contra ' + T.short + '.' : 'atacando a ' + T.short + '.') : 'atacando.', focus: T ? 'fuego concentrado sobre ' + T.short + '.' : 'fuego concentrado.', hold: 'mantiene la posición.', retreat: 'retirada en orden.', follow: 'sigue al buque insignia.' }[ord.type];
      if (txt) G.msg(f.short + ': ' + txt, 0);
    }
  }

  function reslot(f, formChange) {
    f.ships = f.ships.filter((i) => S.alive[i]);
    f.alive = f.ships.length;
    if (!f.alive) return;
    const sl = genSlots(f.form, f.alive);
    f.slots = sl.pts; f.rad = sl.rad; f.flagSlot = sl.flag;
    // el buque insignia ocupa su lugar
    if (f.flag >= 0 && S.alive[f.flag]) {
      const at = f.ships.indexOf(f.flag);
      if (at >= 0 && at !== f.flagSlot) { const tmp = f.ships[f.flagSlot]; f.ships[f.flagSlot] = f.flag; f.ships[at] = tmp; }
    }
    for (let k = 0; k < f.ships.length; k++) S.slot[f.ships[k]] = k;
    if (formChange) f.cohDip = 0.08;
  }

  // ---------- utilidades de búsqueda ----------
  const foesOf = (side) => G.fleets.filter((f) => f.side !== side && !f.gone && f.alive > 0 && !f.routed);
  Sim.foesOf = foesOf;
  function nearestFoe(f, maxD) {
    let best = null, bd = maxD || 1e9;
    for (const o of G.fleets) { if (o.side === f.side || o.gone || o.alive <= 0) continue; const d = Math.hypot(o.x - f.x, o.y - f.y) - o.rad * 0.5; if (d < bd) { bd = d; best = o; } }
    return best;
  }
  Sim.nearestFoe = nearestFoe;
  Sim.fleetAt = (x, y, side) => {
    let best = null, bd = 1e9;
    for (const f of G.fleets) {
      if (f.gone || f.alive <= 0 || (side !== undefined && f.side !== side)) continue;
      const d = Math.min(Math.hypot(f.cx - x, f.cy - y), Math.hypot(f.x - x, f.y - y));
      if (d < f.rad * 0.85 + 110 && d < bd) { bd = d; best = f; }
    }
    return best;
  };

  // ---------- movimiento de la flota ----------
  function updateGoal(f) {
    const o = f.order;
    if (f.routed) {
      // huye lejos del enemigo
      const foes = foesOf(f.side); let ex = 0, ey = 0;
      foes.forEach((e) => { ex += e.x; ey += e.y; });
      if (foes.length) { ex /= foes.length; ey /= foes.length; const a = Math.atan2(f.y - ey, f.x - ex); f.tx = f.x + Math.cos(a) * 3000; f.ty = f.y + Math.sin(a) * 3000; f.th = a; }
      return;
    }
    if (o.type === 'move') { f.tx = o.x; f.ty = o.y; f.th = o.h !== undefined && o.h !== null ? o.h : Math.atan2(o.y - f.y, o.x - f.x); if (Math.hypot(o.x - f.x, o.y - f.y) < 40) f.order = { type: 'hold', x: o.x, y: o.y, h: f.th }; return; }
    if (o.type === 'attack' || o.type === 'focus') {
      const T = G.fleets[o.fid];
      if (!T || T.gone || T.alive <= 0 || T.routed) { f.order = { type: 'hold', x: f.x, y: f.y }; return; }
      const dx = T.x - f.x, dy = T.y - f.y, d = Math.hypot(dx, dy) || 1;
      let ux = dx / d, uy = dy / d;
      // varias flotas contra el mismo blanco se abren en abanico para envolverlo
      const mates = G.fleets.filter((o) => o.side === f.side && !o.gone && !o.routed && o.alive > 0 && (o.order.type === 'attack' || o.order.type === 'focus') && o.order.fid === T.id && !o.order.charge);
      if (mates.length > 1 && !o.charge) {
        const mx = mates.reduce((a, m) => a + m.x, 0) / mates.length, my = mates.reduce((a, m) => a + m.y, 0) / mates.length;
        const base = Math.atan2(T.y - my, T.x - mx), px = -Math.sin(base), py = Math.cos(base);
        mates.sort((a, b) => (a.x - mx) * px + (a.y - my) * py - ((b.x - mx) * px + (b.y - my) * py));
        const k = mates.indexOf(f), spread = Math.min(0.62, 1.9 / mates.length);
        const ang = base - (k - (mates.length - 1) / 2) * spread;
        ux = Math.cos(ang); uy = Math.sin(ang);
      }
      if (o.charge && f.form === 'wedge' && !f.charged) {
        // atravesar al enemigo y salir por detrás
        f.tx = T.x + ux * (T.rad + 450); f.ty = T.y + uy * (T.rad + 450); f.th = Math.atan2(uy, ux);
        if ((f.x - T.x) * ux + (f.y - T.y) * uy > T.rad * 0.6) { f.charged = true; if (f.side === 0) G.msg(f.short + ' atravesó a ' + T.short + '. Reagrupando.', 0, true); }
        return;
      }
      const stand = R * 0.72 + T.rad * 0.35 + f.rad * 0.2;
      const gx = T.x - ux * stand, gy = T.y - uy * stand;
      if (Math.hypot(gx - f.x, gy - f.y) > 50) { f.tx = gx; f.ty = gy; }
      else { f.tx = f.x; f.ty = f.y; }
      f.th = Math.atan2(dy, dx);
      return;
    }
    if (o.type === 'retreat') {
      const foes = foesOf(f.side); let ex = 0, ey = 0;
      foes.forEach((e) => { ex += e.x; ey += e.y; });
      if (foes.length) { ex /= foes.length; ey /= foes.length; const a = Math.atan2(f.y - ey, f.x - ex); f.tx = f.x + Math.cos(a) * 800; f.ty = f.y + Math.sin(a) * 800; f.th = a + Math.PI; }
      return;
    }
    if (o.type === 'follow' && G.player && G.player.alive) {
      const i = G.player.idx, h = S.h[i], c = Math.cos(h), s = Math.sin(h), p = f.slots[f.flagSlot] || [0, 0];
      f.tx = S.x[i] - (p[0] * c - p[1] * s); f.ty = S.y[i] - (p[0] * s + p[1] * c); f.th = h;
      return;
    }
    // mantener: encara al enemigo más cercano a tiro
    if (o.type === 'hold') {
      f.tx = o.x !== undefined ? o.x : f.x; f.ty = o.y !== undefined ? o.y : f.y;
      const e = nearestFoe(f, R * 1.6);
      if (e) f.th = Math.atan2(e.y - f.y, e.x - f.x); else if (o.h !== undefined) f.th = o.h;
    }
  }
  function moveFleet(f, dt) {
    const F = FORMS[f.form];
    let spd = BASE_SPEED * F.speed * f.speedMul * (0.6 + 0.4 * f.coh) * (f.routed ? 1.25 : 1) * (f.order.type === 'follow' ? 1.6 : 1);
    // si las naves se quedaron atrás, la flota las espera
    const lag = Math.hypot(f.cx - f.x, f.cy - f.y);
    if (lag > 110) spd *= clamp(1 - (lag - 110) / 250, 0.25, 1);
    const turn = (0.34 * 260) / Math.max(260, f.rad) * (f.form === 'column' ? 1.6 : 1);
    const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy);
    let wantH = f.th;
    if (d > 20) {
      const mh = Math.atan2(dy, dx);
      if (d > 260 && f.order.type !== 'retreat' && f.order.type !== 'follow' && !((f.order.type === 'attack' || f.order.type === 'focus') && nearestFoe(f, R * 1.2))) wantH = mh; // cerca del enemigo, sigue encarándolo mientras maniobra
      const off = Math.abs(wrap(mh - f.h));
      const k = off < 0.5 ? 1 : off < 1.6 ? 0.6 : 0.4;
      const step = Math.min(d, spd * k * dt);
      f.x += (dx / d) * step; f.y += (dy / d) * step;
    }
    f.h = angTo(f.h, wantH, turn * dt);
  }

  // ---------- naves ----------
  function moveShips(dt) {
    const P = G.player, pilot = G.mode === 'pilot';
    for (const f of G.fleets) {
      if (f.gone) continue;
      const c = Math.cos(f.h), s = Math.sin(f.h), jit = (1 - f.coh) * 46 + (f.routed ? 40 : 0);
      const vmax = 95 + (f.routed ? 30 : 0);
      let sx = 0, sy = 0, cnt = 0;
      for (let k = 0; k < f.ships.length; k++) {
        const i = f.ships[k];
        if (!S.alive[i]) continue;
        sx += S.x[i]; sy += S.y[i]; cnt++;
        if (P && i === P.idx && pilot && P.alive) continue;
        const p = f.slots[S.slot[i]] || f.slots[0];
        const tx = f.x + p[0] * c - p[1] * s + S.jx[i] * jit, ty = f.y + p[0] * s + p[1] * c + S.jy[i] * jit;
        const dx = tx - S.x[i], dy = ty - S.y[i], dd = Math.hypot(dx, dy);
        let dvx = dx * 0.9, dvy = dy * 0.9; const dv = Math.hypot(dvx, dvy);
        if (dv > vmax) { dvx *= vmax / dv; dvy *= vmax / dv; }
        const a = Math.min(1, 2.2 * dt);
        S.vx[i] += (dvx - S.vx[i]) * a; S.vy[i] += (dvy - S.vy[i]) * a;
        S.x[i] += S.vx[i] * dt; S.y[i] += S.vy[i] * dt;
        const sp = Math.hypot(S.vx[i], S.vy[i]);
        const th = dd > 14 && sp > 8 ? Math.atan2(S.vy[i], S.vx[i]) : f.h;
        S.h[i] = angTo(S.h[i], th, 2.2 * dt);
      }
      if (cnt) { f.cx = sx / cnt; f.cy = sy / cnt; }
    }
  }

  // ---------- muerte de una nave ----------
  function kill(i, by) {
    if (!S.alive[i]) return;
    const f = G.fleets[S.fleet[i]];
    if (G.player && i === G.player.idx) { Sim.hurtPlayer(3); return; } // el jugador tiene su propia vida
    if (S.flag[i] === 1 && f.flagHP > 0) {
      f.flagHP -= 1;
      G.fx && G.fx.boom(S.x[i], S.y[i], S.z[i], 0.7, f.side);
      if (f.flagHP > 0) return;
      killFlag(f, by);
      return;
    }
    S.alive[i] = 0; f.alive--; G.stats.lost[f.side]++;
    G.fx && G.fx.boom(S.x[i], S.y[i], S.z[i], S.scale[i], f.side);
  }
  Sim.kill = kill;
  function killFlag(f, by) {
    const i = f.flag;
    S.alive[i] = 0; f.alive--; G.stats.lost[f.side]++; f.flagDead = true;
    f.coh = Math.max(0, f.coh - 0.4);
    G.fx && G.fx.boom(S.x[i], S.y[i], S.z[i], 6, f.side, true);
    G.Audio.sfx('big', 0.8);
    if (f.side === 1) { G.stats.flagKills++; G.msg('¡Buque insignia de ' + f.short + ' destruido! ' + f.cmdr + ' ha caído. La flota pierde el mando.', 1, true); }
    else G.msg('Perdimos el buque insignia de ' + f.short + '. ' + f.cmdr + ' ha caído.', 0, true);
  }
  // escoge la nave que recibe el golpe: de las más cercanas al atacante
  function victim(T, ax, ay) {
    let best = -1, bd = 1e18;
    const n = T.ships.length;
    if (!n) return -1;
    for (let t = 0; t < 7; t++) {
      const i = T.ships[(Math.random() * n) | 0];
      if (!S.alive[i]) continue;
      if (S.flag[i] && T.alive / T.n0 > 0.35) continue; // el buque insignia está protegido mientras la flota aguante
      const d = (S.x[i] - ax) ** 2 + (S.y[i] - ay) ** 2;
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }

  // ---------- combate (10 veces por segundo) ----------
  function chooseTarget(A) {
    const o = A.order;
    if ((o.type === 'attack' || o.type === 'focus') && G.fleets[o.fid] && !G.fleets[o.fid].gone && G.fleets[o.fid].alive > 0) {
      const T = G.fleets[o.fid];
      if (Math.hypot(T.x - A.x, T.y - A.y) - (A.rad + T.rad) * 0.45 <= R) return T;
    }
    // si no, al enemigo a tiro que mejor encare
    let best = null, bs = 1e9;
    for (const T of G.fleets) {
      if (T.side === A.side || T.gone || T.alive <= 0) continue;
      const dx = T.x - A.x, dy = T.y - A.y, d = Math.hypot(dx, dy) - (A.rad + T.rad) * 0.45;
      if (d > R) continue;
      const ang = Math.abs(wrap(Math.atan2(dy, dx) - A.h));
      const sc = d + ang * 260;
      if (sc < bs) { bs = sc; best = T; }
    }
    return best;
  }
  function combat(dtc) {
    for (const f of G.fleets) { f.inc.length = 0; f.firing = null; }
    for (const A of G.fleets) {
      if (A.gone || A.alive <= 0) continue;
      const T = chooseTarget(A);
      if (!T) continue;
      const dx = T.x - A.x, dy = T.y - A.y, cd = Math.hypot(dx, dy), d = Math.max(0, cd - (A.rad + T.rad) * 0.45);
      const F = FORMS[A.form], ang = Math.abs(wrap(Math.atan2(dy, dx) - A.h));
      const bear = ang <= F.arc ? 1 : ang <= F.arc + 0.6 ? 0.45 : 0.12;
      const front = F.front * (A.coh < 0.3 ? 0.6 : 1) * (A.routed ? 0.3 : 1);
      const shooters = A.alive * front * bear;
      let dmg = shooters * BASE_DMG * dtc * (1 - 0.45 * d / R) * (0.55 + 0.45 * A.coh);
      const focus = A.order.type === 'focus' && A.order.fid === T.id;
      if (focus) dmg *= 1.45;
      A.firing = T; A.focusing = focus; A.shooters = shooters;
      T.inc.push({ A, dmg, dir: Math.atan2(-dy, -dx), focus, d, cd });
    }
    for (const T of G.fleets) {
      if (T.gone || T.alive <= 0) continue;
      if (!T.inc.length) {
        if (G.time - T.lastHit > 2.5) T.coh = Math.min(1, T.coh + 0.035 * dtc);
        continue;
      }
      T.lastHit = G.time;
      // fuego cruzado: golpes desde direcciones muy distintas
      let spread = 0;
      for (let a = 0; a < T.inc.length; a++) for (let b = a + 1; b < T.inc.length; b++) spread = Math.max(spread, Math.abs(wrap(T.inc[a].dir - T.inc[b].dir)));
      const cross = spread > 1.3 ? 1.35 : spread > 0.8 ? 1.15 : 1;
      if (cross > 1.2) T.crossT = G.time;
      const FT = FORMS[T.form];
      for (const hit of T.inc) {
        const A = hit.A, rel = Math.abs(wrap(hit.dir - T.h));
        let mul = FT.noFlank ? 1 : rel < 0.95 ? FT.def : rel < 2.2 ? 1.6 : 2.3;
        if (rel >= 0.95 && !FT.noFlank) T.flankT = G.time;
        if (A.form === 'crescent' && hit.d < R * 0.75) mul *= 1.15;
        const k = hit.dmg * mul * cross;
        T.kAcc += k; A.dealt += k;
        T.coh -= ((k / T.n0) * 1.5 + (rel >= 2.2 ? 0.003 : rel >= 0.95 ? 0.0015 : 0) * (FT.noFlank ? 0 : 1) + (hit.focus ? 0.001 : 0)) * (cross > 1.2 ? 1.4 : 1);
        // carga en cuña: rompe la formación enemiga
        if (A.order.type === 'attack' && A.order.charge && A.form === 'wedge' && !A.charged && hit.cd < (A.rad + T.rad) * 0.6) {
          T.kAcc += A.alive * 0.003 * dtc; T.coh -= 0.05 * dtc;
          A.kAcc += T.alive * 0.0015 * dtc;
          if (!T.breachMsg) { T.breachMsg = true; G.msg((A.side === 0 ? A.short + ' penetra el centro de ' : '¡' + A.short + ' penetra nuestra ') + T.short + (A.side === 0 ? '!' : '!'), A.side, true); }
        }
        // rayos visibles
        if (G.fx) G.fx.volley(A, T, hit.focus, Math.min(26, Math.ceil((A.shooters || 50) / 55)));
        while (T.kAcc >= 1) { T.kAcc -= 1; const v = victim(T, A.x, A.y); if (v >= 0) kill(v, A); else break; }
      }
      T.coh = clamp(T.coh - (T.cohDip || 0), 0, 1); T.cohDip = 0;
    }
    // también las cargas cuentan para el atacante
    for (const f of G.fleets) { while (f.kAcc >= 1 && f.alive > 0) { f.kAcc -= 1; const e = nearestFoe(f); const v = victim(f, e ? e.x : f.x, e ? e.y : f.y); if (v >= 0) kill(v, e); else break; } }
    exposure(dtc);
    morale();
  }

  // el buque del jugador recibe fuego si se adelanta a su flota
  function exposure(dtc) {
    const P = G.player;
    if (!P || !P.alive) return;
    const i = P.idx, px = S.x[i], py = S.y[i], F = P.fleet;
    const covered = F.alive > 30 && Math.hypot(px - F.cx, py - F.cy) < F.rad * 0.75 + 70;
    if (covered) { P.exposed = -99; return; }
    let dmg = 0;
    for (const A of G.fleets) {
      if (A.side === 0 || A.gone || A.alive <= 0 || A.routed) continue;
      const dx = px - A.x, dy = py - A.y, d = Math.hypot(dx, dy) - A.rad * 0.45;
      if (d > R) continue;
      const ang = Math.abs(wrap(Math.atan2(dy, dx) - A.h)), bear = ang < FORMS[A.form].arc + 0.3 ? 1 : 0.3;
      dmg += A.alive * 0.0011 * bear * dtc * (1 - 0.4 * d / R) * 10;
      if (G.fx && Math.random() < 0.6) G.fx.beamTo(A, px, py, 0);
    }
    P.exposed = dmg > 0 ? G.time : P.exposed;
    if (dmg > 0) Sim.hurtPlayer(dmg);
  }
  Sim.hurtPlayer = (dmg) => {
    const P = G.player;
    if (!P || !P.alive) return;
    P.hp -= dmg; P.lastHit = G.time;
    if (P.hp < 35) G.Audio.sfx('alarm');
    if (P.hp <= 0) {
      P.hp = 0; P.alive = false;
      const i = P.idx; S.alive[i] = 0; P.fleet.alive--; P.fleet.flagDead = true; P.fleet.coh = Math.max(0, P.fleet.coh - 0.5);
      G.fx && G.fx.boom(S.x[i], S.y[i], S.z[i], 8, 0, true); G.Audio.sfx('big', 1);
      G.msg('El ' + P.name + ' ha sido destruido.', 0, true);
    }
  };

  function morale() {
    for (const f of G.fleets) {
      if (f.gone || f.routed) continue;
      const frac = f.alive / f.n0;
      if (f.alive <= 0) { f.gone = true; if (f.side === 0) G.msg(f.short + ' fue aniquilada.', 0, true); else G.msg(f.short + ' fue aniquilada.', 1, true); continue; }
      const isPlayerFleet = G.player && f === G.player.fleet && G.player.alive;
      if (frac < 0.25 || (f.coh < 0.1 && frac < 0.62) || (f.flagDead && f.coh < 0.3 && frac < 0.75)) {
        if (isPlayerFleet && frac > 0.12) continue; // tu propia flota no huye mientras sigas al mando
        f.routed = true; f.goneT = G.time; f.pending = []; G.stats.routed[f.side]++;
        G.msg(f.side === 1 ? '¡' + f.short + ' rompe filas y huye!' : f.short + ' rompe filas y se retira del combate.', f.side, true);
      }
    }
    for (const f of G.fleets) if (f.routed && !f.gone && G.time - f.goneT > 22) f.gone = true;
  }

  // ---------- IA enemiga ----------
  function aiThink(f) {
    if (f.routed || f.gone || f.alive <= 0) return;
    if (f.script && f.script.until > G.time && !(G.time - f.lastHit < 3)) {
      const sc = f.script;
      if (f.order.type !== 'move' || f.order.x !== sc.x) Sim.order(f, { type: 'move', x: sc.x, y: sc.y });
      // si un enemigo se acerca, deja el guion
      const e = nearestFoe(f, R * 1.4);
      if (!e) return;
    }
    const foes = foesOf(f.side);
    if (!foes.length) return;
    const frac = f.alive / f.n0;
    if (frac < 0.38 && f.coh < 0.45 && f.personality !== 'fanatic') {
      if (f.order.type !== 'retreat') Sim.order(f, { type: 'retreat' });
      return;
    }
    // objetivo: el más cercano, con preferencia por el débil y el que ya ataca un aliado
    let T = null, bs = 1e9;
    const cur = f.order.fid !== undefined ? G.fleets[f.order.fid] : null;
    for (const e of foes) {
      let sc = Math.hypot(e.x - f.x, e.y - f.y) - e.rad * 0.4;
      sc -= (1 - e.coh) * 400 + (1 - e.alive / e.n0) * 300;
      if (G.player && e === G.player.fleet) sc -= f.personality === 'hunter' ? 900 : 150;
      if (e === cur) sc -= 350; // no cambia de idea a cada rato
      if (sc < bs) { bs = sc; T = e; }
    }
    if (!T) return;
    const d = Math.hypot(T.x - f.x, T.y - f.y);
    const ratio = f.alive / Math.max(1, T.alive);
    const near = foes.filter((e) => Math.hypot(e.x - f.x, e.y - f.y) < R * 1.7).length;
    let form = 'line', charge = false;
    if (d > R * 2.6) form = f.personality === 'cautious' ? 'line' : 'column';
    else if (near >= 2 && frac < 0.7) form = 'ring';
    else if ((f.personality === 'aggressive' || f.personality === 'hunter') && ratio > 1.35 && T.coh < 0.75 && d < R * 2) { form = 'wedge'; charge = true; }
    else if (ratio > 1.25 && d < R * 1.8) form = 'crescent';
    if (form !== f.form && !(f.pending.some((p) => p.ord.type === 'form'))) Sim.order(f, { type: 'form', form });
    const want = { type: f.personality === 'cautious' && ratio < 0.9 ? 'attack' : ratio > 1.1 && d < R * 1.3 ? 'focus' : 'attack', fid: T.id, charge };
    const o = f.order;
    if (o.type !== want.type || o.fid !== want.fid || !!o.charge !== charge) {
      if (!f.pending.some((p) => p.ord.fid === want.fid && p.ord.type === want.type)) Sim.order(f, want);
    }
  }

  // ---------- buque insignia del jugador ----------
  Sim.playerControl = (dt, ctl) => {
    const P = G.player;
    if (!P || !P.alive) return;
    const i = P.idx;
    P.cd = Math.max(0, P.cd - dt); P.cannonCd = Math.max(0, P.cannonCd - dt);
    if (G.time - P.lastHit > 5) P.hp = Math.min(P.hpMax, P.hp + 3.5 * dt);
    if (G.mode !== 'pilot') { P.v = Math.hypot(S.vx[i], S.vy[i]); P.charge = 0; return; }
    const vmax = ctl.boost ? 150 : 105;
    if (ctl.fwd) P.v = Math.min(vmax, P.v + 55 * dt);
    else if (ctl.back) P.v = Math.max(-35, P.v - 70 * dt);
    else P.v *= Math.pow(0.6, dt);
    if (P.v > vmax) P.v = Math.max(vmax, P.v - 60 * dt);
    const tr = 1.25 * (ctl.boost ? 0.7 : 1);
    if (ctl.left) S.h[i] -= tr * dt;
    if (ctl.right) S.h[i] += tr * dt;
    S.h[i] = wrap(S.h[i]);
    S.vx[i] = Math.cos(S.h[i]) * P.v; S.vy[i] = Math.sin(S.h[i]) * P.v;
    S.x[i] += S.vx[i] * dt; S.y[i] += S.vy[i] * dt;
    S.z[i] += (ctl.up ? 30 : ctl.down ? -30 : 0) * dt; S.z[i] = clamp(S.z[i], -60, 60);
    // baterías: disparo rápido al frente
    if (ctl.fire && P.cd <= 0) { P.cd = 0.55; fireGuns(); }
    // cañón principal: se carga manteniendo
    if (ctl.cannon && P.cannonCd <= 0) { if (P.charge === 0) G.Audio.sfx('charge'); P.charge += dt; if (P.charge >= 1.3) { fireCannon(); P.charge = 0; P.cannonCd = 14; } }
    else if (!ctl.cannon) P.charge = 0;
  };
  // naves enemigas en un cono delante del jugador
  function inCone(maxD, halfW, lineMode) {
    const P = G.player, i = P.idx, px = S.x[i], py = S.y[i], c = Math.cos(S.h[i]), s = Math.sin(S.h[i]);
    const out = [];
    for (let j = 0; j < S.n; j++) {
      if (!S.alive[j] || S.side[j] === 0) continue;
      const dx = S.x[j] - px, dy = S.y[j] - py, fwd = dx * c + dy * s;
      if (fwd < 5 || fwd > maxD) continue;
      const side = Math.abs(-dx * s + dy * c);
      if (lineMode ? side < halfW : side < fwd * halfW + 10) out.push([j, fwd]);
    }
    out.sort((a, b) => a[1] - b[1]);
    return out;
  }
  function fireGuns() {
    const P = G.player, i = P.idx, list = inCone(R * 1.15, 0.12);
    G.Audio.sfx('beam', 1.4);
    const n = Math.min(4, list.length);
    const c = Math.cos(S.h[i]), s = Math.sin(S.h[i]);
    for (let k = 0; k < 6; k++) {
      const tgt = list[k % Math.max(1, n)];
      const tx = tgt ? S.x[tgt[0]] : S.x[i] + c * R, ty = tgt ? S.y[tgt[0]] : S.y[i] + s * R, tz = tgt ? S.z[tgt[0]] : S.z[i];
      G.fx && G.fx.beam(S.x[i] + c * 12 + rand(-3, 3), S.y[i] + s * 12 + rand(-3, 3), S.z[i], tx + rand(-3, 3), ty + rand(-3, 3), tz, 2, 0.35);
    }
    for (let k = 0; k < n; k++) {
      const j = list[k][0], f = G.fleets[S.fleet[j]];
      if (S.flag[j] === 1) { f.flagHP -= 1.5; G.fx && G.fx.boom(S.x[j], S.y[j], S.z[j], 1, 1); if (f.flagHP <= 0 && S.alive[j]) killFlag(f, P.fleet); else if (S.alive[j]) G.msg('¡Impacto en el buque insignia de ' + f.short + '!', 1); continue; }
      kill(j, P.fleet); P.kills++; f.coh = Math.max(0, f.coh - 0.002);
    }
  }
  function fireCannon() {
    const P = G.player, i = P.idx, L = R * 2.1, list = inCone(L, 26, true);
    G.Audio.sfx('cannon');
    G.fx && G.fx.cannon(S.x[i], S.y[i], S.z[i], S.h[i], L);
    G.shake = 1;
    let n = 0;
    for (const [j] of list) {
      if (n >= 45) break;
      const f = G.fleets[S.fleet[j]];
      if (S.flag[j] === 1) { f.flagHP -= 7; if (f.flagHP <= 0 && S.alive[j]) killFlag(f, P.fleet); continue; }
      kill(j, P.fleet); n++; P.kills++; f.coh = Math.max(0, f.coh - 0.006);
    }
    if (n > 0) G.msg('Cañón principal: ' + G.fmt(n * G.SHIPS_PER) + ' naves enemigas destruidas.', 0);
  }

  // ---------- paso de simulación ----------
  Sim.step = (dt) => {
    if (G.over) return;
    G.time += dt;
    // órdenes que llegan
    for (const f of G.fleets) {
      if (!f.pending.length) continue;
      const due = f.pending.filter((p) => p.at <= G.time);
      if (due.length) { f.pending = f.pending.filter((p) => p.at > G.time); due.forEach((p) => apply(f, p.ord)); }
    }
    G.aiAcc += dt;
    for (const f of G.fleets) {
      if (f.side !== 1 || f.gone) continue;
      f.aiT -= dt; if (f.aiT <= 0) { f.aiT = 1.3 + Math.random() * 0.5; aiThink(f); }
    }
    for (const f of G.fleets) { if (f.gone) continue; updateGoal(f); moveFleet(f, dt); }
    moveShips(dt);
    G.combatAcc += dt;
    while (G.combatAcc >= 0.1) { G.combatAcc -= 0.1; combat(0.1); }
    G.slotAcc += dt;
    if (G.slotAcc > 1.5) { G.slotAcc = 0; for (const f of G.fleets) if (!f.gone && f.ships.length !== f.alive) reslot(f); }
    // fin de la batalla
    const foes = G.fleets.filter((f) => f.side === 1 && !f.gone && !f.routed && f.alive > 0);
    const ours = G.fleets.filter((f) => f.side === 0 && !f.gone && !f.routed && f.alive > 0);
    if (G.player && !G.player.alive) G.over = { win: false, why: 'Tu buque insignia fue destruido.' };
    else if (!foes.length) G.over = { win: true, why: 'El enemigo ha sido derrotado.' };
    else if (!ours.length) G.over = { win: false, why: 'Tus flotas fueron derrotadas.' };
    if (G.over) { G.over.t = G.time; G.msg(G.over.win ? '¡Victoria!' : 'Derrota.', G.over.win ? 0 : 1, true); }
  };
})();
