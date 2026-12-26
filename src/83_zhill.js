// ============================================================ KING OF THE HILL: a platform that travels round the arena
// The host picks a route at the start of each round and sends it with the match. Where the platform is along it comes from
// the round clock everybody shares, so nothing more has to be sent.
const HILL = { r: 3.8, thick: .3, wait: 15, speed: 1.6, m: null, legs: [], total: 1, stops: [], owner: -1, both: false, was: -1, ring: null, light: null, acc: 0, last: 0, step: 0 };
const HILL_IDLE = '#fff1d6';

// ---- the route, chosen by the host
// how many of the eight directions round a piece of ground are flat and open enough for the platform
function hillRoom(n) {
  let k = 0;
  const a = v3(n.x, n.y + 1.2, n.z), b = v3();
  for (let i = 0; i < 8; i++) {
    const x = n.x + Math.sin(i * .785) * 3.4, z = n.z + Math.cos(i * .785) * 3.4, g = groundAt(x, z, n.y + 1.2, 0);
    if (Math.abs(g - n.y) > .5) continue;
    if (ray(a, b.set(x, n.y + 1.2, z), .1) >= 1) k++;
  }
  return k;
}
function hillStops() {
  const near = p => Math.min(...W.spawns.flat().map(s => Math.hypot(s.x - p.x, s.z - p.z)));
  const mid = t => W.spawns[t].reduce((a, s) => a.add(s), v3()).multiplyScalar(1 / W.spawns[t].length), A = mid(0), B = mid(1);
  const lean = p => Math.hypot(p.x - A.x, p.z - A.z) - Math.hypot(p.x - B.x, p.z - B.z);   // which team is closer, and by how much
  let L = [];
  const all = mainGround();
  for (let i = 0; i < 260 && all.length; i++) { const n = pick(all); if (near(n) > 7) L.push([hillRoom(n), n]); }
  for (const least of [8, 7, 6, 4, 0]) { const q = L.filter(o => o[0] >= least); if (q.length > 11 || !least) { L = q.map(o => o[1]); break; } }
  if (!L.length) L = all.slice(0, 1);
  const far = Math.max(9, (MAPS[W.map].ext || 40) * .3), out = [];
  let sum = 0;
  while (out.length < 4) {
    let b = null, bs = 1e9;
    for (const n of L) {
      const d = out.length ? Math.min(...out.map(o => Math.hypot(o.x - n.x, o.z - n.z))) : 99;
      if (d < far) continue;
      const s = Math.abs(sum + lean(n)) - Math.min(d, far * 2) * .4 + rnd(3);   // fair to both teams over the whole route
      if (s < bs) { bs = s; b = n; }
    }
    if (!b) break;
    out.push(b);
    sum += lean(b);
  }
  return out;
}
// the platform rides over everything under it: the highest floor it covers, unless that is a wall
function hillHeight(x, z, y) {
  let h = groundAt(x, z, y + 1, 0);
  if (h < -5) h = y;
  for (let i = 0; i < 8; i++) { const g = groundAt(x + Math.sin(i * .785) * 2.6, z + Math.cos(i * .785) * 2.6, h + .95, 0); if (g > h) h = g; }
  return h;
}
// the points of the loop, in tenths of a metre: [x, y, z, 1 at a stop]
function hillRoute() {
  const stops = hillStops(), out = [], put = (p, stop) => out.push([Math.round(p.x * 10), Math.round(hillHeight(p.x, p.z, p.y) * 10), Math.round(p.z * 10), stop]);
  let at = stops[0];
  put(at, 1);
  for (const to of [...stops.slice(1), stops[0]]) {
    if (to === at) break;
    const way = path(at, to, false);
    if (!way) continue;
    for (let i = 2; i < way.length - 1; i += 2) put(way[i], 0);
    if (to !== stops[0]) put(to, 1);
    at = to;
  }
  if (at !== stops[0]) for (let i = out.length - 2; i > 0; i--) out.push(out[i].slice());   // no way round: back the way it came
  return out.slice(0, 90);
}
function cleanHill(L) {
  if (!Array.isArray(L)) return undefined;
  const out = L.slice(0, 90).filter(p => Array.isArray(p) && p.length === 4 && p.every(n => Number.isFinite(n) && Math.abs(n) < 2000));
  return out.length ? out.map(p => [p[0], p[1], p[2], p[3] ? 1 : 0]) : undefined;
}

// ---- the platform itself, on every machine
// it waits at its first stop until the round starts, and overtime carries on from where the clock ran out
function hillAt(clk) {
  const secs = modeOf().secs, u = MS && MS.ph === 'count' ? 0 : Math.max(0, clk - (1000 - secs) + (MS && MS.ot ? secs : 0)) % HILL.total;
  const s = HILL.legs.find(q => u < q.t1) || HILL.legs[0], k = clamp((u - s.t0) / Math.max(.001, s.t1 - s.t0), 0, 1);
  return [lerp(s.a.x, s.b.x, k), lerp(s.a.y, s.b.y, k), lerp(s.a.z, s.b.z, k)];
}
function raiseHill() {
  dropHill();
  if (!MS.hill || !MS.hill.length) return;
  const P0 = MS.hill.map(p => ({ x: p[0] / 10, y: p[1] / 10 + HILL.thick, z: p[2] / 10, stop: p[3] })), n = P0.length;
  let t = 0;
  HILL.legs = [];
  HILL.stops = [];
  P0.forEach((a, i) => {
    const b = P0[(i + 1) % n], d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    if (a.stop) { HILL.stops.push({ p: a, t0: t, t1: t + HILL.wait }); HILL.legs.push({ t0: t, t1: t += HILL.wait, a, b: a }); }
    if (d > .01) HILL.legs.push({ t0: t, t1: t += d / HILL.speed, a, b });
  });
  HILL.total = Math.max(.1, t);
  const g = new THREE.Group(), r = HILL.r, h = HILL.thick, own = (geo, mat, y) => { const o = new THREE.Mesh(geo, mat); o.position.y = y; g.add(o); return o; };
  own(new THREE.CylinderGeometry(r, r - .25, h, 64), pbr('marble', '#efe6d8'), -h / 2).receiveShadow = true;
  own(new THREE.TorusGeometry(r - .06, .08, 8, 72).rotateX(Math.PI / 2), pbr('metal', '#e2b45a'), 0);
  HILL.ring = own(new THREE.RingGeometry(r - .75, r - .4, 72).rotateX(-Math.PI / 2), glowMat(HILL_IDLE, 2), .02).material;
  HILL.star = own(new THREE.RingGeometry(.7, .95, 6).rotateX(-Math.PI / 2), HILL.ring, .02);
  HILL.beam = beam(HILL_IDLE, r - .3, 7);
  g.add(HILL.beam);
  scene.add(g);
  const c = cylCol(0, -h, 0, r, h);
  HILL.m = { g, cols: [{ c, x: 0, y: -h, z: 0, h, yaw: 0 }], at: hillAt, x: 0, y: 0, z: 0, a: 0, dx: 0, dy: 0, dz: 0, da: 0, vx: 0, vz: 0 };
  W.movers.push(HILL.m);
  W.rot.push(c);
  W.clk = 1000 - modeOf().secs;
  placeMover(HILL.m, W.clk, 0);
  Object.assign(HILL, { owner: -1, was: -1, both: false, acc: 0, last: T });
}
function dropHill() {
  const m = HILL.m;
  if (!m) return;
  HILL.m = null;
  W.movers = W.movers.filter(q => q !== m);
  W.rot = W.rot.filter(c => c !== m.cols[0].c);
  scene.remove(m.g);
  m.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
}
const onHill = e => !!HILL.m && Math.hypot(e.pos.x - HILL.m.x, e.pos.z - HILL.m.z) < HILL.r + .2 && e.pos.y > HILL.m.y - .7 && e.pos.y < HILL.m.y + 3.6;
// the stop it is heading for, once it is about to leave or already on its way. left: seconds until it goes
function hillNext() {
  const u = Math.max(0, W.clk - (1000 - modeOf().secs) + (MS.ot ? modeOf().secs : 0)) % HILL.total, at = HILL.stops.find(s => u >= s.t0 && u < s.t1);
  if (HILL.stops.length < 2) return null;
  const to = HILL.stops.find(s => s.t0 > u) || HILL.stops[0];
  return { p: to.p, left: at ? at.t1 - u : 0 };
}

// ---- host rules: a point a second for the team that has it to itself. Somebody who has only just come back, and cannot be hurt, does not count
function hillTick(E) {
  const dt = clamp(T - HILL.last, 0, .2), on = [0, 0];
  HILL.last = T;
  if (!HILL.m) return;
  for (const e of E) if (!e.dead && !has(e, 'safe') && !has(e, 'loom') && onHill(e)) on[e.team ? 1 : 0]++;
  HILL.both = !!(on[0] && on[1]);
  const now = HILL.both ? -1 : on[0] ? 0 : on[1] ? 1 : -1;
  if (now !== HILL.owner) { HILL.owner = now; HILL.acc = 0; }
  if (now < 0) return;
  HILL.acc += dt;
  if (HILL.acc < 1) return;
  HILL.acc -= 1;
  MS.sc[now]++;
  for (const e of E) if (e.team === now && !e.dead && !has(e, 'safe') && !has(e, 'loom') && onHill(e)) {
    credit(e);
    e.hillN = (e.hillN || 0) + 1;
    if (e.hillN % 10 === 0) bcast('gold', [e.id, 60, 'hill']);
  }
  pushRoster();
}

// ---- how it looks: the colour says who has it, and it flickers while both teams are on it
function stepHill(dt) {
  const m = HILL.m;
  if (!m) return;
  const col = HILL.both ? '#ff5a44' : HILL.owner >= 0 ? TEAMS[HILL.owner].col : HILL_IDLE;
  HILL.ring.emissive.set(col);
  HILL.ring.emissiveIntensity = HILL.both ? 2 + 1.4 * Math.sin(T * 18) : HILL.owner >= 0 ? 2.8 : 1.6;
  HILL.beam.material.uniforms.c.value.set(col).multiplyScalar(HILL.owner >= 0 || HILL.both ? 1 : .55);
  HILL.star.rotation.y = T * .6;
  if (REPLAY.on || MS.ph !== 'fight') return;
  if (HILL.owner >= 0 && Math.random() < dt * 22) { const a = rnd(6.283), r = HILL.r - .5; P(m.x + Math.sin(a) * r, m.y + .1, m.z + Math.cos(a) * r, 0, rnd(1, 2.6), 0, 1, .08, .02, 14, colLin(col), 1, { hdr: 3 }); }
  if (HILL.owner === HILL.was) return;
  HILL.was = HILL.owner;
  if (HILL.owner < 0) return;
  const mine = me && me.team === HILL.owner, p = v3(m.x, m.y, m.z);
  shock(p, HILL.r + 1.5, col, .5);
  sfx(mine ? 'buy' : 'no', null, .9);
  if (T > HILL.step) { HILL.step = T + 4; ui.banner('', mine ? 'Your team holds the hill' : 'They hold the hill', 1.4); }
}
function hillMarks(L) {
  const m = HILL.m;
  if (!m) return;
  const near = onHill(me) && !me.dead, col = HILL.both ? '#ff5a44' : HILL.owner >= 0 ? TEAMS[HILL.owner].col : HILL_IDLE;
  if (!near) L.push([m.x, m.y + 4.2, m.z, col, HILL.both ? 'Contested' : HILL.owner < 0 ? 'Take the hill' : HILL.owner === me.team ? 'Hold' : 'Stop them']);
  const q = hillNext();
  if (q && q.left < 6) L.push([q.p.x, q.p.y + 2.4, q.p.z, '#fff1d6', q.left > 0 ? 'Next, in ' + Math.ceil(q.left) + ' s' : 'Next stop']);
}

// ---- computer wizards: two in three fight for the platform, the rest guard the ground round it
function hillGoal(e) {
  const m = HILL.m;
  if (!m) return null;
  const mates = [...ents.values()].filter(q => q.team === e.team && q.bot).sort((a, b) => a.id - b.id), role = mates.indexOf(e) % 3, d = Math.hypot(e.pos.x - m.x, e.pos.z - m.z);
  if (role === 2 && mates.length > 2) return d > 9 ? { p: v3(m.x, m.y, m.z), push: d > 14 } : null;
  if (T > (e.hillT || 0)) { e.hillT = T + rnd(1, 2.2); e.hillA = rnd(6.283); }
  return { p: v3(m.x + Math.sin(e.hillA || 0) * 2, m.y, m.z + Math.cos(e.hillA || 0) * 2), push: true };   // always on the move, so they are not easy to hit
}
