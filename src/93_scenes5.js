// ============================================================ CLASS SELECT SCENE for the Librarian. How a scene works is at the top of 92_select.js
// drifting along with his nose in it, lost in the writing. Somebody makes a noise. One finger goes up, and the whole library agrees with him
const READING = { cx: .16, hx: .42, Rx: -1.05, Rz: .12, Re: -1.0, Lx: -1.05, Lz: -.12, Le: -1.0 };
const HUSHING = { cx: .1, hx: .04, hz: .05, Rx: -1.0, Rz: .52, Re: -1.95, Lx: .1, Lz: .35, Le: -.5 };
CUTS.lore = { D: 5, hit: 3.05,
  keys: [[0, mix(READING, { up: .08, roll: .05 })], [.8, mix(READING, { up: .16, roll: -.05 })], [1.45, mix(READING, { up: .1, roll: .02 })], [1.65, mix(READING, { up: .1, hx: -.05, hy: .5 })], [2.1, mix(READING, { up: .1, hx: -.02, hy: -.35, Lx: -.6, Le: -.7 })], [2.5, mix(HUSHING, { up: .14 })], [3, mix(HUSHING, { up: .18, cx: .16 })], [3.1, mix(HUSHING, { up: .3, cx: -.05 })], [3.9, mix(HUSHING, { up: .24, cx: 0 })], [4.4, mix(WIDE, { up: .16, Rx: -.7, Lx: -.7, Rz: -.8, Lz: .8 })], [5, mix(HERO, { up: .05 })]],
  shots: [[0, [.8, 4.3, 1.1, 1.3], [.4, 3.5, 1.3, 1.45], 46], [1.5, [-.3, 2.3, 1.95, 2.1], [-.1, 1.75, 2.05, 2.15], 42], [2.98, [.05, 4.4, .5, 1.7], [.35, 6, .8, 1.9], 54]],
  ev: [[0, () => {
    sfx('pageflip', null, .8);
    // a small book of his own to read
    const b = makeTome((PV.m.kit.staff + 2) % BOOKS.length);
    b.userData.fold(.3);
    addProp(plain(b), PV.pos, o => { const k = Math.pow(clamp((CUT.t - 2.15) / .3, 0, 1), 2), q = wrist(0).add(wrist(1)).multiplyScalar(.5).addScaledVector(ahead(), .16); q.y += .02 + k * 1.2; o.m.root.position.copy(q); o.m.root.rotation.set(-.55, FACE, k * 3, 'YXZ'); o.m.root.scale.setScalar(Math.max(.001, .42 * (1 - k))); o.m.root.userData.ruffle(.15 + .15 * Math.sin(CUT.t * 9)); });
  }],
  [.5, () => sfx('pageflip', null, .5, 1.3)],
  [1.1, () => sfx('pageflip', null, .5, 1.1)],
  // a crash somewhere behind the camera
  [1.5, () => { sfx('clang', null, .8, 1.5); if (!calm.matches) shakeAt(PV.pos, .25); haWord({ pos: v3(PV.pos.x, PV.pos.y + .35, PV.pos.z) }, '?!', '#d2ecff', '#12357e'); }],
  [2.2, () => { sfx('pageflip', null, .8, .8); spillPages(spot(.5, Math.PI, 1.6), 6, 1.6, 3, .45, 1.6, .2); }],
  // his own hand cannot point, so it is changed for one that can
  [2.2, () => {
    const m = PV.m, old = m.arms[0].H.children.filter(o => o.isMesh && !m.A.wards.includes(o)), skin = old[0] && old[0].material, h = makeHand(1, 0, skin);
    for (const o of old) o.visible = false;
    addProp({ root: h.g, update() { }, dispose() { scene.remove(h.g); for (const o of old) o.visible = true; } }, PV.pos, () => { const p = m.arms[0].H.getWorldPosition(v3()); h.g.position.copy(p); handTurn(h.g.quaternion, UPV, v3(Math.sin(FACE + 1.9), 0, Math.cos(FACE + 1.9))); h.g.scale.setScalar(.2); h.pose(CUT.t < 4.3 ? 'point' : 'open', 0); });
  }],
  [2.5, () => { [2.05, 2.7, 3.58, 4.23].forEach((a, i) => { const g = shelfUnit(2.1, 3.4), q = spot(3.5, a); g.rotation.y = FACE + a + Math.PI; g.traverse(o => { o.castShadow = o.receiveShadow = true; }); addProp(plain(g), v3(q.x, q.y - 4, q.z), o => { const k = 1 - Math.pow(1 - clamp((o.t - i * .06) / .45, 0, 1), 3), out = clamp((CUT.t - 4.55) / .4, 0, 1); o.m.root.position.y = q.y - 3.7 * (1 - k) - 3.8 * out * out; }); }); sfx('wall', null, .8); }],
  [3.05, () => {
    slam('lore', 5, .9);
    sfx('shush', null, 1.5);
    haWord({ pos: v3(PV.pos.x, PV.pos.y + .75, PV.pos.z) }, 'SHHHH!', '#dff0ff', '#12357e');
    const m = shellMat('#3f86ff', 2.2, { side: THREE.DoubleSide }), o = new THREE.Mesh(G.sph, m), p = spot(0, 0, .3), w = runeCrowd(44, '#5aa2ff');
    o.renderOrder = 13;
    o.position.copy(p);
    w.position.copy(p);
    addLive(o, 1.7, k => { o.scale.setScalar(Math.max(.01, 3 * (1 - Math.pow(1 - Math.min(1, k * 6), 3)))); m.uniforms.t.value = T * .35; m.uniforms.a.value = .5 * Math.min(1, (1 - k) * 4); });
    addLive(w, 1.7, k => { const q = 2.95 * (1 - Math.pow(1 - Math.min(1, k * 5), 3)); for (let i = 0; i < 44; i++) { const h = (i + .5) / 44, a = i * 2.39996 + T * .2, s = Math.sqrt(1 - h * h) * q; w.put(i, Math.cos(a) * s, h * q, Math.sin(a) * s, .2, Math.sin(i * 7) * .4, i * 7, .8 * Math.min(1, (1 - k) * 3)); } w.done(); });
    decal(PV.pos, 2.6, 'lore', 4);
    spillPages(spot(1.6, Math.PI, .5), 18, 4, 7, .8, 1.9, 1.5);
  }],
  [4.4, () => { sfx('lore_C', null, .7); spillRunes(spot(0, 0, 1.4), 14, 3, 3, .26, 1, .4); }]],
  flow(t, dt) {
    if (t > 2.3) often(dt, 26, () => swirl(Math.random() < .5 ? EL.lore.l : EL.lore.l2, 1.3, 14, .05));
    else often(dt, 9, () => { const q = spot(rnd(.3, .6), rnd(-.6, .6), 1.25); P(q.x, q.y, q.z, rnd(-.1, .1), rnd(.3, .7), rnd(-.1, .1), 1, .06, .02, 14, EL.lore.l2, .9, { hdr: 2, fin: .2 }); });
    holdLight(CUT, spot(.9, .4, 1.5), EL.lore.c, t > 2.9 ? 18 : 9, 7);
  } };
