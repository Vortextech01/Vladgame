// Super Bible Bros — MODO HISTORIA, PARTE II: «Los reyes de la tierra» (Sal 2:2).
// El Dragón, vencido en el cielo, da su poder a los reyes y a los magos de la tierra. Miguel ya no manda
// a los santos solos: les envía refuerzos. Guiones de las escenas (mismo motor que story.js).
(function () {
  'use strict';
  const L = H.L, TAU = Math.PI * 2, clamp = H.clamp, lerp = H.lerp;
  const { say, cap, FX, miguelDown, chapterTitle, scatterShards, P } = H.Story.KIT;
  const SC = H.Story.SCRIPTS;
  const glow = H.K7.glow;

  // ---------- efectos propios de esta parte ----------
  // fuego que baja del cielo (1 Re 18:38)
  function fireFromHeaven(C, x, gy, life) {
    C.fx((g, lt) => {
      const k = clamp(lt / 30, 0, 1), out = clamp((life - lt) / 40, 0, 1), a = Math.min(k, out);
      g.fillStyle = 'rgba(255,240,180,' + 0.7 * a + ')'; g.fillRect(x - 10 * k, gy - 220, 20 * k, 220);
      glow(g, x, gy - 10, 40, '#ffb040', 0.8 * a);
      for (let i = 0; i < 10; i++) {
        const fx = x - 14 + i * 3, h = (10 + Math.sin(lt * 0.4 + i * 1.7) * 5 + (i % 3) * 3) * a;
        g.fillStyle = 'rgba(255,' + (150 + (i % 3) * 40) + ',40,' + 0.9 * a + ')';
        g.beginPath(); g.moveTo(fx - 2, gy); g.quadraticCurveTo(fx, gy - h * 0.6, fx + 0.5, gy - h); g.quadraticCurveTo(fx + 1, gy - h * 0.5, fx + 3, gy); g.fill();
      }
    }, life, true);
  }
  // el mar vuelve sobre los egipcios (Éx 14:28)
  function seaReturns(C, x0, x1, life) {
    C.fx((g, lt) => {
      const k = clamp(lt / 70, 0, 1), y = lerp(40, -40, k * k);
      g.fillStyle = 'rgba(40,90,140,0.9)'; g.fillRect(x0, y, x1 - x0, 200);
      for (let x = x0; x < x1; x += 2) { const yy = y + Math.sin(x * 0.2 + lt * 0.2) * 2.5; g.fillStyle = '#9ad0e8'; g.fillRect(x, yy - 1, 2, 2); }
      for (let i = 0; i < 10; i++) { const fx = x0 + ((i * 17 + lt * 1.3) % (x1 - x0)); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(fx, y + 4 + (i % 4) * 5, 4, 1); }
    }, life, true);
  }
  // culebras que se arrastran por el suelo (Éx 7:10-12)
  function snake(C, x, F, col, life, sp) {
    C.fx((g, lt) => {
      const xx = x + F * lt * (sp || 0.25);
      g.strokeStyle = col; g.lineWidth = 1.1; g.lineCap = 'round'; g.beginPath();
      for (let i = 0; i < 8; i++) { const px = xx - F * i * 1.2, py = -0.8 + Math.sin(lt * 0.4 - i) * 0.6; i ? g.lineTo(px, py) : g.moveTo(px, py); }
      g.stroke(); g.fillStyle = col; g.beginPath(); g.ellipse(xx + F * 0.5, -1, 1.2, 0.8, 0, 0, TAU); g.fill();
    }, life, false);
  }
  // lluvia y relámpagos (pantalla)
  function storm(C, life) {
    const drops = []; for (let i = 0; i < 90; i++) drops.push([Math.random() * H.W, Math.random() * H.HT, 6 + Math.random() * 6]);
    C.fxs((c, lt) => {
      c.strokeStyle = 'rgba(180,200,230,.45)'; c.lineWidth = 2; c.beginPath();
      for (const d of drops) { const y = (d[1] + lt * d[2] * 3) % H.HT, x = (d[0] - lt * d[2]) % H.W; c.moveTo((x + H.W) % H.W, y); c.lineTo((x + H.W) % H.W - 10, y + 26); }
      c.stroke();
      if (lt % 140 < 6) { c.fillStyle = 'rgba(230,240,255,' + (0.5 - (lt % 140) * 0.08) + ')'; c.fillRect(0, 0, H.W, H.HT); }
      c.fillStyle = 'rgba(10,20,40,.25)'; c.fillRect(0, 0, H.W, H.HT);
    }, life);
  }
  // el agua que sube en el vientre del pez
  function risingWater(C, y0, y1, n) {
    C.fx((g, lt) => {
      const y = lerp(y0, y1, clamp(lt / n, 0, 1));
      g.fillStyle = 'rgba(30,70,90,0.85)'; g.fillRect(-120, y, 240, 200);
      for (let x = -120; x < 120; x += 2) g.fillRect(x, y - 1 + Math.sin(x * 0.2 + lt * 0.15) * 1.5, 2, 1);
      g.fillStyle = '#7ab8c8'; for (let x = -120; x < 120; x += 2) g.fillRect(x, y + Math.sin(x * 0.2 + lt * 0.15) * 1.5, 2, 1);
    }, 99999, true);
  }
  // la cruz de luz sobre el sol (Eusebio, Vida de Constantino I, 28)
  function crossInSky(C, life) {
    C.fxs((c, lt) => {
      const k = Math.min(clamp(lt / 80, 0, 1), clamp((life - lt) / 90, 0, 1)), cx = H.W * 0.5, cy = 170;
      const g2 = c.createRadialGradient(cx, cy, 6, cx, cy, 360 * k + 10); g2.addColorStop(0, 'rgba(255,252,230,' + 0.85 * k + ')'); g2.addColorStop(0.35, 'rgba(255,230,160,' + 0.35 * k + ')'); g2.addColorStop(1, 'rgba(255,220,140,0)');
      c.fillStyle = g2; c.fillRect(0, 0, H.W, H.HT);
      c.globalAlpha = k; c.fillStyle = '#fffbe8';
      c.fillRect(cx - 9, cy - 90, 18, 170); c.fillRect(cx - 60, cy - 50, 120, 16);
      c.font = 'italic 40px "EB Garamond", Georgia, serif'; c.textAlign = 'center'; c.fillStyle = '#fff4c8';
      c.fillText('ΕΝ ΤΟΥΤΩ ΝΙΚΑ', cx, cy + 130); c.globalAlpha = 1;
    }, life);
  }

  // =====================================================================
  // INTERLUDIO: los reyes de la tierra
  // =====================================================================
  SC.prologo2 = () => ({
    stage: 'celestial', music: 'celestial', cam: { x: 0, y: -26, z: 2.5 },
    actors: {
      miguel: { ch: 'miguel', x: -6, F: 1, mode: 'stance' },
      gabriel: { ch: 'gabriel', x: 18, y: -22, F: -1, mode: 'fly' },
      david: { ch: 'david', x: -34, F: 1, mode: 'idle' },
      pablo: { ch: 'pablo', x: -48, F: 1, mode: 'idle' },
      nicolas: { ch: 'nicolas', x: -62, F: 1, mode: 'idle' },
      teologo: { ch: 'teologo', x: -76, F: 1, mode: 'idle' },
    },
    beats: [
      { title: ['Parte II', 'Part II', null, ['Los reyes de la tierra', 'The kings of the earth']], d: 160, fade: 'in', sfx: 'trumpet' },
      cap('«Se levantarán los reyes de la tierra, y príncipes consultarán unidos contra Jehová y contra su ungido.»', '“The kings of the earth set themselves, and the rulers take counsel together, against the LORD, and against his anointed.”', ['Salmo 2:2', 'Psalm 2:2']),
      say('sombra', 'Uno por uno me vencisteis… Entonces no despertaré a uno: despertaré a reyes, a magos y a césares. ¡Les daré mi poder, y se levantarán todos juntos!', 'One by one you defeated me… Then I will not awaken one: I will awaken kings, sorcerers and caesars. I will give them my power, and they will all rise together!', { shake: 6, sfx: 'dark', on(C) { C.tint(0.4); scatterShards(C, 120); } }),
      say('gabriel', 'Miguel, la sombra cae sobre Egipto, sobre el Carmelo, sobre el mar de Jonás, sobre Persia y sobre Roma.', 'Michael, the shadow falls upon Egypt, upon Carmel, upon Jonah’s sea, upon Persia and upon Rome.', { on(C) { C.tint(0); } }),
      say('miguel', 'Si ellos se juntan, nosotros también. Ningún santo pelea solo: a quien esté en apuros le enviaremos refuerzos.', 'If they band together, so shall we. No saint fights alone: whoever is in distress, we will send reinforcements.', { set: { miguel: { mode: 'raise' } }, cam: { x: -20, y: -22, z: 3.2 } }),
      say('miguel', '«Ninguno me ayuda contra ellos, sino Miguel.» Gabriel: cuando llegue la hora de Persia, iré por ti.', '“There is none that holds with me in these things, but Michael.” Gabriel: when the hour of Persia comes, I will come for you.', { cam: { x: 0, y: -24, z: 3 } }),
      say('gabriel', 'Allí te esperaré, hermano. Aunque tarde veintiún días.', 'I will wait for you there, brother. Even if it takes one and twenty days.'),
      { title: ['LOS REYES DE LA TIERRA', 'THE KINGS OF THE EARTH', ['Parte II', 'Part II'], ['Salmo 2', 'Psalm 2']], d: 190, sfx: 'trumpet' },
      { d: 40, fade: 'out' },
    ],
  });

  // =====================================================================
  // 6. LAS PLAGAS DE EGIPTO — Moisés (y Melquisedec, de refuerzo) contra el Faraón y su mago Janés
  // =====================================================================
  SC.egipto_in = (ch) => ({
    stage: 'marrojo', music: 'galilea', cam: { x: 0, y: -24, z: 2.4 },
    actors: {
      faraon: { ch: 'faraon', x: 34, F: -1, mode: 'idle' },
      janes: { ch: 'janes', x: 56, F: -1, mode: 'idle' },
      moises: { ch: 'moises', x: -110, F: 1, mode: 'idle' },
      miguel: { ch: 'miguel', x: -60, y: -40, hidden: true, mode: 'fly', F: 1 },
    },
    beats: [
      chapterTitle(ch),
      cap('El pueblo de Israel era esclavo en Egipto, haciendo ladrillos bajo el látigo. Y Dios envió a Moisés.', 'The people of Israel were slaves in Egypt, making bricks under the whip. And God sent Moses.', ['Éxodo 1–3', 'Exodus 1–3'], { move: { moises: { x: -30, sp: 0.8 } }, cam: { x: 0, y: -22, z: 2.8 } }),
      say('moises', '«Jehová el Dios de Israel dice así: Deja ir a mi pueblo.»', '“Thus says the LORD God of Israel: Let my people go.”', { set: { moises: { mode: 'point' } }, cam: { x: -20, y: -20, z: 3.4 } }),
      { d: 60, on(C) { FX.shard(C, 34, 0, 50); C.sfx('dark'); }, cam: { x: 30, y: -22, z: 3.3 } },
      say('faraon', '«¿Quién es Jehová, para que yo oiga su voz y deje ir a Israel? Yo no conozco a Jehová, ni tampoco dejaré ir a Israel.»', '“Who is the LORD, that I should obey his voice to let Israel go? I know not the LORD, neither will I let Israel go.”', { set: { faraon: { mode: 'arms' } }, shake: 3 }),
      cap('«Echó Aarón su vara delante de Faraón… y se hizo culebra. Entonces llamó también Faraón sabios y hechiceros, e hicieron también lo mismo con sus encantamientos.»', '“Aaron cast down his rod before Pharaoh… and it became a serpent. Then Pharaoh also called the wise men and the sorcerers, and they also did in like manner with their enchantments.”', ['Éxodo 7:10-11', 'Exodus 7:10-11'], { set: { faraon: { mode: 'idle' }, janes: { mode: 'point' }, moises: { mode: 'idle' } }, cam: { x: 10, y: -20, z: 3 }, on(C) { snake(C, -24, 1, '#c8a040', 400, 0.08); snake(C, 50, -1, '#3a6a2a', 400, 0.08); snake(C, 44, -1, '#3a6a2a', 400, 0.06); C.sfx('dark'); } }),
      say('janes', '¡Ja! ¿Eso es todo, pastor? ¡Lo que haces tú, lo hacemos nosotros!', 'Ha! Is that all, shepherd? Whatever you do, we can do too!', { set: { janes: { mode: 'laugh' } }, cam: { x: 46, y: -20, z: 3.6 } }),
      cap('«Mas la vara de Aarón devoró las varas de ellos.» Aun así, el corazón de Faraón se endureció.', '“But Aaron’s rod swallowed up their rods.” Yet Pharaoh’s heart was hardened.', ['Éxodo 7:12-13', 'Exodus 7:12-13'], { set: { janes: { mode: 'hit' } }, cam: { x: 10, y: -22, z: 2.9 } }),
      say('faraon', '¡Que salgan mis carros y mis jinetes! ¡Los alcanzaré junto al mar, y mi alma se saciará de ellos!', 'Bring out my chariots and my horsemen! I will overtake them by the sea, and my lust shall be satisfied upon them!', { set: { faraon: { mode: 'point' }, janes: { mode: 'stance' } }, shake: 4, sfx: 'dark' }),
      say('moises', '«No temáis; estad firmes, y ved la salvación que Jehová hará hoy con vosotros. Jehová peleará por vosotros.»', '“Fear not, stand still, and see the salvation of the LORD, which he will show to you today. The LORD shall fight for you.”', { set: { moises: { mode: 'raise' } }, cam: { x: -26, y: -20, z: 3.4 } }),
      say('miguel', 'Resiste, Moisés. Te envío ayuda: el sacerdote del Dios Altísimo, rey de justicia y de paz.', 'Hold fast, Moses. I am sending help: the priest of the Most High God, king of righteousness and of peace.', { on(C) { FX.light(C, -60, 0, 80, 6); C.sfx('harp'); } }),
      { d: 30, set: { moises: { mode: 'stance' }, faraon: { mode: 'stance' } }, fade: 'out' },
    ],
  });
  SC.egipto_out = (ch) => ({
    stage: 'marrojo', music: 'celestial', cam: { x: 0, y: -24, z: 2.7 },
    actors: {
      faraon: { ch: 'faraon', x: 40, F: -1, mode: 'hit' },
      janes: { ch: 'janes', x: 60, F: -1, mode: 'down' },
      moises: { ch: 'moises', x: -26, F: 1, mode: 'stance' },
      melquisedec: { ch: 'melquisedec', x: -46, F: 1, mode: 'stance' },
      miguel: { ch: 'miguel', x: -40, y: -40, hidden: true, mode: 'fly', F: 1 },
    },
    beats: [
      { d: 30, fade: 'in' },
      cap('«Y extendió Moisés su mano sobre el mar, y cuando amanecía, el mar se volvió en toda su fuerza… y cubrió los carros y la caballería, y todo el ejército de Faraón.»', '“And Moses stretched forth his hand over the sea, and the sea returned to his strength when the morning appeared… and covered the chariots, and the horsemen, and all the host of Pharaoh.”', ['Éxodo 14:27-28', 'Exodus 14:27-28'], { set: { moises: { mode: 'raise' } }, shake: 8, sfx: ['water', 'splash'], on(C) { seaReturns(C, 18, 140, 9999); } }),
      { d: 60, set: { faraon: { mode: 'down', alpha: 0 }, janes: { alpha: 0 } }, on(C) { FX.wisp(C, 46, -20, 100); C.sfx('dark'); } },
      say('moises', '«Cantaré yo a Jehová, porque se ha magnificado grandemente; ha echado en el mar al caballo y al jinete.»', '“I will sing unto the LORD, for he has triumphed gloriously: the horse and his rider has he thrown into the sea.”', { set: { moises: { mode: 'arms' } }, cam: { x: -30, y: -20, z: 3.4 }, sfx: 'harp' }),
      say('melquisedec', '«Bendito sea el Dios Altísimo, que entregó tus enemigos en tu mano.» Toma, Moisés: pan y vino, para el camino.', '“Blessed be the most high God, which has delivered your enemies into your hand.” Take, Moses: bread and wine, for the road.', { set: { melquisedec: { mode: 'raise' } } }),
      miguelDown(-62, -18),
      say('miguel', 'Moisés, legislador de Israel. Melquisedec, sacerdote para siempre. Ahora id juntos: la sombra no ha terminado.', 'Moses, lawgiver of Israel. Melchizedek, priest forever. Now go together: the shadow is not finished.'),
      say('moises', '«Jehová es varón de guerra; Jehová es su nombre.» ¡Vamos!', '“The LORD is a man of war: the LORD is his name.” Let us go!', { set: { moises: { mode: 'raise' }, melquisedec: { mode: 'raise' } } }),
      { d: 40, fade: 'out' },
    ],
  });

  // =====================================================================
  // 7. EL FUEGO DEL CARMELO — Elías solo contra los profetas de Baal
  // =====================================================================
  const BAAL2 = { robe: '#5a1a4a', mantle: '#a83a2a' }, BAAL3 = { robe: '#7a4a1a', mantle: '#c8a040', kalpak: { c: '#8a1a1a', band: '#e0b040', jewel: '#2a8a4a' } };
  const baalApp = (o) => Object.assign({}, H.VILLAINS.baal.app, o || {});
  SC.carmelo_in = (ch) => ({
    stage: 'carmelo', music: 'meteora', cam: { x: 0, y: -24, z: 2.4 },
    actors: {
      elias: { ch: 'elias', x: -120, F: 1, mode: 'idle' },
      baal1: { ch: 'baal', x: 26, F: -1, mode: 'idle' },
      baal2: { ch: 'baal', x: 46, F: -1, mode: 'idle', app: baalApp(BAAL2) },
      baal3: { ch: 'baal', x: 66, F: -1, mode: 'idle', app: baalApp(BAAL3) },
    },
    beats: [
      chapterTitle(ch),
      cap('Tres años sin lluvia. Acab y Jezabel habían llenado Israel de altares a Baal. Elías convocó al pueblo en el monte Carmelo.', 'Three years without rain. Ahab and Jezebel had filled Israel with altars to Baal. Elijah gathered the people on Mount Carmel.', ['1 Reyes 18:1, 19', '1 Kings 18:1, 19'], { move: { elias: { x: -40, sp: 0.9 } }, cam: { x: -10, y: -22, z: 2.8 } }),
      say('elias', '«¿Hasta cuándo claudicaréis vosotros entre dos pensamientos? Si Jehová es Dios, seguidle; y si Baal, id en pos de él.»', '“How long halt you between two opinions? If the LORD be God, follow him: but if Baal, then follow him.”', { set: { elias: { mode: 'point' } }, cam: { x: -30, y: -20, z: 3.4 } }),
      { d: 60, on(C) { FX.shard(C, 26, 0, 40); FX.shard(C, 46, 0, 55); FX.shard(C, 66, 0, 70); C.sfx('dark'); }, cam: { x: 46, y: -22, z: 3.2 } },
      say('baal1', '¡Baal, respóndenos! ¡Baal, respóndenos!', 'O Baal, hear us! O Baal, hear us!', { set: { baal1: { mode: 'arms' }, baal2: { mode: 'laugh' }, baal3: { mode: 'arms' } }, shake: 2 }),
      cap('«Pero no había voz, ni quien respondiese; entretanto, ellos andaban saltando cerca del altar que habían hecho.»', '“But there was no voice, nor any that answered. And they leaped upon the altar which was made.”', ['1 Reyes 18:26', '1 Kings 18:26'], { set: { baal1: { mode: 'raise' }, baal2: { mode: 'arms' }, baal3: { mode: 'raise' } } }),
      say('elias', '«Gritad en alta voz, porque dios es; quizá está meditando, o tiene algún trabajo, o va de camino; tal vez duerme, y hay que despertarle.»', '“Cry aloud: for he is a god; either he is talking, or he is pursuing, or he is on a journey, or perhaps he sleeps, and must be awaked.”', { set: { elias: { mode: 'laugh' } }, cam: { x: -30, y: -20, z: 3.4 } }),
      say('baal2', '¡Insolente! ¡Si nuestro dios no baja fuego, te bajaremos nosotros a ti! ¡A él!', 'Insolent man! If our god sends no fire, we will bring you down ourselves! Get him!', { set: { baal1: { mode: 'stance' }, baal2: { mode: 'point' }, baal3: { mode: 'stance' }, elias: { mode: 'stance' } }, cam: { x: 40, y: -22, z: 3.2 }, shake: 4 }),
      { d: 30, fade: 'out', cam: { x: 10, y: -24, z: 2.6 } },
    ],
  });
  SC.carmelo_out = (ch) => ({
    stage: 'carmelo', music: 'celestial', cam: { x: 0, y: -24, z: 2.8 },
    actors: {
      elias: { ch: 'elias', x: -20, F: 1, mode: 'stance' },
      baal1: { ch: 'baal', x: 30, F: -1, mode: 'down' },
      baal2: { ch: 'baal', x: 48, F: -1, mode: 'down', app: baalApp(BAAL2) },
      baal3: { ch: 'baal', x: 66, F: -1, mode: 'down', app: baalApp(BAAL3) },
      miguel: { ch: 'miguel', x: -40, y: -40, hidden: true, mode: 'fly', F: 1 },
    },
    beats: [
      { d: 30, fade: 'in', on(C) { FX.wisp(C, 30, 0, 90); FX.wisp(C, 48, 0, 100); FX.wisp(C, 66, 0, 110); C.sfx('dark'); } },
      say('elias', '«Respóndeme, Jehová, respóndeme, para que conozca este pueblo que tú, oh Jehová, eres el Dios.»', '“Hear me, O LORD, hear me, that this people may know that you are the LORD God.”', { set: { elias: { mode: 'pray' } }, cam: { x: -6, y: -22, z: 3.3 } }),
      { d: 90, flash: 16, flashC: '#ffe8a0', shake: 12, sfx: ['fire', 'trumpet'], on(C) { fireFromHeaven(C, 0, -4, 300); }, cam: { x: 0, y: -26, z: 3.0 } },
      cap('«Entonces cayó fuego de Jehová, y consumió el holocausto, la leña, las piedras y el polvo, y aun lamió el agua que estaba en la zanja.»', '“Then the fire of the LORD fell, and consumed the burnt sacrifice, and the wood, and the stones, and the dust, and licked up the water that was in the trench.”', ['1 Reyes 18:38', '1 Kings 18:38']),
      cap('«Viéndolo todo el pueblo, se postraron y dijeron: ¡Jehová es el Dios, Jehová es el Dios!»', '“And when all the people saw it, they fell on their faces: and they said, The LORD, he is the God; the LORD, he is the God.”', ['1 Reyes 18:39', '1 Kings 18:39'], { set: { elias: { mode: 'arms' } }, sfx: 'harp' }),
      miguelDown(-44, -18),
      say('miguel', 'Elías, profeta de fuego: has vuelto el corazón del pueblo. El Dragón ha despertado a los reyes; te necesitamos.', 'Elijah, prophet of fire: you have turned the people’s heart back. The Dragon has awakened the kings; we need you.'),
      say('elias', '«Vive Jehová de los ejércitos, en cuya presencia estoy.» Y mira… una nubecilla como la palma de la mano. ¡Viene la lluvia!', '“As the LORD of hosts lives, before whom I stand.” And look… a little cloud like a man’s hand. The rain is coming!', { set: { elias: { mode: 'point', F: 1 } }, cam: { x: 10, y: -30, z: 2.8 } }),
      { d: 40, fade: 'out' },
    ],
  });

  // =====================================================================
  // 8. EL VIENTRE DEL GRAN PEZ — Jonás: la tormenta y la escalada
  // =====================================================================
  SC.pez_in = (ch) => [
    {
      stage: 'naufragio', music: 'naufragio', cam: { x: 0, y: -26, z: 2.5 },
      actors: { jonas: { ch: 'jonas', x: -10, F: 1, mode: 'idle' } },
      beats: [
        chapterTitle(ch),
        cap('«Jonás se levantó para huir de la presencia de Jehová a Tarsis… Pero Jehová hizo levantar un gran viento en el mar, y hubo en el mar una tempestad tan grande que se pensó que se partiría la nave.»', '“Jonah rose up to flee unto Tarshish from the presence of the LORD… But the LORD sent out a great wind into the sea, and there was a mighty tempest in the sea, so that the ship was like to be broken.”', ['Jonás 1:3-4', 'Jonah 1:3-4'], { shake: 6, on(C) { storm(C, 99999); C.sfx('wind'); } }),
        { d: 60, on(C) { FX.shard(C, -10, 0, 50); C.sfx('dark'); }, set: { jonas: { mode: 'hit' } }, shake: 8, cam: { x: -10, y: -22, z: 3.2 } },
        say('sombra', '¡Profeta desobediente! Huiste de Dios… ¡y ahora el mar será tu tumba!', 'Disobedient prophet! You fled from God… and now the sea will be your grave!', { shake: 6, sfx: 'dark' }),
        say('jonas', '«Tomadme y echadme al mar, y el mar se os aquietará; porque yo sé que por mi causa ha venido esta grande tempestad.»', '“Take me up, and cast me forth into the sea; so shall the sea be calm unto you: for I know that for my sake this great tempest is upon you.”', { set: { jonas: { mode: 'pray' } } }),
        { d: 70, move: { jonas: { y: 120, spy: 2.2, keepF: true } }, set: { jonas: { mode: 'hit' } }, sfx: 'splash', cam: { x: -10, y: -10, z: 2.8 } },
        cap('«Pero Jehová tenía preparado un gran pez que tragase a Jonás.»', '“Now the LORD had prepared a great fish to swallow up Jonah.”', ['Jonás 1:17', 'Jonah 1:17'], { fade: 'out' }),
        { d: 20 },
      ],
    },
    {
      stage: 'pez', music: 'catacumbas', cam: { x: 0, y: -30, z: 2.8 },
      actors: { jonas: { ch: 'jonas', x: 0, F: 1, mode: 'down' } },
      beats: [
        { d: 40, fade: 'in' },
        cap('«Y estuvo Jonás en el vientre del pez tres días y tres noches.»', '“And Jonah was in the belly of the fish three days and three nights.”', ['Jonás 1:17', 'Jonah 1:17'], { set: { jonas: { mode: 'idle' } } }),
        say('jonas', '«Invoqué en mi angustia a Jehová, y él me oyó; desde el seno del Seol clamé, y mi voz oíste.»', '“I cried by reason of my affliction unto the LORD, and he heard me; out of the belly of hell cried I, and you heard my voice.”', { set: { jonas: { mode: 'pray' } }, cam: { x: 0, y: -22, z: 3.4 } }),
        say('sombra', '¡Ja! Nadie sale del abismo. El mar entrará y te ahogará aquí dentro.', 'Ha! No one leaves the abyss. The sea will pour in and drown you in here.', { shake: 8, sfx: ['dark', 'water'], on(C) { risingWater(C, 40, 6, 300); } }),
        say('jonas', '«Las aguas me rodearon hasta el alma…» ¡Pero la salvación es de Jehová! ¡Tengo que subir hasta la boca!', '“The waters compassed me about, even to the soul…” But salvation is of the LORD! I have to climb up to the mouth!', { set: { jonas: { mode: 'point', F: 1 } }, cam: { x: 0, y: -60, z: 2.6 } }),
        { d: 30, fade: 'out' },
      ],
    },
  ];
  SC.pez_out = (ch) => ({
    stage: 'galilea', music: 'celestial', cam: { x: 0, y: -24, z: 3 },
    actors: {
      jonas: { ch: 'jonas', x: 10, y: -120, F: 1, mode: 'hit' },
      miguel: { ch: 'miguel', x: -40, y: -40, hidden: true, mode: 'fly', F: 1 },
    },
    beats: [
      { d: 20, fade: 'in' },
      { d: 40, move: { jonas: { y: 0, spy: 3, keepF: true, then: 'down' } }, sfx: 'swing' },
      cap('«Y mandó Jehová al pez, y vomitó a Jonás en tierra.»', '“And the LORD spoke unto the fish, and it vomited out Jonah upon the dry land.”', ['Jonás 2:10', 'Jonah 2:10'], { shake: 4, sfx: 'splash' }),
      { d: 40, set: { jonas: { mode: 'idle' } } },
      miguelDown(-40, -18),
      say('miguel', '«Vino palabra de Jehová por segunda vez a Jonás.» Levántate y ve a Nínive, aquella gran ciudad.', '“The word of the LORD came unto Jonah the second time.” Arise, go unto Nineveh, that great city.'),
      say('jonas', 'Esta vez sí iré… a Nínive, y adonde me mandes. Ya aprendí que de Dios no se huye.', 'This time I will go… to Nineveh, and wherever you send me. I have learned that no one runs from God.', { set: { jonas: { mode: 'raise', F: -1 } } }),
      say('miguel', 'Tres días en el vientre del pez, y saliste vivo. Eres una señal más grande de lo que crees, Jonás.', 'Three days in the belly of the fish, and you came out alive. You are a greater sign than you know, Jonah.'),
      { d: 40, fade: 'out' },
    ],
  });

  // =====================================================================
  // 9. VEINTIÚN DÍAS — Gabriel contra el Príncipe de Persia, hasta que llega Miguel
  // =====================================================================
  SC.persia_in = (ch) => ({
    stage: 'persia', music: 'juicio', cam: { x: 0, y: -26, z: 2.4 },
    actors: {
      gabriel: { ch: 'gabriel', x: -100, y: -50, F: 1, mode: 'fly' },
      persia: { ch: 'persia', x: 30, F: -1, mode: 'stance' },
    },
    beats: [
      chapterTitle(ch),
      cap('«En el año tercero de Ciro rey de Persia… yo Daniel estuve afligido por espacio de tres semanas.» Junto al gran río Hidekel, Daniel ayunaba y oraba.', '“In the third year of Cyrus king of Persia… I Daniel was mourning three full weeks.” By the great river Hiddekel, Daniel fasted and prayed.', ['Daniel 10:1-4', 'Daniel 10:1-4']),
      { d: 20, move: { gabriel: { x: -40, y: -24, sp: 1.6 } }, sfx: 'wind', cam: { x: -20, y: -24, z: 3 } },
      say('gabriel', '«Daniel, varón muy amado: desde el primer día que dispusiste tu corazón a entender, fueron oídas tus palabras; y a causa de tus palabras yo he venido.»', '“O Daniel, a man greatly beloved: from the first day that you did set your heart to understand, your words were heard, and I am come for your words.”', { cam: { x: -30, y: -26, z: 3.4 } }),
      { d: 40, on(C) { FX.shard(C, 30, 0, 40); C.sfx('dark'); }, set: { persia: { mode: 'arms' } }, shake: 6, cam: { x: 20, y: -26, z: 3.0 } },
      say('persia', '¡Alto, mensajero! Persia es mía, y sus reyes me obedecen. Tu respuesta no llegará. Te detendré veintiún días… o veintiún siglos.', 'Halt, messenger! Persia is mine, and its kings obey me. Your answer will not arrive. I will hold you back one and twenty days… or one and twenty centuries.', { shake: 4, sfx: 'dark' }),
      cap('«Mas el príncipe del reino de Persia se me opuso durante veintiún días; pero he aquí Miguel, uno de los principales príncipes, vino para ayudarme.»', '“But the prince of the kingdom of Persia withstood me one and twenty days: but, lo, Michael, one of the chief princes, came to help me.”', ['Daniel 10:13', 'Daniel 10:13'], { set: { persia: { mode: 'stance' }, gabriel: { mode: 'stance', y: 0 } }, cam: { x: 0, y: -24, z: 2.8 } }),
      say('gabriel', 'Entonces resistiré. Miguel me lo prometió: vendrá.', 'Then I will hold my ground. Michael promised me: he will come.', { set: { gabriel: { mode: 'raise' } }, cam: { x: -30, y: -22, z: 3.4 } }),
      { d: 30, set: { gabriel: { mode: 'stance' } }, fade: 'out' },
    ],
  });
  SC.persia_out = (ch) => ({
    stage: 'persia', music: 'celestial', cam: { x: 0, y: -24, z: 2.8 },
    actors: {
      persia: { ch: 'persia', x: 34, F: -1, mode: 'hit' },
      gabriel: { ch: 'gabriel', x: -20, F: 1, mode: 'stance' },
      miguel: { ch: 'miguel', x: -40, F: 1, mode: 'stance' },
    },
    beats: [
      { d: 30, fade: 'in' },
      { d: 70, move: { persia: { x: 60, y: 200, sp: 0.6, spy: 2.6, keepF: true } }, flash: 12, shake: 10, sfx: ['ko', 'dark'], on(C) { FX.wisp(C, 40, -10, 100); } },
      say('gabriel', '«¿Sabes por qué he venido a ti? Pues ahora tengo que volver para pelear contra el príncipe de Persia; y al terminar con él, el príncipe de Grecia vendrá.»', '“Do you know why I come unto you? And now will I return to fight with the prince of Persia: and when I am gone forth, lo, the prince of Grecia shall come.”', { set: { persia: { hidden: true } }, cam: { x: -26, y: -22, z: 3.3 } }),
      say('miguel', 'Y yo estaré a tu lado otra vez. Para eso estamos los hermanos.', 'And I will be at your side again. That is what brothers are for.', { set: { miguel: { mode: 'raise' } } }),
      say('gabriel', 'Gracias, Miguel. Ahora voy contigo: a donde el Dragón vaya, allí iremos.', 'Thank you, Michael. Now I go with you: wherever the Dragon goes, there we will go.', { set: { gabriel: { mode: 'raise' } } }),
      cap('Daniel recibió la visión de los reinos que vendrían, hasta el Reino que no será jamás destruido.', 'Daniel received the vision of the kingdoms to come, unto the Kingdom which shall never be destroyed.', ['Daniel 2:44; 10–12', 'Daniel 2:44; 10–12'], { sfx: 'harp' }),
      { d: 40, fade: 'out' },
    ],
  });

  // =====================================================================
  // 10. SIMÓN EL MAGO — Pedro en Roma (Hch 8 y la tradición)
  // =====================================================================
  SC.foro_in = (ch) => ({
    stage: 'foro', music: 'roma', cam: { x: 0, y: -26, z: 2.4 },
    actors: {
      pedro: { ch: 'pedro', x: -110, F: 1, mode: 'idle' },
      simonmago: { ch: 'simonmago', x: 26, F: -1, mode: 'idle' },
    },
    beats: [
      chapterTitle(ch),
      cap('«Había un hombre llamado Simón, que antes ejercía la magia en aquella ciudad, y había engañado a la gente de Samaria, haciéndose pasar por algún grande.»', '“There was a certain man, called Simon, which beforetime in the same city used sorcery, and bewitched the people of Samaria, giving out that himself was some great one.”', ['Hechos 8:9', 'Acts 8:9'], { cam: { x: 20, y: -24, z: 3 } }),
      say('simonmago', '«Dadme también a mí este poder, para que cualquiera a quien yo impusiere las manos reciba el Espíritu Santo.» ¡Os pagaré bien!', '“Give me also this power, that on whomever I lay hands, he may receive the Holy Ghost.” I will pay you well!', { set: { simonmago: { mode: 'point' } }, cam: { x: 26, y: -22, z: 3.4 }, sfx: 'coin' }),
      { d: 10, move: { pedro: { x: -30, sp: 1 } }, cam: { x: -10, y: -22, z: 2.9 } },
      say('pedro', '«Tu dinero perezca contigo, porque has pensado que el don de Dios se obtiene con dinero.»', '“Your money perish with you, because you have thought that the gift of God may be purchased with money.”', { set: { pedro: { mode: 'point' } }, cam: { x: -30, y: -20, z: 3.4 } }),
      cap('Cuenta la tradición que, años después, Simón llegó a Roma y desafió a Pedro delante del pueblo y del César.', 'Tradition tells that, years later, Simon came to Rome and challenged Peter before the people and Caesar.', null, { set: { pedro: { mode: 'idle' }, simonmago: { mode: 'idle' } }, on(C) { FX.shard(C, 26, 0, 50); C.sfx('dark'); }, cam: { x: 0, y: -26, z: 2.6 } }),
      say('simonmago', '¡Romanos! Hoy subiré a los cielos delante de vuestros ojos. ¡Mirad quién es el verdadero poder de Dios!', 'Romans! Today I will ascend into the heavens before your eyes. Behold who is the true power of God!', { set: { simonmago: { mode: 'arms' } }, shake: 4, sfx: 'wind', cam: { x: 26, y: -30, z: 3 } }),
      say('pedro', '«Oro y plata no tengo, pero lo que tengo te doy.» Y lo que tengo es a Cristo.', '“Silver and gold have I none; but such as I have give I you.” And what I have is Christ.', { set: { pedro: { mode: 'stance' }, simonmago: { mode: 'stance' } }, cam: { x: -20, y: -22, z: 3.2 } }),
      { d: 30, fade: 'out' },
    ],
  });
  SC.foro_out = (ch) => ({
    stage: 'foro', music: 'celestial', cam: { x: 0, y: -30, z: 2.6 },
    actors: {
      pedro: { ch: 'pedro', x: -24, F: 1, mode: 'stance' },
      simonmago: { ch: 'simonmago', x: 30, y: -10, F: -1, mode: 'fly' },
      miguel: { ch: 'miguel', x: -40, y: -40, hidden: true, mode: 'fly', F: 1 },
    },
    beats: [
      { d: 20, fade: 'in' },
      { d: 50, move: { simonmago: { y: -80, spy: 1.2, keepF: true } }, set: { simonmago: { mode: 'arms' } }, sfx: 'wind', cam: { x: 10, y: -50, z: 2.6 } },
      say('simonmago', '¡Mirad, vuelo! ¡Soy como un dios!', 'Behold, I fly! I am like a god!', { shake: 3 }),
      cap('Dice la tradición que Pedro se puso de rodillas y oró, y los demonios que sostenían al mago lo soltaron.', 'Tradition says that Peter knelt down and prayed, and the demons holding the sorcerer up let him go.', null, { set: { pedro: { mode: 'pray' } }, sfx: 'harp', on(C) { FX.light(C, -24, 0, 160, 8); } }),
      { d: 60, move: { simonmago: { y: 0, spy: 3.4, keepF: true, then: 'down' } }, set: { simonmago: { mode: 'hit' } }, flash: 10, sfx: ['ko'], cam: { x: 10, y: -26, z: 2.9 } },
      { d: 40, shake: 8, sfx: 'rock', on(C) { FX.wisp(C, 30, 0, 100); } },
      miguelDown(-48, -18),
      say('miguel', 'Pedro, tú que confesaste «Tú eres el Cristo, el Hijo del Dios viviente»: el que quiso comprar el poder de Dios cayó por tierra con tu oración.', 'Peter, you who confessed “You are the Christ, the Son of the living God”: he who wanted to buy the power of God fell to the ground by your prayer.'),
      say('pedro', '«Señor, ¿a quién iremos? Tú tienes palabras de vida eterna.» Pero Roma… pronto será tierra de mártires.', '“Lord, to whom shall we go? You have the words of eternal life.” But Rome… will soon be a land of martyrs.', { set: { pedro: { mode: 'stance' } } }),
      say('miguel', 'Y un día, de esa misma Roma saldrá un emperador que verá la Cruz en el cielo.', 'And one day, from that same Rome, an emperor will come forth who will see the Cross in the sky.', { sfx: 'harp' }),
      { d: 40, fade: 'out' },
    ],
  });

  // =====================================================================
  // 11. CON ESTE SIGNO VENCERÁS — Constantino contra Majencio en el Puente Milvio (año 312)
  // =====================================================================
  SC.milvio_in = (ch) => ({
    stage: 'roma', music: 'roma', cam: { x: 0, y: -24, z: 2.4 },
    actors: {
      constantino: { ch: 'constantino', x: -110, F: 1, mode: 'idle' },
      majencio: { ch: 'majencio', x: 34, F: -1, mode: 'idle' },
    },
    beats: [
      chapterTitle(ch),
      cap('Año 312. Constantino marchaba sobre Roma, donde Majencio se había hecho fuerte. Su ejército era más pequeño, y la batalla parecía perdida.', 'A.D. 312. Constantine marched on Rome, where Maxentius had entrenched himself. His army was smaller, and the battle seemed lost.', ['Eusebio, Vida de Constantino I', 'Eusebius, Life of Constantine I'], { move: { constantino: { x: -40, sp: 0.9 } }, cam: { x: -20, y: -24, z: 2.8 } }),
      { d: 140, on(C) { crossInSky(C, 620); C.sfx('trumpet'); }, set: { constantino: { mode: 'kneel' } }, cam: { x: -30, y: -40, z: 2.6 } },
      cap('«Vio con sus propios ojos en el cielo, sobre el sol, el trofeo de una cruz de luz, y una inscripción: Con esto vencerás.»', '“He saw with his own eyes in the heavens, above the sun, the trophy of a cross of light, and an inscription: Conquer by this.”', ['Eusebio, Vida de Constantino I, 28', 'Eusebius, Life of Constantine I, 28']),
      say('constantino', 'Que el signo de Cristo vaya en los escudos y en el estandarte. No venceré yo: vencerá Él.', 'Let the sign of Christ go upon the shields and the standard. I will not conquer: He will.', { set: { constantino: { mode: 'raise' } }, cam: { x: -36, y: -22, z: 3.4 } }),
      { d: 50, on(C) { FX.shard(C, 34, 0, 50); C.sfx('dark'); }, cam: { x: 30, y: -24, z: 3.2 } },
      say('majencio', 'Los libros sibilinos lo han dicho: «hoy perecerá el enemigo de Roma». ¡Y ese eres tú, Constantino!', 'The Sibylline books have spoken: “today the enemy of Rome shall perish.” And that is you, Constantine!', { set: { majencio: { mode: 'point' } }, shake: 3 }),
      say('constantino', 'Así será, Majencio. Hoy perecerá el enemigo de Roma.', 'So it shall be, Maxentius. Today the enemy of Rome shall perish.', { set: { constantino: { mode: 'stance' }, majencio: { mode: 'stance' } }, cam: { x: 0, y: -24, z: 2.8 } }),
      { d: 30, fade: 'out' },
    ],
  });
  SC.milvio_out = (ch) => ({
    stage: 'roma', music: 'celestial', cam: { x: 0, y: -26, z: 2.7 },
    actors: {
      constantino: { ch: 'constantino', x: -20, F: 1, mode: 'stance' },
      majencio: { ch: 'majencio', x: 34, F: -1, mode: 'hit' },
      miguel: { ch: 'miguel', x: -40, y: -40, hidden: true, mode: 'fly', F: 1 },
      moises: { ch: 'moises', x: -150, F: 1, mode: 'idle' },
      melquisedec: { ch: 'melquisedec', x: -164, F: 1, mode: 'idle' },
      elias: { ch: 'elias', x: -178, F: 1, mode: 'idle' },
      jonas: { ch: 'jonas', x: -190, F: 1, mode: 'idle' },
      gabriel: { ch: 'gabriel', x: -204, F: 1, mode: 'idle' },
      pedro: { ch: 'pedro', x: -218, F: 1, mode: 'idle' },
    },
    beats: [
      { d: 30, fade: 'in' },
      { d: 70, move: { majencio: { x: 90, y: 140, sp: 1.1, spy: 2.2, keepF: true } }, flash: 10, shake: 8, sfx: ['ko', 'splash'], on(C) { FX.wisp(C, 40, -10, 100); } },
      cap('Majencio, huyendo por el puente, cayó al Tíber y se ahogó. Al año siguiente, el Edicto de Milán dio libertad a los cristianos en todo el imperio.', 'Maxentius, fleeing across the bridge, fell into the Tiber and drowned. The following year, the Edict of Milan gave freedom to Christians throughout the empire.', ['Año 312–313', 'A.D. 312–313'], { set: { majencio: { hidden: true }, constantino: { mode: 'raise' } }, sfx: 'harp' }),
      miguelDown(-44, -18),
      { d: 10, move: { moises: { x: -96, sp: 1.4 }, melquisedec: { x: -110, sp: 1.4 }, elias: { x: -124, sp: 1.4 }, jonas: { x: -136, sp: 1.4 }, gabriel: { x: -70, sp: 1.6 }, pedro: { x: -84, sp: 1.4 } }, cam: { x: -70, y: -24, z: 2.4 } },
      say('miguel', 'Sobre la roca de la fe que confiesa a Cristo, «las puertas del Hades no prevalecerán». Faraón, Baal, Persia, el mago y el usurpador: todos cayeron.', 'Upon the rock of the faith that confesses Christ, “the gates of hell shall not prevail.” Pharaoh, Baal, Persia, the sorcerer and the usurper: all have fallen.', { set: { miguel: { mode: 'raise' } } }),
      say('sombra', 'Has ganado un imperio, Miguel… Pero yo levantaré herejes dentro de la Iglesia, y bestias fuera de ella, y al final… al hombre de pecado.', 'You have won an empire, Michael… But I will raise heretics within the Church, and beasts outside it, and in the end… the man of sin.', { shake: 6, sfx: 'dark', on(C) { C.tint(0.4); } }),
      say('constantino', 'Entonces la Iglesia los vencerá también. Su Señor ya venció.', 'Then the Church will overcome them too. Her Lord has already overcome.', { on(C) { C.tint(0); } , set: { constantino: { mode: 'raise' }, moises: { mode: 'raise' }, elias: { mode: 'raise' }, pedro: { mode: 'raise' }, jonas: { mode: 'raise' }, melquisedec: { mode: 'raise' }, gabriel: { mode: 'raise' } }, cam: { x: -50, y: -24, z: 2.6 } }),
      { title: ['CONTINUARÁ…', 'TO BE CONTINUED…', ['Fin de la segunda parte', 'End of part two'], ['«Confiad, yo he vencido al mundo» — Juan 16:33', '“Be of good cheer; I have overcome the world” — John 16:33']], d: 260, sfx: 'harp' },
      { d: 50, fade: 'out' },
    ],
  });
})();
