/* LA ESCALERA DIVINA — personajes, virtudes, pasiones y peldaños */
'use strict';
(function () {
  const G = window.G;
  const AR = (G.Arcade = G.Arcade || {});

  // ---------- Personajes ----------
  AR.CHARS = [
    {
      id: 'vlad', spec: 'vlad', hp: 100, atk: 16, mods: { prayer: 'stakes' },
      name: ['Vlad III Drăculea', 'Vlad III Drăculea'], title: ['Voivoda de Valaquia', 'Voivode of Wallachia'],
      lore: ['Defendió la Cruz frente al Imperio Otomano en 1462. Equilibrado en todo.', 'He defended the Cross against the Ottoman Empire in 1462. Balanced in every way.'],
      trait: ['Plegaria: Estacas del Voivoda', 'Prayer: Stakes of the Voivode'],
    },
    {
      id: 'baldwin', spec: 'baldwin', hp: 80, atk: 20, mods: { parryWin: 0.34, prayer: 'truecross' },
      name: ['Balduino IV', 'Baldwin IV'], title: ['El Rey Leproso de Jerusalén', 'The Leper King of Jerusalem'],
      lore: ['A los 16 años, enfermo de lepra, derrotó a Saladino en Montgisard (1177) llevando la Vera Cruz. Murió a los 24 sin rendir su reino.', 'At 16, already stricken with leprosy, he defeated Saladin at Montgisard (1177) carrying the True Cross. He died at 24 without surrendering his kingdom.'],
      trait: ['Menos vida, más fuerza, parada más amplia. Plegaria: la Vera Cruz', 'Less health, more strength, wider parry. Prayer: the True Cross'],
    },
    {
      id: 'constantine', spec: 'constantine', hp: 130, atk: 17, mods: { speed: 0.92, prayer: 'chirho' },
      name: ['Constantino el Grande', 'Constantine the Great'], title: ['Santo, igual a los apóstoles', 'Saint, Equal to the Apostles'],
      lore: ['Antes del puente Milvio (312) vio una cruz en el cielo: «Con este signo vencerás». Primer emperador cristiano de Roma.', 'Before the Milvian Bridge (312) he saw a cross in the sky: "In this sign, conquer." First Christian emperor of Rome.'],
      trait: ['Mucha vida, algo más lento. Plegaria: el Lábaro (escudo divino)', 'High health, a bit slower. Prayer: the Labarum (divine shield)'],
    },
    {
      id: 'george', spec: 'george', hp: 95, atk: 15, mods: { speed: 1.1, atkSpeed: 1.15, reach: 1.2, prayer: 'dragonlance' },
      name: ['San Jorge', 'Saint George'], title: ['El Gran Mártir, matador del dragón', 'Great Martyr, slayer of the dragon'],
      lore: ['Soldado romano que se negó a renegar de Cristo ante Diocleciano († 303). Patrón de los guerreros.', 'A Roman soldier who refused to deny Christ before Diocletian (d. 303). Patron of warriors.'],
      trait: ['Rápido y con lanza larga. Plegaria: carga contra el dragón', 'Fast, with a long lance. Prayer: charge against the dragon'],
    },
    {
      id: 'michael', spec: 'michael', hp: 150, atk: 24, mods: { speed: 1.1, extraJumps: 1, reach: 1.15, prayer: 'quisutdeus' }, ilie: true, locked: true,
      name: ['Arcángel Miguel', 'Archangel Michael'], title: ['Príncipe de los ejércitos celestiales', 'Prince of the heavenly hosts'],
      lore: ['Su nombre significa «¿Quién como Dios?». Arrojó del cielo al dragón por su soberbia (Apocalipsis 12:7-9).', 'His name means "Who is like God?". He cast the dragon out of heaven for its pride (Revelation 12:7-9).'],
      trait: ['Triple salto, espada de fuego, rayos con ↑ + plegaria', 'Triple jump, flaming sword, lightning with ↑ + prayer'],
    },
  ];

  // ---------- Virtudes: cada una es el arma contra una pasión ----------
  AR.WEAPONS = [
    { id: 'base', art: null, blade: null, mods: {}, flags: {}, vs: null, name: ['Arma del guerrero', "Warrior's weapon"], desc: ['Sin bendición especial.', 'No special blessing.'] },
    {
      id: 'templanza', art: 'staff', blade: '#a8d8ff', power: { name: ['Ayuno', 'Fasting'], desc: ['Golpe de bastón: dos ondas por el suelo y 6 s sin cansancio.', 'Staff slam: two shockwaves along the ground and 6 s without tiring.'] }, mods: { prayer: 'v_templanza', stam: 0.5, atkSpeed: 1.25 }, flags: { antiPull: true }, vs: 'gula',
      name: ['Bastón del Ayuno · Templanza', 'Staff of Fasting · Temperance'],
      desc: ['Golpes rápidos y casi sin cansancio. La Gula no puede arrastrarte hacia su boca.', 'Fast, tireless strikes. Gluttony cannot drag you into its maw.'],
      lesson: ['El ayuno enseña al cuerpo a decir «no». Lo que te domina deja de mandar cuando aprendes a esperar.', 'Fasting teaches the body to say "no". What rules you stops commanding once you learn to wait.'],
    },
    {
      id: 'castidad', art: 'lily', blade: '#ffffff', power: { name: ['Pureza', 'Purity'], desc: ['Un anillo de luz borra los proyectiles cercanos y te protege 4 s.', 'A ring of light erases nearby projectiles and shields you for 4 s.'] }, mods: { prayer: 'v_castidad', parryWin: 0.08, riposte: 4.5, reach: 1.15 }, flags: { antiCharm: true }, vs: 'lujuria',
      name: ['Lirio de Plata · Castidad', 'Silver Lily · Chastity'],
      desc: ['Su hechizo no te afecta. Parada más amplia y ejecuciones devastadoras.', 'Her spell has no power over you. Wider parry and devastating executions.'],
      lesson: ['La castidad no desprecia el cuerpo: lo guarda para el amor verdadero. Quien guarda los ojos, guarda el corazón.', 'Chastity does not despise the body: it keeps it for true love. Whoever guards the eyes guards the heart.'],
    },
    {
      id: 'desprendimiento', art: 'crook', blade: '#c8ffc8', power: { name: ['Limosna', 'Almsgiving'], desc: ['Lanzas un abanico de monedas que atraviesan escudos.', 'You throw a fan of coins that pierce shields.'] }, mods: { prayer: 'v_desprendimiento', reach: 1.2 }, flags: { pierce: true, coinSafe: true }, vs: 'avaricia',
      name: ['Cayado del Peregrino · Desprendimiento', "Pilgrim's Crook · Detachment"],
      desc: ['Atraviesa su escudo de oro, y sus monedas no pueden dañarte.', 'It pierces his golden shield, and his coins cannot hurt you.'],
      lesson: ['Lo que das, nadie te lo puede robar. Unas manos abiertas no se pueden encadenar.', 'What you give away, no one can steal. Open hands cannot be chained.'],
    },
    {
      id: 'mansedumbre', art: 'lambcross', blade: '#fff0f0', power: { name: ['Paz', 'Peace'], desc: ['Te cura 35 de vida y empuja a los enemigos cercanos.', 'Heals 35 health and pushes back nearby foes.'] }, mods: { prayer: 'v_mansedumbre', parryWin: 0.12 }, flags: { parryHeal: true }, vs: 'ira',
      name: ['Cruz del Cordero · Mansedumbre', 'Cross of the Lamb · Meekness'],
      desc: ['Parada mucho más amplia, y cada parada te cura.', 'A much wider parry, and every parry heals you.'],
      lesson: ['La mansedumbre no es debilidad: es fuerza bajo control. Responde al golpe con calma y la ira se consume sola.', 'Meekness is not weakness: it is strength under control. Answer the blow with calm and wrath burns itself out.'],
    },
    {
      id: 'alegria', art: 'flail', blade: '#ffe080', power: { name: ['¡Cristo ha resucitado!', 'Christ is risen!'], desc: ['Tres repiques de campana dañan todo a tu alrededor.', 'Three peals of bells damage everything around you.'] }, mods: { prayer: 'v_alegria', fervor: 2 }, flags: { antiSlow: true }, vs: 'tristeza',
      name: ['Incensario de Pascua · Alegría', 'Paschal Censer · Joy'],
      desc: ['La tristeza no puede frenarte, y ganas fervor el doble.', 'Sorrow cannot slow you down, and you gain fervor twice as fast.'],
      lesson: ['La alegría cristiana no niega el dolor: sabe que la cruz termina en resurrección.', 'Christian joy does not deny pain: it knows the cross ends in resurrection.'],
    },
    {
      id: 'vigilancia', art: 'lantern', blade: '#b0c8ff', power: { name: ['Velar', 'Vigil'], desc: ['Un haz de luz larguísimo hacia adelante.', 'A very long beam of light straight ahead.'] }, mods: { prayer: 'v_vigilancia', reach: 1.35 }, flags: { antiSlow: true }, vs: 'acedia',
      name: ['Lámpara de las Prudentes · Vigilancia', 'Lamp of the Wise · Watchfulness'],
      desc: ['Mucho alcance, y la pereza no te frena.', 'Long reach, and sloth cannot hold you back.'],
      lesson: ['«Velad y orad». La acedia vence a quien deja de vigilar; la lámpara encendida la ahuyenta.', '"Watch and pray." Acedia defeats whoever stops keeping watch; a lit lamp drives it away.'],
    },
    {
      id: 'modestia', art: 'shadow', blade: '#d8d0c0', power: { name: ['En lo secreto', 'In secret'], desc: ['Te vuelves invisible 3 s; tu siguiente golpe hace daño cuádruple.', 'You turn invisible for 3 s; your next strike deals quadruple damage.'] }, mods: { prayer: 'v_modestia', dmg: 1.15 }, flags: { revealDecoys: true }, vs: 'vanagloria',
      name: ['Hoja Sencilla · Modestia', 'Plain Blade · Modesty'],
      desc: ['Ves a través de sus ilusiones: sus copias apenas se notan.', 'You see through its illusions: its copies barely show.'],
      lesson: ['Haz el bien en lo secreto. Quien no busca ser mirado no puede ser engañado por espejos.', 'Do good in secret. Whoever does not seek to be seen cannot be fooled by mirrors.'],
    },
    {
      id: 'humildad', art: 'woodcross', blade: '#ffd060', power: { name: ['Kyrie eleison', 'Kyrie eleison'], desc: ['Columnas de fuego caen del cielo sobre tus enemigos.', 'Pillars of fire fall from heaven upon your foes.'] }, mods: { prayer: 'v_humildad', dmg: 1.2, lifesteal: 1 }, flags: { parryAll: true }, vs: 'soberbia',
      name: ['Cruz de Madera · Humildad', 'Wooden Cross · Humility'],
      desc: ['Con la cruz humilde puedes parar incluso sus ataques rojos.', 'With the humble cross you can parry even its red attacks.'],
      lesson: ['«Dios resiste a los soberbios, y da gracia a los humildes» (Santiago 4:6).', '"God resisteth the proud, but giveth grace unto the humble" (James 4:6).'],
    },
  ];

  // ---------- Las ocho pasiones ----------
  AR.PASSIONS = [
    {
      id: 'gula', virtue: 'templanza', hp: 820, dmg: 24, speed: 50, w: 56, h: 66, reach: 54, phases: [0.5], color: '#a8c040', music: 'crypt',
      alias: null,
      lore: ['Los Padres la ponen primero porque es la puerta de las demás: quien no domina su vientre no domina nada. No es disfrutar la comida, que es un don de Dios, sino dejar que el apetito mande: comer sin hambre, comer de más, vivir pensando en el siguiente bocado. Así funciona toda adicción: siempre una más.', 'The Fathers list it first because it is the door to all the others: whoever cannot rule his belly rules nothing. It is not enjoying food, which is a gift of God, but letting appetite give the orders: eating without hunger, eating too much, living for the next bite. Every addiction works this way: always one more.'],
      name: ['Gula', 'Gluttony'], greek: 'Gastrimargia', title: ['la Boca Insaciable', 'the Insatiable Maw'], place: ['El Banquete Podrido', 'The Rotten Feast'],
      line: ['«Un bocado más... siempre uno más.»', '“One more bite... always one more.”'],
      corrupts: ['Corrompe la comida, que Dios creó buena para dar vida.', 'It corrupts food, which God created good to give life.'],
      pure: ['El pan vuelve a ser un don, no una cadena.', 'Bread is a gift again, not a chain.'],
      moves: [{ m: 'combo', w: 3, r: 100 }, { m: 'pull', w: 2 }, { m: 'leap', w: 2 }, { m: 'bile', w: 2 }],
    },
    {
      id: 'lujuria', virtue: 'castidad', hp: 760, dmg: 22, speed: 95, w: 24, h: 76, reach: 46, phases: [0.5], color: '#e0408a', music: 'tent',
      alias: null,
      lore: ['Toma el deseo, que Dios creó bueno para unir al hombre y a la mujer en el matrimonio, y lo convierte en consumo: mirar a las personas como objetos. Empieza con un pensamiento que se acepta y termina en esclavitud; hoy la pornografía es una de sus cadenas más fuertes. Promete placer y deja vacío y vergüenza.', 'It takes desire, which God made good to unite man and woman in marriage, and turns it into consumption: looking at people as objects. It begins with an accepted thought and ends in slavery; today pornography is one of its strongest chains. It promises pleasure and leaves emptiness and shame.'],
      name: ['Lujuria', 'Lust'], greek: 'Porneia', title: ['la Máscara Hermosa', 'the Beautiful Mask'], place: ['La Cámara de los Velos', 'The Chamber of Veils'],
      line: ['«Nadie lo sabrá. Solo esta vez.»', '“No one will know. Just this once.”'],
      corrupts: ['Corrompe el amor y la sexualidad, que Dios creó para la entrega en el matrimonio.', 'It corrupts love and sexuality, which God created for self-giving in marriage.'],
      pure: ['El amor vuelve a ser entrega, no posesión.', 'Love is self-giving again, not possession.'],
      moves: [{ m: 'combo', w: 3, r: 80 }, { m: 'teleport', w: 2 }, { m: 'charm', w: 3 }, { m: 'dash', w: 1 }],
    },
    {
      id: 'avaricia', virtue: 'desprendimiento', hp: 900, dmg: 24, speed: 55, w: 30, h: 62, reach: 44, phases: [0.5], color: '#e6c25a', blocks: true, music: 'camp',
      alias: ['Codicia', 'Greed'],
      lore: ['«Raíz de todos los males es el amor al dinero» (1 Timoteo 6:10). El dinero y las cosas son buenos para vivir y para compartir, pero la avaricia hace que vivas para ellos: nunca es suficiente y siempre hay miedo a perder. El avaro está encadenado a lo que cree poseer.', '"The love of money is the root of all evil" (1 Timothy 6:10). Money and things are good for living and for sharing, but greed makes you live for them: it is never enough, and there is always the fear of losing. The greedy man is chained to what he thinks he owns.'],
      name: ['Avaricia', 'Avarice'], greek: 'Philargyria', title: ['el Encadenado al Oro', 'the One Chained to Gold'], place: ['La Bóveda de las Cadenas', 'The Vault of Chains'],
      line: ['«Lo que tienes nunca es suficiente.»', '“What you have is never enough.”'],
      corrupts: ['Corrompe los bienes, que Dios nos dio para compartir.', 'It corrupts possessions, which God gave us to share.'],
      pure: ['Las manos se abren y vuelven a dar.', 'Hands open and give once more.'],
      moves: [{ m: 'combo', w: 3, r: 80 }, { m: 'coins', w: 3 }, { m: 'coinfan', w: 2 }, { m: 'leap', w: 1 }],
    },
    {
      id: 'ira', virtue: 'mansedumbre', hp: 940, dmg: 26, speed: 80, w: 32, h: 76, reach: 60, phases: [0.5], color: '#ff5020', enrage: true, music: 'boss',
      alias: null,
      lore: ['Dios nos dio la indignación para defender al débil y odiar el mal, no al hermano. La ira la convierte en fuego sin freno: rencor, venganza, palabras que hieren, golpes. Los Padres enseñan que nada oscurece tanto la mente para orar como el enojo guardado.', 'God gave us indignation to defend the weak and to hate evil, not our brother. Wrath turns it into an unbridled fire: grudges, revenge, wounding words, blows. The Fathers teach that nothing darkens the mind for prayer like anger held onto.'],
      name: ['Ira', 'Wrath'], greek: 'Orge', title: ['el Fuego sin Freno', 'the Unbridled Fire'], place: ['El Campo en Llamas', 'The Burning Field'],
      line: ['«Tienes derecho a odiar. Golpéame.»', '“You have every right to hate. Strike me.”'],
      corrupts: ['Corrompe el celo por la justicia, que Dios puso en el corazón para defender al débil.', 'It corrupts zeal for justice, which God placed in the heart to defend the weak.'],
      pure: ['La fuerza vuelve a servir a la justicia.', 'Strength serves justice once more.'],
      moves: [{ m: 'combo', w: 3, r: 100 }, { m: 'dash', w: 2 }, { m: 'leap', w: 2 }, { m: 'firefan', w: 2 }],
    },
    {
      id: 'tristeza', virtue: 'alegria', hp: 860, dmg: 22, speed: 50, w: 24, h: 70, reach: 50, phases: [0.5], color: '#80a8ff', hover: true, music: 'marsh',
      alias: ['Desesperanza', 'Despair'],
      lore: ['No es el dolor normal por una pérdida, ni las lágrimas del arrepentimiento, que sanan. Es la tristeza que nace de deseos frustrados y se encierra en sí misma: «nada vale la pena», «nada va a cambiar». San Pablo lo distingue: la tristeza según Dios lleva al arrepentimiento; la del mundo produce muerte (2 Corintios 7:10).', 'It is not the normal grief of a loss, nor the tears of repentance, which heal. It is the sorrow born of frustrated desires that closes in on itself: "nothing is worth it", "nothing will change". Saint Paul draws the line: godly sorrow leads to repentance; the sorrow of the world produces death (2 Corinthians 7:10).'],
      name: ['Tristeza', 'Sorrow'], greek: 'Lype', title: ['la Inconsolable', 'the Inconsolable'], place: ['La Catedral Anegada', 'The Drowned Cathedral'],
      line: ['«Nada va a cambiar. Ríndete.»', '“Nothing will ever change. Give up.”'],
      corrupts: ['Corrompe las lágrimas, que Dios nos dio para el arrepentimiento y el consuelo.', 'It corrupts tears, which God gave us for repentance and comfort.'],
      pure: ['Las lágrimas vuelven a lavar, no a ahogar.', 'Tears cleanse again instead of drowning.'],
      moves: [{ m: 'tears', w: 3 }, { m: 'tearfan', w: 2 }, { m: 'teleport', w: 2 }, { m: 'slow', w: 2 }, { m: 'combo', w: 1, r: 70 }],
    },
    {
      id: 'acedia', virtue: 'vigilancia', hp: 1040, dmg: 28, speed: 42, w: 64, h: 58, reach: 56, phases: [0.5], color: '#a0a0b0', music: 'crypt',
      alias: ['Pereza', 'Sloth'],
      lore: ['En Occidente la llaman pereza, pero es más que flojera: es el cansancio del alma, el «demonio del mediodía» que atacaba a los monjes a la hora más pesada. Hace que todo lo bueno parezca aburrido, que quieras estar en cualquier otro lugar y que lo dejes todo para mañana: la oración, el trabajo, tus deberes. Hoy se parece mucho a pasar horas sin rumbo frente a una pantalla.', 'The West calls it sloth, but it is more than laziness: it is the weariness of the soul, the "noonday demon" that attacked monks in the heaviest hour of the day. It makes everything good feel boring, makes you want to be anywhere else, and makes you leave it all for tomorrow: prayer, work, your duties. Today it looks a lot like hours spent drifting in front of a screen.'],
      name: ['Acedia', 'Acedia'], greek: 'Akedia', title: ['el Demonio del Mediodía', 'the Noonday Demon'], place: ['El Limbo del Polvo', 'The Dust Limbo'],
      line: ['«Mañana. Siempre mañana.»', '“Tomorrow. Always tomorrow.”'],
      corrupts: ['Corrompe el descanso y el trabajo, que Dios nos dio para reponer fuerzas y para servir.', 'It corrupts rest and work, which God gave us to restore our strength and to serve.'],
      pure: ['El alma despierta y vuelve a velar.', 'The soul wakes and keeps watch again.'],
      moves: [{ m: 'slow', w: 3 }, { m: 'nap', w: 2 }, { m: 'summon', w: 2 }, { m: 'combo', w: 2, r: 100 }, { m: 'leap', w: 1 }],
    },
    {
      id: 'vanagloria', virtue: 'modestia', hp: 980, dmg: 25, speed: 90, w: 22, h: 78, reach: 50, phases: [0.5], color: '#40c0b0', music: 'pavilion',
      alias: ['Vanidad', 'Vanity'],
      lore: ['Es buscar la admiración de los demás: hacer el bien para que te vean, vivir para los aplausos y los «me gusta». Los Padres dicen que es la pasión más astuta, porque ataca incluso a las virtudes: puedes ayunar o rezar solo para presumir. Es un espejo vacío: mientras más te miras, menos eres.', 'It is seeking the admiration of others: doing good to be seen, living for applause and likes. The Fathers call it the most cunning passion, because it attacks even the virtues: you can fast or pray just to show off. It is an empty mirror: the more you look at yourself, the less you are.'],
      name: ['Vanagloria', 'Vainglory'], greek: 'Kenodoxia', title: ['el Espejo Vacío', 'the Empty Mirror'], place: ['La Galería de Espejos', 'The Hall of Mirrors'],
      line: ['«Mírate. Mereces que todos te admiren.»', '“Look at yourself. You deserve everyone’s admiration.”'],
      corrupts: ['Corrompe la belleza y los talentos, que Dios nos dio para su gloria.', 'It corrupts beauty and talents, which God gave us for His glory.'],
      pure: ['Los talentos vuelven a dar gloria a Dios.', 'Talents give glory to God again.'],
      moves: [{ m: 'decoys', w: 2 }, { m: 'teleport', w: 2 }, { m: 'featherfan', w: 2 }, { m: 'combo', w: 3, r: 80 }, { m: 'dash', w: 1 }],
    },
    {
      id: 'soberbia', virtue: 'humildad', hp: 1700, dmg: 28, speed: 80, w: 36, h: 100, reach: 64, phases: [0.66, 0.33], color: '#a070ff', music: 'mehmed',
      alias: ['Orgullo', 'Hubris'],
      lore: ['La primera y la última. «El principio del pecado es la soberbia» (Eclesiástico 10:13): por ella cayó Lucifer, que quiso ser como Dios sin Dios. Es creer que no necesitas a nadie, que todo lo bueno es mérito tuyo y que los demás valen menos. De ella nacen la envidia y casi todas las demás; solo la humildad la derrota.', 'The first and the last. "Pride is the beginning of sin" (Sirach 10:13): through it Lucifer fell, wanting to be like God without God. It is believing you need no one, that every good thing is your own merit, and that others are worth less. Envy and nearly all the others are born from it; only humility defeats it.'],
      name: ['Soberbia', 'Pride'], greek: 'Hyperephania', title: ['el Dragón Caído', 'the Fallen Dragon'], place: ['La Torre Caída', 'The Fallen Tower'],
      line: ['«No necesitas a Dios. Sé tu propio dios.»', '“You don’t need God. Be your own god.”'],
      corrupts: ['Corrompe la dignidad del hombre, creado a imagen de Dios.', 'It corrupts the dignity of man, created in the image of God.'],
      pure: ['La imagen de Dios vuelve a brillar en el hombre.', 'The image of God shines in man again.'],
      moves: [
        { m: 'combo', w: 3, r: 100 }, { m: 'dash', w: 2 }, { m: 'leap', w: 2 }, { m: 'firefan', w: 2 },
        { m: 'teleport', w: 2, ph: 2 }, { m: 'summon', w: 1, ph: 2 }, { m: 'firerain', w: 2, ph: 2 }, { m: 'decoys', w: 2, ph: 3 }, { m: 'charm', w: 1, ph: 3 },
      ],
    },
  ];

  // ---------- Constructor de salas por piezas ----------
  const FB = 18, RH = 22, T = 16;
  AR.FB = FB;
  function grid(w) {
    const rows = [];
    for (let y = 0; y < RH; y++) rows.push(new Array(w).fill('.'));
    return {
      rows, saws: [],
      rect(x, y, ww, hh, ch) { for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) if (j >= 0 && j < RH && i >= 0 && i < w) rows[j][i] = ch || '#'; },
      set(x, y, ch) { if (y >= 0 && y < RH && x >= 0 && x < w) rows[y][x] = ch; },
      floor(x, n) { this.rect(x, FB, n, RH - FB, '#'); },
      pit(x, n) { this.rect(x, FB, n, RH - FB, '.'); this.rect(x, RH - 1, n, 1, '!'); },
      saw(x0, y0, x1, y1, period, r) { this.saws.push({ x0: x0 * T, y0: y0 * T, x1: x1 * T, y1: y1 * T, period, r: r || 9, ph: ((x0 * 7 + y0 * 3) % 10) / 10 }); },
    };
  }
  const P = {
    floor: (n, extra) => [n, (g, x) => { g.floor(x, n); if (extra === 'censer') g.set(x + (n >> 1), FB - 3, 'c'); if (extra === 'crawler') g.set(x + (n >> 1), FB - 1, 'w'); }, { t: 'floor' }],
    gap: (n) => [n, (g, x) => g.pit(x, n), { t: 'gap', n }],
    dashGap: (n) => [n + 2, (g, x) => { g.floor(x, 1); g.pit(x + 1, n); g.floor(x + n + 1, 1); g.rect(x, FB - 7, n + 2, 1, '!'); }, { t: 'dashGap', n }],
    orbs: (k, sp, rows, saws) => [k * sp + 2, (g, x) => {
      g.pit(x, k * sp + 2);
      for (let i = 0; i < k; i++) g.set(x + 2 + i * sp, rows ? rows[i % rows.length] : FB - 4, 'o');
      if (saws) for (let i = 0; i < k - 1; i++) { const sx = x + 2 + i * sp + sp / 2 + 0.5; g.saw(sx, FB + 1, sx, FB - 2.5, 2.4 + i * 0.3, 8); }
    }, { t: 'orbs', k, sp }],
    pogo: (n) => [n, (g, x) => { g.rect(x, FB, n, RH - FB, '#'); g.rect(x, FB, n, 1, '!'); for (let i = 2; i < n - 1; i += 4) g.set(x + i, FB - 2, 'o'); }, { t: 'pogo', n }],
    sawPogo: (n) => [n, (g, x) => { g.rect(x, FB, n, RH - FB, '#'); g.rect(x, FB, n, 1, '!'); for (let i = 2; i < n - 1; i += 4) g.saw(x + i + 0.5, FB - 1.5, x + i + 0.5, FB - 1.5, 1, 9); }, { t: 'sawPogo', n }],
    smoothWall: (h) => [10, (g, x) => { g.floor(x, 10); g.set(x + 2, FB - 3, 'o'); g.rect(x + 4, FB - h, 2, h, 'H'); g.rect(x + 4, 0, 2, FB - h, '.'); g.set(x + 5, FB - h - 1, 'u'); }, { t: 'smoothWall', h }],
    chimney: (h, thorns) => [13, (g, x) => {
      g.floor(x, 13); g.rect(x + 2, FB - h, 2, h - 3, '#'); g.rect(x + 7, FB - h, 2, h, '#');
      if (thorns) for (let j = FB - h + 3; j < FB - 4; j += 4) g.set(x + 3, j, '!');
    }, { t: 'chimney', h, thorns: !!thorns }],
    crumble: (k) => [k * 4 + 1, (g, x) => { g.pit(x, k * 4 + 1); for (let i = 0; i < k; i++) g.rect(x + 1 + i * 4, FB, 2, 1, '%'); }, { t: 'crumble', k }],
    fireTower: (h) => [14, (g, x) => { g.floor(x, 14); g.rect(x + 8, FB - h, 2, h, 'H'); g.rect(x + 8, 0, 2, FB - h, '.'); g.set(x + 7, FB - 1, '<'); g.set(x + 4, FB - 4, 'o'); }, { t: 'fireTower', h }],
    imps: (n, k) => [n, (g, x) => { g.pit(x, n); for (let i = 0; i < k; i++) g.set(x + Math.round(((i + 1) * n) / (k + 1)), FB - 3, 'i'); }, { t: 'imps', n, k }],
    // sierra que sube y baja en medio de un abismo: hay que saltar en el momento justo
    sawGap: (n) => [n, (g, x) => { g.pit(x, n); g.saw(x + n / 2, FB - 7, x + n / 2, FB + 1, 2.2, 10); }, { t: 'gap', n, saw: true }],
    // sierras que corren por el suelo: hay que saltarlas
    sawFloor: (n) => [n, (g, x) => { g.floor(x, n); g.saw(x + 1, FB - 0.6, x + n / 2 - 0.5, FB - 0.6, 2.6, 8); g.saw(x + n / 2 + 0.5, FB - 0.6, x + n - 1, FB - 0.6, 3.1, 8); }, { t: 'floor', saw: true }],
  };
  AR.P = P;

  function rungPieces(d, part) {
    const r = G.rng(1000 + d * 37 + part * 11);
    const pick = (arr) => arr[Math.floor(r() * arr.length)];
    const mk = {
      gap: () => (r() < 0.5 ? P.gap(4 + Math.min(2, d >> 1)) : P.sawGap(5)),
      dash: () => P.dashGap(6),
      orbs: () => P.orbs(Math.min(6, 2 + (d >> 1)), 5, d >= 2 ? pick([[FB - 4, FB - 5], [FB - 5, FB - 4], [FB - 4, FB - 5, FB - 5]]) : null, d >= 3),
      pogo: () => P.pogo(Math.min(25, 9 + d * 2)),
      sawPogo: () => P.sawPogo(Math.min(21, 9 + d * 2)),
      wall: () => P.smoothWall(7),
      chimney: () => P.chimney(Math.min(14, 9 + (d >> 1)), d >= 3),
      crumble: () => P.crumble(3 + (d >> 1)),
      fire: () => P.fireTower(8),
      imps: () => P.imps(Math.min(18, 10 + d), 1 + (d >> 1)),
      sawFloor: () => P.sawFloor(10),
    };
    const pool = ['gap', 'orbs', 'pogo', 'wall', 'chimney', 'crumble', 'imps', 'sawFloor', 'dash', 'fire'];
    if (d >= 1) pool.push('sawPogo', 'orbs');
    if (d >= 3) pool.push('chimney', 'sawPogo', 'imps');
    const n = 8 + (d >> 1);
    const out = [];
    let last = null;
    for (let k = 0; k < n; k++) {
      let t;
      do { t = pick(pool); } while (t === last);
      last = t;
      out.push(mk[t]());
      out.push(P.floor(k % 3 === 2 ? 4 : 3, k % 3 === 1 ? 'censer' : r() < 0.25 + d * 0.06 ? 'crawler' : null));
    }
    return out;
  }

  function buildRoom(id, pieces, opts) {
    const w = pieces.reduce((a, p) => a + p[0], 0) + 18;
    const g = grid(w);
    g.floor(0, 9);
    g.set(2, FB - 1, '1');
    g.set(5, FB - 1, 'K');
    let x = 9;
    const meta = [];
    for (const [n, fn, m] of pieces) { fn(g, x); meta.push(Object.assign({ x, w: n }, m)); x += n; }
    g.floor(x, 9);
    if (opts.shrine) g.set(x + 3, FB - 1, 'S');
    g.set(x + 7, FB - 1, 'E');
    g.rect(0, 0, 1, FB, '#');
    return Object.assign({ id, w, h: RH, map: g.rows.map((rw) => rw.join('')), exits: {}, pieces: meta, saws: g.saws }, opts);
  }

  AR.ROOMS = {};
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  AR.ROMAN = ROMAN;
  AR.PASSIONS.forEach((P_, i) => {
    const theme = 's_' + P_.id;
    const amb = P_.id === 'tristeza' || P_.id === 'acedia' ? 0.5 : 0.42;
    for (const part of [0, 1]) {
      const id = 'r' + i + (part ? 'b' : 'a');
      AR.ROOMS[id] = buildRoom(id, rungPieces(i, part), {
        theme, music: P_.music, amb, rung: i, part, shrine: part === 1,
        next: part ? 'a' + i : 'r' + i + 'b',
        name: ROMAN[i] + ' · ' + P_.place[0] + (part ? ' (II)' : ''), nameEn: ROMAN[i] + ' · ' + P_.place[1] + (part ? ' (II)' : ''),
      });
    }
    // arena: cerrada hasta vencer al demonio; luego se abre hacia el siguiente peldaño
    const aw = 36, rows = [];
    for (let y = 0; y < 17; y++) rows.push(new Array(aw).fill('.'));
    const g = { rect(x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let k = x; k < x + w; k++) if (j >= 0 && j < 17 && k >= 0 && k < aw) rows[j][k] = ch || '#'; } };
    g.rect(0, 0, aw, 2); g.rect(0, 15, aw, 2); g.rect(0, 0, 2, 11); g.rect(aw - 2, 0, 2, 11);
    g.rect(aw - 2, 11, 2, 4, 'J');
    g.rect(8, 10, 4, 1, '='); g.rect(24, 10, 4, 1, '=');
    rows[14][3] = '1'; rows[14][27] = 'P';
    rows[14][6] = 'T'; rows[14][18] = 'T'; rows[14][30] = 'T';
    const lock = [];
    for (let y = 11; y <= 14; y++) { lock.push([0, y]); lock.push([1, y]); }
    AR.ROOMS['a' + i] = {
      id: 'a' + i, w: aw, h: 17, theme, music: P_.music, amb: 0.48, map: rows.map((r) => r.join('')),
      exits: i < 7 ? { right: { to: 'r' + (i + 1) + 'a', at: '1' } } : {},
      lock, bossTrigger: 9, passion: i, name: P_.name[0] + ', ' + P_.title[0], nameEn: P_.name[1] + ', ' + P_.title[1],
    };
  });
  Object.assign(G.ROOMS, AR.ROOMS);
})();
