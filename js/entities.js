/* VLAD: THE ORTHODOX WARRIOR — entidades: física, Vlad, enemigos otomanos, proyectiles, objetos */
'use strict';
(function () {
  const G = window.G, A = G.Art, T = 16;
  const SOLID = 1, PLAT = 2, SPIKE = 3, DOOR = 4, GATE = 5, CRACK = 6, WATER = 7, SMOOTH = 8, THORN = 9, CRUMBLE = 10, FALLEN = 11;
  G.TL = { SOLID, PLAT, SPIKE, DOOR, GATE, CRACK, WATER, SMOOTH, THORN, CRUMBLE, FALLEN };
  const isSolid = (t) => t === SOLID || t === DOOR || t === GATE || t === CRACK || t === SMOOTH || t === CRUMBLE;
  G.isSolid = isSolid;

  G.tileAt = function (room, tx, ty, enemy) {
    if (tx < 0) return !enemy && room.exits.left ? 0 : SOLID;
    if (tx >= room.w) return !enemy && room.exits.right ? 0 : SOLID;
    if (ty >= room.h) return 0;
    if (ty < 0) return room.tiles[tx] === SOLID ? SOLID : 0;
    return room.tiles[ty * room.w + tx];
  };

  G.moveBody = function (e, dt, room) {
    const enemy = !!e.isEnemy;
    e.hitWall = false;
    if (e.vx !== 0) {
      e.x += e.vx * dt;
      const ty0 = Math.floor((e.y - e.h + 1) / T), ty1 = Math.floor((e.y - 1) / T);
      if (e.vx > 0) {
        const tx = Math.floor((e.x + e.w / 2) / T);
        for (let ty = ty0; ty <= ty1; ty++)
          if (isSolid(G.tileAt(room, tx, ty, enemy))) { e.x = tx * T - e.w / 2 - 0.001; e.vx = 0; e.hitWall = true; break; }
      } else {
        const tx = Math.floor((e.x - e.w / 2) / T);
        for (let ty = ty0; ty <= ty1; ty++)
          if (isSolid(G.tileAt(room, tx, ty, enemy))) { e.x = (tx + 1) * T + e.w / 2 + 0.001; e.vx = 0; e.hitWall = true; break; }
      }
    }
    const prevY = e.y;
    e.y += e.vy * dt;
    const was = e.onGround;
    e.onGround = false;
    e.onPlat = false;
    const tx0 = Math.floor((e.x - e.w / 2 + 0.5) / T), tx1 = Math.floor((e.x + e.w / 2 - 0.5) / T);
    if (e.vy >= 0) {
      const ty = Math.floor(e.y / T);
      for (let tx = tx0; tx <= tx1; tx++) {
        const t = G.tileAt(room, tx, ty, enemy);
        if (isSolid(t) || (t === PLAT && prevY <= ty * T + 0.01 && !(e.dropT > 0))) {
          e.y = ty * T;
          e.vy = 0;
          e.onGround = true;
          if (t === PLAT) e.onPlat = true;
          break;
        }
      }
    } else {
      const ty = Math.floor((e.y - e.h) / T);
      for (let tx = tx0; tx <= tx1; tx++)
        if (isSolid(G.tileAt(room, tx, ty, enemy))) { e.y = (ty + 1) * T + e.h; e.vy = 0; break; }
    }
    e.landed = !was && e.onGround;
  };

  // ---------- Vlad ----------
  const PC = { speed: 108, accG: 1500, accA: 950, grav: 960, jump: 335, jump2: 305, maxFall: 440, dashV: 285, dashT: 0.22 };
  const ATK = [
    { dur: 0.3, a0: 0.07, a1: 0.15, mul: 1.0, lunge: 70, from: -2.3, to: 1.0, w: 36, cost: 12 },
    { dur: 0.3, a0: 0.07, a1: 0.15, mul: 1.0, lunge: 70, from: 1.3, to: -1.7, w: 36, cost: 12 },
    { dur: 0.5, a0: 0.15, a1: 0.25, mul: 1.8, lunge: 140, from: -2.7, to: 1.3, w: 44, cost: 16, big: true },
  ];
  const AIR = { dur: 0.32, a0: 0.06, a1: 0.16, mul: 1.0, lunge: 0, from: -2.3, to: 1.1, w: 36, cost: 12, air: true };
  // Golpes direccionales: arriba, abajo en el aire (rebota) y barrido bajo
  const UPA = { dur: 0.34, a0: 0.07, a1: 0.17, mul: 1.1, lunge: 0, from: 0.5, to: -3.0, cost: 12, dir: 'up',
    box: (p) => ({ x: p.x - 22, y: p.y - 66, w: 44, h: 42 }) };
  const DAIR = { dur: 0.32, a0: 0.05, a1: 0.18, mul: 1.2, lunge: 0, from: -0.4, to: 2.7, cost: 12, air: true, dir: 'down', pogo: true,
    box: (p) => ({ x: p.x - 18, y: p.y - 14, w: 36, h: 32 }) };
  const SWEEP = { dur: 0.36, a0: 0.08, a1: 0.18, mul: 1.0, lunge: 30, from: 2.7, to: 0.4, cost: 12, dir: 'low', crouch: 4,
    box: (p) => ({ x: p.x - 30, y: p.y - 18, w: 60, h: 18 }) };

  class Player {
    constructor() {
      Object.assign(this, {
        x: 0, y: 0, vx: 0, vy: 0, w: 10, h: 30, face: 1, onGround: false, onPlat: false, state: 'normal', st: 0, combo: 0,
        queued: false, inv: 0, coyote: 0, jbuf: 0, usedDouble: false, airDashed: false, dashCd: 0, stamDelay: 0, walkT: 0, t: 0,
        hp: 100, stam: 100, fervor: 0, flasks: 2, dropT: 0, hpTrail: 100, stepT: 0, lastSafe: { x: 0, y: 0 }, atkDef: null,
        hitList: [], healed: false, prayed: false, ghostT: 0, slashed: false,
        mods: {}, spec: 'vlad', airJumps: 0, charmT: 0, blade: null,
      });
    }
    get S() { return G.Game.save; }
    get maxHp() { return this.S.maxHp; }
    box() { return { x: this.x - this.w / 2, y: this.y - this.h, w: this.w, h: this.h }; }
    restore() {
      this.hp = this.maxHp; this.hpTrail = this.hp; this.flasks = this.S.flasksMax; this.stam = 100;
      this.state = 'normal'; this.vx = this.vy = 0; this.inv = 0;
    }
    spd() { return (this.mods.speed || 1) * (G.Game.slowAt ? G.Game.slowAt(this) : 1); }
    maxAir() { return (this.S.hasDouble ? 1 : 0) + (this.mods.extraJumps || 0); }
    refreshAir() { this.usedDouble = false; this.airDashed = false; this.airJumps = this.maxAir(); }
    useStam(n) {
      n *= this.mods.stam || 1;
      if (this.stam <= 1) { G.Audio.sfx('nostam'); G.Game.stamFlash = 0.4; return false; }
      this.stam = Math.max(0, this.stam - n);
      this.stamDelay = 0.6;
      return true;
    }
    update(dt) {
      const I = G.Input.down, P = G.Input.pressed, Gm = G.Game;
      this.t += dt; this.st += dt * (this.state === 'attack' ? this.mods.atkSpeed || 1 : 1);
      if (this.inv > 0) this.inv -= dt;
      if (this.charmT > 0) this.charmT -= dt;
      if (this.dashCd > 0) this.dashCd -= dt;
      if (this.dropT > 0) this.dropT -= dt;
      if (this.stamDelay > 0) this.stamDelay -= dt; else this.stam = Math.min(100, this.stam + 55 * dt);
      if (this.hpTrail > this.hp) this.hpTrail = Math.max(this.hp, this.hpTrail - 35 * dt); else this.hpTrail = this.hp;
      if (P.jump) this.jbuf = 0.13; else if (this.jbuf > 0) this.jbuf -= dt;
      if (P.upjump) this.upT = 0.07;
      if (this.upT > 0) {
        if (P.attack || P.prayer) this.upT = 0;
        else { this.upT -= dt; if (this.upT <= 0) this.jbuf = 0.1; }
      }
      if (this.wallLock > 0) this.wallLock -= dt;
      if (this.onGround) { this.coyote = 0.09; this.refreshAir(); } else if (this.coyote > 0) this.coyote -= dt;
      let mx = (I.right ? 1 : 0) - (I.left ? 1 : 0);
      if (this.charmT > 0) mx = -mx;
      const SP = PC.speed * this.spd();
      let grav = PC.grav;
      switch (this.state) {
        case 'normal': {
          const acc = this.onGround ? PC.accG : PC.accA;
          let wallDir = 0;
          if (this.S.hasWall && !this.onGround) { if (this.touchWall(1)) wallDir = 1; else if (this.touchWall(-1)) wallDir = -1; }
          this.wallSlide = wallDir && mx === wallDir && this.vy > 0 ? wallDir : 0;
          if (!(this.wallLock > 0)) {
            this.vx = G.approach(this.vx, mx * SP, acc * dt);
            if (mx) this.face = mx;
          }
          if (this.jbuf > 0 && I.down && this.onPlat) {
            this.dropT = 0.25; this.jbuf = 0; this.onGround = false; this.y += 1;
          } else if (this.jbuf > 0 && this.coyote > 0) {
            this.vy = -PC.jump; this.jbuf = 0; this.coyote = 0; this.onGround = false;
            G.Audio.sfx('jump'); Gm.dust(this.x, this.y, 4);
          } else if (this.jbuf > 0 && wallDir) {
            this.vy = -PC.jump * 0.97; this.vx = -wallDir * PC.speed * 1.55; this.face = -wallDir;
            this.wallLock = 0.17; this.jbuf = 0; this.refreshAir();
            G.Audio.sfx('jump'); Gm.dust(this.x + wallDir * 5, this.y - 10, 4);
          } else if (this.jbuf > 0 && !this.onGround && this.airJumps > 0) {
            this.vy = -PC.jump2; this.usedDouble = true; this.airJumps--; this.jbuf = 0;
            G.Audio.sfx('djump'); Gm.feathers(this.x, this.y - 8);
          }
          if (P.attack) this.startAttack();
          else if (P.dash) this.startDash(mx);
          else if (P.parry) this.startParry();
          else if (P.heal) this.startHeal();
          else if (P.prayer) this.startPrayer();
          if (!I.jump && !I.upjump && this.vy < -110) grav *= 2.3;
          if (this.wallSlide && Math.random() < 0.3) Gm.dust(this.x + this.wallSlide * 5, this.y - 4, 1);
          if (this.onGround && Math.abs(this.vx) > 20) {
            this.walkT += (dt * Math.abs(this.vx)) / 62;
            this.stepT -= dt;
            if (this.stepT <= 0) { this.stepT = 0.3; G.Audio.sfx('step'); }
          }
          break;
        }
        case 'attack': {
          const d = this.atkDef;
          if (this.onGround) this.vx = G.approach(this.vx, 0, 700 * dt);
          else this.vx = G.approach(this.vx, mx * SP, PC.accA * dt);
          if (this.st >= d.a0 && !this.slashed) { this.slashed = true; Gm.slash(this, d); G.Audio.sfx(d.big ? 'swing2' : 'swing'); }
          if (this.st >= d.a0 && this.st < d.a1) this.attackHit(d);
          if (P.attack && this.st > d.a0 * 0.5) this.queued = true;
          if (P.dash && this.st > d.a1) { this.startDash(mx); break; }
          if (d.air && this.onGround && this.st > d.a1) { this.state = 'normal'; break; }
          if (this.st >= d.dur) {
            if (this.queued && ATK.includes(d) && this.combo < 2 && this.onGround && this.useStam(ATK[this.combo + 1].cost)) {
              this.combo++;
              if (mx) this.face = mx;
              this.beginAtk(ATK[this.combo]);
            } else this.state = 'normal';
          }
          break;
        }
        case 'dash': {
          const k = this.st < 0.16 ? 1 : 0.55;
          this.vx = this.face * PC.dashV * k;
          if (this.st < 0.18) { grav = 0; this.vy = Math.min(this.vy, 0) * 0.5; }
          this.ghostT -= dt;
          if (this.ghostT <= 0) { this.ghostT = 0.035; Gm.ghost(this); }
          if (P.attack && this.S.hasLunge && this.st > 0.02) { this.startLunge(); break; }
          if (this.st >= PC.dashT) { this.state = 'normal'; this.vx = this.face * SP * 0.8; }
          break;
        }
        case 'lunge': {
          const fast = this.st < 0.22;
          this.vx = this.face * (fast ? 360 : 110);
          if (fast) { grav = 0; this.vy = 0; }
          this.ghostT -= dt;
          if (this.ghostT <= 0) { this.ghostT = 0.03; Gm.ghost(this); }
          if (this.st < 0.3) this.lungeHit();
          if (this.st >= 0.38) this.state = 'normal';
          break;
        }
        case 'parry':
          this.vx = G.approach(this.vx, 0, 1400 * dt);
          if (this.st >= 0.48) this.state = 'normal';
          break;
        case 'parryOk':
          this.vx = G.approach(this.vx, 0, 1400 * dt);
          if (P.attack && this.st > 0.05) { this.state = 'normal'; this.startAttack(); break; }
          if (this.st >= 0.35) this.state = 'normal';
          break;
        case 'heal':
          this.vx = G.approach(this.vx, 0, 1400 * dt);
          if (!this.healed && this.st >= 0.45) {
            this.healed = true;
            this.hp = Math.min(this.maxHp, this.hp + 50 + (this.S.maxHp - 100) * 0.25);
            G.Audio.sfx('heal');
            Gm.healFx(this.x, this.y);
          }
          if (this.st >= 0.8) this.state = 'normal';
          break;
        case 'prayer':
          this.vx = 0;
          if (this.prayKind !== 'stakes') { grav = 0; this.vy = 0; }
          if (!this.prayed && this.st >= 0.32) { this.prayed = true; if (this.prayKind === 'ilie') Gm.castIlie(this); else if (this.prayKind === 'stakes') Gm.castStakes(this); else Gm.castSpecial(this.prayKind, this); }
          if (this.st >= 0.85) this.state = 'normal';
          break;
        case 'hurt':
          this.vx = G.approach(this.vx, 0, 500 * dt);
          if (this.st >= 0.32) this.state = 'normal';
          break;
        case 'dead':
          this.vx = G.approach(this.vx, 0, 600 * dt);
          break;
      }
      const vyBefore = this.vy;
      this.vy = Math.min(PC.maxFall, this.vy + grav * dt);
      if (this.state === 'normal' && this.wallSlide) this.vy = Math.min(this.vy, 75);
      G.moveBody(this, dt, Gm.room);
      if (this.landed && vyBefore > 180) { G.Audio.sfx('land'); Gm.dust(this.x, this.y, 5); }
      if (this.onGround && this.state === 'normal' && !this.nearHazard()) this.lastSafe = { x: this.x, y: this.y };
      if (this.state !== 'dead' && this.onSpikes()) Gm.hazard();
    }
    nearHazard() {
      const room = G.Game.room, ty = Math.floor(this.y / T);
      for (let dx = -18; dx <= 18; dx += 9) {
        const tx = Math.floor((this.x + dx) / T);
        if (G.tileAt(room, tx, ty, true) === SPIKE || G.tileAt(room, tx, ty - 1, true) === SPIKE) return true;
        const below = G.tileAt(room, tx, ty, false);
        if (!isSolid(below) && below !== PLAT) return true;
      }
      return false;
    }
    onSpikes() {
      const room = G.Game.room;
      const tx0 = Math.floor((this.x - 3) / T), tx1 = Math.floor((this.x + 3) / T);
      const ty = Math.floor((this.y - 2) / T);
      for (let tx = tx0; tx <= tx1; tx++) {
        const t = G.tileAt(room, tx, ty, true);
        if ((t === SPIKE || t === WATER) && this.y - 2 > ty * T + 7) return true;
      }
      // espinas: dañan desde cualquier lado
      const x0 = Math.floor((this.x - this.w / 2 + 2) / T), x1 = Math.floor((this.x + this.w / 2 - 2) / T);
      const y0 = Math.floor((this.y - this.h + 3) / T), y1 = Math.floor((this.y - 3) / T);
      for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) if (G.tileAt(room, xx, yy, true) === THORN) return true;
      return false;
    }
    touchWall(d) {
      const room = G.Game.room;
      const tx = Math.floor((this.x + d * (this.w / 2 + 2)) / T);
      const ok = (t) => isSolid(t) && t !== SMOOTH;
      return ok(G.tileAt(room, tx, Math.floor((this.y - 8) / T), false)) || ok(G.tileAt(room, tx, Math.floor((this.y - this.h + 4) / T), false));
    }
    startAttack() {
      const I = G.Input.down;
      let d;
      if (I.up) d = UPA;
      else if (I.down && !this.onGround) d = DAIR;
      else if (I.down) d = SWEEP;
      else d = this.onGround ? ATK[0] : AIR;
      if (!this.useStam(d.cost)) return;
      this.combo = 0;
      this.beginAtk(d);
    }
    beginAtk(d) {
      this.state = 'attack'; this.st = 0; this.atkDef = d; this.queued = false; this.hitList = []; this.slashed = false; this.pogoed = false;
      if (this.onGround) this.vx = this.face * d.lunge;
    }
    attackHit(d) {
      const Gm = G.Game;
      const RCH = this.mods.reach || 1;
      const box = d.box ? d.box(this) : { x: this.face > 0 ? this.x - 4 : this.x + 4 - d.w * RCH, y: this.y - 36, w: d.w * RCH, h: 38 };
      if (d.box && RCH !== 1) { box.x -= (box.w * (RCH - 1)) / 2; box.w *= RCH; box.y -= (box.h * (RCH - 1)) / 2; box.h *= RCH; }
      let hit = false;
      for (const e of Gm.enemies) {
        if (e.dead || this.hitList.includes(e)) continue;
        if (G.overlap(box, e.box())) {
          this.hitList.push(e);
          const dmg = this.S.atk * d.mul * (this.mods.dmg || 1);
          const r = e.takeHit(dmg, d.dir === 'up' || d.dir === 'down' ? e.x - e.face * 4 : this.x, { riposte: this.mods.riposte, unblockable: this.mods.pierce, melee: true });
          Gm.onPlayerHit(e, r, d);
          if (r !== 'none') hit = true;
          if (r !== 'none' && r !== 'blocked' && this.mods.lifesteal) this.hp = Math.min(this.maxHp, this.hp + this.mods.lifesteal);
        }
      }
      if (Gm.objHit && Gm.objHit(box, d) && d.pogo) hit = true;
      if (d.pogo && !this.pogoed && Gm.orbHit && Gm.orbHit(box)) hit = true;
      if (d.pogo && !this.pogoed) {
        const room = Gm.room, ty = Math.floor((box.y + box.h) / T);
        for (const xx of [box.x + 6, this.x, box.x + box.w - 6]) {
          const t = G.tileAt(room, Math.floor(xx / T), ty, true);
          if (t === SPIKE) { hit = true; Gm.spark(xx, ty * T, '#ffe8a0', 6); G.Audio.sfx('block'); break; }
        }
        if (hit) { this.pogoed = true; this.vy = -300; this.refreshAir(); }
      }
    }
    startLunge() {
      if (!this.useStam(15)) return;
      this.state = 'lunge'; this.st = 0; this.hitList = []; this.ghostT = 0;
      G.Audio.sfx('swing2');
      G.Game.spark(this.x + this.face * 12, this.y - 18, '#ffe8a0', 8);
    }
    lungeHit() {
      const Gm = G.Game;
      const box = { x: this.face > 0 ? this.x - 2 : this.x + 2 - 36, y: this.y - 30, w: 36, h: 26 };
      for (const e of Gm.enemies) {
        if (e.dead || this.hitList.includes(e) || !G.overlap(box, e.box())) continue;
        this.hitList.push(e);
        const r = e.takeHit(this.S.atk * 2.2, this.x, { unblockable: true });
        Gm.onPlayerHit(e, r, { big: true });
      }
      const tx = Math.floor((this.x + this.face * (this.w / 2 + 8)) / T);
      for (const yy of [this.y - 6, this.y - 22]) {
        if (G.tileAt(Gm.room, tx, Math.floor(yy / T), true) === CRACK) { Gm.breakWall(tx, Math.floor(yy / T)); break; }
      }
    }
    startDash(mx) {
      if (this.dashCd > 0 || (!this.onGround && this.airDashed)) return;
      if (!this.useStam(18)) return;
      if (mx) this.face = mx;
      this.state = 'dash'; this.st = 0; this.dashCd = 0.38; this.ghostT = 0;
      if (!this.onGround) this.airDashed = true;
      this.vy = 0;
      G.Audio.sfx('dash');
      G.Game.dust(this.x, this.y, 3);
    }
    startParry() {
      if (G.Game.orbParry && G.Game.orbParry(this)) return;
      if (!this.useStam(10)) return;
      this.state = 'parry'; this.st = 0;
      G.Audio.sfx('swing');
    }
    startHeal() {
      if (!this.onGround) return;
      if (this.flasks <= 0) { G.Audio.sfx('nostam'); G.Game.toast(G.L('No te queda mirra.', 'You have no myrrh left.')); return; }
      if (this.hp >= this.maxHp) return;
      this.flasks--;
      this.state = 'heal'; this.st = 0; this.healed = false;
      G.Audio.sfx('drink');
    }
    startPrayer() {
      const ilie = G.Input.down.up && this.S.hasIlie;
      const kind = ilie ? 'ilie' : this.mods.prayer || 'stakes';
      if (kind === 'stakes' && !this.onGround) return;
      if (this.fervor < 50) { G.Audio.sfx('nostam'); G.Game.toast(G.L('Fervor insuficiente para la plegaria.', 'Not enough fervor for the prayer.')); return; }
      this.fervor -= 50;
      this.state = 'prayer'; this.st = 0; this.prayed = false; this.inv = 0.55; this.prayKind = kind;
      G.Audio.sfx('prayer');
    }
    receiveAttack(atk) {
      const Gm = G.Game;
      if (this.state === 'dead') return 'none';
      const dir = Math.sign(atk.x - this.x) || this.face;
      if (this.state === 'parry' && this.st < (this.mods.parryWin || 0.24) && atk.parryable && dir === this.face) {
        this.state = 'parryOk'; this.st = 0; this.inv = 0.45;
        Gm.onParry(this, atk);
        return 'parried';
      }
      if (!atk.hazard && (this.inv > 0 || (this.state === 'dash' && this.st < 0.2) || (this.state === 'lunge' && this.st < 0.24) || this.state === 'parryOk')) return 'none';
      if (atk.hazard && this.inv > 0) return 'none';
      this.hp -= atk.dmg;
      this.inv = 0.9;
      G.Audio.sfx('hurt');
      Gm.shake = Math.max(Gm.shake, 4);
      Gm.hitstop = 0.07;
      Gm.blood(this.x, this.y - 18, 12, -dir);
      Gm.redFlash = 0.25;
      if (this.hp <= 0) {
        this.hp = 0; this.state = 'dead'; this.st = 0;
        Gm.onPlayerDeath();
        return 'hit';
      }
      this.state = 'hurt'; this.st = 0;
      this.vx = -dir * 150; this.vy = -150; this.onGround = false;
      return 'hit';
    }
    pose() {
      const p = { t: this.t, walk: this.walkT, capeExt: Math.min(1, Math.abs(this.vx) / 120), arm: 1.2, arm2: 1.45, wAng: 0.85 };
      switch (this.state) {
        case 'normal':
          if (this.onGround) {
            if (Math.abs(this.vx) > 15) {
              p.legSwing = 4;
              p.bob = -Math.round(Math.abs(Math.sin(this.walkT * Math.PI * 2)));
              p.lean = 1;
              p.arm2 = 1.4 + Math.sin(this.walkT * 6.283) * 0.5;
              p.arm = 1.0;
              p.wAng = 0.6;
            } else {
              p.bob = Math.sin(this.t * 2.2) > 0.6 ? 1 : 0;
            }
          } else if (this.wallSlide) {
            p.legs = [[-1, -2], [3, -4]]; p.arm = -1.2; p.wAng = 2.0; p.arm2 = -0.6; p.lean = 1; p.capeLift = -1;
          } else {
            p.legs = this.vy < 0 ? [[-3, -4], [3, -2]] : [[-3, 0], [2, -3]];
            p.arm = -0.5; p.wAng = -1.9; p.arm2 = 0.4;
            p.capeExt = 0.5; p.capeLift = this.vy > 0 ? -1.2 : 0.6;
          }
          break;
        case 'attack': {
          const d = this.atkDef;
          let a;
          if (this.st < d.a0) a = G.lerp(1.1, d.from, G.easeOut(this.st / d.a0));
          else a = G.lerp(d.from, d.to, G.easeOut(Math.min(1, (this.st - d.a0) / (d.a1 - d.a0 + 0.02))));
          p.arm = a; p.wAng = a - 0.1;
          p.lean = this.st >= d.a0 ? 2 : -1;
          p.legs = this.onGround ? [[-5, 0], [4, 0]] : [[-3, -3], [3, -2]];
          if (d.big && this.st > d.a0) p.crouch = 2;
          if (d.crouch) { p.crouch = d.crouch; p.legs = [[-6, 0], [5, 0]]; }
          if (d.dir === 'up') { p.lean = 0; p.legs = this.onGround ? [[-3, 0], [3, 0]] : [[-3, -3], [3, -2]]; }
          if (d.dir === 'down') { p.legs = [[-3, -5], [3, -4]]; p.lean = 1; }
          p.arm2 = 0.7;
          break;
        }
        case 'lunge':
          p.lean = 4; p.crouch = 2; p.legs = [[-7, 0], [5, 0]]; p.arm = 0; p.wAng = 0; p.capeExt = 1; p.arm2 = 2.4; p.glint = this.st < 0.22;
          break;
        case 'dash':
          p.lean = 3; p.crouch = 3; p.legs = [[-6, 0], [4, 0]]; p.arm = 2.4; p.wAng = 2.9; p.capeExt = 1; p.arm2 = 2.3;
          break;
        case 'parry': case 'parryOk':
          p.arm = -0.9; p.wAng = -1.75; p.crouch = 1; p.legs = [[-4, 0], [3, 0]]; p.lean = -1;
          p.glint = this.state === 'parryOk' || this.st < 0.24;
          break;
        case 'heal':
          p.arm = -1.75; p.flask = true; p.arm2 = 1.3;
          break;
        case 'prayer':
          if (this.prayKind !== 'stakes') { p.arm = -1.6; p.wAng = -1.57; p.arm2 = -1.2; p.glint = true; break; }
          p.crouch = 5; p.legs = [[-5, 0], [3, -1]]; p.arm = 1.0; p.wAng = 1.57; p.arm2 = 0.9; p.lean = 1;
          break;
        case 'hurt':
          p.lean = -2; p.arm = -0.4; p.arm2 = -0.9; p.wAng = -0.8; p.legs = [[-3, 0], [3, -2]];
          break;
        case 'dead':
          p.arm = 0.3; p.wAng = 0.5; p.legs = [[-2, 0], [2, 0]];
          break;
      }
      return p;
    }
    draw(c) {
      const p = this.pose();
      if (this.state === 'dead') {
        A.drawEntity(c, this.specObj || A.SPECS[this.spec], this.x, this.y - 1, this.face, p, { rot: -this.face * Math.min(1, this.st * 2.5) * 1.5 });
        return;
      }
      let alpha = 1;
      if (this.inv > 0 && this.state === 'hurt' && Math.floor(this.t * 20) % 2 === 0) alpha = 0.5;
      else if (this.inv > 0 && this.state === 'normal' && Math.floor(this.t * 16) % 2 === 0) alpha = 0.6;
      if (this.blade) p.blade = this.blade;
      A.drawEntity(c, this.specObj || A.SPECS[this.spec], this.x, this.y, this.face, p, { alpha });
    }
  }
  G.Player = Player;

  // ---------- Enemigos ----------
  const ETYPES = {
    jen: { spec: 'jen', w: 12, h: 30, hp: 48, dmg: 18, reward: 32, speed: 72, patrolV: 30, sight: 170 },
    arq: { spec: 'arq', w: 12, h: 30, hp: 30, dmg: 13, reward: 28, speed: 58, sight: 250 },
    lan: { spec: 'lan', w: 14, h: 30, hp: 80, dmg: 22, reward: 50, speed: 34, sight: 180, blocks: true },
    agha: { spec: 'agha', w: 18, h: 40, hp: 380, dmg: 24, reward: 420, speed: 62, sight: 240, heavy: true, bossName: 'Agha de los Jenízaros' },
    bey: { spec: 'bey', w: 22, h: 60, hp: 1000, dmg: 26, reward: 1500, speed: 78, sight: 500, heavy: true, bossName: 'Hamza Bey, Halcón del Sultán', scale: 2, arena: true },
    akinci: { spec: 'akinci', w: 12, h: 30, hp: 44, dmg: 17, reward: 36, speed: 118, sight: 210 },
    tufek: { spec: 'tufek', w: 12, h: 30, hp: 38, dmg: 30, reward: 40, speed: 40, sight: 300 },
    deli: { spec: 'deli', w: 14, h: 34, hp: 620, dmg: 24, reward: 900, speed: 104, sight: 500, heavy: true, bossName: 'Deli Hasan, el Loco de la Frontera', arena: true },
    radu: { spec: 'radu', w: 12, h: 32, hp: 760, dmg: 23, reward: 1400, speed: 118, sight: 500, heavy: true, bossName: 'Radu cel Frumos, el Hermano Traidor', arena: true },
    mehmed: { spec: 'mehmed', w: 22, h: 62, hp: 1900, dmg: 28, reward: 3000, speed: 82, sight: 600, heavy: true, bossName: 'Mehmed II, el Conquistador', scale: 2, arena: true },
  };
  const PHASES = { bey: [0.5], deli: [0.5], radu: [0.5], mehmed: [0.66, 0.33] };

  class Enemy {
    constructor(type, x, y, id) {
      const d = ETYPES[type];
      Object.assign(this, d);
      Object.assign(this, {
        type, id, x, y, vx: 0, vy: 0, face: -1, maxHp: d.hp, state: d.arena ? 'intro' : 'patrol', st: 0, hitCount: 0, summonCd: 6,
        t: Math.random() * 5, home: x, isEnemy: true, flash: 0, cd: G.rand(0.3, 1.0), hitDone: false, flinches: 0,
        walkT: 0, dead: false, deathT: 0, glint: 0, glintCol: '#ffffff', combo: 0, phase: 1, armorT: 0, onGround: false, turnT: 0,
      });
    }
    get P() { return G.Game.player; }
    box() { return { x: this.x - this.w / 2, y: this.y - this.h, w: this.w, h: this.h }; }
    setState(s) { this.state = s; this.st = 0; this.hitDone = false; }
    telegraph(red) {
      this.glint = 0.3;
      this.glintCol = red ? '#ff2a2a' : '#ffffff';
      G.Audio.sfx(red ? 'redglint' : 'glint');
      if (red) G.Game.spark(this.x + this.face * 8, this.y - this.h * 0.7, '#ff3030', 6);
    }
    faceP() { const dx = this.P.x - this.x; if (Math.abs(dx) > 3) this.face = Math.sign(dx); }
    sees() {
      const p = this.P;
      if (p.state === 'dead') return false;
      return Math.abs(p.x - this.x) < this.sight && Math.abs(p.y - this.y) < 64;
    }
    edgeAhead() {
      const room = G.Game.room;
      const fx = this.x + this.face * (this.w / 2 + 3);
      const tx = Math.floor(fx / T), ty = Math.floor((this.y + 2) / T);
      const t = G.tileAt(room, tx, ty, true);
      const wall = isSolid(G.tileAt(room, tx, Math.floor((this.y - 8) / T), true));
      return !(isSolid(t) || t === PLAT) || wall;
    }
    strikeBox(reach, top, bot) {
      top = top || 30; bot = bot == null ? 2 : bot;
      return { x: this.face > 0 ? this.x : this.x - reach, y: this.y - top, w: reach, h: top - bot };
    }
    tryHit(box, dmg, parryable) {
      if (this.hitDone) return;
      const p = this.P;
      if (G.overlap(box, p.box())) {
        this.hitDone = true;
        const r = p.receiveAttack({ dmg, x: this.x, parryable, enemy: this });
        if (r === 'parried') this.onParried();
      }
    }
    onParried() {
      this.setState('stagger');
      this.staggerT = this.heavy ? 1.25 : 1.6;
      this.vx = -this.face * 90;
    }
    takeHit(dmg, srcX, opt) {
      opt = opt || {};
      if (this.dead || this.state === 'intro' || this.state === 'phase' || this.state === 'roar') return 'none';
      if (this.type === 'radu' && this.state === 'stance') {
        this.faceP(); this.setState('counter'); this.telegraph(true);
        return 'blocked';
      }
      this.hitCount++;
      const fromFront = Math.sign(srcX - this.x) === this.face;
      if (this.blocks && fromFront && !opt.unblockable && ['patrol', 'chase', 'windup'].includes(this.state)) {
        this.faceP();
        return 'blocked';
      }
      let res = 'hit';
      if (this.state === 'stagger') { dmg *= opt.riposte || 3; res = 'riposte'; }
      this.hp -= dmg;
      this.flash = 0.12;
      if (this.state === 'patrol') this.setState('chase');
      if (this.hp <= 0) { this.die(srcX); return 'kill'; }
      if (res === 'riposte') { this.setState('hurt'); this.vx = Math.sign(this.x - srcX) * 170; return res; }
      if (!this.heavy) {
        if (this.armorT > 0) return res;
        this.flinches++;
        if (this.flinches >= 3) { this.flinches = 0; this.armorT = 1.6; }
        this.setState('hurt');
        this.vx = Math.sign(this.x - srcX) * 95;
        this.face = Math.sign(srcX - this.x) || this.face;
      } else {
        this.vx += Math.sign(this.x - srcX) * 15;
      }
      return res;
    }
    die(srcX) {
      this.dead = true; this.deathT = 0;
      this.vx = Math.sign(this.x - srcX) * 110; this.vy = -130;
      if (this.type === 'mehmed') { this.flee = true; this.face = 1; this.vy = 0; }
      G.Game.onEnemyDeath(this);
    }
    update(dt) {
      const Gm = G.Game;
      this.t += dt; this.st += dt;
      if (this.flash > 0) this.flash -= dt;
      if (this.cd > 0) this.cd -= dt;
      if (this.glint > 0) this.glint -= dt;
      if (this.armorT > 0) this.armorT -= dt;
      if (this.dead) {
        this.deathT += dt;
        if (this.flee) { this.vx = this.deathT > 0.8 ? 150 : 0; this.walkT += dt * 1.6; this.state = this.deathT > 0.8 ? 'chase' : 'stagger'; }
        else if (this.onGround) this.vx = G.approach(this.vx, 0, 400 * dt);
        this.vy = Math.min(500, this.vy + 950 * dt);
        G.moveBody(this, dt, Gm.room);
        return;
      }
      if (this.state === 'stagger') {
        this.vx = G.approach(this.vx, 0, 400 * dt);
        if (this.st >= this.staggerT) this.setState('chase');
      } else if (this.state === 'hurt') {
        this.vx = G.approach(this.vx, 0, 500 * dt);
        if (this.st >= (this.heavy ? 0.15 : 0.3)) this.setState('chase');
      } else AI[this.type].call(this, dt);
      if (!this.noGrav) this.vy = Math.min(500, this.vy + 950 * dt);
      G.moveBody(this, dt, Gm.room);
      if (this.y > Gm.room.h * T + 80) { this.dead = true; this.removed = true; }
    }
    pose() {
      const p = { t: this.t, walk: this.walkT, arm: 1.2, arm2: 1.4, wAng: 0.6 };
      if (Math.abs(this.vx) > 8 && this.onGround && this.state !== 'stagger' && this.state !== 'hurt') {
        p.legSwing = 3.5;
        p.bob = -Math.round(Math.abs(Math.sin(this.walkT * Math.PI * 2)));
        p.arm2 = 1.4 + Math.sin(this.walkT * 6.283) * 0.4;
      }
      POSE[this.type] && POSE[this.type].call(this, p);
      if (this.state === 'stagger') {
        p.arm = -0.8; p.arm2 = -1.2; p.lean = -3; p.wAng = -1.5; p.legs = [[-4, 0], [2, -1]]; p.shieldDown = true; p.draw = 0;
      } else if (this.state === 'hurt') {
        p.lean = -2; p.arm = -0.3; p.wAng = -0.6;
      }
      if (this.glint > 0) p.glint = this.glintCol;
      return p;
    }
    draw(c) {
      if (this.customDraw) return this.customDraw(c);
      const spec = A.SPECS[this.spec];
      const p = this.pose();
      const sc = this.scale || 1;
      if (this.dead && this.flee) {
        const alpha = this.deathT > 1.4 ? Math.max(0, 1 - (this.deathT - 1.4) / 0.8) : 1;
        if (alpha > 0) A.drawEntity(c, spec, this.x, this.y, this.face, p, { scale: sc, alpha });
        return;
      }
      if (this.dead) {
        const k = Math.min(1, this.deathT * 3);
        const alpha = this.deathT > 1.2 ? Math.max(0, 1 - (this.deathT - 1.2) / 0.8) : 1;
        if (alpha <= 0) return;
        A.drawEntity(c, spec, this.x, this.y - 1, this.face, p, { rot: -this.face * k * 1.5 * -1, scale: sc, alpha, flash: this.deathT < 0.1 ? '#ffffff' : null });
        return;
      }
      A.drawEntity(c, spec, this.x, this.y, this.face, p, { scale: sc, flash: this.flash > 0 ? '#ffffff' : null });
      if (this.state === 'stagger' && Math.floor(this.t * 8) % 2 === 0) {
        const y = this.y - this.h - 10 - (sc > 1 ? 12 : 0);
        A.R(c, this.x - 1, y - 6, 3, 6, '#f4d060');
        A.R(c, this.x - 1, y + 2, 3, 2, '#f4d060');
      }
    }
  }
  G.Enemy = Enemy;
  G.ETYPES = ETYPES;

  // Comportamiento común de los jefes con arena: presentación, rugido y cambios de fase
  function bossCommon() {
    const p = this.P, Gm = G.Game;
    if (this.state === 'intro') {
      this.vx = 0; this.faceP();
      if (p.x > (Gm.room.def.bossTrigger || 9) * T && p.state !== 'dead') {
        this.setState('roar'); G.Audio.sfx('roar'); Gm.shake = 6; Gm.setBoss(this); Gm.lockArena(true); Gm.bossLine(this.type);
      }
      return true;
    }
    if (this.state === 'roar' || this.state === 'phase') {
      this.vx = 0; this.faceP();
      if (this.state === 'phase' && this.st < 0.02) { G.Audio.sfx('roar'); Gm.shake = 8; Gm.ring(this.x, this.y - this.h / 2, '#ff3030'); }
      if (this.st >= (this.state === 'phase' ? 1.4 : 1.2)) { this.cd = 0.4; this.setState('chase'); }
      return true;
    }
    const th = this.phases || PHASES[this.type];
    if (th && this.state === 'chase' && this.phase <= th.length && this.hp < this.maxHp * th[this.phase - 1]) {
      this.phase++; this.setState('phase'); return true;
    }
    return false;
  }
  function bodyBox(e, pad) { return { x: e.x - e.w / 2 - pad, y: e.y - e.h, w: e.w + pad * 2, h: e.h }; }
  function comboStep(e, maxC, cdA, cdB) {
    if (e.combo < maxC - 1) { e.combo++; e.setState('windup'); e.telegraph(false); }
    else { e.combo = 0; e.cd = G.rand(cdA, cdB); e.setState('recover'); }
  }

  const AI = {
    akinci(dt) {
      const p = this.P, dx = p.x - this.x, adx = Math.abs(dx);
      switch (this.state) {
        case 'patrol':
          this.vx = this.face * 36; this.walkT += dt * 0.6;
          if (this.hitWall || this.edgeAhead() || (Math.abs(this.x - this.home) > 60 && Math.sign(this.x - this.home) === this.face)) this.face *= -1;
          if (this.sees()) this.setState('chase');
          break;
        case 'chase':
          this.faceP();
          if (adx > 34 && !this.edgeAhead()) { this.vx = this.face * this.speed; this.walkT += dt * 1.4; } else this.vx = 0;
          if (this.cd <= 0 && Math.abs(p.y - this.y) < 40) {
            if (adx > 64 && adx < 130) { this.setState('leapPrep'); this.telegraph(false); }
            else if (adx < 42) { this.setState('windup'); this.telegraph(false); }
          }
          if (!this.sees() && this.st > 3) this.setState('patrol');
          break;
        case 'windup':
          this.vx = 0; if (this.st < 0.15) this.faceP();
          if (this.st >= 0.34) this.setState('strike');
          break;
        case 'strike':
          this.vx = this.st < 0.08 ? this.face * 140 : G.approach(this.vx, 0, 900 * dt);
          if (this.st > 0.03 && this.st < 0.14) this.tryHit(this.strikeBox(32, 30, 2), this.dmg, true);
          if (this.st >= 0.22) { this.cd = G.rand(0.4, 0.9); this.setState('recover'); }
          break;
        case 'leapPrep':
          this.vx = 0; this.faceP();
          if (this.st >= 0.42) { this.vy = -230; this.vx = this.face * 230; this.onGround = false; this.setState('lunge'); }
          break;
        case 'lunge':
          if (this.st < 0.5) this.tryHit(this.strikeBox(26, 30, 0), this.dmg, true);
          if (this.onGround && this.st > 0.1) { this.vx = 0; this.cd = G.rand(0.6, 1.1); this.setState('recover'); }
          break;
        case 'recover':
          this.vx = G.approach(this.vx, 0, 900 * dt);
          if (this.st >= 0.5) this.setState('chase');
          break;
      }
    },
    tufek(dt) {
      const p = this.P, dx = p.x - this.x, adx = Math.abs(dx);
      switch (this.state) {
        case 'patrol':
          this.vx = 0;
          if (this.st > 3.5) { this.face *= -1; this.st = 0; }
          if (this.sees()) this.setState('chase');
          break;
        case 'chase':
          this.faceP(); this.vx = 0;
          if (this.cd <= 0 && adx < 46 && Math.abs(p.y - this.y) < 30) { this.setState('windup'); this.telegraph(false); }
          else if (this.cd <= 0 && this.sees() && adx >= 46) { this.setState('aim'); this.telegraph(true); }
          if (!this.sees() && this.st > 3) this.setState('patrol');
          break;
        case 'aim':
          this.vx = 0;
          if (this.st < 0.6) this.faceP();
          if (this.st > 0.6 && this.st < 0.65) this.glint = 0.2;
          if (this.st >= 1.15) { G.Game.shootBullet(this); this.cd = G.rand(2.2, 3.0); this.setState('recover'); }
          break;
        case 'windup':
          this.vx = 0;
          if (this.st >= 0.42) this.setState('strike');
          break;
        case 'strike':
          this.vx = this.st < 0.08 ? this.face * 90 : 0;
          if (this.st > 0.04 && this.st < 0.16) this.tryHit(this.strikeBox(28, 30, 6), 14, true);
          if (this.st >= 0.26) { this.cd = 1.0; this.setState('recover'); }
          break;
        case 'recover':
          this.vx = 0;
          if (this.st >= 0.6) this.setState('chase');
          break;
      }
    },
    deli(dt) {
      if (bossCommon.call(this)) return;
      const p = this.P, dx = p.x - this.x, adx = Math.abs(dx), Gm = G.Game;
      const sp = this.phase === 2 ? 1.2 : 1;
      switch (this.state) {
        case 'chase':
          this.faceP();
          if (adx > 40 && !this.edgeAhead()) { this.vx = this.face * this.speed * sp; this.walkT += dt * 1.2; } else this.vx = 0;
          if (this.cd <= 0) {
            const r = Math.random();
            if (adx < 56 && r < 0.55) { this.combo = 0; this.setState('windup'); this.telegraph(false); }
            else if (r < 0.75) { this.setState('leapPrep'); this.telegraph(true); }
            else { this.setState('whirlPrep'); this.telegraph(true); }
          }
          break;
        case 'windup':
          this.vx = 0; if (this.st < 0.15) this.faceP();
          if (this.st >= (this.combo ? 0.24 : 0.38) / sp) this.setState('strike');
          break;
        case 'strike':
          this.vx = this.st < 0.08 ? this.face * 140 : G.approach(this.vx, 0, 900 * dt);
          if (this.st > 0.03 && this.st < 0.15) this.tryHit(this.strikeBox(38, 36, 0), this.dmg, true);
          if (this.st >= 0.24) comboStep(this, this.phase === 2 ? 4 : 3, 0.6, 0.9);
          break;
        case 'leapPrep':
          this.vx = 0; this.faceP();
          if (this.st >= 0.45 / sp) { this.vy = -420; this.vx = G.clamp(dx / 0.75, -270, 270); this.onGround = false; this.setState('leap'); }
          break;
        case 'leap':
          if (this.onGround && this.st > 0.1) {
            this.vx = 0; Gm.slam(this.x, this.y, 60, 24); Gm.wave(this.x, this.y, -1); Gm.wave(this.x, this.y, 1);
            this.cd = G.rand(0.5, 0.9); this.setState('recover');
          }
          break;
        case 'whirlPrep':
          this.vx = 0; this.faceP();
          if (this.st >= 0.55 / sp) this.setState('whirl');
          break;
        case 'whirl':
          this.vx = this.face * 175 * sp;
          if (this.st % 0.18 < dt) { this.hitDone = false; G.Audio.sfx('swing'); }
          this.tryHit(bodyBox(this, 16), Math.round(this.dmg * 0.7), false);
          if (Math.random() < 0.5) Gm.spark(this.x + G.rand(-14, 14), this.y - 20, '#fff0d0', 1);
          if (this.hitWall || this.st >= 0.95) { this.vx = 0; this.cd = 0.5; this.setState('dizzy'); }
          break;
        case 'dizzy':
          this.vx = 0;
          if (this.st >= 1.0) this.setState('chase');
          break;
        case 'recover':
          this.vx = G.approach(this.vx, 0, 900 * dt);
          if (this.st >= 0.85 / sp) this.setState('chase');
          break;
      }
    },
    radu(dt) {
      if (bossCommon.call(this)) return;
      const p = this.P, dx = p.x - this.x, adx = Math.abs(dx), Gm = G.Game;
      const sp = this.phase === 2 ? 1.25 : 1;
      switch (this.state) {
        case 'chase':
          this.faceP();
          if (adx > 48 && !this.edgeAhead()) { this.vx = this.face * this.speed * sp; this.walkT += dt * 1.3; } else this.vx = 0;
          if (this.hitCount >= 3 && adx < 60) { this.hitCount = 0; this.setState('backstep'); this.vy = -220; this.vx = -this.face * 210; this.onGround = false; break; }
          if (this.cd <= 0) {
            const r = Math.random();
            if (adx < 62 && r < 0.4) { this.combo = 0; this.setState('windup'); this.telegraph(false); }
            else if (r < 0.55) { this.setState('stance'); this.glint = 1.1; this.glintCol = '#80b0ff'; G.Audio.sfx('glint'); }
            else if (r < 0.77) { this.setState('throwPrep'); this.telegraph(false); }
            else { this.setState('dashPrep'); this.telegraph(true); }
          }
          break;
        case 'windup':
          this.vx = 0; if (this.st < 0.12) this.faceP();
          if (this.st >= (this.combo ? 0.2 : 0.32) / sp) this.setState('strike');
          break;
        case 'strike':
          this.vx = this.st < 0.08 ? this.face * 160 : G.approach(this.vx, 0, 900 * dt);
          if (this.st > 0.03 && this.st < 0.14) this.tryHit(this.strikeBox(40, 34, 0), this.dmg, true);
          if (this.st >= 0.2) comboStep(this, this.phase === 2 ? 4 : 3, 0.4, 0.8);
          break;
        case 'stance':
          this.vx = 0; this.faceP();
          this.glint = Math.max(this.glint, 0.05); this.glintCol = '#80b0ff';
          if (this.st >= 1.15) { this.cd = 0.3; this.setState('chase'); }
          break;
        case 'counter':
          this.vx = this.st < 0.07 ? this.face * 220 : G.approach(this.vx, 0, 900 * dt);
          if (this.st > 0.05 && this.st < 0.16) this.tryHit(this.strikeBox(46, 34, 0), this.dmg + 8, false);
          if (this.st >= 0.4) { this.cd = 0.6; this.setState('recover'); }
          break;
        case 'throwPrep':
          this.vx = 0; this.faceP();
          if (this.st >= 0.4 / sp) { Gm.daggers(this, this.phase === 2 ? 5 : 3); this.cd = G.rand(0.6, 1.0); this.setState('recover'); }
          break;
        case 'dashPrep':
          this.vx = 0; this.faceP();
          if (this.st >= 0.5 / sp) { this.setState('dash'); G.Audio.sfx('dash'); }
          break;
        case 'dash':
          this.vx = this.face * 430;
          if (this.st % 0.05 < dt) Gm.ghost(this);
          this.tryHit(bodyBox(this, 12), this.dmg + 4, false);
          if (this.hitWall || this.st >= 0.42) { this.vx = 0; this.cd = G.rand(0.3, 0.7); this.setState('recover'); }
          break;
        case 'backstep':
          if (this.onGround && this.st > 0.1) { this.vx = 0; this.cd = 0; this.setState('chase'); }
          break;
        case 'recover':
          this.vx = G.approach(this.vx, 0, 900 * dt);
          if (this.st >= 0.7 / sp) this.setState('chase');
          break;
      }
    },
    mehmed(dt) {
      if (bossCommon.call(this)) return;
      const p = this.P, dx = p.x - this.x, adx = Math.abs(dx), Gm = G.Game;
      const sp = [1, 1.15, 1.3][this.phase - 1];
      if (this.summonCd > 0) this.summonCd -= dt;
      switch (this.state) {
        case 'chase':
          this.faceP();
          if (adx > 64 && !this.edgeAhead()) { this.vx = this.face * this.speed * sp; this.walkT += dt * 0.7; } else this.vx = 0;
          if (this.cd <= 0) {
            const r = Math.random();
            const summons = Gm.enemies.filter((e) => e.isSummon && !e.dead).length;
            if (adx < 84 && r < 0.42) { this.combo = 0; this.setState('windup'); this.telegraph(false); }
            else if (this.phase >= 2 && r < 0.55 && this.summonCd <= 0 && summons < 2) { this.setState('summon'); this.telegraph(true); }
            else if (this.phase >= 2 && r < 0.7) { this.setState('cannonPrep'); this.telegraph(true); }
            else if (this.phase === 3 && r < 0.8) { this.setState('rollPrep'); this.telegraph(true); }
            else if (r < 0.9) { this.setState('dashPrep'); this.telegraph(true); }
            else { this.setState('leapPrep'); this.telegraph(true); }
          }
          break;
        case 'windup':
          this.vx = 0; if (this.st < 0.2) this.faceP();
          if (this.st >= (this.combo ? 0.3 : 0.5) / sp) this.setState('strike');
          break;
        case 'strike':
          this.vx = this.st < 0.1 ? this.face * 150 : G.approach(this.vx, 0, 900 * dt);
          if (this.st > 0.04 && this.st < 0.17) this.tryHit(this.strikeBox(68, 64, 0), this.dmg, true);
          if (this.st >= 0.3) comboStep(this, this.phase + 1, 0.5, 0.9);
          break;
        case 'dashPrep':
          this.vx = 0; this.faceP();
          if (this.st >= 0.6 / sp) { this.setState('dash'); G.Audio.sfx('dash'); }
          break;
        case 'dash':
          this.vx = this.face * 420;
          if (this.st % 0.05 < dt) Gm.ghost(this);
          this.tryHit(bodyBox(this, 14), this.dmg + 4, false);
          if (this.hitWall || this.st >= 0.5) { this.vx = 0; this.cd = G.rand(0.4, 0.8); this.setState('recover'); }
          break;
        case 'leapPrep':
          this.vx = 0; this.faceP();
          if (this.st >= 0.5 / sp) { this.vy = -440; this.vx = G.clamp(dx / 0.9, -270, 270); this.onGround = false; this.setState('leap'); }
          break;
        case 'leap':
          if (this.onGround && this.st > 0.1) {
            this.vx = 0; Gm.slam(this.x, this.y, 64, 26); Gm.wave(this.x, this.y, -1); Gm.wave(this.x, this.y, 1);
            this.cd = G.rand(0.6, 1.0) / sp; this.setState('recover');
          }
          break;
        case 'summon':
          this.vx = 0;
          if (this.st >= 0.5 && !this.hitDone) { this.hitDone = true; Gm.summon(this); this.summonCd = 14; }
          if (this.st >= 1.0) { this.cd = 0.4; this.setState('chase'); }
          break;
        case 'cannonPrep':
          this.vx = 0;
          if (this.st >= 0.6) { Gm.bombard(p.x, this.phase === 3 ? 7 : 5); this.cd = 1.0; this.setState('recover'); }
          break;
        case 'rollPrep':
          this.vx = 0; this.faceP();
          if (this.st >= 0.6) { Gm.rollBall(this); this.cd = 0.9; this.setState('recover'); }
          break;
        case 'recover':
          this.vx = G.approach(this.vx, 0, 900 * dt);
          if (this.st >= 0.85 / sp) this.setState('chase');
          break;
      }
    },
    jen(dt) {
      const p = this.P, dx = p.x - this.x, adx = Math.abs(dx);
      switch (this.state) {
        case 'patrol':
          this.vx = this.face * this.patrolV;
          this.walkT += dt * 0.6;
          if (this.hitWall || this.edgeAhead() || (Math.abs(this.x - this.home) > 56 && Math.sign(this.x - this.home) === this.face)) this.face *= -1;
          if (this.sees()) this.setState('chase');
          break;
        case 'chase':
          this.faceP();
          if (adx > 30 && !this.edgeAhead()) { this.vx = this.face * this.speed; this.walkT += dt * 1.1; } else this.vx = 0;
          if (adx < 40 && Math.abs(p.y - this.y) < 30 && this.cd <= 0) { this.setState('windup'); this.telegraph(false); }
          if (!this.sees() && this.st > 3) this.setState('patrol');
          break;
        case 'windup':
          this.vx = 0;
          if (this.st < 0.2) this.faceP();
          if (this.st >= (this.combo ? 0.3 : 0.5)) this.setState('strike');
          break;
        case 'strike':
          this.vx = this.st < 0.1 ? this.face * 120 : G.approach(this.vx, 0, 800 * dt);
          if (this.st > 0.04 && this.st < 0.16) this.tryHit(this.strikeBox(32, 30, 2), this.dmg, true);
          if (this.st >= 0.24) {
            if (!this.combo && Math.random() < 0.4) { this.combo = 1; this.setState('windup'); this.telegraph(false); }
            else { this.combo = 0; this.cd = G.rand(0.5, 1.1); this.setState('recover'); }
          }
          break;
        case 'recover':
          this.vx = G.approach(this.vx, 0, 800 * dt);
          if (this.st >= 0.55) this.setState('chase');
          break;
      }
    },
    arq(dt) {
      const p = this.P, dx = p.x - this.x, adx = Math.abs(dx);
      switch (this.state) {
        case 'patrol':
          this.vx = 0;
          if (this.st > 3) { this.face *= -1; this.st = 0; }
          if (this.sees()) this.setState('chase');
          break;
        case 'chase':
          if (adx < 72) {
            this.face = -Math.sign(dx) || 1;
            if (!this.edgeAhead()) { this.vx = this.face * this.speed; this.walkT += dt; } else { this.vx = 0; this.faceP(); }
          } else { this.vx = 0; this.faceP(); }
          if ((adx >= 72 || this.vx === 0) && this.cd <= 0 && this.sees()) { this.faceP(); this.setState('aim'); this.telegraph(false); }
          if (!this.sees() && this.st > 3) this.setState('patrol');
          break;
        case 'aim':
          this.vx = 0;
          this.faceP();
          if (this.st >= 0.85) {
            G.Game.shootArrow(this);
            G.Audio.sfx('bow');
            this.cd = G.rand(1.3, 2.1);
            this.setState('recover');
          }
          break;
        case 'recover':
          if (this.st > 0.45) this.setState('chase');
          break;
      }
    },
    lan(dt) {
      const p = this.P, dx = p.x - this.x, adx = Math.abs(dx);
      switch (this.state) {
        case 'patrol':
          this.vx = this.face * 22;
          this.walkT += dt * 0.5;
          if (this.hitWall || this.edgeAhead() || (Math.abs(this.x - this.home) > 40 && Math.sign(this.x - this.home) === this.face)) this.face *= -1;
          if (this.sees()) this.setState('chase');
          break;
        case 'chase': {
          const sd = Math.sign(dx) || this.face;
          if (sd !== this.face) {
            this.turnT += dt;
            if (this.turnT > 0.5) { this.face = sd; this.turnT = 0; }
          } else this.turnT = 0;
          if (adx > 44 && sd === this.face && !this.edgeAhead()) { this.vx = this.face * this.speed; this.walkT += dt * 0.6; } else this.vx = 0;
          if (adx < 56 && sd === this.face && this.cd <= 0 && Math.abs(p.y - this.y) < 30) { this.setState('windup'); this.telegraph(false); }
          if (!this.sees() && this.st > 3) this.setState('patrol');
          break;
        }
        case 'windup':
          this.vx = 0;
          if (this.st >= 0.6) this.setState('strike');
          break;
        case 'strike':
          this.vx = this.st < 0.12 ? this.face * 90 : 0;
          if (this.st > 0.06 && this.st < 0.22) this.tryHit(this.strikeBox(56, 26, 8), this.dmg, true);
          if (this.st >= 0.3) { this.cd = G.rand(0.8, 1.4); this.setState('recover'); }
          break;
        case 'recover':
          this.vx = 0;
          if (this.st >= 0.9) this.setState('chase');
          break;
      }
    },
    agha(dt) {
      const p = this.P, dx = p.x - this.x, adx = Math.abs(dx), Gm = G.Game;
      switch (this.state) {
        case 'patrol':
          this.vx = 0;
          if (adx < 230 && Math.abs(p.y - this.y) < 80 && p.state !== 'dead') {
            this.setState('roar'); G.Audio.sfx('roar'); Gm.shake = 5; Gm.setBoss(this);
          }
          break;
        case 'roar':
          this.faceP();
          if (this.st >= 1.0) this.setState('chase');
          break;
        case 'chase':
          this.faceP();
          if (adx > 46 && !this.edgeAhead()) { this.vx = this.face * this.speed; this.walkT += dt * 0.8; } else this.vx = 0;
          if (this.cd <= 0) {
            const r = Math.random();
            if (adx < 64) { this.combo = 0; this.setState('windup'); this.telegraph(false); }
            else if (adx < 220 && r < 0.5) { this.setState('leapPrep'); this.telegraph(true); }
            else if (r < 0.8) { this.setState('chargePrep'); this.telegraph(true); }
            else this.cd = 0.6;
          }
          break;
        case 'windup':
          this.vx = 0;
          if (this.st < 0.25) this.faceP();
          if (this.st >= (this.combo ? 0.32 : 0.5)) this.setState('strike');
          break;
        case 'strike':
          this.vx = this.st < 0.1 ? this.face * 110 : G.approach(this.vx, 0, 900 * dt);
          if (this.st > 0.05 && this.st < 0.18) this.tryHit(this.strikeBox(42, 40, 0), this.dmg, true);
          if (this.st >= 0.3) {
            if (this.combo < 2) { this.combo++; this.setState('windup'); this.telegraph(false); }
            else { this.combo = 0; this.cd = G.rand(0.6, 1.0); this.setState('recover'); }
          }
          break;
        case 'recover':
          this.vx = G.approach(this.vx, 0, 900 * dt);
          if (this.st >= 0.9) this.setState('chase');
          break;
        case 'leapPrep':
          this.vx = 0; this.faceP();
          if (this.st >= 0.5) { this.vy = -390; this.vx = G.clamp(dx / 0.8, -240, 240); this.onGround = false; this.setState('leap'); }
          break;
        case 'leap':
          if (this.onGround && this.st > 0.1) { this.vx = 0; Gm.slam(this.x, this.y, 92, 26); this.cd = G.rand(0.6, 1.0); this.setState('recover'); }
          break;
        case 'chargePrep':
          this.vx = 0; this.faceP();
          if (this.st >= 0.65) this.setState('charge');
          break;
        case 'charge':
          this.vx = this.face * 250;
          this.walkT += dt * 2.5;
          if (Math.random() < 0.5) Gm.dust(this.x - this.face * 8, this.y, 1);
          this.tryHit({ x: this.x - this.w / 2 - 6, y: this.y - this.h, w: this.w + 12, h: this.h }, this.dmg + 4, false);
          if (this.hitWall || this.st >= 0.75 || this.edgeAhead()) {
            if (this.hitWall) { Gm.shake = 5; G.Audio.sfx('slam'); }
            this.vx = 0; this.cd = G.rand(0.5, 0.9); this.setState('recover');
          }
          break;
      }
    },
    bey(dt) {
      const p = this.P, dx = p.x - this.x, adx = Math.abs(dx), Gm = G.Game;
      const sp = this.phase === 2 ? 1.25 : 1;
      switch (this.state) {
        case 'intro':
          bossCommon.call(this);
          break;
        case 'roar': case 'phase':
          this.vx = 0; this.faceP();
          if (this.state === 'phase' && this.st < 0.05) { G.Audio.sfx('roar'); Gm.shake = 8; }
          if (this.st >= (this.state === 'phase' ? 1.4 : 1.2)) { this.cd = 0.4; this.setState('chase'); }
          break;
        case 'chase':
          this.faceP();
          if (adx > 60 && !this.edgeAhead()) { this.vx = this.face * this.speed * sp; this.walkT += dt * 0.7; } else this.vx = 0;
          if (this.phase === 1 && this.hp < this.maxHp * 0.5) { this.phase = 2; this.setState('phase'); break; }
          if (this.cd <= 0) {
            const r = Math.random();
            if (adx < 80 && r < 0.6) { this.combo = 0; this.setState('windup'); this.telegraph(false); }
            else if (this.phase === 2 && r < 0.35) { this.setState('rainPrep'); this.telegraph(true); }
            else if (r < 0.7) { this.setState('dashPrep'); this.telegraph(true); }
            else { this.setState('leapPrep'); this.telegraph(true); }
          }
          break;
        case 'windup':
          this.vx = 0;
          if (this.st < 0.25) this.faceP();
          if (this.st >= (this.combo ? 0.34 : 0.55) / sp) this.setState('strike');
          break;
        case 'strike':
          this.vx = this.st < 0.1 ? this.face * 150 : G.approach(this.vx, 0, 900 * dt);
          if (this.st > 0.04 && this.st < 0.17) this.tryHit(this.strikeBox(64, 62, 0), this.dmg, true);
          if (this.st >= 0.3) {
            const maxC = this.phase === 2 ? 3 : 2;
            if (this.combo < maxC - 1) { this.combo++; this.setState('windup'); this.telegraph(false); }
            else { this.combo = 0; this.cd = G.rand(0.6, 1.0) / sp; this.setState('recover'); }
          }
          break;
        case 'recover':
          this.vx = G.approach(this.vx, 0, 900 * dt);
          if (this.st >= 0.9 / sp) this.setState('chase');
          break;
        case 'dashPrep':
          this.vx = 0; this.faceP();
          if (this.st >= 0.7 / sp) { this.setState('dash'); G.Audio.sfx('dash'); }
          break;
        case 'dash':
          this.vx = this.face * 400;
          if (this.st % 0.05 < dt) Gm.ghost(this);
          this.tryHit({ x: this.x - this.w / 2 - 14, y: this.y - this.h, w: this.w + 28, h: this.h }, this.dmg + 4, false);
          if (this.hitWall || this.st >= 0.5) { this.vx = 0; this.cd = G.rand(0.4, 0.8); this.setState('recover'); }
          break;
        case 'leapPrep':
          this.vx = 0; this.faceP();
          if (this.st >= 0.55 / sp) { this.vy = -430; this.vx = G.clamp(dx / 0.9, -260, 260); this.onGround = false; this.setState('leap'); }
          break;
        case 'leap':
          if (this.onGround && this.st > 0.1) {
            this.vx = 0;
            Gm.slam(this.x, this.y, 60, 24);
            Gm.wave(this.x, this.y, -1);
            Gm.wave(this.x, this.y, 1);
            this.cd = G.rand(0.6, 1.0) / sp;
            this.setState('recover');
          }
          break;
        case 'rainPrep':
          this.vx = 0;
          if (this.st >= 0.6) { Gm.arrowRain(p.x); this.cd = 1.2; this.setState('recover'); }
          break;
      }
    },
  };

  function bossPose(p) {
    p.arm = 1.0; p.wAng = 0.5;
    switch (this.state) {
      case 'intro': p.arm = 1.4; p.wAng = 1.55; p.arm2 = 1.0; break;
      case 'roar': case 'phase': case 'rainPrep': case 'summon': case 'cannonPrep':
        p.arm = -1.9; p.wAng = -1.6; p.lean = -2; p.arm2 = -1.4; break;
      case 'windup': case 'dashPrep': case 'leapPrep': case 'whirlPrep': case 'rollPrep': case 'throwPrep':
        p.arm = this.combo % 2 ? 1.4 : -2.2; p.wAng = this.combo % 2 ? 1.6 : -2.1; p.lean = -2; p.legs = [[-5, 0], [4, 0]];
        if (this.state === 'dashPrep' || this.state === 'rollPrep') { p.arm = 2.6; p.wAng = 3.0; p.crouch = 3; p.lean = 2; }
        if (this.state === 'leapPrep') p.crouch = 3;
        if (this.state === 'throwPrep') { p.arm = 2.8; p.arm2 = -0.5; p.wAng = 2.4; }
        break;
      case 'strike': case 'counter': {
        const u = Math.min(1, this.st / 0.12);
        if (this.combo % 2) p.arm = G.lerp(1.4, -1.7, G.easeOut(u)); else p.arm = G.lerp(-2.2, 1.1, G.easeOut(u));
        p.wAng = p.arm; p.lean = 3; p.legs = [[-6, 0], [5, 0]];
        break;
      }
      case 'stance': p.arm = 1.9; p.wAng = 2.6; p.crouch = 3; p.lean = -1; p.legs = [[-6, 0], [4, 0]]; p.arm2 = 0.3; break;
      case 'whirl': p.arm = this.t * 26; p.wAng = p.arm; p.lean = 2; p.legSwing = 3; break;
      case 'dizzy': p.arm = 1.4; p.wAng = 1.6; p.lean = Math.round(Math.sin(this.t * 8) * 2); break;
      case 'dash': p.arm = 0.1; p.wAng = 0.05; p.lean = 4; p.crouch = 3; p.legs = [[-7, 0], [5, 0]]; break;
      case 'leap': case 'backstep': p.arm = -2.5; p.wAng = -2.2; p.legs = [[-4, -4], [4, -3]]; break;
      case 'recover': p.arm = 1.1; p.wAng = 1.2; p.crouch = 1; break;
    }
  }

  const POSE = {
    deli: bossPose, radu: bossPose, mehmed: bossPose,
    akinci(p) {
      switch (this.state) {
        case 'windup': case 'leapPrep': p.arm = -2.1; p.wAng = -2.3; p.lean = -1; p.legs = [[-4, 0], [3, 0]]; if (this.state === 'leapPrep') p.crouch = 3; break;
        case 'strike': { const u = Math.min(1, this.st / 0.1); p.arm = G.lerp(-2.1, 1.0, G.easeOut(u)); p.wAng = p.arm; p.lean = 2; p.legs = [[-5, 0], [4, 0]]; break; }
        case 'lunge': p.arm = 0.3; p.wAng = 0.1; p.lean = 3; p.legs = [[-5, -3], [4, -2]]; break;
        default: p.arm = 1.1; p.wAng = -0.5;
      }
    },
    tufek(p) {
      p.arm = 1.2; p.wAng = -1.2;
      if (this.state === 'aim') { p.arm = 0; p.wAng = 0; p.arm2 = 0.2; p.lean = -1; p.legs = [[-4, 0], [3, 0]]; }
      if (this.state === 'windup') { p.arm = -1.4; p.wAng = -2.4; p.lean = -1; }
      if (this.state === 'strike') { p.arm = 0.6; p.wAng = 0.2; p.lean = 3; }
    },
    jen(p) {
      switch (this.state) {
        case 'windup': p.arm = -2.1; p.wAng = -2.3; p.lean = -1; p.legs = [[-4, 0], [3, 0]]; break;
        case 'strike': { const u = Math.min(1, this.st / 0.12); p.arm = G.lerp(-2.1, 1.0, G.easeOut(u)); p.wAng = p.arm - 0.1; p.lean = 2; p.legs = [[-5, 0], [4, 0]]; break; }
        case 'recover': p.arm = 1.0; p.wAng = 0.9; p.lean = 1; break;
        default: p.arm = 1.1; p.wAng = -0.6;
      }
    },
    arq(p) {
      p.arm = 1.3; p.wAng = 0;
      if (this.state === 'aim') { p.arm = 0; p.arm2 = -0.1; p.draw = Math.min(1, this.st / 0.6); p.lean = -1; p.legs = [[-4, 0], [3, 0]]; }
      if (this.state === 'recover') { p.arm = 0.1; }
    },
    lan(p) {
      p.arm = 0.35; p.wAng = 0;
      switch (this.state) {
        case 'windup': p.arm = 0.9; p.wAng = -0.05; p.lean = -2; p.legs = [[-4, 0], [3, 0]]; break;
        case 'strike': p.arm = 0; p.wAng = 0; p.lean = 3; p.legs = [[-6, 0], [4, 0]]; break;
        case 'recover': p.arm = 0.6; p.wAng = 0.3; p.shieldDown = true; break;
      }
    },
    agha(p) {
      p.arm = 1.1; p.wAng = -0.9;
      switch (this.state) {
        case 'roar': p.arm = -1.8; p.wAng = -1.6; p.lean = -2; p.arm2 = -1.6; break;
        case 'windup': case 'chargePrep': case 'leapPrep': p.arm = -2.2; p.wAng = -2.0; p.lean = -2; p.legs = [[-5, 0], [4, 0]]; if (this.state === 'leapPrep') p.crouch = 3; break;
        case 'strike': { const u = Math.min(1, this.st / 0.12); p.arm = G.lerp(-2.2, 1.1, G.easeOut(u)); p.wAng = p.arm; p.lean = 3; p.legs = [[-6, 0], [5, 0]]; break; }
        case 'charge': p.arm = 0.2; p.wAng = 0; p.lean = 4; p.legSwing = 5; break;
        case 'leap': p.arm = -2.6; p.wAng = -2.4; p.legs = [[-4, -4], [4, -3]]; break;
        case 'recover': p.arm = 1.2; p.wAng = 1.0; p.crouch = 1; break;
      }
    },
    bey(p) {
      p.arm = 1.0; p.wAng = 0.5;
      switch (this.state) {
        case 'intro': p.arm = 1.4; p.wAng = 1.55; p.arm2 = 1.0; break;
        case 'roar': case 'phase': case 'rainPrep': p.arm = -1.9; p.wAng = -1.6; p.lean = -2; p.arm2 = -1.4; break;
        case 'windup': case 'dashPrep': case 'leapPrep':
          p.arm = this.combo % 2 ? 1.4 : -2.2; p.wAng = this.combo % 2 ? 1.6 : -2.1; p.lean = -2; p.legs = [[-5, 0], [4, 0]];
          if (this.state === 'dashPrep') { p.arm = 2.6; p.wAng = 3.0; p.crouch = 3; p.lean = 2; }
          if (this.state === 'leapPrep') p.crouch = 3;
          break;
        case 'strike': {
          const u = Math.min(1, this.st / 0.12);
          if (this.combo % 2) { p.arm = G.lerp(1.4, -1.7, G.easeOut(u)); } else { p.arm = G.lerp(-2.2, 1.1, G.easeOut(u)); }
          p.wAng = p.arm; p.lean = 3; p.legs = [[-6, 0], [5, 0]];
          break;
        }
        case 'dash': p.arm = 0.1; p.wAng = 0.05; p.lean = 4; p.crouch = 3; p.legs = [[-7, 0], [5, 0]]; break;
        case 'leap': p.arm = -2.5; p.wAng = -2.2; p.legs = [[-4, -4], [4, -3]]; break;
        case 'recover': p.arm = 1.1; p.wAng = 1.2; p.crouch = 1; break;
      }
    },
  };

  // ---------- Proyectiles ----------
  class Proj {
    constructor(o) { Object.assign(this, { life: 4, t: 0, grav: 0, w: 8, h: 3, owner: 'enemy', parryable: true }, o); }
    update(dt) {
      const Gm = G.Game;
      this.t += dt; this.life -= dt;
      if (this.stuck) return;
      this.vy += this.grav * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      const room = Gm.room;
      const t = G.tileAt(room, Math.floor(this.x / T), Math.floor(this.y / T), true);
      if (this.type === 'orbp') {
        if (isSolid(t)) { this.life = 0; Gm.spark(this.x, this.y, this.col || '#ff9a3a', 5); return; }
      } else if (this.type === 'ball') {
        if ((isSolid(t) || t === PLAT) && this.vy > 0) { this.life = 0; Gm.explode(this.x, Math.floor(this.y / T) * T, 30, this.dmg, this); return; }
      } else if (this.type === 'roll') {
        const ahead = G.tileAt(room, Math.floor((this.x + Math.sign(this.vx) * 8) / T), Math.floor((this.y - 2) / T), true);
        if (isSolid(ahead)) { this.life = 0; Gm.explode(this.x, this.y + 7, 30, this.dmg); return; }
        this.rot = (this.rot || 0) + this.vx * dt * 0.15;
        if (Math.random() < 0.4) Gm.dust(this.x - Math.sign(this.vx) * 6, this.y + 7, 1);
      } else if (this.type === 'wave') {
        const below = G.tileAt(room, Math.floor(this.x / T), Math.floor((this.y + 2) / T), true);
        if (isSolid(t) || !(isSolid(below) || below === PLAT)) { this.life = 0; Gm.dust(this.x, this.y, 4); return; }
        if (Math.random() < 0.6) Gm.ember(this.x, this.y - 4);
      } else if (isSolid(t) || (this.vy > 0 && t === PLAT && this.rain)) {
        if (this.type === 'bullet') { this.life = 0; Gm.spark(this.x, this.y, '#ffe0a0', 5); return; }
        this.stuck = true; this.life = Math.min(this.life, 1.0); G.Audio.sfx('thud');
        return;
      }
      const box = { x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h };
      if (this.owner === 'enemy') {
        const p = Gm.player;
        if (G.overlap(box, p.box()) && Gm.projFilter && Gm.projFilter(this)) { this.life = 0; return; }
        if (G.overlap(box, p.box())) {
          const r = p.receiveAttack({ dmg: this.dmg, x: this.x - Math.sign(this.vx || 1) * 6, parryable: this.parryable, proj: this });
          if (r === 'parried') { this.owner = 'player'; this.vx = -this.vx * 1.3; this.vy = 0; this.parryable = false; }
          else if (this.type === 'ball' || this.type === 'roll') { this.life = 0; Gm.explode(this.x, this.y + 6, 30, this.dmg); }
          else if (r === 'hit' && this.type !== 'wave') { this.life = 0; if (this.onHit) this.onHit(p); }
        }
      } else {
        for (const e of Gm.enemies) {
          if (!e.dead && G.overlap(box, e.box())) {
            const r = e.takeHit(this.dmg * 2, this.x - this.vx * 0.05, { unblockable: true });
            Gm.onPlayerHit(e, r, { mul: 1 });
            this.life = 0;
            break;
          }
        }
      }
    }
    draw(c) {
      const R = A.R;
      if (this.type === 'orbp') {
        const r = this.r || 3, col = this.owner === 'player' ? '#f0d070' : this.col || '#ff9a3a';
        for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); R(c, this.x - w, this.y + dy, w * 2 + 1, 1, col); }
        R(c, this.x - 1, this.y - 1, 2, 2, '#ffffff');
        return;
      }
      if (this.type === 'bullet') {
        R(c, this.x - 3, this.y - 1, 6, 2, '#ffe8a0');
        R(c, this.x - Math.sign(this.vx) * 6, this.y - 1, 3, 2, 'rgba(255,200,120,0.5)');
        return;
      }
      if (this.type === 'ball' || this.type === 'roll') {
        const r = this.type === 'roll' ? 8 : 5;
        for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); R(c, this.x - w, this.y + dy, w * 2, 1, this.col || '#1a1a1e'); }
        R(c, this.x - r * 0.5, this.y - r * 0.6, 2, 2, '#5a5a66');
        if (this.type === 'roll') { const a = this.rot || 0; R(c, this.x + Math.cos(a) * 5, this.y + Math.sin(a) * 5, 2, 2, '#3a3a44'); }
        else { R(c, this.x - 1, this.y - r - 3, 2, 3, '#ff9a3a'); }
        return;
      }
      if (this.type === 'arrow' && this.dagger) {
        const a = Math.atan2(this.vy, this.vx), cs = Math.cos(a), sn = Math.sin(a);
        c.globalAlpha = this.stuck ? Math.min(1, this.life) : 1;
        A.L(c, this.x - cs * 6, this.y - sn * 6, this.x, this.y, this.owner === 'player' ? '#f0d070' : '#d8dce6', 1);
        R(c, this.x - cs * 7 - 1, this.y - sn * 7 - 1, 2, 2, '#c8a040');
        c.globalAlpha = 1;
        return;
      }
      if (this.type === 'arrow') {
        const a = Math.atan2(this.vy, this.vx);
        const cs = Math.cos(a), sn = Math.sin(a);
        const fade = this.stuck ? Math.min(1, this.life) : 1;
        c.globalAlpha = fade;
        A.L(c, this.x - cs * 9, this.y - sn * 9, this.x, this.y, this.owner === 'player' ? '#f0d070' : '#a8865a', 1);
        R(c, this.x - 1, this.y - 1, 2, 2, '#d0d4dc');
        R(c, this.x - cs * 9 - 1, this.y - sn * 9 - 1, 2, 2, '#e8e0d0');
        c.globalAlpha = 1;
      } else if (this.type === 'wave') {
        const f = Math.sin(this.t * 30) * 2;
        const d = Math.sign(this.vx);
        for (let i = 0; i < 4; i++) {
          R(c, this.x - d * i * 3 - 2, this.y - 14 + i * 2 + f * 0.3, 4, 14 - i * 2, i === 0 ? '#ffd27a' : i === 1 ? '#ff8a2a' : '#b02a14');
        }
      }
    }
  }
  G.Proj = Proj;
  G.AI = AI;
  G.POSE = POSE;
  G.bossCommon = bossCommon;
  G.bossPose = bossPose;
  G.comboStep = comboStep;
  G.bodyBox = bodyBox;

  // ---------- Objetos recogibles ----------
  class Pickup {
    constructor(kind, x, y, o) { Object.assign(this, { kind, x, y, vx: 0, vy: 0, t: 0, value: 0 }, o || {}); }
    update(dt) {
      const Gm = G.Game, p = Gm.player;
      this.t += dt;
      if (this.kind === 'coin') {
        const dx = p.x - this.x, dy = p.y - 14 - this.y, d = Math.hypot(dx, dy);
        if (this.t > 0.45 && d < 70 && p.state !== 'dead') {
          this.vx = G.lerp(this.vx, (dx / d) * 260, 0.15);
          this.vy = G.lerp(this.vy, (dy / d) * 260, 0.15);
          this.x += this.vx * dt; this.y += this.vy * dt;
        } else {
          this.vy += 700 * dt;
          this.x += this.vx * dt;
          const ny = this.y + this.vy * dt;
          const t = G.tileAt(Gm.room, Math.floor(this.x / T), Math.floor(ny / T), true);
          if ((isSolid(t) || t === PLAT) && this.vy > 0) {
            this.y = Math.floor(ny / T) * T - 1;
            this.vy *= -0.4; this.vx *= 0.6;
            if (Math.abs(this.vy) < 30) this.vy = 0;
          } else this.y = ny;
          if (isSolid(G.tileAt(Gm.room, Math.floor(this.x / T), Math.floor(this.y / T), true))) this.vx = -this.vx;
        }
        if (d < 10 && this.t > 0.3 && p.state !== 'dead') { this.done = true; Gm.addDucats(this.value); G.Audio.sfx('coin'); }
      } else if (this.kind === 'lost') {
        if (Math.abs(p.x - this.x) < 12 && Math.abs(p.y - this.y) < 24) { this.done = true; Gm.recoverLost(this); }
      } else {
        if (Math.abs(p.x - this.x) < 12 && Math.abs(p.y - 14 - this.y) < 22 && p.state !== 'dead') { this.done = true; Gm.collectItem(this); }
      }
    }
    draw(c) {
      if (this.kind === 'coin') A.coin(c, this.x, this.y, this.t);
      else if (this.kind === 'lost') A.bloodPool(c, this.x, this.y, this.t);
      else A.item(c, this.kind, this.x, this.y, this.t);
    }
  }
  G.Pickup = Pickup;
})();
