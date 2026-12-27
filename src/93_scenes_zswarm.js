// ============================================================ CLASS SELECT SCENE for the Swarmcaller. How a scene works is at the top of 92_select.js
// He stands bent over in the dark. Rats come in from every side, bees climb round him, and then all of it goes up at once with the crows. He is gone, and then he is not
const HUNCH = { Rx: -.5, Rz: -.15, Re: -1.2, Lx: -.5, Lz: .15, Le: -1.2, hx: .5, cx: .42, up: -.08 }, OFFER = { Rx: -1.15, Rz: -.5, Re: -.35, Lx: -1.15, Lz: .5, Le: -.35, hx: .1, cx: .12 };
CUTS.swarm = { D: 6, hit: 3.3,
  keys: [[0, HUNCH], [1.3, HUNCH], [2.1, OFFER], [2.7, mix(HUNCH, { up: -.3 })], [3.25, mix(BOTH, { up: .05 })], [4.5, mix(WIDE, { hx: -.1 })], [5.1, mix(HUNCH, { hx: .12, cx: .28 })], [6, mix(HUNCH, { hx: .05, cx: .26 })]],
  shots: [[0, [.5, 2.9, .35, .55], [.25, 2.7, .5, .8], 46], [1.5, [-.4, 2.6, 1.5, 1.2], [-.1, 2.9, 1.4, 1.35], 48], [3.1, [.1, 5, .5, 1.8], [.35, 5.8, .8, 1.8], 58], [4.75, [.3, 2.9, 1.5, 1.4], [.12, 2.35, 1.6, 1.5], 44]],
  ev: [[0, () => {
    FX.darkU = T + 3;
    const herd = (H, put) => addProp({ root: H.im, update() { }, dispose() { scene.remove(H.im); H.dispose(); } }, v3(), (o, dt) => { H.im.position.set(0, 0, 0); put(H, dt); });
    const at = (h = 0) => v3(PV.pos.x, PV.pos.y + h, PV.pos.z), up = t0 => easeOut(clamp((CUT.t - t0) * 2, 0, 1));
    // rats, from the edge of the light to his feet
    herd(makeHerd('rat', swMany(30), 'floor', { shadow: true, size: 1.1 }), (H, dt) => runHerd(H, at(), lerp(4.2, 1.05, ss(CUT.t, .1, 1.5)) + 1.6 * ss(CUT.t, 3.3, 3.8) - 1.3 * ss(CUT.t, 4.4, 5), dt, { grow: Math.max(.001, up(.05)) }));
    herd(makeHerd('bee', swMany(44), 'storm', { tall: 2.1, size: 1.1 }), (H, dt) => runHerd(H, at(), lerp(1.1, 2.1, ss(CUT.t, 3.2, 3.6)) - 1.1 * ss(CUT.t, 4.4, 5), dt, { grow: Math.max(.001, up(1.2) * (1 - .6 * ss(CUT.t, 4.5, 5.2))) }));
    herd(makeHerd('crow', swMany(20), 'storm', { tall: 3.6, size: 1.15, speed: .8 }), (H, dt) => { H.im.visible = CUT.t > 3.1; if (H.im.visible) runHerd(H, at(.1), lerp(.6, 2.7, ss(CUT.t, 3.1, 3.7)), dt, { grow: Math.max(.001, up(3.1) * (1 - ss(CUT.t, 5, 5.9))) }); });
  }],
  [.15, () => sfx('scurry', null, .8)], [.7, () => sfx('squeak', null, .7)], [1.2, () => sfx('buzz', null, .8)], [1.7, () => sfx('skitter', null, .7)],
  [2.6, () => sfx('buzz', null, 1.1, 1.25)],
  [3.3, () => { slam('swarm', 5, 1); sfx('swarmrise', null, .7, 1.4); sfx('caw', null, 1.1); decal(PV.pos, 2.4, 'swarm', 4); specks(spot(0, 0, 1.1), 110, 12, { rad: .7 }); }],
  [3.75, () => sfx('caw', null, .8, 1.2)],
  [4.75, () => { sfx('scurry', null, 1.1); specks(spot(0, 0, 1), 70, 5, { rad: .7 }); }],
  [5.2, () => sfx('caw', null, .7, .9)]],
  flow(t, dt) {
    PV.m.root.visible = t < 3.35 || t > 4.75;   // while they are all in the air, there is nobody there
    if (t > 3.3 && t < 5) often(dt, 30, () => { const a = rnd(6.283), r = rnd(.5, 2.4); P(PV.pos.x + Math.cos(a) * r, PV.pos.y + rnd(.2, 3), PV.pos.z + Math.sin(a) * r, -Math.sin(a) * 4, .5, Math.cos(a) * 4, .8, .1, .04, 14, Math.random() < .4 ? EL.swarm.l : BUGC, 1, { add: .2, hdr: 1.6 }); });
    holdLight(CUT, t < 3 ? spot(1.1, .5, 1.3) : spot(1.9, .5, 2.4), t < 3 ? '#ffc86a' : EL.swarm.c, t < 3 ? 6 : 22, t < 3 ? 5 : 9);
  } };
