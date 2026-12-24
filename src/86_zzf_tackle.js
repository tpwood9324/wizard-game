// ============================================================ THE ANGLER'S FOLLOW-THROUGH: what happens after the hook, the net or the fish has landed
// ---- the pike: about three metres, a third of it mouth. Nose along +z
const pikeSkin = (t, up, side) => up < -.55 ? mixCol('#b8a460', '#8f8a48', t) : Math.sin(t * 40 + side * 4) * Math.sin(t * 17 - side * 3) > .5 ? '#c4d64a' : mixCol('#54802c', '#1c4022', up * .7 + .3);
const pikeBody = () => lkGeo('agPkB', () => mergeGeometries([
  fishLoft([[.05, .33, .34, 0], [-.3, .37, .42, 0], [-1, .34, .4, 0], [-1.7, .19, .25, 0], [-2.2, .07, .12, 0]], pikeSkin, { n: 26, m: 20 }),
  tailFin(-2.12, .55, .6, '#c8642a', '#ff9a4a', .05, 2.3),
  finGeo([[0, .32, -1.2], [0, .28, -1.5], [0, .22, -1.8]], [[0, .74, -1.5], [0, .72, -1.85], [0, .46, -2.1]], '#c8642a', '#ff9a4a', .05, 2.3),
  ...[-1, 1].map(s => finGeo([[s * .3, -.16, -.2], [s * .32, -.2, -.4]], [[s * .78, -.4, -.5], [s * .6, -.42, -.76]], '#c8642a', '#ff9a4a', .05, 2.3))
]));
const pikeJaw = up => lkGeo('agPkJ' + up, () => {
  const edge = a => [Math.sin(a * 1.35) * .3, Math.cos(a * 1.35) * 1.12];
  return mergeGeometries([
    fishLoft(up ? [[1.25, .1, .06, 0], [1, .2, .1, 0], [.5, .26, .2, 0], [-.02, .34, .34, 0]] : [[1.32, .1, .05, 0], [1.05, .2, .09, 0], [.5, .27, .18, 0], [-.02, .34, .34, 0]], (t, u, s) => up ? pikeSkin(t * .5, .4, s) : mixCol('#8f9a48', '#5c7a30', t), { half: up ? 1 : -1, stiff: 1, n: 14, m: 14 }),
    dyed(new THREE.SphereGeometry(1, 14, 8).scale(.24, .04, .85).translate(0, up ? .02 : -.02, .35), '#b8283a'),
    ...toothRow(11, edge, up ? .02 : -.02, !up, up ? .2 : .26),
    ...(up ? eyesOn(.22, .2, .36, .07, '#ffd84a') : [])
  ]);
});
function makePike() {
  const g = new THREE.Group(), m = fishMat('pike', { sway: .16, beat: 20, em: '#141f08', ei: .4 }), U = new THREE.Mesh(pikeJaw(true), m), D = new THREE.Mesh(pikeJaw(false), m);
  g.add(new THREE.Mesh(pikeBody(), m), U, D);
  g.children.forEach(o => { o.castShadow = true; });
  return { g, open(k) { U.rotation.x = -.7 * k; D.rotation.x = .75 * k; } };
}

// ---- Hook and Sinker: each hook rings a little higher, and the third is bait. Runs on every machine
function addBarb(u, by, sp) {
  if (!by || !body(by) || !alive(u)) return;
  const n = barbsOf(u) + 1;
  if (n < BARBS) {
    u.st.barb = { u: T + 4, v: n, by: by.id, si: sp.i };
    if (by === me) sfx('hookset', null, .35, .9 + n * .25);
    return;
  }
  delete u.st.barb;
  pikeUp(u, by, sp);
}
const PIKE_BITE = .16, PIKE_FOR = .8;
function pikeUp(u, by, sp) {
  const g = groundY(u.pos.x, u.pos.z, u.pos.y), from = u.pos.y - g > 4 ? u.pos.y - 2.5 : g, p = v3(u.pos.x, from, u.pos.z);   // somebody high in the air is met there
  const K = makePike(), yaw = Math.atan2(by.pos.x - u.pos.x, by.pos.z - u.pos.z), size = 1.15;
  waterDisc(p, 1.7, 1.1);
  splashUp(v3(p.x, p.y + .2, p.z), 1.6, 9);
  sfx('splash', p, 1.1, 1.25);
  K.g.scale.setScalar(size);
  K.g.rotation.order = 'YXZ';
  let shut = false;
  addLive(K.g, PIKE_FOR, k => {
    const s = k * PIKE_FOR, rise = easeOut(clamp(s / .24, 0, 1)), sink = ss(s, .34, PIKE_FOR);
    if (s < PIKE_BITE && alive(u)) { p.x = u.pos.x; p.z = u.pos.z; }   // it follows them until it bites
    // straight up, then over toward the Angler and back under
    K.g.position.set(p.x + Math.sin(yaw) * sink * 1.6, p.y - 1.9 + rise * 2.7 - sink * sink * 4.4, p.z + Math.cos(yaw) * sink * 1.6);
    K.g.rotation.set(-Math.PI / 2 + sink * 2.2, yaw, 0);
    K.open(s < PIKE_BITE ? 1 : 1 - ss(s, PIKE_BITE, PIKE_BITE + .06));
    if (s >= PIKE_BITE && !shut) { shut = true; sfx('bite', p, 1.2, .9); }
  }, () => splashUp(v3(p.x + Math.sin(yaw) * 1.6, p.y + .2, p.z + Math.cos(yaw) * 1.6), 1, 5));
  after(PIKE_BITE, () => {
    if (!alive(u)) return;
    const q = midOf(u), near = by === me || u === me;
    fxImpact(SPELLS.pikebite, q, 1.4);
    if (near && save.shake) FX.shake = Math.max(FX.shake, .32);
    if (by === me) FX.kick = Math.max(FX.kick, .6);
    if (by.local) hurt(by, u, SPELLS.pikebite, SPELLS.pikebite.dmg * rankPower(by, sp), { kb: away(u, by.pos, -5, 5.5) });
  });
}
// the same sum castAt does, for damage that comes later than the cast
const rankPower = (e, sp) => (1 + .2 * ((e.build.own[sp.id] || 1) - 1)) * (1 + .07 * (e.build.pas.pow || 0));

// ---- throwing people at things. Only the Angler's own machine watches; the damage message shows it to everybody
function watchThrow(e, u, v, pw) {
  const w = v3(v.x, 0, v.z), L = w.length();
  if (L < 8 || !body(u) || has(u, 'encase')) return;
  w.divideScalar(L);
  const was = v3(u.pos.x, u.pos.y, u.pos.z), t0 = T, sp = SPELLS.wallsplat;
  zones.push({ custom: true, step(dt) {
    const s = T - t0;
    if (!alive(u) || s > .9 || T < (u.splatU || 0)) return false;   // nobody is flattened twice by one throw
    if (s < .05) return true;
    const q = midOf(u), pace = Math.hypot(u.pos.x - was.x, u.pos.z - was.z) / Math.max(dt, .001);
    was.copy(u.pos);
    const stop = -Math.min(pace, L);   // takes away the speed they had, so that they really do stop
    const f = ray(q, q.clone().addScaledVector(w, 1.1), .12);
    if (f < 1 && Math.abs(RH.n.x * w.x + RH.n.z * w.z) > .5) {
      hurt(e, u, sp, sp.dmg * pw, { st: sp.st, kb: v3(w.x * (stop - 4), 3, w.z * (stop - 4)) });
      u.splatU = T + .8;
      return false;
    }
    const other = pace > 5 && [...foes(e.team)].find(o => o !== u && alive(o) && midOf(o).distanceTo(q) < 1.5);
    if (other) {
      hurt(e, u, sp, sp.dmg * pw, { st: sp.st, kb: v3(w.x * stop * .8, 2, w.z * stop * .8) });
      other.splatU = T + .8;
      hurt(e, other, sp, sp.dmg * pw, { st: sp.st, kb: v3(w.x * 9, 5, w.z * 9) });
      u.splatU = T + .8;
      return false;
    }
    return s < .35 || pace > 3;   // they have landed
  } });
}
HIT_SEEN.wallsplat = (u, by) => {
  const q = midOf(u);
  sfx('splatwall', q, 1.4);
  splashUp(q, 1.6, 4);
  shock(q, 2.6, EL.angler.c2, .35, false);
  debris(q, 10, 7, .16, '#9a8c78');
  shakeAt(q, .5);
  haWord(u, 'SPLAT!', '#c8f8ff', '#0d3142');
  if (by === me) FX.kick = Math.max(FX.kick, .8);
};
// the swordfish takes them with it
HIT_SEEN.swordfish = (u, by, sp) => { if (by && by.local && body(by)) watchThrow(by, u, away(u, by.pos, sp.kb), rankPower(by, sp)); };

// ---- Cast Net: a moment after it lands, the rope is pulled
const CINCH = .5;
function cinch(s, p, r) {
  const { c, sp } = s;
  after(CINCH, () => {
    sfx('netcatch', p, 1.6, .7);
    sfx('reelfast', p, .8, 1.2);
    shock(p, r * .7, EL.angler.c, .3);
    if (c.own) inRadius(c, p, r, (u, D) => ctxHurt(c, u, sp.dmg2, { kb: away(u, p, -Math.min(10, D * 3.2), 1.5) }));
  });
}

// ---- Live Bait: two rounds of piranhas come up for it
const FEED_R = 2.2;
function feedingTime(s, p) {
  const { c, sp } = s;
  waterDisc(p, FEED_R, 1.5);
  for (const wait of [.45, .95]) after(wait, () => {
    for (let i = 0; i < 4; i++) leapOut(p, FEED_R * .7);
    splashUp(v3(p.x, p.y + .15, p.z), .9, 5);
    sfx('bite', p, .7, rnd(1.2, 1.5));
    if (c.own) inRadius(c, p, FEED_R, u => ctxHurt(c, u, sp.dmg2, { st: sp.st }));
  });
}
function leapOut(p, r) {
  const o = new THREE.Mesh(piranhaGeo(), fishMat('pir', { sway: .35, beat: 26 })), a = rnd(6.283), d = rnd(r), x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, b = rnd(6.283), v = rnd(.6, 1.6), h = rnd(5.2, 7), D = h * 2 / 15;
  o.scale.setScalar(rnd(.9, 1.25));
  addLive(o, D, k => {
    const t = k * D;
    o.position.set(x + Math.cos(b) * v * t, p.y - .3 + h * t - 7.5 * t * t, z + Math.sin(b) * v * t);
    o.lookAt(_a.set(o.position.x + Math.cos(b) * v, o.position.y + h - 15 * t, o.position.z + Math.sin(b) * v));
  });
}
