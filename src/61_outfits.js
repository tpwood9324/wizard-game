// ============================================================ OUTFITS: plate armour, bare chest and skirt, shirt and suspenders
// A body is a stack of rounded cross-sections: rows of [height, half width, half depth], smoothed between rows
const profAt = (P, y) => {
  let i = 0; while (i < P.length - 2 && y > P[i + 1][0]) i++;
  const a = P[i], b = P[i + 1], p = P[Math.max(0, i - 1)], n = P[Math.min(P.length - 1, i + 2)], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1);
  const f = j => { const c = .5 * (2 * a[j] + (b[j] - p[j]) * t + (2 * p[j] - 5 * a[j] + 4 * b[j] - n[j]) * t * t + (3 * a[j] - p[j] - 3 * b[j] + n[j]) * t * t * t); return Math.max(.004, c); };
  return [f(1), f(2)];
};
const boxy = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
function bodyShape(P, y0, y1, bump = null, inflate = 0, uv = [4, 2]) {
  const nx = 56, ny = 48, pos = [], tex = [], idx = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const y = lerp(y0, y1, j / ny), a = (i / nx) * Math.PI * 2 - Math.PI, [rx, rz] = profAt(P, y), s = Math.sin(a), c = Math.cos(a);
    let x = (rx + inflate) * boxy(s, .92), z = (rz + inflate) * boxy(c, .8); const b = bump ? bump(x, y, z) : 0; x += s * b; z += c * b;
    pos.push(x, y, z); tex.push(i / nx * uv[0], j / ny * uv[1]);
    if (i < nx && j < ny) { const q = j * (nx + 1) + i; idx.push(q, q + 1, q + nx + 1, q + 1, q + nx + 2, q + nx + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(tex, 2)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let j = 0; j <= ny; j++) { const a = j * (nx + 1), b = a + nx; _a.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, _a.x, _a.y, _a.z); n.setXYZ(b, _a.x, _a.y, _a.z); }
  return g;
}
const steel = c => new THREE.Color(c).multiplyScalar(.62);   // bare polished metal, darker than the worn kind so it does not blow out in sunlight
const TORSO = [[-.2, .165, .125], [-.08, .178, .13], [.05, .165, .12], [.18, .192, .132], [.32, .236, .15], [.42, .256, .142], [.485, .218, .108], [.53, .115, .085], [.58, .068, .068]];
const HIPS = [[.7, .02, .04], [.755, .1, .085], [.83, .176, .122], [.92, .184, .13], [1.04, .17, .124]];
const hill = (x, y, cx, cy, w, h) => Math.exp(-Math.pow((x - cx) / w, 2) - Math.pow((y - cy) / h, 2));
// chest, stomach and back muscle, as height above the plain body
function muscle(x, y, z) {
  const u = Math.abs(x); if (z > 0) {
    let b = .044 * hill(u, y, .108, .345, .08, y < .345 ? .042 : .085) - .016 * hill(u, y, 0, .34, .016, .1);
    for (const h of [.215, .135, .055]) b += .016 * hill(u, y, .043, h, .03, .03); b -= .012 * hill(u, y, 0, .12, .011, .15); b += .01 * hill(u, y, .14, .13, .04, .09); b -= .012 * hill(x, y, 0, .005, .012, .014); return b;
  }
  return .02 * hill(u, y, .13, .27, .07, .11) + .016 * hill(u, y, .09, .43, .06, .06) - .018 * hill(u, y, 0, .22, .024, .24);
}
// a flat strap laid along points on the body
function strap(pts, w, th = .008) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => v3(p[0], p[1], p[2]))), N = 40, pos = [], uv = [], idx = [], p = v3(), t = v3(), n = v3(), s = v3();
  for (let i = 0; i <= N; i++) {
    c.getPoint(i / N, p); c.getTangent(i / N, t); n.set(p.x * .6, Math.max(0, p.y - .4) * 1.6, p.z).normalize(); s.crossVectors(t, n).normalize(); n.crossVectors(s, t).normalize();
    for (const [a, b] of [[-1, 0], [-1, 1], [1, 1], [1, 0]]) { pos.push(p.x + s.x * a * w / 2 + n.x * b * th, p.y + s.y * a * w / 2 + n.y * b * th, p.z + s.z * a * w / 2 + n.z * b * th); uv.push(a * .1 + .5, i / N * 3); }
    if (i < N) for (let k = 0; k < 3; k++) { const q = i * 4 + k; idx.push(q, q + 1, q + 4, q + 1, q + 5, q + 4); }
  }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals(); return g;
}
// the point on a body at height y, x across, front (1) or back (-1)
const onBody = (P, x, y, side, off) => { const [rx, rz] = profAt(P, y), s = clamp(x / rx, -1, 1), c = Math.sqrt(1 - Math.pow(Math.abs(s), 2 / .92)); return [x, y, side * ((rz) * Math.pow(c, .8) + off)]; };

// builds the chosen outfit onto a wizard and hands back its legs and arms, which move like the robed ones
function dress(fit, X) {
  const { mesh, M, plain, gold, leather, skin, glow, body, chest, C, handOn } = X;
  const cloth1 = M('cloth', C('c1'), Object.assign({ side: THREE.DoubleSide }, X.em), Object.assign({ sway: 1 }, X.dyed('c1'))), cloth2 = M('cloth', C('c2'), { side: THREE.DoubleSide }); cloth1.normalScale.setScalar(.4); cloth2.normalScale.setScalar(.4);
  const knob = (r, m, p, x, y, z, sx = 1, sy = 1, sz = 1) => mesh(new THREE.SphereGeometry(r, 18, 12).scale(sx, sy, sz), m, p, x, y, z);
  const leg = f => [-1, 1].map(s => { const L = new THREE.Group(); L.position.set(s * .1, .82, 0); body.add(L); const K = new THREE.Group(); K.position.y = -.39; L.add(K); L.userData.K = K; f(L, K, s); return L; });
  const arm = f => [-1, 1].map(s => { const A = new THREE.Group(); A.position.set(s * .27, .41, 0); chest.add(A); const E = new THREE.Group(); E.position.y = -.29; A.add(E); const m = f(A, E, s); const H = handOn(E, s, m); return { A, E, H }; });
  let legs, arms;
  if (X.k.dress) return X.k.dress(Object.assign({ cloth1, cloth2, knob, leg, arm }, X, { fresh: X }));
  if (fit > 3) return MORE_OUTFITS[fit - 4](Object.assign({ cloth1, cloth2, knob, leg, arm }, X));

  if (fit === 1) { // ---- plate armour
    const plate = M('metal', steel(C('met')), { map: null, roughnessMap: null, metalnessMap: null, aoMap: null, roughness: .3, envMapIntensity: 1.35 }), trim = M('metal', X.k.met === 0 ? '#5b5d68' : '#d3a04a', { envMapIntensity: 1.5, side: THREE.DoubleSide }), mail = M('metal', '#5a5c66', { envMapIntensity: .8 }), dark = plain('#16131a', { roughness: .9 }); plate.side = THREE.DoubleSide; plate.normalScale.setScalar(.12); trim.normalScale.setScalar(.35);
    mesh(bodyShape(TORSO, -.16, .5, null, .006), mail, chest); mesh(bodyShape(HIPS, .7, 1.04, null, .004), mail, body);
    const keel = (x, y, z) => z > 0 ? .032 * Math.exp(-Math.abs(x) / .06) * clamp((y - .02) * 8, 0, 1) + .022 * hill(Math.abs(x), y, .11, .33, .08, .08) - .008 * hill(x, y, 0, .19, .3, .012) : .012 * hill(Math.abs(x), y, .1, .34, .07, .1);
    mesh(bodyShape(TORSO, .03, .505, keel, .03), plate, chest);
    const ring = (y, r0, r1, t) => mesh(new THREE.TorusGeometry(1, t, 8, 48).rotateX(Math.PI / 2).scale(r0, 1, r1), trim, chest, 0, y, 0); ring(.035, .2, .155, .05).scale.y = .3; 
    mesh(lathe([[.15, .455], [.152, .49], [.112, .535], [.1, .6], [.112, .635], [.118, .635]], 36), plate, chest, 0, 0, 0); mesh(new THREE.TorusGeometry(.115, .009, 8, 36).rotateX(Math.PI / 2), trim, chest, 0, .636, 0);
    mesh(new THREE.TorusGeometry(.046, .011, 8, 24), trim, chest, 0, .33, .213); mesh(new THREE.OctahedronGeometry(.032).scale(1, 1.3, .7), glow, chest, 0, .33, .216);
    for (let i = 0; i < 4; i++) { const y = 1.055 - i * .058, r = .198 + i * .02; const g = lathe([[r + .026, y - .07], [r + .028, y - .055], [r + .012, y - .02], [r, y + .004]], 44); g.scale(1, 1, .8); mesh(g, plate, body); const t = lathe([[r + .026, y - .071], [r + .032, y - .064], [r + .028, y - .055]], 44); t.scale(1, 1, .8); mesh(t, trim, body); }
    for (const a of [-.34, Math.PI - .34]) { const g = lathe([[.315, .4], [.3, .5], [.275, .68], [.25, .86]], 12, 0, 9, a, .68); g.scale(1, 1, .86); mesh(g, cloth1, body); const h = lathe([[.322, .385], [.318, .43]], 12, 0, 9, a - .01, .7); h.scale(1, 1, .86); mesh(h, M('metal', '#d3a04a', { side: THREE.DoubleSide }, { sway: 1 }), body); }
    legs = leg((L, K, s) => {
      mesh(lathe([[.07, -.38], [.088, -.26], [.103, -.1], [.1, .02]], 22), plate, L); for (const y of [-.2, -.29]) mesh(new THREE.TorusGeometry(.094 - (y + .2) * -.09, .007, 6, 24).rotateX(Math.PI / 2), trim, L, 0, y, 0);
      const ta = lathe([[.142, -.17], [.15, -.15], [.135, 0], [.115, .1]], 14, 0, 9, s * 1.05 - .75, 1.5); mesh(ta, plate, L, 0, -.02, 0); mesh(lathe([[.143, -.178], [.156, -.165], [.151, -.15]], 14, 0, 9, s * 1.05 - .76, 1.52), trim, L, 0, -.02, 0);
      knob(.083, plate, K, 0, 0, .012, 1, 1.05, 1); mesh(new THREE.ConeGeometry(.035, .06, 4).rotateX(Math.PI / 2), trim, K, 0, .005, .1); mesh(new THREE.CylinderGeometry(.048, .048, .012, 18).rotateZ(Math.PI / 2), trim, K, s * .082, 0, 0);
      const gr = lathe([[.056, -.36], [.066, -.27], [.083, -.12], [.075, -.03]], 22); { const p = gr.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0) p.setZ(i, p.getZ(i) + .018 * Math.exp(-Math.abs(p.getX(i)) / .02)); gr.computeVertexNormals(); } mesh(gr, plate, K); mesh(new THREE.TorusGeometry(.062, .009, 6, 24).rotateX(Math.PI / 2), trim, K, 0, -.335, 0);
      for (let i = 0; i < 4; i++) knob(.072 - i * .006, plate, K, 0, -.375 - i * .004, .0 + i * .045, .95, .62, 1); mesh(new RoundedBoxGeometry(.12, .03, .28, 2, .012), dark, K, 0, -.415, .055);
    });
    arms = arm((A, E, s) => {
      mesh(new THREE.CylinderGeometry(.07, .066, .3, 16), mail, A, 0, -.14, 0); mesh(lathe([[.075, -.25], [.082, -.22], [.084, -.12], [.078, -.09]], 20), plate, A);
      const P = new THREE.Group(); P.position.set(s * .012, .015, 0); P.rotation.z = -s * .16; A.add(P);
      for (let i = 2; i >= 0; i--) { const r = .148 - i * .012, y = -i * .05; const g = new THREE.SphereGeometry(r, 26, 12, 0, 6.2832, 0, 1.35).scale(1.05, .86, 1.12); const o = mesh(g, plate, P, s * i * .016, y, 0); o.rotation.z = -s * i * .16; const e = mesh(new THREE.TorusGeometry(r * .976, .0085, 6, 36).rotateX(Math.PI / 2).scale(1.05, 1, 1.12), trim, P, s * i * .016, y, 0); e.rotation.z = -s * i * .16; e.geometry.translate(0, r * .19, 0); }
      knob(.024, glow, P, s * .02, .128, 0);
      knob(.08, plate, E, 0, 0, 0, 1, 1, 1); mesh(new THREE.ConeGeometry(.032, .07, 4).rotateX(-Math.PI / 2), trim, E, 0, 0, -.1); mesh(new THREE.CylinderGeometry(.045, .045, .012, 18).rotateZ(Math.PI / 2), trim, E, s * .08, 0, 0);
      mesh(lathe([[.05, -.35], [.056, -.3], [.078, -.12], [.07, -.03]], 22), plate, E); mesh(lathe([[.055, -.335], [.088, -.235], [.094, -.215], [.08, -.225]], 24), plate, E); mesh(new THREE.TorusGeometry(.094, .007, 6, 28).rotateX(Math.PI / 2), trim, E, 0, -.215, 0);
      return plate;
    });
  }

  if (fit === 2) { // ---- bare chest, war skirt
    mesh(bodyShape(TORSO, -.18, .58, X.k.form ? toned : muscle), skin, chest); mesh(bodyShape(HIPS, .7, 1.04), cloth2, body);
    if (X.k.form) chestWrap(X, cloth2, gold);
    else for (const s of [-1, 1]) knob(.011, X.lip, chest, s * .125, .315, .166, 1, 1, .4);
    const sk = lathe([[.31, .46], [.285, .6], [.25, .76], [.215, .91], [.198, 1.0]], 96, .13, 16); sk.scale(1, 1, .84); mesh(X.tile(sk, 2, .6), cloth1, body);
    const hem = lathe([[.314, .448], [.322, .465], [.311, .488]], 96, .13, 16, 0, Math.PI * 2, .97); hem.scale(1, 1, .84); mesh(hem, M('metal', C('met'), { side: THREE.DoubleSide }, { sway: 1 }), body);
    const hide = M('cloth', '#5a3523', { side: THREE.DoubleSide }, { sway: 1 }), stud = M('metal', C('met'), {}, { sway: 1 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .26, g = new RoundedBoxGeometry(.062, .27, .014, 1, .005); const put = (q, y, r) => { q.rotateX(-.32); q.translate(0, y, r); q.rotateY(a); q.scale(1, 1, .86); return q; }; mesh(put(g, .85, .262), hide, body); for (const [y, r] of [[.95, .245], [.85, .278], [.76, .306]]) mesh(put(new THREE.SphereGeometry(.0125, 8, 6), y, r), stud, body); }
    const belt = lathe([[.2, .965], [.21, .975], [.208, 1.055], [.196, 1.065]], 44); belt.scale(1, 1, .8); mesh(belt, leather, body); for (const y of [.975, 1.055]) mesh(new THREE.TorusGeometry(.21, .007, 6, 44).rotateX(Math.PI / 2).scale(1, 1, .8), gold, body, 0, y, 0);
    mesh(new THREE.CylinderGeometry(.062, .068, .022, 28).rotateX(Math.PI / 2), gold, body, 0, 1.015, .172); mesh(new THREE.OctahedronGeometry(.034).scale(1, 1, .6), glow, body, 0, 1.015, .185);
    legs = leg((L, K, s) => {
      mesh(lathe([[.062, -.39], [.078, -.3], [.1, -.13], [.105, .02]], 22), skin, L); knob(.066, skin, K, 0, 0, .008, 1, 1.1, 1);
      const cf = lathe([[.038, -.37], [.044, -.3], [.07, -.15], [.066, -.05], [.06, .01]], 22); { const p = cf.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - .022 * hill(0, p.getY(i), 0, -.14, 1, .09)); cf.computeVertexNormals(); } mesh(cf, skin, K);
      for (let i = 0; i < 5; i++) { const t = mesh(new THREE.TorusGeometry(.05 + i * .0045, .009, 6, 20).rotateX(Math.PI / 2), leather, K, 0, -.34 + i * .038, -.004 - i * .002); t.rotation.z = (i % 2 ? 1 : -1) * .22; }
      knob(.07, skin, K, 0, -.385, .06, .72, .5, 1.55); mesh(new RoundedBoxGeometry(.115, .024, .27, 2, .01), leather, K, 0, -.417, .05); for (const z of [.03, .1]) mesh(new THREE.TorusGeometry(.055, .009, 6, 18, Math.PI).scale(1, .75, 1), leather, K, 0, -.4, z);
    });
    arms = arm((A, E, s) => {
      knob(.082, skin, A, -s * .012, -.03, 0, 1, 1.38, 1.02); const up = lathe([[.05, -.3], [.06, -.24], [.074, -.14], [.072, -.05], [.055, .02]], 36); { const p = up.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0) p.setZ(i, p.getZ(i) * (1 + .22 * hill(0, p.getY(i), 0, -.15, 1, .07))); up.computeVertexNormals(); } mesh(up, skin, A); knob(.052, skin, E, 0, 0, 0);
      mesh(lathe([[.036, -.36], [.042, -.28], [.062, -.1], [.052, 0]], 20), skin, E); mesh(lathe([[.044, -.34], [.052, -.325], [.062, -.17], [.057, -.155]], 22), leather, E); for (const y of [-.33, -.165]) mesh(new THREE.TorusGeometry(y < -.3 ? .05 : .062, .007, 6, 22).rotateX(Math.PI / 2), gold, E, 0, y, 0);
      if (s > 0) mesh(new THREE.TorusGeometry(.078, .011, 8, 26).rotateX(Math.PI / 2), gold, A, 0, -.115, .004); return skin;
    });
  }

  if (fit === 3) { // ---- white shirt, suspenders and trousers
    const white = M('cloth', '#bdb8ad', { side: THREE.DoubleSide }), band = M('cloth', C('c1')), shoe = plain('#2b170f', { roughness: .28 }), button = plain('#d8cfc0', { roughness: .3 }); white.normalScale.setScalar(.28); band.normalScale.setScalar(.3);
    const crease = (x, y, z) => .0045 * Math.sin(y * 46 + Math.abs(x) * 30) * clamp(1 - (y - .02) * 5, 0, 1) + .006 * hill(y, 0, .06, 0, .035, 1) + (z > 0 ? .014 * hill(Math.abs(x), y, .1, .34, .08, .07) : .008 * hill(Math.abs(x), y, .11, .34, .08, .1));
    mesh(bodyShape(TORSO, .01, .535, crease, .014, [6, 3]), white, chest); mesh(bodyShape(HIPS, .7, 1.045, null, .002, [5, 1.5]), cloth2, body);
    const wb = lathe([[.187, 1.0], [.191, 1.005], [.189, 1.05], [.184, 1.055]], 44); wb.scale(1, 1, .76); mesh(wb, cloth2, body);
    mesh(strap(Array.from({ length: 9 }, (_, i) => { const y = .03 + i * .055; const q = onBody(TORSO, 0, y, 1, .016); return q; }), .034, .004), white, chest); for (let i = 0; i < 5; i++) { const y = .075 + i * .085, q = onBody(TORSO, 0, y, 1, .021); mesh(new THREE.CylinderGeometry(.0085, .0085, .005, 12).rotateX(Math.PI / 2), button, chest, 0, y, q[2] + .001); }
    for (const s of [-1, 1]) {
      const pts = []; for (const y of [.03, .1, .18, .26, .34, .41, .46]) { const x = s * (.098 + .02 * clamp(y / .4, 0, 1)), q = onBody(TORSO, x, y, 1, .02 + .014 * hill(.1, y, .1, .34, .08, .07)); pts.push(q); } pts.push([s * .12, .522, .058], [s * .12, .538, 0], [s * .117, .522, -.058]);
      for (const y of [.46, .4, .33, .27, .21]) { const x = s * lerp(.012, .112, clamp((y - .21) / .26, 0, 1)); pts.push(onBody(TORSO, x, y, -1, .022)); } mesh(strap(pts, .036), band, chest);
      const c = onBody(TORSO, s * .098, .03, 1, .03); mesh(new RoundedBoxGeometry(.034, .05, .012, 1, .004), gold, chest, c[0], .035, c[2]); const a = onBody(TORSO, s * .106, .2, 1, .031); mesh(new RoundedBoxGeometry(.046, .026, .009, 1, .003), gold, chest, a[0], .2, a[2]).rotation.y = s * .35;
      // collar points
      const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(s * .085, .012); sh.lineTo(s * .055, -.062); sh.lineTo(s * .012, -.05); const cg = new THREE.ExtrudeGeometry(sh, { depth: .005, bevelEnabled: false }); const cp = mesh(cg, white, chest, s * .008, .572, .096); cp.rotation.set(-.5, s * .5, 0);
    }
    mesh(strap([.215, .16, .1, .03].map(y => onBody(TORSO, 0, y, -1, .022)), .036), band, chest); mesh(new RoundedBoxGeometry(.058, .05, .012, 1, .004), leather, chest, 0, .215, onBody(TORSO, 0, .215, -1, .032)[2]);
    mesh(lathe([[.112, .505], [.106, .54], [.09, .585], [.084, .585], [.086, .53]], 36, 0, 9, .32, Math.PI * 2 - .64), white, chest);
    legs = leg((L, K, s) => {
      mesh(X.tile(lathe([[.079, -.4], [.086, -.25], [.104, -.03], [.092, .07]], 26), 1.2, .6), cloth2, L); knob(.079, cloth2, K, 0, 0, .002); mesh(X.tile(lathe([[.074, -.36], [.072, -.3], [.075, -.12], [.079, .01]], 22), 1.2, .6), cloth2, K); mesh(lathe([[.072, -.368], [.079, -.365], [.08, -.325], [.074, -.32]], 22), cloth2, K);
      knob(.075, shoe, K, 0, -.385, .07, .78, .6, 1.55); mesh(new RoundedBoxGeometry(.112, .022, .27, 2, .008), plain('#120a07', { roughness: .7 }), K, 0, -.42, .055); mesh(new RoundedBoxGeometry(.1, .05, .09, 2, .015), shoe, K, 0, -.4, -.035);
    });
    arms = arm((A, E, s) => {
      knob(.083, white, A, -s * .014, -.03, 0, 1, 1.32, 1); mesh(X.tile(lathe([[.069, -.3], [.074, -.24], [.08, -.1], [.074, .02]], 22, .05, 5), 1, .5), white, A); knob(.071, white, E, 0, 0, 0); mesh(lathe([[.068, -.09], [.069, 0]], 22), white, E);
      for (let i = 0; i < 2; i++) mesh(lathe([[.066, -.125 + i * .028], [.075 + i * .002, -.12 + i * .028], [.077 + i * .002, -.095 + i * .028], [.066, -.088 + i * .028]], 24), white, E);
      mesh(lathe([[.035, -.36], [.041, -.28], [.056, -.12], [.054, -.05]], 20), skin, E); if (s > 0) { mesh(new THREE.TorusGeometry(.043, .008, 6, 22).rotateX(Math.PI / 2).scale(1, 1.6, 1), leather, E, 0, -.3, 0); mesh(new THREE.CylinderGeometry(.022, .022, .012, 18).rotateZ(Math.PI / 2), gold, E, .046, -.3, 0); } return skin;
    });
  }
  return { legs, arms };
}

// a full helm with a lit eye slit, crest and plume
function helm(X, hat) {
  const { mesh, glow, plain, M, C } = X, gold = M('metal', steel(C('met')), { map: null, roughnessMap: null, metalnessMap: null, aoMap: null, roughness: .3, envMapIntensity: 1.35 }), dark = plain('#08070b', { roughness: 1 }), trim = M('metal', X.k.met === 0 ? '#5b5d68' : '#d3a04a', { envMapIntensity: 1.5 }), plume = M('cloth', C('c1'), { side: THREE.DoubleSide }); 
  const g = lathe([[.15, -.2], [.162, -.13], [.172, -.03], [.172, .05], [.155, .115], [.1, .165], [0, .185]], 44); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i); if (z > 0 && y < .06) p.setZ(i, z + .05 * Math.exp(-Math.abs(p.getX(i)) / .07) * clamp((.06 - y) * 9, 0, 1) * (z / .17)); } g.computeVertexNormals(); } mesh(g, gold, hat, 0, -.05, 0);
  for (const s of [-1, 1]) { const b = mesh(new RoundedBoxGeometry(.1, .024, .03, 1, .006), dark, hat, s * .062, -.045, .165); b.rotation.y = s * .42; const e = mesh(new THREE.SphereGeometry(.0135, 10, 8).scale(1.6, .7, .7), glow, hat, s * .055, -.045, .184); e.castShadow = false; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) mesh(new THREE.SphereGeometry(.0058, 6, 5), dark, hat, s * (.045 + i * .02), -.12 - j * .026, .185 - i * .012 - j * .003); }
  const band = strap([[0, -.2, .21], [0, -.1, .232], [0, -.02, .196], [0, .08, .16], [0, .137, .06], [0, .142, -.03], [0, .1, -.12], [0, .0, -.174]], .024, .01); mesh(band, trim, hat); mesh(new THREE.TorusGeometry(.152, .009, 6, 40).rotateX(Math.PI / 2), trim, hat, 0, -.247, 0);
  for (let i = 0; i < 9; i++) { const t = i / 8, z = .07 - t * .15; mesh(curveTube([[0, .13, z], [0, .24 + .03 * Math.sin(t * 3), z - .03], [0, .27 - t * .05, z - .13], [0, .14 - t * .1, z - .24 - t * .03]], .026, .006, 14, 7), plume, hat); }
}
// a hard mask with lit eyes, strapped on
function maskFace(X, head) {
  const gold = X.M('metal', steel(X.C('met')), { map: null, roughnessMap: null, metalnessMap: null, aoMap: null, roughness: .36 }), { mesh, glow, plain, leather, M, C } = X, dark = plain('#08070b', { roughness: 1 }), paint = M('cloth', C('c1')); paint.normalScale.setScalar(.15);
  const g = new THREE.SphereGeometry(.166, 48, 36, 0, Math.PI, .25, 2.55), p = g.attributes.position;   // the half that faces +z
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const u = Math.abs(x); let q = z * .98; q += .034 * Math.exp(-u / .018) * hill(0, y, 0, -.01, 1, .045) + .014 * hill(u, y, .055, .062, .05, .014) - .022 * hill(u, y, .056, .022, .03, .016) + .012 * hill(u, y, .085, -.035, .035, .03); if (y < -.05) x *= 1 + (y + .05) * 1.6; p.setXYZ(i, x * .95, y * 1.22, q); }
  g.computeVertexNormals(); mesh(g, gold, head, 0, .115, .006).material.side = THREE.DoubleSide;
  for (const s of [-1, 1]) {
    const e = mesh(new THREE.SphereGeometry(.021, 12, 8).scale(1.45, .6, .5), glow, head, s * .054, .142, .149); e.rotation.z = s * .16; e.castShadow = false;
    mesh(strap([[s * .1, .235, .11], [s * .105, .18, .137], [s * .11, .1, .137], [s * .092, .02, .127]].map(q => [q[0], q[1], q[2]]), .02, .008), paint, head);
  }
  for (let i = -3; i <= 3; i++) mesh(new RoundedBoxGeometry(.007, .042, .012, 1, .002), dark, head, i * .017, .025, .158 - Math.abs(i) * .0045);
  mesh(new THREE.TorusGeometry(.152, .009, 6, 40).rotateX(Math.PI / 2).scale(.94, 1.6, 1), leather, head, 0, .15, -.004);
}
// hair: a cap that parts around the face and falls to the nape
function hairCap() {
  const g = new THREE.SphereGeometry(.163, 64, 44), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i) * 1.2, z = p.getZ(i) * 1.06; const a = Math.atan2(x, z), u = Math.abs(a);   // 0 at the nose, pi at the back
    const line = u < 1.15 ? .085 + .02 * Math.cos(a * 2.6 + .5) : lerp(.085, -.15, clamp((u - 1.15) / .5, 0, 1)), k = clamp((y - line) / .03, 0, 1);
    const w = 1 + .022 * Math.sin(a * 17 + y * 22) * k + .05 * k * hill(0, y, 0, .15, 1, .07); const r = lerp(.72, w, k * k * (3 - 2 * k)); p.setXYZ(i, x * r, y * lerp(.9, 1, k), z * r - .008);
  }
  g.computeVertexNormals(); return g;
}
const mirrored = g => { const q = g.clone().scale(-1, 1, 1), I = q.index; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i); I.setX(i, I.getX(i + 2)); I.setX(i + 2, a); } return q; };
