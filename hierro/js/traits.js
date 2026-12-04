// Super Bible Bros — identidad de cada luchador (como en Smash): un rasgo propio por personaje,
// movimientos nuevos donde se repetían, y la lista de movimientos (pausa y selección).
(function () {
  'use strict';
  const CH = H.CHARS, hb = H.hb, P = H.pose, TAU = Math.PI * 2;
  const clamp = H.clamp;
  const L2 = (a) => H.L(a[0], a[1]);

  // ---------------------------------------------------------------------
  // información: rasgo + especiales (es / en)
  // ---------------------------------------------------------------------
  const I = (H.MOVEINFO = {
    moises: {
      trait: ['arms', 'Brazos en alto', 'Arms Raised', 'Quédate quieto un segundo: tu siguiente golpe pega +30%.', 'Stand still for a second: your next hit deals +30%.'],
      n: ['Vara-serpiente', 'Serpent Staff', 'La serpiente se arrastra y muerde varias veces.', 'A serpent slithers forward and bites.'],
      s: ['Tablas de la Ley', 'Tablets of the Law', 'Golpe pesado con superarmadura.', 'Heavy blow with super armor.'],
      u: ['Columna de nube', 'Pillar of Cloud', 'Se eleva en una columna.', 'Rises in a pillar.'],
      d: ['Agua de la roca', 'Water from the Rock', 'Golpea el suelo y brota un géiser.', 'Strikes the ground; a geyser bursts out.'],
    },
    elias: {
      trait: ['chariot', 'Carro de fuego', 'Chariot of Fire', 'Su Arriba+B no lo deja indefenso. Su fuego quema.', 'His Up+B does not leave him helpless. His fire burns.'],
      n: ['Fuego del cielo', 'Fire from Heaven', 'Mantén para apuntar: cae fuego sobre el rival.', 'Hold to aim: fire falls on the foe.'],
      s: ['Manto de Elías', "Elijah's Mantle", 'Refleja proyectiles y voltea al rival.', 'Reflects projectiles and turns foes around.'],
      u: ['Torbellino', 'Whirlwind', 'Sube en un remolino.', 'Rises in a whirlwind.'],
      d: ['Cuervos de Querit', 'Ravens of Cherith', 'Tres cuervos que atraviesan.', 'Three piercing ravens.'],
    },
    nicolas: {
      trait: ['slap', 'Bofetada a Arrio', 'The Slap of Nicaea', 'Sus bofetadas destrozan escudos (x2.5).', 'His slaps wreck shields (x2.5).'],
      n: ['Bolsas de oro', 'Bags of Gold', 'Monedas que rebotan.', 'Bouncing gold.'],
      s: ['Bofetada', 'Slap', 'Avanza y abofetea con fuerza.', 'Lunging slap.'],
      u: ['Bofetada al cielo', 'Rising Slap', 'Gancho de bofetada hacia arriba.', 'Upward slap.'],
      d: ['Contra-bofetada', 'Counter-Slap', 'Contraataque.', 'Counter.'],
    },
    pedro: {
      trait: ['fisher', 'Pescador de hombres', 'Fisher of Men', 'Agarre de más alcance y lanzamientos +25%.', 'Longer grab; throws deal +25%.'],
      n: ['Red', 'Net', 'Atrapa al rival un instante.', 'Snares the foe briefly.'],
      s: ['Espada de Malco', "Malchus' Sword", 'Estocada en avance.', 'Lunging thrust.'],
      u: ['Remo en remolino', 'Oar Whirl', 'Sube girando el remo.', 'Rises spinning the oar.'],
      d: ['La Roca', 'The Rock', 'Golpe al suelo: levanta una roca que bloquea proyectiles.', 'Raises a rock that blocks projectiles.'],
    },
    pablo: {
      trait: ['apostle', 'Apóstol viajero', 'Traveling Apostle', 'Un salto extra en el aire. Inmune a ceguera, fuego y veneno.', 'One extra air jump. Immune to blind, burn and poison.'],
      n: ['Epístola', 'Epistle', 'Carta veloz de largo alcance.', 'Fast long-range letter.'],
      s: ['Camino a Damasco', 'Road to Damascus', 'Embestida de luz que ciega.', 'Blinding rush of light.'],
      u: ['Tercer cielo', 'Third Heaven', 'Es arrebatado hacia arriba.', 'Caught up on high.'],
      d: ['Víbora de Malta', 'Viper of Malta', 'Contraataque: sacude la víbora sin daño.', 'Counter: shakes off the viper unharmed.'],
    },
    juan: {
      trait: ['store', 'Voz que clama', 'Voice in the Wild', 'Guarda la carga del Agua con Escudo y suéltala cuando quieras.', 'Store the Water charge with Shield and fire it later.'],
      n: ['Agua del Jordán', 'Jordan Water', 'Chorro cargable (se puede guardar).', 'Chargeable stream (storable).'],
      s: ['Langostas', 'Locusts', 'Un enjambre lento que golpea muchas veces.', 'A slow swarm that hits many times.'],
      u: ['Salto del desierto', 'Desert Leap', 'Gran salto con el hacha.', 'Big leap with the axe.'],
      d: ['El hacha en la raíz', 'Axe to the Root', 'Hachazo que lanza hacia arriba.', 'Axe chop that launches upward.'],
    },
    david: {
      trait: ['headshot', 'En la frente', 'Right Between the Eyes', 'Si la piedra pega en la cabeza: +60% de daño y más lanzamiento.', 'A stone to the head: +60% damage and launch.'],
      n: ['Honda', 'Sling', 'Cargable, de muy largo alcance.', 'Chargeable, very long range.'],
      s: ['Cayado', 'Crook', 'Engancha y atrae al rival.', 'Hooks and pulls the foe.'],
      u: ['Giro del pastor', "Shepherd's Spin", 'Sube girando.', 'Spinning rise.'],
      d: ['Arpa', 'Harp', 'Refleja proyectiles; ahuyenta demonios.', 'Reflects projectiles; drives off demons.'],
    },
    sanson: {
      trait: ['rage', 'Nazareo', 'Nazirite', 'Golpear y recibir daño llena su furia: al llenarse tiene superarmadura y +20% de fuerza.', 'Dealing and taking damage fills his rage: when full, super armor and +20% power.'],
      n: ['Quijada de asno', "Donkey's Jawbone", 'La arroja y atraviesa.', 'Thrown, pierces.'],
      s: ['Garra de león', "Lion's Grip", 'Agarre especial en carrera.', 'Running command grab.'],
      u: ['Salto de fuerza', 'Mighty Leap', 'Salto poderoso.', 'Powerful leap.'],
      d: ['Pisotón', 'Stomp', 'Pisotón con superarmadura a ambos lados.', 'Armored stomp on both sides.'],
    },
    miguel: {
      trait: ['glide', 'Alas y espada de fuego', 'Wings & Flaming Sword', 'Mantén Salto al caer para planear. Su espada quema.', 'Hold Jump while falling to glide. His sword burns.'],
      n: ['Rayo de luz', 'Ray of Light', 'Proyectil veloz.', 'Fast projectile.'],
      s: ['Estocada flamígera', 'Flaming Lunge', 'Embestida de muchos golpes.', 'Multi-hit lunge.'],
      u: ['Vuelo', 'Ascent', 'Vuela hacia arriba.', 'Flies upward.'],
      d: ['Caída flamígera', 'Flaming Plunge', 'Cae en picada y suelta llamas.', 'Plunges and sends out flames.'],
    },
    gabriel: {
      trait: ['glide', 'Mensajero alado', 'Winged Herald', 'Tres saltos en el aire y planeo (mantén Salto al caer).', 'Three air jumps, and glide (hold Jump while falling).'],
      n: ['Trompeta', 'Trumpet', 'Onda de sonido cargable.', 'Chargeable sound wave.'],
      s: ['Paso de luz', 'Step of Light', 'Avance intangible.', 'Intangible dash.'],
      u: ['Triple aleteo', 'Triple Flap', 'Tres impulsos de alas.', 'Three wing beats.'],
      d: ['Columna de luz', 'Pillar of Light', 'Trampa de luz delante de él.', 'A light trap ahead.'],
    },
    jorge: {
      trait: ['shield', 'Escudo de San Jorge', "St George's Shield", 'Su escudo aguanta 40% más y el parry es más fácil.', 'His shield lasts 40% longer and parrying is easier.'],
      n: ['Jabalina', 'Javelin', 'Lanza arrojadiza.', 'Thrown javelin.'],
      s: ['Carga de lanza', 'Lance Charge', 'Embestida con armadura.', 'Armored charge.'],
      u: ['Lanza al cielo', 'Skyward Lance', 'Sube con la lanza.', 'Rises with the lance.'],
      d: ['Lanza clavada', 'Planted Lance', 'NUEVO: gira alrededor de su lanza; en el aire cae en picada.', 'NEW: spins around his planted lance; in the air, dives.'],
    },
    constantino: {
      trait: ['kos', 'In hoc signo vinces', 'In hoc signo vinces', 'Cada KO que logra le da +10% de fuerza (hasta 3).', 'Each KO he scores gives +10% power (up to 3).'],
      n: ['Signo de la cruz', 'Sign of the Cross', 'Proyectil lento de varios golpes.', 'Slow multi-hit projectile.'],
      s: ['Escudo imperial', 'Imperial Shield', 'Empujón con armadura que refleja.', 'Armored, reflecting shove.'],
      u: ['Ascenso imperial', 'Imperial Rise', 'Sube.', 'Rises.'],
      d: ['Lluvia de pila', 'Pilum Rain', 'Caen jabalinas romanas delante.', 'Roman javelins rain ahead.'],
    },
    balduino: {
      trait: ['aura', 'Fe ardiente', 'Burning Faith', 'Cuanto más daño tiene, más fuerte pega (hasta +30%).', 'The more damage he has, the harder he hits (up to +30%).'],
      n: ['La Vera Cruz', 'The True Cross', 'Aura que refleja y lo cura un poco.', 'Reflecting aura that heals a little.'],
      s: ['Estocada', 'Thrust', 'Estocada en carrera.', 'Running thrust.'],
      u: ['Tajo giratorio', 'Spinning Cut', 'Sube girando.', 'Spinning rise.'],
      d: ['Oración del rey', "The King's Prayer", 'NUEVO: mantén para rezar y gana +20% de fuerza por un tiempo.', 'NEW: hold to pray, then +20% power for a while.'],
    },
    vlad: {
      trait: ['fury', 'Sed de batalla', 'Battle Thirst', '3 golpes seguidos activan la Furia: +20% de fuerza y más velocidad hasta que lo golpeen.', '3 hits in a row trigger Fury: +20% power and speed until he is hit.'],
      n: ['Estacas del Voivoda', "Voivode's Stakes", 'Brotan estacas del suelo.', 'Stakes burst from the ground.'],
      s: ['Carga del Dragón', 'Dragon Charge', 'Tajo en carrera.', 'Running slash.'],
      u: ['Ascenso del Dragón', 'Dragon Rise', 'Tajo giratorio hacia arriba.', 'Spinning rising slash.'],
      d: ['Parada y ejecución', 'Parry & Execute', 'Contraataque brutal.', 'Brutal counter.'],
    },
    rafael: {
      trait: ['glide', 'La Medicina de Dios', 'Medicine of God', 'Planea manteniendo Salto al caer, y se cura con Abajo+B.', 'Glides holding Jump while falling, and heals with Down+B.'],
      n: ['Bálsamo', 'Balm', 'Frasco en arco; si acierta, se cura.', 'Arcing flask; heals him on hit.'],
      s: ['Viajero', 'Traveler', 'Se desliza girando el bastón.', 'Glides forward spinning the staff.'],
      u: ['Vuelo del arcángel', "Archangel's Flight", 'Dos impulsos de alas.', 'Two wing beats.'],
      d: ['Sanación', 'Healing', 'Mantén para curarte.', 'Hold to heal.'],
    },
    nevski: {
      trait: ['freeze', 'Hielo del Peipus', 'Ice of Lake Peipus', 'Con rivales de 80%+ sus golpes los congelan un instante.', 'Foes at 80%+ are briefly frozen by his hits.'],
      n: ['Hielo del lago', 'Lake Ice', 'Ola de hielo por el suelo.', 'Ice wave along the ground.'],
      s: ['Carga de la druzhina', 'Druzhina Charge', 'Embestida con escudo y armadura.', 'Armored shield rush.'],
      u: ['Tajo ascendente', 'Rising Cut', 'Sube con la espada.', 'Rises with the sword.'],
      d: ['Hielo quebrado', 'Breaking Ice', 'Picos de hielo a ambos lados; en el aire, picada.', 'Ice spikes on both sides; dives in the air.'],
    },
    templario: {
      trait: ['heavy', 'Armadura del Temple', 'Templar Plate', 'Sus smash tienen superarmadura y recibe menos empuje.', 'His smashes have super armor and he takes less knockback.'],
      n: ['Tajo de luz', 'Light Slash', 'Carga y suelta una onda en media luna.', 'Charge and release a crescent wave.'],
      s: ['Carga del Temple', 'Templar Charge', 'Tajo pesado en carrera con armadura.', 'Heavy armored running slash.'],
      u: ['Salto de fe', 'Leap of Faith', 'Sube con la espada.', 'Rises with the sword.'],
      d: ['Clavar la espada', 'Sword Plant', 'En el suelo hace temblar la tierra; en el aire cae en picada.', 'Quakes the ground; dives in the air.'],
    },
    andres: {
      trait: ['martyr', 'Corazón de mártir', "Martyr's Heart", 'Con 100%+ de daño pega más fuerte (+10% daño, +20% lanzamiento).', 'At 100%+ he hits harder (+10% damage, +20% launch).'],
      n: ['Cruz aspada', 'Saltire', 'La lanza gira como bumerán y vuelve.', 'The spear spins like a boomerang.'],
      s: ['Red de Galilea', 'Net of Galilee', 'Atrapa y jala al rival.', 'Catches and pulls the foe.'],
      u: ['Ascenso del pescador', "Fisher's Rise", 'Sube.', 'Rises.'],
      d: ['Golpe en aspa', 'X-Strike', 'Clava la cruz y estalla en X.', 'Plants the cross and bursts in an X.'],
    },
    peresvet: {
      trait: ['bless', 'Bendición del monasterio', "Monastery's Blessing", 'Tras un contraataque exitoso: +25% de fuerza por 6 s.', 'After a successful counter: +25% power for 6 s.'],
      n: ['Oración', 'Prayer', 'Carga y estalla en luz.', 'Charges and bursts in light.'],
      s: ['Embestida de Kulikovo', 'Kulikovo Charge', 'Carga larga con la lanza.', 'Long lance charge.'],
      u: ['Lanza al cielo', 'Skyward Lance', 'Sube.', 'Rises.'],
      d: ['Ni un paso atrás', 'Not One Step Back', 'Contraataque con la lanza.', 'Lance counter.'],
    },
    esteban: {
      trait: ['crouch', 'Fortaleza de Moldavia', 'Fortress of Moldavia', 'Agachado recibe 15% menos daño y 40% menos lanzamiento.', 'While crouching: 15% less damage and 40% less launch.'],
      n: ['Arqueros moldavos', 'Moldavian Archers', 'Lluvia de flechas delante.', 'Arrow rain ahead.'],
      s: ['Carga de los răzeși', 'Răzeși Charge', 'Mazazo en carrera.', 'Running mace blow.'],
      u: ['Ascenso del voivoda', "Voivode's Rise", 'Sube con la maza.', 'Rises with the mace.'],
      d: ['Fortaleza', 'Fortress', 'Mazazo con onda a ambos lados; en el aire, picada.', 'Mace slam with waves; dives in the air.'],
    },
  });
  for (const id in I) if (CH[id]) CH[id].trait = I[id].trait[0];

  // ---------------------------------------------------------------------
  // cambios de definición
  // ---------------------------------------------------------------------
  const st = (id, o) => { if (CH[id]) CH[id].stats = Object.assign({}, CH[id].stats, o); };
  st('gabriel', { jumps: 3 });
  st('pablo', { jumps: 2 });
  st('pedro', { grabDist: 7.5 });
  if (CH.elias) Object.assign(CH.elias.specials.uspec, { helpless: false, once: true });
  if (CH.juan) CH.juan.storeCharge = true;

  // San Jorge: la lanza clavada (sustituye al contraataque)
  if (CH.jorge) {
    const S = CH.jorge.specials;
    delete S.golpeEscudo;
    S.dspec = {
      T: 46, S: 6, E: 30, sfx: 'swingH', wpn: 'lance',
      pose: (f, mf) => (mf < 6 ? P({ fa1: 160, fa2: 0, w: 180, ba1: 120, ba2: 20, t: -4 })
        : mf < 30 ? P({ r: (mf - 6) * 30, fa1: 175, fa2: 0, w: 180, ba1: 175, ba2: 0, t: 0, fl1: 70, fl2: -10, bl1: -70, bl2: -10 })
          : P({ fa1: 120, fa2: 10, w: 160, t: 10, fl1: 30, fl2: -40, bl1: -20, bl2: -30 })),
      hits: [
        hb(8, 26, 'fF', 0, 0, 3.4, 2, 50, 20, 20, { rehit: 6 }), hb(8, 26, 'fB', 0, 0, 3.4, 2, 50, 20, 20, { rehit: 6, g: 1 }),
        hb(27, 30, 'fF', 0, 0, 4.4, 8, 50, 58, 92, { fx: 'big' }), hb(27, 30, 'fB', 0, 0, 4.4, 8, 130, 58, 92, { fx: 'big', g: 2 }),
      ],
      ai: { kind: 'melee' },
      start(f) { if (!f.ground) { f.startMove('lanzaPicada'); } },
      frame(f, M, mf) { if (mf === 6) { M.fx.dust(f.x, f.y, 0, 1); H.Audio.sfx('rock'); } if (mf > 6 && mf < 30 && mf % 6 === 0) H.Audio.sfx('swing'); },
      drawBack(c, f) { if (f.mf >= 6 && f.mf < 30) { c.fillStyle = '#5a3a22'; c.fillRect(f.x - 0.5, f.y - 20, 1, 20); c.fillStyle = '#c8ccd8'; c.fillRect(f.x - 1, f.y - 23, 2, 4); } },
    };
    S.lanzaPicada = {
      T: 60, S: 6, E: 56, sfx: 'swingH', wpn: 'lance',
      pose: () => P({ fa1: -10, fa2: 0, w: 0, ba1: -10, ba2: 0, t: 10, h: 12, fl1: 30, fl2: -60, bl1: 10, bl2: -50 }),
      hits: [hb(6, 56, 'wT', 0, 0, 3.4, 12, 285, 36, 80, { fx: 'big' }), hb(6, 56, 'body', 0, 0, 3, 8, 290, 30, 70)],
      start(f) { f.vy = -1.2; },
      frame(f, M, mf) { if (mf > 5) { f.vy = Math.max(f.vy, 4.2); f.vx *= 0.9; } },
      land(f, M) {
        if (f.mf < 6) return;
        M.fx.dust(f.x, f.y, 0, 2); M.shake(4); H.Audio.sfx('rock');
        f.setState('land'); f.lag = 16;
        return true;
      },
    };
  }
  // Balduino IV: la oración del rey (sustituye al contraataque)
  if (CH.balduino) {
    const S = CH.balduino.specials;
    delete S.corteFe;
    S.dspec = {
      anim: 'pray', T: 34, S: 10, E: 12, sfx: 'harp',
      start(f) { f.mvar.pr = 0; },
      frame(f, M, mf) {
        const tr = f.tr || (f.tr = {});
        if (mf === 10 && (tr.prayCD || 0) <= 0 && (f.held.special || (f.cpuHold && f.cpuHold > 0)) && f.mvar.pr < 90) {
          f.mf = 9; f.mvar.pr++;
          if (f.cpuHold) f.cpuHold--;
          if (f.mvar.pr % 5 === 0) M.fx.add({ k: 'dot', x: f.x + H.rand(-5, 5), y: f.y - H.rand(0, 14), vx: 0, vy: -0.5, life: 24, max: 24, r: 0.8, c: '#ffe8a0' });
          if (f.mvar.pr === 90) H.Audio.sfx('chargeFull');
        }
        if (mf === 11 && f.mvar.pr >= 10) {
          tr.prayT = 240 + f.mvar.pr * 4; tr.prayCD = 600;
          M.fx.ring(f.x, f.y - 7, '#ffe8a0', 10);
          M.fx.text(f.x, f.y - 22, H.L('¡Deus vult!', 'Deus vult!'), '#fff0b0', 4, 44);
          H.Audio.sfx('light');
        }
      },
      drawBack(c, f) { if (f.mf >= 9 && f.mf <= 11) S2.glow(c, f.x, f.y - 8, 12, '#ffe8a0', 0.3 + 0.15 * Math.sin(f.t * 0.3)); },
    };
  }
  const S2 = H.PX.S;

  // ajustes de movimientos ya construidos (superarmadura en smash, alcance de agarre, espada que quema)
  const build0 = H.buildMoves;
  H.buildMoves = function (def) {
    const out = build0(def);
    const k = def.trait;
    if (k === 'heavy' || k === 'rage') {
      for (const n of ['fsmash', 'usmash', 'dsmash']) {
        const m = out[n];
        if (!m || !m.hits || !m.hits.length || m.armor) continue;
        const first = Math.min(...m.hits.map((h) => h.f[0]));
        m.armor = [1, first]; m.armorK = k === 'heavy' ? 60 : 45;
      }
    }
    if (k === 'fisher') for (const n of ['grab', 'dashgrab']) if (out[n] && out[n].hits) out[n].hits = out[n].hits.map((h) => Object.assign({}, h, { r: h.r * 1.4, x: h.x + 1 }));
    if (def.id === 'miguel') {
      for (const n in out) {
        const m = out[n];
        if (!m.hits || /spec|throw|grab|ultra|pummel/.test(n)) continue;
        m.hits = m.hits.map((h) => (h.b === 'wT' || h.b === 'wM' ? Object.assign({}, h, { burn: h.burn || 45, fx: h.fx || 'fire' }) : h));
      }
    }
    return out;
  };

  // ---------------------------------------------------------------------
  // en combate
  // ---------------------------------------------------------------------
  const F = H.Fighter.prototype;
  function power(f) {
    const tr = f.tr || {};
    let m = 1;
    switch (f.def.trait) {
      case 'aura': m *= 1 + 0.3 * Math.min(1, f.damage / 150) + ((tr.prayT || 0) > 0 ? 0.2 : 0); break;
      case 'kos': m *= 1 + 0.1 * Math.min(3, tr.kos || 0); break;
      case 'fury': if (tr.furyT > 0) m *= 1.2; break;
      case 'bless': if (tr.blessT > 0) m *= 1.25; break;
      case 'martyr': if (f.damage >= 100) m *= 1.1; break;
      case 'rage': if (tr.rageT > 0) m *= 1.2; break;
      case 'arms': if (tr.armed) m *= 1.3; break;
    }
    if (f.def.powerFn) m *= f.def.powerFn(f, tr);
    return m;
  }
  H.traitPower = power;
  // agarres que duran más (luchadores)
  const tg0 = H.Match.prototype.tryGrab;
  H.Match.prototype.tryGrab = function (att, vic) {
    const ok = tg0.call(this, att, vic);
    if (ok && att.def.grabHold) vic.grabTimer *= att.def.grabHold;
    return ok;
  };

  const up0 = F.update;
  F.update = function (M) {
    up0.call(this, M);
    const k = this.def.trait;
    if (this.def.tick && this.isAlive()) this.def.tick(this, M, this.tr || (this.tr = {}));
    if (!k || !this.isAlive()) return;
    const tr = this.tr || (this.tr = {});
    if (!tr.init) {
      tr.init = 1;
      if (k === 'heavy') this.kbTake *= 0.92;
      tr.kos = 0; tr.ko0 = this.stats.ko;
    }
    if (tr.prayCD > 0) tr.prayCD--;
    if (tr.prayT > 0) tr.prayT--;
    if (tr.blessT > 0) tr.blessT--;
    if (tr.frozenT > 0) tr.frozenT--;
    if (this.state === 'ko' || this.state === 'respawn') { tr.furyT = 0; tr.chain = 0; tr.armed = false; tr.still = 0; if (tr.rageT > 0) { tr.rageT = 0; this.armor = 0; } }
    switch (k) {
      case 'glide': {
        if (this.ground) tr.glideT = 0;
        const can = this.state === 'air' && !this.tumble && this.held.jump && this.vy > 0.15 && (tr.glideT || 0) < 200 && !this.ff;
        if (can) {
          tr.glideT = (tr.glideT || 0) + 1; tr.gliding = true;
          this.gravK = 0.15; this.vy = Math.min(this.vy, 0.42);
          const tx = this.ix * this.st.air * 1.2;
          this.vx += clamp(tx - this.vx, -0.07, 0.07);
          if (this.pose) Object.assign(this.pose, { fa1: 95, fa2: 10, ba1: -95, ba2: 10, t: 24, fl1: 10, fl2: -20, bl1: -10, bl2: -20 });
          if (this.t % 5 === 0) M.fx.add({ k: 'dot', x: this.x - this.F * 4 + H.rand(-2, 2), y: this.y - H.rand(6, 12), vx: -this.vx * 0.3, vy: 0.2, life: 26, max: 26, r: 0.7, c: '#ffffff' });
        } else if (tr.gliding) { tr.gliding = false; this.gravK = 1; }
        break;
      }
      case 'kos': {
        if (this.stats.ko > tr.ko0) {
          tr.kos += this.stats.ko - tr.ko0; tr.ko0 = this.stats.ko;
          if (tr.kos <= 3) { M.fx.text(this.x, this.y - 24, H.L('¡In hoc signo vinces!', 'In hoc signo vinces!'), '#ffe8a0', 4, 60); H.Audio.sfx('light'); }
        }
        break;
      }
      case 'fury': {
        if (tr.furyT > 0) {
          tr.furyT--;
          if (!tr.sp) { tr.sp = { run: this.st.run, dashInit: this.st.dashInit, air: this.st.air }; this.st.run *= 1.12; this.st.dashInit *= 1.12; this.st.air *= 1.08; }
          if (this.t % 6 === 0) M.fx.ember(this.x + H.rand(-3, 3), this.y - H.rand(2, 13));
        } else if (tr.sp) { Object.assign(this.st, tr.sp); tr.sp = null; }
        break;
      }
      case 'rage': {
        if (tr.rageT > 0) {
          tr.rageT--;
          this.armor = Math.max(this.armor || 0, 48);
          if (tr.rageT === 0) this.armor = 0;
          if (this.t % 5 === 0) M.fx.add({ k: 'dot', x: this.x + H.rand(-4, 4), y: this.y - H.rand(4, 15), vx: 0, vy: -0.5, life: 18, max: 18, r: 0.8, c: '#ffcf5a' });
        }
        break;
      }
      case 'arms': {
        const calm = (this.state === 'idle' || this.state === 'crouch') && Math.abs(this.ix) < 0.3;
        if (calm) { tr.still = (tr.still || 0) + 1; if (tr.still === 55 && !tr.armed) { tr.armed = true; M.fx.ring(this.x, this.y - 8, '#bfe6ff', 6); H.Audio.sfx('chargeFull'); } }
        else if (this.state !== 'attack') tr.still = 0;
        break;
      }
      case 'apostle': this.burn = 0; this.poison = 0; this.blindT = 0; tr.frozenT = 0; break;
    }
  };

  // al recibir golpes: bonus de agarre de Pedro; perder la Furia/brazos en alto
  const th0 = F.takeHit;
  F.takeHit = function (h, src, dir, M, opt) {
    opt = opt || {};
    if (opt.throw && src && src.def.throwMul) opt = Object.assign({}, opt, { mul: (opt.mul || 1) * src.def.throwMul });
    if (opt.throw && src && src.def.trait === 'fisher') opt = Object.assign({}, opt, { mul: (opt.mul || 1) * 1.25 });
    if (opt.throw && src && src !== this) opt = Object.assign({}, opt, { mul: (opt.mul || 1) * power(src) });
    const r = th0.call(this, h, src, dir, M, opt);
    const tr = this.tr;
    if (tr && r && !r.armored) {
      if (tr.furyT > 0) { tr.furyT = 0; } tr.chain = 0;
      if (tr.armed && this.def.trait === 'arms') { tr.armed = false; tr.still = 0; }
    }
    return r;
  };

  const MP = H.Match.prototype;
  const ah0 = MP.applyHit;
  MP.applyHit = function (att, vic, h, hx, hy, proj) {
    const ka = att && att.def.trait, kv = vic.def.trait;
    let h2 = h, extra = null;
    const pw = att ? power(att) : 1;
    // ataque
    if (ka === 'martyr' && att.damage >= 100) h2 = Object.assign({}, h2, { kbMul: (h2.kbMul || 1) * 1.2 });
    if (ka === 'headshot' && proj && proj.kind === 'stone' && vic.pts && hy <= vic.y + vic.pts.head[1] + vic.pts.hr + 1) {
      h2 = Object.assign({}, h2, { d: h2.d * 1.6, kbMul: (h2.kbMul || 1) * 1.3 });
      extra = () => { this.fx.text(vic.x, vic.y - 22, H.L('¡EN LA FRENTE!', 'HEADSHOT!'), '#ffe14a', 5, 50); this.slow = Math.max(this.slow, 10); };
    }
    // defensa
    if (kv === 'crouch' && vic.state === 'crouch' && !h.unblockable) {
      h2 = Object.assign({}, h2, { d: h2.d * 0.85, kbMul: (h2.kbMul || 1) * 0.6 });
      this.fx.ring(vic.x, vic.y - 5, '#e8d8a0', 4);
    }
    const shielding = vic.state === 'shield';
    const sh0 = vic.shieldHP, st0 = vic.shieldT;
    if (kv === 'shield' && shielding && !proj && vic.shieldT <= 9) vic.shieldT = Math.min(vic.shieldT, 5);
    if (att) att.dmgMul *= pw;
    let r;
    try { r = ah0.call(this, att, vic, h2, hx, hy, proj); } finally { if (att) att.dmgMul /= pw; }
    if (shielding && vic.state === 'shield' && vic.shieldT === Math.min(st0, 5)) vic.shieldT = st0;
    if (r && r.shield) {
      const lost = sh0 - vic.shieldHP;
      if (kv === 'shield') vic.shieldHP = sh0 - lost * 0.6;
      if (ka === 'slap' && h.fx === 'slap') { vic.shieldHP = sh0 - lost * 2.5; if (vic.shieldHP <= 0 && vic.state === 'shield') vic.shieldBreak(this); }
      return r;
    }
    if (r && r.countered) {
      if (kv === 'bless') { const t = vic.tr || (vic.tr = {}); t.blessT = 360; this.fx.text(vic.x, vic.y - 26, H.L('¡Bendición!', 'Blessed!'), '#fff0b0', 4, 50); }
      return r;
    }
    if (!r || r.parry) return r;
    const real = !r.armored && r.kb !== undefined;
    if (extra && real) extra();
    if (att && att !== vic && att.def.onDealt) att.def.onDealt(att, vic, h, r, this, proj, real);
    if (vic.def.onTaken) vic.def.onTaken(vic, att, h, r, this, proj, real);
    if (att && att !== vic && real) {
      const ta = att.tr || (att.tr = {});
      if (ka === 'fury') {
        ta.chain = this.frame - (ta.last || -999) < 80 ? (ta.chain || 0) + 1 : 1; ta.last = this.frame;
        if (ta.chain >= 3 && !(ta.furyT > 0)) { ta.furyT = 600; this.fx.text(att.x, att.y - 24, H.L('¡FURIA!', 'FURY!'), '#ff5a3a', 5, 50); H.Audio.sfx('ultraReady'); }
        else if (ta.furyT > 0) ta.furyT = Math.max(ta.furyT, 300);
      }
      if (ka === 'arms' && ta.armed) { ta.armed = false; ta.still = 0; this.fx.burst(hx, hy, '#bfe6ff', 0.8); }
      if (ka === 'rage' && !(ta.rageT > 0)) ta.rage = (ta.rage || 0) + h.d * 0.9;
      if (ka === 'freeze' && vic.damage >= 80 && !vic.ultraLock) {
        vic.hitstun += 14; const tv = vic.tr || (vic.tr = {}); tv.frozenT = 34;
        this.fx.burst(vic.x, vic.y - 7, '#cfeeff', 0.9); H.Audio.sfx('shield');
      }
    }
    if (kv === 'rage' && real) { const tv = vic.tr || (vic.tr = {}); if (!(tv.rageT > 0)) tv.rage = (tv.rage || 0) + h.d * 1.3; }
    for (const f of [att, vic]) {
      const t = f && f.tr;
      if (t && f.def.trait === 'rage' && t.rage >= 100 && !(t.rageT > 0)) {
        t.rage = 0; t.rageT = 420;
        this.fx.text(f.x, f.y - 26, H.L('¡NAZAREO!', 'NAZIRITE!'), '#ffcf5a', 5, 60); this.fx.ring(f.x, f.y - 7, '#ffcf5a', 12); this.shake(5);
        H.Audio.sfx('ultraReady');
      }
    }
    return r;
  };

  // marcas visibles del rasgo sobre el luchador
  const df0 = MP.drawFighter;
  MP.drawFighter = function (g, f, V) {
    df0.call(this, g, f, V);
    const tr = f.tr;
    if (!tr || !f.isAlive() || f.state === 'ko' || !f.pts) return;
    if (f.def.drawTrait) f.def.drawTrait(g, f, this, tr);
    const t = f.t, sc = f.app.scale || 1, k = f.def.trait;
    const aura = (c, a, r) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(f.x, f.y - 7 * sc, r * sc, 0, TAU); g.fill(); g.globalAlpha = 1; };
    if (tr.frozenT > 0) { g.globalAlpha = 0.45; g.fillStyle = '#bfe8ff'; g.fillRect(f.x - 4 * sc, f.y - 15 * sc, 8 * sc, 15 * sc); g.globalAlpha = 0.9; g.fillStyle = '#ffffff'; g.fillRect(f.x - 3 * sc, f.y - 14 * sc, 1, 4); g.globalAlpha = 1; }
    if (k === 'rage' && tr.rageT > 0) aura('#ffb030', 0.16 + 0.06 * Math.sin(t * 0.4), 11);
    if (k === 'fury' && tr.furyT > 0) aura('#e8102a', 0.14 + 0.06 * Math.sin(t * 0.5), 10);
    if (k === 'bless' && tr.blessT > 0) aura('#fff0a0', 0.18, 10);
    if (k === 'aura') { const a = Math.min(1, f.damage / 150) + ((tr.prayT || 0) > 0 ? 0.6 : 0); if (a > 0.15) aura('#4ab0ff', 0.08 + 0.1 * a + 0.04 * Math.sin(t * 0.3), 9 + a * 3); }
    if (k === 'arms' && tr.armed) { const hy = f.y + Math.min(f.pts.hF[1], f.pts.hB[1]); g.globalAlpha = 0.6 + 0.3 * Math.sin(t * 0.4); g.fillStyle = '#e8f6ff'; g.fillRect(f.x + f.pts.hF[0] - 1, hy - 1, 2, 2); g.fillRect(f.x + f.pts.hB[0] - 1, hy - 1, 2, 2); g.globalAlpha = 1; }
    if (k === 'martyr' && f.damage >= 100 && t % 10 === 0) this.fx.add({ k: 'dot', x: f.x + H.rand(-4, 4), y: f.y - H.rand(2, 14), vx: 0, vy: -0.4, life: 18, max: 18, r: 0.6, c: '#ff8a6a' });
    if (k === 'kos' && tr.kos > 0) for (let i = 0; i < Math.min(3, tr.kos); i++) { const x = f.x - 3 + i * 3, y = f.y - 20 * sc; g.fillStyle = '#ffd860'; g.fillRect(x - 0.5, y - 1.5, 1, 3); g.fillRect(x - 1, y - 0.5, 2, 1); }
    // barra de furia de Sansón y carga guardada de Juan
    const bar = (v, c) => { const y = f.y + 2.4, w = 10; g.fillStyle = 'rgba(10,0,6,.75)'; g.fillRect(f.x - w / 2 - 0.3, y - 0.3, w + 0.6, 1.6); g.fillStyle = c; g.fillRect(f.x - w / 2, y, w * clamp(v, 0, 1), 1); };
    if (k === 'rage' && !(tr.rageT > 0) && tr.rage > 0) bar(tr.rage / 100, '#ffb030');
    if (k === 'rage' && tr.rageT > 0) bar(tr.rageT / 420, '#ff5a1a');
    if (f.def.storeCharge && f.storedCh > 0) bar(f.storedCh / 45, '#8fd8ff');
  };

  // ---------------------------------------------------------------------
  // lista de movimientos (pantalla estilo Persona 5)
  // ---------------------------------------------------------------------
  const KEYS = { n: ['B', 'B'], s: ['← / → + B', '← / → + B'], u: ['↑ + B', '↑ + B'], d: ['↓ + B', '↓ + B'] };
  function wrap(c, s, maxW) {
    const words = s.split(' '), out = [];
    let line = '';
    for (const w of words) { const tst = line ? line + ' ' + w : w; if (c.measureText(tst).width > maxW && line) { out.push(line); line = w; } else line = tst; }
    if (line) out.push(line);
    return out;
  }
  H.drawMoveList = function (c, def, t, app) {
    const P5 = H.P5, info = I[def.id], en = H.settings.lang === 'en';
    c.save();
    c.fillStyle = 'rgba(8,0,4,.9)'; c.fillRect(0, 0, H.W, H.HT);
    c.save(); c.translate(0, 0); c.fillStyle = P5.RED; P5.para(c, -40, 30, H.W * 0.62, 92, 30); c.fill(); c.restore();
    P5.ransom(c, H.T(def.name).toUpperCase(), 60, 96, 46, { seed: 3 });
    c.font = '20px ' + H.FONT; c.fillStyle = '#fff'; c.textAlign = 'left';
    c.fillText(H.T(def.title || ['', '']).toUpperCase(), 64, 140);
    if (app && P5.drawCut) { try { P5.drawCut(c, app, 1110, 700, 15, { below: 4 }); } catch (e) { /* retrato opcional */ } }
    if (!info) { c.restore(); return; }
    const rows = [];
    rows.push({ k: H.L('RASGO', 'TRAIT'), n: en ? info.trait[2] : info.trait[1], d: en ? info.trait[4] : info.trait[3], hot: true });
    for (const s of ['n', 's', 'u', 'd']) rows.push({ k: H.L(KEYS[s][0], KEYS[s][1]), n: en ? info[s][1] : info[s][0], d: en ? info[s][3] : info[s][2] });
    if (def.ultra) rows.push({ k: 'ULTRA', n: H.T(def.ultra.name), d: H.L('Rompe la Esfera de Gracia (o llena el medidor) y pulsa Especial: si acierta, cinemática.', 'Break the Grace Orb (or fill the meter) and press Special: land it for a cinematic.') });
    rows.forEach((r, i) => {
      const y = 176 + i * 76, x = 50 + i * 6;
      c.save(); c.translate(x, y); c.rotate(-0.012);
      c.fillStyle = r.hot ? P5.RED : '#fff'; P5.para(c, 0, 0, 170, 56, 12); c.fill();
      c.font = '22px ' + H.FONT; c.textAlign = 'center'; c.fillStyle = r.hot ? '#fff' : P5.BLK; c.fillText(r.k, 85, 37, 150);
      c.fillStyle = P5.BLK; P5.para(c, 176, 0, 720, 56, 12); c.fill();
      c.font = '24px ' + H.FONT; c.textAlign = 'left'; c.fillStyle = r.hot ? '#ffd23a' : '#fff'; c.fillText(r.n.toUpperCase(), 200, 24, 660);
      c.font = '17px ' + H.FONT; c.fillStyle = '#d8d0d4';
      const ls = wrap(c, r.d, 670);
      c.fillText(ls[0] || '', 200, 46); if (ls[1]) { c.font = '14px ' + H.FONT; c.fillText(ls[1], 200 + c.measureText(ls[0]).width * 0 + 0, 60); }
      c.restore();
    });
    c.font = '16px ' + H.FONT; c.textAlign = 'left'; c.fillStyle = 'rgba(255,255,255,.75)';
    c.fillText(H.L('Cualquier botón para volver', 'Any button to go back'), 56, H.HT - 24);
    c.restore();
  };
})();
