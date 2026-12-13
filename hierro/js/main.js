// Super Bible Bros — menús, flujo de juego y bucle principal.
(function () {
  'use strict';
  const { clamp } = H;
  const TAU = Math.PI * 2;
  const txt = H.txt, rr = H.roundRect;
  const L = H.L;
  const ORDER = ['miguel', 'gabriel', 'rafael', 'jorge', 'constantino', 'balduino', 'vlad', 'esteban', 'nevski', 'peresvet', 'templario', 'pedro', 'andres', 'santiago', 'mateo', 'felipe', 'bartolome', 'tadeo', 'matias', 'santiagojusto', 'pablo', 'juan', 'marcos', 'lucas', 'nicolas', 'basilio', 'david', 'salomon', 'melquisedec', 'jonas', 'moises', 'elias', 'sanson', 'ilya', 'sergio', 'espiridon', 'crisostomo', 'simon', 'teologo', 'tomas'];
  const DEMON_ORDER = ['diablillo', 'bruto', 'espectro'];

  // ---------- preparación ----------
  for (const k in H.CHARS) H.CHARS[k].moves = H.buildMoves(H.CHARS[k]);
  for (const k in H.DEMONS) H.DEMONS[k].moves = H.buildMoves(H.DEMONS[k]);
  for (const k in H.VILLAINS || {}) H.VILLAINS[k].moves = H.buildMoves(H.VILLAINS[k]);
  const defOf = (id) => H.CHARS[id] || H.DEMONS[id] || (H.VILLAINS && H.VILLAINS[id]);
  const locked = (id) => !!(H.Story && H.Story.isLocked(id));
  const unlockedOrder = () => ORDER.filter((id) => !locked(id));
  const appOf = (id, alt) => { const d = defOf(id); return alt && d.alts && d.alts[alt - 1] ? Object.assign({}, d.app, d.alts[alt - 1]) : d.app; };

  // ---------- lienzo ----------
  const cv = document.getElementById('game');
  const ctx = cv.getContext('2d');
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const ww = window.innerWidth, wh = window.innerHeight;
    const s = Math.min(ww / H.W, wh / H.HT);
    cv.style.width = Math.floor(H.W * s) + 'px';
    cv.style.height = Math.floor(H.HT * s) + 'px';
    H.SS = Math.max(0.5, Math.min(2, s * dpr));
    cv.width = Math.round(H.W * H.SS);
    cv.height = Math.round(H.HT * H.SS);
  }
  H.SS = 1;
  resize();
  addEventListener('resize', resize);
  const mouse = H.Input.mouse;
  function toLogical(e) {
    const r = cv.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * H.W, ((e.clientY - r.top) / r.height) * H.HT];
  }
  cv.addEventListener('pointermove', (e) => {
    const p = toLogical(e);
    // arrastrar con el dedo: para las listas que se desplazan (menú de la historia)
    if (e.pointerType === 'touch') { if (mouse.down) { mouse.drag = (mouse.drag || 0) + (p[1] - mouse.lastY); mouse.lastY = p[1]; } return; }
    mouse.x = p[0]; mouse.y = p[1]; mouse.moved = true;
  });
  // pointerdown sirve para ratón y para toques (móvil)
  cv.addEventListener('pointerdown', (e) => { const p = toLogical(e); mouse.x = p[0]; mouse.y = p[1]; mouse.clicked = true; mouse.down = true; mouse.lastY = p[1]; mouse.touch = e.pointerType === 'touch'; if (mouse.touch) mouse.moved = true; H.Audio.unlock(); });
  const up = () => { mouse.down = false; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  // rueda del ratón (listas que se desplazan)
  cv.addEventListener('wheel', (e) => { mouse.wheel = (mouse.wheel || 0) + e.deltaY; e.preventDefault(); }, { passive: false });
  cv.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------- utilidades de UI ----------
  let hoverAny = false;
  function hit(x, y, w, h) { return mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h; }
  function clicked(x, y, w, h) { const c = mouse.clicked && hit(x, y, w, h); if (c) mouse.clicked = false; return c; }
  function button(c, label, x, y, w, h, sel, opts) {
    const hov = hit(x, y, w, h);
    if (hov) hoverAny = true;
    H.P5.button(c, label, x, y, w, h, sel || hov, opts);
    return clicked(x, y, w, h);
  }
  function bgHoly(c, t, tint) { H.P5.bg(c, t, tint && typeof tint === 'string' ? tint : 'red'); }
  function cross(c, x, y, s, color) {
    c.fillStyle = color || '#d9b44a';
    c.fillRect(x - s * 0.12, y - s * 0.5, s * 0.24, s);
    c.fillRect(x - s * 0.36, y - s * 0.28, s * 0.72, s * 0.2);
    c.fillRect(x - s * 0.26, y + s * 0.08, s * 0.52, s * 0.14);
    c.save(); c.translate(x, y + s * 0.32); c.rotate(-0.35); c.fillRect(-s * 0.22, -s * 0.06, s * 0.44, s * 0.12); c.restore();
  }

  // ---------- escenas ----------
  let scene = null;
  let sceneLock = 0;
  H.curScene = () => scene;
  const go = (H.go = (s) => { scene = s; mouse.clicked = false; sceneLock = 8; if (s.enter) s.enter(); });
  // consume la entrada que siga pulsada al cambiar de escena (evita que una tecla "atraviese" dos menús)
  function drainInput() {
    H.Input.nav();
    H.Input.devNav('kb1'); H.Input.devNav('kb2');
    H.Input.pads.forEach((p, j) => H.Input.devNav('pad' + j));
  }

  // ===== Título =====
  function Title() {
    let sel = 0, t = 0;
    const opts = () => [
      { id: 'vs', label: L('Combate', 'Versus') },
      { id: 'story', label: L('Historia', 'Story') },
      { id: 'classic', label: L('Clásico: La Buena Batalla', 'Classic: The Good Fight') },
      { id: 'training', label: L('Entrenamiento', 'Training') },
      { id: 'controls', label: L('Controles', 'Controls') },
      { id: 'options', label: L('Opciones', 'Options') },
      ...(H.fullscreen && H.fullscreen.can ? [{ id: 'fs', label: H.fullscreen.is() ? L('Salir de pantalla completa', 'Exit fullscreen') : L('Pantalla completa', 'Fullscreen') }] : []),
      { id: 'lang', label: H.settings.lang === 'en' ? 'Español' : 'English', lang: true },
      { id: 'vlad', label: L('Volver a VLAD', 'Back to VLAD') },
    ];
    const act = (id) => {
      H.Audio.sfx('select');
      if (id === 'vs') go(CharSelect('vs'));
      else if (id === 'story') go(H.Story.Menu());
      else if (id === 'classic') go(CharSelect('classic'));
      else if (id === 'training') go(CharSelect('training'));
      else if (id === 'controls') go(Controls());
      else if (id === 'options') go(Options());
      else if (id === 'fs') H.fullscreen.toggle();
      else if (id === 'lang') { H.settings.lang = H.settings.lang === 'en' ? 'es' : 'en'; H.save(); if (H.touch) H.touch.refresh(); }
      else if (id === 'vlad') location.href = window.HIERRO_HOME || (/\/hierro\//.test(location.pathname) ? '../index.html' : 'https://orthodox-vlad.vercel.app'); // desplegado aparte: enlace al sitio de VLAD
    };
    return {
      enter() { H.Audio.music('title'); },
      update() {
        t++;
        const n = H.Input.nav(), o = opts();
        if (n.up) { sel = (sel + o.length - 1) % o.length; H.Audio.sfx('menu'); }
        if (n.down) { sel = (sel + 1) % o.length; H.Audio.sfx('menu'); }
        if (n.ok) act(o[sel].id);
      },
      render(c) {
        const P5 = H.P5;
        bgHoly(c, t);
        // santo destacado a la derecha (cambia cada pocos segundos)
        const per = 300, FEAT = ORDER.filter((id) => !locked(id)), k0 = Math.floor(t / per) % FEAT.length, ft = t % per;
        const k = ORDER.indexOf(FEAT[k0]);
        const d = defOf(ORDER[k]);
        const slide = ft < 18 ? (18 - ft) * 40 : 0;
        c.save();
        c.fillStyle = P5.BLK; P5.para(c, 700 + slide, 40, 560, 600, 80); c.fill();
        c.save(); P5.para(c, 712 + slide, 52, 536, 576, 78); c.clip();
        P5.cardBg(c, 600 + slide, 40, 760, 600);
        P5.drawCut(c, d.app, 990 + slide, 652, 30, { below: 6, bust: ORDER[k] });
        c.restore();
        c.restore();
        c.save(); c.translate(1000 + slide * 0.5, 655); c.rotate(-0.06);
        c.fillStyle = P5.BLK; P5.para(c, -230, -44, 460, 62, 12); c.fill();
        { const nm = H.T(d.name).toUpperCase(); P5.ransom(c, nm, 0, 0, Math.min(34, 640 / nm.length), { align: 'center' }); }
        c.restore();
        // título
        c.save(); c.translate(52, 96); c.rotate(-0.05);
        c.fillStyle = P5.BLK; P5.para(c, -30, -78, 610, 178, 22); c.fill();
        P5.ransom(c, 'SUPER BIBLE', 0, 0, 62, { seed: 11 });
        P5.ransom(c, 'BROS', 150, 84, 78, { seed: 5 });
        P5.star(c, 470, 50, 26, P5.RED); P5.star(c, 470, 50, 12, '#fff');
        c.restore();
        txt(c, L('BATALLA DE LOS SANTOS', 'BATTLE OF THE SAINTS'), 70, 236, 24, '#fff', 'left');
        // menú en diagonal
        const o = opts();
        hoverAny = false;
        o.forEach((op, i) => {
          const x = 70 + i * 16, y = 292 + i * (o.length > 8 ? 42 : o.length > 7 ? 47 : o.length > 6 ? 50 : 56), on = i === sel;
          const w = Math.max(240, op.label.length * 17 + 60);
          if (hit(x - 10, y - 40, w, 52)) { if (mouse.moved) sel = i; hoverAny = true; }
          c.save(); c.translate(x, y); c.rotate(-0.06);
          if (on) {
            const j = Math.sin(t * 0.2) * 2;
            c.fillStyle = '#fff'; P5.shard(c, -18 + j, -44, w + 30, 56, 7 + i); c.fill();
            c.fillStyle = P5.BLK; P5.shard(c, -10, -40, w + 10, 48, 3 + i); c.fill();
            P5.star(c, -26, -16, 13, P5.RED);
            c.font = '40px ' + H.FONT; c.textAlign = 'left'; c.fillStyle = '#fff'; c.fillText(op.label.toUpperCase(), 6, 0);
          } else {
            c.font = '32px ' + H.FONT; c.textAlign = 'left'; c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = P5.BLK;
            c.strokeText(op.label.toUpperCase(), 6, -4); c.fillStyle = op.lang ? '#ffd23a' : '#fff'; c.fillText(op.label.toUpperCase(), 6, -4);
          }
          c.restore();
          if (clicked(x - 10, y - 40, w, 52)) act(op.id);
        });
        P5.note(c, L('«El hierro se afila con el hierro, y el hombre con el trato de su prójimo» — Prov. 27:17', '“Iron sharpens iron, and one man sharpens another” — Prov. 27:17'), 24, H.HT - 18, 17, '#fff', 'left', 640);
        txt(c, L('por Carlos Davila', 'by Carlos Davila'), H.W - 20, H.HT - 14, 15, '#fff', 'right');
      },
    };
  }

  // ===== Selección de personajes =====
  function devName(d) {
    if (d === 'kb1') return H.touch && H.touch.on ? L('Táctil', 'Touch') : L('Teclado 1', 'Keyboard 1');
    if (d === 'kb2') return L('Teclado 2', 'Keyboard 2');
    if (d && d.startsWith('pad')) return L('Mando ', 'Pad ') + (+d.slice(3) + 1);
    return '';
  }
  const lastSetup = { slots: null };
  // selección de personaje + lista de movimientos (tecla M, Tab o botón Y del mando)
  function CharSelect(mode) {
    const S = CharSelect0(mode);
    let ml = null, padPrev = true, mT = 0;
    const u0 = S.update, r0 = S.render;
    S.update = function () {
      mT++;
      const tp = H.Input.tapped || {};
      const pad = H.Input.pads.some((p) => p && p.buttons[3] && p.buttons[3].pressed);
      const tog = tp.KeyM || tp.Tab || (pad && !padPrev);
      padPrev = pad;
      if (ml) {
        const n = H.Input.nav();
        if (tog || n.ok || n.back || tp.Escape || tp.Enter || mouse.clicked) { ml = null; H.Audio.sfx('back'); this.escHeld = true; this.entHeld = true; mouse.clicked = false; }
        return;
      }
      if (tog) { const id = H._csHov || H._csCur || H._csPick; if (id && H.CHARS[id]) { ml = id; H.Audio.sfx('select'); return; } }
      H._csHov = null;
      return u0.call(this);
    };
    S.render = function (c) {
      H._csCur = null;
      r0.call(this, c);
      if (!ml && button(c, L('Ver movimientos (M / Y)', 'Move list (M / Y)'), 30, 432, 230, 34, false, { size: 16 })) { const id = H._csHov || H._csPick || H._csCur; if (id && H.CHARS[id]) { ml = id; H.Audio.sfx('select'); } }
      if (ml) H.drawMoveList(c, H.CHARS[ml], mT, H.CHARS[ml].app);
    };
    return S;
  }
  function CharSelect0(mode) {
    let t = 0;
    const isVS = mode === 'vs', isTr = mode === 'training', isCl = mode === 'classic';
    const slots = [];
    if (isVS && lastSetup.slots) lastSetup.slots.forEach((s) => slots.push(Object.assign({}, s, { ready: s.type === 'cpu' ? true : !!s.char })));
    else {
      slots.push({ type: 'human', dev: 'kb1', char: null, alt: 0, lvl: 3, ready: false, cx: 0, cy: 0 });
      if (isVS) slots.push({ type: 'cpu', dev: null, char: null, alt: 1, lvl: 3, ready: true, cx: 1, cy: 0 });
      if (isTr) slots.push({ type: 'cpu', dev: null, char: 'diablillo', alt: 0, lvl: 0, ready: true, cx: 0, cy: 0 });
      if (isVS) { slots.push({ type: 'off', lvl: 3, alt: 2 }); slots.push({ type: 'off', lvl: 3, alt: 3 }); }
    }
    let active = 0;
    let lockMsg = 0, lockId = null;
    // la rejilla se ensancha cuando hay más santos, para que siempre quepan en tres filas
    // la última tarjeta es «Al azar»
    const IDS = ORDER.concat(['random']);
    const COLS = Math.max(9, Math.ceil(IDS.length / 3)), ROWS = Math.ceil(IDS.length / COLS), STEP = Math.floor(1080 / COLS);
    const cards = IDS.map((id, i) => ({ id, x: 30 + (i % COLS) * STEP, y: 72 + Math.floor(i / COLS) * 118, w: STEP - 8, h: 112 }));
    // elige al personaje (al azar: uno que nadie más tenga, si se puede)
    function choose(s, id) {
      // al azar: el personaje se sortea de verdad al empezar el combate y no se muestra antes
      if (id !== 'random' && locked(id)) { H.Audio.sfx('back'); lockMsg = 90; lockId = id; return; }
      s.rnd = id === 'random';
      if (s.rnd) id = rollFree(s);
      s.char = id; s.ready = true;
      s.alt = slots.filter((q) => q !== s && q.char === id).length ? (slots.indexOf(s) % 3) + 1 : 0;
      H.Audio.sfx('select');
    }
    function rollFree(s, list) {
      const taken = (list || slots).filter((q) => q !== s && q.char && !q.rnd).map((q) => q.char);
      const OK = unlockedOrder();
      const free = OK.filter((c) => !taken.includes(c));
      return H.pick(free.length ? free : OK);
    }
    // demonios: columna aparte a la derecha (sólo CPU)
    const dcards = DEMON_ORDER.map((id, i) => ({ id, x: 1146, y: 72 + i * 118, w: 104, h: 112, demon: true }));
    const showDemons = !isCl;
    function cardAt(cx, cy) { return cards[Math.min(cards.length - 1, cy * COLS + cx)]; }
    function humans() { return slots.filter((s) => s.type === 'human'); }
    function allReady() {
      const on = slots.filter((s) => s.type !== 'off');
      if (on.length < (isCl ? 1 : 2)) return false;
      return humans().length > 0 && humans().every((s) => s.char);
    }
    function usedDevs() { return new Set(slots.filter((s) => s.type === 'human').map((s) => s.dev)); }
    function cycleType(i) {
      const s = slots[i];
      if (isCl) return;
      if (isTr && i === 0) return;
      const order = isTr ? ['cpu'] : i === 0 ? ['human', 'cpu'] : ['cpu', 'human', 'off'];
      let k = order.indexOf(s.type);
      s.type = order[(k + 1) % order.length];
      if (s.type === 'human') {
        const used = usedDevs();
        const devs = ['kb1', 'kb2'].concat(H.Input.pads.map((p, j) => 'pad' + j));
        s.dev = devs.find((d) => !used.has(d) || d === s.dev) || 'kb2';
        s.char = null; s.ready = false; s.cx = 0; s.cy = 0;
      } else s.ready = true;
      H.Audio.sfx('menu');
    }
    function cycleDev(i) {
      const s = slots[i];
      if (s.type !== 'human') return;
      const used = usedDevs();
      const devs = ['kb1', 'kb2'].concat(H.Input.pads.map((p, j) => 'pad' + j));
      let k = devs.indexOf(s.dev);
      for (let n = 0; n < devs.length; n++) { k = (k + 1) % devs.length; if (!used.has(devs[k]) || devs[k] === s.dev) break; }
      s.dev = devs[k];
      H.Audio.sfx('menu');
    }
    function proceed() {
      if (!allReady()) return;
      H.Audio.sfx('select');
      const picks = slots.map((s, i) => Object.assign({}, s, { port: i })).filter((s) => s.type !== 'off');
      for (const p of picks) if (p.rnd) { p.char = null; }
      for (const p of picks) if (p.rnd) { p.char = rollFree(p, picks); p.alt = picks.some((q) => q !== p && q.char === p.char) ? (p.port % 3) + 1 : 0; }
      for (const p of picks) if (!p.char || locked(p.char)) p.char = rollFree(p, picks);
      if (isVS) lastSetup.slots = slots.map((s) => Object.assign({}, s));
      if (isCl) go(Difficulty(picks[0]));
      else go(StageSelect(mode, picks));
    }
    return {
      entHeld: true, escHeld: true,
      enter() { H.Audio.music('title'); },
      update() {
        t++;
        H.Input.kb2Active = slots.some((s) => s.type === 'human' && s.dev === 'kb2');
        // unirse con un mando
        H.Input.pads.forEach((p, j) => {
          const dev = 'pad' + j;
          if (usedDevs().has(dev) || isCl && slots[0].dev !== 'kb1') return;
          if (p.buttons[9] && p.buttons[9].pressed || p.buttons[0] && p.buttons[0].pressed) {
            const s = slots.find((q, i) => q.type === 'off' && i > 0) || (isCl || isTr ? slots[0] : null);
            if (s && !s.joined) { s.type = 'human'; s.dev = dev; s.char = null; s.ready = false; s.cx = 0; s.cy = 0; s.joined = 8; H.Audio.sfx('select'); }
          }
        });
        // cursores por dispositivo
        slots.forEach((s, i) => {
          if (s.type !== 'human') return;
          if (s.joined) { s.joined--; return; }
          const n = H.Input.devNav(s.dev);
          if (!s.char) {
            const rowLen = (cy) => Math.min(COLS, IDS.length - cy * COLS);
            if (n.left) { s.cx = (s.cx + rowLen(s.cy) - 1) % rowLen(s.cy); H.Audio.sfx('menu'); }
            if (n.right) { s.cx = (s.cx + 1) % rowLen(s.cy); H.Audio.sfx('menu'); }
            if (n.up) { s.cy = (s.cy + ROWS - 1) % ROWS; s.cx = Math.min(s.cx, rowLen(s.cy) - 1); H.Audio.sfx('menu'); }
            if (n.down) { s.cy = (s.cy + 1) % ROWS; s.cx = Math.min(s.cx, rowLen(s.cy) - 1); H.Audio.sfx('menu'); }
            if (n.ok) choose(s, cardAt(s.cx, s.cy).id);
            if (n.back && s.dev !== 'kb2' && i === 0) { H.Audio.sfx('back'); go(Title()); }
          } else {
            if (n.back) { s.char = null; s.ready = false; H.Audio.sfx('back'); }
            else if (n.ok && i === 0) {
              const cpus = slots.filter((q) => q.type === 'cpu');
              if (allReady()) proceed();
              else if (cpus.length) { /* nada */ }
            }
            if (i === 0 && !isCl) {
              // el jugador 1 puede elegir a los CPU: arriba/abajo/izq/der mueven un cursor secundario
            }
          }
        });
        const n = Object.assign({}, H.Input.keys, H.Input.tapped);
        if ((n.Enter || n.NumpadEnter) && allReady() && !this.entHeld) proceed();
        this.entHeld = n.Enter || n.NumpadEnter;
        if (n.Escape && !this.escHeld) { H.Audio.sfx('back'); go(Title()); }
        this.escHeld = n.Escape;
      },
      render(c) {
        const P5 = H.P5;
        bgHoly(c, t);
        hoverAny = false;
        P5.header(c, isCl ? L('CLÁSICO: ELIGE A TU SANTO', 'CLASSIC: CHOOSE YOUR SAINT') : isTr ? L('ENTRENAMIENTO', 'TRAINING') : L('ELIGE A TU SANTO', 'CHOOSE YOUR SAINT'), 40, 52, 36);
        if (button(c, '◀ ' + L('Atrás', 'Back'), H.W - 170, 16, 140, 40, false, { size: 18 })) { H.Audio.sfx('back'); go(Title()); return; }
        const sk = 8;
        H._csPick = slots[0] && !slots[0].rnd && slots[0].char;
        // tarjetas
        cards.forEach((cd, i) => {
          if (cd.id === 'random') {
            const hov = hit(cd.x, cd.y, cd.w, cd.h);
            const on = hov || slots.some((s) => s.type === 'human' && !s.char && cardAt(s.cx, s.cy) === cd);
            c.save();
            if (on) { c.translate(cd.x + cd.w / 2, cd.y + cd.h / 2); c.scale(1.06, 1.06); c.rotate(-0.03); c.translate(-cd.x - cd.w / 2, -cd.y - cd.h / 2); }
            c.fillStyle = on ? '#fff' : P5.BLK; P5.para(c, cd.x - 3, cd.y - 3, cd.w + 6, cd.h + 6, sk); c.fill();
            c.save(); P5.para(c, cd.x, cd.y, cd.w, cd.h, sk); c.clip();
            P5.cardBg(c, cd.x - sk, cd.y, cd.w + 2 * sk, cd.h, on ? P5.RED : '#1a1a1e');
            c.save(); c.translate(cd.x + cd.w / 2, cd.y + cd.h / 2 - 8); c.rotate(Math.sin(t * 0.08) * 0.12); P5.ransom(c, '?', 0, 18, 64, { align: 'center', seed: 3 + ((t / 20) | 0) % 4 }); c.restore();
            c.fillStyle = on ? '#fff' : P5.BLK; c.fillRect(cd.x - sk, cd.y + cd.h - 22, cd.w + 2 * sk, 22);
            c.font = '16px ' + H.FONT; c.textAlign = 'center'; c.fillStyle = on ? P5.BLK : '#fff';
            c.fillText(L('AL AZAR', 'RANDOM'), cd.x + cd.w / 2 - 3, cd.y + cd.h - 5, cd.w - 6);
            c.restore(); c.restore();
            if (hov) hoverAny = true;
            if (clicked(cd.x, cd.y, cd.w, cd.h)) { const s = slots[active]; if (s && s.type !== 'off') choose(s, 'random'); }
            return;
          }
          const d = defOf(cd.id);
          const hov = hit(cd.x, cd.y, cd.w, cd.h);
          const mine = slots.some((s) => s.type === 'human' && !s.char && cardAt(s.cx, s.cy) === cd);
          const on = hov || mine;
          c.save();
          if (on) { c.translate(cd.x + cd.w / 2, cd.y + cd.h / 2); c.scale(1.06, 1.06); c.rotate(-0.03); c.translate(-cd.x - cd.w / 2, -cd.y - cd.h / 2); }
          c.fillStyle = on ? '#fff' : P5.BLK; P5.para(c, cd.x - 3, cd.y - 3, cd.w + 6, cd.h + 6, sk); c.fill();
          c.save(); P5.para(c, cd.x, cd.y, cd.w, cd.h, sk); c.clip();
          P5.cardBg(c, cd.x - sk, cd.y, cd.w + 2 * sk, cd.h, on ? P5.RED : i % 2 ? '#b80016' : '#9a0012');
          const lk = locked(cd.id);
          P5.drawCut(c, d.app, cd.x + cd.w / 2 + 4, cd.y + cd.h + 10, 7, { below: 6, bust: cd.id, silhouette: lk });
          if (lk) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(cd.x - sk, cd.y, cd.w + 2 * sk, cd.h); H.txt(c, '🔒', cd.x + cd.w / 2, cd.y + 50, 24, '#fff', 'center'); }
          c.fillStyle = on ? '#fff' : P5.BLK; c.fillRect(cd.x - sk, cd.y + cd.h - 22, cd.w + 2 * sk, 22);
          c.font = '16px ' + H.FONT; c.textAlign = 'center'; c.fillStyle = on ? P5.BLK : '#fff';
          if (lk) c.fillText(L('HISTORIA ', 'STORY ') + H.Story.lockChapter(cd.id), cd.x + cd.w / 2 - 3, cd.y + cd.h - 5, cd.w - 4); else c.fillText(d.card ? H.T(d.card).toUpperCase() : (d.short ? H.T(d.short) : H.T(d.name)).replace(/ ?(Arcángel|Archangel)|the |^San(to)? |^Saint /g, '').replace(/ (de|of) .*| el .*| the .*/, '').trim().toUpperCase(), cd.x + cd.w / 2 - 3, cd.y + cd.h - 5, cd.w - 4);
          c.restore();
          c.restore();
          if (hov) hoverAny = true;
          if (mine) H._csCur = cd.id;
          if (hov) H._csHov = cd.id;
          if (clicked(cd.x, cd.y, cd.w, cd.h)) {
            const s = slots[active];
            if (s && s.type !== 'off') choose(s, cd.id);
          }
        });
        // demonios (sólo CPU): columna a la derecha
        if (showDemons) {
          c.fillStyle = P5.BLK; c.fillRect(1131, 70, 4, 352);
          for (const cd of dcards) {
            const d = defOf(cd.id);
            const hov = hit(cd.x, cd.y, cd.w, cd.h);
            if (hov) hoverAny = true;
            c.save();
            if (hov) { c.translate(cd.x + cd.w / 2, cd.y + cd.h / 2); c.scale(1.06, 1.06); c.rotate(-0.03); c.translate(-cd.x - cd.w / 2, -cd.y - cd.h / 2); }
            c.fillStyle = hov ? '#fff' : P5.BLK; P5.para(c, cd.x - 3, cd.y - 3, cd.w + 6, cd.h + 6, 8); c.fill();
            c.save(); P5.para(c, cd.x, cd.y, cd.w, cd.h, 8); c.clip();
            P5.cardBg(c, cd.x - 8, cd.y, cd.w + 16, cd.h, '#2a0008');
            P5.drawCut(c, d.app, cd.x + cd.w / 2 + 4, cd.y + cd.h + 10, 7, { below: 6, bust: cd.id });
            c.fillStyle = hov ? '#fff' : P5.BLK; c.fillRect(cd.x - 8, cd.y + cd.h - 22, cd.w + 16, 22);
            c.font = '16px ' + H.FONT; c.textAlign = 'center'; c.fillStyle = hov ? P5.BLK : '#ff6a7a';
            c.fillText(H.T(d.name).toUpperCase(), cd.x + cd.w / 2 - 3, cd.y + cd.h - 5, cd.w - 6);
            c.restore();
            c.save(); c.translate(cd.x + cd.w - 22, cd.y + 12); c.rotate(0.12); c.fillStyle = P5.RED; c.fillRect(-20, -10, 40, 18); c.font = '13px ' + H.FONT; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('CPU', 0, 4); c.restore();
            c.restore();
            if (clicked(cd.x, cd.y, cd.w, cd.h)) {
              const s = slots[active];
              if (s && s.type === 'cpu') { s.char = cd.id; s.alt = 0; s.rnd = false; H.Audio.sfx('select'); }
              else H.Audio.sfx('back');
            }
          }
        }
        if (lockMsg > 0) {
          lockMsg--;
          c.save(); c.globalAlpha = Math.min(1, lockMsg / 15); c.translate(H.W / 2, 440); c.rotate(-0.02);
          c.fillStyle = P5.BLK; P5.para(c, -360, -30, 720, 46, 10); c.fill();
          H.txt(c, L('🔒 Se desbloquea en el modo Historia, capítulo ', '🔒 Unlocked in Story mode, chapter ') + H.Story.lockChapter(lockId), 0, 2, 20, '#fff', 'center');
          c.restore();
        }
        // cursores de jugadores
        slots.forEach((s, i) => {
          if (s.type !== 'human' || s.char) return;
          const cd = cardAt(s.cx, s.cy);
          const bob = Math.sin(t * 0.15 + i) * 3;
          const x = cd.x + 18 + i * 26, y = cd.y + 6 + bob;
          c.save(); c.translate(x, y); c.rotate(-0.15);
          c.fillStyle = P5.BLK; c.beginPath(); c.moveTo(-16, -14); c.lineTo(18, -14); c.lineTo(12, 12); c.lineTo(-12, 12); c.closePath(); c.fill();
          c.fillStyle = H.PORT_COLORS[i]; c.beginPath(); c.moveTo(-13, -11); c.lineTo(15, -11); c.lineTo(10, 9); c.lineTo(-10, 9); c.closePath(); c.fill();
          c.font = '17px ' + H.FONT; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('P' + (i + 1), 1, 6);
          c.restore();
          c.strokeStyle = H.PORT_COLORS[i]; c.lineWidth = 4; P5.para(c, cd.x - 5, cd.y - 5, cd.w + 10, cd.h + 10, sk); c.stroke();
        });
        // ranuras
        const sw = isVS ? 296 : 340, gap = 14, tot = slots.length * sw + (slots.length - 1) * gap;
        let sx = (H.W - tot) / 2;
        slots.forEach((s, i) => {
          const x = sx + i * (sw + gap), y = 476, h = 228;
          const col = H.PORT_COLORS[i];
          const isAct = i === active;
          c.fillStyle = isAct ? '#fff' : P5.BLK; P5.para(c, x - 4, y - 4, sw + 8, h + 8, 12); c.fill();
          c.save(); P5.para(c, x, y, sw, h, 12); c.clip();
          if (s.type === 'off') { c.fillStyle = '#1a1a1e'; c.fillRect(x - 20, y, sw + 40, h); }
          else P5.cardBg(c, x - 14, y, sw + 28, h, H.shade(col, -0.35));
          c.fillStyle = s.type === 'off' ? '#333' : col; c.fillRect(x - 14, y, sw + 28, 50);
          if (s.char && s.rnd) {
            // silueta misteriosa
            c.globalAlpha = 0.5; P5.drawCut(c, appOf('pedro', 0), x + sw * 0.3, y + h + 4, 11, { below: 6, silhouette: true, bust: 'pedro' }); c.globalAlpha = 1;
            P5.ransom(c, '?', x + sw * 0.3, y + h - 50, 90, { align: 'center', seed: 7 + i });
          } else if (s.char) {
            const d = defOf(s.char);
            P5.drawCut(c, appOf(s.char, s.alt), x + sw * 0.3, y + h + 4, 11, { below: 6, bust: s.char });
          }
          c.restore();
          if (clicked(x, y + 50, sw, h - 50)) { active = i; H.Audio.sfx('menu'); }
          // cabecera
          const lab = s.type === 'human' ? (isTr || isCl ? L('Jugador', 'Player') : 'P' + (i + 1)) : s.type === 'cpu' ? (isTr ? L('Muñeco', 'Dummy') : 'CPU') : L('Vacío (clic)', 'Empty (click)');
          if (button(c, lab, x + 8, y + 8, sw * 0.42, 34, false, { size: 18 })) { cycleType(i); active = i; }
          if (s.type === 'human') {
            if (button(c, devName(s.dev), x + sw * 0.46, y + 8, sw * 0.5, 34, false, { size: 15 })) cycleDev(i);
          } else if (s.type === 'cpu') {
            const lvTxt = isTr ? (s.lvl === 0 ? L('Quieto', 'Idle') : L('Nivel ', 'Level ') + s.lvl) : L('Nivel ', 'Level ') + s.lvl;
            if (button(c, '−', x + sw * 0.46, y + 8, 36, 34, false, { size: 20 })) { s.lvl = Math.max(isTr ? 0 : 1, s.lvl - 1); H.Audio.sfx('menu'); }
            txt(c, lvTxt, x + sw * 0.46 + 36 + (sw * 0.5 - 72) / 2, y + 33, 17, '#fff', 'center');
            if (button(c, '+', x + sw - 46, y + 8, 36, 34, false, { size: 20 })) { s.lvl = Math.min(9, s.lvl + 1); H.Audio.sfx('menu'); }
          }
          if (s.type === 'off') return;
          if (s.char && s.rnd) {
            c.save(); c.translate(x + sw * 0.66, y + 96); c.rotate(-0.06);
            c.fillStyle = P5.BLK; P5.para(c, -sw * 0.34, -26, sw * 0.68, 36, 8); c.fill();
            c.font = '22px ' + H.FONT; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(L('AL AZAR', 'RANDOM'), 0, 1, sw * 0.62);
            c.restore();
            P5.note(c, L('Se sabrá al empezar', 'Revealed at the start'), x + sw * 0.66, y + 128, 15, '#fff', 'center', sw * 0.62);
            if (s.type === 'human') { c.save(); c.translate(x + sw - 40, y + h - 70); c.rotate(-0.12); P5.ransom(c, L('¡LISTO!', 'READY!'), 0, 0, 20, { align: 'center', seed: 4 }); c.restore(); }
          } else if (s.char) {
            const d = defOf(s.char);
            const nm = H.T(d.name).toUpperCase();
            c.save(); c.translate(x + sw * 0.66, y + 96); c.rotate(-0.06);
            c.fillStyle = P5.BLK; P5.para(c, -sw * 0.34, -26, sw * 0.68, 36, 8); c.fill();
            c.font = '22px ' + H.FONT; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(nm, 0, 1, sw * 0.62);
            c.restore();
            if (d.title) P5.note(c, H.T(d.title), x + sw * 0.66, y + 128, 15, '#fff', 'center', sw * 0.62);
            if (!d.demon && d.alts && button(c, L('Color ▸', 'Color ▸'), x + sw * 0.5, y + h - 50, sw * 0.34, 34, false, { size: 15 })) { s.alt = (s.alt + 1) % (d.alts.length + 1); H.Audio.sfx('menu'); }
            if (s.type === 'human') { c.save(); c.translate(x + sw - 40, y + h - 70); c.rotate(-0.12); P5.ransom(c, L('¡LISTO!', 'READY!'), 0, 0, 20, { align: 'center', seed: 4 }); c.restore(); }
          } else {
            txt(c, s.type === 'cpu' ? L('AL AZAR', 'RANDOM') : L('ELIGE…', 'CHOOSE…'), x + sw / 2, y + 146, 30, 'rgba(255,255,255,.75)', 'center');
          }
        });
        // barra de listo: una franja grande, imposible de no ver (como en Smash)
        const rdy = allReady();
        if (rdy && !this.wasReady) { H.Audio.sfx('ultraReady'); this.readyT = 0; }
        this.wasReady = rdy;
        if (rdy) {
          const k = Math.min(1, (this.readyT = (this.readyT || 0) + 1) / 10), cx = H.W / 2 + 130, cy = 424, bw = 960 * (0.6 + 0.4 * k), bh = 92;
          const pulse = 0.5 + 0.5 * Math.sin(t * 0.2);
          const bx = cx - bw / 2, by = cy - bh / 2;
          if (hit(bx, by, bw, bh)) hoverAny = true;
          c.save(); c.translate(cx, cy); c.rotate(-0.025); c.translate(-cx, -cy);
          c.fillStyle = 'rgba(0,0,0,.55)'; P5.para(c, bx + 8, by + 10, bw, bh, 22); c.fill();
          c.fillStyle = '#fff'; P5.para(c, bx - 6, by - 6, bw + 12, bh + 12, 24); c.fill();
          c.fillStyle = P5.BLK; P5.para(c, bx, by, bw, bh, 22); c.fill();
          c.fillStyle = P5.RED; P5.para(c, bx + 8, by + 8, bw - 16, bh - 16, 20); c.fill();
          c.globalAlpha = 0.25 * pulse; c.fillStyle = '#fff'; P5.para(c, bx + 8, by + 8, bw - 16, bh - 16, 20); c.fill(); c.globalAlpha = 1;
          c.restore();
          if (k >= 1) {
            P5.ransom(c, L('¡A PELEAR!', "LET'S FIGHT!"), bx + 250, cy + 18, 50, { align: 'center', seed: 21 });
            // cómo seguir: teclas bien grandes
            const keyCap = (label, x, w) => {
              c.fillStyle = P5.BLK; c.fillRect(x + 3, cy - 20, w, 42);
              c.fillStyle = '#fff'; c.fillRect(x, cy - 23, w, 42);
              c.font = '24px ' + H.FONT; c.textAlign = 'center'; c.fillStyle = P5.BLK; c.fillText(label, x + w / 2, cy + 7);
              return x + w;
            };
            c.font = '22px ' + H.FONT; c.textAlign = 'left'; c.fillStyle = '#fff';
            if (H.touch && H.touch.on) {
              c.font = '30px ' + H.FONT; c.fillText(L('TOCA AQUÍ ▶', 'TAP HERE ▶'), bx + 520, cy + 10);
            } else {
              let x = bx + 470;
              c.fillText(L('PULSA', 'PRESS'), x, cy + 6); x += 78;
              x = keyCap('ENTER', x, 100) + 14;
              c.font = '22px ' + H.FONT; c.textAlign = 'left'; c.fillStyle = '#fff'; c.fillText(L('O', 'OR'), x, cy + 6); x += 30;
              x = keyCap(L('CLIC', 'CLICK'), x, 80) + 14;
              c.font = '30px ' + H.FONT; c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText('▶'.repeat(1 + ((t >> 4) % 3)), x, cy + 10);
            }
          }
          if (clicked(bx, by, bw, bh)) proceed();
        } else {
          P5.note(c, isCl ? L('Elige con las flechas + Z, o con el ratón.', 'Pick with the arrows + Z, or the mouse.') : L('Cada jugador elige con su control (Z o J / botón A). Haz clic en una ranura para elegir su personaje con el ratón.', 'Each player picks with their controls (Z or J / A button). Click a slot to pick its fighter with the mouse.'), H.W / 2 + 140, 456, 16, '#fff', 'center', 860);
        }
        cv.style.cursor = hoverAny ? 'pointer' : 'default';
      },
    };
  }

  // ===== Dificultad (Clásico) =====
  function Difficulty(pick) {
    let lvl = 3, t = 0;
    return {
      update() {
        t++;
        const n = H.Input.nav();
        if (n.left) { lvl = Math.max(1, lvl - 1); H.Audio.sfx('menu'); }
        if (n.right) { lvl = Math.min(9, lvl + 1); H.Audio.sfx('menu'); }
        if (n.ok) { H.Audio.sfx('select'); startClassic(pick, lvl); }
        if (n.back) { H.Audio.sfx('back'); go(CharSelect('classic')); }
      },
      render(c) {
        bgHoly(c, t);
        H.P5.ransom(c, L('LA BUENA BATALLA', 'THE GOOD FIGHT'), H.W / 2, 120, 56, { align: 'center' });
        c.font = 'italic 20px "EB Garamond", Georgia, serif'; c.fillStyle = 'rgba(255,240,210,.9)'; c.textAlign = 'center';
        c.fillText(L('«Pelea la buena batalla de la fe» — 1 Timoteo 6:12', '“Fight the good fight of faith” — 1 Timothy 6:12'), H.W / 2, 160);
        c.fillText(L('Ocho demonios, uno por cada pasión. Tienes 2 vidas en cada combate.', 'Eight demons, one for each passion. You have 2 stocks in each fight.'), H.W / 2, 200);
        txt(c, L('Dificultad', 'Difficulty'), H.W / 2, 290, 30, '#fff', 'center');
        for (let i = 1; i <= 9; i++) {
          const x = H.W / 2 - 4.5 * 70 + (i - 1) * 70;
          if (button(c, String(i), x, 320, 60, 60, i === lvl, { size: 28, bg: i === lvl ? 'rgba(' + (60 + i * 20) + ',40,40,.95)' : undefined })) { lvl = i; H.Audio.sfx('menu'); }
        }
        const desc = [L('Peregrino', 'Pilgrim'), L('Novicio', 'Novice'), L('Fiel', 'Faithful'), L('Diácono', 'Deacon'), L('Monje', 'Monk'), L('Asceta', 'Ascetic'), L('Confesor', 'Confessor'), L('Mártir', 'Martyr'), L('Padre del Desierto', 'Desert Father')][lvl - 1];
        txt(c, desc.toUpperCase(), H.W / 2, 430, 34, lvl >= 7 ? '#ffd0d0' : '#fff', 'center');
        if (button(c, L('¡Comenzar!', 'Begin!'), H.W / 2 - 150, 480, 300, 54, true, { size: 26 })) { H.Audio.sfx('select'); startClassic(pick, lvl); }
        if (button(c, '◀ ' + L('Atrás', 'Back'), 40, 40, 140, 40, false, { size: 18 })) go(CharSelect('classic'));
        if (pick.rnd) { H.P5.drawCut(c, appOf('pedro', 0), 200, 700, 11, { silhouette: true }); H.P5.ransom(c, '?', 200, 560, 150, { align: 'center', seed: 3 }); }
        else H.PX.portrait(c, appOf(pick.char, pick.alt), 200, 690, 11, 1, H.pose({ w: H.WPN[defOf(pick.char).app.wpn] ? H.WPN[defOf(pick.char).app.wpn].idle : 0 }), t);
      },
    };
  }

  // ===== Escenario y reglas =====
  const stagePreview = (st) => H.StageR.preview(st);
  // columnas en la selección de escenario: siempre 3 filas (incluida la carta de "al azar")
  const stageCols = (n) => Math.max(6, Math.ceil(((n || H.STAGES.length) + 1) / 3));
  function StageSelect(mode, picks) {
    const STG = H.STAGES.filter((st) => !st.storyOnly && !(H.Story && H.Story.stageLocked(st)));
    let sel = 0, t = 0, row = 0;
    const isTr = mode === 'training';
    const rules = H.settings;
    const TIMES = [0, 2, 3, 5, 7];
    const start = (st) => {
      H.Audio.sfx('go');
      startMatch({ mode, picks, stage: st, stocks: rules.stocks, time: isTr ? 0 : rules.time, ultraMode: rules.ultraMode });
    };
    return {
      update() {
        t++;
        const n = H.Input.nav();
        const N = STG.length + 1, SC = stageCols(STG.length);
        if (n.left) { if (row === 0) sel = (sel + N - 1) % N; else this.adj(row, -1); H.Audio.sfx('menu'); }
        if (n.right) { if (row === 0) sel = (sel + 1) % N; else this.adj(row, 1); H.Audio.sfx('menu'); }
        if (n.down) { if (row === 0 && sel + SC < N) sel += SC; else if (!isTr) row = Math.min(6, row + 1); H.Audio.sfx('menu'); }
        if (n.up) { if (row === 0 && sel >= SC) sel -= SC; else if (row > 0) row = row - 1; H.Audio.sfx('menu'); }
        if (n.ok && row === 0) start(sel === STG.length ? H.pick(STG) : STG[sel]);
        if (n.back) { H.Audio.sfx('back'); go(CharSelect(mode)); }
      },
      adj(r, d) {
        if (r === 1) rules.stocks = clamp(rules.stocks + d, 1, 5);
        if (r === 2) { let i = TIMES.indexOf(rules.time); i = (i + d + TIMES.length) % TIMES.length; rules.time = TIMES[i]; }
        if (r === 3) { const U = ['orb', 'meter', 'off']; rules.ultraMode = U[(U.indexOf(rules.ultraMode) + d + 3) % 3]; }
        if (r === 4) { const I = H.ITEM_FREQ; rules.items = I[(I.indexOf(rules.items) + d + I.length) % I.length]; }
        if (r === 5) { const O = H.Audio.songOptions ? H.Audio.songOptions() : ['random']; const k = Math.max(0, O.indexOf(rules.song || 'random')); rules.song = O[(k + d + O.length) % O.length]; }
        if (r === 6) rules.hazards = rules.hazards === false;
        H.save();
      },
      render(c) {
        const P5 = H.P5;
        bgHoly(c, t);
        hoverAny = false;
        P5.header(c, L('ELIGE EL ESCENARIO', 'CHOOSE A STAGE'), 40, 52, 36);
        if (button(c, '◀ ' + L('Atrás', 'Back'), H.W - 170, 16, 140, 40, false, { size: 18 })) { go(CharSelect(mode)); return; }
        const list = STG.concat([null]);
        const C = stageCols(STG.length), sk = 9, STEP = Math.floor(1200 / C), CW = STEP - 16;
        list.forEach((st, i) => {
          const col = i % C, rowi = Math.floor(i / C);
          const x = 40 + col * STEP, y = 92 + rowi * 146, w = CW, h = 128;
          const on = i === sel && row === 0;
          if (hit(x, y, w, h)) { if (mouse.moved) { sel = i; row = 0; } hoverAny = true; }
          c.save();
          if (on) { c.translate(x + w / 2, y + h / 2); c.scale(1.07, 1.07); c.rotate(-0.025); c.translate(-x - w / 2, -y - h / 2); }
          if (on) { c.fillStyle = P5.BLK; P5.para(c, x + 4, y + 6, w + 6, h + 6, sk); c.fill(); }
          c.fillStyle = on ? '#fff' : P5.BLK; P5.para(c, x - 4, y - 4, w + 8, h + 8, sk); c.fill();
          c.save(); P5.para(c, x, y, w, h, sk); c.clip();
          if (st) c.drawImage(stagePreview(st), x - sk, y, w + 2 * sk, h);
          else { P5.cardBg(c, x - sk, y, w + 2 * sk, h, '#2a0008'); P5.ransom(c, '?', x + w / 2, y + 86, 64, { align: 'center', seed: 2 }); }
          c.fillStyle = on ? '#fff' : P5.BLK; c.fillRect(x - sk, y + h - 26, w + 2 * sk, 26);
          c.font = (C > 6 ? '14px ' : '16px ') + H.FONT; c.textAlign = 'center'; c.fillStyle = on ? P5.BLK : '#fff';
          c.fillText((st ? H.T(st.name) : L('Al azar', 'Random')).toUpperCase(), x + w / 2 - 4, y + h - 7, w - 16);
          c.restore();
          if (st && st.big) { c.save(); c.translate(x + w - 30, y + 14); c.rotate(0.12); c.fillStyle = P5.RED; c.fillRect(-30, -12, 60, 22); c.font = '14px ' + H.FONT; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(L('GRANDE', 'BIG'), 0, 4); c.restore(); }
          c.restore();
          if (clicked(x, y, w, h)) start(st || H.pick(STG));
        });
        if (!isTr) {
          const ry = 584;
          const lbls = [
            [L('Vidas', 'Stocks'), String(rules.stocks)],
            [L('Tiempo', 'Time'), rules.time ? rules.time + ' min' : '∞'],
            [L('Ultra', 'Ultra'), { orb: L('Esfera', 'Orb'), meter: L('Medidor', 'Meter'), off: L('No', 'Off') }[rules.ultraMode] || L('Esfera', 'Orb')],
            [L('Objetos', 'Items'), H.itemFreqLabel(rules.items)],
            [L('Canción', 'Song'), H.Audio.songLabel ? H.Audio.songLabel(rules.song) : '—'],
            [L('Peligros', 'Hazards'), rules.hazards === false ? L('No', 'Off') : L('Sí', 'On')],
          ];
          lbls.forEach(([a, b], i) => {
            const x = 30 + i * 206, w = 194, hh = 62;
            const on = row === i + 1;
            c.save();
            if (on) { c.translate(x + w / 2, ry + hh / 2); c.rotate(-0.02); c.translate(-x - w / 2, -ry - hh / 2); c.fillStyle = P5.RED; P5.para(c, x + 6, ry + 6, w, hh, 12); c.fill(); }
            c.fillStyle = on ? '#fff' : P5.BLK; P5.para(c, x, ry, w, hh, 12); c.fill();
            c.font = '15px ' + H.FONT; c.textAlign = 'left'; c.fillStyle = on ? P5.BLK : '#fff'; c.fillText(a.toUpperCase(), x + 18, ry + 22, w - 40);
            c.textAlign = 'center'; c.font = '19px ' + H.FONT; c.fillStyle = on ? P5.RED : '#ffd0d0'; c.fillText(b.toUpperCase(), x + w / 2, ry + 50, w - 90);
            c.restore();
            if (button(c, '◀', x + 8, ry + 26, 34, 30, false, { size: 14 })) { this.adj(i + 1, -1); row = i + 1; }
            if (button(c, '▶', x + w - 40, ry + 26, 34, 30, false, { size: 14 })) { this.adj(i + 1, 1); row = i + 1; }
          });
          P5.note(c, L('↑↓ para cambiar las reglas · ←→ para ajustarlas', '↑↓ to pick a rule · ←→ to change it'), H.W / 2 + 160, 676, 16, '#fff', 'center');
        }
        cv.style.cursor = hoverAny ? 'pointer' : 'default';
      },
    };
  }

  // ===== Combate =====
  function buildPlayers(picks, training) {
    return picks.map((p) => {
      const d = defOf(p.char);
      const pl = { def: d, app: appOf(p.char, p.alt), port: p.port, team: p.port };
      if (p.type === 'human') pl.dev = p.dev;
      else if (training && p.lvl === 0) { pl.cpu = 1; pl.dummy = 'stand'; pl.label = L('Muñeco', 'Dummy'); }
      else pl.cpu = p.lvl;
      return pl;
    });
  }
  function startMatch(cfg) {
    const training = cfg.mode === 'training';
    const players = buildPlayers(cfg.picks, training);
    const ms = MatchScene({
      stage: cfg.stage, players, stocks: cfg.stocks, time: cfg.time, ultraMode: cfg.ultraMode, training,
      onEnd: (res) => go(Results(res, cfg)),
      onQuit: () => go(CharSelect(cfg.mode)),
      onRestart: () => startMatch(cfg),
    });
    go(ms);
  }
  function MatchScene(cfg) {
    const M = new H.Match(cfg);
    H.curMatch = M;
    return {
      M,
      update() {
        if (mouse.clicked && M.paused) { M.clickPause(mouse.x, mouse.y); mouse.clicked = false; }
        M.update();
      },
      render(c) { M.render(c); cv.style.cursor = M.paused ? 'default' : 'none'; },
    };
  }

  // ===== Resultados: los santos juntos =====
  function Results(res, cfg, extra) {
    let t = 0;
    extra = extra || {};
    const W = res.winner;
    const saints = res.fighters.filter((f) => !f.demon);
    const demons = res.fighters.filter((f) => f.demon);
    const kind = W.demon ? 'defeat' : demons.length ? 'victory' : H.pick(['hug', 'pray', 'heaven']);
    H.Audio.stopMusic();
    H.Audio.sfx(W.demon ? 'lose' : 'win');
    setTimeout(() => H.Audio.music(W.demon ? 'demon' : 'win'), 1800);
    const verse = {
      hug: [L('«El hierro se afila con el hierro, y el hombre con el trato de su prójimo»', '“Iron sharpens iron, and one man sharpens another”'), L('Proverbios 27:17', 'Proverbs 27:17')],
      pray: [L('«¡Mirad cuán bueno y cuán delicioso es habitar los hermanos juntos en armonía!»', '“Behold, how good and pleasant it is when brothers dwell in unity!”'), L('Salmo 133:1', 'Psalm 133:1')],
      heaven: [L('«Amaos los unos a los otros con amor fraternal»', '“Love one another with brotherly affection”'), L('Romanos 12:10', 'Romans 12:10')],
      victory: [L('«Resistid al diablo, y huirá de vosotros»', '“Resist the devil, and he will flee from you”'), L('Santiago 4:7', 'James 4:7')],
      defeat: [L('«Siete veces cae el justo, y vuelve a levantarse»', '“The righteous falls seven times and rises again”'), L('Proverbios 24:16', 'Proverbs 24:16')],
    }[kind];
    const caption = {
      hug: L('Sólo jugaban: al final, hermanos en Cristo.', 'They were only playing: brothers in Christ in the end.'),
      pray: L('Terminado el juego, oran juntos.', 'The game over, they pray together.'),
      heaven: L('En el Cielo todos celebran juntos.', 'In Heaven all celebrate together.'),
      victory: L('¡Los demonios huyen!', 'The demons flee!'),
      defeat: L('No te rindas: levántate y vuelve a luchar.', 'Do not give up: rise and fight again.'),
    }[kind];
    function back() {
      H.Audio.sfx('select');
      if (extra.next) return extra.next();
      if (cfg.mode === 'vs') go(CharSelect('vs'));
      else go(Title());
    }
    return {
      update() {
        t++;
        const n = H.Input.nav();
        if (t > 60 && (n.ok || n.start)) back();
      },
      render(c) {
        hoverAny = false;
        const dark = kind === 'defeat';
        bgHoly(c, t, dark ? 'black' : kind === 'heaven' ? 'white' : 'red');
        const gy = 560;
        // suelo / nubes
        if (kind === 'heaven' || kind === 'hug' || kind === 'pray') {
          c.fillStyle = 'rgba(255,255,255,.85)';
          for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(60 + i * 95, gy + 30 + Math.sin(i * 1.7) * 8, 70, 0, TAU); c.fill(); }
        } else {
          c.fillStyle = dark ? '#160810' : '#3a2a2a'; c.fillRect(0, gy, H.W, H.HT - gy);
        }
        const sc = 13;
        const list = kind === 'victory' ? saints : kind === 'defeat' ? res.order : res.order;
        const n = list.length;
        const cx = H.W / 2;
        if (kind === 'pray') {
          // icono / cruz de luz
          const g = c.createRadialGradient(cx, 250, 5, cx, 250, 160);
          g.addColorStop(0, 'rgba(255,245,200,.9)'); g.addColorStop(1, 'rgba(255,220,150,0)');
          c.fillStyle = g; c.beginPath(); c.arc(cx, 250, 160, 0, TAU); c.fill();
          cross(c, cx, 250, 90, '#e8c35a');
        }
        list.forEach((f, i) => {
          const app = f.app;
          let x = cx + (i - (n - 1) / 2) * (kind === 'hug' ? 120 : 190);
          let F = x < cx ? 1 : -1;
          if (n === 1) F = 1;
          let pose;
          const bob = Math.sin(t * 0.06 + i) * 1.5;
          if (kind === 'hug') {
            pose = H.pose({ fa1: 78, fa2: 55, ba1: 70, ba2: 60, t: 10, h: 8, fl1: 12, bl1: -12 });
            if (n > 2) pose = H.pose({ fa1: 100, fa2: -30, ba1: 60, ba2: 40, t: 2, h: Math.sin(t * 0.05 + i) * 5 });
          } else if (kind === 'pray') {
            pose = H.animAt('pray', 0, 1, 2, 3, {});
            F = x < cx ? 1 : -1;
          } else if (kind === 'heaven') {
            pose = i === 0 ? H.pose({ fa1: 175 + bob * 3, fa2: 0, ba1: 40, ba2: 40, t: -4, w: 0 }) : H.pose({ fa1: 140 + bob * 5, fa2: 20, ba1: -20, t: 2, h: -10 });
          } else if (kind === 'victory') {
            pose = i === 0 ? H.pose({ fa1: 178, fa2: 0, ba1: 20, ba2: 40, t: -6, h: -15, w: 0 }) : H.pose({ fa1: 150, fa2: 10, t: -2 });
          } else {
            pose = f.demon ? H.pose({ fa1: 170, fa2: 0, ba1: 160, t: -10, h: -20 }) : H.pose({ t: 30, h: 25, fa1: 10, ba1: -10, fl1: 30, fl2: -40 });
          }
          const y = gy + 10 + (kind === 'heaven' ? Math.sin(t * 0.04 + i) * 4 : 0);
          H.PX.portrait(c, app, x, y, sc / (app.scale || 1) * (i === 0 ? 1.08 : 1), F, pose, t, { wpn: kind === 'pray' || kind === 'hug' ? null : app.wpn });
          if (i === 0 && !f.demon) {
            c.fillStyle = '#ffd84a';
            for (let k = 0; k < 3; k++) { const a = t * 0.05 + (k * TAU) / 3; c.beginPath(); c.arc(x + Math.cos(a) * 40, y - 230 + Math.sin(a) * 10, 4, 0, TAU); c.fill(); }
          }
        });
        if (kind === 'victory') {
          // demonios cayendo al abismo
          demons.forEach((d, i) => {
            const k = Math.min(1, t / 150);
            const x = 150 + i * 120 + (i % 2 ? 900 : 0) - (i % 2 ? i * 60 : 0), y = 300 + k * 500 + i * 30;
            H.PX.portrait(c, d.app, x, y, 7, i % 2 ? -1 : 1, H.pose({ r: t * 4 + i * 50, fa1: 170, ba1: -150 }), t);
          });
        }
        // texto
        const title = W.demon ? L('Derrota', 'Defeat') : (cfg.mode === 'classic' && extra.title) || L('¡Gana ', '') + W.name + L('!', ' wins!');
        H.P5.ransom(c, title.toUpperCase(), H.W / 2, 82, 50, { align: 'center' });
        txt(c, caption, H.W / 2, 124, 22, dark ? '#e0c8c8' : '#fff', 'center');
        c.font = 'italic 21px "EB Garamond", Georgia, serif'; c.fillStyle = dark ? 'rgba(255,220,220,.9)' : kind === 'heaven' ? 'rgba(40,30,60,.95)' : 'rgba(255,245,225,.95)'; c.textAlign = 'center';
        c.fillText(verse[0], H.W / 2, 162);
        c.font = 'italic 17px "EB Garamond", Georgia, serif'; c.fillText('— ' + verse[1], H.W / 2, 186);
        // tabla
        if (cfg.mode !== 'classic' || W.demon) {
          const tw = 250, x0 = H.W / 2 - (res.order.length * (tw + 10)) / 2;
          res.order.forEach((f, i) => {
            const x = x0 + i * (tw + 10), y = 600;
            c.save(); c.translate(x + tw / 2, y + 50); c.rotate(i === 0 ? -0.03 : 0.015 * (i % 2 ? 1 : -1)); c.translate(-x - tw / 2, -y - 50);
            if (i === 0) { c.fillStyle = '#fff'; H.P5.para(c, x + 6, y + 6, tw, 100, 10); c.fill(); }
            c.fillStyle = H.P5.BLK; H.P5.para(c, x, y, tw, 100, 10); c.fill();
            c.fillStyle = f.color; c.fillRect(x + 4, y + 36, tw - 20, 3);
            c.restore();
            txt(c, (i + 1) + '. ' + f.name, x + 12, y + 28, 17, '#fff', 'left', tw - 20);
            txt(c, 'KO: ' + f.stats.ko + '   ' + L('Caídas: ', 'Falls: ') + f.stats.falls, x + 12, y + 56, 15, '#f0e0d0', 'left');
            txt(c, L('Daño hecho: ', 'Damage dealt: ') + Math.round(f.stats.dealt) + '%', x + 12, y + 82, 15, '#f0e0d0', 'left');
          });
        }
        if (t > 60) {
          const a = 0.6 + Math.sin(t * 0.1) * 0.4;
          c.globalAlpha = a;
          txt(c, L('Enter / clic: continuar', 'Enter / click: continue'), H.W - 30, 40, 16, dark ? '#fff' : kind === 'heaven' ? '#2a2040' : '#fff', 'right');
          c.globalAlpha = 1;
          if (mouse.clicked) { mouse.clicked = false; back(); }
        }
      },
    };
  }

  // ===== Modo Clásico =====
  function startClassic(pick, lvl) {
    const run = { pick, lvl, round: 0, cont: 0, t0: performance.now() };
    go(RoundCard(run));
  }
  function RoundCard(run) {
    let t = 0;
    const P = H.PASSIONS[run.round];
    const def = H.DEMONS[P.base];
    return {
      enter() { H.Audio.music('demon'); },
      update() {
        t++;
        const n = H.Input.nav();
        if (t > 150 || (t > 30 && (n.ok || mouse.clicked))) { mouse.clicked = false; this.fight(); }
      },
      fight() {
        const stage = H.STAGES.find((s) => s.id === P.stage) || H.STAGES[0];
        const L0 = clamp(Math.round(run.lvl - 1 + run.round * 0.35), 1, 9);
        const players = [{ def: defOf(run.pick.char), app: appOf(run.pick.char, run.pick.alt), dev: run.pick.dev || 'kb1', port: 0, team: 0, stocks: 2 }];
        const n = P.two ? 2 : 1;
        for (let i = 0; i < n; i++) players.push({ def, app: H.passionApp(P), cpu: L0, port: i + 1, team: 1, stocks: 1, label: H.T(P.name).split(' ').pop(), dmgMul: P.boss ? 1.15 : 1, kbTake: P.boss ? 0.82 : 1 });
        for (const p of players) p.def = Object.assign({}, p.def, p.port ? { name: P.name } : {});
        const M = new H.Match({ stage, players, stocks: 2, ultraMode: H.settings.ultraMode, onEnd: (res) => this.done(res), onQuit: () => go(Title()), onRestart: () => go(RoundCard(run)) });
        H.curMatch = M;
        go({ M, update() { if (mouse.clicked && M.paused) { M.clickPause(mouse.x, mouse.y); mouse.clicked = false; } M.update(); }, render(c) { M.render(c); cv.style.cursor = M.paused ? 'default' : 'none'; } });
      },
      done(res) {
        const won = !res.winner.demon;
        if (won) {
          run.round++;
          if (run.round >= H.PASSIONS.length) go(Results(res, { mode: 'classic' }, { title: L('¡Victoria!', 'Victory!'), next: () => go(ClassicEnd(run)) }));
          else go(Results(res, { mode: 'classic' }, { title: L('¡Vence a ', 'Defeated: ') + H.T(P.name) + L('!', ''), next: () => go(RoundCard(run)) }));
        } else go(Results(res, { mode: 'classic' }, { next: () => go(Continue(run)) }));
      },
      render(c) {
        bgHoly(c, t, 'black');
        const k = Math.min(1, t / 20);
        txt(c, L('Combate ', 'Fight ') + (run.round + 1) + ' / ' + H.PASSIONS.length, H.W / 2, 110, 30, '#ffcfc0', 'center');
        txt(c, H.T(P.name), H.W / 2 + (1 - k) * 200, 190, 58, '#ff9a7a', 'center');
        c.font = 'italic 24px "EB Garamond", Georgia, serif'; c.fillStyle = 'rgba(255,240,220,.95)'; c.textAlign = 'center';
        c.fillText(H.T(P.line), H.W / 2, 240);
        H.PX.portrait(c, appOf(run.pick.char, run.pick.alt), 330, 640, 15, 1, H.pose({ w: H.WPN[defOf(run.pick.char).app.wpn] ? H.WPN[defOf(run.pick.char).app.wpn].idle : 0 }), t);
        txt(c, 'VS', H.W / 2, 470, 80, '#fff', 'center');
        H.PX.portrait(c, H.passionApp(P), 950, 640, 15 / (P.boss ? 1.2 : 1), -1, H.pose({}), t);
        if (P.two) H.PX.portrait(c, H.passionApp(P), 1090, 640, 12, -1, H.pose({}), t, { alpha: 0.7 });
        txt(c, H.L('Dificultad ', 'Difficulty ') + run.lvl, 30, H.HT - 24, 16, 'rgba(255,255,255,.6)', 'left');
      },
    };
  }
  function Continue(run) {
    let sel = 0, t = 0;
    return {
      update() {
        t++;
        const n = H.Input.nav();
        if (n.left || n.right || n.up || n.down) { sel = 1 - sel; H.Audio.sfx('menu'); }
        if (n.ok) this.pick(sel);
      },
      pick(i) { H.Audio.sfx('select'); if (i === 0) { run.cont++; go(RoundCard(run)); } else go(Title()); },
      render(c) {
        bgHoly(c, t, 'black');
        H.P5.ransom(c, L('¿CONTINUAR?', 'CONTINUE?'), H.W / 2, 250, 64, { align: 'center' });
        c.font = 'italic 22px "EB Garamond", Georgia, serif'; c.fillStyle = 'rgba(255,230,220,.9)'; c.textAlign = 'center';
        c.fillText(L('«Siete veces cae el justo, y vuelve a levantarse» — Proverbios 24:16', '“The righteous falls seven times and rises again” — Proverbs 24:16'), H.W / 2, 300);
        if (button(c, L('Levantarse', 'Rise again'), H.W / 2 - 320, 380, 300, 60, sel === 0, { size: 26 })) this.pick(0);
        if (button(c, L('Salir', 'Quit'), H.W / 2 + 20, 380, 300, 60, sel === 1, { size: 26 })) this.pick(1);
      },
    };
  }
  function ClassicEnd(run) {
    let t = 0;
    const secs = Math.round((performance.now() - run.t0) / 1000);
    H.Audio.music('win');
    return {
      update() { t++; const n = H.Input.nav(); if (t > 240 && (n.ok || mouse.clicked)) { mouse.clicked = false; go(Title()); } },
      render(c) {
        bgHoly(c, t, 'white');
        const k = Math.min(1, t / 120);
        const g = c.createRadialGradient(H.W / 2, 200, 10, H.W / 2, 200, 500);
        g.addColorStop(0, 'rgba(255,255,255,' + k + ')'); g.addColorStop(1, 'rgba(255,240,200,0)');
        c.fillStyle = g; c.fillRect(0, 0, H.W, H.HT);
        cross(c, H.W / 2, 180, 110, '#d9a83a');
        H.PX.portrait(c, appOf(run.pick.char, run.pick.alt), H.W / 2, 600, 15, 1, H.animAt('pray', 0, 1, 2, 3, {}), t, { wpn: null });
        txt(c, L('Has peleado la buena batalla', 'You have fought the good fight'), H.W / 2, 330, 44, '#5a3010', 'center');
        c.font = 'italic 22px "EB Garamond", Georgia, serif'; c.fillStyle = '#4a2a10'; c.textAlign = 'center';
        c.fillText(L('«He peleado la buena batalla, he acabado la carrera, he guardado la fe» — 2 Timoteo 4:7', '“I have fought the good fight, I have finished the race, I have kept the faith” — 2 Timothy 4:7'), H.W / 2, 372);
        c.fillText(L('Las ocho pasiones han huido. ', 'The eight passions have fled. ') + L('Tiempo: ', 'Time: ') + Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0') + '   ' + L('Continuaciones: ', 'Continues: ') + run.cont + '   ' + L('Dificultad: ', 'Difficulty: ') + run.lvl, H.W / 2, 408);
      },
    };
  }

  // ===== Controles (reasignables) =====
  function Controls() {
    let t = 0, col = 0, row = 4, capturing = null, msg = 0;
    const ACTS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'special', 'strong', 'shield', 'grab', 'ultra'];
    const NAMES = {
      left: L('Izquierda', 'Left'), right: L('Derecha', 'Right'), up: L('Arriba', 'Up'), down: L('Abajo', 'Down'),
      jump: L('Saltar', 'Jump'), attack: L('Ataque', 'Attack'), special: L('Especial', 'Special'), strong: L('Smash (fuerte)', 'Smash (strong)'),
      shield: L('Escudo / esquiva', 'Shield / dodge'), grab: L('Agarre', 'Grab'), ultra: L('Ultra (opcional)', 'Ultra (optional)'),
    };
    const LAYS = [
      ['kb1solo', L('Jugador 1 · flechas', 'Player 1 · arrows')],
      ['kb1', L('Jugador 1 · WASD', 'Player 1 · WASD')],
      ['kb2', L('Jugador 2', 'Player 2')],
    ];
    const capture = (lay, act) => {
      capturing = [lay, act];
      H.Audio.sfx('select');
      H.Input.capture = (code) => {
        if (code !== 'Escape') { H.Input.setBind(lay, act, code); H.Audio.sfx('coin'); }
        capturing = null;
      };
    };
    const K = () => Object.assign({}, H.Input.keys, H.Input.tapped);
    let prevK = {};
    return {
      update() {
        t++;
        if (capturing) return;
        const k = K(), e = (c) => k[c] && !prevK[c];
        if (e('ArrowLeft') || e('KeyA')) { col = (col + 2) % 3; H.Audio.sfx('menu'); }
        if (e('ArrowRight') || e('KeyD')) { col = (col + 1) % 3; H.Audio.sfx('menu'); }
        if (e('ArrowUp') || e('KeyW')) { row = (row + ACTS.length) % (ACTS.length + 1); H.Audio.sfx('menu'); }
        if (e('ArrowDown') || e('KeyS')) { row = (row + 1) % (ACTS.length + 1); H.Audio.sfx('menu'); }
        if (e('Enter') || e('NumpadEnter') || e('Space')) {
          if (row === ACTS.length) { H.Input.resetBinds(); msg = 90; H.Audio.sfx('select'); }
          else capture(LAYS[col][0], ACTS[row]);
        }
        if (e('Escape') || e('Backspace')) { H.Audio.sfx('back'); go(Title()); }
        prevK = k;
        if (msg > 0) msg--;
      },
      render(c) {
        bgHoly(c, t, 'black');
        hoverAny = false;
        H.P5.header(c, L('CONTROLES', 'CONTROLS'), 40, 52, 34);
        c.font = 'italic 17px "EB Garamond", Georgia, serif'; c.fillStyle = '#f0e4cc'; c.textAlign = 'left';
        c.fillText(L('Haz clic en una tecla (o Enter) y pulsa la nueva. Esc: volver.', 'Click a key (or Enter) and press the new one. Esc: back.'), 370, 50);
        if (button(c, '◀ ' + L('Atrás', 'Back'), H.W - 170, 20, 140, 40, false, { size: 18 })) { go(Title()); return; }
        const x0 = 40, y0 = 104, rh = 34, cw = 250, lw = 190;
        LAYS.forEach(([lay, name], ci) => txt(c, name, x0 + lw + ci * (cw + 10) + cw / 2 - 5, y0 - 12, 17, '#ffd98a', 'center'));
        ACTS.forEach((act, ri) => {
          const y = y0 + ri * rh;
          txt(c, NAMES[act], x0, y + 23, 17, '#fff', 'left', lw - 10);
          LAYS.forEach(([lay], ci) => {
            const x = x0 + lw + ci * (cw + 10);
            const codes = H.Input.KB[lay][act] || [];
            const cap = capturing && capturing[0] === lay && capturing[1] === act;
            const lab = cap ? L('Pulsa una tecla…', 'Press a key…') : codes.length ? codes.map(H.Input.keyName).join(' / ') : '—';
            if (hit(x, y, cw - 10, rh - 4) && mouse.moved) { col = ci; row = ri; }
            if (button(c, lab, x, y, cw - 10, rh - 4, (col === ci && row === ri) || cap, { size: 16 })) capture(lay, act);
          });
        });
        const ry = y0 + ACTS.length * rh + 4;
        if (button(c, msg ? L('¡Restablecido!', 'Reset!') : L('Restablecer controles', 'Reset controls'), x0 + lw, ry, cw - 10, 34, row === ACTS.length, { size: 16 })) { H.Input.resetBinds(); msg = 90; }
        // mando + consejos
        const gx = 1040;
        txt(c, L('Mando', 'Gamepad'), gx, y0 - 12, 17, '#ffd98a', 'left');
        [[L('Mover', 'Move'), L('Stick / cruceta', 'Stick / D-pad')], [L('Ataque', 'Attack'), 'A'], [L('Especial', 'Special'), 'X'], [L('Saltar', 'Jump'), 'B / Y'], ['Smash', L('Stick der.', 'R-stick')], [L('Escudo', 'Shield'), 'RB / LT / RT'], [L('Agarre', 'Grab'), 'LB'], [L('Pausa', 'Pause'), 'Start']].forEach(([a, b], i) => {
          txt(c, a, gx, y0 + 22 + i * 30, 15, '#fff', 'left'); txt(c, b, gx + 100, y0 + 22 + i * 30, 15, '#e8dcc0', 'left', 130);
        });
        const tips = [
          L('• Smash: botón de Smash + dirección. Mantén para cargar. (Con mando también: stick derecho.)', '• Smash: Smash button + direction. Hold to charge. (Gamepad: right stick too.)'),
          L('• Especiales: Especial sola o con ↑ ↓ ← →. ↑ + Especial te recupera. Puedes voltearte al inicio del especial.', '• Specials: Special alone or with ↑ ↓ ← →. ↑ + Special recovers. You can turn around as the special starts.'),
          L('• Ultra: rompe la Esfera de Gracia a golpes y pulsa Especial. Es una embestida: ¡tienes que atinarle!', '• Ultra: break the Grace Orb and press Special. It is a lunge: you must land it!'),
          L('• Escudo justo antes del golpe = PARRY. Pulsa escudo al caer para levantarte rápido. Agarre: muy cerca o encima del rival.', '• Shield right before a hit = PARRY. Shield as you land to tech. Grab: when close or overlapping.'),
        ];
        tips.forEach((s2, i) => { c.font = '18px "EB Garamond", Georgia, serif'; c.fillStyle = '#f4ead8'; c.textAlign = 'left'; c.fillText(s2, 40, 560 + i * 30, H.W - 80); });
        cv.style.cursor = hoverAny ? 'pointer' : 'default';
      },
    };
  }

  // ===== Opciones =====
  function Options() {
    let t = 0, sel = 0;
    const S = H.settings;
    const rows = () => [
      { label: L('Idioma', 'Language'), val: S.lang === 'en' ? 'English' : 'Español', act: () => { S.lang = S.lang === 'en' ? 'es' : 'en'; } },
      { label: L('Sonido', 'Sound'), val: S.sound ? L('Sí', 'On') : L('No', 'Off'), act: () => { S.sound = !S.sound; H.Audio.applySettings(); } },
      { label: L('Música', 'Music'), val: S.music ? L('Sí', 'On') : L('No', 'Off'), act: () => { S.music = !S.music; H.Audio.applySettings(); } },
      { label: L('Fuente de música', 'Music source'), val: H.Audio.musicLabel(), act: () => { H.Audio.setMusicSrc(S.musicSrc === 'synth' || H.YTM.failed ? 'yt' : 'synth'); } },
      { label: L('Canción del menú (clic: elegir MP3 propio)', 'Menu song (click: pick your own MP3)'), val: H.Audio.menuSongLabel(), act: () => { H.Audio.pickMenuFile(); } },
      ...(H.Audio.hasMenuFile() ? [{ label: L('Quitar canción propia del menú', 'Remove own menu song'), val: '✕', act: () => { H.Audio.clearMenuFile(); } }] : []),
      { label: L('Saltar con ↑ / W', 'Jump with ↑ / W'), val: S.tapJump ? L('Sí', 'On') : L('No', 'Off'), act: () => { S.tapJump = !S.tapJump; } },
      { label: L('Smash con dirección + ataque rápido', 'Smash by flicking direction + attack'), val: S.smashTap ? L('Sí', 'On') : L('No', 'Off'), act: () => { S.smashTap = !S.smashTap; } },
      { label: L('Personajes del modo Historia', 'Story mode characters'), val: S.unlockAll ? L('Todos desbloqueados', 'All unlocked') : L('Se ganan en la Historia', 'Earned in Story'), act: () => { S.unlockAll = !S.unlockAll; } },
      { label: L('Pantalla completa', 'Fullscreen'), val: H.fullscreen.is() ? L('Sí', 'On') : L('No', 'Off'), act: () => H.fullscreen.toggle() },
      { label: L('Pantalla completa al tocar (móvil)', 'Fullscreen on touch (mobile)'), val: S.autoFS ? L('Sí', 'On') : L('No', 'Off'), act: () => { S.autoFS = !S.autoFS; } },
    ];
    return {
      update() {
        t++;
        const n = H.Input.nav(), R = rows();
        if (n.up) { sel = (sel + R.length - 1) % R.length; H.Audio.sfx('menu'); }
        if (n.down) { sel = (sel + 1) % R.length; H.Audio.sfx('menu'); }
        if (n.ok || n.left || n.right) { R[sel].act(); H.save(); H.Audio.sfx('select'); }
        if (n.back) { H.Audio.sfx('back'); go(Title()); }
      },
      render(c) {
        bgHoly(c, t);
        hoverAny = false;
        H.P5.ransom(c, L('OPCIONES', 'OPTIONS'), H.W / 2, 110, 54, { align: 'center' });
        if (button(c, '◀ ' + L('Atrás', 'Back'), 40, 30, 140, 40, false, { size: 18 })) { go(Title()); return; }
        rows().forEach((r, i) => {
          const y = 150 + i * 54;
          if (hit(H.W / 2 - 380, y, 760, 46) && mouse.moved) sel = i;
          if (button(c, r.label + ':  ' + r.val, H.W / 2 - 380, y, 760, 46, i === sel, { size: 20 })) { r.act(); H.save(); H.Audio.sfx('select'); }
        });
        cv.style.cursor = hoverAny ? 'pointer' : 'default';
      },
    };
  }

  // ---------- bucle principal ----------
  let acc = 0, last = performance.now();
  const STEP = 1000 / 60;
  function frame(now) {
    let dt = now - last;
    last = now;
    if (dt > 250) dt = 250;
    acc += dt;
    let n = 0;
    while (acc >= STEP && n < 4) {
      H.Input.pollPads();
      if (sceneLock > 0) { sceneLock--; drainInput(); } // (los toques/clics nuevos no se descartan: go() ya limpia el clic anterior)
      else scene.update();
      acc -= STEP;
      n++;
      if (n === 1) mouse.moved = false;
    }
    if (n === 4) acc = 0;
    if (n > 0) for (const k in H.Input.tapped) delete H.Input.tapped[k];
    ctx.setTransform(H.SS, 0, 0, H.SS, 0, 0);
    ctx.imageSmoothingEnabled = true;
    scene.render(ctx);
    mouse.clicked = false;
    requestAnimationFrame(frame);
  }
  H.boot = function () {
    go(Title());
    requestAnimationFrame(frame);
  };
  H.scenes = { Title, Controls, Options, CharSelect, StageSelect, Results, startMatch, startClassic, RoundCard, defOf, appOf, ORDER };
  H.boot();
})();
