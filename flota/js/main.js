// Mar de Estrellas — escenario, controles, HUD y bucle principal.
(function () {
  'use strict';
  const G = window.G, S = G.S, Sim = G.Sim, V = G.View, FORMS = G.FORMS;
  const { clamp, fmt, mmss, keys, mouse, wrap } = G;
  const $ = (id) => document.getElementById(id);
  G.mode = 'command'; G.speed = 1; G.paused = false; G.slowmo = false;
  const sel = new Set();
  let awaiting = null, started = false, hud, hx, drag = null, lastNum = { k: -1, t: 0 }, panelT = 0, logN = -1, endShown = false;

  // ---------- escenario: tres flotas que convergen ----------
  function setup(diff) {
    Sim.reset();
    sel.clear(); awaiting = null; endShown = false; logN = -1;
    const our = [
      { name: 'Primera Flota Imperial', short: '1ª Flota', cmdr: 'Tú, desde el Alba', n: 700, x: 0, y: 0, h: 0 },
      { name: 'Segunda Flota Imperial', short: '2ª Flota', cmdr: 'Vicealmirante Corvin von Halde', n: 520, x: -120, y: -820, h: 0 },
      { name: 'Tercera Flota Imperial', short: '3ª Flota', cmdr: 'Vicealmirante Aurel Mosbach', n: 520, x: -120, y: 820, h: 0 },
      { name: 'Cuarta Flota Imperial', short: '4ª Flota', cmdr: 'Contraalmirante Tobias Renner', n: 420, x: -900, y: 0, h: 0 },
    ];
    our.forEach((o) => Sim.addFleet(Object.assign({ side: 0, form: 'line' }, o)));
    const m = diff || 1;
    const foes = [
      { name: 'Ala de Hierro', short: 'Ala de Hierro', cmdr: 'Mariscal Dravo Kessran', n: 1100, x: 4700, y: 300, h: Math.PI, personality: 'aggressive', script: { x: 300, y: 0, until: 75 } },
      { name: 'Ala del Norte', short: 'Ala del Norte', cmdr: 'Almirante Bastian Kolt', n: 960, x: -1700, y: -6200, h: Math.PI / 2, personality: 'cautious', speedMul: 0.62, script: { x: 0, y: -300, until: 170 } },
      { name: 'Ala del Sur', short: 'Ala del Sur', cmdr: 'Almirante Ferenc Odra', n: 960, x: -2000, y: 6100, h: -Math.PI / 2, personality: 'hunter', speedMul: 0.62, script: { x: 0, y: 300, until: 170 } },
    ];
    foes.forEach((o) => { const f = Sim.addFleet(Object.assign({ side: 1, form: 'column' }, o, { n: Math.round(o.n * m) })); f.order = { type: 'move', x: o.script.x, y: o.script.y }; });
    Sim.setPlayer(G.fleets[0], 'Alba');
    V.build();
    V.cam.tx = 500; V.cam.ty = 0; V.cam.zoom = 5200; V.cam.chase = 1.2;
    V.snapCamera();
    G.msg('La República viene en tres alas, desde el este, el norte y el sur.', -1, true);
    G.msg('Si se juntan, nos rodean. Hay que golpearlas una por una.', -1);
    sel.add(0);
    buildPanels();
  }

  // ---------- utilidades ----------
  const ours = () => G.fleets.filter((f) => f.side === 0);
  const selected = () => [...sel].map((i) => G.fleets[i]).filter((f) => f && !f.gone && !f.routed && f.alive > 0);
  const P = () => G.player;
  function aimedFoe() {
    // en la nave: la flota enemiga que tienes enfrente
    const p = P(); if (!p || !p.alive) return null;
    const i = p.idx, c = Math.cos(S.h[i]), s = Math.sin(S.h[i]);
    let best = null, bs = 1e9;
    for (const f of Sim.foesOf(0)) {
      const dx = f.cx - S.x[i], dy = f.cy - S.y[i], fw = dx * c + dy * s, sd = Math.abs(-dx * s + dy * c);
      if (fw < 0) continue;
      const sc = sd - f.rad * 0.8 + fw * 0.15;
      if (sc < bs) { bs = sc; best = f; }
    }
    return best || Sim.nearestFoe(p.fleet);
  }
  function hoverFoe() {
    if (G.mode === 'pilot') return aimedFoe();
    const w = V.worldAt(mouse.x, mouse.y);
    return w ? Sim.fleetAt(w.x, w.y, 1) : null;
  }

  // ---------- órdenes del jugador ----------
  function issue(cmd, target) {
    const list = selected();
    if (!list.length) { hint('Primero selecciona una flota (1–4 o clic).'); return; }
    if (cmd === 'hold' || cmd === 'retreat' || cmd === 'follow') {
      list.forEach((f) => Sim.order(f, { type: cmd }, false));
      awaiting = null; return;
    }
    const T = target || hoverFoe();
    if (!T) { awaiting = cmd; hint('Elige una flota enemiga (clic derecho).'); return; }
    list.forEach((f) => {
      if (cmd === 'charge') { if (f.form !== 'wedge') Sim.order(f, { type: 'form', form: 'wedge' }, true); Sim.order(f, { type: 'attack', fid: T.id, charge: true }); }
      else Sim.order(f, { type: cmd, fid: T.id });
    });
    awaiting = null;
  }
  function setForm(form) {
    const list = selected();
    if (!list.length) { hint('Primero selecciona una flota.'); return; }
    list.forEach((f) => Sim.order(f, { type: 'form', form }));
  }
  function moveTo(x, y, h) {
    const list = selected();
    if (!list.length) return;
    // las flotas se acomodan una al lado de otra frente al punto
    const cx = list.reduce((a, f) => a + f.x, 0) / list.length, cy = list.reduce((a, f) => a + f.y, 0) / list.length;
    const hh = h === undefined ? Math.atan2(y - cy, x - cx) : h;
    const px = -Math.sin(hh), py = Math.cos(hh);
    const sorted = list.slice().sort((a, b) => (a.x - cx) * px + (a.y - cy) * py - ((b.x - cx) * px + (b.y - cy) * py));
    const total = sorted.reduce((a, f) => a + f.rad * 1.4 + 60, 0);
    let off = -total / 2;
    sorted.forEach((f) => {
      const w = f.rad * 1.4 + 60, o = off + w / 2; off += w;
      Sim.order(f, { type: 'move', x: x + px * o, y: y + py * o, h: h === undefined ? undefined : hh });
    });
    V.marker = { x, y, h: hh, t: 1.2 };
  }
  let hintT = 0, hintTxt = '';
  function hint(t) { hintTxt = t; hintT = 3.5; }

  // modos: 'walk' (a pie por el puente), 'pilot' (timón del Alba), 'command' (mapa táctico)
  function setMode(m) {
    const p = P(), Br = G.Bridge;
    if (!p || !p.alive) m = 'command';
    const prev = G.mode;
    if (m === prev) return;
    if (m === 'pilot') {
      p.v = Math.hypot(S.vx[p.idx], S.vy[p.idx]);
      if (p.fleet.order.type === 'hold' || p.fleet.order.type === 'move') { Sim.order(p.fleet, { type: 'follow', silent: true }, true); }
      if (!Br.st.sitting) { Br.st.sitting = true; Br.st.sit = 1; Br.st.sitT = null; Br.st.x = -3.55; Br.st.z = 0; Br.st.yaw = 0; }
      hint('Al timón del Alba. W/S acelerar · A/D girar · clic disparar · rueda: cámara afuera o adentro · E: levantarte.');
    } else if (prev === 'pilot' && p.fleet.order.type === 'follow') Sim.order(p.fleet, { type: 'hold', silent: true }, true);
    if (m === 'command' && p) { V.cam.tx = S.x[p.idx]; V.cam.ty = S.y[p.idx]; }
    if (m === 'walk') {
      if (Br.st.sitting) Br.standUp();
      hint('A pie en el puente. W/S caminar · A/D girar · Shift correr · E junto al sillón o la mesa · P/Tab: cambiar de vista.');
    }
    G.mode = m;
    ['walk', 'pilot', 'map'].forEach((k) => $('b-' + k).classList.toggle('on', (k === 'map' ? 'command' : k) === m));
  }
  G.setMode = setMode;
  function toggleMode() { setMode(G.mode === 'command' ? 'pilot' : 'command'); }
  function setSpeed(v) {
    if (v === 0) G.paused = !G.paused;
    else { G.paused = false; G.speed = v === 0.3 ? 1 : v; G.slowmo = v === 0.3; }
    document.querySelectorAll('[data-speed]').forEach((b) => {
      const s = +b.dataset.speed;
      b.classList.toggle('on', s === 0 ? G.paused : !G.paused && (s === 0.3 ? G.slowmo : !G.slowmo && G.speed === s));
    });
  }

  // ---------- entrada ----------
  function selectFleet(f, add) {
    if (!add) sel.clear();
    if (f) { if (add && sel.has(f.id)) sel.delete(f.id); else sel.add(f.id); G.Audio.sfx('click'); }
  }
  function input(rdt) {
    const T = G.tap;
    if (T('Tab')) toggleMode();
    if (T('Space')) setSpeed(0);
    if (T('KeyQ')) setSpeed(G.slowmo ? 1 : 0.3);
    if (T('Escape')) { awaiting = null; drag = null; }
    // selección
    for (let k = 1; k <= 4; k++) if (T('Digit' + k)) {
      const f = G.fleets[k - 1];
      if (!f || f.side !== 0) continue;
      selectFleet(f, keys.ShiftLeft || keys.ShiftRight);
      const now = performance.now();
      if (lastNum.k === k && now - lastNum.t < 350 && G.mode === 'command') { V.cam.tx = f.cx; V.cam.ty = f.cy; }
      lastNum = { k, t: now };
    }
    if (T('Digit0') || T('Backquote')) { sel.clear(); ours().forEach((f) => !f.gone && sel.add(f.id)); }
    // formaciones y órdenes
    for (const id of G.FORM_LIST) if (T(FORMS[id].key)) setForm(id);
    if (T('KeyT')) issue('attack');
    if (T('KeyF')) issue('focus');
    if (T('KeyG')) issue('charge');
    if (T('KeyH')) issue('hold');
    if (T('KeyR')) issue('retreat');
    if (T('KeyY')) issue('follow');
    if (T('KeyP')) setMode('walk');
    if (T('KeyE') && P()) {
      if (G.mode === 'command') { const i = P().idx; V.cam.tx = S.x[i]; V.cam.ty = S.y[i]; }
      else if (G.mode === 'pilot') setMode('walk');
      else if (G.mode === 'walk') { const n = G.Bridge.near(); if (n === 'chair') G.Bridge.sitDown(); else if (n === 'table') setMode('command'); }
    }

    const overMini = inMini(mouse.x, mouse.y);
    if (G.mode === 'command') {
      // cámara
      const sp = V.cam.zoom * 0.9 * rdt;
      if (keys.KeyW || keys.ArrowUp) V.cam.ty -= sp;
      if (keys.KeyS || keys.ArrowDown) V.cam.ty += sp;
      if (keys.KeyA || keys.ArrowLeft) V.cam.tx -= sp;
      if (keys.KeyD || keys.ArrowRight) V.cam.tx += sp;
      if (mouse.wheel) V.cam.zoom = clamp(V.cam.zoom * Math.pow(1.0012, mouse.wheel), 260, 11000);
      if (!overMini) {
        if (mouse.clickL) {
          const w = V.worldAt(mouse.x, mouse.y);
          if (w) {
            const foe = Sim.fleetAt(w.x, w.y, 1);
            if (awaiting && foe) issue(awaiting, foe);
            else { const f = Sim.fleetAt(w.x, w.y, 0); selectFleet(f, keys.ShiftLeft || keys.ShiftRight); }
          }
        }
        if (mouse.clickR) { const w = V.worldAt(mouse.x, mouse.y); if (w) drag = { x: w.x, y: w.y, sx: mouse.x, sy: mouse.y }; }
        if (mouse.relR && drag) {
          const w = V.worldAt(mouse.x, mouse.y);
          const moved = Math.hypot(mouse.x - drag.sx, mouse.y - drag.sy) > 18;
          const foe = Sim.fleetAt(drag.x, drag.y, 1);
          if (foe && !moved) issue(awaiting || (keys.ControlLeft ? 'focus' : 'attack'), foe);
          else if (w) moveTo(drag.x, drag.y, moved ? Math.atan2(w.y - drag.y, w.x - drag.x) : undefined);
          drag = null;
        }
      }
    } else if (G.mode === 'pilot') {
      if (mouse.wheel) V.cam.chase = clamp(V.cam.chase * Math.pow(1.0016, mouse.wheel), 0.08, 4);
      if (V.cam.chase < 0.12 && mouse.wheel < 0) V.cam.chase = 0.08;
    } else if (G.mode === 'walk') {
      const st = G.Bridge.st;
      if (mouse.wheel) st.camDist = clamp(st.camDist * Math.pow(1.0012, mouse.wheel), 1.6, 9);
      if (mouse.r && !overMini) { st.camYaw -= (mouse.x - (G.lastMX || mouse.x)) * 0.006; } else st.camYaw *= Math.pow(0.2, rdt);
      G.lastMX = mouse.x;
    }
    // minimapa: funciona en los dos modos
    if (overMini) {
      const w = miniToWorld(mouse.x, mouse.y);
      if (mouse.clickL) {
        const foe = Sim.fleetAt(w.x, w.y, 1);
        if (awaiting && foe) issue(awaiting, foe);
        else { const f = nearestOwn(w.x, w.y, 500); if (f) selectFleet(f, keys.ShiftLeft || keys.ShiftRight); else if (G.mode === 'command') { V.cam.tx = w.x; V.cam.ty = w.y; } }
      }
      if (mouse.clickR) {
        const foe = Sim.fleetAt(w.x, w.y, 1) || nearestFoeAt(w.x, w.y, 450);
        if (foe) issue(awaiting || 'attack', foe); else moveTo(w.x, w.y);
      }
    }
  }
  function nearestOwn(x, y, r) { let b = null, bd = r; for (const f of ours()) { if (f.gone) continue; const d = Math.hypot(f.cx - x, f.cy - y); if (d < bd) { bd = d; b = f; } } return b; }
  function nearestFoeAt(x, y, r) { let b = null, bd = r; for (const f of Sim.foesOf(0)) { const d = Math.hypot(f.cx - x, f.cy - y); if (d < bd) { bd = d; b = f; } } return b; }
  function pilotCtl() {
    const pilot = G.mode === 'pilot' && started;
    return {
      fwd: pilot && (keys.KeyW || keys.ArrowUp), back: pilot && (keys.KeyS || keys.ArrowDown),
      left: pilot && (keys.KeyA || keys.ArrowLeft), right: pilot && (keys.KeyD || keys.ArrowRight),
      boost: pilot && (keys.ShiftLeft || keys.ShiftRight),
      fire: pilot && mouse.l && !inMini(mouse.x, mouse.y), cannon: pilot && mouse.r && !inMini(mouse.x, mouse.y),
    };
  }

  function walkCtl() {
    const w = G.mode === 'walk' && started;
    return { fwd: w && (keys.KeyW || keys.ArrowUp), back: w && (keys.KeyS || keys.ArrowDown), left: w && (keys.KeyA || keys.ArrowLeft), right: w && (keys.KeyD || keys.ArrowRight), run: w && (keys.ShiftLeft || keys.ShiftRight) };
  }
  function drawWalkHUD() {
    const n = G.Bridge.near(), W = innerWidth, H = innerHeight;
    const txt = n === 'chair' ? 'E · Sentarte en el sillón de mando y tomar el timón del Alba' : n === 'table' ? 'E · Mesa táctica: dirigir a todas las flotas' : n === 'window' ? 'La batalla, vista desde el ventanal del Alba' : '';
    hx.textAlign = 'center';
    if (txt) {
      hx.font = '600 15px Cinzel, Georgia, serif'; const w = hx.measureText(txt).width + 40;
      hx.fillStyle = 'rgba(8,6,8,.8)'; hx.fillRect(W / 2 - w / 2, H * 0.72, w, 34);
      hx.strokeStyle = 'rgba(217,173,82,.7)'; hx.strokeRect(W / 2 - w / 2 + 0.5, H * 0.72 + 0.5, w, 34);
      hx.fillStyle = '#efe4c8'; hx.fillText(txt, W / 2, H * 0.72 + 22);
    }
    hx.font = '12px system-ui, sans-serif'; hx.fillStyle = 'rgba(239,228,200,.7)';
    hx.fillText('W/S caminar · A/D girar · Shift correr · rueda y clic derecho: cámara · E: usar · Tab: mapa táctico', W / 2, 74);
    hx.textAlign = 'left';
  }
  // si la máquina no aguanta, baja la calidad sola
  let qAcc = 0, qN = 0, qCool = 0;
  function autoQuality(rdt) {
    if (!started || G.paused) return;
    qAcc += rdt; qN++; qCool -= rdt;
    if (qAcc > 3) { const avg = qAcc / qN; qAcc = 0; qN = 0; if (avg > 0.036 && V.quality > 0 && qCool <= 0) { V.setQuality(V.quality - 1); qCool = 6; showQ(); } }
  }
  const QTXT = ['BAJA', 'MEDIA', 'ALTA'];
  function showQ() { $('b-q').textContent = 'GRÁFICOS: ' + QTXT[V.quality]; }

  // ---------- minimapa ----------
  const MINI = { w: 210, h: 210, range: 7600 };
  function miniRect() { return { x: innerWidth - MINI.w - 10, y: innerHeight - MINI.h - 210, w: MINI.w, h: MINI.h }; }
  function inMini(x, y) { if (!started) return false; const r = miniRect(); return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
  function miniToWorld(x, y) { const r = miniRect(); return { x: ((x - r.x) / r.w - 0.5) * 2 * MINI.range + MINI.cx, y: ((y - r.y) / r.h - 0.5) * 2 * MINI.range + MINI.cy }; }
  MINI.cx = 0; MINI.cy = 0;
  function drawMini() {
    const r = miniRect(), g = hx;
    g.save();
    g.fillStyle = 'rgba(4,9,18,.82)'; g.fillRect(r.x, r.y, r.w, r.h);
    g.strokeStyle = 'rgba(120,170,210,.3)'; g.strokeRect(r.x + 0.5, r.y + 0.5, r.w, r.h);
    g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip();
    const k = r.w / (2 * MINI.range), mx = (x) => r.x + r.w / 2 + (x - MINI.cx) * k, my = (y) => r.y + r.h / 2 + (y - MINI.cy) * k;
    g.strokeStyle = 'rgba(80,130,170,.12)';
    for (let q = -6000; q <= 6000; q += 2000) { g.beginPath(); g.moveTo(mx(q), r.y); g.lineTo(mx(q), r.y + r.h); g.moveTo(r.x, my(q)); g.lineTo(r.x + r.w, my(q)); g.stroke(); }
    // naves (muestra)
    for (let i = 0; i < S.n; i += 3) {
      if (!S.alive[i]) continue;
      g.fillStyle = S.side[i] ? 'rgba(110,178,255,.8)' : 'rgba(242,196,109,.85)';
      g.fillRect(mx(S.x[i]), my(S.y[i]), 1.2, 1.2);
    }
    for (const f of G.fleets) {
      if (f.gone || f.alive <= 0) continue;
      const x = mx(f.cx), y = my(f.cy);
      if (f.side === 0 && sel.has(f.id)) { g.strokeStyle = '#f2c46d'; g.beginPath(); g.arc(x, y, Math.max(5, f.rad * k * 0.9), 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = f.side ? '#6eb2ff' : '#f2c46d'; g.font = '9px ui-monospace, monospace';
      g.fillText(f.side ? f.short.replace('Ala ', '').slice(0, 7) : String(f.id + 1), x + 6, y - 4);
    }
    // vista de la cámara
    if (G.mode === 'command') { const a = V.worldAt(0, 0), b = V.worldAt(innerWidth, innerHeight); if (a && b) { g.strokeStyle = 'rgba(255,255,255,.25)'; g.strokeRect(mx(a.x), my(a.y), (b.x - a.x) * k, (b.y - a.y) * k); } }
    const p = P();
    if (p && p.alive) { const i = p.idx, x = mx(S.x[i]), y = my(S.y[i]); g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(x + Math.cos(S.h[i]) * 7, y + Math.sin(S.h[i]) * 7); g.lineTo(x + Math.cos(S.h[i] + 2.5) * 5, y + Math.sin(S.h[i] + 2.5) * 5); g.lineTo(x + Math.cos(S.h[i] - 2.5) * 5, y + Math.sin(S.h[i] - 2.5) * 5); g.closePath(); g.stroke(); }
    g.restore();
    g.fillStyle = '#6f8296'; g.font = '10px ui-monospace, monospace'; g.fillText('CARTA TÁCTICA', r.x + 6, r.y + 13);
  }

  // ---------- HUD dentro del mundo ----------
  function ringOnPlane(x, y, rad, col, dash, w) {
    hx.beginPath();
    let pen = false;
    for (let k = 0; k <= 40; k++) {
      const a = (k / 40) * Math.PI * 2, p = V.project(x + Math.cos(a) * rad, y + Math.sin(a) * rad, 0);
      if (!p.ok || Math.abs(p.x) > 4 * innerWidth || Math.abs(p.y) > 4 * innerHeight) { pen = false; continue; }
      if (!pen) hx.moveTo(p.x, p.y); else hx.lineTo(p.x, p.y);
      pen = true;
    }
    hx.strokeStyle = col; hx.lineWidth = w || 1; hx.setLineDash(dash || []); hx.stroke(); hx.setLineDash([]); hx.lineWidth = 1;
  }
  function arrowOnPlane(x1, y1, x2, y2, col, dash) {
    const a = V.project(x1, y1, 0), b = V.project(x2, y2, 0);
    if (!a.ok || !b.ok) return;
    hx.strokeStyle = col; hx.setLineDash(dash || []); hx.beginPath(); hx.moveTo(a.x, a.y); hx.lineTo(b.x, b.y); hx.stroke(); hx.setLineDash([]);
    const an = Math.atan2(b.y - a.y, b.x - a.x);
    hx.beginPath(); hx.moveTo(b.x, b.y); hx.lineTo(b.x - Math.cos(an - 0.4) * 9, b.y - Math.sin(an - 0.4) * 9); hx.moveTo(b.x, b.y); hx.lineTo(b.x - Math.cos(an + 0.4) * 9, b.y - Math.sin(an + 0.4) * 9); hx.stroke();
  }
  function diamond(x, y, s, col, fill) { hx.beginPath(); hx.moveTo(x, y - s); hx.lineTo(x + s, y); hx.lineTo(x, y + s); hx.lineTo(x - s, y); hx.closePath(); if (fill) { hx.fillStyle = fill; hx.fill(); } hx.strokeStyle = col; hx.stroke(); }
  function drawWorldHUD() {
    if (V.inside) return;
    const tac = G.mode === 'command', now = G.time;
    hx.font = '11px system-ui, sans-serif'; hx.textAlign = 'center';
    for (const f of G.fleets) {
      if (f.gone || f.alive <= 0) continue;
      const own = f.side === 0, col = own ? 'rgba(242,196,109,' : 'rgba(110,178,255,';
      const c = V.project(f.cx, f.cy, 0);
      if (!c.ok) continue;
      const top = V.project(f.cx, f.cy - f.rad * 0.9, 0), lift = Math.max(18, c.y - top.y + 10);
      const isSel = own && sel.has(f.id);
      if (isSel && tac) ringOnPlane(f.cx, f.cy, f.rad * 0.95 + 25, col + '.75)', [], 1.2);
      if (tac || isSel) {
        // rumbo
        const hp = V.project(f.cx + Math.cos(f.h) * (f.rad + 90), f.cy + Math.sin(f.h) * (f.rad + 90), 0);
        if (tac) { hx.strokeStyle = col + '.35)'; hx.beginPath(); hx.moveTo(c.x, c.y); hx.lineTo(hp.x, hp.y); hx.stroke(); }
      }
      // etiqueta
      const showLabel = tac || Math.hypot(c.x - innerWidth / 2, c.y - innerHeight / 2) < innerWidth * 0.6;
      if (showLabel) {
        const ly = c.y - lift;
        const label = f.short + '  ' + fmt(f.alive * G.SHIPS_PER);
        hx.fillStyle = 'rgba(2,5,12,.55)'; const w = hx.measureText(label).width + 10; hx.fillRect(c.x - w / 2, ly - 11, w, 15);
        hx.fillStyle = col + (f.routed ? '.5)' : '1)'); hx.fillText(label, c.x, ly);
        // estado
        let st = '';
        if (f.routed) st = 'HUYE';
        else if (now - (f.crossT || -99) < 1.2) st = 'FUEGO CRUZADO';
        else if (now - f.flankT < 1.2) st = 'ATACADA POR EL FLANCO';
        else if (f.flagDead) st = 'SIN MANDO';
        if (st) { hx.fillStyle = own ? '#ff7a5c' : '#d6e8ff'; hx.font = 'bold 10px system-ui, sans-serif'; hx.fillText(st, c.x, ly - 14); hx.font = '11px system-ui, sans-serif'; }
        // barra de moral
        hx.fillStyle = 'rgba(255,255,255,.12)'; hx.fillRect(c.x - 22, ly + 5, 44, 2);
        hx.fillStyle = f.coh < 0.35 ? '#ff7a5c' : col + '.9)'; hx.fillRect(c.x - 22, ly + 5, 44 * f.coh, 2);
      }
      // órdenes en curso y en camino
      if (own && tac) {
        const o = f.order, a = isSel ? '.8)' : '.3)';
        if (o.type === 'move') arrowOnPlane(f.cx, f.cy, o.x, o.y, col + a, [6, 5]);
        if ((o.type === 'attack' || o.type === 'focus') && G.fleets[o.fid] && !G.fleets[o.fid].gone) { const T = G.fleets[o.fid]; arrowOnPlane(f.cx, f.cy, T.cx, T.cy, o.type === 'focus' ? 'rgba(255,240,200,' + (isSel ? '.9)' : '.4)') : 'rgba(255,122,92,' + a, o.charge ? [] : [10, 4]); }
        if (f.pending.length) {
          const pd = f.pending[f.pending.length - 1];
          hx.fillStyle = '#8fb7ff'; hx.font = '10px ui-monospace, monospace';
          hx.fillText('⟳ orden en camino ' + Math.max(0, pd.at - now).toFixed(1) + 's', c.x, c.y + lift * 0.4 + 16);
          hx.font = '11px system-ui, sans-serif';
        }
      }
      // buque insignia
      if (f.flag >= 0 && S.alive[f.flag] && !(P() && f.flag === P().idx)) {
        const q = V.project(S.x[f.flag], S.y[f.flag], S.z[f.flag]);
        if (q.ok) diamond(q.x, q.y, tac ? 4 : 6, own ? '#f2c46d' : '#6eb2ff', own ? null : 'rgba(110,178,255,.25)');
      }
    }
    // tu nave
    const p = P();
    if (p && p.alive && G.mode === 'command') {
      const q = V.project(S.x[p.idx], S.y[p.idx], 0);
      if (q.ok) { hx.strokeStyle = '#fff'; hx.beginPath(); hx.arc(q.x, q.y, 6, 0, Math.PI * 2); hx.stroke(); hx.fillStyle = '#fff'; hx.font = 'bold 10px system-ui'; hx.fillText('ALBA', q.x, q.y + 18); }
    }
    // arrastre de orden de movimiento
    if (drag && G.mode === 'command') {
      const w = V.worldAt(mouse.x, mouse.y);
      if (w && Math.hypot(mouse.x - drag.sx, mouse.y - drag.sy) > 18) { ringOnPlane(drag.x, drag.y, 30, 'rgba(242,196,109,.8)'); arrowOnPlane(drag.x, drag.y, w.x, w.y, 'rgba(242,196,109,.9)'); }
    }
    if (V.marker && V.marker.t > 0) { V.marker.t -= 1 / 60; ringOnPlane(V.marker.x, V.marker.y, 40 + (1.2 - V.marker.t) * 80, 'rgba(242,196,109,' + V.marker.t * 0.6 + ')'); }
    // flota enemiga bajo el cursor / apuntada
    const hf = started ? hoverFoe() : null;
    if (hf && (awaiting || G.mode === 'pilot' || drag === null)) {
      const show = awaiting || G.mode === 'pilot' || (V.worldAt(mouse.x, mouse.y) && Sim.fleetAt(V.worldAt(mouse.x, mouse.y).x, V.worldAt(mouse.x, mouse.y).y, 1));
      if (show && G.mode === 'command') ringOnPlane(hf.cx, hf.cy, hf.rad * 0.95 + 25, awaiting ? 'rgba(255,122,92,.9)' : 'rgba(110,178,255,.55)', [4, 4]);
      else if (show) {
        // en la nave: corchetes sobre la flota que tienes enfrente
        const q = V.project(hf.cx, hf.cy, 0);
        if (q.ok) { const r = 34; hx.strokeStyle = 'rgba(110,178,255,.8)'; hx.beginPath();
          for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { hx.moveTo(q.x + sx * r, q.y + sy * (r - 10)); hx.lineTo(q.x + sx * r, q.y + sy * r); hx.lineTo(q.x + sx * (r - 10), q.y + sy * r); }
          hx.stroke(); hx.fillStyle = 'rgba(110,178,255,.9)'; hx.font = '10px ui-monospace, monospace'; hx.fillText('BLANCO DE LAS ÓRDENES', q.x, q.y + r + 14); }
      }
    }
    hx.textAlign = 'left';
  }

  // ---------- HUD de la nave ----------
  function drawPilotHUD() {
    const p = P(); if (!p) return;
    const W = innerWidth, H = innerHeight, i = p.idx;
    // retícula al frente
    const a = V.project(S.x[i] + Math.cos(S.h[i]) * 400, S.y[i] + Math.sin(S.h[i]) * 400, S.z[i]);
    if (a.ok) {
      hx.strokeStyle = 'rgba(242,196,109,.85)'; hx.lineWidth = 1.2;
      hx.beginPath(); hx.arc(a.x, a.y, 16, 0, Math.PI * 2); hx.stroke();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { hx.beginPath(); hx.moveTo(a.x + dx * 22, a.y + dy * 22); hx.lineTo(a.x + dx * 30, a.y + dy * 30); hx.stroke(); }
      if (p.charge > 0) { hx.strokeStyle = '#fff'; hx.lineWidth = 3; hx.beginPath(); hx.arc(a.x, a.y, 24, -Math.PI / 2, -Math.PI / 2 + (p.charge / 1.3) * Math.PI * 2); hx.stroke(); }
      hx.lineWidth = 1;
    }
    // paneles de la nave
    const x0 = W / 2 - 170, y0 = H - 64;
    hx.fillStyle = 'rgba(4,9,18,.75)'; hx.fillRect(x0, y0, 340, 54); hx.strokeStyle = 'rgba(120,170,210,.3)'; hx.strokeRect(x0 + 0.5, y0 + 0.5, 340, 54);
    hx.font = '10px ui-monospace, monospace'; hx.fillStyle = '#6f8296';
    hx.fillText('CASCO DEL ALBA', x0 + 10, y0 + 14); hx.fillText('VELOCIDAD', x0 + 180, y0 + 14);
    hx.fillText('BATERÍAS', x0 + 10, y0 + 40); hx.fillText('CAÑÓN PRINCIPAL', x0 + 180, y0 + 40);
    const bar = (x, y, w, v, col) => { hx.fillStyle = 'rgba(255,255,255,.1)'; hx.fillRect(x, y, w, 4); hx.fillStyle = col; hx.fillRect(x, y, w * clamp(v, 0, 1), 4); };
    bar(x0 + 10, y0 + 19, 150, p.hp / p.hpMax, p.hp < 35 ? '#ff7a5c' : '#9fe08a');
    bar(x0 + 180, y0 + 19, 150, Math.abs(p.v) / 150, '#8fb7ff');
    bar(x0 + 10, y0 + 45, 150, 1 - p.cd / 0.55, '#f2c46d');
    bar(x0 + 180, y0 + 45, 150, p.cannonCd > 0 ? 1 - p.cannonCd / 14 : 1, p.cannonCd > 0 ? '#6f8296' : '#fff');
    hx.fillStyle = '#c9d6e3'; hx.textAlign = 'right';
    hx.fillText(Math.round(p.hp) + '%', x0 + 160, y0 + 14); hx.fillText(Math.round(Math.abs(p.v) * 10) + ' u', x0 + 330, y0 + 14);
    hx.fillText(p.cannonCd > 0 ? p.cannonCd.toFixed(0) + 's' : 'LISTO', x0 + 330, y0 + 40);
    hx.textAlign = 'left';
    if (G.time - p.exposed < 0.5) {
      hx.fillStyle = 'rgba(255,122,92,' + (0.6 + 0.4 * Math.sin(G.time * 12)) + ')'; hx.font = 'bold 13px system-ui'; hx.textAlign = 'center';
      hx.fillText('¡EL ALBA ESTÁ EXPUESTA! VUELVE CON TU FLOTA', W / 2, y0 - 14); hx.textAlign = 'left';
    }
    if (G.time - p.lastHit < 0.25) { hx.fillStyle = 'rgba(255,80,40,.12)'; hx.fillRect(0, 0, W, H); }
  }
  // ---------- paneles ----------
  function buildPanels() {
    const forms = $('o-forms'); forms.innerHTML = '';
    G.FORM_LIST.forEach((id) => {
      const b = document.createElement('button'); b.dataset.form = id; b.title = FORMS[id].desc;
      b.innerHTML = '<i>' + FORMS[id].k + '</i>' + FORMS[id].name; b.onclick = () => setForm(id); forms.appendChild(b);
    });
    const fl = $('fleets'); fl.innerHTML = '';
    ours().forEach((f) => {
      const d = document.createElement('div'); d.className = 'card'; d.id = 'card' + f.id;
      d.innerHTML = '<div class="nm"><span><span class="k">' + (f.id + 1) + '</span><b>' + f.name + '</b></span><span class="n"></span></div><div class="cm">' + f.cmdr + '</div>' +
        '<div class="bar str"><i></i></div><div class="bar coh"><i></i></div><div class="st"><span class="f"></span><span class="o"></span></div>';
      d.onclick = (e) => { selectFleet(f, e.shiftKey); };
      d.ondblclick = () => { V.cam.tx = f.cx; V.cam.ty = f.cy; };
      fl.appendChild(d);
    });
    $('log').innerHTML = '';
  }
  const ORDER_TXT = { move: 'avanza', attack: 'ataca', focus: 'fuego concentrado', hold: 'mantiene', retreat: 'se retira', follow: 'te sigue' };
  function updatePanels() {
    let a = 0, b = 0;
    for (const f of G.fleets) { if (f.gone) continue; if (f.side === 0) a += f.alive; else b += f.alive; }
    $('t-ours').textContent = fmt(a * G.SHIPS_PER); $('t-theirs').textContent = fmt(b * G.SHIPS_PER); $('t-clock').textContent = mmss(G.time);
    ours().forEach((f) => {
      const d = $('card' + f.id); if (!d) return;
      d.classList.toggle('sel', sel.has(f.id)); d.classList.toggle('dead', f.gone || f.alive <= 0);
      d.querySelector('.n').textContent = f.gone && f.alive <= 0 ? 'aniquilada' : fmt(f.alive * G.SHIPS_PER);
      d.querySelector('.str i').style.width = (100 * f.alive / f.n0) + '%';
      const cb = d.querySelector('.coh'); cb.classList.toggle('low', f.coh < 0.35); cb.querySelector('i').style.width = (100 * f.coh) + '%';
      let o = ORDER_TXT[f.order.type] || '';
      if ((f.order.type === 'attack' || f.order.type === 'focus') && G.fleets[f.order.fid]) o += ' · ' + G.fleets[f.order.fid].short;
      if (f.order.charge) o = 'carga · ' + G.fleets[f.order.fid].short;
      let alert = '';
      if (f.routed) alert = 'HUYE'; else if (G.time - (f.crossT || -99) < 2) alert = 'FUEGO CRUZADO'; else if (G.time - f.flankT < 2) alert = 'FLANCO'; else if (f.flagDead) alert = 'SIN MANDO';
      d.querySelector('.f').innerHTML = FORMS[f.form].name + (alert ? ' · <span class="alert">' + alert + '</span>' : '');
      d.querySelector('.o').innerHTML = f.pending.length ? '<span class="pend">⟳ ' + Math.max(0, f.pending[f.pending.length - 1].at - G.time).toFixed(1) + 's</span>' : o;
    });
    // inteligencia
    let h = '<h4>REPÚBLICA DE VAEL</h4>';
    G.fleets.filter((f) => f.side === 1).forEach((f) => {
      const st = f.gone && f.alive <= 0 ? 'aniquilada' : f.routed || f.gone ? 'en fuga' : FORMS[f.form].name + (f.flagDead ? ' · sin mando' : '');
      h += '<div class="ecard' + (f.gone || f.routed ? ' gone' : '') + '" data-f="' + f.id + '"><div class="nm"><b>' + f.short + '</b><span>' + fmt(f.alive * G.SHIPS_PER) + '</span></div><div class="cm">' + f.cmdr + ' · ' + st + '</div><div class="bar"><i style="width:' + (100 * f.alive / f.n0) + '%"></i></div></div>';
    });
    $('intel').innerHTML = h;
    // órdenes
    const list = selected();
    $('o-sel').innerHTML = list.length ? 'Seleccionada: <b>' + list.map((f) => f.short).join(', ') + '</b>' + (G.mode === 'pilot' ? ' · las órdenes van a la flota enemiga que tienes enfrente' : '') : 'Ninguna flota seleccionada · 1–4 o clic';
    document.querySelectorAll('#o-forms button').forEach((bt) => bt.classList.toggle('on', list.length > 0 && list.every((f) => f.form === bt.dataset.form)));
    document.querySelectorAll('#o-cmds button').forEach((bt) => { bt.disabled = !list.length; bt.classList.toggle('on', awaiting === bt.dataset.cmd); });
    $('o-hint').textContent = hintT > 0 ? hintTxt : awaiting ? 'Elige una flota enemiga para: ' + ({ attack: 'atacar', focus: 'fuego concentrado', charge: 'cargar en cuña' }[awaiting]) + ' (Esc cancela)' : G.paused ? 'EN PAUSA · puedes dar órdenes' : '';
    // bitácora
    if (G.log.length !== logN || (G.log.length && G.log[G.log.length - 1] !== $('log')._last)) {
      logN = G.log.length; $('log')._last = G.log[G.log.length - 1];
      $('log').innerHTML = G.log.slice(-9).map((m) => '<div class="s' + m.side + (m.imp ? ' imp' : '') + '"><span class="tm">' + mmss(m.t) + '</span>' + m.text + '</div>').join('');
    }
  }

  // ---------- final ----------
  function showEnd() {
    endShown = true;
    const o = G.over, s = G.stats;
    const lost = s.lost[0] * G.SHIPS_PER, killed = s.lost[1] * G.SHIPS_PER;
    const total0 = ours().reduce((a, f) => a + f.n0, 0) * G.SHIPS_PER;
    let grade = o.win ? 'VICTORIA' : 'DERROTA';
    if (o.win) grade = lost < total0 * 0.3 ? 'VICTORIA DECISIVA' : lost < total0 * 0.6 ? 'VICTORIA' : 'VICTORIA PÍRRICA';
    $('e-kicker').textContent = 'BATALLA DE LOS TRES VIENTOS · ' + mmss(G.time);
    $('e-title').textContent = grade;
    $('e-why').textContent = o.why + (o.win ? ' Lo que queda de la República se retira del sistema Korva. Gloria al Imperio.' : ' La flota que queda se repliega.');
    const rows = [
      ['Naves enemigas destruidas', fmt(killed)], ['Naves propias perdidas', fmt(lost)],
      ['Buques insignia enemigos derribados', s.flagKills], ['Flotas enemigas puestas en fuga', s.routed[1]],
      ['Naves destruidas por el Alba', fmt((P() ? P().kills : 0) * G.SHIPS_PER)],
    ];
    $('e-stats').innerHTML = rows.map((r) => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>').join('');
    $('end').classList.remove('hide');
  }

  // ---------- bucle ----------
  let last = performance.now();
  const step = (rdt) => {
    input(rdt);
    let dt = 0;
    if (!started && !G.over) { const h = Math.min(rdt, 0.034); Sim.step(h); dt = h; }
    if (started && !G.paused && !G.over) {
      dt = rdt * G.speed * (G.slowmo ? 0.3 : 1);
      const n = Math.max(1, Math.ceil(dt / 0.034)), h = dt / n, ctl = pilotCtl();
      for (let k = 0; k < n; k++) { Sim.playerControl(h, ctl); Sim.step(h); }
    }
    if (started && G.over && !endShown) { G.overT = (G.overT || 0) + rdt; if (G.overT > 2.5) showEnd(); }
    if (!started && G.over) { setup(1); G.Bridge.placeAtWindow(); }
    if (P() && !P().alive && started && G.mode !== 'command') setMode('command');
    // el puente: tu almirante, la tripulación y la mesa holográfica
    const bm = !started ? 'title' : G.mode === 'walk' ? 'walk' : G.mode === 'pilot' && V.cam.chase < 0.12 ? 'seat' : 'none';
    if (G.mode === 'pilot' && V.cam.chase < 0.12 && !G.Bridge.st.sitting && !G.Bridge.st.sitT) { const b = G.Bridge.st; b.sitting = true; b.sit = 1; b.x = -3.55; b.z = 0; b.yaw = 0; }
    G.Bridge.update(rdt, walkCtl(), bm);
    autoQuality(rdt);
    // la carta táctica sigue la acción
    const p = P();
    if (p) { MINI.cx = G.lerp(MINI.cx, clamp(S.x[p.idx], -2500, 2500), 0.02); MINI.cy = G.lerp(MINI.cy, clamp(S.y[p.idx], -2500, 2500), 0.02); }
    V.render(!G.paused ? (G.over ? rdt * 0.5 : dt) : 0, rdt);
    hx.clearRect(0, 0, innerWidth, innerHeight);
    if (started) {
      if (G.mode === 'pilot') drawPilotHUD();
      if (G.mode === 'walk') drawWalkHUD();
      drawWorldHUD();
      drawMini();
      panelT -= rdt; hintT -= rdt;
      if (panelT <= 0) { panelT = 0.2; updatePanels(); }
    }
    G.endFrame();
  };
  function frame(t) {
    const rdt = Math.min(0.05, (t - last) / 1000); last = t;
    step(rdt);
    requestAnimationFrame(frame);
  }
  window.__step = (ms) => step(ms / 1000);

  function resizeHud() { hud.width = innerWidth * devicePixelRatio; hud.height = innerHeight * devicePixelRatio; hud.style.width = innerWidth + 'px'; hud.style.height = innerHeight + 'px'; hx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); }
  function start(diff) {
    setup(diff);
    started = true; G.over = null; G.overT = 0; G.mode = 'title'; G.Bridge.placeAtWindow(); setMode('walk');
    setSpeed(1);
    ['title', 'end'].forEach((id) => $(id).classList.add('hide'));
    ['top', 'fleets', 'orders', 'intel', 'log'].forEach((id) => $(id).classList.remove('hide'));
    G.Audio.unlock();
    updatePanels();
  }
  G.start = start;
  window.addEventListener('load', () => {
    if (!window.THREE) { document.body.innerHTML = '<p style="padding:40px;color:#fff">No se pudo cargar three.js. Revisa tu conexión.</p>'; return; }
    hud = $('hud'); hx = hud.getContext('2d'); resizeHud(); addEventListener('resize', resizeHud);
    V.init($('world')); G.bindMouse(V.canvas);
    G.mode = 'title'; setup(1); G.Bridge.placeAtWindow(); // la batalla de fondo en la portada
    V.cam.zoom = 3600; V.cam.tx = 1600; V.cam.ty = 600;
    $('b-start').onclick = () => start(1);
    $('b-hard').onclick = () => start(1.25);
    $('b-again').onclick = () => { $('end').classList.add('hide'); $('title').classList.remove('hide'); started = false; G.mode = 'title'; setup(1); G.Bridge.placeAtWindow(); ['top', 'fleets', 'orders', 'intel', 'log'].forEach((id) => $(id).classList.add('hide')); };
    $('b-help').onclick = () => { $('help').classList.remove('hide'); if (!G.paused) setSpeed(0); };
    $('b-close').onclick = () => $('help').classList.add('hide');
    G.Bridge.onSeated = () => { if (started && G.mode === 'walk') { setMode('pilot'); V.cam.chase = 0.08; } };
    $('b-walk').onclick = () => setMode('walk'); $('b-pilot').onclick = () => setMode('pilot'); $('b-map').onclick = () => setMode('command');
    $('b-q').onclick = () => { V.setQuality((V.quality + 2) % 3); qCool = 1e9; showQ(); };
    showQ();
    // tu almirante: capa y cabello
    const look = () => document.querySelectorAll('[data-cape],[data-hair]').forEach((b) => b.classList.toggle('on', G.Bridge.look.cape === b.dataset.cape || G.Bridge.look.hair === b.dataset.hair));
    document.querySelectorAll('[data-cape]').forEach((b) => (b.onclick = () => { G.Bridge.setLook('cape', b.dataset.cape); look(); }));
    document.querySelectorAll('[data-hair]').forEach((b) => (b.onclick = () => { G.Bridge.setLook('hair', b.dataset.hair); look(); }));
    look();
    document.querySelectorAll('.crest').forEach((el) => (el.style.backgroundImage = 'url(' + G.Bridge.emblemURL(160) + ')'));
    document.querySelectorAll('[data-speed]').forEach((b) => (b.onclick = () => setSpeed(+b.dataset.speed)));
    document.querySelectorAll('#o-cmds button').forEach((b) => (b.onclick = () => issue(b.dataset.cmd)));
    $('intel').addEventListener('click', (e) => { const c = e.target.closest('.ecard'); if (!c) return; const f = G.fleets[+c.dataset.f]; if (awaiting && f) issue(awaiting, f); else if (f && G.mode === 'command') { V.cam.tx = f.cx; V.cam.ty = f.cy; } });
    // en la portada la cámara gira despacio sobre las flotas
    requestAnimationFrame((t) => { last = t; frame(t); });
  });
})();
