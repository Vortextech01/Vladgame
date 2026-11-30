/* VLAD: THE ORTHODOX WARRIOR — el mapa: salas interconectadas estilo metroidvania
   Leyenda: # sólido · = plataforma · ^ estacas · D puerta · C troiță (guardado) · T antorcha
   N personaje · j jenízaro · a arquero · l lancero · G Agha · Z Hamza Bey
   R reliquia (doble salto) · F frasco · V vida · $ bolsa de ducados · 0-9 puntos de entrada */
'use strict';
(function () {
  const G = window.G;
  const ROOMS = (G.ROOMS = {});

  function room(id, def, build) {
    const rows = [];
    for (let y = 0; y < def.h; y++) rows.push(new Array(def.w).fill('.'));
    const api = {
      rect(x, y, w, h, ch) {
        ch = ch || '#';
        for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (j >= 0 && j < def.h && i >= 0 && i < def.w) rows[j][i] = ch;
      },
      plat(x, y, w) { this.rect(x, y, w, 1, '='); },
      set(x, y, ch) { rows[y][x] = ch; },
    };
    build(api);
    def.id = id;
    def.map = rows.map((r) => r.join(''));
    ROOMS[id] = def;
  }

  room('capilla', {
    w: 30, h: 17, theme: 'chapel', music: 'chapel', name: 'Capilla de Poenari',
    exits: { right: { to: 'patio', at: '1' } },
    npc: { id: 'nicodim', spec: 'priest', name: 'Părintele Nicodim' },
  }, (g) => {
    g.rect(0, 0, 30, 2); g.rect(0, 15, 30, 2); g.rect(0, 0, 2, 17); g.rect(28, 0, 2, 12);
    g.rect(13, 2, 4, 2); g.rect(14, 4, 2, 1);
    g.plat(6, 10, 5); g.plat(19, 10, 5);
    g.set(4, 14, 'T'); g.set(24, 14, 'T'); g.set(8, 9, 'T'); g.set(21, 9, 'T');
    g.set(10, 14, 'C'); g.set(16, 14, 'N');
    g.set(5, 14, '0'); g.set(27, 14, '1');
    g.set(21, 9, '$');
  });

  room('patio', {
    w: 60, h: 17, theme: 'castle', music: 'castle', name: 'Patio de la Fortaleza',
    exits: { left: { to: 'capilla', at: '1' }, right: { to: 'murallas', at: '1' } },
  }, (g) => {
    g.rect(0, 15, 60, 2); g.rect(0, 0, 2, 12);
    g.rect(18, 13, 6, 2); g.rect(24, 11, 5, 4);
    g.plat(32, 10, 5); g.plat(40, 7, 4);
    g.rect(58, 0, 2, 9);
    g.set(2, 14, '1'); g.set(57, 14, '2');
    g.set(12, 14, 'j'); g.set(46, 14, 'j'); g.set(34, 9, 'a');
    g.set(8, 14, 'T'); g.set(26, 10, 'T'); g.set(52, 14, 'T');
    g.set(41, 6, '$');
  });

  room('murallas', {
    w: 70, h: 17, theme: 'castle', music: 'castle', name: 'Murallas de Poenari',
    exits: { left: { to: 'patio', at: '2' }, right: { to: 'puerta', at: '1' } },
  }, (g) => {
    g.rect(0, 15, 70, 2);
    g.rect(20, 15, 4, 1, '^');
    g.rect(30, 9, 4, 6); g.plat(26, 12, 3);
    g.rect(37, 15, 4, 1, '^');
    g.rect(46, 9, 4, 6); g.plat(42, 12, 3);
    g.plat(54, 4, 4);
    g.set(1, 14, '1'); g.set(68, 14, '2');
    g.set(14, 14, 'j'); g.set(31, 8, 'a'); g.set(47, 8, 'a'); g.set(58, 14, 'j');
    g.set(5, 14, 'T'); g.set(33, 8, 'T'); g.set(62, 14, 'T');
    g.set(21, 12, '$'); g.set(55, 3, 'V');
  });

  room('puerta', {
    w: 44, h: 17, theme: 'castle', music: 'castle', name: 'Puerta del Voivoda',
    exits: { left: { to: 'murallas', at: '2' }, right: { to: 'camino', at: '1' } },
  }, (g) => {
    g.rect(0, 15, 24, 2); g.rect(39, 15, 5, 2);
    g.rect(24, 15, 15, 1, '=');
    g.rect(14, 0, 4, 10);
    g.set(6, 14, 'C'); g.set(3, 14, 'T'); g.set(10, 14, 'T'); g.set(13, 14, 'T'); g.set(18, 14, 'T');
    g.set(21, 14, 'j'); g.set(31, 14, 'l');
    g.set(1, 14, '1'); g.set(42, 14, '2');
  });

  room('camino', {
    w: 90, h: 17, theme: 'forest', music: 'forest', name: 'Camino de los Cárpatos',
    exits: { left: { to: 'puerta', at: '2' }, right: { to: 'aldea', at: '1' }, down: { to: 'cripta', at: '1' } },
  }, (g) => {
    g.rect(0, 15, 90, 2);
    g.rect(60, 15, 3, 2, '.');
    g.rect(20, 13, 8, 2); g.rect(23, 11, 3, 2);
    g.plat(35, 12, 4); g.plat(44, 10, 4);
    g.set(1, 14, '1'); g.set(88, 14, '2'); g.set(65, 14, '3');
    g.set(14, 14, 'j'); g.set(24, 10, 'a'); g.set(39, 14, 'j'); g.set(51, 14, 'l'); g.set(72, 14, 'j'); g.set(81, 14, 'a');
    g.set(57, 14, 'T'); g.set(66, 14, 'T'); g.set(8, 14, 'T');
    g.set(36, 11, '$');
  });

  room('cripta', {
    w: 34, h: 30, theme: 'crypt', music: 'crypt', name: 'Cripta del Monasterio de Snagov',
    exits: { up: { to: 'camino', at: '3' } },
  }, (g) => {
    g.rect(0, 0, 34, 30);
    g.rect(14, 0, 4, 12, '.');
    g.rect(2, 12, 30, 14, '.');
    g.plat(14, 2, 2); g.plat(16, 5, 2); g.plat(14, 8, 2); g.plat(16, 11, 2);
    g.plat(15, 14, 4); g.plat(10, 17, 4); g.plat(16, 20, 4); g.plat(10, 23, 4);
    g.plat(3, 16, 4);
    g.rect(24, 23, 8, 3);
    g.set(15, 1, '1');
    g.set(6, 25, 'C');
    g.set(20, 25, 'j'); g.set(26, 22, 'l'); g.set(12, 25, 'j');
    g.set(29, 22, 'R'); g.set(4, 15, 'F');
    g.set(3, 25, 'T'); g.set(9, 25, 'T'); g.set(24, 22, 'T'); g.set(31, 22, 'T'); g.set(18, 25, 'T');
  });

  room('aldea', {
    w: 60, h: 17, theme: 'village', music: 'village', name: 'Aldea Quemada',
    exits: { left: { to: 'camino', at: '2' }, right: { to: 'campamento', at: '1' } },
    npc: { id: 'ana', spec: 'widow', name: 'Ana, la viuda' },
  }, (g) => {
    g.rect(0, 15, 60, 2);
    g.plat(18, 12, 5); g.plat(26, 10, 4);
    g.rect(53, 10, 2, 5);
    g.set(8, 14, 'C'); g.set(13, 14, 'N');
    g.set(25, 14, 'j'); g.set(27, 9, 'a'); g.set(41, 14, 'j'); g.set(47, 14, 'l');
    g.set(4, 14, 'T'); g.set(21, 14, 'T'); g.set(36, 14, 'T'); g.set(50, 14, 'T');
    g.set(19, 11, '$');
    g.set(1, 14, '1'); g.set(58, 14, '2');
  });

  room('campamento', {
    w: 92, h: 17, theme: 'camp', music: 'camp', name: 'Campamento Otomano',
    exits: { left: { to: 'aldea', at: '2' }, right: { to: 'tienda', at: '1' } },
  }, (g) => {
    g.rect(0, 15, 92, 2);
    g.rect(14, 15, 3, 1, '^');
    g.rect(22, 13, 3, 2); g.plat(28, 11, 4);
    g.rect(86, 0, 1, 11); g.rect(86, 11, 1, 4, 'D');
    g.set(1, 14, '1'); g.set(90, 14, '2');
    g.set(9, 14, 'j'); g.set(29, 10, 'a'); g.set(35, 14, 'l'); g.set(42, 14, 'a'); g.set(47, 14, 'j');
    g.set(64, 14, 'G');
    g.set(79, 14, 'C');
    g.set(5, 14, 'T'); g.set(20, 14, 'T'); g.set(54, 14, 'T'); g.set(74, 14, 'T'); g.set(84, 14, 'T');
    g.set(23, 12, '$');
  });

  const lockRect = (x, y, w, h) => { const a = []; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) a.push([i, j]); return a; };

  room('tienda', {
    w: 36, h: 17, theme: 'tent', music: 'tent', name: 'Tienda de Hamza Bey',
    exits: { left: { to: 'campamento', at: '2' }, right: { to: 'pantano', at: '1' } },
    lock: lockRect(0, 11, 2, 4).concat(lockRect(34, 11, 2, 4)), bossTrigger: 9,
  }, (g) => {
    g.rect(0, 0, 36, 2); g.rect(0, 15, 36, 2); g.rect(0, 0, 2, 11); g.rect(34, 0, 2, 11);
    g.plat(8, 10, 4); g.plat(24, 10, 4);
    g.set(2, 14, '1'); g.set(33, 14, '2');
    g.set(27, 14, 'Z');
    g.set(6, 14, 'T'); g.set(30, 14, 'T'); g.set(18, 14, 'T');
  });

  // ===== Segunda parte: hacia Târgoviște y el sultán =====
  room('pantano', {
    w: 90, h: 17, theme: 'marsh', music: 'marsh', name: 'Pantanos de Giurgiu',
    exits: { left: { to: 'tienda', at: '2' }, right: { to: 'targoviste', at: '1' }, up: { to: 'ermita', at: '1' } },
  }, (g) => {
    g.rect(0, 15, 90, 2);
    g.rect(18, 15, 4, 2, '.'); g.rect(18, 15, 4, 1, '~');
    g.rect(38, 15, 6, 2, '.'); g.rect(38, 15, 6, 1, '~');
    g.rect(58, 15, 5, 2, '.'); g.rect(58, 15, 5, 1, '~'); g.plat(59, 12, 3);
    g.rect(47, 13, 5, 2);
    g.plat(66, 12, 4);
    g.plat(76, 12, 3); g.plat(80, 9, 3); g.plat(76, 6, 3); g.plat(80, 3, 3);
    g.set(6, 14, 'C');
    g.set(27, 14, 'k'); g.set(34, 14, 'j'); g.set(49, 12, 'm'); g.set(67, 11, 'a'); g.set(73, 14, 'j');
    g.set(4, 14, 'T'); g.set(10, 14, 'T'); g.set(30, 14, 'T'); g.set(54, 14, 'T'); g.set(71, 14, 'T');
    g.set(60, 11, '$');
    g.set(1, 14, '1'); g.set(88, 14, '2'); g.set(81, 2, '3');
  });

  room('ermita', {
    w: 40, h: 20, theme: 'chapel', music: 'crypt', name: 'Ermita de San Jorge',
    exits: { down: { to: 'pantano', at: '3' } },
    lock: lockRect(3, 18, 3, 1), bossTrigger: 12,
  }, (g) => {
    g.rect(0, 0, 40, 2); g.rect(0, 18, 40, 2); g.rect(0, 0, 2, 20); g.rect(38, 0, 2, 20);
    g.rect(3, 18, 3, 2, '.');
    g.plat(10, 14, 4); g.plat(26, 14, 4); g.plat(18, 11, 4);
    g.set(8, 17, '1');
    g.set(30, 17, 'Y');
    g.set(12, 17, 'T'); g.set(24, 17, 'T'); g.set(35, 17, 'T');
  });

  room('targoviste', {
    w: 100, h: 24, theme: 'city', music: 'city', name: 'Ruinas de Târgoviște',
    exits: { left: { to: 'pantano', at: '2' }, right: { to: 'corte', at: '1' }, up: { to: 'paso', at: '1' } },
    npc: { id: 'macarie', spec: 'priest', name: 'Fratele Macarie' },
    npcTop: { x: 1072, y: 48 },
    claws: [[61, 5, 1], [61, 8, 1], [61, 11, 1], [61, 14, 1], [61, 17, 1]].concat([[66, 6, -1], [66, 9, -1], [66, 12, -1], [66, 15, -1], [66, 18, -1]]),
  }, (g) => {
    g.rect(0, 22, 100, 2);
    g.rect(14, 20, 4, 2); g.rect(30, 19, 6, 3);
    g.plat(40, 17, 4);
    g.rect(60, 3, 2, 17); g.rect(66, 3, 2, 17);
    g.plat(63, 17, 2); g.plat(62, 7, 2);
    g.rect(92, 0, 2, 18); g.rect(92, 18, 2, 4, 'X');
    g.set(22, 21, 'C'); g.set(26, 21, 'N');
    g.set(10, 21, 'j'); g.set(33, 18, 'm'); g.set(41, 16, 'a'); g.set(46, 21, 'k'); g.set(53, 21, 'l');
    g.set(74, 21, 'j'); g.set(81, 21, 'k'); g.set(88, 21, 'm');
    g.set(6, 21, 'T'); g.set(19, 21, 'T'); g.set(38, 21, 'T'); g.set(57, 21, 'T'); g.set(70, 21, 'T'); g.set(86, 21, 'T');
    g.set(64, 21, '$'); g.set(62, 6, 'V');
    g.set(1, 21, '1'); g.set(98, 21, '2'); g.set(67, 2, '3');
  });

  room('corte', {
    w: 50, h: 17, theme: 'palace', music: 'chapel', name: 'Curtea Domnească',
    exits: { left: { to: 'targoviste', at: '2' } },
    lock: lockRect(0, 11, 2, 4), bossTrigger: 14,
  }, (g) => {
    g.rect(0, 0, 50, 2); g.rect(0, 15, 50, 2); g.rect(0, 0, 2, 11); g.rect(48, 0, 2, 17);
    g.plat(12, 10, 4); g.plat(34, 10, 4); g.plat(23, 7, 4);
    g.set(2, 14, '1'); g.set(6, 14, 'C');
    g.set(38, 14, 'U');
    g.set(10, 14, 'T'); g.set(20, 14, 'T'); g.set(30, 14, 'T'); g.set(44, 14, 'T');
  });

  room('paso', {
    w: 40, h: 40, theme: 'mountain', music: 'mountain', name: 'Paso de los Cárpatos',
    exits: { down: { to: 'targoviste', at: '3' }, right: { to: 'campo', at: '1' } },
    claws: [[32, 12, 1], [32, 15, 1], [32, 18, 1], [32, 21, 1], [32, 24, 1], [32, 27, 1]].concat([[36, 11, -1], [36, 14, -1], [36, 17, -1], [36, 20, -1], [36, 23, -1], [36, 26, -1], [36, 29, -1]]),
  }, (g) => {
    g.rect(0, 0, 40, 40);
    g.rect(4, 4, 32, 34, '.');
    g.rect(16, 38, 4, 2, '.');
    g.plat(24, 35, 4);
    g.rect(30, 32, 6, 1);
    g.rect(31, 10, 2, 20);
    g.plat(24, 8, 3); g.plat(16, 8, 3); g.rect(4, 8, 8, 1);
    g.rect(36, 4, 4, 5, '.');
    g.set(6, 7, 'C'); g.set(9, 7, 'I'); g.set(17, 7, 'V'); g.set(6, 37, 'F');
    g.set(31, 9, 'a'); g.set(10, 37, 'k'); g.set(28, 37, 'j');
    g.set(25, 37, 'T'); g.set(12, 37, 'T'); g.set(4, 7, 'T');
    g.set(22, 37, '1'); g.set(38, 8, '2');
  });

  room('campo', {
    w: 110, h: 17, theme: 'nightcamp', music: 'camp', name: 'Campamento del Sultán',
    exits: { left: { to: 'paso', at: '2' }, right: { to: 'pabellon', at: '1' } },
  }, (g) => {
    g.rect(0, 15, 110, 2);
    g.rect(20, 15, 3, 1, '^'); g.rect(64, 15, 4, 1, '^');
    g.rect(30, 13, 3, 2); g.plat(36, 11, 4);
    g.rect(52, 12, 4, 3); g.plat(58, 9, 4);
    g.rect(96, 0, 2, 11); g.rect(96, 11, 2, 4, 'X');
    g.set(104, 14, 'C');
    g.set(10, 14, 'j'); g.set(16, 14, 'k'); g.set(37, 10, 'a'); g.set(46, 14, 'l'); g.set(53, 11, 'm');
    g.set(59, 8, 'a'); g.set(72, 14, 'j'); g.set(78, 14, 'k'); g.set(84, 14, 'm'); g.set(90, 14, 'l');
    g.set(5, 14, 'T'); g.set(26, 14, 'T'); g.set(44, 14, 'T'); g.set(62, 14, 'T'); g.set(75, 14, 'T'); g.set(94, 14, 'T'); g.set(100, 14, 'T');
    g.set(31, 12, '$'); g.set(61, 8, 'F');
    g.set(1, 14, '1'); g.set(108, 14, '2');
  });

  room('pabellon', {
    w: 44, h: 17, theme: 'pavilion', music: 'pavilion', name: 'Pabellón del Sultán',
    exits: { left: { to: 'campo', at: '2' } },
    lock: lockRect(0, 11, 2, 4), bossTrigger: 10,
  }, (g) => {
    g.rect(0, 0, 44, 2); g.rect(0, 15, 44, 2); g.rect(0, 0, 2, 11); g.rect(42, 0, 2, 17);
    g.plat(8, 10, 4); g.plat(32, 10, 4); g.plat(19, 7, 6);
    g.set(2, 14, '1');
    g.set(34, 14, 'W');
    g.set(6, 14, 'T'); g.set(22, 14, 'T'); g.set(38, 14, 'T');
  });

  // Diálogos
  G.DIALOG = {
    nicodim: [
      ['Părintele Nicodim', 'Voivoda... El sultán Mehmed ha cruzado el Danubio. Sus jenízaros ya trepan por las murallas de Poenari.'],
      ['Părintele Nicodim', 'Envía a Hamza Bey, su perro de caza, para llevarle tu cabeza en una bandeja de plata.'],
      ['Părintele Nicodim', 'Lleva la Cruz en el pecho y la espada en la mano. Por Valaquia y por la fe de nuestros padres.'],
      ['Părintele Nicodim', 'Reza ante las troițe del camino: allí recobrarás fuerzas y tus frascos de mirra. Pero recuerda: el enemigo también reagrupará sus filas.'],
      ['Părintele Nicodim', 'Y si caes, hijo mío, tus ducados quedarán donde corra tu sangre. Vuelve a por ellos.'],
    ],
    nicodim2: [
      ['Părintele Nicodim', 'Doamne miluiește. Que el Señor guíe tu espada, Voivoda.'],
    ],
    ana: [
      ['Ana, la viuda', '¡Voivoda! Lo quemaron todo... la iglesia, las casas, a mi Ioan...'],
      ['Ana, la viuda', 'Su campamento está tras esa empalizada. Ningún hombre puede saltarla.'],
      ['Ana, la viuda', 'Pero los monjes de Snagov guardaban en la cripta, bajo el camino del bosque, una reliquia del Arcángel Miguel. Dicen que da alas a quien es digno.'],
      ['Ana, la viuda', 'Busca el pozo en el camino... y que Dios te acompañe.'],
    ],
    ana2: [
      ['Ana, la viuda', 'Con las alas del Arcángel, la empalizada no te detendrá. ¡Vénganos, Voivoda!'],
    ],
    macarie: [
      ['Fratele Macarie', '¡Voivoda! Gracias a Dios que vives. Târgoviște arde, y el sultán acampa al otro lado de los montes.'],
      ['Fratele Macarie', 'Y hay algo peor: tu hermano Radu cabalga con los turcos. Se ha adueñado de la Curtea Domnească, el palacio de tu padre.'],
      ['Fratele Macarie', 'Han tapiado la entrada con piedra. Pero los muros agrietados ceden ante una embestida digna de San Jorge.'],
      ['Fratele Macarie', 'En el palacio, tu padre guardaba el medallón de la Orden del Dragón. Con él podrías escalar la torre en ruinas y cruzar los Cárpatos hasta el pabellón del sultán.'],
    ],
    macarie2: [
      ['Fratele Macarie', 'Desde aquí arriba se ven los Cárpatos. Salta hacia el cielo, Voivoda, y cruza el paso.'],
      ['Fratele Macarie', 'Al otro lado de los montes duerme Mehmed. Esta noche, Valaquia despierta.'],
    ],
    macarieCall: [
      ['Fratele Macarie', '¡Voivoda! ¡Traes el medallón de la Orden del Dragón! Que Dios tenga piedad del alma de tu hermano...'],
      ['Fratele Macarie', '¿Ves la torre en ruinas, al este? Las garras del Dragón brillan en sus muros. Métete entre ellos por debajo y sube saltando de muro en muro.'],
      ['Fratele Macarie', 'Mantén la dirección contra el muro para aferrarte, y pulsa SALTAR para impulsarte al muro de enfrente.'],
      ['Fratele Macarie', 'No te detengas a mitad de camino. Yo subiré por la escalera de los monjes y te esperaré en lo más alto: desde allí se cruza a los Cárpatos.'],
    ],
    macarieTop: [
      ['Fratele Macarie', '(desde lo alto de la torre) ¡Bien, Voivoda! ¡Pero no te quedes ahí!'],
      ['Fratele Macarie', '¡Sigue subiendo, de muro en muro, hasta arriba del todo! ¡Te espero en la cima de la torre!'],
    ],
  };

  G.ITEMS = {
    relic: { name: 'Alas del Arcángel Mihail', desc: 'Una reliquia de plumas doradas custodiada por los monjes de Snagov. Pulsa SALTAR en el aire para un segundo salto.' },
    flask: { name: 'Frasco de Mirra', desc: 'Mirra santa del monasterio. Un frasco de curación más.' },
    vida: { name: 'Corazón de Argeș', desc: 'Una reliquia de los voivodas antiguos. Tu vida máxima aumenta.' },
    key: { name: 'Llave del Agha', desc: 'Llave de hierro arrebatada al Agha de los jenízaros. Abre la empalizada de la tienda de Hamza Bey.' },
    bag: { name: 'Bolsa de ducados', desc: '' },
    lunge: { name: 'Lanza de San Jorge', desc: 'La lanza del santo que venció al dragón. Pulsa ATACAR mientras esquivas para lanzar una Embestida que atraviesa escudos y derriba muros agrietados.' },
    medal: { name: 'Medallón de la Orden del Dragón', desc: 'El emblema de tu padre, Vlad Dracul. Mantén la dirección contra un muro para deslizarte y pulsa SALTAR para impulsarte desde él.' },
    ilie: { name: 'Trueno de San Ilie', desc: 'El profeta que subió al cielo en un carro de fuego. Mantén ARRIBA y pulsa PLEGARIA para que caigan rayos sobre tus enemigos (50 de fervor).' },
  };

  G.BOSS_LINES = {
    bey: '«Tu cabeza adornará la tienda del sultán, Kazıklı.»',
    deli: '«¡Ja! ¡La lanza del santo no es para ti, valaco!»',
    radu: '«Hermano... el sultán te ofrece la paz. Arrodíllate, como hice yo.»',
    mehmed: '«Tomé Constantinopla. Valaquia no será más que otra provincia.»',
  };

  // Versículos para animarte al caer (Reina-Valera 1960)
  G.VERSES = [
    ['Porque siete veces cae el justo, y vuelve a levantarse.', 'Proverbios 24:16'],
    ['Mira que te mando que te esfuerces y seas valiente; no temas ni desmayes, porque Jehová tu Dios estará contigo en dondequiera que vayas.', 'Josué 1:9'],
    ['Velad, estad firmes en la fe; portaos varonilmente, y esforzaos.', '1 Corintios 16:13'],
    ['Todo lo puedo en Cristo que me fortalece.', 'Filipenses 4:13'],
    ['Pero los que esperan a Jehová tendrán nuevas fuerzas; levantarán alas como las águilas; correrán, y no se cansarán; caminarán, y no se fatigarán.', 'Isaías 40:31'],
    ['Bendito sea Jehová, mi roca, quien adiestra mis manos para la batalla, y mis dedos para la guerra.', 'Salmo 144:1'],
    ['Esforzaos y cobrad ánimo; no temáis, ni tengáis miedo de ellos, porque Jehová tu Dios es el que va contigo; no te dejará, ni te desamparará.', 'Deuteronomio 31:6'],
    ['He peleado la buena batalla, he acabado la carrera, he guardado la fe.', '2 Timoteo 4:7'],
    ['Por lo demás, hermanos míos, fortaleceos en el Señor, y en el poder de su fuerza.', 'Efesios 6:10'],
    ['Esfuérzate, y sé hombre.', '1 Reyes 2:2'],
    ['Tú, enemiga mía, no te alegres de mí, porque aunque caí, me levantaré; aunque more en tinieblas, Jehová será mi luz.', 'Miqueas 7:8'],
    ['Que estamos atribulados en todo, mas no angustiados; en apuros, mas no desesperados; perseguidos, mas no desamparados; derribados, pero no destruidos.', '2 Corintios 4:8-9'],
    ['No temas, porque yo estoy contigo; no desmayes, porque yo soy tu Dios que te esfuerzo; siempre te ayudaré, siempre te sustentaré con la diestra de mi justicia.', 'Isaías 41:10'],
    ['Pues me ceñiste de fuerzas para la pelea; has humillado a mis enemigos debajo de mí.', 'Salmo 18:39'],
    ['No nos cansemos, pues, de hacer bien; porque a su tiempo segaremos, si no desmayamos.', 'Gálatas 6:9'],
    ['Pero esforzaos vosotros, y no desfallezcan vuestras manos, pues hay recompensa para vuestra obra.', '2 Crónicas 15:7'],
    ['Jehová es mi luz y mi salvación; ¿de quién temeré? Jehová es la fortaleza de mi vida; ¿de quién he de atemorizarme?', 'Salmo 27:1'],
    ['No temáis delante de ellos; acordaos del Señor, grande y temible, y pelead por vuestros hermanos, por vuestros hijos y por vuestras hijas.', 'Nehemías 4:14'],
    ['Antes, en todas estas cosas somos más que vencedores por medio de aquel que nos amó.', 'Romanos 8:37'],
    ['Corramos con paciencia la carrera que tenemos por delante, puestos los ojos en Jesús, el autor y consumador de la fe.', 'Hebreos 12:1-2'],
    ['Bienaventurado el varón que soporta la tentación; porque cuando haya resistido la prueba, recibirá la corona de vida.', 'Santiago 1:12'],
    ['Pelea la buena batalla de la fe, echa mano de la vida eterna.', '1 Timoteo 6:12'],
    ['Jehová es mi fortaleza y mi escudo; en él confió mi corazón, y fui ayudado.', 'Salmo 28:7'],
    ['Sé fiel hasta la muerte, y yo te daré la corona de la vida.', 'Apocalipsis 2:10'],
    ['Aguarda a Jehová; esfuérzate, y aliéntese tu corazón; sí, espera a Jehová.', 'Salmo 27:14'],
    ['Con Dios haremos proezas, y él hollará a nuestros enemigos.', 'Salmo 60:12'],
  ];
})();
