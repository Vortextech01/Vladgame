// Super Bible Bros — MODO HISTORIA: «La nube de testigos» (Heb 12:1).
// El Dragón, arrojado del cielo (Ap 12), esparce su sombra por la historia y despierta a los enemigos
// del pueblo de Dios. Cada capítulo: escena animada → combate (cada vez más difícil) → escena final →
// el santo se desbloquea. Escenas con el mismo motor pixel-art del combate (escenario + personajes).
(function () {
  'use strict';
  const L = H.L, T = H.T, TAU = Math.PI * 2, P = H.pose, clamp = H.clamp, lerp = H.lerp;
  const mouse = H.Input.mouse;
  const VIL = H.VILLAINS;
  const sc = () => H.scenes;
  const defOf = (id) => H.CHARS[id] || VIL[id] || H.DEMONS[id];
  const appOf = (id) => defOf(id).app;
  const stageOf = (id) => H.STAGES.find((s) => s.id === id) || H.STAGES[0];

  // ---------- progreso guardado ----------
  const KEY = 'sbb_story';
  const SAVE = (() => { try { return Object.assign({ done: {}, best: null, seen: {} }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { done: {}, best: null, seen: {} }; } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) {} };

  // ---------- capítulos ----------
  // lvl: nivel de la CPU (1 → 9). El villano tiene ayudas de jefe (dmgMul / kbTake).
  const CH = [
    { id: 'ela', n: 1, hero: 'david', foe: 'goliat', stage: 'ela', lvl: 1, stocks: 2, dmgMul: 1.1, kbTake: 0.85, music: 'kosovo',
      title: ['El Valle de Elá', 'The Valley of Elah'], ref: ['1 Samuel 17', '1 Samuel 17'] },
    { id: 'damasco', n: 2, hero: 'pablo', foe: 'saulo', stage: 'damasco', lvl: 3, stocks: 2, dmgMul: 1.05, kbTake: 0.95, music: 'naufragio',
      title: ['El Camino a Damasco', 'The Road to Damascus'], ref: ['Hechos 9', 'Acts 9'] },
    { id: 'nicea', n: 3, hero: 'nicolas', foe: 'arrio', stage: 'nicea', lvl: 5, stocks: 2, dmgMul: 1.1, kbTake: 0.92, music: 'sofia',
      title: ['El Concilio de Nicea', 'The Council of Nicaea'], ref: ['Año 325', 'A.D. 325'] },
    { id: 'romafuego', n: 4, hero: 'teologo', foe: 'neron', stage: 'romafuego', lvl: 7, stocks: 2, dmgMul: 1.1, kbTake: 0.97, music: 'roma',
      title: ['Roma en llamas', 'Rome Ablaze'], ref: ['Año 64', 'A.D. 64'] },
    { id: 'guerra', n: 5, hero: 'miguel', foe: 'dragon', stage: 'guerra', lvl: 9, stocks: 2, dmgMul: 1.15, kbTake: 0.82, music: 'guerra',
      title: ['La guerra en el Cielo', 'War in Heaven'], ref: ['Apocalipsis 12', 'Revelation 12'] },
    // ---------- PARTE II: los reyes de la tierra (Sal 2:2) ----------
    { id: 'egipto', n: 6, part: 2, hero: 'moises', unlock: ['moises', 'melquisedec'], foe: 'faraon', stage: 'marrojo', lvl: 5,
      foes: [{ id: 'faraon', lvl: 5, stocks: 2, dmgMul: 1.05, kbTake: 0.96, x: 40 }, { id: 'janes', lvl: 4, stocks: 1, dmgMul: 1, kbTake: 1, x: 62 }],
      allies: [{ id: 'melquisedec', lvl: 6, stocks: 2, joinAt: 20 * 60, text: ['¡Refuerzos del Cielo: Melquisedec, sacerdote del Altísimo!', 'Reinforcements from Heaven: Melchizedek, priest of the Most High!'] }],
      hint: ['Melquisedec llegará como refuerzo a los 20 segundos.', 'Melchizedek arrives as reinforcement after 20 seconds.'],
      title: ['Las plagas de Egipto', 'The Plagues of Egypt'], ref: ['Éxodo 7–14', 'Exodus 7–14'] },
    { id: 'carmelo', n: 7, part: 2, hero: 'elias', foe: 'baal', stage: 'carmelo', lvl: 4,
      foes: [0, 1, 2].map((i) => ({ id: 'baal', lvl: 4, stocks: 1, dmgMul: 1, kbTake: 1.05, x: [26, 50, 72][i], app: [null, { robe: '#5a1a4a', mantle: '#a83a2a' }, { robe: '#7a4a1a', mantle: '#c8a040', kalpak: { c: '#8a1a1a', band: '#e0b040', jewel: '#2a8a4a' } }][i] })),
      hint: ['Tú solo contra tres profetas de Baal.', 'You alone against three prophets of Baal.'],
      title: ['El fuego del Carmelo', 'The Fire of Carmel'], ref: ['1 Reyes 18', '1 Kings 18'] },
    { id: 'pez', n: 8, part: 2, hero: 'jonas', climb: true, stage: 'pez', lvl: 6,
      hint: ['Escalada: sube hasta la boca del pez antes de que el agua te alcance.', 'Climb: reach the fish’s mouth before the water catches you.'],
      title: ['El vientre del gran pez', 'The Belly of the Great Fish'], ref: ['Jonás 1–2', 'Jonah 1–2'] },
    { id: 'persia', n: 9, part: 2, hero: 'gabriel', foe: 'persia', stage: 'persia', lvl: 7, hud: 'days',
      foes: [{ id: 'persia', lvl: 6, stocks: 3, dmgMul: 1, kbTake: 1 }],
      allies: [{ id: 'miguel', lvl: 8, stocks: 2, joinAt: 21 * 60, text: ['¡Día 21: llega Miguel, el gran príncipe!', 'Day 21: Michael, the great prince, arrives!'] }],
      hint: ['Resiste 21 «días» (segundos) hasta que llegue Miguel.', 'Hold out 21 “days” (seconds) until Michael arrives.'],
      title: ['Veintiún días', 'One and Twenty Days'], ref: ['Daniel 10', 'Daniel 10'] },
    { id: 'foro', n: 10, part: 2, hero: 'pedro', foe: 'simonmago', stage: 'foro', lvl: 8,
      foes: [{ id: 'simonmago', lvl: 8, stocks: 2, dmgMul: 1.06, kbTake: 0.96 }],
      title: ['Simón el Mago', 'Simon Magus'], ref: ['Hechos 8 · tradición', 'Acts 8 · tradition'] },
    { id: 'milvio', n: 11, part: 2, hero: 'constantino', foe: 'majencio', stage: 'roma', lvl: 9,
      foes: [{ id: 'majencio', lvl: 8, stocks: 2, dmgMul: 1.04, kbTake: 0.98 }],
      title: ['Con este signo vencerás', 'In This Sign, Conquer'], ref: ['Año 312', 'A.D. 312'] },
  ];
  CH.forEach((c) => {
    c.part = c.part || 1; c.unlock = c.unlock || [c.hero]; c.allies = c.allies || [];
    c.foes = c.foes || (c.foe ? [{ id: c.foe, lvl: c.lvl, stocks: c.stocks, dmgMul: c.dmgMul, kbTake: c.kbTake }] : []);
  });
  const PARTS = [
    { n: 1, title: ['Parte I: La nube de testigos', 'Part I: The Cloud of Witnesses'], short: ['PARTE I', 'PART I'], pro: 'prologo', proTitle: ['La guerra en el Cielo · Ap 12', 'War in Heaven · Rev 12'], proBust: 'miguel' },
    { n: 2, title: ['Parte II: Los reyes de la tierra', 'Part II: The Kings of the Earth'], short: ['PARTE II', 'PART II'], pro: 'prologo2', proTitle: ['Los reyes de la tierra · Sal 2', 'The kings of the earth · Ps 2'], proBust: 'gabriel' },
  ];
  const partIdx = (n) => CH.map((c, i) => (c.part === n ? i : -1)).filter((i) => i >= 0);
  const partOpen = (n) => { const ix = partIdx(n); return ix[0] === 0 || isDone(ix[0] - 1); };
  const LOCKS = {}; CH.forEach((c, i) => { for (const id of c.unlock) LOCKS[id] = i; });
  const STAGE_CH = {}; CH.forEach((c, i) => { if (stageOf(c.stage).story) STAGE_CH[c.stage] = i; });
  const isDone = (i) => !!SAVE.done[CH[i].id];
  const avail = (i) => i === 0 || isDone(i - 1);

  // ---------- utilidades de pantalla ----------
  function wrap(c, s, maxW) {
    const out = [];
    for (const para of String(s).split('\n')) {
      let line = '';
      for (const w of para.split(' ')) { const t2 = line ? line + ' ' + w : w; if (c.measureText(t2).width > maxW && line) { out.push(line); line = w; } else line = t2; }
      out.push(line);
    }
    return out;
  }
  let hov = false;
  const hit = (x, y, w, h) => mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
  function btn(c, label, x, y, w, h, sel, opts) {
    const o = hit(x, y, w, h);
    if (o) hov = true;
    H.P5.button(c, label, x, y, w, h, sel || o, opts);
    if (mouse.clicked && o) { mouse.clicked = false; return true; }
    return false;
  }
  const fmt = (ms) => { const s = Math.floor(ms / 1000), m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0') + '.' + String(Math.floor((ms % 1000) / 10)).padStart(2, '0'); };
  const cvs = () => document.getElementById('game');
  function skipPressed() {
    const tp = H.Input.tapped || {};
    if (tp.Escape) return true;
    for (const p of H.Input.pads) if (p && p.buttons[9] && p.buttons[9].pressed) { if (!skipPressed.pad) { skipPressed.pad = true; return true; } return false; }
    skipPressed.pad = false;
    return false;
  }

  // =====================================================================
  // MOTOR DE ESCENAS
  // =====================================================================
  const POSE = {
    idle(a) { const b = Math.sin(a.t * 0.06 + a.seed); return P({ t: 2 + b, h: -1, fa1: 14 + b * 2, fa2: 24, ba1: -6, ba2: 30, fl1: 8, fl2: -6, bl1: -8, bl2: -4, w: a.wI }); },
    stance(a) { const b = Math.sin(a.t * 0.07); return P({ t: 3 + b * 1.5, h: -4, fa1: 38 + b * 3, fa2: 78, ba1: 18 - b * 2, ba2: 85, w: a.wI - 10, fl1: 24, fl2: -14 - Math.max(0, b) * 5, bl1: -22, bl2: -4 - Math.max(0, b) * 4 }); },
    walk(a, run) {
      const ph = a.walkPh, sn = Math.sin(ph), cs = Math.cos(ph), A1 = run ? 46 : 26;
      return P({ t: run ? 18 : 6, h: run ? -8 : 0, fl1: A1 * sn + (run ? 10 : 0), fl2: -12 - (run ? 70 : 30) * Math.max(0, cs), bl1: -A1 * sn + (run ? 10 : 0), bl2: -12 - (run ? 70 : 30) * Math.max(0, -cs), fa1: -A1 * 0.9 * sn + 10, fa2: run ? 95 : 40, ba1: A1 * 0.9 * sn - 5, ba2: run ? 95 : 35, w: a.wI - (run ? 60 : 0) });
    },
    down: () => P({ r: -90, t: 0, fa1: 60, ba1: -40, fl1: 10, bl1: -10 }),
    kneel: () => H.animAt('pray', 0, 1, 2, 3, {}),
    hit: (a) => P({ t: -20, h: -22, fa1: -40, fa2: -20, ba1: -60, ba2: -10, fl1: 22, fl2: -10, bl1: -26, bl2: -8, w: a.wI }),
    raise: (a) => P({ fa1: 172 + Math.sin(a.t * 0.1) * 2, fa2: 0, w: 0, ba1: 40, ba2: 30, t: -6, h: -14 }),
    point: (a) => P({ fa1: 100, fa2: 0, w: 0, t: 4, ba1: -6, ba2: 30 }),
    arms: (a) => P({ fa1: 150, fa2: 10, ba1: 150, ba2: 10, t: -6, h: -16, w: a.wI }),
    fly: (a) => { const b = Math.sin(a.t * 0.08); return P({ t: 8, h: -4, fa1: 30 + b * 4, fa2: 40, ba1: -20, ba2: 40, fl1: 20, fl2: -30, bl1: -10, bl2: -40, w: a.wI }); },
    pray: () => H.animAt('pray', 0, 1, 2, 3, {}),
    crouch: (a) => P({ t: 30, h: 15, fl1: 80, fl2: -115, bl1: 10, bl2: -100, fa1: 70, fa2: 10, ba1: 30, ba2: 40, w: a.wI - 40 }),
    laugh: (a) => P({ t: -14 + Math.sin(a.t * 0.5) * 3, h: -18, fa1: 40, fa2: 90, ba1: 30, ba2: 90, w: a.wI }),
    lyre: (a) => P({ t: -4, fa1: 70, fa2: 40, ba1: 60 + Math.sin(a.t * 0.4) * 15, ba2: 70, w: 0 }),
  };
  const WALKM = ['idle', 'stance', 'walk', 'run'];
  function mkActor(o, key) {
    const def = defOf(o.ch);
    const app = o.app || def.app;
    return {
      key, def, app, x: o.x || 0, y: o.y || 0, F: o.F || 1, mode: o.mode || 'idle', alpha: o.alpha === undefined ? 1 : o.alpha,
      hidden: !!o.hidden, t: 0, walkPh: 0, seed: (key.length * 1.7) % 6, fly: !!o.fly, wpn: o.wpn, mono: null, at: 0, anim: null,
      wI: app.wpn && H.WPN[app.wpn] ? H.WPN[app.wpn].idle : 0, villain: !!(def && def.villain), mv: null, glowC: o.glow || null,
    };
  }
  function actorPose(a) {
    if (a.poseFn) return a.poseFn(a.t, a);
    if (a.anim) { const [n, S, E, Tt, loop] = a.anim; let mf = a.at; if (loop) mf %= Tt; return H.animAt(n, Math.min(mf, Tt), S, E, Tt, {}); }
    if (a.mv && WALKM.includes(a.mode)) return POSE.walk(a, a.mv.run);
    const f = POSE[a.mode] || POSE.idle;
    return f(a);
  }

  // Cine(script, onDone): script = { stage, music, cam, actors:{key:{ch,x,y,F,mode,...}}, beats:[...] }
  // Beat: d (cuadros mínimos), cam {x,y,z,k}, set {key:{...}}, move {key:{x,y,sp,run}}, say [key|'voz'|'narr', es, en],
  //       cap [es, en, ref], title [es, en, sub], on(C), draw(g, lt, C) (mundo), over(c, lt, C) (pantalla), flash, shake, sfx
  function Cine(S, onDone, opts) {
    opts = opts || {};
    const st = stageOf(S.stage);
    H.resetStage(st);
    const A = {};
    for (const k in S.actors) A[k] = mkActor(S.actors[k], k);
    const cam = Object.assign({ x: 0, y: st.camY, z: 3 }, S.cam || {});
    let camT = Object.assign({}, cam), camK = 0.05;
    let bi = -1, B = null, bt = 0, t = 0, shown = 0, txtDone = 0, finished = false;
    let flash = 0, flashC = '#ffffff', shake = 0, fade = 1, fadeTo = 0, tint = 0, sayOff = 0;
    const fxw = [], fxs = [];
    const C = {
      A, cam, st,
      fx(fn, life, front) { fxw.push({ fn, life: life || 9999, t: 0, front }); },
      fxs(fn, life) { fxs.push({ fn, life: life || 9999, t: 0 }); },
      flash(n, col) { flash = n; flashC = col || '#ffffff'; },
      shake(n) { shake = Math.max(shake, n); },
      sfx(n) { H.Audio.sfx(n); },
      tint(v) { tint = v; },
      fadeOut() { fadeTo = 1; },
      fadeIn() { fadeTo = 0; },
      clearFx() { fxw.length = 0; fxs.length = 0; },
    };
    function finish() {
      if (finished) return;
      finished = true;
      onDone && onDone();
    }
    function textOf(b) { return b.say ? H.L(b.say[1], b.say[2]) : b.cap ? H.L(b.cap[0], b.cap[1]) : ''; }
    function next() {
      bi++;
      if (bi >= S.beats.length) return finish();
      B = S.beats[bi]; bt = 0; shown = 0; txtDone = 0;
      if (B.cam) { camT = Object.assign({}, camT, B.cam); camK = B.cam.k || 0.05; if (B.cam.snap) Object.assign(cam, camT); }
      if (B.set) for (const k in B.set) { const a = A[k], o = B.set[k]; if (!a) continue; Object.assign(a, o); if ('anim' in o) a.at = 0; if (o.mode && !('anim' in o)) { a.anim = null; } if (o.mode && !('poseFn' in o)) a.poseFn = null; }
      if (B.move) for (const k in B.move) { const a = A[k], o = B.move[k]; if (!a) continue; a.mv = Object.assign({ sp: o.run ? 1.6 : 0.75 }, o); if (o.x !== undefined && a.mode !== 'fly' && !o.keepF) a.F = Math.sign(o.x - a.x) || a.F; a.anim = null; }
      if (B.flash) C.flash(B.flash, B.flashC);
      if (B.shake) C.shake(B.shake);
      if (B.sfx) [].concat(B.sfx).forEach((n) => H.Audio.sfx(n));
      if (B.music) H.Audio.music(B.music);
      if (B.fade === 'out') fadeTo = 1;
      if (B.fade === 'in') fadeTo = 0;
      if (B.on) B.on(C);
    }
    function moving() { for (const k in A) if (A[k].mv) return true; return false; }
    function beatOver() {
      if (bt < (B.d || 0)) return false;
      if (B.wait !== false && moving()) return false;
      const s = textOf(B);
      if (s) return false; // el texto se pasa con el botón (o solo, tras un rato)
      return true;
    }
    return {
      get bi() { return bi; }, get done() { return finished; },
      enter() { if (S.music) H.Audio.music(S.music); next(); },
      update() {
        if (finished) return;
        t++; bt++;
        // saltar la escena
        if (skipPressed()) { H.Audio.sfx('back'); if (opts.chain) opts.chain.skip = true; return finish(); }
        const n = H.Input.nav();
        const adv = n.ok || (mouse.clicked && !hit(H.W - 210, 8, 196, 44) && (mouse.clicked = false, true));
        // actores
        for (const k in A) {
          const a = A[k]; a.t++; a.at++;
          if (a.mv) {
            const m = a.mv; let done = true;
            if (m.x !== undefined) { const d = m.x - a.x; if (Math.abs(d) > m.sp) { a.x += Math.sign(d) * m.sp; done = false; } else a.x = m.x; if (WALKM.includes(a.mode)) a.walkPh += m.sp * (m.run ? 0.2 : 0.26) + 0.02; }
            if (m.y !== undefined) { const d = m.y - a.y; if (Math.abs(d) > (m.spy || m.sp)) { a.y += Math.sign(d) * (m.spy || m.sp); done = false; } else a.y = m.y; }
            if (done) { a.mv = null; if (m.then) a.mode = m.then; }
          }
        }
        // cámara
        for (const k of ['x', 'y', 'z']) cam[k] += (camT[k] - cam[k]) * camK;
        sayOff += ((B && B.say ? 8 : 0) - sayOff) * 0.06; // sube la escena para que el diálogo no tape los pies
        if (B && B.follow) { const a = A[B.follow]; if (a) { camT.x = a.x; } }
        for (const L2 of [fxw, fxs]) for (let i = L2.length - 1; i >= 0; i--) { L2[i].t++; if (L2[i].t > L2[i].life) L2.splice(i, 1); }
        if (flash > 0) flash--;
        if (shake > 0) shake *= 0.9, shake < 0.3 && (shake = 0);
        fade += (fadeTo - fade) * 0.08; if (Math.abs(fade - fadeTo) < 0.01) fade = fadeTo;
        // texto
        const s = textOf(B);
        if (s) {
          if (shown < s.length) { shown = Math.min(s.length, shown + 1.3); if (adv) shown = s.length; if (shown >= s.length) txtDone = 0; if (t % 4 === 0 && B.say) H.Audio.sfx('menu', 0.15); }
          else {
            txtDone++;
            const auto = Math.max(110, s.length * 2.6 + 70);
            if ((adv && txtDone > 4) || txtDone > auto) { if (bt >= (B.d || 0) && !(B.wait !== false && moving())) next(); }
          }
        } else if (beatOver()) next();
      },
      render(c) {
        const PX = H.PX, g = PX.ctx, z = cam.z;
        const sx = shake ? Math.round(H.rand(-shake, shake)) : 0, sy = shake ? Math.round(H.rand(-shake, shake)) : 0;
        const V = { cam: { x: cam.x, y: cam.y + sayOff }, t: t + 300, zw: z, ox: Math.round(320 - cam.x * z) + sx, oy: Math.round(180 - (cam.y + sayOff) * z) + sy, st };
        g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
        H.StageR.renderBG(g, st, V);
        H.StageR.renderPlat(g, st, V);
        const world = () => g.setTransform(z, 0, 0, z, V.ox, V.oy);
        world();
        for (const e of fxw) if (!e.front) { world(); e.fn(g, e.t, C); }
        if (B && B.drawBack) { world(); B.drawBack(g, bt, C); }
        const list = Object.values(A).filter((a) => !a.hidden && a.alpha > 0.01).sort((a, b) => (a.z || 0) - (b.z || 0));
        for (const a of list) {
          const pose = actorPose(a);
          const y = a.y + (a.mode === 'fly' ? Math.sin(a.t * 0.06 + a.seed) * 1.2 : 0);
          const wpn = a.wpn !== undefined ? a.wpn : a.app.wpn;
          world();
          if (a.glowC) H.K7.glow(g, a.x, y - 8, 16, a.glowC, 0.35 * a.alpha);
          if (a.def && a.def.drawUnder) {
            const pts = H.fk(pose, a.app, a.F, a.mode !== 'fly', wpn);
            g.globalAlpha = a.alpha;
            a.def.drawUnder(g, { x: a.x, y, t: a.t, F: a.F, app: a.app, pts, state: a.mode === 'down' ? 'ko' : 'idle', stocks: 9, isAlive: () => a.mode !== 'down', mname: a.roar ? 'nspec' : null, mf: 20 }, null);
            g.globalAlpha = 1;
          }
          const bx = V.ox + a.x * z, by = V.oy + y * z, ix = Math.floor(bx), iy = Math.floor(by);
          const spr = PX.renderSprite({ F: a.F, pose, app: a.app, grounded: a.mode !== 'fly', mono: a.mono, wpn, t: a.t, fx: bx - ix, fy: by - iy }, z);
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.globalAlpha = a.alpha;
          g.drawImage(spr, ix - PX.OX, iy - PX.OY);
          g.globalAlpha = 1;
        }
        world();
        for (const e of fxw) if (e.front) { world(); e.fn(g, e.t, C); }
        if (B && B.draw) { world(); B.draw(g, bt, C); }
        g.setTransform(1, 0, 0, 1, 0, 0);
        H.StageR.renderFront(g, st, V);
        g.setTransform(1, 0, 0, 1, 0, 0);
        c.setTransform(H.SS, 0, 0, H.SS, 0, 0);
        const sm = c.imageSmoothingEnabled;
        c.imageSmoothingEnabled = false;
        c.drawImage(PX.canvas, 0, 0, H.W, H.HT);
        c.imageSmoothingEnabled = sm;
        // pantalla
        if (tint) { c.fillStyle = 'rgba(20,0,30,' + tint + ')'; c.fillRect(0, 0, H.W, H.HT); }
        for (const e of fxs) e.fn(c, e.t, C);
        if (B && B.over) B.over(c, bt, C);
        // franjas de cine
        c.fillStyle = '#000'; c.fillRect(0, 0, H.W, 54); c.fillRect(0, H.HT - 54, H.W, 54);
        drawText(c);
        if (B && B.title) drawTitle(c, B.title, bt);
        if (flash > 0) { c.globalAlpha = Math.min(1, flash / 10); c.fillStyle = flashC; c.fillRect(0, 0, H.W, H.HT); c.globalAlpha = 1; }
        if (fade > 0.005) { c.fillStyle = 'rgba(0,0,0,' + fade + ')'; c.fillRect(0, 0, H.W, H.HT); }
        // saltar
        hov = false;
        c.globalAlpha = 0.85;
        if (btn(c, L('Saltar ▶▶  (Esc)', 'Skip ▶▶  (Esc)'), H.W - 210, 8, 196, 40, false, { size: 16 })) { H.Audio.sfx('back'); if (opts.chain) opts.chain.skip = true; finish(); }
        c.globalAlpha = 1;
        if (opts.timer) { c.font = '18px ' + H.FONT; c.textAlign = 'left'; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText('⏱ ' + fmt(performance.now() - opts.timer), 18, 34); }
        cvs().style.cursor = hov ? 'pointer' : 'default';
      },
    };
    function drawText(c) {
      if (!B) return;
      const s = textOf(B);
      if (!s) return;
      const vis = s.slice(0, Math.floor(shown));
      if (B.cap) {
        // narrador: cita en cursiva arriba
        c.font = 'italic 25px "EB Garamond", Georgia, serif';
        const lines = wrap(c, s, 980), h = lines.length * 31 + 26 + (B.cap[2] ? 26 : 0);
        const y0 = 66;
        c.fillStyle = 'rgba(12,6,10,.82)'; H.P5.para(c, H.W / 2 - 520, y0, 1040, h, 14); c.fill();
        c.fillStyle = H.P5.RED; c.fillRect(H.W / 2 - 520, y0 + h - 4, 1040, 4);
        let k = 0;
        c.textAlign = 'center'; c.fillStyle = '#f6ecd8';
        lines.forEach((ln, i) => { const part = vis.slice(k, k + ln.length); k += ln.length + 1; c.fillText(part, H.W / 2, y0 + 32 + i * 31); });
        if (B.cap[2] && shown >= s.length) { c.font = 'italic 18px "EB Garamond", Georgia, serif'; c.fillStyle = '#e8c870'; c.fillText('— ' + H.T(B.cap[2]), H.W / 2, y0 + h - 14); }
        return;
      }
      // diálogo: caja abajo con el retrato del que habla
      const who = B.say[0], a = A[who];
      const name = who === 'voz' ? L('Una voz del cielo', 'A voice from heaven') : who === 'sombra' ? L('Una voz en la sombra', 'A voice in the shadow') : a ? H.T(a.def.short || a.def.name) : String(who);
      const x0 = 150, y0 = H.HT - 196, w = H.W - 300, h = 132;
      c.fillStyle = '#fff'; H.P5.para(c, x0 - 6, y0 - 6, w + 12, h + 12, 16); c.fill();
      c.fillStyle = H.P5.BLK; H.P5.para(c, x0, y0, w, h, 16); c.fill();
      if (a) {
        c.save(); H.P5.para(c, x0 - 120, y0 - 40, 150, h + 40, 16); c.clip();
        H.P5.cardBg(c, x0 - 130, y0 - 40, 170, h + 40, a.villain ? '#2a0008' : H.P5.RED);
        H.P5.drawCut(c, a.app, x0 - 45, y0 + h + 4, 8, { below: 6, bust: a.def.id });
        c.restore();
      } else if (who === 'voz') {
        const gg = c.createRadialGradient(x0 - 45, y0 + 50, 4, x0 - 45, y0 + 50, 80); gg.addColorStop(0, 'rgba(255,250,220,1)'); gg.addColorStop(1, 'rgba(255,230,150,0)');
        c.fillStyle = gg; c.fillRect(x0 - 130, y0 - 30, 170, 170);
      } else if (who === 'sombra') {
        const gg = c.createRadialGradient(x0 - 45, y0 + 50, 4, x0 - 45, y0 + 50, 80); gg.addColorStop(0, 'rgba(190,120,255,1)'); gg.addColorStop(0.4, 'rgba(90,30,150,.8)'); gg.addColorStop(1, 'rgba(40,0,60,0)');
        c.fillStyle = gg; c.fillRect(x0 - 130, y0 - 30, 170, 170);
      }
      c.save(); c.translate(x0 + 40, y0 - 8); c.rotate(-0.04);
      c.fillStyle = (a && a.villain) || who === 'sombra' ? '#5a0a2a' : H.P5.RED; H.P5.para(c, -14, -26, Math.max(180, name.length * 15 + 40), 36, 8); c.fill();
      c.font = '24px ' + H.FONT; c.textAlign = 'left'; c.fillStyle = '#fff'; c.fillText(name.toUpperCase(), 4, 2);
      c.restore();
      c.font = '25px "EB Garamond", Georgia, serif';
      const lines = wrap(c, s, w - 110);
      let k = 0;
      c.textAlign = 'left'; c.fillStyle = '#fff';
      lines.slice(0, 4).forEach((ln, i) => { const part = vis.slice(k, k + ln.length); k += ln.length + 1; c.fillText(part, x0 + 60, y0 + 46 + i * 30); });
      if (shown >= s.length && (t >> 4) % 2) { c.fillStyle = '#e3001b'; c.beginPath(); c.moveTo(x0 + w - 40, y0 + h - 26); c.lineTo(x0 + w - 24, y0 + h - 26); c.lineTo(x0 + w - 32, y0 + h - 16); c.fill(); }
    }
    function drawTitle(c, tt, lt) {
      const k = clamp(lt / 18, 0, 1), out = B.d ? clamp((B.d - lt) / 18, 0, 1) : 1;
      c.save(); c.globalAlpha = Math.min(k, out);
      c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, H.HT / 2 - 110, H.W, 200);
      c.translate(H.W / 2 + (1 - k) * 300, H.HT / 2 - 20); c.rotate(-0.04);
      c.fillStyle = H.P5.BLK; H.P5.para(c, -440, -70, 880, 110, 20); c.fill();
      c.fillStyle = H.P5.RED; c.fillRect(-440, 34, 880, 6);
      if (tt[2]) { c.font = '26px ' + H.FONT; c.textAlign = 'center'; c.fillStyle = '#ffd0c0'; c.fillText(H.T(tt[2]).toUpperCase(), 0, -82); }
      const s = H.L(tt[0], tt[1]).toUpperCase();
      H.P5.ransom(c, s, 0, 8, Math.min(62, 1500 / s.length), { align: 'center', seed: 4 });
      if (tt[3]) { c.font = 'italic 24px "EB Garamond", Georgia, serif'; c.fillStyle = '#f6ecd8'; c.textAlign = 'center'; c.fillText(H.T(tt[3]), 0, 76); }
      c.restore();
    }
  }

  // ---------- efectos de escena (mundo) ----------
  const FX = {
    // un fragmento de sombra cae del cielo y entra en alguien
    shard(C, x, y, life) {
      life = life || 50;
      C.fx((g, lt) => {
        const k = clamp(lt / life, 0, 1), yy = lerp(y - 140, y - 10, k * k);
        g.globalAlpha = 1 - Math.max(0, (lt - life) / 20);
        H.K7.glow(g, x, yy, 10, '#8a3ad8', 0.6);
        g.fillStyle = '#1a0828'; g.beginPath(); g.moveTo(x, yy - 6); g.lineTo(x + 2.4, yy); g.lineTo(x, yy + 4); g.lineTo(x - 2.4, yy); g.fill();
        g.strokeStyle = '#c08aff'; g.lineWidth = 0.4; g.stroke();
        for (let i = 1; i < 6; i++) { g.globalAlpha = 0.25 * (1 - i / 6); g.fillStyle = '#6a2aa8'; g.fillRect(x - 1, yy - 6 - i * 4, 2, 4); }
        g.globalAlpha = 1;
      }, life + 20, true);
    },
    // la sombra sale de alguien y huye hacia arriba
    wisp(C, x, y, life) {
      life = life || 90;
      C.fx((g, lt) => {
        const k = lt / life;
        for (let i = 0; i < 8; i++) {
          const kk = clamp(k * 1.4 - i * 0.05, 0, 1), xx = x + Math.sin(kk * 8 + i) * 6 * kk, yy = y - 8 - kk * 140;
          g.globalAlpha = 0.5 * (1 - kk); g.fillStyle = i % 2 ? '#2a0a3a' : '#6a2a9a'; g.beginPath(); g.arc(xx, yy, 3 + i * 0.4, 0, TAU); g.fill();
        }
        g.globalAlpha = 1;
      }, life, true);
    },
    // columna de luz del cielo
    light(C, x, gy, life, w) {
      life = life || 120; w = w || 8;
      C.fx((g, lt) => {
        const a = Math.min(1, lt / 10) * Math.min(1, (life - lt) / 30);
        H.K7.glow(g, x, gy - 10, 30, '#fff4c0', 0.5 * a);
        g.fillStyle = 'rgba(255,250,225,' + 0.55 * a + ')'; g.fillRect(x - w, gy - 200, w * 2, 200);
        g.fillStyle = 'rgba(255,240,180,' + 0.8 * a + ')'; g.fillRect(x - w * 0.35, gy - 200, w * 0.7, 200);
        for (let i = 0; i < 8; i++) { const yy = gy - ((lt * 1.5 + i * 25) % 200); g.fillStyle = 'rgba(255,255,255,' + a * 0.8 + ')'; g.fillRect(x - w * 0.8 + ((i * 37) % (w * 1.6)), yy, 0.8, 0.8); }
      }, life, false);
    },
    // piedra (o lo que sea) que vuela de un punto a otro en arco
    throwArc(C, x0, y0, x1, y1, n, col, onHit) {
      let hitDone = false;
      C.fx((g, lt) => {
        const k = clamp(lt / n, 0, 1);
        if (k >= 1) { if (!hitDone) { hitDone = true; onHit && onHit(); } return; }
        const x = lerp(x0, x1, k), y = lerp(y0, y1, k) - Math.sin(k * Math.PI) * 6;
        g.fillStyle = col || '#9a9080'; g.strokeStyle = '#2a2420'; g.lineWidth = 0.3; g.beginPath(); g.arc(x, y, 1.2, 0, TAU); g.fill(); g.stroke();
        g.globalAlpha = 0.4; g.fillRect(x - (x1 - x0) / n * 3, y - 0.3, (x1 - x0) / n * 3, 0.6); g.globalAlpha = 1;
      }, n + 2, true);
    },
    ring(C, x, y, col, life) {
      life = life || 24;
      C.fx((g, lt) => { const k = lt / life; g.strokeStyle = col || '#fff'; g.globalAlpha = 1 - k; g.lineWidth = 1.2 * (1 - k) + 0.2; g.beginPath(); g.arc(x, y, 2 + k * 22, 0, TAU); g.stroke(); g.globalAlpha = 1; }, life, true);
    },
  };
  // pantalla: fragmentos de sombra que se esparcen
  function scatterShards(C, life) {
    const P2 = []; for (let i = 0; i < 26; i++) P2.push([H.rand(-1, 1), H.rand(-1, 0.6), H.rand(2, 9), H.rand(0, 20)]);
    C.fxs((c, lt) => {
      for (const [dx, dy, sp, d0] of P2) {
        const k = Math.max(0, lt - d0) / life; if (k <= 0 || k > 1) continue;
        const x = H.W / 2 + dx * k * 900 * (sp / 6), y = H.HT / 2 + dy * k * 500 * (sp / 6) + k * k * 120;
        c.save(); c.translate(x, y); c.rotate(dx * 3 + k * 4);
        c.globalAlpha = 1 - k; c.fillStyle = '#2a0a40'; c.beginPath(); c.moveTo(0, -14); c.lineTo(6, 0); c.lineTo(0, 10); c.lineTo(-6, 0); c.fill();
        c.strokeStyle = '#c08aff'; c.lineWidth = 2; c.stroke();
        c.restore();
      }
      c.globalAlpha = 1;
    }, life + 30);
  }

  // =====================================================================
  // GUIONES
  // =====================================================================
  const say = (who, es, en, extra) => Object.assign({ say: [who, es, en] }, extra || {});
  const cap = (es, en, ref, extra) => Object.assign({ cap: [es, en, ref] }, extra || {});
  function chapterTitle(ch) { return { title: [H.T(ch.title), H.T(ch.title), [L('Capítulo ', 'Chapter ') + ch.n, L('Capítulo ', 'Chapter ') + ch.n], ch.ref], d: 170, fade: 'in', sfx: 'trumpet' }; }
  // aparición de San Miguel al final de cada capítulo: baja del cielo con luz
  const miguelDown = (x, y) => ({ set: { miguel: { hidden: false, x, y: y - 90, mode: 'fly', F: -1, alpha: 1 } }, move: { miguel: { y, sp: 1.2 } }, sfx: 'harp', on(C) { FX.light(C, x, 0, 160, 10); }, cam: { x: x - 10, y: y - 8, z: 3.2 } });

  const SCRIPTS = {
    // ---------------- PRÓLOGO ----------------
    prologo: () => ({
      stage: 'guerra', music: 'guerra', cam: { x: 0, y: -40, z: 2.4 },
      actors: {
        miguel: { ch: 'miguel', x: -40, y: -30, F: 1, mode: 'fly' },
        gabriel: { ch: 'gabriel', x: -62, y: -44, F: 1, mode: 'fly' },
        rafael: { ch: 'rafael', x: -64, y: -14, F: 1, mode: 'fly' },
        dragon: { ch: 'dragon', x: 44, y: 0, F: -1, mode: 'stance' },
      },
      beats: [
        { title: [L('PRÓLOGO', 'PROLOGUE'), 'PROLOGUE', null, ['La guerra en el Cielo', 'War in Heaven']], d: 160, fade: 'in', sfx: 'trumpet' },
        cap('«Después hubo una gran batalla en el cielo: Miguel y sus ángeles luchaban contra el dragón; y luchaban el dragón y sus ángeles.»', '“And there was war in heaven: Michael and his angels fought against the dragon; and the dragon fought and his angels.”', ['Apocalipsis 12:7', 'Revelation 12:7']),
        say('dragon', '«Subiré al cielo; junto a las estrellas de Dios levantaré mi trono… ¡Seré semejante al Altísimo!»', '“I will ascend into heaven, I will exalt my throne above the stars of God… I will be like the Most High!”', { cam: { x: 30, y: -20, z: 3.2 }, shake: 5, sfx: 'dark', on(C) { C.A.dragon.roar = true; } }),
        say('miguel', '¿Quién como Dios? ¡Nadie como Dios!', 'Who is like God? None is like God!', { cam: { x: -30, y: -30, z: 3.4 }, set: { miguel: { poseFn: (t) => P({ fa1: 172, fa2: 0, w: 0, ba1: 40, ba2: 30, t: -6, h: -14 }) }, dragon: { roar: false } } }),
        { d: 26, move: { miguel: { x: 34, y: -6, sp: 3 } }, sfx: 'swingH', cam: { x: 20, y: -20, z: 3 } },
        { d: 50, flash: 14, shake: 10, sfx: ['hit', 'ko'], set: { dragon: { mode: 'hit' }, miguel: { poseFn: (t) => H.animAt('swingDown', 12, 6, 10, 20, {}) } }, move: { dragon: { x: 70, y: 160, sp: 1.2, spy: 3, keepF: true } } },
        cap('«Y fue lanzado fuera el gran dragón, la serpiente antigua, que se llama diablo y Satanás… fue arrojado a la tierra, y sus ángeles fueron arrojados con él.»', '“And the great dragon was cast out, that old serpent, called the Devil, and Satan… he was cast out into the earth, and his angels were cast out with him.”', ['Apocalipsis 12:9', 'Revelation 12:9'], { set: { miguel: { poseFn: null, mode: 'fly', F: 1 }, dragon: { hidden: true } }, cam: { x: 0, y: -30, z: 2.6 } }),
        say('sombra', '…Si no puedo vencer al Cielo, haré guerra contra los santos. ¡En todos los tiempos! ¡Despertaré a sus enemigos, uno por uno!', '…If I cannot overcome Heaven, I will make war on the saints. In every age! I will awaken their enemies, one by one!', { shake: 6, sfx: 'dark', on(C) { C.tint(0.35); } }),
        cap('La sombra del Dragón se esparció por la historia, despertando a los enemigos del pueblo de Dios.', 'The Dragon’s shadow spread across history, awakening the enemies of God’s people.', null, { on(C) { scatterShards(C, 120); C.sfx('dark'); } }),
        say('gabriel', 'Miguel, la sombra ha caído sobre el valle de Elá, sobre el camino a Damasco, sobre Nicea, sobre Roma…', 'Michael, the shadow has fallen upon the Valley of Elah, the road to Damascus, Nicaea, Rome…', { on(C) { C.tint(0); } }),
        say('miguel', 'Entonces bajaremos a cada siglo. Los santos de Dios no pelean solos: «tenemos en derredor nuestro tan grande nube de testigos».', 'Then we shall go down into every age. God’s saints do not fight alone: “we are surrounded by so great a cloud of witnesses.”', { set: { miguel: { mode: 'raise' } } }),
        { title: ['LA NUBE DE TESTIGOS', 'THE CLOUD OF WITNESSES', ['Super Bible Bros', 'Super Bible Bros'], ['Hebreos 12:1', 'Hebrews 12:1']], d: 190, sfx: 'trumpet' },
        { d: 40, fade: 'out' },
      ],
    }),

    // ---------------- 1. EL VALLE DE ELÁ ----------------
    ela_in: (ch) => ({
      stage: 'ela', music: 'kosovo', cam: { x: 0, y: -24, z: 2.3 },
      actors: {
        goliat: { ch: 'goliat', x: -120, F: 1, mode: 'idle' },
        david: { ch: 'david', x: 130, F: -1, mode: 'idle', wpn: 'crook' },
      },
      beats: [
        chapterTitle(ch),
        cap('«Los filisteos estaban sobre un monte a un lado, e Israel estaba sobre otro monte al otro lado, y el valle entre ellos.»', '“The Philistines stood on a mountain on the one side, and Israel stood on a mountain on the other side: and there was a valley between them.”', ['1 Samuel 17:3', '1 Samuel 17:3']),
        { d: 10, move: { goliat: { x: -28, sp: 0.9 } }, cam: { x: -30, y: -26, z: 2.8, k: 0.03 } },
        { d: 70, on(C) { FX.shard(C, -28, 0, 50); C.sfx('dark'); }, cam: { x: -26, y: -24, z: 3.3 } },
        { d: 30, flash: 8, flashC: '#8a3ad8', shake: 6, sfx: 'dark', set: { goliat: { mode: 'arms' } } },
        say('goliat', '¡Elegid de entre vosotros un hombre que venga contra mí! ¡Hoy yo he desafiado al ejército de Israel!', 'Choose you a man for you, and let him come down to me! I defy the armies of Israel this day!', { shake: 3 }),
        cap('«Saúl y todo Israel se turbaron y tuvieron gran miedo.» Pero llegó un muchacho pastor, que traía pan para sus hermanos.', '“Saul and all Israel were dismayed, and greatly afraid.” But a shepherd boy arrived, bringing bread for his brothers.', ['1 Samuel 17:11, 17', '1 Samuel 17:11, 17'], { set: { goliat: { mode: 'idle' } }, move: { david: { x: 40, sp: 0.8 } }, cam: { x: 10, y: -22, z: 2.9 } }),
        say('david', '¿Quién es este filisteo incircunciso, para que provoque a los escuadrones del Dios viviente?', 'Who is this uncircumcised Philistine, that he should defy the armies of the living God?', { cam: { x: 36, y: -18, z: 3.6 } }),
        cap('«Y tomó su cayado en su mano, y escogió cinco piedras lisas del arroyo.»', '“And he took his staff in his hand, and chose him five smooth stones out of the brook.”', ['1 Samuel 17:40', '1 Samuel 17:40'], { set: { david: { mode: 'crouch' } }, sfx: 'rock' }),
        say('goliat', '¿Soy yo perro, para que vengas a mí con palos? ¡Ven a mí, y daré tu carne a las aves del cielo!', 'Am I a dog, that you come to me with sticks? Come to me, and I will give your flesh to the birds of the air!', { set: { goliat: { mode: 'laugh' }, david: { mode: 'idle' } }, cam: { x: -20, y: -24, z: 3.2 }, shake: 4 }),
        say('david', 'Tú vienes a mí con espada, lanza y jabalina; mas yo vengo a ti en el nombre del Señor de los ejércitos.', 'You come to me with a sword, a spear and a javelin; but I come to you in the name of the Lord of hosts.', { set: { goliat: { mode: 'stance' }, david: { mode: 'stance', wpn: 'sling' } }, cam: { x: 6, y: -22, z: 2.9 } }),
        { d: 30, fade: 'out' },
      ],
    }),
    ela_out: (ch) => ({
      stage: 'ela', music: 'celestial', cam: { x: 0, y: -24, z: 3 },
      actors: {
        goliat: { ch: 'goliat', x: -24, F: 1, mode: 'hit' },
        david: { ch: 'david', x: 28, F: -1, mode: 'stance', wpn: 'sling' },
        miguel: { ch: 'miguel', x: 50, y: -40, hidden: true, mode: 'fly', F: -1 },
      },
      beats: [
        { d: 30, fade: 'in', set: { david: { poseFn: (t) => P({ fa1: 160 + Math.sin(t * 0.6) * 40, fa2: 10, ba1: 40, ba2: 40, t: -4 }) } }, sfx: 'swing' },
        { d: 30, set: { david: { poseFn: null, anim: ['cast', 4, 6, 20] } }, sfx: 'swingH', on(C) { FX.throwArc(C, 25, -10, -22, -27, 14, '#b8b0a0', () => { C.flash(8); C.shake(6); C.sfx('hit'); FX.ring(C, -22, -27, '#ffffff'); }); } },
        { d: 60, set: { goliat: { mode: 'down', x: -30 } }, shake: 8, sfx: 'rock' },
        cap('«Y la piedra quedó clavada en su frente, y cayó sobre su rostro en tierra. Así venció David al filisteo con honda y piedra.»', '“The stone sank into his forehead, and he fell upon his face to the earth. So David prevailed over the Philistine with a sling and with a stone.”', ['1 Samuel 17:49-50', '1 Samuel 17:49-50'], { on(C) { FX.wisp(C, -30, 0, 100); C.sfx('dark'); } }),
        miguelDown(54, -18),
        say('miguel', 'David, hijo de Isaí: la sombra que dio fuerza a este gigante viene del Dragón, y se esparce por todos los siglos. El Señor te llama a una batalla mayor.', 'David, son of Jesse: the shadow that strengthened this giant comes from the Dragon, and it is spreading through every age. The Lord calls you to a greater battle.'),
        say('david', '«El Señor es mi pastor; nada me faltará.» ¡Iré contigo!', '“The Lord is my shepherd; I shall not want.” I will go with you!', { set: { david: { mode: 'raise', poseFn: null, wpn: 'crook', F: 1 } }, cam: { x: 40, z: 3.4 } }),
        { d: 40, fade: 'out' },
      ],
    }),

    // ---------------- 2. EL CAMINO A DAMASCO ----------------
    damasco_in: (ch) => ({
      stage: 'damasco', music: 'naufragio', cam: { x: -20, y: -22, z: 2.6 },
      actors: {
        pablo: { ch: 'pablo', x: -120, F: 1, mode: 'idle' },
        saulo: { ch: 'saulo', x: 30, F: -1, mode: 'stance', alpha: 0 },
      },
      beats: [
        chapterTitle(ch),
        cap('Muchos años después, el apóstol Pablo volvió a pasar por el camino donde el Señor lo había encontrado.', 'Many years later, the apostle Paul passed once more along the road where the Lord had found him.', null, { move: { pablo: { x: -24, sp: 0.7 } } }),
        say('pablo', 'Aquí… aquí me alcanzó la luz. Aquí cayó Saulo, el perseguidor. Aquí comenzó todo.', 'Here… here the light reached me. Here Saul the persecutor fell. Here it all began.', { cam: { x: -20, y: -20, z: 3.4 } }),
        { d: 80, cam: { x: 10, y: -22, z: 3 }, on(C) { FX.shard(C, 30, 0, 40); C.sfx('dark'); C.fx((g, lt) => { C.A.saulo.alpha = clamp((lt - 30) / 50, 0, 1); }, 80); } },
        { d: 20, flash: 6, flashC: '#8a3ad8', shake: 5 },
        say('saulo', '¡Respirando amenazas y muerte! Traigo cartas del sumo sacerdote: llevaré presos a Jerusalén a todos los de este Camino.', 'Breathing out threats and slaughter! I carry letters from the high priest: I will bring bound to Jerusalem all who belong to the Way.', { cam: { x: 26, y: -20, z: 3.6 }, set: { saulo: { mode: 'point' } } }),
        say('pablo', 'Te conozco. Eras yo: hebreo de hebreos, fariseo, celoso… perseguidor de la Iglesia.', 'I know you. You were me: a Hebrew of Hebrews, a Pharisee, zealous… a persecutor of the Church.', { cam: { x: -6, y: -22, z: 3 }, set: { saulo: { mode: 'stance' } } }),
        say('saulo', '¿Y ahora predicas la fe que antes asolabas? ¡Traidor de la Ley de nuestros padres!', 'And now you preach the faith you once tried to destroy? Traitor to the Law of our fathers!', { shake: 3 }),
        say('pablo', '«Cuantas cosas eran para mí ganancia, las he estimado como pérdida por amor de Cristo.» Ven, Saulo. Vamos a terminar esto.', '“What things were gain to me, those I counted loss for Christ.” Come, Saul. Let us finish this.', { set: { pablo: { mode: 'stance' } } }),
        { d: 30, fade: 'out' },
      ],
    }),
    damasco_out: (ch) => ({
      stage: 'damasco', music: 'celestial', cam: { x: 0, y: -22, z: 3.2 },
      actors: {
        saulo: { ch: 'saulo', x: 20, F: -1, mode: 'kneel' },
        pablo: { ch: 'pablo', x: -26, F: 1, mode: 'idle' },
        miguel: { ch: 'miguel', x: -50, y: -40, hidden: true, mode: 'fly', F: 1 },
      },
      beats: [
        { d: 40, fade: 'in' },
        { d: 50, flash: 16, sfx: 'light', on(C) { FX.light(C, 20, 0, 420, 14); }, set: { saulo: { mode: 'down' } } },
        cap('«Y yendo por el camino, al llegar cerca de Damasco, repentinamente le rodeó un resplandor de luz del cielo; y cayendo en tierra, oyó una voz…»', '“As he journeyed, he came near Damascus: and suddenly there shined round about him a light from heaven: and he fell to the earth, and heard a voice…”', ['Hechos 9:3-4', 'Acts 9:3-4']),
        say('voz', '«Saulo, Saulo, ¿por qué me persigues?»', '“Saul, Saul, why do you persecute me?”', { cam: { x: 14, y: -20, z: 3.6 } }),
        { d: 90, on(C) { FX.wisp(C, 20, 0, 100); C.sfx('dark'); C.fx((g, lt) => { C.A.saulo.alpha = 1 - clamp(lt / 80, 0, 1); }, 90); } },
        say('pablo', '«Con Cristo estoy juntamente crucificado; y ya no vivo yo, mas vive Cristo en mí.»', '“I am crucified with Christ: nevertheless I live; yet not I, but Christ lives in me.”', { set: { pablo: { mode: 'pray' } }, cam: { x: -20, y: -20, z: 3.4 } }),
        miguelDown(-54, -18),
        say('miguel', 'Pablo, apóstol de las naciones: la sombra del Dragón ha despertado a los enemigos de la Iglesia en cada siglo. Te necesitamos.', 'Paul, apostle to the nations: the Dragon’s shadow has awakened the Church’s enemies in every age. We need you.'),
        say('pablo', '«He peleado la buena batalla»… y la seguiré peleando. ¡Vamos!', '“I have fought the good fight”… and I will keep fighting it. Let us go!', { set: { pablo: { mode: 'raise', F: -1 } } }),
        { d: 40, fade: 'out' },
      ],
    }),

    // ---------------- 3. EL CONCILIO DE NICEA ----------------
    nicea_in: (ch) => ({
      stage: 'nicea', music: 'sofia', cam: { x: 0, y: -26, z: 2.4 },
      actors: {
        constantino: { ch: 'constantino', x: 0, y: -60, F: 1, mode: 'idle' },
        nicolas: { ch: 'nicolas', x: -44, F: 1, mode: 'idle' },
        arrio: { ch: 'arrio', x: 40, F: -1, mode: 'idle' },
      },
      beats: [
        chapterTitle(ch),
        cap('El emperador Constantino reunió en Nicea a los obispos de toda la tierra: los trescientos dieciocho Padres.', 'Emperor Constantine gathered the bishops of the whole world at Nicaea: the three hundred and eighteen Fathers.', null),
        { d: 60, cam: { x: 36, y: -22, z: 3.4 }, on(C) { FX.shard(C, 40, 0, 46); C.sfx('dark'); } },
        say('arrio', 'El Hijo es una criatura, la primera de todas. ¡Hubo un tiempo en que no era!', 'The Son is a creature, the first of all. There was a time when He was not!', { flash: 6, flashC: '#8a3ad8', set: { arrio: { mode: 'arms' } } }),
        cap('Arrio había puesto su herejía en canciones, para que la cantaran los marineros, los molineros y los viajeros.', 'Arius had set his heresy to songs, so that sailors, millers and travelers would sing it.', null, { set: { arrio: { mode: 'idle', poseFn: (t) => P({ t: -6, h: -12, fa1: 60 + Math.sin(t * 0.2) * 20, fa2: 40, ba1: -30, ba2: 40 }) } } }),
        say('constantino', 'Padres de la Iglesia: ¿qué responde la fe que recibisteis de los apóstoles?', 'Fathers of the Church: what answers the faith you received from the apostles?', { cam: { x: 0, y: -60, z: 3.2 }, set: { arrio: { poseFn: null } } }),
        say('nicolas', '¡Blasfemia! El Hijo es Dios verdadero de Dios verdadero: engendrado, no creado.', 'Blasphemy! The Son is true God from true God: begotten, not made.', { cam: { x: -10, y: -22, z: 3.2 }, move: { nicolas: { x: 28, sp: 1.1 } } }),
        { d: 34, set: { nicolas: { anim: ['slap', 6, 9, 22] } } },
        { d: 50, flash: 10, shake: 8, sfx: ['slap', 'hit'], set: { arrio: { mode: 'hit' } }, move: { arrio: { x: 52, sp: 1.6, keepF: true } } },
        cap('Cuenta la tradición que San Nicolás, encendido de celo por la fe, le dio una bofetada a Arrio delante del concilio.', 'Tradition says that Saint Nicholas, burning with zeal for the faith, slapped Arius in front of the council.', null, { set: { nicolas: { anim: null, mode: 'stance' } } }),
        say('arrio', '¡Me golpeas, obispo de Mira! ¡Muy bien… la sombra me dará la victoria!', 'You strike me, bishop of Myra! Very well… the shadow will give me victory!', { set: { arrio: { mode: 'stance' } }, shake: 5, sfx: 'dark', cam: { x: 44, y: -22, z: 3.5 } }),
        say('nicolas', 'No es a mí a quien resistes. Contenderé «por la fe que ha sido una vez dada a los santos».', 'It is not me you resist. I will contend “for the faith which was once delivered unto the saints.”', { cam: { x: 36, y: -22, z: 3 } }),
        { d: 30, fade: 'out' },
      ],
    }),
    nicea_out: (ch) => ({
      stage: 'nicea', music: 'celestial', cam: { x: 0, y: -28, z: 2.8 },
      actors: {
        constantino: { ch: 'constantino', x: 0, y: -60, F: 1, mode: 'idle' },
        nicolas: { ch: 'nicolas', x: -20, F: 1, mode: 'stance' },
        arrio: { ch: 'arrio', x: 26, F: -1, mode: 'down' },
        miguel: { ch: 'miguel', x: -50, y: -40, hidden: true, mode: 'fly', F: 1 },
      },
      beats: [
        { d: 40, fade: 'in', on(C) { FX.wisp(C, 26, 0, 100); C.sfx('dark'); } },
        cap('Y los Padres confesaron juntos: «Creemos en un solo Dios, Padre todopoderoso… y en un solo Señor Jesucristo, el Hijo de Dios, Luz de Luz, Dios verdadero de Dios verdadero, engendrado, no creado, consubstancial al Padre.»', 'And the Fathers confessed together: “We believe in one God, the Father Almighty… and in one Lord Jesus Christ, the Son of God, Light from Light, true God from true God, begotten, not made, of one essence with the Father.”', ['Símbolo de Nicea', 'The Nicene Creed'], { set: { nicolas: { mode: 'pray' } }, sfx: 'harp' }),
        say('constantino', 'Así lo confiesa el santo Concilio. Así lo creerá la Iglesia hasta el fin de los siglos.', 'So confesses the holy Council. So the Church shall believe until the end of the ages.', { cam: { x: 0, y: -60, z: 3.2 } }),
        miguelDown(-48, -18),
        say('miguel', 'Nicolás, regla de fe e imagen de mansedumbre: el Dragón prepara su último golpe. Ven con nosotros.', 'Nicholas, rule of faith and image of meekness: the Dragon is preparing his final blow. Come with us.'),
        say('nicolas', '¡Por la fe de Nicea, voy contigo!', 'For the faith of Nicaea, I go with you!', { set: { nicolas: { mode: 'raise', F: -1 } } }),
        { d: 40, fade: 'out' },
      ],
    }),

    // ---------------- 4. ROMA EN LLAMAS ----------------
    romafuego_in: (ch) => ({
      stage: 'romafuego', music: 'roma', cam: { x: 10, y: -24, z: 2.5 },
      actors: {
        neron: { ch: 'neron', x: 30, F: -1, mode: 'idle', poseFn: (t, a) => POSE.lyre(a) },
        teologo: { ch: 'teologo', x: -130, F: 1, mode: 'idle' },
      },
      beats: [
        chapterTitle(ch),
        cap('Roma ardió seis días y siete noches. Para acallar los rumores, Nerón culpó a los cristianos y los persiguió con crueldad.', 'Rome burned for six days and seven nights. To silence the rumors, Nero blamed the Christians and persecuted them cruelly.', ['Tácito, Anales XV, 44', 'Tacitus, Annals XV, 44'], { cam: { x: 24, y: -22, z: 3.3 }, sfx: 'harp' }),
        say('neron', '¡Arde, Roma, arde! ¡Qué espectáculo… digno de un artista como yo! Y que los cristianos paguen por ello.', 'Burn, Rome, burn! What a spectacle… worthy of an artist like me! And let the Christians pay for it.', { sfx: 'fire' }),
        { d: 10, move: { teologo: { x: -30, sp: 0.8 } }, cam: { x: -6, y: -22, z: 2.9 } },
        say('neron', '¿Otro galileo? Echadlo en una tina de aceite hirviendo.', 'Another Galilean? Throw him into a vat of boiling oil.', { set: { neron: { poseFn: null, mode: 'point' } } }),
        { d: 80, set: { teologo: { mode: 'pray' } }, sfx: 'fire', on(C) {
          C.fx((g, lt) => {
            // la tina de aceite hirviendo
            const x = -30, k = clamp(lt / 20, 0, 1);
            g.fillStyle = '#3a2a24'; g.fillRect(x - 9, -9 * k, 18, 9 * k); g.fillStyle = '#5a4a3a'; g.fillRect(x - 10, -9 * k, 20, 1.4);
            for (let i = 0; i < 6; i++) { const bx = x - 7 + ((i * 5 + lt) % 14), by = -9 * k - ((lt * 0.4 + i * 3) % 6); g.fillStyle = 'rgba(255,220,120,.7)'; g.fillRect(bx, by, 1, 1); }
            H.K7.glow(g, x, -6, 14, '#ff9a30', 0.4 * k);
            for (let i = 0; i < 3; i++) S2.flame(g, x - 6 + i * 6, 2, lt, 0.5, i);
          }, 260);
        } },
        cap('La sombra había revuelto los tiempos. Cuenta la tradición que al apóstol Juan lo echaron en Roma en aceite hirviendo… y salió sin daño alguno.', 'The shadow had tangled the ages. Tradition tells that the apostle John was thrown into boiling oil in Rome… and came out unharmed.', ['Tertuliano', 'Tertullian'], { cam: { x: -28, y: -16, z: 3.6 }, on(C) { C.fx((g, lt) => { H.K7.glow(g, -30, -10, 18, '#fff4c0', 0.5 * Math.min(1, lt / 30)); }, 200, true); } }),
        say('neron', '¡¿Qué brujería es esta?! ¡Por todos los dioses!', 'What sorcery is this?! By all the gods!', { set: { neron: { mode: 'hit' } }, shake: 4 }),
        say('teologo', '«Aquí hay sabiduría. El que tiene entendimiento, cuente el número de la bestia, pues es número de hombre: seiscientos sesenta y seis.»', '“Here is wisdom. Let him that has understanding count the number of the beast: for it is the number of a man; and his number is six hundred sixty and six.”', { set: { teologo: { mode: 'point' } }, cam: { x: -6, y: -22, z: 3 } }),
        { d: 50, on(C) { FX.shard(C, 30, 0, 40); C.sfx('dark'); }, set: { neron: { mode: 'idle' } } },
        say('neron', '¡Yo soy César! ¡Yo soy un dios! ¡Arrodíllate ante mí!', 'I am Caesar! I am a god! Kneel before me!', { flash: 8, flashC: '#8a3ad8', shake: 6, set: { neron: { mode: 'arms' } }, cam: { x: 26, y: -22, z: 3.4 } }),
        say('teologo', 'Sólo me arrodillo ante el Cordero. «Dios es amor… y el perfecto amor echa fuera el temor.»', 'I kneel only before the Lamb. “God is love… and perfect love casts out fear.”', { set: { teologo: { mode: 'stance' }, neron: { mode: 'stance' } }, cam: { x: 0, y: -22, z: 2.9 } }),
        { d: 30, fade: 'out' },
      ],
    }),
    romafuego_out: (ch) => ({
      stage: 'romafuego', music: 'celestial', cam: { x: 0, y: -22, z: 3 },
      actors: {
        neron: { ch: 'neron', x: 24, F: -1, mode: 'down' },
        teologo: { ch: 'teologo', x: -22, F: 1, mode: 'stance' },
        miguel: { ch: 'miguel', x: -50, y: -40, hidden: true, mode: 'fly', F: 1 },
      },
      beats: [
        { d: 40, fade: 'in', on(C) { FX.wisp(C, 24, 0, 100); C.sfx('dark'); } },
        cap('El imperio que persiguió a los cristianos un día se inclinaría ante la Cruz. «La sangre de los mártires es semilla de cristianos.»', 'The empire that persecuted the Christians would one day bow before the Cross. “The blood of the martyrs is the seed of Christians.”', ['Tertuliano', 'Tertullian'], { set: { teologo: { mode: 'pray' } } }),
        cap('Nota: con Nerón murieron mártires San Pedro y San Pablo en Roma; a San Juan lo persiguió después el emperador Domiciano, que lo desterró a la isla de Patmos.', 'Note: Saints Peter and Paul were martyred in Rome under Nero; Saint John was later persecuted by Emperor Domitian, who exiled him to the island of Patmos.', null),
        miguelDown(-50, -18),
        say('miguel', 'Juan, discípulo amado: tú viste en Patmos la guerra en el cielo. Ha llegado la hora de pelearla.', 'John, beloved disciple: on Patmos you saw the war in heaven. The hour has come to fight it.'),
        say('teologo', '«Escribe las cosas que has visto»… Esta vez no sólo las escribiré. ¡Vamos!', '“Write the things which you have seen”… This time I will not only write them. Let us go!', { set: { teologo: { mode: 'raise', F: -1 } } }),
        { d: 40, fade: 'out' },
      ],
    }),

    // ---------------- 5. LA GUERRA EN EL CIELO ----------------
    guerra_in: (ch) => ({
      stage: 'guerra', music: 'guerra', cam: { x: 0, y: -30, z: 2.4 },
      actors: {
        dragon: { ch: 'dragon', x: 40, y: 140, F: -1, mode: 'stance' },
        miguel: { ch: 'miguel', x: -24, F: 1, mode: 'stance' },
        david: { ch: 'david', x: -42, F: 1, mode: 'idle', wpn: 'sling' },
        pablo: { ch: 'pablo', x: -54, F: 1, mode: 'idle' },
        nicolas: { ch: 'nicolas', x: -66, F: 1, mode: 'idle' },
        teologo: { ch: 'teologo', x: -78, F: 1, mode: 'idle' },
      },
      beats: [
        chapterTitle(ch),
        cap('Las sombras vencidas volvieron a su amo, y el Dragón se levantó del abismo más fuerte que nunca.', 'The defeated shadows returned to their master, and the Dragon rose from the abyss stronger than ever.', null, { on(C) { for (let i = 0; i < 5; i++) FX.shard(C, 30 + i * 6, 0, 40 + i * 10); C.sfx('dark'); } }),
        { d: 30, move: { dragon: { y: 0, sp: 2.4 } }, shake: 10, sfx: 'dark', cam: { x: 30, y: -30, z: 2.8 } },
        say('dragon', '¡Pastor, apóstol, obispo, evangelista! ¿Creéis que unos hombres de barro pueden contra mí?', 'Shepherd, apostle, bishop, evangelist! Do you think men of clay can stand against me?', { set: { dragon: { roar: true } }, shake: 6 }),
        say('david', '«La batalla es del Señor.»', '“The battle is the Lord’s.”', { set: { dragon: { roar: false } }, cam: { x: -46, y: -20, z: 3.4 } }),
        say('pablo', '«Si Dios es por nosotros, ¿quién contra nosotros?»', '“If God be for us, who can be against us?”'),
        say('nicolas', '«La luz en las tinieblas resplandece, y las tinieblas no prevalecieron contra ella.»', '“The light shines in the darkness, and the darkness has not overcome it.”'),
        say('teologo', '«Y ellos le han vencido por medio de la sangre del Cordero y de la palabra del testimonio de ellos.»', '“And they overcame him by the blood of the Lamb, and by the word of their testimony.”', { cam: { x: -60, y: -20, z: 3.4 } }),
        say('miguel', 'No te juzgaré con maldición. Sólo esto te digo: «¡El Señor te reprenda!»', 'I will not bring a railing accusation against you. Only this I say: “The Lord rebuke you!”', { set: { miguel: { mode: 'raise' } }, cam: { x: -10, y: -26, z: 3.4 } }),
        { d: 40, flash: 10, shake: 8, sfx: ['dark', 'trumpet'], set: { dragon: { roar: true, mode: 'arms' }, miguel: { mode: 'stance' } }, cam: { x: 6, y: -26, z: 2.7 } },
        { d: 30, fade: 'out' },
      ],
    }),
    guerra_out: (ch) => ({
      stage: 'guerra', music: 'celestial', cam: { x: 0, y: -30, z: 2.6 },
      actors: {
        dragon: { ch: 'dragon', x: 34, F: -1, mode: 'hit' },
        miguel: { ch: 'miguel', x: -10, F: 1, mode: 'raise' },
        david: { ch: 'david', x: -40, F: 1, mode: 'idle' },
        pablo: { ch: 'pablo', x: -52, F: 1, mode: 'idle' },
        nicolas: { ch: 'nicolas', x: -64, F: 1, mode: 'idle' },
        teologo: { ch: 'teologo', x: -76, F: 1, mode: 'idle' },
      },
      beats: [
        { d: 30, fade: 'in' },
        { d: 70, flash: 18, shake: 12, sfx: ['ko', 'dark'], move: { dragon: { x: 60, y: 200, sp: 0.8, spy: 3, keepF: true } }, set: { miguel: { poseFn: () => H.animAt('swingDown', 12, 6, 10, 20, {}) } } },
        cap('«Y fue lanzado fuera el gran dragón, la serpiente antigua… y sus ángeles fueron lanzados con él.»', '“And the great dragon was cast out, that old serpent… and his angels were cast out with him.”', ['Apocalipsis 12:9', 'Revelation 12:9'], { set: { miguel: { poseFn: null, mode: 'raise' }, dragon: { hidden: true } } }),
        cap('«Ahora ha venido la salvación, el poder y el reino de nuestro Dios, y la autoridad de su Cristo.»', '“Now is come salvation, and strength, and the kingdom of our God, and the power of his Christ.”', ['Apocalipsis 12:10', 'Revelation 12:10'], { set: { miguel: { mode: 'pray' }, david: { mode: 'pray' }, pablo: { mode: 'pray' }, nicolas: { mode: 'pray' }, teologo: { mode: 'pray' } }, sfx: 'harp', cam: { x: -30, y: -24, z: 3 } }),
        say('sombra', 'Ja… ja… ja… Esto no ha terminado, Miguel. Daré mi poder, mi trono y gran autoridad a la Bestia…', 'Ha… ha… ha… This is not over, Michael. I will give my power, my throne and great authority to the Beast…', { on(C) { C.tint(0.45); }, shake: 5, sfx: 'dark' }),
        say('miguel', 'Que venga. «El que persevere hasta el fin, éste será salvo.» Y al final… Él vendrá.', 'Let him come. “He who endures to the end shall be saved.” And in the end… He will come.', { on(C) { C.tint(0); }, set: { miguel: { mode: 'stance' } }, cam: { x: -10, y: -26, z: 3.2 } }),
        cap('«Porque como el relámpago que sale del oriente y se muestra hasta el occidente, así será también la venida del Hijo del Hombre.»', '“For as the lightning comes out of the east, and shines even unto the west; so shall also the coming of the Son of man be.”', ['Mateo 24:27', 'Matthew 24:27'], { set: { miguel: { mode: 'arms' }, david: { mode: 'arms' }, pablo: { mode: 'arms' }, nicolas: { mode: 'arms' }, teologo: { mode: 'arms' } }, sfx: 'trumpet', cam: { x: -20, y: -50, z: 2.4 }, on(C) {
          C.fxs((c, lt) => {
            const k = clamp(lt / 120, 0, 1), cx = H.W * 0.8, cy = 150;
            const g2 = c.createRadialGradient(cx, cy, 4, cx, cy, 520 * k + 10); g2.addColorStop(0, 'rgba(255,255,240,' + 0.95 * k + ')'); g2.addColorStop(0.3, 'rgba(255,236,170,' + 0.55 * k + ')'); g2.addColorStop(1, 'rgba(255,220,140,0)');
            c.fillStyle = g2; c.fillRect(0, 0, H.W, H.HT);
            c.globalAlpha = k; c.fillStyle = '#fffbe8'; c.fillRect(cx - 7, cy - 60, 14, 120); c.fillRect(cx - 40, cy - 30, 80, 12); c.globalAlpha = 1;
          });
        } }),
        { title: ['CONTINUARÁ…', 'TO BE CONTINUED…', null, ['«¡Maranatha! ¡Ven, Señor!» — Apocalipsis 22:20', '“Maranatha! Come, Lord!” — Revelation 22:20']], d: 260, sfx: 'harp' },
        { d: 50, fade: 'out' },
      ],
    }),
  };
  const S2 = H.PX.S;

  // =====================================================================
  // FLUJO: menú → escena → combate → escena → desbloqueo
  // =====================================================================
  function heroDev() {
    for (let j = 0; j < H.Input.pads.length; j++) { const p = H.Input.pads[j]; if (p && p.buttons.some((b) => b && b.pressed)) return 'pad' + j; }
    return 'kb1';
  }
  // run: { full, i, t0, retries, dev }
  // varias escenas seguidas (un guion puede devolver una lista)
  function playScenes(sc0, onDone, opts) {
    const list = [].concat(sc0);
    opts = Object.assign({}, opts, { chain: {} });
    const step = (k) => (k >= list.length || opts.chain.skip ? onDone() : H.go(Cine(list[k], () => step(k + 1), opts)));
    step(0);
  }
  // el primer capítulo de cada parte (salvo la primera) va precedido de su interludio
  const interludeOf = (i) => { const ch = CH[i]; return ch.part > 1 && partIdx(ch.part)[0] === i ? PARTS[ch.part - 1].pro : null; };
  function playChapter(run) {
    const ch = CH[run.i], pre = interludeOf(run.i);
    const withPre = pre && (run.full || !isDone(run.i)) && !run.preDone;
    run.preDone = true;
    const sc = withPre ? [SCRIPTS[pre]()].concat(SCRIPTS[ch.id + '_in'](ch)) : SCRIPTS[ch.id + '_in'](ch);
    playScenes(sc, () => fight(run), { timer: run.full ? run.t0 : 0 });
  }
  function fight(run) {
    const ch = CH[run.i];
    const stage = stageOf(ch.stage);
    const players = [{ def: defOf(ch.hero), app: appOf(ch.hero), dev: run.dev || 'kb1', team: 0, stocks: ch.climb ? 3 : 2, x: ch.climb ? 0 : -46 }];
    for (const a of ch.allies) players.push({ def: defOf(a.id), app: appOf(a.id), cpu: a.lvl, team: 0, stocks: a.stocks || 2, joinAt: a.joinAt, joinText: a.text ? L(a.text[0], a.text[1]) : null, x: -22 });
    for (const o of ch.foes) { const vd = defOf(o.id); players.push({ def: vd, app: o.app ? Object.assign({}, vd.app, o.app) : vd.app, cpu: o.lvl, team: 1, stocks: o.stocks, label: H.T(vd.short || vd.name), dmgMul: o.dmgMul, kbTake: o.kbTake, x: o.x !== undefined ? o.x : 46 }); }
    players.forEach((p, i) => { p.port = i; });
    const M = new H.Match({
      stage, players, stocks: 2, ultraMode: ch.climb ? 'off' : H.settings.ultraMode, items: 'off',
      onEnd: (res) => done(res),
      onQuit: () => H.go(Menu()),
      onRestart: () => { run.retries++; fight(run); },
    });
    H.curMatch = M;
    const cv = cvs();
    H.go({ M, update() { if (mouse.clicked && M.paused) { M.clickPause(mouse.x, mouse.y); mouse.clicked = false; } M.update(); }, render(c) { M.render(c); overlay(c, M, ch, run); cv.style.cursor = M.paused ? 'default' : 'none'; } });
    function done(res) {
      const won = ch.climb ? !!M.goal : !!(res.winner && res.winner.team === 0 && res.winner.stocks > 0);
      if (!won) return H.go(Retry(run));
      const first = !isDone(run.i);
      SAVE.done[ch.id] = true; save();
      playScenes(SCRIPTS[ch.id + '_out'](ch), () => H.go(Unlock(run, first)), { timer: run.full ? run.t0 : 0 });
    }
  }
  // lo que se dibuja encima del combate: cronómetro, refuerzos que vienen, altura de la escalada
  function overlay(c, M, ch, run) {
    c.textAlign = 'center';
    if (run.full) { c.font = '18px ' + H.FONT; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillText('⏱ ' + fmt(performance.now() - run.t0), H.W / 2, 26); }
    if (M.paused) return;
    if (M.pending && M.pending.length && M.phase === 'play') {
      const q = M.pending[0], left = Math.max(0, Math.ceil((q.at - M.phaseT) / 60));
      const s = ch.hud === 'days' ? L('Día ', 'Day ') + Math.min(21, Math.floor(M.phaseT / 60) + 1) + L(' de 21', ' of 21') : L('Refuerzos en ', 'Reinforcements in ') + left + ' s';
      c.save(); c.translate(H.W / 2, 62); c.rotate(-0.03);
      c.fillStyle = H.P5.BLK; H.P5.para(c, -150, -24, 300, 36, 10); c.fill();
      c.fillStyle = H.P5.RED; c.fillRect(-150, 10, 300 * (1 - left / Math.ceil(q.at / 60)), 4);
      c.font = '22px ' + H.FONT; c.fillStyle = '#fff'; c.fillText(s, 0, 2);
      c.restore();
    }
    if (ch.climb && H.CLIMB) {
      const CLb = H.CLIMB, top = -stageOf(ch.stage).climb.top, f = M.fighters[0];
      const x = H.W - 46, y0 = 110, hgt = H.HT - 260;
      c.fillStyle = 'rgba(10,4,6,.7)'; c.fillRect(x - 10, y0 - 10, 20, hgt + 20);
      const yy = (v) => y0 + hgt * (1 - clamp(-v / top, 0, 1));
      c.fillStyle = 'rgba(60,140,170,.85)'; c.fillRect(x - 7, yy(CLb.water), 14, y0 + hgt - yy(CLb.water));
      c.fillStyle = '#fff4c0'; c.fillRect(x - 9, y0 - 4, 18, 4);
      if (f) { c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(x, yy(Math.min(0, f.y)), 7, 0, TAU); c.fill(); c.strokeStyle = '#2a1a10'; c.lineWidth = 2; c.stroke(); }
      c.font = '15px ' + H.FONT; c.fillStyle = '#fff'; c.fillText(L('BOCA', 'MOUTH'), x, y0 - 12);
      if (M.phase === 'intro' || (M.phase === 'play' && M.phaseT < 150)) { c.font = '30px ' + H.FONT; c.fillStyle = '#fff4c0'; c.fillText(L('¡SUBE ANTES DE QUE TE ALCANCE EL AGUA!', 'CLIMB BEFORE THE WATER REACHES YOU!'), H.W / 2, 120); }
    }
  }
  function afterChapter(run) {
    if (run.full && run.k < run.list.length - 1) { run.k++; run.i = run.list[run.k]; run.preDone = false; playChapter(run); }
    else if (run.full) H.go(Final(run));
    else H.go(Menu());
  }

  // ---------- reintentar ----------
  function Retry(run) {
    let sel = 0, t = 0;
    const opts = [L('Levantarse', 'Rise again'), L('Ver la escena otra vez', 'Watch the scene again'), L('Salir', 'Quit')];
    const pick = (i) => {
      H.Audio.sfx('select');
      if (i === 0) { run.retries++; fight(run); }
      else if (i === 1) { run.retries++; playChapter(run); }
      else H.go(Menu());
    };
    H.Audio.music('demon');
    return {
      update() { t++; const n = H.Input.nav(); if (n.up || n.left) { sel = (sel + 2) % 3; H.Audio.sfx('menu'); } if (n.down || n.right) { sel = (sel + 1) % 3; H.Audio.sfx('menu'); } if (n.ok && t > 20) pick(sel); },
      render(c) {
        hov = false;
        H.P5.bg(c, t, 'black');
        const ch = CH[run.i];
        if (ch.foe) H.P5.drawCut(c, VIL[ch.foe].app, 980, 640, 24, { below: 6, bust: ch.foe });
        else H.P5.drawCut(c, appOf(ch.hero), 980, 640, 24, { below: 6, bust: ch.hero });
        H.P5.ransom(c, L('¿TE LEVANTAS?', 'WILL YOU RISE?'), 470, 200, 64, { align: 'center' });
        H.P5.note(c, L('«Siete veces cae el justo, y vuelve a levantarse» — Proverbios 24:16', '“The righteous falls seven times and rises again” — Proverbs 24:16'), 470, 250, 22, '#f0dcd0', 'center', 760);
        opts.forEach((o, i) => { if (btn(c, o, 250, 310 + i * 78, 440, 60, sel === i, { size: 26 })) pick(i); if (hit(250, 310 + i * 78, 440, 60) && mouse.moved) sel = i; });
        H.txt(c, L('Dificultad: nivel ', 'Difficulty: level ') + ch.lvl + '   ·   ' + L('Reintentos: ', 'Retries: ') + run.retries, 30, H.HT - 24, 16, 'rgba(255,255,255,.7)', 'left');
        cvs().style.cursor = hov ? 'pointer' : 'default';
      },
    };
  }

  // ---------- nuevo luchador ----------
  function Unlock(run, first) {
    let t = 0;
    const ch = CH[run.i], d = defOf(ch.hero), d2 = ch.unlock[1] ? defOf(ch.unlock[1]) : null;
    const st = stageOf(ch.stage);
    if (first) { H.Audio.stopMusic(); H.Audio.sfx('win'); setTimeout(() => H.Audio.music('win'), 1500); }
    return {
      update() { t++; const n = H.Input.nav(); if (t > 50 && (n.ok || mouse.clicked)) { mouse.clicked = false; H.Audio.sfx('select'); afterChapter(run); } },
      render(c) {
        H.P5.bg(c, t, 'red');
        const k = clamp(t / 24, 0, 1);
        c.save(); c.translate(H.W / 2 + 150, 0);
        c.fillStyle = H.P5.BLK; H.P5.para(c, -150 + (1 - k) * 600, 70, 560, 600, 70); c.fill();
        c.save(); H.P5.para(c, -138 + (1 - k) * 600, 82, 536, 576, 68); c.clip();
        H.P5.cardBg(c, -240 + (1 - k) * 600, 70, 760, 600);
        if (d2) { H.P5.drawCut(c, d2.app, 300 + (1 - k) * 600, 680, 22, { below: 6, bust: d2.id }); H.P5.drawCut(c, d.app, 60 + (1 - k) * 600, 690, 26, { below: 6, bust: ch.hero }); }
        else H.P5.drawCut(c, d.app, 130 + (1 - k) * 600, 680, 30, { below: 6, bust: ch.hero });
        c.restore(); c.restore();
        c.save(); c.translate(60, 170); c.rotate(-0.05);
        c.fillStyle = H.P5.BLK; H.P5.para(c, -20, -70, 640, 100, 16); c.fill();
        H.P5.ransom(c, first ? (d2 ? L('¡NUEVOS LUCHADORES!', 'NEW CHALLENGERS!') : L('¡NUEVO LUCHADOR!', 'NEW CHALLENGER!')) : L('¡CAPÍTULO SUPERADO!', 'CHAPTER CLEARED!'), 10, 4, d2 ? 46 : 52, { seed: 7 });
        c.restore();
        H.txt(c, H.T(d.name).toUpperCase() + (d2 ? ' + ' + H.T(d2.short || d2.name).toUpperCase() : ''), 70, 270, d2 ? 34 : 46, '#fff', 'left');
        H.txt(c, d2 ? L('se unen a la batalla', 'join the battle') : L('se une a la batalla', 'joins the battle'), 70, 316, 28, '#ffd8c8', 'left');
        if (first) {
          H.P5.note(c, d2 ? L('Ya puedes usarlos en Combate, Clásico y Entrenamiento.', 'You can now use them in Versus, Classic and Training.') : L('Ya puedes usarlo en Combate, Clásico y Entrenamiento.', 'You can now use him in Versus, Classic and Training.'), 70, 370, 22, '#fff', 'left', 560);
          if (st.story && !st.storyOnly) H.P5.note(c, L('Escenario desbloqueado: ', 'Stage unlocked: ') + H.T(st.name), 70, 404, 22, '#ffe08a', 'left', 560);
        }
        if (run.full) H.txt(c, '⏱ ' + fmt(performance.now() - run.t0), 70, 470, 24, '#fff', 'left');
        if (t > 50) { c.globalAlpha = 0.6 + Math.sin(t * 0.1) * 0.4; H.txt(c, L('Enter / clic: continuar', 'Enter / click: continue'), 70, H.HT - 40, 18, '#fff', 'left'); c.globalAlpha = 1; }
      },
    };
  }

  // ---------- final de la historia completa ----------
  function Final(run) {
    let t = 0;
    const ms = performance.now() - run.t0, pk = 'all' + CH.length;
    SAVE.bestP = SAVE.bestP || {};
    const best = !SAVE.bestP[pk] || ms < SAVE.bestP[pk];
    if (best) SAVE.bestP[pk] = Math.round(ms);
    const heroes = run.list.map((i) => CH[i].hero);
    SAVE.clears = (SAVE.clears || 0) + 1; save();
    H.Audio.music('win');
    return {
      update() { t++; const n = H.Input.nav(); if (t > 90 && (n.ok || mouse.clicked)) { mouse.clicked = false; H.go(Menu()); } },
      render(c) {
        H.P5.bg(c, t, 'white');
        const g2 = c.createRadialGradient(H.W / 2, 200, 10, H.W / 2, 200, 520); g2.addColorStop(0, 'rgba(255,255,255,.95)'); g2.addColorStop(1, 'rgba(255,240,200,0)');
        c.fillStyle = g2; c.fillRect(0, 0, H.W, H.HT);
        const n = heroes.length, gap = Math.min(190, 1100 / n);
        heroes.forEach((id, i) => H.P5.drawCut(c, appOf(id), H.W / 2 + (i - (n - 1) / 2) * gap, n > 6 ? 700 - (i % 2) * 70 : 690, n > 6 ? 13 : n > 5 ? 15 : 17, { below: 6, bust: id }));
        H.P5.ransom(c, L('LA NUBE DE TESTIGOS', 'THE CLOUD OF WITNESSES'), H.W / 2, 110, 54, { align: 'center' });
        H.P5.note(c, L('«Corramos con paciencia la carrera que tenemos por delante» — Hebreos 12:1', '“Let us run with patience the race that is set before us” — Hebrews 12:1'), H.W / 2, 158, 24, '#4a2a10', 'center');
        H.txt(c, L('Tiempo: ', 'Time: ') + fmt(ms) + (best ? L('   ¡NUEVO RÉCORD!', '   NEW RECORD!') : ''), H.W / 2, 230, 34, best ? '#e3001b' : '#2a1a10', 'center');
        H.txt(c, L('Reintentos: ', 'Retries: ') + run.retries + '   ·   ' + L('Mejor tiempo: ', 'Best time: ') + fmt(SAVE.bestP[pk]), H.W / 2, 272, 22, '#2a1a10', 'center');
        if (t > 90) { c.globalAlpha = 0.6 + Math.sin(t * 0.1) * 0.4; H.txt(c, L('Enter / clic: continuar', 'Enter / click: continue'), H.W - 30, 40, 16, '#2a1a10', 'right'); c.globalAlpha = 1; }
      },
    };
  }

  // ---------- menú de la historia ----------
  // Una sola línea de tiempo: todos los capítulos en orden (con el interludio entre partes), con desplazamiento.
  function Menu() {
    let t = 0;
    // entradas de la rejilla: capítulos y escenas de interludio, en orden
    const E = [];
    CH.forEach((ch, i) => { const pre = interludeOf(i); if (pre) E.push({ scene: pre, part: ch.part, before: i }); E.push({ ci: i }); });
    const N = E.length + 2; // 0: toda la historia · 1: prólogo · 2..: rejilla
    const okE = (e) => (e.scene ? e.before === 0 || isDone(e.before - 1) || H.settings.unlockAll : avail(e.ci) || H.settings.unlockAll);
    const ok = (i) => (i < 2 ? true : okE(E[i - 2]));
    let sel = SAVE.lastSel || 0;
    if (sel >= N) sel = 0;
    // al entrar, situarse en el siguiente capítulo por jugar
    if (!SAVE.lastSel && Object.keys(SAVE.done).length) { const nx = E.findIndex((e) => e.ci !== undefined && !isDone(e.ci)); if (nx >= 0) sel = nx + 2; }
    const COLS = 3, GX = 430, GY = 92, CW = 262, CHh = 290, RH = 300, VIEW0 = 80, VIEW1 = H.HT - 12;
    const rows = Math.ceil(E.length / COLS), maxScroll = Math.max(0, GY + rows * RH - 10 - VIEW1);
    let scroll = 0, scrollT = 0;
    const keepVisible = () => { if (sel < 2) return; const r = Math.floor((sel - 2) / COLS), top = GY + r * RH, bot = top + CHh; if (top - scrollT < VIEW0 + 12) scrollT = top - VIEW0 - 12; if (bot - scrollT > VIEW1 - 10) scrollT = bot - VIEW1 + 10; scrollT = clamp(scrollT, 0, maxScroll); };
    keepVisible(); scroll = scrollT;
    const start = (i) => {
      if (!ok(i)) { H.Audio.sfx('back'); return; }
      H.Audio.sfx('go');
      SAVE.lastSel = i; save();
      const dev = heroDev(), list = CH.map((c, k) => k);
      if (i === 0) {
        const run = { full: true, list, k: 0, i: 0, t0: performance.now(), retries: 0, dev };
        H.go(Cine(SCRIPTS[PARTS[0].pro](), () => playChapter(run), { timer: run.t0 }));
      } else if (i === 1) H.go(Cine(SCRIPTS[PARTS[0].pro](), () => H.go(Menu())));
      else {
        const e = E[i - 2];
        if (e.scene) playScenes(SCRIPTS[e.scene](), () => H.go(Menu()));
        else playChapter({ full: false, list, k: e.ci, i: e.ci, t0: performance.now(), retries: 0, dev, preDone: false });
      }
    };
    const cardRect = (i) => {
      if (i === 0) return [40, 128, 360, 140];
      if (i === 1) return [40, 288, 360, 140];
      const k = i - 2, col = k % COLS, row = Math.floor(k / COLS);
      return [GX + col * 280, GY + row * RH - Math.round(scroll), CW, CHh];
    };
    return {
      enter() { H.Audio.music('title'); },
      update() {
        t++;
        const n = H.Input.nav();
        const mv = (to) => { to = clamp(to, 0, N - 1); if (to !== sel) { sel = to; H.Audio.sfx('menu'); keepVisible(); } };
        const g = sel - 2, col = g % COLS;
        if (n.right) mv(sel < 2 ? 2 + Math.max(0, Math.floor((scroll + 120) / RH)) * COLS : col === COLS - 1 ? sel : sel + 1);
        if (n.left) { if (sel >= 2 && col === 0) mv(Math.floor(g / COLS) * RH - scroll > 200 ? 1 : 0); else if (sel >= 2) mv(sel - 1); }
        if (n.up) mv(sel === 1 ? 0 : sel >= 2 + COLS ? sel - COLS : sel);
        if (n.down) mv(sel === 0 ? 1 : sel >= 2 ? Math.min(N - 1, sel + COLS) : sel);
        if (n.ok && t > 10) start(sel);
        if (n.back) { H.Audio.sfx('back'); H.go(sc().Title()); }
        // rueda y arrastre con el dedo
        if (mouse.wheel) { scrollT = clamp(scrollT + mouse.wheel * 0.8, 0, maxScroll); mouse.wheel = 0; }
        if (mouse.drag) { scrollT = clamp(scrollT - mouse.drag, 0, maxScroll); scroll = scrollT; if (Math.abs(mouse.drag) > 2) this.dragged = true; mouse.drag = 0; }
        if (!mouse.down) this.dragged = false;
        scroll += (scrollT - scroll) * 0.25; if (Math.abs(scrollT - scroll) < 0.5) scroll = scrollT;
      },
      render(c) {
        hov = false;
        const P5 = H.P5, sel0 = sel;
        P5.bg(c, t, 'black');
        const drawCard = (i) => {
          const [x, y, w, h] = cardRect(i), on = i === sel, can = ok(i);
          if (y + h < VIEW0 - 20 || y > H.HT) return;
          const vis = i < 2 || (y >= VIEW0 - 4 && y + h <= VIEW1 + 4) || (mouse.y > VIEW0 && hit(x, y, w, h));
          if (hit(x, y, w, h) && mouse.moved && !mouse.touch && vis) sel = i;
          c.save();
          if (on) { c.translate(x + w / 2, y + h / 2); c.scale(1.04, 1.04); c.rotate(-0.02); c.translate(-x - w / 2, -y - h / 2); }
          c.fillStyle = on ? '#fff' : P5.BLK; P5.para(c, x - 5, y - 5, w + 10, h + 10, 12); c.fill();
          c.save(); P5.para(c, x, y, w, h, 12); c.clip();
          const e = i >= 2 ? E[i - 2] : null;
          if (i === 0) {
            P5.cardBg(c, x - 12, y, w + 24, h, on ? P5.RED : '#8a000f');
            P5.ransom(c, L('TODA LA HISTORIA', 'FULL STORY'), x + 24, y + 58, 30, { seed: 3 });
            H.txt(c, L('Prólogo + ', 'Prologue + ') + CH.length + L(' capítulos, contrarreloj', ' chapters, timed'), x + 26, y + 92, 17, '#ffe0d0', 'left');
            const bp = SAVE.bestP && SAVE.bestP['all' + CH.length];
            H.txt(c, L('Mejor tiempo: ', 'Best time: ') + (bp ? fmt(bp) : '—'), x + 26, y + 120, 19, '#fff', 'left');
          } else if (i === 1 || e.scene) {
            const PP = i === 1 ? PARTS[0] : PARTS[e.part - 1];
            P5.cardBg(c, x - 12, y, w + 24, h, on ? P5.RED : '#2a0010');
            if (i === 1) {
              H.P5.drawCut(c, appOf(PP.proBust), x + w - 46, y + h + 8, 7, { below: 6, bust: PP.proBust });
              P5.ransom(c, L('PRÓLOGO', 'PROLOGUE'), x + 24, y + 58, 32, { seed: 9 });
              c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(x + 18, y + 76, 270, 26);
              H.txt(c, H.T(PP.proTitle), x + 26, y + 94, 17, '#ffe0d0', 'left');
            } else {
              P5.drawCut(c, appOf('miguel'), x + w * 0.3, y + 220, 9, { below: 6, bust: 'miguel', silhouette: !can });
              P5.drawCut(c, appOf(PP.proBust), x + w * 0.72, y + 220, 9, { below: 6, bust: PP.proBust, silhouette: !can });
              c.fillStyle = on ? '#fff' : P5.BLK; c.fillRect(x - 12, y + h - 66, w + 24, 66);
              c.font = '15px ' + H.FONT; c.textAlign = 'left'; c.fillStyle = on ? P5.RED : '#ff8a8a';
              c.fillText(L('ESCENA · INTERLUDIO', 'SCENE · INTERLUDE'), x + 10, y + h - 44, w - 20);
              c.font = '22px ' + H.FONT; c.fillStyle = on ? P5.BLK : '#fff';
              c.fillText(can ? H.T(PP.proTitle).split('·')[0].trim().toUpperCase() : '???', x + 10, y + h - 16, w - 20);
              H.txt(c, '▶', x + 26, y + 34, 26, '#fff4c0', 'center');
            }
          } else {
            const ci = e.ci, ch = CH[ci];
            const st = stageOf(ch.stage);
            c.drawImage(H.StageR.preview(st), x - 40, y - 10, w + 80, (w + 80) * 9 / 16);
            c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x - 12, y, w + 24, h);
            const sil = !can;
            if (ch.climb) {
              P5.drawCut(c, appOf(ch.hero), x + w / 2, y + 220, 10, { below: 6, bust: ch.hero, silhouette: sil });
              if (!sil) H.txt(c, '⇧', x + w - 34, y + 120, 40, '#fff4c0', 'center');
            } else {
              const heroes = [ch.hero].concat(ch.allies.map((a2) => a2.id));
              heroes.forEach((id, k) => P5.drawCut(c, appOf(id), x + w * (heroes.length > 1 ? 0.2 + k * 0.17 : 0.28), y + 220 - k * 10, heroes.length > 1 ? 8 - k : 9, { below: 6, bust: id, silhouette: sil }));
              const fids = ch.foes.map((o) => o.id), fa = ch.foes.map((o) => (o.app ? Object.assign({}, defOf(o.id).app, o.app) : defOf(o.id).app));
              fids.forEach((id, k) => P5.drawCut(c, fa[k], x + w * (fids.length > 1 ? 0.84 - k * 0.15 : 0.74), y + 220 - (fids.length > 1 ? k * 8 : 0), fids.length > 1 ? 8 - k * 0.6 : 9, { below: 6, bust: id, silhouette: sil }));
              H.txt(c, sil ? '?' : 'VS', x + w / 2, y + 150, sil ? 40 : 30, '#fff', 'center');
            }
            c.fillStyle = on ? '#fff' : P5.BLK; c.fillRect(x - 12, y + h - 66, w + 24, 66);
            c.font = '15px ' + H.FONT; c.textAlign = 'left'; c.fillStyle = on ? P5.RED : '#ff8a8a';
            c.fillText((L('CAPÍTULO ', 'CHAPTER ') + ch.n + '  ·  ' + H.T(ch.ref)).toUpperCase(), x + 10, y + h - 44, w - 20);
            c.font = '22px ' + H.FONT; c.fillStyle = on ? P5.BLK : '#fff';
            c.fillText(can ? H.T(ch.title).toUpperCase() : '???', x + 10, y + h - 16, w - 20);
            for (let s2 = 0; s2 < 5; s2++) P5.star(c, x + 18 + s2 * 20, y + 20, 8, s2 < Math.ceil(ch.lvl / 2) ? '#ffd23a' : 'rgba(255,255,255,.3)');
            if (isDone(ci)) { c.save(); c.translate(x + w - 46, y + 24); c.rotate(0.12); c.fillStyle = '#1a8a3a'; c.fillRect(-34, -14, 68, 26); c.font = '15px ' + H.FONT; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('✓ ' + L('HECHO', 'DONE'), 0, 5); c.restore(); }
          }
          c.restore();
          if (!can) { c.fillStyle = 'rgba(0,0,0,.45)'; P5.para(c, x, y, w, h, 12); c.fill(); H.txt(c, '🔒', x + w / 2, y + h / 2 - 20, 34, '#fff', 'center'); }
          c.restore();
          const inView = i < 2 || mouse.y > VIEW0;
          if (mouse.clicked && hit(x, y, w, h) && inView && !this.dragged) {
            mouse.clicked = false;
            // con el dedo: el primer toque selecciona, el segundo entra
            if (mouse.touch && sel0 !== i) { sel = i; H.Audio.sfx('menu'); keepVisible(); } else { sel = i; start(i); }
          }
          if (hit(x, y, w, h) && inView) hov = true;
        };
        // rejilla (recortada bajo la cabecera)
        c.save(); c.beginPath(); c.rect(GX - 40, VIEW0, H.W - GX + 40, H.HT - VIEW0); c.clip();
        for (let i = 2; i < N; i++) drawCard(i);
        c.restore();
        // barra de desplazamiento
        if (maxScroll > 0) {
          const bx = H.W - 14, by = VIEW0 + 10, bh = H.HT - VIEW0 - 30, k = (VIEW1 - VIEW0) / (VIEW1 - VIEW0 + maxScroll);
          c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(bx, by, 6, bh);
          c.fillStyle = '#e3001b'; c.fillRect(bx, by + (bh - bh * k) * (scroll / maxScroll), 6, bh * k);
          if (scroll < maxScroll - 4) { c.globalAlpha = 0.6 + Math.sin(t * 0.12) * 0.4; H.txt(c, '▼', H.W - 60, H.HT - 18, 26, '#fff', 'center'); c.globalAlpha = 1; }
        }
        // cabecera encima de la rejilla
        c.fillStyle = 'rgba(10,6,8,.92)'; c.fillRect(0, 0, H.W, VIEW0);
        P5.header(c, L('HISTORIA', 'STORY'), 40, 52, 36);
        H.P5.note(c, L('«Teniendo en derredor nuestro tan grande nube de testigos…» — Hebreos 12:1', '“Seeing we are compassed about with so great a cloud of witnesses…” — Hebrews 12:1'), 330, 46, 20, '#f0dcd0', 'left', 640);
        if (btn(c, '◀ ' + L('Atrás', 'Back'), H.W - 170, 16, 140, 40, false, { size: 18 })) { H.Audio.sfx('back'); H.go(sc().Title()); return; }
        for (let i = 0; i < 2; i++) drawCard(i);
        // ayuda
        const e = sel >= 2 ? E[sel - 2] : null, ch = e && e.ci !== undefined ? CH[e.ci] : null;
        let info;
        if (sel === 0) info = L('Juega toda la historia seguida con cronómetro. ¡Las escenas se pueden saltar con Esc!', 'Play the whole story in one go, timed. Scenes can be skipped with Esc!');
        else if (sel === 1) info = L('Cómo empezó todo: Miguel arroja al Dragón del cielo.', 'How it all began: Michael casts the Dragon out of heaven.');
        else if (!ok(sel)) info = L('Termina el capítulo anterior para abrir este.', 'Finish the previous chapter to open this one.');
        else if (e.scene) info = L('El Dragón da su poder a los reyes de la tierra. (Se ve sola antes del capítulo siguiente.)', 'The Dragon gives his power to the kings of the earth. (It plays by itself before the next chapter.)');
        else if (ch.climb) info = H.T(ch.hint) + L('  Gana para desbloquear a ', '  Win to unlock ') + H.T(defOf(ch.hero).name) + '.';
        else {
          const un = ch.unlock.map((id) => H.T(defOf(id).short || defOf(id).name)).join(L(' y ', ' and '));
          info = L('Juegas con ', 'You play as ') + H.T(defOf(ch.hero).name) + L('. CPU nivel ', '. CPU level ') + ch.lvl + '. ' + (ch.hint ? H.T(ch.hint) + ' ' : '') + L('Gana para desbloquear a ', 'Win to unlock ') + un + '.';
        }
        c.font = 'italic 19px "EB Garamond", Georgia, serif'; wrap(c, info, 370).slice(0, 6).forEach((ln, i) => H.P5.note(c, ln, 40, 476 + i * 23, 19, '#fff', 'left', 370));
        H.P5.note(c, L('Capítulos nuevos: ¡pronto más santos y más batallas!', 'New chapters: more saints and battles coming soon!'), 40, 640, 16, '#e8c8b8', 'left', 370);
        cvs().style.cursor = hov ? 'pointer' : 'default';
      },
    };
  }

  H.Story = {
    Menu, Cine, SCRIPTS, CH, SAVE, playScenes,
    isLocked(id) { if (H.settings.unlockAll) return false; const i = LOCKS[id]; return i !== undefined && !isDone(i); },
    lockChapter(id) { const i = LOCKS[id]; return i === undefined ? 0 : i + 1; },
    stageLocked(st) { if (H.settings.unlockAll) return false; const i = STAGE_CH[st.id]; return i !== undefined && !isDone(i); },
    reset() { SAVE.done = {}; SAVE.best = null; SAVE.bestP = {}; SAVE.lastSel = 0; save(); },
  };
  // herramientas para los guiones de story2.js
  H.Story.KIT = { say, cap, FX, miguelDown, chapterTitle, scatterShards, POSE, S2, P };
})();
