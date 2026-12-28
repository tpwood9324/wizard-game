// ============================================================ THE GLASSBLADE: a sword that is always in pieces, and the moment it is not
// ---- his own sparks, hits and marks on the floor
TRAIL.glass = (x, y, z, v, big) => { P(x, y, z, rnd(-.6, .6), rnd(-.3, .7), rnd(-.6, .6), rnd(.25, .5), .07 * big, .02, 9, EL.glass.l2, .9, { hdr: 2, spin: 9 }); };
IMPACT.glass = (p, s) => {
  sparks(p, 16 * s, 13, [1, 1, 1], EL.glass.l);
  burst(p, 1, { spd: [0, 0], life: [.1, .14], s0: .4 * s, s1: 1.3 * s, tile: 9, c: EL.glass.l2, hdr: 2.6 });
  splinters(p, 5 * s, 6);
};
DECALS.glass = (g, blot, cracks) => { blot('#0c1013', 18, 40, 22); cracks('#05070a', 15, 6); cracks('#dcefF8', 11, 1.8); };
BIT.pane = [() => looseShard().clone().scale(1.5, 1.5, 1.5), () => looseGlass()];
const splinters = (p, n, spd, o = {}) => bits(p, 'pane', n, spd, Object.assign({ dur: .8, size: .8 }, o));

const glassDo = (e, n, d, i, G) => { setAct(e, n, d, i); if (e.model && e.model.A) e.model.A.gl = Object.assign({ L: 6 }, G); };
const gazeOf = e => e === me && !e.bot ? camDir() : v3(Math.sin(e.yaw) * Math.cos(e.pitch), Math.sin(e.pitch), Math.cos(e.yaw) * Math.cos(e.pitch));
const heartOf = e => v3(e.pos.x, e.pos.y + 1.2, e.pos.z);
const heldBack = e => e.dead || has(e, 'stun') || has(e, 'freeze') || changed(e);
// how far the blade gets before something solid stops it
const reachTo = (e, dir, range) => { const a = heartOf(e), b = a.clone().addScaledVector(dir, range); return Math.max(1.2, range * ray(a, b, .05)); };
// a faint streak where the pieces went, so that a fast swing can still be read
const streak = (e, dir, size, roll, d, a = 1) => sweep(heartOf(e).addScaledVector(dir, .3), dir, size, roll, d, .24, EL.glass.c, .42 * a * seen(e));
const tinkle = (e, v = 1, p = 1) => sfx('tinkle', e.pos, .6 * v, p * rnd(.92, 1.1));

// ============================================================ THE SNAP. A swipe or a thrust sends the pieces out. When they are home the blade is whole for SNAP_FOR seconds
function startSnap(e, sec) {
  e.snap = { t0: T, at: T + sec };
  if (e.model && e.model.A) e.model.A.snapT = T + sec;
  after(sec, () => {
    if (e.dead || !e.snap || Math.abs(e.snap.at - T) > .1) return;
    sfx('snapglass', e.pos, e === me ? 1 : .6);
    if (e !== me || e.bot) return;
    const p = e.model.tip(v3());
    if (!seeFp(e)) burst(p, 7, { spd: [1, 3], life: [.12, .25], s0: .07, s1: .01, tile: 9, c: EL.glass.l2, hdr: 3 });
  });
}
const snapNow = (e, t = T) => !!e.snap && t > e.snap.at - SNAP_EARLY && t < e.snap.at + SNAP_FOR;
const snapGrow = e => e.snap && T < e.snap.at ? clamp((T - e.snap.t0) / (e.snap.at - e.snap.t0), 0, 1) : 0;

// ---- which of the three attacks a main spell is this time. e.glassNext is set just before the cast: '2' the thrust, '3' the whole blade
const glassSpell = (e, id) => e.glassNext && SPELLS[id + e.glassNext] ? id + e.glassNext : id;
const glassMain = k => !!me && me.school === 'glass' && !has(me, 'rig') && (SPELLS[me.build.slots[k]] || {}).kind === 'glasswipe';

// ---- tap, hold and timing. Runs every frame on the player's own machine
const EDGE = { k: '', at: 0, done: true, tap: 0, whole: false };
function glassHands(on) {
  if (!me || me.school !== 'glass' || me.bot) return;
  if (!on || MS.ph !== 'fight' || me.dead) { EDGE.k = ''; EDGE.done = true; EDGE.tap = 0; return; }
  const fire = next => {
    me.glassNext = next;
    const a = aim(), z = tryCast(me, EDGE.slot, a.dir, a.t);
    me.glassNext = '';
    if (z === -3) oom('Not while you carry the flag');
    if (z === -5) oom('Shhh! No abilities in here');
    if (z === -6) oom('No spells until you step outside');
    if (z === -8) oom('You are a baby. Roll away!');
    if (z === -9) oom('Collect your pieces first!');
    return z > 0;
  };
  let held = '';
  for (const k in SLOTS) {
    if (!glassMain(k)) continue;
    // a tap so quick that it was let go again before this frame still counts
    const tapped = k !== 'pri' && INPUT.cast[k];
    delete INPUT.cast[k];
    if (stillHeld(k)) held = held || k;
    else if (tapped && EDGE.k !== k) { EDGE.slot = k; EDGE.tap = T; EDGE.whole = snapNow(me); }
  }
  if (held && held !== EDGE.k) { EDGE.k = EDGE.slot = held; EDGE.at = T; EDGE.done = false; EDGE.tap = 0; EDGE.whole = snapNow(me); }
  // pressed while the blade is whole: the heavy cut, at once
  if (EDGE.whole) {
    if (fire('3')) { EDGE.whole = false; EDGE.done = true; EDGE.at = T; EDGE.tap = 0; }
    else if (!snapNow(me, T - .1)) EDGE.whole = false;
    else return;
  }
  if (!held && EDGE.k) { if (!EDGE.done) EDGE.tap = T; EDGE.k = ''; EDGE.done = true; }
  const slot = EDGE.slot, ready = slot && (me.cd[slot] || 0) <= T;
  if (held) {
    if (EDGE.done && T - EDGE.at > .25) { EDGE.done = false; EDGE.at = T - THRUST_HOLD; }   // still held after a cut: go on thrusting
    if (!EDGE.done && T - EDGE.at >= THRUST_HOLD && ready && fire('2')) EDGE.at = T;
    else if (!EDGE.done && ready && T - EDGE.at > .07) { const A = me.model.A; if (act(A).n === '' || act(A).n === 'gback') { A.act = { n: 'gback', t: Math.max(EDGE.at, me.cd[slot] || 0), d: 1.5, i: 0 }; } }
  } else if (EDGE.tap) {
    if (fire('') || T - EDGE.tap > .32) EDGE.tap = 0;
  }
}
// computer wizards: a thrust from further off, a swipe up close, and the whole blade as often as their difficulty lets them time it
function glassBot(e) {
  const D = DIFF[e.diff ?? clamp(MS.cfg.diff, 0, 2)], t = e.ai && e.ai.t, d = t ? t.pos.distanceTo(e.pos) : 5;
  e.glassNext = '';
  if (snapNow(e) && d < 3.9 && Math.random() < D.spell * .75) e.glassNext = '3';
  else if (d > 5.2 || Math.random() < .2) e.glassNext = '2';
}

// ============================================================ THE MAIN SPELL
const paceOf = c => quick(c.e, c.rk);
KIND.glasswipe = (c, o, dir) => {
  const { sp, e } = c, n = e.wipeN = e.wipeN && T - (e.wipeT || -9) < 1.4 ? 0 : 1, D = sp.snap * paceOf(c), wide = sp.ang > 1.4;
  e.wipeT = T;
  glassDo(e, 'gswipe', D, n, { L: sp.range, W: sp.ang });
  startSnap(e, D);
  sfx('swish', e.pos, .8, wide ? .85 : 1.15);
  tinkle(e, 1, 1.1);
  lunge(c, dir, 2.2);
  after(.07, () => { if (!e.dead) streak(e, dir, sp.range * .98, GL_PLANE[n] * (wide ? .7 : 1), n ? 1 : -1); });
  strike(c, dir, { delay: .11, size: .75, shake: .15, pitch: 1.1 });
  strike(c, dir, { delay: D * .74, dmg: sp.back, kb: 0, up: 0, size: .4, shake: .08, pitch: 1.6, loud: .5 });
};
KIND.glassthrust = (c, o, dir) => {
  const { sp, e } = c, D = sp.snap * paceOf(c), L = reachTo(e, dir, sp.range), hit = { line: sp.cone ? 0 : sp.w, ang: sp.cone };
  glassDo(e, 'gthrust', D, 0, { L, fan: sp.cone ? 1 : 0 });
  startSnap(e, D);
  sfx('swish', e.pos, 1, 1.4);
  tinkle(e, 1, 1.4);
  lunge(c, dir, 2.6);
  after(.05, () => { if (!e.dead) gleam(heartOf(e).addScaledVector(dir, 1), dir, L - 1, (sp.cone ? .3 : .07) * seen(e), EL.glass.c, .2); });
  if (L < sp.range - .2) after(.09, () => { const q = heartOf(e).addScaledVector(dir, L); sparks(q, 8, 8, [1, 1, 1], EL.glass.l); sfx('tinkle', q, .5, .8); });
  strike(c, dir, { ...hit, delay: .09, size: .9, shake: .2, pitch: .95, kb: sp.kb });
  strike(c, dir, { ...hit, delay: D * .7, dmg: sp.back, kb: 0, up: 0, size: .4, shake: .08, pitch: 1.6, loud: .5 });
};
KIND.glasswhole = (c, o, dir) => {
  const { sp, e } = c, far = sp.range > 5;
  delete e.snap;
  if (e.model.A) e.model.A.snapT = -9;
  glassDo(e, far ? 'gswipe' : 'gwhole', far ? .4 : .5, 0, { L: sp.range, W: 1 });
  sfx('swish', e.pos, 1.2, .6);
  sfx('snapglass', e.pos, .8, .7);
  lunge(c, dir, 6);
  after(.08, () => { if (!e.dead) { streak(e, dir, sp.range * 1.02, -1, 1, 2.2); streak(e, dir, sp.range * .8, -1, 1, 1.4); } });
  strike(c, dir, { delay: .12, size: 1.35, shake: .45, pitch: .65, loud: 1.2, up: 1.5, then: any => { if (any) splinters(heartOf(e).addScaledVector(dir, 2), 9, 8); } });
};

// ============================================================ ATTACKS
KIND.impale = (c, o, dir) => {
  const { sp, e } = c, from = heartOf(e);
  let L = reachTo(e, dir, sp.range), who = null;
  const to = from.clone().addScaledVector(dir, L);
  for (const u of foes(e.team)) { const d = midOf(u).distanceTo(from); if (d < L && segUnit(from, to, u, sp.w) >= 0 && los(from, midOf(u))) { L = d; who = u; } }
  glassDo(e, 'gpull', .62, 0, { L });
  sfx('swish', e.pos, 1.2, 1.1);
  tinkle(e, 1.3);
  gleam(from.clone().addScaledVector(dir, 1), dir, Math.max(.5, L - 1), .1 * seen(e), EL.glass.c2, .24);
  if (!who) return;
  after(.13, () => {
    if (e.dead || !alive(who)) return;
    const q = midOf(who);
    fxImpact(sp, q, 1.2);
    sfx('glass_i', q, 1);
    ctxHurt(c, who, sp.dmg, { kb: hookKb(who, e) });
  });
};
// pieces that go round somebody and draw in. Everybody sees them. Only the caster's machine does the damage
KIND.glasscoil = (c, o, dir) => {
  const { sp, e } = c, from = heartOf(e);
  let L = reachTo(e, dir, sp.range), who = null;
  const to = from.clone().addScaledVector(dir, L);
  for (const u of foes(e.team)) { const d = midOf(u).distanceTo(from); if (d < L && segUnit(from, to, u, sp.w) >= 0 && los(from, midOf(u))) { L = d; who = u; } }
  glassDo(e, 'gthrust', .5, 0, { L });
  sfx('swish', e.pos, 1, .9);
  tinkle(e, 1.2, .9);
  if (!who) return;
  after(.12, () => {
    if (e.dead || !alive(who)) return;
    fxImpact(sp, midOf(who), .9);
    ctxHurt(c, who, sp.dmg, { st: sp.st });
    const n = 26, im = new THREE.InstancedMesh(looseShard(), looseGlass(), n), t0 = T, end = T + sp.dur, eu = new THREE.Euler();
    let lost = 0, off = 0, next = T + sp.dur / sp.n;
    im.frustumCulled = false;
    const free = () => !alive(who) || e.dead || who.pos.distanceTo(e.pos) > sp.far || lost > 1;
    // the rules run with the match, the picture only while somebody is looking
    zones.push({ c, custom: true, step(dt) {
      const s = T - t0;
      if (T >= end) { off = T; if (!free()) { fxImpact(sp, midOf(who), 1.5); splinters(midOf(who), 12, 7); sfx('snapglass', who.pos, 1, .7); sfx('glass_i', who.pos, 1, .8); ctxHurt(c, who, sp.end); } return false; }
      lost = los(heartOf(e), midOf(who)) ? 0 : lost + dt;
      if (free()) { off = T; if (alive(who)) { splinters(midOf(who), 10, 5); delete who.st.slow; } sfx('tinkle', who.pos, .8, .8); return false; }
      if (T >= next && T < end - .05) { next += sp.dur / sp.n; sfx('tinkle', who.pos, .6, 1.2 + s * .2); sparks(midOf(who), 6, 5, [1, 1, 1], EL.glass.l); ctxHurt(c, who, sp.tick); }
      return true;
    } });
    addLive(im, sp.dur + .3, () => {
      const s = T - t0;
      im.visible = !off && !seeFp(who);
      if (!im.visible) return;
      const r = lerp(.85, .42, clamp(s / sp.dur, 0, 1)) * easeOut(Math.min(1, s * 6)) + .02, w = who.model.root.position;
      for (let i = 0; i < n; i++) { const t = i / n, a = t * 15 + s * 4.5; im.setMatrixAt(i, _m.compose(_a.set(w.x + Math.cos(a) * r, w.y + .25 + t * 1.3, w.z + Math.sin(a) * r), _q.setFromEuler(eu.set(.4, -a, 1.45)), _s.setScalar(1.5))); }
      im.instanceMatrix.needsUpdate = true;
    }, () => im.dispose());
  });
};
KIND.shardstorm = (c, o, dir) => {
  const { sp, e } = c, r = sp.r * (1 + .05 * (c.rk - 1)), all = { ang: 3.15, range: r };
  glassDo(e, 'gspin', .8, 0, { L: r });
  sfx('swish', e.pos, 1.3, .7);
  after(.3, () => sfx('swish', e.pos, 1, .95));
  tinkle(e, 1.6, .9);
  for (let i = 0; i < 4; i++) after(.08 + i * .11, () => { if (!e.dead) { const a = i * 1.57; sweep(heartOf(e), v3(Math.sin(e.yaw - a), 0, Math.cos(e.yaw - a)), r, 0, -1, .26, EL.glass.c, .5 * seen(e)); } });
  after(.15, () => { if (!e.dead) shock(e.pos, r, EL.glass.c, .35); });
  strike(c, flatDir(dir), { ...all, delay: .18, size: 1, shake: .35, kb: sp.kb, up: 2.5 });
  strike(c, flatDir(dir), { ...all, delay: .56, dmg: sp.back, size: .7, shake: .2, kb: 0, up: 0, pitch: 1.4 });
};
KIND.burstpoint = (c, o, dir) => {
  const { sp, e } = c, from = heartOf(e);
  let L = reachTo(e, dir, sp.range);
  const to = from.clone().addScaledVector(dir, L);
  for (const u of foes(e.team)) { const d = midOf(u).distanceTo(from); if (d < L && segUnit(from, to, u, sp.w) >= 0 && los(from, midOf(u))) L = d; }
  const p = from.clone().addScaledVector(dir, Math.max(.6, L - .25)), r = sp.r * (1 + .06 * (c.rk - 1));
  glassDo(e, 'gthrust', .66, 0, { L });
  sfx('swish', e.pos, 1.1, 1.2);
  tinkle(e, 1.2, 1.2);
  gleam(from.clone().addScaledVector(dir, 1), dir, Math.max(.5, L - 1), .09 * seen(e), EL.glass.c2, .22);
  after(.16, () => {
    if (e.dead) return;
    sfx('shatter', p, .9, 1.3);
    sfx('glass_i', p, 1.3, .8);
    fxImpact(sp, p, 1.8, true);
    splinters(p, 34, 13, { size: 1.3, dur: 1.2 });
    sign(p, 'crack', '#e6f6ff', r * .75, .35, { grow: .5 });
    bubble(p, r, EL.glass.c, .25);
    flash(p, '#dff2ff', 80, .25, 14);
    shakeAt(p, .4);
    const g = groundY(p.x, p.z, p.y);
    if (p.y - g < 1.8) decal(v3(p.x, g, p.z), r * .7, 'glass', 10);
    for (const u of foes(e.team)) { const q = midOf(u), d = q.distanceTo(p); if (d < r + .4 && (d < 1 || los(p, q))) ctxHurt(c, u, sp.dmg * (d < 1.4 ? 1 : lerp(.85, .5, clamp(d / r, 0, 1))), { kb: away(u, d < .8 ? e.pos : p, sp.kb, 4) }); }
  });
};
KIND.risingedge = (c, o, dir) => {
  const { sp, e } = c, f = flatDir(dir);
  glassDo(e, 'grise', .62, 0, { L: sp.range });
  sfx('swish', e.pos, 1.2, .75);
  tinkle(e, 1.3);
  lunge(c, dir, 3);
  after(.08, () => {
    if (e.dead) return;
    streak(e, f, sp.range, 1.57, 1, 1.6);
    for (let i = 1; i < 5; i++) { const x = e.pos.x + f.x * i * 1.3, z = e.pos.z + f.z * i * 1.3, y = groundY(x, z, e.pos.y); if (Math.abs(y - e.pos.y) < 1.5) { sparks(v3(x, y + .1, z), 6, 8, [1, 1, 1], [1, .85, .6]); debris(v3(x, y, z), 2, 5, .08, '#8a8f94'); } }
  });
  strike(c, dir, { delay: .15, size: 1.1, shake: .35, pitch: .9, each: () => ({ kb: v3(f.x * 1.5, sp.lift, f.z * 1.5) }) });
};

// ============================================================ DEFENCES
// panes that hang round a body. face(i, q): where each one is and which way it turns
function hangPanes(e, n, dur, size, place, gone) {
  const im = new THREE.InstancedMesh(paneShape(), looseGlass(), n), t0 = T, eu = new THREE.Euler();
  im.frustumCulled = false;
  return addLive(im, dur, k => {
    const s = T - t0, in_ = easeOut(Math.min(1, s * 5));
    im.visible = !e.dead && !seeFp(e) && !has(e, 'hidden') && !gone();
    if (!im.visible) return;
    const w = e.model.root.position;
    for (let i = 0; i < n; i++) { const q = place(i, s, in_); im.setMatrixAt(i, _m.compose(_a.set(w.x + q[0], w.y + q[1], w.z + q[2]), _q.setFromEuler(eu.set(q[4] || 0, q[3], q[5] || 0, 'YXZ')), _s.setScalar(size * in_))); }
    im.instanceMatrix.needsUpdate = true;
  }, () => im.dispose());
}
CAST_FX.glasspane = c => {
  const { sp, e } = c;
  glassDo(e, 'gstill', .5, 0, {});
  tinkle(e, 1.6, .8);
  after(.12, () => sfx('snapglass', e.pos, .9, .8));
  hangPanes(e, 6, sp.dur + .1, .92, (i, s, k) => { const a = i / 6 * 6.283 + s * .7, r = lerp(2.2, .92, k); return [Math.sin(a) * r, .95 + (i % 2) * .22, Math.cos(a) * r, a, 0, (i % 3 - 1) * .12]; }, () => !(e.shieldU > T && e.shield > 0 && e.shieldSp === sp) && T - e.lastCast > .2);
};
BOOM_FX.glasspane = (c, p) => { const q = v3(p.x, p.y + 1, p.z); splinters(q, 40, 13, { size: 1.4, dur: 1.2 }); sfx('shatter', p, 1, 1.1); sign(q, 'crack', '#e6f6ff', 2, .35, { grow: .4 }); };

// ---- Refraction. The host counts the spells it bends and tells everybody
KIND.refract = c => {
  const { sp, e } = c, D = sp.dur + .25 * (c.rk - 1), st = { u: T + D, v: sp.n, cut: sp.cut };
  e.st.refract = st;
  glassDo(e, 'gstill', .5, 0, {});
  tinkle(e, 1.4, 1.5);
  bubble(midOf(e), 1.5, '#dff4ff', .3);
  hangPanes(e, 3, D, .62, (i, s, k) => i < st.v ? [Math.sin(i * 2.094 + s * 2.6) * 1.05 * k, 1.1 + Math.sin(s * 3 + i) * .12, Math.cos(i * 2.094 + s * 2.6) * 1.05 * k, i * 2.094 + s * 2.6, .15] : [0, -50, 0, 0], () => e.st.refract !== st);
};
const bends = (u, by, sp) => !!by && has(u, 'refract') && !REACH.includes(sp.kind) && sp.cat !== 'ult';
// host only: how much of a hit is left. A volley that lands all at once counts as one spell
function glassBends(u, by, sp) {
  if (!by || u.minion) return 1;
  if (T < (u.prismU || 0) && !REACH.includes(sp.kind) && sp.cat !== 'ult') return 1 - SPELLS.refraction.cut;
  if (!bends(u, by, sp)) return 1;
  bcast('prism', [u.id, by.id]);
  return 1 - SPELLS.refraction.cut;
}
SHAPE.prism = [0, 1];
SHAPE.mirror = [0, 1];
FROM_HOST.add('prism').add('mirror');
EV.prism = d => {
  const u = ents.get(d[0]), by = unit(d[1]);
  if (!u) return;
  u.prismU = T + .12;
  if (has(u, 'refract') && --u.st.refract.v <= 0) delete u.st.refract;
  // white light in, every colour out
  const p = midOf(u), v = by ? p.clone().sub(midOf(by)).setY(0).normalize() : v3(0, 0, 1), side = v3(-v.z, 0, v.x);
  sfx('prism', p, 1.2);
  if (u === me) ui.banner('', 'Refracted', .6, 1);
  ['#ff4a4a', '#ff9d3a', '#ffe84a', '#5aff7a', '#4ac8ff', '#a86aff'].forEach((col, i) => { const w = (i - 2.5) * .2; gleam(p.clone(), v.clone().addScaledVector(side, w).setY(rnd(-.1, .25)).normalize(), 3.6, .05, col, .45); });
  if (!seeFp(u)) splinters(p, 5, 5);
};

// ---- Mirror Stance
KIND.mirrorstance = c => {
  const { sp, e } = c, D = sp.dur + .1 * (c.rk - 1), st = { u: T + D, v: 1, rk: c.rk, pw: c.pw };
  e.st.mirror = st;
  glassDo(e, 'gstill', D + .15, 0, {});
  if (e.model.A) e.model.A.snapT = T;
  sfx('snapglass', e.pos, 1, 1.3);
  hangPanes(e, 1, D, 1.25, (i, s, k) => [Math.sin(e.yaw) * .95 * k, 1.15, Math.cos(e.yaw) * .95 * k, e.yaw], () => e.st.mirror !== st);
};
// host only: true when the blow is turned back
function hostMirror(u, by, sp) {
  if (u.minion || !has(u, 'mirror') || sp.cat === 'ult' || !REACH.includes(sp.kind) || by.pos.distanceTo(u.pos) > SPELLS.mirrorstance.reach || !facing(u, by.pos, -.2)) return false;
  bcast('mirror', [u.id, by.id]);
  return true;
}
EV.mirror = d => {
  const u = ents.get(d[0]), by = unit(d[1]);
  if (!u) return;
  const st = u.st.mirror || { rk: 1, pw: 1 }, q = heartOf(u).addScaledVector(flatDir(gazeOf(u)), .9);
  delete u.st.mirror;
  sfx('parry', q, 1, 1.3);
  sfx('snapglass', q, 1.2);
  flash(q, '#e8f6ff', 90, .3, 12);
  if (!seeFp(u)) splinters(q, 14, 9);
  sparks(q, 20, 14, [1, 1, 1], EL.glass.l);
  if (u === me) { ui.banner('', 'Mirrored', .8, 1); FX.chroma = .4; if (save.shake) FX.shake = Math.max(FX.shake, .3); }
  if (!u.local || u.dead || REPLAY.on || !by || !alive(by)) return;
  const at = midOf(by), dir = at.clone().sub(heartOf(u)).normalize();
  after(.02, () => { if (!u.dead && MS.ph === 'fight') castAt(u, SPELLS.mirrorcut, st.rk, dir, at); });
};

// ============================================================ MOVEMENT
KIND.glassgrapple = (c, o, dir) => {
  const { sp, e } = c, a = heartOf(e), b = a.clone().addScaledVector(dir, sp.range), f = ray(a, b, .08), hit = f < 1;
  b.lerpVectors(a, b, f);
  const L = Math.max(.1, b.distanceTo(a) - .9), D = L / sp.spd, back = .16;
  glassDo(e, 'ghook', hit ? .1 + D : back + .1, 0, { L: L + .9, to: b.clone() });
  sfx('swish', e.pos, 1.1, 1.3);
  tinkle(e, 1.3, 1.2);
  if (!hit) return;
  after(.07, () => {
    if (e.dead) return;
    sfx('glass_i', b, .9);
    splinters(b, 7, 6);
    sparks(b, 14, 10, [1, 1, 1], EL.glass.l);
    if (c.own && !has(e, 'root') && !has(e, 'grab')) { if (e.g) e.pos.y += .1; e.g = false; e.leap = null; e.dash = { u: T + D, v: b.clone().sub(v3(e.pos.x, e.pos.y + 1, e.pos.z)).normalize().multiplyScalar(sp.spd), hit: new Set() }; e.jumps = 0; }
    e.dashFx = { u: T + D, el: 'glass' };
  });
};
KIND.slipglass = (c, o, dir) => {
  const { sp, e } = c, D = sp.time;
  for (const n of ['slow', 'root', 'heavy', 'bleed']) delete e.st[n];
  KIND.dash(c, o, dir);
  delete e.dashFx;   // no smear of light: the pieces show where he is
  e.slipU = T + D;
  if (e.model.A) e.model.A.slipU = T + D;
  tinkle(e, 1.8, 1.1);
  splinters(midOf(e), 12, 5);
  const n = Q ? 60 : 34, im = new THREE.InstancedMesh(looseShard(), looseGlass(), n), L = Array.from({ length: n }, () => [rnd(6.283), rnd(.05, .42), rnd(.1, 1.75), rnd(6), rnd(.7, 1.5), rnd(-1, .25)]), eu = new THREE.Euler();
  im.frustumCulled = false;
  addLive(im, D + .12, k => {
    const s = k * (D + .12), out = Math.sin(clamp(s / (D + .12), 0, 1) * Math.PI), w = e.model.root.position, v = e.vel, l = Math.hypot(v.x, v.z) || 1, fx = v.x / l, fz = v.z / l;
    im.visible = !e.dead && !seeFp(e) && !has(e, 'hidden');
    L.forEach((q, i) => { const a = q[0] + s * 9, r = q[1] * (1 + out * 1.1), b = q[5] * out * 1.5; im.setMatrixAt(i, _m.compose(_a.set(w.x + Math.cos(a) * r + fx * b, w.y + q[2], w.z + Math.sin(a) * r + fz * b), _q.setFromEuler(eu.set(q[3] + s * 14, a, q[3])), _s.setScalar(q[4] * 1.3))); });
    im.instanceMatrix.needsUpdate = true;
  }, () => im.dispose());
  after(D + .04, () => { if (!e.dead) sfx('snapglass', e.pos, .8, 1.1); });
};
// the body is out of sight while he is in pieces. Every machine works that out for itself
function stepGlass(e) {
  const apart = (e.slipU || 0) > T, m = e.model;
  if (apart === !!m.apart || has(e, 'bird')) return;
  m.apart = apart;
  m.root.children[0].visible = !apart;
}

// ============================================================ ULTIMATES
// ---- Cathedral Blade: when each of the four blows lands, in seconds
const SWINGS = [.7, 1.25, 1.8, 2.55];
KIND.cathedral = c => {
  const { sp, e } = c;
  glassDo(e, 'gchurch', sp.dur, 0, { D: sp.dur, L: 8.6 });
  e.st.guard = { u: T + sp.dur, v: sp.cut };
  sfx('choirglass', e.pos, 1.3);
  sfx('tinkle', e.pos, 1.4, .6);
  shock(e.pos, 4, EL.glass.c, .5);
  // the light of the window it came from, on the floor round him
  ['#ff5a5a', '#ffb84a', '#5aff8a', '#5ab8ff', '#b87aff'].forEach((col, i) => { const a = i * 1.257; sign(v3(e.pos.x + Math.cos(a) * 1.5, e.pos.y + .02, e.pos.z + Math.sin(a) * 1.5), 'flower', col, 1.2, 1.4, { flat: 1, spin: .5, hdr: 1.1 }); });
  const HUES = ['#ff5a5a', '#ffb84a', '#5ab8ff', '#b87aff'];
  SWINGS.forEach((at, i) => {
    after(at - .16, () => { if (!heldBack(e)) sfx('swish', e.pos, 1.6, i === 3 ? .7 : .45); });
    after(at - .06, () => {
      if (heldBack(e)) return;
      const d = gazeOf(e), last = i === 3, p = heartOf(e);
      if (!last) { const roll = [.16, -.16, .5][i], s = i % 2 ? 1 : -1; for (const [k, col] of [[1, HUES[i]], [.82, HUES[i + 1]], [.62, '#ffffff']]) sweep(p, d, sp.range * k * 1.04, roll, s, .4, col, .5 * seen(e)); }
      else { gleam(p.clone().addScaledVector(d, 1), d, sp.far, .5 * seen(e), '#fff2c8', .4); for (let q = 0; q < 5; q++) after(q * .03, () => soundRing(p.clone().addScaledVector(d, 2 + q * 2.6), d, 1 + q * .3, HUES[q % 4], .4)); }
      strike(c, d, { delay: .06, range: last ? sp.far : sp.range, line: last ? sp.w : 0, ang: sp.ang, dmg: last ? sp.end : sp.dmg, kb: last ? 20 : sp.kb, up: last ? 6 : 3, size: last ? 2 : 1.4, loud: 1.3, pitch: last ? .5 : .75, shake: last ? .9 : .5, then: any => {
        if (any) sfx('choirhit', e.pos, 1, 1 + i * .12);
        if (last) { const q = p.clone().addScaledVector(d, reachTo(e, d, sp.far)); splinters(q, 30, 12, { size: 1.6, dur: 1.3 }); sfx('shatter', q, 1, .9); shakeAt(q, .6); }
      } });
    });
  });
};
// ---- Every Last Piece. Where each piece hangs comes from the seed of the cast, so everybody sees the same
KIND.lastpiece = (c, o, dir, t, R) => {
  const { sp, e } = c, r = sp.r, P0 = e.pos.clone(), n = sp.n, L = [], im = new THREE.InstancedMesh(looseShard(), looseGlass(), n), home = .2, D = sp.delay + home + .1, eu = new THREE.Euler(), was = [];
  glassDo(e, 'gopen', sp.delay + home, 0, {});
  for (let i = 0; i < n; i++) { const a = i * 2.39996 + R() * .4, d = Math.sqrt((i + .6) / n) * r, x = P0.x + Math.cos(a) * d, z = P0.z + Math.sin(a) * d; L.push({ p: v3(x, P0.y + .5 + R() * 1.9, z), r: R() * 6, w: 1 + R() * 3, k: 2.6 + R() * 2.2, d }); }
  sfx('shatter', P0, 1.2, .8);
  sfx('tinkle', P0, 1.5, .7);
  groundZone(P0, r, 'glass', sp.delay + .1);
  bubble(v3(P0.x, P0.y + 1, P0.z), r, EL.glass.c, .4);
  im.frustumCulled = false;
  im.castShadow = true;
  let sent = false;
  addLive(im, D, k => {
    const s = k * D, h = heartOf(e), back = clamp((s - sp.delay) / home, 0, 1);
    if (s > sp.delay && !sent) { sent = true; sfx('recall', h, 1.4); }
    L.forEach((q, i) => {
      const out = easeOut(Math.min(1, s * 2.6)), f = back * back;
      _a.set(P0.x, P0.y + 1.3, P0.z).lerp(q.p, out);
      _a.y += Math.sin(s * 3 + q.r) * .06;
      _a.lerp(h, f);
      if (back > 0 && back < 1 && i % 2 === 0) P(_a.x, _a.y, _a.z, 0, 0, 0, .16, .09, .01, 9, EL.glass.l2, .9, { hdr: 2.6 });
      const still = s > .5 && back === 0 ? 1 + Math.max(0, s - sp.delay + .3) : 1;   // they shiver just before they go
      im.setMatrixAt(i, _m.compose(_a, _q.setFromEuler(eu.set(q.r + s * q.w, q.r * 2 + s * q.w * still * 2, q.r)), _s.setScalar(q.k * (back === 1 ? .001 : 1 - back * .5))));
    });
    im.instanceMatrix.needsUpdate = true;
  }, () => im.dispose());
  after(sp.delay + home * .55, () => {
    if (e.dead) return;
    const h = heartOf(e);
    for (const u of foes(e.team)) {
      const q = midOf(u);
      if (Math.hypot(u.pos.x - P0.x, u.pos.z - P0.z) > r + .4 || Math.abs(u.pos.y - P0.y) > 4 || !los(h, q)) continue;
      let hits = 0;
      for (const w of L) if (segUnit(w.p, h, u, .5) >= 0) hits++;
      fxImpact(sp, q, 1 + hits * .15, true);
      splinters(q, 8 + hits * 2, 9);
      ctxHurt(c, u, sp.dmg + sp.more * Math.min(sp.most, hits), { kb: away(u, h, -5, 3) });   // the pieces drag them inward
    }
  });
  after(sp.delay + home, () => { if (e.dead) return; startSnap(e, .01); sfx('snapglass', e.pos, 1.3, .8); shock(e.pos, 3, EL.glass.c2, .35); shakeAt(e.pos, .5); flash(heartOf(e), '#e8f6ff', 100, .3, 14); });
};

// ============================================================ RULES OTHER FILES ASK ABOUT
for (const k of ['glasswipe', 'glassthrust', 'glasswhole', 'impale', 'glasscoil', 'shardstorm', 'burstpoint', 'risingedge', 'slipglass', 'cathedral', 'lastpiece']) REACH.push(k);
for (const k of ['glasswipe', 'glassthrust', 'glasswhole', 'impale', 'glasscoil', 'shardstorm', 'burstpoint', 'risingedge', 'refract', 'mirrorstance', 'glassgrapple', 'slipglass', 'cathedral', 'lastpiece']) BLOWS.add(k);
for (const k of ['glassgrapple', 'slipglass']) { MOVERS.add(k); LEGWORK.add(k); }
FIGHTER_KINDS.push('glasswipe', 'glasswhole', 'burstpoint', 'risingedge', 'refract', 'lastpiece');
Object.assign(HIT_LOOK, {
  impale: (p, s) => { sign(p, 'cross', '#dff4ff', .9 * s, .4, { roll: .78, grow: -.5 }); sparks(p, 18 * s, 12, [1, 1, 1], EL.glass.l); },
  risingedge: (p, s) => { sign(p, 'slash', '#ffffff', 1.1 * s, .3, { roll: 1.3, rise: 1.5 }); sparks(p, 16 * s, 13, [1, 1, 1], EL.glass.l); splinters(p, 5, 7, { up: 6 }); },
  whipglass3: (p, s) => { sign(p, 'crack', '#ffffff', .95 * s, .3, { grow: .3 }); sign(p, 'slash', '#cfeaff', 1.2 * s, .25, { roll: -1 }); sparks(p, 26 * s, 16, [1, 1, 1], EL.glass.l); splinters(p, 7, 8); },
  cathedral: (p, s) => { for (const c of ['#ff5a5a', '#ffc84a', '#5ab8ff']) sparks(p, 9 * s, 15, colLin(c)); sign(p, 'star', '#fff2d8', 1 * s, .3, { roll: rnd(3) }); splinters(p, 6, 8); }
});
HIT_LOOK.longsplinter3 = HIT_LOOK.wideshatter3 = HIT_LOOK.mirrorcut = HIT_LOOK.whipglass3;
RINGS.glass = { look: 'glassbit', n: 14, s: 1 };
LOOK.glassbit = () => { const o = new THREE.Mesh(looseShard(), looseGlass()); o.scale.setScalar(1.9); return inGroup([1.1, 2.3, .4], o); };
Object.assign(BOT_USE, {
  impale: (e, t, s, dist) => dist > 4 && dist < s.range * .85, glasscoil: (e, t, s, dist) => dist < s.range * .8, shardstorm: (e, t, s, dist) => dist < s.r * .8, burstpoint: (e, t, s, dist) => dist < s.range * .85, risingedge: (e, t, s, dist) => dist < s.range * .7,
  refract: e => shots.some(q => q.team !== e.team && q.p.distanceTo(e.pos) < 9), mirrorstance: (e, t, s, dist) => dist < 4 && CLOSERS.has(t.school) && Math.random() < .5,
  glassgrapple: (e, t, s, dist, low) => dist > 11 && !low, slipglass: (e, t, s, dist) => dist > 4.5 && dist < 14, cathedral: (e, t, s, dist) => dist < s.range * .7, lastpiece: (e, t, s, dist) => dist < s.r * .6
});
addLayers({
  glass_c: [['n', .1, 'highpass', 3200, 6200, .8, .4], ['o', .18, 'sine', 2300, 2900, 0, .1]],
  glass_i: [['n', .05, 'highpass', 5200, 3000, .8, .9], ['o', .22, 'sine', 3150, 3080, 0, .16], ['o', .3, 'sine', 4300, 4260, 0, .1, .015], ['o', .12, 'triangle', 190, 70, 0, .6], ['n', .16, 'bandpass', 4200, 6400, 3, .35, .03]],
  tinkle: [['o', .2, 'sine', 3400, 3390, 0, .12], ['o', .18, 'sine', 4520, 4510, 0, .1, .04], ['o', .16, 'sine', 2790, 2780, 0, .1, .075], ['o', .2, 'sine', 5230, 5220, 0, .07, .11], ['n', .16, 'highpass', 5200, 7400, 1, .16]],
  snapglass: [['n', .03, 'highpass', 3000, 6000, .8, .8], ['o', .55, 'sine', 1975, 1970, 0, .34], ['o', .5, 'sine', 2963, 2960, 0, .2], ['o', .35, 'sine', 5274, 5270, 0, .1], ['o', .07, 'triangle', 420, 210, 0, .4]],
  prism: [['o', .5, 'sine', 1568, 1568, 0, .2], ['o', .5, 'sine', 1975, 1975, 0, .18, .05], ['o', .5, 'sine', 2349, 2349, 0, .16, .1], ['o', .6, 'sine', 3136, 3136, 0, .14, .15]],
  recall: [['n', .34, 'bandpass', 1200, 7200, 2, .9], ['o', .32, 'sine', 700, 3400, 0, .18]],
  choirglass: [['o', 1.6, 'sine', 392, 392, 0, .24], ['o', 1.6, 'sine', 587, 587, 0, .2, .06], ['o', 1.6, 'triangle', 784, 784, 0, .14, .12], ['o', 1.5, 'sine', 1175, 1175, 0, .1, .18], ['n', 1, 'highpass', 3000, 6800, 1, .12]],
  choirhit: [['o', .8, 'sine', 587, 587, 0, .24], ['o', .8, 'sine', 880, 880, 0, .18], ['o', .7, 'sine', 1760, 1760, 0, .1]]
}, { tinkle: -21, snapglass: -17, prism: -16, recall: -14, choirglass: -13, choirhit: -16 });
