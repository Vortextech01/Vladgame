/* TEMPORAL — botón de prueba para saltar hasta antes del jefe de la Vanagloria.
   Para quitarlo: borra este archivo y su <script> en el HTML. */
'use strict';
(function () {
  const G = window.G, AR = G.Arcade, Gm = G.Game;
  const L = (es, en) => G.L(es, en);
  const origOpts = Gm.titleOpts;
  Gm.titleOpts = function () {
    const o = origOpts.call(this);
    o.splice(1, 0, { id: 'skipvana', label: L('[Prueba] Saltar a la Vanagloria', '[Test] Skip to Vainglory') });
    return o;
  };
  const origUT = Gm.updateTitle;
  Gm.updateTitle = function (dt) {
    const o = this.titleOpts()[this.menuIdx];
    if (o && G.Input.ok() && this.titleT > 0.3) {
      if (o.id === 'skipvana') {
        G.Audio.unlock(); G.Audio.sfx('select'); G.Input.clear();
        this.skipVana = true;
        this.state = 'charsel'; this.csIdx = this.run ? this.run.ci : 0;
        return;
      }
      if (o.id === 'go') this.skipVana = false;
    }
    return origUT.call(this, dt);
  };
  // mientras sigas en la prueba, al morir vuelves a empezar desde aquí
  const origStart = Gm.startRun;
  Gm.startRun = function (ci) {
    origStart.call(this, ci);
    if (!this.skipVana) return;
    const i = AR.PASSIONS.findIndex((P_) => P_.id === 'vanagloria');
    for (let k = 0; k < i; k++) this.run.inv.push(AR.PASSIONS[k].virtue);
    this.run.skip = true;
    this.loadRoom('r' + i + 'b', '1');
    this.lorePending = null; this.card = null;
    const p = this.player;
    p.x = this.shrine ? this.shrine.x - 70 : (this.room.endX2 || 200) - 120;
    p.y = AR.FB * 16; p.lastSafe = { x: p.x, y: p.y };
    this.updateCam(0, true);
    this.toast(L('Prueba: saltaste hasta antes de la Vanagloria.', 'Test: you skipped to just before Vainglory.'));
  };
})();
