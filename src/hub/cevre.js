// Çevre: sis, gökyüzü, ıslak zemin yansıması, havada uçuşanlar, ışık ve son işlem (parlama, kenar kararması, gren)
import { THREE } from '../core/three-kit.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { HAVA } from './hava.js';

// Bütün malzemelerin sisi: uzaklık + yere yakın pus
export const SIS = `uniform vec3 fogColor;uniform float fogDensity;
float sisK(vec3 w){float d=length(w-cameraPosition);float a=1.-exp(-fogDensity*fogDensity*d*d);float m=(1.-exp(-d*.075))*exp(-max(w.y,0.)*1.05)*min(.7,fogDensity*13.);return clamp(a+m*(1.-a),0.,1.);}`;
const C = THREE.ShaderChunk;
C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFogW;\n#endif';
C.fog_vertex = '#ifdef USE_FOG\nvec4 fogP=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nfogP=instanceMatrix*fogP;\n#endif\nvFogW=(modelMatrix*fogP).xyz;\n#endif';
C.fog_pars_fragment = `#ifdef USE_FOG\n${SIS}\nvarying vec3 vFogW;\n#endif`;
C.fog_fragment = '#ifdef USE_FOG\ngl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,sisK(vFogW));\n#endif';
export const sisU = () => ({ fogColor: { value: new THREE.Color() }, fogDensity: { value: 0 } });

const TX = new THREE.TextureLoader();
export function doku(n, renk = true, tekrar = 1) { const t = TX.load(`./doku/${n}.webp`); if (renk) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(tekrar); t.anisotropy = 4; return t; }

// Gürültü bir kez hesaplanıp dokuya yazılır; ekran kartı her karede uğraşmaz.
let gurultu;
export function gurultuDoku() {
  if (gurultu) return gurultu; const N = 384, d = new Uint8Array(N * N * 4);
  const h = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = h(i, j), b = h(i + 1, j), c = h(i, j + 1), e = h(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + e) * u * v; };
  const fbm = (x, y) => { let a = 0.5, s = 0; for (let k = 0; k < 5; k++) { s += a * n2(x, y); x = x * 2.13 + 17; y = y * 2.13 + 17; a *= 0.5; } return s; };
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N * 15, y = j / N * 15; for (const m of [0.75, 3.4, 0.9, 9]) d[k++] = fbm(x * m + m * 7, y * m + m * 3) * 255; }
  gurultu = new THREE.DataTexture(d, N, N); gurultu.magFilter = THREE.LinearFilter; gurultu.minFilter = THREE.LinearMipmapLinearFilter; gurultu.generateMipmaps = true; gurultu.wrapS = gurultu.wrapT = THREE.MirroredRepeatWrapping; gurultu.needsUpdate = true; return gurultu;
}

const TUR = { // boyut, hız, salınım, biçim, saydamlık, parlaklık
  toz: [0.045, [0.12, -0.03, 0.05], 0.35, 0, 0.6, 1], kar: [0.085, [0.3, -0.85, 0.1], 0.5, 0, 0.95, 1.1], kor: [0.05, [0.2, 0.5, 0], 0.45, 0, 1, 5], yaprak: [0.17, [0.5, -0.5, 0.2], 1, 2, 1, 0.9],
  kagit: [0.2, [0.3, -0.3, 0.1], 1.1, 1, 0.95, 1], konfeti: [0.1, [0.1, -0.6, 0], 0.8, 1, 1, 1.1], kopuk: [0.2, [0.12, 0.25, 0], 0.6, 3, 0.8, 1.2], bokeh: [0.5, [0.05, 0.03, 0], 0.5, 4, 0.2, 1.5],
};

export async function createCevre(renderer, scene, cam, { mobil }) {
  const col = (c) => new THREE.Color(c); const S = { t: 0, sev: 3 };
  scene.fog = new THREE.FogExp2('#bcc2cb', 0.046); cam.layers.enable(1);
  const pm = new THREE.PMREMGenerator(renderer); const hdr = await new HDRLoader().loadAsync('./doku/gok.hdr'); hdr.mapping = THREE.EquirectangularReflectionMapping; scene.environment = pm.fromEquirectangular(hdr).texture; hdr.dispose(); pm.dispose();
  const hemi = new THREE.HemisphereLight('#ffffff', '#6d7078', 1); const gun = new THREE.DirectionalLight('#fff', 1.5); gun.castShadow = true; gun.shadow.mapSize.setScalar(1024); Object.assign(gun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 }); gun.shadow.bias = -0.0004; gun.shadow.normalBias = 0.025; gun.shadow.radius = 4;
  const lamba = new THREE.PointLight('#ffd9a0', 0, 9, 1.6); scene.add(hemi, gun, gun.target, lamba);

  // gökyüzü
  const gU = { ust: { value: col('#737d8b') }, sis: { value: scene.fog.color }, hale: { value: col('#fff') }, hy: { value: new THREE.Vector3(0, 0.3, -1) }, hg: { value: 0.2 }, yil: { value: 0 }, nz: { value: gurultuDoku() }, t: { value: 0 } };
  const gok = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: gU, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 ust,sis,hale,hy;uniform float hg,yil,t;uniform sampler2D nz;
  void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(sis,ust,smoothstep(.04,.75,y));vec2 q=n.xz/(n.y+.28);float b=texture2D(nz,q*.10+t*.0016).r*.6+texture2D(nz,q*.21-t*.0023).b*.4;c=mix(c,mix(sis,vec3(1.),.12),smoothstep(.42,.66,b)*.42*smoothstep(.02,.35,y));
  float g=max(dot(n,normalize(hy)),0.);c+=hale*hg*(pow(g,7.)*.30+pow(g,60.)*.5)*smoothstep(.0,.13,y);vec2 s=floor(n.xz/(n.y+.35)*150.);float h=fract(sin(dot(s,vec2(12.98,78.23)))*43758.5);c+=yil*step(.9965,h)*smoothstep(.15,.5,y)*(.5+.5*sin(t*2.+h*900.))*vec3(1.,1.05,1.2);gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }` })); gok.renderOrder = -3; gok.frustumCulled = false; scene.add(gok);

  // ıslak zemin: beton doku, su birikintisi, bulanık yansıma
  const zU = { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, ...sisU(), dk: { value: doku('zemin') }, nz: { value: gurultuDoku() }, isik: { value: col('#c5cad2') }, yans: { value: 1 } };
  const zemin = new Reflector(new THREE.CircleGeometry(170, 48), { textureWidth: 640, textureHeight: 400, multisample: 0, clipBias: 0.002, shader: { name: 'zemin', uniforms: zU, vertexShader: 'uniform mat4 textureMatrix;varying vec4 vU;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vU=textureMatrix*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `varying vec4 vU;varying vec3 vW;uniform sampler2D tDiffuse,dk,nz;uniform vec3 isik;uniform float yans;${SIS}
  void main(){vec2 p=vW.xz;vec3 a=texture2D(dk,p*.17).rgb;float b=texture2D(dk,p*.031+.37).g;a=mix(vec3(dot(a,vec3(.333))),a,.4);a=a*(.62+b*.75)*1.18;vec4 n=texture2D(nz,p*.034);vec4 k=texture2D(nz,p*.16);float w=smoothstep(.43,.60,n.r+k.g*.08);
  vec3 V=normalize(cameraPosition-vW);float F=.04+.96*pow(1.-max(V.y,0.),3.6);vec2 u=vU.xy/vU.w+(k.ga-.5)*vec2(.05,.09)*(1.-w*.8);float s=.012*(1.15-w);vec3 r=texture2D(tDiffuse,u).rgb*.34+(texture2D(tDiffuse,u+vec2(0,s)).rgb+texture2D(tDiffuse,u-vec2(0,s)).rgb)*.21+(texture2D(tDiffuse,u+vec2(s*.7,s*2.2)).rgb+texture2D(tDiffuse,u-vec2(s*.7,s*2.2)).rgb)*.12;
  vec3 c=a*isik*(1.-w*.34);c=mix(c,r,clamp(F*(.42+w*.95)+w*.10,0.,.88)*yans);c=mix(c,fogColor,sisK(vW));gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }` } }); zemin.rotation.x = -Math.PI / 2; zemin.renderOrder = -2; zemin.material.fog = true; zemin.material.depthWrite = false; zemin.frustumCulled = false; scene.add(zemin);
  // Yansıma ana çizimin içinde değil öncesinde alınır; iç içe olunca three her karede bütün malzemeleri yeniden hesaplıyor
  const yansit = zemin.onBeforeRender; zemin.onBeforeRender = () => {};
  const zU2 = zemin.material.uniforms; zU2.dk.value = zU.dk.value; zU2.nz.value = gurultuDoku();
  const golM = new THREE.ShadowMaterial({ opacity: 0.42, color: '#0d0b14', depthWrite: false }); const gol = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), golM); gol.rotation.x = -Math.PI / 2; gol.position.y = 0.012; gol.receiveShadow = true; gol.renderOrder = 2; gol.layers.set(1); scene.add(gol);

  // havada uçuşanlar
  const N = mobil ? 240 : 420, bp = new Float32Array(N * 3), bs = new Float32Array(N * 2); for (let i = 0; i < N; i++) { bp.set([Math.random(), Math.random(), Math.random()], i * 3); bs.set([Math.random(), Math.random()], i * 2); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(bp, 3)); pg.setAttribute('s', new THREE.BufferAttribute(bs, 2));
  const pU = { ...sisU(), t: { value: 0 }, mer: { value: new THREE.Vector3() }, boy: { value: 0.045 }, hz: { value: new THREE.Vector3() }, yol: { value: new THREE.Vector3() }, sal: { value: 0.3 }, bic: { value: 0 }, al: { value: 0 }, pr: { value: Array.from({ length: 5 }, () => col('#fff')) }, pn: { value: 1 }, parla: { value: 1 }, olc: { value: 600 } };
  const ucus = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: pU, vertexShader: `attribute vec2 s;uniform float t,boy,sal,olc,pn;uniform vec3 mer,yol;uniform vec3 pr[5];varying vec3 vC,vW;varying vec2 vS;varying float vN;
  void main(){vec3 B=vec3(22.,8.,26.);vec3 p=position*B+yol*(.6+s.x*.8);p.x+=sin(t*(.5+s.y)+s.x*40.)*sal;p.z+=cos(t*(.4+s.x)+s.y*40.)*sal*.6;p=mod(p-mer+B*.5,B)-B*.5+mer;p.y=mod(p.y,B.y);vW=p;vS=s;int i=int(floor(s.y*pn));vC=i==0?pr[0]:i==1?pr[1]:i==2?pr[2]:i==3?pr[3]:pr[4];vec4 m=viewMatrix*vec4(p,1.);vN=smoothstep(1.2,3.2,-m.z);gl_PointSize=min(90.,boy*(.6+s.x*.8)*olc/max(.6,-m.z));gl_Position=projectionMatrix*m;}`, fragmentShader: `varying vec3 vC,vW;varying vec2 vS;varying float vN;uniform float t,bic,al,parla;${SIS}
  void main(){vec2 c=gl_PointCoord-.5;float a;float w=t*(1.+vS.x*2.)+vS.y*30.;vec3 k=vC;
  if(bic<.5)a=smoothstep(.5,.05,length(c));else if(bic<1.5){float x=cos(w*.7),y=sin(w*.7);c=mat2(x,-y,y,x)*c;float f=.12+.88*abs(sin(w*1.6));a=step(abs(c.x),.36)*step(abs(c.y),.24*f);k*=.65+.45*f;}
  else if(bic<2.5){float x=cos(w*.6),y=sin(w*.6);c=mat2(x,-y,y,x)*c;c.y/=.3+.7*abs(sin(w));float r=.40*(1.-pow(abs(c.x)*2.1,2.));a=step(abs(c.y),r*.5)*step(abs(c.x),.46);k*=.7+.5*smoothstep(.02,.0,abs(c.y))+.2*sin(w);}
  else if(bic<3.5){float r=length(c);a=smoothstep(.5,.46,r)*(.16+.75*smoothstep(.3,.48,r))+smoothstep(.09,.02,length(c-vec2(-.16,-.18)))*.9;k=mix(k,vec3(.9,.7,1.),sin(atan(c.y,c.x)*2.+w)*.25+.25);}
  else{float r=length(c);a=smoothstep(.5,.40,r)*(.55+.45*smoothstep(.2,.42,r))*(.55+.45*sin(w));}
  a*=al*vN;if(a<.01)discard;k*=parla;k=mix(k,fogColor,sisK(vW)*(parla>2.?.35:.85));gl_FragColor=vec4(k,a);
  #include <colorspace_fragment>
  }` })); ucus.frustumCulled = false; ucus.renderOrder = 6; ucus.layers.set(1); scene.add(ucus);
  let tur = null, istenen = 'toz', istRenk = ['#fff'];
  const turKur = (n, r) => { const [b, h, s, k, , p] = TUR[n]; tur = n; pU.boy.value = b; pU.hz.value.set(...h); pU.sal.value = s; pU.bic.value = k; pU.parla.value = p; pU.pn.value = r.length; r.forEach((c, i) => pU.pr.value[i].set(c)); };

  // sürüklenen pus perdeleri
  const pusU = { ...sisU(), nz: { value: gurultuDoku() }, t: { value: 0 } }; const pusM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: pusU, side: THREE.DoubleSide, vertexShader: 'varying vec2 u;varying vec3 vW;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `varying vec2 u;varying vec3 vW;uniform sampler2D nz;uniform float t;uniform vec3 fogColor;uniform float fogDensity;void main(){float n=texture2D(nz,vec2(u.x*.55+vW.z*.03+t*.006,u.y*.22+t*.002)).r;float a=smoothstep(.34,.72,n)*smoothstep(0.,.25,u.x)*smoothstep(1.,.75,u.x)*smoothstep(1.,.3,u.y)*smoothstep(.0,.3,u.y)*smoothstep(2.5,7.,length(vW-cameraPosition));gl_FragColor=vec4(mix(fogColor,vec3(1.),.10),a*min(.55,fogDensity*9.));
  #include <colorspace_fragment>
  }` }); const pus = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(17, 2.6), pusM); m.position.set((i % 2 ? 1 : -1) * (2 + i * 0.5), 1.25, 0); m.z0 = i * 4.7; m.renderOrder = 5; m.layers.set(1); scene.add(m); return m; });

  // son işlem
  let rt = null, b1 = null, b2 = null; const ek = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), es = new THREE.Scene(), eq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); eq.frustumCulled = false; es.add(eq); const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'; const pas = (f, un) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: `varying vec2 u;uniform sampler2D a;${f}`, uniforms: { a: { value: null }, ...un }, depthTest: false, depthWrite: false });
  const mE = pas('void main(){vec3 c=texture2D(a,u).rgb;float l=max(c.r,max(c.g,c.b));c*=smoothstep(.82,1.5,l);gl_FragColor=vec4(min(c,vec3(6.)),1.);}'), mB = pas('uniform vec2 y;void main(){vec3 c=texture2D(a,u).rgb*.227;c+=(texture2D(a,u+y*1.38).rgb+texture2D(a,u-y*1.38).rgb)*.316;c+=(texture2D(a,u+y*3.23).rgb+texture2D(a,u-y*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}', { y: { value: new THREE.Vector2() } });
  const mS = pas(`uniform sampler2D b;uniform float t,blm,vin,doy;vec3 notr(vec3 c){const float S=.76,D=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<S)return c;float d=1.-S;float n=1.-d*d/(p+d-S);c*=n/p;return mix(c,vec3(n),1.-1./(D*(p-n)+1.));}
  void main(){vec2 c=u-.5;float v=dot(c,c);vec3 k=texture2D(a,u).rgb;k.r=texture2D(a,u+c*v*.008).r;k.b=texture2D(a,u-c*v*.008).b;k+=texture2D(b,u).rgb*blm;k*=1.-v*vin;float g=dot(k,vec3(.2126,.7152,.0722));k=mix(vec3(g),k,doy);k=notr(max(k,0.));gl_FragColor=vec4(k,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*gl_FragColor.rgb*(3.-2.*gl_FragColor.rgb),.28);gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.030;}`, { b: { value: null }, t: { value: 0 }, blm: { value: 0.55 }, vin: { value: 0.75 }, doy: { value: 1 } });
  renderer.toneMapping = THREE.NoToneMapping; const ciz = (m, h) => { eq.material = m; renderer.setRenderTarget(h); renderer.render(es, ek); };

  // güncel hava; hedefe doğru yavaşça akar
  const A = { sis: scene.fog.color, ust: gU.ust.value, gun: gun.color, yer: zU2.isik.value, hale: gU.hale.value, lamba: lamba.color }; const V = { yog: 0.046, gi: 1.5, hi: 1, hg: 0.2, yil: 0, li: 0, doy: 1 }; const hed = new THREE.Vector3(0, 0.3, -1), gyon = new THREE.Vector3(-5, 9, 5), tc = col('#fff'), gri = col('#fff'); let son = null;
  return {
    S, gun, lamba, pus, zemin, ucus, gok, get hava() { return son; },
    // agirlik: [[hava adı, ağırlık], ...] toplamı 1
    uygula(karisim, dt, { x, z, titre = 0, lambaYer = null, lambaGuc = 0, hizli = 1 }) {
      S.t += dt; const t = S.t, k = 1 - Math.exp(-1.15 * hizli * dt); let bas = karisim[0]; for (const q of karisim) if (q[1] > bas[1]) bas = q; const H = HAVA[bas[0]]; son = H;
      for (const n of ['sis', 'ust', 'gun', 'yer']) { const r = { r: 0, g: 0, b: 0 }; for (const [h, w] of karisim) { tc.set(HAVA[h][n]); const l = tc.r * 0.3 + tc.g * 0.55 + tc.b * 0.15; tc.lerp(gri.setRGB(l, l, l), n === 'gun' ? 0.15 : 0.36); r.r += tc.r * w; r.g += tc.g * w; r.b += tc.b * w; } A[n].r += (r.r - A[n].r) * k; A[n].g += (r.g - A[n].g) * k; A[n].b += (r.b - A[n].b) * k; }
      const to = (f) => karisim.reduce((a, [h, w]) => a + f(HAVA[h]) * w, 0); V.yog += (to((h) => h.yog) - V.yog) * k; V.gi += (to((h) => h.gi) - V.gi) * k; V.hi += (to((h) => h.hi) - V.hi) * k; V.yil += (to((h) => h.yildiz) - V.yil) * k; V.hg += (to((h) => h.hale[3]) - V.hg) * k; A.hale.lerp(tc.set(H.hale[0]), k); hed.set(H.hale[1], H.hale[2], -1); gU.hy.value.lerp(hed, k);
      scene.fog.density = V.yog; hemi.color.copy(A.sis).lerp(tc.set('#ffffff'), 0.45); hemi.groundColor.copy(A.yer).multiplyScalar(0.55); hemi.intensity = V.hi * 1.15; scene.environmentIntensity = 0.18 + V.hi * 0.42; gun.intensity = V.gi * 1.35; gU.hg.value = V.hg; gU.yil.value = V.yil; gU.t.value = t;
      gyon.lerp(new THREE.Vector3(H.hale[1] * 9 - 3, 5.5 + H.hale[2] * 9, 5 - H.hale[3] * 3), k); gun.target.position.set(x * 0.5, 0, z - 2); gun.position.copy(gun.target.position).add(gyon).addScaledVector(gyon, 0.4);
      if (lambaYer) lamba.position.lerp(lambaYer, 1 - Math.exp(-5 * dt)); V.li += (lambaGuc - V.li) * (1 - Math.exp(-3 * dt)); lamba.intensity = V.li * (titre ? 1 - titre * (Math.sin(t * 31) * Math.sin(t * 7.3) > 0.55 ? 0.75 : Math.sin(t * 17) * 0.08) : 1); lamba.color.copy(A.gun).lerp(tc.set('#ffc27a'), 0.6);
      gok.position.set(x, 0, z); zemin.position.set(x, 0, z); gol.position.x = x * 0.5; gol.position.z = z - 3;
      istenen = H.par; istRenk = H.pc; const ha = TUR[tur || 'toz'][4]; if (tur !== istenen) { pU.al.value -= dt * 1.6; if (pU.al.value <= 0) { pU.al.value = 0; turKur(istenen, istRenk); } } else { pU.al.value += (ha - pU.al.value) * (1 - Math.exp(-1.5 * dt)); istRenk.forEach((c, i) => pU.pr.value[i].lerp(tc.set(c), k)); } pU.t.value = t; pU.yol.value.addScaledVector(pU.hz.value, dt); pU.mer.value.set(x, 0, z - 6);
      pusU.t.value = t; pus.forEach((m, i) => { m.position.z = z + 2 - (((m.z0 + z) % 33) + 33) % 33; m.position.x = Math.sin(t * 0.05 + i * 2.1) * 5; });
      S.a = A; return H;
    },
    boyut(w, h, dpr) { S.w = w; S.h = h; const W = Math.round(w * dpr), Q = Math.round(h * dpr); [rt, b1, b2].forEach((q) => q?.dispose()); { rt = new THREE.WebGLRenderTarget(W, Q, { type: THREE.HalfFloatType, samples: S.sev > 2 ? 4 : S.sev > 0 ? 2 : 0 }); b1 = new THREE.WebGLRenderTarget(W >> 2, Q >> 2, { type: THREE.HalfFloatType }); b2 = b1.clone(); } pU.olc.value = Q / (2 * Math.tan(cam.fov * Math.PI / 360)); const y = S.sev > 2 ? 1 : 0.7; zemin.getRenderTarget().setSize(Math.max(2, Math.round(w * 0.55 * y)), Math.max(2, Math.round(h * 0.55 * y))); },
    seviye(n) { S.sev = n; zU2.yans.value = n > 0 ? 1 : 0; pus.forEach((m) => { m.visible = n > 1; }); renderer.shadowMap.enabled = n > 0; gol.visible = n > 0; },
    // Gölgelendiricileri gerçek çizim hedefiyle, arka planda derletir
    derle(o) { const e = renderer.getRenderTarget(); renderer.setRenderTarget(rt); const s = renderer.compileAsync(o, cam, scene); renderer.setRenderTarget(e); return s; },
    render() {
      if (S.sev < 3) { S.cift = !S.cift; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = S.cift; } else renderer.shadowMap.autoUpdate = true;
      scene.updateMatrixWorld(); cam.updateMatrixWorld(); scene.matrixWorldAutoUpdate = false; if (S.sev > 0) yansit.call(zemin, renderer, scene, cam);
      renderer.setRenderTarget(rt); renderer.render(scene, cam); scene.matrixWorldAutoUpdate = true; mS.uniforms.blm.value = S.sev > 0 ? 0.55 : 0; if (S.sev > 0) { mE.uniforms.a.value = rt.texture; ciz(mE, b1); for (const r of [1, 2.2]) { mB.uniforms.a.value = b1.texture; mB.uniforms.y.value.set(r / b1.width, 0); ciz(mB, b2); mB.uniforms.a.value = b2.texture; mB.uniforms.y.value.set(0, r / b1.height); ciz(mB, b1); } }
      mS.uniforms.a.value = rt.texture; mS.uniforms.b.value = b1.texture; mS.uniforms.t.value = (S.t * 61) % 97; ciz(mS, null);
    },
  };
}
