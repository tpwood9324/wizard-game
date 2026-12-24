// ============================================================ ARENAS, PART SIX: tighter grounds, where the machinery does half the fighting
Object.assign(MAPS, {
  crucible: { name: 'The Crucible', made: 'tdm', ext: 36, song: ['foundry', 5, 1.03], sky: { top: '#20101c', mid: '#8a3424', low: '#ffa04a', sun: '#ffe0b8', sunI: 5.4, dir: [.5, .7, .4], amb: 1.2, env: .7, fog: '#7a3c2c', cloud: '#e8805a', cloudD: '#3c1820', stars: 0 }, sea: 'lava', stone: '#c8b0a0', block: '#a88c80', rock: '#84685e', marble: '#ecd4bc', metal: '#d89a50', snow: 0, moss: '#6a4a34', glow: '#ff6a2a', exp: 1.2, weather: 'ember', bare: true },
  geode: { name: 'Geode Depths', made: 'tdm', ext: 40, song: ['spire', 5, 1.02], sky: { top: '#120a2c', mid: '#3c2470', low: '#7a5ac0', sun: '#e8dcff', sunI: 4, dir: [-.35, .82, .3], amb: 1.3, fog: '#4a3888', cloud: '#7a5ac8', cloudD: '#1c1040', stars: 1, noAurora: 1 }, stone: '#9c94bc', block: '#847aa8', rock: '#645a8c', marble: '#d8d0f0', metal: '#b8a0e0', snow: 0, moss: '#4a6a9c', glow: '#6af0e0', gem: '#8a6aff', exp: 1.25, weather: 'motes' },
  hourglass: { name: 'Hourglass Court', made: 'tdm', ext: 38, song: ['citadel', -4, 1.08], sky: { top: '#2c4a7c', mid: '#e0a878', low: '#ffe4b4', sun: '#ffdca0', sunI: 5, dir: [.58, .5, -.42], amb: .95, fog: '#dcb48c', cloud: '#fff0d4', cloudD: '#b0846c', stars: 0 }, stone: '#e4cc9c', block: '#cfae78', rock: '#a4845c', marble: '#f6e6c4', metal: '#e0b050', snow: 0, moss: '#c0a060', glow: '#ffc84a', exp: .86, weather: 'motes', island: false, bare: true },
  aqueduct: { name: 'Broken Aqueduct', made: 'ctf', ext: 50, song: ['keeps', 3, 1.02], sky: { top: '#2a6ab0', mid: '#94c8dc', low: '#f0f0d8', sun: '#fff4d4', sunI: 4.8, dir: [-.52, .62, .44], amb: .95, fog: '#c0d4cc', cloud: '#ffffff', cloudD: '#90b0b8', stars: 0 }, sea: 'water', stone: '#d0c8b0', block: '#c0b498', rock: '#908870', marble: '#f0e8d4', snow: 0, moss: '#5c9a4a', glow: '#5ad8e8', exp: .84, weather: 'motes', island: false },
  blackwall: { name: 'Siege of Blackwall', made: 'ctf', ext: 48, song: ['coliseum', -2, 1.02], sky: { top: '#1c2230', mid: '#6a5450', low: '#e8986a', sun: '#ffd4a8', sunI: 4.6, dir: [.6, .45, .4], amb: 1.35, fog: '#8c6c60', cloud: '#e0a080', cloudD: '#3c3438', stars: 0 }, stone: '#a8a098', block: '#7c7880', rock: '#605c60', marble: '#c8c0b8', metal: '#a8a4a0', plank: '#a8a8a0', snow: 0, moss: '#6a6440', glow: '#ff8a3a', exp: 1.32, weather: 'ember', island: false },
  spores: { name: 'Spore Hollow', made: 'kc', ext: 42, song: ['gardens', 3, .94], sky: { top: '#0c2430', mid: '#1f6a64', low: '#b8e88a', sun: '#e8ffd0', sunI: 4, dir: [-.42, .7, -.36], amb: 1.15, fog: '#4c8a74', cloud: '#8ad8a8', cloudD: '#123c40', stars: 0 }, stone: '#94a890', block: '#7c9480', rock: '#5c7468', marble: '#e4dcc8', metal: '#b8a060', cloth: '#c85a8a', snow: 0, moss: '#5ab43a', glow: '#8affd0', gem: '#ff6ab0', exp: 1.15, weather: 'motes' },
  carnival: { name: 'Midnight Carnival', made: 'kc', ext: 44, song: ['orrery', 4, 1.12], sky: { top: '#0a0a28', mid: '#2c2460', low: '#b85a8c', sun: '#d8dcff', sunI: 3.6, dir: [.45, .66, .45], amb: 1.25, fog: '#443868', cloud: '#a868b0', cloudD: '#1c1840', stars: 1, noAurora: 1 }, stone: '#9c8ca8', block: '#a85a68', rock: '#5c4c74', marble: '#f0e0d0', metal: '#e8b84a', plank: '#b8b0a8', cloth: '#d83a5a', snow: 0, moss: '#5a5a7c', glow: '#ffd05a', exp: 1.3, weather: 'motes', island: false, bare: true },
  eventide: { name: 'Eventide Shrine', made: 'kc', ext: 38, song: ['basilica', 5, 1.15], sky: { top: '#0a1230', mid: '#2c4a8c', low: '#ff9a7a', sun: '#ffc8a8', sunI: 4.4, dir: [-.62, .42, -.36], amb: 1.1, fog: '#5c5c94', cloud: '#ffa88c', cloudD: '#28305c', stars: 1, noAurora: 1 }, stone: '#a8acc8', block: '#8c90b4', rock: '#5c6088', marble: '#ece8f8', metal: '#d8c0a0', snow: 0, moss: '#5a6a9c', glow: '#c88aff', gem: '#ff8a6a', exp: 1.15, weather: 'petals', island: false, bare: true }
});

// ---- a round pit fight: beams that sweep the floor, lava underneath, and a gallery to look down from
ARENAS.crucible = K => {
  W.fallR = 33; W.pv = v3(1, 0, 19.3); W.seaY = -13; W.drop = 9; ringLand(K, 0, -3, 6, 33); { const o = voidPit(1); o.scale.set(6, 2.98, 6); W.root.add(o); } W.cols.find(c => c.t === 2).floor = true; K.cyl(0, -3.5, 0, 2.6, 3.9, 'marble', { r1: 1.6 }); K.pack(0, .4, 0, 'surge');
  sweeper(K, 0, 0, 0, 6.6, 14.4, 2, .62); sweeper(K, 0, 0, 0, 6.6, 14.4, 1, -.4, { y: 1.45, col: '#ffd05a' }); K.cyl(0, .8, 0, .3, 1, 'metal'); for (const r of [6.4, 14.7]) K.put('glow', new THREE.TorusGeometry(r, .07, 6, 96).rotateX(Math.PI / 2), 0, .02, 0);
  ringDeck(K, 4, 19, 23.4); for (let i = 0; i < 12; i++) { const a = (i + .5) * Math.PI / 6; K.column(Math.sin(a) * 21.2, 0, Math.cos(a) * 21.2, 3.1, false); if (i % 3 !== 1) K.box(Math.sin(a) * 19.5, 4, Math.cos(a) * 19.5, 4, 1, .4, a, 'block'); }
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; K.stairs(Math.sin(a) * 30.2, 0, Math.cos(a) * 30.2, a + Math.PI, 4, 10, .69); crumble(K, Math.sin(a) * 4.3, 0, Math.cos(a) * 4.3, 2.6, 2.6, 11, i * 2.75, 'marble', 4); jet(K, Math.sin(a + .42) * 27.5, 0, Math.cos(a + .42) * 27.5, 1.8, 6, i * 1.5); }
  halves(K, S => {
    S.home(26.9, 0, { w: 15, d: 6.4, wall: 5.6, colH: 0 }); havenRoom(S, 26.9, 1.2, 15, 6.4); W.bases[S.t] = v3(0, 0, S.m * 18.2); S.deck(4.3, 0, 0, 4, 2, 'metal'); S.lift(16.4, 0, .35, 4, 3.4, 3.4, 10, S.t * 5, 'metal'); S.plat(29.2, 0, 0, 6.6, 4, 9); S.deck(24.6, 4, 0, 4, 5); S.low(29.4, 0, 1, 3.4, 0, 4); S.pack(27.4, 4, 2.4);
    for (const [r, a, w, h] of [[13, .5, 3, 1.2], [13, -.5, 2.6, 2.7], [10, 1.2, 2.4, 1.2], [14.6, 1.25, 3, 2.7]]) S.box(Math.sin(a) * r, 0, Math.cos(a) * r, w, h, 1.1, a, h > 2 ? 'block' : 'marble'); S.wall(9.6, 24.6, 1.2, 3, .3); S.low(-10, 24, 1.2, 3, -.4); S.pack(-13.4, 0, 23.4); S.pack(0, 4, 21.4); S.pack(23.6, 0, 8); S.fire(16, 0, 27); S.wall(25.4, -10, 3, 1.2, -1.2); fallSheet(S.m * 46, 28, S.m * 20, 7, 50, .9, true);
  });
  for (let i = 0; i < 30; i++) { const a = i / 30 * 6.2832 + .1; if (i % 5 === 2) continue; K.box(Math.sin(a) * 32.4, 0, Math.cos(a) * 32.4, 5, i % 3 ? 1.2 : .6, .8, a, 'block'); }
};

// ---- a hollow full of crystal that grows through the floor without warning
ARENAS.geode = K => {
  W.fallR = 36; W.pv = v3(0, 0, 18); W.drop = 9; K.cyl(0, -3, 0, 36, 3, 'stone', { seg: 96 }); W.cols[W.cols.length - 1].floor = true; K.cyl(0, 0, 0, 5, 4, 'rock', { seg: 11 }); K.cyl(0, 3.7, 0, 5.3, .32, 'marble', { seg: 40 }); K.pack(0, 4.02, 0, 'surge');
  ringDeck(K, 8, 6.4, 10); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; crystals(K, Math.sin(a) * 8.2, 0, Math.cos(a) * 8.2, 2.7, 4); K.cyl(Math.sin(a) * 8.2, 6, Math.cos(a) * 8.2, .7, 1.6, 'gem', { seg: 6 }); }
  for (const [r, n, o] of [[14.6, 6, 0], [24, 8, .3]]) for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + o; if (r > 20 && i % 4 === 0) continue; jet(K, Math.sin(a) * r, 0, Math.cos(a) * r, 1.9, 8, (i * 5) % 8, 'gem'); }
  halves(K, S => {
    S.home(30, 0, { w: 17, d: 5.6, wall: 5, colH: 3.6 });
    // ledges in the walls of the hollow, joined to the middle by bridges
    S.box(29.4, 0, 0, 12, 4, 15, 0, 'rock'); S.box(29.4, 3.7, 0, 12.3, .32, 15.3, 0, 'marble'); S.stairs(28.4, 0, 14.5, Math.PI, 4.4, 10); S.stairs(28.4, 0, -14.5, 0, 4.4, 10); S.deck(14.3, 4.02, 0, 18.6, 3.6); S.rail(17, 4.02, 1.6, 6, .35); S.vent(12.2, 4.02, .4, 16.8); S.low(25.6, 3.4, 1, 3.6, 0, 4, 'rock'); S.wall(29.4, -3, 1.2, 4, 0, 4, 2.2, 'rock'); S.pack(31, 4.02, 2.4); crystals(K, S.m * 32, 4, S.m * -5, 1.1, 5);
    S.lift(0, 11.9, .4, 8, 3, 2.8, 12, S.t * 6, 'metal'); S.low(0, 9.4, 3, .5, 0, 8); S.pack(7.6, 8, 3.4);
    S.wall(8.6, 19.4, 4.6, 1.3, .3, 0, 2.7, 'rock'); S.low(-6, 17, 3.6, 1.3, -.4, 0, 'rock'); S.wall(-15, 15.4, 1.3, 4.6, .7, 0, 2.7, 'rock'); S.low(17, 12, 1.3, 3.6, -.8, 0, 'rock'); S.wall(19.4, 23, 4.4, 1.3, .6, 0, 2.7, 'rock'); S.low(-21, 21.6, 1.3, 3.6, .7, 0, 'rock'); S.pack(-24, 0, 14); S.pack(13, 0, 24.4); crystals(K, S.m * -11, 0, S.m * 23.4, 1.5, 6); crystals(K, S.m * 24, 0, S.m * 19, 1.3, 5); crystals(K, S.m * -29.6, 0, S.m * 13, 1.8, 6); S.fire(-9.6, 0, 28); S.rubble(12, 0, 16, 12, 5);
    for (let i = 0; i < 7; i++) { const a = -1.35 + i * .45, r = 41 + (i % 2) * 5; crystals(K, S.m * Math.sin(a) * r, -5, S.m * Math.cos(a) * r, 5 + (i % 3) * 1.6, 5, true); }
  });
  for (let i = 0; i < 34; i++) { const a = i / 34 * 6.2832 + .09; if (i % 5 === 2) continue; K.box(Math.sin(a) * 35.3, 0, Math.cos(a) * 35.3, 5, i % 3 ? 1.3 : .7, 1, a, 'rock'); }
};

// ---- a court whose floor runs out like sand: tiles fall in turn, and the hourglass above turns over
ARENAS.hourglass = K => {
  W.fallR = 46; W.pv = v3(1.3, 0, 20.2); W.drop = 9; K.box(0, -3, 0, 7, 3, 7, 0, 'stone'); W.cols[W.cols.length - 1].floor = true; for (const s of [-1, 1]) slab(K, s * 25, 0, 16, 66); underside(K, 0, 0, 64, 64, 26); K.cyl(0, 0, 0, 2.2, .4, 'marble'); K.pack(0, .4, 0, 'surge');
  // the falling floor: a ring of tiles that goes round like a clock hand
  const spots = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (i || j) spots.push([i * 5.6 + Math.sign(i) * .6, j * 5.6 + Math.sign(j) * .6, Math.atan2(i, j)]); spots.sort((a, b) => a[2] - b[2]).forEach(([x, z], i) => crumble(K, x * 1.05, 0, z * 1.05, 5.5, 5.5, 16, i * 2, i % 2 ? 'marble' : 'stone', 5));
  { const g = [['metal', new THREE.CylinderGeometry(3, 3, .5, 32).translate(0, 5, 0)], ['metal', new THREE.CylinderGeometry(3, 3, .5, 32).translate(0, -5, 0)], ['glow', new THREE.ConeGeometry(2.1, 3, 28).translate(0, -3.2, 0)], ['glow', new THREE.ConeGeometry(1.3, 2, 28).rotateX(Math.PI).translate(0, 1.6, 0)]]; for (let i = 0; i < 4; i++) g.push(['metal', new THREE.CylinderGeometry(.16, .16, 10, 10).translate(Math.sin(i * 1.571) * 2.7, 0, Math.cos(i * 1.571) * 2.7)]); spinning(g, 0, 21, 0, o => { o.rotation.z = Math.PI * (Math.floor(W.clk / 16) + HOLD((W.clk % 16), 13.6, 16)); o.rotation.y = W.clk * .1; }); const gl = new THREE.MeshPhysicalMaterial({ color: '#dff4ff', transparent: true, opacity: .22, roughness: .05, clearcoat: 1, depthWrite: false }), h = new THREE.Mesh(new THREE.LatheGeometry([[2.4, -4.7], [2.5, -3.4], [1.4, -1.2], [.24, 0], [1.4, 1.2], [2.5, 3.4], [2.4, 4.7]].map(q => new THREE.Vector2(...q)), 32), gl); h.position.set(0, 21, 0); W.root.add(h); }
  halves(K, S => {
    slab(K, 0, S.m * 24.6, 34, 16.8); K.box(0, -.4, S.m * 9.95, 3, .4, 13, 0, 'marble'); S.home(28.6, 0, { w: 18, d: 5.6, wall: 5 });
    // galleries over the side walks, and a crossed pair of bridges in the air
    S.deck(26, 4, 0, 9, 30); for (const z of [-13, -4.4, 4.4, 13]) S.col(22.6, 0, z, 3.1); S.stairs(27, 0, 22, Math.PI, 4.4, 10); S.stairs(27, 0, -22, 0, 4.4, 10); S.rail(21.8, 4, 9, .4, 7); S.rail(21.8, 4, -9, .4, 7); S.low(27, 3.6, 3.6, 1, 0, 4); S.wall(28, -5, 1.2, 4, 0, 4, 2.2); S.pack(29, 4, 0); S.wall(27.6, 6, 1.2, 5); S.low(25, -5, 3.6, 1.2);
    S.deck(13, 4, 0, 17.4, 3.4); S.rail(15, 4, 1.5, 6, .35); S.rail(9, 4, -1.5, 4, .35); S.ferry([15, 4, 4.4], [2.4, 7.6, 6.4], 3.2, 3.2, 13, S.t * 6.5, 'metal'); if (S.m > 0) { ringDeck(K, 4, 3.2, 5.4); ringDeck(K, 8, 3, 5.6); for (let i = 0; i < 4; i++) K.column(Math.sin(i * 1.571 + .785) * 4.3, 4, Math.cos(i * 1.571 + .785) * 4.3, 3.1, false); } S.pack(0, 8, 4.4); S.vent(7, 4, .3, 16.8);
    S.jet(26, 0, 0, 1.8, 7, S.t * 3.5, 'spikes'); S.wall(9, 21.4, 4.4, 1.2, .1); S.low(-8, 20.6, 4, 1.2, -.1); S.wall(-14.6, 23, 1.2, 4); S.low(14.6, 25, 1.2, 4); S.low(-20, 20, 3.6, 1.2, .4); S.wall(21, 26.6, 3.6, 1.2); S.pack(-13, 0, 18.6); S.pack(-29.6, 0, 26); S.fire(-5.4, 0, 18.4); S.fire(5.4, 0, 18.4); S.col(-31, 0, 30, 6); S.col(16.6, 0, 31, 5);
    for (let i = 0; i < 8; i++) { const q = -28 + i * 8; if (i % 4 !== 1) S.box(32.4, 0, q, .8, i % 3 ? 1.25 : .7, 6); if (Math.abs(q) > 13) S.box(q, 0, 32.4, 6, 1.2, .8); }
  });
};

// ---- three broken waterways side by side, each at its own height, with the water still running
ARENAS.aqueduct = K => {
  W.fallR = 58; W.pv = v3(0, 0, 20.5); W.seaY = -7; W.drop = 9; const pier = (x, z, h, w = 3) => { K.box(x, -9, z, w, 9 + h - .4, 2.4, 0, 'block'); };
  halves(K, S => {
    slab(K, 0, S.m * 36, 64, 22); underside(K, 0, S.m * 36, 62, 21, 20); S.home(42.4, 0, { w: 22, d: 6.4 });
    // the low channel down the middle: walkways either side of rushing water
    S.deck(0, 0, 14.4, 12, 21.4, 'marble'); pier(0, S.m * 8, 0, 10); pier(0, S.m * 20, 0, 10); { const w = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 25.2).rotateX(-Math.PI / 2), poolMat(1, S.m * 5)); w.position.set(0, .12, S.m * 12.6); w.renderOrder = 4; W.root.add(w); addPool({ x: 0, z: S.m * 12.6, hx: 1.7, hz: 12.6, level: () => .12 }); } for (const s of [-1, 1]) S.box(s * 1.9, 0, 13.6, .4, .45, 22); S.gust(0, 0, 13, 3.4, 1.6, 24, 0, 6, 8, 8); S.low(4.2, 17, 2.6, 1.1, .1); S.wall(-4.2, 14, 2.4, 1.1, 0); S.low(-4.4, 21, 2.6, 1.1); S.wall(4.4, 9, 2.4, 1.1); S.pack(4.4, 0, 12.4);
    // one side runs a level up
    S.plat(21, 0, 30, 9, 4, 8); S.stairs(9.5, 0, 31, Math.PI / 2, 4, 10); S.stairs(21, 0, 41, Math.PI, 4.4, 10); S.deck(20, 4, 14.4, 5, 24); S.deck(20, 4, 0, 5, 5.2, 'marble'); for (const z of [8, 20]) pier(S.m * 20, S.m * z, 4, 4); S.rail(22.3, 4, 20, .4, 8); S.rail(17.7, 4, 12, .4, 8); S.rail(22.3, 4, 6, .4, 5); S.low(21.4, 15.8, 1.5, .8, 0, 4); S.low(22, 32, 4, .8, 0, 4); S.pack(20, 4, 3);
    // the other side has lost its middle: stones ferry you over
    S.plat(-21, 0, 30, 9, 4, 8); S.stairs(-9.5, 0, 28, -Math.PI / 2, 4, 10); S.ferry([-11.2, 0, 21], [-11.2, 0, 5], 3.4, 4, 13, S.t * 6.5, 'marble'); S.pack(-22, 4, 31.4); S.tile(-11.6, 4, 2.6, 6, 3.6, 12, S.t * 6, 'marble', 4);
    // arches overhead, for the brave
    if (S.m > 0) S.deck(0, 8.4, 0, 11, 3.4); S.deck(11.8, 8.4, 0, 13, 3); S.vent(20.4, 4, 0, 17); S.low(3, .1, .8, 2.4, 0, 8.4); if (S.m > 0) { K.pack(0, 0, 0, 'surge'); for (const s of [-1, 1]) K.box(s * 5.4, 0, 0, 1, 8, 2, 0, 'block'); K.put('block', K.boxUV(new THREE.TorusGeometry(4.6, .5, 6, 20, Math.PI).scale(1, .7, 1.8).toNonIndexed()), 0, 4.7, 0); K.box(0, -.4, 0, 12, .4, 8, 0, 'marble'); pier(0, 0, 0, 11); } S.pack(-9.4, 8.4, 0);
    for (let i = 0; i < 3; i++) { S.box(-32, -10, 6 + i * 12, 3, 14 - i * 3, 3); } fallSheet(S.m * 26, 0, S.m * 24.8, 6, 7, 0); fallSheet(S.m * -28, 0, S.m * 24.8, 4, 7, 0);
    S.wall(-6, 28.6, 4.4, 1.3, .2); S.low(5, 29, 4, 1.3, -.2); S.wall(14, 36.6, 1.3, 4); S.low(-14, 37, 1.3, 4); S.low(-28, 30, 3.4, 1.3); S.wall(28.6, 34, 1.3, 4.4); S.wall(-26, 38.4, 4, 1.3); S.pack(28, 0, 40); S.pack(-13, 0, 33); S.fire(-3.6, 0, 26); S.fire(3.6, 0, 26); S.col(-29.6, 0, 44, 6); S.col(29.6, 0, 28, 3, true); S.jet(24, 0, 38.6, 1.8, 6.5, 0, 'frost');
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) if (i !== 1) S.box(s * 31.5, 0, 28 + i * 5.4, .8, i % 2 ? .7 : 1.25, 4.6);
  });
};

// ---- two fortress walls with rolling siege towers between them, gates that will not stay shut, and stones on the way
ARENAS.blackwall = K => {
  W.fallR = 56; W.pv = v3(0, 0, 14.4); W.drop = 9; slab(K, 0, 0, 68, 88); underside(K, 0, 0, 66, 86, 28); K.cyl(0, 0, 0, 3, .4, 'marble'); K.pack(0, .4, 0, 'surge'); skyfall(K, 'bomb', { n: 4, per: 7, area: q => Math.abs(q.z) < 24 });
  halves(K, S => {
    // the wall: a walk on top, three gates below
    for (const [x, w] of [[-28.5, 11], [-10.5, 15], [10.5, 15], [28.5, 11]]) S.box(x, 0, 24.6, w, 4.8, 5); S.deck(0, 4.8, 24.6, 68, 5); for (let i = 0; i < 14; i++) if (i % 7 !== 3) S.box(-31 + i * 4.8, 4.8, 22.4, 2.4, 1.15, .6); for (const s of [-1, 1]) { S.cyl(s * 32, 0, 24.6, 3.4, 8.4, 'block', { seg: 28 }); S.cyl(s * 32, 8.4, 24.6, 3.8, .5, 'marble', { seg: 28 }); S.put('metal', new THREE.ConeGeometry(4, 4, 28), s * 32, 10.9, 24.6); coneCols(S.m * s * 32, 8.9, S.m * 24.6, 4, 4); S.stairs(s * 12, 0, 35.5, Math.PI, 4.4, 12); S.banner(s * 10.5, 4.5, 22, 3.4); S.fire(s * 4, 0, 20.8, 1.1); }
    // portcullises rise and fall. The middle one is open more than it is shut
    for (const [x, o] of [[0, 0], [20.5, 4], [-20.5, 8]]) { const p = []; for (let i = -2; i <= 2; i++) p.push(['metal', i * .95, 0, 0, .22, 4.2, .22]); for (const y of [.5, 1.7, 2.9, 4]) p.push(['metal', 0, y, 0, 4.6, .2, .16, 0, 1]); mover(K, [['metal', 0, 0, 0, 5, 4.2, .1, 0, 0], ...p.map(q => [...q.slice(0, 7), 0, 1])].slice(1), t => { const q = cycleOf(t, 12, o + S.t * 6)[1]; return [S.m * x, 4.3 * (q < 8 ? 1 : q < 8.6 ? 1 - (q - 8) / .6 : q < 11 ? 0 : (q - 11)), S.m * 24.6]; }); const m = W.movers[W.movers.length - 1], c = boxCol(S.m * x, 0, S.m * 24.6, 5, 4.2, .3); m.cols.push({ c, x: 0, y: 0, z: 0, h: 4.2, yaw: 0 }); W.rot.push(c); }
    // a siege tower on rails: stairs in its back, a ramp at its top. It meets the wall and rolls away again
    mover(K, [['plank', 0, 0, 0, 5, .5, 6], ['plank', 0, 4.3, 0, 5, .5, 6], ['plank', 0, 8.6, 0, 5.2, .4, 6.2], ['plank', 2.35, .5, 0, .3, 3.8, 6], ['plank', -2.35, .5, 0, .3, 3.8, 6], ...[[2.2, 2.7], [-2.2, 2.7], [2.2, -2.7], [-2.2, -2.7]].map(([x, z]) => ['plank', x, 4.8, z, .4, 3.8, .4]), ['plank', 2.35, 4.8, 0, .25, 1, 5], ['plank', -2.35, 4.8, 0, .25, 1, 5], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => ['plank', 0, .5, -2.6 + i * .56, 2.2, .42 * (i + 1), .56])], t => [S.m * 14, 0, S.m * lerp(3.4, 18.8, shuttle(t, 22, S.t * 11, .4))], [-2.6, 2.6].flatMap(x => [-2, 2].map(z => ['metal', new THREE.CylinderGeometry(.8, .8, .3, 18).rotateZ(Math.PI / 2).translate(x, .8, z)])));
    for (const x of [11.6, 16.4]) S.put('metal', new THREE.BoxGeometry(.2, .06, 24), x, .03, 11); S.home(39.4, 0, { w: 22, d: 6 });
    // no man's land
    S.wall(-6, 13.6, 5, 1.3, .2); S.low(4.6, 11, 4, 1.3, -.3); S.wall(-16, 9, 1.3, 5, .1); S.low(-23, 14.6, 4, 1.3, .3); S.wall(24, 12, 1.3, 5); S.low(27.6, 5, 4, 1.3, .2); S.low(-10, 4.4, 1.3, 3.6, .2); S.wall(-28.6, 5, 4, 1.3); S.low(7.6, 5, 3, 1.3, .6); S.box(-24, 0, 0, 6, 2.4, 6); S.low(-24, 0, 4, .8, 0, 2.4); S.stairs(-24, 0, 7.2, Math.PI, 4, 6); S.pack(-25.6, 2.4, 1.6); S.pack(-13, 0, 16.6); S.pack(28, 0, 16); S.pack(-24, 4.8, 25.4); S.pack(6.4, 4.8, 25.6); S.rubble(-8, 0, 9, 14, 6); S.rubble(20, 0, 7, 12, 6); S.col(-30, 0, 12, 5); S.jet(-2.6, 0, 8, 1.8, 6.5, S.t * 3);
    S.wall(-6.6, 31, 1.3, 4); S.low(6.6, 31.6, 1.3, 4); S.wall(23, 33, 4.4, 1.3); S.low(-23, 33.6, 4.4, 1.3); S.pack(-28, 0, 38); S.pack(26, 0, 29.6); S.col(28, 0, 40, 6); S.col(-19, 0, 40.6, 3, true);
    for (let i = 0; i < 10; i++) { const q = -38 + i * 8.4; if (i % 4 !== 1) S.box(33.5, 0, q, .8, i % 3 ? 1.25 : .7, 6.4); } for (const x of [-26, -18, 18, 26]) S.box(x, 0, 43.4, 6, 1.2, .8);
  });
};

// ---- giant mushrooms over a glowing bog. The caps are ground, the bog is not always, and the spores are nobody's friend
ARENAS.spores = K => {
  W.fallR = 38; W.pv = v3(0, 0, 21); W.drop = 11; K.cyl(0, -3, 0, 38, 3, 'stone', { seg: 96 }); W.cols[W.cols.length - 1].floor = true; const trees = [], hedges = [];
  shroom(K, 0, 0, 0, 7.4, 8.4, 'cloth'); K.pack(0, 8.4, 0, 'surge'); for (let i = 0; i < 4; i++) { const a = i * 1.571 + .785; vent(Math.sin(a) * 10.4, 4.6, Math.cos(a) * 10.4, 16.4); shroom(K, Math.sin(a) * 10.8, 0, Math.cos(a) * 10.8, 3.9, 4.6, 'marble'); }
  tide(K, 'acid', { r: 17, hi: .85, per: 36, off: 12, hold: 8, say: 'The bog is rising. Get up on the caps' });
  halves(K, S => {
    S.home(31.4, 0, { w: 17, d: 5.6, wall: 4.8, colH: 3.4 }); const sh = (x, z, r, h, m) => shroom(K, S.m * x, 0, S.m * z, r, h, m);
    // cap to cap: a high road round the hollow
    sh(18.6, 7, 4.6, 4.4, 'cloth'); sh(-17.6, 11.4, 4.6, 4.4, 'cloth'); sh(24.6, 15.6, 3.6, 2.6, 'marble'); sh(-25.4, 16.4, 3.4, 2.6, 'marble'); sh(6.4, 17.6, 3.4, 3, 'cloth'); sh(-6.6, 18.4, 2.8, 1.6, 'marble'); sh(28, 2.4, 4, 6.8, 'marble'); sh(13, 25, 2.4, 1.5, 'marble'); for (const [x, z, y, up] of [[28, 8, 0, 19.4], [-20.4, 17.4, 0, 16], [9.6, 21.4, 0, 14.4]]) S.vent(x, y, z, up);
    S.stairs(16.8, 0, 18.4, Math.PI, 3.4, 11, .7); S.span(14.5, 6, 11.6, 7.8, 4.5, 2.6, 'plank', false); S.span(-13.8, 10.6, -10.6, 8.7, 4.5, 2.6, 'plank', false); S.deck(23.2, 4.4, 4.4, 5.6, 2.6, 'plank'); mover(K, [['cloth', 0, -.5, 0, 3.4, .5, 3.4], ['glow', 0, -.62, 0, 2, .14, 2, 0, 1]], t => { const a = t * .3 + S.t * Math.PI; return [Math.sin(a) * 15.8, 5.4 + 1.6 * Math.sin(t * .8), Math.cos(a) * 15.8, a]; });
    S.jet(0, 0, 13.4, 2.6, 9, S.t * 4.5, 'gas'); S.jet(20, 0, 24, 2.8, 9, 3, 'gas'); S.jet(-12, 0, 26, 2.6, 9, 6, 'gas'); S.jet(-29.4, 0, 4, 2.8, 9, 1.5, 'gas');
    S.wall(-3, 24, 4, 1.2, .2, 0, 2.5, 'rock'); S.low(7, 28, 1.2, 3.2, .3, 0, 'rock'); S.wall(-20, 25, 1.3, 4, .5, 0, 2.6, 'rock'); S.low(29, 20.4, 3.6, 1.3, .8, 0, 'rock'); S.low(-31, 10.6, 1.3, 3.6, .2, 0, 'rock'); S.wall(33, 8, 1.3, 4, 0, 0, 2.6, 'rock'); S.pack(28, 6.8, 4); S.pack(-17.6, 4.4, 13); S.pack(-28, 0, 21.6); S.pack(20.6, 0, 18); S.fire(-10.6, 0, 31); S.rubble(-14, 0, 21, 10, 5); crystals(K, S.m * 30.4, 0, S.m * 14.6, 1.1, 6); crystals(K, S.m * -24, 0, S.m * 27.6, 1.3, 6);
    hedges.push([S.m * 23, S.m * 28.4, 4, 1.4, 1.3]); S.box(23, 0, 28.4, 4, 1.3, 1.4, 0, 'hedge'); for (let i = 0; i < 5; i++) { const a = -1.2 + i * .6, r = 46 + (i % 2) * 6; const x = S.m * Math.sin(a) * r, z = S.m * Math.cos(a) * r; shroom(K, x, -12, z, 7 + i % 3 * 2, 17 + i % 2 * 8, i % 2 ? 'cloth' : 'marble'); }
  });
  for (let i = 0; i < 36; i++) { const a = i / 36 * 6.2832 + .08; if (i % 5 === 2) continue; K.box(Math.sin(a) * 37.3, 0, Math.cos(a) * 37.3, 5, i % 3 ? 1.25 : .7, .9, a, 'rock'); } plantLife(hedges, [], { bark: '#5a4632', glow: '#1c3a08', glowI: .1, leaf: c => c.set('#4a8a3a') });
};

// ---- a fairground after midnight, and every ride is running
ARENAS.carnival = K => {
  const M = MAPS.carnival; W.fallR = 54; W.pv = v3(-.9, 0, 20.5); W.drop = 11; slab(K, 0, 0, 74, 78); underside(K, 0, 0, 72, 76, 26);
  // the carousel in the middle, its horses still galloping
  rotor(K, .4, 0, 10.4, .42, .4, [0, 1, 2, 3, 4, 5].map(i => [i * 1.0472, 4.4, 1.6, i % 2 ? 2.4 : 1.2, .9, i % 2 ? 'block' : 'marble']), Object.assign({}, M, { stone: '#e8b8b0' })); K.cyl(0, .4, 0, 1.6, 5.6, 'metal'); K.put('cloth', K.boxUV(new THREE.ConeGeometry(11.4, 4, 16, 1, true).toNonIndexed()), 0, 11, 0); coneCols(0, 9, 0, 11.4, 4, true); K.cyl(0, 5.8, 0, 10.8, .4, 'marble'); K.pack(0, 6.2, 0, 'surge'); for (let i = 0; i < 8; i++) { const a = i * .7854 + .39; K.box(Math.sin(a) * 10.2, 6.2, Math.cos(a) * 10.2, .3, 3, .3, a, 'metal'); } for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; K.put('glow', new THREE.SphereGeometry(.24, 12, 8), Math.sin(a) * 10.9, 5.6, Math.cos(a) * 10.9); }
  for (let i = 0; i < 6; i++) { const a0 = i * 1.0472 + .52; mover(K, [['marble', 0, .75, 0, .6, .75, 1.7], ['marble', 0, 1.3, .8, .4, .8, .5, 0, 1], ['metal', 0, 0, 0, .1, 5, .1, 0, 1]], t => { const a = a0 + .42 * t; return [Math.sin(a) * 8, .5 + .35 * Math.sin(t * 3 + i * 2), Math.cos(a) * 8, a + Math.PI / 2]; }); }
  halves(K, S => {
    // the great wheel: ride it to the high walk
    wheel(K, S.m * 25, 7.4, S.m * -2, 6.8, 8, .36 * S.m, 0, 2.6, 3.4, 'z'); for (const s of [-1, 1]) for (const q of [-1, 1]) { S.put('metal', new THREE.CylinderGeometry(.18, .24, 9, 8).rotateX(-q * .5), 25 + s * 2.4, 3.6, -2 + q * 2); leanCols(S.m * (25 + s * 2.4), 0, S.m * (-2 + q * 3.97), S.m * (25 + s * 2.4), 7.5, S.m * (-2 - q * .13), .21); }
    S.deck(25, 9.6, 12.4, 5, 13, 'plank'); for (const z of [8, 17]) for (const x of [23, 27]) S.box(x, 0, z, .6, 9.2, .6, 0, 'plank'); S.deck(25, 4.8, 15.6, 7, 9, 'plank'); S.stairs(25, 0, 28.6, Math.PI, 4, 12); S.deck(20.4, 4.8, 13, 2.6, 4, 'plank'); S.box(19.6, 0, 13, .5, 4.4, .5, 0, 'plank'); S.vent(20.5, 4.8, 13, 17); S.pack(25, 9.6, 16); S.pack(24.6, 4.8, 18.6); S.low(25, 7.4, 3, .6, 0, 9.6, 'plank');
    // booths: striped roofs, with a walk along the top
    for (const [x, z] of [[-14, 20], [-23, 20]]) { S.plat(x, 0, z, 7, 3.2, 5, 'block'); if (x < -20) { S.put('cloth', K.boxUV(new THREE.ConeGeometry(4.6, 2, 4, 1).rotateY(.785).toNonIndexed()), x - 1.4, 7.8, z); pyramidCols(S.m * (x - 1.4), 6.8, S.m * z, 4.6, 2); } } S.deck(-18.5, 3.2, 20, 3, 3, 'plank'); S.stairs(-4.9, 0, 20, -Math.PI / 2, 3.6, 8); S.low(-14, 18, 4, .7, 0, 3.2); for (const s of [-1, 1]) for (const q of [-1, 1]) S.box(-24.4 + s * 1.9, 3.2, 20 + q * 1.9, .24, 3.7, .24, 0, 'plank'); S.pack(-24.4, 3.2, 20); S.span(-13.2, 17.4, -8.6, 10, 3.2, 2.6, 'plank', false);
    // the swinging ship
    pendulum(K, S.m * -31.6, 11.6, S.m * 6.4, 9.6, .95, 5, Math.PI / 2, S.t * Math.PI, 1.9); for (const s of [-1, 1]) for (const q of [-1, 1]) { S.put('metal', new THREE.CylinderGeometry(.16, .24, 12.4, 8).rotateX(-q * .36), -31.6 + s * 1.8, 5.8, 6.4 + q * 2.2); leanCols(S.m * (-31.6 + s * 1.8), 0, S.m * (6.4 + q * 4.38), S.m * (-31.6 + s * 1.8), 11.6, S.m * (6.4 + q * .02), .2); }
    S.crusher(13.4, 22, 3.6, 3.6, 6, 6, S.t * 3); S.put('glow', new THREE.SphereGeometry(.7, 16, 12), 13.4, 11, 22); S.jet(7, 0, 17.6, 1.6, 6, 0); S.jet(-24, 0, 12, 1.7, 6, 3); S.jet(18, 0, -13, 1.7, 6, 1.5);
    S.home(33.4, 0, { w: 20, d: 6, wall: 5 }); S.wall(-6, 25.4, 4, 1.2, .2); S.low(5, 26, 4, 1.2, -.2); S.wall(17.4, 11, 1.2, 4, .2); S.low(-15, 9, 1.2, 3.6, -.4); S.low(-31, 25, 1.2, 4); S.wall(32.4, 24, 1.2, 4.6); S.low(32, 10, 1.2, 4); S.wall(-18, 27.4, 4, 1.2); S.pack(-21.4, 0, 8.6); S.pack(33.6, 0, 3); S.pack(0, 6.2, 5); S.fire(-9, 0, 28.6); S.fire(10, 0, 28.6); S.stairs(17.4, 0, 3.6, -Math.PI / 2, 2.6, 15, .5);
    for (let i = 0; i < 9; i++) { const q = -32 + i * 8; if (i % 4 !== 1) S.box(36.6, 0, q, .8, i % 3 ? 1.25 : .7, 6); if (Math.abs(q) > 12) S.box(q, 0, 38.4, 6, 1.2, .8); } for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { const x = s * (12 + i * 2), y = 7 - Math.sin(i / 11 * Math.PI) * 1.4; S.put('glow', new THREE.SphereGeometry(.13, 8, 6), x, y, 28.2 - i * .4); }
  });
};

// ---- a shrine at the edge of night: stones that circle it, beams that guard it, and a pull toward the heart of it
ARENAS.eventide = K => {
  W.fallR = 40; W.pv = v3(.9, 0, 24.5); W.drop = 9; const E = side(K, 1); E.isle(0, 0, 13, 20); for (let i = 0; i < 6; i++) K.cyl(0, i * .4, 0, 7 - i * .72, .4, i % 2 ? 'stone' : 'marble', { seg: 48 }); K.pack(0, 2.4, 0, 'surge'); well(0, 2, 0, 12, 4.4); K.put('gem', new THREE.OctahedronGeometry(1.5, 0).scale(1, 1.7, 1).toNonIndexed(), 0, 13.6, 0);
  sweeper(K, 0, 0, 0, 7.4, 12.6, 3, .5, { col: '#c88aff' }); spinning([['metal', new THREE.TorusGeometry(3.4, .14, 10, 64)], ['metal', new THREE.TorusGeometry(4.2, .12, 10, 64).rotateX(1.2)]], 0, 13.6, 0, g => { g.rotation.set(W.clk * .4, W.clk * .7, 0); });
  // the high ring, and the stones that circle under it
  ringDeck(K, 8, 9.6, 12.6); for (let i = 0; i < 4; i++) { const a = i * 1.5708 + .785; K.box(Math.sin(a) * 11, 8, Math.cos(a) * 11, 2.6, 1.1, .6, a, 'block'); K.column(Math.sin(a) * 11.4, 0, Math.cos(a) * 11.4, 7.1, false); }
  for (let i = 0; i < 4; i++) mover(K, [['marble', 0, -.5, 0, 4.2, .5, 3.6], ['glow', 0, -.62, 0, 2.6, .14, 2, 0, 1]], t => { const a = i * 1.5708 - t * .26; return [Math.sin(a) * 17.6, 4.2 + 3.4 * Math.sin(a * 2), Math.cos(a) * 17.6, a]; });
  halves(K, S => {
    S.isle(0, 28.6, 10.8, 18); S.home(32.4, 0, { w: 13, d: 5, wall: 5, colH: 3.4 }); S.span(0, 12.4, 0, 18.4, 0, 4.4); S.wall(-5, 22.4, 3.4, 1.1, .3); S.low(5, 22, 3.4, 1.1, -.3); S.pack(8.4, 0, 27.4);
    // a side court up a level, tied to both the shrine and home
    S.cyl(27, -3, 4, 7.8, 7, 'block'); S.cyl(27, 3.7, 4, 8, .22, 'marble', { ghost: 1 }); rootRock(K, S.m * 27, 0, S.m * 4, 7.8, 16); S.ramp(8.6, 24, 21.4, 9.8, 0, 4, 3.8); S.ramp(11.8, 3.2, 20.4, 4, 0, 4, 3.6); S.low(29, 7.4, 3.4, 1.1, -.5, 4); S.wall(30, 1.4, 1.1, 3.6, .3, 4, 2.3); S.low(23.6, 6.6, 1.1, 3, -.4, 4); S.pack(28, 4, 4.4); S.fire(32.8, 4, 6.4); S.col(26, 4, 9.6, 4.6); S.vent(23.5, 4, .2, 15.2);
    S.isle(-20.6, 17.4, 5.6, 14); S.span(-15.4, 18.6, -9.4, 23.4, 0, 3.8); S.span(-16.2, 13.8, -9.6, 8.4, 0, 3.8); S.low(-20.4, 14.6, 3.4, 1.1, .3); S.pack(-22.6, 0, 18.6);
    S.deck(17.2, 8, 0, 9.4, 3, 'marble'); S.pack(-11, 8, 2); S.low(6.6, 9.6, 2.4, 1, .6); S.wall(-9.4, 5.6, 1, 2.6, .5, 0, 2.4);
    for (let i = 0; i < 7; i++) { const a = -1.3 + i * .43, r = 46 + (i % 3) * 7; crystals(K, S.m * Math.sin(a) * r, -10 + i * 2, S.m * Math.cos(a) * r, 2.4, 4, false); }
  });
};
