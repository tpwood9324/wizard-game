// ============================================================ ARENAS, PART EIGHT: built for Last Ward. One team's fortress, with every way in chosen
// An arena for Last Ward sets W.ward (where the crystal stands) and W.lanes (where the rifts open, in the order they do), and may have a
// gate that only opens for a boss. It is not offered in any other mode, and Last Ward is only played on these. See mapsFor in 80_game.js
Object.assign(MAPS, {
  bastion: { name: 'The Last Bastion', made: 'last', big: true, wild: true, ground: 'turf', ext: 58, sky: { top: '#1c2c5e', mid: '#80669e', low: '#ffbe90', sun: '#ffd4a6', sunI: 5, dir: [-.5, .7, .36], amb: 1.1, fog: '#8c7c98', cloud: '#ffd2bc', cloudD: '#55486e', stars: 0 }, stone: '#b4b88c', block: '#b0a698', rock: '#8a8486', marble: '#e2d8c8', metal: '#c0924c', bark: '#a08c78', snow: 0, moss: '#5c7a34', glow: '#ffb45a', exp: 1.08, weather: 'motes', island: false }
});

const FORT = { y: 3.2, r: 27.4, in: 22.6, out: 26, wall: 3.6 };   // how high the hill is, how wide, and the wall round its edge: inside, outside, height

// a stretch of the fortress wall, wide enough to fight on. Angles in degrees from +z toward +x. low: broken down by this much at each end
function fortWall(K, a0, a1, o = {}) {
  const F = FORT, r = (F.in + F.out) / 2, n = Math.max(1, Math.round((a1 - a0) / 6.5)), step = (a1 - a0) / n, w = step * DEG * F.out + .12;
  for (let i = 0; i < n; i++) {
    const a = (a0 + (i + .5) * step) * DEG, s = Math.sin(a), c = Math.cos(a), h = F.wall + (i % 2 ? .015 : 0);
    K.box(s * r, F.y - .3, c * r, w, h + .3, F.out - F.in, a, 'block');
    K.box(s * (F.in - .06), F.y + h - .34, c * (F.in - .06), w, .24, .3, a, 'marble', { ghost: 1 });
    K.box(s * (F.out + .06), F.y + h - .34, c * (F.out + .06), w, .24, .3, a, 'marble', { ghost: 1 });
    K.box(s * (F.out + .02), F.y - .3, c * (F.out + .02), w * .3, h * .8, .7, a, 'block', { ghost: 1 });   // a buttress
    // teeth along the outer edge: stand behind one, shoot between two
    for (const q of [-.25, .25]) { const b = a + q * step * DEG; K.box(Math.sin(b) * (F.out - .32), F.y + h, Math.cos(b) * (F.out - .32), w * .3, (o.broken && (i + q > n - 1.2 || i + q < .2)) ? .5 : 1.25, .55, b, 'block'); }
  }
}
// steps from the courtyard up to the top of the wall
function fortSteps(K, deg, w = 3.4) {
  const F = FORT, n = 9, run = .62, r = F.in - n * run + .1, a = deg * DEG;
  K.stairs(Math.sin(a) * r, F.y, Math.cos(a) * r, a, w, n, run);
}
function fortTower(K, deg, r, R, h, o = {}) {
  const a = deg * DEG, x = Math.sin(a) * r, z = Math.cos(a) * r, y = o.y ?? FORT.y;
  K.cyl(x, y - .3, z, R, h + .3, 'block', { seg: 28 });
  K.cyl(x, y + h, z, R + .3, .35, 'marble', { ghost: 1, seg: 28 });
  if (o.broken) { for (let i = 0; i < 5; i++) { const b = i * 1.3 + deg; K.box(x + Math.sin(b) * R * .7, y + h, z + Math.cos(b) * R * .7, 1.3, .5 + (i % 3) * .7, .8, b, 'block', { ghost: 1 }); } return; }
  for (let i = 0; i < 8; i++) { const b = i / 8 * 6.2832; K.box(x + Math.sin(b) * (R - .1), y + h + .3, z + Math.cos(b) * (R - .1), 1.05, 1.1, .5, b, 'block', { ghost: 1 }); }
  K.put('bark', new THREE.ConeGeometry(R * .95, R * 1.5, 24), x, y + h + .35 + R * .75, z);
  W.cols.push(cylCol(x, y + h, z, R * .8, R));
}
// a lane: where its rift stands, in an old stone doorway that faces the crystal. big: a creature of any size fits all the way in
function lane(K, name, deg, r, y, o = {}) {
  const a = deg * DEG, x = Math.sin(a) * r, z = Math.cos(a) * r, k = o.boss ? 1.75 : 1, half = 2.35 * k, px = Math.cos(a), pz = -Math.sin(a);
  for (const s of [-1, 1]) {
    K.box(x + px * s * half, y, z + pz * s * half, 1 * k, 5.2 * k, 1.1 * k, a, 'block');
    K.box(x + px * s * half, y, z + pz * s * half, 1.5 * k, .6 * k, 1.6 * k, a, 'marble');
    K.put('glow', new THREE.BoxGeometry(.12, 2.4 * k, .12), x + px * s * half - Math.sin(a) * .58 * k, y + 2.6 * k, z + pz * s * half - Math.cos(a) * .58 * k, a);
  }
  K.box(x, y + 5.2 * k, z, half * 2 + 2 * k, .9 * k, 1.4 * k, a, 'marble');
  K.put('gem', new THREE.OctahedronGeometry(.5 * k).scale(.8, 1.3, .8), x, y + 6.8 * k, z, a);
  W.lanes.push({ name, p: v3(x, y, z), k, big: !!o.big || !!o.boss, boss: !!o.boss });
}

// ---- the sealed gate. It is part of the arena's floor plan for finding the way (W.shut says when it is not), and is worked by stepBossGate
function bossGate(K, z, y, w, h) {
  const parts = [], n = 9;
  for (const s of [-1, 1]) {
    for (let i = 0; i < n; i++) parts.push(['bark', K.boxUV(new THREE.BoxGeometry(w / 2 / n - .03, h, .42).translate(s * (i + .5) * w / 2 / n, h / 2, 0))]);
    for (const q of [.16, .5, .84]) parts.push(['metal', new THREE.BoxGeometry(w / 2 - .1, .4, .6).translate(s * w / 4, h * q, 0)]);
    for (const q of [.16, .5, .84]) for (let i = 0; i < 5; i++) parts.push(['metal', new THREE.SphereGeometry(.13, 8, 6).translate(s * (i + .5) * w / 10, h * q, .32)]);
    parts.push(['metal', new THREE.TorusGeometry(.42, .08, 8, 20).translate(s * .75, h * .42, .4)]);
  }
  parts.push(['glow', new THREE.TorusGeometry(1.15, .09, 8, 40).translate(0, h * .62, .34)], ['glow', new THREE.OctahedronGeometry(.5).scale(.7, 1.3, .3).translate(0, h * .62, .34)]);
  const g = partGroup(parts), col = boxCol(0, -90, z, w, h, .7);
  g.position.set(0, y, z);
  W.cols.push(col);
  W.gate = { g, col, x: 0, y, z, w, h, k: 0, open: false, nodes: null };
}
// every machine: open while a boss wave is being fought, shut the rest of the time
function stepBossGate(dt) {
  const G0 = W.gate;
  if (!G0) return;
  if (!G0.nodes) G0.nodes = new Set(W.nodes.filter(n => Math.abs(n.x - G0.x) < G0.w / 2 + .6 && Math.abs(n.z - G0.z) < 1.3 && Math.abs(n.y - G0.y) < 2).map(n => n.i));
  const open = isMode('last') && MS.ph === 'fight' && isBossWave(MS.rd);
  if (open && !G0.open) {
    const p = v3(G0.x, G0.y, G0.z);
    sfx('boom', null, 1.4, .6);
    shakeAt(p, 1, 90);
    for (let i = 0; i < 5; i++) debris(v3(p.x + (i - 2) * 1.6, p.y + .4, p.z), 8, 9, .28, '#6b5236');
    burst(v3(p.x, p.y + 1, p.z), 40, { spd: [2, 7], up: 3, life: [1, 2.2], s0: .8, s1: 2.6, tile: 2, c: [.4, .34, .28], a: .5, add: 0, drag: 2 });
    shock(p, 11, '#ffb45a', .7);
  }
  G0.open = open;
  G0.k = damp(G0.k, open ? 1 : 0, open ? 7 : 2.5, dt);
  G0.g.position.y = G0.y - G0.k * (G0.h + .4);
  G0.g.position.x = G0.x + (open && G0.k < .95 ? rnd(-.05, .05) : 0);
  G0.g.visible = G0.k < .985;
  const y0 = open ? -90 : G0.y;
  if (G0.col.y0 !== y0) { G0.col.y0 = y0; G0.col.y1 = y0 + G0.h; }
  W.shut = open ? null : G0.nodes;
}

// ---- a walled hilltop. The crystal is in the courtyard, the defenders' room behind it, and the ways in go round from the great stair:
// the stair (east), the breach (west), the bridge (north-east), the forest path (north-west), and the sealed gate due north
ARENAS.bastion = K => {
  const F = FORT, Y = F.y, S = wildSide(K, 1), R = wildEdge(53, 56, 2.5, 1.2), H = a => 21 + 4 * Math.sin(a * 3 + 1) + 2 * Math.sin(a * 7), clumps = [], pines = [], P2 = (deg, r) => [Math.sin(deg * DEG) * r, Math.cos(deg * DEG) * r];
  W.fallR = 58; W.pv = v3(-9.4, Y, 1.4); W.drop = 10;
  wildGround(K, 62);
  cliffWall(K, R, H, { lean: .22, step: 1.4, hills: 6 });
  // the hill, and the paving of the courtyard
  rockPrism(K, roundOutline(0, 0, F.r), 0, Y);
  W.cols.push(cylCol(0, 0, 0, F.r, Y));
  K.put('block', K.boxUV(new THREE.CircleGeometry(17.4, 72).rotateX(-Math.PI / 2).toNonIndexed()), 0, Y + .03, 0);
  K.put('marble', K.boxUV(new THREE.RingGeometry(17.2, 17.9, 72).rotateX(-Math.PI / 2).toNonIndexed()), 0, Y + .04, 0);
  for (const r of [5.1, 11.6]) K.put('glow', new THREE.TorusGeometry(r, .05, 6, 96).rotateX(Math.PI / 2), 0, Y + .05, 0);
  // where the crystal stands
  K.cyl(0, Y, 0, 4.2, .35, 'marble'); K.cyl(0, Y + .35, 0, 3.2, .35, 'marble');
  W.ward = v3(0, Y + .7, 0);

  // the defenders' room, with its back to the wall
  havenRoom(S, 18, Y, 15, 6.6);
  K.box(0, Y - .3, 17.9, 14, .36, 6, 0, 'block', { ghost: 1 });
  W.bases[0] = v3(0, Y, 9.4);
  for (const s of [-1, 1]) K.brazier(s * 4.6, Y, 13.2, 1);

  // the walls, and what stands at each way in
  fortWall(K, -78, 77); fortWall(K, 103, 137); fortWall(K, 152, 168); fortWall(K, 192, 208); fortWall(K, 223, 258, { broken: true });
  for (const d of [77, 103]) fortTower(K, d, 24.6, 2.3, 6.4);
  for (const d of [137, 152.2]) fortTower(K, d, 26.5, 1.4, 5.6);   // on the outer edge, so the wall can be walked past them
  fortTower(K, 208, 26.5, 1.4, 5.6); fortTower(K, 223.4, 26.5, 1.4, 5, { broken: true });
  for (const d of [168.4, 191.6]) fortTower(K, d, 25, 2.7, 10.4);
  fortTower(K, 259, 24.4, 1.9, 3.8, { broken: true });
  // walkways over the two small gates, so the wall can be walked from one side of them to the other
  for (const d of [144.6, 215.6]) { const [x, z] = P2(d, 24.3), a = d * DEG; K.box(x, Y + F.wall - .4, z, 7, .4, 2.8, a, 'marble'); K.box(Math.sin(a) * 25.5, Y + F.wall, Math.cos(a) * 25.5, 3.6, 1.05, .4, a, 'block'); }
  for (const d of [-52, 52, 119, 241]) fortSteps(K, d);

  // EAST, the great stair: wide open, nowhere to hide on it
  K.stairs(35.6, 0, 0, -Math.PI / 2, 9.6, 8, 1.05); for (const s of [-1, 1]) { K.box(31.4, 0, s * 5.5, 8.6, 1.5, 1.1, 0, 'marble'); K.box(28.6, 0, s * 5.5, 2, Y + .9, 1.5, 0, 'block'); K.brazier(36.4, 0, s * 5.6, 1.2); K.column(41.4, 0, s * 6.6, 5.4, s < 0); }
  lane(K, 'Stair', 90, 47, 0, { big: true });
  // WEST, the breach: a slope of fallen wall, with rocks to fight round
  S.trail(-39.6, 4.6, -26.6, 0, 0, Y, 7); for (const [x, z, w, d, yaw] of [[-34, -3.4, 2.6, 2, .4], [-30.6, 6.4, 2.4, 2, -.3], [-41, 9.6, 3.4, 1.7, .6], [-38, -7, 3.6, 1.8, -.4]]) S.tallRock(x, z, w, d, yaw); K.rubble(-29, 1.6, 3.4, 24, 7); K.rubble(-36, .1, -4, 18, 7); K.rubble(-22, Y, -1, 16, 6); K.box(-27.6, Y - 1.6, 7, 3.2, 2.4, 1.6, .5, 'block', { ghost: 1 });
  lane(K, 'Breach', 277, 48, 0, { big: true });
  // NORTH-EAST, the bridge: narrow, level with the wall's foot, and over water
  { const [x, z] = P2(144.6, 44.6), [x0, z0] = P2(144.6, 40), [x1, z1] = P2(144.6, 26.4), [wx, wz] = P2(144.6, 33.4);
    S.mesa(x, z, 5.6, Y);
    S.span(x0, z0, x1, z1, Y, 3.6, 'plank');
    wildWater(wx, .15, wz, { r: 4.9 }); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + .2; if (Math.abs(Math.hypot(wx + Math.sin(a) * 5, wz + Math.cos(a) * 5)) < 29.6) continue; S.boulder(wx + Math.sin(a) * 5, wz + Math.cos(a) * 5, 2.1, 1.3, .8, a); }
    for (const q of [30.4, 36.2]) { const [bx, bz] = P2(144.6, q); K.box(bx, 0, bz, 2.4, Y - .5, 1, 144.6 * DEG, 'block'); } }
  lane(K, 'Bridge', 144.6, 47, Y);
  // NORTH-WEST, the forest path: it winds, and the trees hide what is on it
  { const [x0, z0] = P2(215.6, 39.6), [x1, z1] = P2(215.6, 26.6); S.trail(x0, z0, x1, z1, 0, Y, 5); }
  for (const [d, r, q, h] of [[207, 37.6, 1, 15], [224.6, 36, 1.15, 17], [205, 45, 1.2, 18], [228, 45.4, 1.3, 19], [216.4, 43, .7, 13], [235, 38.4, 1, 16]]) { const [x, z] = P2(d, r); trunk(K, x, z, q, h); for (let i = 0; i < 7; i++) { const a = i * 2.4 + d, e = i ? 2.6 + (i % 3) : 0; clumps.push([x + Math.sin(a) * e, h - 1 + (i % 3) * 1.2, z + Math.cos(a) * e, 2.7, .5]); } }
  lane(K, 'Forest', 218, 48.6, 0);
  // NORTH, the sealed gate, and the road up to it
  S.trail(0, -40.6, 0, -26.8, 0, Y, 8.4);
  bossGate(K, -24.9, Y, 7.4, 6.8);
  K.box(0, Y + 7.6, -25, 6, 1.6, 2.4, 0, 'block'); K.box(0, Y + 9.2, -25, 6.6, .4, 2.8, 0, 'marble', { ghost: 1 });
  for (const s of [-1, 1]) { K.brazier(s * 5.4, 0, -42, 1.4); K.box(s * 5.6, 0, -35, 1.4, 2.6, 5.4, s * .1, 'block'); }
  lane(K, 'Gate', 180, 47.6, 0, { boss: true });

  // the courtyard: cover facing each way in, close enough together to fall back from one to the next
  for (const [d, r, w, h] of [[78, 14.6, 3.4, 1.25], [101, 15.4, 3, 2.6], [90, 9.4, 3.2, 1.25], [257, 15, 3, 2.6], [282, 14.6, 3.4, 1.25], [270, 9.4, 3.2, 1.25], [137, 15.4, 3, 1.25], [156, 13.6, 2.8, 2.5], [204, 13.6, 2.8, 2.5], [223, 15.4, 3, 1.25], [180, 9.8, 4, 1.25], [180, 17.6, 3.4, 1.25]]) { const [x, z] = P2(d, r); K.box(x, Y, z, w, h, 1.05, d * DEG, h > 2 ? 'block' : 'marble'); }
  for (const [d, h, b] of [[60, 5, false], [300, 5, false], [120, 3, true], [240, 4.4, false], [167, 3.2, true], [193, 5, false]]) { const [x, z] = P2(d, 12.2); K.column(x, Y, z, h, b); }
  for (const s of [-1, 1]) { K.pack(s * 11.4, Y, 7.4); K.pack(s * 8, Y, -8.4); }
  for (const d of [33, -33, 128, 232]) { const [x, z] = P2(d, 24); K.pack(x, Y + F.wall, z); }
  // jump pads: from the courtyard to the top of the wall beside each gate
  for (const d of [68, -68, 160, 200]) { const [x, z] = P2(d, 20); vent(x, Y, z, 17.4); }
  for (const s of [-1, 1]) { K.banner(s * 5.4, Y + 8.6, -22, 0, 0, 5); const [x, z] = P2(90 - s * 13, 22.1); K.banner(x, Y + 5.8, z, -Math.PI / 2, 0, 4); }
  for (const d of [44, -44, 110, 250]) { const [x, z] = P2(d, 21.4); K.brazier(x, Y, z, 1); }

  // the land outside the walls
  for (const [x, z, w, d, yaw, tall] of [[37, 16, 4.4, 1.8, .4, 1], [40, -14, 3.8, 1.7, -.3, 1], [33.6, -22, 3.4, 1.6, .6, 0], [-36, 20, 4.2, 1.8, -.5, 1], [-41, -17, 3.8, 1.7, .3, 0], [10.6, -39, 3.6, 1.7, .2, 1], [-11, -38, 3.4, 1.7, -.3, 0], [24, 34, 4.4, 1.8, .8, 1], [-24, 35, 4, 1.8, -.7, 1], [4, 41, 5, 1.9, .1, 0]]) (tall ? S.tallRock : S.lowRock)(x, z, w, d, yaw);
  crystals(K, 42, 0, 9.6, .9, 5); crystals(K, -43.6, 0, -8, 1, 6); crystals(K, 8.6, 0, -47.6, .8, 5); crystals(K, -9, 0, -48.6, .9, 5);
  K.pack(40.4, 0, 10); K.pack(-43.4, 0, 14.4); K.pack(13, 0, -41);
  for (const [x, z, k] of [[43, 20, 1.5], [36, 27, 1.7], [30, 40, 1.5], [-40, 27, 1.7], [-32, 39, 1.5], [-14, 45, 1.6], [14, 46, 1.4], [45, -20, 1.6], [40, -29, 1.3], [-46, -22, 1.5], [-42, -30, 1.3]]) { pines.push([x, 0, z, k]); W.cols.push(cylCol(x, 0, z, .34 * k, 3 * k)); K.put('bark', new THREE.CylinderGeometry(.2 * k, .34 * k, 2.4 * k, 9), x, 1.1 * k, z); }
  // nobody comes from the other side here, but the rest of the game expects a second team to have a place
  for (let i = 0; i < 5; i++) W.spawns[1].push(v3((i - 2) * 1.6, 0, -44.4));
  W.bases[1] = v3(0, 0, -43);

  plantAt(pineGeo(0), [...pines, ...rimSpots(54, 6, 1, 10).map(([x, y, z, k]) => [x, y, z, 1.4 * k])], { hue: [.33, .3, .34], shadow: true });
  leafClumps(clumps, { size: 1.1, hue: [.24, .5, .22] });
  plantAt(tuftGeo(8, .95, .16, .5, 9, .55), growSpots(fewOr(210), 54), { hue: [.24, .45, .32] });
};
