// ============================================================ THE RUNEFIST: two gauntlets, a combo, and a habit of hitting people into the air
const runeShards = (p, n, s) => burst(p, n, { spd: [2, 7 * s], life: [.3, .7], s0: .1 * s, s1: .02, tile: 9, c: EL.fist.l, c2: EL.fist.l2, hdr: 3, drag: 3, spin: 8 });
TRAIL.fist = (x, y, z, v, big) => { P(x, y, z, rnd(-.6, .6), rnd(-.4, .6), rnd(-.6, .6), rnd(.25, .5), .12 * big, .02, 9, EL.fist.l, .9, { hdr: 2.4, spin: 5 }); if (Math.random() < .3) P(x, y, z, rnd(-1, 1), rnd(0, 1.5), rnd(-1, 1), .6, .05 * big, .03, 10, [.5, .38, .24], 1, { add: 0, grav: 9, spin: 8 }); };
IMPACT.fist = (p, s) => {
  burst(p, 18 * s, { spd: [6, 17 * s], life: [.1, .28], s0: .06, s1: .01, tile: 1, c: EL.fist.l2, c2: EL.fist.l, hdr: 5, str: .16, drag: 3 });
  burst(p, 1, { spd: [0, 0], life: [.13, .17], s0: .5 * s, s1: 1.5 * s, tile: 9, c: EL.fist.l2, hdr: 3 });
  runeShards(p, 5 * s, s);
};
DECALS.fist = (g, blot, cracks) => { blot('#1d120a', 26, 58, 26); cracks('#0a0604', 13, 7); cracks('#ffb84a', 7, 2.5); };
// the puff of air in front of a knuckle
function punchWind(p, d, r, col = EL.fist.c) {
  soundRing(p, d, r, col, .24);
  for (let i = 0; i < 7; i++) { const s = rnd(9, 18), j = v3(rnd(-.3, .3), rnd(-.3, .3), rnd(-.3, .3)).add(d); P(p.x - d.x * .5 + rnd(-.18, .18), p.y - d.y * .5 + rnd(-.18, .18), p.z - d.z * .5 + rnd(-.18, .18), j.x * s, j.y * s, j.z * s, rnd(.08, .16), .05, .01, 15, EL.fist.l2, .9, { hdr: 2.6, str: .06 }); }
}
// hitting somebody who is already in the air keeps them there, and you too, a little less each time
function keepUp(c, u, dir) {
  const e = c.e, k = Math.max(0, 5.6 - .55 * (e.jug = (e.jug || 0) + 1));
  if (c.own && !e.g && e.vel.y < k) e.vel.y = k;
  return v3(dir.x * 1.6, k + .4, dir.z * 1.6);
}
// left, right, hook
function nextPunch(e) { const n = T - (e.jabT || -9) < .95 ? ((e.jabN ?? 2) + 1) % 3 : 0; e.jabN = n; e.jabT = T; return n; }

// ---- the lock, for the Runefist and the Dragoon. It only helps to stay on somebody: the player has to put the crosshair on them first,
// the view then turns after them slowly enough to be outrun, and every blow still goes where the crosshair points
const LOCK = { u: null, wait: 0 };
// find, keep: how many metres the crosshair may pass from their middle to start it, and to keep it
// pull, most: how briskly the view follows, and the most it ever turns in a second (radians)
// The Dragoon fights from further off, where the same miss is a much smaller turn, so his is firmer
const LOCK_HOLD = {
  fist: { find: .9, keep: 1.5, pull: 3, most: .8 },
  drake: { find: 1.5, keep: 2, pull: 5, most: 1.2 },
};
const LOCK_EASY = .4;   // the crosshair is on them, so there is nothing to correct
function lockSpell() {
  if (!me || me.dead || me.poise || me.rig || MS.ph !== 'fight') return null;
  if (has(me, 'blind') || has(me, 'stun') || has(me, 'freeze') || has(me, 'rig')) return null;
  for (const k in SLOTS) {
    const sp = SPELLS[me.build.slots[k]];
    if (sp && sp.closeLock && stillHeld(k)) return sp;
  }
  return null;
}
// how far from the middle of somebody the crosshair passes, in metres
function aimMiss(u) {
  const v = midOf(u).sub(camera.position), d = camDir(), along = v.dot(d);
  return along < 0 ? 99 : v.addScaledVector(d, -along).length();
}
function canLock(u, reach) {
  if (!alive(u) || u.team === me.team || has(u, 'hidden')) return false;
  const from = v3(me.pos.x, me.pos.y + 1.2, me.pos.z), q = midOf(u);
  return q.distanceTo(from) < reach && exposed(from, u, q);
}
function findLock(sp) {
  let best = null, least = LOCK_HOLD[sp.el].find;
  for (const u of foes(me.team)) {
    const miss = aimMiss(u);
    if (miss < least && canLock(u, sp.closeLock)) { least = miss; best = u; }
  }
  return best;
}
function stepLock(dt) {
  const sp = lockSpell();
  if (!sp) { LOCK.u = null; return; }
  const hold = LOCK_HOLD[sp.el];
  if (LOCK.u && (aimMiss(LOCK.u) > hold.keep || !canLock(LOCK.u, sp.closeLock + 1))) { LOCK.u = null; LOCK.wait = T + .25; }
  if (!LOCK.u && T > LOCK.wait) LOCK.u = findLock(sp);
  if (!LOCK.u || aimMiss(LOCK.u) < LOCK_EASY) return;
  const q = midOf(LOCK.u), x = q.x - me.pos.x, z = q.z - me.pos.z, L = Math.hypot(x, z);
  const side = fpOn(me) ? 0 : innerWidth / innerHeight < .8 ? .5 : 1;   // the camera looks over the right shoulder, so it has to turn a little further
  if (L < .7 + side * 1.1) return;   // too close for a turn to help
  const yaw = Math.atan2(x, z) + Math.asin(side / L);
  const pitch = clamp(Math.atan2(q.y - me.pos.y - 1.75, Math.max(L, 2.2)), -.6, .9);
  const k = 1 - Math.exp(-hold.pull * dt), most = hold.most * dt;
  CAM.yaw += clamp(angDiff(CAM.yaw, yaw) * k, -most, most);
  CAM.pitch += clamp((pitch - CAM.pitch) * k, -most, most);
}
ON_CLEAR.push(() => { LOCK.u = null; });

KIND.jab = (c, o, dir) => {
  const { sp, e } = c, n = nextPunch(e), hook = n === 2, fp = seen(e);
  setAct(e, 'jab', hook ? .42 : .3, n);
  sfx('swish', e.pos, hook ? .9 : .6, hook ? .85 : 1.15 + n * .1);
  lunge(c, dir, hook ? 5.5 : 3.2);
  after(.07, () => { if (e.dead) return; punchWind(fistAt(e, dir, 1.5), dir, (hook ? 1.1 : .7) * fp); if (hook) sweep(fistAt(e, dir, .5), dir, sp.range * .62, .1, 1, .2, EL.fist.c, fp); });
  strike(c, dir, { delay: .08, dmg: sp.dmg * (hook ? 1.5 : 1), kb: hook ? 7 : sp.kb, up: hook ? 2.2 : .4, size: hook ? 1.1 : .75, pitch: hook ? .8 : 1 + n * .12, shake: hook ? .4 : .16, each: u => isUp(u) ? { kb: keepUp(c, u, dir) } : null });
};
KIND.hammerfist = (c, o, dir) => {
  const { sp, e } = c;
  setAct(e, 'hammer', .62);
  sfx('swish', e.pos, 1, .6);
  lunge(c, dir, 3);
  after(.21, () => {
    if (e.dead) return;
    const f = flatDir(dir), x = e.pos.x + f.x * 1.7, z = e.pos.z + f.z * 1.7, p = v3(x, groundY(x, z, e.pos.y), z);
    if (Math.abs(p.y - e.pos.y) < 1.6) { shock(p, sp.r * 1.1, EL.fist.c, .35); decal(p, sp.r * .55, 'fist', 8); debris(p, 6, 5, .13, '#8a7458'); shakeAt(p, .25); sfx('land', p, .9, .7); }
    inRadius(c, p, sp.r, u => { if (!inReach(e, u, dir, sp.range, .1)) { fxImpact('fist', midOf(u), .6); ctxHurt(c, u, sp.dmg * .55, { kb: away(u, p, 4, 3) }); } }, 1.8);
  });
  strike(c, dir, { delay: .2, kb: sp.kb, up: 2.5, size: 1.2, pitch: .65, loud: 1.1, shake: .5, each: u => isUp(u) ? { kb: keepUp(c, u, dir) } : null });
};
KIND.ghosthand = (c, o, dir) => {
  const { sp, e } = c, n = nextPunch(e) % 2, side = v3(-dir.z, 0, dir.x).normalize().multiplyScalar(n ? .24 : -.24), a = fistAt(e, dir, .7).add(side), g = ghostFist(.3), L = sp.range * reachOf(e) - .6, end = a.clone().addScaledVector(dir, L), k1 = ray(a, end, .12);
  setAct(e, 'jab', .32, n);
  sfx('swish', e.pos, .7, 1.4);
  end.lerpVectors(a, end, k1);
  addLive(g, .26, k => {
    const q = k < .55 ? easeOut(k / .55) : 1 - (k - .55) / .45 * .5;
    g.position.lerpVectors(a, end, q);
    g.lookAt(_a.copy(g.position).add(dir));
    g.scale.setScalar((.3 + q * .22) * (k > .75 ? (1 - k) * 4 : 1) + .001);
  });
  after(.09, () => punchWind(end, dir, .8));
  strike(c, dir, { delay: .1, line: .5, kb: sp.kb, size: .75, pitch: 1.25, shake: .14, each: u => isUp(u) ? { kb: keepUp(c, u, dir) } : null });
};
KIND.uppercut = (c, o, dir) => {
  const { sp, e } = c, f = flatDir(dir);
  setAct(e, 'upper', .75);
  sfx('swish', e.pos, 1.1, .7);
  if (c.own) { if (e.dash) e.dash = null; e.vel.set(f.x * 5.5, Math.max(e.vel.y, 3), f.z * 5.5); }
  after(.1, () => {
    if (e.dead) return;
    const p = v3(e.pos.x, e.pos.y, e.pos.z);
    if (c.own) { e.vel.y = Math.max(e.vel.y, sp.lift - .6); e.g = false; e.gT = -9; e.jumps = 0; e.leap = null; }
    shock(p, 2.6, EL.fist.c, .35);
    decal(p, 1.4, 'fist', 7);
    debris(p, 8, 7, .14, '#8a7458');
    for (let i = 0; i < 3; i++) after(i * .05, () => soundRing(v3(p.x + f.x * .9, p.y + .8 + i * .9, p.z + f.z * .9), UPV0, 1.2 - i * .2, EL.fist.c, .3));
    burst(v3(p.x + f.x, p.y + .4, p.z + f.z), 26, { spd: [1, 3], up: 15, life: [.15, .4], s0: .06, s1: .01, tile: 1, c: EL.fist.l2, c2: EL.fist.l, hdr: 4, str: .14 });
  });
  strike(c, dir, { delay: .11, size: 1.4, loud: 1.2, pitch: .75, shake: .6, each: u => ({ kb: v3(f.x * 5, sp.lift, f.z * 5) }) });
};
KIND.spike = (c, o, dir) => {
  const { sp, e } = c, done = new Set();
  setAct(e, 'spike', .62);
  sfx('swish', e.pos, 1.1, .55);
  if (c.own && !e.g) e.vel.y = Math.max(e.vel.y, 2);
  strike(c, dir, { delay: .19, size: 1.6, loud: 1.3, pitch: .55, shake: .7, each: u => {
    const up = isUp(u);
    done.add(u);
    if (up) {
      // where they come down, everyone feels it
      const x = u.pos.x, z = u.pos.z, g = groundY(x, z, u.pos.y), far = Math.max(0, u.pos.y - g), p = v3(x, g, z);
      if (far < 30) after(Math.min(.5, far / 30 + .04), () => {
        shock(p, sp.r * 1.2, EL.fist.c, .5); shock(p, sp.r * .7, EL.fist.c2, .35);
        fxImpact('fist', v3(p.x, p.y + .5, p.z), 1.8, true);
        decal(p, sp.r * .75, 'fist', 11);
        debris(p, 18, 8, .22, '#8a7458');
        sfx('boom', p, .9, 1.2);
        inRadius(c, p, sp.r, w => { if (!done.has(w)) { done.add(w); ctxHurt(c, w, sp.dmg * .7, { kb: away(w, p, 7, 5) }); } });
      });
    }
    return { k: up ? 1.5 : 1, kb: up ? v3() : away(u, e.pos, 4, 1) };
  } });
  after(.2, () => { if (c.own && !e.dead && !e.g) e.vel.y = Math.min(e.vel.y, -13); if (!e.dead) sweep(fistAt(e, dir, .6), dir, 2.6, Math.PI / 2, 1, .26, EL.fist.c, 1.3 * seen(e)); });
};
KIND.gutpunch = (c, o, dir) => {
  const { e } = c;
  setAct(e, 'gut', .5);
  sfx('swish', e.pos, 1, .8);
  lunge(c, dir, 7);
  after(.11, () => { if (!e.dead) for (let i = 0; i < 3; i++) after(i * .035, () => punchWind(fistAt(e, dir, 1.3 + i * .7).setY(e.pos.y + 1), dir, .6 + i * .35)); });
  strike(c, dir, { delay: .12, kb: 3, size: 1.5, loud: 1.3, pitch: .5, shake: .6 });
};
KIND.fiststorm = (c, o, dir) => {
  const { sp, e } = c;
  setAct(e, 'storm', sp.dur + .1);
  for (let i = 0; i < sp.n; i++) after(.06 + i / sp.n * sp.dur, () => {
    if (e.dead || has(e, 'stun') || has(e, 'freeze')) return;
    // the storm follows where they look, and where they walk
    const d = e === me ? camDir() : v3(Math.sin(e.yaw) * Math.cos(e.pitch), Math.sin(e.pitch), Math.cos(e.yaw) * Math.cos(e.pitch)), s = v3(-d.z, 0, d.x).multiplyScalar(rnd(-.55, .55)), a = fistAt(e, d, .8).add(s), g = ghostFist(.2);
    a.y += rnd(-.45, .4);
    sfx('swish', e.pos, .45, rnd(1.2, 1.7));
    addLive(g, .16, k => { g.position.copy(a).addScaledVector(d, k * sp.range * .75); g.lookAt(_a.copy(g.position).add(d)); g.scale.setScalar((.18 + k * .16) * seen(e)); });
    punchWind(a.clone().addScaledVector(d, 1.4), d, .5);
    strike(c, d, { delay: .03, size: .6, loud: .6, pitch: rnd(1, 1.5), shake: .15, each: u => ({ kb: isUp(u) ? keepUp(c, u, d) : v3() }) });
  });
};
KIND.groundpound = c => {
  const { sp, e } = c;
  setAct(e, 'pound', .85);
  sfx('swish', e.pos, 1.1, .5);
  if (c.own && !e.g) e.vel.y = Math.min(e.vel.y, -16);
  after(.24, () => {
    if (e.dead) return;
    const p = v3(e.pos.x, groundY(e.pos.x, e.pos.z, e.pos.y), e.pos.z), r = sp.r * (1 + .06 * (c.rk - 1)), full = c.pw > 1.3;
    shock(p, r * 1.15, EL.fist.c, .55); shock(p, r * .65, EL.fist.c2, .4);
    fxImpact('fist', v3(p.x, p.y + .4, p.z), full ? 2.4 : 1.8, true);
    decal(p, r * .8, 'fist', 13);
    debris(p, full ? 30 : 18, 9, .24, '#8a7458');
    runeCircle(p, EL.fist.c, r * .8, .8);
    sfx('boom', p, 1.1, 1.1); sfx('fist_i', p, 1.3, .6);
    shakeAt(p, full ? .9 : .6);
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + rnd(.2), q = r * rnd(.35, .9); spike(v3(p.x + Math.cos(a) * q, p.y, p.z + Math.sin(a) * q), rnd(.5, 1.3), 'earth', q / r * .14, .9, a); }
    inRadius(c, p, r, u => ctxHurt(c, u, sp.dmg, { kb: v3(away(u, p, 3, 0).x, sp.launch, away(u, p, 3, 0).z) }));
  });
};
KIND.ironguard = c => {
  const { sp, e } = c, D = sp.dur + .1 * (c.rk - 1);
  setAct(e, 'guard', D);
  e.st.guard = { u: T + D, v: sp.cut };
  sfx('clang', e.pos, .7, 1.3);
  const q = v3(e.pos.x, e.pos.y + 1.2, e.pos.z);
  flash(q, EL.fist.c, 40, .3, 8);
  zones.push({ custom: true, u: T + D, step(dt) {
    if (e.dead || !has(e, 'guard')) return false;
    const f = v3(Math.sin(e.yaw), 0, Math.cos(e.yaw)), a = rnd(-1.1, 1.1), k = seen(e);
    if (Math.random() < dt * 60) { const x = e.pos.x + Math.sin(e.yaw + a) * .95, z = e.pos.z + Math.cos(e.yaw + a) * .95; P(x, e.pos.y + rnd(.4, 1.9), z, f.x * .4, .5, f.z * .4, .35, .16 * k, .04, 9, EL.fist.l, .9, { hdr: 2.2, spin: 3 }); }
    return T < this.u;
  } });
};
KIND.secondwind = c => {
  const { sp, e } = c;
  setAct(e, 'breathe', .8);
  healFx(e);
  runeCircle(v3(e.pos.x, groundY(e.pos.x, e.pos.z, e.pos.y), e.pos.z), EL.fist.c, 1.6, .9);
  for (let i = 0; i < 24; i++) { const a = rnd(6.28), r = rnd(1, 2), l = .45; P(e.pos.x + Math.cos(a) * r, e.pos.y + rnd(.4, 1.8), e.pos.z + Math.sin(a) * r, -Math.cos(a) * r / l, 0, -Math.sin(a) * r / l, l, .1, .03, 14, i % 2 ? EL.fist.l : [.5, 1, .6], 1, { hdr: 2.4 }); }
  if (c.own) giveHeal(e, e, sp.heal * c.pw);
};
CAST_FX.runedash = c => setAct(c.e, 'dash', c.sp.time + .15);
KIND.flyingknee = (c, o, dir) => {
  const { sp, e } = c, t = aimedAt(e, o, dir, sp.range, .82);
  setAct(e, 'knee', .7);
  sfx('dodge', e.pos, 1.2);
  shock(e.pos, 2, EL.fist.c, .35);
  const from = v3(e.pos.x, e.pos.y + .9, e.pos.z), to = t ? midOf(t) : from.clone().addScaledVector(dir, sp.range * .55), L = Math.max(.5, from.distanceTo(to) - .9), D = Math.min(.5, L / 32), d = to.clone().sub(from).normalize();
  e.dashFx = { u: T + D, el: 'fist' };
  if (c.own) { e.g = false; e.gT = -9; e.jumps = 0; e.leap = null; e.dash = { u: T + D, v: d.clone().multiplyScalar(32), hit: new Set() }; }
  after(D, () => {
    if (e.dead) return;
    if (c.own) e.vel.set(d.x * 3, 5, d.z * 3);
    const near = [...foes(e.team)].filter(u => midOf(u).distanceTo(v3(e.pos.x, e.pos.y + 1, e.pos.z)) < 2.7);
    if (!near.length) return;
    sfx('fist_i', e.pos, 1.3, .7);
    if (e === me && save.shake) FX.shake = Math.max(FX.shake, .5);
    for (const u of near) { fxImpact('fist', midOf(u), 1.5, true); if (c.own) ctxHurt(c, u, sp.dmg, { kb: isUp(u) ? v3(d.x * 3, 7, d.z * 3) : away(u, e.pos, sp.kb, 4) }); }
  });
};
KIND.hundredfists = (c, o, dir) => {
  const { sp, e } = c, t = aimedAt(e, o, dir, sp.range, .6), D = sp.dur;
  setAct(e, 'storm', D);
  e.st.guard = { u: T + D + .2, v: .5 };
  sfx('runefull', e.pos, 1.3, .7);
  FX.chroma = Math.max(FX.chroma, .5 * clamp(1 - camera.position.distanceTo(e.pos) / 14, 0, 1));
  if (c.own && t) { const f = flatDir(v3(t.pos.x - e.pos.x, 0, t.pos.z - e.pos.z)), L = Math.hypot(t.pos.x - e.pos.x, t.pos.z - e.pos.z) - 1.5; if (L > .3) { e.g = false; e.dash = { u: T + L / 40, v: v3(f.x * 40, (t.pos.y - e.pos.y) / Math.max(.02, L / 40), f.z * 40), hit: new Set() }; } }
  const look = () => t && alive(t) ? midOf(t).sub(v3(e.pos.x, e.pos.y + 1.2, e.pos.z)).normalize() : e === me ? camDir() : v3(Math.sin(e.yaw), 0, Math.cos(e.yaw));
  for (let i = 0; i < sp.n; i++) after(.14 + i / sp.n * (D - .3), () => {
    if (e.dead) return;
    const d = look(), s = v3(-d.z, 0, d.x).multiplyScalar(rnd(-1, 1)), a = fistAt(e, d, .3).add(s), g = ghostFist(.3);
    a.y += rnd(-.5, .7);
    if (c.own && !e.dash) {
      // stay on them, wherever they were going
      const gap = t && alive(t) ? Math.hypot(t.pos.x - e.pos.x, t.pos.z - e.pos.z) - 1.5 : 0, f = flatDir(d), k = clamp(gap * 12, 0, 20);
      e.vel.x = f.x * k;
      e.vel.z = f.z * k;
      if (!e.g) e.vel.y = Math.max(e.vel.y, .6);
    }
    sfx('swish', e.pos, .5, rnd(1.1, 1.7));
    addLive(g, .15, k => { g.position.copy(a).addScaledVector(d, k * 2.2); g.lookAt(_a.copy(g.position).add(d)); g.scale.setScalar(.2 + k * .3); });
    punchWind(a.clone().addScaledVector(d, 1.5), d, .9);
    strike(c, d, { delay: .02, range: 3.9, ang: .9, kb: 0, up: 0, size: .8, loud: .7, pitch: 1 + i * .035, shake: .25, st: ['stun', .36], each: () => ({ kb: v3() }) });
  });
  after(D, () => {
    if (e.dead) return;
    const d = look(), f = flatDir(d), a = fistAt(e, d, .2), g = ghostFist(.6);
    setAct(e, 'titan', .6);
    sfx('swish', e.pos, 1.4, .45);
    addLive(g, .34, k => { g.position.copy(a).addScaledVector(d, easeOut(k * 1.5) * 4); g.lookAt(_a.copy(g.position).add(d)); g.scale.setScalar((.5 + k * .7) * (k > .7 ? (1 - k) * 3.3 : 1) + .001); });
    for (let i = 0; i < 5; i++) after(.08 + i * .03, () => soundRing(a.clone().addScaledVector(d, 1.5 + i * 1.3), d, 1.4 + i * .5, i % 2 ? EL.fist.c2 : EL.fist.c, .45));
    strike(c, d, { delay: .1, range: 4.6, ang: 1, dmg: sp.finish, size: 2.4, loud: 1.6, pitch: .45, shake: 1, st: ['slow', 1, .7], each: () => ({ kb: v3(f.x * 32, 9, f.z * 32) }), then: any => { if (any) { sfx('boom', e.pos, 1.2); shakeAt(e.pos, .8); wave(fistAt(e, d, 2), 1.4, .5); } } });
  });
};
CAST_FX.titanfist = (c, o) => { setAct(c.e, 'titan', .75); o.y += .75; sfx('boom', o, 1); shock(c.e.pos, 4, EL.fist.c, .5); debris(c.e.pos, 14, 7, .2, '#8a7458'); };
SHOT_END.titanfist = s => { fxImpact('fist', s.p.clone(), 3, true); debris(s.p, 34, 11, .34, '#b89a74'); sfx('boom', s.p, 1.4); shakeAt(s.p, .9, 40); burst(s.p, 20, { spd: [2, 8], life: [.6, 1.3], s0: 1, s1: 2.8, tile: 2, c: [.5, .4, .28], a: .5, add: 0, drag: 2.5 }); };

// sparks from full gauntlets
function stepFist(e, dt) {
  const n = comboOf(e);
  if (!n || has(e, 'hidden') || Math.random() > dt * n * 7) return;
  const q = e.model.arms[Math.random() < .5 ? 0 : 1].H.getWorldPosition(v3());
  if (seeFp(e)) return;
  P(q.x + rnd(-.08, .08), q.y + rnd(-.08, .08), q.z + rnd(-.08, .08), rnd(-.3, .3), rnd(.4, 1.3), rnd(-.3, .3), .4, .07 + n * .015, .02, n >= COMBO_MAX ? 3 : 14, EL.fist.l, 1, { hdr: 2.6 });
}
HELD.fist = m => noStaff(m);
RINGS.fist = { flow: [.03, '#ff9a14', '#fff2c0', .012, 0], look: 'runestone', n: 9, s: 1 };
LOOK.runestone = () => { const a = new THREE.Mesh(lkGeo('rfistRs', () => new RoundedBoxGeometry(.2, .28, .09, 2, .03)), fistStone()), b = new THREE.Mesh(lkGeo('rfistRt', () => fuse([new THREE.BoxGeometry(.022, .18, .1), new THREE.BoxGeometry(.022, .1, .1).rotateZ(.7).translate(.035, .035, 0), new THREE.BoxGeometry(.022, .1, .1).rotateZ(.7).translate(-.03, -.03, 0)])), lkMat('rfistG', () => gm(EL.fist.c, 5))); return inGroup([0, 1.4, 0], a, b); };

Object.assign(BOT_USE, {
  uppercut: (e, t, s, dist) => dist < s.range, spike: (e, t, s, dist) => dist < s.range && (isUp(t) || comboOf(e) >= 3), gutpunch: (e, t, s, dist) => dist < s.range, fiststorm: (e, t, s, dist) => dist < s.range && comboOf(e) >= 2,
  groundpound: (e, t, s, dist) => dist < s.r * .75 && comboOf(e) >= 2, ironguard: (e, t, s, dist, low) => shots.some(q => q.team !== e.team && q.p.distanceTo(e.pos) < 8) || (low && dist < 5), secondwind: (e, t, s, dist, low) => low && comboOf(e) >= 2,
  flyingknee: (e, t, s, dist) => dist > 4.5 && dist < s.range, hundredfists: (e, t, s, dist) => dist < s.range * .8
});
addLayers({
  fist_c: [['n', .09, 'bandpass', 900, 2600, 1.4, .6]],
  fist_i: [['n', .05, 'lowpass', 3000, 700, .8, 1], ['o', .16, 'sine', 180, 46, 0, 1], ['n', .12, 'lowpass', 900, 160, 1, .8, .01], ['o', .2, 'triangle', 620, 590, 0, .08, .01]],
  swish: [['n', .15, 'bandpass', 600, 2400, 1.6, .8], ['n', .1, 'bandpass', 2600, 900, 1.2, .3, .05]],
  runefull: [['o', .5, 'triangle', 392, 392, 0, .3], ['o', .5, 'triangle', 587, 587, 0, .26, .07], ['o', .6, 'sine', 784, 784, 0, .26, .14], ['n', .3, 'bandpass', 1200, 4200, 3, .3]]
}, { swish: -21, runefull: -16 });
