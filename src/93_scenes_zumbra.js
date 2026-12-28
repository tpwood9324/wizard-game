// ============================================================ CLASS SELECT SCENE for the Shadowthief. How a scene works is at the top of 92_select.js
// Her shadow slides out from under her, stands up behind her, far too large, and opens its eyes. Her hands make a wolf and it bites. Then only the shadow is left, and then only her
const UM_WATCH = { Rx: -.2, Rz: -.3, Re: -.4, Lx: -.2, Lz: .3, Le: -.4, hx: .22, cx: .08 }, UM_PUPPET = { Rx: -1.3, Rz: .3, Re: -.85, Lx: -1.3, Lz: -.3, Le: -.85, hx: -.06, cx: -.06 };
CUTS.umbra = { D: 5.6, hit: 3.05,
  keys: [[0, UM_WATCH], [1.1, UM_WATCH], [1.7, mix(WIDE, { hx: -.05, cx: -.05 })], [2.3, UM_PUPPET], [2.85, mix(UM_PUPPET, { up: .04 })], [3.05, mix(POINT, { Lx: -1.4, Lz: -.05, Le: -.1, cx: .16, up: -.06 })], [3.7, mix(POINT, { Lx: -1.4, Lz: -.05, Le: -.1, cx: .12 })], [4.4, mix(HERO, { hx: .16 })], [5.6, mix(HERO, { hx: .02, hz: .08 })]],
  shots: [[0, [.5, 2.7, 2.1, .7], [.3, 3.2, 1.9, .9], 46], [1.25, [-.25, 4.6, .55, 1.7], [.02, 5.1, .6, 2], 54], [2.9, [.12, 5, .6, 1.8], [.36, 5.6, .85, 1.75], 54], [4.2, [.36, 3.4, 1.3, 1.3], [.16, 2.5, 1.5, 1.45], 44]],
  ev: [[0, () => {
    const up = v3(0, 1, 0), back = v3(-Math.sin(FACE), 0, -Math.cos(FACE)), side = v3(back.z, 0, -back.x);
    const flat = umFig('stand', SHADERIM), tall = umFig('stand', '#c9d2f4', { eye: 0, wob: 1.6 }), W = makePuppet('wolf', '#c9d2f4', { eye: 1.5, fray: 1.6 }), g = new THREE.Group();
    g.add(flat, tall, W.root);
    W.root.rotation.order = 'YXZ';
    W.root.scale.setScalar(1.75);
    for (const o of [flat, tall]) o.renderOrder = 7;
    addProp({ root: g, update() { }, dispose() { scene.remove(g); for (const o of [flat, tall]) o.material.dispose(); W.dispose(); } }, v3(), () => {
      g.position.set(0, 0, 0);
      const t = CUT.t, p = PV.pos, out = ss(t, .1, 1.15), rise = ss(t, 1.15, 1.75), gone = ss(t, 3.35, 3.6), home = ss(t, 4.3, 4.75);
      // along the floor, longer and longer
      flat.visible = t < 1.75 || (t > 3.5 && t < 4.75);
      if (t < 2) layCard(flat, _ua.copy(p), back, up, 1.5, (.4 + 2.3 * out) * (1 - rise) + .001);
      // up behind her
      tall.visible = t > 1.15 && t < 4.75;
      const big = lerp(2.9, FIG_W * 1.12, gone), far = lerp(1.5, 0, gone);
      tall.position.copy(p).addScaledVector(back, far);
      tall.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
      tall.scale.set(big, Math.max(.001, big * rise * (1 - home)), 1);
      tall.material.uniforms.eye.value = 2.6 * ss(t, 1.8, 2.05) * (1 - ss(t, 2.4, 2.6)) + 1.6 * gone;
      tall.material.uniforms.a.value = 1 - .75 * ss(t, 2.4, 2.65) * (1 - gone);
      // the wolf
      const w = ss(t, 2.3, 2.7), bite = clamp((t - 2.98) / .07, 0, 1), fade = ss(t, 3.35, 3.65);
      // it looms over her shoulder, opens its mouth at the camera, and snaps
      W.root.visible = w > 0 && fade < 1;
      W.u.foot.value = p.y + .3;
      W.root.position.copy(p).addScaledVector(back, 1.5 - 1.1 * bite).addScaledVector(side, .95).setY(p.y + 2.75 - 2 * (1 - w) - .3 * bite);
      W.root.rotation.set(-.12 * (1 - bite) + .1 * bite, FACE + .5 - .15 * w, .1 * (1 - bite));
      W.open(.85 * ss(t, 2.45, 2.85) * (1 - bite) + .04);
      W.u.gone.value = Math.max(1 - w * 1.4, fade);
      if (t > 3.5 && t < 4.8) { layCard(flat, _ua.copy(p), back, up, 1.5, 1.6 * home * (1 - ss(t, 4.6, 4.75)) + .001); }
    });
  }],
  [.15, () => sfx('shadeslide', null, .9, .8)], [1.2, () => sfx('shadeslide', null, .8, .6)], [1.85, () => sfx('umbra_c', null, .8, .6)], [2.35, () => sfx('growl', null, 1)],
  [3.05, () => { slam('umbra', 5, .9); sfx('wolfsnap', null, 1.1); decal(PV.pos, 2.6, 'umbra', 4); inkPuff(spot(0, 0, 1.2), 70, 10, { rad: .7 }); glints(spot(0, 0, 1.3), 46, 12); }],
  [3.4, () => { sfx('sinkin', null, .9); inkPuff(spot(0, 0, .8), 40, 4, { rad: .5 }); }],
  [4.45, () => { sfx('trade', null, .9); inkPuff(spot(0, 0, .9), 46, 4, { rad: .5 }); glints(spot(0, 0, 1.1), 20, 7); }]],
  flow(t, dt) {
    PV.m.root.visible = t < 3.45 || t > 4.5;   // for a second there is only the shadow
    often(dt, t > 1 ? 34 : 14, () => { const a = rnd(6.283), r = rnd(.5, 2); P(PV.pos.x + Math.cos(a) * r, PV.pos.y + .08, PV.pos.z + Math.sin(a) * r, 0, rnd(.2, .9), 0, 1, .2, .7, 2, INK, .6, { add: 0, fin: .2 }); });
    holdLight(CUT, spot(1.7, .5, 2.3), '#cdd6ff', t > 2.9 && t < 3.4 ? 26 : 13, 8);
  } };
