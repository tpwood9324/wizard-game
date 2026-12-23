// ============================================================ CLASS SELECT SCENE for the Bomber. How a scene works is at the top of 92_select.js
// a good look at the fuse, over the shoulder it goes, fingers in the ears. He does not turn round to see how it went
const LOOKING = { cx: .1, hx: .3, hy: .3, Lx: -.75, Lz: .12, Le: -1.15 };
const EARS = { cx: .3, hx: .3, up: -.14, l0: -.2, l1: .2, k0: .4, k1: .4, Rx: -2.35, Rz: -.75, Re: -2.15, Lx: -2.35, Lz: .75, Le: -2.15, tilt: 1.2 };
CUTS.bomb = { D: 5, hit: 3.1,
  keys: [[0, LOOKING], [.75, mix(LOOKING, { hx: .22, Le: -1.3 })], [1.05, mix(LOOKING, { hx: -.12, hy: -.2, Lx: -.6, Le: -1 })], [1.4, { cx: -.12, hx: -.1, Lx: -2.9, Lz: .35, Le: -.9 }], [1.6, { cx: -.05, hx: .02, hz: .12, Lx: -.3, Lz: .5, Le: -.5 }], [2.05, { cx: 0, hx: .05, hz: -.06, Lx: -.1, Lz: .3, Le: -.5 }], [2.35, EARS], [3.05, mix(EARS, { up: -.2, cx: .36 })], [3.2, mix(EARS, { up: .02, cx: .5, hx: .1 })], [3.6, mix(EARS, { up: -.08, cx: .2 })], [4.05, { cx: -.06, hx: -.05, hy: -.3, Rx: -.62, Lx: -.4, Lz: .3, Le: -1.6 }], [4.5, mix(HERO, { hz: .1 })], [5, mix(HERO, { hz: .1 })]],
  shots: [[0, [.62, 1.9, 1.5, 1.35], [.4, 1.6, 1.45, 1.35], 42], [1.3, [.5, 3.9, 1.1, 1.3], [.2, 4.3, .9, 1.2], 48], [2.95, [-.12, 4.6, .5, 1.4], [.3, 5.9, .8, 1.6], 56]],
  ev: [[0, () => {
    sfx('fuselit', null, .9);
    const b = roundBomb(), a = spot(3.1, Math.PI, .3);
    addProp(plain(b), PV.pos, (o, dt) => {
      const t = CUT.t, hand = PV.m.arms[1].H.getWorldPosition(v3()).add(v3(0, .17, 0)).addScaledVector(ahead(), .1), k = clamp((t - 1.42) / .7, 0, 1), g = clamp((t - 2.12) / .4, 0, 1), q = o.m.root.position;
      if (t < 1.42) o.from = q.copy(hand).clone();
      else { q.lerpVectors(o.from, a, k); q.y += Math.sin(k * Math.PI) * 1.3 + Math.sin(g * Math.PI) * .45 * (g < 1 ? 1 : 0); b.rotation.x -= dt * (k < 1 ? 9 : 4 * (1 - g)); }
      const near = clamp((t - 2.3) / .8, 0, 1), s = lerp(.17, .34, k) * (1 + .14 * near * Math.sin(t * (20 + 40 * near)));
      b.scale.setScalar(s);
      b.visible = t < 3.1;
      if (!b.visible) return;
      b.updateMatrixWorld();
      const f = b.localToWorld(v3(...FUSE_END));
      often(dt, 70, () => P(f.x, f.y, f.z, rnd(-1.2, 1.2), rnd(.2, 2.2), rnd(-1.2, 1.2), rnd(.15, .4), .035, .008, 14, Math.random() < .5 ? EL.bomb.l2 : EL.fire.l, 1, { hdr: 4, grav: 5 }));
      holdLight(CUT, f, FUSE_C, t < 1.42 ? 7 : 16, 5);
    });
  }],
  [1.42, () => sfx('bomb_c', null, .8)],
  [2.12, () => sfx('clunk', null, .9)],
  [2.5, () => sfx('clunk', null, .4, 1.3)],
  ...[2.3, 2.5, 2.68, 2.82, 2.92, 3].map(t => [t, () => sfx('fusetick', null, .9, 1 + (t - 2.3))]),
  [3.1, () => {
    const p = spot(3.1, Math.PI, .1), hole = openBore(p, v3(0, 1, 0), 1.7, 4, 1.3, true);
    slam('bomb', 5.5, 1.2);
    boomFx(p, 4.6, null, !!hole);
    sfx('stonebreak', null, 1);
    debris(p, 24, 8, .24, MAPS[W.map].rock);
    burst(p, 44, { spd: [3, 12], up: 5, life: [.7, 1.5], s0: .15, s1: .08, tile: 10, c: [.36, .3, .26], add: 0, grav: 13, spin: 9 });
    haWord({ pos: v3(p.x, p.y + .9, p.z) }, 'BOOM!', '#ffd23a', '#7a1f00');
  }],
  [4.05, () => burst(spot(.1, 0, 1.6), 9, { spd: [.2, .7], up: .5, life: [.7, 1.2], s0: .16, s1: .5, tile: 2, c: soot, a: .5, add: 0, drag: 1.5 })]],
  flow(t, dt) {
    if (t > 3.1) { often(dt, 34, () => { const q = spot(rnd(1.4, 4), rnd(1.9, 4.4), .2); P(q.x, q.y, q.z, rnd(-.3, .3), rnd(1, 3), rnd(-.3, .3), rnd(.8, 1.5), .05, .015, 14, Math.random() < .6 ? EL.fire.l : EL.bomb.l, 1, { hdr: 3 }); }); holdLight(CUT, spot(2.4, Math.PI, 1), '#ff8a2a', 30 * clamp(1.6 - (t - 3.1), .25, 1), 9); }
  } };
