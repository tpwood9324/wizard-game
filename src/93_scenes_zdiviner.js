// ============================================================ CLASS SELECT SCENE for the Diviner. How a scene works is at the top of 92_select.js
// She bends over the ball in the dark. It lights her face, floats up out of her hands, and the sky it was showing opens over the stage: an eye, looking down
const PEERING = { cx: .3, hx: .5, Rx: -.95, Rz: .1, Re: -.75, Lx: -.95, Lz: -.1, Le: -.75 };
CUTS.divine = { D: 5.8, hit: 3.2,
  keys: [[0, PEERING], [1.3, PEERING], [1.9, mix(PEERING, { hx: .1, cx: .1 })], [2.5, mix(BOTH, { up: .04, Rz: -.3, Lz: .3 })], [3.2, mix(FLOAT, WIDE, { up: .28 })], [4.6, mix(FLOAT, WIDE, { up: .22 })], [5.3, mix(HERO, { hx: -.05 })], [5.8, mix(HERO, { hx: -.05 })]],
  shots: [[0, [.5, 2, 1.45, 1.35], [.2, 1.55, 1.5, 1.4], 42], [2.1, [-.45, 3.6, .7, 1.5], [-.15, 4, .5, 2], 50], [3.1, [.06, 5, .3, 2.3], [.3, 6.2, .5, 2.2], 60]],
  ev: [[0, () => {
    FX.darkU = T + 3;
    const o = makeBall(PV.m.kit.staff, .16), m = o.userData.m;
    addProp({ root: o, update() { }, dispose() { scene.remove(o); m.dispose(); } }, spot(.5, 0, 1.3), () => {
      const t = CUT.t, up = ss(t, 1.8, 3.1), back = ss(t, 4.6, 5.3);
      o.position.copy(spot(lerp(.5, .1, up), 0, lerp(1.27, 2.95, up) - back * .4 + Math.sin(T * 1.7) * .03));
      o.scale.setScalar(lerp(.16, .3, up));
      m.uniforms.hot.value = lerp(.25, 1.3, ss(t, .5, 3.1)) * (1 - .5 * back);
      o.turn();
    });
    const ring = omenRing(2.5), rm = ring.material;
    addProp({ root: ring, update() { }, dispose() { scene.remove(ring); rm.dispose(); } }, spot(0, 0, .04), () => { ring.rotation.y = CUT.t * .25; rm.opacity = .9 * ss(CUT.t, 2.2, 3.1) * (1 - ss(CUT.t, 5.2, 5.8)); });
    // the sky inside the ball, just large enough for the stage
    const dm = visionMat(), d = new THREE.Mesh(visionGeo(), dm);
    d.renderOrder = -6.8; d.frustumCulled = false;
    addProp({ root: d, update() { }, dispose() { scene.remove(d); dm.dispose(); } }, spot(0), () => {
      const p = clamp((CUT.t - 2.9) / .8, 0, 1);
      d.visible = p > 0;
      dm.uniforms.t.value = T % 600; dm.uniforms.p.value = p; dm.uniforms.a.value = Math.min(1, p * 2, (CUTS.divine.D - CUT.t) * 3);
      dm.uniforms.look.value.set(Math.sin(FACE), Math.cos(FACE)).multiplyScalar(-.5);
    });
  }],
  [.5, () => sfx('scrychime', null, .7)],
  [1.8, () => sfx('orbsend', null, .8)],
  [2.9, () => sfx('visionrise', null, .7)],
  [3.2, () => {
    slam('divine', 5, .8);
    decal(PV.pos, 2.4, 'divine', 4);
    sign(spot(0, 0, 2.95), 'star', EL.divine.c2, 1.4, .7, { spin: .4, grow: .5 });
  }]],
  flow(t, dt) {
    if (t < 1.8) often(dt, 26, () => gather(spot(.5, 0, 1.3), Math.random() < .5 ? EL.divine.l : EL.divine.l2, 1.1, 14, .04));
    if (t > 3.1) often(dt, 40, () => { const q = spot(rnd(.4, 2.8), rnd(6.283), rnd(.2, 3)); starMote(q.x, q.y, q.z); });
    holdLight(CUT, t < 2.2 ? spot(.8, .1, 1.35) : spot(1.5, .4, 2.6), t < 3 ? EL.divine.c : '#c8b8ff', t < .8 ? 3 : t < 2.9 ? 7 : 20, 8);
  } };
