// Super Bible Bros — IA de 9 niveles.
// La IA "ve" el mundo con un retraso (tiempo de reacción), conoce los frames de los
// ataques (los suyos y los del rival) y los usa para anticipar, castigar y combear.
(function () {
  'use strict';
  const { clamp, sign } = H;

  function lv(L) {
    const k = (L - 1) / 8; // 0..1
    const pick = (arr) => arr[L];
    return {
      L,
      react: pick([0, 30, 24, 19, 15, 12, 10, 7, 5, 3]),
      think: pick([0, 16, 12, 9, 7, 5, 4, 3, 2, 1]),
      aggr: 0.15 + k * 0.8,
      block: pick([0, 0.03, 0.08, 0.14, 0.22, 0.3, 0.38, 0.48, 0.58, 0.66]),
      parry: pick([0, 0, 0, 0, 0, 0.02, 0.05, 0.1, 0.16, 0.24]),
      tech: pick([0, 0, 0.05, 0.15, 0.3, 0.45, 0.62, 0.78, 0.9, 0.97]),
      di: pick([0, 0, 0.1, 0.25, 0.4, 0.55, 0.7, 0.82, 0.92, 1]),
      recov: pick([0, 0.4, 0.55, 0.68, 0.78, 0.86, 0.93, 0.99, 1, 1]),
      edge: pick([0, 0, 0, 0.05, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88]),
      combo: pick([0, 0, 0.05, 0.15, 0.3, 0.45, 0.62, 0.78, 0.9, 1]),
      punish: pick([0, 0.05, 0.15, 0.25, 0.4, 0.55, 0.7, 0.82, 0.92, 1]),
      mistake: pick([0, 0.45, 0.32, 0.22, 0.14, 0.09, 0.05, 0.025, 0.01, 0]),
      mash: pick([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]),
      zone: 0.2 + k * 0.5,
      anticip: k >= 0.5,
    };
  }

  // ---------- perfiles de movimientos (cajas de golpe precalculadas) ----------
  const GROUND = ['jab1', 'ftilt', 'utilt', 'dtilt', 'dashatk', 'fsmash', 'usmash', 'dsmash', 'grab', 'nspec', 'sspec', 'dspec', 'uspec'];
  const AIR = ['nair', 'fair', 'bair', 'uair', 'dair', 'sspec', 'uspec', 'nspec', 'dspec'];
  function buildProfile(def) {
    if (def.aiProf) return def.aiProf;
    const prof = {};
    for (const n in def.moves) {
      const m = def.moves[n];
      const fake = { t: 0, mf: 0, mvar: {}, F: 1, M: null, held: {}, app: def.app, def, move: m, chargeT: 0 };
      const boxes = [];
      let first = 999, last = -1, maxD = 0;
      if (m.hits) {
        for (const h of m.hits) {
          for (let fr = h.f[0]; fr <= h.f[1]; fr++) {
            fake.mf = fr;
            let pose;
            try { pose = m.pose ? m.pose(fake, fr) : H.animAt(m.anim || 'punch', fr, m.S, m.E, m.T, {}); } catch (e) { pose = H.pose({}); }
            let w = m.wpn;
            if (typeof w === 'function') w = def.app.wpn;
            const pts = H.fk(pose, def.app, 1, !m.air, w === undefined ? def.app.wpn : w);
            const b = h.b ? pts[h.b] : [0, 0];
            // desplazamiento propio
            let dx = 0, dy = 0;
            if (m.vel) for (let q = 1; q <= fr; q++) for (const v of m.vel) if (q >= v[0] && q <= v[1]) { if (v[2] !== null && v[2] !== undefined) dx += v[2]; if (v[3] !== null && v[3] !== undefined) dy += v[3]; }
            boxes.push({ f: fr, x: b[0] + (h.x || 0) + dx, y: b[1] + (h.y || 0) + dy, r: h.r * (def.app.scale || 1), h });
            first = Math.min(first, fr); last = Math.max(last, fr); maxD = Math.max(maxD, h.d || 0);
          }
        }
      }
      prof[n] = { name: n, m, boxes, S: first === 999 ? m.S : first, E: last < 0 ? m.E : last, T: m.T, iasa: m.iasa || m.T, air: !!m.air, d: maxD, ai: m.ai || null, grab: !!(m.hits && m.hits.some((h) => h.grab)) };
    }
    def.aiProf = prof;
    return prof;
  }

  class CPU {
    constructor(f, L, M) {
      this.f = f; this.M = M; this.L = clamp(L, 1, 9); this.p = lv(this.L);
      this.prof = buildProfile(f.def);
      this.hist = [];
      this.seq = [];
      this.prev = { b: {} };
      this.t = 0;
      this.nextThink = 0;
      this.mode = 'neutral';
      this.goalX = null;
      this.ledgeWait = 0;
      this.shieldHold = 0;
      this.dirHold = 0;
      this.wander = 0;
      this.lastAct = 0;
      this.techDone = false;
      f.cpuCharge = 0;
    }

    // ---------- percepción ----------
    snapshot(o) {
      const hb = o.hurtbox();
      return {
        o, x: o.x, y: o.y, vx: o.vx + o.kbx, vy: o.vy + o.kby, state: o.state, move: o.move, mf: o.mf, F: o.F, ground: !!o.ground,
        dmg: o.damage, hitstun: o.hitstun, tumble: o.tumble, lag: o.lag, sf: o.sf, alive: o.isAlive() && o.state !== 'ko',
        hb: [hb[0] - o.x, hb[1] - o.y, hb[2] - o.x, hb[3] - o.y], intang: o.intang > 0 || o.invinc > 0 || o.moveIntang(), def: o.def,
        shieldHP: o.shieldHP, grav: o.st.grav, fall: o.st.fall, jumps: o.jumps,
      };
    }
    perceive() {
      const M = this.M, f = this.f;
      const snap = M.fighters.filter((o) => o !== f && o.team !== f.team).map((o) => this.snapshot(o));
      this.hist.push(snap);
      if (this.hist.length > 40) this.hist.shift();
      const i = Math.max(0, this.hist.length - 1 - this.p.react);
      this.seen = this.hist[i];
    }
    predict(s, k) {
      if (s.ground && s.state !== 'hitstun') return { x: s.x + s.vx * Math.min(k, 12) * 0.85, y: s.y };
      let x = s.x, y = s.y, vx = s.vx, vy = s.vy;
      for (let i = 0; i < k; i++) { vy = Math.min(s.fall, vy + s.grav); x += vx; y += vy; vx *= 0.985; if (y > 0 && s.y <= 0 && x > this.M.stage.main.x1 && x < this.M.stage.main.x2) { y = 0; vy = 0; } }
      return { x, y };
    }
    lead() { return this.p.anticip ? this.p.react : Math.floor(this.p.react * 0.4); }

    // ---------- salida ----------
    press(out, b) { if (this.prev.b[b]) this.pend = b; else out.b[b] = true; }

    think() {
      const f = this.f, M = this.M;
      this.t++;
      this.perceive();
      const out = { x: 0, y: 0, b: {}, digital: false };
      if (this.pend) { out.b[this.pend] = true; this.pend = null; }
      if (this.seq.length) {
        const s = this.seq[0];
        out.x = s.x || 0; out.y = s.y || 0;
        for (const b in s.b || {}) if (s.b[b]) { if (s.press && this.prev.b[b]) { out.b[b] = false; continue; } out.b[b] = true; }
        if (--s.n <= 0) this.seq.shift();
        this.prev = out;
        return out;
      }
      this.decide(out);
      // asegurar flancos de pulsación
      for (const b in out.b) if (out.b[b] && this.prev.b[b] && this.wantPress && this.wantPress[b]) { out.b[b] = false; this.pend = b; }
      this.wantPress = null;
      this.prev = out;
      return out;
    }
    tap(out, b) { this.wantPress = this.wantPress || {}; this.wantPress[b] = true; out.b[b] = true; this.lastAct = this.t; }

    target() {
      const f = this.f;
      let best = null, bd = 1e9;
      for (const s of this.seen || []) {
        if (!s.alive || s.state === 'respawn') continue;
        const d = Math.abs(s.x - f.x) + Math.abs(s.y - f.y) * 1.3 - s.dmg * 0.05;
        if (d < bd) { bd = d; best = s; }
      }
      return best;
    }
    offstage(x, y) {
      const m = this.M.stage.main;
      return x < m.x1 - 1 || x > m.x2 + 1 || y > 2;
    }

    // ---------- decisión principal ----------
    decide(out) {
      const f = this.f, M = this.M, p = this.p;
      const st = f.state;
      switch (st) {
        case 'hitstun': return this.inHitstun(out);
        case 'grabbed': case 'dizzy': if (H.chance(p.mash)) this.tap(out, H.pick(['attack', 'special', 'jump'])); out.x = (this.t % 6 < 3) ? 1 : -1; return;
        case 'ledge': return this.onLedge(out);
        case 'down': if (f.sf > 18 + H.irand(0, Math.max(1, 40 - p.L * 4))) { const r = Math.random(); if (r < 0.35) out.y = -0.8; else if (r < 0.65) out.x = this.towardCenter() * 0.9; else if (r < 0.85) this.tap(out, 'attack'); else out.y = -0.8; } return;
        case 'respawn': if (f.sf > 50 + (9 - p.L) * 8) out.y = 0.8; return;
        case 'helpless': return this.recover(out, true);
        case 'grabbing': return this.chooseThrow(out);
        case 'attack': return this.duringAttack(out);
        case 'shield': return this.inShield(out);
        case 'airdodge': case 'jumpsquat': case 'land': case 'skid':
          if (!f.ground) out.x = this.offstage(f.x, f.y) ? this.recDir() : 0;
          return;
      }
      if (f.state === 'air' && f.tumble && f.hitstun <= 0) this.techCheck(out);
      // fuera del escenario: recuperarse
      if (!f.ground && this.offstage(f.x, f.y)) return this.recover(out, false);
      const tgt = this.target();
      if (!tgt) { this.idleMove(out); return; }
      // ultra
      if (f.ultraCharged && this.ultraOk(tgt)) {
        const d = sign(tgt.x - f.x) || f.F;
        if (d !== f.F && f.ground) { out.x = d; return; }
        this.tap(out, 'ultra');
        return;
      }
      // ir por la Esfera de Gracia
      if (M.orb && this.orbThink(out)) return;
      // defensa
      const threat = this.threat();
      if (threat && H.chance(p.block * (threat.proj ? 0.8 : 1)) && this.defend(out, threat, tgt)) return;
      // pensar a intervalos (niveles bajos piensan menos seguido)
      if (this.t < this.nextThink) { this.keepMoving(out, tgt); return; }
      this.nextThink = this.t + p.think + (H.chance(0.3) ? H.irand(0, p.think) : 0);
      if (H.chance(p.mistake)) { this.randomAct(out); return; }
      if (f.ground) this.groundThink(out, tgt);
      else this.airThink(out, tgt);
    }

    towardCenter() { return this.f.x < 0 ? 1 : -1; }

    // ---------- defensa ----------
    threat() {
      const f = this.f, M = this.M, p = this.p;
      const my = f.hurtbox();
      const lead = this.lead();
      let best = null;
      for (const s of this.seen || []) {
        if (!s.alive || s.state !== 'attack' || !s.move) continue;
        const prof = buildProfile(s.def)[s.move.name];
        if (!prof || !prof.boxes.length) continue;
        const now = s.mf + lead;
        for (const b of prof.boxes) {
          const k = b.f - now;
          if (k < -1 || k > 14) continue;
          const pp = this.predict(s, Math.max(0, k + lead));
          const bx = pp.x + b.x * s.F, by = pp.y + b.y;
          if (H.circRect(bx, by, b.r + 1.2, my[0], my[1], my[2], my[3])) {
            if (!best || k < best.k) best = { k: Math.max(0, k), s, grab: prof.grab, d: b.h.d, prof };
          }
        }
      }
      for (const q of M.projs) {
        if (q.dead || !q.hit || q.owner === f || (q.owner && q.owner.team === f.team)) continue;
        for (let k = 0; k <= 14; k += 2) {
          const x = q.x + q.vx * k, y = q.y + q.vy * k;
          if (H.circRect(x, y, q.r + 1, my[0], my[1], my[2], my[3])) { if (!best || k < best.k) best = { k, proj: q }; break; }
        }
      }
      return best;
    }
    defend(out, th, tgt) {
      const f = this.f, p = this.p;
      const mv = this.prof;
      if (f.ground) {
        if (th.grab) {
          if (th.k <= 6) { if (H.chance(0.5)) { out.y = 0.9; this.tap(out, 'shield'); this.seq = [{ n: 1, y: 0.9, b: { shield: true } }]; } else { this.tap(out, 'jump'); } return true; }
          return false;
        }
        // contraataque
        if (mv.dspec && mv.dspec.m.counter && !th.proj && th.k >= mv.dspec.m.counter[0] - 1 && th.k <= mv.dspec.m.counter[0] + 4 && H.chance(0.35 + p.L * 0.04)) { out.y = 0.6; this.tap(out, 'special'); return true; }
        // reflejar proyectiles
        if (th.proj && mv.dspec && mv.dspec.m.reflect && th.k >= 3 && th.k <= 10 && H.chance(0.5)) { out.y = 0.6; this.tap(out, 'special'); return true; }
        if (th.proj && mv.sspec && mv.sspec.m.reflect && th.k >= 4 && th.k <= 10 && H.chance(0.5)) { out.x = sign(th.proj.x - f.x) * 0.6; this.tap(out, 'special'); return true; }
        const parryWant = H.chance(p.parry);
        if (parryWant ? th.k <= 4 : th.k <= 9) {
          const r = Math.random();
          if (r < 0.72 || th.proj) { this.tap(out, 'shield'); this.shieldHold = 6 + H.irand(0, 10); return true; }
          if (r < 0.86) { this.tap(out, 'shield'); this.seq = [{ n: 1, y: 0.9, b: { shield: true } }]; return true; }
          // rodar lejos
          const away = -sign(th.s.x - f.x) || -f.F;
          this.tap(out, 'shield'); this.seq = [{ n: 1, x: away, b: { shield: true } }];
          return true;
        }
        return false;
      }
      // en el aire: esquiva aérea con buen tiempo, o alejarse
      if (th.k <= 5 && !f.airdodged && H.chance(0.75)) {
        out.x = th.proj ? 0 : -sign((th.s ? th.s.x : th.proj.x) - f.x) * 0.0;
        this.tap(out, 'shield');
        return true;
      }
      out.x = -sign((th.s ? th.s.x : th.proj.x) - f.x);
      return false;
    }
    inShield(out) {
      const f = this.f, p = this.p;
      const th = this.threat();
      const tgt = this.target();
      if (this.shieldHold > 0) this.shieldHold--;
      if ((th && th.k <= 12) || this.shieldHold > 0) { out.b.shield = true; return; }
      // fuera del escudo: castigo
      if (tgt && H.chance(p.punish)) {
        const dx = tgt.x - f.x, ad = Math.abs(dx);
        const endlag = tgt.state === 'attack' && tgt.move ? tgt.move.T - (tgt.mf + this.lead()) : 0;
        if (endlag > 6 && ad < 10 && Math.abs(tgt.y - f.y) < 8) { this.tap(out, 'grab'); return; }
        if (endlag > 8 && ad < 18) {
          const up = this.prof.uspec && this.prof.uspec.boxes.length && tgt.y < f.y + 2;
          if (up && H.chance(0.4)) { out.y = -0.6; this.tap(out, 'special'); return; }
          this.tap(out, 'jump');
          this.seq = [{ n: 2, b: { jump: true } }];
          this.mode = 'oos';
          return;
        }
      }
      out.b.shield = false;
    }

    // ---------- en hitstun ----------
    inHitstun(out) {
      const f = this.f, p = this.p;
      if (f.freeze > 0 && f.pendLaunch && H.chance(p.di)) {
        const L = f.pendLaunch;
        const cx = -f.x, cy = -40 - f.y;
        const p1 = [-L.ly, L.lx], p2 = [L.ly, -L.lx];
        const d1 = p1[0] * cx + p1[1] * cy, d2 = p2[0] * cx + p2[1] * cy;
        const pp = d1 > d2 ? p1 : p2;
        // DI de supervivencia sólo si el golpe es fuerte
        if (L.spd > 2) { out.x = pp[0]; out.y = pp[1]; } else { out.x = -sign(L.lx); }
        this.techDone = false;
        return;
      }
      if (!f.ground) {
        out.x = this.offstage(f.x, f.y) ? this.towardCenter() * 0.6 : 0;
        this.techCheck(out);
      }
    }
    techCheck(out) {
      const f = this.f;
      if (this.techDone) return;
      const vy = f.vy + f.kby;
      if (vy <= 0) return;
      const fy = f.y + vy * 5;
      const g = H.groundBelow(this.M, f.x, f.y);
      if (g && fy >= g.y - 1) {
        this.techDone = true;
        if (H.chance(this.p.tech)) { this.tap(out, 'shield'); if (H.chance(0.5)) out.x = this.towardCenter(); }
      }
    }

    // ---------- orilla ----------
    onLedge(out) {
      const f = this.f, p = this.p;
      if (f.sf === 1) this.ledgeWait = H.irand(2, 6 + (9 - p.L) * 5);
      if (f.sf < 7 + this.ledgeWait) return;
      const L = f.ledge;
      const tgt = this.target();
      const near = tgt && Math.abs(tgt.x - L.x) < 24 && Math.abs(tgt.y) < 15;
      const r = Math.random();
      const inward = -L.side;
      if (near && p.L >= 5) {
        if (r < 0.35) { this.tap(out, 'jump'); out.x = inward; return; }
        if (r < 0.6) { this.tap(out, 'shield'); return; }
        if (r < 0.8) { this.tap(out, 'attack'); return; }
        out.x = inward; return;
      }
      if (r < 0.55) { out.x = inward; return; }
      if (r < 0.75) { this.tap(out, 'jump'); out.x = inward; return; }
      if (r < 0.9) { this.tap(out, 'shield'); return; }
      this.tap(out, 'attack');
    }

    // ---------- recuperación ----------
    recover(out, helpless) {
      const f = this.f, M = this.M, p = this.p, m = M.stage.main;
      const side = f.x < (m.x1 + m.x2) / 2 ? -1 : 1;
      const lx = side < 0 ? m.x1 : m.x2;
      const dist = (f.x - lx) * side; // >0 = fuera
      out.x = this.recDir();
      if (helpless) return;
      // mala recuperación en niveles bajos
      if (this.recovFail === undefined) this.recovFail = !H.chance(p.recov);
      if (this.recovFail && f.y > 30) { out.x = H.chance(0.5) ? side : 0; return; }
      const up = this.prof.uspec && this.prof.uspec.ai ? this.prof.uspec.ai : { up: 50, side: 15 };
      const below = f.y; // >0 = debajo de la orilla
      const falling = f.vy > -0.3;
      // salto doble
      if (f.jumps > 0 && falling && (below > -6 || dist > up.side + 22)) {
        if (below > -12 + (9 - p.L) * 2 || dist > up.side + 30) { this.tap(out, 'jump'); return; }
      }
      // especial lateral para recuperar distancia
      if (dist > up.side + 12 && below < 25 && this.prof.sspec && this.prof.sspec.ai && this.prof.sspec.ai.kind === 'dash' && !f.used.sspec) {
        out.x = -side; this.tap(out, 'special'); return;
      }
      // especial hacia arriba
      const canReach = below < up.up * 0.85 && dist < up.side + 18;
      if ((f.jumps === 0 || below > up.up * 0.35) && falling && (canReach || below > up.up * 0.7)) {
        const under = dist < 4 && below > 4;
        if (up.teleport) { out.x = under ? side * 0.5 : -side * 0.8; out.y = -0.8; }
        else { out.x = under ? side * 0.4 : -side * 0.7; out.y = -0.65; }
        this.tap(out, 'special');
        this.recovFail = undefined;
        return;
      }
      // esquiva aérea hacia el escenario si queda cerca
      if (f.jumps === 0 && dist < 18 && below < 14 && below > -4 && !f.airdodged && f.state === 'air' && falling && H.chance(0.3)) {
        out.x = -side; out.y = -0.7; this.tap(out, 'shield');
      }
    }

    // Dirección horizontal al recuperarse: nunca meterse debajo del escenario
    recDir() {
      const f = this.f, m = this.M.stage.main;
      const side = f.x < (m.x1 + m.x2) / 2 ? -1 : 1;
      const lx = side < 0 ? m.x1 : m.x2;
      const dist = (f.x - lx) * side;
      const below = f.y - (m.y || 0);
      if (below > 2 && dist < 6 + Math.max(0, f.vy) * 2) return side;
      if (below > 2 && dist < 12 && f.vy > 0.5) return 0;
      return -side;
    }
    // ---------- durante un ataque ----------
    duringAttack(out) {
      const f = this.f, m = f.move;
      if (!f.ground) {
        if (this.offstage(f.x, f.y)) out.x = this.recDir();
        else if (this.drift !== undefined) out.x = this.drift;
        if (this.ffAfter && f.vy > 0 && m.air) { out.y = 1; this.ffAfter = false; }
      }
      if (f.mf >= (m.iasa || m.T) - 1) this.nextThink = 0;
    }
    chooseThrow(out) {
      const f = this.f, M = this.M;
      if (f.sf < 6 + (9 - this.p.L)) { if (f.sf % 8 === 3 && H.chance(0.3)) this.tap(out, 'attack'); return; }
      const v = f.grabbed;
      if (!v) return;
      const m = M.stage.main;
      const towardEdge = f.x < 0 ? -1 : 1;
      const killPct = 120 - (v.st.weight - 100) * 0.8;
      if (v.damage > killPct) { out.y = -0.9; return; }
      if (v.damage > killPct - 30 && Math.abs(f.x - (towardEdge < 0 ? m.x1 : m.x2)) < 50) { out.x = towardEdge; return; }
      if (v.damage < 60 && this.p.combo > 0.3) { out.y = H.chance(0.5) ? 0.9 : -0.9; return; }
      out.x = towardEdge;
    }

    // ---------- en el suelo ----------
    groundThink(out, tgt) {
      const f = this.f, M = this.M, p = this.p;
      const lead = this.lead();
      const dx = tgt.x - f.x, ad = Math.abs(dx), dy = tgt.y - f.y;
      this.drift = undefined;
      // 1) castigo / combo
      const vuln = this.vulnerable(tgt);
      if (vuln > 0 && H.chance(vuln > 30 ? 1 : p.punish)) {
        const mv = this.bestMove(tgt, true, vuln);
        if (mv) return this.exec(out, mv, tgt);
      }
      // 2) combos: objetivo en hitstun en el aire
      if (tgt.state === 'hitstun' && !tgt.ground && H.chance(p.combo)) {
        const k = 6;
        const pp = this.predict(tgt, k + lead);
        if (pp.y < f.y - 6 && Math.abs(pp.x - f.x) < 40) {
          const mv = this.bestMove(tgt, false, tgt.hitstun);
          if (mv && mv.name !== 'grab') return this.exec(out, mv, tgt);
          // saltar para seguir
          this.jumpTo(out, pp, tgt);
          return;
        }
      }
      // 3) edgeguard
      if (this.offstage(tgt.x, tgt.y) && !tgt.ground && H.chance(p.edge)) return this.edgeguard(out, tgt);
      // 4) escudo del rival: agarrar
      if (tgt.state === 'shield' && ad < 11 && Math.abs(dy) < 6 && H.chance(0.3 + p.L * 0.07)) { out.x = sign(dx) * 0.3; this.tap(out, 'grab'); return; }
      // 5) ataque directo si hay oportunidad
      if (H.chance(p.aggr)) {
        const mv = this.bestMove(tgt, true, 0);
        if (mv && mv.score > 3) return this.exec(out, mv, tgt);
      }
      // 6) proyectiles a distancia
      if (ad > 30 && H.chance(p.zone * 0.5)) {
        for (const n of ['nspec', 'sspec', 'dspec']) {
          const pr = this.prof[n];
          if (pr && pr.ai && pr.ai.kind === 'proj' && ad >= pr.ai.range[0] && ad <= pr.ai.range[1] && dy >= pr.ai.dy[0] - 6 && dy <= pr.ai.dy[1] + 6) {
            out.x = sign(dx) * (n === 'sspec' ? 0.6 : 0.3);
            if (n === 'dspec') { out.x = 0; out.y = 0.6; if (sign(dx) !== f.F) { this.seq = [{ n: 1, x: sign(dx) * 0.4 }]; return; } }
            if (n === 'nspec' && sign(dx) !== f.F) { this.seq = [{ n: 1, x: sign(dx) * 0.4 }, { n: 1, b: { special: true } }]; return; }
            this.tap(out, 'special');
            if (pr.ai.charge) f.cpuHold = H.irand(0, pr.ai.charge * (ad / pr.ai.range[1]) * 1.4);
            return;
          }
        }
      }
      // 6b) trampas / construcciones (sello, pluma, fuente, bloque…): de vez en cuando, cerca del rival
      {
        const pr = this.prof.dspec;
        if (pr && pr.ai && pr.ai.kind === 'trap' && f.ground && ad >= pr.ai.range[0] && ad <= pr.ai.range[1] + 24 && Math.abs(dy) < 14 && H.chance(0.04 + p.zone * 0.06)) {
          if (sign(dx) !== f.F) { this.seq = [{ n: 1, x: sign(dx) * 0.4 }]; return; }
          out.x = 0; out.y = 0.6; this.tap(out, 'special'); return;
        }
      }
      // 7) plataformas: objetivo arriba
      if (dy < -18 && ad < 50 && H.chance(0.6)) { this.jumpTo(out, { x: tgt.x, y: tgt.y }, tgt, true); return; }
      if (dy > 18 && f.ground && f.ground.soft && ad < 40) { out.y = 1; return; }
      // 8) aproximación aérea
      if (ad < 38 && ad > 12 && Math.abs(dy) < 10 && H.chance(p.aggr * 0.5) && p.L >= 3) {
        this.seq = [{ n: 1, x: sign(dx), b: { jump: true } }, { n: 2, x: sign(dx) }];
        this.drift = sign(dx);
        return;
      }
      this.approach(out, tgt);
    }
    keepMoving(out, tgt) {
      const f = this.f;
      if (f.ground) {
        if (this.goalX !== null) {
          const d = this.goalX - f.x;
          if (Math.abs(d) > 3) out.x = sign(d) * (Math.abs(d) > 12 ? 1 : 0.5);
        }
        this.safeEdge(out);
      } else this.airThink(out, tgt, true);
    }
    safeEdge(out) {
      const f = this.f, m = this.M.stage.main;
      if (!f.ground || !f.ground.main) return;
      if ((f.x < m.x1 + 8 && out.x < 0) || (f.x > m.x2 - 8 && out.x > 0)) out.x = 0;
    }
    approach(out, tgt) {
      const f = this.f, p = this.p;
      const dx = tgt.x - f.x, ad = Math.abs(dx);
      // distancia ideal: un poco dentro del alcance de su ataque rápido
      const want = p.L >= 6 ? 11 + Math.sin(this.t * 0.07) * 5 : 9;
      if (ad > want + 3) { out.x = sign(dx) * (ad > 30 ? 1 : 0.55); this.goalX = tgt.x - sign(dx) * want; }
      else if (ad < want - 5 && p.L >= 5) { out.x = -sign(dx) * 0.55; }
      else if (p.L >= 7 && H.chance(0.15)) { out.x = (H.chance(0.5) ? 1 : -1); } // baile de dash
      else if (sign(dx) !== f.F) out.x = sign(dx) * 0.45;
      this.safeEdge(out);
    }
    idleMove(out) {
      const f = this.f;
      if (!f.ground && this.offstage(f.x, f.y)) return this.recover(out, false);
      if (Math.abs(f.x) > 30) out.x = -sign(f.x) * 0.5;
    }
    randomAct(out) {
      const f = this.f;
      const r = Math.random();
      if (r < 0.3) out.x = H.chance(0.5) ? 1 : -1;
      else if (r < 0.45) this.tap(out, 'jump');
      else if (r < 0.6) this.tap(out, 'shield');
      else if (r < 0.8) this.tap(out, 'attack');
      else { out.x = H.chance(0.5) ? 0.6 : -0.6; }
      this.safeEdge(out);
      void f;
    }
    jumpTo(out, pp, tgt, full) {
      const f = this.f;
      const dx = pp.x - f.x;
      const hgt = f.y - pp.y;
      const fullHop = full || hgt > 16;
      this.seq = [{ n: fullHop ? 5 : 1, x: sign(dx) * (Math.abs(dx) > 6 ? 1 : 0.3), b: { jump: true } }];
      if (!fullHop) this.seq.push({ n: 2, x: sign(dx) });
      this.drift = sign(dx);
    }

    // ---------- en el aire ----------
    airThink(out, tgt, cont) {
      const f = this.f, p = this.p, M = this.M;
      if (this.offstage(f.x, f.y)) return this.recover(out, false);
      const dx = tgt.x - f.x;
      const mv = cont && !H.chance(p.aggr) ? null : this.bestMove(tgt, false, tgt.state === 'hitstun' ? tgt.hitstun : 0);
      if (mv && mv.score > 2) return this.exec(out, mv, tgt);
      // derivar hacia el objetivo (o lejos si es peligroso)
      out.x = Math.abs(dx) > 4 ? sign(dx) : 0;
      if (this.mode === 'oos') { this.mode = 'neutral'; }
      // caer rápido para aterrizar si no hay nada que hacer
      if (f.vy > 0.2 && !f.ff && H.chance(0.25 + p.L * 0.05) && tgt.y >= f.y - 4) { out.y = 1; }
      // saltar de nuevo para alcanzar
      if (f.jumps > 0 && tgt.y < f.y - 14 && f.vy > -0.5 && Math.abs(dx) < 30 && H.chance(0.2)) this.tap(out, 'jump');
      const m = M.stage.main;
      if (f.x < m.x1 + 2 && out.x < 0 && !(this.edgeMode > this.t)) out.x = 0.5;
      if (f.x > m.x2 - 2 && out.x > 0 && !(this.edgeMode > this.t)) out.x = -0.5;
    }
    edgeguard(out, tgt) {
      const f = this.f, M = this.M, m = M.stage.main, p = this.p;
      const side = tgt.x < 0 ? -1 : 1;
      const lx = side < 0 ? m.x1 : m.x2;
      // ir a la orilla
      const goal = lx - side * 6;
      if (Math.abs(f.x - goal) > 4) { out.x = sign(goal - f.x); return; }
      const dx = tgt.x - f.x, ad = Math.abs(dx), dy = tgt.y - f.y;
      // proyectil hacia el que se recupera
      for (const n of ['nspec', 'sspec']) {
        const pr = this.prof[n];
        if (pr && pr.ai && pr.ai.kind === 'proj' && ad < pr.ai.range[1] && dy > -20 && dy < 25 && H.chance(0.4)) {
          if (sign(dx) !== f.F) { out.x = sign(dx) * 0.4; return; }
          this.tap(out, 'special'); return;
        }
      }
      // saltar a golpear si es seguro volver
      if (p.L >= 6 && ad < 40 && dy < 10 && dy > -40 && f.jumps > 0 && H.chance(0.5)) {
        this.edgeMode = this.t + 40;
        this.seq = [{ n: 1, x: sign(dx), b: { jump: true } }, { n: 6, x: sign(dx) }];
        this.drift = sign(dx);
        return;
      }
      // esperar y golpear cuando suba
      if (ad < 16 && dy < 0 && dy > -18) {
        const mv = this.bestMove(tgt, true, 0);
        if (mv) return this.exec(out, mv, tgt);
      }
    }

    // ---------- vulnerabilidad del rival (frames para castigar) ----------
    vulnerable(s) {
      const lead = this.lead();
      if (s.state === 'attack' && s.move) {
        const m = s.move;
        const left = m.T - (s.mf + lead);
        const active = buildProfile(s.def)[m.name];
        const stillHit = active && active.boxes.some((b) => b.f >= s.mf + lead);
        if (!stillHit && left > 4) return left;
        return 0;
      }
      if (s.state === 'land') return Math.max(0, s.lag - s.sf - lead);
      if (s.state === 'down') return 20;
      if (s.state === 'dizzy') return 90;
      if (s.state === 'hitstun' && s.ground) return Math.max(0, s.hitstun - lead);
      if (s.state === 'helpless' && !this.offstage(s.x, s.y)) return 12;
      return 0;
    }

    // ---------- elegir el mejor movimiento ----------
    bestMove(tgt, ground, window) {
      const f = this.f, p = this.p, lead = this.lead();
      const list = ground ? GROUND : AIR;
      let best = null;
      const fy = f.y, fx = f.x;
      for (const n of list) {
        const pr = this.prof[n];
        if (!pr || !pr.boxes.length) continue;
        if (!ground && !pr.air && !(n === 'sspec' || n === 'uspec' || n === 'nspec' || n === 'dspec')) continue;
        if (ground && pr.air) continue;
        if (pr.ai && (pr.ai.kind === 'recover' || pr.ai.kind === 'counter' || pr.ai.kind === 'reflect') && n !== 'uspec') continue;
        if (n === 'uspec' && (!ground ? true : this.offstage(fx, fy))) continue;
        if (n === 'uspec' && p.L < 5) continue;
        if (pr.m.once && f.used[n] && !f.ground) continue;
        if (window && window > 0 && pr.S > window + 2) continue;
        // ¿qué dirección? los movimientos laterales pueden girar
        const canTurn = ground ? ['ftilt', 'fsmash', 'sspec', 'dashatk'].includes(n) : n === 'sspec';
        const dirs = canTurn ? [sign(tgt.x - fx) || f.F] : [f.F];
        if (!ground && n === 'bair') dirs[0] = f.F;
        for (const F of dirs) {
          let hitF = -1;
          for (const b of pr.boxes) {
            const k = b.f;
            let mx = fx + (b.x) * F, my = fy + b.y;
            if (!ground) { mx += f.vx * k; let vy = f.vy, y = 0; for (let i = 0; i < k; i++) { vy = Math.min(f.st.fall, vy + f.st.grav); y += vy; } my += y; }
            else if (n === 'dashatk' || n === 'dashgrab') mx += f.vx * Math.min(k, 6) * 0.5;
            const pp = this.predict(tgt, k + lead);
            const hb = tgt.hb;
            const err = (9 - p.L) * 0.35;
            if (H.circRect(mx, my, b.r - err * 0.3, pp.x + hb[0], pp.y + hb[1], pp.x + hb[2], pp.y + hb[3])) { hitF = k; break; }
          }
          if (hitF < 0) continue;
          // puntaje
          let score = (pr.d || 4) * 0.9 - pr.S * 0.25;
          const h = pr.boxes[0].h;
          if (pr.grab) score = tgt.state === 'shield' ? 14 : 6;
          const ko = !pr.grab && this.koSim(tgt, h);
          if (ko) score += 40;
          const endlag = pr.T - pr.E;
          const risky = !window && tgt.state !== 'hitstun';
          if (risky) score -= endlag * (0.08 + p.L * 0.015);
          if (n.endsWith('smash') && risky && !ko) score -= 6;
          if (tgt.dmg < 60 && (n === 'utilt' || n === 'uair' || n === 'dthrow' || n === 'nair') && p.combo > 0.4) score += 4;
          if (pr.ai && pr.ai.stun) score += 5;
          if (tgt.intang) score -= 30;
          if (!best || score > best.score) best = { name: n, pr, score, F, k: hitF, ko };
        }
      }
      return best;
    }
    koSim(tgt, h) {
      if (!h || h.stun) return false;
      const o = tgt.o;
      const kb = H.calcKB(tgt.dmg + h.d, h.d, o.st.weight, h.kg === undefined ? 100 : h.kg, h.bk || 0, h.fk);
      let a = h.a === undefined ? 361 : h.a;
      if (a === 361) a = 42;
      const dir = sign(tgt.x - this.f.x) || 1;
      const r = a * H.D2R;
      const save = o.pendLaunch;
      o.pendLaunch = { lx: Math.cos(r) * dir, ly: -Math.sin(r), spd: kb * H.LAUNCH };
      const res = this.M.willKO(o, {});
      o.pendLaunch = save;
      return res;
    }

    exec(out, mv, tgt) {
      const f = this.f, n = mv.name;
      const F = mv.F;
      this.lastAct = this.t;
      this.drift = undefined;
      // fuera del escenario, sólo atacar si todavía es seguro volver
      if (!f.ground && this.offstage(f.x, f.y)) {
        const m = this.M.stage.main;
        const dist = f.x < 0 ? m.x1 - f.x : f.x - m.x2;
        const upR = (this.prof.uspec && this.prof.uspec.ai && this.prof.uspec.ai.up) || 50;
        const budget = upR * 0.7 + (f.jumps > 0 ? 35 : 0);
        if (f.y > budget * 0.45 || dist > 55 + (f.jumps > 0 ? 25 : 0) || (f.jumps === 0 && f.y > 0)) return this.recover(out, false);
      }
      if (f.ground) {
        switch (n) {
          case 'jab1': out.x = 0; this.tap(out, 'attack'); if (this.p.L >= 4) this.seq = [{ n: 6 }, { n: 1, b: { attack: true }, press: true }, { n: 6 }, { n: 1, b: { attack: true }, press: true }]; return;
          case 'ftilt': out.x = F * 0.6; this.tap(out, 'attack'); return;
          case 'utilt': out.y = -0.6; this.tap(out, 'attack'); return;
          case 'dtilt': out.y = 0.6; this.tap(out, 'attack'); return;
          case 'dashatk': out.x = F; if (f.state !== 'run') { this.seq = [{ n: 12, x: F }, { n: 1, x: F, b: { attack: true }, press: true }]; return; } this.tap(out, 'attack'); return;
          case 'fsmash': out.x = F * 0.8; this.tap(out, 'strong'); f.cpuCharge = this.chargeFor(tgt); return;
          case 'usmash': out.y = -0.6; this.tap(out, 'strong'); f.cpuCharge = this.chargeFor(tgt); return;
          case 'dsmash': out.y = 0.8; this.tap(out, 'strong'); f.cpuCharge = this.chargeFor(tgt); return;
          case 'grab': this.tap(out, 'grab'); return;
          case 'nspec': this.tap(out, 'special'); return;
          case 'sspec': out.x = F * 0.8; this.tap(out, 'special'); return;
          case 'dspec': out.y = 0.6; this.tap(out, 'special'); return;
          case 'uspec': out.y = -0.6; this.tap(out, 'special'); return;
        }
      } else {
        const rel = { nair: [0, 0], fair: [f.F * 0.6, 0], bair: [-f.F * 0.6, 0], uair: [0, -0.6], dair: [0, 0.6] }[n];
        if (rel) { out.x = rel[0]; out.y = rel[1]; this.tap(out, 'attack'); this.drift = sign(tgt.x - f.x); this.ffAfter = this.p.L >= 6; return; }
        if (n === 'sspec') { out.x = F * 0.8; this.tap(out, 'special'); return; }
        if (n === 'nspec') { this.tap(out, 'special'); return; }
        if (n === 'dspec') { out.y = 0.6; this.tap(out, 'special'); return; }
        if (n === 'uspec') { out.y = -0.6; this.tap(out, 'special'); return; }
      }
    }
    chargeFor(tgt) {
      const v = this.vulnerable(tgt);
      if (tgt.state === 'dizzy') return 50;
      return v > 30 ? Math.min(40, v - 20) : 0;
    }
    ultraOk(tgt) {
      const f = this.f, u = f.def.ultra;
      if (!u || tgt.intang || tgt.state === 'respawn' || tgt.state === 'ledge') return false;
      const lead = this.lead();
      const px = tgt.x + tgt.vx * Math.min(8, lead + 4);
      const dx = px - f.x, dy = tgt.y - f.y;
      // la embestida avanza ~40 unidades: hay que tenerlo enfrente y cerca
      return Math.abs(dy) < 10 && Math.abs(dx) < 30 + this.p.L * 1.2 && Math.abs(dx) > 1;
    }
    orbThink(out) {
      const f = this.f, M = this.M, o = M.orb, p = this.p;
      if (this.orbBusy === undefined || this.t > this.orbBusy) { this.orbWant = H.chance(0.25 + p.aggr * 0.6); this.orbBusy = this.t + 40; }
      if (!this.orbWant || f.ultraCharged) return false;
      const dx = o.x - f.x, dy = o.y - (f.y - 7);
      if (Math.abs(dx) > 140) return false;
      if (Math.abs(dx) < 8 && Math.abs(dy) < 9) {
        if (f.ground) {
          if (sign(dx) !== f.F && Math.abs(dx) > 1.5) { out.x = sign(dx); return true; }
          if (dy < -4) out.y = -0.6;
          this.tap(out, 'attack');
        } else {
          if (dy < -4) out.y = -0.8; else if (dy > 4) out.y = 0.8; else out.x = Math.abs(dx) > 1 ? sign(dx) * 0.8 : 0;
          this.tap(out, 'attack');
        }
        return true;
      }
      out.x = Math.abs(dx) > 3 ? sign(dx) : 0;
      if (f.ground && dy < -10 && Math.abs(dx) < 34) { this.tap(out, 'jump'); }
      else if (!f.ground && dy < -7 && f.jumps > 0 && f.vy > -0.4 && Math.abs(dx) < 26) this.tap(out, 'jump');
      return true;
    }
  }
  H.CPU = CPU;
  H.aiProfile = buildProfile;
})();
