// ============================================================ CLASS SELECT SCENE for the Marrowmender. How a scene works is at the top of 92_select.js
// He hangs in the air with his head bowed. The holes in the mask light up, his arms open, and two hands far too large come down out of the dark on either side
const BOWED = { up: .16, hx: .6, cx: .22, Rx: -.15, Rz: -.08, Re: -.25, Lx: -.15, Lz: .08, Le: -.25, l0: .04, k0: .1, l1: -.4, k1: 1.28 }, OPENED = { up: .3, hx: -.18, cx: -.12, Rx: -.2, Rz: -.95, Re: -.25, Lx: -.2, Lz: .95, Le: -.25, l0: .04, k0: .1, l1: -.4, k1: 1.28 };
CUTS.marrow = { D: 5.6, hit: 3.1,
  keys: [[0, BOWED], [1.1, BOWED], [1.6, mix(BOWED, { hx: -.05, up: .18 })], [2.5, mix(BOWED, { hx: -.05, up: .2 })], [3.1, OPENED], [5.6, mix(OPENED, { up: .24 })]],
  shots: [[0, [.35, 2, 1.7, 1.7], [.12, 1.35, 1.95, 1.9], 40], [2.2, [-.3, 3.4, .5, 1.3], [-.1, 4, .6, 1.5], 50], [3, [.05, 5.2, .5, 1.9], [.28, 6.4, .9, 2], 56]],
  ev: [[0, () => {
    FX.darkU = T + 2.9;
    // the great hands: they wait above the picture, then come down palm first
    for (const s of [-1, 1]) {
      const g = new THREE.Group(), h = bigHand(s, 2.3, .14);
      h.rotation.x = -Math.PI / 2; h.position.z = -.9; g.add(h);
      addProp(plain(g), spot(2.1, s * 1.5, 7), () => { const k = ease(clamp((CUT.t - 2.5) / .75, 0, 1)); g.visible = k > 0; g.position.copy(spot(2.05, s * 1.75, lerp(7, 3.15, k) + Math.sin(T * 1.2 + s) * .07)); g.rotation.set(0, FACE, s * .22, 'YXZ'); });
      const p = makePillar(s < 0);
      addProp({ root: p.g, update() { }, dispose() { scene.remove(p.g); p.c.material.dispose(); p.p.material.dispose(); } }, v3(), () => { const a = ss(CUT.t, 3.05, 3.4), at = spot(2.05, s * 1.75); p.g.visible = a > 0; p.c.position.copy(at); p.c.scale.set(.85, 3.1, .85); p.p.position.set(at.x, at.y + .03, at.z); p.p.scale.setScalar(.85); for (const m of [p.c, p.p]) m.material.uniforms.a.value = a * .9; p.c.material.uniforms.H.value = 12; });
    }
  }],
  [1.15, () => { sfx('sunbeam', null, 1, .5); flash(spot(.6, 0, 2.1), EL.marrow.c, 7, .6, 4); for (let i = 0; i < 16; i++) { const q = spot(.16, rnd(-.6, .6), rnd(1.85, 2.15)); glint(q.x, q.y, q.z, .5); } }],
  [2.45, () => sfx('loomrise', null, .8)],
  [3.1, () => { slam('marrow', 5, .8); sfx('sunopen', null, 1); decal(PV.pos, 2.2, 'marrow', 4); }]],
  flow(t, dt) {
    if (PV.m.eyes) PV.m.eyes.emissiveIntensity = lerp(.05, 2.4, ss(t, 1.1, 1.5));
    often(dt, t > 3.1 ? 26 : 6, () => swirl(EL.marrow.l, 1.3, 14, .05));
    holdLight(CUT, t < 2.9 ? spot(.9, .25, 2.2) : spot(1.8, .5, 2.4), EL.marrow.c, t < 1.1 ? 2.5 : t < 2.9 ? 6 : 20, 8);
  } };
