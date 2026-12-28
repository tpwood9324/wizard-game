// ============================================================ ARENAS, PART SEVEN: the wild. Six natural places, each closed in by cliffs, with ground everywhere and nothing to fall into
Object.assign(MAPS, {
  emerald: { name: 'Emerald Deep', made: 'hill', big: true, wild: true, ground: 'turf', ext: 58, sky: { top: '#2a6a8c', mid: '#8cc4a8', low: '#f4eeb4', sun: '#fff0b8', sunI: 5, dir: [.42, .84, .34], amb: 1.05, fog: '#8fb48c', cloud: '#fbffe8', cloudD: '#7fa890', stars: 0 }, stone: '#c4d08c', block: '#a4a686', rock: '#8a8d74', marble: '#d6d8bc', metal: '#b8984a', bark: '#a8957a', snow: 0, moss: '#4f8a2a', glow: '#8affb0', exp: 1.02, weather: 'motes', island: false },
  redcliff: { name: 'Redcliff Narrows', made: 'ctf', big: true, wild: true, ground: 'grit', ext: 66, sky: { top: '#2a72b8', mid: '#e0b088', low: '#ffdca8', sun: '#ffe0b0', sunI: 5.2, dir: [.4, .8, -.42], amb: 1, fog: '#d8a884', cloud: '#fff2dc', cloudD: '#c08c70', stars: 0 }, stone: '#f0b488', block: '#d0966c', rock: '#d08a5c', marble: '#f2cda0', metal: '#c89050', bark: '#c0a080', snow: 0, moss: '#a8884c', glow: '#5ae0e8', exp: .92, weather: 'motes', island: false },
  cenote: { name: 'Skylight Cenote', made: 'hill', wild: true, ground: 'turf', ext: 42, sky: { top: '#2478a8', mid: '#7cc8c0', low: '#e8f4c0', sun: '#fff4c8', sunI: 5.2, dir: [-.3, .9, .28], amb: 1.1, fog: '#7cb0a4', cloud: '#ffffff', cloudD: '#78a8a4', stars: 0 }, stone: '#c0d090', block: '#b4b498', rock: '#a8a68c', marble: '#e4e4cc', metal: '#b8984a', bark: '#a0907a', snow: 0, moss: '#4a9440', glow: '#5af0e0', exp: 1, weather: 'motes', island: false },
  redwood: { name: 'Elder Redwoods', made: 'tdm', wild: true, ground: 'turf', ext: 44, sky: { top: '#3c5c7c', mid: '#c4a88c', low: '#ffe0a8', sun: '#ffd8a0', sunI: 5.2, dir: [-.48, .74, .4], amb: 1.05, fog: '#b09c84', cloud: '#fff0dc', cloudD: '#94806c', stars: 0 }, stone: '#d0b88c', block: '#a89880', rock: '#8c8070', marble: '#dccdb0', metal: '#c08848', bark: '#b8927c', snow: 0, moss: '#5c8434', glow: '#ffc06a', exp: 1.04, weather: 'motes', island: false },
  frosthorn: { name: 'Frosthorn Valley', made: 'kc', big: true, wild: true, ground: 'grit', ext: 60, sky: { top: '#1c4a86', mid: '#7cb0d8', low: '#ffe0cc', sun: '#ffecd8', sunI: 4.6, dir: [-.46, .72, -.42], amb: .95, fog: '#a4c0d8', cloud: '#f8fcff', cloudD: '#7898b8', stars: 0 }, stone: '#b8c0c8', block: '#a4b0bc', rock: '#8894a4', marble: '#dce8f2', metal: '#b0a080', bark: '#907c6c', snow: 1, moss: '#56602c', glow: '#7ae0ff', gem: '#7ad0ff', exp: .92, weather: 'snow', island: false },
  cove: { name: 'Castaway Cove', made: 'ffa', wild: true, ground: 'grit', ext: 44, sky: { top: '#1f74c0', mid: '#80cce0', low: '#ffeccc', sun: '#fff2d0', sunI: 5, dir: [.5, .76, .36], amb: 1.05, fog: '#b4d8dc', cloud: '#ffffff', cloudD: '#88b8c8', stars: 0 }, sea: 'water', stone: '#ffe8c0', block: '#c4b090', rock: '#a8987c', marble: '#f0e2c4', metal: '#c89a58', plank: '#c8bca4', bark: '#c0ac90', snow: 0, moss: '#7c9a4c', glow: '#5ae8e0', exp: .88, weather: 'motes', island: false }
});

// ---- a jungle floor under giant trees: a rock in the middle with a fallen-trunk road to the ledges, and perches up in the trees
ARENAS.emerald = K => {
  const R = wildEdge(46, 51, 2.7, 1.3), H = a => 22 + 4 * Math.sin(a * 3 + .6) + 2 * Math.sin(a * 7), clumps = [], palms = [];
  W.fallR = 54; W.pv = v3(-3, 0, 25); W.drop = 10;
  wildGround(K, 58); cliffWall(K, R, H, { hills: 5 });
  const tree = (x, z, r, h) => { trunk(K, x, z, r, h); for (let i = 0; i < 7; i++) { const a = i * 2.4 + x, d = i ? 3.4 + (i % 3) * 1.5 : 0; clumps.push([x + Math.sin(a) * d, h - .5 + (i % 3) * 1.3, z + Math.cos(a) * d, 3.2, .5]); } };
  wildHalves(K, S => {
    const m = S.m, T = (x, z, r, h) => tree(m * x, m * z, r, h);
    S.den(42.4, 8.4);
    // the rock in the middle, a path up it from each side
    if (m > 0) { S.mesa(0, 0, 6.8, 4); K.pack(0, 4, 0, 'surge'); }
    S.trail(0, 16.8, 0, 6.2, 0, 4, 4.4); S.lowRock(3.8, 2.4, 2.6, 1.3, .8, 4); S.pack(-4.4, 4, 2.4);
    // a long ledge under each cliff, a path at both ends
    S.ledge(38.6, -13, 38.6, 13, 6.4, 4); S.trail(34.6, 29.6, 35.6, 17.6, 0, 4, 4.4); S.trail(34.6, -29.6, 35.6, -17.6, 0, 4, 4.4);
    S.crossing([6.2, 4, 2.6], [32.8, 4, 8.4]); S.trunk(20, 5.8, 1.1, 2.9);
    S.tallRock(37, 6.6, 1.6, 4, .2, 4, 2.3); S.lowRock(35, -6, 1.3, 3.6, .1, 4); S.lowRock(38, 14.6, 3.6, 1.4, .3, 4); S.pack(40.6, 4, 0); S.pack(37, 4, -13);
    // a perch round a great tree, with a cradle that swings from it to the rock
    T(26.4, -9.4, 1.7, 19); S.cyl(26.4, 7.5, -9.4, 4.3, .5, 'bark', { seg: 40 }); S.cyl(26.4, 7.96, -9.4, 4.1, .06, 'wood', { ghost: 1, seg: 40 }); S.vent(33.6, 4, -9.6, 17.4); S.lowRock(24, -6.6, 2, .9, .8, 8); S.pack(27.6, 8, -12.4);
    S.ferry([20.4, 8, -7.3], [8.8, 4.2, -3.2], 3, 3, 13, S.t * 6.5, 'bark', [['wood', 0, 0, 1.35, 3, .5, .2], ['wood', 0, 0, -1.35, 3, .5, .2]]);
    // a waterfall and the pool it fills
    const w = wildFall(-31.4, 34.4, 15, 5.4, S); wildWater(m * w[0], .16, m * w[1], { r: 4.6 }); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .3; if (i % 3 === 1) continue; S.boulder(w[0] + Math.sin(a) * 4.7, w[1] + Math.cos(a) * 4.7, 2.2, 1.3, .75, a); }
    S.pack(-22.6, 0, 27.6);
    // the forest floor
    T(13.4, 24.4, 1.4, 21); T(-15, 20, 1.5, 20); T(-22, 7.4, 1.25, 18); T(22.6, 38.4, 1.4, 21); T(-14.4, 36.4, 1.2, 19); T(9.6, 13, 1.15, 17);
    S.log(-9.6, 13.4, 7, .72, 1.1); S.log(20.4, 17.6, 7.6, .74, .4); S.tallRock(-8, 26.6, 4.6, 1.7, .2); S.lowRock(5.6, 26, 3.6, 1.6, -.4); S.tallRock(20.6, 28, 1.7, 4.6, .3); S.lowRock(-20.6, 14, 1.6, 4, -.3); S.tallRock(-28.4, 19.6, 4.4, 1.7, -.6); S.lowRock(-26, 1.6, 3.4, 1.6, .3); S.lowRock(27.6, 22, 3.4, 1.6, .4); S.tallRock(16.4, -2, 1.6, 4, .2); S.lowRock(12, 33, 3.8, 1.5, .1);
    S.pack(17, 0, 10.6); S.pack(-13, 0, 28.6); S.pack(29, 0, 4);
    for (const [x, z, l] of [[27.8, -7.4, 3.4], [23.4, -10.4, 4], [-14, 21.6, 6], [14.6, 23, 7], [10.4, 12.4, 5]]) clumps.push(...vines(K, [[m * x, l < 5 ? 7.6 : 15, m * z, l]]));
  });
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + .1, h = H(a) * (.55 + .3 * ((i * 5) % 4) / 4), e = W.cliff.point(a, h), len = 5 + (i * 7) % 5; clumps.push(...vines(K, [[e[0] - Math.sin(a) * .8, h, e[2] - Math.cos(a) * .8, len]])); }
  for (const [x, y, z, k] of rimSpots(46, 3, 0, 9)) clumps.push([x, y + 2.6 * k, z, 4.4 * k, .6]);
  leafClumps(clumps, { size: 1.15, hue: [.29, .55, .2] });
  plantAt(tuftGeo(7, 1.15, .26, .5, 9, .5), growSpots(fewOr(230), 50), { hue: [.27, .55, .3] });
  plantAt(tuftGeo(8, 2.3, .55, .55, 11, .75), growSpots(fewOr(46), 50, { seed: 12, open: 0 }), { hue: [.3, .55, .26], shadow: true });
};
// plants by quality: fewer of them on weak computers
const fewOr = n => Math.round(n * [.35, .65, 1, 1.25][Q]);
// a waterfall down the cliffs near (x, z). Returns where its pool belongs, for the half at +z
function wildFall(x, z, h, w, S) {
  const a = Math.atan2(x, z), r = W.cliff.R(a), at = r - .25, X = Math.sin(a) * at, Z = Math.cos(a) * at;
  fallSheet(S.m * X, h, S.m * Z, w, h + .3, a + Math.PI + S.flip);
  fallSheet(S.m * X * .992, h * .97, S.m * Z * .992, w * .6, h, a + Math.PI + S.flip);
  S.put('rock', G.rock[1].clone().scale(w * .62, 1.5, 2.4), X * 1.03, h + .3, Z * 1.03, a);
  for (const s of [-1, 1]) S.put('rock', G.rock[2].clone().scale(1.5, 2.2, 1.7), (at + .9) * Math.sin(a + s * (w * .62) / r), h - .6, (at + .9) * Math.cos(a + s * (w * .62) / r), s);
  const wet = v3(S.m * X * .96, .4, S.m * Z * .96);
  W.vis.push(dt => { if (Math.random() < dt * 26) P(wet.x + rnd(-w, w) * .4 * Math.cos(a), wet.y, wet.z - rnd(-w, w) * .4 * Math.sin(a), rnd(-.6, .6), rnd(.4, 1.6), rnd(-.6, .6), rnd(.8, 1.6), .5, 1.5, 2, [.8, .9, .95], .16, { add: .2, fin: .2 }); });
  return [X * (1 - 4.2 / at), Z * (1 - 4.2 / at)];
}

// ---- a canyon with a river across it: ledges climb both faces, and one great arch goes over the water
ARENAS.redcliff = K => {
  const R = wildEdge(34, 59, 3.4, 1.1), H = a => 27 + 5 * Math.sin(a * 2 + 1) + 3 * Math.sin(a * 5 + 2);
  W.fallR = 64; W.pv = v3(-2, 0, 31); W.drop = 10;
  // the river bed, a bank a half-step down each side, and the land
  wildSlab(K, 0, 0, 90, 8, -.55); cliffWall(K, R, H, { lean: .05, step: 1.9, hills: 3 });
  for (const s of [-1, 1]) { wildSlab(K, 0, s * 4.2, 90, 1.2, -.28); wildSlab(K, 0, s * 36.8, 90, 64); }
  wildWater(0, -.17, 0, { w: 74, d: 9.4 });
  for (let i = 0; i < 40; i++) { const x = -31 + i * 1.6, s = i % 2 ? 1 : -1, q = seeded(i + 3)(); K.put('rock', G.rock[i % 4].clone().scale(.45 + q * .5, .3 + q * .22, .4 + q * .3), x, -.12, s * (4.5 + q * .5), q * 6); }
  mover(K, [['bark', 0, -.3, 0, 4.4, .34, 3], ['wood', 0, -.02, 1.2, 4.4, .12, .3, 0, 1], ['wood', 0, -.02, -1.2, 4.4, .12, .3, 0, 1]], t => [22 * Math.sin(t * .22), .02 + .04 * Math.sin(t * 1.4), 0, .06 * Math.sin(t * .7)]);
  K.pack(0, 4, 0, 'surge');
  const palms = [], tufts = [];
  wildHalves(K, S => {
    const m = S.m, hoodoo = (x, z, r, h) => { rockPrism(K, roundOutline(m * x, m * z, r * .86), 0, h, { top: 'rock' }); W.cols.push(cylCol(m * x, 0, m * z, r * .9, h)); for (const [y, k, t] of [[h, 1.5, .8], [h + .8, 1.1, .7]]) { K.put('rock', K.boxUV(new THREE.SphereGeometry(1, 14, 8).scale(r * k, t * .62, r * k).toNonIndexed()), m * x, y + t * .4, m * z); W.cols.push(cylCol(m * x, y, m * z, r * k * .86, t)); } };
    S.den(50.2, 8.6);
    // two tables of rock either side of the river, and the arch between one of them and its twin
    S.mesa(12, 13, 5, 4); S.trail(12, 27.6, 12, 17.6, 0, 4, 4); if (m > 0) S.arch([9.6, 10.4], [-9.6, -10.4], 4, 3.8, 3, 1.1); S.lowRock(14, 14.6, 1.3, 3, .5, 4); S.pack(10, 4, 14.6);
    S.mesa(-13.4, 15.6, 4.2, 2.4); S.trail(-13.4, 26.4, -13.4, 19.2, 0, 2.4, 3.8); S.lowRock(-13.4, 13, 3.4, 1.2, .2, 2.4); S.pack(-15, 2.4, 16.6);
    // up the face: a ledge near home, a path along it, and a high ledge past the river
    S.ledge(30, 4, 30, 22, 4.5, 4); S.trail(26, 38, 27.8, 25, 0, 4, 4); S.trail(30.6, 7, 30.6, -4.4, 4, 8, 3.8); S.ledge(30.4, -8, 30.4, -20, 4.4, 8); S.vent(23, 0, -14, 21.4); S.trail(25.4, -36.4, 27.6, -23.4, 0, 8, 3.6);
    S.lowRock(27.4, 12.6, 1.2, 3.6, 0, 4); S.tallRock(29.4, 19, 3.6, 1.3, .2, 4, 2.2); S.lowRock(27.4, -11, 1.2, 3.4, 0, 8); S.tallRock(30, -17, 3.4, 1.3, -.2, 8, 2.2); S.pack(31.6, 4, 15.6); S.pack(31.4, 8, -13);
    // the canyon floor
    hoodoo(3.6, 21.4, 1.5, 6.4); hoodoo(-22.6, 26, 1.7, 8); hoodoo(21, 32.6, 1.4, 5.6); hoodoo(-5.6, 32.4, 1.2, 4.8);
    S.tallRock(-4, 14, 4.8, 1.7, .3); S.lowRock(4.4, 8.4, 3.6, 1.5, -.3); S.lowRock(-7.4, 7.4, 3.4, 1.5, .4); S.tallRock(20.6, 7.6, 1.7, 4.2, .2); S.lowRock(-22, 8.4, 3.6, 1.6, -.4); S.tallRock(-20.6, 18, 1.7, 4.4, -.2); S.lowRock(7.6, 31.8, 3.8, 1.6, .2); S.tallRock(-14, 35.4, 4.6, 1.7, -.3); S.lowRock(15, 40, 3.6, 1.6, .5); S.tallRock(20, 24, 1.6, 4, .1); S.lowRock(-22, 39, 1.6, 3.8, .3); S.log(-8.6, 22.6, 5.6, .6, .8);
    S.pack(-24, 0, 13.4); S.pack(17.6, 0, 20.6); S.pack(-9, 0, 28.6); S.pack(18, 0, 37);
    const w = wildFall(-34, 1.4, 19, 5, S); for (const [x, z] of [[24.6, 5.4], [-25.4, 5.8], [-17, 6.4], [15.6, 6]]) palms.push([m * x, 0, m * z, 5 + Math.abs(x) % 2]);
  });
  palmTrees(K, palms);
  for (const [x, y, z, k] of rimSpots(60, 5, 1, 10)) tufts.push([x, y, z, 1.6 * k]);
  plantAt(tuftGeo(9, .8, .06, .2, 5, .95), [...growSpots(fewOr(170), 60, { open: .2 }), ...tufts], { hue: [.14, .4, .42] });
};
// palms: a leaning trunk and a crown of fronds. L: [x, y, z, height]
function palmTrees(K, L) {
  const crowns = [];
  L.forEach(([x, y, z, h], i) => {
    const a = i * 2.4 + .6, d = h * .22, X = Math.sin(a) * d, Z = Math.cos(a) * d;
    K.put('bark', curveTube([[0, -.2, 0], [X * .2, h * .35, Z * .2], [X * .6, h * .72, Z * .6], [X, h, Z]], .3, .17, 18, 10), x, y, z);
    for (let j = 1; j < 9; j++) { const k = j / 9, b = k * k * .7 + k * .3; K.put('bark', new THREE.TorusGeometry(lerp(.29, .18, k), .035, 5, 14).rotateX(Math.PI / 2), x + X * b, y + h * k, z + Z * b); }
    leanCols(x, y, z, x + X * .55, y + h * .7, z + Z * .55, .28);
    crowns.push([x + X, y + h - .05, z + Z, 1 + (i % 3) * .12]);
    for (let j = 0; j < 4; j++) K.put('wood', new THREE.SphereGeometry(.17, 10, 8), x + X + Math.sin(j * 1.6) * .28, y + h - .25, z + Z + Math.cos(j * 1.6) * .28);
  });
  plantAt(tuftGeo(13, 3.3, .62, 1.05, 16, .42), crowns, { hue: [.25, .5, .3], shadow: true });
}

// ---- a sinkhole open to the sky, with a pool at the bottom, ledges winding up its walls and a root bridge across the top
ARENAS.cenote = K => {
  const R = a => 34 + .5 * Math.sin(4 * a + 1) + .4 * Math.sin(6 * a), H = a => 15 + 1.4 * Math.sin(a * 3) + .8 * Math.sin(a * 8 + 1), clumps = [];
  W.fallR = 37; W.pv = v3(12.4, 0, 13.6); W.drop = 9;
  // the pool, its bank, and the ground round it
  wildGround(K, 10, { y: -.55, mat: 'rock' }); wildGround(K, 9.4, { y: -.28, ri: 7.8, mat: 'rock' }); wildGround(K, 42, { ri: 8.7 }); cliffWall(K, R, H, { lean: .06, step: 1.1, hills: 3 });
  wildWater(0, -.15, 0, { r: 9 });
  for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, q = seeded(i + 40)(); K.put('rock', G.rock[i % 4].clone().scale(.6 + q * .4, .24 + q * .12, .4 + q * .2), Math.sin(a) * 8.8, -.08, Math.cos(a) * 8.8, a); }
  K.cyl(0, -.6, 0, 2.6, .9, 'rock', { seg: 24 }); K.pack(0, .3, 0, 'surge');
  // lily pads that drift round the pool
  for (let i = 0; i < 5; i++) { const pad = mover(K, [['hedge', 0, -.14, 0, 1.7, .14, 1.7]], t => { const a = i * 1.2566 + t * .16; return [Math.sin(a) * 5.6, .02 + .03 * Math.sin(t * 1.1 + i), Math.cos(a) * 5.6, a * 1.4]; }, []), leaf = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.25, .1, 40, 1, false, .25, 5.9).translate(0, -.05, 0), new THREE.MeshStandardMaterial({ color: '#3f7a34', roughness: .5, normalMap: TEX.cloth.normalMap })); leaf.receiveShadow = true; pad.g.children[0].visible = false; pad.g.add(leaf); W.rot.splice(W.rot.indexOf(pad.cols[0].c), 1); pad.cols[0].c = cylCol(0, 0, 0, 1.3, .14); W.rot.push(pad.cols[0].c); if (i % 2) { const f = new THREE.Mesh(blossomGeo(.42), leafSkin()); f.position.set(.5, .04, .4); pad.g.add(f); } }
  for (const o of [0, 180]) { arcTrail(K, 28.4, o + 23, o + 41, 0, 3.4, 4.4); arcLedge(K, 25, 35, o + 39, o + 86, 3.4); arcTrail(K, 31, o + 68, o + 88, 3.4, 6.8, 4); arcLedge(K, 25.6, 35, o + 86, o + 130, 6.8); }
  wildHalves(K, S => {
    const m = S.m, P2 = (deg, r) => [Math.sin(deg * DEG) * r, Math.cos(deg * DEG) * r];
    S.den(26.4, 5.6, 14);
    if (m > 0) S.crossing([25.7, 6.8, -4.4], [-25.7, 6.8, 4.4]);
    { const [x, z] = P2(118, 22); S.vent(x, 0, z, 19.6); } { const [x, z] = P2(62, 28); S.tallRock(x, z, 1.4, 3.6, .5, 3.4, 2.2); } { const [x, z] = P2(47, 26.6); S.lowRock(x, z, 3.2, 1.1, .8, 3.4); } { const [x, z] = P2(76, 26.6); S.pack(x, 3.4, z); } { const [x, z] = P2(112, 27.4); S.lowRock(x, z, 3.4, 1.1, 2, 6.8); } { const [x, z] = P2(124, 30.6); S.pack(x, 6.8, z); } { const [x, z] = P2(100, 32); S.tallRock(x, z, 1.3, 2.8, .2, 6.8, 2.1); }
    S.tallRock(9.6, 12.4, 4.2, 1.6, .7); S.lowRock(-4.4, 12.4, 3.6, 1.5, -.2); S.tallRock(-12.4, 14.6, 1.6, 4.2, .6); S.lowRock(16.4, 4.6, 1.5, 3.6, .1); S.tallRock(20.6, 12, 1.6, 4, -.7); S.lowRock(-17.6, 5.4, 1.5, 3.6, .3); S.log(5.4, 17.4, 5, .62, 1.3); S.lowRock(-19.4, 19.6, 3.6, 1.5, .7); S.tallRock(-14.4, 23.6, 4, 1.6, -.3); S.lowRock(13.8, 20.4, 1.5, 3, .5);
    S.pack(-8.6, 0, 18); S.pack(19, 0, 8.4); S.pack(-22, 0, 14.6);
    const w = wildFall(-22, 26, 13, 4.4, S); wildWater(m * w[0], .14, m * w[1], { r: 3.6 }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; if (i % 4 !== 1) S.boulder(w[0] + Math.sin(a) * 3.7, w[1] + Math.cos(a) * 3.7, 1.9, 1.1, .7, a); }
    trunk(K, m * -26.6, m * 8, 1, 13); for (let i = 0; i < 5; i++) clumps.push([m * -26.6 + Math.sin(i * 2.4) * (i ? 2.6 : 0), 12.4 + (i % 3), m * 8 + Math.cos(i * 2.4) * (i ? 2.6 : 0), 2.8, .5]);
  });
  // roots and creepers hang from the rim all the way round
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283 + .07, h = H(a) - .4 - (i % 3), e = W.cliff.point(a, h), len = 4 + (i * 7) % 6; clumps.push(...vines(K, [[e[0] - Math.sin(a) * 1, h, e[2] - Math.cos(a) * 1, len]])); }
  for (const [x, y, z, k] of rimSpots(40, 8, 0, 7)) clumps.push([x, y + 1.8 * k, z, 3.4 * k, .6]);
  leafClumps(clumps, { size: 1.2, hue: [.3, .5, .22] });
  plantAt(tuftGeo(7, 1.05, .25, .5, 9, .5), growSpots(fewOr(190), 34), { hue: [.29, .5, .3] });
  plantAt(tuftGeo(8, 1.9, .5, .55, 11, .7), growSpots(fewOr(30), 34, { seed: 21, open: 0 }), { hue: [.31, .5, .26], shadow: true });
};

// ---- the oldest trees there are. One stands on its roots so you can fight under it, one lies hollow, and there are decks high up in others
ARENAS.redwood = K => {
  const R = wildEdge(37, 37, 2.3, 1), H = a => 11 + 1.6 * Math.sin(a * 3 + 2) + Math.sin(a * 7), clumps = [];
  W.fallR = 41; W.pv = v3(9.4, 0, 8.4); W.drop = 10;
  wildGround(K, 46); cliffWall(K, R, H, { lean: .3, step: .8, hills: 4 });
  const crown = (x, y, z, r) => { for (let i = 0; i < 9; i++) { const a = i * 2.4 + x, k = 1 - i / 11; clumps.push([x + Math.sin(a) * r * .8 * k, y - 7 + i * 1.7, z + Math.cos(a) * r * .8 * k, r * (.5 + .7 * k), .34]); } };
  // the tree on stilts
  trunk(K, 0, 0, 3.3, 28, { y: 4.4 }); crown(0, 27, 0, 5.4);
  for (let i = 0; i < 6; i++) { const a = i * 1.0472 + .52, s = Math.sin(a), c = Math.cos(a); K.put('bark', curveTube([[s * 2.6, 7, c * 2.6], [s * 3.3, 4.6, c * 3.3], [s * 4.4, 2.6, c * 4.4], [s * 5, .9, c * 5], [s * 6, -.4, c * 6]], .95, .5, 22, 12), 0, 0, 0); leanCols(s * 5.3, 0, c * 5.3, s * 3.2, 4.6, c * 3.2, .62); }
  W.cols.push(cylCol(0, 4.1, 0, 3.4, 1)); K.pack(0, 0, 0, 'surge');
  wildHalves(K, S => {
    const m = S.m, T = (x, z, r, h = 28) => { S.trunk(x, z, r, h); crown(m * x, h - 4, m * z, r * 1.3 + 1.6); };
    S.den(28.8, 7, 15);
    // the fallen giant: through the middle, or up a leaning trunk and along the top
    const top = S.hollow(15, 9.4, 15, 2.5, .5); S.trail(25.6, 3.6, 16.4, 8.6, 0, top, 3); S.lowRock(13.4, 7.4, 1.8, 1, .5, top); S.pack(17.6, top, 14); S.pack(15, 0, 9.4);
    // a stump you can stand on, and decks round two of the trees, joined high up
    T(-24, 9, 2.1); S.cyl(-24, 6.5, 9, 5, .5, 'bark', { seg: 44 }); S.cyl(-24, 6.96, 9, 4.8, .06, 'wood', { ghost: 1, seg: 44 }); S.lowRock(-21, 6.4, 2.2, .9, .8, 7); S.pack(-26.6, 7, 11.6);
    T(30.4, -3, 1.8); S.crossing([14, top, 5], [10.6, 5, -9.4]); S.cyl(8.6, 0, -12.4, 3.6, 5, 'bark', { seg: 40 }); S.cyl(8.6, 4.97, -12.4, 3.45, .05, 'wood', { ghost: 1, seg: 40 }); S.pack(8.6, 5, -13.6); S.crossing([11.6, 5, -11.8], [19.8, 7, -9.9]);
    S.lift(-23, 2.4, .3, 7, 3, 3, 11, S.t * 5.5, 'bark');
    // between them
    T(-13.6, 24.6, 1.5); T(6.4, 19.4, 1.3); T(33.4, 14, 1.2); T(-31.4, 21, 1.4);
    S.log(-7, 15, 6.6, .7, .9); S.tallRock(-14.4, 3.4, 1.7, 4, .2); S.lowRock(-4.4, 8.8, 3.4, 1.4, -.3); S.lowRock(9.6, 24, 3.4, 1.5, .2); S.tallRock(-3.4, 20.4, 3.8, 1.5, .1); S.lowRock(-21.4, 17.4, 3.4, 1.5, .5); S.tallRock(29, 9.4, 3.6, 1.6, .5); S.lowRock(21.4, 1.4, 1.5, 3.4, .1); S.log(27, 20.4, 5.4, .66, .2);
    S.pack(-10.4, 0, 20); S.pack(24, 0, 10.6); S.pack(-28.4, 0, 14.6);
  });
  // more of them on the banks, going back into the haze
  for (const [x, y, z, k] of rimSpots(22, 6, 2, 13)) { K.put('bark', new THREE.CylinderGeometry(.75 * k, 1.35 * k, 26, 14, 1, true), x, y + 11, z); clumps.push([x, y + 19, z, 3.8 * k, .5], [x, y + 23, z, 3 * k, .5]); }
  leafClumps(clumps, { size: 1.05, wide: .24, hue: [.27, .4, .17] });
  plantAt(tuftGeo(8, 1, .2, .55, 10, .5), growSpots(fewOr(260), 36, { open: .22 }), { hue: [.25, .5, .29] });
};

// ---- a valley in deep winter: a frozen lake, a ridge with a cave through it on each side, and a trunk across the ice from one to the other
ARENAS.frosthorn = K => {
  const R = wildEdge(47, 53, 2.6, 1.4), H = a => 24 + 6 * Math.sin(a * 3 + 1.4) + 3 * Math.sin(a * 5), pines = [];
  W.fallR = 57; W.pv = v3(-2, 0, 26); W.drop = 10;
  wildGround(K, 60); cliffWall(K, R, H, { lean: .3, step: 1.2, hills: 9 });
  // the lake, frozen right through
  const ice = new THREE.Mesh(new THREE.CircleGeometry(1, 80).rotateX(-Math.PI / 2), pbr('marble', '#8cc8e4', { roughness: .22, envMapIntensity: 1.5 })); { const p = ice.geometry.attributes.position, u = ice.geometry.attributes.uv; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), r = i ? 13.4 + 1.1 * Math.sin(a * 2 + .7) + .7 * Math.sin(a * 6) : 0; p.setXYZ(i, Math.sin(a) * r, 0, Math.cos(a) * r); u.setXY(i, p.getX(i) / 7, p.getZ(i) / 7); } } ice.position.y = .045; ice.receiveShadow = true; W.root.add(ice);
  K.cyl(0, 0, 0, 2.4, .4, 'rock', { seg: 24 }); K.pack(0, .4, 0, 'surge');
  wildHalves(K, S => {
    const m = S.m, pine = (x, z, k) => { pines.push([m * x, 0, m * z, k]); W.cols.push(cylCol(m * x, 0, m * z, .34 * k, 3 * k)); K.put('bark', new THREE.CylinderGeometry(.2 * k, .34 * k, 2.4 * k, 9), m * x, 1.1 * k, m * z); };
    S.den(44.2, 8.4);
    // the ridge. Its cave runs straight through; a path climbs its back
    S.ledge(16.8, -5, 16.8, 5, 2.5, 3.4); S.ledge(26.2, -5, 26.2, 5, 2.5, 3.4); S.roof(21.5, -4.4, 21.5, 4.4, 7.3, 3.3, 4.6); S.trail(39.4, 1, 28, 1, 0, 4.6, 4.2);
    S.crossing([15, 4.6, -4], [0, 4.6, 0]); S.lowRock(18, 4, 1.3, 3.4, .1, 4.6); S.tallRock(24.6, -4.6, 3.4, 1.3, .2, 4.6, 2.2); S.pack(24.4, 4.6, 6); S.pack(21.5, 0, 0); crystals(K, m * 21.5, 0, m * 6.6, .55, 4);
    // the bluffs by the cliffs: one, then another above it
    S.ledge(-36.6, 8, -34.6, 24, 6, 3.4); S.trail(-27.4, 38, -31.4, 28.6, 0, 3.4, 4.2); S.mesa(-43, 9, 6, 7.4); S.vent(-34.8, 3.4, 10.6, 17); S.trail(-36.4, -9.4, -38.6, 4, 0, 7.4, 3.8); S.lowRock(-32.4, 17, 1.3, 3.8, -.1, 3.4); S.tallRock(-37, 21, 3.6, 1.4, .3, 3.4, 2.2); S.pack(-38, 3.4, 17.6); S.pack(-42.4, 7.4, 8);
    S.lift(-25.4, 15.4, .3, 3.4, 3.6, 3.6, 11, S.t * 5.5, 'rock');
    // drifts, boulders and trees
    S.tallRock(-9.6, 21.4, 4.8, 1.8, .3); S.lowRock(3.6, 19.4, 3.8, 1.6, -.2); S.tallRock(9, 26.4, 1.8, 4.6, .3); S.lowRock(-3.4, 28.6, 3.6, 1.6, .1); S.tallRock(-18.6, 9, 1.8, 4.4, .1); S.lowRock(-14, 15, 1.6, 3.6, .7); S.lowRock(8.4, 14.4, 3.4, 1.5, .5); S.tallRock(24, 21, 4.6, 1.8, -.3); S.lowRock(32.4, 17, 1.6, 3.8, .2); S.tallRock(-14, 34, 4.4, 1.8, -.2); S.lowRock(18, 34, 3.8, 1.6, .3); S.log(28.6, 28, 6.4, .7, 1); S.lowRock(35, -11.4, 3.6, 1.6, .2);
    for (const [x, z, k] of [[14.6, 20.6, 1.3], [-19.6, 27, 1.5], [31.6, 23.4, 1.5], [22, 40, 1.6], [-20, 41, 1.4], [38, 13, 1.4], [12.4, 36.6, 1.2], [-23.6, 21.6, 1.2], [36.6, 30.6, 1.7], [-6.4, 16.4, 1], [28, 36, 1.3], [-28.6, 1.6, 1.3], [40, -6, 1.3]]) pine(x, z, k);
    S.pack(-5.6, 0, 24.6); S.pack(28.6, 0, 19.6); S.pack(-22, 0, 33); S.pack(15.6, 0, 29); crystals(K, m * -17.6, 0, m * 3.6, .8, 5); crystals(K, m * 38.6, 0, m * 24.6, 1.2, 6);
  });
  const rim = [...rimSpots(60, 4, 1, 8), ...rimSpots(46, 14, 8, 22)].map(([x, y, z, k]) => [x, y, z, 1.4 * k]);
  plantAt(pineGeo(1), [...pines, ...rim], { hue: [.5, .08, .74], shadow: true });
};

// ---- a beach between two headlands, open to the sea on both sides. An arch of rock stands in the middle, and the tide moves the driftwood
ARENAS.cove = K => {
  const R = wildEdge(39, 37, 2.4, .8), sea = a => Math.pow(Math.abs(Math.sin(a)), 6), H = a => lerp(15 + 2 * Math.sin(a * 3), 3.4 + .7 * Math.sin(a * 9), ramp01(.12, .5, sea(a))), clumps = [], palms = [];
  W.fallR = 43; W.pv = v3(-6, 0, 14.6); W.seaY = -1.9; W.drop = 9;
  // the beach, then two half-steps down into the shallows
  wildSlab(K, 0, 0, 50, 92); for (const s of [-1, 1]) { wildSlab(K, s * 26, 0, 2.2, 92, -.28); wildSlab(K, s * 35, 0, 16.4, 92, -.55); wildWater(s * 33.4, -.2, 0, { w: 16.6, d: 60 }); }
  cliffWall(K, R, H, { lean: .08, step: 1.2, hills: 3, drop: a => ramp01(.12, .5, sea(a)) });
  // the arch in the middle
  wildHalves(K, S => {
    const m = S.m;
    S.den(28.6, 7, 15);
    S.mesa(10.4, 5, 4.2, 4); S.trail(17.6, 15.6, 12.2, 8, 0, 4, 3.8); if (m > 0) { S.arch([7.6, 3.6], [-7.6, -3.6], 4, 3.6, 2.6, 1); K.pack(0, 4, 0, 'surge'); } S.lowRock(12, 3.4, 1.1, 2.6, .5, 4); S.pack(9.4, 4, 7);
    // a headland ledge with a sea cave under it
    S.ledge(-15.6, 23, -15.6, 31, 2, 3.2); S.ledge(-24.6, 23, -24.6, 31, 2, 3.2); S.roof(-20.1, 24.6, -20.1, 31, 6.6, 3.1, 4.4); S.trail(-30, 9.4, -26.4, 20.4, -.4, 4.4, 3.6); S.pack(-20, 0, 29.6); S.lowRock(-18, 21, 3.2, 1.1, .1, 4.4); S.pack(-22, 4.4, 26.6); S.vent(-20, 0, 15.6, 17.4);
    S.ledge(27.6, 21, 21.6, 28, 4.4, 3.4); S.trail(31.4, 8.6, 29, 18.4, -.4, 3.4, 3.8); S.lowRock(24.6, 21.6, 3, 1.1, -.7, 3.4); S.pack(26, 3.4, 26);
    // rafts of driftwood that come and go with the tide
    S.ferry([30.6, .16, -8.6], [30.6, .16, 4], 3.4, 4.2, 15, S.t * 7, 'plank', [['bark', 1.6, -.12, 0, .4, .4, 4.4, 0, 1], ['bark', -1.6, -.12, 0, .4, .4, 4.4, 0, 1]]);
    // on the sand
    S.tallRock(-6.6, 11.4, 4.2, 1.7, .3); S.lowRock(3, 14, 3.4, 1.5, -.2); S.tallRock(20, 1.4, 1.7, 4.2, .1); S.lowRock(-16.4, 8.6, 1.5, 3.6, .3); S.log(-11, 17, 5.6, .6, .5); S.lowRock(9.4, 19.6, 3.4, 1.5, .4); S.tallRock(21.4, 12, 1.6, 3.8, -.4); S.log(-21.4, 3, 6.4, .62, 1.3); S.lowRock(-27.8, 1.6, 1.8, 3.4, .1); S.lowRock(12, -4.4, 3.2, 1.4, .2);
    S.pack(-10, 0, 4.6); S.pack(16.4, 0, 10); S.pack(-4.4, 0, 18);
    for (const [x, z, h] of [[-13.4, 12.6, 6.4], [14.4, 21.4, 7], [22.6, 7, 6], [-23.6, 9.4, 6.6], [5.6, 10, 5.6], [-18.6, -1.6, 7]]) palms.push([m * x, 0, m * z, h]);
    for (const [x, z, h] of [[-21.4, 31.4, 5.4], [24.4, 29, 5]]) palms.push([m * x, x < 0 ? 4.4 : 3.4, m * z, h]);
    for (let i = 0; i < 5; i++) { const a = (62 + i * 14) * DEG, r = 52 + (i % 3) * 13; rockPrism(K, roundOutline(m * Math.sin(a) * r, m * Math.cos(a) * r, 2.6 + i % 3), -14, 5 + (i * 5) % 9, { top: 'rock' }); }
  });
  for (const [x, y, z, k] of rimSpots(44, 7, 0, 8)) if (y > 8) clumps.push([x, y + 1.4 * k, z, 2.8 * k, .6]);
  palmTrees(K, [...palms, ...rimSpots(26, 9, 1, 6).filter(s => s[1] > 9).map(([x, y, z, k]) => [x, y, z, 5 * k])]);
  leafClumps(clumps, { size: 1.1, hue: [.27, .5, .24] });
  plantAt(tuftGeo(9, .95, .07, .25, 6, .85), growSpots(fewOr(150), 25, { open: .1 }), { hue: [.2, .45, .38] });
};
