// Hierro con Hierro — menús, flujo de juego y bucle principal.
(function () {
  'use strict';
  const { clamp } = H;
  const TAU = Math.PI * 2;
  const txt = H.txt, rr = H.roundRect;
  const L = H.L;
  const ORDER = ['miguel', 'gabriel', 'jorge', 'constantino', 'balduino', 'pedro', 'pablo', 'juan', 'nicolas', 'david', 'moises', 'elias', 'sanson'];
  const DEMON_ORDER = ['diablillo', 'bruto', 'espectro'];

  // ---------- preparación ----------
  for (const k in H.CHARS) H.CHARS[k].moves = H.buildMoves(H.CHARS[k]);
  for (const k in H.DEMONS) H.DEMONS[k].moves = H.buildMoves(H.DEMONS[k]);
  const defOf = (id) => H.CHARS[id] || H.DEMONS[id];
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
  cv.addEventListener('mousemove', (e) => { const p = toLogical(e); mouse.x = p[0]; mouse.y = p[1]; mouse.moved = true; });
  cv.addEventListener('mousedown', (e) => { const p = toLogical(e); mouse.x = p[0]; mouse.y = p[1]; mouse.clicked = true; H.Audio.unlock(); });
  cv.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------- utilidades de UI ----------
  let hoverAny = false;
  function hit(x, y, w, h) { return mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h; }
  function clicked(x, y, w, h) { const c = mouse.clicked && hit(x, y, w, h); if (c) mouse.clicked = false; return c; }
  function button(c, label, x, y, w, h, sel, opts) {
    opts = opts || {};
    const hov = hit(x, y, w, h);
    if (hov) hoverAny = true;
    const on = sel || hov;
    const g = c.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, on ? '#7a3a5a' : 'rgba(40,24,48,.85)');
    g.addColorStop(1, on ? '#4a1a34' : 'rgba(22,12,28,.85)');
    c.fillStyle = opts.bg || g;
    rr(c, x, y, w, h, Math.min(12, h / 3)); c.fill();
    c.strokeStyle = on ? '#ffd98a' : 'rgba(217,180,90,.5)';
    c.lineWidth = on ? 3 : 1.5;
    c.stroke();
    txt(c, label, x + w / 2, y + h / 2 + (opts.size || 22) * 0.36, opts.size || 22, opts.color || (on ? '#fff' : '#e8dcc0'), 'center', w - 16);
    return clicked(x, y, w, h);
  }
  function bgHoly(c, t, tint) {
    const g = c.createLinearGradient(0, 0, 0, H.HT);
    g.addColorStop(0, tint ? tint[0] : '#1a0f2a');
    g.addColorStop(0.6, tint ? tint[1] : '#3a1a3a');
    g.addColorStop(1, tint ? tint[2] : '#6a3030');
    c.fillStyle = g;
    c.fillRect(0, 0, H.W, H.HT);
    c.save();
    c.translate(H.W / 2, -80);
    for (let i = 0; i < 18; i++) {
      c.rotate(TAU / 18);
      c.fillStyle = 'rgba(255,220,140,' + (0.035 + 0.02 * Math.sin(t * 0.02 + i)) + ')';
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-60, 1100); c.lineTo(60, 1100); c.closePath(); c.fill();
    }
    c.restore();
    const rg = c.createRadialGradient(H.W / 2, -40, 10, H.W / 2, -40, 520);
    rg.addColorStop(0, 'rgba(255,236,180,.45)'); rg.addColorStop(1, 'rgba(255,200,120,0)');
    c.fillStyle = rg; c.fillRect(0, 0, H.W, H.HT);
  }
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
      { id: 'classic', label: L('Clásico: La Buena Batalla', 'Classic: The Good Fight') },
      { id: 'training', label: L('Entrenamiento', 'Training') },
      { id: 'controls', label: L('Controles', 'Controls') },
      { id: 'options', label: L('Opciones', 'Options') },
      { id: 'vlad', label: L('Volver a VLAD', 'Back to VLAD') },
    ];
    const act = (id) => {
      H.Audio.sfx('select');
      if (id === 'vs') go(CharSelect('vs'));
      else if (id === 'classic') go(CharSelect('classic'));
      else if (id === 'training') go(CharSelect('training'));
      else if (id === 'controls') go(Controls());
      else if (id === 'options') go(Options());
      else if (id === 'vlad') location.href = window.HIERRO_HOME || '../index.html';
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
        bgHoly(c, t);
        // fila de santos
        ORDER.forEach((id, i) => {
          const x = 130 + i * 146, y = 690;
          const ph = Math.sin(t * 0.03 + i);
          H.PX.portrait(c, defOf(id).app, x, y, 7.2, i < 4 ? 1 : -1, H.pose({ t: 4 + ph, fa1: 20 + ph * 3, w: H.WPN[defOf(id).app.wpn] ? H.WPN[defOf(id).app.wpn].idle : 0 }), t);
        });
        const g = c.createLinearGradient(0, 560, 0, 720);
        g.addColorStop(0, 'rgba(20,10,30,0)'); g.addColorStop(1, 'rgba(20,10,30,.75)');
        c.fillStyle = g; c.fillRect(0, 560, H.W, 160);
        cross(c, H.W / 2, 74, 56, '#e8c35a');
        txt(c, L('HIERRO CON HIERRO', 'IRON SHARPENS IRON'), H.W / 2, 168, 72, '#ffe7a8', 'center');
        txt(c, L('Batalla de los Santos', 'Battle of the Saints'), H.W / 2, 212, 28, '#f0d8b8', 'center');
        c.font = 'italic 19px "EB Garamond", Georgia, serif'; c.fillStyle = 'rgba(255,240,210,.85)'; c.textAlign = 'center';
        c.fillText(L('«El hierro se afila con el hierro, y el hombre con el trato de su prójimo» — Proverbios 27:17', '“Iron sharpens iron, and one man sharpens another” — Proverbs 27:17'), H.W / 2, 246);
        const o = opts();
        hoverAny = false;
        o.forEach((op, i) => {
          const y = 276 + i * 50;
          if (hit(H.W / 2 - 190, y, 380, 42)) sel = i;
          if (button(c, op.label, H.W / 2 - 190, y, 380, 42, i === sel)) act(op.id);
        });
        txt(c, L('por Carlos Davila', 'by Carlos Davila'), H.W - 20, H.HT - 16, 14, 'rgba(255,240,210,.6)', 'right');
      },
    };
  }

  // ===== Selección de personajes =====
  function devName(d) {
    if (d === 'kb1') return L('Teclado 1', 'Keyboard 1');
    if (d === 'kb2') return L('Teclado 2', 'Keyboard 2');
    if (d && d.startsWith('pad')) return L('Mando ', 'Pad ') + (+d.slice(3) + 1);
    return '';
  }
  const lastSetup = { slots: null };
  function CharSelect(mode) {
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
    const COLS = 5, ROWS = Math.ceil(ORDER.length / COLS);
    const cards = ORDER.map((id, i) => ({ id, x: 40 + (i % COLS) * 164, y: 84 + Math.floor(i / COLS) * 114, w: 154, h: 106 }));
    const dcards = DEMON_ORDER.map((id, i) => ({ id, x: 880 + 0, y: 92 + i * 124, w: 250, h: 112, demon: true }));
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
      for (const p of picks) if (!p.char) p.char = H.pick(ORDER.filter((id) => !picks.some((q) => q.char === id)).concat(ORDER)[0] ? ORDER.filter((id) => !picks.some((q) => q.char === id)) : ORDER);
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
            const rowLen = (cy) => Math.min(COLS, ORDER.length - cy * COLS);
            if (n.left) { s.cx = (s.cx + rowLen(s.cy) - 1) % rowLen(s.cy); H.Audio.sfx('menu'); }
            if (n.right) { s.cx = (s.cx + 1) % rowLen(s.cy); H.Audio.sfx('menu'); }
            if (n.up) { s.cy = (s.cy + ROWS - 1) % ROWS; s.cx = Math.min(s.cx, rowLen(s.cy) - 1); H.Audio.sfx('menu'); }
            if (n.down) { s.cy = (s.cy + 1) % ROWS; s.cx = Math.min(s.cx, rowLen(s.cy) - 1); H.Audio.sfx('menu'); }
            if (n.ok) { s.char = cardAt(s.cx, s.cy).id; s.ready = true; H.Audio.sfx('select'); s.alt = slots.filter((q) => q !== s && q.char === s.char).length ? (i % 3) + 1 : 0; }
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
        bgHoly(c, t, ['#140c22', '#2a1430', '#3a1a24']);
        hoverAny = false;
        txt(c, isCl ? L('Clásico: elige a tu santo', 'Classic: choose your saint') : isTr ? L('Entrenamiento', 'Training') : L('Elige a tu santo', 'Choose your saint'), 40, 58, 34, '#ffe7a8', 'left');
        if (button(c, '◀ ' + L('Atrás', 'Back'), H.W - 170, 24, 140, 40, false, { size: 18 })) { H.Audio.sfx('back'); go(Title()); return; }
        // tarjetas
        for (const cd of cards) {
          const d = defOf(cd.id);
          const hov = hit(cd.x, cd.y, cd.w, cd.h);
          const g = c.createLinearGradient(cd.x, cd.y, cd.x, cd.y + cd.h);
          g.addColorStop(0, '#3a2440'); g.addColorStop(1, '#1a0e20');
          c.fillStyle = g; rr(c, cd.x, cd.y, cd.w, cd.h, 12); c.fill();
          c.save(); rr(c, cd.x, cd.y, cd.w, cd.h, 12); c.clip();
          const rg = c.createRadialGradient(cd.x + cd.w / 2, cd.y + 40, 5, cd.x + cd.w / 2, cd.y + 40, 90);
          rg.addColorStop(0, 'rgba(255,220,150,.35)'); rg.addColorStop(1, 'rgba(255,220,150,0)');
          c.fillStyle = rg; c.fillRect(cd.x, cd.y, cd.w, cd.h);
          H.PX.portrait(c, d.app, cd.x + cd.w / 2 - 4 + (d.app.angel ? 16 : 0), cd.y + cd.h + 74, 9.3 / (d.app.scale || 1), 1, H.pose({ w: H.WPN[d.app.wpn] ? H.WPN[d.app.wpn].idle : 0, t: 4 }), 0);
          c.restore();
          c.fillStyle = 'rgba(10,5,15,.72)'; c.fillRect(cd.x, cd.y + cd.h - 26, cd.w, 26);
          txt(c, H.T(d.name).replace(/ Arcángel| Archangel|the /g, ''), cd.x + cd.w / 2, cd.y + cd.h - 8, 15, '#fff', 'center', cd.w - 8);
          c.strokeStyle = hov ? '#ffd98a' : 'rgba(217,180,90,.45)'; c.lineWidth = hov ? 3 : 1.5; rr(c, cd.x, cd.y, cd.w, cd.h, 12); c.stroke();
          if (hov) { hoverAny = true; }
          if (clicked(cd.x, cd.y, cd.w, cd.h)) {
            const s = slots[active];
            if (s && s.type !== 'off') { s.char = cd.id; s.ready = true; s.alt = slots.filter((q) => q !== s && q.char === cd.id).length ? (active % 3) + 1 : 0; H.Audio.sfx('select'); }
          }
        }
        // demonios (sólo CPU)
        if (showDemons) {
          txt(c, L('Demonios (sólo CPU)', 'Demons (CPU only)'), 880, 82, 15, '#ff9a8a', 'left');
          for (const cd of dcards) {
            const d = defOf(cd.id);
            const hov = hit(cd.x, cd.y, cd.w, cd.h);
            c.fillStyle = 'rgba(40,8,14,.85)'; rr(c, cd.x, cd.y, cd.w, cd.h, 10); c.fill();
            c.save(); rr(c, cd.x, cd.y, cd.w, cd.h, 10); c.clip();
            H.PX.portrait(c, d.app, cd.x + 60, cd.y + cd.h + 70, 12 / (d.app.scale || 1), 1, H.pose({}), t);
            c.restore();
            txt(c, H.T(d.name), cd.x + 120, cd.y + 62, 17, '#ffcfc0', 'left', 124);
            c.strokeStyle = hov ? '#ff9a7a' : 'rgba(200,80,60,.5)'; c.lineWidth = hov ? 3 : 1.5; rr(c, cd.x, cd.y, cd.w, cd.h, 10); c.stroke();
            if (clicked(cd.x, cd.y, cd.w, cd.h)) {
              const s = slots[active];
              if (s && s.type === 'cpu') { s.char = cd.id; s.alt = 0; H.Audio.sfx('select'); }
              else H.Audio.sfx('back');
            }
          }
        }
        // cursores de jugadores
        slots.forEach((s, i) => {
          if (s.type !== 'human' || s.char) return;
          const cd = cardAt(s.cx, s.cy);
          const bob = Math.sin(t * 0.15 + i) * 3;
          const x = cd.x + 16 + i * 28, y = cd.y + 15 + bob;
          c.fillStyle = H.PORT_COLORS[i];
          c.beginPath(); c.arc(x, y, 15, 0, TAU); c.fill();
          c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke();
          txt(c, 'P' + (i + 1), x, y + 6, 15, '#fff', 'center');
          c.strokeStyle = H.PORT_COLORS[i]; c.lineWidth = 4; rr(c, cd.x - 3, cd.y - 3, cd.w + 6, cd.h + 6, 14); c.stroke();
        });
        // ranuras
        const sw = isVS ? 290 : 330, gap = 16, tot = slots.length * sw + (slots.length - 1) * gap;
        let sx = (H.W - tot) / 2;
        slots.forEach((s, i) => {
          const x = sx + i * (sw + gap), y = 478, h = 226;
          const col = H.PORT_COLORS[i];
          const isAct = i === active;
          c.fillStyle = s.type === 'off' ? 'rgba(30,24,36,.6)' : H.rgba(H.shade(col, -0.55), 0.9);
          rr(c, x, y, sw, h, 14); c.fill();
          c.strokeStyle = isAct ? '#fff' : H.rgba(col, 0.8); c.lineWidth = isAct ? 4 : 2; c.stroke();
          if (clicked(x, y + 44, sw, h - 44)) { active = i; H.Audio.sfx('menu'); }
          // cabecera
          const lab = s.type === 'human' ? (isTr || isCl ? L('Jugador', 'Player') : 'P' + (i + 1)) : s.type === 'cpu' ? (isTr ? L('Muñeco', 'Dummy') : 'CPU') : L('Vacío (clic)', 'Empty (click)');
          if (button(c, lab, x + 10, y + 8, sw * 0.42, 34, false, { size: 18, bg: H.rgba(col, s.type === 'off' ? 0.25 : 0.7) })) { cycleType(i); active = i; }
          if (s.type === 'human') {
            if (button(c, devName(s.dev), x + sw * 0.46, y + 8, sw * 0.5, 34, false, { size: 15 })) cycleDev(i);
          } else if (s.type === 'cpu') {
            const lvTxt = isTr ? (s.lvl === 0 ? L('Quieto', 'Idle') : L('Nivel ', 'Level ') + s.lvl) : L('Nivel ', 'Level ') + s.lvl;
            if (button(c, '−', x + sw * 0.46, y + 8, 34, 34, false, { size: 20 })) { s.lvl = Math.max(isTr ? 0 : 1, s.lvl - 1); H.Audio.sfx('menu'); }
            txt(c, lvTxt, x + sw * 0.46 + 34 + (sw * 0.5 - 68) / 2, y + 32, 16, '#fff', 'center');
            if (button(c, '+', x + sw - 44, y + 8, 34, 34, false, { size: 20 })) { s.lvl = Math.min(9, s.lvl + 1); H.Audio.sfx('menu'); }
          }
          if (s.type === 'off') return;
          if (s.char) {
            const d = defOf(s.char);
            c.save(); rr(c, x + 6, y + 48, sw - 12, h - 54, 10); c.clip();
            H.PX.portrait(c, appOf(s.char, s.alt), x + sw * 0.32, y + h + 40, 8.5 / (d.app.scale || 1), 1, H.pose({ w: H.WPN[d.app.wpn] ? H.WPN[d.app.wpn].idle : 0 }), t);
            c.restore();
            txt(c, H.T(d.name), x + sw * 0.62, y + 90, 20, '#fff', 'center', sw * 0.62);
            if (d.title) { c.font = 'italic 16px "EB Garamond", Georgia, serif'; c.fillStyle = '#f0dcc0'; c.textAlign = 'center'; c.fillText(H.T(d.title), x + sw * 0.62, y + 114, sw * 0.6); }
            if (!d.demon && d.alts && button(c, L('Color ▸', 'Color ▸'), x + sw * 0.46, y + h - 46, sw * 0.32, 34, false, { size: 15 })) { s.alt = (s.alt + 1) % (d.alts.length + 1); H.Audio.sfx('menu'); }
            if (s.type === 'human') txt(c, L('¡Listo!', 'Ready!'), x + sw - 14, y + h - 18, 18, '#9fff9a', 'right');
          } else {
            txt(c, s.type === 'cpu' ? L('Al azar', 'Random') : L('Elige…', 'Choose…'), x + sw / 2, y + 140, 24, 'rgba(255,255,255,.6)', 'center');
          }
        });
        // barra de listo
        if (allReady()) {
          const a = 0.75 + Math.sin(t * 0.12) * 0.25;
          c.globalAlpha = a;
          if (button(c, L('¡Listos!  Pulsa Enter o haz clic', 'Ready!  Press Enter or click'), H.W / 2 - 300, 428, 600, 44, true, { size: 22, bg: 'rgba(160,40,40,.95)' })) proceed();
          c.globalAlpha = 1;
        } else {
          c.font = 'italic 17px "EB Garamond", Georgia, serif'; c.fillStyle = 'rgba(255,240,210,.8)'; c.textAlign = 'center';
          c.fillText(isCl ? L('Elige con las flechas + Z, o con el ratón.', 'Pick with the arrows + Z, or the mouse.') : L('Cada jugador elige con su control (Z o J / botón A). Haz clic en una ranura para elegir su personaje con el ratón.', 'Each player picks with their controls (Z or J / A button). Click a slot to pick its fighter with the mouse.'), H.W / 2, 469);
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
        txt(c, L('La Buena Batalla', 'The Good Fight'), H.W / 2, 120, 56, '#ffe7a8', 'center');
        c.font = 'italic 20px "EB Garamond", Georgia, serif'; c.fillStyle = 'rgba(255,240,210,.9)'; c.textAlign = 'center';
        c.fillText(L('«Pelea la buena batalla de la fe» — 1 Timoteo 6:12', '“Fight the good fight of faith” — 1 Timothy 6:12'), H.W / 2, 160);
        c.fillText(L('Ocho demonios, uno por cada pasión. Tienes 2 vidas en cada combate.', 'Eight demons, one for each passion. You have 2 stocks in each fight.'), H.W / 2, 200);
        txt(c, L('Dificultad', 'Difficulty'), H.W / 2, 290, 30, '#fff', 'center');
        for (let i = 1; i <= 9; i++) {
          const x = H.W / 2 - 4.5 * 70 + (i - 1) * 70;
          if (button(c, String(i), x, 320, 60, 60, i === lvl, { size: 28, bg: i === lvl ? 'rgba(' + (60 + i * 20) + ',40,40,.95)' : undefined })) { lvl = i; H.Audio.sfx('menu'); }
        }
        const desc = [L('Peregrino', 'Pilgrim'), L('Novicio', 'Novice'), L('Fiel', 'Faithful'), L('Diácono', 'Deacon'), L('Monje', 'Monk'), L('Asceta', 'Ascetic'), L('Confesor', 'Confessor'), L('Mártir', 'Martyr'), L('Padre del Desierto', 'Desert Father')][lvl - 1];
        txt(c, desc, H.W / 2, 430, 30, lvl >= 7 ? '#ff9a7a' : '#ffe7a8', 'center');
        if (button(c, L('¡Comenzar!', 'Begin!'), H.W / 2 - 150, 480, 300, 54, true, { size: 26 })) { H.Audio.sfx('select'); startClassic(pick, lvl); }
        if (button(c, '◀ ' + L('Atrás', 'Back'), 40, 40, 140, 40, false, { size: 18 })) go(CharSelect('classic'));
        H.PX.portrait(c, appOf(pick.char, pick.alt), 200, 690, 11, 1, H.pose({ w: H.WPN[defOf(pick.char).app.wpn] ? H.WPN[defOf(pick.char).app.wpn].idle : 0 }), t);
      },
    };
  }

  // ===== Escenario y reglas =====
  const stagePreview = (st) => H.StageR.preview(st);
  function StageSelect(mode, picks) {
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
        const N = H.STAGES.length + 1;
        if (n.left) { if (row === 0) sel = (sel + N - 1) % N; else this.adj(row, -1); H.Audio.sfx('menu'); }
        if (n.right) { if (row === 0) sel = (sel + 1) % N; else this.adj(row, 1); H.Audio.sfx('menu'); }
        if (n.down && !isTr) { row = Math.min(3, row + 1); H.Audio.sfx('menu'); }
        if (n.up) { row = Math.max(0, row - 1); H.Audio.sfx('menu'); }
        if (n.ok && row === 0) start(sel === H.STAGES.length ? H.pick(H.STAGES) : H.STAGES[sel]);
        if (n.back) { H.Audio.sfx('back'); go(CharSelect(mode)); }
      },
      adj(r, d) {
        if (r === 1) rules.stocks = clamp(rules.stocks + d, 1, 5);
        if (r === 2) { let i = TIMES.indexOf(rules.time); i = (i + d + TIMES.length) % TIMES.length; rules.time = TIMES[i]; }
        if (r === 3) { const U = ['orb', 'meter', 'off']; rules.ultraMode = U[(U.indexOf(rules.ultraMode) + d + 3) % 3]; }
        H.save();
      },
      render(c) {
        bgHoly(c, t, ['#101826', '#1f2a40', '#3a2a3a']);
        hoverAny = false;
        txt(c, L('Elige el escenario', 'Choose a stage'), 40, 58, 34, '#ffe7a8', 'left');
        if (button(c, '◀ ' + L('Atrás', 'Back'), H.W - 170, 24, 140, 40, false, { size: 18 })) { go(CharSelect(mode)); return; }
        const list = H.STAGES.concat([null]);
        list.forEach((st, i) => {
          const col = i % 3, rowi = Math.floor(i / 3);
          const x = 70 + col * 390, y = 90 + rowi * 250, w = 360, h = 232;
          const on = i === sel && row === 0;
          if (hit(x, y, w, h)) { if (mouse.moved) { sel = i; row = 0; } hoverAny = true; }
          c.fillStyle = '#120a18'; rr(c, x, y, w, h, 12); c.fill();
          if (st) c.drawImage(stagePreview(st), x + 6, y + 6, w - 12, h - 46);
          else { c.fillStyle = '#2a1a3a'; c.fillRect(x + 6, y + 6, w - 12, h - 46); txt(c, '?', x + w / 2, y + 130, 90, '#ffe7a8', 'center'); }
          txt(c, st ? H.T(st.name) : L('Al azar', 'Random'), x + w / 2, y + h - 12, 22, '#fff', 'center');
          c.strokeStyle = on ? '#ffd98a' : 'rgba(217,180,90,.4)'; c.lineWidth = on ? 4 : 1.5; rr(c, x, y, w, h, 12); c.stroke();
          if (clicked(x, y, w, h)) start(st || H.pick(H.STAGES));
        });
        if (!isTr) {
          const rx = 70, ry = 600;
          const lbls = [
            [L('Vidas', 'Stocks'), String(rules.stocks)],
            [L('Tiempo', 'Time'), rules.time ? rules.time + ' min' : '∞'],
            [L('Ultra', 'Ultra'), { orb: L('Esfera', 'Orb'), meter: L('Medidor', 'Meter'), off: L('No', 'Off') }[rules.ultraMode] || L('Esfera', 'Orb')],
          ];
          lbls.forEach(([a, b], i) => {
            const x = rx + i * 390;
            const on = row === i + 1;
            c.fillStyle = on ? 'rgba(122,58,90,.9)' : 'rgba(30,20,40,.85)'; rr(c, x, ry, 360, 56, 12); c.fill();
            c.strokeStyle = on ? '#ffd98a' : 'rgba(217,180,90,.4)'; c.lineWidth = 2; c.stroke();
            txt(c, a, x + 20, ry + 36, 20, '#e8dcc0', 'left');
            if (button(c, '◀', x + 200, ry + 10, 36, 36, false, { size: 16 })) { this.adj(i + 1, -1); }
            txt(c, b, x + 270, ry + 37, 22, '#fff', 'center');
            if (button(c, '▶', x + 308, ry + 10, 36, 36, false, { size: 16 })) { this.adj(i + 1, 1); }
          });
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
        bgHoly(c, t, dark ? ['#0a0610', '#1a0a14', '#2a0a10'] : kind === 'heaven' ? ['#7ab0e0', '#cfe4f4', '#fff4d8'] : ['#2a1a3a', '#6a3a4a', '#d89a6a']);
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
        txt(c, title, H.W / 2, 82, 56, W.demon ? '#ff8a7a' : '#ffe7a8', 'center');
        txt(c, caption, H.W / 2, 124, 22, dark ? '#e0c8c8' : '#fff', 'center');
        c.font = 'italic 21px "EB Garamond", Georgia, serif'; c.fillStyle = dark ? 'rgba(255,220,220,.9)' : kind === 'heaven' ? 'rgba(40,30,60,.95)' : 'rgba(255,245,225,.95)'; c.textAlign = 'center';
        c.fillText(verse[0], H.W / 2, 162);
        c.font = 'italic 17px "EB Garamond", Georgia, serif'; c.fillText('— ' + verse[1], H.W / 2, 186);
        // tabla
        if (cfg.mode !== 'classic' || W.demon) {
          const tw = 250, x0 = H.W / 2 - (res.order.length * (tw + 10)) / 2;
          res.order.forEach((f, i) => {
            const x = x0 + i * (tw + 10), y = 600;
            c.fillStyle = H.rgba(H.shade(f.color, -0.5), 0.85); rr(c, x, y, tw, 100, 10); c.fill();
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
        bgHoly(c, t, ['#0c0610', '#2a0a18', '#4a1a1a']);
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
        bgHoly(c, t, ['#0a0610', '#1a0a14', '#2a0a10']);
        txt(c, L('¿Continuar?', 'Continue?'), H.W / 2, 250, 64, '#ffe7a8', 'center');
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
        bgHoly(c, t, ['#f4e0b0', '#ffe9c0', '#fff6e0']);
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
        bgHoly(c, t, ['#101826', '#1a2236', '#2a2032']);
        hoverAny = false;
        txt(c, L('Controles', 'Controls'), 40, 56, 38, '#ffe7a8', 'left');
        c.font = 'italic 17px "EB Garamond", Georgia, serif'; c.fillStyle = '#f0e4cc'; c.textAlign = 'left';
        c.fillText(L('Haz clic en una tecla (o Enter) y pulsa la nueva. Esc: volver.', 'Click a key (or Enter) and press the new one. Esc: back.'), 330, 50);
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
      { label: L('Saltar con ↑ / W', 'Jump with ↑ / W'), val: S.tapJump ? L('Sí', 'On') : L('No', 'Off'), act: () => { S.tapJump = !S.tapJump; } },
      { label: L('Smash con dirección + ataque rápido', 'Smash by flicking direction + attack'), val: S.smashTap ? L('Sí', 'On') : L('No', 'Off'), act: () => { S.smashTap = !S.smashTap; } },
      { label: L('Pantalla completa', 'Fullscreen'), val: document.fullscreenElement ? L('Sí', 'On') : L('No', 'Off'), act: () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); } },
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
        txt(c, L('Opciones', 'Options'), H.W / 2, 110, 48, '#ffe7a8', 'center');
        if (button(c, '◀ ' + L('Atrás', 'Back'), 40, 30, 140, 40, false, { size: 18 })) { go(Title()); return; }
        rows().forEach((r, i) => {
          const y = 170 + i * 66;
          if (hit(H.W / 2 - 360, y, 720, 54) && mouse.moved) sel = i;
          if (button(c, r.label + ':  ' + r.val, H.W / 2 - 360, y, 720, 54, i === sel, { size: 22 })) { r.act(); H.save(); H.Audio.sfx('select'); }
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
      if (sceneLock > 0) { sceneLock--; drainInput(); mouse.clicked = false; }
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
  H.scenes = { Title, Controls, CharSelect, StageSelect, Results, startMatch, startClassic, RoundCard, defOf, appOf, ORDER };
  H.boot();
})();
