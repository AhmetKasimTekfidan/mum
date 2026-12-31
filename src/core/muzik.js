// Müzik: tam şarkılar YouTube'daki resmi kayıtlardan, köşedeki minik resmi oynatıcıyla çalar.
// Oynatıcı açılamazsa (ör. yerel ağ adresinde YouTube reddeder) Apple Music'in 30 sn'lik önizlemeleri yedektir.
// Koridorda hüzünlü şarkı; pastaya yaklaştıkça kısılır, yerini neşeli şarkının nakaratına bırakır.
import { audio } from './audio.js';
import { SARKILAR } from '../content/memories.js';

const GECIS = 33; // pastaya kaç metre kala şarkı değişir (erken: varsa reklam yolda, kısık sesle geçsin)
const kis = (v) => Math.max(0, Math.min(1, v)), kut = document.createElement('div'), not = document.createElement('a'), K = {}, kaldi = {};
kut.className = 'tv'; kut.innerHTML = '<div id="tv-ic"></div><p>Şarkı için ekrana dokun</p>'; not.className = 'calan'; not.target = '_blank'; not.rel = 'noopener';
let P = null, hazir = false, bozuk = false, calan = null, basT = 0, sure = 2500, sonV = -1, sessizlik = false;
let basladi = false, parca = 'huzun', nak = false, zorla = null, sonT = 0, gizli = false, seviye = 0;

function ytAc(ad, sn) { calan = ad; sonV = -1; basT = performance.now(); P.setVolume(0); P.loadVideoById({ videoId: SARKILAR[ad].video, startSeconds: sn ?? kaldi[ad] ?? SARKILAR[ad].basla }); }
const ytSes = (v) => { v = Math.round(v * 100); if (v !== sonV) { sonV = v; P.setVolume(v); } };
// Şarkıdan önceki reklamda durum -1 kalır ama süre ilerler; o da "çalıyor" sayılır
let ilT = 0, ilS = -1; const ytCaliyor = () => { const s = P?.getPlayerState?.(), n = P?.getCurrentTime?.() ?? 0; if (Math.abs(n - ilS) > 0.05) { ilS = n; ilT = performance.now(); } return s === 1 || s === 3 || (s === -1 && performance.now() - ilT < 2500); };
// YouTube çalıyorsa ya da yeni başlatıldıysa asıl kaynak odur; değilse yedek
const ytVar = () => hazir && !bozuk && (ytCaliyor() || performance.now() - basT < 4500);
const yedek = (ad) => { const el = new Audio(); el.crossOrigin = 'anonymous'; el.preload = 'none'; el.loop = true; el.src = SARKILAR[ad].onizleme; return { ad, el, g: null, v: 0 }; };

export const muzik = {
  kur() {
    document.getElementById('ui').append(kut, not); K.huzun = yedek('huzun'); K.nese = yedek('nese'); const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { bozuk = true; };
    window.onYouTubeIframeAPIReady = () => { P = new window.YT.Player('tv-ic', { videoId: SARKILAR.huzun.video, width: '240', height: '200', playerVars: { playsinline: 1, rel: 0, controls: 1, origin: location.origin }, events: {
      onReady: () => { hazir = true; if (sessizlik) P.mute(); if (basladi) this.ytBasla(); },
      onStateChange: (e) => { if (e.data === 1) kut.classList.remove('bekle'); if (e.data === 0) ytAc(calan, SARKILAR[calan].nakarat ?? 0); },
      onError: () => { bozuk = true; kut.classList.remove('acik'); }, onAutoplayBlocked: () => kut.classList.add('bekle'),
    } }); }; document.head.append(s);
  },
  ytBasla() { if (bozuk) return; kut.classList.add('acik'); calan = 'huzun'; basT = performance.now(); P.setVolume(0); sonV = 0; P.playVideo(); },
  // Kullanıcının ilk dokunuşunda çağrılır; telefonlar sesi ancak o zaman açtırır
  basla() {
    if (basladi) return; basladi = true; const c = audio.ctx; for (const k of Object.values(K)) { if (c) { k.g = c.createGain(); k.g.gain.value = 0; c.createMediaElementSource(k.el).connect(k.g); k.g.connect(audio.cikis); } else k.el.volume = 0; k.el.play()?.then(() => { if (!k.ac) k.el.pause(); }).catch(() => {}); }
    if (hazir) this.ytBasla();
  },
  // d: pastaya metre olarak uzaklık. Her karede çağrılır.
  yakla(d) {
    const t = performance.now(); if (!basladi || gizli || t - sonT < 70) return; const dt = Math.min(0.3, (t - sonT) / 1000); sonT = t;
    const ist = zorla === 'ac' ? 'nese' : d < GECIS + (parca === 'nese' ? 1.5 : -0.5) ? 'nese' : 'huzun'; if (ist !== parca) { parca = ist; nak = false; }
    const h = zorla === 'sus' ? 0 : zorla === 'ac' ? 1 : parca === 'huzun' ? kis((d - GECIS) / 24) ** 0.7 * 0.85 : kis(1 - (d - 3.2) / (GECIS + 1.5 - 3.2)) ** 1.25; seviye += (h - seviye) * (1 - Math.exp(-(h > seviye ? 2.4 : 3.2) * dt));
    const yt = ytVar();
    if (hazir && !bozuk) {
      if (calan !== parca && zorla !== 'sus') { if (calan === 'huzun') kaldi.huzun = P.getCurrentTime?.(); sure = 2500; ytAc(parca); }
      if (parca === 'nese' && d < 5.6 && !nak && !zorla) { nak = true; const n = P.getCurrentTime?.() ?? 0, N = SARKILAR.nese.nakarat; if (P.getPlayerState?.() === 1 && n > N + 24) P.seekTo(N, true); } if (d > 13) nak = false;
      if (zorla === 'sus' && seviye < 0.02 && P.getPlayerState?.() === 1) P.pauseVideo(); if (yt) ytSes(seviye * kis((t - basT) / sure)); if (yt) kut.classList.remove('bekle'); else if (!zorla) kut.classList.add('bekle');
    }
    let yedekAcik = false; for (const k of Object.values(K)) {
      const hd = !yt && k.ad === parca ? seviye : 0; k.v += (hd - k.v) * (1 - Math.exp(-3 * dt)); k.ac = hd > 0; if (k.ac && k.el.paused) { if (navigator.audioSession) navigator.audioSession.type = 'playback'; k.el.play().catch(() => {}); } if (!k.ac && k.v < 0.004 && !k.el.paused) k.el.pause(); if (k.ac) yedekAcik = true;
      const u = k.el.duration || 30, n = k.el.currentTime, s = k.v * 0.9 * Math.min(kis(n / 1.2 + 0.02), kis((u - n) / 2.2)); if (k.g) k.g.gain.setTargetAtTime(s, audio.ctx.currentTime, 0.04); else k.el.volume = kis(s);
    }
    if (yedekAcik) { not.href = SARKILAR[parca].baglanti; not.textContent = `♪ ${SARKILAR[parca].ad}`; } not.classList.toggle('acik', yedekAcik && !kut.classList.contains('acik'));
  },
  sus() { zorla = 'sus'; }, coskuyla() { zorla = 'ac'; nak = true; parca = 'nese'; if (!hazir || bozuk) return; sure = 700; if (calan === 'nese') { basT = performance.now(); const s = P.getPlayerState?.(); if (s === 1 || s === 2) P.seekTo(SARKILAR.nese.nakarat, true); P.playVideo(); } else ytAc('nese'); }, serbest() { zorla = null; },
  sessiz(s) { sessizlik = s; if (hazir) s ? P.mute() : P.unMute(); },
  uyut(u) { gizli = u; if (!basladi) return; if (u) { Object.values(K).forEach((k) => k.el.pause()); if (hazir && !bozuk) P.pauseVideo(); } else if (hazir && !bozuk && zorla !== 'sus') { basT = performance.now(); P.playVideo(); } },
  get durum() { return { parca, zorla, seviye: +seviye.toFixed(2), yt: { hazir, bozuk, calan, s: P?.getPlayerState?.(), t: +(P?.getCurrentTime?.() ?? 0).toFixed(1), v: P?.getVolume?.() }, yedek: Object.values(K).map((k) => `${k.ad} ${k.el.paused ? 'durdu' : 'calar'} ${k.v.toFixed(2)}`).join(', ') }; },
};
