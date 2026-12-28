// ============================================================ THE TILESHIFTER: her spells. How a tile moves and what it carries is in 51_ztiles.js. Her ultimate is in 86_zzu_dial.js
const TILE_L = EL.tile.l, TILE_G = EL.tile.l2;
TRAIL.tile = (x, y, z, v, big) => { P(x, y, z, v.x * .04 + rnd(-.3, .3), rnd(-.3, .4), v.z * .04 + rnd(-.3, .3), rnd(.25, .5), .09 * big, .02, Math.random() < .4 ? 10 : 14, Math.random() < .6 ? TILE_L : TILE_G, 1, { hdr: 2.4, spin: 6 }); };
IMPACT.tile = (p, s) => {
  burst(p, 12 * s, { spd: [2, 8 * s], up: 1.5, life: [.35, .7], s0: .13 * s, s1: .05, tile: 10, c: [.9, .86, .74], c2: [.12, .24, .8], hdr: 1, add: 0, grav: 11, spin: 9 });
  burst(p, 10 * s, { spd: [3, 9 * s], life: [.15, .35], s0: .06, s1: .01, tile: 1, c: TILE_G, c2: TILE_L, hdr: 4, str: .12, drag: 3 });
};
DECALS.tile = (g, blot, cracks) => {
  blot('#141a34', 14, 52, 20);
  g.strokeStyle = 'rgba(120,150,255,.8)'; g.lineWidth = 3;
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { if (Math.hypot(i, j) > 2.3) continue; g.save(); g.translate(i * 34, j * 34); g.rotate((i * 7 + j * 3) % 5 * .05); g.strokeRect(-15, -15, 30, 30); g.restore(); }
  cracks('#ffdf9a', 5, 2);
};
RINGS.tile = { flow: [.02, '#4f7dff', '#ffdf9a', .008, 0], look: 'tilebit', n: 12, s: 1 };
STATES.add('firm');
OWN.add('tile').add('tilego').add('tiledown').add('dial');
SHAPE.tile = span(0, 16);
SHAPE.tilego = span(0, 7);
// walls and curtains stand on the arena's own floor. See SHIFT.skip
const FLOORED = new Set(['wall', 'waffle', 'quilt', 'bookcase', 'sandbags', 'cardhouse', 'paperwall', 'netfence', 'jigwall', 'labyrinth', 'forgegate', 'totemwall', 'curtain', 'cradle', 'locusts', 'amps', 'canvas']);

// ---- glazed tiles. Two pictures: blue on cream and cream on blue
function glazeMap(dark) {
  return cvTex(256, 256, g => {
    const A = dark ? '#1c3fae' : '#f1ead8', B = dark ? '#f4ecd8' : '#234cc4', C = dark ? '#6f95ff' : '#7fa0f0';
    g.fillStyle = A; g.fillRect(0, 0, 256, 256);
    const s = g.createRadialGradient(100, 90, 20, 128, 128, 190); s.addColorStop(0, 'rgba(255,255,255,.18)'); s.addColorStop(1, 'rgba(20,24,60,.28)'); g.fillStyle = s; g.fillRect(0, 0, 256, 256);
    g.translate(128, 128); g.lineCap = g.lineJoin = 'round';
    for (let i = 0; i < 4; i++) {
      g.save(); g.rotate(i * Math.PI / 2);
      g.fillStyle = B; g.beginPath(); g.moveTo(0, -14); g.bezierCurveTo(-40, -30, -34, -84, 0, -98); g.bezierCurveTo(34, -84, 40, -30, 0, -14); g.fill();
      g.fillStyle = A; g.beginPath(); g.moveTo(0, -34); g.bezierCurveTo(-18, -44, -16, -70, 0, -80); g.bezierCurveTo(16, -70, 18, -44, 0, -34); g.fill();
      g.strokeStyle = C; g.lineWidth = 6; g.beginPath(); g.arc(-128, -128, 62, 0, 1.571); g.stroke();
      g.fillStyle = B; g.beginPath(); g.arc(-128, -128, 40, 0, 1.571); g.lineTo(-128, -128); g.fill();
      g.fillStyle = '#d9a63a'; g.beginPath(); g.arc(-62, -62, 11, 0, 7); g.fill();
      g.restore();
    }
    g.fillStyle = '#d9a63a'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill();
    g.strokeStyle = 'rgba(40,34,30,.85)'; g.lineWidth = 7; g.strokeRect(-128, -128, 256, 256);
  });
}
const glaze = dark => lkMat('tsGl' + (dark ? 1 : 0), () => { const m = glazeMap(dark); m.wrapS = m.wrapT = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({ map: m, roughness: .24, metalness: .04, envMapIntensity: 1.2 }); });
const goldTile = () => lkMat('tsGold', () => new THREE.MeshStandardMaterial({ color: '#e8b64c', roughness: .3, metalness: .85, emissive: '#ffb940', emissiveIntensity: .8, envMapIntensity: 1.4 }));
const tileLine = col => lkMat('tsLn' + col, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.7) }));
const tileBeam = (col, a = .5) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.6), transparent: true, opacity: a, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }); m.own = true; return m; };
// the picture repeats every p metres on top, whatever the size
function flatUV(g, p) { const a = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < a.count; i++) { const x = Math.abs(n.getX(i)), y = Math.abs(n.getY(i)), z = Math.abs(n.getZ(i)); if (y >= x && y >= z) u.setXY(i, a.getX(i) / p + .5, a.getZ(i) / p + .5); else if (x > z) u.setXY(i, a.getZ(i) / p, a.getY(i) / p); else u.setXY(i, a.getX(i) / p, a.getY(i) / p); } return g; }
const plateGeo = (w, d) => lkGeo('tsPl' + w + ',' + d, () => flatUV(new RoundedBoxGeometry(w - .06, .18, d - .06, 2, .035).translate(0, -.09, 0), Math.min(w, d) > 2.4 ? 1.5 : 1));
const postGeo = (w, d, h) => lkGeo('tsPo' + [w, d, h.toFixed(1)], () => { const g = flatUV(new THREE.BoxGeometry(w - .2, 1, d - .2).translate(0, -.5, 0), 3.2), n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < u.count; i++) if (Math.abs(n.getY(i)) < .5) u.setY(i, u.getY(i) * (h + .2)); return g; });   // it is stretched to its height, so its picture is squeezed by as much first
const frameGeo = (w, d) => lkGeo('tsFr' + w + ',' + d, () => mergeGeometries([[0, d / 2 - .07, w - .1, .045], [0, .07 - d / 2, w - .1, .045], [w / 2 - .07, 0, .045, d - .1], [.07 - w / 2, 0, .045, d - .1]].map(([x, z, a, b]) => new THREE.BoxGeometry(a, .05, b).translate(x, -.24, z))));
const bitGeo = () => lkGeo('tsBit', () => flatUV(new RoundedBoxGeometry(1, .2, 1, 1, .04), 1));
LOOK.tilebit = () => { const o = new THREE.Mesh(bitGeo(), glaze(Math.random() < .5)); o.scale.setScalar(.12); return inGroup([rnd(-1, 1), 1.4, 0], o); };
LOOK.flungtile = () => { const o = new THREE.Mesh(bitGeo(), glaze(false)), r = new THREE.Mesh(lkGeo('tsFrB', () => new THREE.BoxGeometry(1.08, .09, 1.08)), lkMat('tsHot', () => gm(EL.tile.c, 3))); o.scale.set(.56, .5, .56); r.scale.setScalar(.54); return inGroup([0, 16, 0], o, r); };
SHOT_STEP.flungtile = mendShot;
CAST_FX.flungtile = (c, o) => sfx('tileflick', o, .8, rnd(.95, 1.08));

// what a raised tile looks like: glazed on top, and the arena's own stone below. col: whose it is
function tileLook(w, d, h, col, dark) {
  const g = new THREE.Group(), top = new THREE.Mesh(plateGeo(w, d), glaze(dark)), post = new THREE.Mesh(postGeo(w, d, h), partMat('block')), line = new THREE.Mesh(frameGeo(w, d), tileLine(col));
  for (const o of [top, post]) o.castShadow = o.receiveShadow = true;
  post.position.y = -.1;   // well inside the slab, or the two would flicker
  g.add(top, post, line);
  g.userData.post = post;
  g.userData.line = line;
  return g;
}
const tileDust = (q, n) => {
  const cs = Math.cos(q.yaw), sn = Math.sin(q.yaw);
  for (let i = 0; i < n; i++) {
    const s = pick([0, 1, 2, 3]), k = rnd(-.5, .5), a = s < 2 ? k * q.w : (s - 2.5) * q.w, b = s < 2 ? (s - .5) * (q.d || q.w) : k * (q.d || q.w), x = q.x + a * cs + b * sn, z = q.z + b * cs - a * sn;
    P(x, q.y + .1, z, (x - q.x) * .5, rnd(.3, 1.5), (z - q.z) * .5, rnd(.5, 1), .3, .9, 2, [.42, .37, .32], .4, { add: 0, drag: 2 });
    if (i % 3 === 0) P(x, q.y + .1, z, (x - q.x) * .8, rnd(2, 4.5), (z - q.z) * .8, .7, .07, .04, 10, [.6, .54, .44], 1, { add: 0, grav: 11, spin: 8 });
  }
};
const TILE_LOOK = {
  step(q) {
    const u = q.m.g.userData, r = q.top - q.y;
    u.post.scale.y = q.thin ? q.h - .02 : r + .15;
    u.line.visible = r > .05;
    if (q.m.dy && Math.random() < .6) tileDust(q, 2);
  },
  drop(q) { sfx('tiledown', v3(q.x, q.top, q.z), .9, rnd(.94, 1.06)); }
};

// ---- the message every tile comes from: [who, spell, its number, rank, power, x, y, z, height, width, depth, turn, seconds, wait, slide x, slide z, which part of the spell]
let tileN = 0;
const tellTile = (c, s, w, d, yaw, dur, o = {}) => { const k = ++tileN % 9000; bcast('tile', [c.e.id, c.sp.i, k, c.rk, +c.pw.toFixed(3), r2(s.x), r2(s.y), r2(s.z), r2(s.h), w, d, +yaw.toFixed(4), dur, o.wait || 0, r2(o.dx || 0), r2(o.dz || 0), o.part || 0]); return k; };
const tileLasts = (c, k = .12) => c.sp.dur * (1 + k * (c.rk - 1));
EV.tile = d => {
  const e = unit(d[0]), sp = SPELLS[SPELL_IDS[d[1]]];
  if (!e || !sp || sp.el !== 'tile' || TILES.length > 90) return;
  const rk = clamp(d[3], 1, 3), c = { e, sp, rk, pw: clamp(d[4], .2, 6), own: e.local }, w = clamp(d[9], .5, 6), dep = clamp(d[10], .5, 6), h = clamp(d[8], .2, 5), dur = clamp(d[12], .5, 20), wait = clamp(d[13], 0, 2);
  const q = addTile({ key: e.id + ':' + d[2], by: e.id, team: e.team, sp, x: d[5], y: d[6], z: d[7], h, w, d: dep, yaw: d[11], s0: T + wait, u: T + wait + dur, look: TILE_LOOK }, tileLook(w, dep, h, sideCol(e.team), d[16] % 2 === 1));
  if (d[14] || d[15]) { q.thin = true; slideTile(q, c, d[14], d[15], sp.time, .22); }
  after(wait, () => {
    if (q.gone) return;
    const p = v3(q.x, q.y, q.z);
    sfx('tileup', p, sp.kind === 'raisetile' ? 1.3 : .8, sp.kind === 'stairway' ? .9 + d[16] * .06 : rnd(.95, 1.05));
    shakeAt(p, .3, 20);
    tileDust(q, Q ? 14 : 6);
    if (sp.kind === 'raisetile') debris(p, 6, 5, .13, '#9a8d78');
    if (TILE_COMES[sp.kind]) TILE_COMES[sp.kind](c, q, d[16]);
  });
};
// what happens to whoever is there as it comes up
const TILE_COMES = {
  raisetile(c, q) {
    for (const u of onSquare(q, u => u.team !== c.e.team)) { fxImpact('tile', midOf(u), .8); ctxHurt(c, u, c.sp.dmg, { kb: v3(rnd(-.5, .5), c.sp.up, rnd(-.5, .5)) }); }
    for (const u of ents.values()) if (u.team === c.e.team && alive(u) && overSquare(q, u)) tileArmour(c, u);
  },
  battlements(c, q, part) {
    if (part) return;
    for (const u of [...matesOf(c.e), c.e]) if (alive(u) && Math.hypot(u.pos.x - q.x, u.pos.z - q.z) < c.sp.near + 2 && Math.abs(u.pos.y - q.y) < 3) tileArmour(c, u);
  }
};
const overSquare = (q, u, pad = .2) => inside(tileCol(q), u.pos.x, u.pos.z, pad) && u.pos.y > q.y - .7 && u.pos.y < q.y + q.h + 1;
const onSquare = (q, ok) => [...foes(q.team)].filter(u => ok(u) && overSquare(q, u));
function tileArmour(c, u) {
  if (u !== c.e) aided(u, c.e.id);
  armourUp(c, u, c.sp.amt * c.pw, Math.max(60, c.sp.amt * c.pw), 6);
  bubble(midOf(u), 1.5, EL.tile.c2, .3);
}
SHAPE.tiledown = span(0, 0);
EV.tiledown = d => { const e = unit(d[0]), q = TILES.find(k => k.key === d[1]); if (e && e.school === 'tile' && q && !q.big) { dropTile(q); shock(v3(q.x, q.top, q.z), 2, EL.tile.c, .3); } };

// ---- Raise Tile
// the raised tile somebody is pointing at: its top or any of its sides
function pointedTile(o, t) {
  const d = t.clone().sub(o).normalize();
  for (const q of TILES) {
    if (q.gone || q.big || q.top - q.y < .3) continue;
    if (t.y < q.y - .1 || t.y > q.top + .35 || !inside(tileCol(q), t.x, t.z, .25)) continue;
    return q;
  }
  const f = ray(o, o.clone().addScaledVector(d, 34));
  return f < 1 && RH.c && RH.c.tile && !RH.c.tile.gone && !RH.c.tile.big ? RH.c.tile : null;
}
KIND.raisetile = (c, o, dir, t) => {
  if (!c.own) return;
  const { sp, e } = c, was = pointedTile(o, t);
  if (was) { bcast('tiledown', [e.id, was.key]); waitOnly(e, sp.id, .8); return; }
  const s = boardSite(t.x, t.z, t.y, sp.h);
  if (s.no) { notUsed(c, s.no); return; }
  tellTile(c, s, SHIFT.S, SHIFT.S, 0, tileLasts(c));
};
const waitOnly = (e, id, sec) => { for (const k of slotsWith(e, id)) { e.cd[k] = T + sec; e.cd[k + 'L'] = sec; } };
// the floor under somebody, and not the tile they may be standing on
const floorOfUnit = e => { const q = tileAt(e.pos, .6, .25); return q ? q.y : groundY(e.pos.x, e.pos.z, e.pos.y); };

// ---- Stairway
KIND.stairway = (c, o, dir) => {
  if (!c.own) return;
  const { sp, e } = c, f = flatDir(dir), yaw = Math.atan2(f.x, f.z), y0 = floorOfUnit(e), L = [];
  let why = '';
  for (let i = 1; i <= sp.n; i++) {
    const far = .75 + (i - .5) * sp.run, x = e.pos.x + f.x * far, z = e.pos.z + f.z * far, s = tileSite(x, z, y0, sp.w, sp.run, sp.h * i, yaw, { least: .3, level: .85, over: true }), h = s.no ? 0 : y0 + sp.h * i - s.y;
    if (s.no || h > s.h + .02 || h < .2) { why = s.no || 'There is not enough room above it'; break; }
    L.push(Object.assign(s, { h }));
  }
  if (L.length < 3) { notUsed(c, why || 'No room for stairs there'); return; }
  L.forEach((s, i) => tellTile(c, s, sp.w, sp.run, yaw, tileLasts(c) - i * .05, { wait: i * .06, part: i }));
};

// ---- Battlements
KIND.battlements = (c, o, dir, t) => {
  if (!c.own) return;
  const { sp, e } = c, f = flatDir(dir), yaw = Math.atan2(f.x, f.z), far = clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), 2.2, 8), y0 = floorOfUnit(e);
  let n = 0, why = '', part = 0;
  for (const i of [0, -1, 1, -2, 2]) {
    const x = e.pos.x + f.x * far + f.z * i * sp.w, z = e.pos.z + f.z * far - f.x * i * sp.w, s = tileSite(x, z, y0, sp.w, sp.run, i % 2 ? sp.tall : sp.h, yaw, { least: .8, level: .85, over: true });
    if (s.no) { why = why || s.no; continue; }
    tellTile(c, s, sp.w, sp.run, yaw, tileLasts(c), { wait: Math.abs(i) * .05, part: part ? 2 + Math.abs(i) : 0 });
    part = 1;
    n++;
  }
  if (!n) notUsed(c, why);
};

// ---- Sliding Floor. A tile that is already up takes the whole ride on its own
function slideTile(q, c, dx, dz, sec, wait = 0) {
  const x0 = q.x, z0 = q.z, t0 = T + wait, hit = new Set(), L = Math.hypot(dx, dz) || 1, f = v3(dx / L, 0, dz / L);
  let done = false;
  q.path = () => {
    const k = tileEase(clamp((T - t0) / sec, 0, 1));
    q.x = x0 + dx * k;
    q.z = z0 + dz * k;
    if (k > 0 && k < 1) {
      if (Math.random() < .8) tileDust(q, 3);
      shakeAt(v3(q.x, q.top, q.z), .02, 10);
    }
    if (!done && T >= t0) { done = true; sfx('tileslide', v3(q.x, q.y, q.z), 1.2); }
    if (T > t0 + sec + .1 && !q.thin) q.path = null;
    if (!c.own || k <= 0 || k >= 1) return;
    for (const u of foes(c.e.team)) {
      if (hit.has(u) || u.pos.y > q.top - .1 || u.pos.y < q.y - .8 || !inside(tileCol(q), u.pos.x + f.x * -.5, u.pos.z + f.z * -.5, .75)) continue;
      hit.add(u);
      const side = Math.sign((u.pos.x - q.x) * f.z - (u.pos.z - q.z) * f.x) || 1;
      fxImpact('tile', midOf(u), 1);
      ctxHurt(c, u, c.sp.dmg, { kb: v3(f.x * c.sp.kb * .5 + f.z * side * c.sp.kb, 4.5, f.z * c.sp.kb * .5 - f.x * side * c.sp.kb) });
    }
  };
}
SHAPE.tilego = [0, 2, 3, 4, 5, 6];
EV.tilego = d => {   // [who, which tile, spell, rank, power, slide x, slide z]
  const e = unit(d[0]), q = TILES.find(k => k.key === d[1]), sp = SPELLS[SPELL_IDS[d[2]]];
  if (!e || !q || q.gone || q.big || !sp || sp.kind !== 'slidefloor') return;
  slideTile(q, { e, sp, rk: clamp(d[3], 1, 3), pw: clamp(d[4], .2, 6), own: e.local }, clamp(d[5], -20, 20), clamp(d[6], -20, 20), sp.time);
  q.u = Math.max(q.u, T + sp.time + 2.5);
};
// anything solid, other than tile q, within R of a spot between two heights?
function solidNear(x, z, R, y0, y1, q) { let hit = false; allCols(c => { if (!hit && c.tile !== q && c.y0 < y1 && c.y1 > y0 && !(c.floor && inHole(x, z)) && inside(c, x, z, R)) hit = true; }); return hit; }
// how far a tile can slide: level floor all the way, and no wall within reach of whoever rides on it
function slideRoom(x, z, y, f, far, h, q) {
  // turrets and the like have roots in the floor, so a tile stops before it reaches one it is not already carrying
  const rooted = (a, b) => [...minions.values()].some(m => UNIT[m.kind].fixed && Math.abs(m.pos.y - y) < h && Math.hypot(m.pos.x - a, m.pos.z - b) < 2.1 && Math.hypot(m.pos.x - x, m.pos.z - z) > 2.1);
  let L = 0;
  for (let s = .5; s <= far + .01; s += .5) {
    const a = x + f.x * s, b = z + f.z * s, S = tileSite(a, b, y, SHIFT.S - .2, SHIFT.S - .2, h, 0, { least: Math.min(h, 1) - .05, level: .5, over: true });
    if (S.no || Math.abs(S.y - y) > .3 || S.h < h - .05 || solidNear(a, b, 1.35, y + .45, y + h + PH, q) || rooted(a, b)) break;
    L = s;
  }
  return L;
}
KIND.slidefloor = (c, o, dir) => {
  if (!c.own) return;
  const { sp, e } = c, f = flatDir(dir), on = tileAt(e.pos, .6, .25), far = sp.reach * (1 + .08 * (c.rk - 1));
  if (on && on.big) { notUsed(c, 'That floor is already moving'); return; }
  if (on && !on.gone) {
    const L = slideRoom(on.x, on.z, on.y, f, far, on.h, on);
    if (L < sp.least) { notUsed(c, 'No room to slide that way'); return; }
    bcast('tilego', [e.id, on.key, sp.i, c.rk, +c.pw.toFixed(3), r2(f.x * L), r2(f.z * L)]);
    return;
  }
  const s = tileSite(e.pos.x, e.pos.z, e.pos.y, SHIFT.S - .2, SHIFT.S - .2, sp.h, 0, { least: sp.h - .05, level: .6, over: true });
  if (s.no) { notUsed(c, s.no); return; }
  const L = slideRoom(s.x, s.z, s.y, f, far, sp.h, null);
  if (L < sp.least) { notUsed(c, 'No room to slide that way'); return; }
  tellTile(c, s, SHIFT.S, SHIFT.S, 0, .22 + sp.time + sp.stay, { dx: f.x * L, dz: f.z * L });
};
MOVERS.add('slidefloor');

// ---- a flat square on the floor that a spell uses. It goes wherever the floor under it goes
function floorPlate(p, half, mat, col, dur, step) {
  const g = new THREE.Group(), o = new THREE.Mesh(lkGeo('tsFp', () => flatUV(new RoundedBoxGeometry(2, .1, 2, 2, .03), 2)), mat), ring = new THREE.Mesh(lkGeo('tsFq', () => mergeGeometries([[0, 1, 2.06, .05], [0, -1, 2.06, .05], [1, 0, .05, 2.06], [-1, 0, .05, 2.06]].map(([x, z, a, b]) => new THREE.BoxGeometry(a, .06, b).translate(x, .06, z)))), tileLine(col));
  o.receiveShadow = true;
  g.add(o, ring);
  return addLive(g, dur, (k, dt) => { const s = k * dur, up = easeOut(clamp(s * 5, 0, 1)) * clamp((dur - s) * 5, .001, 1); g.position.set(p.x, p.y + .02, p.z); g.scale.set(half * up, up, half * up); o.position.y = 0; if (step) step(g, s, dt, o); });
}
const inSquare = (u, p, half, lo = 1, hi = 2.2) => Math.abs(u.pos.x - p.x) < half + .25 && Math.abs(u.pos.z - p.z) < half + .25 && u.pos.y > p.y - lo && u.pos.y < p.y + hi;

// ---- Mending Square
KIND.mendsquare = (c, o, dir, t) => {
  const { sp, e } = c, p = t.clone(), half = 1.6, dur = tileLasts(c);
  sfx('tilechime', p, 1.1);
  floorPlate(p, half, goldTile(), sideCol(e.team), dur, (g, s, dt) => {
    if (Math.random() < dt * 16) P(p.x + rnd(-half, half), p.y + .12, p.z + rnd(-half, half), 0, rnd(.7, 1.5), 0, 1.1, .13, .05, Math.random() < .35 ? 13 : 14, Math.random() < .5 ? [.45, 1, .55] : TILE_G, .9, { hdr: 1.8, rot: 0, fin: .2 });
    if (s < dur - .3) holdLight(g, _n.set(p.x, p.y + .9, p.z), EL.tile.c2, 9, 5);
  });
  if (DRY.on) return;
  let next = T + .5;
  zones.push({ c, custom: true, u: T + dur, at: 0, mendsq: p, step() {
    floorCarry(p);
    if (T >= next) {
      next += .5;
      if (c.own) for (const u of [...matesOf(e), e]) if (alive(u) && inSquare(u, p, half)) giveHeal(e, u, sp.heal * .5 * c.pw);
    }
    return T < this.u;
  } });
};

// ---- Springboard
KIND.springtile = (c, o, dir, t) => {
  const { sp, e } = c, p = t.clone(), f = flatDir(dir), dur = tileLasts(c), up = sp.up * (1 + .06 * (c.rk - 1));
  let last = -9;
  sfx('tilechime', p, .8, 1.4);
  floorPlate(p, .95, glaze(true), sideCol(e.team), dur, (g, s, dt, top) => {
    const z = T - last;
    top.position.y = .07 + (z < 1 ? .55 * Math.exp(-z * 7) * Math.cos(z * 26) : .04 * Math.sin(T * 4));
    if (Math.random() < dt * 14) { const k = rnd(-.6, .6); P(p.x + f.z * k, p.y + .2, p.z - f.x * k, f.x * 3, 4.5, f.z * 3, .45, .08, .03, 14, TILE_G, .9, { hdr: 2.4 }); }
  });
  if (DRY.on) return;
  zones.push({ c, custom: true, u: T + dur, step() {
    floorCarry(p);
    for (const u of ents.values()) {
      if (u.team !== e.team || !alive(u) || !(u.g || u.vel.y < 0) || carrying(u) || Math.hypot(u.pos.x - p.x, u.pos.z - p.z) > sp.near || Math.abs(u.pos.y - p.y) > .7 || T < (u.springT || 0) || ['root', 'freeze', 'stun', 'float', 'grab', 'roll', 'heavy'].some(k => has(u, k)) || changed(u)) continue;
      if (u.bot && groundAt(u.pos.x + f.x * 9, u.pos.z + f.z * 9, u.pos.y + 3) < -5) continue;   // never over the edge
      u.springT = T + 1;
      last = T;
      sfx('boing', p, 1.1, .8);
      shock(p, 1.8, EL.tile.c2, .35);
      burst(p, 14, { spd: [1, 3], up: 5, life: [.3, .6], s0: .1, s1: .03, tile: 14, c: TILE_G, hdr: 2.6, rad: .6 });
      if (u !== e) aided(u, e.id);
      if (!u.local) continue;
      u.vel.set(f.x * sp.fwd, up, f.z * sp.fwd);
      u.g = false; u.gT = -9; u.jumps = 0; u.dash = null; u.leap = null; u.kbT = T + .5;
    }
    return T < this.u;
  } });
};

// ---- Tremor Line: a ripple along the floor. Every machine runs it the same way
const TREMOR_STEP = .55;
KIND.tremor = (c, o, dir) => {
  const { sp, e } = c, hit = new Set(), n = Math.ceil(sp.range / TREMOR_STEP), rows = Array.from({ length: n }, () => null), D = sp.range / sp.speed + .45, m = new THREE.InstancedMesh(bitGeo(), glaze(false), n * 3), M4 = new THREE.Matrix4(), E = new THREE.Euler(), qt = new THREE.Quaternion(), a = v3(), b = v3(), none = new THREE.Matrix4().makeScale(0, 0, 0);
  let f = flatDir(dir), x = e.pos.x, z = e.pos.z, y = e.pos.y, i = 0, ended = false;
  if (!e.g) { const g = groundAt(x, z, y + .5, .1); if (g > y - 5) y = g; }
  m.frustumCulled = false;
  for (let k = 0; k < n * 3; k++) m.setMatrixAt(k, none);
  sfx('tremor', e.pos, .75, rnd(.94, 1.06));
  addLive(m, D, () => {
    for (let k = 0; k < i; k++) {
      const r = rows[k];
      if (!r) continue;
      const s = T - r.t, h = s < .42 ? Math.sin(clamp(s / .42, 0, 1) * Math.PI) : 0;
      for (let j = 0; j < 3; j++) {
        if (h <= 0) { m.setMatrixAt(k * 3 + j, none); continue; }
        const w = (j - 1) * .62, q = (k * 7 + j * 5) % 6 - 2.5;
        E.set(q * .07 * h, r.yaw + q * .03, (j - 1) * -.3 * h);
        a.set(r.x + r.fz * w, r.y + (.42 + (j === 1 ? .22 : 0)) * h - .1, r.z - r.fx * w);
        b.set(.56, 1.2, .5);
        m.setMatrixAt(k * 3 + j, M4.compose(a, qt.setFromEuler(E), b));
      }
    }
    m.instanceMatrix.needsUpdate = true;
  }, () => m.dispose());
  if (DRY.on) return;
  zones.push({ c, custom: true, t: 0, step(dt) {
    this.t += dt;
    while (!ended && i < n && i * TREMOR_STEP < this.t * sp.speed) {
      a.set(x, y + .5, z);
      b.set(x + f.x * TREMOR_STEP, y + .5, z + f.z * TREMOR_STEP);
      const v = f.clone().multiplyScalar(sp.speed);
      if (DOORS.length && doorMove(a, b, v, TREMOR_STEP / sp.speed)) { f = flatDir(v); x = a.x; z = a.z; y = groundY(x, z, a.y - .5); i++; continue; }
      const q = tileOver(b.x, b.z);
      if (ray(a, b) < 1 && !(RH.c && RH.c.tile)) { ended = true; fxImpact('tile', a.clone(), .7); sfx('tile_i', a, .5); break; }   // cover, of any height
      const g = q && q.top > y - 3.6 && q.top < y + 3.4 ? q.top : bareGround(b.x, b.z, y + .62);
      if (g < y - 3.6) { ended = true; break; }
      x = b.x; z = b.z; y = g;
      rows[i] = { x, y, z, t: T, fx: f.x, fz: f.z, yaw: Math.atan2(f.x, f.z) };
      if (i % 3 === 0) { puffs(v3(x, y + .1, z), 1, 1, [.5, .46, .4], .25, .25); shakeAt(v3(x, y, z), .05, 9); }
      if (Math.random() < .5) P(x, y + .3, z, rnd(-1, 1), rnd(2, 4), rnd(-1, 1), .35, .07, .02, 14, Math.random() < .5 ? TILE_L : TILE_G, 1, { hdr: 3, grav: 8 });
      i++;
      for (const u of [...foes(e.team), ...matesOf(e)]) {
        if (hit.has(u) || Math.hypot(u.pos.x - x, u.pos.z - z) > sp.w + (u.r || PR) || u.pos.y > y + 1.7 || u.pos.y < y - 1.2) continue;
        hit.add(u);
        if (u.team === e.team) { mendMark(c, u); if (u.hp < u.maxHp - .5) { mendFx(sp, u); if (c.own) giveHeal(e, u, sp.mend * c.pw); } continue; }
        fxImpact('tile', v3(u.pos.x, y + .5, u.pos.z), .9);
        sfx('tile_i', u.pos, .7);
        ctxHurt(c, u, sp.dmg, { kb: v3(f.x * 1.5, 2.2, f.z * 1.5) });
      }
    }
    return !ended && i < n;
  } });
};

// ---- Flip Tile
KIND.fliptile = (c, o, dir, t) => {
  const { sp, e } = c, p = t.clone(), S = sp.r * 2, D = sp.delay + .75, g = new THREE.Group(), lid = new THREE.Mesh(bitGeo(), glaze(true)), under = new THREE.Mesh(lkGeo('tsHole', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), lkMat('tsHoleM', () => new THREE.MeshBasicMaterial({ color: '#0a0c1a' }))), mark = new THREE.Mesh(lkGeo('tsHole', () => 0), tileBeam(sideCol(e.team), .3)), away2 = flatDir(v3(e.pos.x - p.x, 0, e.pos.z - p.z)), yaw = Math.atan2(away2.x, away2.z);
  lid.castShadow = true;
  g.add(under, mark, lid);
  under.position.y = .015; mark.position.y = .05;
  mark.renderOrder = 10;
  sfx('tilerattle', p, 1);
  addLive(g, D, k => {
    const s = k * D, z = s - sp.delay, turn = clamp(z / .32, 0, 1), out = clamp((z - .5) / .25, 0, 1);
    g.position.copy(p);
    g.rotation.y = yaw;
    mark.scale.set(S * clamp(s / sp.delay, .05, 1), 1, S * clamp(s / sp.delay, .05, 1));
    mark.visible = z < 0;
    under.visible = z >= 0 && out < 1;
    under.scale.set(S * (1 - out), 1, S * (1 - out));
    // hinged on the side toward her, so whoever is on it goes over that way
    const a = turn * Math.PI, r = S / 2;
    lid.scale.set(S * .97, .9, S * .97);
    lid.rotation.x = a + (z < 0 ? Math.sin(s * 70) * .012 : 0);
    lid.position.set(0, .06 + Math.sin(a) * r + (z < 0 ? Math.abs(Math.sin(s * 50)) * .05 : 0), r - Math.cos(a) * r);
    if (out > 0) lid.scale.multiplyScalar(Math.max(.001, 1 - out));
  });
  if (DRY.on) return;
  zones.push({ c, custom: true, at: 0, end: T + sp.delay, step() {
    floorCarry(p);
    if (T < this.end) return true;
    sfx('tileflip', p, 1.3);
    shakeAt(p, .5);
    debris(p, 9, 7, .15, '#9a8d78');
    shock(p, S * .8, EL.tile.c, .4);
    if (c.own) for (const u of [...foes(e.team)]) if (inSquare(u, p, sp.r, 1.2, 2)) { fxImpact('tile', midOf(u), 1.2); const w = flatDir(v3(e.pos.x - u.pos.x, 0, e.pos.z - u.pos.z)); ctxHurt(c, u, sp.dmg, { kb: v3(w.x * sp.back, sp.up, w.z * sp.back) }); }
    return false;
  } });
};

// ---- Checkerboard. Each square strikes at the height its own floor has at that moment, raised tiles included
KIND.checkerboard = (c, o, dir, t) => {
  const { sp, e } = c, n = sp.n, S = sp.cell, D = sp.delay + sp.gap + .7, g = new THREE.Group(), box = new THREE.InstancedMesh(lkGeo('tsCk', () => flatUV(new RoundedBoxGeometry(1, 1, 1, 1, .05).translate(0, -.5, 0), 1)), glaze(false), n * n), bx2 = new THREE.InstancedMesh(lkGeo('tsCk', () => 0), glaze(true), n * n), lit = new THREE.InstancedMesh(lkGeo('tsHole', () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), tileBeam('#ffffff', .75), n * n), L = [], M4 = new THREE.Matrix4(), none = new THREE.Matrix4().makeScale(0, 0, 0), C = new THREE.Color(), base = new THREE.Color(sideCol(e.team)), qI = new THREE.Quaternion(), a = v3(), b = v3(), t0 = T;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) L.push({ x: t.x + (i - (n - 1) / 2) * S, z: t.z + (j - (n - 1) / 2) * S, y: t.y, odd: (i + j) % 2, ok: true });
  const floorUnder = q => { const k = tileOver(q.x, q.z, 0), y = k ? k.top : bareGround(q.x, q.z, t.y + 1.4, .05); q.ok = Math.abs(y - t.y) < 3.4; q.y = q.ok ? y : t.y; };
  if (!DRY.on) L.forEach(floorUnder);
  for (const m of [box, bx2, lit]) { m.frustumCulled = false; for (let i = 0; i < n * n; i++) { m.setMatrixAt(i, none); } g.add(m); }
  L.forEach((q, i) => lit.setColorAt(i, base));
  lit.renderOrder = 10;
  box.castShadow = bx2.castShadow = box.receiveShadow = bx2.receiveShadow = true;
  sfx('boardlay', t, 1.1);
  addLive(g, D, () => {
    const s = T - t0;
    L.forEach((q, i) => {
      const at = sp.delay + q.odd * sp.gap, z = s - at, left = clamp(z + (q.odd ? sp.gap : sp.delay), 0, 1), m = q.odd ? box : bx2;
      if (!DRY.on && z < 0) floorUnder(q);
      const h = z < 0 ? 0 : z < .1 ? z / .1 : clamp(1 - (z - .28) / .3, 0, 1);
      m.setMatrixAt(i, q.ok && h > 0 ? M4.compose(a.set(q.x, q.y + 1.15 * h, q.z), qI, b.set(S * .94, 1.3, S * .94)) : none);
      const k = q.ok && z < 0 ? .25 + .75 * clamp(1 + z / (q.odd && s > sp.delay ? sp.gap : sp.delay), 0, 1) * (q.odd && s < sp.delay ? .25 : 1) : 0;
      lit.setMatrixAt(i, k > 0 && left >= 0 ? M4.compose(a.set(q.x, q.y + .05, q.z), qI, b.set(S * .92, 1, S * .92)) : none);
      lit.setColorAt(i, C.copy(base).multiplyScalar(k * 1.5));
    });
    for (const m of [box, bx2, lit]) m.instanceMatrix.needsUpdate = true;
    lit.instanceColor.needsUpdate = true;
  }, () => { box.dispose(); bx2.dispose(); lit.dispose(); });
  if (DRY.on) return;
  for (const odd of [0, 1]) after(sp.delay + odd * sp.gap, () => {
    sfx('boardstab', t, 1.3, odd ? 1.15 : 1);
    shakeAt(t, .45);
    const done = new Set();
    for (const q of L) {
      if (q.odd !== odd || !q.ok) continue;
      if (Math.random() < .5) puffs(v3(q.x, q.y + .1, q.z), 1, 2, [.5, .46, .4], .3, .3);
      for (const u of [...foes(e.team), ...matesOf(e), e]) {
        if (done.has(u) || !alive(u) || Math.abs(u.pos.x - q.x) > S / 2 + .05 || Math.abs(u.pos.z - q.z) > S / 2 + .05 || u.pos.y > q.y + 1.4 || u.pos.y < q.y - .9) continue;
        done.add(u);
        if (u.team === e.team) { if (c.own) giveHeal(e, u, sp.mend * c.pw); continue; }
        fxImpact('tile', midOf(u), 1);
        ctxHurt(c, u, sp.dmg, { kb: v3(0, sp.up, 0) });
      }
    }
  });
};

// ---- Capstone
KIND.capstone = (c, o, dir, t) => {
  const { sp, e } = c, p = t.clone(), S = SHIFT.S, slab = tileLook(S, S, sp.h, sideCol(e.team), true), ring = new THREE.Mesh(lkGeo('tsCr', () => new THREE.RingGeometry(.96, 1, 56).rotateX(-Math.PI / 2)), tileBeam(sideCol(e.team), .8)), fill = new THREE.Mesh(lkGeo('tsCf', () => new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2)), tileBeam(sideCol(e.team), .22)), g = new THREE.Group(), D = sp.delay + .06;
  slab.userData.post.scale.y = sp.h;
  ring.renderOrder = fill.renderOrder = 10;
  g.add(slab, ring, fill);
  sfx('incoming', p, .8, 1.4);
  addLive(g, D, k => { const s = clamp(k * D / sp.delay, 0, 1); g.position.copy(p); slab.position.y = sp.h + (1 - s * s) * 24; slab.rotation.y = (1 - s) * 1.5; ring.position.y = fill.position.y = .07; ring.scale.setScalar(sp.r); fill.scale.setScalar(sp.r * s + .01); });
  if (DRY.on) return;
  zones.push({ c, custom: true, end: T + sp.delay, step() {
    floorCarry(p);
    if (T < this.end) return true;
    sfx('boom', p, .9, 1.2); sfx('tileup', p, 1.5, .7);
    shock(p, sp.r * 1.3, EL.tile.c2, .45); wave(v3(p.x, p.y + .5, p.z), 1, .4); shakeAt(p, .8);
    debris(p, 14, 8, .2, '#9a8d78'); decal(p, sp.r, 'tile', 9);
    puffs(v3(p.x, p.y + .2, p.z), 12, 5, [.5, .45, .38], .5, .5);
    inRadius(c, p, sp.r, u => { fxImpact('tile', midOf(u), 1.2); ctxHurt(c, u, sp.dmg, { kb: away(u, p, sp.kb, 5) }); });
    if (!c.own || tileOver(p.x, p.z)) return false;   // on a raised tile it only strikes
    const s = tileSite(p.x, p.z, p.y, S, S, sp.h, 0);
    if (!s.no) tellTile(c, s, S, S, 0, sp.stay * (1 + .12 * (c.rk - 1)), { part: 1 });
    return false;
  } });
};

// ---- Moving Walkway
const chevrons = () => lkMat('tsChev', () => { const t = cvTex(128, 128, g => { g.fillStyle = '#16338f'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#f3ead6'; g.fillRect(0, 0, 7, 128); g.fillRect(121, 0, 7, 128); g.strokeStyle = '#ffd88a'; g.lineWidth = 15; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(24, 84); g.lineTo(64, 44); g.lineTo(104, 84); g.stroke(); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });
KIND.walkway = (c, o, dir) => {
  const { sp, e } = c, f = flatDir(dir), yaw = Math.atan2(f.x, f.z), step = 1.5, dur = tileLasts(c), g = new THREE.Group(), L = [], p0 = v3(e.pos.x, floorOfUnit(e), e.pos.z), map = chevrons().clone(), mat = new THREE.MeshStandardMaterial({ map, roughness: .35, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: .35 }), t0 = T;
  mat.own = true;
  map.needsUpdate = true;
  let y = p0.y;
  for (let i = 0; i < sp.len / step; i++) {
    const s = .4 + (i + .5) * step, x = p0.x + f.x * s, z = p0.z + f.z * s, h = DRY.on ? y : bareGround(x, z, y + .65);
    if (h < y - 1.1 || (!DRY.on && solidNear(x, z, .1, h + .6, h + 1.5))) break;
    y = h;
    const m = new THREE.Mesh(lkGeo('tsWk' + sp.w, () => new THREE.PlaneGeometry(sp.w, step).rotateX(-Math.PI / 2)), mat);
    m.position.set(x, h + .035, z);
    m.rotation.y = yaw + Math.PI;
    m.receiveShadow = true;
    m.renderOrder = 3;
    g.add(m);
    L.push({ y: h, m });
  }
  if (!L.length) { if (c.own) notUsed(c, 'No room for it there'); mat.dispose(); return; }
  sfx('walkstart', p0, 1.1);
  addLive(g, dur, k => {
    const s = k * dur;
    map.offset.y = -(T - t0) * 1.6 % 1;
    L.forEach((q, i) => { const a = easeOut(clamp((s - i * .035) * 7, 0, 1)) * clamp((dur - s - i * .02) * 6, 0, 1); q.m.scale.set(Math.max(.001, a), 1, 1); q.m.visible = a > .01; });
  }, () => map.dispose());
  if (DRY.on) return;
  const lane = u => { const x = u.pos.x - p0.x, z = u.pos.z - p0.z, a = x * f.x + z * f.z - .4, b = x * f.z - z * f.x, q = L[Math.floor(a / step)]; return a >= 0 && q && Math.abs(b) < sp.w / 2 + .15 && u.pos.y > q.y - .5 && u.pos.y < q.y + .9; };
  zones.push({ c, custom: true, u: T + dur, force(u, F) {
    if (!alive(u) || has(u, 'root') || has(u, 'freeze') || !lane(u)) return;
    const mine = u.team === e.team;
    if (mine && !u.minion && carrying(u)) return;
    const k = mine ? sp.push : -sp.push;
    F.x += f.x * k; F.z += f.z * k;
  }, step() { return T < this.u; } });
};

// ---- Firm Footing
const FIRM_OFF = ['slow', 'root', 'heavy'];
HELP.firmfooting = (c, u) => {
  const { sp } = c, D = tileLasts(c, .1);
  for (const n of FIRM_OFF) delete u.st[n];
  u.st.firm = { u: T + D, v: 1, by: c.e.id };
  if (!(has(u, 'haste') && u.st.haste.v > sp.val)) u.st.haste = { u: T + D, v: sp.val, el: 'tile', by: c.e.id };   // never swap a stronger one for this
  else u.st.haste.u = Math.max(u.st.haste.u, T + D);
  sfx('tilechime', u.pos, 1, 1.2);
  shock(u.pos, 2, EL.tile.c2, .4);
};
function stepFirm(u) {
  if (!has(u, 'firm') || u.dead) return;
  for (const n of FIRM_OFF) delete u.st[n];
  const a = u.firmAt || (u.firmAt = v3(0, -99, 0));
  if (!u.g || a.distanceTo(u.pos) < .75) return;
  a.copy(u.pos);
  const o = new THREE.Mesh(bitGeo(), Math.random() < .5 ? glaze(true) : goldTile()), p = u.pos.clone(), r = rnd(-.2, .2);
  addLive(o, .55, k => { o.position.set(p.x, p.y - .1 + .1 * Math.sin(k * 3.14), p.z); o.rotation.y = r; o.scale.set(.62 * (1 - k * k), .5, .62 * (1 - k * k)); });
}

// ---- Mosaic
HELP.mosaic = (c, u) => {
  const { sp } = c, amt = sp.amt * c.pw, n = u.mosaicN = (u.mosaicN || 0) + 1, g = new THREE.Group(), L = [], t0 = T;
  armourUp(c, u, amt, amt + 60, sp.dur);
  for (let i = 0; i < 18; i++) { const o = new THREE.Mesh(bitGeo(), i % 3 ? glaze(i % 2 === 1) : goldTile()); g.add(o); L.push(o); }
  sfx('mosaicset', u.pos, 1.1);
  addLive(g, sp.dur, () => {
    const s = T - t0, k = easeOut(clamp(s * 3, 0, 1)) * clamp((sp.dur - s) * 5, .001, 1);
    g.visible = u.mosaicN === n && u.shieldU > T && u.shield > 0 && alive(u) && !seeFp(u) && !has(u, 'hidden') && !has(u, 'bird') && !has(u, 'roll');
    g.position.copy(u.model.root.position);
    g.rotation.y = u.yaw + s * .35;
    L.forEach((o, i) => { const row = i % 3, a = Math.floor(i / 3) * 1.047 + row * .52, r = lerp(2.4, .72, k); o.position.set(Math.sin(a) * r, .5 + row * .48 + Math.sin(T * 2 + i) * .02, Math.cos(a) * r); o.rotation.set(Math.PI / 2, 0, -a, 'YXZ'); o.rotation.set(1.571, a, 0, 'YXZ'); o.scale.set(.34 * k, .22, .34 * k); });
  });
};

// ---- how her spells reach: onto the floor pointed at, and through the Riftwalker's doors like everybody's
for (const k of ['raisetile', 'mendsquare', 'springtile', 'fliptile', 'checkerboard', 'capstone', 'greatdial']) GROUNDED.add(k);
for (const k of ['raisetile', 'mendsquare', 'springtile', 'fliptile', 'checkerboard', 'capstone']) THROUGH.add(k);
EACH_FRAME.push(() => { for (const u of ents.values()) if (u.st.firm) stepFirm(u); });
ON_CLEAR.push(clearTiles);

// ---- computer wizards
for (const k of ['raisetile', 'fliptile', 'checkerboard', 'capstone', 'greatdial']) PLACED.add(k);
Object.assign(BOT_USE, {
  raisetile: (e, t, s, dist) => dist < 24 && t.g && !tileAt(t.pos),
  stairway: (e, t, s, dist) => dist > 6 && dist < 18 && t.pos.y > e.pos.y + 1.8 && e.g,
  battlements: (e, t, s, dist, low) => dist > 7 && (low || (e.lastHit && T - e.lastHit.t < .6)),
  slidefloor: (e, t, s, dist, low) => dist > 13 && !low && e.g,
  springtile: () => false,
  fliptile: (e, t, s, dist) => dist < 26 && t.g,
  checkerboard: (e, t, s, dist) => dist < 26,
  capstone: (e, t, s, dist) => dist < 26,
  mendsquare: () => false,
  walkway: (e, t, s, dist) => dist < 13 && dist > 3 && Math.abs(t.pos.y - e.pos.y) < 1,
  greatdial: (e, t, s, dist) => dist < 26 && t.g
});
BOT_HELP.mendsquare = (e, s) => matesOf(e).concat(e).filter(u => u.pos.distanceTo(e.pos) < 6 && u.hp < u.maxHp * .72).length > 0;

addLayers({
  tile_c: [['n', .07, 'bandpass', 2400, 1300, 2.4, .6], ['o', .1, 'triangle', 620, 430, 0, .25]],
  tile_i: [['n', .06, 'highpass', 2600, 1900, 1.2, .8], ['n', .16, 'lowpass', 1300, 220, 1.1, .9], ['o', .14, 'sine', 210, 70, 0, .7], ['o', .22, 'triangle', 1500, 1430, 0, .1, .01]],
  tremor: [['n', .34, 'lowpass', 420, 190, 1.2, 1.1], ['n', .03, 'bandpass', 1700, 1200, 3, .7], ['n', .03, 'bandpass', 1900, 1300, 3, .6, .08], ['n', .03, 'bandpass', 2100, 1500, 3, .5, .16], ['n', .03, 'bandpass', 2300, 1600, 3, .4, .24]],
  tileflick: [['n', .09, 'bandpass', 3000, 5200, 2, .6], ['o', .12, 'triangle', 1250, 980, 0, .2]],
  tileup: [['n', .42, 'lowpass', 260, 720, 1.5, 1.6], ['o', .34, 'sine', 48, 78, 0, 1.2], ['n', .05, 'bandpass', 1500, 900, 2.6, 1.1, .38], ['o', .14, 'sine', 170, 64, 0, 1.2, .38]],
  tiledown: [['n', .36, 'lowpass', 700, 220, 1.4, 1.2], ['o', .12, 'sine', 140, 52, 0, 1.1, .34], ['n', .04, 'bandpass', 1200, 800, 2.4, .8, .34]],
  tileslide: [['n', 1.05, 'bandpass', 320, 620, 1.3, 1.3], ['n', 1, 'lowpass', 200, 320, 1, 1.2], ['n', .06, 'bandpass', 1500, 900, 2, 1, 1.03]],
  tilechime: [['o', .5, 'sine', 784, 780, 0, .3], ['o', .5, 'sine', 1175, 1170, 0, .2, .07], ['o', .5, 'sine', 1568, 1562, 0, .12, .14], ['n', .04, 'bandpass', 2300, 1700, 3, .5]],
  tilerattle: [0, .06, .12, .18, .24, .3, .36].map((a, i) => ['n', .035, 'bandpass', 1300 + i * 130, 900, 3.4, .6 + i * .07, a]),
  tileflip: [['n', .2, 'bandpass', 400, 1500, 1.4, 1.2], ['o', .16, 'sine', 90, 210, 0, 1.1], ['n', .08, 'lowpass', 1600, 260, 1, 1.4, .3]],
  boardlay: [0, .05, .1, .15, .2].map((a, i) => ['o', .1, 'triangle', 520 + i * 90, 500 + i * 90, 0, .22, a]),
  boardstab: [['n', .1, 'bandpass', 1500, 700, 1.6, 1.4], ['o', .22, 'sine', 150, 48, 0, 1.4], ['n', .2, 'lowpass', 900, 200, 1, .9, .03]],
  walkstart: [['o', .7, 'sawtooth', 55, 96, 0, .3], ['n', .8, 'lowpass', 300, 640, 1.2, 1]],
  mosaicset: [0, .05, .1, .14, .18, .22, .26].map((a, i) => ['o', .09, 'triangle', 900 + (i * 370) % 700, 880 + (i * 370) % 700, 0, .2, a]),
  dialturn: [['n', .6, 'lowpass', 240, 480, 1.4, 1.5], ['o', .5, 'sine', 44, 62, 0, 1.2], ['n', .05, 'bandpass', 1100, 700, 3, 1.3, .56], ['o', .5, 'triangle', 196, 194, 0, .4, .56]],
  dialrise: [['n', 1.1, 'lowpass', 160, 620, 1.3, 1.8], ['o', 1.1, 'sine', 36, 74, 0, 1.6], ['o', .9, 'triangle', 392, 390, 0, .2, .5], ['o', .9, 'triangle', 587, 585, 0, .16, .62], ['o', .9, 'triangle', 784, 781, 0, .13, .74]],
  dialstrike: [['n', .12, 'bandpass', 1500, 600, 1.4, 1.5], ['o', .3, 'sine', 130, 40, 0, 1.5], ['o', .6, 'triangle', 294, 292, 0, .3]]
}, { tremor: -16.5, tileflick: -17, tileup: -12.5, tiledown: -14.5, tileslide: -13, tilechime: -15, tilerattle: -15, tileflip: -12, boardlay: -17, boardstab: -11.5, walkstart: -14, mosaicset: -16, dialturn: -12, dialrise: -10, dialstrike: -11.5 });
