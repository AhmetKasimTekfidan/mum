// Havalar: her fotoğrafın yanında dünya o fotoğrafın ışığına, sisine, rengine bürünür.
// sis: sis ve ufuk · ust: gökyüzü tepesi · yog: sis yoğunluğu · gun/gi: ana ışık · hi: dolgu ışığı
// yer: zemin ışığı · par: havada uçuşan · pc: renkleri · hale: [renk, x, y, güç] · vurgu: yazı rengi
const h = (sis, ust, yog, gun, gi, hi, yer, par, pc, hale, vurgu, yildiz = 0) => ({ sis, ust, yog, gun, gi, hi, yer, par, pc, hale, vurgu, yildiz });
export const HAVA = {
  bosluk: h('#bcc2cb', '#737d8b', 0.046, '#eef2fa', 1.5, 0.95, '#c5cad2', 'toz', ['#ffffff', '#98a2b0'], ['#ffffff', 0.1, 0.3, 0.22], '#dfe6f0'),
  pasta: h('#cfa07c', '#5a4a6c', 0.028, '#ffdcae', 1.9, 1.0, '#dcbfa2', 'konfeti', ['#d83a34', '#f0c419', '#2f8fd0', '#4b9b76', '#ffffff'], ['#ffd9a0', 0, 0.22, 0.7], '#ffd9a0'),
  gecepasta: h('#33243f', '#0b0816', 0.04, '#7d86c8', 0.35, 0.3, '#3b2d47', 'kor', ['#ffc070', '#ff9a50'], ['#ffb060', 0, 0.1, 0.35], '#ffd9a0', 0.8),
  // büyük tablolar
  doner: h('#d9b27c', '#4d7fae', 0.04, '#ffd595', 2.5, 1.0, '#d8bd92', 'kor', ['#ffb84d', '#ff8a3d', '#ffe0a0'], ['#ffd58a', 0.5, 0.35, 0.9], '#ffd48a'),
  sahne: h('#3a2029', '#0a0810', 0.055, '#ff7a62', 1.5, 0.35, '#4a3038', 'toz', ['#ff5a48', '#ffb0a0'], ['#ff4838', 0, 0.12, 0.55], '#ff9a86'),
  gunbatimi: h('#d58a5c', '#3f4272', 0.044, '#ffa765', 2.4, 0.75, '#c99474', 'yaprak', ['#8a5a2c', '#b9772f', '#5e6b34'], ['#ffb060', -0.4, 0.08, 1.2], '#ffc18a'),
  mont: h('#a88488', '#59424c', 0.05, '#fff0ec', 1.7, 0.9, '#b79c9f', 'kagit', ['#ffffff', '#f3d6d2', '#d9403f'], ['#ff8a80', 0.3, 0.2, 0.4], '#ffb3ab'),
  led: h('#46427e', '#120f2c', 0.052, '#aeb6ff', 1.25, 0.6, '#5a578c', 'bokeh', ['#ff5a6a', '#ffd45a', '#5ae08a', '#5ab8ff', '#d28aff'], ['#8a7dff', 0, 0.2, 0.5], '#c4bcff'),
  lacivert: h('#565d84', '#161d42', 0.05, '#ffe19a', 1.7, 0.6, '#77789a', 'konfeti', ['#f0c419', '#22357a', '#ffffff'], ['#ffd860', 0.4, 0.25, 0.5], '#ffe08a'),
  tahta: h('#5f7f70', '#1a2e27', 0.05, '#eef4df', 1.4, 0.65, '#7d9689', 'toz', ['#ffffff', '#d9efe0'], ['#cfe8d6', 0, 0.35, 0.35], '#cdeeda'),
  kar: h('#b9c6dc', '#4a5b85', 0.058, '#eaf2ff', 1.5, 1.0, '#d3dcea', 'kar', ['#ffffff'], ['#dfe9ff', -0.2, 0.4, 0.4], '#dbe8ff'),
  karanlik: h('#171b29', '#04050a', 0.07, '#8ea6da', 0.55, 0.22, '#252a3a', 'toz', ['#ffd9a0', '#8ea6da'], ['#ffcf90', 0.1, 0.1, 0.25], '#ffd9a0'),
  kopuk: h('#a5a2c9', '#5d5a8c', 0.048, '#e6e6ff', 1.6, 0.95, '#b7b4d4', 'kopuk', ['#ffffff', '#bfe0ff'], ['#d9d4ff', 0.2, 0.35, 0.45], '#dcd8ff'),
  hakem: h('#c08f78', '#6a4850', 0.046, '#ffe0bd', 1.9, 0.85, '#c7a08c', 'konfeti', ['#d63a4a', '#ffffff', '#e5b93c'], ['#ff9a80', 0.3, 0.25, 0.5], '#ffc7ad'),
  koridor: h('#7ea9bf', '#1f5b7e', 0.048, '#ffeccf', 1.8, 0.85, '#94b2c0', 'toz', ['#fff0d0', '#ffffff'], ['#fff0d0', 0, 0.12, 0.8], '#cfeaf7'),
  // küçük kareler
  orman: h('#94a58c', '#445a49', 0.056, '#f3f0d2', 1.6, 0.8, '#9ba891', 'yaprak', ['#6d7a35', '#9a7a30', '#4c5f34'], ['#fff3c4', 0.3, 0.35, 0.5], '#dcebc8'),
  dag: h('#c4b49c', '#4f80b5', 0.036, '#ffe2ad', 2.3, 0.95, '#bfb39f', 'toz', ['#ffe9c0'], ['#ffe2a0', -0.5, 0.1, 1.3], '#ffe3b0'),
  otobus: h('#8a6a6c', '#382a33', 0.052, '#ffdcd2', 1.4, 0.7, '#8f7678', 'bokeh', ['#ffb35a', '#ff6a5a', '#ffffff'], ['#ff9a80', 0.6, 0.15, 0.5], '#ffc4b5'),
  gece: h('#232c44', '#060914', 0.052, '#a9bdf0', 0.8, 0.35, '#323c56', 'bokeh', ['#ffb35a', '#ffd9a0'], ['#ffb060', 0.5, 0.06, 0.45], '#ffd3a0', 1),
  deniz: h('#1f304e', '#060d1e', 0.042, '#c4d4ff', 0.95, 0.35, '#2d4064', 'toz', ['#c4d4ff'], ['#fff3d0', 0.35, 0.42, 1.1], '#d5e2ff', 1),
  cim: h('#adbd96', '#7ea6c4', 0.04, '#fff6d8', 2.1, 0.95, '#a9b795', 'yaprak', ['#7d9a45', '#a8bd62'], ['#ffffff', 0.2, 0.5, 0.5], '#e6f2cf'),
  ev: h('#a07c5c', '#38281f', 0.056, '#ffcf95', 1.5, 0.6, '#a5886c', 'toz', ['#ffe0b0'], ['#ffc27a', -0.2, 0.2, 0.6], '#ffd8a8'),
  resmi: h('#b9b3a8', '#726d68', 0.048, '#fff4e2', 1.7, 0.9, '#bdb7ad', 'toz', ['#ffffff', '#e5d8b8'], ['#fff0d0', 0, 0.4, 0.4], '#f3e6cc'),
  sinif: h('#aab2b0', '#6a7674', 0.05, '#f4f8f4', 1.5, 0.95, '#b4bab7', 'kagit', ['#ffffff', '#cfe0ee'], ['#ffffff', 0.3, 0.3, 0.35], '#e2ede9'),
  umut: h('#b3a992', '#5e6c5f', 0.05, '#fff0cc', 1.6, 0.8, '#b1a892', 'toz', ['#fff0c0'], ['#ffe9b0', 0, 0.25, 0.7], '#f6e8c2'),
  cocuk: h('#c2a274', '#6c5638', 0.054, '#ffe0a5', 1.9, 0.8, '#bfa27b', 'toz', ['#ffe9b8', '#fff6dc'], ['#ffdf98', 0.2, 0.25, 0.8], '#ffe2ab'),
};
