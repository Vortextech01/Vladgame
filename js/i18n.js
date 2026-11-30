/* VLAD: THE ORTHODOX WARRIOR — idiomas (español / English) */
'use strict';
(function () {
  const G = window.G;
  const KEY = 'vlad_lang';

  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* sin almacenamiento */ }
  const nav = (navigator.language || 'es').toLowerCase();
  G.lang = saved === 'en' || saved === 'es' ? saved : nav.startsWith('es') ? 'es' : 'en';

  // Texto según el idioma activo: G.L('español', 'English')
  G.L = (es, en) => (G.lang === 'en' ? en : es);

  G.setLang = function (l) {
    G.lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) { /* sin almacenamiento */ }
    G.applyLangDOM();
  };

  const TOUCH = {
    j: ['Saltar', 'Jump'], a: ['Atacar', 'Attack'], k: ['Esquivar', 'Dodge'],
    p: ['Parar', 'Parry'], h: ['Mirra', 'Myrrh'], q: ['Plegaria', 'Prayer'],
  };
  G.applyLangDOM = function () {
    document.documentElement.lang = G.lang;
    document.title = G.L('Vlad: El Guerrero Ortodoxo', 'Vlad: The Orthodox Warrior');
    for (const cls in TOUCH) {
      const b = document.querySelector('#touch .' + cls);
      if (b) b.textContent = G.L(TOUCH[cls][0], TOUCH[cls][1]);
    }
  };

  const EN = {
    rooms: {
      capilla: 'Poenari Chapel', patio: 'Fortress Courtyard', murallas: 'Walls of Poenari', puerta: "The Voivode's Gate",
      camino: 'Carpathian Road', cripta: 'Crypt of Snagov Monastery', aldea: 'Burned Village', campamento: 'Ottoman Camp',
      tienda: 'Tent of Hamza Bey', pantano: 'Marshes of Giurgiu', ermita: 'Hermitage of Saint George',
      targoviste: 'Ruins of Târgoviște', corte: 'The Princely Court', paso: 'Carpathian Pass',
      campo: "The Sultan's Camp", pabellon: "The Sultan's Pavilion",
    },
    names: { 'Ana, la viuda': 'Ana, the widow', 'Părintele Nicodim': 'Părintele Nicodim', 'Fratele Macarie': 'Fratele Macarie' },
    dialog: {
      nicodim: [
        ['Părintele Nicodim', 'Voivode... Sultan Mehmed has crossed the Danube. His janissaries are already climbing the walls of Poenari.'],
        ['Părintele Nicodim', 'He sends Hamza Bey, his hunting hound, to bring him your head on a silver platter.'],
        ['Părintele Nicodim', 'Wear the Cross upon your chest and the sword in your hand. For Wallachia, and for the faith of our fathers.'],
        ['Părintele Nicodim', 'Pray before the roadside troițe: there you will recover your strength and your flasks of myrrh. But remember: the enemy will also regroup.'],
        ['Părintele Nicodim', 'And if you fall, my son, your ducats will remain where your blood is spilled. Go back for them.'],
      ],
      nicodim2: [
        ['Părintele Nicodim', 'Doamne miluiește. May the Lord guide your sword, Voivode.'],
      ],
      ana: [
        ['Ana, the widow', 'Voivode! They burned everything... the church, the houses, my Ioan...'],
        ['Ana, the widow', 'Their camp lies beyond that palisade. No man can leap over it.'],
        ['Ana, the widow', 'But the monks of Snagov kept a relic of the Archangel Michael in the crypt beneath the forest road. They say it gives wings to the worthy.'],
        ['Ana, the widow', 'Look for the well along the road... and may God be with you.'],
      ],
      ana2: [
        ['Ana, the widow', "With the Archangel's wings, the palisade won't stop you. Avenge us, Voivode!"],
      ],
      macarie: [
        ['Fratele Macarie', 'Voivode! Thank God you live. Târgoviște is burning, and the Sultan camps beyond the mountains.'],
        ['Fratele Macarie', "And there is worse: your brother Radu rides with the Turks. He has seized the Princely Court, your father's palace."],
        ['Fratele Macarie', 'They walled up the entrance with stone. But cracked walls give way to a charge worthy of Saint George.'],
        ['Fratele Macarie', "In the palace, your father kept the medallion of the Order of the Dragon. With it you could climb the ruined tower and cross the Carpathians to the Sultan's pavilion."],
      ],
      macarie2: [
        ['Fratele Macarie', 'From up here you can see the Carpathians. Leap toward the sky, Voivode, and cross the pass.'],
        ['Fratele Macarie', 'Beyond the mountains, Mehmed sleeps. Tonight, Wallachia awakens.'],
      ],
      macarieCall: [
        ['Fratele Macarie', "Voivode! You bear the medallion of the Order of the Dragon! May God have mercy on your brother's soul..."],
        ['Fratele Macarie', 'Do you see the ruined tower to the east? The claws of the Dragon glow upon its walls. Slip between them from below and climb, leaping from wall to wall.'],
        ['Fratele Macarie', 'Hold the direction against the wall to cling to it, and press JUMP to push off toward the opposite wall.'],
        ['Fratele Macarie', "Don't stop halfway. I'll take the monks' stairway and wait for you at the very top: from there you can cross into the Carpathians."],
      ],
      macarieTop: [
        ['Fratele Macarie', "(from the top of the tower) Well done, Voivode! But don't stay there!"],
        ['Fratele Macarie', 'Keep climbing, wall to wall, all the way up! I await you at the top of the tower!'],
      ],
    },
    items: {
      relic: { name: 'Wings of the Archangel Mihail', desc: 'A relic of golden feathers guarded by the monks of Snagov. Press JUMP in mid-air for a second jump.' },
      flask: { name: 'Flask of Myrrh', desc: 'Holy myrrh from the monastery. One more healing flask.' },
      vida: { name: 'Heart of Argeș', desc: 'A relic of the ancient voivodes. Your maximum health increases.' },
      key: { name: "The Agha's Key", desc: "An iron key taken from the Agha of the Janissaries. It opens the palisade before Hamza Bey's tent." },
      bag: { name: 'Bag of ducats', desc: '' },
      lunge: { name: 'Lance of Saint George', desc: 'The lance of the saint who slew the dragon. Press ATTACK while dodging to unleash a Charge that pierces shields and smashes cracked walls.' },
      medal: { name: 'Medallion of the Order of the Dragon', desc: 'The emblem of your father, Vlad Dracul. Hold the direction against a wall to slide down it, and press JUMP to push off from it.' },
      ilie: { name: 'Thunder of Saint Ilie', desc: 'The prophet who rose to heaven in a chariot of fire. Hold UP and press PRAYER to call lightning down on your enemies (50 fervor).' },
    },
    bossLines: {
      bey: '“Your head will adorn the Sultan\'s tent, Kazıklı.”',
      deli: '“Ha! The saint\'s lance is not for you, Wallachian!”',
      radu: '“Brother... the Sultan offers you peace. Kneel, as I did.”',
      mehmed: '“I took Constantinople. Wallachia will be just another province.”',
    },
    bossNames: {
      agha: 'Agha of the Janissaries', bey: "Hamza Bey, the Sultan's Falcon", deli: 'Deli Hasan, Madman of the Frontier',
      radu: 'Radu cel Frumos, the Traitor Brother', mehmed: 'Mehmed II, the Conqueror',
    },
    bossFall: {
      agha: 'The Agha has fallen', bey: 'Hamza Bey has fallen', deli: 'Deli Hasan has fallen', radu: 'Radu has fallen', mehmed: 'The Sultan flees',
    },
    // King James Version (dominio público), en el mismo orden que G.VERSES
    verses: [
      ['For a just man falleth seven times, and riseth up again.', 'Proverbs 24:16'],
      ['Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.', 'Joshua 1:9'],
      ['Watch ye, stand fast in the faith, quit you like men, be strong.', '1 Corinthians 16:13'],
      ['I can do all things through Christ which strengtheneth me.', 'Philippians 4:13'],
      ['But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.', 'Isaiah 40:31'],
      ['Blessed be the LORD my strength, which teacheth my hands to war, and my fingers to fight.', 'Psalm 144:1'],
      ['Be strong and of a good courage, fear not, nor be afraid of them: for the LORD thy God, he it is that doth go with thee; he will not fail thee, nor forsake thee.', 'Deuteronomy 31:6'],
      ['I have fought a good fight, I have finished my course, I have kept the faith.', '2 Timothy 4:7'],
      ['Finally, my brethren, be strong in the Lord, and in the power of his might.', 'Ephesians 6:10'],
      ['Be thou strong therefore, and shew thyself a man.', '1 Kings 2:2'],
      ['Rejoice not against me, O mine enemy: when I fall, I shall arise; when I sit in darkness, the LORD shall be a light unto me.', 'Micah 7:8'],
      ['We are troubled on every side, yet not distressed; we are perplexed, but not in despair; persecuted, but not forsaken; cast down, but not destroyed.', '2 Corinthians 4:8-9'],
      ['Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.', 'Isaiah 41:10'],
      ['For thou hast girded me with strength unto the battle: thou hast subdued under me those that rose up against me.', 'Psalm 18:39'],
      ['And let us not be weary in well doing: for in due season we shall reap, if we faint not.', 'Galatians 6:9'],
      ['Be ye strong therefore, and let not your hands be weak: for your work shall be rewarded.', '2 Chronicles 15:7'],
      ['The LORD is my light and my salvation; whom shall I fear? the LORD is the strength of my life; of whom shall I be afraid?', 'Psalm 27:1'],
      ['Be not ye afraid of them: remember the Lord, which is great and terrible, and fight for your brethren, your sons, and your daughters.', 'Nehemiah 4:14'],
      ['Nay, in all these things we are more than conquerors through him that loved us.', 'Romans 8:37'],
      ['Let us run with patience the race that is set before us, looking unto Jesus the author and finisher of our faith.', 'Hebrews 12:1-2'],
      ['Blessed is the man that endureth temptation: for when he is tried, he shall receive the crown of life.', 'James 1:12'],
      ['Fight the good fight of faith, lay hold on eternal life.', '1 Timothy 6:12'],
      ['The LORD is my strength and my shield; my heart trusted in him, and I am helped.', 'Psalm 28:7'],
      ['Be thou faithful unto death, and I will give thee a crown of life.', 'Revelation 2:10'],
      ['Wait on the LORD: be of good courage, and he shall strengthen thine heart: wait, I say, on the LORD.', 'Psalm 27:14'],
      ['Through God we shall do valiantly: for he it is that shall tread down our enemies.', 'Psalm 60:12'],
    ],
    intro: [
      'Carlos Davila presents…',
      'Wallachia. The Year of Our Lord 1462.',
      'Sultan Mehmed II, conqueror of Constantinople, has crossed the Danube with the greatest army these lands have ever seen.',
      'Against him stands a single man: Vlad III Drăculea, Voivode of Wallachia, son of the Dragon, defender of the Orthodox faith.',
      'Defend your castle. Defend the roads. Defend your people and your Cross.',
    ],
    ending: [
      "On the night of June 17, 1462, the Voivode and his men fell upon the Sultan's camp like a storm of iron and fire.",
      'Wounded and humiliated, Mehmed II, conqueror of Constantinople, fled his own pavilion into the darkness.',
      'At dawn, the Ottoman army began its retreat toward the Danube. The Night Attack at Târgoviște would be remembered for centuries.',
      'As long as one Wallachian still stands, the Cross will rise over Wallachia.',
    ],
  };

  G.T = {
    roomName: (id) => (G.lang === 'en' ? EN.rooms[id] : G.ROOMS[id].name),
    dialog: (key) => (G.lang === 'en' ? EN.dialog[key] : G.DIALOG[key]),
    item: (kind) => (G.lang === 'en' ? EN.items[kind] : G.ITEMS[kind]),
    verses: () => (G.lang === 'en' ? EN.verses : G.VERSES),
    bossLine: (type) => (G.lang === 'en' ? EN.bossLines[type] : G.BOSS_LINES[type]),
    bossName: (e) => (G.lang === 'en' ? EN.bossNames[e.type] : e.bossName),
    bossFall: (type, es) => (G.lang === 'en' ? EN.bossFall[type] : es),
    npcName: (n) => (G.lang === 'en' ? EN.names[n] || n : n),
    intro: (es) => (G.lang === 'en' ? EN.intro : es),
    ending: (es) => (G.lang === 'en' ? EN.ending : es),
  };
})();
