// ============================================================ THE MARROWMENDER'S BODY
// He has a body of his own, whatever is picked in the wardrobe. It hangs from the same joints as every other wizard, so walking, emotes and scenes all work on it.
// The bone picked on the weapon page is the colour he is made of
const BONE_TINT = ['#d3c9b6', '#c3c6c6', '#b99172', '#98b39c', '#5a5550', '#a3b2c4'];
const ARM_A = .37, ARM_B = .45;             // shoulder to elbow, elbow to wrist. Longer than anybody else's
const MEND_SIZE = .93, HOVER = .23;         // how large he is drawn, and how far his hips ride above where they would stand

// ---- shading is painted straight onto the shape. f(x, y, z) gives 1 for clean bone and 0 for the dark in a crease
const blotch = (x, y, z) => .5 + .32 * Math.sin(x * 31 + Math.sin(y * 23 + z * 17) * 2.1) * Math.sin(y * 19 + Math.sin(z * 29 - x * 13) * 1.7) + .18 * Math.sin(x * 83 + Math.sin(y * 61 - z * 47) * 2.4) * Math.sin(y * 57 + z * 71);
function inked(g, f = () => 1) {
  const p = g.attributes.position, a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = clamp(f(x, y, z) - .34 * blotch(x, y, z), 0, 1);
    a[i * 3] = lerp(.17, 1, k); a[i * 3 + 1] = lerp(.105, .97, k); a[i * 3 + 2] = lerp(.065, .9, k);
  }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
const sewn = L => mergeGeometries(L.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) q.deleteAttribute(k); return q; }));
const nub = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 14, 10).scale(sx, sy, sz).translate(x, y, z);
// a body from rounded cross-sections. mark(u, y, z, turn) gives [how far the skin is pushed out, how clean it is]. turn: 0 at the front, PI at the back
function flesh(P, y0, y1, nx, ny, mark) {
  const pos = [], uv = [], col = [], idx = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const y = lerp(y0, y1, j / ny), a = i / nx * Math.PI * 2 - Math.PI, [rx, rz] = profAt(P, y), s = Math.sin(a), c = Math.cos(a), x = rx * boxy(s, .94), z = rz * boxy(c, .86), [b, k0] = mark(Math.abs(x), y, z, Math.abs(a)), k = clamp(k0 - .34 * blotch(x, y, z), 0, 1);
    pos.push(x + s * b, y, z + c * b); uv.push(i / nx, j / ny);
    col.push(lerp(.17, 1, k), lerp(.105, .97, k), lerp(.065, .9, k));
    if (i < nx && j < ny) { const q = j * (nx + 1) + i; idx.push(q, q + 1, q + nx + 1, q + 1, q + nx + 2, q + nx + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal;
  for (let j = 0; j <= ny; j++) { const a = j * (nx + 1), b = a + nx; _a.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, _a.x, _a.y, _a.z); n.setXYZ(b, _a.x, _a.y, _a.z); }
  return g;
}
const gauss = (x, w) => Math.exp(-x * x / (w * w));
const TRUNK = [[-.24, .085, .058], [-.12, .122, .08], [-.05, .119, .08], [.02, .107, .076], [.08, .104, .074], [.17, .142, .096], [.28, .18, .115], [.38, .2, .108], [.45, .212, .088], [.495, .16, .072], [.53, .074, .058], [.58, .05, .05], [.68, .046, .048], [.72, .046, .048]];
function trunkMark(u, y, z, turn) {
  const front = turn < 1.57, arch = Math.max(.075, .262 - .98 * u);   // the lower edge of the ribs, an upside-down V
  let b = 0, k = 1;
  const rib = smooth01(y, front ? arch : .08, (front ? arch : .08) + .02) * (1 - smooth01(y, front ? .315 : .4, front ? .35 : .45)) * smooth01(u, .008, .04), wave = Math.cos((y + .055 * Math.sin(Math.min(turn, 1.9) * 1.35)) / .034 * 6.283);
  b += .0075 * wave * rib; k -= .52 * (.5 - .5 * wave) * rib;
  if (front) {
    b += .011 * gauss(y - arch, .014) * smooth01(u, .004, .02) * (1 - smooth01(u, .15, .18));
    k -= .4 * gauss(y - arch + .02, .014) * (1 - smooth01(u, .15, .19));
    b -= .017 * smooth01(arch - y, 0, .07) * smooth01(y, -.16, -.02) * gauss(u, .12);
    b += .015 * hill(u, y, .1, .372, .075, .048);                                   // chest, and the fold under it
    k -= .42 * gauss(y - (.322 + 2.2 * (u - .1) * (u - .1)), .009) * smooth01(u, .02, .05) * (1 - smooth01(u, .16, .19));
    b -= .007 * gauss(u, .013) * smooth01(y, .24, .28) * (1 - smooth01(y, .44, .48)); k -= .22 * gauss(u, .012) * smooth01(y, .22, .28) * (1 - smooth01(y, .46, .5));
    b -= .004 * gauss(u, .012) * (1 - smooth01(y, .18, .24)); k -= .16 * gauss(u, .012) * (1 - smooth01(y, .18, .24));
    const n = hill(u, y, 0, -.035, .012, .015); b -= .014 * n; k -= .85 * n;        // navel
    const cl = .468 + .1 * u;                                                       // collarbones
    b += .013 * gauss(y - cl, .011) * smooth01(u, .015, .04) * (1 - smooth01(u, .17, .21)); k -= .45 * gauss(y - cl - .024, .014) * smooth01(u, .03, .06) * (1 - smooth01(u, .15, .2));
  } else {
    b += .009 * Math.cos(y / .046 * 6.283) * gauss(u, .02); k -= .35 * gauss(u - .032, .012);
    b += .014 * hill(u, y, .1, .34, .05, .085); k -= .35 * hill(u, y, .055, .3, .014, .09);
  }
  if (y > .52) { const c = Math.cos(turn * 7); b += .006 * c * smooth01(y, .52, .56); k -= .5 * (.5 - .5 * c) * smooth01(y, .5, .56); }   // tendons in the neck
  return [b, k];
}
const trunkGeo = () => sewn([flesh(TRUNK, -.24, .72, 84, 92, trunkMark), ...both(s => inked(nub(.0105, s * .118, .338, .108, 1, 1, .5), () => .12))]);
const PELVIS = [[.655, .012, .03], [.7, .062, .062], [.76, .118, .086], [.84, .148, .098], [.91, .142, .093], [.96, .124, .083], [1.02, .088, .06]];
const crestLine = s => curveTube([[s * .022, .7, .075], [s * .072, .765, .1], [s * .115, .845, .104], [s * .15, .915, .09], [s * .186, .965, .062], [s * .208, .978, .02]], .009, .017, 30, 9);   // hip bones, flaring out to a blunt point
const pelvisGeo = () => sewn([
  flesh(PELVIS, .655, 1.02, 48, 26, (u, y, z, turn) => { const e = .7 + 1.25 * u; return [turn < 1.57 ? -.01 * gauss(y - e - .07, .05) : 0, 1 - (turn < 1.57 ? .42 * gauss(y - e + .02, .022) : 0) - .4 * smooth01(.72 - y, 0, .06)]; }),
  ...both(s => inked(crestLine(s), (x, y, z) => .92)), ...both(s => inked(nub(.02, s * .209, .979, .016, 1, .9, 1.1), () => 1))]);
// a limb: [height, radius] rows, with strings of sinew running down it
function limb(rows, n = 5, deep = .1, seg = 20, joint = .05) {
  const g = lathe(rows.map(([y, r]) => [r, y]), seg), p = g.attributes.position, hi = rows[rows.length - 1][1], lo = rows[0][1];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), c = Math.cos(Math.atan2(z, x) * n + p.getY(i) * 3); p.setX(i, x * (1 + deep * c)); p.setZ(i, z * (1 + deep * c)); }
  g.computeVertexNormals();
  return inked(g, (x, y, z) => 1 - .34 * (.5 - .5 * Math.cos(Math.atan2(z, x) * n + y * 3)) - .4 * Math.max(gauss(y - hi, joint), gauss(y - lo, joint)));
}
const upperGeo = () => sewn([inked(nub(.05, 0, -.004, 0, .92, 1.25, 1.02)), limb([[-ARM_A, .029], [-.3, .033], [-.18, .042], [-.09, .046], [-.03, .046], [.02, .036]], 5, .1, 20, .02)]);
const foreGeo = () => sewn([inked(nub(.04, 0, 0, -.004, 1, 1.1, 1.1), (x, y, z) => .85), limb([[-ARM_B - .005, .022], [-.39, .021], [-.27, .029], [-.13, .04], [-.03, .034], [.01, .03]], 4, .13)]);
const thighGeo = () => sewn([limb([[-.4, .038], [-.32, .044], [-.18, .064], [-.05, .08], [.03, .074], [.06, .05]], 4, .11, 24)]);
const shinGeo = () => sewn([inked(nub(.041, 0, 0, .014, .95, 1.3, 1), (x, y, z) => .72 + z * 5), limb([[-.4, .024], [-.33, .026], [-.2, .041], [-.1, .046], [-.02, .038], [.01, .034]], 3, .13, 22)]);
// a bare foot. The ankle is at 0, the toes point along +z
const footGeo = () => sewn([
  inked(nub(.03, 0, -.004, 0, 1, 1.05, 1), () => .85), inked(nub(.031, 0, -.03, -.022, .95, .9, 1.15)), inked(nub(1, 0, -.026, .05, .032, .023, .078), (x, y) => .95 + (y + .02) * 4),
  ...[-.026, -.012, .001, .013, .024].map((x, i) => inked(new THREE.CapsuleGeometry([.0115, .0085, .0082, .0078, .0072][i], [.04, .042, .037, .031, .024][i], 3, 8).rotateX(Math.PI / 2 + .12).translate(x, -.034, [.13, .131, .126, .118, .108][i]), (a, y, z) => .55 + (z - .1) * 12))]);
// long open fingers, a little curled. s: the side the thumb is on. curl, wide: how far they bend and spread
const handOf = (s, curl = .16, wide = 1) => lkGeo('mmHand' + s + curl + wide, () => {
  const L = [inked(nub(1, 0, -.04, 0, .036, .054, .017), (x, y, z) => .95 - (z > 0 ? .4 * (.5 - .5 * Math.cos(x * 330)) : .1))], a = v3(), b = v3(), D = v3();
  const run = (x, y, z, out, lens, r, bend) => {
    let t = .06;
    a.set(x, y, z);
    lens.forEach((len, i) => {
      t += bend * (i ? 1.25 : .6);
      D.set(Math.sin(out), -Math.cos(out) * Math.cos(t), -Math.sin(t)).normalize();
      b.copy(a).addScaledVector(D, len);
      const q = r * (1 - i * .14), g = lathe([[q * .82, -len], [q * .72, -len * .55], [q * .95, -len * .12], [q * .9, 0]], 9);
      L.push(inked(g.applyQuaternion(_q.setFromUnitVectors(_c.set(0, -1, 0), D)).translate(a.x, a.y, a.z), () => .95 - i * .06), inked(new THREE.SphereGeometry(q * 1.18, 9, 7).translate(a.x, a.y, a.z), () => .72), inked(new THREE.SphereGeometry(q * .84, 9, 7).translate(b.x, b.y, b.z), () => .78));
      a.copy(b);
    });
  };
  for (let i = 0; i < 4; i++) { const n = s > 0 ? 3 - i : i, x = -.0285 + i * .019; run(x, -.085, 0, (x * 6.5) * wide, [.05, .04, .032].map(q => q * [.92, 1.08, 1.02, .82][n]), .0092, curl); }
  run(s * -.028, -.026, -.004, s * -.72 * wide, [.044, .034, .028], .0105, curl * .9);
  return sewn(L);
});

// ============================================================ THE MASK
const DIAMONDS = [[0, .47, 1.15], [-1, .325, 1], [1, .325, 1], [0, .19, 1], [-1, .055, 1], [1, .055, 1], [0, -.085, 1], [-1, -.23, 1], [1, -.23, 1], [0, -.37, 1], [-1, -.5, .92], [1, -.5, .92]];
const maskArt = kind => lkMat('mmArt' + kind, () => cvTex(768, 1024, (g, w, h) => {
  const R = seeded(77), bump = kind === 'bump', lit = kind === 'lit';
  g.fillStyle = lit ? '#000' : bump ? '#999' : '#efe9da'; g.fillRect(0, 0, w, h);
  if (!lit) {
    for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h, r = 6 + R() * R() * 90, a = R(), G2 = g.createRadialGradient(x, y, 0, x, y, r); G2.addColorStop(0, bump ? `rgba(${a > .5 ? '255,255,255' : '0,0,0'},.05)` : `rgba(${a > .55 ? '255,252,240' : '104,82,58'},${.05 + .09 * R()})`); G2.addColorStop(1, 'rgba(120,100,70,0)'); g.fillStyle = G2; g.fillRect(x - r, y - r, r * 2, r * 2); }
    g.lineCap = 'round';
    for (let i = 0; i < 16; i++) { let x = R() * w, y = R() * h, a = R() * 6.28; g.strokeStyle = bump ? 'rgba(0,0,0,.5)' : 'rgba(70,52,36,.42)'; g.lineWidth = 1 + R() * 1.6; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 9; j++) { a += (R() - .5) * 1.1; x += Math.cos(a) * 17; y += Math.sin(a) * 17; g.lineTo(x, y); } g.stroke(); }
    if (!bump) { const G2 = g.createLinearGradient(0, 0, 0, h); G2.addColorStop(0, 'rgba(90,70,48,.2)'); G2.addColorStop(.25, 'rgba(90,70,48,0)'); G2.addColorStop(.7, 'rgba(90,70,48,0)'); G2.addColorStop(1, 'rgba(70,50,34,.55)'); g.fillStyle = G2; g.fillRect(0, 0, w, h); }
  }
  if (kind === 'plain') return;
  const dia = (x, y, a, b) => { g.beginPath(); g.moveTo(x, y - b); g.lineTo(x + a, y); g.lineTo(x, y + b); g.lineTo(x - a, y); g.closePath(); };
  for (const s of [-1, 1]) for (const [q, y0, z] of DIAMONDS) {
    const x = w / 2 + s * .42 * w / 2 + q * .088 * w, y = h / 2 - y0 * h / 2, a = .056 * w * z, b = .064 * h * z;
    if (lit) { const G2 = g.createLinearGradient(0, y - b, 0, y + b); G2.addColorStop(0, '#000'); G2.addColorStop(1, '#777'); g.fillStyle = G2; dia(x, y, a * .8, b * .8); g.fill(); continue; }
    if (bump) { g.fillStyle = '#d8d8d8'; dia(x, y, a * 1.24, b * 1.24); g.fill(); g.fillStyle = '#000'; dia(x, y, a, b); g.fill(); continue; }
    g.fillStyle = 'rgba(88,66,44,.6)'; dia(x, y + 3, a * 1.2, b * 1.2); g.fill();
    g.fillStyle = '#fffaf0'; dia(x, y + 5, a * 1.08, b * 1.08); g.fill();
    const G2 = g.createLinearGradient(0, y - b, 0, y + b); G2.addColorStop(0, '#050302'); G2.addColorStop(.6, '#1c120b'); G2.addColorStop(1, '#4a3220'); g.fillStyle = G2; dia(x, y, a, b); g.fill();
  }
}, kind !== 'bump'));
// front: the half with the holes in it
const veilGeo = front => lkGeo('mmShell' + front, () => {
  const g = new THREE.SphereGeometry(1, 56, 44), p = g.attributes.position, uv = g.attributes.uv, A = .114, B = .166;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const low = clamp((-y - .18) / .82, 0, 1);
    x = Math.sign(x) * Math.pow(Math.abs(x), .94) * (1 - .44 * low * low);
    z = z > 0 ? z * (.98 - .12 * low) : z * (1 - .4 * low);
    y = y < -.9 ? -.9 - (-y - .9) * .25 : y;
    uv.setXY(i, clamp(x * .5 + .5, 0, 1), y * .5 + .5);
    p.setXYZ(i, x * A, y * B, z * .128);
  }
  g.computeVertexNormals();
  const I = g.index.array, keep = [];
  for (let i = 0; i < I.length; i += 3) if ((p.getZ(I[i]) + p.getZ(I[i + 1]) + p.getZ(I[i + 2]) > 0) === front) keep.push(I[i], I[i + 1], I[i + 2]);
  g.setIndex(keep);
  return g;
});

// ============================================================ PUTTING HIM TOGETHER. makeWizard in 60_wizard.js asks BODIES for these
BODIES.marrow = {
  plain(k) { Object.assign(k, { hat: 7, face: 2, back: 4, sh: 0, fit: 2, pat: 0, form: 0 }); },
  body(X) {
    const { mesh, body, chest } = X, tint = BONE_TINT[X.k.staff % BONE_TINT.length], bone = X.plain(tint, { vertexColors: true, roughness: .8, map: maskArt('plain'), envMapIntensity: .7 });
    Object.assign(bone.userData, { stuff: 'skin', scat: [.5, .34, .24] });
    X.bone = bone; X.tint = tint;
    const put = (key, make, p) => { const o = mesh(lkGeo('mm' + key, make).clone(), bone, p); o.userData.keep = true; return o; };
    put('Trunk', trunkGeo, chest);
    put('Pelvis', pelvisGeo, body);
    body.scale.setScalar(MEND_SIZE);
    const legs = [-1, 1].map(s => {
      const L = new THREE.Group(), K = new THREE.Group(), F = new THREE.Group();
      L.position.set(s * .083, .8, 0); K.position.y = -.4; F.position.y = -.4;
      body.add(L); L.add(K); K.add(F);
      L.userData.K = K; L.userData.F = F;
      put('Thigh', thighGeo, L); put('Shin', shinGeo, K);
      const f = put('Foot', footGeo, F); f.scale.set(s * 1.12, 1.12, 1.12);
      if (s < 0) { f.geometry = f.geometry.clone(); }
      return L;
    });
    const arms = [-1, 1].map(s => {
      const A = new THREE.Group(), E = new THREE.Group(), H = new THREE.Group();
      A.position.set(s * .2, .432, 0); E.position.y = -ARM_A; H.position.y = -ARM_B;
      chest.add(A); A.add(E); E.add(H);
      put('Upper', upperGeo, A); put('Fore', foreGeo, E);
      const h = put('H' + s, () => handOf(s), H); h.scale.setScalar(1.18);
      return { A, E, H, a1: ARM_A, b1: ARM_B };
    });
    return { legs, arms };
  },
  head(X, head) {
    const o = { roughness: .5, bumpMap: maskArt('bump'), bumpScale: 2.2, map: maskArt('face'), emissiveMap: maskArt('lit'), emissive: EL.marrow.c, emissiveIntensity: .55 };
    const c = new THREE.Color(X.tint).lerp(new THREE.Color('#ffffff'), .35), front = X.plain(c, o), back = X.plain(c, { roughness: .5, map: maskArt('plain') });
    X.eyes = front;
    for (const [g, m] of [[veilGeo(true), front], [veilGeo(false), back]]) { const q = X.mesh(g.clone(), m, head, 0, .172, .012); q.userData.keep = true; }
  }
};

// ============================================================ HOW HE HOLDS HIMSELF
// One leg hangs straight with the toes pointed at the floor, the other is drawn up behind it. The arms are open, palms forward
const OPEN_PALM = 2.5;
STANCE.marrow = (M, p, w, m) => {
  const { A, chest, head, body, legs, arms } = M, c = act(A), k = c.k, run = Math.min(1, m), low = clamp((-.12 - body.position.y) / .36, 0, 1), slow = Math.sin(T * 1.7), aim = [0, Math.sin(p), Math.cos(p)];
  body.position.y = body.position.y * (1 - .5 * run) + HOVER * (1 - low * .75) + slow * .022;
  const y = body.position.y, trail = .42 * run;
  legs[0].rotation.set(.04 + trail + slow * .03 - low * 1.1, 0, .02);
  legs[0].userData.K.rotation.set(.1 + trail * .4 + low * 1.7, 0, 0);
  legs[0].userData.F.rotation.set(1.12 - low * .5, 0, 0);
  legs[1].rotation.set(-.4 + trail * .9 + Math.sin(T * 1.7 + .8) * .05 - low * .75, 0, -.1);
  legs[1].userData.K.rotation.set(1.28 - trail * .5 + low * .8, 0, 0);
  legs[1].userData.F.rotation.set(.85, 0, 0);
  let R = [-.64, .87 + y + slow * .02, .2 - .36 * run], L = [.64, .87 + y - slow * .02, .2 - .36 * run], cy = 0, cx = -.03, pr = OPEN_PALM, pl = -OPEN_PALM;
  if (c.n === 'slash') {
    const s = smooth01(k, .06, .36), v = inOut(k, .08, .55), o = c.i ? 1 : -1, at = blend3([o * .72, 1.72 + y, .05], [-o * .32, 1.02 + y + aim[1] * .5, .62], s);
    if (c.i) { L = blend3(L, at, v); pl = lerp(pl, -1.2, v); } else { R = blend3(R, at, v); pr = lerp(pr, 1.2, v); }
    cy = lerp(-.6, .7, s) * v * -o; cx = lerp(cx, .16, v);
  } else if (c.n === 'throw') { const s = smooth01(k, .14, .4), v = inOut(k, .12, .7); R = blend3(R, blend3([-.3, .8 + y, .05], [-.16, 2.2 + y, .34], s), v); cy = lerp(-.35, .25, s) * v; cx = lerp(cx, -.25 * s, v); }
  else if (c.n === 'offer') { const v = inOut(k, .2, .62); R = blend3(R, along3([-.13, 1.36 + y, .1], aim, .66), v); L = blend3(L, along3([.13, 1.36 + y, .1], aim, .66), v); cx = lerp(cx, .14, v); }
  else if (c.n === 'press') { const s = smooth01(k, .2, .45), v = inOut(k, .14, .7), q = blend3([0, 2.05 + y, .12], [0, .86 + y, .6], s); R = blend3(R, [-.2, q[1], q[2]], v); L = blend3(L, [.2, q[1], q[2]], v); cx = lerp(cx, lerp(-.25, .4, s), v); pr = lerp(pr, .4, v); pl = lerp(pl, -.4, v); }
  else if (c.n === 'lift') { const v = inOut(k, .3, .72); R = blend3(R, [-.52, 1.92 + y, .22], v); L = blend3(L, [.52, 1.92 + y, .22], v); cx = lerp(cx, -.24, v); head.rotation.x -= .18 * v; }
  else if (c.n === 'gaze') { const v = inOut(k, .15, .7); R = blend3(R, [-.3, 1.5 + y, .1], v); L = blend3(L, [.3, 1.5 + y, .1], v); cx = lerp(cx, .22, v); head.rotation.x += .1 * v; }
  else if (c.n === 'whirl') { const v = inOut(k, .05, .95), a = T * 7; R = blend3(R, [-.2 - .45 * Math.abs(Math.sin(a)), 1.35 + y + .5 * Math.cos(a), .35 * Math.cos(a * 1.3)], v); L = blend3(L, [.2 + .45 * Math.abs(Math.cos(a)), 1.35 + y + .5 * Math.sin(a), .35 * Math.sin(a * 1.3)], v); cy = Math.sin(a) * .3 * v; }
  chest.rotation.y = cy;
  head.rotation.y = -cy * .85;
  chest.rotation.x += cx;
  placeHands(M, R, L, null);
  arms[0].H.rotation.set(0, pr, 0);
  arms[1].H.rotation.set(0, pl, 0);
};
FP_STANCE.marrow = (m, A, wide, bx, by) => {
  const c = act(A), k = c.k, f = Math.sin(T * 1.7) * .012;
  let R = [-.47 * wide + bx, -.4 + by + f, .7], L = [.47 * wide + bx, -.4 + by - f, .7], push = 0;
  if (c.n === 'slash') { const s = smooth01(k, .05, .36), v = inOut(k, .06, .55), o = c.i ? 1 : -1, at = [o * lerp(.52, -.2, s) * wide, lerp(.12, -.3, s), .86]; if (c.i) L = blend3(L, at, v); else R = blend3(R, at, v); push = .5 * v; }
  else if (c.n === 'throw') { const s = smooth01(k, .12, .38), v = inOut(k, .1, .7); R = blend3(R, [-.24 * wide, lerp(-.5, .2, s), .8], v); push = .4 * v; }
  else if (c.n === 'offer') { const v = inOut(k, .2, .62); R = blend3(R, [-.17, -.2, .95], v); L = blend3(L, [.17, -.2, .95], v); push = .7 * v; }
  else if (c.n === 'press') { const s = smooth01(k, .2, .45), v = inOut(k, .14, .7), y = lerp(.14, -.36, s); R = blend3(R, [-.2, y, .85], v); L = blend3(L, [.2, y, .85], v); push = .5 * v; }
  else if (c.n === 'lift' || c.n === 'gaze') { const v = inOut(k, .3, .72); R = blend3(R, [-.44 * wide, -.06, .8], v); L = blend3(L, [.44 * wide, -.06, .8], v); }
  else if (c.n === 'whirl') { const a = T * 8; R = [(-.34 + .2 * Math.sin(a)) * wide, -.2 + .16 * Math.cos(a), .85]; L = [(.34 + .2 * Math.cos(a)) * wide, -.2 + .16 * Math.sin(a), .85]; push = .4; }
  push *= .3;
  fpReach(m.arms[0], -1, -.44 * wide, -.62, .05 + push, ...R);
  fpReach(m.arms[1], 1, .44 * wide, -.62, .05 + push, ...L);
  m.arms[0].H.rotation.set(0, .5, 0);
  m.arms[1].H.rotation.set(0, -.5, 0);
};
