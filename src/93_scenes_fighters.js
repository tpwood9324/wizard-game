// ============================================================ CLASS SELECT SCENES for the Runefist, the Dragoon and the Werewolf. How a scene works is at the top of 92_select.js
// While PV.m.A.fight is set, the body uses its own fighting moves (STANCE, in 66_fighters.js) on top of the poses here
const sceneAct = (n, d, i = 0) => setAct({ model: PV.m }, n, d, i);


// a boulder falls out of the sky. Left, right, left, right, and then there is no boulder
CUTS.fist = { D: 4.9, hit: 3.1,
  keys: [[0, mix(KNEEL, { hx: .45, cx: .4 })], [.7, mix(KNEEL, { hx: .4, cx: .35, up: -.44 })], [1.1, { hx: -.3, cx: -.1 }], [1.5, { hx: -.35, cx: -.08 }], [1.75, { up: -.12, k0: .3, k1: .3 }], [2.85, { up: -.12, k0: .3, k1: .3 }], [3.1, { up: -.05 }], [3.8, { up: -.03 }], [4.3, { up: 0 }], [4.9, { up: 0 }]],
  shots: [[0, [.9, 2.3, .7, .8], [.55, 2, .75, .95], 44], [.95, [1.5, 4.6, .5, 1.7], [1.3, 4.3, .6, 1.4], 52], [1.7, [1.1, 3.4, 1, 1.15], [.95, 3.1, 1.1, 1.2], 48], [2.98, [.35, 4.2, .4, 1.3], [.55, 5.6, .8, 1.35], 56]],
  ev: [
    // one fist on the floor, and the runes waking up
    [.05, () => sfx('fist_c', null, .7, .8)],
    [.45, () => { const p = PV.pos; sfx('runefull', null, .9, .8); runeCircle(p, EL.fist.c, 2, 2.6); shock(p, 2.4, EL.fist.c, .5); decal(p, 1.6, 'fist', 5); }],
    [1, () => {
      const g = new THREE.Group(), b = new THREE.Mesh(G.rock[2], fistStone()), r = new THREE.Mesh(bigFistRunes(), lkMat('rfistG', () => gm(EL.fist.c, 5))), q = spot(1.75, 0);
      b.scale.set(1.05, 1.2, 1);
      r.scale.setScalar(.85);
      r.rotation.set(Math.PI / 2, 0, 0);
      r.position.set(0, 0, 1.02 - .55);
      b.castShadow = true;
      g.add(b);
      g.rotation.y = FACE;
      CUT.rock = g;
      sfx('incoming', null, .8, 1.6);
      addProp(plain(g), v3(q.x, q.y + 14, q.z), o => {
        const k = clamp(o.t / .55, 0, 1), t = CUT.t;
        g.position.set(q.x, q.y + 1.02 + (1 - k * k) * 13, q.z);
        const hit = CUT.hitT ? Math.max(0, 1 - (t - CUT.hitT) * 7) : 0;
        g.position.x += Math.sin(FACE) * hit * .07;
        g.position.z += Math.cos(FACE) * hit * .07;
        g.rotation.z = Math.sin(t * 60) * hit * .03;
        g.visible = t < 3.1;
      });
    }],
    [1.55, () => { const q = spot(1.75, 0); fxImpact('earth', v3(q.x, q.y + .2, q.z), 1.6); shock(q, 3, EL.fist.c, .5); debris(q, 12, 6, .18, '#8a7458'); sfx('boom', null, .8, 1.1); if (!calm.matches) shakeAt(q, .5); }],
    ...[1.85, 2.08, 2.29, 2.48].map((t, i) => [t, () => {
      sceneAct('jab', .3, i % 2);
      sfx('swish', null, .7, 1.1 + i * .1);
      after0(.09, () => { const q = spot(1, i % 2 ? .1 : -.1, 1.25 + (i % 2) * .15); CUT.hitT = CUT.t; fxImpact('fist', q, .8); debris(q, 5, 4, .12, '#8a7458'); sfx('fist_i', null, .9, .9 + i * .1); punchWind(q, ahead(), .7); if (!calm.matches) shakeAt(q, .15); });
    }]),
    [2.72, () => { sceneAct('titan', .95); sfx('swish', null, 1.2, .5); }],
    [3.1, () => {
      const q = spot(1.9, 0, 1.1);
      slam('fist', 5, 1.2);
      fxImpact('fist', q, 2.2);
      debris(q, 40, 11, .3, '#b89a74');
      debris(q, 24, 7, .16, '#8a7458');
      burst(q, 12, { spd: [3, 9], life: [.4, .9], s0: .4, s1: 1.2, tile: 2, c: [.5, .4, .28], a: .3, add: 0, drag: 2.5 });
      for (let i = 0; i < 5; i++) after0(i * .035, () => soundRing(spot(1 + i * .5, 0, 1.3), ahead(), 1 + i * .35, i % 2 ? EL.fist.c2 : EL.fist.c, .45));
      crown('earth', 2.6, 12, 1.8, 1.5);
      decal(spot(1.8, 0), 2, 'fist', 4);
    }]],
  flow(t, dt) {
    PV.m.A.fight = t > 1.6;
    for (const i of [0, 1]) { const q = PV.m.arms[i].H.getWorldPosition(v3()), n = t > .4 ? 26 : 6; often(dt, n, () => P(q.x + rnd(-.09, .09), q.y + rnd(-.09, .09), q.z + rnd(-.09, .09), rnd(-.3, .3), rnd(.4, 1.4), rnd(-.3, .3), .5, .07, .02, 14, Math.random() < .6 ? EL.fist.l : EL.fist.l2, 1, { hdr: 2.6 })); }
    often(dt, 16, () => swirl(EL.fist.l, 1.4, 9, .1));
    holdLight(CUT, spot(1, .8, 1), EL.fist.c, t > .4 ? 15 : 5, 7);
  } };
// like after(), but it belongs to the scene, so it still works when no match is running
function after0(sec, f) { addLive(new THREE.Group(), sec, null, () => { if (CUT.on) f(); }); }

// something enormous comes down through the clouds, winds itself round a point on the floor, and turns out to have a rider
CUTS.drake = { D: 5.4, hit: 3.45,
  keys: [[0, {}], [1.55, { up: 0 }], [1.6, mix(KNEEL, { up: -.36, hx: .35, cx: .2 })], [1.95, mix(KNEEL, { up: -.3, hx: .1 })], [2.25, { up: 0 }], [3.3, { up: 0 }], [3.45, { up: -.05, k0: .2, k1: .2 }], [4.2, { hx: -.12 }], [4.8, { hx: -.08 }], [5.4, { hx: -.08 }]],
  shots: [[0, [.9, 5.4, .7, 3.4], [.55, 4.9, .8, 1.8], 58], [1.5, [-.5, 3.6, .5, 1], [-.25, 3.3, .7, 1.15], 48], [2.2, [.1, 3.4, 1.1, 1.25], [.3, 3, 1.15, 1.3], 46], [3.32, [-.05, 4.6, .4, 1.9], [.35, 6.2, .8, 2.1], 58]],
  ev: [[0, () => {
    sfx('dragonroar', null, .7, 1.1);
    const w = makeWyrm(28), size = .62;
    // down in a corkscrew, round the wizard, and then up to look over their shoulder
    const route = [];
    for (let i = 0; i <= 110; i++) {
      const s = i / 110, k = clamp(s / .5, 0, 1), up = clamp((s - .62) / .38, 0, 1), a = 2.2 + s * 12.5, r = lerp(5, 1.75, k) + up * .5;
      route.push(spot(r * (1 - up * .1), a, lerp(13, .55, 1 - Math.pow(1 - k, 2)) + ease(up) * 3));
    }
    const far = [0];
    for (let i = 1; i < route.length; i++) far.push(far[i - 1] + route[i].distanceTo(route[i - 1]));
    const all = far[far.length - 1], at = (d, out) => { if (d <= 0) return out.copy(route[0]).setY(route[0].y - d); let i = 1; while (i < far.length - 1 && far[i] < d) i++; return out.lerpVectors(route[i - 1], route[i], clamp((d - far[i - 1]) / (far[i] - far[i - 1]), 0, 1)); };
    addProp({ root: w.root, update() { }, dispose() { w.dispose(); } }, v3(), o => {
      const go = 1 - Math.pow(1 - clamp(o.t / 3.4, 0, 1), 1.7), out = clamp((CUT.t - 4.95) / .4, 0, 1), roar = clamp((CUT.t - 3.3) * 6, 0, 1) * (1 - clamp((CUT.t - 4.3) * 3, 0, 1));
      w.root.position.set(0, 0, 0);
      w.lay((u, q) => { at(all * go - u, q); q.y += Math.sin(CUT.t * 2.2 - u * .8) * .07; return q; }, size * (1 - out) + .001, .15 + roar * .85, CUT.t * (roar ? 5 : 11));
      const h = w.head.position;
      if (roar > .5) { const f = v3(0, 0, 1).applyQuaternion(w.head.quaternion); often(0.016, 90, () => P(h.x + f.x * .7, h.y + f.y * .7 - .1, h.z + f.z * .7, f.x * 6 + rnd(-1.4, 1.4), f.y * 6 + rnd(-.6, 1.8), f.z * 6 + rnd(-1.4, 1.4), rnd(.3, .6), .2, .9, 3, Math.random() < .6 ? EL.drake.l : EL.drake.l2, .7, { hdr: 1.9, spin: 2 })); }
      if (Math.random() < .5) emberP(h.x + rnd(-.4, .4), h.y + rnd(-.4, .4), h.z + rnd(-.4, .4));
    });
  }],
  [1.5, () => {
    const p = PV.pos;
    fxImpact('drake', spot(0, 0, .5), 1.6);
    shock(p, 3.6, EL.drake.c, .5);
    gleam(v3(p.x, p.y + 7, p.z), v3(0, -1, 0), 7, .3, EL.drake.c2, .35);
    debris(p, 14, 7, .16, '#8a6a58');
    decal(p, 2, 'drake', 5);
    sfx('drake_i', null, 1.2); sfx('boom', null, .7, 1.2);
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, q = spot(.9, a, .1); emberP(q.x, q.y, q.z, 2); }
    if (!calm.matches) shakeAt(p, .5);
  }],
  [2.25, () => { sceneAct('spin', 1.05); sfx('spearring', null, .8, 1.3); }],
  ...[2.4, 2.62, 2.84, 3.06].map((t, i) => [t, () => sfx('swish', null, .7, .9 + i * .08)]),
  [3.3, () => sceneAct('plant', 1.1)],
  [3.45, () => { slam('drake', 5.5, 1.2); sfx('dragonroar', null, 1.2, .85); sfx('spearring', null, .8, .7); decal(PV.pos, 2.8, 'drake', 4); for (let i = 0; i < 26; i++) { const q = spot(rnd(1.3, 2.4), i / 26 * 6.283, .1); emberP(q.x, q.y, q.z, 2.6); } }]],
  flow(t, dt) {
    PV.m.root.visible = t >= 1.5;
    PV.m.A.fight = t > 2.2;
    often(dt, 22, () => { const q = spot(rnd(.6, 2.6), rnd(6.283), rnd(0, 2.4)); P(q.x, q.y, q.z, rnd(-.2, .2), rnd(.4, 1.3), rnd(-.2, .2), 1.2, .045, .01, 14, Math.random() < .6 ? EL.drake.l : EL.drake.l2, 1, { hdr: 3.2 }); });
    if (t > 1.5) often(dt, 14, () => swirl(EL.drake.l, 1.4, 3, .26));
    holdLight(CUT, spot(1.5, .7, 1.6), EL.drake.c, t > 3.4 ? 26 : 14, 9);
  } };

// a quiet night, a full moon, and somebody who should have stayed indoors
CUTS.wolf = { D: 5.8, hit: 3.35,
  keys: [[0, { hx: -.32, cx: -.08 }], [.9, { hx: -.4, cx: -.1 }], [1.15, { cx: .05, hx: .2, up: -.06, Rx: -1.2, Re: -1.5, Lx: -1.2, Le: -1.5 }], [2.2, { cx: .1, hx: .25, up: -.12, k0: .6, k1: .6, l0: -.3, l1: -.3 }], [5.8, {}]],
  shots: [[0, [.55, 3.4, 1.1, 2], [.3, 2.9, 1.2, 1.75], 50], [1.1, [-.35, 2.3, 1.2, 1.25], [-.15, 1.9, 1.15, 1.2], 44], [2.2, [.25, 3.4, .55, 1.35], [.1, 3.9, .5, 1.5], 52], [3.2, [-.1, 4, .35, 1.7], [.25, 5.2, .6, 1.7], 56], [4.55, [.05, 3.1, 1.15, 1.45], [.1, 2.7, 1.2, 1.5], 50]],
  ev: [[0, () => {
    sfx('moonrise', null, .8, .6);
    // the same moon that the ultimate brings up, behind the wizard this time
    MOON.show = T + CUTS.wolf.D - .3;
    MOON.dir.copy(ahead()).multiplyScalar(-1).setY(.27).normalize();
  }],
  [1.1, () => { sceneAct('change', 1.3); sfx('growl', null, 1, 1.2); }],
  [1.55, () => sfx('growl', null, 1.1, 1)], [1.9, () => sfx('growl', null, 1.2, .8)],
  [2.3, () => {
    const m = PV.m, b = makeBeast(m.kit.staff % COATS.length, null, SKIN.c1.c[m.kit.c1]), A = {}, q = spot(0, 0, 1);
    CUT.beast = A;
    sfx('beastroar', null, 1);
    furPuff(q, 34, { spd: [2, 7] });
    burst(q, 26, { spd: [3, 9], life: [.6, 1.1], s0: .15, s1: .1, tile: 10, c: [.4, .16, .2], add: 0, grav: 9, spin: 9 });
    flash(q, EL.wolf.c2, 120, .4, 12);
    shock(PV.pos, 3, EL.wolf.c2, .5);
    if (!calm.matches) shakeAt(PV.pos, .5);
    addProp({ root: b.root, update() { }, dispose() { b.dispose(); } }, PV.pos, (o, dt) => {
      const g = o.t < .3 ? lerp(.55, 1.14, easeOut(o.t / .3)) : lerp(1.14, 1.04, clamp((o.t - .3) * 5, 0, 1));
      b.root.rotation.y = FACE;
      b.root.scale.setScalar(g);
      b.step(dt, A, 0, 0, 0, CUT.t > 4.5 ? -.05 : .05, true, CUT.t < 3 ? .5 : .15);
    });
  }],
  [3.1, () => { CUT.beast.act = { n: 'howl', t: T, d: 1.5, i: 0 }; sfx('howl', null, 1.3, .85); }],
  [3.35, () => { slam('wolf', 5.5, .8); howlRings(PV.pos, 4, 4); furPuff(spot(0, 0, .4), 20, { spd: [2, 6] }); }],
  [4.75, () => { CUT.beast.act = { n: 'claw', t: T, d: .5, i: 2 }; sfx('growl', null, 1.1, .9); sfx('swish', null, 1, .8); }],
  [4.84, () => { const q = spot(.5, 0, 1.45); clawArc(q, ahead(), 1.7, -.7, -1, .4, .8); clawArc(q, ahead(), 1.7, .7, 1, .4, .8); sfx('wolf_i', null, 1, .8); }]],
  flow(t, dt) {
    PV.m.root.visible = t < 2.3;
    PV.m.A.fight = t > 1.05 && t < 2.3;
    if (t > 1.1 && t < 2.3) { PV.m.root.position.x += Math.sin(T * 55) * .018 * (t - 1); often(dt, 30 * (t - 1), () => { const q = spot(rnd(.1, .4), rnd(6.283), rnd(.4, 1.7)); P(q.x, q.y, q.z, rnd(-.3, .3), rnd(.3, 1.1), rnd(-.3, .3), .7, .1, .3, 2, [.75, .3, .1], .4, { add: .5 }); }); }
    often(dt, 12, () => { const q = spot(rnd(.6, 3), rnd(6.283), rnd(.2, 2.6)); P(q.x, q.y, q.z, rnd(-.15, .15), rnd(-.2, .1), rnd(-.15, .15), 2, .05, .02, 14, Math.random() < .6 ? EL.wolf.l : EL.wolf.l2, .9, { hdr: 2.4, fin: .3 }); });
    holdLight(CUT, spot(1.6, .6, 2.2), '#cfe0ff', 24, 10);
  } };
