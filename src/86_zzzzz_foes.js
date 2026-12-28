// ============================================================ LAST WARD: WHO COMES THROUGH THE RIFTS, and the crystal they are after
// They are summoned creatures on Umbra's side with nobody behind them, so the host runs them all. The waves are in 83_zlast.js
function atSize(M, k) {
  M.root.scale.multiplyScalar(k);
  M.h *= k;
  M.r *= k;
  return M;
}

// ---- the Hollow soldier: a grave archer that has swapped its bow for a sword
const huskSword = () => lkGeo('lwSw', () => fuse([
  new THREE.BoxGeometry(.07, .95, .018).translate(0, -.62, 0),
  new THREE.ConeGeometry(.05, .16, 4).scale(1, 1, .3).rotateX(Math.PI).translate(0, -1.17, 0),
  new THREE.BoxGeometry(.26, .045, .06).translate(0, -.13, 0),
  new THREE.CylinderGeometry(.022, .022, .2, 8)
]));
function makeHusk(col) {
  const M = makeSkeleton(col), { bow, arms } = M.root.userData.rig, walk = M.update;
  bow.visible = false;
  part(huskSword(), lkMat('lwSwM', () => pbr('metal', '#8f8a84')), arms[0].E, 0, -.32, .03, -1.45);
  let at = 0;
  M.attack = () => { at = 1; };
  M.update = (dt, sp) => {
    walk(dt, sp);
    at = Math.max(0, at - dt * 1.7);
    if (!at) return;
    // back over the shoulder, then down
    const p = 1 - at, up = smoothRise(p, 0, .4) * (1 - smoothRise(p, .5, .68)), down = smoothRise(p, .5, .68) * (1 - smoothRise(p, .8, 1));
    arms[0].A.rotation.x = lerp(lerp(arms[0].A.rotation.x, -2.9, up), -.4, down);
    arms[0].E.rotation.x = lerp(lerp(arms[0].E.rotation.x, -1.1, up), -.1, down);
  };
  return M;
}
// the king of them: a crown of iron, and embers of soul light coming off him
function makeHollowKing(col) {
  const M = atSize(makeHusk(col), 2.3), walk = M.update, gold = lkMat('lwCr', () => pbr('metal', '#c99a3a'));
  const crown = joint(M.root, 0, 1.86, .01);
  part(new THREE.CylinderGeometry(.2, .18, .09, 16, 1, true), lkMat('lwCr2', () => pbr('metal', '#c99a3a', { side: THREE.DoubleSide })), crown);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; part(new THREE.ConeGeometry(.035, i % 2 ? .16 : .25, 5), gold, crown, Math.sin(a) * .19, .12, Math.cos(a) * .19); }
  M.update = (dt, sp) => {
    walk(dt, sp);
    if (Math.random() < dt * 26) P(M.root.position.x + rnd(-.8, .8), M.root.position.y + rnd(.3, 3.6), M.root.position.z + rnd(-.8, .8), 0, rnd(.6, 1.8), 0, 1, .12, .02, 14, EL.necro.l, 1, { hdr: 2.6 });
  };
  return M;
}
function makeWolfFoe(coat, k) {
  const w = makeWolf({ coat, team: ENEMY });
  let at = 0, hit = 0;
  return atSize({
    root: w.root, h: 1.35, r: .62,
    attack() { at = 1; },
    hit() { hit = 1; },
    update(dt, sp) {
      at = Math.max(0, at - dt * 2.4);
      hit = Math.max(0, hit - dt * 6);
      w.U.uHit.value = hit * .5;
      const b = Math.sin(at * Math.PI);
      w.mouth = b * .9;
      w.look = -b * .3;
      w.step(dt, sp / k, clamp((sp / k - 2.5) / 3, 0, 1));
      w.body.position.z = b * .45;
    },
    dispose() { w.dispose(); }
  }, k);
}
// hawks of loose magic. They circle overhead, then stoop
function makeHawkFoe() {
  const h = makeHawk(true), root = new THREE.Group();
  root.add(h.root);
  h.root.scale.setScalar(2.7);
  let ph = rnd(9);
  return {
    root, h: .8, r: .6, foot: 1, dip: 0,   // foot: no ring on the ground under it
    attack() { }, hit() { },
    update(dt) {
      const low = this.dip > .5;
      ph += dt * (low ? 3 : 9);
      h.beat(ph, low ? .2 : 1, low ? .8 : 0);
      h.root.rotation.x = this.dip * .7;
      if (Math.random() < dt * 24) P(root.position.x, root.position.y + .2, root.position.z, 0, 0, 0, .5, .16, .02, 14, EL.storm.l, .8, { hdr: 2.4 });
    },
    dispose() { takeAway(root); }
  };
}
// the crystal everybody is there for
function makeWardstone() {
  const root = new THREE.Group(), stone = pbr('marble', '#e6dccb'), gold = pbr('metal', '#e2b45a'), lit = new THREE.MeshStandardMaterial({ color: '#8fe6ff', emissive: '#3ac4ff', emissiveIntensity: 1.6, roughness: .12, metalness: .1, flatShading: true });
  part(new THREE.CylinderGeometry(1.5, 1.7, .22, 8), stone, root, 0, .11, 0);
  part(new THREE.CylinderGeometry(1.05, 1.3, .24, 8), stone, root, 0, .34, 0);
  part(new THREE.TorusGeometry(1.06, .05, 8, 40).rotateX(Math.PI / 2), gold, root, 0, .47, 0);
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + .785; part(curveTube([[Math.sin(a) * 1.1, .3, Math.cos(a) * 1.1], [Math.sin(a) * 1.35, 1.1, Math.cos(a) * 1.35], [Math.sin(a) * .95, 1.75, Math.cos(a) * .95]], .11, .03, 14, 6), gold, root); }
  const gem = joint(root, 0, 2.5, 0), ring = [joint(root, 0, 2.5, 0), joint(root, 0, 2.5, 0)];
  part(new THREE.OctahedronGeometry(.85).scale(.8, 1.75, .8), lit, gem);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; part(new THREE.OctahedronGeometry(.2).scale(.7, 1.7, .7), lit, gem, Math.sin(a) * 1.05, Math.sin(i * 2.4) * .5, Math.cos(a) * 1.05); }
  ring.forEach((g, i) => part(new THREE.TorusGeometry(1.35 + i * .22, .035, 8, 56), gold, g));
  const light = beam('#4ac8ff', .6, 14);
  root.add(light);
  let hit = 0;
  const calm = new THREE.Color('#3ac4ff'), hurtC = new THREE.Color('#ff4030');
  return {
    root, h: 4.1, r: 1.3, foot: 1, left: 1,
    attack() { },
    hit() { hit = 1; },
    update(dt) {
      hit = Math.max(0, hit - dt * 3);
      const bad = 1 - this.left;
      lit.emissive.copy(calm).lerp(hurtC, clamp(bad * .8 + hit * .5, 0, 1));
      lit.emissiveIntensity = 1.5 + hit * 3 + Math.sin(T * (2 + bad * 6)) * (.3 + bad * .5);
      gem.rotation.y += dt * (.5 + hit * 3);
      gem.position.y = 2.5 + Math.sin(T * 1.3) * .1;
      gem.position.x = Math.sin(T * 50) * .05 * hit;
      ring[0].rotation.set(1.2 + Math.sin(T * .7) * .2, T * .8, 0);
      ring[1].rotation.set(1.9, -T * .6, .4);
      if (Math.random() < dt * 12) P(root.position.x + rnd(-1, 1), root.position.y + rnd(.6, 3.6), root.position.z + rnd(-1, 1), 0, rnd(.4, 1.2), 0, 1.2, .08, .02, 14, bad > .6 ? [1, .3, .2] : [.3, .8, 1], 1, { hdr: 2.6 });
    },
    dispose() { takeAway(root); }
  };
}

Object.assign(UNIT, {
  wardstone: { make: makeWardstone, el: 'ice', fixed: 1, ai() { } },
  husk: { make: makeHusk, el: 'necro', spd: 4.6, reach: 1.7, cd: 1.7, wind: .36, kb: 3.5, up: 1.5 },
  thornwolf: { make: () => makeWolfFoe(3, .92), el: 'nature', spd: 7.2, reach: 1.5, cd: 1.35, wind: .2, kb: 3, up: 1.5 },
  cinder: { make: c => atSize(makeGolem(c), .42), el: 'fire', spd: 5.2, reach: 1.5, cd: 1.7, wind: .4, kb: 6, up: 3.5, slam: 2.1 },
  leyhawk: { make: makeHawkFoe, el: 'storm', ai: hawkAI },
  packmother: { make: () => makeWolfFoe(1, 2.3), el: 'nature', spd: 5.4, reach: 2.4, cd: 1.6, wind: .26, kb: 9, up: 4, ai: bossAI },
  vulkar: { make: c => atSize(makeGolem(c), 1.45), el: 'fire', spd: 3.4, reach: 2.8, cd: 2.1, wind: .45, kb: 12, up: 7, slam: 5.6, hurl: 34, rock: .8, ai: bossAI },
  hollowking: { make: makeHollowKing, el: 'necro', spd: 3.7, reach: 2.8, cd: 1.9, wind: .4, kb: 10, up: 5, slam: 3.6, ai: bossAI }
});
UNIT_IDS.push('wardstone', 'husk', 'thornwolf', 'cinder', 'leyhawk', 'packmother', 'vulkar', 'hollowking');

// ---- every enemy. from: the first wave it is in. cost: how much of a wave it takes up. often: how likely it is to be picked.
// hp and dmg are for wave one, and FOE_GROWS in 83_zlast.js adds to them. hunt: how close a wizard has to be for it to forget the crystal
const FOES = {
  husk: { unit: 'husk', n: 'Hollow soldier', from: 1, cost: 1, often: 5, hp: 75, dmg: 11, hunt: 6 },
  wolf: { unit: 'thornwolf', n: 'Thorn wolf', from: 2, cost: 1.2, often: 3.5, hp: 55, dmg: 9, hunt: 16 },
  archer: { unit: 'skel', n: 'Grave archer', from: 3, cost: 1.5, often: 3, hp: 60, dmg: 8, hunt: 20 },
  cinder: { unit: 'cinder', n: 'Cinderling', from: 6, cost: 1.8, often: 3, hp: 105, dmg: 13, hunt: 5 },
  hawk: { unit: 'leyhawk', n: 'Ley hawk', from: 7, cost: 1.5, often: 2.5, hp: 40, dmg: 11, hunt: 26 },
  shade: { unit: 'shade', n: 'Shade', from: 9, cost: 2.2, often: 2.5, hp: 80, dmg: 7, hunt: 24 },
  golem: { unit: 'golem', n: 'Slag golem', from: 12, cost: 8, often: 1.2, hp: 420, dmg: 24, hunt: 7 },
  // the bosses, one every fifth wave
  packmother: { unit: 'packmother', n: 'The Pack Mother', boss: true, hp: 1000, dmg: 20, hunt: 14, call: 'wolf' },
  vulkar: { unit: 'vulkar', n: 'Vulkar, the Foundry Heart', boss: true, hp: 1200, dmg: 25, hunt: 9, call: 'cinder' },
  hollowking: { unit: 'hollowking', n: 'The Hollow King', boss: true, hp: 1250, dmg: 24, hunt: 9, call: 'husk' }
};
const FOE_UNIT = Object.fromEntries(Object.values(FOES).map(F => [F.unit, F]));
// what their blows are called in the death recap
for (const [k, name, el, ic] of [['husk', 'Rusted sword', 'necro', 'sword'], ['wolf', 'Bite', 'nature', 'claws'], ['archer', 'Grave arrow', 'necro', 'bow'], ['cinder', 'Molten fist', 'fire', 'nova'], ['hawk', 'Talons', 'storm', 'wings'], ['shade', 'Claws in the dark', 'void', 'claws'], ['golem', 'Fist of slag', 'earth', 'nova'], ['packmother', 'The Pack Mother’s jaws', 'nature', 'claws'], ['vulkar', 'Molten hammer', 'fire', 'nova'], ['hollowking', 'The King’s blade', 'necro', 'sword']]) {
  const id = 'foe_' + k;
  SPELLS[id] = { id, name, el, cat: 'innate', kind: 'foe', foe: FOES[k].n, cd: 1, mana: 0, dmg: 0, price: 0, d: '', i: SPELL_IDS.length };
  SPELL_IDS.push(id);
  ICON[id] = ic;
  FOES[k].sp = SPELLS[id];
}

// ============================================================ HOW THEY THINK. Walking, biting and shooting are in minionAI, in 80_game.js
const isFoe = u => !!u && !!u.minion && u.team === 1 && isMode('last') && !!FOE_UNIT[u.kind];
const isBoss = u => isFoe(u) && !!FOE_UNIT[u.kind].boss;
// a wizard close by, or else the crystal. Returns [who, how far]. Hurting one makes it notice you from further away
function foeTarget(m) {
  const C = SIEGE.stone, angry = T - (m.hitT || -9) < 3 ? 1.7 : 1, flat = !UNIT[m.kind].shoot && m.kind !== 'leyhawk';
  let b = null, bd = m.lost ? 120 : m.foe.hunt * angry;
  for (const u of foes(m.team)) {
    if (u === C || has(u, 'hidden') || has(u, 'encase')) continue;
    if (flat && u.pos.y > m.pos.y + 2.4 && u.g) continue;   // up on something it cannot reach
    const d = u.pos.distanceTo(m.pos);
    if (d < bd) { bd = d; b = u; }
  }
  if (!C || C.dead) return [b, b ? bd : 1e9];
  const cd = Math.max(.1, C.pos.distanceTo(m.pos) - C.r * .8);
  return b && !(cd < 3 && bd > 4) ? [b, bd] : [C, cd];
}
function hawkAI(m, dt) {
  const [t] = foeTarget(m);
  if (!t || ['freeze', 'stun', 'float', 'laugh'].some(n => has(m, n))) return;
  const A = m.fly || (m.fly = { a: rnd(6.28), s: pick([-1, 1]), next: T + rnd(2, 4), down: 0 }), slow = (has(m, 'slow') ? m.st.slow.v : 1) * (m.quick || 1), d0 = t.pos.distanceTo(m.pos) - (t.minion ? t.r : 0);
  let to, v;
  if (A.down) {
    to = v3(t.pos.x, t.pos.y + 1, t.pos.z);
    v = 15 * slow;
    if (d0 < 1.7) {
      const k = away(t, m.pos, 4, 2);
      minionHit([m.id, t.id, m.sp.i, m.dmg, r2(k.x), r2(k.y), r2(k.z), 0, 0, 0, 0]);
      m.at = T;
      A.down = 0;
    } else if (T > A.down) A.down = 0;
    if (!A.down) { A.next = T + rnd(2.4, 4.4); A.a = Math.atan2(m.pos.x - t.pos.x, m.pos.z - t.pos.z); }
  } else {
    A.a += dt * A.s * 1.1 * slow;
    to = v3(t.pos.x + Math.sin(A.a) * 7.5, t.pos.y + 5.2 + Math.sin(T * 1.3 + m.id) * .7, t.pos.z + Math.cos(A.a) * 7.5);
    v = 8.5 * slow;
    if (T > A.next && d0 < 14 && los(v3(m.pos.x, m.pos.y + .4, m.pos.z), midOf(t))) { A.down = T + 1.6; sfx('screech', m.pos, .5, 1.3); }
  }
  const d = to.sub(m.pos), L = d.length() || 1;
  d.multiplyScalar(Math.min(1, v * dt / L));
  m.pos.add(d);
  if (pushOut(m.pos, .5, m.pos.y, m.pos.y + .8)) m.pos.y += v * dt * 1.2;   // up and over whatever is in the way
  const g = groundAt(m.pos.x, m.pos.z, m.pos.y + 1);
  if (g > -5 && m.pos.y < g + .6) m.pos.y = g + .6;
  m.yaw += angDiff(m.yaw, Math.atan2(d.x, d.z)) * Math.min(1, dt * 7);
  m.model.dip = damp(m.model.dip, A.down ? 1 : 0, 8, dt);
}

// ---- bosses. The floor glows where something is about to come up, and everybody has that long to get off it
const RISE_EL = ['nature', 'fire', 'necro'];
SHAPE.erupt = span(0, 7);   // [boss, x, y, z, radius, seconds of warning, element, damage]
FROM_HOST.add('erupt');
EV.erupt = d => {
  const p = v3(d[1], d[2], d[3]), r = clamp(d[4], 1, 9), wait = clamp(d[5], .3, 4), el = RISE_EL[d[6]] || 'fire', id = d[0];
  groundZone(p, r, el, wait + .1);
  runeCircle(p, EL[el].c, r, wait + .1);
  after(wait, () => {
    const m = minions.get(id);
    if (!m || !MS || MS.ph !== 'fight') return;
    fxImpact(el, v3(p.x, p.y + .5, p.z), 2, true);
    shock(p, r * 1.2, EL[el].c, .5);
    burst(p, 26, { spd: [1, 4], up: 9, life: [.4, .9], s0: .22, s1: .05, tile: 14, c: EL[el].l, c2: EL[el].l2, hdr: 3, grav: 12 });
    if (el === 'necro') for (let i = 0; i < 5; i++) { const a = i * 1.257; spike(v3(p.x + Math.cos(a) * r * .5, p.y, p.z + Math.sin(a) * r * .5), rnd(1, 1.8), 'earth', 0, .8, a); }
    shakeAt(p, .5, 30);
    sfx('boom', p, .9, 1.1);
    if (!isHost() || m.dead) return;
    for (const u of foes(m.team)) if (u !== SIEGE.stone && Math.hypot(u.pos.x - p.x, u.pos.z - p.z) < r + (u.r || PR) * .6 && u.pos.y < p.y + 2.2 && u.pos.y > p.y - 2) {
      const k = away(u, p, 5, 6);
      minionHit([m.id, u.id, m.sp.i, d[7], r2(k.x), r2(k.y), r2(k.z), 0, 0, 0, 0]);
    }
  });
};
function erupt(m, x, z, y, r, wait, share) {
  const g = groundAt(x, z, y + 1.6, .1);
  if (g > -5) bcast('erupt', [m.id, r2(x), r2(g), r2(z), r, wait, RISE_EL.indexOf(UNIT[m.kind].el), +(m.dmg * share).toFixed(1)]);
}
function bossAI(m, dt) {
  minionAI(m, dt, true);
  if (['freeze', 'stun', 'float', 'laugh'].some(n => has(m, n))) return;
  const B = m.mind || (m.mind = { next: T + 5, n: 0, called: 0 }), left = m.hp / m.maxHp, wild = left < .4;
  // it calls for help at three quarters, a half and a quarter of its health
  if (left < .75 - .25 * B.called && B.called < 3) {
    B.called++;
    callFoes(m.foe.call, 2 + Math.round(siegeSize()) + B.called);
    if (m.kind === 'hollowking') callFoes('archer', 1 + B.called);
    bcast('say', ['', m.foe.n + ' calls for help']);
    if (m.kind === 'packmother') sfx('screech', m.pos, 1.4, .6);
  }
  if (T < B.next) return;
  const near = [...ents.values()].filter(e => e.team !== m.team && !e.dead && !has(e, 'safe') && !e.sanc && e.pos.distanceTo(m.pos) < 34);
  if (!near.length) { B.next = T + 1; return; }
  B.next = T + (wild ? 3 : 4.6);
  B.n++;
  const t = pick(near), ahead = (e, s) => [e.pos.x + (e.vel.x || 0) * s, e.pos.z + (e.vel.z || 0) * s];
  if (m.kind === 'packmother') {   // she jumps on somebody
    const [x, z] = ahead(t, .5), D = Math.hypot(x - m.pos.x, z - m.pos.z), k = Math.min(1, 18 / (D || 1));
    erupt(m, m.pos.x + (x - m.pos.x) * k, m.pos.z + (z - m.pos.z) * k, t.pos.y, 3.2, .95, 1.4);
    m.kv.set((x - m.pos.x) * k * 4, 0, (z - m.pos.z) * k * 4);
    m.vel.y = 10;
    m.g = false;
    m.atN++;
    m.model.attack();
  } else if (m.kind === 'vulkar') {   // the floor under everybody's feet, again and again
    for (let i = 0; i < (wild ? 4 : 2); i++) after(i * .5, () => {
      if (m.dead || MS.ph !== 'fight') return;
      for (const e of near) if (!e.dead) { const [x, z] = ahead(e, i ? .3 : .7); erupt(m, x + rnd(-1, 1) * i, z + rnd(-1, 1) * i, e.pos.y, 3, 1.1, 1.1); }
    });
  } else {   // graves opening in a line, from him to somebody. Below 40% health, in three lines
    const a0 = Math.atan2(t.pos.x - m.pos.x, t.pos.z - m.pos.z);
    for (const o of wild ? [-.5, 0, .5] : [0]) for (let i = 1; i < 7; i++) after(i * .12, () => {
      if (!m.dead && MS.ph === 'fight') erupt(m, m.pos.x + Math.sin(a0 + o) * (1 + i * 3.4), m.pos.z + Math.cos(a0 + o) * (1 + i * 3.4), lerp(m.pos.y, t.pos.y, i / 6), 2, .8, 1.2);
    });
  }
}
// freezing a boss for good would be no fight at all: it is held for a third as long, and not again for a while
const HOLDS_BOSS = new Set(['freeze', 'stun', 'float', 'root', 'blind', 'laugh', 'grab', 'dance', 'roll', 'baby', 'silence']);
function tameBoss(u, st, sd, sv) {
  if (!st || !isBoss(u)) return [st, sd, sv];
  if (st === 'slow' || st === 'heavy') return [st, sd, lerp(sv, 1, .6)];
  if (!HOLDS_BOSS.has(st)) return [st, sd, sv];
  if (T < (u.tameU || 0)) return [0, 0, 0];
  u.tameU = T + 7;
  return [st, Math.max(.3, sd * .35), sv];
}
