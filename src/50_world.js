// ============================================================ ARENAS
const W = { havens: [], veils: [], out: null, movers: [], haz: [], flow: [], vis: [], mats: {}, rotors: [], rot: [], shaft: null, low: -2, drop: 5, clk: 0, pits: [], pads: [], bases: [null, null], pv: null, seaY: -26, holes: [], bores: [], cor: [], tape: [], swings: [], cols: [], temp: [], nodes: [], packs: [], spawns: [[], []], root: null, map: '', flames: [], lastMap: '' };
const PASS = { team: -1, view: -1 };   // whose maze walls are not there: for whoever is moving right now (pushOut), and for the camera (ray)
const STEP = .55, PH = 1.8, PR = .45;

// ---- colliders. t 0 = turned box, 1 = cylinder, 2 = ring
const boxCol = (x, y, z, w, h, d, yaw = 0) => ({ t: 0, x, z, y0: y, y1: y + h, hx: w / 2, hz: d / 2, c: Math.cos(yaw), s: Math.sin(yaw), br: Math.hypot(w, d) / 2 });
const cylCol = (x, y, z, r, h, ri = 0) => ({ t: ri ? 2 : 1, x, z, y0: y, y1: y + h, r, ri, br: r });
function inside(c, x, z, pad) {
  const dx = x - c.x, dz = z - c.z;
  if (c.t === 0) { const lx = dx * c.c - dz * c.s, lz = dx * c.s + dz * c.c; return Math.abs(lx) < c.hx + pad && Math.abs(lz) < c.hz + pad; }
  const d = Math.hypot(dx, dz); return d < c.r + pad && (c.t === 1 || d > c.ri - pad);
}
// pits torn in the floor, and patches of corrupted stone; both open, hold, then close
const openK = h => clamp((T - h.t0) / h.in, 0, 1) * clamp((h.u - T) / .7, 0, 1);
const inHole = (x, z) => { for (const h of W.holes) if (T > h.t0 && Math.hypot(x - h.x, z - h.z) < h.r * openK(h) - .1) return true; return false; };
const allCols = f => { for (const c of W.cols) f(c); for (const c of W.rot) f(c); for (const c of W.temp) f(c); };
// the still colliders, sorted into 4 m squares, so a lookup touches a handful instead of hundreds
function indexCols() {
  const G = W.sq = new Map(), pad = 1.3; for (const c of W.cols) { c.still = true; const ex = c.t === 0 ? Math.abs(c.c) * c.hx + Math.abs(c.s) * c.hz : c.r, ez = c.t === 0 ? Math.abs(c.s) * c.hx + Math.abs(c.c) * c.hz : c.r; for (let i = Math.floor((c.x - ex - pad) / 4); i <= Math.floor((c.x + ex + pad) / 4); i++) for (let j = Math.floor((c.z - ez - pad) / 4); j <= Math.floor((c.z + ez + pad) / 4); j++) { const k = i * 1000 + j; let L = G.get(k); if (!L) G.set(k, L = []); L.push(c); } }
}
const NONE = [], colsAt = (x, z) => W.sq ? W.sq.get(Math.floor(x / 4) * 1000 + Math.floor(z / 4)) || NONE : W.cols;
const nearCols = (x, z, f) => { for (const c of colsAt(x, z)) f(c); for (const c of W.rot) f(c); for (const c of W.temp) f(c); };
// what is down a pit: sides that fade to black, and a black bottom, so nobody sees out through the underside of the map.
// top radius 1, bottom radius k, one unit deep. Scale it to fit
const VOID_M = Object.assign(new THREE.MeshBasicMaterial({ color: 0, fog: false }), { keep: true });
const VOID_FADE = Object.assign(new THREE.MeshBasicMaterial({ color: 0, fog: false, transparent: true, depthWrite: false, vertexColors: true, side: THREE.BackSide }), { keep: true });
const VOID_WALL = Object.assign(new THREE.MeshBasicMaterial({ color: '#4a3a36', fog: false, vertexColors: true, side: THREE.BackSide }), { keep: true });   // for pits whose own wall is cut away along with the floor
const voidFloor = () => { const o = new THREE.Mesh(voidFloor.g || (voidFloor.g = Object.assign(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), { keep: true })), VOID_M); return o; };
function voidPit(k = .93, wall = false) {
  const id = k + (wall ? 'w' : ''), g = voidPit[id] || (voidPit[id] = voidSides(k, wall)), o = new THREE.Group(), side = new THREE.Mesh(g, wall ? VOID_WALL : VOID_FADE), end = voidFloor(); side.position.y = -.5; end.position.y = -.98; end.scale.set(k * 1.01, 1, k * 1.01); o.add(side, end); return o;
}
function voidSides(k, wall) {
  const g = new THREE.CylinderGeometry(.995, k * .995, 1, 48, 4, true), p = g.attributes.position, c = new Float32Array(p.count * 4); g.keep = true;
  for (let i = 0; i < p.count; i++) { const d = clamp((.5 - p.getY(i)) * 1.7, 0, 1); if (wall) { c[i * 4] = c[i * 4 + 1] = c[i * 4 + 2] = Math.pow(1 - d, 1.5); c[i * 4 + 3] = 1; } else c[i * 4 + 3] = d; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 4));
  return g;
}
function groundAt(x, z, top, pad = .25) { let g = -99; const cut = W.bores.length > 0, f = c => { if (c.tile && SHIFT.skip) return; if (cut && c.still) { if (c.y0 >= top || !inside(c, x, z, pad) || (c.floor && inHole(x, z))) return; const h = boredTop(c, x, z, top); if (h > g) g = h; return; } if (c.y1 <= top && c.y1 > g && inside(c, x, z, pad) && !(c.floor && inHole(x, z))) g = c.y1; }; pad > 1.2 ? allCols(f) : nearCols(x, z, f); return g; }
// every collider near the line from a to b, each just once: walks the 4 m squares the line crosses
let lineN = 0;
function colsAlong(a, b, f) {
  if (!W.sq) return allCols(f);
  const n = ++lineN, dx = (b.x - a.x) / 4, dz = (b.z - a.z) / 4, x0 = a.x / 4, z0 = a.z / 4, sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
  let i = Math.floor(x0), j = Math.floor(z0);
  const i1 = Math.floor(x0 + dx), j1 = Math.floor(z0 + dz), stepX = dx ? Math.abs(1 / dx) : Infinity, stepZ = dz ? Math.abs(1 / dz) : Infinity;
  let nextX = dx ? (sx > 0 ? i + 1 - x0 : x0 - i) * stepX : Infinity, nextZ = dz ? (sz > 0 ? j + 1 - z0 : z0 - j) * stepZ : Infinity;
  for (let left = Math.abs(i1 - i) + Math.abs(j1 - j); left >= 0; left--) {
    const L = W.sq.get(i * 1000 + j);
    if (L) for (const c of L) if (c.seen !== n) { c.seen = n; f(c); }
    if (nextX < nextZ) { i += sx; nextX += stepX; } else { j += sz; nextZ += stepZ; }
  }
  for (const c of W.rot) f(c);
  for (const c of W.temp) f(c);
}
function pushOut(p, R, y0, y1) {
  let hit = false;
  (R > 1.2 ? allCols : f => nearCols(p.x, p.z, f))(c => {
    if (c.y0 >= y1 || c.y1 <= y0 || (c.pass !== undefined && c.pass === PASS.team)) return; if (c.floor && W.holes.length && inside(c, p.x, p.z, -1.5)) return; const dx = p.x - c.x, dz = p.z - c.z; if (dx * dx + dz * dz > (c.br + R) * (c.br + R)) return; if (W.bores.length && c.still) { const k = throughBore(p, R, y0, y1, c); if (k) { if (k > 1) hit = true; return; } }
    if (c.t === 0) {
      const lx = dx * c.c - dz * c.s, lz = dx * c.s + dz * c.c; const qx = clamp(lx, -c.hx, c.hx), qz = clamp(lz, -c.hz, c.hz); let ex = lx - qx, ez = lz - qz; const d = Math.hypot(ex, ez); if (d >= R) return; let nx, nz;
      if (d > 1e-5) { nx = lx + ex / d * (R - d); nz = lz + ez / d * (R - d); } else { const ox = c.hx - Math.abs(lx), oz = c.hz - Math.abs(lz); nx = lx; nz = lz; if (ox < oz) nx = Math.sign(lx || 1) * (c.hx + R); else nz = Math.sign(lz || 1) * (c.hz + R); }
      p.x = c.x + nx * c.c + nz * c.s; p.z = c.z - nx * c.s + nz * c.c; hit = true;
    } else { const d = Math.hypot(dx, dz); if (c.t === 1) { if (d >= c.r + R) return; const k = (c.r + R) / (d || 1e-5); p.x = c.x + dx * k; p.z = c.z + dz * k; hit = true; } else if (d < c.r + R && d > c.ri - R) {   // the edge of a ring: only someone at the edge is moved, never someone deep inside it
      const out = c.r - d, inn = d - c.ri; if (Math.min(out, inn) > .6) return; if (inn < out && c.ri <= R) return;
      const k = (out <= inn ? c.r + R : c.ri - R) / (d || 1e-5); p.x = c.x + dx * k; p.z = c.z + dz * k; hit = true; } }
  }); return hit;
}
// segment a->b; returns distance fraction 0..1 (1 = clear) and fills RH.n
const RH = { n: v3(), c: null };
function ray(a, b, rad = 0) {
  let best = 1; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z; RH.c = null;
  const hit = c => {
    if (c.pass !== undefined && c.pass === PASS.view) return;
    const mx = (a.x + b.x) / 2 - c.x, mz = (a.z + b.z) / 2 - c.z, R = c.br + rad + Math.hypot(dx, dz) / 2; if (mx * mx + mz * mz > R * R) return;
    const y0 = c.y0 - rad, y1 = c.y1 + rad; let t0 = 0, t1 = best, nx = 0, ny = 0, nz = 0;
    const ox = a.x - c.x, oz = a.z - c.z;
    if (Math.abs(dy) < 1e-9) { if (a.y < y0 || a.y > y1) return; } else { let p = (y0 - a.y) / dy, q = (y1 - a.y) / dy, s = -1; if (p > q) { [p, q] = [q, p]; s = 1; } if (p > t0) { t0 = p; ny = s; } if (q < t1) t1 = q; if (t0 > t1) return; }
    if (c.t === 0) {
      const lx = ox * c.c - oz * c.s, lz = ox * c.s + oz * c.c, ex = dx * c.c - dz * c.s, ez = dx * c.s + dz * c.c; let ax = 0;
      for (const [o, d, h, i] of [[lx, ex, c.hx + rad, 1], [lz, ez, c.hz + rad, 2]]) { if (Math.abs(d) < 1e-9) { if (Math.abs(o) > h) return; } else { let p = (-h - o) / d, q = (h - o) / d, s = -1; if (p > q) { [p, q] = [q, p]; s = 1; } if (p > t0) { t0 = p; ax = i * s; } if (q < t1) t1 = q; if (t0 > t1) return; } }
      if (ax) { const s = Math.sign(ax); ny = 0; if (Math.abs(ax) === 1) { nx = c.c * s; nz = -c.s * s; } else { nx = c.s * s; nz = c.c * s; } }
    } else {
      const A = dx * dx + dz * dz, r = c.r + rad, B = 2 * (ox * dx + oz * dz), C = ox * ox + oz * oz - r * r; if (A < 1e-12) { if (C > 0) return; } else { const D = B * B - 4 * A * C; if (D < 0) return; const q = Math.sqrt(D), p = (-B - q) / 2 / A, e = (-B + q) / 2 / A; if (p > t0) { t0 = p; ny = 0; nx = ox + dx * p; nz = oz + dz * p; const l = Math.hypot(nx, nz); nx /= l; nz /= l; } if (e < t1) t1 = e; if (t0 > t1) return; }
      if (c.t === 2) { const px = ox + dx * t0, pz = oz + dz * t0; if (Math.hypot(px, pz) < c.ri - rad) return; }
    }
    if (c.floor && W.holes.length && inHole(a.x + dx * t0, a.z + dz * t0)) return;
    if (W.bores.length && c.still) { const k = boreRay(a, dx, dy, dz, t0, t1, rad); if (k > 1) return; if (k > t0) { t0 = k; nx = _bn.x; ny = _bn.y; nz = _bn.z; } }
    if (t0 < best) { best = t0; RH.n.set(nx, ny, nz); if (!nx && !ny && !nz) RH.n.set(0, 1, 0); RH.c = c; }
  };
  if (rad > 1.2) allCols(hit); else colsAlong(a, b, hit);
  if (W.veils.length && !HAVEN.thru) W.veils.forEach(hit);   // the barriers of the spawn rooms
  return best;
}
const los = (a, b) => ray(a, b, .05) >= .999;

// ---- arena definitions. Everything is mirrored through the centre so both teams get the same ground
const MAPS = {
  coliseum: { name: 'Sunfall Coliseum', sky: { top: '#2f5a9c', mid: '#c98472', low: '#ffc27a', sun: '#ffb066', sunI: 5, dir: [-.62, .36, .5], amb: .8, fog: '#b98a7c', cloud: '#ffd0a0', cloudD: '#8a5a68', stars: 0 }, stone: '#d9c2a2', block: '#cdb393', rock: '#a98a72', marble: '#efe0c8', snow: 0, moss: '#5c6b2a', exp: .92, weather: 'motes' },
  spire: { name: 'Frostspire Observatory', sky: { top: '#0b1c3c', mid: '#25507a', low: '#79b7c4', sun: '#cfe2ff', sunI: 3.1, dir: [.5, .62, -.38], amb: .62, fog: '#4f7f9c', cloud: '#a9d2e6', cloudD: '#27486a', stars: 1 }, stone: '#a9b4c4', block: '#9aa7ba', rock: '#7d8ba0', marble: '#dbe6f2', snow: 1, moss: '#56602c', exp: 1.32, weather: 'snow' }
};
function buildMap(id) {
  if (W.lastMap === id) return; W.lastMap = W.map = id; const M = MAPS[id];
  if (W.root) { scene.remove(W.root); W.root.traverse(o => { if (o.geometry && !o.geometry.keep) o.geometry.dispose(); if (o.material && o.material.dispose && !o.material.keep) o.material.dispose(); }); }
  W.root = new THREE.Group(); scene.add(W.root); W.havens = []; W.veils = []; W.out = null; W.cols = []; W.sq = null; W.temp = []; W.holes = []; W.bores = []; W.cor = []; W.pits = []; W.pads = []; W.pv = null; W.seaY = -26; W.packs = []; W.pools = []; W.spawns = [[], []]; W.flames = []; W.anim = []; W.tape = []; W.movers = []; W.swings = []; W.haz = []; W.flow = []; W.vis = []; W.mats = {}; W.rotors = []; W.rot = []; W.shaft = null; W.low = -2; W.drop = 5; W.clk = 0;
  WEATHER.uSnow.value = M.snow; WEATHER.uMossC.value.set(M.moss); WEATHER.uWet.value = M.snow ? .5 : 1;
  WEATHER.uAS.value = (M.ext || 40) * 2;
  LIT.uBio.value = M.snow ? 0 : M.sky.stars ? 1 : M.sky.amb < .7 ? .5 : .12; LIT.uBioC.value.set(M.moss).lerp(new THREE.Color('#3dffc0'), .65);   // moss glows in the dark
  const geo = { hedge: [], stone: [], block: [], rock: [], marble: [], metal: [], wood: [], plank: [], glow: [], gem: [], cloth: [] };
  const S = 3.2;
  const boxUV = (g, sc = S) => { const p = g.attributes.position, n = g.attributes.normal, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let a, b; if (ay >= ax && ay >= az) { a = p.getX(i); b = p.getZ(i); } else if (ax > az) { a = p.getZ(i); b = p.getY(i); } else { a = p.getX(i); b = p.getY(i); } u[i * 2] = a / sc; u[i * 2 + 1] = b / sc; } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g; };
  const flatten = g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; };
  const put = (mat, g, x, y, z, yaw = 0) => { g = flatten(g); if (yaw) g.rotateY(yaw); g.translate(x, y, z); geo[mat].push(g); };
  const mirror = f => { f(1); f(-1); };
  let R = seeded(id.length * 13);
  const box = (x, y, z, w, h, d, yaw = 0, mat = 'block', o = {}) => { const b = Math.min(.09, w / 4, h / 4, d / 4), g = boxUV(new RoundedBoxGeometry(w, h, d, 2, b)); const uo = R(), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) + Math.round(uo * 4) / 4); put(mat, g, x, y + h / 2, z, yaw); if (!o.ghost) W.cols.push(boxCol(x, y, z, w, h, d, yaw)); };
  const cylG = (r0, r1, h, seg = 40) => { const g = new THREE.CylinderGeometry(r0, r1, h, seg, Math.max(1, Math.round(h / 2))), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) if (Math.abs(n.getY(i)) > .9) u.setXY(i, p.getX(i) / S, p.getZ(i) / S); else u.setXY(i, u.getX(i) * Math.max(1, Math.round(6.283 * r0 / S)), p.getY(i) / S); return g; };
  const cyl = (x, y, z, r, h, mat = 'stone', o = {}) => { put(mat, cylG(r, o.r1 || r, h, o.seg || 64), x, y + h / 2, z); if (!o.ghost) W.cols.push(cylCol(x, y, z, r, h)); };
  const column = (x, y, z, h, broken) => { box(x, y, z, 1.7, .4, 1.7, 0, 'marble'); const g = new THREE.CylinderGeometry(.56, .64, h - .4, 40, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), d = Math.hypot(p.getX(i), p.getZ(i)); if (d > .1) { const k = 1 - .07 * Math.pow(Math.abs(Math.sin(a * 8)), .6); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } if (broken && p.getY(i) > (h - .4) / 2 - .02) p.setY(i, p.getY(i) + .5 * Math.sin(a * 2 + x) + .25 * Math.sin(a * 5)); } g.computeVertexNormals(); put('marble', g, x, y + .4 + (h - .4) / 2, z); W.cols.push(cylCol(x, y + .4, z, .64, h - .4)); if (!broken) box(x, y + h, z, 1.6, .5, 1.6, 0, 'marble'); };
  // steps climb from (x,z) toward dir (yaw), n steps of .4
  const stairs = (x, y, z, yaw, w, n, run = .7) => { const dx = Math.sin(yaw), dz = Math.cos(yaw); for (let i = 0; i < n; i++) { const L = (n - i) * run, m = i * run + L / 2; box(x + dx * m, y + i * .4, z + dz * m, w, .4, L, yaw, 'block'); } };
  const pack = (x, y, z, k = 'hp') => W.packs.push({ p: v3(x, y, z), k, up: true, t: 0 });
  const brazier = (x, y, z, sc = 1) => { put('metal', new THREE.CylinderGeometry(.55 * sc, .3 * sc, .5 * sc, 12, 1), x, y + 1.15 * sc, z); put('metal', new THREE.CylinderGeometry(.09 * sc, .2 * sc, 1 * sc, 8), x, y + .5 * sc, z); put('metal', new THREE.TorusGeometry(.56 * sc, .05 * sc, 6, 20).rotateX(Math.PI / 2), x, y + 1.4 * sc, z); W.flames.push({ p: v3(x, y + 1.35 * sc, z), s: sc }); W.cols.push(cylCol(x, y, z, .4 * sc, 1.4 * sc)); };
  const banner = (x, y, z, yaw, team, h = 4.200) => W.anim.push(['banner', x, y, z, yaw, team, h]);
  const rubble = (x, y, z, n, sp) => { for (let i = 0; i < n; i++) { const s = .12 + R() * .4, g = G.rock[i % 4].clone(); g.scale(s, s * .7, s); boxUV(g); put('rock', g, x + (R() - .5) * sp, y + s * .2, z + (R() - .5) * sp, R() * 6); } };
  W.kind = id; const trim = (x, y, z, w, d, yaw = 0) => { box(x, y - .3, z, w + .34, .24, d + .34, yaw, 'marble', { ghost: 1 }); box(x, 0, z, w + .4, .34, d + .4, yaw, 'marble', { ghost: 1 }); };

  if (ARENAS[id]) ARENAS[id]({ box, cyl, column, stairs, pack, brazier, banner, rubble, trim, mirror, put, boxUV });
  else if (id === 'coliseum') {
    cyl(0, -3, 0, 36, 3, 'stone', { seg: 96 }); W.cols[W.cols.length - 1].floor = true; W.fallR = 36;
    // centre dais
    cyl(0, 0, 0, 8.4, .4, 'marble'); cyl(0, .4, 0, 7.6, .4, 'marble'); cyl(0, .8, 0, 6.8, .4, 'marble'); cyl(0, 1.2, 0, 2.6, .4, 'marble');
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, h = i % 2 ? 2.4 : 5.2; column(Math.cos(a) * 5.6, 1.2, Math.sin(a) * 5.6, h, i % 2); }
    pack(0, 1.6, 0, 'surge');
    mirror(m => {
      // spawn terrace
      box(0, 0, m * 29, 20, 2.4, 8, 0, 'block'); stairs(0, 0, m * 20.8, m > 0 ? 0 : Math.PI, 6, 6); stairs(m * 14.2, 0, m * 29, m > 0 ? -Math.PI / 2 : Math.PI / 2, 5, 6);
      box(-m * 6.6, 2.4, m * 25.4, 5.6, 1.1, .6, 0, 'marble'); box(m * 6.6, 2.4, m * 25.4, 5.6, 1.1, .6, 0, 'marble');
      for (let i = 0; i < 6; i++) W.spawns[m > 0 ? 0 : 1].push(v3(-6 + i * 2.4, 2.4, m * 30.5));
      trim(0, 2.4, m * 29, 20, 8); trim(m * 25, 4, 0, 8, 12); trim(-m * 16, 1.8, m * 18.500, 5, 5); trim(m * 9.500, 2.6, m * 14, 6.5, 1.2, .25); trim(-m * 8, 3.2, m * 15.500, 1.2, 5, -.2); trim(m * 17.500, 3, m * 21.500, 1.4, 6, .6);
      brazier(-9, 2.4, m * 26, 1.1); brazier(9, 2.4, m * 26, 1.1);
      // tall side galleries, stairs from each end, walkway toward the middle
      box(m * 25, 0, 0, 8, 4, 12, 0, 'block'); stairs(m * 25, 0, 13, Math.PI, 4.500, 10); stairs(m * 25, 0, -13, 0, 4.500, 10);
      box(m * 15.4, 3.600, 0, 11.4, .4, 3.2, 0, 'marble'); column(m * 14, 0, 0, 3.200, false);
      box(m * 21.600, 4, -3.900, .6, 1.2, 4, 0, 'marble'); box(m * 21.600, 4, 3.900, .6, 1.2, 4, 0, 'marble'); box(m * 26, 4, 0, 1.4, 2.2, 3.4, 0, 'block');
      column(m * 28.200, 4, 5, 5, false); column(m * 28.200, 4, -5, 3.400, true); pack(m * 27.800, 4, 0);
      // mid cover
      box(m * 9.500, 0, m * 14, 6.5, 2.6, 1.2, .25, 'block'); box(m * 13.4, 0, m * 14.500, 2.2, 1.3, 2.2, .3, 'block');
      box(-m * 8, 0, m * 15.500, 1.2, 3.2, 5, -.2, 'block'); box(-m * 10.300, 0, m * 12, 4, 1.2, 1.2, .5, 'marble');
      box(-m * 16, 0, m * 18.500, 5, 1.8, 5, 0, 'block'); box(-m * 19.700, 0, m * 18.500, 2.4, .9, 3, 0, 'block'); box(-m * 16, 1.8, m * 20.500, 4.6, 1.4, .7, 0, 'marble'); pack(-m * 16, 1.8, m * 18.500);
      box(m * 17.500, 0, m * 21.500, 1.4, 3, 6, .6, 'block'); rubble(m * 15.500, 0, m * 19, 14, 5); rubble(-m * 9, 0, m * 18, 10, 4);
      column(m * 20, 0, m * 10, 6.5, false); column(-m * 20.500, 0, m * 11, 3, true); column(m * 5.5, 0, m * 18, 5.5, false); column(-m * 26.500, 0, m * 21, 6, false);
      pack(m * 21.500, 0, m * 15); brazier(m * 11, 0, m * 6.500); brazier(-m * 13, 0, m * 24.500);
      box(m * 3, 0, m * 11.200, 3.6, 1.25, 1.1, -.35, 'marble');
      banner(-m * 5, 9.5, m * 37.200, m > 0 ? Math.PI : 0, m > 0 ? 0 : 1, 6); banner(m * 5, 9.5, m * 37.200, m > 0 ? Math.PI : 0, m > 0 ? 0 : 1, 6);
      box(0, 0, m * 34.200, 14, 5.500, 1.4, 0, 'block'); column(-m * 8.2, 0, m * 34, 8, false); column(m * 8.2, 0, m * 34, 8, false); box(0, 8.500, m * 34, 18.5, .9, 1.7, 0, 'marble'); box(0, 5.500, m * 34.200, 5, 1.7, 1.1, 0, 'marble');
    });
    // rim: low wall with gaps you can be blown through
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2 + .078; if (i % 5 === 1 || i % 5 === 2 || Math.abs(Math.cos(a)) < .28) continue; const h = R() < .3 ? .7 : 1.35; box(Math.cos(a) * 35.2, 0, Math.sin(a) * 35.2, 1, h, 5.2, -a, 'block'); }
    // the broken outer ring of the coliseum, hanging in the air
    for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2; const gone = Math.sin(a * 3 + 1) + .6 * Math.sin(a * 7); if (gone > .95 || Math.abs(Math.cos(a)) < .2) continue; const r = 49, x = Math.cos(a) * r, z = Math.sin(a) * r, tiers = gone > .3 ? 1 : gone > -.4 ? 2 : 3, y0 = -5 + Math.sin(a * 5) * .8; box(x, y0 - 4, z, 6.8, 4, 7.4, -a + Math.PI / 2, 'rock', { ghost: 1 }); for (let t = 0; t < tiers; t++) { const y = y0 + t * 7.6; for (const s of [-1, 1]) { const q = s * 2.700; box(x - Math.sin(a) * q, y, z + Math.cos(a) * q, 1.5, 6.2, 2.6, -a + Math.PI / 2, 'block', { ghost: 1 }); } const g = new THREE.TorusGeometry(2.1, .5, 6, 14, Math.PI).scale(1, 1, 2.2); boxUV(g.toNonIndexed()); put('block', boxUV(g.toNonIndexed()), x, y + 4, z, -a + Math.PI / 2); box(x, y + 6.2, z, 7, 1.4, 3, -a + Math.PI / 2, 'marble', { ghost: 1 }); } }
  } else {
    // ring floor around an open shaft
    const ringG = new THREE.RingGeometry(9, 35, 96, 6).rotateX(-Math.PI / 2); boxUV(ringG); put('stone', ringG, 0, 0, 0); W.cols.push(Object.assign(cylCol(0, -3, 0, 35, 3, 9), { floor: true })); put('rock', new THREE.CylinderGeometry(35, 33, 3, 96, 1, true), 0, -1.5, 0); const inn = new THREE.CylinderGeometry(9, 8.6, 9, 64, 3, true); inn.scale(-1, 1, 1); inn.computeVertexNormals(); put('block', inn, 0, -4.500, 0); W.fallR = 35;
    { const o = voidPit(.96); o.scale.set(9, 8.9, 9); W.root.add(o); } cyl(0, -14, 0, 3.6, 15.2, 'marble'); cyl(0, 1.2, 0, 2.2, .4, 'marble'); pack(0, 1.6, 0, 'surge');
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; if (i % 3 === 0) continue; box(Math.cos(a) * 9.500, 0, Math.sin(a) * 9.500, .7, 1.1, 3.4, -a, 'marble'); }
    mirror(m => {
      // bridges, one each axis, arched by steps
      box(0, .4, m * 6.4, 3, .4, 6.4, 0, 'marble'); box(0, .8, m * 4.200, 3, .4, 2.6, 0, 'marble'); box(m * 6.4, .4, 0, 6.4, .4, 3, 0, 'marble'); box(m * 4.200, .8, 0, 2.6, .4, 3, 0, 'marble'); box(0, 0, m * 9.900, 3, .4, 1.4, 0, 'marble'); box(m * 9.900, 0, 0, 1.4, .4, 3, 0, 'marble');
      // spawn hall
      box(0, 0, m * 29, 16, 1.6, 7, 0, 'block'); stairs(0, 0, m * 22.700, m > 0 ? 0 : Math.PI, 9, 4); stairs(m * 10.800, 0, m * 29, m > 0 ? -Math.PI / 2 : Math.PI / 2, 5, 4); stairs(-m * 10.800, 0, m * 29, m > 0 ? Math.PI / 2 : -Math.PI / 2, 5, 4);
      for (let i = 0; i < 6; i++) W.spawns[m > 0 ? 0 : 1].push(v3(-5 + i * 2, 1.6, m * 30.5));
      trim(0, 1.6, m * 29, 16, 7); trim(m * 24, 4.4, 9, 6.5, 6.5); trim(m * 24, 4.4, -9, 6.5, 6.5); trim(m * 13, 2.5, m * 13.500, 5.5, 1.2, .78); trim(-m * 13, 2.5, m * 13.500, 5.5, 1.2, -.78); trim(m * 17, 1.6, m * 23, 4, 4, .5);
      box(0, 0, m * 33.400, 18, 6, 1.4, 0, 'block'); column(-7, 1.6, m * 26.200, 5, false); column(7, 1.6, m * 26.200, 5, false); box(0, 7.1, m * 26.200, 16, .7, 1.6, 0, 'marble'); brazier(-4.600, 1.6, m * 26.300); brazier(4.600, 1.6, m * 26.300);
      banner(-4, 5.800, m * 32.600, m > 0 ? Math.PI : 0, m > 0 ? 0 : 1, 4); banner(4, 5.800, m * 32.600, m > 0 ? Math.PI : 0, m > 0 ? 0 : 1, 4);
      // two towers a side with a high bridge between
      box(m * 24, 0, 9, 6.5, 4.4, 6.5, 0, 'block'); box(m * 24, 0, -9, 6.5, 4.4, 6.5, 0, 'block'); box(m * 24, 4, 0, 3, .4, 11.6, 0, 'marble');
      stairs(m * 24, 0, 19.950, Math.PI, 3.600, 11); stairs(m * 24, 0, -19.950, 0, 3.600, 11);
      box(m * 21.200, 4.4, 9, .6, 1.2, 4.5, 0, 'marble'); box(m * 21.200, 4.4, -9, .6, 1.2, 4.5, 0, 'marble'); pack(m * 24, 4.4, 0); column(m * 26.200, 4.4, 11.200, 5, false); column(m * 26.200, 4.4, -11.200, 5, true);
      // cover
      box(m * 13, 0, m * 13.500, 5.5, 2.5, 1.2, .78, 'block'); box(-m * 13, 0, m * 13.500, 5.5, 2.5, 1.2, -.78, 'block'); box(m * 16.500, 0, m * 3, 1.3, 1.25, 3.4, 0, 'marble'); box(m * 16.500, 0, -m * 6, 1.3, 2.8, 4, .1, 'block');
      box(m * 5, 0, m * 16, 2.6, 1.3, 2.6, .4, 'block'); box(-m * 5.500, 0, m * 17, 4.5, 2.6, 1.2, .2, 'block'); column(m * 10, 0, m * 19.500, 5.5, false); column(-m * 14, 0, m * 21, 3, true); column(m * 29.500, 0, 0, 7, false);
      box(m * 17, 0, m * 23, 4, 1.6, 4, .5, 'block'); pack(m * 17, 1.6, m * 23); pack(-m * 18, 0, m * 14); rubble(-m * 9, 0, m * 21, 10, 4); rubble(m * 19, 0, m * 17, 12, 5); brazier(m * 11, 0, m * 10.500); brazier(-m * 11, 0, m * 10.500);
    });
    for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2 + .087; if (i % 4 === 1 || Math.abs(Math.cos(a)) < .3) continue; box(Math.cos(a) * 34.300, 0, Math.sin(a) * 34.300, .9, R() < .35 ? .6 : 1.3, 5.300, -a, 'block'); }
    // great brass armillary turning over the shaft
    W.anim.push(['armillary', 0, 11, 0]);
    for (let i = 0; i < 26; i++) { const a = R() * 6.283, r = 46 + R() * 22, h = 10 + R() * 34, w = 3 + R() * 6; const g = boxUV(new THREE.ConeGeometry(w, h, 6, 1).toNonIndexed(), 6); put('rock', g, Math.cos(a) * r, -14 + h * .3, Math.sin(a) * r, R() * 6); }
  }
  if (id === 'coliseum') W.bases = [v3(0, 2.4, 27.300), v3(0, 2.4, -27.300)]; if (id === 'spire') W.bases = [v3(0, 1.6, 28.300), v3(0, 1.6, -28.300)];
  for (const q of W.pits) W.holes.push({ x: q.x, z: q.z, r: q.r, t0: -9, in: .01, u: 1e9 });
  // island underside
  if (M.island !== false) { const g = new THREE.CylinderGeometry(W.fallR - .6, 5, 26, 64, 14, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + (y < 12 ? .16 * Math.sin(a * 5 + y * .4) + .12 * Math.sin(a * 11 - y * .8) + .06 * Math.sin(a * 23 + y) : 0); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); if (y < 12) p.setY(i, y - 3 * Math.abs(Math.sin(a * 7))); } g.computeVertexNormals(); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 24, u.getY(i) * 4); put('rock', g, 0, -15.900, 0); }
  // far islands
  for (let i = 0; i < 14; i++) { const a = R() * 6.283, r = 95 + R() * 120, s = 6 + R() * 16, g = G.rock[i % 4].clone(); g.scale(s, s * (.8 + R()), s); const p = g.attributes.position; for (let k = 0; k < p.count; k++) if (p.getY(k) > s * .15) p.setY(k, s * .15 + (p.getY(k) - s * .15) * .15); g.computeVertexNormals(); boxUV(g, 8); put('rock', g, Math.cos(a) * r, -24 + R() * 34, Math.sin(a) * r, R() * 6); }

  const mats = { stone: weathered(pbr('flag', M.stone)), block: weathered(pbr('block', M.block)), rock: weathered(pbr('rock', M.rock), .9), marble: weathered(pbr('marble', M.marble), .55), metal: borable(pbr('metal', M.metal || '#b98a4a', { envMapIntensity: 1.3 }), true), plank: weathered(plankMat(M), .35), glow: glowMat(M.glow || '#ffb04a'), gem: gemMat(M.gem || '#7ad0ff'), cloth: pbr('cloth', M.cloth || '#8a3030', { side: THREE.DoubleSide }), wood: pbr('wood', '#fff'), hedge: pbr('cloth', '#22401a') };
  for (const k of ['glow', 'gem', 'cloth', 'wood', 'hedge']) borable(mats[k]);
  const stone = []; STILL.list = [];
  for (const k in geo) if (geo[k].length) { const o = new THREE.Mesh(mergeGeometries(geo[k]), mats[k]); o.castShadow = o.receiveShadow = true; W.root.add(stillShadow(o)); geo[k].length = 0; if (['stone', 'block', 'rock', 'marble', 'plank'].includes(k)) stone.push(o); }
  depthFirst(stone);
  W.cols.push(roomFloor()); indexCols(); bakeContact(); buildSky(M); buildDressing(M); const moving = W.rot; W.rot = []; buildNav(); closeHavens(); layTape(); aimPads(); W.rot = moving; markHazards();   // the graph covers the floor; what turns on it is walked around
}

// soft shading where walls, columns and steps meet the floor, painted once per arena from above
function bakeContact() {
  const N = 1024, S = WEATHER.uAS.value, k = N / S, c = cv(N, N, g => { g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.fillStyle = '#fff'; for (const q of W.cols) { if (q.floor || q.y0 > .3 || q.y1 < .3) continue; g.save(); g.translate((q.x + S / 2) * k, (q.z + S / 2) * k); if (q.t === 0) { g.rotate(Math.atan2(-q.s, q.c)); g.fillRect(-q.hx * k, -q.hz * k, q.hx * 2 * k, q.hz * 2 * k); } else { g.beginPath(); g.arc(0, 0, q.r * k, 0, 7); g.fill(); } g.restore(); } });
  const sm = n => cv(n, n, g => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, n, n); }), a = sm(128), b = sm(56), out = cv(512, 512, g => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, 512, 512); g.globalAlpha = .5; g.drawImage(a, 0, 0, 512, 512); });
  if (WEATHER.uAO.value) WEATHER.uAO.value.dispose(); const t = new THREE.CanvasTexture(out); t.flipY = false; WEATHER.uAO.value = t;
}
// ---- sky, sun, clouds below
let sun, hemi, skyMesh, seaMesh, envRT;
function buildSky(M) {
  const s = M.sky; const dir = v3(...s.dir).normalize(); W.sunDir = dir;
  const skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { nz: NZ, top: { value: new THREE.Color(s.top) }, mid: { value: new THREE.Color(s.mid) }, low: { value: new THREE.Color(s.low) }, sunC: { value: new THREE.Color(s.sun) }, cl: { value: new THREE.Color(s.cloud) }, cd: { value: new THREE.Color(s.cloudD) }, sd: { value: dir }, t: { value: 0 }, st: { value: s.noAurora ? 2 : s.stars } },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 d;uniform vec3 top,mid,low,sunC,cl,cd,sd;uniform float t,st;${RNOISE}
     void main(){vec3 v=normalize(d);float h=v.y;vec3 c=mix(low,mid,smoothstep(-.02,.2,h));c=mix(c,top,smoothstep(.12,.62,h));
      float m=max(dot(v,sd),0.);c+=sunC*(pow(m,6.)*.32+pow(m,60.)*.6);
      if(st>.5&&st<1.5||st>1.5){vec2 q=v.xz/(abs(h)+.35)*70.;vec2 i=floor(q);float r=h21(i+.5);vec2 o=h22(i)-.5;float s=smoothstep(.11,.0,length(fract(q)-.5-o*.6))*step(.93,r)*smoothstep(.05,.4,h);c+=s*vec3(.8,.9,1.)*(1.+.6*sin(t*2.+r*90.));
       if(st<1.5){float an=atan(v.x,v.z);float w=fbm(vec2(an*3.+t*.02,t*.05),999.);float y=h-.24-.2*w;float cur=exp(-abs(y)*9.)*step(0.,y)+exp(-y*y*900.)*.6;float ray=.45+.75*fbm(vec2(an*26.+t*.12,h*1.5),999.);c+=mix(vec3(.12,.95,.55),vec3(.45,.3,.95),smoothstep(.0,.3,y))*cur*ray*.75*smoothstep(-.4,.5,cos(an-.6));}else{vec2 mo=vec2(dot(v,normalize(cross(sd,vec3(0.,1.,0.)))),v.y-sd.y);float md=length(mo);if(m>0.){float disc=smoothstep(.085,.08,md);c=mix(c,vec3(2.1,1.85,2.)*(.72+.4*fbm(mo*22.,999.)),disc);c+=vec3(.5,.35,.55)*exp(-md*7.);}}}
      if(h>-.05){vec2 p=v.xz/(h+.16)*1.1;float n=fbm(p*1.3+t*.006,999.),n2=fbm(p*1.3+sd.xz*.22+t*.006,999.);float k=smoothstep(.47,.76,n)*smoothstep(-.02,.16,h)*(1.-min(st,1.)*.55);float li=clamp((n-n2)*3.2+.55,0.,1.);vec3 cc=mix(cd,cl*1.12,li)+sunC*pow(m,8.)*.7*(1.-k*.6);c=mix(c,cc,k*.88);}
      c+=sunC*smoothstep(.9988,.9994,m)*(st>1.5?0.:st>.5?3.:16.);
      gl_FragColor=vec4(c,1.);}` });
  if (skyMesh) { scene.remove(skyMesh); skyMesh.geometry.dispose(); skyMesh.material.dispose(); } skyMesh = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 32), skyM); skyMesh.frustumCulled = false; skyMesh.renderOrder = -10; scene.add(skyMesh);
  const wet = M.sea === 'water', seaM = new THREE.ShaderMaterial({ transparent: !wet, depthWrite: wet, uniforms: { ...waterUniforms(), nz: NZ, t: { value: 0 }, lv: { value: M.sea === 'lava' ? 1 : M.sea === 'water' ? 2 : 0 }, a: { value: new THREE.Color(s.cloudD) }, b: { value: new THREE.Color(s.cloud) }, f: { value: new THREE.Color(s.low) }, sd: { value: dir } }, vertexShader: `varying vec3 w,w0;uniform float t,lv;${SWELL_GLSL}void main(){vec4 p=modelMatrix*vec4(position,1.);w0=p.xyz;if(lv>1.5){vec3 m;vec2 s;swell(w0.xz,t,m,s);p.xyz+=m;}w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`, fragmentShader: `varying vec3 w,w0;uniform float t,lv;uniform vec3 a,b,f,sd;${RNOISE}${WATER_GLSL}${SWELL_GLSL}void main(){vec2 p=w.xz*.018+t*.012;float q=fbm(p*1.7-t*.01,999.);float n=fbm(p+q*.9,999.),n2=fbm(p+q*.9+sd.xz*.09,999.);float l=clamp((n-n2)*4.+.5,0.,1.);float d=length(w.xz);if(lv>1.5){vec2 z=w.xz*.07;float q2=fbm(z+t*.03+fbm(z*1.7-t*.03,999.)*1.1,999.),v2=pow(max(0.,1.-abs(2.*q2-1.)),6.);vec3 mv;vec2 tl;swell(w0.xz,t,mv,tl);vec3 k=water(vec3(w.x,w0.y,w.z),vec2(0.),t,1.,2.4,tl).rgb;k+=vec3(.02,.2,.2)*uSunC*smoothstep(.1,1.,mv.y)*.6;float fo=smoothstep(.3,.95,mv.y)*smoothstep(.42,.62,fbm(w0.xz*.35-t*.04,999.))+smoothstep(.76,1.,v2)*.3;k=mix(k,vec3(.75,.88,.9)*(.35+.5*uSunC),min(fo*.75,.8));gl_FragColor=vec4(mix(k,f,smoothstep(70.,340.,d)),1.);return;}vec3 c=mix(a*.8,b,l*.8+.2*n);c=mix(c,f,smoothstep(90.,330.,d));if(lv>.5){vec2 z=w.xz*.05;float q1=fbm(z+t*.02+fbm(z*1.6-t*.015,999.)*1.3,999.),v=pow(max(0.,1.-abs(2.*q1-1.)),5.),h=smoothstep(.5,.75,fbm(z*.6-t*.01,999.));c=mix(vec3(.05,.012,.01),vec3(1.7,.32,.03),clamp(v*.9+h*.8,0.,1.));c=mix(c,f*1.2,smoothstep(110.,340.,d));gl_FragColor=vec4(c,1.);return;}gl_FragColor=vec4(c,smoothstep(.18,.5,n)*.95*(1.-smoothstep(300.,390.,d)*.7));}` });
  if (seaMesh) { scene.remove(seaMesh); seaMesh.geometry.dispose(); seaMesh.material.dispose(); } seaMesh = new THREE.Mesh(wet ? seaGeo() : new THREE.CircleGeometry(390, 64).rotateX(-Math.PI / 2), seaM); seaMesh.position.y = W.seaY; seaMesh.renderOrder = -9; scene.add(seaMesh);
  if (!sun) { sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; const c = sun.shadow.camera; c.left = -42; c.right = 42; c.top = 42; c.bottom = -42; c.near = 10; c.far = 170; sun.shadow.bias = -.0004; sun.shadow.normalBias = .045; scene.add(sun, sun.target); hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, .4); scene.add(hemi); }
  sun.shadow.mapSize.set(QUAL[Q].shadow, QUAL[Q].shadow); { const c = sun.shadow.camera, e = (M.ext || 40) + 2; c.left = c.bottom = -e; c.right = c.top = e; c.updateProjectionMatrix(); } sun.color.set(s.sun); sun.intensity = s.sunI; sun.position.copy(dir).multiplyScalar(M.big ? 112 : 85); sun.shadow.camera.far = M.big ? 225 : 170; sun.shadow.camera.updateProjectionMatrix(); sun.shadow.normalBias = M.big ? .06 : .045; hemi.color.set(s.top).lerp(new THREE.Color('#fff'), .3); hemi.groundColor.set(s.fog); hemi.intensity = s.amb;
  scene.fog = new THREE.FogExp2(new THREE.Color(s.fog), .0042);
  const es = new THREE.Scene(); const a = skyMesh.clone(), b = seaMesh.clone(); es.add(a, b); const pm = new THREE.PMREMGenerator(renderer); if (envRT) envRT.dispose(); envRT = pm.fromScene(es, .02, 1, 800); scene.environment = envRT.texture; scene.environmentIntensity = s.stars ? 1.1 : .85; pm.dispose();
  FX.exposure = M.exp; fitSun(); BNC.left = 4; BNC.t = 0; askProbe(); MARKS_ON.L.length = 0;
  if (M.sea === 'water') addPool({ x: 0, z: 0, hx: 390, hz: 390, sea: true, level: () => W.seaY });
}

// ---- moving scenery and plants
const WIND = { value: 0 };
function clothMat(o, amp) { const m = new THREE.MeshStandardMaterial(Object.assign({ side: THREE.DoubleSide, roughness: .85, normalMap: TEX.cloth.normalMap }, o)); m.onBeforeCompile = s => { s.uniforms.wt = WIND; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float wt;').replace('#include <begin_vertex>', `#include <begin_vertex>\n{float k=1.-uv.y;transformed.z+=k*${amp.toFixed(2)}*(sin(wt*2.1+k*4.+position.x*1.4)+.5*sin(wt*3.7+k*7.));transformed.x+=k*.06*sin(wt*1.6+k*3.);}`); }; return m; }
const bannerArt = [];   // one picture a team, painted once and used in every arena
function buildDressing(M) {
  for (const a of W.anim.splice(0)) {
    if (a[0] === 'banner') {
      const [, x, y, z, yaw, team, h] = a, t = bannerArt[team] || (bannerArt[team] = cvTex(256, 640, (g, w, H) => { g.fillStyle = team ? '#4b2a78' : '#a8701a'; g.fillRect(0, 0, w, H); const G2 = g.createLinearGradient(0, 0, 0, H); G2.addColorStop(0, 'rgba(255,255,255,.12)'); G2.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = G2; g.fillRect(0, 0, w, H); g.strokeStyle = g.fillStyle = team ? '#e2cfff' : '#fff0c2'; g.lineWidth = 9; g.strokeRect(18, 18, w - 36, H - 36); g.lineWidth = 3; g.strokeRect(32, 32, w - 64, H - 64); g.translate(w / 2, H * .42); g.lineWidth = 9; if (team) { g.beginPath(); g.arc(0, 0, 66, 0, 7); g.fill(); g.fillStyle = '#4b2a78'; g.beginPath(); g.arc(28, -14, 58, 0, 7); g.fill(); } else { g.beginPath(); g.arc(0, 0, 36, 0, 7); g.fill(); for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(-9, -46); g.lineTo(9, -46); g.lineTo(0, i % 2 ? -72 : -92); g.fill(); } } }));
      const g = new THREE.PlaneGeometry(h * .42, h, 8, 24); g.translate(0, -h / 2, 0); const o = new THREE.Mesh(g, thin(clothMat({ map: t }, .16), [.6, .5, .45], 'banner')); o.position.set(x, y, z); o.rotation.y = yaw; o.castShadow = true; W.root.add(o);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, h * .5, 8).rotateZ(Math.PI / 2), pbr('metal', '#d9ab58')); rod.position.copy(o.position); rod.rotation.y = yaw; W.root.add(rod);
    }
    if (a[0] === 'pool') { const m = poolMat(1), o = new THREE.Mesh(new THREE.CircleGeometry(a[4], 48).rotateX(-Math.PI / 2), m); o.position.set(a[1], a[2] + .02, a[3]); o.renderOrder = 2; W.root.add(o); addPool({ x: a[1], z: a[3], hx: a[4], hz: a[4], r: a[4], level: () => a[2] + .02 }); W.anim.push(() => { if (Math.random() < .5) { const q = rnd(6.28); P(a[1] + Math.cos(q) * 1.600, a[2] + 1.700, a[3] + Math.sin(q) * 1.600, Math.cos(q) * rnd(.4, 1.500), rnd(1.500, 3), Math.sin(q) * rnd(.4, 1.500), 1, .07, .04, 14, [.7, .8, 1], .7, { add: .4, grav: 6 }); } }); }
    if (a[0] === 'armillary') { const grp = new THREE.Group(), m = pbr('metal', '#d9a75a', { envMapIntensity: 1.6 }); const rs = [6.4, 5.5, 4.6].map((r, i) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, .17, 10, 90), m); o.castShadow = true; o.rotation.set(i * .9, i * 1.3, 0); grp.add(o); return o; }); const core = new THREE.Mesh(G.sph, new THREE.MeshStandardMaterial({ color: '#0c2230', emissive: '#7fe0ff', emissiveIntensity: 3.2 })); core.geometry.keep = true; core.scale.setScalar(1.1); grp.add(core); grp.position.set(a[1], a[2], a[3]); W.root.add(grp); W.anim.push(() => { rs.forEach((o, i) => { o.rotation.x = T * (.2 + i * .1) + i; o.rotation.y = T * .13 * (i + 1); }); core.position.y = Math.sin(T) * .25; }); }
  }
  // glowing leylines cut into the floor
  if (!ARENAS[W.kind]) { const ley = new THREE.Mesh(new THREE.RingGeometry(W.kind === 'spire' ? 11 : 8.6, 33.5, 128, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { nz: NZ, uHole: WEATHER.uHole, t: WIND, c: { value: new THREE.Color(M.snow ? '#6fe0ff' : '#ffab4a') } }, vertexShader: 'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(0,.025,0),1.);}', fragmentShader: `varying vec3 w;uniform float t;uniform vec3 c;uniform vec3 uHole[10];${RNOISE}float ln(float d,float s){return 1.-smoothstep(s*.4,s,abs(d));}
    void main(){for(int i=0;i<10;i++)if(uHole[i].z>0.&&length(w.xz-uHole[i].xy)<uHole[i].z)discard;float r=length(w.xz),a=atan(w.z,w.x);float k=ln(r-13.,.07)+ln(r-13.5,.035)+ln(r-24.,.07)+ln(r-24.5,.035);float s=a/6.28318*16.;float f=abs(fract(s)-.5)/16.*6.28318*r;k+=(1.-smoothstep(.02,.05,abs(f)))*step(13.5,r)*step(r,24.);
    float g=a/6.28318*64.;vec2 q=vec2(fract(g)-.5,(r-23.2)/1.1);float n=h21(vec2(floor(g),3.));float gl=ln(q.x+.25*sin(q.y*6.+n*20.),.09)*step(abs(q.y),.42)+ln(q.y-.3*(n-.5),.1)*step(abs(q.x),.3)*step(.4,n);k+=gl*step(.25,n);
    float p=.35+.65*pow(.5+.5*sin(r*.5-t*1.6),4.);k*=p*(.4+.8*fbm(w.xz*.5,999.));if(k<.01)discard;gl_FragColor=vec4(c*k*1.15,1.);}` })); ley.position.y = .002; ley.renderOrder = 1; W.root.add(ley); }
  // grass and flowers in the cracks
  const n = M.bare ? 0 : QUAL[Q].grass, R = seeded(77), bl = bladeGeo();
  const gm = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, vertexColors: true, roughness: .62, color: M.snow ? '#9fb8c4' : '#93a83e' }); gm.onBeforeCompile = s => { s.uniforms.wt = WIND; s.uniforms.uHole = WEATHER.uHole; s.uniforms.uTread = TREAD; s.uniforms.nz = NZ; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float wt;uniform vec3 uHole[10];uniform vec4 uTread[4];uniform sampler2D nz;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{float k=position.y/.42;vec3 o=instanceMatrix[3].xyz;for(int i=0;i<10;i++)if(length(o.xz-uHole[i].xy)<uHole[i].z)transformed*=0.;float gust=textureLod(nz,o.xz*.018-vec2(wt*.035,wt*.02),3.).r;mat3 im=mat3(instanceMatrix);vec3 push=vec3(gust-.38,0.,(gust-.38)*.6)*k*k*.62+vec3(sin(wt*3.1+o.x*2.+o.z*1.3),0.,cos(wt*2.7+o.z*2.2))*k*k*.022;for(int i=0;i<4;i++)if(uTread[i].w>0.){vec2 d=o.xz-uTread[i].xz;float l=length(d);if(l<.9&&abs(o.y-uTread[i].y)<1.){float f=1.-l/.9;push+=vec3(d.x/(l+.05),-.55,d.y/(l+.05))*f*k*.42;}}transformed+=(push*im)/dot(im[0],im[0]);}'); };
  thin(gm, [.75, 1, .35], 'grass');
  const gr = new THREE.InstancedMesh(bl, gm, n), c = new THREE.Color(), e = new THREE.Euler(); let i = 0, tries = 0;
  while (i < n && tries++ < (M.big ? 9000 : 4000)) { const a = R() * 6.283, r = 10 + Math.sqrt(R()) * (M.big ? W.fallR - 12 : 24), cx = Math.cos(a) * r, cz = Math.sin(a) * r; let near = R() < .12; for (const k of W.cols) if (k.y0 >= 0 && k.y0 < .1 && inside(k, cx, cz, .8)) near = true; if (!near) continue; const m = 8 + Math.floor(R() * 26); for (let k = 0; k < m && i < n; k++) { const x = cx + (R() - .5) * 1.5, z = cz + (R() - .5) * 1.5; if (Math.hypot(x, z) > W.fallR - .6 || (W.rotors.length && rotorUnder({ x, y: 0, z })) || groundAt(x, z, 9, .02) > .05 || groundAt(x, z, 9, .02) < -1) continue; const s = .5 + R() * .9; e.set((R() - .5) * .5, R() * 6.283, (R() - .5) * .5); gr.setMatrixAt(i, _m.compose(_a.set(x, -.02, z), _q.setFromEuler(e), _s.set(s, s, s))); gr.setColorAt(i, c.setHSL(M.snow ? .55 : .17 + R() * .07, M.snow ? .12 : .4, .4 + R() * .3)); i++; } }
  gr.count = i; gr.receiveShadow = true; W.root.add(gr);
  // health flasks and the surge shard
  for (const p of W.packs) {
    const g = new THREE.Group(); g.position.copy(p.p); W.root.add(g); p.g = g; p.in = new THREE.Group(); g.add(p.in);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.62, .06, 8, 40).rotateX(Math.PI / 2), pbr('metal', '#d9ab58')); ring.position.y = .06; g.add(ring);
    if (p.k === 'hp') { const gl = new THREE.MeshPhysicalMaterial({ color: '#ffd9d2', roughness: .06, metalness: 0, transparent: true, opacity: .32, clearcoat: 1, depthWrite: false }); const liq = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.2, .02], [.26, .14], [.22, .27], [0, .3]].map(q => new THREE.Vector2(...q)), 24), new THREE.MeshStandardMaterial({ color: '#7a0612', emissive: '#ff2a35', emissiveIntensity: 1.7, roughness: .3 })); const bot = new THREE.Mesh(new THREE.LatheGeometry([[0, -.03], [.23, 0], [.31, .14], [.25, .32], [.1, .42], [.09, .55], [.13, .58]].map(q => new THREE.Vector2(...q)), 28), gl); const ck = new THREE.Mesh(new THREE.CylinderGeometry(.09, .075, .14, 10), pbr('wood', '#fff')); ck.position.y = .62; p.in.add(liq, bot, ck); p.in.scale.setScalar(1.15); }
    else { const c1 = new THREE.Mesh(new THREE.OctahedronGeometry(.42, 0).scale(.7, 1.5, .7), new THREE.MeshStandardMaterial({ color: '#c23a8c', emissive: '#d0408f', emissiveIntensity: .22, roughness: .06, envMapIntensity: 2.4, flatShading: true })); c1.position.y = .4; c1.castShadow = true; p.in.add(c1); }
  }
}
function stepWorld(dt) {
  if (!ROOM.on) stepHazards(dt);
  W.holes = W.holes.filter(h => h.u > T); W.cor = W.cor.filter(h => h.u > T); WEATHER.uCT.value = T % 1000;
  WEATHER.uHole.value.forEach((v, i) => { const h = W.holes[i]; h && T > h.t0 ? v.set(h.x, h.z, h.r * openK(h)) : v.set(0, 0, 0); });
  stepBores();
  { let i = W.holes.length; for (const b of W.bores) if (i < 10 && boreUp(b) && Math.abs(b.p.y) < .1) WEATHER.uHole.value[i++].set(b.p.x, b.p.z, boreR(b) * .86); }   // grass and painted lines know about these
  WEATHER.uCor.value.forEach((v, i) => { const h = W.cor[W.cor.length - 1 - i]; h ? v.set(h.x, h.z, h.r * Math.sqrt(clamp((T - h.t0) / h.in, 0, 1)), clamp((h.u - T) / 2, 0, 1)) : v.set(0, 0, 0, 0); });
  FX.dark = damp(FX.dark || 0, (FX.darkU || 0) > T ? 1 : 0, 2.5, dt); const sk = skyNow(); const mood = ROOM.on ? 1 : .74;   // less light from everywhere at once and more from the sun, so that shadows are deep
  sun.intensity = sk.sunI * (ROOM.on ? 1 : 1.14) * (1 - .72 * FX.dark); hemi.intensity = sk.amb * mood * (1 - .45 * FX.dark); scene.environmentIntensity = (sk.stars ? 1.1 : .85) * mood * (sk.env || 1) * (1 - .5 * FX.dark);
  stepMoon(dt);
  stepEclipse(dt);
  stepStorm(dt);
  stepVision(dt);
  if (ROOM.on) { WIND.value += dt; const c = ROOM.c; if (Math.random() < dt * 7) P(c.x + rnd(-6, 6), rnd(.2, 4), c.z + rnd(-6, 6), rnd(-.2, .2), rnd(.02, .15), rnd(-.2, .2), 5, .025, .025, 14, [1, .75, .5], .6, { hdr: 1.6, fin: .3 }); return; }   // none of the arena is on show
  WIND.value += dt; skyMesh.material.uniforms.t.value += dt; seaMesh.material.uniforms.t.value += dt; for (const f of W.anim) if (typeof f === 'function') f();
  for (const p of W.packs) { p.in.visible = p.up; p.in.rotation.y = T * 1.4; p.in.position.y = .45 + Math.sin(T * 2 + p.p.x) * .1; if (p.up && Math.random() < dt * 5) { const c = p.k === 'hp' ? [1, .16, .16] : EL.arcane.l; P(p.p.x + rnd(-.5, .5), p.p.y + .1, p.p.z + rnd(-.5, .5), 0, rnd(.5, 1.2), 0, 1.1, .06, .01, 14, c, .9, { hdr: 2.500 }); } }
  const fr = Q ? 26 : 12; for (const f of W.flames) if (Math.random() < dt * fr) { const s = f.s; P(f.p.x + rnd(-.25, .25) * s, f.p.y + .1, f.p.z + rnd(-.25, .25) * s, rnd(-.2, .2), rnd(1.2, 2.200), rnd(-.2, .2), rnd(.45, .85), .5 * s, .1, 3, MAPS[W.map].snow ? [.25, .65, 1] : EL.fire.l, .75, { hdr: 1.900, rot: rnd(-.3, .3), spin: rnd(-1, 1), fin: .15 }); if (Math.random() < .12) P(f.p.x, f.p.y + .5, f.p.z, rnd(-.5, .5), rnd(1.500, 3), rnd(-.5, .5), rnd(1, 2), .035, .01, 14, EL.fire.l2, 1, { hdr: 4 }); }
  if (Q > 0 && Math.random() < dt * 5) { const a = rnd(6.28), r = rnd(4, 32), q = MAPS[W.map].big ? camera.position : _n.set(0, 0, 0), x = q.x + Math.cos(a) * r, z = q.z + Math.sin(a) * r, g = groundAt(x, z, 3); if (g > -5) P(x, g + .7, z, rnd(.2, .7), .02, rnd(-.2, .3), rnd(6, 9), rnd(2, 3), rnd(4, 6), 2, MAPS[W.map].snow ? [.55, .7, .85] : [.9, .62, .46], .07, { add: .3, fin: .4, spin: rnd(-.1, .1) }); } // low drifting haze
  const we = MAPS[W.map].weather, cp = camera.position; for (const d of W.pads) if (Math.random() < dt * 16) P(d.p.x + rnd(-.6, .6), d.p.y + .2, d.p.z + rnd(-.6, .6), 0, rnd(4, 8), 0, rnd(.4, .7), .08, .05, 15, PAD_L, .8, { str: .05, add: .6, hdr: 1.6 });
  if (we === 'rain') { for (let i = 0; i < (Q ? 4 : 2); i++) P(cp.x + rnd(-12, 12), cp.y + rnd(3, 9), cp.z + rnd(-12, 12), 1.500, -24, .6, .5, .035, .035, 15, [.6, .78, .8], .5, { str: .045, add: .3 }); if (Math.random() < dt * 40) { const x = cp.x + rnd(-10, 10), z = cp.z + rnd(-10, 10), g = groundAt(x, z, cp.y + 1); if (g > -5) P(x, g + .04, z, 0, .3, 0, .25, .05, .22, 6, [.7, .85, .85], .4, { add: .5 }); } }
  else if (we === 'ember') { if (Math.random() < dt * 45) P(cp.x + rnd(-14, 14), cp.y + rnd(-5, 3), cp.z + rnd(-14, 14), rnd(-.4, .8), rnd(.6, 2), rnd(-.4, .4), rnd(2, 4), .035, .015, 14, EL.fire.l, 1, { hdr: 4, fin: .2 }); }
  else if (we === 'petals') { if (Math.random() < dt * 26) P(cp.x + rnd(-13, 13), cp.y + rnd(1, 7), cp.z + rnd(-13, 13), rnd(.3, 1.400), rnd(-.9, -.4), rnd(-.4, .4), 6, .085, .085, 8, [.95, .55, .68], .9, { add: 0, spin: rnd(-3, 3), fin: .1 }); }
  else if (we === 'snow') { for (let i = 0; i < 2; i++) if (Math.random() < dt * 60) P(camera.position.x + rnd(-14, 14), camera.position.y + rnd(2, 8), camera.position.z + rnd(-14, 14), rnd(.2, 1.500), rnd(-1.8, -1), rnd(-.4, .4), 5, .04, .04, 14, [.8, .88, 1], .8, { add: .2, fin: .1 }); }
  else if (Math.random() < dt * 14) P(camera.position.x + rnd(-12, 12), rnd(0, 7), camera.position.z + rnd(-12, 12), rnd(-.2, .3), rnd(-.05, .15), rnd(-.2, .2), 5, .025, .025, 14, [1, .75, .4], .7, { hdr: 1.600, fin: .3 });
}

// ---- walkable graph for computer players and summoned creatures
function buildNav() {
  const N = W.nodes = [], grid = new Map(), st = 1.5, lim = Math.ceil(W.fallR / st), free = (x, y, z) => { const p = { x, z }; return !pushOut(p, .5, y + STEP, y + PH); };
  for (let i = -lim; i <= lim; i++) for (let j = -lim; j <= lim; j++) {
    const x = i * st, z = j * st, tops = new Set(); if (Math.hypot(x, z) > W.fallR) continue;
    const near = colsAt(x, z); for (const c of near) if (inside(c, x, z, .02)) tops.add(+c.y1.toFixed(2)); const L = [];
    for (const y of tops) { let ok = true; for (const c of near) if (c.y0 < y + PH && c.y1 > y + .05 && inside(c, x, z, -.2)) { ok = false; break; } if (ok && [[.8, 0], [-.8, 0], [0, .8], [0, -.8]].some(([a, b]) => groundAt(x + a, z + b, y + STEP, .02) < W.low)) ok = false; if (ok && free(x, y, z)) { const n = { i: N.length, x, y, z, e: [] }; N.push(n); L.push(n); } } if (L.length) grid.set(i + ',' + j, L);
  }
  const walk = (a, b, D) => { let y = a.y; const k = Math.ceil(D / .3); for (let s = 1; s <= k; s++) { const t = s / k, x = lerp(a.x, b.x, t), z = lerp(a.z, b.z, t), g = groundAt(x, z, y + STEP, .1); if (g < W.low || !free(x, Math.max(g, y - 4), z)) return false; y = g; } return Math.abs(y - b.y) < .45; };
  const link = (a, b, D) => { const dy = b.y - a.y; if (dy > 1.75 || dy < -W.drop) return; if (walk(a, b, D)) a.e.push([b.i, D + Math.max(0, -dy) * .3, false]); else if (dy > .3 && free((a.x + b.x) / 2, b.y - .1, (a.z + b.z) / 2)) a.e.push([b.i, D + 1.5, true]); else if (dy < -.6 && [.25, .5, .75].every(k => free(lerp(a.x, b.x, k), a.y + .1, lerp(a.z, b.z, k)))) a.e.push([b.i, D - dy * .4 + 1, false]); };   // or step off a ledge
  for (const [k, L] of grid) { const [i, j] = k.split(',').map(Number); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (a || b) { const M = grid.get((i + a) + ',' + (j + b)); if (M) for (const p of L) for (const q of M) link(p, q, Math.hypot(a, b) * st); } }
  W.grid = grid; W.st = st;
  // jump pads: a one-way step up to anything a launch can reach
  for (const d of W.pads) { const S = W.shaft, top = d.p.y + d.up * d.up / 46 - .5, p = N.filter(n => Math.abs(n.y - d.p.y) < .3).sort((a, b) => Math.hypot(a.x - d.p.x, a.z - d.p.z) - Math.hypot(b.x - d.p.x, b.z - d.p.z))[0]; if (p) for (const n of N) if (n.y > d.p.y + 1.800 && n.y < top && Math.hypot(n.x - d.p.x, n.z - d.p.z) < (S ? S.ri + 2.600 : 4.200)) p.e.push([n.i, 7, true, true]); }
  // nobody steps off a ledge into a corner they cannot walk out of
  const from = N.map(() => []), a = nearNode(W.spawns[0][0]); if (!a) return; const home = new Set([a.i]), q = [a.i]; for (const n of N) for (const [m] of n.e) from[m].push(n.i); while (q.length) for (const n of from[q.pop()]) if (!home.has(n)) { home.add(n); q.push(n); }
  for (const n of N) if (home.has(n.i)) n.e = n.e.filter(e => home.has(e[0]) || N[e[0]].y > n.y - .6);
}
function nearNode(p) { let b = null, bd = 1e9; const i = Math.round(p.x / W.st), j = Math.round(p.z / W.st); for (let r = 1; r < 4 && !b; r++) for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) { const L = W.grid.get((i + a) + ',' + (j + c)); if (L) for (const n of L) { const d = Math.hypot(n.x - p.x, n.z - p.z) + Math.abs(n.y - p.y) * 2.5; if (d < bd && n.e.length) { bd = d; b = n; } } } return b; }
function path(from, to, pads) {
  const a = nearNode(from), b = nearNode(to); if (!a || !b) return null; const g = new Map([[a.i, 0]]), par = new Map(), open = [[0, a.i]], done = new Set(); let it = 0;
  while (open.length && it++ < 9000) { let k = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[k][0]) k = i; const [, c] = open.splice(k, 1)[0]; if (c === b.i) { const out = []; let x = c; while (x !== undefined) { out.push(W.nodes[x]); x = par.get(x); } return out.reverse(); } if (done.has(c)) continue; done.add(c); for (const [n, w, , pad] of W.nodes[c].e) { if (pad && !pads) continue; const q = g.get(c) + w; if (q < (g.get(n) ?? 1e9)) { g.set(n, q); par.set(n, c); const m = W.nodes[n]; open.push([q + Math.hypot(m.x - b.x, m.z - b.z) + Math.abs(m.y - b.y), n]); } } } return null;
}
