import Lenis from 'lenis';
import { lineas } from './lineas.js';

const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

let lenis = null;
if (!quieto) {
  lenis = new Lenis({ lerp: 0.09 });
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
  const zBlanco = zpEstado === 'blanco' && z.bottom > 40 && z.top < 40;
  nav.classList.toggle('nav--claro', (r.top < 40 && r.bottom > 40) || zBlanco);
}

/* ── TRAYECTORIA: se ilumina el ítem bajo el cursor ── */
document.querySelectorAll('.tray__lista').forEach((lista) => {
  const items = [...lista.children];
  const activar = (el) => items.forEach((i) => i.classList.toggle('es-activo', i === el));
  activar(items[0]);
  items.forEach((i) => { i.addEventListener('pointerenter', () => activar(i)); i.addEventListener('focus', () => activar(i)); });
});
function trayectoria() {}

/* ── PALABRA: zoom a la letra I, disparado al llegar ── */
const zp = $('#zoompal');
const zpStage = $('.zoompal__stage');
const zpWord = $('#zp-palabra');
let zpEstado = 'oscuro', zpAnimando = false, ultimoY = scrollY;
function geometriaI() {
  zpWord.style.transform = 'none';
  const nodo = zpWord.firstChild, i = nodo.textContent.indexOf('I');
  const rg = document.createRange(); rg.setStart(nodo, i); rg.setEnd(nodo, i + 1);
  const ri = rg.getBoundingClientRect(), rw = zpWord.getBoundingClientRect();
  const cx = ri.left + ri.width / 2, cy = ri.top + ri.height * 0.55;
  zpWord.style.transformOrigin = `${cx - rw.left}px ${cy - rw.top}px`;
  const zr = zpStage.getBoundingClientRect();
  return { dx: zr.left + zr.width / 2 - cx, dy: zr.top + zr.height / 2 - cy, s: (Math.max(innerWidth, innerHeight) * 2.4) / (ri.width * 0.4) };
}
let zpTop = 0;
function fijar() { if (lenis) lenis.scrollTo(zpTop, { immediate: true, force: true }); scrollTo(0, zpTop); }
const frenar = (e) => e.preventDefault();
const teclas = (e) => { if ([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) e.preventDefault(); };
function bloquear(si) {
  const op = { passive: false };
  if (si) {
    fijar(); lenis?.stop();
    addEventListener('wheel', frenar, op); addEventListener('touchmove', frenar, op); addEventListener('keydown', teclas);
    return;
  }
  removeEventListener('wheel', frenar, op); removeEventListener('touchmove', frenar, op); removeEventListener('keydown', teclas);
  lenis?.start(); fijar();
}
function zoomPalabra(adelante) {
  zpAnimando = true;
  zpTop = Math.round(zp.getBoundingClientRect().top + scrollY);
  bloquear(true);
  if (!adelante) zpStage.classList.remove('es-blanco');
  const g = geometriaI();
  const cuadros = [
    { transform: 'translate(0px,0px) scale(1) rotate(0deg)' },
    { transform: `translate(${g.dx * 0.5}px,${g.dy * 0.5}px) scale(${Math.sqrt(g.s) * 0.8}) rotate(-4deg)`, offset: 0.55 },
    { transform: `translate(${g.dx}px,${g.dy}px) scale(${g.s}) rotate(0deg)` },
  ];
  const anim = zpWord.animate(cuadros, { duration: 1300, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'both', direction: adelante ? 'normal' : 'reverse' });
  anim.onfinish = () => {
    zpEstado = adelante ? 'blanco' : 'oscuro';
    zpStage.classList.toggle('es-blanco', adelante);
    if (!adelante) { anim.cancel(); zpWord.style.transform = ''; }
    navegacion();
    setTimeout(() => { bloquear(false); zpAnimando = false; ultimoY = scrollY; }, 80);
  };
}
function palabra() {
  const y = scrollY, baja = y > ultimoY, sube = y < ultimoY; ultimoY = y;
  if (zpAnimando) return;
  const r = zp.getBoundingClientRect(), H = innerHeight;
  if (zpEstado === 'oscuro' && r.bottom <= 0) { zpEstado = 'blanco'; zpStage.classList.add('es-blanco'); return; }
  if (zpEstado === 'blanco' && r.top >= H) { zpEstado = 'oscuro'; zpStage.classList.remove('es-blanco'); zpWord.getAnimations().forEach((a) => a.cancel()); zpWord.style.transform = ''; return; }
  if (quieto) { const b = r.top < H * 0.3; zpEstado = b ? 'blanco' : 'oscuro'; zpStage.classList.toggle('es-blanco', b); return; }
  if (zpEstado === 'oscuro' && baja && r.top <= H * 0.15 && r.top > -H * 0.6) zoomPalabra(true);
  else if (zpEstado === 'blanco' && sube && r.top >= -H * 0.15 && r.top < H * 0.6) zoomPalabra(false);
}

/* ── GALERÍA: fotos agrupadas que se dispersan con el scroll ── */
const gal = $('#Gallery');
const fotos = $$('.polaroid');
const destinos = fotos.map((_, i) => {
  const a = (i / fotos.length) * Math.PI * 2 + 0.4;
  return { x: Math.cos(a) * (innerWidth * 0.36), y: Math.sin(a) * (innerHeight * 0.34), r: (i % 2 ? 1 : -1) * (6 + (i * 7) % 12) };
});
function galeria() {
  const r = gal.getBoundingClientRect();
  if (r.bottom < -100 || r.top > innerHeight + 100) return;
  const p = lim(-r.top / (gal.offsetHeight - innerHeight));
  const e = 1 - Math.pow(1 - p, 3);
  fotos.forEach((f, i) => {
    const d = destinos[i];
    f.style.transform = `translate3d(${(d.x * e).toFixed(1)}px,${(d.y * e).toFixed(1)}px,0) rotate(${(d.r * (0.4 + e)).toFixed(2)}deg)`;
  });
}

let pend = false;
function cuadro() { pend = false; heroe(); palabra(); navegacion(); galeria(); }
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

/* ── CONTACTO: FormSubmit ── */
const cfg = window.__cfg || {};
const fc = $('#form-contacto');
fc?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!fc.reportValidity()) return;
  const f = new FormData(fc);
  if (f.get('_honey')) return;
  const boton = $('.btn-enviar', fc); const txt = boton.textContent;
  boton.disabled = true; boton.textContent = cfg.enviando;
  try {
    const r = await fetch(`https://formsubmit.co/ajax/${cfg.correo}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ nombre: f.get('nombre'), email: f.get('correo'), mensaje: f.get('mensaje'), _subject: `Portafolio: mensaje de ${f.get('nombre')}`, _template: 'table', _captcha: 'false' }),
    });
    if (!r.ok) throw new Error();
    fc.reset(); avisar(cfg.enviado);
  } catch { avisar(cfg.fallo); }
  boton.disabled = false; boton.textContent = txt;
});
$$('[data-lineas]').forEach((sec) => lineas(sec, sec.dataset.lineas === 'claro' ? 'rgba(110,100,150,.26)' : 'rgba(170,160,230,.16)'));
