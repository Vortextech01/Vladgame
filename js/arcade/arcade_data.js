/* LA ESCALERA DIVINA — personajes, virtudes, pasiones y peldaños */
'use strict';
(function () {
  const G = window.G;
  const AR = (G.Arcade = G.Arcade || {});

  // ---------- Personajes ----------
  AR.CHARS = [
    {
      id: 'vlad', spec: 'vlad', hp: 100, atk: 16, mods: { prayer: 'stakes' },
      name: ['Vlad III Drăculea', 'Vlad III Drăculea'],
      title: ['Voivoda de Valaquia', 'Voivode of Wallachia'],
      lore: ['Defendió la Cruz frente al Imperio Otomano en 1462. Equilibrado en todo.', 'He defended the Cross against the Ottoman Empire in 1462. Balanced in every way.'],
      trait: ['Plegaria: Estacas del Voivoda', 'Prayer: Stakes of the Voivode'],
    },
    {
      id: 'baldwin', spec: 'baldwin', hp: 80, atk: 20, mods: { parryWin: 0.34, prayer: 'truecross' },
      name: ['Balduino IV', 'Baldwin IV'],
      title: ['El Rey Leproso de Jerusalén', 'The Leper King of Jerusalem'],
      lore: ['A los 16 años, enfermo de lepra, derrotó a Saladino en Montgisard (1177) llevando la Vera Cruz. Murió a los 24 sin rendir su reino.', 'At 16, already stricken with leprosy, he defeated Saladin at Montgisard (1177) carrying the True Cross. He died at 24 without surrendering his kingdom.'],
      trait: ['Menos vida, más fuerza, parada más amplia. Plegaria: la Vera Cruz', 'Less health, more strength, wider parry. Prayer: the True Cross'],
    },
    {
      id: 'constantine', spec: 'constantine', hp: 130, atk: 17, mods: { speed: 0.92, prayer: 'chirho' },
      name: ['Constantino el Grande', 'Constantine the Great'],
      title: ['Santo, igual a los apóstoles', 'Saint, Equal to the Apostles'],
      lore: ['Antes del puente Milvio (312) vio una cruz en el cielo: «Con este signo vencerás». Primer emperador cristiano de Roma.', 'Before the Milvian Bridge (312) he saw a cross in the sky: "In this sign, conquer." First Christian emperor of Rome.'],
      trait: ['Mucha vida, algo más lento. Plegaria: el Lábaro (escudo divino)', 'High health, a bit slower. Prayer: the Labarum (divine shield)'],
    },
    {
      id: 'george', spec: 'george', hp: 95, atk: 15, mods: { speed: 1.1, atkSpeed: 1.15, reach: 1.2, prayer: 'dragonlance' },
      name: ['San Jorge', 'Saint George'],
      title: ['El Gran Mártir, matador del dragón', 'Great Martyr, slayer of the dragon'],
      lore: ['Soldado romano que se negó a renegar de Cristo ante Diocleciano († 303). Patrón de los guerreros.', 'A Roman soldier who refused to deny Christ before Diocletian (d. 303). Patron of warriors.'],
      trait: ['Rápido y con lanza larga. Plegaria: carga contra el dragón', 'Fast, with a long lance. Prayer: charge against the dragon'],
    },
    {
      id: 'michael', spec: 'michael', hp: 150, atk: 24, mods: { speed: 1.1, extraJumps: 1, reach: 1.15, prayer: 'quisutdeus' }, ilie: true, locked: true,
      name: ['Arcángel Miguel', 'Archangel Michael'],
      title: ['Príncipe de los ejércitos celestiales', 'Prince of the heavenly hosts'],
      lore: ['Su nombre significa «¿Quién como Dios?». Arrojó del cielo al dragón por su soberbia (Apocalipsis 12:7-9).', 'His name means "Who is like God?". He cast the dragon out of heaven for its pride (Revelation 12:7-9).'],
      trait: ['Triple salto, espada de fuego, rayos con ↑ + plegaria', 'Triple jump, flaming sword, lightning with ↑ + prayer'],
    },
  ];

  // ---------- Virtudes (armas) ----------
  AR.WEAPONS = [
    { id: 'base', blade: null, mods: {}, name: ['Arma del guerrero', "Warrior's weapon"], desc: ['Sin bendición especial.', 'No special blessing.'] },
    { id: 'templanza', blade: '#a8d8ff', mods: { stam: 0.5 }, name: ['Templanza', 'Temperance'], desc: ['Atacar y esquivar gastan la mitad de aguante.', 'Attacking and dodging cost half the stamina.'] },
    { id: 'castidad', blade: '#ffffff', mods: { parryWin: 0.1, riposte: 4.5 }, name: ['Castidad', 'Chastity'], desc: ['Parada más amplia y ejecuciones mucho más fuertes.', 'Wider parry and much stronger executions.'] },
    { id: 'desprendimiento', blade: '#c8ffc8', mods: { atkSpeed: 1.3 }, name: ['Desprendimiento', 'Detachment'], desc: ['Un arma ligera: golpes un 30% más rápidos.', 'A light weapon: strikes are 30% faster.'] },
    { id: 'mansedumbre', blade: '#ffb0c0', mods: { lifesteal: 2 }, name: ['Mansedumbre', 'Meekness'], desc: ['Cada golpe te cura un poco.', 'Each hit heals you a little.'] },
    { id: 'alegria', blade: '#ffe080', mods: { fervor: 2 }, name: ['Alegría', 'Joy'], desc: ['Ganas fervor el doble de rápido.', 'You gain fervor twice as fast.'] },
    { id: 'vigilancia', blade: '#b0c8ff', mods: { reach: 1.35 }, name: ['Vigilancia', 'Watchfulness'], desc: ['Golpes de mucho más alcance.', 'Strikes with much longer reach.'] },
    { id: 'modestia', blade: '#e0d4b0', mods: { dmg: 1.3 }, name: ['Modestia', 'Modesty'], desc: ['Un 30% más de daño.', '30% more damage.'] },
    { id: 'humildad', blade: '#ffd060', flame: true, mods: { dmg: 1.3, atkSpeed: 1.15, lifesteal: 1, fervor: 1.5 }, name: ['Humildad', 'Humility'], desc: ['La virtud que vence a la soberbia: un poco de todo.', 'The virtue that conquers pride: a bit of everything.'] },
  ];

  // ---------- Las ocho pasiones (jefes) ----------
  // moves: m = movimiento, w = peso, r = distancia máxima para elegirlo, ph = fase mínima
  AR.PASSIONS = [
    {
      id: 'gula', spec: 'd_gula', virtue: 'templanza', hp: 760, dmg: 24, speed: 55, scale: 1.7, w: 26, h: 54, phases: [0.5], color: '#a8c040',
      name: ['Gula', 'Gluttony'], greek: 'Gastrimargia', title: ['la Boca Insaciable', 'the Insatiable Maw'],
      line: ['«Come... y olvida el ayuno.»', '“Eat... and forget the fast.”'],
      moves: [{ m: 'combo', w: 3, r: 90 }, { m: 'pull', w: 2 }, { m: 'leap', w: 2 }, { m: 'bile', w: 2 }],
    },
    {
      id: 'lujuria', spec: 'd_lujuria', virtue: 'castidad', hp: 700, dmg: 22, speed: 95, scale: 1.5, w: 16, h: 46, phases: [0.5], color: '#e070b0',
      name: ['Lujuria', 'Lust'], greek: 'Porneia', title: ['la Seductora', 'the Seductress'],
      line: ['«Mírame... y deja de luchar.»', '“Look at me... and stop fighting.”'],
      moves: [{ m: 'combo', w: 3, r: 80 }, { m: 'teleport', w: 2 }, { m: 'charm', w: 3 }, { m: 'dash', w: 1 }],
    },
    {
      id: 'avaricia', spec: 'd_avaricia', virtue: 'desprendimiento', hp: 860, dmg: 24, speed: 60, scale: 1.6, w: 22, h: 50, phases: [0.5], color: '#e6c25a', blocks: true,
      name: ['Avaricia', 'Avarice'], greek: 'Philargyria', title: ['el Señor del Oro', 'the Lord of Gold'],
      line: ['«Todo tiene un precio. Incluso tu alma.»', '“Everything has a price. Even your soul.”'],
      moves: [{ m: 'combo', w: 3, r: 80 }, { m: 'coins', w: 3 }, { m: 'coinfan', w: 2 }, { m: 'leap', w: 1 }],
    },
    {
      id: 'ira', spec: 'd_ira', virtue: 'mansedumbre', hp: 900, dmg: 26, speed: 80, scale: 1.7, w: 24, h: 54, phases: [0.5], color: '#ff5020', enrage: true,
      name: ['Ira', 'Wrath'], greek: 'Orge', title: ['el Fuego Sin Freno', 'the Unbridled Fire'],
      line: ['«¡Golpéame! Cada herida me hace más fuerte.»', '“Strike me! Every wound makes me stronger.”'],
      moves: [{ m: 'combo', w: 3, r: 90 }, { m: 'dash', w: 2 }, { m: 'leap', w: 2 }, { m: 'firefan', w: 2 }],
    },
    {
      id: 'tristeza', spec: 'd_tristeza', virtue: 'alegria', hp: 820, dmg: 22, speed: 50, scale: 1.6, w: 18, h: 48, phases: [0.5], color: '#80a8ff', hover: true,
      name: ['Tristeza', 'Sorrow'], greek: 'Lype', title: ['la que Llora sin Consuelo', 'the Inconsolable'],
      line: ['«¿Para qué subir? Nadie te espera arriba.»', '“Why climb? No one awaits you above.”'],
      moves: [{ m: 'tears', w: 3 }, { m: 'tearfan', w: 2 }, { m: 'teleport', w: 2 }, { m: 'slow', w: 2 }, { m: 'combo', w: 1, r: 70 }],
    },
    {
      id: 'acedia', spec: 'd_acedia', virtue: 'vigilancia', hp: 1000, dmg: 28, speed: 45, scale: 1.8, w: 26, h: 56, phases: [0.5], color: '#a0a0b0',
      name: ['Acedia', 'Acedia'], greek: 'Akedia', title: ['el Demonio del Mediodía', 'the Noonday Demon'],
      line: ['«Descansa... ya lo intentarás mañana.»', '“Rest... you can try again tomorrow.”'],
      moves: [{ m: 'slow', w: 3 }, { m: 'nap', w: 2 }, { m: 'summon', w: 2 }, { m: 'combo', w: 2, r: 90 }, { m: 'leap', w: 1 }],
    },
    {
      id: 'vanagloria', spec: 'd_vanagloria', virtue: 'modestia', hp: 940, dmg: 25, speed: 90, scale: 1.55, w: 18, h: 48, phases: [0.5], color: '#40c0b0',
      name: ['Vanagloria', 'Vainglory'], greek: 'Kenodoxia', title: ['el Espejo Vacío', 'the Empty Mirror'],
      line: ['«¡Admírame! Todos me admiran.»', '“Admire me! Everyone admires me.”'],
      moves: [{ m: 'decoys', w: 2 }, { m: 'teleport', w: 2 }, { m: 'featherfan', w: 2 }, { m: 'combo', w: 3, r: 80 }, { m: 'dash', w: 1 }],
    },
    {
      id: 'soberbia', spec: 'd_soberbia', virtue: 'humildad', hp: 1600, dmg: 28, speed: 85, scale: 2, w: 22, h: 62, phases: [0.66, 0.33], color: '#a070ff',
      name: ['Soberbia', 'Pride'], greek: 'Hyperephania', title: ['el Dragón Caído', 'the Fallen Dragon'],
      line: ['«Subiré al cielo; seré semejante al Altísimo.»', '“I will ascend into heaven; I will be like the Most High.”'],
      moves: [
        { m: 'combo', w: 3, r: 90 }, { m: 'dash', w: 2 }, { m: 'leap', w: 2 }, { m: 'firefan', w: 2 },
        { m: 'teleport', w: 2, ph: 2 }, { m: 'summon', w: 1, ph: 2 }, { m: 'firerain', w: 2, ph: 2 }, { m: 'decoys', w: 2, ph: 3 }, { m: 'charm', w: 1, ph: 3 },
      ],
    },
  ];

  // ---------- Constructor de peldaños por piezas ----------
  const FB = 18, RH = 22;
  AR.FB = FB;
  function grid(w) {
    const rows = [];
    for (let y = 0; y < RH; y++) rows.push(new Array(w).fill('.'));
    const g = {
      rows,
      rect(x, y, ww, hh, ch) { for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) if (j >= 0 && j < RH && i >= 0 && i < w) rows[j][i] = ch || '#'; },
      set(x, y, ch) { if (y >= 0 && y < RH && x >= 0 && x < w) rows[y][x] = ch; },
      floor(x, n) { this.rect(x, FB, n, RH - FB, '#'); },
      pit(x, n) { this.rect(x, FB, n, RH - FB, '.'); this.rect(x, RH - 1, n, 1, '!'); },
    };
    return g;
  }
  // Cada pieza: [ancho, (g, x) => dibujar]
  const P = {
    floor: (n) => [n, (g, x) => g.floor(x, n), { t: 'floor' }],
    gap: (n) => [n, (g, x) => g.pit(x, n), { t: 'gap', n }],
    // salto ajustado: techo de espinas que impide el doble salto
    dashGap: (n) => [n + 2, (g, x) => { g.floor(x, 1); g.pit(x + 1, n); g.floor(x + n + 1, 1); g.rect(x, FB - 7, n + 2, 1, '!'); }, { t: 'dashGap', n }],
    // cadena de lámparas sobre un abismo: hay que pararlas para rebotar
    orbs: (k, sp, rows) => [k * sp + 2, (g, x) => {
      g.pit(x, k * sp + 2);
      for (let i = 0; i < k; i++) g.set(x + 2 + i * sp, rows ? rows[i % rows.length] : FB - 4, 'o');
    }, { t: 'orbs', k, sp }],
    // campo de espinas con lámparas bajas para rebotar con el golpe hacia abajo
    pogo: (n) => [n, (g, x) => {
      g.rect(x, FB, n, RH - FB, '#'); g.rect(x, FB, n, 1, '!');
      for (let i = 2; i < n - 1; i += 4) g.set(x + i, FB - 2, 'o');
    }, { t: 'pogo', n }],
    // muro liso que no se puede escalar: lámpara delante para impulsarse
    smoothWall: (h) => [10, (g, x) => {
      g.floor(x, 10); g.set(x + 2, FB - 3, 'o');
      g.rect(x + 4, FB - h, 2, h, 'H'); g.rect(x + 4, 0, 2, FB - h, '.');
    }, { t: 'smoothWall', h }],
    // chimenea para saltar de pared en pared
    chimney: (h, thorns) => [13, (g, x) => {
      g.floor(x, 13);
      g.rect(x + 2, FB - h, 2, h - 3, '#');
      g.rect(x + 7, FB - h, 2, h, '#');
      if (thorns) for (let j = FB - h + 3; j < FB - 4; j += 4) g.set(x + 3, j, '!');
    }, { t: 'chimney', h, thorns: !!thorns }],
    // plataformas que se derrumban
    crumble: (k) => [k * 4 + 1, (g, x) => {
      g.pit(x, k * 4 + 1);
      for (let i = 0; i < k; i++) g.rect(x + 1 + i * 4, FB, 2, 1, '%');
    }, { t: 'crumble', k }],
    // torre con gárgola que escupe fuego a ras de suelo
    fireTower: (h) => [14, (g, x) => {
      g.floor(x, 14);
      g.rect(x + 8, FB - h, 2, h, 'H'); g.rect(x + 8, 0, 2, FB - h, '.');
      g.set(x + 7, FB - 1, '<');
      g.set(x + 4, FB - 4, 'o');
    }, { t: 'fireTower', h }],
    // abismo con diablillos para rebotar sobre ellos
    imps: (n, k) => [n, (g, x) => {
      g.pit(x, n);
      for (let i = 0; i < k; i++) g.set(x + Math.round(((i + 1) * n) / (k + 1)), FB - 3, 'i');
    }, { t: 'imps', n, k }],
  };
  AR.P = P;

  function build(id, pieces, opts) {
    const w = pieces.reduce((a, p) => a + p[0], 0) + 14;
    const g = grid(w);
    g.floor(0, 7);
    g.set(2, FB - 1, '1');
    let x = 7;
    const meta = [];
    for (const [n, fn, m] of pieces) { fn(g, x); meta.push(Object.assign({ x, w: n }, m)); x += n; }
    g.floor(x, 7);
    g.set(x + 3, FB - 1, 'E');
    g.rect(0, 0, 1, FB, '#');
    return Object.assign({ id, w, h: RH, theme: 'heaven', music: 'mountain', map: g.rows.map((r) => r.join('')), exits: {}, pieces: meta }, opts);
  }

  // ---------- Los ocho peldaños ----------
  const RUNGS = [
    [P.gap(4), P.floor(3), P.orbs(2, 5), P.floor(3), P.smoothWall(7), P.floor(2), P.gap(6), P.floor(3), P.chimney(9), P.floor(2), P.crumble(3)],
    [P.crumble(4), P.floor(2), P.orbs(3, 5), P.floor(2), P.pogo(13), P.floor(3), P.dashGap(6), P.floor(3), P.chimney(10), P.floor(2), P.imps(10, 1)],
    [P.fireTower(8), P.floor(2), P.orbs(3, 6, [FB - 4, FB - 5]), P.floor(2), P.crumble(5), P.floor(1), P.imps(12, 2), P.floor(2), P.smoothWall(7), P.floor(2), P.pogo(17)],
    [P.dashGap(6), P.floor(2), P.pogo(17), P.floor(2), P.orbs(4, 5, [FB - 4, FB - 5, FB - 4, FB - 6]), P.floor(2), P.fireTower(8), P.floor(2), P.chimney(12), P.floor(2), P.crumble(6)],
    [P.imps(14, 3), P.floor(2), P.orbs(4, 6, [FB - 4, FB - 5]), P.floor(2), P.pogo(21), P.floor(2), P.dashGap(6), P.floor(2), P.chimney(12, true), P.floor(2), P.fireTower(8)],
    [P.crumble(7), P.floor(1), P.orbs(5, 6, [FB - 4, FB - 5, FB - 6]), P.floor(2), P.imps(16, 3), P.floor(2), P.smoothWall(7), P.floor(2), P.pogo(21), P.floor(2), P.chimney(13, true)],
    [P.orbs(5, 6, [FB - 5, FB - 4]), P.floor(1), P.pogo(25), P.floor(1), P.crumble(7), P.floor(1), P.fireTower(8), P.floor(1), P.dashGap(6), P.floor(1), P.imps(16, 3), P.floor(2), P.chimney(14, true)],
    [P.orbs(6, 6, [FB - 4, FB - 6, FB - 5]), P.floor(1), P.crumble(8), P.floor(1), P.pogo(29), P.floor(1), P.imps(18, 4), P.floor(1), P.chimney(14, true), P.floor(1), P.dashGap(6), P.floor(1), P.fireTower(8), P.floor(1), P.orbs(4, 5, [FB - 5, FB - 4])],
  ];
  AR.ROOMS = {};
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  AR.ROMAN = ROMAN;
  RUNGS.forEach((pieces, i) => {
    const P_ = AR.PASSIONS[i];
    const amb = 0.42 - i * 0.03;
    AR.ROOMS['rung' + i] = build('rung' + i, pieces, {
      name: 'Peldaño ' + ROMAN[i] + ' · ' + P_.name[0], nameEn: 'Rung ' + ROMAN[i] + ' · ' + P_.name[1], amb, rung: i,
    });
    // arena del jefe
    const aw = 34, rows = [];
    for (let y = 0; y < 17; y++) rows.push(new Array(aw).fill('.'));
    const g = { rect(x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let k = x; k < x + w; k++) if (j >= 0 && j < 17 && k >= 0 && k < aw) rows[j][k] = ch || '#'; } };
    g.rect(0, 0, aw, 2); g.rect(0, 15, aw, 2); g.rect(0, 0, 2, 11); g.rect(aw - 2, 0, 2, 15);
    g.rect(8, 10, 4, 1, '='); g.rect(22, 10, 4, 1, '=');
    rows[14][3] = '1'; rows[14][26] = 'P';
    rows[14][6] = 'T'; rows[14][17] = 'T'; rows[14][29] = 'T';
    const lock = [];
    for (let y = 11; y <= 14; y++) { lock.push([0, y]); lock.push([1, y]); }
    AR.ROOMS['arena' + i] = {
      id: 'arena' + i, w: aw, h: 17, theme: 'abyss', music: i === 7 ? 'mehmed' : 'tent', map: rows.map((r) => r.join('')), exits: {},
      lock, bossTrigger: 8, passion: i, name: P_.name[0] + ', ' + P_.title[0], nameEn: P_.name[1] + ', ' + P_.title[1],
    };
  });
  Object.assign(G.ROOMS, AR.ROOMS);
})();
