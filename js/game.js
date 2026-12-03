/* VLAD: THE ORTHODOX WARRIOR — bucle principal, salas, render, HUD y menús */
'use strict';
(function () {
  const G = window.G, A = G.Art, T = 16, W = G.W, H = G.H, S = 3;
  const { SOLID, PLAT, SPIKE, DOOR, GATE, CRACK, WATER } = G.TL;
  const credit = () => G.L('Creado por: Carlos Davila', 'Created by: Carlos Davila');
  const L = (es, en) => G.L(es, en);
  const F = '"EB Garamond", Georgia, "Times New Roman", serif';
  const FT = '"Pirata One", "UnifrakturMaguntia", Georgia, serif';
  const SAVE_KEY = 'voivoda_save_v1';
  const CODES = { j: 'jen', a: 'arq', l: 'lan', G: 'agha', Z: 'bey', k: 'akinci', m: 'tufek', Y: 'deli', U: 'radu', W: 'mehmed' };
  // Jefes: bandera de guardado, objeto que sueltan y nombre corto
  const BOSSES = {
    agha: { flag: 'aghaDead', drop: 'key', name: 'El Agha ha caído' },
    bey: { flag: 'beyDead', name: 'Hamza Bey ha caído' },
    deli: { flag: 'deliDead', drop: 'lunge', name: 'Deli Hasan ha caído' },
    radu: { flag: 'raduDead', drop: 'medal', name: 'Radu ha caído' },
    mehmed: { flag: 'mehmedDead', name: 'El sultán huye', final: true },
  };

  const INTRO = [
    'Carlos Davila presenta…',
    'Valaquia. Año del Señor de 1462.',
    'El sultán Mehmed II, conquistador de Constantinopla, ha cruzado el Danubio con el mayor ejército que estas tierras han visto jamás.',
    'Frente a él se alza un solo hombre: Vlad III Drăculea, Voivoda de Valaquia, hijo del Dragón, defensor de la fe ortodoxa.',
    'Defiende tu castillo. Defiende los caminos. Defiende tu pueblo y tu Cruz.',
  ];
  const ENDING = [
    'En la noche del 17 de junio de 1462, el Voivoda y sus hombres cayeron sobre el campamento del sultán como una tormenta de hierro y fuego.',
    'Herido y humillado, Mehmed II, el conquistador de Constantinopla, huyó de su propio pabellón en la oscuridad.',
    'Al amanecer, el ejército otomano emprendió la retirada hacia el Danubio. El ataque nocturno de Târgoviște se recordaría durante siglos.',
    'Mientras quede un valaco en pie, la Cruz seguirá alzada sobre Valaquia.',
  ];

  const Gm = (G.Game = {
    state: 'title', t: 0, menuIdx: 0, killed: new Set(), enemies: [], projs: [], parts: [], fx: [], pickups: [], stakes: [], marks: [],
    cam: { x: 0, y: 0 }, shake: 0, hitstop: 0, slowT: 0, flashT: 0, redFlash: 0, stamFlash: 0, trans: null, boss: null, banner: null,
    toastObj: null, lookX: 0,
  });

  // ---------- Inicio ----------
  Gm.init = function () {
    this.canvas = document.getElementById('game');
    this.canvas.width = W * S;
    this.canvas.height = H * S;
    this.ctx = this.canvas.getContext('2d');
    this.buf = A.mk(W, H);
    this.bctx = this.buf.getContext('2d');
    this.lcv = A.mk(W, H);
    this.lctx = this.lcv.getContext('2d');
    this.lightSprite = makeLightSprite();
    this.glowCache = {};
    this.vignette = makeVignette();
    this.player = new G.Player();
    G.Input.init();
    this.hasSave = !!this.readSave();
    this.setupTouch();
    G.applyLangDOM();
    this.state = 'title';
    this.menuIdx = 0;
    this.titleT = 0;
    G.Audio.music('title');
    let last = performance.now() / 1000, acc = 0;
    const step = 1 / 60;
    const loop = (ts) => {
      const now = ts / 1000;
      const dt = Math.min(0.1, Math.max(0, now - last));
      last = now;
      acc += dt;
      let n = 0;
      while (acc >= step && n < 5) {
        G.Input.update();
        this.update(step);
        acc -= step;
        n++;
      }
      if (n >= 5) acc = 0;
      this.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };
  function makeLightSprite() {
    const c = A.mk(128, 128), x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return c;
  }
  function makeVignette() {
    const c = A.mk(W, H), x = c.getContext('2d');
    const g = x.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.75)');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    return c;
  }
  Gm.glowSprite = function (col) {
    if (this.glowCache[col]) return this.glowCache[col];
    const c = A.mk(128, 128), x = c.getContext('2d');
    x.drawImage(this.lightSprite, 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = col;
    x.fillRect(0, 0, 128, 128);
    this.glowCache[col] = c;
    return c;
  };

  // ---------- Guardado ----------
  Gm.newSave = () => ({
    maxHp: 100, atk: 14, flasksMax: 2, ducats: 0, hpLvl: 0, atkLvl: 0, hasDouble: false, hasKey: false, doorOpen: false,
    aghaDead: false, beyDead: false, items: {}, altar: { room: 'capilla' }, visited: {}, lost: null, talked: {}, playTime: 0, deaths: 0,
    hasLunge: false, hasWall: false, hasIlie: false, deliDead: false, raduDead: false, mehmedDead: false, broken: {},
  });
  Gm.readSave = function () {
    try {
      const s = localStorage.getItem(SAVE_KEY);
      return s ? JSON.parse(s) : null;
    } catch (e) {
      return null;
    }
  };
  Gm.writeSave = function () {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.save)); } catch (e) { /* sin almacenamiento */ }
  };
  Gm.startNew = function () {
    this.save = this.newSave();
    this.killed.clear();
    this.player = new G.Player();
    this.player.restore();
    this.loadRoom('capilla', '0');
    this.player.face = 1;
    this.state = 'play';
    this.hintT = 0;
    this.trans = { phase: 'in', t: 0, dur: 1.2 };
  };
  Gm.continueGame = function () {
    const s = this.readSave();
    if (!s) return this.startNew();
    this.save = Object.assign(this.newSave(), s);
    this.killed.clear();
    this.player = new G.Player();
    this.player.restore();
    this.loadRoom(this.save.altar.room, null, { altar: true });
    this.state = 'play';
    this.hintT = 99;
    this.trans = { phase: 'in', t: 0, dur: 0.8 };
  };

  // ---------- Salas ----------
  Gm.loadRoom = function (id, at, opts) {
    opts = opts || {};
    const def = G.ROOMS[id];
    const room = {
      id, def, w: def.w, h: def.h, theme: def.theme, exits: def.exits, tiles: new Uint8Array(def.w * def.h),
      torches: [], markers: {}, altar: null, npc: null, spawns: [], items: [], doors: [],
    };
    def.map.forEach((row, y) => {
      for (let x = 0; x < def.w; x++) {
        const ch = row[x];
        let t = 0;
        const px = x * T + 8, py = (y + 1) * T;
        switch (ch) {
          case '#': t = SOLID; break;
          case '=': t = PLAT; break;
          case '^': t = SPIKE; break;
          case 'D': t = this.save.doorOpen ? 0 : DOOR; room.doors.push({ x, y }); break;
          case 'T': room.torches.push({ x: px, y: py }); break;
          case 'C': room.altar = { x: px, y: py }; break;
          case 'N': room.npc = Object.assign({ x: px, y: py, face: -1, t: 0 }, def.npc); break;
          case 'R': room.items.push({ kind: 'relic', x: px, y: py - 10, id: 'relic' }); break;
          case 'I': room.items.push({ kind: 'ilie', x: px, y: py - 10, id: 'ilie' }); break;
          case '~': t = WATER; break;
          case 'X': t = (this.save.broken[id] || []).includes(x + ',' + y) ? 0 : CRACK; break;
          case 'F': room.items.push({ kind: 'flask', x: px, y: py - 8, id: 'flask:' + id }); break;
          case 'V': room.items.push({ kind: 'vida', x: px, y: py - 8, id: 'vida:' + id }); break;
          case '$': room.items.push({ kind: 'bag', x: px, y: py - 6, id: 'bag:' + id + ':' + x + ',' + y }); break;
          default:
            if (CODES[ch]) room.spawns.push({ type: CODES[ch], x: px, y: py, id: id + ':' + x + ',' + y });
            else if (ch >= '0' && ch <= '9') room.markers[ch] = { x: px, y: py };
            else if (this.extraChar) t = this.extraChar(room, ch, x, y, px, py) || 0;
        }
        room.tiles[y * def.w + x] = t;
      }
    });
    if (def.npcTop && room.npc && this.save.hasWall) Object.assign(room.npc, def.npcTop);
    if (id === 'targoviste' && this.save.hasWall && !this.save.talked.macarieCall) {
      this.save.talked.macarieCall = true;
      this.pendingDialog = 'macarieCall';
    }
    this.room = room;
    this.toastObj = null;
    this.projs = [];
    this.parts = [];
    this.fx = [];
    this.stakes = [];
    this.marks = [];
    this.boss = null;
    this.spawnEnemies();
    this.pickups = [];
    for (const it of room.items) if (!this.save.items[it.id]) this.pickups.push(new G.Pickup(it.kind, it.x, it.y, { id: it.id }));
    for (const sp of room.spawns) {
      const b = BOSSES[sp.type];
      if (b && b.drop && this.save[b.flag] && !this.save.items[b.drop]) this.pickups.push(new G.Pickup(b.drop, sp.x, sp.y - 14, { id: b.drop }));
    }
    if (this.onRoomLoaded) this.onRoomLoaded(room);
    const L = this.save.lost;
    if (L && L.room === id) this.pickups.push(new G.Pickup('lost', L.x, L.y, { value: L.amount }));
    const p = this.player;
    let pos = at != null ? room.markers[at] : null;
    if (opts.altar && room.altar) pos = { x: room.altar.x + 18, y: room.altar.y };
    if (!pos) pos = room.markers['0'] || room.markers['1'] || { x: 40, y: (room.h - 2) * T };
    p.x = pos.x; p.y = pos.y; p.vy = 0;
    p.lastSafe = { x: p.x, y: p.y };
    if (at != null) p.face = pos.x > room.w * 8 ? -1 : 1;
    this.updateCam(0, true);
    if (!this.save.visited[id]) {
      this.save.visited[id] = true;
      this.banner = { text: G.T.roomName(id), t: 0 };
    }
    G.Audio.music(def.music);
    this.writeSave();
  };
  Gm.spawnEnemies = function () {
    this.enemies = [];
    for (const s of this.room.spawns) {
      if (this.killed.has(s.id)) continue;
      if (BOSSES[s.type] && this.save[BOSSES[s.type].flag]) continue;
      const e = new G.Enemy(s.type, s.x, s.y, s.id);
      if (this.onSpawn) this.onSpawn(e, s);
      e.face = s.x > this.player.x ? -1 : 1;
      this.enemies.push(e);
    }
  };
  Gm.groundAt = function (x, fromY) {
    const tx = Math.floor(x / T);
    for (let ty = Math.max(0, Math.floor(fromY / T)); ty < this.room.h; ty++) {
      const t = G.tileAt(this.room, tx, ty, true);
      if (G.isSolid(t) || t === PLAT) return ty * T;
    }
    return null;
  };
  Gm.goRoom = function (exit, dir) {
    if (this.trans) return;
    this.trans = {
      phase: 'out', t: 0, dur: 0.28,
      cb: () => {
        const p = this.player, vx = p.vx;
        this.loadRoom(exit.to, exit.at);
        if (dir === 'up') { p.vy = -320; p.onGround = false; }
        if (dir === 'left' || dir === 'right') p.vx = vx;
      },
    };
  };
  Gm.lockArena = function (on) {
    const r = this.room;
    for (const [x, y] of r.def.lock || []) r.tiles[y * r.w + x] = on ? GATE : 0;
    if (on) G.Audio.sfx('door');
  };
  Gm.bossLine = function (type) {
    const l = G.T.bossLine(type);
    if (l) this.toastObj = { text: l, t: -2.5 };
  };
  Gm.breakWall = function (tx, ty) {
    const r = this.room, stack = [[tx, ty]], list = this.save.broken[r.id] || (this.save.broken[r.id] = []);
    while (stack.length) {
      const [x, y] = stack.pop();
      if (x < 0 || y < 0 || x >= r.w || y >= r.h || r.tiles[y * r.w + x] !== CRACK) continue;
      r.tiles[y * r.w + x] = 0;
      list.push(x + ',' + y);
      for (let i = 0; i < 5; i++) this.part({ x: x * T + G.rand(0, 16), y: y * T + G.rand(0, 16), vx: G.rand(-90, 90), vy: G.rand(-160, -20), life: G.rand(0.5, 1), col: G.pick(['#5a4c44', '#3a302a', '#7a6a5a']), sz: 2, grav: 600 });
      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    G.Audio.sfx('break');
    this.shake = 7;
    this.hitstop = 0.08;
    this.toast(L('¡El muro se derrumba!', 'The wall crumbles!'));
    this.writeSave();
  };
  Gm.setBoss = function (e) {
    this.boss = e;
    e.hpTrail = e.hp;
    G.Audio.music(e.type === 'mehmed' ? 'mehmed' : 'boss');
  };

  // ---------- Efectos ----------
  Gm.part = function (o) {
    if (this.parts.length > 700) this.parts.shift();
    this.parts.push(Object.assign({ vx: 0, vy: 0, life: 0.5, col: '#fff', sz: 1, grav: 0, drag: 0 }, o, { max: o.life || 0.5 }));
  };
  Gm.dust = function (x, y, n) {
    for (let i = 0; i < n; i++)
      this.part({ x: x + G.rand(-5, 5), y: y - 1, vx: G.rand(-45, 45), vy: G.rand(-35, -5), life: G.rand(0.3, 0.6), col: G.pick(['#7a6a5a', '#5a4c40']), sz: 2, drag: 3 });
  };
  Gm.blood = function (x, y, n, dir) {
    for (let i = 0; i < n; i++)
      this.part({ x: x + G.rand(-3, 3), y: y + G.rand(-4, 4), vx: dir * G.rand(20, 170) + G.rand(-40, 40), vy: G.rand(-170, 20), life: G.rand(0.4, 0.9), col: G.pick(['#8a0a12', '#b01420', '#5a0408', '#d02030']), sz: G.randi(1, 2), grav: 620, stick: true });
  };
  Gm.spark = function (x, y, col, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, v = G.rand(60, 220);
      this.part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: G.rand(0.12, 0.3), col, sz: 1, drag: 4, glow: true });
    }
  };
  Gm.feathers = function (x, y) {
    for (let i = 0; i < 14; i++)
      this.part({ x: x + G.rand(-8, 8), y: y + G.rand(-4, 6), vx: G.rand(-50, 50), vy: G.rand(10, 60), life: G.rand(0.5, 1.0), col: G.pick(['#fff6dc', '#e6c25a', '#ffffff']), sz: G.randi(1, 2), drag: 2.5, glow: true });
  };
  Gm.ember = function (x, y) {
    this.part({ x, y, vx: G.rand(-15, 15), vy: G.rand(-60, -20), life: G.rand(0.4, 0.9), col: G.pick(['#ff9a3a', '#ffd27a', '#ff5a1a']), sz: 1, drag: 0.5, glow: true });
  };
  Gm.healFx = function (x, y) {
    for (let i = 0; i < 22; i++)
      this.part({ x: x + G.rand(-10, 10), y: y - G.rand(0, 30), vx: G.rand(-10, 10), vy: G.rand(-70, -20), life: G.rand(0.5, 1.1), col: G.pick(['#f4d060', '#fff0b0', '#c02030']), sz: G.randi(1, 2), glow: true });
  };
  Gm.ghost = function (e) {
    if (e.customDraw) return;
    this.fx.push({ type: 'ghost', x: e.x, y: e.y, face: e.face, pose: e.pose(), spec: e.specObj || A.SPECS[e.spec || 'vlad'], scale: e.scale || 1, t: 0, dur: 0.26 });
  };
  Gm.slash = function (p, d) {
    this.fx.push({ type: 'slash', follow: p, face: p.face, from: d.from, to: d.to, r: d.big ? 29 : 23, t: 0, dur: 0.17, big: d.big });
  };
  Gm.ring = function (x, y, col) { this.fx.push({ type: 'ring', x, y, col, t: 0, dur: 0.35 }); };
  Gm.toast = function (text) {
    if (this.toastObj && this.toastObj.text === text && this.toastObj.t < 1.5) return;
    this.toastObj = { text, t: 0 };
  };
  Gm.slow = function (d) { this.slowT = Math.max(this.slowT, d); };

  // ---------- Combate ----------
  Gm.onPlayerHit = function (e, r, d) {
    const p = this.player;
    if (r === 'none') return;
    if (r === 'blocked') {
      G.Audio.sfx('block');
      this.spark(e.x + e.face * 8, e.y - 20, '#ffe8a0', 9);
      p.vx = -p.face * 130;
      p.stam = Math.max(0, p.stam - 12);
      this.hitstop = 0.04;
      this.shake = Math.max(this.shake, 2);
      return;
    }
    const big = r === 'riposte';
    G.Audio.sfx(big ? 'riposte' : 'hit');
    if (r === 'kill') G.Audio.sfx('enemyDie');
    const dir = Math.sign(e.x - p.x) || p.face;
    this.blood(e.x, e.y - e.h * 0.6, big ? 34 : r === 'kill' ? 22 : 10, dir);
    this.spark(e.x - dir * 4, e.y - e.h * 0.6, '#fff0d0', big ? 12 : 5);
    p.fervor = Math.min(100, p.fervor + (big ? 22 : 7));
    this.hitstop = big ? 0.17 : r === 'kill' ? 0.09 : d && d.big ? 0.08 : 0.05;
    this.shake = Math.max(this.shake, big ? 7 : 2.5);
    if (big) { this.slow(0.3); this.flashT = 0.08; this.ring(e.x, e.y - e.h * 0.6, '#c02030'); }
  };
  Gm.onParry = function (p, atk) {
    G.Audio.sfx('parry');
    this.slow(0.45);
    this.flashT = 0.1;
    this.hitstop = 0.08;
    this.shake = Math.max(this.shake, 3);
    this.spark(p.x + p.face * 10, p.y - 26, '#ffe8a0', 16);
    this.ring(p.x + p.face * 8, p.y - 24, '#f4d060');
    p.fervor = Math.min(100, p.fervor + 12);
    p.stam = Math.min(100, p.stam + 20);
  };
  Gm.onEnemyDeath = function (e) {
    const n = Math.min(14, Math.ceil(e.reward / 8));
    let left = e.reward;
    for (let i = 0; i < n; i++) {
      const v = i === n - 1 ? left : Math.floor(e.reward / n);
      left -= v;
      this.pickups.push(new G.Pickup('coin', e.x + G.rand(-4, 4), e.y - e.h * 0.5, { vx: G.rand(-90, 90), vy: G.rand(-220, -90), value: v }));
    }
    if (!e.bossName && !e.isSummon) this.killed.add(e.id);
    const b = BOSSES[e.type];
    if (b) {
      this.save[b.flag] = true;
      this.boss = null;
      if (b.drop) this.pickups.push(new G.Pickup(b.drop, e.x, e.y - 16, { id: b.drop }));
      this.lockArena(false);
      this.slow(b.final ? 2.0 : 1.4);
      this.shake = 10;
      this.banner = { text: G.T.bossFall(e.type, b.name), t: 0, gold: true };
      this.enemies.forEach((o) => { if (o.isSummon && !o.dead) o.die(o.x - 1); });
      if (b.final) { this.victoryT = 0; G.Audio.stopMusic(); G.Audio.sfx('death'); }
      else { G.Audio.sfx('roar'); G.Audio.music(this.room.def.music); }
      this.writeSave();
    }
  };
  Gm.onPlayerDeath = function () {
    const p = this.player;
    this.save.deaths = (this.save.deaths || 0) + 1;
    if (this.save.ducats > 0) {
      this.save.lost = { room: this.room.id, x: p.lastSafe.x, y: p.lastSafe.y, amount: this.save.ducats };
      this.save.ducats = 0;
    }
    this.writeSave();
    G.Audio.sfx('death');
    G.Audio.stopMusic();
    this.slow(1.2);
    this.state = 'dead';
    this.deadT = 0;
    let i;
    do { i = Math.floor(Math.random() * G.VERSES.length); } while (G.VERSES.length > 1 && i === this.lastVerse);
    this.lastVerse = i;
  };
  Gm.respawn = function () {
    this.killed.clear();
    this.player = new G.Player();
    this.player.restore();
    this.boss = null;
    this.victoryT = null;
    this.loadRoom(this.save.altar.room, null, { altar: true });
    this.state = 'play';
    this.trans = { phase: 'in', t: 0, dur: 1.0 };
  };
  Gm.hazard = function () {
    if (this.trans) return;
    const p = this.player;
    p.receiveAttack({ dmg: 20, x: p.x, parryable: false, hazard: true });
    if (p.state === 'dead') return;
    this.trans = {
      phase: 'out', t: 0, dur: 0.3,
      cb: () => {
        p.x = p.lastSafe.x; p.y = p.lastSafe.y; p.vx = 0; p.vy = 0; p.state = 'normal'; p.inv = 1.0;
        this.updateCam(0, true);
      },
    };
  };
  Gm.castStakes = function (p) {
    const dir = p.face;
    this.shake = Math.max(this.shake, 3);
    for (let i = 0; i < 6; i++) {
      const x = p.x + dir * (22 + i * 20);
      const gy = this.groundAt(x, p.y - 8);
      if (gy == null || Math.abs(gy - p.y) > 32) break;
      if (G.isSolid(G.tileAt(this.room, Math.floor(x / T), Math.floor((p.y - 10) / T), true))) break;
      this.stakes.push({ x, y: gy, delay: 0.04 + i * 0.07, t: -1, hit: [], dir });
    }
  };
  Gm.shootBullet = function (e) {
    const sx = e.x + e.face * 20, sy = e.y - 20;
    this.projs.push(new G.Proj({ type: 'bullet', x: sx, y: sy, vx: e.face * 440, vy: 0, dmg: e.dmg, w: 6, h: 3, life: 2, parryable: false }));
    G.Audio.sfx('gun');
    for (let i = 0; i < 6; i++) this.part({ x: sx, y: sy, vx: e.face * G.rand(20, 80), vy: G.rand(-30, 5), life: G.rand(0.4, 0.9), col: G.pick(['#8a8478', '#5a5650']), sz: 2, drag: 2 });
    this.spark(sx, sy, '#ffd27a', 5);
  };
  Gm.daggers = function (e, n) {
    const sx = e.x + e.face * 8, sy = e.y - 22;
    for (let i = 0; i < n; i++) {
      const a = (i - (n - 1) / 2) * 0.16;
      this.projs.push(new G.Proj({ type: 'arrow', dagger: true, x: sx, y: sy, vx: e.face * Math.cos(a) * 300, vy: Math.sin(a) * 300, dmg: 14, w: 6, h: 4, life: 2.5 }));
    }
    G.Audio.sfx('swing');
  };
  Gm.summon = function (e) {
    const r = this.room;
    for (const x of [3.5 * T, (r.w - 3.5) * T]) {
      const gy = this.groundAt(x, 100) || e.y;
      const en = new G.Enemy('jen', x, gy, 'summon');
      en.isSummon = true; en.reward = 8; en.state = 'chase'; en.sight = 600;
      en.face = x < this.player.x ? 1 : -1;
      this.enemies.push(en);
      for (let i = 0; i < 12; i++) this.part({ x: x + G.rand(-8, 8), y: gy - G.rand(0, 30), vx: G.rand(-20, 20), vy: G.rand(-40, -10), life: G.rand(0.4, 0.8), col: '#c02030', sz: 2 });
    }
    G.Audio.sfx('roar');
  };
  Gm.bombard = function (px, n) {
    for (let i = 0; i < n; i++) {
      const x = G.clamp(px + (i - (n - 1) / 2) * 40 + G.rand(-8, 8), 40, this.room.w * T - 40);
      const gy = this.groundAt(x, 40);
      if (gy == null) continue;
      this.marks.push({ x, y: gy, t: 0, delay: 1.0 + i * 0.12, cannon: true });
    }
    G.Audio.sfx('gun');
  };
  Gm.rollBall = function (e) {
    this.projs.push(new G.Proj({ type: 'roll', x: e.x + e.face * 30, y: e.y - 8, vx: e.face * 235, vy: 0, dmg: 28, w: 14, h: 14, life: 4, parryable: false }));
    G.Audio.sfx('gun');
    this.shake = 4;
  };
  Gm.explode = function (x, y, r, dmg) {
    G.Audio.sfx('explode');
    this.shake = Math.max(this.shake, 6);
    this.ring(x, y - 6, '#ffb050');
    for (let i = 0; i < 14; i++) this.ember(x + G.rand(-10, 10), y - G.rand(0, 10));
    this.dust(x, y, 8);
    this.fx.push({ type: 'boom', x, y: y - 6, t: 0, dur: 0.3 });
    const p = this.player;
    if (Math.abs(p.x - x) < r && p.y - p.h < y + 4 && p.y > y - r && dmg > 0) p.receiveAttack({ dmg, x, parryable: false });
  };
  Gm.castIlie = function (p) {
    const targets = this.enemies.filter((e) => !e.dead && Math.abs(e.x - p.x) < 260 && Math.abs(e.y - p.y) < 140)
      .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x)).slice(0, 3);
    if (!targets.length) targets.push({ x: p.x + p.face * 60, y: p.y, fake: true });
    G.Audio.sfx('thunder');
    this.flashT = 0.12;
    this.shake = Math.max(this.shake, 6);
    targets.forEach((e, i) => {
      this.fx.push({ type: 'bolt', x: e.x, y: e.y, t: -i * 0.1, dur: 0.35, seed: Math.random() * 1000 });
      if (!e.fake) {
        setTimeout(() => {
          if (e.dead || this.state !== 'play') return;
          const r = e.takeHit(50 + this.save.atk * 1.6, e.x - e.face * 4, { unblockable: true });
          this.onPlayerHit(e, r, { big: true });
          this.spark(e.x, e.y - e.h / 2, '#b8d8ff', 14);
        }, i * 100);
      }
    });
  };
  Gm.shootArrow = function (e) {
    const sx = e.x + e.face * 10, sy = e.y - 21, p = this.player;
    const tt = Math.max(0.15, Math.abs(p.x - sx) / 250);
    const vy = G.clamp((p.y - 16 - sy) / tt, -90, 90);
    this.projs.push(new G.Proj({ type: 'arrow', x: sx, y: sy, vx: e.face * 250, vy, dmg: e.dmg, w: 8, h: 4, life: 3 }));
    G.Audio.sfx('arrow');
  };
  Gm.slam = function (x, y, radius, dmg) {
    G.Audio.sfx('slam');
    this.shake = Math.max(this.shake, 7);
    for (let i = 0; i < 18; i++) this.dust(x + G.rand(-radius * 0.6, radius * 0.6), y, 1);
    this.ring(x, y - 2, '#c8a070');
    const p = this.player;
    if (p.onGround && Math.abs(p.x - x) < radius && Math.abs(p.y - y) < 24) p.receiveAttack({ dmg, x, parryable: false });
  };
  Gm.wave = function (x, y, dir) {
    this.projs.push(new G.Proj({ type: 'wave', x: x + dir * 20, y: y - 1, vx: dir * 215, vy: 0, w: 12, h: 16, dmg: 20, parryable: false, life: 2.5 }));
  };
  Gm.arrowRain = function (px) {
    G.Audio.sfx('roar');
    for (let i = 0; i < 6; i++) {
      const x = G.clamp(px + (i - 2.5) * 34 + G.rand(-6, 6), 40, this.room.w * T - 40);
      const gy = this.groundAt(x, 40);
      if (gy == null) continue;
      this.marks.push({ x, y: gy, t: 0, delay: 0.9 + i * 0.09 });
    }
  };
  Gm.addDucats = function (v) { this.save.ducats += v; };
  Gm.recoverLost = function (pk) {
    this.save.ducats += pk.value;
    this.save.lost = null;
    G.Audio.sfx('item');
    this.toast(L('Recuperas ' + pk.value + ' ducados.', 'You recover ' + pk.value + ' ducats.'));
    this.healFx(pk.x, pk.y);
    this.writeSave();
  };
  Gm.collectItem = function (pk) {
    const s = this.save, p = this.player;
    s.items[pk.id] = true;
    switch (pk.kind) {
      case 'relic': s.hasDouble = true; break;
      case 'flask': s.flasksMax++; p.flasks++; break;
      case 'vida': s.maxHp += 20; p.hp += 20; break;
      case 'key': s.hasKey = true; break;
      case 'lunge': s.hasLunge = true; break;
      case 'medal': s.hasWall = true; break;
      case 'ilie': s.hasIlie = true; break;
      case 'bag':
        s.ducats += 100;
        G.Audio.sfx('coin');
        this.toast(L('+100 ducados', '+100 ducats'));
        this.writeSave();
        return;
    }
    if (pk.id === 'vida:targoviste') this.afterItem = 'macarieTop';
    this.writeSave();
    G.Audio.sfx('item');
    this.healFx(pk.x, pk.y + 10);
    this.itemShow = { kind: pk.kind, t: 0 };
    this.state = 'item';
  };

  // ---------- Interacción ----------
  Gm.activateAltar = function () {
    const p = this.player;
    this.save.altar = { room: this.room.id };
    p.restore();
    this.killed.clear();
    this.spawnEnemies();
    this.projs = [];
    G.Audio.sfx('altar');
    this.healFx(this.room.altar.x, this.room.altar.y - 10);
    this.writeSave();
    this.state = 'altar';
    this.menuIdx = 0;
  };
  Gm.cost = function () { return 100 + 60 * (this.save.hpLvl + this.save.atkLvl); };
  Gm.openDialog = function (key) {
    this.dialog = { lines: G.T.dialog(key), i: 0, t: 0 };
    this.state = 'dialog';
  };
  Gm.startDialog = function () {
    const npc = this.room.npc, s = this.save;
    let key = npc.id;
    if (npc.id === 'nicodim' && s.talked.nicodim) key = 'nicodim2';
    if (npc.id === 'ana' && s.hasDouble) key = 'ana2';
    if (npc.id === 'macarie' && s.hasWall) key = 'macarie2';
    s.talked[npc.id] = true;
    this.dialog = { lines: G.T.dialog(key), i: 0, t: 0 };
    this.state = 'dialog';
  };

  // ---------- Actualización ----------
  Gm.update = function (dt) {
    this.t += dt;
    if (this.toastObj) { this.toastObj.t += dt; if (this.toastObj.t > 2.8) this.toastObj = null; }
    if (this.banner) { this.banner.t += dt; if (this.banner.t > 4) this.banner = null; }
    if (this.flashT > 0) this.flashT -= dt;
    if (this.redFlash > 0) this.redFlash -= dt;
    if (this.stamFlash > 0) this.stamFlash -= dt;
    const I = G.Input;
    switch (this.state) {
      case 'title': return this.updateTitle(dt);
      case 'intro': return this.updateIntro(dt);
      case 'play': return this.updatePlay(dt);
      case 'dead': {
        this.deadT += dt;
        this.updateWorld(dt * 0.35);
        if ((this.deadT > 2.2 && I.ok()) || this.deadT > 14) { G.Input.clear(); this.respawn(); }
        return;
      }
      case 'pause': return this.updatePause();
      case 'altar': return this.updateAltar();
      case 'dialog': {
        const d = this.dialog;
        d.t += dt;
        const full = d.t * 50 >= d.lines[d.i][1].length;
        if (I.ok() || I.pressed.up) {
          if (!full) d.t = 999;
          else { d.i++; d.t = 0; G.Audio.sfx('move'); if (d.i >= d.lines.length) { this.state = 'play'; G.Input.clear(); } }
        }
        if (I.cancel()) { this.state = 'play'; G.Input.clear(); }
        return;
      }
      case 'item':
        this.itemShow.t += dt;
        this.updateParts(dt);
        if (this.itemShow.t > 0.6 && (I.ok() || I.cancel())) {
          this.state = 'play'; G.Input.clear();
          if (this.afterItem) { this.pendingDialog = this.afterItem; this.afterItem = null; }
        }
        return;
      case 'ending': return this.updateEnding(dt);
      default: if (this.modeUpdate) this.modeUpdate(this.state, dt);
    }
  };
  Gm.updateTitle = function (dt) {
    this.titleT += dt;
    const I = G.Input;
    const opts = this.titleOpts();
    if ((I.pressed.left || I.pressed.right) && opts[this.menuIdx].id === 'lang') { G.setLang(G.lang === 'en' ? 'es' : 'en'); G.Audio.sfx('move'); }
    if (I.pressed.up) { this.menuIdx = (this.menuIdx + opts.length - 1) % opts.length; G.Audio.sfx('move'); }
    if (I.pressed.down) { this.menuIdx = (this.menuIdx + 1) % opts.length; G.Audio.sfx('move'); }
    if (I.ok() && this.titleT > 0.3) {
      G.Audio.unlock();
      G.Audio.sfx('select');
      const o = opts[this.menuIdx];
      if (o.id === 'lang') { G.setLang(G.lang === 'en' ? 'es' : 'en'); G.Input.clear(); return; }
      if (o.id === 'new') { this.state = 'intro'; this.introI = 0; this.introT = 0; G.Audio.music('title'); }
      else if (o.id === 'cont') { this.continueGame(); }
      else if (o.id === 'arcade') { G.Audio.stopMusic(); location.href = 'escalera/index.html'; return; }
      else if (o.id === 'hierro') { G.Audio.stopMusic(); location.href = 'hierro/index.html'; return; }
      G.Input.clear();
    }
  };
  Gm.titleOpts = function () {
    const o = [];
    if (this.hasSave) o.push({ id: 'cont', label: L('Continuar', 'Continue') });
    o.push({ id: 'new', label: L('Nueva partida', 'New game') });
    o.push({ id: 'arcade', label: L('Modo Arcade: La Escalera Divina', 'Arcade Mode: The Divine Ladder') });
    o.push({ id: 'hierro', label: L('Hierro con Hierro: Batalla de los Santos', 'Iron Sharpens Iron: Battle of the Saints') });
    o.push({ id: 'lang', label: L('Idioma: Español', 'Language: English') });
    return o;
  };
  Gm.updateIntro = function (dt) {
    this.introT += dt;
    const I = G.Input;
    if (I.pressed.pause || I.pressed.back) { this.startNew(); return; }
    if ((I.ok() && this.introT > 0.6) || this.introT > 9) {
      this.introI++;
      this.introT = 0;
      G.Audio.sfx('move');
      if (this.introI >= G.T.intro(INTRO).length) this.startNew();
      G.Input.clear();
    }
  };
  Gm.updateEnding = function (dt) {
    this.endT += dt;
    const I = G.Input;
    if ((I.ok() && this.endT > 1.0) || this.endT > 10) {
      this.endI++;
      this.endT = 0;
      if (this.endI > G.T.ending(ENDING).length) {
        this.state = 'title';
        this.menuIdx = 0;
        this.titleT = 0;
        this.hasSave = true;
        G.Audio.music('title');
      }
      G.Input.clear();
    }
  };
  Gm.pauseOpts = function () {
    return [
      { id: 'resume', label: L('Continuar', 'Resume') },
      { id: 'mute', label: G.Audio.muted ? L('Activar sonido', 'Sound on') : L('Silenciar sonido', 'Mute sound') },
      { id: 'lang', label: L('Idioma: Español', 'Language: English') },
      { id: 'title', label: L('Volver al título', 'Back to title') },
    ];
  };
  Gm.updatePause = function () {
    const I = G.Input, opts = this.pauseOpts();
    if ((I.pressed.left || I.pressed.right) && opts[this.menuIdx].id === 'lang') { G.setLang(G.lang === 'en' ? 'es' : 'en'); G.Audio.sfx('move'); }
    if (I.pressed.up) { this.menuIdx = (this.menuIdx + opts.length - 1) % opts.length; G.Audio.sfx('move'); }
    if (I.pressed.down) { this.menuIdx = (this.menuIdx + 1) % opts.length; G.Audio.sfx('move'); }
    if (I.pressed.pause || I.pressed.back) { this.state = 'play'; G.Input.clear(); return; }
    if (I.ok() || I.pressed.confirm) {
      const o = opts[this.menuIdx];
      G.Audio.sfx('select');
      if (o.id === 'resume') this.state = 'play';
      else if (o.id === 'mute') G.Audio.toggleMute();
      else if (o.id === 'lang') { G.setLang(G.lang === 'en' ? 'es' : 'en'); G.Input.clear(); return; }
      else if (o.id === 'title') {
        this.writeSave();
        this.hasSave = true;
        this.state = 'title';
        this.menuIdx = 0;
        this.titleT = 0;
        G.Audio.music('title');
      }
      G.Input.clear();
    }
  };
  Gm.altarOpts = function () {
    const c = this.cost(), d = this.save.ducats;
    return [
      { id: 'hp', label: L('Fortalecer el cuerpo  (+15 vida)', 'Strengthen the body  (+15 health)'), cost: c, ok: d >= c },
      { id: 'atk', label: L('Templar la espada  (+3 daño)', 'Temper the sword  (+3 damage)'), cost: c, ok: d >= c },
      { id: 'leave', label: L('Partir', 'Leave') },
    ];
  };
  Gm.updateAltar = function () {
    const I = G.Input, opts = this.altarOpts();
    if (I.pressed.up) { this.menuIdx = (this.menuIdx + opts.length - 1) % opts.length; G.Audio.sfx('move'); }
    if (I.pressed.down) { this.menuIdx = (this.menuIdx + 1) % opts.length; G.Audio.sfx('move'); }
    if (I.cancel()) { this.state = 'play'; G.Input.clear(); return; }
    if (I.pressed.confirm || I.pressed.jump || I.pressed.attack || I.pressed.interact) {
      const o = opts[this.menuIdx];
      if (o.id === 'leave') { this.state = 'play'; G.Audio.sfx('select'); G.Input.clear(); return; }
      if (!o.ok) { G.Audio.sfx('locked'); return; }
      const s = this.save;
      s.ducats -= o.cost;
      if (o.id === 'hp') { s.maxHp += 15; s.hpLvl++; this.player.hp = s.maxHp; }
      else { s.atk += 3; s.atkLvl++; }
      G.Audio.sfx('buy');
      this.healFx(this.player.x, this.player.y);
      this.writeSave();
    }
  };
  Gm.updatePlay = function (dt) {
    const I = G.Input, p = this.player;
    if (I.pressed.pause || I.pressed.confirm) { this.state = 'pause'; this.menuIdx = 0; G.Audio.sfx('select'); return; }
    this.save.playTime += dt;
    if (this.hintT != null) this.hintT += dt;
    if (this.trans) {
      const tr = this.trans;
      tr.t += dt;
      if (tr.phase === 'out' && tr.t >= tr.dur) { if (tr.cb) tr.cb(); tr.phase = 'in'; tr.t = 0; }
      else if (tr.phase === 'in' && tr.t >= tr.dur) this.trans = null;
      this.updateParts(dt);
      this.updateCam(dt);
      if (this.trans && this.trans.phase === 'out') return;
    }
    if (this.hitstop > 0) { this.hitstop -= dt; return; }
    if (this.slowT > 0) { this.slowT -= dt; dt *= 0.3; }
    this.updateWorld(dt);
    if (this.state !== 'play') return;
    if (this.pendingDialog && !this.trans) { const k = this.pendingDialog; this.pendingDialog = null; this.openDialog(k); return; }
    // interacción
    const room = this.room;
    this.prompt = null;
    if (p.onGround && p.state === 'normal') {
      if (room.altar && Math.abs(p.x - room.altar.x) < 20 && Math.abs(p.y - room.altar.y) < 8) {
        this.prompt = { x: room.altar.x, y: room.altar.y - 52, text: L('Rezar ante la troiță', 'Pray at the troiță') };
        if (I.pressed.up || I.pressed.interact) { this.activateAltar(); return; }
      } else if (room.npc && Math.abs(p.x - room.npc.x) < 26 && Math.abs(p.y - room.npc.y) < 8) {
        this.prompt = { x: room.npc.x, y: room.npc.y - 44, text: L('Hablar', 'Talk') };
        if (I.pressed.up || I.pressed.interact) { this.startDialog(); return; }
      }
    }
    // puerta del campamento
    if (room.doors.length && !this.save.doorOpen) {
      const dx = room.doors[0].x * T;
      if (Math.abs(p.x + p.w / 2 - dx) < 3 && p.y > room.doors[0].y * T) {
        if (this.save.hasKey) {
          this.save.doorOpen = true;
          for (const d of room.doors) room.tiles[d.y * room.w + d.x] = 0;
          G.Audio.sfx('door');
          this.shake = 4;
          for (const d of room.doors) this.dust(d.x * T + 8, (d.y + 1) * T, 4);
          this.toast(L('La llave del Agha abre la empalizada.', "The Agha's key opens the palisade."));
          this.writeSave();
        } else this.toast(L('Una empalizada cerrada. Necesitas una llave.', 'A locked palisade. You need a key.'));
      }
    }
    // muro agrietado
    if (p.hitWall && !this.save.hasLunge) {
      const tx = Math.floor((p.x + p.face * (p.w / 2 + 3)) / T);
      if (G.tileAt(room, tx, Math.floor((p.y - 6) / T), true) === CRACK) this.toast(L('Un muro agrietado. Una embestida poderosa podría derribarlo.', 'A cracked wall. A powerful charge could bring it down.'));
    }
    // salidas
    const ex = room.exits;
    if (p.state !== 'dead') {
      if (p.x > room.w * T + 2 && ex.right) this.goRoom(ex.right, 'right');
      else if (p.x < -2 && ex.left) this.goRoom(ex.left, 'left');
      else if (p.y > room.h * T + 10 && ex.down) this.goRoom(ex.down, 'down');
      else if (p.y - p.h < -4 && ex.up) this.goRoom(ex.up, 'up');
      else if (p.y > room.h * T + 40) this.hazard();
    }
    if (this.victoryT != null) {
      this.victoryT += dt;
      if (this.victoryT > 5) {
        this.victoryT = null;
        this.state = 'ending';
        this.endI = 0;
        this.endT = 0;
        G.Audio.music('victory');
      }
    }
    this.updateCam(dt);
  };
  Gm.updateWorld = function (dt) {
    const p = this.player;
    p.update(dt);
    for (const e of this.enemies) e.update(dt);
    this.enemies = this.enemies.filter((e) => !(e.removed || (e.dead && e.deathT > 2.2)));
    for (const pr of this.projs) pr.update(dt);
    this.projs = this.projs.filter((pr) => pr.life > 0 && pr.x > -50 && pr.x < this.room.w * T + 50 && pr.y < this.room.h * T + 50);
    for (const pk of this.pickups) pk.update(dt);
    this.pickups = this.pickups.filter((pk) => !pk.done);
    // estacas de la plegaria
    for (const s of this.stakes) {
      if (s.delay > 0) {
        s.delay -= dt;
        if (s.delay <= 0) { s.t = 0; G.Audio.sfx('stake'); this.dust(s.x, s.y, 4); }
        continue;
      }
      s.t += dt;
      if (s.t < 0.3) {
        const box = { x: s.x - 6, y: s.y - 34, w: 12, h: 34 };
        for (const e of this.enemies) {
          if (e.dead || s.hit.includes(e) || !G.overlap(box, e.box())) continue;
          s.hit.push(e);
          s.bloody = true;
          const r = e.takeHit(40 + this.save.atk, s.x - s.dir * 10, { unblockable: true });
          this.onPlayerHit(e, r, { mul: 1 });
        }
      }
    }
    this.stakes = this.stakes.filter((s) => s.t < 0.85);
    // flechas del cielo
    for (const m of this.marks) {
      m.t += dt;
      if (m.t >= m.delay && !m.fired) {
        m.fired = true;
        if (m.spawn) m.spawn(m);
        else if (m.cannon) this.projs.push(new G.Proj({ type: 'ball', x: m.x, y: this.cam.y - 10, vx: 0, vy: 520, dmg: 26, w: 10, h: 10, parryable: false, life: 3 }));
        else this.projs.push(new G.Proj({ type: 'arrow', x: m.x, y: this.cam.y - 10, vx: 0, vy: 430, dmg: 16, w: 4, h: 10, parryable: false, rain: true, life: 3 }));
      }
    }
    this.marks = this.marks.filter((m) => m.t < m.delay + 0.3);
    for (const f of this.fx) f.t += dt;
    this.fx = this.fx.filter((f) => f.t < f.dur);
    this.updateParts(dt);
    this.ambient(dt);
    if (this.arcadeUpdate) this.arcadeUpdate(dt);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 18);
    if (this.room.npc) { this.room.npc.t += dt; this.room.npc.face = p.x < this.room.npc.x ? -1 : 1; }
  };
  Gm.updateParts = function (dt) {
    for (const q of this.parts) {
      q.life -= dt;
      if (q.landed) continue;
      q.vy += q.grav * dt;
      if (q.drag) { q.vx -= q.vx * q.drag * dt; q.vy -= q.vy * q.drag * dt; }
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      if (q.stick && q.vy > 0 && this.room) {
        const t = G.tileAt(this.room, Math.floor(q.x / T), Math.floor(q.y / T), true);
        if (G.isSolid(t) || t === PLAT) { q.y = Math.floor(q.y / T) * T; q.landed = true; q.life = Math.max(q.life, 2.5); q.max = Math.max(q.max, 2.5); }
      }
    }
    this.parts = this.parts.filter((q) => q.life > 0);
  };
  Gm.ambient = function (dt) {
    const th = this.room.theme, cx = this.cam.x, cy = this.cam.y;
    const r = Math.random();
    if ((th === 'village' || th === 'camp') && r < (th === 'village' ? 0.5 : 0.25))
      this.part({ x: cx + Math.random() * W, y: cy + H + 4, vx: G.rand(-10, 25), vy: G.rand(-50, -20), life: G.rand(2, 4), col: G.pick(['#ff9a3a', '#ffd27a', '#ff5a1a']), sz: 1, glow: true });
    if ((th === 'city' || th === 'nightcamp') && r < 0.3)
      this.part({ x: cx + Math.random() * W, y: cy + H + 4, vx: G.rand(-10, 25), vy: G.rand(-50, -20), life: G.rand(2, 4), col: G.pick(['#ff9a3a', '#ffd27a', '#ff5a1a']), sz: 1, glow: true });
    if (th === 'mountain' && r < 0.7)
      this.part({ x: cx + Math.random() * (W + 160), y: cy - 4, vx: G.rand(-55, -20), vy: G.rand(25, 50), life: 12, col: G.pick(['#e8ecf4', '#c8d0e0']), sz: G.randi(1, 2) });
    if (th === 'marsh' && r < 0.1)
      this.part({ x: cx + Math.random() * W, y: cy + G.rand(120, 250), vx: G.rand(-6, 6), vy: G.rand(-6, 6), life: G.rand(2, 4), col: '#c8e870', sz: 1, glow: true });
    if (th === 'castle' && r < 0.25)
      this.part({ x: cx + Math.random() * (W + 100), y: cy - 4, vx: G.rand(-25, -8), vy: G.rand(18, 35), life: 9, col: '#d8dce8', sz: 1 });
    if ((th === 'crypt' || th === 'chapel' || th === 'forest' || th === 'tent' || th === 'palace' || th === 'pavilion') && r < 0.08)
      this.part({ x: cx + Math.random() * W, y: cy + Math.random() * H, vx: G.rand(-5, 5), vy: G.rand(-6, 2), life: G.rand(2, 4), col: th === 'forest' ? '#9ac080' : '#b8a888', sz: 1, glow: th === 'forest' });
    for (const tch of this.room.torches) {
      if (Math.abs(tch.x - cx - W / 2) < W && Math.random() < 0.04) this.ember(tch.x + G.rand(-2, 2), tch.y - 22);
    }
  };
  Gm.updateCam = function (dt, snap) {
    const p = this.player, room = this.room;
    this.lookX = snap ? p.face * 30 : G.lerp(this.lookX, p.face * 30, Math.min(1, dt * 2.2));
    let tx = p.x + this.lookX - W / 2, ty = p.y - 36 - H / 2;
    if (this.boss && !this.boss.dead) tx = G.lerp(tx, (p.x + this.boss.x) / 2 - W / 2, 0.4);
    tx = G.clamp(tx, 0, room.w * T - W);
    ty = G.clamp(ty, 0, room.h * T - H);
    if (snap) { this.cam.x = tx; this.cam.y = ty; }
    else { this.cam.x = G.lerp(this.cam.x, tx, Math.min(1, dt * 6)); this.cam.y = G.lerp(this.cam.y, ty, Math.min(1, dt * 5)); }
  };

  // ---------- Render ----------
  Gm.render = function () {
    const c = this.ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = false;
    if (this.state === 'title') return this.renderTitle();
    if (this.state === 'intro') return this.renderIntro();
    if (this.state === 'ending') return this.renderEnding();
    if (this.modeRender && this.modeRender(this.state)) return;
    this.renderWorld();
    c.drawImage(this.buf, 0, 0, W * S, H * S);
    c.setTransform(S, 0, 0, S, 0, 0);
    this.renderHUD(c);
    if (this.state === 'pause') this.renderPause(c);
    if (this.state === 'altar') this.renderAltar(c);
    if (this.state === 'dialog') this.renderDialog(c);
    if (this.state === 'item') this.renderItem(c);
    if (this.state === 'dead') this.renderDead(c);
    if (this.modeOverlay) this.modeOverlay(c, this.state);
    if (this.trans) {
      const tr = this.trans;
      c.fillStyle = `rgba(0,0,0,${tr.phase === 'out' ? Math.min(1, tr.t / tr.dur) : Math.max(0, 1 - tr.t / tr.dur)})`;
      c.fillRect(0, 0, W, H);
    }
  };
  Gm.drawBG = function (c, theme, sx, sy, roomH) {
    const bg = A.bg(theme);
    c.drawImage(bg.sky, 0, 0);
    for (const L of bg.layers) {
      const ox = -Math.round((((sx * L.par) % 640) + 640) % 640);
      let oy = 0;
      if (L.tileY) oy = -Math.round((((sy * L.par) % 270) + 270) % 270);
      else oy = Math.round((roomH - H - sy) * L.par * 0.4);
      c.drawImage(L.cv, ox, oy);
      c.drawImage(L.cv, ox + 640, oy);
      if (L.tileY) { c.drawImage(L.cv, ox, oy + 270); c.drawImage(L.cv, ox + 640, oy + 270); }
    }
  };
  Gm.renderWorld = function () {
    const c = this.bctx, room = this.room, th = room.theme, P = A.PAL[th];
    let shx = 0, shy = 0;
    if (this.shake > 0) { shx = G.rand(-this.shake, this.shake) * 0.6; shy = G.rand(-this.shake, this.shake) * 0.6; }
    const sx = Math.round(this.cam.x + shx), sy = Math.round(this.cam.y + shy);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = false;
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    this.drawBG(c, th, sx, sy, room.h * T);
    c.save();
    c.translate(-sx, -sy);
    // tiles
    const ts = A.tiles(th);
    const x0 = Math.max(0, Math.floor(sx / T)), x1 = Math.min(room.w - 1, Math.floor((sx + W) / T));
    const y0 = Math.max(0, Math.floor(sy / T)), y1 = Math.min(room.h - 1, Math.floor((sy + H) / T));
    const tl = room.tiles, rw = room.w;
    const at = (x, y) => (x < 0 || x >= rw || y < 0 || y >= room.h ? SOLID : tl[y * rw + x]);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = tl[y * rw + x];
        if (!t) continue;
        const px = x * T, py = y * T, h = G.hash(x, y);
        if (t === SOLID) {
          c.drawImage(ts.solid[h % 4], px, py);
          const up = at(x, y - 1), lf = at(x - 1, y), rt = at(x + 1, y), dn = at(x, y + 1);
          const inner = G.isSolid(up) && G.isSolid(lf) && G.isSolid(rt) && G.isSolid(dn);
          if (inner && G.isSolid(at(x, y - 2)) && G.isSolid(at(x - 1, y - 1)) && G.isSolid(at(x + 1, y - 1))) {
            c.fillStyle = 'rgba(4,2,4,0.55)';
            c.fillRect(px, py, T, T);
          } else if (inner) {
            c.fillStyle = 'rgba(4,2,4,0.25)';
            c.fillRect(px, py, T, T);
          }
          if (!G.isSolid(lf)) { c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(px, py, 1, T); }
          if (!G.isSolid(rt)) { c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(px + T - 1, py, 1, T); }
          if (!G.isSolid(dn)) { c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(px, py + T - 2, T, 2); }
          if (!G.isSolid(up) && y > 0) c.drawImage(ts.top[h % 3], px, py - 5);
        } else if (t === PLAT) c.drawImage(ts.plat, px, py);
        else if (t === SPIKE) c.drawImage(ts.spike, px, py);
        else if (t === DOOR) c.drawImage(ts.door, px, py);
        else if (t === GATE) c.drawImage(ts.gate, px, py);
        else if (t === CRACK) c.drawImage(ts.crack, px, py);
        else if (this.drawTile) this.drawTile(c, t, px, py, x, y, ts);
      }
    }
    // garras del Dragón: marcan los muros que se pueden escalar
    if (room.def.claws) {
      const on = this.save.hasWall;
      const col = on ? `rgba(110,220,130,${0.55 + 0.25 * Math.sin(this.t * 3)})` : 'rgba(70,60,50,0.8)';
      for (const [tx, ty, side] of room.def.claws) {
        const bx = side > 0 ? (tx + 1) * T - 8 : tx * T + 2;
        for (let i = 0; i < 3; i++) A.L(c, bx + i * 2, ty * T + 3 + i, bx + i * 2 + 3, ty * T + 11 + i, col, 1);
      }
    }
    // utilería
    const t = this.t;
    for (const tc of room.torches) A.torch(c, tc.x, tc.y, t, th);
    if (room.altar) A.altar(c, room.altar.x, room.altar.y, this.save.altar.room === room.id, t);
    if (this.arcadeRender) this.arcadeRender(c);
    if (room.npc) {
      const n = room.npc;
      const pose = { t: n.t, arm: n.spec === 'priest' ? -0.2 : 1.3, arm2: 1.3, wAng: 0, bob: Math.sin(n.t * 1.5) > 0.7 ? 1 : 0 };
      A.drawEntity(c, A.SPECS[n.spec], n.x, n.y, n.face, pose);
    }
    for (const m of this.marks) {
      if (m.fired) continue;
      const a = 0.4 + 0.4 * Math.sin(m.t * 25);
      c.fillStyle = `rgba(255,40,30,${a})`;
      const w = m.cannon ? 30 : 12;
      c.fillRect(Math.round(m.x - w / 2), m.y - 1, w, 1);
      c.fillRect(Math.round(m.x - 1), m.y - 4, 2, 3);
      if (m.cannon) { c.fillRect(Math.round(m.x - w / 2), m.y - 3, 1, 2); c.fillRect(Math.round(m.x + w / 2 - 1), m.y - 3, 1, 2); }
    }
    for (const pk of this.pickups) pk.draw(c);
    for (const s of this.stakes) {
      if (s.t < 0) continue;
      const hh = Math.round(s.t < 0.07 ? (s.t / 0.07) * 30 : s.t > 0.65 ? Math.max(0, ((0.85 - s.t) / 0.2) * 30) : 30);
      if (hh <= 0) continue;
      A.R(c, s.x - 2, s.y - hh, 4, hh, '#5e4028');
      A.R(c, s.x - 2, s.y - hh, 1, hh, '#8a6440');
      A.R(c, s.x - 1, s.y - hh - 3, 2, 3, '#e0d0a8');
      if (s.bloody) { A.R(c, s.x - 1, s.y - hh, 2, 6, '#8a0a12'); A.R(c, s.x + 1, s.y - hh + 6, 1, 4, '#8a0a12'); }
    }
    for (const f of this.fx) if (f.type === 'ghost') A.drawEntity(c, f.spec, f.x, f.y, f.face, f.pose, { alpha: 0.4 * (1 - f.t / f.dur), flash: '#8a1424', scale: f.scale });
    for (const e of this.enemies) e.draw(c);
    this.player.draw(c);
    for (const pr of this.projs) pr.draw(c);
    // agua (encima de lo que se hunde)
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (tl[y * rw + x] !== WATER) continue;
      c.drawImage(ts.water, x * T, y * T);
      const sh = Math.floor(this.t * 3 + x) % 4;
      c.fillStyle = 'rgba(160,200,200,0.35)';
      c.fillRect(x * T + sh * 4, y * T + 3, 3, 1);
      c.fillStyle = 'rgba(10,28,34,0.92)';
      c.fillRect(x * T, y * T + 16, 16, 16);
    }
    // partículas
    for (const q of this.parts) {
      c.globalAlpha = Math.max(0, Math.min(1, q.life / Math.min(q.max, 0.4)));
      c.fillStyle = q.col;
      c.fillRect(Math.round(q.x), Math.round(q.y), q.sz, q.sz);
    }
    c.globalAlpha = 1;
    // tajos
    for (const f of this.fx) {
      if (f.type === 'slash') {
        const p = f.follow, cx = p.x + f.face * 4, cy = p.y - 19;
        const mapA = (a) => (f.face > 0 ? a : Math.PI - a);
        const s0 = mapA(f.from), s1 = mapA(f.to);
        const prog = Math.min(1, f.t / (f.dur * 0.45));
        const cur = s0 + (s1 - s0) * prog;
        const ccw = s1 < s0;
        c.globalAlpha = Math.max(0, 1 - f.t / f.dur);
        c.lineCap = 'round';
        c.strokeStyle = 'rgba(160,12,28,0.85)';
        c.lineWidth = f.big ? 8 : 6;
        c.beginPath(); c.arc(cx, cy, f.r, s0, cur, ccw); c.stroke();
        c.strokeStyle = '#fff2dc';
        c.lineWidth = f.big ? 3 : 2;
        c.beginPath(); c.arc(cx, cy, f.r - 1, s0 + (cur - s0) * 0.35, cur, ccw); c.stroke();
        c.globalAlpha = 1;
      } else if (f.type === 'bolt') {
        if (f.t < 0) continue;
        const k = f.t / f.dur, r = G.rng(f.seed + Math.floor(f.t * 30));
        c.globalAlpha = 1 - k;
        let x = f.x + (r() - 0.5) * 20, y = this.cam.y - 10;
        c.fillStyle = '#e8f0ff';
        while (y < f.y) {
          const nx = x + (r() - 0.5) * 16, ny = Math.min(f.y, y + 10 + r() * 14);
          A.L(c, x, y, nx, ny, '#ffffff', 2);
          A.L(c, x + 1, y, nx + 1, ny, '#8ab8ff', 1);
          x = nx; y = ny;
        }
        c.globalAlpha = (1 - k) * 0.6;
        c.fillStyle = '#b8d8ff';
        c.fillRect(f.x - 10, f.y - 3, 20, 3);
        c.globalAlpha = 1;
      } else if (f.type === 'boom') {
        const k = f.t / f.dur;
        c.globalAlpha = 1 - k;
        c.fillStyle = '#ffd27a';
        c.beginPath(); c.arc(f.x, f.y, 6 + k * 18, 0, 6.283); c.fill();
        c.fillStyle = '#ff6a2a';
        c.beginPath(); c.arc(f.x, f.y, 3 + k * 12, 0, 6.283); c.fill();
        c.globalAlpha = 1;
      } else if (f.type === 'ring') {
        const k = f.t / f.dur;
        c.globalAlpha = 1 - k;
        c.strokeStyle = f.col;
        c.lineWidth = 2;
        c.beginPath(); c.arc(f.x, f.y, 4 + k * 30, 0, 6.283); c.stroke();
        c.globalAlpha = 1;
      }
    }
    c.restore();
    // iluminación
    this.renderLights(c, sx, sy, room.def.amb != null ? room.def.amb : P.amb);
    c.drawImage(this.vignette, 0, 0);
    if (this.flashT > 0) { c.fillStyle = `rgba(255,245,220,${this.flashT * 3})`; c.fillRect(0, 0, W, H); }
    if (this.redFlash > 0) { c.fillStyle = `rgba(160,0,10,${this.redFlash * 0.9})`; c.fillRect(0, 0, W, H); }
  };
  Gm.renderLights = function (c, sx, sy, amb) {
    const lc = this.lctx, room = this.room, t = this.t;
    const lights = [];
    for (const tc of room.torches) {
      const big = room.theme === 'village';
      lights.push({ x: tc.x, y: tc.y - (big ? 6 : 20), r: (big ? 95 : 72) + Math.sin(t * 9 + tc.x) * 4, col: 'rgba(255,140,50,0.22)' });
    }
    if (room.altar) {
      const lit = this.save.altar.room === room.id;
      lights.push({ x: room.altar.x, y: room.altar.y - 24, r: lit ? 80 : 46, col: lit ? 'rgba(255,210,110,0.28)' : 'rgba(200,170,120,0.1)' });
    }
    const p = this.player;
    lights.push({ x: p.x, y: p.y - 18, r: 92 });
    for (const pk of this.pickups) if (pk.kind !== 'coin') lights.push({ x: pk.x, y: pk.y, r: 34, col: pk.kind === 'lost' ? 'rgba(220,30,40,0.3)' : 'rgba(255,220,130,0.3)' });
    for (const s of this.stakes) if (s.t >= 0) lights.push({ x: s.x, y: s.y - 14, r: 36, col: 'rgba(255,200,90,0.25)' });
    for (const pr of this.projs) if (pr.type === 'wave') lights.push({ x: pr.x, y: pr.y - 8, r: 40, col: 'rgba(255,120,40,0.35)' });
    for (const f of this.fx) {
      if (f.type === 'bolt' && f.t >= 0) lights.push({ x: f.x, y: f.y - 30, r: 110, col: 'rgba(150,190,255,0.5)' });
      if (f.type === 'boom') lights.push({ x: f.x, y: f.y, r: 80, col: 'rgba(255,150,60,0.5)' });
    }
    for (const e of this.enemies) if (e.glint > 0 && e.glintCol !== '#ffffff') lights.push({ x: e.x, y: e.y - e.h * 0.6, r: 40, col: 'rgba(255,30,30,0.35)' });
    if (room.npc) lights.push({ x: room.npc.x, y: room.npc.y - 20, r: 36 });
    if (room.def.claws && this.save.hasWall) for (const [tx, ty, side] of room.def.claws) lights.push({ x: side > 0 ? (tx + 1) * T - 4 : tx * T + 4, y: ty * T + 8, r: 22, col: 'rgba(90,220,120,0.22)' });
    if (this.extraLights) this.extraLights(lights);
    lc.globalCompositeOperation = 'source-over';
    lc.clearRect(0, 0, W, H);
    lc.fillStyle = `rgba(4,2,8,${amb})`;
    lc.fillRect(0, 0, W, H);
    lc.globalCompositeOperation = 'destination-out';
    for (const L of lights) lc.drawImage(this.lightSprite, L.x - sx - L.r, L.y - sy - L.r, L.r * 2, L.r * 2);
    lc.globalCompositeOperation = 'source-over';
    c.drawImage(this.lcv, 0, 0);
    c.globalCompositeOperation = 'lighter';
    for (const L of lights) {
      if (!L.col) continue;
      const m = /rgba\((\d+),(\d+),(\d+),([\d.]+)\)/.exec(L.col);
      c.globalAlpha = +m[4];
      c.drawImage(this.glowSprite(`rgb(${m[1]},${m[2]},${m[3]})`), L.x - sx - L.r * 0.8, L.y - sy - L.r * 0.8, L.r * 1.6, L.r * 1.6);
    }
    c.globalAlpha = 1;
    for (const q of this.parts) {
      if (!q.glow) continue;
      c.globalAlpha = Math.max(0, Math.min(0.5, q.life / 0.4));
      c.drawImage(this.glowSprite(q.col), q.x - sx - 4, q.y - sy - 4, 8, 8);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  };

  // ---------- Texto ----------
  function text(c, s, x, y, size, col, align, font, shadow) {
    c.font = `${size}px ${font || F}`;
    c.textAlign = align || 'left';
    c.textBaseline = 'alphabetic';
    if (shadow !== false) { c.fillStyle = 'rgba(0,0,0,0.85)'; c.fillText(s, x + 0.6, y + 0.6); }
    c.fillStyle = col;
    c.fillText(s, x, y);
  }
  function wrap(c, s, maxW, size, font) {
    c.font = `${size}px ${font || F}`;
    const words = s.split(' ');
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (c.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function panel(c, x, y, w, h, alpha) {
    c.fillStyle = `rgba(8,3,6,${alpha || 0.9})`;
    c.fillRect(x, y, w, h);
    c.strokeStyle = '#7a5a26';
    c.lineWidth = 0.7;
    c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    c.strokeStyle = 'rgba(122,90,38,0.4)';
    c.strokeRect(x + 2.5, y + 2.5, w - 5, h - 5);
    for (const [cx, cy] of [[x + 3, y + 3], [x + w - 3, y + 3], [x + 3, y + h - 3], [x + w - 3, y + h - 3]]) {
      c.fillStyle = '#c9a24a';
      c.fillRect(cx - 1, cy - 1, 2, 2);
    }
  }
  function ornament(c, x, y, w, col) {
    c.fillStyle = col;
    c.fillRect(x - w / 2, y, w / 2 - 8, 0.7);
    c.fillRect(x + 8, y, w / 2 - 8, 0.7);
    A.bigCross(c, x, y, 0.9, col);
  }

  // ---------- HUD ----------
  Gm.renderHUD = function (c) {
    const p = this.player, s = this.save;
    // emblema: cruz ortodoxa
    c.fillStyle = 'rgba(10,4,6,0.8)';
    c.beginPath(); c.arc(17, 17, 12, 0, 6.283); c.fill();
    c.strokeStyle = '#a8822c'; c.lineWidth = 1;
    c.beginPath(); c.arc(17, 17, 12, 0, 6.283); c.stroke();
    c.strokeStyle = 'rgba(168,130,44,0.4)';
    c.beginPath(); c.arc(17, 17, 10, 0, 6.283); c.stroke();
    A.bigCross(c, 17, 17, 1.5, '#f0cc5a');
    // vida
    const bw = 90 + (s.maxHp - 100) * 0.55;
    const bx = 32, by = 8;
    c.fillStyle = '#0c0406'; c.fillRect(bx - 1, by - 1, bw + 2, 8);
    c.fillStyle = '#2a0a0e'; c.fillRect(bx, by, bw, 6);
    c.fillStyle = '#e8c8b0'; c.fillRect(bx, by, (bw * p.hpTrail) / s.maxHp, 6);
    const g = c.createLinearGradient(0, by, 0, by + 6);
    g.addColorStop(0, '#d02a34'); g.addColorStop(1, '#6a0a14');
    c.fillStyle = g; c.fillRect(bx, by, (bw * p.hp) / s.maxHp, 6);
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(bx, by, (bw * p.hp) / s.maxHp, 1);
    c.strokeStyle = '#8a6a2a'; c.lineWidth = 0.6; c.strokeRect(bx - 0.5, by - 0.5, bw + 1, 7);
    // aguante
    const sw = 70;
    c.fillStyle = '#0c0406'; c.fillRect(bx - 1, 17, sw + 2, 5);
    c.fillStyle = this.stamFlash > 0 && Math.floor(this.t * 20) % 2 ? '#a02020' : '#2a2410';
    c.fillRect(bx, 18, sw, 3);
    c.fillStyle = '#c8a848'; c.fillRect(bx, 18, (sw * p.stam) / 100, 3);
    // fervor
    c.fillStyle = '#0c0406'; c.fillRect(bx - 1, 23, sw + 2, 5);
    c.fillStyle = '#10182a'; c.fillRect(bx, 24, sw, 3);
    c.fillStyle = p.fervor >= 50 ? '#5a8ae8' : '#33508a';
    c.fillRect(bx, 24, (sw * p.fervor) / 100, 3);
    c.fillStyle = '#c9a24a'; c.fillRect(bx + sw / 2, 23, 0.7, 5);
    if (p.fervor >= 50 && Math.floor(this.t * 3) % 2) { c.fillStyle = 'rgba(140,180,255,0.35)'; c.fillRect(bx, 24, (sw * p.fervor) / 100, 3); }
    // frascos de mirra
    for (let i = 0; i < s.flasksMax; i++) {
      const fx = bx + i * 8, fy = 31;
      c.fillStyle = '#c8d0d8'; c.fillRect(fx, fy + 1, 5, 6); c.fillRect(fx + 1, fy - 1, 3, 2);
      c.fillStyle = i < p.flasks ? '#b01828' : '#1a1418'; c.fillRect(fx + 1, fy + 2, 3, 4);
      if (i < p.flasks) { c.fillStyle = '#ff8090'; c.fillRect(fx + 1, fy + 2, 1, 1); }
    }
    if (this.arcadeHUD) this.arcadeHUD(c);
    else {
      // ducados
      text(c, String(s.ducats), W - 14, 15, 10, '#f0d070', 'right', F);
      c.fillStyle = '#f0c850'; c.beginPath(); c.arc(W - 9, 11.5, 3, 0, 6.283); c.fill();
      c.fillStyle = '#a07a20'; c.fillRect(W - 9.5, 10, 1, 3);
      text(c, L('ducados', 'ducats'), W - 14, 23, 6, '#a08a60', 'right', F);
      let ix = W - 12;
      if (s.hasKey && !s.doorOpen) { c.save(); c.translate(ix, 32); A.item(c, 'key', 0, 0, 0); c.restore(); ix -= 14; }
      for (const [has, kind] of [[s.hasDouble, 'relic'], [s.hasLunge, 'lunge'], [s.hasWall, 'medal'], [s.hasIlie, 'ilie']]) {
        if (!has) continue;
        c.save(); c.translate(ix, 34); A.item(c, kind, 0, 0, 0); c.restore();
        ix -= 14;
      }
    }
    // jefe
    const b = this.boss;
    if (b && !b.dead) {
      b.hpTrail = b.hpTrail > b.hp ? Math.max(b.hp, b.hpTrail - b.maxHp * 0.004) : b.hp;
      const w = 280, x = (W - w) / 2, y = 252;
      const gb = c.createLinearGradient(0, H - 40, 0, H);
      gb.addColorStop(0, 'rgba(0,0,0,0)');
      gb.addColorStop(1, 'rgba(0,0,0,0.75)');
      c.fillStyle = gb; c.fillRect(0, H - 40, W, 40);
      text(c, G.T.bossName(b), W / 2, y - 4, 11, '#e8d8b8', 'center', FT);
      c.fillStyle = '#0c0406'; c.fillRect(x - 1, y - 1, w + 2, 6);
      c.fillStyle = '#e8c8b0'; c.fillRect(x, y, (w * b.hpTrail) / b.maxHp, 4);
      c.fillStyle = '#a01422'; c.fillRect(x, y, (w * Math.max(0, b.hp)) / b.maxHp, 4);
      c.strokeStyle = '#8a6a2a'; c.lineWidth = 0.6; c.strokeRect(x - 0.5, y - 0.5, w + 1, 5);
    }
    // cartel de zona
    if (this.banner && this.state !== 'dead') {
      const bn = this.banner, k = bn.t;
      const a = k < 0.6 ? k / 0.6 : k > 3.2 ? Math.max(0, 1 - (k - 3.2) / 0.8) : 1;
      c.globalAlpha = a;
      const col = bn.gold ? '#f0cc5a' : '#e8dcc0';
      text(c, bn.text, W / 2, 78, bn.gold ? 24 : 22, col, 'center', FT);
      ornament(c, W / 2, 88, 220, '#a8822c');
      c.globalAlpha = 1;
    }
    // aviso de interacción
    if (this.prompt && this.state === 'play') {
      const px = this.prompt.x - this.cam.x, py = this.prompt.y - this.cam.y;
      const key = this.isTouch ? '▲' : G.Input.lastDevice === 'pad' ? '↑' : 'E / W';
      const label = `[${key}]  ${this.prompt.text}`;
      c.font = `7px ${F}`;
      const tw = c.measureText(label).width + 10;
      c.fillStyle = 'rgba(8,3,6,0.8)'; c.fillRect(px - tw / 2, py - 8, tw, 11);
      text(c, label, px, py, 7, '#f0dca8', 'center', F, false);
    }
    // ayuda inicial
    if (this.room && (this.room.id === 'capilla' || this.room.id === 'patio') && this.hintT != null && this.hintT < 60 && !this.isTouch) {
      const lines = G.lang === 'en' ? [
        '← →  Move     ↑ / SPACE  Jump     Z / J  Attack (+ ↑ or ↓ to strike up or down)     C / K  Dodge',
        'X / L  Parry (right before the hit)     F  Drink myrrh     Q  Prayer     E  Pray     ESC  Pause',
      ] : [
        '← →  Moverse     ↑ / ESPACIO  Saltar     Z / J  Atacar (+ ↑ o ↓ para golpear arriba o abajo)     C / K  Esquivar',
        'X / L  Parar (justo antes del golpe)     F  Beber mirra     Q  Plegaria     E  Rezar     ESC  Pausa',
      ];
      const a = Math.min(1, this.hintT / 1.5) * (this.hintT > 55 ? (60 - this.hintT) / 5 : 1);
      c.globalAlpha = a * 0.9;
      c.fillStyle = 'rgba(8,3,6,0.7)'; c.fillRect(30, H - 30, W - 60, 24);
      c.globalAlpha = a;
      lines.forEach((l, i) => text(c, l, W / 2, H - 20 + i * 10, 6.5, '#d8c8a0', 'center', F, false));
      c.globalAlpha = 1;
    }
    if (this.toastObj && this.state !== 'dead') {
      const tt = this.toastObj.t;
      c.globalAlpha = tt < 0 ? 1 : tt < 0.2 ? tt / 0.2 : tt > 2.3 ? Math.max(0, (2.8 - tt) / 0.5) : 1;
      c.font = `8px ${F}`;
      const tw = c.measureText(this.toastObj.text).width + 16;
      c.fillStyle = 'rgba(8,3,6,0.85)'; c.fillRect(W / 2 - tw / 2, 206, tw, 14);
      text(c, this.toastObj.text, W / 2, 216, 8, '#f0dca8', 'center', F, false);
      c.globalAlpha = 1;
    }
  };

  // ---------- Pantallas ----------
  Gm.renderTitle = function () {
    const c = this.ctx, b = this.bctx, t = this.titleT;
    b.setTransform(1, 0, 0, 1, 0, 0);
    this.drawBG(b, 'castle', t * 14, 0, H);
    const g = b.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(60,0,10,0.25)');
    g.addColorStop(1, 'rgba(0,0,0,0.6)');
    b.fillStyle = g; b.fillRect(0, 0, W, H);
    b.drawImage(this.vignette, 0, 0);
    c.drawImage(this.buf, 0, 0, W * S, H * S);
    c.setTransform(S, 0, 0, S, 0, 0);
    // cruz ortodoxa luminosa
    const glow = 0.5 + 0.15 * Math.sin(t * 1.5);
    c.globalAlpha = glow * 0.7;
    c.drawImage(this.glowSprite('rgb(255,190,90)'), W / 2 - 55, 8, 110, 110);
    c.globalAlpha = 1;
    A.bigCross(c, W / 2, 64, 4.2, 'rgba(10,4,6,0.85)');
    A.bigCross(c, W / 2, 62, 4, '#d8aa48');
    A.bigCross(c, W / 2, 62, 3.2, '#f4d468');
    text(c, L('Vlad III Drăculea  ·  Valaquia, 1462', 'Vlad III Drăculea  ·  Wallachia, 1462'), W / 2, 18, 8, '#c8b088', 'center', F);
    text(c, 'VLAD', W / 2, 144, 58, '#120406', 'center', FT, false);
    text(c, 'VLAD', W / 2, 142, 58, '#e8dcc0', 'center', FT);
    text(c, L('El Guerrero Ortodoxo', 'The Orthodox Warrior'), W / 2, 161, 15, '#c02a34', 'center', FT);
    ornament(c, W / 2, 168, 200, '#8a6a2a');
    const opts = this.titleOpts();
    opts.forEach((o, i) => {
      const sel = i === this.menuIdx;
      const y = 190 + i * 14;
      text(c, o.label, W / 2, y, 11, sel ? '#f4d468' : '#a89878', 'center', FT);
      if (sel) { const hw = Math.max(60, c.measureText(o.label).width / 2 + 12); A.bigCross(c, W / 2 - hw, y - 4, 0.8, '#f4d468'); A.bigCross(c, W / 2 + hw, y - 4, 0.8, '#f4d468'); }
    });
    const hint = this.isTouch ? L('Toca SALTAR o ATACAR para elegir', 'Tap JUMP or ATTACK to select') : L('Flechas/WASD y ENTER o ESPACIO  ·  Mando compatible', 'Arrows/WASD and ENTER or SPACE  ·  Gamepad supported');
    text(c, credit(), W / 2, H - 24, 9, '#d8b860', 'center', FT);
    text(c, hint, W / 2, H - 10, 6.5, '#7a6a58', 'center', F);
  };
  Gm.renderIntro = function () {
    const c = this.ctx;
    c.fillStyle = '#050204';
    c.fillRect(0, 0, W * S, H * S);
    c.setTransform(S, 0, 0, S, 0, 0);
    const k = this.introT;
    const a = Math.min(1, k / 1.2);
    c.globalAlpha = 0.35;
    A.bigCross(c, W / 2, 70, 3, '#a8822c');
    c.globalAlpha = a;
    const IN = G.T.intro(INTRO);
    const line = IN[Math.min(this.introI, IN.length - 1)];
    if (this.introI === 0) text(c, line, W / 2, 140, 22, '#e8d8b8', 'center', FT);
    else {
      const lines = wrap(c, line, 360, 12, F);
      lines.forEach((l, i) => text(c, l, W / 2, 130 + i * 17 - (lines.length - 1) * 8, 12, '#e0d0b0', 'center', F));
    }
    c.globalAlpha = 0.5 + 0.3 * Math.sin(this.t * 3);
    text(c, '▼', W / 2, 230, 8, '#a8822c', 'center', F, false);
    c.globalAlpha = 1;
    text(c, L('ESC para saltar', 'ESC to skip'), W - 10, H - 8, 6, '#5a4a3a', 'right', F, false);
  };
  Gm.renderEnding = function () {
    const c = this.ctx;
    c.fillStyle = '#050204';
    c.fillRect(0, 0, W * S, H * S);
    c.setTransform(S, 0, 0, S, 0, 0);
    const a = Math.min(1, this.endT / 1.5);
    c.globalAlpha = a;
    const EN_ = G.T.ending(ENDING);
    if (this.endI < EN_.length) {
      const lines = wrap(c, EN_[this.endI], 360, 12, F);
      lines.forEach((l, i) => text(c, l, W / 2, 130 + i * 17 - (lines.length - 1) * 8, 12, '#e0d0b0', 'center', F));
      A.bigCross(c, W / 2, 70, 3, '#a8822c');
    } else {
      c.globalAlpha = a * 0.6;
      c.drawImage(this.glowSprite('rgb(255,190,90)'), W / 2 - 60, 20, 120, 120);
      c.globalAlpha = a;
      A.bigCross(c, W / 2, 78, 5, '#f0cc5a');
      text(c, L('FIN', 'THE END'), W / 2, 150, 36, '#e8dcc0', 'center', FT);
      text(c, L('Gracias por jugar a VLAD: El Guerrero Ortodoxo', 'Thank you for playing VLAD: The Orthodox Warrior'), W / 2, 172, 9, '#c8b088', 'center', F);
      text(c, credit(), W / 2, 192, 12, '#f0cc5a', 'center', FT);
      const s = this.save, m = Math.floor(s.playTime / 60), sec = Math.floor(s.playTime % 60);
      text(c, L('Tiempo', 'Time') + `: ${m}:${String(sec).padStart(2, '0')}   ·   ` + L('Caídas', 'Deaths') + `: ${s.deaths || 0}`, W / 2, 210, 8, '#8a7a60', 'center', F);
    }
    c.globalAlpha = 1;
  };
  Gm.renderPause = function (c) {
    c.fillStyle = 'rgba(0,0,0,0.6)';
    c.fillRect(0, 0, W, H);
    panel(c, 80, 8, 320, 256);
    text(c, L('Pausa', 'Paused'), W / 2, 30, 18, '#e8dcc0', 'center', FT);
    ornament(c, W / 2, 37, 160, '#8a6a2a');
    this.pauseOpts().forEach((o, i) => {
      const sel = i === this.menuIdx;
      text(c, (sel ? '›  ' : '') + o.label + (sel ? '  ‹' : ''), W / 2, 54 + i * 12, 9.5, sel ? '#f4d468' : '#a89878', 'center', F);
    });
    const ctl = G.lang === 'en' ? [
      ['Move', '← → / A D', 'D-pad / stick'],
      ['Jump (double with relic)', '↑ / SPACE', 'A'],
      ['Attack (3-hit combo)', 'Z / J', 'X'],
      ['Dodge (invulnerable)', 'C / K / SHIFT', 'B'],
      ['Parry at the right instant', 'X / L', 'LB / RB'],
      ['Drink myrrh (heal)', 'F', 'Y'],
      ['Prayer: Stakes (50 fervor)', 'Q', 'LT / RT'],
      ['Strike up / down (in the air)', '↑ / ↓ + attack', '↑ / ↓ + X'],
      ['Charge (Lance of St. George)', 'attack while dodging', 'X while dodging'],
      ['Wall jump (Medallion)', 'against wall + jump', 'same'],
      ['Lightning of St. Ilie (50 fervor)', '↑ + Q', '↑ + LT'],
      ['Pray / talk', 'E / W', '↑'],
    ] : [
      ['Moverse', '← → / A D', 'Cruceta / stick'],
      ['Saltar (doble con reliquia)', '↑ / ESPACIO', 'A'],
      ['Atacar (combo de 3)', 'Z / J', 'X'],
      ['Esquivar (invulnerable)', 'C / K / SHIFT', 'B'],
      ['Parar en el instante justo', 'X / L', 'LB / RB'],
      ['Beber mirra (curar)', 'F', 'Y'],
      ['Plegaria: Estacas (50 fervor)', 'Q', 'LT / RT'],
      ['Golpe arriba / abajo (en el aire)', '↑ / ↓ + ataque', '↑ / ↓ + X'],
      ['Embestida (Lanza de San Jorge)', 'ataque al esquivar', 'X al esquivar'],
      ['Salto de pared (Medallón)', 'contra el muro + saltar', 'igual'],
      ['Rayo de San Ilie (50 fervor)', '↑ + Q', '↑ + LT'],
      ['Rezar / hablar', 'E / W', '↑'],
    ];
    let y = 104;
    text(c, L('Acción', 'Action'), 96, y, 6.5, '#8a7a60', 'left', F, false);
    text(c, L('Teclado', 'Keyboard'), 290, y, 6.5, '#8a7a60', 'center', F, false);
    text(c, L('Mando', 'Gamepad'), 360, y, 6.5, '#8a7a60', 'center', F, false);
    for (const [a, k, pd] of ctl) {
      y += 11.5;
      text(c, a, 96, y, 7, '#d8c8a0', 'left', F, false);
      text(c, k, 290, y, 7, '#f0dca8', 'center', F, false);
      text(c, pd, 360, y, 7, '#f0dca8', 'center', F, false);
    }
    text(c, credit(), W / 2, 258, 7, '#a8822c', 'center', F, false);
  };
  Gm.renderAltar = function (c) {
    const s = this.save;
    c.fillStyle = 'rgba(0,0,0,0.45)';
    c.fillRect(0, 0, W, H);
    panel(c, 100, 40, 280, 180);
    text(c, 'Troiță', W / 2, 62, 18, '#f0cc5a', 'center', FT);
    ornament(c, W / 2, 69, 160, '#8a6a2a');
    text(c, L('Has rezado. Tu vida y tu mirra se renuevan.', 'You have prayed. Your health and myrrh are restored.'), W / 2, 84, 8, '#d8c8a0', 'center', F, false);
    text(c, L('Pero el enemigo ha reagrupado sus filas.', 'But the enemy has regrouped its ranks.'), W / 2, 94, 7, '#9a8a70', 'center', F, false);
    text(c, G.lang === 'en' ? `Health ${s.maxHp}   ·   Damage ${s.atk}   ·   Flasks ${s.flasksMax}   ·   Ducats ${s.ducats}` : `Vida ${s.maxHp}   ·   Daño ${s.atk}   ·   Frascos ${s.flasksMax}   ·   Ducados ${s.ducats}`, W / 2, 112, 7.5, '#f0dca8', 'center', F, false);
    this.altarOpts().forEach((o, i) => {
      const sel = i === this.menuIdx;
      const y = 136 + i * 18;
      if (sel) { c.fillStyle = 'rgba(160,120,40,0.15)'; c.fillRect(112, y - 10, 256, 14); }
      text(c, o.label, 120, y, 9, sel ? '#f4d468' : o.cost != null && !o.ok ? '#6a5a48' : '#c8b898', 'left', F, false);
      if (o.cost != null) text(c, o.cost + L(' ducados', ' ducats'), 360, y, 8, o.ok ? '#f0d070' : '#8a3a30', 'right', F, false);
    });
    text(c, L('Las troițe también guardan tu avance.', 'Troițe also save your progress.'), W / 2, 208, 6.5, '#7a6a58', 'center', F, false);
  };
  Gm.renderDialog = function (c) {
    const d = this.dialog;
    const [name, line] = d.lines[d.i];
    panel(c, 30, 192, W - 60, 70);
    text(c, name, 44, 208, 11, '#f0cc5a', 'left', FT, false);
    const shown = line.slice(0, Math.floor(d.t * 50));
    const lines = wrap(c, shown, W - 90, 8.5, F);
    lines.forEach((l, i) => text(c, l, 44, 222 + i * 11, 8.5, '#e0d0b0', 'left', F, false));
    if (shown.length >= line.length && Math.floor(this.t * 3) % 2) text(c, '▼', W - 44, 254, 7, '#c9a24a', 'right', F, false);
  };
  Gm.renderItem = function (c) {
    const it = G.T.item(this.itemShow.kind);
    const a = Math.min(1, this.itemShow.t / 0.4);
    c.globalAlpha = a;
    c.fillStyle = 'rgba(0,0,0,0.55)';
    c.fillRect(0, 0, W, H);
    panel(c, 90, 60, 300, 140);
    text(c, L('Has obtenido', 'You obtained'), W / 2, 80, 8, '#9a8a70', 'center', F, false);
    c.save();
    c.translate(W / 2, 104);
    c.scale(2.5, 2.5);
    A.item(c, this.itemShow.kind, 0, 0, this.t);
    c.restore();
    text(c, it.name, W / 2, 136, 14, '#f0cc5a', 'center', FT);
    wrap(c, it.desc, 260, 8, F).forEach((l, i) => text(c, l, W / 2, 152 + i * 11, 8, '#e0d0b0', 'center', F, false));
    c.globalAlpha = 1;
  };
  Gm.renderDead = function (c) {
    const k = this.deadT;
    c.fillStyle = `rgba(0,0,0,${Math.min(0.75, k * 0.4)})`;
    c.fillRect(0, 0, W, H);
    if (k > 0.8) {
      const a = Math.min(1, (k - 0.8) / 1.2);
      c.globalAlpha = a;
      c.globalAlpha = a * 0.5;
      c.drawImage(this.glowSprite('rgb(160,0,20)'), W / 2 - 120, 60, 240, 120);
      c.globalAlpha = a;
      text(c, L('HAS CAÍDO', 'YOU HAVE FALLEN'), W / 2, 90, G.lang === 'en' ? 34 : 40, '#a8101c', 'center', FT);
      if (this.save.lost) text(c, L(`Tus ${this.save.lost.amount} ducados aguardan donde corrió tu sangre.`, `Your ${this.save.lost.amount} ducats await where your blood was spilled.`), W / 2, 110, 7.5, '#a89878', 'center', F, false);
      const v = G.T.verses()[this.lastVerse || 0];
      if (v && k > 1.4) {
        c.globalAlpha = Math.min(1, (k - 1.4) / 1.2);
        const lines = wrap(c, G.L('«' + v[0] + '»', '“' + v[0] + '”'), 330, 10.5, F);
        const y0 = 150 - (lines.length - 1) * 7;
        lines.forEach((l, i) => text(c, l, W / 2, y0 + i * 14, 10.5, '#f0e2c0', 'center', F));
        text(c, v[1], W / 2, y0 + lines.length * 14 + 6, 9, '#d8aa48', 'center', FT);
        c.globalAlpha = a;
      }
      if (k > 2.2 && Math.floor(this.t * 2) % 2) text(c, L('Pulsa para alzarte de nuevo', 'Press to rise again'), W / 2, 238, 8, '#d8c8a0', 'center', F, false);
      c.globalAlpha = 1;
    }
  };

  // ---------- Controles táctiles ----------
  Gm.setupTouch = function () {
    const touch = 'ontouchstart' in window || (window.matchMedia && matchMedia('(pointer: coarse)').matches);
    this.isTouch = !!touch;
    const el = document.getElementById('touch');
    // evitar el zoom del navegador (doble toque y pellizco)
    for (const ev of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
    document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
    if (!el || !touch) return;
    document.body.classList.add('touch');
    el.style.display = 'block';
    const canvas = this.canvas;
    const stick = document.getElementById('stick'), knob = stick.querySelector('.knob');
    const fsBtn = el.querySelector('.fs');
    const d = document.documentElement;
    const canFull = !!(d.requestFullscreen || d.webkitRequestFullscreen);
    if (!canFull && fsBtn) fsBtn.style.display = 'none';
    const goFull = () => {
      const req = d.requestFullscreen || d.webkitRequestFullscreen;
      if (!req) return;
      try {
        Promise.resolve(req.call(d)).then(() => {
          if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
        }).catch(() => {});
      } catch (e) { /* no permitido */ }
    };
    const ACTS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'dash', 'parry', 'heal', 'prayer', 'pause'];
    const ptrs = new Map();
    const btnAt = (x, y) => {
      const t = document.elementFromPoint(x, y);
      const b = t && t.closest ? t.closest('#touch [data-act]') : null;
      return b && b.dataset.act !== 'fullscreen' ? b : null;
    };
    const stickZone = (x, y) => {
      const W2 = innerWidth, H2 = innerHeight;
      if (H2 > W2) { const cb = canvas.getBoundingClientRect().bottom; return y > cb && x < W2 * 0.55; }
      return x < W2 * 0.45 && y > 60;
    };
    const apply = () => {
      const on = {};
      const pressedBtns = new Set();
      for (const p of ptrs.values()) {
        if (p.type === 'stick') Object.assign(on, p.dirs);
        else if (p.el) { on[p.el.dataset.act] = true; pressedBtns.add(p.el); }
      }
      for (const a of ACTS) {
        const v = !!on[a];
        if (v && !G.Input.touch[a]) G.Input.latch[a] = true;
        G.Input.touch[a] = v;
      }
      el.querySelectorAll('[data-act]').forEach((b) => b.classList.toggle('on', pressedBtns.has(b)));
    };
    const placeStick = (p) => {
      if (!p) { stick.classList.remove('on'); stick.style.left = ''; stick.style.top = ''; knob.style.transform = ''; return; }
      stick.classList.add('on');
      stick.style.left = p.ox + 'px';
      stick.style.top = p.oy + 'px';
      knob.style.transform = `translate(${p.dx}px, ${p.dy}px)`;
    };
    const down = (e) => {
      if (e.pointerType === 'mouse') return;
      G.Audio.unlock();
      const t = document.elementFromPoint(e.clientX, e.clientY);
      if (t && t.closest && t.closest('.fs')) { e.preventDefault(); goFull(); return; }
      const b = btnAt(e.clientX, e.clientY);
      if (b) ptrs.set(e.pointerId, { type: 'btn', el: b });
      else if (stickZone(e.clientX, e.clientY)) {
        const p = { type: 'stick', ox: e.clientX, oy: e.clientY, dx: 0, dy: 0, dirs: {} };
        ptrs.set(e.pointerId, p);
        placeStick(p);
      } else return;
      e.preventDefault();
      apply();
    };
    const move = (e) => {
      const p = ptrs.get(e.pointerId);
      if (!p) return;
      e.preventDefault();
      if (p.type === 'stick') {
        let dx = e.clientX - p.ox, dy = e.clientY - p.oy;
        const max = 46, dist = Math.hypot(dx, dy);
        if (dist > max) { p.ox = e.clientX - (dx / dist) * max; p.oy = e.clientY - (dy / dist) * max; dx = (dx / dist) * max; dy = (dy / dist) * max; }
        p.dx = dx; p.dy = dy;
        const vert = Math.abs(dy) > Math.abs(dx) * 0.7;
        p.dirs = { left: dx < -14, right: dx > 14, up: dy < -24 && vert, down: dy > 24 && vert };
        placeStick(p);
      } else if (p.el && p.el.dataset.act !== 'pause') {
        // deslizar el dedo de un botón a otro
        const b = btnAt(e.clientX, e.clientY);
        if (b && b.dataset.act !== 'pause') p.el = b;
      }
      apply();
    };
    const up = (e) => {
      const p = ptrs.get(e.pointerId);
      if (!p) return;
      ptrs.delete(e.pointerId);
      if (p.type === 'stick') placeStick(null);
      apply();
    };
    window.addEventListener('pointerdown', down, { passive: false });
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('blur', () => { ptrs.clear(); placeStick(null); apply(); });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  };

  window.addEventListener('load', () => {
    const go = () => Gm.init();
    if (document.fonts && document.fonts.load) {
      Promise.race([
        Promise.all([document.fonts.load('20px "Pirata One"'), document.fonts.load('12px "EB Garamond"')]),
        new Promise((r) => setTimeout(r, 1500)),
      ]).then(go, go);
    } else go();
  });
})();
