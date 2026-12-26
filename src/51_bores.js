// ============================================================ HOLES BLASTED IN THE MAP. They go through walls, floors and platforms, and heal up after a while
// A hole has a mouth (p), an axis into the stone (ax), a radius (r) and a depth (D). Upright ones are round shafts. Level ones are
// tunnels, tall enough to walk through. Everything that asks about the map asks here too: feet, bodies, sight, shots and the shader that
// draws the stone. A hole heals from its far end toward its mouth, so whoever is inside gets carried or pushed back out.
// Only still scenery can be cut. Lifts, ferries and walls that spells have raised cannot
const BORE = { max: 6, open: .2, heal: 1.8, fit: .92, front: .8 };
const _bn = v3(), _bp = v3();
const boreR = b => T < b.t0 || T >= b.u ? 0 : b.r * (1 - Math.pow(1 - clamp((T - b.t0) / BORE.open, 0, 1), 3));
const boreD = b => b.D * clamp((b.u - T) / BORE.heal, 0, 1);
const boreUp = b => Math.abs(b.ax.y) > .5;
// how far the ragged edge is out at angle a, u metres in. The same sum as boreAt in 30_tex.js
const boreEdge = (a, u, s) => 1 + .05 * Math.sin(5 * a + s) + .035 * Math.sin(9 * a - 2 * s + u * 1.3) + .02 * Math.sin(17 * a + u * 3 + s);
// how far across a tunnel a point is, and how far along
const boreAcross = (b, x, z) => (x - b.p.x) * b.ax.z - (z - b.p.z) * b.ax.x;
const boreAlong = (b, x, y, z) => (x - b.p.x) * b.ax.x + (y - b.p.y) * b.ax.y + (z - b.p.z) * b.ax.z;

// is this point in open air because of hole b? m keeps it that far from the sides
function inBore(b, x, y, z, m = 0) {
  const r = boreR(b) * BORE.fit - m;
  if (r <= 0) return false;
  const u = boreAlong(b, x, y, z);
  if (u < -BORE.front || u > boreD(b)) return false;
  if (boreUp(b)) return Math.hypot(x - b.p.x, z - b.p.z) < r;
  return Math.abs(boreAcross(b, x, z)) < r && Math.abs(y - b.p.y) < boreR(b) - m;
}
// the heights hole b takes away above one spot on the ground, or null
function boreSpan(b, x, z, m = .1) {
  const r = boreR(b);
  if (r <= 0) return null;
  if (boreUp(b)) {
    if (Math.hypot(x - b.p.x, z - b.p.z) > r * BORE.fit - m) return null;
    return b.ax.y < 0 ? [b.p.y - boreD(b), b.p.y + BORE.front] : [b.p.y - BORE.front, b.p.y + boreD(b)];
  }
  const u = boreAlong(b, x, b.p.y, z);
  if (u < -BORE.front || u > boreD(b) || Math.abs(boreAcross(b, x, z)) > r * BORE.fit - m) return null;
  return [b.p.y - r, b.p.y + r];
}
// the highest solid top of collider c at (x, z) that is no higher than top, holes included
function boredTop(c, x, z, top) {
  const cuts = [], tops = [c.y1];
  for (const b of W.bores) {
    const s = boreSpan(b, x, z);
    if (!s) continue;
    cuts.push(s);
    if (s[0] > c.y0 + .05 && s[0] < c.y1) tops.push(s[0]);
  }
  let best = -99;
  for (const h of tops) if (h <= top && h > best && !cuts.some(s => h - .02 > s[0] && h - .02 < s[1])) best = h;
  return best;
}
const stillAt = (x, y, z) => { for (const c of colsAt(x, z)) if (y > c.y0 && y < c.y1 && inside(c, x, z, 0) && !(c.floor && inHole(x, z))) return c; return null; };

// a body standing where collider c would be. 0: no hole here, push it out as usual. 1: it fits in a hole. 2: it was moved to fit
function throughBore(p, R, y0, y1, c) {
  for (const b of W.bores) {
    const r = boreR(b), w = r * BORE.fit, dx = p.x - b.p.x, dz = p.z - b.p.z;
    if (w < R * .5) continue;
    if (boreUp(b)) {
      const hi = b.ax.y < 0 ? b.p.y + BORE.front : b.p.y + boreD(b), L = Math.hypot(dx, dz);
      if (c.y1 > hi + .05 || L >= w) continue;
      const most = Math.max(.05, w - R);
      if (L <= most) return 1;
      p.x = b.p.x + dx / L * most;
      p.z = b.p.z + dz / L * most;
      return 2;
    }
    if (y0 < b.p.y - r - .1 || y1 > b.p.y + r + .25) continue;
    const u = boreAlong(b, p.x, b.p.y, p.z), l = boreAcross(b, p.x, p.z), d = boreD(b);
    if (u < -BORE.front - R || u > d + .3 || Math.abs(l) >= w) continue;
    let nl = clamp(l, R - w, w - R), nu = u;
    if (w < R) nl = 0;
    if (u > d - R && inside(c, p.x + b.ax.x * R, p.z + b.ax.z * R, 0)) nu = d - R;   // the end of it, or the stone growing back
    if (nl === l && nu === u) return 1;
    p.x = b.p.x + b.ax.x * nu + b.ax.z * nl;
    p.z = b.p.z + b.ax.z * nu - b.ax.x * nl;
    return 2;
  }
  return 0;
}
// would a head at the top of this jump hit the roof of a tunnel?
function boreRoof(p, up) {
  for (const b of W.bores) {
    if (boreUp(b) || !inBore(b, p.x, b.p.y, p.z)) continue;
    const roof = b.p.y + boreR(b) - .1, head = p.y + PH;
    if (head < roof + .3 && head + up > roof && stillAt(p.x, roof + .2, p.z)) return true;
  }
  return false;
}
// a line that reaches stone at t0: follows it on through any holes. Gives where it really hits (over 1: it never does) and leaves the slope in _bn
function boreRay(a, dx, dy, dz, t0, t1, rad) {
  const L = Math.hypot(dx, dy, dz) || 1e-6, m = Math.min(rad, .45) * .6, step = .1 / L;
  const at = t => { for (const b of W.bores) if (inBore(b, a.x + dx * t, a.y + dy * t, a.z + dz * t, m)) return b; return null; };
  let t = t0 + 1e-4, b = at(t), last = null;
  if (!b) return t0;
  while (b) { last = b; t += step; if (t > t1) return 2; b = at(t); }
  const x = a.x + dx * t, y = a.y + dy * t, z = a.z + dz * t, u = boreAlong(last, x, y, z);
  if (u > boreD(last) - .02) _bn.copy(last.ax).negate();
  else if (boreUp(last)) _bn.set(last.p.x - x, 0, last.p.z - z).normalize();
  else if (Math.abs(y - last.p.y) > boreR(last) - m - .12) _bn.set(0, y < last.p.y ? 1 : -1, 0);
  else { const s = -Math.sign(boreAcross(last, x, z)); _bn.set(last.ax.z * s, 0, -last.ax.x * s); }
  return Math.max(t0 + 1e-5, t - step);
}
// a drop with nothing under it, for computer wizards. near: how close counts
const shaftNear = (p, near) => W.bores.find(b => boreUp(b) && b.ax.y < 0 && T < b.u && b.p.y < p.y + 1.5 && Math.hypot(p.x - b.p.x, p.z - b.p.z) < b.r + near);

// ---- what it looks like
const boreRock = () => { const col = new THREE.Color(MAPS[W.map].rock).multiplyScalar(.62), m = pbr('rock', col, { side: THREE.DoubleSide, vertexColors: true, flatShading: true, emissive: '#ff5a10', emissiveIntensity: 0, emissiveMap: glowTex() }); m.own = true; return m; };
// the inside of the hole. Only the parts with stone behind them are kept, so it fits whatever it went through
function boreLining(b) {
  const across = 46, rows = Math.max(3, Math.ceil(b.D / .2)), R = seeded(Math.round(b.s * 97) + 5), up = boreUp(b), pos = [], uv = [], col = [], idx = [], at = [], jag = Array.from({ length: (rows + 1) * across }, () => R());
  const point = (a, u, r) => {
    let n = r * boreEdge(a, u, b.s), l = Math.cos(a), v = Math.sin(a);
    if (!up) n /= Math.pow(Math.pow(Math.abs(l), 3.5) + Math.pow(Math.abs(v), 3.5), 1 / 3.5);
    l *= n; v *= n;
    return up ? v3(b.p.x + l, b.p.y + b.ax.y * u, b.p.z + v) : v3(b.p.x + b.ax.x * u + b.ax.z * l, clamp(b.p.y + v, b.p.y - b.r + .03, b.p.y + b.r + .04), b.p.z + b.ax.z * u - b.ax.x * l);
  };
  // the shape has to be measured with every hole shut, this one included
  const holes = W.bores;
  W.bores = [];
  for (let i = 0; i <= rows; i++) {
    const u = i / rows * b.D;
    for (let j = 0; j <= across; j++) {
      const a = (j % across) / across * Math.PI * 2, k = jag[i * across + j % across], flat = !up && Math.abs(Math.sin(a)) > .6, q = point(a, u, b.r + (flat ? .02 : .3) * k * Math.min(1, u * 2.5)), o = point(a, u, b.r + .28), dark = lerp(1, .32, Math.min(1, u / 3)) * lerp(.25, 1, Math.min(1, u * .9 + .2)) * (.75 + .5 * k) * (b.dark ? 1 - Math.min(1, u / (b.thick * .75)) : 1);
      pos.push(q.x - b.p.x, q.y - b.p.y, q.z - b.p.z);
      uv.push(j / across * 3, u * .32);
      col.push(dark, dark, dark);
      at.push(!!stillAt(o.x, o.y, o.z));
    }
  }
  W.bores = holes;
  for (let i = 0; i < rows; i++) for (let j = 0; j < across; j++) {
    const p = i * (across + 1) + j, q = p + across + 1;
    if ((at[p] ? 1 : 0) + (at[p + 1] ? 1 : 0) + (at[q] ? 1 : 0) + (at[q + 1] ? 1 : 0) < 2) continue;
    idx.push(p, q, p + 1, q, q + 1, p + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.own = true;
  return g;
}
// the lump of stone at the far end: it closes a hole that stops inside a wall, and it is what grows back
function borePlug(b) {
  const n = 7, across = 30, R = seeded(Math.round(b.s * 31) + 2), up = boreUp(b), pos = [], uv = [], col = [], idx = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= across; j++) {
    const a = (j % across) / across * Math.PI * 2, k = i / n;
    let r = b.r * k * 1.06 * (i === n ? 1.06 : 1), l = Math.cos(a), v = Math.sin(a);
    if (!up) r /= Math.pow(Math.pow(Math.abs(l), 3.5) + Math.pow(Math.abs(v), 3.5), 1 / 3.5);
    const bump = i === n ? 0 : (Math.sin(a * 3 + i * 2 + b.s) * .1 + Math.sin(a * 7 - i) * .06) * Math.min(1, i) - .12 * (1 - k * k), c = .5 + .3 * R();
    l *= r; v *= r;
    if (up) pos.push(l, b.ax.y * bump, v); else pos.push(b.ax.x * bump + b.ax.z * l, v, b.ax.z * bump - b.ax.x * l);
    uv.push(.5 + l * .3, .5 + v * .3);
    col.push(c, c, c);
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < across; j++) { const p = i * (across + 1) + j, q = p + across + 1; idx.push(p, q, p + 1, q, q + 1, p + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.own = true;
  return g;
}
// broken stone round the mouth, and round the way out if there is one. It is drawn back in as the hole heals
function boreRubble(b) {
  const ends = b.through ? [0, b.D - BORE.front] : [0], per = Q ? 15 : 9, L = [], R = seeded(Math.round(b.s * 53) + 9), up = boreUp(b);
  const o = new THREE.InstancedMesh(G.rock[1], lkMat('boreRub', () => pbr('rock', '#8d7f74', { flatShading: true })), ends.length * per), M = new THREE.Matrix4(), E = new THREE.Euler(), q = new THREE.Quaternion(), c = v3(), s = v3();
  o.frustumCulled = false;
  o.castShadow = o.receiveShadow = true;
  ends.forEach((u, e) => {
    if (up && u) return;
    for (let i = 0; i < per; i++) {
      const a = i / per * 6.283 + R() * .4, r = b.r * (1.04 + R() * .3), size = (.09 + R() * R() * .3) * Math.min(1.3, b.r * .5), out = (e ? 1 : -1) * (.05 + R() * .7);
      let x, y, z;
      if (up) { x = b.p.x + Math.cos(a) * r; y = b.p.y; z = b.p.z + Math.sin(a) * r; }
      else { const l = (R() - .5) * 2.4 * b.r, d = u + out * 1.6; x = b.p.x + b.ax.x * d + b.ax.z * l; z = b.p.z + b.ax.z * d - b.ax.x * l; y = b.p.y; }
      const g = up && b.ax.y > 0 ? b.p.y : groundAt(x, z, b.p.y + .4, .05);
      if (g < b.p.y - b.r - 1.2) continue;
      L.push({ x, y: g + size * .35, z, size, a: R() * 6, b: R() * 6 });
    }
  });
  o.count = L.length;
  o.put = k => { L.forEach((w, i) => { c.set(lerp(b.p.x, w.x, k), lerp(b.p.y, w.y, k) + Math.sin(k * 3.14) * .5, lerp(b.p.z, w.z, k)); s.setScalar(Math.max(.001, w.size * Math.min(1, k * 1.6))); o.setMatrixAt(i, M.compose(c, q.setFromEuler(E.set(w.a + k * 5, w.b, w.a * 2 + k * 3)), s)); }); o.instanceMatrix.needsUpdate = true; };
  o.put(0);
  return o;
}

// ---- making one
// The platform a team appears on, or anywhere within 6 m of a spot where they do: no holes there and no traps, so nobody is killed as they come back
function onSpawn(p) {
  if (havenAt(p, 1.5) || onRoof(p)) return true;
  for (const s of [...W.spawns[0], ...W.spawns[1]]) {
    if (Math.hypot(s.x - p.x, s.z - p.z) < 6 && Math.abs(s.y - p.y) < 6) return true;
    for (const c of colsAt(s.x, s.z)) if (!c.floor && c.br < 24 && Math.abs(c.y1 - s.y) < .3 && inside(c, s.x, s.z, 0) && inside(c, p.x, p.z, .3) && p.y > c.y0 - .3 && p.y < c.y1 + 1.5) return true;
  }
  return false;
}
const boreBanned = (p, r) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([x, z]) => onSpawn(v3(p.x + x, p.y, p.z + z))) || W.bases.some(s => s && Math.hypot(s.x - p.x, s.z - p.z) < r + 4 && Math.abs(s.y - p.y) < 6);
// what the caster of a trap hears about it. They can try again at once
function noTrapHere(c) {
  const { e, sp } = c;
  if (e === me) { ui.banner('', 'No traps on a spawn platform', 1.4); sfx('no'); }
  if (c.own) for (const k in SLOTS) if (e.build.slots[k] === sp.id) e.cd[k] = Math.min(e.cd[k] || 0, T + .6);
}
// p: where on the surface, n: which way that surface faces, deep: the most stone it can go through, dur: seconds before it starts to heal.
// Worked out from the arena alone, so every machine cuts the same hole. Returns null where there is nothing to cut
function openBore(p, n, r, deep, dur, force) {
  const ax = Math.abs(n.y) > .5 ? v3(0, n.y > 0 ? -1 : 1, 0) : v3(-n.x, 0, -n.z).normalize(), m = p.clone(), level = ax.y === 0;
  if (!force && boreBanned(p, r)) return null;
  if (level) { const g = groundAt(p.x - ax.x * .6, p.z - ax.z * .6, p.y + .3, .1); if (g > -5 && p.y - g < r * 2) m.y = g + r; }   // low enough to walk into
  const was = W.bores;
  W.bores = [];
  let D = 0;
  const solid = d => stillAt(p.x + ax.x * d, p.y + ax.y * d, p.z + ax.z * d);
  while (D < deep && solid(D + .06)) D += .1;
  W.bores = was;
  if (D < .15) return null;
  const through = D < deep, b = { p: m, ax, r, D: D + (through ? .6 : 0), thick: D, through, t0: T, u: T + dur + BORE.heal, s: Math.abs(p.x * 1.7 + p.z * 2.3 + p.y) % 6.28 };
  const L = W.bores.filter(q => q.u > T + BORE.heal);
  if (L.length >= BORE.max - 1) L[0].u = T + BORE.heal;   // too many: the oldest starts to heal early
  while (W.bores.length >= BORE.max) W.bores.shift();
  W.bores.push(b);
  for (const q of DEC.list) if (q.t > 0 && q.o.position.distanceTo(p) < r + q.o.scale.x * .7) { q.t = 0; q.o.visible = false; }   // marks on ground that is gone
  b.dark = through && ax.y < 0 && groundAt(p.x, p.z, p.y - D - .05, 0) < -5;   // it goes out through the bottom of the map, so it is made to look bottomless
  if (!DRY.on) showBore(b);
  return b;
}
function showBore(b) {
  const mat = boreRock(), grp = new THREE.Group(), hole = new THREE.Mesh(boreLining(b), mat), plug = new THREE.Mesh(borePlug(b), mat), rub = boreRubble(b), life = b.u - T, up = boreUp(b);
  hole.receiveShadow = plug.receiveShadow = true;
  hole.position.copy(b.p);
  grp.add(hole, plug, rub);
  const end = b.dark ? voidFloor() : null;
  if (end) { end.position.set(b.p.x, b.p.y - b.thick * .97, b.p.z); grp.add(end); }
  let healing = false;
  addLive(grp, life, (k, dt) => {
    const s = T - b.t0, d = boreD(b), h = clamp((b.u - T) / BORE.heal, 0, 1), open = boreR(b) / b.r;
    hole.scale.set(up ? Math.max(.01, open) : 1, 1, up ? Math.max(.01, open) : 1);
    hole.visible = open > .5;
    if (end) end.scale.set((b.r + .3) * Math.max(.01, open), 1, (b.r + .3) * Math.max(.01, open));
    mat.emissiveIntensity = 3.2 * Math.pow(clamp(1 - s / 3.4, 0, 1), 2);
    plug.position.copy(b.p).addScaledVector(b.ax, d);
    plug.visible = !b.through || (h < 1 && d < b.thick + .1);
    rub.put(h < 1 ? h : 1 - Math.pow(1 - clamp(s / .45, 0, 1), 2));
    if (h >= 1) { if (s < 3 && Math.random() < dt * 22 * (1 - s / 3)) { const a = rnd(6.283), q = b.r * rnd(.6, 1); P(b.p.x + (up ? Math.cos(a) * q : b.ax.z * Math.cos(a) * q), b.p.y + (up ? 0 : Math.sin(a) * q), b.p.z + (up ? Math.sin(a) * q : -b.ax.x * Math.cos(a) * q), rnd(-.2, .2), rnd(.5, 1.4), rnd(-.2, .2), rnd(.8, 1.6), .35, 1.2, 2, [.12, .1, .09], .4, { add: 0, fin: .2 }); } return; }
    if (!healing) { healing = true; sfx('stonegrow', b.p, 1.4); }
    shakeAt(b.p, dt * .8, 16);
    if (Math.random() < dt * 60) { const a = rnd(6.283), q = b.r * rnd(.3, 1), x = up ? Math.cos(a) * q : b.ax.z * Math.cos(a) * q, y = up ? 0 : Math.sin(a) * q, z = up ? Math.sin(a) * q : -b.ax.x * Math.cos(a) * q, w = b.p.clone().addScaledVector(b.ax, d - .1); P(w.x + x, w.y + y, w.z + z, -b.ax.x * 2 + rnd(-1, 1), -b.ax.y * 2 + rnd(-.5, 1.5), -b.ax.z * 2 + rnd(-1, 1), rnd(.5, 1), .12, .06, 10, [.4, .34, .29], 1, { add: 0, grav: 8, spin: 6 }); }
  }, () => {
    if (!healing || T < b.u - .1) return;   // cleared away early
    rub.dispose();
    burst(b.p, 16, { spd: [1, 3], rad: b.r * .8, flat: up ? .2 : 1, life: [.5, 1], s0: .4, s1: 1.2, tile: 2, c: [.38, .32, .27], a: .4, add: 0, drag: 2.5 });
    sfx('stoneshut', b.p, 1.2);
  });
}
// every frame: forget the healed ones, and tell the shader about the rest
function stepBores() {
  if (W.bores.length) W.bores = W.bores.filter(b => b.u > T);
  for (let i = 0; i < BORE.max; i++) {
    const b = W.bores[i], A = WEATHER.uBA.value[i];
    if (!b) { A.w = 0; continue; }
    A.set(b.p.x, b.p.y, b.p.z, boreR(b));
    WEATHER.uBB.value[i].set(b.ax.x, b.ax.y, b.ax.z, boreD(b));
    WEATHER.uBC.value[i].set(Math.pow(clamp(1 - (T - b.t0) / 3.4, 0, 1), 2), b.s);
  }
}
