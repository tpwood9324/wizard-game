// ============================================================ WILD KIT: rock, earth, trees and plants the natural arenas are built from
// People and spells meet plain boxes and cylinders here like everywhere else. What is drawn over them is rough, but never by more than
// about a hand's width where anybody can reach, so nobody stands on air or shoots at rock that is not there.
// Every wild arena stands inside cliffs that go all the way round, and has ground under all of it: there is nowhere to fall.
const wildNoise = (x, y, z) => .5 * Math.sin(x * 1.7 + 1.3 * Math.sin(z * 1.1 + y * .7)) + .3 * Math.sin(z * 2.9 + 1.7 * Math.sin(x * 1.3 - y * 1.9) + 2) + .2 * Math.sin((x + z) * 5.3 + y * 4.1 + Math.sin(z * 3.7) * 2);
const ramp01 = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const DEG = Math.PI / 180;

// a sheet of rows by cols points, each [x, y, z, u, v], facing toward(x, y, z)
function sheetGeo(rows, cols, at, toward) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const [x, y, z, u, v] = at(i, j); pos.push(x, y, z); uv.push(u, v); }
  const w = cols + 1;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * w + i; idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // the middle of the sheet says whether it came out inside out
  const n = g.attributes.normal, p = g.attributes.position;
  let s = 0;
  for (let i = 0; i < p.count; i += 7) { const [a, b, c] = toward(p.getX(i), p.getY(i), p.getZ(i)); s += n.getX(i) * a + n.getY(i) * b + n.getZ(i) * c; }
  if (s < 0) { for (let i = 0; i < idx.length; i += 3) { const q = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = q; } g.setIndex(idx); g.computeVertexNormals(); }
  return g;
}

// ---- outlines seen from above, as points about .8 m apart
function thicken(pts) {
  const out = [];
  pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .8)); for (let k = 0; k < n; k++) out.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); });
  return out;
}
const roundOutline = (x, z, r) => { const n = Math.max(14, Math.round(r * 7)); return Array.from({ length: n }, (_, i) => [x + Math.sin(i / n * 6.2832) * r, z + Math.cos(i / n * 6.2832) * r]); };
function longOutline(x0, z0, x1, z1, r) {
  const a = Math.atan2(x1 - x0, z1 - z0), out = [];
  for (let i = 0; i <= 12; i++) { const q = a - Math.PI / 2 + i / 12 * Math.PI; out.push([x1 + Math.sin(q) * r, z1 + Math.cos(q) * r]); }
  for (let i = 0; i <= 12; i++) { const q = a + Math.PI / 2 + i / 12 * Math.PI; out.push([x0 + Math.sin(q) * r, z0 + Math.cos(q) * r]); }
  return thicken(out);
}

// a block of rock with this outline: rough sides that spread at the foot, and a level top of ground
function rockPrism(K, pts, y0, y1, o = {}) {
  const n = pts.length, h = y1 - y0, rows = Math.max(2, Math.ceil(h / .55));
  let area = 0;
  pts.forEach((a, i) => { const b = pts[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; });
  const s = Math.sign(area), out = pts.map((_, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; return [dz / L * s, -dx / L * s]; });
  let cx = 0, cz = 0;
  for (const p of pts) { cx += p[0] / n; cz += p[1] / n; }
  const along = [0];
  for (let i = 1; i <= n; i++) { const a = pts[i - 1], b = pts[i % n]; along.push(along[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const edge = (i, j) => {
    const p = pts[i % n], q = out[i % n], k = j / rows, y = y0 + h * k;
    if (j === rows) return [p[0] + q[0] * .05, y, p[1] + q[1] * .05];
    const foot = o.hang ? 0 : .34 * Math.pow(1 - k, 3), layer = .1 * Math.sin(y * 3.1 + 2 * wildNoise(p[0] * .3, 0, p[1] * .3)), d = clamp(foot + layer + .17 * wildNoise(p[0] * .9, y * 1.3, p[1] * .9), -.16, .42);
    return [p[0] + q[0] * d, y, p[1] + q[1] * d];
  };
  K.put(o.side || 'rock', sheetGeo(rows, n, (i, j) => { const e = edge(i, j); return [...e, along[i] / 3.6, e[1] / 3.6]; }, (x, y, z) => { let b = 0, bd = 1e9; pts.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - z); if (d < bd) { bd = d; b = i; } }); return [out[b][0], 0, out[b][1]]; }), 0, 0, 0);
  const cap = up => { const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map((p, i) => new THREE.Vector2(p[0] + out[i][0] * .06, -(p[1] + out[i][1] * .06))))).rotateX(up ? -Math.PI / 2 : Math.PI / 2), p = g.attributes.position; if (!up) { g.scale(1, 1, -1); const q = g.index.array; for (let i = 0; i < q.length; i += 3) [q[i], q[i + 1]] = [q[i + 1], q[i]]; } const u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[i * 2] = p.getX(i) / 4.6; u[i * 2 + 1] = p.getZ(i) / 4.6; } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g; };
  K.put(o.top || 'stone', cap(true), 0, y1, 0);
  if (o.hang) K.put(o.side || 'rock', cap(false), 0, y0, 0);
}

// ---- the wall of cliffs. R(a): how far out its foot is in each direction. H(a): how high it stands
const wildEdge = (rx, rz, p, wob = 1) => a => Math.pow(Math.pow(Math.abs(Math.sin(a)) / rx, p) + Math.pow(Math.abs(Math.cos(a)) / rz, p), -1 / p) + wob * (.6 * Math.sin(4 * a + 1.1) + .4 * Math.sin(6 * a + 4));
function cliffWall(K, R, H, o = {}) {
  const N = Q ? 340 : 240, M = Q ? 44 : 32, lean = o.lean ?? .1, step = o.step ?? 1.5, at = a => [Math.sin(a) * R(a), Math.cos(a) * R(a)], arc = [0];
  for (let i = 1; i <= N; i++) { const p = at((i - 1) / N * 6.2832), q = at(i / N * 6.2832); arc.push(arc[i - 1] + Math.hypot(p[0] - q[0], p[1] - q[1])); }
  // how far back the face is at height y. Close to upright where people are, then in ledges
  const back = (a, y) => {
    const r = R(a), x = Math.sin(a) * r, z = Math.cos(a) * r, up = ramp01(3, 7, y), w = wildNoise(x * .16, y * .1, z * .16), k = (y + 2.2 * w) / 5.2, f = k - Math.floor(k);
    // tall buttresses with clefts between them, broken across by ledges
    const rib = Math.pow(Math.abs(wildNoise(x * .21, y * .03, z * .21)), .7), chip = Math.floor(3 * wildNoise(x * .5, y * .16, z * .5) + 3) / 3;
    return .1 * wildNoise(x * .8, y * 1.2, z * .8) * (1 - up) + up * (y * lean + step * (Math.floor(k) + ramp01(.8, 1, f)) + 2.6 * rib + .7 * chip + .4 * wildNoise(x * 1.1, y * .9, z * 1.1));
  };
  const point = (a, y) => { const r = R(a) + back(a, y); return [Math.sin(a) * r, y, Math.cos(a) * r]; };
  K.put('rock', sheetGeo(M, N, (i, j) => { const a = i / N * 6.2832, y = -.4 + (H(a) + .4) * Math.pow(j / M, 1.15), p = point(a, y); return [...p, arc[i] / 4, y / 4]; }, (x, y, z) => [-x, 0, -z]), 0, 0, 0);
  // the land behind the rim, falling away out of sight
  const far = [0, 3, 8, 17, 30, 50];
  K.put(o.cap || 'stone', sheetGeo(far.length - 1, N, (i, j) => { const a = i / N * 6.2832, h = H(a), e = point(a, h), low = o.drop ? o.drop(a) : 0, r = Math.hypot(e[0], e[2]) + far[j] * (1 - low * .86), x = Math.sin(a) * r, z = Math.cos(a) * r; return [x, j ? h + 1.6 * wildNoise(x * .12, 0, z * .12) + (o.hills || 0) * (1 - low) * Math.sin(j / 4 * 3.14) - (j > 3 ? (j - 3) * h * .7 : 0) - low * j * 2.6 : h, z, x / 6, z / 6]; }, () => [0, 1, 0]), 0, 0, 0);
  // the solid part
  const n = 104;   // the same on every machine, whatever its graphics setting
  for (let i = 0; i < n; i++) {
    const a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832, p = at(a0), q = at(a1), dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L, s = nx * p[0] + nz * p[1] > 0 ? 1 : -1;
    W.cols.push(boxCol((p[0] + q[0]) / 2 + nx * s * 2, -3, (p[1] + q[1]) / 2 + nz * s * 2, 4, H((a0 + a1) / 2) + 24, L + 1, Math.atan2(dx, dz)));
  }
  W.cliff = { R, H, point };
}
// level ground, a little uneven to look at. bed: how deep it lies
function wildGround(K, r, o = {}) {
  const y = o.y || 0, g = new THREE.RingGeometry(o.ri || .01, r, 110, 34).rotateX(-Math.PI / 2), p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, .035 * wildNoise(x * .5, 0, z * .5)); u.setXY(i, x / 4.6, z / 4.6); }
  g.computeVertexNormals();
  K.put(o.mat || 'stone', g, 0, y, 0);
  W.cols.push(Object.assign(cylCol(0, y - 3, 0, r, 3, o.ri || 0), { floor: true }));
}
// a box of level ground, for arenas with water running through them
function wildSlab(K, x, z, w, d, y = 0, mat = 'stone') {
  const g = new THREE.PlaneGeometry(w, d, Math.ceil(w / 2), Math.ceil(d / 2)).rotateX(-Math.PI / 2), p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const X = p.getX(i) + x, Z = p.getZ(i) + z; p.setY(i, .035 * wildNoise(X * .5, 0, Z * .5)); u.setXY(i, X / 4.6, Z / 4.6); }
  g.computeVertexNormals();
  K.put(mat, g, x, y, z);
  W.cols.push(Object.assign(boxCol(x, y - 3, z, w, 3, d), { floor: true }));
}
// still water to wade through. r for a round one, or w and d
function wildWater(x, y, z, o) {
  const m = new THREE.Mesh((o.r ? new THREE.CircleGeometry(o.r, 72) : new THREE.PlaneGeometry(o.w, o.d)).rotateX(-Math.PI / 2), poolMat(1, 0));
  m.position.set(x, y, z);
  m.renderOrder = 4;
  W.root.add(m);
  addPool(o.r ? { x, z, hx: o.r, hz: o.r, r: o.r, level: () => y } : { x, z, hx: o.w / 2, hz: o.d / 2, level: () => y });
}

// ---- trees
// a great trunk with roots that spread. solid from the ground to its top
function trunk(K, x, z, r, h, o = {}) {
  const N = 26, M = 16, y0 = o.y || 0, f = Math.round(4 + r), t = x * 1.3 + z;
  K.put('bark', sheetGeo(M, N, (i, j) => { const a = i / N * 6.2832, k = j / M, y = h * k * k, root = Math.exp(-y * 1.3 / r) * (.1 + .3 * Math.pow(.5 + .5 * Math.sin(a * f + t), 2)), q = r * (1 - .32 * k * k) * (1 + root + .035 * Math.sin(a * 9 + y * .5 + t) + .02 * wildNoise(a * 3, y, t)); return [x + Math.sin(a) * q, y0 + y - .1, z + Math.cos(a) * q, i / N * Math.max(2, Math.round(r * 2.4)), y / 2.6]; }, (X, Y, Z) => [X - x, 0, Z - z]), 0, 0, 0);
  W.cols.push(cylCol(x, y0, z, r * 1.16, Math.min(1, h)), cylCol(x, y0 + 1, z, r * .98, h - 1));
}
// a trunk lying down, or leaning. Its axis runs from a to b. No solid part of its own
function lyingTrunk(K, a, b, r, o = {}) {
  const A = v3(...a), D = v3(...b).sub(A), L = D.length(), N = 22, M = Math.ceil(L / .8), F = D.clone().normalize(), S = v3(F.z, 0, -F.x).normalize(), U = v3().crossVectors(F, S);
  const skin = (q, inner) => K.put(inner ? 'wood' : 'bark', sheetGeo(M, N, (i, j) => { const w = i / N * 6.2832, k = j / M, e = q * (1 + (inner ? .02 : .04) * Math.sin(w * 7 + k * L * .6 + a[0]) + .03 * wildNoise(k * L * .5, w, a[2])), c = Math.sin(w) * e, s = Math.cos(w) * e; return [A.x + D.x * k + S.x * c + U.x * s, A.y + D.y * k + S.y * c + U.y * s, A.z + D.z * k + S.z * c + U.z * s, i / N * Math.max(2, Math.round(r * 2.4)), k * L / 2.6]; }, (X, Y, Z) => { const k = ((X - A.x) * F.x + (Y - A.y) * F.y + (Z - A.z) * F.z), g = inner ? -1 : 1; return [g * (X - A.x - F.x * k), g * (Y - A.y - F.y * k), g * (Z - A.z - F.z * k)]; }), 0, 0, 0);
  skin(r);
  if (o.hollow) skin(r - o.hollow, true);
  for (const k of [0, 1]) {
    const g = o.hollow ? new THREE.RingGeometry(r - o.hollow, r * 1.02, 26) : new THREE.CircleGeometry(r * 1.02, 26), m = new THREE.Matrix4().makeBasis(S, U, v3().crossVectors(S, U));
    g.applyMatrix4(m);
    const n = g.attributes.normal, d = n.getX(0) * F.x + n.getY(0) * F.y + n.getZ(0) * F.z, w = g.toNonIndexed();
    if (d > 0 === (k === 0)) { w.scale(1, 1, 1); const p = w.attributes.position, q = w.attributes.normal; for (let i = 0; i < p.count; i += 3) { const s = [p.getX(i), p.getY(i), p.getZ(i)]; p.setXYZ(i, p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)); p.setXYZ(i + 1, ...s); } for (let i = 0; i < q.count; i++) q.setXYZ(i, -q.getX(i), -q.getY(i), -q.getZ(i)); }
    K.put('wood', w, A.x + D.x * k, A.y + D.y * k, A.z + D.z * k);
  }
}
// leaves in clumps. L: [x, y, z, how wide, how flat]. They are drawn all at once, so a whole forest costs one draw
function leafClumps(L, o = {}) {
  if (!L.length) return;
  const per = [24, 48, 80, 120][Q], im = new THREE.InstancedMesh(hedgeLeafGeo(o.size || 1.25, o.wide || .42), leafSkin(), L.length * per), R = seeded(31 + L.length), e = new THREE.Euler(), c = new THREE.Color(), [h, s, l] = o.hue || [.28, .5, .2];
  let k = 0;
  for (const [x, y, z, r, flat = .5] of L) for (let i = 0; i < per; i++) {
    const a = R() * 6.2832, v = R() * 2 - 1, q = Math.sqrt(1 - v * v), d = r * (.45 + .55 * Math.sqrt(R()));
    e.set(-1.2 + R() * 1.1, a + R() - .5, R() * .8 - .4, 'YXZ');
    im.setMatrixAt(k, _m.compose(_a.set(x + Math.cos(a) * q * d, y + v * d * flat, z + Math.sin(a) * q * d), _q.setFromEuler(e), _s.setScalar((.7 + R() * .8) * (Q ? 1 : 1.3) * Math.min(1, .22 + r * .3))));
    im.setColorAt(k++, c.setHSL(h + (R() - .5) * .06, s, l * (.6 + .5 * (v * .5 + .5) + R() * .5)));
  }
  im.castShadow = im.receiveShadow = true;
  im.computeBoundingSphere();
  W.root.add(stillShadow(im));
}
const leafSkin = () => W.mats.leafSkin || (W.mats.leafSkin = thin(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, vertexColors: true, roughness: .55, envMapIntensity: .4 }), [.7, 1, .3], 'leaf'));
// a frond: a bent rib with leaflets down both sides, lying along +z
function frondGeo(L, wide, bend, n, col = 1) {
  const pos = [], cl = [], idx = [], at = k => [0, Math.sin(k * 1.5) * L * .42 * (1 - k * bend), L * k * (1 - .18 * k)];
  const tri = (a, b, c, s) => { const i = pos.length / 3; pos.push(...a, ...b, ...c); cl.push(.62 * s, .62 * s, .62 * s, .62 * s, .62 * s, .62 * s, 1.15 * s, 1.15 * s, 1.15 * s); idx.push(i, i + 1, i + 2); };
  for (let i = 0; i < n; i++) { const k = (i + .6) / n, a = at(k), b = at(Math.min(1, k + 1.15 / n)), w = wide * Math.sin(Math.min(1, k * 1.25 + .16) * 3.05) + .04; for (const s of [-1, 1]) tri(a, b, [s * w, b[1] - w * .32, b[2] + w * .42], col * (.8 + .4 * k)); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const tuftGeo = (count, L, wide, bend, n, tilt) => mergeGeometries(Array.from({ length: count }, (_, i) => frondGeo(L * (.8 + .4 * ((i * 7) % 5) / 5), wide, bend, n).rotateX(-tilt - .22 * (i % 3)).rotateY(i / count * 6.2832 + (i % 2) * .3)));
function plantAt(geo, spots, o = {}) {
  if (!spots.length) return;
  const im = new THREE.InstancedMesh(geo, leafSkin(), spots.length), e = new THREE.Euler(), c = new THREE.Color(), R = seeded(9 + spots.length), [h, s, l] = o.hue || [.28, .5, .3];
  spots.forEach(([x, y, z, k = 1, yaw], i) => { e.set((R() - .5) * .2, yaw ?? R() * 6.2832, (R() - .5) * .2); im.setMatrixAt(i, _m.compose(_a.set(x, y - .03, z), _q.setFromEuler(e), _s.setScalar(k))); im.setColorAt(i, c.setHSL(h + (R() - .5) * .05, s, l * (.75 + R() * .5))); });
  im.castShadow = !!o.shadow;
  im.receiveShadow = true;
  im.computeBoundingSphere();
  W.root.add(o.shadow ? stillShadow(im) : im);
}
// places on open ground close to rock and trees, where plants would grow. deep: how low the ground may be
function growSpots(n, r, o = {}) {
  const R = seeded(o.seed || 5), out = [];
  for (let i = 0; i < n * 14 && out.length < n; i++) {
    const a = R() * 6.2832, q = Math.sqrt(R()) * r, x = Math.sin(a) * q, z = Math.cos(a) * q, y = groundAt(x, z, 9, .02);
    if (y < -.1 || q > W.cliff.R(a) - .3) continue;
    let edge = q > W.cliff.R(a) - 2.4, bad = false;
    for (const c of W.cols) { if (c.y0 > y + .3 || c.y1 < y + .4) continue; if (inside(c, x, z, .1)) bad = true; else if (inside(c, x, z, 1)) edge = true; }
    if (bad || (!edge && R() > (o.open ?? .12))) continue;
    if (W.havens.some(H => Math.abs(x - H.x) < H.hx + 1.6 && Math.abs(z - H.z) < H.hz + 2.6) || W.bases.some(b => b && Math.hypot(b.x - x, b.z - z) < 2.4) || W.pads.some(p => Math.hypot(p.p.x - x, p.p.z - z) < 1.6) || W.packs.some(p => Math.hypot(p.p.x - x, p.p.z - z) < 1.2)) continue;
    out.push([x, y, z, .7 + R() * .6]);
  }
  return out;
}
// growing on top of the cliffs: [x, y, z] of n places behind the rim
function rimSpots(n, seed = 3, from = 1.5, to = 12) {
  const R = seeded(seed), out = [];
  for (let i = 0; i < n; i++) { const a = (i + R() * .8) / n * 6.2832, h = W.cliff.H(a), e = W.cliff.point(a, h), r = Math.hypot(e[0], e[2]) + lerp(from, to, R()); out.push([Math.sin(a) * r, h - .3, Math.cos(a) * r, .7 + R() * .7]); }
  return out;
}
// a pine: tiers of drooping, ragged branches. snow: how much of it lies on them
function pineGeo(snow) {
  const pos = [], col = [], tiers = 8, n = 22;
  const tri = (a, b, c, k) => { pos.push(...a, ...b, ...c); for (const w of k) col.push(lerp(.13, 1, w), lerp(.24, 1.04, w), lerp(.19, 1.12, w)); };
  for (let i = 0; i < tiers; i++) {
    const k = i / tiers, r = 1.95 * Math.pow(1 - k, .8) + .12, y = 1.1 + i * .88, up = [0, y + 1.35, 0], rim = [];
    for (let j = 0; j < n; j++) { const a = j / n * 6.2832 + i * .7, q = r * (j % 2 ? .62 : 1) * (1 + .13 * Math.sin(j * 5 + i * 3)); rim.push([Math.sin(a) * q, y - (j % 2 ? 0 : .3 + r * .1), Math.cos(a) * q]); }
    for (let j = 0; j < n; j++) { const a = rim[j], b = rim[(j + 1) % n], w = snow * (.55 + .45 * Math.sin(j * 2.3 + i)); tri(up, a, b, [snow * .35, j % 2 ? w * .5 : w, j % 2 ? w : w * .5]); tri([0, y + .35, 0], b, a, [0, 0, 0]); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}
// a vine that hangs from high up, with leaves
function vines(K, L) {
  const clumps = [];
  for (const [x, y, z, len] of L) { K.put('bark', curveTube([[0, 0, 0], [.25, -len * .35, .1], [-.15, -len * .7, -.1], [.1, -len, .05]], .05, .025, 10, 5), x, y, z); for (let i = 1; i < 6; i++) clumps.push([x + .15 * Math.sin(i * 2), y - len * i / 5.4, z, .34, 1.7]); }
  return clumps;
}

// ---- one team's half: everything above, turned about the middle
function wildSide(K, m) {
  const S = side(K, m), turn = pts => m > 0 ? pts : pts.map(([x, z]) => [-x, -z]);
  // a round table of rock you can stand on
  S.mesa = (x, z, r, h, o) => { rockPrism(K, turn(roundOutline(x, z, r)), 0, h, o); W.cols.push(cylCol(m * x, 0, m * z, r, h)); };
  // a long ledge with round ends
  S.ledge = (x0, z0, x1, z1, r, h, o) => {
    rockPrism(K, turn(longOutline(x0, z0, x1, z1, r)), 0, h, o);
    const L = Math.hypot(x1 - x0, z1 - z0);
    W.cols.push(boxCol(m * (x0 + x1) / 2, 0, m * (z0 + z1) / 2, r * 2, h, L, Math.atan2(x1 - x0, z1 - z0)), cylCol(m * x0, 0, m * z0, r, h), cylCol(m * x1, 0, m * z1, r, h));
  };
  // the roof of a cave: like a ledge, but with air under it
  S.roof = (x0, z0, x1, z1, r, y0, y1) => {
    rockPrism(K, turn(longOutline(x0, z0, x1, z1, r)), y0, y1, { hang: true });
    W.cols.push(boxCol(m * (x0 + x1) / 2, y0, m * (z0 + z1) / 2, r * 2, y1 - y0, Math.hypot(x1 - x0, z1 - z0), Math.atan2(x1 - x0, z1 - z0)), cylCol(m * x0, y0, m * z0, r, y1 - y0), cylCol(m * x1, y0, m * z1, r, y1 - y0));
  };
  // a path of earth climbing from (x0, z0) to (x1, z1). Feet go up it in steps too small to see
  S.trail = (x0, z0, x1, z1, y0, y1, w = 4) => {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round((y1 - y0) / .2)), yaw = Math.atan2(x1 - x0, z1 - z0), dx = (x1 - x0) / L, dz = (z1 - z0) / L, M = Math.ceil(L / .7);
    for (let i = 0; i < n; i++) { const k = (i + .5) / n; W.cols.push(boxCol(m * lerp(x0, x1, k), 0, m * lerp(z0, z1, k), w, y0 + (i + .5) * (y1 - y0) / n + .03, L / n + .03, yaw)); }
    const at = (k, q, y) => [m * (x0 + dx * L * k + dz * q), y, m * (z0 + dz * L * k - dx * q)], h = k => lerp(y0, y1, k);
    K.put('stone', sheetGeo(M, 6, (i, j) => { const q = (i / 6 - .5) * w, p = at(j / M, q, h(j / M) + (i % 6 ? .03 * wildNoise(j * .6, i, x0) : 0)); return [...p, p[0] / 4.6, p[2] / 4.6]; }, () => [0, 1, 0]), 0, 0, 0);
    for (const s of [-1, 1]) K.put('rock', sheetGeo(8, M, (i, j) => { const k = i / M, u = j / 8, e = j === 8 ? 0 : .28 * Math.pow(1 - u, 2) + .12 * wildNoise(k * L, u * 3, x0 + s), p = at(k, s * (w / 2 + e), h(k) * u - .05 * (1 - u)); return [...p, k * L / 3.6, p[1] / 3.6]; }, () => [m * s * dz, 0, -m * s * dx]), 0, 0, 0);
  };
  // boulders. low: to crouch behind. Otherwise tall enough to stand behind
  S.boulder = (x, z, w, d, h, yaw = 0, y = 0) => {
    const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position, u = new Float32Array(p.count * 2), t = x * 3 + z;
    for (let i = 0; i < p.count; i++) {
      let a = p.getX(i), b = p.getY(i), c = p.getZ(i);
      const e = Math.pow(Math.pow(Math.abs(a), 3.4) + Math.pow(Math.abs(b), 3.4) + Math.pow(Math.abs(c), 3.4), -1 / 3.4), k = e * (1 + .07 * wildNoise(a * 2.2 + t, b * 2.2, c * 2.2) + .03 * Math.sin(b * 9 + a * 4 + t));
      a *= k; b *= k; c *= k;
      p.setXYZ(i, a * w / 2 * 1.06, (b * .64 + .36) * h * 1.03, c * d / 2 * 1.06);
    }
    g.computeVertexNormals();
    for (let i = 0; i < p.count; i++) { u[i * 2] = (p.getX(i) + p.getZ(i) * .7) / 3.2; u[i * 2 + 1] = (p.getY(i) + p.getZ(i) * .5) / 3.2; }
    g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
    K.put('rock', g, m * x, y, m * z, yaw + S.flip);
    W.cols.push(boxCol(m * x, y, m * z, w * .97, h, d * .97, yaw));
  };
  S.lowRock = (x, z, w, d, yaw = 0, y = 0) => S.boulder(x, z, w, d, 1.25, yaw, y);
  S.tallRock = (x, z, w, d, yaw = 0, y = 0, h = 2.8) => S.boulder(x, z, w, d, h, yaw, y);
  S.trunk = (x, z, r, h, o) => trunk(K, m * x, m * z, r, h, o);
  // a fallen tree to crouch behind
  S.log = (x, z, L, r, yaw) => { const s = Math.sin(yaw) * L / 2, c = Math.cos(yaw) * L / 2; lyingTrunk(K, [m * (x - s), r * .86, m * (z - c)], [m * (x + s), r * .86, m * (z + c)], r); W.cols.push(boxCol(m * x, 0, m * z, r * 1.7, r * 1.8, L, yaw)); };
  // a hollow one: walk through it, or along the top of it. r is the outside
  S.hollow = (x, z, L, r, yaw) => {
    const s = Math.sin(yaw), c = Math.cos(yaw), t = .45, y = r - t - .08, top = y + r;
    lyingTrunk(K, [m * (x - s * L / 2), y, m * (z - c * L / 2)], [m * (x + s * L / 2), y, m * (z + c * L / 2)], r, { hollow: t });
    for (const q of [-1, 1]) W.cols.push(boxCol(m * (x + c * q * (r - t * .7)), 0, m * (z - s * q * (r - t * .7)), t * 1.3, top - 1, L, yaw));
    W.cols.push(boxCol(m * x, top - t - .45, m * z, r * 1.15, t + .43, L, yaw), boxCol(m * x, top - t - .75, m * z, r * 1.72, t + .25, L, yaw));
    return top;
  };
  // two slim trunks side by side, for crossing from one height to another
  S.crossing = (a, b) => {
    const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), px = dz / L * .58, pz = -dx / L * .58, r = .6, dy = b[1] - a[1], n = Math.max(1, Math.ceil(Math.abs(dy) / .2)), yaw = Math.atan2(dx, dz);
    for (const s of [-1, 1]) lyingTrunk(K, [m * (a[0] + px * s), a[1] - r + .03, m * (a[2] + pz * s)], [m * (b[0] + px * s), b[1] - r + .03, m * (b[2] + pz * s)], r);
    for (let i = 0; i < n; i++) { const k = (i + .5) / n, y = a[1] + dy * k; W.cols.push(boxCol(m * (a[0] + dx * k), y - 1.05, m * (a[2] + dz * k), 2.35, 1.05, L / n + .05, yaw)); }
  };
  // a bridge of living rock, thick at its ends and thin in the middle
  S.arch = (a, b, y, w, thick = 2.6, thin = 1) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, yaw = Math.atan2(dx, dz), M = Math.ceil(L / .7), T0 = k => lerp(thin, thick, Math.pow(Math.abs(k * 2 - 1), 2.2)), at = (k, q, h) => [m * (a[0] + dx * k + uz * q), h, m * (a[1] + dz * k - ux * q)];
    const n = Math.ceil(L / 2);
    for (let i = 0; i < n; i++) { const k = (i + .5) / n, t = T0(k); W.cols.push(boxCol(m * (a[0] + dx * k), y - t, m * (a[1] + dz * k), w, t, L / n + .02, yaw)); }
    K.put('stone', sheetGeo(M, 5, (i, j) => { const p = at(j / M, (i / 5 - .5) * w, y + .02); return [...p, p[0] / 4.6, p[2] / 4.6]; }, () => [0, 1, 0]), 0, 0, 0);
    K.put('rock', sheetGeo(M, 14, (i, j) => { const k = j / M, t = T0(k), u = i / 14, e = u * Math.PI, side = Math.cos(e), q = Math.sign(side) * Math.pow(Math.abs(side), .5) * w / 2, h = y - Math.pow(Math.sin(e), .6) * t, g = (i % 14 ? .13 : 0) * wildNoise(k * L * .8, h, q), p = at(k, q * (1 + g * .3), h - g * Math.sin(e) + .02); return [...p, k * L / 3.6, u * (w + t * 2) / 3.6]; }, (X, Y, Z) => { const k = ((m * X - a[0]) * ux + (m * Z - a[1]) * uz); return [X - m * (a[0] + ux * k), Y - y + .3, Z - m * (a[1] + uz * k)]; }), 0, 0, 0);
  };
  // a spawn room set into the wild: on the ground, with boulders against its sides. flag: how far in front of it the flag stands
  S.den = (z, flag = 7.2, w = 15) => {
    havenRoom(S, z, 0, w, 6.6);
    W.bases[S.t] = v3(0, 0, m * (z - 3.3 - flag));
    for (const s of [-1, 1]) { S.boulder(s * (w / 2 + .5), z - 2.5, 1.7, 1.5, 1.6, .3); S.boulder(s * (w / 2 + .6), z + 3.9, 2.4, 2, 3.4, -.2); S.fire(s * 4.6, 0, z - 5, 1); }
    S.boulder(0, z + 4.3, 9, 1.8, 3.2, .04);
  };
  return S;
}
const wildHalves = (K, f) => { f(wildSide(K, 1)); f(wildSide(K, -1)); };
// ledges and paths that follow a round wall. Angles in degrees from +z, toward +x
function arcLedge(K, r0, r1, a0, a1, y) {
  const n = Math.ceil((a1 - a0) * DEG * r1 / 1.6), pts = [];
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n) * DEG; pts.push([Math.sin(a) * r1, Math.cos(a) * r1]); }
  for (let i = n; i >= 0; i--) { const a = lerp(a0, a1, i / n) * DEG; pts.push([Math.sin(a) * r0, Math.cos(a) * r0]); }
  rockPrism(K, thicken(pts), 0, y);
  const k = Math.ceil((a1 - a0) / 5);
  for (let i = 0; i < k; i++) { const a = lerp(a0, a1, (i + .5) / k) * DEG, r = (r0 + r1) / 2; W.cols.push(boxCol(Math.sin(a) * r, 0, Math.cos(a) * r, (a1 - a0) * DEG / k * r0 + .35, y, r1 - r0, a)); }
}
function arcTrail(K, r, a0, a1, y0, y1, w) {
  const n = Math.round((y1 - y0) / .2), L = Math.abs(a1 - a0) * DEG * r, M = Math.ceil(L / .6), at = (k, q, y) => { const a = lerp(a0, a1, k) * DEG; return [Math.sin(a) * (r + q), y, Math.cos(a) * (r + q)]; };
  for (let i = 0; i < n; i++) { const k = (i + .5) / n, a = lerp(a0, a1, k) * DEG; W.cols.push(boxCol(Math.sin(a) * r, 0, Math.cos(a) * r, L / n * (r + w / 2) / r + .04, y0 + (i + .5) * (y1 - y0) / n + .03, w, a)); }
  K.put('stone', sheetGeo(M, 6, (i, j) => { const p = at(j / M, (i / 6 - .5) * w, lerp(y0, y1, j / M) + (i % 6 ? .03 * wildNoise(j * .6, i, r) : 0)); return [...p, p[0] / 4.6, p[2] / 4.6]; }, () => [0, 1, 0]), 0, 0, 0);
  for (const s of [-1, 1]) K.put('rock', sheetGeo(8, M, (i, j) => { const k = i / M, u = j / 8, e = j === 8 ? 0 : .28 * Math.pow(1 - u, 2) + .12 * wildNoise(k * L, u * 3, r + s), p = at(k, s * (w / 2 + e), lerp(y0, y1, k) * u - .05 * (1 - u)); return [...p, k * L / 3.6, p[1] / 3.6]; }, (x, y, z) => [s * x, 0, s * z]), 0, 0, 0);
}
