// ============================================================ THE SWARMCALLER: small swarms that hold ground, and a wizard who can turn into one
// A placed swarm is a summon with a nest for a body, so any class can break it, and the machine of whoever made it decides who it bites
const BUGC = [.05, .04, .035], isNest = m => !!(m && m.minion && UNIT[m.kind].nest);
const nestsOf = e => [...minions.values()].filter(m => isNest(m) && m.by === e.id && !m.dead).sort((a, b) => a.id - b.id);
const frenzied = m => (m.frenzyU || 0) > T, nestSpell = m => m.sp || summonSpell(m.kind);
const nestR = m => nestSpell(m).r * (frenzied(m) ? 1 + (FRENZY.r - 1) * Math.min(1, (m.frenzyU - T) * 4, (T - m.frenzyT) * 5) : 1);
const swUp = p => v3(p.x, p.y + .5, p.z);

// ---- sparks of the class: dark specks with a few gold ones among them
const specks = (p, n, spd = 5, o = {}) => burst(p, n, Object.assign({ spd: [spd * .3, spd], life: [.35, .9], s0: .1, s1: .04, tile: 14, c: BUGC, c2: Math.random() < .5 ? EL.swarm.l : BUGC, a: .95, add: .05, drag: 2.2, up: 1 }, o));
TRAIL.swarm = (x, y, z, v) => { if (Math.random() < .4) P(x, y, z, rnd(-.4, .4), rnd(-.3, .3), rnd(-.4, .4), rnd(.15, .35), .05, .02, 14, Math.random() < .4 ? EL.swarm.l : BUGC, .9, { add: .1, hdr: 1.4 }); };
IMPACT.swarm = (p, s) => { specks(p, 12 * s, 6 * s); burst(p, 4 * s, { spd: [2, 7], life: [.12, .3], s0: .05, s1: .01, tile: 1, c: EL.swarm.l2, c2: EL.swarm.l, hdr: 3, str: .12 }); };
HIT_LOOK.stingers = (p, s) => { specks(p, 4, 4); burst(p, 2, { spd: [1, 4], life: [.1, .2], s0: .05, s1: .01, tile: 1, c: EL.swarm.l2, hdr: 3, str: .1 }); };
DECALS.swarm = g => { g.fillStyle = 'rgba(16,12,8,.75)'; for (let i = 0; i < 110; i++) { const a = i * 2.4, r = 12 + (i * 37 % 100); g.beginPath(); g.ellipse(Math.cos(a) * r, Math.sin(a) * r, 5, 2.4, a * 3, 0, 7); g.fill(); } };
RINGS.swarm = { flow: [.02, '#8a6a14', '#ffe08a', .02, 0], look: 'wasp', n: 13, s: .75 };

// ============================================================ PUTTING A SWARM DOWN
for (const [k, hp] of [['swrats', 60], ['swhive', 65], ['swcrows', 60], ['swwebs', 40], ['swflies', 45], ['swleech', 60]]) {
  UNIT[k] = { make: col => makeNest(k, col), el: 'swarm', hp, fixed: 1, folds: true, nest: 1 };
  UNIT_IDS.push(k);
}
function putNest(c, p) {
  const { sp, e } = c;
  if (!DRY.on && onSpawn(p)) return noTrapHere(c);
  sfx(NEST_CRY[sp.unit], p, 1.1);
  specks(swUp(p), 26, 6);
  decal(p, sp.r * .8, 'swarm', sp.dur + 3);
  // they run out of his sleeves to the spot
  const from = e.model.root.visible ? e.model.tip(v3()) : v3(e.pos.x, e.pos.y + 1, e.pos.z);
  for (let i = 0; i < (Q ? 26 : 12); i++) { const l = rnd(.25, .55); P(from.x, from.y, from.z, (p.x - from.x) / l + rnd(-1, 1), (p.y - from.y) / l + rnd(0, 2), (p.z - from.z) / l + rnd(-1, 1), l, .09, .07, 14, i % 4 ? BUGC : EL.swarm.l, 1, { add: .1 }); }
  if (!isHost() || REPLAY.on || DRY.on) return;
  const out = nestsOf(e);
  while (out.length >= SWARMS_MOST) killMinion(out.shift());
  const id = H.minId++;
  minions.set(id, new Minion(id, sp.unit, e.team, p, 0, { hp: UNIT[sp.unit].hp * c.pw, by: e.id, dmg: sp.dmg * c.pw, u: T + sp.dur, sp }));
}
KIND.nest = (c, o, dir, t) => putNest(c, t.clone());
// a hive hangs a little way off whatever was pointed at. On a floor it stands on it, with its bees at head height
KIND.hive = (c, o, dir, t) => {
  const { sp, e } = c, a = v3(e.pos.x, e.pos.y + 1.4, e.pos.z), d = t.clone().sub(a), L = d.length() || 1;
  d.divideScalar(L);
  const far = Math.min(L + 1, sp.reach), b = a.clone().addScaledVector(d, far), f = ray(a, b, .05);
  let p = a.clone().addScaledVector(d, Math.min(L, sp.reach)), n = null;
  if (f < 1) { n = RH.n.clone(); p.lerpVectors(a, b, f).addScaledVector(n, .4); }
  // through a Riftwalker's door, or with nothing there: down to the floor
  if (!n) { const g = groundAt(p.x, p.z, p.y + 1, .1); if (g > -5 && p.y - g < 6) { p.y = g; n = v3(0, 1, 0); } else p.copy(e.pos); }
  if (!n || n.y > .5) p.y += .75;
  putNest(c, p);
};
GROUNDED.add('nest').add('herd');
THROUGH.add('nest').add('herd');

// ============================================================ WHAT EACH SWARM DOES. Runs only where the summon is run: see WHO RUNS A SUMMON
STATES.add('glow');
NEW_AILS.push('glow');
const onFloorOf = (m, u) => Math.abs(u.pos.y - m.pos.y) < .55, flatFrom = (m, u) => Math.hypot(u.pos.x - m.pos.x, u.pos.z - m.pos.z);
const nestSees = (m, u) => los(v3(m.pos.x, m.pos.y + (m.kind === 'swhive' ? 0 : .8), m.pos.z), midOf(u));
const inNest = (m, u, R) => {
  const w = .15;   // the ring on the floor is honest: the middle of the body has to be in it
  if (has(u, 'hidden') && m.kind === 'swcrows') return false;
  if (m.kind === 'swhive' || m.kind === 'swflies') return midOf(u).distanceTo(m.kind === 'swhive' ? m.pos : swUp(m.pos)) < R + w && nestSees(m, u);
  if (m.kind === 'swcrows') return flatFrom(m, u) < R + w && u.pos.y > m.pos.y - 1.2 && u.pos.y < m.pos.y + nestSpell(m).tall && nestSees(m, u);
  return flatFrom(m, u) < R + w && onFloorOf(m, u) && nestSees(m, u);
};
const NESTS = {
  swrats: (m, u, k) => nestBite(m, u, m.dmg * k, m.sp.st),
  swleech: (m, u, k) => {   // in his own name, so that what they drink reaches him
    const e = ents.get(m.by);
    if (e) hurt(e, u, m.sp, m.dmg * k, { st: ['slow', .7, .85] });
  },
  swhive: (m, u, k) => {
    const S = m.stay || (m.stay = new Map()), q = S.get(u.id), n = q && T - q.t < SWARM_TICK * 1.7 ? q.n + 1 : 0;
    S.set(u.id, { t: T, n });
    nestBite(m, u, Math.min(m.sp.most / m.sp.dmg * m.dmg, m.dmg * (1 + n * m.sp.ramp / m.sp.dmg)) * k);
  },
  swflies: (m, u) => nestBite(m, u, 0, ['glow', 1, 1])
};
function nestBite(m, u, amt, st, kb) {
  minionHit([m.id, u.id, m.sp.i, +amt.toFixed(1), kb ? r2(kb.x) : 0, kb ? r2(kb.y) : 0, kb ? r2(kb.z) : 0, st ? st[0] : 0, st ? st[1] : 0, st ? st[2] : 0, 0]);
}
function nestAI(m, dt) {
  if (!m.sp || !m.home) return;
  if (m.go) {   // on its way somewhere else. It bites nobody until it gets there
    const k = clamp((T - m.go.t) / m.go.d, 0, 1);
    m.pos.lerpVectors(m.go.from, m.go.to, k);
    m.pos.y += Math.sin(k * Math.PI) * 1.4;
    if (k >= 1) { m.pos.copy(m.go.to); m.home.copy(m.go.to); m.go = null; m.at = T + .35; }
    return;
  }
  if (m.kind === 'swhive' && TILES.length) {   // a hive hangs a little above its floor
    if (m.hang === undefined) { const h = m.pos.y - groundAt(m.pos.x, m.pos.z, m.pos.y); m.hang = h < 1.6 ? h : 0; }
    for (const p of [m.pos, m.home]) { p.y -= m.hang; floorCarry(p); p.y += m.hang; }
  } else {
    floorCarry(m.pos);   // it rides on moving floors
    floorCarry(m.home);
  }
  leanNest(m, dt);
  if (T - m.born < NEST_WAKE || m.kind === 'swwebs' || ['freeze', 'stun', 'float'].some(n => has(m, n))) return;
  const R = nestR(m), k = frenzied(m) ? FRENZY.dmg : 1;
  if (m.kind === 'swcrows') { crowsWatch(m, R, k, dt); return; }
  if (T < m.at) return;
  // everybody has a clock of their own, so whoever sets foot in it is bitten at once, and then every SWARM_TICK seconds
  const due = m.due || (m.due = new Map());
  let any = false;
  for (const u of [...foes(m.team)]) {
    if (isNest(u) || T < (due.get(u.id) || 0) || !inNest(m, u, R)) continue;
    due.set(u.id, T + SWARM_TICK);
    any = true;
    NESTS[m.kind](m, u, k);
  }
  if (any) m.atN++;
}
// ---- the main spell draws the nearest one toward whoever it stung. It never leaves its place by more than LURE_FAR, or its floor
const LEANS = ['swrats', 'swleech', 'swcrows'];
function leanNest(m, dt) {
  if (!LEANS.includes(m.kind)) return;
  const q = m.lure && T < m.lure.u && alive(m.lure.t) ? m.lure.t.pos : null, x = q ? q.x - m.home.x : 0, z = q ? q.z - m.home.z : 0, l = Math.hypot(x, z), k = l > .05 ? Math.min(1, LURE_FAR / l) : 0;
  const tx = m.home.x + x * k, tz = m.home.z + z * k, dx = tx - m.pos.x, dz = tz - m.pos.z, d = Math.hypot(dx, dz);
  if (d < .02) return;
  const s = Math.min(d, 6.5 * dt), p = { x: m.pos.x + dx / d * s, z: m.pos.z + dz / d * s };
  pushOut(p, .3, m.pos.y + STEP, m.pos.y + 1);
  const g = groundAt(p.x, p.z, m.pos.y + STEP);
  if (Math.abs(g - m.home.y) > 1) return;
  m.pos.set(p.x, g, p.z);
}
SHOT_END.stingers = s => {
  if (!s.own || !s.hit.size) return;
  const u = [...s.hit][0];
  let b = null, bd = 9;
  for (const m of nestsOf(s.c.e)) { const d = flatFrom(m, u); if (LEANS.includes(m.kind) && !m.go && d < bd && u !== m) { bd = d; b = m; } }
  if (b) b.lure = { t: u, u: T + .9 };
};
// ---- crows: whoever has been still for a moment is dived on
function crowsWatch(m, R, k, dt) {
  const S = m.watch || (m.watch = new Map());
  for (const u of [...foes(m.team)]) {
    if (isNest(u)) continue;
    let q = S.get(u.id);
    if (!inNest(m, u, R)) { if (q) S.delete(u.id); continue; }
    if (!q) S.set(u.id, q = { p: u.pos.clone(), still: 0, stay: 0, next: 0 });
    const v = u.pos.distanceTo(q.p) / Math.max(dt, .001);
    q.p.copy(u.pos);
    q.v = damp(q.v ?? 5, v, 12, dt);
    q.still = q.v < m.sp.slow ? q.still + dt : 0;
    q.stay += dt;
    if ((q.still < m.sp.still && q.stay < m.sp.linger) || T < q.next) continue;
    q.next = T + m.sp.again;
    m.atN++;
    m.model.attack();
    m.prey = u;
    after(.22, () => { if (m.dead || !alive(u) || MS.ph !== 'fight') return; nestBite(m, u, m.dmg * k, 0, away(u, m.pos, 1.5, 0)); });
  }
}
// ---- a web is sprung by the host alone, since that is who can take it away again
function springWebs() {
  if (!isHost() || !MS || MS.ph !== 'fight' || REPLAY.on) return;
  for (const m of [...minions.values()]) {
    if (m.kind !== 'swwebs' || T - m.born < NEST_WAKE || m.go) continue;
    for (const u of [...foes(m.team)]) {
      if (u.minion || flatFrom(m, u) > nestR(m) + .2 || !onFloorOf(m, u)) continue;
      const st = m.sp.st;
      EV.hit([m.id, u.id, m.sp.i, m.dmg * (frenzied(m) ? FRENZY.dmg : 1), 0, 0, 0, st[0], st[1], st[2], 0]);
      sfx('skitter', m.pos, 1.3, 1.2);
      killMinion(m);
      break;
    }
  }
}
// ---- thick with crows: computer wizards cannot see through them either. Anybody already close to the birds can
function crowsBetween(a, b) {
  for (const m of minions.values()) {
    if (m.kind !== 'swcrows' || T - m.born < NEST_WAKE) continue;
    const x = b.x - a.x, z = b.z - a.z, k = clamp(((m.pos.x - a.x) * x + (m.pos.z - a.z) * z) / (x * x + z * z || 1), 0, 1), y = lerp(a.y, b.y, k);
    if (Math.hypot(a.x + x * k - m.pos.x, a.z + z * k - m.pos.z) < 1.2 && y > m.pos.y + .6 && y < m.pos.y + 4.4 && Math.hypot(a.x - m.pos.x, a.z - m.pos.z) > 3.5) return true;
  }
  return false;
}

// ---- how they look and sound, on every machine
const NEST_CRY = { swrats: 'squeak', swhive: 'buzz', swcrows: 'caw', swwebs: 'skitter', swflies: 'twinkle', swleech: 'slurp' };
function showNest(m, dt) {
  const R = nestR(m), M = m.model, p = m.pos, l = m.team === (me ? me.team : 0);
  if (M.bit > (m.bitSeen || 0)) {
    m.bitSeen = M.bit;
    let u = null, bd = R + 1.2;
    for (const f of foes(m.team)) if (!isNest(f)) { const d = flatFrom(m, f); if (d < bd) { bd = d; u = f; } }
    if (m.kind === 'swcrows' && u) { M.dive = { i: Math.floor(rnd(5)), at: midOf(u), u: T + .34, t: u }; sfx('caw', u.pos, .9, rnd(1, 1.25)); }
    else if (u) { specks(midOf(u), 5, 3); if (m.kind !== 'swflies') sfx(NEST_CRY[m.kind], u.pos, .4, rnd(1.1, 1.4)); }
  }
  if (M.dive) { if (T > M.dive.u) M.dive = null; else M.dive.at.copy(midOf(M.dive.t)); }
  M.show(m, R, dt);
  if (!m.hum || T > m.hum) { m.hum = T + rnd(1.3, 2.2); if (m.kind !== 'swwebs' && m.kind !== 'swflies') sfx(NEST_CRY[m.kind], p, .28, rnd(.85, 1.1)); }
  const rate = Q ? 1 : .5;
  if (m.kind === 'swcrows') {   // loose feathers, and for the other side a gloom that is hard to see through
    if (Math.random() < dt * 5 * rate) P(p.x + rnd(-R, R) * .7, p.y + rnd(2, 4), p.z + rnd(-R, R) * .7, rnd(-.4, .4), -.6, rnd(-.4, .4), 1.6, .13, .1, 8, [.05, .05, .08], 1, { add: 0, spin: 3, fin: .1 });
    if (!l && Math.random() < dt * 24 * rate) { const a = rnd(6.283), r = R * Math.sqrt(Math.random()) * .9; P(p.x + Math.cos(a) * r, p.y + rnd(1, 3.6), p.z + Math.sin(a) * r, -Math.sin(a) * 2, 0, Math.cos(a) * 2, .9, .9, 1.4, 2, [.02, .02, .035], .5, { add: 0, fin: .3 }); }
  } else if (m.kind === 'swflies') {
    if (Math.random() < dt * 22 * rate) { const a = rnd(6.283), r = R * Math.sqrt(Math.random()); P(p.x + Math.cos(a) * r, p.y + rnd(.1, 1.9), p.z + Math.sin(a) * r, rnd(-.3, .3), rnd(-.1, .4), rnd(-.3, .3), 1.2, .09, .02, 14, [.95, 1, .3], 1, { hdr: 2.6, fin: .4 }); }
  } else if (m.kind === 'swleech') {
    if (Math.random() < dt * 7 * rate) { const a = rnd(6.283), r = R * Math.random(); P(p.x + Math.cos(a) * r, p.y + .08, p.z + Math.sin(a) * r, 0, .5, 0, .6, .07, .15, 14, [.3, .02, .06], .8, { add: .1 }); }
  } else if (m.kind === 'swrats' && Math.random() < dt * 5 * rate) { const a = rnd(6.283); P(p.x + Math.cos(a) * R * .8, p.y + .08, p.z + Math.sin(a) * R * .8, 0, .4, 0, .7, .15, .4, 2, [.3, .25, .2], .25, { add: 0, fin: .3 }); }
  if (frenzied(m) && Math.random() < dt * 50 * rate) { const a = rnd(6.283); P(p.x + Math.cos(a) * R, p.y + .1, p.z + Math.sin(a) * R, -Math.sin(a) * 3, rnd(.5, 2), Math.cos(a) * 3, .5, .1, .02, 14, [1, .35, .1], 1, { hdr: 2.6 }); }
}

// ============================================================ WHAT HE DOES WITH THE ONES THAT ARE OUT
KIND.swfrenzy = c => {
  const { sp, e } = c, L = nestsOf(e);
  if (!L.length) { if (c.own) notUsed(c, 'You have no swarms out'); return; }
  sfx('buzz', e.pos, 1.2, 1.3);
  for (const m of L) { m.frenzyT = T; m.frenzyU = T + sp.dur; shock(m.pos, nestR(m) * 1.3, '#ff6a2a', .4); specks(swUp(m.pos), 22, 7); sfx(NEST_CRY[m.kind], m.pos, 1.2, 1.25); }
};
// the one furthest from t goes there. Hives hang themselves up again at head height
KIND.herd = (c, o, dir, t) => {
  const { sp, e } = c, L = nestsOf(e).filter(m => !m.go);
  if (!L.length) { if (c.own) notUsed(c, 'You have no swarms out'); return; }
  if (onSpawn(t)) return noTrapHere(c);
  const m = L.reduce((a, b) => b.pos.distanceTo(t) > a.pos.distanceTo(t) ? b : a), to = t.clone();
  if (m.kind === 'swhive') to.y += .75;
  m.go = { from: m.pos.clone(), to, t: T, d: clamp(m.pos.distanceTo(to) / 26, .35, 1.3) };
  m.lure = null;
  if (m.stay) m.stay.clear();
  if (isHost() && m.u) m.u += sp.more;
  sfx(NEST_CRY[m.kind], m.pos, 1.3, .9);
  specks(swUp(m.pos), 20, 6);
  after(m.go.d, () => { shock(to, nestSpell(m).r, EL.swarm.c, .35); sfx(NEST_CRY[m.kind], to, 1); });
};
// on machines that do not run it, the summon's place comes over the network and this only has to end
function endGo(m) { if (m.go && !drives(m) && T > m.go.t + m.go.d) { m.go = null; m.home.copy(m.pos); } }

// ---- Trade Places. The caster's machine picks which swarm, and says so by sending where it comes out
const swOut = m => { const g = groundAt(m.pos.x, m.pos.z, m.pos.y + .4, .1); return g > -5 && m.pos.y - g < 9 ? v3(m.pos.x, g, m.pos.z) : null; };
function swarmToward(e, dir, sp) {
  const E = eye(e);
  let b = null, bs = -9;
  for (const m of nestsOf(e)) {
    if (m.go || m.pos.distanceTo(e.pos) > sp.reach || m.pos.distanceTo(e.pos) < 2.5) continue;
    const p = swOut(m);
    if (!p) continue;
    const s = swUp(m.pos).sub(E).normalize().dot(dir);
    if (s > bs) { bs = s; b = p; }
  }
  return b;
}
KIND.tradeplaces = (c, o, dir, t) => {
  const { sp, e } = c, a = v3(e.pos.x, e.pos.y + 1, e.pos.z);
  if (t.distanceTo(e.pos) < 1) { if (c.own) notUsed(c, 'No swarm to go to'); return; }
  for (const n of ['float', 'laugh', 'grab', 'dance', 'roll', 'root', 'slow']) delete e.st[n];
  specks(a, 50, 8, { rad: .5 });
  specks(v3(t.x, t.y + 1, t.z), 50, 8, { rad: .5 });
  sfx('scurry', a, 1.2);
  sfx('scurry', t, 1.2, 1.2);
  if (!c.own) return;
  const from = e.pos.clone();
  e.pos.copy(t);
  pushOut(e.pos, PR, e.pos.y + STEP, e.pos.y + PH);
  e.vel.multiplyScalar(.2);
  e.buf.length = 0;
  e.dash = null;
  startWarp(e, from, 'swarm');
};
for (const k of ['scatter', 'tradeplaces', 'greatswarm']) MOVERS.add(k);

// ============================================================ LOCUST CURTAIN
KIND.locusts = (c, o, dir, t) => {
  const { sp, e } = c, f = flatDir(dir), sx = f.z, sz = -f.x, D = clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), 2.5, 9), p = e.pos.clone().addScaledVector(f, D), g = groundAt(p.x, p.z, e.pos.y + 2.5, .2);
  p.y = g < -5 ? e.pos.y : g;
  const K = { team: e.team, p, f, sx, sz, w: sp.w, h: sp.h, u: T + sp.dur, hp: sp.hp * c.pw, mark(q, s) {
    this.hp -= (s && s.sp.dmg || 10) * (s && s.c ? s.c.pw : 1);
    specks(q, 14, 5);
    sfx('munch', q, .9, rnd(.85, 1.2));
    if (this.hp <= 0) this.u = 0;
  } };
  if (!DRY.on) curtains.push(K);
  sfx('buzz', p, 1.3, .8);
  const n = swMany(120), H0 = makeHerd('locust', n, 'wall', { tall: sp.h, size: 1.15 }), t0 = T, col = sideCol(e.team), edge = new THREE.Mesh(lkGeo('swEdge', () => new THREE.BoxGeometry(1, .035, .035)), lkMat('swEdge' + col, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.6), transparent: true, opacity: .8 }))), all = new THREE.Group();
  edge.position.set(p.x, p.y + .05, p.z);
  edge.rotation.y = Math.atan2(f.x, f.z);
  all.add(H0.im, edge);
  addLive(all, sp.dur + .4, (k, dt) => {
    const s = T - t0, over = K.u < T, up = easeOut(s * 3);
    if (over && !K.end) { K.end = T; specks(v3(p.x, p.y + sp.h / 2, p.z), 40, 7, { rad: 1 }); }
    const out = K.end ? clamp(1 - (T - K.end) * 3, 0, 1) : 1;
    edge.scale.x = Math.max(.01, sp.w * up * out);
    H0.im.count = Math.max(6, Math.ceil(n * clamp(.3 + .7 * K.hp / (sp.hp * c.pw), .3, 1)));   // you can see how much is left
    runHerd(H0, p, sp.w / 2 * up, dt, { sx, sz, grow: Math.max(.001, up * out) });
    if (T > (K.hum || 0) && out === 1) { K.hum = T + .9; sfx('buzz', p, .35, rnd(.7, .85)); }
  }, () => H0.dispose());
};

// ============================================================ BEETLE SHELL AND MOTH SHROUD
CAST_FX.beetleshell = c => {
  const { sp, e } = c, n = 26, im = bugMesh('beetle', n, true), L = Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; return v3(Math.cos(a) * r, y, Math.sin(a) * r); }), q = new THREE.Quaternion(), up = v3(0, 1, 0), t0 = T;
  sfx('clack', e.pos, 1.2);
  addLive(im, sp.dur, () => {
    const s = T - t0, k = easeOut(s * 3.5), left = clamp(e.shield / (e.shieldMax || 1), 0, 1);
    im.visible = s < .1 || (e.shieldU > T && e.shield > 0 && !e.dead && !seeFp(e) && !has(e, 'hidden') && !swGone(e));
    im.count = Math.max(4, Math.ceil(n * left));   // they drop off one by one as it wears down
    const P0 = e.model.root.position;
    L.forEach((d, i) => { q.setFromUnitVectors(up, d); _bugP.copy(d).applyAxisAngle(up, T * .5); q.setFromUnitVectors(up, _bugP); im.setMatrixAt(i, _bugM.compose(_bugT.set(P0.x + _bugP.x * .78 * (2.4 - 1.4 * k), P0.y + 1 + _bugP.y * 1.08 * (2.4 - 1.4 * k), P0.z + _bugP.z * .78 * (2.4 - 1.4 * k)), q, _bugS.setScalar(Math.max(.001, 1.5 * k)))); });
    im.instanceMatrix.needsUpdate = true;
  }, () => im.dispose());
};
BOOM_FX.beetleshell = (c, p) => { specks(v3(p.x, p.y + 1, p.z), 60, 12); sfx('clack', p, 1.4, .8); };
KIND.moths = (c, o, dir) => { if (c.own) sendHelp(c, whoFor(c, o, dir) || c.e); };
HELP.mothshroud = (c, u) => {
  const { sp } = c;
  if (carrying(u)) { if (c.own) notUsed(c, 'Not while they carry the flag'); return; }
  const D = sp.dur * (1 + .1 * (c.rk - 1)), H0 = makeHerd('moth', swMany(14), 'storm', { tall: 1.7, size: .95, speed: .55 }), st = { u: T + D, v: 1 };
  u.st.hidden = st;
  sfx('flutter', u.pos, 1.3);
  if (u === me && u !== c.e) ui.banner('', c.e.name + ' covered you in moths', 1.4);
  const mine = !me || me.team === u.team;
  addLive(H0.im, D + .5, (k, dt) => {
    const s = k * (D + .5), on = u.st.hidden === st && has(u, 'hidden') && alive(u);
    // a cloud of them as it starts. After that his own side sees them all, and the other side only two strays
    H0.im.count = !mine && s > .5 ? Math.min(2, H0.L.length) : H0.L.length;
    H0.im.visible = !(seeFp(u) && s > .6);
    if (!on && s > .3 && !H0.off) { H0.off = T; specks(midOf(u), 12, 4, { c: [.7, .65, .5] }); }
    runHerd(H0, u.pos, .75, dt, { grow: H0.off ? Math.max(.001, 1 - (T - H0.off) * 3) : 1 });
  }, () => H0.dispose());
};

// ============================================================ COMING APART: rats, crows, and all of them at once
const swGone = e => !!(has(e, 'ratrun') || has(e, 'greatswarm') || has(e, 'sunk') || (e.school === 'swarm' && has(e, 'bird')));
KIND.scatter = (c, o, dir) => {
  const { sp, e } = c, st = { u: T + sp.dur * (1 + .1 * (c.rk - 1)), v: 1 };
  for (const n of ['slow', 'root', 'heavy', 'laugh', 'grab', 'dance', 'roll', 'float']) delete e.st[n];
  e.st.ratrun = st;
  e.st.haste = { u: st.u, v: sp.val, el: 'swarm' };
  sfx('scurry', e.pos, 1.3);
  specks(swUp(e.pos), 40, 7);
  if (c.own && e.g) { const f = flatDir(dir); e.vel.x += f.x * 5; e.vel.z += f.z * 5; }
  const H0 = makeHerd('rat', swMany(16), 'floor', { shadow: true, speed: 1.5 }), n = v3();
  addLive(H0.im, sp.dur * 1.3 + .3, (k, dt) => {
    const on = e.st.ratrun === st && has(e, 'ratrun') && !e.dead;
    H0.im.visible = on;
    if (!on) return;
    n.copy(e.model.root.position);
    const g = groundAt(n.x, n.z, n.y + .6, .1);
    if (n.y - g < .3) n.y = g;
    runHerd(H0, n, .8, dt);
    if (Math.random() < dt * 14) P(n.x + rnd(-.6, .6), n.y + .1, n.z + rnd(-.6, .6), 0, .4, 0, .6, .15, .5, 2, [.35, .3, .24], .3, { add: 0, fin: .3 });
  }, () => H0.dispose());
};
// ---- The Great Swarm
const TROD_MOST = 20;
KIND.greatswarm = c => {
  const { sp, e } = c, D = sp.dur, st = { u: T + D, v: 1, t0: T }, t0 = T;
  for (const n of ['slow', 'root', 'heavy', 'laugh', 'grab', 'dance', 'roll', 'float', 'freeze', 'stun', 'silence']) delete e.st[n];
  e.st.greatswarm = st;
  e.st.haste = { u: st.u, v: sp.val, el: 'swarm' };
  e.dash = null;
  if (e === me) INPUT.fire = false;
  sfx('swarmrise', e.pos, 1.6);
  sfx('caw', e.pos, 1.4, .8);
  specks(v3(e.pos.x, e.pos.y + 1, e.pos.z), 120, 14, { rad: 1 });
  shock(e.pos, sp.r * 1.6, EL.swarm.c, .6);
  wave(v3(e.pos.x, e.pos.y + 1, e.pos.z), 1, .6);
  shakeAt(e.pos, .5, 40);
  const HS = [makeHerd('crow', swMany(26), 'storm', { tall: 3.4, size: 1.1, speed: .8, simple: 1 }), makeHerd('locust', swMany(80), 'storm', { tall: 2.9, size: 1.2, simple: 1 }), makeHerd('bee', swMany(80), 'storm', { tall: 2.7, size: 1.2, speed: 1.2, simple: 1 }), makeHerd('rat', swMany(18), 'floor', { shadow: true, speed: 1.3 })];
  const g = new THREE.Group(), ring = new THREE.Mesh(lkGeo('swRing', () => new THREE.RingGeometry(.965, 1, 64).rotateX(-Math.PI / 2)), lkMat('swRing' + sideCol(e.team), () => new THREE.MeshBasicMaterial({ color: new THREE.Color(sideCol(e.team)).multiplyScalar(1.5), transparent: true, opacity: .75, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })));
  for (const h of HS) g.add(h.im);
  ring.renderOrder = 10;
  g.add(ring);
  // what is left behind: patches of beetles. Each patch has 5 of them out of one mesh
  const trod = [], left = bugMesh('beetle', TROD_MOST * 5, false, false), on = () => e.st.greatswarm === st && has(e, 'greatswarm') && !e.dead;
  for (let i = 0; i < TROD_MOST * 5; i++) left.setMatrixAt(i, _bugM.makeScale(0, 0, 0));
  g.add(left);
  let last = null, nextN = 0, gone = 0;
  const n = v3();
  addLive(g, D + sp.stay + .5, (k, dt) => {
    const live_ = on();
    if (!live_ && !gone) { gone = T; specks(v3(n.x, n.y + 1.2, n.z), 70, 10, { rad: 1.4 }); sfx('scurry', n, 1.3); }
    const grow = live_ ? easeOut((T - t0) * 2.2) : clamp(1 - (T - gone) * 4, 0, 1);
    if (live_) n.copy(e.model.root.position);
    for (const h of HS) { h.im.visible = grow > 0; if (grow > 0) runHerd(h, n, sp.r * (live_ ? grow : 1.6), dt, { grow: Math.max(.001, grow) }); }
    ring.visible = live_;
    const y = groundAt(n.x, n.z, n.y + .6, .1);
    ring.position.set(n.x, (y > n.y - 3 ? y : n.y) + .08, n.z);
    ring.scale.setScalar(Math.max(.01, sp.r * grow));
    for (let q = live_ ? 2 : 0; q > 0; q--) if (Math.random() < dt * 60) { const a = rnd(6.283), r = sp.r * Math.sqrt(Math.random()); P(n.x + Math.cos(a) * r, n.y + rnd(.2, 3), n.z + Math.sin(a) * r, -Math.sin(a) * 5, rnd(-.3, .8), Math.cos(a) * 5, .8, 1, 1.9, 2, [.03, .025, .02], .6, { add: 0, fin: .25 }); }
    trod.forEach(q => { for (let i = 0; i < 5; i++) { const w = q.t0 + sp.stay - T, a = i * 1.257 + q.a, r = sp.lr * (.35 + .5 * ((i * .618) % 1)), b = a + Math.sin(T * 1.6 + i) * .6; left.setMatrixAt(q.i * 5 + i, _bugM.compose(_bugP.set(q.p.x + Math.cos(b) * r, q.p.y + .02, q.p.z + Math.sin(b) * r), _bugQ.setFromEuler(_bugE.set(0, -b, 0)), _bugS.setScalar(Math.max(.0001, 1.1 * clamp(Math.min(w * 3, (T - q.t0) * 5), 0, 1))))); } });
    left.instanceMatrix.needsUpdate = true;
  }, () => { for (const h of HS) h.dispose(); left.dispose(); });
  zones.push({ c, custom: true, tick: T + .5, step() {
    const live_ = on();
    if (live_) FX.darkU = Math.max(FX.darkU || 0, T + .3);
    if (live_ && e.g && (!last || last.distanceTo(e.pos) > 1.5) && !onSpawn(e.pos)) {
      last = e.pos.clone();
      const i = nextN++ % TROD_MOST, was = trod.findIndex(q => q.i === i);
      if (was >= 0) trod.splice(was, 1);
      trod.push({ i, p: last, t0: T, a: rnd(6.283) });
      guardRing(last, sp.lr, sideCol(e.team), sp.stay);
      decal(last, sp.lr, 'swarm', 6);
    }
    for (let i = trod.length - 1; i >= 0; i--) if (T > trod[i].t0 + sp.stay) trod.splice(i, 1);
    if (T >= this.tick) {
      this.tick += SWARM_TICK;
      if (live_) sfx('buzz', e.pos, .8, rnd(.7, 1));
      const met = new Set();
      if (live_) inRadius(c, e.pos, sp.r, u => { met.add(u); if (!los(v3(e.pos.x, e.pos.y + 1.2, e.pos.z), midOf(u))) return; specks(midOf(u), 8, 4); ctxHurt(c, u, sp.dmg, { st: ['slow', .6, .8] }); }, 3);
      // however many patches somebody stands on, they are bitten once
      for (const q of trod) if (T - q.t0 > .3) inRadius(c, q.p, sp.lr, u => { if (met.has(u) || Math.abs(u.pos.y - q.p.y) > .6) return; met.add(u); ctxHurt(c, u, sp.left); }, 1);
    }
    return live_ || trod.length > 0;
  } });
};
// the body is out of sight for as long as he is in pieces. Every machine works that out for itself
function stepApart(e) {
  if (has(e, 'ratrun') && ['freeze', 'stun', 'float', 'grab', 'baby', 'roll', 'dance', 'laugh'].some(n => has(e, n))) dropRats(e);
  const apart = !!(has(e, 'ratrun') || has(e, 'greatswarm')), m = e.model;
  if (apart === !!m.apart) return;
  m.apart = apart;
  if (!has(e, 'bird')) m.root.children[0].visible = !apart;
  if (e === me) CAM.jump = 1;
  if (!apart && !e.dead) { specks(v3(e.pos.x, e.pos.y + 1, e.pos.z), 36, 6, { rad: .6 }); sfx('scurry', e.pos, 1, 1.3); }
}
function dropRats(e) {
  if (!e.st.ratrun) return;
  delete e.st.ratrun;
  if (e.st.haste && e.st.haste.el === 'swarm') delete e.st.haste;
}
HELD.swarm = m => { noStaff(m); dressSwarm(m); };

EACH_FRAME.push(dt => {
  swClock.value = T % 600;
  springWebs();
  for (const m of minions.values()) if (isNest(m)) { endGo(m); showNest(m, dt); }
  for (const e of ents.values()) if (e.school === 'swarm' && e.model && !e.dead) stepApart(e);
});

// ============================================================ COMPUTER WIZARDS
Object.assign(BOT_USE, {
  nest: (e, t, s, dist) => dist < s.reach && !onSpawn(t.pos) && !nestsOf(e).some(m => m.pos.distanceTo(t.pos) < 1.5) && (nestsOf(e).length < SWARMS_MOST || Math.random() < .3),
  hive: (e, t, s, dist) => dist < s.reach && !onSpawn(t.pos) && (nestsOf(e).length < SWARMS_MOST || Math.random() < .3),
  swfrenzy: (e, t) => nestsOf(e).some(m => m.kind !== 'swwebs' && m.kind !== 'swflies' && inNest(m, t, nestR(m))),
  herd: (e, t, s, dist) => dist < s.reach && nestsOf(e).some(m => !m.go && T - m.born > 2 && m.pos.distanceTo(t.pos) > 9),
  locusts: (e, t, s, dist, low) => dist > 5 && (low || (e.lastHit && T - e.lastHit.t < .6)),
  moths: (e, t, s, dist, low) => low,
  scatter: (e, t, s, dist, low) => low || dist < 4,
  tradeplaces: (e, t, s, dist, low) => low && nestsOf(e).some(m => m.pos.distanceTo(t.pos) > 9),
  greatswarm: (e, t, s, dist) => dist < 10
});
PLACED.add('nest').add('hive').add('herd');
Object.assign(supportLabels, { glow: ['Fireflies: they can see you', '#f0ff7a'], ratrun: ['Scattered', '#c9a58f'], greatswarm: ['The Great Swarm', '#ffd86a'] });
HOLDS.spidernest = () => HOLDS.spiderweb();

addLayers({
  swarm_c: [['o', .1, 'sawtooth', 230, 190, 0, .16], ['n', .1, 'bandpass', 2200, 3400, 3, .4]],
  swarm_i: [['n', .07, 'bandpass', 2600, 900, 2, .8], ['o', .07, 'triangle', 700, 260, 0, .2]],
  buzz: [['o', .7, 'sawtooth', 196, 214, 0, .16], ['o', .7, 'sawtooth', 203, 188, 0, .14], ['o', .6, 'square', 404, 380, 0, .04, .05], ['n', .6, 'bandpass', 1600, 2100, 5, .2]],
  squeak: [0, .09, .17, .3].flatMap((d, i) => [['o', .08, 'sine', 2300 + i * 260, 3100 - i * 130, 0, .14, d], ['n', .06, 'bandpass', 3200, 2200, 5, .25, d]]).concat([['n', .4, 'lowpass', 900, 300, 1, .5]]),
  scurry: [...Array.from({ length: 9 }, (_, i) => ['n', .04, 'bandpass', 900 + i * 90, 600, 3, .7, i * .035]), ['o', .1, 'sine', 2500, 3200, 0, .1, .1], ['o', .08, 'sine', 2800, 2300, 0, .1, .24]],
  caw: [['o', .26, 'sawtooth', 640, 470, 0, .24], ['o', .26, 'square', 655, 480, 0, .07], ['n', .24, 'bandpass', 1500, 1000, 4, .8]],
  skitter: Array.from({ length: 10 }, (_, i) => ['n', .025, 'bandpass', 2600 + (i % 3) * 500, 1800, 5, .8, i * .028]),
  slurp: [['n', .35, 'lowpass', 300, 1100, 6, .9], ['o', .3, 'sine', 120, 260, 0, .4], ['o', .1, 'sine', 420, 180, 0, .25, .28]],
  twinkle: [0, 1, 2, 3].map(i => ['o', .3, 'sine', 1500 + i * 330, 1560 + i * 320, 0, .1, i * .07]),
  munch: [0, .06, .12].map(d => ['n', .045, 'bandpass', 1700, 700, 2, .9, d]),
  clack: [0, .04, .07, .12, .15].map((d, i) => ['n', .03, 'bandpass', 1300 + i * 200, 800, 6, 1, d]).concat([['o', .12, 'triangle', 240, 120, 0, .5, .12]]),
  flutter: Array.from({ length: 7 }, (_, i) => ['n', .06, 'lowpass', 1200, 400, 1, .5, i * .055]),
  swarmrise: [['o', 1.8, 'sawtooth', 70, 210, 0, .35], ['o', 1.8, 'sawtooth', 73, 201, 0, .3], ['n', 1.9, 'bandpass', 400, 2600, 1.5, 1], ['o', 1.6, 'sine', 48, 36, 0, 1]]
}, { buzz: -19, squeak: -20, scurry: -15, caw: -17, skitter: -18, slurp: -18, twinkle: -21, munch: -18, clack: -15, flutter: -18, swarmrise: -8 });
