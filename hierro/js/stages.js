// Hierro con Hierro — escenarios (geometría + fondos dibujados).
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  function srand(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  // Capa con parallax: p = 0 fija, 1 = mundo
  function layer(c, cam, p, zk, fn) {
    c.save();
    const SS = H.SS, z = cam.z * zk;
    c.setTransform(z * SS, 0, 0, z * SS, (H.W / 2 - cam.x * p * z) * SS, (H.HT / 2 - (cam.y * p) * z) * SS);
    fn(c);
    c.restore();
  }
  H.layer = layer;
  function sky(c, stops) {
    c.save();
    c.setTransform(H.SS, 0, 0, H.SS, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, H.HT);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
    c.fillStyle = g;
    c.fillRect(0, 0, H.W, H.HT);
    c.restore();
  }
  function ridge(c, x1, x2, base, amp, seed, color, step) {
    const r = srand(seed);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x1, base + 400);
    let y = base;
    for (let x = x1; x <= x2; x += step || 12) {
      y = base - amp * (0.4 + 0.6 * r()) - Math.sin(x * 0.01 + seed) * amp * 0.3;
      c.lineTo(x, y);
    }
    c.lineTo(x2, base + 400);
    c.closePath();
    c.fill();
  }
  function cloud(c, x, y, s, color) {
    c.fillStyle = color;
    c.beginPath();
    for (const [dx, dy, r] of [[0, 0, 6], [6, -2, 7], [13, 0, 5.5], [-6, 1, 4.5], [8, 3, 5]]) { c.moveTo(x + dx * s + r * s, y + dy * s); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); }
    c.fill();
  }
  function rockBlock(c, P, top, side, dark, t) {
    const x1 = P.x1, x2 = P.x2, d = P.depth;
    c.fillStyle = side;
    c.beginPath();
    c.moveTo(x1 - 1, 0);
    c.lineTo(x2 + 1, 0);
    c.lineTo(x2 - 6, d * 0.7);
    c.lineTo(x2 - 22, d * 1.25);
    c.lineTo((x1 + x2) / 2 + 10, d * 1.6);
    c.lineTo((x1 + x2) / 2 - 14, d * 1.45);
    c.lineTo(x1 + 20, d * 1.2);
    c.lineTo(x1 + 5, d * 0.65);
    c.closePath();
    c.fill();
    c.strokeStyle = dark; c.lineWidth = 0.8; c.stroke();
    const r = srand(7);
    c.strokeStyle = H.rgba('#000000', 0.18); c.lineWidth = 0.5;
    for (let i = 0; i < 18; i++) { const x = x1 + 8 + r() * (x2 - x1 - 16), y = 3 + r() * d; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5 * (r() - 0.5), y + 3 + r() * 3); c.stroke(); }
    c.fillStyle = top;
    c.fillRect(x1 - 1, -0.4, x2 - x1 + 2, 3.2);
    c.fillStyle = H.rgba('#ffffff', 0.15);
    c.fillRect(x1 - 1, -0.4, x2 - x1 + 2, 0.8);
  }
  function softPlat(c, P, wood, edge) {
    c.fillStyle = wood;
    c.fillRect(P.x1, P.y - 0.3, P.x2 - P.x1, 2);
    c.fillStyle = edge;
    c.fillRect(P.x1, P.y - 0.3, P.x2 - P.x1, 0.6);
    c.fillStyle = H.rgba('#000000', 0.25);
    c.fillRect(P.x1 + 1, P.y + 1.7, P.x2 - P.x1 - 2, 0.6);
  }

  const S = (H.STAGES = []);
  function def(o) {
    o.plats = [];
    const m = o.main;
    o.plats.push({ x1: m.x1, x2: m.x2, y: 0, depth: m.depth, soft: false, main: true });
    for (const p of o.soft || []) o.plats.push({ x1: p[0], x2: p[1], y: p[2], depth: 2, soft: true });
    o.ledges = [
      { x: m.x1, y: 0, side: -1, plat: o.plats[0], occ: null },
      { x: m.x2, y: 0, side: 1, plat: o.plats[0], occ: null },
    ];
    o.respawn = o.respawn || { x: 0, y: -62 };
    o.blast = o.blast || { l: m.x1 - 170, r: m.x2 + 170, t: -190, b: 130 };
    S.push(o);
    return o;
  }
  H.resetStage = function (st) { for (const L of st.ledges) L.occ = null; };

  // 1) Monte Sinaí (tres plataformas)
  def({
    id: 'sinai', name: ['Monte Sinaí', 'Mount Sinai'], music: 'sinai',
    main: { x1: -78, x2: 78, depth: 28 },
    soft: [[-56, -22, -27], [22, 56, -27], [-17, 17, -52]],
    spawns: [-48, 48, -18, 18],
    bg(c, cam, t) {
      sky(c, ['#1c1030', '#4a2346', '#b4524a', '#f0a25a']);
      layer(c, cam, 0.05, 0.4, (c) => {
        c.fillStyle = H.rgba('#fff5d8', 0.8);
        const r = srand(3);
        for (let i = 0; i < 60; i++) c.fillRect(-500 + r() * 1000, -400 + r() * 220, 0.8, 0.8);
      });
      layer(c, cam, 0.12, 0.5, (c) => ridge(c, -700, 700, 60, 60, 11, '#3a1d3a', 18));
      layer(c, cam, 0.22, 0.62, (c) => {
        // el monte con la nube y el fuego (Éxodo 19:18)
        c.fillStyle = '#2b1630';
        c.beginPath(); c.moveTo(-260, 140); c.lineTo(-60, -40); c.lineTo(-20, -70); c.lineTo(15, -48); c.lineTo(80, -10); c.lineTo(300, 140); c.closePath(); c.fill();
        const fl = 0.5 + 0.5 * Math.sin(t * 0.05);
        const g = c.createRadialGradient(-15, -80, 2, -15, -80, 60);
        g.addColorStop(0, H.rgba('#ffd27a', 0.55 + fl * 0.2));
        g.addColorStop(1, 'rgba(255,140,60,0)');
        c.fillStyle = g; c.beginPath(); c.arc(-15, -80, 60, 0, TAU); c.fill();
        for (let i = 0; i < 5; i++) cloud(c, -70 + i * 26 + Math.sin(t * 0.01 + i) * 6, -95 - (i % 2) * 8, 1.4, H.rgba('#2a1a2e', 0.85));
        if ((t % 360) < 6) { c.strokeStyle = '#fff6c8'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-10, -100); c.lineTo(-18, -80); c.lineTo(-8, -72); c.lineTo(-16, -52); c.stroke(); }
      });
      layer(c, cam, 0.45, 0.8, (c) => ridge(c, -600, 600, 120, 40, 5, '#1f1226', 14));
    },
    draw(c, t) {
      rockBlock(c, this.plats[0], '#c9a37a', '#6d4a3a', '#2b1a1a', t);
      for (const P of this.plats) if (P.soft) {
        softPlat(c, P, '#8a6a52', '#d9b58c');
        // lámparas
        for (const x of [P.x1 + 2, P.x2 - 2]) { c.fillStyle = H.rgba('#ffcf70', 0.35 + 0.15 * Math.sin(t * 0.1 + x)); c.beginPath(); c.arc(x, P.y - 1.5, 2.2, 0, TAU); c.fill(); c.fillStyle = '#ffe2a0'; c.fillRect(x - 0.4, P.y - 2, 0.8, 1.6); }
      }
      // las tablas de piedra al fondo del escenario
      c.fillStyle = '#9a9086';
      for (const dx of [-4.5, 0.5]) { c.beginPath(); c.moveTo(dx, 0); c.lineTo(dx, -6); c.arc(dx + 2, -6, 2, Math.PI, 0); c.lineTo(dx + 4, 0); c.fill(); }
    },
  });

  // 2) Mar Rojo (plano)
  def({
    id: 'mar', name: ['Mar Rojo', 'Red Sea'], music: 'mar',
    main: { x1: -95, x2: 95, depth: 26 },
    spawns: [-55, 55, -20, 20],
    blast: { l: -265, r: 265, t: -190, b: 130 },
    bg(c, cam, t) {
      sky(c, ['#0f2540', '#2a5d84', '#82b9c8', '#e8d9a8']);
      layer(c, cam, 0.08, 0.45, (c) => {
        // columna de fuego en el horizonte (Éxodo 14:24)
        const g = c.createLinearGradient(0, -260, 0, 80);
        g.addColorStop(0, 'rgba(255,120,40,0)'); g.addColorStop(0.5, 'rgba(255,150,60,.55)'); g.addColorStop(1, 'rgba(255,200,120,.2)');
        c.fillStyle = g; c.fillRect(-12 + Math.sin(t * 0.03) * 2, -260, 24, 340);
        ridge(c, -800, 800, 80, 22, 9, '#6a7e86', 24);
      });
      layer(c, cam, 0.3, 0.7, (c) => {
        // las murallas de agua
        for (const side of [-1, 1]) {
          const x0 = side * 150;
          const g = c.createLinearGradient(x0, 0, x0 + side * 200, 0);
          g.addColorStop(0, '#1b6f9e'); g.addColorStop(0.15, '#0f4f7c'); g.addColorStop(1, '#082c4a');
          c.fillStyle = g;
          c.beginPath();
          c.moveTo(x0, 150);
          for (let y = 150; y >= -220; y -= 10) c.lineTo(x0 + side * (Math.sin(y * 0.05 + t * 0.04) * 4), y);
          c.lineTo(x0 + side * 600, -220); c.lineTo(x0 + side * 600, 150); c.closePath(); c.fill();
          c.strokeStyle = H.rgba('#d8f4ff', 0.6); c.lineWidth = 1.5;
          c.beginPath();
          for (let y = 150; y >= -220; y -= 10) c.lineTo(x0 + side * (Math.sin(y * 0.05 + t * 0.04) * 4), y);
          c.stroke();
          // peces
          c.fillStyle = H.rgba('#04223a', 0.7);
          for (let i = 0; i < 7; i++) {
            const fx = x0 + side * (20 + ((i * 37 + t * 0.3) % 160)), fy = -150 + i * 40 + Math.sin(t * 0.03 + i) * 6;
            c.beginPath(); c.ellipse(fx, fy, 4, 1.6, 0, 0, TAU); c.fill();
            c.beginPath(); c.moveTo(fx - side * 4, fy); c.lineTo(fx - side * 7, fy - 2); c.lineTo(fx - side * 7, fy + 2); c.fill();
          }
        }
      });
      layer(c, cam, 0.6, 0.9, (c) => {
        c.fillStyle = '#6b5a44';
        c.fillRect(-400, 40, 800, 200);
        c.fillStyle = '#8a745a';
        for (let i = 0; i < 20; i++) c.fillRect(-380 + i * 40, 38 + (i % 3), 18, 3);
      });
    },
    draw(c, t) {
      rockBlock(c, this.plats[0], '#cdb48a', '#7a6248', '#2a1e16', t);
      c.strokeStyle = '#2f7a4a'; c.lineWidth = 0.6;
      for (let i = 0; i < 9; i++) { const x = -88 + i * 22; c.beginPath(); c.moveTo(x, 2); c.quadraticCurveTo(x + Math.sin(t * 0.05 + i) * 2, 8, x + 1, 14); c.stroke(); }
      c.fillStyle = H.rgba('#9fd8ff', 0.25);
      for (let i = 0; i < 6; i++) c.fillRect(-90 + i * 33, -0.4, 8, 0.6);
    },
  });

  // 3) Muros de Jericó
  def({
    id: 'jerico', name: ['Muros de Jericó', 'Walls of Jericho'], music: 'jerico',
    main: { x1: -92, x2: 92, depth: 26 },
    soft: [[-74, -42, -22], [42, 74, -22]],
    spawns: [-58, 58, -20, 20],
    blast: { l: -262, r: 262, t: -190, b: 130 },
    bg(c, cam, t) {
      sky(c, ['#5ab0e0', '#9fd2ea', '#f3dfae', '#e8b874']);
      layer(c, cam, 0.06, 0.4, (c) => { c.fillStyle = '#fff4c0'; c.beginPath(); c.arc(200, -220, 22, 0, TAU); c.fill(); });
      layer(c, cam, 0.15, 0.55, (c) => ridge(c, -800, 800, 70, 30, 21, '#c9a06a', 30));
      layer(c, cam, 0.3, 0.7, (c) => {
        // las murallas y torres
        c.fillStyle = '#b8875a';
        c.fillRect(-320, -40, 640, 160);
        for (let x = -320; x < 320; x += 10) c.fillRect(x, -46, 6, 6);
        for (const tx of [-260, -120, 30, 170, 290]) {
          c.fillStyle = '#a67950'; c.fillRect(tx - 14, -90, 28, 210);
          for (let x = tx - 14; x < tx + 14; x += 7) c.fillRect(x, -97, 4.5, 7);
          c.fillStyle = '#4a3020'; c.fillRect(tx - 3, -70, 6, 10);
        }
        c.strokeStyle = H.rgba('#6a4a30', 0.4); c.lineWidth = 0.6;
        for (let y = -30; y < 100; y += 9) { c.beginPath(); c.moveTo(-320, y); c.lineTo(320, y); c.stroke(); }
        // la casa de Rahab con el cordón de grana (Josué 2:18)
        c.fillStyle = '#d9b07a'; c.fillRect(-60, -66, 26, 26);
        c.fillStyle = '#3a2416'; c.fillRect(-51, -58, 8, 9);
        c.strokeStyle = '#d0202a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-47, -50); c.quadraticCurveTo(-45 + Math.sin(t * 0.05) * 2, -30, -47, -12); c.stroke();
      });
      layer(c, cam, 0.55, 0.88, (c) => {
        for (const px of [-230, -150, 160, 250]) {
          c.strokeStyle = '#6a4a2a'; c.lineWidth = 3; c.beginPath(); c.moveTo(px, 60); c.quadraticCurveTo(px + 6, 10, px + 2, -30); c.stroke();
          c.fillStyle = '#3d7a3a';
          for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + Math.sin(t * 0.02) * 0.1; c.beginPath(); c.ellipse(px + 2 + Math.cos(a) * 9, -30 + Math.sin(a) * 4, 10, 2.5, a, 0, TAU); c.fill(); }
        }
      });
    },
    draw(c, t) {
      rockBlock(c, this.plats[0], '#e0c08a', '#a47a4e', '#3a2816', t);
      for (const P of this.plats) if (P.soft) {
        softPlat(c, P, '#7a5534', '#c2925a');
        c.strokeStyle = '#5a3a22'; c.lineWidth = 0.8;
        c.beginPath(); c.moveTo(P.x1 + 3, P.y + 1.5); c.lineTo(P.x1 + 3, 0); c.moveTo(P.x2 - 3, P.y + 1.5); c.lineTo(P.x2 - 3, 0); c.stroke();
      }
    },
  });

  // 4) El Arca de Noé
  def({
    id: 'arca', name: ['El Arca de Noé', "Noah's Ark"], music: 'arca',
    main: { x1: -86, x2: 86, depth: 22 },
    soft: [[-28, 28, -30]],
    spawns: [-55, 55, -25, 25],
    blast: { l: -255, r: 255, t: -190, b: 130 },
    bg(c, cam, t) {
      const rainbow = (t % 1800) > 1200;
      sky(c, rainbow ? ['#3a5f8a', '#7aa4c4', '#c7d8de', '#d8d0b0'] : ['#0c121e', '#1d2a3e', '#34465a', '#3f4c58']);
      if (rainbow) layer(c, cam, 0.05, 0.4, (c) => {
        const cols = ['#e0403a', '#f08a2a', '#f0d040', '#4ab04a', '#3a7ad0', '#6a4ab0'];
        cols.forEach((col, i) => { c.strokeStyle = H.rgba(col, 0.45); c.lineWidth = 6; c.beginPath(); c.arc(0, 120, 260 - i * 6, Math.PI, 0); c.stroke(); });
      });
      layer(c, cam, 0.15, 0.55, (c) => {
        for (let i = 0; i < 8; i++) cloud(c, -400 + i * 110 + ((t * 0.05) % 110), -180 + (i % 3) * 20, 3, rainbow ? H.rgba('#ffffff', 0.5) : H.rgba('#121a26', 0.9));
        if (!rainbow && (t % 300) < 5) { c.fillStyle = H.rgba('#ffffff', 0.12); c.fillRect(-1000, -1000, 2000, 2000); }
      });
      layer(c, cam, 0.35, 0.75, (c) => {
        c.fillStyle = rainbow ? '#2a6a8a' : '#18303e';
        c.beginPath(); c.moveTo(-800, 200);
        for (let x = -800; x <= 800; x += 10) c.lineTo(x, 50 + Math.sin(x * 0.03 + t * 0.03) * 6 + Math.sin(x * 0.011 - t * 0.02) * 9);
        c.lineTo(800, 200); c.closePath(); c.fill();
      });
      if (!rainbow) layer(c, cam, 0.9, 1, (c) => {
        c.strokeStyle = H.rgba('#a9c4dc', 0.35); c.lineWidth = 0.4;
        const r = srand(Math.floor(t / 2));
        for (let i = 0; i < 80; i++) { const x = cam.x - 250 + r() * 500, y = cam.y - 150 + r() * 300; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 1.2, y + 6); c.stroke(); }
      });
    },
    draw(c, t) {
      const P = this.plats[0];
      // casco del arca
      c.fillStyle = '#5a3a22';
      c.beginPath(); c.moveTo(P.x1 - 8, -1); c.lineTo(P.x2 + 8, -1); c.lineTo(P.x2 - 6, 24); c.lineTo(P.x1 + 6, 24); c.closePath(); c.fill();
      c.strokeStyle = '#2a1a10'; c.lineWidth = 0.8; c.stroke();
      c.strokeStyle = H.rgba('#000000', 0.3); c.lineWidth = 0.5;
      for (let y = 4; y < 24; y += 4) { c.beginPath(); c.moveTo(P.x1 - 6 + y * 0.5, y); c.lineTo(P.x2 + 6 - y * 0.5, y); c.stroke(); }
      c.fillStyle = '#a5794a'; c.fillRect(P.x1 - 1, -0.4, P.x2 - P.x1 + 2, 2.6);
      c.fillStyle = H.rgba('#000000', 0.2); for (let x = P.x1; x < P.x2; x += 6) c.fillRect(x, -0.4, 0.4, 2.6);
      // cabina
      const sp = this.plats[1];
      c.fillStyle = '#6e4a2c'; c.fillRect(sp.x1 + 2, sp.y + 1, sp.x2 - sp.x1 - 4, -sp.y - 1);
      c.fillStyle = '#3a2414'; c.fillRect(-4, -12, 8, 12);
      // animales asomándose (la jirafa y el león)
      c.fillStyle = '#d9a84a'; c.fillRect(13, -20, 2.2, -16); c.beginPath(); c.ellipse(15, -37, 2.6, 1.6, 0.3, 0, TAU); c.fill();
      c.fillStyle = '#7a4a1a'; c.fillRect(14, -30, 0.8, 0.8); c.fillRect(13.5, -25, 0.8, 0.8);
      c.fillStyle = '#c98a3a'; c.beginPath(); c.arc(-15, -18, 3.2, 0, TAU); c.fill(); c.fillStyle = '#e0b060'; c.beginPath(); c.arc(-15, -17.5, 2, 0, TAU); c.fill();
      softPlat(c, sp, '#8a5f38', '#c79a62');
      // la paloma con la rama de olivo (Génesis 8:11) de vez en cuando
      const dp = (t % 900) / 900;
      if (dp > 0.6) { const dx = -140 + (dp - 0.6) * 700, dy = -70 + Math.sin(t * 0.2) * 3; c.fillStyle = '#f4f4f4'; c.beginPath(); c.ellipse(dx, dy, 2.2, 1.1, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(dx - 0.5, dy); c.lineTo(dx - 2, dy - 2.5 * Math.abs(Math.sin(t * 0.3))); c.lineTo(dx + 1, dy); c.fill(); c.strokeStyle = '#4a8a3a'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(dx + 2, dy); c.lineTo(dx + 3.5, dy + 0.6); c.stroke(); }
    },
  });

  // 5) Monte Athos
  def({
    id: 'athos', name: ['Monte Athos', 'Mount Athos'], music: 'athos',
    main: { x1: -82, x2: 82, depth: 26 },
    soft: [[-62, -30, -34], [30, 62, -34]],
    spawns: [-50, 50, -18, 18],
    bg(c, cam, t) {
      sky(c, ['#24183a', '#6a3a5a', '#e0866a', '#f6c88a']);
      layer(c, cam, 0.05, 0.4, (c) => { const g = c.createRadialGradient(0, 40, 4, 0, 40, 160); g.addColorStop(0, 'rgba(255,220,150,.9)'); g.addColorStop(1, 'rgba(255,150,90,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 40, 160, 0, TAU); c.fill(); });
      layer(c, cam, 0.12, 0.5, (c) => {
        c.fillStyle = '#3a4a6a'; c.fillRect(-900, 60, 1800, 300);
        c.fillStyle = H.rgba('#ffd8a0', 0.35);
        for (let i = 0; i < 30; i++) c.fillRect(-150 + Math.sin(i * 7.1) * 120, 62 + i * 3, 30 + (i % 5) * 8, 0.8);
        // la montaña sagrada
        c.fillStyle = '#4a3550';
        c.beginPath(); c.moveTo(150, 62); c.lineTo(280, -150); c.lineTo(310, -140); c.lineTo(450, 62); c.closePath(); c.fill();
      });
      layer(c, cam, 0.32, 0.7, (c) => {
        // monasterio con cúpulas
        c.fillStyle = '#3a2a3a';
        c.fillRect(-260, -60, 520, 200);
        const dome = (x, y, r) => { c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.fill(); c.fillRect(x - 0.6, y - r - 7, 1.2, 7); c.fillRect(x - 2.5, y - r - 5, 5, 1.1); };
        c.fillStyle = '#4a3448';
        c.fillRect(-120, -110, 90, 60); c.fillRect(40, -100, 70, 50);
        c.fillStyle = '#5a3a2a'; dome(-75, -110, 22); dome(75, -100, 16); dome(-150, -60, 12);
        c.fillStyle = H.rgba('#ffd07a', 0.85);
        for (let i = 0; i < 12; i++) if ((i * 7 + Math.floor(t / 90)) % 5) c.fillRect(-240 + i * 42, -40 + (i % 3) * 18, 3, 5);
        // campanario
        c.fillStyle = '#4a3448'; c.fillRect(150, -140, 26, 90);
        c.fillStyle = '#c9a050'; c.beginPath(); c.arc(163, -118, 5, Math.PI, 0); c.fill(); c.fillRect(158, -118, 10, 3);
      });
    },
    draw(c, t) {
      rockBlock(c, this.plats[0], '#c7b39a', '#6e5e58', '#2a2028', t);
      for (const P of this.plats) if (P.soft) {
        softPlat(c, P, '#6a4a3a', '#b48a6a');
        c.fillStyle = '#5a3a2a';
        for (let x = P.x1 + 1; x < P.x2; x += 3) c.fillRect(x, P.y + 1.5, 0.6, 3.5);
      }
      // icono-lámpara colgante
      c.strokeStyle = '#6a5040'; c.lineWidth = 0.3; c.beginPath(); c.moveTo(0, -80); c.lineTo(0, -64); c.stroke();
      c.fillStyle = H.rgba('#ff4030', 0.7 + Math.sin(t * 0.08) * 0.2); c.beginPath(); c.arc(0, -63, 1.4, 0, TAU); c.fill();
    },
  });
})();
