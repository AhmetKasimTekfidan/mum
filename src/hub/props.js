// Her tablonun önünde zemine serilen küçük eşyalar (fotoğraflardan alınma)
import { THREE, box, cyl, ball, mat, mesh, textTex, plane } from '../core/three-kit.js';
import { nesne } from './nesne.js';

const at = (g, x, z, ry = 0) => { g.position.set(x, 0, z); g.rotation.y = ry; return g; };
const grp = () => new THREE.Group();
function desk(c = '#d9a45c', leg = '#e2622c') {
  const g = grp(); box(1.2, 0.07, 0.62, c, 0, 0.74, 0, g); for (const x of [-0.5, 0.5]) { box(0.06, 0.72, 0.06, leg, x, 0.36, 0, g); box(0.08, 0.06, 0.56, leg, x, 0.03, 0, g); } return g;
}
function chair(c = '#8f959f', leg = '#e2622c') { const g = grp(); box(0.44, 0.05, 0.42, c, 0, 0.45, 0, g); box(0.44, 0.4, 0.05, c, 0, 0.82, -0.2, g); for (const x of [-0.18, 0.18]) for (const z of [-0.17, 0.17]) box(0.045, 0.44, 0.045, leg, x, 0.22, z, g); return g; }
const cam = (h) => nesne('cam', h * 0.7, h);
const hazir = (ad, en, boy, x, z, ry = 0, y = 0) => { const n = nesne(ad, en, boy), g = grp(); n.position.y = y; g.add(n); g.canli = n; return at(g, x, z, ry); };
function gift(s, c, r) { const g = grp(); box(s, s * 0.8, s, c, 0, s * 0.4, 0, g); box(s * 1.02, s * 0.82, s * 0.18, r, 0, s * 0.4, 0, g); box(s * 0.18, s * 0.82, s * 1.02, r, 0, s * 0.4, 0, g); ball(s * 0.13, r, -s * 0.12, s * 0.88, 0, g, 0); ball(s * 0.13, r, s * 0.12, s * 0.88, 0, g, 0); return g; }
function balloon(c, h) { const g = grp(); const b = ball(0.34, c, 0, h, 0, g, 2); b.scale.y = 1.2; cyl(0.01, 0.06, 0.09, c, 0, h - 0.43, 0, g, 5); cyl(0.008, 0.008, h - 0.45, '#8b8593', 0, (h - 0.45) / 2, 0, g, 4); g.sal = Math.random() * 9; return g; }

export const PROPS = [
  // 1 Gece Döneri: sarı variller, altın sandalye, döner
  (o) => {
    for (const [x, z] of [[-2.5, 0.8], [2.6, 0.2]]) { const b = grp(); cyl(0.42, 0.42, 1.1, '#e8b62c', 0, 0.55, 0, b, 14); for (const y of [0.36, 0.74]) cyl(0.44, 0.44, 0.05, '#c9971d', 0, y, 0, b, 14); cyl(0.7, 0.7, 0.05, '#f0eeee', 0, 1.13, 0, b, 14); o.add(at(b, x, z)); }
    o.add(hazir('tabela:Bugün: döner', 0.95, 0.5, 1.5, 1.6, -0.3));
    o.add(at(chair('#d7a52f', '#b98a1f'), -1.4, 1.9, 0.6));
  },
  // 2 Geri Sayım: roket, ekran
  (o) => {
    o.add(hazir('drone', 0.95, 0.5, 2.3, 1.1, -0.4, 1.25));
    const s = grp(); box(1.7, 1, 0.1, '#1d2233', 0, 1.15, 0, s); box(0.08, 0.7, 0.08, '#474d5c', 0, 0.35, 0, s);
    const p = plane(1.55, 0.82, textTex(256, 136, (g) => { g.fillStyle = '#131726'; g.fillRect(0, 0, 256, 136); g.fillStyle = '#c4f24a'; g.font = '600 24px Outfit'; g.textAlign = 'center'; g.fillText('ZAMANI GELDİ', 128, 42); g.fillStyle = '#fff'; g.font = '600 48px Outfit'; g.fillText('00:45:11', 128, 100); })); p.position.set(0, 1.15, 0.06); s.add(p); o.add(at(s, -2.3, 1.3, 0.5));
  },
  // 3 Bank ve çam
  (o) => { const b = grp(); box(2.3, 0.08, 0.5, '#8a5a3a', 0, 0.48, 0, b); for (const x of [-0.95, 0.95]) box(0.08, 0.46, 0.42, '#565b63', x, 0.23, 0, b); o.add(at(b, 0.5, 1.9, -0.15)); o.add(at(cam(3.4), -2.5, 0.4)); o.add(at(cam(2.3), 2.6, -0.4)); },
  // 4 Zil ve dolaplar
  (o) => {
    for (let i = 0; i < 3; i++) { const l = grp(); box(0.56, 1.8, 0.5, i === 1 ? '#d9403f' : '#3f5f9c', 0, 0.9, 0, l); box(0.36, 0.05, 0.02, '#22304f', 0, 1.5, 0.26, l); box(0.05, 0.14, 0.04, '#e8e6ea', 0.18, 0.95, 0.27, l); o.add(at(l, -2.9 + i * 0.6, 0.1)); }
    const z = grp(); cyl(0.05, 0.05, 1.9, '#565b63', 0, 0.95, 0, z, 6); const b = cyl(0.42, 0.42, 0.14, '#d9403f', 0, 2, 0.05, z, 14); b.rotation.x = Math.PI / 2; ball(0.1, '#f0c419', 0, 2, 0.16, z, 1); z.zil = 1; o.add(at(z, 2.4, 1));
  },
  // 5 Kale ve top
  (o) => { const k = grp(); for (const x of [-1.2, 1.2]) cyl(0.045, 0.045, 1.5, '#ffffff', x, 0.75, 0, k, 7); const u = cyl(0.045, 0.045, 2.48, '#ffffff', 0, 1.5, 0, k, 7); u.rotation.z = Math.PI / 2; for (let i = -5; i < 6; i++) { box(0.012, 1.6, 0.012, '#cfd6df', i * 0.22, 0.75, -0.3, k).rotation.x = -0.35; } o.add(at(k, 2.3, 0.4, -0.5)); const t = ball(0.24, '#fbfafa', 0, 0.24, 0, null, 1); const w = grp(); w.add(t); for (const [a, b, c] of [[0.17, 0.33, 0.14], [-0.15, 0.3, 0.17], [0, 0.44, 0.1]]) ball(0.06, '#26222e', a, b, c, w, 0); o.add(at(w, -1.6, 1.9)); },
  // 6 Hediyeler
  (o) => { o.add(at(gift(0.9, '#f0c419', '#22357a'), 2.2, 0.8, 0.3), at(gift(0.6, '#c9302b', '#ffffff'), 1.4, 1.6, -0.4), at(gift(0.7, '#22357a', '#f0c419'), -2.2, 1.1, 0.5), at(gift(0.42, '#4b9b76', '#f6e7b0'), -1.4, 1.9, 0.1)); },
  // 7 Tahta ve sıra
  (o) => { const b = grp(); box(2, 1.15, 0.07, '#9aa0a8', 0, 1.45, 0, b); const p = plane(1.88, 1.03, textTex(376, 206, (g) => { g.fillStyle = '#fbfcff'; g.fillRect(0, 0, 376, 206); g.font = '600 26px Caveat'; g.fillStyle = '#35333c'; g.fillText('Süper Lig Puan Durumu', 80, 34); g.fillStyle = '#2f62c4'; ['1. Demli çay   98', '2. Tost   95', '3. Uyku   87', '4. Matematik   12'].forEach((s, i) => g.fillText(s, 60, 74 + i * 34)); })); p.position.set(0, 1.45, 0.045); b.add(p); for (const x of [-0.8, 0.8]) box(0.06, 0.95, 0.06, '#565b63', x, 0.45, 0, b); ['#ff5a5a', '#5ad1ff', '#ffd45a', '#8aff7a', '#d38aff', '#ff5a5a', '#5ad1ff'].forEach((c, i) => { const l = ball(0.045, c, -0.95 + i * 0.32, 2.07, 0.03, b, 0, { emissive: c, emissiveIntensity: 0.7 }); l.castShadow = false; }); o.add(at(b, 2.4, 0.7, -0.4)); const d = desk(); o.add(at(d, -1.9, 1.5, 0.3)); },
  // 8 Gönye, pergel, küp
  (o) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1.7, 0); s.lineTo(0, 1.7); const h = new THREE.Path(); h.moveTo(0.3, 0.3); h.lineTo(0.95, 0.3); h.lineTo(0.3, 0.95); s.holes.push(h); const t = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: false }), mat('#e3c26b'), 0, 0, 0); const g = grp(); g.add(t); o.add(at(g, 1.6, 1, -0.35)); const a = ball(0.42, '#3c6e57', 0, 0.36, 0, null, 0); const k = grp(); k.add(a); k.don = 0.4; o.add(at(k, -2.1, 1.7)); cyl(0, 0.5, 0.9, '#d8d2c4', -2.7, 0.45, 0.5, o, 4); },
  // 9 Kardan adam, şeker baston
  (o) => { const k = grp(); ball(0.5, '#ffffff', 0, 0.42, 0, k, 2); ball(0.35, '#ffffff', 0, 1.08, 0, k, 2); ball(0.24, '#ffffff', 0, 1.55, 0, k, 2); cyl(0, 0.05, 0.26, '#e87b2c', 0, 1.55, 0.32, k, 6).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { ball(0.03, '#17151c', s * 0.09, 1.63, 0.21, k, 1); const a = cyl(0.022, 0.03, 0.5, '#c22f45', s * 0.2, 1.93, 0, k, 5); a.rotation.z = -s * 0.5; cyl(0.018, 0.022, 0.24, '#c22f45', s * 0.33, 1.98, 0, k, 5).rotation.z = -s * 1.3; } o.add(at(k, 2.3, 1, -0.4)); for (const [x, z] of [[-2.4, 0.9], [-1.7, 1.9]]) { const c = grp(); for (let i = 0; i < 7; i++) cyl(0.07, 0.07, 0.19, i % 2 ? '#ffffff' : '#c22f45', 0, 0.1 + i * 0.19, 0, c, 8); const r = mesh(new THREE.TorusGeometry(0.17, 0.07, 6, 10, Math.PI), mat('#c22f45'), 0.17, 1.33, 0, c); r.castShadow = true; o.add(at(c, x, z, x)); } },
  // 10 Kapı ve ışık düğmesi
  (o) => { const k = grp(); for (const x of [-0.6, 0.6]) box(0.13, 2.3, 0.16, '#27407f', x, 1.15, 0, k); box(1.33, 0.13, 0.16, '#27407f', 0, 2.3, 0, k); const d = box(1.05, 2.2, 0.06, '#dcd9d5', 0, 0, 0, null); const m = grp(); m.position.set(-0.53, 1.12, 0); d.position.x = 0.53; m.add(d); m.rotation.y = -1; k.add(m); o.add(at(k, 2.3, 0.3, -0.35)); const s = grp(); box(0.7, 0.9, 0.12, '#fbfafa', 0, 0.75, 0, s); const t = box(0.34, 0.5, 0.12, '#e6e2e6', 0, 0.76, 0.07, s); t.rotation.x = 0.16; box(0.06, 0.4, 0.06, '#8b8593', 0, 0.16, 0, s); o.add(at(s, -2, 1.7, 0.45)); },
  // 11 Balonlar
  (o) => { [['#2f8fd0', 2.2, 2.3, 1], ['#2f8fd0', 1.6, 1.8, 1.7], ['#8f86c9', 2.5, 2.8, 0.4], ['#f0c419', 2, -2.2, 1.2], ['#2f8fd0', 2.6, -2.7, 0.5], ['#e2574c', 1.5, -1.6, 1.9]].forEach(([c, h, x, z]) => o.add(at(balloon(c, h), x, z))); },
  // 12 Sıra, düdük, kırmızı kart
  (o) => { o.add(at(desk(), 2, 1.1, -0.3), at(chair(), 2.5, 1.9, -2.4)); const c = grp(); const k = box(0.62, 0.9, 0.04, '#d63a4a', 0, 1.2, 0, c); k.rotation.z = -0.2; cyl(0.025, 0.025, 0.9, '#8b8593', 0, 0.42, 0, c, 5); o.add(at(c, -2.1, 1.3, 0.4)); const w = grp(); const b = cyl(0.24, 0.24, 0.26, '#e5b93c', 0, 0.26, 0, w, 12); b.rotation.z = Math.PI / 2; box(0.26, 0.14, 0.5, '#e5b93c', 0, 0.42, 0.26, w); o.add(at(w, -1.2, 2.1, 0.8)); },
  // 13 Sütun ve düşünce balonları
  (o) => { [['Gerçek nedir?', -2.4, 2, 0.8], ['Mutluluk nedir?', -1.6, 1.1, 1.7], ['İyilik nedir?', 2.3, 1.9, 0.9]].forEach(([t, x, y, z]) => { const p = plane(1.35, 0.8, textTex(270, 160, (g) => { g.fillStyle = '#fff'; g.strokeStyle = '#211d27'; g.lineWidth = 7; g.beginPath(); g.ellipse(135, 68, 126, 58, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(196, 138, 13, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#211d27'; g.font = '600 36px Caveat'; g.textAlign = 'center'; g.fillText(t, 135, 80); })); const w = grp(); p.position.y = y; w.add(p); w.sal = x; o.add(at(w, x, z, 0.2)); }); },
];
export { gift, balloon };
