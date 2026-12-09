import Lenis from 'lenis';
import { lineas } from './lineas.js';

const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

if (!quieto) {
  const lenis = new Lenis({ lerp: 0.09 });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const d = $(a.getAttribute('href')); if (!d) return; e.preventDefault(); lenis.scrollTo(d, { offset: -10 });
  }));
}

/* ── HERO: capas a distinta velocidad ── */
const hero = $('#Home');
const titulo = $('.parallax__title');
const capas = $$('.capa[data-v]');
const fade = $('.parallax__fade');
function heroe() {
  const y = scrollY;
  if (y > hero.offsetHeight + innerHeight) return;
  titulo.style.transform = `translateY(${-y * 0.9}px)`;
  titulo.style.opacity = String(1 - lim((y - innerHeight * 0.45) / (innerHeight * 0.4)));
  capas.forEach((c) => { c.style.transform = `translateY(${-y * Number(c.dataset.v)}px)`; });
  fade.style.height = `calc(11rem + ${y * 0.7}px)`;
}

/* ── NAV: píldora activa con burbuja, modo claro ── */
const nav = $('#nav');
const items = $$('.nav__item[data-id]');
const activo = $('.nav__activo');
let actual = '';
function marcar(id) {
  if (id === actual) return; actual = id;
  items.forEach((i) => i.classList.toggle('es-activo', i.dataset.id === id));
  const el = items.find((i) => i.dataset.id === id) || items[0];
  activo.style.left = el.offsetLeft + 'px'; activo.style.width = el.offsetWidth + 'px';
}
const claro = $('#Portafolio');
function navegacion() {
  const m = scrollY + innerHeight * 0.4;
  let id = 'Home';
  items.forEach((i) => { const s = $('#' + i.dataset.id); if (s && s.getBoundingClientRect().top + scrollY <= m) id = i.dataset.id; });
  marcar(id);
  const r = claro.getBoundingClientRect();
  const z = $('#zoompal').getBoundingClientRect();
  const zBlanco = z.bottom > 40 && -z.top / (innerHeight * 1.3) > 0.62;
  nav.classList.toggle('claro', (r.top < 40 && r.bottom > 40) || zBlanco);
}

/* ── TRAYECTORIA: se ilumina el ítem bajo el cursor ── */
document.querySelectorAll('.tray__lista').forEach((lista) => {
  const items = [...lista.children];
  const activar = (el) => items.forEach((i) => i.classList.toggle('es-activo', i === el));
  activar(items[0]);
  items.forEach((i) => { i.addEventListener('pointerenter', () => activar(i)); i.addEventListener('focus', () => activar(i)); });
});
function trayectoria() {}

/* ── PALABRA: zoom a través de la letra I ── */
const zp = $('#zoompal');
const zpTxt = $('#zp-medida');
const zpClip = $('#zp-clip');
let zpGeo = null;
function medirPalabra() {
  const bb = zpTxt.getBBox();
  const i = zpTxt.textContent.indexOf('I');
  const c = zpTxt.getExtentOfChar(i);
  zpGeo = { wx: bb.x + bb.width / 2, wy: bb.y + bb.height / 2, ix: c.x + c.width / 2, iy: c.y + c.height * 0.5, w: bb.width };
}
function palabra() {
  if (!zpGeo) medirPalabra();
  const W = innerWidth, H = innerHeight;
  const r = zp.getBoundingClientRect();
  const p = lim(-r.top / (H * 1.3));
  const e = p * p * (3 - 2 * p);
  const s0 = (W * 0.86) / zpGeo.w, s1 = Math.max(W, H) * 1.6;
  const s = s0 * Math.pow(s1 / s0, e);
  const k = 1 - e;
  const dx = -s0 * (zpGeo.wx - zpGeo.ix) * k, dy = -s0 * (zpGeo.wy - zpGeo.iy) * k;
  zpClip.setAttribute('transform', `translate(${W / 2 + dx} ${H / 2 + dy}) scale(${s}) rotate(${-4 * Math.sin(Math.PI * p)}) translate(${-zpGeo.ix} ${-zpGeo.iy})`);
}
document.fonts?.ready.then(() => { zpGeo = null; palabra(); });
addEventListener('resize', () => { zpGeo = null; });

/* ── GALERÍA: fotos agrupadas que se dispersan con el scroll ── */
const gal = $('#Gallery');
const fotos = $$('.polaroid');
const destinos = fotos.map((_, i) => {
  const a = (i / fotos.length) * Math.PI * 2 + 0.4;
  return { x: Math.cos(a) * (innerWidth * 0.36), y: Math.sin(a) * (innerHeight * 0.34), r: (i % 2 ? 1 : -1) * (6 + (i * 7) % 12) };
});
function galeria() {
  const r = gal.getBoundingClientRect();
  const p = lim(-r.top / (gal.offsetHeight - innerHeight));
  const e = 1 - Math.pow(1 - p, 3);
  fotos.forEach((f, i) => {
    const d = destinos[i];
    f.style.setProperty('--tx', `${d.x * e}px`);
    f.style.setProperty('--ty', `${d.y * e}px`);
    f.style.setProperty('--rot', `${d.r * (0.4 + e)}deg`);
  });
}

let pend = false;
function cuadro() { pend = false; heroe(); navegacion(); trayectoria(); palabra(); galeria(); }
addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(cuadro); } }, { passive: true });
addEventListener('resize', cuadro);
cuadro();

/* ── APARECER ── */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: 0.2 });
$$('.aparece').forEach((el) => io.observe(el));

/* ── FOTO: capa revelada bajo el cursor + pista inicial ── */
const rev = $('#revelar');
if (rev) {
  const ob = new IntersectionObserver(([e]) => { if (e.isIntersecting) { rev.classList.add('pista'); rev.style.setProperty('--r', '999px'); setTimeout(() => { rev.classList.remove('pista'); rev.style.setProperty('--r', '0px'); }, 2400); ob.disconnect(); } }, { threshold: 0.5 });
  ob.observe(rev);
  rev.addEventListener('pointermove', (e) => {
    const b = rev.getBoundingClientRect();
    rev.style.setProperty('--mx', `${e.clientX - b.left}px`); rev.style.setProperty('--my', `${e.clientY - b.top}px`); rev.style.setProperty('--r', '110px');
  });
  rev.addEventListener('pointerleave', () => rev.style.setProperty('--r', '0px'));
}

/* ── CARPETAS: clic abre, clic en hoja navega ── */
const carpetasEls = $$('.gf-root');
const cerrarCarpetas = (excepto) => carpetasEls.forEach((g) => { if (g !== excepto) g.removeAttribute('data-open'); });
carpetasEls.forEach((g) => {
  g.addEventListener('pointermove', (e) => {
    const b = g.getBoundingClientRect();
    g.style.setProperty('--gf-px', ((e.clientX - b.left) / b.width - 0.5) * 2);
    g.style.setProperty('--gf-py', ((e.clientY - b.top) / b.height - 0.5) * 2);
  });
  g.addEventListener('pointerleave', () => { g.style.setProperty('--gf-px', 0); g.style.setProperty('--gf-py', 0); });
  const alternar = () => { const abierta = g.hasAttribute('data-open'); cerrarCarpetas(g); g.toggleAttribute('data-open', !abierta); $$('.gf-sheet', g).forEach((h) => (h.tabIndex = abierta ? -1 : 0)); };
  g.querySelector('.gf-hit').addEventListener('click', alternar);
  g.querySelector('.gf-key').addEventListener('click', alternar);
  $$('.gf-sheet', g).forEach((h) => h.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!g.hasAttribute('data-open')) return;
    if (h.dataset.modalHoja) { $('#' + h.dataset.modalHoja).showModal(); return; }
    abrirPestana(h.dataset.tabHoja); $('#Portafolio').scrollIntoView({ behavior: 'smooth' });
  }));
});
document.addEventListener('click', (e) => { if (!e.target.closest('.gf-root')) cerrarCarpetas(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarCarpetas(); });

/* ── PESTAÑAS ── */
function abrirPestana(id) {
  $$('.tab').forEach((t) => t.classList.toggle('es-activo', t.dataset.tab === id));
  $$('.panel').forEach((p) => p.classList.toggle('es-activo', p.dataset.panel === id));
}
$$('.tab').forEach((t) => t.addEventListener('click', () => abrirPestana(t.dataset.tab)));

/* ── CARRUSEL centrado con auto-avance ── */
const car = $('[data-carrusel]');
if (car) {
  const cards = $$('.card', car);
  let idx = 0, timer;
  const n = cards.length;
  const pintar = () => {
    const paso = Math.min(500, innerWidth * 0.36);
    cards.forEach((c, i) => {
      let d = i - idx; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
      c.style.setProperty('--x', `${d * paso}px`);
      c.style.setProperty('--s', d === 0 ? 1 : 0.84);
      c.style.setProperty('--o', Math.abs(d) > 1 ? 0 : 1);
      c.style.setProperty('--z', 10 - Math.abs(d));
      c.style.top = d === 0 ? '0px' : '30px';
    });
  };
  const ir = (k) => { idx = (idx + k + n) % n; pintar(); reiniciar(); };
  const reiniciar = () => { clearInterval(timer); if (!quieto) timer = setInterval(() => ir(1), 4500); };
  $('.carrusel__flecha--izq', car).onclick = () => ir(-1);
  $('.carrusel__flecha--der', car).onclick = () => ir(1);
  cards.forEach((c, i) => c.addEventListener('click', (e) => { if (!e.target.closest('.btn-det') && i !== idx) ir(i - idx); }));
  addEventListener('resize', pintar);
  pintar(); reiniciar();
}

/* ── MODALES ── */
$$('[data-modal]').forEach((b) => b.addEventListener('click', () => $('#' + b.dataset.modal).showModal()));
$$('dialog').forEach((d) => {
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-cerrar]')) d.close(); });
});

/* ── TOAST ── */
const toast = $('#toast');
const avisar = (m) => { toast.textContent = m; toast.classList.add('ver'); setTimeout(() => toast.classList.remove('ver'), 2600); };

/* ── CONTACTO (mailto) ── */
const cfg = window.__cfg || {};
$('#form-contacto')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const asunto = encodeURIComponent(`Portafolio — ${f.get('nombre')}`);
  const cuerpo = encodeURIComponent(`${f.get('mensaje')}\n\n${f.get('nombre')} · ${f.get('correo')}`);
  location.href = `mailto:${cfg.correo}?subject=${asunto}&body=${cuerpo}`;
  avisar(cfg.enviado);
});

/* ── COMENTARIOS: guardados en este navegador hasta conectar un backend ── */
const lista = $('#coment-lista');
const clave = 'comentarios-portafolio';
const leer = () => { try { return JSON.parse(localStorage.getItem(clave)) || []; } catch { return []; } };
function pintarComentarios() {
  const cs = leer();
  $('#n-coment').textContent = cs.length;
  if (!cs.length) return;
  lista.innerHTML = '';
  cs.slice().reverse().forEach((c) => { const li = document.createElement('li'); const b = document.createElement('b'); b.textContent = c.n; li.append(b, document.createTextNode(c.t)); lista.append(li); });
}
$('#form-coment')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const cs = leer(); cs.push({ n: String(f.get('nombre')).slice(0, 60), t: String(f.get('comentario')).slice(0, 500) });
  try { localStorage.setItem(clave, JSON.stringify(cs)); } catch {}
  e.target.reset(); pintarComentarios(); avisar(cfg.publicado);
});
pintarComentarios();

$$('[data-lineas]').forEach((sec) => lineas(sec, sec.dataset.lineas === 'claro' ? 'rgba(110,100,150,.26)' : 'rgba(170,160,230,.16)'));
