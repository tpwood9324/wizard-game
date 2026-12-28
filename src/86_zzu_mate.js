// ============================================================ CHECKMATE: the Tileshifter's other ultimate. Four chess pieces hunt on a board of their own
// The board only lies on the floor: it lifts nobody and blocks nothing. The caster's machine picks every move and tells everybody ('chess').
// A piece may only go where the same piece could go in chess, never over a wall, a hole or another piece. Only the knight jumps
const MATE = { rise: .9, least: 16, start: [[0, 0], [1, 1], [0, 1], [1, 0]] };   // start: the corner each piece looks for first
const PIECES = [
  { k: 'rook', ways: [[1, 0], [-1, 0], [0, 1], [0, -1]], far: 9 },
  { k: 'bishop', ways: [[1, 1], [1, -1], [-1, 1], [-1, -1]], far: 9 },
  { k: 'knight', ways: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], far: 1 },
  { k: 'queen', ways: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], far: 9 }
];
// ---- the squares of a board around t, and which of them a piece can stand on
function mateCells(t, sp) {
  const L = [], n = sp.n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = t.x + (i - (n - 1) / 2) * sp.cell, z = t.z + (j - (n - 1) / 2) * sp.cell, y = bareGround(x, z, t.y + 1.4, .05);
    L.push({ i, j, x, y, z, ok: Math.abs(y - t.y) < 1.3 && !inHole(x, z) && !onSpawn(v3(x, y, z)) && !solidNear(x, z, .6, y + .6, y + 1.9, null) });
  }
  return L;
}
const mateSquare = (B, p) => { const { n, cell } = B.sp, i = Math.round((p.x - B.at.x) / cell + (n - 1) / 2), j = Math.round((p.z - B.at.z) / cell + (n - 1) / 2); return i < 0 || j < 0 || i >= n || j >= n ? null : B.L[j * n + i]; };
const onBoard = (B, u) => { const q = mateSquare(B, u.pos); return q && Math.abs(u.pos.y - q.y) < 2.4 ? q : null; };
// every square a piece could go to, each with the squares it crosses on the way, its own last
function matePaths(B, P) {
  const n = B.sp.n, out = [], W0 = PIECES[P.k];
  for (const [di, dj] of W0.ways) {
    const way = [];
    for (let s = 1; s <= W0.far; s++) {
      const i = P.c.i + di * s, j = P.c.j + dj * s, q = i >= 0 && j >= 0 && i < n && j < n ? B.L[j * n + i] : null;
      if (!q || !q.ok || B.P.some(o => o !== P && o.c === q)) break;
      way.push(q);
      out.push({ P, to: q, way: way.slice() });
    }
  }
  return out;
}
// the move that crosses the most enemies. With none to reach, the one that gets a piece closest to somebody
function mateMove(B) {
  const E = [];
  for (const u of foes(B.c.e.team)) {
    if (has(u, 'hidden') || !onBoard(B, u)) continue;
    const v = u.vel || _n.set(0, 0, 0), q = mateSquare(B, { x: u.pos.x + v.x * .4, z: u.pos.z + v.z * .4 }) || onBoard(B, u);
    E.push(q);
  }
  if (!E.length) return null;
  let best = null, bs = -1e9;
  for (const P of B.P) {
    if (P === B.last && B.P.length > 1) continue;   // they take turns
    for (const m of matePaths(B, P)) {
      const hits = E.filter(q => m.way.includes(q)).length, near = Math.min(...E.map(q => Math.hypot(q.i - m.to.i, q.j - m.to.j)));
      const score = hits * 20 - near + rnd(2) - (hits ? m.way.length * .1 : 0);
      if (score > bs) { bs = score; best = m; }
    }
  }
  return best;
}
KIND.checkmate = (c, o, dir, t) => {
  if (!c.own) return;
  const { sp, e } = c, L = mateCells(t, sp), free = L.filter(q => q.ok), at = [];
  if (free.length < MATE.least) { notUsed(c, 'No room for a chessboard there'); e.ult = ultNeed(e, sp.id); return; }
  for (const [a, b] of MATE.start) {
    const q = free.filter(q => !at.includes(q)).sort((x, y) => Math.hypot(x.i - a * (sp.n - 1), x.j - b * (sp.n - 1)) - Math.hypot(y.i - a * (sp.n - 1), y.j - b * (sp.n - 1)))[0];
    at.push(q);
  }
  bcast('mate', [e.id, sp.i, c.rk, +c.pw.toFixed(3), r2(t.x), r2(t.y), r2(t.z), ...at.map(q => L.indexOf(q))]);
};
OWN.add('mate').add('chess');
SHAPE.mate = span(0, 10);
SHAPE.chess = span(0, 2);

// ---- how they look: glazed like her tiles, trimmed with gold
const mateBase = [[0, 0], [.92, 0], [.95, .12], [.9, .26], [.72, .34], [.66, .5], [.5, .66]];
const mateRing = (r, y, w = .06) => new THREE.TorusGeometry(r, w, 8, 36).rotateX(Math.PI / 2).translate(0, y, 0);
const MATE_BODY = {
  rook: () => [lathe([...mateBase, [.44, 1.2], [.46, 2], [.66, 2.25], [.68, 2.8], [.46, 2.8], [.44, 2.6], [0, 2.6]], 36), ...[0, 1, 2, 3, 4, 5].map(i => new THREE.BoxGeometry(.32, .34, .2).translate(0, 2.95, .57).rotateY(i * 1.047))],
  bishop: () => [lathe([...mateBase, [.34, 1.2], [.3, 2], [.5, 2.12], [.34, 2.22], [.42, 2.5], [.44, 2.75], [.34, 3.1], [.16, 3.42], [0, 3.5]], 36)],
  knight: () => [lathe([...mateBase, [.62, .86], [.6, .98], [0, 1]], 36), knightGeo().clone().scale(1.15, 1.25, 1.15).translate(0, 2.05, -.05)],
  queen: () => [lathe([...mateBase, [.36, 1.3], [.3, 2.3], [.52, 2.44], [.34, 2.54], [.4, 2.9], [.6, 3.4], [.42, 3.32], [0, 3.42]], 36)]
};
const MATE_GOLD = {
  rook: () => [mateRing(.93, .14), mateRing(.67, 2.3), mateRing(.5, .68, .04)],
  bishop: () => [mateRing(.93, .14), mateRing(.5, 2.12), new THREE.SphereGeometry(.12, 14, 10).translate(0, 3.58, 0)],
  knight: () => [mateRing(.93, .14), mateRing(.62, .98), ...[-1, 1].map(s => new THREE.SphereGeometry(.08, 10, 8).translate(s * .27, 2.5, .22))],
  queen: () => [mateRing(.93, .14), mateRing(.52, 2.44), new THREE.SphereGeometry(.15, 14, 10).translate(0, 3.62, 0), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => new THREE.SphereGeometry(.085, 10, 8).translate(0, 3.46, .58).rotateY(i * .785))]
};
const mateJoin = L => mergeGeometries(L.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; }));
function matePiece(k, col) {
  const g = new THREE.Group(), a = new THREE.Mesh(lkGeo('tsMa' + k, () => flatUV(mateJoin(MATE_BODY[k]()), 1.6)), glaze(true)), b = new THREE.Mesh(lkGeo('tsMg' + k, () => mateJoin(MATE_GOLD[k]())), goldTile()), ring = new THREE.Mesh(lkGeo('tsMr', () => new THREE.RingGeometry(.98, 1.12, 40).rotateX(-Math.PI / 2)), tileBeam(col, .9));
  a.castShadow = b.castShadow = a.receiveShadow = true;
  ring.position.y = .09;
  ring.renderOrder = 10;
  g.add(a, b, ring);
  return g;
}

EV.mate = d => {
  const e = unit(d[0]), sp = SPELLS[SPELL_IDS[d[1]]];
  if (!e || !sp || sp.kind !== 'checkmate') return;
  const rk = clamp(d[2], 1, 3), c = { e, sp, rk, pw: clamp(d[3], .2, 6), own: e.local }, at = v3(d[4], d[5], d[6]), L = mateCells(at, sp), D = MATE.rise + sp.dur * (1 + .1 * (rk - 1)), foe = !!me && me.team !== e.team, col = sideCol(e.team), half = sp.n * sp.cell / 2;
  const B = e.board = { c, sp, at, L, P: [], last: null, move: null, t0: T, u: T + D, next: T + MATE.rise + .1 };
  const g = new THREE.Group(), none = new THREE.Matrix4().makeScale(0, 0, 0), M4 = new THREE.Matrix4(), qI = new THREE.Quaternion(), a = v3(), b = v3(), C = new THREE.Color();
  const sq = [0, 1].map(k => { const m = new THREE.InstancedMesh(bitGeo(), glaze(k === 1), sp.n * sp.n); m.receiveShadow = true; m.frustumCulled = false; g.add(m); return m; });
  const lit = new THREE.InstancedMesh(lkGeo('tsHole', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), tileBeam('#ffffff', .75), sp.n * sp.n), bad = new THREE.Color(foe ? ENEMY : EL.tile.c).multiplyScalar(1.7), good = new THREE.Color(foe ? '#5a6488' : FRIEND).multiplyScalar(.28);
  lit.frustumCulled = false;
  lit.renderOrder = 10;
  L.forEach((q, i) => { lit.setColorAt(i, good); for (const m of [...sq, lit]) m.setMatrixAt(i, none); });
  g.add(lit);
  for (let k = 0; k < PIECES.length; k++) {
    const q = L[clamp(Math.round(d[7 + k]), 0, L.length - 1)], o = matePiece(PIECES[k].k, col);
    B.P.push({ k, c: q, p: v3(q.x, q.y, q.z), o, yaw: Math.atan2(at.x - q.x, at.z - q.z), hit: null });
    g.add(o);
  }
  sfx('dialrise', at, 1.3, 1.1);
  sfx('boardlay', at, 1.4, .8);
  shakeAt(at, .6, 40);
  shock(at, half * 1.3, EL.tile.c2, .7);
  wave(v3(at.x, at.y + 1, at.z), 1, .6);
  const on = () => e.board === B && T < B.u && MS.ph === 'fight';
  let ended = 0;
  addLive(g, D + .7, (k, dt) => {
    const s = T - B.t0;
    if (!on() && !ended) { ended = T; sfx('tiledown', at, 1.4, .7); }
    const out = ended ? clamp(1 - (T - ended) * 2.2, 0, 1) : 1, m = B.move, warn = m && T < m.t + sp.wind ? clamp((T - m.t) / sp.wind, 0, 1) : 0;
    L.forEach((q, i) => {
      const up = easeOut(clamp(s * 3 - (Math.abs(q.i - 3) + Math.abs(q.j - 3)) * .16, 0, 1)) * out, w = sp.cell * .97, dark = (q.i + q.j) % 2, hot = warn > 0 && m.way.includes(q);
      sq[dark].setMatrixAt(i, q.ok && up > 0 ? M4.compose(a.set(q.x, q.y - .02, q.z), qI, b.set(w * up, .55, w * up)) : none);
      lit.setMatrixAt(i, q.ok && up > 0 ? M4.compose(a.set(q.x, q.y + .11, q.z), qI, b.set(w * up, 1, w * up)) : none);
      lit.setColorAt(i, hot ? C.copy(bad).multiplyScalar(.35 + .75 * warn) : C.copy(good).multiplyScalar(dark ? .6 : 1));
    });
    for (const x of [...sq, lit]) x.instanceMatrix.needsUpdate = true;
    lit.instanceColor.needsUpdate = true;
    B.P.forEach((P, i) => {
      const up = easeOut(clamp((s - .15 - i * .1) * 1.8, 0, 1)) * out, mine = m && m.P === P, z = mine ? T - m.t : 9;
      const lean = mine && z < sp.wind ? -.16 * Math.sin(clamp(z / sp.wind, 0, 1) * 1.57) : mine && z < sp.wind + sp.go ? .2 : 0;
      P.o.position.set(P.p.x, P.p.y + .1 - (1 - up) * 4, P.p.z);
      P.o.rotation.set(lean, P.yaw, 0, 'YXZ');
      P.o.scale.setScalar(.9);
      P.o.visible = up > .01;
    });
    if (out === 1 && Math.random() < dt * 24) P(at.x + rnd(-half, half), at.y + .15, at.z + rnd(-half, half), 0, rnd(.6, 1.7), 0, 1.1, .1, .03, 14, Math.random() < .5 ? TILE_G : [.45, 1, .6], .9, { hdr: 2, fin: .2 });
  }, () => { sq[0].dispose(); sq[1].dispose(); lit.dispose(); });
  let heal = T + MATE.rise;
  zones.push({ c, custom: true, step() {
    if (!on()) { if (e.board === B) e.board = null; return false; }
    mateStep(B);
    if (!c.own) return true;
    if (T > heal) { heal += .5; for (const u of [...matesOf(e), e]) if (alive(u) && onBoard(B, u)) giveHeal(e, u, sp.heal * .5 * c.pw); }
    if (T < B.next) return true;
    const m = mateMove(B);
    B.next = T + (m ? sp.beat : .25);
    if (m) bcast('chess', [e.id, m.P.k, L.indexOf(m.to)]);
    return true;
  } });
};
EV.chess = d => {
  const e = unit(d[0]), B = e && e.board, P = B && B.P[d[1]], to = B && B.L[d[2]];
  if (!P || !to || P.c === to) return;
  if (B.move) mateLand(B, B.move);
  const from = P.c, n = Math.max(Math.abs(to.i - from.i), Math.abs(to.j - from.j)), way = [];
  if (PIECES[P.k].k === 'knight') way.push(to);
  else for (let s = 1; s <= n; s++) way.push(B.L[(from.j + Math.sign(to.j - from.j) * s) * B.sp.n + from.i + Math.sign(to.i - from.i) * s]);
  B.move = { P, from, to, way, t: T, hit: new Set(), done: false };
  B.last = P;
  P.c = to;
  P.yaw = Math.atan2(to.x - from.x, to.z - from.z);
  sfx('tilerattle', P.p, .9, .8);
};
// moves whoever is on the move, and hits what is in the way
function mateStep(B) {
  const m = B.move, { sp, c } = B;
  if (!m || m.done) return;
  const z = T - m.t - sp.wind, jump = m.way.length === 1 && PIECES[m.P.k].k === 'knight', k = clamp(z / (jump ? sp.go * 1.4 : sp.go), 0, 1);
  if (z < 0) return;
  if (!m.went) { m.went = 1; sfx(jump ? 'tileflip' : 'tileslide', m.P.p, .9, 1.4); }
  const q = m.P.p, e = jump ? k : k * k * (3 - 2 * k), was = q.clone();
  q.set(lerp(m.from.x, m.to.x, e), lerp(m.from.y, m.to.y, e) + (jump ? Math.sin(k * Math.PI) * 3.4 : 0), lerp(m.from.z, m.to.z, e));
  if (!jump) {
    if (Math.random() < .7) puffs(v3(q.x, q.y + .15, q.z), 1, 2, [.5, .46, .4], .4, .4);
    mateHit(B, m, u => { _oa.subVectors(q, was); const l = _oa.lengthSq(), a = l ? clamp(((u.pos.x - was.x) * _oa.x + (u.pos.z - was.z) * _oa.z) / l, 0, 1) : 0; return Math.hypot(u.pos.x - was.x - _oa.x * a, u.pos.z - was.z - _oa.z * a) < 1.05 + (u.r || PR); });
  }
  if (k >= 1) mateLand(B, m);
}
function mateLand(B, m) {
  if (m.done) return;
  m.done = true;
  const p = m.P.p.set(m.to.x, m.to.y, m.to.z);
  if (PIECES[m.P.k].k === 'knight') mateHit(B, m, u => Math.hypot(u.pos.x - p.x, u.pos.z - p.z) < 1.75 + (u.r || PR));
  shock(p, 2.4, EL.tile.c2, .35);
  debris(p, 7, 6, .14, '#9a8d78');
  puffs(v3(p.x, p.y + .2, p.z), 5, 3, [.5, .46, .4], .4, .4);
  shakeAt(p, .4, 24);
  sfx('boardstab', p, 1.3, .8);
}
function mateHit(B, m, near) {
  const { c, sp } = B;
  for (const u of [...foes(c.e.team)]) {
    if (m.hit.has(u) || Math.abs(u.pos.y - m.P.p.y) > 2.6 || !near(u)) continue;
    m.hit.add(u);
    fxImpact('tile', midOf(u), 1.3);
    ctxHurt(c, u, sp.dmg, { kb: away(u, m.P.p, sp.kb, 5) });
  }
}
ON_CLEAR.push(() => { for (const e of ents.values()) e.board = null; });
