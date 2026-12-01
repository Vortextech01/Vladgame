/* LA ESCALERA DIVINA — poderes de cada virtud (Q), presentación de cada pasión,
   códice de las ocho pasiones y parada más justa en las lámparas */
'use strict';
(function () {
  const G = window.G, A = G.Art, W = G.W, H = G.H, S = 3;
  const AR = G.Arcade, Gm = G.Game;
  const L = (es, en) => G.L(es, en);
  const tx = (pair) => (G.lang === 'en' ? pair[1] : pair[0]);
  const F = '"EB Garamond", Georgia, "Times New Roman", serif';
  const FT = '"Pirata One", "UnifrakturMaguntia", Georgia, serif';
  function text(c, s, x, y, size, col, align, font, shadow) {
    c.font = `${size}px ${font || F}`; c.textAlign = align || 'left'; c.textBaseline = 'alphabetic';
    if (shadow !== false) { c.fillStyle = 'rgba(0,0,0,0.85)'; c.fillText(s, x + 0.6, y + 0.6); }
    c.fillStyle = col; c.fillText(s, x, y);
  }
  function wrap(c, s, maxW, size, font) {
    c.font = `${size}px ${font || F}`;
    const out = []; let cur = '';
    for (const w of s.split(' ')) { const t2 = cur ? cur + ' ' + w : w; if (c.measureText(t2).width > maxW && cur) { out.push(cur); cur = w; } else cur = t2; }
    if (cur) out.push(cur);
    return out;
  }
  function para(c, s, x, y, maxW, size, col, lh, align) {
    const lines = wrap(c, s, maxW, size);
    lines.forEach((l, i) => text(c, l, x, y + i * lh, size, col, align || 'left', F, false));
    return y + lines.length * lh;
  }
  function panel(c, x, y, w, h) {
    c.fillStyle = 'rgba(8,4,10,0.94)'; c.fillRect(x, y, w, h);
    c.strokeStyle = '#7a5a26'; c.lineWidth = 0.7; c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }
  AR.pname = (P) => tx(P.name) + (P.alias ? ' (' + tx(P.alias) + ')' : '');
  AR.data.seen = AR.data.seen || [];
  const weaponOf = (id) => AR.WEAPONS.find((w) => w.id === id);
  const passionVs = (w) => AR.PASSIONS.find((P_) => P_.id === w.vs);

  // ---------- Acciones con retraso (respetan la pausa) ----------
  Gm.later = function (t, fn) { (this.laterQ = this.laterQ || []).push({ t, fn }); };

  // ---------- Poderes de las virtudes (Q) ----------
  const origCast = Gm.castSpecial;
  Gm.castSpecial = function (kind, p) {
    if (kind === 'dragonlance') {
      // las lanzas de San Jorge salen con el reloj del juego (respetan la pausa)
      G.Audio.sfx('swing2');
      for (let i = 0; i < 3; i++) {
        this.later(i * 0.08, () => {
          this.projs.push(new G.Proj({ type: 'orbp', owner: 'player', x: p.x + p.face * 12, y: p.y - 18 + (i - 1) * 6, vx: p.face * 380, vy: 0, dmg: 22 + this.save.atk, w: 14, h: 6, r: 3, col: '#ffe6a0', life: 1.2, parryable: false }));
        });
      }
      return;
    }
    if (!kind || kind.slice(0, 2) !== 'v_') return origCast.call(this, kind, p);
    const atk = this.save.atk;
    const hitAll = (x, y, r, dmg, push) => {
      for (const e of this.enemies) {
        if (e.dead || Math.hypot(e.x - x, e.y - e.h / 2 - y) > r + e.w / 2) continue;
        const res = e.takeHit(dmg, x, { unblockable: true });
        this.onPlayerHit(e, res, { big: true });
        if (push && !e.passion) e.vx = Math.sign(e.x - x || 1) * push;
      }
    };
    switch (kind) {
      case 'v_templanza':
        G.Audio.sfx('slam'); this.shake = 6;
        for (const dir of [-1, 1]) this.projs.push(new G.Proj({ type: 'orbp', owner: 'player', x: p.x + dir * 10, y: p.y - 7, vx: dir * 270, vy: 0, dmg: 36 + atk * 1.5, w: 16, h: 14, r: 5, life: 1.2, parryable: false }));
        this.dust(p.x, p.y, 8);
        p.fastT = 6;
        this.toast(L('Ayuno: 6 s sin cansancio.', 'Fasting: 6 s without tiring.'));
        break;
      case 'v_castidad': {
        G.Audio.sfx('altar'); this.flashT = 0.08;
        this.ring(p.x, p.y - 16, '#ffffff'); this.ring(p.x, p.y - 16, '#ffe6f0');
        let n = 0;
        for (const pr of this.projs) if (pr.owner !== 'player' && Math.hypot(pr.x - p.x, pr.y - p.y + 16) < 170) { pr.life = 0; this.spark(pr.x, pr.y, '#ffffff', 5); n++; }
        p.wardT = 4; p.charmT = 0;
        hitAll(p.x, p.y - 16, 60, 60 + atk * 2);
        break;
      }
      case 'v_desprendimiento':
        G.Audio.sfx('coin');
        for (let i = -2; i <= 2; i++) {
          const a = i * 0.22 - 0.08;
          this.projs.push(new G.Proj({ type: 'orbp', owner: 'player', x: p.x + p.face * 8, y: p.y - 18, vx: Math.cos(a) * 320 * p.face, vy: Math.sin(a) * 320, dmg: 9 + atk * 0.45, w: 8, h: 8, r: 3, life: 1.1, parryable: false }));
        }
        break;
      case 'v_mansedumbre':
        G.Audio.sfx('heal');
        p.hp = Math.min(p.maxHp, p.hp + 35); this.healFx(p.x, p.y);
        this.ring(p.x, p.y - 16, '#fff0f0');
        hitAll(p.x, p.y - 16, 110, 40 + atk * 1.5, 260);
        p.inv = Math.max(p.inv, 1);
        break;
      case 'v_alegria':
        for (let i = 0; i < 3; i++) {
          this.later(i * 0.32, () => {
            if (this.state !== 'play' && this.state !== 'virtue') return;
            G.Audio.sfx('glint'); this.shake = Math.max(this.shake, 3);
            this.ring(p.x, p.y - 16, '#ffe080');
            hitAll(p.x, p.y - 16, 70 + i * 26, 32 + atk * 1.3);
            for (let k = 0; k < 10; k++) this.part({ x: p.x, y: p.y - 16, vx: Math.cos(k * 0.63) * 90, vy: Math.sin(k * 0.63) * 90, life: 0.6, col: '#ffe080', sz: 1, glow: true });
          });
        }
        break;
      case 'v_vigilancia': {
        G.Audio.sfx('thunder'); this.flashT = 0.06;
        const y = p.y - 18, len = 320;
        this.fx.push({ type: 'beam', x: p.x + p.face * 8, y, len: len * p.face, t: 0, dur: 0.45 });
        for (const e of this.enemies) {
          const d = (e.x - p.x) * p.face;
          if (e.dead || d < -6 || d > len + e.w / 2 || Math.abs(e.y - e.h / 2 - y) > e.h / 2 + 12) continue;
          const res = e.takeHit(95 + atk * 2.5, p.x, { unblockable: true });
          this.onPlayerHit(e, res, { big: true });
          this.spark(e.x, y, '#d8e8ff', 10);
        }
        break;
      }
      case 'v_modestia':
        G.Audio.sfx('dash');
        p.hiddenT = 3; p.inv = Math.max(p.inv, 3);
        for (let k = 0; k < 16; k++) this.part({ x: p.x + G.rand(-8, 8), y: p.y - G.rand(0, 30), vx: G.rand(-20, 20), vy: G.rand(-30, -5), life: 0.8, col: '#3a3440', sz: 2 });
        this.toast(L('En lo secreto: tu siguiente golpe hace daño cuádruple.', 'In secret: your next strike deals quadruple damage.'));
        break;
      case 'v_humildad': {
        G.Audio.sfx('thunder'); this.flashT = 0.1;
        const tg = this.enemies.filter((e) => !e.dead && Math.abs(e.x - p.x) < 300 && Math.abs(e.y - p.y) < 160).slice(0, 4);
        if (!tg.length) tg.push({ x: p.x + p.face * 60, y: p.y, fake: true });
        tg.forEach((e, i) => {
          for (let k = 0; k < 2; k++) {
            this.later(0.12 * i + 0.28 * k, () => {
              if (this.state !== 'play') return;
              this.fx.push({ type: 'pillar', x: e.x, y: e.y, t: 0, dur: 0.4 });
              this.shake = Math.max(this.shake, 4);
              if (e.fake || e.dead) return;
              const res = e.takeHit(48 + atk * 1.5, e.x - e.face * 4, { unblockable: true });
              this.onPlayerHit(e, res, { big: true });
              p.hp = Math.min(p.maxHp, p.hp + 3);
            });
          }
        });
        break;
      }
    }
  };

  // ---------- ↓ + Q: poder de la virtud equipada (Q sola: plegaria del santo) ----------
  const origSP = G.Player.prototype.startPrayer;
  G.Player.prototype.startPrayer = function () {
    const w = Gm.weapon && Gm.weapon();
    if (G.Input.down.down && w && w.power) {
      const keep = this.mods.prayer;
      this.mods.prayer = w.mods.prayer;
      try { return origSP.call(this); } finally { this.mods.prayer = keep; }
    }
    return origSP.call(this);
  };

  // ---------- Efectos que duran ----------
  const origPU = G.Player.prototype.update;
  G.Player.prototype.update = function (dt) {
    if (this.fastT > 0) { this.fastT -= dt; this.stam = 100; }
    if (this.hiddenT > 0) this.hiddenT -= dt;
    if (this.wardT > 0) this.wardT -= dt;
    // parada en las lámparas: si pulsaste un poco antes, la parada sigue «buscando» la lámpara
    if (this.state === 'parry' && (this.st < 0.3 || G.Input.pressed.parry) && Gm.orbParry && Gm.orbParry(this)) this.stam = Math.min(100, this.stam + 10);
    return origPU.call(this, dt);
  };
  const origPD = G.Player.prototype.draw;
  G.Player.prototype.draw = function (c) {
    if (!(this.hiddenT > 0)) return origPD.call(this, c);
    const de = A.drawEntity;
    A.drawEntity = function (cc, spec, x, y, f, pose, o) { o = Object.assign({}, o || {}); o.alpha = (o.alpha == null ? 1 : o.alpha) * 0.25; return de.call(this, cc, spec, x, y, f, pose, o); };
    try { origPD.call(this, c); } finally { A.drawEntity = de; }
  };
  const origTake = G.Enemy.prototype.takeHit;
  G.Enemy.prototype.takeHit = function (dmg, srcX, opt) {
    const p = Gm.player;
    if (opt && opt.melee && p && p.hiddenT > 0 && !this.dead) {
      dmg *= 4; p.hiddenT = 0; p.inv = Math.min(p.inv, 0.3);
      Gm.spark(this.x, this.y - this.h / 2, '#ffffff', 16);
    }
    return origTake.call(this, dmg, srcX, opt);
  };

  // ---------- Presentación de cada pasión ----------
  const origLoaded = Gm.onRoomLoaded;
  Gm.onRoomLoaded = function (room) {
    origLoaded.call(this, room);
    this.laterQ = [];
    if (this.card) { this.lorePending = this.card.P; this.card = null; }
  };
  const origUpdate = Gm.arcadeUpdate;
  Gm.arcadeUpdate = function (dt) {
    origUpdate.call(this, dt);
    const p = this.player;
    if (this.laterQ && this.laterQ.length) {
      for (const q of this.laterQ) { q.t -= dt; if (q.t <= 0 && !q.done) { q.done = true; q.fn(); } }
      this.laterQ = this.laterQ.filter((q) => !q.done);
    }
    if (p.wardT > 0) for (const pr of this.projs) if (pr.owner !== 'player' && pr.life > 0 && Math.hypot(pr.x - p.x, pr.y - p.y + 16) < 34) { pr.life = 0; this.spark(pr.x, pr.y, '#ffffff', 5); }
    if (this.lorePending && !this.trans && this.state === 'play') {
      this.loreP = this.lorePending; this.lorePending = null;
      this.state = 'lore'; this.loreT = 0;
      if (!AR.data.seen.includes(this.loreP.id)) { AR.data.seen.push(this.loreP.id); AR.store(); }
      G.Input.clear();
    }
  };
  const origRender = Gm.arcadeRender;
  Gm.arcadeRender = function (c) {
    origRender.call(this, c);
    const p = this.player;
    if (p.wardT > 0) {
      c.globalAlpha = Math.min(1, p.wardT) * (0.45 + Math.sin(this.t * 14) * 0.15);
      c.strokeStyle = '#ffffff'; c.lineWidth = 1.5;
      c.beginPath(); c.arc(p.x, p.y - 16, 30, 0, 6.283); c.stroke();
      c.globalAlpha = 1;
    }
    for (const f of this.fx) {
      const k = 1 - f.t / f.dur;
      if (f.type === 'beam') {
        c.globalAlpha = k;
        c.fillStyle = '#b0c8ff'; c.fillRect(Math.min(f.x, f.x + f.len), f.y - 5 * k, Math.abs(f.len), 10 * k);
        c.fillStyle = '#ffffff'; c.fillRect(Math.min(f.x, f.x + f.len), f.y - 2 * k, Math.abs(f.len), 4 * k);
        c.globalAlpha = 1;
      } else if (f.type === 'pillar') {
        c.globalAlpha = k;
        c.fillStyle = '#ffb040'; c.fillRect(f.x - 9 * k, f.y - 300, 18 * k, 300);
        c.fillStyle = '#fff0c0'; c.fillRect(f.x - 4 * k, f.y - 300, 8 * k, 300);
        c.globalAlpha = 1;
      }
    }
  };
  const origLights = Gm.extraLights;
  Gm.extraLights = function (lights) {
    origLights.call(this, lights);
    for (const f of this.fx) {
      if (f.type === 'beam') lights.push({ x: f.x + f.len / 2, y: f.y, r: 160, col: 'rgba(200,220,255,0.35)' });
      if (f.type === 'pillar') lights.push({ x: f.x, y: f.y - 30, r: 70, col: 'rgba(255,180,80,0.4)' });
    }
  };

  // ---------- HUD: qué hace tu arma ----------
  const origHUD = Gm.arcadeHUD;
  Gm.arcadeHUD = function (c) {
    origHUD.call(this, c);
    if (!this.run) return;
    const w = weaponOf(this.run.weapon);
    const pr = tx(this.run.char.trait).split(': ')[1] || '';
    text(c, 'Q: ' + pr + (w.power ? '   ·   ↓+Q: ' + tx(w.power.name) : ''), W - 10, 43, 6.5, '#8a7a68', 'right', F, false);
    if (w.vs) text(c, L('Fuerte contra ', 'Strong vs ') + tx(passionVs(w).name), W - 10, 51, 6.5, '#8a7a68', 'right', F, false);
  };

  // ---------- Ventana: presentación de la pasión ----------
  function drawLore(c, P_, x0, y0, wid, t, withDemon) {
    const i = AR.PASSIONS.indexOf(P_), wv = weaponOf(P_.virtue);
    text(c, L('Peldaño ', 'Rung ') + AR.ROMAN[i] + L(' de VIII', ' of VIII'), x0 + 14, y0 + 16, 7.5, '#9a8a70', 'left', F, false);
    text(c, AR.pname(P_), x0 + 14, y0 + 36, 19, P_.color, 'left', FT);
    text(c, P_.greek + '  ·  ' + tx(P_.name) + ', ' + tx(P_.title), x0 + 14, y0 + 48, 7.5, '#c8b088', 'left', F, false);
    const tw = withDemon ? wid - 172 : wid - 28;
    let y = para(c, tx(P_.corrupts), x0 + 14, y0 + 64, tw, 9.5, '#f0dcb0', 11.5);
    y = para(c, tx(P_.lore), x0 + 14, y + 6, tw, 8.8, '#d8ccb4', 10.8);
    c.strokeStyle = '#5a4a2a'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(x0 + 14, y + 2); c.lineTo(x0 + wid - 14, y + 2); c.stroke();
    text(c, L('Su remedio: ', 'Its remedy: ') + tx(wv.name), x0 + 14, y + 15, 9.5, wv.blade || '#f0cc5a', 'left', F, false);
    y = para(c, L('Pasiva: ', 'Passive: ') + tx(wv.desc), x0 + 14, y + 28, wid - 28, 8.3, '#c8b898', 10);
    para(c, '↓ + Q · ' + tx(wv.power.name) + ': ' + tx(wv.power.desc), x0 + 14, y + 1, wid - 28, 8.3, '#f0cc5a', 10);
    if (withDemon) {
      c.save(); c.translate(x0 + wid - 70, y0 + 140); const sc = Math.min(1.3, 82 / P_.h); c.scale(sc, sc);
      A.drawDemon(c, { passion: P_, t: 1.3 + (t || 0) * 0.6, st: 0.05, state: 'chase', face: -1, hp: 50, maxHp: 100, x: 0, y: 0, w: P_.w, h: P_.h, flash: 0, glint: 0, phase: 3, blocks: !!P_.blocks, hover: !!P_.hover });
      c.restore();
    }
  }
  const origOverlay = Gm.modeOverlay;
  Gm.modeOverlay = function (c, state) {
    if (state !== 'lore') return origOverlay.call(this, c, state);
    const a = Math.min(1, this.loreT / 0.35);
    c.globalAlpha = a;
    c.fillStyle = 'rgba(0,0,0,0.7)'; c.fillRect(0, 0, W, H);
    panel(c, 24, 10, W - 48, H - 20);
    drawLore(c, this.loreP, 24, 10, W - 48, this.t, true);
    if (this.loreT > 0.6) {
      c.globalAlpha = a * (0.6 + 0.4 * Math.sin(this.loreT * 4));
      text(c, this.isTouch ? L('Toca SALTAR para comenzar el ascenso', 'Tap JUMP to begin the ascent') : L('Pulsa ENTER o SALTAR para comenzar el ascenso', 'Press ENTER or JUMP to begin the ascent'), W / 2, H - 16, 7.5, '#f0cc5a', 'center', F, false);
    }
    c.globalAlpha = 1;
  };

  // ---------- Códice: las ocho pasiones ----------
  const origTitleOpts = Gm.titleOpts;
  Gm.titleOpts = function () {
    const o = origTitleOpts.call(this), i = o.findIndex((x) => x.id === 'rec');
    o.splice(i + 1, 0, { id: 'codex', label: L('Las Ocho Pasiones', 'The Eight Passions') });
    return o;
  };
  const origUT = Gm.updateTitle;
  Gm.updateTitle = function (dt) {
    const o = this.titleOpts()[this.menuIdx];
    if (o && o.id === 'codex' && G.Input.ok() && this.titleT > 0.3) {
      G.Audio.unlock(); G.Audio.sfx('select'); G.Input.clear();
      this.state = 'codex'; this.codexI = 0; this.vT = 0;
      return;
    }
    return origUT.call(this, dt);
  };
  const origMode = Gm.modeUpdate;
  Gm.modeUpdate = function (state, dt) {
    const I = G.Input;
    if (state === 'lore') {
      this.loreT += dt;
      this.updateParts(dt);
      if (this.loreT > 0.6 && (I.ok() || I.cancel())) { I.clear(); this.state = 'play'; G.Audio.sfx('select'); }
      return;
    }
    if (state === 'codex') {
      this.vT += dt;
      const n = AR.PASSIONS.length + 1;
      if (I.pressed.left) { this.codexI = (this.codexI + n - 1) % n; G.Audio.sfx('move'); }
      if (I.pressed.right || I.ok()) {
        if (I.ok() && this.codexI === n - 1) { this.state = 'title'; this.titleT = 0; I.clear(); return; }
        this.codexI = (this.codexI + 1) % n; G.Audio.sfx('move');
      }
      if (I.cancel()) { this.state = 'title'; this.titleT = 0; I.clear(); }
      return;
    }
    return origMode.call(this, state, dt);
  };
  function bg(t) {
    const b = Gm.bctx;
    b.setTransform(1, 0, 0, 1, 0, 0);
    Gm.drawBG(b, 'heaven', t * 10, 0, H);
    b.drawImage(Gm.vignette, 0, 0);
    Gm.ctx.drawImage(Gm.buf, 0, 0, W * S, H * S);
    Gm.ctx.setTransform(S, 0, 0, S, 0, 0);
  }
  const origMR = Gm.modeRender;
  Gm.modeRender = function (state) {
    if (state !== 'codex') return origMR.call(this, state);
    const c = this.ctx, n = AR.PASSIONS.length + 1;
    bg(this.vT);
    c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(0, 0, W, H);
    panel(c, 24, 10, W - 48, H - 32);
    if (this.codexI === 0) {
      text(c, L('Las Ocho Pasiones', 'The Eight Passions'), W / 2, 34, 18, '#e8dcc0', 'center', FT);
      let y = para(c, L(
        'La tradición ortodoxa (Evagrio Póntico, San Juan Casiano y San Juan Clímaco en «La Escalera de la Divina Ascensión») habla de ocho pasiones: pensamientos con los que el demonio, que no puede crear nada, corrompe lo bueno que Dios creó, hasta que nos domina como una adicción.',
        'The Orthodox tradition (Evagrius Ponticus, Saint John Cassian and Saint John Climacus in "The Ladder of Divine Ascent") speaks of eight passions: thoughts through which the devil, who cannot create anything, corrupts the good things God made until they rule us like an addiction.'),
      W / 2, 52, 400, 8.6, '#d8ccb4', 10.6, 'center');
      y = para(c, L(
        'En Occidente, San Gregorio Magno las resumió en siete «pecados capitales»: unió la vanagloria con la soberbia, juntó la tristeza con la acedia (la pereza) y añadió la envidia, que los Padres ven nacer de la soberbia y la vanagloria.',
        'In the West, Saint Gregory the Great condensed them into seven "deadly sins": he merged vainglory into pride, joined sorrow with acedia (sloth), and added envy, which the Fathers see as born of pride and vainglory.'),
      W / 2, y + 5, 400, 8.6, '#c8b898', 10.6, 'center');
      y += 8;
      AR.PASSIONS.forEach((P_, i) => {
        const col = i < 4 ? 0 : 1, row = i % 4, x = col ? W / 2 + 12 : 50, yy = y + 6 + row * 16;
        text(c, AR.ROMAN[i] + '. ' + AR.pname(P_), x, yy, 9.5, P_.color, 'left', FT, false);
        text(c, '→ ' + tx(weaponOf(P_.virtue).name).split(' · ')[1], x + 118, yy, 8.5, '#c8b898', 'left', F, false);
      });
    } else {
      drawLore(c, AR.PASSIONS[this.codexI - 1], 24, 10, W - 48, this.vT, true);
    }
    text(c, (this.codexI + 1) + ' / ' + n + '    ' + L('← → pasar página   ·   ESC volver', '← → turn page   ·   ESC back'), W / 2, H - 8, 7, '#a89878', 'center', F, false);
    return true;
  };
})();
