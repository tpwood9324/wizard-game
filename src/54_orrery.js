// ============================================================ THE ORRERY: rings of floor that turn around a pit, and a pad in the pit that throws you up to the ring above
MAPS.orrery = { name: 'The Orrery', made: 'tdm', big: true, ext: 42, sky: { top: '#141a4a', mid: '#4a4a9a', low: '#f0a890', sun: '#ffd0b0', sunI: 4.2, dir: [-.45, .55, .5], amb: .95, fog: '#8a7aa8', cloud: '#ffd2c8', cloudD: '#5a4f8c', stars: 0 }, stone: '#a9a6bd', block: '#9794b0', rock: '#6f6a86', marble: '#e8e2ea', snow: 0, moss: '#7a7f8c', exp: 1.25, weather: 'motes' };

// one turning floor. w: radians a second. items: [angle, radius, width along the ring, height, depth, material]
function rotor(K, y, ri, r, w, thick, items, M) {
  const geo = {}, g = new THREE.Group(), add = (mat, q, x = 0, yy = 0, z = 0, yaw = 0) => { q = q.index ? q.toNonIndexed() : q; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); if (yaw) q.rotateY(yaw); q.translate(x, yy, z); (geo[mat] || (geo[mat] = [])).push(q); };
  const face = up => K.boxUV(new THREE.RingGeometry(ri, r, 96, 4).rotateX(up ? -Math.PI / 2 : Math.PI / 2)); add('flag', face(true)); add('block', face(false), 0, -thick);
  add('block', K.boxUV(new THREE.CylinderGeometry(r, r, thick, 96, 1, true)), 0, -thick / 2); const inn = new THREE.CylinderGeometry(ri, ri, thick, 96, 1, true).toNonIndexed(); inn.scale(-1, 1, 1); { const p = inn.attributes.position, n = inn.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -p.getX(i) / ri, 0, -p.getZ(i) / ri); } add('block', K.boxUV(inn), 0, -thick / 2);
  // brass rails and hour marks let into the floor, so the turning reads from any distance
  for (const q of [ri + .22, r - .22, (ri + r) / 2]) add('metal', new THREE.TorusGeometry(q, .07, 5, 120).rotateX(Math.PI / 2), 0, -.03); const n = Math.round((ri + r) / 2 * 2.6 / 6) * 6; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, big = i % 6 === 0, L = big ? r - ri - .5 : .9; const R = big ? (ri + r) / 2 : r - .7; add('metal', new THREE.BoxGeometry(big ? .14 : .08, .06, L), Math.sin(a) * R, -.005, Math.cos(a) * R, a); }
  const cols = []; for (const [a, R, ww, h, d, mat] of items) { const x = Math.sin(a) * R, z = Math.cos(a) * R; add(mat || 'marble', K.boxUV(new RoundedBoxGeometry(ww, h, d, 2, .08)), x, h / 2, z, a); add('metal', new THREE.BoxGeometry(ww + .12, .1, d + .12), x, h - .28, z, a); cols.push({ c: boxCol(x, y, z, ww, h, d, a), x, z, a }); }
  const mats = { flag: pbr('flag', M.stone), block: pbr('block', M.block), marble: pbr('marble', M.marble), metal: pbr('metal', '#d9a75a', { envMapIntensity: 1.500 }) };
  for (const k in geo) { const o = new THREE.Mesh(mergeGeometries(geo[k]), mats[k]); o.castShadow = o.receiveShadow = true; g.add(o); } g.position.y = y; W.root.add(g);
  W.cols.push(cylCol(0, y - thick, 0, r, thick, ri)); W.rotors.push({ y, ri, r, w, g, cols, da: 0 }); W.rot.push(...cols.map(q => q.c));
}
// the turning follows the round clock, which every player shares, so everyone sees the same walls in the same place
function stepRotors(dt) {
  if (!W.rotors.length) return; const was = W.clk; W.clk += dt; if (MS && MS.ph === 'fight') { const d = 1000 - phLeft - W.clk; W.clk += Math.abs(d) > .6 ? d : d * Math.min(1, dt * 2); } const s = W.clk - was, step = Math.abs(s) > .3 ? 0 : s;
  for (const o of W.rotors) { const a = o.w * W.clk, c = Math.cos(a), n = Math.sin(a); o.da = o.w * step; o.g.rotation.y = a; for (const q of o.cols) { q.c.x = q.x * c + q.z * n; q.c.z = q.z * c - q.x * n; q.c.c = Math.cos(q.a + a); q.c.s = Math.sin(q.a + a); } }
}
const rotorUnder = p => { for (const o of W.rotors) { const d = Math.hypot(p.x, p.z); if (d < o.r + .1 && d > o.ri - .1 && p.y > o.y - .2 && p.y < o.y + 3.6) return o; } return null; };
const spinPoint = (p, a) => { const c = Math.cos(a), n = Math.sin(a), x = p.x, z = p.z; p.x = x * c + z * n; p.z = z * c - x * n; };
// carries whoever stands on a ring, and lets them keep that speed when they jump off it
function ride(e) { const o = W.rotors.length && e.g ? rotorUnder(e.pos) : null; if (o) { spinPoint(e.pos, o.da); e.ridden = o; } else if (e.ridden) { if (!e.g) { e.vel.x += e.pos.z * e.ridden.w; e.vel.z -= e.pos.x * e.ridden.w; } e.ridden = null; } }

ARENAS.orrery = K => {
  const { box, cyl, column, stairs, pack, brazier, banner, rubble, trim, mirror, put, boxUV } = K, M = MAPS.orrery; W.fallR = 37; W.pv = v3(0, 0, 27); W.low = -6; W.drop = 8;
  // the still ground: an outer rim, and a dark bed under the rings
  const rim = new THREE.RingGeometry(23.75, 37, 120, 5).rotateX(-Math.PI / 2); boxUV(rim); put('stone', rim, 0, 0, 0); W.cols.push(Object.assign(cylCol(0, -3, 0, 37, 3, 23.75), { floor: true })); put('rock', new THREE.CylinderGeometry(37, 35, 3, 96, 1, true), 0, -1.5, 0); const bed = new THREE.RingGeometry(8, 24.2, 96, 2).rotateX(-Math.PI / 2); boxUV(bed); put('rock', bed, 0, -.95, 0);
  // the pit
  const PD = -4.4; const wall = new THREE.CylinderGeometry(8.1, 8.1, 3.7, 72, 2, true); wall.scale(-1, 1, 1); wall.computeVertexNormals(); boxUV(wall); put('block', wall, 0, PD + 1.85, 0); cyl(0, PD - 1, 0, 8.3, 1, 'marble', { seg: 72 });
  for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832; W.cols.push(boxCol(Math.sin(a) * 8.75, PD, Math.cos(a) * 8.75, 2.1, 3.75, 1.2, a)); if (i % 7 === 3) { put('metal', new THREE.BoxGeometry(.5, 3.2, .16), Math.sin(a) * 8, PD + 1.7, Math.cos(a) * 8, a); } }
  vent(0, PD, 0, 28); for (const r of [2.4, 5]) put('metal', new THREE.TorusGeometry(r, .08, 6, 72).rotateX(Math.PI / 2), 0, PD + .03, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; put('metal', new THREE.BoxGeometry(.12, .06, 2.2), Math.sin(a) * 3.7, PD + .02, Math.cos(a) * 3.7, a); }
  W.shaft = { y: 7.2, ri: 3.4, pit: PD, r: 8 };
  // three turning floors: two on the level going opposite ways, one overhead
  const q = Math.PI / 2; const tint = c => Object.assign({}, M, { stone: c }); rotor(K, 0, 8, 15.7, .17, .8, [[.3, 12, 3.6, 1.3, 1], [.3 + q, 11.6, 1.5, 3, 1.5, 'block'], [.3 + 2 * q, 12, 3.6, 1.3, 1], [.3 + 3 * q, 11.6, 1.5, 3, 1.5, 'block']], tint('#e3cfae'));
  rotor(K, 0, 15.85, 23.6, -.12, .8, [0, 1, 2, 3, 4, 5].map(i => i % 2 ? [i * 1.0472, 19.8, 5, 2.8, 1.1, 'block'] : [i * 1.0472, 19.4, 3.4, 1.3, 1.1]), tint('#7fa3cf'));
  rotor(K, 7.2, 3.4, 9.6, .22, .5, [0, 1, 2, 3].map(i => [i * q + .5, i % 2 ? 8.3 : 6.4, 2.8, 1.1, .6]), tint('#d9b9d6'));
  pack(0, 9.3, 0, 'surge'); W.anim.push(['armillary', 0, 21, 0]);
  mirror(m => {
    const fwd = m > 0 ? Math.PI : 0, team = m > 0 ? 0 : 1, out = m > 0 ? Math.PI / 2 : -Math.PI / 2;
    // each team's terrace
    box(0, 0, m * 31.6, 18, 1.6, 6, 0, 'block'); trim(0, 1.6, m * 31.6, 18, 6); stairs(0, 0, m * 25.8, m > 0 ? 0 : Math.PI, 7, 4); stairs(m * 11.8, 0, m * 31, -out, 4.4, 4); stairs(-m * 11.8, 0, m * 31, out, 4.4, 4); for (const s of [-1, 1]) { box(s * 6.4, 1.6, m * 29.2, 4, 1.1, .6, 0, 'marble'); column(s * 8, 1.6, m * 33.4, 6, false); brazier(s * 4.4, 1.6, m * 29.4); }
    box(0, 0, m * 35.2, 17, 5.6, 1.1, 0, 'block'); trim(0, 5.6, m * 35.2, 17, 1.1); banner(-4, 5.3, m * 34.55, fwd, team, 3.8); banner(4, 5.3, m * 34.55, fwd, team, 3.8); for (let i = 0; i < 6; i++) W.spawns[team].push(v3(-5.5 + i * 2.2, 1.6, m * 32.4)); W.bases[team] = v3(0, 1.6, m * 30.6);
    // a tall tower on each side, with a bridge to the upper ring
    box(m * 31, 0, 0, 8, 7.2, 9, 0, 'block'); trim(m * 31, 7.2, 0, 8, 9); stairs(m * 31, 0, 13.5, Math.PI, 3.4, 18, .5); stairs(m * 31, 0, -13.5, 0, 3.4, 18, .5); box(m * 18.3, 6.8, 0, 17.8, .4, 3.2, 0, 'marble'); for (const s of [-1, 1]) { box(m * 22.4, 7.2, s * 1.42, 4.6, .9, .34, 0, 'marble'); box(m * (13.4 + s * .6), 7.2, s * 1.42, 3, .9, .34, 0, 'marble'); column(m * 33.6, 7.2, s * 3.2, 4.4, s * m < 0); } box(m * 28.2, 7.2, m * 2.6, .6, 1.2, 2.6, 0, 'marble'); pack(m * 32.6, 7.2, 0);
    // cover around the rim
    box(m * 15.4, 0, m * 25.6, 5, 2.7, 1.2, .5, 'block'); trim(m * 15.4, 2.7, m * 25.6, 5, 1.2, .5); box(-m * 15.6, 0, m * 25, 3.6, 1.3, 1.3, -.55, 'marble'); box(m * 23.5, 0, m * 18, 1.3, 1.3, 3.6, -.6, 'marble'); box(-m * 24.2, 0, m * 17.6, 1.2, 2.7, 4.8, .62, 'block'); column(m * 20.4, 0, m * 27, 6, false); column(-m * 21.6, 0, m * 26, 3.2, true); rubble(-m * 19, 0, m * 24, 10, 4); rubble(m * 26, 0, m * 20, 8, 4); pack(m * 19.4, 0, m * 21.8); pack(-m * 26, 0, m * 21.4); pack(0, 0, m * 15.78); brazier(m * 27.4, 0, m * 13); brazier(-m * 27.4, 0, m * 13);
  });
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832 + .078; if (i % 5 === 2 || Math.abs(Math.sin(a)) > .86) continue; box(Math.cos(a) * 36.3, 0, Math.sin(a) * 36.3, .9, i % 3 ? 1.3 : .7, 5.3, -a, 'block'); }
};
