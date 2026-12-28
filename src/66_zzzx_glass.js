// ============================================================ THE GLASSBLADE'S SWORD: a solid handle, and a blade that is always in pieces
// The blade is one shape cut into about a hundred small pieces. The graphics card lays every piece along a line of BLADE_PTS points,
// so stretching it into a whip or a thrust is only a matter of moving that line. At rest the line is the blade itself.
const BLADE_PTS = 17, BLADE_Y0 = .165, BLADE_Y1 = 1.4;
const bladeBow = t => -.075 * t * t;                                   // how far it curves
const bladeHalf = t => .03 * (1 - .22 * t) * (t > .93 ? Math.sqrt(Math.max(0, (1 - t) / .07)) * .85 + .15 * (1 - t) / .07 : 1);   // half its width

// Cuts an outline into cells, one round each seed. in and out: lists of [x, y]
function crackCells(outline, seeds) {
  const cells = [];
  for (const s of seeds) {
    let poly = outline;
    for (const q of seeds) {
      if (q === s || Math.abs(q[0] - s[0]) > .3 || Math.abs(q[1] - s[1]) > .3) continue;
      const mx = (s[0] + q[0]) / 2, my = (s[1] + q[1]) / 2, nx = q[0] - s[0], ny = q[1] - s[1], side = p => (p[0] - mx) * nx + (p[1] - my) * ny, out = [];
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length], da = side(a), db = side(b);
        if (da <= 0) out.push(a);
        if (da * db < 0) { const k = da / (da - db); out.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k)]); }
      }
      poly = out;
      if (poly.length < 3) break;
    }
    if (poly.length > 2) cells.push(poly);
  }
  return cells;
}
// Turns cells into solid pieces with a ground edge all round, so that each one catches the light its own way.
// thick(x, y): half the thickness there. gap: half the width of a crack. along(y): 0 to 1 up the blade
function shardSolid(cells, thick, gap, along, R) {
  const pos = [], nor = [], uv = [], mid = [], rel = [], ran = [];
  for (const poly of cells) {
    let cx = 0, cy = 0;
    for (const p of poly) { cx += p[0] / poly.length; cy += p[1] / poly.length; }
    const size = Math.min(...poly.map(p => Math.hypot(p[0] - cx, p[1] - cy))), k1 = Math.max(.35, 1 - gap / size), k2 = k1 * .72, tilt = [(R() - .5) * .5, (R() - .5) * .3], r = [R(), R(), R()], C = [cx, cy];
    const at = (p, k, z) => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k, z];
    for (const s of [1, -1]) {
      const zc = thick(cx, cy) * s, top = p => at(p, k2, thick(at(p, k2, 0)[0], at(p, k2, 0)[1]) * s), rim = p => at(p, k1, 0);
      const tri = (a, b, c, flatSide) => {
        if (s < 0) [b, c] = [c, b];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const l = Math.hypot(nx, ny, nz) || 1;
        nx /= l; ny /= l; nz /= l;
        if (flatSide) { nx += tilt[0]; ny += tilt[1]; }
        const m = Math.hypot(nx, ny, nz);
        for (const p of [a, b, c]) { pos.push(...p); nor.push(nx / m, ny / m, nz / m); uv.push(p[0] * 4, p[1] * 4); mid.push(...C, along(cy)); rel.push(p[0] - cx, p[1] - cy, p[2]); ran.push(...r); }
      };
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length];
        tri([cx, cy, zc], top(a), top(b), true);
        tri(top(a), rim(a), rim(b), false);
        tri(top(a), rim(b), top(b), false);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [n, a, k] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['aM', mid, 3], ['aL', rel, 3], ['aR', ran, 3]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
  return g;
}
const ccw = p => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a < 0 ? p.slice().reverse() : p; };
const bladeY = t => lerp(BLADE_Y0, BLADE_Y1, t);
// small sharp pieces, smaller toward the tip
const bladeShards = () => lkGeo('gbShards', () => {
  const R = seeded(77), seeds = [];
  for (let t = .008; t < .995;) {
    const step = lerp(.0215, .0115, t), n = R() < .72 ? 2 : R() < .5 ? 1 : 3;
    for (let i = 0; i < n; i++) { const v = n === 1 ? (R() - .5) * .9 : (i + .5) / n * 2 - 1 + (R() - .5) * .55; const q = clamp(t + (R() - .5) * step * 1.3, .004, .996); seeds.push([v * bladeHalf(q) * .9, bladeY(q)]); }
    t += step;
  }
  const L = [], N = 60;
  for (let i = 0; i <= N; i++) L.push([-bladeHalf(i / N), bladeY(i / N)]);
  for (let i = N; i >= 0; i--) L.push([bladeHalf(i / N), bladeY(i / N)]);
  // convex pieces only come out right from strips, so the outline is cut round each seed inside its own slice of the blade
  const cells = crackCells(ccw([[-.034, BLADE_Y0], [.034, BLADE_Y0], [.034, BLADE_Y1 + .001], [-.034, BLADE_Y1 + .001]]), seeds).map(p => p.map(([x, y]) => { const h = bladeHalf(clamp((y - BLADE_Y0) / (BLADE_Y1 - BLADE_Y0), 0, 1)); return [clamp(x, -h, h), y]; }));
  const along = y => clamp((y - BLADE_Y0) / (BLADE_Y1 - BLADE_Y0), 0, 1);
  // a back and an edge: thick on one side, nothing on the other
  return shardSolid(cells.filter(p => p.length > 2), (x, y) => { const h = Math.max(.004, bladeHalf(along(y))); return lerp(.0085, .0012, clamp(x / h * .5 + .5, 0, 1)); }, .0013, along, R);
});
// what shows between the pieces: a dark strip at rest, a thread of light when the blade is stretched
const bladeCore = () => lkGeo('gbCore', () => {
  const pos = [], nor = [], uv = [], mid = [], ix = [], n = 48;
  for (let i = 0; i <= n; i++) { const t = i / n, h = bladeHalf(t); for (const s of [-1, 1]) { pos.push(s * h, bladeY(t), 0); nor.push(0, 0, 1); uv.push(s * .5 + .5, t); mid.push(s, h * .93, t); } if (i) { const a = i * 2; ix.push(a - 2, a - 1, a + 1, a - 2, a + 1, a); } }
  const g = new THREE.BufferGeometry();
  for (const [k, a, m] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['aM', mid, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, m));
  g.setIndex(ix);
  return g;
});
const LINE_GLSL = `uniform vec3 gP[${BLADE_PTS}];uniform vec3 gN;uniform float gE,gBig,gWide,gGone,gT;
  vec3 gAt(float t){float x=clamp(t,0.,1.)*${BLADE_PTS - 1}.;int i=int(min(floor(x),${BLADE_PTS - 2}.));return mix(gP[i],gP[i+1],x-float(i));}
  vec3 gTan(float t){vec3 d=gAt(t+.035)-gAt(t-.035);return d/max(length(d),1e-5);}`;
// lays a material's mesh along the line. thread: this is the strip between the pieces
function alongLine(m, U, thread) {
  const before = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.onBeforeCompile = s => {
    before(s);
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 aM;${thread ? '' : 'attribute vec3 aL,aR;varying vec3 vHue;'}varying float vTh;\n` + LINE_GLSL + (thread ? '' : `
      mat3 gTurn(vec3 r,float a){vec3 k=normalize(r-.5+vec3(.001));float c=cos(a),s=sin(a),o=1.-c;return mat3(c+k.x*k.x*o,k.x*k.y*o+k.z*s,k.x*k.z*o-k.y*s,k.x*k.y*o-k.z*s,c+k.y*k.y*o,k.y*k.z*o+k.x*s,k.x*k.z*o+k.y*s,k.y*k.z*o-k.x*s,c+k.z*k.z*o);}`));
    if (thread) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      {vTh=aM.z;vec3 T1=gTan(aM.z),W=normalize(cross(T1,gN)),P0=gAt(aM.z);
       vec3 eye=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;vec3 B=cross(T1,eye-P0);B/=max(length(B),1e-5);
       float e=smoothstep(.0,.25,gE);transformed=P0+(e<.5?W:B)*aM.x*mix(aM.y*gWide,mix(.011,.004,aM.z)*(1.+gWide*.1),e)*(1.-gGone);}`);
    else s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      vec3 gT1=gTan(aM.z),gW=normalize(cross(gT1,gN)),gB=cross(gW,gT1);
      mat3 gR=gTurn(aR,gE*(1.2+aR.z*2.6)*sin(gT*(5.+aR.x*6.)+aR.y*6.28)),gF=mat3(gW,gT1,gB);
      objectNormal=gF*(gR*objectNormal);`).replace('#include <begin_vertex>', `#include <begin_vertex>
      {vTh=aM.z;vHue=aR;float idle=(1.-gE)*.0009;
       vec3 P0=gAt(aM.z+gE*(aR.x-.5)*.03);
       float sm=mix(1.,.34+.8*aM.z,gE);vec3 L=gR*aL*gBig*sm*(1.-gGone)*(1.+gE*(aR.y-.4)*.5);
       vec3 off=(gW*(aM.x*gWide+gE*(aR.x-.5)*.16)+gB*gE*(aR.y-.5)*.16)*sm;
       off+=(vec3(sin(gT*1.7+aR.x*40.),sin(gT*1.3+aR.y*40.),sin(gT*2.1+aR.z*40.)))*idle*gBig;
       transformed=P0+off+gF*L;}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float gE,gFlash,gStain;varying float vTh;${thread ? '' : 'varying vec3 vHue;\nvec3 gHue(float h){return h<.22?vec3(.72,.03,.07):h<.42?vec3(.05,.2,.8):h<.6?vec3(.95,.5,.05):h<.76?vec3(.04,.5,.25):h<.9?vec3(.4,.08,.65):vec3(.95,.88,.7);}'}`);
    if (thread) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance=mix(vec3(0.),vec3(.75,.95,1.1)*2.2,smoothstep(.05,.3,gE))+vec3(1.,1.05,1.1)*gFlash*6.+vec3(.02)*gStain;`);
    else s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb*=.78+.4*vHue.z;vec3 gCol=gHue(vHue.x);diffuseColor.rgb=mix(diffuseColor.rgb,gCol*.6,gStain);`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {float fr=pow(1.-saturate(abs(dot(normal,normalize(vViewPosition)))),2.5);
       totalEmissiveRadiance+=vec3(.55,.72,.82)*(fr*.5+gE*.16)+vec3(.9,1.,1.05)*gFlash*(.55+fr)+gCol*gStain*(.5+fr*.7);}`);
  };
  m.customProgramCacheKey = () => key() + (thread ? 'gbThread' : 'gbShard');
  return m;
}
// a, b: how the glass itself is coloured. hilt: the handle's metal
const GLASSES = [
  { glass: '#c9d0d3', hilt: '#0d0e11', trim: '#23262b' },
  { glass: '#eef6fa', hilt: '#dfe5ea', trim: '#8fa4b2' },
  { glass: '#2a2b33', hilt: '#15131a', trim: '#6d5c86' },
  { glass: '#8fd0c2', hilt: '#2b3a3a', trim: '#b9a068' },
  { glass: '#e0a95a', hilt: '#3a2413', trim: '#c89440' },
  { glass: '#e3a9b8', hilt: '#32161f', trim: '#c9a0a0' }
].map(L => B => {
  // the handle has no team-coloured edge light, which would turn anything this thin and dark pale
  const metal = (c, rough, met) => lkMat('gbHilt' + c, () => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: met, envMapIntensity: .55 }));
  const hilt = metal(L.hilt, .5, .1), trim = metal(L.trim, .4, .5);
  // a slim handle with a woven grip, a small guard and a carved cap
  B.add(new RoundedBoxGeometry(.036, .27, .029, 3, .012), hilt, 0, -.005, 0);
  for (let i = 0; i < 9; i++) for (const f of [-1, 1]) B.add(new RoundedBoxGeometry(.03, .0055, .003, 1, .0014), trim, 0, -.108 + i * .026, f * .0148).rotation.z = i % 2 ? .62 : -.62;
  B.add(new RoundedBoxGeometry(.108, .017, .062, 3, .008), hilt, 0, .14, 0);
  B.add(new RoundedBoxGeometry(.05, .02, .034, 2, .006), trim, 0, .156, 0);
  B.add(new RoundedBoxGeometry(.041, .034, .034, 3, .01), trim, 0, -.15, 0);
  const U = { gP: { value: Array.from({ length: BLADE_PTS }, () => v3()) }, gN: { value: v3(0, 0, 1) }, gE: { value: 0 }, gBig: { value: 1 }, gWide: { value: 1 }, gGone: { value: 0 }, gT: { value: 0 }, gFlash: { value: 0 }, gStain: { value: 0 } };
  const J = B.joint(B.staff), glassy = alongLine(B.plain(L.glass, { roughness: .13, metalness: .3, envMapIntensity: 1.7 }), U, false), core = alongLine(B.plain('#08090b', { roughness: .9, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0 }), U, true);
  const a = B.add(bladeShards(), glassy, 0, 0, 0, J), b = B.add(bladeCore(), core, 0, 0, 0, J);
  a.frustumCulled = b.frustumCulled = false;
  b.castShadow = b.receiveShadow = false;
  const rest = (t, q) => q.set(bladeBow(t), bladeY(t), 0);
  J.userData.blade = B.staff.userData.blade = U;
  return () => {
    const S = B.staff.userData, q = S.gl;
    U.gT.value = T;
    // nobody laid it out this frame, so it is only being held
    if (!q) { for (let i = 0; i < BLADE_PTS; i++) rest(i / (BLADE_PTS - 1), U.gP.value[i]); U.gN.value.set(0, 0, 1); U.gE.value = U.gStain.value = U.gGone.value = 0; U.gBig.value = U.gWide.value = 1; }
    else { U.gE.value = q.e; U.gBig.value = q.big; U.gWide.value = q.wide; U.gStain.value = q.stain; U.gGone.value = q.gone; }
    U.gFlash.value = S.flash || 0;
    S.gl = null;
  };
});
CARRIED.glass = GLASSES;

// ============================================================ HOW HE MOVES. A.gl holds what the blow under way needs: L how far it reaches, W how wide, to: the spot the blade is stuck in
const _gX = v3(), _gY = v3(), _gZ = v3(), _gM = new THREE.Matrix4(), _gQ = new THREE.Quaternion(), _gV = v3(), _gI = new THREE.Quaternion();
// Everything about one moment of a blow, the same for both views. aim: where he looks. O: the point the far end is measured from. Returns the way the hilt points, and lays the blade.
// e: 0 whole, 1 at full stretch. dir(t): which way each part of the blade is swung
const spinAt = k => 1.4 - smooth01(k, .02, .78) * 12.6;
const GL_PLANE = [.2, -.2];
// turning: the whole body spins with a Shardstorm, so the blade only has to trail behind it
function glassMove(A, c, aim, turning) {
  const k = c.k, G = A.gl || {}, up = v3(0, aim.z, -aim.y).normalize(), left = v3(1, 0, 0), M = { e: 0, L: G.L || 6, gone: 0, big: 1, wide: 1, stain: 0, dir: null, N: null, on: 0 };
  // a swing in a plane tilted by roll. at(t): the angle of each part, which trails toward the tip like a whip
  const swing = (roll, at) => { const s = left.clone().multiplyScalar(Math.cos(roll)).addScaledVector(up, Math.sin(roll)); M.N = v3().crossVectors(aim, s).normalize(); M.dir = (t, q) => { const a = at(t); return q.copy(aim).multiplyScalar(Math.cos(a)).addScaledVector(s, Math.sin(a)); }; };
  if (c.n === 'gswipe') {
    const d = c.i % 2 ? -1 : 1, W = (G.W || 1.1) * 1.08, wide = W > 1.4 ? .7 : 1;
    M.e = smooth01(k, .03, .24) * (1 - smooth01(k, .58, .96));
    swing(GL_PLANE[c.i % 2] * wide, t => { const s = smooth01(k - .13 * t, .02, .5); return d * lerp(W, -W * .85, s); });
    M.on = inOut(k, .06, .8);
  } else if (c.n === 'gthrust' || c.n === 'gpull') {
    M.e = smooth01(k, .02, .17) * (1 - smooth01(k, c.n === 'gpull' ? .4 : .45, .9));
    const wob = (1 - smooth01(k, .1, .4)) * .1 + smooth01(k, .45, .8) * .16;
    swing(1.2, t => Math.sin(t * 7 - T * 26) * wob * t * (1 - t) * 1.6);
    M.fan = G.fan || 0;
    M.on = inOut(k, .05, .75);
  } else if (c.n === 'ghook') {
    M.e = smooth01(k, 0, .06) * (1 - smooth01(k, .94, 1));
    swing(1.2, () => 0);
    M.on = inOut(k, .04, .9);
  } else if (c.n === 'gwhole') {
    const s = smooth01(k, .1, .42);
    swing(-1.0, () => lerp(-1.6, 1.3, s));
    M.big = M.wide = 1 + .75 * inOut(k, .1, .55);
    M.L = (BLADE_Y1 - BLADE_Y0) * (1 + .75 * inOut(k, .1, .55));
    M.on = inOut(k, .07, .7);
  } else if (c.n === 'gspin') {
    M.e = smooth01(k, .02, .16) * (1 - smooth01(k, .66, .97));
    swing(.05, t => spinAt(k - .06 * t) - (turning ? spinAt(k) : 0));
    M.on = inOut(k, .06, .85);
  } else if (c.n === 'grise') {
    M.e = smooth01(k, .02, .2) * (1 - smooth01(k, .55, .95));
    swing(1.57, t => lerp(-1.0, 1.25, smooth01(k - .16 * t, .04, .5)));
    M.on = inOut(k, .06, .75);
  } else if (c.n === 'gstill') {
    M.on = inOut(k, .08, .9);
    swing(0, () => 1.45);
  } else if (c.n === 'gback') {      // drawn back while the key is held, before a thrust
    M.on = Math.min(1, k * 14);
    swing(.35, () => -.12);
  } else if (c.n === 'gopen') {      // the pieces have left the handle
    M.gone = 1 - smooth01(k, .93, 1);
    M.on = inOut(k, .06, .95);
    swing(1.57, () => .5);
  } else if (c.n === 'gchurch') {    // the great stained glass blade: three sweeps and a thrust. See SWINGS in 86_zzz_xglass.js
    const s = k * G.D, grow = smooth01(s, .05, .5) * (1 - smooth01(s, G.D - .3, G.D)), n = SWINGS.findIndex(q => s < q + .3), i = n < 0 ? 3 : n, at = SWINGS[i], q = smooth01(s, at - .3, at + .2);
    if (i < 3) swing([.16, -.16, .5][i], () => (i % 2 ? -1 : 1) * lerp(1.7, -1.6, q));
    else swing(.4, () => lerp(-1.6, 0, smooth01(s, at - .34, at - .1)));
    M.jab = i === 3 ? smooth01(s, at - .06, at + .05) : 0;
    M.stain = grow;
    M.big = lerp(1, 8.4, grow);
    M.wide = lerp(1, 11, grow);
    M.L = lerp(BLADE_Y1 - BLADE_Y0, 8.6, grow);
    M.on = Math.min(1, k * 20) * (1 - smooth01(k, .93, 1));
  } else return null;
  return M;
}
// Lays the blade out. D: the way the hilt points, N: across the flat of it, hand: where the hand is, O: the point the far end is measured from, back: undoes the turns of the arm above the sword, near: seen from behind his own eyes, where the pieces can be smaller
const _pA = v3(), _pB = v3(), _pC = v3();
function layBlade(staff, M, D, hand, O, back, far, near) {
  const U = staff.userData.blade, y = _gY.copy(D).normalize(), n = _gZ.copy(M && M.N ? M.N : _gV.set(0, 0, 1));
  if (Math.abs(n.dot(y)) > .95) n.set(1, 0, 0);
  n.addScaledVector(y, -n.dot(y)).normalize();
  if (M && M.stain) n.applyAxisAngle(y, .95 * M.stain);   // a level swing would only show its edge, so the great blade is turned to show the glass
  const x = _gX.crossVectors(y, n);
  _gQ.setFromRotationMatrix(_gM.makeBasis(x, y, n));
  staff.quaternion.copy(back).multiply(_gQ);
  if (!U) return;
  const G = staff.userData.gl = { e: 0, big: 1, wide: 1, stain: 0, gone: 0 }, P0 = U.gP.value;
  U.gN.value.set(0, 0, 1);
  if (!M || !M.on) { for (let i = 0; i < BLADE_PTS; i++) { const t = i / (BLADE_PTS - 1); P0[i].set(bladeBow(t), bladeY(t), 0); } return; }
  const inv = _gI.copy(_gQ).invert();
  Object.assign(G, { e: M.e, big: M.big * (1 + M.e * (near ? 3.3 : 4.8)), wide: M.wide * (1 + M.e * (M.fan ? 5 : near ? 1.9 : 2.8)), stain: M.stain, gone: M.gone });
  const whole = M.L > 2 && !M.stain ? BLADE_Y1 - BLADE_Y0 : M.L;   // how long it is while it is whole
  for (let i = 0; i < BLADE_PTS; i++) {
    const t = i / (BLADE_PTS - 1), h = bladeY(0);
    // whole: straight out of the guard, with its curve
    _pA.set(bladeBow(t) * M.wide, h + t * whole, 0);
    if (M.e > .001) {
      // stretched: out of the guard first, then along the swing
      const r = t * lerp(whole, M.L, M.e), s = smooth01(t, 0, .3);
      if (far) _pB.copy(far).multiplyScalar(t).addScaledVector(D, h * (1 - t));
      else { M.dir(t, _pC); _pB.copy(O).sub(hand).multiplyScalar(s).addScaledVector(_pC, h + r); }
      _pB.applyQuaternion(inv);
      _pA.lerp(_pB, Math.min(1, M.e * 3));
    }
    P0[i].copy(_pA);
  }
}
const _gA = v3(), _gD = v3(), _gH = v3(), _gO = v3(), _gF = v3();
STANCE.glass = (M, p, w, m) => {
  const { A, chest, head, body, legs, fit, staff } = M, c = act(A), k = c.k, y = body.position.y, run = Math.min(1, m), aim = _gA.set(0, Math.sin(p), Math.cos(p)), G = glassMove(A, c, aim, true);
  // at rest: low guard, the hilt by the right hip and the blade up and across in front of him. At a run it trails behind
  let R = [-.3, 1.0 + y - w * .03 * run, .3 + w * .05 * run - run * .16], D = [lerp(.3, -.18, run), lerp(1, .5, run), lerp(.5, -.75, run)], L = [.34, 1.0 + y, .12 - w * .14 * run], cy = -.12, cx = .06, crouch = .12;
  if (G) {
    const v = G.on;
    G.dir(0, _gD);
    if (G.jab !== undefined && c.n === 'gchurch') { R = blend3(R, [_gD.x * .34 - .04, 1.24 + y + _gD.y * .1, .2 + _gD.z * .22 + G.jab * .24], v); L = blend3(L, [R[0] + .08, R[1] - .07, R[2] - .05], v); }
    else if (c.n === 'gthrust' || c.n === 'gpull' || c.n === 'ghook') R = blend3(R, [-.12, 1.3 + y + p * .2, .2 + G.e * .48], v);
    else if (c.n === 'gback') R = blend3(R, [-.4, 1.28 + y, -.12], v);
    else if (c.n === 'gstill') { R = blend3(R, [-.16, 1.34 + y, .46], v); L = blend3(L, [.3, 1.38 + y, .42], v); }
    else if (c.n === 'gopen') { R = blend3(R, [-.3, 1.75 + y, .3], v); L = blend3(L, [.42, 1.3 + y, .2], v); }
    else R = blend3(R, [_gD.x * .5 - .08, 1.26 + y + _gD.y * .46, .16 + _gD.z * .42], v);
    D = blend3(D, [_gD.x, _gD.y, _gD.z], v);
    const turn = clamp(Math.atan2(_gD.x, Math.max(.2, _gD.z)), -1.2, 1.2);
    cy = lerp(cy, c.n === 'gthrust' || c.n === 'gpull' ? lerp(-.5, .65, G.e) : c.n === 'gback' ? -.75 : turn * .6, v);
    cx = lerp(cx, c.n === 'gwhole' ? lerp(-.2, .4, smooth01(k, .1, .4)) : c.n === 'grise' ? lerp(.45, -.2, smooth01(k, .1, .5)) : .14, v);
    crouch = lerp(crouch, c.n === 'gback' || c.n === 'gwhole' ? .5 : c.n === 'gspin' || c.n === 'gchurch' ? .4 : .25, v);
  }
  if (c.n === 'gspin') M.body.rotation.y = spinAt(k) * inOut(k, .06, .8);
  else if (A.gspun) M.body.rotation.y = 0;
  A.gspun = c.n === 'gspin';
  body.position.y -= crouch * .2;
  chest.rotation.y = cy;
  head.rotation.y = -cy * .85;
  chest.rotation.x += cx;
  legsBend(legs, fit, crouch);
  const spin = M.body.rotation.y;
  if (spin) { M.body.rotation.y = 0; }
  placeHands(M, R, L, D);
  _gI.copy(M.body.quaternion).multiply(chest.quaternion).multiply(M.arms[0].A.quaternion).multiply(M.arms[0].E.quaternion).invert();
  const back = A.gBack || (A.gBack = new THREE.Quaternion());
  back.copy(_gI);
  staff.userData.flash = snapFlash(A);
  _gH.set(...R);
  const to = c.n === 'ghook' && A.gl && A.gl.to ? _gF.copy(A.gl.to).sub(M.body.parent.position).applyAxisAngle(UPV0, -M.body.parent.rotation.y).sub(_gH) : null;
  layBlade(staff, G, _gD.set(...D), _gH, _gO.set(0, 1.2, .1), back, to);
  if (spin) M.body.rotation.y = spin;
};
FP_STANCE.glass = (m, A, wide, bx, by) => {
  const c = act(A), k = c.k, G = glassMove(A, c, _gA.set(0, 0, 1)), staff = m.staff, slip = A.slipU > T;
  let R = [-.33 * wide + bx, -.4 + by, .6], D = [.34, .92, .52], L = [.38 * wide + bx, -.62 + by, .5], push = 0;
  if (G) {
    const v = G.on;
    G.dir(0, _gD);
    if (c.n === 'gchurch') { R = blend3(R, [_gD.x * .3 * wide, -.36 + _gD.y * .1, .58 + G.jab * .2], v); L = blend3(L, [R[0] + .09, R[1] - .09, R[2] - .06], v); push = .1 * v; }
    else if (c.n === 'gthrust' || c.n === 'gpull' || c.n === 'ghook') { R = blend3(R, [-.17 * wide, -.25, .54 + G.e * .3], v); push = G.e * .24; }
    else if (c.n === 'gback') { R = blend3(R, [-.36 * wide, -.27, .42], v); }
    else if (c.n === 'gstill') { R = blend3(R, [-.2 * wide, -.17, .62], v); }
    else if (c.n === 'gopen') { R = blend3(R, [-.26 * wide, -.1, .66], v); L = blend3(L, [.3 * wide, -.28, .62], v); }
    else R = blend3(R, [(_gD.x * .36 - .06) * wide, -.27 + _gD.y * .22, .56 + Math.max(0, _gD.z) * .16], v);
    D = blend3(D, [_gD.x, _gD.y + (G.e > .05 || G.stain ? .06 : 0), _gD.z], v);
  }
  fpReach(m.arms[0], -1, -.38 * wide, -.6, .06 + push, ...R);
  fpReach(m.arms[1], 1, .38 * wide, -.62, .04 + push * .5, ...L);
  _gI.copy(m.arms[0].A.quaternion).multiply(m.arms[0].E.quaternion).invert();
  const back = A.gBackV || (A.gBackV = new THREE.Quaternion());
  back.copy(_gI);
  staff.position.set(0, -.05, .01);
  _gH.set(...R);
  const to = c.n === 'ghook' && A.gl && A.gl.to ? _gF.copy(A.gl.to).sub(camera.position).applyQuaternion(_gQ.copy(camera.quaternion).multiply(FP_TURN).invert()).sub(_gH) : null;
  layBlade(staff, G, _gD.set(...D), _gH, _gO.set(0, -.2, .1), back, to, true);
  staff.userData.flash = snapFlash(A);
  for (const a of m.arms) a.A.scale.setScalar(slip ? .001 : 1);
};
// how brightly the cracks shine: a flash as the pieces lock together, then a glow for as long as the blade stays whole
const snapFlash = A => { const s = T - (A.snapT ?? -9); return s < 0 || s > SNAP_FOR ? 0 : Math.max(1 - s * 9, .38); };

// ---- loose pieces for everything his spells throw about. Clear glass with the same broken look
const looseGlass = () => lkMat('gbLoose', () => new THREE.MeshStandardMaterial({ color: '#d5e0e5', roughness: .1, metalness: .3, envMapIntensity: 1.7, emissive: '#5f7f90', emissiveIntensity: .35, flatShading: true, side: THREE.DoubleSide }));
const looseShard = () => lkGeo('gbLooseG', () => { const g = new THREE.BufferGeometry(), a = [[-.05, -.02], [.035, -.055], [.06, .02], [-.012, .1]], z = .008, v = []; for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const p = a[i], q = a[(i + 1) % 4]; if (s > 0) v.push(.005, .008, z, ...p, 0, ...q, 0); else v.push(.005, .008, -z, ...q, 0, ...p, 0); } g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; });
// a cracked pane about a metre high, facing +z
const paneShape = () => lkGeo('gbPaneG', () => {
  const R = seeded(12), seeds = [], O = ccw([[-.34, -.42], [.3, -.5], [.4, .1], [.2, .52], [-.3, .4]]);
  for (let i = 0; i < 26; i++) seeds.push([(R() - .5) * .8, (R() - .5) * 1.0]);
  const g = shardSolid(crackCells(O, seeds), () => .012, .0055, () => 0, R);
  for (const n of ['aM', 'aL', 'aR']) g.deleteAttribute(n);
  return g;
});
