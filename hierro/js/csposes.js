// Super Bible Bros — poses de las tarjetas de selección: cada santo con una pose propia
// (como los retratos de los juegos de pelea), en lugar de todos de pie igual.
// Ángulos desde "hacia abajo" (+ = hacia delante, 180 = arriba). Ángulo del arma = fa1 + fa2 + w.
(function () {
  'use strict';
  const P = H.pose;
  const A = (name, ph, o) => {
    const k = (H.ANIM[name] || []).find((e) => e[0] === ph);
    return Object.assign({}, k ? k[1] : H.BASE, o || {});
  };
  // arma apuntando a un ángulo absoluto
  const W = (o, ang) => Object.assign(o, { w: ang - o.fa1 - o.fa2 });
  const STRIDE = { fl1: 34, fl2: -18, bl1: -30, bl2: -16 };
  const WIDE = { fl1: 30, fl2: -6, bl1: -28, bl2: -6 };
  const D = {
    // arcángeles y guerreros
    miguel: W(P(Object.assign({ t: 8, h: 2, fa1: 72, fa2: 18, ba1: 120, ba2: 30 }, WIDE)), 104),
    gabriel: W(P({ t: -4, h: -8, fa1: 135, fa2: 15, ba1: 30, ba2: 80, fl1: 18, fl2: -10, bl1: -14, bl2: -8 }), 170),
    rafael: W(P(Object.assign({ t: 10, h: 4, fa1: 60, fa2: 40, ba1: -30, ba2: 50 }, STRIDE)), 175),
    jorge: W(A('thrust', 1, { t: 16 }), 92),
    constantino: W(P({ t: -6, h: -10, fa1: 168, fa2: 4, ba1: 40, ba2: 70, fl1: 20, fl2: -6, bl1: -18, bl2: -6 }), 178),
    balduino: W(P({ t: 2, h: 4, fa1: 50, fa2: 70, ba1: 60, ba2: 60, fl1: 16, fl2: -6, bl1: -14, bl2: -6 }), 178),
    vlad: W(P({ t: 14, h: 8, fa1: 96, fa2: 0, ba1: -40, ba2: 100, fl1: 32, fl2: -24, bl1: -30, bl2: -14 }), 100),
    esteban: W(A('dashAtk', 1, { t: 26, x: 0 }), 70),
    nevski: W(P(Object.assign({ t: -10, h: -14, fa1: 178, fa2: 0, ba1: 30, ba2: 70 }, WIDE)), 182),
    peresvet: W(P(Object.assign({ t: 22, h: 6, fa1: 80, fa2: 10, ba1: 60, ba2: 40 }, STRIDE)), 85),
    templario: W(A('counter', 1, { t: 6, fl1: 26, fl2: -12, bl1: -24, bl2: -10 }), 150),
    // apóstoles y evangelistas
    pedro: W(P({ t: -4, h: -8, fa1: 150, fa2: 20, ba1: -20, ba2: 40, fl1: 22, fl2: -8, bl1: -18, bl2: -8 }), 175),
    andres: W(P({ t: 12, h: 4, fa1: 120, fa2: 60, ba1: 50, ba2: 80, fl1: 28, fl2: -20, bl1: -24, bl2: -12 }), 210),
    santiago: A('uppercut', 1, { t: -12, h: -10, ba1: -40, ba2: 60 }),
    mateo: W(A('point', 1, { t: 4, h: -4, ba1: 60, ba2: 70 }), 110),
    felipe: A('cast', 1, Object.assign({ t: 14, ba1: -50, ba2: 40 }, WIDE)),
    bartolome: P({ y: -2.5, t: -8, h: -6, fa1: 40, fa2: 90, ba1: 172, ba2: 0, fl1: 80, fl2: -115, bl1: -14, bl2: -20 }),
    tadeo: W(P({ t: 10, h: 4, fa1: 20, fa2: 40, ba1: 84, ba2: 20, fl1: 40, fl2: -34, bl1: -30, bl2: -16 }), 120),
    matias: W(P({ t: 2, h: -2, fa1: 40, fa2: 120, ba1: 20, ba2: 60, fl1: 20, fl2: -8, bl1: -16, bl2: -8 }), 225),
    santiagojusto: P({ t: 10, h: 8, fa1: 60, fa2: 105, ba1: 36, ba2: 115, fl1: 32, fl2: -18, bl1: -28, bl2: -14 }),
    pablo: W(P({ t: -2, h: -6, fa1: 140, fa2: 10, ba1: 50, ba2: 70, fl1: 24, fl2: -10, bl1: -20, bl2: -8 }), 30),
    juan: W(P({ t: 6, h: -6, fa1: 110, fa2: 0, ba1: 60, ba2: 30, fl1: 22, fl2: -10, bl1: -18, bl2: -8 }), 175),
    marcos: W(P({ y: 1.6, t: 32, h: -18, fa1: -26, fa2: 70, ba1: 120, ba2: 40, fl1: 72, fl2: -100, bl1: -24, bl2: -60 }), 60),
    lucas: W(A('swingF', 1, { t: 12, x: 0, ba1: -50, ba2: 60 }), 110),
    nicolas: A('slap', 0, { t: -6, h: -4, fl1: 24, fl2: -10, bl1: -20, bl2: -8 }),
    basilio: W(A('raise', 1, { ba1: 120, ba2: 20, t: -6, h: -12 }), 175),
    david: W(P(Object.assign({ t: -10, h: -6, fa1: 200, fa2: 30, ba1: 80, ba2: 20 }, WIDE)), 250),
    salomon: P({ t: -4, h: -8, fa1: 62, fa2: 108, ba1: 56, ba2: 114, fl1: 16, fl2: -6, bl1: -14, bl2: -6 }),
    melquisedec: W(P({ t: -4, h: -10, fa1: 125, fa2: 30, ba1: 115, ba2: 35, fl1: 18, fl2: -8, bl1: -16, bl2: -8 }), 170),
    jonas: P({ y: -2, t: -4, h: -6, fa1: 110, fa2: -30, ba1: 160, ba2: 20, fl1: 60, fl2: -120, bl1: -40, bl2: -80 }),
    moises: W(P({ t: -6, h: -10, fa1: 118, fa2: 26, ba1: 150, ba2: 20, fl1: 22, fl2: -8, bl1: -18, bl2: -8 }), 175),
    elias: W(P({ t: 8, h: -4, fa1: 120, fa2: 0, ba1: -60, ba2: 20, fl1: 30, fl2: -16, bl1: -26, bl2: -12 }), 160),
    sanson: P({ t: 0, h: -6, fa1: 95, fa2: 85, ba1: -95, ba2: -85, fl1: 24, fl2: -4, bl1: -22, bl2: -4 }),
    ilya: W(P({ t: 22, h: 6, fa1: 70, fa2: 30, ba1: 60, ba2: 30, fl1: 42, fl2: -40, bl1: -30, bl2: -16 }), 120),
    sergio: W(P({ t: 6, h: 10, fa1: 40, fa2: 60, ba1: 45, ba2: 100, fl1: 14, fl2: -6, bl1: -12, bl2: -6 }), 175),
    espiridon: W(A('cast', 1, { t: 10, ba1: 160, ba2: 10, h: -6 }), 80),
    crisostomo: W(A('point', 1, { fa1: 125, t: -4, h: -10, ba1: 40, ba2: 80 }), 150),
    simon: W(A('dashAtk', 1, { t: 30, x: 0 }), 85),
    teologo: W(P({ t: -4, h: -8, fa1: 130, fa2: 30, ba1: 20, ba2: 70, fl1: 20, fl2: -8, bl1: -16, bl2: -8 }), 150),
    tomas: W(P({ t: 4, h: -2, fa1: 150, fa2: 60, ba1: 30, ba2: 50, fl1: 22, fl2: -10, bl1: -20, bl2: -8 }), 250),
    // demonios
    diablillo: P({ y: -1, t: 30, h: -10, fa1: 120, fa2: 30, ba1: 100, ba2: 40, fl1: 60, fl2: -100, bl1: -30, bl2: -70 }),
    bruto: P({ t: 26, h: 14, fa1: 70, fa2: 20, ba1: 60, ba2: 20, fl1: 40, fl2: -30, bl1: -30, bl2: -14 }),
    espectro: P({ t: -10, h: -10, fa1: 160, fa2: 30, ba1: 150, ba2: 30, fl1: 10, fl2: -30, bl1: -10, bl2: -40 }),
  };
  // que ningún brazo delantero tape la cara: si sube de más, se inclina hacia delante y se dobla el codo
  for (const k in D) {
    const o = D[k];
    if (o.fa1 > 140) { const wa = o.fa1 + o.fa2 + o.w, fore = o.fa1 + o.fa2; o.fa1 = 116; o.fa2 = Math.max(10, fore - 116); o.w = wa - o.fa1 - o.fa2; }
  }
  // algunos miran hacia la izquierda, para variar
  for (const k of ['rafael', 'balduino', 'mateo', 'juan', 'basilio', 'salomon', 'sergio', 'teologo', 'moises', 'melquisedec', 'crisostomo', 'gabriel']) D[k]._F = -1;
  for (const k in D) D[k]._k = 'cs_' + k;
  H.CS_POSES = D;
  H.csPose = (id) => D[id] || null;
})();
