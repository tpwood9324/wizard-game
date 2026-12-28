// ============================================================ THE RIFTWALKER: two doors, and everything that can be done with a hole in the world
const DOORS = [];                       // every door standing now, whoever made it
const DW = 1.12, DH = 1.5;              // half the width and half the height of a door
const DOOR_COL = [['#4dffb8', '#eafff6'], ['#a45cff', '#f3e6ff']];   // the first door is green, the second is violet
const mateOf = D => DOORS.find(q => q.id === D.id && q.k !== D.k);
const isFloor = D => D.n.y > .6, isCeil = D => D.n.y < -.6;

// ---- the surface of a tear. o: how far open, live: how much of the other side shows (see 86_zz6window.js)
const TEAR_VS = 'varying vec2 u;varying vec4 w;void main(){u=uv;w=modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*w;}';
const TEAR_FS = `varying vec2 u;varying vec4 w;uniform float t,o,live,thin;uniform vec3 c,c2;uniform sampler2D map;uniform mat4 vp;${RNOISE}
void main(){vec2 q=u*2.-1.;q.x/=1.-.3*q.y*q.y;float L=length(q);vec2 d=q/(L+1e-4);
 float n=fbm(d*1.1+vec2(t*.21,-t*.16),999.),n2=fbm(d*3.1-vec2(t*.4,t*.33),999.);
 float e=(L+(n-.5)*.2+(n2-.5)*.09)/max(o,.001)+.06;if(e>1.)discard;
 float a=(1.-L)*4.5+t*.7,s=sin(a),k=cos(a);vec2 r=mat2(k,-s,s,k)*q;float m=fbm(r*1.5+t*.05,999.),m2=fbm(r*4.2-t*.09,999.);
 vec3 deep=mix(vec3(.012,.004,.035),c*.42,smoothstep(.42,.75,m))+c2*pow(smoothstep(.62,.82,m2),3.)*.8*(1.-L*.5);
 vec3 col=deep;if(live>.001){vec4 z=vp*w;vec2 g=z.xy/z.w*.5+.5+d*smoothstep(.6,1.,e)*(n-.5)*.09;vec3 v=texture2D(map,clamp(g,.002,.998)).rgb;v=clamp(v,vec3(0.),vec3(40.));col=mix(deep,v,live*(1.-.7*smoothstep(.86,1.,e)));}
 float rim=smoothstep(.7-thin*.3,1.,e),line=smoothstep(.93,.985,e);col+=c*rim*rim*mix(1.15,2.2,thin)+c2*line*mix(1.7,3.,thin);gl_FragColor=vec4(col,1.);}`;
const noView = () => lkMat('rfNone', () => { const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; });
function tearMat(k, two = true) {
  const m = new THREE.ShaderMaterial({ side: two ? THREE.DoubleSide : THREE.FrontSide, uniforms: { nz: NZ, t: { value: 0 }, o: { value: 0 }, live: { value: 0 }, thin: { value: two ? 1 : 0 }, c: { value: new THREE.Color(DOOR_COL[k][0]) }, c2: { value: new THREE.Color(DOOR_COL[k][1]) }, map: { value: noView() }, vp: { value: new THREE.Matrix4() } }, vertexShader: TEAR_VS, fragmentShader: TEAR_FS });
  m.own = true;
  return m;
}
const tearGeo = () => lkGeo('rfG', () => new THREE.PlaneGeometry(2, 2));
// a tear that opens, stays a moment and closes. n: the way it faces
function tear(p, n, w, h, dur, k = 0, o = {}) {
  const m = tearMat(k), q = new THREE.Mesh(tearGeo(), m);
  q.position.copy(p);
  q.lookAt(_a.copy(p).add(n));
  if (o.turn) q.rotateZ(o.turn);
  q.scale.set(w, h, 1);
  q.renderOrder = 3;
  m.uniforms.t.value = rnd(40);
  const inn = o.inn || .14, out = o.out || .2;
  if (!DRY.on) edgeSparks(p, n, w, h, 10, k);
  return addLive(q, dur, (f, dt) => { const s = f * dur; m.uniforms.t.value += dt; m.uniforms.o.value = clamp(s / inn, 0, 1) * clamp((dur - s) / out, 0, 1) * (1 + .05 * Math.sin(s * 9)); if (o.step) o.step(q, s, dt); });
}
const _er = v3(), _eu = v3();
function edgeSparks(p, n, w, h, count, k) {
  _er.set(n.z, 0, -n.x); if (_er.lengthSq() < .01) _er.set(1, 0, 0); _er.normalize();
  _eu.crossVectors(n, _er).normalize();
  const c = colLin(DOOR_COL[k][0]), c2 = colLin(DOOR_COL[k][1]);
  for (let i = 0; i < count; i++) {
    const a = rnd(6.283), x = Math.cos(a) * w, y = Math.sin(a) * h, s = rnd(-.6, 1.4);
    P(p.x + _er.x * x + _eu.x * y, p.y + _er.y * x + _eu.y * y, p.z + _er.z * x + _eu.z * y, n.x * s - _er.x * Math.cos(a) * .8, n.y * s + rnd(-.2, .7), n.z * s - _er.z * Math.cos(a) * .8, rnd(.4, .9), rnd(.03, .08), .01, 14, Math.random() < .6 ? c : c2, 1, { hdr: 3 });
  }
}

// ---- looks
LOOK.riftshard = () => {
  const g = lkGeo('rfS', () => { const q = new THREE.OctahedronGeometry(.2, 0); q.scale(.5, .3, 2.1); q.computeVertexNormals(); return q; }), a = new THREE.Mesh(g, lkMat('rfSm', () => gm(EL.rift.c, 2.2, { color: '#1c0f3a', roughness: .08, metalness: .4 }))), b = new THREE.Mesh(g, lkMat('rfSn', () => gm('#a45cff', 1.8, { color: '#0c2a22', roughness: .08, metalness: .4 })));
  b.scale.setScalar(.55);
  b.position.set(.13, .08, -.22);
  const c = b.clone(); c.position.set(-.12, -.07, -.3);
  return inGroup([0, 0, 9], a, b, c);
};
TRAIL.rift = (x, y, z, v, big) => { P(x, y, z, rnd(-.5, .5), rnd(-.5, .5), rnd(-.5, .5), rnd(.3, .6), .07 * big, .01, 14, Math.random() < .6 ? EL.rift.l : [.45, .16, 1], 1, { hdr: 2.8 }); };
IMPACT.rift = (p, s) => {
  burst(p, 16 * s, { spd: [3, 9 * s], life: [.25, .55], s0: .15 * s, s1: .02, tile: 5, c: EL.rift.l, c2: [.45, .16, 1], hdr: 2.4, add: .7, spin: 9, drag: 3 });
  burst(p, 10 * s, { spd: [5, 12 * s], life: [.12, .3], s0: .045, s1: .01, tile: 1, c: EL.rift.l2, c2: EL.rift.l, hdr: 5, str: .14, drag: 3 });
  // for an instant everything nearby is pulled back in
  for (let i = 0; i < 8 * s; i++) { const a = rnd(6.283), b = rnd(-1, 1), r = rnd(.8, 1.5) * s, l = .3; P(p.x + Math.cos(a) * r, p.y + b * r, p.z + Math.sin(a) * r, -Math.cos(a) * r / l, -b * r / l, -Math.sin(a) * r / l, l, .09, .02, 14, [.45, .16, 1], 1, { hdr: 2.6 }); }
};
DECALS.rift = (g, blot, cracks) => { blot('#0a0418', 40, 66, 28); cracks('#4dffb8', 7, 4); cracks('#8a4aff', 9, 3); };
RINGS.rift = { flow: [.03, '#2fe09c', '#e8d4ff', .05, 0], look: 'riftshard', n: 7, s: .7 };
addLayers({
  rift_c: [['o', .22, 'sine', 900, 180, 0, .3], ['n', .16, 'bandpass', 4200, 900, 3, .45], ['o', .16, 'triangle', 240, 640, 0, .16, .03]],
  rift_i: [['n', .24, 'bandpass', 700, 4800, 2.4, .7], ['o', .2, 'sine', 210, 52, 0, .8], ['o', .3, 'triangle', 1320, 1760, 0, .1, .02]],
  riftopen: [['n', .6, 'bandpass', 260, 3600, 2.6, .9], ['o', .7, 'sine', 70, 190, 0, .9], ['o', .6, 'triangle', 392, 784, 0, .16, .08], ['o', .5, 'triangle', 588, 1176, 0, .1, .14]],
  riftgo: [['o', .26, 'sine', 160, 880, 0, .6], ['n', .3, 'bandpass', 600, 5200, 1.8, .8], ['o', .3, 'sine', 980, 330, 0, .24, .12]],
  whistle: [['o', 1.1, 'square', 587, 577, 0, .1], ['o', 1.1, 'square', 740, 729, 0, .09], ['o', 1.1, 'square', 880, 866, 0, .08], ['n', 1.1, 'highpass', 2600, 2200, .8, .35]],
  traingo: [['n', 1.7, 'lowpass', 300, 900, 1, 1.6], ['n', .12, 'lowpass', 1500, 300, 1, 1, .1], ['n', .12, 'lowpass', 1500, 300, 1, 1, .32], ['n', .12, 'lowpass', 1500, 300, 1, 1, .54], ['n', .12, 'lowpass', 1500, 300, 1, 1, .76], ['n', .12, 'lowpass', 1500, 300, 1, 1, .98], ['o', 1.5, 'sine', 62, 44, 0, 1.2]],
  doorslam: [['n', .2, 'lowpass', 1700, 90, .9, 1.8], ['o', .5, 'sine', 110, 30, 0, 1.6], ['n', .5, 'bandpass', 500, 220, 1, .5, .08]]
}, { riftopen: -13, riftgo: -13.5, whistle: -14, traingo: -9.5, doorslam: -10 });

// ============================================================ TWO DOORS
// where a door faces, as three directions: r to its right, u up it, n out of it
function doorAxes(n, yaw) {
  const N = n.clone().normalize(), U = Math.abs(N.y) > .6 ? v3(Math.sin(yaw), 0, Math.cos(yaw)) : v3(0, 1, 0), R = v3().crossVectors(U, N).normalize();
  U.crossVectors(N, R).normalize();
  return { n: N, u: U, r: R };
}
const doorAt = (D, x, y, z) => v3(D.p.x + D.r.x * x + D.u.x * y + D.n.x * z, D.p.y + D.r.y * x + D.u.y * y + D.n.y * z, D.p.z + D.r.z * x + D.u.z * y + D.n.z * z);
const doorLocal = (D, p) => { const x = p.x - D.p.x, y = p.y - D.p.y, z = p.z - D.p.z; return [x * D.r.x + y * D.r.y + z * D.r.z, x * D.u.x + y * D.u.y + z * D.u.z, x * D.n.x + y * D.n.y + z * D.n.z]; };
// what goes into D facing in comes out of M facing out
const turned = (D, M, v) => { const x = v.dot(D.r), y = v.dot(D.u), z = v.dot(D.n); return v3().addScaledVector(M.r, -x).addScaledVector(M.u, y).addScaledVector(M.n, -z); };
// is there wall behind every part of it, and room in front?
function doorFits(D) {
  for (const [x, y] of [[0, 0], [-.72, 0], [.72, 0], [0, .86], [0, -.8], [-.5, .6], [.5, .6], [-.5, -.6], [.5, -.6]]) {
    const a = doorAt(D, x * DW, y * DH, .5), b = doorAt(D, x * DW, y * DH, -.35);
    if (ray(a, b) >= 1) return false;
    if (ray(doorAt(D, 0, 0, .3), a) < 1) return false;
  }
  return !DOORS.some(q => q.n.dot(D.n) > .7 && q.p.distanceTo(D.p) < 2.3 && !(q.id === D.id && q.k === D.k));
}
// the place for a door closest to where somebody is pointing, or null
function doorSpot(e, o, dir, range, k) {
  const b = o.clone().addScaledVector(dir, range), f = ray(o, b);
  if (f >= 1 || (RH.c && (RH.c.veil || RH.c.tile))) return null;
  const p = o.clone().lerp(b, f), n = RH.n.clone();
  if (Math.abs(n.y) < .6) n.setY(0); else n.set(0, Math.sign(n.y), 0);
  const D = Object.assign({ id: e.id, k, p }, doorAxes(n, e.yaw)), wall = !isFloor(D) && !isCeil(D);
  D.p.addScaledVector(D.n, .05);
  if (wall) { const q = doorAt(D, 0, 0, .7), g = groundAt(q.x, q.z, q.y + .6, .1); if (g > -5 && D.p.y - DH * .93 < g) D.p.y = g + DH * .93; }
  const home = D.p.clone(), L = [];
  for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) L.push([x * .42, y * .42]);
  L.sort((a, c) => a[0] * a[0] + a[1] * a[1] - c[0] * c[0] - c[1] * c[1]);
  for (const [x, y] of L) { D.p.copy(home).addScaledVector(D.r, x).addScaledVector(D.u, y); if (doorFits(D)) return D; }
  // too small a wall, or an edge: the door stands on its own there instead, facing whoever made it
  const back = v3(o.x - p.x, 0, o.z - p.z), far = back.length();
  if (far < 2) return null;
  back.divideScalar(far);
  for (const away of [.9, 1.8, 3, 4.5]) {
    if (away > far - 1.5) break;
    const x = p.x + back.x * away, z = p.z + back.z * away, g = groundAt(x, z, Math.max(p.y, e.pos.y) + 1.2, .3);
    if (g < -5 || g < p.y - 8) continue;
    const S = Object.assign({ id: e.id, k, p: v3(x, g + DH * .95, z), free: 1 }, doorAxes(back, e.yaw)), c = S.p;
    if (['r', 'u', 'n'].every(a => [-1, 1].every(s => ray(c, v3().copy(c).addScaledVector(S[a], s * (a === 'r' ? DW * .8 : a === 'u' ? DH * .8 : 1.1))) >= 1)) && !DOORS.some(q => q.p.distanceTo(c) < 2.3 && !(q.id === e.id && q.k === k))) return S;
  }
  return null;
}
KIND.riftdoors = (c, o, dir) => {
  const { sp, e } = c, a = e.model.tip(v3());
  fxImpact('rift', a, .5);
  if (!c.own) return;
  const mine = DOORS.filter(q => q.id === e.id), k = mine.length > 1 ? (mine[0].born < mine[1].born ? mine[0].k : mine[1].k) : mine.length ? 1 - mine[0].k : 0;
  const D = doorSpot(e, o, dir, sp.range, k);
  if (!D) {
    for (const s in e.build.slots) if (e.build.slots[s] === 'riftdoors') e.cd[s] = T + .25;
    if (e === me) ui.banner('', 'No room for a door there', 1);
    return;
  }
  bcast('door', [e.id, k, r2(D.p.x), r2(D.p.y), r2(D.p.z), +D.n.x.toFixed(3), +D.n.y.toFixed(3), +D.n.z.toFixed(3), r2(e.yaw), D.free ? 1 : 0]);
};
SHAPE.door = span(0, 9);
OWN.add('door').add('thru').add('banish');
EV.door = d => {
  const e = unit(d[0]);
  if (!e || e.school !== 'rift') return;
  const k = d[1] ? 1 : 0, old = DOORS.find(q => q.id === e.id && q.k === k);
  if (old) shutDoor(old);
  const D = Object.assign({ id: e.id, k, team: e.team, p: v3(d[2], d[3], d[4]), born: T, till: T + SPELLS.riftdoors.dur, on: 0 }, doorAxes(v3(d[5], d[6], d[7]), d[8]));
  D.m = tearMat(k, !!d[9]);
  D.m.uniforms.thin.value = 0;
  D.o = new THREE.Mesh(tearGeo(), D.m);
  D.o.position.copy(D.p);
  D.o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(D.r, D.u, D.n));
  D.o.scale.set(DW * 1.22, DH * 1.16, 1);
  D.o.renderOrder = 3;
  // loose pieces of the wall, hanging round the edge
  D.bits = new THREE.InstancedMesh(G.rock[1], lkMat('rfBit', () => new THREE.MeshStandardMaterial({ color: '#5a5470', roughness: .8 })), 12);
  D.bits.frustumCulled = false;
  D.bits.castShadow = false;
  scene.add(D.o, D.bits);
  DOORS.push(D);
  sfx('riftopen', D.p, 1.3, k ? .84 : 1);
  edgeSparks(D.p, D.n, DW, DH, 40, k);
  flash(doorAt(D, 0, 0, 1), DOOR_COL[k][0], 60, .5, 10);
  shakeAt(D.p, .2, 14);
};
function shutDoor(D) {
  const i = DOORS.indexOf(D);
  if (i < 0) return;
  DOORS.splice(i, 1);
  scene.remove(D.o, D.bits);
  D.bits.dispose();
  D.m.dispose();
  tear(D.p, D.n, DW * 1.2, DH * 1.15, .22, D.k, { inn: .001, out: .22 });
}
const _dm = new THREE.Matrix4(), _dQt = new THREE.Quaternion(), _ds = v3(), _dEu = new THREE.Euler();
EACH_FRAME.push(dt => {
  for (const D of [...DOORS]) {
    const e = ents.get(D.id);
    if (T > D.till || !e || e.school !== 'rift') { shutDoor(D); continue; }
    D.on = damp(D.on, 1, 7, dt);
    const m = D.m.uniforms, mate = mateOf(D);
    m.t.value = T + D.k * 9;
    m.o.value = D.on * (.96 + .02 * Math.sin(T * 2.3 + D.k)) * (T > D.till - 1 ? clamp(D.till - T, 0, 1) : 1);
    if (Math.random() < dt * (mate ? 16 : 7)) edgeSparks(D.p, D.n, DW, DH, 1, D.k);
    for (let i = 0; i < 12; i++) {
      const a = i * .5236 + T * .1 * (D.k ? -1 : 1), q = 1.04 + .05 * Math.sin(T * 1.2 + i * 2), z = .1 + .09 * Math.sin(T * .9 + i * 1.7), s = (.045 + (i * .37 % 1) * .06) * D.on;
      _dm.compose(doorAt(D, Math.cos(a) * DW * q, Math.sin(a) * DH * q, z), _dQt.setFromEuler(_dEu.set(T * .5 + i, i, T * .4)), _ds.setScalar(Math.max(.001, s)));
      D.bits.setMatrixAt(i, _dm);
    }
    D.bits.instanceMatrix.needsUpdate = true;
    holdLight(D, doorAt(D, 0, 0, .8), DOOR_COL[D.k][0], 9, 6);
  }
});
ON_CLEAR.push(() => { for (const D of DOORS.splice(0)) { scene.remove(D.o, D.bits); D.bits.dispose(); D.m.dispose(); } EATERS.length = 0; });

// ---- going through. Each machine does this for the wizards it moves
function doorWalk(e, dt) {
  if (T < (e.doorT || 0) || e.rig || e.minion || has(e, 'freeze') || has(e, 'float') || has(e, 'grab')) return;
  const mid = _dW.set(e.pos.x, e.pos.y + .9, e.pos.z);
  for (const D of DOORS) {
    if (T - D.born < .3 || Math.abs(D.p.x - e.pos.x) > 3 || Math.abs(D.p.z - e.pos.z) > 3) continue;
    const M = mateOf(D);
    if (!M || T - M.born < .3) continue;
    const [x, y, z] = doorLocal(D, mid), v = e.vel;
    if (isFloor(D)) { const h = e.pos.y - D.p.y; if (h < -.7 || h + Math.min(0, v.y * dt) > .16 || (x / DW) ** 2 + (y / DH) ** 2 > .7) continue; }
    else if (isCeil(D)) { const h = D.p.y - e.pos.y - PH; if (h < -.5 || h - Math.max(0, v.y * dt) > .16 || v.y <= 0 || (x / DW) ** 2 + (y / DH) ** 2 > .7) continue; }
    else if (z < -.3 || z > PR + .22 + Math.max(0, -v.dot(D.n) * dt) || Math.abs(x) > DW * .72 || Math.abs(y) > DH * .75 || v.dot(D.n) > -.8) continue;
    if (carrying(e)) { if (e === me) oom('Not while you carry the flag'); return; }
    passDoor(e, D, M);
    return;
  }
}
const _dW = v3();
function passDoor(e, D, M) {
  const from = e.pos.clone(), [x, y] = doorLocal(D, _dW.set(e.pos.x, e.pos.y + .9, e.pos.z)), v = turned(D, M, e.vel), out = v.dot(M.n), least = isFloor(M) ? 9 : isCeil(M) ? 1 : 4.5;
  if (out < least) v.addScaledVector(M.n, least - out);
  const p = doorAt(M, clamp(-x, -.4, .4), 0, isFloor(M) ? .12 : isCeil(M) ? PH + .15 : PR + .32);
  if (!isFloor(M) && !isCeil(M)) { p.y = M.p.y - .9 + (isFloor(D) || isCeil(D) ? 0 : clamp(y, -.6, .5)); const g = groundAt(p.x, p.z, p.y + 1); if (g > p.y) p.y = g; }
  e.pos.copy(p);
  pushOut(e.pos, PR, e.pos.y + STEP, e.pos.y + PH);
  e.vel.copy(v);
  if (e.dash) e.dash.v = turned(D, M, e.dash.v);
  e.g = false;
  e.gT = -9;
  e.jumps = 0;
  e.kbT = T + .25;      // the speed you fell with is yours to keep for a moment
  e.doorT = T + .3;
  // look out of the far door the way you looked into this one
  const pitch = e === me ? CAM.pitch : e.pitch, yaw = e === me ? CAM.yaw : e.yaw, d = turned(D, M, v3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))), flat = Math.hypot(d.x, d.z);
  const ny = flat > .2 ? Math.atan2(d.x, d.z) : Math.atan2(v.x, v.z) || yaw, np = clamp(Math.asin(clamp(d.y, -1, 1)), -1.2, 1.2);
  if (e === me) { CAM.yaw = ny; CAM.pitch = np; CAM.jump = 1; FX.chroma = Math.max(FX.chroma, .7); }
  e.yaw = ny;
  e.pitch = np;
  if (e.ai) e.ai.path = null;
  bcast('thru', [e.id, r2(from.x), r2(from.y), r2(from.z), r2(p.x), r2(p.y), r2(p.z)]);
}
SHAPE.thru = span(0, 6);
EV.thru = d => {
  // a flag never goes through a door. Nobody carrying one is let in, and if a slow connection lets it happen anyway, the flag stays on this side
  const f = ents.get(d[0]);
  if (f && isHost() && carrying(f)) dropFlag(f, v3(d[1], d[2], d[3]));
  for (const i of [1, 4]) { const p = v3(d[i], d[i + 1] + 1, d[i + 2]); burst(p, 16, { spd: [1, 4], life: [.3, .6], s0: .12, s1: .02, tile: 14, c: EL.rift.l, c2: [.45, .16, 1], hdr: 2.6, drag: 3, rad: .5 }); sfx('riftgo', p, i === 1 ? .7 : 1.1); }
};
const inTear = (x, y) => (x / DW) ** 2 + (y / DH) ** 2 < 1;
// a shot that meets a door comes out of the other one
function doorShot(s, to, dt) {
  if (T < (s.doorT || 0) || s.c.e.minion) return false;   // a summon's shots stay on their own side
  for (const D of DOORS) {
    if (Math.abs(D.p.x - s.p.x) > 6 || Math.abs(D.p.z - s.p.z) > 6) continue;
    const M = mateOf(D), a = doorLocal(D, s.p), b = doorLocal(D, to);
    if (!M || a[2] <= 0 || b[2] > .05 || a[2] - b[2] < 1e-5) continue;
    const k = clamp((a[2] - .05) / (a[2] - b[2]), 0, 1), x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k);
    if (!inTear(x, y)) continue;
    fxImpact('rift', doorAt(D, x, y, .1), .4);
    s.p.copy(doorAt(M, -x, y, .12));
    s.v.copy(turned(D, M, s.v));
    s.hit.clear();
    s.doorT = T + .08;
    if (s.sp.lock) s.prey = latch(s.c.e, s.p, s.v.clone().normalize(), s.sp.lock, s.sp.pick);   // a seeking shot looks again on this side
    if (!s.sp.fuse) s.life = Math.max(s.life, .7);
    if (s.tr) s.tr.p = null;
    to.copy(s.p).addScaledVector(s.v, dt * (1 - k));
    fxImpact('rift', s.p.clone(), .45);
    sfx('riftgo', s.p, .4, 1.5);
    return true;
  }
  return false;
}
// a straight line that may go through one pair of doors. Returns its pieces
function doorRay(o, dir, range) {
  const b = o.clone().addScaledVector(dir, range), f = ray(o, b), end = o.clone().lerp(b, f);
  for (const D of DOORS) {
    const M = mateOf(D), z0 = doorLocal(D, o)[2], dn = dir.dot(D.n);
    if (!M || z0 <= 0 || dn > -.02) continue;
    const L = z0 / -dn, p = o.clone().addScaledVector(dir, L), [x, y] = doorLocal(D, p);
    if (L > range * f + .4 || !inTear(x, y)) continue;
    const a = doorAt(M, -x, y, .1), d2 = turned(D, M, dir), c = a.clone().addScaledVector(d2, range - L);
    return [[o, p], [a, a.clone().lerp(c, ray(a, c))]];
  }
  return [[o, end]];
}

// ============================================================ MOVING OTHER PEOPLE
// d: [who does it, who is moved, to where]. The machine that moves them makes it so
SHAPE.banish = span(0, 4);
EV.banish = d => {
  const e = unit(d[0]), u = unit(d[1]);
  if (!e || !u || e.school !== 'rift' || u.team === e.team || !alive(u) || (body(u) ? has(u, 'safe') || has(u, 'encase') : UNIT[u.kind].fixed)) return;
  const a = midOf(u), p = v3(d[2], d[3], d[4]);
  if (p.distanceTo(u.pos) > 60) return;
  for (const q of [a, v3(p.x, p.y + .9, p.z)]) { fxImpact('rift', q, 1); sfx('riftgo', q, 1); }
  // moved by somebody else's rift: the flag stays where they were
  if (!u.minion && isHost() && carrying(u)) dropFlag(u, u.pos.clone());
  if (u.minion ? !drives(u) : !u.local) return;
  const from = u.pos.clone();
  u.pos.copy(p);
  u.vel.set(0, 0, 0);
  u.dash = null;
  u.leap = null;
  u.g = false;
  u.gT = -9;
  u.doorT = T + .3;
  if (u.ai) u.ai.path = null;
  if (u === me) startWarp(u, from, 'rift', { ghost: false });
};
// how far up somebody can be taken before they meet the roof
const headroom = (p, h) => Math.max(0, h * ray(v3(p.x, p.y + PH, p.z), v3(p.x, p.y + PH + h, p.z), .3) - .2);
const movable = u => body(u) || !UNIT[u.kind].fixed;
// the caster's machine waits for them to land, and then it hurts
function whenDown(c, u, amt) {
  const t0 = T;
  zones.push({ custom: true, step() {
    if (!alive(u)) return false;
    if (T - t0 < .4 || (!u.minion && !u.g && T - t0 < 4) || (u.minion && T - t0 < 1.1)) return true;
    shock(u.pos, 2.4, EL.rift.c, .35);
    fxImpact('rift', v3(u.pos.x, u.pos.y + .3, u.pos.z), 1.3, true);
    debris(u.pos, 7, 5, .15, '#8a7d90');
    sfx('land', u.pos, 1.6, .7);
    ctxHurt(c, u, amt, { kb: v3(0, 3, 0) });
    return false;
  } });
}

// ============================================================ THE SPELLS
// ---- Shortcut: gone from in front of you, back beside them
SHOT_STEP.shortcut = s => {
  if (s.skipped || s.age < s.sp.skip) return;
  s.skipped = 1;
  const d = s.v.clone().normalize(), u = aimedAt(s.c.e, s.p, d, s.sp.skipR, .997);   // the door only opens beside somebody the aim nearly touches: no more help than the Huntress gets
  tear(s.p.clone(), d, .5, .7, .35, 0);
  if (!u) return;
  const q = midOf(u), n = s.c.e.id * 1.7 + (s.c.e.skipN = (s.c.e.skipN || 0) + 1) * 2.4;
  for (let i = 0; i < 7; i++) {
    const a = n + i * .9, p = v3(q.x + Math.cos(a) * 3.2, q.y + .7, q.z + Math.sin(a) * 3.2);
    if (i < 6 && !los(q, p)) continue;
    if (i === 6) p.set(q.x, q.y + 1.6, q.z);
    const w = q.clone().sub(p).normalize();
    tear(p, w, .55, .8, .4, 1);
    sfx('riftgo', p, .6, 1.5);
    s.p.copy(p);
    s.v.copy(w).multiplyScalar(s.sp.speed * .8);
    s.life = .6;
    if (s.tr) s.tr.p = null;
    return;
  }
};

// ---- Cut the Air
function slitLine(a, b, w) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, c: { value: new THREE.Color(EL.rift.c) } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float k;uniform vec3 c;void main(){float y=abs(u.y-.5)*2.,t=(1.-k)*(1.-pow(abs(u.x-.5)*2.,6.))*(.7+.3*sin(u.x*60.)*sin(u.x*23.));if(y>t)discard;float e=y/max(t,.001);gl_FragColor=vec4(mix(vec3(1.),mix(c,vec3(.5,.2,1.),u.x),smoothstep(0.,.5,e))*(1.6+2.5*(1.-e)),1.);}' });
  m.own = true;
  const L = a.distanceTo(b), g = new THREE.Group();
  for (const r of [0, Math.PI / 2]) { const q = new THREE.Mesh(lkGeo('rfLg', () => new THREE.PlaneGeometry(1, 1).rotateY(-Math.PI / 2).translate(0, 0, .5)), m); q.rotation.z = r; g.add(q); }
  g.position.copy(a);
  g.lookAt(b);
  g.scale.set(w, w, L);
  addLive(g, .32, k => { m.uniforms.k.value = k; });
}
KIND.slit = (c, o, dir) => {
  const { sp, e } = c, L = doorRay(o, dir, sp.range), hit = new Set();
  L.forEach(([a, b], i) => {
    slitLine(i ? a : e.model.root.visible ? e.model.tip(v3()) : a, b, .5);
    for (let j = 0, n = a.distanceTo(b) * 1.5; j < n; j++) { const q = a.clone().lerp(b, Math.random()); P(q.x, q.y, q.z, rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), rnd(.2, .5), .06, .01, 14, j % 2 ? EL.rift.l : [.45, .16, 1], 1, { hdr: 3 }); }
    for (const u of foes(e.team)) if (!hit.has(u) && segUnit(a, b, u, sp.w) >= 0) { hit.add(u); fxImpact('rift', midOf(u), .9); ctxHurt(c, u, sp.dmg, { kb: away(u, a, 2, 1) }); }
  });
  const z = L[L.length - 1][1];
  fxImpact('rift', z.clone(), .6);
  sfx('snip', o, .55, 1.5);
};

// ---- Trapdoor
BURST_IN.trapdoor = (c, t, r, D) => {
  tear(v3(t.x, t.y + .07, t.z), v3(0, 1, 0), r, r, D + .55, 0, { inn: D * .9, out: .25 });
  const h = headroom(t, c.sp.up);
  after(D * .6, () => tear(v3(t.x, t.y + h + PH, t.z), v3(0, -1, 0), r, r, .9, 1));
  sfx('riftopen', t, 1, 1.2);
};
BURST_OUT.trapdoor = (c, t, r) => {
  shock(t, r * 1.3, EL.rift.c, .4);
  if (!c.own) return;
  // a moment later, so that the fall does not carry them out of reach of the blow itself
  after(.02, () => inRadius(c, t, r, u => { if (!movable(u)) return; const h = headroom(u.pos, c.sp.up); if (h > 1.5) { bcast('banish', [c.e.id, u.id, r2(u.pos.x), r2(u.pos.y + h), r2(u.pos.z)]); whenDown(c, u, c.sp.dmg * .6); } }, 4));
};

// ---- From All Sides
KIND.manydoors = (c, o, dir, t) => {
  const { sp, e } = c, g = groundAt(t.x, t.z, t.y + 1.5, .1), m = v3(t.x, (g > -5 ? g : t.y) + 1.1, t.z), c2 = Object.assign({}, c, { sp: Object.assign({}, sp, { r: .3, look: 'riftshard', count: 1, home: .5 }) });
  if (g > -5) { groundZone(v3(t.x, g, t.z), 1.6, 'rift', .6); runeCircle(v3(t.x, g, t.z), EL.rift.c, sp.r, 1.1); }
  sfx('riftopen', m, 1, 1.4);
  for (let i = 0; i < sp.n; i++) {
    const a = i / sp.n * 6.283 + .3, p = v3(m.x + Math.cos(a) * sp.r, m.y + .5 + (i % 3) * .75, m.z + Math.sin(a) * sp.r), w = m.clone().sub(p).normalize(), f = ray(m, p, .1);
    if (f < 1) p.lerpVectors(m, p, Math.max(.2, f - .08));
    after(.12 + i * .035, () => tear(p, w, .55, .8, .75, i % 2));
    after(.42 + i * .05, () => {
      let b = null, bd = sp.r + 1.5;
      for (const u of foes(e.team)) { const D = midOf(u).distanceTo(m); if (D < bd) { bd = D; b = u; } }
      addShot(c2, p.clone().addScaledVector(w, .3), (b ? midOf(b).sub(p).normalize() : w.clone()).multiplyScalar(sp.speed), i);
      const s = shots[shots.length - 1];
      s.life = .5;
      sfx('rift_c', p, .6, .9 + i * .06);
    });
  }
};

// ---- Long Arm
KIND.longarm = (c, o, dir) => {
  const { sp, e } = c, u = aimedAt(e, o, dir, sp.range, .88), near = o.clone().addScaledVector(dir, .5), glove = lkMat('rfGl', () => new THREE.MeshStandardMaterial({ color: '#2a1a55', roughness: .45, metalness: .3, emissive: EL.rift.c, emissiveIntensity: .35 }));
  tear(near, dir.clone().negate(), .45, .6, .5, 0);
  const q = u ? midOf(u) : o.clone().addScaledVector(dir, 5), back = flatDir(v3(q.x - e.pos.x, 0, q.z - e.pos.z)), from = q.clone().addScaledVector(back, 2.2), w = back.clone().negate(), f = ray(q, from, .15);
  from.lerpVectors(q, from, Math.max(.3, f - .05));
  tear(from, w, 1.05, 1.2, .75, 1);
  sfx('riftopen', from, .8, 1.5);
  const h = makeHand(1, 0, glove), D = .7;
  addLive(h.g, D, k => {
    const s = k * D, out = s < .16 ? 0 : s < .26 ? Math.sin((s - .16) / .1 * 1.571) : 1 - THREE.MathUtils.smoothstep(s, .42, .68);
    h.g.position.copy(from).addScaledVector(w, -.6 + out * 2.1);
    handTurn(h.g.quaternion, w, UPV);
    h.g.scale.setScalar(Math.max(.01, 1.7 * Math.min(1, out * 4)));
    h.pose('fist', 0);
  });
  after(.24, () => {
    const p = u ? midOf(u) : q;
    if (!u || !alive(u)) return;
    fxImpact('rift', p, 1.5, true);
    sfx('punch_i', p, 1.8, .7);
    wave(p, .7, .35);
    shakeAt(p, .4, 18);
    ctxHurt(c, u, sp.dmg, { kb: w.clone().multiplyScalar(sp.kb).setY(5) });
  });
};

// ---- Swap Places
KIND.swapplaces = (c, o, dir) => {
  const { sp, e } = c;
  let u = aimedAt(e, o, dir, sp.range, .9);
  if (u && !movable(u)) u = null;
  if (!u) { fxImpact('rift', e.model.tip(v3()), .6); if (e === me) ui.banner('', 'Aim at somebody to swap with them', 1.2); return; }
  const a = e.pos.clone(), b = u.pos.clone(), f = flatDir(v3(b.x - a.x, 0, b.z - a.z));
  tear(v3(a.x, a.y + 1, a.z), f, .9, 1.3, .5, 0);
  tear(v3(b.x, b.y + 1, b.z), f, .9, 1.3, .5, 1);
  sfx('riftopen', a, 1, 1.3);
  rayMesh(v3(a.x, a.y + 1, a.z), v3(b.x, b.y + 1, b.z), .06, 'rift', .3);
  if (!c.own || has(u, 'safe') || has(u, 'encase')) return;
  if (carrying(e)) { if (e === me) oom('Not while you carry the flag'); return; }
  bcast('banish', [e.id, u.id, r2(a.x), r2(a.y + .05), r2(a.z)]);
  e.pos.copy(b);
  e.pos.y += .05;
  e.vel.set(0, 0, 0);
  e.g = false;
  startWarp(e, a, 'rift', { ghost: false, turn: Math.PI });   // you turn to face them on the way
  ctxHurt(c, u, sp.dmg);
};

// ---- Slam the Door
function greatDoor() {
  return lkGeo('rfGd', () => {
    const g = new THREE.Group(), wood = pbr('wood', '#6a4a30'), iron = pbr('metal', '#3b3a48'), lit = gm(EL.rift.c, 3), add = (q, m, x, y, z) => { const o = new THREE.Mesh(q, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    for (let i = 0; i < 6; i++) add(new RoundedBoxGeometry(.31, .16, 2.05 - Math.abs(i - 2.5) * .1, 2, .02), wood, (i - 2.5) * .32, 0, 0);
    for (const z of [-.62, .62]) { add(new RoundedBoxGeometry(1.95, .22, .16, 2, .02), iron, 0, 0, z); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) add(new THREE.SphereGeometry(.045, 10, 7), iron, (i - 3) * .29, s * .11, z); }
    for (const s of [-1, 1]) add(new RoundedBoxGeometry(.13, .24, 2.1, 2, .02), iron, s * .98, 0, 0);
    for (const s of [-1, 1]) { add(new THREE.TorusGeometry(.16, .035, 8, 26).rotateX(Math.PI / 2), iron, .55, s * .15, 0); add(new THREE.ExtrudeGeometry(riftTear(.09, .2), { depth: .02, bevelEnabled: false }).rotateX(Math.PI / 2), lit, -.1, s * .1 + (s > 0 ? .02 : 0), 0); }
    bake(g);
    return g;
  });
}
BURST_IN.slamdoor = (c, t, r, D) => {
  const h = Math.min(8, headroom(t, 8) + PH), top = v3(t.x, t.y + h, t.z), d = greatDoor().clone(), stay = .55, end = D + stay;
  tear(top, v3(0, -1, 0), r * 1.35, r * 1.35, D + .1, 0, { inn: .25 });
  sfx('riftopen', top, 1.2, .7);
  d.rotation.y = c.e.yaw || 0;
  addLive(d, end, k => {
    const s = k * end, f = clamp((s - D * .55) / (D * .45), 0, 1), out = clamp((s - D - stay + .25) / .25, 0, 1), q = Math.max(0, 1 - (s - D) * 7) * Math.sin((s - D) * 50) * .05;
    d.visible = s > D * .3;
    d.position.set(t.x, lerp(top.y - .3, t.y + .14, f * f * f) - out * .5, t.z);
    d.rotation.x = f >= 1 ? q : .12 * Math.sin(s * 9) * (1 - f);
    d.scale.setScalar(Math.max(.01, r * .98 * Math.min(1, (s - D * .3) * 8) * (1 - out * .3)));
  });
};
BURST_OUT.slamdoor = (c, t, r) => {
  sfx('doorslam', t, 2);
  shakeAt(t, .9, 40);
  wave(v3(t.x, t.y + .6, t.z), 1.3, .5);
  shock(t, r * 1.7, EL.rift.c, .5);
  decal(t, r * 1.1, 'rift', 11);
  debris(t, 14, 8, .22, '#6a4a30');
  burst(v3(t.x, t.y + .3, t.z), 24, { spd: [4, 11], flat: .12, life: [.6, 1.2], s0: .7, s1: 2.2, tile: 2, c: [.42, .36, .4], a: .5, add: 0, drag: 2.6 });
};

// ---- Swallow
const EATERS = [];
function eaten(s, a, b) {
  for (const E of EATERS) {
    if (E.team === s.team || T > E.u) continue;
    const za = _a.subVectors(a, E.p).dot(E.n), zb = _b.subVectors(b, E.p).dot(E.n);
    if (za < -.25 && zb < -.25 || za > 1.1 && zb > .1) continue;
    const k = clamp(za / ((za - zb) || 1e-6), 0, 1), q = _c.lerpVectors(a, b, k);
    if (q.distanceTo(E.p) > E.r) continue;
    b.copy(q);
    E.n0++;
    E.hit = 1;
    s.caught = true;
    fxImpact('rift', q.clone(), .8);
    sfx('riftgo', q, .8, 1.2 + E.n0 * .07);
    return true;
  }
  return false;
}
KIND.swallow = c => {
  const { sp, e } = c, E = { team: e.team, p: v3(), n: v3(0, 0, 1), r: sp.r * (1 + .06 * (c.rk - 1)), u: T + sp.dur, n0: 0, hit: 0 };
  const place = () => { const y = e.yaw, p = e.pitch || 0; E.n.set(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)); E.p.set(e.pos.x, e.pos.y + 1.15, e.pos.z).addScaledVector(E.n, 1.35); };
  place();
  if (!DRY.on) EATERS.push(E);
  sfx('riftopen', E.p, 1.2, .9);
  tear(E.p, E.n, E.r, E.r, sp.dur, 1, { step(q, s, dt) { E.hit = Math.max(0, E.hit - dt * 5); place(); q.position.copy(E.p); q.lookAt(_a.copy(E.p).add(E.n)); q.rotateZ(s * 1.5); const z = E.r * (1 + E.hit * .12) * (seeFp(e) ? .8 : 1); q.scale.set(z, z, 1); q.visible = !e.dead; } });
  zones.push({ c, custom: true, u: E.u, step(dt) {
    if (e.dead) { E.u = 0; EATERS.splice(EATERS.indexOf(E) >>> 0, 1); return false; }
    // the air in front runs down it
    if (Math.random() < dt * 40) { const a = rnd(6.283), r = E.r * rnd(.6, 1.2), q = v3(Math.cos(a) * r, Math.sin(a) * r, 0).applyQuaternion(_dQt.setFromUnitVectors(_ds.set(0, 0, 1), E.n)).add(E.p).addScaledVector(E.n, 1); P(q.x, q.y, q.z, (E.p.x - q.x) * 3, (E.p.y - q.y) * 3, (E.p.z - q.z) * 3, .32, .07, .02, 14, EL.rift.l2, 1, { hdr: 2.4 }); }
    if (T < this.u) return true;
    const i = EATERS.indexOf(E);
    if (i >= 0) EATERS.splice(i, 1);
    if (!c.own) return false;
    const n = Math.min(sp.most, E.n0);
    if (e === me) ui.banner('', n ? 'Returned ' + n : 'Nothing to give back', 1);
    for (let j = 0; j < n; j++) after(j * .07, () => { if (e.dead || MS.ph !== 'fight') return; const a = e === me ? aim() : { dir: E.n.clone(), t: E.p.clone().addScaledVector(E.n, 30) }; castAt(e, SPELLS.spitback, c.rk, a.dir, a.t); });
    return false;
  } });
};

// ---- Elsewhere
KIND.elsewhere = c => {
  const { sp, e } = c, p = v3(e.pos.x, e.pos.y + 1, e.pos.z), f = v3(Math.sin(e.yaw), 0, Math.cos(e.yaw));
  tear(p, f, .95, 1.35, .5, 0);
  fxImpact('rift', p, 1.4);
  sfx('riftgo', p, 1.4, .7);
  for (const n of ['burn', 'poison', 'bleed', 'slow', 'root', 'heavy', 'blind', 'laugh', 'grab', ...NEW_AILS]) delete e.st[n];
  e.st.hidden = { u: T + sp.dur, v: 1 };
  e.st.safe = { u: T + sp.dur, v: 1 };
  zones.push({ c, custom: true, u: T + sp.dur, step(dt) {
    if (e.dead) return false;
    if (Math.random() < dt * 20 && has(e, 'safe')) P(e.pos.x + rnd(-.3, .3), e.pos.y + rnd(.2, 1.6), e.pos.z + rnd(-.3, .3), 0, .3, 0, .5, .05, .01, 14, [.45, .16, 1], .7, { hdr: 2 });
    if (T < this.u) return true;
    const q = v3(e.pos.x, e.pos.y + 1, e.pos.z);
    tear(q, v3(Math.sin(e.yaw), 0, Math.cos(e.yaw)), .95, 1.35, .45, 1);
    sfx('riftgo', q, 1.2, 1.2);
    healFx(e);
    if (c.own) giveHeal(e, e, sp.heal * c.pw);
    return false;
  } });
};

// ---- Folded Space: panes of somewhere else, turning round you
CAST_FX.foldedspace = c => {
  const { sp, e } = c, g = new THREE.Group(), L = [];
  for (let i = 0; i < 6; i++) { const m = tearMat(i % 2), o = new THREE.Mesh(tearGeo(), m); o.scale.set(.36, .62, 1); g.add(o); L.push([o, m]); }
  addLive(g, sp.dur, (k, dt) => {
    const s = k * sp.dur;
    g.visible = e.shieldU > T && e.shield > 0 && !e.dead && !seeFp(e);
    g.position.copy(e.model.root.position);
    L.forEach(([o, m], i) => { const a = T * 1.3 * (i % 2 ? -1 : 1) + i * 1.047; o.position.set(Math.cos(a) * 1.05, 1.05 + .4 * Math.sin(T * 1.4 + i * 2), Math.sin(a) * 1.05); o.rotation.y = Math.PI / 2 - a; m.uniforms.t.value += dt; m.uniforms.o.value = Math.min(1, s * 5, (sp.dur - s) * 5); });
  });
};
CAST_FX.sidestep = (c, o, dir, t) => {
  const p = v3(c.e.pos.x, c.e.pos.y + 1, c.e.pos.z), q = v3(t.x, t.y + 1, t.z), f = flatDir(dir);
  tear(p, f, .95, 1.4, .5, 0);
  tear(q, f, .95, 1.4, .55, 1);
  sfx('riftgo', q, 1.2);
};

// ============================================================ THE WRONG TRAIN
// Cuts a material off at two planes, each a direction and a distance. Three.js can do that too, but only builds the shader for it as the train is drawn, and everything waits for it
function cutOff(m, cut, was = m.onBeforeCompile, key = m.customProgramCacheKey()) {
  m.uncut = [was, key];
  m.onBeforeCompile = (s, r) => {
    was.call(m, s, r);
    s.uniforms.uCut = { value: cut };
    s.vertexShader = 'varying vec3 vCut;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvCut=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = 'varying vec3 vCut;\nuniform vec4 uCut[2];\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', 'if(dot(vCut,uCut[0].xyz)<uCut[0].w||dot(vCut,uCut[1].xyz)<uCut[1].w)discard;');
  };
  m.customProgramCacheKey = () => 'cut' + key;
}
const cutAt = (q, n, p) => q.set(n.x, n.y, n.z, n.dot(p));
function trainOf() {
  return lkGeo('rfTrain', () => {
    const M = { body: pbr('metal', '#1f4a3a'), black: pbr('metal', '#22222a'), brass: new THREE.MeshStandardMaterial({ color: '#d9a441', metalness: .9, roughness: .25, emissive: '#6a4408', emissiveIntensity: .3 }), red: new THREE.MeshStandardMaterial({ color: '#a3202c', roughness: .4, metalness: .3 }), lamp: gm('#fff2c0', 9), win: gm('#ffc46a', 2.4), cream: new THREE.MeshStandardMaterial({ color: '#e6d6b0', roughness: .6 }) };
    const cut = [new THREE.Vector4(), new THREE.Vector4()];
    for (const m of Object.values(M)) cutOff(m, cut);
    const car = () => { const g = new THREE.Group(); g.add2 = (q, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(q, m); o.position.set(x, y, z); o.castShadow = true; o.frustumCulled = false; g.add(o); return o; }; return g; }, wheel = (g, x, z, r, big) => { const o = new THREE.Group(); const t = new THREE.Mesh(new THREE.TorusGeometry(r, .09, 8, 30).rotateY(Math.PI / 2), M.red); o.add(t); for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(.06, r * 2, .07), M.red); s.rotation.x = i * .3927; o.add(s); } const h = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .2, 14).rotateZ(Math.PI / 2), M.brass); o.add(h); o.position.set(x, r + .04, z); o.traverse(q => { q.frustumCulled = false; }); g.add(o); g.wheels.push([o, r]); };
    // the engine, nose along +z, seven metres long
    const e = car(); e.wheels = [];
    e.add2(new THREE.CylinderGeometry(1.05, 1.05, 4.6, 34).rotateX(Math.PI / 2), M.body, 0, 2.25, .9);
    for (const z of [-1.2, -.2, .8, 1.8, 2.8]) e.add2(new THREE.TorusGeometry(1.06, .05, 8, 40), M.brass, 0, 2.25, z);
    e.add2(new THREE.CylinderGeometry(1.1, 1.1, .5, 34).rotateX(Math.PI / 2), M.black, 0, 2.25, 3.3);
    e.add2(new THREE.SphereGeometry(.92, 26, 14).scale(1, 1, .3), M.black, 0, 2.25, 3.55);
    e.add2(lathe([[.34, 0], [.3, .7], [.42, 1.1], [.56, 1.25], [.5, 1.32], [.36, 1.3]], 26), M.black, 0, 3.15, 2.7);
    e.add2(new THREE.SphereGeometry(.4, 20, 14), M.brass, 0, 3.3, 1.2);
    e.add2(new THREE.SphereGeometry(.33, 20, 14), M.brass, 0, 3.3, .1);
    e.add2(new THREE.CylinderGeometry(.34, .4, .4, 22).rotateX(Math.PI / 2), M.brass, 0, 3.35, 3.35);
    e.add2(new THREE.SphereGeometry(.29, 20, 12).scale(1, 1, .5), M.lamp, 0, 3.35, 3.55);
    e.add2(new RoundedBoxGeometry(2.5, 2.5, 1.9, 3, .1), M.body, 0, 2.75, -2.2);
    e.add2(new RoundedBoxGeometry(2.9, .16, 2.4, 2, .06), M.black, 0, 4.08, -2.2);
    for (const s of [-1, 1]) { e.add2(new RoundedBoxGeometry(.06, .8, .95, 1, .02), M.win, s * 1.25, 3.2, -2.2); e.add2(new RoundedBoxGeometry(.4, .16, 6.2, 2, .04), M.red, s * 1.05, 1.5, .3); }
    e.add2(new RoundedBoxGeometry(1.9, .5, 6.6, 2, .05), M.black, 0, 1.15, .2);
    // the cowcatcher
    for (let i = -4; i <= 4; i++) { const q = e.add2(new THREE.BoxGeometry(.1, .1, 1.5), i % 2 ? M.brass : M.red, i * .27, .55, 4.15 - Math.abs(i) * .14); q.rotation.x = .62; }
    for (const s of [-1, 1]) { for (const z of [-2.2, -.7, .8]) wheel(e, s * 1.12, z, .78); for (const z of [2.2, 3.2]) wheel(e, s * 1.12, z, .42); }
    const rods = [-1, 1].map(s => e.add2(new RoundedBoxGeometry(.09, .14, 3.5, 2, .03), M.brass, s * 1.3, .82, -.7));
    e.rods = rods;
    // two carriages of people who did not expect this
    const cars = [e];
    for (let n = 0; n < 2; n++) {
      const k = car(); k.wheels = [];
      k.add2(new RoundedBoxGeometry(2.5, 2.3, 6.4, 3, .12), n ? M.body : M.red, 0, 2.35, 0);
      k.add2(new RoundedBoxGeometry(2.52, .7, 6.42, 2, .05), M.cream, 0, 2.95, 0);
      k.add2(new THREE.CylinderGeometry(1.35, 1.35, 6.5, 26, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).scale(1, .45, 1), M.black, 0, 3.45, 0);
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.add2(new RoundedBoxGeometry(.06, .62, .82, 1, .02), M.win, s * 1.25, 2.95, (i - 2) * 1.2);
      k.add2(new RoundedBoxGeometry(1.8, .4, 6.8, 2, .05), M.black, 0, 1.05, 0);
      for (const s of [-1, 1]) for (const z of [-2.3, -1.2, 1.2, 2.3]) wheel(k, s * 1.1, z, .48);
      cars.push(k);
    }
    for (const q of rods) q.userData.keep = true;   // these go round with the wheels
    const g = new THREE.Group();
    cars.forEach((k, i) => { k.position.z = [-4.6, -12.2, -19.4][i]; g.add(k); });
    bake(g);   // 290 pieces become about 70
    g.traverse(q => { q.frustumCulled = false; });
    return { g, cars, cut, L: 23 };
  });
}
// A train nobody is using. Every train on the move has its own materials, because where it is cut off belongs to the material
const TRAINS = [];
function spareTrain() {
  if (!TRAINS.length) TRAINS.push(trainOf());
  const free = TRAINS.find(q => !q.g.parent);
  if (free) return free;
  const T0 = TRAINS[0], g = T0.g.clone(), cut = [new THREE.Vector4(), new THREE.Vector4()], from = [], to = [], mats = new Map();
  T0.g.traverse(q => from.push(q));
  g.traverse(q => to.push(q));
  const twin = q => to[from.indexOf(q)];
  for (const q of to) {
    if (!q.isMesh) continue;
    if (!mats.has(q.material)) {
      const m = q.material.clone();
      cutOff(m, cut, ...q.material.uncut);
      mats.set(q.material, m);
    }
    q.material = mats.get(q.material);
  }
  const cars = T0.cars.map(k => { const n = twin(k); n.wheels = k.wheels.map(([w, r]) => [twin(w), r]); return n; });
  cars[0].rods = T0.cars[0].rods.map(twin);
  const N = { g, cars, cut, L: T0.L };
  TRAINS.push(N);
  return N;
}
KIND.wrongtrain = (c, o, dir, t) => {
  const { sp, e } = c, f = flatDir(dir), g0 = groundAt(t.x, t.z, t.y + 1.5, .1), y = g0 > -5 ? g0 : e.pos.y, half = sp.len / 2, mid = v3(t.x, y + 2.3, t.z);
  const back = Math.max(3, half * ray(mid, mid.clone().addScaledVector(f, -half), .6) - .6), on = Math.max(3, half * ray(mid, mid.clone().addScaledVector(f, half), .6) - .6), A = mid.clone().addScaledVector(f, -back), B = mid.clone().addScaledVector(f, on), L = back + on;
  A.y = B.y = y;
  const run = (L + 24) / sp.speed, hit = new Set(), side = v3(f.z, 0, -f.x);
  // where it is going to be: two rails and a lot of light
  const lane = new THREE.Mesh(lkGeo('rfLane', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, a: { value: 0 }, L: { value: L }, c: { value: new THREE.Color(EL.rift.c) } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t,a,L;uniform vec3 c;void main(){float x=abs(u.x-.5)*2.,z=(1.-u.y)*L;float rail=smoothstep(.05,.02,abs(x-.5)),tie=step(.62,fract(z*.8))*step(x,.68)*.28,edge=smoothstep(.93,.99,x),go=smoothstep(.75,1.,sin(z*.55-t*13.)*.5+.5)*.35*(1.-x);gl_FragColor=vec4(c*(rail*1.6+tie+edge*1.4+go+.05)*a,1.);}' }));
  lane.material.own = true;
  lane.position.set((A.x + B.x) / 2, y + .1, (A.z + B.z) / 2);
  lane.rotation.y = Math.atan2(f.x, f.z);
  lane.scale.set(sp.w, 1, L);
  lane.renderOrder = 10;
  addLive(lane, sp.delay + run, k => { const s = k * (sp.delay + run); lane.material.uniforms.t.value = s; lane.material.uniforms.a.value = Math.min(1, s * 4) * Math.min(1, (sp.delay + run - s) * 3); });
  tear(v3(A.x, y + 2.4, A.z), f, 2.9, 3, sp.delay + run * .85, 0, { inn: .5, out: .3 });
  after(sp.delay * .6, () => tear(v3(B.x, y + 2.4, B.z), f.clone().negate(), 2.9, 3, sp.delay * .4 + run, 1, { inn: .35, out: .3 }));
  sfx('riftopen', A, 2, .6);
  after(.25, () => sfx('whistle', A, 2.2));
  if (DRY.on) { addLive(trainOf().g.clone(), 1); return; }   // a copy, because the real one may be on its way across the arena
  after(sp.delay, () => { sfx('traingo', mid, 2.6); shakeAt(mid, .5, 60); });
  const TR = spareTrain(), g = TR.g;
  cutAt(TR.cut[0], f, v3(A.x, 0, A.z).addScaledVector(f, .05));
  cutAt(TR.cut[1], f.clone().negate(), v3(B.x, 0, B.z).addScaledVector(f, -.05));
  g.rotation.set(0, Math.atan2(f.x, f.z), 0);
  const place = s => { g.position.set(A.x + f.x * s, y, A.z + f.z * s); };
  place(-5);
  g.visible = false;
  let puff = 0;
  addLive(g, sp.delay + run, (k, dt) => {
    const s = k * (sp.delay + run) - sp.delay;
    g.visible = s > 0;
    if (s <= 0) return;
    place(s * sp.speed);
    for (const q of TR.cars) for (const [w, r] of q.wheels) w.rotation.x = s * sp.speed / r;
    TR.cars[0].rods.forEach((q, i) => { const a = -s * sp.speed / .78 + i * 1.571; q.position.y = .82 - Math.cos(a) * .42; q.position.z = -.7 + Math.sin(a) * .42; });
    const nose = s * sp.speed;
    shakeAt(v3(A.x + f.x * nose, y, A.z + f.z * nose), dt * 5, 30);
    puff += dt;
    if (nose < L + 1) {
      holdLight(g, v3(A.x + f.x * (nose + 2), y + 3.3, A.z + f.z * (nose + 2)), '#ffe2a0', 160, 24);
      const cx = A.x + f.x * (nose - 1.9), cz = A.z + f.z * (nose - 1.9);
      while (puff > .02) { puff -= .02; P(cx + rnd(-.3, .3), y + 4.6, cz + rnd(-.3, .3), rnd(-1, 1), rnd(3, 6), rnd(-1, 1), rnd(.9, 1.6), .7, 2.6, 2, [.62, .6, .66], .55, { add: .05, drag: 1.4 }); for (const q of [-1, 1]) P(A.x + f.x * nose + side.x * q * 1.15, y + .15, A.z + f.z * nose + side.z * q * 1.15, side.x * q * rnd(2, 6), rnd(1, 5), side.z * q * rnd(2, 6), rnd(.2, .45), .05, .01, 1, [1, .8, .4], 1, { hdr: 5, str: .12, grav: 10 }); }
    }
    for (const u of foes(e.team)) {
      if (hit.has(u)) continue;
      const x = u.pos.x - A.x, z = u.pos.z - A.z, a = x * f.x + z * f.z, b = x * side.x + z * side.z;
      if (a > nose + .8 || a < nose - TR.L || a < -.5 || a > L + .5 || Math.abs(b) > sp.w / 2 + (u.r || PR) * .6 || u.pos.y > y + sp.h - .6 || u.pos.y < y - 2.5) continue;
      hit.add(u);
      const p = midOf(u);
      fxImpact('rift', p, 2, true);
      sfx('punch_i', p, 2, .5);
      wave(p, 1, .4);
      ctxHurt(c, u, sp.dmg, { kb: v3(f.x * 19 + side.x * Math.sign(b || 1) * 7, 9, f.z * 19 + side.z * Math.sign(b || 1) * 7) });
    }
  });
};

// ============================================================ NOWHERE
KIND.nowhere = (c, o, dir, t) => {
  const { sp, e } = c, r = sp.r * (1 + .06 * (c.rk - 1)), h = headroom(t, sp.up);
  groundZone(t, r, 'rift', sp.delay + .1);
  runeCircle(t, EL.rift.c, r, sp.delay + .3);
  sfx('riftopen', t, 2.2, .5);
  tear(v3(t.x, t.y + .09, t.z), v3(0, 1, 0), r, r, sp.delay + 1, 0, { inn: sp.delay, out: .6 });
  // the light runs in from the edges while it opens
  zones.push({ custom: true, u: T + sp.delay, force: pullForce(c, t, r, 3.2), step(dt) {
    for (let i = 0; i < (Q ? 5 : 2); i++) { const a = rnd(6.283), q = r * rnd(.9, 1.5), l = .5; P(t.x + Math.cos(a) * q, t.y + rnd(.2, 2.5), t.z + Math.sin(a) * q, -Math.cos(a) * q / l, -2, -Math.sin(a) * q / l, l, .12, .03, 14, i % 2 ? EL.rift.l : [.45, .16, 1], 1, { hdr: 3, str: .05 }); }
    shakeAt(t, dt * 2, 40);
    return T < this.u;
  } });
  // the way out opens first, as wide as the circle, so nobody is ever seen up there without it. It stays until they have dropped
  after(sp.delay - .4, () => {
    const top = v3(t.x, t.y + h + PH + .7, t.z);   // clear of their heads
    tear(top, v3(0, -1, 0), r, r, .4 + sp.away + .5, 1, { inn: .3 });
    sfx('riftopen', top, 1.6, .9);
  });
  after(sp.delay, () => {
    sfx('riftgo', t, 2.4, .6);
    sfx('boom', t, 1.2, .7);
    wave(v3(t.x, t.y + 1, t.z), 2, .8);
    shock(t, r * 1.4, EL.rift.c, .7);
    shock(t, r, '#a45cff', .5);
    decal(t, r, 'rift', 16);
    flash(v3(t.x, t.y + 2, t.z), EL.rift.c, 300, .6, 26);
    burst(v3(t.x, t.y + .5, t.z), 60, { spd: [2, 9], flat: .4, up: 9, life: [.6, 1.3], s0: .13, s1: .02, tile: 14, c: EL.rift.l, c2: [.45, .16, 1], hdr: 3, rad: r * .6, drag: 1 });
    if (!c.own) return;
    inRadius(c, t, r, u => {
      if (movable(u) && h > 1.5) bcast('banish', [e.id, u.id, r2(u.pos.x), r2(u.pos.y + h), r2(u.pos.z)]);
      ctxHurt(c, u, sp.dmg, { st: ['float', sp.away, 1] });
      after(sp.away, () => whenDown(c, u, sp.dmg2));
    }, 5);
  });
};

Object.assign(BOT_USE, {
  slit: (e, t, s, dist) => dist < s.range,
  manydoors: (e, t, s, dist) => dist < 28,
  longarm: (e, t, s, dist) => dist < s.range * .9,
  swapplaces: (e, t, s, dist) => dist < 24 && dist > 6 && Math.random() < .4,
  swallow: e => shots.some(q => q.team !== e.team && q.p.distanceTo(e.pos) < 11),
  elsewhere: (e, t, s, dist, low) => e.hp < e.maxHp * .4,
  riftdoors: () => false,
  wrongtrain: (e, t, s, dist) => dist < 26,
  nowhere: (e, t, s, dist) => dist < 26
});
GROUNDED.add('nowhere').add('wrongtrain');
