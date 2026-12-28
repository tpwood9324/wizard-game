// ============================================================ THE DREAMCALLER'S TWINS: Lull, the dream, and Dread, the nightmare
// Their shapes and bones are TWINS_DATA in 65_twins_data.js, made by tools/dream/sculpt.py. Only what reaches through a tear is ever drawn.
// A limb is one piece with one material. It follows a curve from its tear to its hand, head or tip, and whatever would be behind the tear is folded away into it
const TWIN = { ready: false, parts: {}, pool: {}, tears: [], n: 0 };
const TWIN_MOST = 6;   // how many of each part are kept to be used again
const PART_LEN = { lullArm: 7, dreadArm: 7, lullHead: 3.6, dreadHead: 3.6, lullTail: 8, dreadTail: 8 };   // from the tear to the last bone of the chain, at full size

async function loadTwins() {
  const zip = Uint8Array.from(atob(TWINS_DATA.shape), c => c.charCodeAt(0)), buf = new Uint8Array(await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  let at = 0;
  const bytes = n => buf.subarray(at, at += n);
  const lin = Float32Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c < .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); });
  for (const name in TWINS_DATA.parts) {
    const D = TWINS_DATA.parts[name], n = D.n, P = bytes(n * 6), N = new Int8Array(bytes(n * 3).slice().buffer), C = bytes(n * 4), SI = bytes(n * 4), SW = bytes(n * 4), I = bytes(D.t * 6);
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), glow = new Float32Array(n), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), idx = new Uint16Array(D.t * 3);
    for (let k = 0; k < 3; k++) for (let i = 0, sum = 0; i < n; i++) {
      const j = k * n + i, x = P[j] | P[j + n * 3] << 8;
      sum = sum + (x & 1 ? -(x + 1) / 2 : x / 2) & 65535;
      pos[i * 3 + k] = lerp(D.lo[k], D.hi[k], sum / 65535);
      nor[i * 3 + k] = N[j] / 127;
      col[i * 3 + k] = lin[C[j]];
    }
    for (let i = 0; i < n; i++) { glow[i] = C[n * 3 + i] / 255; for (let k = 0; k < 4; k++) { si[i * 4 + k] = SI[k * n + i]; sw[i * 4 + k] = SW[k * n + i]; } }
    for (let i = 0, high = 0; i < idx.length; i++) { idx[i] = high - (I[i] | I[i + idx.length] << 8); if (idx[i] === high) high++; }
    const g = new THREE.BufferGeometry();
    for (const [k, a, s] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['glow', glow, 1], ['skinIndex', si, 4]]) g.setAttribute(k, new THREE.BufferAttribute(a, s));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeBoundingSphere();
    g.keep = true;
    const rest = D.bones.map(b => new THREE.Matrix4().makeBasis(v3(b[0], b[1], b[2]), v3(b[3], b[4], b[5]), v3(b[6], b[7], b[8])).setPosition(b[9], b[10], b[11])), inv = rest.map(m => m.clone().invert());
    // where each bone sits on the one before it
    TWIN.parts[name] = { g, rest, inv, par: D.par, local: rest.map((m, i) => D.par[i] < 0 ? m.clone() : inv[D.par[i]].clone().multiply(m)), chain: name === 'body' ? 0 : D.par.filter(p => p < 0).length };
    TWIN.pool[name] = [];
  }
  TWINS_DATA.shape = null;
  TWIN.ready = true;
}

// ---- their skin. dream: 1 for Lull, 0 for Dread, .5 for the body they share, where the left half is hers and the right half is his
function twinSkin(dream) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .46, envMapIntensity: .8 }), U = m.userData.u = { uDream: { value: dream }, uT: WIND, uRim: { value: new THREE.Color('#ffffff').multiplyScalar(.1) }, uHit: { value: 0 }, uGlow: { value: 1 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow;varying vec3 vR;varying float vGl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position;vGl=glow;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vR;varying float vGl;uniform float uDream,uT,uHit,uGlow;uniform vec3 uRim;float isDream;
      float tw1(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
      // small lights that drift under her skin
      float stars(vec3 p,float r){vec3 i=floor(p),f=fract(p)-.5;float h=tw1(i);vec3 o=(vec3(tw1(i+3.1),tw1(i+7.7),tw1(i+1.9))-.5)*.6;return step(.62,h)*smoothstep(r,0.,length(f-o))*(.55+.45*sin(uT*(1.+2.*h)+h*40.));}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nisDream=uDream==.5?step(vR.x,0.):uDream;roughnessFactor=mix(.34,.5,isDream);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.4);vec3 q=vR+vec3(0.,uT*.03,uT*.05);
       vec3 pearl=mix(vec3(.62,.45,1.),vec3(.35,.75,1.),.5+.5*sin(vR.z*2.3+vR.y*3.+uT*.6));
       vec3 her=pearl*(fr*.42+.028)+vec3(.8,.72,1.)*(stars(q*7.,.2)*2.6+stars(q*15.+4.,.24)*1.2)*(1.-fr)+vec3(.62,.4,1.)*vGl*.9;
       vec3 his=vec3(.34,.09,.42)*fr*.55+vec3(1.,.06,.05)*vGl*vGl*(6.+1.6*sin(uT*3.+vR.z*4.));
       totalEmissiveRadiance+=mix(his,her,isDream)*uGlow+uRim*fr*2.+vec3(uHit)*(.3+fr);}`);
  };
  m.customProgramCacheKey = () => 'twins';
  return m;
}

// ---- one limb, neck or tail
const _tw = { a: v3(), b: v3(), c: v3(), u: v3(), x: v3(), y: v3(), z: v3(), m: new THREE.Matrix4(), r: new THREE.Matrix4(), id: new THREE.Matrix4() };
class Limb {
  constructor(name) {
    const P = this.P = TWIN.parts[name];
    this.name = name;
    this.len = PART_LEN[name] || 0;
    this.bones = P.rest.map(m => { const b = new THREE.Bone(); b.matrixWorld.copy(m); return b; });
    this.skel = new THREE.Skeleton(this.bones, P.inv);
    this.mat = twinSkin(name === 'body' ? .5 : name.startsWith('lull') ? 1 : 0);
    this.o = new THREE.SkinnedMesh(P.g, this.mat);
    this.o.bind(this.skel, _tw.id);
    this.o.castShadow = this.o.receiveShadow = true;
    this.o.boundingSphere = new THREE.Sphere(v3(), 9);
    this.pts = Array.from({ length: 25 }, () => v3());
    this.far = new Float32Array(25);
    this.tip = v3();
    this.S = 1;
    this.stretch = 1;   // more than 1 pulls the joints apart, for a stab longer than the limb
  }
  side(team) { this.mat.userData.u.uRim.value.set(sideCol(team)).multiplyScalar(.13); this.mat.userData.u.uHit.value = 0; this.mat.userData.u.uGlow.value = 1; return this; }
  // a, b, c, d: a curve from the tear to the wrist, the skull or the tip. up: which way its back faces. S: size
  // aim, aimUp: which way the hand or head points, if not simply onward
  along(a, b, c, d, up, S = 1, aim = null, aimUp = null) {
    const { pts, far, P, len } = this, n = P.chain, w = _tw;
    this.S = S;
    for (let i = 0; i < 25; i++) {
      const t = i / 24, u = 1 - t;
      pts[i].set(0, 0, 0).addScaledVector(a, u * u * u).addScaledVector(b, 3 * u * u * t).addScaledVector(c, 3 * u * t * t).addScaledVector(d, t * t * t);
      far[i] = i ? far[i - 1] + pts[i].distanceTo(pts[i - 1]) : 0;
    }
    const L = far[24], step = len * S * this.stretch / (n - 1);
    let k = 23;
    w.u.copy(up);   // carried along from joint to joint, so that it never flips over where the curve runs straight up
    for (let i = n - 1; i >= 0; i--) {
      const s = L - (n - 1 - i) * step, m = this.bones[i].matrixWorld;
      if (s < 0) { w.z.subVectors(pts[1], pts[0]).normalize(); this.frame(m, pts[0], w.z, w.u, .012); continue; }   // still on the other side
      while (k > 0 && far[k] > s) k--;
      const f = clamp((s - far[k]) / (far[k + 1] - far[k] || 1), 0, 1);
      w.c.lerpVectors(pts[k], pts[k + 1], f);
      w.z.subVectors(pts[Math.min(24, k + 2)], pts[Math.max(0, k - 1)]).normalize();
      if (i === n - 1 && aim) this.frame(m, w.c, w.a.copy(aim).normalize(), aimUp || up, S);
      else { this.frame(m, w.c, w.z, w.u, S); w.u.copy(w.y); }
    }
    this.tip.copy(d);
    if (!this.held) { this.o.boundingSphere.center.copy(pts[12]); this.o.boundingSphere.radius = L * .6 + 2.6 * S; }   // held: part of a body, which looks after this itself
    return this;
  }
  frame(m, p, z, up, S) {
    const { x, y } = _tw;
    x.crossVectors(up, z);
    if (x.lengthSq() < 1e-5) x.set(z.y, z.z, z.x).cross(z);
    x.normalize();
    y.crossVectors(z, x);
    m.makeBasis(x, y, z).scale(_tw.b.set(S, S, S)).setPosition(p);
  }
  // the bones that hang on others. bend(i): how far bone i is turned about its own x, or nothing
  rest(bend) {
    const P = this.P;
    for (let i = P.chain; i < this.bones.length; i++) {
      const m = this.bones[i].matrixWorld;
      if (P.par[i] < 0) continue;
      m.multiplyMatrices(this.bones[P.par[i]].matrixWorld, P.local[i]);
      const a = bend(i - P.chain);
      if (a) m.multiply(_tw.r.makeRotationX(a));
    }
    return this;
  }
  // curl: 0 open to 1 a fist. Below 0 the fingers bend back. claw: only the last joints
  fingers(curl, claw = 0) { return this.rest(i => { const f = Math.floor(i / 3), j = i % 3; return f === 4 ? curl * [.35, .6, .7][j] + claw * .25 : curl * [1.15, 1.25, .95][j] + claw * [-.25, .55, .6][j]; }); }
  jaw(open) { return this.rest(() => open); }
}
function takeLimb(name, team) {
  const l = (TWIN.pool[name].pop() || new Limb(name)).side(team);
  l.stretch = 1;
  l.o.visible = true;
  return l;
}
function giveLimb(l) {
  l.o.removeFromParent();
  const L = TWIN.pool[l.name];
  if (L.length < TWIN_MOST && !L.includes(l)) L.push(l); else if (!L.includes(l)) { l.skel.dispose(); l.mat.dispose(); }
}

// ---- a tear: a ragged slit in the air with another place behind it. dream: 1 hers, 0 his
const tearShape = () => lkGeo('dcTear', () => new THREE.PlaneGeometry(2, 2));
function tearSkin() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { nz: NZ, t: WIND, k: { value: 0 }, dream: { value: 1 }, seed: { value: 0 }, side: { value: new THREE.Color() } },
    vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,k,dream,seed;uniform vec3 side;${RNOISE}
     void main(){vec2 p=u;float wob=fbm(vec2(p.y*1.7+seed,seed*3.1),999.)-.5,rag=fbm(vec2(p.y*7.+seed*2.,p.x*2.+t*.15),999.)-.5;
      float w=k*.62*pow(max(0.,1.-abs(p.y)/(.2+.78*k)),.62);p.x+=wob*.34;float d=abs(p.x)-w-rag*.22*k;
      float a=smoothstep(.03,-.03,d),rim=exp(-abs(d)*(d>0.?15.:19.))*step(.002,w+rag*.1)*smoothstep(1.,.8,length(u*vec2(.9,1.)));
      float an=atan(p.y,p.x),r=length(p*vec2(1.6,1.));float sw=fbm(vec2(an*1.3+r*3.-t*.5,r*4.-t*.35+seed),999.);
      vec3 hers=mix(vec3(.035,.016,.12),vec3(.36,.2,.72),sw*sw*1.3);{vec2 q=(u*vec2(1.,1.3)+vec2(t*.02,0.))*13.,i=floor(q);float h=h21(i);hers+=vec3(1.5,1.35,1.9)*step(.62,h)*smoothstep(.16,.0,length(fract(q)-.5-(h22(i)-.5)*.6))*(.6+.4*sin(t*3.+h*50.));}
      vec3 his=mix(vec3(.003,.001,.006),vec3(.30,.012,.03),smoothstep(.55,.9,sw));
      vec3 edge=mix(vec3(2.5,.16,.12),vec3(1.5,1.,2.6),dream);
      vec3 c=mix(his,hers,dream)*a+edge*rim*1.15+side*rim*.55;float A=max(a*.985,clamp(rim*.9,0.,1.));if(A<.01)discard;gl_FragColor=vec4(c,A);}` });
}
function takeTear(dream, team) {
  const o = TWIN.tears.pop() || new THREE.Mesh(tearShape(), tearSkin()), u = o.material.uniforms;
  u.dream.value = dream;
  u.seed.value = rnd(60);
  u.k.value = 0;
  u.side.value.set(sideCol(team));
  o.renderOrder = 9;
  o.visible = true;
  return o;
}
function giveTear(o) { o.removeFromParent(); if (TWIN.tears.length < 14 && !TWIN.tears.includes(o)) TWIN.tears.push(o); }
// puts a tear at p facing n, w wide and h tall
function setTear(o, p, n, w, h, k, roll = 0) {
  o.position.copy(p);
  o.up.set(0, 1, 0);
  if (Math.abs(n.y) > .95) o.up.set(0, 0, 1);
  o.lookAt(_tw.a.copy(p).add(n));
  if (roll) o.rotateZ(roll);
  o.scale.set(w, h, 1);
  o.material.uniforms.k.value = Math.max(0, k);
  o.visible = k > .01;
}
