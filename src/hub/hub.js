// Boşluk: sisin içinde tablolar arasında yürüme, içine dalma, pasta
import { THREE, makeCandle, box, cyl, ball, mat, glowTex, textTex } from '../core/three-kit.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TABLOLAR, KARELER } from '../content/memories.js';
import { SAHNE } from '../content/sahne.js';
import { fotoURL } from '../content/foto.js';
import { PROPS, gift, balloon } from './props.js';
import { nesne, ahsapM, M, birlestir, katman, hazirlik, ornekler } from './nesne.js';
import { createCevre, SIS, sisU, gurultuDoku } from './cevre.js';
import { insan, karakterYukle } from './karakter.js';
import { input } from '../core/input.js';
import { save } from '../core/save.js';
import { sfx } from '../core/audio.js';

const ADIM = 10.5, ILK = -9, SON = ILK - 13 * ADIM - 5;
const V = (x, y, z) => new THREE.Vector3(x, y, z), col = (c) => new THREE.Color(c);
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), yum = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b), aci = (a) => Math.atan2(Math.sin(a), Math.cos(a));

function splat(c1, c2, seed) {
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true,
    uniforms: { ...sisU(), nz: { value: gurultuDoku() }, c1: { value: col(c1) }, c2: { value: col(c2) }, r: { value: 0 }, sat: { value: 0.3 }, seed: { value: seed }, isik: { value: col('#ffffff') } },
    vertexShader: 'varying vec2 p;varying vec2 q;varying vec3 vW;uniform float seed;void main(){p=position.xy;float a=seed*1.7;q=mat2(cos(a),-sin(a),sin(a),cos(a))*p/15.+seed*.37;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec2 p;varying vec2 q;varying vec3 vW;uniform sampler2D nz;uniform vec3 c1,c2,isik;uniform float r,sat;${SIS}
    void main(){vec4 s=texture2D(nz,q);float e=r-length(p*vec2(.82,1.))+(s.r-.5)*4.2+(s.g-.5)*2.2;if(r<.05||e<0.)discard;
    vec3 c=mix(c1,c2,smoothstep(.14,.24,s.b-.42)*.6);c*=.62+.7*texture2D(nz,q*3.1).r;float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g*.8+.08),c,sat);
    vec3 V=normalize(cameraPosition-vW);float f=pow(1.-max(V.y,0.),3.);c=c*isik*1.15+fogColor*f*.42;float a=smoothstep(0.,.10,e)*(.78+.2*s.a);
    gl_FragColor=vec4(mix(c,fogColor,sisK(vW)),a);
    #include <colorspace_fragment>
    }`,
  });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), m); o.rotation.x = -Math.PI / 2; o.position.y = 0.01; o.renderOrder = 1; o.layers.set(1); o.u = m.uniforms; return o;
}

const fotoM = () => new THREE.ShaderMaterial({
  fog: true, uniforms: { ...sisU(), map: { value: null }, on: { value: 0 }, sat: { value: 0.25 }, isik: { value: 1 }, ton: { value: col('#fff') } },
  vertexShader: 'varying vec2 u;varying vec3 vW,vN;void main(){u=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: `varying vec2 u;varying vec3 vW,vN;uniform sampler2D map;uniform float on,sat,isik;uniform vec3 ton;${SIS}
  void main(){vec3 c=texture2D(map,vec2(u.x,1.-u.y)).rgb;float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g*.85+.03),c,sat);c=mix(vec3(.035),c,on)*isik*mix(vec3(1.),ton,.22);vec3 V=normalize(cameraPosition-vW),R=reflect(-V,vN);float f=max(dot(V,vN),0.);
  float cam=smoothstep(.1,.5,sin(R.x*2.6+R.y*3.4+1.))*.018+pow(1.-f,4.)*.28;c+=fogColor*cam;gl_FragColor=vec4(mix(c,fogColor,sisK(vW)*mix(.94,.55,sat)),1.);
  #include <colorspace_fragment>
  }`,
});

// Köşeleri gönyeli, profilli çerçeve
function cerceve(w, h, prof) {
  const pos = [], uv = [], K = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; const P = (k, [o, z]) => [K[k][0] * (w / 2 + o), K[k][1] * (h / 2 + o), z];
  for (let k = 0; k < 4; k++) { const n = (k + 1) % 4, L = k % 2 ? h : w; let t = k * 0.27; for (let i = 0; i < prof.length - 1; i++) { const a = P(k, prof[i]), b = P(n, prof[i]), c = P(n, prof[i + 1]), d = P(k, prof[i + 1]); const s = Math.hypot(prof[i + 1][0] - prof[i][0], prof[i + 1][1] - prof[i][1]) * 2.4; pos.push(...a, ...c, ...b, ...a, ...d, ...c); uv.push(t, 0, t + s, L, t, L, t, 0, t + s, 0, t + s, L); t += s; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
const PB = [[0, -0.02], [0, 0.03], [0.018, 0.045], [0.03, 0.036], [0.055, 0.05], [0.1, 0.095], [0.135, 0.105], [0.165, 0.09], [0.18, 0.05], [0.18, -0.06], [0, -0.06]], PI2 = [[-0.018, 0.012], [-0.006, 0.03], [0.004, 0.03], [0.004, -0.02]], PK = [[0, -0.01], [0, 0.03], [0.008, 0.036], [0.045, 0.036], [0.052, 0.028], [0.052, -0.03], [0, -0.03]];

export async function createHub(renderer, { mobil = false } = {}) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 0.1, 260);
  const [cevre, sizes] = await Promise.all([createCevre(renderer, scene, cam, { mobil }), fetch('./foto/olcu.json').then((r) => r.json()), karakterYukle()]);
  const hero = insan({ atki: '#6a0c0a', ust: [1, 0.95, 0.85] }); scene.add(hero, hero.kuyruk); hero.S.adim = (h) => { if (S.mode === 'yuru') sfx('adim', h); };
  const H = { x: 0, z: Math.min(2, save.z || 2), vx: 0, vz: 0, ry: Math.PI, wr: 0, sp: 0 };

  // ---- tablolar ----
  const loader = new THREE.ImageBitmapLoader(), frames = [], secs = [], WOOD = ['#8a5f45', '#7a5440', '#9a7050'], altin = M('#b98f4a', 0.28, 1), siyah = M('#141318', 0.32), kagit = M('#e9e5dc', 0.9), mermer = M('#8f8c88', 0.72);
  function frame(foto, W, Hh, big, i) {
    const g = new THREE.Group(), [pw, ph] = sizes[foto], k = Math.min(W / pw, Hh / ph), w = pw * k, h = ph * k; const c = fotoM(), p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), c); p.sabit = true; g.add(p); const ekle = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    if (big) { ekle(cerceve(w, h, PB), ahsapM(WOOD[i % 3], 0.42)); ekle(cerceve(w, h, PI2), altin); ekle(new THREE.BoxGeometry(w + 0.2, h + 0.2, 0.03), ahsapM('#5a4032', 0.8), 0, 0, -0.04); const yy = -h / 2; for (const s of [-1, 1]) { const l = ekle(new RoundedBoxGeometry(0.1, 0.95, 0.1, 2, 0.015), ahsapM(WOOD[i % 3], 0.5), s * w * 0.34, yy - 0.28, -0.1); l.rotation.x = 0.2; ekle(new RoundedBoxGeometry(0.12, 0.07, 0.72, 2, 0.015), ahsapM(WOOD[i % 3], 0.5), s * w * 0.34, yy - 0.6 + 0.02, -0.16); } ekle(new RoundedBoxGeometry(w * 0.68, 0.07, 0.05, 2, 0.012), ahsapM(WOOD[i % 3], 0.5), 0, yy - 0.42, -0.13); } else { const m = 0.075; const mw = w + m * 2, mh = h + m * 2; ekle(cerceve(w, h, [[0, 0.002], [m, 0.008]]), kagit); ekle(cerceve(mw, mh, PK), i % 2 ? siyah : ahsapM('#6d4b39', 0.4)); ekle(new THREE.BoxGeometry(mw, mh, 0.02), siyah, 0, 0, -0.02); }
    birlestir(g); scene.add(g); const f = { g, m: c.uniforms, foto, w, h, big, i, tex: null, load: false, hava: SAHNE[foto][0], ns: [], id: frames.length }; frames.push(f); return f;
  }
  const kGeo = new RoundedBoxGeometry(1.95, 0.72, 0.52, 3, 0.02), kg2 = new RoundedBoxGeometry(0.5, 0.52, 0.5, 3, 0.015);
  const BUYUK = { varil: [0.75, 1.05], doner: [0.9, 1.75], roket: [0.9, 2.3], tv: [0.62, 0.6, 1], bank: [1.35, 1.1], kutuk: [0.95, 0.6], yangin: [0.4, 0.75, 1], sira: [0.95, 1], top: [0.42, 0.42, 1], forma: [1, 1.75], hediyeler: [1.15, 1.25], koli: [0.7, 0.6, 1], karatahta: [1.1, 1.75], kupa: [0.55, 0.85, 1], kitaplar: [0.6, 0.45, 1], gonye: [1.1, 1.05], baston: [0.7, 1.55], cam: [1.8, 2.7], fener: [0.5, 0.42, 1], projektor: [0.6, 0.7, 1], balonlar: [1.2, 2.6], evrak: [0.62, 0.5, 1], kart: [0.6, 0.5, 1], bust: [0.62, 1.75], megafon: [0.55, 0.45, 1] };
  const UST = { neon: [1.9, 0.62], sayac: [1.35, 0.42], led: [3.4, 0.5], dal: [1.7, 0.6], boynuz: [0.8, 0.62], kurdele: [1.05, 0.62], saat: [0.62, 0.62], ampul: [0.85, 0.6], balon: [0.5, 0.95], megafon: [0.6, 0.45] }, KUCUK = { sokaklambasi: [0.4, 0.95], cam: [0.6, 0.85], bitki: [0.5, 0.7], fidan: [0.45, 0.65], kravat: [0.32, 0.52], altinbalon: [0.42, 0.62], ahsapfener: [0.3, 0.48], mikrofon: [0.3, 0.5] };
  TABLOLAR.forEach((t, i) => {
    const s = { i, z: ILK - i * ADIM, side: i % 2 ? -1 : 1, rev: 0, t };
    s.big = frame(t.foto, 3.5, 2.65, true, i); s.small = [0, 1, 2].map((j) => { const f = frame(KARELER[i * 3 + j][0], 1.12, 1.12, false, i + j); f.i = i; f.j = j; f.text = KARELER[i * 3 + j][1]; f.idx = i * 3 + j; f.kaide = new THREE.Mesh(kGeo, mermer); f.kaide.castShadow = f.kaide.receiveShadow = true; scene.add(f.kaide); return f; });
    s.sp = splat(t.renk[0], t.renk[1], i * 7.3 + 1); scene.add(s.sp);
    s.props = new THREE.Group(); PROPS[i](s.props); s.props.children.forEach((o) => birlestir(o)); katman(s.props, 1); scene.add(s.props); s.items = [...s.props.children]; s.items.forEach((o) => { if (Math.abs(o.position.x) > 1.3) o.position.x *= 1.32; o.position.z += 0.55; }); s.items.forEach((o) => { o.k = 0; o.scale.setScalar(0.001); o.visible = false; });
    s.candle = makeCandle(t.renk[0], 1.3); scene.add(s.candle); s.pal = null; s.kalici = new THREE.Group(); scene.add(s.kalici);
    for (const f of [s.big, ...s.small]) SAHNE[f.foto].slice(1).forEach((ad, y) => { const n0 = ad.split(':')[0], ust = y === 2; const [en, by, kaide] = f.big ? (ust ? UST[n0] || [0.7, 0.55] : BUYUK[n0] || [0.7, 0.8, 1]) : ust ? (n0 === 'led' ? [f.w + 0.2, 0.3] : n0 === 'dal' ? [0.95, 0.4] : [0.42, 0.34]) : KUCUK[n0] || [0.36, 0.36]; const n = nesne(ad, en, by, n0 === 'led' ? (f.big ? f.w + 0.3 : f.w + 0.15) : undefined); n.yer = y; n.fr = f; if (kaide && !ust) { const q = new THREE.Mesh(kg2, mermer); q.position.y = -0.26; q.castShadow = q.receiveShadow = true; n.add(q); n.kaide = 0.52; } s.kalici.add(n); f.ns.push(n); });
    secs.push(s);
  });
  let X = 4.7;
  function layout() {
    const dar = cam.aspect < 0.85; X = dar ? 3.6 : 4.6; cam.fov = dar ? 58 : cam.aspect < 1.4 ? 50 : 42; cam.updateProjectionMatrix();
    for (const s of secs) {
      const a = s.side; s.big.g.position.set(a * X, s.big.h / 2 + 0.66, s.z); s.big.g.rotation.y = -a * 0.86; s.big.n = V(-a * Math.sin(0.86), 0, Math.cos(0.86));
      s.small.forEach((f, j) => { const x = -a * (X - 0.45 + (j % 2) * 0.3), z = s.z + 2.9 - j * 2.7; f.g.position.set(x, 0.72 + 0.13 + f.h / 2, z); f.g.rotation.y = a * 0.98; f.n = V(a * Math.sin(0.98), 0, Math.cos(0.98)); f.kaide.position.set(x, 0.36, z).addScaledVector(f.n, 0.08); f.kaide.rotation.y = a * 0.98; });
      for (const f of [s.big, ...s.small]) { const r = V(f.n.z, 0, -f.n.x); for (const n of f.ns) { const c = f.g.position.clone(), d = f.big ? f.w / 2 + 0.2 : f.w / 2 + 0.1; n.rotation.y = f.g.rotation.y; if (n.yer === 2) n.position.copy(c).setY(c.y + f.h / 2 + (f.big ? (n.ad === 'led' ? 0.03 : 0.175) : 0.12)).addScaledVector(f.n, f.big ? 0.02 : 0.01); else { const e = f.big ? (n.kaide ? 0.42 : 0.55) : 0.2; n.position.copy(c).addScaledVector(r, (n.yer ? 1 : -1) * (d + e)).addScaledVector(f.n, f.big ? 0.12 : 0.1).setY(f.big ? n.kaide || 0 : 0.72); } n.y0 = n.position.y; } }
      s.sp.position.x = a * (X - 0.9); s.sp.position.z = s.z + 0.7; s.props.position.set(a * X, 0, s.z - 0.2).addScaledVector(s.big.n, 0.35); s.props.rotation.y = -a * 0.86;
      const q = s.big.g.position.clone().addScaledVector(s.big.n, 0.75), r = V(s.big.n.z, 0, -s.big.n.x); s.candle.position.copy(q).addScaledVector(r, s.big.w / 2 - 0.1).setY(0); s.palP = q.clone().addScaledVector(r, -s.big.w / 2 + 0.1).addScaledVector(s.big.n, 0.35).setY(0); s.pal?.position.copy(s.palP);
    }
  }
  const girisMum = makeCandle('#a81712', 1.35); girisMum.position.set(0.62, 0, 2.5); scene.add(girisMum);

  // ---- pasta ----
  const cake = new THREE.Group(); cake.position.set(0, 0, SON); scene.add(cake); const cakeSp = splat('#c9807a', '#d9a51c', 77); cakeSp.position.z = SON; scene.add(cakeSp); cakeSp.u.sat.value = 1;
  const krem = { roughness: 0.5 }, sir = { roughness: 0.12 }; cyl(1.75, 1.62, 0.07, '#f4f1ec', 0, 0.82, 0, cake, 64, { roughness: 0.15 }); cyl(0.16, 0.3, 0.8, '#e6e1da', 0, 0.4, 0, cake, 40, { roughness: 0.15 }); cyl(0.8, 0.9, 0.06, '#e6e1da', 0, 0.03, 0, cake, 48, { roughness: 0.15 });
  for (const [r, h, y, c, ic] of [[1.32, 0.62, 0.855, '#efd9c2', '#9c1017'], [0.94, 0.52, 1.475, '#f6ebdc', '#d8736c'], [0.6, 0.44, 1.995, '#efd9c2', '#9c1017']]) {
    cyl(r, r, h, c, 0, y + h / 2, 0, cake, 72, krem); cyl(r * 1.022, r * 1.03, 0.085, ic, 0, y + h - 0.015, 0, cake, 72, sir); const n = Math.round(r * 19); for (let i = 0; i < n; i++) { const a = i / n * 6.283, l = 0.1 + ((i * 7) % 5) * 0.05; cyl(0.052, 0.036, l, ic, Math.cos(a) * r * 1.004, y + h - 0.05 - l / 2, Math.sin(a) * r * 1.004, cake, 12, sir); ball(0.0369, ic, Math.cos(a) * r * 1.004, y + h - 0.05 - l, Math.sin(a) * r * 1.004, cake, 1, sir); }
    const m = Math.round(r * 24); for (let i = 0; i < m; i++) { const a = i / m * 6.283; const b = ball(0.068, '#fbf6ec', Math.cos(a) * r * 1.02, y + 0.045, Math.sin(a) * r * 1.02, cake, 1, krem); b.scale.set(1, 0.85, 1); }
    if (r > 0.7) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + r; ball(0.075, '#a30f18', Math.cos(a) * (r - 0.1), y + h + 0.065, Math.sin(a) * (r - 0.1), cake, 1, { roughness: 0.1 }); }
  }
  const yas = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.5), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, color: new THREE.Color(1.5, 1.2, 0.7), map: textTex(310, 250, (g, w, h) => { g.font = '600 240px Caveat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd77a'; g.fillText('17', w / 2, h * 0.54); }) })); yas.position.set(0, 1.76, 0.985); cake.add(yas);
  const cs = []; for (let i = 0; i < 13; i++) { const c = makeCandle(TABLOLAR[i].renk[0], 0.92), up = i < 5, a = up ? i / 5 * 6.283 - 1.57 : (i - 5) / 8 * 6.283 + 0.2, r = up ? 0.4 : 0.77; c.position.set(Math.cos(a) * r, up ? 2.44 : 1.995, Math.sin(a) * r); cake.add(c); c.lit = 1; c.visible = false; cs.push(c); }
  for (const [s, c, r, x, z] of [[0.7, '#1f5fae', '#f4f1ec', -2.6, 0.9], [0.5, '#d9a51c', '#1a2c66', -2, 1.8], [0.62, '#2f7d58', '#f0e2b0', 2.5, 1.1], [0.44, '#b01a28', '#f4f1ec', 1.9, 1.95]]) { const q = gift(s, c, r); q.position.set(x, 0, z); q.rotation.y = x; cake.add(q); }
  const bl = []; for (let i = 0; i < 10; i++) { const b = balloon(TABLOLAR[i].renk[0], 2.4 + (i % 3) * 0.5), a = Math.PI + (i / 9) * Math.PI; b.position.set(Math.cos(a) * 4.6, 0, Math.sin(a) * 2.6); cake.add(b); bl.push(b); }
  const tmp = new THREE.Object3D(), conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.08), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.4 }), 360); conf.visible = false; conf.frustumCulled = false; conf.layers.set(1); scene.add(conf); const cf = Array.from({ length: 360 }, () => ({})); cf.forEach((_, i) => conf.setColorAt(i, col(['#c4201c', '#e0ad12', '#1c7ac0', '#2f8a5c', '#f4f1ec'][i % 5])));
  const smoke = Array.from({ length: 13 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: '#cfc8d6', transparent: true, opacity: 0, depthWrite: false, fog: false })); s.layers.set(1); scene.add(s); s.t = 9; return s; });

  // ---- durum ----
  const S = { mode: 'giris', t: 0, yaw: 0, off: 0, focus: null, dive: null, party: 0, gece: 0, tutku: 0, offH: 0, dik: 0, dikH: 0, cev: -9 }; const camP = V(3, 1.6, 6), camL = V(0, 1.2, 0); let first = true;
  const isDone = (i) => save.done.includes(TABLOLAR[i].id); const UK = [[3.5, 2.6, 1.3], [3.4, 0.45, 0.28], [0.9, 1.7, 0.55], [0.55, 0.4, 0.2], [9, 6, 2.6], [1.2, 2, 2.6], [2.2, 1.2, 0.4]];
  function refresh() { const n = save.done.length; cs.forEach((c, k) => { c.visible = k < n; }); secs.forEach((s) => { s.done = isDone(s.i); s.candle.visible = s.done; if (s.done && !s.pal) { s.pal = insan({ tip: 'arkadas', atki: s.t.renk[0], ust: UK[s.i % UK.length], faz: s.i * 0.7 }); s.pal.rotation.y = -s.side * 0.9; scene.add(s.pal, s.pal.kuyruk); if (s.palP) s.pal.position.copy(s.palP); } if (s.pal) s.pal.visible = s.done; }); }
  layout(); refresh();

  // Yükleme sırası: aynı anda en çok beş dosya, hep en yakındaki önce; fotoğraflar nesnelerden önce gelir
  const sira = []; let inen = 0;
  const uzakZ = (f) => Math.abs(f.g.position.z - H.z + 5);
  function indir() {
    while (inen < 5 && sira.length) { let k = 0, m = 1e9; sira.forEach((q, i) => { const u = uzakZ(q.f) + (q.n ? 11 : 0) + (q.f.big ? 0 : 1.5); if (u < m) { m = u; k = i; } }); const q = sira.splice(k, 1)[0]; inen++; const bit = () => { inen--; indir(); }; if (q.n) q.n.yukle().then(bit, bit); else fotoYukle(q.f).then(bit, () => { q.f.load = false; setTimeout(bit, 1200); }); }
  }
  // Ekran kartı işleri kare başına bir tane yapılır, böylece yürürken takılmaz
  const isler = [], isEkle = (f) => new Promise((res) => isler.push(() => { f(); res(); }));
  const fotoYukle = (f) => loader.loadAsync(fotoURL(f.foto)).then((b) => isEkle(() => { if (!f.load) { b.close?.(); return; } const t = new THREE.Texture(b); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; renderer.initTexture(t); f.tex = t; f.m.map.value = t; }));
  hazirlik.f = async (o) => { const T = new Set(); o.traverse((q) => { if (q.isMesh) for (const v of Object.values(q.material)) if (v?.isTexture) T.add(v); }); await cevre.derle(o); for (const t of T) await isEkle(() => renderer.initTexture(t)); };
  function textures() {
    let yeni = false; for (const f of frames) {
      const d = Math.abs(f.g.position.z - H.z + 6);
      if (d < 36 && !f.load) { f.load = yeni = true; sira.push({ f }); for (const n of f.ns) if (n.yukle && !n.sirada) { n.sirada = true; sira.push({ f, n }); } }
      else if (d > 54 && f.load) { const i = sira.findIndex((q) => q.f === f && !q.n); if (i >= 0) sira.splice(i, 1); f.tex?.image?.close?.(); f.tex?.dispose(); f.tex = null; f.m.map.value = null; f.m.on.value = 0; f.load = false; }
    }
    if (yeni) indir();
  }
  // Uzaktaki nesneler sahneden çıkarılır; yalnız gizlemek yetmez, konumları yine hesaplanır
  const koy = (o, v) => { o.visible = v; if (v !== !!o.parent) v ? scene.add(o) : scene.remove(o); };
  const uzak = (f, k) => Math.hypot(f.g.position.x + f.n.x * k - H.x, f.g.position.z + f.n.z * k - H.z);
  function nearest() { let best = null, bd = 9; for (const f of frames) { if (Math.abs(f.g.position.z - H.z) > 6) continue; const d = uzak(f, f.big ? 1.7 : 1.15) - (f.big ? 0.75 : 0); if (d < (f.big ? 2.2 : 1.6) && d < bd) { bd = d; best = f; } } if (H.z < SON + 5.4) best = { cake: true }; return best; }

  const lp = V(0, 2, 0); let hv = null;
  function atmosfer(dt) {
    const cd = Math.abs(H.z - SON); let kar;
    if (S.mode === 'final') kar = [['gecepasta', S.gece], ['pasta', 1 - S.gece]]; else {
      const o = (S.dive?.f ? [[S.dive.f, 0.1]] : frames.filter((f) => Math.abs(f.g.position.z - H.z) < 8).map((f) => [f, uzak(f, f.big ? 1.6 : 1.1) * (f.big ? 0.72 : 1) - (S.focus === f ? 1.2 : 0)])).sort((a, b) => a[1] - b[1])[0];
      const w = o ? 1 - yum(1.5, 5.2, o[1]) : 0, p = 1 - yum(5, 26, cd); kar = [['pasta', p], [o?.[0].hava || 'bosluk', w * (1 - p)], ['bosluk', (1 - w) * (1 - p)]]; S.tutku = p;
    }
    const f = S.dive?.f || (S.focus?.g ? S.focus : null); let guc = 0, titre = 0; if (cake.visible && cd < 12) { lp.set(0.5, 3.1, SON + 1.7); guc = cs.reduce((a, c) => a + (c.visible ? c.lit : 0), 0) * 0.16 * (1 + S.gece * 3.4); } else if (S.mode === 'giris') { lp.set(0.62, 1.05, 2.75); guc = 2.2; titre = 0.3; } else if (f) { lp.copy(f.g.position).addScaledVector(f.n, f.big ? 1.7 : 1.1); lp.y += f.big ? 0.7 : 0.5; guc = f.big ? 7 : 3.4; titre = f.hava === 'karanlik' ? 1 : 0; }
    hv = cevre.uygula(kar, dt, { x: H.x, z: H.z, lambaYer: lp, lambaGuc: guc, titre, hizli: S.mode === 'final' ? 1.6 : 1 }); S.hava = hv;
  }

  function update(dt) {
    S.t += dt; const t = S.t, walk = S.mode === 'yuru'; let ix = 0, iy = 0; if (walk) { ix = input.x; iy = input.y; if (input.ptr.down && (input.ptr.dx || input.ptr.dy)) { const h = input.touch ? 0.0042 : 0.0036; S.cev = t; S.offH = Math.max(-2.6, Math.min(2.6, S.offH - input.ptr.dx * h)); S.dikH = Math.max(-0.45, Math.min(0.6, S.dikH + input.ptr.dy * h * 0.6)); } } S.off = damp(S.off, S.offH, 9, dt); S.dik = damp(S.dik, S.dikH, 9, dt);
    const il = Math.hypot(ix, iy); if (il > 1) { ix /= il; iy /= il; } const yaw = S.yaw + S.off, sp = input.held('c') ? 4.7 : input.touch ? 2.1 + 1.5 * yum(0.86, 1, il) : 2.35;
    const wx = (ix * Math.cos(yaw) + iy * Math.sin(yaw)) * sp, wz = (iy * Math.cos(yaw) - ix * Math.sin(yaw)) * sp, iv = il > 0.1 ? 4.2 : 6.5; H.vx = damp(H.vx, wx, iv, dt); H.vz = damp(H.vz, wz, iv, dt);
    // önce dönülür, sonra yürünür: hız gövdenin baktığı yöne akar
    H.sp = Math.hypot(H.vx, H.vz); let d = 0; if (il > 0.1) { d = aci(Math.atan2(wx, wz) - H.ry); } H.wr = damp(H.wr, d * 6.2, 9, dt); H.ry += H.wr * dt; const uy = Math.max(0.25, Math.cos(d)); if (walk || S.mode === 'dal') { H.x += H.vx * uy * dt; H.z += H.vz * uy * dt; } if (t - S.cev > 1.4 && il > 0.1) { S.offH = damp(S.offH, 0, 0.45, dt); S.dikH = damp(S.dikH, 0, 0.45, dt); }
    if (walk) { const lim = X - 1.55; H.x = Math.max(-lim, Math.min(lim, H.x)); H.z = Math.max(SON + 2.9, Math.min(5, H.z)); }
    const near = walk ? nearest() : S.mode === 'dal' ? S.focus : null; if (walk) S.focus = near; let bak = Math.sin(t * 0.37) * 0.16, bakY = 0; if (near?.g) { bak = Math.max(-1.25, Math.min(1.25, aci(Math.atan2(near.g.position.x - H.x, near.g.position.z - H.z) - H.ry))); bakY = near.big ? 0.22 : 0; } else if (near?.cake) { bak = aci(Math.atan2(-H.x, SON - H.z) - H.ry); bakY = 0.3; } if (S.mode === 'giris') { bak = 0.15 + Math.sin(t * 0.5) * 0.1; bakY = 0.05; }
    hero.position.set(H.x, 0, H.z); hero.rotation.y = H.ry; hero.guncelle(dt, t, { hiz: H.sp * uy, donus: H.wr, bak, bakY, huzun: (1 - S.tutku) * (near?.g ? 0.35 : 0.8), dans: S.party });
    atmosfer(dt); const A = cevre.S.a, gece = 1 - Math.min(1, (A.yer.r + A.yer.g + A.yer.b) / 0.9);

    girisMum.visible = H.z > -14; if (girisMum.visible) girisMum.tick(t);
    for (const s of secs) {
      const dz = Math.abs(s.z - H.z), vis = s.z < H.z + 9 && dz < 44; s.sp.visible = vis; koy(s.kalici, vis && dz < 30); for (const n of s.kalici.children) n.visible = dz < (n.fr.big ? 30 : 17); koy(s.props, dz < 26); [s.big, ...s.small].forEach((f) => { koy(f.g, vis); if (f.kaide) koy(f.kaide, vis); }); s.candle.visible = s.done && vis; if (s.pal) s.pal.visible = s.done && vis && dz < 30; if (s.pal) s.pal.kuyruk.visible = false; if (!vis) { if (!s.done) s.rev = 0; continue; }
      const close = Math.max(0, 1 - Math.hypot(s.big.g.position.x - H.x, s.z - H.z) / 7.5), want = s.done ? 4.6 : close > 0 ? 1.1 + close * 3.4 : 0.5; s.rev = damp(s.rev, want, s.done ? 1.6 : 2.4, dt); s.sp.u.r.value = s.rev; s.sp.u.sat.value = damp(s.sp.u.sat.value, s.done ? 0.9 : 0.1 + close * 0.62, 2.5, dt); s.sp.u.isik.value.copy(A.yer);
      s.items.forEach((o, j) => { const on = s.done || close > 0.3; o.k = damp(o.k, on ? 1 : 0, 4 + j * 0.6, dt); o.visible = o.k > 0.02; const e = o.k; o.scale.setScalar(Math.max(0.001, e * (1 + Math.sin(e * Math.PI) * 0.3))); if (o.don) o.rotation.y += dt * o.don; if (o.sal) { o.rotation.z = Math.sin(t * 1.1 + o.sal) * 0.05; o.position.y = Math.sin(t * 0.9 + o.sal) * 0.06; } if (o.zil && close > 0.4) o.rotation.z = Math.sin(t * 40) * 0.02; if (o.canli && o.visible) { for (const q of o.canli.don) q.rotation.y += dt * q.don; if (o.canli.sal) o.canli.position.y = 1.25 + Math.sin(t * 1.3) * 0.08; } });
      if (dz < 24) for (const n of s.kalici.children) { for (const o of n.don) o.rotation.y += dt * o.don; if (n.sal) { n.position.y = n.y0 + Math.sin(t * 0.8 + n.fr.id) * 0.02 * n.sal; n.rotation.z = Math.sin(t * 0.7 + n.fr.id * 2) * 0.05 * n.sal; } n.yanan?.forEach((q) => { q.material.opacity = 0.25 + Math.max(0, Math.sin(t * 2.4 + q.yan * 1.7)) * 0.5; }); if (n.isik?.titrer) n.isik.material.opacity = Math.sin(t * 31) * Math.sin(t * 7.3) > 0.55 ? 0.15 : 0.65; }
      if (s.done) { s.candle.tick(t + s.i); if (s.pal.visible) { const nh = Math.hypot(s.pal.position.x - H.x, s.pal.position.z - H.z), b = aci(Math.atan2(H.x - s.pal.position.x, H.z - s.pal.position.z) - s.pal.rotation.y); if (nh < 6 && Math.abs(b) > 0.7) s.pal.rotation.y += b * dt * 1.6; s.pal.guncelle(dt, t, { bak: nh < 7 ? Math.max(-1.1, Math.min(1.1, b)) : 0, kolSalla: (s.sal = damp(s.sal || 0, nh < 3.6 ? 1 : 0, 3, dt)), kuyrukVar: dz < 12 }); } }
    }
    for (const f of frames) { if (!f.g.visible) continue; const nr = near === f || S.dive?.f === f; f.m.on.value = damp(f.m.on.value, f.tex ? 1 : 0, 3, dt); const u = Math.hypot(f.g.position.x - H.x, f.g.position.z - H.z); f.m.sat.value = damp(f.m.sat.value, nr || (f.big && isDone(f.i)) ? 1 : u < 7 ? 0.75 : 0.25, 3, dt); f.m.isik.value = damp(f.m.isik.value, nr ? 1.06 : 0.92 - gece * 0.34, 3, dt); f.m.ton.value.copy(A.gun); }

    const cd = Math.abs(H.z - SON); cakeSp.visible = cake.visible = cd < 50; cakeSp.u.r.value = damp(cakeSp.u.r.value, cd < 16 ? 5.4 : 2.4, 1.8, dt); cakeSp.u.isik.value.copy(A.yer); if (cake.visible) { cs.forEach((c, i) => { if (!c.visible) return; c.tick(t + i * 2, c.lit); c.halo.material.opacity = 0.2 + S.gece * 0.4; }); bl.forEach((b) => { b.rotation.z = Math.sin(t + b.sal) * 0.05; }); }
    if (S.guests) S.guests.forEach((f, i) => { f.guncelle(dt, t, { dans: S.party, kolSalla: S.party ? 0 : i % 3 ? 0 : 1, bakY: 0.2 }); });
    if (conf.visible) { cf.forEach((c, i) => { c.vy = Math.max(-1.3, c.vy - 5 * dt); c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.vx *= 0.985; c.vz *= 0.985; if (c.y < 0.03) c.y = S.party ? 6 + Math.random() * 3 : 0.03; tmp.position.set(c.x, c.y, c.z); tmp.rotation.set(t * 3 + i, t * 2 + i, i); tmp.updateMatrix(); conf.setMatrixAt(i, tmp.matrix); }); conf.instanceMatrix.needsUpdate = true; }
    smoke.forEach((s) => { s.t += dt; if (s.t < 2.4) { s.position.y += dt * 0.55; s.position.x += Math.sin(s.t * 4) * dt * 0.1; s.scale.setScalar(0.2 + s.t * 0.4); s.material.opacity = 0.3 * (1 - s.t / 2.4); } else s.material.opacity = 0; });
    camera(dt); textures(); isler.shift()?.();
  }

  function camera(dt) {
    let p, l, k = S.t - S.cev < 0.4 ? 9 : 3.2; const dar = cam.aspect < 0.85, t = S.t;
    if (S.mode === 'giris') { const a = Math.sin(t * 0.11) * 0.16; p = V(H.x + (dar ? 0.25 : -0.95) + a, dar ? 1.5 : 1.32, H.z + (dar ? 4.6 : 3.5)); l = V(H.x + (dar ? 0.15 : -0.85), dar ? 1.95 : 1.12, H.z); H.ry = 0.18; }
    else if (S.mode === 'dal') { const f = S.dive.f; S.dive.k = Math.min(1, S.dive.k + dt / (f.big ? 1.35 : 1.1)); const e = S.dive.k ** 2.2, c = f.g.position, fit = Math.max(0.3, Math.min(f.h, f.w / cam.aspect) / 2 / Math.tan(cam.fov * Math.PI / 360) * 0.97), end = c.clone().addScaledVector(f.n, fit); p = S.dive.p.clone().lerp(end, S.dive.out ? 1 - e : e); l = S.dive.l.clone().lerp(c, S.dive.out ? 1 - e : Math.min(1, e * 1.6)); cam.position.copy(p); cam.lookAt(l); camP.copy(p); camL.copy(l); if (S.dive.k >= 1 && !S.dive.fin) { S.dive.fin = true; S.dive.res(); } return; }
    else if (S.mode === 'final') { const a = Math.sin((t - S.f0) * 0.12) * 0.5, R = dar ? 9.4 : 7.4; p = V(Math.sin(a) * R, dar ? 3.4 : 2.9, SON + Math.cos(a) * R); l = V(0, dar ? 1.5 : 1.85, SON); k = 1.3; }
    else {
      const f = S.focus; let fy = 0; if (f?.g) fy = -Math.sign(f.g.position.x) * 0.36; S.yaw = damp(S.yaw, fy, 1.1, dt); const y = S.yaw + S.off, R = f?.cake ? 6.4 : f?.big ? (dar ? 5.6 : 5) : f ? (dar ? 4.3 : 3.5) : (dar ? 4.9 : 4.1) + H.sp * 0.12; S.R = damp(S.R ?? R, R, 2, dt);
      p = V(H.x * 0.9 + Math.sin(y) * S.R + (f || dar ? 0 : 0.45), f?.cake ? 2.35 : f?.big ? 1.85 : 1.72, H.z + Math.cos(y) * S.R); l = V(H.x * 0.9 - Math.sin(y) * 2.6, f?.cake ? 1.55 : 1.3, H.z - Math.cos(y) * 2.6);
      if (f?.g) {
        // kahraman kenarda, fotoğraf ortada kalsın
        const c = f.g.position, dx = H.x - c.x, dz = H.z - c.z, u = Math.hypot(dx, dz) || 1, a = dx / u, b = dz / u; let sx = b, sz = -a; if (sx * c.x > 0) { sx = -sx; sz = -sz; } const yn = f.big ? (dar ? 0.75 : 1.5) : dar ? 0.98 : 1.45, gr = f.big ? Math.max(2.3, (dar ? 8.2 : 7) - u) : Math.max(1.7, (dar ? 5.2 : 4.5) - u);
        p.set(H.x + a * gr + sx * yn, f.big ? 1.8 : 1.62, H.z + b * gr + sz * yn); l.set(c.x + a * 0.6 + sx * (dar ? 0 : 0.12), c.y - (dar ? (f.big ? 1.05 : 0.62) : f.big ? 0.3 : 0.3), c.z + b * 0.6 + sz * (dar ? 0 : 0.12)); k = 1.9;
        const dn = S.off * 0.55, cs2 = Math.cos(dn), sn = Math.sin(dn), qx = p.x - c.x, qz = p.z - c.z; p.x = c.x + qx * cs2 + qz * sn; p.z = c.z + qz * cs2 - qx * sn;
      } else if (f?.cake && dar) l.y = 0.45;
      p.y = Math.max(0.5, p.y + S.dik * (f?.g ? 1.2 : 2.2)); l.y -= S.dik * 0.8;
    }
    if (first) { camP.copy(p); camL.copy(l); first = false; } const e = 1 - Math.exp(-k * dt); camP.lerp(p, e); camL.lerp(l, e);
    // elde tutulan kameranın hafif salınımı
    const q = 0.012 + H.sp * 0.0035; cam.position.set(camP.x + Math.sin(t * 0.9) * q, camP.y + Math.sin(t * 1.3 + 1) * q * 0.8, camP.z); cam.lookAt(camL.x + Math.sin(t * 0.7 + 2) * q, camL.y + Math.sin(t * 1.1) * q, camL.z);
  }

  return {
    S, H, secs, frames, SON, cevre, update, refresh, render: () => cevre.render(), get hava() { return S.hava; },
    // Açılışta her şey bir kez görünmeden çizilir: gölgelendiriciler ve geometriler yürüyüş başlamadan hazır olur
    async isin() {
      const o = ornekler(), geri = []; o.position.set(0, -1, -4); scene.add(o); scene.traverse((q) => { geri.push([q, q.visible, q.frustumCulled]); q.visible = true; q.frustumCulled = false; });
      await cevre.derle(scene); cevre.render(); geri.forEach(([q, v, f]) => { q.visible = v; q.frustumCulled = f; }); scene.remove(o);
    },
    resize(w, h) { cam.aspect = w / h; layout(); cevre.boyut(w, h, renderer.getPixelRatio()); }, seviye(n) { cevre.seviye(n); if (cevre.S.w) cevre.boyut(cevre.S.w, cevre.S.h, renderer.getPixelRatio()); },
    start() { S.mode = 'yuru'; H.ry = Math.PI; first = false; }, get focus() { return S.mode === 'yuru' ? S.focus : null; },
    dive(f, out = false) {
      const sx = -Math.sign(f.g.position.x); if (out) { H.x = Math.max(-(X - 1.55), Math.min(X - 1.55, f.g.position.x + f.n.x * (f.big ? 2.5 : 1.7))); H.z = f.g.position.z + f.n.z * (f.big ? 2.3 : 1.5); H.vx = H.vz = H.wr = 0; save.z = H.z; S.focus = f; S.yaw = sx * 0.5; }
      return new Promise((res) => { const p = out ? V(H.x * 0.9 + Math.sin(S.yaw) * 4.6, 1.85, H.z + Math.cos(S.yaw) * 4.6) : camP.clone(), l = out ? V(H.x * 0.9, 1.5, H.z - 1.5).lerp(f.g.position, 0.5) : camL.clone(); S.dive = { f, k: 0, p, l, out, res: () => { if (out) { S.mode = 'yuru'; S.dive = null; } res(); } }; S.mode = 'dal'; });
    },
    cer: {
      begin(n) { S.mode = 'final'; S.f0 = S.t; S.gece = 1; H.vx = H.vz = H.wr = 0; H.x = 0; H.z = SON + 2.7; H.ry = Math.PI * 0.9; cs.forEach((c) => { c.lit = 0; }); const N = Math.max(5, n); S.guests = Array.from({ length: N }, (_, i) => { const f = insan({ tip: 'arkadas', atki: TABLOLAR[i].renk[0], ust: UK[i % UK.length], faz: i * 0.61 }); const a = -0.3 - (i + 0.5) / N * 2.55; f.position.set(Math.cos(a) * 3.35, 0, SON + Math.sin(a) * 2.95); f.rotation.y = Math.atan2(-f.position.x, SON - f.position.z); scene.add(f, f.kuyruk); return f; }); },
      light(i) { cs[i].lit = 1; sfx('tik'); },
      blow(k, n) { cs.forEach((c, i) => { if (!c.visible || c.out) return; const th = (i + 1) / n; c.lit = k >= th ? 0 : 1 - Math.max(0, k - th + 0.25) * 2 + Math.random() * 0.2; if (k >= th) { c.out = true; c.lit = 0; const w = c.getWorldPosition(V(0, 0, 0)); smoke[i].position.copy(w).setY(w.y + 0.6); smoke[i].t = 0; } }); },
      boom() { S.party = 1; S.gece = 0.35; conf.visible = true; cf.forEach((c) => { const a = Math.random() * 6.28, v = 1 + Math.random() * 4; c.x = 0; c.y = 2.6; c.z = SON; c.vx = Math.cos(a) * v; c.vz = Math.sin(a) * v; c.vy = 3 + Math.random() * 5; }); },
      end() { S.party = 0; S.gece = 0; S.mode = 'yuru'; conf.visible = false; S.guests?.forEach((f) => scene.remove(f, f.kuyruk)); S.guests = null; cs.forEach((c) => { c.lit = 1; c.out = false; }); H.z = SON + 4; },
    },
  };
}
