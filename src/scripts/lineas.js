// Curvas de nivel con efecto líquido bajo el cursor
const P = new Uint8Array(512);
(() => { const p = [...Array(256).keys()]; let s = 7; for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; })();
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
function grad(h, x, y) { const g = h & 7; const u = g < 4 ? x : y, v = g < 4 ? y : x; return ((g & 1) ? -u : u) + ((g & 2) ? -2 * v : 2 * v); }
function ruido(x, y) {
  const X = Math.floor(x) & 255, Y = Math.floor(y) & 255; x -= Math.floor(x); y -= Math.floor(y);
  const u = fade(x), v = fade(y), a = P[X] + Y, b = P[X + 1] + Y;
  const l1 = grad(P[a], x, y) + u * (grad(P[b], x - 1, y) - grad(P[a], x, y));
  const l2 = grad(P[a + 1], x, y - 1) + u * (grad(P[b + 1], x - 1, y - 1) - grad(P[a + 1], x, y - 1));
  return (l1 + v * (l2 - l1)) * 0.5;
}

const movil = matchMedia('(max-width: 767px), (pointer: coarse)').matches;

export function lineas(seccion, color) {
  const caja = document.createElement('div');
  caja.className = 'lineas';
  const cv = document.createElement('canvas');
  caja.append(cv);
  seccion.prepend(caja);
  const ctx = cv.getContext('2d');
  const PASO = innerWidth < 768 ? 22 : 14, NIVELES = 0.16, ESC = 1 / 520;
  let w = 0, h = 0, dpr = 1, visible = false;
  const raton = { x: -9999, y: -9999, sx: -9999, sy: -9999, f: 0, sf: 0 };

  function medir() {
    dpr = movil ? 1 : Math.min(devicePixelRatio || 1, 1.5);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function campo(x, y, oy, t) {
    const X = x * ESC, Y = (y + oy) * ESC;
    let v = ruido(X + t, Y) + 0.5 * ruido(X * 2.1 + 3.7, Y * 2.1 - t);
    if (raton.sf > 0.01) {
      const dx = x - raton.sx, dy = y - raton.sy, d2 = dx * dx + dy * dy;
      v += raton.sf * 0.55 * Math.exp(-d2 / 22000) * Math.cos(Math.sqrt(d2) / 26 - t * 40);
    }
    return v;
  }
  function dibujar(t) {
    const r = seccion.getBoundingClientRect();
    const oy = Math.max(0, -r.top);
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = color; ctx.lineWidth = 1;
    const cols = Math.ceil(w / PASO) + 1, filas = Math.ceil(h / PASO) + 1;
    const g = new Float32Array(cols * filas);
    for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) g[j * cols + i] = campo(i * PASO, j * PASO, oy, t) / NIVELES;
    ctx.beginPath();
    for (let j = 0; j < filas - 1; j++) for (let i = 0; i < cols - 1; i++) {
      const a = g[j * cols + i], b = g[j * cols + i + 1], c = g[(j + 1) * cols + i + 1], d = g[(j + 1) * cols + i];
      const lo = Math.ceil(Math.min(a, b, c, d)), hi = Math.floor(Math.max(a, b, c, d));
      for (let n = lo; n <= hi; n++) {
        const x = i * PASO, y = j * PASO, p = [];
        if ((a < n) !== (b < n)) p.push(x + PASO * (n - a) / (b - a), y);
        if ((b < n) !== (c < n)) p.push(x + PASO, y + PASO * (n - b) / (c - b));
        if ((c < n) !== (d < n)) p.push(x + PASO * (n - d) / (c - d), y + PASO);
        if ((d < n) !== (a < n)) p.push(x, y + PASO * (n - a) / (d - a));
        if (p.length >= 4) { ctx.moveTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); }
        if (p.length === 8) { ctx.moveTo(p[4], p[5]); ctx.lineTo(p[6], p[7]); }
      }
    }
    ctx.stroke();
  }
  let corriendo = false, ultimoOy = -1, t = 0;
  function pedir() { if (!corriendo && visible) { corriendo = true; requestAnimationFrame(ciclo); } }
  function ciclo() {
    corriendo = false;
    if (!visible) return;
    raton.sx += (raton.x - raton.sx) * 0.12; raton.sy += (raton.y - raton.sy) * 0.12;
    raton.sf += (raton.f - raton.sf) * 0.06;
    raton.f *= 0.985;
    const oy = movil ? 0 : Math.max(0, -seccion.getBoundingClientRect().top);
    const activo = raton.sf > 0.01 || raton.f > 0.01;
    if (activo) t += 0.0006;
    if (activo || oy !== ultimoOy) { dibujar(t); ultimoOy = oy; }
    if (activo) pedir();
  }
  if (!movil) addEventListener('scroll', pedir, { passive: true });
  addEventListener('pointermove', (e) => {
    const b = cv.getBoundingClientRect();
    if (e.clientY < b.top || e.clientY > b.bottom) return;
    if (movil) return;
    raton.x = e.clientX - b.left; raton.y = e.clientY - b.top; raton.f = 1; pedir();
    if (raton.sx < -999) { raton.sx = raton.x; raton.sy = raton.y; }
  }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; ultimoOy = -1; pedir(); }).observe(seccion);
  addEventListener('resize', () => { medir(); ultimoOy = -1; pedir(); });
  medir();
}
