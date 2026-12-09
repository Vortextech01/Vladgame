// Super Bible Bros — personajes IX:
// San Bartolomé (sin engaño: higos, ídolos rotos, cielo abierto, la higuera),
// Santiago el Justo (luchador pesado de cadenas de golpes, puño perfecto con el tiempo justo, rabia y agarre en salto) y
// San Matías (elegido a suertes: fe como maná, hechizos de tres niveles, golpes críticos y un menú de suertes al azar).
(function () {
  'use strict';
  const hb = H.hb, P = H.pose, TAU = Math.PI * 2, clamp = H.clamp, lerp = H.lerp, sign = H.sign;
  const CH = H.CHARS;
  const shoot = H.shoot, countProj = H.countProj, hand = H.handPos, holdCharge = H.holdCharge, ground = H.groundBelow;
  const MI = (H.MOVEINFO = H.MOVEINFO || {});
  const { glow, strike, strikeF, foes, nearest, stickDir, gatherUltra, mainPlat, sfx } = H.K7;
  const bar = (g, f, k, col, y0) => {
    const y = f.y + (y0 || 2.4);
    g.fillStyle = 'rgba(10,0,6,.75)'; g.fillRect(f.x - 4.3, y - 0.3, 8.6, 1.6);
    g.fillStyle = col; g.fillRect(f.x - 4, y, 8 * clamp(k, 0, 1), 1);
  };

  // =====================================================================
  // SAN BARTOLOMÉ (Natanael) — «israelita sin engaño»: los contraataques no le funcionan.
  // Normales rápidas que encadenan, higos que rebotan, embestida que rompe ídolos (y escudos),
  // la escala de Jacob del cielo abierto (Jn 1:51) y una higuera que plantar.
  // =====================================================================
  CH.bartolome = {
    id: 'bartolome',
    name: ['San Bartolomé Apóstol', 'Saint Bartholomew the Apostle'],
    short: ['Bartolomé', 'Bartholomew'],
    title: ['Israelita sin engaño', 'An Israelite Without Guile'],
    bio: ['Es Natanael, de Caná de Galilea. Cuando Felipe lo llamó dudó: «¿De Nazaret puede salir algo bueno?», pero el Señor le dijo: «Antes de que Felipe te llamara, cuando estabas bajo la higuera, te vi», y él confesó: «Rabí, tú eres el Hijo de Dios» (Jn 1:45-49). Predicó en la India y en Armenia, donde murió mártir.', 'He is Nathanael, of Cana in Galilee. When Philip called him he doubted: “Can anything good come out of Nazareth?”, but the Lord told him: “Before Philip called you, when you were under the fig tree, I saw you”, and he confessed: “Rabbi, You are the Son of God” (Jn 1:45-49). He preached in India and Armenia, where he died a martyr.'],
    app: { skin: '#d8a478', hair: '#2a1a10', hairStyle: 'curly', beard: 'short', beardC: '#2a1a10', mustache: '#2a1a10', robe: '#b8282a', mantle: '#2a4a9a', robeLen: 0.5, belt: '#e0b84a', sleeve: '#b8282a', longSleeve: false, leg: '#2a4a9a', thigh: '#2a4a9a', boots: '#5a3a1a', foot: '#5a3a1a', halo: true, scale: 0.94 },
    alts: [{ robe: '#3a8a3a', sleeve: '#3a8a3a', mantle: '#2a3a6a', leg: '#2a3a6a', thigh: '#2a3a6a' }, { robe: '#e8e0cc', sleeve: '#e8e0cc', mantle: '#b8282a', leg: '#b8282a', thigh: '#b8282a' }],
    stats: { weight: 98, run: 2.05, dashInit: 2.1, air: 1.06, airAccel: 0.085, jumpV: 2.85, shortV: 1.8, djumpV: 2.6, grav: 0.11, fall: 2.0, ff: 3.0 },
    style: 'fist', speed: 0.84, power: 0.94,
    normals: {
      jab1: { anim: 'punch', T: 13, hits: [hb(2, 3, 'hF', 0.6, 0, 2.6, 2.5, 30, 8, 20)], next: ['jab2', 4], sfx: 'swing' },
      jab2: { anim: 'punch2', T: 14, hits: [hb(2, 3, 'hB', 0.6, 0, 2.6, 2.5, 30, 8, 20)], next: ['jab3', 4], sfx: 'swing' },
      jab3: { anim: 'kickJab', T: 26, hits: [hb(4, 6, 'fF', 0.5, 0, 3.2, 4.5, 361, 44, 104)], sfx: 'swing' },
      ftilt: { anim: 'kickF', T: 24, hits: [hb(5, 7, 'fF', 0.5, 0, 3.2, 8, 361, 30, 94)], sfx: 'swing' },
      // giro con la mano hacia arriba: ideal para encadenar
      utilt: { anim: 'uppercut', T: 24, hits: [hb(4, 9, 'hF', 0, -0.5, 3.3, 6, 100, 30, 120)], sfx: 'swing' },
      dtilt: { anim: 'lowKick', T: 20, hits: [hb(4, 6, 'fF', 0.5, 0, 2.9, 6, 80, 34, 90)], crouchEnd: true, sfx: 'swing' },
      dashatk: { anim: 'dashKick', T: 32, hits: [hb(4, 12, 'fF', 0.5, 0, 3.3, 8, 75, 40, 60)], vel: [[1, 12, 2.2, null]], keepVel: true, slideK: 0.6, sfx: 'swing' },
      // palma de fuego
      fsmash: { anim: 'smashPunch', T: 46, charge: 10, hits: [hb(13, 15, 'hF', 1, 0, 3.8, 17, 361, 30, 102, { fx: 'fire' }), hb(13, 15, 'eF', 0, 0, 2.6, 14, 361, 28, 96)], sfx: 'fire', drawFront(c, f) { if (f.mf >= 13 && f.mf <= 17) { const h = hand(f); glow(c, h[0] + f.F * 2, h[1], 6, '#ff9a2a', 0.8); } } },
      // cabezazo
      usmash: { anim: 'headUp', T: 42, charge: 7, armor: [8, 12], armorK: 50, hits: [hb(8, 12, 'head', 0, -1, 3.6, 14, 86, 32, 104, { fx: 'big' })], sfx: 'swingH' },
      dsmash: { anim: 'splits', T: 42, charge: 4, hits: [hb(6, 8, 'fF', 0.4, 0, 3.4, 11, 28, 30, 96), hb(12, 14, 'fB', -0.4, 0, 3.4, 13, 28, 30, 100, { g: 1, fx: 'big' })], sfx: 'swingH' },
      nair: { anim: 'nairKick', air: true, T: 34, landLag: 6, hits: [hb(3, 6, 'fF', 0.3, 0, 3.1, 8, 361, 20, 98), hb(7, 20, 'fF', 0.3, 0, 2.7, 5, 361, 10, 90)], sfx: 'swing' },
      // puñetazo de arriba abajo: la parte central lanza hacia abajo
      fair: { anim: 'hammer', air: true, T: 46, landLag: 16, hits: [hb(16, 17, 'hF', 0, 0.4, 3.2, 14, 280, 20, 88, { fx: 'big' }), hb(18, 20, 'hF', 0, 0, 3.4, 12, 361, 28, 96)], sfx: 'swingH' },
      bair: { anim: 'kickB', air: true, T: 28, landLag: 8, hits: [hb(5, 8, 'fB', -0.4, 0, 3.2, 10.5, 361, 20, 100)], sfx: 'swing' },
      // voltereta de poco empuje para encadenar
      uair: { anim: 'flipUp', air: true, T: 24, landLag: 5, hits: [hb(3, 7, 'fF', 0, 0, 3.2, 7, 75, 28, 100)], sfx: 'swing' },
      // barrena: varios golpes y remate
      dair: { anim: 'stomp', air: true, T: 40, landLag: 14, hits: [hb(6, 20, 'fF', 0, 0.5, 3, 1.4, 290, 10, 8, { rehit: 3 }), hb(21, 23, 'fF', 0, 0.5, 3.2, 5, 361, 32, 80, { g: 1 })], sfx: 'swing' },
    },
    throws: { b: { fxType: 'big', T: 44 } },
    // Israelita sin engaño (Jn 1:47): los contraataques no funcionan contra él
    noGuile: true,
    tick(f, M, tr) {},
    specials: {
      // Higos: rebotan por el suelo (máx. 2)
      nspec: {
        anim: 'point', T: 28, S: 9, E: 11, iasa: 20, sfx: 'swing',
        ai: { kind: 'proj', range: [14, 100], dy: [-8, 10] },
        frame(f, M, mf) {
          if (mf !== 9 || countProj(M, f, 'higo') >= 2) return;
          const h = hand(f);
          shoot(f, M, {
            kind: 'higo', x: h[0] + f.F * 2, y: h[1], vx: f.F * 2.0, vy: 0.6, grav: 0.12, r: 1.9, life: 100, bounce: 0.95, softHit: true, reflect: false,
            hit: { d: 7, a: 50, bk: 22, kg: 40 },
            onGround(p, q, M) { p.y = q.y - p.r * 0.5; p.vy = -1.7; p.bn = (p.bn || 0) + 1; if (p.bn > 5) p.kill(M); },
            onDie(p, M) { M.fx.burst(p.x, p.y, '#8a3a7a', 0.4); },
            drawFn(c, p) { drawFig(c, p.x, p.y, 1, p.t * 0.2); },
          });
        },
      },
      // Ídolos rotos: embestida con el hombro con superarmadura que revienta escudos
      // (la tradición cuenta que en Armenia los ídolos se quebraban ante él)
      sspec: {
        T: 46, S: 10, E: 24, sfx: 'swingH', armor: [6, 24], armorK: 80,
        pose: (f, mf) => (mf < 10 ? P({ t: -10, h: -4, fa1: -40, fa2: 60, ba1: -60, ba2: 70, fl1: 10, fl2: -20, bl1: -30, bl2: -20 }) : P({ t: 30, h: 6, fa1: 20, fa2: 90, ba1: -30, ba2: 100, fl1: 40, fl2: -30, bl1: -40, bl2: -20 })),
        hits: [hb(10, 22, 'body', 1.5, -1, 4.2, 12, 45, 46, 84, { fx: 'big', shieldDmg: 18 })],
        ai: { kind: 'dash', range: [6, 40] },
        start(f) { f.vx *= 0.3; },
        frame(f, M, mf) {
          if (mf < 10) { f.vx *= 0.8; return; }
          if (mf <= 22) { f.vx = f.F * 2.8; if (!f.ground) f.vy = Math.min(f.vy, 0.5); if (mf % 3 === 0) M.fx.dust(f.x, f.y, -f.F, 0.6); }
          else f.vx *= 0.75;
        },
        drawFront(c, f) { if (f.mf >= 10 && f.mf <= 22) glow(c, f.x + f.F * 4, f.y - 8, 7, '#ffe08a', 0.35); },
      },
      // Cielo abierto (Jn 1:51): una escala de luz por la que sube; los ángeles golpean a su paso
      uspec: {
        T: 50, S: 6, E: 34, ledge: 10, helpless: true, drift: 1.0, grav: 0, sfx: 'light',
        pose: (f, mf) => P({ t: -4, h: -12, fa1: 170 + (mf % 8 < 4 ? 0 : -30), fa2: 10, ba1: 150 - (mf % 8 < 4 ? 30 : 0), ba2: 10, fl1: mf % 8 < 4 ? 60 : 10, fl2: -80, bl1: mf % 8 < 4 ? -10 : 40, bl2: -70 }),
        ai: { kind: 'recover', up: 82, side: 26 },
        start(f) { f.mvar.once = new Set(); f.vx *= 0.4; f.mvar.x0 = f.x; f.mvar.y0 = f.y; },
        frame(f, M, mf) {
          if (mf < 6) { f.vy = Math.min(f.vy, 0) * 0.3; return; }
          if (mf <= 34) {
            f.vy = -3.0; f.ground = null; f.vx = lerp(f.vx, f.ix * 0.9, 0.15);
            if (mf % 6 === 0) { f.mvar.once.clear(); sfx('harp'); }
            strikeF(f, M, 0, -9, 6.5, { d: 3, a: 88, bk: 40, kg: 22, fx: 'light' }, f.mvar.once);
            if (mf === 34) strikeF(f, M, 0, -10, 7, { d: 6, a: 80, bk: 52, kg: 90, fx: 'light' });
          }
        },
        drawBack(c, f) {
          if (f.state !== 'attack' || f.mf < 6) return;
          // la escala de Jacob
          const x = f.mvar.x0, y0 = f.mvar.y0 + 2, top = Math.min(f.y - 24, y0 - 20), a = Math.min(1, (f.mf - 6) / 6) * (f.mf > 40 ? (50 - f.mf) / 10 : 1);
          c.save(); c.globalAlpha = 0.75 * Math.max(0, a);
          glow(c, x, (y0 + top) / 2, 18, '#fff4c0', 0.25);
          c.strokeStyle = '#ffe9a0'; c.lineWidth = 0.7;
          c.beginPath(); c.moveTo(x - 3, y0); c.lineTo(x - 3, top); c.moveTo(x + 3, y0); c.lineTo(x + 3, top); c.stroke();
          for (let y = y0; y > top; y -= 3.4) { c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x + 3, y); c.stroke(); }
          // ángeles que suben y bajan
          for (let i = 0; i < 3; i++) {
            const k = ((f.mf * 0.03 + i / 3) % 1), ay = i % 2 ? y0 - (y0 - top) * k : top + (y0 - top) * k, ax = x + (i % 2 ? 6 : -6);
            c.fillStyle = '#fffbe8'; c.beginPath(); c.ellipse(ax, ay, 1.2, 2, 0, 0, TAU); c.fill();
            c.beginPath(); c.moveTo(ax, ay - 1); c.lineTo(ax - 2.6, ay - 2.6); c.lineTo(ax - 1, ay); c.moveTo(ax, ay - 1); c.lineTo(ax + 2.6, ay - 2.6); c.lineTo(ax + 1, ay); c.fill();
          }
          c.restore();
        },
      },
      // Bajo la higuera: planta una higuera (máx. 1). Deja caer higos sobre los rivales que pasan
      // debajo, y a Bartolomé, sentado a su sombra, lo cura poco a poco.
      dspec: {
        anim: 'throwD', T: 34, S: 12, E: 12, iasa: 28, sfx: 'rock',
        ai: { kind: 'trap', range: [0, 36] },
        frame(f, M, mf) {
          if (mf !== 12) return;
          const q = ground(M, f.x, f.y - 2);
          if (!q || Math.abs(q.y - f.y) > 6) { M.fx.spark(f.x, f.y, '#4a8a3a', 0.5); return; }
          for (const p of M.projs) if (p.owner === f && p.kind === 'higuera') p.life = Math.min(p.life, 20);
          shoot(f, M, {
            kind: 'higuera', x: f.x, y: q.y, vx: 0, vy: 0, r: 8, life: 600, solid: false, reflect: false, hit: null, cd: 0,
            update(p, M) {
              if (p.cd > 0) p.cd--;
              // higos para los rivales que pasan debajo
              for (const v of foes(M, f)) {
                if (p.cd > 0 || !v.canBeHit()) continue;
                if (Math.abs(v.x - p.x) > 9 || v.y < p.y - 20 || v.y > p.y + 3) continue;
                p.cd = 40;
                shoot(f, M, {
                  kind: 'higoCae', x: v.x + H.rand(-1, 1), y: p.y - 20, vx: 0, vy: 0.6, grav: 0.18, r: 1.8, life: 40, softHit: true, reflect: false,
                  hit: { d: 5, a: 70, bk: 26, kg: 30 },
                  onGround(h, q2, M) { h.kill(M); },
                  drawFn(c, h) { drawFig(c, h.x, h.y, 1, 0); },
                });
              }
              // sombra que cura
              if (Math.abs(f.x - p.x) < 9 && Math.abs(f.y - p.y) < 3 && f.ground && p.t % 50 === 0 && f.damage > 0) {
                f.damage = Math.max(0, f.damage - 1);
                M.fx.add({ k: 'dot', x: f.x, y: f.y - 10, vx: 0, vy: -0.5, life: 20, max: 20, r: 0.8, c: '#9affc0' });
              }
            },
            drawFn(c, p) {
              const g = Math.min(1, p.t / 18), a = Math.min(1, p.life / 30);
              c.save(); c.globalAlpha = a;
              c.fillStyle = '#5a3a1a'; c.fillRect(p.x - 0.8, p.y - 14 * g, 1.6, 14 * g);
              c.strokeStyle = '#5a3a1a'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(p.x, p.y - 10 * g); c.lineTo(p.x - 4 * g, p.y - 15 * g); c.moveTo(p.x, p.y - 11 * g); c.lineTo(p.x + 4 * g, p.y - 16 * g); c.stroke();
              for (const [dx, dy, r] of [[-5, -17, 4.2], [0, -20, 5], [5, -17, 4.2], [-2.5, -15, 3.5], [3, -14.5, 3.4]]) {
                c.fillStyle = r > 4.5 ? '#3a7a2a' : '#4a8a3a'; c.beginPath(); c.ellipse(p.x + dx * g, p.y + dy * g, r * g, r * 0.7 * g, 0, 0, TAU); c.fill();
              }
              if (g >= 1) for (const [dx, dy] of [[-4, -16], [2, -19], [5, -15.5], [-1, -14]]) drawFig(c, p.x + dx, p.y + dy, 0.6, 0);
              c.restore();
            },
          });
          M.fx.burst(f.x, q.y - 2, '#4a8a3a', 0.6);
        },
      },
    },
    ultra: gatherUltra({
      name: ['Veréis el cielo abierto', 'You Shall See Heaven Open'],
      line: ['«Veréis el cielo abierto, y a los ángeles de Dios subir y bajar»', '“You shall see heaven open, and the angels of God ascending and descending”'],
      hit: { d: 30, a: 70, bk: 82, kg: 92 }, fx: 'light', sfx: 'harp',
      pose: (t) => P({ fa1: 160, fa2: 10, ba1: 150, ba2: 20, t: -4, h: -10 }),
      draw(c, d, t) {
        const cx = d.cx, k = clamp((t - 10) / 30, 0, 1);
        c.save(); c.globalAlpha = 0.55 * k; c.fillStyle = '#0a0a1a'; c.fillRect(cx - 240, -200, 480, 260); c.restore();
        // el cielo se abre
        const w = 70 * k;
        glow(c, cx, -150, 90 * k, '#fff4c0', 0.6);
        c.fillStyle = H.rgba('#fff8e0', 0.8 * k); c.beginPath(); c.moveTo(cx - w, -200); c.lineTo(cx + w, -200); c.lineTo(cx + w * 0.3, -40); c.lineTo(cx - w * 0.3, -40); c.fill();
        // ángeles que suben y bajan por la luz
        for (let i = 0; i < 8; i++) {
          const kk = ((t * 0.012 + i / 8) % 1), y = i % 2 ? -40 - 150 * kk : -190 + 150 * kk, x = cx + (i % 4 - 1.5) * 18;
          c.fillStyle = H.rgba('#ffffff', 0.9 * k); c.beginPath(); c.ellipse(x, y, 3, 5, 0, 0, TAU); c.fill();
          c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x - 8, y - 7); c.lineTo(x - 3, y + 1); c.moveTo(x, y - 2); c.lineTo(x + 8, y - 7); c.lineTo(x + 3, y + 1); c.fill();
        }
      },
    }),
  };
  function drawFig(c, x, y, k, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(k, k);
    c.fillStyle = '#2a0e1e'; c.beginPath(); c.ellipse(0, 0.2, 1.9, 2.1, 0, 0, TAU); c.fill();
    c.fillStyle = '#6a2a5a'; c.beginPath(); c.ellipse(0, 0.2, 1.5, 1.7, 0, 0, TAU); c.fill();
    c.fillStyle = '#9a5a8a'; c.beginPath(); c.arc(-0.5, -0.3, 0.55, 0, TAU); c.fill();
    c.fillStyle = '#3a6a2a'; c.fillRect(-0.3, -2.4, 0.6, 1);
    c.restore();
  }
  MI.bartolome = {
    trait: ['guile', 'Sin engaño', 'Without Guile', '«Un israelita en quien no hay engaño» (Jn 1:47): los contraataques no funcionan contra él. Golpes rápidos que encadenan.', '“An Israelite in whom is no guile” (Jn 1:47): counters do not work against him. Fast attacks that chain well.'],
    n: ['Higos', 'Figs', 'Higos que rebotan por el suelo (máx. 2).', 'Figs that bounce along the ground (max 2).'],
    s: ['Ídolos rotos', 'Broken Idols', 'Embestida con el hombro con superarmadura que revienta escudos.', 'A super-armored shoulder charge that wrecks shields.'],
    u: ['Cielo abierto', 'Heaven Opened', 'Sube por una escala de luz; los ángeles golpean al pasar.', 'Climb a ladder of light; the angels strike on the way.'],
    d: ['Bajo la higuera', 'Under the Fig Tree', 'Planta una higuera: deja caer higos sobre los rivales y te cura a su sombra.', 'Plant a fig tree: it drops figs on foes and heals you in its shade.'],
  };
  CH.bartolome.trait = 'guile';

  // =====================================================================
  // SANTIAGO EL JUSTO, hermano del Señor — pesado, de cadenas de golpes. Rodillas de camello:
  // agachado (y orando) aguanta golpes flojos. Celo santo al pasar de 100 %. La oración del justo hace
  // caer luz sobre el rival; «fe y obras», con el tiempo justo, sale de oro. Pináculo del Templo y
  // un agarre en salto que estrella al rival. Garrote de batanero en su smash.
  // =====================================================================
  CH.santiagojusto = {
    id: 'santiagojusto',
    name: ['Santiago el Justo', 'James the Just'],
    short: ['Santiago el Justo', 'James the Just'],
    card: ['Santiago el Justo', 'James the Just'],
    title: ['Hermano del Señor', 'Brother of the Lord'],
    bio: ['Primer obispo de Jerusalén y autor de la Carta de Santiago: «la fe sin obras está muerta» (Sant 2:26) y «la oración eficaz del justo puede mucho» (Sant 5:16). Rezaba tanto en el Templo que sus rodillas se volvieron duras como las de un camello. Lo arrojaron desde el pináculo del Templo y murió mártir perdonando a sus verdugos.', 'First bishop of Jerusalem and author of the Letter of James: “faith without works is dead” (Jas 2:26) and “the effective prayer of a righteous man avails much” (Jas 5:16). He prayed so much in the Temple that his knees grew hard as a camel\'s. He was thrown from the pinnacle of the Temple and died a martyr forgiving his killers.'],
    app: { skin: '#cfa07a', hair: '#1e140c', hairStyle: 'long', beard: 'long', beardC: '#1e140c', robe: '#efe6cc', omophorion: true, trim: '#d8a830', crossC: '#8a1a2a', robeLen: 0.6, belt: '#5a3a1a', sleeve: '#efe6cc', longSleeve: false, leg: '#3a2a1a', boots: '#3a2a1a', foot: '#3a2a1a', bracer: '#8a1a2a', bulk: 1.18, scale: 1.06, halo: true },
    alts: [{ robe: '#2a2a3a', sleeve: '#2a2a3a', crossC: '#e0b84a' }, { robe: '#8a1a2a', sleeve: '#8a1a2a', crossC: '#efe6cc' }],
    stats: { weight: 118, run: 1.7, dashInit: 1.8, air: 0.92, jumpV: 2.55, djumpV: 2.3, grav: 0.118, fall: 2.15, ff: 3.2 },
    style: 'fist', speed: 1.0, power: 1.03,
    normals: {
      // 1-2 y patada giratoria
      jab1: { anim: 'punch', T: 15, hits: [hb(3, 4, 'hF', 0.6, 0, 2.8, 3, 30, 10, 22)], next: ['jab2', 5], sfx: 'swing' },
      jab2: { anim: 'punch2', T: 16, hits: [hb(3, 4, 'hB', 0.6, 0, 2.8, 3, 30, 10, 22)], next: ['jab3', 5], sfx: 'swing' },
      jab3: { anim: 'kickF', T: 30, hits: [hb(6, 8, 'fF', 0.5, 0, 3.4, 7, 361, 44, 108, { fx: 'big' })], sfx: 'swingH' },
      // cadena de tres: patada baja, patada alta y talón (vuelve a pulsar Ataque)
      ftilt: { anim: 'lowKick', T: 24, hits: [hb(5, 7, 'fF', 0.5, 0, 3, 5, 361, 14, 18)], next: ['ftilt2', 9], sfx: 'swing' },
      ftilt2: { anim: 'kickF', T: 24, hits: [hb(5, 7, 'fF', 0.5, -1, 3.2, 5, 361, 14, 18)], next: ['ftilt3', 9], sfx: 'swing' },
      ftilt3: { anim: 'flipUp', T: 34, hits: [hb(8, 11, 'fF', 0, 0, 3.6, 9, 60, 46, 100, { fx: 'big' })], sfx: 'swingH' },
      utilt: { anim: 'kickF', T: 30, pose: (f, mf) => H.animAt('flipUp', mf, 6, 11, 30, {}), hits: [hb(6, 11, 'fF', 0, -1, 3.4, 9, 85, 40, 108)], sfx: 'swing' },
      // puñetazo agachado
      dtilt: { anim: 'punch', T: 18, pose: (f, mf) => { const p = H.animAt('punch', mf, 3, 5, 18, {}); p.y = (p.y || 0) + 3; return p; }, hits: [hb(3, 5, 'hF', 0.6, 1.5, 2.8, 4, 40, 20, 40)], crouchEnd: true, sfx: 'swing' },
      // rodilla voladora
      dashatk: { anim: 'dashKick', T: 38, hits: [hb(6, 9, 'kF', 0.5, 0, 3.6, 12, 55, 54, 80, { fx: 'big' }), hb(10, 16, 'kF', 0.5, 0, 3, 8, 55, 40, 70)], vel: [[1, 14, 2.2, null]], keepVel: true, slideK: 0.5, sfx: 'swingH' },
      // el garrote de batanero con el que lo martirizaron
      fsmash: { anim: 'swingOver', T: 54, charge: 12, armor: [10, 17], armorK: 70, wpn: 'garrote', hits: [hb(17, 19, 'wT', 0.4, 0, 3.8, 20, 361, 34, 100, { fx: 'big' }), hb(17, 19, 'wM', 0, 0, 2.8, 16, 361, 30, 96)], sfx: 'swingH' },
      usmash: { anim: 'uppercut', T: 48, charge: 8, hits: [hb(11, 15, 'hF', 0, -1, 3.8, 17, 90, 34, 100, { fx: 'big' })], sfx: 'swingH' },
      dsmash: { anim: 'splits', T: 48, charge: 5, hits: [hb(9, 11, 'fF', 0.5, 0, 3.6, 15, 25, 30, 96, { fx: 'big' }), hb(9, 11, 'fB', -0.5, 0, 3.6, 15, 25, 30, 96, { g: 1 })], sfx: 'swingH' },
      nair: { anim: 'nairKick', air: true, T: 36, landLag: 9, hits: [hb(5, 8, 'fF', 0.3, 0, 3.3, 11, 361, 22, 100), hb(9, 18, 'fF', 0.3, 0, 2.8, 7, 361, 12, 92)], sfx: 'swing' },
      fair: { anim: 'kickF', air: true, T: 34, landLag: 10, hits: [hb(6, 8, 'fF', 0.4, 0, 3.2, 6, 361, 14, 30), hb(12, 14, 'fF', 0.4, 0, 3.4, 9, 361, 30, 98, { g: 1 })], sfx: 'swing' },
      bair: { anim: 'kickB', air: true, T: 36, landLag: 12, hits: [hb(9, 11, 'fB', -0.4, 0, 3.6, 16, 361, 26, 104, { fx: 'big' })], sfx: 'swingH' },
      uair: { anim: 'flipUp', air: true, T: 30, landLag: 8, hits: [hb(5, 9, 'fF', 0, 0, 3.4, 10, 80, 32, 112)], sfx: 'swing' },
      dair: { anim: 'stomp', air: true, T: 44, landLag: 18, hits: [hb(14, 17, 'fF', 0, 0.5, 3.6, 15, 275, 30, 92, { fx: 'big' }), hb(14, 17, 'fB', 0, 0.5, 3.4, 14, 275, 28, 90)], sfx: 'swingH' },
    },
    tick(f, M, tr) {
      // rodillas de camello: agachado aguanta golpes flojos
      if (f.state === 'crouch') f.armor = Math.max(f.armor || 0, 32);
      // rabia
      const rage = f.damage >= 100 && f.isAlive() && f.state !== 'respawn';
      if (rage && !tr.rage) { tr.rage = 1; M.fx.text(f.x, f.y - 24, H.L('¡Celo santo!', 'Holy Zeal!'), '#ff7050', 5, 50); sfx('fire'); }
      if (!rage) tr.rage = 0;
      if (tr.rage && f.t % 5 === 0) M.fx.add({ k: 'dot', x: f.x + H.rand(-4, 4), y: f.y - H.rand(2, 16), vx: 0, vy: -0.5, life: 14, max: 14, r: 0.7, c: '#ff5a3a' });
    },
    powerFn: (f, tr) => (tr.rage ? 1.15 : 1),
    drawTrait(g, f, M, tr) { if (f.state === 'crouch') glow(g, f.x, f.y - 2, 6, '#e0b84a', 0.3); },
    specials: {
      // La oración del justo (Sant 5:16-18): se arrodilla a orar (mantén para más fuerza) y un
      // rayo de luz cae del cielo sobre el rival más cercano, como el fuego que pidió Elías
      nspec: {
        T: 50, S: 14, E: 16, iasa: 40, sfx: 'light',
        pose: (f, mf) => P({ t: 4, h: 6, y: 3, fa1: 150, fa2: 30, ba1: 150, ba2: 30, fl1: 80, fl2: -120, bl1: -20, bl2: -100 }),
        ai: { kind: 'proj', range: [10, 120], dy: [-40, 30], charge: 40 },
        frame(f, M, mf) {
          if (!f.ground) f.vy = Math.min(f.vy, 0.4);
          f.armor = Math.max(f.armor || 0, 32);
          if (holdCharge(f, mf, 12, 60)) { if (f.mvar.ch % 10 === 0) M.fx.add({ k: 'dot', x: f.x + H.rand(-3, 3), y: f.y - 14, vx: 0, vy: -0.8, life: 20, max: 20, r: 0.8, c: '#fff4c0' }); return; }
          if (mf !== 14) return;
          const tg = nearest(M, f), ch = f.mvar.ch || 0;
          const x = tg && Math.abs(tg.x - f.x) < 110 ? tg.x : f.x + f.F * 30;
          const q = ground(M, x, (tg ? tg.y : f.y) - 4), gy = q ? q.y : (tg ? tg.y : f.y);
          const k = ch / 60;
          shoot(f, M, {
            kind: 'oracion', x, y: gy, vx: 0, vy: 0, r: 3, life: 40, solid: false, reflect: false, pierce: 9, hit: null,
            update(p, M) {
              if (p.t === 18) {
                p.hit = { d: 8 + k * 8, a: 80, bk: 40 + k * 14, kg: 70 + k * 12, fx: 'light', lag: 1.2 };
                p.r = 4.5 + k; p.y = gy - 6; M.shake(3 + k * 3); sfx('light'); sfx('hit', 1 + k);
              }
              if (p.t > 24) p.hit = null;
            },
            drawFn(c, p) {
              if (p.t < 18) {
                // señal en el suelo
                c.strokeStyle = H.rgba('#fff4c0', 0.4 + 0.4 * Math.sin(p.t * 0.8)); c.lineWidth = 0.5;
                c.beginPath(); c.ellipse(p.x, gy, 4 + k, 1.2, 0, 0, TAU); c.stroke();
                return;
              }
              const a = 1 - (p.t - 18) / 22, w = (2.5 + k * 1.5) * a;
              glow(c, p.x, gy - 8, 10 + k * 4, '#fff4c0', 0.6 * a);
              c.fillStyle = H.rgba('#fff8e0', 0.85 * a); c.fillRect(p.x - w, gy - 120, w * 2, 120);
              c.fillStyle = H.rgba('#ffe08a', 0.9 * a); c.fillRect(p.x - w * 0.4, gy - 120, w * 0.8, 120);
            },
          });
        },
        drawBack(c, f) { if (f.mf <= 14) glow(c, f.x, f.y - 10, 8 + (f.mvar.ch || 0) * 0.1, '#fff4c0', 0.3); },
      },
      // Fe y obras (Sant 2:18): avanza y lanza un gancho; pulsa Ataque o B justo antes del golpe para la versión de oro
      sspec: {
        anim: 'uppercut', T: 40, S: 9, E: 12, sfx: 'swingH',
        vel: [[1, 8, 2.6, null]], keepVel: true, slideK: 0.6,
        ai: { kind: 'dash', range: [6, 36] },
        start(f) { f.use('special'); f.use('attack'); f.mvar.ewgf = f.cpu && H.chance(0.35); },
        frame(f, M, mf) {
          if (mf >= 5 && mf <= 8 && (f.pressed('attack') || f.pressed('special'))) { f.use('attack'); f.use('special'); f.mvar.ewgf = true; }
          if (!f.ground) f.vy = Math.min(f.vy, 0.4);
          if (mf === 9) {
            const e = f.mvar.ewgf;
            const n = strikeF(f, M, 5, -9, e ? 6 : 5, e ? { d: 15, a: 82, bk: 52, kg: 80, fx: 'gold', lag: 1.6 } : { d: 9, a: 75, bk: 40, kg: 76, fx: 'big' });
            if (e) { M.fx.ring(f.x + f.F * 5, f.y - 9, '#ffe08a', 8); M.fx.text(f.x, f.y - 22, H.L('¡Fe con obras!', 'Faith with works!'), '#ffe08a', 4, 40); sfx('light'); if (n) { M.slow = Math.max(M.slow, 10); f.lag = 0; } }
          }
        },
        drawFront(c, f) { if (f.mvar.ewgf && f.mf >= 8 && f.mf <= 14) { const h = hand(f); glow(c, h[0], h[1], 7, '#ffe08a', 0.85); glow(c, h[0], h[1], 3, '#ffffff', 0.9); } },
      },
      // Pináculo del Templo: sube con fuerza; vuelve a pulsar B para caer con la rodilla
      uspec: {
        T: 70, S: 3, E: 60, ledge: 18, helpless: true, drift: 0.9, grav: 0, sfx: 'wind',
        pose: (f, mf) => (f.mvar.dive ? P({ t: 30, fa1: -30, ba1: -20, fl1: 80, fl2: -150, bl1: -10, bl2: -30 }) : P({ t: -6, h: -10, fa1: 170, fa2: 0, ba1: 165, ba2: 0, fl1: 20, fl2: -40, bl1: -10, bl2: -30 })),
        ai: { kind: 'recover', up: 76, side: 30 },
        start(f) { f.vx *= 0.4; f.mvar.once = new Set(); },
        frame(f, M, mf) {
          if (!f.mvar.dive) {
            if (mf <= 20) { f.vy = -3.4 + mf * 0.06; f.airDrift(0.8); if (mf % 3 === 0) strikeF(f, M, 0, -10, 7, { d: 3, a: 88, bk: 24, kg: 10 }, null); }
            if (mf === 20) strikeF(f, M, 0, -12, 8, { d: 6, a: 80, bk: 46, kg: 88, fx: 'big' });
            if (mf > 20) f.vy = Math.min(f.vy + 0.12, 1.2);
            const want = (mf > 12 && f.pressed('special')) || (f.cpu && mf === 24 && nearest(M, f) && nearest(M, f).y > f.y + 6 && ground(M, f.x + f.F * 30, f.y));
            if (want && mf < 50) { f.use('special'); f.mvar.dive = mf; sfx('swingH'); }
            return;
          }
          // en picado con la rodilla
          f.vx = f.F * 2.6; f.vy = 3.4;
          strikeF(f, M, 3, -2, 5, { d: 13, a: 290, bk: 30, kg: 84, fx: 'big' }, f.mvar.once);
          if (mf > f.mvar.dive + 30) f.setState('helpless');
        },
        land(f, M) { if (!f.mvar.dive) return; M.fx.dust(f.x, f.y, f.F, 1.3); M.shake(4); f.setState('land'); f.lag = 20; return true; },
        drawBack(c, f) { if (f.mf < 22 && !f.mvar.dive) glow(c, f.x, f.y - 10, 9, '#fff4c0', 0.3); },
      },
      // Rodillas de camello: salta hacia delante; si atrapa al rival, lo estrella contra el suelo
      dspec: {
        T: 54, S: 8, E: 26, sfx: 'swing',
        pose: (f, mf) => P({ t: 16, fa1: 120, fa2: 20, ba1: 110, ba2: 20, fl1: 60, fl2: -100, bl1: 10, bl2: -60 }),
        hits: [hb(8, 26, 'hF', 1, 0, 3.6, 0, 0, 0, 0, { grab: true, auto: 'camelloTiro' })],
        ai: { kind: 'cmdgrab', range: [10, 34] },
        start(f) { if (f.ground) { f.vy = -2.2; f.ground = null; } f.vx = f.F * 1.9; },
        frame(f, M, mf) { if (mf > 26) f.vx *= 0.9; },
        land(f, M) { if (f.mf < 10) return; f.setState('land'); f.lag = 18; M.fx.dust(f.x, f.y, f.F, 1); return true; },
      },
      camelloTiro: H.mv(H.mkThrow('throwD', 12, 80, 70, 40, false, {
        rel: 22, T: 46, fxType: 'big',
        after: (f, v, M) => { M.shake(8); M.fx.dust(v.x, v.y, 0, 1.6); M.fx.text(v.x, v.y - 20, H.L('¡De rodillas!', 'To your knees!'), '#e0b84a', 4, 40); },
      })),
    },
    ultra: gatherUltra({
      name: ['El Justo', 'The Just One'],
      line: ['«La fe sin obras está muerta»', '“Faith without works is dead”'],
      hit: { d: 32, a: 70, bk: 84, kg: 92 }, fx: 'big', sfx: 'swingH',
      pose: (t) => (t % 20 < 10 ? P({ t: 10, fa1: 90, fa2: 0, ba1: -30, ba2: 60, w: 90 }) : P({ t: 10, fa1: -20, fa2: 60, ba1: 90, ba2: 0, w: 90 })),
      draw(c, d, t) {
        const cx = d.cx, k = clamp((t - 10) / 30, 0, 1);
        c.save(); c.globalAlpha = 0.55 * k; c.fillStyle = '#1a0a08'; c.fillRect(cx - 240, -200, 480, 260); c.restore();
        // el pináculo del Templo
        c.fillStyle = H.rgba('#d8c8a0', k); c.fillRect(cx - 70, -130, 24, 130); c.fillRect(cx - 74, -134, 32, 6);
        c.fillStyle = H.rgba('#e0b84a', k); c.beginPath(); c.moveTo(cx - 74, -134); c.lineTo(cx - 58, -150); c.lineTo(cx - 42, -134); c.fill();
        if (t > 60 && t < 150 && t % 14 < 7) glow(c, cx, -24, 30, '#ff7050', 0.6);
      },
    }),
  };
  MI.santiagojusto = {
    trait: ['camel', 'Rodillas de camello', "Camel's Knees", 'Pesado, de cadenas de golpes (ftilt ×3). Agachado aguanta golpes flojos. Pasando de 100 %, celo santo: +15 % de fuerza.', 'Heavy, with attack strings (ftilt ×3). Crouching shrugs off weak hits. Above 100%, holy zeal: +15% power.'],
    n: ['La oración del justo', 'The Prayer of the Righteous', 'Se arrodilla a orar (mantén para más fuerza): cae un rayo de luz sobre el rival más cercano.', 'Kneels to pray (hold for more power): a beam of light falls on the nearest foe.'],
    s: ['Fe y obras', 'Faith and Works', 'Gancho en carrera. Pulsa Ataque o B justo antes del golpe: versión de oro, mucho más fuerte.', 'A dashing uppercut. Press Attack or B just before it lands: golden version, much stronger.'],
    u: ['Pináculo del Templo', 'Pinnacle of the Temple', 'Sube con fuerza; B otra vez para caer en picado con la rodilla.', 'Rise powerfully; B again to dive down knee-first.'],
    d: ['De rodillas', 'To Your Knees', 'Salta hacia delante; si atrapa al rival, lo estrella contra el suelo.', 'Leap forward; if it catches the foe, slam them into the ground.'],
  };
  CH.santiagojusto.trait = 'camel';

  // =====================================================================
  // SAN MATÍAS — elegido a suertes. FE (maná) para sus hechizos de tres niveles (mantén B):
  // fuego de Pentecostés, relámpago y viento recio. Sus smash pueden ser críticos (1 de 8).
  // ↓B abre el MENÚ DE SUERTES: cuatro opciones al azar; elige con la dirección y B (Escudo cancela).
  // =====================================================================
  const lvOf = (ch) => (ch >= 45 ? 3 : ch >= 18 ? 2 : 1);
  function spend(f, M, cost) {
    const tr = f.tr;
    if ((tr.mp || 0) < cost) { M.fx.text(f.x, f.y - 20, H.L('Falta fe', 'Not enough faith'), '#a8b8d8', 3, 36); M.fx.add({ k: 'dot', x: f.x + f.F * 4, y: f.y - 8, vx: 0, vy: -0.3, life: 20, max: 20, r: 1.6, c: '#8a8a9a' }); sfx('shield'); return false; }
    tr.mp -= cost; return true;
  }
  function affordable(f, lv, costs) { while (lv > 1 && (f.tr.mp || 0) < costs[lv - 1]) lv--; return lv; }
  function buff(f, M, key, T, txt, col) { const tr = f.tr; tr[key] = T; M.fx.text(f.x, f.y - 24, txt, col, 4, 50); M.fx.ring(f.x, f.y - 8, col, 11); }
  // las suertes
  const SUERTES = [
    { id: 'sana', n: ['Sanación', 'Healing'], c: 14, col: '#8affb0', run(f, M) { f.damage = Math.max(0, f.damage - 18); M.fx.burst(f.x, f.y - 8, '#8affb0', 1); sfx('harp'); } },
    { id: 'fuerza', n: ['Fortaleza', 'Fortitude'], c: 16, col: '#ff9a5a', run(f, M) { buff(f, M, 'powT', 600, H.L('¡Fortaleza!', 'Fortitude!'), '#ff9a5a'); sfx('fire'); } },
    { id: 'coraza', n: ['Coraza', 'Breastplate'], c: 18, col: '#c8d8f0', run(f, M) { buff(f, M, 'armT', 360, H.L('¡Coraza de la fe!', 'Breastplate of Faith!'), '#c8d8f0'); sfx('shield'); } },
    { id: 'prisa', n: ['Presteza', 'Swiftness'], c: 12, col: '#a8f0ff', run(f, M) { buff(f, M, 'spdT', 600, H.L('¡Presteza!', 'Swiftness!'), '#a8f0ff'); sfx('wind'); } },
    { id: 'piedras', n: ['Lluvia de piedras', 'Rain of Stones'], c: 16, col: '#c8b898', run(f, M) {
      for (let i = 0; i < 6; i++) shoot(f, M, { kind: 'piedra', x: f.x + f.F * (14 + i * 9), y: f.y - 80 - i * 10, vx: 0, vy: 1.8, grav: 0.05, r: 2.2, life: 90, softHit: false, reflect: false, hit: { d: 6, a: 290, bk: 20, kg: 50, fx: 'big' },
        drawFn(c, p) { c.fillStyle = '#8a7a6a'; c.beginPath(); c.arc(p.x, p.y, 2.2, 0, TAU); c.fill(); c.fillStyle = '#a89a88'; c.beginPath(); c.arc(p.x - 0.6, p.y - 0.6, 0.8, 0, TAU); c.fill(); } });
      sfx('swingH');
    } },
    { id: 'hacha', n: ['Hachazo', 'Axe Blow'], c: 30, col: '#ffd040', run(f, M) { f.startMove('hachazo'); return true; } },
    { id: 'traslado', n: ['Traslado', 'Translation'], c: 10, col: '#e8e0ff', run(f, M) {
      const q = mainPlat(M); if (!q) return;
      M.fx.burst(f.x, f.y - 8, '#e8e0ff', 0.9); f.x = (q.x1 + q.x2) / 2 + H.rand(-20, 20); f.y = q.y - 40; f.vx = f.vy = 0; f.ground = null; f.jumps = Math.max(f.jumps, 1); M.fx.burst(f.x, f.y - 8, '#e8e0ff', 0.9); sfx('light');
    } },
    { id: 'concentra', n: ['Concentración', 'Focus'], c: 10, col: '#ffe08a', run(f, M) { buff(f, M, 'focus', 900, H.L('¡Concentración!', 'Focus!'), '#ffe08a'); } },
    { id: 'estruendo', n: ['Estruendo', 'Thunderclap'], c: 22, col: '#ff7050', run(f, M) { strike(f, M, f.x, f.y - 8, 16, { d: 16, a: 60, bk: 50, kg: 84, fx: 'fire' }); M.fx.burst(f.x, f.y - 8, '#ff7050', 1.8); M.shake(8); sfx('fire'); sfx('hit', 2); } },
    { id: 'azar', n: ['¡A suertes!', 'Cast Lots!'], c: 6, col: '#ffffff', run(f, M) {
      const o = H.pick(SUERTES.filter((s) => s.id !== 'azar' && s.id !== 'hacha'));
      M.fx.text(f.x, f.y - 30, H.T(o.n), o.col, 3, 50); return o.run(f, M);
    } },
  ];
  const MENU_DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  CH.matias = {
    id: 'matias',
    name: ['San Matías Apóstol', 'Saint Matthias the Apostle'],
    short: ['Matías', 'Matthias'],
    title: ['Elegido a suertes', 'Chosen by Lot'],
    bio: ['Discípulo del Señor desde el bautismo de Juan. Tras la Ascensión, los Once echaron suertes entre él y José Barsabás, «y la suerte cayó sobre Matías, y fue contado con los once apóstoles» (Hch 1:26). Estuvo en Pentecostés, predicó en Judea y más allá, y murió mártir: apedreado y decapitado con un hacha.', 'A disciple of the Lord from the baptism of John. After the Ascension, the Eleven cast lots between him and Joseph Barsabbas, “and the lot fell on Matthias, and he was numbered with the eleven apostles” (Acts 1:26). He was there at Pentecost, preached in Judea and beyond, and died a martyr: stoned and beheaded with an axe.'],
    app: { skin: '#dcae88', hair: '#5a3a1a', hairStyle: 'short', beard: 'short', beardC: '#5a3a1a', robe: '#3a5aa8', mantle: '#d8a840', robeLen: 0.6, belt: '#6a4022', sleeve: '#3a5aa8', longSleeve: true, leg: '#4a3a2a', boots: '#6a4022', foot: '#6a4022', bracer: '#6a4022', halo: true, wpn: 'axe' },
    alts: [{ robe: '#7a2a2a', sleeve: '#7a2a2a', mantle: '#e8e0cc' }, { robe: '#3a6a3a', sleeve: '#3a6a3a', mantle: '#c8402a' }],
    stats: { weight: 100, run: 1.85, dashInit: 1.95, air: 1.0, jumpV: 2.7, djumpV: 2.5, grav: 0.108, fall: 1.95, ff: 2.9 },
    style: 'sword', speed: 1.02, power: 1.0,
    normals: {
      jab1: { anim: 'swingF', T: 17, hits: [hb(4, 5, 'wT', 0, 0, 3, 3, 30, 10, 22)], next: ['jab2', 6], sfx: 'swing' },
      jab2: { anim: 'backhand', T: 18, hits: [hb(4, 5, 'wT', 0, 0, 3, 3, 30, 10, 22)], next: ['jab3', 6], sfx: 'swing' },
      jab3: { anim: 'swingOver', T: 32, hits: [hb(8, 10, 'wT', 0, 0, 3.6, 7, 361, 42, 108, { fx: 'big' })], sfx: 'swingH' },
      fsmash: { anim: 'swingOver', T: 56, charge: 12, hits: [hb(17, 20, 'wT', 0, 0, 4.2, 18, 361, 32, 100, { fx: 'big' }), hb(17, 20, 'wM', 0, 0, 3.2, 15, 361, 30, 96)], sfx: 'swingH' },
      usmash: { anim: 'swingUp', T: 50, charge: 8, hits: [hb(11, 16, 'wT', 0, 0, 4.2, 16, 90, 34, 100, { fx: 'big' }), hb(11, 16, 'wM', 0, 0, 3.2, 14, 92, 32, 98)], sfx: 'swingH' },
      dsmash: { anim: 'sweep2', T: 50, charge: 5, hits: [hb(9, 11, 'wT', 0, 0, 3.8, 15, 30, 30, 96, { fx: 'big' }), hb(16, 18, 'wT', 0, 0, 3.8, 14, 30, 30, 96, { g: 1 })], sfx: 'swingH' },
    },
    tick(f, M, tr) {
      if (tr.mp === undefined) tr.mp = 100;
      if (f.state === 'respawn' && f.sf === 1) tr.mp = Math.max(tr.mp, 50);
      tr.mp = Math.min(100, tr.mp + 0.06);
      for (const k of ['powT', 'armT', 'spdT', 'focus']) if (tr[k] > 0) tr[k]--;
      if (f.state === 'ko' || f.state === 'respawn') { tr.powT = tr.armT = tr.spdT = tr.focus = 0; }
      // presteza
      if (!tr.base) tr.base = { run: f.st.run, dashInit: f.st.dashInit, air: f.st.air };
      if (tr.spdT > 0 && !tr.fast) { tr.fast = 1; Object.assign(f.st, { run: tr.base.run * 1.3, dashInit: tr.base.dashInit * 1.3, air: tr.base.air * 1.25 }); }
      if (!(tr.spdT > 0) && tr.fast) { tr.fast = 0; Object.assign(f.st, tr.base); }
      if (tr.armT > 0 && f.state !== 'attack') f.armor = Math.max(f.armor || 0, 46);
      if (tr.armT > 0 && f.state === 'attack' && !(f.move && f.move.armor)) f.armor = Math.max(f.armor || 0, 46);
      // golpe crítico de los smash (1 de 8)
      if (f.state === 'attack' && /smash$/.test(f.mname || '') && f.mf === 1) { tr.crit = H.chance(1 / 8); if (tr.crit) { M.fx.spark(f.x, f.y - 14, '#ffd040', 0.8); } }
      if (f.state !== 'attack' || !/smash$/.test(f.mname || '')) tr.crit = false;
    },
    powerFn: (f, tr) => (tr.powT > 0 ? 1.4 : 1) * (tr.crit ? 1.9 : 1) * (tr.focus > 0 && f.state === 'attack' ? 1.8 : 1),
    onDealt(a, v, h, r, M, proj, real) {
      const tr = a.tr;
      if (!real) return;
      tr.mp = Math.min(100, (tr.mp || 0) + h.d * 0.35);
      if (tr.crit) { M.fx.text(v.x, v.y - 22, H.L('¡CRÍTICO!', 'CRITICAL!'), '#ffd040', 6, 50); M.shake(8); M.slow = Math.max(M.slow, 10); tr.crit = false; }
      if (tr.focus > 0 && !proj) tr.focus = 0;
    },
    drawTrait(g, f, M, tr) {
      if (f.state === 'ultra') return;
      bar(g, f, (tr.mp || 0) / 100, '#5a9aff');
      let x = f.x - 4;
      for (const [k, col] of [['powT', '#ff9a5a'], ['armT', '#c8d8f0'], ['spdT', '#a8f0ff'], ['focus', '#ffe08a']]) if (tr[k] > 0) { g.fillStyle = col; g.fillRect(x, f.y + 4.2, 1.6, 1.6); x += 2.2; }
    },
    specials: {
      // Fuego de Pentecostés: tres niveles (mantén B)
      nspec: {
        anim: 'cast', T: 40, S: 10, E: 12, iasa: 32, sfx: 'fire',
        ai: { kind: 'proj', range: [16, 120], dy: [-10, 8], charge: 50 },
        frame(f, M, mf) {
          if (holdCharge(f, mf, 10, 60)) { if (!f.ground) f.vy = Math.min(f.vy, 0.5); return; }
          if (mf !== 10) return;
          const C = [5, 10, 18], lv = affordable(f, lvOf(f.mvar.ch || 0), C);
          if (!spend(f, M, C[lv - 1])) return;
          const h = hand(f), H3 = [{ d: 6, a: 40, bk: 26, kg: 40 }, { d: 11, a: 40, bk: 36, kg: 64 }, { d: 18, a: 40, bk: 46, kg: 84, lag: 1.4 }][lv - 1];
          shoot(f, M, {
            kind: 'lengua', x: h[0] + f.F * 2, y: h[1], vx: f.F * [2.4, 2.0, 1.6][lv - 1], vy: 0, r: [1.8, 2.8, 4.2][lv - 1], life: 90, pierce: lv === 3 ? 3 : 0, lv,
            hit: Object.assign({ fx: 'fire', burn: 30 * lv }, H3),
            update(p, M) { if (p.t % 2 === 0) M.fx.ember(p.x, p.y); },
            drawFn(c, p) { glow(c, p.x, p.y, p.r * 2.4, '#ff8a2a', 0.65); c.fillStyle = '#ffe08a'; c.beginPath(); c.moveTo(p.x - p.F * p.r, p.y + p.r * 0.6); c.quadraticCurveTo(p.x, p.y - p.r * 1.6, p.x + p.F * p.r, p.y + p.r * 0.6); c.closePath(); c.fill(); },
          });
          if (lv === 3) M.fx.text(f.x, f.y - 22, H.L('¡Lenguas de fuego!', 'Tongues of Fire!'), '#ffb050', 4, 40);
        },
        drawBack(c, f) { const ch = f.mvar && f.mvar.ch; if (ch && f.mf <= 10) { const h = hand(f), lv = lvOf(ch); glow(c, h[0], h[1], 2 + lv * 2, '#ff9a2a', 0.7); } },
      },
      // Relámpago: tres niveles; el tercero cae alrededor de él
      sspec: {
        anim: 'point', T: 44, S: 12, E: 18, iasa: 36, sfx: 'light',
        ai: { kind: 'proj', range: [8, 60], dy: [-10, 8], charge: 40 },
        frame(f, M, mf) {
          if (holdCharge(f, mf, 10, 60)) { if (!f.ground) f.vy = Math.min(f.vy, 0.5); return; }
          if (!f.ground) f.vy = Math.min(f.vy, 0.5);
          if (mf !== 12) return;
          const C = [7, 13, 24], lv = affordable(f, lvOf(f.mvar.ch || 0), C);
          if (!spend(f, M, C[lv - 1])) return;
          f.mvar.lv = lv;
          if (lv === 3) {
            strike(f, M, f.x, f.y - 8, 22, { d: 20, a: 70, bk: 54, kg: 86, fx: 'light', lag: 1.6 });
            M.fx.ring(f.x, f.y - 8, '#e8f6ff', 22); M.shake(10); sfx('hit', 2);
            M.fx.text(f.x, f.y - 26, H.L('¡Gran relámpago!', 'Great Lightning!'), '#e8f6ff', 5, 44);
            return;
          }
          const len = lv === 2 ? 60 : 36, h = hand(f), once = new Set();
          for (let s = 4; s <= len; s += 4) strike(f, M, h[0] + f.F * s, h[1], 3, lv === 2 ? { d: 11, a: 45, bk: 40, kg: 70, fx: 'light' } : { d: 7, a: 45, bk: 30, kg: 52, fx: 'light' }, once);
          f.mvar.bolt = [h[0], h[1], len];
        },
        drawFront(c, f) {
          if (f.mf < 12 || f.mf > 20 || !f.mvar.lv) return;
          c.strokeStyle = '#e8f6ff'; c.lineWidth = 0.8;
          if (f.mvar.lv === 3) {
            for (let i = 0; i < 6; i++) { const x = f.x + (i - 2.5) * 8; c.beginPath(); let y = f.y - 90; c.moveTo(x, y); while (y < f.y) { y += 8; c.lineTo(x + H.rand(-3, 3), y); } c.stroke(); }
            glow(c, f.x, f.y - 8, 24, '#a8d8ff', 0.4); return;
          }
          const [x, y, len] = f.mvar.bolt; c.beginPath(); c.moveTo(x, y);
          for (let s = 4; s <= len; s += 4) c.lineTo(x + f.F * s, y + H.rand(-2, 2)); c.stroke();
          glow(c, x + f.F * len, y, 5, '#a8d8ff', 0.6);
        },
      },
      // Viento recio: mantén para subir más (tres niveles)
      uspec: {
        anim: 'raise', T: 46, S: 10, E: 24, ledge: 12, helpless: true, drift: 1.0, grav: 0, sfx: 'wind',
        ai: { kind: 'recover', up: 70, side: 30, charge: 30 },
        frame(f, M, mf) {
          if (holdCharge(f, mf, 6, 40)) { f.vy = Math.min(f.vy, 0.3); f.vx *= 0.9; return; }
          if (mf === 6) {
            const C = [0, 6, 12], lv = affordable(f, lvOf((f.mvar.ch || 0) * 1.5), C);
            spend(f, M, C[lv - 1]);
            f.mvar.lv = lv; f.vy = [-3.2, -3.8, -4.5][lv - 1]; f.ground = null; f.mvar.once = new Set();
            M.fx.ring(f.x, f.y, '#e8f0ff', 6 + lv * 3);
          }
          if (mf > 6) {
            f.vy = Math.min(f.vy + 0.13, 1.5); f.airDrift(1);
            if (mf < 20) strike(f, M, f.x, f.y + 1, 4 + f.mvar.lv * 1.5, { d: 2 + f.mvar.lv * 2, a: 270, bk: 20, kg: 30 }, f.mvar.once);
            if (mf % 2 === 0) M.fx.add({ k: 'dot', x: f.x + H.rand(-4, 4), y: f.y + 1, vx: H.rand(-0.8, 0.8), vy: 0.8, life: 14, max: 14, r: 0.8, c: '#e8f0ff' });
          }
        },
      },
      // Menú de suertes
      dspec: {
        T: 220, S: 1, E: 2, sfx: 'harp',
        pose: () => P({ t: -4, fa1: 130, fa2: 20, ba1: 30, ba2: 60, w: 160 }),
        ai: { kind: 'melee', range: [10, 80] },
        start(f, M) {
          const pool = SUERTES.slice();
          const opts = [];
          while (opts.length < 4) opts.push(pool.splice(H.irand(0, pool.length - 1), 1)[0]);
          f.mvar.opts = opts; f.mvar.sel = 0;
          f.use('special');
        },
        frame(f, M, mf) {
          if (!f.ground) f.vy = Math.min(f.vy, 0.35);
          f.vx *= 0.85;
          if (f.held.shield && mf > 3) { f.setState(f.ground ? 'idle' : 'air'); return; }
          const d = Math.hypot(f.ix, f.iy);
          if (d > 0.6) f.mvar.sel = Math.abs(f.ix) > Math.abs(f.iy) ? (f.ix > 0 ? 1 : 3) : f.iy < 0 ? 0 : 2;
          let go = mf > 4 && (f.pressed('special') || f.pressed('attack'));
          if (f.cpu && mf === 24) {
            const ok = f.mvar.opts.map((o, i) => [o, i]).filter(([o]) => o.c <= (f.tr.mp || 0));
            if (!ok.length) { f.setState(f.ground ? 'idle' : 'air'); return; }
            f.mvar.sel = H.pick(ok)[1]; go = true;
          }
          if (mf > 200) { f.setState(f.ground ? 'idle' : 'air'); return; }
          if (!go) return;
          f.use('special'); f.use('attack');
          const o = f.mvar.opts[f.mvar.sel];
          if (!spend(f, M, o.c)) return;
          M.fx.text(f.x, f.y - 20, H.T(o.n), o.col, 4, 40);
          const moved = o.run(f, M);
          if (!moved && f.state === 'attack' && f.mname === 'dspec') { f.setState(f.ground ? 'idle' : 'air'); }
        },
        drawFront(c, f) {
          const o = f.mvar.opts; if (!o) return;
          const cx = f.x, cy = f.y - 30;
          c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 3.2px sans-serif';
          c.fillStyle = 'rgba(10,6,20,.82)'; c.fillRect(cx - 26, cy - 11, 52, 22);
          c.strokeStyle = '#d8a840'; c.lineWidth = 0.4; c.strokeRect(cx - 26, cy - 11, 52, 22);
          for (let i = 0; i < 4; i++) {
            const [dx, dy] = MENU_DIR[i], x = cx + dx * 15, y = cy + dy * 7, s = o[i], sel = f.mvar.sel === i, can = s.c <= (f.tr.mp || 0);
            if (sel) { c.fillStyle = 'rgba(216,168,64,.35)'; c.fillRect(x - 11, y - 2.6, 22, 5.2); }
            c.fillStyle = !can ? '#6a6a7a' : sel ? '#ffffff' : s.col;
            c.fillText(H.T(s.n), x, y - 0.4);
            c.font = '2.2px sans-serif'; c.fillStyle = can ? '#8ab8ff' : '#8a4a4a'; c.fillText(s.c + ' fe', x, y + 2.2); c.font = 'bold 3.2px sans-serif';
          }
          c.fillStyle = '#d8a840'; c.font = '2.4px sans-serif'; c.fillText('✦', cx, cy);
          c.restore();
        },
      },
      // Hachazo: golpe enorme con el hacha (rompe escudos)
      hachazo: {
        anim: 'swingOver', T: 70, S: 30, E: 34, wpn: 'axe', sfx: 'swingH',
        armor: [10, 30], armorK: 80,
        hits: [hb(30, 34, 'wT', 0, 0, 5, 26, 45, 60, 96, { fx: 'big', shieldDmg: 80, lag: 1.8 }), hb(30, 34, 'wM', 0, 0, 4, 22, 45, 56, 92, { shieldDmg: 80 })],
        frame(f, M, mf) { if (!f.ground) f.vy = Math.min(f.vy, 0.4); if (mf < 30 && mf % 3 === 0) M.fx.spark(f.x + f.F * 3, f.y - 16, '#ffd040', 0.5); if (mf === 32) M.shake(10); },
      },
    },
    ultra: gatherUltra({
      name: ['La suerte cayó sobre Matías', 'The Lot Fell on Matthias'],
      line: ['«Y fue contado con los once apóstoles»', '“And he was numbered with the eleven apostles”'],
      hit: { d: 30, a: 60, bk: 82, kg: 92 }, fx: 'fire', sfx: 'fire',
      pose: (t) => P({ fa1: 170, fa2: 0, ba1: 165, ba2: 0, t: -4, h: -14 }),
      draw(c, d, t) {
        const cx = d.cx, k = clamp((t - 10) / 30, 0, 1);
        c.save(); c.globalAlpha = 0.55 * k; c.fillStyle = '#140a04'; c.fillRect(cx - 240, -200, 480, 260); c.restore();
        // doce lenguas de fuego descienden sobre los rivales
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * TAU + t * 0.03, r = 50 * (1 - clamp((t - 40) / 80, 0, 1)) + 8, x = cx + Math.cos(a) * r, y = -40 + Math.sin(a) * r * 0.6;
          glow(c, x, y, 6 * k, '#ff8a2a', 0.7); c.fillStyle = H.rgba('#ffe08a', k); c.beginPath(); c.moveTo(x - 2, y + 2); c.quadraticCurveTo(x, y - 5, x + 2, y + 2); c.fill();
        }
      },
    }),
  };
  MI.matias = {
    trait: ['lots', 'Elegido a suertes', 'Chosen by Lot', 'Su FE (barra azul) paga los hechizos y se recarga golpeando. Sus smash tienen 1 de 8 de ser críticos.', 'His FAITH (blue bar) pays for spells and refills as he lands hits. His smashes have a 1-in-8 chance to crit.'],
    n: ['Fuego de Pentecostés', 'Fire of Pentecost', 'Mantén: tres niveles de lengua de fuego.', 'Hold: three levels of tongue of fire.'],
    s: ['Relámpago', 'Lightning', 'Mantén: rayo corto, largo, o gran relámpago a su alrededor.', 'Hold: short bolt, long bolt, or a great lightning strike around him.'],
    u: ['Viento recio', 'Mighty Wind', 'Mantén para subir más alto.', 'Hold to rise higher.'],
    d: ['Menú de suertes', 'Menu of Lots', 'Cuatro opciones al azar (sanación, fortaleza, hachazo, traslado…). Elige con la dirección y B; Escudo cancela.', 'Four random options (healing, fortitude, axe blow, translation…). Choose with a direction and B; Shield cancels.'],
  };
  CH.matias.trait = 'lots';
})();
