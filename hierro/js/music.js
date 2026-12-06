// Super Bible Bros — música de la playlist «HYPER» de YouTube, canción por canción.
// Menús: temponaut (si su dueño no deja insertarla fuera de YouTube, la siguiente de MENU_ORDER).
// Combates: una canción al azar; al terminar, otra. Las que den error se saltan y se recuerdan.
// Canción propia del menú: un archivo de audio elegido en Opciones, guardado sólo en este navegador.
// Si YouTube no carga, vuelve a la música sintetizada.
(function () {
  'use strict';
  const LIST = 'PLUs7ngiLtFAA';
  const IDS = {
    Z_REYButdaY: 'temponaut',
    zDyUgX46DWY: 'ENERGIZE',
    tuxwCEhiRSI: "IT'SALLMINE",
    Q5tLkIeGxHo: 'Miniskirt',
    '-pj24dQYGRc': 'STREETPOP',
    'JF-enLzZiqs': 'tore up',
    J5jX0ftQpiw: 'GALACTIC BOOGIE',
    '3agNqrXyGzU': 'Whiplash',
    '9sgYDggn49A': 'Leaving You',
    '0WHWBjjJbz0': 'DASSHIT',
    CGflfTFwv_M: 'Twilight Labyrinth',
    LcTV5ceBb_I: 'STREETPOP (RedDash)',
    dBYpFODTRFM: 'Somewhere We Can Play',
    V2qwwEj2HhU: 'whatdoyousee',
    rh2UCCUMeAU: 'iluvslapbass',
    QUXsgrAJxYM: "LET'SROCKET!!",
    V6xWVe8gF20: 'Frizk Fundamentals!',
  };
  const ALL = Object.keys(IDS);
  const MENU_ORDER = ['Z_REYButdaY', 'CGflfTFwv_M', 'tuxwCEhiRSI'];
  // canciones que encajan con cada escenario (la clave es el nombre de su música)
  const BY = (...names) => names.map((n) => ALL.find((id) => IDS[id] === n)).filter(Boolean);
  const MAP = {
    juicio: BY('ENERGIZE', "LET'SROCKET!!", 'DASSHIT'),
    constantinopla: BY("IT'SALLMINE", 'GALACTIC BOOGIE', 'Whiplash'),
    roma: BY('Whiplash', 'DASSHIT', 'STREETPOP (RedDash)'),
    galilea: BY('Somewhere We Can Play', 'Leaving You', 'iluvslapbass'),
    catacumbas: BY('whatdoyousee', 'STREETPOP', 'tore up'),
    monasterio: BY('Leaving You', 'Miniskirt', 'Somewhere We Can Play'),
    celestial: BY('Somewhere We Can Play', 'Frizk Fundamentals!', 'GALACTIC BOOGIE'),
    poenari: BY('DASSHIT', "IT'SALLMINE", 'whatdoyousee'),
    sofia: BY('GALACTIC BOOGIE', 'iluvslapbass', 'Miniskirt'),
    guerra: BY('tore up', 'ENERGIZE', "LET'SROCKET!!"),
    kosovo: BY('Whiplash', "LET'SROCKET!!", 'STREETPOP'),
    athos2: BY('Miniskirt', 'Somewhere We Can Play', 'Frizk Fundamentals!'),
    valaam: BY('Somewhere We Can Play', 'Leaving You', 'whatdoyousee'),
    smederevo: BY('Whiplash', "IT'SALLMINE", 'DASSHIT'),
    meteora: BY('Twilight Labyrinth', 'GALACTIC BOOGIE', 'Frizk Fundamentals!'),
    naufragio: BY('tore up', 'STREETPOP (RedDash)', 'iluvslapbass'),
  };
  H.YT_MAP = MAP;
  const Au = H.Audio;
  const synthMusic = Au.music, synthStop = Au.stopMusic, synthUnlock = Au.unlock, synthApply = Au.applySettings;
  const Y = (H.YTM = { player: null, ready: false, failed: false, loading: false, mode: null, lastName: null, errors: 0, cur: null, reason: '' });
  const VOL = 60;
  const HIDE = 'position:fixed;left:0;bottom:0;width:200px;height:200px;opacity:0.01;pointer-events:none;z-index:-1;overflow:hidden';
  const SHOW = 'position:fixed;right:16px;bottom:16px;width:220px;height:220px;opacity:1;pointer-events:auto;z-index:50;overflow:hidden;border:4px solid #fff;outline:4px solid #0b0b0d;transform:rotate(-2deg);box-shadow:8px 8px 0 #e3001b;background:#000';
  const activated = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;

  // canciones que YouTube no deja insertar (error 101/150) o que no existen: se recuerdan
  let bad = new Set();
  try { bad = new Set(JSON.parse(localStorage.getItem('sbb_yt_bad') || '[]')); } catch (e) {}
  const saveBad = () => { try { localStorage.setItem('sbb_yt_bad', JSON.stringify([...bad])); } catch (e) {} };
  // canciones que ya no están en la playlist (se detecta al cargar): no se tocan
  const gone = new Set();
  const out = (id) => bad.has(id) || gone.has(id);
  const menuId = () => MENU_ORDER.find((id) => !out(id)) || ALL.find((id) => !out(id));
  const recent = [];
  // modo aleatorio: baraja sin repetir hasta que suenen todas (se recuerda entre sesiones)
  const ld = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } };
  let played = ld('sbb_song_played', []), last = ld('sbb_song_last', null);
  function nextShuffled(m) {
    const avail = ALL.filter((id) => !out(id) && id !== m);
    if (!avail.length) return null;
    let rem = avail.filter((id) => !played.includes(id));
    if (!rem.length) { played = []; rem = avail.filter((id) => id !== last); if (!rem.length) rem = avail; }
    const id = rem[Math.floor(Math.random() * rem.length)];
    played.push(id); last = id;
    try { localStorage.setItem('sbb_song_played', JSON.stringify(played)); localStorage.setItem('sbb_song_last', JSON.stringify(last)); } catch (e) {}
    return id;
  }
  function battleId() {
    const m = menuId(), sel = H.settings.song || 'random';
    if (sel !== 'map' && sel !== 'random' && IDS[sel] && !out(sel)) return sel;
    if (sel !== 'map') return nextShuffled(m);
    const fresh = (ids) => { const ok = ids.filter((id) => !out(id) && id !== m); const nr = ok.filter((id) => !recent.includes(id)); return nr.length ? nr : ok; };
    let pool = fresh(MAP[Y.lastName] || []);
    // del mapa, pero a veces (o si ya sonaron todas) una cualquiera
    if (!pool.length || Math.random() < 0.25) pool = fresh(ALL);
    if (!pool.length) pool = ALL.filter((id) => !out(id));
    const id = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
    if (id) { recent.push(id); if (recent.length > 4) recent.shift(); }
    return id;
  }
  Au.nextBattleSong = battleId;
  Au.songOptions = () => ['random', 'map'].concat(ALL.filter((id) => !out(id) && !MENU_ORDER.slice(0, 1).includes(id)));
  Au.songLabel = (v) => (v === 'map' ? H.L('Del escenario', 'Per stage') : v === 'random' || !v ? H.L('Al azar', 'Shuffle') : IDS[v] || v);

  const useYT = () => H.settings.musicSrc !== 'synth' && !Y.failed;
  const kindOf = (name) => (name === 'title' || name === 'demon' ? 'menu' : name === 'win' || name === 'lose' ? null : 'battle');

  // ---------- aviso con el nombre de la canción (estilo Persona 5) ----------
  let toast = null;
  function showToast(text, sticky) {
    if (!toast) {
      toast = document.createElement('div');
      toast.style.cssText = 'position:fixed;left:18px;top:18px;z-index:60;padding:8px 18px 8px 14px;background:#0b0b0d;color:#fff;font:20px Anton, Impact, sans-serif;letter-spacing:.5px;transform:rotate(-3deg) skewX(-10deg);box-shadow:6px 6px 0 #e3001b;border:3px solid #fff;pointer-events:none;transition:opacity .4s;max-width:60vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.style.opacity = '1';
    clearTimeout(toast._t);
    if (!sticky) toast._t = setTimeout(() => { toast.style.opacity = '0'; }, 4500);
  }
  function hideToast() { if (toast) toast.style.opacity = '0'; }

  // ---------- canción propia del menú (IndexedDB, sólo en este navegador) ----------
  const C = (Y.custom = { url: null, name: null, aud: null });
  function idb(fn) {
    try {
      const rq = indexedDB.open('sbb_music', 1);
      rq.onupgradeneeded = () => rq.result.createObjectStore('files');
      rq.onsuccess = () => { try { fn(rq.result); } catch (e) {} };
    } catch (e) {}
  }
  function setCustom(blob, name) {
    if (C.url) URL.revokeObjectURL(C.url);
    C.url = blob ? URL.createObjectURL(blob) : null;
    C.name = blob ? name : null;
    if (!C.aud) { C.aud = new Audio(); C.aud.loop = true; }
    C.aud.pause();
    if (C.url) C.aud.src = C.url; else C.aud.removeAttribute('src');
    C.aud.volume = 0.7;
  }
  idb((db) => {
    const rq = db.transaction('files').objectStore('files').get('menu');
    rq.onsuccess = () => { const v = rq.result; if (v && v.blob) { setCustom(v.blob, v.name); if (Y.mode === 'menu') play('menu', true); } };
  });
  const customOn = () => !!C.url && H.settings.music && H.settings.musicSrc !== 'synth';
  function playCustom() {
    try { Y.player && Y.ready && Y.player.pauseVideo(); } catch (e) {}
    synthStop.call(Au);
    const p = C.aud.play();
    if (p && p.catch) p.catch(() => {});
  }
  function stopCustom() { if (C.aud) C.aud.pause(); }
  Au.pickMenuFile = function () {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'audio/*';
    inp.onchange = () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      idb((db) => { db.transaction('files', 'readwrite').objectStore('files').put({ blob: f, name: f.name }, 'menu'); });
      setCustom(f, f.name);
      showToast('♪ ' + f.name.replace(/\.[^.]+$/, ''));
      if (Y.mode === 'menu' || kindOf(Y.lastName) === 'menu') { Y.mode = 'menu'; playCustom(); }
    };
    inp.click();
  };
  Au.clearMenuFile = function () {
    idb((db) => { db.transaction('files', 'readwrite').objectStore('files').delete('menu'); });
    setCustom(null);
    if (Y.mode === 'menu') play('menu', true);
  };
  Au.menuSongLabel = () => (C.name ? C.name.replace(/\.[^.]+$/, '') : IDS[menuId()] || '—');
  Au.hasMenuFile = () => !!C.url;

  // ---------- reproductor de YouTube ----------
  function fail(reason) {
    if (Y.failed) return;
    Y.failed = true;
    Y.reason = reason || Y.reason;
    try { Y.player && Y.player.stopVideo(); } catch (e) {}
    if (Y.box) { Y.box.style.cssText = HIDE; Y.shown = false; }
    if (Y.lastName && !(Y.mode === 'menu' && customOn())) { Au.curSong = null; synthMusic.call(Au, Y.lastName); }
  }

  function load() {
    if (Y.loading || Y.ready) return;
    Y.loading = true;
    if (Y.box) Y.box.remove();
    const box = document.createElement('div');
    box.style.cssText = HIDE;
    Y.box = box;
    // el iframe lo creamos nosotros para darle permiso explícito de reproducción automática
    const org = location.origin && location.origin !== 'null' ? location.origin : '';
    const el = document.createElement('iframe');
    el.id = 'ytm-player';
    el.width = '200'; el.height = '200';
    el.setAttribute('allow', 'autoplay; encrypted-media');
    el.setAttribute('frameborder', '0');
    el.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    el.style.cssText = 'width:100%;height:100%;border:0';
    el.src = 'https://www.youtube.com/embed/CGflfTFwv_M?enablejsapi=1&controls=1&disablekb=1&playsinline=1&rel=0' + (org ? '&origin=' + encodeURIComponent(org) : '');
    box.appendChild(el);
    document.body.appendChild(box);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (prev) try { prev(); } catch (e) {}
      try {
        Y.player = new YT.Player('ytm-player', {
          events: {
            onReady() {
              try { Y.player.setVolume(VOL); } catch (e) {}
              // descubre canciones nuevas de la playlist (las que se agreguen después)
              discover(() => {
                Y.ready = true;
                if (Y.pendingKind) { const k = Y.pendingKind; Y.pendingKind = null; play(k, true); } else apply();
              });
            },
            onStateChange: onState,
            onError: onError,
          },
        });
      } catch (e) { fail('api'); }
    };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => fail(H.L('no se pudo cargar YouTube', 'YouTube did not load'));
    document.head.appendChild(s);
    setTimeout(() => { if (!Y.ready) fail(H.L('YouTube no respondió', 'YouTube did not respond')); }, 15000);
  }

  function discover(done) {
    let n = 0, fin = false;
    const end = () => { if (!fin) { fin = true; done(); } };
    try { Y.player.cuePlaylist({ list: LIST, listType: 'playlist' }); } catch (e) { end(); return; }
    const iv = setInterval(() => {
      let pl = null;
      try { pl = Y.player.getPlaylist(); } catch (e) {}
      if ((pl && pl.length) || ++n > 12) {
        clearInterval(iv);
        // las que se quitaron de la playlist dejan de sonar
        if (pl && pl.length) for (const id of ALL) if (!pl.includes(id)) gone.add(id);
        for (const id of pl || []) {
          if (IDS[id]) continue;
          IDS[id] = '…'; ALL.push(id);
          fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id)).then((r) => r.json()).then((d) => { IDS[id] = (d.title || id).slice(0, 40); }).catch(() => { IDS[id] = id; });
        }
        end();
      }
    }, 200);
  }

  function onState(e) {
    const P = Y.player;
    if (e.data === 1) {
      Y.errors = 0; Y.skips = 0;
      if (activated()) { try { P.unMute(); P.setVolume(VOL); } catch (er) {} }
      const vd = (P.getVideoData && P.getVideoData()) || {};
      if (vd.video_id && vd.video_id !== Y.shownId) { Y.shownId = vd.video_id; showToast('♪ ' + (vd.title || IDS[vd.video_id] || 'HYPER')); }
      if (Y.shown) { Y.shown = false; Y.box.style.cssText = HIDE; hideToast(); }
    } else if (e.data === 0) {
      // fin de la canción: el menú repite la suya, el combate pasa a otra al azar
      if (Y.mode === 'menu') { P.seekTo(0, true); P.playVideo(); }
      else if (Y.mode === 'battle') play('battle', true);
    }
  }
  function onError(e) {
    const code = e && e.data;
    if (Y.cur && (code === 100 || code === 101 || code === 150 || code === 2)) { bad.add(Y.cur); saveBad(); }
    Y.errors++;
    if (Y.errors > ALL.length) { fail(H.L('YouTube no deja reproducir ninguna (error ', 'YouTube refused every song (error ') + code + ')'); return; }
    play(Y.mode || 'menu', true);
  }

  function play(kind, force) {
    if (kind === 'menu' && customOn()) { Y.mode = 'menu'; playCustom(); return; }
    stopCustom();
    if (!useYT()) { if (Y.lastName) { Au.curSong = null; synthMusic.call(Au, Y.lastName); } return; }
    if (!Y.ready) { Y.pendingKind = kind; load(); return; }
    const P = Y.player;
    if (!force && kind === 'menu' && Y.mode === 'menu') { kick(); return; }
    Y.mode = kind;
    if (!H.settings.music) { Y.needLoad = true; return; }
    Y.needLoad = false;
    const id = kind === 'menu' ? menuId() : battleId();
    if (!id) { fail(H.L('ninguna canción se puede insertar', 'no song can be embedded')); return; }
    Y.cur = id;
    try { P.loadVideoById(id); } catch (e) { fail('load'); }
  }
  // tras la primera tecla/clic el navegador ya deja sonar el video
  function kick() {
    if (!H.settings.music || H.settings.musicSrc === 'synth' || !Y.mode) return;
    if (Y.mode === 'menu' && customOn()) { if (C.aud.paused) playCustom(); return; }
    if (!Y.ready || Y.failed) return;
    try {
      const P = Y.player;
      P.unMute(); P.setVolume(VOL);
      const st = P.getPlayerState();
      if (st !== 1 && st !== 3) P.playVideo();
    } catch (e) {}
  }
  function apply() {
    if (!H.settings.music || H.settings.musicSrc === 'synth') { stopCustom(); try { Y.ready && Y.player.pauseVideo(); } catch (e) {} return; }
    if (Y.needLoad && Y.mode) play(Y.mode, true);
    else kick();
  }

  // vigilante: si tras interactuar no suena (bloqueado o silenciado), reintenta y, si no,
  // muestra el reproductor para que baste un clic en él
  setInterval(() => {
    if (!Y.ready || !Y.mode || !H.settings.music || !useYT() || !activated() || document.hidden || (Y.mode === 'menu' && customOn())) { Y.stuck = 0; return; }
    let st = -1, muted = false;
    try { st = Y.player.getPlayerState(); muted = Y.player.isMuted(); } catch (e) {}
    if (st === 1 && !muted) { Y.stuck = 0; return; }
    if (st === 3) return;
    Y.stuck = (Y.stuck || 0) + 1;
    if (Y.stuck % 2 === 0) kick();
    if (Y.stuck === 6 && !Y.shown) {
      Y.shown = true; Y.box.style.cssText = SHOW;
      showToast(H.L('♪ Clic en el reproductor para activar la música', '♪ Click the player to start the music'), true);
    }
    // 40 s sin sonar (anuncio larguísimo, video trabado…): pasa a otra canción en vez de rendirse.
    // Solo tras varias canciones seguidas sin éxito se usa la música sintetizada.
    if (Y.stuck >= 40) {
      Y.stuck = 0; Y.skips = (Y.skips || 0) + 1;
      if (Y.skips > 4) { hideToast(); fail(H.L('el navegador bloqueó el video', 'the browser blocked the video')); return; }
      const id = Y.mode === 'battle' ? battleId() : nextShuffled(Y.cur);
      if (!id) return;
      Y.cur = id;
      try { Y.player.loadVideoById(id); } catch (e) {}
    }
  }, 1000);

  Au.music = function (name) {
    Y.lastName = name;
    const k = kindOf(name);
    if (k === 'menu' && customOn()) { synthStop.call(this); this.curSong = null; play('menu'); return; }
    if (!useYT()) { stopCustom(); return synthMusic.call(this, name); }
    synthStop.call(this);
    this.curSong = null;
    if (!k) return;
    play(k);
  };
  Au.unlock = function () { synthUnlock.call(this); kick(); };
  Au.applySettings = function () { synthApply.call(this); apply(); };
  // cambiar de fuente (YouTube / sintetizada) desde Opciones
  Au.setMusicSrc = function (src) {
    H.settings.musicSrc = src;
    if (src === 'synth') { stopCustom(); try { Y.player && Y.ready && Y.player.pauseVideo(); } catch (e) {} Y.mode = null; if (Y.box) { Y.box.style.cssText = HIDE; Y.shown = false; } hideToast(); }
    else { Y.failed = false; Y.errors = 0; if (!Y.ready) Y.loading = false; synthStop.call(this); }
    this.curSong = null;
    if (Y.lastName) this.music(Y.lastName);
  };
  // volver a probar todas las canciones (por si el dueño cambió el permiso)
  Au.resetYT = function () { bad = new Set(); saveBad(); Y.failed = false; Y.errors = 0; if (!Y.ready) Y.loading = false; if (Y.lastName) this.music(Y.lastName); };
  Au.musicLabel = () => (H.settings.musicSrc === 'synth' ? H.L('Sintetizada', 'Synth') : Y.failed ? H.L('Sintetizada (YouTube: ', 'Synth (YouTube: ') + (Y.reason || '?') + ')' : !Y.ready ? H.L('Playlist HYPER (cargando…)', 'Playlist HYPER (loading…)') : 'Playlist HYPER');
})();
