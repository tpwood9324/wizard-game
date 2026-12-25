// ============================================================ CLASS SELECT SCENE for the Mask Carver. How a scene works is at the top of 92_select.js

// A dark workshop. He finishes a blank mask, puts it on, and every mask on the wall opens its eyes. Then each beast shows itself in turn
const CARVING = { Rx: -.75, Rz: -.1, Re: -.95, Lx: -.7, Lz: .25, Le: -1.05, hx: .42, cx: .16 }, TAPPED = mix(CARVING, { Lx: -.85, Le: -.7, hx: .48, cx: .22 });
CUTS.carver = { D: 6.2, hit: 3.5,
  keys: [[0, CARVING], [.38, CARVING], [.46, TAPPED], [.7, CARVING], [.98, CARVING], [1.06, TAPPED], [1.3, CARVING], [1.75, { Rx: -1.7, Rz: -.1, Re: -1.1, Lx: -1.7, Lz: .1, Le: -1.1, hx: .1 }], [2.3, { Rx: -2.05, Rz: -.05, Re: -1.55, Lx: -2.05, Lz: .05, Le: -1.55, hx: .2 }], [2.6, { Rx: -2.05, Rz: -.05, Re: -1.55, Lx: -2.05, Lz: .05, Le: -1.55, hx: .2 }], [3, mix(WIDE, { hx: -.15 })], [3.5, mix(WIDE, { up: .05, hx: -.2 })], [6.2, HERO]],
  shots: [[0, [.3, 2.5, 1.35, 1.25], [.12, 2.1, 1.35, 1.28], 44], [1.6, [.2, 1.8, 1.55, 1.5], [.05, 1.45, 1.6, 1.58], 40], [2.55, [.3, 4.6, 1, 1.7], [.1, 5.3, 1.1, 1.8], 52], [3.42, [-.15, 4.4, .4, 1.35], [.3, 5.6, .7, 1.35], 54], [5.1, [.25, 3.9, .9, 1.2], [.1, 3.5, 1, 1.25], 50]],
  ev: [[0, () => {
    FX.darkU = T + 2.5;
    const g = new THREE.Mesh(blankMask(), looseWood());
    g.castShadow = true;
    addProp(plain(g), spot(.5, .1, 1.2), () => {
      const t = CUT.t, k = ease(clamp((t - 1.5) / .85, 0, 1)), a = spot(.46, .12, 1.18), b = spot(.2, 0, 1.72);
      g.visible = t < 3.45;
      g.position.lerpVectors(a, b, k);
      g.scale.setScalar(lerp(.72, .98, k));
      g.rotation.set(lerp(-1.1, 0, k), FACE + (1 - k) * .35, 0, 'YXZ');
    });
    // the wall behind him
    BEAST_KEYS.forEach((b, i) => {
      const o = maskMesh(b, looseWood(), 1.5), eyes = o.children[1], a = Math.PI + (i % 3 - 1) * .52 + (i > 2 ? .12 : -.12), r = 2.7, h = i > 2 ? 1.25 : 2.35;
      eyes.visible = false;
      addProp(plain(o), spot(r, a, h), () => {
        const t = CUT.t, on = t > 2.62 + i * .08, fly = ease(clamp((t - 3.3) / .5, 0, 1)), w = a + fly * Math.sin((t - 3.3) * .9) * .35;
        if (on && !eyes.visible) { eyes.visible = true; sfx('knock', null, .5, 1.1 + i * .12); }
        o.position.copy(spot(lerp(r, 2.1, fly), w, h + Math.sin(T * 1.6 + i) * .05 * (on ? 1 : 0)));
        o.lookAt(PV.pos.x + (o.position.x - PV.pos.x) * (2 - fly * .4), o.position.y, PV.pos.z + (o.position.z - PV.pos.z) * (2 - fly * .4));
        if (fly < 1) o.rotation.set(0, FACE + (i % 3 - 1) * -.2, 0);
      });
    });
  }],
  ...[.46, 1.06].map((t, i) => [t, () => { const q = spot(.55, .1, 1.24); sfx('knock', null, .8, 1.5 + i * .15); chips(q, 12, { spd: [1, 3] }); }]),
  [2.3, () => { sfx('maskon', null, 1.2); flash(spot(.9, 0, 1.7), EL.carver.c2, 5, .3, 5); }],
  // one body after another, each breaking out of the last
  ...[[3.5, 'bull', 'mbash', .7], [4.05, 'spider', 'mroar', .6], [4.6, 'cobra', 'mstare', .8], [5.2, 'monkey', 'mroar', .9]].map(([t0, b, move, d], i, L) => [t0, () => {
    if (!i) { slam('carver', 5.5, 1.1); sfx('drumroll', null, .9, 1.2); decal(PV.pos, 2.4, 'carver', 4); }
    const S = woodSkin(PV.m.kit.staff), w = makeCarved(b, S), A = { act: { n: move, t: T, d, i: 0 } }, end = i < L.length - 1 ? L[i + 1][0] : 99;
    chips(spot(0, 0, 1), 34, { spd: [3, 9] });
    paintDust(spot(0, 0, 1), 18, b);
    shock(PV.pos, 3, PAINT[b][4], .4);
    sfx(BEAST_CRY[b][0], null, 1.1, BEAST_CRY[b][1]);
    sfx('woodcrack', null, .8, .8 + i * .1);
    addProp({ root: w.root, update() { }, dispose() { w.drop(); S.wood.dispose(); } }, PV.pos, (o, dt) => {
      const g = o.t < .25 ? lerp(.55, 1.15, easeOut(o.t / .25)) : lerp(1.15, 1.05, clamp((o.t - .25) * 5, 0, 1));
      w.root.visible = CUT.t < end;
      w.root.rotation.y = FACE;
      w.root.scale.setScalar(g);
      w.step(dt, A, 0, 0, 0, 0, true);
    });
  }])],
  flow(t, dt) {
    PV.m.root.visible = t < 3.5;
    if (t < 1.4) often(dt, 5, () => { const q = spot(.5, .1, 1.2); chips(q, 1, { spd: [.3, 1.2] }); });
    if (t > 3.5) often(dt, 26, () => swirl(colLin(PAINT[pick(BEAST_KEYS)][4]), 1.6, 14, .055));
    holdLight(CUT, t < 2.5 ? spot(.7, .2, 1.5) : spot(1.8, .4, 2.2), t < 2.5 ? '#ffc27a' : EL.carver.c, t < 2.5 ? 7 : 22, t < 2.5 ? 4 : 9);
  } };
