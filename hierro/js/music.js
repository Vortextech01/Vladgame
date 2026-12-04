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
  const HIDE = 'position:fixed;left:0;bottom:0;width:200px;height:200px;opacity:0.01;pointer-events:none;z-index:-1;overflow:hidden';
  const SHOW = 'position:fixed;right:16px;bottom:16px;width:220px;height:220px;opacity:1;pointer-events:auto;z-index:50;overflow:hidden;border:4px solid #fff;outline:4px solid #0b0b0d;transform:rotate(-2deg);box-shadow:8px 8px 0 #e3001b;background:#000';
  const activated = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;
  // aviso con el nombre de la canción (estilo Persona 5)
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

  const useYT = () => H.settings.musicSrc !== 'synth' && !Y.failed;
  const kindOf = (name) => (name === 'title' || name === 'demon' ? 'menu' : name === 'win' || name === 'lose' ? null : 'battle');

  function fail() {
    if (Y.failed) return;
    Y.failed = true;
    try { Y.player && Y.player.stopVideo(); } catch (e) {}
    if (Y.box) { Y.box.style.cssText = HIDE; Y.shown = false; }
    if (Y.lastName) { Au.curSong = null; synthMusic.call(Au, Y.lastName); }
  }

  function load() {
    if (Y.loading || Y.ready) return;
    Y.loading = true;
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
    el.src = 'https://www.youtube.com/embed/' + MENU + '?enablejsapi=1&controls=1&disablekb=1&playsinline=1&rel=0&modestbranding=1' + (org ? '&origin=' + encodeURIComponent(org) : '');
    box.appendChild(el);
    document.body.appendChild(box);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (prev) try { prev(); } catch (e) {}
      try {
        Y.player = new YT.Player('ytm-player', {
          events: {
            onReady() { Y.ready = true; try { Y.player.setVolume(VOL); } catch (e) {} apply(); if (Y.pendingKind) { const k = Y.pendingKind; Y.pendingKind = null; play(k, true); } },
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
    setTimeout(() => { if (!Y.ready) fail(); }, 15000);
  }

  function onState(e) {
    const P = Y.player;
    if (e.data === 1) {
      Y.errors = 0;
      if (activated()) { try { P.unMute(); P.setVolume(VOL); } catch (er) {} }
      const vd = (P.getVideoData && P.getVideoData()) || {};
      const id = vd.video_id;
      if (id && id !== Y.shownId && !(Y.mode === 'battle' && id === MENU)) { Y.shownId = id; showToast('♪ ' + (vd.title || 'HYPER')); }
      if (Y.shown) { Y.shown = false; Y.box.style.cssText = HIDE; }
      const pl = P.getPlaylist && P.getPlaylist();
      void id;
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
    try {
      const P = Y.player;
      P.unMute(); P.setVolume(VOL);
      const st = P.getPlayerState();
      if (st !== 1 && st !== 3) P.playVideo();
    } catch (e) {}
  }
  function apply() {
    if (!Y.ready) return;
    try {
      if (!H.settings.music || !useYT()) Y.player.pauseVideo();
      else if (Y.needLoad && Y.mode) play(Y.mode, true);
      else kick();
    } catch (e) {}
  }

  // vigilante: si tras interactuar no suena (bloqueado o silenciado), reintenta y, si no,
  // muestra el reproductor para que baste un clic en él
  setInterval(() => {
    if (!Y.ready || !Y.mode || !H.settings.music || !useYT() || !activated() || document.hidden) { Y.stuck = 0; return; }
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
    if (Y.stuck === 40) { Y.box.style.cssText = HIDE; Y.shown = false; hideToast(); fail(); }
  }, 1000);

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
    if (src === 'synth') { try { Y.player && Y.player.pauseVideo(); } catch (e) {} Y.mode = null; if (Y.box) { Y.box.style.cssText = HIDE; Y.shown = false; } hideToast(); }
    else { Y.failed = false; synthStop.call(this); }
    this.curSong = null;
    if (Y.lastName) this.music(Y.lastName);
  };
  Au.musicLabel = () => (H.settings.musicSrc === 'synth' ? H.L('Sintetizada', 'Synth') : Y.failed ? H.L('Playlist (no cargó: suena la sintetizada)', 'Playlist (failed: synth)') : !Y.ready ? H.L('Playlist HYPER (cargando…)', 'Playlist HYPER (loading…)') : 'Playlist HYPER');
})();
