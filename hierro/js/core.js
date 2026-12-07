// Super Bible Bros — núcleo: utilidades, ajustes, entrada y audio sintetizado.
(function () {
  'use strict';
  const H = (window.H = {});
  H.W = 1280;
  H.HT = 720;
  H.D2R = Math.PI / 180;

  // ---------- ajustes ----------
  const DEF = { lang: 'en', sound: true, music: true, tapJump: true, smashTap: true, ultraMode: 'orb', musicSrc: 'yt', items: 'mid', song: 'random', binds: null, stocks: 3, time: 0, hazards: true };
  H.settings = Object.assign({}, DEF);
  try {
    const s = JSON.parse(localStorage.getItem('hierro_settings') || '{}');
    Object.assign(H.settings, s);
    // v2: la música de combate pasa a ser aleatoria por defecto (antes era «del escenario»)
    if (!s.songV2) { if (!s.song || s.song === 'map') H.settings.song = 'random'; H.settings.songV2 = 1; }
    // v3: las vidas vuelven a 3 por defecto una sola vez (algunos navegadores tenían guardado 5)
    if (!s.stocksV3) { H.settings.stocks = 3; H.settings.stocksV3 = 1; }
    // v4: vuelve el smash con dirección + ataque (manteniendo el ataque se carga)
    if (!s.smashV4) { H.settings.smashTap = true; H.settings.smashV4 = 1; }
    const l = localStorage.getItem('vlad_lang');
    if (l && !s.lang) H.settings.lang = l;
  } catch (e) {}
  H.save = function () {
    try {
      localStorage.setItem('hierro_settings', JSON.stringify(H.settings));
      localStorage.setItem('vlad_lang', H.settings.lang);
    } catch (e) {}
  };
  H.L = (es, en) => (H.settings.lang === 'en' && en !== undefined ? en : es);
  H.T = (pair) => (Array.isArray(pair) ? H.L(pair[0], pair[1]) : pair);

  // ---------- matemáticas ----------
  H.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  H.lerp = (a, b, t) => a + (b - a) * t;
  H.sign = (v) => (v < 0 ? -1 : v > 0 ? 1 : 0);
  H.approach = (v, t, d) => (v < t ? Math.min(v + d, t) : Math.max(v - d, t));
  H.rand = (a, b) => a + Math.random() * (b - a);
  H.irand = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  H.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  H.chance = (p) => Math.random() < p;
  H.ease = {
    out: (t) => 1 - (1 - t) * (1 - t),
    in: (t) => t * t,
    io: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    back: (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2),
  };
  H.circRect = (cx, cy, r, x1, y1, x2, y2) => {
    const nx = cx < x1 ? x1 : cx > x2 ? x2 : cx;
    const ny = cy < y1 ? y1 : cy > y2 ? y2 : cy;
    const dx = cx - nx, dy = cy - ny;
    return dx * dx + dy * dy <= r * r;
  };
  H.shade = function (hex, k) {
    // k<0 oscurece, k>0 aclara
    if (!hex || hex[0] !== '#') return hex || '#888';
    let c = hex.replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    let r = parseInt(c.slice(0, 2), 16), g = parseInt(c.slice(2, 4), 16), b = parseInt(c.slice(4, 6), 16);
    if (k < 0) { r *= 1 + k; g *= 1 + k; b *= 1 + k; }
    else { r += (255 - r) * k; g += (255 - g) * k; b += (255 - b) * k; }
    const h = (v) => ('0' + Math.round(H.clamp(v, 0, 255)).toString(16)).slice(-2);
    return '#' + h(r) + h(g) + h(b);
  };
  H.rgba = function (hex, a) {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    return 'rgba(' + parseInt(c.slice(0, 2), 16) + ',' + parseInt(c.slice(2, 4), 16) + ',' + parseInt(c.slice(4, 6), 16) + ',' + a + ')';
  };

  // ---------- entrada ----------
  const keys = Object.create(null);
  const GAME_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Slash', 'Quote', 'Tab']);
  const I = (H.Input = { keys, tapped: Object.create(null), mouse: { x: 0, y: 0, down: false, clicked: false, moved: false }, last: null, kb2Active: false });
  addEventListener('keydown', (e) => {
    if (GAME_KEYS.has(e.code)) e.preventDefault();
    if (I.capture) { e.preventDefault(); const f = I.capture; I.capture = null; f(e.code); return; }
    if (!e.repeat) { keys[e.code] = true; I.tapped[e.code] = true; I.last = e.code; }
    H.Audio.unlock();
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  // Controles de teclado (se pueden reasignar en Controles; se guardan en los ajustes)
  const KB_DEFAULT = {
    // Jugador 1 en solitario: flechas + Z X C V F G
    kb1solo: {
      left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'],
      jump: ['KeyC'], attack: ['KeyZ'], special: ['KeyX'], shield: ['KeyV'], grab: ['KeyF'], strong: ['KeyG'], ultra: [],
    },
    kb1: {
      left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'],
      jump: ['Space'], attack: ['KeyJ'], special: ['KeyK'], shield: ['KeyL'], grab: ['KeyU'], strong: ['KeyI'], ultra: [],
    },
    kb2: {
      left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'],
      jump: ['ShiftRight', 'Numpad8'], attack: ['Comma', 'Numpad1'], special: ['Period', 'Numpad2'], shield: ['Slash', 'Numpad3'],
      grab: ['KeyM', 'Numpad0'], strong: ['Semicolon', 'Numpad5'], ultra: [],
    },
  };
  const KB = JSON.parse(JSON.stringify(KB_DEFAULT));
  I.KB_DEFAULT = KB_DEFAULT;
  I.applyBinds = function () {
    const b = H.settings.binds;
    for (const lay in KB_DEFAULT) for (const act in KB_DEFAULT[lay]) KB[lay][act] = (b && b[lay] && b[lay][act]) ? b[lay][act].slice() : KB_DEFAULT[lay][act].slice();
  };
  I.setBind = function (lay, act, code) {
    const b = (H.settings.binds = H.settings.binds || {});
    b[lay] = b[lay] || {};
    // quitar la tecla de otras acciones del mismo esquema
    for (const a in KB[lay]) if (a !== act && KB[lay][a].includes(code)) b[lay][a] = KB[lay][a].filter((k) => k !== code);
    b[lay][act] = [code];
    I.applyBinds();
    H.save();
  };
  I.resetBinds = function () { H.settings.binds = null; I.applyBinds(); H.save(); };
  I.keyName = function (code) {
    if (!code) return '—';
    const N = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: H.L('Espacio', 'Space'), ShiftRight: 'Shift der.', ShiftLeft: 'Shift izq.', Comma: ',', Period: '.', Slash: '/', Semicolon: H.L('Ñ', ';'), Quote: "'", Enter: 'Enter', ControlLeft: 'Ctrl', ControlRight: 'Ctrl der.', AltLeft: 'Alt', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', IntlBackslash: '<' };
    if (N[code]) return N[code];
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Digit')) return code.slice(5);
    if (code.startsWith('Numpad')) return 'Num' + code.slice(6);
    return code;
  };
  // captura de tecla para reasignar
  I.capture = null;
  I.applyBinds();
  I.KB = KB;
  const any = (list) => { for (const k of list) if (keys[k]) return true; return false; };
  const BTN = ['attack', 'special', 'strong', 'jump', 'shield', 'grab', 'ultra'];
  I.BTN = BTN;

  I.pads = [];
  I.pollPads = function () {
    const list = navigator.getGamepads ? navigator.getGamepads() : [];
    const out = [];
    for (const p of list) if (p && p.connected) out.push(p);
    this.pads = out;
  };
  const dz = (v, d) => (Math.abs(v) < d ? 0 : v);
  const pb = (p, i) => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.5));

  // Lee un dispositivo → entrada cruda {x,y,b:{...},cx,cy}
  I.read = function (dev) {
    const r = { x: 0, y: 0, b: {}, cx: 0, cy: 0, digital: true };
    if (dev === 'kb1' || dev === 'kb2') {
      const maps = [KB[dev]];
      if (dev === 'kb1' && !I.kb2Active) maps.push(KB.kb1solo);
      for (const m of maps) {
        if (any(m.left)) r.x -= 1;
        if (any(m.right)) r.x += 1;
        if (any(m.up)) r.y -= 1;
        if (any(m.down)) r.y += 1;
        for (const b of BTN) if (any(m[b])) r.b[b] = true;
      }
      r.x = H.clamp(r.x, -1, 1);
      r.y = H.clamp(r.y, -1, 1);
      return r;
    }
    if (dev && dev.startsWith('pad')) {
      const p = this.pads[+dev.slice(3)];
      if (!p) return r;
      r.digital = false;
      let x = dz(p.axes[0] || 0, 0.22), y = dz(p.axes[1] || 0, 0.22);
      if (pb(p, 14)) x = -1;
      if (pb(p, 15)) x = 1;
      if (pb(p, 12)) y = -1;
      if (pb(p, 13)) y = 1;
      r.x = x; r.y = y;
      const cx = dz(p.axes[2] || 0, 0.5), cy = dz(p.axes[3] || 0, 0.5);
      if (cx || cy) { r.cx = cx; r.cy = cy; r.b.strong = true; }
      if (pb(p, 0)) r.b.attack = true;
      if (pb(p, 2)) r.b.special = true;
      if (pb(p, 1) || pb(p, 3)) r.b.jump = true;
      if (pb(p, 4)) r.b.grab = true;
      if (pb(p, 5) || pb(p, 6) || pb(p, 7)) r.b.shield = true;
      if (pb(p, 8)) r.b.ultra = true;
      if (pb(p, 9)) r.b.pause = true;
      return r;
    }
    return r;
  };

  // Navegación de menús (cualquier dispositivo)
  const navPrev = {};
  const menuKeys = () => { const kd = {}; for (const k in keys) if (keys[k]) kd[k] = true; for (const k in I.tapped) kd[k] = true; return kd; };
  I.nav = function () {
    const keys = menuKeys();
    const n = { up: 0, down: 0, left: 0, right: 0, ok: 0, back: 0, start: 0 };
    const cur = {
      up: keys.ArrowUp || keys.KeyW,
      down: keys.ArrowDown || keys.KeyS,
      left: keys.ArrowLeft || keys.KeyA,
      right: keys.ArrowRight || keys.KeyD,
      ok: keys.Enter || keys.Space || keys.KeyJ || keys.KeyZ || keys.NumpadEnter,
      back: keys.Escape || keys.Backspace || keys.KeyK || keys.KeyX,
      start: keys.Enter || keys.NumpadEnter,
    };
    for (const p of this.pads) {
      const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      cur.up = cur.up || ay < -0.6 || pb(p, 12);
      cur.down = cur.down || ay > 0.6 || pb(p, 13);
      cur.left = cur.left || ax < -0.6 || pb(p, 14);
      cur.right = cur.right || ax > 0.6 || pb(p, 15);
      cur.ok = cur.ok || pb(p, 0);
      cur.back = cur.back || pb(p, 1);
      cur.start = cur.start || pb(p, 9);
    }
    for (const k in cur) {
      if (cur[k] && !navPrev[k]) n[k] = 1;
      navPrev[k] = cur[k];
    }
    return n;
  };
  // Navegación por dispositivo (para la selección de personaje con varios jugadores)
  const devPrev = {};
  I.devNav = function (dev) {
    const keys = menuKeys();
    const r = this.read(dev);
    const cur = {
      up: r.y < -0.6, down: r.y > 0.6, left: r.x < -0.6, right: r.x > 0.6,
      ok: !!(r.b.attack || (dev !== 'kb2' && dev.startsWith('kb') && (keys.Enter || keys.Space))),
      back: !!r.b.special,
    };
    if (dev === 'kb2') cur.ok = cur.ok || !!keys.NumpadEnter;
    const prev = devPrev[dev] || (devPrev[dev] = {});
    const n = {};
    for (const k in cur) { n[k] = cur[k] && !prev[k] ? 1 : 0; prev[k] = cur[k]; }
    return n;
  };

  // ---------- audio sintetizado ----------
  const Au = (H.Audio = { ctx: null });
  Au.unlock = function () {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      const c = (this.ctx = new AC());
      this.out = c.createGain();
      this.out.gain.value = 0.9;
      this.out.connect(c.destination);
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.ratio.value = 4;
      comp.connect(this.out);
      this.bus = comp;
      this.sfxG = c.createGain();
      this.sfxG.gain.value = H.settings.sound ? 0.7 : 0;
      this.sfxG.connect(comp);
      this.musG = c.createGain();
      this.musG.gain.value = H.settings.music ? 0.32 : 0;
      this.musG.connect(comp);
      this.rev = c.createConvolver();
      const n = Math.floor(c.sampleRate * 2.6), b = c.createBuffer(2, n, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = b.getChannelData(ch);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.8);
      }
      this.rev.buffer = b;
      const rg = c.createGain();
      rg.gain.value = 0.45;
      this.rev.connect(rg);
      rg.connect(comp);
      const nb = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const nd = nb.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      this.noiseBuf = nb;
      if (this.want) { const w = this.want; this.want = null; this.music(w); }
    } catch (e) { this.ctx = null; }
  };
  Au.applySettings = function () {
    if (!this.ctx) return;
    this.sfxG.gain.value = H.settings.sound ? 0.7 : 0;
    this.musG.gain.value = H.settings.music ? 0.32 : 0;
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
  Au.bell = function (f, vol, delay) {
    for (const [m, v] of [[1, 1], [2, 0.5], [2.76, 0.32], [5.4, 0.16], [0.5, 0.35]])
      this.tone({ f: f * m, dur: 2.8 / Math.sqrt(m), vol: vol * v, a: 0.003, delay, rev: 1 });
  };
  Au.choir = function (notes, dur, vol, delay) {
    if (!this.ctx) return;
    for (const n of notes)
      for (const det of [-4, 4])
        this.tone({ f: n * Math.pow(2, det / 1200), type: 'sawtooth', dur, vol: (vol || 0.05) / notes.length, a: 0.25, lp: 1300, rev: 1, delay });
  };
  let lastHitT = 0;
  Au.sfx = function (n, k) {
    if (!this.ctx) return;
    k = k || 1;
    switch (n) {
      case 'trumpet': for (const [m, d] of [[1, 0], [1.25, 0], [1.5, 0], [2, 0.12]]) this.tone({ f: 294 * m, type: 'sawtooth', dur: 0.5, vol: 0.05, a: 0.03, lp: 2400, delay: d }); break;
      case 'swing': this.noise({ dur: 0.12, vol: 0.18, f: 2600, f2: 700, q: 1.6 }); break;
      case 'swingH': this.noise({ dur: 0.22, vol: 0.3, f: 1600, f2: 260, q: 1.2 }); break;
      case 'jump': this.tone({ f: 240, f2: 420, type: 'triangle', dur: 0.09, vol: 0.07 }); this.noise({ dur: 0.06, vol: 0.08, ft: 'highpass', f: 2500 }); break;
      case 'djump': this.tone({ f: 330, f2: 660, type: 'triangle', dur: 0.12, vol: 0.08 }); this.noise({ dur: 0.1, vol: 0.12, f: 3000, f2: 1200 }); break;
      case 'land': this.noise({ dur: 0.07, vol: 0.12, ft: 'lowpass', f: 600 }); break;
      case 'step': this.noise({ dur: 0.03, vol: 0.04, ft: 'lowpass', f: 900 }); break;
      case 'hit': {
        const now = performance.now();
        if (now - lastHitT < 25) return;
        lastHitT = now;
        const s = H.clamp(k, 0.3, 3);
        this.noise({ dur: 0.08 + s * 0.06, vol: 0.25 + s * 0.15, ft: 'lowpass', f: 3200, f2: 200 });
        this.tone({ f: 190 - s * 30, f2: 40, type: 'square', dur: 0.08 + s * 0.06, vol: 0.12 + s * 0.06, lp: 800 });
        if (s > 1.6) this.tone({ f: 70, f2: 30, type: 'sine', dur: 0.4, vol: 0.4 });
        if (s > 2.2) this.noise({ dur: 0.6, vol: 0.3, ft: 'lowpass', f: 900, f2: 80, rev: 1 });
        break;
      }
      case 'slap':
        this.noise({ dur: 0.07, vol: 0.6, ft: 'highpass', f: 1400 });
        this.noise({ dur: 0.18, vol: 0.3, f: 2200, f2: 900, q: 3 });
        this.tone({ f: 260, f2: 90, type: 'square', dur: 0.1, vol: 0.12, lp: 1500 }); break;
      case 'shield': this.tone({ f: 700, f2: 650, type: 'triangle', dur: 0.12, vol: 0.08, rev: 1 }); this.noise({ dur: 0.05, vol: 0.15, ft: 'highpass', f: 3000 }); break;
      case 'parry': this.tone({ f: 1480, type: 'triangle', dur: 0.8, vol: 0.14, rev: 1 }); this.tone({ f: 2220, type: 'sine', dur: 0.6, vol: 0.08, rev: 1 }); this.noise({ dur: 0.06, vol: 0.4, ft: 'highpass', f: 2600 }); break;
      case 'break': this.noise({ dur: 0.6, vol: 0.5, f: 3000, f2: 300, q: 0.8, rev: 1 }); this.tone({ f: 900, f2: 120, type: 'square', dur: 0.5, vol: 0.12 }); break;
      case 'grab': this.noise({ dur: 0.06, vol: 0.2, ft: 'lowpass', f: 1200 }); this.tone({ f: 180, f2: 140, type: 'square', dur: 0.06, vol: 0.06 }); break;
      case 'throw': this.noise({ dur: 0.2, vol: 0.3, f: 1200, f2: 300 }); break;
      case 'ledge': this.tone({ f: 300, f2: 200, type: 'triangle', dur: 0.06, vol: 0.06 }); break;
      case 'roll': this.noise({ dur: 0.16, vol: 0.12, f: 900, f2: 400 }); break;
      case 'ko':
        this.noise({ dur: 1.4, vol: 0.7, ft: 'lowpass', f: 2400, f2: 60, rev: 1 });
        this.tone({ f: 110, f2: 28, type: 'sawtooth', dur: 1.0, vol: 0.3, lp: 500 });
        this.bell(523, 0.06, 0.05); break;
      case 'star': this.tone({ f: 1200, f2: 300, type: 'sine', dur: 1.5, vol: 0.1, rev: 1 }); break;
      case 'fire': this.noise({ dur: 0.4, vol: 0.35, ft: 'lowpass', f: 1800, f2: 300 }); this.tone({ f: 90, f2: 50, type: 'sawtooth', dur: 0.3, vol: 0.08, lp: 400 }); break;
      case 'water': this.noise({ dur: 0.5, vol: 0.3, f: 900, f2: 2600, q: 0.6 }); this.noise({ dur: 0.3, vol: 0.15, ft: 'highpass', f: 4000, delay: 0.1 }); break;
      case 'light': this.tone({ f: 880, type: 'sine', dur: 0.8, vol: 0.1, rev: 1 }); this.tone({ f: 1320, type: 'sine', dur: 0.8, vol: 0.07, rev: 1, delay: 0.05 }); this.noise({ dur: 0.3, vol: 0.1, ft: 'highpass', f: 5000 }); break;
      case 'dark': this.tone({ f: 70, f2: 45, type: 'sawtooth', dur: 0.4, vol: 0.12, lp: 300 }); this.noise({ dur: 0.3, vol: 0.15, ft: 'lowpass', f: 500 }); break;
      case 'coin': this.tone({ f: 988, type: 'square', dur: 0.08, vol: 0.06 }); this.tone({ f: 1319, type: 'square', dur: 0.25, vol: 0.06, delay: 0.07 }); break;
      case 'wind': this.noise({ dur: 0.7, vol: 0.25, f: 500, f2: 1800, q: 0.7 }); break;
      case 'rock': this.noise({ dur: 0.35, vol: 0.45, ft: 'lowpass', f: 700, f2: 90 }); this.tone({ f: 60, f2: 35, type: 'sine', dur: 0.3, vol: 0.35 }); break;
      case 'harp': [0, 4, 7, 12, 16].forEach((s, i) => this.tone({ f: 392 * Math.pow(2, s / 12), type: 'triangle', dur: 0.9, vol: 0.06, delay: i * 0.045, rev: 1 })); break;
      case 'rooster': this.tone({ f: 700, f2: 1100, type: 'sawtooth', dur: 0.2, vol: 0.05, lp: 2500 }); break;
      case 'buzz': this.noise({ dur: 0.5, vol: 0.12, f: 300, q: 6 }); this.tone({ f: 140, type: 'sawtooth', dur: 0.5, vol: 0.03, lp: 600 }); break;
      case 'charge': this.tone({ f: 200, f2: 600, type: 'triangle', dur: 0.4, vol: 0.04 }); break;
      case 'chargeFull': this.tone({ f: 1046, type: 'triangle', dur: 0.3, vol: 0.08, rev: 1 }); break;
      case 'counter': this.tone({ f: 1568, type: 'triangle', dur: 0.4, vol: 0.12, rev: 1 }); this.noise({ dur: 0.08, vol: 0.3, ft: 'highpass', f: 3000 }); break;
      case 'ultraReady': this.bell(784, 0.05); break;
      case 'ultra':
        this.choir([220, 277, 330, 440], 3.2, 0.32);
        this.bell(440, 0.1);
        this.noise({ dur: 1.2, vol: 0.2, f: 400, f2: 3000, q: 0.5, rev: 1 }); break;
      case 'menu': this.tone({ f: 660, type: 'triangle', dur: 0.06, vol: 0.06 }); break;
      case 'select': this.tone({ f: 880, type: 'triangle', dur: 0.1, vol: 0.08 }); this.tone({ f: 1320, type: 'triangle', dur: 0.14, vol: 0.06, delay: 0.06 }); break;
      case 'back': this.tone({ f: 440, f2: 330, type: 'triangle', dur: 0.1, vol: 0.06 }); break;
      case 'go': this.bell(523, 0.08); this.bell(784, 0.06, 0.1); break;
      case 'count': this.tone({ f: 523, type: 'square', dur: 0.12, vol: 0.06 }); break;
      case 'win': [523, 659, 784, 1046].forEach((f, i) => this.bell(f, 0.06, i * 0.15)); this.choir([262, 330, 392], 3, 0.2, 0.3); break;
      case 'lose': [392, 349, 311, 262].forEach((f, i) => this.tone({ f, type: 'triangle', dur: 0.4, vol: 0.07, delay: i * 0.25, rev: 1 })); break;
    }
  };

  // ---------- música (secuenciador sencillo con modos bizantinos) ----------
  const SONGS = {
    title: { bpm: 84, scale: [0, 2, 3, 5, 7, 8, 11, 12], root: 50, mel: '0.2.3.4|5...4.3.|2.1.0...|7.6.5.4.|3...2...|1.2.3.2.|1.0.....|........', bass: '0...0...|3...3...|4...4...|0...0...', drum: 'x...x...x...x...', pad: 1 },
    sinai: { bpm: 132, scale: [0, 1, 4, 5, 7, 8, 10, 12], root: 45, mel: '0.2.4.5.|4.2.1.0.|0.2.4.7.|5.4.2...|7.5.4.2.|4.5.4.2.|1.0.1.2.|0.......', bass: '0.0.0.0.|5.5.4.4.|0.0.0.0.|1.1.0.0.', drum: 'x.h.s.h.x.x.s.h.' },
    mar: { bpm: 120, scale: [0, 2, 3, 5, 7, 9, 10, 12], root: 43, mel: '0...2.3.|4...3.2.|5.4.3.2.|3.......|7...5.4.|3.4.5.4.|2.1.0.1.|0.......', bass: '0.0.0.0.|3.3.3.3.|4.4.4.4.|0.0.4.4.', drum: 'x...s..hx.x.s...' },
    jerico: { bpm: 140, scale: [0, 1, 4, 5, 7, 8, 11, 12], root: 48, mel: '0.1.2.1.|0.....4.|5.4.2.1.|2.......|4.5.7.5.|4.2.1.2.|4.2.1.0.|0.......', bass: '0...0.0.|4...4.4.|5...5.5.|0...1...', drum: 'x.hhs.hhx.hhs.hs' },
    arca: { bpm: 112, scale: [0, 2, 4, 5, 7, 9, 11, 12], root: 48, mel: '0.2.4.7.|5.4.2...|3.4.5.4.|2.......|0.2.4.7.|7.6.5.4.|3.2.1.2.|0.......', bass: '0...4...|3...4...|0...4...|1...0...', drum: 'x...s...x.x.s...' },
    athos: { bpm: 96, scale: [0, 2, 3, 5, 7, 8, 10, 12], root: 45, mel: '4...3.2.|3...2.1.|0.1.2.3.|2.......|4.5.7.5.|4...3...|2.1.2.3.|0.......', bass: '0...0...|5...5...|3...3...|0...4...', drum: 'x.......s.......', pad: 1 },
    demon: { bpm: 150, scale: [0, 1, 3, 5, 6, 8, 10, 12], root: 40, mel: '0.0.1.0.|4.3.1.0.|0.0.1.0.|6.5.4.3.|0.1.3.4.|6.4.3.1.|0.1.0.1.|0.......', bass: '0.0.0.0.|0.0.1.1.|0.0.0.0.|4.4.3.3.', drum: 'x.hsx.hsx.hsx.ss' },
    // ---- canciones de batalla (v2: semicorcheas, acordes, arpegio y bajo)
    juicio: { v: 2, bpm: 156, root: 50, scale: [0, 2, 3, 5, 7, 8, 11], prog: [0, 0, 5, 4, 0, 0, 3, 4], lead: 'saw',
      mel: ['7---6-5-4---5-6-', '7---9---8-7-6---', '9---8-7-5---7-9-', '8---7-6-4-------', '4-4-7-4-8-4-9-8-', '7-6-7-9-b---a-9-', 'a-9-8-7-8---a-9-', '8---6---7-------'],
      bass: 'r.rrr.rro.rr5.r.', arp: '1358135813581358', pad: 1,
      drum: 'c.h.s.hxx.h.s.hhx.h.s.hxx.h.s.hhx.h.s.hxx.h.s.hhx.h.s.hxx.s.ssss' },
    constantinopla: { v: 2, bpm: 148, root: 50, scale: [0, 1, 4, 5, 7, 8, 11], prog: [0, 0, 1, 0, 3, 3, 1, 0], lead: 'square',
      mel: ['7-8-9---8-7-6-7-', '9---a-9-8---7---', '7-8-9-a-b---a-9-', 'a-9-8-7---------', 'a---b-c-b---a-9-', 'a-b-a-9-8-9-a---', '9-8-9-8-7-6-7---', '7---------------'],
      bass: 'r..rr.r.r..rr.o.', arp: '1.5.8.5.1.5.8.5.',
      drum: 'c..sx.s.x.hsx.s.x..sx.s.x.hsx.ss' },
    roma: { v: 2, bpm: 138, root: 52, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 6, 4, 0, 5, 6, 4], lead: 'saw',
      mel: ['7---7-8-9---7---', '9-a-b---a-9-8---', 'b---a-9-8---a---', 'b-------a---8---', 'e---d-c-b---c-d-', 'c---b-a-9-a-b---', 'a-b-c-d-e---d---', 'b---------------'],
      bass: 'r.r.r.r.r.r.o.5.', arp: '13581358', pad: 1,
      drum: 'c.ssx.s.x.ssx.s.x.ssx.s.x.ssx.s.x.ssx.s.x.ssx.s.x.ssx.s.x.sssssss' },
    galilea: { v: 2, bpm: 164, root: 45, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 0, 5, 6, 3, 3, 4, 4], lead: 'saw',
      mel: ['7-6-7-8-9---8-7-', '6-5-6-7-8---7-6-', 'a---9-8-7-8-9-7-', '9---8-7-6---4---', '7-8-9-a-b-a-9-8-', '9-8-7-8-9---a---', 'b---a-9-8---6---', '8---------------'],
      bass: 'r.rrr.rrr.rrr.rr', arp: '1358531813585318',
      drum: 'c..hs.hxx.hhs.h.x..hs.hxx.hhs.h.x..hs.hxx.hhs.h.x..hs.hxx.hhssss' },
    catacumbas: { v: 2, bpm: 128, root: 52, scale: [0, 1, 3, 5, 7, 8, 10], prog: [0, 0, 1, 0, 5, 5, 1, 0], lead: 'tri',
      mel: ['7-----8---7---6-', '7-----------4---', '7-----8---9---8-', '7---------------', 'a-----9---8---7-', '8---9---a---b---', 'a---9---8-------', '7---------------'],
      bass: 'r..r..r.r..r.o..', arp: '1...5...8...5...', pad: 1,
      drum: 'x.....h.s..x..h.x.....h.s..x.sh.' },
    monasterio: { v: 2, bpm: 116, root: 50, scale: [0, 2, 3, 5, 7, 9, 10], prog: [0, 3, 6, 0, 2, 3, 4, 0], lead: 'tri', bells: 1, pad: 1,
      mel: ['7---8---9-------', 'a---9---8---7---', '6---7---8---6---', '7---------------', '9---a---b---9---', 'a---b---c---a---', 'b---a---9---8---', '7---------------'],
      bass: 'r...r.o.r...r.5.', arp: '1.3.5.8.5.3.1.3.',
      drum: 'c...h...s...h.h.x...h.x.s...h.hh' },
    celestial: { v: 2, bpm: 144, root: 50, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 4, 5, 3, 0, 4, 3, 4], lead: 'saw', pad: 1,
      mel: ['7---8-9-b---9---', 'b---a-9-8---b---', 'c---b-a-9---8---', 'a---9-8-7---8---', '7-9-b-e-d---b---', 'd---c-b-a-9-8-9-', 'a---b-c-b-a-9-8-', '9---8---7-------'],
      bass: 'r.r.o.r.r.r.o.5.', arp: '1358853113588531',
      drum: 'c.h.s.hxx.h.s.h.x.h.s.hxx.h.s.h.x.h.s.hxx.h.s.h.x.h.s.hxx.s.s.ss' },
    win: { bpm: 100, scale: [0, 2, 4, 5, 7, 9, 11, 12], root: 48, mel: '0.2.4.7.|.......|5.4.5.7.|.......|', bass: '0.......|3.......|4.......|0.......', drum: '................', pad: 1 },
  };
  // variantes para los escenarios nuevos (música sintetizada de respaldo)
  SONGS.poenari = Object.assign({}, SONGS.juicio, { root: 45, bpm: 160 });
  SONGS.sofia = Object.assign({}, SONGS.monasterio, { root: 48, bpm: 124 });
  SONGS.guerra = Object.assign({}, SONGS.juicio, { root: 52, bpm: 168, lead: 'square' });
  SONGS.kosovo = Object.assign({}, SONGS.constantinopla, { root: 47, bpm: 142 });
  SONGS.athos2 = Object.assign({}, SONGS.celestial, { root: 45, bpm: 132, lead: 'tri' });
  SONGS.valaam = Object.assign({}, SONGS.galilea, { root: 50, bpm: 120 });
  SONGS.smederevo = Object.assign({}, SONGS.constantinopla, { root: 46, bpm: 150 });
  SONGS.meteora = Object.assign({}, SONGS.celestial, { root: 47, bpm: 126 });
  SONGS.naufragio = Object.assign({}, SONGS.juicio, { root: 44, bpm: 172 });
  Au.music = function (name) {
    if (!this.ctx) { this.want = name; return; }
    if (this.curSong === name) return;
    this.stopMusic();
    const s = SONGS[name];
    if (!s) return;
    if (s.v === 2) return this.music2(name, s);
    this.curSong = name;
    const step = 60 / s.bpm / 2;
    const mel = s.mel.replace(/\|/g, ''), bass = s.bass.replace(/\|/g, ''), drum = s.drum;
    let i = 0, next = this.ctx.currentTime + 0.1;
    const note = (d) => s.root + s.scale[+d % 8] + (+d >= 8 ? 12 : 0);
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const tick = () => {
      if (!this.ctx) return;
      while (next < this.ctx.currentTime + 0.25) {
        const delay = next - this.ctx.currentTime;
        const m = mel[i % mel.length];
        if (m && m !== '.') {
          const f = hz(note(m) + 12);
          this.tone({ f, type: 'square', dur: step * 1.8, vol: 0.05, lp: 2200, delay, dest: this.musG });
          this.tone({ f: f * 2, type: 'triangle', dur: step * 1.4, vol: 0.02, delay, dest: this.musG });
        }
        if (i % 2 === 0) {
          const b = bass[(i / 2) % bass.length];
          if (b && b !== '.') this.tone({ f: hz(note(b) - 12), type: 'triangle', dur: step * 3.5, vol: 0.12, delay, dest: this.musG });
        }
        const d = drum[i % drum.length];
        if (d === 'x') this.tone({ f: 110, f2: 40, type: 'sine', dur: 0.18, vol: 0.22, delay, dest: this.musG });
        else if (d === 's') this.noise({ dur: 0.12, vol: 0.13, ft: 'bandpass', f: 1800, q: 0.8, delay, dest: this.musG });
        else if (d === 'h') this.noise({ dur: 0.03, vol: 0.05, ft: 'highpass', f: 7000, delay, dest: this.musG });
        if (s.pad && i % 32 === 0) {
          const r = hz(s.root + 12);
          for (const k of [1, 1.5, 2]) this.tone({ f: r * k, type: 'sawtooth', dur: step * 30, vol: 0.012, a: 0.6, lp: 900, delay, dest: this.musG });
        }
        i++;
        next += step;
      }
    };
    tick();
    this.musTimer = setInterval(tick, 60);
  };
  // secuenciador v2: semicorcheas, progresión de acordes, bajo, arpegio, voz principal y batería
  Au.music2 = function (name, s) {
    this.curSong = name;
    const ctx = this.ctx, G = this.musG, step = 60 / s.bpm / 4;
    const sc = s.scale, N = (n) => s.root + sc[((n % 7) + 7) % 7] + 12 * Math.floor(n / 7);
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const dig = (ch) => (ch >= '0' && ch <= '9' ? +ch : ch.charCodeAt(0) - 87);
    const mel = s.mel.join(''), bars = s.prog.length, drum = s.drum, bass = s.bass, arp = s.arp || '';
    const AT = { '1': 0, '3': 2, '5': 4, '8': 7 };
    const lead = (f, dur, delay) => {
      if (s.lead === 'square') {
        this.tone({ f, type: 'square', dur, vol: 0.038, a: 0.008, lp: 2600, delay, dest: G });
        this.tone({ f: f * 2, type: 'triangle', dur: dur * 0.8, vol: 0.016, delay, dest: G });
      } else if (s.lead === 'tri') {
        this.tone({ f, type: 'triangle', dur: dur * 1.2, vol: 0.08, a: 0.02, delay, dest: G, rev: 1 });
        this.tone({ f: f * 2, type: 'sine', dur, vol: 0.022, a: 0.02, delay, dest: G });
      } else {
        for (const d of [-7, 7]) this.tone({ f: f * Math.pow(2, d / 1200), type: 'sawtooth', dur, vol: 0.026, a: 0.01, lp: 3000, delay, dest: G });
        this.tone({ f: f / 2, type: 'square', dur: dur * 0.7, vol: 0.012, lp: 1400, delay, dest: G });
      }
    };
    let i = 0, next = ctx.currentTime + 0.1;
    const tick = () => {
      if (!this.ctx || this.curSong !== name) return;
      while (next < ctx.currentTime + 0.25) {
        const delay = next - ctx.currentTime, pos = i % 16, ch = s.prog[Math.floor(i / 16) % bars];
        const m = mel[i % mel.length];
        if (m && m !== '.' && m !== '-') {
          let L = 1;
          while (L < 32 && mel[(i + L) % mel.length] === '-') L++;
          lead(hz(N(dig(m)) + 12), Math.max(step * 1.6, L * step * 0.95), delay);
        }
        const b = bass[pos];
        if (b && b !== '.') {
          const n = b === '5' ? N(ch + 4) - 24 : N(ch) - 24 + (b === 'o' ? 12 : 0);
          this.tone({ f: hz(n), type: 'sawtooth', dur: step * 1.7, vol: 0.06, a: 0.004, lp: 520, delay, dest: G });
          this.tone({ f: hz(n), type: 'triangle', dur: step * 1.9, vol: 0.1, delay, dest: G });
        }
        const a = arp[pos % arp.length];
        if (a && AT[a] !== undefined) this.tone({ f: hz(N(ch + AT[a]) + 12), type: 'square', dur: step * 0.9, vol: 0.011, lp: 2000, delay, dest: G });
        if (pos === 0) {
          if (s.pad) for (const k of [0, 2, 4]) this.tone({ f: hz(N(ch + k)), type: 'sawtooth', dur: step * 15, vol: 0.011, a: 0.3, lp: 1100, delay, dest: G });
          if (s.bells && (i / 16) % 2 === 0) this.bell(hz(N(ch) + 12), 0.03, delay);
        }
        const d = drum[i % drum.length];
        if (d === 'x' || d === 'c') {
          this.tone({ f: 130, f2: 42, type: 'sine', dur: 0.17, vol: 0.3, delay, dest: G });
          this.noise({ dur: 0.02, vol: 0.06, ft: 'highpass', f: 3000, delay, dest: G });
        }
        if (d === 'c') this.noise({ dur: 1.1, vol: 0.07, ft: 'highpass', f: 4500, delay, dest: G });
        else if (d === 's') { this.noise({ dur: 0.13, vol: 0.15, ft: 'bandpass', f: 1900, q: 0.7, delay, dest: G }); this.tone({ f: 200, f2: 150, type: 'triangle', dur: 0.06, vol: 0.06, delay, dest: G }); }
        else if (d === 'h') this.noise({ dur: 0.025, vol: 0.045, ft: 'highpass', f: 8000, delay, dest: G });
        else if (d === 'o') this.noise({ dur: 0.14, vol: 0.05, ft: 'highpass', f: 7000, delay, dest: G });
        i++;
        next += step;
      }
    };
    tick();
    this.musTimer = setInterval(tick, 50);
  };
  Au.stopMusic = function () {
    if (this.musTimer) clearInterval(this.musTimer);
    this.musTimer = null;
    this.curSong = null;
  };
})();
