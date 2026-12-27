// ============================================================ CLASS SELECT SCENE for the Puzzlewright. How a scene works is at the top of 92_select.js
// A cube as tall as she is falls together out of loose pieces, solves itself over her head, and bursts. She catches the small one that is left
const PZ_THINK = { Rx: -.5, Rz: -.15, Re: -.7, Lx: -1.2, Lz: .5, Le: -.75, hx: .16, cx: .1, hy: .2 }, PZ_CATCH = { Rx: -.75, Rz: -.5, Re: -.6, Lx: -1.2, Lz: .5, Le: -.75, hx: -.1, cx: -.1, hy: .25, tilt: .1 };
CUTS.puzzle = { D: 5, hit: 3.3,
  keys: [[0, PZ_THINK], [.9, PZ_THINK], [1.4, mix(BOTH, { up: .03 })], [3, mix(BOTH, { up: .1 })], [3.3, mix(WIDE, { up: .05 })], [3.9, mix(WIDE, { up: 0 })], [4.4, PZ_CATCH], [5, PZ_CATCH]],
  shots: [[0, [.6, 2.7, 1.5, 1.4], [.4, 2.45, 1.45, 1.4], 42], [1.1, [-.5, 4.8, .5, 1.9], [.1, 5, .6, 2.2], 54], [3.25, [.1, 4.2, .5, 1.5], [.38, 5.2, .8, 1.6], 52]],
  ev: [[0, () => {
    const c = new TwistCube(21, 9), g = new THREE.Group();
    g.add(c.o);
    c.glow(.8);
    addProp({ root: g, update() { }, dispose() { scene.remove(g); c.dispose(); } }, spot(0), () => {
      const s = CUT.t - 1, inn = easeOut(clamp(s / .8, 0, 1)), out = clamp((CUT.t - 3.3) / .7, 0, 1);
      g.visible = s > 0 && out < 1;
      g.position.copy(spot(0, 0, 3.3 + Math.sin(T * 2) * .05));
      g.rotation.set(.45, FACE + s * .9, .3);
      c.o.scale.setScalar(.5);
      if (s >= 1.95) c.glow(1.6);
      c.set(clamp((s - .55) / 1.45, 0, 1), 1 + (1 - inn) * 3 + out * out * 4, (i, h, p, sc) => { sc.setScalar(Math.max(.001, inn * (1 - out))); });
    });
    // the small one over her hand, before the show and after it
    const w = new TwistCube(5, 8), q = v3();
    addProp({ root: w.o, update() { }, dispose() { w.dispose(); } }, spot(0), () => {
      const t = CUT.t, late = t > 4, k = late ? clamp((t - 4.05) * 5, 0, 1) : 1 - clamp((t - .95) * 6, 0, 1), E = PV.m.arms[1].E;
      E.updateWorldMatrix(true, false);
      q.set(0, -.36, 0).applyMatrix4(E.matrixWorld);
      w.o.visible = k > 0;
      w.o.position.set(q.x, q.y + .36 + Math.sin(T * 2) * .02, q.z);
      w.o.rotation.set(.5, T * 1.1, .3, 'YXZ');
      w.set(late ? 1 : clamp(t / 1.1, 0, 1));
      w.glow(late ? 1.2 : .5);
      w.o.scale.setScalar(.32 / 3 * k + .0001);
    });
    for (let i = 0; i < 9; i++) {
      const o = new THREE.Mesh(jigGeo(.5, .5, [1, -1, 1, -1], .1), pzPaint(i % 6)), a = i * .698, r = 1.7 + (i % 3) * .35;
      o.castShadow = true;
      addProp({ root: o, update() { }, dispose() { scene.remove(o); o.geometry.dispose(); } }, spot(r, a), () => {
        const t = CUT.t, k = easeOut(clamp((t - .15 - i * .05) / .6, 0, 1)), in2 = Math.pow(clamp((t - 1 - i * .03) / .45, 0, 1), 2), q = spot(r, a + t * .5, .5 + (i % 4) * .5 + Math.sin(t * 2 + i) * .1);
        o.position.copy(q).lerp(spot(0, 0, 3.3), in2);
        o.rotation.set(t * 1.3 + i, t + i, 0);
        o.scale.setScalar(Math.max(.001, k * (1 - in2)));
      });
    }
  }],
  [.15, () => sfx('jigwall', null, .8)], [1.05, () => sfx('boxlock', null, 1)], ...[1.6, 1.85, 2.1, 2.35, 2.6, 2.85].map((t, i) => [t, () => sfx('jigfit', null, .8, .8 + i * .09)]), [2.98, () => sfx('cubedone', null, 1.2)],
  [3.3, () => {
    slam('puzzle', 5, .9);
    decal(PV.pos, 2.4, 'puzzle', 4);
    const q = spot(0, 0, 3.2);
    pzBits(q, 34, { spd: 6, up: 2, size: 1.3, dur: 1.6 });
    pzSpark(q, 60, 9);
  }],
  [4.3, () => { sfx('cubethrow', null, .5); }]],
  flow(t, dt) {
    if (t > 1.1 && t < 3.2) { const q = spot(0, 0, 3.3); often(dt, 60, () => gather(q, pzCol(), 2.2, 14, .06, { hdr: 3 })); holdLight(CUT, spot(.6, .3, 2.7), t % .5 < .25 ? EL.puzzle.c : EL.puzzle.c2, 18, 8); }
    else holdLight(CUT, spot(1.1, .4, 1.4), EL.puzzle.c, 9, 6);
    often(dt, t > 3.3 ? 40 : 12, () => swirl(pzCol(), 1.5, 14, .05, { hdr: 3 }));
  } };
