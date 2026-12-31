// DOM arayüzü: yazılar, kartlar, sayaç
const root = document.getElementById('ui');
const el = (cls, html = '', tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const MUM_SVG = '<svg viewBox="0 0 20 34" aria-hidden="true"><rect x="6" y="14" width="8" height="19" rx="1" fill="#d83a34"/><path d="M6 21l8-4v3l-8 4zM6 28l8-4v3l-8 4z" fill="#fff" opacity=".8"/><path d="M10 1c4 5 3.4 10 0 10S6 6 10 1z" fill="#f0a020"/></svg>';

const sayac = el('sayac', `${MUM_SVG}<b>0</b><span>/13</span>`); sayac.setAttribute('aria-label', 'Toplanan mum');
const ses = el('yuvarlak ses', '', 'button'); ses.type = 'button';
const yazi = el('yazi'); yazi.setAttribute('aria-live', 'polite');
const tost = el('tost'); tost.setAttribute('role', 'status');
const gor = el('gor');
root.append(sayac, ses, yazi, tost, gor);

let tostT = 0, lastCap = null;
export const ui = {
  MUM_SVG, onSound: null,
  count(n, pulse) { sayac.querySelector('b').textContent = n; sayac.classList.toggle('dolu', n > 0); if (pulse) { sayac.classList.remove('at'); void sayac.offsetWidth; sayac.classList.add('at'); } },
  mode(m) { document.body.dataset.mod = m; }, // giris | hub | kart | final
  sound(on) { ses.setAttribute('aria-label', on ? 'Sesi kapat' : 'Sesi aç'); ses.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>${on ? '<path d="M15 9a4 4 0 010 6M17.5 6.5a8 8 0 010 11" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>' : '<path d="M15.5 9.5l5 5M20.5 9.5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`; },
  // koridordaki yazı; k aynıysa yeniden çizmez
  caption(c) {
    if ((c?.k ?? null) === lastCap) return; lastCap = c?.k ?? null;
    yazi.classList.toggle('acik', !!c); if (!c) return;
    yazi.innerHTML = ''; yazi.classList.toggle('kucuk', !c.ad);
    if (c.ad) yazi.append(el('yazi-ust', `<h2>${c.ad}</h2>${c.not ? `<span>${c.not}</span>` : ''}`));
    yazi.append(el('yazi-ic', c.yazi, 'p'));
    if (c.eylem) { const b = el('eylem', `${c.eylem}<kbd>E</kbd>`, 'button'); b.type = 'button'; b.onclick = c.git; yazi.append(b); }
  },
  toast(t, sure = 2.6) { tost.textContent = t; tost.classList.add('acik'); clearTimeout(tostT); tostT = setTimeout(() => tost.classList.remove('acik'), sure * 1000); },
  // Yazı ve pencere renkleri bulunduğun havaya uyar
  hava(h) { const c = parseInt(h.ust.slice(1), 16), k = [c >> 16, (c >> 8) & 255, c & 255], m = Math.max(...k, 1); document.documentElement.style.setProperty('--hk', k.map((v) => Math.round(v / m * 30 + 6)).join()); document.documentElement.style.setProperty('--hv', h.vurgu); document.documentElement.style.setProperty('--hs', h.sis); },
  get fotoAcik() { return gor.classList.contains('tam'); },
  // Üç boyutlu fotoğraf: sürükle, fareyi gezdir, ok tuşlarına bas ya da telefonu eğ
  foto3b({ src, ad, yazi: y, dize, mum, dugme }) {
    return new Promise((res) => {
      gor.innerHTML = `<div class="gor-arka" style="background-image:url('${src}')"></div><div class="gor-sahne"><div class="gor-kart"><i class="arka"></i><i class="k ust"></i><i class="k alt"></i><i class="k sol"></i><i class="k sag"></i><img src="${src}" alt="${ad ? `${ad} fotoğrafı` : y}" draggable="false"><i class="pas"></i><i class="cer"></i><i class="cam"></i></div></div><div class="gor-yazi" role="dialog" aria-modal="true">${ad ? `<h2>${ad}</h2>` : ''}<p${ad ? '' : ' class="el"'}>${y}</p>${dize ? `<p class="dize">${dize}</p>` : ''}<div class="gor-alt">${mum ? `<span class="al">${MUM_SVG}${mum}</span>` : ''}<button type="button" class="btn">${dugme}</button></div></div>`;
      const kart = gor.querySelector('.gor-kart'), cam = gor.querySelector('.cam'), sah = gor.querySelector('.gor-sahne'), im = kart.querySelector('img'); let rx = 14, ry = -34, vx = 0, vy = 0, hx = 0, hy = 0, sur = null, birak = false, acik = true, z = -260, g0 = null; const t0 = performance.now(); const kis = (v, m) => Math.max(-m, Math.min(m, v));
      const boy = () => { const W = sah.clientWidth * 0.86, H = sah.clientHeight * 0.84, k = Math.min(W / im.naturalWidth, H / im.naturalHeight, 1.6); if (k > 0 && isFinite(k)) { kart.style.width = `${im.naturalWidth * k}px`; kart.style.height = `${im.naturalHeight * k}px`; } }; im.onload = boy; boy(); addEventListener('resize', boy);
      const kare = (t) => { if (!acik) return; const s = (t - t0) / 1000; if (!sur && birak) { hx *= 0.988; hy *= 0.988; } const gx = hx + Math.sin(s * 0.7) * 1.6, gy = hy + Math.sin(s * 0.5) * 3.2; vx += (gx - rx) * 0.045; vy += (gy - ry) * 0.045; vx *= 0.8; vy *= 0.8; rx += vx; ry += vy; z += (0 - z) * 0.07; kart.style.transform = `translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg)`; cam.style.backgroundPosition = `${50 + ry * 2.2}% ${50 + rx * 2.2}%`; kart.style.setProperty('--gx', `${-ry * 1.3}px`); kart.style.setProperty('--gy', `${26 + rx * 1.2}px`); requestAnimationFrame(kare); }; requestAnimationFrame(kare);
      sah.onpointerdown = (e) => { birak = false; sur = { x: e.clientX, y: e.clientY, hx, hy }; sah.setPointerCapture(e.pointerId); sah.classList.add('tut'); }; sah.onpointermove = (e) => { if (sur) { hy = kis(sur.hy + (e.clientX - sur.x) * 0.22, 46); hx = kis(sur.hx - (e.clientY - sur.y) * 0.18, 26); } else if (e.pointerType === 'mouse') { const r = sah.getBoundingClientRect(); hy = ((e.clientX - r.left) / r.width - 0.5) * 52; hx = -((e.clientY - r.top) / r.height - 0.5) * 28; } }; sah.onpointerup = sah.onpointercancel = (e) => { sur = null; birak = e.pointerType !== 'mouse'; sah.classList.remove('tut'); };
      const tus = (e) => { const d = { ArrowLeft: [0, -16], ArrowRight: [0, 16], ArrowUp: [10, 0], ArrowDown: [-10, 0] }[e.code]; if (d) { hx = kis(hx + d[0], 26); hy = kis(hy + d[1], 46); } if (e.code === 'Escape') bit(); }; const egim = (e) => { if (e.gamma == null || sur) return; g0 ??= [e.beta, e.gamma]; hy = kis((e.gamma - g0[1]) * 0.9, 32); hx = kis(-(e.beta - g0[0]) * 0.6, 20); }; addEventListener('keydown', tus); addEventListener('deviceorientation', egim);
      const bit = () => { if (!acik) return; acik = false; removeEventListener('keydown', tus); removeEventListener('deviceorientation', egim); removeEventListener('resize', boy); gor.classList.remove('acik', 'tam'); setTimeout(() => { if (!gor.classList.contains('acik')) gor.innerHTML = ''; }, 500); res(); };
      const b = gor.querySelector('.btn'); b.onclick = bit; gor.classList.add('acik'); setTimeout(() => { if (acik) gor.classList.add('tam'); }, 700); setTimeout(() => b.focus({ preventScroll: true }), 80);
    });
  },
  layer(cls) { const e = el(cls); root.append(e); return e; },
};
ses.onclick = () => { ui.onSound?.(); ses.blur(); };
