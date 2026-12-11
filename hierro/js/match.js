// Super Bible Bros — el combate: bucle, golpes, KO, cámara, ultras y HUD.
(function () {
  'use strict';
  const { clamp, sign } = H;
  const TAU = Math.PI * 2;

  class Match {
    constructor(cfg) {
      this.cfg = cfg;
      this.stage = cfg.stage;
      H.resetStage(this.stage);
      this.training = !!cfg.training;
      this.ultraMode = cfg.ultraMode || (cfg.meter === false ? 'off' : 'orb');
      this.meterOn = this.ultraMode === 'meter';
      this.orb = null;
      this.orbT = 540 + H.irand(0, 360);
      this.frame = 0;
      this.koLog = [];
      this.fx = new H.FX();
      this.projs = [];
      this.phase = 'intro';
      this.phaseT = 0;
      this.slow = 0;
      this.shakeT = 0; this.shakeA = 0;
      this.ultra = null;
      this.paused = false;
      this.pauseSel = 0;
      this.koOrder = [];
      this.combo = { n: 0, dmg: 0, t: 0, show: 0, best: 0 };
      H.Input.kb2Active = cfg.players.some((p) => p.dev === 'kb2');
      const sp = this.stage.spawns;
      this.fighters = cfg.players.map((p, i) => {
        const f = new H.Fighter(p.def, { port: p.port !== undefined ? p.port : i, cpu: p.cpu, dev: p.dev, stocks: this.training ? 99 : p.stocks || cfg.stocks || 3, app: p.app, dmgMul: p.dmgMul, kbTake: p.kbTake });
        f.team = p.team !== undefined ? p.team : i;
        f.label = p.label;
        f.dummy = p.dummy;
        const x = p.x !== undefined ? p.x : sp[i % sp.length];
        f.spawn(x, -6, x < 0 ? 1 : -1);
        f.M = this;
        return f;
      });
      this.ai = this.fighters.map((f) => (f.cpu && H.CPU ? new H.CPU(f, f.cpu, this) : null));
      // refuerzos (modo historia): entran a mitad del combate
      this.pending = [];
      if (cfg.players.some((p) => p.joinAt)) {
        const pairs = this.fighters.map((f, i) => [f, this.ai[i], cfg.players[i]]);
        this.pending = pairs.filter((q) => q[2].joinAt).map((q) => ({ f: q[0], ai: q[1], at: q[2].joinAt, text: q[2].joinText }));
        const keep = pairs.filter((q) => !q[2].joinAt);
        this.fighters = keep.map((q) => q[0]); this.ai = keep.map((q) => q[1]);
      }
      this.timeLeft = cfg.time ? cfg.time * 3600 : 0;
      const c0 = this.camTarget(true);
      this.cam = { x: c0.x, y: c0.y, z: c0.z };
      H.Audio.music(this.stage.music);
    }

    // ---------- bucle ----------
    update() {
      const nav = H.Input.nav();
      if (this.phase !== 'done' && this.phase !== 'end' && (nav.start || H.Input.keys.Escape && !this.escHeld || this.anyPadStart())) {
        if (!this.paused) { this.paused = true; this.pauseSel = 0; H.Audio.sfx('menu'); this.escHeld = true; return; }
      }
      this.escHeld = !!H.Input.keys.Escape;
      if (this.paused) return this.updatePause(nav);
      this.frame++;
      this.phaseT++;
      if (this.slow > 0) { this.slow--; if (this.slow % 3) { this.fx.update(); this.updateCam(); return; } }
      if (this.ultra) { this.updateUltra(); this.fx.update(); this.updateCam(); return; }
      // víctimas atrapadas por una embestida que no llegó a la escena
      for (const f of this.fighters) if (f.state === 'locked' && !this.fighters.some((o) => o.state === 'attack' && o.mname === 'ultraStrike' && o.ultraVictims.includes(f))) { f.ultraLock = false; f.setState(f.ground ? 'idle' : 'air'); }
      if (this.phase === 'intro') {
        if (this.phaseT === 1 || this.phaseT === 50 || this.phaseT === 100) H.Audio.sfx('count');
        if (this.phaseT === 150) { this.phase = 'play'; this.phaseT = 0; H.Audio.sfx('go'); }
      }
      if (this.phase === 'play' && this.timeLeft > 0) {
        this.timeLeft--;
        if (this.timeLeft === 0) return this.endMatch();
      }
      const play = this.phase === 'play';
      if (play && this.pending.length) for (let i = this.pending.length - 1; i >= 0; i--) if (this.phaseT >= this.pending[i].at) this.join(this.pending.splice(i, 1)[0]);
      for (let i = 0; i < this.fighters.length; i++) {
        const f = this.fighters[i];
        let raw;
        if (!play || f.dummy === 'stand') raw = { x: 0, y: 0, b: {} };
        else if (this.ai[i]) raw = this.ai[i].think();
        else raw = H.Input.read(f.dev);
        f.setInput(raw);
      }
      H.tickStage(this);
      for (const f of this.fighters) f.update(this);
      this.separate();
      for (const p of this.projs) p.tick(this);
      this.resolveHits();
      if (play) this.updateOrb();
      this.projs = this.projs.filter((p) => !p.dead);
      this.checkBlast();
      this.fx.update();
      this.updateCam();
      if (this.shakeT > 0) this.shakeT--;
      if (this.combo.t > 0 && --this.combo.t === 0) { if (this.combo.n > 1) { this.combo.show = 120; this.combo.best = Math.max(this.combo.best, this.combo.n); } }
      if (this.combo.show > 0) this.combo.show--;
      if (this.phase === 'end' && this.phaseT > 170) { this.phase = 'done'; if (this.cfg.onEnd) this.cfg.onEnd(this.results()); }
    }
    // los luchadores en el suelo se empujan: no se atraviesan
    separate() {
      const busy = ['respawn', 'grabbed', 'grabbing', 'ledge', 'locked', 'ultra', 'ko', 'out', 'down'];
      const F = this.fighters.filter((f) => f.ground && !busy.includes(f.state) && !f.moveIntang() && f.intang <= 0);
      for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) {
        const a = F[i], b = F[j];
        if (a.ground !== b.ground) continue;
        const min = 4.4 * ((a.app.scale || 1) + (b.app.scale || 1)) / 2;
        const dx = b.x - a.x;
        if (Math.abs(dx) >= min) continue;
        const dir = dx === 0 ? (a.F || 1) : sign(dx);
        const push = (min - Math.abs(dx)) * 0.3;
        const P = a.ground;
        a.x = clamp(a.x - dir * push, P.x1, P.x2);
        b.x = clamp(b.x + dir * push, P.x1, P.x2);
      }
    }
    anyPadStart() {
      for (const p of H.Input.pads) { const b = p.buttons[9] && p.buttons[9].pressed; if (b && !this['ps' + p.index]) { this['ps' + p.index] = true; return true; } if (!b) this['ps' + p.index] = false; }
      return false;
    }
    shake(a) { this.shakeT = Math.max(this.shakeT, 10); this.shakeA = Math.max(a, this.shakeT > 0 ? this.shakeA * 0.5 : 0); }
    enemies(f) { return this.fighters.filter((o) => o !== f && o.team !== f.team && o.isAlive()); }

    // ---------- golpes ----------
    resolveHits() {
      const F = this.fighters;
      for (const att of F) {
        if (!att.isAlive() || att.freeze > 0) continue;
        const hbs = att.activeHits();
        if (!hbs || !hbs.length) continue;
        for (const vic of F) {
          if (vic === att || !vic.isAlive() || vic.team === att.team) continue;
          if (vic.state === 'ko' || vic.state === 'respawn') continue;
          const hb = vic.hurtbox();
          const done = new Set();
          for (const h of hbs) {
            const g = h.h.g || 0;
            if (done.has(g)) continue;
            const key = vic.port + ':' + g;
            const last = att.hitLog.get(key);
            if (last !== undefined && (!h.h.rehit || att.mf - last < h.h.rehit)) continue;
            if (!H.circRect(h.x, h.y, h.r, hb[0], hb[1], hb[2], hb[3])) continue;
            if (h.h.ultraCatch) {
              if (!vic.ultraLock && vic.intang <= 0 && vic.invinc <= 0 && !vic.moveIntang() && vic.state !== 'ledge') this.ultraCatch(att, vic, h.x, h.y);
              done.add(g); continue;
            }
            if (h.h.grab) { if (this.tryGrab(att, vic)) { att.hitLog.set(key, att.mf); if (h.h.auto) att.startMove(h.h.auto); } done.add(g); break; }
            if (!vic.canBeHit()) continue;
            att.hitLog.set(key, att.mf);
            done.add(g);
            this.applyHit(att, vic, h.h, h.x, h.y, null);
            if (att.state !== 'attack') break;
          }
        }
      }
      // proyectiles
      for (const p of this.projs) {
        if (p.dead || !p.hit) continue;
        for (const vic of F) {
          if (!vic.isAlive() || vic === p.owner || (p.owner && vic.team === p.owner.team)) continue;
          if (vic.state === 'ko' || vic.state === 'respawn') continue;
          const last = p.hitLog.get(vic);
          if (last !== undefined && (!p.rehit || p.t - last < p.rehit)) continue;
          // reflectores
          const vm = vic.state === 'attack' && vic.move;
          if (vm && vm.reflect && vic.mf >= vm.reflect[0] && vic.mf <= vm.reflect[1] && p.reflect) {
            const rx = vic.x + vic.F * (vm.reflectX || 5), ry = vic.y - 7;
            if (Math.hypot(p.x - rx, p.y - ry) < (vm.reflectR || 8) + p.r) {
              p.vx = -p.vx * 1.15; p.vy = -p.vy * 0.5; p.F = -p.F; p.owner = vic; p.life = Math.max(p.life, 60);
              if (p.hit) p.hit = Object.assign({}, p.hit, { d: p.hit.d * 1.25 });
              p.hitLog = new Map();
              this.fx.ring(p.x, p.y, '#bfe8ff', 6);
              H.Audio.sfx('counter');
              continue;
            }
          }
          const hb = vic.hurtbox();
          if (!H.circRect(p.x, p.y, p.r, hb[0], hb[1], hb[2], hb[3])) continue;
          if (!vic.canBeHit()) continue;
          p.hitLog.set(vic, p.t);
          const res = this.applyHit(p.owner, vic, p.hit, p.x, p.y, p);
          if (p.onHit) p.onHit(p, vic, this, res);
          if (!p.pierce) p.kill(this);
          else p.pierce--;
          if (p.dead) break;
        }
      }
    }
    tryGrab(att, vic) {
      if (!vic.isAlive() || ['grabbed', 'ledge', 'respawn', 'ultra', 'locked'].includes(vic.state)) return false;
      if (vic.intang > 0 || vic.invinc > 0 || vic.moveIntang()) return false;
      if (vic.y < att.y - 9) return false;
      if (vic.grabbed) { const o = vic.grabbed; o.grabber = null; o.setState(o.ground ? 'idle' : 'air'); vic.grabbed = null; }
      vic.leaveLedge();
      vic.setState('grabbed');
      vic.grabber = att;
      vic.grabTimer = 70 + vic.damage * 1.1;
      att.grabbed = vic;
      att.setState('grabbing');
      att.holdPos(vic);
      H.Audio.sfx('grab');
      return true;
    }
    applyHit(att, vic, h, hx, hy, proj) {
      const src = proj ? proj : att;
      // contraataques
      const vm = vic.state === 'attack' && vic.move;
      if (vm && vm.counter && vic.mf >= vm.counter[0] && vic.mf <= vm.counter[1] && !h.unblockable && att && !(att.def && att.def.noGuile)) {
        vm.onCounter(vic, att, h, this, proj);
        return { countered: true };
      }
      const chargeMul = !proj && att && att.charge ? 1 + 0.4 * (att.charge / 60) : 1;
      const dmgMul = chargeMul * (att ? att.dmgMul : 1) * (vic.def.takeMul ? vic.def.takeMul(vic, h, proj) : 1);
      const dir0 = h.pull ? -sign(vic.x - src.x) || -src.F : h.dir ? h.dir * (src.F || 1) : proj ? proj.F || sign(proj.vx) || 1 : sign(vic.x - att.x) || att.F;
      // escudo
      if (vic.state === 'shield' && !h.unblockable) {
        const d = h.d * dmgMul;
        if (vic.shieldT <= 5 && !proj) {
          // parry perfecto
          att.freeze = 22;
          vic.freeze = 0;
          vic.flash = 10;
          vic.setState('idle');
          vic.parryT = 30;
          this.fx.burst(vic.x, vic.y - 7, '#ffffff', 1.2);
          this.fx.text(vic.x, vic.y - 18, H.L('¡PARRY!', 'PARRY!'), '#e8f6ff', 5, 40);
          H.Audio.sfx('parry');
          this.slow = Math.max(this.slow, 12);
          return { parry: true };
        }
        vic.shieldHP -= d * 1.15 + (h.shieldDmg || 0);
        vic.stun = Math.floor(d * 0.55 + 2);
        vic.kbx = dir0 * (0.25 + d * 0.045);
        if (!proj && att.ground) att.kbx = -dir0 * 0.15;
        const lag = clamp(Math.floor((d * 0.45 + 4) * 0.67), 3, 12);
        vic.freeze = lag;
        if (!proj) att.freeze = lag;
        this.fx.ring(hx, hy, '#bfe8ff', 4);
        H.Audio.sfx('shield');
        if (vic.shieldHP <= 0) vic.shieldBreak(this);
        return { shield: true };
      }
      const r = vic.takeHit(h, att, dir0, this, { mul: dmgMul, kbMul: h.kbMul });
      if (r.armored) {
        if (!proj && att) att.freeze = r.lag;
        this.fx.hitSpark(hx, hy, h.d * dmgMul, h.fx || 'hit');
        H.Audio.sfx('hit', h.d / 10);
        return r;
      }
      if (!proj && att) att.freeze = r.lag;
      const big = r.kb || 0;
      this.fx.hitSpark(hx, hy, h.d * dmgMul, h.fx);
      if (h.fx === 'slap') H.Audio.sfx('slap');
      else if (h.fx === 'fire') H.Audio.sfx('fire');
      else if (h.fx === 'water') H.Audio.sfx('water');
      else if (h.fx === 'light') H.Audio.sfx('light');
      H.Audio.sfx('hit', big / 70);
      if (big > 110) this.shake(Math.min(9, big / 28));
      // combo (entrenamiento)
      if (att && !this.ai[this.fighters.indexOf(att)]) {
        if (this.combo.t > 0 && this.combo.vic === vic) { this.combo.n++; this.combo.dmg += h.d * dmgMul; }
        else { this.combo.n = 1; this.combo.dmg = h.d * dmgMul; this.combo.vic = vic; }
      }
      this.combo.t = Math.max(r.lag || 0, 0) + (vic.hitstun || 0) + 2;
      // golpe que probablemente mata: destello y cámara lenta
      if (r.spd && this.willKO(vic, r)) {
        vic.koFlash = 40;
        this.fx.ring(vic.x, vic.y - 7, '#ffffff', 14);
        // cámara lenta sólo si el KO es casi seguro (aun con buen DI); larga sólo en el golpe que decide la partida
        const sure = this.willKO(vic, r, 0.82);
        const last = this.fighters.filter((o) => o.isAlive() && (o.stocks > 1 || o === vic) && o.team !== vic.team).length <= 1 && vic.stocks <= 1;
        if (sure) this.slow = Math.max(this.slow, last && !this.training ? 60 : 9);
      }
      if (h.onHit) h.onHit(att, vic, this, proj);
      if (!proj && att && att.move && att.move.hit) att.move.hit(att, vic, h, this);
      return r;
    }
    willKO(v, r, k) {
      // simula la trayectoria con decaimiento y gravedad (k < 1: con margen, p. ej. por el DI)
      const L = v.pendLaunch;
      if (!L) return false;
      let x = v.x, y = v.y, kx = L.lx * L.spd * (k || 1), ky = L.ly * L.spd * (k || 1), vy = 0;
      const B = this.stage.blast, g = v.st.grav, cap = v.st.fall;
      for (let i = 0; i < 200; i++) {
        const m = Math.hypot(kx, ky);
        if (m <= 0.01) break;
        const nm = Math.max(0, m - H.DECAY);
        kx *= nm / m; ky *= nm / m;
        vy = Math.min(cap, vy + g);
        x += kx; y += ky + vy;
        if (x < B.l || x > B.r || y < B.t || y > B.b) return true;
      }
      return false;
    }

    // ---------- KO ----------
    checkBlast() {
      const B = this.stage.blast;
      for (const f of this.fighters) {
        if (!f.isAlive() || f.state === 'respawn') continue;
        const hurt = f.state === 'hitstun' || f.tumble;
        if (f.y < B.t && !hurt) { f.y = B.t; if (f.vy < 0) f.vy = 0; if (f.kby < 0) f.kby = 0; }
        const out = f.x < B.l || f.x > B.r || f.y > B.b || (f.y < B.t && hurt);
        if (!out) continue;
        this.ko(f);
      }
    }
    ko(f) {
      const B = this.stage.blast;
      const ang = f.x < B.l ? 0 : f.x > B.r ? Math.PI : f.y > B.b ? -Math.PI / 2 : Math.PI / 2;
      const view = this.viewRect();
      const kx = clamp(f.x, view[0] + 4, view[2] - 4), ky = clamp(f.y - 6, view[1] + 4, view[3] - 4);
      this.fx.koBlast(kx, ky, ang, f.color);
      this.shake(10);
      H.Audio.sfx('ko');
      f.leaveLedge();
      if (f.grabbed) { const v = f.grabbed; v.grabber = null; v.setState('air'); f.grabbed = null; }
      if (f.grabber) { f.grabber.grabbed = null; f.grabber = null; }
      f.stats.falls++;
      this.koLog.push({ who: f.def.id + f.port, pct: Math.round(f.damage), dir: 'LRBT'[f.x < B.l ? 0 : f.x > B.r ? 1 : f.y > B.b ? 2 : 3], mv: f.lastHit && this.frame - f.lastHit.t < 600 ? f.lastHit.mv : 'SD', t: this.frame });
      if (f.lastHit && this.frame - f.lastHit.t < 600 && f.lastHit.by !== f) f.lastHit.by.stats.ko++;
      else f.stats.sd++;
      if (!this.training) f.stocks--;
      f.state = 'ko';
      f.sf = 0;
      f.move = null;
      f.kbx = f.kby = f.vx = f.vy = 0;
      f.burn = f.poison = 0;
      if (f.stocks <= 0) {
        this.koOrder.push(f);
        f.state = 'ko';
        const alive = this.fighters.filter((o) => o.stocks > 0);
        const teams = new Set(alive.map((o) => o.team));
        if (teams.size <= 1) this.endMatch();
      }
    }
    join(q) {
      const f = q.f, sp = this.stage.respawn;
      f.spawn(sp.x, sp.y, 1);
      f.state = 'respawn'; f.sf = 0; f.damage = 0;
      this.fighters.push(f); this.ai.push(q.ai);
      this.fx.text(sp.x, sp.y - 16, q.text || H.L('¡Refuerzos!', 'Reinforcements!'), '#fff4c0', 6, 110);
      this.fx.burst(sp.x, sp.y - 6, '#fff4c0', 1.4);
      H.Audio.sfx('trumpet'); this.shake(5); this.slow = Math.max(this.slow, 20);
    }
    endMatch() {
      if (this.phase === 'end' || this.phase === 'done') return;
      this.phase = 'end';
      this.phaseT = 0;
      this.slow = Math.max(this.slow, 50);
      H.Audio.sfx('go');
    }
    results() {
      const alive = this.fighters.filter((f) => f.stocks > 0);
      let order;
      if (this.timeLeft === 0 && this.cfg.time) {
        order = this.fighters.slice().sort((a, b) => b.stocks - a.stocks || a.damage - b.damage);
      } else order = alive.sort((a, b) => b.stocks - a.stocks || a.damage - b.damage).concat(this.koOrder.slice().reverse());
      for (const f of this.fighters) if (!order.includes(f)) order.push(f);
      return { order, winner: order[0], fighters: this.fighters, stage: this.stage, cfg: this.cfg };
    }

    // ---------- Esfera de Gracia (la "bola" de la Ultra) ----------
    updateOrb() {
      if (this.ultraMode !== 'orb') return;
      const m = this.stage.main;
      if (!this.orb) {
        if (this.ultra || this.fighters.some((f) => f.ultraCharged)) return;
        if (--this.orbT > 0) return;
        const x = H.rand(m.x1 + 25, m.x2 - 25);
        this.orb = { x, y: -95, hp: 26, t: 0, ph: H.rand(0, 6), cd: new Map(), flash: 0, vx: 0, vy: 0, life: 1500 };
        H.Audio.sfx('harp');
        return;
      }
      const o = this.orb;
      o.t++;
      if (o.flash > 0) o.flash--;
      // flota en una trayectoria suave sobre el escenario
      const cx = (m.x1 + m.x2) / 2, w = (m.x2 - m.x1) / 2 - 18;
      const tx = cx + Math.sin(o.t * 0.0105 + o.ph) * w, ty = -38 + Math.sin(o.t * 0.023 + o.ph * 2) * 26 - (o.t < 60 ? (60 - o.t) : 0);
      o.vx += (tx - o.x) * 0.0016; o.vy += (ty - o.y) * 0.0016;
      o.vx *= 0.965; o.vy *= 0.965;
      o.x += o.vx; o.y += o.vy;
      if (--o.life <= 0) { this.fx.burst(o.x, o.y, '#fff2b0', 1); this.orb = null; this.orbT = 900; return; }
      for (const [f, c] of o.cd) { if (c <= 1) o.cd.delete(f); else o.cd.set(f, c - 1); }
      const R = 4.8;
      const hitOrb = (f, d, dir, px, py) => {
        o.hp -= Math.max(2, d);
        o.flash = 6;
        o.vx += dir * (0.6 + d * 0.05); o.vy -= 0.4;
        this.fx.hitSpark(px, py, d, 'gold');
        H.Audio.sfx('hit', 0.6); H.Audio.sfx('coin');
        if (o.hp <= 0) {
          this.orb = null; this.orbT = 1200 + H.irand(0, 600);
          this.fx.burst(o.x, o.y, '#fff4b0', 2.2); this.fx.ring(o.x, o.y, '#ffffff', 16);
          this.shake(5);
          if (f && !f.demon && f.def.ultra) {
            f.ultraCharged = true;
            this.fx.text(f.x, f.y - 22, H.L('¡ULTRA!', 'ULTRA!'), '#ffe680', 6, 70);
            H.Audio.sfx('ultraReady');
          } else H.Audio.sfx('break');
        }
      };
      for (const f of this.fighters) {
        if (o.cd.has(f) || !f.isAlive()) continue;
        const hbs = f.activeHits();
        if (!hbs) continue;
        for (const h of hbs) {
          if (h.h.grab || h.h.ultraCatch || !h.h.d) continue;
          if (Math.hypot(h.x - o.x, h.y - o.y) < h.r + R) { o.cd.set(f, 16); hitOrb(f, h.h.d, sign(o.x - f.x) || f.F, (h.x + o.x) / 2, (h.y + o.y) / 2); break; }
        }
        if (!this.orb) return;
      }
      for (const p of this.projs) {
        if (p.dead || !p.hit || !p.owner || o.cd.has(p)) continue;
        if (Math.hypot(p.x - o.x, p.y - o.y) < p.r + R) { o.cd.set(p, 30); hitOrb(p.owner, p.hit.d || 4, sign(p.vx) || 1, o.x, o.y); if (!p.pierce) p.kill(this); if (!this.orb) return; }
      }
    }
    drawOrb(c) {
      const o = this.orb;
      if (!o) return;
      const t = o.t, k = 1 - Math.max(0, o.hp) / 26;
      const g = c.createRadialGradient(o.x, o.y, 1, o.x, o.y, 11);
      g.addColorStop(0, 'rgba(255,246,200,.75)'); g.addColorStop(1, 'rgba(255,210,90,0)');
      c.fillStyle = g; c.beginPath(); c.arc(o.x, o.y, 11, 0, TAU); c.fill();
      c.save(); c.translate(o.x, o.y); c.rotate(t * 0.02);
      c.strokeStyle = 'rgba(255,240,170,.55)'; c.lineWidth = 0.5;
      for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); c.beginPath(); c.moveTo(0, 5.5); c.lineTo(0, 8 + Math.sin(t * 0.2 + i) * 1.5); c.stroke(); }
      c.restore();
      const sg = c.createRadialGradient(o.x - 1.5, o.y - 1.5, 0.5, o.x, o.y, 4.6);
      sg.addColorStop(0, o.flash ? '#ffffff' : '#fffbe6'); sg.addColorStop(0.5, '#ffd84a'); sg.addColorStop(1, '#c2861e');
      c.fillStyle = sg; c.beginPath(); c.arc(o.x, o.y, 4.6, 0, TAU); c.fill();
      c.strokeStyle = '#7a4a10'; c.lineWidth = 0.35; c.stroke();
      // cruz
      c.fillStyle = '#fffef4';
      c.fillRect(o.x - 0.45, o.y - 3, 0.9, 6); c.fillRect(o.x - 2, o.y - 1.6, 4, 0.9);
      // grietas
      if (k > 0.05) {
        c.strokeStyle = 'rgba(90,50,10,.8)'; c.lineWidth = 0.3; c.beginPath();
        for (let i = 0; i < Math.ceil(k * 5); i++) { const a = i * 2.3 + 0.5; c.moveTo(o.x + Math.cos(a) * 1.5, o.y + Math.sin(a) * 1.5); c.lineTo(o.x + Math.cos(a + 0.3) * 4.4, o.y + Math.sin(a + 0.3) * 4.4); }
        c.stroke();
      }
    }

    // ---------- ultras ----------
    // 1) la embestida (tiene que conectar)
    startUltra(f) {
      if (this.ultra || !f.def.ultra) return;
      f.ultraCharged = false;
      f.meter = 0;
      f.leaveLedge();
      if (f.grabbed) { const v = f.grabbed; v.grabber = null; v.setState('air'); f.grabbed = null; }
      f.startMove('ultraStrike');
      f.stats.ultTry = (f.stats.ultTry || 0) + 1;
      this.fx.ring(f.x, f.y - 7, '#fff2b0', 10);
      H.Audio.sfx('charge');
    }
    ultraCatch(att, vic, x, y) {
      vic.leaveLedge();
      if (vic.grabbed) { const o = vic.grabbed; o.grabber = null; o.setState('air'); vic.grabbed = null; }
      if (vic.grabber) { vic.grabber.grabbed = null; vic.grabber = null; }
      vic.setState('locked');
      vic.ultraLock = true;
      vic.vx = vic.vy = vic.kbx = vic.kby = 0;
      vic.pendLaunch = null;
      att.ultraVictims.push(vic);
      if (!att.ultraCatchAt) att.ultraCatchAt = att.mf;
      vic.flash = 8;
      this.fx.hitSpark(x, y, 14, 'gold');
      H.Audio.sfx('hit', 1.4);
      this.shake(4);
    }
    // 2) la escena (sólo con los que atrapó)
    beginUltra(f) {
      if (this.ultra) return;
      f.setState('ultra');
      f.stats.ult = (f.stats.ult || 0) + 1;
      f.vx = f.vy = f.kbx = f.kby = 0;
      this.ultra = { f, u: f.def.ultra, t: -70, victims: f.ultraVictims.slice(), data: {} };
      H.Audio.sfx('ultra');
    }
    updateUltra() {
      const U = this.ultra, f = U.f, u = U.u;
      U.t++;
      f.t++;
      f.sf++;
      if (U.t === 0) {
        U.victims = U.victims.filter((v) => v.isAlive() && v.state === 'locked');
        if (u.start) u.start(U, f, this);
      }
      if (U.t >= 0 && u.update) u.update(U, f, this, U.t);
      for (const v of U.victims) { v.sf++; v.t++; v.computePose(); }
      f.computePose();
      if (U.t >= u.T) this.finishUltra();
    }
    finishUltra() {
      const U = this.ultra, f = U.f, u = U.u;
      this.ultra = null;
      // potencia moderada: mata a partir de ~60-80 %, no es un KO asegurado
      const hit = Object.assign({}, u.hit, { d: Math.min(u.hit.d, 22), bk: Math.min(u.hit.bk || 40, 38), kg: Math.min(u.hit.kg || 85, 90) });
      for (const v of U.victims) {
        v.ultraLock = false;
        if (v.state !== 'locked') continue;
        v.state = 'air';
        v.ground = null;
        const dir = u.dir ? u.dir(v, f, U) : sign(v.x - f.x) || f.F;
        v.takeHit(hit, f, dir, this, {});
        this.fx.hitSpark(v.x, v.y - 7, hit.d, u.fx || 'light');
        v.koFlash = 40;
      }
      if (U.victims.length) { this.shake(10); H.Audio.sfx('hit', 3); this.slow = 30; }
      if (u.end) u.end(U, f, this);
      const B = this.stage.blast;
      if (f.x < B.l + 25 || f.x > B.r - 25 || f.y < B.t + 25 || f.y > B.b - 25) { f.x = this.stage.respawn.x; f.y = this.stage.respawn.y; f.vx = f.vy = f.kbx = f.kby = 0; f.ground = null; }
      f.setState(f.ground ? 'idle' : 'air');
      f.invinc = Math.max(f.invinc, 50);
    }

    // ---------- cámara (zoom fijo, estilo pixel-art; sólo se desplaza) ----------
    camTarget(init) {
      const st = this.stage, B = st.blast, z = H.Z * 2;
      if (st.camFn) { const r = st.camFn(this, init); if (r) return r; }
      let x1 = Infinity, x2 = -Infinity, y1 = Infinity, y2 = -Infinity, n = 0;
      for (const f of this.fighters) {
        if (f.state === 'ko' || f.state === 'out') continue;
        const fx = clamp(f.x, B.l + 20, B.r - 20), fy = clamp(f.y, B.t + 20, B.b - 20);
        x1 = Math.min(x1, fx); x2 = Math.max(x2, fx); y1 = Math.min(y1, fy - 14); y2 = Math.max(y2, fy); n++;
      }
      if (!n || init) return { x: 0, y: st.camY, z };
      const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
      if (st.big) {
        // escenario grande: la cámara se aleja para que quepan todos
        const hw = (x2 - x1) / 2 + 44, hh = (y2 - y1) / 2 + 40;
        const zw = clamp(Math.min(H.Z, 320 / hw, 180 / hh), st.minZ || 1.9, H.Z);
        const vy = 180 / zw;
        return { x: clamp(cx * 0.9, -st.camX, st.camX), y: clamp(cy - 6, st.camY - 70, Math.min(st.camY + 30, (st.camBottom || 70) - vy, -0.3 * vy)), z: zw * 2 };
      }
      return { x: clamp(cx * 0.75, -st.camX, st.camX), y: clamp(st.camY + (cy - st.camY + 6) * 0.5, st.camY - 50, st.camY + 12), z };
    }
    updateCam() {
      let T;
      if (this.ultra && this.ultra.t < 0) { const f = this.ultra.f; T = { x: f.x, y: f.y - 10, z: 7 }; }
      else if (this.ultra && this.ultra.u.cam) T = this.ultra.u.cam(this.ultra, this);
      else T = this.camTarget();
      const k = this.ultra ? 0.12 : 0.08;
      this.cam.x += (T.x - this.cam.x) * k;
      this.cam.y += (T.y - this.cam.y) * k;
      this.cam.z += (T.z - this.cam.z) * k;
      if (!this.ultra && Math.abs(this.cam.z - T.z) < 0.02) this.cam.z = T.z;
    }
    zw() { return clamp(this.cam.z / 2, 1.6, 3.6); }
    viewRect() {
      const c = this.cam, z = this.zw(), hw = 320 / z, hh = 180 / z;
      return [c.x - hw, c.y - hh, c.x + hw, c.y + hh];
    }
    toScreen(x, y) { const V = this.V; return [(V.ox + x * V.zw) * 2, (V.oy + y * V.zw) * 2]; }

    // ---------- pausa ----------
    updatePause(nav) {
      if (this.moveList !== undefined && this.moveList !== null) {
        const n = this.fighters.length;
        if (nav.left) { this.moveList = (this.moveList + n - 1) % n; H.Audio.sfx('menu'); }
        else if (nav.right) { this.moveList = (this.moveList + 1) % n; H.Audio.sfx('menu'); }
        else if (nav.ok || nav.back || nav.start || (H.Input.keys.Escape && !this.escHeld)) { this.moveList = null; H.Audio.sfx('back'); }
        this.escHeld = !!H.Input.keys.Escape;
        return;
      }
      const opts = this.pauseOpts();
      if (nav.up) { this.pauseSel = (this.pauseSel + opts.length - 1) % opts.length; H.Audio.sfx('menu'); }
      if (nav.down) { this.pauseSel = (this.pauseSel + 1) % opts.length; H.Audio.sfx('menu'); }
      const back = H.Input.keys.Escape && !this.escHeld;
      this.escHeld = !!H.Input.keys.Escape;
      if (back) { this.paused = false; return; }
      if (nav.ok || nav.start) {
        const o = opts[this.pauseSel];
        H.Audio.sfx('select');
        if (o.id === 'resume') this.paused = false;
        else if (o.id === 'moves') { const i = this.fighters.findIndex((f) => !f.cpu); this.moveList = Math.max(0, i); }
        else if (o.id === 'reset') { for (const f of this.fighters) f.damage = 0; this.paused = false; }
        else if (o.id === 'restart') { if (this.cfg.onRestart) this.cfg.onRestart(); }
        else if (o.id === 'quit') { if (this.cfg.onQuit) this.cfg.onQuit(); }
      }
    }
    pauseOpts() {
      const o = [{ id: 'resume', label: H.L('Continuar', 'Resume') }, { id: 'moves', label: H.L('Movimientos', 'Move list') }];
      if (this.training) o.push({ id: 'reset', label: H.L('Reiniciar daño', 'Reset damage') });
      o.push({ id: 'restart', label: H.L('Reiniciar combate', 'Restart match') });
      o.push({ id: 'quit', label: H.L('Salir al menú', 'Quit to menu') });
      return o;
    }
    clickPause(mx, my) {
      if (this.moveList !== undefined && this.moveList !== null) { this.moveList = null; return; }
      const opts = this.pauseOpts();
      for (let i = 0; i < opts.length; i++) {
        const y = 340 + i * 54;
        if (mx > H.W / 2 - 160 && mx < H.W / 2 + 160 && my > y - 36 && my < y + 14) { this.pauseSel = i; H.Input.tapped.Enter = true; }
      }
    }

    // ---------- dibujo: el mundo en un búfer de 640×360 (pixel-art) y la interfaz en alta resolución ----------
    render(c) {
      const PXo = H.PX, g = PXo.ctx, cam = this.cam, t = this.frame, st = this.stage;
      const zw = this.zw();
      let sx = 0, sy = 0;
      if (this.shakeT > 0) { const a = this.shakeA * (this.shakeT / 10) * 0.5; sx = Math.round(H.rand(-a, a)); sy = Math.round(H.rand(-a, a)); }
      const V = (this.V = { cam, t, zw, ox: Math.round(320 - cam.x * zw) + sx, oy: Math.round(180 - cam.y * zw) + sy, st });
      g.imageSmoothingEnabled = false;
      g.globalAlpha = 1;
      H.StageR.renderBG(g, st, V);
      H.StageR.renderPlat(g, st, V);
      const world = () => g.setTransform(zw, 0, 0, zw, V.ox, V.oy);
      world();
      for (const f of this.fighters) this.drawShadow(g, f);
      if (this.ultra && this.ultra.u.drawBack) this.ultra.u.drawBack(g, this.ultra, this, this.ultra.t);
      for (const p of this.projs) if (p.back) p.draw(g, this);
      const order = this.fighters.slice().sort((a, b) => (a.state === 'ultra') - (b.state === 'ultra') || (a.state === 'attack') - (b.state === 'attack'));
      for (const f of order) { world(); this.drawFighter(g, f, V); }
      world();
      for (const p of this.projs) if (!p.back) p.draw(g, this);
      this.drawOrb(g);
      this.fx.draw(g, true);
      if (this.ultra && this.ultra.u.draw) this.ultra.u.draw(g, this.ultra, this, this.ultra.t);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1;
      H.StageR.renderFront(g, st, V);
      g.setTransform(1, 0, 0, 1, 0, 0);
      // al lienzo principal, con píxeles nítidos
      c.setTransform(H.SS, 0, 0, H.SS, 0, 0);
      const sm = c.imageSmoothingEnabled;
      c.imageSmoothingEnabled = false;
      c.drawImage(PXo.canvas, 0, 0, H.W, H.HT);
      c.imageSmoothingEnabled = sm;
      this.fx.drawTexts(c, (x, y) => this.toScreen(x, y), zw * 2);
      if (this.ultra) this.drawUltraOverlay(c);
      this.drawLabels(c);
      this.drawOffscreen(c);
      this.drawHUD(c);
      this.drawPhase(c);
      if (this.paused) this.drawPause(c);
    }
    drawShadow(c, f) {
      if (!f.isAlive() || f.state === 'ko') return;
      let best = null;
      for (const P of this.stage.plats) if (f.x >= P.x1 && f.x <= P.x2 && P.y >= f.y - 1 && (!best || P.y < best.y)) best = P;
      if (!best) return;
      const d = best.y - f.y, k = clamp(1 - d / 80, 0, 1);
      if (k <= 0) return;
      const w = 4.2 * (0.6 + 0.4 * k) * (f.app.scale || 1);
      c.fillStyle = 'rgba(10,4,12,' + 0.35 * k + ')';
      c.fillRect(f.x - w, best.y - 0.2, w * 2, 0.9);
      c.fillRect(f.x - w * 0.7, best.y - 0.5, w * 1.4, 1.4);
    }
    drawFighter(g, f, V) {
      if (!f.isAlive() || f.state === 'ko' || !f.pts) return;
      const t = f.t, PXo = H.PX;
      if (f.state === 'respawn') {
        H.PX.S.glow(g, f.x, f.y + 1, 12, '#fff4d0', 0.25, 4);
        g.fillStyle = '#f8f4ea';
        for (const [dx, r] of [[-4, 2.4], [0, 3], [4, 2.4], [-7, 1.8], [7, 1.8]]) { g.beginPath(); g.arc(f.x + dx, f.y + 1.4, r, 0, TAU); g.fill(); }
      }
      if (f.ultraCharged && f.state !== 'ultra') {
        const r = 10 + Math.sin(t * 0.2) * 1.5;
        g.globalAlpha = 0.22; g.fillStyle = '#ffe680'; g.beginPath(); g.arc(f.x, f.y - 7, r, 0, TAU); g.fill();
        g.globalAlpha = 0.25; g.beginPath(); g.arc(f.x, f.y - 7, r * 0.65, 0, TAU); g.fill(); g.globalAlpha = 1;
        if (t % 6 === 0) this.fx.add({ k: 'dot', x: f.x + H.rand(-5, 5), y: f.y - H.rand(0, 14), vx: 0, vy: -0.4, life: 20, max: 20, r: 0.5, c: '#fff0a0' });
      }
      if (f.state === 'ultra') { g.globalAlpha = 0.3; g.fillStyle = '#fff2b0'; g.beginPath(); g.arc(f.x, f.y - 7, 20, 0, TAU); g.fill(); g.globalAlpha = 1; }
      let alpha = 1, mono = null;
      if (f.invinc > 0 && (t >> 2) % 2) alpha = 0.55;
      if (f.intang > 0 || f.moveIntang() || (f.state === 'ledge' && f.sf < f.ledgeInt)) alpha = Math.min(alpha, 0.72);
      if (f.flash > 0 && f.flash % 2) mono = '#ffffff';
      if (f.chargeT > 0 && f.state === 'attack' && f.mf === f.move.charge && t % 8 < 3) mono = '#fff2a0';
      if (f.koFlash > 0) { f.koFlash--; if (t % 4 < 2) mono = '#ffffff'; }
      if (f.parryT > 0) f.parryT--;
      const m = f.state === 'attack' ? f.move : null;
      if (f.def.drawUnder) f.def.drawUnder(g, f, this);
      if (m && m.drawBack) m.drawBack(g, f, this);
      if (f.trail > 0 && t % 2 === 0) this.fx.smoke(f.x, f.y - 6);
      // sprite nítido
      // durante el hitlag el golpeado vibra (como en Smash), en vez de quedarse inmóvil
      const vib = f.freeze > 0 && f.pendLaunch ? (t % 2 ? 1 : -1) * Math.min(2.2, 0.6 + f.freeze * 0.15) : 0;
      const bx = V.ox + f.x * V.zw + vib * (f.pendLaunch ? f.pendLaunch.lx || 1 : 1), by = V.oy + f.y * V.zw + vib * 0.5 * (f.pendLaunch ? f.pendLaunch.ly : 0), ix = Math.floor(bx), iy = Math.floor(by);
      const spr = PXo.renderSprite({ F: f.F, pose: f.pose, app: f.app, grounded: !!f.ground || f.state === 'respawn', mono, wpn: f.wpnNow(), wpnB: m && m.wpnB, t, wpnBehind: m && m.wpnBehind, fx: bx - ix, fy: by - iy }, V.zw);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = alpha;
      g.drawImage(spr, ix - PXo.OX, iy - PXo.OY);
      g.globalAlpha = 1;
      g.setTransform(V.zw, 0, 0, V.zw, V.ox, V.oy);
      if (m && m.drawFront) m.drawFront(g, f, this);
      // postura de contraataque: aura visible mientras está activa
      if (m && m.counter && f.mf >= m.counter[0] && f.mf <= m.counter[1]) {
        const k = (f.mf - m.counter[0]) / Math.max(1, m.counter[1] - m.counter[0]), sc = f.app.scale || 1;
        if (f.mf === m.counter[0]) this.fx.text(f.x, f.y - 24 * sc, H.L('CONTRA', 'COUNTER'), '#ffffff', 3, 26);
        g.globalAlpha = 0.5 * (1 - k * 0.6); g.strokeStyle = '#ffffff'; g.lineWidth = 0.7;
        g.beginPath(); g.arc(f.x, f.y - 7 * sc, (8 + Math.sin(t * 0.6) * 0.8) * sc, 0, TAU); g.stroke();
        g.globalAlpha = 0.18 * (1 - k * 0.6); g.fillStyle = '#e3001b'; g.fill();
        g.globalAlpha = 0.9; g.fillStyle = '#fff';
        for (let i = 0; i < 4; i++) { const a = t * 0.15 + (i * TAU) / 4, rx = f.x + Math.cos(a) * 9 * sc, ry = f.y - 7 * sc + Math.sin(a) * 9 * sc; g.fillRect(rx - 0.5, ry - 0.5, 1, 1); }
        g.globalAlpha = 1;
      }
      if (f.def.drawExtra) f.def.drawExtra(g, f, this);
      if (f.state === 'shield') {
        const r = 7.6 * (0.35 + 0.65 * Math.max(0, f.shieldHP) / 50) * (f.app.scale || 1);
        g.globalAlpha = 0.35; g.fillStyle = f.color; g.beginPath(); g.arc(f.x, f.y - 7 * (f.app.scale || 1), r, 0, TAU); g.fill();
        g.globalAlpha = 0.8; g.strokeStyle = '#ffffff'; g.lineWidth = 0.45; g.stroke(); g.globalAlpha = 1;
      }
      if (f.state === 'dizzy' || (f.state === 'hitstun' && f.breakFlag)) {
        for (let i = 0; i < 3; i++) { const a = t * 0.12 + (i * TAU) / 3, x = f.x + Math.cos(a) * 3.5, y = f.pts.head[1] + f.y - 5 + Math.sin(a); g.fillStyle = '#ffe14a'; g.fillRect(x - 0.4, y - 1, 0.8, 2); g.fillRect(x - 1, y - 0.4, 2, 0.8); }
      }
    }
    drawLabels(c) {
      for (const f of this.fighters) {
        if (!f.isAlive() || f.state === 'ko' || !f.pts || f.state === 'ultra') continue;
        const [x, y] = this.toScreen(f.x, f.y + Math.min(f.pts.head[1], f.pts.hF[1]) - f.pts.hr - 3);
        if (x < -20 || x > H.W + 20 || y < 0 || y > H.HT) continue;
        c.fillStyle = f.color;
        c.beginPath(); c.moveTo(x - 7, y - 9); c.lineTo(x + 7, y - 9); c.lineTo(x, y); c.closePath(); c.fill();
        c.lineWidth = 2; c.strokeStyle = 'rgba(20,8,16,.9)'; c.stroke();
        txt(c, f.label || (f.cpu ? 'CPU' : 'P' + (f.port + 1)), x, y - 13, 15, f.color, 'center');
      }
    }
    drawOffscreen(c) {
      const v = this.viewRect(), PXo = H.PX;
      for (const f of this.fighters) {
        if (!f.isAlive() || f.state === 'ko' || !f.pts) continue;
        const cx = f.x, cy = f.y - 7;
        if (cx > v[0] && cx < v[2] && cy > v[1] && cy < v[3]) continue;
        const [qx, qy] = this.toScreen(cx, cy);
        const sx = clamp(qx, 46, H.W - 46), sy = clamp(qy, 46, H.HT - 170);
        c.save();
        c.fillStyle = 'rgba(20,16,30,.8)';
        c.strokeStyle = f.color; c.lineWidth = 3;
        c.beginPath(); c.arc(sx, sy, 34, 0, TAU); c.fill(); c.stroke();
        const ang = Math.atan2(qy - sy, qx - sx);
        c.fillStyle = f.color; c.beginPath(); c.moveTo(sx + Math.cos(ang) * 46, sy + Math.sin(ang) * 46); c.lineTo(sx + Math.cos(ang + 0.35) * 35, sy + Math.sin(ang + 0.35) * 35); c.lineTo(sx + Math.cos(ang - 0.35) * 35, sy + Math.sin(ang - 0.35) * 35); c.fill();
        c.beginPath(); c.arc(sx, sy, 32, 0, TAU); c.clip();
        const spr = PXo.renderSprite({ F: f.F, pose: f.pose, app: f.app, grounded: false, wpn: f.wpnNow(), fx: 0, fy: 0 }, 1.6);
        c.imageSmoothingEnabled = false;
        c.drawImage(spr, sx - PXo.OX * 2, sy + 22 - PXo.OY * 2, PXo.SP * 2, PXo.SP * 2);
        c.restore();
        const d = Math.round(Math.max(Math.abs(cx - clamp(cx, v[0], v[2])), Math.abs(cy - clamp(cy, v[1], v[3]))));
        if (d > 8) txt(c, d + 'm', sx, sy + 52, 13, '#fff', 'center');
      }
    }
    drawHUD(c) {
      const n = this.fighters.length;
      const w = 230, gap = 24, total = n * w + (n - 1) * gap;
      let x0 = (H.W - total) / 2;
      for (const f of this.fighters) {
        this.drawPanel(c, f, x0, H.HT - 112, w);
        x0 += w + gap;
      }
      if (this.timeLeft > 0) {
        const s = Math.ceil(this.timeLeft / 60), mm = Math.floor(s / 60), ss = s % 60;
        txt(c, mm + ':' + (ss < 10 ? '0' : '') + ss, H.W / 2, 50, 34, '#fff', 'center');
      }
      if (this.training) {
        txt(c, H.L('ENTRENAMIENTO', 'TRAINING'), 24, 36, 18, '#ffe9a8', 'left');
        txt(c, H.L('Combo máx: ', 'Best combo: ') + this.combo.best, 24, 60, 15, '#fff', 'left');
        if (this.combo.n > 1 && (this.combo.t > 0 || this.combo.show > 0)) {
          txt(c, this.combo.n + ' ' + H.L('GOLPES', 'HITS'), H.W - 30, 120, 40, '#ffd84a', 'right');
          txt(c, this.combo.dmg.toFixed(1) + '%', H.W - 30, 152, 22, '#fff', 'right');
        }
        txt(c, H.L('Esc: pausa / reiniciar daño', 'Esc: pause / reset damage'), 24, 82, 13, 'rgba(255,255,255,.7)', 'left');
      }
    }
    drawPanel(c, f, x, y, w) {
      const P5 = H.P5;
      const out = f.state === 'out' || (f.stocks <= 0 && f.state === 'ko');
      c.save();
      c.globalAlpha = out ? 0.45 : 1;
      c.fillStyle = '#fff'; P5.para(c, x - 3, y - 3, w + 6, 102, 14); c.fill();
      c.fillStyle = P5.BLK; P5.para(c, x, y, w, 96, 13); c.fill();
      // franja del color del jugador
      c.fillStyle = f.color;
      c.beginPath(); c.moveTo(x + 80, y); c.lineTo(x + 104, y); c.lineTo(x + 76, y + 96); c.lineTo(x + 52, y + 96); c.closePath(); c.fill();
      // retrato
      c.save();
      P5.para(c, x + 4, y + 6, 84, 84, 10); c.clip();
      c.fillStyle = H.shade(f.color, -0.45); c.fillRect(x - 10, y, 110, 96);
      c.globalAlpha *= 0.5; c.drawImage(P5.halftone('#000', 7, 3), x - 1180, y - 624); c.globalAlpha = out ? 0.45 : 1;
      H.PX.portrait(c, f.app, x + 46 + (f.app.angel ? 9 : 0), y + 116, 5.4, 1, H.pose({}), 0, { mono: null });
      c.restore();
      // nombre
      c.font = '15px ' + H.FONT; c.textAlign = 'left'; c.fillStyle = '#fff';
      c.fillText(f.name.toUpperCase(), x + 102, y + 22, w - 108);
      // daño
      const d = Math.floor(f.damage);
      const dc = d < 50 ? '#ffffff' : d < 100 ? '#ffe28a' : d < 150 ? '#ff9a4a' : '#ff3a3a';
      const shk = f.flash > 0 ? H.rand(-3, 3) : 0;
      if (!out) {
        c.save(); c.translate(x + w - 14 + shk, y + 78 + shk); c.rotate(-0.06);
        c.font = '50px ' + H.FONT; c.textAlign = 'right'; c.lineJoin = 'round';
        c.lineWidth = 8; c.strokeStyle = P5.RED; c.strokeText(d + '%', 3, 3);
        c.lineWidth = 7; c.strokeStyle = P5.BLK; c.strokeText(d + '%', 0, 0);
        c.fillStyle = dc; c.fillText(d + '%', 0, 0);
        c.restore();
      } else txt(c, H.L('FUERA', 'OUT'), x + w - 16, y + 70, 30, '#ccc', 'right');
      // vidas
      if (!this.training) {
        for (let i = 0; i < Math.min(f.stocks, 6); i++) { P5.star(c, x + 110 + i * 15, y + 38, 7, '#fff'); P5.star(c, x + 110 + i * 15, y + 38, 4, f.color); }
      }
      // medidor de ultra
      if (this.meterOn && !f.demon) {
        const mw = w - 30, mx = x + 15, my = y + 86;
        c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(mx, my, mw, 6);
        const full = f.meter >= 100;
        c.fillStyle = full ? (this.frame % 20 < 10 ? '#fff' : P5.RED) : P5.RED;
        c.fillRect(mx, my, mw * Math.min(1, f.meter / 100), 6);
      }
      c.restore();
      if (f.ultraCharged && !f.demon) {
        c.save(); c.translate(x + w / 2, y - 12); c.rotate(-0.05);
        c.fillStyle = this.frame % 20 < 10 ? P5.RED : '#fff'; P5.para(c, -78, -14, 156, 24, 6); c.fill();
        c.font = '16px ' + H.FONT; c.textAlign = 'center'; c.fillStyle = this.frame % 20 < 10 ? '#fff' : P5.BLK;
        c.fillText(H.L('¡ULTRA! (ESPECIAL)', 'ULTRA! (SPECIAL)'), 0, 4);
        c.restore();
      }
    }
    drawPhase(c) {
      const P5 = H.P5;
      if (this.phase === 'intro') {
        const n = 3 - Math.floor(this.phaseT / 50);
        if (n > 0) { const k = (this.phaseT % 50) / 50; c.save(); c.translate(H.W / 2, H.HT / 2 - 40); c.scale(1.3 - k * 0.3, 1.3 - k * 0.3); P5.ransom(c, String(n), 0, 40, 120, { align: 'center', seed: n * 7 }); c.restore(); }
      } else if (this.phase === 'play' && this.phaseT < 50) {
        const a = 1 - this.phaseT / 50;
        c.globalAlpha = Math.min(1, a * 1.6);
        c.save(); c.translate(H.W / 2, H.HT / 2 - 30); c.rotate(-0.06);
        c.fillStyle = P5.BLK; P5.para(c, -H.W, -62, H.W * 2, 110, 30); c.fill();
        c.fillStyle = P5.RED; c.fillRect(-H.W, 40, H.W * 2, 8);
        P5.ransom(c, H.L('¡A LUCHAR!', 'FIGHT!'), (1 - a) * -40, 28, 86, { align: 'center', seed: 3 });
        c.restore();
        c.globalAlpha = 1;
      } else if (this.phase === 'end' || this.phase === 'done') {
        const s = Math.min(1, this.phaseT / 20);
        c.save(); c.translate(H.W / 2, H.HT / 2 - 30); c.rotate(-0.08); c.scale(0.6 + 0.4 * s, 0.6 + 0.4 * s);
        c.fillStyle = P5.RED; P5.para(c, -H.W, -80, H.W * 2, 140, 30); c.fill();
        c.fillStyle = P5.BLK; c.fillRect(-H.W, -90, H.W * 2, 10); c.fillRect(-H.W, 60, H.W * 2, 10);
        P5.ransom(c, H.L('¡JUEGO!', 'GAME!'), 0, 40, 116, { align: 'center', seed: 9 });
        c.restore();
      }
    }
    drawUltraOverlay(c) {
      const U = this.ultra, f = U.f, u = U.u;
      if (U.t < 0) {
        // corte estilo «All-Out Attack»
        const P5 = H.P5;
        const k = Math.min(1, (U.t + 70) / 12);
        c.fillStyle = 'rgba(0,0,0,' + 0.55 * k + ')';
        c.fillRect(0, 0, H.W, H.HT);
        c.save(); c.translate(H.W / 2, H.HT * 0.56); c.rotate(-0.12);
        const bw = H.W * 1.6 * k;
        c.fillStyle = '#fff'; c.fillRect(-bw / 2, -150, bw, 300);
        c.fillStyle = P5.RED; c.fillRect(-bw / 2, -138, bw, 276);
        c.save(); c.beginPath(); c.rect(-bw / 2, -138, bw, 276); c.clip();
        c.globalAlpha = 0.45; c.drawImage(P5.halftone('#000', 10, 4.5), -H.W * 0.8, -440); c.globalAlpha = 1;
        c.fillStyle = 'rgba(0,0,0,.35)';
        for (let i = -8; i < 8; i++) { const sx = i * 160 + ((U.t + 70) * 9) % 160; c.beginPath(); c.moveTo(sx, -140); c.lineTo(sx + 50, -140); c.lineTo(sx - 30, 140); c.lineTo(sx - 80, 140); c.closePath(); c.fill(); }
        c.rotate(0.12);
        P5.drawCut(c, f.app, -230 + (1 - k) * -500, 170, 18, { below: 3 });
        c.restore();
        c.restore();
        const y = H.HT * 0.56;
        c.save(); c.translate(H.W * 0.68 + (1 - k) * 400, y - 10); c.rotate(-0.12);
        P5.ransom(c, H.T(u.name).toUpperCase(), 0, 0, 44, { align: 'center' });
        c.fillStyle = P5.BLK; P5.para(c, -160, 22, 320, 34, 8); c.fill();
        c.font = '22px ' + H.FONT; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(f.name.toUpperCase(), 0, 47);
        c.restore();
      }
      if (u.line && U.t >= 0 && U.t < (u.lineT || 100)) {
        const a = Math.min(1, U.t / 10, ((u.lineT || 100) - U.t) / 15);
        c.globalAlpha = a;
        txt(c, H.T(u.line), H.W / 2, 110, 42, '#fff4c8', 'center', H.W - 80);
        c.globalAlpha = 1;
      }
      if (u.drawScreen) u.drawScreen(c, U, this, U.t);
    }
    drawPause(c) {
      const P5 = H.P5;
      if (this.moveList !== undefined && this.moveList !== null && H.drawMoveList) {
        const f = this.fighters[this.moveList];
        if (f) { H.drawMoveList(c, f.def, this.frame, f.app); if (this.fighters.length > 1) { c.font = '16px ' + H.FONT; c.textAlign = 'right'; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText('◀ ▶ ' + H.L('otro luchador', 'other fighter'), H.W - 40, H.HT - 24); } }
        return;
      }
      c.fillStyle = 'rgba(0,0,0,.72)';
      c.fillRect(0, 0, H.W, H.HT);
      c.save(); c.translate(H.W / 2, 220); c.rotate(-0.06);
      c.fillStyle = P5.RED; P5.para(c, -H.W, -70, H.W * 2, 110, 24); c.fill();
      P5.ransom(c, H.L('PAUSA', 'PAUSED'), 0, 22, 72, { align: 'center', seed: 6 });
      c.restore();
      this.pauseOpts().forEach((o, i) => {
        const y = 340 + i * 54, on = i === this.pauseSel;
        c.save(); c.translate(H.W / 2 + i * 10, y); c.rotate(-0.05);
        if (on) { c.fillStyle = '#fff'; P5.shard(c, -170, -38, 340, 50, 4 + i); c.fill(); c.fillStyle = P5.RED; P5.star(c, -176, -12, 14, P5.RED); }
        c.font = (on ? 34 : 28) + 'px ' + H.FONT; c.textAlign = 'center'; c.lineJoin = 'round';
        if (!on) { c.lineWidth = 6; c.strokeStyle = P5.BLK; c.strokeText(o.label.toUpperCase(), 0, 0); }
        c.fillStyle = on ? P5.BLK : '#fff'; c.fillText(o.label.toUpperCase(), 0, 0);
        c.restore();
      });
    }
  }
  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function txt(c, s, x, y, size, color, align, maxW) {
    c.font = size + 'px ' + (H.FONT || '"Cinzel", Georgia, serif');
    c.textAlign = align || 'left';
    c.lineJoin = 'round';
    c.lineWidth = Math.max(3, size * 0.14);
    c.strokeStyle = 'rgba(20,8,16,.9)';
    if (maxW) { c.strokeText(s, x, y, maxW); c.fillStyle = color; c.fillText(s, x, y, maxW); return; }
    c.strokeText(s, x, y);
    c.fillStyle = color;
    c.fillText(s, x, y);
  }
  H.txt = txt;
  H.roundRect = roundRect;
  H.Match = Match;
})();
