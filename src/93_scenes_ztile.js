// ============================================================ CLASS SELECT SCENE for the Tileshifter. How a scene works is at the top of 92_select.js
// She taps the floor. Tiles come up round her in a spiral, she rides the middle one up, and the ring turns one notch as her name lands
const TS_TAP = { Rx: -.7, Rz: -.1, Re: -.6, Lx: .1, Lz: .35, Le: -.5, cx: .2, hx: .22 };
CUTS.tile = { D: 5.4, hit: 3.3,
  keys: [[0, TS_TAP], [.5, mix(TS_TAP, { Rx: -1.2, cx: -.05, hx: 0 })], [.85, mix(SLAM, { up: -.1 })], [1.5, mix(TS_TAP, { up: 0 })], [2.6, mix(RAISE, { up: .95 })], [3.3, mix(WIDE, { up: .95 })], [4.4, mix(WIDE, { up: .95 })], [5, mix(HERO, { up: 0 })], [5.4, mix(HERO, { up: 0 })]],
  shots: [[0, [.5, 2.6, .8, .9], [.3, 2.9, 1, 1.1], 46], [.95, [-.5, 4.6, 1.6, .9], [-.1, 5.4, 2, 1.5], 54], [3.2, [.1, 4.9, 1.6, 1.9], [.45, 5.8, 1.9, 1.8], 52]],
  ev: [[0, () => {
    const L = [];
    for (let i = 0; i < 18; i++) {
      const ring = i < 6 ? 0 : 1, n = ring ? 12 : 6, a = (i - (ring ? 6 : 0)) / n * 6.283, r = ring ? 2.35 : 1.25, o = tileLook(.92, .92, 1.4, i % 2 ? EL.tile.c : EL.tile.c2, i % 2 === 1);
      o.userData.post.scale.y = 1.4;
      L.push({ o, a, r, late: .9 + i * .055, h: ring ? .35 + (i % 3) * .28 : .5 + (i % 2) * .25 });
      addProp({ root: o, update() { }, dispose() { scene.remove(o); } }, spot(r, a), () => {
        const t = CUT.t, q = L[i], up = easeOut(clamp((t - q.late) / .4, 0, 1)), down = ss(t, 4.45, 5.05), turn = ss(t, 3.3, 3.85) * .5236 * (ring ? 1 : -1), h = q.h * up * (1 - down) + (up > 0 ? .05 * Math.sin(T * 2 + i) * (1 - down) * up : 0);
        o.visible = up > 0 && down < 1;
        o.position.copy(spot(q.r, q.a + turn, h - .02));
        o.rotation.y = FACE + q.a + turn;
      });
    }
    const m = tileLook(1.15, 1.15, 1.4, EL.tile.c2, true);
    m.userData.post.scale.y = 1.4;
    addProp({ root: m, update() { }, dispose() { scene.remove(m); } }, spot(0), () => { const h = .95 * ease(clamp((CUT.t - 1.5) / 1.1, 0, 1)) * (1 - ease(clamp((CUT.t - 4.4) / .6, 0, 1))); m.visible = h > .01; m.position.copy(spot(0, 0, h - .02)); m.rotation.y = FACE; });
  }],
  [.85, () => { sfx('tileflip', null, .8); shakeAt(PV.pos, .4); shock(PV.pos, 3, EL.tile.c, .5); decal(PV.pos, 2.2, 'tile', 5); }],
  ...[1, 1.25, 1.5, 1.75, 2].map((t, i) => [t, () => sfx('tileup', null, .45, .95 + i * .07)]),
  [2.65, () => sfx('tilechime', null, .8)],
  [3.3, () => { slam('tile', 5, .9); sfx('dialturn', null, .9); }],
  [4.5, () => sfx('tiledown', null, .8)]],
  flow(t, dt) {
    if (t > .9 && t < 2.4) often(dt, 40, () => { const q = spot(rnd(.7, 2.8), rnd(6.283), .05); P(q.x, q.y, q.z, rnd(-.5, .5), rnd(.4, 1.6), rnd(-.5, .5), .8, .2, .6, 2, [.42, .37, .32], .35, { add: 0 }); });
    if (t > 2.6) often(dt, 30, () => swirl(Math.random() < .5 ? TILE_L : TILE_G, 1.6, Math.random() < .3 ? 10 : 14, .07, { hdr: 2.6 }));
    holdLight(CUT, spot(1.5, .4, 2.2), t < 3.2 ? EL.tile.c : EL.tile.c2, t < .8 ? 4 : 13, 8);
  } };
