// 3B parçalar: gerçekçi (PBR) malzemeler, temel biçimler, mum
import * as THREE from 'three';
export { THREE };

const cache = new Map();
export function mat(c, o = {}) {
  const k = `${c}|${JSON.stringify(o)}`;
  if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0, ...o }));
  return cache.get(k);
}
const geo = new Map();
const G = (k, f) => { if (!geo.has(k)) geo.set(k, f()); return geo.get(k); };
export function mesh(g, m, x = 0, y = 0, z = 0, parent) {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent?.add(o); return o;
}
export const box = (w, h, d, c, x, y, z, p, o) => mesh(G(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), mat(c, o), x, y, z, p);
export const cyl = (r1, r2, h, c, x, y, z, p, n = 8, o) => mesh(G(`c${r1},${r2},${h},${n}`, () => new THREE.CylinderGeometry(r1, r2, h, n > 4 && n < 24 ? 24 : n)), mat(c, o), x, y, z, p);
export const ball = (r, c, x, y, z, p, d = 1, o) => mesh(G(`s${r},${d}`, () => new THREE.IcosahedronGeometry(r, r < 0.1 ? 2 : 4)), mat(c, o), x, y, z, p);

export function makeCandle(c = '#d83a34', s = 1) {
  const g = new THREE.Group(); cyl(0.07, 0.07, 0.5, c, 0, 0.25, 0, g, 10);
  for (let i = 0; i < 3; i++) { const r = mesh(G('band', () => new THREE.TorusGeometry(0.072, 0.013, 4, 12)), mat('#ffffff'), 0, 0.12 + i * 0.14, 0, g); r.rotation.set(Math.PI / 2, 0.35, 0); }
  cyl(0.008, 0.008, 0.07, '#33261c', 0, 0.53, 0, g, 4);
  const fl = new THREE.Group(); fl.position.y = 0.56; g.add(fl);
  const f = mesh(G('flame', () => { const q = new THREE.SphereGeometry(0.06, 8, 8); const p = q.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0) { const k = y / 0.06; p.setXYZ(i, p.getX(i) * (1 - k * 0.8), y * 2.6, p.getZ(i) * (1 - k * 0.8)); } } return q; }), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 2.1, 0.6), fog: false }), 0, 0.05, 0, fl); f.castShadow = false;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: '#ffc061', transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: 0.55 })); halo.scale.setScalar(0.9); halo.position.y = 0.09; fl.add(halo);
  g.flame = fl; g.halo = halo; g.scale.setScalar(s);
  g.tick = (t, k = 1) => { fl.visible = k > 0.02; fl.scale.set(k * (1 + Math.sin(t * 17) * 0.08), k * (1 + Math.sin(t * 13) * 0.14), k); fl.rotation.z = Math.sin(t * 6) * 0.08; };
  return g;
}
let glow;
export function glowTex() {
  if (glow) return glow; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const r = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64);
  glow = new THREE.CanvasTexture(c); return glow;
}
export function textTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export function plane(w, h, map, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, side: THREE.DoubleSide, ...o })); return m; }
