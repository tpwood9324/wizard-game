// ============================================================ WHAT MAGIC DOES TO THE ARENA, AND WHAT THE ARENA REFLECTS

// ---- marks. Fire leaves stone black with embers in its cracks that slowly go out, ice spreads frost that melts away, water leaves it wet and mirroring.
// The stone's own shader draws them, so they run over edges and up walls. Only for the eye, and each player's own machine does it
const MARK_N = 12, BURN = 0, FROST = 1, WET = 2;
const MARKS_ON = { L: [], uMk: { value: Array.from({ length: MARK_N }, () => new THREE.Vector4()) }, uMs: { value: Array.from({ length: MARK_N }, () => new THREE.Vector4()) }, uMn: { value: 0 } };
const MARK_OF = { fire: [BURN, 1], bomb: [BURN, 1.1], drake: [BURN, 1], storm: [BURN, .45], ice: [FROST, 1], water: [WET, 1] };
const MARK_LAST = [11, 9, 13];
function markGround(x, y, z, r, el) {
  const M = MARK_OF[el];
  if (!M || Q === 0) return;
  const size = clamp(r * 1.25, .8, 9);
  for (const o of MARKS_ON.L) if (o.kind === M[0] && Math.hypot(o.x - x, o.y - y, o.z - z) < o.r * .55) {   // the same spot again: it grows a little and starts over
    o.r = Math.min(9, Math.max(o.r, size) + .12); o.t = Math.min(o.t, .7); o.heat = Math.max(o.heat, M[1]);
    return;
  }
  if (MARKS_ON.L.length >= MARK_N) MARKS_ON.L.sort((a, b) => b.t - a.t).shift();
  MARKS_ON.L.push({ kind: M[0], x, y, z, r: size, t: 0, heat: M[1], seed: rnd(40) });
}
function stepMarks(dt) {
  const L = MARKS_ON.L;
  for (let i = L.length - 1; i >= 0; i--) { L[i].t += dt; if (L[i].t > MARK_LAST[L[i].kind]) L.splice(i, 1); }
  L.forEach((o, i) => {
    const left = clamp((MARK_LAST[o.kind] - o.t) / 4, 0, 1), grown = o.kind === FROST ? 1 - Math.exp(-o.t * 2.2) : 1 - Math.exp(-o.t * 14);
    MARKS_ON.uMk.value[i].set(o.x, o.y, o.z, o.r * (.35 + .65 * grown));
    MARKS_ON.uMs.value[i].set(o.kind, left * Math.min(1, o.t * 8), o.kind === BURN ? o.heat * Math.exp(-o.t * .42) : 0, o.seed);
  });
  MARKS_ON.uMn.value = L.length;
}
const MARK_VARS = `uniform vec4 uMk[${MARK_N}],uMs[${MARK_N}];uniform int uMn;float mHot,mIce,mCr;`;
// goes where the stone's colour and wetness are known
const MARK_GLSL = `mHot=mIce=mCr=0.;
      if(uMn>0){float mn=fbm(vWp.xz*.8+vWp.y*.9,999.),mf=fbm(vWp.xz*3.1+vWp.y*2.7+5.,999.);
       for(int i=0;i<${MARK_N};i++){if(i>=uMn)break;vec3 d=vWp-uMk[i].xyz;float r=uMk[i].w,q=dot(d,d);if(q>r*r*2.2)continue;vec4 s=uMs[i];
        float k=(1.-smoothstep(.55,1.,sqrt(q)/r+(mn-.5)*1.3+(mf-.5)*.5))*s.y;if(k<=0.)continue;
        if(s.x<.5){diffuseColor.rgb*=1.-.82*k;float c=pow(max(0.,1.-abs(2.*fbm(vWp.xz*.75+vWp.y*.6+s.w,999.)-1.)),7.)+pow(max(0.,1.-abs(2.*mf-1.)),9.)*.5;mHot=max(mHot,k*s.z*(c+s.z*s.z*.35));wetM*=1.-k;covM*=1.-k;}
        else if(s.x<1.5)mIce=max(mIce,k);
        else{float w=k*smoothstep(.4,.8,vWn.y);diffuseColor.rgb*=1.-.35*w*(1.-wetM);wetM=max(wetM,w*.95);}}
       if(mIce>0.){mCr=pow(max(0.,1.-abs(2.*fbm(vWp.xz*1.3+vWp.y*1.1,999.)-1.)),5.);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.42,.62,.78),vec3(.88,.95,1.),clamp(mCr*1.4+mf*.5,0.,1.)),mIce*(.42+.5*smoothstep(.15,.7,mCr+mf*.35)));}}`;
const MARK_LIGHT = 'totalEmissiveRadiance+=mix(vec3(1.1,.07,.01),vec3(5.2,1.7,.22),clamp(mHot,0.,1.))*mHot*1.15+vec3(.10,.28,.42)*mIce*(.15+mCr*.6);';

// ---- rings on water: from spells that hit it, things that fall in, and wading
const RIP = { u: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, -1, 0)) }, i: 0 };
function poolAt(p, up = 1.3) {
  for (const q of W.pools) if (q.on() && Math.abs(p.y - q.level()) < up && (q.r ? Math.hypot(p.x - q.x, p.z - q.z) < q.r : Math.abs(p.x - q.x) < q.hx && Math.abs(p.z - q.z) < q.hz)) return q;
  return null;
}
function ripple(p, amp, up) {
  if (Q === 0 || ROOM.on || !W.pools.length || !poolAt(p, up)) return;
  RIP.u.value[RIP.i = (RIP.i + 1) % 8].set(p.x, p.z, 0, amp);
}
function stepRipples(dt) {
  for (const v of RIP.u.value) if (v.z >= 0) { v.z += dt; if (v.z > 4) v.z = -1; }
  for (const e of ents.values()) {
    if (e.dead || T < (e.wadeT || 0) || Math.hypot(e.vel.x, e.vel.z) < 1.5) continue;
    e.wadeT = T + .22;
    ripple(e.pos, .45, .5);
  }
}

// ---- reflections of the arena itself. Six pictures are taken from the middle of it, one a frame, and blurred for rougher surfaces.
// Until then, and in the menus, things reflect only the sky
// size: the same as the pictures of the sky are made from. Three.js writes it into every shader, so another size would have them all built again
const PROBE = { size: 256, left: 0, face: 0, rt: null, cc: null, u: { value: new THREE.Vector4(0, 0, 0, 0) } };
function askProbe() { PROBE.left = 1; PROBE.face = 0; PROBE.u.value.w = 0; }
function stepProbe() {
  if (!PROBE.left || BNC.left || ROOM.on || Q === 0 || !sun.shadow.map) return;
  if (!PROBE.rt) {
    PROBE.rt = new THREE.WebGLCubeRenderTarget(PROBE.size, { type: THREE.HalfFloatType });
    PROBE.cc = new THREE.CubeCamera(.3, 700, PROBE.rt);
    PROBE.cc.coordinateSystem = renderer.coordinateSystem;
    PROBE.cc.updateCoordinateSystem();
  }
  const at = PROBE.cc.position, sh = renderer.shadowMap, due = sh.needsUpdate, auto = sh.autoUpdate, old = renderer.getRenderTarget();
  if (!PROBE.face) { at.set(W.pv ? W.pv.x : 0, (W.pv ? W.pv.y : 0) + 2.6, W.pv ? W.pv.z : 0); PROBE.cc.updateMatrixWorld(true); }
  const was = scene.children.filter(o => o.visible && o !== W.root && o !== skyMesh && o !== seaMesh && !o.isLight && o !== sun.target && o !== STILL.quad);
  for (const o of was) o.visible = false;
  LIT.uMirOn.value = 0; LIT.uMir.value = noMirror(); LIT.uPlain.value = 1;
  sh.autoUpdate = sh.needsUpdate = false;
  renderer.setRenderTarget(PROBE.rt, PROBE.face);
  renderer.clear();
  renderer.render(scene, PROBE.cc.children[PROBE.face]);
  renderer.setRenderTarget(old);
  sh.autoUpdate = auto; sh.needsUpdate = due;
  LIT.uPlain.value = 0;
  for (const o of was) o.visible = true;
  if (++PROBE.face < 6) return;
  PROBE.left = 0;
  const pm = new THREE.PMREMGenerator(renderer), made = pm.fromCubemap(PROBE.rt.texture);
  pm.dispose();
  if (envRT) envRT.dispose();
  envRT = made;
  scene.environment = made.texture;
  PROBE.u.value.set(at.x, at.y, at.z, Math.max(18, W.fallR * .85));
}
// the pictures were taken from one spot. This bends each reflection to where the surface really is, as if the arena were the inside of a ball
const nearEnv = at => 'uniform vec4 uProbe;\n' + THREE.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );', `reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
      if(uProbe.w>0.){vec3 po=${at}-uProbe.xyz;float pb=dot(po,reflectVec),pc=dot(po,po)-uProbe.w*uProbe.w;if(pc<0.)reflectVec=normalize(po+reflectVec*(-pb+sqrt(pb*pb-pc)));}`);

function stepTouch(dt) { stepMarks(dt); stepRipples(dt); stepTread(); stepProbe(); }

// ---- plants
// a leaf: pointed, folded along its rib and curling at the tip. Darker at the stem
function hedgeLeafGeo(size = 1, wide = .42) {
  const pos = [], col = [], idx = [], rows = [[0, .02, 0], [.28, wide, .05], [.62, wide * .82, .04], [1, .01, -.12]];
  rows.forEach(([y, w, z], i) => { const c = [.55, .82, 1, 1.18][i]; for (const s of [-1, 0, 1]) { pos.push(s * w * size, (y - .5) * size, (z + (s ? .09 * Math.sin(y * Math.PI) : 0)) * size); const k = s ? c : c * .72; col.push(k, k, k); } });
  for (let i = 0; i < 3; i++) for (let s = 0; s < 2; s++) { const a = i * 3 + s; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// a blossom of five cupped petals
function blossomGeo(size = 1) {
  const pos = [], col = [], idx = [];
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2, at = (r, off, h) => pos.push(Math.cos(a + off) * r * size, h * size, Math.sin(a + off) * r * size), n = i * 5;
    at(.05, 0, 0); at(.55, .5, .16); at(.55, -.5, .16); at(.95, .22, .34); at(.95, -.22, .34);
    col.push(.62, .34, .42, 1, .92, .95, 1, .92, .95, 1.12, 1.08, 1.1, 1.12, 1.08, 1.1);
    idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 4, n + 1, n + 4, n + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// a blade of grass that bends over, dark where it leaves the ground
function bladeGeo() {
  const pos = [], col = [], idx = [], n = 4;
  for (let i = 0; i <= n; i++) { const k = i / n, w = .032 * (1 - k * k * .94), c = .32 + .95 * k; for (const s of [-1, 1]) { pos.push(s * w, k * .46 - .02 - k * k * .05, k * k * .17); col.push(c * (1 + .1 * k), c, c * .8); } if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// grass gives way to the nearest feet
const TREAD = { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, -99, 0, 0)) };
function stepTread() {
  let n = 0;
  for (const e of ents.values()) if (n < 4 && !e.dead && e.pos.distanceToSquared(camera.position) < 500) TREAD.value[n++].set(e.pos.x, e.pos.y, e.pos.z, 1);
  for (; n < 4; n++) TREAD.value[n].w = 0;
}

// ---- wizards close up. What each stuff looks like from a hand's width away: folds, seams and stitches, grain, pores, strands, dents.
// H is the height of the surface at a point, in metres. The light then falls on it as if it were really there
const STUFF = {
  cloth: `float H(vec3 p){vec2 q=p.xz/(length(p.xz)+.02);float f=texture2D(uGrain,q*.17+p.y*vec2(.05,.03),2.).r,g=texture2D(uGrain,q*.4+p.y*vec2(.16,.11)+.3,1.).r;
      float s=smoothstep(.006,0.,abs(p.z))*step(.05,abs(p.x));return f*.034+g*.02-s*.003;}`,
  leather: `float H(vec3 p){vec2 q=p.xy*vec2(1.,.8)+p.z*vec2(.7,.5);float n=texture2D(uGrain,q*1.9).r,c=1.-abs(2.*texture2D(uGrain,q*.8+.4).r-1.);return n*.004-pow(c,6.)*.0022;}`,
  skin: `float H(vec3 p){vec2 q=p.xy+p.z*vec2(.6,.8);return texture2D(uGrain,q*4.5).r*.0011+texture2D(uGrain,q*1.1,1.).r*.0035;}`,
  hair: `float H(vec3 p){float a=atan(p.x,p.z+.001);return texture2D(uGrain,vec2(abs(a)*1.3+sin(p.y*22.)*.012,p.y*.16)).r*.006;}`,
  metal: `float H(vec3 p){vec2 q=p.xy+p.z*vec2(.7,.9);return texture2D(uGrain,q*.55,2.).r*.011+texture2D(uGrain,q*vec2(3.2,.35)).r*.0012;}`
};
const STUFF_COLOUR = {
  cloth: `diffuseColor.rgb*=mix(.76,1.08,smoothstep(.018,.036,sh));
      {float s=abs(abs(vCp.z)-.0105),t=step(.42,fract(vCp.y/.021))*smoothstep(.0042,.0022,s)*step(.05,abs(vCp.x));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.7+.05,t*sk);}`,
  leather: `diffuseColor.rgb*=mix(.62,1.35,smoothstep(.0002,.0028,sh));`,
  skin: `{float b=texture2D(uGrain,vCp.xy*1.3+vCp.z).r;diffuseColor.rgb*=mix(vec3(1.05,.93,.9),vec3(.97,1.02,1.03),smoothstep(.35,.65,b));}`,
  hair: `diffuseColor.rgb*=mix(.8,1.1,smoothstep(.0018,.0042,sh));`,
  metal: `diffuseColor.rgb*=mix(.66,1.08,smoothstep(.004,.0072,sh));`
};
const stuffOf = m => m.userData.stuff || (m.map && m.map === TEX.cloth.map ? 'cloth' : m.metalness > .5 ? 'metal' : null);
function closeUp(s, stuff) {
  s.fragmentShader = s.fragmentShader
    .replace('uniform vec3 uTint;', 'uniform vec3 uTint;' + 'float sh,sk;')
    .replace('#include <map_fragment>', `#include <map_fragment>
      sk=1.-smoothstep(5.,13.,length(vViewPosition));sh=0.;vec3 cpx=dFdx(vCp),cpy=dFdy(vCp);if(sk>0.){sh=H(vCp);vec3 whole=diffuseColor.rgb;${STUFF_COLOUR[stuff]}diffuseColor.rgb=mix(whole,diffuseColor.rgb,sk);}`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);if(sk>0.){float hx=H(vCp+cpx)-sh,hy=H(vCp+cpy)-sh;vec3 r1=cross(py,normal),r2=cross(normal,px);float det=dot(px,r1);normal=normalize(abs(det)*normal-sign(det)*(hx*r1+hy*r2)*sk);}}`)
    .replace('void main() {', STUFF[stuff] + '\nvoid main() {');
}

// ---- hands with joints, half closed around whatever they hold. s: -1 or 1, the side the thumb is on
function handGeo(s) {
  const parts = [], a = v3(), b = v3(), up = v3(0, 1, 0), bone = (x0, y0, z0, x1, y1, z1, r) => { a.set(x0, y0, z0); b.set(x1, y1, z1); const L = a.distanceTo(b), g = new THREE.CapsuleGeometry(r, L, 3, 8); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, b.clone().sub(a).normalize())); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); parts.push(g.toNonIndexed()); };
  const palm = new THREE.SphereGeometry(1, 18, 14).scale(.039, .05, .021); { const p = palm.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 + y * -3)); if (p.getZ(i) > 0) p.setZ(i, p.getZ(i) * .6); } palm.computeVertexNormals(); }
  parts.push(palm.toNonIndexed());
  for (let i = 0; i < 4; i++) {
    const x = -.0285 + i * .019, L = [.9, 1.04, 1, .82][s > 0 ? 3 - i : i], r = .0098;
    let y = -.04, z = .001, t = .35;
    const step = (len, turn, rr) => { t += turn; const y1 = y - Math.cos(t) * len * L, z1 = z + Math.sin(t) * len * L; bone(x, y, z, x, y1, z1, rr); y = y1; z = z1; };
    step(.034, 0, r); step(.026, .85, r * .93); step(.018, .75, r * .85);
  }
  bone(s * -.03, .012, .006, s * -.05, -.014, .022, .0118); bone(s * -.05, -.014, .022, s * -.041, -.036, .04, .0105);
  const g = mergeGeometries(parts);
  return g;
}
// a man's face, pushed out of a ball: brow, nose, cheekbones, lips, chin. p: a point on the plain head. Returns how far to move it forward
function facePush(x, y, z) {
  if (z < .02) return 0;
  const u = Math.abs(x), f = clamp((z - .02) / .06, 0, 1);
  const nose = y < .042 && y > -.042 ? lerp(.054, .008, clamp((y + .02) / .06, 0, 1)) * Math.exp(-Math.pow(u / lerp(.0155, .0105, clamp((y + .02) / .06, 0, 1)), 2)) * THREE.MathUtils.smoothstep(y, -.04, -.024) : 0;
  return f * (nose + .009 * hill(u, y, .0165, -.026, .0085, .008) + .0095 * hill(u, y, .046, .05, .034, .011) + .008 * hill(u, y, .075, -.014, .028, .02) - .006 * hill(u, y, .046, .02, .02, .014)
    - .0045 * hill(u, y, .043, -.05, .01, .022) + .0065 * hill(u, y, 0, -.056, .026, .0055) + .0075 * hill(u, y, 0, -.0705, .022, .006) - .006 * hill(u, y, 0, -.0632, .031, .003) + .009 * hill(u, y, 0, -.106, .028, .018));
}
