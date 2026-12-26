// ============================================================ CLASS SELECT: a wall of portraits, your wizard on stage, and a short scene for each class
// How a scene works:
//   D      length in seconds
//   hit    the moment the class name lands
//   keys   [time, pose] pairs. The body glides from one to the next. Anything a pose leaves out goes back to standing
//   shots  [start time, from, to, field of view]. from and to are [angle around the wizard, distance, camera height, height looked at]
//   ev     [time, what happens] pairs, each run once
//   flow   runs every frame, for sparks and anything that moves
const FACE = .25;   // the way the wizard on stage is turned
const CUT = { on: false, k: '', t: 0, i: 0, props: [], before: null, pace: 1, hide: false, freeze: false, shown: false };
const calm = matchMedia('(prefers-reduced-motion:reduce)');

// ---- poses. Arms: x lifts forward, z lifts outward, e bends the elbow. tilt leans the staff away from upright
const STAND = { up: 0, dx: 0, dz: 0, turn: 0, lean: 0, roll: 0, cx: 0, cy: 0, cz: 0, hx: 0, hy: 0, hz: 0, Rx: -.62, Rz: -.2, Re: -.85, Lx: .12, Lz: .16, Le: -.35, tilt: 0, side: .1, l0: 0, l1: 0, k0: 0, k1: 0, w: 1 };
const KNEEL = { up: -.42, l0: -1.35, l1: .25, k0: 1.45, k1: 1.5, cx: .22, hx: .3 };
const FLOAT = { up: .8, l0: .2, l1: -.15, k0: .5, k1: .8 };
const RAISE = { Rx: -2.75, Rz: -.25, Re: -.12, Lx: -.35, Lz: .7, Le: -.45, hx: -.28, cx: -.14 };
const BOTH = { Rx: -2.5, Rz: -.6, Re: -.15, Lx: -2.5, Lz: .6, Le: -.15, hx: -.32, cx: -.18 };
const WIDE = { Rx: -.5, Rz: -1.25, Re: -.25, Lx: -.5, Lz: 1.25, Le: -.25, hx: -.2, cx: -.16 };
const POINT = { Rx: -1.45, Rz: .05, Re: -.1, tilt: .9, Lx: .3, Lz: .5, Le: -.5, cy: .35, hy: -.3, cx: .1 };
const SLAM = { Rx: -.95, Rz: -.05, Re: -.5, Lx: -.75, Lz: .5, Le: -.5, cx: .3, hx: .05, up: -.16, l0: -.5, l1: .3, k0: .6, k1: .4 };
const PALM = { Rx: -.4, Rz: -.45, Re: -.7, Lx: -1.45, Lz: -.05, Le: -.12, cy: -.3, hy: .25 };
const HERO = { Rx: -.75, Rz: -.5, Re: -.6, Lx: .1, Lz: .62, Le: -1.1, cx: -.1, hx: -.06, l0: -.14, l1: .14 };
const mix = (...a) => Object.assign({}, ...a);

function poseAt(keys, t) {
  let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1] || a, k = b === a ? 0 : ease(clamp((t - a[0]) / (b[0] - a[0]), 0, 1)), o = {};
  for (const n in STAND) o[n] = lerp(a[1][n] ?? STAND[n], b[1][n] ?? STAND[n], k);
  return o;
}
// called by emotePose with the parts of the body
function cutPose(M, m) {
  const { body, chest, head, legs, arms, staff, fit } = M, p = m.p, v = m.v, to = (o, k, x) => { o[k] = lerp(o[k], x, v); }, breathe = Math.sin(T * 2.2) * .02;
  body.position.y += p.up * v; body.rotation.y = p.turn * v; to(body.rotation, 'x', p.lean); to(body.rotation, 'z', p.roll);
  to(chest.rotation, 'x', p.cx + breathe); to(chest.rotation, 'y', p.cy); to(chest.rotation, 'z', p.cz); to(head.rotation, 'x', p.hx); to(head.rotation, 'y', p.hy); to(head.rotation, 'z', p.hz);
  to(arms[0].A.rotation, 'x', p.Rx); to(arms[0].A.rotation, 'z', p.Rz); to(arms[0].E.rotation, 'x', p.Re);
  to(arms[1].A.rotation, 'x', p.Lx + breathe); to(arms[1].A.rotation, 'z', p.Lz); to(arms[1].E.rotation, 'x', p.Le);
  to(staff.rotation, 'x', p.tilt - p.Rx - p.Re); to(staff.rotation, 'z', p.side);
  const f = fit ? 1 : .4; to(legs[0].rotation, 'x', p.l0 * f); to(legs[1].rotation, 'x', p.l1 * f);
  if (fit) { to(legs[0].userData.K.rotation, 'x', p.k0); to(legs[1].userData.K.rotation, 'x', p.k1); }
}

// ---- small helpers for the scenes
// a spot on stage: r metres from the wizard, a radians round from the way they face, h metres up
const spot = (r, a = 0, h = 0) => v3(PV.pos.x + Math.sin(FACE + a) * r, PV.pos.y + h, PV.pos.z + Math.cos(FACE + a) * r);
const tipNow = () => PV.m.tip(v3());
const often = (dt, rate, f) => { let n = rate * (Q ? 1 : .5) * dt + Math.random(); while (n >= 1) { f(); n--; } };
function addProp(m, x, step) { m.root.position.copy(x); scene.add(m.root); const o = { m, t: 0, step }; CUT.props.push(o); return o; }
const plain = o => ({ root: o, update() { }, dispose() { scene.remove(o); } });
// sparks that spiral up round the wizard
function swirl(c, r, tile, size, o = {}) { const a = rnd(6.283), q = r * rnd(.8, 1.1); P(PV.pos.x + Math.cos(a) * q, PV.pos.y + rnd(.05, .5), PV.pos.z + Math.sin(a) * q, -Math.sin(a) * 2.6, rnd(1, 2.8), Math.cos(a) * 2.6, rnd(.6, 1.1), size, size * .2, tile, c, .95, Object.assign({ hdr: 2.2, drag: .6, spin: 3 }, o)); }
// sparks drawn in to a point
function gather(q, c, r, tile, size, o = {}) { const a = rnd(6.283), b = rnd(-1, 1), l = rnd(.3, .6), R = r * rnd(.6, 1), x = Math.cos(a) * R, y = b * R * .8, z = Math.sin(a) * R; P(q.x + x, q.y + y, q.z + z, -x / l * .9, -y / l * .9, -z / l * .9, l, size, size * .3, tile, c, 1, Object.assign({ hdr: 2.6 }, o)); }
// the big moment, shared by every class
function slam(el, r = 4, s = 1) { const p = PV.pos, e = EL[el]; shock(p, r, e.c, .7); shock(p, r * .6, e.c2, .45); flash(v3(p.x, p.y + 2, p.z), e.c, 90 * s, .6, 16); wave(v3(p.x, p.y + 1, p.z), .7 * s, .5); if (!calm.matches) shakeAt(p, .5 * s); sfx(el + '_i', null, 1.1); sfx('boom', null, .55 * s); }
// a jagged crown of spikes round the back and sides, never between the wizard and the camera
function crown(el, r, n, h, dur) { for (let i = 0; i < n; i++) { const a = lerp(1.15, 5.13, (i + rnd(.2, .8)) / n); spike(spot(r * rnd(.8, 1.25), a), h * rnd(.55, 1.15), el, i % 5 * .03, dur, a); } }

const CUTS = {
  // embers gather, a turn wrapped in flame, then the whole floor goes up
  fire: { D: 4, hit: 2.1,
    keys: [[0, mix(PALM, { hx: .25, Lx: -1.1, Le: -.9 })], [.9, mix(PALM, { hx: .15, Lx: -1.2, Le: -.8 })], [1.25, { turn: 0, cx: .25, up: -.15, Rx: -.8, Rz: -.9, Lz: .8 }], [1.95, { turn: 6.283, up: .1, Rx: -1.4, Rz: -1.1, Lz: 1.2 }], [2.1, mix(RAISE, { turn: 6.283 })], [3.1, mix(RAISE, { turn: 6.283 })], [3.6, mix(HERO, { turn: 6.283 })], [4, mix(HERO, { turn: 6.283 })]],
    shots: [[0, [.5, 1.9, 1.5, 1.45], [.2, 1.6, 1.5, 1.45], 42], [1.15, [-.9, 3.6, .6, 1.1], [.1, 3.4, .7, 1.15], 46], [2.05, [.15, 4.4, .35, 1.4], [.4, 5, .7, 1.5], 52]],
    ev: [[0, () => sfx('fire_c', null, .7)], [1.2, () => sfx('fire_c', null, 1, .8)], [2.1, () => { slam('fire', 5, 1.4); fxImpact('fire', tipNow(), .6); decal(PV.pos, 2.6, 'fire', 4); for (let i = 0; i < 14; i++) { const q = spot(2, i * .449); burst(q, 3, { spd: [.3, 1.2], up: 4.5, life: [.5, 1], s0: .55, s1: .1, tile: 3, c: EL.fire.l, c2: EL.fire.l2, hdr: 2, spin: 1 }); } }]],
    flow(t, dt) {
      if (t < 1.1) { const q = spot(.55, .3, 1.35); often(dt, 70, () => gather(q, EL.fire.l2, 1.4, 14, .05, { hdr: 4 })); often(dt, 40, () => P(q.x, q.y, q.z, rnd(-.2, .2), rnd(.4, 1.1), rnd(-.2, .2), .4, .26, .04, 3, EL.fire.l, .9, { hdr: 2.2 })); holdLight(CUT, q, EL.fire.c, 14, 6); }
      if (t > 1.2 && t < 2.1) often(dt, 170, () => swirl(EL.fire.l, 1.1, 3, .42));
      if (t > 2.1) { often(dt, 90, () => { const q = spot(rnd(1.7, 2.3), rnd(6.283)); P(q.x, q.y, q.z, 0, rnd(1.5, 3.2), 0, rnd(.4, .8), .5, .08, 3, EL.fire.l, .85, { hdr: 2, spin: 1 }); }); often(dt, 40, () => swirl(EL.fire.l2, 1.6, 14, .05, { hdr: 4 })); holdLight(CUT, spot(1.6, .6, 1), EL.fire.c, 36, 9); }
    } },

  // starts frozen solid, breaks out, and the ice stands up behind
  ice: { D: 4, hit: 2.25,
    keys: [[0, { cx: .15, hx: .3, Lx: -.9, Lz: -.3, Le: -1.5 }], [1.05, { cx: .15, hx: .3, Lx: -.9, Lz: -.3, Le: -1.5 }], [1.2, WIDE], [1.75, mix(RAISE, { up: .12 })], [2.1, mix(RAISE, { up: .16 })], [2.25, SLAM], [3, SLAM], [3.5, mix(HERO, { hz: .1 })], [4, mix(HERO, { hz: .1 })]],
    shots: [[0, [-.35, 2.1, 1.35, 1.2], [.05, 1.9, 1.4, 1.25], 42], [1.02, [.5, 3.2, .9, 1.1], [.3, 3.6, .7, 1.15], 48], [2.18, [-.25, 3.7, .35, 1.2], [.35, 5, .8, 1.3], 52]],
    ev: [[0, () => { CUT.freeze = true; sfx('ice_c', null, .8, .7); }], [1.05, () => { CUT.freeze = false; const q = spot(0, 0, 1.1); fxImpact('ice', q, 1.5); sfx('ice_i', null, 1.2); shock(PV.pos, 2.4, EL.ice.c, .4); if (!calm.matches) shakeAt(PV.pos, .35); }], [2.25, () => { slam('ice', 5, 1.1); crown('ice', 1.9, 13, 1.5, 1.75); crown('ice', 3, 15, 2.7, 1.7); decal(PV.pos, 3, 'ice', 4); }]],
    flow(t, dt) { often(dt, t < 1 ? 26 : 50, () => { const q = spot(rnd(.4, 2.6), rnd(6.283), rnd(1, 3)); P(q.x, q.y, q.z, rnd(-.3, .3), -.7, rnd(-.3, .3), 1.3, .09, .04, 4, EL.ice.l2, .9, { hdr: 1.5, spin: 3 }); }); if (t > 1.3 && t < 2.2) { const q = tipNow(); often(dt, 90, () => gather(q, EL.ice.l2, 1.6, 5, .09, { hdr: 1.6, spin: 6 })); holdLight(CUT, q, EL.ice.c, 26, 8); } } },

  // the dead climb out and take aim
  necro: { D: 4.4, hit: 2.7,
    keys: [[0, mix(KNEEL, { Lx: -1.1, Lz: .1, Le: -.2 })], [.9, mix(KNEEL, { Lx: -1.1, Lz: .1, Le: -.2 })], [2.1, mix(BOTH, { hx: -.4 })], [2.6, mix(BOTH, { hx: -.4 })], [2.75, POINT], [3.7, POINT], [4.1, mix(HERO, { hz: -.14, hx: .1 })], [4.4, mix(HERO, { hz: -.14, hx: .1 })]],
    shots: [[0, [.6, 2.2, .7, .9], [.35, 2, .6, .85], 42], [.95, [-.55, 4.6, .5, 1], [-.15, 4.2, .7, 1.15], 50], [2.65, [.1, 3.3, 1.1, 1.3], [.3, 5, .9, 1.25], 50]],
    ev: [[.2, () => { sfx('necro_c', null, .9); runeCircle(PV.pos, EL.necro.c, 2.6, 4); }],
      ...[[1.9, 2.35, 1], [2.5, 3.3, 1.35], [1.9, -2.35, 1.2]].map(([r, a, s]) => [s, () => { const q = spot(r, a), o = makeSkeleton(EL.necro.c); o.root.rotation.y = FACE; fxImpact('necro', q, .7); debris(q, 6, 3, .1, '#6d6257'); sfx('earth_c', null, .7); addProp(o, q, (o, dt) => { o.m.root.position.y = q.y - 1.9 * Math.pow(1 - clamp(o.t / .8, 0, 1), 2); if (CUT.t > 2.75 && !o.shot) { o.shot = 1; o.m.attack(); } o.m.update(dt, 0); }); }]),
      [2.7, () => { slam('necro', 4.5, 1); fxImpact('necro', tipNow(), 1.2); burst(spot(0, 0, 1.6), 6, { spd: [.8, 2.4], up: 1.6, life: [1, 1.6], s0: .4, s1: .8, tile: 7, c: EL.necro.l, a: .8, hdr: 1.5, drag: 1, rot: 0 }); }]],
    flow(t, dt) { often(dt, 34, () => swirl(EL.necro.l, 1.5, 11, .3, { hdr: 1.7 })); often(dt, 14, () => { const q = spot(rnd(1, 3), rnd(6.283)); P(q.x, q.y + .1, q.z, rnd(-.3, .3), .3, rnd(-.3, .3), 1.4, .5, 1.3, 2, [.02, .09, .05], .5, { add: 0 }); }); holdLight(CUT, spot(1.4, .4, .5), EL.necro.c, 16, 7); } },

  // one stamp lifts the rocks, the second drops a monolith
  earth: { D: 4.2, hit: 2.55,
    keys: [[0, mix(HERO, { hx: .12 })], [.45, mix(HERO, { l0: -.9, k0: 1.2, up: .05 })], [.62, { up: -.24, l0: -.5, l1: .4, k0: .7, k1: .5, cx: .3, Lz: .7, Rz: -.6 }], [1.1, { up: -.24, l0: -.5, l1: .4, k0: .7, k1: .5, cx: .25, Lx: -.5, Lz: .7 }], [1.9, mix(BOTH, { up: .04 })], [2.35, mix(BOTH, { up: .1 })], [2.55, mix(SLAM, { up: -.3, cx: .45 })], [3.2, mix(SLAM, { up: -.3, cx: .4 })], [3.75, mix(HERO, { cx: -.16 })], [4.2, mix(HERO, { cx: -.16 })]],
    shots: [[0, [.8, 2.6, .3, .7], [.55, 2.3, .25, .6], 44], [.95, [-.5, 3.6, .5, 1.2], [-.2, 4, .6, 1.4], 50], [2.45, [.1, 4.4, .4, 1.6], [.35, 5.4, .7, 1.7], 54]],
    ev: [[.62, () => { shock(PV.pos, 3, EL.earth.c, .5); fxImpact('earth', spot(.3, .3, .1), 1.1); sfx('earth_i', null, 1); if (!calm.matches) shakeAt(PV.pos, .4);
        for (let i = 0; i < 7; i++) { const a = i * .898, r = 1.7 + (i % 3) * .3, o = new THREE.Mesh(G.rock[i % 4], pbrOnce()), s = .2 + (i % 3) * .1; o.scale.setScalar(s); o.castShadow = true; addProp(plain(o), spot(r, a, -.4), (o, dt) => { const t = CUT.t, up = ease(clamp((t - .62 - i * .05) / 1.1, 0, 1)), dn = Math.pow(clamp((t - 2.4) / .16, 0, 1), 2), q = spot(r, a + (t - .6) * .7, lerp(-.4, 1.1 + (i % 4) * .4, up) * (1 - dn) - dn * .1); o.m.root.position.copy(q); o.m.root.rotation.x += dt * (1 + i * .2) * (1 - dn); o.m.root.rotation.y += dt * (1 - dn); }); } }],
      [1.35, () => { BURST_IN.earth(null, spot(3.3, Math.PI), 3, 1.2); }],
      [2.55, () => { slam('earth', 6, 1.5); crown('earth', 2.4, 12, 1.3, 1.6); decal(PV.pos, 3, 'earth', 4); debris(spot(2.4, Math.PI), 16, 6, .2, '#9a8064'); fxImpact('earth', spot(2.6, Math.PI, .4), 1.8); }]],
    flow(t, dt) { often(dt, t > .6 ? 26 : 6, () => { const q = spot(rnd(.6, 2.6), rnd(6.283)); P(q.x, q.y + .05, q.z, 0, rnd(.6, 2), 0, .9, .08, .04, 10, [.46, .36, .26], 1, { add: 0, spin: 5 }); }); } },

  // hangs in the air while the sky comes down to the staff
  storm: { D: 4, hit: 2.4,
    keys: [[0, { cx: .2, hx: .2, Rx: -.9, Lx: -.6, Lz: .3, Le: -1 }], [.7, { cx: .25, up: -.2, l0: -.4, k0: .7, k1: .7, Lz: .6 }], [1.2, mix(FLOAT, RAISE)], [2.3, mix(FLOAT, RAISE, { up: 1 })], [2.45, mix(FLOAT, WIDE, { up: 1.05, cx: -.3 })], [3.1, mix(FLOAT, WIDE, { up: .95, cx: -.25 })], [3.5, mix(SLAM, { up: -.1 })], [4, HERO]],
    shots: [[0, [-.5, 1.9, 1.3, 1.45], [-.25, 1.7, 1.35, 1.5], 42], [.95, [.7, 4, .3, 1.9], [.2, 3.7, .4, 2.1], 52], [2.35, [-.2, 4.2, .5, 1.8], [.35, 5.2, .7, 1.6], 54]],
    ev: [[.1, () => sfx('storm_c', null, .7)], ...[1.25, 1.6, 1.85, 2.05, 2.2].map((t, i) => [t, () => { const q = tipNow(); lightning(v3(q.x + rnd(-3, 3), q.y + 14, q.z + rnd(-3, 1)), q, EL.storm.c, .12 + i * .04, .24, .05); flash(q, EL.storm.c, 50 + i * 14, .2, 14); sfx('storm_c', null, .6 + i * .1, .8 + i * .08); }]),
      [2.4, () => { BURST_OUT.storm(null, PV.pos, 4); slam('storm', 5.5, 1.3); fxImpact('storm', spot(0, 0, 1.9), 1); }]],
    flow(t, dt) { often(dt, t < 1 ? 4 : t < 2.4 ? 9 : 14, () => { const a = spot(rnd(.2, .5), rnd(6.283), rnd(.5, 1.9)), b = spot(rnd(1, 2), rnd(6.283), rnd(0, 2.4)); lightning(a, b, EL.storm.c, .035, .14, .18); }); often(dt, 40, () => swirl(EL.storm.l2, 1.3, 1, .05, { hdr: 4, str: .12 })); } },

  // a hand on the ground, and something very old answers
  nature: { D: 4.4, hit: 2.7,
    keys: [[0, mix(KNEEL, { Lx: -.7, Lz: .15, Le: -.1, cx: .4 })], [1.1, mix(KNEEL, { Lx: -.7, Lz: .15, Le: -.1, cx: .4 })], [1.7, { hx: -.1 }], [2.5, mix(WIDE, { up: .05 })], [2.75, mix(BOTH, { Rz: -.9, Lz: .9 })], [3.5, mix(BOTH, { Rz: -.9, Lz: .9 })], [4, HERO], [4.4, HERO]],
    shots: [[0, [.75, 2.1, .5, .75], [.5, 1.9, .45, .7], 42], [1.15, [-.4, 4.6, .4, 1.5], [-.1, 4.8, .5, 1.9], 54], [2.65, [.2, 4.6, .5, 1.6], [.4, 5.6, .8, 1.75], 54]],
    ev: [[.35, () => { sfx('nature_c', null, 1); runeCircle(PV.pos, EL.nature.c, 2, 2.4); rootFx(PV.pos, 1.8); }],
      [1.1, () => { const q = spot(2.7, Math.PI), o = makeTreant(EL.nature.c); o.root.rotation.y = FACE; debris(q, 14, 5, .18, '#6b5236'); fxImpact('earth', v3(q.x, q.y + .3, q.z), 1.4); fxImpact('nature', v3(q.x, q.y + 1, q.z), 2); sfx('earth_i', null, .9); addProp(o, q, (o, dt) => { o.m.root.position.y = q.y - 4 * Math.pow(1 - clamp(o.t / 1.2, 0, 1), 2); if (CUT.t > 2.6 && !o.hit) { o.hit = 1; o.m.attack(); } o.m.update(dt, 0); }); }],
      [2.7, () => { slam('nature', 5, 1); fxImpact('nature', spot(0, 0, 1.6), 2.2); burst(spot(0, 0, .4), 70, { spd: [2, 6], up: 4, life: [1, 1.8], s0: .15, s1: .1, tile: 8, c: EL.nature.l, c2: [.95, .5, .65], hdr: .9, add: .15, grav: 4, spin: 8, drag: 1.5 }); }]],
    flow(t, dt) { often(dt, 60, () => swirl(Math.random() < .75 ? EL.nature.l : [.95, .5, .65], 1.5, 8, .13, { hdr: .9, add: .15 })); often(dt, 20, () => swirl(EL.nature.l2, 1.8, 14, .05)); holdLight(CUT, spot(1.2, .5, .5), EL.nature.c, 12, 7); } },

  // small worlds in orbit, then all of it falls into one hand
  gravity: { D: 4.4, hit: 2.9,
    keys: [[0, mix(PALM, { hx: .2, Le: -1, Lx: -1 })], [.8, mix(PALM, { hx: .1, Le: -.8, Lx: -1.1 })], [1.4, mix(FLOAT, WIDE)], [2.2, mix(FLOAT, WIDE, { up: 1 })], [2.7, mix(FLOAT, { Lx: -2.8, Lz: .1, Le: -.05, hx: -.35, up: .9 })], [2.9, mix(FLOAT, { Lx: -2.8, Lz: .1, Le: -.05, hx: -.3, up: .9 })], [3.6, mix(FLOAT, { Lx: -2.6, Lz: .3, Le: -.2, up: .5 })], [4.1, HERO], [4.4, HERO]],
    shots: [[0, [.45, 1.9, 1.5, 1.35], [.2, 1.7, 1.45, 1.35], 42], [.95, [-.7, 4.8, .5, 1.6], [.1, 4.4, .6, 1.9], 54], [2.6, [.25, 3.8, .4, 2], [.4, 5.4, .8, 1.8], 52]],
    ev: [[.05, () => sfx('gravity_c', null, .8)], [.9, () => { sfx('gravity_c', null, 1, .7); runeCircle(PV.pos, EL.gravity.c, 2.6, 2.2);
        const add = (o, s, r, h, a, v) => { o.traverse(q => { if (q.isMesh) q.castShadow = true; }); addProp(plain(o), spot(r, a, h), (o, dt) => { const t = CUT.t, g = ease(clamp(o.t / .6, 0, 1)), k = Math.pow(clamp((t - 2.45) / .45, 0, 1), 2), c = spot(.25, .4, 2.95), q = spot(r, a + o.t * v, h + Math.sin(t * 2 + a) * .12); o.m.root.position.copy(q).lerp(c, k); o.m.root.scale.setScalar(Math.max(.001, s * g * (1 - k))); o.m.root.rotation.y += dt * 1.4; }); };
        add(planetMesh(), .34, 1.9, 1.9, 1.2, 1.1); add(planetMesh(), .2, 1.5, 1.1, 3.6, 1.5); for (let i = 0; i < 6; i++) add(new THREE.Mesh(G.rock[i % 4], pbrOnce()), .1 + (i % 3) * .05, 1.4 + (i % 3) * .45, .7 + i * .33, i * 1.05, .9 + (i % 2) * .5); }],
      [2.3, () => { const q = spot(.25, .4, 2.95); blackSphere(q, .34, 1.6); FX.lens = { p: q, r: .55, k: 1, u: T + 1.5 }; sfx('ult', null, .6); }],
      [2.9, () => { slam('gravity', 5.5, 1.3); const q = spot(.25, .4, 2.95); bubble(q, 3, EL.gravity.c, .5); fxImpact('gravity', q, 1.8); }]],
    flow(t, dt) { if (t < .9) { const q = spot(.6, .3, 1.35); often(dt, 80, () => gather(q, EL.gravity.l2, 1.2, 1, .06, { str: .12 })); } if (t > .9) often(dt, 26, () => { const q = spot(rnd(.4, 2.4), rnd(6.283)); P(q.x, q.y, q.z, 0, rnd(.8, 2.2), 0, 1.1, .07, .03, 10, [.5, .42, .6], 1, { add: 0, spin: 4 }); }); if (t > 2.3 && t < 2.9) { const q = spot(.25, .4, 2.95); often(dt, 150, () => gather(q, EL.gravity.l, 2.6, 1, .08, { str: .15 })); } holdLight(CUT, spot(.6, .5, t > 1 ? 2 : 1.3), EL.gravity.c, 20, 8); } },

  // the sea arrives, with company
  water: { D: 4.4, hit: 2.8,
    keys: [[0, mix(HERO, { hx: .2 })], [.7, { Lx: -.9, Lz: .9, Le: -.3, cy: .35, hy: -.2 }], [1.3, { Lx: -1.2, Lz: -.2, Le: -.4, cy: -.4, hy: .3 }], [2.3, mix(BOTH, { up: .05, cx: -.22 })], [2.65, mix(BOTH, { up: .08, cx: -.22 })], [2.82, mix(POINT, { up: -.1 })], [3.6, mix(POINT, { up: -.1 })], [4.1, HERO], [4.4, HERO]],
    shots: [[0, [.6, 2.2, .5, 1.1], [.3, 2.1, .7, 1.3], 44], [1.05, [-.45, 4.6, .5, 1.4], [-.15, 4.6, .6, 1.8], 54], [2.7, [.1, 4.2, .6, 1.5], [.35, 5.4, .8, 1.6], 54]],
    ev: [[.05, () => { waterDisc(PV.pos, 2.4, 4.2); sfx('water_c', null, .8); }],
      [1, () => { sfx('water_i', null, .9); CUT.tents = [2.1, 2.75, 3.55, 4.2].map((a, i) => { const q = spot(2.1, a), t = makeTentacle('water', q, 3 + (i % 2) * .7, 3.2, i * 1.9); fxImpact('water', q, 1); return t; }); }],
      [1.5, () => { sfx('surf', null, .9); const M = waveMesh(8, 3.6, 2.5); M.o.rotation.y = FACE; addProp({ root: M.o, update() { }, dispose() { } }, spot(4.4, Math.PI, -.1), o => { o.m.root.scale.y = Math.max(.01, ease(clamp(o.t / 1, 0, 1)) * clamp((4.05 - CUT.t) / .5, 0, 1)); }); }],
      [2.8, () => { slam('water', 5, 1.2); decal(PV.pos, 3, 'water', 4); for (const a of [2.2, 4.1]) fxImpact('water', spot(2.2, a, .5), 2); for (const t of CUT.tents) t.strike(spot(4, 0)); }]],
    flow(t, dt) { often(dt, 50, () => swirl([.3, .8, .82], 1.4, 14, .12, { add: .25, hdr: 1.2, grav: 3 })); if (t > 1.6 && t < 4) often(dt, 60, () => { const q = spot(3.6, Math.PI, rnd(2.2, 3.4)), b = rnd(-3, 3); P(q.x + Math.cos(FACE) * b, q.y, q.z - Math.sin(FACE) * b, Math.sin(FACE) * 2, rnd(0, 2), Math.cos(FACE) * 2, .8, .14, .05, 14, [.6, .9, .92], .75, { add: .25, grav: 9 }); }); } },

  // the light goes out and the Watcher looks over a shoulder
  void: { D: 4.6, hit: 2.9,
    keys: [[0, { hx: .4, cx: .2, Lx: .1, Lz: .1 }], [1, { hx: .42, cx: .22, Lx: .1, Lz: .1 }], [1.7, mix(FLOAT, WIDE, { up: .5, hx: -.5, cx: -.35 })], [2.75, mix(FLOAT, WIDE, { up: .7, hx: -.55, cx: -.4 })], [2.9, mix(FLOAT, PALM, { up: .7, hx: .16 })], [3.8, mix(FLOAT, PALM, { up: .6, hx: .16 })], [4.3, mix(HERO, { hx: .2 })], [4.6, mix(HERO, { hx: .2 })]],
    shots: [[0, [.3, 1.8, 1.35, 1.4], [.1, 1.5, 1.4, 1.42], 42], [1.15, [-.3, 5.2, .4, 2.1], [.05, 5, .4, 2.5], 58], [2.82, [.05, 4.2, .4, 2.3], [.25, 5.6, .5, 2.3], 58]],
    ev: [[0, () => { FX.darkU = T + 4; sfx('void_c', null, .9); }], [.8, () => { watcherEye(spot(3.4, Math.PI, 3.9), 3.7, 2.7); sfx('wake', null, .7); }], [1.4, () => { CUT.tents = [1.9, 2.5, 3.8, 4.4].map((a, i) => makeTentacle('void', spot(1.9, a), 2.5 + (i % 2) * .8, 3, i * 2.3)); decal(PV.pos, 2.8, 'void', 4); }],
      [2.9, () => { slam('void', 5, 1.2); fxImpact('void', spot(2.4, Math.PI, 1.2), .8); for (const t of CUT.tents) t.strike(spot(4, 0)); }]],
    flow(t, dt) { often(dt, 16, () => { const q = spot(rnd(1, 2.4), rnd(1.6, 4.7)); P(q.x, q.y + .1, q.z, rnd(-.2, .2), rnd(.2, .6), rnd(-.2, .2), 1.4, .4, 1.1, 2, [.012, .002, .006], .7, { add: 0 }); }); often(dt, 40, () => swirl(EL.void.l, 1.4, 11, .2)); holdLight(CUT, spot(1.2, -.5, 1), EL.void.c, 24, 7); } },

  // kneeling in the dark until the dawn finds them
  holy: { D: 4.4, hit: 2.5,
    keys: [[0, mix(KNEEL, { Rx: -1.15, Rz: .15, Re: -.7, Lx: -1.15, Lz: -.15, Le: -.7, hx: .42 })], [1.2, mix(KNEEL, { Rx: -1.15, Rz: .15, Re: -.7, Lx: -1.15, Lz: -.15, Le: -.7, hx: .3 })], [1.7, { hx: -.4, cx: -.1, Lx: -.5, Lz: .4 }], [2.4, mix(FLOAT, WIDE, { up: .6 })], [2.55, mix(FLOAT, RAISE, { up: .75, Lz: 1.2, Lx: -.4 })], [3.5, mix(FLOAT, RAISE, { up: .65, Lz: 1.2, Lx: -.4 })], [4.1, HERO], [4.4, HERO]],
    shots: [[0, [.5, 2.2, .9, .95], [.3, 2, .8, .9], 42], [1.15, [-.35, 4.4, .4, 1.3], [0, 4.2, .4, 1.9], 54], [2.45, [.15, 4, .4, 1.8], [.35, 5.3, .7, 1.7], 54]],
    ev: [[0, () => { FX.darkU = T + 1.1; }], [1.15, () => { lightPillar(PV.pos, .75, 2.6); sfx('holy_c', null, 1); decal(PV.pos, 2.4, 'holy', 3.6); }],
      [2.5, () => { slam('holy', 5.5, 1); fxImpact('holy', tipNow(), .9); const d = v3(Math.sin(FACE), 0, Math.cos(FACE)); castCircle(spot(.95, Math.PI, 2.2), d, EL.holy.c, 1.2, 1.9); sfx('heal', null, .8); }]],
    flow(t, dt) { if (t > 1.1) { often(dt, 60, () => swirl(EL.holy.l2, 1.4, 14, .06, { hdr: 3 })); often(dt, 12, () => { const q = spot(rnd(.3, 1.6), rnd(6.283), rnd(2.5, 4)); P(q.x, q.y, q.z, rnd(-.2, .2), -.8, rnd(-.2, .2), 1.8, .16, .1, 9, EL.holy.l, .8, { hdr: 1.6, spin: 1 }); }); holdLight(CUT, spot(.9, .4, 2.4), EL.holy.c, 22, 8); } } },

  // three cuts, each from somewhere else, and a sword held on you
  blade: { D: 3.9, hit: 2.25,
    keys: [[0, { cx: .18, hx: .12, Rx: -.3, Re: -.5, tilt: 1.1, up: -.1, l0: -.3, l1: .25, k0: .4, k1: .4 }], [.75, { cx: .3, hx: .1, Rx: -.2, Re: -.5, tilt: 1.2, up: -.2, l0: -.5, l1: .35, k0: .6, k1: .6 }], [.85, { w: 0, dx: -1.1, dz: .5 }], [1.15, { w: 0, dx: -1.1, dz: .5 }], [1.27, { w: 0, dx: 1.1, dz: .1 }], [1.6, { w: 0, dx: 1.1, dz: .1 }], [1.75, { w: 0, up: 0, dx: 0, dz: .7 }], [2.2, { w: 0, dz: .7 }], [2.45, mix(POINT, { tilt: 1.25, cy: .5, hy: -.1, dz: .7, l0: -.45, l1: .35, k0: .4, up: -.1 })], [3.2, mix(POINT, { tilt: 1.25, cy: .5, hy: -.1, dz: .6, l0: -.45, l1: .35, k0: .4, up: -.1 })], [3.6, mix(HERO, { dz: 0 })], [3.9, HERO]],
    shots: [[0, [-.5, 1.9, 1.2, 1.3], [-.2, 1.7, 1.25, 1.35], 40], [.82, [.25, 4.2, .6, 1.2], [0, 4, .7, 1.2], 50], [2.2, [1.15, 3.4, .8, 1.3], [.95, 4.6, .9, 1.25], 48]],
    ev: [[.55, () => sfx('blade_c', null, .6, 1.5)],
      ...[[.88, 0, .35, 1], [1.3, 1, -.5, -1], [1.8, 2, 1.5, 1]].map(([t, n, roll, d]) => [t, () => { const f = v3(Math.sin(FACE), 0, Math.cos(FACE)), q = PV.m.root.position.clone(); PV.m.A.combo = n; PV.m.cast('swing'); q.y += 1.25; q.addScaledVector(f, .3); sweep(q, f, 2.1, roll, d, .4, EL.blade.c, 1.3); sfx('blade_c', null, 1, 1 + n * .12); burst(q, 14, { spd: [3, 9], dir: f, spread: .8, life: [.15, .35], s0: .05, s1: .01, tile: 1, c: EL.blade.l2, hdr: 4, str: .14 }); }]),
      [2.25, () => { slam('blade', 4.5, .9); for (const a of [.5, 2.3, 4.3]) sweep(spot(.2, 0, 1.2), v3(Math.sin(a), .1, Math.cos(a)), 2.6, a, 1, .5, EL.blade.c, 1); fxImpact('blade', tipNow(), 1.2); }]],
    flow(t, dt) { const p = PV.m.root.position; if (t > .75 && t < 1.8) often(dt, 90, () => P(p.x + rnd(-.3, .3), p.y + rnd(.2, 1.8), p.z + rnd(-.3, .3), 0, 0, 0, .3, .2, .02, 0, EL.blade.l, .5, { hdr: 1.6 })); if (t > 2.3) often(dt, 26, () => { const q = tipNow(); P(q.x, q.y, q.z, rnd(-.6, .6), rnd(-.6, .6), rnd(-.6, .6), .35, .05, .01, 1, EL.blade.l2, 1, { hdr: 4, str: .1 }); }); } },

  // sand thrown in the air, and nobody lets it land
  time: { D: 4.6, hit: 3.05,
    keys: [[0, mix(HERO, { hx: .3, Lx: -1, Lz: -.1, Le: -1.2 })], [.8, mix(HERO, { hx: .3, Lx: -1, Lz: -.1, Le: -1.2 })], [1.15, { Lx: -2.6, Lz: .5, Le: -.1, hx: -.3, cx: -.12 }], [1.4, PALM], [2.85, PALM], [3.05, mix(RAISE, { Lz: 1.1 })], [3.8, mix(RAISE, { Lz: 1.1 })], [4.2, HERO], [4.6, HERO]],
    shots: [[0, [.45, 1.9, 1.4, 1.35], [.25, 1.7, 1.4, 1.35], 42], [1, [.6, 3.9, .8, 1.4], [-.5, 3.9, .8, 1.4], 50], [2.95, [.1, 4, .5, 1.6], [.35, 5.4, .8, 1.6], 52]],
    ev: [[.1, () => sfx('time_c', null, .8)], [.6, () => { const d = v3(Math.sin(FACE), 0, Math.cos(FACE)); clockFace(spot(1.7, Math.PI, 1.9), 2.1, 4, .5, d, .8); clockFace(PV.pos, 2.4, 4, .25); }],
      [1.1, () => { burst(spot(.5, .3, 1.8), 130, { spd: [1, 4.5], up: 2, life: [1, 1.7], s0: .07, s1: .03, tile: 14, c: EL.time.l2, c2: EL.time.l, hdr: 2.6, grav: 4 }); sfx('time_c', null, 1); }],
      [1.42, () => { CUT.pace = .03; sfx('time_i', null, .8, .6); shock(PV.pos, 5, EL.time.c, .6); [[1.5, 2.3, { Rx: -2.6, Re: -.1 }], [1.5, -2.3, mix(POINT, { cy: .3 })], [2.1, Math.PI, WIDE]].forEach(([r, a, p], i) => { const o = takeClone(), q = spot(r, a); addProp(o, PV.pos, (o, dt) => { const out = ease(clamp((o.t - i * .12) / .45, 0, 1)), back = ease(clamp((CUT.t - 2.7) / .3, 0, 1)); o.m.root.position.lerpVectors(PV.pos, q, out * (1 - back)); o.m.root.visible = out > .15 && back < .85; o.m.update(dt, _a.set(0, 0, 0), FACE, 0, true, { slow: 1, emo: { pose: cutPose, p: mix(STAND, p), v: 1, t: 0 } }); }); }); }],
      [3.02, () => { CUT.pace = 1; }], [3.05, () => { slam('time', 5, 1); fxImpact('time', tipNow(), 1.6); sfx('time_i', null, 1); }]],
    flow(t, dt) { if (t > 3.05 || t < 1.1) often(dt, 50, () => swirl(Math.random() < .6 ? EL.time.l2 : EL.time.l, 1.4, 14, .055)); holdLight(CUT, spot(1, .5, 1.6), EL.time.c, 14, 7); } },

  // a turret drops in, gets three good knocks, and works
  craft: { D: 4.4, hit: 2.75,
    keys: [[0, mix(HERO, { hx: -.45 })], [.5, mix(HERO, { hx: -.45 })], [.95, { cy: -.4, hy: .1, cx: .2, Rx: -2, Re: -.3, tilt: .2 }], ...[1.15, 1.5, 1.85].flatMap(t => [[t, { cy: -.55, cx: .35, Rx: -1.1, Rz: .2, Re: -.3, tilt: 1.2 }], [t + .2, { cy: -.35, cx: .12, Rx: -2.1, Rz: 0, Re: -.4, tilt: .1 }]]), [2.4, { hx: -.1 }], [2.7, mix(POINT, { hx: -.1 })], [3.6, mix(POINT, { hx: -.1 })], [4, HERO], [4.4, HERO]],
    shots: [[0, [.4, 2.6, .5, 1.5], [.2, 2.7, .5, 1.5], 46], [.9, [-.2, 4, .7, 1.1], [.05, 3.7, .7, 1.05], 46], [2.4, [-.1, 4.2, .6, 1.3], [.35, 5.3, .8, 1.35], 52]],
    ev: [[.05, () => { const o = makeTurret('turret', EL.craft.c), q = spot(1.45, .95); o.root.rotation.y = FACE; o.root.traverse(m => { if (m.userData.mat === 'sign') m.visible = false; }); o.root.scale.multiplyScalar(.85); addProp(o, v3(q.x, q.y + 12, q.z), (o, dt) => { const k = clamp((CUT.t - .2) / .5, 0, 1); o.m.root.position.y = q.y + 12 * (1 - k * k); o.m.update(dt, 0, true); }); CUT.gun = o; }],
      [.7, () => { const q = spot(1.45, .95); fxImpact('craft', v3(q.x, q.y + .2, q.z), 1.3); fxImpact('earth', v3(q.x, q.y + .1, q.z), .8); shock(q, 2.6, EL.craft.c, .45); sfx('boom', null, .7, 1.3); if (!calm.matches) shakeAt(q, .4); }],
      ...[1.15, 1.5, 1.85].map((t, i) => [t, () => { fxImpact('craft', spot(1, .8, 1), .6); sfx('build', null, .9, 1 + i * .15); CUT.gun.recoil(); }]),
      ...[2.75, 2.93, 3.11, 3.29].map((t, i) => [t, () => { const g = CUT.gun; if (!i) slam('craft', 4.5, .9); g.root.updateMatrixWorld(true); const a = g.muzzle(v3()), b = spot(9, [-.75, -.95, -.6, -.85][i], 4.5); g.recoil(); rayMesh(a, b, .06, 'craft', .2); flash(a, '#ffc27a', 34, .14, 8); burst(a, 6, { spd: [2, 7], dir: b.clone().sub(a).normalize(), spread: .3, life: [.08, .2], s0: .06, s1: .01, tile: 1, c: EL.craft.l2, hdr: 4, str: .12 }); sfx('gun', null, .7, .95 + i * .04); }])],
    flow(t, dt) { often(dt, 14, () => swirl(EL.craft.l, 1.2, 1, .04, { hdr: 4, str: .1 })); } },

  // drawn out, shaped, and thrown back as knives
  blood: { D: 4.2, hit: 2.6,
    keys: [[0, mix(PALM, { hx: .35, Lx: -1.2, Le: -1 })], [.9, mix(PALM, { hx: .3, Lx: -1.2, Le: -1 })], [1.5, mix(WIDE, { up: .1 })], [2.2, mix(FLOAT, WIDE, { up: .45, hx: -.45 })], [2.45, mix(FLOAT, { Lx: -1.3, Lz: -.4, Le: -1.3, cx: .3, hx: .2, up: .4 })], [2.6, mix(FLOAT, WIDE, { up: .5, cx: -.3 })], [3.4, mix(FLOAT, WIDE, { up: .4, cx: -.25 })], [3.9, mix(HERO, { hx: .14 })], [4.2, mix(HERO, { hx: .14 })]],
    shots: [[0, [.5, 1.7, 1.5, 1.35], [.25, 1.6, 1.45, 1.35], 40], [1, [-.7, 4, .5, 1.3], [.05, 3.9, .6, 1.5], 50], [2.52, [.1, 3.8, .4, 1.5], [.35, 5.2, .8, 1.5], 54]],
    ev: [[.3, () => { const q = spot(.6, .3, 1.35); fxImpact('blood', q, .5); sfx('blood_c', null, .9); }],
      [.9, () => { sfx('blood_c', null, 1, .7); runeCircle(PV.pos, EL.blood.c, 2.4, 3); for (let i = 0; i < 7; i++) { const a = i * .898; addProp(plain(LOOK.blob()), PV.pos, (o, dt) => { const t = CUT.t, g = ease(clamp(o.t / .6, 0, 1)), k = Math.pow(clamp((t - 2.25) / .3, 0, 1), 2), r = 1.5 * g * (1 - k); o.m.root.position.copy(spot(r, a + o.t * 2.6, 1.3 + Math.sin(t * 3 + i) * .35)); o.m.root.scale.setScalar(Math.max(.001, .8 * g * (1 - k))); if (t < 2.5) often(dt, 10, () => fxTrail('blood', o.m.root.position, _n.set(0, 0, 0), .8)); }); } }],
      [2.6, () => { slam('blood', 5, 1.2); fxImpact('blood', spot(0, 0, 1.6), 2); crown('blood', 1.9, 11, 1.4, 1.45); crown('blood', 2.8, 12, 2.3, 1.4); decal(PV.pos, 2.8, 'blood', 4); }]],
    flow(t, dt) { if (t > .3 && t < 1) { const q = spot(.6, .3, 1.35); often(dt, 40, () => P(q.x + rnd(-.1, .1), q.y, q.z + rnd(-.1, .1), rnd(-.2, .2), rnd(.4, 1.2), rnd(-.2, .2), .8, .07, .02, 14, EL.blood.l, 1, { hdr: 1.5, add: .3 })); } often(dt, 30, () => swirl(EL.blood.l, 1.3, 14, .06, { hdr: 1.5, add: .3 })); holdLight(CUT, spot(1, .4, 1.2), EL.blood.c, 16, 7); } }
};
// the magic hands get bored and turn on their owner. Then two very big ones clap
CUTS.tickle = { D: 4.6, hit: 2.95,
  keys: [[0, mix(HERO, { hx: -.12 })], [.95, mix(HERO, { hx: .1 })],
    ...[1.1, 1.3, 1.5, 1.7, 1.9, 2.1].map((t, i) => [t, i % 2 ? { cx: .34, hx: .1, up: -.12, cz: .12, Lx: -.5, Lz: -.35, Le: -1.7, Rz: -.5 } : { cx: -.3, hx: -.35, up: -.02, cz: -.12, Lx: -.5, Lz: -.3, Le: -1.6, Rz: -.4 }]),
    [2.45, { cx: .1, hx: .1, Lz: .5 }], [2.75, mix(BOTH, { Rz: -1, Lz: 1, up: .05 })], [2.95, mix(BOTH, { Rz: -.35, Lz: .35, up: .14 })], [3.7, mix(BOTH, { Rz: -.5, Lz: .5, up: .06 })], [4.2, mix(HERO, { hz: .14 })], [4.6, mix(HERO, { hz: .14 })]],
  shots: [[0, [.35, 3.1, 1.1, 1.3], [.15, 2.8, 1.15, 1.35], 46], [1, [-.35, 3.2, .8, 1.25], [.3, 2.9, .9, 1.3], 46], [2.3, [0, 4.8, .4, 1.9], [.3, 5.8, .7, 2], 56]],
  ev: [[.1, () => { sfx('tickle_c', null, .8); for (const i of [0, 1]) handMove(PV, i, .85, (k, D, W) => { const s = i ? -1 : 1, bump = Math.abs(Math.sin(k * 9.4)); D.p.copy(W.chest).addScaledVector(W.f, .75).addScaledVector(W.r, s * (.3 + bump * .4)); D.f = v3(0, .35, 0).addScaledVector(W.r, -s); D.n = v3(0, -1, 0); D.pose = 'fist'; D.wig = 0; D.s = 1; }); }],
    [.95, () => { sfx('giggle', null, 1); for (const i of [0, 1]) handMove(PV, i, 1.4, (k, D, W) => { const s = i ? -1 : 1; D.p.copy(W.chest).addScaledVector(W.r, s * (.72 + Math.sin(T * 17 + i * 2) * .05)).addScaledVector(W.f, .22); D.p.y += -.12 + Math.sin(T * 13 + i * 3) * .14; D.f = W.r.clone().multiplyScalar(-s).addScaledVector(W.f, -.25); D.n = v3(0, -1, 0).addScaledVector(W.f, -.3); D.pose = 'claw'; D.wig = 1.2; D.s = 1; }); }],
    ...[1.05, 1.25, 1.45, 1.65, 1.85, 2.05].map(t => [t, () => haPop({ pos: PV.pos })]), [1.6, () => sfx('giggle', null, 1, 1.12)],
    [2.1, () => { sfx('wake', null, .5, 1.8); for (const s of [1, -1]) { const dur = 2.3; looseHand(s, dur, (k, h) => {
      const t = k * dur, up = ease(clamp(t / .5, 0, 1)), clap = Math.pow(clamp((t - .55) / .3, 0, 1), 3), open = ease(clamp((t - 1.05) / .4, 0, 1)), out = clamp((dur - t) / .3, 0, 1), wide = lerp(lerp(3.6, .42, clap), 2.5, open);
      const f = v3(Math.sin(FACE), 0, Math.cos(FACE)), r = v3(-f.z, 0, f.x), q = spot(1.5, Math.PI, lerp(-2.6, 2.5, up)); h.g.position.copy(q).addScaledVector(r, s * wide);
      handTurn(h.g.quaternion, v3(0, 1, 0).addScaledVector(r, s * .25 * open), r.clone().multiplyScalar(-s).lerp(f, open)); h.g.scale.setScalar(Math.max(.001, 2.9 * out)); h.pose(clap > .5 && open < .3 ? 'flat' : 'open', open * .7); }, handStyle()); } }],
    [2.95, () => { slam('tickle', 5, 1.1); const q = spot(1.3, Math.PI, 3.4); fxImpact('tickle', q, 1.8); burst(q, 50, { spd: [2, 7], life: [1, 1.8], s0: .16, s1: .1, tile: 8, c: EL.tickle.l2, c2: EL.tickle.l, hdr: 1.3, add: .2, grav: 3, drag: 1.5, spin: 5 }); }]],
  flow(t, dt) { often(dt, 34, () => swirl(Math.random() < .5 ? EL.tickle.l : EL.tickle.l2, 1.5, 9, .12)); holdLight(CUT, spot(1.2, .5, 1.2), EL.tickle.c, 12, 7); } };
const pbrOnce = () => lkMat('pkRock', () => pbr('rock', '#b59a7c'));

// ---- running a scene
function startCut(k) {
  endCut(); if (!PV.m || !CUTS[k]) return;
  Object.assign(CUT, { on: true, k, t: 0, i: 0, before: new Set(live), pace: 1, freeze: false, shown: false, tents: [], gun: null }); FX.dim = .28;
  CUT.ev = CUTS[k].ev.slice().sort((a, b) => a[0] - b[0]); $('pick').classList.add('away'); $('cutName').textContent = SCHOOLS[k].name; $('cut').style.setProperty('--el', EL[k].c); $('cut').classList.remove('named'); show('cut');
}
function endCut() {
  if (!CUT.on) return; CUT.on = false; CUT.pace = 1; W.bores = []; CUT.freeze = false; FX.dim = 1; FX.darkU = 0; MOON.show = 0; FX.lens = null;
  for (const o of CUT.props.splice(0)) { o.m.dispose(); scene.remove(o.m.root); }
  for (const L of live) if (!CUT.before.has(L)) L.dead = true;
  if (PV.hands) PV.hands.act = [null, null];
  CUT.before = null; if (PV.m) { PV.m.root.position.copy(PV.pos); PV.m.root.visible = true; PV.m.A.scene = null; PV.m.A.fight = false; } show('cut', false); $('pick').classList.remove('away');
}
// every frame. Returns what the wizard on stage should be doing, or null for just standing
function stepCut(dt) {
  if (CUT.on && (screenNow !== 'pick' || !PV.m)) endCut();
  if (!CUT.on) return null;
  const C = CUTS[CUT.k]; CUT.t += dt; const t = CUT.t; if (t >= C.D) { endCut(); return null; }
  if (RING.g) RING.g.visible = false;
  const p = poseAt(C.keys, t); PV.m.root.position.copy(PV.pos).add(_a.set(Math.sin(FACE) * p.dz + Math.cos(FACE) * p.dx, 0, Math.cos(FACE) * p.dz - Math.sin(FACE) * p.dx));
  while (CUT.i < CUT.ev.length && t >= CUT.ev[CUT.i][0]) CUT.ev[CUT.i++][1]();
  C.flow(t, dt); for (const o of CUT.props) { o.t += dt; o.step(o, dt); }
  if (!CUT.shown && t >= C.hit) { CUT.shown = true; $('cut').classList.add('named'); }
  return { freeze: CUT.freeze ? 1 : 0, emo: { pose: cutPose, p, v: p.w * Math.min(1, t * 6 + .2) * Math.min(1, (C.D - t) * 5), t } };
}
// places the camera for the scene. Walls push it closer, so any arena will do
function cutCamera(asp) {
  if (!CUT.on || calm.matches) return 0;
  const S = CUTS[CUT.k].shots; let i = 0; while (i < S.length - 1 && CUT.t >= S[i + 1][0]) i++;
  const [t0, a, b, fov] = S[i], t1 = S[i + 1] ? S[i + 1][0] : CUTS[CUT.k].D, k = 1 - Math.pow(1 - clamp((CUT.t - t0) / (t1 - t0), 0, 1), 2), m = n => lerp(a[n], b[n], k), far = asp < .8 ? 1.45 : 1;
  const look = spot(0, 0, m(3)), eye = spot(m(1) * far, m(0), m(2)), f = ray(look, eye, .2); eye.lerpVectors(look, eye, Math.max(.35, f < 1 ? f - .04 : 1));
  camera.position.copy(eye); camera.lookAt(look); camP.copy(eye); camL.copy(look); return fov;
}

// the resting camera: from which side, and how close, the wizard can be seen from head to foot in this arena
const VIEW = { a: .62, far: 1, t: 0 };
function clearView(D) {
  if (T < VIEW.t && T > VIEW.t - 1) return VIEW;
  VIEW.t = T + .5;
  const seen = a => { const eye = v3(PV.pos.x + Math.sin(a) * D, PV.pos.y + 1.15, PV.pos.z + Math.cos(a) * D); return Math.min(...[.35, 1.1, 1.8].map(h => ray(v3(PV.pos.x, PV.pos.y + h, PV.pos.z), eye, .15))); };
  let best = seen(VIEW.a);
  if (best < 1) for (const a of [.62, .25, 1, -.15, -.5, 1.4, -.9]) { const s = seen(a); if (s > best + .02) { best = s; VIEW.a = a; } }
  VIEW.far = Math.max(.5, best < 1 ? best - .04 : 1);
  return VIEW;
}

// ---- the wizards on stage: one with a staff, one with a sword and one empty-handed, made once and then only swapped, so changing class costs nothing
const STAGE = new Map(), CLONES = [];
// on the class screen, whoever you are pointing at. On the weapon page of the wardrobe, whoever carries the weapon you just picked
const onStage = () => screenNow === 'pick' && SCHOOLS[PICK.look] ? PICK.look : screenNow === 'ward' && SCHOOLS[wardTab.look] ? wardTab.look : save.school;
const stageKey = k => save.skin + (CARRIED[k] || HELD[k] ? ' ' + k : ' staff');
function stageWizard(k) {
  const key = stageKey(k); if (STAGE.has(key)) return STAGE.get(key);
  for (const [q, m] of STAGE) if (!q.startsWith(save.skin + ' ') && m !== PV.m) { m.dispose(); STAGE.delete(q); }
  const m = makeWizard(save.skin, null, k); if (HELD[k]) HELD[k](m); STAGE.set(key, m); return m;
}
// the Chronomancer's other selves
function takeClone() { let o = CLONES.find(q => !q.busy && q.skin === save.skin); if (!o) { o = makeWizard(save.skin, EL.time.c, false); o.skin = save.skin; o.U.uRim.value.set(EL.time.c).multiplyScalar(2.2); o.gone = o.dispose; o.dispose = () => { scene.remove(o.root); o.busy = false; }; CLONES.push(o); } o.busy = true; return o; }
// away while the match is on, but kept: building them all again took a tenth of a second each, every time you came back to the lobby
function restStage() {
  if (PV.m) PV.m.root.visible = false;
  for (const o of CLONES) if (o.busy) o.dispose();
  PV.m = null;
  PV.key = '';
}
// made ahead of time while you look round the lobby. Returns true while there is more to do
function readyStage() {
  for (const k of ['fire', ...Object.keys(CARRIED), ...Object.keys(HELD)]) if (!STAGE.has(stageKey(k))) { const m = stageWizard(k); prime(m.root); return true; }
  for (const o of CLONES) if (o.skin !== save.skin && !o.busy) { o.gone(); CLONES.splice(CLONES.indexOf(o), 1); return true; }
  if (CLONES.length < 3) { const L = CLONES.length, o = takeClone(); for (const q of CLONES) if (q !== o) q.busy = false; prime(o.root); o.busy = false; return CLONES.length > L; }
  if (!readyStage.p) { readyStage.p = 1; const g = new THREE.Group(); g.add(planetMesh(), LOOK.blob()); for (const r of G.rock) { const o = new THREE.Mesh(r, pbrOnce()); o.castShadow = true; g.add(o); } prime(g); return true; }
  return false;
}

// ---- getting the scenes ready
// The first time the graphics card meets a new kind of effect it can stop for a tenth of a second or more. So each scene's moments are run
// through once beforehand, one at a time and out of sight, and what they make is sent to the graphics card while you look around
const READY = { done: new Set(), k: '', i: 0, cut: null, want: '', t: 0, wait: 0 };
// what scenes only make as they run, so running through their moments would miss it
function sceneExtras() {
  const g = new THREE.Group();
  g.add(flowRing(1, .05, '#ffffff', '#ffffff', 0, 1), flowRing(1, .05, '#ffffff', '#ffffff', 0, 0));
  g.add(new THREE.Mesh(ribbonGeo(4), threadMat('#ffffff')));
  g.add(new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), pageMat(), 1));
  for (const k of ['paper', 'paint']) g.add(...SHOW[k]());
  return g;
}
// one more piece of class k's scene. Returns false once there is nothing left to do
function readyCut(k) {
  if (READY.done.has(k)) return false;
  if (READY.k !== k) Object.assign(READY, { k, i: 0, cut: { on: true, k, t: 0, i: 0, props: [], before: new Set(), pace: 1, hide: false, freeze: false, shown: false, tents: [], gun: null, pins: null, cut: 0, shot: 0 } });
  const ev = CUTS[k].ev.slice().sort((a, b) => a[0] - b[0]), e = ev[READY.i++];
  if (e) dryMoment(k, e);
  if (READY.i >= ev.length) { READY.done.add(k); READY.k = ''; }
  return true;
}
function dryMoment(k, e) {
  const real = Object.assign({}, CUT), pv = PV.m, fx = Object.assign({}, FX), moon = MOON.show, bores = W.bores, m = stageWizard(k), at = m.root.position.clone(), seen = m.root.visible, wasCast = m.cast, scn = m.A.scene, combo = m.A.combo;
  const lists = [zones, live, guards, domes, curtains, W.temp, W.holes, W.cor, fields, CHARGES, EATERS, PUDS, DOORS, FX.waves], was = lists.map(l => l.length), old = new Set(scene.children), box = new THREE.Group();
  Object.assign(CUT, READY.cut, { t: e[0], props: [] });
  PV.m = m;
  m.root.position.copy(ROOM.c);
  m.root.updateMatrixWorld(true);
  m.cast = () => { };
  W.bores = [];
  DRY.on = true;
  try { e[1](); for (let i = was[0]; i < zones.length && i < was[0] + 60; i++) if (zones[i].at) { zones[i].at = -1; zones[i].step(0); } } catch (x) { console.warn('scene', k, e[0], x); }
  DRY.on = false;
  const props = CUT.props;
  Object.assign(READY.cut, CUT);
  Object.assign(CUT, real);
  lists.forEach((l, i) => { l.length = Math.min(l.length, was[i]); });
  for (const o of scene.children.slice()) if (!old.has(o) && o !== m.root) box.add(o);
  Object.assign(FX, fx);
  MOON.show = moon;
  W.bores = bores;
  PV.m = pv;
  m.cast = wasCast;
  m.A.scene = scn;
  m.A.combo = combo;
  m.root.position.copy(at);
  m.root.visible = seen;
  for (const p of props) if (!box.children.includes(p.m.root)) p.m.dispose();
  if (!box.children.length) return;
  prime(box, () => { for (const p of props) p.m.dispose(); box.traverse(q => { if (q.geometry && q.geometry.own) q.geometry.dispose(); if (q.material && q.material.own) q.material.dispose(); }); });
  UNSEEN[UNSEEN.length - 1].scene = k;
}
// while you look around: the class you are pointing at first, then the one you have, then the rest
function readyCuts() {
  if (!READY.shared) { READY.shared = true; prime(sceneExtras()); return true; }
  const k = [PICK.look, READY.k, save.school, ...pickKeys()].find(q => CUTS[q] && !READY.done.has(q));
  return k ? readyCut(k) : false;
}
// starts the scene as soon as it is ready. That is at once, unless you were very quick to choose
function playCut(k) {
  endCut();
  if (READY.done.has(k) && !UNSEEN.some(q => q.scene === k)) { startCut(k); return; }
  READY.want = k;
  READY.wait = performance.now();
}
function waitForCut() {
  const k = READY.want, late = performance.now() - READY.wait > 2500, i = UNSEEN.findIndex(q => q.scene === k);
  if (!late && !READY.done.has(k)) { readyCut(k); return; }
  if (!late && i >= 0) { UNSEEN.unshift(...UNSEEN.splice(i, 1)); peekNext(); return; }
  READY.want = '';
  startCut(k);
}

// ---- the screen itself
const PICK = { look: '', sig: '', t: 0 };
const pickKeys = roleKeys;
const portrait = k => PORTRAIT[k] ? `<img src="${PORTRAIT[k]}" alt="" draggable="false">` : icon(SCH_ICON[k], k);
const pickTile = k => `<button class="pt" data-s="${k}" style="--el:${EL[k].c};--dk:${EL[k].dk}"><span class="face">${portrait(k)}</span><b>${SCHOOLS[k].name}</b><span class="who"></span></button>`;
function buildPick() {
  $('pkGrid').innerHTML = byRole(pickTile) + '<button class="pt any" data-s="?" style="--el:#ff8fd0;--dk:#5a2145"><span class="face">?</span><b>Random</b><span class="who"></span></button>';
}
// changing class between rounds, from the shop. on: this screen is open for that. sel: the class picked so far, which changes nothing until it is confirmed.
// want, n: what a guest has asked the host for, and in which phase
const SWAP = { on: false, sel: '', want: '', n: -1 };
// the host choosing for a computer wizard, from the lobby. id: which one, or 0
const FOR_BOT = { id: 0 };
const botRow = () => FOR_BOT.id && MS && isHost() && MS.ph === 'lobby' ? MS.ps.find(r => r[0] === FOR_BOT.id && r[5]) : null;
function openBotPick(id) { FOR_BOT.id = id; if (botRow()) openPick(); else FOR_BOT.id = 0; }
function setBotClass(k) {   // '?' lets the game choose again
  const r = botRow();
  if (!r || NOT_FOR_BOTS.includes(k)) { sfx('no'); return; }
  if (k === '?') { BOT_CLASS.delete(r[0]); r[3] = botSchool(r[2]); } else { BOT_CLASS.set(r[0], k); r[3] = k; }
  fillBots();
  lookAt(r[3]);
  setPreview();
  drawPick();
  sfx('ui');
}
const pickNow = () => { const r = botRow(); return SWAP.on ? SWAP.sel : r ? r[3] : save.school; };
const swapPending = () => !!SWAP.want && !!MS && SWAP.n === MS.n;
function openSwap() {
  if (!me || !MS || MS.ph !== 'shop' || swapPending() || phLeft < 2) return;
  letGo();
  readyFlag = false;
  SWAP.sel = me.school;
  openPick(true);
}
function drawSwap() {
  const on = SWAP.on, other = on && SWAP.sel !== me.school;
  $('pick').classList.toggle('swap', on);
  const bot = botRow();
  show('pkNote', on || !!bot);
  $('pick').classList.toggle('forbot', !!bot);
  if (bot) setT('pkNote', `Choosing a class for ${bot[1]}, a computer wizard. Random lets the game decide`);
  show('pkKeep', other);
  setT('pkBack', !on ? 'Done' : other ? 'Switch to ' + SCHOOLS[SWAP.sel].name : 'Back to the shop');
  if (!on) return;
  setT('pkKeep', 'Stay ' + SCHOOLS[me.school].name);
  setT('pkNote', `Switching starts you over: no spells, no upgrades and ${START_GOLD} gold. Next round in ${mmss(phLeft)}`);
}
function confirmSwap() {
  const k = SWAP.sel;
  if (k === me.school || !canTake(k, row(me.id))) { closePick(); return; }
  closePick();
  if (isHost()) {
    row(me.id)[3] = k;
    syncRoster();
    pushRoster();
    return;
  }
  SWAP.want = k;
  SWAP.n = MS.n;
  drawShop();
}
// my new wizard is here
function classChanged() {
  SWAP.want = '';
  save.school = me.school;
  persist();
  barSig = '';
  if (screenNow !== 'shop') return;
  drawShop();
  $('cards').scrollTop = 0;
  sfx(me.school + '_c', null, .7);
}
function openPick(swap) { SWAP.on = swap === true; audioStart(); sfx('ui'); setScreen('pick'); setPreview(); PICK.look = PICK.sig = ''; lookAt(pickNow()); drawPick(); drawSwap(); const b = $('pkGrid').querySelector(`[data-s=${pickNow()}]`); if (b) { b.focus({ preventScroll: true }); const G = $('pkGrid'); G.scrollTop += b.getBoundingClientRect().top - G.getBoundingClientRect().top - G.clientHeight / 2; } }
function closePick() {
  READY.want = ''; endCut(); sfx('ui');
  if (SWAP.on) { SWAP.on = false; show('book', false); setScreen('shop'); setPreview(); drawShop(); return; }
  FOR_BOT.id = 0; setScreen('lobby'); if (rosterLate) syncRoster(true); drawLobby(); setPreview();
}
// the words on the left follow whichever portrait you are pointing at
function lookAt(k) {
  if (PICK.look === k) return; PICK.look = k; if (screenNow === 'pick' && !CUT.on && k !== '?') { setPreview(); if (T > (PICK.fx || 0)) { PICK.fx = T + .2; PV.m.cast('off'); runeCircle(PV.pos, EL[k].c, 1.7, .8); } } const any = k === '?', C = SCHOOLS[k], P = $('pick'); P.style.setProperty('--el', any ? '#ff8fd0' : EL[k].c);
  $('pkName').textContent = any ? 'Random' : C.name; $('pkBlurb').textContent = any ? 'Let the leylines decide.' : C.blurb;
  $('pkTraits').textContent = any ? '' : [roleText(k), BASE_HP + (C.hp || 0) + ' health', C.spd ? '+' + Math.round((C.spd - 1) * 100) + '% speed' : 'Normal speed', (C.dashes || 1) + (C.dashes > 1 ? ' dashes' : ' dash')].join(' · ');
  $('pkStart').innerHTML = any ? '' : C.start.map(s => `<span>${spellIcon(s)}${SPELLS[s].name}</span>`).join('');
}
// who has chosen what, kept up to date as friends change their minds
function drawPick() {
  const L = MS ? MS.ps.filter(r => !r[5] || botRow()).map(r => [r[10] === NET.id && SWAP.on ? pickNow() : r[3], r[10] === NET.id ? 'You' : r[1], r[10] === NET.id]) : [], sig = JSON.stringify(L); if (sig === PICK.sig) return; PICK.sig = sig;
  for (const b of $('pkGrid').querySelectorAll('.pt')) { const k = b.dataset.s, on = k === pickNow(); b.classList.toggle('on', on); b.classList.toggle('gone', SWAP.on && k !== '?' && !canTake(k, row(me.id)) || !!botRow() && NOT_FOR_BOTS.includes(k)); b.setAttribute('aria-pressed', on); b.querySelector('.who').innerHTML = L.filter(q => q[0] === k).map(q => `<i class="${q[2] ? 'me' : ''}">${esc(q[1])}</i>`).join(''); }
}
function stepPick(dt) {
  if (screenNow !== 'pick') { READY.want = ''; return; }
  if (FOR_BOT.id && !botRow()) { closePick(); return; }   // somebody real took its place
  if (SWAP.on && phLeft < 1.5) { closePick(); return; }   // out of time: you stay as you are
  if (T > PICK.t) { PICK.t = T + .25; drawPick(); if (SWAP.on) drawSwap(); }
  if (READY.want) { waitForCut(); return; }
  if (CUT.on) PICK.quiet = T + .8; else if (rosterLate && T > (PICK.quiet || 0)) syncRoster(true);
}
function chooseClass(k) {
  if (FOR_BOT.id && screenNow === 'pick') { setBotClass(k); return; }
  if (!SCHOOLS[k]) return;
  if (SWAP.on) { if (!canTake(k, row(me.id))) { sfx('no'); return; } SWAP.sel = k; lookAt(k); setPreview(); drawPick(); drawSwap(); sfx('ui'); playCut(k); return; }
  if (MS && MS.ph !== 'lobby') return;
  save.school = k; persist(); if (isHost()) { const r = MS.ps.find(q => q[10] === NET.id); r[3] = k; fillBots(); }
  if (screenNow === 'pick') { lookAt(k); setPreview(); drawPick(); sfx('ui'); PICK.quiet = T + .8; playCut(k); } else { setPreview(); sfx(k + '_c', null, .7); drawLobby(); previewFx(); }
}
buildPick(); $('drGrid').innerHTML = byRole(pickTile); setT('cutSkip', IS_TOUCH ? 'Tap to skip' : 'Click to skip');
for (const id of ['tA', 'tB']) {
  $(id).addEventListener('click', e => { const b = e.target.closest('[data-bot]'); if (b) openBotPick(+b.dataset.bot); });
  $(id).addEventListener('keydown', e => { const b = e.target.closest('[data-bot]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openBotPick(+b.dataset.bot); } });
}
$('schools').addEventListener('click', e => { if (e.target.closest('button')) openPick(); });
$('pkGrid').addEventListener('click', e => { const b = e.target.closest('.pt'); if (!b) return; const k = b.dataset.s; chooseClass(k === '?' && !FOR_BOT.id ? pick(pickKeys().filter(q => q !== pickNow() && (!SWAP.on || canTake(q, row(me.id))))) : k); });
$('pkGrid').addEventListener('pointerover', e => { const b = e.target.closest('.pt'); if (b && e.pointerType === 'mouse') lookAt(b.dataset.s); });
$('pkGrid').addEventListener('pointerleave', () => lookAt(pickNow()));
$('pkGrid').addEventListener('focusin', e => { const b = e.target.closest('.pt'); if (b) lookAt(b.dataset.s); });
$('pkBack').onclick = () => { if (SWAP.on) confirmSwap(); else closePick(); }; $('pkKeep').onclick = closePick; $('shClass').onclick = openSwap; $('pkAgain').onclick = () => { lookAt(pickNow()); setPreview(); playCut(pickNow()); }; $('pkBook').onclick = () => { sfx('ui'); BOOK.k = SCHOOLS[PICK.look] ? PICK.look : pickNow(); drawBook(); show('book'); };
$('cut').addEventListener('pointerdown', e => { e.preventDefault(); endCut(); });
addEventListener('keydown', e => {
  if (screenNow !== 'pick' || !$('book').classList.contains('hide') || !$('pause').classList.contains('hide')) return;
  if (CUT.on) { if (['Escape', 'Enter', 'Space'].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) endCut(); } return; }
  if (e.code === 'Escape') { e.stopImmediatePropagation(); closePick(); return; }
  // left and right read straight across the screen, from one group into the next
  const L = [...$('pkGrid').querySelectorAll('.pt')].map(b => [b, b.getBoundingClientRect()]).sort((p, q) => Math.abs(p[1].top - q[1].top) > 8 ? p[1].top - q[1].top : p[1].left - q[1].left).map(q => q[0]), i = L.indexOf(document.activeElement), step = { ArrowLeft: -1, ArrowRight: 1 }[e.code], row = { ArrowUp: -1, ArrowDown: 1 }[e.code]; if (!step && !row) return; e.preventDefault();
  if (i < 0) { L[0].focus(); return; } if (step) { L[(i + step + L.length) % L.length].focus(); return; }
  // up and down: the nearest portrait in the next row that way
  const a = L[i].getBoundingClientRect(), R = L.map(b => [b, b.getBoundingClientRect()]).filter(([, r]) => (r.top - a.top) * row > 8); if (!R.length) return;
  R.sort((p, q) => Math.abs(p[1].top - a.top) - Math.abs(q[1].top - a.top) || Math.abs(p[1].left - a.left) - Math.abs(q[1].left - a.left)); R[0][0].focus();
}, true);
