// ============================================================ THE SHADOWTHIEF: her shadow, and what she does with it
// While it is away from her, e.shade says where it is. The spell message tells every machine that, and nothing more is sent until somebody hits it.
const SHADERIM = '#aab4da';

// ---- sparks of the class: ink that hangs in the air, and a few cold glints
const inkPuff = (p, n, spd = 4, o = {}) => burst(p, n, Object.assign({ spd: [spd * .25, spd], life: [.4, 1], s0: .3, s1: .85, tile: 2, c: INK, a: .85, add: 0, drag: 2.6 }, o));
const glints = (p, n, spd = 6) => burst(p, n, { spd: [spd * .4, spd], life: [.15, .4], s0: .05, s1: .01, tile: 1, c: EL.umbra.l2, c2: EL.umbra.l, hdr: 3.6, str: .13, drag: 2 });
TRAIL.umbra = (x, y, z, v, big) => { if (Math.random() < .6) P(x, y, z, rnd(-.2, .2), rnd(-.2, .2), rnd(-.2, .2), rnd(.2, .45), .12 * big, .26 * big, 2, INK, .75, { add: 0 }); };
IMPACT.umbra = (p, s) => { inkPuff(p, 12 * s, 5 * s); glints(p, 7 * s, 9 * s); };
DECALS.umbra = (g, blot) => { blot('#030306', 60, 74, 30); g.strokeStyle = 'rgba(170,182,220,.35)'; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = i * .698 + .2; g.lineWidth = 5 - i % 3; g.beginPath(); g.moveTo(Math.cos(a) * 48, Math.sin(a) * 48); g.quadraticCurveTo(Math.cos(a + .3) * 80, Math.sin(a + .3) * 80, Math.cos(a + .1) * 112, Math.sin(a + .1) * 112); g.stroke(); } };
RINGS.umbra = { flow: [.03, '#15161f', '#aab4da', .03, 1], look: 'umknife', n: 9, s: .62 };

// ============================================================ HER SHADOW
const shadeOut = e => e.shade && T >= e.shade.t0 ? e.shade : null;
const shadeStunned = e => T < (e.shadeStunU || 0);
const shadeMid = (O, out = v3()) => out.set(O.p.x + O.n.x * .25, O.p.y + 1.05, O.p.z + O.n.z * .25);
const isWall = n => Math.abs(n.y) < .5;
// where a line from o to t meets the arena: the spot, the way it faces, and for a wall the place for the feet
function surfaceFor(e, o, t, reach) {
  const d = t.clone().sub(o), L = d.length() || 1;
  d.divideScalar(L);
  const b = o.clone().addScaledVector(d, Math.min(L + 1, reach)), f = ray(o, b, .03), p = o.clone().addScaledVector(d, Math.min(L, reach));
  let n = v3(0, 1, 0);
  if (f < 1) { n.copy(RH.n); p.lerpVectors(o, b, f); }
  // too narrow to hold it (a post, a signboard): then it stands on the floor in front
  const wide = f < 1 && isWall(n) && [-.6, .6].every(x => { const q = v3(p.x + n.x * .3 + n.z * x, p.y, p.z + n.z * .3 - n.x * x); return ray(q, v3(q.x - n.x * .9, q.y, q.z - n.z * .9), .02) < 1; });
  if (f < 1 && isWall(n) && !wide) { p.x += n.x * .5; p.z += n.z * .5; }
  if (wide) {
    n.setY(0).normalize();
    const g = groundAt(p.x + n.x * .45, p.z + n.z * .45, p.y + .3, .1);
    p.y = Math.max(p.y - 1.1, g > -5 ? g : p.y - 1.1);
    return { p, n, floor: g > -5 ? g : p.y };
  }
  const g = groundAt(p.x, p.z, p.y + .4, .1);
  if (g > -5) p.y = g; else p.copy(e.pos);
  return { p, n: v3(0, 1, 0), floor: p.y };
}
// where she would stand if she stepped out of it
function shadeFeet(O) {
  if (!isWall(O.n)) return O.p.clone();
  const q = O.p.clone().addScaledVector(O.n, .75), g = groundAt(q.x, q.z, q.y + .6, .1);
  if (g > q.y - 1.2) q.y = g;
  return q;
}
// how long until she can use one of her spells again
const shadeWait = (e, id, sec) => orbWait(e, id, sec);
function dropShade(e) {
  const O = e.shade;
  if (!O) return;
  e.shade = null;
  O.live.dead = true;
}
// puts it somewhere. from: where it slides out of
function placeShade(e, S, from, dur, fly) {
  dropShade(e);
  if (DRY.on) return null;
  const rim = sideCol(e.team), flat = umFig('stand', SHADERIM), up = umFig('stand', rim), g = new THREE.Group(), O = { e, p: S.p, n: S.n, floor: S.floor, from: from.clone(), born: T, t0: T + fly, u: T + fly + dur, hp: SHADE_HP, hurt: 0, throwT: -9 };
  g.add(flat, up);
  e.shade = O;
  const wall = isWall(O.n), foot = v3(O.p.x, O.floor, O.p.z), run = foot.distanceTo(O.from), climb = wall ? O.p.y - O.floor + 1 : 0, all = Math.max(.01, run + climb), dir = foot.clone().sub(O.from).setY(0), at = v3(), upv = v3(0, 1, 0);
  if (dir.lengthSq() < .01) dir.set(0, 0, 1);
  dir.normalize();
  O.live = addLive(g, fly + dur + 2, (k, dt) => {
    if (e.shade !== O || ents.get(e.id) !== e) { O.live && (O.live.dead = true); g.visible = false; return; }
    const s = T - O.born, f = fly ? clamp(s / fly, 0, 1) : 1, gone = ss(f, 0, 1) * all, rise = clamp((T - O.t0) * 6, 0, 1), last = clamp((O.u - T) * 3, 0, 1);
    O.hurt = Math.max(0, O.hurt - dt * 5);
    if (!wall) floorCarry(O.p);
    flat.visible = f < 1 || (!wall && rise < 1);
    if (f < 1) {
      if (gone < run || !wall) { at.lerpVectors(O.from, foot, clamp(gone / Math.max(.01, run), 0, 1)); const y = groundAt(at.x, at.z, at.y + 1.2, .1); if (y > at.y - 1.6) at.y = y; layCard(flat, at.addScaledVector(dir, -.5), dir, upv, 1.5, 1.9); }
      else layCard(flat, at.set(O.p.x, O.floor + gone - run - 1, O.p.z), upv, O.n, FIG_W, FIG_W);
      if (Math.random() < dt * 40) P(flat.position.x + rnd(-.4, .4), flat.position.y + .1, flat.position.z + rnd(-.4, .4), 0, rnd(.2, .7), 0, .6, .2, .5, 2, INK, .7, { add: 0 });
    } else if (!wall) { layCard(flat, at.copy(O.p).addScaledVector(dir, -.5 + rise * .5), dir, upv, 1.5, 1.9 * (1 - rise) + .001); }
    up.visible = f >= 1;
    const throwing = T - O.throwT < .24, map = umTex(throwing ? 'throw' : 'stand'), m = up.material.uniforms;
    if (m.map.value !== map) m.map.value = map;
    m.hurt.value = O.hurt;
    m.a.value = last;
    const w = FIG_W * (1 + O.hurt * .12), h = w * (wall ? 1 : rise) * (.98 + .02 * Math.sin(T * 2.3));
    if (wall) { layCard(up, O.p, upv, O.n, w, h); } else standCard(up, O.p, w, h);
    if (f >= 1 && Math.random() < dt * 9) P(O.p.x + rnd(-.5, .5), O.p.y + rnd(0, .5), O.p.z + rnd(-.5, .5), 0, rnd(.2, .6), 0, .9, .16, .5, 2, INK, .6, { add: 0, fin: .2 });
  });
  return O;
}
KIND.castoff = (c, o, dir, t) => {
  const { sp, e } = c, S = surfaceFor(e, o, t, sp.reach), was = e.shade, from = was ? was.p.clone() : e.pos.clone();
  if (was && isWall(was.n)) from.y = was.floor;
  if (DRY.on) return;
  placeShade(e, S, from, sp.dur * (1 + .15 * (c.rk - 1)), clamp(from.distanceTo(S.p) / 36, .2, .85));
  sfx('shadeslide', from, 1.1);
  inkPuff(v3(from.x, from.y + .3, from.z), 14, 3);
};
// it comes back to her feet
function callShade(e, quiet) {
  const O = e.shade;
  if (!O) return;
  const a = O.p.clone().setY(isWall(O.n) ? O.floor : O.p.y), f = umFig('stand', SHADERIM), D = clamp(a.distanceTo(e.pos) / 44, .15, .6), d = v3(), at = v3(), up = v3(0, 1, 0);
  dropShade(e);
  addLive(f, D, k => { d.subVectors(e.pos, at.lerpVectors(a, e.pos, k)).setY(0); if (d.lengthSq() < .01) d.set(0, 0, 1); const g = groundAt(at.x, at.z, at.y + 1.2, .1); if (g > at.y - 1.6) at.y = g; layCard(f, at, d, up, 1.5, 1.9 * (1 - k * .5)); });
  if (!quiet) sfx('shadeslide', a, .7, 1.3);
}

// ---- somebody hit it, or a shadow that has turned on its owner. who: the owner's id for a mutineer, 0 for her own
OWN.add('shadehit');
SHAPE.shadehit = span(0, 3);
EV.shadehit = d => {
  const by = unit(d[0]), e = ents.get(d[1]), amt = Math.min(80, d[3]);
  if (!e || !by || by.team === e.team || !(amt > 0)) return;
  const q = d[2] ? e.mutiny && e.mutiny.L.find(m => m.id === d[2]) : e.shade;
  if (!q || q.over) return;
  const p = d[2] ? v3(q.p.x, q.p.y + 1.05, q.p.z) : shadeMid(q);
  q.hp -= amt;
  q.hurt = 1;
  fxImpact('umbra', p, .8);
  sfx('shadehurt', p, .9, rnd(.95, 1.1));
  if (by === me) { ui.hitmark(q.hp <= 0 ? 'big' : 'hit'); ui.num({ pos: p, h: .3 }, Math.round(amt), '#cfd6f2'); }
  if (q.hp > 0) return;
  inkPuff(p, 34, 6);
  glints(p, 16, 9);
  shock(v3(p.x, p.y - 1, p.z), 2.2, EL.umbra.c, .4);
  sfx('shadebreak', p, 1.3);
  if (d[2]) { q.over = true; return; }
  dropShade(e);
  e.shadeStunU = T + SHADE_STUN;
  for (const id of ['castoff', 'tradeshadows']) shadeWait(e, id, SHADE_STUN);
  if (e === me) ui.banner('', by.name ? by.name + ' knocked out your shadow' : 'Your shadow was knocked out', 1.6);
};
const _ua = v3(), _ub = v3();
// every shadow of the other side that can be hit: [owner of the spell, id, feet, faces]
function* looseShades(team) {
  for (const e of ents.values()) {
    if (e.team === team) continue;
    const O = shadeOut(e);
    if (O) yield [e, 0, O];
    if (e.mutiny) for (const q of e.mutiny.L) if (!q.over && q.up > .9) yield [e, q.id, q];
  }
}
const shadeGap = (q, a, b, out) => { let d = 9; for (const h of [.45, 1.05, 1.6]) { const k = nearLine(out.set(q.p.x + (q.n ? q.n.x * .2 : 0), q.p.y + h, q.p.z + (q.n ? q.n.z * .2 : 0)), a, b); if (k < d) { d = k; _ub.copy(out); } } out.copy(_ub); return d; };
// a flying spell meets one. b is moved to where it stops
function shadeStops(s, a, b) {
  for (const [e, id, q] of looseShades(s.team)) {
    if (s.c.e === e || shadeGap(q, a, b, _ua) > .5 + s.sp.r) continue;
    b.copy(_ua);
    s.caught = true;
    if (s.own && MS.ph === 'fight') bcast('shadehit', [s.c.e.id, e.id, id, Math.max(1, Math.round((s.sp.dmg || 10) * s.c.pw))]);
    return true;
  }
  return false;
}
// and everything that does not fly: beams, blades, fists
function shadeStruck(c, o, dir) {
  const { e, sp } = c;
  if (!c.own || !sp.dmg || MS.ph !== 'fight' || !(REACH.includes(sp.kind) || BLOWS.has(sp.kind))) return;
  for (const [w, id, q] of looseShades(e.team)) {
    const p = _ua.set(q.p.x, q.p.y + 1.05, q.p.z), L = p.distanceTo(o), R = (sp.range || sp.r || 3) + .6, v = _ub.subVectors(p, o).normalize().dot(dir);
    if (L > R || !(['nova', 'repulse', 'aura'].includes(sp.kind) || (sp.ang ? v > Math.cos(sp.ang) : L * Math.sqrt(Math.max(0, 1 - v * v)) < .85 && v > 0)) || ray(o, p, .02) * L < L - .5) continue;
    bcast('shadehit', [e.id, w.id, id, Math.max(1, Math.round(sp.dmg * c.pw))]);
  }
}
// where a spell starts from, if not from her
const FROM_SHADE = new Set(['pinned']);
function shadeSeat(e, sp, t) {
  const O = shadeOut(e);
  if (!O || !sp || !FROM_SHADE.has(sp.id)) return null;
  const a = shadeMid(O);
  if (a.distanceTo(t) < 1 || a.distanceTo(t) > e.pos.distanceTo(t)) return null;
  return ray(a, t, .05) * a.distanceTo(t) > a.distanceTo(t) - .6 ? a : null;
}

// ============================================================ MAIN SPELLS
// ---- Shade Knives: hers flies as an ordinary shot, and its own from wherever it is
CAST_FX.shadeknives = (c, o, dir, t) => {
  const O = DRY.on ? null : shadeOut(c.e);
  if (!O) return;
  const a = shadeMid(O), v = t.clone().sub(a);
  if (v.length() < 1) return;
  O.throwT = T;
  addShot(Object.assign({}, c, { sp: Object.assign({}, c.sp, { dmg: c.sp.dmg2, shade: 1 }) }), a, v.normalize().multiplyScalar(c.sp.speed), 1);
  sfx('umbra_c', a, .6, 1.2);
};
// each remembers who it hit. The second one to arrive within CROSS_FOR seconds hurts extra
SHOT_END.shadeknives = s => {
  if (!s.own || !s.hit.size) return;
  const u = [...s.hit][0], e = s.c.e, M = e.crossed || (e.crossed = new Map()), was = M.get(u.id), side = s.sp.shade ? 1 : 0;
  if (was && was.side !== side && T - was.t < CROSS_FOR) {
    M.delete(u.id);
    if (!alive(u)) return;
    ctxHurt(s.c, u, SPELLS.shadeknives.dmg3);
    if (e === me) { sign(midOf(u), 'star', '#eef1ff', .8, .3, { spin: 1 }); sfx('crosscutq', midOf(u), .8); }
  } else M.set(u.id, { side, t: T });
};
// ---- Long Shadow. It keeps to the floor it started on, under anything it can fit beneath
function longClaw(c, from, dir, dmg, t0 = 0) {
  const { sp, e } = c, f = flatDir(dir), n = 22, pts = [], p = from.clone(), hit = new Set(), LEN = sp.len * (1 + .08 * (c.rk - 1)), band = umBand(n, SHADERIM), hand = umFig('claw', SHADERIM), g = new THREE.Group(), up = v3(0, 1, 0);
  pts.push(p.clone());
  g.add(band, hand);
  let far = 0, stop = false, open = 0, done = 0;
  const shown = [];
  addLive(g, LEN / sp.speed + .75, (k, dt) => {
    if (!stop) {
      for (let run = sp.speed * dt; run > 0 && !stop; run -= .5) {
        const s = Math.min(.5, run), q = p.clone().addScaledVector(f, s), y = groundAt(q.x, q.z, p.y + .75, .1);
        if (y < p.y - 2.2 || ray(v3(p.x, p.y + 1.75, p.z), v3(q.x, p.y + 1.75, q.z), .05) < 1) { stop = true; break; }
        q.y = y;
        p.copy(q);
        far += s;
        if (pts[pts.length - 1].distanceTo(p) > .7) pts.push(p.clone());
        if (c.own) inRadius(c, p, sp.w, u => { if (hit.has(u)) return; hit.add(u); ctxHurt(c, u, dmg); }, 1);
        if (far >= LEN) stop = true;
      }
      if (stop) { done = T; burst(v3(p.x, p.y + .3, p.z), 8, { spd: [1, 4], life: [.3, .7], s0: .2, s1: .6, tile: 2, c: INK, a: .8, add: 0 }); }
    }
    const back = done ? clamp((T - done - .12) / .26, 0, 1) : 0;
    open = back;
    // drawn back in from the start of it, so the hand is the last thing you see
    const L = [...pts, p.clone()], tot = L.length - 1;
    shown.length = 0;
    for (let i = 0; i < n; i++) { const x = lerp(back, 1, i / (n - 1)) * tot, a = Math.floor(x), q = L[a].clone(); if (a < tot) q.lerp(L[a + 1], x - a); shown.push(q); }
    band.lay(shown, k2 => (.13 + .2 * Math.sin(k2 * Math.PI * .5)) * (1 - back * .6));
    layCard(hand, _ua.copy(p).addScaledVector(f, -.45), f, up, 1.7 * (1 - back * .8), 1.7 * (1 - back * .8), .07);
    band.material.uniforms.a.value = hand.material.uniforms.a.value = 1 - back * back;
  });
}
KIND.longshadow = (c, o, dir) => {
  const { sp, e } = c, O = shadeOut(e);
  sfx('longclaw', e.pos, 1);
  if (DRY.on) return;
  const g = groundAt(e.pos.x, e.pos.z, e.pos.y + .5, .1), y = g > e.pos.y - 2.6 ? g : e.pos.y, d = flatDir(dir);
  longClaw(c, v3(e.pos.x + d.x * .4, y, e.pos.z + d.z * .4), d, sp.dmg);
  if (!O) return;
  // its own claw goes for the spot she is pointing at
  const to = e.pos.clone().addScaledVector(d, sp.len * .7), foot = shadeFeet(O), G = groundAt(foot.x, foot.z, foot.y + .5, .1), q = foot.setY(G > -5 ? G : foot.y);
  O.throwT = T;
  longClaw(c, q, to.sub(q), sp.dmg2);
};
// ---- Eclipse Disc: out, and then home to the shadow
SHOT_STEP.eclipsedisc = (s, dt) => {
  if (s.age < s.sp.out) return;
  const e = s.c.e, O = shadeOut(e), to = O ? shadeMid(O, _ua) : _ua.set(e.pos.x, e.pos.y + 1.1, e.pos.z);
  if (!s.turned) { s.turned = 1; s.hit.clear(); sfx('umbra_c', s.p, .7, .7); }
  _ub.subVectors(to, s.p);
  const L = _ub.length();
  if (L < 1.1 || e.dead) { s.life = 0; s.caught = true; inkPuff(s.p, 6, 2); return; }
  s.v.lerp(_ub.multiplyScalar(s.sp.speed * 1.15 / L), 1 - Math.exp(-11 * dt));
};

// ============================================================ PINNED
STATES.add('pinned').add('robbed');
NEW_AILS.push('pinned', 'robbed');
UNIT.shadepin = { make: makePinDagger, el: 'umbra', hp: PIN_HP, cd: 9, ahead: 0, fixed: 1, folds: 1 };
UNIT_IDS.push('shadepin');
// host only, before it takes hold
const mayPin = (u, st) => body(u) && !tooBig(u) && !(st === 'pinned' && has(u, 'pinned'));
HIT_SEEN.pinned = (u, by) => {
  if (!body(u) || tooBig(u) || (u.pin && has(u, 'pinned') && T - u.pin.t < 3)) return;
  const d = by ? v3(u.pos.x - by.pos.x, 0, u.pos.z - by.pos.z) : v3(0, 0, 1);
  if (d.lengthSq() < .01) d.set(0, 0, 1);
  const p = u.pos.clone().addScaledVector(d.normalize(), 1.15), g = groundAt(p.x, p.z, u.pos.y + .6, .1);
  if (g > u.pos.y - 1.5 && ray(midOf(u), v3(p.x, u.pos.y + 1, p.z), .1) >= 1) p.y = g; else p.copy(u.pos);
  u.pin = { p, t: T };
  sfx('pinin', p, 1.3);
  shock(p, 2, EL.umbra.c, .35);
  inkPuff(v3(p.x, p.y + .2, p.z), 12, 3);
  haWord(u, 'PINNED!', '#eef1ff', '#14151f');
  const f = umFig('stand', '#ff8d9a', { eye: 0 }), way = v3(), up = v3(0, 1, 0);
  addLive(f, SPELLS.pinned.st[1] + .3, k => {
    f.visible = !!(has(u, 'pinned') && u.pin && u.pin.p === p && alive(u));
    if (!f.visible) return;
    way.subVectors(p, u.pos).setY(0);   // from their feet to the dagger through its chest
    const L = way.length();
    if (L < .2) way.set(0, 0, 1);
    layCard(f, _ua.set(u.pos.x, lerp(u.pos.y, p.y, .5), u.pos.z), way, up, 1.3, (L + .9) / 1.25, .06);
  });
  if (!isHost() || REPLAY.on || !has(u, 'pinned')) return;
  const id = H.minId++, sp = SPELLS.pinned;
  minions.set(id, new Minion(id, 'shadepin', by ? by.team : 1 - u.team, p, 0, { hp: PIN_HP, by: by ? by.id : 0, dmg: 0, u: T + sp.st[1], sp }));
};
// every machine: a dagger has gone, so whoever it held is free
function unpinnedBy(m) { for (const u of ents.values()) if (u.pin && u.pin.p.distanceTo(m.pos) < 1.2) freePin(u); }
function freePin(u) {
  if (has(u, 'pinned')) { delete u.st.pinned; sfx('pinout', midOf(u), 1); inkPuff(v3(u.pin.p.x, u.pin.p.y + .4, u.pin.p.z), 10, 3); }
  u.pin = null;
}
OWN.add('unpin');
SHAPE.unpin = [0];
EV.unpin = d => {
  const u = ents.get(d[0]);
  if (!u || !u.pin) return;
  const p = u.pin.p;
  freePin(u);
  if (isHost()) for (const m of [...minions.values()]) if (m.kind === 'shadepin' && m.pos.distanceTo(p) < 1.2) killMinion(m);
};
// on their own machine, after they have moved
function leash(e) {
  const p = e.pin && e.pin.p;
  if (!p) return;
  const x = e.pos.x - p.x, z = e.pos.z - p.z, L = Math.hypot(x, z);
  if (L <= LEASH) return;
  if (L > LEASH_SNAP || Math.abs(e.pos.y - p.y) > LEASH_SNAP) { bcast('unpin', [e.id]); return; }
  e.pos.x = p.x + x / L * LEASH;
  e.pos.z = p.z + z / L * LEASH;
  const out = (e.vel.x * x + e.vel.z * z) / L;
  if (out > 0) { e.vel.x -= x / L * out; e.vel.z -= z / L * out; }
  if (e.dash) e.dash = null;
}

// ============================================================ PICKPOCKET
KIND.pickpocket = (c, o, dir) => {
  const { sp, e } = c, u = aimedAt(e, o, dir, sp.range, .95);
  sfx('pocket', o, 1);
  if (!u || !body(u)) { if (c.own) notUsed(c, 'Look at an enemy first'); return; }
  // it slides off them, across the floor and up to her
  const a = u.pos.clone(), f = umFig('stand', '#ff8d9a'), at = v3(), d = v3(), up = v3(0, 1, 0), D = clamp(a.distanceTo(e.pos) / 30, .25, .7);
  addLive(f, D, k => { at.lerpVectors(a, e.pos, k * k); const g = groundAt(at.x, at.z, at.y + 1.2, .1); if (g > at.y - 1.6) at.y = g; d.subVectors(e.pos, a).setY(0); if (d.lengthSq() < .01) d.set(0, 0, 1); layCard(f, at, d, up, 1.5, 1.9); });
  inkPuff(v3(a.x, a.y + .3, a.z), 14, 3);
  ctxHurt(c, u, sp.dmg, { st: sp.st });
};
HIT_SEEN.pickpocket = u => { u.robbedN = SPELLS.pickpocket.copies; haWord(u, 'ROBBED!', '#eef1ff', '#14151f'); };
// every machine, for every spell anybody casts. The thief's own machine throws the copy
function shadowMimic(u, sp) {
  const glassMainHit = sp.el === 'glass' && sp.formHit && sp.id !== 'mirrorcut';   // the Glassblade's thrust and heavy cut are main spells too
  if ((sp.cat !== 'pri' && !glassMainHit) || u.minion) return;
  u.lastPri = sp.id;
  if (!has(u, 'robbed') || !(u.robbedN > 0) || T - (u.mimicT || -9) < .4) return;
  const e = ents.get(u.st.robbed.by);
  if (!e || e.dead || e.team === u.team) return;
  u.mimicT = T;
  u.robbedN--;
  if (u.robbedN <= 0) after(.05, () => { delete u.st.robbed; });
  e.stole = sp.id;
  if (!e.local || REPLAY.on) return;
  after(.32, () => {
    if (e.dead || !alive(u) || MS.ph !== 'fight' || has(e, 'freeze') || has(e, 'stun')) return;
    const O = shadeOut(e), a = O ? shadeMid(O) : v3(e.pos.x, e.pos.y + 1.5, e.pos.z), t = midOf(u), d = t.clone().sub(a).normalize(), q = SPELLS.stolenshot, amt = clamp((sp.dmg || 10) * (sp.count || 1) * .75, 8, 26);
    bcast('cast', [e.id, q.i, 1, r2(a.x + d.x * .4), r2(a.y), r2(a.z + d.z * .4), +d.x.toFixed(4), +d.y.toFixed(4), +d.z.toFixed(4), r2(t.x), r2(t.y), r2(t.z), 1, +(amt / q.dmg).toFixed(3)]);
  });
}
// a copy of somebody's main spell: how it looks and how fast it flies
function copyOf(id) { const s = SPELLS[id] || {}, bolt = s.kind === 'bolt'; return { src: id, look: 'umstolen', speed: bolt ? clamp(s.speed, 34, 70) : 58, r: bolt ? clamp(s.r, .22, .45) : .3 }; }
KIND.stolenshot = (c, o, dir) => {
  const { sp, e } = c, O = shadeOut(e), q = copyOf(e.stole || 'shadeknives');
  if (O) O.throwT = T;
  addShot(Object.assign({}, c, { sp: Object.assign({}, sp, q) }), o.clone(), dir.clone().multiplyScalar(q.speed), 0);
  if (!O) { const f = umFig('throw', SHADERIM), p = e.pos.clone(); addLive(f, .4, k => { standCard(f, _ua.copy(p).addScaledVector(dir, -.5), FIG_W * 1.1); f.material.uniforms.a.value = 1 - k; }); }
};

// ============================================================ HAND PUPPETS
// a dark streak running along the floor from a to b. Returns the points
function floorLine(a, b, n) { const L = []; let y = a.y; for (let i = 0; i < n; i++) { const q = a.clone().lerp(b, i / (n - 1)), g = groundAt(q.x, q.z, Math.max(y, q.y) + 1.1, .1); y = g > -5 && Math.abs(g - q.y) < 3 ? g : q.y; q.y = y; L.push(q); } return L; }
// ---- the wolf
KIND.shadewolf = (c, o, dir, t) => {
  const { sp, e } = c, O = shadeOut(e), r = sp.r * (1 + .06 * (c.rk - 1)), from = O && O.p.distanceTo(t) < e.pos.distanceTo(t) ? shadeFeet(O) : e.pos.clone(), D = sp.delay, hot = sideCol(e.team);
  sfx('growl', from, 1.1);
  if (O) O.throwT = T;
  if (DRY.on) return;
  guardRing(t, r, hot, D + .1);
  const g = new THREE.Group(), n = 20, band = umBand(n, SHADERIM), L = floorLine(from, t, n), W = makePuppet('wolf', SHADERIM, { eye: 1.3, fray: 1.1 }), pool = inkPool(SHADERIM), S = 2.35, run = flatDir(t.clone().sub(from).lengthSq() > .1 ? t.clone().sub(from) : dir), shown = [];
  // it comes up beside its prey and bites across, so that both the one it bites and the one who sent it see its teeth
  const turn = Math.sin(t.x * 7 + t.z * 3) > 0 ? 2.05 : -2.05, yaw = Math.atan2(run.x, run.z) + turn, fx = Math.sin(yaw), fz = Math.cos(yaw), at = v3(t.x - fx * .5 * S, t.y + 1.05 + .12 * S, t.z - fz * .5 * S);   // where its head is when the teeth meet over the spot
  const D2 = .75;
  W.root.scale.setScalar(S);
  W.root.rotation.order = 'YXZ';
  W.u.foot.value = t.y - .15;
  pool.position.set(t.x - fx * 2.6, t.y + .07, t.z - fz * 2.6);
  g.add(band, pool, W.root);
  addLive(g, D + D2, (k, dt) => {
    const s = k * (D + D2), go = ss(s, 0, D * .5), up = easeOut(clamp((s - D * .3) / (D * .45), 0, 1)), bite = clamp((s - D + .075) / .075, 0, 1), late = s - D, out = ss(late, .22, D2), tail = ss(s, D * .3, D * .8), worry = late > 0 ? Math.sin(late * 34) * .2 * Math.max(0, 1 - late * 3) : 0;
    shown.length = 0;
    for (let i = 0; i < n; i++) { const x = lerp(tail, go, i / (n - 1)) * (n - 1), a = Math.floor(x), q = L[a].clone(); if (a < n - 1) q.lerp(L[a + 1], x - a); shown.push(q); }
    band.lay(shown, k2 => .1 + .5 * k2 * (1 - tail));
    band.visible = tail < 1;
    const wide = 2.5 * easeOut(clamp((s - D * .2) * 5, 0, 1)) * (1 - ss(late, .3, D2));
    pool.scale.setScalar(Math.max(.001, wide));
    // up out of the floor, reared back with its mouth open, then down on them
    const back = 1.5 * (1 - bite * bite), high = 1.25 * (1 - bite) * up - 4.6 * (1 - up) - 1.6 * out;
    W.root.visible = up > 0;
    W.root.position.set(at.x - fx * back, at.y + high, at.z - fz * back);
    W.root.rotation.set(-.34 * (1 - bite) * up + .16 * bite, yaw + worry, .1 * Math.sign(turn) * (1 - bite) + worry * .5);
    W.open(bite < 1 ? .25 + .75 * ss(up, .2, 1) * (1 - bite) : .06 + Math.abs(worry) * .3);
    W.u.gone.value = Math.max(out, 1 - up * 1.6);
    W.u.eye.value = 1.3 + bite * (1 - out);
    if (up > 0 && out < 1) for (let i = 0; i < 2; i++) if (Math.random() < dt * 55) { const q = W.root.position; P(q.x - fx * rnd(0, 2.4) + rnd(-.6, .6), q.y + rnd(-1.6, .7), q.z - fz * rnd(0, 2.4) + rnd(-.6, .6), -fx * rnd(.5, 2), rnd(.3, 1.4), -fz * rnd(.5, 2), .8, .22, .8, 2, INK, .75, { add: 0, drag: 1 }); }
  });
  after(D, () => {
    const q = v3(t.x, t.y + 1, t.z);
    sfx('wolfsnap', q, 1.6);
    fxImpact('umbra', q, 1.3);
    shock(t, r * 1.2, EL.umbra.c, .4);
    decal(t, r * .85, 'umbra', 9);
    shakeAt(t, .45);
    if (c.own) inRadius(c, t, r, u => { if (los(q, midOf(u)) || los(v3(t.x, t.y + 1.7, t.z), midOf(u))) ctxHurt(c, u, sp.dmg, { kb: v3(run.x * sp.kb, 4, run.z * sp.kb) }); }, 3);
  });
};
GROUNDED.add('shadewolf').add('shadecroc');
THROUGH.add('shadewolf').add('shadecroc');

// ---- the crocodile. It lies on its side in the floor, flat as a stain. When it strikes, it comes straight up round them, shuts, and rolls as it goes back down
const CROC_UP = .1;       // seconds from being stepped on until its jaws meet
KIND.shadecroc = (c, o, dir, t) => {
  const { sp, e } = c;
  if (!DRY.on && onSpawn(t)) return noTrapHere(c);
  const f = flatDir(dir), side = v3(f.z, 0, -f.x), w = sp.w * (1 + .06 * (c.rk - 1)), D = sp.dur, mine = zones.filter(z => z.croc === e.id && !z.gone), hot = sideCol(e.team);
  if (mine.length >= CROCS_MOST) mine[0].gone = true;
  sfx('shadeslide', t, 1, .8);
  inkPuff(v3(t.x, t.y + .2, t.z), 14, 3);
  if (DRY.on) return;
  const g = new THREE.Group(), stain = new THREE.Group(), lying = makePuppet('croc', new THREE.Color(SHADERIM).lerp(new THREE.Color(hot), .45), { eye: .3 }), K = makePuppet('croc', SHADERIM, { eye: 1, fray: 1 }), pool = inkPool(SHADERIM), bed = inkPool(hot), S = 2.75;
  lying.root.rotation.order = 'YXZ';
  lying.root.rotation.set(0, Math.atan2(side.x, side.z), Math.PI / 2);
  lying.root.scale.set(w / 2.3, w / 2.6, w / 3.2);
  lying.root.position.set(side.x * .28 * w / 3.1, 0, side.z * .28 * w / 3.1);
  stain.add(lying.root);
  stain.position.set(t.x, t.y + .045, t.z);
  K.root.scale.setScalar(S);
  K.root.rotation.order = 'YXZ';
  K.u.foot.value = t.y - .1;
  K.root.visible = pool.visible = false;
  bed.position.set(t.x, t.y + .035, t.z);
  bed.rotation.y = Math.atan2(side.x, side.z);
  g.add(bed, stain, K.root, pool);
  const Z = { c, custom: true, croc: e.id, t0: T, u: T + D, gone: false, snap: 0, at: t.clone(), step() {
    if (this.snap) return T < this.snap + 1.3;
    if (this.gone || T > this.u) { this.gone = true; if (!this.bye) this.bye = T; return T < this.bye + .5; }
    if (T - this.t0 < .8) return true;
    const near = u => { const x = u.pos.x - t.x, z = u.pos.z - t.z; return Math.abs(x * f.x + z * f.z) < sp.deep + .25 && Math.abs(x * side.x + z * side.z) < w / 2 + .1 && u.pos.y < t.y + 1.1 && u.pos.y > t.y - 1; };
    let prey = null;
    for (const u of foes(e.team)) if (!isNest(u) && near(u)) { prey = u; break; }
    if (!prey) return true;
    this.snap = T;
    this.at.set(prey.pos.x, t.y, prey.pos.z);
    const q = v3(this.at.x, t.y + 1, this.at.z);
    sfx('crocsnap', q, 1.7);
    after(CROC_UP, () => { shakeAt(t, .5); inkPuff(q, 26, 6); glints(q, 10, 8); shock(this.at, 2.4, EL.umbra.c, .4); decal(this.at, 1.9, 'umbra', 8); if (c.own) for (const u of [...foes(e.team)]) if (near(u)) ctxHurt(c, u, sp.dmg, { st: sp.st }); });
    return true;
  } };
  zones.push(Z);
  const face = Math.atan2(f.x, f.z) + .95;
  const L = addLive(g, D + 2, (k, dt) => {
    if (!zones.includes(Z)) { g.visible = false; if (L) L.dead = true; return; }
    const up = easeOut(clamp((T - Z.t0) * 2, 0, 1)), s = Z.snap ? T - Z.snap : 0;
    stain.visible = bed.visible = !Z.snap;
    stain.position.set(t.x, t.y + .045, t.z);   // the floor it lies on may move
    bed.position.set(t.x, t.y + .035, t.z);
    K.u.foot.value = t.y - .1;
    if (stain.visible) {
      stain.scale.set(up, .035, up);
      bed.scale.set(1.15 * up, 1, (w / 2 + .35) * up);
      bed.material.uniforms.a.value = Z.gone ? 1 - clamp((T - Z.bye) * 2.2, 0, 1) : .8;
      lying.open(.66 + .06 * Math.sin(T * 1.3));
      lying.u.gone.value = Math.max(1 - up, Z.gone ? clamp((T - Z.bye) * 2.2, 0, 1) : 0);
      lying.u.eye.value = .18 + .5 * Math.max(0, Math.sin(T * .9)) ** 6;   // now and then it looks up
      return;
    }
    // it lunges out of the floor along the doorway, so that people on both sides see it from the side
    const rise = easeOut(clamp(s / (CROC_UP * .8), 0, 1)), shut = clamp((s - CROC_UP * .5) / (CROC_UP * .5), 0, 1), roll = ss(s, .3, 1.1), sink = ss(s, .5, 1.2), p = .72 - .22 * shut, deep = .72 * S + (1 - rise) * 4 + sink * 4.6, shake = shut * Math.sin(s * 38) * .12 * Math.max(0, 1 - s * 3.2);
    K.root.visible = pool.visible = true;
    K.root.position.set(Z.at.x - side.x * Math.cos(p) * deep, t.y + 1.05 - Math.sin(p) * deep, Z.at.z - side.z * Math.cos(p) * deep);
    K.root.rotation.set(-p, Math.atan2(side.x, side.z) + shake, roll * 6.283);
    K.open(.8 * (1 - shut) + .16);
    K.u.gone.value = ss(s, .8, 1.25);
    pool.position.set(Z.at.x - side.x * 1.5, t.y + .07, Z.at.z - side.z * 1.5);
    pool.scale.setScalar(Math.max(.001, 2.9 * easeOut(s * 7) * (1 - ss(s, .85, 1.25))));
    if (s < .9 && Math.random() < dt * 80) { const a = rnd(6.283); P(Z.at.x + Math.cos(a) * .9, t.y + rnd(.1, .5), Z.at.z + Math.sin(a) * .9, Math.cos(a) * rnd(1, 4), rnd(2, 6), Math.sin(a) * rnd(1, 4), .6, .12, .3, 2, INK, .85, { add: 0, grav: 11 }); }
  });
};

// ============================================================ STAND-IN
UNIT.standin = { make: makeStandIn, el: 'umbra', hp: 40, cd: 9, ahead: 0, fixed: 0, folds: 1 };
UNIT_IDS.push('standin');
const isCopy = k => k === 'falseimage' || k === 'standin';   // made to look like one particular wizard, so it cannot be kept and used for another
KIND.standin = (c, o, dir) => {
  const { sp, e } = c;
  sfx('shadeslide', e.pos, 1.2, .9);
  inkPuff(v3(e.pos.x, e.pos.y + .9, e.pos.z), 26, 4, { rad: .5 });
  if (DRY.on) return;
  e.st.hidden = { u: T + .9, v: 1 };
  if (!isHost() || REPLAY.on) return;
  for (const m of [...minions.values()]) if (m.kind === 'standin' && m.by === e.id) killMinion(m);
  const id = H.minId++, f = flatDir(dir);
  minions.set(id, new Minion(id, 'standin', e.team, e.pos.clone().addScaledVector(f, .3), Math.atan2(f.x, f.z), { hp: UNIT.standin.hp * c.pw, by: e.id, dmg: 0, u: T + sp.dur, sp }));
};
// runs straight on, round whatever is in the way, and never off an edge
function standInAI(m, dt) {
  const held = ['freeze', 'stun', 'float', 'root'].some(n => has(m, n)), V = SPEED * (has(m, 'slow') ? m.st.slow.v : 1);
  if (m.way === undefined) m.way = m.yaw;
  m.sp2 = 0;
  floorCarry(m.pos);
  if (held) return;
  const free = a => {
    const x = Math.sin(a), z = Math.cos(a), q = { x: m.pos.x + x * 1.1, z: m.pos.z + z * 1.1 }, g = groundAt(q.x, q.z, m.pos.y + STEP + .1, .2);
    return g > m.pos.y - 1.6 && !pushOut(q, .4, Math.max(g, m.pos.y) + STEP, m.pos.y + 1.7);
  };
  for (const a of [0, .45, -.45, .9, -.9, 1.5, -1.5, 2.3, -2.3, 3.14]) if (free(m.way + a)) {
    if (a) m.way += a * Math.min(1, dt * 9 + (Math.abs(a) > 1.4 ? 1 : 0));
    m.yaw += angDiff(m.yaw, m.way) * Math.min(1, dt * 12);
    m.pos.x += Math.sin(m.yaw) * V * dt;
    m.pos.z += Math.cos(m.yaw) * V * dt;
    m.sp2 = V;
    break;
  }
  pushOut(m.pos, .4, m.pos.y + STEP, m.pos.y + 1.7);
  const g = groundAt(m.pos.x, m.pos.z, m.pos.y + STEP, .2);
  m.vel.y = g < m.pos.y - .05 ? m.vel.y - GRAV * dt : 0;
  m.pos.y = m.vel.y ? Math.max(g, m.pos.y + m.vel.y * dt) : g;
}
// host only: somebody has broken it
function fooled(m, by) {
  if (m.kind !== 'standin' || !by) return;
  const w = by.minion ? ents.get(by.by) : by, sp = SPELLS.standin;
  if (!w || w.team === m.team || !alive(w)) return;
  EV.hit([m.by, w.id, sp.i, sp.dmg, 0, 0, 0, ...sp.st, 0, 1]);
  EV.hit([m.by, w.id, sp.i, 0, 0, 0, 0, 'glow', 3, 1, 0, 1]);
}
// every machine: it goes up in ink
function standInGone(m) { const p = v3(m.pos.x, m.pos.y + 1, m.pos.z); inkPuff(p, 40, 6, { rad: .5 }); glints(p, 14, 8); sfx('shadebreak', p, 1.2); }

// ============================================================ SINK
KIND.sink = c => {
  const { sp, e } = c, st = { u: T + sp.dur * (1 + .1 * (c.rk - 1)), v: 1 };
  sfx('sinkin', e.pos, 1.2);
  inkPuff(v3(e.pos.x, e.pos.y + .5, e.pos.z), 26, 4, { flat: .3 });
  if (DRY.on) return;
  for (const n of ['slow', 'root', 'heavy', 'laugh', 'grab', 'dance', 'roll', 'float', 'pinned']) delete e.st[n];
  e.st.sunk = st;
  e.st.haste = { u: st.u, v: sp.val, el: 'umbra' };
  if (e === me) INPUT.fire = false;
  const f = umFig('stand', SHADERIM, { eye: 1.4, wob: 2 }), d = v3(0, 0, 1), at = v3(), up = v3(0, 1, 0);
  addLive(f, sp.dur * 1.3 + .2, (k, dt) => {
    const on = e.st.sunk === st && has(e, 'sunk') && !e.dead;
    f.visible = on;
    if (!on) return;
    at.copy(e.model.root.position);
    const g = groundAt(at.x, at.z, at.y + .6, .1), V = Math.hypot(e.vel.x || 0, e.vel.z || 0);
    if (at.y - g < 2.5) at.y = g;
    if (V > .8) { _ua.set(e.vel.x, 0, e.vel.z).normalize(); d.lerp(_ua, 1 - Math.exp(-10 * dt)).normalize(); }
    const long = 1.55 + Math.min(.7, V * .07);
    layCard(f, _ub.copy(at).addScaledVector(d, -long * .6), d, up, 1.55, long, .06);
    if (Math.random() < dt * 26) P(at.x + rnd(-.5, .5), at.y + .08, at.z + rnd(-.5, .5), 0, rnd(.2, .6), 0, .6, .18, .5, 2, INK, .65, { add: 0 });
  });
};
function endSink(e) { if (!e.st.sunk) return; delete e.st.sunk; if (e.st.haste && e.st.haste.el === 'umbra') delete e.st.haste; }
const isSunk = e => !!(e.st && has(e, 'sunk'));
// the body is out of sight for as long as she is under. Every machine works that out for itself
function stepSunk(e) {
  if (has(e, 'sunk') && ['freeze', 'stun', 'float', 'grab', 'baby', 'puzzled', 'roll', 'dance', 'laugh'].some(n => has(e, n))) endSink(e);
  const on = isSunk(e), m = e.model;
  if (on === !!m.sunk) return;
  m.sunk = on;
  if (!has(e, 'bird')) m.root.children[0].visible = !on;
  if (e === me) CAM.jump = 1;
  if (!on && !e.dead) { inkPuff(v3(e.pos.x, e.pos.y + .8, e.pos.z), 24, 4, { rad: .4 }); sfx('sinkin', e.pos, .9, 1.35); }
}

// ============================================================ WRAPPED IN SHADOW
CAST_FX.wrapshadow = c => {
  const { sp, e } = c, L = [0, 1, 2].map(() => umFig('stand', SHADERIM, { eye: .4 })), g = new THREE.Group();
  callShade(e, true);
  sfx('sinkin', e.pos, 1.1, .8);
  g.add(...L);
  addLive(g, sp.dur, k => {
    const s = k * sp.dur, left = clamp(e.shield / (e.shieldMax || 1), 0, 1), P0 = e.model.root.position;
    g.visible = s < .1 || (e.shieldU > T && e.shield > 0 && !e.dead && !seeFp(e) && !has(e, 'hidden') && !isSunk(e));
    L.forEach((q, i) => { const a = T * 1.3 + i * 2.094, r = .62 * (2 - easeOut(s * 3)); q.position.set(P0.x + Math.sin(a) * r, P0.y - .05, P0.z + Math.cos(a) * r); q.rotation.set(-.12, a, 0, 'YXZ'); const w = 1.1 * easeOut(s * 3); q.scale.set(w, w * (.95 + .7 * left), 1); q.material.uniforms.a.value = .3 + .6 * left; });
  });
};

// ============================================================ TRADE SHADOWS. Her machine says where she comes out
KIND.tradeshadows = (c, o, dir, t) => {
  const { sp, e } = c, O = shadeOut(e);
  if (!O || t.distanceTo(e.pos) < .8) { if (c.own) notUsed(c, shadeStunned(e) ? 'Your shadow is out cold' : 'Your shadow is at your feet'); return; }
  if (DRY.on) return;
  for (const n of ['float', 'laugh', 'grab', 'dance', 'roll', 'root', 'slow', 'pinned']) delete e.st[n];
  const from = e.pos.clone(), a = v3(from.x, from.y + 1, from.z), b = v3(t.x, t.y + 1, t.z), left = O.u - T, g = groundAt(from.x, from.z, from.y + .6, .1);
  for (const q of [a, b]) { inkPuff(q, 26, 5, { rad: .4 }); glints(q, 10, 8); }
  sfx('trade', a, 1.1);
  sfx('trade', b, 1.1, 1.2);
  // it stays where she was, or on the last floor under her
  const p = v3(from.x, g > -5 ? g : from.y, from.z);
  if (g > -5) { const N = placeShade(e, { p, n: v3(0, 1, 0), floor: p.y }, p, Math.max(3, left), 0); if (N) N.hp = O.hp; } else dropShade(e);
  e.pos.copy(t);
  e.buf.length = 0;
  e.dash = null;
  if (c.own) { pushOut(e.pos, PR, e.pos.y + STEP, e.pos.y + PH); e.vel.multiplyScalar(.25); }
  startWarp(e, from, 'umbra');
};
for (const k of ['tradeshadows', 'sink']) MOVERS.add(k);

// ============================================================ FALSE DOOR
// where it would go, and where it comes out. Worked out from the arena alone, so every machine gets the same answer. Null: no wall there, or too much of it
function doorPlan(o, t, reach, deep) {
  const d = t.clone().sub(o), L = d.length() || 1, b = o.clone().addScaledVector(d.divideScalar(L), Math.min(L + 1.2, reach)), f = ray(o, b, .04), n = RH.n.clone();
  if (f >= 1 || Math.abs(n.y) > .4 || (RH.c && RH.c.tile)) return null;   // a raised tile does not stay long enough for a door
  n.setY(0).normalize();
  const p = o.clone().lerp(b, f), g = groundAt(p.x + n.x * .7, p.z + n.z * .7, p.y + .4, .1);
  if (g < -5 || p.y - g > 5) return null;
  p.y = g;
  // tall enough to take a door
  const tall = ray(v3(p.x + n.x * .6, g + 2.2, p.z + n.z * .6), v3(p.x - n.x * .5, g + 2.2, p.z - n.z * .5), .02);
  if (tall >= 1) return null;
  for (let k = .8; k < deep + .8; k += .2) {
    const x = p.x - n.x * k, z = p.z - n.z * k, y = groundAt(x, z, g + 1.7, .1);
    if (y < -5 || Math.abs(y - g) > 1.7) continue;
    if (pushOut({ x, z }, PR, y + .3, y + PH)) continue;
    const q = v3(x, y, z);
    if (onSpawn(q) || havenAt(q, 1)) return null;
    // the face on that side
    const a = v3(x, y + 1.2, z), c = v3(p.x + n.x * .1, y + 1.2, p.z + n.z * .1), h = ray(a, c, .02), e2 = a.lerp(c, h < 1 ? h : 0);
    if (h >= 1) continue;
    return { A: { p, n }, B: { p: v3(e2.x, y, e2.z), n: n.clone().negate() } };
  }
  return null;
}
const FALSEDOORS = [];
KIND.falsedoor = (c, o, dir, t) => {
  const { sp, e } = c;
  if (DRY.on) return;
  const q = doorPlan(o, t, sp.reach, sp.deep);
  if (!q) { if (c.own) notUsed(c, 'No wall there that you could walk through'); return; }
  for (const F of FALSEDOORS) if (F.e === e) F.u = Math.min(F.u, T);
  const D = sp.dur * (1 + .15 * (c.rk - 1)), F = { c, e, ends: [q.A, q.B], u: T + D, last: new Map(), used: -9 }, g = new THREE.Group(), mine = me && me.team === e.team;
  const cards = F.ends.map(E => { const h = new THREE.Group(), m = new THREE.Mesh(doorCard(), doorPaint()); m.receiveShadow = true; h.add(m); if (mine) { const k = new THREE.Mesh(doorEdge(), doorMark()); k.position.z = .02; h.add(k); } h.position.copy(E.p).addScaledVector(E.n, .045); h.rotation.y = Math.atan2(E.n.x, E.n.z); g.add(h); inkPuff(v3(E.p.x + E.n.x * .3, E.p.y + 1.2, E.p.z + E.n.z * .3), 20, 3, { rad: .6 }); return h; });
  FALSEDOORS.push(F);
  sfx('paintdoor', q.A.p, 1.2);
  addLive(g, D + .3, (k, dt) => {
    const s = k * (D + .3), up = easeOut(s * 3.5), out = clamp((F.u - T) * 4, 0, 1);
    for (const h of cards) h.scale.set(1, Math.max(.001, up * out), 1);
    if (Math.random() < dt * 8) { const E = F.ends[Math.random() < .5 ? 0 : 1]; P(E.p.x + E.n.x * .1 + E.n.z * rnd(-.8, .8), E.p.y + rnd(0, .3), E.p.z + E.n.z * .1 - E.n.x * rnd(-.8, .8), 0, -.1, 0, .8, .12, .3, 2, INK, .7, { add: 0 }); }
  });
};
// is this body walking into that side of it?
function intoDoor(u, E) {
  const x = u.pos.x - E.p.x, z = u.pos.z - E.p.z, off = x * E.n.x + z * E.n.z, across = Math.abs(x * E.n.z - z * E.n.x), into = -((u.vel.x || 0) * E.n.x + (u.vel.z || 0) * E.n.z);
  return off > -.1 && off < PR + .35 && across < DOOR_W / 2 && Math.abs(u.pos.y - E.p.y) < 1.2 && into > 1.2;
}
function stepDoors() {
  for (let i = FALSEDOORS.length - 1; i >= 0; i--) {
    const F = FALSEDOORS[i], { e, c } = F;
    if (T > F.u || e.dead || ents.get(e.id) !== e) { F.u = Math.min(F.u, T); FALSEDOORS.splice(i, 1); continue; }
    if (!e.local || MS.ph !== 'fight') continue;
    if (T > F.used + .5 && !carrying(e) && !has(e, 'root') && !has(e, 'pinned')) for (const k of [0, 1]) {
      if (!intoDoor(e, F.ends[k])) continue;
      const B = F.ends[1 - k], from = e.pos.clone(), v = Math.hypot(e.vel.x, e.vel.z);
      F.used = T;
      e.pos.copy(B.p).addScaledVector(B.n, PR + .25);
      e.vel.set(B.n.x * v, 0, B.n.z * v);
      e.buf.length = 0;
      startWarp(e, from, 'umbra', { ghost: false, dur: .16 });
      bcast('doorgo', [e.id, r2(from.x), r2(from.y), r2(from.z), r2(e.pos.x), r2(e.pos.y), r2(e.pos.z)]);
      break;
    }
    for (const u of foes(e.team)) {
      if (!body(u) || T - (F.last.get(u.id) || -9) < 3 || !F.ends.some(E => intoDoor(u, E))) continue;
      F.last.set(u.id, T);
      ctxHurt(c, u, c.sp.dmg, { st: c.sp.st });
    }
  }
}
OWN.add('doorgo');
SHAPE.doorgo = span(0, 6);
EV.doorgo = d => { for (const q of [v3(d[1], d[2] + 1, d[3]), v3(d[4], d[5] + 1, d[6])]) { inkPuff(q, 12, 3); sfx('trade', q, .6, 1.5); } };
HIT_SEEN.falsedoor = u => { haWord(u, 'BONK!', '#ffe27a', '#3a2408'); sfx('bonk', midOf(u), 1.4); };

// ============================================================ MUTINY
KIND.mutiny = c => {
  const { sp, e } = c, D = sp.dur, L = [];
  sfx('mutinyrise', e.pos, 1.5);
  shock(e.pos, 7, EL.umbra.c, .7);
  inkPuff(v3(e.pos.x, e.pos.y + .4, e.pos.z), 50, 9, { flat: .25 });
  if (DRY.on) return;
  let i = 0;
  for (const u of foes(e.team)) if (body(u)) {
    const q = { id: u.id, u, p: u.pos.clone(), a: Math.atan2(e.pos.x - u.pos.x, e.pos.z - u.pos.z) + .7, hp: MUTINEER_HP * c.pw, hurt: 0, up: 0, over: false, next: T + 1.15 + (i++ % 4) * .13, fireT: -9, fade: 1 };
    q.sp = Object.assign({}, sp, copyOf(u.lastPri || SCHOOLS[u.school].start[0]), { st: undefined });
    q.o = umFig('stand', sideCol(e.team), { eye: 2.2 });
    q.flat = umFig('stand', SHADERIM);
    L.push(q);
    inkPuff(v3(u.pos.x, u.pos.y + .2, u.pos.z), 22, 4, { flat: .3 });
    if (u === me) { ui.banner('Mutiny', 'Your own shadow has turned on you', 2); sfx('mutinyrise', null, .7, 1.2); }
  }
  const M = e.mutiny = { c, L, t0: T, u: T + D }, g = new THREE.Group(), want = v3(), chest = v3(), up = v3(0, 1, 0), way = v3();
  for (const q of L) g.add(q.o, q.flat);
  if (e === me && !L.length) ui.banner('', 'Nobody here to turn against', 1.4);
  addLive(g, D + 1, (k, dt) => {
    const s = T - M.t0, on = e.mutiny === M && T < M.u && ents.get(e.id) === e;
    for (const q of L) {
      const u = q.u, there = alive(u) && ents.get(u.id) === u && !isPuzzle(u);
      if (!alive(u)) q.over = true;
      q.fade = damp(q.fade, on && !q.over && there ? 1 : 0, 9, dt);
      q.up = clamp((s - .55) / .4, 0, 1);
      q.hurt = Math.max(0, q.hurt - dt * 5);
      q.o.visible = q.fade > .02 && q.up > 0;
      q.flat.visible = q.fade > .02 && q.up < 1;
      if (q.fade <= .02) continue;
      // a few steps away from its owner, in sight of them, and on the same floor
      const a = q.a + s * .5, far = sp.far * ss(s, .1, .8);
      chest.set(u.pos.x, u.pos.y + 1, u.pos.z);
      want.set(u.pos.x + Math.sin(a) * far, u.pos.y + 1, u.pos.z + Math.cos(a) * far);
      const f = ray(chest, want, .25);
      want.lerpVectors(chest, want, Math.max(.15, f - .05));
      const y = groundAt(want.x, want.z, u.pos.y + 1.4, .1);
      want.y = y > u.pos.y - 3 ? y : u.pos.y;
      if (q.p.distanceTo(want) > 12) q.p.copy(want); else q.p.lerp(want, 1 - Math.exp(-6 * dt));
      const throwing = T - q.fireT < .26, map = umTex(throwing ? 'throw' : 'stand'), m = q.o.material.uniforms, w = FIG_W * (1.06 + q.hurt * .14);
      if (m.map.value !== map) m.map.value = map;
      m.hurt.value = q.hurt; m.a.value = q.fade;
      standCard(q.o, q.p, w, w * easeOut(q.up));
      way.subVectors(q.p, u.pos).setY(0); if (way.lengthSq() < .01) way.set(0, 0, 1);
      layCard(q.flat, u.pos, way, up, 1.5, 1.9 * (1 - q.up) + .001);
      q.flat.material.uniforms.a.value = q.fade;
      if (Math.random() < dt * 14) P(q.p.x + rnd(-.5, .5), q.p.y + rnd(0, .4), q.p.z + rnd(-.5, .5), 0, rnd(.2, .7), 0, .8, .2, .6, 2, INK, .7, { add: 0 });
    }
  });
  // every machine throws the same shots. Hers decides what they hit
  zones.push({ c, custom: true, step() {
    if (e.mutiny !== M || T > M.u || ents.get(e.id) !== e) { if (e.mutiny === M) e.mutiny = null; return false; }
    for (const q of L) {
      if (q.over || T < q.next) continue;
      q.next = T + sp.every;
      const u = q.u;
      if (!alive(u) || isPuzzle(u) || has(u, 'safe') || has(u, 'hidden') || MS.ph !== 'fight') continue;
      const a = v3(q.p.x, q.p.y + 1.3, q.p.z), v = midOf(u).sub(a);
      if (v.length() < .6) continue;
      q.fireT = T;
      v.normalize();
      addShot(Object.assign({}, c, { sp: q.sp }), a.addScaledVector(v, .35), v.multiplyScalar(q.sp.speed), 0);
      sfx('umbra_c', a, u === me ? .9 : .5, .75);
    }
    return true;
  } });
};

// ============================================================ BEAST ON THE WALL
// Her machine runs it after wherever she looks, says five times a second where it is ('beastat'), and decides when it bites. Everybody else's follows that
const BEAST_W = 4.6, _wbQ = v3(), _wbW = v3(), _wbG = v3();
// where she wants it: the feet of an enemy close to where she looks, or whatever her look falls on
function beastGoal(e, sp, out) {
  const E = eye(e), f = facingOf(e);
  let b = null, bs = .965;
  for (const u of foes(e.team)) {
    if (has(u, 'hidden') || isNest(u)) continue;
    const q = midOf(u).sub(E), L = q.length();
    if (L > sp.reach) continue;
    const k = q.divideScalar(L || 1).dot(f);
    if (k > bs && los(E, midOf(u))) { bs = k; b = u; }
  }
  if (b) { const g = groundAt(b.pos.x, b.pos.z, b.pos.y + .5, .1); return out.set(b.pos.x, g > b.pos.y - 6 ? g : b.pos.y, b.pos.z); }
  const far = out.copy(E).addScaledVector(f, sp.reach), k = ray(E, far, .05);
  return out.lerpVectors(E, far, k);
}
// one step along whatever it is lying on. Walls ahead are climbed, and at an edge it drops to what is below, or goes over the top
function beastRun(B, goal, step) {
  _wbW.subVectors(goal, B.p);
  _wbW.addScaledVector(B.n, -_wbW.dot(B.n));
  const L = _wbW.length();
  if (L < .15) return;
  _wbW.divideScalar(L);
  B.way.lerp(_wbW, .25);
  const d = Math.min(step, L), a = _wbG.copy(B.p).addScaledVector(B.n, .5), b = _wbQ.copy(a).addScaledVector(_wbW, d + .3);
  if (ray(a, b, .02) < 1 && RH.n.dot(B.n) < .8) {   // up a wall, or from a wall onto the floor
    const n = RH.n.clone(), k = ray(a, b, .02);
    B.p.lerpVectors(a, b, k);
    B.n.copy(n).normalize();
    return;
  }
  const c = v3().copy(B.p).addScaledVector(_wbW, d), o = c.clone().addScaledVector(B.n, .6), i = c.clone().addScaledVector(B.n, -.7), k = ray(o, i, .02);
  if (k < 1) {
    const n = RH.n.clone();
    if (onSpawn(c)) return;
    B.p.lerpVectors(o, i, k);
    B.n.copy(n).normalize();
    return;
  }
  const g = groundAt(c.x - B.n.x * .7, c.z - B.n.z * .7, c.y + 1.4, .1);
  if (g < -5 || onSpawn(c)) return;   // nothing there to lie on
  B.p.set(c.x - B.n.x * .7, g, c.z - B.n.z * .7);
  B.n.set(0, 1, 0);
}
KIND.wallbeast = c => {
  const { sp, e } = c, D = sp.dur * (1 + .1 * (c.rk - 1)), g0 = groundAt(e.pos.x, e.pos.z, e.pos.y + .6, .1), f = flatDir(facingOf(e)), at = v3(e.pos.x, g0 > e.pos.y - 8 && g0 > -5 ? g0 : e.pos.y, e.pos.z);
  sfx('mutinyrise', e.pos, 1.3, .8);
  sfx('growl', e.pos, 1.4, .7);
  shock(e.pos, 5, EL.umbra.c, .6);
  inkPuff(v3(e.pos.x, e.pos.y + .4, e.pos.z), 40, 8, { flat: .25 });
  if (DRY.on) return;
  const B = e.beast = { c, p: at, n: v3(0, 1, 0), up: v3(0, 1, 0), way: f.clone(), t0: T, u: T + D, busy: 0, next: T + .7, bite: null, hum: 0 };
  if (e === me) ui.banner('', 'The beast goes where you look', 1.8);
  const g = new THREE.Group(), body = umFig('beast', new THREE.Color(SHADERIM).lerp(new THREE.Color(sideCol(e.team)), .5).multiplyScalar(1.7), { eye: 3.4, wob: 1.6 }), K = makeShadeBeast(SHADERIM), pool = inkPool(SHADERIM), S = 1.75, goal = v3(), head = v3(), root = v3(), way = v3();
  K.root.scale.setScalar(S);
  K.root.visible = pool.visible = false;
  g.add(body, K.root, pool);
  const on = () => e.beast === B && T < B.u && !e.dead && ents.get(e.id) === e && MS.ph === 'fight';
  addLive(g, D + .8, (k, dt) => {
    const live_ = on(), s = T - B.t0;
    B.fade = damp(B.fade ?? 0, live_ ? 1 : 0, live_ ? 5 : 8, dt);
    if (live_ && T > B.busy && s > .35) beastRun(B, c.own ? beastGoal(e, sp, goal) : B.to || beastGoal(e, sp, goal), sp.speed * Math.min(1, s) * dt * (c.own ? 1 : 1.25));
    B.up.lerp(B.n, 1 - Math.exp(-14 * dt)).normalize();
    if (B.way.lengthSq() < .01) B.way.copy(f);
    // the shadow itself: flat against whatever it runs on, head first
    way.copy(B.way).normalize();
    const w = BEAST_W * easeOut(Math.min(1, s * 2.2)) * (1 + .03 * Math.sin(T * 9));
    layCard(body, _ua.copy(B.p).addScaledVector(way, -w * .8), way, B.up, w, w * 1.25, .07);
    body.material.uniforms.a.value = B.fade;
    body.visible = B.fade > .02;
    if (live_ && Math.random() < dt * 70) P(B.p.x + rnd(-1.4, 1.4) * (1 - Math.abs(B.n.x)), B.p.y + rnd(-1.2, 1.2) * (1 - Math.abs(B.n.y)) + B.n.y * .1, B.p.z + rnd(-1.4, 1.4) * (1 - Math.abs(B.n.z)), B.n.x * rnd(.3, 1.2), B.n.y * rnd(.3, 1.2) + .2, B.n.z * rnd(.3, 1.2), .8, .25, .8, 2, INK, .75, { add: 0, drag: 1 });
    if (live_ && T > B.hum) { B.hum = T + .55; sfx('shadeslide', B.p, .7, rnd(.6, .75)); }
    // its jaws, while they are out of the dark
    const q = B.bite;
    K.root.visible = pool.visible = !!q && T < q.t + .8;
    if (!K.root.visible) return;
    const z = T - q.t, out = easeOut(clamp(z / sp.wind, 0, 1)), shut = clamp((z - sp.wind + .06) / .07, 0, 1), back = ss(z, sp.wind + .16, .8);
    head.subVectors(q.at, q.from).normalize();
    root.copy(q.at).addScaledVector(head, -1.05 * S).lerp(way.copy(q.from).addScaledVector(q.n, -1.6 * S), Math.max(1 - out, back));
    K.root.position.copy(root);
    K.root.lookAt(_ua.copy(root).add(head));
    if (z > sp.wind) K.root.rotateY(Math.sin(z * 36) * .16 * Math.max(0, 1 - (z - sp.wind) * 4));
    K.open(shut < 1 ? .35 + .65 * out : .08);
    K.u.gone.value = Math.max(back, 1 - out * 1.8);
    K.u.foot.value = q.n.y > .7 ? q.from.y - .1 : -999;
    pool.quaternion.setFromUnitVectors(_ua.set(0, 1, 0), q.n);
    pool.position.copy(q.from).addScaledVector(q.n, .08);
    pool.scale.setScalar(Math.max(.001, 2.2 * easeOut(clamp(z * 6, 0, 1)) * (1 - back)));
  });
  zones.push({ c, custom: true, step() {
    if (!on()) { if (e.beast === B) { e.beast = null; inkPuff(B.p, 40, 6, { rad: 1 }); sfx('shadebreak', B.p, 1); } return false; }
    if (!c.own) return true;
    if (T > (B.told || 0)) { B.told = T + .2; bcast('beastat', [e.id, r2(B.p.x), r2(B.p.y), r2(B.p.z), r2(B.n.x), r2(B.n.y), r2(B.n.z)]); }
    if (T < B.next) return true;
    let u = null, bd = sp.sees;
    const from = _ub.copy(B.p).addScaledVector(B.n, .5);
    for (const w of foes(e.team)) {
      if (has(w, 'hidden') || has(w, 'safe') || w.sanc || isPuzzle(w)) continue;
      const m = midOf(w), L = m.distanceTo(from) - (w.minion ? w.r : 0);
      if (L < bd && los(from, m)) { bd = L; u = w; }
    }
    if (!u) return true;
    B.next = T + sp.every;
    const m = midOf(u);
    bcast('beast', [e.id, r2(B.p.x), r2(B.p.y), r2(B.p.z), r2(B.n.x), r2(B.n.y), r2(B.n.z), r2(m.x), r2(m.y), r2(m.z)]);
    return true;
  } });
};
OWN.add('beast').add('beastat');
SHAPE.beastat = span(0, 6);
EV.beastat = d => {
  const e = ents.get(d[0]), B = e && e.beast;
  if (!B || e.local) return;
  B.to = (B.to || v3()).set(d[1], d[2], d[3]);
  if (B.p.distanceTo(B.to) < 3) return;   // too far behind: put it where it is
  B.p.copy(B.to);
  B.n.set(d[4], d[5], d[6]);
};
SHAPE.beast = span(0, 9);
EV.beast = d => {
  const e = ents.get(d[0]), B = e && e.beast;
  if (!B) return;
  const { c } = B, { sp } = c, at = v3(d[7], d[8], d[9]);
  B.p.set(d[1], d[2], d[3]);
  B.n.set(d[4], d[5], d[6]);
  B.busy = T + sp.wind + .2;
  B.bite = { t: T, from: B.p.clone(), n: B.n.clone(), at };
  sfx('growl', B.p, .9, 1.3);
  guardRing(v3(at.x, groundY(at.x, at.z, at.y - 1), at.z), sp.r, sideCol(e.team), sp.wind + .1);
  after(sp.wind, () => {
    sfx('crocsnap', at, 1.4, .85);
    fxImpact('umbra', at, 1.2);
    inkPuff(at, 22, 7);
    glints(at, 8, 8);
    shakeAt(at, .35);
    if (c.own && !e.dead) for (const u of [...foes(e.team)]) if (midOf(u).distanceTo(at) < sp.r + (u.minion ? u.r : 0) && los(at, midOf(u))) ctxHurt(c, u, sp.dmg, { kb: away(u, B.p, sp.kb, 4) });
  });
};

// ============================================================ EVERY FRAME, AND WHAT COMPUTER WIZARDS DO
// whoever has lost their shadow does not cast one. This is the real one
function castsNone(e) {
  const m = e.model, none = !!(e.shade || has(e, 'robbed') || (e.shieldU > T && e.shieldSp && e.shieldSp.id === 'wrapshadow') || [...ents.values()].some(w => w.mutiny && w.mutiny.L.some(q => q.u === e && !q.over)));
  if (none === !!m.noShade) return;
  m.noShade = none;
  m.root.traverse(o => { if (!o.isMesh) return; if (none && o.castShadow) { o.userData.umCast = 1; o.castShadow = false; } else if (!none && o.userData.umCast) { o.userData.umCast = 0; o.castShadow = true; } });
}
EACH_FRAME.push(() => {
  stepDoors();
  const thieves = [...ents.values()].some(e => e.school === 'umbra' || e.shade || e.mutiny || (e.model && e.model.noShade));
  for (const e of ents.values()) {
    if (e.shade && (e.dead || e.school !== 'umbra')) dropShade(e);
    if (e.shade && T > e.shade.u) callShade(e);
    if (e.model && (e.school === 'umbra' || e.model.sunk) && !e.dead) stepSunk(e);
    if (thieves && e.model && !e.dead) castsNone(e);
    if (e.pin && !has(e, 'pinned') && T - e.pin.t > .5) e.pin = null;
    if (has(e, 'robbed') && alive(e) && !seeFp(e) && Math.random() < .12) P(e.pos.x + rnd(-.4, .4), e.pos.y + .1, e.pos.z + rnd(-.4, .4), 0, .5, 0, .8, .15, .5, 2, INK, .6, { add: 0 });
  }
  for (const m of minions.values()) if (m.kind === 'standin' && !m.name) { const e = ents.get(m.by); if (e) m.name = e.name; }
});
ON_CLEAR.push(() => {
  for (const e of ents.values()) { dropShade(e); e.mutiny = null; e.beast = null; e.pin = null; e.shadeStunU = 0; e.robbedN = 0; e.crossed = null; }
  for (const F of FALSEDOORS) F.u = 0;
  FALSEDOORS.length = 0;
});
Object.assign(BOT_USE, {
  wallbeast: (e, t, s, dist) => dist < 24,
  castoff: (e, t, s, dist) => !e.shade && dist < s.reach && !shadeStunned(e),
  tradeshadows: (e, t, s, dist, low) => { const O = shadeOut(e); return !!O && low && O.p.distanceTo(t.pos) > 9; },
  pickpocket: (e, t, s, dist) => dist < s.range && body(t) && !has(t, 'robbed'),
  shadewolf: (e, t, s, dist) => dist < s.reach,
  shadecroc: (e, t, s, dist) => dist < s.reach && !onSpawn(t.pos),
  standin: (e, t, s, dist, low) => low || (dist < 12 && Math.random() < .2),
  sink: (e, t, s, dist, low) => (low || dist < 4) && shots.some(q => q.team !== e.team && q.p.distanceTo(e.pos) < 14),
  falsedoor: () => false,   // a computer wizard would not know what to do with one
  mutiny: e => [...foes(e.team)].filter(body).length > 0
});
PLACED.add('shadewolf').add('shadecroc');
Object.assign(supportLabels, { pinned: ['Pinned: break the dagger', '#ff9aa6'], robbed: ['Shadow stolen', '#cfd6f2'], sunk: ['Sunk', '#cfd6f2'] });

addLayers({
  umbra_c: [['n', .13, 'bandpass', 2600, 900, 1.8, .5], ['o', .16, 'sine', 520, 180, 0, .22]],
  umbra_i: [['n', .16, 'lowpass', 1500, 220, 1.2, .9], ['o', .22, 'sine', 240, 58, 0, .7], ['n', .05, 'highpass', 4200, 2600, 1, .5]],
  shadeslide: [['n', .55, 'bandpass', 420, 1500, 1.6, .8], ['o', .5, 'sine', 130, 260, 0, .4], ['n', .3, 'lowpass', 700, 200, 1, .5, .2]],
  shadehurt: [['n', .12, 'bandpass', 1500, 600, 2, .8], ['o', .16, 'triangle', 300, 150, 0, .4]],
  shadebreak: [['n', .6, 'lowpass', 2600, 160, 1, 1.1], ['o', .5, 'sine', 400, 60, 0, .7], ['n', .3, 'highpass', 5200, 2600, 1.2, .3]],
  crosscutq: [['n', .05, 'highpass', 4600, 6400, 1.2, .8], ['o', .26, 'triangle', 2500, 2440, 0, .22], ['o', .26, 'triangle', 3300, 3220, 0, .14, .03]],
  longclaw: [['n', .34, 'bandpass', 500, 2400, 2.2, .8], ['n', .12, 'highpass', 3000, 4200, 1, .4, .1], ['o', .3, 'sawtooth', 90, 60, 0, .16]],
  pinin: [['n', .05, 'lowpass', 3000, 500, 1, 1.2], ['o', .5, 'triangle', 1240, 1180, 0, .26], ['o', .4, 'sine', 1870, 1800, 0, .14], ['o', .2, 'sine', 150, 55, 0, 1]],
  pinout: [['n', .2, 'bandpass', 900, 3600, 2, .7], ['o', .2, 'triangle', 700, 1300, 0, .2]],
  pocket: [['n', .24, 'bandpass', 3000, 900, 2, .5], ['o', .3, 'sine', 700, 1400, 0, .18, .05]],
  growl: [['o', .6, 'sawtooth', 72, 96, 0, .34], ['o', .6, 'sawtooth', 76, 88, 0, .3], ['n', .6, 'lowpass', 420, 700, 3, .8]],
  wolfsnap: [['n', .07, 'lowpass', 3200, 500, 1, 1.4], ['n', .05, 'highpass', 2600, 1800, 1, .9, .03], ['o', .24, 'sine', 200, 45, 0, 1.2], ['o', .3, 'sawtooth', 130, 70, 0, .3, .03]],
  crocsnap: [['n', .06, 'lowpass', 2600, 380, 1, 1.6], ['o', .26, 'sine', 160, 38, 0, 1.4], ['n', .05, 'bandpass', 1700, 1100, 3, 1, .04], ['n', .4, 'bandpass', 500, 260, 2, .5, .08]],
  sinkin: [['n', .5, 'lowpass', 1600, 160, 2.4, .9], ['o', .45, 'sine', 330, 70, 0, .5]],
  trade: [['n', .3, 'bandpass', 700, 4200, 2, .7], ['o', .28, 'sine', 180, 720, 0, .3], ['o', .2, 'sine', 90, 50, 0, .7, .16]],
  paintdoor: [['n', .6, 'bandpass', 1100, 700, 1.2, .7], ['n', .3, 'bandpass', 1500, 900, 1.4, .6, .22], ['o', .4, 'triangle', 130, 98, 0, .4, .3]],
  bonk: [['o', .16, 'triangle', 330, 150, 0, .9], ['n', .06, 'lowpass', 1500, 300, 1, 1.1], ['o', .5, 'sine', 1150, 1140, 0, .1, .05]],
  mutinyrise: [['o', 1.8, 'sine', 55, 82, 0, .9], ['o', 1.7, 'sawtooth', 110, 146, 0, .14], ['o', 1.7, 'sawtooth', 116, 155, 0, .12], ['n', 1.7, 'bandpass', 300, 1900, 2, .8], ['o', .9, 'sine', 440, 220, 0, .18, .9]]
}, { shadeslide: -16, shadehurt: -16, shadebreak: -13, crosscutq: -17, longclaw: -16, pinin: -12, pinout: -16, pocket: -17, growl: -14, wolfsnap: -10.5, crocsnap: -10, sinkin: -15, trade: -14.5, paintdoor: -15, bonk: -12, mutinyrise: -8.5 });
