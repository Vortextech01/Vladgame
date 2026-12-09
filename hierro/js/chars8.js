// Super Bible Bros — personajes VIII: evangelistas y apóstoles, cada uno con un arquetipo propio
// y golpes normales hechos a mano:
// San Marcos (ligero y veloz; contraataque que deja la sábana y medidor del León),
// San Lucas (pintor de iconos: pintura que se gasta y se recarga, rivales pintados reciben más daño),
// San Felipe (disparo cargable, misiles que persiguen, giro que sube, incensario que impulsa) y
// San Judas Tadeo (escudo que para proyectiles de frente, arco, estrella que regresa, giro y bomba a distancia).
(function () {
  'use strict';
  const hb = H.hb, P = H.pose, TAU = Math.PI * 2, clamp = H.clamp, lerp = H.lerp, sign = H.sign;
  const CH = H.CHARS;
  const shoot = H.shoot, countProj = H.countProj, hand = H.handPos, holdCharge = H.holdCharge, ground = H.groundBelow;
  const MI = (H.MOVEINFO = H.MOVEINFO || {});
  const { glow, strike, strikeF, foes, nearest, stickDir, gatherUltra, sfx } = H.K7;
  const bar = (g, f, k, col, y0) => {
    const y = f.y + (y0 || 2.4);
    g.fillStyle = 'rgba(10,0,6,.75)'; g.fillRect(f.x - 4.3, y - 0.3, 8.6, 1.6);
    g.fillStyle = col; g.fillRect(f.x - 4, y, 8 * clamp(k, 0, 1), 1);
  };

  // =====================================================================
  // SAN MARCOS — el Evangelio de la acción: «inmediatamente» (εὐθύς) aparece en él más de
  // cuarenta veces. Muy ligero y veloz: si un golpe normal conecta, puede cancelarlo al instante
  // en un especial. Dardos de su cálamo, la piara de Gerasa que se despeña (Mc 5:13), una
  // carrera recta («enderezad sus sendas», Mc 1:3) y la sábana que dejó al huir (Mc 14:52).
  // =====================================================================
  function drawPig(c, x, y, F, t) {
    c.save(); c.translate(x, y); c.scale(F, 1);
    const st = Math.sin(t * 0.8) * 0.7, OUTL = '#3a1a1a';
    c.strokeStyle = OUTL; c.lineWidth = 0.35; c.lineJoin = 'round';
    c.fillStyle = '#d88a8a';
    for (const [lx, k] of [[-2.2, 0], [-1, 1], [1.2, 1], [2.3, 0]]) { const s2 = k ? st : -st; c.beginPath(); c.rect(lx + s2 * 0.4, -1.6, 0.8, 1.6); c.fill(); c.stroke(); }
    c.fillStyle = '#f0a8a8';
    c.beginPath(); c.ellipse(0, -2.6, 3.4, 1.9, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(3.2, -3.0, 1.5, 1.3, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#e08888'; c.beginPath(); c.ellipse(4.4, -2.8, 0.6, 0.55, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(2.6, -4.0); c.lineTo(2.9, -5.0); c.lineTo(3.5, -4.1); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = OUTL; c.fillRect(3.5, -3.5, 0.4, 0.4);
    c.strokeStyle = '#d88a8a'; c.lineWidth = 0.35; c.beginPath(); c.moveTo(-3.3, -3); c.quadraticCurveTo(-4.3, -4.2, -3.7, -4.4); c.stroke();
    c.restore();
  }
  const MARCOS_NORMALS = {
      jab1: { anim: 'swingF', T: 13, wpn: 'dagger', hits: [hb(2, 3, 'wT', 0, 0, 2.6, 2, 30, 8, 18)], next: ['jab2', 4], sfx: 'swing' },
      jab2: { anim: 'backhand', T: 14, wpn: 'dagger', hits: [hb(2, 3, 'wT', 0, 0, 2.6, 2, 30, 8, 18)], next: ['jab3', 4], sfx: 'swing' },
      jab3: { anim: 'kickF', T: 26, hits: [hb(4, 6, 'fF', 0.4, 0, 3.1, 4, 361, 42, 104)], sfx: 'swing' },
      // estocada y patada
      ftilt: { anim: 'thrust', T: 26, wpn: 'dagger', hits: [hb(4, 5, 'wT', 0, 0, 2.8, 3, 40, 8, 20), hb(10, 12, 'fF', 0.6, 0, 3.2, 6, 361, 30, 94, { g: 1 })], sfx: 'swing' },
      utilt: { anim: 'swingUp', T: 22, wpn: 'dagger', hits: [hb(4, 9, 'wT', 0, 0, 3.2, 6, 92, 34, 108)], sfx: 'swing' },
      // barrida que se desliza
      dtilt: { anim: 'lowKick', T: 26, hits: [hb(3, 10, 'fF', 0.5, 0, 3, 6, 75, 44, 58)], vel: [[2, 10, 2.0, null]], keepVel: true, crouchEnd: true, sfx: 'swing' },
      dashatk: { anim: 'dashAtk', T: 32, wpn: 'dagger', hits: [hb(5, 9, 'wT', 0, 0, 3.2, 8, 50, 50, 72)], vel: [[1, 12, 2.4, null]], keepVel: true, slideK: 0.5, sfx: 'swing' },
      fsmash: { anim: 'kickF', T: 46, charge: 10, hits: [hb(13, 15, 'fF', 0.6, 0, 3.4, 15, 361, 32, 100, { fx: 'big' }), hb(13, 15, 'kF', 0, 0, 2.6, 12, 361, 30, 96)], sfx: 'swingH' },
      usmash: { anim: 'swingUp', T: 44, charge: 7, wpn: 'dagger', hits: [hb(9, 14, 'wT', 0, -0.5, 3.6, 14, 88, 34, 100, { fx: 'dark' })], sfx: 'swingH' },
      dsmash: { anim: 'splits', T: 42, charge: 4, hits: [hb(7, 9, 'fF', 0.4, 0, 3.2, 12, 30, 30, 96, { fx: 'big' }), hb(7, 9, 'fB', -0.4, 0, 3.2, 12, 30, 30, 96, { g: 1 })], sfx: 'swingH' },
      nair: { anim: 'spin', air: true, T: 30, landLag: 6, wpn: 'dagger', hits: [hb(4, 7, 'wT', 0, 0, 3.2, 8, 361, 22, 96), hb(8, 14, 'wT', 0, 0, 2.8, 5, 361, 12, 90)], sfx: 'swing' },
      fair: { anim: 'swingF', air: true, T: 28, landLag: 8, wpn: 'dagger', hits: [hb(4, 6, 'wT', 0, 0, 3, 4, 70, 14, 14), hb(9, 11, 'wT', 0, 0, 3.2, 7, 361, 30, 96, { g: 1 })], sfx: 'swing' },
      bair: { anim: 'kickB', air: true, T: 30, landLag: 9, hits: [hb(6, 9, 'fB', -0.4, 0, 3.2, 11, 361, 22, 104)], sfx: 'swing' },
      uair: { anim: 'uairW', air: true, T: 26, landLag: 6, wpn: 'dagger', hits: [hb(4, 9, 'wT', 0, 0, 3.2, 7, 82, 30, 114)], sfx: 'swing' },
      dair: { anim: 'stomp', air: true, T: 34, landLag: 12, hits: [hb(8, 12, 'fF', 0, 0.5, 3.3, 10, 280, 26, 88, { fx: 'big' }), hb(13, 18, 'fF', 0, 0.5, 2.6, 6, 361, 14, 80)], sfx: 'swingH' },
    };
  CH.marcos = {
    id: 'marcos',
    name: ['San Marcos Evangelista', 'Saint Mark the Evangelist'],
    short: ['Marcos', 'Mark'],
    title: ['Inmediatamente', 'Straightway'],
    bio: ['Discípulo de San Pedro y autor del Evangelio más breve y veloz, donde todo sucede «inmediatamente». Empieza con «la voz que clama en el desierto: enderezad sus sendas» (Mc 1:3). La Tradición lo reconoce en el joven que, al prender a Cristo, huyó dejando la sábana (Mc 14:51-52). Fundó la Iglesia de Alejandría y allí murió mártir.', 'Disciple of Saint Peter and author of the shortest and swiftest Gospel, where everything happens “straightway”. It opens with “the voice of one crying in the wilderness: make his paths straight” (Mk 1:3). Tradition sees him in the young man who, when Christ was seized, fled leaving the linen cloth behind (Mk 14:51-52). He founded the Church of Alexandria and was martyred there.'],
    app: { skin: '#dcae88', hair: '#1e140c', hairStyle: 'curly', beard: 'short', beardC: '#1e140c', robe: '#1c1a2a', mantle: '#b8202a', robeLen: 0.5, belt: '#c8a040', sleeve: '#1c1a2a', longSleeve: true, leg: '#2a2430', boots: '#2a1a10', foot: '#2a1a10', bracer: '#b8202a', halo: true, wpn: 'dagger', scale: 0.96 },
    alts: [{ robe: '#e8e0cc', sleeve: '#e8e0cc', mantle: '#c8a040' }, { robe: '#3a1a1a', sleeve: '#3a1a1a', mantle: '#2a6a8a' }],
    stats: { weight: 80, run: 2.45, dashInit: 2.5, air: 1.2, airAccel: 0.095, jumpV: 2.95, shortV: 1.85, djumpV: 2.6, grav: 0.112, fall: 2.15, ff: 3.3 },
    style: 'fist', speed: 0.9, power: 1.0,
    normals: MARCOS_NORMALS,
    // Inmediatamente: si un golpe normal conecta, se puede cancelar en un especial
    onDealt(a, v, h, r, M, proj, real) {
      if (proj || !real || a.state !== 'attack' || !a.move || /spec|ultra|throw|pummel|grab|Tajo/.test(a.mname)) return;
      const tr = a.tr || (a.tr = {}); tr.hitMvar = a.mvar; tr.flash = 10;
    },
    tick(f, M, tr) {
      if (tr.flash > 0) tr.flash--;
      if (f.state !== 'attack' || tr.hitMvar !== f.mvar || !f.pressed('special')) return;
      f.use('special'); tr.hitMvar = null;
      M.fx.ring(f.x, f.y - 7, '#ffe08a', 5); sfx('swing');
      const iy = f.iy, ix = f.ix;
      if (iy <= -0.5) f.startMove('uspec');
      else if (iy >= 0.5) f.startMove('dspec');
      else if (Math.abs(ix) >= 0.5) { f.F = sign(ix); f.startMove('sspec'); }
      else f.startMove('nspec');
    },
    drawTrait(g, f, M, tr) {
      if (tr.flash > 0 && f.state !== 'ultra') { g.save(); g.globalAlpha = tr.flash / 12; g.fillStyle = '#ffe08a'; g.font = 'bold 3px sans-serif'; g.textAlign = 'center'; g.fillText('εὐθύς', f.x, f.y - 21); g.restore(); }
    },
    specials: {
      // Cálamo: dardos de tinta rápidos (máx. 3 a la vez)
      nspec: {
        anim: 'point', T: 22, S: 5, E: 7, iasa: 14, sfx: 'swing', wpn: 'calamo',
        ai: { kind: 'proj', range: [16, 110], dy: [-10, 8] },
        frame(f, M, mf) {
          if (!f.ground) f.vy = Math.min(f.vy, 0.4);
          if (mf !== 5 || countProj(M, f, 'tinta') >= 3) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'tinta', x: h[0] + f.F * 2, y: h[1], vx: f.F * 4.6, vy: 0, r: 1.4, life: 34,
            hit: { d: 3, a: 361, bk: 8, kg: 10, fx: 'dark', lag: 0.6 },
            drawFn(c, p) { c.strokeStyle = '#1a1020'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(p.x - p.F * 4, p.y); c.lineTo(p.x, p.y); c.stroke(); c.fillStyle = '#2a1430'; c.beginPath(); c.arc(p.x, p.y, 0.8, 0, TAU); c.fill(); },
          });
        },
      },
      // La piara de Gerasa (Mc 5:13): tres cerdos corren en estampida y se despeñan por la orilla
      sspec: {
        anim: 'point', T: 40, S: 12, E: 14, iasa: 32, sfx: 'wind',
        ai: { kind: 'proj', range: [10, 90], dy: [-6, 6] },
        frame(f, M, mf) {
          if (!f.ground) f.vy = Math.min(f.vy, 0.5);
          if (mf !== 12) return;
          if (countProj(M, f, 'cerdo') > 0) { M.fx.spark(f.x + f.F * 5, f.y - 6, '#f0a8a8', 0.5); return; }
          M.fx.text(f.x, f.y - 22, H.L('«Se precipitaron al mar»', '“They ran violently into the sea”'), '#f0c0c0', 3, 40);
          for (let i = 0; i < 3; i++) {
            shoot(f, M, {
              kind: 'cerdo', x: f.x + f.F * (4 - i * 5), y: f.y - 2, vx: f.F * (2.3 + i * 0.12), vy: 0, grav: 0.16, r: 2.6, life: 150, solid: true, softHit: true, reflect: false, pierce: 9, rehit: 30, delay: i * 6,
              hit: { d: 4, a: 50, bk: 38, kg: 34 },
              onGround(p, q) { p.y = q.y - 0.1; p.vy = 0; p.vx = p.F * 2.4; },
              update(p, M) { if (p.t % 6 === 0 && Math.abs(p.vy) < 0.2) M.fx.dust(p.x, p.y, -p.F, 0.25); },
              drawFn(c, p) { drawPig(c, p.x, p.y + 0.2, p.F, p.t); },
            });
          }
          sfx('rock');
        },
      },
      // Enderezad sus sendas (Mc 1:3): concentra y sale disparado en línea recta hacia donde apuntes
      uspec: {
        T: 54, S: 12, E: 30, ledge: 12, helpless: true, drift: false, grav: 0, sfx: 'wind', wpn: null,
        pose: (f, mf) => (mf < 12 ? P({ t: 20, h: 6, fa1: 40, fa2: 60, ba1: -30, ba2: 60, fl1: 70, fl2: -110, bl1: 20, bl2: -90 }) : P({ t: 30, h: -4, fa1: 160, fa2: 0, ba1: 150, ba2: 10, fl1: 10, fl2: -20, bl1: -20, bl2: -20 })),
        ai: { kind: 'recover', up: 76, side: 60 },
        start(f) { f.mvar.once = new Set(); f.vx *= 0.3; f.vy = Math.min(f.vy, 0) * 0.3; },
        frame(f, M, mf) {
          if (mf < 12) { f.vx = lerp(f.vx * 0.85, f.ix * 0.5, 0.1); f.vy = Math.min(f.vy + 0.02, 0.3); if (mf % 3 === 0) M.fx.spark(f.x + H.rand(-3, 3), f.y - H.rand(3, 12), '#ffe08a', 0.4); return; }
          if (mf === 12) {
            let d = stickDir(f, M, true) || [0, -1];
            // nunca hacia abajo del todo si no hay suelo debajo
            if (d[1] > 0.3 && !ground(M, f.x, f.y)) d = [d[0], 0.3];
            const l = Math.hypot(d[0], d[1]) || 1; f.mvar.d = [d[0] / l, d[1] / l];
            if (f.mvar.d[0]) f.F = sign(f.mvar.d[0]);
            f.ground = null; sfx('swingH'); M.fx.ring(f.x, f.y - 7, '#ffe08a', 6);
          }
          if (mf <= 30) {
            const [dx, dy] = f.mvar.d;
            f.vx = dx * 3.4; f.vy = dy * 3.4;
            strikeF(f, M, 0, -7, 5.5, { d: 9, a: 60, bk: 44, kg: 74, fx: 'light' }, f.mvar.once);
            if (mf % 2 === 0) M.fx.add({ k: 'dot', x: f.x, y: f.y - 7, vx: 0, vy: 0, life: 14, max: 14, r: 1.2, c: '#ffe08a' });
          } else { f.vx = lerp(f.vx * 0.85, f.ix * 1.1, 0.12); f.vy = Math.min(f.vy + 0.18, 1.5); }
        },
        land(f, M) { if (f.mf < 12) return; f.setState('land'); f.lag = 12; return true; },
      },
      // La sábana vacía: si te golpean, deja la sábana y aparece detrás del atacante
      dspec: {
        T: 42, S: 4, E: 26, counter: [4, 26], sfx: 'shield', wpn: null,
        pose: () => P({ t: -8, fa1: 120, fa2: 60, ba1: 110, ba2: 70, fl1: 20, fl2: -20, bl1: -20, bl2: -20 }),
        ai: { kind: 'counter' },
        frame(f) { if (!f.ground) f.vy = Math.min(f.vy, 0.4); },
        drawBack(c, f) { if (f.mf >= 4 && f.mf <= 26) { c.fillStyle = H.rgba('#efe8d8', 0.35); c.beginPath(); c.ellipse(f.x, f.y - 8, 6, 9, 0, 0, TAU); c.fill(); } },
        onCounter(me, att, h, M, proj) { sabanaCounter(me, att, h, M, proj); },
      },
      sabanaTajo: { anim: 'swingF', T: 30, wpn: 'dagger', hits: [hb(3, 7, 'wT', 0, 0, 3.8, 11, 45, 54, 82, { fx: 'dark' }), hb(3, 7, 'hF', 0, 0, 3, 9, 45, 50, 80)], sfx: 'swingH' },
    },
    ultra: gatherUltra({
      name: ['Voz que clama en el desierto', 'A Voice Crying in the Wilderness'],
      line: ['«Preparad el camino del Señor, enderezad sus sendas»', '“Prepare ye the way of the Lord, make his paths straight”'],
      hit: { d: 30, a: 50, bk: 84, kg: 90 }, fx: 'light', sfx: 'wind',
      pose: (t) => P({ t: 10, fa1: 90, fa2: 0, ba1: -40, ba2: 30, fl1: 40, fl2: -40, bl1: -20, bl2: -10, w: 80 }),
      draw(c, d, t) {
        const k = clamp((t - 10) / 30, 0, 1);
        c.save(); c.globalAlpha = 0.6 * k; c.fillStyle = '#5a3a14'; c.fillRect(d.cx - 240, -200, 480, 260); c.restore();
        // tormenta de arena del desierto
        for (let i = 0; i < 40; i++) { const y = -140 + ((i * 37 + t * 3) % 170), x = d.cx - 200 + ((i * 53 + t * 7) % 400); c.fillStyle = H.rgba('#e8d098', 0.5 * k); c.fillRect(x, y, 4, 0.7); }
        // un camino recto de luz que lo atraviesa todo
        const w = 160 * clamp((t - 30) / 40, 0, 1);
        c.save(); c.globalAlpha = 0.7 * k; c.fillStyle = '#fff4c0'; c.fillRect(d.cx - w, -14, w * 2, 6); c.restore();
        glow(c, d.cx, -11, 40 * k, '#fff4c0', 0.4);
      },
    }),
  };
  function sabanaCounter(me, att, h, M, proj) {
    M.fx.text(me.x, me.y - 24, H.L('¡La sábana vacía!', 'The empty cloth!'), '#efe8d8', 4, 46);
    // la sábana se queda donde estaba
    M.fx.add({ k: 'dot', x: me.x, y: me.y - 8, vx: 0, vy: 0.1, life: 30, max: 30, r: 5, c: '#efe8d8' });
    sfx('counter'); M.slow = Math.max(M.slow, 8);
    if (proj) { proj.kill(M); me.setState(me.ground ? 'idle' : 'air'); return; }
    if (!att) return;
    att.freeze = 20;
    let nx = att.x - att.F * 9;
    if (att.ground && !ground(M, nx, att.y - 2)) nx = att.x + att.F * 9;
    me.x = nx; me.y = att.y; me.vx = me.vy = 0; me.ground = att.ground;
    me.F = sign(att.x - me.x) || me.F;
    me.startMove('sabanaTajo'); me.intang = 14;
  }
  MI.marcos = {
    trait: ['straightway', 'Inmediatamente', 'Straightway', 'Muy ligero y veloz. Si un golpe normal conecta, pulsa B para cancelarlo al instante en cualquier especial.', 'Very light and fast. If a normal attack connects, press B to cancel it straightway into any special.'],
    n: ['Cálamo', 'Reed Pen', 'Dardos de tinta rápidos (máx. 3).', 'Quick ink darts (max 3).'],
    s: ['La piara de Gerasa', 'The Gadarene Swine', 'Tres cerdos en estampida que arrollan y se despeñan por la orilla.', 'Three stampeding swine that trample foes and run off the edge.'],
    u: ['Enderezad sus sendas', 'Make His Paths Straight', 'Concentra y sale disparado en línea recta hacia donde apuntes.', 'Gather and shoot off in a straight line wherever you aim.'],
    d: ['La sábana vacía', 'The Empty Cloth', 'Contraataque: deja la sábana y apareces detrás del atacante.', 'Counter: leave the cloth and appear behind the attacker.'],
  };
  CH.marcos.trait = 'straightway';

  // =====================================================================
  // SAN LUCAS — «el médico amado» (Col 4:14), compañero de viaje de San Pablo y autor del
  // Evangelio y de los Hechos. Báculo de viajero. Su ACEITE (barra verde) sirve para curarse
  // (como el Buen Samaritano) o para lanzar un frasco que deja el suelo resbaloso. La oveja
  // perdida que carga sobre los hombros, el buey alado de su Evangelio, la fogata de Malta con
  // su víbora y la tormenta Euroclidón del naufragio.
  // =====================================================================
  const OIL = '#c8b030';
  function useOil(f, M, n) {
    const tr = f.tr || (f.tr = {});
    if ((tr.oil || 0) < n) {
      if (!f.mvar.dry) { f.mvar.dry = 1; M.fx.text(f.x, f.y - 20, H.L('Sin aceite', 'Out of oil'), '#d8c890', 3, 40); sfx('shield'); }
      return false;
    }
    tr.oil -= n; return true;
  }
  const heal = (f, M, n) => {
    if (f.damage <= 0) return;
    f.damage = Math.max(0, f.damage - n);
    M.fx.add({ k: 'dot', x: f.x + H.rand(-4, 4), y: f.y - H.rand(4, 14), vx: 0, vy: -0.6, life: 24, max: 24, r: 0.9, c: '#9affc0' });
  };
  CH.lucas = {
    id: 'lucas',
    name: ['San Lucas Evangelista', 'Saint Luke the Evangelist'],
    short: ['Lucas', 'Luke'],
    title: ['El médico amado', 'The Beloved Physician'],
    bio: ['«Lucas, el médico amado» (Col 4:14), compañero de viaje de San Pablo, escribió el Evangelio y los Hechos de los Apóstoles. Sólo él cuenta la parábola del Buen Samaritano, que curó al herido «echándole aceite y vino», y la de la oveja perdida. Naufragó con Pablo en Malta tras la tormenta Euroclidón; allí una víbora salió de la fogata y mordió a Pablo, que no sufrió daño. Su símbolo es el becerro alado.', '“Luke, the beloved physician” (Col 4:14), Saint Paul\'s traveling companion, wrote the Gospel and the Acts of the Apostles. Only he tells of the Good Samaritan, who healed the wounded man “pouring in oil and wine”, and of the lost sheep. He was shipwrecked with Paul on Malta after the storm Euroclydon; there a viper came out of the fire and bit Paul, who took no harm. His symbol is the winged ox.'],
    app: { skin: '#e0b490', hair: '#7a4a22', hairStyle: 'curly', beard: 'short', beardC: '#7a4a22', robe: '#2e6a5a', mantle: '#c8402a', robeLen: 0.75, belt: '#e0b84a', sleeve: '#2e6a5a', longSleeve: false, leg: '#e0b490', boots: '#6a4022', foot: '#6a4022', bracer: '#e0b84a', halo: true, wpn: 'staff' },
    alts: [{ robe: '#e8e0cc', sleeve: '#e8e0cc', mantle: '#2a5ab0' }, { robe: '#5a2a4a', sleeve: '#5a2a4a', mantle: '#e0b84a' }],
    stats: { weight: 92, run: 2.1, dashInit: 2.15, air: 1.05, airAccel: 0.085, jumpV: 2.85, shortV: 1.8, djumpV: 2.6, grav: 0.11, fall: 2.0, ff: 3.0 },
    style: 'staff', speed: 0.94, power: 0.98,
    tick(f, M, tr) {
      if (tr.oil === undefined) tr.oil = 100;
      tr.oil = Math.min(100, tr.oil + (f.cpu ? 0.12 : 0.08));
    },
    // el médico: cada golpe que da le devuelve un poco de aceite
    onDealt(a, v, h, r, M, proj, real) { if (real && a.tr) a.tr.oil = Math.min(100, (a.tr.oil || 0) + Math.min(6, h.d * 0.4)); },
    drawTrait(g, f, M, tr) {
      if (f.state === 'ultra') return;
      bar(g, f, (tr.oil || 0) / 100, (tr.oil || 0) < 25 ? '#a89a5a' : '#58c878');
    },
    specials: {
      // Aceite y vino (Lc 10:34): toque = lanza el frasco (suelo resbaloso); mantén = se cura
      nspec: {
        anim: 'point', T: 38, S: 14, E: 16, iasa: 30, wpn: null, sfx: 'swing',
        ai: { kind: 'proj', range: [14, 70], dy: [-16, 10] },
        frame(f, M, mf) {
          if (!f.ground) f.vy = Math.min(f.vy, 0.8);
          // mantener: se cura mientras haya aceite
          const far = () => { const n = nearest(M, f); return !n || Math.hypot(n.x - f.x, n.y - f.y) > 40; };
          if (mf === 13 && (f.held.special || (f.cpu && f.damage > 50 && f.tr.oil > 30 && far()))) f.mvar.heal = 1;
          if (f.mvar.heal && mf === 13) {
            const go = f.held.special || (f.cpu && far());
            if (go && f.ground !== undefined) f.mf = 12;
            if (f.t % 6 === 0) { if (!go || !useOil(f, M, 4) || f.damage <= 0 || (f.mvar.healed = (f.mvar.healed || 0) + 1) > 14) { f.mf = 30; return; } heal(f, M, 1); }
            if (f.t % 18 === 0) sfx('light');
            return;
          }
          if (mf !== 14 || f.mvar.heal) return;
          if (countProj(M, f, 'frasco') > 0 || !useOil(f, M, 22)) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'frasco', x: h[0], y: h[1], vx: f.F * (1.8 + Math.max(0, f.ix * f.F) * 0.6), vy: -0.8, grav: 0.1, r: 1.6, life: 160, reflect: true,
            hit: { d: 6, a: 70, bk: 26, kg: 40, fx: 'water' },
            onDie(p, M, silent) {
              if (silent) return;
              // el aceite se derrama: charco que hace resbalar (una vez por rival)
              const q = ground(M, p.x, p.y - 3);
              M.fx.burst(p.x, p.y, '#e8f0ff', 0.6); sfx('water');
              if (!q) return;
              const once = new Set();
              shoot(f, M, {
                kind: 'charco', x: p.x, y: q.y - 0.4, vx: 0, vy: 0, r: 7, life: 300, solid: false, reflect: false, hit: null,
                update(c, M) {
                  for (const v of foes(M, f)) {
                    if (once.has(v) || !v.ground || !v.canBeHit()) continue;
                    if (Math.abs(v.x - c.x) > 7 || Math.abs(v.y - c.y) > 2) continue;
                    once.add(v);
                    M.applyHit(f, v, { d: 3, a: 88, bk: 12, kg: 0, stun: 34 }, v.x, v.y - 2, null);
                    M.fx.text(v.x, v.y - 18, H.L('¡Resbala!', 'Slip!'), '#e8d870', 3, 30);
                  }
                },
                drawFn(c, p) {
                  c.save(); c.globalAlpha = Math.min(1, p.life / 40) * 0.75;
                  c.fillStyle = OIL; c.beginPath(); c.ellipse(p.x, p.y, 7, 1.1, 0, 0, TAU); c.fill();
                  c.fillStyle = '#7a1a2a'; c.beginPath(); c.ellipse(p.x + 2, p.y, 2.6, 0.6, 0, 0, TAU); c.fill();
                  c.fillStyle = 'rgba(255,255,220,.7)'; c.fillRect(p.x - 4, p.y - 0.4, 2, 0.3);
                  c.restore();
                },
              });
            },
            drawFn(c, p) {
              c.save(); c.translate(p.x, p.y); c.rotate(p.t * 0.25);
              c.fillStyle = '#9ad0c8'; c.beginPath(); c.ellipse(0, 0.4, 1.3, 1.5, 0, 0, TAU); c.fill();
              c.fillStyle = OIL; c.fillRect(-1.1, 0.4, 2.2, 1.2);
              c.fillStyle = '#8a5a2a'; c.fillRect(-0.5, -2, 1, 0.9);
              c.restore();
            },
          });
        },
        drawFront(c, f) { if (f.mvar.heal && f.mf <= 14) { glow(c, f.x, f.y - 8, 9, '#9affc0', 0.3); } },
      },
      // La oveja perdida (Lc 15:5): carrera con el cayado; si atrapa al rival, se lo echa a los hombros
      sspec: {
        T: 46, S: 8, E: 24, sfx: 'swing',
        pose: (f, mf) => P({ t: 20, h: 4, fa1: 80, fa2: 10, ba1: 60, ba2: 30, fl1: 40 + Math.sin(mf * 0.7) * 25, fl2: -40, bl1: -30 - Math.sin(mf * 0.7) * 25, bl2: -40, w: 10 }),
        hits: [hb(8, 24, 'hF', 0.4, 0, 3, 0, 0, 0, 0, { grab: true, auto: 'hombros' })],
        ai: { kind: 'dash', range: [8, 40] },
        start(f) { f.vx = f.F * 1.2; },
        frame(f, M, mf) {
          if (mf >= 8 && mf <= 24) { f.vx = f.F * (f.ground ? 2.5 : 1.8); if (!f.ground) f.vy = Math.min(f.vy, 0.5); if (mf % 4 === 0) M.fx.dust(f.x, f.y, -f.F, 0.4); }
          else f.vx *= 0.82;
        },
      },
      hombros: H.mv(H.mkThrow('throwB', 11, 135, 64, 62, true, {
        rel: 20, T: 44, fxType: 'big',
        after: (f, v, M) => { M.fx.text(f.x, f.y - 22, H.L('«¡Gozaos conmigo!»', '“Rejoice with me!”'), '#fff4c0', 4, 40); if (f.tr) f.tr.oil = Math.min(100, (f.tr.oil || 0) + 10); },
      })),
      // Buey alado: sube con alas de luz; vuelve a pulsar B arriba para un segundo aleteo
      uspec: {
        T: 50, S: 6, E: 46, ledge: 14, helpless: true, drift: 1.0, grav: 0, wpn: 'staff', sfx: 'wind',
        pose: (f, mf) => P({ t: -6, h: -8, fa1: 160, fa2: 10, ba1: 140, ba2: 20, fl1: 20, fl2: -50, bl1: -20, bl2: -50, w: 10 }),
        ai: { kind: 'recover', up: 86, side: 40 },
        start(f) { f.mvar.once = new Set(); f.vx *= 0.5; f.mvar.flaps = 0; },
        frame(f, M, mf) {
          if (mf < 6) { f.vy = Math.min(f.vy, 0) * 0.4; return; }
          const flap = mf === 6 || (mf > 16 && f.mvar.flaps < 2 && f.pressed && f.pressed.special) || (f.cpu && mf === 22 && f.mvar.flaps < 2);
          if (flap) {
            f.mvar.flaps++; f.vy = f.mvar.flaps === 1 ? -3.6 : -2.8; f.ground = null; f.mvar.once.clear();
            M.fx.ring(f.x, f.y - 6, '#fff4c0', 6); sfx('wind');
            if (f.mvar.flaps === 2) f.mf = Math.min(f.mf, 26);
          }
          f.vy += 0.14;
          f.vx = lerp(f.vx, f.ix * 1.7, 0.12);
          if (f.vy < 0) strikeF(f, M, 0, -9, 6, { d: 5, a: 85, bk: 46, kg: 50, fx: 'light' }, f.mvar.once);
        },
        drawBack(c, f) {
          if (f.state !== 'attack' || f.mf < 6) return;
          const fl = Math.sin(f.mf * 0.7) * 3;
          c.save(); c.globalAlpha = 0.6;
          c.fillStyle = '#fff4d8';
          for (const s of [-1, 1]) { c.beginPath(); c.moveTo(f.x, f.y - 10); c.quadraticCurveTo(f.x + s * 8, f.y - 18 - fl, f.x + s * 13, f.y - 12 - fl); c.quadraticCurveTo(f.x + s * 8, f.y - 9, f.x, f.y - 6); c.fill(); }
          c.restore();
        },
      },
      // La fogata de Malta (Hch 28:3): una hoguera con una víbora; quema y envenena a los rivales
      dspec: {
        anim: 'throwD', T: 36, S: 10, E: 12, iasa: 28, wpn: null, sfx: 'fire',
        ai: { kind: 'trap', range: [0, 40] },
        frame(f, M, mf) {
          if (mf !== 12) return;
          const q = ground(M, f.x + f.F * 6, f.y - 2);
          if (!q || Math.abs(q.y - f.y) > 8) { M.fx.spark(f.x, f.y, '#ff9a2a', 0.5); return; }
          for (const p of M.projs) if (p.owner === f && p.kind === 'fogata') p.life = Math.min(p.life, 20);
          const once = new Map();
          shoot(f, M, {
            kind: 'fogata', x: f.x + f.F * 6, y: q.y, vx: 0, vy: 0, r: 4, life: 420, solid: false, reflect: false, hit: null, F: f.F,
            update(p, M) {
              if (p.t % 5 === 0) M.fx.ember(p.x + H.rand(-1.5, 1.5), p.y - 3);
              for (const v of foes(M, f)) {
                if (!v.canBeHit()) continue;
                if (Math.abs(v.x - p.x) > 4.5 || v.y < p.y - 9 || v.y > p.y + 2) continue;
                if (p.t - (once.get(v) || -99) < 50) continue;
                once.set(v, p.t);
                // la víbora sale del fuego y muerde
                p.bite = 14;
                M.applyHit(f, v, { d: 7, a: 75, bk: 34, kg: 52, fx: 'fire', burn: 60, poison: 180 }, v.x, v.y - 3, null);
                M.fx.text(v.x, v.y - 18, H.L('¡La víbora!', 'The viper!'), '#9ad860', 3, 30);
              }
              if (p.bite > 0) p.bite--;
            },
            drawFn(c, p) {
              const a = Math.min(1, p.life / 30);
              c.save(); c.globalAlpha = a;
              // leña
              c.strokeStyle = '#5a3a1a'; c.lineWidth = 0.9;
              c.beginPath(); c.moveTo(p.x - 3, p.y); c.lineTo(p.x + 3, p.y - 1.4); c.moveTo(p.x + 3, p.y); c.lineTo(p.x - 3, p.y - 1.4); c.stroke();
              // fuego
              const fl = Math.sin(p.t * 0.5) * 0.6;
              glow(c, p.x, p.y - 3, 6, '#ff8a2a', 0.5);
              c.fillStyle = '#ff7a22'; c.beginPath(); c.moveTo(p.x - 2.2, p.y - 0.8); c.quadraticCurveTo(p.x - 1.5 + fl, p.y - 5, p.x, p.y - 7 - fl); c.quadraticCurveTo(p.x + 1.5 - fl, p.y - 5, p.x + 2.2, p.y - 0.8); c.fill();
              c.fillStyle = '#ffd24a'; c.beginPath(); c.moveTo(p.x - 1, p.y - 0.8); c.quadraticCurveTo(p.x, p.y - 4 + fl, p.x + 1, p.y - 0.8); c.fill();
              // la víbora: asoma cuando muerde
              const up = p.bite > 0 ? 1 : 0.25 + 0.15 * Math.sin(p.t * 0.1);
              c.strokeStyle = '#3a6a2a'; c.lineWidth = 0.7; c.lineCap = 'round';
              c.beginPath(); c.moveTo(p.x + 2.4, p.y - 0.2); c.quadraticCurveTo(p.x + 4, p.y - 3 * up, p.x + 2.8 + p.F * 2 * up, p.y - 4.5 * up); c.stroke();
              c.fillStyle = '#4a8a3a'; c.beginPath(); c.ellipse(p.x + 2.8 + p.F * 2 * up, p.y - 4.5 * up, 0.8, 0.55, 0, 0, TAU); c.fill();
              c.restore();
            },
          });
          M.fx.burst(f.x + f.F * 6, q.y - 2, '#ff9a2a', 0.6);
        },
      },
    },
    ultra: gatherUltra({
      name: ['Euroclidón', 'Euroclydon'],
      line: ['«Dio contra la nave un viento huracanado llamado Euroclidón»', '“There arose against it a tempestuous wind, called Euroclydon”'],
      hit: { d: 30, a: 60, bk: 82, kg: 90 }, fx: 'water', sfx: 'wind',
      pose: (t) => P({ t: -4, h: -6, fa1: 150, fa2: 20, ba1: 30, ba2: 60, w: 20 }),
      draw(c, d, t) {
        const cx = d.cx, k = clamp((t - 10) / 40, 0, 1);
        c.save(); c.globalAlpha = 0.6 * k; c.fillStyle = '#0a1420'; c.fillRect(cx - 240, -200, 480, 260); c.restore();
        // lluvia y olas
        c.save(); c.globalAlpha = 0.5 * k; c.strokeStyle = '#bcd8ff'; c.lineWidth = 0.4;
        for (let i = 0; i < 60; i++) { const x = cx - 200 + ((i * 37 + t * 6) % 400), y = -180 + ((i * 53 + t * 9) % 220); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 9); c.stroke(); }
        c.restore();
        c.fillStyle = H.rgba('#1a4a7a', 0.85 * k);
        c.beginPath(); c.moveTo(cx - 240, 60);
        for (let x = -240; x <= 240; x += 10) c.lineTo(cx + x, -10 + Math.sin(x * 0.04 + t * 0.15) * 14 * k);
        c.lineTo(cx + 240, 60); c.fill();
        // la nave que se parte
        const sx = cx + Math.sin(t * 0.05) * 30, sy = -30 + Math.sin(t * 0.12) * 8;
        c.save(); c.translate(sx, sy); c.rotate(Math.sin(t * 0.09) * 0.25);
        c.fillStyle = H.rgba('#6a3a1a', k); c.beginPath(); c.moveTo(-30, 0); c.lineTo(30, 0); c.lineTo(22, 10); c.lineTo(-22, 10); c.fill();
        c.strokeStyle = H.rgba('#3a2a1a', k); c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -34); c.stroke();
        c.fillStyle = H.rgba('#e8e0cc', 0.8 * k); c.beginPath(); c.moveTo(1, -32); c.quadraticCurveTo(18 + Math.sin(t * 0.3) * 4, -20, 1, -6); c.fill();
        c.restore();
      },
    }),
  };
  MI.lucas = {
    trait: ['physician', 'El médico amado', 'The Beloved Physician', 'Su ACEITE (barra verde) cura o se lanza; se recarga solo y al golpear. Báculo de viajero.', 'His OIL (green bar) heals or is thrown; it refills over time and on hits. Traveler\'s staff.'],
    n: ['Aceite y vino', 'Oil and Wine', 'Toque: lanza un frasco que deja el suelo resbaloso. Mantén: se cura (gasta aceite).', 'Tap: throw a flask that leaves slippery ground. Hold: heal yourself (uses oil).'],
    s: ['La oveja perdida', 'The Lost Sheep', 'Corre con el cayado; si atrapa al rival, se lo echa a los hombros y lo lanza.', 'Run with the staff; if he catches the foe, he lifts them on his shoulders and throws them.'],
    u: ['Buey alado', 'Winged Ox', 'Sube con alas; pulsa B otra vez para un segundo aleteo.', 'Rise on wings; press B again for a second flap.'],
    d: ['Fogata de Malta', 'Fire of Malta', 'Enciende una hoguera: la víbora muerde (veneno) a quien se acerque.', 'Light a fire: the viper bites (poison) whoever comes near.'],
  };
  CH.lucas.trait = 'physician';

  // =====================================================================
  // SAN FELIPE APÓSTOL — flotante y de lejos: luz que se carga, «Ven y ve» (misiles que siguen
  // al rival; con un toque rápido, uno recto y fuerte), remolino de la cruz que sube golpeando
  // y un incensario que estalla y lo impulsa. Agarre de largo alcance con su cíngulo.
  // =====================================================================
  CH.felipe = {
    id: 'felipe',
    name: ['San Felipe Apóstol', 'Saint Philip the Apostle'],
    short: ['Felipe', 'Philip'],
    title: ['«Ven y ve»', '“Come and See”'],
    bio: ['Apóstol de Betsaida, como Pedro y Andrés. Llamó a Natanael diciéndole «Ven y ve» (Jn 1:46) y pidió al Señor: «Muéstranos al Padre» (Jn 14:8). Predicó en Asia Menor; en Hierápolis, por su oración murió la serpiente que adoraban, y allí fue crucificado cabeza abajo.', 'Apostle from Bethsaida, like Peter and Andrew. He called Nathanael saying “Come and see” (Jn 1:46) and asked the Lord: “Show us the Father” (Jn 14:8). He preached in Asia Minor; in Hierapolis, at his prayer the serpent they worshipped died, and there he was crucified upside down.'],
    app: { skin: '#d8a880', hair: '#3a2414', hairStyle: 'short', beard: 'short', beardC: '#3a2414', robe: '#c86a1a', mantle: '#2a6a5a', robeLen: 0.55, belt: '#5a3a1a', sleeve: '#c86a1a', longSleeve: true, leg: '#5a3a2a', boots: '#3a2a1a', foot: '#3a2a1a', bracer: '#e0b84a', halo: true },
    alts: [{ robe: '#5a8a3a', sleeve: '#5a8a3a', mantle: '#c8a040' }, { robe: '#7a2a5a', sleeve: '#7a2a5a', mantle: '#e8e0cc' }],
    stats: { weight: 102, run: 1.85, dashInit: 1.95, air: 1.0, airAccel: 0.075, jumpV: 2.8, shortV: 1.75, djumpV: 2.6, grav: 0.085, fall: 1.55, ff: 2.6 },
    style: 'fist', speed: 0.92, power: 1.08,
    normals: {
      jab1: { anim: 'punch', T: 16, hits: [hb(3, 4, 'hF', 0.6, 0, 2.8, 3, 30, 10, 22, { fx: 'light' })], next: ['jab2', 6], sfx: 'swing' },
      jab2: { anim: 'smashPunch', T: 28, hits: [hb(5, 7, 'hF', 0.8, 0, 3.4, 6, 361, 40, 104, { fx: 'light' })], sfx: 'swing' },
      // patada de alcance (larga y en ángulo)
      ftilt: { anim: 'kickF', T: 28, hits: [hb(7, 9, 'fF', 0.8, 0, 3.4, 9, 361, 30, 96), hb(7, 9, 'kF', 0, 0, 2.6, 8, 361, 28, 92)], sfx: 'swing' },
      // patada de talón por encima
      utilt: { anim: 'flipUp', T: 32, hits: [hb(8, 12, 'fF', 0, -1, 3.6, 10, 85, 40, 110)], sfx: 'swing' },
      // destello de luz a los pies
      dtilt: { anim: 'cast', T: 30, hits: [hb(9, 11, 'hF', 1, 2, 4, 10, 80, 45, 80, { fx: 'light' })], crouchEnd: true, sfx: 'light' },
      dashatk: { anim: 'dashKick', T: 36, hits: [hb(6, 12, 'fF', 0.5, 0, 3.4, 10, 50, 52, 74)], vel: [[1, 14, 2.1, null]], keepVel: true, slideK: 0.5, sfx: 'swing' },
      // estallido de luz con la mano
      fsmash: { anim: 'smashPunch', T: 50, charge: 10, hits: [hb(14, 17, 'hF', 1.6, 0, 4.2, 16, 361, 32, 100, { fx: 'light' })], sfx: 'light', drawFront(c, f) { if (f.mf >= 14 && f.mf <= 18) { const h = hand(f); glow(c, h[0] + f.F * 2, h[1], 8, '#fff4c0', 0.8); } } },
      // arco de fuego por encima (varios golpes)
      usmash: { anim: 'raise', T: 52, charge: 8, hits: [hb(10, 22, 'hF', 0, -4, 4.6, 2.5, 90, 20, 10, { rehit: 4, fx: 'fire' }), hb(23, 25, 'hF', 0, -4, 5, 7, 88, 50, 100, { g: 1, fx: 'fire' })], sfx: 'fire' },
      dsmash: { anim: 'sweep2', T: 46, charge: 4, hits: [hb(7, 9, 'fF', 0.6, 0, 3.4, 12, 28, 30, 94), hb(12, 14, 'fB', -0.6, 0, 3.4, 13, 28, 30, 98, { g: 1 })], sfx: 'swingH' },
      nair: { anim: 'nairKick', air: true, T: 40, landLag: 8, hits: [hb(5, 8, 'fF', 0.3, 0, 3.2, 9, 361, 22, 100), hb(5, 8, 'fB', -0.3, 0, 3.2, 9, 361, 22, 100, { g: 1 }), hb(9, 20, 'fF', 0.3, 0, 2.8, 5, 361, 12, 92, { g: 2 })], sfx: 'swing' },
      // cinco chispas de luz delante
      fair: { anim: 'cast', air: true, T: 40, landLag: 12, hits: [hb(6, 7, 'hF', 1, 0, 3.4, 1.5, 365, 10, 4, { fx: 'light' }), hb(10, 11, 'hF', 1, 0, 3.4, 1.5, 365, 10, 4, { g: 1, fx: 'light' }), hb(14, 15, 'hF', 1, 0, 3.4, 1.5, 365, 10, 4, { g: 2, fx: 'light' }), hb(18, 19, 'hF', 1, 0, 3.4, 1.5, 365, 10, 4, { g: 3, fx: 'light' }), hb(22, 24, 'hF', 1, 0, 3.8, 5, 361, 36, 96, { g: 4, fx: 'light' })], sfx: 'light' },
      bair: { anim: 'kickB', air: true, T: 34, landLag: 10, hits: [hb(7, 9, 'fB', -0.4, 0, 3.4, 13, 361, 24, 104, { fx: 'big' })], sfx: 'swingH' },
      // barrena hacia arriba
      uair: { anim: 'flipUp', air: true, T: 34, landLag: 8, hits: [hb(4, 14, 'fF', 0, -0.5, 3.4, 1.4, 90, 12, 4, { rehit: 3 }), hb(15, 17, 'fF', 0, -0.5, 3.6, 4, 85, 40, 110, { g: 1 })], sfx: 'swing' },
      // golpe de mano hacia abajo (meteórico)
      dair: { anim: 'hammer', air: true, T: 40, landLag: 15, hits: [hb(12, 14, 'hF', 0, 0.6, 3.6, 13, 275, 26, 90, { fx: 'light' })], sfx: 'swingH' },
      // agarre de largo alcance con el cíngulo de luz
      grab: { anim: 'point', T: 44, hits: [hb(9, 16, 'hF', 6, 0, 3.2, 0, 0, 0, 0, { grab: true }), hb(9, 16, 'hF', 1, 0, 3.4, 0, 0, 0, 0, { grab: true })], drawFront: tether },
      dashgrab: { anim: 'point', T: 48, hits: [hb(10, 17, 'hF', 6, 0, 3.2, 0, 0, 0, 0, { grab: true }), hb(10, 17, 'hF', 1, 0, 3.4, 0, 0, 0, 0, { grab: true })], vel: [[1, 9, 1.4, null]], keepVel: true, drawFront: tether },
    },
    tick(f, M, tr) { if (f.ground) tr.hop = 0; },
    specials: {
      // Luz de Hierápolis: mantén para cargar; cuanto más cargada, más grande y fuerte
      nspec: {
        anim: 'point', T: 38, S: 10, E: 12, iasa: 30, sfx: 'light',
        ai: { kind: 'proj', range: [20, 140], dy: [-12, 8], charge: 80 },
        frame(f, M, mf) {
          if (holdCharge(f, mf, 10, 90)) { if (!f.ground) f.vy = Math.min(f.vy, 0.5); return; }
          if (mf !== 10) return;
          const ch = f.mvar.ch || 0, k = ch / 90, h = hand(f);
          shoot(f, M, {
            kind: 'luzH', x: h[0] + f.F * 2, y: h[1], vx: f.F * (2.6 + k * 1.2), vy: 0, r: 1.6 + k * 3.2, life: 110, solid: false, k,
            hit: { d: Math.round(4 + k * 19), a: 361, bk: 20 + k * 30, kg: 50 + k * 50, fx: 'light', lag: 0.8 + k * 0.6 },
            update(p, M) { if (p.t % 3 === 0) M.fx.add({ k: 'dot', x: p.x, y: p.y, vx: -p.F * 0.3, vy: 0, life: 10, max: 10, r: p.r * 0.4, c: '#fff0b0' }); },
            drawFn(c, p) { glow(c, p.x, p.y, p.r * 2.4, '#ffd070', 0.6); c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(p.x, p.y, p.r * 0.7, 0, TAU); c.fill(); },
          });
          if (k >= 1) { M.fx.ring(h[0], h[1], '#ffd070', 8); sfx('fire'); }
        },
        drawBack(c, f) { const ch = f.mvar && f.mvar.ch; if (ch && f.mf <= 10) { const h = hand(f); glow(c, h[0], h[1], 2 + ch * 0.06, '#ffd070', 0.75); } },
      },
      // «Ven y ve»: un misil que persigue al rival; con un toque rápido de lado, uno recto y fuerte (máx. 2)
      sspec: {
        anim: 'point', T: 40, S: 12, E: 14, iasa: 32, sfx: 'wind',
        ai: { kind: 'proj', range: [24, 140], dy: [-24, 14] },
        start(f) { f.mvar.sup = f.flickX <= 4 && Math.abs(f.ix) > 0.7; },
        frame(f, M, mf) {
          if (!f.ground) f.vy = Math.min(f.vy, 0.5);
          if (mf !== 12 || countProj(M, f, 'misil') >= 2) return;
          const h = hand(f), sup = f.mvar.sup, tg = nearest(M, f);
          shoot(f, M, {
            kind: 'misil', x: h[0] + f.F * 2, y: h[1], vx: f.F * (sup ? 1.2 : 1.4), vy: sup ? 0 : -0.4, r: 1.8, life: sup ? 110 : 140, tg, sup,
            hit: sup ? { d: 11, a: 40, bk: 40, kg: 74, fx: 'fire' } : { d: 5, a: 60, bk: 26, kg: 40, fx: 'fire' },
            update(p, M) {
              if (p.sup) { if (p.t > 14) p.vx = clamp(p.vx * 1.12, -4.6, 4.6); }
              else if (p.tg && p.tg.isAlive() && p.tg.state !== 'respawn' && p.t > 8) {
                const dx = p.tg.x - p.x, dy = p.tg.y - 7 - p.y, l = Math.hypot(dx, dy) || 1;
                p.vx = lerp(p.vx, (dx / l) * 2.1, 0.05); p.vy = lerp(p.vy, (dy / l) * 2.1, 0.05);
              }
              p.F = sign(p.vx) || p.F;
              if (p.t % 2 === 0) M.fx.add({ k: 'dot', x: p.x - p.vx, y: p.y - p.vy, vx: 0, vy: 0, life: 12, max: 12, r: 0.8, c: '#c8c0b0' });
            },
            drawFn(c, p) {
              const a = Math.atan2(p.vy, p.vx);
              c.save(); c.translate(p.x, p.y); c.rotate(a);
              glow(c, -2, 0, 3.6, '#ff9a2a', 0.6);
              c.fillStyle = p.sup ? '#e0b84a' : '#e8e0cc'; c.fillRect(-2.4, -0.6, 4.8, 1.2); c.fillRect(0.4, -1.8, 1.2, 3.6);
              c.restore();
            },
          });
        },
      },
      // Remolino de la cruz: sube girando con muchos golpes
      uspec: {
        T: 50, S: 4, E: 30, ledge: 10, helpless: true, drift: 1.0, grav: 0, sfx: 'swingH',
        pose: (f, mf) => P({ r: -(mf * 46) % 360, t: 0, fa1: 160, fa2: 0, ba1: 160, ba2: 0, fl1: 60, fl2: -100, bl1: 50, bl2: -100 }),
        hits: [hb(4, 26, 'body', 0, -2, 6, 1.6, 85, 16, 6, { rehit: 3, fx: 'fire' }), hb(27, 30, 'body', 0, -4, 6.5, 5, 80, 48, 92, { g: 1, fx: 'fire' })],
        vel: [[4, 28, null, -2.9]],
        ai: { kind: 'recover', up: 70, side: 36 },
        start(f) { f.vx *= 0.6; },
        frame(f, M, mf) { f.airDrift(1); if (mf % 2 === 0 && mf < 30) M.fx.ember(f.x + H.rand(-4, 4), f.y - H.rand(2, 12)); },
        drawBack(c, f) { if (f.mf >= 4 && f.mf <= 30) { glow(c, f.x, f.y - 7, 9, '#ff9a2a', 0.35); c.strokeStyle = 'rgba(255,220,140,.7)'; c.lineWidth = 0.7; for (let i = 0; i < 2; i++) { const a = f.mf * 0.8 + i * Math.PI; c.beginPath(); c.moveTo(f.x + Math.cos(a) * 8, f.y - 7 + Math.sin(a) * 3); c.lineTo(f.x - Math.cos(a) * 8, f.y - 7 - Math.sin(a) * 3); c.stroke(); } } },
      },
      // Incensario: lo deja caer; estalla al poco y te impulsa si estás encima (máx. 3)
      dspec: {
        anim: 'point', T: 22, S: 6, E: 8, iasa: 14, sfx: 'swing',
        ai: { kind: 'trap', range: [0, 18] },
        frame(f, M, mf) {
          if (mf === 1 && !f.ground && !f.tr.hop) { f.tr.hop = 1; f.vy = Math.min(f.vy, -1.4); }
          if (mf !== 6 || countProj(M, f, 'incienso') >= 3) return;
          shoot(f, M, {
            kind: 'incienso', x: f.x, y: f.y - 3, vx: 0, vy: 0.4, grav: 0.08, r: 1.8, life: 40, softHit: true, reflect: false, hit: null,
            onGround(p, q) { p.y = q.y - 1; p.vx = p.vy = 0; p.grav = 0; },
            update(p, M) {
              if (p.t % 4 === 0) M.fx.add({ k: 'dot', x: p.x, y: p.y - 2, vx: H.rand(-0.2, 0.2), vy: -0.4, life: 20, max: 20, r: 0.9, c: '#d8d0c8' });
              if (p.t === 36) {
                strike(f, M, p.x, p.y - 2, 9, { d: 6, a: 80, bk: 34, kg: 40, fx: 'fire' });
                const d = Math.hypot(f.x - p.x, f.y - 4 - p.y);
                if (d < 12 && f.isAlive()) { f.vy = Math.min(f.vy, -2.6); if (f.ground) f.ground = null; if (f.state === 'helpless') f.setState('air'); }
                M.fx.burst(p.x, p.y - 2, '#ffb050', 0.9); sfx('fire'); p.kill(M, true);
              }
            },
            drawFn(c, p) {
              c.strokeStyle = '#8a7a5a'; c.lineWidth = 0.3; c.beginPath(); c.moveTo(p.x, p.y - 4); c.lineTo(p.x, p.y - 1.6); c.stroke();
              c.fillStyle = '#d8a840'; c.beginPath(); c.arc(p.x, p.y, 1.6, 0, TAU); c.fill();
              if (p.t > 24 && p.t % 4 < 2) glow(c, p.x, p.y, 5, '#ff9a2a', 0.7);
            },
          });
        },
      },
    },
    ultra: gatherUltra({
      name: ['La cruz de Hierápolis', 'The Cross of Hierapolis'],
      line: ['«Ven y ve»', '“Come and see”'],
      hit: { d: 30, a: 70, bk: 82, kg: 92 }, fx: 'light', sfx: 'light',
      pose: (t) => P({ fa1: 170, fa2: 0, ba1: 165, ba2: 0, t: -4, h: -14 }),
      draw(c, d, t) {
        const cx = d.cx, k = clamp((t - 10) / 30, 0, 1);
        c.save(); c.globalAlpha = 0.55 * k; c.fillStyle = '#0a1418'; c.fillRect(cx - 240, -200, 480, 260); c.restore();
        // la serpiente se enrosca y la cruz de luz la vence
        const s = clamp((t - 30) / 60, 0, 1);
        c.strokeStyle = H.rgba('#3a6a2a', k * (1 - s * 0.8)); c.lineWidth = 3; c.beginPath();
        for (let i = 0; i <= 40; i++) { const u = i / 40, x = cx - 60 + u * 120, y = -20 + Math.sin(u * 12 + t * 0.2) * 10 * (1 - s); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
        glow(c, cx, -70, 50 * s + 1, '#fff4c0', 0.6 * s);
        c.fillStyle = H.rgba('#fff8e0', s); c.fillRect(cx - 2.5, -110, 5, 70); c.fillRect(cx - 18, -92, 36, 5);
      },
    }),
  };
  function tether(c, f) {
    if (f.mf < 6 || f.mf > 20) return;
    const h = hand(f), L = f.mf <= 16 ? Math.min(1, (f.mf - 6) / 4) : (20 - f.mf) / 4, x = h[0] + f.F * 10 * L;
    c.strokeStyle = '#1a0e10'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(h[0], h[1]); c.lineTo(x, h[1]); c.stroke();
    c.strokeStyle = '#ffe08a'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(h[0], h[1]); c.lineTo(x, h[1]); c.stroke();
    glow(c, x, h[1], 2.4, '#fff4c0', 0.7);
  }
  MI.felipe = {
    trait: ['float', 'Apóstol de lejos', 'Long-range Apostle', 'Flota y cae despacio. Agarre de muy largo alcance. Su incensario lo impulsa hacia arriba.', 'Floaty, falls slowly. Very long-range grab. His censer can boost him upward.'],
    n: ['Luz de Hierápolis', 'Light of Hierapolis', 'Mantén para cargar: de chispa a gran esfera de luz.', 'Hold to charge: from a spark to a great orb of light.'],
    s: ['«Ven y ve»', '“Come and See”', 'Misil que persigue al rival. Con un toque rápido de lado: misil recto y fuerte.', 'A missile that seeks the foe. With a quick side flick: a straight, strong missile.'],
    u: ['Remolino de la cruz', 'Whirl of the Cross', 'Sube girando con muchos golpes.', 'Rise spinning with many hits.'],
    d: ['Incensario', 'Censer', 'Deja un incensario que estalla; si estás encima, te impulsa.', 'Drop a censer that bursts; if you are on it, it boosts you up.'],
  };
  CH.felipe.trait = 'float';

  // =====================================================================
  // SAN JUDAS TADEO — espadachín con escudo: el ESCUDO DE LA FE para proyectiles de frente
  // mientras está quieto, camina o se agacha. Arco cargable (murió asaeteado en el Ararat),
  // estrella errante que regresa arrastrando, giro de la contienda y bomba de azufre que detona a voluntad.
  // =====================================================================
  CH.tadeo = {
    id: 'tadeo',
    name: ['San Judas Tadeo Apóstol', 'Saint Jude Thaddeus the Apostle'],
    short: ['Judas Tadeo', 'Jude'],
    title: ['Contiende por la fe', 'Contend for the Faith'],
    bio: ['Uno de los Doce, «hermano del Señor», llamado también Tadeo y Lebeo. En su carta exhorta a «contender ardientemente por la fe dada una vez a los santos» (Jds 3). Predicó en Judea, Siria, Mesopotamia y Persia, y murió mártir cerca del monte Ararat, crucificado y atravesado por flechas.', 'One of the Twelve, “brother of the Lord”, also called Thaddeus and Lebbaeus. In his letter he urges us to “contend earnestly for the faith once delivered to the saints” (Jude 3). He preached in Judea, Syria, Mesopotamia and Persia, and died a martyr near Mount Ararat, crucified and pierced with arrows.'],
    app: { skin: '#d8a880', hair: '#4a2e18', hairStyle: 'long', beard: 'short', beardC: '#4a2e18', robe: '#3a7a3a', mantle: '#e8d8a8', robeLen: 0.55, belt: '#6a4a24', sleeve: '#3a7a3a', longSleeve: true, leg: '#4a3a2a', boots: '#6a4022', foot: '#6a4022', bracer: '#6a4022', halo: true, wpn: 'sword', shield: { kind: 'round', c: '#2a4a7a', rim: '#d8a840', cross: '#e8e0cc' } },
    alts: [{ robe: '#7a2a2a', sleeve: '#7a2a2a', shield: { kind: 'round', c: '#e8e0cc', rim: '#d8a840', cross: '#b8202a' } }, { robe: '#3a3a5a', sleeve: '#3a3a5a', mantle: '#c8a040', shield: { kind: 'round', c: '#5a2a5a', rim: '#d8a840', cross: '#e0b84a' } }],
    stats: { weight: 106, run: 1.75, dashInit: 1.85, air: 0.96, jumpV: 2.65, djumpV: 2.4, grav: 0.11, fall: 2.0, ff: 3.0 },
    style: 'sword', speed: 1.0, power: 1.04,
    normals: {
      jab1: { anim: 'swingF', T: 15, hits: [hb(3, 4, 'wT', 0, 0, 3, 3, 30, 10, 20), hb(3, 4, 'wM', 0, 0, 2.6, 3, 30, 10, 20)], next: ['jab2', 5], sfx: 'swing' },
      jab2: { anim: 'backhand', T: 16, hits: [hb(3, 4, 'wT', 0, 0, 3, 3, 30, 10, 20), hb(3, 4, 'wM', 0, 0, 2.6, 3, 30, 10, 20)], next: ['jab3', 5], sfx: 'swing' },
      jab3: { anim: 'thrust', T: 28, hits: [hb(5, 7, 'wT', 0.5, 0, 3.4, 6, 361, 42, 106)], sfx: 'swing' },
      ftilt: { anim: 'swingOver', T: 32, hits: [hb(10, 12, 'wT', 0, 0, 3.8, 12, 361, 30, 96), hb(10, 12, 'wM', 0, 0, 3, 10, 361, 28, 92)], sfx: 'swingH' },
      utilt: { anim: 'swingUp', T: 30, hits: [hb(6, 12, 'wT', 0, 0, 3.8, 9, 92, 38, 112), hb(6, 12, 'wM', 0, 0, 3, 8, 92, 36, 106)], sfx: 'swing' },
      dtilt: { anim: 'swingLow', T: 22, hits: [hb(6, 8, 'wT', 0.4, 0, 3.2, 7, 70, 40, 60)], crouchEnd: true, sfx: 'swing' },
      dashatk: { anim: 'swingOver', T: 40, hits: [hb(10, 13, 'wT', 0, 0, 3.8, 12, 50, 54, 78, { fx: 'big' })], vel: [[1, 12, 2.2, null]], keepVel: true, slideK: 0.5, sfx: 'swingH' },
      // dos tajos: el segundo sale si vuelves a pulsar Ataque
      fsmash: { anim: 'swingOver', T: 52, charge: 10, hits: [hb(14, 17, 'wT', 0, 0, 4, 14, 361, 22, 60, { fx: 'big' }), hb(14, 17, 'wM', 0, 0, 3.2, 12, 361, 20, 56)], next: ['fsmash2', 22], sfx: 'swingH' },
      fsmash2: { anim: 'swingF', T: 34, hits: [hb(5, 8, 'wT', 0.4, 0, 4.2, 14, 361, 34, 102, { fx: 'big' }), hb(5, 8, 'wM', 0, 0, 3.2, 12, 361, 30, 96)], sfx: 'swingH' },
      // tres tajos hacia arriba
      usmash: { anim: 'swingUp', T: 50, charge: 8, hits: [hb(10, 12, 'wT', 0, 0, 3.8, 4, 100, 20, 10), hb(16, 18, 'wT', 0, 0, 3.8, 4, 100, 20, 10, { g: 1 }), hb(22, 26, 'wT', 0, 0, 4.2, 10, 88, 40, 104, { g: 2, fx: 'big' })], sfx: 'swingH' },
      dsmash: { anim: 'sweep2', T: 48, charge: 5, hits: [hb(8, 10, 'wT', 0, 0, 3.8, 13, 30, 30, 94, { fx: 'big' }), hb(15, 17, 'wT', 0, 0, 3.8, 12, 30, 30, 96, { g: 1 })], sfx: 'swingH' },
      nair: { anim: 'kickF', air: true, T: 30, landLag: 7, hits: [hb(4, 7, 'fF', 0.4, 0, 3.2, 9, 361, 22, 98), hb(8, 16, 'fF', 0.4, 0, 2.8, 5, 361, 12, 90)], sfx: 'swing' },
      // dos tajos delante
      fair: { anim: 'swingF', air: true, T: 42, landLag: 14, hits: [hb(8, 10, 'wT', 0, 0, 3.8, 7, 361, 20, 40), hb(8, 10, 'wM', 0, 0, 3, 6, 361, 18, 36), hb(18, 21, 'wT', 0, 0, 4, 10, 361, 32, 98, { g: 1 }), hb(18, 21, 'wM', 0, 0, 3.2, 9, 361, 30, 94, { g: 1 })], sfx: 'swingH' },
      bair: { anim: 'kickB', air: true, T: 32, landLag: 9, hits: [hb(5, 7, 'fB', -0.4, 0, 3, 4, 361, 10, 10), hb(11, 13, 'fB', -0.4, 0, 3.2, 7, 361, 28, 100, { g: 1 })], sfx: 'swing' },
      // estocada hacia arriba que dura
      uair: { anim: 'uairW', air: true, T: 44, landLag: 12, hits: [hb(8, 11, 'wT', 0, 0, 3.6, 14, 90, 30, 104, { fx: 'big' }), hb(12, 30, 'wT', 0, 0, 3.2, 9, 90, 26, 96)], sfx: 'swingH' },
      // estocada hacia abajo: al principio meteórica; si acierta, rebota
      dair: {
        anim: 'swingDown', air: true, T: 56, landLag: 22, hits: [hb(12, 15, 'wT', 0, 0, 3.6, 16, 270, 24, 90, { fx: 'big' }), hb(16, 44, 'wT', 0, 0, 3.2, 11, 70, 30, 80, { g: 1 })],
        frame(f, M, mf) { if (mf >= 12 && mf <= 44 && !f.mvar.bounced) f.vy = Math.max(f.vy, 2.6); },
        sfx: 'swingH',
      },
    },
    onDealt(a, v, h, r, M, proj, real) {
      // rebote del dair
      if (!proj && a.state === 'attack' && a.mname === 'dair' && !a.mvar.bounced) { a.mvar.bounced = 1; a.vy = -2.4; a.mf = Math.max(a.mf, 46); }
    },
    tick(f, M, tr) {
      // Escudo de la fe: para proyectiles que vienen de frente mientras está quieto, camina o se agacha
      if (tr.blockT > 0) tr.blockT--;
      if (!['idle', 'walk', 'crouch'].includes(f.state)) return;
      const crouch = f.state === 'crouch';
      for (const p of M.projs) {
        if (p.dead || !p.hit || !p.owner || p.owner === f || p.owner.team === f.team) continue;
        if (p.hit.d > 16 || p.hit.unblockable) continue;
        const dx = (p.x - f.x) * f.F, dy = p.y - (f.y - (crouch ? 3.5 : 7));
        if (dx < 0 || dx > 9 || Math.abs(dy) > (crouch ? 4 : 6)) continue;
        if (p.vx * f.F > 0.2) continue;
        p.kill(M, true); tr.blockT = 10;
        M.fx.ring(f.x + f.F * 4, f.y - 7, '#bfe8ff', 5); M.fx.spark(f.x + f.F * 4, f.y - 7, '#e8f6ff', 0.6); sfx('shield');
      }
    },
    drawTrait(g, f, M, tr) { if (tr.blockT > 0) glow(g, f.x + f.F * 4, f.y - 7, 6, '#bfe8ff', tr.blockT / 14); },
    specials: {
      // Arco: mantén para tensar; la flecha vuela más lejos y pega más fuerte
      nspec: {
        anim: 'point', T: 34, S: 12, E: 14, iasa: 28, wpn: 'arco', sfx: 'swing',
        pose: (f, mf) => P({ t: 4, fa1: 90, fa2: 0, ba1: 90, ba2: 150 - Math.min(f.mvar.ch || 0, 60), w: 0 }),
        ai: { kind: 'proj', range: [24, 150], dy: [-10, 8], charge: 50 },
        frame(f, M, mf) {
          if (holdCharge(f, mf, 12, 60)) { if (!f.ground) f.vy = Math.min(f.vy, 0.6); return; }
          if (mf !== 12) return;
          const k = (f.mvar.ch || 0) / 60, h = hand(f);
          shoot(f, M, {
            kind: 'flecha', x: h[0] + f.F * 3, y: h[1], vx: f.F * (3.2 + k * 2.4), vy: -0.25, grav: 0.03 - k * 0.02, r: 1.3, life: 90,
            hit: { d: Math.round(4 + k * 10), a: 361, bk: 14 + k * 20, kg: 30 + k * 40 },
            update(p) { p.F = sign(p.vx) || p.F; },
            drawFn(c, p) {
              const a = Math.atan2(p.vy, p.vx);
              c.save(); c.translate(p.x, p.y); c.rotate(a);
              c.strokeStyle = '#8a5a2a'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(-5, 0); c.lineTo(1, 0); c.stroke();
              c.fillStyle = '#c8c8d0'; c.beginPath(); c.moveTo(2.2, 0); c.lineTo(0.6, -0.8); c.lineTo(0.6, 0.8); c.fill();
              c.fillStyle = '#e8e0cc'; c.fillRect(-5.4, -0.8, 1.4, 1.6);
              c.restore();
            },
          });
          sfx('swingH');
        },
      },
      // Estrella errante: sale (puedes inclinarla arriba o abajo) y regresa arrastrando al rival
      sspec: {
        anim: 'throwF', T: 36, S: 12, E: 14, iasa: 30, wpn: null, sfx: 'wind',
        ai: { kind: 'proj', range: [16, 90], dy: [-20, 12] },
        frame(f, M, mf) {
          if (mf !== 12) return;
          if (countProj(M, f, 'estrella') > 0) { M.fx.spark(f.x + f.F * 5, f.y - 8, '#fff4c0', 0.5); return; }
          const h = hand(f), tilt = clamp(f.iy, -1, 1) * 0.9;
          shoot(f, M, {
            kind: 'estrella', x: h[0], y: h[1], vx: f.F * 3.4, vy: tilt * 1.6, r: 2.4, life: 120, solid: false, reflect: true, pierce: 9, rehit: 30,
            hit: { d: 6, a: 50, bk: 26, kg: 40, fx: 'light' },
            update(p, M) {
              if (p.t < 20) { p.vx *= 0.95; p.vy *= 0.95; return; }
              if (p.t === 20) p.hit = { d: 3, a: 0, bk: 18, kg: 6, pull: true, fx: 'light' };
              const dx = f.x - p.x, dy = f.y - 8 - p.y, l = Math.hypot(dx, dy) || 1;
              p.vx = lerp(p.vx, (dx / l) * 3, 0.15); p.vy = lerp(p.vy, (dy / l) * 3, 0.15);
              if (l < 5 || !f.isAlive()) p.kill(M, true);
            },
            drawFn(c, p) {
              c.save(); c.translate(p.x, p.y); c.rotate(p.t * 0.35);
              glow(c, 0, 0, 5, '#fff4c0', 0.5);
              c.fillStyle = '#ffe08a'; c.beginPath();
              for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, r = i % 2 ? 1.1 : 2.8; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
              c.closePath(); c.fill(); c.restore();
            },
          });
        },
      },
      // Contienda por la fe: giro con la espada. En el suelo se puede cargar; en el aire sube
      uspec: {
        anim: 'spin', T: 50, S: 10, E: 26, ledge: 12, sfx: 'swingH',
        pose: (f, mf) => (mf < 10 ? P({ t: 20, h: 8, fa1: -60, fa2: 20, ba1: 40, w: 250, fl1: 50, fl2: -60, bl1: -30, bl2: -40, y: 1.5 }) : P({ r: f.mvar.air ? -(mf * 40) % 360 : 0, t: 10, fa1: 90 + mf * 40, fa2: 0, ba1: -40, w: 90, fl1: 40, fl2: -50, bl1: -30, bl2: -40 })),
        ai: { kind: 'recover', up: 44, side: 26, charge: 40 },
        start(f) { f.mvar.air = !f.ground; f.mvar.once = new Set(); if (f.mvar.air) { f.vy = -2.7; f.vx *= 0.5; } },
        frame(f, M, mf) {
          if (!f.mvar.air && mf < 10 && holdCharge(f, mf, 9, 60)) return;
          if (f.mvar.air) {
            f.airDrift(0.9);
            if (mf >= 6 && mf <= 30 && mf % 4 === 0) strikeF(f, M, 0, -6, 9, { d: 2.4, a: 85, bk: 20, kg: 6 });
            if (mf === 32) strikeF(f, M, 0, -6, 10, { d: 6, a: 70, bk: 46, kg: 86, fx: 'big' });
            if (mf >= 36) { f.setState('helpless'); }
            return;
          }
          if (mf === 10) {
            const k = (f.mvar.ch || 0) / 60;
            strike(f, M, f.x, f.y - 6, 13 + k * 3, { d: Math.round(12 + k * 8), a: 40, bk: 46 + k * 10, kg: 88, fx: 'big' });
            M.fx.ring(f.x, f.y - 6, k > 0.9 ? '#ffd070' : '#e8f0ff', 13);
          }
        },
        drawBack(c, f) {
          if (f.mf >= 10 && f.mf <= 22 && !f.mvar.air) { c.strokeStyle = 'rgba(232,240,255,.7)'; c.lineWidth = 1; c.beginPath(); c.ellipse(f.x, f.y - 6, 14, 5, 0, 0, TAU); c.stroke(); }
          if (f.mvar.ch && f.mf < 10) glow(c, f.x, f.y - 7, 6 + f.mvar.ch * 0.1, '#ffd070', 0.35);
        },
      },
      // Fuego de Sodoma: lanza un cántaro de azufre; pulsa ↓B otra vez para que estalle
      dspec: {
        anim: 'throwF', T: 30, S: 10, E: 12, iasa: 22, wpn: null, sfx: 'swing',
        ai: { kind: 'proj', range: [14, 70], dy: [-20, 10] },
        start(f, M) {
          for (const p of M.projs) if (p.owner === f && p.kind === 'azufre' && !p.dead) { p.boom(M); f.mvar.det = 1; return; }
        },
        frame(f, M, mf) {
          if (f.mvar.det) { if (mf === 1) { M.fx.spark(f.x + f.F * 4, f.y - 10, '#ffb050', 0.6); } if (mf >= 10) f.setState(f.ground ? 'idle' : 'air'); return; }
          if (mf !== 10) return;
          const h = hand(f);
          const p = shoot(f, M, {
            kind: 'azufre', x: h[0], y: h[1], vx: f.F * (1.6 + Math.max(0, f.ix * f.F) * 1.2), vy: -1.8 + Math.max(0, -f.iy) * -0.8, grav: 0.1, r: 2, life: 600, softHit: true, bounce: 0.3, reflect: true,
            hit: { d: 3, a: 60, bk: 14, kg: 10 },
            onHit(p, v, M) { p.hit = null; p.boom(M); },
            onGround(p, q) { p.y = q.y - 1; p.vx *= 0.7; p.vy = 0; p.grav = 0; },
            update(p, M) { if (p.t % 6 === 0) M.fx.add({ k: 'dot', x: p.x, y: p.y - 2, vx: 0, vy: -0.3, life: 14, max: 14, r: 0.6, c: '#ffb050' }); if (p.cpuT && --p.cpuT <= 0) p.boom(M); },
            drawFn(c, p) {
              c.fillStyle = '#8a5a3a'; c.beginPath(); c.ellipse(p.x, p.y, 1.8, 2, 0, 0, TAU); c.fill();
              c.fillStyle = '#5a3a24'; c.fillRect(p.x - 0.8, p.y - 2.8, 1.6, 1);
              glow(c, p.x, p.y - 3, 2.4, '#ffd040', 0.5 + 0.3 * Math.sin(p.t * 0.4));
            },
          });
          p.boom = (M) => {
            if (p.dead) return;
            strike(f, M, p.x, p.y - 2, 11, { d: 12, a: 70, bk: 44, kg: 74, fx: 'fire', burn: 60 });
            M.fx.burst(p.x, p.y - 2, '#ff8a2a', 1.3); M.shake(6); sfx('fire'); sfx('hit', 2);
            p.kill(M, true);
          };
          if (f.cpu) p.cpuT = 40 + H.irand(0, 40);
        },
      },
    },
    ultra: gatherUltra({
      name: ['Lluvia de flechas', 'Rain of Arrows'],
      line: ['«Contended ardientemente por la fe dada una vez a los santos»', '“Contend earnestly for the faith once delivered to the saints”'],
      hit: { d: 30, a: 60, bk: 82, kg: 92 }, fx: 'big', sfx: 'swingH',
      pose: (t) => P({ t: 4, fa1: 120, fa2: 0, ba1: 120, ba2: 120, w: 0 }),
      draw(c, d, t) {
        const cx = d.cx, k = clamp((t - 10) / 30, 0, 1);
        c.save(); c.globalAlpha = 0.55 * k; c.fillStyle = '#1a1a2a'; c.fillRect(cx - 240, -200, 480, 260); c.restore();
        // el monte Ararat al fondo y las flechas que caen
        c.fillStyle = H.rgba('#4a4a6a', k); c.beginPath(); c.moveTo(cx - 160, 20); c.lineTo(cx - 40, -90); c.lineTo(cx + 10, -60); c.lineTo(cx + 60, -100); c.lineTo(cx + 180, 20); c.fill();
        c.fillStyle = H.rgba('#e8f0ff', k); c.beginPath(); c.moveTo(cx - 52, -78); c.lineTo(cx - 40, -90); c.lineTo(cx - 28, -78); c.fill(); c.beginPath(); c.moveTo(cx + 48, -88); c.lineTo(cx + 60, -100); c.lineTo(cx + 72, -88); c.fill();
        if (t > 50 && t < 150) for (let i = 0; i < 16; i++) { const x = cx - 50 + ((i * 29 + t * 7) % 100), y = -140 + ((i * 41 + t * 9) % 130); c.strokeStyle = H.rgba('#e8e0cc', 0.9); c.lineWidth = 0.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3, y + 9); c.stroke(); }
      },
    }),
  };
  MI.tadeo = {
    trait: ['faith', 'Escudo de la fe', 'Shield of Faith', 'Quieto, caminando o agachado, su escudo para los proyectiles que vienen de frente (no los enormes).', 'Standing, walking or crouching, his shield stops projectiles from the front (not huge ones).'],
    n: ['Arco', 'Bow', 'Mantén para tensar: la flecha vuela más lejos y pega más fuerte.', 'Hold to draw: the arrow flies farther and hits harder.'],
    s: ['Estrella errante', 'Wandering Star', 'Sale (inclínala ↑/↓) y regresa arrastrando al rival.', 'Flies out (tilt ↑/↓) and returns dragging the foe.'],
    u: ['Contienda por la fe', 'Contend for the Faith', 'Giro con la espada; en el suelo se carga, en el aire sube.', 'A sword spin; chargeable on the ground, rises in the air.'],
    d: ['Fuego de Sodoma', 'Fire of Sodom', 'Lanza un cántaro de azufre; ↓B otra vez lo hace estallar.', 'Throw a jar of sulfur; ↓B again detonates it.'],
  };
  CH.tadeo.trait = 'faith';
})();
