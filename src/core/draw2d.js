// 3B açılamayan tarayıcılar için düz (Canvas 2D) çizim parçaları
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const TAU = Math.PI * 2;
export function circ(g, x, y, r, fill, stroke, lw = 2) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } }
export function poly(g, pts, fill, stroke, lw = 2) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } }
export function line(g, x1, y1, x2, y2, c, w = 2) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
export function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16); const f = (v) => Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// Beyaz, köşeli, atkılı figür. (x,y) ayak ucu; s=1 iken 66 birim boy.
export function fig(g, x, y, s, o = {}) {
  const { dir = 1, t = 0, run = 0, scarf = '#d83a34', air = 0, crouch = 0, antler, arm = null, arm2 = null, lean = 0, ink = 0, sit = 0, sleep = 0 } = o;
  const A = ink ? '#fff' : '#f7f5f4', B = '#d6d2d8', C = '#b9b4c0';
  g.save(); g.translate(x, y); g.scale(s * dir, s); g.rotate(lean);
  const ph = t * 11, sw = air ? 0.7 : Math.sin(ph) * run, bob = air ? 0 : run ? Math.abs(Math.cos(ph)) * 2.2 * run : Math.sin(t * 2.2) * 0.7;
  const hip = -22 + crouch * 12 + (sit ? 8 : 0), up = hip - 24 - bob + crouch * 6;
  const leg = (k, c) => {
    g.strokeStyle = c; g.lineWidth = 7; g.lineCap = 'butt'; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(k * 2.5, hip - 2);
    if (sit) { g.lineTo(12 + k * 2, hip + 1); g.lineTo(12 + k * 3, 0); } else { const f = k * sw * 13; g.lineTo(f * 0.5 + 2 * run, hip / 2 - (air ? 4 : 0)); g.lineTo(f, air ? -4 - k * 4 : -Math.max(0, k * Math.cos(ph)) * 5 * run); }
    g.stroke(); g.fillStyle = c; const fx = sit ? 12 + k * 3 : k * sw * 13, fy = sit ? 0 : air ? -4 - k * 4 : -Math.max(0, k * Math.cos(ph)) * 5 * run; g.fillRect(fx - 3.5, fy - 4, 10, 4);
  };
  const hand = (k, ang, c) => { g.save(); g.translate(k * 1.5, up + 5); g.rotate(ang); g.fillStyle = c; g.beginPath(); g.moveTo(-3, 0); g.lineTo(3, 0); g.lineTo(2.6, 19); g.lineTo(-2.6, 19); g.fill(); g.restore(); };
  hand(-1, arm2 ?? (air ? -2.2 : -sw * 0.9), C); leg(-1, B);
  // atkı kuyruğu
  const wv = Math.sin(t * 7) * 3, L = 16 + run * 12 + (air ? 8 : 0), dy = (1 - Math.min(1, run + (air ? 0.7 : 0))) * 16;
  g.fillStyle = shade(scarf, -0.18); g.beginPath(); g.moveTo(-3, up - 1); g.quadraticCurveTo(-L * 0.5, up - 3 + dy * 0.4 + wv, -L, up + 1 + dy - wv); g.lineTo(-L + 1, up + 8 + dy - wv); g.quadraticCurveTo(-L * 0.5, up + 5 + dy * 0.4 + wv, -3, up + 5); g.fill();
  poly(g, [[-6, up + 1], [6, up + 1], [8.5, hip + 3], [-8.5, hip + 3]], A); poly(g, [[-6, up + 1], [-1, up + 1], [-2, hip + 3], [-8.5, hip + 3]], B);
  leg(1, A);
  // kafa
  const hy = up - 12, hr = 11;
  poly(g, [[-8, hy - 7], [-1, hy - hr - 1.5], [6, hy - 9], [9.5, hy - 1], [8, hy + 7], [2, hy + 10.5], [-6, hy + 9], [-10, hy + 1]], A);
  poly(g, [[-8, hy - 7], [-1, hy - hr - 1.5], [-2, hy], [-6, hy + 9], [-10, hy + 1]], B);
  g.fillStyle = '#17151c';
  if (sleep) { g.fillRect(1, hy, 4, 1.4); g.fillRect(6.6, hy, 3, 1.4); } else for (const ex of [2.2, 7]) { g.beginPath(); g.ellipse(ex, hy - 0.5, 1.5, 2.9, 0, 0, TAU); g.fill(); }
  g.fillStyle = scarf; g.beginPath(); g.roundRect(-8, up - 4, 16, 7, 2.5); g.fill(); g.fillStyle = shade(scarf, 0.25); g.fillRect(-1, up - 4, 8, 2.4);
  hand(1, arm ?? (air ? 2.4 : sw * 0.9), '#ebe8ec');
  if (antler) {
    g.strokeStyle = antler === true ? '#c22f45' : antler; g.lineWidth = 3.2; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 4, hy - 10); g.lineTo(k * 7, hy - 18); g.lineTo(k * 14, hy - 22); g.moveTo(k * 7, hy - 18); g.lineTo(k * 6, hy - 26); g.moveTo(k * 10.5, hy - 20); g.lineTo(k * 12, hy - 28); g.stroke(); }
  }
  g.restore();
}

export function mum(g, x, y, s, t = 0, color = '#d83a34', lit = true, parla = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  if (lit) { const gl = g.createRadialGradient(0, -34, 2, 0, -34, 46); gl.addColorStop(0, `rgba(255,205,110,${0.75 * parla})`); gl.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = gl; g.fillRect(-46, -80, 92, 92); }
  g.fillStyle = color; g.fillRect(-5, -24, 10, 24); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 3; i++) poly(g, [[-5, -5 - i * 8], [5, -9 - i * 8], [5, -6 - i * 8], [-5, -2 - i * 8]]), g.fill();
  line(g, 0, -24, 0, -28, '#3a2c20', 1.4);
  if (lit) { const f = Math.sin(t * 13) * 1.2; g.fillStyle = '#ffb02e'; g.beginPath(); g.moveTo(f, -44); g.quadraticCurveTo(7, -31, 0, -26); g.quadraticCurveTo(-7, -31, f, -44); g.fill(); g.fillStyle = '#fff3c4'; g.beginPath(); g.ellipse(0, -31, 2, 4, 0, 0, TAU); g.fill(); }
  g.restore();
}
