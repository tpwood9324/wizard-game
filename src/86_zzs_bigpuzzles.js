// ============================================================ THE PUZZLEWRIGHT'S ULTIMATES, and what computer wizards make of her

// ---- The Great Cube. It hangs over nine squares of floor. Each twist picks a row of three, lights it up, and drops it
const SKY_UP = 16;
KIND.grandcube = (c, o, dir, t, R) => {
  const { sp, e } = c, f = flatDir(dir), yaw = Math.atan2(f.x, f.z), S = sp.cell * (1 + .05 * (c.rk - 1)), n = sp.twists, cube = new TwistCube(Math.floor(R() * 999), n), g = new THREE.Group(), cs = Math.cos(yaw), sn = Math.sin(yaw);
  const solvedAt = sp.delay + n * sp.beat, fall = solvedAt + .75, slamAt = fall + .3, D = slamAt + .7, low = SKY_UP - S, drop = (low - S / 2) / S;
  // which row each twist drops: across or away from her, never the same one twice running
  const rows = [];
  for (let i = 0; i < n; i++) { let q; do q = [R() < .5 ? 'x' : 'z', Math.floor(R() * 3) - 1]; while (rows.length && rows[i - 1][0] === q[0] && rows[i - 1][1] === q[1]); rows.push(q); }
  const at = i => sp.delay + i * sp.beat + sp.beat * .62;   // when row i hits the floor
  const spotOf = (x, z) => v3(t.x + (x * cs + z * sn) * S, t.y, t.z + (-x * sn + z * cs) * S);
  const warn = new THREE.InstancedMesh(tileGlow(), lkMat('pzWarnBig', () => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false })), 9), hit = [];
  warn.frustumCulled = false;
  warn.renderOrder = 11;
  g.add(cube.o);
  g.position.copy(t);
  g.rotation.y = yaw;
  _pq1.setFromAxisAngle(UPV, yaw);
  const qy = _pq1.clone(), gold = new THREE.Color(EL.puzzle.c2), blue = new THREE.Color(EL.puzzle.c);
  cube.o.scale.setScalar(S);
  sfx('greatcube', v3(t.x, t.y + 9, t.z), 2.2);
  if (!DRY.on) runeCircle(t, EL.puzzle.c, S * 1.9, D);
  let boomed = false, done = false;
  addLive(g, D, k => {
    const s = k * D, i = clamp(Math.floor((s - sp.delay) / sp.beat), -1, n - 1), b = i < 0 ? 0 : (s - sp.delay - i * sp.beat) / sp.beat, inn = easeOut(clamp(s / (sp.delay * .8), 0, 1)), last = clamp((s - fall) / (slamAt - fall), 0, 1), out = clamp((s - slamAt) / .7, 0, 1);
    const row = i >= 0 && s < solvedAt ? rows[i] : null, dn = row ? b < .62 ? Math.pow(clamp((b - .4) / .22, 0, 1), 2) : 1 - ss(b, .7, 1) : 0;
    cube.glow(+(s > solvedAt ? 1.1 + .3 * Math.round(Math.sin(T * 14)) : .5).toFixed(1));
    cube.o.position.y = SKY_UP - last * last * (low - S / 2);
    cube.set(i < 0 ? 0 : (i + clamp(b / .4, 0, 1)) / n, 1 + (1 - inn) * 2.2 + out * 1.5, (j, home, p, sc, q) => {
      if (row && dn > 0 && home.y === -1 && home[row[0]] === row[1]) p.y -= dn * drop;
      if (inn < 1) { p.y += (1 - inn) * (3 + j % 5); sc.setScalar(clamp(inn * 2.2 - (j % 7) * .12, .001, 1)); }
      if (out > 0) { p.y += out * 1.2 * (j % 3); sc.setScalar(Math.max(.001, 1 - out)); }
    });
    // the floor says what is coming: gold for the next row, and all nine at the end
    let w = 0;
    for (let x = -1; x < 2; x++) for (let z = -1; z < 2; z++) {
      let heat = 0;
      for (let j = 0; j < n; j++) { const l = at(j) - s; if (l > 0 && l < .62 && (rows[j][0] === 'x' ? x : z) === rows[j][1]) heat = Math.max(heat, .35 + .65 * (1 - l / .62)); }
      if (s > solvedAt && s < slamAt) heat = .4 + .6 * clamp((s - solvedAt) / (slamAt - solvedAt), 0, 1);
      const p = spotOf(x, z);
      warn.setMatrixAt(w, _cm.compose(_cp.set(p.x, t.y + .13, p.z), qy, _cs.setScalar(S * (out > 0 ? .0001 : 1))));
      warn.setColorAt(w++, _bc.copy(blue).multiplyScalar(.28).lerp(gold, heat).multiplyScalar(.4 + heat * 1.6));
    }
    warn.instanceMatrix.needsUpdate = warn.instanceColor.needsUpdate = true;
    for (let j = 0; j < n; j++) if (s >= at(j) && !hit[j]) { hit[j] = true; if (dtOk(s, at(j))) slamRow(rows[j]); }
    if (s >= solvedAt && !done) { done = true; sfx('cubedone', v3(t.x, t.y + 6, t.z), 2.4); }
    if (s >= slamAt && !boomed) { boomed = true; slamAll(); }
    holdLight(g, v3(t.x, t.y + 6, t.z), EL.puzzle.c, 60 * inn * (1 - out), 26);
  }, () => cube.dispose());
  addLive(warn, slamAt, () => { }, () => warn.dispose());
  const inBox = (u, f2) => { const x = u.pos.x - t.x, z = u.pos.z - t.z, lx = (x * cs - z * sn) / S, lz = (x * sn + z * cs) / S, r = (u.r || PR) / S; return u.pos.y < t.y + 5 && u.pos.y > t.y - 2.5 && f2(lx, lz, r); };
  const dtOk = (s, w) => s - w < .5;   // a machine that froze does not catch up on rows long gone
  function slamRow([ax, l]) {
    for (const q of [-1, 0, 1]) {
      const p = ax === 'x' ? spotOf(l, q) : spotOf(q, l);
      shock(p, S * .8, EL.puzzle.c2, .35);
      burst(v3(p.x, p.y + .3, p.z), 9, { spd: [3, 9], flat: .2, life: [.3, .7], s0: .35, s1: 1.2, tile: 2, c: [.6, .55, .7], a: .4, add: 0, drag: 2.5 });
      pzSpark(v3(p.x, p.y + .4, p.z), 12, 7);
    }
    const m = ax === 'x' ? spotOf(l, 0) : spotOf(0, l);
    sfx('blockland', m, 1.7, .7);
    shakeAt(m, .6, 45);
    if (c.own) for (const u of [...foes(e.team)]) if (inBox(u, (x, z, r) => Math.abs((ax === 'x' ? x : z) - l) < .5 + r && Math.abs(ax === 'x' ? z : x) < 1.5 + r)) ctxHurt(c, u, sp.dmg, { kb: away(u, m, 4, 6) });
  }
  function slamAll() {
    sfx('boom', t, 1.8);
    sfx('lineclear', t, 1.8, .7);
    shakeAt(t, 1.2, 60);
    shock(t, S * 2.4, EL.puzzle.c2, .7);
    shock(t, S * 1.7, EL.puzzle.c, .5);
    wave(v3(t.x, t.y + 1, t.z), 2, .7);
    flash(v3(t.x, t.y + 4, t.z), EL.puzzle.c2, 400, .6, 34);
    decal(t, S * 1.4, 'puzzle', 14);
    for (let x = -1; x < 2; x++) for (let z = -1; z < 2; z++) pzBits(v3().copy(spotOf(x, z)).setY(t.y + 1), 9, { spd: 10, up: 4, size: 1.8, dur: 1.8 });
    if (c.own) for (const u of [...foes(e.team)]) if (inBox(u, (x, z, r) => Math.max(Math.abs(x), Math.abs(z)) < 1.5 + r)) ctxHurt(c, u, sp.dmg2, { kb: away(u, t, 9, 9) });
  }
};

// ============================================================ THE LABYRINTH
// A wall between two squares is 'v x y' (on the left of square x) or 'h x y' (below square y). Everybody builds the same two mazes from the same number
const MAZES = [];
function drawMaze(R, n, sides) {
  const shut = new Set(), seen = new Set(), key = (x, y) => x + ',' + y;
  for (let x = 0; x <= n; x++) for (let y = 0; y < n; y++) { shut.add(`v ${x} ${y}`); shut.add(`h ${y} ${x}`); }
  const wall = (x, y, dx, dy) => dx ? `v ${x + (dx > 0 ? 1 : 0)} ${y}` : `h ${x} ${y + (dy > 0 ? 1 : 0)}`, ways = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const stack = [[Math.floor(R() * n), Math.floor(R() * n)]];
  seen.add(key(...stack[0]));
  while (stack.length) {
    const [x, y] = stack[stack.length - 1], L = ways.filter(([a, b]) => x + a >= 0 && y + b >= 0 && x + a < n && y + b < n && !seen.has(key(x + a, y + b)));
    if (!L.length) { stack.pop(); continue; }
    const [a, b] = L[Math.floor(R() * L.length)];
    shut.delete(wall(x, y, a, b));
    seen.add(key(x + a, y + b));
    stack.push([x + a, y + b]);
  }
  // a few extra openings, so there is more than one way through and dead ends are short
  for (let i = 0; i < n + 3; i++) { const x = 1 + Math.floor(R() * (n - 1)), y = Math.floor(R() * n); shut.delete(R() < .5 ? `v ${x} ${y}` : `h ${y} ${x}`); }
  const outs = sides.map(s => { const q = 1 + Math.floor(R() * (n - 2)), [x, y, a, b] = [[0, q, -1, 0], [n - 1, q, 1, 0], [q, 0, 0, -1], [q, n - 1, 0, 1]][s]; shut.delete(wall(x, y, a, b)); return { x, y, a, b }; });
  // how many steps each square is from a way out, for computer wizards
  const far = new Map(), Q0 = outs.map(q => [q.x, q.y]);
  Q0.forEach(q => far.set(key(...q), 0));
  while (Q0.length) { const [x, y] = Q0.shift(); for (const [a, b] of ways) { const k = key(x + a, y + b); if (x + a < 0 || y + b < 0 || x + a >= n || y + b >= n || far.has(k) || shut.has(wall(x, y, a, b))) continue; far.set(k, far.get(key(x, y)) + 1); Q0.push([x + a, y + b]); } }
  return { shut, outs, far, wall, ways, key };
}
const mazeMat = ours => lkMat('pzMaze' + ours, () => {
  const line = cvTex(256, 256, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#fff'; g.lineWidth = 7; const R = seeded(12); for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) { g.beginPath(); if (R() < .5) { g.moveTo(x * 32, y * 32); g.lineTo(x * 32 + 32, y * 32); } else { g.moveTo(x * 32, y * 32); g.lineTo(x * 32, y * 32 + 32); } g.stroke(); } });
  line.wrapS = line.wrapT = THREE.RepeatWrapping;
  return new THREE.MeshStandardMaterial(Object.assign({ color: '#4b3aa8', roughness: .4, emissive: new THREE.Color('#8f78ff'), emissiveMap: line, emissiveIntensity: .8 }, ours ? { transparent: true, opacity: .3, depthWrite: false } : {}));
});
KIND.labyrinth = (c, o, dir, t, R) => {
  const { sp, e } = c, n = sp.n, S = sp.cell, half = n * S / 2, dur = sp.dur + .4 * (c.rk - 1), flip = R() < .5, A = drawMaze(R, n, flip ? [0, 1] : [2, 3]), B = drawMaze(R, n, flip ? [2, 3] : [0, 1]), L = [], t0 = T, D = dur + .7, ours = !!me && me.team === e.team;
  const X = x => t.x - half + x * S, Z = y => t.z - half + y * S;
  for (const k of new Set([...A.shut, ...B.shut])) {
    const [d, x, y] = k.split(' '), v = d === 'v', px = v ? X(+x) : X(+x + .5), pz = v ? Z(+y + .5) : Z(+y), g = groundAt(px, pz, t.y + 1.6, .1);
    if (g < t.y - 2.5 || g < -5 || (!DRY.on && onSpawn(v3(px, g, pz)))) continue;
    L.push({ x: px, y: g, z: pz, v, a: A.shut.has(k), b: B.shut.has(k), late: Math.hypot(px - t.x, pz - t.z) * .02, col: null });
  }
  const m = new THREE.InstancedMesh(lkGeo('pzMazeW', () => new RoundedBoxGeometry(S + .26, sp.h + .4, .3, 1, .06).translate(0, (sp.h - .4) / 2, 0)), mazeMat(ours), Math.max(1, L.length)), qv = new THREE.Quaternion().setFromAxisAngle(UPV, Math.PI / 2), q0 = new THREE.Quaternion();
  m.frustumCulled = false;
  m.castShadow = !ours;
  m.receiveShadow = true;
  if (ours) m.renderOrder = 9;
  const M = { team: e.team, x0: X(0), z0: Z(0), S, n, A, B, y: t.y, u: T + dur, turnAt: T + sp.turn }, inside2 = u => u.pos.x > M.x0 && u.pos.z > M.z0 && u.pos.x < M.x0 + n * S && u.pos.z < M.z0 + n * S && Math.abs(u.pos.y - t.y) < 6;
  if (!DRY.on) MAZES.push(M);
  // a tall light over each way out. The first two go dark when the maze changes
  const lamps = [A, B].map((Z0, i) => { const g = new THREE.Group(); for (const q of Z0.outs) { const p = new THREE.Mesh(lkGeo('pzOut', () => new THREE.CylinderGeometry(.8, .8, 16, 20, 1, true).translate(0, 8, 0)), lkMat('pzOutM', () => { const k = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: WIND }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t;void main(){float b=.6+.4*sin(u.y*40.-t*9.);gl_FragColor=vec4(vec3(.35,1.,.6)*b*pow(1.-u.y,1.4)*.9,1.);}' }); return k; })); p.position.set(X(q.x + .5 + q.a * .75), t.y, Z(q.y + .5 + q.b * .75)); p.renderOrder = 14; g.add(p); } g.visible = !i; return g; });
  const holder = new THREE.Group();
  holder.add(m, ...lamps);
  sfx('mazerise', t, 2);
  shakeAt(t, .8, 50);
  runeCircle(t, EL.puzzle.c, half, 1.2);
  if (me && !DRY.on && me.team !== e.team && !me.dead && inside2(me)) ui.banner('The Labyrinth', 'Get to a green light before it closes', 2.4);
  const solidify = (q, until) => { if (DRY.on) return; q.col = Object.assign(q.v ? boxCol(q.x, q.y - .4, q.z, .3, sp.h + .4, S + .26) : boxCol(q.x, q.y - .4, q.z, S + .26, sp.h + .4, .3), { u: until, pass: e.team }); W.temp.push(q.col); };
  let turned2 = false, over = false, lastSec = 0;
  for (const q of L) if (q.a) solidify(q, q.b ? t0 + dur : t0 + sp.turn);
  addLive(holder, D, k => {
    const s = k * D, mid = clamp((s - sp.turn) / .55, 0, 1), end = clamp((s - dur) / .45, 0, 1), hurry2 = s > dur - 1.5 && s < dur;
    L.forEach((q, i) => {
      const up = easeOut(clamp((s - q.late) / sp.rise, 0, 1)), a = q.a ? up : 0, b = q.b ? 1 : 0, h = lerp(a, b, ss(mid, 0, 1)) * (1 - end * end), sq = end > 0 && end < 1 ? 1 : 0;
      const cx = lerp(q.x, t.x, sq * end * .35), cz = lerp(q.z, t.z, sq * end * .35);
      m.setMatrixAt(i, _cm.compose(_cp.set(cx, q.y - (1 - h) * (sp.h + .3), cz), q.v ? qv : q0, h > .004 ? _cs.set(1, 1, 1) : _cs.setScalar(.0001)));
      m.setColorAt(i, _bc.set(hurry2 && Math.sin(T * 16) > 0 ? '#ff6a6a' : mid > 0 && mid < 1 && q.a !== q.b ? '#ffe28a' : '#ffffff'));
    });
    m.count = L.length;
    if (L.length) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
    lamps[0].visible = s < sp.turn && s > .3;
    lamps[1].visible = s >= sp.turn && s < dur;
    if (s >= sp.turn && !turned2) {
      turned2 = true;
      sfx('mazeturn', t, 1.8);
      shakeAt(t, .6, 45);
      if (me && me.team !== e.team && !me.dead && inside2(me)) ui.banner('', 'The maze has changed', 1.5);
      for (const q of L) { if (q.a === q.b) continue; burst(v3(q.x, q.y + .2, q.z), 4, { spd: [1, 4], life: [.4, .8], s0: .3, s1: 1, tile: 2, c: [.5, .42, .7], a: .35, add: 0, up: 1 }); if (q.b) solidify(q, t0 + dur); }
      for (const u of ents.values()) if (u.local && !u.dead && u.team !== e.team) pushOut(u.pos, PR, u.pos.y + .1, u.pos.y + PH);
    }
    const sec = Math.ceil(dur - s);
    if (sec !== lastSec && sec <= 3 && sec > 0) { lastSec = sec; sfx('tock', t, 1.4, 1 + (3 - sec) * .15); }
    if (s >= dur && !over) {
      over = true;
      sfx('mazeshut', t, 2);
      shakeAt(t, 1, 55);
      shock(t, half * 1.2, EL.puzzle.c, .7);
      flash(v3(t.x, t.y + 3, t.z), EL.puzzle.c, 260, .5, 30);
      if (c.own) for (const u of [...foes(e.team)]) if (inside2(u)) { fxImpact('puzzle', midOf(u), 2, true); ctxHurt(c, u, sp.dmg, { kb: v3(0, 10, 0) }); }
    }
  }, () => { m.dispose(); const i = MAZES.indexOf(M); if (i >= 0) MAZES.splice(i, 1); });
  if (!DRY.on) for (const u of ents.values()) if (u.local && !u.dead && u.team !== e.team) pushOut(u.pos, PR, u.pos.y + .1, u.pos.y + PH);
};
ON_CLEAR.push(() => { MAZES.length = 0; });

// ============================================================ COMPUTER WIZARDS
// what they do about her puzzles. Better ones know more answers. Returns a direction to walk in, or nothing
function puzzleBot(e, D, mx, mz) {
  const to = p => { const x = p.x - e.pos.x, z = p.z - e.pos.z, l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
  if (isPuzzle(e)) {
    const z = e.pz;
    if (!z || !z.at || T - z.t < D.react + .35) return [0, 0];
    let b = null, bd = 99;
    for (let i = 1; i < 4; i++) if (!z.got[i]) { const d = z.at[i].distanceTo(e.pos); if (d < bd) { bd = d; b = z.at[i]; } }
    return b ? to(b) : [0, 0];
  }
  const q = e.rid;
  if (q && q.at && !q.over) {
    if (q.knows === undefined) q.knows = Math.random() < D.spell * .9;
    if (q.knows && T - q.t > D.react * 2 + .3) return to(q.at[q.right]);
    // otherwise they at least keep off all three
    for (const p of q.at) if (Math.hypot(p.x - e.pos.x, p.z - e.pos.z) < PLATE_R + .7) { const [x, y] = to(p); return [-x, -y]; }
  }
  for (const M of MAZES) {
    const x = (e.pos.x - M.x0) / M.S, y = (e.pos.z - M.z0) / M.S, i = Math.floor(x), j = Math.floor(y);
    if (M.team === e.team || T > M.u || Math.abs(e.pos.y - M.y) > 3 || i < 0 || j < 0 || i >= M.n || j >= M.n) continue;
    const Z = T > M.turnAt ? M.B : M.A, at = (a, b) => v3(M.x0 + (a + .5) * M.S, 0, M.z0 + (b + .5) * M.S), out = Z.outs.find(o => o.x === i && o.y === j);
    if (out) return to(at(i + out.a, j + out.b));
    let best = null, bf = Z.far.get(Z.key(i, j)) ?? 99;
    for (const [a, b] of Z.ways) { const f = Z.far.get(Z.key(i + a, j + b)); if (f !== undefined && f < bf && !Z.shut.has(Z.wall(i, j, a, b))) { bf = f; best = [a, b]; } }
    if (!best) continue;
    // stay in the middle of the passage, or the corners catch them
    const c = at(i, j), n = at(i + best[0], j + best[1]), off = best[0] ? Math.abs(e.pos.z - c.z) : Math.abs(e.pos.x - c.x);
    return off > .55 ? to(c) : to(n);
  }
  return null;
}
Object.assign(BOT_USE, {
  tangram: () => true,
  dominoes: (e, t, s, dist) => dist < 9 && Math.hypot(e.vel.x || 0, e.vel.z || 0) > 3,
  blockdrop: (e, t, s, dist) => dist < 28,
  quarterturn: (e, t, s, dist, low) => dist < s.r * .8 || (low && shots.some(q => q.team !== e.team && q.p.distanceTo(e.pos) < s.r)),
  jigwall: (e, t, s, dist, low) => low && dist > 7,
  knightmove: (e, t, s, dist, low) => (dist > 6 && dist < 13 && Math.random() < .5) || (low && dist < 6),
  stepstones: (e, t, s, dist) => dist > 16 && Math.random() < .1,
  grandcube: (e, t, s, dist) => dist < 30,
  labyrinth: (e, t, s, dist) => dist < 24
});
for (const k of ['blockdrop', 'grandcube', 'labyrinth']) { GROUNDED.add(k); PLACED.add(k); THROUGH.add(k); }

addLayers({
  greatcube: [['o', 1.3, 'sawtooth', 49, 98, 0, .5], ['o', 1.3, 'sine', 98, 196, 0, .7], ['n', 1.2, 'bandpass', 500, 2600, 1.2, .9], ...[.3, .5, .68, .84, .98].map(a => ['n', .05, 'bandpass', 1500, 1000, 3, 1.4, a])],
  mazerise: [['n', 1.1, 'lowpass', 500, 130, 1.4, 1.8], ['o', 1, 'sawtooth', 44, 66, 0, .6], ['o', .5, 'sine', 90, 45, 0, 1.2]],
  mazeturn: [['n', .6, 'lowpass', 800, 160, 1.4, 1.6], ['n', .06, 'bandpass', 1600, 1000, 3, 1.4, .5], ['o', .5, 'sawtooth', 66, 49, 0, .5]],
  mazeshut: [['n', .5, 'lowpass', 1700, 80, 1, 2], ['o', .6, 'sine', 120, 30, 0, 1.6], ['n', .08, 'bandpass', 1300, 700, 2, 1.4]]
}, { greatcube: -10, mazerise: -10, mazeturn: -12, mazeshut: -9 });
