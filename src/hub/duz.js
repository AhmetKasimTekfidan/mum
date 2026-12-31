// 3B'siz koridor: hub.js ile aynı arayüz, Canvas 2D ile çizilir. WebGL açılamayınca kullanılır.
import { TABLOLAR, KARELER } from '../content/memories.js';
import { fotoURL } from '../content/foto.js';
import { input } from '../core/input.js';
import { save, persist } from '../core/save.js';
import { sfx } from '../core/audio.js';
import { SAHNE } from '../content/sahne.js';
import { HAVA } from './hava.js';
import { clamp, lerp, TAU, circ, poly, line, shade, fig, mum } from '../core/draw2d.js';

const ADIM = 10.5, ILK = -9, SON = ILK - 13 * ADIM - 5, GOZ = 2.35;
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const karis = (a, b, k) => { const p = (h, i) => parseInt(h.slice(i, i + 2), 16); return `rgb(${[1, 3, 5].map((i) => Math.round(lerp(p(a, i), p(b, i), k)))})`; };
const KONFETI = ['#d83a34', '#f0c419', '#2f8fd0', '#4b9b76', '#ffffff'];

export async function createHub(cv) {
  const g = cv.getContext('2d'), sizes = await fetch('./foto/olcu.json').then((r) => r.json());
  let W = 1, Hh = 1, dpr = 1, X = 4, dar = false;
  const H = { x: 0, z: Math.min(2, save.z || 2), vx: 0, vz: 0, sp: 0, dir: 1, step: 0 };
  const S = { mode: 'giris', t: 0, night: 0, nightT: 0, focus: null, party: 0, dive: null, guests: 0, yukari: 0 }; const cam = { x: 0, z: 9 };
  const kare = (foto, w, h, big, i) => { const [pw, ph] = sizes[foto], k = Math.min(w / pw, h / ph); return { foto, w: pw * k, h: ph * k, big, i, img: null, on: 0, yak: 0 }; };
  const secs = TABLOLAR.map((t, i) => ({ i, t, z: ILK - i * ADIM, side: i % 2 ? -1 : 1, rev: 0, big: kare(t.foto, 3.7, 2.9, true, i), leke: Array.from({ length: 120 }, (_, j) => { const q = j / 120 * TAU; return 0.88 + Math.sin(q * 3 + i) * 0.09 + Math.sin(q * 7 + i * 3) * 0.06 + Math.sin(q * 17 + i * 5) * 0.035 + Math.sin(q * 41 + i) * 0.022; }), small: [0, 1, 2].map((j) => Object.assign(kare(KARELER[i * 3 + j][0], 1.6, 1.6, false, i), { j, text: KARELER[i * 3 + j][1] })) }));
  const frames = secs.flatMap((s) => [s.big, ...s.small]); const mumlar = TABLOLAR.map((t) => ({ c: t.renk[0], lit: 1, var: false })); let konf = [], duman = [];
  function layout() { dar = W / Hh < 0.85; X = dar ? 1.9 : 3.7; for (const s of secs) { Object.assign(s.big, { x: s.side * X, z: s.z, y: s.big.h / 2 + 0.6 }); s.small.forEach((f, j) => Object.assign(f, { x: -s.side * (X + (j % 2) * 0.5), z: s.z + 2.7 - j * 2.7, y: 1.5 + (j === 1 ? 0.35 : 0) })); } }
  const bitti = (i) => save.done.includes(TABLOLAR[i].id);
  function refresh() { mumlar.forEach((m, i) => { m.var = i < save.done.length; }); secs.forEach((s) => { s.done = bitti(s.i); }); }
  layout(); refresh();
  const ufuk = () => Hh * lerp(dar ? 0.36 : 0.4, dar ? 0.27 : 0.33, S.yukari), F = () => Math.min(Hh * 1.05, W * 1.5); const pr = (x, y, z) => { const k = F() / Math.max(0.3, cam.z - z); return [W / 2 + (x - cam.x) * k, ufuk() + (GOZ - y) * k, k]; };

  function yakin() { let b = null, bd = 9; for (const f of frames) { const d = Math.hypot((f.x - H.x) * 0.55, f.z + (f.big ? 1.9 : 1.5) - H.z) - (f.big ? 0.8 : 0); if (d < (f.big ? 1.9 : 1.55) && d < bd) { bd = d; b = f; } } return H.z < SON + 5.4 ? { cake: true } : b; }
  function update(dt) {
    S.t += dt; const yur = S.mode === 'yuru'; let ix = yur ? input.x : 0, iy = yur ? input.y : 0; const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; } const sp = input.held('c') ? 6.4 : input.touch ? 3.2 + 1.4 * Math.max(0, (l - 0.86) / 0.14) : 4.2;
    H.vx = damp(H.vx, ix * sp, 9, dt); H.vz = damp(H.vz, iy * sp, 9, dt); H.x += H.vx * dt; H.z += H.vz * dt; if (yur) { const m = X - 0.7; H.x = clamp(H.x, -m, m); H.z = clamp(H.z, SON + 2.9, 5); } H.sp = Math.hypot(H.vx, H.vz); if (Math.abs(H.vx) > 0.4) H.dir = Math.sign(H.vx); H.step += H.sp * dt; if (H.step > 1.15) { H.step = 0; if (yur) sfx('adim'); }
    if (yur) S.focus = yakin(); const f = S.focus; const final = S.mode === 'final'; cam.x = damp(cam.x, final || f?.cake ? 0 : f ? lerp(H.x, f.x, dar ? 0.72 : 0.45) : H.x * 0.8, 3, dt); cam.z = damp(cam.z, final ? SON + (dar ? 9.5 : 7.4) : H.z + (dar ? 6.6 : 5.6), 5, dt); S.night = damp(S.night, S.nightT, 1.5, dt); S.yukari = damp(S.yukari, f && !final ? 1 : 0, 3, dt);
    for (const s of secs) { const y = Math.max(0, 1 - Math.hypot(s.big.x - H.x, s.z - H.z) / 7.5); s.rev = damp(s.rev, s.done ? 1 : y * 0.7, 2.4, dt); }
    for (const q of frames) { const d = H.z - q.z; if (d < 32 && d > -12 && !q.img) { q.img = new Image(); q.img.src = fotoURL(q.foto); } else if ((d > 60 || d < -40) && q.img) { q.img = null; q.on = 0; } if (q.img?.complete && q.img.naturalWidth) q.on = damp(q.on, 1, 5, dt); q.yak = damp(q.yak, f === q || (q.big && bitti(q.i)) ? 1 : Math.abs(d) < 7 ? 0.75 : 0.35, 4, dt); }
    for (const c of konf) { c.vy = Math.max(-1.4, c.vy - 5 * dt); c.x += c.vx * dt; c.y += c.vy * dt; c.vx *= 0.985; if (c.y < 0) { if (S.party) c.y = 6 + Math.random() * 2; else c.y = 0; } } for (const d of duman) d.t += dt; duman = duman.filter((d) => d.t < 2.2);
    if (S.dive) { S.dive.k = Math.min(1, S.dive.k + dt / 0.95); if (S.dive.k >= 1) { const r = S.dive.res; if (S.dive.out) { S.dive = null; S.mode = 'yuru'; } if (r && !r.ok) { r.ok = 1; r(); } } }
  }

  function tablo(f) {
    const [x, y, k] = pr(f.x, f.y, f.z), w = f.w * k, h = f.h * k, b = (f.big ? 0.15 : 0.08) * k; if (x + w / 2 < -40 || x - w / 2 > W + 40 || cam.z - f.z < 1.2) return; const [, gy] = pr(f.x, 0, f.z); g.fillStyle = 'rgba(44,33,64,.16)'; g.beginPath(); g.ellipse(x + w * 0.12, gy, w * 0.55, Math.max(2, 0.09 * k), 0, 0, TAU); g.fill(); const c = f.big ? '#5b3b2a' : '#2c2733';
    if (f.big) for (const s of [-1, 1]) poly(g, [[x + s * w * 0.3 - 0.05 * k, y + h / 2], [x + s * w * 0.3 + 0.05 * k, y + h / 2], [x + s * w * 0.34 + 0.05 * k, gy], [x + s * w * 0.34 - 0.05 * k, gy]], shade(c, -0.15));
    g.fillStyle = c; g.fillRect(x - w / 2 - b, y - h / 2 - b, w + b * 2, h + b * 2); g.fillStyle = '#edeaec'; g.fillRect(x - w / 2, y - h / 2, w, h); if (f.on > 0.02) { g.globalAlpha = f.on * f.yak; g.drawImage(f.img, x - w / 2, y - h / 2, w, h); g.globalAlpha = 1; }
  }
  const boy = (k) => 1.72 * k / 66;
  function pasta() {
    const [x, y, k] = pr(0, 0, SON); if (cam.z - SON > 60) return; const el = (yy, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y - yy * k, r * k, r * k * 0.24, 0, 0, TAU); g.fill(); }; const n = S.night;
    TABLOLAR.slice(0, 10).forEach((t, i) => { const a = i / 9, bx = x + (a - 0.5) * 9 * k, by = y - (2.6 + (i % 3) * 0.5 + Math.sin(S.t + i) * 0.05) * k; line(g, bx, by, bx + Math.sin(S.t + i) * 3, y, '#8b8593', 1.3); g.fillStyle = t.renk[0]; g.beginPath(); g.ellipse(bx, by, 0.32 * k, 0.39 * k, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(bx - 0.11 * k, by - 0.15 * k, 0.06 * k, 0.1 * k, 0.5, 0, TAU); g.fill(); });
    if (S.guests) for (let i = 0; i < S.guests; i++) { const a = S.guests > 1 ? i / (S.guests - 1) : 0.5; fig(g, x + (a - 0.5) * 6.6 * k, y - (S.party ? Math.abs(Math.sin(S.t * 5 + i)) * 0.16 * k : 0) - 0.1 * k, boy(k * 0.94), { t: S.t + i, dir: a < 0.5 ? 1 : -1, scarf: TABLOLAR[i].renk[0], antler: i === 8 ? '#c22f45' : null, arm: 0.4, arm2: S.party ? -2.6 + Math.sin(S.t * 6 + i) * 0.4 : i % 3 ? -0.3 : -2.6 }); }
    el(0.04, 0.85, '#cfc8d0'); g.fillStyle = '#d8d2d6'; g.fillRect(x - 0.2 * k, y - 0.82 * k, 0.4 * k, 0.8 * k); el(0.8, 1.75, '#ffffff');
    const kat = (r, y0, h, c, ic) => { g.fillStyle = c; g.fillRect(x - r * k, y - (y0 + h) * k, r * 2 * k, h * k); el(y0, r, c); g.fillStyle = 'rgba(60,30,50,.1)'; g.fillRect(x + r * 0.45 * k, y - (y0 + h) * k, r * 0.55 * k, h * k); g.fillStyle = ic; for (let i = 0; i < 13; i++) { const q = -1 + (i + 0.5) / 6.5; g.beginPath(); g.roundRect(x + q * r * k - 0.05 * k, y - (y0 + h) * k, 0.1 * k, (0.16 + ((i * 7) % 5) * 0.05 + 0.2 * r * Math.sqrt(1 - q * q)) * k, 0.05 * k); g.fill(); } el(y0 + h, r * 1.03, ic); };
    const M = (i, xx, yy) => { const m = mumlar[i]; if (m.var) { mum(g, x + xx * k, y - yy * k, 0.017 * k, S.t + i, m.c, m.lit > 0.05, 0.3); m.px = x + xx * k; m.py = y - yy * k - 0.6 * k; } };
    kat(1.32, 0.85, 0.62, '#f7e6d6', '#c9302b'); kat(0.94, 1.47, 0.52, '#fbf3ea', '#e98a80'); kat(0.6, 1.99, 0.44, '#f7e6d6', '#c9302b'); for (let i = 0; i < 5; i++) M(i, (i - 2) * 0.22, 2.42 - (i % 2) * 0.05); for (let i = 5; i < 13; i++) M(i, (i < 9 ? -0.87 + (i - 5) * 0.08 : 0.63 + (i - 9) * 0.08), 1.95 - ((i - 5) % 4) * 0.045);
    for (const [s, c, r, q] of [[0.7, '#2b74c9', '#fff', -2.5], [0.48, '#f0c419', '#22357a', -1.85], [0.62, '#4b9b76', '#f6e7b0', 2.4], [0.42, '#d63a4a', '#fff', 1.8]]) { const gx = x + q * k, w = s * k; g.fillStyle = c; g.fillRect(gx - w / 2, y - w * 0.8 + 0.25 * k, w, w * 0.8); g.fillStyle = r; g.fillRect(gx - w * 0.09, y - w * 0.8 + 0.25 * k, w * 0.18, w * 0.8); circ(g, gx - w * 0.12, y - w * 0.86 + 0.25 * k, w * 0.12, r); circ(g, gx + w * 0.12, y - w * 0.86 + 0.25 * k, w * 0.12, r); }
    if (n > 0.05) { const q = mumlar.reduce((a, m) => a + (m.var ? Math.max(0, m.lit) : 0), 0) / 13; if (q > 0.02) { const r = 6 * k, w = g.createRadialGradient(x, y - 2.6 * k, 0, x, y - 2.6 * k, r); w.addColorStop(0, `rgba(255,190,90,${0.36 * q * n})`); w.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = w; g.fillRect(0, 0, W, Hh); } }
    for (const d of duman) circ(g, d.x + Math.sin(d.t * 4) * 5, d.y - d.t * 42, 5 + d.t * 11, `rgba(215,208,224,${0.32 * (1 - d.t / 2.2)})`);
  }

  function render() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); const n = S.night, u = ufuk(), s0 = secs.reduce((a, s) => (Math.abs(s.z - H.z) < Math.abs(a.z - H.z) ? s : a)); const gk = g.createLinearGradient(0, 0, 0, u); gk.addColorStop(0, karis('#b4adbb', '#0d0a1c', n)); gk.addColorStop(1, karis('#fcfaf8', '#2b1f3f', n)); g.fillStyle = gk; g.fillRect(0, 0, W, u + 1); const tk = g.createLinearGradient(0, 0, 0, u); tk.addColorStop(0, s0.t.renk[1]); tk.addColorStop(1, `${s0.t.renk[1]}00`); g.globalAlpha = 0.2 * (1 - n); g.fillStyle = tk; g.fillRect(0, 0, W, u); g.globalAlpha = 1; g.fillStyle = karis('#fdfcfb', '#372a4c', n); g.fillRect(0, u, W, Hh - u);
    if (S.mode === 'giris') { const s = Hh * (dar ? 0.36 : 0.52) / 66, x = W * (dar ? 0.5 : 0.7), y = Hh * (dar ? 0.93 : 0.82); g.fillStyle = 'rgba(44,33,64,.16)'; g.beginPath(); g.ellipse(x - 20 * s, y, 34 * s, 5 * s, 0, 0, TAU); g.fill(); fig(g, x, y, s, { t: S.t, dir: -1, arm: 0.2, arm2: -2.6 + Math.sin(S.t * 7) * 0.3 }); return; }
    // zemin lekeleri
    const leke = (cx, cz, r, c, a) => { if (r < 0.3 || cam.z - cz < -r) return; const p = a.map((m, j) => { const q = j / a.length * TAU; return pr(cx + Math.cos(q) * r * m * 1.15, 0, Math.min(cam.z - 0.8, cz + Math.sin(q) * r * m)); }); poly(g, p, c); }; for (const s of [...secs].reverse()) if (cam.z - s.z < 50 && s.rev > 0.05) { g.globalAlpha = s.done ? 1 : 0.35; leke(s.side * (X - 0.7), s.z + 0.7, s.rev * 4.3, shade(s.t.renk[0], n ? -n * 0.6 : 0), s.leke); g.globalAlpha *= 0.55; leke(s.side * (X - 1.6), s.z + 1.3, s.rev * 1.5, shade(s.t.renk[1], n ? -n * 0.6 : 0), s.leke); g.globalAlpha = 1; } if (cam.z - SON < 60) leke(0, SON, 5, shade('#e9a9a0', n ? -n * 0.6 : 0), secs[3].leke);
    // uzaktan yakına: tablolar, mumlar, arkadaşlar, pasta, kahraman
    const L = []; for (const f of frames) if (f.z < cam.z - 1.2 && cam.z - f.z < 70) L.push([f.z, () => tablo(f)]); for (const s of secs) if (s.done && s.z < cam.z - 2 && cam.z - s.z < 45) L.push([s.z + 0.5, () => { const w = s.big.w / 2 + 0.45, [x, y, k] = pr(s.big.x + s.side * w * (dar ? -1 : 1), 0, s.z + 0.5); mum(g, x, y, 0.02 * k, S.t + s.i, s.t.renk[0], true, 0.4); const [a, b, q] = pr(s.big.x - s.side * (w + 0.2), 0, s.z + 0.5); const yk = Math.abs(H.z - s.z) < 5; if (!dar) fig(g, a, b, boy(q), { t: S.t + s.i, dir: s.side > 0 ? -1 : 1, scarf: s.t.renk[0], arm: 0.2, arm2: yk ? -2.6 + Math.sin(S.t * 8) * 0.3 : -0.2 }); }]); L.push([SON, pasta]);
    L.push([H.z, () => { const [x, y, k] = pr(H.x, 0, H.z); g.fillStyle = 'rgba(44,33,64,.2)'; g.beginPath(); g.ellipse(x + 0.1 * k, y, 0.4 * k, 0.08 * k, 0, 0, TAU); g.fill(); fig(g, x, y, boy(k), { t: S.t, dir: H.dir, run: Math.min(1, H.sp / 5), arm2: S.party ? -2.6 + Math.sin(S.t * 6) * 0.4 : null }); if (S.focus?.foto && S.mode === 'yuru') { const q = 0.1 * k, hy = y - 2 * k; g.beginPath(); g.moveTo(x, hy + q); g.bezierCurveTo(x - q * 2.2, hy - q * 0.4, x - q, hy - q * 1.8, x, hy - q * 0.6); g.bezierCurveTo(x + q, hy - q * 1.8, x + q * 2.2, hy - q * 0.4, x, hy + q); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#17151c'; g.lineWidth = 2.5; g.stroke(); } }]); L.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]());
    for (const c of konf) { const [x, y, k] = pr(c.x, c.y, SON + 1.5); g.save(); g.translate(x, y); g.rotate(S.t * 4 + c.o); g.scale(1, Math.cos(S.t * 6 + c.o)); g.fillStyle = c.c; g.fillRect(-0.06 * k, -0.04 * k, 0.12 * k, 0.08 * k); g.restore(); }
    if (S.dive) { const { f, k, out } = S.dive, e = (out ? 1 - k : k) ** 2, [x, y, q] = pr(f.x, f.y, f.z), w = f.w * q, h = f.h * q, m = Math.max(W / w, Hh / h) * 1.02; const z = lerp(1, m, e), cx = lerp(x, W / 2, e), cy = lerp(y, Hh / 2, e); if (f.img?.complete && e > 0.001) g.drawImage(f.img, cx - w * z / 2, cy - h * z / 2, w * z, h * z); }
  }
  return {
    S, H, secs, SON, update, refresh, render,
    resize(w, h) { W = w; Hh = h; dpr = Math.min(devicePixelRatio || 1, 1.5, 1800 / Math.max(w, h)); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); layout(); },
    start() { S.mode = 'yuru'; }, get focus() { return S.mode === 'yuru' ? S.focus : null; },
    get hava() { return HAVA[S.dive ? SAHNE[S.dive.f.foto][0] : S.focus?.foto ? SAHNE[S.focus.foto][0] : S.focus?.cake || S.mode === 'final' ? 'pasta' : 'bosluk']; },
    dive(f, out = false) { if (out) { H.x = clamp(f.x * 0.45, -X, X); H.z = f.z + 2.1; H.vx = H.vz = 0; save.z = H.z; persist(); S.focus = f; } S.mode = 'dal'; return new Promise((res) => { S.dive = { f, k: 0, out, res }; }); },
    cer: {
      begin(n) { S.mode = 'final'; S.nightT = 1; H.vx = H.vz = 0; H.x = dar ? -0.9 : -1.5; H.z = SON + 2; H.dir = 1; S.guests = Math.max(5, n); mumlar.forEach((m) => { m.lit = 0; }); },
      light(i) { mumlar[i].lit = 1; sfx('tik'); },
      blow(k, n) { mumlar.forEach((m, i) => { if (m.var && !m.out && k >= (i + 1) / n) { m.out = true; m.lit = 0; duman.push({ x: m.px, y: m.py, t: 0 }); } }); },
      boom() { S.party = 1; S.nightT = 0.8; konf = Array.from({ length: 170 }, (_, i) => ({ x: 0, y: 2.6, vx: (Math.random() - 0.5) * 9, vy: 3 + Math.random() * 5, o: i, c: KONFETI[i % 5] })); },
      end() { S.party = 0; S.nightT = 0; S.guests = 0; S.mode = 'yuru'; konf = []; mumlar.forEach((m) => { m.lit = 1; m.out = false; }); H.x = 0; H.z = SON + 4; },
    },
  };
}
