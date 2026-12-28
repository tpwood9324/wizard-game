// ============================================================ STEAM PISTON, LOOSE THREADS AND LONG ARMS: one spell each for the Artificer, the Seamstress and the Marrowmender

// ---- Steam Piston. The base sits at 0 and everything points along +z. head slides out
const pistonBase = () => lkGeo('spBase', () => mergeGeometries([
  new THREE.CylinderGeometry(.78, .9, .16, 8).rotateX(Math.PI / 2).translate(0, 0, .08),
  new THREE.CylinderGeometry(.5, .6, .5, 20).rotateX(Math.PI / 2).translate(0, 0, .4)
].map(q => q.toNonIndexed())));
const pistonTrim = () => lkGeo('spTrim', () => mergeGeometries([
  new THREE.TorusGeometry(.54, .06, 8, 24).translate(0, 0, .3),
  new THREE.TorusGeometry(.5, .06, 8, 24).translate(0, 0, .62),
  ...Array.from({ length: 8 }, (_, i) => new THREE.SphereGeometry(.075, 8, 6).translate(Math.cos(i * .785 + .39) * .72, Math.sin(i * .785 + .39) * .72, .17)),
  ...[-1, 1].map(s => new THREE.CylinderGeometry(.09, .09, .55, 10).rotateX(Math.PI / 2).translate(s * .66, 0, .4))
].map(q => q.toNonIndexed())));
const pistonHead = () => lkGeo('spHead', () => mergeGeometries([
  new THREE.CylinderGeometry(1, 1, .2, 24).rotateX(Math.PI / 2).translate(0, 0, -.1),
  new THREE.CylinderGeometry(.62, .62, .1, 24).rotateX(Math.PI / 2).translate(0, 0, .03)
].map(q => q.toNonIndexed())));
const pistonRod = () => lkGeo('spRod', () => new THREE.CylinderGeometry(.2, .2, 1, 14).rotateX(Math.PI / 2).translate(0, 0, .5));
const PISTON_OUT = 3;   // metres the head travels

function pistonModel() {
  const g = new THREE.Group(), head = new THREE.Group(), rod = new THREE.Mesh(pistonRod(), steelM());
  head.add(new THREE.Mesh(pistonHead(), copM()));
  g.add(new THREE.Mesh(pistonBase(), steelM()), new THREE.Mesh(pistonTrim(), copM()), rod, head);
  g.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; });
  return { g, head, rod };
}
const steamPuff = (p, d, n, v) => { for (let i = 0; i < n; i++) P(p.x + rnd(-.3, .3), p.y + rnd(-.2, .3), p.z + rnd(-.3, .3), d.x * v * rnd(.3, 1) + rnd(-1.5, 1.5), d.y * v * rnd(.3, 1) + rnd(.2, 1.8), d.z * v * rnd(.3, 1) + rnd(-1.5, 1.5), rnd(.5, 1.1), .3, rnd(.9, 1.5), 2, [.95, .96, 1], .38, { add: .15, drag: 2.5 }); };
// where it ends up: the wall or floor being pointed at, or the floor under whoever is
function pistonSpot(e, o, dir, t, range) {
  const to = t.clone().sub(o), L = to.length();
  if (L < .2) to.copy(dir); else to.divideScalar(L);
  const end = o.clone().addScaledVector(to, Math.min(range, L + .5)), f = ray(o, end, .03);
  if (f < 1) {
    const n = RH.n.clone(), p = o.clone().lerp(end, f);
    return { p, n: n.y > .5 ? v3(0, 1, 0) : n };
  }
  let g = groundAt(end.x, end.z, end.y + .5, .2);
  if (g < -5) { end.copy(e.pos); g = e.pos.y; }
  return { p: v3(end.x, g, end.z), n: v3(0, 1, 0) };
}
KIND.piston = (c, o, dir, t) => {
  const { sp, e } = c, { p, n } = pistonSpot(e, o, dir, t, sp.range), floor = n.y > .5, r = sp.r * (1 + .05 * (c.rk - 1));
  const m = pistonModel(), push = floor ? flatDir(dir).multiplyScalar(.62).setY(1).normalize() : n;
  if (DRY.on) { m.g.position.copy(p); addLive(m.g, .3); return; }
  if (onSpawn(p)) return noTrapHere(c);
  const D = sp.delay, stay = .5, tip = v3(), team = sideCol(e.team);
  m.g.lookAt(push);   // still at the middle of the world, so this only turns it
  m.g.position.copy(p);
  sfx('clunk', p, 1.2, .8);
  sfx('steamrise', p, 1.1);
  fxImpact('craft', p, .6);
  if (floor) guardRing(v3(p.x, p.y + .08, p.z), r, team, D + .1);
  addLive(m.g, D + stay + .3, k => {
    const s = k * (D + stay + .3), out = s < D ? -.12 * (s / D) : easeOut((s - D) / .09) - clamp((s - D - stay) / .3, 0, 1);
    m.g.position.copy(p);
    if (s < D) m.g.position.addScaledVector(push, Math.sin(T * 70) * .02 * s / D);
    m.head.position.z = .85 + PISTON_OUT * out;
    m.rod.position.z = .3;
    m.rod.scale.z = Math.max(.1, m.head.position.z - .4);
    m.g.scale.setScalar(Math.min(1, s * 9) * clamp((D + stay + .3 - s) * 6, .001, 1));
    if (s < D && Math.random() < .5) steamPuff(tip.copy(p).addScaledVector(push, .4), v3(rnd(-1, 1), .4, rnd(-1, 1)), 1, 3);
  });
  const t0 = T;
  zones.push({ c, custom: true, step() {
    floorCarry(p);
    if (T < t0 + D) return true;
    const from = p.clone().addScaledVector(push, .5), far = p.clone().addScaledVector(push, 1 + PISTON_OUT);
    sfx('pistonslam', p, 1.7);
    shakeAt(p, .45);
    steamPuff(from, push, 16, 9);
    burst(far, 22, { spd: [3, 9], life: [.15, .4], s0: .07, s1: .01, tile: 1, c: EL.craft.l2, c2: EL.craft.l, hdr: 4, str: .14, drag: 3 });
    shock(v3(p.x, p.y + .1, p.z), r, EL.craft.c, .35);
    if (!c.own) return false;
    for (const u of [...foes(e.team)]) {
      const q = midOf(u), w = q.clone().sub(p), a = w.dot(push);
      if (a < -.6 || a > PISTON_OUT + 1.8 || w.addScaledVector(push, -a).length() > r + (u.r || PR)) continue;
      if (!exposed(from, u, q)) continue;
      const kb = floor ? flatDir(dir).multiplyScalar(11).setY(10) : v3(n.x * 19, n.y < -.5 ? -14 : 6, n.z * 19);
      ctxHurt(c, u, sp.dmg, { kb });
      fxImpact('craft', q, 1.1);
    }
    return false;
  } });
};
PLACED.add('piston');
BOT_USE.piston = (e, t, s, dist) => dist < s.range * .8 && Math.abs(t.pos.y - e.pos.y) < 3;

// ---- Loose Threads
const WIRE_REACH = 6, WIRE_OPEN = 3.4, WIRE_MAX = 2;
// one end of the wire: a wall close by, otherwise a pin as far out as the floor stays level
function wireEnd(p, side) {
  const a = v3(p.x, p.y + .8, p.z), b = a.clone().addScaledVector(side, WIRE_REACH), f = ray(a, b, .02);
  let d = WIRE_OPEN, wall = false;
  if (f < 1) { d = f * WIRE_REACH; wall = true; }
  let at = 0;
  for (let k = .3; k <= d; k += .3) { const g = groundAt(p.x + side.x * k, p.z + side.z * k, p.y + 1, .1); if (Math.abs(g - p.y) > .7) { wall = false; break; } at = k; }
  if (wall) at = d;
  const x = p.x + side.x * at, z = p.z + side.z * at, g = groundAt(x - side.x * .1, z - side.z * .1, p.y + 1, .1);
  return { p: v3(x, g < -5 ? p.y : g, z), wall };
}
const wirePin = () => { const g = new THREE.Group(), a = new THREE.Mesh(lkGeo('ltPin', () => new THREE.CylinderGeometry(.035, .012, 1.5, 8).translate(0, .7, 0)), steelN()), b = new THREE.Mesh(G.sphL, pinM(0)); b.scale.setScalar(.12); b.position.y = 1.5; a.castShadow = b.castShadow = true; g.add(a, b); return g; };
const wireButton = () => { const o = new THREE.Mesh(LOOK.button().children[0].geometry, brassN()); o.scale.setScalar(.42); return o; };
KIND.tripwire = (c, o, dir, t) => {
  const { sp, e } = c;
  if (DRY.on) { const a = wirePin(); a.position.copy(t); addLive(a, .3); return; }
  const L = Math.hypot(t.x - e.pos.x, t.z - e.pos.z), k = Math.min(1, 15 / (L || 1)), p = v3(lerp(e.pos.x, t.x, k), 0, lerp(e.pos.z, t.z, k)), g0 = groundAt(p.x, p.z, t.y + 1.5);
  p.y = g0;
  if (g0 < -5) p.copy(e.pos);
  if (onSpawn(p)) return noTrapHere(c);
  // pointed at a wall: step back from it, so that the wire does not start inside
  const back = Math.abs(p.y - e.pos.y) > 1 ? 1 : ray(v3(e.pos.x, p.y + .8, e.pos.z), v3(p.x, p.y + .8, p.z), .1);
  if (back < 1) { p.x = lerp(e.pos.x, p.x, Math.max(0, back - .3 / Math.max(L, 1))); p.z = lerp(e.pos.z, p.z, Math.max(0, back - .3 / Math.max(L, 1))); const g = groundAt(p.x, p.z, p.y + 1.5); if (g > -5) p.y = g; }
  const f = flatDir(dir), sd = v3(f.z, 0, -f.x), A = wireEnd(p, sd), B = wireEnd(p, sd.clone().negate()), old = zones.filter(q => q.wire === e.id && !q.gone);
  if (old.length >= WIRE_MAX) old[0].gone = true;
  const ally = !me || me.team === e.team, id = 'lt' + e.id + ':' + (e.ltN = (e.ltN || 0) + 1), g = new THREE.Group(), on = T + .6;
  const ends = [A, B].map(q => {
    if (!q.wall) { const m = wirePin(); g.add(m); return { q, m, two: null }; }
    const away2 = p.clone().sub(q.p).setY(0).normalize(), two = [.55, 1.15].map(y => { const b = wireButton(); b.quaternion.setFromUnitVectors(v3(0, 1, 0), away2); b.userData.y = y; g.add(b); return b; });
    return { q, m: null, two };
  });
  sfx('zip', p, 1.1, 1.3);
  sfx('pinset', p, 1);
  const show = addLive(g, sp.dur + 1), was = p.clone(), hold = v3();
  zones.push({ c, custom: true, wire: e.id, gone: false, u: T + sp.dur, step() {
    was.copy(p);
    floorCarry(p);
    hold.subVectors(p, was);
    for (const s of ends) {
      s.q.p.add(hold);
      if (s.m) s.m.position.copy(s.q.p);
      if (s.two) for (const b of s.two) b.position.set(s.q.p.x, s.q.p.y + b.userData.y, s.q.p.z);
    }
    if (this.gone || T > this.u) { show.dead = true; return false; }
    // the other side sees two thin threads, her own side sees them clearly
    const up = clamp(1 - (on - T) / .6, 0, 1), far = v3();
    for (const y of [.55, 1.15]) { far.lerpVectors(A.p, B.p, up); line3(id + y, v3(A.p.x, A.p.y + y, A.p.z), v3(far.x, far.y + y, far.z), { w: ally ? .034 : .018, g: ally ? .8 : .15, sag: .06, f: ally ? 1 : .6 }); }
    if (T < on) return true;
    const ax = B.p.x - A.p.x, az = B.p.z - A.p.z, L2 = ax * ax + az * az || 1;
    for (const u of foes(e.team)) {
      const w = clamp(((u.pos.x - A.p.x) * ax + (u.pos.z - A.p.z) * az) / L2, 0, 1), x = A.p.x + ax * w, z = A.p.z + az * w, y = lerp(A.p.y, B.p.y, w);
      if (Math.hypot(u.pos.x - x, u.pos.z - z) > (u.r || PR) + .3 || u.pos.y > y + 1.3 || u.pos.y < y - 1.5) continue;
      const q = midOf(u);
      show.dead = true;
      sfx('wiresnap', q, 1.6);
      fxImpact('thread', q, 1.1);
      for (const [n, s] of [[A, 'a'], [B, 'b']]) holdLine(id + s, .3, () => alive(u) ? [v3(n.p.x, n.p.y + .8, n.p.z).lerp(midOf(u), .35), midOf(u)] : null, { w: .03, g: 1, wob: .12 });
      if (u === me) shakeAt(q, .3);
      ctxHurt(c, u, sp.dmg, { st: sp.st });
      return false;
    }
    return true;
  } });
};
NEARBY.add('tripwire');
BOT_USE.tripwire = (e, t, s, dist) => dist > 4 && dist < 22 && zones.filter(q => q.wire === e.id).length < WIRE_MAX;

// ---- Long Arms
const ARM_BITS = 11;
// one stretched arm: a chain of bone with a hand at the end. set(from, to, grip) lays it out
function longArm(side) {
  const g = new THREE.Group(), h = bigHand(side, .62, .5), bone = new THREE.InstancedMesh(lkGeo('laBone', () => sewn([inked(new THREE.CapsuleGeometry(.1, .66, 4, 8).rotateX(Math.PI / 2)), inked(new THREE.SphereGeometry(.155, 10, 8).scale(1, 1, .7).translate(0, 0, .46))])), menderBone(), ARM_BITS);
  bone.frustumCulled = false;
  bone.castShadow = true;
  g.add(bone, h);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), a = v3(), b = v3(), d = v3(), z = v3(0, 0, 1), sc = v3(), dn = v3(0, -1, 0);
  const spot = (from, to, k, sag, out) => { out.lerpVectors(from, to, k); out.y += Math.sin(k * Math.PI) * sag; return out; };
  return { g, set(from, to, sag) {
    for (let i = 0; i < ARM_BITS; i++) {
      spot(from, to, i / ARM_BITS, sag, a);
      spot(from, to, (i + 1) / ARM_BITS, sag, b);
      d.subVectors(b, a);
      const L = d.length() || .001;
      q.setFromUnitVectors(z, d.divideScalar(L));
      M.compose(a.lerp(b, .5), q, sc.set(1, 1, L));
      bone.setMatrixAt(i, M);
    }
    bone.instanceMatrix.needsUpdate = true;
    h.position.copy(to);
    h.quaternion.setFromUnitVectors(dn, d);
  } };
}
// both arms go out in fly seconds, hold for D while he is hauled along, then let go. at() is what they are holding
function throwArms(e, at, fly, D) {
  const to = at(), f = flatDir(to.clone().sub(e.pos)), sd = v3(f.z, 0, -f.x), end = fly + D + .14;
  setAct(e, 'lift', end);
  for (const s of [-1, 1]) {
    const A = longArm(s), a = v3(), b = v3();
    addLive(A.g, end, k => {
      const t = k * end, out = easeOut(clamp(t / fly, 0, 1)) * (1 - clamp((t - fly - D) / .14, 0, 1));
      const y = seeFp(e) ? 1.05 : 1.4;
      a.set(e.pos.x + sd.x * s * .34, e.pos.y + y, e.pos.z + sd.z * s * .34);
      b.copy(at()).addScaledVector(sd, s * .3);
      b.lerpVectors(a, b, Math.max(.02, out));
      A.set(a, b, Math.sin(clamp(t / fly, 0, 1) * Math.PI) * .5 + .02);
      A.g.visible = !e.dead;
    });
  }
}
const canHaul = e => e.local && !e.dead && !has(e, 'stun') && !changed(e) && !has(e, 'freeze') && !has(e, 'root');
KIND.longarms = (c, o, dir) => {
  const { sp, e } = c;
  if (!c.own || DRY.on) return;
  const bot = e.bot && e.helpU, u = bot || mateAt(e, o, dir, sp.range, .985, sp);
  e.helpU = null;
  if (u && u !== e && alive(u)) { sendHelp(c, u); return; }
  const b = o.clone().addScaledVector(dir, sp.range * (1 + .08 * (c.rk - 1))), f = ray(o, b, .08);
  if (f >= 1) { notUsed(c, 'Nothing in reach to grab'); return; }
  const n = RH.n.clone();
  b.lerpVectors(o, b, f);
  // a wall whose top is just above: he takes hold of the edge and goes over it
  let lip = 0;
  if (Math.abs(n.y) < .5) { const g = groundAt(b.x - n.x * .5, b.z - n.z * .5, b.y + 1.6, .05); if (g > b.y - .1 && g < b.y + 1.6 && g > e.pos.y + .5) { lip = 1; b.y = g; } }
  bcast('longarms', [e.id, r2(b.x), r2(b.y), r2(b.z), lip]);
};
SHAPE.longarms = span(0, 5);
OWN.add('longarms');
EV.longarms = d => {
  const e = unit(d[0]), sp = SPELLS.longarms;
  if (!e || e.dead || e.school !== sp.el) return;
  const b = v3(d[1], d[2], d[3]), L = Math.max(.1, b.distanceTo(v3(e.pos.x, e.pos.y + .9, e.pos.z)) - .9), fly = .14, D = L / sp.spd;
  throwArms(e, () => b, fly, D);
  sfx('armsout', e.pos, 1.2);
  after(fly, () => {
    fxImpact('marrow', b, .9);
    sfx('armsgrab', b, 1.2);
    if (!canHaul(e)) return;
    e.dashFx = { u: T + D, el: 'marrow' };
    if (e.g) e.pos.y += .1;
    e.g = false;
    e.jumps = 0;
    const v = b.clone().sub(v3(e.pos.x, e.pos.y + .9, e.pos.z)).normalize().multiplyScalar(sp.spd), dash = e.dash = { u: T + D, v, hit: new Set() };
    // a hop at the end. At an edge it is high enough to clear it, and he keeps going forward until he is over
    const fw = flatDir(v), run = d[4] ? 7 : Math.hypot(v.x, v.z) * .28;
    let hop = 0;
    zones.push({ custom: true, step() {
      if (e.dead) return false;
      if (e.dash === dash) return true;
      if (!hop) {
        if (T < dash.u - .1 || e.g) return false;
        hop = T;
        const up = b.y - e.pos.y + .35;
        e.vel.y = d[4] && up > 0 && up < 3 ? Math.sqrt(2 * GRAV * up) : Math.max(e.vel.y, 5.5 + Math.max(0, v.y) * .12);
      }
      e.vel.x = fw.x * run;
      e.vel.z = fw.z * run;
      e.kbT = T + .1;
      return !!d[4] && !e.g && T < hop + .5 && !has(e, 'root') && !has(e, 'stun');
    } });
  });
};
HELP.longarms = (c, u) => {
  const { sp, e } = c, fly = .14, L = Math.max(.1, u.pos.distanceTo(e.pos) - 1.5), D = clamp(L / sp.spd, .06, .8), last = midOf(u);
  throwArms(e, () => alive(u) ? last.copy(midOf(u)) : last, fly, D);
  sfx('armsout', e.pos, 1.2);
  after(fly, () => {
    sfx('armsgrab', last, 1);
    if (!canHaul(e) || !alive(u)) return;
    e.dashFx = { u: T + D, el: 'marrow' };
    if (e.g) e.pos.y += .12;
    e.g = false;
    const v = v3(u.pos.x - e.pos.x, u.pos.y + .35 - e.pos.y, u.pos.z - e.pos.z), dash = e.dash = { u: T + D, v: v.setLength(Math.max(.1, v.length() - 1.5) / D), hit: new Set() };
    after(D, () => { if (e.dash === dash || !e.dash) { e.dash = null; e.vel.multiplyScalar(.12); } });
  });
  after(fly + D, () => {
    if (e.dead || !alive(u)) return;
    mendFx(sp, u);
    shock(u.pos, 1.8, EL.marrow.c, .4);
    if (c.own && u.pos.distanceTo(e.pos) < 6) giveHeal(e, u, sp.heal * c.pw);
  });
};
MOVERS.add('longarms');

addLayers({
  steamrise: [['n', .5, 'bandpass', 900, 5200, 1.2, .5], ['o', .46, 'triangle', 90, 240, 0, .3]],
  pistonslam: [['n', .1, 'lowpass', 2600, 260, .8, 1.5], ['o', .3, 'sine', 170, 42, 0, 1.4], ['o', .2, 'square', 420, 210, 0, .12], ['n', .6, 'highpass', 2600, 6000, .8, .5, .06]],
  pinset: [['n', .04, 'bandpass', 3800, 2600, 3, .7], ['n', .04, 'bandpass', 3400, 2400, 3, .7, .12], ['o', .1, 'triangle', 1700, 1500, 0, .12, .12]],
  wiresnap: [['n', .06, 'highpass', 2600, 5200, 1, .9], ['o', .4, 'triangle', 620, 180, 0, .45], ['o', .3, 'sine', 1240, 420, 0, .2]],
  armsout: [['n', .22, 'bandpass', 700, 2400, 1.6, .7], ...[0, .04, .08, .12].map(d => ['n', .035, 'bandpass', 1500 + d * 6000, 900, 3, .7, d])],
  armsgrab: [['n', .07, 'lowpass', 1500, 260, 1, 1], ['o', .16, 'sine', 210, 80, 0, .7]]
}, { steamrise: -17, pistonslam: -9.5, pinset: -17, wiresnap: -13, armsout: -15, armsgrab: -15 });
