// ============================================================ CLASS SELECT SCENE for the Dreamcaller. How a scene works is at the top of 92_select.js
// He nods off on his feet. A soft tear opens behind one shoulder and Lull leans in to sing to him. Then the other one opens
const NOD = { hx: .62, hz: .16, cx: .2, Rx: .05, Rz: -.14, Re: -.3, Lx: -.75, Lz: .12, Le: -1.2, up: -.03 }, WOKEN = { hx: -.2, cx: -.1, Rx: -1.2, Rz: -.75, Re: -.5, Lx: -1.2, Lz: .75, Le: -.5 };
CUTS.dream = { D: 6.2, hit: 3.5,
  keys: [[0, mix(NOD, { hx: .1, hz: 0 })], [.9, NOD], [2.7, mix(NOD, { hz: .24 })], [3.3, mix(WOKEN, { up: -.12, hx: .3 })], [3.55, mix(BOTH, { up: .04 })], [5, mix(WIDE, { hx: -.1 })], [6.2, HERO]],
  shots: [[0, [.35, 2.7, 1.5, 1.35], [.15, 2.5, 1.6, 1.45], 44], [1.3, [-.5, 3.6, 1.7, 1.75], [-.2, 3.9, 1.7, 1.8], 50], [3.2, [.1, 5.2, .7, 1.9], [-.12, 6, .9, 2], 60], [5.1, [.3, 4.6, 1.5, 1.7], [.2, 4.2, 1.6, 1.7], 50]],
  ev: [[0, () => {
    FX.darkU = T + 6;
    const L = { sing: new Limb('lullHead'), roar: new Limb('dreadHead'), soft: new Limb('lullArm'), claw: new Limb('dreadArm') }, X = [takeTear(1, 0), takeTear(0, 0)], g = new THREE.Group();
    for (const x of X) { x.material.uniforms.side.value.set('#000000'); g.add(x); }
    for (const k in L) { L[k].o.visible = false; L[k].mat.userData.u.uRim.value.setScalar(.05); g.add(L[k].o); }
    addProp({ root: g, update() { }, dispose() { scene.remove(g); X.forEach(giveTear); for (const k in L) { L[k].skel.dispose(); L[k].mat.dispose(); } } }, v3(), () => {
      const t = CUT.t, f = v3(Math.sin(FACE), 0, Math.cos(FACE)), r = v3(f.z, 0, -f.x), at = (x, y, z) => PV.pos.clone().addScaledVector(r, x).addScaledVector(f, z).add(v3(0, y, 0));
      const a = ss(t, .8, 1.1) * (1 - ss(t, 5.7, 6.1)), b = ss(t, 3.05, 3.3) * (1 - ss(t, 5.7, 6.1)), out = ss(t, 5.5, 5.95);
      const p = at(1.75, 2.5, -1.3), q = at(-1.75, 2.6, -1.3), n = f.clone().addScaledVector(r, -.35).normalize(), m = f.clone().addScaledVector(r, .35).normalize();
      setTear(X[0], p, n, 1.5, 2.1, a); setTear(X[1], q, m, 1.6, 2.2, b);
      for (const k of ['sing', 'soft']) L[k].o.visible = a > .05 && t > .9;
      for (const k of ['roar', 'claw']) L[k].o.visible = b > .05 && t > 3.1;
      const s = ss(t, 1, 1.9) * (1 - out), s2 = ss(t, 3.1, 3.5) * (1 - out), shake = t > 3.5 && t < 4.6 ? .05 * Math.sin(t * 70) * (4.6 - t) : 0;
      const wide = ss(t, 3.3, 3.7);
      reachTo(L.sing, p, p.clone().lerp(at(lerp(.78, 1.35, wide), lerp(2.12, 2.75, wide) + .05 * Math.sin(t * 2.2), lerp(-.1, .45, wide)), .15 + .85 * s), n, v3(0, .35, 0), .62, f.clone().addScaledVector(r, -.5 + .3 * wide).setY(-.3 + .1 * wide)).jaw(t > 1.7 && t < 3 ? .2 + .12 * Math.sin(t * 15) : .05 + .3 * wide * (1 - out));
      reachTo(L.soft, p.clone().add(v3(0, -.5, 0)), p.clone().lerp(at(lerp(.62, 2.3, wide), lerp(1.15, 1.5, wide), lerp(.1, .9, wide)), .1 + .9 * s), n, r.clone().multiplyScalar(.5), .42, f.clone().addScaledVector(r, -.6).setY(.1)).fingers(.35 - .3 * wide, .1);
      reachTo(L.roar, q, q.clone().lerp(at(-1.25, 2.75 + shake, .75), .05 + .95 * easeOut(s2)), m, v3(0, .5, 0), .72, f.clone().addScaledVector(r, .16).setY(-.12)).jaw(.12 + .95 * ss(t, 3.35, 3.6) * (1 - ss(t, 4.7, 5.2)) + shake);
      reachTo(L.claw, q.clone().add(v3(0, -.5, 0)), q.clone().lerp(at(-2.25, 1.35, 1.0), .05 + .95 * easeOut(s2)), m, r.clone().multiplyScalar(-.6), .5, f.clone().addScaledVector(r, .5).setY(.1)).fingers(.1, .8);
    });
  }],
  [.85, () => sfx('tearsoft', null, 1)], [1.7, () => sfx('lull', null, .9)], [2.3, () => sfx('lull', null, .8, 1.12)],
  [3.05, () => sfx('tearrip', null, 1.2)],
  [3.5, () => { slam('dream', 5, 1); sfx('growl', null, 1.5); sfx('nightrise', null, .7, 1.5); decal(PV.pos, 2.4, 'dream', 4); gloom(spot(0, -.8, 1.6), 40, 9, { rad: .8 }); dreamDust(spot(0, .8, 1.6), 40, 8, { rad: .8 }); }],
  [5.6, () => sfx('dreamwake', null, .8)]],
  flow(t, dt) {
    if (t < 3.1) often(dt, 14, () => { const a = rnd(6.283); P(PV.pos.x + Math.cos(a) * rnd(.3, 1.3), PV.pos.y + rnd(1, 2.6), PV.pos.z + Math.sin(a) * rnd(.3, 1.3), 0, .25, 0, 1.5, .07, .02, 14, Math.random() < .5 ? HERS : HERS2, .9, { hdr: 2, fin: .3 }); });
    holdLight(CUT, t < 3.1 ? spot(1.4, .5, 2.3) : spot(1.8, -.7, 2.2), t < 3.1 ? '#c9a0ff' : '#ff5a48', t < 3.1 ? 9 : 22, 8);
  } };
