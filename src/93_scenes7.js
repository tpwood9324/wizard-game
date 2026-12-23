// ============================================================ CLASS SELECT SCENES for the Riftwalker, the Painter and the Cardsharp. How a scene works is at the top of 92_select.js
const NOBODY = { id: -1, team: 0, st: {}, build: { pas: {} } };   // whoever casts a spell that is only for show

// Nobody there. A door opens and he steps out of it. He reaches into another, and his own hand comes out above him and knocks on his hat
const REACHIN = { cx: .12, cy: -.35, hy: -.35, hx: .1, Lx: -1.45, Lz: .75, Le: -.1, Rx: -.6, Rz: -.3 };
CUTS.rift = { D: 5.2, hit: 3.75,
  keys: [[0, { cx: .2, hx: .2 }], [.95, { dz: -.7, cx: .25, l0: -.5, l1: .35 }], [1.45, { cx: 0, l0: 0 }], [1.9, REACHIN], [2.3, REACHIN], [2.42, mix(REACHIN, { hx: .3, cy: -.3 })], [2.55, REACHIN], [2.68, mix(REACHIN, { hx: .3 })], [2.8, mix(REACHIN, { hx: -.5, hy: .1 })], [3.2, mix(REACHIN, { hx: -.62, hy: .15 })], [3.6, mix(WIDE, { up: .05 })], [3.75, mix(WIDE, { up: .16, hx: -.2 })], [4.5, mix(HERO, {})], [5.2, mix(HERO, {})]],
  shots: [[0, [.1, 3.7, 1.1, 1.15], [.2, 3.2, 1.15, 1.2], 46], [1.6, [-.3, 3.5, 1.6, 1.8], [-.1, 3.1, 1.7, 1.85], 50], [3.55, [.05, 4.6, .5, 1.35], [.35, 5.8, .8, 1.5], 56]],
  ev: [[.15, () => { sfx('riftopen', null, .9); tear(spot(.55, Math.PI, 1.05), v3(Math.sin(FACE), 0, Math.cos(FACE)), 1, 1.5, 1.7, 0); }],
  [.95, () => { sfx('riftgo', null, .9); fxImpact('rift', spot(0, 0, 1), .8); }],
  [1.75, () => { sfx('riftopen', null, .6, 1.4); tear(spot(.98, 1.5, 1.35), v3(Math.sin(FACE + 1.5), 0, Math.cos(FACE + 1.5)).negate(), .34, .42, 1.75, 1, { inn: .2 }); tear(spot(.05, Math.PI, 2.5), v3(0, -1, 0), .4, .4, 1.75, 0, { inn: .2 }); }],
  // and here it comes, upside down
  [2.05, () => {
    const m = PV.m, own = m.arms[1].H.children.find(o => o.isMesh), h = makeHand(-1, 0, own && own.material);
    addProp({ root: h.g, update() { }, dispose() { scene.remove(h.g); } }, spot(0, 0, 3), o => { const k = ss(o.t, 0, .2) * (1 - ss(o.t, 1.05, 1.3)), tap = [.35, .62].reduce((q, x) => q + Math.max(0, 1 - Math.abs(o.t - x) * 11), 0); h.g.position.copy(spot(.05, Math.PI, 2.6 - k * .3 - tap * .13)); handTurn(h.g.quaternion, v3(0, -1, 0), v3(Math.sin(FACE), 0, Math.cos(FACE))); h.g.scale.setScalar(Math.max(.001, .3 * k)); h.pose('fist', 0); });
  }],
  [2.42, () => sfx('punch_i', null, .5, 1.6)], [2.68, () => sfx('punch_i', null, .5, 1.5)],
  [2.85, () => haWord({ pos: v3(PV.pos.x + .5, PV.pos.y + .3, PV.pos.z) }, '?', '#c8ffe8', '#2a1255')],
  [3.45, () => { for (let i = 0; i < 6; i++) { const q = spot(2.6 + (i % 2) * .5, lerp(1.9, 4.4, i / 5), 1.2 + (i % 3) * .55); after(i * .05, () => tear(q, v3(PV.pos.x - q.x, .2, PV.pos.z - q.z).normalize(), .62, .95, 1.55, i % 2)); } sfx('riftopen', null, 1.1, .8); }],
  [3.75, () => { slam('rift', 5.5, 1); decal(PV.pos, 2.4, 'rift', 4); wave(spot(0, 0, 1), 1, .6); }]],
  flow(t, dt) {
    PV.m.root.visible = t >= .95;
    if (t > 1 && t < 3.6) often(dt, 14, () => swirl(Math.random() < .5 ? EL.rift.l : [.45, .16, 1], 1.1, 14, .04));
    if (t > 3.7) often(dt, 60, () => { const q = spot(rnd(2, 3.2), rnd(1.8, 4.5), rnd(.6, 2.6)), p = spot(0, 0, 1.2); P(q.x, q.y, q.z, (p.x - q.x) * 1.4, (p.y - q.y) * 1.4, (p.z - q.z) * 1.4, .6, .07, .02, 14, Math.random() < .5 ? EL.rift.l : [.45, .16, 1], 1, { hdr: 2.6 }); });
    holdLight(CUT, spot(1.5, .5, 1.6), EL.rift.c, t > 3.7 ? 22 : 10, 7);
  } };

// He looks at a blank canvas for some time. Then he does all of it at once
const PONDER = { cx: .05, hz: .22, hx: -.1, Lx: -1.2, Lz: -.35, Le: -2.1, Rx: -.7, Rz: -.25 };
CUTS.paint = { D: 5.1, hit: 3.35,
  keys: [[0, PONDER], [.7, mix(PONDER, { hz: -.22 })], [1.15, mix(PONDER, { hz: .1, hx: .1 })], [1.4, { cy: .7, Rx: -1.6, Rz: -1.2, Re: -.2, Lx: .4, Lz: .6, lean: -.05 }], [1.62, { cy: -.7, Rx: -1.6, Rz: .9, Re: -.2, Lx: .4, Lz: .7 }], [1.95, { cy: -.75, Rx: -2.1, Rz: .8, Re: -.3 }], [2.15, { cy: .7, Rx: -1.5, Rz: -1.3, Re: -.15, Lx: .3, Lz: .7 }], [2.55, { turn: 1.5, cy: .5, Rx: -2.6, Rz: -.5 }], [2.95, { turn: 6.283, up: .14, Rx: -2.7, Rz: -.4, Re: -.1, Lz: 1 }], [3.35, mix(SLAM, { turn: 6.283 })], [3.95, mix(SLAM, { turn: 6.283 })], [4.5, mix(HERO, { turn: 6.283, hz: .1 })], [5.1, mix(HERO, { turn: 6.283, hz: .1 })]],
  shots: [[0, [.55, 2.7, 1.45, 1.4], [.3, 2.35, 1.5, 1.45], 44], [1.3, [-.2, 3.4, 1.1, 1.25], [.15, 3.6, 1, 1.25], 50], [3.2, [.05, 4.7, .6, 1.5], [.35, 5.9, .9, 1.6], 56]],
  ev: [[1.42, () => { sfx('bristle', null, 1); sweep(spot(0, 0, 1.25), ahead(), 1.5, .2, 1, .28, PAINTS.red, .8); }], [1.52, () => slosh('red', .7)],
  [1.97, () => { sfx('bristle', null, 1, 1.15); sweep(spot(0, 0, 1.25), ahead(), 1.5, -.2, -1, .28, PAINTS.blue, .8); }], [2.07, () => slosh('blue', -.8)],
  [2.55, () => sfx('bristle', null, 1.2, .8)],
  [2.7, () => slosh('yellow', 2.2)],
  [3.35, () => {
    slam('paint', 4.5, .8);
    sfx('paint_i', null, 1.6, .7);
    const c = { e: Object.assign({ pos: PV.pos }, NOBODY), own: false, pw: 1, rk: 1 };
    for (const [col, r, a, q] of [['red', 2.3, 1.7, 1.9], ['blue', 2.5, 3.1, 2.2], ['yellow', 2.3, 4.5, 1.9], ['blue', 1.6, .9, 1], ['red', 1.7, 5.5, 1]]) { const p = spot(r, a); puddle(c, p, col, q, 1.7, { solo: true }); splash(v3(p.x, p.y + .3, p.z), col, 2, 8); }
    haWord({ pos: v3(PV.pos.x, PV.pos.y + .55, PV.pos.z) }, 'ART!', '#ffe27a', '#8a1450');
  }],
  // three great strokes hang in the air behind him
  [3.3, () => ['red', 'yellow', 'blue'].forEach((col, i) => { const m = wetM(col), o = new THREE.Mesh(lkGeo('ptArc' + i, () => { const r = 2.5 - i * .36; return pipe(Array.from({ length: 13 }, (_, j) => { const a = .12 + j / 12 * 2.9; return [Math.cos(a) * r, Math.sin(a) * r, 0]; }), (t, a) => .19 * (.55 + .45 * Math.sin(t * Math.PI)) * (1 + .1 * Math.sin(a * 6 + t * 30)), 70, 14); }), m); o.castShadow = true; addProp(plain(o), spot(1.7 + i * .02, Math.PI, .25), q => { const k = 1 - Math.pow(1 - clamp((q.t - i * .07) / .3, 0, 1), 3), out = clamp((CUT.t - 4.65) / .4, 0, 1); o.rotation.set(0, FACE, (1 - k) * -2.6); o.scale.setScalar(Math.max(.001, k * (1 - out))); }); })]],
  flow(t, dt) {
    const s = PV.m.staff.userData; s.wet = PAINTS[t < 1.75 ? 'red' : t < 2.4 ? 'blue' : 'yellow'];
    if (t > 1.3) often(dt, 12, () => { const q = tipNow(); P(q.x, q.y, q.z, rnd(-.4, .4), -.3, rnd(-.4, .4), .7, .07, .03, 14, colLin(s.wet), 1, { add: .1, hdr: 1.1, grav: 7 }); });
    if (t > 2.5 && t < 3.3) often(dt, 110, () => swirl(PAINT_L[anyPaint()], 1.4, 14, .1, { add: .1, hdr: 1.2 }));
    holdLight(CUT, spot(1.4, .5, 1.6), '#fff0d8', 10, 7);
  } };
// a bucketful across the stage
function slosh(col, a) {
  const c = { e: Object.assign({ pos: PV.pos }, NOBODY), own: false, pw: 1, rk: 1 }, p = spot(1.7, a);
  sfx('paint_i', null, 1);
  for (let i = 0; i < 5; i++) splash(spot(.6 + i * .3, a * (.6 + i * .1), 1 - i * .16), col, 1.1, 4);
  after(.14, () => puddle(c, p, col, 1.25, 3, { solo: true }));
}

// A deck runs from hand to hand. One card is picked, looked at, and shown to you. You have already lost
const DEALER = { cx: .1, hx: .3, Rx: -1.15, Rz: -.4, Re: -1.0, Lx: -1.15, Lz: .4, Le: -1.0 };
CUTS.card = { D: 5.1, hit: 3.5,
  keys: [[0, DEALER], [.5, mix(DEALER, { Rx: -1.9, Rz: -.7, Re: -.5, hx: .1, cy: .1 })], [1.25, mix(DEALER, { Rx: -1.9, Rz: -.8, Re: -.5, hx: 0 })], [1.5, DEALER], [1.85, mix(DEALER, { Rx: -1.7, Rz: .15, Re: -1.6, hx: .05, Lz: .2 })], [2.45, mix(DEALER, { Rx: -1.7, Rz: .15, Re: -1.6, hx: .05, hz: .08, Lz: .2 })], [2.75, mix(POINT, { Rz: .1, Re: -.35, hx: -.05, hz: .12 })], [3.2, mix(POINT, { Rz: .1, Re: -.35, hz: .12 })], [3.5, mix(WIDE, { up: .06, hx: -.12 })], [4.1, mix(WIDE, { up: .02, hx: -.12 })], [4.6, mix(HERO, { Lx: -1.1, Lz: .3, Le: -1.2, hz: -.1 })], [5.1, mix(HERO, { Lx: -1.1, Lz: .3, Le: -1.2, hz: -.1 })]],
  shots: [[0, [.35, 2.3, 1.4, 1.35], [.1, 2, 1.45, 1.4], 44], [1.65, [-.15, 1.7, 1.6, 1.55], [0, 1.45, 1.6, 1.55], 42], [3.4, [.05, 4.7, .5, 1.6], [.35, 6, .85, 1.75], 56]],
  ev: [[.35, () => {
    sfx('shuffle', null, 1.1);
    // the whole deck, in an arc
    for (let i = 0; i < 26; i++) { const o = cardMesh((i * 7 + 3) % 52, PV.m.kit.staff % BACKS.length); o.castShadow = false; addProp(plain(o), spot(.3, 0, 1.2), q => { const u = clamp((q.t - i * .028) / .42, 0, 1), a = wrist(0), b = wrist(1); o.visible = u > 0 && u < 1; o.position.lerpVectors(a, b, u); o.position.y += Math.sin(u * Math.PI) * .42 + .08; o.quaternion.copy(camera.quaternion); o.rotateY(.5 + u * 5.6); o.rotateZ(.5 - u); o.scale.setScalar(.17); }); }
  }],
  [1.5, () => sfx('card_i', null, .6)],
  [1.8, () => { sfx('card_c', null, .8); const o = cardMesh(38, PV.m.kit.staff % BACKS.length); addProp(plain(o), spot(.4, 0, 1.5), q => { const show = ss(q.t, .85, 1), go = clamp((q.t - 1.5) / .2, 0, 1); o.position.copy(wrist(0)).addScaledVector(ahead(), .06); o.position.y += .3; o.quaternion.copy(camera.quaternion); o.rotateY(Math.PI * (1 - show)); o.rotateZ(.08 * Math.sin(q.t * 3)); o.scale.setScalar(Math.max(.001, .32 * Math.min(1, q.t * 8) * (1 - go))); }); }],
  [2.68, () => { sfx('note', null, .9, 1.6); const q = wrist(0); burst(q, 14, { spd: [.6, 2], life: [.3, .7], s0: .12, s1: .01, tile: 9, c: EL.card.l, hdr: 2.6, spin: 4 }); }],
  [3.3, () => { for (let i = 0; i < 5; i++) { const o = cardMesh(13 * 3 + 8 + i, 0), a = lerp(1.95, 4.35, i / 4), H = i === 4 ? 3.6 : 3.1; addProp(plain(o), spot(2.7, a), q => { const k = clamp((q.t - i * .05) / .24, 0, 1), out = clamp((CUT.t - 4.68) / .35, 0, 1), p = spot(2.7, a, H * .47 + (1 - k * k) * 12 - out * out * H * 1.1); o.position.copy(p); o.rotation.set(0, Math.atan2(camera.position.x - p.x, camera.position.z - p.z) * 0 + FACE + (i - 2) * -.24 + (1 - k) * 4, (i - 2) * -.05); o.scale.set(H, H, H * 3); }); } }],
  [3.5, () => { slam('card', 5, .9); sfx('payout', null, 1); sfx('dicehit', null, 1.2, .7); spillCards(spot(0, 0, 1.3), 24, 5, 7, .4, 1.6, .5); haWord({ pos: v3(PV.pos.x, PV.pos.y + .75, PV.pos.z) }, 'ROYAL FLUSH!', '#ffe27a', '#7a1420'); }]],
  flow(t, dt) {
    PV.m.noFan = t < 4.3;
    if (t > 3.5) often(dt, 30, () => { const q = spot(rnd(.6, 2.4), rnd(6.283), 3.4); P(q.x, q.y, q.z, rnd(-.3, .3), rnd(-1, 0), rnd(-.3, .3), 1.5, .1, .08, 14, EL.card.l, 1, { hdr: 2.2, grav: 3, spin: 5 }); });
    else often(dt, 9, () => swirl(EL.card.l, 1, 9, .06));
    holdLight(CUT, spot(1.3, .5, 1.6), '#ffd890', t > 3.5 ? 18 : 10, 7);
  } };
