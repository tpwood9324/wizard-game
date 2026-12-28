// ============================================================ CLASS SELECT SCENE for the Glassblade. How a scene works is at the top of 92_select.js
// He walks up holding a handle with nothing on it. The blade is lying about in pieces. They lift, find each other, he whips them round him, and they lock
const HILT = { Rx: -1.0, Rz: -.1, Re: -.75, hx: .32, cx: .14, Lx: -.1, Lz: .25, Le: -.4 };
const glassAct = (n, d, i, G) => { sceneAct(n, d, i); PV.m.A.gl = Object.assign({ L: 3.4 }, G); };
CUTS.glass = { D: 5.6, hit: 3.75,
  keys: [[0, HILT], [1.2, HILT], [2.1, mix(HILT, { hx: .05, cx: 0 })], [2.7, {}], [5.6, {}]],
  shots: [[0, [.35, 1.7, 1.25, 1.05], [.15, 1.9, 1.3, 1.15], 40], [1.35, [-.7, 3.6, .5, 1.1], [-.4, 3.2, .8, 1.25], 48], [2.6, [.25, 5.2, 1.5, 1.2], [.6, 5.7, 1.7, 1.2], 54], [3.6, [.25, 2.9, 1.0, 1.35], [.4, 3.3, 1.1, 1.3], 46]],
  ev: [[0, () => {
    // the pieces, on the floor all round him
    const n = 70, im = new THREE.InstancedMesh(looseShard(), looseGlass(), n), R = seeded(5), eu = new THREE.Euler(), L = Array.from({ length: n }, (_, i) => ({ q: spot(.6 + R() * 2.3, i * 2.4, .03), y: R() * 6, r: R() * 6, at: 1.1 + R() * .7, h: .7 + R() * 1.6, k: 1 + R() * .9 }));
    im.frustumCulled = false;
    im.castShadow = true;
    CUT.bare = true;
    addProp({ root: im, update() { }, dispose() { scene.remove(im); im.dispose(); } }, v3(), () => {
      const t = CUT.t, S = PV.m.staff, g = v3(0, BLADE_Y0, 0).applyMatrix4(S.matrixWorld), tip = v3(0, BLADE_Y1, 0).applyMatrix4(S.matrixWorld);
      im.position.set(0, 0, 0);
      im.visible = t < 2.45;
      if (!im.visible) return;
      L.forEach((p, i) => {
        const up = ss(t, p.at, p.at + .55), home = ss(t, 1.95 + i / n * .32, 2.12 + i / n * .32), a = t * 2 + p.r;
        _a.copy(p.q);
        _a.y += up * p.h + Math.sin(a) * .06 * up;
        _b.lerpVectors(g, tip, i / n);
        _a.lerp(_b, home * home);
        im.setMatrixAt(i, _m.compose(_a, _q.setFromEuler(eu.set(1.57 + up * a, p.y + up * a, 0)), _s.setScalar(p.k * (home >= 1 ? .001 : 1 - home * .6))));
      });
      im.instanceMatrix.needsUpdate = true;
    });
  }],
  [.3, () => sfx('tinkle', null, .5, .7)], [1.15, () => sfx('tinkle', null, .9, .9)], [1.6, () => sfx('tinkle', null, 1, 1.15)], [2, () => sfx('recall', null, .9)],
  [2.4, () => { CUT.bare = false; sfx('snapglass', null, .9, 1.1); PV.m.A.snapT = T; }],
  [2.68, () => { glassAct('gswipe', .5, 1, { W: 1.3 }); sfx('swish', null, 1, 1.1); sfx('tinkle', null, 1); }],
  [3.1, () => { glassAct('gspin', .68, 0, { L: 2.6 }); sfx('swish', null, 1.2, .7); sfx('tinkle', null, 1.2, .9); }],
  [3.75, () => { slam('glass', 5, 1); PV.m.A.snapT = T; sfx('snapglass', null, 1.3, .8); decal(PV.pos, 2.3, 'glass', 4); splinters(spot(0, 0, .3), 26, 9); }]],
  flow(t, dt) {
    PV.m.A.fight = t > 2.62;
    if (CUT.bare) PV.m.staff.userData.gl = { e: 0, big: 1, wide: 1, stain: 0, gone: 1 };
    PV.m.staff.userData.flash = snapFlash(PV.m.A);
    if (t > 1.2 && t < 2.4) { const q = tipNow(); often(dt, 26, () => gather(q, EL.glass.l2, 1.6, 9, .05)); }
    holdLight(CUT, spot(1.4, .7, 1.7), '#dcefff', t < 2.4 ? 9 : 18, 8);
  } };
