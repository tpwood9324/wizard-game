// ============================================================ RAISED TILES: pieces of floor the Tileshifter lifts, slides and turns
// Each one is a moving floor (see mover in 55_moving.js), so feet, bodies, sight and shots already know about it. This file adds what the arena's own
// lifts never needed: they come up under people and things, and they go away again.
// The caster's machine works out where one goes and tells everybody (the 'tile' message in 86_zzt_shift.js), so all machines hold the same tiles.
// A tile: x, z its middle, y the floor it came out of, w, d its size (d 0: round, w across), h how high it goes, u when it is gone
const TILES = [];
const SHIFT = { skip: false, S: 3, most: 14, sink: .5 };   // skip: groundAt looks past tiles while this is on. S: how wide a tile is. most: how many one wizard can have up
const TILE_UP = .4;                                        // seconds a tile takes to come up. Never faster than 6 m a second on average, or feet could not keep up
const tileEase = k => k * k * (3 - 2 * k);
const tileRise = q => lerp(q.a, q.b, tileEase(clamp((T - q.s0) / q.sd, 0, 1)));
const tileCol = q => q.m.cols[0].c;
// the tile whose top is within near of p, if p is over it
function tileAt(p, near = .4, pad = .05) {
  for (const q of TILES) if (Math.abs(q.top - p.y) < near && inside(tileCol(q), p.x, p.z, pad)) return q;
  return null;
}
// the tile at a spot, however high it stands
const tileOver = (x, z, pad = .05) => TILES.find(q => inside(tileCol(q), x, z, pad));
// the arena's own floor at a spot, as if no tile were there
function bareGround(x, z, top, pad = .1) {
  SHIFT.skip = true;
  const g = groundAt(x, z, top, pad);
  SHIFT.skip = false;
  return g;
}
// what lies on the floor at p, seen where it is now: on top of a tile that came up through it
function overTiles(p, x, z) {
  for (const q of TILES) if (q.top > p.y + .05 && q.y > p.y - 1 && q.y < p.y + 1 && inside(tileCol(q), x, z, 0)) return { x: p.x, y: q.top, z: p.z };
  return p;
}

function tileTo(q, h) {
  q.a = tileRise(q);
  q.b = h;
  q.s0 = Math.max(T, q.s0 > T ? q.s0 : T);
  q.sd = Math.max(TILE_UP, Math.abs(h - q.a) / 6);
}
function dropTile(q) {
  if (q.gone) return;
  q.gone = true;
  if (q.s0 > T) q.s0 = T;
  tileTo(q, 0);
  if (q.look && q.look.drop) q.look.drop(q);
}
// adds a tile. g: what it looks like, with its top at height 0. extra: more boxes that stand on it, as mover wants them
function addTile(q, g, extra = []) {
  const c = q.d ? boxCol(q.x, q.y, q.z, q.w, 1, q.d, q.yaw) : cylCol(q.x, q.y, q.z, q.w / 2, 1), cols = [{ c, x: 0, y: -1, z: 0, h: 1, yaw: 0 }];
  for (const [x, z, w, h, d, yaw] of extra) cols.push({ c: boxCol(q.x, q.y, q.z, w, h, d, yaw), x, y: 0, z, h, yaw });
  Object.assign(q, { a: 0, b: q.h, sd: Math.max(TILE_UP, q.h / 6), top: q.y, gone: false, x0: q.x, z0: q.z, yaw0: q.yaw });
  for (const k of cols) k.c.tile = q;
  q.m = { g, cols, tile: q, at: () => [q.x, q.y + tileRise(q), q.z, q.yaw], x: 0, y: 0, z: 0, a: 0, dx: 0, dy: 0, dz: 0, da: 0, vx: 0, vz: 0 };
  placeMover(q.m, 0, 0);
  c.y0 = q.y - .25;
  for (const k of cols.slice(1)) k.c.y1 = k.c.y0;
  W.movers.push(q.m);
  W.rot.push(...cols.map(k => k.c));
  scene.add(g);
  TILES.push(q);
  const mine = TILES.filter(k => k.by === q.by && !k.gone && !k.big);
  if (mine.length > SHIFT.most) dropTile(mine[0]);
  return q;
}
function removeTile(q) {
  const own = new Set(q.m.cols.map(k => k.c));
  TILES.splice(TILES.indexOf(q), 1);
  W.movers = W.movers.filter(m => m !== q.m);
  W.rot = W.rot.filter(c => !own.has(c));
  scene.remove(q.m.g);
  q.m.g.traverse(o => { if (o.geometry && o.geometry.own) o.geometry.dispose(); if (o.material && o.material.own) o.material.dispose(); });
}

// ---- every frame, right after the arena's own moving parts and before anybody walks
function stepTiles(dt) {
  SHIFT.skip = false;
  SHIFT.on = TILES.length > 0;
  for (const e of ents.values()) if (e.school === 'tile') SHIFT.on = true;
  for (let i = LAID.length - 1; i >= 0; i--) if (T > LAID[i].u) LAID.splice(i, 1);
  for (const q of TILES.slice()) {
    if (!q.gone && T > q.u - SHIFT.sink) dropTile(q);
    if (q.gone && T >= q.s0 + q.sd) { settleOn(q, -tileRise(q)); removeTile(q); continue; }
    if (!q.gone && hillOver(q)) dropTile(q);   // the hill needs the way clear
    const m = q.m, was = q.top, x = q.x, z = q.z, yaw = q.yaw;
    if (q.path && !q.gone) q.path(q);
    placeMover(m, 0, 0);
    // the round clock now and then jumps, so how far it came is worked out here instead of from that
    m.dx = q.x - x; m.dy = m.y - was; m.dz = q.z - z; m.da = angDiff(yaw, q.yaw);
    m.vx = dt ? m.dx / dt : 0;
    m.vz = dt ? m.dz / dt : 0;
    const c = tileCol(q);
    c.y0 = q.path && q.d ? m.y - q.h - .1 : q.y - .25;
    const k = q.h ? clamp((m.y - q.y) / q.h, 0, 1) : 1;
    for (const b of m.cols.slice(1)) b.c.y1 = b.c.y0 + b.h * k;   // what stands on it grows as it comes up
    q.top = was;
    if (m.dx || m.dy || m.dz || m.da) carryAll(q);
    q.top = m.y;
    if (m.dy > 0) liftOut(q);
    if (q.look) q.look.step(q, dt);
  }
  if (TILES.length) freeStuck(dt);
  packsUp();
}
// somebody who landed between two tiles, where each pushes them into the other, is let out at the top
function freeStuck(dt) {
  for (const e of ents.values()) {
    if (!e.local || e.dead) continue;
    const q = TILES.find(k => e.pos.y < k.top - .35 && e.pos.y > k.y - .4 && inside(tileCol(k), e.pos.x, e.pos.z, -.12) && e.pos.y > tileCol(k).y0 - .1);
    e.inTile = q ? (e.inTile || 0) + dt : 0;
    if (e.inTile > .12) { e.pos.y = q.top; e.vel.y = Math.max(0, e.vel.y); e.inTile = 0; }
  }
}
const hillOver = q => !!HILL.m && HILL.m.y > q.y - .6 && HILL.m.y < q.y + q.h + 1 && Math.hypot(HILL.m.x - q.x, HILL.m.z - q.z) < HILL.r + Math.max(q.w, q.d) * .6;
// a thing at p that lies on top of q goes where it goes
function carryOn(q, p) {
  const m = q.m;
  if (Math.abs(p.y - q.top) > .4 || !inside(tileColWas(q), p.x, p.z, .05)) return false;
  if (m.da) spinPoint(p, m.da, m.x - m.dx, m.z - m.dz);
  p.x += m.dx; p.y += m.dy; p.z += m.dz;
  return true;
}
const _tcw = {};
const tileColWas = q => { const c = Object.assign(_tcw, tileCol(q)); c.x -= q.m.dx; c.z -= q.m.dz; return c; };   // where it was before this step
const fits = (q, r) => r <= (q.d ? Math.min(q.w, q.d) : q.w) * .5 + 1.1;   // wider things stay on the floor around it
// everything that does not look after itself. Wizards, creatures, bombs, teapots and swarms ask the floor on their own: see floorCarry
function carryAll(q) {
  const done = new Set();
  for (const S of PUDS) if (fits(q, S.r) && carryOn(q, S.p)) { const o = S.o.position; o.x = S.p.x; o.z = S.p.z; o.y += q.m.dy; }
  for (const D of DEC.list) if (D.t > 0 && D.o.scale.x < q.w * .75) carryOn(q, D.o.position);
  for (const t of tags.values()) if (carryOn(q, t.p)) t.g.position.copy(t.p);
  if (isHost()) for (const f of FLAGS) if (f.st === 2) carryOn(q, f.p);
  for (const m of minions.values()) if (drives(m) && !UNIT[m.kind].nest && T - m.born < .9) carryOn(q, m.pos);   // too new to look after itself
  for (const c of W.temp) if (c.br < 1.6 && Math.abs(c.y0 - q.top) < .7) { const p = { x: c.x, y: q.top, z: c.z }; if (carryOn(q, p)) { c.x = p.x; c.z = p.z; c.y0 += q.m.dy; c.y1 += q.m.dy; } }
  for (const s of LAID) if ((s.on === q || fits(q, s.r)) && carryOn(q, s.t)) for (const L of s.L) if (!L.dead) { const o = L.o.position; o.x += q.m.dx; o.y += q.m.dy; o.z += q.m.dz; done.add(L); }
  // on the way down or along: whatever shows on top of it was put there, however wide it is. On the way up it may only be passing through
  if (q.m.dy <= 0) for (const L of live) if (!L.dead && !done.has(L)) carryOn(q, L.o.position);
  stormOn(q);
}
// the last of the way down, so that nothing is left hanging above where it was
function settleOn(q, dy) { if (Math.abs(dy) < 1e-4) return; Object.assign(q.m, { dx: 0, dz: 0, da: 0, dy }); carryAll(q); }
// a thing that lay on the floor, or was about to land on it, where a tile has come up since: it belongs on top
// deep: only where it is further down than a moving floor would still find it. See moverUnder
function tileSurface(p, deep = .05) {
  for (const q of TILES) if (p.y < q.top - (q.m.dy || q.path ? deep : .05) && p.y > q.y - .4 && inside(tileCol(q), p.x, p.z, -.05)) { p.y = q.top; return q.m; }
  return null;
}
// a spell with roots in the arena's floor, aimed at somebody on a raised tile: it comes out of the floor the tile stands on
const rootsAt = t => { const q = tileOver(t.x, t.z, .3); if (q && t.y > q.y + .5) t.y = q.y; };
// computer wizards and creatures: is a raised tile between them and where they are going, with its top in reach? Returns how high it is
function tileAhead(p, to) {
  if (!TILES.length || !to || to.y < p.y + STEP) return 0;
  const x = to.x - p.x, z = to.z - p.z, L = Math.hypot(x, z) || 1, k = Math.min(L, 1.3) / L, q = tileOver(p.x + x * k, p.z + z * k, .1), h = q ? q.top - p.y : 0;
  return h > STEP && h < 3.2 && Math.abs(to.y - q.top) < 1.2 ? h : 0;
}
// flasks go up and down with the floor they stand on. Worked out from where they belong, so they always come back to it
function packsUp() {
  for (const p of W.packs) {
    if (!TILES.length && p.y0 === undefined) continue;
    if (p.y0 === undefined) { p.y0 = p.p.y; p.gy = p.g.position.y; }
    let y = p.y0;
    for (const q of TILES) if (inside(tileCol(q), p.p.x, p.p.z, .1) && q.top > y && q.y < p.y0 + .8) y = q.top;
    p.p.y = y;
    p.g.position.y = p.gy + y - p.y0;
  }
}
// whoever a tile came up through ends on top of it, not inside it, however slow the machine or whatever they were doing
function liftOut(q) {
  const c = tileCol(q), up = u => { if (u.pos.y < q.top - .55 && u.pos.y > q.y - .6 && inside(c, u.pos.x, u.pos.z, -.02)) { u.pos.y = q.top; if (u.vel && u.vel.y < 0) u.vel.y = 0; } };
  for (const e of ents.values()) if (e.local && !e.dead && !has(e, 'aloft')) up(e);
  for (const m of minions.values()) if (drives(m)) up(m);
}

// ---- what spells have laid on the floor: where each landed and what it looks like, for as long as any of it shows
// on: the tile it was put on, so that however wide it is, it comes back down with it
const LAID = [];
function layOn(sp, t, from) {
  if (!SHIFT.on || DRY.on) return;
  const L = live.slice(from).filter(q => Math.abs(q.o.position.y - t.y) < .6 && Math.hypot(q.o.position.x - t.x, q.o.position.z - t.z) < .7);
  LAID.push({ t, L, r: Math.max(sp.r || 0, sp.w ? sp.w / 2 : 0), on: tileAt(t), u: T + (sp.dur || sp.stay || 0) + (sp.delay || 0) + 3 });
}

// ---- can a tile go here? Returns where it would really go, or why it cannot: { x, y, z, h } or { no }
// o.least: the lowest it may be. o.level: how uneven the floor under it may be. o.over: it may be put where other tiles are
function tileSite(x, z, nearY, w, d, h, yaw = 0, o = {}) {
  const y = bareGround(x, z, nearY + 1.2), R = (d ? Math.max(w, d) : w) / 2, cs = Math.cos(yaw), sn = Math.sin(yaw), level = o.level || .7;
  const at = (a, b) => [x + a * cs + b * sn, z + b * cs - a * sn], hx = w * .4, hz = (d || w) * .4;
  if (y < -5 || (!o.over && Math.abs(y - nearY) > 1.3)) return { no: 'Only the arena floor can be shifted' };
  if (inHole(x, z) || W.bores.some(b => boreUp(b) && Math.hypot(b.p.x - x, b.p.z - z) < b.r + R)) return { no: 'There is a hole in the floor there' };
  if (boreBanned(v3(x, y, z), R)) return { no: 'Not on a spawn platform or by a flag' };
  if (W.pads.some(p => Math.hypot(p.p.x - x, p.p.z - z) < R + 1.3 && Math.abs(p.p.y - y) < 4)) return { no: 'Not on a jump pad' };
  if (DOORS.some(p => Math.hypot(p.p.x - x, p.p.z - z) < R + .9 && p.p.y > y - 1 && p.p.y < y + h + 2)) return { no: 'There is a door in the way' };
  if (hillOver({ x, y, z, w, d, h })) return { no: 'Not on the hill' };
  if (W.rot.some(c => c.tile ? c.tile.big && !o.over && inside(c, x, z, R) : c.y1 > y - .5 && c.y0 < y + h + PH && inside(c, x, z, R))) return { no: 'That floor is already moving' };
  let firm = 0;
  const under = d ? [[-hx, -hz], [hx, -hz], [-hx, hz], [hx, hz]] : [0, 1, 2, 3, 4, 5, 6, 7].map(i => [Math.cos(i * .785) * w * .4, Math.sin(i * .785) * w * .4]);
  for (const [a, b] of under) { const p = at(a, b); if (Math.abs(bareGround(p[0], p[1], y + level + .02) - y) < level) firm++; }
  if (firm < under.length * .7) return { no: 'The floor is too narrow there' };
  // room above: whoever stands on it needs to fit under whatever is over it
  for (const [a, b] of [[0, 0], ...under]) {
    const p = at(a, b);
    for (const c of colsAt(p[0], p[1])) if (c.y0 > y + .9 && c.y0 < y + h + PH + .25 && inside(c, p[0], p[1], .1)) h = c.y0 - y - PH - .25;
  }
  if (h < (o.least || .9)) return { no: 'There is not enough room above it' };
  return { x, y, z, h };
}
// the nearest square of the board to a spot, or the spot itself where the board does not fit
function boardSite(x, z, y, h, o = {}) {
  const S = SHIFT.S, i = Math.round(x / S), j = Math.round(z / S);
  let first = null;
  for (const [a, b] of [[i * S, j * S], [x, z], [x + .9, z], [x - .9, z], [x, z + .9], [x, z - .9]]) { const q = tileSite(a, b, y, S, S, h, 0, o); if (!q.no) return q; first = first || q; }
  return first;
}
function clearTiles() { for (const q of TILES.slice()) removeTile(q); LAID.length = 0; packsUp(); }
