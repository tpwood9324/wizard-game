// ============================================================ CLASS SELECT SCENE for the Tea Witch. How a scene works is at the top of 92_select.js
// She crouches over one small pot in the dark. It boils, six more rise out of the floor around her, and their tea climbs the walls and closes overhead
const BREWING = mix(KNEEL, { Rx: -1.05, Rz: -.1, Re: -.45, Lx: -1.15, Lz: -.15, Le: -.7, hx: .42, cx: .34 }), POUR = { Rx: -1.7, Rz: -.75, Re: -.2, Lx: -.3, Lz: .7, Le: -.8, hx: -.12, cx: -.1, tilt: .35 };
CUTS.tea = { D: 5.8, hit: 3.2,
  keys: [[0, BREWING], [1.2, BREWING], [1.7, mix(BREWING, { hx: .2, up: -.36 })], [2.3, { hx: .1, cx: .1, Lx: -.9, Le: -.8, Rx: -1, Re: -.8 }], [3.2, mix(BOTH, { up: .05 })], [4.2, mix(BOTH, { up: .02 })], [4.9, POUR], [5.8, POUR]],
  shots: [[0, [.75, 2.9, 1.1, .8], [.5, 2.7, 1.05, .9], 44], [2.2, [-.5, 3.4, 1, 1.2], [-.2, 3.8, .8, 1.35], 50], [3.1, [.05, 4.6, .3, 1.8], [.34, 6, .8, 1.9], 58]],
  ev: [[0, () => {
    FX.darkU = T + 2.8;
    // the first pot, and then the others: up out of the floor, one after another
    Object.keys(BREWS).slice(0, 7).forEach((id, i) => {
      const g = potModel(id, true), a = i ? lerp(1, 5.28, (i - 1) / 5) : 0, r = i ? 2 : .85, at = i ? 1.75 + i * .14 : 0;
      g.traverse(o => { if (o.isMesh) o.castShadow = true; });
      addProp(plain(g), spot(r, a), () => {
        const s = CUT.t - at, k = i ? easeOut(clamp(s * 2.2, 0, 1)) : 1, boil = i ? s > .4 : CUT.t > .9;
        g.visible = s >= 0;
        g.position.copy(spot(r, a, i ? (k - 1) * .9 + (CUT.t > 3.2 ? .5 * ss(CUT.t, 3.2, 4) + Math.sin(T * 1.4 + i) * .06 : 0) : 0));
        g.rotation.set(0, FACE + a + 1.2, boil ? Math.sin(T * 24 + i) * .03 : 0);
        if (boil && Math.random() < .3) teaSteam(g.position.x, g.position.y + .8, g.position.z, .12, 1.2, .3);
      });
    });
    // a dome of her own, just large enough for the stage
    const m = domeMat(), o = new THREE.Mesh(domeGeo(), m);
    o.renderOrder = -7; o.frustumCulled = false;
    addProp({ root: o, update() { }, dispose() { scene.remove(o); m.dispose(); } }, spot(0), () => {
      const p = clamp((CUT.t - 2.3) / 1.15, 0, 1);
      o.visible = p > 0;
      o.position.copy(spot(0, 0, -.1));
      o.scale.set(9, 7, 9);
      m.uniforms.t.value = T % 600; m.uniforms.p.value = p; m.uniforms.a.value = Math.min(1, (CUTS.tea.D - CUT.t) * 3);
    });
  }],
  [.9, () => { sfx('kettle', null, .8); const q = spot(.85, 0, .7); flash(q, EL.tea.c, 8, .5, 4); splashTea(q, HONEY, 10, 2); }],
  ...[0, 1, 2, 3, 4, 5].map(i => [1.9 + i * .14, () => { const q = spot(2, lerp(1, 5.28, i / 5), .3); sfx('teaset', null, .5, .9 + i * .08); splashTea(q, BREWS[Object.keys(BREWS)[i + 1]].l, 12, 4); }]),
  [2.3, () => sfx('teadome', null, .8)],
  [3.2, () => {
    slam('tea', 5, .8);
    decal(PV.pos, 2.4, 'tea', 4);
    RAIN.forEach((q, i) => burst(spot(1.6, i * 1.047, .2), Q ? 26 : 12, { spd: [.3, 1.4], up: 10, life: [.5, 1], s0: .16, s1: .04, tile: 14, c: q.l, hdr: 2.2, grav: 11 }));
  }]],
  flow(t, dt) {
    if (t > 3.3) often(dt, 26, () => { const q = RAIN[Math.floor(rnd(6))], x = PV.pos.x + rnd(-2.6, 2.6), z = PV.pos.z + rnd(-2.6, 2.6); P(x, PV.pos.y + 5, z, 0, -9, 0, .55, .13, .1, 14, q.l, 1, { hdr: 2, str: .06 }); });
    holdLight(CUT, t < 2.8 ? spot(1, .2, 1.1) : spot(1.8, .5, 2.4), EL.tea.c, t < .9 ? 4 : t < 2.8 ? 9 : 20, 8);
  } };
