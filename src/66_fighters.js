// ============================================================ WHAT THE FIGHTERS LOOK LIKE: gauntlets, spears, wolves, a dragon, and how a body moves when it fights
// ---- FITTINGS: pieces a school wears, added while the wizard is being built. X is the wizard's own set of materials
const FITTINGS = {};

// ============================================================ THE RUNEFIST'S GAUNTLETS, in the order of SKIN.staff.own.fist
// The hand hangs down: knuckles toward -y, back of the hand toward +z
const boxAt = (w, h, d, x, y, z, r = .012) => new RoundedBoxGeometry(w, h, d, 2, r).translate(x, y, z);
const fistShape = (g = 0) => fuse([
  boxAt(.17 + g, .13, .15 + g, 0, -.045, .01, .03),
  ...[-.063, -.021, .021, .063].map(x => boxAt(.042, .075, .13 + g, x * (1 + g * 4), -.125, .022, .014)),
  ...[-.063, -.021, .021, .063].map(x => boxAt(.04, .06, .06, x * (1 + g * 4), -.115, -.058, .014))
]);
const thumbShape = s => boxAt(.05, .1, .05, s * -.088, -.085, .05, .018).applyMatrix4(new THREE.Matrix4().makeRotationZ(s * .12));
const cuffShape = () => lathe([[.072, 0], [.088, -.01], [.098, -.1], [.112, -.2], [.13, -.245], [.122, -.25], [.1, -.2], [.07, -.02]], 24).rotateX(Math.PI).translate(0, -.36, 0);
const studs = (r, h) => fuse([-.063, -.021, .021, .063].map(x => new THREE.ConeGeometry(r, h, 6).rotateX(Math.PI).translate(x, -.165 - h * .35, .035)));
// three strokes of a rune on the back of the hand, and a line of them up the forearm
function runeStrokes() {
  const L = [boxAt(.012, .075, .008, 0, -.04, .09, .003), boxAt(.012, .045, .008, .022, -.03, .09, .003).applyMatrix4(new THREE.Matrix4().makeRotationZ(.25)), boxAt(.012, .045, .008, -.02, -.05, .09, .003).applyMatrix4(new THREE.Matrix4().makeRotationZ(.25))];
  return fuse(L);
}
const armRunes = () => fuse([0, 1, 2].map(i => boxAt(.05 - i * .008, .012, .01, 0, -.2 - i * .05, .108 - i * .008, .004)).concat([boxAt(.012, .13, .01, 0, -.25, .1, .004)]));
const GAUNTLETS = [
  X => ({ shell: X.plain('#6f7480', { metalness: .85, roughness: .34, envMapIntensity: 1.4 }), trim: X.gold, extra: () => studs(.017, .035) }),
  X => ({ shell: X.M('rock', '#b59a78', { flatShading: true }), trim: X.M('rock', '#8a7058'), big: .03, extra: () => fuse([-.055, .0, .055].map((x, i) => new THREE.DodecahedronGeometry(.036 + i % 2 * .008).translate(x, -.13, .085))) }),
  X => ({ shell: X.plain('#a83a24', { metalness: .55, roughness: .3, envMapIntensity: 1.3 }), trim: X.gold, extra: () => fuse([...Array(9)].map((_, i) => new THREE.ConeGeometry(.026, .06, 5).rotateX(-2.4).translate(((i % 3) - 1) * .046, -.01 - Math.floor(i / 3) * .042, .088))) }),
  X => ({ shell: X.plain('#d8e6f4', { metalness: .3, roughness: .12, envMapIntensity: 1.8 }), trim: X.gold, glowExtra: () => fuse([-.063, -.021, .021, .063].map((x, i) => new THREE.OctahedronGeometry(.026 + (i % 3 ? .008 : 0)).scale(.8, 1.9, .8).translate(x, -.185, .03))) }),
  X => ({ shell: X.plain('#b87a3e', { metalness: .85, roughness: .3, envMapIntensity: 1.5 }), trim: X.plain('#4a4650', { metalness: .8, roughness: .4 }), extra: () => fuse([...Array(8)].map((_, i) => boxAt(.02, .028, .02, Math.cos(i * .785) * .05, -.035 + Math.sin(i * .785) * .05, .092, .003)).concat([new THREE.CylinderGeometry(.045, .045, .018, 18).rotateX(Math.PI / 2).translate(0, -.035, .092)])) }),
  X => ({ shell: X.M('cloth', '#e6dcc6'), trim: X.leather, extra: () => fuse([0, 1, 2, 3].map(i => new THREE.TorusGeometry(.094 - i * .004, .011, 6, 18).rotateX(Math.PI / 2 + (i % 2 ? .18 : -.18)).scale(1, 1, .92).translate(0, -.0 + i * .062 - .03, .008))) })
];
FITTINGS.fist = (X, arms) => {
  const S = GAUNTLETS[X.k.staff % GAUNTLETS.length](X);
  arms.forEach((a, i) => {
    const s = i ? 1 : -1;
    // drawn a good deal larger than the hand inside, so they read across an arena
    const big = g => g.scale(1.42, 1.32, 1.42).translate(0, .02, 0);
    X.mesh(big(fuse([fistShape(S.big || 0), thumbShape(s)])), S.shell, a.H);
    X.mesh(cuffShape().scale(1.22, 1, 1.22), S.shell, a.E);
    X.mesh(fuse([new THREE.TorusGeometry(.128, .014, 7, 26).rotateX(Math.PI / 2).translate(0, -.112, 0), new THREE.TorusGeometry(.082, .013, 7, 22).rotateX(Math.PI / 2).translate(0, -.352, 0)]).scale(1.22, 1, 1.22), S.trim, a.E);
    if (S.extra) X.mesh(big(S.extra()), S.trim, a.H);
    if (S.glowExtra) X.mesh(big(S.glowExtra()), X.glow, a.H);
    X.mesh(big(runeStrokes()), X.glow, a.H);
    X.mesh(armRunes().scale(1.22, 1, 1.24), X.glow, a.E);
  });
};

// ============================================================ THE DRAGOON'S SPEARS, in the order of SKIN.staff.own.drake
// The right hand holds it at 0. The butt is at -1, the point at about SPEAR_TIP
const SPEAR_TIP = 1.72;
const poleOf = (B, mat, r = .0165, top = 1.3) => B.add(rod(-.98, top, 40, 12, () => r, straight), mat);
const wrapped = (B, a, b) => B.add(rod(a, b, 40, 12, y => .0205 + .0025 * Math.abs(Math.sin(y * 95)), straight), B.leather);
const butt = (B, m) => { B.add(lathe([[0, -1.13], [.012, -1.08], [.024, -1.0], [.028, -.96], [.02, -.93], [0, -.93]], 16), m); };
const collar = (B, m, y) => { B.add(lathe([[.017, y - .05], [.03, y - .04], [.036, y], [.028, y + .035], [.017, y + .05]], 18), m); };
// a flat leaf of steel. w: half its width at a height t from 0 to 1
function leafHead(B, y0, y1, w, th, edge, flat) {
  const axis = t => [0, lerp(y0, y1, t)];
  forge(B, 34, axis, t => ({ l: w(t), r: w(t), th: th * Math.min(1, (1 - t) * 6), f: t < .7 ? .008 : 0 }), flat, edge);
}
// a tassel below the head that swings
function tassel(B, y, col) {
  const J = B.joint(B.staff, 0, y, 0), m = B.plain(col, { roughness: .9, side: THREE.DoubleSide });
  B.add(fuse([...Array(16)].map((_, i) => { const a = i * .393, L = .15 + (i % 3) * .03; return new THREE.ConeGeometry(.009, L, 4).rotateX(Math.PI).translate(0, -L / 2, 0).rotateX(.28).rotateY(a).translate(Math.sin(a) * .018, 0, Math.cos(a) * .018); })), m, 0, 0, 0, J);
  return (t, k) => dangle(J, Math.sin(t * 1.7) * .16, Math.sin(t * 2.2) * .2 + k * .5);
}
const SPEARS = [
  // Dragon's tongue: a broad head held in a dragon's open mouth
  B => {
    const s = keen(B), red = B.plain('#9c2c1c', { metalness: .5, roughness: .34, envMapIntensity: 1.3 });
    poleOf(B, B.wood('#5a2a20'));
    wrapped(B, -.14, .14); wrapped(B, .36, .56); butt(B, B.gold);
    leafHead(B, 1.27, SPEAR_TIP, t => .058 * Math.pow(Math.sin(Math.min(1, t * 2.1 + .22) * 1.57), 1.2) * (t < .42 ? 1 : Math.pow(Math.max(0, 1 - (t - .42) / .58), .8)) + .001, .012, s, B.metal('#b9c4d6'));
    inlay(B, t => [0, lerp(1.27, SPEAR_TIP, t)], .1, .72, .005, .0085);
    // two jaws, with a horn sweeping back from each side
    for (const q of [-1, 1]) {
      B.add(pipe([[q * .012, 1.12, 0], [q * .055, 1.18, 0], [q * .07, 1.27, 0], [q * .045, 1.36, 0]], t => lerp(.026, .007, t), 26, 9), red);
      B.add(pipe([[q * .03, 1.16, 0], [q * .1, 1.12, -.01], [q * .15, 1.04, -.02], [q * .16, .97, -.01]], t => lerp(.016, .003, t), 24, 7), B.gold);
      for (let i = 0; i < 3; i++) B.add(new THREE.ConeGeometry(.006, .026, 5).rotateZ(q * 1.4), s, q * (.047 - i * .003), 1.24 + i * .035, 0);
      B.add(ball(.0085, 8, 6), B.gem, q * .045, 1.17, .02);
    }
    collar(B, B.gold, 1.08);
    const t0 = tassel(B, 1.03, '#d8a13a');
    return t0;
  },
  // Winged partisan
  B => {
    const s = keen(B);
    poleOf(B, B.wood('#7a5a3a')); wrapped(B, -.14, .14); wrapped(B, .36, .56); butt(B, B.steel);
    leafHead(B, 1.2, SPEAR_TIP, t => .046 * (1 - t) + .0015, .013, s, B.metal('#aab6c8'));
    for (const q of [-1, 1]) for (let i = 0; i < 4; i++) B.add(plumeGeo(.2 - i * .028, .026).rotateX(-Math.PI / 2), matt(B, '#f0ead8', { side: THREE.DoubleSide }), q * .02, 1.2 - i * .022, 0).rotation.z = -q * (.55 + i * .3);
    collar(B, B.gold, 1.14); B.add(stone(.022), B.gem, 0, 1.17, .028).rotation.x = 1.57;
    return tassel(B, 1.08, '#8e1f2b');
  },
  // Trident
  B => {
    const s = keen(B), br = B.metal('#c9a24c');
    poleOf(B, B.metal('#4f7f86')); wrapped(B, -.14, .14); wrapped(B, .36, .56); butt(B, br);
    B.add(pipe([[0, 1.22, 0], [0, 1.45, 0], [0, SPEAR_TIP, 0]], t => lerp(.017, .002, t * t), 24, 8), s);
    for (const q of [-1, 1]) {
      B.add(pipe([[0, 1.2, 0], [q * .07, 1.22, 0], [q * .1, 1.31, 0], [q * .092, 1.46, 0], [q * .088, 1.62, 0]], t => lerp(.016, .002, t * t), 34, 8), s);
      B.add(new THREE.ConeGeometry(.012, .04, 5).rotateZ(q * 2.4), s, q * .1, 1.5, 0);
    }
    collar(B, br, 1.18); B.add(ball(.024), B.gem, 0, 1.24, 0);
    for (let i = 0; i < 9; i++) { const a = i * .7; B.add(ball(.007, 8, 6), br, Math.cos(a) * .021, .7 + i * .04, Math.sin(a) * .021); }
    return null;
  },
  // Crystal lance: grown, not forged
  B => {
    poleOf(B, B.metal('#8d97ad')); wrapped(B, -.14, .14); wrapped(B, .36, .56); butt(B, B.gem);
    B.add(new THREE.OctahedronGeometry(.07).scale(.8, 4.2, .8), B.ice, 0, 1.43, 0);
    for (let i = 0; i < 5; i++) { const a = i * 1.257; B.add(new THREE.OctahedronGeometry(.03).scale(.7, 2.6, .7).rotateX(.42).rotateY(a), B.gem, Math.sin(a) * .045, 1.2, Math.cos(a) * .045); }
    collar(B, B.gold, 1.12);
    const O = B.joint(B.staff, 0, 1.36, 0);
    for (let i = 0; i < 3; i++) B.add(new THREE.OctahedronGeometry(.013).scale(.8, 1.6, .8), B.gem, ...polar(.105, i * 2.094, (i - 1) * .06), O);
    return t => { O.rotation.y = t * 1.4; };
  },
  // Crescent glaive
  B => {
    const s = keen(B);
    poleOf(B, B.wood('#2c2430')); wrapped(B, -.14, .14); wrapped(B, .36, .56); butt(B, B.gold);
    const axis = t => [.105 * Math.sin(t * 2.5) - .02, lerp(1.14, SPEAR_TIP, t)];
    forge(B, 40, axis, t => ({ l: .02 * (1 - t) + .001, r: .062 * Math.sin(Math.min(1, t * 1.5 + .2) * 1.57) * Math.pow(Math.max(0, 1 - t), .55) + .001, th: .011 * Math.min(1, (1 - t) * 7), f: .006 }), B.metal('#9fb0c8'), s);
    B.add(pipe([[0, 1.18, 0], [-.07, 1.2, 0], [-.1, 1.28, 0], [-.075, 1.33, 0]], t => lerp(.014, .003, t), 24, 7), B.gold);
    collar(B, B.gold, 1.12); B.add(stone(.018), B.gem, 0, 1.16, .026).rotation.x = 1.57;
    return tassel(B, 1.06, '#5b2f7d');
  },
  // Bone harpoon
  B => {
    const b = B.plain('#e2d6ba', { roughness: .6 });
    poleOf(B, B.wood('#6a5844'), .018); wrapped(B, -.14, .14); wrapped(B, .36, .56); butt(B, b);
    B.add(pipe([[0, 1.16, 0], [.008, 1.4, 0], [0, SPEAR_TIP, 0]], t => lerp(.028, .002, t), 30, 7), b);
    for (let i = 0; i < 4; i++) for (const q of i % 2 ? [1] : [-1]) B.add(pipe([[0, 1.34 + i * .075, 0], [q * .04, 1.31 + i * .075, 0], [q * .058, 1.255 + i * .075, 0]], t => lerp(.013, .002, t), 14, 6), b);
    B.add(rod(1.08, 1.2, 40, 12, y => .027 + .003 * Math.abs(Math.sin(y * 110)), straight), B.leather);
    B.add(new THREE.SphereGeometry(.013, 10, 8), B.gem, .018, 1.23, .022);
    const a = charm(B, .02, 1.08, .01, '#c9d3dd'), c = charm(B, -.02, 1.08, -.005, '#8e6b4a');
    return (t, k) => { a(t, k); c(t + 1, k); };
  }
];
CARRIED.drake = SPEARS;

// ============================================================ WOLVES
// Fur is made of thousands of small tufts laid along each part of the body. Every coat shares the same shapes: only the colour changes
// c: middle, r: half-sizes, n: how many tufts, len: how long, flow: which way they lie, tone: how light the part is, turn: tilt about x
const FUR = { light: false };   // light: fewer, broader tufts, for the ghosts that run past by the pack
function furred(parts, seed) {
  const R = seeded(seed), pos = [], nor = [], col = [], n = v3(), f = v3(), p = v3(), side = v3(), tip = v3(), m = new THREE.Matrix4(), put = (q, w, c) => { pos.push(q.x, q.y, q.z); nor.push(w.x, w.y, w.z); col.push(c, c, c); };
  for (const o of parts) {
    const [cx, cy, cz] = o.c, [rx, ry, rz] = o.r, tone = o.tone ?? .8;
    m.makeRotationX(o.turn || 0);
    const shade = y => clamp(tone * (.78 - y * .34), .16, 1.1);   // darker along the back, lighter underneath
    const s = (FUR.light ? new THREE.SphereGeometry(1, 10, 7) : new THREE.SphereGeometry(1, 16, 12)).toNonIndexed(), a = s.attributes.position;
    for (let i = 0; i < a.count; i++) {
      n.set(a.getX(i), a.getY(i), a.getZ(i));
      p.set(n.x * rx, n.y * ry, n.z * rz).applyMatrix4(m);
      const w = side.set(n.x / rx, n.y / ry, n.z / rz).normalize().transformDirection(m);
      p.x += cx; p.y += cy; p.z += cz;
      put(p, w, shade(n.y) * .85);
    }
    for (let i = 0; i < Math.round((o.n || 0) * (FUR.light ? .9 : 2.6)); i++) {   // many short tufts look like fur, a few long ones look like a hedgehog
      const h = R() * 2 - 1, t = R() * 6.283, q = Math.sqrt(1 - h * h);
      n.set(Math.cos(t) * q, h, Math.sin(t) * q);
      p.set(n.x * rx, n.y * ry, n.z * rz).applyMatrix4(m);
      p.x += cx; p.y += cy; p.z += cz;
      n.set(n.x / rx, n.y / ry, n.z / rz).normalize().transformDirection(m);
      f.set(...(o.flow || [0, -.4, -1])).normalize();
      const L = o.len * (.42 + R() * .5), w = L * (FUR.light ? .44 : .27), lie = (o.lie ?? .55) * .55 + .42;
      f.addScaledVector(n, -f.dot(n)).normalize();
      tip.copy(n).multiplyScalar(1 - lie).addScaledVector(f, lie).normalize();
      side.crossVectors(n, f).normalize();
      const b1 = p.clone().addScaledVector(side, w).addScaledVector(n, -.01), b2 = p.clone().addScaledVector(side, -w).addScaledVector(n, -.01), b3 = p.clone().addScaledVector(n, w * .7), T1 = p.clone().addScaledVector(tip, L), c0 = shade(h) * (.8 + R() * .3), c1 = c0 * 1.28;
      for (const [x, y] of [[b1, b3], [b3, b2]]) { put(x, n, c0); put(y, n, c0); put(T1, n, c1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  return g;
}
const furGeo = (k, seed, parts) => lkGeo('wf' + k + (FUR.light ? '~' : ''), () => furred(parts, seed));
const tooth = (L, r = .012) => new THREE.ConeGeometry(r, L, 6);
// claws: how many, how far apart, how long. They curve down and forward
const clawRow = (n, gap, L, r, y, z) => fuse([...Array(n)].map((_, i) => { const x = (i - (n - 1) / 2) * gap; return curveTube([[x, y, z], [x * 1.1, y - L * .1, z + L * .6], [x * 1.15, y - L * .55, z + L]], r, r * .12, 10, 6); }));
const COATS = [   // colour, glow in the fur, eyes
  ['#8f99a8', '#1c2430', '#ffc23a'], ['#3a3c46', '#0c0e16', '#ff5a3a'], ['#e6ecf4', '#3a4658', '#6fd4ff'], ['#a8623a', '#2a1008', '#ffd84a'], ['#4a2620', '#ff4a14', '#ffb84a'], ['#9fd0f4', '#2f7fd0', '#e8fbff']
];
// everything one wolf is made of. spirit: the see-through kind that spells send out
function wolfSkin(coat, team, spirit) {
  const [c, e, eye] = COATS[coat % COATS.length], U = creatureU(team || '#a9c4e6', team ? .34 : .5);
  if (spirit) {
    const f = new THREE.MeshStandardMaterial({ color: '#b8d2f4', emissive: '#6fa0e0', emissiveIntensity: .75, vertexColors: true, roughness: .8, side: THREE.DoubleSide, transparent: true, opacity: .86 });
    const g = new THREE.MeshStandardMaterial({ color: '#e8f2ff', emissive: '#bcd8ff', emissiveIntensity: 1.2 });
    return { U, fur: charMat(f, U), dark: g, bone: g, eye: gm('#ffe9a8', 7), all: [f, g] };
  }
  const fur = charMat(new THREE.MeshStandardMaterial({ color: c, emissive: e, emissiveIntensity: coat === 4 ? .5 : coat === 5 ? .7 : .5, vertexColors: true, roughness: .82, side: THREE.DoubleSide }), U);
  const dark = charMat(new THREE.MeshStandardMaterial({ color: '#15141a', roughness: .35 }), U), bone = charMat(new THREE.MeshStandardMaterial({ color: '#efe6d0', roughness: .4 }), U);
  return { U, fur, dark, bone, eye: gm(eye, 7), all: [fur, dark, bone] };
}
// the head, shared by every kind. Its neck is at the origin and it looks along +z
function wolfHead(S, parent, k = 1) {
  const head = joint(parent), jaw = joint(head, 0, -.065, .1);
  head.scale.setScalar(k);
  part(furGeo('Hd', 5, [
    { c: [0, .02, .02], r: [.15, .14, .18], n: 210, len: .085, flow: [0, .1, -1], tone: .85 },
    { c: [0, -.015, .22], r: [.082, .068, .17], n: 60, len: .035, flow: [0, 0, -1], tone: .95, lie: .8 },
    { c: [.11, -.03, .02], r: [.06, .1, .1], n: 80, len: .13, flow: [.5, -.6, -1], tone: 1.05 },
    { c: [-.11, -.03, .02], r: [.06, .1, .1], n: 80, len: .13, flow: [-.5, -.6, -1], tone: 1.05 }
  ]), S.fur, head);
  part(lkGeo('wfNo', () => new THREE.SphereGeometry(.034, 12, 10).scale(1.15, .85, .9).translate(0, .008, .385)), S.dark, head);
  part(lkGeo('wfTu', () => fuse([[-.05, .3], [.05, .3], [-.045, .22], [.045, .22], [-.028, .345], [.028, .345], [-.01, .36], [.01, .36]].map(([x, z], i) => tooth(i < 2 ? .075 : .032, i < 2 ? .013 : .009).rotateX(Math.PI).translate(x, -.075 - (i < 2 ? .012 : 0), z)))), S.bone, head);
  for (const s of [-1, 1]) {
    const e = part(G.sphL, S.eye, head, s * .073, .052, .155);
    e.scale.set(.021, .013, .017);
    e.rotation.z = s * .5;
    e.castShadow = false;
  }
  // brows, so it always looks cross about something
  part(lkGeo('wfBr', () => fuse([-1, 1].map(s => new THREE.CapsuleGeometry(.018, .07, 4, 8).rotateZ(Math.PI / 2 - s * -.5).rotateY(s * .5).translate(s * .073, .083, .15)))), S.fur.vertexColors ? S.dark : S.fur, head);
  const ears = [-1, 1].map(s => {
    const E = joint(head, s * .095, .12, -.02);
    E.rotation.set(-.12, s * .25, -s * .2);
    part(lkGeo('wfEa', () => { const g = new THREE.ConeGeometry(.062, .2, 5, 3).scale(1, 1, .5).translate(0, .09, 0).toNonIndexed(), n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(.42), 3)); return g; }), S.fur, E);
    part(lkGeo('wfEi', () => new THREE.ConeGeometry(.036, .14, 4).scale(1, 1, .4).translate(0, .075, .022)), S.dark, E);
    return E;
  });
  part(furGeo('Jw', 6, [{ c: [0, -.028, .13], r: [.055, .03, .15], n: 60, len: .045, flow: [0, -.5, -1], tone: 1.1, lie: .7 }]), S.fur, jaw);
  part(lkGeo('wfTl', () => fuse([[-.042, .22], [.042, .22], [-.038, .15], [.038, .15], [-.015, .265], [.015, .265]].map(([x, z], i) => tooth(i < 2 ? .06 : .028, i < 2 ? .012 : .008).translate(x, .015, z)))), S.bone, jaw);
  part(lkGeo('wfTg', () => new THREE.CapsuleGeometry(.024, .12, 4, 8).rotateX(Math.PI / 2).scale(1.1, .4, 1).translate(0, .008, .14)), lkMat('wfTm', () => new THREE.MeshStandardMaterial({ color: '#b03a48', roughness: .4 })), jaw);
  return { head, jaw, ears };
}
function wolfTail(S, parent, k = 1) {
  const a = joint(parent), b = joint(a, 0, 0, -.26), c = joint(b, 0, 0, -.24);
  a.scale.setScalar(k);
  part(furGeo('T1', 11, [{ c: [0, 0, -.12], r: [.06, .06, .17], n: 90, len: .12, flow: [0, 0, -1], tone: .8, lie: .7 }]), S.fur, a);
  part(furGeo('T2', 12, [{ c: [0, 0, -.12], r: [.085, .085, .18], n: 130, len: .15, flow: [0, 0, -1], tone: .75, lie: .7 }]), S.fur, b);
  part(furGeo('T3', 13, [{ c: [0, 0, -.09], r: [.065, .065, .16], n: 110, len: .17, flow: [0, 0, -1], tone: .55, lie: .75 }]), S.fur, c);
  return [a, b, c];
}
const pawGeo = () => lkGeo('wfPw' + (FUR.light ? '~' : ''), () => furred([{ c: [0, 0, .035], r: [.078, .05, .115], n: 60, len: .05, flow: [0, 0, 1], tone: .9, lie: .7 }, ...[-.05, -.017, .017, .05].map(x => ({ c: [x, -.01, .125], r: [.02, .028, .04], tone: .95 }))], 21));
const pawClaws = () => lkGeo('wfPc', () => clawRow(4, .034, .065, .011, -.012, .15));

// ---- on four legs, facing +z. A shoulder is about a metre off the floor at a scale of 1
function makeWolf(o = {}) {
  const S = wolfSkin(o.coat || 0, o.team, o.spirit), root = new THREE.Group(), body = joint(root, 0, .95, 0);
  part(furGeo('Bd', 1, [
    { c: [0, .02, .36], r: [.25, .32, .4], n: 420, len: .15, tone: .85 },
    { c: [0, .0, -.1], r: [.2, .25, .46], n: 300, len: .12, tone: .85 },
    { c: [0, .02, -.5], r: [.21, .26, .3], n: 260, len: .13, tone: .8 },
    { c: [0, .24, .25], r: [.13, .12, .5], n: 200, len: .2, tone: .55, flow: [0, .25, -1], lie: .6 }
  ]), S.fur, body);
  const neck = joint(body, 0, .16, .62);
  neck.rotation.x = -.25;
  part(furGeo('Nk', 2, [{ c: [0, .08, .12], r: [.2, .24, .3], n: 420, len: .22, tone: .8, flow: [0, -.35, -1] }, { c: [0, -.08, .1], r: [.15, .18, .22], n: 160, len: .2, tone: 1.1, flow: [0, -1, -.5] }]), S.fur, neck);
  const H = wolfHead(S, joint(neck, 0, .2, .36), 1.12), tail = wolfTail(S, joint(body, 0, .1, -.74), 1.05);
  const fore = [-1, 1].map(s => {
    const A = joint(body, s * .17, -.05, .42), E = joint(A, 0, -.42, -.02), P0 = joint(E, 0, -.41, .02);
    part(furGeo('F1', 3, [{ c: [0, -.18, 0], r: [.092, .27, .13], n: 130, len: .11, tone: .85, flow: [0, -1, -.6] }]), S.fur, A);
    part(furGeo('F2', 4, [{ c: [0, -.2, .0], r: [.054, .25, .06], n: 80, len: .07, tone: 1, flow: [0, -1, -.5] }]), S.fur, E);
    part(pawGeo(), S.fur, P0);
    part(pawClaws(), S.dark, P0);
    return { A, E, P: P0 };
  });
  const hind = [-1, 1].map(s => {
    const A = joint(body, s * .15, -.02, -.5), E = joint(A, 0, -.36, .12), F = joint(E, 0, -.27, -.23), P0 = joint(F, 0, -.27, .05);
    part(furGeo('B1', 7, [{ c: [0, -.16, .03], r: [.115, .27, .18], n: 180, len: .12, tone: .85, flow: [0, -1, -.5], turn: -.3 }]), S.fur, A);
    part(furGeo('B2', 8, [{ c: [0, -.14, -.11], r: [.06, .2, .07], n: 80, len: .08, tone: .9, flow: [0, -1, -.6], turn: .7 }]), S.fur, E);
    part(furGeo('B3', 9, [{ c: [0, -.13, .02], r: [.045, .17, .05], n: 50, len: .06, tone: 1, flow: [0, -1, -.4], turn: -.15 }]), S.fur, F);
    part(pawGeo(), S.fur, P0);
    part(pawClaws(), S.dark, P0);
    return { A, E, F, P: P0 };
  });
  const w = { root, body, neck, ...H, tail, fore, hind, U: S.U, S, ph: 0, mouth: 0, look: 0 };
  // sp: how fast it is going, in its own size. gallop: 0 walks, 1 runs flat out
  w.step = (dt, sp, gallop) => {
    w.ph += dt * lerp(2.2 + sp * 1.5, 5 + sp * .9, gallop);
    const go = Math.min(1, sp / 1.5), g = gallop, p = w.ph;
    const legs = [[fore[0], 0, 1], [fore[1], lerp(Math.PI, .5, g), 1], [hind[0], lerp(Math.PI, 2.7, g), 0], [hind[1], lerp(0, 3.2, g), 0]];
    for (const [L, off, front] of legs) {
      const a = Math.sin(p + off), lift = Math.max(0, Math.cos(p + off)), amp = lerp(.42, .85, g) * go;
      L.A.rotation.x = -a * amp + (front ? 0 : .02);
      if (front) { L.E.rotation.x = lift * lerp(.7, 1.3, g) * go; L.P.rotation.x = -L.A.rotation.x - L.E.rotation.x * .4; }
      else { L.E.rotation.x = lift * lerp(.4, .9, g) * go; L.F.rotation.x = -lift * lerp(.5, 1, g) * go; L.P.rotation.x = -L.A.rotation.x - L.E.rotation.x - L.F.rotation.x; }
    }
    body.position.y = .95 + go * (Math.abs(Math.sin(p)) * .03 * (1 - g) + Math.sin(p + .6) * .11 * g) + Math.sin(T * 1.8) * .008;
    body.rotation.x = go * Math.sin(p + 1.5) * .13 * g;
    body.rotation.z = go * Math.sin(p) * .035 * (1 - g);
    neck.rotation.x = -.25 + go * .3 * g - body.rotation.x * .8 + Math.sin(T * 1.8 + .4) * .02 - w.look;
    H.jaw.rotation.x = .06 + w.mouth;
    H.head.rotation.x = .15 - w.mouth * .5;
    tail[0].rotation.set(-.75 + g * go * .75 + Math.sin(p * .5 + T) * .06, Math.sin(T * 1.6) * .16, 0);
    tail[1].rotation.set(.12 + Math.sin(p) * .1 * go, Math.sin(T * 1.6 - .7) * .2, 0);
    tail[2].rotation.set(.2 + Math.sin(p - .6) * .12 * go, Math.sin(T * 1.6 - 1.4) * .24, 0);
    for (const [i, E] of H.ears.entries()) E.rotation.x = -.12 - w.mouth * .5 - .1 * Math.max(0, Math.sin(T * .9 + i * 2.1) - .9) * 6;
  };
  w.step(0, 0, 0);
  w.dispose = () => { takeAway(root); for (const m of S.all) m.dispose(); };
  return w;
}

// ---- on two legs, standing where the wizard stood
function makeBeast(coat, team, cloth) {
  const S = wolfSkin(coat, team), root = new THREE.Group(), body = joint(root, 0, 1.02, 0);
  part(furGeo('Wa', 31, [
    { c: [0, -.02, 0], r: [.19, .17, .17], n: 150, len: .12, tone: .85, flow: [0, -1, -.2] },
    { c: [0, .18, .02], r: [.18, .24, .155], n: 170, len: .1, tone: .95, flow: [0, -1, -.1] }
  ]), S.fur, body);
  // what is left of the robe
  part(lkGeo('wfRg', () => { const g = lathe([[.2, .1], [.225, .02], [.25, -.12], [.29, -.36]], 30, .3, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -.3) p.setY(i, p.getY(i) + .2 * Math.abs(Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 6.5))); g.computeVertexNormals(); return g; }), charMat(new THREE.MeshStandardMaterial({ color: cloth || '#5a3a4a', roughness: .9, side: THREE.DoubleSide }), S.U), body);
  part(lkGeo('wfBt', () => new THREE.TorusGeometry(.2, .028, 7, 26).rotateX(Math.PI / 2).translate(0, .09, 0)), S.dark, body);
  const chest = joint(body, 0, .32, .02);
  part(furGeo('Ch', 32, [
    { c: [0, .2, .03], r: [.33, .3, .24], n: 380, len: .14, tone: .85, flow: [0, -1, -.15] },
    { c: [.29, .33, 0], r: [.17, .17, .17], n: 150, len: .15, tone: .7, flow: [.4, -1, -.2] },
    { c: [-.29, .33, 0], r: [.17, .17, .17], n: 150, len: .15, tone: .7, flow: [-.4, -1, -.2] },
    { c: [0, .3, -.16], r: [.24, .26, .13], n: 220, len: .22, tone: .5, flow: [0, -.8, -1] },
    { c: [0, .17, .2], r: [.17, .2, .09], n: 120, len: .13, tone: 1.15, flow: [0, -1, .1] }
  ]), S.fur, chest);
  const neck = joint(chest, 0, .42, .1);
  part(furGeo('Mn', 33, [{ c: [0, .07, .05], r: [.18, .2, .21], n: 360, len: .22, tone: .7, flow: [0, -.8, -1] }]), S.fur, neck);
  const H = wolfHead(S, joint(neck, 0, .19, .17), 1.1), tail = wolfTail(S, joint(body, 0, .02, -.15), .95);
  const arms = [-1, 1].map(s => {
    const A = joint(chest, s * .37, .34, .02), E = joint(A, 0, -.42, 0), P0 = joint(E, 0, -.43, 0);
    part(furGeo('A1', 34, [{ c: [0, -.19, 0], r: [.105, .26, .11], n: 150, len: .11, tone: .85, flow: [0, -1, -.3] }]), S.fur, A);
    part(furGeo('A2', 35, [{ c: [0, -.19, 0], r: [.1, .26, .105], n: 200, len: .15, tone: .8, flow: [0, -1, -.7] }]), S.fur, E);
    part(lkGeo('wfHn', () => fuse([new THREE.SphereGeometry(1, 14, 10).scale(.085, .09, .05).translate(0, -.03, 0), ...[-.06, -.02, .02, .06].map(x => new THREE.CapsuleGeometry(.02, .07, 4, 8).rotateX(-.35).translate(x, -.13, .02)), new THREE.CapsuleGeometry(.02, .06, 4, 8).rotateZ(.7).translate(.085, -.05, .03)])), S.dark, P0);
    part(lkGeo('wfHc', () => clawRow(4, .042, .17, .015, 0, 0).rotateX(1.25).translate(0, -.16, .03)), S.bone, P0);
    return { A, E, P: P0 };
  });
  const legs = [-1, 1].map(s => {
    const A = joint(body, s * .15, -.04, 0), E = joint(A, 0, -.42, .14), F = joint(E, 0, -.29, -.23), P0 = joint(F, 0, -.22, .06);
    part(furGeo('L1', 36, [{ c: [0, -.2, .05], r: [.145, .29, .17], n: 190, len: .13, tone: .85, flow: [0, -1, -.3], turn: -.3 }]), S.fur, A);
    part(furGeo('L2', 37, [{ c: [0, -.14, -.1], r: [.08, .22, .085], n: 110, len: .11, tone: .85, flow: [0, -1, -.6], turn: .65 }]), S.fur, E);
    part(furGeo('L3', 38, [{ c: [0, -.1, .02], r: [.055, .15, .06], n: 50, len: .06, tone: .9, flow: [0, -1, -.3], turn: -.2 }]), S.fur, F);
    const pw = part(pawGeo(), S.fur, P0), pc = part(pawClaws(), S.dark, P0);
    pw.scale.setScalar(1.35);
    pc.scale.setScalar(1.35);
    return { A, E, F, P: P0 };
  });
  const w = { root, body, chest, neck, ...H, tail, arms, legs, U: S.U, S, ph: 0, mouth: 0 };
  const to = (o, k, x, v) => { o[k] = lerp(o[k], x, v); };
  // A: what the wizard underneath is doing (see act), v: speed, fwd and strafe from -1 to 1
  w.step = (dt, A, sp, fwd, side, pitch, g, duck) => {
    w.ph += dt * (3 + sp * 1.05) * (fwd < -.1 ? -1 : 1);
    const m = Math.min(1, sp / 6), p = w.ph, a = Math.sin(p), fast = clamp((sp - 8.5) / 4, 0, 1), air = g ? 0 : 1;
    w.air = damp(w.air || 0, air, 12, dt);
    const lean = .28 + m * fwd * .3 + fast * .35 + duck * .5;
    body.position.y = 1.02 - .06 - duck * .34 + Math.abs(Math.cos(p)) * .07 * m + Math.sin(T * 2.3) * .012;
    body.rotation.x = damp(body.rotation.x, m * fwd * .22 + fast * .25, 9, dt);
    body.rotation.z = -side * .12 * m;
    legs.forEach((L, i) => {
      const q = i ? a : -a, up = Math.max(0, Math.cos(p + (i ? 0 : Math.PI)));
      L.A.rotation.x = -.18 - duck * .7 - q * .78 * m + w.air * (i ? -.5 : .35);
      L.A.rotation.z = (i ? 1 : -1) * (.09 + side * q * .2);
      L.E.rotation.x = .12 + duck * .9 + up * .85 * m + w.air * .5;
      L.F.rotation.x = -duck * .45 - up * .5 * m - w.air * .3;
      L.P.rotation.x = -L.A.rotation.x - L.E.rotation.x - L.F.rotation.x - body.rotation.x + w.air * .6;
    });
    chest.rotation.set(lean, a * .12 * m, 0);
    neck.rotation.set(-lean * .75 - pitch * .5, -a * .1 * m, 0);
    H.head.rotation.set(-lean * .15 - pitch * .35 + .05, 0, Math.sin(T * 1.1) * .03);
    arms.forEach((R, i) => {
      const q = i ? -a : a;
      R.A.rotation.set(-.25 + q * .7 * m - w.air * .5, 0, (i ? 1 : -1) * (.28 + w.air * .4));
      R.E.rotation.set(-.75 - m * .3, 0, 0);
      R.P.rotation.set(-.15, 0, 0);
    });
    let mouth = .08 + .05 * Math.sin(T * 5);
    // ---- the blows
    const c = act(A), k = c.k;
    if (c.n === 'claw' || c.n === 'rake') {
      const s = THREE.MathUtils.smoothstep(k, .05, .5), v = Math.min(1, k * 14) * (1 - THREE.MathUtils.smoothstep(k, .65, 1)), both = c.i === 2;
      for (const i of both ? [0, 1] : [c.i]) {
        const o = i ? 1 : -1, R = arms[i];
        to(R.A.rotation, 'x', lerp(-2.7, -.7, s) - pitch * .6, v);
        to(R.A.rotation, 'z', o * lerp(1.15, -.75, s), v);
        to(R.E.rotation, 'x', lerp(-1.1, -.25, s), v);
        to(R.P.rotation, 'x', lerp(.5, -.5, s), v);
      }
      to(chest.rotation, 'y', both ? 0 : (c.i ? 1 : -1) * lerp(.65, -.75, s), v);
      to(chest.rotation, 'x', lean + lerp(-.3, .3, s), v);
      to(neck.rotation, 'y', -chest.rotation.y * .8, v);
      mouth = lerp(mouth, .7, v);
    } else if (c.n === 'bite') {
      const s = Math.sin(clamp(k * 1.7, 0, 1) * Math.PI), snap = k < .28 ? k / .28 : k < .38 ? 1 - (k - .28) * 10 : 0;
      chest.rotation.x += s * .5;
      neck.rotation.x += s * .35;
      H.head.position.z = s * .12;
      mouth = snap * 1.1;
      arms.forEach((R, i) => { to(R.A.rotation, 'x', -1.5, s); to(R.A.rotation, 'z', (i ? 1 : -1) * .1, s); to(R.E.rotation, 'x', -.9, s); });
    } else if (c.n === 'howl') {
      const v = Math.min(1, k * 6) * Math.min(1, (1 - k) * 4);
      chest.rotation.x = lerp(chest.rotation.x, -.35, v);
      neck.rotation.x = lerp(neck.rotation.x, -.75, v);
      H.head.rotation.x = lerp(H.head.rotation.x, -.45, v);
      arms.forEach((R, i) => { to(R.A.rotation, 'x', .35, v); to(R.A.rotation, 'z', (i ? 1 : -1) * .95, v); to(R.E.rotation, 'x', -.5, v); });
      mouth = lerp(mouth, .95, v);
    } else if (c.n === 'pounce') {
      const v = Math.min(1, k * 8) * Math.min(1, (1 - k) * 3);
      body.rotation.x = lerp(body.rotation.x, .75, v);
      arms.forEach((R, i) => { to(R.A.rotation, 'x', -2.5, v); to(R.A.rotation, 'z', (i ? 1 : -1) * .35, v); to(R.E.rotation, 'x', -.35, v); });
      legs.forEach(L => { to(L.A.rotation, 'x', .75, v); to(L.E.rotation, 'x', .1, v); });
      mouth = lerp(mouth, .8, v);
    } else if (c.n === 'shake') body.rotation.z += Math.sin(k * 60) * .22 * (1 - k);
    H.jaw.rotation.x = mouth;
    const wag = Math.sin(T * 2.4 + p * .5) * .25;
    tail[0].rotation.set(-.55 + m * .6 - body.rotation.x, wag, 0);
    tail[1].rotation.set(.2, wag * .8, 0);
    tail[2].rotation.set(.25, wag * .8, 0);
  };
  w.dispose = () => { takeAway(root); root.traverse(o => { if (o.isMesh && !S.all.includes(o.material) && o.material !== S.eye && !Object.values(LK).includes(o.material)) o.material.dispose(); }); for (const m of S.all) m.dispose(); };
  return w;
}

// a wizard with a wolf in them: claws, a ruff of fur, a tail, and ears if the hat allows
FITTINGS.wolf = (X, arms, chest, head, body) => {
  const [c, e, eye] = COATS[X.k.staff % COATS.length], fur = X.plain(c, { emissive: e, emissiveIntensity: .45, roughness: .85, vertexColors: true, side: THREE.DoubleSide }), claw = X.plain('#efe6d0', { roughness: .35 });
  X.mesh(furred([{ c: [0, .5, -.02], r: [.25, .085, .2], n: 230, len: .15, tone: .85, flow: [0, -1, 0], lie: .5 }], 41), fur, chest);
  for (const a of arms) {
    X.mesh(clawRow(4, .019, .13, .0085, 0, 0).rotateX(1.35).translate(0, -.09, .02), claw, a.H);
    X.mesh(furred([{ c: [0, -.33, 0], r: [.075, .055, .075], n: 70, len: .09, tone: .85, flow: [0, -1, 0], lie: .6 }], 42), fur, a.E);
  }
  const T1 = joint(body, 0, .98, -.2);
  T1.rotation.x = -.75;
  X.mesh(furred([{ c: [0, 0, -.16], r: [.055, .055, .2], n: 90, len: .11, flow: [0, 0, -1], tone: .8, lie: .7 }, { c: [0, .02, -.42], r: [.085, .085, .2], n: 130, len: .14, flow: [0, .1, -1], tone: .75, lie: .7 }, { c: [0, .05, -.66], r: [.06, .06, .14], n: 90, len: .14, flow: [0, .2, -1], tone: .6, lie: .75 }], 43), fur, T1);
  X.wolfTail = T1;
  if ([3, 4, 7].includes(X.k.hat)) for (const s of [-1, 1]) {
    const E = joint(head, s * .095, .27, -.01), g = new THREE.ConeGeometry(.052, .15, 5, 2).scale(1, 1, .5).translate(0, .065, 0).toNonIndexed();
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(.6), 3));
    E.rotation.set(-.15, s * .3, -s * .3);
    X.mesh(g, fur, E);
  }
};

// ============================================================ THE DRAGON IN THE SPEAR: a long burning serpent. lay() puts it along any path
const wyrmM = () => lkMat('wyB', () => new THREE.MeshStandardMaterial({ color: '#c43a1c', emissive: '#ff3a12', emissiveIntensity: .85, roughness: .35, metalness: .35, flatShading: true }));
const wyrmG = () => lkMat('wyG', () => gm('#ffb347', 2.2, { color: '#ffd98a', metalness: .6, roughness: .3 }));
const wyrmE = () => lkMat('wyE', () => gm('#fff3c4', 9));
const wyrmSeg = () => lkGeo('wyS', () => fuse([new THREE.SphereGeometry(1, 12, 9).scale(.5, .46, .52), new THREE.ConeGeometry(.42, .5, 7).rotateX(-1.35).translate(0, .12, .1), new THREE.ConeGeometry(.3, .4, 6).rotateX(-1.3).rotateZ(1.2).translate(-.34, 0, .05), new THREE.ConeGeometry(.3, .4, 6).rotateX(-1.3).rotateZ(-1.2).translate(.34, 0, .05)]));
const wyrmFin = () => lkGeo('wyF', () => new THREE.ConeGeometry(.16, .95, 4).scale(.4, 1, 1).rotateX(-.75).translate(0, .72, -.25));
function makeWyrm(n = 26) {
  const root = new THREE.Group(), B = new THREE.InstancedMesh(wyrmSeg(), wyrmM(), n), F = new THREE.InstancedMesh(wyrmFin(), wyrmG(), n), head = new THREE.Group(), jaw = joint(head, 0, -.18, .15), wings = [];
  B.frustumCulled = F.frustumCulled = false;
  B.castShadow = true;
  // the head looks along +z
  part(lkGeo('wyH', () => fuse([
    new THREE.SphereGeometry(1, 14, 10).scale(.5, .42, .6),
    new RoundedBoxGeometry(.52, .3, .95, 2, .1).translate(0, -.02, .72),
    new RoundedBoxGeometry(.42, .16, .36, 2, .06).translate(0, .12, 1.08),
    ...[-1, 1].map(s => new THREE.ConeGeometry(.2, .75, 5).rotateX(-1.9).rotateY(-s * .5).translate(s * .5, -.05, -.35)),
    ...[-1, 1].map(s => new RoundedBoxGeometry(.2, .12, .5, 1, .04).rotateY(-s * .15).translate(s * .27, .28, .32))
  ])), wyrmM(), head);
  part(lkGeo('wyO', () => fuse([-1, 1].flatMap(s => [curveTube([[s * .24, .3, -.1], [s * .42, .58, -.55], [s * .46, .72, -1.15], [s * .36, .98, -1.6]], .12, .015, 20, 7), curveTube([[s * .4, .1, -.2], [s * .7, .2, -.6], [s * .85, .22, -1.05]], .08, .012, 14, 6), curveTube([[s * .22, .02, 1.15], [s * .6, .1, 1.1], [s * .95, .35, .7], [s * 1.2, .3, .1]], .035, .008, 20, 5)]).concat([-1, 1].flatMap(s => [.62, .82, 1.02, 1.16].map((z, i) => new THREE.ConeGeometry(.045, i === 3 ? .26 : .17, 5).rotateX(Math.PI).translate(s * .2, -.24, z)))))), wyrmG(), head);
  for (const s of [-1, 1]) { const e = part(G.sphL, wyrmE(), head, s * .36, .16, .44); e.scale.set(.1, .06, .12); e.rotation.z = s * .5; e.castShadow = false; }
  part(lkGeo('wyJ', () => fuse([new RoundedBoxGeometry(.44, .14, .95, 2, .05).translate(0, -.04, .52), new THREE.ConeGeometry(.1, .4, 5).rotateX(2.6).translate(0, -.2, .75)])), wyrmM(), jaw);
  part(lkGeo('wyK', () => fuse([-1, 1].flatMap(s => [.45, .65, .85].map(z => new THREE.ConeGeometry(.04, .15, 5).translate(s * .17, .08, z))))), wyrmG(), jaw);
  // wings: three fingers and the skin between them
  for (const s of [-1, 1]) {
    const W1 = joint(root), skin = lkGeo('wyW' + s, () => { const g = new THREE.BufferGeometry(), P0 = [0, 0, 0], tips = [[2.6, .5, 1.1], [3.3, .3, -.2], [2.7, 0, -1.5], [1.3, -.2, -2]], mid = [[2.2, .2, .2], [2.1, .05, -.8], [1.5, -.1, -1.3]], v = []; for (let i = 0; i < 3; i++) for (const q of [P0, tips[i], mid[i], P0, mid[i], tips[i + 1]]) v.push(q[0] * s, q[1], q[2]); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); g.computeVertexNormals(); return g; });
    part(skin, lkMat('wyM', () => new THREE.MeshStandardMaterial({ color: '#7a1608', emissive: '#ff4a14', emissiveIntensity: .9, side: THREE.DoubleSide, transparent: true, opacity: .88, roughness: .6 })), W1);
    part(lkGeo('wyR' + s, () => fuse([[2.6, .5, 1.1], [3.3, .3, -.2], [2.7, 0, -1.5], [1.3, -.2, -2]].map(q => curveTube([[0, 0, 0], [q[0] * s * .5, q[1] * .5 + .22, q[2] * .5], [q[0] * s, q[1], q[2]]], .075, .015, 12, 5)))), wyrmG(), W1);
    wings.push(W1);
  }
  root.add(B, F, head);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), P1 = v3(), P2 = v3(), s = v3(), d = v3();
  return { root, head, jaw, wings,
    // at(u): where the body is u metres behind the nose. size: how thick it is, mouth: 0 shut to 1 wide open
    lay(at, size = 1, mouth = .5, flap = T * 9) {
      const face = (a, b) => { m.lookAt(a, b, UPV0); return q.setFromRotationMatrix(m); };
      at(.0, P1); at(.6 * size, P2);
      head.position.copy(P1);
      head.quaternion.copy(face(P1, P2));
      head.scale.setScalar(size * 1.05);
      jaw.rotation.x = .1 + mouth * .7;
      for (let i = 0; i < n; i++) {
        const u = (.55 + i * .52) * size, k = i / (n - 1), w = size * (i < 5 ? .72 + i * .09 : 1.1 * Math.pow(1 - (k - .15) / .86, .75)) + .02;
        at(u, P1); at(u + .3 * size, P2);
        face(P1, P2);
        B.setMatrixAt(i, m.compose(P1, q, s.set(w, w, size * .95)));
        F.setMatrixAt(i, m.compose(P1, q, s.set(w, w * (i % 2 ? .75 : 1), w)));
        if (i === 5) for (const [j, W1] of wings.entries()) { W1.position.copy(P1); W1.quaternion.copy(q); W1.rotateZ((j ? 1 : -1) * (.25 + Math.sin(flap) * .55)); W1.scale.setScalar(size); }
      }
      B.instanceMatrix.needsUpdate = F.instanceMatrix.needsUpdate = true;
    },
    dispose() { takeAway(root); B.dispose(); F.dispose(); } };
}

// ============================================================ BIG FISTS. They point along +z
const bigFistGeo = () => lkGeo('rfistB', () => {
  const L = [new RoundedBoxGeometry(1.5, 1.25, 1.1, 3, .22).translate(0, 0, -.35), lathe([[.55, 0], [.66, .3], [.62, .9], [.8, 1.25], [.74, 1.3]], 14).rotateX(-Math.PI / 2).translate(0, 0, -.8)];
  for (let i = 0; i < 4; i++) L.push(new RoundedBoxGeometry(.35, .62, .62, 3, .11).translate((i - 1.5) * .37, .3 - (i % 3 ? 0 : .03), .42), new RoundedBoxGeometry(.34, .5, .46, 3, .1).translate((i - 1.5) * .37, -.24, .36));
  L.push(new RoundedBoxGeometry(.98, .34, .4, 3, .12).rotateZ(.22).translate(.22, -.32, .66));
  return fuse(L);
});
const bigFistRunes = () => lkGeo('rfistR', () => {
  const L = [], y = .645, bar = (w, d, x, z, a) => L.push(new THREE.BoxGeometry(w, .04, d).rotateY(a).translate(x, y, z));
  bar(.07, .75, 0, -.35, 0); bar(.07, .42, .2, -.22, .75); bar(.07, .42, -.18, -.48, .75); bar(.6, .07, 0, -.78, 0);
  for (let i = 0; i < 4; i++) L.push(new THREE.BoxGeometry(.05, .3, .03).translate((i - 1.5) * .37, .3, .745));
  return fuse(L);
});
const fistStone = () => lkMat('rfistS', () => pbr('rock', '#cdb089', { flatShading: true, emissive: '#5a2a06', emissiveIntensity: .5 }));
const FIGHTER_LOOKS = {};   // how their shots look. Joined to LOOK in 86_zz6a_fighters.js
FIGHTER_LOOKS.titanfist = () => {
  const o = new THREE.Mesh(bigFistGeo(), fistStone()), r = new THREE.Mesh(bigFistRunes(), lkMat('rfistG', () => gm(EL.fist.c, 5)));
  o.castShadow = true;
  const g = inGroup(null, o, r);
  g.userData.q.scale.setScalar(1.75);
  g.userData.q.rotation.z = Math.PI;
  return g;
};
// a fist made of light, for Ghost Hands and afterimages
const ghostFistM = () => lkMat('rfistH', () => { const m = shellMat(EL.fist.c, 1.4, { plain: 1 }); return m; });
const ghostFist = s => { const g = new THREE.Group(), a = new THREE.Mesh(bigFistGeo(), ghostFistM()), b = new THREE.Mesh(bigFistRunes(), lkMat('rfistG', () => gm(EL.fist.c, 5))); g.add(a, b); g.scale.setScalar(s); a.renderOrder = 14; return g; };

// ---- spears that fly
const flyingSpear = (k, hot) => {
  const body2 = lkGeo('dgnSp', () => fuse([new THREE.CylinderGeometry(.018, .018, 1.9, 8).rotateX(Math.PI / 2).translate(0, 0, -.55), new THREE.ConeGeometry(.02, .12, 6).rotateX(-Math.PI / 2).translate(0, 0, -1.55)]));
  const tip2 = lkGeo('dgnSt', () => fuse([new THREE.OctahedronGeometry(.09).scale(.75, .28, 2.8).translate(0, 0, .55), new THREE.TorusGeometry(.035, .014, 6, 14).translate(0, 0, .34), ...[-1, 1].map(s => curveTube([[s * .02, 0, .36], [s * .1, 0, .34], [s * .13, 0, .46]], .018, .004, 10, 6))]));
  const a = new THREE.Mesh(body2, lkMat('dgnM' + hot, () => gm(hot ? '#ff6a2a' : EL.drake.c, hot ? 2.2 : 1.1, { color: '#7a2a1a' }))), b = new THREE.Mesh(tip2, lkMat('dgnT', () => gm('#ffd98a', 4.5))), g = inGroup([0, 0, 10], a, b);
  g.userData.q.scale.setScalar(k);
  return g;
};
FIGHTER_LOOKS.javelin = () => flyingSpear(1, 0);
FIGHTER_LOOKS.greatspear = () => flyingSpear(1.45, 1);

// ============================================================ HOW A FIGHTER MOVES
// A.act says which blow is being struck: n its name, i which hand or which cut, t when it began, d how long it takes
function setAct(e, n, d, i = 0) { const A = e.model && e.model.A; if (A) A.act = { n, t: T, d, i }; }
const NOACT = { n: '', k: 1, i: 0 };
function act(A) {
  const a = A.act;
  if (!a) return NOACT;
  const k = (T - a.t) / a.d;
  return k >= 0 && k < 1 ? { n: a.n, k, i: a.i } : NOACT;
}
const smooth01 = (x, a, b) => THREE.MathUtils.smoothstep(x, a, b);
const inOut = (k, a, b) => Math.min(1, k / a) * (1 - smooth01(k, b, 1));   // fades a pose in quickly and out slowly
const punchOut = k => k < .12 ? -k * 1.6 : k < .34 ? lerp(-.19, 1, easeOut((k - .12) / .22)) : 1 - smooth01(k, .45, 1);

// puts both hands where they belong. Points are measured from the feet: x is left (+) or right (-), y up, z forward.
// spear: the direction the spear points, or null
const _fi = new THREE.Matrix4(), _fq = new THREE.Quaternion(), _fr = v3(), _fl = v3(), _fd = v3();
function placeHands(M, r, l, spear, kr = 1, kl = 1) {
  M.body.updateMatrix();
  M.chest.updateMatrix();
  _fi.multiplyMatrices(M.body.matrix, M.chest.matrix).invert();
  armsPlain(M.arms);
  if (r) bowReach(M.arms[0], -1, _fi, _fr.set(...r), kr);
  if (l) bowReach(M.arms[1], 1, _fi, _fl.set(...l), kl);
  if (!spear) return;
  _fq.copy(M.body.quaternion).multiply(M.chest.quaternion).multiply(M.arms[0].A.quaternion).multiply(M.arms[0].E.quaternion).invert();
  M.staff.quaternion.copy(_fq).multiply(_uq.setFromUnitVectors(UPV0, _fd.set(...spear).normalize()));
  M.staff.position.set(0, -.05, .01);
}
const along3 = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];
const blend3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// where the spear is in a Spear Flurry: which way this stab goes, how far out it is, and how much of the pose is on
function flurryAt(A, c) {
  const s = (T - A.act.t) / FLURRY_BEAT, v = s < .4 ? easeOut(s / .4) : Math.max(0, 1 - (s - .4) / .6);
  return [FAN[c.i], v, Math.min(1, (T - A.flurT0) / .1) * (1 - smooth01(c.k, .55, 1))];
}

// M: the parts of the body. p: aim up or down, w and m: the walk
const STANCE = {
  fist(M, p, w, m) {
    const { A, chest, head, body, legs, fit } = M, c = act(A), k = c.k, y = body.position.y, aim = [0, Math.sin(p), Math.cos(p)];
    // at rest: guard up, bouncing a little
    const bob = Math.sin(T * 5.2) * .012 * (1 - m), run = Math.min(1, m);
    let R = [-.19, 1.27 + y + bob - run * .08, .27 + w * .1 * run], L = [.16, 1.33 + y + bob - run * .08, .36 - w * .1 * run], cy = -.28, cx = .1, up = 0, lift = 0;
    if (c.n === 'jab') {
      const v = punchOut(k), hook = c.i === 2, s = c.i === 1 || hook ? -1 : 1, from = [s * .2, 1.38 + y, .1], out = along3(from, aim, .62);
      out[0] = hook ? lerp(-.62, .3, clamp(v, 0, 1)) : s * .05;
      const hand = blend3(s > 0 ? L : R, out, clamp(v, -.3, 1));
      if (s > 0) L = hand; else R = hand;
      cy = lerp(-.28, s > 0 ? -.75 : .75, clamp(v, -.2, 1));
      cx += Math.max(0, v) * .12;
    } else if (c.n === 'hammer' || c.n === 'spike') {
      const s = smooth01(k, .16, .42), v = inOut(k, .12, .6), hi = [0, 2.02 + y, -.05], lo = [0, .85 + y, .62], q = blend3(hi, lo, s);
      R = blend3(R, [q[0] - .06, q[1], q[2]], v); L = blend3(L, [q[0] + .06, q[1], q[2]], v);
      cy = 0; cx = lerp(cx, lerp(-.4, .6, s), v); up = -.12 * s * v;
    } else if (c.n === 'upper') {
      const s = easeOut(clamp((k - .1) / .3, 0, 1)), v = inOut(k, .1, .7);
      R = blend3(R, blend3([-.24, .72 + y, .2], [-.05, 2.12 + y, .36], s), v); cy = lerp(cy, lerp(-.7, .55, s), v); cx = lerp(cx, lerp(.45, -.3, s), v); lift = s * v;
    } else if (c.n === 'gut') {
      const v = punchOut(k); R = blend3(R, [-.02, 1.02 + y, .68], clamp(v, -.3, 1)); cy = lerp(cy, .8, Math.max(0, v)); cx += Math.max(0, v) * .35; up = -.1 * Math.max(0, v);
    } else if (c.n === 'storm') {
      const q = T * 34, a = Math.max(0, Math.sin(q)), b = Math.max(0, -Math.sin(q)), j = i => Math.sin(q * .37 + i) * .16;
      R = blend3(R, along3([-.1 + j(1), 1.38 + y + j(3) * .6, .1], aim, .62), a); L = blend3(L, along3([.1 + j(2), 1.38 + y + j(5) * .6, .1], aim, .62), b); cy = (a - b) * .5; cx = .22;
    } else if (c.n === 'guard') {
      const v = inOut(k, .06, .9); R = blend3(R, [.09, 1.42 + y, .34], v); L = blend3(L, [-.09, 1.4 + y, .3], v); cy = lerp(cy, 0, v); cx = lerp(cx, .22, v); up = -.06 * v;
    } else if (c.n === 'pound') {
      const s = smooth01(k, .14, .34), v = inOut(k, .1, .65); R = blend3(R, blend3([-.12, 2.05 + y, -.05], [-.05, .28, .42], s), v); L = blend3(L, [.42, 1.2 + y, -.1], v); cx = lerp(cx, lerp(-.35, 1.05, s), v); cy = lerp(cy, lerp(-.4, .3, s), v); up = -.36 * s * v; lift = -s * v;
    } else if (c.n === 'dash') {
      const v = inOut(k, .1, .75); R = blend3(R, [-.1, 1.36 + y, .72], v); cy = lerp(cy, .85, v); cx = lerp(cx, .4, v);
    } else if (c.n === 'knee') {
      const v = inOut(k, .12, .75); R = blend3(R, [-.35, 1.2 + y, -.1], v); L = blend3(L, [.12, 1.5 + y, .5], v); cx = lerp(cx, -.12, v); lift = 2 * v;
    } else if (c.n === 'titan') {
      const v = punchOut(k); R = blend3(R, [-.04, 1.4 + y + aim[1] * .5, .74], clamp(v * 1.05, -1, 1)); if (v < 0) R[2] += v * 1.6; cy = lerp(cy, .85, v); cx += Math.max(0, v) * .2;
    } else if (c.n === 'breathe') {
      const v = Math.sin(k * Math.PI); R = blend3(R, [-.38, 1.25 + y, .18], v); L = blend3(L, [.38, 1.25 + y, .18], v); cx = lerp(cx, -.3, v); cy = lerp(cy, 0, v);
    }
    body.position.y += up;
    chest.rotation.y = cy;
    chest.rotation.x += cx - .1 * run;
    head.rotation.y = -cy * .85;
    if (lift < 0) legsBend(legs, fit, -lift * .9);
    else if (lift > 1) { legs[1].rotation.x = -1.75 * (lift - 1); if (fit) legs[1].userData.K.rotation.x = 2.1 * (lift - 1); legs[0].rotation.x = .35; }
    placeHands(M, R, L, null);
  },
  drake(M, p, w, m) {
    const { A, chest, head, body, legs, fit } = M, c = act(A), k = c.k, y = body.position.y, aim = [0, Math.sin(p), Math.cos(p)], run = Math.min(1, m);
    // at rest: upright beside the right shoulder, tip leaning forward. At a run it comes down level
    let R = [-.33, 1.02 + y - w * .03 * run, .24 + w * .06 * run], D = [lerp(.1, .16, run), lerp(1, .42, run), lerp(.3, 1, run)], L = null, kl = 0, cy = null, cx = 0, up = 0, crouch = 0;
    const two = q => { const n = Math.hypot(...D) || 1; L = along3(R, [D[0] / n, D[1] / n, D[2] / n], .42); kl = q; };
    if (c.n === 'flurry') {
      const [q, v, e] = flurryAt(A, c), aj = [aim[0] + q[0], aim[1] + q[1], aim[2]], b = along3([-.2, 1.24 + y, .06], aj, .06 + v * .46);
      R = blend3(R, b, e); D = blend3(D, aj, e); cy = lerp(0, lerp(-.5, .05, v), e); cx = .16 * e; two(e); crouch = .22 * e;
    } else if (c.n === 'sweep') {
      const s = smooth01(k, .1, .52), e = inOut(k, .08, .72), a = lerp(-1.7, 1.6, s) * (c.i ? -1 : 1);
      D = blend3(D, [Math.sin(a) * 1, Math.sin(p) + .05, Math.cos(a)], e); R = blend3(R, [-.06 + Math.sin(a) * .16, 1.16 + y, .3 + Math.cos(a) * .12], e); cy = a * .5 * e; two(e * (Math.abs(a) < 1.2 ? 1 : .5));
    } else if (c.n === 'spin') {
      const e = inOut(k, .05, .94), a = T * 26; R = blend3(R, [-.05, 1.24 + y, .58], e); D = blend3(D, [Math.cos(a), Math.sin(a), .1], e < .6 ? e : 1); L = [.1, 1.22 + y, .5]; kl = e; cy = 0; cx = .06;
      M.staff.userData.spun = 1;
    } else if (c.n === 'dive') {
      const e = inOut(k, .08, .85); R = blend3(R, [-.1, 1.62 + y, .38], e); D = blend3(D, [.06, -1, .32], e); L = [.12, 1.9 + y, .3]; kl = e; cx = .55 * e; cy = 0; crouch = -.4 * e;
    } else if (c.n === 'throw') {
      const s = smooth01(k, .18, .36), e = inOut(k, .1, .6); R = blend3(R, blend3([-.42, 1.66 + y, -.28], [-.08, 1.42 + y, .66], s), e); D = blend3(D, aim, e); cy = lerp(-.8, .6, s) * e; L = [.24, 1.46 + y, .5]; kl = e * (1 - s);
    } else if (c.n === 'vault') {
      const e = inOut(k, .08, .5); R = blend3(R, [-.06, 1.3 + y, .5], e); D = blend3(D, [0, -1, .25], e); L = [.08, 1.55 + y, .42]; kl = e; cy = 0; crouch = -.9 * e;
    } else if (c.n === 'plant') {
      const s = smooth01(k, .2, .36), e = inOut(k, .1, .75); R = blend3(R, [-.2, lerp(1.75, 1.1, s) + y, .44], e); D = blend3(D, [0, 1, .08], e); two(e); cx = lerp(-.12, .22, s) * e; crouch = .6 * s * e;
    } else if (c.n === 'level') {
      const e = inOut(k, .08, .85); R = blend3(R, [-.2, 1.1 + y, .34], e); D = blend3(D, aim, e); two(e); cy = -.35 * e; cx = .4 * e; crouch = .2 * e;
    } else if (c.n === 'drink') {
      const e = Math.sin(k * Math.PI); L = [.03, 1.62 + y, .22]; kl = e; cx = -.2 * e; head.rotation.x -= .35 * e;
    } else if (c.n === 'aloft') {
      const e = inOut(k, .06, .96); R = blend3(R, [-.12, 1.95 + y, .2], e); D = blend3(D, [0, 1, .1], e); two(e * .6); crouch = -.6 * e;
    }
    if (cy !== null) { chest.rotation.y = cy; head.rotation.y = -cy * .85; }
    chest.rotation.x += cx;
    body.position.y += up - Math.max(0, crouch) * .22;
    if (crouch > 0) legsBend(legs, fit, crouch);
    if (crouch < 0) { legs[0].rotation.x = lerp(legs[0].rotation.x, .7, -crouch); legs[1].rotation.x = lerp(legs[1].rotation.x, -.5, -crouch); }
    placeHands(M, R, L, D, 1, kl);
    if (c.n !== 'spin') M.staff.userData.spun = 0;
    // while it is in the air there is nothing to hold
    M.staff.scale.setScalar(c.n === 'throw' && k > .32 && k < .72 ? .001 : 1);
  },
  wolf(M, p, w, m) {
    const { A, chest, head, body, legs, fit } = M, c = act(A), k = c.k, y = body.position.y, run = Math.min(1, m);
    // hands low and open, a little hunched
    let R = [-.36, .98 + y, .26 + w * .16 * run], L = [.36, .98 + y, .26 - w * .16 * run], cy = 0, cx = .2, crouch = 0;
    if (c.n === 'claw' || c.n === 'rake') {
      const s = smooth01(k, .06, .5), v = inOut(k, .08, .65), arc = o => [o * lerp(.62, -.34, s), 1.36 + y + p * .4 + lerp(.42, -.3, s), .3 + Math.sin(s * Math.PI) * .42];
      if (c.i !== 0) L = blend3(L, arc(1), v);
      if (c.i !== 1) R = blend3(R, arc(-1), v);
      cy = (c.i === 2 ? 0 : c.i ? 1 : -1) * lerp(.55, -.65, s) * v; cx = lerp(cx, lerp(-.05, .4, s), v);
    } else if (c.n === 'bite') { const v = Math.sin(clamp(k * 1.7, 0, 1) * Math.PI); cx += v * .55; R = blend3(R, [-.24, 1.3 + y, .5], v); L = blend3(L, [.24, 1.3 + y, .5], v); head.rotation.x -= v * .3; }
    else if (c.n === 'howl') { const v = Math.min(1, k * 6) * Math.min(1, (1 - k) * 4); cx = lerp(cx, -.35, v); head.rotation.x = lerp(head.rotation.x, -.75, v); R = blend3(R, [-.58, 1.0 + y, .05], v); L = blend3(L, [.58, 1.0 + y, .05], v); }
    else if (c.n === 'pounce') { const v = inOut(k, .12, .7); R = blend3(R, [-.2, 1.6 + y, .62], v); L = blend3(L, [.2, 1.6 + y, .62], v); cx = lerp(cx, .6, v); }
    else if (c.n === 'shake') { body.rotation.z += Math.sin(k * 60) * .16 * (1 - k); crouch = .3; }
    else if (c.n === 'lick') { const v = Math.sin(k * Math.PI); L = blend3(L, [.05, 1.56 + y, .28], v); head.rotation.z = Math.sin(k * 22) * .15 * v; }
    else if (c.n === 'change') { const v = Math.min(1, k * 4), j = Math.sin(T * 50) * .03; R = [-.2 + j, 1.35 + y, .3]; L = [.2 - j, 1.35 + y, .3]; cx = lerp(cx, .75, v); crouch = .7 * v; }
    chest.rotation.y = cy;
    head.rotation.y = -cy * .85;
    chest.rotation.x += cx;
    head.rotation.x -= .18;
    body.position.y -= crouch * .22;
    if (crouch > 0) legsBend(legs, fit, crouch);
    placeHands(M, R, L, null);
    if (M.tail) M.tail.rotation.set(-.75 + run * .35, Math.sin(T * 2.1) * .3, 0);
  }
};
function legsBend(legs, fit, k) { legs.forEach((g, i) => { g.rotation.x += (i ? -.9 : -.35) * k; if (fit) g.userData.K.rotation.x += (i ? 1.1 : 1.2) * k; }); }

// ============================================================ FIRST PERSON. x is to the left, y up, z away. wide: how much room the screen has
const _vd = v3();
function holdSpear(m, d) { _qa.copy(m.arms[0].A.quaternion).multiply(m.arms[0].E.quaternion).invert(); _qb.setFromUnitVectors(UPV, _vd.set(...d).normalize()); m.staff.quaternion.copy(_qa).multiply(_qb); m.staff.position.set(0, -.05, .01); }
const FP_STANCE = {
  fist(m, A, wide, bx, by) {
    const c = act(A), k = c.k;
    let R = [-.3 * wide + bx, -.31 + by, .56], L = [.27 * wide + bx, -.27 + by, .64], sr = 0, sl = 0;
    const out = (from, v, x, y) => { const q = blend3(from, [x * wide, y, 1.02], clamp(v, -.35, 1)); return q; };
    if (c.n === 'jab') { const v = punchOut(k); if (c.i === 0) { L = out(L, v, .05, -.1); sl = v; } else if (c.i === 1) { R = out(R, v, -.05, -.1); sr = v; } else { R = blend3(R, [lerp(-.62, .14, clamp(v, 0, 1)) * wide, -.08, .88], Math.min(1, k * 8) * (1 - smooth01(k, .5, 1))); sr = v; } }
    else if (c.n === 'hammer' || c.n === 'spike' || c.n === 'pound') { const s = smooth01(k, .16, .42), v = inOut(k, .12, .65), q = blend3([0, .16, .62], [0, -.42, .92], s); R = blend3(R, [-.1, q[1], q[2]], v); L = blend3(L, [.1, q[1], q[2]], v); sr = sl = s * v * .8; }
    else if (c.n === 'upper') { const s = easeOut(clamp((k - .08) / .3, 0, 1)), v = inOut(k, .08, .7); R = blend3(R, blend3([-.24, -.56, .6], [-.02, .22, .78], s), v); sr = s * v; }
    else if (c.n === 'gut' || c.n === 'titan' || c.n === 'dash') { const v = c.n === 'dash' ? inOut(k, .1, .75) : punchOut(k); R = out(R, v, -.03, c.n === 'gut' ? -.24 : -.09); sr = v; }
    else if (c.n === 'storm') { const q = T * 34, a = Math.max(0, Math.sin(q)), b = Math.max(0, -Math.sin(q)); R = out(R, a, -.12 + Math.sin(q * .37) * .12, -.08 + Math.sin(q * .6) * .08); L = out(L, b, .12 + Math.sin(q * .41) * .12, -.08 + Math.sin(q * .53) * .08); sr = a; sl = b; }
    else if (c.n === 'guard') { const v = inOut(k, .06, .9); R = blend3(R, [.06, -.13, .5], v); L = blend3(L, [-.06, -.16, .46], v); }
    else if (c.n === 'breathe') { const v = Math.sin(k * Math.PI); R[1] -= .2 * v; L[1] -= .2 * v; }
    const push = v => Math.max(0, v) * .34;
    fpReach(m.arms[0], -1, -.36 * wide, -.56, .02 + push(sr), ...R);
    fpReach(m.arms[1], 1, .36 * wide, -.56, .02 + push(sl), ...L);
  },
  drake(m, A, wide, bx, by) {
    const c = act(A), k = c.k;
    let R = [-.34 * wide + bx, -.4 + by, .56], D = [.16, .34, 1], L = null, kl = 0, push = 0;
    const rest = [.36 * wide + bx, -.62 + by, .5];
    if (c.n === 'flurry') { const [q, v, e] = flurryAt(A, c); R = blend3(R, [-.16 * wide + q[0] * .35, -.27 + q[1] * .3, .46 + v * .4], e); D = blend3(D, [.09 + q[0], .1 + q[1], 1], e); push = v * e * .28; kl = e; }
    else if (c.n === 'level') { const v = inOut(k, .08, .85), e = inOut(k, .08, .75); R = blend3(R, [-.16 * wide, -.27, .52 + v * .3], e); D = blend3(D, [.09, .1, 1], e); push = Math.max(0, v) * .25; kl = e; }
    else if (c.n === 'sweep') { const s = smooth01(k, .1, .52), e = inOut(k, .08, .72), a = lerp(-1.35, 1.35, s) * (c.i ? -1 : 1); R = blend3(R, [Math.sin(a) * .2, -.28, .6], e); D = blend3(D, [Math.sin(a), .06, Math.cos(a)], e); kl = e * .6; }
    else if (c.n === 'spin') { const e = inOut(k, .05, .94), a = T * 26; R = blend3(R, [-.02, -.2, .78], e); D = e < .6 ? D : [Math.cos(a), Math.sin(a), .12]; L = [.09, -.25, .7]; kl = e; push = .1; }
    else if (c.n === 'throw') { const s = smooth01(k, .18, .36), e = inOut(k, .1, .6); R = blend3(R, blend3([-.42 * wide, .02, .42], [-.08, -.12, .86], s), e); D = blend3(D, [.05, .05, 1], e); push = s * e * .2; }
    else if (c.n === 'dive' || c.n === 'vault') { const e = inOut(k, .08, .8); R = blend3(R, [-.08, -.1, .66], e); D = blend3(D, [.06, -1, .5], e); L = [.08, .02, .62]; kl = e; }
    else if (c.n === 'plant' || c.n === 'aloft') { const e = inOut(k, .1, .8), s = smooth01(k, .2, .36); R = blend3(R, [-.14, c.n === 'aloft' ? .05 : lerp(.08, -.28, s), .7], e); D = blend3(D, [0, 1, .15], e); }
    else if (c.n === 'drink') { const e = Math.sin(k * Math.PI); L = [.03, -.14, .4]; kl = e; }
    if (!L && kl) { const n = Math.hypot(...D); L = along3(R, [D[0] / n, D[1] / n, D[2] / n], .34); }
    fpReach(m.arms[0], -1, -.38 * wide, -.6, .06 + push, ...R);
    fpReach(m.arms[1], 1, .38 * wide, -.62, .06 + push, ...(kl ? blend3(rest, L, kl) : rest));
    holdSpear(m, D);
    m.staff.scale.setScalar(c.n === 'throw' && k > .32 && k < .72 ? .001 : 1);
  },
  wolf(m, A, wide, bx, by) {
    const c = act(A), k = c.k;
    let R = [-.33 * wide + bx, -.36 + by, .56], L = [.33 * wide + bx, -.36 + by, .56], push = 0;
    if (c.n === 'claw' || c.n === 'rake') { const s = smooth01(k, .06, .5), v = inOut(k, .08, .65), arc = o => [o * lerp(.5, -.3, s) * wide, lerp(.16, -.34, s), .7 + Math.sin(s * Math.PI) * .2]; if (c.i !== 0) L = blend3(L, arc(1), v); if (c.i !== 1) R = blend3(R, arc(-1), v); push = .15 * v; }
    else if (c.n === 'bite' || c.n === 'pounce') { const v = Math.sin(clamp(k * 1.5, 0, 1) * Math.PI); R = blend3(R, [-.18, -.14, .85], v); L = blend3(L, [.18, -.14, .85], v); push = .15 * v; }
    else if (c.n === 'lick') { const v = Math.sin(k * Math.PI); L = blend3(L, [.04, -.16, .4], v); }
    else if (c.n === 'howl' || c.n === 'shake') { const v = Math.sin(k * Math.PI); R[0] -= .12 * v; L[0] += .12 * v; }
    fpReach(m.arms[0], -1, -.38 * wide, -.58, .04 + push, ...R);
    fpReach(m.arms[1], 1, .38 * wide, -.58, .04 + push, ...L);
  }
};
