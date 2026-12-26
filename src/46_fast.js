// ============================================================ LESS WORK FOR THE SAME PICTURE
// 1. The scene is drawn smaller, a little shifted each frame, and put together at full size from the last few frames
// 2. What is visible is worked out before any stone is shaded
// 3. The shadows of things that never move are kept
// 4. Wizards far away are drawn in fewer pieces
// 5. The big textures are packed by the graphics card itself, to a quarter of the memory

// ---- 1. temporal upscaling. save.aa 'classic' goes back to drawing at full size with ordinary antialiasing
const upscaling = () => QUAL[Q].up > 0 && save.aa !== 'classic';
const upK = () => upscaling() ? QUAL[Q].up * dyn : 1;
const TAA = { n: 0, jx: 0, jy: 0, ph: 0, reset: true, was: new THREE.Matrix4(), now: new THREE.Matrix4(), at: v3(), fov: 0, movers: [] };
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
// Things that move on their own would leave a ghost behind. The shader is told where the nearest wizards and creatures stand and how far each has come since the last frame
const TAA_MOVERS = 14;
const SHELLS = { n: 4 };   // how many bubbles have the movement of their rim followed
function makeUpscaler() {
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: {
    tCur: { value: null }, tHist: { value: null }, tDepth: { value: null }, uPI: { value: new THREE.Matrix4() }, uCW: { value: new THREE.Matrix4() }, uWas: { value: new THREE.Matrix4() },
    uJ: { value: new THREE.Vector2() }, uIn: { value: new THREE.Vector2() }, uOut: { value: new THREE.Vector2() }, uNew: { value: 1 }, uShells: { value: 0 }, uShIn: { value: Array.from({ length: SHELLS.n }, () => new THREE.Matrix4()) }, uShWas: { value: Array.from({ length: SHELLS.n }, () => new THREE.Matrix4()) }, uRing: { value: new THREE.Vector4() }, uRingD: { value: v3() }, uHand: { value: 0 }, uHandWas: { value: [new THREE.Matrix4(), new THREE.Matrix4()] },
    uMm: { value: Array.from({ length: TAA_MOVERS }, () => new THREE.Matrix4()) }, uMv: { value: Array.from({ length: TAA_MOVERS }, () => new THREE.Vector4()) }, uMd: { value: Array.from({ length: TAA_MOVERS }, () => new THREE.Vector2()) }
  }, vertexShader: FLAT_VERT, fragmentShader: `precision highp float;varying vec2 vUv;uniform sampler2D tCur,tHist,tDepth;uniform mat4 uPI,uCW,uWas;uniform vec2 uJ,uIn,uOut;uniform float uNew,uHand;uniform int uShells;uniform mat4 uShIn[${SHELLS.n}],uShWas[${SHELLS.n}];uniform vec4 uRing;uniform vec3 uRingD;uniform mat4 uHandWas[2];uniform vec4 uMv[${TAA_MOVERS}];uniform vec2 uMd[${TAA_MOVERS}];uniform mat4 uMm[${TAA_MOVERS}];
   vec3 soft(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 hard(vec3 c){return c/max(1e-3,1.-max(c.r,max(c.g,c.b)));}
   vec3 yc(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}vec3 rgb(vec3 c){return vec3(c.x+c.y-c.z,c.x+c.z,c.x-c.y-c.z);}
   // the picture so far, read with a filter that stays sharp however often it is moved
   vec3 past(vec2 u){vec2 p=u*uOut,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,o=(c+w2/w)/uOut,a=(c-1.)/uOut,b=(c+2.)/uOut;
    vec4 s=vec4(texture2D(tHist,o).rgb,1.)*w.x*w.y+vec4(texture2D(tHist,vec2(o.x,a.y)).rgb,1.)*w.x*w0.y+vec4(texture2D(tHist,vec2(o.x,b.y)).rgb,1.)*w.x*w3.y+vec4(texture2D(tHist,vec2(a.x,o.y)).rgb,1.)*w0.x*w.y+vec4(texture2D(tHist,vec2(b.x,o.y)).rgb,1.)*w3.x*w.y;
    return max(s.rgb/s.a,vec3(0.));}
   void main(){vec2 p=(vUv+uJ)*uIn;ivec2 i=ivec2(floor(p)),top=ivec2(uIn)-1;
    vec3 sum=vec3(0.),wide=vec3(0.),m1=vec3(0.),m2=vec3(0.);float ws=0.,wws=0.,moves=0.,hem=0.,best=0.,near=2.;ivec2 ni=i;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 q=clamp(i+ivec2(x,y),ivec2(0),top);vec3 c=texelFetch(tCur,q,0).rgb;if(!(c.r>=0.&&c.g>=0.&&c.b>=0.))c=vec3(0.);c=soft(min(c,vec3(60.)));
     vec2 d=vec2(q)+.5-p;float w=exp(-2.6*dot(d,d));sum+=c*w;ws+=w;float w2=exp(-1.05*dot(d,d));wide+=c*w2;wws+=w2;best=max(best,w);vec3 k=yc(c);m1+=k;m2+=k*k;float z=texelFetch(tDepth,q,0).r;if(z<near){near=z;ni=q;}}
    vec3 cur=sum/ws;wide/=wws;m1/=9.;vec3 sd=sqrt(max(m2/9.-m1*m1,vec3(0.)));
    vec2 su=(vec2(ni)+.5)/uIn;vec4 v=uPI*vec4(vec3(su,near)*2.-1.,1.);v/=v.w;vec3 w=(uCW*v).xyz;
    vec2 back;
    if(uHand>0.&&-v.z<1.5){vec4 q=v.x>0.?uHandWas[0]*vec4(v.xyz,1.):uHandWas[1]*vec4(v.xyz,1.);back=vUv-((su-uJ)-(q.xy/q.w*.5+.5));}   // what I hold goes wherever I look, and moves in front of me too
    else{bool rim=false;
     // the rim of a bubble moves with the wizard in it, though what is seen through it does not
     for(int k=0;k<uShells;k++){vec3 a=(uShIn[k]*vec4(uCW[3].xyz,1.)).xyz,b=(uShIn[k]*vec4(w,1.)).xyz-a;float t=-dot(a,b)/dot(b,b);if(t<=0.||t>1.3)continue;vec3 c=a+b*t;float e=length(c);if(e>.86&&e<1.03){w=(uShWas[k]*vec4(c,1.)).xyz;rim=true;break;}}
     vec3 rd=w-uRing.xyz;float rl=length(rd.xz)/max(uRing.w,.01);
     if(rim){}
     else if(uRing.w>0.&&abs(rd.y)<.1&&rl>.76&&rl<.98)w-=uRingD;   // the ring at my feet goes with me, the floor inside and around it does not
     else for(int k=0;k<${TAA_MOVERS};k++){vec4 o=uMv[k];if(o.w<=0.)break;vec3 d=w-o.xyz;if(dot(d.xz,d.xz)<o.w*o.w&&d.y>.07&&d.y<uMd[k].x){w=(uMm[k]*vec4(w,1.)).xyz;moves=uMd[k].y;hem=moves*(1.-smoothstep(.45,1.,d.y));break;}}
     vec4 q=uWas*vec4(w,1.);back=vUv-((su-uJ)-(q.xy/q.w*.5+.5));}
    float fresh=mix(.05,.16,best);
    if(uNew>0.||back.x<0.||back.x>1.||back.y<0.||back.y>1.){gl_FragColor=vec4(hard(wide),1.);return;}
    vec3 h=yc(soft(past(back)));float run=length((back-vUv)*uOut);
    vec3 box=sd*mix(1.35,1.05,clamp(run*.08,0.,1.))*(1.-.35*moves)+.004,d=h-m1,r=abs(d)/box;float far=max(r.x,max(r.y,r.z));if(far>1.)h=m1+d/far;   // older colours may only be what is around here now
    float lost=clamp((far-1.)*.25,0.,1.);
    fresh=mix(max(fresh,.13*moves+.15*hem),.3,lost);
    cur=mix(cur,wide,max(lost,hem*.6));   // with nothing older to go by, soft edges rather than coarse dots
    gl_FragColor=vec4(hard(clamp(mix(rgb(h),cur,fresh),vec3(0.),vec3(.985))),1.);}` });
  const hist = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }));
  const copy = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null } }, vertexShader: FLAT_VERT, fragmentShader: 'varying vec2 vUv;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,vUv);}' });
  let k = 0;
  return {
    setSize(w, h) { if (hist[0].width !== w || hist[0].height !== h) { for (const t of hist) t.setSize(w, h); TAA.reset = true; } m.uniforms.uOut.value.set(w, h); },
    draw(from, depth, out) {
      const u = m.uniforms;
      u.tCur.value = from.texture; u.tDepth.value = depth; u.tHist.value = hist[k].texture;
      u.uPI.value.copy(camera.projectionMatrixInverse); u.uCW.value.copy(camera.matrixWorld); u.uWas.value.copy(TAA.was);
      u.uJ.value.set(TAA.jx * .5, TAA.jy * .5); u.uIn.value.set(from.width, from.height);
      u.uNew.value = TAA.reset ? 1 : 0; u.uHand.value = FPV.on ? 1 : 0;
      k ^= 1;
      paintFlat(m, hist[k]);
      copy.uniforms.t.value = hist[k].texture;
      paintFlat(copy, out);
      TAA.reset = false;
    },
    movers: m.uniforms,
    dispose() { for (const t of hist) t.dispose(); m.dispose(); copy.dispose(); }
  };
}
// shifts the camera by less than a dot, a different way each frame. w, h: the size the scene is drawn at
function shiftCamera(w, h) {
  TAA.now.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  if (TAA.at.distanceTo(camera.position) > 5 || TAA.fov !== camera.aspect) TAA.reset = true;
  TAA.at.copy(camera.position); TAA.fov = camera.aspect;
  const i = TAA.n++ % 32 + 1;
  TAA.jx = (halton(i, 2) - .5) * 2 / w; TAA.jy = (halton(i, 3) - .5) * 2 / h;
  TAA.ph = TAA.n * .61803 % 1;
  camera.projectionMatrix.elements[8] -= TAA.jx; camera.projectionMatrix.elements[9] -= TAA.jy;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
function unshiftCamera() {
  camera.projectionMatrix.elements[8] += TAA.jx; camera.projectionMatrix.elements[9] += TAA.jy;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  TAA.was.copy(TAA.now);
  TAA.jx = TAA.jy = 0;
}
function findMovers(u) {
  let n = 0;
  // o: what moves. body: the part of it that also leans, if it has one. The floor under it, just below .07 m, stays where it is
  const put = (o, body, r, h, p = o.position) => {
    const D = o.userData.drawn || (o.userData.drawn = { at: p.clone(), was: null, now: new THREE.Matrix4() });
    body.updateWorldMatrix(true, false);
    D.now.copy(body.matrixWorld);
    if (!D.was || D.at.distanceTo(p) > 5) D.was = D.now.clone();
    if (n < TAA_MOVERS && o.visible && p.distanceToSquared(camera.position) < 3600) {
      u.uMv.value[n].set(p.x, p.y, p.z, r);
      u.uMm.value[n].copy(D.now).invert().premultiply(D.was);
      const a = D.was.elements, b = D.now.elements;
      u.uMd.value[n].set(h, clamp((Math.hypot(a[12] - b[12], a[13] - b[13], a[14] - b[14]) + Math.hypot(a[8] - b[8], a[10] - b[10])) * 30, 0, 1));
      n++;
    }
    D.at.copy(p);
    D.was.copy(D.now);
  };
  if (!ROOM.on) {
    if (me && me.model) put(me.model.root, me.model.body, 1.15, 3.2);
    for (const e of ents.values()) if (e !== me && e.model && !e.dead) put(e.model.root, e.model.body, 1.15, 3.2);
    for (const m of minions.values()) if (m.model && m.model.root) put(m.model.root, m.model.root, (m.r || .6) + .6, (m.h || 2) + .9);
  }
  // the blade of a pendulum. at: the lowest point it reaches
  if (!ROOM.on) for (const s of W.swings) {
    s.g.updateWorldMatrix(true, false);
    s.at.set(0, -s.L, 0).applyMatrix4(s.g.matrixWorld);
    s.at.y -= s.r;
    put(s.g, s.g, s.r + .2, s.r * 2 + .6, s.at);
  }
  if (n < TAA_MOVERS) u.uMv.value[n].w = 0;
  let k = 0;
  if (!ROOM.on) for (const e of ents.values()) {
    const o = !e.dead && e.model && e.model.shield;
    if (!o) continue;
    const was = o.userData.was;
    if (!o.visible || !e.model.root.visible) { o.userData.was = null; continue; }
    o.updateWorldMatrix(true, false);
    if (was && k < SHELLS.n && e.pos.distanceToSquared(camera.position) < 900) {
      u.uShIn.value[k].copy(o.matrixWorld).invert();
      u.uShWas.value[k].copy(was);
      k++;
    }
    o.userData.was = (was || new THREE.Matrix4()).copy(o.matrixWorld);
  }
  u.uShells.value = k;
  const ring = FEET.o, on = !ROOM.on && ring && ring.visible, at = ring && (ring.userData.at || (ring.userData.at = ring.position.clone()));
  u.uRing.value.set(0, 0, 0, 0);
  if (on) { u.uRing.value.set(ring.position.x, ring.position.y, ring.position.z, ring.scale.x); u.uRingD.value.copy(ring.position).sub(at); }
  if (ring) at.copy(ring.position);
  findHands(u);
}
// my staff and my free hand in first person: where each was in front of the camera a frame ago, from where it is now
const HANDS = { was: [new THREE.Matrix4(), new THREE.Matrix4()], now: new THREE.Matrix4(), flat: new THREE.Matrix4(), on: null };
function findHands(u) {
  if (!FPV.on || !FPV.m) { HANDS.on = null; return; }
  HANDS.flat.copy(camera.projectionMatrix);   // without this frame's small shift
  HANDS.flat.elements[8] += TAA.jx;
  HANDS.flat.elements[9] += TAA.jy;
  [FPV.m.staff, FPV.m.arms[1].E].forEach((o, i) => {
    HANDS.now.multiplyMatrices(camera.matrixWorldInverse, o.matrixWorld);
    if (HANDS.on !== FPV.m) HANDS.was[i].copy(HANDS.now);
    const M = u.uHandWas.value[i];
    M.copy(HANDS.now).invert();
    M.premultiply(HANDS.was[i]).premultiply(HANDS.flat);
    HANDS.was[i].copy(HANDS.now);
  });
  HANDS.on = FPV.m;
}

// ---- 2. depth first. The arena's stone is drawn once without any colour, so that afterwards only what can be seen is shaded.
// It has to leave out the same holes as weathered() does
const PRE = { scene: new THREE.Scene(), m: null };
function depthFirst(meshes) {
  for (const o of [...PRE.scene.children]) PRE.scene.remove(o);
  if (!PRE.m) PRE.m = new THREE.ShaderMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4, uniforms: { uHole: WEATHER.uHole, uBA: WEATHER.uBA, uBB: WEATHER.uBB, uBC: WEATHER.uBC },
    vertexShader: 'varying vec3 vWp;void main(){vWp=(modelMatrix*vec4(position,1.)).xyz;vec4 mvPosition=vec4(position,1.);mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;}',   // in the same steps as Three.js, so that both come to the same depth
    fragmentShader: `varying vec3 vWp;uniform vec3 uHole[10];${BORE_GLSL}void main(){if(vWp.y<.02&&vWp.y>-3.06)for(int i=0;i<10;i++)if(uHole[i].z>0.&&length(vWp.xz-uHole[i].xy)<uHole[i].z)discard;float h;if(boreAt(vWp,h)<1.)discard;gl_FragColor=vec4(0.);}` });
  for (const q of meshes) { const o = new THREE.Mesh(q.geometry, PRE.m); o.frustumCulled = q.frustumCulled; PRE.scene.add(o); }
}
function drawScene(r, to) {
  const auto = r.autoClear;
  r.setRenderTarget(to);
  r.clear();
  r.autoClear = false;
  if (!ROOM.on && PRE.scene.children.length) r.render(PRE.scene, camera);
  r.render(scene, camera);
  r.autoClear = auto;
}

// ---- 3. shadows that are kept. Everything still is drawn into a shadow map once. From then on that picture is laid down first, and only what moves is drawn on top
const STILL = { list: [], ok: false, rt: null, quad: null, copy: null, wait: 0 };
const stillShadow = o => { STILL.list.push(o); return o; };
function dropStill() {
  if (STILL.ok) for (const o of STILL.list) o.castShadow = true;
  STILL.ok = false; STILL.wait = .5;
  if (STILL.quad) STILL.quad.visible = false;
}
function makeStill() {
  const vs = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', t = { value: null };
  STILL.copy = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t }, vertexShader: vs, fragmentShader: 'varying vec2 vUv;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,vUv);}' });
  STILL.lay = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: { value: null } }, vertexShader: vs, fragmentShader: '\n#include <packing>\nvarying vec2 vUv;uniform sampler2D t;void main(){vec4 c=texture2D(t,vUv);gl_FragColor=c;gl_FragDepth=min(1.,unpackRGBAToDepth(c));}' });
  const q = STILL.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
  q.customDepthMaterial = STILL.lay; q.castShadow = true; q.frustumCulled = false; q.scale.setScalar(0); q.visible = false; q.name = 'still shadows';
  scene.add(q);
}
function stepStill(dt) {
  if (STILL.ok || ROOM.on || !sun.shadow.map || !STILL.list.length || (STILL.wait -= dt) > 0) return;
  if (!STILL.quad) makeStill();
  if (GATE.on) for (const o of STILL.list) if (!gateReady(o.material, o) || !gateReady(shadeOf(o, o.material), o)) { STILL.wait = .3; return; }
  const map = sun.shadow.map, size = map.width, others = [], mine = new Set(STILL.list);
  if (!STILL.rt || STILL.rt.width !== size) { if (STILL.rt) STILL.rt.dispose(); STILL.rt = new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }); }
  scene.traverse(o => { if (o.castShadow && !o.isLight && !mine.has(o)) { others.push(o); o.castShadow = false; } });
  for (const o of STILL.list) o.castShadow = true;
  const sh = renderer.shadowMap, old = renderer.getRenderTarget(), auto = sh.autoUpdate;
  if (!STILL.cam) { STILL.cam = new THREE.PerspectiveCamera(1, 1, .1, .2); STILL.cam.position.set(0, 4000, 0); STILL.cam.lookAt(0, 8000, 1); STILL.cam.updateMatrixWorld(); STILL.dot = new THREE.WebGLRenderTarget(4, 4); }
  sh.autoUpdate = false; sh.needsUpdate = true;
  renderer.setRenderTarget(STILL.dot);
  renderer.render(scene, STILL.cam);
  STILL.copy.uniforms.t.value = map.texture;
  paintFlat(STILL.copy, STILL.rt);
  renderer.setRenderTarget(old);
  for (const o of others) o.castShadow = true;
  for (const o of STILL.list) o.castShadow = false;
  STILL.lay.uniforms.t.value = STILL.rt.texture;
  STILL.quad.visible = STILL.ok = true;
  sh.autoUpdate = auto; sh.needsUpdate = true;
}

// ---- 4. a wizard far away: at every joint all that is not cloth in motion becomes one piece of metal and one of everything else, coloured instead of textured
function buildFar(m) {
  if (m.far) return;
  const F = m.far = { full: [], few: [], on: false }, lit = o => { const c = o.material; return !c.isMeshStandardMaterial || c.transparent || c.emissiveMap || c.userData.sway || c.userData.cape || (c.emissiveIntensity > 1 && c.emissive.getHex()) || c.alphaTest > 0; };
  const skip = new Set(); m.staff.traverse(o => skip.add(o));
  const joints = []; m.body.traverse(o => { if (!o.isMesh && !skip.has(o)) joints.push(o); });
  const make = metal => charMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: metal ? .4 : .75, metalness: metal ? .85 : 0, side: THREE.DoubleSide }), m.U);
  const mats = [make(false), make(true)];
  for (const j of joints) {
    const by = [[], []];
    for (const o of j.children) if (o.isMesh && !o.isInstancedMesh && o.visible && !o.children.length && !skip.has(o) && !lit(o)) by[o.material.metalness > .5 ? 1 : 0].push(o);
    by.forEach((L, i) => {
      if (L.length < 2) return;
      const g = mergeGeometries(L.map(o => {
        o.updateMatrix();
        const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), n = q.attributes.position.count, c = o.material.color, a = new Float32Array(n * 3), k = o.material.map ? .8 : 1;
        for (const name of Object.keys(q.attributes)) if (name !== 'position' && name !== 'normal') q.deleteAttribute(name);
        for (let v = 0; v < n; v++) { a[v * 3] = c.r * k; a[v * 3 + 1] = c.g * k; a[v * 3 + 2] = c.b * k; }
        q.setAttribute('color', new THREE.BufferAttribute(a, 3));
        return q.applyMatrix4(o.matrix);
      }));
      const o = new THREE.Mesh(g, mats[i]);
      o.castShadow = o.receiveShadow = true;
      o.layers.set(1);
      j.add(o);
      F.few.push(o); F.full.push(...L);
    });
  }
  F.mats = mats;
  const gone = m.dispose; m.dispose = function () { gone.call(this); mats.forEach(q => q.dispose()); };
}
function stepFar() {
  const far = EASE.far[easeNow()];
  TINY.px = EASE.tiny[easeNow()];
  for (const e of ents.values()) {
    const F = e.model && e.model.far;
    if (!F || !F.few.length || e.dummy) continue;
    const d = e.model.root.position.distanceTo(camera.position), want = d > (F.on ? far - 4 : far) && e !== me && !e.model.ghosted;
    if (want === F.on || (want && GATE.on && !F.few.every(o => gateReady(o.material, o) || (gateAsk(o.material, o, GATE.later), false)))) continue;
    F.on = want;
    for (const o of F.full) o.layers.set(want ? 1 : 0);
    for (const o of F.few) o.layers.set(want ? 0 : 1);
  }
}

// ---- 5. packs a texture into BC7 blocks, a quarter of the size, which the card reads directly. A shader does it, so it takes no time worth mentioning.
// Every block is 4 by 4 dots: two colours and, for each dot, how far it is from one to the other in 16 steps (mode 6 of the format)
const PACK = { m: null, rt: null, done: 0 };
function packTexture(r, t, colour) {
  const gl = r.getContext(), ext = gl.getExtension('EXT_texture_compression_bptc');
  if (!ext || save.pack === false) return false;
  const own = r.properties.get(t), size = t.image.width;
  if (!own.__webglTexture || size < 16 || size !== t.image.height) return false;
  if (!PACK.m) {
    PACK.m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { t: { value: null }, lod: { value: 0 }, srgb: { value: 0 } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;precision highp int;layout(location=0) out highp uvec4 o;uniform sampler2D t;uniform int lod;uniform float srgb;
     void put(inout uvec4 b,uint v,int at,int n){int w=at>>5,s=at&31;b[w]|=v<<s;if(s+n>32)b[w+1]|=v>>(32-s);}
     void main(){ivec2 q=ivec2(gl_FragCoord.xy)*4,top=textureSize(t,lod)-1;vec3 c[16];vec3 m=vec3(0.);
      for(int i=0;i<16;i++){vec3 v=texelFetch(t,min(q+ivec2(i&3,i>>2),top),lod).rgb;if(srgb>.5)v=mix(v*12.92,1.055*pow(max(v,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,v));c[i]=v*255.;m+=c[i];}
      m/=16.;vec3 d0=vec3(0.),d1=vec3(0.);   // the direction in which the colours differ most
      for(int i=0;i<16;i++){vec3 v=c[i]-m;d0+=v*v;d1+=v.xyz*v.yzx;}
      vec3 a=d0+vec3(.01);for(int k=0;k<4;k++){a=vec3(d0.x*a.x+d1.x*a.y+d1.z*a.z,d1.x*a.x+d0.y*a.y+d1.y*a.z,d1.z*a.x+d1.y*a.y+d0.z*a.z);float l=max(abs(a.x),max(abs(a.y),abs(a.z)));a=l>1e-6?a/l:vec3(1.);}a=normalize(a);
      float lo=1e9,hi=-1e9;for(int i=0;i<16;i++){float p=dot(c[i]-m,a);lo=min(lo,p);hi=max(hi,p);}
      uvec3 e0=uvec3(clamp(floor((m+a*lo)*.5),vec3(0.),vec3(127.))),e1=uvec3(clamp(floor((m+a*hi)*.5),vec3(0.),vec3(127.)));
      vec3 A=vec3(e0*2u+1u),D=vec3(e1*2u+1u)-A;float L=max(dot(D,D),1e-4);uint ix[16];
      for(int i=0;i<16;i++)ix[i]=uint(clamp(floor(dot(c[i]-A,D)/L*15.+.5),0.,15.));
      if(ix[0]>7u){uvec3 s=e0;e0=e1;e1=s;for(int i=0;i<16;i++)ix[i]=15u-ix[i];}
      uvec4 b=uvec4(64u,0u,0u,0u);put(b,e0.r,7,7);put(b,e1.r,14,7);put(b,e0.g,21,7);put(b,e1.g,28,7);put(b,e0.b,35,7);put(b,e1.b,42,7);put(b,127u,49,7);put(b,127u,56,7);put(b,1u,63,1);put(b,1u,64,1);
      put(b,ix[0],65,3);for(int i=1;i<16;i++)put(b,ix[i],64+i*4,4);o=b;}` });
    PACK.rt = new THREE.WebGLRenderTarget(4, 4, { format: THREE.RGBAIntegerFormat, type: THREE.UnsignedIntType, internalFormat: 'RGBA32UI', minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  }
  const u = PACK.m.uniforms, levels = Math.log2(size) + 1, out = gl.createTexture(), buf = gl.createBuffer(), form = colour ? 0x8E8D : 0x8E8C;
  while (gl.getError()) { }
  u.t.value = t; u.srgb.value = colour ? 1 : 0;
  for (let l = 0; l < levels; l++) {
    const w = size >> l, n = Math.max(1, w >> 2), bytes = n * n * 16;
    PACK.rt.setSize(n, n);
    u.lod.value = l;
    paintFlat(PACK.m, PACK.rt);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buf);
    gl.bufferData(gl.PIXEL_PACK_BUFFER, bytes, gl.STREAM_COPY);
    gl.readPixels(0, 0, n, n, gl.RGBA_INTEGER, gl.UNSIGNED_INT, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, buf);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, out);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.compressedTexImage2D(gl.TEXTURE_2D, l, form, w, w, 0, bytes, 0);
    gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null);
    r.resetState();
  }
  const bad = gl.getError();
  gl.deleteBuffer(buf);
  if (bad) { gl.deleteTexture(out); r.resetState(); console.info('Textures stay unpacked: ' + bad); return false; }
  gl.bindTexture(gl.TEXTURE_2D, out);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const an = gl.getExtension('EXT_texture_filter_anisotropic');
  if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(t.anisotropy, r.capabilities.getMaxAnisotropy()));
  gl.deleteTexture(own.__webglTexture);
  own.__webglTexture = out;
  r.resetState();
  PACK.done++;
  return true;
}
