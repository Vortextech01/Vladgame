// Super Bible Bros — versión móvil: controles táctiles (stick flotante + botones), pantalla completa,
// giro a horizontal y avisos para iPhone. La entrada táctil se suma a la del Jugador 1 (dispositivo 'kb1').
(function () {
  'use strict';
  const L = (es, en) => H.L(es, en);
  const I = H.Input;
  const doc = document, root = doc.documentElement;

  // ---------- pantalla completa ----------
  const FS = (H.fullscreen = {
    can: !!(root.requestFullscreen || root.webkitRequestFullscreen),
    is: () => !!(doc.fullscreenElement || doc.webkitFullscreenElement),
    standalone: () => !!((window.matchMedia && matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) || navigator.standalone),
    enter() {
      if (!FS.can || FS.is()) return;
      try {
        const p = root.requestFullscreen ? root.requestFullscreen({ navigationUI: 'hide' }) : root.webkitRequestFullscreen();
        const lock = () => { try { const o = screen.orientation; if (o && o.lock) o.lock('landscape').catch(() => {}); } catch (e) {} };
        if (p && p.then) p.then(lock).catch(() => {}); else setTimeout(lock, 300);
      } catch (e) {}
    },
    exit() { try { (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc); } catch (e) {} },
    toggle() { if (FS.is()) FS.exit(); else FS.enter(); },
  });
  const isIOS = /iP(hone|od|ad)/.test(navigator.platform || '') || (/Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1) || /iPhone|iPad|iPod/.test(navigator.userAgent);
  const coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  const T = (H.touch = { on: coarse, stick: { id: null, x: 0, y: 0, ox: 0, oy: 0, cx: 0, cy: 0 }, btn: {}, ptr: new Map() });
  if (H.settings.autoFS === undefined) H.settings.autoFS = true;

  // ---------- estilos y elementos ----------
  const css = doc.createElement('style');
  css.textContent = `
  html,body{height:100%;}
  body{min-height:100dvh;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;overscroll-behavior:none}
  #tc{position:fixed;inset:0;z-index:5;pointer-events:none;touch-action:none;font-family:Anton,"Archivo Black",Impact,sans-serif}
  #tc.live{pointer-events:auto}
  #tc .b{position:absolute;border-radius:50%;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1;
    color:#fff;background:rgba(10,0,6,.42);border:2px solid rgba(255,255,255,.55);box-shadow:0 0 0 2px rgba(0,0,0,.35);text-transform:uppercase;letter-spacing:.02em;
    transform:translate(-50%,-50%);opacity:0;transition:opacity .15s;text-shadow:0 1px 2px #000}
  #tc.live .b,#tc.live .stk{opacity:1}
  #tc .b.on{background:rgba(230,0,30,.75);border-color:#fff}
  #tc .b.k-attack{background:rgba(200,0,24,.5)} #tc .b.k-special{background:rgba(220,170,40,.45)}
  #tc .stk{position:absolute;border-radius:50%;border:2px solid rgba(255,255,255,.4);background:rgba(10,0,6,.25);transform:translate(-50%,-50%);opacity:0;pointer-events:none}
  #tc .knob{position:absolute;border-radius:50%;background:rgba(255,255,255,.55);border:2px solid #fff;transform:translate(-50%,-50%);pointer-events:none;opacity:0}
  #tc.live .stk.idle{opacity:.35}
  #tc .pz{position:absolute;top:6px;left:50%;transform:translateX(-50%);width:46px;height:30px;border-radius:6px;background:rgba(10,0,6,.5);border:2px solid rgba(255,255,255,.6);
    color:#fff;font-size:14px;display:none;align-items:center;justify-content:center;pointer-events:auto}
  #tc.live .pz{display:flex}
  #fsb{position:fixed;top:6px;left:6px;z-index:6;width:38px;height:38px;border-radius:8px;border:2px solid rgba(255,255,255,.7);background:rgba(10,0,6,.6);color:#fff;
    font-size:20px;line-height:1;display:none;align-items:center;justify-content:center;padding:0;touch-action:manipulation}
  #rot{position:fixed;inset:0;z-index:8;background:#0a0006;color:#fff;display:none;flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center;padding:24px;
    font-family:Anton,"Archivo Black",Impact,sans-serif}
  #rot .ph{width:58px;height:96px;border:4px solid #fff;border-radius:10px;animation:rr 1.8s ease-in-out infinite}
  @keyframes rr{0%,20%{transform:rotate(0)}55%,100%{transform:rotate(-90deg)}}
  #rot h2{margin:0;font-size:28px;letter-spacing:.04em;color:#ff2a3a} #rot p{margin:0;font-family:Georgia,serif;font-size:16px;max-width:320px;opacity:.9}
  #rot button,#ios button{font:inherit;font-size:18px;padding:10px 18px;border:3px solid #fff;background:#d0001a;color:#fff;transform:skewX(-8deg);letter-spacing:.04em}
  #ios{position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:7;max-width:92vw;background:rgba(10,0,6,.92);color:#fff;border:2px solid #fff;padding:8px 10px;
    display:none;align-items:center;gap:10px;font-family:Georgia,serif;font-size:13px}
  #ios button{font-size:13px;padding:4px 10px;font-family:Anton,Impact,sans-serif}
  `;
  doc.head.appendChild(css);
  const tc = doc.createElement('div'); tc.id = 'tc'; doc.body.appendChild(tc);
  const stk = doc.createElement('div'); stk.className = 'stk'; tc.appendChild(stk);
  const knob = doc.createElement('div'); knob.className = 'knob'; tc.appendChild(knob);
  const pz = doc.createElement('div'); pz.className = 'pz'; pz.textContent = '❚❚'; tc.appendChild(pz);
  // botones: posición desde la esquina inferior derecha (en px para una pantalla de 390 px de alto), radio
  const BTNS = [
    { k: 'attack', es: 'Ataque', en: 'Attack', x: 132, y: 64, r: 40 },
    { k: 'special', es: 'Especial', en: 'Special', x: 56, y: 124, r: 40 },
    { k: 'jump', es: 'Salto', en: 'Jump', x: 50, y: 40, r: 33 },
    { k: 'shield', es: 'Escudo', en: 'Shield', x: 140, y: 152, r: 29 },
    { k: 'grab', es: 'Agarre', en: 'Grab', x: 214, y: 40, r: 27 },
    { k: 'strong', es: 'Smash', en: 'Smash', x: 210, y: 118, r: 27 },
  ];
  for (const b of BTNS) { b.el = doc.createElement('div'); b.el.className = 'b k-' + b.k; tc.appendChild(b.el); }
  const fsb = doc.createElement('button'); fsb.id = 'fsb'; fsb.textContent = '⛶'; doc.body.appendChild(fsb);
  const rot = doc.createElement('div'); rot.id = 'rot'; doc.body.appendChild(rot);
  const ios = doc.createElement('div'); ios.id = 'ios'; doc.body.appendChild(ios);

  let U = 1, VW = 0, VH = 0;
  function layout() {
    VW = innerWidth; VH = innerHeight;
    U = Math.max(0.75, Math.min(1.6, Math.min(VW, VH) / 390));
    for (const b of BTNS) {
      const s = b.el.style, r = b.r * U;
      b.cx = VW - (b.x * U) - 8; b.cy = VH - (b.y * U) - 6; b.rr = r;
      s.left = b.cx + 'px'; s.top = b.cy + 'px'; s.width = s.height = r * 2 + 'px';
      s.fontSize = Math.round((b.r > 35 ? 13 : 11) * U) + 'px';
      b.el.textContent = L(b.es, b.en);
    }
    const R = 54 * U;
    stk.style.width = stk.style.height = R * 2 + 'px';
    knob.style.width = knob.style.height = R * 0.8 + 'px';
    if (T.stick.id === null) placeStick(110 * U, VH - 100 * U, true);
  }
  function placeStick(x, y, idle) {
    T.stick.ox = x; T.stick.oy = y;
    stk.style.left = x + 'px'; stk.style.top = y + 'px';
    knob.style.left = x + 'px'; knob.style.top = y + 'px';
    stk.classList.toggle('idle', !!idle); knob.style.opacity = idle ? 0 : 1;
  }
  layout();
  addEventListener('resize', () => { layout(); refresh(); });
  addEventListener('orientationchange', () => setTimeout(() => { layout(); refresh(); dispatchEvent(new Event('resize')); }, 250));

  // ---------- entrada ----------
  function btnAt(x, y) {
    let best = null, bd = 1e9;
    for (const b of BTNS) { const d = Math.hypot(x - b.cx, y - b.cy); if (d < b.rr * 1.22 && d < bd) { bd = d; best = b; } }
    return best;
  }
  function setStick(x, y) {
    const R = 54 * U, s = T.stick;
    let dx = x - s.ox, dy = y - s.oy;
    const m = Math.hypot(dx, dy);
    // el stick «sigue» al dedo si se aleja demasiado (como en los juegos de móvil)
    if (m > R * 1.35) { const k = (m - R * 1.35) / m; placeStick(s.ox + dx * k, s.oy + dy * k); dx = x - s.ox; dy = y - s.oy; }
    const mm = Math.min(R, Math.hypot(dx, dy)), a = Math.atan2(dy, dx);
    knob.style.left = s.ox + Math.cos(a) * mm + 'px'; knob.style.top = s.oy + Math.sin(a) * mm + 'px';
    let nx = dx / R, ny = dy / R;
    const n = Math.hypot(nx, ny);
    if (n < 0.22) { nx = ny = 0; } else { const k = Math.min(1, (n - 0.22) / 0.62) / n; nx *= k; ny *= k; }
    s.x = H.clamp(nx, -1, 1); s.y = H.clamp(ny, -1, 1);
  }
  function down(e) {
    e.preventDefault();
    T.on = true; H.Audio.unlock();
    const x = e.clientX, y = e.clientY;
    const b = btnAt(x, y);
    if (b) { T.ptr.set(e.pointerId, b); T.btn[b.k] = (T.btn[b.k] || 0) + 1; b.el.classList.add('on'); if (navigator.vibrate) try { navigator.vibrate(6); } catch (er) {} return; }
    if (x < VW * 0.5 && T.stick.id === null) { T.stick.id = e.pointerId; placeStick(x, y, false); setStick(x, y); }
  }
  function move(e) {
    if (e.pointerId === T.stick.id) { setStick(e.clientX, e.clientY); return; }
    const cur = T.ptr.get(e.pointerId);
    if (cur === undefined) return;
    // deslizar el dedo de un botón a otro (p. ej. de Ataque a Especial)
    const b = btnAt(e.clientX, e.clientY);
    if (b && b !== cur) { release(cur); T.ptr.set(e.pointerId, b); T.btn[b.k] = (T.btn[b.k] || 0) + 1; b.el.classList.add('on'); }
  }
  function release(b) { if (!b) return; T.btn[b.k] = Math.max(0, (T.btn[b.k] || 1) - 1); if (!T.btn[b.k]) b.el.classList.remove('on'); }
  function up(e) {
    if (e.pointerId === T.stick.id) { T.stick.id = null; T.stick.x = T.stick.y = 0; placeStick(110 * U, VH - 100 * U, true); return; }
    const b = T.ptr.get(e.pointerId);
    if (b !== undefined) { T.ptr.delete(e.pointerId); release(b); }
  }
  function clearAll() { T.ptr.clear(); T.btn = {}; for (const b of BTNS) b.el.classList.remove('on'); T.stick.id = null; T.stick.x = T.stick.y = 0; placeStick(110 * U, VH - 100 * U, true); }
  tc.addEventListener('pointerdown', down);
  tc.addEventListener('pointermove', move);
  tc.addEventListener('pointerup', up);
  tc.addEventListener('pointercancel', up);
  tc.addEventListener('contextmenu', (e) => e.preventDefault());
  pz.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation();
    const M = curMatch();
    if (M && !M.paused) { M.paused = true; M.pauseSel = 0; H.Audio.sfx('menu'); clearAll(); }
  });

  // la entrada táctil se suma a la del Jugador 1
  const read0 = I.read;
  I.read = function (dev) {
    const r = read0.call(this, dev);
    if (dev !== 'kb1' || !T.live) return r;
    const s = T.stick;
    if (s.id !== null && (s.x || s.y)) { r.x = s.x; r.y = s.y; r.digital = false; }
    for (const b of BTNS) if (T.btn[b.k]) r.b[b.k] = true;
    r.noTap = true; // en móvil se salta con el botón, así ↑ + ataque es siempre el golpe hacia arriba
    return r;
  };

  // ---------- estado: ¿se está jugando un combate? ----------
  function curMatch() { const s = H.curScene && H.curScene(); return s && s.M && s.M === H.curMatch ? s.M : null; }
  let wasLive = false;
  function tick() {
    const M = curMatch();
    const live = T.on && !!M && !M.paused && M.phase !== 'done' && M.phase !== 'end';
    if (live !== wasLive) { tc.classList.toggle('live', live); if (!live) clearAll(); wasLive = live; }
    T.live = live;
    if (H.settings.lang !== T.lang) { T.lang = H.settings.lang; layout(); refresh(); }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // ---------- pantalla completa automática, giro y avisos ----------
  const portrait = () => innerHeight > innerWidth * 1.05;
  function refresh() {
    const touch = T.on;
    fsb.style.display = touch && FS.can && !FS.is() && !portrait() ? 'flex' : 'none';
    rot.innerHTML = '<div class="ph"></div><h2>' + L('GIRA EL TELÉFONO', 'ROTATE YOUR PHONE') + '</h2><p>' +
      L('Super Bible Bros se juega en horizontal.', 'Super Bible Bros is played in landscape.') + '</p>' +
      (FS.can ? '<button id="rotfs">' + L('PANTALLA COMPLETA', 'FULLSCREEN') + '</button>' : '');
    rot.style.display = touch && portrait() ? 'flex' : 'none';
    const rb = doc.getElementById('rotfs'); if (rb) rb.onclick = () => FS.enter();
    const showIOS = touch && isIOS && !FS.can && !FS.standalone() && !portrait() && !H.settings.iosHint;
    if (showIOS) {
      ios.innerHTML = '<span>' + L('Para jugar sin la barra del navegador: toca <b>Compartir</b> → <b>Agregar a pantalla de inicio</b> y abre el juego desde ahí.',
        'To play without the browser bar: tap <b>Share</b> → <b>Add to Home Screen</b> and open the game from there.') + '</span><button>OK</button>';
      ios.querySelector('button').onclick = () => { H.settings.iosHint = true; H.save(); refresh(); };
    }
    ios.style.display = showIOS ? 'flex' : 'none';
  }
  fsb.addEventListener('click', () => FS.enter());
  doc.addEventListener('fullscreenchange', () => { refresh(); setTimeout(() => dispatchEvent(new Event('resize')), 60); });
  doc.addEventListener('webkitfullscreenchange', refresh);
  // al tocar la pantalla en el móvil: activar el modo táctil y, si está permitido, pasar a pantalla completa en horizontal
  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    const first = !T.on;
    T.on = true;
    if (H.settings.autoFS && FS.can && !FS.is()) FS.enter();
    if (first) refresh();
  }, true);
  refresh();
  H.touch.refresh = () => { layout(); refresh(); };
})();
