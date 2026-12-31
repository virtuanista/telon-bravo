// La función: gestos, cambio de decorado, cañón de luz y programa de mano.
'use strict';

const $ = id => document.getElementById(id);
const boca = $('boca'), escena = $('escena'), ctx = escena.getContext('2d');
const calma = matchMedia('(prefers-reduced-motion: reduce)');
const guardado = (() => { try { return JSON.parse(localStorage.getItem('telon-bravo')) || {}; } catch { return {}; } })();
const vistas = new Set((Array.isArray(guardado.vistas) ? guardado.vistas : []).filter(i => OBRAS[i]));
let indice = OBRAS[guardado.indice] ? guardado.indice : 0;
Sonido.activo = guardado.sonido !== false;
const guardar = () => { try { localStorage.setItem('telon-bravo', JSON.stringify({ indice, vistas: [...vistas], sonido: Sonido.activo })); } catch { /* sin almacenamiento, la función sigue */ } };

const panos = [new Pano(0), new Pano(1)], pintor = new Pintor($('tela'));
let W = 0, H = 0, s = 1, dpr = 1, UW = 0, UH = 0, tope = .85;
let piezas = [], fondo = null, flores = [];
let abierto = false, meta = 0, arrastre = null, ensayada = false, tiempo = 0, asomo = calma.matches ? 0 : 1.7;
let soplo = null, luzMovida = false, caricias = 0;
const luz = { x: 0, y: 0, mx: 0, my: 0, f: 0, manual: false, dedo: null };
const teclas = new Set();

function montar() {
  const o = OBRAS[indice];
  fondo = pintarFondo(o, UW, UH, s * dpr);
  piezas = o.piezas(UW, UH).map(p => recortar(p, UW, s * dpr));
  piezas.forEach((p, i) => { p.y0 = -UH - 60; p.espera = i * .07; });
  $('titulo').textContent = o.titulo; $('fecha').textContent = o.fecha;
  $('reparto').replaceChildren(...o.reparto.map(([papel, nombre]) => { const d = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = papel; b.textContent = nombre; d.append(a, b); return d; }));
}

function medir() {
  const r = boca.getBoundingClientRect(); if (!r.width || !r.height || (r.width === W && r.height === H)) return;
  const colocadas = piezas.length && ensayada;
  if (W) { luz.mx *= r.width / W; luz.my *= r.height / H; } else { luz.mx = luz.x = r.width * .5; luz.my = luz.y = r.height * .45; }
  W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
  s = Math.min(H / 600, W / 520); UW = W / s; UH = H / s;
  tope = 1 - Math.max(W / 2 * .15, 42) / (W / 2);
  for (const l of [escena, $('tela')]) { l.width = Math.round(W * dpr); l.height = Math.round(H * dpr); }
  panos.forEach(p => { if (abierto) p.o = tope; p.medir(W / 2, H); });
  if (abierto) meta = tope;
  montar(); if (colocadas) piezas.forEach(p => { p.y0 = 0; p.espera = 0; p.posada = true; });
}

function programa() {
  document.body.className = abierto ? 'abierto' : 'cerrado';
  $('cuerda').textContent = abierto ? 'Cerrar el telón' : 'Abrir el telón';
  escena.setAttribute('aria-label', abierto ? OBRAS[indice].descripcion : 'Telón cerrado');
  const todas = vistas.size === OBRAS.length;
  $('entradas').replaceChildren(...OBRAS.map((_, i) => { const l = document.createElement('li'), t = document.createElement('span'); l.textContent = i + 1; t.className = 'oculto'; t.textContent = vistas.has(i) ? ' vista' : ' por ver'; if (vistas.has(i)) l.className = 'vista'; l.append(t); return l; }));
  $('cuenta').textContent = todas ? 'Has visto las tres obras.' : vistas.size ? `Has visto ${vistas.size} de ${OBRAS.length}.` : 'Tres obras en cartel.';
  $('lema').textContent = todas ? '¡Bravo! Las tres vistas' : vistas.size ? 'Decorado nuevo' : '¿Qué se esconde hoy?';
  $('sublema').textContent = todas ? 'El teatro sigue abierto: repite la que quieras.' : vistas.size ? 'Vuelve a abrir: ya hay otra obra detrás.' : 'Tira de la tela por donde quieras.';
  [$('pista-izq').textContent, $('pista-der').textContent] = vistas.size ? ['Vuelve', 'a abrir'] : ['Agarra', 'y aparta'];
}

function mover(si) {
  asomo = 0; meta = si ? tope : 0;
  if (si === abierto) return;
  abierto = si;
  if (si) {
    const nueva = !vistas.has(indice); vistas.add(indice);
    if (nueva && vistas.size === OBRAS.length) setTimeout(ovacion, calma.matches ? 200 : 1500);
  } else { luz.manual = false; Sonido.golpe(70, .15); }
  programa(); guardar();
}

function ovacion() {
  if (!abierto) return; Sonido.aplauso(); if (calma.matches) return;
  for (let i = 0; i < 34; i++) flores.push({ x: Math.random() * W, y: H + 20 + Math.random() * 160, vx: (Math.random() - .5) * 160, vy: -H * (1.15 + Math.random() * .75), a: Math.random() * 6, va: (Math.random() - .5) * 9, c: [P.rosa, P.rosaO, P.ocreC][i % 3], r: 7 + Math.random() * 6 });
}

// ---------- Gestos ----------
const punto = e => { const r = boca.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
const panoEn = ({ x, y }, holgura) => panos.find(p => (p.lado ? W - x : x) <= p.borde(y / H) + holgura);

boca.addEventListener('pointerdown', e => {
  if (e.button || arrastre || luz.dedo != null) return;
  Sonido.despertar(); const q = punto(e), p = panoEn(q, e.pointerType === 'mouse' ? 4 : 14);
  try { boca.setPointerCapture(e.pointerId); } catch { /* el puntero ya se soltó */ }
  if (!p) { luz.dedo = e.pointerId; apuntar(q); return; }
  const lx = p.lado ? W - q.x : q.x, u = acota(lx / Math.max(1, p.borde(q.y / H)), .02, 1);
  asomo = 0; soplo = null;
  arrastre = { id: e.pointerId, p, x0: lx, y0: q.y, o0: p.o, u, o: p.o, v: 0, t: e.timeStamp, viaje: Math.max(34, u * W / 2 * tope) };
  p.agarre = { u, v: acota(q.y / H, .04, 1), x: lx, y: 0 }; meta = acota(p.o, 0, tope); boca.classList.add('agarrando');
});

boca.addEventListener('pointermove', e => {
  const q = punto(e);
  if (arrastre?.id === e.pointerId) {
    const a = arrastre, lx = a.p.lado ? W - q.x : q.x, o = acota(a.o0 + (a.x0 - lx) / a.viaje * tope, -.05, tope + .04), dt = Math.max(4, e.timeStamp - a.t) / 1000;
    a.v += ((o - a.o) / dt - a.v) * .4; a.o = o; a.t = e.timeStamp; meta = o;
    a.p.agarre.x = Math.max(0, lx); a.p.agarre.y = acota((q.y - a.y0) * .6, -H * .22, H * .03);
    return;
  }
  if (luz.dedo === e.pointerId || (e.pointerType === 'mouse' && !arrastre)) {
    const p = panoEn(q, 4); boca.classList.toggle('luz', !p);
    if (p && !calma.matches) { soplo = { p, x: p.lado ? W - q.x : q.x, y: q.y, vx: acota(e.movementX * (p.lado ? -1 : 1) * 60, -1500, 1500) }; caricias = .08; }
    apuntar(q);
  }
});

function apuntar(q) {
  luz.mx = acota(q.x, 0, W); luz.my = acota(q.y, 0, H); luz.manual = true;
  if (abierto) { luz.gestos = (luz.gestos || 0) + 1; if (luz.gestos > 12) luzMovida = true; }
}

function soltar(e) {
  if (luz.dedo === e.pointerId) luz.dedo = null;
  if (arrastre?.id !== e.pointerId) return;
  const a = arrastre; arrastre = null; a.p.agarre = null; boca.classList.remove('agarrando');
  const v = e.timeStamp - a.t > 90 ? 0 : a.v;
  mover(e.type !== 'pointercancel' ? a.o + acota(v, -3, 3) * .1 > tope * .55 : abierto);
}
boca.addEventListener('pointerup', soltar); boca.addEventListener('pointercancel', soltar);

$('cuerda').addEventListener('click', () => { Sonido.despertar(); mover(!abierto); });
$('sonido').addEventListener('click', () => { Sonido.alternar(!Sonido.activo); rotular(); guardar(); });
const rotular = () => $('sonido').setAttribute('aria-pressed', Sonido.activo);

const FOCO = { w: [0, -1], a: [-1, 0], s: [0, 1], d: [1, 0] };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const abre = ['ArrowRight', 'ArrowUp'].includes(e.key), cierra = ['ArrowLeft', 'ArrowDown'].includes(e.key), k = e.key.toLowerCase();
  if (abre || cierra) { e.preventDefault(); if (!e.repeat && !arrastre) { Sonido.despertar(); mover(abre); } }
  else if (FOCO[k]) teclas.add(k);
});
addEventListener('keyup', e => teclas.delete(e.key.toLowerCase()));
addEventListener('blur', () => teclas.clear());

// ---------- Movimiento ----------
function cambiarObra() { ensayada = false; indice = (indice + 1) % OBRAS.length; flores = []; montar(); guardar(); Sonido.golpe(55, .5); }

function avanzar(dt) {
  tiempo += dt; const quieto = calma.matches;
  let destino = meta;
  if (asomo > 0) { asomo -= dt; if (asomo < 1.2 && asomo > .55) destino = .17; } // al llegar, el telón se entreabre solo
  const n = 3, h = dt / n; caricias -= dt; if (caricias < 0) soplo = null;
  for (let i = 0; i < n; i++) for (const p of panos) {
    const mio = arrastre?.p === p, cae = destino < p.o;
    p.paso(h, destino, quieto ? 90 : mio ? 95 : arrastre ? 48 : cae ? 17 : 13, quieto ? 19 : mio ? 15 : arrastre ? 11 : 5.600, tiempo, quieto ? 0 : 1, soplo?.p === p ? soplo : null);
  }
  const o = (panos[0].o + panos[1].o) / 2;
  if (!ensayada && o > .24) ensayada = true;
  else if (ensayada && !abierto && !arrastre && o < .02) { if (vistas.has(indice)) cambiarObra(); else { ensayada = false; piezas.forEach((p, i) => { p.y0 = -UH - 60; p.vy = 0; p.posada = false; p.espera = i * .07; }); } }

  if (ensayada) for (const p of piezas) {
    if (quieto) { p.y0 = 0; p.posada = true; continue; }
    if ((p.espera -= dt) > 0) continue;
    if (p.cuelga) { p.vy += (-p.y0 * 34 - p.vy * 5.200) * dt; p.y0 += p.vy * dt; }
    else if (!p.posada) {
      p.vy += 1900 * dt; p.vy = Math.min(p.vy, 1050); p.y0 += p.vy * dt;
      if (p.y0 > 0) { p.y0 = 0; if (p.vy > 90) { if (p.vy > 300) Sonido.golpe(80 + p.z * 60, .22); p.vy *= -.26; } else { p.vy = 0; p.posada = true; } }
    }
  }
  for (const k of teclas) { luz.manual = true; luzMovida ||= abierto; luz.mx = acota(luz.mx + FOCO[k][0] * W * .55 * dt, 0, W); luz.my = acota(luz.my + FOCO[k][1] * H * .7 * dt, 0, H); }
  if (!luz.manual || arrastre) { luz.mx = W * (.5 + (quieto ? 0 : .17 * Math.sin(tiempo * .5))); luz.my = H * (.44 + (quieto ? 0 : .07 * Math.sin(tiempo * .8))); }
  const g = 1 - Math.exp(-dt * 9); luz.x += (luz.mx - luz.x) * g; luz.y += (luz.my - luz.y) * g;
  luz.f += (1 - luz.f) * Math.min(1, dt * 2);
  for (const f of flores) { f.vy += H * 1.25 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.va * dt; }
  if (flores.length) flores = flores.filter(f => f.vy < 0 || f.y < H + 30);
  Sonido.tela(panos[0].energia + panos[1].energia + Math.abs(panos[0].vo + panos[1].vo) * W * .3);
  $('pista').classList.toggle('fuera', o > .045 || !!arrastre || abierto);
  $('pista-luz').classList.toggle('fuera', !abierto || luzMovida || o < tope * .8);
}

/** Desplazamiento de la sombra de una pieza: siempre en sentido contrario al foco. */
function sombraDe(p) {
  const cx = W / 2 + p.x * s, cy = (p.y - p.h / 2) * s, k = .07 + p.z * .09, m = 46 * s;
  return { x: acota((cx - luz.x) * k, -m, m), y: acota((cy - luz.y) * k, -m * .7, m * .7) };
}

function dibujar() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.drawImage(fondo, 0, 0, W, H);
  const ladeo = (W / 2 - luz.x) / W;
  for (const p of piezas) {
    if (p.y0 < -UH - 40) continue;
    const w = (p.w + MARGEN * 2) * s, h = (p.h + MARGEN * 2) * s, x = W / 2 + p.x * s + ladeo * p.z * 16 * s, y = (p.y + p.y0) * s, alto = p.h * s;
    const giro = calma.matches ? 0 : p.cuelga ? Math.sin(tiempo * 1.1 + p.x) * .014 + acota(p.vy, -300, 300) * .00012 : p.mece ? Math.sin(tiempo * 1.2) * .022 * p.mece : 0;
    const eje = p.cuelga ? -alto - 200 * s : 0;
    ctx.save(); ctx.translate(x, y + eje); ctx.rotate(giro); ctx.translate(0, -eje);
    const so = sombraDe(p); ctx.globalAlpha = .56; ctx.drawImage(p.sombra, -w / 2 + so.x - w * .012, -alto - MARGEN * s + so.y - h * .012, w * 1.024, h * 1.024);
    p.cuerda = p.cuelga ? 1 : p.posada ? Math.max(0, (p.cuerda ?? 1) - .03) : 1;
    if (p.cuerda > 0) {
      ctx.globalAlpha = p.cuerda; ctx.strokeStyle = '#e8d3a4'; ctx.lineWidth = Math.max(1.200, 2 * s); ctx.beginPath();
      const sep = p.w > UW ? W * .32 : p.w * .2 * s; for (const l of [-1, 1]) { ctx.moveTo(l * sep, -H * 2); ctx.lineTo(l * sep, -alto * (p.cuelga ? .8 : .86)); } ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.drawImage(p.img, -w / 2, -alto - MARGEN * s, w, h); ctx.restore();
  }
  // El foco: un círculo cálido de borde casi nítido sobre una penumbra violácea.
  const r = Math.max(H * .37, W * .17), g = ctx.createRadialGradient(luz.x, luz.y, 0, luz.x, luz.y, r * 1.9);
  g.addColorStop(0, '#fffaf0'); g.addColorStop(.44, '#fff0d2'); g.addColorStop(.54, '#a98f92'); g.addColorStop(1, '#6b5a70');
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = .5; const b = ctx.createRadialGradient(luz.x, luz.y, 0, luz.x, luz.y, r); b.addColorStop(0, '#fff'); b.addColorStop(1, '#fff0'); ctx.fillStyle = b; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  // Sombra que el propio telón deja caer sobre el decorado.
  // Va por tramos inclinados que siguen la curva del borde.
  const largo = 78 * s, fundido = ctx.createLinearGradient(0, 0, largo, 0);
  [[0, 'c4'], [.25, '80'], [.5, '42'], [.75, '16'], [1, '00']].forEach(([k, a]) => fundido.addColorStop(k, '#12060c' + a));
  ctx.fillStyle = fundido;
  for (const p of panos) for (let j = 0; j < FILAS - 1; j++) {
    const y0 = Math.round(j / (FILAS - 1) * H * dpr), y1 = Math.round((j + 1) / (FILAS - 1) * H * dpr), a = p.x[j * COLS + COLS - 1], b = p.x[(j + 1) * COLS + COLS - 1], m = p.lado ? -1 : 1;
    ctx.setTransform(m * dpr, 0, m * (b - a) * dpr / (y1 - y0), 1, (p.lado ? W - a : a) * dpr, y0); ctx.fillRect(-20, 0, largo + 20, y1 - y0);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (const f of flores) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a); traza(ctx, P.turqO, 3, k => { k.moveTo(0, 0); k.lineTo(0, f.r * 3.2); }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; disco(ctx, f.c, Math.cos(a) * f.r * .6, Math.sin(a) * f.r * .6, f.r * .62); } disco(ctx, P.crema, 0, 0, f.r * .38); ctx.restore(); }
  pintor.pintar(panos, W, H, luz);
}

let antes = 0;
function bucle(t) { const dt = Math.min(.04, (t - antes) / 1000 || .016); antes = t; avanzar(dt); dibujar(); requestAnimationFrame(bucle); }

medir(); programa(); rotular();
new ResizeObserver(medir).observe(boca);
requestAnimationFrame(bucle);

// Lectura del estado, solo para pruebas.
window.telonBravo = { get estado() { return { abierto, o: panos.map(p => p.o), indice, ensayada, tope, luz: { x: luz.x, y: luz.y }, sombras: piezas.map(sombraDe), borde: panos.map(p => p.borde(.5)), bajoTela: panos.map(p => p.borde(1) - p.borde(0)), vistas: [...vistas] }; } };
