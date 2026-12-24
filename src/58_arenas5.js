// ============================================================ ARENAS, PART FIVE: large grounds for Capture the Flag and Kill Confirmed
Object.assign(MAPS, {
  tidegate: { name: 'Tidegate Harbour', made: 'ctf', big: true, ext: 62, song: ['isles', -3, 1], sky: { top: '#2a5a8c', mid: '#8fc0d4', low: '#f6e4c4', sun: '#fff0cc', sunI: 4.8, dir: [.5, .58, .45], amb: .95, fog: '#b8d0d4', cloud: '#fff8ec', cloudD: '#6a94ac', stars: 0 }, sea: 'water', stone: '#c4bca6', block: '#b0a68e', rock: '#7c7c70', marble: '#e8e2cc', plank: '#b8c0c0', cloth: '#c8553a', snow: 0, moss: '#4f8a6a', glow: '#5ae0e8', exp: .88, weather: 'motes', island: false, bare: true },
  stormspires: { name: 'Stormspire Reach', made: 'ctf', big: true, ext: 60, song: ['basilica', 3, 1.2], sky: { top: '#0e1430', mid: '#34406e', low: '#8a94b8', sun: '#dfe6ff', sunI: 3.9, dir: [-.42, .7, .4], amb: 1.15, fog: '#59658c', cloud: '#8e9cc8', cloudD: '#1c2444', stars: 0 }, stone: '#a8aec2', block: '#98a0b8', rock: '#666e88', marble: '#dfe4f2', metal: '#c8a45a', snow: 0, moss: '#4c6a5c', glow: '#8fb4ff', gem: '#6f8cff', exp: 1.35, weather: 'rain', island: false },
  glacier: { name: 'Glacier Rift', made: 'ctf', big: true, ext: 60, song: ['spire', 2, 1.08], sky: { top: '#123a6a', mid: '#5aa0c8', low: '#d8f0f4', sun: '#fff4e4', sunI: 4.4, dir: [.55, .55, -.4], amb: .95, fog: '#a8cddc', cloud: '#f4fcff', cloudD: '#6a9cbc', stars: 0 }, stone: '#c4d2de', block: '#a8bccc', rock: '#8ca6bc', marble: '#eaf4fa', snow: 1, moss: '#56602c', glow: '#6fe0ff', gem: '#7ad8ff', exp: .95, weather: 'snow', island: false },
  astral: { name: 'Astral Causeway', made: 'ctf', big: true, ext: 60, song: ['gardens', -5, 1.06], sky: { top: '#0a0620', mid: '#3a1c6a', low: '#c05aa0', sun: '#ffe0ff', sunI: 4, dir: [-.5, .66, .38], amb: 1.15, fog: '#4a2c74', cloud: '#c078d8', cloudD: '#241048', stars: 1 }, stone: '#a89cc8', block: '#8c80b4', rock: '#5c5084', marble: '#e4dcf8', metal: '#d8b0e8', snow: 0, moss: '#5a4a8c', glow: '#5af0ff', gem: '#b05aff', exp: 1.2, weather: 'motes', island: false, bare: true },
  skyrail: { name: 'Skyrail Junction', made: 'kc', big: true, ext: 54, song: ['keeps', -4, 1.12], sky: { top: '#33507c', mid: '#a4a0b8', low: '#ffcf98', sun: '#ffdcaa', sunI: 5, dir: [-.6, .5, .3], amb: .95, fog: '#c4ac9c', cloud: '#ffe4c8', cloudD: '#8a7c94', stars: 0 }, stone: '#b8aea4', block: '#a8705a', rock: '#746460', marble: '#e4dccc', metal: '#8c9098', plank: '#a8acac', snow: 0, moss: '#7c8450', glow: '#ffb84a', exp: .9, weather: 'motes', island: false },
  titanforge: { name: 'Titan Forge', made: 'kc', big: true, ext: 50, song: ['foundry', 3, 1], sky: { top: '#141420', mid: '#4a2c34', low: '#d0683a', sun: '#ffe0c4', sunI: 5, dir: [.4, .74, .42], amb: 1.15, env: .7, fog: '#5c3c38', cloud: '#c8684c', cloudD: '#2c1c24', stars: 0 }, sea: 'lava', stone: '#b4aaa8', block: '#9c8c88', rock: '#7c6a68', marble: '#cfc0b4', metal: '#c8b8a8', snow: 0, moss: '#5a4a3c', glow: '#ff8a2a', exp: 1.28, weather: 'ember', island: false, bare: true },
  mill: { name: 'Ironwood Mill', made: 'kc', big: true, ext: 52, song: ['wilds', 3, 1.12], sky: { top: '#2c6a9c', mid: '#98ccd0', low: '#f8e8b4', sun: '#fff0b8', sunI: 4.8, dir: [.48, .62, .48], amb: .95, fog: '#bcd0ac', cloud: '#ffffff', cloudD: '#8cb0a8', stars: 0 }, stone: '#b4ac90', block: '#9c8c70', rock: '#78725c', marble: '#d8ccac', plank: '#c4c4b4', snow: 0, moss: '#5a9434', glow: '#ffc85a', exp: .88, weather: 'motes', island: false }
});

// ---- two quays across a strait, with ferries, high gantries and a tide that swallows the lower docks
ARENAS.tidegate = K => {
  W.fallR = 66; W.pv = v3(3, 1.6, 38); W.seaY = -3.6; W.drop = 10;
  const isle = side(K, 1); isle.isle(0, 0, 11, 14); K.cyl(0, 0, 0, 6.2, 4, 'block'); K.cyl(0, 3.7, 0, 6.4, .22, 'marble', { ghost: 1 }); K.cyl(0, 4, 0, 2.5, 5, 'marble'); K.cyl(0, 9, 0, 4.2, .4, 'marble'); K.cyl(0, 12.4, 0, 1.3, 2.2, 'glow'); K.put('metal', new THREE.ConeGeometry(2.6, 2.4, 24), 0, 15.8, 0); coneCols(0, 14.6, 0, 2.6, 2.4); K.pack(0, 9.4, 0, 'surge'); for (let i = 0; i < 4; i++) K.box(Math.sin(i * 1.571 + .785) * 2, 9.4, Math.cos(i * 1.571 + .785) * 2, .3, 5.2, .3, 0, 'metal');
  spinning([['glow', new THREE.BoxGeometry(.5, .5, 5).translate(0, 0, 2.6)]], 0, 13.5, 0, g => { g.rotation.y = W.clk * .8; });
  halves(K, S => {
    slab(K, 0, S.m * 37, 78, 34); for (let i = -4; i <= 4; i++) for (const z of [20.6, 34]) S.put('plank', new THREE.CylinderGeometry(.5, .5, 9, 10), i * 9, -4.4, z + (z > 30 ? 0 : -.2)); underside(K, 0, S.m * 38, 74, 32, 16);
    // the island: steps to its terrace, pads up the lighthouse
    S.stairs(10.8, 0, 2, -Math.PI / 2, 3.2, 9, .51); S.vent(0, 4, 5.1, 17.2); S.low(-8, 5, 3, 1.2, .8); S.wall(4, 9.4, 3.6, 1.1, .3); S.pack(-4.4, 4, 2.6);
    // main causeway, and two high gantries on the flanks
    S.span(0, 10.4, 0, 20.6, 0, 5.4, 'marble'); for (const s of [-1, 1]) { S.plat(s * 28, 0, 25.2, 8, 4, 8); S.stairs(s * 17, 0, 25.2, s * Math.PI / 2, 4, 10); S.deck(s * 28, 4, 10.6, 3.6, 21.3, 'plank'); S.rail(s * 29.6, 4, 15, .3, 7, 'plank'); S.rail(s * 26.4, 4, 6, .3, 6, 'plank'); S.low(s * 30.4, 25, 1, 4, 0, 4); S.box(s * 28, -4, 1.6, 1.2, 7.6, 1.2, 0, 'plank'); } S.pack(28, 4, 26.6); S.pack(-28, 4, 2.2);
    // ferries straight across, and a cargo lift
    S.ferry([16.4, 0, 16.6], [16.4, 0, -16.6], 5.4, 6, 17, 0, 'plank', [['plank', 0, 0, 0, 1.6, 1.2, 1.6]]); S.lift(-13, 24, .3, 4, 4, 4, 12, 2, 'plank');
    // lower docks: crates, sheds and a moored boat
    for (const [x, z, w, h] of [[8, 25, 2.4, 2.4], [10.2, 26.4, 2, 1.25], [-6.6, 24.6, 3, 1.25], [-7, 29.4, 2.4, 2.6], [5, 30.6, 3.4, 1.25], [20, 31, 2.6, 2.6], [22.6, 31.6, 2, 1.25], [-20, 30.6, 3, 2.6], [-36, 24, 2.6, 2.6], [36, 30, 3, 1.25], [-24, 32.6, 2, 1.25]]) S.box(x, 0, z, w, h, w, x * .13, 'plank'); S.pack(-34, 0, 29); S.pack(13, 0, 30.6); S.col(3.6, 0, 21.6, 4); S.col(-3.6, 0, 21.6, 4); S.fire(-10.6, 0, 21.6); S.fire(12, 0, 22);
    // the upper quay, dry at every tide
    S.box(0, 0, 45.4, 78, 1.6, 17.2); S.box(0, 1.3, 45.4, 78.3, .22, 17.5, 0, 'marble', { ghost: 1 }); for (const x of [-30, -14, 0, 14, 30]) S.stairs(x, 0, 34, 0, 5, 4); S.home(47, 1.6, { w: 24, d: 7 }); for (const s of [-1, 1]) { S.plat(s * 28, 1.6, 47, 12, 3.6, 9); S.stairs(s * 28, 1.6, 37, 0, 4, 9, .6); S.low(s * 32.2, 43.2, 3.4, .8, 0, 5.2); S.col(s * 33, 5.2, 50.4, 4); S.wall(s * 17.6, 41, 1.3, 4, 0, 1.6); S.low(s * 8, 40, 4, 1.3, 0, 1.6); S.wall(s * 37.4, 41.6, 1.2, 5, 0, 1.6, 2.6); } S.pack(28, 5.2, 48.6); S.pack(-20, 1.6, 48.6);
    tide(K, 'water', { x: 0, z: S.m * 28.2, w: 77.6, d: 16.4, hi: 1.05, per: 40, off: 10, hold: 9, say: 'The tide is coming in. Get off the lower docks' });
    for (let i = -4; i <= 4; i++) if (i % 2 === 0 && i) S.box(i * 9.3, 0, 20.4, 5, 1, .5, 0, 'plank'); S.box(39, 0, 30, .6, 1.2, 16, 0, 'plank'); S.box(-39, 0, 30, .6, 1.2, 16, 0, 'plank');
    { const sail = new THREE.Mesh(sailGeo(7, 8, 1.2), clothMat({ color: MAPS.tidegate.cloth }, .2)); sail.position.set(S.m * 48, 6, S.m * 12); sail.rotation.y = .5; W.root.add(sail); S.put('plank', new THREE.CylinderGeometry(.2, .3, 14, 10), 48, 4, 12.4); S.put('plank', K.boxUV(new THREE.SphereGeometry(1, 20, 12, 0, 6.283, 1.57, 1.57).scale(3, 3, 8).toNonIndexed()), 48, -1.6, 12); }
  });
};

// ---- five high islands in a thunderstorm: lightning picks a spot, and the wind picks a direction
ARENAS.stormspires = K => {
  W.fallR = 66; W.pv = v3(0, 0, 36); W.drop = 6; const E = side(K, 1); E.isle(0, 0, 12.4, 22); K.cyl(0, 0, 0, 7, 4, 'block'); K.cyl(0, 3.7, 0, 7.2, .22, 'marble', { ghost: 1 }); K.cyl(0, 9, 0, 3.4, .4, 'marble'); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; K.column(Math.sin(a) * 2.4, 4, Math.cos(a) * 2.4, 4.5, false); } K.pack(0, 9.4, 0, 'surge'); K.pack(0, 4, 0);
  K.put('metal', new THREE.CylinderGeometry(.08, .3, 12, 10), 0, 15.4, 0); W.cols.push(cylCol(0, 9.4, 0, .25, 12)); for (const y of [13, 16, 19]) K.put('glow', new THREE.TorusGeometry(.9 - (y - 13) * .1, .1, 8, 24).rotateX(Math.PI / 2), 0, y, 0);
  skyfall(K, 'bolt', { n: 5, per: 6.5, r: 2.8 });
  halves(K, S => {
    S.stairs(0, 0, 11.7, Math.PI, 4, 9, .51); S.vent(5, 4, 1.4, 17.2); S.low(-9.4, 4.6, 1.2, 3.4, -.4); S.wall(8.6, 6.4, 3.2, 1.1, .8, 0, 2.6); S.low(-4, 4.6, 3, .9, -.6, 4);
    S.isle(0, 45, 17.6, 26); S.home(51.4, 0, { w: 20, d: 6.2, wall: 6 });
    // straight over the middle: a bridge the wind blows across
    S.span(0, 12, 0, 28, 0, 5, 'marble'); S.gust(0, 0, 20, 7, 5, 15, 5.2, 0, 9, 3.6, S.m > 0 ? 0 : 4.5);
    // flank islands, a level higher, reached by long steps and joined to the middle terrace
    for (const s of [-1, 1]) { S.cyl(s * 31, -3, 14, 8.8, 7, 'block'); S.cyl(s * 31, 3.7, 14, 9, .22, 'marble', { ghost: 1 }); rootRock(K, S.m * s * 31, 0, S.m * 14, 8.8, 20); S.ramp(s * 11.6, 33, s * 25.4, 20.4, 0, 4, 4.2); S.span(s * 6.3, 2.8, s * 23, 10.4, 4, 3.6); S.low(s * 31, 10, 4, 1.2, s * .3, 4); S.col(s * 36, 4, 17, 6); S.col(s * 27, 4, 20, 3, s > 0); S.fire(s * 33, 4, 19.6); S.put('metal', new THREE.CylinderGeometry(.06, .22, 9, 8), s * 36.6, 8.4, 11); W.cols.push(cylCol(S.m * s * 36.6, 4, S.m * 11, .18, 9)); S.put('glow', new THREE.SphereGeometry(.34, 14, 10), s * 36.6, 13, 11); }
    S.wall(31, 15.6, 1.2, 4, .2, 4, 2.4); S.wall(-32, 14.6, 4, 1.2, .3, 4, 2.4); S.pack(34.4, 4, 13); S.pack(-28.4, 4, 13.4); S.gust(16, 4, 7, 12, 5, 9, 0, -4.4, 11, 3.4, 2);
    // gondolas along each flank, and one that climbs to the top
    S.ferry([31, 4, 3.2], [31, 4, -3.2], 4.6, 4.4, 9, 0, 'metal', [['metal', 1.9, 0, 0, .2, 1, 3.6], ['metal', -1.9, 0, 0, .2, 1, 3.6]]); S.ferry([12.4, 4, 19], [5.4, 9.4, 3.4], 3.4, 3.4, 15, 4, 'metal');
    S.wall(8, 38, 5, 1.3, .4); S.wall(-8.4, 36.6, 4.6, 1.3, -.3); S.low(-2.6, 33.4, 3.8, 1.3, .1); S.low(12.4, 43, 1.3, 4); S.wall(-13.6, 43, 1.3, 4.4); S.col(4.4, 0, 30.4, 5.4); S.col(-4.4, 0, 30.4, 5.4); S.pack(-11, 0, 37); S.pack(13.6, 0, 47); S.fire(-5.6, 0, 33); S.rubble(9, 0, 34, 9, 4); crystals(K, S.m * -14.6, 0, S.m * 49, 1.2, 5);
    for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; const x = Math.sin(a) * 17, z = 45 + Math.cos(a) * 17; if (Math.abs(x) < 4 || (z < 38 && Math.abs(x) > 7) || i % 4 === 1) continue; S.box(x, 0, z, 4, i % 3 ? 1.2 : .6, .8, a); }
  });
};

// ---- two ice shelves with a rift between them. Floes drift across, and one high arch crosses it all
ARENAS.glacier = K => {
  W.fallR = 68; W.pv = v3(0, 0, 27); W.drop = 9; K.cyl(0, -3, 0, 7.4, 7, 'rock', { r1: 5.6, seg: 11 }); K.cyl(0, 3.6, 0, 7.6, .4, 'marble', { seg: 44 }); rootRock(K, 0, 0, 0, 6, 26); K.pack(0, 4, 0, 'surge'); K.cyl(0, 9, 0, 3.2, .4, 'marble'); K.pack(0, 9.4, 0); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .3; K.column(Math.sin(a) * 2.5, 4, Math.cos(a) * 2.5, 4.5, false); }
  skyfall(K, 'ice', { n: 5, per: 7 });
  halves(K, S => {
    slab(K, 0, S.m * 38, 86, 36); underside(K, 0, S.m * 38, 84, 35, 26);
    // the bluff the arch springs from, with a cave under it
    S.box(20.4, 0, 28, 3, 3.6, 11, 0, 'rock'); S.box(31.6, 0, 28, 3, 3.6, 11, 0, 'rock'); S.deck(26, 4, 28, 14.4, 11.4); S.stairs(12.2, 0, 31, Math.PI / 2, 4, 10); S.stairs(26, 0, 40.6, Math.PI, 5, 10); S.span(22.6, 23, 4.6, 5, 4, 4.2, 'marble'); S.pack(29.6, 4, 30.4); S.pack(26, 0, 29); S.low(30, 23.4, 5, .9, 0, 4); S.wall(21.4, 31, .9, 3, 0, 4, 2.2); S.vent(-4.7, 4, 1.4, 17.2);
    // a low bridge each flank
    S.span(-27, .2, -27, 20.6, 0, 4.6, 'marble'); if (S.m > 0) for (const s of [-1, 1]) for (const z of [-9, 9]) rootRock(K, s * 27, .6, z, 2.4, 13); S.jet(-27, 0, 8, 1.8, 6.5, 0, 'frost');
    // floes
    S.ferry([10, 0, 17.4], [10, 0, -17.4], 5, 5, 19, 0, 'marble'); S.ferry([-15, 0, 17.6], [-15, 0, 2.4], 4.6, 4.6, 14, 3, 'marble'); S.ferry([-3, 0, 17.8], [-3, 4, 9.6], 4, 3.4, 12, 5, 'marble');
    S.home(48.4, 0, { w: 24, d: 7 });
    crystals(K, S.m * -9, 0, S.m * 26, 1.5, 6); crystals(K, S.m * 38, 0, S.m * 23, 1.9, 6); crystals(K, S.m * -38, 0, S.m * 36, 1.7, 6); crystals(K, S.m * 6.6, 0, S.m * 37, 1.1, 5); crystals(K, S.m * -20, 0, S.m * 50, 1.6, 5);
    S.wall(-15, 30, 5, 1.4, .3, 0, 2.7, 'rock'); S.wall(-24, 34, 1.4, 5.4, .2, 0, 2.7, 'rock'); S.low(-4, 32, 4, 1.4, -.2, 0, 'rock'); S.low(5, 26, 3.6, 1.4, .3); S.wall(8, 32.4, 1.4, 4, .2, 0, 2.7, 'rock'); S.low(-33, 25.6, 4, 1.4, .3); S.wall(36, 35, 5, 1.4, -.4, 0, 2.7, 'rock'); S.low(19, 44, 1.4, 4); S.wall(-17, 42.4, 1.4, 4.4, .2, 0, 2.7, 'rock'); S.low(-33, 45, 4, 1.4);
    for (const [x, z, s] of [[-40, 27, 1.5], [-35, 51, 1.8], [35, 48, 1.7], [40.4, 41, 1.4], [-27, 46, 1.3], [16, 24, 1], [-19, 23.4, 1.1]]) pine(K, S.m * x, 0, S.m * z, s);
    S.jet(-11, 0, 36, 1.9, 7, 2, 'frost'); S.jet(33, 0, 41, 1.9, 7, 5, 'frost'); S.pack(-30, 0, 30); S.pack(-22, 0, 27); S.pack(12, 0, 39.6); S.fire(-4, 0, 23); S.fire(3.6, 0, 22.4); S.col(-31, 0, 40, 5); S.col(12, 0, 44, 3, true);
    S.gust(-27, 0, 10, 7, 5, 19, -4.4, 0, 10, 3.6, 4); S.gust(12, 4, 14, 16, 5, 17, 3.2, -3.2, 12, 3.4, 1);
    for (let i = 0; i < 11; i++) { const q = -40 + i * 8; if (i % 3) S.box(q, 0, 55.4, 6.4, 1.3, .9, 0, 'rock'); if (i < 5 && i % 3 !== 1) for (const s of [-1, 1]) S.box(s * 42.4, 0, 23 + i * 7.6, .9, 1.2, 6, 0, 'rock'); }
  });
};

// ---- a road of broken stone through the night sky, where some of the stones do not stay
ARENAS.astral = K => {
  const M = MAPS.astral; W.fallR = 66; W.pv = v3(-4, 0, 34); W.drop = 9; const plate = (S, x, z, r, y) => { S.cyl(x, y - 1.2, z, r, 1.2, 'stone', { seg: 48 }); if (!y) W.cols[W.cols.length - 1].floor = true; S.cyl(x, y - .34, z, r + .14, .2, 'glow', { ghost: 1, seg: 48 }); rootRock(K, S.m * x, y + 1.8, S.m * z, r * .96, r * 1.3); };
  rotor(K, 0, 4.6, 13, .16, .8, [0, 1, 2, 3].map(i => [i * Math.PI / 2 + .4, i % 2 ? 11 : 8.4, 3.6, i % 2 ? 2.7 : 1.25, 1.1, i % 2 ? 'block' : 'marble']), Object.assign({}, M, { stone: '#8fc0e0' })); K.cyl(0, -6, 0, 3.4, 6, 'marble', { r1: 1.4 }); for (let i = 0; i < 4; i++) K.box(Math.sin(i * 1.5708) * 4, -.4, Math.cos(i * 1.5708) * 4, 2.6, .4, 2.6, i * 1.5708, 'metal'); K.pack(0, 0, 0, 'surge'); well(0, 0, 0, 11, 3.4);
  sweeper(K, 0, 0, 0, 4.8, 12.6, 2, -.55, { col: '#5af0ff' }); K.cyl(0, 8.6, 0, 6, .4, 'marble'); K.put('glow', new THREE.TorusGeometry(6.05, .12, 8, 64).rotateX(Math.PI / 2), 0, 8.8, 0); W.anim.push(['armillary', 0, 18, 0]);
  halves(K, S => {
    plate(S, 0, 47, 15.6, 0); S.home(52, 0, { w: 19, d: 6, wall: 6 });
    // the still road: down to the near plates, then in to the ring or up and round to the top
    for (const s of [-1, 1]) { plate(S, s * 19, 26, 7.6, 0); plate(S, s * 33, 6.4, 7, 4); S.span(s * 11, 37, s * 15.2, 31.4, 0, 4.6); S.span(s * 14, 20.4, s * 8.8, 10, 0, 4.4); S.ramp(s * 22.6, 19.8, s * 28.8, 11.6, 0, 4, 4); S.ramp(s * 26.4, 5, s * 5.6, 1.2, 4, 9, 3.4); S.wall(s * 20.6, 27, 1.2, 4, s * .4); S.low(s * 15.4, 25, 3.4, 1.2, s * .5); S.low(s * 35, 9.4, 3.6, 1.2, -s * .6, 4); crystals(K, S.m * s * 24, 0, S.m * 29.6, 1.1, 5); S.fire(s * 5.4, 0, 33.6); }
    S.deck(33, 4, 0, 5, 3.4); S.pack(37.6, 4, 5); S.pack(-22, 0, 23.4); S.pack(19, 0, 30.4); S.pack(3, 9, 3); S.pack(-31, 4, 9.6); S.low(0, 4.4, 4, .8, 0, 9);
    // the short way: stones that crumble in turn
    [29.4, 25.4, 21.4, 17.4].forEach((z, i) => S.tile(i % 2 ? 1.4 : -1.4, 0, z, 5.4, 3.6, 13, i * 2.6, 'marble', 5)); S.tile(0, 0, 14.4, 4, 2.6, 13, 9, 'marble', 4);
    S.ferry([26.6, 0, 26], [33, 4, 15], 3.8, 3.8, 12, 2, 'metal'); S.ferry([-26.6, 0, 26], [-33, 4, 15], 3.8, 3.8, 12, 8, 'metal');
    S.wall(7.4, 40, 4.4, 1.3, .4); S.low(-7, 40.4, 4, 1.3, -.4); S.low(1.6, 37, 3.6, 1.2, .1); S.wall(-12.4, 45, 1.3, 4); S.low(12.6, 46, 1.3, 3.6); S.pack(-10.6, 0, 40.6);
    for (let i = 0; i < 9; i++) { const R = seeded(i * 7 + S.t), a = R() * 6.283, r = 48 + R() * 26; if (Math.hypot(Math.sin(a) * r, Math.abs(Math.cos(a) * r) - 49) < 22) continue; crystals(K, Math.sin(a) * r, -12 + R() * 26, Math.cos(a) * r, 2 + R() * 2.4, 4, false); }
  });
};

// ---- a railway hub in the hills: two lines, two trains, and nobody slows down
ARENAS.skyrail = K => {
  W.fallR = 64; W.pv = v3(.6, 0, 29.6); W.drop = 9; slab(K, 0, 0, 92, 92); underside(K, 0, 0, 90, 90, 28); K.box(0, 0, 0, 34, 1.2, 6, 0, 'marble'); for (const s of [-1, 1]) K.stairs(s * 19.1, 0, 0, -s * Math.PI / 2, 5, 3); K.cyl(0, 1.2, 0, 1.6, .4, 'metal'); K.pack(0, 1.6, 0, 'surge');
  halves(K, S => {
    // the line. A train crosses every 15 seconds, each line its own way; its roof can be ridden, if you can get there
    const z0 = 6.6, P = 15, V = 25, at = t => { const p = cycleOf(t, P, S.t * 7.5)[1]; return -96 + p * V; }, away = x => x > 96; for (const o of [-1.1, 1.1]) S.put('metal', new THREE.BoxGeometry(170, .1, .16), 0, .05, z0 + o); for (let i = -26; i <= 26; i++) S.put('plank', new THREE.BoxGeometry(.5, .06, 3.2), i * 1.75, .02, z0); for (const s of [-1, 1]) { S.box(s * 66, -.9, z0, 40, .8, 4, 0, 'plank'); for (let i = 0; i < 5; i++) S.put('plank', new THREE.BoxGeometry(.6, 26, 3.4), s * (50 + i * 8), -13.6, z0); }
    const car = (x, eng) => [['block', x, .5, 0, 8.6, 2.2, 3], ['metal', x, .3, 0, 9, .4, 3.2, 0, 1], ['metal', x, 2.7, 0, 9, .3, 3.3], ['glow', x, 1.6, 0, 7.4, .5, 3.06, 0, 1], ...(eng ? [['metal', x + 5.2, .3, 0, 1.8, 1.7, 2.6], ['glow', x + 6.14, 1, 0, .12, .5, .9, 0, 1]] : [])]; const wheels = []; for (const x of [-13.4, -9.4, -4, 0, 5.4, 9.4]) for (const s of [-1, 1]) wheels.push(['metal', new THREE.CylinderGeometry(.5, .5, .2, 16).rotateX(Math.PI / 2).translate(x, .5, s * 1.3)]);
    mover(K, [...car(-9.6), ...car(0), ...car(9.6, true)], t => { const x = at(t); return [S.m * x, away(x) ? -60 : 0, S.m * z0, S.flip]; }, wheels);
    runner('Runaway train', t => { const x = at(t); return away(x) ? null : { x: S.m * x, y: 0, z: S.m * z0, yaw: S.flip, vx: S.m * V, vz: 0 }; }, [15.8, 1.6, 1.55], 90, new THREE.Group(), null, 2.4); let horn = -1; tapeLine(-46, S.m * (z0 - 2), 46, S.m * (z0 - 2), 0); tapeLine(-46, S.m * (z0 + 2), 46, S.m * (z0 + 2), 0); const track = warnMark('#ff3a2a', 92, 3.4), lamp = [glowMat('#ff2a1a', 0), glowMat('#ff2a1a', 0)];
    for (const x of [-20, 0, 20]) { S.put('metal', new THREE.CylinderGeometry(.09, .12, 3, 8), x + 2.6, 1.5, z0 + 2.7); W.cols.push(cylCol(S.m * (x + 2.6), 0, S.m * (z0 + 2.7), .12, 3.2)); for (const i of [0, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.24, 14, 10), lamp[i]); o.position.set(S.m * (x + 2.6 + (i ? .35 : -.35)), 3, S.m * (z0 + 2.7)); W.root.add(o); } }
    W.vis.push(() => { const [c, p] = cycleOf(W.clk, P, S.t * 7.5 + 1.2), on = p < 7.5; track.set(on ? 1 : 0, 0, .02, S.m * z0); lamp.forEach((m, i) => { m.emissiveIntensity = on && Math.sin(T * 12 + i * Math.PI) > 0 ? 6 : .1; }); if (on && horn !== c) { horn = c; if (p < .8) sfx('horn', v3(S.m * -30, 2, S.m * z0), 2.2, .8); } });
    // the station: a hall, a concourse over the tracks, and a roof
    S.plat(0, 0, 18.6, 30, 4.8, 9, 'block'); S.box(0, 0, 14.2, 8, 4.4, .3, 0, 'glow', { ghost: 1 }); for (const s of [-1, 1]) { S.stairs(s * 23.4, 0, 20, -s * Math.PI / 2, 4.6, 12); S.deck(s * 11, 4.8, 7.2, 4.2, 14.4, 'plank'); S.rail(s * 13, 4.8, 9, .3, 9, 'metal'); S.rail(s * 9, 4.8, 5, .3, 7, 'metal'); for (const z of [2]) S.box(s * 11, 1.2, z, .7, 3.2, .7, 0, 'metal'); S.col(s * 13.4, 4.8, 21.6, 3.8); S.col(s * 13.4, 4.8, 15.6, 3.8); S.vent(s * 6.6, 4.8, 20.8, 17); S.low(s * 7, 14.8, 4, .8, 0, 4.8); } S.deck(0, 9.6, 17, 28, 5, 'plank'); S.low(0, 15.2, 6, .8, 0, 9.6, 'plank'); S.pack(0, 4.8, 21); S.pack(9.4, 9.6, 17); S.lift(-16.8, 16.4, .35, 9.6, 3, 3.6, 15, 3, 'metal');
    if (S.m > 0) S.deck(0, 4.8, 0, 26, 3.6, 'plank');
    S.home(39.4, 0, { w: 24 });
    // goods yard: belts, boxes and a travelling crane
    S.belt(-30, 0, 24, 4, 22, 0, -4.4); S.belt(31, 0, 26, 18, 4, -4.4, 0); S.ferry([26, 4.8, 13], [40, 4.8, 13], 5, 4.4, 13, 0, 'metal', [['plank', 0, 0, 0, 2, 1.2, 2]]); S.plat(37, 0, 18.6, 9, 4.8, 4.4, 'plank'); S.stairs(37, 0, 29, Math.PI, 3.6, 12, .68); S.pack(39.6, 4.8, 18.6);
    for (const [x, z, h] of [[-36, 16, 2.6], [-24.4, 14, 2.6], [-36, 28, 1.25], [-24, 31, 2.6], [22, 31, 1.25], [27, 34, 2.6], [40.6, 34, 1.25], [-16, 30, 1.25], [14.6, 29, 2.6]]) S.box(x, 0, z, 4.4, h, 2.6, x * .05, h > 2 ? 'block' : 'plank'); S.low(5, 29, 4, 1.3, .2); S.wall(-6, 28.4, 4.6, 1.3, -.2); S.low(-20, 24, 1.3, 4); S.low(26, 10.6, 4, 1); S.low(-32, 10.8, 4, 1); S.pack(-40, 0, 22); S.pack(20, 0, 25.6); S.pack(-26, 0, 1.6); S.wall(28, 0, 1.3, 3, 0, 0, 2.6); S.fire(-10, 0, 25); S.fire(10, 0, 25); S.col(-41, 0, 36, 6); S.col(34, 0, 42, 3, true);
    for (let i = 0; i < 11; i++) { const q = -40 + i * 8; if (Math.abs(q) > 9 && i % 4 !== 1) S.box(45.4, 0, q, .8, i % 3 ? 1.25 : .7, 6); if (Math.abs(q) > 14 && i % 3) S.box(q, 0, 45.4, 6, 1.2, .8); }
  });
};

// ---- the forge that made the first arenas: hammers, belts, open lava and a crane overhead
ARENAS.titanforge = K => {
  W.fallR = 58; W.pv = v3(.4, 0, 26.6); W.seaY = -18; W.drop = 9; K.box(0, -3, 0, 84, 3, 22, 0, 'stone'); W.cols[W.cols.length - 1].floor = true; underside(K, 0, 0, 82, 84, 28);
  for (const x of [-11, 0, 11]) crusher(K, x, 0, 4.6, 4.6, x ? 7 : 5.6, 6.6, x * .2 + 3, 0, !!x); for (const s of [-1, 1]) K.box(s * 2.75, 0, 0, .5, 8.8, .5, 0, 'metal');   // the middle hammer stops short of the deck above it
  K.pack(0, 9.2, 0, 'surge'); K.box(0, 8.8, 0, 9, .4, 5, 0, 'marble');
  halves(K, S => {
    slab(K, 0, S.m * 28, 84, 28); tide(K, 'lava', { x: 0, z: S.m * 12.5, w: 84, d: 3.2, lo: -.9, hi: -.9, per: 1000, show: true, say: ' ' }); for (const x of [-40.6, 40.6]) S.box(x, -3, 12.5, 2.8, 3.02, 3.2, 0, 'stone'); for (const x of [0, 17, -17, 33, -33]) { S.box(x, -.4, 12.5, 5, .45, 3.8, 0, 'metal'); }
    // the anvil belt runs under the hammers
    S.belt(16.4, 0, 0, 33, 4, -3.6, 0);
    // iron walk around the hammers, one level up, and the crane over it
    S.deck(0, 4, 17.4, 60, 4.4, 'metal'); S.deck(29, 4, 0, 4.4, 39, 'metal'); for (const x of [-24, -12, 12, 24]) S.col(x, 0, 17.4, 3.1); for (const z of [-7, 7]) S.col(29, 0, z, 3.1); S.stairs(-36.1, 0, 17.4, Math.PI / 2, 4, 10, .6); S.stairs(36.1, 0, 17.4, -Math.PI / 2, 4, 10, .6); S.stairs(8, 0, 26.6, Math.PI, 4.4, 10); for (const x of [-18, 0, 18]) S.rail(x, 4, 15.4, 8, .35, 'metal'); S.rail(31, 4, 4, .35, 8, 'metal'); S.rail(27, 4, -5, .35, 6, 'metal'); S.low(-6, 18.4, 4, .8, 0, 4); S.pack(29, 4, 11); S.pack(-20, 4, 18.4);
    S.deck(0, 9.2, 13, 26, 4, 'metal'); for (const x of [-12, 12]) S.box(x, 4, 13, .9, 4.8, .9, 0, 'metal'); S.deck(0, 9.2, 6.6, 3.4, 9, 'metal'); S.vent(5, 4, 16.4, 17); S.lift(-15, 13.4, 4, 9.2, 3.6, 3.6, 12, 0, 'metal'); S.low(6, 12, 4, .8, 0, 9.2); S.pack(-9, 9.2, 13);
    S.ferry([20, 9.2, 8.6], [-20, 9.2, 8.6], 5, 4.2, 18, 0, 'metal', [['block', 1.4, 0, 0, 1.4, 1.2, 3]]); K.put('metal', new THREE.BoxGeometry(56, .4, .5), 0, 15, S.m * 8.6); for (const s of [-1, 1]) S.box(s * 28, 4, 8.6, .8, 11, .8, 0, 'metal');
    S.home(36.4, 0, { w: 24 });
    // casting floor
    S.wall(-10, 23.6, 5, 1.3, .1); S.low(3, 23, 1.3, 3.6); S.wall(16.6, 23, 1.3, 5, .1); S.low(-20, 26, 4, 1.4, .3); S.wall(-28, 23, 1.4, 5); S.low(26, 26, 4, 1.4, -.2); S.low(34, 23, 1.4, 4); S.wall(-22, 34, 5, 1.4); S.wall(24, 33, 5, 1.4, .2); S.low(-36, 31, 4, 1.4); S.low(-22, 5.6, 4, 1.3); S.wall(22, 6.6, 4.4, 1.2); S.wall(-34, 5, 1.2, 4.6); S.low(35.6, 4, 1.2, 4); S.low(6, 7.4, 3.6, 1.2); S.jet(-14, 0, 28, 1.9, 6, 0); S.jet(31, 0, 29.6, 1.9, 6, 2.6); S.jet(-26, 0, 0, 2, 6, 4); S.pack(-31, 0, 27); S.pack(20, 0, 28.6); S.pack(-38, 0, 2); S.pack(12, 0, 8);
    for (const s of [-1, 1]) { S.cyl(s * 38, 0, 38, 2.6, 9, 'block', { seg: 24 }); S.cyl(s * 38, 9, 38, 3, .6, 'metal', { seg: 24 }); S.cyl(s * 38, 9.5, 38, 2.2, .2, 'glow', { ghost: 1, seg: 24 }); } S.fire(-14, 0, 33); S.fire(16, 0, 34); fallSheet(S.m * 58, 26, S.m * 10, 8, 50, 1.2, true); fallSheet(S.m * -34, 30, S.m * 60, 10, 54, .2, true); spinning([['metal', gearGeo(5, 20, .8, 3.8)], ['metal', new THREE.BoxGeometry(.8, 9, .5).translate(0, 0, .3)]], S.m * -24, 9, S.m * 43.4, g => { g.rotation.z = W.clk * .5; });
    for (let i = 0; i < 11; i++) { const q = -40 + i * 8; if (Math.abs(Math.abs(q) - 12) > 4 && i % 4 !== 1) S.box(41.5, 0, q, .8, i % 3 ? 1.25 : .7, 6); if (Math.abs(q) > 14 && i % 3) S.box(q, 0, 41.5, 6, 1.2, .8); }
  });
};

// ---- a timber mill in deep woods: a water wheel you can ride, a stream that carries you off, and saws in the floor
ARENAS.mill = K => {
  W.fallR = 64; W.pv = v3(0, .4, 36); W.drop = 9; const hedges = [], trees = [];
  for (const s of [-1, 1]) slab(K, s * 25.5, 0, 41, 90); K.box(0, -3, 0, 10.4, 2, 90, 0, 'rock'); underside(K, 0, 0, 90, 88, 28); wheel(K, 0, 5.2, 0, 5.2, 8, .42, 0, 2.6, 3.6);
  halves(K, S => {
    // the stream: ankle deep, and in a hurry
    { const w = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 43.6).rotateX(-Math.PI / 2), poolMat(1, S.m * 3)); w.position.set(0, -.45, S.m * 23.2); w.renderOrder = 4; W.root.add(w); addPool({ x: 0, z: S.m * 23.2, hx: 5.1, hz: 21.8, level: () => -.45 }); } W.flow.push((e, F) => { const p = e.pos; if (Math.abs(p.x) < 5 && p.z * S.m > 1.6 && p.y < -.4) F.z += S.m * 5.4; }); fallSheet(0, -.5, S.m * 45.1, 9.6, 22, 0);
    for (const s of [-1, 1]) S.stairs(s * 3.3, -1, 13.6, s * Math.PI / 2, 5, 3, .7); for (const z of [9.6, 22, 36]) { S.deck(0, .4, z, 9, 4.4, 'plank'); for (const s of [-1, 1]) S.deck(s * 5, .2, z, 1.6, 4.4, 'plank'); } S.rail(0, .4, 24, 7, .3, 'plank'); S.rail(0, .4, 7.6, 7, .3, 'plank');
    // the mill house: saw floor below, loft above, galleries to the wheel
    for (const x of [11, 25]) for (const z of [-5.4, 5.4]) S.box(x, 0, z, 1.2, 4.4, 1.2, 0, 'plank'); S.deck(18, 4.8, 0, 17, 14, 'plank'); S.wall(25.6, 0, .6, 6, 0, 0, 4.4, 'plank'); S.wall(18, 6.6, 6, .6, 0, 0, 4.4, 'plank'); S.stairs(18, 0, -15.4, 0, 4.4, 12); S.stairs(34.9, 0, 0, -Math.PI / 2, 4.4, 12); S.deck(18, 9.6, 1, 15, 9, 'plank'); for (const x of [12, 24]) for (const z of [-2.6, 4.6]) S.box(x, 4.8, z, .7, 4.4, .7, 0, 'plank'); S.vent(20, 4.8, -5.2, 17); S.put('metal', K.boxUV(new THREE.CylinderGeometry(5.8, 5.8, 15.6, 3, 1).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).scale(1, .6, 1).toNonIndexed()), 18, 15.34, 1); for (let i = 0; i < 6; i++) W.cols.push(boxCol(S.m * 18, 13.6 + i * .87, S.m, 15.6, .87, 10 * (1 - (i + .5) / 6))); for (const x of [11.4, 24.6]) for (const z of [-2.6, 4.6]) S.box(x, 9.6, z, .5, 4, .5, 0, 'plank'); S.deck(8.6, 9.6, 1, 4, 3.4, 'plank'); S.low(14, 2.6, .8, 3, 0, 9.6, 'plank'); S.low(12, 5.4, 4, .8, 0, 4.8, 'plank'); S.wall(22, -.4, 3.6, .8, 0, 4.8, 2.2, 'plank'); S.pack(20, 9.6, 2.4); S.pack(23.4, 4.8, 3.6); K.pack(0, .4, S.m * 9.6, 'surge');
    S.saw([14, 0, -4.4], [14, 0, 4.4], 4.4, 0); S.saw([20.6, 0, 4.4], [20.6, 0, -4.4], 4.4, 1.2); S.belt(17.3, 0, 0, 3.4, 11, 0, 3.2);
    // the log yard, with stacks to climb and a drop hammer
    const logs = (x, z, yaw, n) => { for (let r = 0; r < n; r++) for (let i = 0; i < n - r; i++) { const o = (i - (n - r - 1) / 2) * 1.24; S.put('wood', new THREE.CylinderGeometry(.6, .62, 6, 12).rotateX(Math.PI / 2), x + Math.cos(yaw) * o, .6 + r * 1.06, z - Math.sin(yaw) * o, yaw); } for (let r = 0; r < n; r++) S.box(x, r * 1.06, z, (n - r) * 1.24, 1.1, 5.9, yaw, 'wood'); };
    logs(12, 22, .3, 2); logs(28, 19, 1.4, 3); logs(-14, 25, 1.2, 2); logs(-28, 13, .2, 3); logs(-24, 32, 1.5, 2); logs(33, 32, .1, 2); S.crusher(20, 28, 4, 4, 5, 7, 0); for (const s of [-1, 1]) S.box(20 + s * 3, 0, 28, .8, 9, .8, 0, 'plank'); S.box(20, 9, 28, 7.6, .8, 1.2, 0, 'plank'); S.saw([-20, 0, 16], [-20, 0, 26], 5, 0); S.saw([36, 0, 12], [36, 0, 24], 5, 2);
    // the platform in the trees, joined to the loft across the way
    S.plat(-34, 0, 24, 9, 4.8, 9, 'plank'); S.stairs(-34, 0, 36.9, Math.PI, 4, 12); S.low(-31, 21, 3, .8, 0, 4.8, 'plank'); S.pack(-35, 4.8, 25); S.ferry([-34, 4.8, 17.2], [-27.4, 4.8, 9.4], 4, 4, 12, 0, 'plank');
    S.home(38.6, 0, { w: 26, mat: 'plank', wall: 5 }); K.box(0, -3, S.m * 38.6, 10.4, 3, 12, 0, 'stone'); S.low(9, 29, 4, 1.3, .2, 0, 'plank'); S.low(-9.4, 18, 1.3, 4, 0, 0, 'plank'); S.wall(-9, 31, 4, 1.3, -.2, 0, 2.6, 'plank'); S.pack(-14, 0, 14); S.pack(27, 0, 26); S.pack(-40, 0, 13); S.pack(40, 0, 6.6); S.fire(-7.6, 0, 27); S.fire(7.6, 0, 33);
    hedges.push([S.m * 38, S.m * 29, 1.5, 6, 2.6]); S.box(38, 0, 29, 1.5, 2.6, 6, 0, 'hedge'); hedges.push([S.m * -12, S.m * 7, 5, 1.4, 1.3]); S.box(-12, 0, 7, 5, 1.3, 1.4, 0, 'hedge');
    for (const [x, z, s] of [[41, 38, 1.6], [-41, 41, 1.7], [30, 41, 1.4], [-29, 42, 1.3], [43, 16, 1.4], [-43, 31, 1.4], [-41, 5, 1.6], [33, 13, 1.1], [-22, 8.6, 1.1], [23, 36, 1.2]]) { trees.push([S.m * x, 0, S.m * z, s]); W.cols.push(cylCol(S.m * x, 0, S.m * z, .42 * s, 3.2 * s)); }
    for (let i = 0; i < 11; i++) { const q = -40 + i * 8; if (i % 4 !== 1) S.box(45.2, 0, q, .8, i % 3 ? 1.25 : .7, 6, 0, 'plank'); if (Math.abs(q) > 15 && i % 3) S.box(q, 0, 44.4, 6, 1.2, .8, 0, 'plank'); }
  });
  plantLife(hedges, trees, { bark: '#6a5238', glow: '#1c3a08', glowI: .12, leaf: (c, r) => c.setHSL(.24 + r() * .09, .55, .2 + r() * .2) });
};
