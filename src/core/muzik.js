// Müzik: iki şarkı da YouTube'daki resmi kayıttan, resmi oynatıcıyla çalar (dosya siteye konmaz).
// Koridorda hüzünlü şarkı; pastaya yaklaştıkça kısılır, yerini neşeli şarkıya bırakır.
import { SARKILAR } from '../content/memories.js';

const GECIS = 21; // pastaya kaç metre kala şarkı değişir
const kut = document.createElement('div'); kut.className = 'tv'; kut.innerHTML = '<div id="tv-ic"></div><p></p>';
let P = null, hazir = false, basladi = false, cal = false, parca = 'huzun', nak = false, sonV = -1, sonT = 0, basT = 0, sessiz = false, zorla = null, sure = 2500; const kaldi = {};
const ses = (v) => { if (v !== sonV && hazir) { sonV = v; P.setVolume(v); } };
function ac(p, sn) { parca = p; sonV = -1; basT = performance.now(); P.setVolume(0); P.loadVideoById({ videoId: SARKILAR[p].video, startSeconds: sn ?? kaldi[p] ?? SARKILAR[p].basla }); cal = true; }

export const muzik = {
  kur() {
    document.getElementById('ui').append(kut); const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api';
    window.onYouTubeIframeAPIReady = () => { P = new window.YT.Player('tv-ic', { host: 'https://www.youtube-nocookie.com', videoId: SARKILAR.huzun.video, width: '100%', height: '100%', playerVars: { playsinline: 1, rel: 0, controls: 1, start: SARKILAR.huzun.basla, origin: location.origin }, events: {
      onReady: () => { hazir = true; if (sessiz) P.mute(); if (basladi) muzik.basla(); },
      onStateChange: (e) => { if (e.data === 1 || e.data === 3) kut.classList.remove('bekle'); if (e.data === 0) { const p = SARKILAR[parca]; ac(parca, p.nakarat ?? p.basla); } },
      onError: () => kut.classList.remove('acik'),
    } }); }; document.head.append(s);
  },
  // Kullanıcının ilk dokunuşunda çağrılır; tarayıcı sesi ancak o zaman açtırır
  basla() { basladi = true; if (!hazir) return; kut.classList.add('acik'); basT = performance.now(); cal = true; P.setVolume(0); sonV = 0; P.playVideo(); },
  // d: pastaya metre olarak uzaklık
  yakla(d) {
    const t = performance.now(); if (!hazir || !basladi || t - sonT < 100) return; sonT = t; const st = P.getPlayerState?.(); if (cal && t - basT > 3500 && st !== 1 && st !== 3) kut.classList.add('bekle'); if (zorla === 'sus') return;
    if (zorla === 'ac') { ses(100); return; }
    const ist = d < GECIS - (parca === 'huzun' ? 1 : 0) + (parca === 'nese' ? 2 : 0) ? 'nese' : 'huzun';
    if (ist !== parca) { kaldi[parca] = P.getCurrentTime?.(); if (parca === 'nese') delete kaldi.nese; sure = 2500; ac(ist); nak = false; }
    const giris = Math.min(1, (t - basT) / sure); const v = parca === 'huzun' ? Math.max(0, Math.min(1, (d - GECIS) / 24)) ** 0.7 * 85 : Math.max(0, Math.min(1, 1 - (d - 3.2) / (GECIS + 1 - 3.2))) ** 1.25 * 100; ses(Math.round(v * giris));
    if (parca === 'nese' && d < 5.6 && !nak) { nak = true; const s = P.getCurrentTime?.() ?? 0, N = SARKILAR.nese.nakarat; if (s < N - 1 || s > N + 24) { ac('nese', N); sure = 700; } } if (d > 13) nak = false;
  },
  sus() { zorla = 'sus'; let v = Math.max(0, sonV); const h = setInterval(() => { v -= 7; if (v <= 0 || zorla !== 'sus') { clearInterval(h); if (zorla === 'sus' && hazir) { P.pauseVideo(); cal = false; } return; } ses(v); }, 60); },
  coskuyla() { zorla = 'ac'; nak = true; if (hazir) ac('nese', SARKILAR.nese.nakarat); }, serbest() { zorla = null; },
  sessiz(s) { sessiz = s; if (hazir) s ? P.mute() : P.unMute(); }, uyut(u) { if (hazir && cal) u ? P.pauseVideo() : P.playVideo(); },
  get durum() { return { hazir, parca, cal, nak, v: sonV, t: Math.round(P?.getCurrentTime?.() ?? -1), s: P?.getPlayerState?.()}; },
};
