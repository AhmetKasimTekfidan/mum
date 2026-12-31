// Müzik: şarkıların Apple Music'teki resmi önizlemeleri, videosuz, doğrudan ses olarak çalar (dosya siteye konmaz).
// Koridorda hüzünlü şarkı; pastaya yaklaştıkça kısılır, yerini neşeli şarkıya bırakır.
import { audio } from './audio.js';
import { SARKILAR } from '../content/memories.js';

const GECIS = 21; // pastaya kaç metre kala şarkı değişir
const K = {}, not = document.createElement('a'); not.className = 'calan'; not.target = '_blank'; not.rel = 'noopener';
let basladi = false, parca = 'huzun', nak = false, zorla = null, sonT = 0, gizli = false;
const kis = (v) => Math.max(0, Math.min(1, v));
function kanal(ad) { const s = SARKILAR[ad], el = new Audio(); el.crossOrigin = 'anonymous'; el.preload = 'none'; el.loop = true; el.src = s.ses; return { ad, s, el, g: null, v: 0, h: 0 }; }
function goster(ad) { if (not.dataset.p === ad) return; not.dataset.p = ad; not.href = SARKILAR[ad].baglanti; not.textContent = `♪ ${SARKILAR[ad].ad}`; not.title = "Apple Music'te dinle"; }

export const muzik = {
  kur() { document.getElementById('ui').append(not); K.huzun = kanal('huzun'); K.nese = kanal('nese'); },
  // Sahne hazır olunca ilk şarkı arkadan inmeye başlar (açılışı yavaşlatmasın diye daha önce değil)
  hazirla() { if (!basladi) { K.huzun.el.preload = 'auto'; K.huzun.el.load(); } },
  // Kullanıcının ilk dokunuşunda çağrılır; telefonlar sesi ancak o zaman açtırır, bu yüzden iki şarkı da burada başlatılır
  basla() {
    if (basladi) return; basladi = true; const c = audio.ctx; for (const k of Object.values(K)) { if (c) { k.g = c.createGain(); k.g.gain.value = 0; c.createMediaElementSource(k.el).connect(k.g); k.g.connect(audio.cikis); } else k.el.volume = 0; const p = k.el.play(); if (k.ad === 'nese') p?.then(() => { if (parca !== 'nese') k.el.pause(); }).catch(() => {}); else p?.catch(() => {}); }
    goster('huzun'); not.classList.add('acik');
  },
  // d: pastaya metre olarak uzaklık. Her karede çağrılır.
  yakla(d) {
    const t = performance.now(); if (!basladi || gizli || t - sonT < 60) return; const dt = Math.min(0.3, (t - sonT) / 1000); sonT = t;
    const ist = zorla === 'ac' ? 'nese' : d < GECIS + (parca === 'nese' ? 1.5 : -0.5) ? 'nese' : 'huzun'; if (ist !== parca) { parca = ist; nak = false; goster(ist); }
    K.huzun.h = zorla || parca !== 'huzun' ? 0 : kis((d - GECIS) / 24) ** 0.7 * 0.8; K.nese.h = zorla === 'ac' ? 0.95 : zorla || parca !== 'nese' ? 0 : kis(1 - (d - 3.2) / (GECIS + 1.5 - 3.2)) ** 1.25 * 0.95;
    if (parca === 'nese' && d < 5.6 && !nak && !zorla) { nak = true; const n = K.nese.el.currentTime, N = SARKILAR.nese.nakarat; if (n < N - 1.5 || n > N + 8) this.nakarat(); } if (d > 13) nak = false;
    for (const k of Object.values(K)) {
      k.v += (k.h - k.v) * (1 - Math.exp(-(k.h > k.v ? 2.2 : 3) * dt)); if (k.h > 0 && k.el.paused) k.el.play().catch(() => {}); if (k.h === 0 && k.v < 0.004 && !k.el.paused) k.el.pause();
      const u = k.el.duration || 30, n = k.el.currentTime, dongu = Math.min(kis(n / 1.2 + 0.02), kis((u - n) / 2.2)); const s = k.v * dongu; if (k.g) k.g.gain.setTargetAtTime(s, audio.ctx.currentTime, 0.04); else k.el.volume = kis(s);
    }
  },
  nakarat() { K.nese.el.currentTime = SARKILAR.nese.nakarat; },
  sus() { zorla = 'sus'; }, coskuyla() { zorla = 'ac'; nak = true; this.nakarat(); K.nese.el.play().catch(() => {}); goster('nese'); }, serbest() { zorla = null; },
  uyut(u) { gizli = u; if (basladi && u) Object.values(K).forEach((k) => k.el.pause()); },
  get durum() { return { parca, zorla, ...Object.fromEntries(Object.values(K).map((k) => [k.ad, { v: +k.v.toFixed(2), t: +k.el.currentTime.toFixed(1), cal: !k.el.paused, hata: k.el.error?.code || 0 }])) }; },
};
