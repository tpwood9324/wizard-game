// ============================================================ ATTACKS THROUGH THE RIFTWALKER'S DOORS
// Flying shots go through on their own: see doorShot in 86_zz6rift.js. This is for everything else a wizard does: beams, breath, blasts, blades,
// things that run along the floor, and spells that land on a spot. Whatever a summon does stays on its own side

// the first door in the way of a straight line. Returns how far it is, where the line meets it, and where it goes on from: { L, at, o, dir }
function doorOnWay(o, dir, range) {
  let best = null;
  for (const D of DOORS) {
    const M = mateOf(D), z = doorLocal(D, o)[2], dn = dir.dot(D.n);
    if (!M || z <= 0 || dn > -.02) continue;
    const L = z / -dn;
    if (L > range + .3 || (best && L > best.L)) continue;
    const at = o.clone().addScaledVector(dir, L), [x, y] = doorLocal(D, at);
    if (!inTear(x, y) || L * ray(o, at) < L - .4) continue;
    best = { L, at, o: doorAt(M, -x, y, .12), dir: turned(D, M, dir), M };
  }
  return best;
}
// what the crosshair is on when it is on a door. The answer is the far target, but as if the room beyond carried straight on behind the door,
// so that a line from anywhere near me to it still ends on the target once the door has turned it
function aimThrough(a, d, near) {
  const G = doorOnWay(a, d, near + .5);
  if (!G) return null;
  const far = 90 - G.L, b = G.o.clone().addScaledVector(G.dir, far);
  let L = far * ray(G.o, b, .02);
  for (const u of foes(me.team)) if (segUnit(G.o, b, u, .12) >= 0) L = Math.min(L, G.o.distanceTo(u.pos));
  return a.clone().addScaledVector(d, G.L + L);
}
// spells that land on a chosen spot, and can be put down on one seen through a door
const THROUGH = new Set(['zone', 'meteor', 'burst', 'blackhole', 'unmake', 'warp', 'rain', 'kraken', 'cuts', 'monster', 'pot', 'hydra', 'grand', 'puppets', 'shush', 'arrowrain', 'touchup', 'manydoors', 'wrongtrain', 'nowhere', 'bigdice', 'roulette', 'royalflush', 'bigone', 'cheese']);

// something that drifts, carried through a door it touches. p is where it is, to is where it is going, v is how
function doorMove(p, to, v, dt) {
  for (const D of DOORS) {
    const M = mateOf(D), a = doorLocal(D, p), b = doorLocal(D, to);
    if (!M || a[2] <= 0 || b[2] > .5 || v.dot(D.n) > -.1 || !inTear(b[0], b[1])) continue;
    p.copy(doorAt(M, -b[0] * .5, b[1] * .5, .6));
    v.copy(turned(D, M, v));
    to.copy(p).addScaledVector(v, dt);
    fxImpact('rift', p.clone(), .8);
    sfx('riftgo', p, 1);
    return true;
  }
  return false;
}

// the caster, as if standing on the far side. Everything but the place comes from the real one, so the damage is theirs
function farSelf(e, G) {
  const s = e.farSelf || (e.farSelf = Object.assign(Object.create(e), { pos: v3(), vel: v3(), g: true }));
  if (!s.model || s.modelOf !== e.model) {
    s.modelOf = e.model;
    s.tipAt = v3();
    s.model = Object.create(e.model, { tip: { value: out => out.copy(s.tipAt) }, root: { value: { visible: true, position: s.pos } } });
  }
  s.tipAt.copy(G.o);
  s.pos.set(G.o.x, G.o.y - 1.35, G.o.z);
  s.vel.set(0, 0, 0);
  s.yaw = Math.atan2(G.dir.x, G.dir.z);
  s.pitch = Math.asin(clamp(G.dir.y, -1, 1));
  return s;
}
const farCast = (c, G, sp) => Object.assign({}, c, { e: farSelf(c.e, G), sp, thru: 1 });
const canThru = c => DOORS.length > 0 && !DRY.on && !c.thru && !c.e.minion;

// ---- beams and rays: one straight line, cut in two
for (const k of ['beam', 'ray']) {
  const cast = KIND[k];
  KIND[k] = (c, o, dir, t, R) => {
    const G = canThru(c) ? doorOnWay(o, dir, c.sp.range) : null;
    if (!G) return cast(c, o, dir, t, R);
    // a beam that already has somebody on this side stops there
    if (k === 'beam' && aimedAt(c.e, o, dir, G.L, c.sp.lockOn || (c.sp.cat === 'pri' ? .982 : .955), false)) return cast(c, o, dir, t, R);
    cast(Object.assign({}, c, { sp: Object.assign({}, c.sp, { range: k === 'beam' ? G.L / .8 : G.L }) }), o, dir, t, R);
    cast(farCast(c, G, Object.assign({}, c.sp, { range: Math.max(1, c.sp.range - G.L) })), G.o, G.dir, t, R);
  };
}
// ---- breath, blasts and blades: wide, so they still do their work on this side, and whatever is left of their reach goes on through
for (const k of ['breath', 'cone', 'gust', 'swing', 'stroke', 'snip', 'punch']) {
  const cast = KIND[k];
  KIND[k] = (c, o, dir, t, R) => {
    const G = canThru(c) ? doorOnWay(o, dir, c.sp.range) : null;
    cast(c, o, dir, t, R);
    if (!G) return;
    const f = farCast(c, G, Object.assign({}, c.sp, { range: Math.max(1.2, c.sp.range - G.L) }));
    if (c.sp.el === 'paint') f.col = c.col;
    cast(f, G.o, G.dir, t, R);
  };
}
// ---- the Tickler's hands belong to one wizard and cannot be in two places, so only the blow goes through
for (const k of ['swat', 'tickle']) {
  const cast = KIND[k];
  KIND[k] = (c, o, dir, t, R) => {
    const G = canThru(c) ? doorOnWay(o, dir, c.sp.range) : null;
    cast(c, o, dir, t, R);
    if (!G) return;
    const f = farCast(c, G, c.sp), reach = Math.max(1.2, c.sp.range - G.L);
    after(.15, () => {
      for (const u of foes(c.e.team)) {
        const q = midOf(u), v = q.clone().sub(G.o), L = v.length();
        if (L > reach + .5 || (L > .8 && v.normalize().dot(G.dir) < .6) || !los(G.o, q)) continue;
        fxImpact('tickle', q, 1);
        ctxHurt(f, u, c.sp.dmg, { kb: away(u, G.o, 4, 2), st: k === 'tickle' ? ['laugh', c.sp.dur || 1.2, 1] : null });
      }
    });
  };
}
// ---- what runs along the floor. A crack goes in and comes out. A wave is far wider than a door, so a part of it is squeezed through
const floorOf = G => { const q = doorAt(G.M, 0, 0, .8), g = groundAt(q.x, q.z, q.y + .8, .1); return g > -5 ? v3(q.x, g, q.z) : null; };
const flatOf = G => flatDir(Math.hypot(G.dir.x, G.dir.z) > .3 ? G.dir : G.M.u);
{
  const cast = KIND.fissure;
  KIND.fissure = (c, o, dir, t, R) => {
    const f = flatDir(dir), a = v3(c.e.pos.x, c.e.pos.y + .9, c.e.pos.z), G = canThru(c) ? doorOnWay(a, f, c.sp.len) : null, p = G && floorOf(G);
    if (!p) return cast(c, o, dir, t, R);
    cast(Object.assign({}, c, { sp: Object.assign({}, c.sp, { len: Math.max(1.1, G.L) }) }), o, dir, t, R);
    after(G.L / 1.1 * .032, () => {
      const d = flatOf(G), far = farCast(c, G, Object.assign({}, c.sp, { len: Math.max(2.2, c.sp.len - G.L) }));
      far.e = Object.assign(Object.create(far.e), { pos: p.clone().addScaledVector(d, -1.2) });
      cast(far, G.o, d, t, R);
    });
  };
}
{
  const cast = KIND.wave;
  KIND.wave = (c, o, dir, t, R) => {
    cast(c, o, dir, t, R);
    if (!canThru(c)) return;
    const f = flatDir(dir), s = v3(f.z, 0, -f.x), used = new Set();
    for (const x of [0, -.2, .2, -.4, .4]) {
      const G = doorOnWay(v3(c.e.pos.x + s.x * x * c.sp.w, c.e.pos.y + .9, c.e.pos.z + s.z * x * c.sp.w), f, c.sp.len), p = G && floorOf(G);
      if (!p || used.has(G.M)) continue;
      used.add(G.M);
      after(G.L / c.sp.speed, () => {
        const d = flatOf(G), far = farCast(c, G, Object.assign({}, c.sp, { w: Math.min(3.4, c.sp.w), h: Math.min(3, c.sp.h), len: Math.max(6, c.sp.len - G.L), cat: 'off' }));
        far.e = Object.assign(Object.create(far.e), { pos: p.clone() });
        sfx('riftgo', p, 1.2);
        cast(far, G.o, d, t, R);
      });
    }
  };
}
// ---- a line of falling bombs: those past the door land on the far side
{
  const cast = KIND.carpet;
  KIND.carpet = (c, o, dir, t, R) => {
    const f = flatDir(dir), { n, gap } = c.sp, G = canThru(c) ? doorOnWay(v3(c.e.pos.x, c.e.pos.y + .9, c.e.pos.z), f, 3.4 + n * gap) : null, p = G && floorOf(G);
    if (!p) return cast(c, o, dir, t, R);
    const near = clamp(Math.ceil((G.L - 3.4) / gap), 0, n);
    if (near) cast(Object.assign({}, c, { sp: Object.assign({}, c.sp, { n: near }) }), o, dir, t, R);
    if (near < n) after(near * .11, () => {
      const d = flatOf(G), far = farCast(c, G, Object.assign({}, c.sp, { n: n - near }));
      far.e = Object.assign(Object.create(far.e), { pos: p.clone().addScaledVector(d, -2.4) });
      cast(far, G.o, d, t, R);
    });
  };
}
// ---- a line of speakers: the rest of the line comes up on the far side
{
  const cast = KIND.bassline;
  KIND.bassline = (c, o, dir, t, R) => {
    const f = flatDir(dir), { n, gap, beat } = c.sp, G = canThru(c) ? doorOnWay(v3(c.e.pos.x, c.e.pos.y + .9, c.e.pos.z), f, 3 + (n - 1) * gap) : null, p = G && floorOf(G);
    if (!p) return cast(c, o, dir, t, R);
    const near = clamp(Math.ceil((G.L - 3) / gap), 0, n);
    if (near) cast(Object.assign({}, c, { sp: Object.assign({}, c.sp, { n: near }) }), o, dir, t, R);
    if (near < n) after(near * beat, () => {
      const d = flatOf(G), far = farCast(c, G, Object.assign({}, c.sp, { n: n - near }));
      far.e = Object.assign(Object.create(far.e), { pos: p.clone().addScaledVector(d, -2) });
      cast(far, G.o, d, t, R);
    });
  };
}
