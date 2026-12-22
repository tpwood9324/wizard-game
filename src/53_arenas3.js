// ============================================================ ARENAS, PART THREE: large grounds for full teams
Object.assign(MAPS, {
  citadel: { name: 'Sandspire Citadel', made: 'tdm', big: true, ext: 58, sky: { top: '#2a78c8', mid: '#9cc8e0', low: '#f6dcae', sun: '#ffe6b8', sunI: 5, dir: [.5, .6, -.45], amb: .9, fog: '#dcc7a0', cloud: '#fff4e0', cloudD: '#c9a987', stars: 0 }, stone: '#dcc7a0', block: '#d3b688', rock: '#b08f66', marble: '#f0e2c6', snow: 0, moss: '#c2a264', exp: .8, weather: 'motes', island: false },
  isles: { name: 'Stormreach Isles', made: 'ctf', big: true, ext: 62, sky: { top: '#1c3a6e', mid: '#5f8fb8', low: '#f2c9a0', sun: '#ffdcb0', sunI: 4.4, dir: [-.6, .5, -.35], amb: .9, fog: '#9db3c4', cloud: '#ffe2c8', cloudD: '#6d86a6', stars: 0 }, stone: '#b9bfb6', block: '#a9afa8', rock: '#77807a', marble: '#e6e9e2', snow: 0, moss: '#5d9a3a', exp: 1, weather: 'motes', island: false },
  wilds: { name: 'Elderwood Ruins', made: 'kc', big: true, ext: 56, sky: { top: '#3a7a9c', mid: '#a5cfae', low: '#f0e6a8', sun: '#fff0b0', sunI: 4.4, dir: [.42, .66, .5], amb: .95, fog: '#b4c79a', cloud: '#fbffe8', cloudD: '#8fae98', stars: 0 }, stone: '#b7b79c', block: '#a8a78e', rock: '#7c7f68', marble: '#dedfca', snow: 0, moss: '#4f8a2a', exp: .92, weather: 'motes', island: false }
});

// ---- Team Deathmatch: a desert city around a stepped temple, with ramparts down both sides and rooftops between
ARENAS.citadel = K => {
  const { box, cyl, column, stairs, pack, brazier, banner, rubble, trim, mirror } = K; W.fallR = 74; W.pv = v3(0, 0, 38);
  slab(K, 0, 0, 100, 104); underside(K, 0, 0, 98, 102, 32);
  for (const [r, y] of [[11.5, 0], [10.4, .4], [9.3, .8]]) cyl(0, y, 0, r, .4, 'marble'); cyl(0, 1.2, 0, 2.2, .4, 'marble'); pack(0, 1.6, 0, 'surge');
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; column(Math.cos(a) * 6.6, 1.2, Math.sin(a) * 6.6, 6, false); } box(0, 7.7, 0, 12, .7, 12, 0, 'marble'); box(0, 8.4, 0, 8.5, .7, 8.5, 0, 'block'); box(0, 9.1, 0, 5, .7, 5, 0, 'marble');
  const obelisk = (x, z, h) => { box(x, 0, z, 2.4, .6, 2.4, 0, 'marble'); box(x, .6, z, 1.5, h, 1.5, 0, 'block'); K.put('metal', new THREE.ConeGeometry(1.1, 1.5, 4, 1).rotateY(Math.PI / 4), x, h + 1.35, z); };
  mirror(m => {
    const fwd = m > 0 ? Math.PI : 0, team = m > 0 ? 0 : 1, out = m > 0 ? Math.PI / 2 : -Math.PI / 2;
    // rampart: a long high walk with stairs at both ends and a bridge to the temple
    box(m * 40, 0, 0, 9, 4, 42, 0, 'block'); trim(m * 40, 4, 0, 9, 42); stairs(m * 40, 0, 28, Math.PI, 5, 10); stairs(m * 40, 0, -28, 0, 5, 10); pack(m * 41.5, 4, 0);
    for (const z of [-17, -10.5, 10.5, 17]) box(m * 36, 4, z, .7, 1.15, 4.2, 0, 'marble'); box(m * 40.5, 4, m * 8, 3.4, 2.3, 1.2, 0, 'block'); box(m * 40.5, 4, -m * 8, 3.4, 1.2, 1.2, 0, 'marble'); column(m * 43.3, 4, 19, 4, false); column(m * 43.3, 4, -19, 4, m > 0);
    stairs(m * 8.2, 1.2, 0, out, 3.6, 7); box(m * 24.3, 3.6, 0, 22.6, .4, 3.6, 0, 'marble'); column(m * 18, 0, 0, 3.1, false); column(m * 29, 0, 0, 3.1, false); box(m * 22, 4, 1.6, 4, 1, .35, 0, 'marble'); box(m * 28, 4, -1.6, 4, 1, .35, 0, 'marble');
    // a flat-roofed house with outside stairs
    box(m * 21, 0, m * 21, 11, 3.6, 9, 0, 'block'); trim(m * 21, 3.6, m * 21, 11, 9); stairs(m * 29.8, 0, m * 21, -out, 3.6, 9, .37); pack(m * 19, 3.6, m * 22.5); box(m * 16.2, 3.6, m * 19, .6, 1.1, 4, 0, 'marble'); box(m * 21, 3.6, m * 17, 5, 1.1, .6, 0, 'marble');
    // a lower one across the street, and a plank to hop between roofs
    box(-m * 20, 0, m * 19.5, 9, 2.8, 8, 0, 'block'); trim(-m * 20, 2.8, m * 19.5, 9, 8); stairs(-m * 20, 0, m * 28.4, fwd, 3.6, 7); box(-m * 20, 2.8, m * 16.1, 6, 1.1, .6, 0, 'marble'); box(-m * 23.6, 2.8, m * 20.5, .6, 1.1, 3.6, 0, 'marble');
    // streets: walls, stalls and stacked stone
    box(m * 8.5, 0, m * 17.5, 1.2, 3, 6.5, 0, 'block'); box(-m * 9, 0, m * 21, 1.2, 3, 5.5, .12, 'block'); box(m * 2.5, 0, m * 21.5, 4.6, 1.3, 1.4, .2, 'marble'); box(-m * 4, 0, m * 16.5, 3, 1.3, 1.4, -.3, 'marble'); box(m * 14, 0, m * 11, 5, 2.7, 1.2, -.4, 'block'); box(-m * 15, 0, m * 9.5, 3.4, 1.3, 1.6, .5, 'marble'); box(-m * 28.5, 0, m * 11, 1.2, 2.8, 6, 0, 'block'); box(m * 32, 0, m * 12, 2.4, 1.3, 3.4, .2, 'marble'); box(-m * 31.5, 0, m * 24, 5, 1.3, 1.5, .3, 'marble');
    obelisk(-m * 12.5, m * 27.5, 6.5); obelisk(m * 30, m * 6.5, 5); column(m * 12, 0, m * 27, 5.5, false); column(-m * 29, 0, m * 18, 3.2, true); rubble(m * 27, 0, m * 14, 14, 5); rubble(-m * 7, 0, m * 26, 12, 5); brazier(m * 13.5, 0, m * 5); brazier(-m * 13.5, 0, m * 5);
    pack(-m * 26, 0, m * 14.5); pack(m * 5, 0, m * 27); pack(m * 34, 0, m * 33.5);
    // the city wall and its three gates
    for (const [x, w] of [[-39.5, 17], [-16, 14], [16, 14], [39.5, 17]]) { box(x, 0, m * 31.2, w, 4.6, 1.5, 0, 'block'); trim(x, 4.6, m * 31.2, w, 1.5); } for (const s of [-1, 1]) { column(s * 8.2, 0, m * 31.2, 6.5, false); banner(s * 16, 4.4, m * 30.3, fwd, team, 3.4); brazier(s * 6, 0, m * 34, 1.1); }
    box(0, 6.9, m * 31.2, 18.6, .9, 1.8, 0, 'marble');
    // the team's own court
    cyl(0, 0, m * 42, 3.4, .4, 'marble'); cyl(0, .4, m * 42, 2.4, .4, 'marble'); W.bases[team] = v3(0, .8, m * 42); for (const s of [-1, 1]) { box(s * 11, 0, m * 38, 5, 1.3, 1.4, 0, 'marble'); box(s * 27, 0, m * 41, 7, 2.6, 6, 0, 'block'); trim(s * 27, 2.6, m * 41, 7, 6); column(s * 18, 0, m * 47, 6, false); for (const x of [6, 10, 14]) W.spawns[team].push(v3(s * x, 0, m * 46.5)); }
    box(0, 0, m * 50.8, 98, 5.2, 1.4, 0, 'block'); trim(0, 5.2, m * 50.8, 98, 1.4); banner(-5, 5, m * 50, fwd, team, 4.4); banner(5, 5, m * 50, fwd, team, 4.4);
    for (let i = 0; i < 12; i++) { const z = -44 + i * 8; if (i % 4 !== 2) box(m * 49.3, 0, z, .9, i % 3 ? 1.3 : .7, 6.4, 0, 'block'); }
  });
};

// ---- Capture the Flag: seven islands strung together by bridges, with open sky under every one
ARENAS.isles = K => {
  const { box, cyl, column, stairs, pack, brazier, banner, rubble, trim, mirror } = K; W.fallR = 72; W.pv = v3(0, 0, 38);
  const isle = (x, z, r, h = 18) => { cyl(x, -3, z, r, 3, 'stone', { seg: 72 }); W.cols[W.cols.length - 1].floor = true; underside(K, x, z, r * 1.5, r * 1.5, h); };
  // a level bridge with broken rails, running along z (or along x when turned)
  const bridge = (x, z, L, along, w = 4.4) => { const [a, b] = along === 'x' ? [L, w] : [w, L]; box(x, -.6, z, a, .6, b, 0, 'marble'); for (const s of [-1, 1]) for (const q of [-.3, .3]) { const o = s * (w / 2 - .2); along === 'x' ? box(x + q * L, 0, z + o, L * .26, .95, .35, 0, 'marble') : box(x + o, 0, z + q * L, .35, .95, L * .26, 0, 'marble'); } };
  isle(0, 0, 14); for (const [r, y] of [[5, 0], [4, .4]]) cyl(0, y, 0, r, .4, 'marble'); pack(0, .8, 0, 'surge'); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .52; column(Math.sin(a) * 9, 0, Math.cos(a) * 9, i % 3 === 1 ? 3 : 6, i % 3 === 1); }
  mirror(m => {
    const fwd = m > 0 ? Math.PI : 0, back = m > 0 ? 0 : Math.PI, team = m > 0 ? 0 : 1, out = m > 0 ? Math.PI / 2 : -Math.PI / 2;
    box(m * 6.5, 0, m * 10.5, 4.5, 2.6, 1.2, .5, 'block'); box(-m * 6.5, 0, m * 10, 3.2, 1.3, 1.3, -.4, 'marble'); box(m * 10.8, 0, m * 3.5, 1.2, 1.3, 3.4, 0, 'marble');
    // side islands, one high and one low on each flank
    isle(m * 32, m * 14, 10.5); isle(-m * 32, m * 14, 10.5); bridge(m * 32, 0, 9, 'z'); 
    box(m * 34, 0, m * 14, 9, 3.2, 9, 0, 'block'); trim(m * 34, 3.2, m * 14, 9, 9); stairs(m * 23.9, 0, m * 14, out, 3.8, 8); pack(m * 35.5, 3.2, m * 14); for (const s of [-1, 1]) column(m * 37.4, 3.2, m * 14 + s * 3.4, 3.4, s < 0); box(m * 30.2, 3.2, m * 14 - 3, .6, 1.1, 2.4, 0, 'marble'); box(m * 30.2, 3.2, m * 14 + 3, .6, 1.1, 2.4, 0, 'marble');
    box(-m * 34, 0, m * 15, 1.2, 2.8, 6, .2, 'block'); box(-m * 29, 0, m * 18.5, 4, 1.3, 1.4, .3, 'marble'); box(-m * 28.5, 0, m * 10, 3, 1.3, 1.4, -.5, 'marble'); column(-m * 37.5, 0, m * 11, 5, false); pack(-m * 36.5, 0, m * 18); rubble(-m * 30, 0, m * 14, 12, 6); brazier(-m * 38, 0, m * 16);
    // bridges: middle to flanks (they meet the isles on the slant), home to flanks, home to the middle
    box(m * 19, -.6, m * 7.4, 15.5, .6, 4.2, -.44, 'marble'); box(-m * 19, -.6, m * 7.4, 15.5, .6, 4.2, .44, 'marble'); box(m * 18.4, 0, m * 9.3, 4, .95, .35, -.44, 'marble'); box(-m * 19.6, 0, m * 5.5, 4, .95, .35, .44, 'marble');
    bridge(0, m * 24.4, 22.4, 'z', 5); bridge(m * 24, m * 31, 17, 'z'); bridge(-m * 24, m * 31, 17, 'z'); isle(m * 25.5, m * 23.5, 3.6, 8); isle(-m * 25.5, m * 23.5, 3.6, 8); box(0, 0, m * 24.4, 1.8, 1.3, 1.4, 0, 'marble');
    // home: a walled island
    slab(K, 0, m * 46.5, 58, 23); underside(K, 0, m * 46.5, 57, 23, 26);
    for (const s of [-1, 1]) {
      box(s * 9, 0, m * 38.5, 9, 3.6, 1.6, 0, 'block'); trim(s * 9, 3.6, m * 38.5, 9, 1.6); box(s * 16.5, 0, m * 41, 1.2, 2.7, 5, 0, 'block'); box(s * 19, 0, m * 49, 8, 3.2, 8, 0, 'block'); trim(s * 19, 3.2, m * 49, 8, 8); stairs(s * 19, 0, m * 39.7, back, 3.4, 8, .66); box(s * 16, 3.2, m * 47, .6, 1.1, 3.4, 0, 'marble');
      column(s * 26.5, 0, m * 38.5, 6, false); box(s * 27.5, 0, m * 46, .8, 1.3, 9, 0, 'block'); brazier(s * 3.4, 0, m * 38.3, 1.1); banner(s * 9, 3.4, m * 37.5, fwd, team, 2.9); box(s * 7, 0, m * 44, 3.2, 1.3, 1.3, s * .3, 'marble'); for (const x of [4.5, 8, 11.5]) W.spawns[team].push(v3(s * x, 0, m * 54.5));
    }
    pack(m * 19, 3.2, m * 50); pack(-m * 12, 0, m * 47.5); box(0, 0, m * 57.2, 56, 5, 1.2, 0, 'block'); trim(0, 5, m * 57.2, 56, 1.2); banner(0, 4.8, m * 56.5, fwd, team, 4.2);
    cyl(0, 0, m * 48.5, 3.2, .4, 'marble'); cyl(0, .4, m * 48.5, 2.3, .4, 'marble'); W.bases[team] = v3(0, .8, m * 48.5); fallSheet(m * 12, -.4, m * 34.9, 5, 26, 0); fallSheet(-m * 22, -.4, m * 34.9, 3, 24, 0);
  });
};

// ---- Kill Confirmed: a ruined town the forest has taken back
ARENAS.wilds = K => {
  const { box, cyl, column, stairs, pack, brazier, banner, rubble, trim, mirror } = K; W.fallR = 70; W.pv = v3(0, 0, 32); slab(K, 0, 0, 94, 94); underside(K, 0, 0, 92, 92, 30);
  const hedges = [], trees = []; const hedge = (x, z, w, d, h) => { box(x, 0, z, w, h, d, 0, 'hedge'); hedges.push([x, z, w, d, h]); }; const tree = (x, z, s, y = 0) => { trees.push([x, y, z, s]); W.cols.push(cylCol(x, y, z, .42 * s, 3.2 * s)); };
  // the green mound and its ring of standing stones
  for (let i = 0; i < 6; i++) cyl(0, i * .4, 0, 13 - i * 1.15, .4, i % 2 ? 'stone' : 'rock', { seg: 48 }); cyl(0, 2.4, 0, 1.8, .4, 'marble'); pack(0, 2.8, 0, 'surge'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .39, r = 5.6; box(Math.sin(a) * r, 2.4, Math.cos(a) * r, 1.5, i % 2 ? 3 : 1.25, .8, a, 'rock'); }
  mirror(m => {
    const fwd = m > 0 ? Math.PI : 0, team = m > 0 ? 0 : 1, out = m > 0 ? Math.PI / 2 : -Math.PI / 2;
    for (const s of [-1, 1]) { // a two-floor ruin in each corner: doorways below, a broken floor above
      const x = s * 27, z = m * 23, W2 = 7.5; for (const a of [-1, 1]) { box(x + a * 4.9, 0, z - 5.6, 4.6, 3.2, .8, 0, 'block'); box(x + a * 4.9, 0, z + 5.6, 4.6, 3.2, .8, 0, 'block'); box(x - 6.8, 0, z + a * 4, .8, 3.2, 4, 0, 'block'); box(x + 6.8, 0, z + a * 4, .8, 3.2, 4, 0, 'block'); }
      box(x + s * 1.6, 3.2, z, 11.2, .4, 12, 0, 'marble'); stairs(x - s * 2.4, 0, z + 12.5 * (s * m > 0 ? 1 : -1), s * m > 0 ? Math.PI : 0, 3, 9, .72); box(x + s * 6.6, 3.6, z, .7, 1.2, 6, 0, 'block'); box(x + s * 2.5, 3.6, z + 5.4 * -m, 5, 2.2, .7, 0, 'block'); pack(x + s * 3.4, 3.6, z); if (s === m) pack(x, 0, z); column(x + s * 6, 3.6, z + 5 * m, 3, s < 0);
    }
    // fallen aqueduct down each side
    box(m * 38, 0, 0, 5, 3.6, 17, 0, 'block'); trim(m * 38, 3.6, 0, 5, 17); stairs(m * 38, 0, 15, Math.PI, 3.8, 9); stairs(m * 38, 0, -15, 0, 3.8, 9); pack(m * 39, 3.6, 0); box(m * 36, 3.6, m * 4, .5, 1.1, 4.5, 0, 'marble'); box(m * 22.6, 3.2, 0, 26, .4, 3, 0, 'wood'); column(m * 21, 0, 0, 2.7, false); column(m * 29.5, 0, 0, 2.7, false); stairs(m * 7.2, 2.4, 0, out, 3, 3, .8);
    // thickets, logs and walls between
    hedge(m * 9, m * 19, 8, 1.5, 2.6); hedge(-m * 11, m * 17.5, 1.5, 7, 2.6); hedge(m * 17, m * 9.5, 1.5, 5, 1.3); hedge(-m * 19, m * 9, 6, 1.5, 2.6); hedge(-m * 2, m * 26.5, 7, 1.5, 1.3); hedge(m * 15, m * 30, 1.5, 6, 2.6); hedge(-m * 14.5, m * 31, 1.5, 5, 2.6); hedge(m * 40, m * 28, 1.5, 8, 2.6); hedge(-m * 40, m * 29, 1.5, 7, 1.3);
    box(m * 3, 0, m * 16, 3.4, 1.3, 1.4, .3, 'marble'); box(-m * 6, 0, m * 22, 1.2, 2.7, 4.5, .2, 'block'); box(m * 13, 0, m * 24.5, 3, 1.3, 1.4, -.5, 'marble'); box(-m * 30, 0, m * 9, 4, 1.3, 1.4, .2, 'marble'); box(m * 31, 0, m * 11.5, 1.3, 2.6, 4, -.2, 'block'); K.put('wood', new THREE.CylinderGeometry(.6, .7, 8, 12).rotateZ(Math.PI / 2), -m * 7, .55, m * 34, .35); W.cols.push(boxCol(-m * 7, 0, m * 34, 8, 1.15, 1.2, .35)); rubble(m * 20, 0, m * 15, 12, 5); rubble(-m * 20, 0, m * 34, 12, 5);
    for (const [x, z, s] of [[12, 36, 1.5], [-20, 38, 1.7], [22, 40, 1.3], [-34, 38, 1.4], [36, 38, 1.6], [-9, 12.5, 1.1], [18, 18, 1.2], [-17, 24, 1.4], [43, 18, 1.5], [-43, 18, 1.3], [44, -9, 1.4], [6, 31, 1.2], [-44, 4, 1.5]]) tree(m * x, m * z, s);
    pack(-m * 4, 0, m * 30); pack(m * 22, 0, m * 6); brazier(-4.5, 0, m * 36.5, 1.1); brazier(4.5, 0, m * 36.5, 1.1);
    for (let i = 0; i < 6; i++) W.spawns[team].push(v3(-7.5 + i * 3, 0, m * 43.5)); cyl(0, 0, m * 39, 3, .4, 'marble'); W.bases[team] = v3(0, .4, m * 39); box(0, 0, m * 46.3, 26, 4.4, 1, 0, 'block'); trim(0, 4.4, m * 46.3, 26, 1); banner(-6, 4.2, m * 45.7, fwd, team, 3.6); banner(6, 4.2, m * 45.7, fwd, team, 3.6);
    for (let i = 0; i < 15; i++) { const q = -43 + i * 6.15; if (i % 4 !== 1) box(m * 46.4, 0, q, .8, i % 3 ? 1.25 : .7, 5.4, 0, 'block'); if (Math.abs(q) > 15 && i % 5 !== 2) box(q, 0, m * 46.4, 5.4, i % 2 ? 1.25 : .7, .8, 0, 'block'); }
  });
  plantLife(hedges, trees, { bark: '#5a4632', glow: '#1c3a08', glowI: .12, leaf: (c, r) => c.setHSL(.22 + r() * .1, .5, .2 + r() * .2) });
};
