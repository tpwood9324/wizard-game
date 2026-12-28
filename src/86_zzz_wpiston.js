// ============================================================ STEAM PISTON, for the Artificer. The base sits at 0 and everything points along +z. head slides out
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

addLayers({
  steamrise: [['n', .5, 'bandpass', 900, 5200, 1.2, .5], ['o', .46, 'triangle', 90, 240, 0, .3]],
  pistonslam: [['n', .1, 'lowpass', 2600, 260, .8, 1.5], ['o', .3, 'sine', 170, 42, 0, 1.4], ['o', .2, 'square', 420, 210, 0, .12], ['n', .6, 'highpass', 2600, 6000, .8, .5, .06]]
}, { steamrise: -17, pistonslam: -9.5 });
