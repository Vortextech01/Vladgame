/* LA ESCALERA DIVINA — la Cruz de la Misericordia (punto de regreso antes de la Vanagloria)
   y el final: la subida por la escalera al cielo */
'use strict';
(function () {
  const G = window.G, A = G.Art, T = 16, W = G.W, H = G.H, S = 3;
  const AR = G.Arcade, Gm = G.Game;
  const L = (es, en) => G.L(es, en);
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
  function para(c, s, x, y, maxW, size, col, lh, align, font, shadow) {
    const lines = wrap(c, s, maxW, size, font);
    lines.forEach((l, i) => text(c, l, x, y + i * lh, size, col, align || 'left', font || F, shadow === undefined ? false : shadow));
    return y + lines.length * lh;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (u) => u * u * (3 - 2 * u);
  function mix(c1, c2, k) {
    const a = [1, 3, 5].map((i) => parseInt(c1.slice(i, i + 2), 16)), b = [1, 3, 5].map((i) => parseInt(c2.slice(i, i + 2), 16));
    return 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',') + ')';
  }
  const MERCY_RUNG = AR.PASSIONS.findIndex((P_) => P_.id === 'vanagloria');
  const CLIMACUS = Object.assign({}, A.SPECS.priest, { halo: true, hair: '#e0dcd4' });

  // ---------- La mano de Dios (como en los iconos: sale de una nube y bendice) ----------
  A.handOfGod = function (c, x, y, alpha, t) {
    c.save(); c.globalAlpha = alpha; c.translate(x, y); c.scale(1.5, 1.5);
    const g = c.createLinearGradient(0, 0, 0, 90);
    g.addColorStop(0, 'rgba(255,236,170,0.3)'); g.addColorStop(1, 'rgba(255,236,170,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(-8, 4); c.lineTo(8, 4); c.lineTo(34, 90); c.lineTo(-34, 90); c.closePath(); c.fill();
    for (const [dx, dy, r] of [[-16, -24, 11], [0, -29, 13], [16, -24, 11], [-8, -17, 9], [9, -17, 9], [-26, -20, 7], [26, -20, 7]]) {
      c.fillStyle = '#e8dcc8'; c.beginPath(); c.arc(dx, dy, r, 0, 6.283); c.fill();
      c.fillStyle = '#fff8e8'; c.beginPath(); c.arc(dx - 2, dy - 2, r * 0.7, 0, 6.283); c.fill();
    }
    c.fillStyle = '#d8aa48'; c.fillRect(-5, -16, 10, 12);
    c.fillStyle = '#a02030'; c.fillRect(-5, -7, 10, 2);
    // contorno oscuro para que la mano se lea sobre la luz
    c.strokeStyle = '#6a3a24'; c.lineCap = 'round';
    c.lineWidth = 4.2; c.beginPath(); c.moveTo(-2, 5); c.lineTo(-2.5, 14); c.stroke();
    c.beginPath(); c.moveTo(1, 5); c.lineTo(1, 13); c.stroke();
    c.fillStyle = '#6a3a24'; c.beginPath(); c.ellipse(0, 1, 6.6, 7.1, 0, 0, 6.283); c.fill();
    c.fillStyle = '#d8a880'; c.beginPath(); c.ellipse(0, 1, 5.5, 6, 0, 0, 6.283); c.fill();
    c.strokeStyle = '#d8a880'; c.lineCap = 'round';
    c.lineWidth = 2.4; c.beginPath(); c.moveTo(-2, 5); c.lineTo(-2.5, 14); c.stroke();
    c.beginPath(); c.moveTo(1, 5); c.lineTo(1, 13); c.stroke();
    c.lineWidth = 2.2; c.beginPath(); c.moveTo(3.5, 5); c.quadraticCurveTo(5, 9, 2.5, 9); c.stroke();
    c.beginPath(); c.moveTo(-4.5, 2); c.quadraticCurveTo(-5, 7, -1, 8); c.stroke();
    c.restore();
  };

  // ---------- La Cruz de la Misericordia ----------
  Gm.mercyCross = function () {
    const cp = (this.cps || [])[0];
    return { x: (cp ? cp.x : 88) + 34, y: AR.FB * T };
  };
  const SCENE = [
    { who: 1, es: 'Hijo, has subido muy alto. Pocos llegan hasta aquí.', en: 'My son, you have climbed very high. Few ever reach this place.' },
    { who: 1, es: 'Las dos últimas pasiones son las más sutiles: no atacan tu cuerpo, sino tu corazón. Atacan incluso a los que ya vencieron a todas las demás.', en: 'The last two passions are the most subtle: they do not attack your body but your heart. They strike even those who have overcome all the others.' },
    { who: 1, es: 'Pero no subes solo. «Siete veces cae el justo, y vuelve a levantarse» (Proverbios 24:16).', en: 'But you do not climb alone. "For a just man falleth seven times, and riseth up again" (Proverbs 24:16).' },
    { who: 0, hand: true, es: '«La diestra del Señor hace proezas» (Salmo 118:16).', en: '"The right hand of the Lord doeth valiantly" (Psalm 118:16).' },
    { who: 1, es: 'Esta es ahora tu Cruz de la Misericordia. Has caminado demasiado lejos para volver atrás: si caes, la mano de Dios te levantará aquí para que termines la misión que te encomendó.', en: 'This is now your Cross of Mercy. You have walked too far to turn back: if you fall, the hand of God will raise you up here so you can finish the mission He entrusted to you.' },
    { who: 1, es: 'Sube. Él te espera en lo alto de la escalera.', en: 'Climb. He awaits you at the top of the ladder.' },
  ];

  const origLoaded = Gm.onRoomLoaded;
  Gm.onRoomLoaded = function (room) {
    origLoaded.call(this, room);
    this.mercyScene = null;
    if (this.run && room.def.rung === MERCY_RUNG && room.def.part === 0 && !this.run.mercy) {
      this.mercyPending = true;
      this.mercyLore = this.lorePending; this.lorePending = null;
    } else this.mercyPending = false;
  };
  const origUpdate = Gm.arcadeUpdate;
  Gm.arcadeUpdate = function (dt) {
    if (this.mercyPending && !this.trans && this.state === 'play') {
      this.mercyPending = false;
      this.mercyScene = { t: 0, line: 0, lt: 0, handT: -1, touched: false };
      this.state = 'mercy';
      G.Input.clear();
      return;
    }
    origUpdate.call(this, dt);
    if (this.monkLeave != null) { this.monkLeave += dt; if (this.monkLeave > 3) this.monkLeave = null; }
    if (this.raiseT > 0) {
      this.raiseT -= dt;
      const p = this.player;
      if (Math.random() < 0.6) this.part({ x: p.x + G.rand(-10, 10), y: p.y - G.rand(0, 40), vx: 0, vy: G.rand(-50, -20), life: 1, col: '#fff0c0', sz: 1, glow: true });
    }
  };
  function endScene(g) {
    const r = g.run, cr = g.mercyCross(), p = g.player;
    r.mercy = { inv: r.inv.slice(), weapon: r.weapon };
    g.mercyScene = null;
    g.monkLeave = 0;
    for (const cp of g.cps || []) cp.lit = true;
    p.lastSafe = { x: cr.x + 14, y: cr.y };
    p.hp = p.maxHp; p.flasks = g.save.flasksMax;
    g.state = 'play';
    g.lorePending = g.mercyLore; g.mercyLore = null;
    G.Audio.sfx('altar');
    g.toast(L('Cruz de la Misericordia: si caes, Dios te levantará aquí.', 'Cross of Mercy: if you fall, God will raise you up here.'));
  }
  const origMode = Gm.modeUpdate;
  Gm.modeUpdate = function (state, dt) {
    const I = G.Input;
    if (state === 'mercy') {
      const m = this.mercyScene;
      m.t += dt; m.lt += dt;
      this.updateParts(dt);
      const ln = SCENE[m.line];
      if (ln.hand && m.handT < 0) { m.handT = 0; G.Audio.sfx('prayer'); }
      if (m.handT >= 0) {
        m.handT += dt;
        if (m.handT > 1.6 && !m.touched) {
          m.touched = true; this.flashT = 0.2; this.shake = 4; G.Audio.sfx('thunder');
          const cr = this.mercyCross();
          for (let k = 0; k < 30; k++) this.part({ x: cr.x, y: cr.y - 20, vx: G.rand(-90, 90), vy: G.rand(-120, 10), life: 1.2, col: '#ffe8a0', sz: 1, glow: true });
        }
      }
      const ready = m.lt > 0.8 && (!ln.hand || m.handT > 2);
      if (ready && (I.ok() || I.cancel())) {
        I.clear(); G.Audio.sfx('select');
        if (m.line < SCENE.length - 1) { m.line++; m.lt = 0; } else endScene(this);
      }
      return;
    }
    if (state === 'ascent') {
      this.aT += dt;
      if (this.aT > 3 && I.cancel()) this.aT = Math.max(this.aT, 15.5);
      if (this.aT > 17 && I.ok()) { I.clear(); this.ascended = true; this.finishRun(); this.ascended = false; }
      return;
    }
    return origMode.call(this, state, dt);
  };

  // dibujo de la cruz, el monje y la mano en el mundo
  const origRender = Gm.arcadeRender;
  Gm.arcadeRender = function (c) {
    origRender.call(this, c);
    const room = this.room, r = this.run;
    if (!r || room.def.rung !== MERCY_RUNG || room.def.part !== 0) return;
    const cr = this.mercyCross(), m = this.mercyScene;
    const gold = r.mercy || (m && m.touched);
    // cruz de la misericordia
    c.fillStyle = '#2a2018'; c.fillRect(cr.x - 10, cr.y - 4, 20, 4);
    A.bigCross(c, cr.x, cr.y - 26, 2.1, 'rgba(10,6,8,0.9)');
    A.bigCross(c, cr.x, cr.y - 27, 2, gold ? '#f4d468' : '#5a4a3a');
    if (gold) { c.globalAlpha = 0.35 + 0.15 * Math.sin(this.t * 2); A.bigCross(c, cr.x, cr.y - 27, 2.4, '#fff4c0'); c.globalAlpha = 1; }
    // San Juan Clímaco
    const showMonk = m || this.monkLeave != null;
    if (showMonk) {
      const k = this.monkLeave != null ? this.monkLeave / 3 : 0;
      const pose = { t: this.t, arm: -0.2, arm2: 1.3, wAng: 0, bob: Math.sin(this.t * 1.5) > 0.7 ? 1 : 0 };
      A.drawEntity(c, CLIMACUS, cr.x + 34, cr.y - k * 60, -1, pose, { alpha: 1 - k });
    }
    // la mano de Dios
    if (m && m.handT >= 0) {
      const u = clamp(m.handT / 1.6, 0, 1), y = this.cam.y - 40 + (cr.y - 86 - (this.cam.y - 40)) * ease(u);
      A.handOfGod(c, cr.x, y, Math.min(1, m.handT * 2), this.t);
    }
  };
  const origLights = Gm.extraLights;
  Gm.extraLights = function (lights) {
    origLights.call(this, lights);
    const r = this.run, room = this.room;
    if (!r || room.def.rung !== MERCY_RUNG || room.def.part !== 0) return;
    const cr = this.mercyCross(), m = this.mercyScene;
    if (r.mercy || (m && m.touched)) lights.push({ x: cr.x, y: cr.y - 30, r: 110, col: 'rgba(255,225,150,0.45)' });
    if (m && m.handT >= 0) lights.push({ x: cr.x, y: cr.y - 40, r: 90, col: 'rgba(255,240,200,0.22)' });
    if (m || this.monkLeave != null) lights.push({ x: cr.x + 34, y: cr.y - 30, r: 60, col: 'rgba(255,230,180,0.3)' });
  };
  const origOverlay = Gm.modeOverlay;
  Gm.modeOverlay = function (c, state) {
    if (state !== 'mercy') return origOverlay.call(this, c, state);
    const m = this.mercyScene, ln = SCENE[m.line];
    if (ln.hand && m.handT < 2) return;
    const a = Math.min(1, m.lt / 0.3);
    c.globalAlpha = a;
    c.fillStyle = 'rgba(8,4,10,0.9)'; c.fillRect(30, 188, W - 60, 70);
    c.strokeStyle = '#7a5a26'; c.lineWidth = 0.7; c.strokeRect(30.5, 188.5, W - 61, 69);
    text(c, ln.who ? L('San Juan Clímaco', 'Saint John Climacus') : L('La diestra del Señor', 'The right hand of the Lord'), 42, 202, 10, '#f0cc5a', 'left', FT);
    para(c, L(ln.es, ln.en), 42, 216, W - 84, 8.6, '#e8dcc0', 10.6);
    if (m.lt > 0.8) { c.globalAlpha = a * (0.5 + 0.5 * Math.sin(m.lt * 5)); text(c, '▼', W - 44, 252, 8, '#f0cc5a', 'center', F, false); }
    c.globalAlpha = 1;
  };

  // ---------- Al caer: la mano de Dios te levanta en la cruz ----------
  const origRespawn = Gm.respawn;
  Gm.respawn = function () {
    const r = this.run;
    if (!r || !r.mercy) return origRespawn.call(this);
    const keep = { time: r.time, mercy: r.mercy, ci: r.ci };
    this.startRun(keep.ci);
    AR.data.runs = Math.max(0, AR.data.runs - 1); AR.store();
    const nr = this.run;
    nr.time = keep.time; nr.mercy = keep.mercy; nr.inv = keep.mercy.inv.slice();
    this.equip(keep.mercy.weapon);
    this.loadRoom('r' + MERCY_RUNG + 'a', '1');
    this.lorePending = null; this.card = null; this.mercyPending = false;
    for (const cp of this.cps || []) cp.lit = true;
    const cr = this.mercyCross(), p = this.player;
    p.x = cr.x + 14; p.y = cr.y; p.lastSafe = { x: p.x, y: p.y }; p.inv = 1.5;
    this.updateCam(0, true);
    this.trans = { phase: 'in', t: 0, dur: 1.2 };
    this.raiseT = 2.2; this.flashT = 0.25;
    G.Audio.sfx('altar');
    this.toast(L('La mano de Dios te levanta. Sigue subiendo.', 'The hand of God raises you up. Keep climbing.'));
  };

  // ---------- El final: la subida por la escalera ----------
  const origFinish = Gm.finishRun;
  Gm.finishRun = function () {
    if (this.ascended) return origFinish.call(this);
    this.state = 'ascent'; this.aT = 0;
    G.Input.clear();
    G.Audio.music('victory');
  };
  const CAPS = [
    { a: 1.5, b: 5.5, big: true, es: 'Las ocho pasiones han caído.', en: 'The eight passions have fallen.' },
    { a: 5.5, b: 10.2, es: 'Lo que el demonio corrompió, Dios lo devolvió a su bondad: el pan, el amor, los bienes, la justicia, las lágrimas, el descanso, los talentos y la dignidad del hombre.', en: 'What the devil corrupted, God restored to its goodness: bread, love, possessions, justice, tears, rest, talents and the dignity of man.' },
    { a: 10.2, b: 15, es: '«Bien, buen siervo y fiel; sobre poco has sido fiel, sobre mucho te pondré; entra en el gozo de tu señor.» (Mateo 25:21)', en: '"Well done, thou good and faithful servant: thou hast been faithful over a few things, I will make thee ruler over many things: enter thou into the joy of thy lord." (Matthew 25:21)' },
  ];
  const LAD = { x0: 96, y0: 292, x1: 404, y1: 46 };
  const ladPt = (u) => ({ x: LAD.x0 + (LAD.x1 - LAD.x0) * u, y: LAD.y0 + (LAD.y1 - LAD.y0) * u });
  const origMR = Gm.modeRender;
  Gm.modeRender = function (state) {
    if (state !== 'ascent') return origMR.call(this, state);
    const c = this.ctx, t = this.aT;
    c.setTransform(S, 0, 0, S, 0, 0);
    const u = ease(clamp((t - 1.2) / 12, 0, 1));
    // cielo que amanece
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, mix('#1c1030', '#ffe0a0', u)); sky.addColorStop(0.6, mix('#3a1a34', '#fff0d0', u)); sky.addColorStop(1, mix('#2a1420', '#fff8e8', u));
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    // gloria en lo alto
    c.globalAlpha = 0.4 + 0.6 * u;
    c.drawImage(this.glowSprite('rgb(255,230,160)'), LAD.x1 - 90 - u * 40, LAD.y1 - 100 - u * 40, 180 + u * 80, 180 + u * 80);
    c.globalAlpha = 1;
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * 6.283 + t * 0.05;
      c.globalAlpha = 0.08 + 0.12 * u; c.fillStyle = '#fff4c8';
      c.beginPath(); c.moveTo(LAD.x1, LAD.y1 - 20); c.lineTo(LAD.x1 + Math.cos(a) * 600, LAD.y1 - 20 + Math.sin(a) * 600); c.lineTo(LAD.x1 + Math.cos(a + 0.12) * 600, LAD.y1 - 20 + Math.sin(a + 0.12) * 600); c.closePath(); c.fill();
    }
    c.globalAlpha = 1;
    // nubes
    for (let i = 0; i < 7; i++) {
      const x = ((i * 83 + t * 6) % (W + 80)) - 40, y = 150 + (i % 3) * 22;
      c.fillStyle = mix('#3a2a40', '#fff8f0', u); c.globalAlpha = 0.5;
      c.beginPath(); c.ellipse(x, y, 34, 8, 0, 0, 6.283); c.fill();
    }
    c.globalAlpha = 1;
    // la tierra se purifica: las ocho zonas de las pasiones
    for (let i = 0; i < 8; i++) {
      const P_ = AR.PASSIONS[i], k = clamp((u - i / 9) * 6, 0, 1);
      const x0 = i * (W / 8);
      c.fillStyle = mix(mix(P_.color, '#000000', 0.6), '#7aa860', k);
      c.beginPath(); c.moveTo(x0 - 4, H); c.quadraticCurveTo(x0 + W / 16, 236 - (i % 2) * 8, x0 + W / 8 + 4, H); c.fill();
      if (k > 0.5) for (let j = 0; j < 4; j++) { c.fillStyle = '#ffffff'; c.globalAlpha = (k - 0.5) * 2; c.fillRect(x0 + 8 + j * 13, 256 - (j % 2) * 4, 2, 2); c.fillStyle = '#5a8a40'; c.fillRect(x0 + 8.5 + j * 13, 258 - (j % 2) * 4, 1, 4); c.globalAlpha = 1; }
    }
    // la escalera
    const dx = LAD.x1 - LAD.x0, dy = LAD.y1 - LAD.y0, len = Math.hypot(dx, dy), nx = -dy / len * 9, ny = dx / len * 9;
    c.strokeStyle = '#c89838'; c.lineWidth = 2;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(LAD.x0 + nx * s, LAD.y0 + ny * s); c.lineTo(LAD.x1 + nx * s, LAD.y1 + ny * s); c.stroke(); }
    for (let i = 0; i <= 30; i++) {
      const q = ladPt(i / 30);
      c.strokeStyle = '#a88030'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(q.x - nx, q.y - ny); c.lineTo(q.x + nx, q.y + ny); c.stroke();
    }
    // los ocho peldaños de las virtudes
    AR.PASSIONS.forEach((P_, i) => {
      const ui = (i + 1) / 9, q = ladPt(ui), lit = u >= ui - 0.02;
      const w = AR.WEAPONS.find((x) => x.id === P_.virtue);
      c.strokeStyle = lit ? '#fff0a0' : '#6a5020'; c.lineWidth = lit ? 2.4 : 1.6;
      c.beginPath(); c.moveTo(q.x - nx * 1.3, q.y - ny * 1.3); c.lineTo(q.x + nx * 1.3, q.y + ny * 1.3); c.stroke();
      if (lit) {
        c.globalAlpha = Math.min(1, (u - ui + 0.02) * 12);
        text(c, G.lang === 'en' ? w.name[1].split(' · ')[1] : w.name[0].split(' · ')[1], q.x + 16, q.y + 4, 7.5, '#5a3a10', 'left', FT, false);
        c.globalAlpha = 1;
      }
    });
    // los demonios caen de la escalera, como en el icono
    if (t < 6) {
      for (let i = 0; i < 8; i++) {
        const q = ladPt((i + 1) / 9), ft = Math.max(0, t - i * 0.2);
        const x = q.x + (i % 2 ? 1 : -1) * ft * 18, y = q.y + 60 * ft * ft;
        if (y < H + 20) A.imp(c, x, y, i % 2 ? 1 : -1, t + i, '#14080e');
      }
    }
    // ángeles que reciben al guerrero
    if (u > 0.5) {
      const al = Math.min(1, (u - 0.5) * 3);
      const pose = (k) => ({ t: t + k, arm: -0.6, arm2: 0.4, wAng: 0.2, bob: Math.sin(t * 2 + k) > 0.6 ? 1 : 0, capeExt: 0.3 });
      A.drawEntity(c, A.SPECS.michael, LAD.x1 + 34, LAD.y1 + 10 + Math.sin(t * 1.5) * 2, -1, pose(0), { scale: 0.8, alpha: al });
      A.drawEntity(c, A.SPECS.michael, LAD.x1 - 52, LAD.y1 - 6 + Math.sin(t * 1.5 + 1) * 2, 1, pose(2), { scale: 0.7, alpha: al * 0.9 });
    }
    // la cruz en lo alto
    A.bigCross(c, LAD.x1 + 4, LAD.y1 - 22, 2.6, '#c89838');
    A.bigCross(c, LAD.x1 + 4, LAD.y1 - 23, 2.4, '#fff4c0');
    // el guerrero sube
    const q = ladPt(u * 0.97), ch = this.run.char;
    const climb = { t, arm: -1.2 + Math.sin(t * 6) * 0.4, arm2: -1.0 - Math.sin(t * 6) * 0.4, wAng: -0.4, bob: Math.sin(t * 6) > 0 ? 1 : 0, capeExt: 0.4, walk: t * 3 };
    A.drawEntity(c, A.SPECS[ch.spec], q.x, q.y + 4, 1, climb, { scale: 1.1 });
    // textos
    for (const cp of CAPS) {
      if (t < cp.a || t > cp.b) continue;
      const k = Math.min(1, (t - cp.a) / 0.6, (cp.b - t) / 0.6);
      c.globalAlpha = k;
      const lines = cp.big ? 1 : wrap(c, L(cp.es, cp.en), 218, 8.4).length;
      c.fillStyle = 'rgba(20,10,20,0.55)'; c.fillRect(14, 14, 236, cp.big ? 34 : 14 + lines * 10.4);
      if (cp.big) text(c, L(cp.es, cp.en), 24, 37, 15, '#ffe8a8', 'left', FT);
      else para(c, L(cp.es, cp.en), 24, 28, 218, 8.4, '#fff4dc', 10.4, 'left', F, true);
      c.globalAlpha = 1;
    }
    if (t > 15) {
      const k = Math.min(1, (t - 15) / 1.2);
      c.globalAlpha = k * 0.9; c.fillStyle = '#fff8ea'; c.fillRect(0, 0, W, H);
      c.globalAlpha = k;
      A.bigCross(c, W / 2, 62, 3.4, '#d8aa48');
      text(c, L('Has subido la Escalera', 'You have climbed the Ladder'), W / 2, 122, 24, '#5a3a10', 'center', FT, false);
      para(c, L('«Y ahora permanecen la fe, la esperanza y el amor, estos tres; pero el mayor de ellos es el amor.» (1 Corintios 13:13)', '"And now abideth faith, hope, charity, these three; but the greatest of these is charity." (1 Corinthians 13:13)'), W / 2, 146, 360, 9, '#4a3018', 11, 'center');
      text(c, L('El último peldaño de San Juan Clímaco es el amor.', 'The last rung of Saint John Climacus is love.'), W / 2, 184, 8, '#7a5a30', 'center', F, false);
      if (t > 17) { c.globalAlpha = k * (0.6 + 0.4 * Math.sin(t * 4)); text(c, L('Pulsa ENTER o SALTAR para continuar', 'Press ENTER or JUMP to continue'), W / 2, 236, 8, '#7a5a30', 'center', F, false); }
      c.globalAlpha = 1;
    }
    if (t < 1.2) { c.globalAlpha = 1 - t / 1.2; c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    return true;
  };
})();
