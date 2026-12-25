// ============================================================ THE MASK CARVER'S SIX MASKS, and the wooden bodies that grow behind them
// Everything is carved out of painted wood: each piece carries its own colours, so one material paints a whole beast.
// A mask looks along +z and its middle is at 0. A body stands on the floor at 0 and faces +z
const WOOD_TINT = ['#ffffff', '#7d6a60', '#f4f2ea', '#d98a78', '#a9b8b6', '#ffd76a'];
const PAINT = {   // main, second, pale, dark, bright
  bull: ['#b5301f', '#7c1d16', '#f0dcae', '#241210', '#f0a92c'],
  monkey: ['#d9822a', '#8f4a1c', '#f6dcae', '#33190f', '#20a596'],
  turtle: ['#3f9a5c', '#1f5a44', '#e9e0a8', '#12261f', '#e8b63a'],
  spider: ['#3b2c50', '#241a35', '#e8d8c0', '#0d0914', '#ff4a34'],
  chameleon: ['#35b97c', '#1b7a63', '#f4e58c', '#123027', '#f0579f'],
  cobra: ['#d8a22a', '#1e5560', '#f8e6b0', '#101e24', '#26c0b4']
};
// one piece in one colour
function cut(g, col) {
  const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, c = colLin(col), a = new Float32Array(n * 3);
  for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k);
  for (let i = 0; i < n; i++) { a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2]; }
  q.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return q;
}
const carved = (k, L) => lkGeo('mk' + k, () => mergeGeometries(L()));
const both = f => [f(-1), f(1)];
const woodMat = (tint, o = {}) => pbr('wood', WOOD_TINT[tint % WOOD_TINT.length], Object.assign({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, roughness: tint === 5 ? .5 : .85, metalness: tint === 5 ? .45 : 0, map: null, emissive: '#2a1206', emissiveIntensity: .35 }, o));   // paint, so the grain shows as relief and not as brown
const looseWood = (tint = 0) => lkMat('mkW' + tint % WOOD_TINT.length, () => woodMat(tint));   // for pieces that belong to nobody in particular
const eyeGlow = b => lkMat('mkE' + b, () => gm({ bull: '#ffb02a', monkey: '#ffe14a', turtle: '#8dffb0', spider: '#ff3a24', chameleon: '#ff7ac0', cobra: '#5affea' }[b], 5));

// ---- the shell every mask is cut from: half an egg. at(x, y): the point on it, set(...) puts a piece there facing outward
const FACE_OF = { bull: [.21, .27, .16], monkey: [.23, .25, .15], turtle: [.26, .225, .19], spider: [.21, .26, .15], chameleon: [.19, .27, .17], cobra: [.17, .27, .15] };
function maskKit(b) {
  const [a, h, d] = FACE_OF[b], at = (x, y, out = 0) => { const z = Math.sqrt(Math.max(.02, 1 - (x / a) ** 2 - (y / h) ** 2)) * d, n = v3(x / a / a, y / h / h, z / d / d).normalize(); return { p: v3(x, y, z).addScaledVector(n, out), n }; };
  const set = (g, x, y, out = 0, roll = 0) => { const q = at(x, y, out); return g.rotateZ(roll).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 0, 1), q.n)).translate(q.p.x, q.p.y, q.p.z); };
  const shell = col => cut(new THREE.SphereGeometry(1, 16, 12, 0, Math.PI).scale(a, h, d), col);
  const bar = (w, t, z = .02) => new THREE.BoxGeometry(w, t, z, 3, 1, 1);
  const dot = r => new THREE.CylinderGeometry(r, r, .018, 9).rotateX(Math.PI / 2);
  const socket = (r, x = 1, y = 1) => new THREE.TorusGeometry(r, r * .34, 5, 12).scale(x, y, 1);
  return { set, at, shell, bar, dot, socket };
}
const MASK_PARTS = {
  bull(K, [A, B, P0, D, X]) {
    return [K.shell(A),
      cut(new RoundedBoxGeometry(.25, .17, .17, 1, .05).translate(0, -.16, .13), P0),
      ...both(s => cut(new THREE.SphereGeometry(.03, 7, 5).translate(s * .065, -.14, .215), D)),
      cut(new THREE.TorusGeometry(.055, .013, 6, 16).translate(0, -.205, .215), X),
      ...both(s => cut(curveTube([[s * .15, .19, .02], [s * .34, .21, .03], [s * .44, .33, .06], [s * .4, .5, .1]], .055, .008, 16, 7), P0)),
      ...both(s => cut(new THREE.TorusGeometry(.055, .017, 5, 10).rotateY(Math.PI / 2).translate(s * .21, .195, .025), X)),
      ...both(s => cut(new THREE.ConeGeometry(.045, .17, 5).rotateZ(s * -1.75).translate(s * .27, .09, 0), B)),
      ...both(s => cut(K.set(K.bar(.13, .045, .05), s * .09, .1, .015, s * .42), D)),
      cut(K.set(new THREE.CylinderGeometry(.07, .07, .02, 4).rotateX(Math.PI / 2), 0, .165, .004), X),
      ...both(s => cut(K.set(K.bar(.012, .14), s * .155, -.04, .003, s * .25), P0)), ...both(s => cut(K.set(K.socket(.036, 1.2), s * .09, .045, .004), D))];
  },
  monkey(K, [A, B, P0, D, X]) {
    return [K.shell(A),
      ...both(s => cut(new THREE.SphereGeometry(1, 11, 8).scale(.092, .1, .04).translate(s * .073, .055, .125), P0)),
      cut(new THREE.SphereGeometry(1, 12, 8).scale(.15, .1, .1).translate(0, -.115, .11), P0),
      cut(new THREE.TorusGeometry(.095, .02, 5, 14, 2.5).rotateZ(Math.PI + .32).scale(1, .75, 1).translate(0, -.095, .195), D),
      ...[-2, -1, 0, 1, 2].map(i => cut(new THREE.BoxGeometry(.026, .032, .02).translate(i * .032, -.152 + Math.abs(i) * .012, .2), '#fff6dc')),
      ...both(s => cut(new THREE.SphereGeometry(.012, 6, 5).translate(s * .02, -.055, .208), D)),
      ...both(s => cut(new THREE.CylinderGeometry(.085, .085, .035, 11).rotateX(Math.PI / 2).translate(s * .27, .05, .01), B)), ...both(s => cut(new THREE.CylinderGeometry(.052, .052, .045, 11).rotateX(Math.PI / 2).translate(s * .27, .05, .012), P0)),
      ...[-2, -1, 0, 1, 2].map(i => cut(new THREE.ConeGeometry(.036, .17 - Math.abs(i) * .025, 5).rotateZ(-i * .3).translate(i * .055, .27 - Math.abs(i) * .02, .03), i % 2 ? X : B)),
      ...both(s => cut(K.set(K.bar(.1, .024, .03), s * .075, .15, .012, s * .25), D)), ...both(s => cut(K.set(K.bar(.014, .1), s * .175, -.03, .004, s * .5), X)), ...both(s => cut(K.set(K.socket(.034), s * .073, .055, .02), D))];
  },
  turtle(K, [A, B, P0, D, X]) {
    const hex = (r, t) => new THREE.CylinderGeometry(r * .62, r, t, 6).rotateX(Math.PI / 2);
    return [K.shell(A),
      // a hooked beak over a heavy jaw
      cut(new THREE.SphereGeometry(1, 12, 9).scale(.165, .095, .2).translate(0, -.055, .14), P0), cut(new THREE.ConeGeometry(.07, .11, 5).rotateX(Math.PI - .28).translate(0, -.115, .312), P0),
      cut(new RoundedBoxGeometry(.33, .022, .24, 1, .008).translate(0, -.125, .13), D), cut(new RoundedBoxGeometry(.29, .07, .21, 1, .03).translate(0, -.175, .1), B), ...both(s => cut(new THREE.SphereGeometry(.014, 6, 5).translate(s * .04, -.01, .325), D)),
      // scales on the crown, each with a gold edge
      ...[[0, .15, .085], [-.115, .165, .06], [.115, .165, .06], [-.2, .09, .046], [.2, .09, .046]].flatMap(([x, y, r]) => [cut(K.set(hex(r * 1.16, .022), x, y, .004), X), cut(K.set(hex(r, .05), x, y, .018), B)]),
      // a scowl
      ...both(s => cut(K.set(new RoundedBoxGeometry(.155, .055, .09, 1, .015), s * .12, .075, .03, s * .36), B)), ...both(s => cut(K.set(K.bar(.15, .016, .095), s * .122, .05, .032, s * .36), X)),
      // spines behind the cheeks
      ...both(s => [0, 1, 2].map(i => cut(new THREE.ConeGeometry(.04 - i * .005, .17 - i * .025, 5).rotateZ(s * (-1.15 - i * .38)).translate(s * (.285 - i * .012), .04 - i * .085, .02), i % 2 ? X : B))).flat(),
      ...both(s => cut(K.set(K.bar(.1, .016), s * .19, -.035, .004, s * .5), P0)), ...both(s => cut(K.set(K.bar(.075, .016), s * .19, -.075, .004, s * .5), P0)), ...both(s => cut(K.set(K.socket(.04, 1.3, .8), s * .118, .022, .006), D))];
  },
  spider(K, [A, B, P0, D, X]) {
    return [K.shell(A),
      cut(K.set(new THREE.CylinderGeometry(.07, .07, .018, 3).rotateX(Math.PI / 2), 0, -.015, .004, Math.PI), X), cut(K.set(new THREE.CylinderGeometry(.055, .055, .018, 3).rotateX(Math.PI / 2), 0, -.095, .004), X),
      ...both(s => cut(curveTube([[s * .06, -.17, .1], [s * .115, -.24, .15], [s * .075, -.36, .15], [s * .03, -.41, .12]], .036, .005, 14, 7), P0)), ...both(s => cut(new THREE.SphereGeometry(.05, 8, 6).translate(s * .06, -.165, .1), B)),
      // a crown of little legs
      ...[-3, -2, -1, 1, 2, 3].map(i => { const s = Math.sign(i), k = Math.abs(i); return cut(curveTube([[s * (.06 + k * .035), .24 - k * .045, .04], [s * (.12 + k * .06), .38 - k * .05, .03], [s * (.17 + k * .085), .3 - k * .075, .08]], .02, .004, 10, 5), k % 2 ? B : A); }),
      ...both(s => cut(K.set(K.bar(.014, .13), s * .16, -.02, .004, s * .2), P0)), ...both(s => cut(K.set(K.socket(.044), s * .072, .055, .002), D)), ...both(s => cut(K.set(K.socket(.026), s * .148, .1, .002), D))];
  },
  chameleon(K, [A, B, P0, D, X]) {
    return [K.shell(A),
      cut(new THREE.SphereGeometry(1, 12, 9).scale(.028, .2, .16).rotateX(-.35).translate(0, .29, -.01), B), ...[0, 1, 2, 3].map(i => cut(new THREE.ConeGeometry(.024, .075, 4).rotateX(.5 - i * .42).translate(0, .33 + Math.sin(i * 1.05) * .13, .13 - i * .085), X)),
      // eyes on turrets, looking different ways
      ...both(s => cut(new THREE.ConeGeometry(.095, .14, 11, 1, true).rotateZ(s * -1.15).rotateY(s * -.55).translate(s * .17, .06, .09), P0)), ...both(s => cut(new THREE.TorusGeometry(.082, .015, 5, 14).rotateY(s * .95).translate(s * .145, .05, .075), X)),
      cut(new RoundedBoxGeometry(.27, .024, .1, 1, .008).translate(0, -.135, .105), D), cut(new THREE.SphereGeometry(1, 10, 7).scale(.15, .055, .1).translate(0, -.09, .1), A),
      ...both(s => cut(K.set(new THREE.TorusGeometry(.04, .009, 5, 14, 4.6), s * .1, -.045, .004, s), X)), ...both(s => cut(K.set(K.bar(.1, .014), s * .06, -.2, .003, s * .3), P0)), cut(K.set(K.dot(.026), 0, .1, .003), P0), cut(K.set(K.dot(.018), 0, .16, .003), X)];
  },
  cobra(K, [A, B, P0, D, X]) {
    return [
      ...both(s => cut(new THREE.SphereGeometry(1, 14, 9).scale(.21, .3, .035).rotateY(s * .42).rotateZ(s * .1).translate(s * .22, .0, -.045), B)), ...both(s => cut(new THREE.TorusGeometry(.06, .02, 5, 16).scale(1, 1.3, 1).rotateY(s * .42).translate(s * .26, .04, .005), X)),
      ...both(s => cut(new THREE.SphereGeometry(.033, 8, 6).scale(1, 1.3, .5).translate(s * .265, .04, .004), P0)),
      ...[-2, -1, 0, 1, 2].flatMap(i => both(s => cut(new THREE.BoxGeometry(.13, .013, .014).rotateY(s * .42).rotateZ(s * (.15 + i * .05)).translate(s * .25, i * .062 - .135 * (i === 2 ? -.4 : 0), i < 0 ? -.008 : -.022), P0))),
      K.shell(A), cut(new RoundedBoxGeometry(.2, .1, .15, 1, .035).translate(0, -.12, .12), A), cut(new RoundedBoxGeometry(.18, .02, .15, 1, .006).translate(0, -.175, .115), D),
      ...both(s => cut(new THREE.ConeGeometry(.018, .14, 6).rotateX(Math.PI - .12).translate(s * .062, -.235, .17), '#fff6dc')),
      cut(fuse([curveTube([[0, -.18, .16], [0, -.21, .25], [.03, -.25, .31]], .011, .004, 8, 5), curveTube([[0, -.2, .23], [-.012, -.22, .27], [-.035, -.24, .31]], .008, .004, 6, 5)]), '#e8342c'),
      cut(K.set(new THREE.CylinderGeometry(.05, .05, .02, 4).rotateX(Math.PI / 2), 0, .13, .004), X), ...[.19, .225].map(y => cut(K.set(K.dot(.018), 0, y, .003), D)), ...both(s => cut(K.set(K.bar(.1, .03, .04), s * .07, .065, .012, s * .5), D)), ...both(s => cut(K.set(K.socket(.028, 1.4, .8), s * .075, .02, .004), D))];
  }
};
const MASK_EYES = {
  bull: [[.09, .045, .024]], monkey: [[.073, .055, .022, .02]], turtle: [[.118, .022, .028, .006]], spider: [[.072, .055, .034], [.148, .1, .019], [.04, .13, .016], [.1, .155, .013]], chameleon: [], cobra: [[.075, .02, .02]]
};
const maskGeo = b => carved('F' + b, () => MASK_PARTS[b](maskKit(b), PAINT[b]));
const maskLights = b => lkGeo('mkEy' + b, () => {
  const K = maskKit(b), L = MASK_EYES[b].flatMap(([x, y, r, out = 0]) => both(s => K.set(new THREE.SphereGeometry(r, 8, 6).scale(1.2, .85, .7), s * x, y, out)));
  if (b === 'chameleon') L.push(...both(s => new THREE.SphereGeometry(.034, 9, 7).translate(s * .222, .083, .12)));
  return fuse(L);
});
// a mask on its own
function maskMesh(b, mat, scale = 1) {
  const g = new THREE.Group(), a = new THREE.Mesh(maskGeo(b), mat), e = new THREE.Mesh(maskLights(b), eyeGlow(b));
  a.castShadow = true;
  g.add(a, e);
  g.scale.setScalar(scale);
  return g;
}
// one that was never painted: hollow eyes and a mouth full of teeth
const blankMask = () => carved('Fblank', () => {
  const K = maskKit('monkey'), W0 = '#d8b98c', D = '#1d0f08';
  return [K.shell(W0), ...both(s => cut(K.set(new THREE.SphereGeometry(.052, 9, 7).scale(1.15, .9, .3), s * .085, .05, 0, s * -.3), D)), ...both(s => cut(K.set(K.bar(.13, .035, .04), s * .085, .115, .01, s * -.35), '#b08d5e')), cut(new THREE.ConeGeometry(.032, .13, 4).translate(0, -.005, .155), '#c4a272'),
    cut(K.set(new THREE.SphereGeometry(1, 10, 7).scale(.105, .05, .02), 0, -.125, 0), D), ...[-2, -1, 0, 1, 2].flatMap(i => [cut(new THREE.ConeGeometry(.015, .045, 4).rotateX(Math.PI).translate(i * .035, -.098, .137 - Math.abs(i) * .006), '#fff3d6'), cut(new THREE.ConeGeometry(.015, .045, 4).translate(i * .035, -.152, .128 - Math.abs(i) * .006), '#fff3d6')])];
});

// ============================================================ THE BODIES
const peg = (r0, r1, L, col, sides = 7) => cut(new THREE.CylinderGeometry(r0, r1, L, sides).translate(0, -L / 2, 0), col);
const knuckle = (r, col, y = 0) => cut(new THREE.IcosahedronGeometry(r, 1).translate(0, y, 0), col);
const bandOf = (r, y, col, t = .022) => cut(new THREE.CylinderGeometry(r, r, t * 2, 9).translate(0, y, 0), col);
const egg = (x, y, z, col, px = 0, py = 0, pz = 0) => cut(new THREE.SphereGeometry(1, 11, 8).scale(x, y, z).translate(px, py, pz), col);
const hoof = (r, col) => cut(new THREE.CylinderGeometry(r * .8, r * 1.15, r * 1.7, 8).translate(0, -r * .85, .02), col);
const clawsOut = (n, gap, L, col, y, z) => [...Array(n)].map((_, i) => { const x = (i - (n - 1) / 2) * gap; return cut(curveTube([[x, y, z], [x * 1.15, y - L * .2, z + L * .6], [x * 1.2, y - L * .7, z + L]], .019, .003, 8, 5), col); });

// the numbers of each two-legged body. hip: how high. arm, leg: length of upper and lower parts. ra, rl: how thick. sh: how far out the shoulders are
const BUILD_OF = {
  bull: { hip: .92, arm: [.42, .4], leg: [.44, .42], ra: .115, rl: .125, sh: .43, hs: .17, chest: .42, neck: [0, .5, .2], head: 1.35, lean: .3 },
  monkey: { hip: .78, arm: [.48, .48], leg: [.36, .36], ra: .075, rl: .085, sh: .3, hs: .15, chest: .36, neck: [0, .47, .12], head: 1.2, lean: .42 },
  turtle: { hip: .64, arm: [.34, .32], leg: [.31, .3], ra: .125, rl: .145, sh: .47, hs: .25, chest: .36, neck: [0, .5, .3], head: 1.3, lean: .16 },
  chameleon: { hip: .8, arm: [.4, .4], leg: [.38, .36], ra: .06, rl: .07, sh: .26, hs: .15, chest: .36, neck: [0, .44, .2], head: 1.25, lean: .5 }
};
const CARVED_TORSO = {
  bull: ([A, B, P0, D, X]) => ({ hips: [egg(.25, .2, .2, B), bandOf(.25, .1, X), cut(new THREE.CylinderGeometry(.2, .33, .32, 9, 1, true).translate(0, -.16, 0), P0), ...[...Array(9)].map((_, i) => cut(new THREE.ConeGeometry(.07, .16, 4).rotateX(Math.PI).translate(Math.sin(i * .698) * .3, -.36, Math.cos(i * .698) * .3), i % 2 ? X : A))],
    chest: [egg(.42, .36, .3, A, 0, .22, 0), egg(.3, .2, .24, B, 0, .42, -.14), egg(.26, .22, .1, P0, 0, .2, .24), ...[0, 1, 2].map(i => cut(new THREE.BoxGeometry(.3 - i * .06, .025, .03).translate(0, .3 - i * .09, .335 - i * .004), X)), ...both(s => egg(.17, .16, .17, B, s * .42, .38, 0))] }),
  monkey: ([A, B, P0, D, X]) => ({ hips: [egg(.17, .16, .15, B), bandOf(.18, .07, X)], chest: [egg(.26, .29, .21, A, 0, .16, 0), egg(.16, .2, .08, P0, 0, .13, .17), cut(new THREE.TorusGeometry(.055, .013, 5, 14).translate(0, .14, .25), X), ...both(s => egg(.1, .1, .1, B, s * .28, .33, 0))] }),
  turtle: ([A, B, P0, D, X]) => {
    const W = .6, H = .66, Z = .46, Y = .16, dome = (x, y) => { const z = -Math.sqrt(Math.max(.06, 1 - (x / W) ** 2 - (y / H) ** 2)) * Z; return { p: v3(x, Y + y, z - .04), n: v3(x / W / W, y / H / H, z / Z / Z).normalize() }; };
    const plate = (x, y, r, t, col) => { const q = dome(x, y); return cut(new THREE.CylinderGeometry(r * .35, r, t, 6).translate(0, t * .3, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), q.n)).translate(q.p.x, q.p.y, q.p.z), col); };
    return { hips: [egg(.29, .19, .21, B), bandOf(.3, .1, X)],
      chest: [
        // only the back half is dome, so nothing comes through the belly
        cut(new THREE.SphereGeometry(1, 16, 12, Math.PI, Math.PI).scale(W, H, Z).translate(0, Y, -.04), B),
        ...[[0, .36], [0, .02], [0, -.32]].flatMap(([x, y]) => [plate(x, y, .185, .05, D), plate(x, y, .165, .17, X)]),
        ...both(s => [[.3, .2], [.3, -.16]].flatMap(([x, y]) => [plate(s * x, y, .175, .05, D), plate(s * x, y, .155, .14, A)])).flat(),
        // the rim: a ring of thick scales, seen from every side
        ...[...Array(16)].map((_, i) => { const a = i / 16 * 6.2832, r = i % 2 ? .1 : .115; return cut(new THREE.CylinderGeometry(r * .5, r, .2, 5).rotateZ(-a).translate(Math.sin(a) * (W + .035), Y + Math.cos(a) * (H + .035), -.02), i % 2 ? A : X); }),
        // the belly, in rows
        egg(.4, .46, .2, D, 0, .12, .06), ...[0, 1, 2, 3].flatMap(i => both(s => { const w = [.2, .27, .27, .2][i]; return cut(new RoundedBoxGeometry(w, .17, .07, 1, .025).rotateY(s * .3).translate(s * (w / 2 + .012), .42 - i * .19, [.2, .255, .255, .2][i]), P0); })),
        // a collar for the neck to come out of
        cut(new THREE.CylinderGeometry(.17, .2, .16, 9).rotateX(.9).translate(0, .44, .16), A), cut(new THREE.CylinderGeometry(.205, .205, .035, 9).rotateX(.9).translate(0, .42, .13), X),
        ...both(s => cut(new THREE.CylinderGeometry(.05, .2, .15, 6).rotateZ(s * -.95).translate(s * .47, .43, .03), B)), ...both(s => cut(new THREE.CylinderGeometry(.215, .215, .035, 6).rotateZ(s * -.95).translate(s * .42, .4, .03), X))] };
  },
  chameleon: ([A, B, P0, D, X]) => ({ hips: [egg(.15, .17, .17, B)], chest: [egg(.21, .3, .21, A, 0, .14, 0), egg(.12, .22, .08, P0, 0, .1, .16), ...[0, 1, 2, 3, 4].map(i => cut(new THREE.ConeGeometry(.04, .13, 4).rotateX(-1.35).translate(0, .4 - i * .115, -.19 - Math.sin(i * .8) * .035), X)), ...both(s => cut(new THREE.TorusGeometry(.07, .014, 5, 14, 4.6).rotateY(s * 1.2).translate(s * .195, .15, .05), X))] })
};
// what is at the end of each arm and leg
const BEAST_HANDS = {
  bull: ([A, B, P0, D, X]) => [hoof(.12, D), bandOf(.12, .02, X)],
  monkey: ([A, B, P0, D, X]) => [egg(.095, .1, .07, P0, 0, -.06, 0), ...[-1, 0, 1].map(i => cut(new THREE.CapsuleGeometry(.024, .08, 3, 6).rotateX(-.5).translate(i * .05, -.17, .03), P0)), cut(new THREE.CapsuleGeometry(.024, .06, 3, 6).rotateZ(.8).translate(.1, -.08, .03), P0)],
  turtle: ([A, B, P0, D, X]) => [egg(.13, .1, .13, A, 0, -.05, .02), ...clawsOut(3, .075, .17, P0, -.05, .1)],
  chameleon: ([A, B, P0, D, X]) => [egg(.06, .06, .06, B, 0, -.03, 0), ...both(s => cut(new THREE.CapsuleGeometry(.03, .12, 3, 6).rotateX(-.55).rotateY(s * .5).translate(s * .045, -.11, .06), P0)), ...both(s => cut(new THREE.ConeGeometry(.02, .07, 5).rotateX(2.4).translate(s * .085, -.19, .12), D))]
};
const armScale = (y, z, [A, B, P0, D, X]) => [cut(new THREE.CylinderGeometry(.15, .15, .035, 6).rotateX(Math.PI / 2).scale(1, 1.25, 1).translate(0, y, z), X), cut(new THREE.CylinderGeometry(.055, .135, .1, 6).rotateX(Math.PI / 2).scale(1, 1.25, 1).translate(0, y, z + .045), B)];
const limbGeo = (b, n) => carved('L' + b + n, () => {
  const o = BUILD_OF[b], C = PAINT[b], [A, B, P0, D, X] = C, arm = n[0] === 'a', L = arm ? o.arm : o.leg, r = arm ? o.ra : o.rl;
  if (n[1] === '1') return [knuckle(r * 1.25, B), peg(r * 1.05, r * .82, L[0], A), bandOf(r * 1.12, -L[0] * .55, P0), bandOf(r * 1.1, -L[0] * .72, X, .012)];
  // the turtle has a scale on each forearm, like a small shield
  if (n === 'a2' && b === 'turtle') return [knuckle(r, D), peg(r * .85, r * .95, L[1], A), ...armScale(-L[1] * .5, r * .95, C)];
  if (n[1] === '2') return [knuckle(r * 1.02, D), peg(r * .85, r * .95, L[1], A), bandOf(r * 1.02, -L[1] * .62, X), bandOf(r * 1.02, -L[1] * .8, P0, .014)];
  return arm || b !== 'monkey' ? BEAST_HANDS[b](C) : [egg(.075, .05, .14, P0, 0, -.04, .06)];
});

// the wood and the eyes of one wearer. Every body they grow shares it
function woodSkin(tint, team) {
  const U = creatureU(team || '#ffb070', team ? .42 : .45), wood = charMat(woodMat(tint), U);
  return { U, wood };
}
const headOn = (b, S, parent, k) => {
  const H = joint(parent);
  H.scale.setScalar(k);
  part(maskGeo(b), S.wood, H);
  const e = part(maskLights(b), eyeGlow(b), H);
  e.castShadow = false;
  // the back of the head
  part(carved('Bk' + b, () => { const [a, h, d] = FACE_OF[b]; return [cut(new THREE.SphereGeometry(1, 11, 9).scale(a * .94, h * .9, d * 1.25).translate(0, 0, -.03), PAINT[b][1])]; }), S.wood, H);
  return H;
};

// ---- on two legs: bull, monkey, turtle, chameleon
function carvedBiped(b, S) {
  const o = BUILD_OF[b], C = PAINT[b], root = new THREE.Group(), body = joint(root, 0, o.hip, 0), t = () => CARVED_TORSO[b](C);
  part(carved('Hp' + b, () => t().hips), S.wood, body);
  const chest = joint(body, 0, o.chest - .2, 0);
  part(carved('Ch' + b, () => t().chest), S.wood, chest);
  const neck = joint(chest, ...o.neck), head = headOn(b, S, joint(neck, 0, .1, .06), o.head);
  const arms = [-1, 1].map(s => { const A = joint(chest, s * o.sh, .36, .02), E = joint(A, 0, -o.arm[0], 0), F = joint(E, 0, -o.arm[1], 0); part(limbGeo(b, 'a1'), S.wood, A); part(limbGeo(b, 'a2'), S.wood, E); part(limbGeo(b, 'a3'), S.wood, F); return { A, E, F }; });
  const legs = [-1, 1].map(s => { const A = joint(body, s * o.hs, -.04, 0), E = joint(A, 0, -o.leg[0], 0), F = joint(E, 0, -o.leg[1] + .06, 0); part(limbGeo(b, 'l1'), S.wood, A); part(limbGeo(b, 'l2'), S.wood, E); part(limbGeo(b, 'l3'), S.wood, F); return { A, E, F }; });
  const tail = [];
  if (b === 'monkey' || b === 'chameleon' || b === 'bull') {
    const n = b === 'bull' ? 3 : 6, L = b === 'bull' ? .2 : .19;
    let at = joint(body, 0, .02, -.13);
    for (let i = 0; i < n; i++) {
      const J = i ? joint(at, 0, 0, -L) : at, last = i === n - 1, r = lerp(b === 'chameleon' ? .075 : .045, .025, i / n);
      part(carved('Tl' + b + i, () => [cut(new THREE.CylinderGeometry(r, r * .9, L * 1.05, 6).rotateX(Math.PI / 2).translate(0, 0, -L / 2), i % 2 ? C[4] : C[0]), ...(last && b === 'bull' ? [egg(.06, .06, .12, C[3], 0, 0, -L * 1.2)] : [])]), S.wood, J);
      tail.push(J);
      at = J;
    }
  }
  const w = { root, body, chest, neck, head, arms, legs, tail, ph: 0, air: 0 };
  const to = (q, k, x, v) => { q[k] = lerp(q[k], x, v); };
  w.step = (dt, A, sp, fwd, side, pitch, g) => {
    w.ph += dt * (3 + sp * (b === 'turtle' ? 1.6 : 1.05)) * (fwd < -.1 ? -1 : 1);
    const m = Math.min(1, sp / 6), p = w.ph, a = Math.sin(p), c = act(A), k = c.k, L2 = o.leg[0] + o.leg[1];
    w.air = damp(w.air, g ? 0 : 1, 12, dt);
    const tuck = c.n === 'mspin' ? Math.min(1, k * 9) * Math.min(1, (1 - k) * 9) : 0, lean = o.lean + m * fwd * .22;
    root.rotation.y = 0;
    body.position.y = o.hip - .05 + Math.abs(Math.cos(p)) * .06 * m + Math.sin(T * 2.2) * .01;
    body.rotation.set(m * fwd * .15, 0, -side * .12 * m + (b === 'turtle' ? a * .09 * m : 0));
    legs.forEach((L, i) => {
      const q = i ? a : -a, up = Math.max(0, Math.cos(p + (i ? 0 : Math.PI)));
      L.A.rotation.set(-.3 - q * .75 * m + w.air * (i ? -.6 : .3), 0, (i ? 1 : -1) * .1);
      L.E.rotation.x = .5 + up * .9 * m + w.air * .5;
      L.F.rotation.x = -L.A.rotation.x - L.E.rotation.x - body.rotation.x;
    });
    chest.rotation.set(lean, a * .14 * m, 0);
    neck.rotation.set(-lean - pitch * .7, -a * .12 * m, 0);
    head.rotation.set(0, 0, Math.sin(T * 1.3) * .06);
    head.position.set(0, 0, 0);
    arms.forEach((R, i) => {
      const q = i ? -a : a;
      R.A.rotation.set((b === 'monkey' ? -.15 : -.4) + q * .7 * m - w.air * .7, 0, (i ? 1 : -1) * (.25 + w.air * .7));
      R.E.rotation.set(b === 'monkey' ? -.35 : -.85, 0, 0);
      R.F.rotation.set(-.1, 0, 0);
    });
    tail.forEach((J, i) => { J.rotation.x = b === 'chameleon' ? (i ? .75 : -.35) : b === 'bull' ? (i ? -.25 : -.75) : (i ? .42 : .1); J.rotation.y = Math.sin(T * 2.4 - i * .6) * .16; });
    // ---- the blows
    const s = smooth01(k, .06, .42), v = inOut(k, .08, .6), o1 = c.i ? 1 : -1;
    if (c.n === 'mhorn') { chest.rotation.x = lerp(chest.rotation.x, .75, v); chest.rotation.y = lerp(0, o1 * lerp(-1, 1.15, s), v); neck.rotation.x = lerp(neck.rotation.x, -.15 - pitch * .5, v); neck.rotation.z = lerp(0, o1 * lerp(.5, -.7, s), v); }
    else if (c.n === 'mjab') { const R = arms[c.i ? 1 : 0], q = punchOut(k); to(R.A.rotation, 'x', -1.62 - pitch - lean, Math.max(0, q)); to(R.A.rotation, 'z', 0, Math.max(0, q)); to(R.E.rotation, 'x', -.05, Math.max(0, q)); chest.rotation.y = -o1 * .6 * q; neck.rotation.y = o1 * .5 * q; }
    else if (c.n === 'mbash') { arms.forEach(R => { to(R.A.rotation, 'x', lerp(-2.2, -1.1, s) - pitch, v); to(R.A.rotation, 'z', 0, v); to(R.E.rotation, 'x', -.2, v); }); chest.rotation.x = lerp(chest.rotation.x, lerp(-.3, .65, s), v); }
    else if (c.n === 'msmash') { const d = smooth01(k, .45, .75), e = inOut(k, .1, .85); arms.forEach(R => { to(R.A.rotation, 'x', lerp(-3, -.9, d), e); to(R.A.rotation, 'z', 0, e); to(R.E.rotation, 'x', -.2, e); }); legs.forEach(L => { to(L.A.rotation, 'x', -1.2, e); to(L.E.rotation, 'x', 1.6, e); }); chest.rotation.x = lerp(chest.rotation.x, lerp(-.35, .8, d), e); }
    else if (c.n === 'mcharge') { const e = inOut(k, .1, .85); chest.rotation.x = lerp(chest.rotation.x, 1.05, e); neck.rotation.x = lerp(neck.rotation.x, -.25, e); arms.forEach((R, i) => { to(R.A.rotation, 'x', .9, e); to(R.A.rotation, 'z', (i ? 1 : -1) * .5, e); }); }
    else if (c.n === 'mflip') { body.rotation.x = -easeOut(k) * 6.283; legs.forEach(L => { to(L.A.rotation, 'x', -1.5, v); to(L.E.rotation, 'x', 1.9, v); }); }
    else if (c.n === 'mtongue') { const e = Math.sin(k * Math.PI); chest.rotation.x += .25 * e; head.position.z = .1 * e; }
    else if (c.n === 'mguard') { const e = inOut(k, .06, .9); chest.rotation.x = lerp(chest.rotation.x, .35, e); arms.forEach((R, i) => { to(R.A.rotation, 'x', -1.4, e); to(R.A.rotation, 'z', (i ? -1 : 1) * .35, e); to(R.E.rotation, 'x', -1.2, e); }); }
    else if (c.n === 'mroar') { const e = Math.min(1, k * 7) * Math.min(1, (1 - k) * 4); chest.rotation.x = lerp(chest.rotation.x, -.3, e); neck.rotation.x = lerp(neck.rotation.x, -.3, e); arms.forEach((R, i) => { to(R.A.rotation, 'x', -.3, e); to(R.A.rotation, 'z', (i ? 1 : -1) * 1.5, e); to(R.E.rotation, 'x', -1.1, e); }); }
    // tucked in: only the shell is left, on its back, spinning
    const show = 1 - tuck * .98;
    for (const R of [...arms, ...legs]) R.A.scale.setScalar(show);
    neck.scale.setScalar(show);
    if (tuck) { chest.rotation.set(lerp(chest.rotation.x, 1.45, tuck), 0, 0); body.position.y = lerp(body.position.y, .5, tuck); root.rotation.y = T * 27; }
  };
  return w;
}

// ---- on eight legs. The faces of the great totem walk on the same ones
function spiderLegs(S, parent, r, y, k = 1) {
  const L = [];
  for (let i = 0; i < 8; i++) {
    const s = i % 2 ? 1 : -1, j = Math.floor(i / 2), a = [.62, 1.2, 1.8, 2.45][j], A = joint(parent, Math.sin(a) * r * s, y, Math.cos(a) * r), E = joint(A, 0, 0, .62), F = joint(E, 0, 0, .78);
    A.rotation.order = 'YXZ';
    A.scale.setScalar(k);
    const C = PAINT.spider, seg = (n, r0, r1, len, tip) => carved('Sl' + n, () => [cut(new THREE.CylinderGeometry(r1, r0, len, 6).rotateX(Math.PI / 2).translate(0, 0, len / 2), C[0]), cut(new THREE.IcosahedronGeometry(r0 * 1.25, 1), C[1]), cut(new THREE.CylinderGeometry(r0 * 1.12, r0 * 1.12, .05, 8).rotateX(Math.PI / 2).translate(0, 0, len * .6), tip)]);
    part(seg(1, .062, .05, .62, C[4]), S.wood, A);
    part(seg(2, .052, .036, .78, C[2]), S.wood, E);
    part(seg(3, .038, .006, .62, C[4]), S.wood, F);
    L.push({ A, E, F, s, j, yaw: a * s, off: (i % 2) * Math.PI + j * 1.57 });
  }
  return L;
}
function stepLegs(L, ph, m, air) {
  for (const l of L) {
    const w = Math.sin(ph + l.off), up = Math.max(0, Math.cos(ph + l.off)) * m;
    l.A.rotation.set(-.62 - up * .4 - air * .3, l.yaw + w * .3 * m, 0);
    l.E.rotation.x = 1.12 + up * .25 - air * .35;
    l.F.rotation.x = .62 + air * .2;
  }
}
function carvedSpider(S) {
  const C = PAINT.spider, root = new THREE.Group(), body = joint(root, 0, .92, 0);
  part(carved('SpB', () => [egg(.27, .22, .3, C[0]), egg(.31, .28, .38, C[1], 0, .17, -.52), cut(new THREE.CylinderGeometry(.09, .09, .16, 7).rotateX(1.2).translate(0, .07, -.24), C[3]),
    ...[[.12, 3], [.09, 3]].map(([r], i) => cut(new THREE.CylinderGeometry(r, r, .03, 3).rotateY(i * Math.PI).translate(0, .45 - i * .012, -.44 - i * .17), C[4])), ...[0, 1, 2].map(i => cut(new THREE.TorusGeometry(.29 - i * .035, .014, 5, 18).translate(0, .17, -.62 - i * .1), C[2])), ...[...Array(8)].map((_, i) => cut(new THREE.ConeGeometry(.02, .13, 4).translate(0, .06, 0).rotateX(-.4).translate(Math.sin(i * 2.4) * .16, .4 + Math.cos(i * 2.4) * .02, -.5 + Math.cos(i * 2.4) * .22), C[0]))]), S.wood, body);
  const neck = joint(body, 0, .12, .3), head = headOn('spider', S, joint(neck, 0, .06, .05), 1.3), legs = spiderLegs(S, body, .22, .02), w = { root, body, neck, head, legs, ph: 0, air: 0 };
  w.step = (dt, A, sp, fwd, side, pitch, g) => {
    w.ph += dt * (2 + sp * 1.9) * (fwd < -.1 ? -1 : 1);
    w.air = damp(w.air, g ? 0 : 1, 12, dt);
    const m = Math.min(1, sp / 5), c = act(A), k = c.k;
    body.position.y = .9 + Math.sin(w.ph * 2) * .025 * m + Math.sin(T * 2) * .015;
    body.rotation.set(-.05 - pitch * .25 - (A.climb || 0) * 1.15, 0, -side * .08 * m);
    neck.rotation.set(-pitch * .5, 0, Math.sin(T * 1.2) * .05);
    stepLegs(legs, w.ph, Math.max(m, (A.climb || 0) * .8), w.air * (1 - (A.climb || 0)));
    if (c.n === 'mjab') { const q = Math.max(0, punchOut(k)), l = legs[c.i ? 1 : 0], u = Math.min(1, k * 8) * (1 - smooth01(k, .55, 1)); l.A.rotation.x = lerp(l.A.rotation.x, lerp(-1.3, -.2, q) - pitch, u); l.A.rotation.y = lerp(l.A.rotation.y, l.s * .1, u); l.E.rotation.x = lerp(l.E.rotation.x, lerp(1.4, .15, q), u); l.F.rotation.x = lerp(l.F.rotation.x, .05, u); body.position.z = q * .15; } else body.position.z = 0;
    if (c.n === 'mroar' || c.n === 'mweb') { const e = inOut(k, .12, .7); body.rotation.x -= .55 * e; for (const l of legs.slice(0, 4)) l.A.rotation.x -= .6 * e; }
  };
  return w;
}

// ---- no legs at all
function carvedCobra(S) {
  const C = PAINT.cobra, N = 20, root = new THREE.Group(), im = new THREE.InstancedMesh(carved('CoS', () => [cut(new THREE.CylinderGeometry(1, 1.06, 1, 10).rotateX(Math.PI / 2), C[0]), cut(new THREE.CylinderGeometry(1.09, 1.09, .3, 10).rotateX(Math.PI / 2).translate(0, 0, .2), C[1]), cut(new THREE.BoxGeometry(1, .3, .9).translate(0, -.86, 0), C[2]), cut(new THREE.CylinderGeometry(.42, .42, .3, 4).translate(0, .98, 0), C[4])]), S.wood, N), body = joint(root, 0, 0, 0), neck = joint(body), head = headOn('cobra', S, neck, 1.45);
  im.castShadow = im.receiveShadow = true;
  im.frustumCulled = false;
  root.add(im);
  const w = { root, body, neck, head, ph: 0, air: 0, rear: 0, im }, pts = [...Array(9)].map(() => v3()), curve = new THREE.CatmullRomCurve3(pts), P1 = v3(), P2 = v3(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = v3();
  w.step = (dt, A, sp, fwd, side, pitch, g) => {
    w.ph += dt * (1.6 + sp * 1.05) * (fwd < -.1 ? -1 : 1);
    const c = act(A), k = c.k, mv = Math.min(1, sp / 5), hot = c.n ? inOut(k, .12, .7) : 0;
    w.rear = damp(w.rear, c.n === 'mspit' || c.n === 'mstare' || c.n === 'mroar' ? 1 : 0, 14, dt);
    const h = 1.02 + w.rear * .42 - mv * .12 + Math.sin(T * 1.9) * .03, sway = Math.sin(T * 1.9) * .06 * (1 - mv), snap = c.n === 'mspit' ? Math.max(0, punchOut(k)) * .3 : 0, dive = c.n === 'mcharge' ? hot : 0;
    const y = lerp(h, .55, dive);
    pts[0].set(sway, y, .3 + snap + dive * .5); pts[1].set(sway * .7, y * .72, .13 + snap * .4); pts[2].set(0, y * .36, .06); pts[3].set(Math.sin(w.ph) * .1, .15, -.1);
    for (let i = 4; i < 9; i++) pts[i].set(Math.sin(w.ph - (i - 3) * 1.15) * (.18 + (i - 4) * .06) + (1 - mv) * Math.sin(i * 1.5) * .2, .12 - (i - 4) * .012, -.1 - (i - 3) * lerp(.17, .34, mv));
    curve.updateArcLengths();
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1); curve.getPoint(u, P1); curve.getPoint(Math.min(1, u + .02), P2); if (u >= 1) { curve.getPoint(.98, P2); P2.sub(P1).multiplyScalar(-1).add(P1); }
      m.lookAt(P1, P2, UPV0); q.setFromRotationMatrix(m);
      const r = u < .45 ? lerp(.1, .155, u / .45) : .155 * Math.pow(1 - (u - .45) / .56, .7) + .008;
      im.setMatrixAt(i, m.compose(P1, q, sc.set(r, r, lerp(.17, .15, u))));
    }
    im.instanceMatrix.needsUpdate = true;
    neck.position.copy(pts[0]).add(_a.set(0, .08, .08));
    neck.rotation.set(-pitch * .8 + .08 + dive * .3, 0, sway * 2 + (c.n === 'mstare' ? Math.sin(k * 12) * .3 : 0));
    head.scale.set(1.45 * (1 + w.rear * .3), 1.45, 1.45);   // the hood opens
  };
  return w;
}
function makeCarved(b, S) {
  const w = b === 'spider' ? carvedSpider(S) : b === 'cobra' ? carvedCobra(S) : carvedBiped(b, S);
  w.step(0, {}, 0, 0, 0, 0, true);
  w.drop = () => { takeAway(w.root); if (w.im) w.im.dispose(); };
  return w;
}

// ============================================================ THE UNFINISHED FACE: six masks on one pillar, walking on a spider's legs. About 1.75 tall before it is scaled up
function makeTotem(S) {
  const root = new THREE.Group(), body = joint(root, 0, .78, 0), W0 = '#c79a63', W1 = '#7a5230', X = '#f0a92c', D = '#24120b';
  part(carved('To', () => [
    cut(new THREE.CylinderGeometry(.33, .4, .5, 9).translate(0, .12, 0), W1), cut(new THREE.CylinderGeometry(.36, .33, .52, 9).translate(0, .6, 0), W0), cut(new THREE.CylinderGeometry(.24, .36, .16, 9).translate(0, .93, 0), W1),
    ...[-.12, .36, .87].map(y => cut(new THREE.CylinderGeometry(.41, .41, .05, 9).translate(0, y, 0), X)),
    // unpainted, with the chisel marks still in it
    ...[...Array(26)].map((_, i) => { const a = i * 2.4, y = -.08 + (i * .37 % 1) * .95; return cut(new THREE.BoxGeometry(.03, .1, .02).rotateZ(.4).rotateY(a).translate(Math.sin(a) * .365, y, Math.cos(a) * .365), i % 3 ? D : X); }),
    // the bull's horns, much larger
    ...both(s => cut(curveTube([[s * .2, .92, 0], [s * .62, .98, .05], [s * .86, 1.22, .16], [s * .74, 1.6, .3]], .12, .012, 22, 8), '#f0dcae')), ...both(s => cut(new THREE.TorusGeometry(.125, .03, 6, 14).rotateY(Math.PI / 2).translate(s * .36, .945, .01), X))
  ]), S.wood, body);
  const faces = BEAST_KEYS.map((b, i) => { const low = i > 2, a = (i % 3) * 2.094 + (low ? 1.047 : 0), J = joint(body, 0, low ? .14 : .62, 0); J.rotation.y = a; const f = headOn(b, S, joint(J, 0, 0, .3), low ? .95 : 1.2); return { J, f, a }; });
  // one great face, only half carved, over the top of the others
  const blank = part(blankMask(), S.wood, body, 0, 1.12, .12); blank.scale.setScalar(1.55);
  const C = PAINT.cobra, tail = []; let at = joint(body, 0, -.02, -.3);
  for (let i = 0; i < 8; i++) { const J = i ? joint(at, 0, 0, -.27) : at, r = lerp(.19, .04, i / 7); part(carved('Tt' + i, () => [cut(new THREE.CylinderGeometry(r, r * .86, .29, 9).rotateX(-Math.PI / 2).translate(0, 0, -.135), i % 2 ? C[1] : C[0])]), S.wood, J); tail.push(J); at = J; }
  const legs = spiderLegs(S, body, .3, -.06, 1), w = { root, body, faces, tail, legs, blank, ph: 0, turn: 0 };
  w.step = (dt, A, sp, fwd, side, pitch, g) => {
    w.ph += dt * (1.2 + sp * .75) * (fwd < -.1 ? -1 : 1);
    const m = Math.min(1, sp / 5), c = act(A), k = c.k, v = c.n ? inOut(k, .1, .65) : 0, s = smooth01(k, .08, .45);
    body.position.y = .78 + Math.sin(w.ph * 2) * .025 * m;
    body.rotation.set(m * fwd * .08, 0, Math.sin(w.ph) * .035 * m);
    stepLegs(legs, w.ph, m, g ? 0 : 1);
    if (c.n === 'mhorn') { body.rotation.x = lerp(body.rotation.x, .55, v); body.rotation.y = (c.i ? 1 : -1) * lerp(-.9, .9, s) * v; }
    else if (c.n === 'mbash') { const h = lerp(1, 0, s); body.position.y += .45 * h * v; for (const l of legs.slice(0, 4)) l.A.rotation.x -= 1.1 * h * v; }
    else if (c.n === 'mroar' || c.n === 'mspit') body.rotation.x = lerp(body.rotation.x, -.22, v);
    faces.forEach((F, i) => { F.J.rotation.y = F.a + Math.sin(T * .9 + i) * .05; F.f.position.z = Math.max(0, Math.sin(T * 3 + i * 1.05)) * .035 + v * .06; F.f.rotation.z = Math.sin(T * 1.7 + i * 2) * .06; });
    blank.position.y = 1.12 + Math.sin(T * 2.1) * .03;
    tail.forEach((J, i) => { J.rotation.x = i < 2 ? -.1 : -.32 + (i > 5 ? .5 : 0); J.rotation.y = Math.sin(T * 1.7 - i * .7 + w.ph * .5) * .2; });
  };
  w.step(0, {}, 0, 0, 0, 0, true);
  w.drop = () => takeAway(root);
  return w;
}

// ============================================================ WHAT HE WEARS AND CARRIES WITH NO MASK ON
const chiselGeo = () => carved('Chis', () => [cut(new THREE.CylinderGeometry(.03, .024, .17, 8).translate(0, 0, 0), '#8f4a1c'), cut(new THREE.CylinderGeometry(.034, .034, .025, 8).translate(0, .09, 0), '#f0a92c'), cut(new THREE.BoxGeometry(.034, .24, .012).translate(0, -.2, 0), '#d8dee6'), cut(new THREE.CylinderGeometry(.034, .017, .06, 4).scale(1, 1, .28).rotateX(Math.PI).translate(0, -.345, 0), '#ffffff')]);
const malletGeo = () => carved('Mall', () => [cut(new THREE.CylinderGeometry(.017, .02, .36, 8), '#8a5a34'), cut(new THREE.CylinderGeometry(.075, .085, .15, 9).rotateZ(Math.PI / 2).translate(0, -.21, 0), '#c79a63'), ...both(s => cut(new THREE.CylinderGeometry(.088, .088, .02, 9).rotateZ(Math.PI / 2).translate(s * .06, -.21, 0), '#f0a92c'))]);
FITTINGS.carver = (X, arms, chest) => {
  const m = woodMat(X.k.staff);
  X.mats.push(m);
  for (const [i, g] of [[0, chiselGeo()], [1, malletGeo()]]) { const o = new THREE.Mesh(g, m); o.position.set(0, -.07, .035); o.rotation.x = -Math.PI / 2 + .2; o.scale.setScalar(i ? .8 : .95); o.castShadow = true; o.userData.keep = true; arms[i].H.add(o); }
  // a half-finished mask on the hip
  const h = new THREE.Mesh(blankMask(), m);
  h.scale.setScalar(.5);
  h.position.set(.24, -.06, .13);
  h.rotation.y = .9;
  h.castShadow = true;
  h.userData.keep = true;
  chest.add(h);
};

// ---- how the wizard himself moves
STANCE.carver = (M, p, w, m) => {
  const { A, chest, head, body, legs, fit } = M, c = act(A), k = c.k, y = body.position.y, run = Math.min(1, m), aim = [0, Math.sin(p), Math.cos(p)];
  let R = [-.26, 1.12 + y, .34 + w * .1 * run], L = [.28, 1.06 + y, .3 - w * .1 * run], cy = -.12, cx = .1, crouch = 0;
  if (c.n === 'stab') {
    const v = punchOut(k), e = Math.max(0, v), mallet = c.i === 2;
    if (mallet) { const s = smooth01(k, .1, .4), q = inOut(k, .1, .6); L = blend3(L, blend3([.32, 1.9 + y, .05], [.02, 1.15 + y, .68], s), q); cy = lerp(cy, lerp(-.5, .5, s), q); cx = lerp(cx, lerp(-.1, .4, s), q); }
    else { R = blend3(R, along3([c.i ? .06 : -.12, 1.32 + y, .1], aim, .62), clamp(v, -.3, 1)); cy = lerp(-.12, .6, e); cx += .14 * e; }
  } else if (c.n === 'toss') { const s = smooth01(k, .1, .34), q = inOut(k, .08, .6); R = blend3(R, blend3([-.42, 1.7 + y, -.2], [-.05, 1.42 + y, .68], s), q); cy = lerp(-.7, .55, s) * q; }
  else if (c.n === 'don') { const q = Math.sin(Math.min(1, k * 1.4) * Math.PI / 2) * (1 - smooth01(k, .8, 1)); R = blend3(R, [-.1, 1.66 + y, .24], q); L = blend3(L, [.1, 1.66 + y, .24], q); head.rotation.x += .2 * q; cx -= .15 * q; }
  else if (c.n === 'raise') { const q = inOut(k, .12, .7); R = blend3(R, [-.4, 1.95 + y, .2], q); L = blend3(L, [.4, 1.95 + y, .2], q); cx = lerp(cx, -.22, q); }
  chest.rotation.y = cy;
  head.rotation.y = -cy * .85;
  chest.rotation.x += cx;
  if (crouch > 0) legsBend(legs, fit, crouch);
  placeHands(M, R, L, null);
};
// ---- through his own eyes. The same poses do for every beast's arms
FP_STANCE.carver = (m, A, wide, bx, by) => {
  const c = act(A), k = c.k, b = m.wearing;
  let R = [-.33 * wide + bx, -.36 + by, .58], L = [.35 * wide + bx, -.47 + by, .6], pr = 0, pl = 0;
  const poke = (H, s, v, x = .05) => blend3(H, [s * x * wide, -.11, 1.04], clamp(v, -.35, 1));
  if (b) L[1] += .1;
  if (b === 'cobra') { const v = c.n ? inOut(k, .12, .7) : 0; R = [(-.62 - v * .06) * wide + bx, -.3 + by + v * .1, .7]; L = [(.62 + v * .06) * wide + bx, -.3 + by + v * .1, .7]; }
  else if (c.n === 'stab' && c.i === 2 || c.n === 'msmash' || c.n === 'mbash' && b !== 'bull') { const s = smooth01(k, .12, .45), v = inOut(k, .1, .65), q = blend3([0, .14, .62], [0, -.36, .95], s); L = blend3(L, [.1, q[1], q[2]], v); pl = s * v; if (c.n !== 'stab') { R = blend3(R, [-.1, q[1], q[2]], v); pr = pl; } }
  else if (c.n === 'stab') { const v = punchOut(k); R = poke(R, -1, v, c.i ? -.06 : .1); pr = v; }
  else if (c.n === 'mjab') { const v = punchOut(k); if (c.i) { L = poke(L, 1, v); pl = v; } else { R = poke(R, -1, v); pr = v; } }
  else if (c.n === 'mhorn') { const s = smooth01(k, .06, .42), v = inOut(k, .08, .6), o = c.i ? 1 : -1, x = o * lerp(-.5, .5, s); R = blend3(R, [x - .16, -.2, .86], v); L = blend3(L, [x + .16, -.2, .86], v); pr = pl = .3 * v; }
  else if (c.n === 'mcharge') { const v = inOut(k, .1, .85); R = blend3(R, [-.2, -.2, .9], v); L = blend3(L, [.2, -.2, .9], v); }
  else if (c.n === 'mguard' || c.n === 'mspin') { const v = inOut(k, .06, .9); R = blend3(R, [.06, -.16, .55], v); L = blend3(L, [-.06, -.18, .5], v); }
  else if (c.n === 'toss') { const s = smooth01(k, .1, .34), v = inOut(k, .08, .6); R = blend3(R, blend3([-.42 * wide, .04, .42], [-.06, -.12, .88], s), v); pr = s * v; }
  else if (c.n === 'don' || c.n === 'raise' || c.n === 'mroar' || c.n === 'mflip') { const v = Math.sin(k * Math.PI); R = blend3(R, [-.2, .02, .55], v); L = blend3(L, [.2, .02, .55], v); }
  const push = v => Math.max(0, v) * .34;
  fpReach(m.arms[0], -1, -.37 * wide, -.58, .03 + push(pr), ...R);
  fpReach(m.arms[1], 1, .37 * wide, -.58, .03 + push(pl), ...L);
};
// the arms of each beast, sized to a wizard's own joints, for the view in front of the camera
const SLEEVES = {};
const sleeveGeo = (b, n) => carved('Sv' + b + n, () => {
  const C = PAINT[b], [A, B, P0, D, X] = C;
  if (b === 'cobra') return n === 'H' ? [egg(.2, .34, .03, B, 0, .02, 0), ...[-.03, .03].map(z => cut(new THREE.TorusGeometry(.075, .024, 5, 16).scale(1, 1.3, 1).translate(0, .05, z), X)), egg(.036, .05, .02, P0, 0, .05, -.03), ...[-2, -1, 0, 1, 2].map(i => cut(new THREE.BoxGeometry(.3 - Math.abs(i) * .04, .014, .02).translate(0, i * .085 - .03, -.025), P0))] : [peg(.01, .01, .01, B)];
  if (b === 'spider') return n === 'A' ? [peg(.075, .06, .3, A), bandOf(.078, -.16, X)] : n === 'E' ? [knuckle(.07, B), peg(.062, .045, .385, A), bandOf(.066, -.2, P0)] : [knuckle(.055, B), cut(new THREE.CylinderGeometry(.045, .004, .42, 6).translate(0, -.21, 0), A), bandOf(.045, -.1, X, .014)];
  const r = { bull: .115, monkey: .085, turtle: .11, chameleon: .07 }[b];
  if (b === 'turtle' && n === 'E') return [knuckle(r * 1.02, D), peg(r * .9, r * .95, .38, A), ...armScale(-.2, r * .9, C)];
  return n === 'A' ? [peg(r * 1.1, r * .95, .3, A), bandOf(r * 1.12, -.18, P0)] : n === 'E' ? [knuckle(r * 1.02, D), peg(r * .9, r * .95, .38, A), bandOf(r * 1.02, -.24, X), bandOf(r * 1.02, -.3, P0, .014)] : BEAST_HANDS[b](C);
});
