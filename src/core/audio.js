// Bütün ses WebAudio ile üretilir, dosya yok.
let ac, out, wet, sfxBus, muted = false;

export const audio = {
  get ctx() { return ac; },
  get now() { return ac ? ac.currentTime : performance.now() / 1000; },
  unlock() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC();
      const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
      out = ac.createGain(); out.gain.value = muted ? 0 : 0.8; out.connect(comp);
      const conv = ac.createConvolver(); const n = ac.sampleRate * 3.4; const b = ac.createBuffer(2, n, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
      conv.buffer = b; wet = ac.createGain(); wet.gain.value = 0.34; wet.connect(conv); conv.connect(out);
      sfxBus = ac.createGain(); sfxBus.gain.value = 0.6; sfxBus.connect(out);
    }
    if (ac.state === 'suspended') ac.resume();
  },
  get muted() { return muted; },
  get cikis() { return out; },
  setMuted(m) { muted = m; if (out) out.gain.setTargetAtTime(m ? 0 : 0.8, ac.currentTime, 0.05); },
};

const hz = (m) => 440 * 2 ** ((m - 69) / 12);

// tek nota
function tone(m, { t = 0, d = 0.3, v = 0.2, w = 'sine', slide = 0, cut = 0, rev = 0, bus, at = 0.005 } = {}) {
  if (!ac) return;
  const s = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain();
  o.type = w; o.frequency.setValueAtTime(hz(m), s);
  if (slide) o.frequency.exponentialRampToValueAtTime(hz(m + slide), s + d);
  g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(v, s + at); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
  let last = o;
  if (cut) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; o.connect(f); last = f; }
  last.connect(g); g.connect(bus || sfxBus);
  if (rev) { const r = ac.createGain(); r.gain.value = rev; g.connect(r); r.connect(wet); }
  o.start(s); o.stop(s + d + 0.05);
}
let noiseBuf;
function noise({ t = 0, d = 0.2, v = 0.2, f = 1000, q = 1, type = 'bandpass', slide = 0, bus } = {}) {
  if (!ac) return;
  if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = noiseBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const s = ac.currentTime + t, b = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
  b.buffer = noiseBuf; b.loop = true; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, s);
  if (slide) fl.frequency.exponentialRampToValueAtTime(Math.max(40, f * slide), s + d);
  g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
  b.connect(fl); fl.connect(g); g.connect(bus || sfxBus); b.start(s, Math.random()); b.stop(s + d + 0.02);
}

const SFX = {
  tik: () => tone(84, { d: 0.06, v: 0.12, w: 'triangle' }),
  adim: (h = 2) => { const v = Math.min(0.11, 0.035 + h * 0.013); noise({ d: 0.07, v, f: 260, slide: 0.5, q: 0.8 }); noise({ t: 0.05, d: 0.09, v: v * 0.45, f: 1900, slide: 0.6, q: 0.7 }); },
  patla: () => { noise({ d: 0.35, v: 0.4, f: 700, slide: 0.15, q: 0.6 }); tone(36, { d: 0.3, v: 0.35, slide: -12 }); },
  mum: () => [72, 76, 79, 84, 88].forEach((m, i) => tone(m, { t: i * 0.09, d: 0.7, v: 0.15, w: 'triangle', rev: 0.8 })),
  dal: () => { noise({ d: 1.1, v: 0.16, f: 200, slide: 12, q: 0.8 }); tone(48, { d: 1.1, v: 0.12, slide: 24, rev: 0.8 }); },
  ufle: () => noise({ d: 0.9, v: 0.3, f: 700, slide: 0.4, q: 0.5 }),
};
export const sfx = (n, a) => ac && SFX[n]?.(a);

// Doğum günü melodisi: [yarım ses, vuruş]
export const DOGUM = [[67, .75], [67, .25], [69, 1], [67, 1], [72, 1], [71, 2], [67, .75], [67, .25], [69, 1], [67, 1], [74, 1], [72, 2],
  [67, .75], [67, .25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 2], [77, .75], [77, .25], [76, 1], [72, 1], [74, 1], [72, 3]];
const AKOR = [[0, 60], [3, 55], [6, 55], [9, 60], [12, 60], [15, 53], [18, 60], [20, 55], [21, 60]];
export function dogumGunu(bpm = 104) {
  const b = 60 / bpm; let t = 0.1;
  for (const [m, d] of DOGUM) { tone(m, { t, d: d * b * 1.5, v: 0.2, w: 'triangle', rev: 0.6 }); tone(m + 12, { t, d: d * b, v: 0.05, rev: 0.6 }); t += d * b; }
  for (const [at, m] of AKOR) [0, 4, 7].forEach((i) => tone(m - 12 + i, { t: 0.1 + (at + 1) * b, d: b * 2.6, v: 0.07, w: 'triangle', at: 0.05, rev: 0.4 }));
  return t;
}
