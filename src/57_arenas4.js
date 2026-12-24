// ============================================================ ARENAS, PART FOUR: large grounds for full teams, for Team Deathmatch
Object.assign(MAPS, {
  caldera: { name: 'Caldera Crown', made: 'tdm', big: true, ext: 48, song: ['foundry', -2, .94], sky: { top: '#1c0f1c', mid: '#7a2a22', low: '#e8703a', sun: '#ffd0a0', sunI: 6, dir: [.45, .72, .5], amb: 1.3, env: .8, fog: '#5a2c26', cloud: '#d8684a', cloudD: '#331418', stars: 0 }, sea: 'lava', stone: '#c0aca6', block: '#b09a94', rock: '#8a7472', marble: '#e0c4ac', snow: 0, moss: '#5a3a2a', glow: '#ff7a2a', exp: 1.35, weather: 'ember' },
  clockwork: { name: 'Grand Clockworks', made: 'tdm', big: true, ext: 54, song: ['orrery', -3, 1.04], sky: { top: '#2a4a5c', mid: '#8fb0a4', low: '#f4dca0', sun: '#ffe8b8', sunI: 4.6, dir: [-.5, .6, .42], amb: .9, fog: '#b8b494', cloud: '#fff0cc', cloudD: '#8c8a70', stars: 0 }, stone: '#b9ab90', block: '#a08a6c', rock: '#77654e', marble: '#e6d8b8', metal: '#d69a4a', snow: 0, moss: '#8a7a50', glow: '#ffc04a', exp: .95, weather: 'motes', island: false },
  pyramid: { name: 'Tomb of the Sun King', made: 'tdm', big: true, ext: 58, song: ['citadel', 3, .96], sky: { top: '#1f3f86', mid: '#d98a5a', low: '#ffd58a', sun: '#ffc070', sunI: 5, dir: [.62, .42, .4], amb: .85, fog: '#d3a272', cloud: '#ffd9a0', cloudD: '#a06a58', stars: 0 }, stone: '#e0c08c', block: '#d6b070', rock: '#a87f4c', marble: '#f2dca8', metal: '#e6b04a', snow: 0, moss: '#c89c52', glow: '#4ad8e0', exp: .88, weather: 'motes', island: false },
  armada: { name: 'Skyship Armada', made: 'tdm', big: true, ext: 58, song: ['isles', 2, 1.06], sky: { top: '#1a4a9a', mid: '#6fa8dc', low: '#ffe2c0', sun: '#fff0d0', sunI: 4.8, dir: [-.5, .62, -.35], amb: 1, fog: '#b8cfe0', cloud: '#ffffff', cloudD: '#8aa4c8', stars: 0 }, stone: '#c8b08c', block: '#8a6a4c', rock: '#6a4e38', marble: '#c9a26c', plank: '#b8b4a8', cloth: '#e8dcc0', snow: 0, moss: '#8a7a50', glow: '#ffb44a', exp: .86, weather: 'motes', island: false, bare: true },
  blades: { name: 'Cathedral of Blades', made: 'tdm', big: true, ext: 54, song: ['basilica', -2, 1.12], sky: { top: '#180c26', mid: '#5a2a5c', low: '#e08a7a', sun: '#ffd8c8', sunI: 4.2, dir: [.55, .66, .3], amb: .95, fog: '#6a4a68', cloud: '#d894a8', cloudD: '#341c3c', stars: 1, noAurora: 1 }, stone: '#a79aa6', block: '#8d7f90', rock: '#665a6c', marble: '#dccdd8', metal: '#d8a850', snow: 0, moss: '#5a4a5c', glow: '#ff5a7a', gem: '#c05aff', exp: 1.2, weather: 'petals', island: false }
});

// ---- a volcano's crown: a crater that fills with lava, a mound in the middle, and a ring of stone high over both
ARENAS.caldera = K => {
  W.fallR = 46; W.pv = v3(.4, 4, 28.7); W.seaY = -17; W.drop = 9; ringLand(K, 4, -3, 24, 46); K.cyl(0, -3, 0, 24.5, 3, 'rock'); W.cols[W.cols.length - 1].floor = true;
  for (let i = 0; i < 10; i++) K.cyl(0, i * .4, 0, 11.3 - i * .66, .4, i % 2 ? 'stone' : 'rock', { seg: 48 }); K.cyl(0, 4, 0, 1.7, .4, 'marble'); K.pack(0, 4.4, 0, 'surge');
  ringDeck(K, 8, 12.4, 16.6); for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4; K.column(Math.sin(a) * 14.5, 0, Math.cos(a) * 14.5, 7.1, false); if (i % 2) K.box(Math.sin(a) * 13, 8, Math.cos(a) * 13, 3.4, 1.1, .5, a, 'block'); else K.box(Math.sin(a) * 16, 8, Math.cos(a) * 16, 3.4, 1.1, .5, a, 'block'); }
  for (let i = 0; i < 4; i++) { const a = (i + .5) * Math.PI / 2; K.stairs(Math.sin(a) * 17, 0, Math.cos(a) * 17, a, 4.6, 10); }
  tide(K, 'lava', { r: 24, hi: 2.5, per: 44, off: 14, hold: 8, say: 'Lava is filling the crater. Climb!' });
  skyfall(K, 'rock', { n: 4, per: 8 });
  halves(K, S => {
    S.deck(14.6, 4, 0, 19.6, 4.4); S.rail(17, 4, 2, 5, .4); S.rail(10.5, 4, -2, 4, .4); S.lift(0, 19.4, .5, 8, 3.8, 3.8, 15, 3, 'rock');
    // a lookout each side, joined to the high ring
    S.plat(36, 4, 0, 8, 4, 10); S.stairs(36, 4, 12, Math.PI, 4.4, 10); S.stairs(36, 4, -12, 0, 4.4, 10); S.deck(24.2, 8, 0, 16.6, 3); S.rail(32.5, 8, 3.4, .5, 3); S.low(37, 0, 1.2, 4, 0, 8, 'block'); S.pack(38.6, 8, 0); S.col(39, 8, 4, 4, true); S.col(39, 8, -4, 5);
    S.home(38, 4, { w: 21, d: 6.6 });
    // the crater's shoulder
    S.wall(9, 28, 5, 1.3, .3, 4); S.low(-7, 27.5, 4, 1.3, -.25, 4); S.wall(19, 24, 1.3, 5, -.65, 4); S.low(24, 18.5, 1.3, 3.8, -.9, 4); S.wall(-20.5, 21.5, 5, 1.3, -.8, 4); S.low(-26, 26, 3.4, 1.3, -.7, 4); S.wall(-31, 13, 1.3, 5, .3, 4, 2.4); S.low(28.5, 9.5, 3.4, 1.3, -.2, 4); S.col(27.5, 4, 27, 6); S.col(-14, 4, 33, 3, true); S.col(-36.5, 4, 20, 6);
    S.jet(15, 4, 31, 1.9, 7, 0); S.jet(31, 4, 23, 1.9, 7, 3.4); S.jet(-26, 4, 16.6, 1.8, 7, 5);
    S.pack(-16, 4, 27.5); S.pack(24, 4, 31); S.pack(0, 0, 14.4); S.pack(-14.5, 8, 0); S.rubble(12, 4, 27, 12, 5); S.rubble(-28, 4, 20, 12, 6); S.low(8, 14.8, 3, 1.3, -.4, 0, 'rock'); S.low(-9.5, 16, 3, 1.3, .5, 0, 'rock'); S.fire(-9, 4, 25.6); S.fire(9.5, 4, 33);
    fallSheet(S.m * 60, 30, -S.m * 26, 9, 52, .7, true); fallSheet(-S.m * 40, 34, -S.m * 56, 11, 58, .4, true);
  });
  for (let i = 0; i < 38; i++) { const a = i / 38 * 6.2832 + .08; if (i % 5 === 2 || Math.abs(Math.cos(a)) > .95) continue; K.box(Math.sin(a) * 45.3, 4, Math.cos(a) * 45.3, 5.6, i % 3 ? 1.25 : .6, .9, a, 'block'); }
};

// ---- the inside of a giant clock: three toothed floors turning together, a swinging bob, and a wheel overhead
ARENAS.clockwork = K => {
  const M = MAPS.clockwork, q = Math.PI / 2, teeth = (r, n) => { const o = W.rotors[W.rotors.length - 1], t = partGroup([['metal', gearGeo(r - .1, n, .3, r - .6).rotateX(-Math.PI / 2).translate(0, -.34, 0)]]); W.root.remove(t); o.g.add(t); };
  W.fallR = 60; W.pv = v3(0, 0, 29); W.drop = 9; slab(K, 0, 0, 84, 92); underside(K, 0, 0, 82, 90, 28);
  rotor(K, .4, 0, 13, .2, .4, [0, 1, 2, 3].map(i => i % 2 ? [i * q + .4, 9.4, 1.5, 2.8, 1.5, 'block'] : [i * q + .4, 9, 3.8, 1.25, 1]), Object.assign({}, M, { stone: '#d9b878' }));
  teeth(13, 40); for (const s of [-1, 1]) { rotor(K, .4, 0, 8, -.325, .4, [0, 1, 2].map(i => [i * 2.0944, 5.2, 2.8, i ? 1.25 : 2.7, 1.1]), Object.assign({}, M, { stone: '#8fa6a0' }), s * 22.4, 0); teeth(8, 25); }
  rotor(K, 8, 4.8, 11, -.24, .5, [0, 1, 2, 3].map(i => [i * q, i % 2 ? 9.8 : 6.2, 2.8, 1.1, .6]), Object.assign({}, M, { stone: '#c98f6a' })); teeth(11, 34); K.cyl(0, .4, 0, 1.5, .3, 'metal'); K.pack(0, .7, 0, 'surge');
  pendulum(K, 0, 20, 0, 17.4, .36, 6.4, 0, 0, 1.8); K.box(0, 20, 0, 1.6, 1.5, 37, 0, 'metal', { ghost: 1 });
  halves(K, S => {
    S.box(0, 0, 17.6, 1.6, 20, 1.6, 0, 'block'); S.box(0, 0, 17.6, 2.4, .8, 2.4, 0, 'marble', { ghost: 1 });
    // galleries down both sides, with arcades beneath
    S.deck(36.4, 4, 0, 9.2, 56); for (let i = -3; i <= 3; i++) { S.col(32.6, 0, i * 8.6, 3.1); if (i % 2) S.wall(37, i * 8.6, 1.2, 4.6, 0, 0, 3.6); } S.stairs(37, 0, 35, Math.PI, 5, 10); S.stairs(37, 0, -35, 0, 5, 10); for (const z of [-22, -8, 6, 22]) S.rail(32, 4, z, .5, 6); S.wall(37, 11, 3.6, 1.2, 0, 4, 2.3); S.low(38, -3, 1.2, 4, 0, 4); S.pack(38.6, 4, 4); S.pack(37, 0, -4.4);
    // the high crossing, a pad and a lift to the wheel above
    S.deck(0, 4, 16, 64.4, 5); for (const x of [9, -9, 22, -22]) S.col(x, 0, 16, 3.1); S.rail(14, 4, 18.3, 8, .4); S.rail(-13, 4, 18.3, 8, .4); S.rail(20, 4, 13.7, 7, .4); S.deck(5, 4, 12.4, 4.6, 2.8); S.vent(5, 4, 12.4, 16.6); S.lift(-5, 11.9, .85, 8, 3.2, 3.2, 13, 2, 'metal');
    S.home(40.4, 0, { w: 24 });
    // pistons that push cover up out of the floor
    for (const [x, z, o] of [[10, 26, 0], [-14, 25, 3], [24, 28, 5], [-25, 30, 1.5]]) mover(K, [['block', 0, 0, 0, 3.2, 3, 3.2], ['metal', 0, 2.7, 0, 3.4, .16, 3.4, 0, 1], ['glow', 0, 2.2, 0, 3.26, .12, 3.26, 0, 1]], t => [S.m * x, -2.9 + 2.6 * shuttle(t, 11, o, .5), S.m * z]);
    S.low(3.5, 26, 4, 1.3, .2); S.wall(17, 22, 1.3, 4.6, .3); S.low(-6, 30.5, 4, 1.3, -.2); S.wall(-20, 22.4, 5, 1.3, .15); S.low(28, 20.5, 1.3, 3.6); S.low(-27, 11, 1.3, 3.6); S.wall(14, 11.4, 1.3, 3, .7); S.jet(-8, 0, 24, 1.8, 7.5, 0); S.jet(27, 0, 12.4, 1.8, 7.5, 4); S.pack(-26, 0, 25); S.pack(16, 0, 32); S.fire(-12, 0, 32); S.fire(29, 0, 36); S.col(-34, 0, 40, 6); S.col(34, 0, 42, 3, true); S.rubble(-20, 0, 27, 9, 4);
    // the clock faces behind each team, and spare wheels leaning about
    spinning([['metal', gearGeo(7, 26, .8, 5.6)], ['metal', new THREE.BoxGeometry(.6, 12, .6).translate(0, 0, .4)], ['metal', new THREE.BoxGeometry(12, .6, .6).translate(0, 0, .4)]], 0, 12, S.m * 47, g => { g.rotation.z = S.m * W.clk * .3; }); spinning([['metal', gearGeo(3.6, 15, .7, 2.6)], ['metal', new THREE.BoxGeometry(.5, 6, .5).translate(0, 0, .3)]], S.m * 10.4, 9.4, S.m * 47, g => { g.rotation.z = -S.m * W.clk * .56; });
    for (let i = 0; i < 11; i++) { const z = -42 + i * 8.4; if (i % 4 !== 1) S.box(41.4, 0, z, .8, i % 3 ? 1.25 : .7, 6.4); if (i > 1 && i < 9 && Math.abs(z) > 14 && i % 2) S.box(z, 0, 45.4, 5, 1.2, .8); }
  });
};

// ---- a stepped tomb with traps in its passages, two lifts in its heart, and boulders on the road round it
ARENAS.pyramid = K => {
  W.fallR = 68; W.pv = v3(0, 0, 31); W.drop = 9; slab(K, 0, 0, 100, 104); underside(K, 0, 0, 98, 102, 32);
  for (const a of [-1, 1]) for (const b of [-1, 1]) K.box(a * 7.75, 0, b * 7.75, 10.5, 3.6, 10.5, 0, 'block');
  for (const b of [-1, 1]) { K.box(0, 3.6, b * 7.75, 26.3, .4, 10.5, 0, 'marble'); K.box(b * 10.25, 3.6, 0, 5.5, .4, 5, 0, 'marble'); K.box(0, 4, b * 5.5, 17, 4, 6, 0, 'block'); K.box(0, 7.7, b * 5.5, 17.3, .22, 6.3, 0, 'marble', { ghost: 1 }); K.box(b * 8, 4, 0, 1, 4, 5, 0, 'block'); } K.box(0, 3.6, 0, 7.4, .4, 5, 0, 'marble'); K.box(0, 4, 0, 7.4, 4, 5, 0, 'block');
  K.cyl(0, 8, 0, 1.6, .4, 'metal'); K.pack(0, 8.4, 0, 'surge'); for (const a of [-1, 1]) for (const b of [-1, 1]) K.column(a * 6.6, 8, b * 6.6, 3.6, false); K.box(0, 12.1, 0, 15.4, .6, 15.4, 0, 'marble'); K.put('metal', K.boxUV(new THREE.ConeGeometry(9.6, 6, 4, 1).rotateY(Math.PI / 4).toNonIndexed()), 0, 15.7, 0); pyramidCols(0, 12.7, 0, 9.6, 6); W.anim.push(['armillary', 0, 25, 0]);
  for (const o of [0, Math.PI]) boulder(K, 1.65, t => { const a = o + t * .4; return { x: Math.sin(a) * 23.6, y: 0, z: Math.cos(a) * 23.6, yaw: a + Math.PI / 2, vx: Math.cos(a) * 9.4, vz: -Math.sin(a) * 9.4 }; });
  for (const r of [21.7, 25.5]) tapeRing(0, 0, r, 0); for (const r of [21.7, 25.5]) K.put('metal', new THREE.TorusGeometry(r, .07, 5, 120).rotateX(Math.PI / 2), 0, .02, 0);
  const obelisk = (S, x, z, h) => { S.box(x, 0, z, 2.6, .6, 2.6, 0, 'marble'); S.box(x, .6, z, 1.6, h, 1.6); S.box(x, h * .5, z, 1.66, .3, 1.66, 0, 'glow', { ghost: 1 }); S.put('metal', new THREE.ConeGeometry(1.15, 1.6, 4, 1).rotateY(Math.PI / 4), x, h + 1.4, z); pyramidCols(S.m * x, h + .6, S.m * z, 1.15, 1.6); };
  halves(K, S => {
    S.stairs(0, 0, 20, Math.PI, 7, 10); S.stairs(13.1, 4, 0, -Math.PI / 2, 3.6, 9, .51); S.lift(5.6, 0, .45, 8, 3.7, 4.8, 14, 0, 'metal'); for (const s of [-1, 1]) { S.low(s * 8.5, 11.8, 3.6, 1, 0, 4); S.fire(s * 4.4, 4, 12.2); S.fire(s * 4.5, 0, 20.4, 1.1); } S.pack(11, 4, 9.5); S.pack(-7.4, 8, 5.4);
    S.jet(0, 0, 9, 1.7, 5, 0, 'spikes'); S.jet(0, 0, 4.4, 1.6, 5, 2.4, 'spikes'); S.jet(11, 0, 0, 1.7, 5, 1.2, 'spikes'); S.pack(0, 0, 1.3);
    // a side temple with a causeway to the first step
    S.plat(38.4, 0, 0, 10, 4, 18); S.stairs(38.4, 0, 16, Math.PI, 5, 10); S.stairs(38.4, 0, -16, 0, 5, 10); S.deck(23.2, 4, 0, 21, 4); S.rail(20, 4, 1.8, 6, .4); S.rail(27, 4, -1.8, 6, .4); for (const z of [-7.4, 7.4]) for (const x of [34.8, 42]) S.col(x, 4, z, 4); S.box(38.4, 8.5, 7.4, 9.4, .5, 1.8, 0, 'marble'); S.box(38.4, 8.5, -7.4, 9.4, .5, 1.8, 0, 'marble'); S.low(36, 3.6, 1.2, 3.4, 0, 4); S.wall(39.5, -2.6, 1.2, 4, 0, 4, 2.2); S.pack(41.4, 4, 1);
    S.home(43, 0, { w: 26, wall: 6 });
    obelisk(S, 10, 29.6, 7); obelisk(S, -10, 29.6, 7); obelisk(S, 30, 30, 6); obelisk(S, -31, 20.6, 6);
    // half-buried streets
    S.plat(24, 0, 34, 9, 2.4, 8); S.stairs(24, 0, 25.8, 0, 4, 6); S.low(24, 31, 6, .8, 0, 2.4); S.pack(25, 2.4, 35.5); S.wall(-22, 31, 6, 1.4, .2, 0, 3); S.wall(-28, 35, 1.4, 6, .1, 0, 3); S.low(-17, 34, 3.6, 1.4, -.3); S.low(4, 30, 4, 1.4, .15); S.wall(17, 26.8, 1.4, 4, -.5); S.low(34, 24, 4, 1.4, .4); S.wall(-38, 25, 5, 1.4, -.3); S.low(-29, 12, 1.4, 4); S.low(29.4, 9, 1.4, 3.6); S.wall(-44, 15, 1.4, 5, 0, 0, 3); S.col(-16, 0, 40, 6); S.col(33, 0, 41, 3, true); S.col(-37, 0, 38, 6); S.col(45, 0, 30, 3.4, true); S.pack(-24, 0, 27.4); S.pack(-41, 0, 20); S.jet(-33, 0, 29, 2, 6.5, 0); S.jet(14, 0, 32.6, 2, 6.5, 3);
    S.rubble(-20, 0, 35, 14, 6); S.rubble(30, 0, 22, 12, 6); S.fire(-6, 0, 34.5); S.fire(6, 0, 34.5);
    for (let i = 0; i < 12; i++) { const z = -44 + i * 8; if (i % 4 !== 2) S.box(49.3, 0, z, .9, i % 3 ? 1.3 : .7, 6.4); if (i > 0 && i < 11 && Math.abs(z) > 16 && i % 3) S.box(z, 0, 51.3, 6, i % 2 ? 1.3 : .7, .9); }
  });
};

// ---- three ships lashed together in the open sky, under fire from below
ARENAS.armada = K => {
  W.fallR = 62; W.pv = v3(0, 0, 25); W.drop = 9; const wood = 'plank';
  // a hull: straight deck, a narrower nose at each end, and a belly that closes to a keel
  const ship = (z, L, w) => {
    K.box(0, -1.6, z, L, 1.6, w, 0, wood); W.cols[W.cols.length - 1].floor = true; const sh = new THREE.Shape(), a = L / 2, b = w / 2; sh.moveTo(-a, -b); sh.lineTo(a, -b); sh.quadraticCurveTo(a + 7, -b * .7, a + 12, 0); sh.quadraticCurveTo(a + 7, b * .7, a, b); sh.lineTo(-a, b); sh.quadraticCurveTo(-a - 7, b * .7, -a - 12, 0); sh.quadraticCurveTo(-a - 7, -b * .7, -a, -b);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 9, steps: 7, bevelEnabled: false, curveSegments: 10 }).rotateX(Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = clamp(-p.getY(i) / 9, 0, 1), k = Math.cos(t * 1.35); p.setZ(i, p.getZ(i) * k); p.setX(i, p.getX(i) * (1 - .22 * t)); } g.computeVertexNormals(); K.put(wood, K.boxUV(g, 4), 0, -.06, z);
    for (const s of [-1, 1]) { K.box(s * (a + 3), -1, z, 6, 1, w * .78, 0, wood); K.box(s * (a + 5.7), 0, z, .5, 1, w * .7, 0, 'marble'); K.put('metal', new THREE.CylinderGeometry(.16, .4, 9, 10).rotateZ(-s * 1.25), s * (a + 14), 1.6, z); for (const q of [-1, 1]) K.put('metal', new THREE.TorusGeometry(b * .5, .2, 6, 30), s * (a - 6), -3.4, z + q * (b + .3)); }
  };
  const mast = (x, z, h, sw) => { K.put(wood, new THREE.CylinderGeometry(.28, .46, h, 14), x, h / 2, z); W.cols.push(cylCol(x, 0, z, .46, h)); for (const y of [h - .6, h - 6.6]) W.cols.push(boxCol(x, y - .15, z, .3, .3, sw + 1)); K.put(wood, new THREE.CylinderGeometry(.15, .15, sw + 1, 8).rotateX(Math.PI / 2), x, h - .6, z); K.put(wood, new THREE.CylinderGeometry(.15, .15, sw + 1, 8).rotateX(Math.PI / 2), x, h - 6.6, z); W.root.add(Object.assign(new THREE.Mesh(sailGeo(sw, 5.6), clothMat({ color: MAPS.armada.cloth }, .25)), { castShadow: true })); const s = W.root.children[W.root.children.length - 1]; s.position.set(x + .5, h - 3.6, z); s.rotation.y = Math.PI / 2; };
  ship(0, 60, 18); K.cyl(0, 0, 0, 2.2, .4, 'marble'); K.pack(0, .4, 0, 'surge'); K.box(0, 8.6, 0, 15, .4, 2.4, 0, wood); skyfall(K, 'bomb', { n: 5, per: 7.5 });
  halves(K, S => {
    const nest = (x, z, turn = .35) => { S.cyl(x, 8.5, z, 2.9, .5, wood, { seg: 28 }); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + turn; if (i % 3 === 1) continue; const X = x + Math.sin(a) * 2.75, Z = z + Math.cos(a) * 2.75; W.cols.push(boxCol(S.m * X, 9, S.m * Z, 1.7, .8, .14, a)); S.put(wood, new THREE.BoxGeometry(1.7, .8, .14).rotateY(a), x + Math.sin(a) * 2.75, 9.4, z + Math.cos(a) * 2.75); } };
    // the flagship's castles, masts and walk between the crow's nests
    S.plat(24, 0, 0, 12, 4, 18, wood); S.stairs(11, 0, 5.4, Math.PI / 2, 4, 10); S.stairs(11, 0, -5.4, Math.PI / 2, 4, 10); S.vent(32.8, 0, 0, 15.6); S.low(19.4, 0, 1, 5, 0, 4, wood); S.wall(25, 4, 1.2, 4.6, 0, 4, 2.2, wood); S.pack(27.6, 4, -4); mast(S.m * 9, 0, 19, 13); nest(9, 0, -.175);   // a gap in the rail where the walk between the nests arrives
     S.vent(9, 0, 4.7, 21.6); S.pack(9, 9, 1.8 * S.m); S.low(5.5, 5.8, 3.6, 1.2, .3, 0, wood); S.wall(-5, 6, 1.2, 3.6, .2, 0, 2.4, wood); S.fire(13.5, 0, 8);
    ship(S.m * 30, 64, 20); S.home(35.2, 0, { w: 22, d: 6, mat: wood, lip: 'marble', wall: 5 });
    for (const s of [-1, 1]) { S.vent(s * 34.8, 0, 30, 15.6); S.plat(s * 26, 0, 30, 12, 4, 13, wood); S.stairs(s * 13, 0, 26, s * Math.PI / 2, 4, 10); S.low(s * 24, 24.4, 6, .8, 0, 4, wood); S.fire(s * 30.8, 4, 35.4); mast(S.m * s * 15.6, S.m * 32, 20, 14); }
    nest(15.6, 32); S.vent(11.6, 0, 29.9, 21.6); S.pack(15.6, 9, 33.6); S.pack(-28, 4, 31); S.pack(29, 4, 31); S.wall(20.6, 31.5, .8, 3.6, 0, 4, 2.2, wood);
    // boarding planks at two heights, and rafts that swing between the hulls
    S.deck(16, 0, 14.5, 4.4, 12, wood); S.deck(-16, 0, 14.5, 4.4, 12, wood); S.rail(18, 0, 14.5, .3, 6, wood); S.rail(-18, 0, 14.5, .3, 6, wood); S.deck(27, 4, 16.2, 4, 15, wood); S.rail(28.8, 4, 14, .3, 7, wood); S.ferry([0, 0, 11.2], [0, 0, 17.8], 5, 4, 10, 0, wood); S.ferry([-27, 0, 11.4], [-27, 4, 21.2], 4.4, 4, 13, 4, wood); S.gust(16, 0, 14.5, 5, 4, 11, 4.6, 0, 10, 3.4, 0); S.gust(-16, 0, 14.5, 5, 4, 11, -4.6, 0, 10, 3.4, 5);
    for (const [x, w] of [[7, 11], [-7, 11], [21.6, 6], [-21.6, 6]]) S.box(x, 0, 20.4, w, 1, .4, 0, wood); for (const [x, w] of [[8, 9], [-8, 9]]) S.box(x, 0, 8.7, w, 1, .4, 0, wood);
    S.low(5, 25.4, 3.4, 1.3, .2, 0, wood); S.wall(-6.4, 25.6, 1.3, 3.6, -.2, 0, 2.6, wood); S.low(-10.5, 23.4, 2.4, 2.4, .4, 0, wood); S.low(9.8, 22.6, 2, 2, 0, 0, wood); S.pack(-3, 0, 23);
    for (const x of [4, -4, 11, -11]) { S.put('metal', new THREE.CylinderGeometry(.26, .36, 2.2, 14).rotateX(Math.PI / 2), x, .8, 39.4); }
  });
};

// ---- a roofless cathedral where great blades swing across the nave
ARENAS.blades = K => {
  W.fallR = 57; W.pv = v3(0, 0, 32); W.drop = 10; slab(K, 0, 0, 60, 98); underside(K, 0, 0, 58, 96, 28); const M = MAPS.blades;
  rotor(K, .4, 0, 7, .3, .4, [0, 1, 2, 3].map(i => [i * Math.PI / 2, 5, i % 2 ? 2.8 : 1.4, i % 2 ? 1.25 : 3, 1.2, i % 2 ? 'marble' : 'block']), Object.assign({}, M, { stone: '#c79ab0' })); K.cyl(0, .4, 0, 1.4, .3, 'metal'); K.pack(0, .7, 0, 'surge');
  K.box(0, 8.4, 0, 12, .4, 17, 0, 'marble'); K.put('glow', new THREE.TorusGeometry(3.4, .12, 6, 48).rotateX(Math.PI / 2), 0, 8.82, 0); K.put('glow', new THREE.TorusGeometry(1.6, .1, 6, 36).rotateX(Math.PI / 2), 0, 8.82, 0); K.pack(0, 8.8, 0);
  const pane = cvTex(128, 512, g => { g.fillStyle = '#120612'; g.fillRect(0, 0, 128, 512); const R = seeded(8), C = ['#ff3a5a', '#ffb03a', '#7a4aff', '#3ab0ff', '#ff7ad0']; for (let y = 0; y < 16; y++) for (let x = 0; x < 4; x++) { g.fillStyle = C[Math.floor(R() * 5)]; g.globalAlpha = .55 + R() * .45; g.beginPath(); g.moveTo(x * 32 + 3, y * 32 + 3 + R() * 6); g.lineTo(x * 32 + 29, y * 32 + 3); g.lineTo(x * 32 + 29 - R() * 5, y * 32 + 29); g.lineTo(x * 32 + 3, y * 32 + 29); g.fill(); } g.globalAlpha = 1; g.strokeStyle = '#1a0a14'; g.lineWidth = 7; g.beginPath(); g.arc(64, 130, 44, 0, 7); g.stroke(); }), glass = new THREE.MeshStandardMaterial({ map: pane, emissiveMap: pane, emissive: '#ffffff', emissiveIntensity: .75, side: THREE.DoubleSide, roughness: .3 });
  halves(K, S => {
    // side aisles with a gallery over each
    S.deck(24.4, 4.4, 0, 9.6, 66); for (let i = -4; i <= 4; i++) { S.col(20.6, 0, i * 8, 3.5); S.box(29.2, 0, i * 11, 1.4, 13, 2.6); S.box(30.4, 0, i * 11, 1.6, 7, 1.8, 0, 'rock', { ghost: 1 }); if (i < 4) { S.box(29.2, 0, i * 11 + 5.5, .8, 1.2, 8.6); const w = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 9.4), glass); w.position.set(S.m * 29.3, 7.6, S.m * (i * 11 + 5.5)); w.rotation.y = Math.PI / 2; if (i !== -1) { W.root.add(w); W.cols.push(boxCol(S.m * 29.3, 2.9, S.m * (i * 11 + 5.5), .16, 9.4, 6.6)); } } }
    S.stairs(24.6, 0, 40.7, Math.PI, 5, 11); S.stairs(24.6, 0, -40.7, 0, 5, 11); for (const z of [-26, -17, 17, 26]) S.rail(19.9, 4.4, z, .5, 5); S.wall(24.6, 8.4, 3.4, 1.1, 0, 4.4, 2.3); S.low(25.6, -6, 1.1, 4, 0, 4.4); S.pack(26.6, 4.4, 2); S.pack(25, 0, -14); S.low(25, 6, 3.6, 1.2); S.wall(24, -22, 1.2, 4);
    // the bridges, and up to the high altar
    S.deck(0, 4.4, 13, 40, 4.6); S.rail(12, 4.4, 15.1, 8, .4); S.rail(-12, 4.4, 15.1, 8, .4); for (const x of [-12, 12]) S.col(x, 0, 13, 3.5); S.vent(3, 4.4, 11.3, 16.4); S.lift(-3.2, 13, 4.42, 8.8, 3, 3, 12, 0, 'metal'); S.deck(-3.2, 8.8, 9.8, 3, 3.2); S.low(3.6, 4.6, 3.6, .8, 0, 8.8); S.low(-5.2, 2.5, .8, 4, 0, 8.8); for (const x of [-5.2, 5.2]) S.col(x, 0, 7.6, 7.5);
    // the blades, and two bells that fall
    for (const [z, o] of [[20, 0], [27, 2.1]]) { pendulum(K, 0, 17, S.m * z, 15, .74, 4.6, 0, o + (S.m > 0 ? 0 : Math.PI), 1.75); S.box(0, 17, z, 22, .8, 1, 0, 'metal', { ghost: 1 }); for (const s of [-1, 1]) S.box(s * 11, 0, z, 1.3, 17.4, 1.3); } S.crusher(12, 0, 4.4, 4.4, 7, 9, 0);
    S.home(43, 0, { w: 26, wall: 9, colH: 5.4 });
    for (const [x, z] of [[8, 23.5], [-8, 23.5], [6.6, 31.6], [-6.6, 31.6]]) S.low(x, z, 4.6, 1, 0, 0, 'plank'); S.wall(15.4, 8, 1.2, 4); S.low(-15.6, 6, 1.2, 4); S.wall(-14.8, 32, 4, 1.2); S.low(15.6, 34, 4, 1.2); S.wall(-9.4, 17.6, 3.6, 1.2, .3); S.pack(-16.4, 0, 19); S.pack(10.6, 0, 32); S.fire(16.6, 0, 20.5, 1.1); S.fire(-16.6, 0, 26, 1.1); S.rubble(-14, 0, 29, 10, 4);
  });
};
