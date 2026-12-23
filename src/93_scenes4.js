// ============================================================ CLASS SELECT SCENES for the Gastromancer, Maestro, Venomancer and Seamstress. How a scene works is at the top of 92_select.js
const ahead = () => v3(Math.sin(FACE), 0, Math.cos(FACE));
const wrist = i => PV.m.arms[i].E.getWorldPosition(v3());

// a small pot, a good stir, a taste. Then lunch for forty arrives from above
const STIR = a => ({ cx: .34, hx: .34, up: -.06, cy: Math.sin(a) * .16, Rx: -1.05 + Math.cos(a) * .22, Rz: .12 + Math.sin(a) * .3, Re: -.45, tilt: 1.5 + Math.cos(a) * .2, side: Math.sin(a) * .3, Lx: -.5, Lz: .5, Le: -.9 });
CUTS.food = { D: 4.8, hit: 3.05,
  keys: [[0, STIR(0)], ...[.2, .4, .6, .8, 1, 1.2].map((t, i) => [t, STIR((i + 1) * 1.57)]), [1.5, { hx: -.1, cx: -.05, Lx: -2.1, Lz: -.35, Le: -1.6, Rx: -.4 }], [1.85, { hx: -.25, cx: -.1, Lx: -2.15, Lz: -.35, Le: -1.7, Rx: -.4 }], [2.1, { hx: .1, Lx: -.2, Lz: .5, Le: -.6 }], [2.45, mix(BOTH, { up: .02 })], [2.95, mix(BOTH, { up: .1, cx: -.26 })], [3.05, mix(WIDE, { up: -.18, l0: -.4, l1: .3, k0: .6, k1: .5, cx: .1 })], [3.8, mix(WIDE, { up: -.02 })], [4.3, mix(HERO, { hz: .12 })], [4.8, mix(HERO, { hz: .12 })]],
  shots: [[0, [.8, 3.4, 1.7, 1.02], [.5, 3, 1.55, 1.08], 44], [1.35, [.2, 1.8, 1.5, 1.45], [-.05, 1.6, 1.5, 1.48], 42], [2.2, [-.4, 4.4, .4, 1.6], [.35, 5.7, .8, 1.9], 56]],
  ev: [[0, () => {
    const p = bigPot(.5), q = spot(.95, .12);
    p.children[p.children.length - 1].visible = false;   // no lid while it is being stirred
    sfx('food_c', null, .7);
    addProp(plain(p), q, o => { o.m.root.scale.set(.5, .42, .5).multiplyScalar(Math.max(.001, 1 - clamp((CUT.t - 2.2) * 4, 0, 1))); });
  }],
  ...[.35, .75, 1.1].map((t, i) => [t, () => { sfx('food_i', null, .45, 1.2 + i * .1); const q = spot(.95, .12, .55); burst(q, 7, { spd: [.6, 1.8], up: 2.4, life: [.5, .9], s0: .07, s1: .04, tile: 14, c: [.95, .4, .1], c2: [1, .85, .5], add: .1, grav: 8 }); }]),
  [1.85, () => { sfx('heal', null, .7); haWord({ pos: v3(PV.pos.x, PV.pos.y - .1, PV.pos.z) }, 'MMM!', '#ffd23c', '#8a2f12'); }],
  [2.2, () => { sfx('food_c', null, 1); [burger, doughnut, cake, burger, doughnut, cake, doughnut].forEach((f, i) => { const g = f(), a = i * .898; addProp(plain(g), spot(1.7, a, .4), (o, dt) => { const up = ease(clamp((o.t - i * .05) / .6, 0, 1)), r = 1.75 + (i % 2) * .35, q = spot(r, a + o.t * 1.3, .3 + up * (1 + (i % 3) * .45) + Math.sin(o.t * 3 + i) * .08); o.m.root.position.copy(q); o.m.root.rotation.y += dt * 2; o.m.root.rotation.z = Math.sin(o.t * 2 + i) * .25; o.m.root.scale.setScalar(Math.max(.001, .27 * up)); }); }); }],
  [2.5, () => { const g = burger(), q = spot(3.5, Math.PI, .95); g.children.forEach(o => { o.castShadow = true; }); addProp(plain(g), q, o => { const k = clamp(o.t / .55, 0, 1), w = Math.max(0, 1 - (o.t - .55) * 2.4) * Math.sin((o.t - .55) * 22) * .16; o.m.root.position.y = q.y + (1 - k * k) * 14 + (k < 1 ? 0 : .35); o.m.root.scale.set(2.1 * (1 + (k < 1 ? 0 : w)), 2.1 * (1 - (k < 1 ? 0 : w)), 2.1 * (1 + (k < 1 ? 0 : w))); o.m.root.rotation.y = FACE; }); }],
  [3.05, () => { slam('food', 5, 1.1); fxImpact('food', spot(3, Math.PI, .6), 2); decal(PV.pos, 2.8, 'food', 4); burst(spot(1, Math.PI, 1), 40, { spd: [3, 8], up: 5, life: [.8, 1.5], s0: .16, s1: .1, tile: 8, c: [.35, .75, .15], c2: [.95, .85, .5], add: .05, grav: 9, spin: 9 }); }]],
  flow(t, dt) {
    if (t < 2.2) { const q = spot(.95, .12, .5); often(dt, 26, () => P(q.x + rnd(-.25, .25), q.y, q.z + rnd(-.25, .25), rnd(-.1, .1), rnd(.5, 1.1), rnd(-.1, .1), 1.2, .16, .6, 2, [1, .9, .75], .1, { add: .35, fin: .25 })); holdLight(CUT, spot(.95, .12, .3), EL.fire.c, 9, 4); }
    else { often(dt, 24, () => swirl(EL.food.l2, 1.6, 14, .05)); holdLight(CUT, spot(1.4, .5, 1.3), EL.food.c, 16, 8); }
  } };

// three taps for silence, the players rise, and the last chord brings the organ up through the floor
const TAP = { hx: .1, cx: .12, Rx: -1.5, Rz: -.1, Re: -.55, Lx: -1.2, Lz: .5, Le: -.7 };
CUTS.music = { D: 4.8, hit: 3.1,
  keys: [[0, mix(HERO, { hx: .3 })], [.3, mix(TAP, { Rx: -1.8 })], ...[.5, .85, 1.2].flatMap((t, i) => [[t, mix(TAP, { Rx: -1.32, hx: .16 })], [t + .17, mix(TAP, { Rx: -1.8, cy: (i - 1) * .1 })]]), [1.6, mix(WIDE, { hx: -.05, up: .02 })], [1.95, { cy: .5, hy: -.25, Rx: -2.1, Rz: -.7, Re: -.3, Lx: -.6, Lz: .3, Le: -.6 }], [2.3, { cy: -.5, hy: .25, Rx: -.8, Rz: .2, Re: -.4, Lx: -2.1, Lz: .8, Le: -.3 }], [2.65, mix(WIDE, { cx: .3, hx: .3, up: -.15, l0: -.3, k0: .5, k1: .5 })], [3.05, mix(BOTH, { up: .12 })], [3.8, mix(BOTH, { up: .08, Rz: -.8, Lz: .8 })], [4.3, mix(HERO, { hz: -.1 })], [4.8, mix(HERO, { hz: -.1 })]],
  shots: [[0, [.55, 2.1, 1.45, 1.4], [.25, 1.8, 1.4, 1.45], 42], [1.45, [.7, 5, .6, 1.4], [-.3, 4.7, .6, 1.5], 52], [2.95, [.05, 4.5, .35, 2], [.35, 6, .7, 2.3], 58]],
  ev: [...[.5, .85, 1.2].map((t, i) => [t, () => { sfx('tock', null, 1, 1 + i * .06); sfx('note', null, .5, 2); const q = tipNow(); soundRing(q, ahead(), .5 + i * .2, i % 2 ? EL.music.c2 : EL.music.c, .45); flash(q, EL.music.c, 24, .2, 6); }]),
    [1.45, () => { for (const k of [1, 1.25, 1.5]) sfx('note', null, .7, k); runeCircle(PV.pos, EL.music.c, 2.8, 3.2); [1.7, 2.35, 3.95, 4.6, 2.05, 4.25].forEach((a, i) => { const r = i > 3 ? 3.3 : 2.4; addProp(plain(ghostPlayer(i)), spot(r, a), o => { const up = ease(clamp((o.t - i * .08) / .7, 0, 1)); o.m.root.position.copy(spot(r, a, -1.8 * (1 - up) + .1 + Math.sin(o.t * 3 + i) * .06)); o.m.root.rotation.y = FACE + a + Math.PI; o.m.root.userData.bow.rotation.z = 1.2 + Math.sin(o.t * 15 + i) * .4; o.m.root.scale.setScalar(Math.max(.001, up)); }); }); }],
    ...[1.95, 2.3].map((t, i) => [t, () => { for (const k of [[.8333, 1, 1.25], [.9375, 1.125, 1.5]][i]) sfx('note', null, .8, k); shock(PV.pos, 4, i ? EL.music.c2 : EL.music.c, .6); }]),
    [2.1, () => METEOR_IN.fortissimo(null, spot(4.7, Math.PI), { delay: 1, r: 3 })],
    [3.1, () => { slam('music', 5.5, 1); sfx('organ', null, 1.6); const q = spot(3.4, Math.PI, 2.4); for (let i = 0; i < 4; i++) after(i * .09, () => soundRing(q, ahead(), 2.4, i % 2 ? EL.music.c2 : EL.music.c, .8)); for (let i = 0; i < 18; i++) musicBit(spot(rnd(1, 3.4), rnd(1.4, 4.9), rnd(.6, 3.2)), 2.2); }]],
  flow(t, dt) { if (t > 1.45) often(dt, 16, () => musicBit(spot(rnd(1.2, 2.8), rnd(6.283), rnd(.2, 2)), 1.4)); if (t > 1.5) often(dt, 30, () => swirl(pick(NOTE_COLS), 1.4, 14, .05)); holdLight(CUT, spot(1.3, .5, 1.4), t > 2.2 && t < 3 ? EL.music.c2 : EL.music.c, 15, 7); } };

// something is moving in the fog. It has more than one head
CUTS.venom = { D: 4.9, hit: 3.05,
  keys: [[0, mix(KNEEL, { Lx: -.9, Lz: .25, Le: -.25, cx: .36, hx: .3 })], [1.1, mix(KNEEL, { Lx: -.9, Lz: .25, Le: -.25, cx: .36, hx: .1 })], [1.6, { cx: .1, hx: .3, Lx: -1.3, Lz: .1, Le: -1.1 }], [2.1, mix(PALM, { cy: .15, hx: .1, Lx: -1.7 })], [2.9, mix(PALM, { cy: .1, Lx: -2.2, Lz: .3, hx: -.15 })], [3.05, mix(POINT, { cx: .16 })], [3.9, mix(POINT, { cx: .12 })], [4.4, mix(HERO, { hz: -.14, hx: .08 })], [4.9, mix(HERO, { hz: -.14, hx: .08 })]],
  shots: [[0, [.8, 3.4, .5, .98], [.45, 3, .45, 1.02], 46], [1.45, [.1, 2.6, 1.2, 1.35], [-.15, 3.2, .8, 1.5], 46], [2.2, [-.3, 5.2, .35, 2], [.3, 6.4, .6, 2.3], 58]],
  ev: [[0, () => { sfx('hiss', null, .9); decal(PV.pos, 2.6, 'venom', 5); for (let i = 0; i < 5; i++) { const g = LOOK.snake(); g.scale.setScalar(1.25); addProp(plain(g), PV.pos, (o, dt) => { const a = i * 1.257 + CUT.t * (1.1 + (i % 2) * .3), r = Math.max(.5, 1.7 - CUT.t * .28 + (i % 3) * .3), q = spot(r, a, .13); o.m.root.position.copy(q); o.m.root.lookAt(spot(r, a + .12, .13)); o.m.root.visible = CUT.t < 3; }); } }],
    [.7, () => sfx('hiss', null, .6, 1.3)],
    [1.6, () => { sfx('venom_c', null, 1); const q = spot(.6, .3, 1.4); fxImpact('venom', q, .5); }],
    [2.05, () => { const e = { id: -1, team: 0, pos: PV.pos, st: {} }; KIND.hydra({ e, sp: Object.assign({}, SPELLS.hydra, { dur: 2.8 }), rk: 1, pw: 1, own: false }, PV.pos, ahead(), spot(4.6, Math.PI)); }],
    [3.05, () => { slam('venom', 5.5, 1); sfx('hiss', null, 1.6, .7); fxImpact('venom', spot(1.9, Math.PI, .6), 1.8); for (const a of [1.5, 2.3, 4, 4.8]) after(rnd(.15), () => burst(spot(2.3, a, .2), 24, { spd: [.6, 2.2], up: 8, life: [.6, 1.1], s0: .2, s1: .05, tile: 14, c: EL.venom.l, c2: EL.venom.l2, add: .35, hdr: 1.4, grav: 14 })); }]],
  flow(t, dt) { often(dt, 24, () => { const q = spot(rnd(1.2, 3.4), rnd(6.283)); fogPuff(q.x, q.y - .3, q.z, .55); }); if (t > 1.6 && t < 3) { const q = spot(.6, .3, 1.5); often(dt, 60, () => gather(q, Math.random() < .6 ? EL.venom.l : EL.venom.l2, 1.3, 14, .06)); } holdLight(CUT, spot(1.3, -.4, .8), EL.venom.c, 15, 7); } };

// hanging on somebody else's strings. Then the scissors arrive
const LIMP = { up: .16, hx: .62, hz: .2, cx: .22, cz: .1, Rx: -1.5, Rz: -.55, Re: -1.1, Lx: -1.4, Lz: .6, Le: -1.2, l0: .1, l1: -.1, k0: .5, k1: .3 };
CUTS.thread = { D: 4.9, hit: 3.1,
  keys: [[0, LIMP], [.35, mix(LIMP, { hz: -.25, cz: -.12, Rx: -2.3, Re: -.4 })], [.6, mix(LIMP, { hz: .3, cz: .14, Rx: -1.2, Lx: -2.4, Le: -.4, l0: -.9, k0: 1.2 })], [.9, mix(LIMP, { hz: -.2, cz: -.1, Lx: -1, Rx: -2.2, l1: -.9, k1: 1.2 })], [1.2, mix(LIMP, { up: .2, hx: .7 })], [1.75, mix(LIMP, { up: .2, hx: -.2, Rx: -1.7, Lx: -1.7 })], [2, mix(KNEEL, { up: -.44, cx: .4, hx: .5, Rx: -.3, Lx: -.3, Lz: .5 })], [2.45, mix(KNEEL, { up: -.42, hx: -.1, cx: .15, Rx: -.5, Lx: -.5, Lz: .6, Rz: -.6 })], [3, mix(BOTH, { up: .06 })], [3.15, mix(WIDE, { up: .14, Rx: -1.4, Lx: -1.4, Re: -.1, Le: -.1 })], [3.9, mix(WIDE, { up: .06, Rx: -1.3, Lx: -1.3, Re: -.15, Le: -.15 })], [4.4, mix(HERO, { hz: .1 })], [4.9, mix(HERO, { hz: .1 })]],
  shots: [[0, [.4, 3.6, .9, 1.45], [.1, 3.2, 1, 1.5], 48], [1.4, [-.3, 4.4, 1.5, 2.15], [-.15, 4, 1.3, 1.9], 50], [2.1, [.5, 2.4, .5, .9], [.3, 2.8, .6, 1.1], 46], [2.95, [.05, 4.2, .4, 1.6], [.35, 5.6, .75, 1.7], 54]],
  ev: [[0, () => { sfx('zip', null, .5, .8); }], ...[.35, .6, .9].map((t, i) => [t, () => sfx('thread_c', null, .6, .8 + i * .1)]),
    [1.5, () => { const g = shears(), q = spot(.15, 0, 2.95); sfx('thread_i', null, .7, .6); addProp(plain(g), q, o => { const k = o.t, inn = ease(clamp(k / .25, 0, 1)), shut = Math.pow(clamp((k - .3) / .1, 0, 1), 2), out = clamp((k - .75) / .35, 0, 1), f = v3(Math.cos(FACE), 0, -Math.sin(FACE)); g.position.copy(q).addScaledVector(f, -1.5 - (1 - inn) * 3 - out * 4); g.lookAt(_a.copy(g.position).add(f)); g.scale.setScalar(.72); g.userData.open(.75 * (1 - shut)); g.visible = out < 1; }); }],
    [1.88, () => { sfx('snip', null, 1.7); const q = spot(.15, 0, 2.95); flash(q, '#ffffff', 60, .25, 9); burst(q, 26, { spd: [2, 7], life: [.2, .5], s0: .05, s1: .01, tile: 1, c: [1, 1, 1], c2: EL.thread.l, hdr: 5, str: .14 }); CUT.cut = T; if (!calm.matches) shakeAt(PV.pos, .3); }],
    [2.02, () => { sfx('land', null, 1.2, .7); fxImpact('thread', spot(0, 0, .15), .6); shock(PV.pos, 2.2, EL.thread.c, .4); }],
    [2.45, () => { sfx('zip', null, 1, 1.1); CUT.pins = []; for (let i = 0; i < 9; i++) { const a = lerp(1.35, 4.93, i / 8), r = 2.7 - Math.abs(i - 4) * .06, h = 1.9 - Math.abs(i - 4) * .17, n = new THREE.Mesh(needleGeo(), steelN()); n.castShadow = true; n.rotation.set(Math.PI / 2, 0, 0); CUT.pins.push(spot(r, a, h * 1.36)); addProp(plain(n), spot(r, a), o => { const k = clamp((o.t - i * .03) / .42, 0, 1); o.m.root.position.copy(spot(r, a, h * .8 + (1 - k * k) * 9)); o.m.root.scale.set(4.2, 4.2, h * 1.35); if (k >= 1 && !o.hit) { o.hit = 1; fxImpact('thread', spot(r, a, .1), .45); sfx('thread_i', null, .35, 1 + i * .05); } }); } }],
    [3.1, () => { slam('thread', 5, 1); fxImpact('thread', spot(0, 0, 1.4), 1.6); decal(PV.pos, 2.6, 'thread', 4); }]],
  flow(t, dt) {
    const up = i => spot(.28 * (i - 1.5), Math.PI / 2, 6);
    if (t < 1.88) [wrist(0), wrist(1), spot(0, 0, 1.95 + (PV.m.root.position.y - PV.pos.y)), spot(-.12, 0, 1.1)].forEach((p, i) => line3('cut:' + i, up(i), p, { w: .02, c: '#fff0e6', wob: .02 }));
    else if (T - CUT.cut < .5) for (let i = 0; i < 4; i++) { const k = (T - CUT.cut) / .5, a = up(i), b = spot(.28 * (i - 1.5), Math.PI / 2, 2.95 + k * 2.6); line3('cut:' + i, a, b, { w: .02, c: '#fff0e6', wob: .3, curl: .15 }); }
    if (CUT.pins && t > 2.95 && t < 4.6) CUT.pins.forEach((p, i) => { const k = clamp((t - 2.95) * 7, 0, 1), a = wrist(i < 4 ? 1 : 0); line3('pin:' + i, a, a.clone().lerp(p, k), { w: .024, wob: .04, sag: .1, g: .4 }); });
    often(dt, 16, () => swirl(Math.random() < .5 ? EL.thread.l : EL.thread.l2, 1.3, 14, .045));
    holdLight(CUT, spot(1.2, .5, 1.3), EL.thread.c, 13, 7);
  } };
