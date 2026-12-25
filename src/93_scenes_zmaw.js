// ============================================================ CLASS SELECT SCENE for the Maw. How a scene works is at the top of 92_select.js

// He stands in the dark with his head down. Somebody throws three spells at him. The stomach opens, eats all three, thinks about it, and gives them back
const HUNCH = { hx: .45, cx: .2, Rx: .05, Rz: -.2, Re: -.2, Lx: .05, Lz: .2, Le: -.2 }, AGAPE = { hx: -.3, cx: -.34, Rx: .35, Rz: -.95, Re: -.25, Lx: .35, Lz: .95, Le: -.25, up: -.06, l0: -.2, l1: .2, k0: .25, k1: .25 };
const FED = [[1.35, 'fire', .5, 1.75], [1.75, 'ice', -.55, 1.4], [2.1, 'storm', .15, 2]];   // when each spell sets off, what it is, and where from
CUTS.glut = { D: 5.8, hit: 3.6,
  keys: [[0, HUNCH], [.9, HUNCH], [1.35, AGAPE], [2.6, AGAPE], [2.85, mix(HUNCH, { Rx: -.75, Rz: .28, Re: -1.35, Lx: -.75, Lz: -.28, Le: -1.35, hx: .35, cx: .24 })], [3.35, mix(HUNCH, { Rx: -.75, Rz: .28, Re: -1.35, Lx: -.75, Lz: -.28, Le: -1.35, hx: .4, cx: .28 })], [3.6, mix(AGAPE, { cx: -.1, hx: -.1 })], [4.3, mix(AGAPE, { cx: -.2 })], [5, { Rx: .02, Rz: -.34, Re: -.3, Lx: .02, Lz: .34, Le: -.3, cx: -.08, hx: .04 }], [5.8, { Rx: .02, Rz: -.34, Re: -.3, Lx: .02, Lz: .34, Le: -.3, cx: -.08, hx: .04 }]],
  shots: [[0, [.35, 2, 1.75, 1.6], [.12, 1.7, 1.7, 1.6], 42], [1.15, [.5, 2.9, .9, 1.15], [.3, 2.5, 1, 1.12], 46], [2.6, [.05, 1.7, 1.15, 1.08], [-.05, 1.5, 1.12, 1.08], 44], [3.5, [-.35, 4.4, .5, 1.25], [.2, 5.2, .8, 1.25], 54], [4.75, [.22, 3.5, 1, 1.15], [.1, 3.1, 1.1, 1.2], 48]],
  ev: [
    [0, () => { FX.darkU = T + 1.3; sfx('growlgut', null, .9, .7); }],
    [.95, () => { sfx('growlgut', null, 1.2, 1.1); drool(spot(.25, 0, 1.05), 16); }],
    ...FED.map(([t0, el, a, h], i) => [t0, () => {
      const m = new THREE.Mesh(G.sphL, lkMat('mwL' + el, () => gm(EL[el].c, 1.5))), from = spot(5.2, a, h), to = spot(.22, 0, 1.06);
      m.scale.setScalar(.19);
      sfx(el + '_c', null, .8);
      addProp(plain(m), from, () => {
        const k = clamp((CUT.t - t0) / .4, 0, 1);
        m.visible = k < 1;
        m.position.lerpVectors(from, to, k);
        m.scale.setScalar(.19 * (1 - .7 * Math.max(0, k - .75) * 4));
        if (k < 1) fxTrail(el, m.position, _a.subVectors(to, from), .45);
      });
      after0(.4, () => { sfx('gulp', null, 1.2, .85 + i * .15); drool(to, 9); flash(spot(.7, 0, 1.1), EL[el].c, 4, .3, 4); const M = PV.m && PV.m.maw; if (M && M.runes[i]) { M.runes[i].emissive.set(EL[el].c); M.runes[i].emissiveIntensity = 6; } });
    }]),
    [2.9, () => sfx('growlgut', null, 1.3, .6)],
    [3.6, () => {
      const q = spot(.5, 0, 1.08);
      slam('glut', 5, 1.2);
      sfx('retch', null, 1.5, .8);
      sfx('belch', null, .8);
      drool(q, 60, { spd: [4, 14], dir: ahead(), spread: .6 });
      for (let i = 0; i < 5; i++) after0(i * .04, () => soundRing(spot(.8 + i * .7, 0, 1.1), ahead(), .5 + i * .4, i % 2 ? EL.glut.c2 : EL.glut.c, .45));
      FED.forEach(([, el], i) => burst(q, 26, { spd: [6, 15], dir: ahead(), spread: .45, life: [.35, .8], s0: .16, s1: .03, tile: 14, c: EL[el].l, c2: EL[el].l2, hdr: 3, drag: 1.6 }));
      const M = PV.m && PV.m.maw;
      if (M) for (const r of M.runes) r.emissiveIntensity = 0;
      decal(PV.pos, 2.2, 'glut', 4);
      // and the floor joins in behind him
      const F = new THREE.Group(), fangs = [];
      for (let i = 0; i < 9; i++) { const h = new THREE.Group(), f = new THREE.Mesh(bigFang(), toothMat()); h.rotation.y = FACE + lerp(1.25, 5.03, i / 8); f.position.z = 2.5; f.scale.setScalar(i % 2 ? .5 : .68); f.castShadow = true; h.add(f); F.add(h); fangs.push(f); }
      addProp(plain(F), PV.pos, o => fangs.forEach((f, i) => { const up = easeOut((o.t - Math.abs(i - 4) * .03) / .4); f.position.y = -3 * (1 - up) + .04 * Math.sin(T * 4 + i * 2); f.rotation.x = .3 - .06 * Math.sin(T * 2 + i); }));
    }]
  ],
  flow(t, dt) {
    const M = PV.m && PV.m.maw;
    if (M) mawLips(M, t < .9 ? -.55 : t < 2.6 ? 1.35 + .15 * Math.sin(T * 20) : t < 3.5 ? -.6 + .35 * Math.sin(T * 15) : t < 4.3 ? 1.5 : .25 + .15 * Math.sin(T * 1.6), 1 - Math.exp(-14 * dt));
    if (t > 1.1 && t < 2.6) often(dt, 60, () => { const q = spot(.25, 0, 1.06), a = rnd(6.283), r = rnd(.6, 1.6), p = spot(rnd(.9, 2), 0, 1.06); p.x += Math.cos(a) * r * .5; p.y += Math.sin(a) * r * .5; const v = q.clone().sub(p).multiplyScalar(3); P(p.x, p.y, p.z, v.x, v.y, v.z, .32, .05, .02, 1, EL.glut.l2, .9, { hdr: 2, str: .08 }); });
    if (t > 3.6) often(dt, 24, () => swirl(EL.glut.l, 1.7, 14, .06));
    holdLight(CUT, spot(1.1, .4, 1.1), t > 3.6 ? EL.glut.c : '#ff9a6a', t > 3.6 ? 18 : 8, 6);
  } };
