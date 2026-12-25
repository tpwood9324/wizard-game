// ============================================================ THE MAW'S BODY: a beaked helm, a heavy cloak, and a mouth from the breastbone to the belt
// He always looks like this, whatever outfit is on in the wardrobe. The skin tone, second colour (his cloak) and regalia are still the player's own
const MAW_METALS = ['#b98a48', '#4a4850', '#5f9b86', '#ecbc50', '#c3c8cf', '#a8503a'];
DRESSED.glut = k => Object.assign(k, { fit: 2, hat: 7, face: 4, back: 4, sh: 0, pat: 0, dye: 0, dress: mawBody });

const MOUTH = { y: .055, h: .2, w: .062 };   // the middle of the mouth, half its height and half its width, in chest heights
const mouthWide = y => { const q = (y - MOUTH.y) / MOUTH.h; return Math.abs(q) >= 1 ? 0 : MOUTH.w * Math.pow(1 - q * q, .62); };
// the stomach is hollowed out behind the lips
const gutted = shape => (x, y, z) => {
  const b = shape(x, y, z);
  if (z <= 0) return b;
  const k = clamp((mouthWide(y) - Math.abs(x)) / .018, 0, 1);
  return b * (1 - k) - .075 * k;
};
// brighter than bare metal, so that thin scrollwork still reads against the dark cloth
const mawMetal = (X, col, o = {}) => X.plain(col, Object.assign({ metalness: .62, roughness: .36, envMapIntensity: 1.5, emissive: col, emissiveIntensity: .13, side: THREE.DoubleSide }, o));
// heavier than muscle(): deep-cut stomach, ribs and a hollow under the chest
const brawn = (x, y, z) => {
  const u = Math.abs(x);
  let b = muscle(x, y, z) * 1.45;
  if (z <= 0) return b;
  for (const h of [.235, .17, .105, .04]) b += .011 * hill(u, y, .096, h, .024, .021);
  for (const h of [.2, .135, .07]) b += .009 * hill(u, y, .148 - (.2 - h) * .12, h, .02, .02);
  return b - .009 * hill(u, y, .1, .275, .07, .014);
};
const mawTint = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);
// a scroll of metal: one curl at each end of a short stem
function scroll(size, flip = 1) {
  const L = [];
  for (let i = 0; i <= 22; i++) { const t = i / 22, a = (t - .5) * 11, r = size * .42 * (1 - .62 * Math.abs(t - .5) * 2), s = t < .5 ? -1 : 1; L.push([s * size * .5 + Math.sin(a) * r * s, Math.cos(a) * r * s * flip, 0]); }
  return curveTube(L, size * .075, size * .05, 44, 5);
}

// everything from the neck down. Hands back the legs and arms, like dress() in 61_outfits.js
function mawBody(X) {
  const { M, mesh, plain, body, chest, C, k, knob, leg, arm } = X, metal = MAW_METALS[k.staff % MAW_METALS.length];
  const bronze = mawMetal(X, metal), hide = mawMetal(X, mawTint(metal, '#1a1210', .66), { roughness: .55 });
  const skin = Object.assign(plain(mawTint(C('skin'), '#5f4b40', .8), { roughness: .48 }), { userData: { scat: [1.1, .42, .3], stuff: 'skin' } }), pale = plain(mawTint(C('skin'), '#5a3a34', .7), { roughness: .6 });
  const cloth = mawTint(C('c2'), '#5e3529', .78), cloak = M('cloth', cloth, { side: THREE.DoubleSide }, { sway: 1 }), wrap = M('cloth', cloth, { side: THREE.DoubleSide }), trim = M('metal', metal, { envMapIntensity: 1.6, side: THREE.DoubleSide }, { sway: 1 }), breeches = M('cloth', mawTint(cloth, '#17100e', .45), { side: THREE.DoubleSide });
  cloak.normalScale.setScalar(.45); wrap.normalScale.setScalar(.45); breeches.normalScale.setScalar(.4);

  // ---- the body
  mesh(bodyShape(TORSO, -.18, .58, gutted(k.form ? toned : brawn)), skin, chest);
  mesh(X.tile(bodyShape(HIPS, .7, .9, null, .011, [1, 1]), 1.4, .4), breeches, body);
  if (k.form) chestWrap(X, wrap, bronze);
  else for (const s of [-1, 1]) knob(.0115, pale, chest, s * .125, .315, .181, 1, 1, .4);
  growMouth(X, k.form ? toned : brawn);
  carveRunes(X, k.form ? () => .024 : brawn);

  // ---- the cloak: a mantle on the shoulders, the fall behind, and gold down every edge
  const open = .74, mt = lathe([[.4, .2], [.392, .32], [.325, .45], [.2, .545], [.13, .575]], 52, .1, 13, open, Math.PI * 2 - open * 2);
  mt.scale(1.02, 1, .84);
  mesh(X.tile(mt, 2, .5), wrap, chest);
  const cowl = lathe([[.235, .43], [.17, .52], [.142, .6], [.15, .7], [.165, .8], [.12, .9]], 40, .05, 7, .95, Math.PI * 2 - 1.9);
  mesh(X.tile(cowl, 1.6, .5), wrap, chest, 0, 0, -.012);
  const fall = 1.06, rows = [[.56, .1], [.53, .32], [.485, .7], [.44, 1.05], [.4, 1.26], [.33, 1.43]], sheet = lathe(rows, 88, .13, 13, fall, Math.PI * 2 - fall * 2);
  sheet.scale(1, 1, .82);
  mesh(X.tile(sheet, 2.4, 1.1), cloak, body, 0, 0, -.035);
  const hem = lathe([[.563, .085], [.572, .11], [.562, .15]], 88, .13, 13, fall, Math.PI * 2 - fall * 2, .98);
  hem.scale(1, 1, .82);
  mesh(hem, trim, body, 0, 0, -.035);
  for (const s of [0, 1]) {
    const e = lathe(rows.map(([r, y]) => [r + .005, y]), 5, 0, 9, s ? Math.PI * 2 - fall - .075 : fall, .075);
    e.scale(1, 1, .82);
    mesh(e, trim, body, 0, 0, -.035);
    const m = lathe([[.408, .195], [.4, .32], [.333, .45], [.206, .548]], 5, 0, 9, s ? Math.PI * 2 - open - .085 : open, .085);
    m.scale(1.02, 1, .84);
    mesh(m, bronze, chest);
  }

  // ---- a beast's head on each shoulder holds it shut
  for (const s of [-1, 1]) {
    const g = new THREE.Group();
    g.position.set(s * .172, .462, .163);
    g.rotation.set(-.42, s * .42, 0);
    chest.add(g);
    const bit = (q, x, y, z) => mesh(q, bronze, g, x, y, z);
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; bit(new THREE.ConeGeometry(.0125, .036, 4).rotateZ(-a), Math.sin(a) * .042, Math.cos(a) * .042, 0); }
    bit(new THREE.SphereGeometry(.041, 14, 10).scale(1, .95, .62), 0, 0, .004);
    bit(new RoundedBoxGeometry(.036, .026, .034, 2, .009), 0, -.012, .03);
    bit(new THREE.SphereGeometry(.009, 8, 6), 0, -.002, .048);
    for (const q of [-1, 1]) { bit(new THREE.SphereGeometry(.0125, 8, 6).scale(1, 1, .6), q * .029, .033, .006); bit(new RoundedBoxGeometry(.023, .008, .012, 1, .003).rotateZ(q * -.35), q * .017, .015, .029); mesh(new THREE.SphereGeometry(.0052, 6, 5), X.glow, g, q * .016, .007, .029).castShadow = false; }
  }

  // ---- the belt dips to a point under the mouth
  const low = x => -.012 - .148 * Math.pow(1 - Math.min(1, Math.abs(x) / .165), .85), at = (x, y, off) => onBody(TORSO, x, y, 1, off), sweepBelt = (dy, w, th, off, m) => mesh(strap([-.166, -.135, -.1, -.06, -.025, 0, .025, .06, .1, .135, .166].map(x => at(x, low(x) + dy, off)), w, th), m, chest);
  sweepBelt(0, .062, .012, .01, hide);
  sweepBelt(.031, .011, .017, .012, bronze);
  sweepBelt(-.031, .011, .017, .012, bronze);
  const back = lathe([[.184, -.05], [.196, -.045], [.194, .018], [.182, .024]], 40, 0, 9, 1.2, Math.PI * 2 - 2.4);
  back.scale(1, 1, .8);
  mesh(back, bronze, chest);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const x = s * (.032 + i * .037), p = at(x, low(x), .027), o = mesh(scroll(.043, i % 2 ? 1 : -1), bronze, chest, ...p);
    o.rotation.set(0, Math.atan2(x, .16), s * (.75 - i * .12));
    if (i % 2) mesh(new THREE.SphereGeometry(.0105, 10, 7), bronze, chest, ...at(x, low(x), .029));
  }
  const mid = at(0, low(0), .03);
  mesh(new THREE.SphereGeometry(.027, 18, 12).scale(1, 1, .7), bronze, chest, ...mid);
  mesh(new THREE.TorusGeometry(.036, .006, 7, 26), bronze, chest, mid[0], mid[1], mid[2] - .006);
  mesh(new THREE.ConeGeometry(.032, .12, 4).scale(1, 1, .35).rotateX(Math.PI), bronze, chest, 0, mid[1] - .085, mid[2] - .008);
  for (const s of [-1, 1]) {
    mesh(scroll(.05), bronze, chest, s * .04, mid[1] - .05, mid[2] - .008).rotation.z = s * .9;
    for (const d of [.075, .115]) mesh(curveTube([[s * .035, mid[1] - .02, mid[2]], [s * .075, mid[1] - d, mid[2] + .012], [s * .125, mid[1] - d * .55, mid[2] - .008], [s * .152, -.03, .1]], .0042, .0042, 26, 5), bronze, chest);
  }

  const legs = leg((L, K, s) => {
    trousers(X, L, K, breeches, 1.12);
    boots(X, K, X.leather, -.08);
    // a plate on each hip, with scrollwork
    const a0 = s * 1.15 - .6, plate = lathe([[.128, -.27], [.142, -.24], [.136, -.05], [.116, .09]], 14, 0, 9, a0, 1.2), rim = lathe([[.129, -.279], [.149, -.262], [.143, -.236]], 14, 0, 9, a0 - .02, 1.24);
    mesh(plate, hide, L);
    mesh(rim, bronze, L);
    for (let i = 0; i < 3; i++) { const y = .02 - i * .085, r = .134 + i * .004, a = s * (1.0 + (i % 2) * .22), o = mesh(scroll(.075 - i * .006, i % 2 ? 1 : -1), bronze, L, Math.sin(a) * r, y, Math.cos(a) * r); o.rotation.set(0, a, .5 - i * .4); }
    mesh(new THREE.SphereGeometry(.018, 12, 8).scale(1, 1, .6), bronze, L, s * .127, .035, .052);
    mesh(lathe([[.064, -.3], [.086, -.24], [.094, -.12], [.09, -.085]], 14, 0, 9, -.75, 1.5), bronze, K);
    mesh(new THREE.ConeGeometry(.04, .07, 4).scale(1, 1, .4), bronze, K, 0, -.055, .086);
  });
  const arms = arm((A, E, s) => {
    knob(.087, skin, A, -s * .012, -.03, 0, 1, 1.38, 1.04);
    const up = lathe([[.052, -.3], [.063, -.24], [.08, -.14], [.077, -.05], [.056, .02]], 36);
    { const p = up.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0) p.setZ(i, p.getZ(i) * (1 + .22 * hill(0, p.getY(i), 0, -.15, 1, .07))); up.computeVertexNormals(); }
    mesh(up, skin, A);
    knob(.054, skin, E, 0, 0, 0);
    mesh(lathe([[.038, -.36], [.046, -.28], [.065, -.1], [.054, 0]], 20), skin, E);
    // long bracers, all scrollwork over dark plate
    mesh(lathe([[.05, -.35], [.055, -.335], [.076, -.13], [.079, -.105], [.07, -.1]], 26), hide, E);
    for (const [y, r, t] of [[-.342, .055, .0075], [-.318, .057, .004], [-.135, .0785, .004], [-.108, .081, .0085]]) mesh(new THREE.TorusGeometry(r, t, 7, 28).rotateX(Math.PI / 2), bronze, E, 0, y, 0);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const a = i * 1.571 + j * .5, y = -.285 + j * .062, r = lerp(.061, .079, (y + .32) / .19), o = mesh(scroll(.056, (i + j) % 2 ? 1 : -1), bronze, E, Math.sin(a) * r, y, Math.cos(a) * r); o.rotation.set(0, a, .8 * (j % 2 ? 1 : -1)); }
    return skin;
  });
  X.fresh.maw = X.maw;
  return { legs, arms };
}

// the mouth: two lips that part sideways, each with its own row of teeth, and a throat behind them
function growMouth(X, shape) {
  const { plain, chest, mats } = X, N = 12, gum = plain('#84382f', { roughness: .32 }), tooth = plain('#dcbd8c', { roughness: .36 }), dot = plain('#2a0f0c', { roughness: .8 });
  const flesh = new THREE.MeshStandardMaterial({ color: '#7a1c1c', roughness: .8, emissive: '#2a0403', emissiveIntensity: .5, vertexColors: true, side: THREE.DoubleSide });
  mats.push(flesh);
  const front = (x, y, off) => { const q = onBody(TORSO, x, y, 1, 0); return q[2] + shape(x, y, 1) + off; }, G = new THREE.Group();
  chest.add(G);
  // the throat: laid over the hollow, nearly black in the middle, so that it can widen with the lips
  const pp = [], pc = [], pi = [], RN = 7, AN = 40;
  for (let i = 0; i <= RN; i++) for (let j = 0; j <= AN; j++) { const q = i / RN, a = j / AN * Math.PI * 2, y = MOUTH.y + Math.sin(a) * MOUTH.h * .985 * q, w = Math.cos(a) * MOUTH.w * 1.02 * q * Math.pow(1 - Math.pow(Math.sin(a) * q, 2) * .5, .4), d = .1 + .9 * Math.pow(q, 5); pp.push(w, y, front(w, y, .0035)); pc.push(d, d, d); if (i < RN && j < AN) { const k = i * (AN + 1) + j; pi.push(k, k + AN + 1, k + 1, k + 1, k + AN + 1, k + AN + 2); } }
  const throatG = new THREE.BufferGeometry();
  throatG.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3));
  throatG.setAttribute('color', new THREE.Float32BufferAttribute(pc, 3));
  throatG.setIndex(pi);
  throatG.computeVertexNormals();
  const throat = X.mesh(throatG, flesh, G);
  throat.castShadow = false;
  throat.userData.keep = true;
  const tongue = new THREE.Group();
  tongue.position.set(0, MOUTH.y - .1, front(0, MOUTH.y, -.012));
  G.add(tongue);
  X.mesh(curveTube([[0, -.055, -.01], [.006, 0, .018], [-.004, .055, .02], [.004, .1, .002]], .026, .01, 20, 9), plain('#8e2a30', { roughness: .22 }), tongue);
  const side = s => {
    const L = new THREE.Group(), pts = [];
    G.add(L);
    for (let i = 0; i <= 18; i++) { const y = MOUTH.y + MOUTH.h * (i / 9 - 1) * .995, x = s * Math.max(.0015, mouthWide(y)); pts.push([x, y, front(x, y, .002)]); }
    X.mesh(curveTube(pts, .0105, .0105, 60, 8), gum, L);
    X.mesh(curveTube(pts.map(([x, y, z]) => [x + s * .013, y * 1 + (y - MOUTH.y) * .05, front(x + s * .013, y, -.001)]), .0075, .0075, 60, 7), gum, L);
    for (let i = 0; i < N; i++) {
      const y = MOUTH.y + MOUTH.h * ((i + .5) / N * 2 - 1) * .93, x = s * mouthWide(y), big = .55 + .45 * Math.sin((i + .5) / N * Math.PI), z = front(x, y, .004);
      X.mesh(new THREE.ConeGeometry(.0165 * big + .003, .043 * big + .006, 4).translate(0, .016 * big, 0).rotateZ(s * Math.PI / 2).rotateY(s * .3), tooth, L, x, y, z);
      X.mesh(new THREE.SphereGeometry(.0042, 6, 5), dot, L, x + s * .02, y, front(x + s * .02, y, .003)).castShadow = false;
    }
    return L;
  };
  X.maw = { L: side(1), R: side(-1), tongue, throat, flesh, open: 0, runes: [] };
}
// four marks over the heart. The first three light up in the colours of what he has swallowed, the last when he has a mouthful of wall
const MAW_RUNES = [
  [[-1, .9, .6, .9], [.6, .9, -.9, -1], [-.7, .1, .9, -.1], [.1, .2, 1, -1]],
  [[-1, -1, -1, 1], [-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, 1, 1], [-1, 1, 1, -1]],
  [[-1, -1, -1, 1], [-1, 1, 1, 1], [1, 1, 1, -1], [0, 1, 0, -.1], [.5, .4, .5, -.4]],
  [[-1, -1, -1, 1], [-1, 1, .8, 1], [.8, 1, .8, .2], [-.2, 1, -.2, -.6], [-.2, .1, .4, .1], [.9, -.3, 1, -.4]]
];
function carveRunes(X, shape) {
  [-.128, -.074, .074, .128].forEach((x, i) => {
    const m = new THREE.MeshStandardMaterial({ color: '#1c0f0c', roughness: .7, emissive: '#000000', emissiveIntensity: 0 }), y = .412, p = onBody(TORSO, x, y, 1, shape(x, y, 1) + .0015);
    X.mats.push(m);
    const g = mergeGeometries(MAW_RUNES[i].map(([a, b, c, d]) => { const L = Math.hypot(c - a, d - b); return new THREE.BoxGeometry(L * .017 + .003, .0034, .004).rotateZ(Math.atan2(d - b, c - a)).translate((a + c) / 2 * .017, (b + d) / 2 * .017, 0); })), o = X.mesh(g, m, X.chest, ...p);
    o.rotation.set(-.5, x * 3.4, 0);
    o.castShadow = false;
    o.userData.keep = true;
    X.maw.runes.push(m);
  });
}

// ---- the helm: flat plates that meet in a beak, with a long blade down each cheek
const HELM = (() => {
  const A = [.062, .37, .065], A2 = [.057, .37, -.07], C0 = [0, .372, .08], Cb = [0, .37, -.085], D = [.041, .262, .178], V = [0, .222, .206], B = [.155, .292, .08], B2 = [.15, .29, -.1], T0 = [.186, .21, .07], T2 = [.178, .2, -.11], G = [.09, .152, .172], H = [.05, .07, .196], K = [0, -.035, .238], Bm = [0, .21, -.185], N = [.105, .015, -.16], N0 = [0, .015, -.18];
  const P0 = [.204, .2, .058], P1 = [.135, .2, .162], P2 = [.122, .148, .17], P3 = [.142, .06, .165], P4 = [.108, -.145, .165], P5 = [.193, .02, .09], P6 = [.211, .148, .06], S0 = [.186, .205, -.085], S5 = [.172, .035, -.03], S6 = [.192, .138, -.075];
  return {
    faces: [[C0, A, D, V], [A, B, G, D], [V, D, G, H, K], [B, T0, G], [Cb, A2, A, C0], [A2, B2, B, A], [B2, T2, T0, B], [Cb, A2, B2, Bm], [Bm, B2, T2, N], [Bm, N, N0], [P0, P1, P2], [P0, P2, P6], [P6, P2, P3], [P6, P3, P5], [P5, P3, P4], [P0, P6, S6, S0], [P6, P5, S5, S6]],
    seams: [[V, K], [A, D], [D, V], [B, G], [D, G], [G, H, K], [P0, P1, P2, P3, P4, P5, P6, P0], [C0, A, B]]
  };
})();
function beakedHelm(X, head) {
  const metal = MAW_METALS[X.k.staff % MAW_METALS.length], plate = X.M('metal', metal, { envMapIntensity: 1.9, metalness: .72, emissive: metal, emissiveIntensity: .1, side: THREE.DoubleSide, flatShading: true }), edge = mawMetal(X, mawTint(metal, '#ffe9b0', .3)), dark = X.plain('#0c0706', { roughness: 1 });
  const pos = [], uv = [], put = (p, s) => { pos.push(p[0] * s * 1.02, p[1], p[2]); uv.push(p[0] * s * 3 + p[2] * 2, p[1] * 3); };
  for (const s of [1, -1]) for (const f of HELM.faces) for (let i = 1; i < f.length - 1; i++) for (const q of s > 0 ? [f[0], f[i], f[i + 1]] : [f[0], f[i + 1], f[i]]) put(q, s);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  X.mesh(g, plate, head);
  const bar = (a, b, r, m) => { const p = v3(...a), q = v3(...b), L = p.distanceTo(q); X.mesh(new THREE.CylinderGeometry(r, r, L, 5).translate(0, L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), q.clone().sub(p).normalize())).translate(p.x, p.y, p.z), m, head).castShadow = false; };
  for (const s of [1, -1]) {
    for (const S of HELM.seams) for (let i = 0; i < S.length - 1; i++) { const f = p => [p[0] * s * 1.022, p[1], p[2] + .001]; bar(f(S[i]), f(S[i + 1]), .0032, edge); }
    // folded plates under the beak
    for (let i = 0; i < 4; i++) bar([s * (.078 - i * .012), .13 - i * .026, .172 + i * .003], [s * .006, -.022 - i * .012, .226 - i * .012], .0042, i % 2 ? plate : dark);
  }
}
FITTINGS.glut = (X, arms, chest, head) => beakedHelm(X, head);

// ============================================================ HOW HE MOVES. The stomach leads and the arms get out of its way
// what the lips do: 0 is at rest, 1 is as wide as they go, below 0 the teeth lock together
function mawLips(maw, want, fast) {
  maw.open = lerp(maw.open, want, fast);
  const o = maw.open, w = Math.max(.42, 1 + (o > 0 ? o * .75 : o * .6));
  for (const q of [maw.L, maw.R, maw.throat]) q.scale.x = w;   // the corners stay where they are and the middle parts
  maw.L.position.z = maw.R.position.z = Math.max(0, o) * .006;
  maw.tongue.position.x = Math.sin(T * 2.1) * .006;
  maw.tongue.rotation.set(Math.sin(T * 1.7) * .14 - Math.max(0, o) * .5, 0, Math.sin(T * 1.3) * .2);
  maw.flesh.emissiveIntensity = .5 + Math.max(0, o) * .8;
}
STANCE.glut = (M, p, w, m) => {
  const { A, chest, head, body, legs, fit, maw } = M, c = act(A), k = c.k, y = body.position.y, run = Math.min(1, m), breath = Math.sin(T * 1.6);
  // at rest: tall, arms hanging wide, breathing through the wrong mouth
  let R = [-.42, .84 + y, .1 + w * .17 * run], L = [.42, .84 + y, .1 - w * .17 * run], cy = w * .06 * run, cx = -.04 + .1 * run, open = .12 + .1 * breath, crouch = 0, flare = 0, fast = .35;
  const wide = (v, up = 1.12, back = -.16) => { R = blend3(R, [-.62, up + y, back], v); L = blend3(L, [.62, up + y, back], v); flare = Math.max(flare, v); };
  if (c.n === 'chomp') {
    const v = inOut(k, .1, .6), big = c.i === 2 ? 1.25 : 1, snap = smooth01(k, .22, .36);
    wide(v * .9);
    cx = lerp(cx, lerp(-.42, -.12, snap) * big, v);
    cy = lerp(cy, (c.i ? -1 : 1) * (c.i === 2 ? 0 : .22), v);
    open = k < .28 ? 1.3 : lerp(-.85, .12, smooth01(k, .5, 1));
    fast = .6;
    crouch = .22 * v;
  } else if (c.n === 'gulp') { const v = inOut(k, .06, .93); wide(v, 1.24, -.05); cx = lerp(cx, -.3, v); open = 1.35 + .12 * Math.sin(T * 24); crouch = .3 * v; }
  else if (c.n === 'spit') { const s = smooth01(k, .12, .3), v = inOut(k, .1, .65); wide(v, 1.0, -.22); cx = lerp(cx, lerp(-.45, .22, s), v); open = s < .1 ? .1 : 1.5 * (1 - smooth01(k, .5, .9)); fast = .6; }
  else if (c.n === 'churn') { const v = inOut(k, .12, .85); R = blend3(R, [-.12, 1.05 + y + Math.sin(T * 13) * .03, .27], v); L = blend3(L, [.12, 1.05 + y - Math.sin(T * 13) * .03, .27], v); cx = lerp(cx, .16, v); open = -.5 + .3 * Math.sin(T * 13); }
  else if (c.n === 'latch') { const v = inOut(k, .08, .9); wide(v, 1.35, -.2); cx = lerp(cx, -.38, v); open = Math.sin(T * 26) > 0 ? 1.2 : -.7; fast = .5; body.position.y += .08 * v; }
  else if (c.n === 'plant') { const v = inOut(k, .14, .6); L = blend3(L, [.12, .52 + y, .46], v); cx = lerp(cx, .5, v); crouch = .8 * v; open = -.4; }
  else if (c.n === 'reach') { const v = inOut(k, .12, .6); R = blend3(R, [-.16, 1.32 + y, .56], v); L = blend3(L, [.16, 1.32 + y, .56], v); cx = lerp(cx, -.15, v); open = 1.3; }
  else if (c.n === 'rise') { const v = inOut(k, .14, .8); R = blend3(R, [-.52, 1.86 + y, .08], v); L = blend3(L, [.52, 1.86 + y, .08], v); cx = lerp(cx, -.35, v); open = 1.4; flare = v; }
  chest.rotation.y = cy;
  head.rotation.y = -cy * .85;
  chest.rotation.x += cx;
  head.rotation.x -= cx * .55;
  body.position.y -= crouch * .22;
  if (crouch > 0) legsBend(legs, fit, crouch);
  if (flare) A.sw.z = Math.max(A.sw.z, .42 * flare);   // the cloak is thrown back
  placeHands(M, R, L, null);
  if (maw) mawLips(maw, open, fast);
};
// through his own eyes: the hands stay low, and the jaws come up from under the view
FP_STANCE.glut = (m, A, wide, bx, by) => {
  const c = act(A), k = c.k;
  let R = [-.37 * wide + bx, -.43 + by, .56], L = [.37 * wide + bx, -.43 + by, .56], push = 0;
  if (c.n === 'chomp' || c.n === 'spit' || c.n === 'latch') { const v = inOut(k, .1, .65); R = blend3(R, [-.52 * wide, -.33, .5], v); L = blend3(L, [.52 * wide, -.33, .5], v); }
  else if (c.n === 'gulp' || c.n === 'rise') { const v = inOut(k, .08, .92); R = blend3(R, [-.5 * wide, -.2, .6], v); L = blend3(L, [.5 * wide, -.2, .6], v); }
  else if (c.n === 'reach' || c.n === 'plant') { const v = inOut(k, .12, .6); R = blend3(R, [-.17, -.2, .86], v); L = blend3(L, [.17, -.2, .86], v); push = .14 * v; }
  else if (c.n === 'churn') { const v = inOut(k, .12, .85), q = Math.sin(T * 13) * .02; R = blend3(R, [-.12, -.42 + q, .46], v); L = blend3(L, [.12, -.42 - q, .46], v); }
  fpReach(m.arms[0], -1, -.38 * wide, -.6, .04 + push, ...R);
  fpReach(m.arms[1], 1, .38 * wide, -.6, .04 + push, ...L);
};
