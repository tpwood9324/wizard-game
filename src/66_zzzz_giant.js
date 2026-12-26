// ============================================================ THE COLOSS: the Marrowmender's body in his ultimate
// One solid shape with 35 bones, fingers included. Its numbers and pictures are GIANT_DATA in 65_giant_data.js, made by tools/giant/sculpt.py
const GB = { body: 0, chest: 1, head: 2, A: [3, 6], E: [4, 7], H: [5, 8], L: [9, 12], K: [10, 13], F: [11, 14], finger: 15, n: 35 };   // which bone is which. [his right, his left]
const COLOSS = { ready: false, rest: [], par: null, whole: null, shell: null, hands: null, side: [null, null], tex: null };
const ARM_A = .44, ARM_B = .47, SHOULDER = [.222, .535, -.004];   // shoulder to elbow, elbow to wrist, and where a shoulder sits in the chest

async function loadGiant() {
  const D = GIANT_DATA, zip = Uint8Array.from(atob(D.shape), c => c.charCodeAt(0));
  const buf = await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(), n = D.nv, B = new Float32Array(buf, 0, GB.n * 12);
  let at = GB.n * 48;
  COLOSS.par = new Int32Array(buf.slice(at, at += GB.n * 4));
  for (let i = 0; i < GB.n; i++) { const b = B.subarray(i * 12, i * 12 + 12); COLOSS.rest.push(new THREE.Matrix4().makeBasis(v3(b[0], b[1], b[2]), v3(b[3], b[4], b[5]), v3(b[6], b[7], b[8])).setPosition(b[9], b[10], b[11])); }
  // numbers are kept as low bytes, then high bytes, column by column. wound: as the step from the one before
  const column = (count, wound) => { const o = new Int32Array(count), q = new Uint8Array(buf, at, count * 2); at += count * 2; return { o, q, wound }; };
  const table = (cols, count, wound) => { const { o, q } = column(cols * count, wound), L = cols * count; for (let c = 0; c < cols; c++) { let sum = 0; for (let i = 0; i < count; i++) { const k = c * count + i, x = q[k] | q[k + L] << 8; o[k] = wound ? sum = sum + (x & 1 ? -(x + 1) / 2 : x / 2) & 65535 : x; } } return o; };
  const P = table(3, n, true), U = table(2, n, true), O = table(2, n, true), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), nor = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) pos[i * 3 + k] = lerp(D.lo[k], D.hi[k], P[k * n + i] / 65535);
    uv[i * 2] = U[i] / 65535; uv[i * 2 + 1] = U[n + i] / 65535;
    let x = O[i] / 1023 * 2 - 1, y = O[n + i] / 1023 * 2 - 1; const z = 1 - Math.abs(x) - Math.abs(y);
    if (z < 0) { const a = x; x = (1 - Math.abs(y)) * (a >= 0 ? 1 : -1); y = (1 - Math.abs(a)) * (y >= 0 ? 1 : -1); }
    const l = Math.hypot(x, y, z); nor[i * 3] = x / l; nor[i * 3 + 1] = y / l; nor[i * 3 + 2] = z / l;
  }
  const SI = new Uint8Array(n * 4), SW = new Uint8Array(n * 4), si = new Uint8Array(buf, at, n * 4), sw = new Uint8Array(buf, at + n * 4, n * 4); at += n * 8;
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { SI[i * 4 + k] = si[k * n + i]; SW[i * 4 + k] = sw[k * n + i]; }
  const code = table(1, D.nt * 3, false), idx = new Uint32Array(D.nt * 3);
  for (let i = 0, high = 0; i < idx.length; i++) { idx[i] = high - code[i]; if (idx[i] === high) high++; }
  // how much of a hand each point is: 0 up the arm, 1 from the wrist on
  const wrist = new Float32Array(n), inv = GB.E.map(b => COLOSS.rest[b].clone().invert());
  for (let i = 0; i < n; i++) { const s = pos[i * 3] > 0 ? 1 : 0; _a.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); if (Math.abs(_a.x) > .3 && _a.z > .2) wrist[i] = clamp((-.24 - _a.applyMatrix4(inv[s]).y) / .2, 0, 1); }
  const attrs = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(nor, 3), uv: new THREE.BufferAttribute(uv, 2), skinIndex: new THREE.BufferAttribute(SI, 4), skinWeight: new THREE.BufferAttribute(SW, 4, true), wrist: new THREE.BufferAttribute(wrist, 1) };
  const some = ok => { const L = []; for (let i = 0; i < idx.length; i += 3) if (ok(idx[i], idx[i + 1], idx[i + 2])) L.push(idx[i], idx[i + 1], idx[i + 2]); const g = new THREE.BufferGeometry(); for (const k in attrs) g.setAttribute(k, attrs[k]); g.setIndex(new THREE.BufferAttribute(new Uint32Array(L), 1)); return g; };
  const isHand = (a, b, c) => Math.min(wrist[a], wrist[b], wrist[c]) > 0;
  COLOSS.hands = some(isHand); COLOSS.shell = some((a, b, c) => !isHand(a, b, c));
  COLOSS.side = [some((a, b, c) => isHand(a, b, c) && pos[a * 3] < 0), some((a, b, c) => isHand(a, b, c) && pos[a * 3] > 0)];
  // the four pictures become the four channels of one texture
  const N = Q > 1 ? 2048 : 1024, px = new Uint8Array(N * N * 4), can = Object.assign(document.createElement('canvas'), { width: N, height: N }), g = can.getContext('2d', { willReadFrequently: true });
  for (let k = 0; k < 4; k++) { const im = new Image(); im.src = D.art[k]; await im.decode(); g.drawImage(im, 0, 0, N, N); const d = g.getImageData(0, 0, N, N).data; for (let i = 0; i < N * N; i++) px[i * 4 + k] = d[i * 4]; }
  const t = COLOSS.tex = new THREE.DataTexture(px, N, N);
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true;
  D.shape = null; D.art = null;
  COLOSS.ready = true;
}

// ---- his skin. Two lights of its own stand in for the pillars, which light him from below. fade: the arm dissolves above the wrist
const GLOW_L = { value: new THREE.Color('#4dffa0') }, GLOW_D = { value: new THREE.Color('#9a4dff') };
function giantSkin(tint, U, fade) {
  const m = new THREE.MeshStandardMaterial({ color: tint, roughness: .74, envMapIntensity: .38 }), X = { uGi: { value: COLOSS.tex }, uFade: { value: fade }, uEye: { value: 1 }, uPL: { value: new THREE.Vector4() }, uPD: { value: new THREE.Vector4() }, uGL: GLOW_L, uGD: GLOW_D, uBack: { value: new THREE.Vector4() } };
  m.userData.scat = [.42, .27, .18];
  charMat(m, U);
  const before = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.onBeforeCompile = s => {
    before(s);
    Object.assign(s.uniforms, X);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float wrist;varying vec2 vG;varying float vWr;')
      .replace('#include <project_vertex>', 'vG=uv;vWr=wrist;vWq=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;varying float vWr;uniform sampler2D uGi;uniform float uFade,uEye;uniform vec4 uPL,uPD,uBack;uniform vec3 uGL,uGD;vec4 gi;float gm,gh;')
      .replace('#include <map_fragment>', `gi=texture2D(uGi,vG);gm=smoothstep(.25,.45,gi.a);gh=smoothstep(.74,.95,gi.a);
       if(uFade>.5&&vWr<.95&&vWr<.25+.7*texture2D(uGrain,vCp.xy*1.7+vCp.z).r)discard;
       {float mot=texture2D(uGrain,vCp.xy*1.1+vCp.z*.7).r,k=clamp(gi.b*1.12,0.,1.);vec3 pale=mix(diffuseColor.rgb,vec3(.86,.83,.74),gm*.75)*(.86+.28*mot);
        vec3 c=mix(vec3(.028,.015,.009),mix(vec3(.2,.115,.065),pale,smoothstep(.42,.95,k)),smoothstep(.05,.55,k));diffuseColor.rgb=mix(c,vec3(.01,.008,.006),gh);}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.4,gm)+.2*(1.-gi.b);')
      .replace('#include <normal_fragment_maps>', `{vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 a=dFdx(vG),b=dFdy(vG);vec3 N=normal,p1=cross(q1,N),p0=cross(N,q0),gu=p1*a.x+p0*b.x,gv=p1*a.y+p0*b.y;float o=dot(cross(gu,gv),N)<0.?-1.:1.;
        vec3 tu=cross(gv,N)*o,tv=cross(N,gu)*o;float lu=length(tu),lv=length(tv);if(lu>0.&&lv>0.){vec2 n=gi.rg*2.-1.;n*=1.55;normal=normalize(tu/lu*n.x+tv/lv*n.y+N*sqrt(max(.05,1.-dot(n,n))));}}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
       {vec3 wn=inverseTransformDirection(normal,viewMatrix);float ao=smoothstep(.12,.85,gi.b);
        vec3 d=uPL.xyz-vWq;float l=length(d),w=uPL.w/(1.+l*l*.0011);totalEmissiveRadiance+=diffuseColor.rgb*uGL*w*ao*pow(max(0.,dot(wn,d/max(l,.01))*.88+.12),1.7);
        d=uPD.xyz-vWq;l=length(d);w=uPD.w/(1.+l*l*.0011);totalEmissiveRadiance+=diffuseColor.rgb*uGD*w*ao*pow(max(0.,dot(wn,d/max(l,.01))*.88+.12),1.7);
        float f=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6);totalEmissiveRadiance+=vec3(1.,.86,.66)*uBack.w*f*max(0.,dot(wn,uBack.xyz)*.7+.3)*ao;
        totalEmissiveRadiance+=vec3(.12,1.,.5)*gh*uEye;}`);
  };
  m.customProgramCacheKey = () => key() + 'giant';
  m.userData.own = X;
  return m;
}
const plainU = () => ({ uSw: { value: v3() }, wt: WIND, uRim: { value: new THREE.Color('#fff').multiplyScalar(.12) }, uHit: { value: 0 }, uTint: { value: new THREE.Color('#fff') }, uTA: { value: 0 } });

// one hand alone, for his spells: the wrist at 0, the fingers down, the palm along -z. curl: how far the fingers are bent
const giantHandMat = () => lkMat('mmGiantHand', () => { const m = giantSkin('#d9d2bd', plainU(), 1); m.emissive.set('#1f6a42'); m.emissiveIntensity = .16; return m; });
const giantHand = (side, curl) => lkGeo('mmGiantHand' + side + curl, () => {
  const s = side > 0 ? 1 : 0, src = COLOSS.side[s], seen = new Map(), at = [], idx = [], ps = src.attributes.position, ns = src.attributes.normal, us = src.attributes.uv, si = src.attributes.skinIndex, sw = src.attributes.skinWeight, ws = src.attributes.wrist;
  for (const i of src.index.array) { if (!seen.has(i)) { seen.set(i, at.length); at.push(i); } idx.push(seen.get(i)); }
  const home = COLOSS.rest[GB.H[s]].clone().invert(), M = [], bend = new THREE.Matrix4();
  for (let f = 0; f < 5; f++) for (let j = 0; j < 2; j++) { const b = GB.finger + s * 10 + f * 2 + j, here = COLOSS.rest[b], from = j ? M[b - 1].clone() : home.clone(); M[b] = from.multiply(here).multiply(bend.makeRotationX((curl - .16) * (f ? j ? 1.6 : 1.3 : .8))).multiply(here.clone().invert()); }
  const P = [], N = [], U = [], R = [], e = v3(), n = v3(), q = new THREE.Matrix3(), all = new THREE.Matrix4(), foreInv = home.clone().multiply(COLOSS.rest[GB.E[s]]).multiply(new THREE.Matrix4().makeRotationX(-.06)).multiply(COLOSS.rest[GB.E[s]].clone().invert());
  for (const i of at) {
    all.elements.fill(0);
    for (let k = 0; k < 4; k++) { const w = sw.array[i * 4 + k] / 255; if (!w) continue; const b = si.array[i * 4 + k], m = M[b] || (b === GB.E[s] ? foreInv : home); for (let x = 0; x < 16; x++) all.elements[x] += m.elements[x] * w; }
    e.fromBufferAttribute(ps, i).applyMatrix4(all); n.fromBufferAttribute(ns, i).applyMatrix3(q.setFromMatrix4(all)).normalize();
    P.push(e.x, e.y, e.z); N.push(n.x, n.y, n.z); U.push(us.getX(i), us.getY(i)); R.push(ws.getX(i));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('wrist', new THREE.Float32BufferAttribute(R, 1)); g.setIndex(idx);
  return g;
});

// ---- the whole of him. The body is moved like a wizard's. The arms are loose, so that they can reach anywhere
function makeGiant(tint, team) {
  const U = plainU(), rest = COLOSS.rest, bones = [], root = new THREE.Group(), loose = new THREE.Group();
  U.uRim.value.set(team).multiplyScalar(.16);
  const free = new Set([...GB.A, ...GB.E, ...GB.H]);
  for (let i = 0; i < GB.n; i++) {
    const b = bones[i] = new THREE.Bone(), p = COLOSS.par[i];
    (p < 0 || free.has(i) ? rest[i].clone() : rest[p].clone().invert().multiply(rest[i])).decompose(b.position, b.quaternion, b.scale);
    b.userData.rest = b.quaternion.clone();
    (free.has(i) ? loose : p < 0 ? root : bones[p]).add(b);
  }
  const skel = new THREE.Skeleton(bones, rest.map(m => m.clone().invert())), skin = giantSkin(tint, U, 0), skinH = giantSkin(tint, U, 0), one = new THREE.Matrix4();
  const mesh = (g, m) => { const o = new THREE.SkinnedMesh(g, m); o.bind(skel, one); o.frustumCulled = false; o.castShadow = true; o.receiveShadow = false; loose.add(o); return o; };
  const shell = mesh(COLOSS.shell, skin), hands = mesh(COLOSS.hands, skinH), pick = L => L.map(i => bones[i]);
  const A = pick(GB.A), E = pick(GB.E), H = pick(GB.H);
  return {
    root, loose, shell, hands, skin, skinH, U, chest: bones[GB.chest], body: bones[GB.body], head: bones[GB.head], legs: pick(GB.L), knees: pick(GB.K), feet: pick(GB.F),
    arms: [0, 1].map(i => ({ A: A[i], E: E[i], H: H[i], fingers: [0, 1, 2, 3, 4].map(f => [0, 1].map(j => bones[GB.finger + i * 10 + f * 2 + j])) })),
    set(name, f) { f(skin.userData.own[name].value); f(skinH.userData.own[name].value); },
    dispose() { root.removeFromParent(); loose.removeFromParent(); skel.dispose(); skin.dispose(); skinH.dispose(); }
  };
}
const _giq = new THREE.Quaternion(), _gix = v3(1, 0, 0);
// bends a joint on from how it was sculpted
const bendBone = (b, a) => b.quaternion.copy(b.userData.rest).multiply(_giq.setFromAxisAngle(_gix, a));
