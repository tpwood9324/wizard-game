// ============================================================ THE PUZZLEWRIGHT: shapes every puzzle is made of, the cube over her hand, and her main spells

// ---- a twisting cube of 26 small ones, drawn as one mesh. It is scrambled first, and set(k) plays the moves that solve it: 0 is scrambled, 1 is solved
const cubieGeo = () => lkGeo('pzCubie', () => new RoundedBoxGeometry(.96, .96, .96, 2, .1));
const cubieMat = () => lkMat('pzCubieM', () => {
  const m = new THREE.MeshStandardMaterial({ roughness: .24, metalness: .15 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 hm;varying vec3 vPn,vPp;varying vec4 vPh;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPn=normal;vPp=position;vPh=hm;');
    const cols = PZ_L.map(c => `vec3(${c.map(x => x.toFixed(4)).join(',')})`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vPn,vPp;varying vec4 vPh;
// rgb: the colour of the side this point is on. a: 1 on its coloured tile, 0 on the dark body
vec4 pzTile(){vec3 a=abs(vPn);vec3 c;float s;vec2 q;
if(a.x>a.y&&a.x>a.z){s=sign(vPn.x)*vPh.x;q=vPp.yz;c=vPn.x>0.?${cols[0]}:${cols[1]};}
else if(a.y>a.z){s=sign(vPn.y)*vPh.y;q=vPp.xz;c=vPn.y>0.?${cols[2]}:${cols[3]};}
else{s=sign(vPn.z)*vPh.z;q=vPp.xy;c=vPn.z>0.?${cols[4]}:${cols[5]};}
vec2 d=abs(q)-.26;float r=length(max(d,0.))+min(max(d.x,d.y),0.)-.13;
float on=step(.5,s)*(1.-smoothstep(0.,.025,r));
float ln=(1.-smoothstep(.012,.035,abs(r+.13)))*on;   // a fine bright line let into each tile
return vec4(c*(1.+ln*1.6),on);}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec4 pzT=pzTile();diffuseColor.rgb=mix(vec3(.018,.014,.035),pzT.rgb*.62,pzT.a);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=pzT.rgb*pzT.a*(.3+vPh.w)+vec3(.35,.25,1.)*(1.-pzT.a)*vPh.w*.06;');
  };
  return m;
});
const CUBE_AT = []; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) if (x || y || z) CUBE_AT.push([x, y, z]);
const CUBE_AX = [v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1)], AXN = ['x', 'y', 'z'];
const _cq = new THREE.Quaternion(), _cq2 = new THREE.Quaternion(), _cp = v3(), _cm = new THREE.Matrix4(), _cs = v3();
class TwistCube {
  constructor(seed = 1, moves = 8) {
    const g = new THREE.BufferGeometry(), b = cubieGeo();
    for (const n of ['position', 'normal', 'uv']) if (b.attributes[n]) g.setAttribute(n, b.attributes[n]);
    if (b.index) g.setIndex(b.index);
    this.hm = new THREE.InstancedBufferAttribute(new Float32Array(26 * 4), 4);
    CUBE_AT.forEach((h, i) => this.hm.array.set([...h, .4], i * 4));
    g.setAttribute('hm', this.hm);
    g.own = true;
    this.g = g;
    this.o = new THREE.InstancedMesh(g, cubieMat(), 26);
    this.o.frustumCulled = false;
    this.o.castShadow = true;
    this.P = CUBE_AT.map(h => v3(...h));
    this.Q = CUBE_AT.map(() => new THREE.Quaternion());
    this.scramble(seed, moves);
  }
  scramble(seed, moves = 8) {
    const R = seeded(seed), M = this.M = [];
    let was = -1;
    for (let i = 0; i < moves; i++) { let a = Math.floor(R() * 3); if (a === was) a = (a + 1) % 3; was = a; M.push([a, Math.floor(R() * 3) - 1, R() < .5 ? 1 : -1]); }
    this.seed = seed;
    this.back();
  }
  back() {
    CUBE_AT.forEach((h, i) => { this.P[i].set(...h); this.Q[i].identity(); });
    for (let i = this.M.length - 1; i >= 0; i--) this.move(this.M[i], -1);
    this.i = 0;
    this.set(0);
  }
  move([a, l, d], s = 1) {
    _cq.setFromAxisAngle(CUBE_AX[a], d * s * Math.PI / 2);
    this.P.forEach((p, i) => { if (Math.round(p[AXN[a]]) === l) { p.applyQuaternion(_cq).round(); this.Q[i].premultiply(_cq); } });
  }
  // k: how far solved. wide: how far apart the small cubes stand. lift(i, home, place): moves one of them somewhere else
  set(k, wide = 1, lift) {
    const n = this.M.length, x = clamp(k, 0, 1) * n;
    if (Math.floor(x + 1e-6) < this.i) this.back();
    while (this.i < Math.floor(x + 1e-6)) this.move(this.M[this.i++]);
    const m = this.M[this.i], f = m ? ss(x - this.i, .05, .9) : 0;
    if (f > 0) _cq2.setFromAxisAngle(CUBE_AX[m[0]], m[2] * f * Math.PI / 2);
    for (let i = 0; i < 26; i++) {
      const p = this.P[i], on = f > 0 && Math.round(p[AXN[m[0]]]) === m[1];
      _cp.copy(p).multiplyScalar(wide);
      _cq.copy(this.Q[i]);
      if (on) { _cp.applyQuaternion(_cq2); _cq.premultiply(_cq2); }
      _cs.setScalar(1);
      if (lift) lift(i, p, _cp, _cs, _cq);
      this.o.setMatrixAt(i, _cm.compose(_cp, _cq, _cs));
    }
    this.o.instanceMatrix.needsUpdate = true;
    this.k = k;
  }
  glow(v) { if (this.gl === v) return; this.gl = v; for (let i = 0; i < 26; i++) this.hm.array[i * 4 + 3] = v; this.hm.needsUpdate = true; }
  dispose() { this.o.removeFromParent(); this.o.dispose(); this.g.dispose(); }
}
// thrown cubes are used again and again
const CUBE_POOL = { L: [], i: 0 };
function spareCube() {
  if (CUBE_POOL.L.length < 14) { const c = new TwistCube(); CUBE_POOL.L.push(c); return c; }
  const c = CUBE_POOL.L[CUBE_POOL.i = (CUBE_POOL.i + 1) % 14];
  c.o.removeFromParent();
  return c;
}

// ---- jigsaw pieces. sides: top, right, bottom, left. 1 has a knob, -1 has a notch, 0 is straight
function jigShape(w, h, sides) {
  const s = new THREE.Shape(), q = Math.min(w, h), C = [[-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2], [-w / 2, -h / 2]];
  s.moveTo(...C[0]);
  for (let i = 0; i < 4; i++) {
    const [ax, ay] = C[i], [bx, by] = C[(i + 1) % 4], L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L, k = sides[i];
    if (k) {
      const put = (x, y) => s.lineTo(ax + dx * (L / 2 + x * q) - dy * y * q * k, ay + dy * (L / 2 + x * q) + dx * y * q * k);
      put(-.1, 0);
      for (let j = 0; j <= 12; j++) { const a = lerp(1.28, -.28, j / 12) * Math.PI; put(Math.cos(a) * .115, .125 + Math.sin(a) * .115); }
      put(.1, 0);
    }
    if (i < 3) s.lineTo(bx, by);
  }
  s.closePath();
  return s;
}
// which way each edge of a sheet of pieces goes, so that neighbours fit. The same for everybody
const jigEdge = (x, y, across) => ((x * 7 + y * 13 + (across ? 5 : 0)) % 3 + (x + y) % 2) % 2 ? 1 : -1;
const jigSides = (x, y, nx, ny) => [y === ny - 1 ? 0 : jigEdge(x, y, 0), x === nx - 1 ? 0 : jigEdge(x, y, 1), y === 0 ? 0 : -jigEdge(x, y - 1, 0), x === 0 ? 0 : -jigEdge(x - 1, y, 1)];
const jigGeo = (w, h, sides, d) => { const g = new THREE.ExtrudeGeometry(jigShape(w, h, sides), { depth: d, bevelEnabled: true, bevelSize: Math.min(w, h) * .02, bevelThickness: d * .2, bevelSegments: 1, curveSegments: 4 }); g.translate(0, 0, -d / 2); return g; };
const pzPaint = i => lkMat('pzPaint' + i, () => new THREE.MeshStandardMaterial({ color: PZ_COLS[i], roughness: .3, metalness: .1, emissive: PZ_COLS[i], emissiveIntensity: .2 }));
// a slab like one square of a cube: a dark body with a coloured tile let into it, and a bright line round that
const pzSlab = i => lkMat('pzSlabM' + i, () => {
  const draw = glow => cvTex(256, 256, g => {
    g.fillStyle = glow ? '#000' : '#15102c'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = PZ_COLS[i]; g.globalAlpha = glow ? .22 : .85; g.beginPath(); g.roundRect(26, 26, 204, 204, 34); g.fill(); g.globalAlpha = 1;
    g.strokeStyle = glow ? PZ_COLS[i] : '#ffffff'; g.lineWidth = 7; g.beginPath(); g.roundRect(52, 52, 152, 152, 22); g.stroke();
  });
  return new THREE.MeshStandardMaterial({ map: draw(0), emissive: '#ffffff', emissiveMap: draw(1), emissiveIntensity: 1.5, roughness: .28 });
});
const pzWood = () => lkMat('pzWood', () => pbr('wood', '#ffcf9a', { emissive: '#8a5a28', emissiveIntensity: .22 }));

// ---- small coloured pieces that fly off and tumble. One draw for all of them
const pzBitGeo = () => lkGeo('pzBit', () => jigGeo(.2, .2, [1, -1, 1, -1], .05));
const pzBitMat = () => lkMat('pzBitM', () => new THREE.MeshStandardMaterial({ roughness: .35, emissive: '#ffffff', emissiveIntensity: .22 }));
const _bc = new THREE.Color(), _be = new THREE.Euler();
function pzBits(p, n, o = {}) {
  if (DRY.on) return;
  n = Math.max(2, Math.round(n * (Q ? 1 : .5)));
  const m = new THREE.InstancedMesh(pzBitGeo(), pzBitMat(), n), A = [], D = o.dur || 1.2, spd = o.spd || 5, g = groundAt(p.x, p.z, p.y + .6, .1), floor = g < -5 ? p.y - 9 : g + .04;
  for (let i = 0; i < n; i++) { const a = rnd(6.283), v = rnd(.3, 1) * spd; A.push({ vx: Math.cos(a) * v, vy: rnd(.2, 1) * spd * .8 + (o.up || 1), vz: Math.sin(a) * v, r: rnd(6), w: rnd(4, 12), s: rnd(.5, 1.1) * (o.size || 1) }); m.setColorAt(i, _bc.set(PZ_COLS[i % 6])); }
  m.frustumCulled = false;
  addLive(m, D, k => {
    const s = k * D;
    A.forEach((q, i) => { const y = Math.max(floor, p.y + q.vy * s - 7 * s * s), down = y <= floor; if (!down) q.at = s; _be.set(down ? 1.57 : q.r + s * q.w, q.r, down ? q.r : s * q.w * .7); const d = (1 - Math.exp(-2 * (q.at || 0))) / 2; m.setMatrixAt(i, _cm.compose(_cp.set(p.x + q.vx * d, y, p.z + q.vz * d), _cq.setFromEuler(_be), _cs.setScalar(q.s * Math.min(1, (1 - k) * 4) + .0001))); });
    m.instanceMatrix.needsUpdate = true;
  }, () => m.dispose());
}
const pzCol = () => PZ_L[Math.floor(rnd(6))];
const pzSpark = (p, n, spd = 5, o = {}) => { for (let i = 0; i < 6; i++) burst(p, Math.ceil(n / 6), Object.assign({ spd: [spd * .3, spd], life: [.3, .7], s0: .1, s1: .02, tile: 14, c: PZ_L[i], hdr: 2.6, drag: 2 }, o)); };

TRAIL.puzzle = (x, y, z, v, big) => { P(x, y, z, rnd(-.3, .3), rnd(-.3, .3), rnd(-.3, .3), rnd(.2, .45), .06 * big, .01, 14, pzCol(), .95, { hdr: 2 }); };
IMPACT.puzzle = (p, s) => {
  burst(p, 12 * s, { spd: [3, 11 * s], life: [.14, .34], s0: .05, s1: .01, tile: 1, c: [1, .96, 1], c2: EL.puzzle.l2, hdr: 4, str: .13, drag: 3 });
  pzSpark(p, 12 * s, 6 * s);
  if (s > .8) pzBits(p, 5 * s, { spd: 4 * Math.min(1.7, s) });
};
DECALS.puzzle = g => {
  g.lineWidth = 4;
  for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) {
    if (Math.abs(x) + Math.abs(y) === 2) continue;
    g.strokeStyle = ['rgba(132,104,255,.6)', 'rgba(255,216,74,.5)'][(x + y + 2) % 2];
    g.beginPath();
    const s = 34, X = x * s * 2, Y = y * s * 2;
    g.moveTo(X - s, Y - s); g.lineTo(X - 9, Y - s); g.arc(X, Y - s - 8, 11, 2.4, .74, false); g.lineTo(X + s, Y - s); g.lineTo(X + s, Y + s); g.lineTo(X - s, Y + s); g.closePath(); g.stroke();
  }
};

// ---- the seven pieces of a tangram, each about its own middle, and where that middle is in the finished square
const TANS = [[[0, 0], [1, 0], [.5, .5]], [[0, 0], [.5, .5], [0, 1]], [[1, 1], [.5, 1], [1, .5]], [[1, 0], [1, .5], [.75, .25]], [[.5, .5], [.75, .25], [1, .5], [.75, .75]], [[.5, .5], [.75, .75], [.25, .75]], [[0, 1], [.25, .75], [.75, .75], [.5, 1]]];
const tanMid = i => { const P2 = TANS[i], n = P2.length; return [P2.reduce((s, q) => s + q[0], 0) / n - .5, P2.reduce((s, q) => s + q[1], 0) / n - .5]; };
const tanGeo = i => lkGeo('pzTan' + i, () => { const [cx, cy] = tanMid(i), s = new THREE.Shape(TANS[i].map(([x, y]) => new THREE.Vector2((x - .5 - cx) * .97, (y - .5 - cy) * .97))), g = new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .008, bevelThickness: .012, bevelSegments: 1 }); return g.translate(0, 0, -.035); });
const tanPiece = i => { const o = new THREE.Mesh(tanGeo(i), pzPaint(i % 6)); o.castShadow = true; return o; };

// ============================================================ WHAT FLOATS OVER HER LEFT HAND
const cubeAge = e => clamp((T - (e.cubeT ?? -9)) / CUBE_SOLVES, 0, 1);
const CUBE_FROM = SPELLS.solvecube.cd / CUBE_SOLVES;   // how far it gets if she throws as fast as she can
const cubePower = e => cubeAge(e) >= 1 ? 2 : lerp(1, 1.5, clamp((cubeAge(e) - CUBE_FROM) / (1 - CUBE_FROM), 0, 1));
function pzHandSpell(e) {
  const slots = e.build && e.build.slots, mine = slots && Object.values(slots).find(id => id && SPELLS[id].cat === 'pri' && SPELLS[id].el === 'puzzle');
  if (e.pzMain && (!e.local || !slots || Object.values(slots).includes(e.pzMain))) return e.pzMain;
  return mine || 'solvecube';
}
function makeHandPuzzle() {
  const g = new THREE.Group(), c = new TwistCube(3), tan = new THREE.Group(), L = TANS.map((_, i) => { const o = tanPiece(i); tan.add(o); return o; });
  g.add(c.o, tan);
  return { g, c, tan, L, seed: 3 };
}
const _hv = v3();
function stepHandPuzzle(e, dt) {
  if (e.school !== 'puzzle' || !e.model) { if (e.pzHand) e.pzHand.g.visible = false; return; }
  const h = e.pzHand || (e.pzHand = makeHandPuzzle()), o = h.g, fp = seeFp(e), m = fp ? FPV.m : e.model, id = pzHandSpell(e), A = e.model.A;
  if (o.parent !== m.root) { m.root.add(o); o.traverse(q => { if (q.isMesh) q.castShadow = !fp; }); }
  o.visible = !e.dead && !e.emo && !changed(e) && !has(e, 'hidden') && !has(e, 'roll');
  if (!o.visible) return;
  const E = m.arms[1].E;
  E.updateWorldMatrix(true, false);
  m.root.worldToLocal(_hv.set(0, -.36, 0).applyMatrix4(E.matrixWorld));
  const busy = A.cast > .05 && A.castK !== 'pri' ? A.cast : 0;
  o.position.set(_hv.x + (fp ? -.08 : .24), _hv.y + (fp ? .33 : .4) + Math.sin(T * 2.2) * .014, _hv.z + (fp ? .1 : .2));
  const tan = id === 'tangram';
  h.c.o.visible = !tan;
  h.tan.visible = tan;
  if (tan) {
    // the seven pieces find their places again between one throw and the next
    const k = clamp((T - (e.tanT ?? -9)) / (SPELLS.tangram.cd * .9), 0, 1), s = fp ? .2 : .34;
    h.L.forEach((q, i) => { const [x, y] = tanMid(i), f = ss(k, i * .07, .5 + i * .07), a = i * .9 + T * 1.5; q.position.set(lerp(Math.cos(a) * .9, x, f), lerp(Math.sin(a) * .9, y, f), lerp(Math.sin(a * 2) * .3, 0, f)); q.rotation.set((1 - f) * a, (1 - f) * 2, (1 - f) * a); q.scale.setScalar(Math.max(.001, Math.min(1, k * 6))); });
    h.tan.rotation.set(-.15, Math.PI + Math.sin(T * .9) * .35, 0);
    h.tan.scale.setScalar(s);
    return;
  }
  const k = id === 'solvecube' ? cubeAge(e) : T * .3 % 1.25;
  if (id !== 'solvecube' && k < (h.was || 0)) h.c.scramble(h.seed++);
  h.was = k;
  h.c.set(k, 1 + busy * .35);
  const done = k >= 1, pop = done && id === 'solvecube' ? Math.max(0, 1 - (T - (e.cubeT ?? -9) - CUBE_SOLVES) * 4) : 0;
  h.c.glow(+(done ? 1.1 + Math.round(Math.sin(T * 5) * 4) * .06 + pop : .42).toFixed(2));
  if (done && !h.done && id === 'solvecube' && e.cubeT > 0) { if (e === me) sfx('cubedone', null, .5); }
  h.done = done;
  const sp = T * (done ? 1.6 : .8);
  h.c.o.rotation.set(.5 + Math.sin(T * .7) * .12, sp, .3, 'YXZ');
  h.c.o.scale.setScalar((fp ? .17 : .29) / 3 * (1 + pop * .35) * (e.cubeT ? Math.min(1, .25 + (T - e.cubeT) * 7) : 1));
}
EACH_FRAME.push(dt => { for (const e of ents.values()) stepHandPuzzle(e, dt); });

// ============================================================ MAIN SPELLS
// ---- Puzzle Cube
CAST_FX.solvecube = c => {
  const e = c.e, h = e.pzHand;
  c.solved = cubeAge(e) >= 1;
  e.cubeWas = { seed: h ? h.c.seed : 3, k: cubeAge(e), solved: c.solved };
  e.cubeT = T;
  e.pzMain = 'solvecube';
  if (h) h.c.scramble(++h.seed);
  if (c.solved) sfx('cubethrow', e.pos, 1);
};
LOOK.pzcube = (sp, by) => {
  const was = by && by.cubeWas || { seed: 3, k: .5 }, c = spareCube(), g = inGroup([4, 7, 1], c.o);
  c.scramble(was.seed);
  c.set(was.k);
  c.glow(was.solved ? 1.8 : .7);
  c.o.scale.setScalar((was.solved ? .62 : .46) / 3);
  g.userData.cube = c;
  return g;
};
SHOT_STEP.solvecube = (s, dt) => { const c = s.m.userData.cube; if (c && c.k < 1) c.set(Math.min(1, c.k + dt * 1.6)); if (s.c.solved && Math.random() < .7) P(s.p.x, s.p.y, s.p.z, rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), .4, .1, .02, 14, pzCol(), 1, { hdr: 3 }); };
const CUBE_BURST = { r: 2.4, k: .3 };   // what a solved cube does to everybody else near the one it hits
SHOT_END.solvecube = s => {
  if (!s.c.solved) return;
  const p = s.p.clone();
  pzBits(p, 14, { spd: 7 });
  pzSpark(p, 24, 9);
  bubble(p, CUBE_BURST.r, EL.puzzle.c2, .3);
  sfx('cubeburst', p, 1);
  if (s.own) inRadius(s.c, p, CUBE_BURST.r, u => { if (!s.hit.has(u) && los(p, midOf(u))) ctxHurt(s.c, u, s.sp.dmg * CUBE_BURST.k, {}); });
};

// ---- Connect the Dots. e.dots: the stars still waiting for the next one. Every machine keeps its own, and hers says who is hurt
const DOT_LIFE = 6, DOT_FAR = 26, DOT_AGAIN = .7, SHAPE_FOR = .55;
const starGeo = () => lkGeo('pzStar', () => mergeGeometries([0, 1, 2].map(i => { const g = new THREE.OctahedronGeometry(.5).scale(.24, 1, .24); return (i ? i === 1 ? g.rotateZ(Math.PI / 2) : g.rotateX(Math.PI / 2) : g); })));
const starMat = i => lkMat('pzStarM' + i, () => gm(PZ_COLS[i], 3.4, { color: '#ffffff' }));
LOOK.pzstar = (sp, by) => { const o = new THREE.Mesh(starGeo(), starMat(((by && by.dotN) || 0) % 6)); o.scale.setScalar(.5); return inGroup([6, 9, 3], o); };
CAST_FX.dots = c => { c.e.pzMain = 'dots'; c.e.dotN = (c.e.dotN || 0) + 1; };
SHOT_END.dots = (s, nrm) => {
  if (DRY.on || (!nrm && !s.hit.size)) return;
  const e = s.c.e, p = s.p.clone();
  if (nrm) p.addScaledVector(nrm, .25);
  const L = e.dots = (e.dots || []).filter(q => q.u > T), last = L[L.length - 1];
  if (last && last.p.distanceTo(p) > DOT_FAR) { for (const q of L) q.live.dead = true; L.length = 0; }
  const i = (e.dotN || 0) % 6, o = new THREE.Mesh(starGeo(), starMat(i)), q = { p, i, u: T + DOT_LIFE, c: s.c };
  o.position.copy(p);
  q.live = addLive(o, DOT_LIFE, (k, dt) => { const t = k * DOT_LIFE; o.rotation.y += dt * 2; o.scale.setScalar((.42 + Math.max(0, .5 - t * 2)) * Math.min(1, (DOT_LIFE - t) * 3) + .001); });
  L.push(q);
  sfx('dotset', p, .8, 1 + L.length * .16);
  if (L.length < 4) return;
  // the shape is closed: put the corners in order round their middle, so its sides never cross
  const m = L.reduce((a, b) => a.add(b.p), v3()).multiplyScalar(.25), C = L.map(b => b.p).sort((a, b) => Math.atan2(a.z - m.z, a.x - m.x) - Math.atan2(b.z - m.z, b.x - m.x));
  for (const b of L) b.live.dead = true;
  e.dots = [];
  closeShape(s.c, C, m);
};
function closeShape(c, C, m) {
  const e = c.e, g = new THREE.BufferGeometry(), key = 'dsh' + e.id + '_' + Math.floor(T * 100);
  g.setAttribute('position', new THREE.Float32BufferAttribute([m, C[0], C[1], m, C[1], C[2], m, C[2], C[3], m, C[3], C[0]].flatMap(q => [q.x, q.y, q.z]), 3));
  g.own = true;
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(EL.puzzle.c).multiplyScalar(1.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), o = new THREE.Mesh(g, mat);
  mat.own = true;
  o.frustumCulled = false;
  o.renderOrder = 12;
  let hit = false;
  sfx('shapeclose', m, 1.2);
  addLive(o, SHAPE_FOR + .25, k => {
    const s = k * (SHAPE_FOR + .25), f = clamp(s / SHAPE_FOR, 0, 1), out = Math.max(0, s - SHAPE_FOR) * 4;
    mat.opacity = f < 1 ? .1 + .3 * f * f : .9 * (1 - out);
    for (let i = 0; i < 4; i++) line3(key + i, C[i], C[(i + 1) % 4], { w: .03 + .04 * f, c: PZ_COLS[i], g: 1 + 3 * f, wob: .02 });
    if (f < 1 || hit) return;
    hit = true;
    sfx('shapeflash', m, 1.3);
    flash(m, EL.puzzle.c, 90, .4, 18);
    C.forEach((q, i) => burst(q, 8, { spd: [2, 7], life: [.3, .6], s0: .1, s1: .02, tile: 14, c: PZ_L[i], hdr: 3, drag: 2 }));
    if (!c.own) return;
    for (const u of [...foes(e.team)]) if (inShape(u, C, m)) ctxHurt(c, u, c.sp.dmg3, {});
  });
}
// standing inside it, as seen from above and not far over or under it, or touching one of its sides
function inShape(u, C, m) {
  const lo = Math.min(...C.map(q => q.y)) - 2.6, hi = Math.max(...C.map(q => q.y)) + 2.2;
  if (u.pos.y > lo && u.pos.y < hi) {
    let n = 0;
    for (let i = 0; i < 4; i++) { const a = C[i], b = C[(i + 1) % 4]; if ((a.z > u.pos.z) !== (b.z > u.pos.z) && u.pos.x < (b.x - a.x) * (u.pos.z - a.z) / (b.z - a.z) + a.x) n++; }
    if (n % 2) return true;
  }
  return C.some((a, i) => segUnit(a, C[(i + 1) % 4], u, .35) >= 0);
}
EACH_FRAME.push(() => {
  for (const e of ents.values()) {
    if (!e.dots || !e.dots.length) continue;
    const L = e.dots = e.dots.filter(q => q.u > T);
    for (let i = 1; i < L.length; i++) {
      const a = L[i - 1], b = L[i];
      if (b.clear === undefined) b.clear = los(a.p, b.p);
      if (!b.clear) continue;
      line3('dot' + e.id + '_' + i, a.p, b.p, { w: .028, c: PZ_COLS[a.i], g: 1.2, wob: .015, f: clamp((a.u - T) * 2, 0, 1) });
      if (!e.local || T < (b.at || 0) || e.dead) continue;
      b.at = T + .08;
      for (const u of [...foes(e.team)]) if (T > (u.dotT || 0) && segUnit(a.p, b.p, u, .12) >= 0) { u.dotT = T + DOT_AGAIN; const p = midOf(u); burst(p, 8, { spd: [2, 6], life: [.15, .35], s0: .06, s1: .01, tile: 1, c: PZ_L[a.i], hdr: 4, str: .12 }); sfx('dotburn', p, .7); ctxHurt(b.c, u, b.c.sp.dmg2, {}); }
    }
  }
});
ON_CLEAR.push(() => { for (const e of ents.values()) e.dots = []; });

// ---- Tangram: the pieces start in a ring round her and all head for the same spot
LOOK.pztan = () => { const i = LOOK.pztan.n = ((LOOK.pztan.n ?? -1) + 1) % 7, o = tanPiece(i); o.scale.setScalar(.62); return inGroup([0, 0, 9], o); };
KIND.tangram = (c, o, dir, t) => {
  const { sp, e } = c, r = v3(-dir.z, 0, dir.x).normalize(), up = v3().crossVectors(r, dir), n = sp.count, goal = t.clone();
  if (goal.distanceTo(o) < 4) goal.copy(o).addScaledVector(dir, 4);
  e.pzMain = 'tangram';
  e.tanT = T;
  LOOK.pztan.n = -1;
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + .3, p = o.clone().addScaledVector(r, Math.cos(a) * 1.3).addScaledVector(up, Math.sin(a) * 1.1 + .1);
    if (ray(o, p, .15) < 1 || ray(p, goal, .05) * p.distanceTo(goal) < Math.min(3, o.distanceTo(goal) * .6)) p.copy(o);
    addShot(c, p, goal.clone().sub(p).normalize().multiplyScalar(sp.speed), i);
  }
};
HIT_SEEN.tangram = u => {
  const q = u.tan && T - u.tan.t < .25 ? u.tan : u.tan = { n: 0, t: T };
  if (++q.n !== 7) return;
  const p = midOf(u);
  sfx('cubedone', p, .8);
  pzBits(p, 8, { spd: 5 });
};

addLayers({
  puzzle_c: [['n', .03, 'bandpass', 3200, 2200, 2.5, .8], ['o', .06, 'triangle', 880, 1320, 0, .22], ['n', .03, 'bandpass', 2600, 1900, 2.5, .6, .06]],
  puzzle_i: [['n', .06, 'bandpass', 2400, 900, 1.4, 1], ['o', .14, 'triangle', 660, 220, 0, .5], ['n', .03, 'highpass', 4200, 3600, 1, .5, .04]],
  cubedone: [['o', .12, 'sine', 988, 988, 0, .5], ['o', .24, 'sine', 1319, 1319, 0, .5, .07], ['n', .03, 'bandpass', 3000, 2400, 2, .5]],
  cubethrow: [['n', .22, 'bandpass', 700, 2600, 1.4, 1], ['o', .3, 'sine', 392, 784, 0, .5]],
  cubeburst: [['n', .3, 'lowpass', 2600, 200, 1, 1.2], ['o', .3, 'sine', 220, 60, 0, .9], ['o', .3, 'triangle', 1319, 1310, 0, .2, .02], ['o', .3, 'triangle', 1568, 1560, 0, .16, .06]],
  dotset: [['o', .3, 'sine', 1175, 1175, 0, .5], ['o', .22, 'triangle', 2350, 2340, 0, .14]],
  dotburn: [['n', .1, 'bandpass', 3600, 1800, 2.4, .9], ['o', .1, 'sawtooth', 320, 180, 0, .15]],
  shapeclose: [['o', .5, 'sine', 587, 1175, 0, .5], ['o', .5, 'triangle', 880, 1760, 0, .2]],
  shapeflash: [['o', .4, 'sine', 1760, 440, 0, .5], ['n', .3, 'bandpass', 3400, 700, 1, 1.1], ['o', .3, 'sine', 160, 50, 0, .9]]
}, { puzzle_c: -17, puzzle_i: -15, cubedone: -18, cubethrow: -16, cubeburst: -13, dotset: -18, dotburn: -18, shapeclose: -16, shapeflash: -13 });
LOOK.menupiece = () => { const o = new THREE.Mesh(lkGeo('pzMenu', () => jigGeo(.42, .42, [1, -1, 1, -1], .1)), pzPaint(LOOK.menupiece.n = ((LOOK.menupiece.n ?? -1) + 1) % 6)); o.scale.setScalar(.45); const g = new THREE.Group(); g.add(o); return g; };
RINGS.puzzle = { flow: [.026, '#8468ff', '#ffd84a', .02, 0], look: 'menupiece', n: 9, s: .8 };
