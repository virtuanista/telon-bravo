// Las tres obras: textos y piezas de cartón pintadas a mano en canvas.
// Cada pieza se describe en unidades de escenario: x es su centro, y su borde inferior, z su cercanía al público.
'use strict';

const P = {
  ocre: '#d99c35', ocreO: '#a9671f', ocreC: '#efc873', turq: '#2fa097', turqO: '#17645f', turqC: '#86ccbd',
  rosa: '#e0aaa3', rosaO: '#b8706f', rosaC: '#f1cfc4', crema: '#f6e6c4', tinta: '#33232d', carton: '#b98d58',
};
const TAU = Math.PI * 2;

const pinta = (c, color, f) => { c.beginPath(); f(c); c.fillStyle = color; c.fill(); };
const traza = (c, color, ancho, f) => { c.beginPath(); f(c); c.strokeStyle = color; c.lineWidth = ancho; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
const disco = (c, color, x, y, r) => pinta(c, color, k => k.arc(x, y, r, 0, TAU));
const poli = (c, color, ...pts) => pinta(c, color, k => { pts.forEach(([x, y], i) => i ? k.lineTo(x, y) : k.moveTo(x, y)); k.closePath(); });

function cara(c, x, y, r) {
  traza(c, P.tinta, r * .06, k => { k.arc(x - r * .36, y - r * .1, r * .16, .2, Math.PI - .2); });
  traza(c, P.tinta, r * .06, k => { k.arc(x + r * .36, y - r * .1, r * .16, .2, Math.PI - .2); });
  traza(c, P.tinta, r * .06, k => { k.arc(x, y + r * .2, r * .3, .35, Math.PI - .35); });
  c.globalAlpha = .55; disco(c, P.rosaO, x - r * .56, y + r * .22, r * .13); disco(c, P.rosaO, x + r * .56, y + r * .22, r * .13); c.globalAlpha = 1;
}

const nube = (a, b) => (c, w, h) => {
  const f = (d, col) => { [[.18, .7, .28], [.4, .45, .42], [.64, .52, .38], [.84, .72, .26]].forEach(([x, y, r]) => disco(c, col, x * w, y * h + d, r * h)); pinta(c, col, k => k.rect(w * .18, h * .62 + d, w * .66, h * .36 - d)); };
  f(0, a); c.save(); c.beginPath(); c.rect(0, h * .62, w, h * .36); c.clip(); c.globalAlpha = .8; f(h * .22, b); c.restore();
};

const olas = (color, cresta, paso, fase = 0) => (c, w, h) => {
  const alto = paso * .34;
  const borde = (k, d) => { for (let x = -paso + fase * paso; x < w + paso; x += paso) { k.quadraticCurveTo(x + paso * .62, alto * 1.5 + d, x + paso * .9, d); k.quadraticCurveTo(x + paso * 1.02, alto * .5 + d, x + paso, alto + d); } };
  pinta(c, color, k => { k.moveTo(-paso, h); k.lineTo(-paso, alto); borde(k, 0); k.lineTo(w + paso, h); });
  traza(c, cresta, 6, k => { k.moveTo(-paso, alto + 9); borde(k, 9); });
  c.globalAlpha = .55; traza(c, cresta, 3, k => { k.moveTo(-paso + paso * .4, alto + 38); for (let x = -paso * .6 + fase * paso; x < w; x += paso) { k.moveTo(x, alto + 40); k.quadraticCurveTo(x + paso * .3, alto + 54, x + paso * .55, alto + 38); } }); c.globalAlpha = 1;
};

const astro = (color, rayo, conRayos) => (c, w) => {
  const m = w / 2, r = conRayos ? m * .66 : m * .96;
  if (conRayos) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, l = i % 2 ? .84 : 1; poli(c, i % 2 ? P.crema : rayo, [m + Math.cos(a - .16) * r, m + Math.sin(a - .16) * r], [m + Math.cos(a) * m * l, m + Math.sin(a) * m * l], [m + Math.cos(a + .16) * r, m + Math.sin(a + .16) * r]); }
  disco(c, color, m, m, r); traza(c, P.crema, 4, k => k.arc(m, m, r * .88, 0, TAU));
  if (!conRayos) { c.globalAlpha = .35; [[-.5, -.5, .13], [.42, -.55, .18], [.05, .68, .12], [-.7, .02, .08], [.72, .3, .1]].forEach(([x, y, q]) => disco(c, P.rosaO, m + x * r, m + y * r, q * r)); c.globalAlpha = 1; }
  cara(c, m, m, r * .8);
};

const estrella = color => (c, w) => { const m = w / 2; pinta(c, color, k => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - TAU / 4, r = i % 2 ? m * .46 : m; k.lineTo(m + Math.cos(a) * r, m + Math.sin(a) * r); } k.closePath(); }); disco(c, P.crema, m, m, m * .17); };

function faro(c, w, h) {
  const x = (t, l) => w / 2 + l * (w * .17 + t * w * .11), y0 = 96, y1 = h - 34;
  for (let i = 0; i < 6; i++) { const a = i / 6, b = (i + 1) / 6, Y = t => y0 + (y1 - y0) * t; poli(c, i % 2 ? P.crema : P.rosaO, [x(a, -1), Y(a)], [x(a, 1), Y(a)], [x(b, 1), Y(b)], [x(b, -1), Y(b)]); }
  c.globalAlpha = .16; poli(c, P.tinta, [w / 2 + w * .05, y0], [x(0, 1), y0], [x(1, 1), y1], [w / 2 + w * .1, y1]); c.globalAlpha = 1;
  pinta(c, P.tinta, k => k.rect(w * .26, 84, w * .48, 13)); pinta(c, P.ocreC, k => k.rect(w * .37, 42, w * .26, 42));
  traza(c, P.tinta, 4, k => { [.37, .5, .63].forEach(q => { k.moveTo(w * q, 42); k.lineTo(w * q, 84); }); });
  pinta(c, P.turqO, k => { k.moveTo(w * .3, 44); k.quadraticCurveTo(w * .5, -4, w * .7, 44); }); disco(c, P.ocre, w / 2, 14, 8);
  [[.5, .36], [.5, .68]].forEach(([a, b]) => pinta(c, P.tinta, k => { const Y = y0 + (y1 - y0) * b; k.moveTo(w * a - 9, Y + 15); k.lineTo(w * a - 9, Y); k.arc(w * a, Y, 9, Math.PI, 0); k.lineTo(w * a + 9, Y + 15); }));
  poli(c, P.ocreO, [0, h], [w * .1, h - 34], [w * .3, h - 58], [w * .52, h - 40], [w * .76, h - 60], [w * .94, h - 26], [w, h]);
  poli(c, P.ocre, [w * .16, h], [w * .3, h - 40], [w * .46, h - 24], [w * .6, h]);
}

function barco(c, w, h) {
  const m = w * .5; traza(c, P.ocreO, 9, k => { k.moveTo(m, 8); k.lineTo(m, h - 70); });
  poli(c, P.rosaO, [m, 6], [m + 46, 18], [m, 32]);
  pinta(c, P.crema, k => { k.moveTo(m + 9, 42); k.quadraticCurveTo(w * .98, h * .34, w * .88, h - 98); k.lineTo(m + 9, h - 98); });
  c.save(); c.beginPath(); c.moveTo(m + 9, 42); c.quadraticCurveTo(w * .98, h * .34, w * .88, h - 98); c.lineTo(m + 9, h - 98); c.clip(); for (let i = 0; i < 4; i++) pinta(c, P.rosa, k => k.rect(m, 62 + i * 46, w, 22)); c.restore();
  pinta(c, P.ocreC, k => { k.moveTo(m - 9, 62); k.quadraticCurveTo(w * .24, h * .4, w * .1, h - 98); k.lineTo(m - 9, h - 98); });
  pinta(c, P.ocre, k => { k.moveTo(0, h - 88); k.lineTo(w, h - 88); k.quadraticCurveTo(w * .94, h - 14, w * .78, h); k.lineTo(w * .2, h); k.quadraticCurveTo(w * .06, h - 20, 0, h - 88); });
  pinta(c, P.turqO, k => k.rect(w * .015, h - 78, w * .97, 14)); for (let i = 0; i < 4; i++) { disco(c, P.crema, w * (.26 + i * .16), h - 38, 11); disco(c, P.tinta, w * (.26 + i * .16), h - 38, 6.500); }
}

const casas = (cols, semilla) => (c, w, h) => {
  let x = 0, i = semilla;
  while (x < w - 12) {
    const a = Math.min(w - x, 66 + (i * 37 % 34)), t = 34 + (i * 53 % 90) * (h / 300), col = cols[i % cols.length], tej = i % 3;
    pinta(c, col, k => k.rect(x, t, a, h - t));
    if (tej === 0) poli(c, P.turqO, [x - 3, t + 1], [x + a / 2, t - 32], [x + a + 3, t + 1]);
    else if (tej === 1) pinta(c, P.rosaO, k => { k.moveTo(x, t + 1); k.arc(x + a / 2, t + 1, a / 2, Math.PI, 0); });
    else { pinta(c, P.ocreO, k => k.rect(x - 2, t - 9, a + 4, 12)); pinta(c, P.tinta, k => k.rect(x + a * .62, t - 28, 11, 20)); }
    for (let y = t + 20, f = 0; y < h - 26; y += 38, f++) for (let q = 0; q < 2; q++) pinta(c, (f * 3 + q + i) % 4 ? P.ocreC : P.tinta, k => k.rect(x + a * (.18 + q * .38), y, a * .24, 22));
    x += a; i++;
  }
};

function viaducto(c, w, h) {
  pinta(c, P.ocreO, k => k.rect(0, 14, w, h)); pinta(c, P.ocre, k => k.rect(0, 14, w, 24)); pinta(c, P.tinta, k => k.rect(0, 6, w, 7));
  for (let x = 14; x < w; x += 26) pinta(c, P.tinta, k => k.rect(x, 12, 10, 6));
  c.globalCompositeOperation = 'destination-out'; const n = Math.round(w / 118), p = w / n;
  for (let i = 0; i < n; i++) pinta(c, '#000', k => { const m = (i + .5) * p; k.moveTo(m - 41, h); k.lineTo(m - 41, 96); k.arc(m, 96, 41, Math.PI, 0); k.lineTo(m + 41, h); });
  c.globalCompositeOperation = 'source-over';
  for (let i = 0; i < n; i++) traza(c, P.ocreC, 5, k => k.arc((i + .5) * p, 96, 46, Math.PI, 0));
}

function tranvia(c, w, h) {
  traza(c, P.tinta, 5, k => { k.moveTo(w * .42, 44); k.lineTo(w * .54, 5); k.lineTo(w * .66, 5); });
  pinta(c, P.turqO, k => k.roundRect(w * .1, 38, w * .8, 20, 9)); pinta(c, P.crema, k => k.roundRect(4, 52, w - 8, h - 72, 18));
  pinta(c, P.turq, k => k.roundRect(4, h * .6, w - 8, h * .4 - 20, [0, 0, 18, 18])); pinta(c, P.ocre, k => k.rect(4, h * .6 - 5, w - 8, 10));
  for (let i = 0; i < 4; i++) { const x = 20 + i * (w - 40) / 4; pinta(c, P.tinta, k => k.roundRect(x + 3, 66, (w - 40) / 4 - 9, h * .6 - 80, 7)); }
  [[1, P.rosa], [2, P.ocreC]].forEach(([i, q]) => { const x = 20 + (i + .47) * (w - 40) / 4, y = h * .6 - 14; disco(c, q, x, y - 22, 11); pinta(c, i === 1 ? P.rosaO : P.turqC, k => { k.moveTo(x - 15, y + .5); k.quadraticCurveTo(x, y - 26, x + 15, y + .5); }); });
  disco(c, P.ocreC, w - 20, h * .72, 8); [.24, .76].forEach(q => { disco(c, P.tinta, w * q, h - 19, 18); disco(c, P.ocreC, w * q, h - 19, 7); });
}

const arbol = (a, b) => (c, w, h) => {
  pinta(c, P.ocreO, k => k.rect(w / 2 - 9, h * .6, 18, h * .4));
  for (let i = 0; i < 4; i++) { const y = i * h * .17, l = w * (.24 + i * .085); pinta(c, i % 2 ? a : b, k => { k.moveTo(w / 2, y); k.quadraticCurveTo(w / 2 + l * .9, y + h * .1, w / 2 + l, y + h * .29); for (let q = 0; q < 4; q++) k.quadraticCurveTo(w / 2 + l - (q + .5) * l / 2, y + h * .35, w / 2 + l - (q + 1) * l / 2, y + h * .29); k.quadraticCurveTo(w / 2 - l * .9, y + h * .1, w / 2, y); }); }
};

function esfera(c, x, y, r, hh, mm) {
  disco(c, P.ocreO, x, y, r); disco(c, P.crema, x, y, r * .86);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; traza(c, P.tinta, r * (i % 3 ? .035 : .075), k => { k.moveTo(x + Math.cos(a) * r * .74, y + Math.sin(a) * r * .74); k.lineTo(x + Math.cos(a) * r * (i % 3 ? .68 : .6), y + Math.sin(a) * r * (i % 3 ? .68 : .6)); }); }
  const mano = (a, l, g) => traza(c, P.rosaO, r * g, k => { k.moveTo(x, y); k.lineTo(x + Math.sin(a) * r * l, y - Math.cos(a) * r * l); });
  if (hh != null) { mano((hh + mm / 60) / 12 * TAU, .38, .1); mano(mm / 60 * TAU, .56, .07); disco(c, P.tinta, x, y, r * .09); }
}

const florReloj = (petalo, dentro, hh, mm) => (c, w, h) => {
  const m = w / 2; traza(c, P.turqO, 12, k => { k.moveTo(m, m); k.quadraticCurveTo(m + 18, h * .66, m, h); });
  [[-1, .68], [1, .82]].forEach(([s, q]) => pinta(c, P.turq, k => { k.moveTo(m + 6, h * q); k.quadraticCurveTo(m + s * w * .3, h * q - 58, m + s * w * .46, h * q - 26); k.quadraticCurveTo(m + s * w * .3, h * q + 12, m + 6, h * q); }));
  for (let v = 0; v < 2; v++) for (let i = 0; i < 9; i++) { const a = (i + v / 2) / 9 * TAU; disco(c, v ? petalo : dentro, m + Math.cos(a) * m * (v ? .66 : .72), m + Math.sin(a) * m * (v ? .66 : .72), m * (v ? .24 : .27)); }
  esfera(c, m, m, m * .56, hh, mm);
};

function dormilon(c, w, h) {
  const m = w / 2, r = w * .43, y = h - r - 26;
  [-1, 1].forEach(s => { traza(c, P.ocreO, 13, k => { k.moveTo(m + s * r * .55, y + r * .8); k.lineTo(m + s * r * .8, h - 7); }); });
  esfera(c, m, y, r); cara(c, m, y + r * .06, r * .66);
  pinta(c, P.turq, k => { k.moveTo(m - r * .82, y - r * .52); k.quadraticCurveTo(m - r * .3, y - r * 1.7, m + r * .82, y - r * 1.36); k.quadraticCurveTo(m + r * 1.1, y - r * 1.1, m + r * 1.02, y - r * .72); k.lineTo(m + r * .8, y - r * .56); k.quadraticCurveTo(m, y - r * .98, m - r * .82, y - r * .52); });
  traza(c, P.rosa, 26, k => { k.moveTo(m - r * .8, y - r * .56); k.quadraticCurveTo(m, y - r * .98, m + r * .8, y - r * .56); }); disco(c, P.rosaC, m + r * 1.01, y - r * .66, 17);
}

const seto = (a, b, r) => (c, w, h) => { for (let x = 0; x < w + r; x += r * 1.5) disco(c, a, x, r + (x * 7 % 11), r); pinta(c, a, k => k.rect(0, r, w, h)); c.globalAlpha = .8; for (let y = r * 1.2, q = 0; y < h; y += r * .8, q++) for (let x = q % 2 ? r * .6 : 0; x < w; x += r * 1.2) traza(c, b, 4, k => k.arc(x, y, r * .36, Math.PI * 1.1, Math.PI * 1.9)); c.globalAlpha = 1; };

const OBRAS = [
  {
    titulo: 'El faro que pedía silencio', fecha: 'Viernes 12 de marzo, 20:30 h',
    reparto: [['La farera', 'Casilda Trinquete'], ['El capitán sordo', 'Nilo Barahúnda'], ['La marea', 'Coro de Sal Gorda']],
    descripcion: 'Decorado de cartón: un faro a rayas, un velero ocre y tres filas de olas turquesa bajo un sol dormido.',
    cielo: ['#e9b9ac', '#efc7b2', '#f3d6b4', '#f5e2bd'],
    piezas: (W, H) => [
      { w: 200, h: 200, x: W * .1 + 20, y: H * .44, z: .1, cuelga: 1, d: astro(P.ocre, P.ocreO, true) },
      { w: 210, h: 92, x: -W * .3, y: H * .3, z: .2, cuelga: 1, d: nube(P.crema, P.rosa) },
      { w: 170, h: 76, x: W * .36, y: H * .24, z: .25, cuelga: 1, d: nube(P.crema, P.turqC) },
      { w: 0, h: 190, x: 0, y: H, z: .3, d: olas(P.turqC, P.crema, 104) },
      { w: 176, h: 400, x: -Math.max(118, W * .24), y: H - 40, z: .45, d: faro },
      { w: 0, h: 146, x: 0, y: H, z: .55, d: olas(P.turq, P.turqC, 126, .4) },
      { w: 250, h: 296, x: Math.max(66, W * .13), y: H - 52, z: .72, mece: 1, d: barco },
      { w: 0, h: 98, x: 0, y: H, z: 1, d: olas(P.turqO, P.turq, 150, .7) },
    ],
  },
  {
    titulo: 'Último tranvía a la Luna', fecha: 'Sábado 10 de abril, 21:00 h',
    reparto: [['La revisora', 'Amparo Catenaria'], ['El pasajero sin billete', 'Tadeo Lunares'], ['La Luna', 'Remedios Plenilunio']],
    descripcion: 'Decorado de cartón: un tranvía cruza un viaducto ocre entre tejados, con una luna rosa y estrellas colgadas.',
    cielo: ['#17544f', '#1d6660', '#2a7c74', '#4a988c'],
    piezas: (W, H) => [
      { w: 262, h: 262, x: Math.min(W * .16, 190), y: H * .53, z: .1, cuelga: 1, d: astro(P.rosa, P.rosaO, false) },
      { w: 54, h: 54, x: -W * .33, y: H * .2, z: .2, cuelga: 1, d: estrella(P.ocreC) },
      { w: 74, h: 74, x: -W * .17, y: H * .33, z: .35, cuelga: 1, d: estrella(P.ocre) },
      { w: 44, h: 44, x: -W * .04, y: H * .16, z: .2, cuelga: 1, d: estrella(P.rosaC) },
      { w: 58, h: 58, x: W * .37, y: H * .27, z: .3, cuelga: 1, d: estrella(P.ocreC) },
      { w: 0, h: 270, x: 0, y: H, z: .3, d: casas([P.turqC, P.rosa, P.turq], 4) },
      { w: 0, h: 178, x: 0, y: H - 6, z: .6, d: viaducto },
      { w: 270, h: 168, x: -Math.min(W * .06, 80), y: H - 174, z: .75, mece: .4, d: tranvia },
      { w: 210, h: 250, x: -W / 2 + (W < 800 ? 0 : 74), y: H, z: 1, d: casas([P.rosaO, P.ocre], 1) },
      { w: 220, h: 216, x: W / 2 - (W < 800 ? 0 : 70), y: H, z: 1, d: casas([P.ocre, P.rosaO], 6) },
    ],
  },
  {
    titulo: 'La siesta de los relojes', fecha: 'Domingo 9 de mayo, 19:00 h',
    reparto: [['La jardinera', 'Olalla Minutero'], ['El reloj de péndulo', 'Bruno Tictac'], ['Las cinco en punto', 'Las hermanas Cuerda']],
    descripcion: 'Decorado de cartón: un reloj con gorro de dormir entre flores gigantes con esfera, cipreses y setos.',
    cielo: ['#e0a64a', '#e8b75e', '#efc97c', '#f4dba0'],
    piezas: (W, H) => [
      { w: 230, h: 100, x: -W * .27, y: H * .25, z: .15, cuelga: 1, d: nube(P.rosaC, P.rosa) },
      { w: 180, h: 80, x: W * .29, y: H * .32, z: .2, cuelga: 1, d: nube(P.crema, P.rosa) },
      { w: 0, h: 236, x: 0, y: H, z: .25, d: seto(P.turqC, P.turq, 62) },
      { w: 150, h: 370, x: -W * .37, y: H - 50, z: .4, d: arbol(P.turqO, P.turq) },
      { w: 136, h: 330, x: W * .39, y: H - 50, z: .4, d: arbol(P.turqO, P.turq) },
      { w: 262, h: 336, x: 0, y: H - 62, z: .55, d: dormilon },
      { w: 152, h: 320, x: -Math.max(170, W * .22), y: H - 20, z: .75, mece: .5, d: florReloj(P.rosa, P.rosaO, 5, 0) },
      { w: 168, h: 286, x: Math.max(172, W * .22), y: H - 14, z: .8, mece: .5, d: florReloj(P.rosaC, P.rosa, 3, 40) },
      { w: 0, h: 92, x: 0, y: H, z: 1, d: seto(P.turqO, P.turq, 34) },
    ],
  },
];

const lienzo = (w, h) => { const l = document.createElement('canvas'); l.width = Math.max(1, Math.ceil(w)); l.height = Math.max(1, Math.ceil(h)); return l; };
const tinte = (origen, color) => { const l = lienzo(origen.width, origen.height), c = l.getContext('2d'); c.drawImage(origen, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = color; c.fillRect(0, 0, l.width, l.height); return l; };

// Brochazos y motas: lo que separa el cartón pintado de un dibujo vectorial limpio.
function brocha(c, w, h, n) {
  c.save(); c.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < n; i++) {
    const x = Math.random() * w, y = Math.random() * h, l = 14 + Math.random() * 60;
    c.globalAlpha = .03 + Math.random() * .07; traza(c, Math.random() < .5 ? '#fff3d6' : '#4a2620', 1 + Math.random() * 5, k => { k.moveTo(x, y); k.quadraticCurveTo(x + l * .5, y - 3, x + l, y + Math.random() * 6 - 3); });
  }
  c.restore();
}

const MARGEN = 26;
/** Pinta una pieza una sola vez: el cartón con su canto y, aparte, su silueta difuminada para la sombra. */
function recortar(p, W, s) {
  const w = p.w || W + 120, h = p.h, tw = (w + MARGEN * 2) * s, th = (h + MARGEN * 2) * s;
  const base = lienzo(tw, th), b = base.getContext('2d');
  b.setTransform(s, 0, 0, s, MARGEN * s, MARGEN * s); p.d(b, w, h);
  brocha(b, w, h, w * h / 420);
  const img = lienzo(tw, th), c = img.getContext('2d'), canto = tinte(base, P.carton), hondo = tinte(base, '#5d3b22');
  c.drawImage(hondo, 4.500 * s, 3.500 * s); for (let i = 3; i > 0; i--) c.drawImage(canto, i * s, i * .8 * s); c.drawImage(base, 0, 0);
  const sombra = lienzo(tw / 2, th / 2), k = sombra.getContext('2d');
  k.shadowColor = '#1c0a18'; k.shadowBlur = 7 * s; k.shadowOffsetX = tw; k.drawImage(base, -tw, 0, tw / 2, th / 2);
  // El desplazamiento de la sombra no se escala con el lienzo, así que la silueta queda justo dentro.
  return { ...p, w, img, sombra, y0: 0, vy: 0, cae: 0, posada: false };
}

function pintarFondo(obra, W, H, s) {
  const l = lienzo(W * s, H * s), c = l.getContext('2d'), suelo = H - 58; c.scale(s, s);
  obra.cielo.forEach((col, i) => pinta(c, col, k => { const y = i * suelo / 4.200; k.moveTo(0, y); for (let x = 0; x <= W + 40; x += 40) k.lineTo(x, y + (i ? Math.sin(x / 90 + i * 2) * 13 : 0)); k.lineTo(W + 40, H); k.lineTo(0, H); }));
  brocha(c, W, H, W * H / 700);
  pinta(c, '#8a5630', k => k.rect(0, suelo, W, 58)); pinta(c, '#5b3420', k => k.rect(0, suelo, W, 4));
  for (let x = -W; x < W * 2; x += 74) traza(c, '#5b3420', 2, k => { k.moveTo(W / 2 + (x - W / 2) * .8, suelo); k.lineTo(W / 2 + (x - W / 2) * 1.15, H); });
  return l;
}
