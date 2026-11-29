/* VOIVODA — el mapa: salas interconectadas estilo metroidvania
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

  room('tienda', {
    w: 36, h: 17, theme: 'tent', music: 'tent', name: 'Tienda de Hamza Bey',
    exits: { left: { to: 'campamento', at: '2' } },
  }, (g) => {
    g.rect(0, 0, 36, 2); g.rect(0, 15, 36, 2); g.rect(0, 0, 2, 11); g.rect(34, 0, 2, 15);
    g.plat(8, 10, 4); g.plat(24, 10, 4);
    g.set(2, 14, '1');
    g.set(27, 14, 'Z');
    g.set(6, 14, 'T'); g.set(30, 14, 'T'); g.set(18, 14, 'T');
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
  };

  G.ITEMS = {
    relic: { name: 'Alas del Arcángel Mihail', desc: 'Una reliquia de plumas doradas custodiada por los monjes de Snagov. Pulsa SALTAR en el aire para un segundo salto.' },
    flask: { name: 'Frasco de Mirra', desc: 'Mirra santa del monasterio. Un frasco de curación más.' },
    vida: { name: 'Corazón de Argeș', desc: 'Una reliquia de los voivodas antiguos. Tu vida máxima aumenta.' },
    key: { name: 'Llave del Agha', desc: 'Llave de hierro arrebatada al Agha de los jenízaros. Abre la empalizada de la tienda de Hamza Bey.' },
    bag: { name: 'Bolsa de ducados', desc: '' },
  };
})();
