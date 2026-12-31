// Karakter: hareket yakalama verisiyle yürüyen, kapüşonlu, atkılı figür
import { THREE } from '../core/three-kit.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { doku } from './cevre.js';

export const GL = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); const M = {}; let kumas, ince;
export async function karakterYukle() {
  const [a, b, d] = await Promise.all(['doruk', 'arkadas', 'dans'].map((n) => GL.loadAsync(`./model/${n}.glb`)));
  M.doruk = a.scene; M.arkadas = b.scene; M.klip = Object.fromEntries(a.animations.map((c) => [c.name, c])); M.klip.dans = uyarla(d.scene, d.animations[0], M.arkadas);
  kumas = doku('kumas_n', false, 5); ince = doku('kumas_n', false, 11); olc();
}
// Başka iskeletten gelen hareketi bizim iskelete taşır: her kemiğin dünyadaki dönüş farkı aktarılır
function uyarla(kay, klip, hed) {
  const ad = (o) => o.name.replace(/^mixamorig:?/, ''), h = clone(hed), KS = {}, liste = [], Q = () => new THREE.Quaternion(), P = () => new THREE.Vector3(); kay.updateMatrixWorld(true); h.updateMatrixWorld(true); kay.traverse((o) => { KS[ad(o)] = o; }); h.traverse((o) => { if (o.isBone && KS[ad(o)]) liste.push(o); });
  const rs = liste.map((b) => KS[ad(b)].getWorldQuaternion(Q()).invert()), rh = liste.map((b) => b.getWorldQuaternion(Q())), kal = liste.find((b) => ad(b) === 'Hips'), p0 = KS.Hips.getWorldPosition(P()), ph = kal.getWorldPosition(P()), ol = ph.y / p0.y, ters = kal.parent.matrixWorld.clone().invert(), W = new Map(), mx = new THREE.AnimationMixer(kay); mx.clipAction(klip).play();
  const n = Math.round(klip.duration * 24), z = new Float32Array(n + 1), dq = liste.map(() => new Float32Array((n + 1) * 4)), dp = new Float32Array((n + 1) * 3), q = Q(), v = P();
  for (let i = 0; i <= n; i++) { z[i] = i / n * klip.duration; mx.setTime(Math.min(z[i], klip.duration - 1e-3)); kay.updateMatrixWorld(true); liste.forEach((b, k) => { const w = KS[ad(b)].getWorldQuaternion(Q()).multiply(rs[k]).multiply(rh[k]); W.set(b, w); const u = W.get(b.parent) || b.parent.getWorldQuaternion(Q()); q.copy(u).invert().multiply(w).toArray(dq[k], i * 4); }); KS.Hips.getWorldPosition(v).sub(p0).multiplyScalar(ol); v.x *= 0.35; v.z *= 0.35; v.add(ph).applyMatrix4(ters).toArray(dp, i * 3); }
  return new THREE.AnimationClip('dans', klip.duration, [...liste.map((b, k) => new THREE.QuaternionKeyframeTrack(`${b.name}.quaternion`, z, dq[k])), new THREE.VectorKeyframeTrack(`${kal.name}.position`, z, dp)]);
}
// Ayakların kaymaması için kliplerin doğal hızı ölçülür
function olc() {
  M.hiz = {}; const s = clone(M.doruk), mx = new THREE.AnimationMixer(s); let ayak; s.traverse((o) => { if (/LeftFoot$/.test(o.name)) ayak = o; }); const p = new THREE.Vector3();
  for (const n of ['walk', 'run']) { const c = M.klip[n], a = mx.clipAction(c); a.play(); let mn = 9, mxx = -9; for (let i = 0; i < 24; i++) { a.time = i / 24 * c.duration; mx.update(0); s.updateMatrixWorld(true); ayak.getWorldPosition(p); mn = Math.min(mn, p.z); mxx = Math.max(mxx, p.z); } a.stop(); M.hiz[n] = 2 * (mxx - mn) / c.duration * (n === 'run' ? 1.25 : 1); }
}
const tuyMalz = new Map();
function malz(ad, renk) {
  const k = ad + renk; if (tuyMalz.has(k)) return tuyMalz.get(k); const f = ad !== 'Duz';
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, color: Array.isArray(renk) ? new THREE.Color(...renk) : renk, roughness: f ? 0.95 : 0.42, normalMap: f ? (ad === 'Kumas' ? ince : kumas) : null, envMapIntensity: f ? 0.7 : 1 }); if (f) m.normalScale.setScalar(ad === 'Kumas' ? 0.5 : 0.9);
  // kumaş kenarındaki yumuşak tüy ışığı
  if (f) m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float tuy=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);outgoingLight+=(diffuseColor.rgb*2.2+vec3(.012))*tuy*irradianceTuy();\n#include <opaque_fragment>').replace('void main() {', 'vec3 irradianceTuy(){return ambientLightColor+vec3(.55);}\nvoid main() {'); };
  tuyMalz.set(k, m); return m;
}
const NP = 13, SEG = 0.062, q1 = new THREE.Quaternion(), eu = new THREE.Euler();
export function insan({ tip = 'doruk', atki = '#a81712', ust = '#ffffff', faz = 0 } = {}) {
  const g = new THREE.Group(), ic = new THREE.Group(), s = clone(M[tip]); g.add(ic); ic.add(s); const K = {}; s.traverse((o) => { if (o.isBone) K[o.name.replace(/^mixamorig:?/, '')] = o; if (o.isSkinnedMesh || o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; const n = o.material.name; o.material = malz(n, n === 'Atki' ? atki : n === 'Kapuson' ? ust : '#ffffff'); } });
  const mx = new THREE.AnimationMixer(s), A = {}; for (const n of ['idle', 'walk', 'run', 'dans']) { const a = A[n] = mx.clipAction(M.klip[n]); a.play(); a.setEffectiveWeight(n === 'idle' ? 1 : 0); } A.idle.time = faz % M.klip.idle.duration;
  const S = { faz: 0, wd: 0, bak: 0, bakY: 0, yat: 0, one: 0, h0: 0, adim: null };
  // atkı kuyruğu
  const P = Array.from({ length: NP }, () => ({ p: new THREE.Vector3(), o: new THREE.Vector3() })), kg = new THREE.PlaneGeometry(1, 1, 2, NP - 1), kuyruk = new THREE.Mesh(kg, new THREE.MeshStandardMaterial({ color: atki, roughness: 0.95, normalMap: ince, side: THREE.DoubleSide })); kuyruk.frustumCulled = false; kuyruk.castShadow = true; let ilk = true; const an = new THREE.Vector3(), yan = new THREE.Vector3(), v = new THREE.Vector3(), w = new THREE.Vector3();
  function atkiGuncelle(dt, t) {
    K.Neck.getWorldPosition(an); const c = Math.cos(g.rotation.y), q = Math.sin(g.rotation.y); yan.set(c, 0, -q); an.addScaledVector(yan, 0.055).add(v.set(-q * 0.115, 0.035, -c * 0.115)); if (ilk || an.distanceTo(P[0].p) > 1.5) { P.forEach((n, i) => { n.p.copy(an).add(v.set(-q * 0.02 * i, -i * SEG, -c * 0.02 * i)); n.o.copy(n.p); }); ilk = false; }
    const h = Math.min(dt, 1 / 40); for (let i = 1; i < NP; i++) { const n = P[i]; v.subVectors(n.p, n.o).multiplyScalar(0.955); n.o.copy(n.p); const r = Math.sin(t * 1.7 + n.p.z * 1.3 + faz) * 0.55 + Math.sin(t * 4.1 + i * 0.6) * 0.35; n.p.add(v); n.p.y -= 5.4 * h * h; n.p.x += (0.5 + r) * h * h * 1.6; n.p.z += (0.3 + r * 0.6) * h * h * 1.4; }
    for (let k = 0; k < 6; k++) { P[0].p.copy(an); for (let i = 1; i < NP; i++) { const a = P[i - 1].p, b = P[i].p; v.subVectors(b, a); const l = v.length() || 1e-4; v.multiplyScalar((l - SEG) / l); if (i > 1) { a.addScaledVector(v, 0.5); b.addScaledVector(v, -0.5); } else b.addScaledVector(v, -1); } for (let i = 1; i < NP; i++) { const b = P[i].p, dx = b.x - g.position.x, dz = b.z - g.position.z, l = Math.hypot(dx, dz) || 1e-4, R = b.y > 0.95 ? 0.2 : 0.17; if (l < R) { b.x = g.position.x + dx / l * R; b.z = g.position.z + dz / l * R; } if (b.y < 0.03) b.y = 0.03; } }
    const z = kg.attributes.position; for (let i = 0; i < NP; i++) { const n = P[i].p, e = (0.054 - i * 0.0006 + Math.sin(i * 1.3 + faz) * 0.006) * Math.min(1, 0.45 + i * 0.2), bk = Math.sin(t * 2.2 + i * 0.55 + faz) * 0.022 * (i / NP); for (let j = 0; j < 3; j++) { w.copy(n).addScaledVector(yan, (j - 1) * e); w.x += -q * bk * (j - 1) - (j === 1 ? q * 0.026 : 0); w.z += -c * bk * (j - 1) - (j === 1 ? c * 0.026 : 0); z.setXYZ(i * 3 + j, w.x, w.y, w.z); } } z.needsUpdate = true; kg.computeVertexNormals();
  }
  return Object.assign(g, {
    K, S, kuyruk,
    // hiz: m/sn · donus: dönüş hızı · bak/bakY: baş yönü · huzun: 0-1 omuz düşüklüğü · dans: 0-1
    guncelle(dt, t, { hiz = 0, donus = 0, bak = 0, bakY = 0, huzun = 0, dans = 0, kolSalla = 0, kuyrukVar = true } = {}) {
      const vw = M.hiz.walk, vr = M.hiz.run, d1 = M.klip.walk.duration, d2 = M.klip.run.duration; S.wd += (dans - S.wd) * (1 - Math.exp(-4 * dt)); const hv = THREE.MathUtils.smoothstep(hiz, 0.08, vw * 0.55), kr = THREE.MathUtils.smoothstep(hiz, vw * 1.55, vr * 0.92), y = 1 - S.wd;
      const eski = S.faz; S.faz = (S.faz + dt * THREE.MathUtils.lerp(Math.max(0.55, hiz / vw) / d1, Math.max(0.7, hiz / vr) / d2, kr) * (hv > 0.01 ? 1 : 0)) % 1; if (hv > 0.3 && ((eski < 0.5 && S.faz >= 0.5) || S.faz < eski)) S.adim?.(hiz);
      A.idle.setEffectiveWeight((1 - hv) * y); A.walk.setEffectiveWeight(hv * (1 - kr) * y); A.run.setEffectiveWeight(hv * kr * y); A.dans.setEffectiveWeight(S.wd); A.walk.time = S.faz * d1; A.run.time = S.faz * d2; A.walk.timeScale = A.run.timeScale = 0; A.dans.timeScale = 1; mx.update(dt);
      S.bak += (bak - S.bak) * (1 - Math.exp(-3.5 * dt)); S.bakY += (bakY - S.bakY) * (1 - Math.exp(-3 * dt)); const hz = huzun * y; K.Neck.rotation.y += S.bak * 0.42; K.Head.rotation.y += S.bak * 0.45; K.Spine2.rotation.y += S.bak * 0.16; K.Head.rotation.x += hz * 0.17 - S.bakY * 0.5; K.Neck.rotation.x += hz * 0.15 - S.bakY * 0.25; K.Spine1.rotation.x += hz * 0.07; K.Spine.rotation.x += hz * 0.04;
      if (kolSalla > 0.01) { K.RightArm.quaternion.slerp(q1.setFromEuler(eu.set(0.1, 0, -0.45)), kolSalla); K.RightForeArm.quaternion.slerp(q1.setFromEuler(eu.set(0, 0, -1.05 + Math.sin(t * 6.5 + faz) * 0.33)), kolSalla); K.RightHand.quaternion.slerp(q1.identity(), kolSalla * 0.8); }
      const iv = (hiz - S.h0) / Math.max(dt, 1e-3); S.h0 = hiz; S.yat += (THREE.MathUtils.clamp(-donus * hiz * 0.022, -0.16, 0.16) - S.yat) * (1 - Math.exp(-6 * dt)); S.one += (THREE.MathUtils.clamp(iv * 0.012, -0.09, 0.12) - S.one) * (1 - Math.exp(-5 * dt)); ic.rotation.set(S.one, 0, S.yat);
      g.updateMatrixWorld(true); kuyruk.visible = g.visible && kuyrukVar; if (kuyruk.visible) atkiGuncelle(dt, t);
    },
  });
}
