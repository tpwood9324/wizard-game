// ============================================================ MAP KIT: pieces the later arenas are built from
// side(K, m) gives one team's half. Write every piece once, for the team at +z, and the other half comes out turned about the middle.
function side(K, m) {
  const t = m > 0 ? 0 : 1, flip = m > 0 ? 0 : Math.PI, S = { m, t, flip };
  S.box = (x, y, z, w, h, d, yaw = 0, mat = 'block', o) => K.box(m * x, y, m * z, w, h, d, yaw, mat, o);
  S.deck = (x, y, z, w, d, mat = 'marble', yaw = 0) => K.box(m * x, y - .4, m * z, w, .4, d, yaw, mat);   // a thin floor whose top is at y
  S.plat = (x, y, z, w, h, d, mat = 'block', lip = 'marble') => { K.box(m * x, y, m * z, w, h, d, 0, mat); K.box(m * x, y + h - .3, m * z, w + .3, .22, d + .3, 0, lip, { ghost: 1 }); };
  S.stairs = (x, y, z, yaw, w, n, run) => K.stairs(m * x, y, m * z, yaw + flip, w, n, run);
  S.col = (x, y, z, h, broken = false) => K.column(m * x, y, m * z, h, broken);
  S.cyl = (x, y, z, r, h, mat, o) => K.cyl(m * x, y, m * z, r, h, mat, o);
  S.pack = (x, y, z) => K.pack(m * x, y, m * z);
  S.fire = (x, y, z, s) => K.brazier(m * x, y, m * z, s);
  S.banner = (x, y, z, h, yaw = Math.PI) => K.banner(m * x, y, m * z, yaw + flip, t, h);
  S.low = (x, z, w, d, yaw = 0, y = 0, mat = 'marble') => K.box(m * x, y, m * z, w, 1.25, d, yaw, mat);   // cover to crouch behind
  S.wall = (x, z, w, d, yaw = 0, y = 0, h = 2.7, mat = 'block') => K.box(m * x, y, m * z, w, h, d, yaw, mat);   // cover to stand behind
  S.rail = (x, y, z, w, d, mat = 'marble') => K.box(m * x, y, m * z, w, .95, d, 0, mat);
  S.rubble = (x, y, z, n, sp) => K.rubble(m * x, y, m * z, n, sp);
  S.put = (mat, g, x, y, z, yaw = 0) => K.put(mat, g, m * x, y, m * z, yaw + flip);
  S.slab = (g, y, z, mat = 'rock') => K.put(mat, K.boxUV(g), 0, y, m * z, flip);   // a shape made for the half at +z
  S.vent = (x, y, z, up) => vent(m * x, y, m * z, up);
  S.lift = (x, z, y0, y1, w, d, per, off, mat) => lift(K, m * x, m * z, y0, y1, w, d, per, off, mat);
  S.ferry = (a, b, w, d, per, off, mat, items) => ferry(K, [m * a[0], a[1], m * a[2]], [m * b[0], b[1], m * b[2]], w, d, per, off, mat, items);
  S.current = (x, y, z, w, h, d, vx, vz) => current(m * x, y, m * z, w, h, d, m * vx, m * vz);
  S.belt = (x, y, z, w, d, vx, vz) => belt(K, m * x, y, m * z, w, d, m * vx, m * vz);
  S.isle = (x, z, r, h = 18, y = 0) => { K.cyl(m * x, y - 3, m * z, r, 3, 'stone', { seg: 72 }); if (!y) W.cols[W.cols.length - 1].floor = true; rootRock(K, m * x, y, m * z, r, h); };
  // a level bridge, or a stepped one, between two points
  S.span = (x0, z0, x1, z1, y, w = 4, mat = 'marble', rails = true) => { const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, c = Math.cos(yaw), s = Math.sin(yaw); K.box(m * cx, y - .5, m * cz, w, .5, L, yaw, mat); if (rails) for (const a of [-1, 1]) for (const q of [-.29, .29]) K.box(m * (cx + c * a * (w / 2 - .18) + s * q * L), y, m * (cz - s * a * (w / 2 - .18) + c * q * L), .32, .9, L * .26, yaw, mat); };
  S.ramp = (x0, z0, x1, z1, y0, y1, w = 4) => { const n = Math.round((y1 - y0) / .4), L = Math.hypot(x1 - x0, z1 - z0); K.stairs(m * x0, y0, m * z0, Math.atan2(x1 - x0, z1 - z0) + flip, w, n, L / n); };
  // where a team starts: a low stage with a wall behind it, and on it the spawn room (see 57_rooms.js). The flag stands outside, in front.
  // flag: where, if not straight ahead. room: false leaves the stage open
  S.home = (z, y = 0, o = {}) => {
    const room = o.room !== false, w = o.w || 22, h = 1.2, top = y + h, mat = o.mat || 'block', lip = o.lip || 'marble';
    const back = z + (o.d || 7.6) / 2, d = room ? Math.max(6.4, o.d || 7.6) : o.d || 7.6, rw = Math.min(15, w);
    z = back - d / 2;
    S.plat(0, y, z, w, h, d, mat, lip);
    S.stairs(0, y, z - d / 2 - 2.1, 0, Math.max(room ? 6.8 : 0, w * .4), 3);
    for (const s of [-1, 1]) S.stairs(s * (w / 2 + 2.1), y, z + 1, -s * Math.PI / 2, 4, 3);
    if (o.wall !== 0) {
      const H = o.wall || 5.4;
      S.box(0, y, back + .6, w + 3, H, 1.2, 0, mat);
      S.box(0, y + H - .1, back + .6, w + 3.4, .35, 1.6, 0, lip, { ghost: 1 });
      if (!room) for (const s of [-1, 1]) S.banner(s * w * .24, y + H - .3, back - .1, H * .7);
    }
    for (const s of [-1, 1]) {
      if (o.colH !== 0 && (!room || w / 2 - 1 > rw / 2 + 1)) S.col(s * (w / 2 - 1), top, back - 1, o.colH || 4.4);
      if (room) S.fire(s * (Math.max(6.8, w * .4) / 2 + .8), y, z - d / 2 - 1, 1);
      else S.fire(s * (w * .2 + 1.1), top, z - d / 2 + .8, 1);
    }
    if (room) {
      havenRoom(S, z, top, rw, d);
      const f = o.flag || [0, y, z - d / 2 - 5.2];
      W.bases[t] = v3(m * f[0], f[1], m * f[2]);
      return;
    }
    for (const r of [.3, Math.min(2.3, d / 2 - .8)]) for (let i = 0; i < 5; i++) W.spawns[t].push(v3(m * (i - 2) * w * .16, top, m * (z + r)));
    W.bases[t] = v3(0, top, m * (z - d / 2 + 1.9));
  };
  return S;
}
// both halves at once
const halves = (K, f) => { f(side(K, 1)); f(side(K, -1)); };
// a flat ring of ground, with walls inside and out
function ringLand(K, y, bot, ri, r, mat = 'stone', wall = 'rock') {
  K.put(mat, K.boxUV(new THREE.RingGeometry(ri, r, 96, 5).rotateX(-Math.PI / 2)), 0, y, 0); const a = new THREE.CylinderGeometry(ri, ri, y - bot, 72, 2, true).toNonIndexed(), p = a.attributes.position; a.scale(-1, 1, 1); { const n = a.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -p.getX(i) / ri, 0, -p.getZ(i) / ri); }
  K.put(wall, K.boxUV(a), 0, (y + bot) / 2, 0); K.put(wall, K.boxUV(new THREE.CylinderGeometry(r, r, y - bot, 96, 2, true).toNonIndexed()), 0, (y + bot) / 2, 0); W.cols.push(cylCol(0, bot, 0, r, y - bot, ri));
  const n = Math.max(16, Math.round(ri * 1.8)); for (let i = 0; i < n; i++) { const a = (i + .5) / n * 6.2832; W.cols.push(boxCol(Math.sin(a) * (ri + .62), bot, Math.cos(a) * (ri + .62), 6.2832 * ri / n + .5, y - bot - .02, 1.2, a)); }   // the inner wall, which stops people and spells
}
// a thin round walkway, top at y
function ringDeck(K, y, ri, r, mat = 'marble', cx = 0, cz = 0) {
  const sh = new THREE.Shape(); sh.absarc(0, 0, r, 0, Math.PI * 2); const ho = new THREE.Path(); ho.absarc(0, 0, ri, 0, Math.PI * 2, true); sh.holes.push(ho); K.put(mat, K.boxUV(new THREE.ExtrudeGeometry(sh, { depth: .36, bevelEnabled: true, bevelSize: .05, bevelThickness: .04, bevelSegments: 2, curveSegments: 72 }).rotateX(-Math.PI / 2)), cx, y - .4, cz);
  W.cols.push(cylCol(cx, y - .4, cz, r, .4, ri)); for (const q of [ri, r]) K.put('metal', new THREE.TorusGeometry(q, .09, 8, 80).rotateX(Math.PI / 2), cx, y - .02, cz);
}
// rock hanging under a round island
function rootRock(K, x, y, z, r, h) {
  const g = new THREE.CylinderGeometry(r * .99, r * .16, h, 40, 9, true), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const t = .5 - p.getY(i) / h, a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + (t > .02 ? .11 * Math.sin(a * 5 + t * 8 + x) + .08 * Math.sin(a * 11 - t * 13) : 0); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); if (t > .1) p.setY(i, p.getY(i) - 2.4 * Math.abs(Math.sin(a * 4 + x))); u.setXY(i, u.getX(i) * Math.max(6, Math.round(r)), u.getY(i) * 3); } g.computeVertexNormals(); K.put('rock', g, x, y - 2.9 - h / 2, z);
}
// ---- solid parts for shapes that are not a plain box or cylinder, built from a few slices each
// a cone roof standing on y. hollow: a thin shell, open underneath
function coneCols(x, y, z, r, h, hollow = false) { const n = Math.ceil(h / .9), s = h / n; for (let i = 0; i < n; i++) { const R = r * (1 - (i + .5) / n), ri = R - r / n - .3; W.cols.push(cylCol(x, y + i * s, z, R, s, hollow && ri > .5 ? ri : 0)); } }
// a four-sided roof, square to the map. r is the radius the cone was drawn with
function pyramidCols(x, y, z, r, h) { const n = Math.ceil(h / .9), s = h / n; for (let i = 0; i < n; i++) { const w = r * 1.4142 * (1 - (i + .5) / n); W.cols.push(boxCol(x, y + i * s, z, w, s, w)); } }
// a leaning pole from (x0, y0, z0) up to (x1, y1, z1)
function leanCols(x0, y0, z0, x1, y1, z1, r) { const n = Math.ceil(Math.max((y1 - y0) / .7, Math.hypot(x1 - x0, z1 - z0) / .5, 1)), s = (y1 - y0) / n; for (let i = 0; i < n; i++) { const t = (i + .5) / n; W.cols.push(cylCol(lerp(x0, x1, t), y0 + i * s, lerp(z0, z1, t), r, s)); } }
// ---- scenery
// a clump of crystals
function crystals(K, x, y, z, s, n = 5, solid = true) { const R = seeded(Math.round(x * 31 + z * 17 + 400)); for (let i = 0; i < n; i++) { const a = R() * 6.283, d = i ? s * (.35 + R() * .5) : 0, h = s * (i ? .8 + R() * 1.1 : 2.6), w = s * (i ? .2 + R() * .14 : .42), g = mergeGeometries([new THREE.CylinderGeometry(w * .82, w, h, 6, 1).toNonIndexed(), new THREE.ConeGeometry(w * .82, h * .34, 6, 1).toNonIndexed().translate(0, h * .67, 0)]); g.translate(0, h / 2, 0); if (i) { const lean = .25 + R() * .5, L = h * 1.15, o = Math.sin(lean) * L; g.rotateZ(-lean); g.rotateY(-a); if (solid) leanCols(x + Math.cos(a) * d, y - .15, z + Math.sin(a) * d, x + Math.cos(a) * (d + o), y - .15 + Math.cos(lean) * L, z + Math.sin(a) * (d + o), w * .85); } g.computeVertexNormals(); K.put('gem', g, x + Math.cos(a) * d, y - .15, z + Math.sin(a) * d); } if (solid) W.cols.push(cylCol(x, y, z, s * .55, s * 2.6), cylCol(x, y + s * 2.6, z, s * .22, s * .6)); }
// a snow-topped pine
function pine(K, x, y, z, s) { K.put('wood', new THREE.CylinderGeometry(.16 * s, .3 * s, 2 * s, 8), x, y + s, z); for (let i = 0; i < 4; i++) K.put('hedge', new THREE.ConeGeometry((1.7 - i * .36) * s, 1.9 * s, 11, 1), x, y + (2 + i * 1.05) * s, z, i); W.cols.push(cylCol(x, y, z, .4 * s, 3 * s)); for (let i = 0; i < 4; i++) W.cols.push(cylCol(x, y + (1.05 + i * 1.05) * s, z, (1.7 - i * .36) * s * .78, 1.05 * s)); }
// a mushroom you can stand on. The solid part follows the drawing: the stem, the thick of the cap right out to its rim, and the flat top
function shroom(K, x, y, z, r, h, mat = 'marble') { K.put('marble', new THREE.CylinderGeometry(r * .2, r * .32, h, 18, 4), x, y + h / 2, z); W.cols.push(cylCol(x, y, z, r * .3, h - .6)); const pts = [[.02, .3], [.5, .27], [.86, .1], [1, -.16], [.93, -.32], [.6, -.24], [.24, -.3]].map(([a, b]) => new THREE.Vector2(a * r, b * Math.min(r, 3))); K.put(mat, K.boxUV(new THREE.LatheGeometry(pts, 40).toNonIndexed()), x, y + h - .27 * Math.min(r, 3), z); for (let i = 0; i < 9; i++) { const a = i * 2.4, d = r * (.25 + .5 * ((i * 7) % 5) / 5); K.put('glow', new THREE.SphereGeometry(.16 + .06 * (i % 3), 10, 6).scale(1, .4, 1), x + Math.cos(a) * d, y + h - .02 - .12 * (d / r) * (d / r) * 2, z + Math.sin(a) * d); } const thick = .59 * Math.min(r, 3); W.cols.push(cylCol(x, y + h - thick, z, r * .98, thick - .5)); W.cols.push(cylCol(x, y + h - .5, z, r * .88, .5)); }
// a toothed wheel, flat on the ground or standing up
function gearGeo(r, n, th, ri = 0) { const sh = new THREE.Shape(); for (let i = 0; i < n; i++) for (const [q, k] of [[0, r], [.28, r], [.4, r + .8], [.72, r + .8], [.84, r]]) { const a = (i + q) / n * 6.2832; i || q ? sh.lineTo(Math.cos(a) * k, Math.sin(a) * k) : sh.moveTo(Math.cos(a) * k, Math.sin(a) * k); } if (ri) { const h = new THREE.Path(); h.absarc(0, 0, ri, 0, 6.2832, true); sh.holes.push(h); } return new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false, curveSegments: 40 }); }
// something that is only for show and turns about its own axis: f(group) sets it for this moment
function spinning(parts, x, y, z, f) { const g = partGroup(parts); g.position.set(x, y, z); W.vis.push(() => f(g)); return g; }
// a big wheel that stands up and carries level platforms round. The wheel lies in the x-y plane, or z-y when along is 'z'
function wheel(K, x, y, z, R, n, w, spd, pw, pd, along = 'x', depth = 3.4) {
  const parts = []; for (const q of [-depth / 2, depth / 2]) { parts.push(['metal', new THREE.TorusGeometry(R, .16, 8, 64).translate(0, 0, q)], ['metal', new THREE.TorusGeometry(R * .55, .1, 6, 48).translate(0, 0, q)]); for (let i = 0; i < n; i++) parts.push(['plank', new THREE.BoxGeometry(.26, R * 2, .2).rotateZ(i / n * Math.PI).translate(0, 0, q)]); } parts.push(['metal', new THREE.CylinderGeometry(.5, .5, depth + 1.4, 16).rotateX(Math.PI / 2)]);
  spinning(parts, x, y, z, g => { g.rotation.set(0, along === 'z' ? Math.PI / 2 : 0, w * W.clk); g.rotation.order = 'YXZ'; });
  for (let i = 0; i < n; i++) { const a0 = i / n * 6.2832; mover(K, [['plank', 0, -.35, 0, along === 'z' ? pd : pw, .35, along === 'z' ? pw : pd], ['metal', 0, -.55, 0, .3, .2, .3, 0, 1]], t => { const a = a0 + w * t, c = Math.cos(a) * R, s = Math.sin(a) * R; return along === 'z' ? [x, y + s, z - c] : [x + c, y + s, z]; }); }
}
const sailGeo = (w, h, belly = 1.6) => { const g = new THREE.PlaneGeometry(w, h, 10, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, belly * Math.cos(p.getX(i) / w * Math.PI) * Math.cos(p.getY(i) / h * Math.PI * .8)); g.computeVertexNormals(); return g; };
