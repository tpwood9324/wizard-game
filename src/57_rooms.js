// ============================================================ SPAWN ROOMS: a walled room where a team comes back
// Each doorway holds a barrier that no spell crosses, from either side. Whoever came back in the room is safe until they
// walk out. After that the barrier is a wall to them, and stays one until they fall and come back again.
// stay: seconds before somebody is walked out. after: seconds of protection outside, or until they attack
const HAVEN = { stay: 10, after: 1.5, thru: false, told: false };
const VEIL_FRONT = 6.4, VEIL_SIDE = 3.2, VEIL_H = 3.3;
// the hatch in the roof, over a jump pad. half: half its width. up: how fast the pad throws. air: the longest the protection lasts on the way down
const HATCH = { half: 1.4, up: 22, air: 2.5 };

// S: one team's half, see 56_kit.js. The room stands on a platform made by S.home, whose middle is at z and whose top is at y
function havenRoom(S, z, y, w, d) {
  const h = 4.4, thick = .6, front = z - d / 2 + thick / 2, back = z + d / 2, side = w / 2 - thick / 2, doorZ = z + 1;
  // the front wall, either side of the big doorway and over it
  const part = w / 2 - VEIL_FRONT / 2;
  S.box(-(VEIL_FRONT / 2 + part / 2), y, front, part, h, thick);
  S.box(VEIL_FRONT / 2 + part / 2, y, front, part, h, thick);
  S.box(0, y + VEIL_H, front, VEIL_FRONT, h - VEIL_H, thick);
  // the side walls, each with a smaller doorway
  const z0 = z - d / 2 + thick, z1 = doorZ - VEIL_SIDE / 2, z2 = doorZ + VEIL_SIDE / 2;
  for (const s of [-1, 1]) {
    S.box(s * side, y, (z0 + z1) / 2, thick, h, z1 - z0);
    S.box(s * side, y, (z2 + back) / 2, thick, h, back - z2);
    S.box(s * side, y + VEIL_H, doorZ, thick, h - VEIL_H, VEIL_SIDE);
  }
  // the roof: steep, and sloping to the front, so nobody can wait on top for whoever walks out below. See offRoof
  const rd = d + .6, rz = z - .3 - rd / 2, steps = 6, rise = 2.4, W2 = w / 2 + .3, hz = z + 1.4, a = hz - HATCH.half - rz, b = hz + HATCH.half - rz;   // a and b: how far back the hatch begins and ends
  // left of the hatch, right of it, in front and behind: x from, x to, depth from, depth to
  const parts = [[-W2, -HATCH.half, 0, rd], [HATCH.half, W2, 0, rd], [-HATCH.half, HATCH.half, 0, a], [-HATCH.half, HATCH.half, b, rd]];
  for (const [x0, x1, d0, d1] of parts) {
    S.box((x0 + x1) / 2, y + h, rz + (d0 + d1) / 2, x1 - x0, .4, d1 - d0);
    for (let i = 0; i < steps - 1; i++) {
      const from = Math.max(d0, (i + 1) * rd / steps);
      if (from < d1) W.cols.push(boxCol(S.m * (x0 + x1) / 2, y + h + .4, S.m * (rz + (from + d1) / 2), x1 - x0, (i + .5) * rise / steps, d1 - from));
    }
    const side = new THREE.Shape([[d0, 0], [d1, 0], [d1, rise * d1 / rd], [d0, rise * d0 / rd]].map(q => new THREE.Vector2(...q)));
    S.slab(new THREE.ExtrudeGeometry(side, { depth: x1 - x0, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(x1, 0, 0), y + h + .4, rz);
  }
  S.vent(0, y, hz, HATCH.up);
  W.pads[W.pads.length - 1].aim = v3(0, 0, -S.m);   // its arrows point to the front, over the gallery
  // a line of light over each doorway
  S.put('glow', new THREE.BoxGeometry(VEIL_FRONT, .1, .1), 0, y + VEIL_H + .12, front - .33);
  for (const s of [-1, 1]) S.put('glow', new THREE.BoxGeometry(.1, .1, VEIL_SIDE), s * (side + .33), y + VEIL_H + .12, doorZ);

  const H = { team: S.t, x: 0, z: S.m * (front + back) / 2, hx: side, hz: (back - front) / 2, y0: y, y1: y + h, doors: [], m: S.m, rz, slope: rise / rd };
  addVeil(H, 0, S.m * front, 0, -S.m, VEIL_FRONT);
  addVeil(H, S.m * side, S.m * doorZ, S.m, 0, VEIL_SIDE);
  addVeil(H, -S.m * side, S.m * doorZ, -S.m, 0, VEIL_SIDE);
  addHatch(H, hz);
  W.havens.push(H);
  W.spawns[S.t] = [];
  for (let i = 0; i < 5; i++) W.spawns[S.t].push(v3(S.m * (i - 2) * 1.7, y, S.m * (z - 1.3)));   // near the front, so the camera has room behind
  for (const s of [-1, 1]) S.banner(s * (VEIL_FRONT / 4 + w / 4), y + h - .5, front - .36, 3);
}

function veilMat(H, w, h) {
  const u = { t: WIND, nz: NZ, c: { value: new THREE.Color(TEAMS[H.team].col) }, size: { value: new THREE.Vector2(w, h) }, hits: { value: [v3(0, 0, -9), v3(0, 0, -9), v3(0, 0, -9)] } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u,
    vertexShader: 'varying vec2 q;uniform vec2 size;void main(){q=(uv-vec2(.5,0.))*size;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 q;uniform vec2 size;uniform vec3 c,hits[3];uniform float t;${RNOISE}
    void main(){
      float n=fbm(q*.55+vec2(t*.05,-t*.16),999.),n2=fbm(q*1.5+vec2(n*2.,-t*.32),999.);
      float line=smoothstep(.1,0.,abs(n2-.5));
      vec2 e=vec2(size.x*.5-abs(q.x),min(q.y,size.y-q.y));
      float rim=exp(-min(e.x,e.y)*4.5),wave=0.;
      for(int i=0;i<3;i++){float a=t-hits[i].z;if(a>=0.&&a<1.2){float r=length(q-hits[i].xy);wave+=smoothstep(.35,0.,abs(r-a*4.))*(1.-a/1.2);}}
      // from inside it is nearly clear. From outside it hides who is behind it
      float a=gl_FrontFacing?.74+.16*n:.03+.07*line;
      vec3 k=c*(gl_FrontFacing?.16+.5*n*n+.5*line:.7)+c*(rim*.9+wave*1.6);
      gl_FragColor=vec4(k,clamp(a+rim*.35+wave*.5,0.,.95));
    }` });
  return m;
}
// nx, nz: the way out
function addVeil(H, x, z, nx, nz, w) {
  const m = veilMat(H, w, VEIL_H), u = m.uniforms;
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, VEIL_H).translate(0, VEIL_H / 2, 0), m);
  o.position.set(x, H.y0, z);
  o.rotation.y = Math.atan2(nx, nz);
  o.renderOrder = 5;
  W.root.add(o);
  const D = { x, z, nx, nz, w, y0: H.y0, u, next: 0 };
  H.doors.push(D);
  W.veils.push(Object.assign(boxCol(x, H.y0, z, nx ? .16 : w, VEIL_H, nx ? w : .16), { veil: D }));
}
// how high the roof is at this z
const roofY = (H, z) => H.y1 + .4 + (H.m * z - H.rz) * H.slope;
// the barrier in the roof lies along its slope
function addHatch(H, hz) {
  const w = HATCH.half * 2, k = Math.hypot(1, H.slope), z0 = hz - HATCH.half, m = veilMat(H, w, w * k), Y = v3(0, H.slope / k, H.m / k), N = v3(0, 1 / k, -H.m * H.slope / k);
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, w * k).translate(0, w * k / 2, 0), m);
  o.position.set(0, roofY(H, H.m * z0), H.m * z0);
  o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(v3().crossVectors(Y, N), Y, N));
  o.renderOrder = 5;
  W.root.add(o);
  H.hatch = { hatch: true, m: H.m, k, z0, z: H.m * hz, u: m.uniforms, next: 0 };
  for (let i = 0; i < 5; i++) {   // for spells, in five steps
    const z = z0 + (i + .5) * w / 5;
    W.veils.push(Object.assign(boxCol(0, roofY(H, H.m * z) - .3, H.m * z, w, .3, w / 5), { veil: H.hatch }));
  }
}
const overHatch = (H, p) => Math.abs(p.x) < HATCH.half && Math.abs(p.z - H.hatch.z) < HATCH.half;
// a ring runs out over the barrier from where it was touched
function veilHit(D, p) {
  if (D.hatch) D.u.hits.value[D.next].set(-D.m * p.x, (D.m * p.z - D.z0) * D.k, WIND.value);
  else D.u.hits.value[D.next].set((p.x - D.x) * D.nz - (p.z - D.z) * D.nx, p.y - D.y0, WIND.value);
  D.next = (D.next + 1) % 3;
}

const inHaven = (H, p, pad) => Math.abs(p.x - H.x) < H.hx + pad && Math.abs(p.z - H.z) < H.hz + pad && p.y > H.y0 - .7 && p.y < H.y1;
const havenAt = (p, pad = 0) => W.havens.find(H => inHaven(H, p, pad)) || null;
const onRoof = p => W.havens.some(H => p.y >= H.y1 && p.y < H.y1 + 3.5 && Math.abs(p.x - H.x) < H.hx + 1 && Math.abs(p.z - H.z) < H.hz + 1.5);
// how far beyond the plane of this doorway p is. Below 0 is inside the room
const veilOut = (D, p) => (p.x - D.x) * D.nx + (p.z - D.z) * D.nz;
const nearDoor = (H, p) => H.doors.reduce((a, b) => Math.hypot(b.x - p.x, b.z - p.z) < Math.hypot(a.x - p.x, a.z - p.z) ? b : a);
// the camera may still be in the room just after I walk out of it. Then I look out through the barrier
const lookOut = () => !!me && !me.sanc && W.havens.length > 0 && !!havenAt(camera.position, .3);

function enterHaven(e) {
  const H = havenAt(e.pos);
  e.sanc = !!H && H.team === e.team && !noTeams();
  e.sancU = 0;
  e.skyU = 0;
}
// everybody's protection, worked out on every machine from where they stand. For players on other machines the position is enough,
// since their own machine keeps them out
function stepHavens(dt) {
  if (!W.havens.length || REPLAY.on) return;
  for (const m of minions.values()) if (drives(m)) {   // summoned creatures stay out too
    offRoof(m, dt);
    const H = havenAt(m.pos);
    if (H) putOutside(m, nearDoor(H, m.pos));
  }
  for (const H of W.havens) if (havenAt(camera.position, 6) === H) holdLight(H, v3(H.x, H.y1 - .9, H.z), '#ffd9a8', 60, 16);
  for (const e of ents.values()) {
    if (e.dead) { e.sanc = false; continue; }
    const H = havenAt(e.pos), was = e.sanc;
    e.sanc = !!H && H.team === e.team && !noTeams() && (was || !e.local);
    if (MS.ph !== 'fight') continue;
    if (e.sanc) {
      if (!e.sancU) e.sancU = T + HAVEN.stay;
      e.st.safe = { u: T + HAVEN.after, v: 1 };
    } else if (was) {
      const h = W.havens.find(q => q.team === e.team), up = e.pos.y >= h.y1;
      if (up) e.skyU = T + HATCH.air;
      veilHit(up ? h.hatch : nearDoor(h, e.pos), v3(e.pos.x, e.pos.y + 1, e.pos.z));
      sfx('dodge', e.pos, .5, .7);
      if (e === me && !HAVEN.told) { HAVEN.told = true; ui.banner('', 'The barrier has closed behind you', 1.6); }
    }
    // thrown out through the roof: the time outside starts on landing. Attacking on the way still ends it
    if (e.skyU) {
      if (!has(e, 'safe') || T > e.skyU) e.skyU = 0;
      else { e.st.safe.u = T + HAVEN.after; if (e.g) e.skyU = 0; }
    }
  }
}
const sancLeft = e => e.sancU ? e.sancU - T : HAVEN.stay;
// time is up: walked to the nearest doorway and through it. Returns which way, or null
function walkedOut(e) {
  if (!e.sanc || MS.ph !== 'fight' || sancLeft(e) > 0) return null;
  const H = havenAt(e.pos);
  if (!H) return null;
  const D = nearDoor(H, e.pos);
  if (sancLeft(e) < -4) { putOutside(e, D); return null; }   // something was in the way
  const x = D.x + D.nx * 1.5 - e.pos.x, z = D.z + D.nz * 1.5 - e.pos.z, L = Math.hypot(x, z) || 1;
  return [x / L, z / L];
}
function putOutside(e, D) {
  e.pos.x = D.x + D.nx * 1.1;
  e.pos.z = D.z + D.nz * 1.1;
  e.pos.y = Math.max(e.pos.y, D.y0);
  e.vel.set(0, 0, 0);
  e.dash = null;
}
// the roof is too steep to stand on
function offRoof(e, dt) {
  // coming down on the hatch: it holds, like the rest of the roof
  const U = !e.sanc && e.vel.y <= 0 && W.havens.find(q => overHatch(q, e.pos) && e.pos.y > q.y1 - .3 && e.pos.y < roofY(q, e.pos.z));
  if (U) {
    if (e.vel.y < -3) veilHit(U.hatch, e.pos);
    e.pos.y = roofY(U, e.pos.z);
    e.vel.y = 0;
    e.g = true;
    e.jumps = 0;
  }
  if (!e.g) return;
  const H = W.havens.find(q => e.pos.y > q.y1 && Math.abs(e.pos.x - q.x) < q.hx + .8 && Math.abs(e.pos.z - q.z) < q.hz + 1.2);
  if (H) e.pos.z -= H.m * 11 * dt;
}
// open ground between the middle of the arena and this side of it
function roamSpots(z) {
  const all = mainGround(), near = all.filter(n => n.z * z > 0 && Math.hypot(n.x, n.z) < W.fallR * .5);
  return near.length ? near : all;
}
// where a computer player goes when it is still in the room, or when everybody it could hunt is still in theirs
function botOut(e, A) {
  if (!W.havens.length) return null;
  if (!e.sanc) {
    if (!A.roam || Math.hypot(A.roam.x - e.pos.x, A.roam.z - e.pos.z) < 2) A.roam = pick(roamSpots(e.pos.z));
    return A.roam ? v3(A.roam.x, A.roam.y, A.roam.z) : null;
  }
  const H = havenAt(e.pos);
  if (!H) return null;
  if (!A.door) A.door = pick([H.doors[0], H.doors[0], H.doors[1], H.doors[2], H.hatch]);   // the big doorway most often
  if (A.door.hatch) return v3(0, roofY(H, A.door.z), A.door.z);
  return v3(A.door.x + A.door.nx * 2.5, H.y0, A.door.z + A.door.nz * 2.5);
}
// the barrier is a wall to anybody who has already left, however they got there: on foot, by a dash, a teleport or somebody else's spell
function keepOut(e, dt) {
  offRoof(e, dt);
  if (e.sanc || !W.havens.length) return;
  const H = havenAt(e.pos, PR);
  if (!H) return;
  const D = nearDoor(H, e.pos), out = veilOut(D, e.pos), along = Math.abs((e.pos.x - D.x) * D.nz - (e.pos.z - D.z) * D.nx);
  if (out < -1.2 || along > D.w / 2) { putOutside(e, D); return; }
  const move = out < 0 ? PR - out : Math.min(PR - out, 9 * dt);
  if (move <= 0) return;
  e.pos.x += D.nx * move;
  e.pos.z += D.nz * move;
  const v = e.vel.x * D.nx + e.vel.z * D.nz;
  if (v < 0) {
    e.vel.x -= D.nx * v;
    e.vel.z -= D.nz * v;
    e.dash = null;
    if (v < -2 && T > (e.veilT || 0)) { e.veilT = T + .4; veilHit(D, v3(e.pos.x, e.pos.y + 1, e.pos.z)); }
  }
}
// ways into a room are taken off the map that computer players and summoned creatures walk by. The ways out stay
function closeHavens() {
  for (const H of W.havens) for (const n of W.nodes) if (!inHaven(H, n, PR)) n.e = n.e.filter(q => !inHaven(H, W.nodes[q[0]], PR));
}
