// Mar de Estrellas — simulación por escuadras: cuatro clases de pieza, órdenes directas, combate por frente y flanco, IA y buque insignia.
(function () {
  'use strict';
  const G = window.G;
  const { clamp, wrap, rand, TAU, angTo } = G;
  const MAX = 16000;
  const S = (G.S = {
    n: 0, x: new Float32Array(MAX), y: new Float32Array(MAX), z: new Float32Array(MAX), vx: new Float32Array(MAX), vy: new Float32Array(MAX),
    h: new Float32Array(MAX), side: new Uint8Array(MAX), fleet: new Int16Array(MAX), alive: new Uint8Array(MAX), slot: new Int32Array(MAX),
    scale: new Float32Array(MAX), flag: new Uint8Array(MAX), jx: new Float32Array(MAX), jy: new Float32Array(MAX), cls: new Uint8Array(MAX),
  });

  // ---------- las cuatro piezas ----------
  // Cada clase le gana a la siguiente en el círculo: Acorazado › Crucero › Destructor › Portanaves › Acorazado.
  // n: naves dibujadas · spd · turn (rad/s) · range · arc: semiángulo de fuego · dmg: bajas por nave y segundo
  // tough: aguante por nave · front: daño que recibe de frente (blindaje de proa)
  const CLS = (G.CLS = {
    bb: { id: 0, key: 'bb', name: 'Acorazados', one: 'Acorazado', letter: 'A', n: 60, spd: 30, turn: 0.26, range: 640, arc: 0.7, dmg: 0.025, tough: 1.1, front: 0.6, sp: 10, scale: 1.25, beats: 'cr',
      desc: 'Lentos y muy blindados de proa. Pegan fuerte y de lejos, pero solo hacia el frente. Por los costados son débiles.' },
    cr: { id: 1, key: 'cr', name: 'Cruceros', one: 'Crucero', letter: 'C', n: 80, spd: 50, turn: 0.8, range: 520, arc: 1.25, dmg: 0.019, tough: 1.17, front: 0.85, sp: 8, scale: 1, beats: 'dd',
      desc: 'Equilibrados y ágiles: giran rápido y disparan en un arco ancho. Son el muro que protege a los demás de los destructores.' },
    dd: { id: 2, key: 'dd', name: 'Destructores', one: 'Destructor', letter: 'D', n: 90, spd: 84, turn: 1.6, range: 300, arc: 1.0, dmg: 0.019, tough: 1.0, front: 1, sp: 7, scale: 0.85, beats: 'cv', flanker: true,
      desc: 'Muy rápidos y de alcance corto. Destrozan lo que agarran de costado o por detrás. De frente contra acorazados, mueren.' },
    cv: { id: 3, key: 'cv', name: 'Portanaves', one: 'Portanaves', letter: 'P', n: 44, spd: 38, turn: 0.5, range: 1050, arc: Math.PI, dmg: 0.034, tough: 2.5, front: 1, sp: 10, scale: 1.2, beats: 'bb', carrier: true,
      desc: 'Sus cazas atacan muy lejos y en cualquier dirección. Pero de cerca no pueden lanzarlos: sin escolta son presa fácil.' },
  });
  G.CLS_LIST = ['bb', 'cr', 'dd', 'cv'];
  const BEATEN_BY = {}; for (const k in CLS) BEATEN_BY[CLS[k].beats] = k;
  G.BEATEN_BY = BEATEN_BY;
  const ADV = 1.6, DIS = 0.6;
  // multiplicador de clase: atacante contra blanco
  G.matchup = (a, t) => (CLS[a].beats === t ? ADV : CLS[t].beats === a ? DIS : 1);
  // multiplicador por dirección del golpe (rel: ángulo entre el frente del blanco y de dónde viene el golpe)
  G.facingMul = (rel, attCls, tgtCls) => {
    const fl = CLS[attCls].flanker;
    if (rel < 0.95) return CLS[tgtCls].front;
    if (rel < 2.2) return fl ? 1.8 : 1.5;
    return fl ? 2.6 : 2.2;
  };
  G.facingName = (rel) => (rel < 0.95 ? 'de frente' : rel < 2.2 ? 'por el costado' : 'por detrás');

  // forma de cada escuadra: un bloque compacto, frente hacia +x
  function blockSlots(n, sp) {
    const cols = Math.max(3, Math.ceil(Math.sqrt(n * 2.4))), pts = [];
    const rows = Math.ceil(n / cols);
    for (let k = 0; k < n; k++) {
      const r = Math.floor(k / cols), c = k % cols, inRow = r === rows - 1 ? n - r * cols : cols;
      pts.push([-(r - (rows - 1) / 2) * sp, (c - (inRow - 1) / 2) * sp]);
    }
    let rad = 0; for (const p of pts) rad = Math.max(rad, Math.hypot(p[0], p[1]));
    return { pts, rad: Math.max(26, rad) };
  }

  // ---------- estado ----------
  const Sim = (G.Sim = {});
  G.fleets = [];
  G.time = 0;
  G.log = [];
  G.stats = { lost: [0, 0], flagKills: 0, routed: [0, 0], n0: [0, 0] };
  G.msg = (text, side, imp) => { G.log.push({ t: G.time, text, side: side === undefined ? -1 : side, imp: !!imp }); if (G.log.length > 60) G.log.shift(); };

  Sim.reset = () => {
    S.n = 0; G.fleets = []; G.time = 0; G.log = []; G.stats = { lost: [0, 0], flagKills: 0, routed: [0, 0], n0: [0, 0] };
    G.player = null; G.over = null; G.combatAcc = 0; G.slotAcc = 0; G.groups = {}; G.kings = [null, null];
    G.fx && G.fx.clear();
  };

  // o: side, cls, name, short, x, y, h, n?, grp, king (lleva al comandante), passive
  Sim.addFleet = (o) => {
    const C = CLS[o.cls], n = o.n || C.n;
    const f = {
      id: G.fleets.length, side: o.side, cls: o.cls, C, name: o.name, short: o.short || o.name, cmdr: o.cmdr || '', n0: n, alive: n, ships: [],
      x: o.x, y: o.y, h: o.h || 0, tx: o.x, ty: o.y, th: o.h || 0, order: { type: 'hold', x: o.x, y: o.y, h: o.h || 0 }, queue: [],
      lastHit: -99, firing: null, inc: [], kAcc: 0, gone: false, goneT: 0, flag: -1, flagHP: 0, flagDead: false, king: !!o.king,
      grp: o.grp || null, aiT: Math.random() * 1.2, passive: !!o.passive, dealt: 0, cx: o.x, cy: o.y, flankT: -99, crossT: -99, speedMul: o.speedMul || 1,
    };
    G.fleets.push(f);
    G.stats.n0[o.side] += n;
    const sl = blockSlots(n, C.sp);
    f.slots = sl.pts; f.rad = sl.rad;
    const c = Math.cos(f.h), s = Math.sin(f.h);
    for (let k = 0; k < n; k++) {
      const i = S.n++;
      S.side[i] = o.side; S.fleet[i] = f.id; S.alive[i] = 1; S.slot[i] = k; S.flag[i] = 0; S.cls[i] = C.id;
      const p = f.slots[k];
      S.x[i] = f.x + p[0] * c - p[1] * s + rand(-2, 2); S.y[i] = f.y + p[0] * s + p[1] * c + rand(-2, 2);
      S.z[i] = rand(-1, 1) * (6 + Math.random() * 8); S.vx[i] = S.vy[i] = 0; S.h[i] = f.h;
      S.scale[i] = C.scale * rand(0.88, 1.08);
      S.jx[i] = rand(-1, 1); S.jy[i] = rand(-1, 1);
      f.ships.push(i);
    }
    if (o.king) {
      // el buque del comandante va al centro de la escuadra
      let best = 0, bd = 1e9; f.slots.forEach((p, k) => { const d = Math.hypot(p[0], p[1]); if (d < bd) { bd = d; best = k; } });
      const fi = f.ships[best];
      S.flag[fi] = 1; S.scale[fi] = 2.4; S.z[fi] = 0; f.flag = fi; f.flagHP = 40;
      G.kings[o.side] = f;
    }
    return f;
  };
  // el jugador: su nave es el buque del comandante de su escuadra de guardia
  Sim.setPlayer = (f, name) => {
    const i = f.flag;
    S.flag[i] = 2; S.scale[i] = 3.1;
    G.player = { idx: i, fleet: f, name, hp: 100, hpMax: 100, lastHit: -99, v: 0, cd: 0, charge: 0, cannonCd: 0, alive: true, kills: 0, exposed: -99 };
    f.flagHP = 999;
  };

  // ---------- órdenes: se cumplen al instante ----------
  // ord: {type:'move',x,y,h} | {type:'attack',fid} | {type:'hold'} | {type:'follow'}
  Sim.order = (f, ord, add) => {
    if (f.gone) return false;
    if (add && (f.order.type === 'move' || f.order.type === 'attack' || f.queue.length)) { f.queue.push(ord); return true; }
    f.queue = [];
    apply(f, ord);
    return true;
  };
  function apply(f, ord) {
    if (ord.type === 'move') f.order = { type: 'move', x: ord.x, y: ord.y, h: ord.h };
    else if (ord.type === 'attack') f.order = { type: 'attack', fid: ord.fid, flank: !!ord.flank };
    else if (ord.type === 'hold') f.order = { type: 'hold', x: f.x, y: f.y, h: f.h };
    else if (ord.type === 'follow') f.order = { type: 'follow' };
  }
  function nextOrder(f) {
    if (f.queue.length) apply(f, f.queue.shift());
    else f.order = { type: 'hold', x: f.x, y: f.y, h: f.th };
  }

  // ---------- búsquedas ----------
  const live = (f) => !f.gone && f.alive > 0;
  const foesOf = (side) => G.fleets.filter((f) => f.side !== side && live(f));
  Sim.foesOf = foesOf;
  function nearestFoe(f, maxD) {
    let best = null, bd = maxD || 1e9;
    for (const o of G.fleets) { if (o.side === f.side || !live(o)) continue; const d = Math.hypot(o.x - f.x, o.y - f.y) - o.rad; if (d < bd) { bd = d; best = o; } }
    return best;
  }
  Sim.nearestFoe = nearestFoe;
  Sim.fleetAt = (x, y, side, extra) => {
    let best = null, bd = 1e9;
    for (const f of G.fleets) {
      if (!live(f) || (side !== undefined && f.side !== side)) continue;
      const d = Math.hypot(f.cx - x, f.cy - y);
      if (d < f.rad + (extra === undefined ? 40 : extra) && d < bd) { bd = d; best = f; }
    }
    return best;
  };
  Sim.live = live;

  // ---------- movimiento ----------
  function updateGoal(f) {
    const o = f.order, C = f.C;
    if (o.type === 'move') {
      f.tx = o.x; f.ty = o.y;
      const d = Math.hypot(o.x - f.x, o.y - f.y);
      f.th = o.h !== undefined && o.h !== null ? o.h : d > 30 ? Math.atan2(o.y - f.y, o.x - f.x) : f.th;
      if (d < 12 && Math.abs(wrap(f.h - f.th)) < 0.08) nextOrder(f);
      return;
    }
    if (o.type === 'attack') {
      const T = G.fleets[o.fid];
      if (!T || !live(T)) { nextOrder(f); return; }
      let ax = T.x, ay = T.y;
      const dx = f.x - T.x, dy = f.y - T.y, d = Math.hypot(dx, dy) || 1;
      let ux = dx / d, uy = dy / d;
      if (o.flank) {
        // rodear al blanco y entrar por el costado más cercano
        const fx2 = Math.cos(T.h), fy2 = Math.sin(T.h), sideSign = (-fy2 * ux + fx2 * uy) >= 0 ? 1 : -1;
        const sx = -fy2 * sideSign, sy = fx2 * sideSign;
        const bx = sx * 0.8 - fx2 * 0.6, by = sy * 0.8 - fy2 * 0.6, bl = Math.hypot(bx, by);
        const wantX = bx / bl, wantY = by / bl;
        // si todavía está delante del blanco, primero se abre hacia el lado
        const ahead = ux * fx2 + uy * fy2;
        if (ahead > 0.2 && d < 1600) { ux = sx; uy = sy; } else { ux = wantX; uy = wantY; }
      }
      const stand = C.range * 0.8 + T.rad * 0.5 + f.rad * 0.3;
      const gx = ax + ux * stand, gy = ay + uy * stand;
      f.tx = gx; f.ty = gy;
      f.th = Math.atan2(T.y - f.y, T.x - f.x);
      return;
    }
    if (o.type === 'follow' && G.player && G.player.alive) {
      const i = G.player.idx;
      f.tx = S.x[i]; f.ty = S.y[i]; f.th = S.h[i];
      return;
    }
    // mantener: si tiene un enemigo a tiro fuera de su arco, gira hacia él
    f.tx = o.x !== undefined ? o.x : f.x; f.ty = o.y !== undefined ? o.y : f.y;
    const e = nearestFoe(f, C.range * 1.1);
    if (e && !C.carrier && (f.side === 1 || o.h === undefined)) f.th = Math.atan2(e.y - f.y, e.x - f.x); // las tuyas guardan el rumbo que les diste
    else if (o.h !== undefined) f.th = o.h;
  }
  function moveFleet(f, dt) {
    const C = f.C;
    let spd = C.spd * f.speedMul * (f.order.type === 'follow' ? 2.2 : 1);
    const lag = Math.hypot(f.cx - f.x, f.cy - f.y);
    if (lag > f.rad * 0.6 + 30) spd *= clamp(1 - (lag - f.rad * 0.6 - 30) / 160, 0.2, 1);
    const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy);
    let wantH = f.th;
    if (d > 8) {
      const mh = Math.atan2(dy, dx);
      // en marcha larga mira hacia donde va; cerca de su destino gira a la dirección pedida
      const engaged = f.order.type === 'attack' && d < C.range * 1.3;
      if (d > Math.max(140, f.rad * 2) && !engaged && f.order.type !== 'follow') wantH = mh;
      const off = Math.abs(wrap(mh - f.h));
      const k = off < 0.6 ? 1 : off < 1.7 ? 0.65 : 0.45; // de lado o en reversa va más lento
      const step = Math.min(d, spd * k * dt);
      f.x += (dx / d) * step; f.y += (dy / d) * step;
    }
    f.h = angTo(f.h, wantH, C.turn * dt);
  }
  // las escuadras no se atraviesan: se empujan
  function separate(dt) {
    const L = G.fleets;
    for (let a = 0; a < L.length; a++) {
      const A = L[a]; if (!live(A)) continue;
      for (let b = a + 1; b < L.length; b++) {
        const B = L[b]; if (!live(B)) continue;
        const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 0.01, min = (A.rad + B.rad) * 0.92;
        if (d >= min) continue;
        const push = Math.min(min - d, 120 * dt), ux = dx / d, uy = dy / d;
        const wa = B.C.spd / (A.C.spd + B.C.spd); // el más ágil se hace a un lado
        A.x -= ux * push * (1 - wa); A.y -= uy * push * (1 - wa); B.x += ux * push * wa; B.y += uy * push * wa;
      }
    }
  }

  // ---------- naves ----------
  function moveShips(dt) {
    const P = G.player, pilot = G.mode === 'pilot';
    for (const f of G.fleets) {
      if (f.gone) continue;
      const c = Math.cos(f.h), s = Math.sin(f.h), jit = 4;
      const vmax = f.C.spd * 2.4 + 40;
      let sx = 0, sy = 0, cnt = 0;
      for (let k = 0; k < f.ships.length; k++) {
        const i = f.ships[k];
        if (!S.alive[i]) continue;
        sx += S.x[i]; sy += S.y[i]; cnt++;
        if (P && i === P.idx && pilot && P.alive) continue;
        const p = f.slots[S.slot[i]] || f.slots[0];
        const tx = f.x + p[0] * c - p[1] * s + S.jx[i] * jit, ty = f.y + p[0] * s + p[1] * c + S.jy[i] * jit;
        const dx = tx - S.x[i], dy = ty - S.y[i], dd = Math.hypot(dx, dy);
        let dvx = dx * 1.1, dvy = dy * 1.1; const dv = Math.hypot(dvx, dvy);
        if (dv > vmax) { dvx *= vmax / dv; dvy *= vmax / dv; }
        const a = Math.min(1, 2.6 * dt);
        S.vx[i] += (dvx - S.vx[i]) * a; S.vy[i] += (dvy - S.vy[i]) * a;
        S.x[i] += S.vx[i] * dt; S.y[i] += S.vy[i] * dt;
        const sp = Math.hypot(S.vx[i], S.vy[i]);
        const th = dd > 14 && sp > 10 ? Math.atan2(S.vy[i], S.vx[i]) : f.h;
        S.h[i] = angTo(S.h[i], th, 2.4 * dt);
      }
      if (cnt) { f.cx = sx / cnt; f.cy = sy / cnt; }
    }
  }
  function reslot(f) {
    f.ships = f.ships.filter((i) => S.alive[i]);
    f.alive = f.ships.length;
    if (!f.alive) return;
    const sl = blockSlots(f.alive, f.C.sp);
    f.slots = sl.pts; f.rad = sl.rad;
    // el buque del comandante sigue al centro
    if (f.flag >= 0 && S.alive[f.flag]) {
      let best = 0, bd = 1e9; f.slots.forEach((p, k) => { const d = Math.hypot(p[0], p[1]); if (d < bd) { bd = d; best = k; } });
      const at = f.ships.indexOf(f.flag);
      if (at >= 0 && at !== best) { const tmp = f.ships[best]; f.ships[best] = f.flag; f.ships[at] = tmp; }
    }
    for (let k = 0; k < f.ships.length; k++) S.slot[f.ships[k]] = k;
  }

  // ---------- bajas ----------
  function kill(i, by) {
    if (!S.alive[i]) return;
    const f = G.fleets[S.fleet[i]];
    if (G.player && i === G.player.idx) { Sim.hurtPlayer(3); return; }
    if (S.flag[i] === 1 && f.flagHP > 0) {
      f.flagHP -= 1;
      G.fx && G.fx.boom(S.x[i], S.y[i], S.z[i], 0.7, f.side);
      if (f.flagHP > 0) return;
      killFlag(f);
      return;
    }
    S.alive[i] = 0; f.alive--; G.stats.lost[f.side]++;
    G.fx && G.fx.boom(S.x[i], S.y[i], S.z[i], S.scale[i], f.side);
    if (f.alive <= 0) dead(f);
  }
  Sim.kill = kill;
  function killFlag(f) {
    const i = f.flag;
    S.alive[i] = 0; f.alive--; G.stats.lost[f.side]++; f.flagDead = true;
    G.fx && G.fx.boom(S.x[i], S.y[i], S.z[i], 6, f.side, true);
    G.Audio.sfx('big', 0.8);
    if (f.side === 1) { G.stats.flagKills++; G.msg('¡Cayó el buque insignia enemigo! ' + (f.cmdr || '') + ' ha muerto.', 1, true); }
    else G.msg('Perdimos el buque de ' + f.short + '.', 0, true);
    if (f.alive <= 0) dead(f);
  }
  function dead(f) {
    if (f.gone) return;
    f.gone = true; f.goneT = G.time;
    G.stats.routed[f.side]++;
    G.msg((f.side === 0 ? 'Perdimos a ' : '¡Destruidos los ') + f.short + (f.side === 0 ? '.' : '!'), f.side, true);
  }
  // escoge la nave que recibe el golpe: de las más cercanas al atacante
  function victim(T, ax, ay) {
    let best = -1, bd = 1e18;
    const n = T.ships.length;
    if (!n) return -1;
    for (let t = 0; t < 7; t++) {
      const i = T.ships[(Math.random() * n) | 0];
      if (!S.alive[i]) continue;
      if (S.flag[i] && T.alive / T.n0 > 0.3) continue; // el buque del comandante está cubierto mientras su escuadra aguante
      const d = (S.x[i] - ax) ** 2 + (S.y[i] - ay) ** 2;
      if (d < bd) { bd = d; best = i; }
    }
    if (best < 0) for (const i of T.ships) if (S.alive[i]) return i;
    return best;
  }

  // ---------- combate (10 veces por segundo) ----------
  function inArc(A, T) {
    const ang = Math.abs(wrap(Math.atan2(T.y - A.y, T.x - A.x) - A.h));
    return ang <= A.C.arc ? 1 : ang <= A.C.arc + 0.5 ? 0.4 : 0.12;
  }
  function gap(A, T) { return Math.max(0, Math.hypot(T.x - A.x, T.y - A.y) - T.rad * 0.6 - A.rad * 0.3); }
  Sim.gap = gap;
  function chooseTarget(A) {
    const C = A.C, o = A.order;
    if (o.type === 'attack') { const T = G.fleets[o.fid]; if (T && live(T) && gap(A, T) <= C.range) return T; }
    let best = null, bs = 1e9;
    for (const T of G.fleets) {
      if (T.side === A.side || !live(T)) continue;
      const d = gap(A, T);
      if (d > C.range) continue;
      const sc = d * (1.4 - inArc(A, T)) - (C.beats === T.cls ? 220 : 0);
      if (sc < bs) { bs = sc; best = T; }
    }
    return best;
  }
  // daño previsto de una escuadra a otra (también lo usa la interfaz para explicarlo)
  Sim.predict = (A, T, fromX, fromY) => {
    const ax = fromX === undefined ? A.x : fromX, ay = fromY === undefined ? A.y : fromY;
    const rel = Math.abs(wrap(Math.atan2(ay - T.y, ax - T.x) - T.h));
    return { cls: G.matchup(A.cls, T.cls), face: G.facingMul(rel, A.cls, T.cls), rel };
  };
  function combat(dtc) {
    for (const f of G.fleets) { f.inc.length = 0; f.firing = null; }
    for (const A of G.fleets) {
      if (!live(A)) continue;
      const T = chooseTarget(A);
      if (!T) continue;
      const C = A.C, d = gap(A, T);
      let dmg = A.alive * C.dmg * dtc * inArc(A, T) * (1 - 0.35 * d / C.range);
      if (C.carrier && d < 430) dmg *= 0.35; // demasiado cerca para lanzar cazas
      A.firing = T; A.shooters = A.alive * inArc(A, T);
      T.inc.push({ A, dmg, dir: Math.atan2(A.y - T.y, A.x - T.x), d });
    }
    for (const T of G.fleets) {
      if (!live(T) || !T.inc.length) continue;
      T.lastHit = G.time;
      // fuego cruzado: golpes desde direcciones muy distintas
      let spread = 0;
      for (let a = 0; a < T.inc.length; a++) for (let b = a + 1; b < T.inc.length; b++) spread = Math.max(spread, Math.abs(wrap(T.inc[a].dir - T.inc[b].dir)));
      const cross = spread > 1.3 ? 1.25 : 1;
      if (cross > 1) T.crossT = G.time;
      for (const hit of T.inc) {
        const A = hit.A, rel = Math.abs(wrap(hit.dir - T.h));
        const mul = G.matchup(A.cls, T.cls) * G.facingMul(rel, A.cls, T.cls) * cross;
        if (rel >= 0.95) T.flankT = G.time;
        const k = (hit.dmg * mul) / T.C.tough;
        T.kAcc += k; A.dealt += k;
        if (G.fx) { if (A.C.carrier) G.fx.fighters(A, T, Math.min(14, Math.ceil(A.alive / 8))); else G.fx.volley(A, T, false, Math.min(22, Math.ceil((A.shooters || 30) / 9))); }
        while (T.kAcc >= 1 && T.alive > 0) { T.kAcc -= 1; const v = victim(T, A.x, A.y); if (v >= 0) kill(v, A); else break; }
      }
    }
    exposure(dtc);
  }

  // el buque del jugador recibe fuego si se aleja de su escuadra
  function exposure(dtc) {
    const P = G.player;
    if (!P || !P.alive) return;
    const i = P.idx, px = S.x[i], py = S.y[i], F = P.fleet;
    const covered = F.alive > 8 && Math.hypot(px - F.cx, py - F.cy) < F.rad + 60;
    if (covered) return;
    let dmg = 0;
    for (const A of G.fleets) {
      if (A.side === 0 || !live(A)) continue;
      const dx = px - A.x, dy = py - A.y, d = Math.hypot(dx, dy) - A.rad * 0.4;
      if (d > A.C.range) continue;
      const ang = Math.abs(wrap(Math.atan2(dy, dx) - A.h)), bear = ang < A.C.arc + 0.3 ? 1 : 0.3;
      dmg += A.alive * 0.009 * bear * dtc * (1 - 0.4 * d / A.C.range) * 10;
      if (G.fx && Math.random() < 0.5) G.fx.beamTo(A, px, py, 0);
    }
    if (dmg > 0) { P.exposed = G.time; Sim.hurtPlayer(dmg); }
  }
  Sim.hurtPlayer = (dmg) => {
    const P = G.player;
    if (!P || !P.alive) return;
    P.hp -= dmg; P.lastHit = G.time;
    if (P.hp < 35) G.Audio.sfx('alarm');
    if (P.hp <= 0) {
      P.hp = 0; P.alive = false;
      const i = P.idx, f = P.fleet; S.alive[i] = 0; f.alive--; f.flagDead = true; G.stats.lost[0]++;
      G.fx && G.fx.boom(S.x[i], S.y[i], S.z[i], 8, 0, true); G.Audio.sfx('big', 1);
      G.msg('El ' + P.name + ' ha sido destruido.', 0, true);
      if (f.alive <= 0) dead(f);
    }
  };

  // ---------- IA enemiga ----------
  // grupo: { name, cmdr, script:{x,y,until}, form:[[dx,dy]...] }
  function groupCenter(gname) {
    const L = G.fleets.filter((f) => f.grp === gname && live(f));
    if (!L.length) return null;
    return { x: L.reduce((a, f) => a + f.x, 0) / L.length, y: L.reduce((a, f) => a + f.y, 0) / L.length, list: L };
  }
  function aiThink(f) {
    if (!live(f) || f.passive) return;
    const g = G.groups[f.grp];
    const foes = foesOf(f.side);
    if (!foes.length) return;
    // en marcha: mientras nadie esté cerca, el grupo avanza en formación
    if (g && g.script && g.script.until > G.time) {
      const gc = groupCenter(f.grp);
      const threat = gc && foes.some((e) => Math.hypot(e.x - gc.x, e.y - gc.y) < 1500);
      if (!threat && G.time - f.lastHit > 3) {
        const sc = g.script, dx = sc.x - gc.x, dy = sc.y - gc.y, dl = Math.hypot(dx, dy);
        if (!g.h || dl > 300) g.h = Math.atan2(sc.face ? sc.face[1] - gc.y : dy, sc.face ? sc.face[0] - gc.x : dx);
        const h = g.h, c = Math.cos(h), s = Math.sin(h), off = f.slotOff || [0, 0], step = Math.min(dl, 900);
        const px = gc.x + (dx / (dl || 1)) * step + off[0] * c - off[1] * s, py = gc.y + (dy / (dl || 1)) * step + off[0] * s + off[1] * c;
        Sim.order(f, { type: 'move', x: px, y: py, h });
        return;
      }
    }
    const C = f.C;
    // el comandante no se expone: se queda detrás de los suyos y huye si lo alcanzan
    if (f.king) {
      const mates = G.fleets.filter((o) => o.side === f.side && o !== f && live(o));
      const near = nearestFoe(f, 3000);
      if (!near) return;
      const pool = mates.filter((o) => o.grp === f.grp).length ? mates.filter((o) => o.grp === f.grp) : mates;
      if (!pool.length) { const a = Math.atan2(f.y - near.y, f.x - near.x); Sim.order(f, { type: 'move', x: f.x + Math.cos(a) * 900, y: f.y + Math.sin(a) * 900, h: a + Math.PI }); return; }
      const gx = pool.reduce((s, o) => s + o.x, 0) / pool.length, gy = pool.reduce((s, o) => s + o.y, 0) / pool.length;
      const a = Math.atan2(gy - near.y, gx - near.x);
      const back = Math.hypot(near.x - f.x, near.y - f.y) < 650 ? 1100 : 650;
      Sim.order(f, { type: 'move', x: gx + Math.cos(a) * back, y: gy + Math.sin(a) * back, h: a + Math.PI });
      return;
    }
    // portanaves: si un destructor se le acerca, se aleja
    if (C.carrier) {
      const dd = foes.find((e) => (e.cls === 'dd' || e.cls === 'cr') && Math.hypot(e.x - f.x, e.y - f.y) < 520);
      if (dd) { const a = Math.atan2(f.y - dd.y, f.x - dd.x); Sim.order(f, { type: 'move', x: f.x + Math.cos(a) * 500, y: f.y + Math.sin(a) * 500, h: a + Math.PI }); return; }
    }
    let T = null, bs = 1e9;
    const cur = f.order.type === 'attack' ? G.fleets[f.order.fid] : null;
    for (const e of foes) {
      let sc = Math.hypot(e.x - f.x, e.y - f.y);
      if (sc > 3600) continue;
      if (C.beats === e.cls) sc -= 700;
      if (e.C.beats === f.cls) sc += 650;
      sc -= (1 - e.alive / e.n0) * 300;
      if (G.player && e === G.player.fleet) sc -= f.grp === 'sur' ? 500 : 120;
      if (e === cur) sc -= 300;
      if (sc < bs) { bs = sc; T = e; }
    }
    if (!T) return;
    const want = { type: 'attack', fid: T.id, flank: !!C.flanker };
    if (f.order.type !== 'attack' || f.order.fid !== T.id) Sim.order(f, want);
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
    if (ctl.fire && P.cd <= 0) { P.cd = 0.55; fireGuns(); }
    if (ctl.cannon && P.cannonCd <= 0) { if (P.charge === 0) G.Audio.sfx('charge'); P.charge += dt; if (P.charge >= 1.3) { fireCannon(); P.charge = 0; P.cannonCd = 14; } }
    else if (!ctl.cannon) P.charge = 0;
  };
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
    const P = G.player, i = P.idx, list = inCone(620, 0.12);
    G.Audio.sfx('beam', 1.4);
    const n = Math.min(4, list.length);
    const c = Math.cos(S.h[i]), s = Math.sin(S.h[i]);
    for (let k = 0; k < 6; k++) {
      const tgt = list[k % Math.max(1, n)];
      const tx = tgt ? S.x[tgt[0]] : S.x[i] + c * 540, ty = tgt ? S.y[tgt[0]] : S.y[i] + s * 540, tz = tgt ? S.z[tgt[0]] : S.z[i];
      G.fx && G.fx.beam(S.x[i] + c * 12 + rand(-3, 3), S.y[i] + s * 12 + rand(-3, 3), S.z[i], tx + rand(-3, 3), ty + rand(-3, 3), tz, 2, 0.35);
    }
    for (let k = 0; k < n; k++) {
      const j = list[k][0], f = G.fleets[S.fleet[j]];
      if (S.flag[j] === 1) { f.flagHP -= 1.5; G.fx && G.fx.boom(S.x[j], S.y[j], S.z[j], 1, 1); if (f.flagHP <= 0 && S.alive[j]) killFlag(f); else if (S.alive[j]) G.msg('¡Impacto en el buque insignia enemigo!', 1); continue; }
      kill(j, P.fleet); P.kills++;
    }
  }
  function fireCannon() {
    const P = G.player, i = P.idx, L = 1130, list = inCone(L, 26, true);
    G.Audio.sfx('cannon');
    G.fx && G.fx.cannon(S.x[i], S.y[i], S.z[i], S.h[i], L);
    G.shake = 1;
    let n = 0;
    for (const [j] of list) {
      if (n >= 45) break;
      const f = G.fleets[S.fleet[j]];
      if (S.flag[j] === 1) { f.flagHP -= 7; if (f.flagHP <= 0 && S.alive[j]) killFlag(f); continue; }
      kill(j, P.fleet); n++; P.kills++;
    }
    if (n > 0) G.msg('Cañón principal: ' + G.fmt(n * G.SHIPS_PER) + ' naves enemigas destruidas.', 0);
  }

  // ---------- paso de simulación ----------
  Sim.winAt = 0.75; // fracción del enemigo que hay que destruir
  Sim.step = (dt) => {
    if (G.over) return;
    G.time += dt;
    for (const f of G.fleets) {
      if (f.side !== 1 || f.gone) continue;
      f.aiT -= dt; if (f.aiT <= 0) { f.aiT = 1.1 + Math.random() * 0.5; aiThink(f); }
    }
    for (const f of G.fleets) { if (f.gone) continue; updateGoal(f); moveFleet(f, dt); }
    separate(dt);
    moveShips(dt);
    G.combatAcc += dt;
    while (G.combatAcc >= 0.1) { G.combatAcc -= 0.1; combat(0.1); }
    G.slotAcc += dt;
    if (G.slotAcc > 1.2) { G.slotAcc = 0; for (const f of G.fleets) if (!f.gone && f.ships.length !== f.alive) reslot(f); }
    // fin de la batalla
    const st = G.stats, king = G.kings[1];
    if (G.player && !G.player.alive) G.over = { win: false, why: 'Tu buque insignia fue destruido.' };
    else if (king && king.flagDead) G.over = { win: true, why: 'Derribaste el buque insignia enemigo: sin su comandante, la República se rinde.' };
    else if (st.lost[1] >= st.n0[1] * Sim.winAt || !foesOf(0).length) G.over = { win: true, why: 'Destruiste la mayor parte de la flota enemiga.' };
    else if (st.lost[0] >= st.n0[0] * 0.8 || !foesOf(1).length) G.over = { win: false, why: 'Perdiste la mayor parte de tu flota.' };
    if (G.over) { G.over.t = G.time; G.msg(G.over.win ? '¡Victoria!' : 'Derrota.', G.over.win ? 0 : 1, true); }
  };
})();
