// Mar de Estrellas — escenarios, mando por escuadras, formaciones propias, HUD y bucle principal.
(function () {
  'use strict';
  const G = window.G, S = G.S, Sim = G.Sim, V = G.View, CLS = G.CLS;
  const { clamp, fmt, mmss, keys, mouse, wrap } = G;
  const $ = (id) => document.getElementById(id);
  G.mode = 'command'; G.speed = 1; G.paused = false; G.slowmo = false;
  const sel = new Set();
  let started = false, scen = 'battle', hud, hx, panelT = 0, logN = -1, endShown = false;
  let downL = null, downR = null, armed = -1, cgroups = {}, lastNum = { k: -1, t: 0 };
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  const COL_OUR = '#e8bd62', COL_THEIR = '#6eb2ff';

  // =====================================================================
  //  Formaciones: plantillas en una cuadrícula (arriba es el frente)
  // =====================================================================
  const CELL = 175, GW = 9, GH = 7;
  const LET = { A: 'bb', C: 'cr', D: 'dd', P: 'cv', G: 'guard' };
  const DEFAULT_TPL = [
    { name: 'Línea de batalla', rows: ['.........', 'DCAAAACCD', 'D..CGC..D', '...P.P...', '.........', '.........', '.........'] },
    { name: 'Tenaza', rows: ['D.......D', 'DC.....CD', '.CAA.AAC.', '...CGC...', '...P.P...', '.........', '.........'] },
    { name: 'Punta de lanza', rows: ['....A....', '...A.A...', '..C.A.C..', '.D.CGC.D.', 'D...C...D', '...P.P...', '.........'] },
    { name: 'Erizo', rows: ['.........', '...DAD...', '..A.C.A..', '.C.PGP.C.', '..A.C.A..', '...DCD...', '.........'] },
    { name: 'Mi formación 1', rows: ['.........', '.........', '.........', '.........', '.........', '.........', '.........'] },
    { name: 'Mi formación 2', rows: ['.........', '.........', '.........', '.........', '.........', '.........', '.........'] },
  ];
  const TPL_KEYS = ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN'], TPL_K = ['Z', 'X', 'C', 'V', 'B', 'N'];
  let TPL = JSON.parse(JSON.stringify(DEFAULT_TPL));
  try { const s = JSON.parse(localStorage.getItem('flota_tpl_v1') || 'null'); if (Array.isArray(s) && s.length === 6 && s.every((t) => t && Array.isArray(t.rows) && t.rows.length === GH)) TPL = s; } catch (e) { /* sin almacenamiento */ }
  const saveTpl = () => { try { localStorage.setItem('flota_tpl_v1', JSON.stringify(TPL)); } catch (e) { /* nada */ } };
  // casillas ocupadas, centradas: fx hacia el frente, fy hacia la derecha
  function tplSlots(t) {
    const out = [];
    t.rows.forEach((row, r) => { for (let c = 0; c < GW; c++) { const k = LET[row[c]]; if (k) out.push({ k, r, c, fx: -r * CELL, fy: (c - (GW - 1) / 2) * CELL }); } });
    if (!out.length) return out;
    const mx = out.reduce((a, s) => a + s.fx, 0) / out.length, my = out.reduce((a, s) => a + s.fy, 0) / out.length;
    out.forEach((s) => { s.fx -= mx; s.fy -= my; });
    return out;
  }
  const kindOf = (f) => (f.king && f.side === 0 ? 'guard' : f.cls);

  // =====================================================================
  //  Escenarios
  // =====================================================================
  function spawnFromRows(rows, side, x, y, h, base) {
    const t = { rows }, slots = tplSlots(t), c = Math.cos(h), s = Math.sin(h), count = {};
    return slots.map((sl) => {
      const k = sl.k === 'guard' ? 'cr' : sl.k;
      count[k] = (count[k] || 0) + 1;
      const o = Object.assign({ side, cls: k, x: x + sl.fx * c - sl.fy * s, y: y + sl.fx * s + sl.fy * c, h }, base);
      if (sl.k === 'guard') { o.king = true; o.name = base.kingName; o.short = base.kingShort || base.kingName; o.cmdr = base.cmdr; }
      else { o.name = CLS[k].name + ' ' + ROMAN[count[k] - 1]; o.short = o.name; }
      if (side === 1) { o.name = (base.prefix || '') + o.name; o.short = o.name; }
      if (base.nMul) o.n = Math.round(CLS[k].n * base.nMul);
      const f = Sim.addFleet(o);
      f.slotOff = [sl.fx, sl.fy];
      return f;
    });
  }
  function setup(diff, which) {
    scen = which || 'battle';
    Sim.reset(); Sim.winAt = 0.75;
    sel.clear(); armed = -1; endShown = false; logN = -1; downL = downR = null; G.tut = null; cgroups = {};
    G.hard = diff > 1;
    if (scen === 'training') {
      // entrenamiento: una pieza de cada clase contra tres enemigos quietos
      spawnFromRows(['.........', '.........', '...D.....', '..CAP....', '...G.....', '.........', '.........'], 0, 0, 0, 0, { kingName: 'Guardia del Alba', cmdr: 'Tú' });
      const e = { prefix: '', grp: 'ent', passive: true };
      Sim.addFleet(Object.assign({ side: 1, cls: 'cv', name: 'Portanaves enemigo', x: 1500, y: -650, h: Math.PI, n: 24 }, e));
      Sim.addFleet(Object.assign({ side: 1, cls: 'cr', name: 'Cruceros enemigos', x: 1900, y: 250, h: Math.PI }, e));
      Sim.addFleet(Object.assign({ side: 1, cls: 'bb', name: 'Acorazados enemigos', x: 2300, y: 800, h: Math.PI }, e));
      G.groups = {};
      Sim.winAt = 0.98;
      G.tut = { step: 0, flags: {} };
    } else {
      spawnFromRows(TPL[0].rows.some((r) => r.includes('G')) ? TPL[0].rows : DEFAULT_TPL[0].rows, 0, 0, 0, 0, { kingName: 'Guardia del Alba', cmdr: 'Tú' });
      const m = diff || 1;
      G.groups = {
        // el este se detiene fuera de alcance y espera a las otras dos alas para golpear juntos
        este: { name: 'Ala de Hierro', cmdr: 'Mariscal Dravo Kessran', script: { x: 2500, y: 0, until: 150, face: [0, 0] } },
        norte: { name: 'Ala del Norte', cmdr: 'Almirante Bastian Kolt', script: { x: 0, y: -900, until: 150 } },
        sur: { name: 'Ala del Sur', cmdr: 'Almirante Ferenc Odra', script: { x: 0, y: 900, until: 150 } },
      };
      spawnFromRows(['D..C..D', '.CAGAC.', '...P...'].map((r) => r.padEnd(GW, '.')).concat(['.........', '.........', '.........', '.........']), 1, 4700, 300, Math.PI,
        { grp: 'este', nMul: m, kingName: 'Insignia de Kessran', cmdr: 'Mariscal Dravo Kessran', prefix: 'Hierro · ' });
      spawnFromRows(['C.D.C', '.CAP.'].map((r) => r.padEnd(GW, '.')).concat(['.........', '.........', '.........', '.........', '.........']), 1, -1700, -6200, Math.PI / 2,
        { grp: 'norte', nMul: m, prefix: 'Norte · ' });
      spawnFromRows(['D.C.D', '.CAP.'].map((r) => r.padEnd(GW, '.')).concat(['.........', '.........', '.........', '.........', '.........']), 1, -2000, 6100, -Math.PI / 2,
        { grp: 'sur', nMul: m, prefix: 'Sur · ' });
      G.fleets.filter((f) => f.side === 1).forEach((f) => { const g = G.groups[f.grp]; f.order = { type: 'move', x: g.script.x, y: g.script.y }; });
    }
    Sim.setPlayer(G.kings[0], 'Alba');
    // grupos de mando por clase: 1 acorazados, 2 cruceros, 3 destructores, 4 portanaves, 5 guardia
    ours().forEach((f) => { const g = f.king ? 5 : CLS[f.cls].id + 1; (cgroups[g] = cgroups[g] || []).push(f.id); });
    V.build();
    if (scen === 'training') { V.cam.tx = 900; V.cam.ty = 100; V.cam.zoom = 2600; }
    else { V.cam.tx = 500; V.cam.ty = 0; V.cam.zoom = 5200; }
    V.cam.chase = 1.2;
    V.snapCamera();
    if (scen === 'battle') {
      G.msg('La República viene en tres alas: este, norte y sur. Juntas son más que nosotros.', -1, true);
      G.msg('El Ala de Hierro se detiene al este y espera a las otras dos para atacar juntas. Si esperas tú también, te rodean.', -1);
      G.msg('Golpéalas una por una antes de que se junten. Si derribas el buque insignia de Kessran, se rinden.', -1);
    }
    buildPanels();
  }

  // =====================================================================
  //  utilidades
  // =====================================================================
  const ours = () => G.fleets.filter((f) => f.side === 0);
  const selected = () => [...sel].map((i) => G.fleets[i]).filter((f) => f && Sim.live(f));
  const P = () => G.player;
  const meanH = (list) => Math.atan2(list.reduce((a, f) => a + Math.sin(f.h), 0), list.reduce((a, f) => a + Math.cos(f.h), 0));
  const centroid = (list) => ({ x: list.reduce((a, f) => a + f.x, 0) / list.length, y: list.reduce((a, f) => a + f.y, 0) / list.length });
  let hintT = 0, hintTxt = '';
  function hint(t, d) { hintTxt = t; hintT = d || 4; }

  // ---------- plan de movimiento: dónde termina cada escuadra ----------
  function plan(list, x, y, h, tplIdx) {
    if (!list.length) return [];
    const c0 = centroid(list);
    const far = Math.hypot(x - c0.x, y - c0.y) > 260;
    const hh = h !== undefined ? h : far ? Math.atan2(y - c0.y, x - c0.x) : meanH(list);
    const c = Math.cos(hh), s = Math.sin(hh), out = [];
    if (tplIdx >= 0) {
      const slots = tplSlots(TPL[tplIdx]).map((sl) => ({ ...sl, wx: x + sl.fx * c - sl.fy * s, wy: y + sl.fx * s + sl.fy * c, used: false }));
      const free = new Set(list);
      const assign = (match) => {
        const pairs = [];
        for (const f of free) slots.forEach((sl, k) => { if (!sl.used && match(f, sl)) pairs.push([Math.hypot(f.x - sl.wx, f.y - sl.wy), f, k]); });
        pairs.sort((a, b) => a[0] - b[0]);
        for (const [, f, k] of pairs) { if (!free.has(f) || slots[k].used) continue; slots[k].used = true; free.delete(f); out.push({ f, x: slots[k].wx, y: slots[k].wy, h: hh }); }
      };
      assign((f, sl) => sl.k === kindOf(f));
      assign((f, sl) => (sl.k === 'guard' && f.cls === 'cr') || (kindOf(f) === 'guard' && sl.k === 'cr'));
      assign(() => true);
      // las que no caben forman una fila detrás
      const back = slots.length ? Math.min(...slots.map((sl) => sl.fx)) - CELL : 0;
      let k = 0; const rest = [...free];
      rest.forEach((f) => { const fy = (k - (rest.length - 1) / 2) * CELL; k++; out.push({ f, x: x + back * c - fy * s, y: y + back * s + fy * c, h: hh }); });
      return out;
    }
    if (list.length === 1) return [{ f: list[0], x, y, h: hh }];
    // moverse como uno solo: se conserva la forma del grupo, girada hacia el nuevo frente
    const rot = wrap(hh - meanH(list)), rc = Math.cos(rot), rs = Math.sin(rot);
    for (const f of list) { const dx = f.x - c0.x, dy = f.y - c0.y; out.push({ f, x: x + dx * rc - dy * rs, y: y + dx * rs + dy * rc, h: hh }); }
    return out;
  }
  function issueMove(list, x, y, h, tplIdx, add) {
    const pl = plan(list, x, y, h, tplIdx);
    pl.forEach((p) => Sim.order(p.f, { type: 'move', x: p.x, y: p.y, h: p.h }, add));
    if (pl.length) { G.Audio.sfx('order'); V.marker = { x, y, t: 1.2 }; }
    return pl;
  }
  function issueAttack(list, T, add) {
    list.forEach((f) => Sim.order(f, { type: 'attack', fid: T.id }, add));
    if (list.length) { G.Audio.sfx('order'); G.msg(list.length === 1 ? list[0].short + ' ataca a ' + T.short + '.' : list.length + ' escuadras atacan a ' + T.short + '.', 0); }
  }
  function armTemplate(k) {
    if (!sel.size) ours().forEach((f) => Sim.live(f) && sel.add(f.id));
    armed = armed === k ? -1 : k;
    if (armed >= 0) {
      if (!tplSlots(TPL[k]).length) { armed = -1; hint('Esa formación está vacía. Diséñala con «✎ Diseñar formaciones».'); return; }
      hint('«' + TPL[k].name + '»: haz clic donde la quieras. Arrastra para elegir hacia dónde mira. Esc cancela.', 6);
    }
  }
  // modos: 'walk' (a pie por el puente), 'pilot' (timón del Alba), 'command' (mapa táctico)
  function setMode(m) {
    const p = P(), Br = G.Bridge;
    if (!p || !p.alive) m = 'command';
    const prev = G.mode;
    if (m === prev) return;
    if (m === 'pilot') {
      p.v = Math.hypot(S.vx[p.idx], S.vy[p.idx]);
      Sim.order(p.fleet, { type: 'follow' });
      if (!Br.st.sitting) { Br.st.sitting = true; Br.st.sit = 1; Br.st.sitT = null; Br.st.x = -3.55; Br.st.z = 0; Br.st.yaw = 0; }
      hint('Al timón del Alba. W/S acelerar · A/D girar · clic disparar · rueda: cámara · E: levantarte. Tu guardia te sigue.');
    } else if (prev === 'pilot' && p.fleet.order.type === 'follow') Sim.order(p.fleet, { type: 'hold' });
    if (m === 'command' && p && prev !== 'title') { V.cam.tx = S.x[p.idx]; V.cam.ty = S.y[p.idx]; }
    if (m === 'walk') {
      if (Br.st.sitting) Br.standUp();
      hint('A pie en el puente. W/S caminar · A/D girar · E en la mesa táctica o en el sillón · Tab: mapa táctico.');
    }
    G.mode = m;
    ['walk', 'pilot', 'map'].forEach((k) => $('b-' + k).classList.toggle('on', (k === 'map' ? 'command' : k) === m));
  }
  G.setMode = setMode;
  function toggleMode() { setMode(G.mode === 'command' ? 'pilot' : 'command'); }
  function setSpeed(v) {
    if (v === 0) {
      if (G.hard && !G.paused) { G.slowmo = !G.slowmo; hint(G.slowmo ? 'En Difícil no hay pausa: el tiempo va a ¼.' : 'Tiempo normal.'); }
      else G.paused = !G.paused;
    } else { G.paused = false; G.speed = v === 0.3 ? 1 : v; G.slowmo = v === 0.3; }
    document.querySelectorAll('[data-speed]').forEach((b) => {
      const s = +b.dataset.speed;
      b.classList.toggle('on', s === 0 ? G.paused : !G.paused && (s === 0.3 ? G.slowmo : !G.slowmo && G.speed === s));
    });
  }

  // =====================================================================
  //  entrada
  // =====================================================================
  function selectOne(f, add) {
    if (!add) sel.clear();
    if (f) { if (add && sel.has(f.id)) sel.delete(f.id); else sel.add(f.id); G.Audio.sfx('click'); }
  }
  function selectClass(k, add) {
    if (!add) sel.clear();
    ours().forEach((f) => Sim.live(f) && kindOf(f) === k && sel.add(f.id));
    G.Audio.sfx('click');
  }
  function centerOn(list) { if (!list.length) return; const c = centroid(list); V.cam.tx = c.x; V.cam.ty = c.y; }
  const moved = (d) => d && Math.hypot(mouse.x - d.sx, mouse.y - d.sy) > 12;
  function input(rdt) {
    const T = G.tap, shift = keys.ShiftLeft || keys.ShiftRight;
    if ($('editor') && !$('editor').classList.contains('hide')) return;
    if (T('Tab')) toggleMode();
    if (T('Space')) setSpeed(0);
    if (T('Escape')) { armed = -1; downL = downR = null; }
    if (T('KeyP')) setMode('walk');
    if (T('KeyE') && P()) {
      if (G.mode === 'command') { const i = P().idx; V.cam.tx = S.x[i]; V.cam.ty = S.y[i]; }
      else if (G.mode === 'pilot') setMode('walk');
      else if (G.mode === 'walk') { const n = G.Bridge.near(); if (n === 'chair') G.Bridge.sitDown(); else if (n === 'table') setMode('command'); }
    }
    // grupos de mando: número selecciona, Alt + número guarda
    for (let k = 1; k <= 9; k++) if (T('Digit' + k)) {
      if (keys.AltLeft || keys.AltRight) { cgroups[k] = [...sel]; hint('Grupo ' + k + ' guardado (' + sel.size + ' escuadras).'); continue; }
      const ids = (cgroups[k] || []).filter((id) => Sim.live(G.fleets[id]));
      if (!shift) sel.clear();
      ids.forEach((id) => sel.add(id));
      const now = performance.now();
      if (lastNum.k === k && now - lastNum.t < 350) centerOn(selected());
      lastNum = { k, t: now };
      if (ids.length) G.Audio.sfx('click');
    }
    if (T('KeyQ')) { sel.clear(); ours().forEach((f) => Sim.live(f) && sel.add(f.id)); G.Audio.sfx('click'); }
    if (T('KeyH')) { selected().forEach((f) => Sim.order(f, { type: 'hold' })); if (sel.size) G.Audio.sfx('order'); }
    if (T('KeyF')) centerOn(selected());
    TPL_KEYS.forEach((code, k) => { if (T(code) && G.mode !== 'walk') armTemplate(k); });

    const overMini = inMini(mouse.x, mouse.y);
    if (G.mode === 'command') {
      const sp = V.cam.zoom * 0.9 * rdt;
      if (keys.KeyW || keys.ArrowUp) V.cam.ty -= sp;
      if (keys.KeyS || keys.ArrowDown) V.cam.ty += sp;
      if (keys.KeyA || keys.ArrowLeft) V.cam.tx -= sp;
      if (keys.KeyD || keys.ArrowRight) V.cam.tx += sp;
      if (mouse.wheel) V.cam.zoom = clamp(V.cam.zoom * Math.pow(1.0012, mouse.wheel), 260, 11000);
      // botón izquierdo: seleccionar, caja de selección, o colocar la formación elegida
      if (mouse.clickL && !inMini(mouse.lx, mouse.ly)) { const w = V.worldAt(mouse.lx, mouse.ly); if (w) downL = { sx: mouse.lx, sy: mouse.ly, x: w.x, y: w.y, dbl: mouse.dblL }; }
      if (mouse.relL && downL) {
        const w = V.worldAt(mouse.x, mouse.y), mv = moved(downL);
        if (armed >= 0) {
          issueMove(selected(), downL.x, downL.y, mv && w ? Math.atan2(w.y - downL.y, w.x - downL.x) : undefined, armed, shift);
          if (G.tut) G.tut.flags.tpl = true;
          if (!shift) armed = -1;
        } else if (mv) {
          // caja
          const x0 = Math.min(downL.sx, mouse.x), x1 = Math.max(downL.sx, mouse.x), y0 = Math.min(downL.sy, mouse.y), y1 = Math.max(downL.sy, mouse.y);
          if (!shift) sel.clear();
          ours().forEach((f) => { if (!Sim.live(f)) return; const q = V.project(f.cx, f.cy, 0); if (q.ok && q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1) sel.add(f.id); });
          if (sel.size) G.Audio.sfx('click');
        } else {
          const f = Sim.fleetAt(downL.x, downL.y, 0);
          if (f && downL.dbl) selectClass(kindOf(f), shift);
          else if (f) selectOne(f, shift);
          else if (!shift) sel.clear();
        }
        downL = null;
      }
      // botón derecho: mover (arrastre = hacia dónde miran) o atacar
      if (mouse.clickR && !inMini(mouse.rx, mouse.ry)) { const w = V.worldAt(mouse.rx, mouse.ry); if (w) downR = { sx: mouse.rx, sy: mouse.ry, x: w.x, y: w.y }; }
      if (mouse.relR && downR) {
        const w = V.worldAt(mouse.x, mouse.y), mv = moved(downR), list = selected();
        const foe = Sim.fleetAt(downR.x, downR.y, 1, 30);
        if (!list.length) hint('Primero selecciona escuadras: clic en una ficha, o arrastra una caja con clic izquierdo.');
        else if (foe && !mv && armed < 0) issueAttack(list, foe, shift);
        else {
          issueMove(list, downR.x, downR.y, mv && w ? Math.atan2(w.y - downR.y, w.x - downR.x) : undefined, armed, shift);
          if (G.tut && mv) G.tut.flags.drag = true;
          if (armed >= 0 && G.tut) G.tut.flags.tpl = true;
          if (!shift) armed = -1;
        }
        downR = null;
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
    // minimapa
    if (overMini) {
      const w = miniToWorld(mouse.x, mouse.y);
      if (mouse.clickL) { V.cam.tx = w.x; V.cam.ty = w.y; if (G.mode !== 'command') setMode('command'); }
      if (mouse.clickR) {
        const list = selected(), foe = Sim.fleetAt(w.x, w.y, 1, 200);
        if (foe) issueAttack(list, foe, shift); else issueMove(list, w.x, w.y, undefined, armed, shift);
        armed = -1;
      }
    }
  }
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

  // =====================================================================
  //  dibujo: fichas, sombras, alcances
  // =====================================================================
  // pieza: ■ acorazado · ◆ crucero · ▲ destructor · ● portanaves · ♛ guardia del comandante
  function glyph(g, k, x, y, s, h, fill, stroke, lw) {
    g.save(); g.translate(x, y); g.beginPath();
    if (k === 'bb') { g.rotate(h || 0); g.rect(-s, -s, 2 * s, 2 * s); }
    else if (k === 'cr' || k === 'guard') { g.moveTo(0, -s * 1.25); g.lineTo(s * 1.1, 0); g.lineTo(0, s * 1.25); g.lineTo(-s * 1.1, 0); g.closePath(); }
    else if (k === 'dd') { g.rotate(h || 0); g.moveTo(s * 1.4, 0); g.lineTo(-s, s * 1.05); g.lineTo(-s, -s * 1.05); g.closePath(); }
    else { g.arc(0, 0, s * 1.1, 0, Math.PI * 2); }
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.4; g.stroke(); }
    if (k === 'guard') { g.fillStyle = stroke || '#fff'; g.beginPath(); g.moveTo(-s * 0.55, s * 0.25); g.lineTo(-s * 0.55, -s * 0.35); g.lineTo(-s * 0.25, -s * 0.05); g.lineTo(0, -s * 0.5); g.lineTo(s * 0.25, -s * 0.05); g.lineTo(s * 0.55, -s * 0.35); g.lineTo(s * 0.55, s * 0.25); g.closePath(); g.fill(); }
    g.restore();
  }
  G.glyph = glyph;
  function polyOnPlane(pts, col, fill, dash, w) {
    hx.beginPath(); let pen = false;
    for (const [x, y] of pts) {
      const p = V.project(x, y, 0);
      if (!p.ok || Math.abs(p.x) > 4 * innerWidth || Math.abs(p.y) > 4 * innerHeight) { pen = false; continue; }
      if (!pen) hx.moveTo(p.x, p.y); else hx.lineTo(p.x, p.y);
      pen = true;
    }
    if (fill) { hx.fillStyle = fill; hx.fill(); }
    if (col) { hx.strokeStyle = col; hx.lineWidth = w || 1; hx.setLineDash(dash || []); hx.stroke(); hx.setLineDash([]); hx.lineWidth = 1; }
  }
  function ringOnPlane(x, y, rad, col, dash, w) {
    const pts = []; for (let k = 0; k <= 48; k++) { const a = (k / 48) * Math.PI * 2; pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]); }
    polyOnPlane(pts, col, null, dash, w);
  }
  // alcance de fuego: abanico hacia el frente (círculo en los portanaves)
  function rangeOnPlane(f, col, fill) {
    const C = f.C, R = C.range + f.rad * 0.3;
    if (C.carrier) { ringOnPlane(f.cx, f.cy, R, col, [5, 5]); ringOnPlane(f.cx, f.cy, 430, 'rgba(255,120,90,.35)', [2, 6]); return; }
    const pts = [[f.cx, f.cy]];
    for (let k = 0; k <= 24; k++) { const a = f.h - C.arc + (2 * C.arc * k) / 24; pts.push([f.cx + Math.cos(a) * R, f.cy + Math.sin(a) * R]); }
    pts.push([f.cx, f.cy]);
    polyOnPlane(pts, col, fill, [5, 5]);
  }
  function arrowOnPlane(x1, y1, x2, y2, col, dash) {
    const a = V.project(x1, y1, 0), b = V.project(x2, y2, 0);
    if (!a.ok || !b.ok) return;
    hx.strokeStyle = col; hx.setLineDash(dash || []); hx.beginPath(); hx.moveTo(a.x, a.y); hx.lineTo(b.x, b.y); hx.stroke(); hx.setLineDash([]);
    const an = Math.atan2(b.y - a.y, b.x - a.x);
    hx.beginPath(); hx.moveTo(b.x, b.y); hx.lineTo(b.x - Math.cos(an - 0.4) * 8, b.y - Math.sin(an - 0.4) * 8); hx.moveTo(b.x, b.y); hx.lineTo(b.x - Math.cos(an + 0.4) * 8, b.y - Math.sin(an + 0.4) * 8); hx.stroke();
  }
  // rumbo en pantalla: proyecta un punto al frente
  function screenH(x, y, h) { const a = V.project(x, y, 0), b = V.project(x + Math.cos(h) * 100, y + Math.sin(h) * 100, 0); return Math.atan2(b.y - a.y, b.x - a.x); }
  function hoverFoe() {
    if (G.mode !== 'command') return null;
    const w = V.worldAt(mouse.x, mouse.y);
    return w ? Sim.fleetAt(w.x, w.y, 1, 30) : null;
  }
  function hoverOwn() {
    if (G.mode !== 'command') return null;
    const w = V.worldAt(mouse.x, mouse.y);
    return w ? Sim.fleetAt(w.x, w.y, 0, 30) : null;
  }
  function drawGhosts(pl, alpha) {
    for (const p of pl) {
      const a = V.project(p.f.cx, p.f.cy, 0), b = V.project(p.x, p.y, 0);
      if (!b.ok) continue;
      if (a.ok) { hx.strokeStyle = 'rgba(232,189,98,' + 0.25 * alpha + ')'; hx.setLineDash([3, 5]); hx.beginPath(); hx.moveTo(a.x, a.y); hx.lineTo(b.x, b.y); hx.stroke(); hx.setLineDash([]); }
      const sh = screenH(p.x, p.y, p.h);
      glyph(hx, kindOf(p.f), b.x, b.y, 8, sh, 'rgba(232,189,98,' + 0.18 * alpha + ')', 'rgba(255,230,170,' + 0.9 * alpha + ')', 1.3);
      hx.strokeStyle = 'rgba(255,230,170,' + 0.9 * alpha + ')'; hx.beginPath(); hx.moveTo(b.x + Math.cos(sh) * 11, b.y + Math.sin(sh) * 11); hx.lineTo(b.x + Math.cos(sh) * 24, b.y + Math.sin(sh) * 24); hx.stroke();
    }
  }
  function drawWorldHUD() {
    if (V.inside) return;
    const tac = G.mode === 'command', now = G.time;
    const hf = hoverFoe(), ho = hoverOwn(), list = selected();
    // alcances: los de tu selección y el del enemigo bajo el cursor
    if (tac) {
      if (list.length && list.length <= 6) list.forEach((f) => rangeOnPlane(f, 'rgba(232,189,98,.45)', 'rgba(232,189,98,.04)'));
      if (hf) rangeOnPlane(hf, 'rgba(110,178,255,.6)', 'rgba(110,178,255,.06)');
    }
    hx.textAlign = 'center';
    for (const f of G.fleets) {
      if (!Sim.live(f)) continue;
      const own = f.side === 0, c = V.project(f.cx, f.cy, 0);
      if (!c.ok || c.x < -50 || c.y < -50 || c.x > innerWidth + 50 || c.y > innerHeight + 50) continue;
      const isSel = own && sel.has(f.id), k = kindOf(f), sh = screenH(f.cx, f.cy, f.h);
      const base = own ? COL_OUR : COL_THEIR;
      if (tac || isSel) {
        // órdenes en curso
        if (own && tac) {
          const o = f.order, a = isSel ? 0.85 : 0.3;
          if (o.type === 'move') arrowOnPlane(f.cx, f.cy, o.x, o.y, 'rgba(232,189,98,' + a + ')', [6, 5]);
          if (o.type === 'attack' && G.fleets[o.fid] && Sim.live(G.fleets[o.fid])) { const Tt = G.fleets[o.fid]; arrowOnPlane(f.cx, f.cy, Tt.cx, Tt.cy, 'rgba(255,122,92,' + a + ')', [10, 4]); }
          if (isSel && f.queue.length) { let px = o.x !== undefined ? o.x : f.cx, py = o.y !== undefined ? o.y : f.cy; for (const q of f.queue) if (q.type === 'move') { arrowOnPlane(px, py, q.x, q.y, 'rgba(232,189,98,.5)', [3, 5]); px = q.x; py = q.y; } }
        }
        const s = tac ? 7 : 6, hot = (hf === f) || (ho === f);
        const recentHit = now - f.lastHit < 0.4;
        glyph(hx, k, c.x, c.y, s + (hot ? 1.5 : 0), sh, own ? 'rgba(40,26,10,.75)' : 'rgba(8,20,40,.75)', recentHit ? '#fff' : base, isSel ? 2.4 : 1.4);
        // rumbo: hacia dónde mira
        hx.strokeStyle = base; hx.lineWidth = 1.5; hx.beginPath(); hx.moveTo(c.x + Math.cos(sh) * (s + 3), c.y + Math.sin(sh) * (s + 3)); hx.lineTo(c.x + Math.cos(sh) * (s + 13), c.y + Math.sin(sh) * (s + 13)); hx.stroke(); hx.lineWidth = 1;
        if (isSel) { hx.strokeStyle = 'rgba(255,240,200,.9)'; hx.beginPath(); hx.arc(c.x, c.y, s + 7, 0, Math.PI * 2); hx.stroke(); }
        // fuerza restante
        const fr = f.alive / f.n0;
        hx.fillStyle = 'rgba(0,0,0,.5)'; hx.fillRect(c.x - 13, c.y + s + 5, 26, 3);
        hx.fillStyle = fr < 0.3 ? '#ff7a5c' : base; hx.fillRect(c.x - 13, c.y + s + 5, 26 * fr, 3);
        // avisos
        let st = '';
        if (now - f.crossT < 1.2) st = 'FUEGO CRUZADO'; else if (now - f.flankT < 1.2) st = own ? '¡FLANCO!' : 'FLANCO';
        if (st && tac) { hx.fillStyle = own ? '#ff7a5c' : '#d6e8ff'; hx.font = 'bold 9px system-ui, sans-serif'; hx.fillText(st, c.x, c.y - s - 8); }
        if ((tac && V.cam.zoom < 2600) || hot) { hx.fillStyle = 'rgba(230,220,200,.85)'; hx.font = '10px system-ui, sans-serif'; hx.fillText(f.short + ' · ' + fmt(f.alive * G.SHIPS_PER), c.x, c.y + s + 18); }
      }
    }
    // tu nave
    const p = P();
    if (p && p.alive && tac) {
      const q = V.project(S.x[p.idx], S.y[p.idx], 0);
      if (q.ok) { hx.fillStyle = '#fff'; hx.font = 'bold 9px system-ui'; hx.fillText('ALBA', q.x, q.y - 16); }
    }
    // sombra de dónde van a quedar
    if (tac) {
      const list2 = selected();
      if (downR && moved(downR) && list2.length) {
        const w = V.worldAt(mouse.x, mouse.y);
        if (w) { drawGhosts(plan(list2, downR.x, downR.y, Math.atan2(w.y - downR.y, w.x - downR.x), armed), 1); arrowOnPlane(downR.x, downR.y, w.x, w.y, 'rgba(255,230,170,.9)'); }
      } else if (armed >= 0 && list2.length) {
        const src = downL || null, w = V.worldAt(mouse.x, mouse.y);
        if (src && moved(src) && w) { drawGhosts(plan(list2, src.x, src.y, Math.atan2(w.y - src.y, w.x - src.x), armed), 1); arrowOnPlane(src.x, src.y, w.x, w.y, 'rgba(255,230,170,.9)'); }
        else if (w) drawGhosts(plan(list2, w.x, w.y, undefined, armed), 0.65);
      }
      if (downL && moved(downL) && armed < 0) {
        hx.strokeStyle = 'rgba(255,230,170,.8)'; hx.fillStyle = 'rgba(232,189,98,.08)';
        hx.fillRect(downL.sx, downL.sy, mouse.x - downL.sx, mouse.y - downL.sy); hx.strokeRect(downL.sx + 0.5, downL.sy + 0.5, mouse.x - downL.sx, mouse.y - downL.sy);
      }
      if (V.marker && V.marker.t > 0) { V.marker.t -= 1 / 60; ringOnPlane(V.marker.x, V.marker.y, 30 + (1.2 - V.marker.t) * 70, 'rgba(232,189,98,' + V.marker.t * 0.6 + ')'); }
      if (hf && list.length && !downR) drawMatchTip(list, hf);
      else if (ho && !downR && !downL) drawInfoTip(ho);
    }
    hx.textAlign = 'left';
  }
  // ventaja o desventaja de tu selección contra el enemigo bajo el cursor
  function tipBox(lines, x, y) {
    hx.font = '12px system-ui, sans-serif';
    const w = Math.max(...lines.map((l) => hx.measureText(l[0]).width)) + 18, h = lines.length * 17 + 10;
    let bx = x + 18, by = y + 14; if (bx + w > innerWidth - 8) bx = x - w - 18; if (by + h > innerHeight - 8) by = y - h - 14;
    hx.fillStyle = 'rgba(10,7,9,.9)'; hx.fillRect(bx, by, w, h); hx.strokeStyle = 'rgba(217,173,82,.55)'; hx.strokeRect(bx + 0.5, by + 0.5, w, h);
    hx.textAlign = 'left';
    lines.forEach((l, i) => { hx.font = (l[2] ? 'bold ' : '') + '12px system-ui, sans-serif'; hx.fillStyle = l[1]; hx.fillText(l[0], bx + 9, by + 19 + i * 17); });
    hx.textAlign = 'center';
  }
  function drawMatchTip(list, T) {
    const lines = [[T.short + ' · ' + fmt(T.alive * G.SHIPS_PER) + ' naves', COL_THEIR, true]];
    const seen = new Set();
    for (const f of list) {
      if (seen.has(f.cls)) continue; seen.add(f.cls);
      const m = G.matchup(f.cls, T.cls);
      const txt = CLS[f.cls].name + ' contra ' + CLS[T.cls].name + ': ' + (m > 1 ? 'VENTAJA ×' + m : m < 1 ? 'DESVENTAJA ×' + m : 'parejo');
      lines.push([txt, m > 1 ? '#9fe08a' : m < 1 ? '#ff8a6c' : '#cfc3aa']);
    }
    const c = centroid(list), pr = Sim.predict(list[0], T, c.x, c.y);
    lines.push(['Desde donde están le pegarían ' + G.facingName(pr.rel) + (pr.face !== 1 ? ' ×' + pr.face.toFixed(1) : ''), pr.face > 1 ? '#9fe08a' : pr.face < 1 ? '#ffb36c' : '#cfc3aa']);
    lines.push(['Clic derecho: atacar', 'rgba(230,220,200,.6)']);
    tipBox(lines, mouse.x, mouse.y);
  }
  function drawInfoTip(f) {
    const C = CLS[f.cls];
    tipBox([[f.short + (f.king ? ' (tu escuadra)' : ''), COL_OUR, true], [C.name + ' le ganan a ' + CLS[C.beats].name + '; pierden contra ' + CLS[G.BEATEN_BY[f.cls]].name + '.', '#cfc3aa'], ['Clic: seleccionar · doble clic: todas las de su clase', 'rgba(230,220,200,.6)']], mouse.x, mouse.y);
  }

  // ---------- HUD de la nave ----------
  function drawPilotHUD() {
    const p = P(); if (!p) return;
    const W = innerWidth, H = innerHeight, i = p.idx;
    const a = V.project(S.x[i] + Math.cos(S.h[i]) * 400, S.y[i] + Math.sin(S.h[i]) * 400, S.z[i]);
    if (a.ok) {
      hx.strokeStyle = 'rgba(242,196,109,.85)'; hx.lineWidth = 1.2;
      hx.beginPath(); hx.arc(a.x, a.y, 16, 0, Math.PI * 2); hx.stroke();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { hx.beginPath(); hx.moveTo(a.x + dx * 22, a.y + dy * 22); hx.lineTo(a.x + dx * 30, a.y + dy * 30); hx.stroke(); }
      if (p.charge > 0) { hx.strokeStyle = '#fff'; hx.lineWidth = 3; hx.beginPath(); hx.arc(a.x, a.y, 24, -Math.PI / 2, -Math.PI / 2 + (p.charge / 1.3) * Math.PI * 2); hx.stroke(); }
      hx.lineWidth = 1;
    }
    const x0 = W / 2 - 170, y0 = H - 64;
    hx.fillStyle = 'rgba(10,7,9,.8)'; hx.fillRect(x0, y0, 340, 54); hx.strokeStyle = 'rgba(217,173,82,.35)'; hx.strokeRect(x0 + 0.5, y0 + 0.5, 340, 54);
    hx.font = '10px ui-monospace, monospace'; hx.fillStyle = '#8f8370';
    hx.fillText('CASCO DEL ALBA', x0 + 10, y0 + 14); hx.fillText('VELOCIDAD', x0 + 180, y0 + 14);
    hx.fillText('BATERÍAS', x0 + 10, y0 + 40); hx.fillText('CAÑÓN PRINCIPAL', x0 + 180, y0 + 40);
    const bar = (x, y, w, v, col) => { hx.fillStyle = 'rgba(255,255,255,.1)'; hx.fillRect(x, y, w, 4); hx.fillStyle = col; hx.fillRect(x, y, w * clamp(v, 0, 1), 4); };
    bar(x0 + 10, y0 + 19, 150, p.hp / p.hpMax, p.hp < 35 ? '#ff7a5c' : '#9fe08a');
    bar(x0 + 180, y0 + 19, 150, Math.abs(p.v) / 150, '#8fb7ff');
    bar(x0 + 10, y0 + 45, 150, 1 - p.cd / 0.55, '#f2c46d');
    bar(x0 + 180, y0 + 45, 150, p.cannonCd > 0 ? 1 - p.cannonCd / 14 : 1, p.cannonCd > 0 ? '#6f8296' : '#fff');
    hx.fillStyle = '#e6dcc6'; hx.textAlign = 'right';
    hx.fillText(Math.round(p.hp) + '%', x0 + 160, y0 + 14); hx.fillText(Math.round(Math.abs(p.v) * 10) + ' u', x0 + 330, y0 + 14);
    hx.fillText(p.cannonCd > 0 ? p.cannonCd.toFixed(0) + 's' : 'LISTO', x0 + 330, y0 + 40);
    hx.textAlign = 'left';
    if (G.time - p.exposed < 0.5) {
      hx.fillStyle = 'rgba(255,122,92,' + (0.6 + 0.4 * Math.sin(G.time * 12)) + ')'; hx.font = 'bold 13px system-ui'; hx.textAlign = 'center';
      hx.fillText('¡EL ALBA ESTÁ EXPUESTA! VUELVE CON TU GUARDIA', W / 2, y0 - 14); hx.textAlign = 'left';
    }
    if (G.time - p.lastHit < 0.25) { hx.fillStyle = 'rgba(255,80,40,.12)'; hx.fillRect(0, 0, W, H); }
  }
  function drawWalkHUD() {
    const n = G.Bridge.near(), W = innerWidth, H = innerHeight;
    const txt = n === 'chair' ? 'E · Sentarte en el sillón de mando y tomar el timón del Alba' : n === 'table' ? 'E · Mesa táctica: mandar a tus escuadras' : n === 'window' ? 'La batalla, vista desde el ventanal del Alba' : '';
    hx.textAlign = 'center';
    if (txt) {
      hx.font = '600 15px Cinzel, Georgia, serif'; const w = hx.measureText(txt).width + 40;
      hx.fillStyle = 'rgba(8,6,8,.8)'; hx.fillRect(W / 2 - w / 2, H * 0.72, w, 34);
      hx.strokeStyle = 'rgba(217,173,82,.7)'; hx.strokeRect(W / 2 - w / 2 + 0.5, H * 0.72 + 0.5, w, 34);
      hx.fillStyle = '#efe4c8'; hx.fillText(txt, W / 2, H * 0.72 + 22);
    }
    hx.font = '12px system-ui, sans-serif'; hx.fillStyle = 'rgba(239,228,200,.7)';
    hx.fillText('W/S caminar · A/D girar · Shift correr · E: usar · Tab: mapa táctico', W / 2, 74);
    hx.textAlign = 'left';
  }
  function drawPauseBanner() {
    if (!G.paused) return;
    const W = innerWidth;
    hx.textAlign = 'center'; hx.font = '600 15px Cinzel, Georgia, serif';
    const t = 'EN PAUSA · da tus órdenes con calma · Espacio para seguir';
    const w = hx.measureText(t).width + 40;
    hx.fillStyle = 'rgba(110,18,28,.78)'; hx.fillRect(W / 2 - w / 2, 58, w, 30);
    hx.fillStyle = '#fff0cc'; hx.fillText(t, W / 2, 78); hx.textAlign = 'left';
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
  const MINI = { w: 200, h: 200, range: 7600, cx: 0, cy: 0 };
  function miniRect() { return { x: innerWidth - MINI.w - 10, y: innerHeight - MINI.h - 180, w: MINI.w, h: MINI.h }; }
  function inMini(x, y) { if (!started) return false; const r = miniRect(); return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
  function miniToWorld(x, y) { const r = miniRect(); return { x: ((x - r.x) / r.w - 0.5) * 2 * MINI.range + MINI.cx, y: ((y - r.y) / r.h - 0.5) * 2 * MINI.range + MINI.cy }; }
  function drawMini() {
    const r = miniRect(), g = hx;
    g.save();
    g.fillStyle = 'rgba(10,7,9,.85)'; g.fillRect(r.x, r.y, r.w, r.h);
    g.strokeStyle = 'rgba(217,173,82,.32)'; g.strokeRect(r.x + 0.5, r.y + 0.5, r.w, r.h);
    g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip();
    const k = r.w / (2 * MINI.range), mx = (x) => r.x + r.w / 2 + (x - MINI.cx) * k, my = (y) => r.y + r.h / 2 + (y - MINI.cy) * k;
    g.strokeStyle = 'rgba(217,173,82,.08)';
    for (let q = -6000; q <= 6000; q += 2000) { g.beginPath(); g.moveTo(mx(q), r.y); g.lineTo(mx(q), r.y + r.h); g.moveTo(r.x, my(q)); g.lineTo(r.x + r.w, my(q)); g.stroke(); }
    for (const f of G.fleets) {
      if (!Sim.live(f)) continue;
      const own = f.side === 0;
      glyph(g, kindOf(f), mx(f.cx), my(f.cy), 3, f.h, own ? COL_OUR : COL_THEIR, own && sel.has(f.id) ? '#fff' : null, 1);
    }
    if (G.mode === 'command') { const a = V.worldAt(0, 0), b = V.worldAt(innerWidth, innerHeight); if (a && b) { g.strokeStyle = 'rgba(255,255,255,.25)'; g.strokeRect(mx(a.x), my(a.y), (b.x - a.x) * k, (b.y - a.y) * k); } }
    const p = P();
    if (p && p.alive) { const i = p.idx, x = mx(S.x[i]), y = my(S.y[i]); g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.stroke(); }
    g.restore();
    g.fillStyle = '#8f8370'; g.font = '10px Cinzel, Georgia, serif'; g.fillText('CARTA TÁCTICA', r.x + 6, r.y + 13);
  }

  // =====================================================================
  //  paneles
  // =====================================================================
  const ORDER_TXT = { move: 'en marcha', attack: 'ataca', hold: 'quieta', follow: 'te sigue' };
  function glyphHTML(k) { return '<i class="gl gl-' + k + '"></i>'; }
  function buildPanels() {
    // lista de escuadras por clase
    const fl = $('fleets'); let h = '';
    [['guard', 'Tu escuadra'], ['bb'], ['cr'], ['dd'], ['cv']].forEach(([k, title]) => {
      const list = ours().filter((f) => kindOf(f) === k);
      if (!list.length) return;
      const C = CLS[k === 'guard' ? 'cr' : k];
      h += '<div class="grp" data-k="' + k + '">' + glyphHTML(k) + '<b>' + (title || C.name) + '</b>' + (k === 'guard' ? '<small>con el Alba</small>' : '<small>› ' + CLS[C.beats].name + '</small>') + '</div>';
      list.forEach((f) => { h += '<div class="sq" id="sq' + f.id + '" data-f="' + f.id + '"><span class="nm">' + (f.king ? 'Alba' : f.name.split(' ').pop()) + '</span><span class="bar"><i></i></span><span class="o"></span></div>'; });
    });
    fl.innerHTML = h;
    // botones de formación
    buildTplButtons();
    $('log').innerHTML = '';
    drawCycle();
  }
  function buildTplButtons() {
    const box = $('o-tpls'); box.innerHTML = '';
    TPL.forEach((t, k) => {
      const b = document.createElement('button'); b.className = 'tpl'; b.dataset.k = k; b.title = 'Tecla ' + TPL_K[k];
      const cv = document.createElement('canvas'); cv.width = 72; cv.height = 50; drawTplMini(cv, t);
      b.appendChild(cv);
      const s = document.createElement('span'); s.innerHTML = '<i>' + TPL_K[k] + '</i>' + escapeHTML(t.name); b.appendChild(s);
      b.onclick = () => armTemplate(k);
      box.appendChild(b);
    });
  }
  function escapeHTML(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function drawTplMini(cv, t) {
    const g = cv.getContext('2d'), cw = cv.width / GW, ch = cv.height / GH;
    g.clearRect(0, 0, cv.width, cv.height);
    t.rows.forEach((row, r) => { for (let c = 0; c < GW; c++) { const k = LET[row[c]]; if (k) glyph(g, k, (c + 0.5) * cw, (r + 0.5) * ch, Math.min(cw, ch) * 0.34, -Math.PI / 2, k === 'guard' ? '#fff0cc' : COL_OUR, null); } });
  }
  // el círculo de quién le gana a quién
  function drawCycle() {
    const cv = $('cycle'); if (!cv) return;
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, cx = W / 2, cy = H / 2 + 4, R = 46;
    g.clearRect(0, 0, W, H);
    const pos = G.CLS_LIST.map((k, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 2; return [k, cx + Math.cos(a) * R * 1.55, cy + Math.sin(a) * R]; });
    g.strokeStyle = 'rgba(217,173,82,.7)'; g.fillStyle = 'rgba(217,173,82,.7)'; g.lineWidth = 1.4;
    pos.forEach(([, x1, y1], i) => {
      const [, x2, y2] = pos[(i + 1) % 4], a = Math.atan2(y2 - y1, x2 - x1), d = Math.hypot(x2 - x1, y2 - y1);
      const sx = x1 + Math.cos(a) * 26, sy = y1 + Math.sin(a) * 16, ex = x1 + Math.cos(a) * (d - 26), ey = y1 + Math.sin(a) * (d - 16);
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke();
      g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - Math.cos(a - 0.45) * 7, ey - Math.sin(a - 0.45) * 7); g.lineTo(ex - Math.cos(a + 0.45) * 7, ey - Math.sin(a + 0.45) * 7); g.closePath(); g.fill();
    });
    g.textAlign = 'center'; g.font = '11px system-ui, sans-serif';
    pos.forEach(([k, x, y]) => { glyph(g, k, x, y - 6, 6, -Math.PI / 2, COL_OUR, null); g.fillStyle = '#e6dcc6'; g.fillText(CLS[k].name, x, y + 13); });
    g.fillStyle = '#8f8370'; g.font = '10px system-ui, sans-serif'; g.fillText('la flecha apunta a quien le gana', cx, H - 3);
  }
  function updatePanels() {
    let a = 0, b = 0;
    for (const f of G.fleets) { if (!Sim.live(f)) continue; if (f.side === 0) a += f.alive; else b += f.alive; }
    $('t-ours').textContent = fmt(a * G.SHIPS_PER); $('t-theirs').textContent = fmt(b * G.SHIPS_PER); $('t-clock').textContent = mmss(G.time);
    ours().forEach((f) => {
      const d = $('sq' + f.id); if (!d) return;
      d.classList.toggle('sel', sel.has(f.id)); d.classList.toggle('dead', !Sim.live(f));
      d.querySelector('.bar i').style.width = (100 * f.alive / f.n0) + '%';
      d.querySelector('.bar').classList.toggle('low', f.alive / f.n0 < 0.3);
      let o = !Sim.live(f) ? 'destruida' : ORDER_TXT[f.order.type] || '';
      if (f.order.type === 'attack' && G.fleets[f.order.fid]) o = '→ ' + G.fleets[f.order.fid].short.replace(/^(Hierro|Norte|Sur) · /, '');
      if (Sim.live(f) && G.time - f.flankT < 2) o = '<span class="alert">¡flanco!</span>';
      d.querySelector('.o').innerHTML = o;
    });
    // enemigo
    let h = '<h4>REPÚBLICA DE VAEL</h4>';
    const grps = scen === 'battle' ? ['este', 'norte', 'sur'] : ['ent'];
    grps.forEach((gk) => {
      const L = G.fleets.filter((f) => f.side === 1 && f.grp === gk), liveL = L.filter(Sim.live);
      if (!L.length) return;
      const g = G.groups[gk] || { name: 'Blancos de práctica', cmdr: '' };
      const n = liveL.reduce((s, f) => s + f.alive, 0), n0 = L.reduce((s, f) => s + f.n0, 0);
      const comp = G.CLS_LIST.map((k) => { const c = liveL.filter((f) => f.cls === k).length; return c ? glyphHTML(k) + c : ''; }).join(' ');
      h += '<div class="ecard' + (liveL.length ? '' : ' gone') + '" data-g="' + gk + '"><div class="nm"><b>' + g.name + '</b><span>' + fmt(n * G.SHIPS_PER) + '</span></div><div class="cm">' + (g.cmdr ? g.cmdr + ' · ' : '') + comp + '</div><div class="bar"><i style="width:' + (100 * n / n0) + '%"></i></div></div>';
    });
    $('enemy').innerHTML = h;
    // selección y órdenes
    const list = selected();
    if (list.length) {
      const cnt = {}; list.forEach((f) => { const k = kindOf(f); cnt[k] = (cnt[k] || 0) + 1; });
      $('o-sel').innerHTML = 'Seleccionadas: ' + Object.keys(cnt).map((k) => glyphHTML(k) + '<b>' + cnt[k] + '</b> ' + (k === 'guard' ? 'Guardia' : CLS[k].name)).join(' · ');
    } else $('o-sel').innerHTML = 'Nada seleccionado · clic en una ficha, caja con clic izquierdo, o <b>Q</b> para todas';
    document.querySelectorAll('#o-tpls .tpl').forEach((bt) => bt.classList.toggle('on', +bt.dataset.k === armed));
    $('o-hint').textContent = hintT > 0 ? hintTxt : armed >= 0 ? 'Coloca «' + TPL[armed].name + '»: clic en el mapa, arrastra para orientarla. Esc cancela.' :
      list.length ? 'Clic derecho: ir · arrastra: hacia dónde miran · sobre un enemigo: atacar · Shift encadena' : '';
    // bitácora
    if (G.log.length !== logN || (G.log.length && G.log[G.log.length - 1] !== $('log')._last)) {
      logN = G.log.length; $('log')._last = G.log[G.log.length - 1];
      $('log').innerHTML = G.log.slice(-8).map((m) => '<div class="s' + m.side + (m.imp ? ' imp' : '') + '"><span class="tm">' + mmss(m.t) + '</span>' + m.text + '</div>').join('');
    }
    updateTut();
  }

  // =====================================================================
  //  entrenamiento
  // =====================================================================
  const TUT = [
    { t: 'Cada ficha del mapa es una <b>escuadra</b>: ■ Acorazados, ◆ Cruceros, ▲ Destructores, ● Portanaves. Las tuyas son doradas.<br>Haz <b>clic en tus Destructores</b> (▲).', ok: () => selected().length === 1 && selected()[0].cls === 'dd' },
    { t: 'Los Destructores le ganan a los Portanaves. Haz <b>clic derecho sobre el Portanaves enemigo</b> (● azul, arriba) para atacarlo.<br>Pon el mouse encima antes: te dice si tienes ventaja.', ok: () => !G.fleets.some((f) => f.side === 1 && f.cls === 'cv' && Sim.live(f)) },
    { t: 'Ahora <b>arrastra una caja con clic izquierdo</b> sobre tus escuadras para seleccionar varias a la vez (o pulsa <b>Q</b> para todas).', ok: () => selected().length >= 3 },
    { t: '<b>Mantén clic derecho y arrastra</b>: donde aprietas es a dónde van, y hacia donde arrastras es hacia dónde miran. Antes de soltar ves su sombra.', ok: () => G.tut.flags.drag },
    { t: 'Las formaciones son plantillas. Pulsa <b>Z</b> (o el botón «Línea de batalla» de abajo) y haz <b>clic en el mapa</b>: cada escuadra va a su casilla.<br>Con «✎ Diseñar formaciones» haces las tuyas.', ok: () => G.tut.flags.tpl },
    { t: 'Ahora sí: acaba con los que quedan. <b>Acorazado › Crucero › Destructor › Portanaves › Acorazado.</b><br>Pega por el costado y nunca mandes destructores de frente contra acorazados. <b>Espacio</b> pausa para pensar.', ok: () => false, go: () => G.fleets.forEach((f) => { if (f.side === 1) f.passive = false; }) },
  ];
  function updateTut() {
    const box = $('tut');
    if (!G.tut || !started) { box.classList.add('hide'); return; }
    const st = TUT[G.tut.step];
    if (st.ok()) { G.tut.step = Math.min(TUT.length - 1, G.tut.step + 1); G.Audio.sfx('order'); const n = TUT[G.tut.step]; if (n.go) n.go(); }
    box.classList.remove('hide');
    box.innerHTML = '<div class="k">ENTRENAMIENTO · ' + (G.tut.step + 1) + ' de ' + TUT.length + '</div><p>' + TUT[G.tut.step].t + '</p>';
  }

  // =====================================================================
  //  editor de formaciones
  // =====================================================================
  let edK = 0, edPiece = 'A';
  const PIECES = [['A', 'bb', 'Acorazado'], ['C', 'cr', 'Crucero'], ['D', 'dd', 'Destructor'], ['P', 'cv', 'Portanaves'], ['G', 'guard', 'Tu escuadra'], ['.', null, 'Borrar']];
  function openEditor() {
    $('editor').classList.remove('hide');
    if (started && !G.paused && !G.hard) setSpeed(0);
    renderEditor();
  }
  function fleetComp() {
    const c = { A: 0, C: 0, D: 0, P: 0, G: 0 };
    const L = started ? ours().filter(Sim.live) : null;
    if (L) L.forEach((f) => { c[f.king ? 'G' : CLS[f.cls].letter]++; });
    else { c.A = 4; c.C = 5; c.D = 4; c.P = 2; c.G = 1; }
    return c;
  }
  function renderEditor() {
    $('ed-tabs').innerHTML = TPL.map((t, k) => '<button data-k="' + k + '" class="' + (k === edK ? 'on' : '') + '"><i>' + TPL_K[k] + '</i>' + escapeHTML(t.name) + '</button>').join('');
    $('ed-tabs').querySelectorAll('button').forEach((b) => (b.onclick = () => { edK = +b.dataset.k; renderEditor(); }));
    $('ed-name').value = TPL[edK].name;
    const have = fleetComp(), used = { A: 0, C: 0, D: 0, P: 0, G: 0 };
    TPL[edK].rows.forEach((r) => { for (const ch of r) if (used[ch] !== undefined) used[ch]++; });
    $('ed-pal').innerHTML = PIECES.map(([L, k, name]) => '<button data-p="' + L + '" class="' + (L === edPiece ? 'on' : '') + '">' + (k ? glyphHTML(k) : '✕ ') + name + (k ? ' <small class="' + (used[L] > have[L] ? 'over' : '') + '">' + used[L] + ' / ' + have[L] + '</small>' : '') + '</button>').join('');
    $('ed-pal').querySelectorAll('button').forEach((b) => (b.onclick = () => { edPiece = b.dataset.p; renderEditor(); }));
    drawEditorGrid();
  }
  function drawEditorGrid() {
    const cv = $('ed-grid'), g = cv.getContext('2d'), cw = cv.width / GW, ch = cv.height / GH;
    g.clearRect(0, 0, cv.width, cv.height);
    g.fillStyle = 'rgba(163,32,46,.25)'; g.fillRect(0, 0, cv.width, 4);
    for (let r = 0; r < GH; r++) for (let c = 0; c < GW; c++) {
      g.strokeStyle = 'rgba(217,173,82,.18)'; g.strokeRect(c * cw + 0.5, r * ch + 0.5, cw - 1, ch - 1);
      const k = LET[TPL[edK].rows[r][c]];
      if (k) glyph(g, k, (c + 0.5) * cw, (r + 0.5) * ch, Math.min(cw, ch) * 0.28, -Math.PI / 2, k === 'guard' ? '#fff0cc' : COL_OUR, '#2a1a0a', 1.5);
    }
    g.fillStyle = '#e8bd62'; g.font = '600 12px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.fillText('▲ FRENTE ▲', cv.width / 2, 16);
  }
  function editorClick(e) {
    const cv = $('ed-grid'), r0 = cv.getBoundingClientRect();
    const c = Math.floor(((e.clientX - r0.left) / r0.width) * GW), r = Math.floor(((e.clientY - r0.top) / r0.height) * GH);
    if (c < 0 || c >= GW || r < 0 || r >= GH) return;
    const rows = TPL[edK].rows.slice();
    let put = rows[r][c] === edPiece ? '.' : edPiece;
    if (put === 'G') for (let k = 0; k < GH; k++) rows[k] = rows[k].replace(/G/g, '.'); // solo hay una escuadra tuya
    rows[r] = rows[r].slice(0, c) + put + rows[r].slice(c + 1);
    TPL[edK].rows = rows; saveTpl(); renderEditor(); buildTplButtons(); G.Audio.sfx('click');
  }

  // =====================================================================
  //  final
  // =====================================================================
  function showEnd() {
    endShown = true;
    const o = G.over, s = G.stats;
    const lost = s.lost[0] * G.SHIPS_PER, killed = s.lost[1] * G.SHIPS_PER, total0 = s.n0[0] * G.SHIPS_PER;
    let grade = o.win ? 'VICTORIA' : 'DERROTA';
    if (o.win) grade = lost < total0 * 0.3 ? 'VICTORIA DECISIVA' : lost < total0 * 0.6 ? 'VICTORIA' : 'VICTORIA PÍRRICA';
    if (scen === 'training') grade = o.win ? 'ENTRENAMIENTO COMPLETO' : 'OTRA VEZ';
    $('e-kicker').textContent = (scen === 'training' ? 'ENTRENAMIENTO' : 'BATALLA DE LOS TRES VIENTOS') + ' · ' + mmss(G.time);
    $('e-title').textContent = grade;
    $('e-why').textContent = o.why + (scen === 'training' ? (o.win ? ' Ya conoces las piezas. Ahora la batalla de verdad.' : '') : o.win ? ' Lo que queda de la República se retira del sistema Korva. Gloria al Imperio.' : ' Lo que queda de la flota se repliega.');
    const rows = [
      ['Naves enemigas destruidas', fmt(killed)], ['Naves propias perdidas', fmt(lost)],
      ['Escuadras enemigas destruidas', s.routed[1]], ['Escuadras propias perdidas', s.routed[0]],
      ['Naves destruidas por el Alba', fmt((P() ? P().kills : 0) * G.SHIPS_PER)],
    ];
    $('e-stats').innerHTML = rows.map((r) => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>').join('');
    $('b-next').classList.toggle('hide', scen !== 'training');
    $('end').classList.remove('hide');
  }

  // =====================================================================
  //  bucle
  // =====================================================================
  let last = performance.now();
  const step = (rdt) => {
    input(rdt);
    let dt = 0;
    if (!started && !G.over) { const h = Math.min(rdt, 0.034); Sim.step(h); dt = h; }
    if (started && !G.paused && !G.over) {
      dt = rdt * G.speed * (G.slowmo ? 0.25 : 1);
      const n = Math.max(1, Math.ceil(dt / 0.034)), h = dt / n, ctl = pilotCtl();
      for (let k = 0; k < n; k++) { Sim.playerControl(h, ctl); Sim.step(h); }
    }
    if (started && G.over && !endShown) { G.overT = (G.overT || 0) + rdt; if (G.overT > 2.5) showEnd(); }
    if (!started && G.over) { setup(1); G.Bridge.placeAtWindow(); }
    if (P() && !P().alive && started && G.mode !== 'command') setMode('command');
    const bm = !started ? 'title' : G.mode === 'walk' ? 'walk' : G.mode === 'pilot' && V.cam.chase < 0.12 ? 'seat' : 'none';
    if (G.mode === 'pilot' && V.cam.chase < 0.12 && !G.Bridge.st.sitting && !G.Bridge.st.sitT) { const b = G.Bridge.st; b.sitting = true; b.sit = 1; b.x = -3.55; b.z = 0; b.yaw = 0; }
    G.Bridge.update(rdt, walkCtl(), bm);
    autoQuality(rdt);
    const p = P();
    if (p) { MINI.cx = G.lerp(MINI.cx, clamp(S.x[p.idx], -2500, 2500), 0.02); MINI.cy = G.lerp(MINI.cy, clamp(S.y[p.idx], -2500, 2500), 0.02); }
    V.render(!G.paused ? (G.over ? rdt * 0.5 : dt) : 0, rdt);
    hx.clearRect(0, 0, innerWidth, innerHeight);
    if (started) {
      if (G.mode === 'pilot') drawPilotHUD();
      if (G.mode === 'walk') drawWalkHUD();
      drawWorldHUD();
      drawMini();
      drawPauseBanner();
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
  const PANELS = ['top', 'fleets', 'orders', 'intel', 'log'];
  function start(diff, which) {
    setup(diff, which);
    started = true; G.over = null; G.overT = 0; G.mode = 'title'; G.Bridge.placeAtWindow();
    setMode(scen === 'training' ? 'command' : 'walk');
    if (scen === 'training') { V.cam.tx = 900; V.cam.ty = 100; V.cam.zoom = 2600; }
    G.paused = false; setSpeed(1);
    ['title', 'end'].forEach((id) => $(id).classList.add('hide'));
    PANELS.forEach((id) => $(id).classList.remove('hide'));
    G.Audio.unlock();
    updatePanels();
  }
  G.start = start;
  function toTitle() {
    ['end', 'tut'].forEach((id) => $(id).classList.add('hide')); $('title').classList.remove('hide');
    started = false; G.mode = 'title'; setup(1); G.Bridge.placeAtWindow(); PANELS.forEach((id) => $(id).classList.add('hide'));
  }
  window.addEventListener('load', () => {
    if (!window.THREE) { document.body.innerHTML = '<p style="padding:40px;color:#fff">No se pudo cargar three.js. Revisa tu conexión.</p>'; return; }
    hud = $('hud'); hx = hud.getContext('2d'); resizeHud(); addEventListener('resize', resizeHud);
    V.init($('world')); G.bindMouse(V.canvas);
    G.mode = 'title'; setup(1); G.Bridge.placeAtWindow();
    V.cam.zoom = 3600; V.cam.tx = 1600; V.cam.ty = 600;
    $('b-start').onclick = () => start(1);
    $('b-hard').onclick = () => start(1.25);
    $('b-train').onclick = () => start(1, 'training');
    $('b-again').onclick = () => (scen === 'training' ? start(1, 'training') : toTitle());
    $('b-next').onclick = () => start(1);
    $('b-help').onclick = () => { $('help').classList.remove('hide'); if (started && !G.paused && !G.hard) setSpeed(0); };
    $('b-close').onclick = () => $('help').classList.add('hide');
    $('b-edit').onclick = openEditor; $('b-edit2').onclick = openEditor;
    $('ed-close').onclick = () => { $('editor').classList.add('hide'); buildTplButtons(); };
    $('ed-grid').addEventListener('pointerdown', editorClick);
    $('ed-name').addEventListener('input', (e) => { TPL[edK].name = e.target.value.slice(0, 22) || 'Sin nombre'; saveTpl(); $('ed-tabs').querySelector('.on').lastChild.textContent = TPL[edK].name; buildTplButtons(); });
    $('ed-clear').onclick = () => { TPL[edK].rows = DEFAULT_TPL[5].rows.slice(); saveTpl(); renderEditor(); buildTplButtons(); };
    $('ed-reset').onclick = () => { TPL[edK] = JSON.parse(JSON.stringify(DEFAULT_TPL[edK])); saveTpl(); renderEditor(); buildTplButtons(); };
    $('b-hold').onclick = () => { selected().forEach((f) => Sim.order(f, { type: 'hold' })); };
    $('b-all').onclick = () => { sel.clear(); ours().forEach((f) => Sim.live(f) && sel.add(f.id)); };
    G.Bridge.onSeated = () => { if (started && G.mode === 'walk') { setMode('pilot'); V.cam.chase = 0.08; } };
    $('b-walk').onclick = () => setMode('walk'); $('b-pilot').onclick = () => setMode('pilot'); $('b-map').onclick = () => setMode('command');
    $('b-q').onclick = () => { V.setQuality((V.quality + 2) % 3); qCool = 1e9; showQ(); };
    showQ();
    const look = () => document.querySelectorAll('[data-cape],[data-hair]').forEach((b) => b.classList.toggle('on', G.Bridge.look.cape === b.dataset.cape || G.Bridge.look.hair === b.dataset.hair));
    document.querySelectorAll('[data-cape]').forEach((b) => (b.onclick = () => { G.Bridge.setLook('cape', b.dataset.cape); look(); }));
    document.querySelectorAll('[data-hair]').forEach((b) => (b.onclick = () => { G.Bridge.setLook('hair', b.dataset.hair); look(); }));
    look();
    document.querySelectorAll('.crest').forEach((el) => (el.style.backgroundImage = 'url(' + G.Bridge.emblemURL(160) + ')'));
    document.querySelectorAll('[data-speed]').forEach((b) => (b.onclick = () => setSpeed(+b.dataset.speed)));
    // lista de escuadras: clic selecciona, clic en el título de la clase selecciona todas, doble clic centra
    $('fleets').addEventListener('click', (e) => {
      const g = e.target.closest('.grp'); if (g) { selectClass(g.dataset.k, e.shiftKey); return; }
      const r = e.target.closest('.sq'); if (r) { const f = G.fleets[+r.dataset.f]; if (Sim.live(f)) selectOne(f, e.shiftKey); }
    });
    $('fleets').addEventListener('dblclick', (e) => { const r = e.target.closest('.sq'); if (r) centerOn([G.fleets[+r.dataset.f]]); });
    $('enemy').addEventListener('click', (e) => { const c = e.target.closest('.ecard'); if (!c) return; const L = G.fleets.filter((f) => f.side === 1 && f.grp === c.dataset.g && Sim.live(f)); if (L.length && G.mode === 'command') centerOn(L); });
    requestAnimationFrame((t) => { last = t; frame(t); });
  });
})();
