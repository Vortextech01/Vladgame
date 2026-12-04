// Super Bible Bros — objetos al estilo Smash.
// Caen del cielo durante el combate. Los consumibles se usan al tocarlos; los arrojadizos
// se recogen y se lanzan con el botón de agarre (arriba / abajo / adelante).
// Frecuencia en Reglas: No / Pocos / Normal / Muchos (H.settings.items).
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const { clamp, sign } = H;
  const FREQ = { off: null, low: [900, 1500, 2], mid: [480, 900, 3], high: [220, 460, 4] };
  H.ITEM_FREQ = ['off', 'low', 'mid', 'high'];
  H.itemFreqLabel = (k) => ({ off: H.L('No', 'Off'), low: H.L('Pocos', 'Low'), mid: H.L('Normal', 'Normal'), high: H.L('Muchos', 'High') }[k] || H.L('Normal', 'Normal'));

  const circ = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const rect = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const glowAt = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.globalAlpha = 1; };

  // ---------- dibujos (coordenadas del mundo, centrados en 0,0) ----------
  const DRAW = {
    miel(c) { // tarro de miel silvestre (la del Bautista)
      rect(c, -2.2, -2.2, 4.4, 4.6, '#d88a1a'); rect(c, -2.2, -2.2, 1.2, 4.6, '#f4b844'); rect(c, -1.6, -3.2, 3.2, 1.2, '#8a5a2a');
      rect(c, -2.6, -3.8, 5.2, 0.9, '#f0e0c0'); rect(c, -1.2, -0.6, 2.4, 1.6, '#fff0c0'); rect(c, -0.4, 1.8, 0.8, 1.2, '#f4b844');
    },
    prosfora(c) { // pan bendito con sello
      circ(c, 0, 0.6, 2.6, '#c88a4a'); circ(c, 0, -0.6, 2.3, '#e8b878'); circ(c, -0.7, -1.2, 0.8, '#f4d4a0');
      rect(c, -0.3, -1.9, 0.6, 2.6, '#8a5a2a'); rect(c, -1.3, -0.9, 2.6, 0.6, '#8a5a2a');
    },
    agua(c) { // frasco de agua bendita
      circ(c, 0, 0.8, 2.3, '#5ab8f0'); circ(c, -0.7, 0.2, 0.8, '#d8f4ff'); rect(c, -0.8, -3.2, 1.6, 2, '#a8d8f0'); rect(c, -1.1, -3.8, 2.2, 0.8, '#8a5a2a');
      rect(c, -0.2, 0, 0.4, 1.8, '#ffffff'); rect(c, -0.9, 0.7, 1.8, 0.4, '#ffffff');
    },
    piedra(c) { // piedra de honda (la de David)
      circ(c, 0, 0, 1.8, '#8a8478'); circ(c, -0.5, -0.5, 0.9, '#b8b2a4'); rect(c, 0.3, 0.5, 1, 0.5, '#5a564e');
    },
    ancla(c) { // el ancla de la esperanza (Hebreos 6:19)
      c.strokeStyle = '#3a4048'; c.lineWidth = 1.1; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, -3.6); c.lineTo(0, 3); c.stroke();
      c.beginPath(); c.moveTo(-2, -2); c.lineTo(2, -2); c.stroke();
      c.beginPath(); c.arc(0, 0.6, 3, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
      c.strokeStyle = '#8a94a0'; c.lineWidth = 0.4;
      c.beginPath(); c.moveTo(-0.3, -3.4); c.lineTo(-0.3, 2.6); c.stroke();
      c.lineWidth = 0.8; c.strokeStyle = '#5a606a'; c.beginPath(); c.arc(0, -4.4, 0.9, 0, TAU); c.stroke();
      c.lineCap = 'butt';
    },
    incensario(c, t) { // incensario con cadenas
      c.strokeStyle = '#c8a040'; c.lineWidth = 0.35; c.beginPath(); c.moveTo(-1.4, -0.6); c.lineTo(0, -4.6); c.lineTo(1.4, -0.6); c.stroke();
      circ(c, 0, 0.6, 1.9, '#c89a30'); rect(c, -1.9, -0.8, 3.8, 1, '#e8c050'); rect(c, -0.6, 2.2, 1.2, 0.9, '#8a6a20');
      rect(c, -0.2, -2.2, 0.4, 1.4, '#e8c050'); circ(c, 0, -2.4, 0.5, '#ffe080');
      for (let i = 0; i < 3; i++) { const k = ((t || 0) * 0.04 + i / 3) % 1; c.globalAlpha = 0.5 * (1 - k); circ(c, Math.sin(k * 6 + i) * 1.2, -3 - k * 6, 0.8 + k * 1.4, '#e8e4f0'); }
      c.globalAlpha = 1;
    },
    corona(c, t) { // corona de gloria
      glowAt(c, 0, 0, 6, 'rgba(255,240,160,0.9)', 0.4 + 0.2 * Math.sin((t || 0) * 0.15));
      c.fillStyle = '#f4c83a';
      c.beginPath(); c.moveTo(-3, 1.6); c.lineTo(-3, -1.4); c.lineTo(-1.5, 0); c.lineTo(0, -2.4); c.lineTo(1.5, 0); c.lineTo(3, -1.4); c.lineTo(3, 1.6); c.closePath(); c.fill();
      rect(c, -3, 0.8, 6, 0.8, '#c8901e'); circ(c, 0, 0.9, 0.5, '#d83030'); circ(c, -1.8, 1, 0.35, '#3a7ad8'); circ(c, 1.8, 1, 0.35, '#3a7ad8');
      rect(c, -0.2, -3.6, 0.4, 1.4, '#fff6c0'); rect(c, -0.6, -3.1, 1.2, 0.4, '#fff6c0');
    },
  };

  // ---------- tipos ----------
  // w: peso de aparición. use(f, M): consumible. throw: datos del lanzamiento.
  const healFx = (f, M, n, col) => {
    f.damage = Math.max(0, f.damage - n);
    M.fx.text(f.x, f.y - 22, '+' + n + '%', col, 4, 40);
    for (let i = 0; i < 10; i++) M.fx.add({ k: 'dot', x: f.x + H.rand(-5, 5), y: f.y - H.rand(0, 12), vx: 0, vy: -0.5, life: 30, max: 30, r: 0.9, c: col });
    H.Audio.sfx('harp');
  };
  const TYPES = {
    miel: { name: ['Miel silvestre', 'Wild honey'], w: 2, use(f, M) { healFx(f, M, 20, '#ffd060'); } },
    prosfora: { name: ['Prósfora', 'Prosphora'], w: 3, use(f, M) { healFx(f, M, 10, '#f4d4a0'); } },
    corona: {
      name: ['Corona de Gloria', 'Crown of Glory'], w: 1,
      use(f, M) { f.invinc = Math.max(f.invinc, 480); f.itemGlory = 480; M.fx.text(f.x, f.y - 24, H.L('¡CORONA DE GLORIA!', 'CROWN OF GLORY!'), '#ffe680', 5, 60); M.fx.ring(f.x, f.y - 7, '#fff2a0', 14); H.Audio.sfx('ultraReady'); },
    },
    incensario: {
      name: ['Incensario', 'Censer'], w: 2,
      use(f, M) { if (!f.itemIncense) f.dmgMul *= 1.35; f.itemIncense = 600; M.fx.text(f.x, f.y - 22, H.L('¡+FUERZA!', '+POWER!'), '#ffd080', 4, 50); H.Audio.sfx('light'); },
    },
    agua: {
      name: ['Agua bendita', 'Holy water'], w: 3,
      throw: { v: 4.2, up: 1.1, grav: 0.16, r: 3, hit: { d: 9, a: 50, bk: 28, kg: 88, fx: 'water' }, sfx: 'water', splash: '#8ad8ff' },
    },
    piedra: {
      name: ['Piedra de honda', 'Sling stone'], w: 3,
      throw: { v: 6.2, up: 0.5, grav: 0.07, r: 2.2, hit: { d: 7, a: 40, bk: 24, kg: 72, fx: 'hit' }, bounce: 0.45 },
    },
    ancla: {
      name: ['Ancla de la Esperanza', 'Anchor of Hope'], w: 1, heavy: true,
      throw: { v: 2.6, up: 1.6, grav: 0.2, r: 4, hit: { d: 17, a: 45, bk: 44, kg: 98, fx: 'hit' }, sfx: 'break', pierce: 1, shake: 5 },
    },
  };
  H.ITEMS = TYPES;
  H.ITEMSTAT = { used: 0, picked: 0, thrown: 0 };
  const POOL = [];
  for (const k in TYPES) for (let i = 0; i < TYPES[k].w; i++) POOL.push(k);

  // ---------- en el combate ----------
  function onPlat(M, x, y, vy) {
    for (const P of M.stage.plats) if (x > P.x1 && x < P.x2 && y >= P.y - 0.5 && y - vy <= P.y + 1) return P;
    return null;
  }
  function spawnItem(M) {
    const plats = M.stage.plats.filter((p) => p.x2 - p.x1 > 16);
    const main = plats.find((p) => !p.soft);
    const P = main && Math.random() < 0.6 ? main : H.pick(plats);
    const x = H.rand(P.x1 + 8, P.x2 - 8);
    M.items.push({ k: H.pick(POOL), x, y: Math.min(P.y - 80, -120), vx: 0, vy: 0, t: 0, life: 900, ground: null, sp: H.rand(0, 6) });
    M.fx.ring(x, P.y - 60, '#fff2c0', 3);
  }
  function drop(M, f, pop) {
    const it = f.item; if (!it) return;
    f.item = null;
    it.x = f.x; it.y = f.y - 8; it.vx = pop ? H.rand(-1, 1) : 0; it.vy = pop ? -2.2 : 0; it.ground = null; it.life = 600; it.t = 0; it.nopick = 30;
    M.items.push(it);
  }
  function throwItem(M, f) {
    const it = f.item, T = TYPES[it.k].throw;
    f.item = null;
    H.ITEMSTAT.thrown++;
    let vx = f.F * T.v, vy = -T.up;
    if (f.iy <= -0.5) { vx = f.F * 0.4; vy = -T.v * 1.15; }
    else if (f.iy >= 0.5 && !f.ground) { vx = f.F * 0.3; vy = T.v; }
    else if (Math.abs(f.ix) >= 0.5) f.F = sign(f.ix);
    if (Math.abs(f.ix) >= 0.5 && Math.abs(f.iy) < 0.5) vx = sign(f.ix) * T.v;
    const [hx, hy] = f.pts && f.pts.hF ? [f.x + f.pts.hF[0], f.y + f.pts.hF[1]] : [f.x + f.F * 4, f.y - 9];
    const k = it.k;
    H.shoot(f, M, {
      kind: 'item', x: hx, y: hy, vx, vy, r: T.r, life: 160, grav: T.grav, pierce: T.pierce || 0, bounce: T.bounce, softHit: false,
      hit: Object.assign({}, T.hit), reflect: true,
      drawFn(c, p) { c.save(); c.translate(p.x, p.y); c.rotate(p.t * 0.25 * (p.F || 1)); DRAW[k](c, p.t); c.restore(); },
      onHit(p, vic, M2) { if (T.shake) M2.shake(T.shake); },
      onDie(p, M2, silent) {
        if (silent) return;
        if (T.splash) { M2.fx.burst(p.x, p.y, T.splash, 1.1); for (let i = 0; i < 12; i++) M2.fx.add({ k: 'dot', x: p.x, y: p.y, vx: H.rand(-1.5, 1.5), vy: H.rand(-2.2, -0.4), life: 26, max: 26, r: 0.8, c: '#bfeaff', g: 0.12 }); }
        else M2.fx.spark(p.x, p.y, '#d8d0c0', 0.9);
        if (T.sfx) H.Audio.sfx(T.sfx);
      },
    });
    H.Audio.sfx('swing');
  }
  const ACT = ['idle', 'walk', 'run', 'dash', 'air', 'crouch', 'land', 'skid', 'jumpsquat'];

  function update(M) {
    const fq = FREQ[M.itemMode];
    if (!fq) return;
    if (M.itemT === undefined) M.itemT = H.irand(fq[0], fq[1]) * 0.5;
    const held = M.fighters.filter((f) => f.item).length;
    if (--M.itemT <= 0) { M.itemT = H.irand(fq[0], fq[1]); if (M.items.length + held < fq[2]) spawnItem(M); }
    // objetos sueltos
    for (const it of M.items) {
      it.t++;
      if (it.nopick) it.nopick--;
      if (!it.ground) {
        it.vy = Math.min(it.vy + 0.12, 3); it.x += it.vx; it.y += it.vy; it.vx *= 0.98;
        const P = it.vy >= 0 && onPlat(M, it.x, it.y, it.vy);
        if (P) { it.ground = P; it.y = P.y; it.vx = 0; it.vy = 0; M.fx.spark(it.x, it.y, '#e8dcc0', 0.4); }
        if (it.y > M.stage.blast.b) it.dead = true;
      } else if (--it.life <= 0) { it.dead = true; M.fx.spark(it.x, it.y - 2, '#fff', 0.6); }
    }
    // recoger
    for (const f of M.fighters) {
      if (!f.isAlive() || f.state === 'ko' || f.state === 'respawn') { if (f.item) f.item = null; continue; }
      if (f.item && (f.hitstun > 0 || f.state === 'grabbed' || f.state === 'ledge')) { drop(M, f, true); continue; }
      for (const it of M.items) {
        if (it.dead || it.nopick) continue;
        if (Math.abs(it.x - f.x) > 6 || it.y < f.y - 16 || it.y > f.y + 3) continue;
        const T = TYPES[it.k];
        if (T.use) { it.dead = true; H.ITEMSTAT.used++; T.use(f, M); M.fx.text(f.x, f.y - 30, H.T(T.name), '#fff2d0', 3, 40); }
        else if (!f.item && ACT.includes(f.state)) { it.dead = true; H.ITEMSTAT.picked++; f.item = it; H.Audio.sfx('coin'); }
      }
    }
    M.items = M.items.filter((it) => !it.dead);
    // efectos que duran
    for (const f of M.fighters) {
      if (f.itemIncense > 0 && --f.itemIncense === 0) f.dmgMul /= 1.35;
      if (f.itemGlory > 0) f.itemGlory--;
      if (f.item && TYPES[f.item.k].heavy && f.ground) f.vx *= 0.94;
    }
  }

  function draw(c, M) {
    for (const it of M.items) {
      if (it.ground && it.life < 120 && (it.life >> 3) % 2) continue;
      const bob = it.ground ? -3 - Math.sin(it.t * 0.08 + it.sp) * 0.6 : -3;
      glowAt(c, it.x, it.y + bob, 6, 'rgba(255,250,220,0.9)', 0.25);
      c.save(); c.translate(it.x, it.y + bob); DRAW[it.k](c, it.t); c.restore();
    }
    for (const f of M.fighters) {
      if (f.item && f.isAlive()) {
        const [x, y] = f.pts && f.pts.hF ? [f.x + f.pts.hF[0], f.y + f.pts.hF[1]] : [f.x + f.F * 4, f.y - 9];
        c.save(); c.translate(x, y - 1.5); c.scale(0.85, 0.85); DRAW[f.item.k](c, f.t); c.restore();
      }
      if (f.itemGlory > 0 && f.isAlive()) {
        const a = f.itemGlory < 90 ? 0.25 * ((f.itemGlory >> 3) % 2) : 0.3;
        glowAt(c, f.x, f.y - 8, 14, 'rgba(255,236,140,1)', a + 0.1 * Math.sin(f.t * 0.3));
        if (f.t % 4 === 0) M.fx.add({ k: 'dot', x: f.x + H.rand(-5, 5), y: f.y - H.rand(0, 15), vx: 0, vy: -0.4, life: 20, max: 20, r: 0.7, c: '#fff0a0' });
      }
      if (f.itemIncense > 0 && f.isAlive() && f.t % 6 === 0) M.fx.add({ k: 'dot', x: f.x + H.rand(-4, 4), y: f.y - H.rand(2, 14), vx: H.rand(-0.2, 0.2), vy: -0.35, life: 34, max: 34, r: 1.2, c: '#d8d0e8' });
    }
  }

  // ---------- enganches ----------
  const MP = H.Match.prototype;
  const oOrb = MP.updateOrb, oDraw = MP.drawOrb;
  MP.updateOrb = function () {
    if (!this.items) { this.items = []; this.itemMode = this.cfg.items || (this.training ? 'off' : H.settings.items || 'mid'); }
    oOrb.call(this);
    update(this);
  };
  MP.drawOrb = function (c) { if (this.items) draw(c, this); oDraw.call(this, c); };

  // la CPU va a por los objetos cercanos cuando no tiene a nadie encima
  if (H.CPU) {
    const oThink = H.CPU.prototype.think;
    H.CPU.prototype.think = function () {
      const raw = oThink.call(this);
      const f = this.f || this.me || this.fighter, M = this.M || (f && f.M);
      if (!f || !M || !M.items || !M.items.length || !f.ground || !raw) return raw;
      const e = M.enemies(f).reduce((d, o) => Math.min(d, Math.abs(o.x - f.x) + Math.abs(o.y - f.y)), 999);
      if (e < 28) return raw;
      let best = null, bd = 70;
      for (const it of M.items) { if (!it.ground || it.nopick || (f.item && !TYPES[it.k].use)) continue; const d = Math.abs(it.x - f.x) + Math.abs(it.y - f.y) * 1.5; if (d < bd) { bd = d; best = it; } }
      if (!best) return raw;
      raw.x = Math.abs(best.x - f.x) > 2 ? sign(best.x - f.x) : 0;
      if (best.y < f.y - 12 && Math.random() < 0.1) raw.b.jump = true;
      return raw;
    };
  }
  // agarre con un objeto en la mano = lanzarlo
  const FP = H.Fighter.prototype, oTick = FP.tickInput;
  FP.tickInput = function () {
    oTick.call(this);
    const M = this.M;
    if (!this.item || !M || !TYPES[this.item.k].throw) return;
    // la CPU lanza cuando tiene a alguien a tiro
    if (this.cpu && !this.pressed('grab')) {
      const e = M.enemies(this).sort((a, b) => Math.abs(a.x - this.x) - Math.abs(b.x - this.x))[0];
      if (e && Math.abs(e.x - this.x) < 70 && Math.abs(e.y - this.y) < 26 && Math.random() < 0.05 + this.cpu * 0.01) {
        this.F = sign(e.x - this.x) || this.F;
        this.buf.grab = 4;
      }
    }
    if (this.pressed('grab') && ACT.includes(this.state)) { this.use('grab'); throwItem(M, this); }
  };
})();
