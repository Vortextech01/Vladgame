/* LA ESCALERA DIVINA — modo arcade: subir los ocho peldaños sin morir */
'use strict';
(function () {
  const G = window.G, A = G.Art, T = 16, W = G.W, H = G.H, S = 3;
  const AR = G.Arcade, Gm = G.Game, TL = G.TL;
  const L = (es, en) => G.L(es, en);
  const F = '"EB Garamond", Georgia, "Times New Roman", serif';
  const FT = '"Pirata One", "UnifrakturMaguntia", Georgia, serif';
  const KEY = 'escalera_divina_v1';
  const tx = (pair) => (G.lang === 'en' ? pair[1] : pair[0]);

  // ---------- Guardado propio (no toca la partida de Vlad) ----------
  AR.load = function () {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    AR.data = Object.assign({ weapons: ['base'], michael: false, best: {}, wins: 0, runs: 0, bestRung: {} }, s || {});
  };
  AR.store = function () { try { localStorage.setItem(KEY, JSON.stringify(AR.data)); } catch (e) { /* sin almacenamiento */ } };
  AR.load();

  // ---------- Textos de jefes y salas ----------
  const origRoomName = G.T.roomName, origBossName = G.T.bossName;
  G.T.roomName = (id) => { const d = G.ROOMS[id]; return d && d.nameEn ? L(d.name, d.nameEn) : origRoomName(id); };
  G.T.bossName = (e) => (e.nameEn ? L(e.bossName, e.nameEn) : origBossName(e));
  Gm.bossLine = function () {
    const b = this.boss;
    if (b && b.passion) this.toastObj = { text: tx(b.passion.line), t: -2.5 };
  };
  Gm.writeSave = function () {};

  // ---------- Tipos de enemigo nuevos ----------
  G.ETYPES.imp = { spec: 'imp', w: 12, h: 13, hp: 18, dmg: 14, reward: 0, speed: 70, sight: 220 };
  G.ETYPES.demon = { spec: 'd_gula', w: 24, h: 54, hp: 800, dmg: 24, reward: 0, speed: 60, sight: 600, heavy: true, arena: true, bossName: 'Pasión' };
  G.POSE.imp = () => {};

  const EP = G.Enemy.prototype;
  const origDraw = EP.draw;
  EP.draw = function (c) {
    if (!this.customDraw && !(this.specObj || A.SPECS[this.spec])) return; // nunca romper el juego por un dibujo que falte
    if (this.alphaMul != null && this.alphaMul < 1) {
      if (this.alphaMul <= 0.02) return;
      c.save(); c.globalAlpha = this.alphaMul; origDraw.call(this, c); c.restore();
    } else origDraw.call(this, c);
    if (this.state === 'nap') A.R(c, this.x + 10, this.y - this.h - 6 - (this.t * 10) % 10, 3, 3, '#c0c0d0');
  };

  // Diablillo volador
  G.AI.imp = function (dt) {
    const p = this.P;
    const dx = p.x - this.x, dy = p.y - 18 - this.y;
    switch (this.state) {
      case 'patrol':
        this.vx = (this.home + Math.sin(this.t * 1.3) * 14 - this.x) * 3;
        this.vy = (this.homeY + Math.sin(this.t * 2.1) * 6 - this.y) * 3;
        this.face = dx < 0 ? -1 : 1;
        if (Math.hypot(dx, dy) < 105 && this.cd <= 0 && p.state !== 'dead') { this.setState('windup'); this.telegraph(false); this.tx = p.x; this.ty = p.y - 14; }
        break;
      case 'windup':
        this.vx *= 0.85; this.vy = -18; this.faceP();
        if (this.st >= 0.55) {
          const a = Math.atan2(this.ty - this.y, this.tx - this.x);
          this.vx = Math.cos(a) * 230; this.vy = Math.sin(a) * 230;
          this.setState('swoop');
        }
        break;
      case 'swoop':
        this.tryHit(G.bodyBox(this, 3), this.dmg, true);
        if (this.st >= 0.45 || this.hitWall) { this.setState('recover'); this.cd = G.rand(1.4, 2.2); }
        break;
      case 'recover': case 'chase':
        this.vx = (this.home - this.x) * 2.5; this.vy = (this.homeY - this.y) * 2.5;
        if (this.st >= 0.9) this.setState('patrol');
        break;
    }
  };

  // ---------- Los demonios de las pasiones ----------
  function pickMove(e, adx) {
    const opts = e.moves.filter((m) => (m.ph || 1) <= e.phase && (!m.r || adx < m.r));
    let tot = 0;
    for (const m of opts) tot += m.w;
    let r = Math.random() * tot;
    for (const m of opts) { r -= m.w; if (r <= 0) return m.m; }
    return 'combo';
  }
  const RED = { dash: 1, leap: 1, pull: 1, coins: 1, tears: 1, slow: 1, summon: 1, firerain: 1, nap: 1 };
  function fan(e, n, spread, speed, col, dmg, extra) {
    const p = e.P;
    const sx = e.x + e.face * 10, sy = e.y - e.h * 0.6;
    const base = Math.atan2(p.y - 16 - sy, p.x - sx);
    for (let i = 0; i < n; i++) {
      const a = base + (i - (n - 1) / 2) * spread;
      Gm.projs.push(new G.Proj(Object.assign({ type: 'orbp', x: sx, y: sy, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, dmg, w: 7, h: 7, r: 3, col, life: 4, parryable: true }, extra || {})));
    }
  }
  function rain(e, n, kind) {
    const p = e.P;
    for (let i = 0; i < n; i++) {
      const x = G.clamp(p.x + (i - (n - 1) / 2) * 34 + G.rand(-6, 6), 40, Gm.room.w * T - 40);
      const gy = Gm.groundAt(x, 40);
      if (gy == null) continue;
      Gm.marks.push({
        x, y: gy, t: 0, delay: 0.9 + i * 0.08, cannon: kind !== 'tears',
        spawn: (m) => {
          if (kind === 'tears') Gm.projs.push(new G.Proj({ type: 'orbp', x: m.x, y: Gm.cam.y - 8, vx: 0, vy: 380, dmg: 16, w: 6, h: 8, r: 2, col: '#80b0ff', parryable: false, life: 3 }));
          else Gm.projs.push(new G.Proj({ type: 'ball', x: m.x, y: Gm.cam.y - 10, vx: 0, vy: 480, dmg: 22, w: 10, h: 10, col: kind === 'coins' ? '#e6c25a' : '#ff7a2a', coin: kind === 'coins', parryable: false, life: 3 }));
        },
      });
    }
  }
  function doCast(e, kind) {
    const p = e.P;
    switch (kind) {
      case 'bile': {
        for (let i = 0; i < 3; i++) {
          const tt = 0.8 + i * 0.15;
          Gm.projs.push(new G.Proj({ type: 'orbp', x: e.x + e.face * 12, y: e.y - e.h * 0.55, vx: (p.x - e.x) / tt, vy: -330 + i * 40, grav: 600, dmg: 18, w: 8, h: 8, r: 4, col: '#a8c040', life: 4, parryable: true }));
        }
        G.Audio.sfx('swing2');
        break;
      }
      case 'charm':
        fan(e, e.phase > 1 ? 3 : 1, 0.25, 150, '#ff70c0', 10, { r: 4, onHit: (pl) => { if (pl.wflags && pl.wflags.antiCharm) { Gm.toast(L('Tu mirada está limpia: el hechizo no te toca.', 'Your gaze is pure: the spell cannot touch you.')); return; } pl.charmT = 3; Gm.toast(L('¡Hechizado! Tus controles se invierten.', 'Charmed! Your controls are reversed.')); } });
        G.Audio.sfx('glint');
        break;
      case 'coinfan': fan(e, 5, 0.18, 220, '#e6c25a', 16, { coin: true }); G.Audio.sfx('coin'); break;
      case 'firefan': fan(e, e.phase > 1 ? 7 : 5, 0.16, 230, '#ff7a2a', 18); G.Audio.sfx('swing2'); break;
      case 'tearfan': fan(e, 3, 0.2, 170, '#80b0ff', 15); break;
      case 'featherfan': fan(e, 5, 0.12, 300, '#40c0b0', 15, { r: 2 }); G.Audio.sfx('swing'); break;
      case 'coins': rain(e, 6, 'coins'); G.Audio.sfx('coin'); break;
      case 'tears': rain(e, 7, 'tears'); break;
      case 'firerain': rain(e, 7, 'fire'); G.Audio.sfx('roar'); break;
      case 'slow':
        Gm.slowZones.push({ x: p.x, y: p.y - 16, r: 64, t: 5 });
        G.Audio.sfx('death');
        break;
      case 'summon': {
        const alive = Gm.enemies.filter((o) => o.isSummon && !o.dead).length;
        for (let i = 0; i < Math.min(2, 3 - alive); i++) {
          const im = new G.Enemy('imp', e.x + (i ? 60 : -60), e.y - 70, 'summon');
          setupImp(im); im.isSummon = true; im.homeY = e.y - 80;
          Gm.enemies.push(im);
        }
        G.Audio.sfx('roar');
        break;
      }
      case 'decoys': {
        for (const off of [-90, 90]) {
          const d = new G.Enemy('demon', G.clamp(p.x + off, 50, Gm.room.w * T - 50), e.y, 'decoy');
          setupDemon(d, e.passion); d.isDecoy = true; d.isSummon = true; d.hp = d.maxHp = 1; d.dmg = Math.round(e.dmg * 0.6); if (Gm.prepDemon) Gm.prepDemon(d);
          d.moves = [{ m: 'combo', w: 1 }]; d.state = 'chase'; d.alphaMul = 0.75; d.cd = G.rand(0.5, 1.2);
          Gm.enemies.push(d);
          Gm.ring(d.x, d.y - 30, e.passion.color);
        }
        break;
      }
    }
  }
  G.POSE.demon = function (p) {
    G.bossPose.call(this, p);
    if (this.state === 'cast' || this.state === 'pull') { p.arm = -1.7; p.arm2 = -1.2; p.wAng = -1.5; p.lean = -1; }
    if (this.state === 'nap') { p.arm = 1.5; p.arm2 = 1.5; p.wAng = 1.6; p.crouch = 3; p.lean = 2; }
  };
  G.AI.demon = function (dt) {
    if (G.bossCommon.call(this)) return;
    const p = this.P, dx = p.x - this.x, adx = Math.abs(dx);
    let sp = 1 + (this.phase - 1) * 0.15;
    if (this.enrage) sp += (1 - this.hp / this.maxHp) * 0.6;
    if (this.hover) this.vy = (this.homeY + Math.sin(this.t * 1.5) * 8 - this.y) * 3;
    if (this.alphaMul != null && this.state !== 'tele' && !this.isDecoy) this.alphaMul = Math.min(1, this.alphaMul + dt * 3);
    switch (this.state) {
      case 'chase':
        this.faceP();
        if (adx > 62 && !this.edgeAhead()) { this.vx = this.face * this.speed * sp; this.walkT += dt * 0.8; } else this.vx = 0;
        if (this.cd <= 0) {
          const m = pickMove(this, adx);
          this.move = m;
          if (m === 'combo') { this.combo = 0; this.setState('windup'); this.telegraph(false); }
          else if (m === 'dash') { this.setState('dashPrep'); this.telegraph(true); }
          else if (m === 'leap') { this.setState('leapPrep'); this.telegraph(true); }
          else if (m === 'pull') { this.setState('pull'); this.telegraph(true); }
          else if (m === 'teleport') { this.setState('tele'); G.Audio.sfx('dash'); }
          else if (m === 'nap') { this.setState('nap'); }
          else { this.setState('cast'); this.telegraph(!!RED[m]); }
        }
        break;
      case 'windup':
        this.vx = 0; if (this.st < 0.2) this.faceP();
        if (this.st >= (this.combo ? 0.3 : 0.5) / sp) this.setState('strike');
        break;
      case 'strike': {
        this.vx = this.st < 0.1 ? this.face * 150 : G.approach(this.vx, 0, 900 * dt);
        const reach = this.reach || 30 * (this.scale || 1) + 8;
        if (this.st > 0.04 && this.st < 0.17) this.tryHit(this.strikeBox(reach, this.h + 4, 0), this.dmg, true);
        if (this.st >= 0.3) G.comboStep(this, this.isDecoy ? 1 : this.phase + 1, 0.5, 0.9);
        break;
      }
      case 'dashPrep':
        this.vx = 0; this.faceP();
        if (this.st >= 0.6 / sp) { this.setState('dash'); G.Audio.sfx('dash'); }
        break;
      case 'dash':
        this.vx = this.face * 400;
        if (this.st % 0.05 < dt) Gm.ghost(this);
        this.tryHit(G.bodyBox(this, 10), this.dmg + 4, false);
        if (this.hitWall || this.st >= 0.5) { this.vx = 0; this.cd = G.rand(0.4, 0.8); this.setState('recover'); }
        break;
      case 'leapPrep':
        this.vx = 0; this.faceP();
        if (this.st >= 0.5 / sp) { this.vy = -430; this.vx = G.clamp(dx / 0.9, -270, 270); this.onGround = false; this.noGrav = false; this.setState('leap'); }
        break;
      case 'leap':
        if (this.onGround && this.st > 0.1) {
          this.vx = 0; Gm.slam(this.x, this.y, 64, this.dmg); Gm.wave(this.x, this.y, -1); Gm.wave(this.x, this.y, 1);
          this.noGrav = !!this.hover; this.cd = G.rand(0.6, 1.0) / sp; this.setState('recover');
        }
        break;
      case 'pull':
        this.vx = 0; this.faceP();
        if (p.state !== 'dash' && p.state !== 'dead' && !(p.wflags && p.wflags.antiPull)) p.x += Math.sign(this.x - p.x) * 95 * dt;
        if (p.wflags && p.wflags.antiPull && this.st < dt * 1.5) Gm.toast(L('El ayuno te sostiene: no te arrastra.', 'Fasting holds you firm: it cannot drag you.'));
        if (Math.random() < 0.6) Gm.part({ x: p.x + G.rand(-20, 20), y: p.y - G.rand(0, 30), vx: Math.sign(this.x - p.x) * 120, vy: 0, life: 0.4, col: this.passion.color, sz: 1 });
        if (this.st >= 1.7) { this.combo = 0; this.setState('windup'); this.telegraph(false); }
        break;
      case 'tele':
        this.vx = 0;
        this.alphaMul = Math.max(0, 1 - this.st / 0.3);
        if (this.st >= 0.4) {
          this.x = G.clamp(p.x - p.face * 46, 40, Gm.room.w * T - 40);
          if (this.hover) this.y = this.homeY;
          this.faceP(); this.alphaMul = 0.1;
          this.combo = 0; this.setState('windup'); this.telegraph(false);
          this.st = 0.18;
        }
        break;
      case 'nap':
        this.vx = 0;
        if (this.st >= 1.6) { this.setState('dashPrep'); this.st = 0.35; this.telegraph(true); }
        break;
      case 'cast':
        this.vx = 0;
        if (this.st >= 0.55 / sp && !this.hitDone) { this.hitDone = true; doCast(this, this.move); }
        if (this.st >= 0.9 / sp) { this.cd = G.rand(0.5, 1.0) / sp; this.setState('recover'); }
        break;
      case 'recover':
        this.vx = G.approach(this.vx, 0, 900 * dt);
        if (this.st >= 0.8 / sp) this.setState('chase');
        break;
    }
  };
  function setupDemon(e, P_) {
    Object.assign(e, {
      passion: P_, spec: P_.spec, hp: P_.hp, maxHp: P_.hp, dmg: P_.dmg, speed: P_.speed, scale: P_.scale, w: P_.w, h: P_.h,
      phases: P_.phases, blocks: !!P_.blocks, enrage: !!P_.enrage, hover: !!P_.hover, moves: P_.moves, bossName: P_.name[0] + ', ' + P_.title[0],
      nameEn: P_.name[1] + ', ' + P_.title[1], noGrav: !!P_.hover, alphaMul: 1,
    });
    e.homeY = e.y - (P_.hover ? 22 : 0);
    if (P_.hover) e.y = e.homeY;
  }
  function setupImp(e) {
    e.noGrav = true; e.homeY = e.y - 6; e.y = e.homeY; e.isImp = true;
    e.customDraw = function (c) {
      if (this.dead) { if (this.deathT < 0.3) A.imp(c, this.x, this.y, this.face, this.t, '#ffffff'); return; }
      A.imp(c, this.x, this.y, this.face, this.t, this.flash > 0 ? '#ffffff' : this.glint > 0 ? this.glintCol : null);
    };
  }

  // ---------- Carga de salas: objetos especiales ----------
  Gm.extraChar = function (room, ch, x, y, px, py) {
    room.orbs = room.orbs || []; room.emitters = room.emitters || [];
    switch (ch) {
      case 'o': room.orbs.push({ x: px, y: py - 8, cd: 0 }); return 0;
      case '<': room.emitters.push({ x: px, y: py - 8, dir: -1, t: Math.random() * 1.2, period: 1.7 }); return 0;
      case '>': room.emitters.push({ x: px, y: py - 8, dir: 1, t: Math.random() * 1.2, period: 1.7 }); return 0;
      case '%': return TL.CRUMBLE;
      case '!': return TL.THORN;
      case 'H': return TL.SMOOTH;
      case 'E': room.endX = px; return 0;
      case 'i': room.spawns.push({ type: 'imp', x: px, y: py, id: 'imp:' + x + ',' + y }); return 0;
      case 'P': room.spawns.push({ type: 'demon', x: px, y: py, id: 'demon' }); return 0;
    }
    return 0;
  };
  Gm.onRoomLoaded = function (room) {
    this.orbs = room.orbs || [];
    this.emitters = room.emitters || [];
    this.crumbleT = {}; this.restoreT = {};
    this.slowZones = [];
    this.impQueue = [];
  };
  Gm.onSpawn = function (e, s) {
    if (s.type === 'imp') setupImp(e);
    if (s.type === 'demon') setupDemon(e, AR.PASSIONS[this.room.def.passion]);
  };
  Gm.drawTile = function (c, t, px, py, x, y, ts) { A.drawTileX(c, t, px, py, x, y, ts, this); };

  // ---------- Lámparas, gárgolas, plataformas frágiles ----------
  Gm.orbParry = function (p) {
    if (!this.orbs) return false;
    for (const o of this.orbs) {
      if (o.cd > 0) continue;
      if (Math.abs(p.x - o.x) < 30 && Math.abs(p.y - 16 - o.y) < 34) {
        p.vy = -380; p.onGround = false; p.refreshAir(); p.state = 'normal'; p.fervor = Math.min(100, p.fervor + 4);
        o.cd = 0.22;
        G.Audio.sfx('parry');
        this.spark(o.x, o.y, '#ffe8a0', 12); this.ring(o.x, o.y, '#f4d060');
        this.hitstop = 0.035;
        return true;
      }
    }
    return false;
  };
  Gm.orbHit = function (box) {
    if (!this.orbs) return false;
    for (const o of this.orbs) {
      if (o.cd > 0) continue;
      if (G.overlap(box, { x: o.x - 6, y: o.y - 6, w: 12, h: 12 })) {
        o.cd = 0.25; G.Audio.sfx('block'); this.spark(o.x, o.y, '#ffe8a0', 8);
        return true;
      }
    }
    return false;
  };
  Gm.slowAt = function (p) {
    if (!this.slowZones) return 1;
    for (const z of this.slowZones) if (Math.hypot(p.x - z.x, p.y - 16 - z.y) < z.r) return 0.45;
    return 1;
  };
  const origNear = G.Player.prototype.nearHazard;
  G.Player.prototype.nearHazard = function () {
    if (origNear.call(this)) return true;
    const room = G.Game.room, ty = Math.floor(this.y / T);
    for (let dx = -14; dx <= 14; dx += 7) if (G.tileAt(room, Math.floor((this.x + dx) / T), ty, true) === TL.CRUMBLE) return true;
    return false;
  };
  Gm.hazard = function () {
    if (this.trans) return;
    const p = this.player;
    p.receiveAttack({ dmg: 15, x: p.x, parryable: false, hazard: true });
    if (p.state === 'dead') return;
    this.trans = {
      phase: 'out', t: 0, dur: 0.25,
      cb: () => { p.x = p.lastSafe.x; p.y = p.lastSafe.y; p.vx = 0; p.vy = 0; p.state = 'normal'; p.inv = 1.0; p.charmT = 0; this.updateCam(0, true); },
    };
  };
  Gm.arcadeUpdate = function (dt) {
    const p = this.player, room = this.room;
    for (const o of this.orbs || []) if (o.cd > 0) o.cd -= dt;
    for (const em of this.emitters || []) {
      if (Math.abs(em.x - p.x) > 420) continue;
      em.t += dt;
      if (em.t >= em.period) {
        em.t = 0;
        this.projs.push(new G.Proj({ type: 'orbp', x: em.x + em.dir * 8, y: em.y, vx: em.dir * 150, vy: 0, dmg: 15, w: 8, h: 8, r: 3, col: '#ff7a2a', life: 7, parryable: true }));
        G.Audio.sfx('swing');
      }
    }
    // plataformas que se derrumban
    if (p.onGround) {
      const ty = Math.floor(p.y / T);
      for (const xx of [p.x - 4, p.x + 4]) {
        const tx2 = Math.floor(xx / T);
        if (G.tileAt(room, tx2, ty, true) === TL.CRUMBLE) { const k = tx2 + ',' + ty; if (this.crumbleT[k] == null) this.crumbleT[k] = 0.5; }
      }
    }
    for (const k in this.crumbleT) {
      this.crumbleT[k] -= dt;
      if (this.crumbleT[k] <= 0) {
        const [x, y] = k.split(',').map(Number);
        room.tiles[y * room.w + x] = TL.FALLEN;
        delete this.crumbleT[k];
        this.restoreT[k] = 3;
        for (let i = 0; i < 6; i++) this.part({ x: x * T + G.rand(0, 16), y: y * T + 4, vx: G.rand(-30, 30), vy: G.rand(0, 60), life: 0.8, col: '#7a6a52', sz: 2, grav: 500 });
        G.Audio.sfx('thud');
      }
    }
    for (const k in this.restoreT) {
      this.restoreT[k] -= dt;
      if (this.restoreT[k] <= 0) {
        const [x, y] = k.split(',').map(Number);
        if (Math.abs(p.x - (x * T + 8)) > 20 || Math.abs(p.y - y * T) > 30) { room.tiles[y * room.w + x] = TL.CRUMBLE; delete this.restoreT[k]; }
      }
    }
    if (p.shieldT > 0) p.shieldT -= dt;
    for (const z of this.slowZones || []) z.t -= dt;
    if (this.slowZones) this.slowZones = this.slowZones.filter((z) => z.t > 0);
    // diablillos que reaparecen
    for (const q of this.impQueue || []) {
      q.t -= dt;
      if (q.t <= 0) { const e = new G.Enemy('imp', q.x, q.y, q.id); setupImp(e); this.enemies.push(e); q.done = true; }
    }
    if (this.impQueue) this.impQueue = this.impQueue.filter((q) => !q.done);
    // ambiente
    if (room.theme === 'heaven' && Math.random() < 0.15) this.part({ x: this.cam.x + Math.random() * W, y: this.cam.y + H, vx: G.rand(-5, 5), vy: G.rand(-30, -12), life: 6, col: '#ffe6a0', sz: 1, glow: true });
    if (room.theme === 'abyss' && Math.random() < 0.3) this.ember(this.cam.x + Math.random() * W, this.cam.y + H);
    // fin del peldaño
    if (room.endX && p.x >= room.endX && !this.trans && p.state !== 'dead') {
      const i = room.def.rung;
      this.goRoom({ to: 'arena' + i, at: '1' }, 'right');
    }
    if (this.afterBossT != null) {
      this.afterBossT -= dt;
      if (this.afterBossT <= 0) { this.afterBossT = null; this.state = 'virtue'; this.vT = 0; G.Input.clear(); }
    }
    if (this.run && this.state === 'play' && !this.afterBossT) this.run.time += dt;
  };
  Gm.arcadeRender = function (c) {
    for (const z of this.slowZones || []) {
      c.globalAlpha = Math.min(0.35, z.t * 0.2);
      c.fillStyle = '#6a50a0';
      c.beginPath(); c.arc(z.x, z.y, z.r, 0, 6.283); c.fill();
      c.globalAlpha = 1;
    }
    for (const o of this.orbs || []) A.orb(c, o.x, o.y, this.t, o.cd);
    for (const em of this.emitters || []) A.gargoyle(c, em.x, em.y, em.dir, em.t > em.period - 0.45);
    const p = this.player;
    if (p.shieldT > 0) {
      c.globalAlpha = 0.5 + Math.sin(this.t * 20) * 0.2;
      c.strokeStyle = '#ffe6a0'; c.lineWidth = 2;
      c.beginPath(); c.arc(p.x, p.y - 16, 22, 0, 6.283); c.stroke();
      c.globalAlpha = 1;
    }
  };
  Gm.extraLights = function (lights) {
    for (const o of this.orbs || []) lights.push({ x: o.x, y: o.y, r: o.cd > 0 ? 24 : 46, col: 'rgba(255,215,120,0.35)' });
    for (const pr of this.projs) if (pr.type === 'orbp') lights.push({ x: pr.x, y: pr.y, r: 26, col: 'rgba(255,140,60,0.3)' });
    for (const z of this.slowZones || []) lights.push({ x: z.x, y: z.y, r: z.r, col: 'rgba(120,80,200,0.25)' });
    if (this.room.endX) lights.push({ x: this.room.endX, y: (AR.FB - 1) * T, r: 90, col: 'rgba(255,230,160,0.4)' });
  };
  // el fervor según el arma
  const origHit = Gm.onPlayerHit;
  Gm.onPlayerHit = function (e, r, d) {
    const p = this.player, f0 = p.fervor;
    origHit.call(this, e, r, d);
    p.fervor = Math.min(100, f0 + (p.fervor - f0) * (p.mods.fervor || 1));
  };

  // ---------- Plegarias de cada santo ----------
  Gm.castSpecial = function (kind, p) {
    const hitAll = (r, dmg) => {
      for (const e of this.enemies) {
        if (e.dead || Math.hypot(e.x - p.x, e.y - e.h / 2 - (p.y - 16)) > r) continue;
        const res = e.takeHit(dmg, e.x - e.face * 4, { unblockable: true });
        this.onPlayerHit(e, res, { big: true });
      }
    };
    switch (kind) {
      case 'truecross':
        G.Audio.sfx('thunder'); this.flashT = 0.12; this.shake = 6;
        this.ring(p.x, p.y - 16, '#ffe6a0'); this.ring(p.x, p.y - 16, '#ffffff');
        hitAll(100, 40 + this.save.atk * 1.5);
        p.hp = Math.min(p.maxHp, p.hp + 15);
        this.healFx(p.x, p.y);
        break;
      case 'chirho':
        G.Audio.sfx('prayer'); this.flashT = 0.08;
        p.inv = 2.5; p.shieldT = 2.5;
        hitAll(64, 30 + this.save.atk);
        this.ring(p.x, p.y - 16, '#ffe6a0');
        break;
      case 'dragonlance':
        G.Audio.sfx('swing2');
        for (let i = 0; i < 3; i++) {
          setTimeout(() => {
            this.projs.push(new G.Proj({ type: 'orbp', owner: 'player', x: p.x + p.face * 12, y: p.y - 18 + (i - 1) * 6, vx: p.face * 380, vy: 0, dmg: 22 + this.save.atk, w: 14, h: 6, r: 3, col: '#ffe6a0', life: 1.2, parryable: false }));
          }, i * 80);
        }
        break;
      case 'quisutdeus':
        this.castIlie(p);
        for (const dir of [-1, 1]) this.projs.push(new G.Proj({ type: 'orbp', owner: 'player', x: p.x, y: p.y - 14, vx: dir * 300, vy: 0, dmg: 30 + this.save.atk, w: 10, h: 10, r: 4, col: '#ffb040', life: 1.5, parryable: false }));
        break;
    }
  };

  // ---------- Muertes ----------
  Gm.onEnemyDeath = function (e) {
    if (e.isImp && !e.isSummon) { this.impQueue.push({ x: e.home, y: e.homeY + 6, id: e.id, t: 3.5 }); return; }
    if (e.isSummon || e.isDecoy) { this.ring(e.x, e.y - 20, '#ffffff'); return; }
    if (e.type === 'demon') {
      const P_ = e.passion;
      this.boss = null;
      this.lockArena(false);
      this.slow(1.6);
      this.shake = 10;
      this.enemies.forEach((o) => { if (o.isSummon && !o.dead) o.die(o.x - 1); });
      this.banner = { text: L(P_.name[0] + ' vencida', P_.name[1] + ' defeated'), t: 0, gold: true };
      G.Audio.sfx('roar'); G.Audio.stopMusic();
      const d = AR.data;
      this.newWeapon = !d.weapons.includes(P_.virtue);
      if (this.newWeapon) d.weapons.push(P_.virtue);
      d.bestRung[this.run.char.id] = Math.max(d.bestRung[this.run.char.id] || 0, this.run.rung + 1);
      AR.store();
      this.afterBossT = 2.6;
      this.player.hp = this.player.maxHp;
    }
  };
  Gm.onPlayerDeath = function () {
    G.Audio.sfx('death'); G.Audio.stopMusic();
    this.slow(1.2);
    this.state = 'dead'; this.deadT = 0;
    let i;
    do { i = Math.floor(Math.random() * G.VERSES.length); } while (G.VERSES.length > 1 && i === this.lastVerse);
    this.lastVerse = i;
    const d = AR.data;
    d.bestRung[this.run.char.id] = Math.max(d.bestRung[this.run.char.id] || 0, this.run.rung);
    AR.store();
  };
  Gm.respawn = function () {
    // muerte permanente: la ascensión empieza de nuevo
    this.startRun(this.run.ci);
  };

  // ---------- Partida ----------
  function mergeMods(cm, wm) {
    const m = Object.assign({}, cm);
    for (const k in wm) {
      if (k === 'parryWin') m.parryWin = (m.parryWin || 0.24) + wm.parryWin;
      else if (k === 'lifesteal') m.lifesteal = (m.lifesteal || 0) + wm.lifesteal;
      else if (k === 'riposte') m.riposte = Math.max(m.riposte || 3, wm.riposte);
      else m[k] = (m[k] || 1) * wm[k];
    }
    return m;
  }
  Gm.startRun = function (ci) {
    const ch = AR.CHARS[ci];
    this.run = { ci, char: ch, rung: 0, time: 0, weapon: this.run && this.run.ci === ci ? this.run.weapon : 'base' };
    AR.data.runs++;
    AR.store();
    this.openWeaponSelect();
  };
  Gm.openWeaponSelect = function () {
    this.state = 'wsel';
    const list = AR.WEAPONS.filter((w) => AR.data.weapons.includes(w.id));
    this.menuIdx = Math.max(0, list.findIndex((w) => w.id === this.run.weapon));
    G.Audio.music('chapel');
  };
  Gm.beginRung = function () {
    const ch = this.run.char, wp = AR.WEAPONS.find((w) => w.id === this.run.weapon);
    const keepHp = this.run.rung > 0 ? this.player.hp : null;
    this.save = {
      maxHp: ch.hp, atk: ch.atk, flasksMax: 1, hasDouble: true, hasLunge: true, hasWall: true, hasIlie: !!ch.ilie,
      ducats: 0, items: {}, altar: { room: 'rung0' }, visited: {}, talked: {}, broken: {}, lost: null, deaths: 0, playTime: 0,
    };
    this.player = new G.Player();
    const p = this.player;
    p.spec = ch.spec;
    p.mods = mergeMods(ch.mods, wp.mods);
    p.blade = wp.blade;
    p.restore();
    if (keepHp != null) p.hp = Math.max(1, keepHp);
    this.killed.clear();
    this.boss = null;
    this.loadRoom('rung' + this.run.rung, '1');
    this.state = 'play';
    this.trans = { phase: 'in', t: 0, dur: 0.8 };
    this.hintT = null;
  };

  // ---------- Menús ----------
  Gm.titleOpts = function () {
    return [
      { id: 'go', label: L('Ascender', 'Ascend') },
      { id: 'rec', label: L('Récords', 'Records') },
      { id: 'lang', label: L('Idioma: Español', 'Language: English') },
    ].concat(window.ESCALERA_HOME ? [{ id: 'home', label: L('Volver a VLAD', 'Back to VLAD') }] : []);
  };
  Gm.updateTitle = function (dt) {
    this.titleT += dt;
    const I = G.Input, opts = this.titleOpts();
    if ((I.pressed.left || I.pressed.right) && opts[this.menuIdx].id === 'lang') { G.setLang(G.lang === 'en' ? 'es' : 'en'); G.Audio.sfx('move'); }
    if (I.pressed.up) { this.menuIdx = (this.menuIdx + opts.length - 1) % opts.length; G.Audio.sfx('move'); }
    if (I.pressed.down) { this.menuIdx = (this.menuIdx + 1) % opts.length; G.Audio.sfx('move'); }
    if (I.ok() && this.titleT > 0.3) {
      G.Audio.unlock(); G.Audio.sfx('select');
      const o = opts[this.menuIdx];
      if (o.id === 'lang') G.setLang(G.lang === 'en' ? 'es' : 'en');
      else if (o.id === 'go') { this.state = 'charsel'; this.csIdx = this.run ? this.run.ci : 0; }
      else if (o.id === 'rec') this.state = 'records';
      else if (o.id === 'home') { G.Audio.stopMusic(); location.href = window.ESCALERA_HOME; return; }
      G.Input.clear();
    }
  };
  const avail = (c) => !c.locked || AR.data.michael;
  Gm.modeUpdate = function (state, dt) {
    const I = G.Input;
    this.vT = (this.vT || 0) + dt;
    if (state === 'charsel') {
      const n = AR.CHARS.length;
      if (I.pressed.left) { this.csIdx = (this.csIdx + n - 1) % n; G.Audio.sfx('move'); }
      if (I.pressed.right) { this.csIdx = (this.csIdx + 1) % n; G.Audio.sfx('move'); }
      if (I.cancel()) { this.state = 'title'; this.titleT = 0; G.Input.clear(); return; }
      if (I.ok()) {
        if (!avail(AR.CHARS[this.csIdx])) { G.Audio.sfx('locked'); return; }
        G.Audio.sfx('select'); G.Input.clear();
        this.startRun(this.csIdx);
      }
    } else if (state === 'wsel') {
      const list = AR.WEAPONS.filter((w) => AR.data.weapons.includes(w.id));
      if (I.pressed.up) { this.menuIdx = (this.menuIdx + list.length - 1) % list.length; G.Audio.sfx('move'); }
      if (I.pressed.down) { this.menuIdx = (this.menuIdx + 1) % list.length; G.Audio.sfx('move'); }
      if (I.cancel() && this.run.rung === 0) { this.state = 'charsel'; G.Input.clear(); return; }
      if (I.ok()) { this.run.weapon = list[this.menuIdx].id; G.Audio.sfx('select'); G.Input.clear(); this.beginRung(); }
    } else if (state === 'virtue') {
      this.vT += dt;
      this.updateParts(dt);
      if (this.vT > 1 && (I.ok() || I.cancel())) {
        G.Input.clear();
        this.run.rung++;
        if (this.run.rung >= AR.PASSIONS.length) this.finishRun();
        else this.openWeaponSelect();
      }
    } else if (state === 'awin' || state === 'records') {
      if (this.vT > 1 && (I.ok() || I.cancel())) { this.state = 'title'; this.titleT = 0; this.menuIdx = 0; G.Audio.music('title'); G.Input.clear(); }
    }
  };
  Gm.finishRun = function () {
    const d = AR.data, id = this.run.char.id;
    this.unlockedMichael = !d.michael;
    d.michael = true;
    d.wins++;
    this.newBest = !d.best[id] || this.run.time < d.best[id];
    if (this.newBest) d.best[id] = this.run.time;
    AR.store();
    this.state = 'awin'; this.vT = 0;
    G.Audio.music('victory');
  };
  const fmt = (t) => { const m = Math.floor(t / 60), s = t % 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2); };

  // ---------- Dibujo de menús ----------
  function text(c, s, x, y, size, col, align, font, shadow) {
    c.font = `${size}px ${font || F}`;
    c.textAlign = align || 'left';
    c.textBaseline = 'alphabetic';
    if (shadow !== false) { c.fillStyle = 'rgba(0,0,0,0.85)'; c.fillText(s, x + 0.6, y + 0.6); }
    c.fillStyle = col; c.fillText(s, x, y);
  }
  function wrap(c, s, maxW, size) {
    c.font = `${size}px ${F}`;
    const out = []; let cur = '';
    for (const w of s.split(' ')) { const t2 = cur ? cur + ' ' + w : w; if (c.measureText(t2).width > maxW && cur) { out.push(cur); cur = w; } else cur = t2; }
    if (cur) out.push(cur);
    return out;
  }
  function panel(c, x, y, w, h) {
    c.fillStyle = 'rgba(8,4,10,0.88)'; c.fillRect(x, y, w, h);
    c.strokeStyle = '#7a5a26'; c.lineWidth = 0.7; c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }
  function bg(t) {
    const b = Gm.bctx;
    b.setTransform(1, 0, 0, 1, 0, 0);
    Gm.drawBG(b, 'heaven', t * 10, 0, H);
    b.drawImage(Gm.vignette, 0, 0);
    Gm.ctx.drawImage(Gm.buf, 0, 0, W * S, H * S);
    Gm.ctx.setTransform(S, 0, 0, S, 0, 0);
  }
  function portrait(c, ch, x, y, sc, dark, t) {
    c.save();
    c.translate(x, y); c.scale(sc, sc);
    const pose = { t, arm: 1.1, arm2: 1.4, wAng: 0.7, bob: Math.sin(t * 2) > 0.6 ? 1 : 0, capeExt: 0.2 };
    A.drawEntity(c, A.SPECS[ch.spec], 0, 0, 1, pose, dark ? { flash: '#050308' } : {});
    c.restore();
  }
  const credit = () => L('Creado por: Carlos Davila', 'Created by: Carlos Davila');
  Gm.renderTitle = function () {
    const c = this.ctx, t = this.titleT;
    bg(t);
    c.globalAlpha = 0.6 + 0.15 * Math.sin(t * 1.4);
    c.drawImage(this.glowSprite('rgb(255,220,150)'), W / 2 - 60, 6, 120, 120);
    c.globalAlpha = 1;
    A.bigCross(c, W / 2, 58, 3.4, '#f4d468');
    text(c, L('LA ESCALERA', 'THE DIVINE'), W / 2, 122, 34, '#e8dcc0', 'center', FT);
    text(c, L('DIVINA', 'LADDER'), W / 2, 154, 34, '#e8dcc0', 'center', FT);
    text(c, L('Las Ocho Pasiones', 'The Eight Passions'), W / 2, 172, 12, '#d8a840', 'center', FT);
    const tops = this.titleOpts();
    tops.forEach((o, i) => {
      const sel = i === this.menuIdx, y = 186 + i * Math.min(12.5, 60 / Math.max(1, tops.length - 1));
      text(c, o.label, W / 2, y, 10.5, sel ? '#f4d468' : '#a89878', 'center', FT);
      if (sel) { A.bigCross(c, W / 2 - 62, y - 4, 0.8, '#f4d468'); A.bigCross(c, W / 2 + 62, y - 4, 0.8, '#f4d468'); }
    });
    text(c, credit(), W / 2, H - 14, 8, '#d8b860', 'center', FT);
    text(c, L('Una sola vida. Ocho pasiones. Si caes, vuelves al primer peldaño.', 'One life. Eight passions. If you fall, you return to the first rung.'), W / 2, H - 4, 6, '#8a7a68', 'center', F);
  };
  Gm.modeRender = function (state) {
    const c = this.ctx;
    if (state === 'charsel') {
      bg(this.vT);
      c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(0, 0, W, H);
      text(c, L('Elige a tu guerrero', 'Choose your warrior'), W / 2, 24, 16, '#e8dcc0', 'center', FT);
      const n = AR.CHARS.length;
      AR.CHARS.forEach((ch, i) => {
        const x = W / 2 + (i - (n - 1) / 2) * 84, sel = i === this.csIdx, ok = avail(ch);
        c.fillStyle = sel ? 'rgba(160,120,40,0.28)' : 'rgba(10,6,12,0.6)';
        c.fillRect(x - 36, 34, 72, 94);
        c.strokeStyle = sel ? '#f4d468' : '#5a4a2a'; c.lineWidth = sel ? 1.2 : 0.6; c.strokeRect(x - 35.5, 34.5, 71, 93);
        portrait(c, ch, x, 118, ch.id === 'michael' ? 1.6 : 1.8, !ok, this.vT + i);
        text(c, ok ? tx(ch.name) : '???', x, 140, 8, sel ? '#f4d468' : '#c8b898', 'center', FT);
      });
      const ch = AR.CHARS[this.csIdx], ok = avail(ch);
      panel(c, 40, 150, W - 80, 104);
      if (!ok) {
        text(c, '???', W / 2, 176, 16, '#c8b898', 'center', FT);
        text(c, L('Vence a la Soberbia para desbloquear a este guerrero.', 'Defeat Pride to unlock this warrior.'), W / 2, 198, 9, '#d8c8a0', 'center', F, false);
      } else {
        text(c, tx(ch.name), 52, 168, 14, '#f0cc5a', 'left', FT);
        text(c, tx(ch.title), 52, 179, 8, '#c8b088', 'left', F, false);
        wrap(c, tx(ch.lore), 250, 8).forEach((l, i) => text(c, l, 52, 194 + i * 10, 8, '#e0d0b0', 'left', F, false));
        text(c, tx(ch.trait), 52, 246, 7.5, '#a8c8ff', 'left', F, false);
        const stats = [[L('Vida', 'Health'), ch.hp / 150], [L('Fuerza', 'Strength'), ch.atk / 24], [L('Velocidad', 'Speed'), (ch.mods.speed || 1) / 1.15]];
        stats.forEach(([nm, v], i) => {
          const y = 172 + i * 14;
          text(c, nm, 320, y, 8, '#c8b898', 'left', F, false);
          c.fillStyle = '#1a1014'; c.fillRect(372, y - 6, 60, 5);
          c.fillStyle = '#c9a24a'; c.fillRect(372, y - 6, 60 * Math.min(1, v), 5);
        });
        const best = AR.data.best[ch.id], br = AR.data.bestRung[ch.id] || 0;
        text(c, best ? L('Mejor tiempo: ', 'Best time: ') + fmt(best) : L('Mejor peldaño: ', 'Best rung: ') + br + ' / 8', 320, 222, 8, '#f0dca8', 'left', F, false);
      }
      text(c, L('← →  elegir     SALTAR / ATACAR  confirmar     ESC  volver', '← →  choose     JUMP / ATTACK  confirm     ESC  back'), W / 2, H - 6, 6.5, '#8a7a68', 'center', F, false);
      return true;
    }
    if (state === 'wsel') {
      bg(this.vT);
      c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(0, 0, W, H);
      const P_ = AR.PASSIONS[this.run.rung];
      text(c, L('Peldaño ', 'Rung ') + AR.ROMAN[this.run.rung] + ' · ' + tx(P_.name), W / 2, 28, 18, '#e8dcc0', 'center', FT);
      text(c, P_.greek + ' — ' + tx(P_.title), W / 2, 42, 8, P_.color, 'center', F);
      text(c, L('Elige tu virtud', 'Choose your virtue'), W / 2, 62, 11, '#f0cc5a', 'center', FT);
      const list = AR.WEAPONS.filter((w) => AR.data.weapons.includes(w.id));
      panel(c, 70, 70, W - 140, Math.min(176, 22 + list.length * 18));
      list.forEach((w, i) => {
        const y = 88 + i * 18, sel = i === this.menuIdx;
        if (sel) { c.fillStyle = 'rgba(160,120,40,0.2)'; c.fillRect(76, y - 11, W - 152, 16); }
        c.fillStyle = w.blade || '#e2e6ee'; c.fillRect(84, y - 6, 18, 3);
        c.fillStyle = '#e6c25a'; c.fillRect(82, y - 8, 2, 7);
        text(c, tx(w.name), 110, y, 9.5, sel ? '#f4d468' : '#d8c8a0', 'left', FT, false);
        text(c, tx(w.desc), 200, y, 7, '#b8a888', 'left', F, false);
      });
      const run = this.run;
      if (run.rung === 0 && list.length <= 4) {
        const tips = G.lang === 'en' ? [
          'PARRY (X / L) next to a golden lamp to bounce off it and refresh your jumps.',
          'In the air, ↓ + ATTACK over a lamp, imp or thorns makes you bounce.',
          'You start with double jump, wall jump and the Charge (attack while dodging).',
          'Thorns hurt and send you back. If your health runs out, you start over.',
        ] : [
          'PARA (X / L) junto a una lámpara dorada para rebotar en ella y recuperar tus saltos.',
          'En el aire, ↓ + ATAQUE sobre una lámpara, un diablillo o espinas te hace rebotar.',
          'Empiezas con doble salto, salto de pared y Embestida (ataca mientras esquivas).',
          'Las espinas dañan y te devuelven atrás. Si se acaba tu vida, empiezas de cero.',
        ];
        tips.forEach((tp, i) => text(c, '✦ ' + tp, 76, 178 + i * 12, 7, '#d8c8a0', 'left', F, false));
      }
      text(c, tx(run.char.name) + (run.rung ? '   ·   ' + fmt(run.time) : ''), W / 2, H - 16, 8, '#c8b088', 'center', F, false);
      text(c, L('Cada pasión vencida te da su virtud contraria como arma.', 'Each passion you defeat grants its opposing virtue as a weapon.'), W / 2, H - 5, 6.5, '#8a7a68', 'center', F, false);
      return true;
    }
    if (state === 'awin' || state === 'records') {
      c.fillStyle = '#050204'; c.fillRect(0, 0, W * S, H * S);
      c.setTransform(S, 0, 0, S, 0, 0);
      if (state === 'awin') {
        c.globalAlpha = 0.6; c.drawImage(this.glowSprite('rgb(255,210,130)'), W / 2 - 70, 0, 140, 140); c.globalAlpha = 1;
        A.bigCross(c, W / 2, 56, 4, '#f0cc5a');
        text(c, L('Has subido la Escalera', 'You have climbed the Ladder'), W / 2, 120, 20, '#e8dcc0', 'center', FT);
        text(c, tx(this.run.char.name) + '   ·   ' + fmt(this.run.time) + (this.newBest ? L('   ¡nuevo récord!', '   new record!') : ''), W / 2, 140, 10, '#f0dca8', 'center', F);
        text(c, L('«Ni la muerte ni la vida... nos podrá separar del amor de Dios.» — Romanos 8:38-39', '“Neither death, nor life... shall be able to separate us from the love of God.” — Romans 8:38-39'), W / 2, 156, 7.5, '#c8b088', 'center', F, false);
        if (this.unlockedMichael) {
          portrait(c, AR.CHARS[4], W / 2, 236, 1.2, false, this.vT);
          text(c, L('¡El Arcángel Miguel se une a ti!', 'Archangel Michael joins you!'), W / 2, 254, 11, '#f4d468', 'center', FT);
        }
        text(c, credit(), W / 2, H - 4, 7, '#a8822c', 'center', F, false);
      } else {
        text(c, L('Récords', 'Records'), W / 2, 34, 20, '#e8dcc0', 'center', FT);
        AR.CHARS.forEach((ch, i) => {
          const y = 66 + i * 30, ok = avail(ch);
          portrait(c, ch, 120, y + 12, 0.8, !ok, this.vT);
          text(c, ok ? tx(ch.name) : '???', 140, y, 10, '#f0cc5a', 'left', FT);
          const best = AR.data.best[ch.id], br = AR.data.bestRung[ch.id] || 0;
          text(c, best ? L('Mejor tiempo: ', 'Best time: ') + fmt(best) : L('Mejor peldaño alcanzado: ', 'Highest rung reached: ') + br + ' / 8', 140, y + 11, 8, '#d8c8a0', 'left', F, false);
        });
        text(c, L('Victorias: ', 'Victories: ') + AR.data.wins + '   ·   ' + L('Intentos: ', 'Attempts: ') + AR.data.runs + '   ·   ' + L('Virtudes: ', 'Virtues: ') + (AR.data.weapons.length - 1) + ' / 8', W / 2, H - 14, 8, '#c8b088', 'center', F, false);
      }
      return true;
    }
    return false;
  };
  Gm.modeOverlay = function (c, state) {
    if (state === 'virtue') {
      const P_ = AR.PASSIONS[this.run.rung], w = AR.WEAPONS.find((x) => x.id === P_.virtue);
      c.globalAlpha = Math.min(1, this.vT / 0.4);
      c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(0, 0, W, H);
      panel(c, 80, 50, 320, 160);
      text(c, L('Has vencido a la ', 'You have defeated ') + tx(P_.name), W / 2, 74, 14, '#e8dcc0', 'center', FT);
      text(c, this.newWeapon ? L('Nueva virtud', 'New virtue') : L('Virtud', 'Virtue'), W / 2, 96, 8, '#9a8a70', 'center', F, false);
      c.fillStyle = w.blade || '#fff'; c.fillRect(W / 2 - 24, 106, 48, 4);
      c.fillStyle = '#e6c25a'; c.fillRect(W / 2 - 28, 102, 4, 12);
      text(c, tx(w.name), W / 2, 134, 16, '#f0cc5a', 'center', FT);
      text(c, tx(w.desc), W / 2, 152, 8.5, '#e0d0b0', 'center', F, false);
      text(c, L('Tu vida se ha restaurado.', 'Your health has been restored.'), W / 2, 172, 7.5, '#a8c8ff', 'center', F, false);
      text(c, L('Tiempo: ', 'Time: ') + fmt(this.run.time), W / 2, 196, 8, '#c8b088', 'center', F, false);
      c.globalAlpha = 1;
    }
    if (state === 'dead' && this.deadT > 2.2) {
      text(c, this.run && this.run.mercy ? L('La mano de Dios te levantará en la Cruz de la Misericordia.', 'The hand of God will raise you up at the Cross of Mercy.') : L('La ascensión vuelve a empezar desde el primer peldaño.', 'The ascent begins again from the first rung.'), W / 2, 254, 7.5, '#d8a0a0', 'center', F, false);
    }
  };
  Gm.arcadeHUD = function (c) {
    if (!this.run) return;
    text(c, fmt(this.run.time), W - 10, 15, 10, '#f0dca8', 'right', F);
    const P_ = AR.PASSIONS[this.run.rung];
    if (P_) text(c, L('Peldaño ', 'Rung ') + AR.ROMAN[this.run.rung] + ' · ' + tx(P_.name), W - 10, 25, 7, '#c8b088', 'right', F);
    const w = AR.WEAPONS.find((x) => x.id === this.run.weapon);
    text(c, tx(w.name), W - 10, 34, 6.5, w.blade || '#a89878', 'right', F);
    const p = this.player;
    if (p.charmT > 0) text(c, L('¡Hechizado!', 'Charmed!'), W / 2, 60, 9, '#ff70c0', 'center', FT);
  };

  // ---------- Página ----------
  Gm.titleT = 0;
})();
(function () {
  const G = window.G, orig = G.applyLangDOM;
  G.applyLangDOM = function () { orig(); document.title = G.L('La Escalera Divina', 'The Divine Ladder'); };
})();
