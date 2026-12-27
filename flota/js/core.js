// Mar de Estrellas — utilidades, entrada y sonido.
(function () {
  'use strict';
  const G = (window.G = {});
  G.TAU = Math.PI * 2;
  G.rand = (a, b) => a + Math.random() * (b - a);
  G.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  G.lerp = (a, b, k) => a + (b - a) * k;
  G.wrap = (a) => { while (a > Math.PI) a -= G.TAU; while (a < -Math.PI) a += G.TAU; return a; };
  G.angTo = (from, to, max) => { const d = G.wrap(to - from); return from + G.clamp(d, -max, max); };
  G.dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  G.fmt = (n) => Math.round(n).toLocaleString('es-MX');
  G.mmss = (s) => { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  G.SHIPS_PER = 10; // cada nave dibujada representa diez

  // ---------- entrada ----------
  const keys = (G.keys = Object.create(null));
  const tapped = (G.tapped = Object.create(null));
  addEventListener('keydown', (e) => {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow') || (e.altKey && /^Digit/.test(e.code))) e.preventDefault();
    if (!keys[e.code]) tapped[e.code] = true;
    keys[e.code] = true;
    G.Audio && G.Audio.unlock();
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  G.tap = (code) => { const v = !!tapped[code]; return v; };
  G.endFrame = () => { for (const k in tapped) delete tapped[k]; G.mouse.clickL = G.mouse.clickR = G.mouse.relR = G.mouse.relL = G.mouse.dblL = false; G.mouse.wheel = 0; };
  const mouse = (G.mouse = { x: 0, y: 0, l: false, r: false, clickL: false, clickR: false, relR: false, relL: false, dblL: false, lastL: 0, wheel: 0, rx: 0, ry: 0 });
  G.bindMouse = (el) => {
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    el.addEventListener('pointerdown', (e) => {
      mouse.x = e.clientX; mouse.y = e.clientY;
      if (e.button === 0) { mouse.l = true; mouse.clickL = true; mouse.lx = e.clientX; mouse.ly = e.clientY; const t = performance.now(); if (t - mouse.lastL < 320) mouse.dblL = true; mouse.lastL = t; }
      if (e.button === 2) { mouse.r = true; mouse.clickR = true; mouse.rx = e.clientX; mouse.ry = e.clientY; }
      G.Audio && G.Audio.unlock();
    });
    addEventListener('pointerup', (e) => {
      if (e.button === 0 && mouse.l) { mouse.l = false; mouse.relL = true; }
      if (e.button === 2 && mouse.r) { mouse.r = false; mouse.relR = true; }
    });
    el.addEventListener('wheel', (e) => { mouse.wheel += e.deltaY; e.preventDefault(); }, { passive: false });
  };

  // ---------- sonido (Web Audio, sintetizado) ----------
  const A = (G.Audio = { ctx: null, on: true, last: {} });
  A.unlock = () => {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    try {
      A.ctx = new (window.AudioContext || window.webkitAudioContext)();
      A.master = A.ctx.createGain(); A.master.gain.value = 0.55; A.master.connect(A.ctx.destination);
      const len = A.ctx.sampleRate * 1.5, b = A.ctx.createBuffer(1, len, A.ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      A.noise = b;
      A.drone();
    } catch (e) { A.ctx = null; }
  };
  // limita cuántas veces por segundo suena cada efecto
  const can = (n, gap) => { const t = performance.now(); if (A.last[n] && t - A.last[n] < gap) return false; A.last[n] = t; return true; };
  A.sfx = (name, vol) => {
    if (!A.ctx || !A.on) return;
    const c = A.ctx, t = c.currentTime, v = vol === undefined ? 1 : vol;
    const env = (g, a, d, peak) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
    if (name === 'beam') {
      if (!can('beam', 70)) return;
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(1400 + Math.random() * 500, t); o.frequency.exponentialRampToValueAtTime(220, t + 0.18);
      env(g, 0.005, 0.18, 0.05 * v); o.connect(g).connect(A.master); o.start(t); o.stop(t + 0.25);
    } else if (name === 'boom') {
      if (!can('boom', 90)) return;
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = A.noise; f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(80, t + 0.8);
      env(g, 0.01, 0.8, 0.35 * v); s.connect(f).connect(g).connect(A.master); s.start(t, Math.random()); s.stop(t + 0.9);
    } else if (name === 'big') {
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = A.noise; f.type = 'lowpass'; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(40, t + 2.2);
      env(g, 0.02, 2.2, 0.9 * v); s.connect(f).connect(g).connect(A.master); s.start(t); s.stop(t + 2.4);
    } else if (name === 'cannon') {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'square';
      o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(30, t + 1.2);
      env(g, 0.01, 1.2, 0.4 * v); o.connect(g).connect(A.master); o.start(t); o.stop(t + 1.3);
      A.sfx('big', 0.6);
    } else if (name === 'charge') {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(900, t + 1.4);
      env(g, 0.3, 1.1, 0.12 * v); o.connect(g).connect(A.master); o.start(t); o.stop(t + 1.5);
    } else if (name === 'click' || name === 'order') {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle';
      o.frequency.setValueAtTime(name === 'order' ? 660 : 990, t); if (name === 'order') o.frequency.setValueAtTime(880, t + 0.07);
      env(g, 0.004, name === 'order' ? 0.16 : 0.06, 0.12); o.connect(g).connect(A.master); o.start(t); o.stop(t + 0.25);
    } else if (name === 'alarm') {
      if (!can('alarm', 2500)) return;
      for (let k = 0; k < 2; k++) { const o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = 520; g.gain.setValueAtTime(0.0001, t + k * 0.28); g.gain.exponentialRampToValueAtTime(0.06, t + k * 0.28 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + k * 0.28 + 0.2); o.connect(g).connect(A.master); o.start(t + k * 0.28); o.stop(t + k * 0.28 + 0.25); }
    }
  };
  // fondo: un acorde grave y lento (órgano espacial)
  A.drone = () => {
    const c = A.ctx, g = c.createGain(); g.gain.value = 0.035; g.connect(A.master);
    [55, 82.4, 110, 164.8].forEach((f, i) => {
      const o = c.createOscillator(); o.type = i % 2 ? 'sine' : 'triangle'; o.frequency.value = f;
      const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.05 + i * 0.03; lg.gain.value = 0.6; lfo.connect(lg).connect(o.detune);
      o.connect(g); o.start(); lfo.start();
    });
    A.droneGain = g;
  };
})();
