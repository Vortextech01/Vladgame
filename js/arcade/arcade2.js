/* LA ESCALERA DIVINA v2 — recorridos largos al estilo Path of Pain, sierras, incensarios,
   puntos de control, enemigos menores, virtudes que se encuentran antes de cada demonio,
   inventario de armas, debilidades y purificación de las arenas */
'use strict';
(function () {
  const G = window.G, A = G.Art, T = 16, W = G.W, H = G.H, S = 3;
  const AR = G.Arcade, Gm = G.Game, TL = G.TL;
  const L = (es, en) => G.L(es, en);
  const tx = (pair) => (G.lang === 'en' ? pair[1] : pair[0]);
  const F = '"EB Garamond", Georgia, "Times New Roman", serif';
  const FT = '"Pirata One", "UnifrakturMaguntia", Georgia, serif';
  function text(c, s, x, y, size, col, align, font, shadow) {
    c.font = `${size}px ${font || F}`; c.textAlign = align || 'left'; c.textBaseline = 'alphabetic';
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
  const passionOf = (room) => (room && room.def && room.def.rung != null ? AR.PASSIONS[room.def.rung] : room && room.def && room.def.passion != null ? AR.PASSIONS[room.def.passion] : null);

  // ---------- Enemigos menores del recorrido ----------
  G.ETYPES.crawler = { spec: 'crawler', w: 16, h: 12, hp: 22, dmg: 14, reward: 0, speed: 32, patrolV: 26, sight: 150 };
  G.ETYPES.turret = { spec: 'turret', w: 14, h: 14, hp: 26, dmg: 14, reward: 0, speed: 0, sight: 270, heavy: true };
  G.POSE.crawler = () => {}; G.POSE.turret = () => {};
  G.AI.crawler = function () {
    const p = this.P, dx = p.x - this.x, adx = Math.abs(dx);
    switch (this.state) {
      case 'windup': this.vx = 0; if (this.st >= 0.45) this.setState('strike'); break;
      case 'strike':
        this.vx = this.st < 0.22 && !this.edgeAhead() ? this.face * 170 : 0;
        if (this.st < 0.25) this.tryHit(G.bodyBox(this, 2), this.dmg, true);
        if (this.st >= 0.45) { this.cd = 1.4; this.setState('patrol'); }
        break;
      default:
        this.vx = this.face * this.patrolV;
        if (this.hitWall || this.edgeAhead()) this.face *= -1;
        if (adx < 56 && Math.abs(p.y - this.y) < 20 && this.cd <= 0 && Math.sign(dx) === this.face && p.state !== 'dead') { this.setState('windup'); this.telegraph(false); }
    }
  };
  G.AI.turret = function () {
    const p = this.P, dx = p.x - this.x, dy = p.y - 16 - (this.y - 7);
    this.vx = 0; this.vy = 0;
    if (this.state === 'windup') {
      if (this.st >= 0.55) {
        const a = Math.atan2(dy, dx);
        Gm.projs.push(new G.Proj({ type: 'orbp', x: this.x + Math.cos(a) * 8, y: this.y - 7 + Math.sin(a) * 8, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, dmg: this.dmg, w: 7, h: 7, r: 3, col: this.tint, life: 5, parryable: true }));
        this.cd = 2.4; this.setState('patrol'); G.Audio.sfx('swing');
      }
    } else if (Math.hypot(dx, dy) < 260 && this.cd <= 0 && p.state !== 'dead') { this.setState('windup'); this.telegraph(false); }
  };
  function setupMinor(e, kind) {
    const P_ = passionOf(Gm.room);
    e.tint = P_ ? P_.color : '#a01828';
    if (kind === 'turret') e.noGrav = true;
    e.customDraw = function (c) {
      const fl = this.flash > 0 || (this.dead && this.deathT < 0.15) ? '#ffffff' : null;
      if (this.dead && this.deathT >= 0.25) return;
      if (kind === 'crawler') A.crawler(c, this.x, this.y, this.face, this.t, this.tint, fl);
      else A.turret(c, this.x, this.y, this.t, this.state === 'windup', fl);
    };
  }

  // ---------- Demonios: dibujo propio, alcance, debilidad ----------
  const origSpawn = Gm.onSpawn;
  Gm.onSpawn = function (e, s) {
    origSpawn.call(this, e, s);
    if (s.type === 'crawler' || s.type === 'turret') setupMinor(e, s.type);
    if (s.type === 'demon') prepDemon(e);
  };
  Gm.prepDemon = (e) => prepDemon(e);
  function prepDemon(e) {
    e.reach = e.passion.reach;
    e.customDraw = function (c) {
      if (this.dead && this.deathT > 1.6) return;
      // aura oscura
      c.save(); c.globalAlpha = 0.5 * (this.alphaMul == null ? 1 : this.alphaMul);
      c.fillStyle = '#000'; c.beginPath(); c.ellipse(this.x, this.y, this.w * 0.7 + 6, 4, 0, 0, 6.283); c.fill(); c.restore();
      A.drawDemon(c, this);
    };
    const origTry = e.tryHit;
    e.tryHit = function (box, dmg, parryable) {
      const p = this.P;
      if (this.passion.id === 'soberbia' && p.wflags && p.wflags.parryAll) parryable = true;
      return origTry.call(this, box, dmg, parryable);
    };
  }
  const origTake = G.Enemy.prototype.takeHit;
  G.Enemy.prototype.takeHit = function (dmg, srcX, opt) {
    if (this.passion && !this.isDecoy && !this.dead && this.state !== 'intro') {
      const w = Gm.weapon(), weak = !!(w && w.vs === this.passion.id);
      dmg *= weak ? 1.8 : opt && opt.melee ? 0.7 : 1;
      if (opt && opt.melee) Gm.weakFx(this, weak);
    }
    return origTake.call(this, dmg, srcX, opt);
  };
  Gm.weakFx = function (e, weak) {
    if ((this.weakCd || 0) > this.t) return;
    this.weakCd = this.t + 0.7;
    this.fx.push({ type: 'float', x: e.x, y: e.y - e.h - 6, t: 0, dur: 0.9, txt: weak ? L('¡Débil!', 'Weak!') : L('Resiste', 'Resists'), col: weak ? '#f4d468' : '#9a9aa8' });
    if (!weak && !this.hintedWeak) { this.hintedWeak = true; this.toast(L('Resiste tu arma. Usa la virtud contraria (E / Tab para cambiar).', 'It resists your weapon. Use the opposing virtue (E / Tab to switch).')); }
  };

  // ---------- Efectos de las virtudes ----------
  Gm.projFilter = function (pr) {
    const p = this.player;
    if (pr.coin && p.wflags && p.wflags.coinSafe) { this.spark(pr.x, pr.y, '#e6c25a', 6); G.Audio.sfx('coin'); return true; }
    return false;
  };
  const origExplode = Gm.explode;
  Gm.explode = function (x, y, r, dmg, pr) {
    if (pr && pr.coin && this.player.wflags && this.player.wflags.coinSafe) dmg = 0;
    return origExplode.call(this, x, y, r, dmg, pr);
  };
  const origParry = Gm.onParry;
  Gm.onParry = function (p, atk) {
    origParry.call(this, p, atk);
    if (p.wflags && p.wflags.parryHeal) { p.hp = Math.min(p.maxHp, p.hp + 10); this.healFx(p.x, p.y); }
  };
  const origSlow = Gm.slowAt;
  Gm.slowAt = function (p) { if (p.wflags && p.wflags.antiSlow) return 1; return origSlow.call(this, p); };

  // ---------- Inventario de virtudes ----------
  function mergeMods(cm, wm) {
    const m = Object.assign({}, cm);
    for (const k in wm) {
      if (k === 'parryWin') m.parryWin = (m.parryWin || 0.24) + wm.parryWin;
      else if (k === 'lifesteal') m.lifesteal = (m.lifesteal || 0) + wm.lifesteal;
      else if (k === 'riposte') m.riposte = Math.max(m.riposte || 3, wm.riposte);
      else if (k === 'prayer') { /* la Q sigue siendo la plegaria del santo; el poder de la virtud va con ↓ + Q */ }
      else m[k] = (m[k] || 1) * wm[k];
    }
    return m;
  }
  Gm.weapon = function () { return this.run ? AR.WEAPONS.find((w) => w.id === this.run.weapon) : null; };
  Gm.equip = function (id) {
    this.run.weapon = id;
    const p = this.player, ch = this.run.char, w = this.weapon();
    p.mods = mergeMods(ch.mods, w.mods);
    p.wflags = w.flags || {};
    p.blade = w.blade;
    p.specObj = w.art ? Object.assign({}, A.SPECS[ch.spec], { weapon: w.art, flameBlade: w.id === 'humildad' || A.SPECS[ch.spec].flameBlade }) : null;
  };

  // ---------- Partida ----------
  Gm.startRun = function (ci) {
    const ch = AR.CHARS[ci];
    this.run = { ci, char: ch, rung: 0, time: 0, weapon: 'base', inv: ['base'] };
    AR.data.runs++;
    AR.store();
    this.save = {
      maxHp: ch.hp, atk: ch.atk, flasksMax: 2, hasDouble: true, hasLunge: true, hasWall: true, hasIlie: !!ch.ilie,
      ducats: 0, items: {}, altar: { room: 'r0a' }, visited: {}, talked: {}, broken: {}, lost: null, deaths: 0, playTime: 0,
    };
    this.player = new G.Player();
    this.player.spec = ch.spec;
    this.equip('base');
    this.player.restore();
    this.killed.clear();
    this.boss = null;
    this.loadRoom('r0a', '1');
    this.state = 'play';
    this.trans = { phase: 'in', t: 0, dur: 0.8 };
    this.hintT = null;
  };

  // ---------- Carga de salas ----------
  const origChar = Gm.extraChar;
  Gm.extraChar = function (room, ch, x, y, px, py) {
    room.censers = room.censers || []; room.cps = room.cps || []; room.jg = room.jg || [];
    switch (ch) {
      case 'c': room.censers.push({ x: px, y: py - 8, cd: 0 }); return 0;
      case 'K': room.cps.push({ x: px, y: py, lit: false }); return 0;
      case 'S': room.shrine = { x: px, y: py, taken: false }; return 0;
      case 'E': room.endX2 = px; return 0;
      case 'w': room.spawns.push({ type: 'crawler', x: px, y: py, id: 'cr:' + x + ',' + y }); return 0;
      case 'u': room.spawns.push({ type: 'turret', x: px, y: py, id: 'tu:' + x + ',' + y }); return 0;
      case 'J': room.jg.push([x, y]); return TL.GATE;
    }
    return origChar.call(this, room, ch, x, y, px, py);
  };
  const origLoaded = Gm.onRoomLoaded;
  Gm.onRoomLoaded = function (room) {
    origLoaded.call(this, room);
    this.saws = (room.def.saws || []).map((s) => Object.assign({ x: s.x0, y: s.y0 }, s));
    this.censers = room.censers || [];
    this.cps = room.cps || [];
    this.shrine = room.shrine || null;
    this.purifyT = null;
    room.purify = 0;
    const P_ = passionOf(room);
    if (this.run && P_) {
      this.run.rung = AR.PASSIONS.indexOf(P_);
      if (this.shrine && this.run.inv.includes(P_.virtue)) this.shrine.taken = true;
      this.card = room.def.part === 0 ? { t: -2.6, P: P_ } : null;
    }
  };
  Gm.drawTile = function (c, t, px, py, x, y, ts) { A.drawTileX(c, t, px, py, x, y, ts, this); };

  // ---------- Objetos: sierras, incensarios, puntos de control, santuario ----------
  Gm.objHit = function (box, d) {
    let pogo = false;
    const p = this.player;
    for (const cn of this.censers || []) {
      if (cn.cd > 0 || !G.overlap(box, { x: cn.x - 7, y: cn.y - 10, w: 14, h: 18 })) continue;
      cn.cd = 6;
      p.hp = Math.min(p.maxHp, p.hp + 14);
      p.fervor = Math.min(100, p.fervor + 12);
      this.healFx(cn.x, cn.y + 8);
      G.Audio.sfx('heal');
      pogo = true;
    }
    if (d && d.pogo) {
      for (const s of this.saws || []) {
        if (Math.abs(s.x - (box.x + box.w / 2)) < box.w / 2 + s.r * 0.8 && s.y > box.y - s.r && s.y < box.y + box.h + s.r) {
          pogo = true; this.sawGrace = 0.2;
          this.spark(s.x, s.y - s.r, '#ffe8a0', 8); G.Audio.sfx('block');
          break;
        }
      }
    }
    return pogo;
  };
  const origUpdate = Gm.arcadeUpdate;
  Gm.arcadeUpdate = function (dt) {
    origUpdate.call(this, dt);
    const p = this.player, room = this.room;
    if (this.sawGrace > 0) this.sawGrace -= dt;
    for (const s of this.saws || []) {
      const u = 0.5 - 0.5 * Math.cos((this.t / s.period + s.ph) * 6.283);
      s.x = s.x0 + (s.x1 - s.x0) * u; s.y = s.y0 + (s.y1 - s.y0) * u;
      if (this.sawsOff || p.state === 'dead' || this.trans || p.inv > 0 || this.sawGrace > 0) continue;
      const cx = G.clamp(s.x, p.x - p.w / 2 + 2, p.x + p.w / 2 - 2), cy = G.clamp(s.y, p.y - p.h + 3, p.y - 2);
      if (Math.hypot(s.x - cx, s.y - cy) < s.r * 0.8) { this.spark(cx, cy, '#ff4040', 8); this.hazard(); }
    }
    for (const cn of this.censers || []) if (cn.cd > 0) cn.cd -= dt;
    for (const cp of this.cps || []) {
      if (!cp.lit && Math.abs(p.x - cp.x) < 16 && Math.abs(p.y - cp.y) < 20) {
        cp.lit = true; p.lastSafe = { x: cp.x + 12, y: cp.y }; p.flasks = this.save.flasksMax;
        G.Audio.sfx('select'); this.toast(L('Punto de control: tu mirra se renueva.', 'Checkpoint: your myrrh is renewed.'));
      }
    }
    const sh = this.shrine;
    if (sh && !sh.taken && Math.abs(p.x - sh.x) < 18 && p.state !== 'dead') {
      sh.taken = true;
      const P_ = passionOf(room);
      this.run.inv.push(P_.virtue);
      this.equip(P_.virtue);
      G.Audio.sfx('item');
      this.healFx(sh.x, sh.y - 30);
      this.state = 'virtue'; this.vT = 0; this.virtueId = P_.virtue;
      G.Input.clear();
    }
    if (room.endX2 && p.x >= room.endX2 && !this.trans && p.state !== 'dead') this.goRoom({ to: room.def.next, at: '1' }, 'right');
    // cambiar de virtud
    if (G.Input.pressed.interact && this.run && this.run.inv.length > 1 && p.state !== 'dead') {
      const i = this.run.inv.indexOf(this.run.weapon);
      this.equip(this.run.inv[(i + 1) % this.run.inv.length]);
      G.Audio.sfx('move');
      const nw = this.weapon();
      this.toast(tx(nw.name) + (nw.power ? ' — ↓+Q: ' + tx(nw.power.name) : ''));
    }
    // purificación de la arena
    if (this.purifyT != null) {
      this.purifyT += dt;
      room.purify = Math.min(1, this.purifyT / 3);
      if (Math.random() < 0.3) this.part({ x: this.cam.x + Math.random() * W, y: this.cam.y + H, vx: G.rand(-10, 10), vy: G.rand(-60, -30), life: 3, col: '#fff0c0', sz: 1, glow: true });
      if (this.purifyT >= 3 && !room.purified) {
        room.purified = true;
        room.theme = 'pure';
        for (const [x, y] of room.jg || []) room.tiles[y * room.w + x] = 0;
        const P_ = AR.PASSIONS[room.def.passion];
        this.banner = { text: tx(P_.pure), t: 0, gold: true };
        G.Audio.sfx('altar');
        this.flashT = 0.15;
        if (room.def.passion === 7) this.endT2 = 4;
        else this.toast(L('El camino sigue hacia la derecha.', 'The path continues to the right.'));
      }
    }
    if (this.endT2 != null) { this.endT2 -= dt; if (this.endT2 <= 0) { this.endT2 = null; this.finishRun(); } }
    if (this.card) { this.card.t += dt; if (this.card.t > 9) this.card = null; }
    if (room.theme !== 'pure' && Math.random() < 0.25) ambient(this, room);
  };
  function ambient(g, room) {
    const P_ = passionOf(room);
    if (!P_) return;
    const x = g.cam.x + Math.random() * W, y = g.cam.y + Math.random() * H;
    switch (P_.id) {
      case 'gula': g.part({ x, y, vx: G.rand(-30, 30), vy: G.rand(-30, 30), life: 1.5, col: '#101010', sz: 1, drag: 1 }); break;
      case 'lujuria': g.part({ x, y: g.cam.y - 2, vx: G.rand(-15, 15), vy: G.rand(15, 30), life: 6, col: '#a01838', sz: 2 }); break;
      case 'avaricia': g.part({ x, y, vx: 0, vy: -5, life: 1, col: '#ffe080', sz: 1, glow: true }); break;
      case 'ira': g.ember(x, g.cam.y + H); break;
      case 'tristeza': for (let i = 0; i < 3; i++) g.part({ x: g.cam.x + Math.random() * W, y: g.cam.y - 2, vx: -20, vy: 320, life: 1, col: '#6a8ab8', sz: 1 }); break;
      case 'acedia': g.part({ x, y, vx: G.rand(-4, 4), vy: G.rand(-3, 3), life: 4, col: '#9a9888', sz: 1 }); break;
      case 'vanagloria': g.part({ x, y, vx: 0, vy: 0, life: 0.6, col: '#c8fff0', sz: 1, glow: true }); break;
      case 'soberbia': g.part({ x, y: g.cam.y - 2, vx: G.rand(-10, 10), vy: G.rand(20, 40), life: 6, col: '#3a2a4a', sz: 1 }); break;
    }
  }

  // ---------- Muerte del demonio: purificación ----------
  const origDeath = Gm.onEnemyDeath;
  Gm.onEnemyDeath = function (e) {
    if (e.type !== 'demon' || e.isDecoy || e.isSummon) return origDeath.call(this, e);
    const P_ = e.passion;
    this.boss = null;
    this.lockArena(false);
    this.slow(1.6);
    this.shake = 10;
    this.enemies.forEach((o) => { if (o.isSummon && !o.dead) o.die(o.x - 1); });
    this.banner = { text: L(P_.name[0] + ' ha sido vencida', P_.name[1] + ' has been defeated'), t: 0, gold: true };
    G.Audio.sfx('roar');
    G.Audio.music('victory');
    this.purifyT = 0;
    this.player.hp = this.player.maxHp;
    this.player.flasks = this.save.flasksMax;
    const d = AR.data;
    d.bestRung[this.run.char.id] = Math.max(d.bestRung[this.run.char.id] || 0, this.run.rung + 1);
    AR.store();
  };

  // ---------- Fondo que se purifica ----------
  const origBG = Gm.drawBG;
  Gm.drawBG = function (c, theme, sx, sy, roomH) {
    const r = this.room;
    if (this.state !== 'title' && this.state !== 'charsel' && r && r.purify > 0 && theme !== 'pure') {
      origBG.call(this, c, theme, sx, sy, roomH);
      c.globalAlpha = r.purify;
      origBG.call(this, c, 'pure', sx, sy, roomH);
      c.globalAlpha = 1;
      return;
    }
    origBG.call(this, c, theme, sx, sy, roomH);
  };

  // ---------- Dibujo ----------
  const origRender = Gm.arcadeRender;
  Gm.arcadeRender = function (c) {
    const room = this.room;
    if (room.def.passion != null) {
      A.corruption(c, room, this.t, 1 - (room.purify || 0));
      A.lilies(c, room, room.purify || 0);
    }
    origRender.call(this, c);
    for (const s of this.saws || []) if (s.x0 !== s.x1 || s.y0 !== s.y1) A.rail(c, s.x0, s.y0, s.x1, s.y1);
    for (const s of this.saws || []) A.saw(c, s.x, s.y, s.r, this.t);
    for (const cn of this.censers || []) A.censer(c, cn.x, cn.y, this.t, cn.cd);
    for (const cp of this.cps || []) A.checkpoint(c, cp.x, cp.y, cp.lit, this.t);
    if (this.shrine) {
      const P_ = passionOf(room), w = AR.WEAPONS.find((x) => x.id === P_.virtue);
      A.shrine(c, this.shrine.x, this.shrine.y, this.t, this.shrine.taken, w.blade || '#ffffff');
    }
    for (const f of this.fx) {
      if (f.type !== 'float') continue;
      c.globalAlpha = Math.max(0, 1 - f.t / f.dur);
      c.font = `8px ${FT}`; c.textAlign = 'center';
      c.fillStyle = '#000'; c.fillText(f.txt, f.x + 0.5, f.y - f.t * 14 + 0.5);
      c.fillStyle = f.col; c.fillText(f.txt, f.x, f.y - f.t * 14);
      c.globalAlpha = 1;
    }
  };
  const origLights = Gm.extraLights;
  Gm.extraLights = function (lights) {
    origLights.call(this, lights);
    const room = this.room;
    if (room.endX2) lights.push({ x: room.endX2, y: (AR.FB - 1) * T, r: 90, col: 'rgba(255,230,160,0.4)' });
    for (const cn of this.censers || []) if (cn.cd <= 0) lights.push({ x: cn.x, y: cn.y, r: 40, col: 'rgba(255,210,120,0.3)' });
    for (const cp of this.cps || []) lights.push({ x: cp.x, y: cp.y - 10, r: cp.lit ? 60 : 30, col: cp.lit ? 'rgba(255,200,110,0.3)' : null });
    for (const s of this.saws || []) lights.push({ x: s.x, y: s.y, r: 26, col: 'rgba(255,60,60,0.15)' });
    if (this.shrine && !this.shrine.taken) lights.push({ x: this.shrine.x, y: this.shrine.y - 40, r: 90, col: 'rgba(255,240,190,0.45)' });
    for (const e of this.enemies) if (e.passion && !e.dead) {
      const col = e.passion.color, r = parseInt(col.slice(1, 3), 16), g2 = parseInt(col.slice(3, 5), 16), b = parseInt(col.slice(5, 7), 16);
      lights.push({ x: e.x, y: e.y - e.h * 0.6, r: 70 + e.h * 0.4, col: `rgba(${r},${g2},${b},${e.isDecoy ? 0.12 : 0.28})` });
    }
    if (room.purify > 0) lights.push({ x: room.w * 8, y: 60, r: 120 + room.purify * 260, col: `rgba(255,230,170,${0.3 * room.purify})` });
  };
  const origHUD = Gm.arcadeHUD;
  Gm.arcadeHUD = function (c) {
    origHUD.call(this, c);
    if (!this.run) return;
    // inventario de virtudes
    const inv = this.run.inv;
    inv.forEach((id, i) => {
      const w = AR.WEAPONS.find((x) => x.id === id), x = 32 + i * 13, y = 44, sel = id === this.run.weapon;
      c.fillStyle = sel ? 'rgba(200,160,60,0.5)' : 'rgba(10,6,10,0.7)'; c.fillRect(x, y, 11, 11);
      c.strokeStyle = sel ? '#f4d468' : '#5a4a2a'; c.lineWidth = 0.6; c.strokeRect(x + 0.3, y + 0.3, 10.4, 10.4);
      c.fillStyle = w.blade || '#e2e6ee'; c.fillRect(x + 2, y + 8, 7, 1.5); c.save(); c.translate(x + 5.5, y + 5.5); c.rotate(-0.8); c.fillRect(-4, -0.7, 8, 1.5); c.restore();
    });
    if (inv.length > 1) text(c, L('E / Tab: cambiar virtud', 'E / Tab: switch virtue'), 32, 64, 6, '#8a7a68', 'left', F, false);
    // tarjeta de entrada al peldaño
    const cd = this.card;
    if (cd && cd.t > 0 && this.state === 'play') {
      const a = cd.t < 0.6 ? cd.t / 0.6 : cd.t > 8.2 ? Math.max(0, (9 - cd.t) / 0.8) : 1;
      c.globalAlpha = a;
      c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(0, 96, W, 56);
      text(c, L('Peldaño ', 'Rung ') + AR.ROMAN[this.run.rung] + ' · ' + AR.pname(cd.P) + ' · ' + cd.P.greek, W / 2, 116, 15, cd.P.color, 'center', FT);
      text(c, tx(cd.P.corrupts), W / 2, 132, 8, '#e0d0b0', 'center', F, false);
      text(c, L('Al final del camino te espera su virtud contraria.', 'At the end of the path its opposing virtue awaits you.'), W / 2, 144, 7, '#a89878', 'center', F, false);
      c.globalAlpha = 1;
    }
  };
  // ventana de la virtud encontrada
  const origOverlay = Gm.modeOverlay;
  Gm.modeOverlay = function (c, state) {
    if (state !== 'virtue') return origOverlay.call(this, c, state);
    const w = AR.WEAPONS.find((x) => x.id === this.virtueId), P_ = AR.PASSIONS.find((x) => x.virtue === w.id);
    c.globalAlpha = Math.min(1, this.vT / 0.4);
    c.fillStyle = 'rgba(0,0,0,0.65)'; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(8,4,10,0.92)'; c.fillRect(60, 34, 360, 200);
    c.strokeStyle = '#7a5a26'; c.lineWidth = 0.7; c.strokeRect(60.5, 34.5, 359, 199);
    text(c, L('Has encontrado una virtud', 'You have found a virtue'), W / 2, 54, 8, '#9a8a70', 'center', F, false);
    c.save(); c.translate(W / 2, 84); c.scale(2, 2);
    const fake = { t: this.t, face: 1, blade: w.blade, flameBlade: w.id === 'humildad' };
    A.extraWeapon(c, w.art, -10, 0, -0.5, fake, Math.cos(-0.5), Math.sin(-0.5), -Math.sin(-0.5), Math.cos(-0.5));
    c.restore();
    text(c, tx(w.name), W / 2, 112, 14, '#f0cc5a', 'center', FT);
    text(c, L('Arma contra la ', 'Weapon against ') + tx(P_.name), W / 2, 126, 8, P_.color, 'center', F, false);
    let yy = 140;
    wrap(c, L('Pasiva: ', 'Passive: ') + tx(w.desc), 330, 8).forEach((l) => { text(c, l, W / 2, yy, 8, '#e0d0b0', 'center', F, false); yy += 10; });
    yy += 2;
    wrap(c, L('↓ + Q · ', '↓ + Q · ') + tx(w.power.name) + ': ' + tx(w.power.desc), 330, 8).forEach((l) => { text(c, l, W / 2, yy, 8, '#f0cc5a', 'center', F, false); yy += 10; });
    yy += 4;
    wrap(c, tx(w.lesson), 330, 7.5).forEach((l) => { text(c, l, W / 2, yy, 7.5, '#c8b088', 'center', F, false); yy += 9.5; });
    text(c, L('Cambia de virtud con E / Tab', 'Switch virtues with E / Tab'), W / 2, 226, 6.5, '#8a7a68', 'center', F, false);
    c.globalAlpha = 1;
  };
  const origMode = Gm.modeUpdate;
  Gm.modeUpdate = function (state, dt) {
    if (state === 'virtue') {
      this.vT += dt;
      this.updateParts(dt);
      if (this.vT > 1 && (G.Input.ok() || G.Input.cancel())) { G.Input.clear(); this.state = 'play'; }
      return;
    }
    return origMode.call(this, state, dt);
  };
})();
