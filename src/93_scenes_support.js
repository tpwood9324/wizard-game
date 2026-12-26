// ============================================================ CLASS SELECT SCENES for the Lanternkeeper and the Runesmith. How a scene works is at the top of 92_select.js

// Pitch dark. A match is struck, one small flame finds the lantern, and there turn out to be a great many more of them waiting
CUTS.lamp = { D: 5.4, hit: 3.1,
  keys: [[0, mix(KNEEL, { hx: .5, cx: .4, Lx: -1, Lz: -.25, Le: -1.3 })], [1.2, mix(KNEEL, { hx: .4, cx: .35, Lx: -1.1, Lz: -.25, Le: -1.2 })], [2.1, { hx: .1, cx: .1, Lx: -1.35, Lz: -.2, Le: -.6 }], [2.7, { hx: -.05, Rx: -1.4, Rz: -.15, Re: -.7, Lx: -.4, Lz: .3, Le: -.7 }], [3.1, mix(RAISE, { up: .06 })], [4.2, mix(RAISE, { up: .04 })], [4.9, mix(HERO, { hz: .06 })], [5.4, mix(HERO, { hz: .06 })]],
  shots: [[0, [.75, 1.9, 1, .8], [.5, 2, 1.05, .95], 44], [2, [-.5, 2.9, .9, 1.35], [-.25, 3.1, .8, 1.4], 46], [3, [.1, 4.4, .4, 1.6], [.36, 5.9, .8, 1.75], 54]],
  ev: [[0, () => {
    FX.darkU = T + 2.95;
    const f = wispMesh(.001);
    addProp(plain(f), spot(.5, .3, .8), () => {
      const t = CUT.t, k = ss(t, 1.5, 2.7), a = spot(.5, .45, .78), b = tipNow(), out = t > 2.72 ? 0 : 1;
      f.position.lerpVectors(a, b, k);
      f.position.y += Math.sin(k * Math.PI) * .55;
      flicker(f, .1 * ss(t, .55, .85) * out + .0001);
      if (out && t > .6) { holdLight(CUT, f.position, EL.lamp.c, 9, 5); if (Math.random() < .5) mote(f.position.x, f.position.y, f.position.z, .5); }
    });
  }],
  [.55, () => { sfx('kindle', null, .9, 1.3); burst(spot(.5, .45, .78), 16, { spd: [1, 3], life: [.2, .5], s0: .04, s1: .01, tile: 1, c: CANDLE, hdr: 4, str: .08, grav: 4 }); }],
  [1.5, () => sfx('fireflies', null, .6)],
  [2.7, () => { sfx('lampchime', null, 1); IMPACT.lamp(tipNow(), .6); }],
  [3.1, () => {
    slam('lamp', 5, .75);
    sfx('spared', null, 1.1);
    decal(PV.pos, 2.4, 'lamp', 4);
    sign(spot(.6, Math.PI, 1.9), 'sun', '#ffc27a', 1.15, .7, { roll: 0, spin: .5, grow: .5 });
    // the others, each waking with a flame of its own
    for (let i = 0; i < 11; i++) {
      const g = bigLantern(), a = lerp(1.15, 5.13, i / 10), r = 1.9 + (i % 3) * .75, h = 1 + ((i * 7) % 5) * .52, s = .42 + (i % 4) * .1;
      g.scale.setScalar(.001);
      addProp({ root: g, update() { }, dispose() { scene.remove(g); } }, spot(r, a, h), o => {
        const t = o.t - i % 5 * .09, up = easeOut(clamp(t * 1.8, 0, 1));
        g.position.copy(spot(r, a + Math.sin(T * .4 + i) * .04, h * up + Math.sin(T * 1.2 + i * 2) * .07));
        g.rotation.set(Math.sin(T * 1.1 + i) * .08, i + T * .15, Math.cos(T * .9 + i) * .08);
        g.scale.setScalar(s * up + .001);
        flicker(g.userData.f, .24 * up + .001);
      });
    }
  }]],
  flow(t, dt) {
    if (t < 3.1) return;
    often(dt, 34, () => { const q = spot(rnd(.8, 3), rnd(6.283), rnd(.05, .5)); mote(q.x, q.y, q.z, 1.7); });
    often(dt, 16, () => swirl(EL.lamp.l, 1.4, 14, .05));
    holdLight(CUT, spot(1.2, .4, 1.9), EL.lamp.c, 22, 8);
  } };

// Three blows on something hidden by the sparks. It goes into the barrel. Then every piece flies on, one after another
const FORGING = { Rx: -2.5, Rz: -.3, Re: -.5, cx: -.12, hx: .05, Lx: -.9, Lz: .1, Le: -.9 }, STRUCK = { Rx: -.95, Rz: -.05, Re: -.35, cx: .38, hx: .3, up: -.1, l0: -.4, l1: .3, k0: .4, k1: .3, Lx: -.9, Lz: .1, Le: -.9 };
CUTS.smith = { D: 5.6, hit: 3.55,
  keys: [[0, FORGING], [.42, FORGING], [.55, STRUCK], [.8, STRUCK], [1.12, FORGING], [1.25, STRUCK], [1.45, STRUCK], [1.8, mix(FORGING, { Rx: -2.85, cx: -.25 })], [1.95, mix(STRUCK, { up: -.16 })], [2.25, STRUCK], [2.6, { hx: -.15, cx: -.05 }], [2.75, mix(WIDE, { up: 0 })], [3.45, mix(WIDE, { up: .05 })], [3.55, mix(SLAM, { hx: -.1 })], [4.3, mix(SLAM, { hx: -.1 })], [4.9, mix(HERO, { hz: -.06 })], [5.6, mix(HERO, { hz: -.06 })]],
  shots: [[0, [.85, 3, .9, 1.05], [.6, 2.7, .95, 1.05], 46], [2.5, [-.45, 3.4, .8, 1.2], [.1, 3.5, .9, 1.2], 48], [3.48, [.05, 4.4, .35, 1.5], [.34, 5.8, .85, 1.55], 54]],
  ev: [[0, () => {
    const g = new THREE.Group(), a = new THREE.Mesh(anvilGeo(), ironMat()), r = new THREE.Mesh(anvilRunes(), runeGlow()), hot = new THREE.Mesh(lkGeo('smIg', () => new RoundedBoxGeometry(.42, .07, .13, 2, .02).translate(0, 1.07, 0)), hotMat());
    g.add(a, r, hot);
    a.castShadow = true;
    g.scale.setScalar(.62);
    g.rotation.y = FACE;
    CUT.hotBar = hot;
    addProp(plain(g), spot(.85, -.35), () => { const t = CUT.t; hot.visible = t < 2.45; hot.scale.set(1 + .15 * Math.floor(ss(t, .5, 2) * 3), 1, 1); const k = ss(t, 3.4, 3.55); g.position.copy(spot(.85 + k * .7, -.35 - k * .9)); });
  }],
  ...[.55, 1.25, 1.95].map((t, i) => [t, () => {
    const q = spot(.85, -.35, .68);
    sfx('anvil', null, 1 + i * .25, .9 + i * .12);
    spray(q, 34 + i * 22, 7 + i * 3, 3);
    flash(q, EL.smith.c2, 26 + i * 14, .3, 7);
    shock(spot(.85, -.35, .05), 1.2 + i * .7, EL.smith.c, .4);
    if (!calm.matches) shakeAt(PV.pos, .12 + i * .1);
  }]),
  [2.45, () => { const q = spot(.85, -.35, .7); sfx('quench', null, 1); burst(q, 12, { spd: [.3, 1.2], up: 1.8, rad: .15, life: [.4, .8], s0: .2, s1: .7, tile: 2, c: [.85, .9, 1], a: .3, add: .2, drag: 2 }); }],
  // plates, a patch kit and boots come in from three sides
  ...[[2.75, plateSet, 2.2, 1.3], [2.98, kitSet, -2.2, 2.6], [3.21, bootSet, .2, .3]].map(([t0, make, a, h], i) => [t0, () => {
    const g = make();
    sfx('whistle', null, .4, 1.4);
    let on = false;
    addProp(plain(g), spot(3, a, h), o => {
      const k = clamp(o.t / .3, 0, 1), from = spot(3, a, h);
      g.position.lerpVectors(from, PV.m.root.position, k * k);
      g.rotation.set((1 - k) * 7, FACE + (1 - k) * 5, 0);
      if (k < 1) { spray(v3(g.position.x, g.position.y + 1, g.position.z), 2, 3); return; }
      g.rotation.set(0, FACE, 0);
      g.position.y += PV.m.body ? Math.min(0, PV.m.body.position.y) * .8 : 0;
      if (!on) { on = true; sfx('clamp', null, 1.3, 1 - i * .1); spray(spot(.4, 0, 1.2 - i * .3), 26, 7); }
    });
  }]),
  [3.55, () => {
    slam('smith', 5.5, .8);
    sfx('anvil', null, 1.6, .6);
    decal(PV.pos, 2.4, 'smith', 4);
    spray(spot(.5, 0, .4), 90, 13, 6);
    // and a ring of finished hammers stands up behind
    for (let i = 0; i < 7; i++) { const g = hammerMesh(1.5), a = lerp(1.35, 4.93, i / 6); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); addProp(plain(g), spot(2.2, a), o => { const k = easeOut(clamp((o.t - i * .04) * 3, 0, 1)); g.position.copy(spot(2.1 + (i % 2) * .5, a, -1.2 + k * (1.75 + (i % 2) * .25))); g.rotation.set(0, FACE + a, Math.PI * (1 - k) * .5, 'YXZ'); }); }
  }]],
  flow(t, dt) {
    if (t < 2.45) { const q = spot(.85, -.35, .7); often(dt, 16, () => P(q.x + rnd(-.12, .12), q.y, q.z + rnd(-.06, .06), rnd(-.2, .2), rnd(.4, 1.2), rnd(-.2, .2), rnd(.4, .8), .04, .01, 14, Math.random() < .5 ? YELLOW : HOT, 1, { hdr: 3.6 })); holdLight(CUT, spot(1.1, -.3, 1), EL.smith.c, 13, 6); return; }
    if (t > 3.55) often(dt, 26, () => swirl(Math.random() < .5 ? YELLOW : HOT, 1.4, 14, .045));
    holdLight(CUT, spot(1.4, .5, 1.4), EL.smith.c, t > 3.55 ? 17 : 8, 7);
  } };
