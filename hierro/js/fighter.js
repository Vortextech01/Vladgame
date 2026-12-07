// Super Bible Bros — luchador: estados, física, golpes y knockback al estilo Smash.
(function () {
  'use strict';
  const { clamp, sign, approach } = H;
  const LAUNCH = 0.036, DECAY = 0.061, BUFFER = 9;
  H.LAUNCH = LAUNCH; H.DECAY = DECAY;

  const STAT = (H.STAT_DEFAULT = {
    weight: 100, walk: 1.1, run: 1.9, dashInit: 2.0, dashLen: 11, accel: 0.12, traction: 0.12,
    air: 1.1, airAccel: 0.07, airFric: 0.015, grav: 0.1, fall: 1.8, ff: 2.8,
    jumpV: 2.75, shortV: 1.75, djumpV: 2.6, jumps: 1, jsq: 3, grabDist: 6, height: 14,
  });

  // Fórmula de knockback de Smash
  H.calcKB = function (pct, dmg, weight, kg, bk, fk) {
    if (fk) return fk;
    return ((pct / 10 + (pct * dmg) / 20) * (200 / (weight + 100)) * 1.4 + 18) * (kg / 100) + bk;
  };

  class Fighter {
    constructor(def, o) {
      this.def = def;
      this.st = Object.assign({}, STAT, def.stats || {});
      // ritmo "anime": más rápido y con mejor agarre al suelo (sin patinar)
      const S = this.st;
      S.walk *= 1.12; S.run *= 1.14; S.dashInit *= 1.14; S.air *= 1.1;
      S.traction = Math.max(0.3, S.traction * 2.8); S.accel *= 2; S.airAccel *= 1.35;
      S.grav *= 1.1; S.fall *= 1.08; S.ff *= 1.08; S.jumpV *= 1.05; S.shortV *= 1.05; S.djumpV *= 1.05;
      this.app = o.app || def.app;
      this.port = o.port;
      this.color = H.PORT_COLORS[o.port % 4];
      this.cpu = o.cpu || 0;
      this.dev = o.dev || null;
      this.demon = !!def.demon;
      this.name = H.T(def.name);
      this.moves = def.moves;
      this.stocks = o.stocks || 3;
      this.damage = 0;
      this.meter = 0;
      this.dmgMul = o.dmgMul || 1;
      this.kbTake = o.kbTake || 1;
      this.stats = { ko: 0, falls: 0, dealt: 0, taken: 0, sd: 0 };
      this.buf = {}; this.held = {}; this.prevB = {}; this.hold = {};
      this.ix = 0; this.iy = 0; this.flickX = 99; this.flickY = 99; this.raw = { x: 0, y: 0, b: {} };
      this.t = 0;
      this.F = 1;
      this.spawn(0, 0, 1);
    }
    spawn(x, y, F) {
      this.x = x; this.y = y; this.F = F || 1;
      this.vx = 0; this.vy = 0; this.kbx = 0; this.kby = 0;
      this.ground = null; this.state = 'air'; this.sf = 0;
      this.move = null; this.mf = 0;
      this.freeze = 0; this.hitstun = 0; this.tumble = false;
      this.intang = 0; this.invinc = 0; this.shieldHP = 50; this.shieldT = 0;
      this.jumps = this.st.jumps; this.airdodged = false; this.ff = false; this.used = {};
      this.ledge = null; this.ledgeCD = 0; this.ledgeRegrab = 0;
      this.grabbed = null; this.grabber = null; this.dropT = 0; this.techT = 0; this.techLock = 0;
      this.armor = 0; this.counterHit = null; this.lastHit = null; this.charge = 0;
      this.flash = 0; this.pendLaunch = null; this.trail = 0; this.dizzy = 0;
      this.lag = 0; this.hitLog = new Map(); this.stun = 0; this.burn = 0; this.poison = 0;
      this.mods = {};
      this.ultraVictims = []; this.ultraCatchAt = 0;
      this.pose = H.pose({});
      this.pts = null;
    }

    // ---------- entrada ----------
    setInput(raw) { this.raw = raw || { x: 0, y: 0, b: {} }; }
    tickInput() {
      const r = this.raw;
      for (const b of H.Input.BTN) {
        const h = !!r.b[b];
        if (h && !this.prevB[b]) { this.buf[b] = BUFFER; this.hold[b] = 40; }
        else if (this.buf[b] > 0) this.buf[b]--;
        // búfer por mantener (como en Ultimate): si el botón sigue pulsado, la orden espera
        // hasta que el luchador pueda actuar (máx. 40 cuadros)
        if (!h) this.hold[b] = 0;
        else if (this.hold[b] > 0 && b !== 'shield' && b !== 'jump') { this.hold[b]--; if (this.buf[b] < 1) this.buf[b] = 1; }
        this.prevB[b] = h;
        this.held[b] = h;
      }
      const ax = Math.abs(r.x), pax = Math.abs(this.ix), ay = Math.abs(r.y), pay = Math.abs(this.iy);
      if (ax >= 0.7 && (pax < 0.7 || sign(r.x) !== sign(this.ix))) this.flickX = 0; else this.flickX++;
      if (ay >= 0.7 && (pay < 0.7 || sign(r.y) !== sign(this.iy))) this.flickY = 0; else this.flickY++;
      if (((H.settings.tapJump && !r.noTap) || this.cpu) && r.y <= -0.7 && this.iy > -0.7) {
        // con teclado, en el suelo, el salto con ↑ espera 3 cuadros: si llega el ataque, es golpe hacia arriba
        if (r.digital && this.ground && !this.cpu) this.tapPend = 3;
        else this.buf.jump = BUFFER;
        this.tapJ = true;
      }
      if (this.tapPend > 0) {
        if (this.buf.attack > 0 || this.buf.special > 0 || this.buf.strong > 0 || this.buf.grab > 0 || !this.ground) this.tapPend = 0;
        else if (--this.tapPend === 0) this.buf.jump = BUFFER;
      }
      if (r.b.jump) this.tapJ = false;
      if (this.buf.strong === BUFFER) { this.sdx = r.cx || r.x; this.sdy = r.cy || r.y; }
      this.ix = r.x; this.iy = r.y;
    }
    meterFull() { return !this.demon && !!this.ultraCharged; }
    tryUltra(M) {
      if (!this.ultraCharged || this.demon || !this.def.ultra || M.ultra) return false;
      if (!(this.pressed('ultra') || this.pressed('special'))) return false;
      this.use('ultra'); this.use('special');
      M.startUltra(this);
      return true;
    }
    pressed(b) { return this.buf[b] > 0; }
    use(b) { this.buf[b] = 0; if (this.hold) this.hold[b] = 0; }
    get x_() { return this.ix; }

    // ---------- utilidades de estado ----------
    setState(s) { this.state = s; this.sf = 0; if (s !== 'attack') this.move = null; }
    grounded() { return !!this.ground; }
    isAlive() { return this.state !== 'ko' && this.state !== 'out'; }
    canBeHit() { return this.isAlive() && this.intang <= 0 && this.invinc <= 0 && !this.moveIntang() && this.state !== 'respawn' && this.state !== 'ultra' && !(this.state === 'ledge' && this.sf < this.ledgeInt); }
    moveIntang() { const m = this.move; return m && m.intang && this.mf >= m.intang[0] && this.mf <= m.intang[1]; }

    startMove(name, keepVel) {
      const m = this.moves[name];
      if (!m) return false;
      if (m.once && this.used[name] && !this.ground) return false;
      this.state = 'attack'; this.sf = 0;
      this.move = m; this.mname = name; this.mf = 0; this.charge = 0; this.chargeT = 0;
      this.hitLog = new Map();
      this.armor = 0;
      this.counterHit = null;
      this.mvar = {};
      if (m.once) this.used[name] = true;
      if (m.air && !this.ground) { /* conserva el impulso */ }
      else if (!keepVel && this.ground && !m.keepVel) this.vx *= m.slide !== undefined ? m.slide : 0.25;
      // girar al empezar: los ataques neutros/abajo/arriba miran hacia donde apuntas
      if (this.ground && Math.abs(this.ix) >= 0.5 && ['jab1', 'utilt', 'dtilt', 'nspec', 'dspec', 'uspec', 'usmash', 'dsmash', 'grab'].includes(name)) this.F = sign(this.ix);
      if (m.start) m.start(this, this.M);
      if (m.sfx) H.Audio.sfx(m.sfx);
      return true;
    }
    faceStick() { if (Math.abs(this.ix) > 0.3) this.F = sign(this.ix); }

    // ---------- bucle ----------
    update(M) {
      this.M = M;
      this.t++;
      if (this.flash > 0) this.flash--;
      if (this.freeze > 0) {
        this.freeze--;
        // durante el hitlag se conserva el búfer (no caduca)
        const r = this.raw;
        for (const b of H.Input.BTN) { const h = !!r.b[b]; if (h && !this.prevB[b]) this.buf[b] = BUFFER; this.prevB[b] = h; this.held[b] = h; }
        if (this.freeze === 0 && this.pendLaunch) this.launch();
        return;
      }
      if (this.state === 'ko' || this.state === 'out') { this.st_ko(M); return; }
      if (this.state === 'locked') { this.sf++; this.computePose(); return; }
      this.tickInput();
      if (this.intang > 0) this.intang--;
      if (this.invinc > 0) this.invinc--;
      if (this.ledgeCD > 0) this.ledgeCD--;
      if (this.dropT > 0) this.dropT--;
      if (this.techT > 0) this.techT--;
      if (this.techLock > 0) this.techLock--;
      if (this.trail > 0) this.trail--;
      if (this.state !== 'shield' && this.shieldHP < 50) this.shieldHP = Math.min(50, this.shieldHP + 0.09);
      if (this.burn > 0) { this.burn--; if (this.burn % 30 === 0) this.addDamage(1); if (this.t % 4 === 0) M.fx.ember(this.x + H.rand(-2, 2), this.y - H.rand(2, 12)); }
      if (this.healCD > 0) this.healCD--;
      if (this.poison > 0) { this.poison--; if (this.poison % 40 === 0) this.addDamage(1); }
      // tech: escudo pulsado durante el hitstun/caída
      if ((this.state === 'hitstun' || (this.state === 'air' && this.tumble)) && this.buf.shield === BUFFER && this.techLock <= 0) { this.techT = 20; this.techLock = 40; }
      this.sf++;
      const fn = this['st_' + this.state];
      if (fn) fn.call(this, M);
      this.physics(M);
      if (!this.ground) this.checkLedge(M);
      this.computePose();
    }

    // ---------- estados en suelo ----------
    groundActions(M, allowMove) {
      const ix = this.ix, iy = this.iy;
      if (this.tryUltra(M)) return true;
      if (this.pressed('grab')) { this.use('grab'); this.startMove(this.state === 'run' || (this.state === 'dash' && this.sf > 4) ? 'dashgrab' : 'grab'); return true; }
      if (this.pressed('special')) {
        this.use('special');
        if (iy <= -0.5) return this.startMove('uspec');
        if (iy >= 0.5) return this.startMove('dspec');
        if (Math.abs(ix) >= 0.5) { this.F = sign(ix); return this.startMove('sspec'); }
        return this.startMove('nspec');
      }
      const tapSmash = (H.settings.smashTap || this.cpu || !this.raw.digital) && this.pressed('attack') && ((this.flickX <= 3 && Math.abs(ix) >= 0.7) || (this.flickY <= 3 && iy >= 0.7));
      if (this.pressed('strong') || tapSmash) {
        const sx = this.pressed('strong') ? this.sdx : ix, sy = this.pressed('strong') ? this.sdy : iy;
        this.use('strong'); this.use('attack');
        if (sy <= -0.5 && Math.abs(sy) >= Math.abs(sx)) return this.startMove('usmash');
        if (sy >= 0.5 && Math.abs(sy) >= Math.abs(sx)) return this.startMove('dsmash');
        if (Math.abs(sx) > 0.3) this.F = sign(sx);
        return this.startMove('fsmash');
      }
      if (this.pressed('attack')) {
        this.use('attack');
        if (this.state === 'run' || (this.state === 'dash' && this.sf > 7 && !this.cpuTilt)) return this.startMove('dashatk', true);
        if (iy <= -0.5 && Math.abs(iy) >= Math.abs(ix) * 0.8) return this.startMove('utilt');
        if (iy >= 0.5) return this.startMove('dtilt');
        if (Math.abs(ix) >= 0.5) { this.F = sign(ix); return this.startMove('ftilt'); }
        return this.startMove('jab1');
      }
      if (this.pressed('jump')) { this.use('jump'); this.setState('jumpsquat'); return true; }
      if (this.held.shield) { this.setState('shield'); this.shieldT = 0; H.Audio.sfx('shield'); return true; }
      return false;
    }
    st_idle(M) {
      if (this.groundActions(M)) return;
      const ix = this.ix;
      if (this.iy >= 0.6) { this.setState('crouch'); if (this.ground && this.ground.soft && this.flickY <= 3) this.dropThrough(); return; }
      if (Math.abs(ix) >= 0.25) {
        if (!this.raw.digital && Math.abs(ix) < 0.7 && this.flickX > 3) { this.F = sign(ix); this.setState('walk'); }
        else { this.F = sign(ix); this.setState('dash'); this.vx = this.F * this.st.dashInit; M.fx.dust(this.x, this.y, -this.F); H.Audio.sfx('step'); }
        return;
      }
      this.vx = approach(this.vx, 0, this.st.traction);
    }
    st_walk(M) {
      if (this.groundActions(M)) return;
      const ix = this.ix;
      if (this.iy >= 0.6) return this.setState('crouch');
      if (Math.abs(ix) < 0.25) return this.setState('idle');
      if (Math.abs(ix) >= 0.7 && this.flickX <= 2) { this.F = sign(ix); this.setState('dash'); this.vx = this.F * this.st.dashInit; return; }
      this.F = sign(ix);
      this.vx = approach(this.vx, ix * this.st.walk, this.st.accel);
    }
    st_dash(M) {
      if (this.groundActions(M)) return;
      const ix = this.ix;
      if (Math.abs(ix) >= 0.5 && sign(ix) !== this.F) {
        // dash dance
        this.F = sign(ix); this.sf = 0; this.vx = this.F * this.st.dashInit; M.fx.dust(this.x, this.y, -this.F);
        return;
      }
      this.vx = this.F * Math.max(this.st.dashInit * (1 - this.sf / 40), Math.abs(this.vx) * 0.98);
      if (this.sf >= this.st.dashLen) {
        if (Math.abs(ix) >= 0.5) this.setState('run');
        else this.setState('idle');
      }
    }
    st_run(M) {
      if (this.groundActions(M)) return;
      const ix = this.ix;
      if (this.iy >= 0.6) { this.setState('crouch'); return; }
      if (Math.abs(ix) < 0.3) { this.setState('skid'); return; }
      if (sign(ix) !== this.F) { this.setState('skid'); this.turnRun = true; return; }
      this.vx = approach(this.vx, this.F * this.st.run, this.st.accel * 1.5);
      if (this.sf % 14 === 0) { H.Audio.sfx('step'); }
    }
    st_skid(M) {
      if (this.sf > 3 && this.pressed('jump')) { this.use('jump'); this.setState('jumpsquat'); return; }
      if (this.pressed('attack') || this.pressed('special') || this.pressed('strong') || this.pressed('grab')) { if (this.groundActions(M)) return; }
      this.vx = approach(this.vx, 0, this.st.traction * 1.6);
      if (this.sf === 1) M.fx.dust(this.x, this.y, this.F);
      if (this.sf >= 6 || Math.abs(this.vx) < 0.05) {
        if (this.turnRun) { this.F = -this.F; this.turnRun = false; this.setState(Math.abs(this.ix) > 0.5 ? 'run' : 'idle'); }
        else this.setState('idle');
      }
    }
    st_crouch(M) {
      this.vx = approach(this.vx, 0, this.st.traction);
      if (this.ground && this.ground.soft && this.iy >= 0.7 && this.flickY <= 2) return this.dropThrough();
      if (this.groundActions(M)) return;
      if (this.iy < 0.5) this.setState('idle');
    }
    dropThrough() {
      this.ground = null; this.dropT = 10; this.y += 0.5; this.vy = 0.5; this.setState('air');
    }
    st_jumpsquat(M) {
      this.vx = approach(this.vx, 0, this.st.traction * 0.5);
      // cancelar el salto con un ataque hacia arriba / especial
      if (this.pressed('special') && (this.iy <= -0.5 || this.tapJ)) { this.use('special'); this.startMove('uspec'); return; }
      if (this.pressed('strong') && this.sdy <= -0.5) { this.use('strong'); this.startMove('usmash'); return; }
      if (this.pressed('attack') && this.tapJ && this.iy <= -0.5) { this.use('attack'); this.startMove('utilt'); return; }
      if (this.pressed('grab')) { this.use('grab'); this.startMove('grab'); return; }
      if (this.sf >= this.st.jsq) {
        const full = this.tapJ ? this.iy <= -0.5 : this.held.jump;
        this.ground = null;
        this.vy = -(full ? this.st.jumpV : this.st.shortV);
        this.vx = clamp(this.vx * 0.85 + this.ix * this.st.air * 0.35, -this.st.air * 1.05, this.st.air * 1.05);
        this.setState('air');
        this.jumps = this.st.jumps;
        H.Audio.sfx('jump');
        M.fx.dust(this.x, this.y, 0);
      }
    }
    st_land(M) {
      this.vx = approach(this.vx, 0, this.st.traction);
      if (this.sf >= this.lag) {
        this.setState('idle');
        this.st_idle(M);
      }
    }

    // ---------- estados en el aire ----------
    airDrift(k) {
      k = k === undefined ? 1 : k;
      const ix = this.ix, max = this.st.air * k;
      if (Math.abs(ix) > 0.2) {
        const target = ix * max;
        if (Math.abs(this.vx) < max || sign(target) !== sign(this.vx)) this.vx = approach(this.vx, target, this.st.airAccel);
      } else this.vx = approach(this.vx, 0, this.st.airFric);
    }
    airActions(M) {
      const ix = this.ix, iy = this.iy;
      if (this.tryUltra(M)) return true;
      if (this.pressed('special')) {
        this.use('special');
        if (iy <= -0.5) return this.startMove('uspec') || true;
        if (iy >= 0.5) return this.startMove('dspec') || true;
        if (Math.abs(ix) >= 0.5) { this.F = sign(ix); return this.startMove('sspec') || true; }
        return this.startMove('nspec') || true;
      }
      if (this.pressed('attack') || this.pressed('strong')) {
        const st = this.pressed('strong');
        const sx = st ? this.sdx : ix, sy = st ? this.sdy : iy;
        this.use('attack'); this.use('strong');
        let n = 'nair';
        if (Math.abs(sy) >= 0.5 && Math.abs(sy) >= Math.abs(sx)) n = sy < 0 ? 'uair' : 'dair';
        else if (Math.abs(sx) >= 0.5) n = sign(sx) === this.F ? 'fair' : 'bair';
        return this.startMove(n);
      }
      if (this.pressed('jump') && this.jumps > 0) { this.use('jump'); this.doubleJump(M); return true; }
      if (this.pressed('shield') && !this.airdodged) { this.use('shield'); this.airDodge(M); return true; }
      return false;
    }
    doubleJump(M) {
      this.jumps--;
      this.vy = -this.st.djumpV;
      this.vx = this.ix * this.st.air * 0.95;
      if (Math.abs(this.ix) > 0.4 && this.def.djTurn !== false) this.F = sign(this.ix);
      this.ff = false;
      this.tumble = false;
      this.setState('air');
      this.djT = 0;
      H.Audio.sfx('djump');
      M.fx.ring(this.x, this.y, '#ffffff');
    }
    airDodge(M) {
      this.airdodged = true;
      this.tumble = false;
      this.setState('airdodge');
      const mag = Math.hypot(this.ix, this.iy);
      if (mag > 0.4) {
        const sp = 2.6;
        this.vx = (this.ix / mag) * sp; this.vy = (this.iy / mag) * sp;
        this.dodgeDir = true;
      } else { this.dodgeDir = false; this.vy *= 0.3; }
      H.Audio.sfx('roll');
    }
    st_air(M) {
      if (this.djT !== undefined) this.djT++;
      if (this.airActions(M)) return;
      this.airDrift();
      if (this.iy >= 0.7 && this.flickY <= 2 && this.vy > -0.4 && !this.ff) { this.ff = true; this.vy = this.st.ff; M.fx.spark(this.x, this.y - 8, '#fff', 0.5); }
    }
    st_airdodge(M) {
      if (this.sf <= 28) this.intang = Math.max(this.intang, this.sf >= 2 && this.sf <= 26 ? 1 : 0);
      if (this.dodgeDir) {
        if (this.sf < 18) { this.vx *= 0.9; this.vy *= 0.9; }
        else { this.vx *= 0.94; }
        this.noGrav = this.sf < 16;
      } else this.airDrift(0.5);
      if (this.sf >= 32) { this.noGrav = false; this.setState('air'); }
    }
    st_helpless(M) {
      this.airDrift(0.65);
      if (this.iy >= 0.7 && this.flickY <= 2 && this.vy > 0) { this.vy = this.st.ff; this.ff = true; }
    }

    // ---------- escudo ----------
    st_shield(M) {
      this.vx = approach(this.vx, 0, this.st.traction);
      this.shieldT++;
      if (this.sf > 1 && this.stun > 0) { this.stun--; return; }
      this.shieldHP -= 0.13;
      if (this.shieldHP <= 0) return this.shieldBreak(M);
      if (this.pressed('jump')) { this.use('jump'); this.setState('jumpsquat'); return; }
      if (this.pressed('grab') || this.pressed('attack')) { this.use('grab'); this.use('attack'); this.startMove('grab'); return; }
      if (this.pressed('special') && this.iy <= -0.5) { this.use('special'); this.startMove('uspec'); return; }
      if (this.pressed('strong') && this.sdy <= -0.5) { this.use('strong'); this.startMove('usmash'); return; }
      if (this.iy >= 0.7 && this.flickY <= 3) { this.startMove('spotdodge'); return; }
      if (Math.abs(this.ix) >= 0.7 && this.flickX <= 3) { const d = sign(this.ix); this.startMove(d === this.F ? 'rollF' : 'rollB'); return; }
      if (!this.held.shield && this.sf > 4) { this.setState('land'); this.lag = 7; }
    }
    shieldBreak(M) {
      this.shieldHP = 30;
      this.setState('hitstun');
      this.hitstun = 999;
      this.ground = null;
      this.vy = -2.8;
      this.breakFlag = true;
      H.Audio.sfx('break');
      M.fx.burst(this.x, this.y - 7, '#9fd3ff', 2);
      M.shake(6);
    }
    st_dizzy(M) {
      this.vx = approach(this.vx, 0, this.st.traction);
      // forcejear acorta el mareo
      for (const b of H.Input.BTN) if (this.buf[b] === BUFFER) this.dizzy -= 4;
      if (this.flickX === 0) this.dizzy -= 4;
      if (--this.dizzy <= 0) this.setState('idle');
    }

    // ---------- golpeado ----------
    st_hitstun(M) {
      if (this.breakFlag) return;
      this.hitstun--;
      if (this.hitstun <= 0) {
        if (this.ground) this.setState('idle');
        else { this.setState('air'); }
      }
    }
    st_down(M) {
      this.vx = approach(this.vx, 0, this.st.traction * 1.5);
      if (this.sf > 18) {
        if (this.pressed('attack')) { this.use('attack'); return this.startMove('getupAtk'); }
        if (Math.abs(this.ix) > 0.6) { this.F = -sign(this.ix); return this.startMove('getupRoll'); }
        if (this.iy < -0.5 || this.pressed('jump') || this.pressed('shield')) { this.use('jump'); return this.startMove('getup'); }
      }
      if (this.sf > 70) this.startMove('getup');
    }

    // ---------- agarres ----------
    st_grabbing(M) {
      const v = this.grabbed;
      this.vx = approach(this.vx, 0, this.st.traction);
      if (!v || v.grabber !== this || v.state !== 'grabbed') { this.grabbed = null; this.setState('idle'); return; }
      this.holdPos(v);
      if (this.sf < 4) return;
      const ix = this.ix, iy = this.iy;
      if (Math.abs(iy) >= 0.6 && Math.abs(iy) >= Math.abs(ix)) return this.startMove(iy < 0 ? 'uthrow' : 'dthrow');
      if (Math.abs(ix) >= 0.6) return this.startMove(sign(ix) === this.F ? 'fthrow' : 'bthrow');
      if (this.pressed('attack')) { this.use('attack'); return this.startMove('pummel'); }
      if (this.sf > 200) return this.startMove('fthrow');
    }
    holdPos(v) {
      v.x = this.x + this.F * this.st.grabDist;
      v.y = this.y - 0.5;
      v.F = -this.F;
      v.vx = v.vy = v.kbx = v.kby = 0;
      v.ground = this.ground;
    }
    st_grabbed(M) {
      const g = this.grabber;
      if (!g || g.grabbed !== this) { this.grabber = null; this.setState(this.ground ? 'idle' : 'air'); return; }
      // forcejeo
      let mash = 0;
      for (const b of H.Input.BTN) if (this.buf[b] === BUFFER) mash++;
      if (this.flickX === 0 || this.flickY === 0) mash++;
      this.grabTimer -= 1 + mash * 4;
      if (this.grabTimer <= 0 && !(g.state === 'attack' && g.move && g.move.throwF)) {
        g.grabbed = null; this.grabber = null;
        this.setState(this.ground ? 'idle' : 'air');
        this.kbx = -g.F * -1.2; this.kbx = g.F * 1.2; this.lag = 0;
        g.setState('land'); g.lag = 22; g.kbx = -g.F * 0.8;
        if (!this.ground) this.vy = -1.4;
      }
    }

    // ---------- orilla ----------
    checkLedge(M) {
      if (this.ledgeCD > 0) return;
      const s = this.state;
      const ok = s === 'air' || s === 'helpless' || (s === 'attack' && this.move && this.move.ledge !== undefined && this.mf >= this.move.ledge) || (s === 'airdodge' && this.sf > 6);
      if (!ok || this.vy + this.kby < -0.3 && !(s === 'attack')) return;
      if (s === 'air' && this.tumble && this.hitstun > 0) return;
      if (this.iy >= 0.6) return;
      for (const L of M.stage.ledges) {
        if (L.occ && L.occ !== this && L.occ.state === 'ledge') continue;
        const dx = (this.x - L.x) * -L.side; // >0 = fuera del escenario
        const dy = this.y - L.y;
        if (dx >= -2.5 && dx <= 11 && dy >= 1 && dy <= 19) {
          this.grabLedge(L, M);
          return;
        }
      }
    }
    grabLedge(L, M) {
      if (L.occ && L.occ !== this) L.occ = null;
      L.occ = this;
      this.ledge = L;
      this.setState('ledge');
      this.move = null;
      this.F = L.side === -1 ? 1 : -1;
      this.x = L.x + L.side * 2.6;
      this.y = L.y + 11;
      this.vx = this.vy = this.kbx = this.kby = 0;
      this.jumps = this.st.jumps;
      this.airdodged = false;
      this.used = {};
      this.ff = false;
      this.tumble = false;
      this.ledgeInt = this.ledgeRegrab === 0 ? 34 : this.ledgeRegrab < 3 ? 20 : this.ledgeRegrab < 5 ? 8 : 0;
      this.ledgeRegrab++;
      H.Audio.sfx('ledge');
    }
    leaveLedge() { if (this.ledge && this.ledge.occ === this) this.ledge.occ = null; }
    st_ledge(M) {
      const L = this.ledge;
      this.x = L.x + L.side * 2.6;
      this.y = L.y + 11;
      if (this.sf < 7) return;
      const toward = sign(this.ix) === -L.side ? 0 : sign(this.ix) === L.side ? 1 : -1; // 1 = hacia el escenario
      const ix = this.ix;
      const inward = (L.side === -1 && ix > 0.5) || (L.side === 1 && ix < -0.5);
      const outward = (L.side === -1 && ix < -0.5) || (L.side === 1 && ix > 0.5);
      if (this.pressed('jump') || (this.iy <= -0.7 && this.flickY <= 3 && this.tapJ)) {
        this.use('jump'); this.leaveLedge();
        this.ground = null; this.setState('air');
        this.y = L.y + 2; this.x = L.x + L.side * 1.0;
        this.vy = -this.st.djumpV * 1.05; this.vx = -L.side * 0.6;
        this.intang = 4;
        H.Audio.sfx('jump');
        return;
      }
      if (this.pressed('attack') || this.pressed('strong')) { this.use('attack'); this.use('strong'); this.leaveLedge(); return this.ledgeMove('ledgeAtk'); }
      if (this.pressed('shield')) { this.use('shield'); this.leaveLedge(); return this.ledgeMove('ledgeRoll'); }
      if (inward || (this.iy <= -0.5 && !H.settings.tapJump && !this.cpu)) { this.leaveLedge(); return this.ledgeMove('ledgeClimb'); }
      if (outward || this.iy >= 0.6) {
        this.leaveLedge(); this.setState('air'); this.ledgeCD = 26; this.y = L.y + 13; this.x += L.side * 1.5; this.vy = 0.2;
        return;
      }
      if (this.sf > 330) { this.leaveLedge(); this.setState('air'); this.ledgeCD = 40; this.y += 2; }
      void toward;
    }
    ledgeMove(n) {
      const L = this.ledge;
      this.startMove(n);
      this.mvar.L = L;
      this.mvar.sx = this.x; this.mvar.sy = this.y;
      this.ground = null;
      this.ledgeMoving = true;
    }

    // ---------- KO / reaparición ----------
    st_ko(M) {
      this.sf++;
      if (this.state === 'out') return;
      if (this.sf === 80) {
        if (this.stocks > 0) {
          const sp = M.stage.respawn;
          this.spawn(sp.x + (this.port - 1.5) * 12, sp.y, this.port % 2 ? -1 : 1);
          this.state = 'respawn';
          this.sf = 0;
          this.damage = 0;
          this.invinc = 0;
        } else this.state = 'out';
      }
    }
    st_respawn(M) {
      this.vx = this.vy = 0;
      const any = Math.abs(this.ix) > 0.5 || Math.abs(this.iy) > 0.5 || H.Input.BTN.some((b) => this.buf[b] > 0);
      if ((this.sf > 40 && any) || this.sf > 260) {
        this.setState('air');
        this.invinc = 120;
        if (this.iy > 0.5) this.vy = 1;
      }
    }

    // ---------- ataques ----------
    st_attack(M) {
      const m = this.move;
      // carga de smash
      if (m.charge !== undefined && this.mf === m.charge && this.chargeT < 60 && (this.held.attack || this.held.strong || (this.cpuCharge && this.chargeT < this.cpuCharge))) {
        this.chargeT++;
        if (this.chargeT === 1) H.Audio.sfx('charge');
        if (this.chargeT === 59) H.Audio.sfx('chargeFull');
        if (this.chargeT % 6 === 0) M.fx.spark(this.x + H.rand(-4, 4), this.y - H.rand(2, 12), '#fff2a0', 0.4);
        this.charge = this.chargeT;
        this.vx = approach(this.vx, 0, this.st.traction);
        return;
      }
      this.mf++;
      // B-reverse: durante el arranque de un especial (o mientras se carga) se puede voltear con la dirección
      if ((this.mname === 'nspec' || this.mname === 'dspec') && this.mf < (m.S || 6) + 1 && Math.abs(this.ix) >= 0.5 && sign(this.ix) !== this.F && !m.noTurn) {
        this.F = sign(this.ix);
        if (!this.ground) this.vx = -this.vx * 0.8;
      }
      if (m.armor && this.mf >= m.armor[0] && this.mf <= m.armor[1]) this.armor = m.armorK || 999; else this.armor = 0;
      // movimiento declarativo
      if (m.vel) for (const v of m.vel) {
        if (this.mf >= v[0] && this.mf <= v[1]) {
          if (v[2] !== null && v[2] !== undefined) this.vx = this.F * v[2];
          if (v[3] !== null && v[3] !== undefined) { this.vy = v[3]; if (v[3] < 0) this.ground = null; }
        }
      }
      if (m.frame) m.frame(this, M, this.mf);
      if (this.state !== 'attack' || this.move !== m) return;
      // ataques de jab encadenados
      if (m.next && this.mf >= m.next[1] && this.pressed('attack')) {
        this.use('attack');
        if (m.next[0] === 'rapid' ? this.moves.rapid : true) { this.startMove(m.next[0]); return; }
      }
      if (this.ground) {
        if (!m.vel || !m.vel.some((v) => this.mf >= v[0] && this.mf <= v[1] && v[2] !== null)) this.vx = approach(this.vx, 0, this.st.traction * (m.slideK || 1));
      } else {
        if (m.drift !== false) this.airDrift(m.drift || 1);
        if (this.iy >= 0.7 && this.flickY <= 2 && this.vy > -0.3 && m.air && !this.ff) { this.ff = true; this.vy = this.st.ff; }
      }
      // ledge get-ups: posición guiada
      if (this.ledgeMoving && this.mvar.L) {
        const L = this.mvar.L, k = Math.min(1, this.mf / (m.climbT || 20));
        const tx = L.x - L.side * (m.climbX || 4);
        this.x = H.lerp(this.mvar.sx, tx, H.ease.out(k));
        this.y = H.lerp(this.mvar.sy, L.y, H.ease.out(Math.min(1, k * 1.6)));
        this.vx = this.vy = 0;
        if (k >= 1) { this.ground = L.plat; this.y = L.y; this.ledgeMoving = false; }
      }
      // IASA: permite actuar antes de que termine
      const iasa = m.iasa || m.T;
      if (this.mf >= iasa && this.mf < m.T) {
        if (this.ground ? this.groundActionsIASA(M) : this.airActions(M)) return;
      }
      if (this.mf >= m.T) this.endMove(M);
    }
    groundActionsIASA(M) {
      if (Math.abs(this.ix) > 0.5 || this.iy > 0.6) { this.setState('idle'); this.st_idle(M); return true; }
      return this.groundActions(M);
    }
    endMove(M) {
      const m = this.move;
      this.ledgeMoving = false;
      if (m && m.end) m.end(this, M);
      if (this.state !== 'attack' || this.move !== m) return;
      if (this.ground) this.setState(m.endState || (m.crouchEnd ? 'crouch' : 'idle'));
      else this.setState(m.helpless ? 'helpless' : 'air');
      this.armor = 0;
      this.noGrav = false;
      this.gravK = 1;
    }

    // ---------- física ----------
    physics(M) {
      const st = this.st;
      // decaimiento del knockback
      const km = Math.hypot(this.kbx, this.kby);
      if (km > 0) {
        const nm = Math.max(0, km - DECAY);
        this.kbx *= nm / km; this.kby *= nm / km;
        if (this.ground && this.kby >= 0) { this.kbx = approach(this.kbx, 0, st.traction * 0.8); this.kby = 0; }
      }
      if (this.state === 'grabbed' || this.state === 'ledge' || this.state === 'respawn' || this.state === 'ultra' || this.state === 'locked') return;
      const m = this.state === 'attack' ? this.move : null;
      if (!this.ground) {
        const noG = this.noGrav || (m && m.grav === 0);
        if (!noG) {
          const g = st.grav * (m && m.grav !== undefined ? m.grav : 1) * (this.gravK || 1);
          const cap = this.ff ? st.ff : st.fall * (m && m.fallK ? m.fallK : 1);
          if (this.vy < cap) this.vy = Math.min(cap, this.vy + g);
          else if (!this.ff) this.vy = approach(this.vy, cap, g * 2);
        }
      }
      const px = this.x, py = this.y;
      this.x += this.vx + this.kbx;
      this.y += this.vy + this.kby;
      const S = M.stage;
      if (this.ground) {
        const P = this.ground;
        if (this.kby < -0.01 || this.vy < -0.01) { this.ground = null; }
        else {
          this.y = P.y;
          if (this.x < P.x1 || this.x > P.x2) {
            const keep = this.state === 'attack' ? !(m && m.offEdge) : ['idle', 'shield', 'crouch', 'land', 'dizzy', 'down', 'jumpsquat', 'grabbing', 'skid'].includes(this.state);
            if (keep && this.state !== 'hitstun') {
              this.x = clamp(this.x, P.x1, P.x2);
              if (this.state === 'skid' || this.state === 'idle') this.vx = 0;
            } else {
              this.ground = null;
              if (['walk', 'dash', 'run', 'skid'].includes(this.state)) this.setState('air');
              this.vy = 0.2;
            }
          }
        }
      }
      if (!this.ground) {
        // aterrizaje
        const fall = this.y - py;
        if (fall >= 0) {
          for (const P of S.plats) {
            if (P.soft && (this.dropT > 0 || (this.iy >= 0.7 && this.state !== 'hitstun' && !(this.state === 'attack')))) continue;
            if (py <= (P.oy !== undefined && P.oy > P.y ? P.oy : P.y) + 0.05 && this.y >= P.y && this.x >= P.x1 - 0.5 && this.x <= P.x2 + 0.5) {
              this.y = P.y;
              this.land(P, M, fall);
              break;
            }
          }
        }
        // paredes y techo del bloque principal
        if (!this.ground) for (const P of S.plats) {
          if (P.soft) continue;
          const hw = 2.2, top = P.y, bot = P.y + P.depth;
          if (this.y > top + 0.3 && this.y - 9 < bot && this.x > P.x1 - hw && this.x < P.x2 + hw) {
            const eL = this.x - P.x1, eR = P.x2 - this.x;
            if (py - 9 >= bot - 0.5 && this.y - 9 < bot && Math.min(eL, eR) < 8 && this.vy + this.kby < 0 && this.state !== 'hitstun') {
              // subiendo pegado a la orilla: deslizarse hacia fuera en vez de chocar con la parte de abajo
              if (eL < eR) this.x = P.x1 - hw; else this.x = P.x2 + hw;
            } else if (py - 9 >= bot - 0.5 && this.y - 9 < bot) { this.y = bot + 9; if (this.vy < 0) this.vy = 0; if (this.kby < 0) this.kby = -this.kby * 0.5; }
            else if (px <= P.x1 - hw + 0.01 || (this.x < (P.x1 + P.x2) / 2 && px < P.x1)) { this.x = P.x1 - hw; if (this.kbx > 0) this.kbx = -this.kbx * 0.5; this.vx = Math.min(this.vx, 0); }
            else if (px >= P.x2 + hw - 0.01 || (this.x > (P.x1 + P.x2) / 2 && px > P.x2)) { this.x = P.x2 + hw; if (this.kbx < 0) this.kbx = -this.kbx * 0.5; this.vx = Math.max(this.vx, 0); }
            else { this.y = top; this.land(P, M, 1); }
          }
        }
      }
    }
    land(P, M, fall) {
      const prev = this.state;
      this.ground = P;
      this.vy = 0;
      this.ff = false;
      this.jumps = this.st.jumps;
      this.airdodged = false;
      this.used = {};
      this.ledgeRegrab = 0;
      this.noGrav = false;
      this.djT = undefined;
      const kbm = Math.hypot(this.kbx, this.kby);
      if (prev === 'hitstun' || (prev === 'air' && this.tumble)) {
        if (this.breakFlag) { this.breakFlag = false; this.setState('dizzy'); this.dizzy = 150; this.kbx = this.kby = 0; return; }
        if (this.techT > 0) {
          this.kbx = this.kby = 0; this.hitstun = 0; this.tumble = false;
          const d = Math.abs(this.ix) > 0.5 ? sign(this.ix) : 0;
          if (d) { this.F = -d; this.startMove('techRoll'); } else this.startMove('tech');
          M.fx.ring(this.x, this.y - 3, '#bfe6ff');
          H.Audio.sfx('shield');
          return;
        }
        if (this.kby > 1.2 || kbm > 2.2) {
          // rebote
          this.ground = null;
          this.kby = -Math.abs(this.kby) * 0.55;
          this.vy = -0.5;
          M.fx.dust(this.x, this.y, 0, 1.5);
          H.Audio.sfx('land');
          return;
        }
        if (this.tumble || this.hitstun > 8) {
          this.kby = 0;
          this.hitstun = 0; this.tumble = false;
          this.setState('down');
          M.fx.dust(this.x, this.y, 0, 1.3);
          H.Audio.sfx('land');
          return;
        }
        this.kby = 0;
        if (this.hitstun > 0) return; // sigue aturdido, ahora en el suelo
        this.setState('land'); this.lag = 4;
        return;
      }
      this.kby = 0;
      if (prev === 'attack') {
        const m = this.move;
        if (m.landKeep) { if (m.land) m.land(this, M); return; }
        if (m.land) { if (m.land(this, M) === true) return; }
        let lag;
        if (m.air) {
          const ac = m.ac || [Math.max(1, (m.S || 1) - 2), m.E + 3];
          lag = this.mf < ac[0] || this.mf > ac[1] ? 4 : m.landLag || 10;
        } else lag = m.helpless ? 16 : m.landLag || 8;
        this.setState('land'); this.lag = lag;
        M.fx.dust(this.x, this.y, 0);
        return;
      }
      if (prev === 'helpless') { this.setState('land'); this.lag = 16; M.fx.dust(this.x, this.y, 0); return; }
      if (prev === 'airdodge') { this.setState('land'); this.lag = this.dodgeDir ? 10 : 4; return; }
      if (prev === 'air') {
        this.setState('land'); this.lag = 3;
        if (fall > 1.2) { M.fx.dust(this.x, this.y, 0); H.Audio.sfx('land'); }
        return;
      }
      if (prev === 'grabbed' || prev === 'respawn') return;
    }

    gainMeter(v) {
      if (this.ultraCharged) return;
      this.meter = Math.min(100, this.meter + v);
      if (this.meter >= 100) { this.ultraCharged = true; H.Audio.sfx('ultraReady'); }
    }
    // ---------- recibir daño ----------
    addDamage(d) {
      this.damage = Math.min(999, this.damage + d);
      this.stats.taken += d;
    }
    // Aplica un golpe. h: {d,a,bk,kg,fk,fx,lag,dir}; src: luchador atacante (o null)
    takeHit(h, src, dir, M, opt) {
      opt = opt || {};
      const dmg = h.d * (opt.mul || 1);
      if (this.state === 'grabbing' && this.grabbed) { const v = this.grabbed; this.grabbed = null; v.grabber = null; v.setState(v.ground ? 'idle' : 'air'); }
      if (this.state === 'grabbed' && this.grabber && !opt.throw) { /* golpe a alguien agarrado: sigue */ }
      this.leaveLedge();
      this.addDamage(dmg);
      if (src && src !== this) { src.stats.dealt += dmg; if (M.meterOn && !src.demon) src.gainMeter(dmg * 0.5); }
      if (M.meterOn && !this.demon) this.gainMeter(dmg * 0.25);
      if (src) this.lastHit = { by: src, t: M.frame, mv: (src.move && src.mname) || (opt.throw ? 'throw' : h.name || 'proj'), kb: 0 };
      this.flash = 6;
      if (h.burn) this.burn = Math.max(this.burn, h.burn);
      if (h.poison) this.poison = Math.max(this.poison, h.poison);
      // armadura
      let kb = H.calcKB(this.damage, dmg, this.st.weight, h.kg === undefined ? 100 : h.kg, h.bk || 0, h.fk) * this.kbTake * (opt.kbMul || 1);
      if (this.armor && kb < this.armor && !opt.throw) {
        const lag = Math.min(14, Math.floor(dmg * 0.4 + 3));
        this.freeze = lag;
        return { lag, armored: true };
      }
      // ángulo
      let a = h.a === undefined ? 361 : h.a;
      if (a === 361) a = this.ground ? (kb < 60 ? 0 : Math.min(40, (kb - 60) * 0.8)) : 42;
      const r = a * H.D2R;
      let lx = Math.cos(r) * dir, ly = -Math.sin(r);
      // hitlag más corto que antes: el golpe se siente, pero el juego no se queda tieso
      let lagF = Math.floor((dmg * 0.45 + 4) * (h.lag || 1));
      lagF = clamp(lagF, 3, 18);
      if (h.stun) {
        // aturdimiento sin lanzamiento (red, luz, etc.)
        this.setState('hitstun'); this.hitstun = h.stun; this.tumble = false;
        this.kbx = dir * 0.3; this.kby = this.ground ? 0 : -0.3;
        this.freeze = lagF;
        return { lag: lagF, kb };
      }
      const spd = kb * LAUNCH;
      this.pendLaunch = { lx, ly, spd, kb, a };
      this.freeze = lagF;
      this.vx = 0; this.vy = 0; this.kbx = 0; this.kby = 0;
      this.ff = false;
      this.move = null;
      this.state = 'hitstun';
      this.sf = 0;
      this.hitstun = Math.floor(kb * 0.4);
      this.tumble = kb > 80;
      this.breakFlag = false;
      if (this.grabber && !opt.throw) { const g = this.grabber; g.grabbed = null; this.grabber = null; }
      return { lag: lagF, kb, spd };
    }
    launch() {
      const L = this.pendLaunch;
      this.pendLaunch = null;
      let { lx, ly, spd } = L;
      // DI: girar hasta 15° hacia la perpendicular del stick
      const sx = this.raw.x || 0, sy = this.raw.y || 0;
      if ((sx || sy) && spd > 0.8) {
        const cross = lx * sy - ly * sx;
        const mag = Math.hypot(sx, sy) || 1;
        const ang = clamp(cross / mag, -1, 1) * 15 * H.D2R;
        const c = Math.cos(ang), s = Math.sin(ang);
        const nx = lx * c - ly * s, ny = lx * s + ly * c;
        lx = nx; ly = ny;
      }
      // golpes débiles en suelo: se queda en el suelo
      if (this.ground && ly > -0.2 && spd < 2.2 && L.a < 180) { ly = 0; }
      if (this.ground && ly > 0) ly = -ly * 0.8; // meteoro contra el suelo: rebota hacia arriba
      this.kbx = lx * spd;
      this.kby = ly * spd;
      if (this.kby < -0.01) this.ground = null;
      if (spd > 2.6) this.trail = Math.floor(this.hitstun * 0.8);
    }

    // ---------- pose y cajas ----------
    computePose() {
      this.pose = H.poseFor(this);
      const wpn = this.wpnNow();
      this.pts = H.fk(this.pose, this.app, this.F, !!this.ground || this.state === 'respawn' || this.state === 'grabbed' && this.grabber && !!this.grabber.ground, wpn);
    }
    wpnNow() {
      if (this.state === 'ultra' && this.wpnU) return this.wpnU;
      const m = this.state === 'attack' ? this.move : null;
      if (m && m.wpn !== undefined) return typeof m.wpn === 'function' ? m.wpn(this) : m.wpn;
      return this.app.wpn;
    }
    hurtbox() {
      const p = this.pts;
      if (!p) return [this.x - 2.5, this.y - 13, this.x + 2.5, this.y];
      let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
      for (const k of ['head', 'neck', 'hip', 'kF', 'kB', 'fF', 'fB', 'body']) {
        const q = p[k];
        if (q[0] < x1) x1 = q[0]; if (q[0] > x2) x2 = q[0];
        if (q[1] < y1) y1 = q[1]; if (q[1] > y2) y2 = q[1];
      }
      y1 -= p.hr;
      x1 = Math.min(x1, p.head[0] - p.hr); x2 = Math.max(x2, p.head[0] + p.hr);
      return [this.x + Math.min(x1, -2.2) - 1.1, this.y + y1 - 0.6, this.x + Math.max(x2, 2.2) + 1.1, this.y + y2 + 0.3];
    }
    // Cajas de golpe activas en este cuadro
    activeHits() {
      if (this.state !== 'attack' || !this.move || !this.move.hits) return null;
      const out = [];
      for (const h of this.move.hits) {
        if (this.mf < h.f[0] || this.mf > h.f[1]) continue;
        const base = h.b ? this.pts[h.b] : [0, 0];
        out.push({ h, x: this.x + base[0] + (h.x || 0) * this.F, y: this.y + base[1] + (h.y || 0), r: (h.r * (h.grab ? 1.5 : 1.3) + 0.4) * (this.app.scale || 1) });
      }
      return out;
    }
  }
  H.Fighter = Fighter;
  H.PORT_COLORS = ['#e8413c', '#3c8ee8', '#e8c23c', '#3cbf5a'];
})();
