// ============================================================ THE SWARMCALLER'S CREATURES
// Every swarm is one mesh, however many are in it. The graphics card flaps the wings. Where each creature goes is worked out here, on
// every player's own machine, and only for looks: who gets bitten depends on the nest and its radius

// ---- shapes. A piece has a colour, and fl: how far each point moves when the wings beat
function swPiece(g, col, flap = 0) {
  const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, C = new Float32Array(n * 3), F = new Float32Array(n * 3), c = Array.isArray(col) ? col : colLin(col), p = q.attributes.position;
  for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k);
  for (let i = 0; i < n; i++) { C.set(c, i * 3); F[i * 3] = flap ? Math.max(0, Math.abs(p.getX(i)) - .03) * flap : 0; }
  q.setAttribute('color', new THREE.BufferAttribute(C, 3));
  q.setAttribute('mv', new THREE.BufferAttribute(F, 3));
  return q;
}
const swEgg = (x, y, z, w = 9, h = 7) => new THREE.SphereGeometry(1, w, h).scale(x, y, z);
const swTri = pts => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts.flat()), 3)); g.computeVertexNormals(); return g; };
const swBoth = f => [f(-1), f(1)];
// a flat wing from its outline, as a fan from the first point
const swWing = (s, pts) => { const L = []; for (let i = 1; i < pts.length - 1; i++) L.push(pts[0], pts[i], pts[i + 1]); return swTri(L.map(([x, y, z]) => [x * s, y, z])); };
const swLeg = (a, b, w = .008) => { const p = v3(...a), q = v3(...b), d = q.clone().sub(p), l = d.length(); return new THREE.CylinderGeometry(w * .6, w, l, 4).translate(0, l / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize())).translate(p.x, p.y, p.z); };
const RED_EYE = [5, .5, .2], AMBER_EYE = [5, 2.6, .4];

// All of them face +z. beat: how fast the wings go. glow: how much of their own colour shows in the dark
const BUGS = {
  rat: { glow: .16, make: () => [
    swPiece(swEgg(.085, .08, .16).translate(0, .09, -.02), '#5f493d'), swPiece(swEgg(.055, .055, .085).translate(0, .1, .16), '#775d4e'), swPiece(new THREE.ConeGeometry(.03, .08, 7).rotateX(Math.PI / 2).translate(0, .088, .25), '#8a6a62'),
    ...swBoth(s => swPiece(new THREE.CircleGeometry(.04, 9).rotateY(s * .5).translate(s * .045, .155, .12), '#b48a80')), ...swBoth(s => swPiece(new THREE.CircleGeometry(.04, 9).rotateY(Math.PI + s * .5).translate(s * .045, .155, .119), '#5a463e')),
    ...swBoth(s => swPiece(swEgg(.011, .011, .011, 5, 4).translate(s * .036, .122, .222), RED_EYE)), swPiece(curveTube([[0, .07, -.16], [.03, .04, -.26], [-.03, .03, -.36], [.02, .05, -.46]], .016, .003, 10, 5), '#a9807a'),
    ...[[-1, .1], [1, .1], [-1, -.1], [1, -.1]].map(([s, z]) => swPiece(swLeg([s * .05, .07, z], [s * .085, 0, z + .03], .013), '#8a6a62'))] },
  bee: { beat: 47, glow: .5, make: () => [
    swPiece(swEgg(.045, .045, .045).translate(0, 0, .05), '#5a3d08'), ...[0, 1, 2, 3].map(i => swPiece(swEgg([.05, .058, .05, .03][i], [.05, .058, .05, .03][i], .026).translate(0, -.006 * i, -.01 - i * .033), i % 2 ? '#120c04' : '#ffb70a')),
    swPiece(new THREE.ConeGeometry(.01, .04, 5).rotateX(-Math.PI / 2).translate(0, -.02, -.155), '#120c04'), swPiece(swEgg(.032, .032, .026).translate(0, 0, .1), '#1a1206'),
    ...swBoth(s => swPiece(swWing(s, [[.02, .04, .03], [.12, .05, .05], [.17, .05, .0], [.13, .05, -.05], [.05, .045, -.03]]), '#dfe9f2', 1))] },
  crow: { beat: 9, glow: .16, gloss: .42, make: () => [
    swPiece(swEgg(.075, .075, .17).translate(0, 0, -.01), '#14141d'), swPiece(swEgg(.055, .055, .065).translate(0, .045, .17), '#191924'), swPiece(new THREE.ConeGeometry(.024, .1, 6).rotateX(Math.PI / 2).translate(0, .038, .265), '#3a3a42'),
    ...swBoth(s => swPiece(swEgg(.011, .011, .011, 5, 4).translate(s * .046, .06, .2), RED_EYE)), swPiece(swWing(1, [[0, .01, -.12], [.07, .005, -.36], [0, 0, -.39], [-.07, .005, -.36]]), '#101018'),
    ...swBoth(s => swPiece(swWing(s, [[.04, .02, .06], [.2, .03, .12], [.4, .03, .09], [.52, .02, -.02], [.46, .02, -.1], [.38, .02, -.07], [.32, .02, -.15], [.24, .02, -.11], [.17, .02, -.18], [.05, .01, -.12]]), '#1b1b28', 1))] },
  perch: { glow: .16, gloss: .42, make: () => [   // a crow sitting still, wings shut
    swPiece(swEgg(.08, .1, .15).rotateX(-.5).translate(0, .15, -.01), '#0b0b11'), swPiece(swEgg(.055, .055, .062).translate(0, .29, .07), '#101018'), swPiece(new THREE.ConeGeometry(.024, .1, 6).rotateX(Math.PI / 2 + .1).translate(0, .28, .165), '#3a3a42'),
    ...swBoth(s => swPiece(swEgg(.012, .012, .012, 5, 4).translate(s * .046, .305, .1), RED_EYE)), ...swBoth(s => swPiece(swEgg(.022, .085, .17).rotateX(-.62).translate(s * .075, .14, -.05), '#0e0e15')),
    swPiece(new THREE.BoxGeometry(.09, .018, .2).rotateX(.75).translate(0, .02, -.17), '#101018'), ...swBoth(s => swPiece(swLeg([s * .03, .07, 0], [s * .035, 0, .02], .01), '#3a3a42'))] },
  locust: { beat: 52, glow: .3, make: () => [
    swPiece(swEgg(.03, .035, .13).translate(0, 0, -.03), '#8a7a24'), swPiece(swEgg(.038, .042, .045).translate(0, .005, .11), '#a3942e'), ...swBoth(s => swPiece(swEgg(.014, .016, .014, 5, 4).translate(s * .032, .02, .13), '#3a1408')),
    ...swBoth(s => swPiece(swLeg([s * .035, 0, 0], [s * .07, .08, -.09], .012), '#b0a036')), ...swBoth(s => swPiece(swLeg([s * .07, .08, -.09], [s * .075, -.05, -.15], .007), '#7a5a1c')),
    ...swBoth(s => swPiece(swWing(s, [[.02, .035, .06], [.16, .045, .05], [.22, .045, -.02], [.17, .04, -.1], [.05, .035, -.06]]), '#d8cf94', 1))] },
  spider: { glow: .14, make: () => [
    swPiece(swEgg(.08, .07, .1).translate(0, .09, -.08), '#241a22'), swPiece(swEgg(.045, .04, .05).translate(0, .08, .05), '#33242e'), swPiece(swEgg(.03, .012, .045).translate(0, .155, -.09), [1.6, .12, .06]), ...swBoth(s => swPiece(swEgg(.009, .009, .009, 5, 4).translate(s * .018, .1, .092), RED_EYE)),
    ...[-1, 1].flatMap(s => [.7, .25, -.25, -.75].flatMap(a => { const x = Math.cos(a) * s, z = Math.sin(a), k = [x * .14, .19, .02 + z * .14]; return [swPiece(swLeg([s * .03, .08, .03], k, .009), '#33242e'), swPiece(swLeg(k, [x * .24, 0, .02 + z * .25], .007), '#1c1419')]; }))] },
  fly: { beat: 40, glow: 1, make: () => [swPiece(swEgg(.018, .018, .035, 6, 5), '#1a1408'), swPiece(swEgg(.026, .026, .03, 6, 5).translate(0, -.004, -.045), [4.6, 4.2, .9]), ...swBoth(s => swPiece(swWing(s, [[.01, .015, .02], [.07, .02, .02], [.08, .02, -.03], [.02, .015, -.02]]), '#7a7450', 1))] },
  moth: { beat: 13, glow: .45, make: () => [
    swPiece(swEgg(.025, .025, .075), '#8d7f6c'), swPiece(swEgg(.022, .022, .022, 6, 5).translate(0, .005, .08), '#b7a88f'),
    ...swBoth(s => swPiece(swWing(s, [[.01, .015, .05], [.13, .02, .13], [.24, .02, .09], [.2, .02, 0], [.05, .015, -.02]]), '#d9ccb2', 1)), ...swBoth(s => swPiece(swWing(s, [[.01, .012, .01], [.17, .018, -.01], [.17, .018, -.1], [.08, .015, -.14]]), '#b09c7d', 1)), ...swBoth(s => swPiece(new THREE.CircleGeometry(.026, 8).rotateX(-Math.PI / 2).translate(s * .15, .026, .06), '#5a3f2c', 1))] },
  beetle: { glow: .3, gloss: .22, make: () => [
    ...swBoth(s => swPiece(swEgg(.065, .07, .12).translate(s * .02, .05, -.03), s > 0 ? '#2a6b46' : '#2f7a50')), swPiece(swEgg(.05, .045, .045).translate(0, .045, .1), '#16301f'), swPiece(new THREE.ConeGeometry(.014, .11, 6).rotateX(.9).translate(0, .1, .16), '#0f2016'),
    ...[-1, 1].flatMap(s => [.07, 0, -.08].map(z => swPiece(swLeg([s * .05, .04, z], [s * .12, 0, z + .02], .01), '#101a14')))] },
  leech: { glow: .3, gloss: .2, make: () => [swPiece(curveTube([[0, 0, -.14], [0, .02, -.05], [0, .07, .04], [0, .15, .08], [0, .2, .16]], .03, .02, 12, 7), '#3a0f1c'), swPiece(new THREE.TorusGeometry(.02, .009, 5, 9).translate(0, .2, .165), [2.6, .3, .35])] }
};
const swClock = { value: 0 };
// fine: the full model from 66_zzzuz_swarmfine.js
const bugGeo = (k, fine = true) => fine && Q > 0 ? lkGeo('swF' + k, () => mergeGeometries(FINE[k]())) : lkGeo('swG' + k, () => mergeGeometries(BUGS[k].make()));
const bugMat = k => lkMat('swM' + k, () => {
  const { beat = 0, glow = .2 } = BUGS[k], m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: BUGS[k].gloss ?? .6, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    s.uniforms.swT = swClock;
    s.vertexShader = 'attribute vec3 mv;uniform float swT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float swI=0.;
      #ifdef USE_INSTANCING
        swI=float(gl_InstanceID);
      #endif
      transformed.y+=mv.x*(.15+sin(swT*${beat.toFixed(1)}*(.85+.3*fract(swI*.37))+swI*2.4))*.95;
      transformed.z+=abs(mv.y)*sin(swT*21.+swI*2.4+(mv.y<0.?3.1416:0.));
      transformed.y+=abs(mv.y)*.5*max(0.,cos(swT*21.+swI*2.4+(mv.y<0.?3.1416:0.)));
      transformed.x+=mv.z*sin(swT*5.+swI*1.7+position.z*14.);`);
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor.rgb*${glow.toFixed(2)};`);
  };
  m.customProgramCacheKey = () => 'swarm' + k;
  return m;
});
function bugMesh(k, n, shadow = false, fine = true) {
  const o = new THREE.InstancedMesh(bugGeo(k, fine), bugMat(k), n);
  o.frustumCulled = false;
  o.castShadow = shadow;
  return o;
}
const FINE_WITHIN = 17;   // metres from the camera. Further off, swarms are drawn with the simple models
const swMany = n => Math.max(3, Math.round(n * [.45, .7, 1, 1][Q]));

// ---- a herd: creatures that keep running about inside a shape, and stream after it when it moves
// way: how they move. floor: over the ground. air: anywhere in a ball. wheel: round and round, high up. wall: a flat sheet. storm: a whirling column
const _bugM = new THREE.Matrix4(), _bugQ = new THREE.Quaternion(), _bugE = new THREE.Euler(0, 0, 0, 'YXZ'), _bugS = v3(), _bugP = v3(), _bugT = v3();
function makeHerd(k, n, way, o = {}) {
  const im = bugMesh(k, n, o.shadow, !o.simple), L = Array.from({ length: n }, (_, i) => ({ a: rnd(6.283), b: rnd(6.283), c: rnd(6.283), w: rnd(.7, 1.3) * (i % 2 ? 1 : -1), q: Math.sqrt((i + .5) / n), h: rnd(), s: rnd(.82, 1.2), p: v3(), yaw: rnd(6.283), pit: 0, gy: 0, on: false }));
  return { im, L, k, way, simple: !!o.simple, size: o.size || 1, speed: o.speed || 1, tall: o.tall || 0, turn: 0, fresh: true, dispose() { im.dispose(); } };
}
// c: the middle, R: how far out, base: what the mesh hangs on (its own place is taken off), o.grow: 0 to 1, o.dive: { i, at } sends one of them somewhere, o.sx, o.sz: which way a wall runs
function runHerd(H, c, R, dt, o = {}) {
  const { im, L, way } = H, t = T * H.speed, n = L.length, base = o.base, grow = o.grow ?? 1;
  H.turn = (H.turn + 1) % 8;
  if (!H.turn && !H.simple) im.geometry = bugGeo(H.k, camera.position.distanceToSquared(c) < FINE_WITHIN * FINE_WITHIN);   // nobody can see whiskers from across the arena
  for (let i = 0; i < n; i++) {
    const g = L[i];
    if (way === 'floor') {
      const r = R * (.18 + .8 * g.q), a = g.a + t * g.w * (.9 + .5 / (.4 + g.q));
      _bugT.set(c.x + Math.cos(a) * r + Math.sin(t * 2.3 * g.w + g.b) * R * .16, c.y, c.z + Math.sin(a) * r + Math.cos(t * 1.9 * g.w + g.c) * R * .16);
      if (H.fresh || i % 8 === H.turn) { const f = groundAt(_bugT.x, _bugT.z, c.y + .9, .05); g.gy = Math.abs(f - c.y) < 1.4 ? f : c.y; }
      _bugT.y = g.gy + (H.k === 'rat' ? Math.abs(Math.sin(t * 13 + g.b)) * .045 : 0);
    } else if (way === 'air') {
      const r = R * (.3 + .66 * g.q);
      _bugT.set(Math.sin(t * 1.7 * g.w + g.a) + .6 * Math.sin(t * 3.1 + g.b), Math.sin(t * 1.5 + g.b) * .9 + .4 * Math.sin(t * 3.7 + g.a), Math.cos(t * 1.9 * g.w + g.c) + .6 * Math.cos(t * 2.7 + g.a)).normalize().multiplyScalar(r).add(c);
    } else if (way === 'wheel') {
      const a = g.a + t * 1.55 * (H.k === 'crow' ? 1 : g.w), r = R * (.45 + .5 * g.q);
      _bugT.set(c.x + Math.cos(a) * r, c.y + 1.7 + H.tall * g.h + Math.sin(t * 1.3 + g.b) * .3, c.z + Math.sin(a) * r);
    } else if (way === 'wall') {
      const x = Math.sin(t * 1.25 * g.w + g.a) * R, z = Math.sin(t * 2.3 + g.b) * .16;
      _bugT.set(c.x + o.sx * x - o.sz * z, c.y + .12 + (H.tall - .2) * clamp(g.h + .16 * Math.sin(t * 2.1 + g.c), 0, 1), c.z + o.sz * x + o.sx * z);
    } else {
      const a = g.a + t * (2.6 + 1.4 * (1 - g.q)), r = R * (.25 + .75 * g.q) * (.75 + .25 * Math.sin(g.h * 9 + t));
      _bugT.set(c.x + Math.cos(a) * r, c.y + .2 + H.tall * g.h + .25 * Math.sin(t * 3 + g.b), c.z + Math.sin(a) * r);
    }
    const dv = o.dive && o.dive.i === i;
    if (dv) _bugT.copy(o.dive.at);
    if (H.fresh) g.p.copy(_bugT);
    _bugP.copy(g.p);
    g.p.lerp(_bugT, 1 - Math.exp(-(dv ? 11 : 6 + 5 * g.h) * dt));
    const dx = g.p.x - _bugP.x, dy = g.p.y - _bugP.y, dz = g.p.z - _bugP.z, l = Math.hypot(dx, dz);
    if (l > .001) { g.yaw += angDiff(g.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 12); if (way !== 'floor') g.pit = damp(g.pit, -Math.atan2(dy, l) * .7, 6, dt); }
    _bugE.set(g.pit, g.yaw, way === 'wheel' || way === 'storm' ? -.45 : 0);
    _bugS.setScalar(Math.max(.0001, g.s * H.size * grow));
    _bugP.copy(g.p);
    if (base) _bugP.sub(base);
    im.setMatrixAt(i, _bugM.compose(_bugP, _bugQ.setFromEuler(_bugE), _bugS));
  }
  H.fresh = false;
  im.instanceMatrix.needsUpdate = true;
}

// ============================================================ THE NESTS. Each stands in the middle of its swarm, and can be broken
const nestM = {
  mud: () => lkMat('swMud', () => pbr('rock', '#7a604a')), dark: () => lkMat('swDk', () => new THREE.MeshBasicMaterial({ color: '#050304' })), wood: () => lkMat('swWd', () => pbr('wood', '#5a4a4a')), honey: () => lkMat('swHn', () => new THREE.MeshStandardMaterial({ color: '#ffab1c', roughness: .08, emissive: '#d86a00', emissiveIntensity: 1.1, envMapIntensity: 1.6 })), light: () => lkMat('swFg', () => gm('#f6ff7a', 4)),
  pool: () => lkMat('swPl', () => new THREE.MeshStandardMaterial({ color: '#16040b', roughness: .05, metalness: .1, emissive: '#3a0412', emissiveIntensity: .5, envMapIntensity: 1.7 })),
  // everything painted point by point
  bits: () => lkMat('swBt', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, side: THREE.DoubleSide })), wet: () => lkMat('swWt', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .16, side: THREE.DoubleSide, envMapIntensity: 1.4 }))
};
const nestPart = (key, make, mat, g, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(lkGeo('swN' + key, make), mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const nestBits = (key, make, mat, g, x, y, z) => nestPart(key, () => mergeGeometries(make().flat(9)), mat, g, x, y, z);
const swSeq = (n, f) => Array.from({ length: n }, (_, i) => f(i, seeded(i * 7 + n)));
const NEST_LOOK = {
  // a burrow heaped up out of dirt, straw, bones and stolen coins, with eyes in the hole
  swrats(g) {
    nestPart('rm', () => { const q = lathe([[.6, 0], [.52, .07], [.42, .17], [.3, .25], [.21, .28], [.14, .25], [.1, .12], [0, .08]], 30), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + (.09 * Math.sin(a * 5 + y * 9) + .05 * Math.sin(a * 11 + 2)) * (Math.hypot(x, z) > .15 ? 1 : 0); p.setXYZ(i, x * k, y * (1 + .1 * Math.sin(a * 3)), z * k); } q.computeVertexNormals(); return q; }, nestM.mud(), g);
    nestPart('rh', () => new THREE.CircleGeometry(.15, 18).rotateX(-Math.PI / 2), nestM.dark(), g, 0, .19);
    nestBits('rb', () => [
      fineBit(swBlades(swSeq(70, (i, R) => { const a = R() * 6.283, r = .2 + R() * .42, y = Math.max(.01, .3 - r * .48), b = a + (R() - .5) * 1.4, l = .12 + R() * .16; return [[Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a) * r + Math.cos(b) * l, y + .02 + R() * .07, Math.sin(a) * r + Math.sin(b) * l], .007]; })), '#c2a05a', { rough: .6 }),
      swSeq(9, (i, R) => { const a = R() * 6.283, r = .5 + R() * .12; return fineBit(new THREE.IcosahedronGeometry(.035 + R() * .04, 1).scale(1.2, .7, 1).rotateY(a).translate(Math.cos(a) * r, .02, Math.sin(a) * r), '#6f6a62', { rough: .5 }); }),
      swSeq(4, (i, R) => { const a = i * 1.6 + .4, r = .42, x = Math.cos(a) * r, z = Math.sin(a) * r, q = a + 1.2, d = [Math.cos(q) * .09, .03, Math.sin(q) * .09]; return [swLimb([[x - d[0], .13 - d[1], z - d[2]], [x + d[0], .13 + d[1], z + d[2]]], .011, .011, '#e6dcc2', { sides: 7 }), ...[-1, 1].flatMap(s => [-1, 1].map(t => fineBit(new THREE.IcosahedronGeometry(.017, 1).translate(x + d[0] * s + t * .009, .13 + d[1] * s + t * .006, z + d[2] * s), '#e6dcc2')))]; }),
      swSeq(6, (i, R) => { const a = R() * 6.283, r = .3 + R() * .22; return fineBit(new THREE.CylinderGeometry(.026, .026, .007, 14).rotateX(R() - .5).rotateZ(R() - .5).translate(Math.cos(a) * r, .29 - r * .4, Math.sin(a) * r), [1.3, .85, .2], { rough: .2 }); }),
      [[-.05, .23, .05], [.05, .23, .05], [-.04, .225, -.07], [.045, .225, -.07]].map(p => fineBit(new THREE.IcosahedronGeometry(.011, 1).translate(...p), RED_EYE, { rough: 0 }))], nestM.bits(), g);
  },
  // grey-gold paper laid on in scales, torn open on one side to show the comb, with honey running out
  swhive(g) {
    const rows = [[0, -.43], [.09, -.42], [.15, -.36], [.2, -.33], [.21, -.29], [.27, -.25], [.285, -.2], [.325, -.15], [.335, -.09], [.36, -.03], [.355, .04], [.345, .1], [.315, .15], [.29, .22], [.235, .27], [.18, .33], [.11, .37], [.06, .42], [0, .43]];
    nestBits('hv', () => [
      fineBit(lathe(rows, 36), (x, y, z) => { const k = Math.sin(y * 62 + Math.sin(Math.atan2(z, x) * 5) * 1.6); return swMix(colLin('#b98a45'), k > .2 ? colLin('#e3c186') : colLin('#77552b'), .75); }, { rough: .4 }),
      // the edges of the scales
      swSeq(74, i => { const y = -.33 + .68 * i / 74, a = i * 2.39996, r = .358 * Math.sqrt(Math.max(.02, 1 - Math.pow(y / .45, 2))) - .004; return fineBit(new THREE.CircleGeometry(.082, 9, Math.PI, Math.PI).rotateX(-.16).translate(0, .02, r).rotateY(a).translate(0, y, 0), (x, yy) => swMix(colLin('#8a6432'), colLin('#ecd09a'), .5 + .5 * Math.sin(yy * 170 + i)), { rough: .5 }); }),
      // the way in
      fineBit(new THREE.TorusGeometry(.062, .02, 9, 20).rotateX(1.25).translate(0, -.3, .2), '#5f4220'), fineBit(new THREE.CircleGeometry(.056, 16).rotateX(-.32).translate(0, -.3, .205), [.02, .01, 0]),
      // cells
      ...[[.55, .05], [3.4, -.02]].map(([a0, y0]) => swSeq(26, i => { const c = i % 6, r = Math.floor(i / 6), u = (c - 2.5 + (r % 2) * .5) * .044, v = (r - 2) * .039; if (Math.hypot(u, v * 1.2) > .125) return []; const at = q => q.translate(u, v, .374 - .55 * u * u - .6 * (v + y0) * (v + y0)).rotateY(a0).translate(0, y0, 0); return [fineBit(at(new THREE.TorusGeometry(.0225, .0052, 5, 6)), '#ffcf5a'), fineBit(at(new THREE.CircleGeometry(.02, 6).translate(0, 0, .002)), i % 3 ? [1.7, .75, .06] : colLin('#3a2208'))]; }))], nestM.bits(), g);
    nestPart('hh', () => mergeGeometries(swSeq(6, (i, R) => { const a = .55 + (i % 3 - 1) * .17 + (i > 2 ? 2.85 : 0), l = .09 + R() * .13, r = .345; return swLoft([[-l, 0, .003, .003, .003], [-l + .012, 0, .015, .015, .015], [-l * .55, 0, .0075, .0075, .0075], [0, 0, .013, .009, .009]], 9).rotateX(-Math.PI / 2).translate(0, -.03, r).rotateY(a); })), nestM.honey(), g);
  },
  // a dead branch with a nest of sticks in the fork, a skull hung on it, and a crow keeping watch
  swcrows(g) {
    nestPart('cb', () => welded([curveTube([[0, -.02, 0], [.06, .35, .03], [-.03, .7, -.01], [.02, .95, .02]], .085, .05, 26, 10), curveTube([[.02, .9, .02], [.16, 1.08, .05], [.2, 1.32, .02], [.32, 1.5, .06]], .045, .008, 18, 7), curveTube([[0, .88, 0], [-.18, 1.0, .02], [-.36, 1.0, .03], [-.52, 1.08, 0]], .042, .009, 18, 7), curveTube([[.04, .42, .02], [.2, .58, -.1], [.27, .8, -.13], [.4, .9, -.2]], .034, .006, 16, 6), curveTube([[-.02, .62, 0], [-.12, .7, .14], [-.14, .86, .22]], .024, .005, 10, 6), curveTube([[.2, 1.3, .02], [.12, 1.42, -.04], [.13, 1.54, -.06]], .014, .003, 8, 5), curveTube([[-.36, 1.0, .03], [-.42, 1.14, .08], [-.4, 1.22, .1]], .013, .003, 8, 5), ...swSeq(5, i => { const a = i * 1.257; return curveTube([[0, .1, 0], [Math.cos(a) * .13, .03, Math.sin(a) * .13], [Math.cos(a) * .27, -.03, Math.sin(a) * .27]], .045, .012, 9, 6); })]), nestM.wood(), g);
    nestBits('cn', () => [
      swSeq(80, (i, R) => { const a = R() * 6.283, r = .12 + .045 * R(), y = .97 + R() * .09, q = a + 1.45 + (R() - .5) * .5, l = .07 + R() * .06; return swLimb([[Math.cos(a) * r - Math.cos(q) * l, y - .015, Math.sin(a) * r - Math.sin(q) * l], [Math.cos(a) * r + Math.cos(q) * l, y + (R() - .3) * .05, Math.sin(a) * r + Math.sin(q) * l]], .0055, .0028, i % 3 ? '#4d3b30' : '#7a6450', { sides: 4 }); }),
      [[.03, .02], [-.035, .03], [0, -.04]].map(([x, z]) => fineBit(swEgg(.028, .037, .028, 12, 9).translate(x, 1.02, z), (a, b, c) => swGrain(Math.round(a * 160), Math.round(b * 160), Math.round(c * 160)) > .8 ? colLin('#3f3a2c') : colLin('#7fb0a4'))),
      // a small animal's skull on a string
      fineBit(curveTube([[.27, .8, -.13], [.275, .7, -.13], [.27, .62, -.13]], .003, .003, 6, 4), '#b8a88c'), fineBit(swLoft([[-.05, 0, .012, .014, .012], [-.02, .004, .032, .03, .024], [.02, .002, .026, .022, .02], [.06, -.008, .012, .01, .01], [.075, -.01, .005, .005, .005]], 12).rotateX(.9).translate(.27, .58, -.12), '#e4dac0'), ...swBoth(s => fineBit(new THREE.IcosahedronGeometry(.0095, 1).translate(.27 + s * .02, .578, -.092), '#120c0a')),
      fineBit(swBlades(swSeq(12, (i, R) => [[(R() - .5) * .3, .012, (R() - .5) * .3 + .1], [(R() - .5) * .5, .02, (R() - .5) * .5 + .15], .017])), crowTint)], nestM.bits(), g);
    const p = new THREE.Mesh(bugGeo('perch'), bugMat('perch')); p.position.set(-.38, 1.0, .03); p.rotation.y = .6; p.castShadow = true; g.add(p);
  },
  // somebody wrapped up, eggs stuck on, and guy ropes out to the web on the floor
  swwebs(g) {
    const silk = colLin('#efe9dc'), old = colLin('#b9ab95');
    nestBits('wc', () => [
      fineBit(swLoft([[-.3, 0, .02, .02, .02], [-.26, 0, .1, .1, .1], [-.12, .006, .165, .165, .16], [.06, .0, .15, .15, .15], [.17, 0, .095, .1, .095], [.25, .004, .09, .095, .09], [.3, 0, .035, .035, .035], [.312, 0, .001, .001, .001]], 20, 4).rotateX(-Math.PI / 2).translate(0, .32, 0), (x, y, z) => swMix(silk, old, Math.sin(y * 150 + Math.atan2(z, x) * 3) > .3 ? .8 : 0), { rough: .3 }),
      swSeq(13, i => fineBit(new THREE.TorusGeometry(.15 - .0045 * Math.abs(i - 5) * Math.abs(i - 5) * .32, .0055, 5, 30).rotateX(Math.PI / 2 + Math.sin(i * 2.3) * .38).rotateY(i).translate(0, .08 + i * .04, 0), silk)),
      swSeq(11, (i, R) => { const a = R() * 6.283, y = .1 + R() * .3, r = .15; return fineBit(new THREE.IcosahedronGeometry(.02 + R() * .02, 2).translate(Math.cos(a) * r, y, Math.sin(a) * r), (px, py, pz) => swMix(silk, colLin('#d9b98a'), swGrain(Math.round(px * 60), Math.round(py * 60), Math.round(pz * 60))), { rough: .1 }); }),
      swSeq(12, i => { const a = i * .5236 + .1, r = .62 + .22 * (i % 2); return fineBit(curveTube([[Math.cos(a) * .1, .5 - .03 * (i % 3), Math.sin(a) * .1], [Math.cos(a) * r * .5, .22, Math.sin(a) * r * .5], [Math.cos(a) * r, .03, Math.sin(a) * r]], .005, .0032, 10, 4), silk); }),
      swSeq(3, i => fineBit(new THREE.TorusGeometry(.3 + i * .13, .003, 4, 40).rotateX(Math.PI / 2).translate(0, .3 - i * .09, 0), silk))], nestM.bits(), g);
    const w = new THREE.Mesh(webGeo(), lkMat('swSk', () => new THREE.MeshStandardMaterial({ color: '#ece6da', roughness: .7, emissive: '#8d8778', emissiveIntensity: .35 }))); w.scale.set(SPELLS.spidernest.r, 1, SPELLS.spidernest.r); g.add(w);
  },
  // bulrushes and long grass out of a mossy stone, with lamps in the flowers
  swflies(g) {
    nestBits('fr', () => [
      fineBit((() => { const q = new THREE.IcosahedronGeometry(.24, 4), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .12 * Math.sin(x * 17) * Math.sin(z * 15 + 1) + .05 * Math.sin(y * 40); p.setXYZ(i, x * k * 1.15, Math.max(-.02, y * k * .42), z * k); } return q; })(), (x, y, z) => swMix(colLin('#6b6a60'), colLin('#5d7f2c'), (y - .045) * 26 + swGrain(Math.round(x * 40), 1, Math.round(z * 40)) - .4), { rough: .5 }),
      fineBit(swBlades(swSeq(64, (i, R) => { const a = R() * 6.283, r = .04 + R() * .2, h = .2 + R() * .55, o = .06 + R() * .22; return [[Math.cos(a) * r, .04, Math.sin(a) * r], [Math.cos(a) * (r + o), h, Math.sin(a) * (r + o)], .0095]; })), (x, y) => swMix(colLin('#3b5a1e'), colLin('#b3c95a'), y * 1.7), { rough: .4 }),
      swSeq(6, (i, R) => { const a = i * 1.047 + .3, r = .08 + R() * .05, h = .55 + R() * .32, x = Math.cos(a) * r, z = Math.sin(a) * r, X = x * 1.9, Z = z * 1.9; return [fineBit(curveTube([[x, .03, z], [x * 1.3, h * .6, z * 1.3], [X, h, Z]], .0085, .005, 12, 6), '#6f8a34'), fineBit(new THREE.CapsuleGeometry(.021, .085, 5, 12).translate(X, h + .02, Z), (px, py) => swMix(colLin('#5a3418'), colLin('#8a5a2c'), swGrain(Math.round(py * 260), Math.round(px * 260), 2))), fineBit(swBlades([[[X, h + .08, Z], [X, h + .16, Z], .003]]), '#b8a060')]; }),
      swSeq(5, i => { const a = i * 1.257 + .9, x = Math.cos(a) * .2, z = Math.sin(a) * .2, h = .3 + .06 * (i % 3); return [fineBit(curveTube([[x * .5, .05, z * .5], [x, h, z], [x * 1.25, h + .02, z * 1.25], [x * 1.35, h - .04, z * 1.35]], .005, .003, 10, 5), '#5d7f2c'), swSeq(6, j => { const b = j * 1.047; return fineBit(swPlume([x * 1.35, h - .03, z * 1.35], [x * 1.35 + Math.cos(b) * .042, h - .105, z * 1.35 + Math.sin(b) * .042], .015, [-Math.sin(b), 0, Math.cos(b)]), '#f0e6b8'); })]; })], nestM.bits(), g);
    nestPart('fg', () => mergeGeometries(swSeq(5, i => { const a = i * 1.257 + .9, h = .3 + .06 * (i % 3); return new THREE.IcosahedronGeometry(.021, 2).translate(Math.cos(a) * .27, h - .075, Math.sin(a) * .27); })), nestM.light(), g);
  },
  // black water inside a rim of mud and stones, and in the middle something with a mouth
  swleech(g) {
    const R0 = SPELLS.leechpool.r;
    nestPart('lp', () => new THREE.CircleGeometry(1, 56).rotateX(-Math.PI / 2), nestM.pool(), g, 0, .05).scale.setScalar(R0 * .97);
    nestPart('lr', () => { const q = new THREE.TorusGeometry(R0 * .97, .075, 9, 90).rotateX(Math.PI / 2), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + .025 * Math.sin(a * 9) + .02 * Math.sin(a * 23 + 1); p.setXYZ(i, x * k, p.getY(i) * (.75 + .35 * Math.sin(a * 13)), z * k); } q.computeVertexNormals(); return q; }, nestM.mud(), g, 0, .02);
    nestBits('lm', () => {
      const L = [], col = (x, y, z) => swMix(colLin('#7a2236'), colLin('#2c0812'), swGrain(Math.round(x * 28), Math.round(y * 28), Math.round(z * 28)));
      L.push(fineBit((() => { const q = lathe([[.36, 0], [.34, .06], [.27, .15], [.2, .22], [.16, .25], [.125, .24], [.1, .17], [0, .12]], 40), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + .08 * Math.sin(a * 7 + y * 12) * (Math.hypot(x, z) > .14 ? 1 : 0); p.setXYZ(i, x * k, y, z * k); } q.computeVertexNormals(); return q; })(), col, { rough: .3 }), fineBit(new THREE.TorusGeometry(.145, .024, 9, 34).rotateX(Math.PI / 2).translate(0, .25, 0), '#b8485a', { rough: .3 }));
      for (let j = 0; j < 2; j++) L.push(swSeq(16 - j * 4, i => { const n = 16 - j * 4, a = i / n * 6.283 + j * .2, r = .128 - j * .032; return swLimb([[Math.cos(a) * r, .245 - j * .05, Math.sin(a) * r], [Math.cos(a) * r * .55, .27 - j * .055, Math.sin(a) * r * .55]], .0125, .0008, '#f1e3c4', { sides: 5 }); }));
      L.push(swSeq(7, i => { const a = i * .9, c = Math.cos(a), s = Math.sin(a), l = .4 + .16 * (i % 3) * .5; return fineBit(curveTube([[c * .28, .08, s * .28], [c * .4, .1 + .04 * (i % 2), s * .4], [c * l * 1.25 - s * .1, .055, s * l * 1.25 + c * .1], [c * l * 1.5 - s * .22, .05, s * l * 1.5 + c * .22]], .04, .006, 22, 9), col, { rough: .3 }); }));   // feelers
      L.push(swSeq(14, (i, R) => { const a = R() * 6.283, r = .4 + R() * (R0 - .6); return fineBit(new THREE.SphereGeometry(.025 + R() * .035, 12, 6, 0, 6.283, 0, 1.5).translate(Math.cos(a) * r, .045, Math.sin(a) * r), '#3a0c18', { rough: .1 }); }));   // bubbles
      L.push(swSeq(15, (i, R) => { const a = i * .419 + R() * .2; return fineBit(new THREE.IcosahedronGeometry(.055 + R() * .05, 2).scale(1.25, .65, 1).rotateY(a).translate(Math.cos(a) * R0 * .98, .045, Math.sin(a) * R0 * .98), '#5d5852', { rough: .5 }); }));
      return L;
    }, nestM.wet(), g);
  }
};
const nestHerds = {
  swrats: () => [makeHerd('rat', swMany(20), 'floor', { shadow: true, size: 1.15 })],
  swhive: () => [makeHerd('bee', swMany(34), 'air', { size: 1.05 })],
  swcrows: mine => [makeHerd('crow', swMany(mine ? 13 : 24), 'wheel', { tall: 2.4, size: 1.15 })],   // his own side sees fewer, so that they are not blinded by them
  swwebs: () => [makeHerd('spider', swMany(5), 'floor', { speed: .45, size: 1.1 })],
  swflies: () => [makeHerd('fly', swMany(30), 'air', { size: 1.25, speed: .5 })],
  swleech: () => [makeHerd('leech', swMany(13), 'floor', { speed: .3, size: 1.1 })]
};
// col: green for a friend's, red for an enemy's
function makeNest(kind, col) {
  const root = new THREE.Group(), g = new THREE.Group(), herds = nestHerds[kind](col === FRIEND), high = kind === 'swhive';
  root.add(g);
  NEST_LOOK[kind](g);
  for (const H of herds) root.add(H.im);
  const ring = new THREE.Mesh(lkGeo('swRing', () => new THREE.RingGeometry(.965, 1, 64).rotateX(-Math.PI / 2)), lkMat('swRing' + col, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.5), transparent: true, opacity: .75, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })));
  ring.renderOrder = 10;
  ring.position.y = high ? 0 : .07;
  root.add(ring);
  let hurt = 0, of = null;
  return { root, h: high ? .8 : .75, r: .42, dive: null, bit: 0, foot: 1,   // foot: the ring says whose it is, so it needs no mark under it as well
    hit() { hurt = 1; }, attack() { this.bit = T; }, update() { },
    // m: the summon this belongs to, R: its reach right now
    show(m, R, dt) {
      if (of !== m) { of = m; hurt = 0; this.dive = null; this.bit = 0; for (const H of herds) H.fresh = true; }
      hurt = Math.max(0, hurt - dt * 5);
      const k = easeOut(clamp((T - m.born) / .7, 0, 1));
      g.scale.setScalar(Math.max(.001, k * (1 + hurt * .25)));
      g.position.x = hurt * Math.sin(T * 70) * .05;
      ring.scale.setScalar(Math.max(.001, R * k));
      for (const H of herds) runHerd(H, m.pos, R * k, dt, { base: root.position, dive: this.dive });
    },
    dispose() { root.parent && root.parent.remove(root); } };
}

// ============================================================ WHAT LIVES IN HIS CLOAK: rats round the hem, a crow on each shoulder, bees about the sleeves
const BUG_COATS = [[.55, .55, .55], [7, 6.5, 6], [2.6, 1.2, .7], [2.8, 2.9, 3.2], [1, 1.5, 4], [6, 4.2, 1]], CROW_COATS = [[1, 1, 1], [60, 58, 34], [22, 9, 2.5], [14, 14, 8], [2, 4, 12], [64, 44, 6]];   // crows are nearly black, so theirs have to be much stronger
function dressSwarm(m) {
  const coat = new THREE.Color(...BUG_COATS[m.kit.staff % BUG_COATS.length]), rats = bugMesh('rat', 7, true), crows = [-1, 1].map(s => { const o = bugMesh('perch', 1, true); o.position.set(s * .29, .5, -.02); o.rotation.y = -s * .35; o.scale.setScalar(.88); o.setMatrixAt(0, _bugM.identity()); m.chest.add(o); return o; }), bees = bugMesh('bee', 9);
  m.body.add(rats);
  m.root.add(bees);
  for (let i = 0; i < 7; i++) rats.setColorAt(i, coat);
  coat.setRGB(...CROW_COATS[m.kit.staff % CROW_COATS.length], THREE.LinearSRGBColorSpace);
  for (const o of crows) o.setColorAt(0, coat);
  const step = m.update, h = v3(), all = [rats, bees, ...crows];
  m.update = function (dt, v, yaw, pitch, g, st) {
    step.call(this, dt, v, yaw, pitch, g, st);
    const on = this.root.children[0].visible && !(st && st.hidden) && !this.ghosted && !(FPV.on && FPV.m === this);
    for (const o of all) o.visible = on;
    if (!on) return;
    for (let i = 0; i < 7; i++) {   // up and down the skirt, never in step
      const a = i * .9 + T * (i % 2 ? .55 : -.4), y = .16 + .3 * (.5 + .5 * Math.sin(T * .8 + i * 2.1)), r = .56 - y * .34;
      _bugE.set(-1.15 + .3 * Math.sin(T + i), a + Math.PI, Math.sin(T * 2 + i) * .5);
      rats.setMatrixAt(i, _bugM.compose(_bugP.set(Math.sin(a) * r, y, Math.cos(a) * r), _bugQ.setFromEuler(_bugE), _bugS.setScalar(.72)));
    }
    rats.instanceMatrix.needsUpdate = true;
    this.root.updateWorldMatrix(true, false);
    for (let i = 0; i < 9; i++) {
      this.root.worldToLocal(this.arms[i % 2].H.getWorldPosition(h));
      const a = T * (3 + i % 3) + i * 2, r = .2 + .1 * Math.sin(T * 2.3 + i);
      _bugE.set(0, -a, 0);
      bees.setMatrixAt(i, _bugM.compose(_bugP.set(h.x + Math.cos(a) * r, h.y + .1 * Math.sin(T * 4 + i * 1.7), h.z + Math.sin(a) * r), _bugQ.setFromEuler(_bugE), _bugS.setScalar(.5)));
    }
    bees.instanceMatrix.needsUpdate = true;
    crows.forEach((o, i) => { const q = Math.sin(T * .7 + i * 2.6); o.rotation.y = (i ? -.35 : .35) + (q > .6 ? .5 : q < -.7 ? -.4 : 0) * Math.min(1, Math.abs(q)); o.rotation.x = this.A.cast * -.4; });
  };
}
// seven crows flying as one, in place of the Huntress's hawk. beat is what stepHawk calls on either of them
const FLOCK = [[0, 0, .3], [-.42, .14, 0], [.44, .1, -.04], [-.2, -.2, -.36], [.22, .24, -.42], [-.66, -.06, -.44], [.68, -.12, -.5]];
function makeFlock() {
  const root = new THREE.Group(), im = bugMesh('crow', 7, true);
  root.add(im);
  return { root, beat(ph) {
    FLOCK.forEach(([x, y, z], i) => im.setMatrixAt(i, _bugM.compose(_bugP.set(x + .06 * Math.sin(ph * .7 + i * 2), y + .09 * Math.sin(ph + i * 1.3), z + .07 * Math.sin(ph * .5 + i)), _bugQ.setFromEuler(_bugE.set(0, .12 * Math.sin(ph * .4 + i), 0)), _bugS.setScalar(.95))));
    im.instanceMatrix.needsUpdate = true;
  } };
}
