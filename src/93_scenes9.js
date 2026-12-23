// ============================================================ CLASS SELECT SCENES for the Origamist and the Angler. How a scene works is at the top of 92_select.js

// A sheet of wrapping paper on an empty stage. It folds itself into a box, the box has second thoughts, and somebody was in it all along
CUTS.paper = { D: 5.3, hit: 2.75,
  keys: [[0, mix(KNEEL, { cx: .5, hx: .5, Lx: -.6, Lz: -.2, Le: -1.4 })], [2.5, mix(KNEEL, { cx: .5, hx: .5, Lx: -.6, Lz: -.2, Le: -1.4 })], [2.75, mix(WIDE, { up: .22, hx: -.3 })], [3.3, mix(WIDE, { hx: -.1 })], [3.75, { Lx: -1.5, Lz: .25, Le: -.35, hx: .12, hy: .25, cy: -.2 }], [4.3, { Lx: -1.55, Lz: .2, Le: -.3, hx: .1, hy: .25, cy: -.2 }], [4.75, mix(HERO, { hz: .08 })], [5.3, mix(HERO, { hz: .08 })]],
  shots: [[0, [.75, 3.5, 2.3, .5], [.35, 3.3, 1.7, .7], 46], [2.62, [.1, 4.3, .5, 1.25], [.3, 4.9, .8, 1.3], 52], [4.4, [.3, 5, .8, 1.35], [.38, 5.9, .9, 1.5], 54]],
  ev: [[0, () => {
    const f = new Folded(boxNet(.5, 1.05), paperMat('~gift'), 1.1), g = new THREE.Group();
    f.o.rotation.x = -Math.PI / 2;
    g.add(f.o);
    g.scale.setScalar(1.55);
    g.rotation.y = FACE;
    addProp({ root: g, update() { }, dispose() { scene.remove(g); f.g.dispose(); } }, spot(0, 0, .03), (o, dt) => {
      const t = CUT.t, j = t > 1.75 && t < 2.7 ? Math.max(0, Math.sin((t - 1.75) * 6.6)) : 0;
      f.step((t - .35) / 1.25, dt);
      g.rotation.z = Math.sin(t * 38) * .06 * j;
      g.position.y = PV.pos.y + .03 + Math.abs(Math.sin(t * 19)) * .1 * j;
      g.visible = t < 2.74;
    });
    sfx('scroll', null, .5, 1.5);
  }],
  [.4, () => sfx('foldup', null, 1.2, .8)], [.85, () => sfx('foldup', null, 1.1, 1)], [1.3, () => sfx('stamp', null, .7, 1.3)],
  [1.8, () => sfx('clunk', null, .5, .8)], [2.05, () => sfx('clunk', null, .6, .9)], [2.3, () => haWord({ pos: v3(PV.pos.x, PV.pos.y - .3, PV.pos.z) }, '?!', '#ffe9b0', '#8a1a14')],
  [2.75, () => {
    slam('paper', 5.5, 1);
    sfx('paperrip', null, 1.3);
    for (const [pr, n] of [['gift', 40], ['vermilion', 22], ['indigo', 22], ['gold', 18]]) scraps(spot(0, 0, 1.1), n, { print: pr, spd: 8, up: 3, dur: 2.4, size: 1.2 });
    decal(PV.pos, 2.4, 'paper', 4);
  }],
  // four cranes that were in there too
  [2.8, () => { for (let i = 0; i < 4; i++) { const f = new Folded(craneNet(), paperMat('~' + PRINT_NAMES[i]), 2), h = heldNose(f, .55), a0 = i * 1.571; addProp({ root: h, update() { }, dispose() { scene.remove(h); f.g.dispose(); } }, spot(0, 0, 1), (o, dt) => { const k = easeOut(o.t / 1), a = a0 + o.t * 2.1, at = u => spot(lerp(.3, 1.75, k), u, lerp(.8, 1.7 + (i % 2) * .6, k) + Math.sin(o.t * 3 + i) * .12); h.position.copy(at(a)); h.lookAt(at(a + .12)); h.rotateZ(.35); f.live.wingR = f.live.wingL = Math.sin(o.t * 15 + i) * 32; f.step(o.t / .45, dt, true); h.scale.setScalar(.55 * Math.min(1, o.t * 5) * clamp((CUTS.paper.D - CUT.t) * 5, .001, 1)); }); } }],
  // and a tiger, from a rug
  [3.35, () => { const m = makePaperTiger(EL.paper.c2), q = spot(1.95, 1.5); m.root.rotation.y = FACE + .35; m.root.traverse(o => { o.frustumCulled = false; }); addProp(m, q, (o, dt) => { o.m.root.position.copy(q); o.m.root.rotation.y = FACE + .35 - .2 * ss(o.t, .9, 1.3); if (o.t > 1.15 && !o.roar) { o.roar = 1; sfx('dragonroar', null, .4, 1.9); } o.m.update(dt, 0); }); }]],
  flow(t, dt) {
    PV.m.root.visible = t >= 2.72;
    if (t > 2.75) often(dt, 22, () => swirl(Math.random() < .6 ? EL.paper.l : EL.paper.l2, 1.4, 14, .045));
    if (t > .4 && t < 1.7) often(dt, 18, () => { const q = spot(rnd(.6, 1.3), rnd(6.283), rnd(.1, 1.4)); P(q.x, q.y, q.z, 0, rnd(.2, .7), 0, .7, .05, .01, 14, EL.paper.l, 1, { hdr: 2.4 }); });
    holdLight(CUT, spot(1.4, .5, 1.6), EL.paper.c, t > 2.75 ? 20 : 11, 7);
  } };

// A good long wait. A bite! It is a very small fish. Over the shoulder it goes, and something behind catches it
const WAITING = { cx: .1, hx: .18, Rx: -1.05, Rz: -.05, Re: -.5, tilt: .95, Lx: -.75, Lz: -.25, Le: -.9 };
CUTS.angler = { D: 5.9, hit: 4.05,
  keys: [[0, WAITING], [.6, mix(WAITING, { hz: .16, hx: .3 })], [1.05, mix(WAITING, { hz: .2, hx: .36 })], [1.2, mix(WAITING, { hx: .05, up: .03 })], [1.5, mix(WAITING, { cx: .3, up: -.12, l0: -.4, l1: .3, k0: .4, k1: .3, tilt: 1.2 })], [1.85, { cx: -.3, hx: -.15, Rx: -2.1, Rz: -.1, Re: -.4, tilt: -.35, Lx: -.7, Lz: .6, Le: -.5, l0: .25, l1: -.35 }], [2.3, { cx: .05, hx: .2, hy: .3, Rx: -.6, Rz: -.3, Re: -.8, Lx: -1.35, Lz: -.1, Le: -1.15 }], [2.85, { cx: .05, hx: .25, hy: .3, hz: .2, Rx: -.6, Rz: -.3, Re: -.8, Lx: -1.35, Lz: -.1, Le: -1.15 }], [3.15, { cx: -.1, hx: -.05, Rx: -.6, Rz: -.3, Re: -.8, Lx: -2.8, Lz: .4, Le: -.9 }], [3.4, { cx: 0, hx: .05, Rx: -.6, Rz: -.3, Re: -.8, Lx: -.3, Lz: .5, Le: -.4 }], [4, { cx: 0, hx: .05, Rx: -.6, Rz: -.3, Re: -.8, Lx: -.1, Lz: .3, Le: -.4 }], [4.15, { up: -.14, cx: .3, hx: .3, Rx: -.7, Rz: -.4, Re: -1, Lx: -1.2, Lz: .3, Le: -1.7, k0: .5, k1: .5, l0: -.4, l1: -.2 }], [4.9, { up: -.08, cx: .15, hx: -.05, hy: -.5, Rx: -.7, Rz: -.4, Re: -.9 }], [5.4, HERO], [5.9, HERO]],
  shots: [[0, [.95, 3.1, 1.1, .85], [.8, 2.8, 1.05, .95], 46], [1.45, [.5, 2.9, .9, 1.35], [.4, 2.3, 1.35, 1.45], 46], [3.3, [.05, 4.6, .5, 1.7], [.2, 6.4, .7, 2.5], 60], [4.95, [.3, 5, .8, 1.6], [.38, 6, .9, 1.7], 56]],
  ev: [[0, () => {
    waterDisc(spot(2, .12), 1.05, 3.6);
    const b = new THREE.Mesh(G.sphL, sinkerMat());
    b.scale.setScalar(.1);
    CUT.fish = null;
    addProp(plain(b), spot(2, .12), () => { const t = CUT.t, dip = t > 1.05 ? Math.abs(Math.sin((t - 1.05) * 13)) * .17 : 0; b.position.copy(spot(2, .12, .1 + Math.sin(t * 3) * .02 - dip)); b.visible = t < 1.6; });
  }],
  [.5, () => haWord({ pos: v3(PV.pos.x, PV.pos.y + .1, PV.pos.z) }, 'Z z z', '#d8f8ff', '#0d3142')],
  [1.1, () => { sfx('hookset', null, .7); haWord({ pos: v3(PV.pos.x, PV.pos.y + .15, PV.pos.z) }, '!', '#ffe27a', '#8a1a0c'); splashUp(spot(2, .12, .1), .6, 3); }],
  [1.5, () => sfx('reelfast', null, 1)],
  [1.65, () => {
    splashUp(spot(2, .12, .1), 1.6, 7);
    sfx('splash', null, .8, 1.3);
    // all that, for this
    const o = new THREE.Mesh(koiGeo(), koiM());
    o.scale.setScalar(.1);
    o.castShadow = true;
    CUT.fish = o;
    addProp(plain(o), spot(2, .12), q => {
      const t = CUT.t, hand = PV.m.arms[1].H.getWorldPosition(v3()).add(v3(0, .08, 0)), up = clamp((t - 1.65) / .6, 0, 1), away2 = clamp((t - 3.1) / .95, 0, 1), from = spot(2, .12, .1);
      if (away2 <= 0) { o.position.lerpVectors(from, hand, up); o.position.y += Math.sin(up * Math.PI) * 1.4; o.rotation.set(up < 1 ? t * 14 : .2 + Math.sin(t * 24) * .35, FACE + 1.4, 0); q.last = o.position.clone(); }
      else { o.position.lerpVectors(q.last, spot(4.8, Math.PI + .3, 4), away2); o.position.y += Math.sin(away2 * Math.PI) * 1.9; o.rotation.x += .3; }
      o.scale.setScalar(.12 + away2 * .1);
      o.visible = t < 4.05;
    });
  }],
  [2.35, () => haWord({ pos: v3(PV.pos.x, PV.pos.y + .1, PV.pos.z) }, 'oh.', '#d8f8ff', '#0d3142')],
  [3.12, () => sfx('angler_c', null, .8, 1.3)],
  [3.3, () => { sfx('deepcall', null, .8, 1.1); waterDisc(spot(5, Math.PI + .2), 3, 2.6); }],
  [3.62, () => {
    // straight up behind, mouth open, and back down
    const B = makeLeviathan(), g = B.g, S = .92;
    let shut = false;
    addProp({ root: g, update() { }, dispose() { scene.remove(g); g.traverse(q => { if (q.material && q.material.own) q.material.dispose(); }); } }, spot(4.4, Math.PI, -6), o => {
      const u = o.t / 1.75, h = Math.sin(clamp(u, 0, 1) * Math.PI), y = -6.4 + h * 10.6, lean = ss(u, .42, .8);
      g.position.copy(spot(5, Math.PI + .3 - lean * .55, y));
      g.up.set(Math.cos(FACE), .001, -Math.sin(FACE));   // side on, so that you can see what it is
      g.lookAt(spot(5, Math.PI + .3 - lean * 1.6, y + lerp(6, -2, lean)));
      g.scale.setScalar(S);
      B.open(CUT.t < 4.03 ? 1 : Math.max(0, 1 - (CUT.t - 4.03) * 14));
      if (CUT.t > 4.05 && !shut) shut = true;
    });
    splashUp(spot(5, Math.PI + .25, .3), 4, 11);
    sfx('splash', null, 1.5, .6);
    sfx('deeproar', null, .7);
    if (!calm.matches) shakeAt(PV.pos, .5);
  }],
  [4.05, () => { slam('angler', 5.5, 1.1); sfx('bite', null, 1.5, .6); splashUp(spot(4.8, Math.PI + .3, 4), 1.2, 3); haWord({ pos: v3(PV.pos.x, PV.pos.y + 1.1, PV.pos.z) }, 'GULP!', '#c8f8ff', '#0d3142'); decal(PV.pos, 2.4, 'angler', 4); }],
  [4.95, () => { splashUp(spot(4.4, Math.PI, .3), 5, 10); sfx('splash', null, 1.6, .7); for (let i = 0; i < 5; i++) splashUp(spot(rnd(1.2, 2.6), rnd(6.283), rnd(1.5, 2.8)), .5, 1); }]],
  flow(t, dt) {
    if (t < 1.65) { const b = spot(2, .12, .16); line3('cutln', tipNow(), b, { w: .004, sag: t < 1.1 ? .5 : .05, c: LINEC, g: .4 }); }
    else if (t < 2.3 && CUT.fish) line3('cutln', tipNow(), CUT.fish.position, { w: .004, sag: .1, c: LINEC, g: .4 });
    if (t > 4.1) often(dt, 26, () => swirl(Math.random() < .6 ? EL.angler.l2 : EL.angler.l, 1.4, 14, .05));
    holdLight(CUT, spot(1.4, .5, 1.5), t > 4 ? EL.angler.c : '#ffe0c0', t > 4 ? 20 : 11, 7);
  } };
