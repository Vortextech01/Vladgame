/* VLAD: THE ORTHODOX WARRIOR — motor básico: utilidades, entrada y audio sintetizado */
'use strict';
(function () {
  const G = (window.G = window.G || {});
  G.W = 480;
  G.H = 270;
  G.T = 16;

  // ---------- Utilidades ----------
  G.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.rand = (a, b) => a + Math.random() * (b - a);
  G.randi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  G.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  G.approach = (v, t, d) => (v < t ? Math.min(v + d, t) : Math.max(v - d, t));
  G.sign = (v) => (v < 0 ? -1 : 1);
  G.overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  G.rng = function (seed) {
    let s = seed >>> 0 || 1;
    return function () {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };
  G.hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  };
  G.easeOut = (t) => 1 - (1 - t) * (1 - t);

  // ---------- Entrada ----------
  const ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'upjump', 'attack', 'dash', 'parry', 'heal', 'prayer', 'interact', 'pause', 'confirm', 'back'];
  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: ['up', 'upjump'], KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    Space: 'jump',
    KeyJ: 'attack', KeyZ: 'attack',
    KeyK: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash', KeyC: 'dash',
    KeyL: 'parry', KeyX: 'parry', KeyV: 'parry',
    KeyF: 'heal', KeyH: 'heal',
    KeyQ: 'prayer',
    KeyE: 'interact', Tab: 'interact', KeyR: 'interact',
    Escape: 'pause', KeyP: 'pause',
    Enter: 'confirm', NumpadEnter: 'confirm',
    Backspace: 'back',
  };
  const Input = (G.Input = {
    down: {}, pressed: {}, touch: {}, prev: {}, latch: {}, keys: {}, lastDevice: 'kb',
  });
  Input.init = function () {
    addEventListener('keydown', (e) => {
      const a = KEYMAP[e.code];
      if (a) e.preventDefault();
      if (G.Audio) G.Audio.unlock();
      Input.lastDevice = 'kb';
      if (e.repeat) return;
      Input.keys[e.code] = true;
      if (a) for (const x of [].concat(a)) Input.latch[x] = true;
    });
    addEventListener('keyup', (e) => {
      Input.keys[e.code] = false;
      if (KEYMAP[e.code]) e.preventDefault();
    });
    addEventListener('blur', () => {
      Input.keys = {};
      Input.touch = {};
    });
    addEventListener('pointerdown', () => G.Audio && G.Audio.unlock());
  };
  Input.pollPad = function () {
    const p = {};
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (!gp) continue;
      const b = (i) => gp.buttons[i] && gp.buttons[i].pressed;
      const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      if (ax < -0.4 || b(14)) p.left = true;
      if (ax > 0.4 || b(15)) p.right = true;
      if (ay < -0.55 || b(12)) p.up = true;
      if (ay > 0.55 || b(13)) p.down = true;
      if (b(0)) { p.jump = true; }
      if (b(2)) p.attack = true;
      if (b(1)) { p.dash = true; p.back = true; }
      if (b(4) || b(5)) p.parry = true;
      if (b(3)) p.heal = true;
      if (b(6) || b(7)) p.prayer = true;
      if (b(9)) p.pause = true;
      if (b(8)) p.interact = true;
      for (const k in p) if (p[k]) Input.lastDevice = 'pad';
    }
    return p;
  };
  Input.update = function () {
    const pad = Input.pollPad();
    const keyAct = {};
    for (const code in Input.keys) if (Input.keys[code] && KEYMAP[code]) for (const x of [].concat(KEYMAP[code])) keyAct[x] = true;
    for (const a of ACTIONS) {
      const d = !!(keyAct[a] || Input.touch[a] || pad[a]);
      Input.pressed[a] = (d && !Input.prev[a]) || !!Input.latch[a];
      Input.down[a] = d;
      Input.prev[a] = d;
      Input.latch[a] = false;
    }
  };
  Input.ok = () => Input.pressed.confirm || Input.pressed.jump || Input.pressed.attack || Input.pressed.interact;
  Input.cancel = () => Input.pressed.back || Input.pressed.dash || Input.pressed.pause;
  Input.clear = function () {
    for (const a of ACTIONS) { Input.pressed[a] = false; Input.latch[a] = false; }
  };

  // ---------- Audio (todo sintetizado) ----------
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const Au = (G.Audio = { ctx: null, cur: null, pending: null, muted: false });
  Au.unlock = function () {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      const c = (this.ctx = new AC());
      this.out = c.createGain();
      this.out.gain.value = this.muted ? 0 : 0.9;
      this.out.connect(c.destination);
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 4;
      comp.connect(this.out);
      this.bus = comp;
      this.sfxG = c.createGain();
      this.sfxG.gain.value = 0.75;
      this.sfxG.connect(comp);
      this.musG = c.createGain();
      this.musG.gain.value = 0.5;
      this.musG.connect(comp);
      this.rev = c.createConvolver();
      this.rev.buffer = this.makeIR(3.2);
      const rg = c.createGain();
      rg.gain.value = 0.5;
      this.rev.connect(rg);
      rg.connect(comp);
      const n = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = n;
      if (this.pending) {
        const p = this.pending;
        this.pending = null;
        this.cur = null;
        this.music(p);
      }
    } catch (e) {
      this.ctx = null;
    }
  };
  Au.toggleMute = function () {
    this.muted = !this.muted;
    if (this.out) this.out.gain.value = this.muted ? 0 : 0.9;
  };
  Au.makeIR = function (sec) {
    const c = this.ctx, n = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6);
    }
    return b;
  };
  Au.tone = function (o) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + (o.delay || 0);
    const osc = c.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol || 0.2, t + (o.a || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    osc.connect(g);
    let node = g;
    if (o.lp) {
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = o.lp;
      g.connect(f);
      node = f;
    }
    node.connect(o.dest || this.sfxG);
    if (o.rev) node.connect(this.rev);
    osc.start(t);
    osc.stop(t + o.dur + 0.05);
  };
  Au.noise = function (o) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + (o.delay || 0);
    const src = c.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = c.createBiquadFilter();
    f.type = o.ft || 'bandpass';
    f.frequency.setValueAtTime(o.f || 1000, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur);
    f.Q.value = o.q || 1;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.vol || 0.3, t + (o.a || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    src.connect(f);
    f.connect(g);
    g.connect(o.dest || this.sfxG);
    if (o.rev) g.connect(this.rev);
    src.start(t, Math.random() * 0.5);
    src.stop(t + o.dur + 0.05);
  };
  Au.bell = function (f, vol, delay, dest) {
    const parts = [[1, 1], [2.0, 0.5], [2.76, 0.35], [5.4, 0.18], [0.5, 0.4]];
    for (const [m, v] of parts)
      this.tone({ f: f * m, type: 'sine', dur: 3.5 / Math.sqrt(m), vol: vol * v, a: 0.003, delay, rev: 1, dest });
  };
  Au.sfx = function (n) {
    if (!this.ctx) return;
    switch (n) {
      case 'swing': this.noise({ dur: 0.17, vol: 0.32, ft: 'bandpass', f: 2400, f2: 500, q: 1.4 }); break;
      case 'swing2': this.noise({ dur: 0.26, vol: 0.42, ft: 'bandpass', f: 1600, f2: 260, q: 1.2 });
        this.tone({ f: 120, f2: 60, type: 'sine', dur: 0.2, vol: 0.15 }); break;
      case 'hit':
        this.noise({ dur: 0.14, vol: 0.55, ft: 'lowpass', f: 2600, f2: 240 });
        this.tone({ f: 150, f2: 45, type: 'square', dur: 0.13, vol: 0.2, lp: 700 }); break;
      case 'riposte':
        this.noise({ dur: 0.35, vol: 0.7, ft: 'lowpass', f: 3000, f2: 120 });
        this.tone({ f: 90, f2: 30, type: 'sawtooth', dur: 0.5, vol: 0.3, lp: 600 });
        this.bell(330, 0.08); break;
      case 'block':
        this.tone({ f: 900, f2: 860, type: 'square', dur: 0.18, vol: 0.07, rev: 1 });
        this.tone({ f: 1340, type: 'triangle', dur: 0.3, vol: 0.09, rev: 1 });
        this.noise({ dur: 0.05, vol: 0.3, ft: 'highpass', f: 3000 }); break;
      case 'parry':
        this.noise({ dur: 0.08, vol: 0.5, ft: 'highpass', f: 2500 });
        this.tone({ f: 1480, type: 'triangle', dur: 1.0, vol: 0.16, rev: 1 });
        this.tone({ f: 2220, type: 'sine', dur: 1.2, vol: 0.12, rev: 1 });
        this.tone({ f: 3130, type: 'sine', dur: 0.8, vol: 0.06, rev: 1 }); break;
      case 'hurt':
        this.tone({ f: 240, f2: 80, type: 'sawtooth', dur: 0.28, vol: 0.22, lp: 1100 });
        this.noise({ dur: 0.18, vol: 0.4, ft: 'lowpass', f: 1200, f2: 200 }); break;
      case 'jump': this.noise({ dur: 0.09, vol: 0.14, ft: 'lowpass', f: 1100, f2: 400 }); break;
      case 'djump':
        this.noise({ dur: 0.25, vol: 0.18, ft: 'bandpass', f: 700, f2: 2400, q: 0.8 });
        this.tone({ f: 880, f2: 1320, type: 'sine', dur: 0.3, vol: 0.05, rev: 1 }); break;
      case 'land': this.noise({ dur: 0.07, vol: 0.18, ft: 'lowpass', f: 500 }); break;
      case 'step': this.noise({ dur: 0.035, vol: 0.05, ft: 'lowpass', f: 700 }); break;
      case 'dash': this.noise({ dur: 0.22, vol: 0.26, ft: 'bandpass', f: 400, f2: 2200, q: 0.9 }); break;
      case 'coin':
        this.tone({ f: 1320, type: 'square', dur: 0.07, vol: 0.035 });
        this.tone({ f: 1980, type: 'square', dur: 0.12, vol: 0.03, delay: 0.05 }); break;
      case 'heal':
        [62, 66, 69, 74].forEach((m, i) => this.tone({ f: mtof(m + 12), type: 'triangle', dur: 0.8, vol: 0.07, delay: i * 0.08, rev: 1 }));
        this.noise({ dur: 0.4, vol: 0.06, ft: 'highpass', f: 4000 }); break;
      case 'drink': this.noise({ dur: 0.3, vol: 0.12, ft: 'bandpass', f: 500, q: 3 }); break;
      case 'altar':
        this.bell(146.8, 0.22);
        this.bell(220, 0.12, 0.6);
        [50, 57, 62, 66].forEach((m) => this.choir(mtof(m), this.ctx.currentTime + 0.1, 3.0, 0.035, this.sfxG)); break;
      case 'death':
        this.tone({ f: 110, f2: 36, type: 'sawtooth', dur: 2.0, vol: 0.25, lp: 500, rev: 1 });
        this.bell(98, 0.25, 0.3); break;
      case 'bow': this.tone({ f: 260, f2: 180, type: 'triangle', dur: 0.2, vol: 0.08 }); break;
      case 'arrow': this.noise({ dur: 0.18, vol: 0.18, ft: 'highpass', f: 2500, f2: 6000 }); break;
      case 'thud': this.noise({ dur: 0.06, vol: 0.2, ft: 'lowpass', f: 900 }); break;
      case 'stake':
        this.noise({ dur: 0.2, vol: 0.45, ft: 'lowpass', f: 1400, f2: 120 });
        this.tone({ f: 70, f2: 40, type: 'sine', dur: 0.25, vol: 0.3 }); break;
      case 'prayer':
        [50, 57, 62].forEach((m) => this.choir(mtof(m + 12), this.ctx.currentTime, 1.4, 0.05, this.sfxG));
        this.bell(293.7, 0.1); break;
      case 'enemyDie':
        this.tone({ f: 170, f2: 70, type: 'sawtooth', dur: 0.45, vol: 0.12, lp: 800 });
        this.noise({ dur: 0.3, vol: 0.35, ft: 'lowpass', f: 1500, f2: 150 }); break;
      case 'roar':
        this.tone({ f: 95, f2: 70, type: 'sawtooth', dur: 1.1, vol: 0.22, lp: 700, a: 0.08, rev: 1 });
        this.tone({ f: 142, f2: 100, type: 'sawtooth', dur: 1.0, vol: 0.12, lp: 900, a: 0.1 });
        this.noise({ dur: 1.0, vol: 0.2, ft: 'bandpass', f: 500, q: 0.7, a: 0.1 }); break;
      case 'slam':
        this.noise({ dur: 0.5, vol: 0.7, ft: 'lowpass', f: 900, f2: 60 });
        this.tone({ f: 60, f2: 28, type: 'sine', dur: 0.5, vol: 0.5 }); break;
      case 'item':
        [62, 69, 74, 78, 81].forEach((m, i) => this.tone({ f: mtof(m + 12), type: 'triangle', dur: 1.4, vol: 0.06, delay: i * 0.1, rev: 1 }));
        this.bell(587, 0.05, 0.5); break;
      case 'door':
        this.noise({ dur: 0.9, vol: 0.3, ft: 'lowpass', f: 400, f2: 120 });
        this.tone({ f: 70, f2: 50, type: 'square', dur: 0.8, vol: 0.06, lp: 300 }); break;
      case 'locked': this.tone({ f: 180, type: 'square', dur: 0.1, vol: 0.06, lp: 900 });
        this.tone({ f: 150, type: 'square', dur: 0.12, vol: 0.06, lp: 900, delay: 0.1 }); break;
      case 'select': this.tone({ f: 880, type: 'triangle', dur: 0.12, vol: 0.07 }); this.tone({ f: 1320, type: 'triangle', dur: 0.2, vol: 0.05, delay: 0.05 }); break;
      case 'move': this.tone({ f: 660, type: 'triangle', dur: 0.06, vol: 0.05 }); break;
      case 'nostam': this.tone({ f: 120, type: 'square', dur: 0.08, vol: 0.05, lp: 500 }); break;
      case 'glint': this.tone({ f: 2600, type: 'sine', dur: 0.15, vol: 0.05 }); break;
      case 'redglint': this.tone({ f: 520, f2: 760, type: 'sawtooth', dur: 0.25, vol: 0.06, lp: 2000 }); break;
      case 'buy': this.bell(440, 0.08); this.sfx('coin'); break;
      case 'gun':
        this.noise({ dur: 0.35, vol: 0.6, ft: 'lowpass', f: 2400, f2: 200 });
        this.tone({ f: 120, f2: 40, type: 'square', dur: 0.2, vol: 0.2, lp: 600, rev: 1 }); break;
      case 'explode':
        this.noise({ dur: 0.7, vol: 0.8, ft: 'lowpass', f: 1600, f2: 60, rev: 1 });
        this.tone({ f: 70, f2: 25, type: 'sine', dur: 0.6, vol: 0.5 }); break;
      case 'thunder':
        this.noise({ dur: 1.2, vol: 0.8, ft: 'lowpass', f: 3000, f2: 80, rev: 1 });
        this.noise({ dur: 0.1, vol: 0.5, ft: 'highpass', f: 4000 });
        this.tone({ f: 55, f2: 30, type: 'sawtooth', dur: 1.0, vol: 0.2, lp: 300 }); break;
      case 'break':
        this.noise({ dur: 0.8, vol: 0.7, ft: 'lowpass', f: 1200, f2: 80 });
        this.tone({ f: 90, f2: 35, type: 'square', dur: 0.5, vol: 0.15, lp: 400 }); break;
    }
  };
  // voz coral (canto bizantino aproximado)
  Au.choir = function (freq, t, dur, vol, dest) {
    const c = this.ctx;
    if (!c) return;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.35, dur * 0.3));
    g.gain.setValueAtTime(vol, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 650 + Math.random() * 150;
    bp.Q.value = 1.3;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2000;
    const lfo = c.createOscillator();
    lfo.frequency.value = 4.8 + Math.random();
    const lg = c.createGain();
    lg.gain.value = freq * 0.006;
    lfo.connect(lg);
    for (const det of [-7, 0, 6]) {
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = freq;
      o.detune.value = det;
      lg.connect(o.frequency);
      o.connect(bp);
      o.start(t);
      o.stop(t + dur + 0.1);
    }
    lfo.start(t);
    lfo.stop(t + dur + 0.1);
    bp.connect(lp);
    lp.connect(g);
    g.connect(dest || this.musG);
    g.connect(this.rev);
  };

  // ---------- Música generativa ----------
  const SC = {
    aeolian: [0, 2, 3, 5, 7, 8, 10],
    phryg: [0, 1, 3, 5, 7, 8, 10],
    byz: [0, 1, 4, 5, 7, 8, 11],
    dorian: [0, 2, 3, 5, 7, 9, 10],
  };
  const MUS = {
    title: { root: 50, sc: SC.aeolian, beat: 0.75, choir: 0.05, bells: 16, drone: 0.07 },
    chapel: { root: 50, sc: SC.aeolian, beat: 0.7, choir: 0.045, bells: 24, drone: 0.06 },
    castle: { root: 50, sc: SC.phryg, beat: 0.55, choir: 0.04, bells: 0, drone: 0.07, low: true },
    forest: { root: 45, sc: SC.dorian, beat: 0.6, choir: 0.035, bells: 0, drone: 0.06, low: true },
    crypt: { root: 43, sc: SC.phryg, beat: 0.85, choir: 0.04, bells: 20, drone: 0.08 },
    village: { root: 47, sc: SC.aeolian, beat: 0.65, choir: 0.04, bells: 32, drone: 0.06 },
    camp: { root: 50, sc: SC.byz, beat: 0.42, choir: 0, zurna: 0.03, drums: 1, drone: 0.05 },
    tent: { root: 50, sc: SC.byz, beat: 0.5, choir: 0, zurna: 0.02, drums: 0, drone: 0.06 },
    boss: { root: 50, sc: SC.byz, beat: 0.28, choir: 0.04, zurna: 0.035, drums: 2, drone: 0.07, low: true },
    victory: { root: 50, sc: SC.aeolian, beat: 0.8, choir: 0.055, bells: 8, drone: 0.06 },
    marsh: { root: 45, sc: SC.phryg, beat: 0.75, choir: 0.035, bells: 0, drone: 0.07, low: true },
    city: { root: 48, sc: SC.aeolian, beat: 0.6, choir: 0.045, bells: 12, drone: 0.07 },
    mountain: { root: 43, sc: SC.dorian, beat: 0.7, choir: 0.05, bells: 20, drone: 0.06 },
    pavilion: { root: 50, sc: SC.byz, beat: 0.45, choir: 0, zurna: 0.025, drums: 1, drone: 0.06 },
    mehmed: { root: 50, sc: SC.byz, beat: 0.25, choir: 0.05, zurna: 0.04, drums: 2, drone: 0.08, bells: 16, low: true },
  };
  Au.music = function (name) {
    if (this.cur === name) return;
    if (!this.ctx) { this.pending = name; return; }
    this.stopMusic();
    this.cur = name;
    const th = MUS[name];
    if (!th) return;
    const c = this.ctx;
    this.th = th;
    this.mt = c.currentTime + 0.15;
    this.step = 0;
    this.deg = 0;
    this.noteLeft = 0;
    // ison (bordón)
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(th.drone, c.currentTime + 3);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 380;
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.07;
    const lfg = c.createGain();
    lfg.gain.value = 160;
    lfo.connect(lfg);
    lfg.connect(lp.frequency);
    const oscs = [lfo];
    for (const [m, d] of [[th.root - 12, -5], [th.root - 12, 5], [th.root - 5, 0]]) {
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = mtof(m);
      o.detune.value = d;
      o.connect(lp);
      oscs.push(o);
    }
    lp.connect(g);
    g.connect(this.musG);
    g.connect(this.rev);
    oscs.forEach((o) => o.start());
    this.drone = { g, oscs };
    this.timer = setInterval(() => this.schedule(), 90);
  };
  Au.stopMusic = function () {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.drone && this.ctx) {
      const t = this.ctx.currentTime;
      const d = this.drone;
      d.g.gain.cancelScheduledValues(t);
      d.g.gain.setValueAtTime(d.g.gain.value || 0.0001, t);
      d.g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      d.oscs.forEach((o) => o.stop(t + 1.3));
    }
    this.drone = null;
    this.cur = null;
  };
  Au.schedule = function () {
    const c = this.ctx, th = this.th;
    if (!c || !th) return;
    while (this.mt < c.currentTime + 0.4) {
      const t = this.mt, s = this.step;
      // melodía
      if (this.noteLeft <= 0) {
        const r = Math.random();
        const dur = G.pick(th.drums ? [1, 1, 2, 2, 3] : [2, 2, 3, 4, 4, 6]);
        this.noteLeft = dur;
        if (r > 0.2) {
          this.deg += G.pick([-2, -1, -1, 0, 1, 1, 2]);
          if (this.deg > 9) this.deg -= 2;
          if (this.deg < -2) this.deg += 2;
          if (Math.random() < 0.15) this.deg = 0;
          const oct = Math.floor(this.deg / 7);
          const idx = ((this.deg % 7) + 7) % 7;
          const m = th.root + 12 + oct * 12 + th.sc[idx] + (th.low ? -12 : 0);
          if (th.choir) this.choir(mtof(m), t, dur * th.beat * 1.05, th.choir);
          if (th.zurna) this.zurna(mtof(m + 12), t, dur * th.beat * 0.95, th.zurna);
        }
      }
      this.noteLeft--;
      if (th.bells && s % th.bells === 0) this.bell(mtof(th.root - 12), 0.09, t - c.currentTime);
      if (th.drums) this.drum(s, t, th.drums);
      this.mt += th.beat;
      this.step++;
    }
  };
  Au.zurna = function (f, t, dur, vol) {
    const c = this.ctx;
    const o = c.createOscillator();
    o.type = 'square';
    o.frequency.value = f;
    const lfo = c.createOscillator();
    lfo.frequency.value = 6;
    const lg = c.createGain();
    lg.gain.value = f * 0.01;
    lfo.connect(lg);
    lg.connect(o.frequency);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1400;
    bp.Q.value = 2;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.04);
    g.gain.setValueAtTime(vol, t + dur * 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(bp);
    bp.connect(g);
    g.connect(this.musG);
    g.connect(this.rev);
    o.start(t);
    lfo.start(t);
    o.stop(t + dur + 0.05);
    lfo.stop(t + dur + 0.05);
  };
  Au.drum = function (s, t, lvl) {
    const c = this.ctx;
    const d = t - c.currentTime;
    const pat = lvl > 1 ? [1, 0, 2, 1, 1, 0, 2, 0] : [1, 0, 0, 2, 1, 0, 2, 0];
    const v = pat[s % 8];
    if (v === 1) {
      this.tone({ f: 80, f2: 42, type: 'sine', dur: 0.35, vol: lvl > 1 ? 0.45 : 0.3, delay: d, dest: this.musG });
      this.noise({ dur: 0.08, vol: 0.12, ft: 'lowpass', f: 600, delay: d, dest: this.musG });
    } else if (v === 2) {
      this.noise({ dur: 0.05, vol: 0.1, ft: 'highpass', f: 3500, delay: d, dest: this.musG });
    }
  };
})();
