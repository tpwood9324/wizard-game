// ============================================================ THE FEMALE BODY
// Every outfit, shoulder, cloak, hat and gauntlet is drawn once, for the male body. For the female one, the finished pieces are refitted:
// each point is moved the same way as the body underneath it, so layers keep their order and everything still fits. A new outfit needs nothing extra.
// Joints keep their heights and arms and legs their lengths, so poses, reach and hit boxes are the same for both.

// how wide each part is beside the male one, as rows of [height, width, depth], smoothed between rows
const FORM = {
  // heights from the floor: hem, hips, waist, ribs, shoulders, neck
  torso: [[0, .98, .98], [.5, 1, 1], [.8, 1.06, 1.04], [.92, 1.03, 1.03], [1, .94, .96], [1.07, .86, .89], [1.17, .82, .87], [1.3, .87, .9], [1.42, .86, .88], [1.52, .84, .88], [1.62, .86, .9], [1.8, .9, .92]],
  // from the hip and from the knee
  thigh: [[-.42, .85, .87], [-.3, .9, .9], [-.1, 1.02, 1], [.1, 1.05, 1.03]],
  shin: [[-.45, .88, .9], [-.34, .82, .84], [-.16, .9, .93], [0, .85, .87]],
  // from the shoulder and from the elbow
  upper: [[-.32, .8, .8], [-.15, .8, .81], [0, .84, .85], [.15, .86, .87]],
  fore: [[-.4, .8, .8], [-.15, .82, .82], [0, .8, .8]],
  hand: [[-.2, .86, .86], [.1, .84, .84]],
  // from the bottom of the neck
  head: [[-.12, .82, .84], [-.02, .84, .88], [.05, .88, .95], [.14, .95, .97], [.35, .96, .97]]
};
const FORM_SHOULDER = .85;   // how far out the shoulder joints sit, beside the male ones
const HARD_FITS = new Set([1, 4, 7, 8, 9, 12]);   // plates and shells curve once across the chest, cloth and skin follow the body

// the rows as a table of 129 steps: width, its slope, depth, its slope
const formTables = {};
function formTable(name) {
  if (formTables[name]) return formTables[name];
  const P = FORM[name], n = 128, lo = P[0][0], hi = P[P.length - 1][0], step = (hi - lo) / n, t = new Float32Array((n + 1) * 4);
  for (let i = 0; i <= n; i++) { const q = profAt(P, lo + i * step); t[i * 4] = q[0]; t[i * 4 + 2] = q[1]; }
  for (let i = 0; i <= n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n, i + 1), d = (b - a) * step;
    t[i * 4 + 1] = (t[b * 4] - t[a * 4]) / d;
    t[i * 4 + 3] = (t[b * 4 + 2] - t[a * 4 + 2]) / d;
  }
  return formTables[name] = { t, lo, step, n };
}
// moves one mesh. M: from the mesh to its joint. up: how high the joint's 0 is in the table.
// rx, rz: past this far from the middle nothing is squeezed any more, only carried along, so wings and wide brims keep their size
const _fm = new THREE.Matrix4(), _fp = v3(), _fn = v3();
function refitMesh(o, M, F) {
  const g = o.geometry.clone(), p = g.attributes.position, n = g.attributes.normal, { t, lo, step, n: last } = F.table, back = _fm.copy(M).invert().elements, m = M.elements;
  for (let i = 0; i < p.count; i++) {
    _fp.fromBufferAttribute(p, i).applyMatrix4(M);
    const x = _fp.x, z = _fp.z, y = _fp.y + F.up, at = clamp((y - lo) / step, 0, last - .001), j = Math.floor(at), k = at - j, q = j * 4, flat = at <= 0 || at >= last - .001;
    const w = lerp(t[q], t[q + 4], k), d = lerp(t[q + 2], t[q + 6], k), dw = flat ? 0 : lerp(t[q + 1], t[q + 5], k), dd = flat ? 0 : lerp(t[q + 3], t[q + 7], k);
    const cx = clamp(x, -F.rx, F.rx), cz = clamp(z, -F.rz, F.rz);
    let Xx = cx === x ? w : 1, Xy = dw * cx, Zx = 0, Zy = dd * cz, Zz = cz === z ? d : 1, out = 0;
    if (F.bust) {
      if (z > 0) { // the chest
        const B = F.bust, u = Math.abs(x) - B.x, v = y - 1.315, h = v < 0 ? .062 : .1, s = Math.min(1, z / .1), S = s * s * (3 - 2 * s), b = B.d * Math.exp(-u * u / (B.w * B.w) - v * v / (h * h));
        out = b * S;
        Zx += -2 * u / (B.w * B.w) * Math.sign(x) * out;
        Zy += -2 * v / (h * h) * out;
        Zz += b * 6 * s * (1 - s) / .1;
      } else { // and the seat
        const v = y - .87, s = Math.min(1, -z / .1), S = s * s * (3 - 2 * s), b = .02 * Math.exp(-x * x / .03 - v * v / .012);
        out = -b * S;
        Zx += -2 * x / .03 * out;
        Zy += -2 * v / .012 * out;
        Zz += b * 6 * s * (1 - s) / .1;
      }
    }
    _fp.x = x + (w - 1) * cx;
    _fp.z = z + (d - 1) * cz + out;
    const X = _fp.x, Y = _fp.y, Z = _fp.z;
    p.setXYZ(i, back[0] * X + back[4] * Y + back[8] * Z + back[12], back[1] * X + back[5] * Y + back[9] * Z + back[13], back[2] * X + back[6] * Y + back[10] * Z + back[14]);
    if (!n) continue;
    // the surface tilts with it. A normal goes there by the inverse, turned over, and comes back by the matrix turned over
    const a = n.getX(i), b = n.getY(i), c = n.getZ(i), nx = back[0] * a + back[1] * b + back[2] * c, ny = back[4] * a + back[5] * b + back[6] * c, nz = back[8] * a + back[9] * b + back[10] * c;
    const qz = nz / Zz, qx = (nx - Zx * qz) / Xx, qy = ny - Xy * qx - Zy * qz;
    _fn.set(m[0] * qx + m[1] * qy + m[2] * qz, m[4] * qx + m[5] * qy + m[6] * qz, m[8] * qx + m[9] * qy + m[10] * qz).normalize();
    n.setXYZ(i, _fn.x, _fn.y, _fn.z);
  }
  g.boundingBox = g.boundingSphere = null;
  o.geometry = g;
}
// every mesh that hangs from one joint, down to the next joint
function refitJoint(joint, name, up, stop, rx, rz, bust = null) {
  const F = { table: formTable(name), up, rx, rz, bust };
  const walk = (o, M) => {
    for (const c of o.children) {
      if (stop.has(c)) continue;
      c.updateMatrix();
      const Q = M.clone().multiply(c.matrix);
      if (c.isMesh && !c.isInstancedMesh) refitMesh(c, Q, F);
      walk(c, Q);
    }
  };
  walk(joint, new THREE.Matrix4());
}
// B: the joints of a finished wizard. still: groups that turn or flap by themselves, or are held, and keep their shape
function femaleForm(B, fit, still) {
  const stop = new Set(still.filter(Boolean)), hard = HARD_FITS.has(fit), bust = hard ? { x: .06, w: .105, d: .04 } : { x: .082, w: .074, d: .05 };
  stop.add(B.chest).add(B.head);
  for (const L of B.legs) { stop.add(L); if (L.userData.K) stop.add(L.userData.K); }
  for (const a of B.arms) stop.add(a.A).add(a.E).add(a.H);
  refitJoint(B.body, 'torso', 0, stop, .3, .2, bust);
  refitJoint(B.chest, 'torso', 1, stop, .3, .2, bust);
  refitJoint(B.head, 'head', 0, stop, .17, .17);
  for (const L of B.legs) {
    refitJoint(L, 'thigh', 0, stop, .2, .2);
    if (L.userData.K) refitJoint(L.userData.K, 'shin', 0, stop, .2, .3);
  }
  for (const a of B.arms) {
    refitJoint(a.A, 'upper', 0, stop, .25, .25);
    refitJoint(a.E, 'fore', 0, stop, .25, .25);
    refitJoint(a.H, 'hand', 0, stop, .25, .25);
    a.A.position.x *= FORM_SHOULDER;
  }
}

// ---- what only she has
// a softer stomach and back than muscle()
const toned = (x, y, z) => {
  const u = Math.abs(x);
  if (z > 0) return .006 * hill(u, y, .045, .13, .032, .09) - .006 * hill(u, y, 0, .12, .012, .13) - .008 * hill(x, y, 0, .005, .012, .014);
  return .006 * hill(u, y, .09, .4, .06, .08) - .012 * hill(u, y, 0, .2, .024, .2);
};
// worn with the outfits that leave the chest bare: a wrapped band of cloth, edged above and below
function chestWrap(X, cloth, edge) {
  const { mesh, chest } = X, folds = (x, y) => .0035 * Math.sin(y * 150 + x * 9);
  mesh(X.tile(bodyShape(TORSO, .205, .425, folds, .013, [1, 1]), 1.4, .4), cloth, chest);
  for (const y of [.207, .423]) mesh(bodyShape(TORSO, y - .011, y + .011, null, .019, [4, .2]), edge, chest);
}
// lips, lashes and finer brows, on a face that shows
function femaleFace(X, head) {
  const { mesh, plain, hair } = X, lip = plain(new THREE.Color(X.C('skin')).lerp(new THREE.Color('#a8323e'), .45), { roughness: .42 }), lash = plain('#150e10', { roughness: .8 });
  mesh(bent(new THREE.SphereGeometry(1, 18, 10), (x, y, z) => [x * .031, y * .0068 * (1 - .35 * Math.exp(-x * x * 40)) - x * x * .002, z * .012]), lip, head, 0, .0555, .133);
  mesh(bent(new THREE.SphereGeometry(1, 18, 10), (x, y, z) => [x * .026, y * .0085 + x * x * .004, z * .013]), lip, head, 0, .0445, .13);
  for (const s of [-1, 1]) {
    mesh(faceLine([[s * .03, .147], [s * .04, .1535], [s * .053, .156], [s * .067, .1525], [s * .078, .154]], .0036), lash, head).castShadow = false;
    mesh(faceLine([[s * .026, .182], [s * .056, .195], [s * .09, .182]], .0042), hair, head).castShadow = false;
  }
}
