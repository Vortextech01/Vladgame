// Super Bible Bros — música de la playlist de YouTube («HYPER»).
// Menús: «temponaut» en bucle. Combates: canción al azar de la playlist.
// Si YouTube no carga (sin red, bloqueado o video no insertable), vuelve a la música sintetizada.
(function () {
  'use strict';
  const LIST = 'PLUs7ngiLtFAA';
  const MENU = 'Z_REYButdaY'; // temponaut
  const Au = H.Audio;
  const synthMusic = Au.music, synthStop = Au.stopMusic, synthUnlock = Au.unlock, synthApply = Au.applySettings;
  const Y = (H.YTM = { player: null, ready: false, failed: false, loading: false, mode: null, lastName: null, errors: 0, n: 7, pendingKind: null });
  const VOL = 55;

  const useYT = () => H.settings.musicSrc !== 'synth' && !Y.failed;
  const kindOf = (name) => (name === 'title' || name === 'demon' ? 'menu' : name === 'win' || name === 'lose' ? null : 'battle');

  function fail() {
    if (Y.failed) return;
    Y.failed = true;
    try { Y.player && Y.player.stopVideo(); } catch (e) {}
    if (Y.lastName) { Au.curSong = null; synthMusic.call(Au, Y.lastName); }
  }

  function load() {
    if (Y.loading || Y.ready) return;
    Y.loading = true;
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:0;bottom:0;width:200px;height:200px;opacity:0.01;pointer-events:none;z-index:-1;overflow:hidden';
    const el = document.createElement('div');
    el.id = 'ytm-player';
    box.appendChild(el);
    document.body.appendChild(box);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (prev) try { prev(); } catch (e) {}
      try {
        Y.player = new YT.Player('ytm-player', {
          width: 200, height: 200,
          playerVars: { autoplay: 0, controls: 0, disablekb: 1, playsinline: 1, rel: 0, origin: location.origin && location.origin !== 'null' ? location.origin : undefined },
          events: {
            onReady() { Y.ready = true; Y.player.setVolume(VOL); apply(); if (Y.pendingKind) { const k = Y.pendingKind; Y.pendingKind = null; play(k, true); } },
            onStateChange: onState,
            onError: onError,
          },
        });
      } catch (e) { fail(); }
    };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = fail;
    document.head.appendChild(s);
    setTimeout(() => { if (!Y.ready) fail(); }, 9000);
  }

  function onState(e) {
    const P = Y.player;
    if (e.data === 1) {
      Y.errors = 0;
      const id = P.getVideoData && P.getVideoData().video_id;
      const pl = P.getPlaylist && P.getPlaylist();
      if (pl && pl.length) Y.n = pl.length;
      // en combate nunca suena la canción del menú
      if (Y.mode === 'battle' && id === MENU) P.nextVideo();
    } else if (e.data === 0) {
      if (Y.mode === 'menu') { P.seekTo(0, true); P.playVideo(); }
    }
  }
  function onError() {
    Y.errors++;
    if (Y.errors > 4 || Y.mode === 'menu') { fail(); return; }
    try { Y.player.nextVideo(); } catch (e) { fail(); }
  }

  function play(kind, force) {
    if (!Y.ready) { Y.pendingKind = kind; load(); return; }
    const P = Y.player;
    if (!force && kind === 'menu' && Y.mode === 'menu') { kick(); return; }
    Y.mode = kind;
    Y.errors = 0;
    if (!H.settings.music) { Y.needLoad = true; return; }
    Y.needLoad = false;
    if (kind === 'menu') P.loadVideoById(MENU);
    else {
      let i = Math.floor(Math.random() * Y.n);
      P.loadPlaylist({ list: LIST, listType: 'playlist', index: i });
      setTimeout(() => { try { P.setLoop(true); P.setShuffle(true); } catch (e) {} }, 1200);
    }
  }
  // tras la primera tecla/clic el navegador ya deja sonar el video
  function kick() {
    if (!Y.ready || !H.settings.music || !useYT() || !Y.mode) return;
    try { const st = Y.player.getPlayerState(); if (st !== 1 && st !== 3) Y.player.playVideo(); } catch (e) {}
  }
  function apply() {
    if (!Y.ready) return;
    try {
      if (!H.settings.music || !useYT()) Y.player.pauseVideo();
      else if (Y.needLoad && Y.mode) play(Y.mode, true);
      else kick();
    } catch (e) {}
  }

  Au.music = function (name) {
    Y.lastName = name;
    if (!useYT()) return synthMusic.call(this, name);
    const k = kindOf(name);
    synthStop.call(this);
    if (!k) return;
    play(k);
  };
  Au.unlock = function () { synthUnlock.call(this); kick(); };
  Au.applySettings = function () { synthApply.call(this); apply(); };
  // cambiar de fuente (YouTube / sintetizada) desde Opciones
  Au.setMusicSrc = function (src) {
    H.settings.musicSrc = src;
    if (src === 'synth') { try { Y.player && Y.player.pauseVideo(); } catch (e) {} Y.mode = null; }
    else { Y.failed = false; synthStop.call(this); }
    this.curSong = null;
    if (Y.lastName) this.music(Y.lastName);
  };
  Au.musicLabel = () => (H.settings.musicSrc === 'synth' ? H.L('Sintetizada', 'Synth') : Y.failed ? H.L('Playlist (sin conexión)', 'Playlist (offline)') : 'Playlist HYPER');
})();
