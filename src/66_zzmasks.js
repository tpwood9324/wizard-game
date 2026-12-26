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
const FACE_OF = { bull: [.2, .2, .17], monkey: [.22, .22, .16], turtle: [.26, .225, .19], spider: [.2, .19, .17], chameleon: [.15, .16, .19], cobra: [.15, .13, .2] };
function maskKit(b) {
  const [a, h, d] = FACE_OF[b], at = (x, y, out = 0) => { const z = Math.sqrt(Math.max(.02, 1 - (x / a) ** 2 - (y / h) ** 2)) * d, n = v3(x / a / a, y / h / h, z / d / d).normalize(); return { p: v3(x, y, z).addScaledVector(n, out), n }; };
  const set = (g, x, y, out = 0, roll = 0) => { const q = at(x, y, out); return g.rotateZ(roll).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 0, 1), q.n)).translate(q.p.x, q.p.y, q.p.z); };
  const shell = col => cut(new THREE.SphereGeometry(1, 16, 12, 0, Math.PI).scale(a, h, d), col);
  const bar = (w, t, z = .02) => new THREE.BoxGeometry(w, t, z, 3, 1, 1);
  const dot = r => new THREE.CylinderGeometry(r, r, .018, 9).rotateX(Math.PI / 2);
  const socket = (r, x = 1, y = 1) => new THREE.TorusGeometry(r, r * .34, 5, 12).scale(x, y, 1);
  return { set, at, shell, bar, dot, socket };
}
// the cobra's hood: one sheet, narrow at the neck, cupped forward at the sides. ribs down the front, a pair of false eyes, bands across the back
const HOOD = { top: .33, end: -.56, wide: t => .1 * Math.min(1, .15 + t * 5) + .36 * Math.pow(Math.sin(Math.min(1, t * 1.22 + .015) * Math.PI), .62) * (1 - t * .25) };
function hoodParts([A, B, P0, D, X]) {
  const N = 15, M = 12, L = [], at = (t, u, out) => { const w = HOOD.wide(t), x = u * w; return [x, lerp(HOOD.top, HOOD.end, t) - u * u * .03, -.085 + u * u * w * .3 + out]; };
  for (const side of [1, -1]) {
    const by = new Map();
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
      const t0 = i / N, t1 = (i + 1) / N, u0 = j / M * 2 - 1, u1 = (j + 1) / M * 2 - 1, mid = Math.abs(u0 + u1) / 2, col = side > 0 ? mid < .34 ? i % 2 ? P0 : '#d9bd7a' : i % 3 ? B : A : i % 4 < 2 ? A : B, o = side * .014, q = [at(t0, u0, o), at(t1, u0, o), at(t1, u1, o), at(t0, u1, o)], v = by.get(col) || by.set(col, []).get(col);
      for (const k of side > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) v.push(...q[k]);
    }
    for (const [col, v] of by) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(v.flatMap((_, i) => i % 3 ? [] : [v[i] * 2, v[i + 1] * 2]), 2)); g.computeVertexNormals(); L.push(cut(g, col)); }
  }
  for (const s of [-1, 1]) L.push(cut(curveTube([...Array(12)].map((_, i) => at(i / 11, s, 0)), .02, .014, 40, 6), X));
  // the false eyes, on the front and larger on the back
  for (const s of [-1, 1]) for (const f of [1, -1]) { const p = at(.36, s * .66, f * .026), r = f > 0 ? .05 : .07; L.push(cut(new THREE.TorusGeometry(r, .017, 5, 16).scale(1, 1.3, 1).rotateY(s * -.36).translate(...p), X), cut(new THREE.SphereGeometry(r * .6, 8, 6).scale(1, 1.3, .35).rotateY(s * -.36).translate(...p), f > 0 ? D : P0)); }
  return L;
}
const MASK_PARTS = {
  bull(K, [A, B, P0, D, X]) {
    const horn = s => [[s * .13, .15, .0], [s * .33, .19, .0], [s * .47, .3, .07], [s * .47, .5, .17], [s * .38, .62, .25]];
    return [K.shell(A),
      // the long bridge of the nose, a broad muzzle and a jaw under it
      cut(new THREE.CylinderGeometry(.095, .16, .3, 8).scale(1, 1, .7).rotateX(Math.PI / 2 + .62).translate(0, -.015, .15), A), cut(new RoundedBoxGeometry(.055, .035, .25, 1, .012).rotateX(.62).translate(0, .055, .19), P0),
      cut(new RoundedBoxGeometry(.25, .15, .17, 2, .06).translate(0, -.15, .27), P0), cut(new RoundedBoxGeometry(.19, .07, .2, 1, .025).rotateX(.18).translate(0, -.265, .2), B), cut(new THREE.BoxGeometry(.2, .02, .17).translate(0, -.228, .235), D),
      ...[-2, -1, 0, 1, 2].map(i => cut(new THREE.BoxGeometry(.03, .032, .02).translate(i * .036, -.222, .318), '#fff6dc')),
      ...both(s => cut(new THREE.SphereGeometry(1, 8, 6).scale(.03, .016, .02).rotateZ(s * .6).translate(s * .068, -.125, .35), D)),
      cut(new THREE.TorusGeometry(.046, .012, 6, 18).translate(0, -.195, .36), X),
      // horns: thick, ringed with gold, dark at the tips
      ...both(s => cut(curveTube(horn(s), .078, .008, 24, 9), P0)), ...both(s => cut(curveTube(horn(s).slice(3), .032, .006, 10, 7), D)), ...both(s => [[.17, .16, 0, .084, .2], [.27, .178, 0, .077, .25], [.4, .235, .03, .066, .75]].map(([x, y, z, r, a]) => cut(new THREE.TorusGeometry(r, .016, 6, 14).rotateY(Math.PI / 2).rotateZ(s * a).translate(s * x, y, z), X))).flat(),
      // ears under the horns
      ...both(s => cut(new THREE.ConeGeometry(.062, .23, 6).scale(1, 1, .5).rotateZ(s * -1.85).translate(s * .29, .055, -.02), B)), ...both(s => cut(new THREE.ConeGeometry(.034, .15, 5).scale(1, 1, .5).rotateZ(s * -1.85).translate(s * .275, .055, .012), '#e88a70')),
      // brow, forelock, war paint
      ...both(s => cut(new RoundedBoxGeometry(.165, .06, .1, 1, .016).rotateZ(s * .4).rotateY(s * .35).translate(s * .105, .11, .15), D)),
      ...[-2, -1, 0, 1, 2].map(i => cut(new THREE.ConeGeometry(.045, .19 - Math.abs(i) * .03, 5).rotateX(Math.PI - .5).rotateZ(i * .28).translate(i * .05, .17, .14 - Math.abs(i) * .02), i % 2 ? B : D)), cut(K.set(new THREE.CylinderGeometry(.05, .062, .04, 4).rotateX(Math.PI / 2), 0, .165, .05), X),
      ...both(s => [0, 1, 2].map(i => cut(K.set(K.bar(.075 - i * .012, .015), s * .155, -.015 - i * .04, .005, s * -.35), P0))).flat(), ...both(s => cut(K.set(K.socket(.034, 1.3, .9), s * .115, .045, .012), D))];
  },
  monkey(K, [A, B, P0, D, X]) {
    return [K.shell(A),
      // a mane of carved flames, in two rows
      ...[...Array(15)].map((_, i) => { const a = (i / 14 - .5) * 4.5, L = .23 - Math.abs(i - 7) * .008; return cut(new THREE.ConeGeometry(.052, L, 5).scale(1, 1, .6).translate(0, L / 2, 0).rotateX(-.25).rotateZ(-a).translate(Math.sin(a) * .18, .0 + Math.cos(a) * .185, .0), i % 2 ? B : A); }),
      ...[...Array(10)].map((_, i) => { const a = (i / 9 - .5) * 3.5; return cut(new THREE.ConeGeometry(.036, .14, 5).translate(0, .07, 0).rotateZ(-a).translate(Math.sin(a) * .185, Math.cos(a) * .19, .055), i % 2 ? X : P0); }),
      // the pale face: two rounds for the eyes, a heavy muzzle
      ...both(s => cut(new THREE.SphereGeometry(1, 12, 9).scale(.096, .1, .06).translate(s * .076, .045, .13), P0)), cut(new THREE.SphereGeometry(1, 13, 9).scale(.155, .085, .13).translate(0, -.075, .15), P0),
      // a grin with real teeth in it
      cut(new THREE.SphereGeometry(1, 12, 8).scale(.128, .055, .1).translate(0, -.135, .165), '#6a1016'), cut(new THREE.SphereGeometry(1, 12, 8).scale(.13, .055, .125).translate(0, -.195, .125), P0),
      ...[-3, -2, -1, 0, 1, 2, 3].map(i => cut(new THREE.BoxGeometry(.029, .032, .022).rotateY(i * .16).translate(i * .031, -.122 + Math.abs(i) * .003, .262 - i * i * .006), '#fff6dc')), ...both(s => cut(new THREE.ConeGeometry(.018, .085, 5).rotateX(Math.PI).translate(s * .078, -.145, .238), '#fff6dc')), ...both(s => cut(new THREE.ConeGeometry(.016, .065, 5).translate(s * .056, -.165, .242), '#fff6dc')),
      ...both(s => cut(new THREE.SphereGeometry(.018, 7, 5).scale(1, .7, 1).translate(s * .026, -.03, .27), D)), ...both(s => cut(K.bar(.09, .014, .02).rotateZ(s * -.7).rotateY(s * .4).translate(s * .115, -.055, .235), X)),
      // one long scowling brow, and a gold circlet over it
      ...both(s => cut(new RoundedBoxGeometry(.16, .048, .085, 1, .014).rotateZ(s * .3).rotateY(s * .25).translate(s * .075, .135, .165), D)),
      cut(new THREE.TorusGeometry(.2, .02, 6, 24, Math.PI).rotateX(-Math.PI / 2 + Math.PI).scale(1, 1, .93).translate(0, .165, -.005), '#f2b632'), cut(new THREE.OctahedronGeometry(.045).scale(1, 1.3, .6).translate(0, .18, .19), X),
      ...both(s => cut(new THREE.CylinderGeometry(.095, .08, .04, 12).rotateX(Math.PI / 2).translate(s * .285, .02, -.01), B)), ...both(s => cut(new THREE.CylinderGeometry(.06, .06, .05, 11).rotateX(Math.PI / 2).translate(s * .285, .02, -.005), P0)), ...both(s => cut(new THREE.TorusGeometry(.036, .011, 5, 14).translate(s * .315, -.1, .01), '#f2b632')),
      ...both(s => cut(new THREE.TorusGeometry(.04, .013, 5, 13).rotateY(s * .3).translate(s * .076, .05, .185), D))];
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
      // plates of shell, stepped back over the head
      ...[0, 1, 2].map(i => cut(new THREE.CylinderGeometry(.13 - i * .022, .175 - i * .02, .045, 7).rotateX(.35 + i * .3).translate(0, .125 + i * .035, .085 - i * .07), i % 2 ? X : B)),
      // the red mark, and rows of pale paint
      cut(K.set(new THREE.CylinderGeometry(.062, .062, .022, 3).rotateX(Math.PI / 2), 0, -.02, .006, Math.PI), X), cut(K.set(new THREE.CylinderGeometry(.05, .05, .022, 3).rotateX(Math.PI / 2), 0, -.09, .006), X),
      ...both(s => [0, 1, 2].map(i => cut(K.set(K.bar(.075 - i * .012, .013), s * .15, -.035 - i * .036, .004, s * .45), P0))).flat(),
      // two great fangs on hinged bases
      ...both(s => cut(new RoundedBoxGeometry(.1, .14, .13, 1, .035).rotateX(-.25).translate(s * .068, -.16, .15), B)), ...both(s => cut(new THREE.TorusGeometry(.045, .015, 5, 12).rotateX(1.3).translate(s * .072, -.225, .165), X)), ...both(s => cut(curveTube([[s * .072, -.22, .165], [s * .115, -.31, .21], [s * .085, -.42, .2], [s * .025, -.485, .15]], .042, .004, 18, 8), P0)), ...both(s => cut(curveTube([[s * .052, -.455, .175], [s * .025, -.487, .15]], .013, .003, 5, 6), X)),
      // feelers
      ...both(s => cut(curveTube([[s * .15, -.12, .1], [s * .25, -.13, .24], [s * .23, -.24, .32], [s * .19, -.3, .31]], .03, .012, 16, 6), A)), ...both(s => cut(new THREE.IcosahedronGeometry(.028, 0).translate(s * .19, -.305, .31), X)),
      // a crown of legs
      ...[-3, -2, -1, 1, 2, 3].flatMap(i => { const s = Math.sign(i), k = Math.abs(i), q = [[s * (.05 + k * .036), .2 - k * .04, .0], [s * (.12 + k * .075), .4 - k * .06, -.02], [s * (.2 + k * .095), .29 - k * .085, .07]]; return [cut(curveTube(q, .026, .005, 14, 6), k % 2 ? B : A), cut(new THREE.IcosahedronGeometry(.027, 0).translate(...q[1]), X)]; }),
      ...[...Array(14)].map((_, i) => { const a = i * 2.4, x = Math.sin(a) * .13, y = .02 + Math.cos(a) * .12; return cut(K.set(new THREE.ConeGeometry(.007, .06, 4).rotateX(Math.PI / 2 - .5), x, y, .02), P0); }),
      ...both(s => cut(K.set(K.socket(.046), s * .072, .045, .008), D)), ...both(s => cut(K.set(K.socket(.026), s * .148, .075, .006), D))];
  },
  chameleon(K, [A, B, P0, D, X]) {
    const fin = (y0, z0, h, l, col, w = .02) => cut(new THREE.SphereGeometry(1, 11, 8).scale(w, h, l).rotateX(-.5).translate(0, y0, z0), col);
    return [cut(new THREE.SphereGeometry(1, 13, 10).scale(.15, .15, .2), A),
      // a long snout, split by a wide mouth
      cut(new THREE.CylinderGeometry(.075, .15, .27, 8).scale(1, 1, .62).rotateX(Math.PI / 2).translate(0, .0, .2), A), cut(new THREE.SphereGeometry(1, 9, 7).scale(.076, .047, .05).translate(0, .0, .335), A),
      cut(new RoundedBoxGeometry(.2, .022, .3, 1, .008).translate(0, -.062, .165), D), cut(new THREE.CylinderGeometry(.06, .13, .27, 8).scale(1, 1, .45).rotateX(Math.PI / 2 + .1).translate(0, -.1, .165), P0),
      cut(new THREE.TorusGeometry(.1, .012, 5, 18, Math.PI).rotateX(Math.PI / 2).scale(1, 1, 1.9).translate(0, -.045, .16), X), ...both(s => cut(new THREE.SphereGeometry(.011, 6, 5).translate(s * .03, .032, .36), D)),
      ...[0, 1, 2, 3].map(i => cut(new THREE.ConeGeometry(.018, .06, 4).rotateX(Math.PI + .3).translate(0, -.15, .24 - i * .075), X)),
      // the casque: a tall fin swept back, edged in pink
      fin(.215, -.09, .25, .15, X, .016), fin(.205, -.09, .225, .135, B, .036), fin(.17, -.05, .15, .1, A, .05), ...[0, 1, 2].map(i => cut(new THREE.BoxGeometry(.08, .015, .16 - i * .03).rotateX(-.5).translate(0, .17 + i * .06, -.07 - i * .025), P0)),
      // eyes on turrets, ringed like targets
      ...both(s => [[.105, .06, A], [.088, .1, P0], [.068, .135, X], [.05, .165, A]].map(([r, d, col]) => cut(new THREE.CylinderGeometry(r * .86, r, .045, 13).rotateX(Math.PI / 2).rotateY(s * 1.05).translate(s * (.075 + d * .87), .055, .075 + d * .5), col))).flat(),
      ...both(s => cut(new RoundedBoxGeometry(.03, .025, .26, 1, .008).rotateY(s * -.2).rotateX(.12).translate(s * .078, .085, .2), X)), ...both(s => [0, 1, 2].map(i => cut(K.set(K.dot(.014 - i * .002), s * (.07 - i * .012), -.0 + i * .008, .012), P0))).flat()];
  },
  cobra(K, [A, B, P0, D, X]) {
    const scale = r => new THREE.CylinderGeometry(r * .55, r, .035, 6);
    return [...hoodParts([A, B, P0, D, X]),
      // a flat wedge of a head, wider at the jaw than the nose
      cut(new THREE.SphereGeometry(1, 14, 10).scale(.17, .095, .2).translate(0, .045, .03), A), cut(new THREE.CylinderGeometry(.085, .16, .24, 7).scale(1, 1, .55).rotateX(Math.PI / 2).translate(0, .035, .2), A), cut(new THREE.SphereGeometry(1, 9, 7).scale(.088, .05, .06).translate(0, .032, .32), A),
      ...both(s => cut(new THREE.SphereGeometry(1, 9, 7).scale(.07, .075, .12).translate(s * .125, .01, .02), B)),
      // scales over the crown and down the nose
      ...[[0, .135, .07, .06], [0, .122, .17, .045], [0, .1, .25, .034], [-.085, .125, .02, .045], [.085, .125, .02, .045], [-.07, .115, .12, .036], [.07, .115, .12, .036]].map(([x, y, z, r], i) => cut(scale(r).rotateX(.22).rotateZ(-x * 3).translate(x, y, z), i < 3 ? X : B)),
      // brows, nostrils
      ...both(s => cut(new RoundedBoxGeometry(.15, .038, .075, 1, .012).rotateZ(s * .38).rotateY(s * -.95).translate(s * .125, .115, .165), D)), ...both(s => cut(new THREE.SphereGeometry(.012, 6, 5).translate(s * .035, .055, .372), D)),
      // the mouth, wide open
      cut(new THREE.SphereGeometry(1, 11, 8).scale(.115, .075, .15).translate(0, -.035, .13), '#7a1420'), cut(new RoundedBoxGeometry(.2, .035, .27, 1, .016).rotateX(.5).translate(0, -.135, .15), A), cut(new RoundedBoxGeometry(.165, .02, .24, 1, .008).rotateX(.5).translate(0, -.112, .16), '#c23a48'),
      ...both(s => cut(curveTube([[s * .058, .0, .285], [s * .062, -.07, .315], [s * .056, -.145, .29], [s * .052, -.175, .265]], .02, .002, 14, 7), '#fff6dc')), ...both(s => cut(new THREE.ConeGeometry(.012, .06, 5).rotateX(.3).translate(s * .06, -.15, .255), '#fff6dc')),
      cut(fuse([curveTube([[0, -.1, .16], [0, -.13, .3], [0, -.11, .4]], .014, .009, 12, 5), ...both(s => curveTube([[0, -.11, .4], [s * .02, -.115, .45], [s * .055, -.09, .49]], .009, .002, 8, 5))]), '#ff3a3a')];
  }
};
const MASK_EYES = {
  bull: [[.115, .045, .025, .012]], monkey: [], turtle: [[.118, .022, .028, .006]], spider: [[.072, .045, .035, .012], [.148, .075, .02, .01], [.035, .105, .015, .03], [.095, .115, .013, .025]], chameleon: [], cobra: []
};
const maskGeo = b => carved('F' + b, () => MASK_PARTS[b](maskKit(b), PAINT[b]));
const maskLights = b => lkGeo('mkEy' + b, () => {
  const K = maskKit(b), L = MASK_EYES[b].flatMap(([x, y, r, out = 0]) => both(s => K.set(new THREE.SphereGeometry(r, 8, 6).scale(1.2, .85, .7), s * x, y, out)));
  if (b === 'monkey') L.push(...both(s => new THREE.SphereGeometry(.023, 8, 6).translate(s * .076, .05, .185)));
  if (b === 'cobra') L.push(...both(s => new THREE.SphereGeometry(.03, 9, 7).scale(.75, .7, 1.25).rotateY(s * .5).translate(s * .122, .078, .165)));
  if (b === 'chameleon') L.push(...both(s => new THREE.SphereGeometry(.027, 9, 7).translate(s * .234, .055, .166)));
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
  bull: { hip: .92, arm: [.42, .4], leg: [.44, .42], ra: .115, rl: .125, sh: .43, hs: .17, chest: .42, neck: [0, .5, .2], head: 1.5, lean: .3 },
  monkey: { hip: .78, arm: [.48, .48], leg: [.36, .36], ra: .075, rl: .085, sh: .3, hs: .15, chest: .36, neck: [0, .47, .12], head: 1.3, lean: .42 },
  turtle: { hip: .64, arm: [.34, .32], leg: [.31, .3], ra: .125, rl: .145, sh: .47, hs: .25, chest: .36, neck: [0, .5, .3], head: 1.3, lean: .16 },
  chameleon: { hip: .8, arm: [.4, .4], leg: [.38, .36], ra: .06, rl: .07, sh: .26, hs: .15, chest: .36, neck: [0, .44, .2], head: 1.4, lean: .5 }
};
const CARVED_TORSO = {
  bull: ([A, B, P0, D, X]) => ({
    hips: [egg(.25, .2, .2, B), bandOf(.275, .11, D, .045), bandOf(.285, .11, X, .014), cut(new THREE.CylinderGeometry(.1, .1, .06, 8).rotateX(Math.PI / 2).translate(0, .11, .27), X), cut(new THREE.CylinderGeometry(.06, .06, .08, 4).rotateX(Math.PI / 2).translate(0, .11, .275), A),
      // a kilt of wide straps, studded at the ends
      ...[...Array(10)].flatMap((_, i) => { const a = i * .6283, q = g => g.rotateX(-.2).translate(0, -.12, .27).rotateY(a); return [cut(q(new RoundedBoxGeometry(.15, .34, .03, 1, .01)), i % 2 ? P0 : A), cut(q(new THREE.ConeGeometry(.075, .1, 3).rotateX(Math.PI).translate(0, -.21, 0)), X)]; })],
    chest: [egg(.42, .36, .3, A, 0, .2, 0), egg(.34, .27, .27, B, 0, .43, -.16), ...[0, 1, 2, 3].map(i => cut(new THREE.ConeGeometry(.06, .18, 5).rotateX(-1.1).translate(0, .66 - i * .13, -.32 - Math.sin(i * .9) * .07), i % 2 ? X : D)),
      // chest and stomach, cut in blocks
      ...both(s => cut(new RoundedBoxGeometry(.25, .2, .12, 1, .05).rotateY(s * .32).translate(s * .135, .31, .26), P0)), ...both(s => [0, 1, 2].map(i => cut(new RoundedBoxGeometry(.13 - i * .012, .085, .07, 1, .025).rotateY(s * .2).translate(s * .072, .155 - i * .098, .285 - i * .02), P0))).flat(), cut(new THREE.CylinderGeometry(.05, .05, .04, 6).rotateX(Math.PI / 2).translate(0, .36, .335), X),
      // shoulders like boulders, with gold plates and a spike
      ...both(s => egg(.2, .19, .2, A, s * .43, .37, 0)), ...both(s => cut(new THREE.CylinderGeometry(.09, .215, .13, 7).rotateZ(s * -.75).translate(s * .49, .48, 0), X)), ...both(s => cut(new THREE.CylinderGeometry(.06, .165, .12, 7).rotateZ(s * -.75).translate(s * .53, .52, 0), B)), ...both(s => cut(new THREE.ConeGeometry(.055, .2, 6).rotateZ(s * -.75).translate(s * .615, .6, 0), P0))] }),
  monkey: ([A, B, P0, D, X]) => ({
    hips: [egg(.18, .16, .16, B), bandOf(.2, .08, X, .04), bandOf(.205, .08, '#f2b632', .012), ...both(s => cut(new THREE.TorusGeometry(.055, .02, 5, 10).translate(s * .055, .08, .205), X)), ...both(s => cut(new RoundedBoxGeometry(.075, .3, .025, 1, .008).rotateZ(s * .16).rotateX(-.12).translate(s * .055, -.1, .2), s > 0 ? X : '#178073')), ...[...Array(9)].map((_, i) => cut(new THREE.ConeGeometry(.055, .17, 4).rotateX(Math.PI - .2).translate(0, -.05, .16).rotateY(i * .698), i % 2 ? A : B))],
    chest: [egg(.26, .29, .21, A, 0, .16, 0), ...both(s => cut(new RoundedBoxGeometry(.16, .14, .07, 1, .035).rotateY(s * .35).translate(s * .085, .23, .185), P0)), egg(.13, .14, .08, P0, 0, .04, .155), cut(new THREE.TorusGeometry(.06, .015, 5, 16).translate(0, .14, .225), X), cut(new THREE.OctahedronGeometry(.032).translate(0, .14, .235), '#f2b632'),
      // a ruff of carved fur round the neck and shoulders, two rows deep
      ...[...Array(16)].map((_, i) => { const a = i * .3927; return cut(new THREE.ConeGeometry(.066, .25, 5).rotateX(Math.PI - .85).translate(0, -.04, .17).rotateY(a).scale(1.35, 1, .95).translate(0, .4, -.01), i % 2 ? B : A); }), ...[...Array(13)].map((_, i) => { const a = i * .4833 + .2; return cut(new THREE.ConeGeometry(.05, .19, 5).rotateX(Math.PI - 1.05).translate(0, .02, .12).rotateY(a).scale(1.3, 1, .95).translate(0, .43, -.01), i % 2 ? P0 : X); }),
      ...both(s => egg(.12, .12, .12, A, s * .29, .33, 0)), ...both(s => cut(new THREE.CylinderGeometry(.05, .135, .08, 7).rotateZ(s * -.8).translate(s * .335, .39, 0), '#f2b632')), ...[0, 1, 2, 3].map(i => cut(new THREE.ConeGeometry(.045, .14, 4).rotateX(-1.9).translate(0, .28 - i * .11, -.2), i % 2 ? X : B))] }),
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
  chameleon: ([A, B, P0, D, X]) => ({
    hips: [egg(.16, .18, .19, A), bandOf(.175, .04, X, .018), bandOf(.17, -.05, P0, .014), ...[0, 1].map(i => cut(new THREE.ConeGeometry(.05, .17, 4).scale(.5, 1, 1).rotateX(-1.3).translate(0, .1 - i * .12, -.2), X))],
    chest: [egg(.21, .3, .22, A, 0, .14, 0), ...[0, 1, 2, 3, 4].map(i => cut(new RoundedBoxGeometry(.21 - Math.abs(i - 1.6) * .03, .072, .07, 1, .025).translate(0, .33 - i * .088, .185 - Math.abs(i - 2) * .014), i % 2 ? '#e2cd6c' : P0)),
      // a sail down the back, tallest between the shoulders
      ...[...Array(8)].map((_, i) => { const h = .13 + Math.sin(i / 7 * Math.PI) * .13; return cut(new THREE.ConeGeometry(.055, h, 4).scale(.45, 1, 1).translate(0, h / 2, 0).rotateX(-1.45 + (i - 3) * .07).translate(0, .42 - i * .082, -.155 - Math.sin(i * .45) * .04), i % 2 ? X : P0); }),
      // stripes and spots round the ribs
      ...both(s => [0, 1, 2, 3].map(i => cut(new THREE.BoxGeometry(.018, .04, .24).rotateX(.35).translate(s * (.2 - Math.abs(i - 1.2) * .012), .29 - i * .095, -.01), i % 2 ? X : B))).flat(), ...both(s => [0, 1].map(i => cut(new THREE.TorusGeometry(.045, .012, 5, 12, 5).rotateY(s * 1.05).translate(s * .185, .24 - i * .16, .09), P0))).flat(),
      ...both(s => egg(.09, .09, .09, B, s * .24, .32, 0)), ...both(s => [0, 1].map(i => cut(new THREE.ConeGeometry(.035, .12, 4).rotateZ(s * (-.6 - i * .5)).translate(s * (.27 + i * .035), .41 - i * .055, 0), i ? P0 : X))).flat()] })
};
// what is at the end of each arm and leg
const BEAST_HANDS = {
  bull: ([A, B, P0, D, X]) => [...both(s => cut(new THREE.CylinderGeometry(.075, .125, .2, 6).scale(.72, 1, 1.15).translate(s * .056, -.1, .02), D)), ...[...Array(8)].map((_, i) => cut(new THREE.ConeGeometry(.04, .13, 4).rotateX(Math.PI - .35).translate(0, .0, .1).rotateY(i * .785), i % 2 ? P0 : B)), bandOf(.125, .04, X)],
  monkey: ([A, B, P0, D, X]) => [egg(.105, .1, .08, B, 0, -.05, 0), ...[-1.5, -.5, .5, 1.5].flatMap(i => [cut(new THREE.CapsuleGeometry(.027, .06, 3, 6).rotateX(-.35).translate(i * .05, -.14, .02), P0), cut(new THREE.CapsuleGeometry(.025, .05, 3, 6).rotateX(-1.5).translate(i * .05, -.19, .065), P0)]), cut(new THREE.CapsuleGeometry(.027, .07, 3, 6).rotateZ(.8).translate(.11, -.07, .04), P0), cut(new RoundedBoxGeometry(.13, .06, .03, 1, .01).translate(0, -.05, -.075), '#f2b632')],
  turtle: ([A, B, P0, D, X]) => [egg(.13, .1, .13, A, 0, -.05, .02), ...clawsOut(3, .075, .17, P0, -.05, .1)],
  chameleon: ([A, B, P0, D, X]) => [egg(.06, .06, .06, B, 0, -.03, 0), ...both(s => cut(new THREE.CapsuleGeometry(.03, .12, 3, 6).rotateX(-.55).rotateY(s * .5).translate(s * .045, -.11, .06), P0)), ...both(s => cut(new THREE.ConeGeometry(.02, .07, 5).rotateX(2.4).translate(s * .085, -.19, .12), D))]
};
const armScale = (y, z, [A, B, P0, D, X]) => [cut(new THREE.CylinderGeometry(.15, .15, .035, 6).rotateX(Math.PI / 2).scale(1, 1.25, 1).translate(0, y, z), X), cut(new THREE.CylinderGeometry(.055, .135, .1, 6).rotateX(Math.PI / 2).scale(1, 1.25, 1).translate(0, y, z + .045), B)];
const limbGeo = (b, n) => carved('L' + b + n, () => {
  const o = BUILD_OF[b], C = PAINT[b], [A, B, P0, D, X] = C, arm = n[0] === 'a', L = arm ? o.arm : o.leg, r = arm ? o.ra : o.rl;
  if (n[1] === '1') return [knuckle(r * 1.25, B), peg(r * 1.05, r * .82, L[0], A), bandOf(r * 1.12, -L[0] * .55, P0), bandOf(r * 1.1, -L[0] * .72, X, .012)];
  // the turtle has a scale on each forearm, like a small shield
  if (n === 'a2' && b === 'turtle') return [knuckle(r, D), peg(r * .85, r * .95, L[1], A), ...armScale(-L[1] * .5, r * .95, C)];
  if (n[1] === '2' && b === 'bull') return [knuckle(r * 1.02, D), peg(r * .85, r * 1.05, L[1], A), cut(new THREE.CylinderGeometry(r * 1.12, r * 1.2, L[1] * .5, 7).translate(0, -L[1] * .55, 0), D), bandOf(r * 1.25, -L[1] * .3, X, .016), bandOf(r * 1.3, -L[1] * .8, X, .016), ...[0, 1, 2].map(i => cut(new THREE.ConeGeometry(.03, .09, 5).rotateX(Math.PI / 2).translate(0, -L[1] * (.4 + i * .15), r * 1.25), P0))];
  if (n[1] === '2' && b === 'monkey') return [knuckle(r * 1.02, D), peg(r * .85, r * .95, L[1], A), ...(arm ? [cut(new THREE.CylinderGeometry(r * 1.12, r * 1.3, .17, 8).translate(0, -L[1] * .72, 0), X), bandOf(r * 1.3, -L[1] * .54, '#f2b632', .012), bandOf(r * 1.42, -L[1] * .9, '#f2b632', .014)] : [bandOf(r * 1.1, -L[1] * .7, X, .03)]), ...[...Array(5)].map((_, i) => cut(new THREE.ConeGeometry(.032, .11, 4).rotateX(Math.PI - .5).translate(0, -.06, -r * .8).rotateY((i - 2) * .55), B))];
  if (n[1] === '2' && b === 'chameleon') return [knuckle(r * 1.05, X), peg(r * .85, r * .95, L[1], A), ...[.25, .45, .65, .85].map((k, i) => bandOf(r * 1.06, -L[1] * k, i % 2 ? X : P0, .018)), cut(new THREE.ConeGeometry(.03, .11, 4).rotateX(-1.9).translate(0, -.04, -r), P0)];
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
    const n = b === 'bull' ? 3 : b === 'chameleon' ? 9 : 7, L = b === 'bull' ? .2 : b === 'chameleon' ? .165 : .18;
    let at = joint(body, 0, .02, -.13);
    for (let i = 0; i < n; i++) {
      const J = i ? joint(at, 0, 0, -L) : at, last = i === n - 1, r = lerp(b === 'chameleon' ? .095 : .05, .03, i / n);
      part(carved('Tl' + b + i, () => [cut(new THREE.CylinderGeometry(r, r * .9, L * 1.05, 6).rotateX(Math.PI / 2).translate(0, 0, -L / 2), i % 2 ? C[4] : C[0]), knuckle(r * .98, C[1]), ...(last && b === 'bull' ? [bandOf(.045, 0, C[4]), ...[0, 1, 2, 3, 4].map(q => cut(new THREE.ConeGeometry(.04, .24, 4).rotateX(-Math.PI / 2 + .22).translate(0, .02, -L - .08).rotateZ(q * 1.257), C[3]))] : last && b === 'monkey' ? [0, 1, 2, 3].map(q => cut(new THREE.ConeGeometry(.045, .16, 4).rotateX(-Math.PI / 2 + .25).translate(0, .02, -L - .04).rotateZ(q * 1.571), C[1])) : [])]), S.wood, J);
      tail.push(J);
      at = J;
    }
  }
  const wrist = joint(arms[1].E, 0, -o.arm[1] * .42, 0);
  wrist.userData.r = { bull: .165, monkey: .12, turtle: .2, chameleon: .09 }[b];
  const w = { root, body, chest, neck, head, arms, legs, tail, wrist, ph: 0, air: 0 };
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
    tail.forEach((J, i) => { J.rotation.x = b === 'chameleon' ? (i ? .3 + i * .075 : -.3) : b === 'bull' ? (i ? -.25 : -.75) : (i ? .42 : .1); J.rotation.y = Math.sin(T * 2.4 - i * .6) * .16; });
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
    const C = PAINT.spider, seg = (n, r0, r1, len, tip) => carved('Sl' + n, () => [cut(new THREE.CylinderGeometry(r1, r0, len, 6).rotateX(Math.PI / 2).translate(0, 0, len / 2), C[0]), cut(new THREE.IcosahedronGeometry(r0 * 1.35, 1), C[1]), cut(new THREE.ConeGeometry(r0 * .7, r0 * 2.6, 5).translate(0, r0 * 1.7, 0), tip), ...[.3, .45, .78].flatMap((k, i) => both(s => cut(new THREE.ConeGeometry(.013, .1, 4).translate(0, .05, 0).rotateX(.6).rotateZ(s * -.7).translate(s * r0 * .5, r0 * .5, len * k), C[2]))), cut(new THREE.CylinderGeometry(r0 * 1.1, r0 * 1.1, .025, 8).rotateX(Math.PI / 2).translate(0, 0, len * .7), C[2]), cut(new THREE.CylinderGeometry(r0 * 1.12, r0 * 1.12, .05, 8).rotateX(Math.PI / 2).translate(0, 0, len * .6), tip)]);
    part(seg(1, .078, .058, .62, C[4]), S.wood, A);
    part(seg(2, .064, .042, .78, C[2]), S.wood, E);
    part(seg(3, .046, .006, .62, C[4]), S.wood, F);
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
  part(carved('SpB', () => [egg(.27, .2, .31, C[0]), ...[0, 1, 2].map(i => cut(new THREE.CylinderGeometry(.13 - i * .03, .25 - i * .055, .06, 7).scale(1, 1, 1.15).translate(0, .15 + i * .042, .02), i % 2 ? C[4] : C[1])), cut(new THREE.CylinderGeometry(.09, .09, .16, 7).rotateX(1.2).translate(0, .07, -.27), C[3]),
    // the great round back: ridged, spined and marked
    egg(.36, .32, .44, C[1], 0, .21, -.62), ...[0, 1, 2, 3].map(i => { const z = -.36 - i * .17, r = Math.sqrt(Math.max(.05, 1 - ((z + .62) / .44) ** 2)); return cut(new THREE.TorusGeometry(1, .045, 5, 22).scale(.365 * r, .325 * r, .45).translate(0, .21, z), i % 2 ? C[2] : C[4]); }),
    ...[[-.45, .115], [-.7, .15]].map(([z, r], i) => cut(new THREE.CylinderGeometry(r * .8, r, .05, 3).rotateY(i * Math.PI).rotateX(i ? -.2 : .3).translate(0, .525 - i * .01, z), C[4])),
    ...both(s => [0, 1, 2, 3].map(i => cut(new THREE.ConeGeometry(.045, .2 - i * .02, 5).translate(0, .08, 0).rotateZ(s * -.85).rotateX(-.25 - i * .12).translate(s * (.27 - i * .025), .4 - i * .02, -.42 - i * .15), i % 2 ? C[2] : C[0]))).flat(), ...both(s => cut(new THREE.ConeGeometry(.035, .16, 5).rotateX(-2).translate(s * .06, .1, -1.07), C[2])),
    ...[...Array(16)].map((_, i) => { const a = i * 2.4, x = Math.sin(a) * .22, z = Math.cos(a) * .27; return cut(new THREE.ConeGeometry(.012, .13, 4).translate(0, .05, 0).rotateX(-.45).rotateZ(-x * 2).translate(x, .21 + .32 * Math.sqrt(Math.max(.05, 1 - (x / .36) ** 2 - (z / .44) ** 2)), -.62 + z), C[0]); })]), S.wood, body);
  const neck = joint(body, 0, .12, .3), head = headOn('spider', S, joint(neck, 0, .06, .05), 1.3), legs = spiderLegs(S, body, .22, .02), wrist = joint(legs[1].E, 0, 0, .3), w = { root, body, neck, head, legs, wrist, ph: 0, air: 0 };
  wrist.rotation.x = -Math.PI / 2;
  wrist.userData.r = .1;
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
  const C = PAINT.cobra, N = 46, K = 13, SIZE = 1.5, root = new THREE.Group(), im = new THREE.InstancedMesh(carved('CoS', () => [
    cut(new THREE.CylinderGeometry(.96, 1.05, 1, 10).rotateX(Math.PI / 2), C[0]), cut(new THREE.CylinderGeometry(1.1, 1.1, .34, 10, 1, false, .9, 4.48).rotateX(Math.PI / 2).translate(0, 0, .2), C[3]),
    cut(new RoundedBoxGeometry(1.35, .3, .92, 1, .1).translate(0, -.88, 0), C[2]), ...[-.62, 0, .62].map((a, i) => cut(new THREE.CylinderGeometry(.2, .42, .24, 4).rotateY(Math.PI / 4).rotateZ(-a).translate(Math.sin(a) * 1.02, Math.cos(a) * 1.02, i === 1 ? 0 : .1), i === 1 ? C[4] : C[1]))]), S.wood, N), body = joint(root, 0, 0, 0), neck = joint(body), head = headOn('cobra', S, neck, SIZE);
  im.castShadow = im.receiveShadow = true;
  im.frustumCulled = false;
  const plain0 = new THREE.Color('#ffffff'), band = new THREE.Color('#4f8f9c');
  for (let i = 0; i < N; i++) im.setColorAt(i, i > 8 && i % 6 < 2 ? band : plain0);   // darker bands down the back
  root.add(im);
  const wrist = joint(root);   // no wrists: it goes round the neck, under the hood
  wrist.userData.r = .23;
  const w = { root, body, neck, head, wrist, ph: 0, air: 0, rear: 0, lie: 0, im }, pts = [...Array(K)].map(() => v3()), curve = new THREE.CatmullRomCurve3(pts), P1 = v3(), P2 = v3(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = v3(), up = v3();
  w.step = (dt, A, sp, fwd, side, pitch, g) => {
    w.ph += dt * (1.6 + sp * 1.05) * (fwd < -.1 ? -1 : 1);
    const c = act(A), k = c.k, hot = c.n ? inOut(k, .12, .7) : 0;
    w.lie = damp(w.lie, Math.min(1, sp / 3.5), 6, dt);
    const mv = w.lie;
    w.rear = damp(w.rear, c.n === 'mspit' || c.n === 'mstare' || c.n === 'mroar' ? 1 : 0, 14, dt);
    const h = 1.12 + w.rear * .4 - mv * .14 + Math.sin(T * 1.9) * .03, sway = Math.sin(T * 1.9) * .07 * (1 - mv), snap = c.n === 'mspit' ? Math.max(0, punchOut(k)) * .34 : 0, dive = c.n === 'mcharge' ? hot : 0, y = lerp(h, .55, dive);
    // the front stands up in an S
    pts[0].set(sway, y, .2 + snap + dive * .5); pts[1].set(sway * .8, y * .78, .02 + snap * .5); pts[2].set(sway * .3, y * .5, -.04 + w.rear * .05); pts[3].set(0, y * .24, .1); pts[4].set(.06, .17, .2 - mv * .25);
    // the rest lies in a coil, or streams out behind when he moves
    for (let i = 5; i < K; i++) {
      const n = i - 4, a = n * 1.02 + .25, r = .5 - n * .022;
      pts[i].set(lerp(Math.sin(a) * r, Math.sin(w.ph - n * 1.05) * (.2 + n * .035), mv), lerp(.17 - n * .008, .15 - n * .012, mv), lerp(Math.cos(a) * r - .28, -.12 - n * .33, mv));
    }
    curve.updateArcLengths();
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      curve.getPointAt(u, P1); curve.getPointAt(Math.max(0, u - .012), P2);
      if (!i) { curve.getPointAt(.012, P2); P2.sub(P1).multiplyScalar(-1).add(P1); }
      const flat = smooth01(u, .16, .32);   // its back faces behind him while it stands, and up once it lies down
      m.lookAt(P2, P1, up.set(0, flat, flat - 1)); q.setFromRotationMatrix(m);
      const r = u < .3 ? lerp(.105, .175, u / .3) : .175 * Math.pow(Math.max(0, 1 - (u - .3) / .71), .62) + .006;
      im.setMatrixAt(i, m.compose(P1, q, sc.set(r, r, curve.getLength() / N * 1.12)));
    }
    im.instanceMatrix.needsUpdate = true;
    curve.getPointAt(.17, P1); curve.getPointAt(.13, P2);
    wrist.position.copy(P1); wrist.position.z += .05;
    wrist.quaternion.setFromUnitVectors(UPV0, P2.sub(P1).normalize());
    neck.position.copy(pts[0]).add(_a.set(0, .1, .06));
    neck.rotation.set(-pitch * .8 + .05 + dive * .3, 0, sway * 1.6 + (c.n === 'mstare' ? Math.sin(k * 12) * .3 : 0));
    head.scale.set(SIZE * (.94 + w.rear * .32 - dive * .3), SIZE, SIZE);   // the hood spreads when he strikes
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
    ...[-.12, .36, .87].map(y => cut(new THREE.CylinderGeometry(.41, .41, .05, 9).translate(0, y, 0), X)), ...[-.055, .425].flatMap(y => [...Array(18)].map((_, i) => cut(new THREE.ConeGeometry(.045, .09, 4).rotateX(i % 2 ? Math.PI : 0).translate(0, y, .385).rotateY(i * .349), i % 2 ? '#fff3d6' : D))),
    // painted boards that spread from the shoulders like wings
    ...both(s => [0, 1, 2, 3, 4].map(i => cut(new RoundedBoxGeometry(.62 - i * .07, .13, .05, 1, .015).translate(s * (.31 - i * .035), 0, 0).rotateZ(s * (.62 - i * .27)).translate(s * .3, .72 - i * .085, -.16), ['#b5301f', '#f0a92c', '#1e5560', '#f0dcae', '#3f9a5c'][i]))).flat(), ...both(s => cut(new THREE.CylinderGeometry(.11, .11, .08, 8).rotateX(Math.PI / 2).translate(s * .36, .62, -.13), D)), ...both(s => cut(new THREE.CylinderGeometry(.06, .06, .1, 8).rotateX(Math.PI / 2).translate(s * .36, .62, -.125), X)),
    ...both(s => cut(new THREE.TorusGeometry(.085, .03, 6, 14).rotateY(Math.PI / 2).rotateZ(s * .5).translate(s * .6, .985, .045), X)),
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
const malletGeo = () => carved('Mall', () => [cut(new THREE.CylinderGeometry(.017, .02, .36, 8).translate(0, -.09, 0), '#8a5a34'), cut(new THREE.CylinderGeometry(.075, .085, .15, 9).rotateZ(Math.PI / 2).translate(0, -.3, 0), '#c79a63'), ...both(s => cut(new THREE.CylinderGeometry(.088, .088, .02, 9).rotateZ(Math.PI / 2).translate(s * .06, -.3, 0), '#f0a92c'))]);
// Closes a hand round its tool so that the tool points along d. The thumb is on the side the tool comes out of, and the wrist only bends so far:
// past that, the tool leans in the grip instead. The tool's own business end is toward -y. held: how the arm's parent is turned, or null
const _gv = v3(), _gt = v3(), _gf = v3(), _gx = v3(), _gy = v3(), _gz = v3(), _gq = new THREE.Quaternion(), _gm = new THREE.Matrix4(), GRIP = [1, 2.1];
function gripTool(arm, side, held, d) {
  const H = arm.H, o = H.userData.tool;
  if (!o) return;
  _gq.copy(arm.A.quaternion).multiply(arm.E.quaternion);
  if (held) _gq.premultiply(held);
  _gv.set(...d).normalize().applyQuaternion(_gq.invert());
  // f: along the forearm. t: where the thumb side goes
  _gf.set(0, -1, 0);
  const c = clamp(_gv.dot(_gf), -1, 1), a = clamp(Math.acos(c), GRIP[0], GRIP[1]);
  _gt.copy(_gv).addScaledVector(_gf, -c);
  if (_gt.lengthSq() < 1e-4) _gt.set(0, 0, 1);
  _gt.normalize().multiplyScalar(Math.sin(a)).addScaledVector(_gf, Math.cos(a));
  _gf.addScaledVector(_gt, -_gf.dot(_gt)).normalize();
  _gx.copy(_gt).multiplyScalar(side);
  _gy.copy(_gf).negate();
  H.quaternion.setFromRotationMatrix(_gm.makeBasis(_gx, _gy, _gz.crossVectors(_gx, _gy)));
  // the tool itself, with a mallet's face looking the way the fingers point
  _gy.copy(_gv).negate();
  _gx.copy(_gf).addScaledVector(_gv, -_gf.dot(_gv)).normalize();
  o.quaternion.setFromRotationMatrix(_gm.makeBasis(_gx, _gy, _gz.crossVectors(_gx, _gy))).premultiply(_gq.copy(H.quaternion).invert());
}
const _gh = new THREE.Quaternion();
FITTINGS.carver = (X, arms, chest) => {
  const m = woodMat(X.k.staff);
  X.mats.push(m);
  for (const [i, g] of [[0, chiselGeo()], [1, malletGeo()]]) {
    const o = new THREE.Mesh(g, m), H = arms[i].H;
    H.children[0].scale.x = -1;   // so that the thumb is uppermost when the palm faces in, round the handle
    o.position.set(0, -.066, .024);
    o.scale.setScalar(i ? .7 : .95);
    o.castShadow = true;
    o.userData.keep = true;
    H.add(o);
    H.userData.tool = o;
    gripTool(arms[i], i ? 1 : -1, null, [0, .5, .85]);
  }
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
  let point = [.16, .5, .85], knock = [-.12, .9, .42];   // where the chisel and the mallet point
  if (c.n === 'stab') {
    const v = punchOut(k), e = Math.max(0, v), mallet = c.i === 2;
    if (mallet) { const s = smooth01(k, .1, .4), q = inOut(k, .1, .6); L = blend3(L, blend3([.32, 1.9 + y, .05], [.02, 1.15 + y, .68], s), q); cy = lerp(cy, lerp(-.5, .5, s), q); cx = lerp(cx, lerp(-.1, .4, s), q); knock = blend3(knock, blend3([-.1, .75, -.65], [-.05, -.15, 1], s), q); }
    else { R = blend3(R, along3([c.i ? .06 : -.12, 1.32 + y, .1], aim, .62), clamp(v, -.3, 1)); cy = lerp(-.12, .6, e); cx += .14 * e; point = blend3(point, along3(aim, [0, .12, 0], 1), inOut(k, .06, .8)); }
  } else if (c.n === 'toss') { const s = smooth01(k, .1, .34), q = inOut(k, .08, .6); R = blend3(R, blend3([-.42, 1.7 + y, -.2], [-.05, 1.42 + y, .68], s), q); cy = lerp(-.7, .55, s) * q; }
  else if (c.n === 'don') { const q = Math.sin(Math.min(1, k * 1.4) * Math.PI / 2) * (1 - smooth01(k, .8, 1)); R = blend3(R, [-.1, 1.66 + y, .24], q); L = blend3(L, [.1, 1.66 + y, .24], q); head.rotation.x += .2 * q; cx -= .15 * q; }
  else if (c.n === 'raise') { const q = inOut(k, .12, .7); R = blend3(R, [-.4, 1.95 + y, .2], q); L = blend3(L, [.4, 1.95 + y, .2], q); cx = lerp(cx, -.22, q); }
  chest.rotation.y = cy;
  head.rotation.y = -cy * .85;
  chest.rotation.x += cx;
  if (crouch > 0) legsBend(legs, fit, crouch);
  placeHands(M, R, L, null);
  _gh.copy(M.body.quaternion).multiply(M.chest.quaternion);
  gripTool(M.arms[0], -1, _gh, point);
  gripTool(M.arms[1], 1, _gh, knock);
};
// ---- through his own eyes. The same poses do for every beast's arms
FP_STANCE.carver = (m, A, wide, bx, by) => {
  const c = act(A), k = c.k, b = m.wearing;
  let R = [-.33 * wide + bx, -.36 + by, .58], L = [.29 * wide + bx, -.29 + by, .66], pr = 0, pl = 0;
  const poke = (H, s, v, x = .05) => blend3(H, [s * x * wide, -.11, 1.04], clamp(v, -.35, 1));
  if (b) L[1] += .045;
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
  let point = [.1, .42, .9], knock = [-.16, .9, .4];
  if (c.n === 'stab' && c.i === 2) knock = blend3(knock, blend3([0, .85, -.5], [0, -.1, 1], smooth01(k, .12, .45)), inOut(k, .1, .65));
  else if (c.n === 'stab') point = blend3(point, [.05, .14, 1], inOut(k, .06, .8));
  fpReach(m.arms[0], -1, -.37 * wide, -.58, .03 + push(pr), ...R);
  fpReach(m.arms[1], 1, .37 * wide, -.58, .03 + push(pl), ...L);
  if (b) for (const a of m.arms) a.H.quaternion.identity();   // a beast's hands sit straight on the arm
  else { gripTool(m.arms[0], -1, null, point); gripTool(m.arms[1], 1, null, knock); }
};
// the arms of each beast, sized to a wizard's own joints, for the view in front of the camera
const SLEEVES = {};
const sleeveGeo = (b, n) => carved('Sv' + b + n, () => {
  const C = PAINT[b], [A, B, P0, D, X] = C;
  if (b === 'cobra') return n === 'H' ? [egg(.2, .34, .03, B, 0, .02, 0), cut(new THREE.TorusGeometry(.2, .022, 6, 26).scale(1, 1.7, 1).translate(0, .02, 0), X), ...[-.03, .03].map(z => egg(.06, .1, .012, D, 0, .05, z)), ...[-.03, .03].map(z => cut(new THREE.TorusGeometry(.075, .024, 5, 16).scale(1, 1.3, 1).translate(0, .05, z), X)), egg(.036, .05, .02, P0, 0, .05, -.03), ...[-2, -1, 0, 1, 2].map(i => cut(new THREE.BoxGeometry(.3 - Math.abs(i) * .04, .014, .02).translate(0, i * .085 - .03, -.025), P0))] : [peg(.01, .01, .01, B)];
  if (b === 'spider') return n === 'A' ? [peg(.075, .06, .3, A), bandOf(.078, -.16, X)] : n === 'E' ? [knuckle(.07, B), peg(.062, .045, .385, A), bandOf(.066, -.2, P0)] : [knuckle(.055, B), cut(new THREE.CylinderGeometry(.045, .004, .42, 6).translate(0, -.21, 0), A), bandOf(.045, -.1, X, .014)];
  const r = { bull: .115, monkey: .085, turtle: .11, chameleon: .07 }[b];
  if (b === 'turtle' && n === 'E') return [knuckle(r * 1.02, D), peg(r * .9, r * .95, .38, A), ...armScale(-.2, r * .9, C)];
  if (n === 'E' && b !== 'turtle') { const G = b === 'monkey' ? '#f2b632' : X; return [knuckle(r * 1.02, D), peg(r * .9, r * .98, .38, A), ...(b === 'chameleon' ? [.12, .2, .28].map((y, i) => bandOf(r * 1.06, -y, i % 2 ? X : P0, .018)) : [cut(new THREE.CylinderGeometry(r * 1.1, r * 1.22, .17, 8).translate(0, -.24, 0), b === 'bull' ? D : X), bandOf(r * 1.24, -.155, G, .012), bandOf(r * 1.3, -.325, G, .012)]), ...(b === 'bull' ? [0, 1, 2].map(i => cut(new THREE.ConeGeometry(.026, .08, 5).rotateX(Math.PI / 2).translate(0, -.18 - i * .055, r * 1.2), P0)) : [])]; }
  return n === 'A' ? [peg(r * 1.1, r * .95, .3, A), bandOf(r * 1.12, -.18, P0)] : n === 'E' ? [knuckle(r * 1.02, D), peg(r * .9, r * .95, .38, A), bandOf(r * 1.02, -.24, X), bandOf(r * 1.02, -.3, P0, .014)] : BEAST_HANDS[b](C);
});
