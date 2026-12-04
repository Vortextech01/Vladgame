// Super Bible Bros — partículas, efectos y proyectiles.
(function () {
  'use strict';
  const TAU = Math.PI * 2;

  class FX {
    constructor() { this.list = []; this.texts = []; }
    add(p) { if (this.list.length < 700) this.list.push(p); return p; }
    spark(x, y, color, s) {
      s = s || 1;
      for (let i = 0; i < 4; i++) {
        const a = Math.random() * TAU, v = H.rand(0.3, 1.0) * s;
        this.add({ k: 'dot', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 14, max: 14, r: 0.5 * s, c: color });
      }
    }
    ember(x, y) { this.add({ k: 'dot', x, y, vx: H.rand(-0.2, 0.2), vy: -H.rand(0.2, 0.6), life: 24, max: 24, r: 0.55, c: H.pick(['#ffb040', '#ff7020', '#ffe080']), g: -0.01 }); }
    dust(x, y, dir, s) {
      s = s || 1;
      for (let i = 0; i < 5; i++) this.add({ k: 'puff', x: x + H.rand(-1.5, 1.5), y: y - 0.5, vx: dir * H.rand(0.2, 0.7) * s + H.rand(-0.25, 0.25), vy: -H.rand(0.05, 0.35), life: 22, max: 22, r: H.rand(1, 1.8) * s, c: '#d8d0c0' });
    }
    ring(x, y, color, r) { this.add({ k: 'ring', x, y, life: 16, max: 16, r: r || 5, c: color }); }
    burst(x, y, color, s) {
      s = s || 1;
      this.add({ k: 'ring', x, y, life: 20, max: 20, r: 9 * s, c: color });
      for (let i = 0; i < 14 * s; i++) {
        const a = Math.random() * TAU, v = H.rand(0.6, 2.2) * s;
        this.add({ k: 'dot', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 26, max: 26, r: H.rand(0.4, 0.9) * s, c: color });
      }
    }
    smoke(x, y) { this.add({ k: 'puff', x, y, vx: H.rand(-0.1, 0.1), vy: H.rand(-0.1, 0.05), life: 30, max: 30, r: H.rand(1.4, 2.4), c: '#b9b0a8' }); }
    text(x, y, str, color, size, life) { this.add({ k: 'text', x, y, vx: 0, vy: -0.25, life: life || 45, max: life || 45, str, c: color || '#fff', size: size || 5 }); }
    hitSpark(x, y, dmg, type) {
      const s = H.clamp(0.5 + dmg / 12, 0.6, 2.4);
      const col = { fire: '#ff8a2a', water: '#5ac8ff', light: '#fff3b0', dark: '#b06cff', slap: '#ff9ab0', big: '#fff8d8', poison: '#7cff7a', gold: '#ffd84a', ice: '#c8f0ff' }[type] || '#ffffff';
      this.add({ k: 'star', x, y, life: 10, max: 10, r: 4.5 * s, c: col, a: Math.random() * TAU });
      this.add({ k: 'ring', x, y, life: 12, max: 12, r: 6 * s, c: col });
      for (let i = 0; i < 6 + dmg * 0.6; i++) {
        const a = Math.random() * TAU, v = H.rand(0.8, 2.4) * s;
        this.add({ k: 'line', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 10, max: 10, c: col });
      }
      if (type === 'fire') for (let i = 0; i < 6; i++) this.ember(x + H.rand(-2, 2), y + H.rand(-2, 2));
      if (type === 'slap') this.text(x, y - 3, H.pick(['¡PLAF!', '¡ZAS!', '¡PAF!']), '#ffd0dc', 4 + s * 1.5, 34);
      if (type === 'water') for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + H.rand(-1.2, 1.2); this.add({ k: 'dot', x, y, vx: Math.cos(a) * 1.4, vy: Math.sin(a) * 1.4, life: 22, max: 22, r: 0.6, c: '#9fe0ff', g: 0.08 }); }
    }
    koBlast(x, y, ang, color) {
      this.add({ k: 'ko', x, y, ang, life: 70, max: 70, c: color });
      for (let i = 0; i < 40; i++) {
        const a = ang + H.rand(-0.5, 0.5), v = H.rand(2, 7);
        this.add({ k: 'dot', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 40, max: 40, r: H.rand(0.8, 2), c: H.pick([color, '#ffffff', '#ffe9a0']) });
      }
    }
    update() {
      const L = this.list;
      for (let i = L.length - 1; i >= 0; i--) {
        const p = L[i];
        if (p.vx !== undefined) { p.x += p.vx; p.y += p.vy; if (p.g) p.vy += p.g; if (p.k === 'line' || p.k === 'puff') { p.vx *= 0.9; p.vy *= 0.9; } }
        if (--p.life <= 0) L.splice(i, 1);
      }
    }
    draw(c, noText) {
      for (const p of this.list) {
        if (noText && p.k === 'text') continue;
        const k = p.life / p.max;
        c.globalAlpha = Math.min(1, k * 1.6);
        switch (p.k) {
          case 'dot': c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.r * (0.5 + k * 0.5), 0, TAU); c.fill(); break;
          case 'puff': c.globalAlpha = k * 0.55; c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.r * (1.6 - k * 0.6), 0, TAU); c.fill(); break;
          case 'ring': c.strokeStyle = p.c; c.lineWidth = 0.7 * k + 0.2; c.beginPath(); c.arc(p.x, p.y, p.r * (1.2 - k * 0.7), 0, TAU); c.stroke(); break;
          case 'line': c.strokeStyle = p.c; c.lineWidth = 0.45; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 2.5, p.y - p.vy * 2.5); c.stroke(); break;
          case 'star': {
            c.fillStyle = p.c;
            c.beginPath();
            const r = p.r * (0.6 + (1 - k) * 0.6);
            for (let i = 0; i < 16; i++) {
              const a = p.a + (i / 16) * TAU, rr = i % 2 ? r * 0.3 : r;
              c.lineTo(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr);
            }
            c.closePath(); c.fill();
            break;
          }
          case 'text':
            c.font = 'bold ' + p.size + 'px "Cinzel", Georgia, serif';
            c.textAlign = 'center';
            c.lineWidth = p.size * 0.18;
            c.strokeStyle = '#2a0a14';
            c.strokeText(p.str, p.x, p.y);
            c.fillStyle = p.c;
            c.fillText(p.str, p.x, p.y);
            break;
          case 'ko': {
            const L = 140 * (1 - k * 0.5), w = 26 * k;
            c.save();
            c.translate(p.x, p.y);
            c.rotate(p.ang + Math.PI);
            const g = c.createLinearGradient(0, 0, L, 0);
            g.addColorStop(0, '#ffffff');
            g.addColorStop(0.3, p.c);
            g.addColorStop(1, 'rgba(255,255,255,0)');
            c.fillStyle = g;
            c.beginPath(); c.moveTo(0, -w * 0.3); c.lineTo(L, -w); c.lineTo(L, w); c.lineTo(0, w * 0.3); c.closePath(); c.fill();
            c.restore();
            break;
          }
        }
      }
      c.globalAlpha = 1;
    }
  }
  // textos flotantes en alta resolución (toS: mundo → pantalla, z: px por unidad)
  FX.prototype.drawTexts = function (c, toS, z) {
    for (const p of this.list) {
      if (p.k !== 'text') continue;
      const k = p.life / p.max, [x, y] = toS(p.x, p.y), size = Math.round(p.size * z * 0.8);
      c.globalAlpha = Math.min(1, k * 1.6);
      c.font = 'bold ' + size + 'px "Cinzel", Georgia, serif';
      c.textAlign = 'center';
      c.lineJoin = 'round';
      c.lineWidth = Math.max(3, size * 0.16);
      c.strokeStyle = '#2a0a14';
      c.strokeText(p.str, x, y);
      c.fillStyle = p.c;
      c.fillText(p.str, x, y);
    }
    c.globalAlpha = 1;
  };
  H.FX = FX;

  // ---------- proyectiles ----------
  // o: {owner,x,y,vx,vy,r,life,hit:{d,a,bk,kg,fx},grav,solid,pierce,rehit,draw(c,p),update(p,M),onHit(p,v,M),reflect:true}
  class Proj {
    constructor(o) {
      Object.assign(this, { r: 2.5, life: 90, grav: 0, pierce: 0, rehit: 0, solid: true, reflect: true, t: 0, dead: false, hitLog: new Map() }, o);
      this.F = this.F || H.sign(this.vx) || 1;
    }
    tick(M) {
      this.t++;
      if (this.update) this.update(this, M);
      if (this.dead) return;
      this.vy += this.grav;
      this.x += this.vx; this.y += this.vy;
      if (this.solid) {
        for (const P of M.stage.plats) {
          if (P.soft && !this.softHit) continue;
          if (this.x > P.x1 && this.x < P.x2 && this.y + this.r * 0.5 > P.y && this.y < P.y + (P.depth || 2) && this.vy >= 0) {
            if (this.onGround) { this.onGround(this, P, M); }
            else if (this.bounce) { this.y = P.y - this.r * 0.5; this.vy = -Math.abs(this.vy) * this.bounce; this.bounces = (this.bounces || 0) + 1; if (this.bounces > 2) this.kill(M); }
            else this.kill(M);
            break;
          }
        }
      }
      const S = M.stage.blast;
      if (--this.life <= 0 || this.x < S.l || this.x > S.r || this.y > S.b || this.y < S.t) this.kill(M, true);
    }
    kill(M, silent) {
      if (this.dead) return;
      this.dead = true;
      if (this.onDie) this.onDie(this, M, silent);
      else if (!silent) M.fx.spark(this.x, this.y, this.color || '#fff', 0.8);
    }
    draw(c, M) {
      if (this.drawFn) { this.drawFn(c, this, M); return; }
      c.fillStyle = this.color || '#fff';
      c.beginPath(); c.arc(this.x, this.y, this.r, 0, TAU); c.fill();
    }
  }
  H.Proj = Proj;
})();
