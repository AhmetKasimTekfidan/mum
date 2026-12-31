import './style.css';
import { THREE } from './core/three-kit.js';
import { TABLOLAR, KISI, MEKTUP, SIIR, KARELER } from './content/memories.js';
import { input, bindPointer, setPad } from './core/input.js';
import { audio, sfx, dogumGunu } from './core/audio.js';
import { muzik } from './core/muzik.js';
import { ui } from './core/ui.js';
import { save, sesKaydet, cokmeNotu } from './core/save.js';
import { createHub } from './hub/hub.js';
import { fotoURL } from './content/foto.js';

const sahne = document.getElementById('sahne'); let gl = document.getElementById('gl');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const N = TABLOLAR.length;

// 3B açılamazsa (WebGL kapalı ya da ekran kartı süreci çökmüş) aynı koridor düz çizimle gösterilir.
// Son 10 dakikada iki kez çökerse 3B bir süre denenmez.
const [adet, zaman] = (sessionStorage.getItem('mum-cokme') || '0,0').split(',').map(Number), cokme = Date.now() - zaman < 6e5 ? adet : 0;
const mobil = matchMedia('(pointer: coarse)').matches; let renderer = null, sev = mobil ? 2 : 3; const PIKSEL = [0.6e6, 0.85e6, 1.3e6, 3.4e6];
if (cokme < 2 && !new URLSearchParams(location.search).has('sade')) {
  try { renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.debug.checkShaderErrors = import.meta.env.DEV && new URLSearchParams(location.search).has('hata'); } catch (e) { console.warn('3B açılamadı, düz görünüme geçiliyor:', e.message); }
}
if (renderer) gl.addEventListener('webglcontextlost', (e) => {
  e.preventDefault(); const t = setTimeout(() => { save.z = hub?.H.z ?? save.z; cokmeNotu(); sessionStorage.setItem('mum-cokme', `${cokme + 1},${Date.now()}`); location.reload(); }, 2500);
  gl.addEventListener('webglcontextrestored', () => clearTimeout(t), { once: true });
}); else { const c = document.createElement('canvas'); gl.replaceWith(c); gl = c; }

let hub, busy = false, cubuk = false;
bindPointer(sahne);
function pad(ac) { cubuk = ac; setPad(ac ? { stick: true } : null); }
function size() {
  const r = sahne.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height);
  if (renderer) { renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(PIKSEL[sev] / (w * h)))); renderer.setSize(w, h, false); } hub?.resize(w, h);
}
addEventListener('resize', size);
addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' && !input.touch) { input.touch = true; if (cubuk) pad(true); } audio.unlock(); }, true);
addEventListener('keydown', () => audio.unlock(), true);
ui.onSound = () => { save.sound = !save.sound; audio.setMuted(!save.sound); muzik.sessiz(!save.sound); ui.sound(save.sound); sesKaydet(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) audio.ctx?.suspend(); else audio.ctx?.resume(); muzik.uyut(document.hidden); });

// ---- koridor ----
function toHub() { ui.mode('hub'); ui.count(save.done.length); pad(true); }

// Fotoğrafın içine gir: kamera dalar, fotoğraf üç boyutlu çerçevesiyle ekrana gelir, eğip çevirebilirsin.
async function enter(f) {
  if (busy) return; busy = true; const t = f.big ? TABLOLAR[f.i] : null, src = fotoURL(f.foto), yeni = t && !save.done.includes(t.id), n = save.done.length + (yeni ? 1 : 0);
  ui.caption(null); sfx('dal'); input.reset(); pad(false); await hub.dive(f); ui.mode('kart');
  await ui.foto3b({ src, ad: t?.ad, yazi: t ? t.yazi : f.text, dize: t?.dize, mum: !t ? '' : !yeni ? 'Bu fotoğrafın mumu sende.' : n === N ? 'Son mum da burada. Pasta koridorun sonunda bekliyor.' : 'Bu fotoğrafın içinde bir mum var.', dugme: yeni ? 'Mumu al' : 'Koridora dön' });
  if (yeni) { save.done.push(t.id); sfx('mum'); hub.refresh(); }
  await wait(120); const p = hub.dive(f, true); toHub(); pad(false); ui.count(save.done.length, yeni); await p; pad(true); input.reset(); busy = false;
}

function hubFocus() {
  const f = busy ? null : hub.focus, bas = input.hit('ok') || input.hit('a'); if (!f) { ui.caption(null); return; }
  if (f.cake) {
    const n = save.done.length, k = `pasta${n}`;
    ui.caption(n ? { k, ad: n === N ? 'Bu pasta senin' : `Pastada ${n} mum var`, yazi: n === N ? 'On üç fotoğraf, on üç mum. Hepsini sen topladın. Dilek tut, sonra üfle.' : `${N - n} fotoğrafta daha mum var. Geri dönebilirsin ya da dileğini şimdi tutabilirsin.`, eylem: 'Mumları yak', git: ceremony } : { k, ad: 'Mumsuz pasta', yazi: 'Pasta hazır ama üstü bomboş. Büyük fotoğraflara girip mum topla, sonra buraya dön.' });
    if (n && bas) ceremony(); return;
  }
  const t = f.big ? TABLOLAR[f.i] : null, d = t && save.done.includes(t.id); ui.caption({ k: f.foto + d, ad: t?.ad, not: d ? 'mum alındı' : '', yazi: t ? t.yazi : f.text, eylem: d ? 'Tekrar gir' : 'İçine gir', git: () => enter(f) }); if (bas) enter(f);
}

// ---- pasta töreni ----
async function ceremony() {
  if (busy) return; busy = true; const n = save.done.length; ui.caption(null); muzik.sus(); pad(false); ui.mode('final'); hub.refresh(); hub.cer.begin(n);
  await wait(1900); for (let i = 0; i < n; i++) { hub.cer.light(i); await wait(230); }
  await wait(400); const L = ui.layer('final'); L.classList.add('acik');
  const sure = dogumGunu(104), b = 60 / 104; ['İyi ki doğdun', 'İyi ki doğdun', 'İyi ki doğdun, iyi ki doğdun', `Mutlu yıllar sana ${KISI}`].forEach((s, i) => setTimeout(() => ui.toast(s, i === 2 ? 3.7 : 2.9), [0.1, 6 * b, 12 * b, 19 * b][i] * 1000));
  await wait((sure || 15) * 1000 + 300);
  L.innerHTML = '<div class="ufle-kutu"><p>Dileğini tut</p><button type="button" class="btn">Basılı tut ve üfle</button></div>'; const btn = L.querySelector('button'); let k = 0, on = false, last = 0;
  btn.onpointerdown = (e) => { on = true; btn.setPointerCapture?.(e.pointerId); }; btn.onpointerup = btn.onpointercancel = () => { on = false; };
  btn.onkeydown = (e) => { if (e.code === 'Space' || e.code === 'Enter') { on = true; e.preventDefault(); } }; btn.onkeyup = () => { on = false; }; btn.focus();
  await new Promise((res) => { const h = setInterval(() => { if (on || input.held('a')) { k += 0.05 / 2.2; if (performance.now() - last > 600) { sfx('ufle'); last = performance.now(); } } else k = Math.max(0, k - 0.004); hub.cer.blow(k, n); if (k >= 1.05) { clearInterval(h); res(); } }, 50); });
  L.innerHTML = ''; await wait(1100); hub.cer.boom(); sfx('patla'); sfx('mum'); muzik.coskuyla(); ui.toast(`İyi ki doğdun ${KISI}!`, 3.5); await wait(3600);
  const lines = SIIR.filter((_, i) => save.done.includes(TABLOLAR[i].id)); L.innerHTML = `<div class="anilar"></div><div class="siir">${lines.map((s) => `<span>${s}</span>`).join('')}</div>`;
  const an = L.querySelector('.anilar'), all = [...TABLOLAR.map((t) => t.foto), ...KARELER.map((x) => x[0])].sort(() => Math.random() - 0.5); let q = 0;
  const rain = setInterval(() => { const m = new Image(); m.alt = ''; m.src = fotoURL(all[q++ % all.length]); m.style.cssText = `left:${q % 2 ? 1 + Math.random() * 20 : 78 + Math.random() * 14}%;--r:${Math.random() * 24 - 12}deg;animation-duration:${9 + Math.random() * 4}s`; m.onanimationend = () => m.remove(); an.append(m); }, 750);
  for (const s of L.querySelectorAll('.siir span')) { s.classList.add('g'); await wait(1750); } await wait(2400);
  L.querySelector('.siir').remove(); const M = document.createElement('div'); M.className = 'mektup'; M.innerHTML = `<h2>${MEKTUP.baslik}</h2>${MEKTUP.satirlar.map((s) => `<p>${s}</p>`).join('')}<p class="imza">${MEKTUP.imza}</p><p class="sonnot">${MEKTUP.sonNot}</p><div class="sira"><button type="button" class="btn">Koridorda gez</button><button type="button" class="btn ikincil">Baştan başla</button></div>`;
  L.append(M); save.bitti = true; const [a, c] = M.querySelectorAll('button'); a.focus({ preventScroll: true });
  const r = await new Promise((res) => { a.onclick = () => res(0); c.onclick = () => res(1); }); clearInterval(rain); L.classList.remove('acik'); setTimeout(() => L.remove(), 1000);
  if (r) { location.reload(); return; } hub.cer.end(); muzik.serbest(); toHub(); input.reset(); busy = false;
}

// ---- döngü ----
let last = 0, isinma = 0; const olcum = [];
// Üç saniyelik ortanca kare süresi düşükse kaliteyi bir basamak indirir (anlık takılmalar sayılmaz)
function ayarla(ms) {
  if (!renderer || ms > 250 || document.hidden) return; if (isinma > 0) { isinma--; return; } olcum.push(ms); if (olcum.length < 90) return;
  const o = olcum.sort((a, b) => a - b)[45]; olcum.length = 0; if (!sev || o < [0, 36, 27, 22][sev]) return; sev--; isinma = 60; size(); hub.seviye(sev);
}
let havaK = null;
function loop(t) {
  requestAnimationFrame(loop); ayarla(t - last); const dt = Math.min((t - last) / 1000, 1 / 20); last = t; if (dt <= 0) return;
  if (hub.S.mode === 'yuru') hubFocus(); hub.update(dt); if (hub.S.mode !== 'giris') muzik.yakla(hub.H.z - hub.SON); if (hub.hava && hub.hava !== havaK) { havaK = hub.hava; ui.hava(havaK); }
  input.endFrame(); if (!ui.fotoAcik) hub.render(renderer);
}

(async () => {
  ui.mode('yukle'); muzik.kur(); ui.sound(save.sound); audio.setMuted(!save.sound); ui.count(save.done.length);
  await Promise.race([Promise.all(['Caveat', 'Outfit'].map((f) => document.fonts.load(`600 30px ${f}`, 'ğüşıöçİĞ'))), wait(3000)]);
  hub = renderer ? await createHub(renderer, { mobil }) : await (await import('./hub/duz.js')).createHub(gl); if (renderer) hub.seviye(sev); size(); await hub.isin?.(); isinma = 120; requestAnimationFrame(loop); document.getElementById('yukle').classList.add('git'); ui.mode('giris'); setTimeout(() => document.getElementById('yukle').remove(), 1400);
  const G = ui.layer('giris'); G.innerHTML = `<div><h1>Mum</h1><p>${KISI}, burası sisli bir boşluk. İçinde bizim fotoğraflar var. Büyüklerin içinde de birer mum.</p><div class="sira"><button type="button" class="btn">Yürümeye başla</button></div><small>${input.touch ? 'Yürü: sol altta parmağını sürükle. Etrafa bak: ekranın sağ tarafında sürükle.' : 'Yürü: ok tuşları ya da WASD. Koş: Shift. Bak: E.'} Kulaklık iyi olur.</small></div>`;
  G.querySelector('button').onclick = () => { audio.unlock(); muzik.sessiz(!save.sound); muzik.basla(); G.classList.add('git'); setTimeout(() => G.remove(), 900); hub.start(); toHub(); input.reset(); };
})();

if (import.meta.env.DEV) window.__mum = { get hub() { return hub; }, save, ceremony, renderer, muzik, get sev() { return sev; }, seviye(n) { sev = n; size(); hub.seviye(n); isinma = 1e9; } };
