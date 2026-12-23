// ============================================================ CLASS SELECT SCENE for the Huntress. How a scene works is at the top of 92_select.js
// a hawk circles, drops, and gets up as somebody with a bow. One arrow goes up. A great many come down
CUTS.hunt = { D: 5.1, hit: 3.55,
  keys: [[0, mix(KNEEL, { Lx: -.3, Lz: .5, Le: -.5, Rx: -.5, Rz: -.4, Re: -.6, hx: .45, cx: .35 })], [1.55, mix(KNEEL, { up: -.46, Lx: -.3, Lz: .6, Le: -.5, Rx: -.4, Rz: -.6, Re: -.4, hx: .5, cx: .42 })], [1.95, mix(KNEEL, { Lx: -.4, Lz: .4, Le: -.5, Rx: -.4, Rz: -.4, Re: -.5, hx: .05, cx: .15 })], [2.35, { cy: -.45, hy: .4, hx: -.3, cx: -.12, l0: .22, l1: -.3, k1: .25 }], [3.1, { cy: -.6, hy: .5, hx: -.42, cx: -.2, l0: .25, l1: -.35, k1: .3 }], [3.5, { cy: -.4, hy: .35, hx: -.2, cx: -.05, l0: .2, l1: -.25, k1: .2 }], [4, mix(HERO, { Lx: -.45, Lz: .55, Le: -.35, Rx: .1, Rz: -.6, Re: -1.1, hz: .1 })], [5.1, mix(HERO, { Lx: -.45, Lz: .55, Le: -.35, Rx: .1, Rz: -.6, Re: -1.1, hz: .1 })]],
  shots: [[0, [.7, 4.6, .9, 2.3], [.2, 4.1, 1.1, 1.8], 52], [1.5, [-.45, 2.9, .55, .95], [-.2, 2.5, .8, 1.15], 46], [2.3, [1.05, 2.5, .8, 1.6], [.8, 2.9, .7, 1.8], 46], [3.2, [.05, 4.9, .4, 1.6], [.35, 6, .75, 1.7], 56]],
  ev: [[0, () => {
    CUT.shot = 0;
    sfx('screech', null, .8);
    const b = makeHawk(false);
    b.root.scale.setScalar(1.3);
    // one and a half turns overhead, then straight down
    addProp(plain(b.root), spot(2.4, 0, 3), o => {
      const t = o.t, k = clamp(t / 1.05, 0, 1), d = clamp((t - 1.05) / .45, 0, 1), at = u => { const a = 1.2 + u * 6.2; return spot(2.5 - u * .7, a, 2.5 + Math.sin(u * 5) * .3); }, q = at(k), n = at(k + .02);
      if (d > 0) { q.lerp(spot(0, 0, .8), d * d); n.copy(spot(0, 0, -.6)); }
      b.root.position.copy(q);
      b.root.lookAt(n);
      b.root.rotateZ(d > 0 ? 0 : .55);
      b.beat(t * 13, d > 0 ? .1 : .7, d * .9);
      b.root.visible = t < 1.5;
      if (t < 1.5 && Math.random() < .5) P(q.x, q.y, q.z, 0, 0, 0, .5, .09, .02, 14, EL.hunt.l, 1, { hdr: 2.6 });
    });
  }],
  [.5, () => sfx('flap', null, .8)], [1.05, () => sfx('screech', null, 1.1, 1.15)],
  [1.5, () => {
    const q = spot(0, 0, .9);
    plumes(q, 70, { spd: [2, 7], rad: .5 });
    fxImpact('hunt', q, 1.3);
    shock(PV.pos, 3, EL.hunt.c, .5);
    decal(PV.pos, 2.2, 'hunt', 5);
    sfx('land', null, 1.1, .8);
    sfx('flap', null, 1.2);
    if (!calm.matches) shakeAt(PV.pos, .3);
  }],
  [2.1, () => { sfx('moonrise', null, .9); const m = moonDisc(1, 1.5); addProp(plain(m), spot(5.5, Math.PI, 3.2), o => { const up = ease(clamp(o.t / 1, 0, 1)); m.position.copy(spot(5.5, Math.PI, .6 + up * 2.9)); m.quaternion.copy(camera.quaternion); m.scale.setScalar(.01 + 2.1 * up); m.material.opacity = Math.min(1, (CUTS.hunt.D - CUT.t) * 2); }); }],
  [3.02, () => {
    const p = tipNow(), d = v3(Math.sin(FACE) * .5, 1, Math.cos(FACE) * .5).normalize(), a = LOOK.greatarrow(), tr = new Trail(EL.hunt.c, .3, 16);
    CUT.shot = T;
    sfx('hunt_c', null, 1.5, .8);
    fxMuzzle('hunt', p, d, 1.4);
    addLive(a, .5, k => { a.position.copy(p).addScaledVector(d, k * 26); a.lookAt(_a.copy(a.position).add(d)); tr.step(a.position); }, () => tr.end());
  }],
  [3.1, () => { const c = { e: { id: -1, team: 0, pos: PV.pos, st: {} }, sp: Object.assign({}, SPELLS.arrowrain, { delay: .4, dur: 1, dmg: 0 }), rk: 1, pw: 1, own: false }; for (const [r, a, s] of [[4.1, Math.PI, 1], [3.6, 1.95, 2], [3.6, 4.35, 3]]) KIND.arrowrain(Object.assign({}, c, { sp: Object.assign({}, c.sp, { n: 46, r: 1.9 }) }), PV.pos, ahead(), spot(r, a), seeded(s)); }],
  [3.55, () => { slam('hunt', 5.5, 1); fxImpact('hunt', spot(2.6, Math.PI, .6), 1.6); plumes(spot(0, 0, 1.4), 40, { spd: [2, 6], rad: .8 }); }]],
  flow(t, dt) {
    PV.m.root.visible = t >= 1.5;   // until then there is only the hawk
    // the bow comes up, draws, lets go, and comes down again
    const up = ss(t, 2, 2.35) * (1 - ss(t, 3.6, 3.95)), shot = CUT.shot && t > 3 ? T - CUT.shot : -1;
    PV.m.A.scene = t > 1.9 && t < 4 ? { up, pitch: lerp(.2, 1.05, ss(t, 2, 2.6)), draw: shot >= 0 ? Math.max(0, 1 - shot / .05) : ss(t, 2.35, 2.85), hand: shot >= 0 ? 1 + Math.min(.25, shot) : ss(t, 2.35, 2.85), nock: shot < 0, sky: 0 } : null;
    if (t > 1.5) often(dt, 18, () => swirl(Math.random() < .5 ? EL.hunt.l : EL.hunt.l2, 1.4, 14, .05));
    if (t > 1.5) often(dt, 7, () => { const q = spot(rnd(.6, 2.6), rnd(6.283), rnd(1.5, 3)); P(q.x, q.y, q.z, rnd(-.3, .3), -.45, rnd(-.3, .3), 2, .13, .11, 8, [.92, .95, 1], .85, { add: .15, spin: 3, fin: .2 }); });
    if (t > 2.35 && t < 3) { const q = tipNow(); often(dt, 70, () => gather(q, EL.hunt.l2, 1.3, 14, .05)); holdLight(CUT, q, EL.hunt.c, 22, 7); }
    else holdLight(CUT, spot(1.3, .5, 1.3), EL.hunt.c, 13, 7);
  } };
