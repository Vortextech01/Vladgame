// Hierro con Hierro — el combate: bucle, golpes, KO, cámara, ultras y HUD.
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
      this.meterOn = cfg.meter !== false;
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
        const x = sp[i % sp.length];
        f.spawn(x, -6, x < 0 ? 1 : -1);
        f.M = this;
        return f;
      });
      this.ai = this.fighters.map((f) => (f.cpu && H.CPU ? new H.CPU(f, f.cpu, this) : null));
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
      if (this.phase === 'intro') {
        if (this.phaseT === 1 || this.phaseT === 50 || this.phaseT === 100) H.Audio.sfx('count');
        if (this.phaseT === 150) { this.phase = 'play'; this.phaseT = 0; H.Audio.sfx('go'); }
      }
      if (this.phase === 'play' && this.timeLeft > 0) {
        this.timeLeft--;
        if (this.timeLeft === 0) return this.endMatch();
      }
      const play = this.phase === 'play';
      for (let i = 0; i < this.fighters.length; i++) {
        const f = this.fighters[i];
        let raw;
        if (!play || f.dummy === 'stand') raw = { x: 0, y: 0, b: {} };
        else if (this.ai[i]) raw = this.ai[i].think();
        else raw = H.Input.read(f.dev);
        f.setInput(raw);
      }
      for (const f of this.fighters) f.update(this);
      for (const p of this.projs) p.tick(this);
      this.resolveHits();
      this.projs = this.projs.filter((p) => !p.dead);
      this.checkBlast();
      this.fx.update();
      this.updateCam();
      if (this.shakeT > 0) this.shakeT--;
      if (this.combo.t > 0 && --this.combo.t === 0) { if (this.combo.n > 1) { this.combo.show = 120; this.combo.best = Math.max(this.combo.best, this.combo.n); } }
      if (this.combo.show > 0) this.combo.show--;
      if (this.phase === 'end' && this.phaseT > 170) { this.phase = 'done'; if (this.cfg.onEnd) this.cfg.onEnd(this.results()); }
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
      if (vm && vm.counter && vic.mf >= vm.counter[0] && vic.mf <= vm.counter[1] && !h.unblockable && att) {
        vm.onCounter(vic, att, h, this, proj);
        return { countered: true };
      }
      const chargeMul = !proj && att && att.charge ? 1 + 0.4 * (att.charge / 60) : 1;
      const dmgMul = chargeMul * (att ? att.dmgMul : 1);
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
        const lag = clamp(Math.floor((d * 0.65 + 6) * 0.67), 3, 16);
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
        const last = this.fighters.filter((o) => o.isAlive() && (o.stocks > 1 || o === vic) && o.team !== vic.team).length <= 1 && vic.stocks <= 1;
        this.slow = Math.max(this.slow, last && !this.training ? 70 : 24);
      }
      if (h.onHit) h.onHit(att, vic, this, proj);
      if (!proj && att && att.move && att.move.hit) att.move.hit(att, vic, h, this);
      return r;
    }
    willKO(v, r) {
      // simula la trayectoria con decaimiento y gravedad
      const L = v.pendLaunch;
      if (!L) return false;
      let x = v.x, y = v.y, kx = L.lx * L.spd, ky = L.ly * L.spd, vy = 0;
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

    // ---------- ultras ----------
    startUltra(f) {
      if (this.ultra || !f.def.ultra) return;
      f.meter = 0;
      f.setState('ultra');
      f.vx = f.vy = f.kbx = f.kby = 0;
      f.leaveLedge();
      if (f.grabbed) { const v = f.grabbed; v.grabber = null; v.setState('air'); f.grabbed = null; }
      this.ultra = { f, u: f.def.ultra, t: -70, victims: [], data: {} };
      H.Audio.sfx('ultra');
    }
    updateUltra() {
      const U = this.ultra, f = U.f, u = U.u;
      U.t++;
      f.t++;
      f.sf++;
      if (U.t === 0) {
        const vs = u.catch ? u.catch(f, this, U) : this.enemies(f).filter((o) => o.state !== 'respawn');
        U.victims = vs.filter((v) => v.isAlive() && v.state !== 'respawn' && v.invinc <= 0);
        for (const v of U.victims) {
          v.leaveLedge();
          if (v.grabbed) { const o = v.grabbed; o.grabber = null; o.setState('air'); v.grabbed = null; }
          v.grabber = null;
          v.setState('locked');
          v.ultraLock = true;
        }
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
      for (const v of U.victims) {
        v.ultraLock = false;
        if (v.state !== 'locked') continue;
        v.state = 'air';
        v.ground = null;
        const dir = u.dir ? u.dir(v, f, U) : sign(v.x - f.x) || f.F;
        v.takeHit(u.hit, f, dir, this, {});
        this.fx.hitSpark(v.x, v.y - 7, u.hit.d, u.fx || 'light');
        v.koFlash = 40;
      }
      if (U.victims.length) { this.shake(10); H.Audio.sfx('hit', 3); this.slow = 30; }
      if (u.end) u.end(U, f, this);
      const B = this.stage.blast;
      if (f.x < B.l + 25 || f.x > B.r - 25 || f.y < B.t + 25 || f.y > B.b - 25) { f.x = this.stage.respawn.x; f.y = this.stage.respawn.y; f.vx = f.vy = f.kbx = f.kby = 0; f.ground = null; }
      f.setState(f.ground ? 'idle' : 'air');
      f.invinc = Math.max(f.invinc, 50);
    }

    // ---------- cámara ----------
    camTarget(init) {
      let x1 = Infinity, x2 = -Infinity, y1 = Infinity, y2 = -Infinity, n = 0;
      const B = this.stage.blast;
      for (const f of this.fighters) {
        if (f.state === 'ko' || f.state === 'out') continue;
        const fx = clamp(f.x, B.l + 30, B.r - 30), fy = clamp(f.y, B.t + 20, B.b - 20);
        x1 = Math.min(x1, fx); x2 = Math.max(x2, fx); y1 = Math.min(y1, fy - 16); y2 = Math.max(y2, fy); n++;
      }
      const m = this.stage.main;
      if (!n || init) { x1 = m.x1 + 20; x2 = m.x2 - 20; y1 = -50; y2 = 10; }
      // incluir algo del escenario para no perder la referencia
      x1 = Math.min(x1, -40); x2 = Math.max(x2, 40); y2 = Math.max(y2, 6); y1 = Math.min(y1, -30);
      const w = x2 - x1 + 70, h = y2 - y1 + 60;
      const z = clamp(Math.min(H.W / w, H.HT / h), 2.5, 6.4);
      return { x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 4, z };
    }
    updateCam() {
      let T;
      if (this.ultra && this.ultra.t < 0) { const f = this.ultra.f; T = { x: f.x, y: f.y - 10, z: 7 }; }
      else if (this.ultra && this.ultra.u.cam) T = this.ultra.u.cam(this.ultra, this);
      else T = this.camTarget();
      const k = this.ultra ? 0.12 : 0.07;
      this.cam.x += (T.x - this.cam.x) * k;
      this.cam.y += (T.y - this.cam.y) * k;
      this.cam.z += (T.z - this.cam.z) * k * 0.8;
    }
    viewRect() {
      const c = this.cam, hw = H.W / 2 / c.z, hh = H.HT / 2 / c.z;
      return [c.x - hw, c.y - hh, c.x + hw, c.y + hh];
    }

    // ---------- pausa ----------
    updatePause(nav) {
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
        else if (o.id === 'reset') { for (const f of this.fighters) f.damage = 0; this.paused = false; }
        else if (o.id === 'restart') { if (this.cfg.onRestart) this.cfg.onRestart(); }
        else if (o.id === 'quit') { if (this.cfg.onQuit) this.cfg.onQuit(); }
      }
    }
    pauseOpts() {
      const o = [{ id: 'resume', label: H.L('Continuar', 'Resume') }];
      if (this.training) o.push({ id: 'reset', label: H.L('Reiniciar daño', 'Reset damage') });
      o.push({ id: 'restart', label: H.L('Reiniciar combate', 'Restart match') });
      o.push({ id: 'quit', label: H.L('Salir al menú', 'Quit to menu') });
      return o;
    }
    clickPause(mx, my) {
      const opts = this.pauseOpts();
      for (let i = 0; i < opts.length; i++) {
        const y = 330 + i * 48;
        if (mx > H.W / 2 - 160 && mx < H.W / 2 + 160 && my > y - 26 && my < y + 14) { this.pauseSel = i; H.Input.tapped.Enter = true; }
      }
    }

    // ---------- dibujo ----------
    render(c) {
      const cam = this.cam, SS = H.SS, t = this.frame;
      this.stage.bg(c, cam, t);
      let sx = 0, sy = 0;
      if (this.shakeT > 0) { const a = this.shakeA * (this.shakeT / 10); sx = H.rand(-a, a); sy = H.rand(-a, a); }
      const z = cam.z;
      c.setTransform(z * SS, 0, 0, z * SS, (H.W / 2 - cam.x * z + sx) * SS, (H.HT / 2 - cam.y * z + sy) * SS);
      this.stage.draw(c, t);
      // sombras
      for (const f of this.fighters) this.drawShadow(c, f);
      if (this.ultra && this.ultra.u.drawBack) this.ultra.u.drawBack(c, this.ultra, this, this.ultra.t);
      // proyectiles detrás
      for (const p of this.projs) if (p.back) p.draw(c, this);
      // luchadores (el que tiene la ultra, encima)
      const order = this.fighters.slice().sort((a, b) => (a.state === 'ultra') - (b.state === 'ultra') || (a.state === 'attack') - (b.state === 'attack'));
      for (const f of order) this.drawFighter(c, f);
      for (const p of this.projs) if (!p.back) p.draw(c, this);
      this.fx.draw(c);
      if (this.ultra && this.ultra.u.draw) this.ultra.u.draw(c, this.ultra, this, this.ultra.t);
      if (this.stage.fg) this.stage.fg(c, t);
      c.setTransform(SS, 0, 0, SS, 0, 0);
      if (this.ultra) this.drawUltraOverlay(c);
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
      c.fillStyle = 'rgba(0,0,0,' + 0.28 * k + ')';
      c.beginPath(); c.ellipse(f.x, best.y + 0.2, 4.2 * (0.6 + 0.4 * k) * (f.app.scale || 1), 0.9, 0, 0, TAU); c.fill();
    }
    drawFighter(c, f) {
      if (!f.isAlive() || f.state === 'ko' || !f.pts) return;
      const t = f.t;
      if (f.state === 'respawn') {
        // nube de reaparición con luz
        const g = c.createRadialGradient(f.x, f.y + 1, 1, f.x, f.y + 1, 12);
        g.addColorStop(0, 'rgba(255,250,220,.8)'); g.addColorStop(1, 'rgba(255,240,200,0)');
        c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y + 1, 12, 0, TAU); c.fill();
        c.fillStyle = '#f8f4ea';
        for (const [dx, r] of [[-4, 2.4], [0, 3], [4, 2.4], [-7, 1.8], [7, 1.8]]) { c.beginPath(); c.arc(f.x + dx, f.y + 1.4, r, 0, TAU); c.fill(); }
      }
      // aura de ultra lista
      if (this.meterOn && f.meter >= 100 && !f.demon && f.state !== 'ultra') {
        const r = 11 + Math.sin(t * 0.2) * 1.5;
        const g = c.createRadialGradient(f.x, f.y - 7, 2, f.x, f.y - 7, r);
        g.addColorStop(0, 'rgba(255,230,120,.35)'); g.addColorStop(1, 'rgba(255,200,80,0)');
        c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y - 7, r, 0, TAU); c.fill();
      }
      if (f.state === 'ultra') {
        const g = c.createRadialGradient(f.x, f.y - 7, 2, f.x, f.y - 7, 22);
        g.addColorStop(0, 'rgba(255,245,190,.6)'); g.addColorStop(1, 'rgba(255,220,120,0)');
        c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y - 7, 22, 0, TAU); c.fill();
      }
      let alpha = 1, mono = null;
      if (f.invinc > 0 && (t >> 2) % 2) alpha = 0.55;
      if (f.intang > 0 || f.moveIntang() || (f.state === 'ledge' && f.sf < f.ledgeInt)) mono = null, alpha = Math.min(alpha, 0.72);
      if (f.flash > 0 && f.flash % 2) mono = '#ffffff';
      if (f.chargeT > 0 && f.state === 'attack' && f.mf === f.move.charge && t % 8 < 3) mono = '#fff2a0';
      if (f.koFlash > 0) { f.koFlash--; if (t % 4 < 2) mono = '#ffffff'; }
      if (f.parryT > 0) { f.parryT--; }
      const m = f.state === 'attack' ? f.move : null;
      if (m && m.drawBack) m.drawBack(c, f, this);
      // estela de humo al ser lanzado
      if (f.trail > 0 && t % 2 === 0) this.fx.smoke(f.x, f.y - 6);
      H.drawFighter(c, { x: f.x, y: f.y, F: f.F, pose: f.pose, app: f.app, grounded: !!f.ground || f.state === 'respawn', mono, alpha, wpn: f.wpnNow(), wpnB: m && m.wpnB, t, wpnBehind: m && m.wpnBehind });
      if (m && m.drawFront) m.drawFront(c, f, this);
      if (f.def.drawExtra) f.def.drawExtra(c, f, this);
      if (f.state === 'shield') {
        const r = 7.6 * (0.35 + 0.65 * Math.max(0, f.shieldHP) / 50) * (f.app.scale || 1);
        c.fillStyle = H.rgba(f.color, 0.3);
        c.strokeStyle = H.rgba('#ffffff', 0.7);
        c.lineWidth = 0.4;
        c.beginPath(); c.arc(f.x, f.y - 7 * (f.app.scale || 1), r, 0, TAU); c.fill(); c.stroke();
      }
      if (f.state === 'dizzy' || (f.state === 'hitstun' && f.breakFlag)) {
        for (let i = 0; i < 3; i++) { const a = t * 0.12 + (i * TAU) / 3; c.fillStyle = '#ffe14a'; c.font = '3px serif'; c.fillText('✦', f.x + Math.cos(a) * 3.5 - 1, f.pts.head[1] + f.y - 4 + Math.sin(a) * 1); }
      }
      if (f.state === 'grabbed' || f.stunMark) {}
      // etiqueta de jugador
      if (f.state !== 'ultra') {
        const hy = f.y + Math.min(f.pts.head[1], f.pts.hF[1]) - f.pts.hr - 4;
        c.fillStyle = f.color;
        c.beginPath(); c.moveTo(f.x - 1.3, hy - 1.6); c.lineTo(f.x + 1.3, hy - 1.6); c.lineTo(f.x, hy); c.closePath(); c.fill();
        c.font = 'bold 3px Georgia, serif';
        c.textAlign = 'center';
        c.lineWidth = 0.5; c.strokeStyle = '#000';
        const lab = f.label || (f.cpu ? 'CPU' : 'P' + (f.port + 1));
        c.strokeText(lab, f.x, hy - 2.2);
        c.fillText(lab, f.x, hy - 2.2);
      }
    }
    drawOffscreen(c) {
      const v = this.viewRect(), cam = this.cam;
      for (const f of this.fighters) {
        if (!f.isAlive() || f.state === 'ko' || !f.pts) continue;
        const cx = f.x, cy = f.y - 7;
        if (cx > v[0] && cx < v[2] && cy > v[1] && cy < v[3]) continue;
        const sx = clamp(H.W / 2 + (cx - cam.x) * cam.z, 46, H.W - 46), sy = clamp(H.HT / 2 + (cy - cam.y) * cam.z, 46, H.HT - 170);
        c.save();
        c.fillStyle = 'rgba(20,16,30,.75)';
        c.strokeStyle = f.color; c.lineWidth = 3;
        c.beginPath(); c.arc(sx, sy, 34, 0, TAU); c.fill(); c.stroke();
        c.beginPath(); c.arc(sx, sy, 34, 0, TAU); c.clip();
        c.translate(sx, sy + 20);
        c.scale(3.2, 3.2);
        H.drawFighter(c, { x: 0, y: 0, F: f.F, pose: f.pose, app: f.app, grounded: false, wpn: f.wpnNow() });
        c.restore();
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
      const out = f.state === 'out' || (f.stocks <= 0 && f.state === 'ko');
      c.save();
      c.globalAlpha = out ? 0.45 : 1;
      const g = c.createLinearGradient(x, y, x, y + 96);
      g.addColorStop(0, H.rgba(f.color, 0.85)); g.addColorStop(1, H.rgba(H.shade(f.color, -0.6), 0.9));
      c.fillStyle = g;
      roundRect(c, x, y, w, 96, 14); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.stroke();
      // retrato
      c.save();
      c.beginPath(); c.arc(x + 46, y + 46, 36, 0, TAU); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill(); c.clip();
      H.drawPortrait(c, f.app, x + 46, y + 108, 5.2, 1, H.pose({}), this.frame, { mono: null });
      c.restore();
      // nombre
      txt(c, f.name, x + 90, y + 24, 15, '#fff', 'left', w - 96);
      // daño
      const d = Math.floor(f.damage);
      const dc = d < 50 ? '#ffffff' : d < 100 ? '#ffe28a' : d < 150 ? '#ff9a4a' : '#ff4a3a';
      const shk = f.flash > 0 ? H.rand(-3, 3) : 0;
      if (!out) {
        txt(c, d + '%', x + w - 16 + shk, y + 72 + shk, 44, dc, 'right');
      } else txt(c, H.L('FUERA', 'OUT'), x + w - 16, y + 70, 30, '#ccc', 'right');
      // vidas
      if (!this.training) {
        for (let i = 0; i < Math.min(f.stocks, 6); i++) {
          c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 92 + i * 15, y + 40, 5.2, 0, TAU); c.fill();
          c.fillStyle = f.color; c.beginPath(); c.arc(x + 92 + i * 15, y + 40, 3.3, 0, TAU); c.fill();
        }
      }
      // medidor de ultra
      if (this.meterOn && !f.demon) {
        const mw = w - 30, mx = x + 15, my = y + 84;
        c.fillStyle = 'rgba(0,0,0,.45)'; roundRect(c, mx, my, mw, 7, 3.5); c.fill();
        const full = f.meter >= 100;
        c.fillStyle = full ? (this.frame % 20 < 10 ? '#fff4b0' : '#ffd84a') : '#e8b83a';
        roundRect(c, mx, my, mw * Math.min(1, f.meter / 100), 7, 3.5); c.fill();
        if (full) txt(c, H.L('¡ULTRA LISTA!', 'ULTRA READY!'), x + w / 2, y + 112, 13, '#ffe680', 'center');
      }
      c.restore();
    }
    drawPhase(c) {
      if (this.phase === 'intro') {
        const n = 3 - Math.floor(this.phaseT / 50);
        if (n > 0) txt(c, String(n), H.W / 2, H.HT / 2 - 20, 120, '#fff', 'center');
      } else if (this.phase === 'play' && this.phaseT < 50) {
        const a = 1 - this.phaseT / 50;
        c.globalAlpha = a;
        txt(c, H.L('¡A LUCHAR!', 'FIGHT!'), H.W / 2, H.HT / 2 - 20, 96 + (1 - a) * 30, '#ffe680', 'center');
        c.globalAlpha = 1;
      } else if (this.phase === 'end' || this.phase === 'done') {
        const s = Math.min(1, this.phaseT / 20);
        txt(c, H.L('¡JUEGO!', 'GAME!'), H.W / 2, H.HT / 2 - 20, 130 * (0.6 + 0.4 * s), '#ffffff', 'center');
      }
    }
    drawUltraOverlay(c) {
      const U = this.ultra, f = U.f, u = U.u;
      if (U.t < 0) {
        const k = Math.min(1, (U.t + 70) / 14);
        c.fillStyle = 'rgba(10,6,20,' + 0.5 * k + ')';
        c.fillRect(0, 0, H.W, H.HT);
        // franja con el nombre
        const y = H.HT * 0.7;
        c.fillStyle = H.rgba(f.color, 0.85 * k);
        c.fillRect(0, y - 46, H.W * k, 92);
        c.fillStyle = 'rgba(255,240,190,' + k + ')';
        c.fillRect(0, y - 50, H.W * k, 4); c.fillRect(0, y + 46, H.W * k, 4);
        txt(c, H.T(u.name), H.W / 2 + (1 - k) * 300, y - 4, 46, '#fff', 'center');
        txt(c, f.name, H.W / 2 + (1 - k) * 300, y + 30, 20, '#ffe9a8', 'center');
        // luz desde arriba
        const g = c.createLinearGradient(0, 0, 0, H.HT);
        g.addColorStop(0, 'rgba(255,240,180,' + 0.25 * k + ')'); g.addColorStop(1, 'rgba(255,240,180,0)');
        c.fillStyle = g; c.fillRect(0, 0, H.W, H.HT);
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
      c.fillStyle = 'rgba(8,6,16,.7)';
      c.fillRect(0, 0, H.W, H.HT);
      txt(c, H.L('PAUSA', 'PAUSED'), H.W / 2, 240, 64, '#ffe9a8', 'center');
      this.pauseOpts().forEach((o, i) => {
        const y = 330 + i * 48;
        txt(c, (i === this.pauseSel ? '✠ ' : '') + o.label + (i === this.pauseSel ? ' ✠' : ''), H.W / 2, y, 28, i === this.pauseSel ? '#fff' : 'rgba(255,255,255,.6)', 'center');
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
    c.font = 'bold ' + size + 'px "Cinzel", Georgia, serif';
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
