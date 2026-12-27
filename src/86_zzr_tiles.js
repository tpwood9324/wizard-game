// ============================================================ THE PUZZLEWRIGHT'S DEFENCES AND MOVEMENT

// ---- Quarter Turn: the floor round her turns like the face of a cube, and takes everybody on it along
const slabGeo = () => lkGeo('pzSlab', () => new RoundedBoxGeometry(.95, .16, .95, 2, .05));
KIND.quarterturn = c => {
  const { sp, e } = c, p = e.pos.clone(), r = sp.r * (1 + .05 * (c.rk - 1)), S = r * 1.42 / 3, D = .22 + sp.turn + .4, g = new THREE.Group(), slabs = [], on = [], y0 = e.yaw;
  p.y = groundY(p.x, p.z, p.y);
  for (let i = 0; i < 9; i++) { const o = new THREE.Mesh(slabGeo(), pzSlab([0, 3, 1, 4, 2, 5, 3, 1, 0][i])); o.scale.set(S, 1, S); o.position.set((i % 3 - 1) * S, 0, (Math.floor(i / 3) - 1) * S); o.castShadow = o.receiveShadow = true; g.add(o); slabs.push(o); }
  g.position.copy(p);
  sfx('quarterturn', p, 1.5);
  shakeAt(p, .5, 30);
  shock(p, r * 1.1, EL.puzzle.c, .5);
  wave(v3(p.x, p.y + 1, p.z), 1, .5);
  decal(p, r * .7, 'puzzle', 9);
  const turnAt = s => ss(clamp((s - .12) / sp.turn, 0, 1), 0, 1) * Math.PI / 2;
  addLive(g, D, k => {
    const s = k * D, up = easeOut(clamp(s / .12, 0, 1)), out = clamp((s - .12 - sp.turn - .1) / .3, 0, 1);
    g.rotation.y = y0 + turnAt(s);
    g.position.y = p.y - .1 + up * .16 - out * .3;
    slabs.forEach((o, i) => { o.scale.set(S * (1 - out * .6), 1, S * (1 - out * .6)); o.position.y = Math.sin(clamp(s / .5, 0, 1) * Math.PI) * .12 * (i % 2); });
    if (s < .12 + sp.turn) for (let i = 0; i < 4; i++) { const a = rnd(6.283); P(p.x + Math.cos(a) * r, p.y + rnd(.1, 1.6), p.z + Math.sin(a) * r, Math.sin(a) * -11, rnd(0, 1), Math.cos(a) * 11, .3, .1, .02, 1, pzCol(), 1, { hdr: 3, str: .1 }); }
  });
  if (DRY.on) return;
  for (const u of foes(e.team)) if (Math.hypot(u.pos.x - p.x, u.pos.z - p.z) < r + (u.r || PR) && Math.abs(u.pos.y - p.y) < 3 && !(u.minion ? UNIT[u.kind].fixed : tooBig(u))) on.push(u);
  if (c.own) for (const u of on) { fxImpact('puzzle', midOf(u), .8); ctxHurt(c, u, sp.dmg, {}); }
  zones.push({ c, custom: true, t: 0, a: 0, step(dt) {
    this.t += dt;
    const a = turnAt(this.t), da = a - this.a, cs = Math.cos(da), sn = Math.sin(da);
    this.a = a;
    if (da > 0) {
      for (const u of on) {
        if (!alive(u) || !(u.minion ? drives(u) : u.local) || has(u, 'safe')) continue;
        const x = u.pos.x - p.x, z = u.pos.z - p.z, q = { x: p.x + x * cs + z * sn, z: p.z - x * sn + z * cs };
        pushOut(q, u.r || PR, u.pos.y + STEP, u.pos.y + PH);
        if (Math.hypot(q.x - u.pos.x, q.z - u.pos.z) > 3) continue;
        u.pos.x = q.x;
        u.pos.z = q.z;
        if (u.vel && !u.minion) { u.vel.x = u.vel.z = 0; u.dash = null; }
      }
      for (const s of shots) if (s.team !== e.team && Math.hypot(s.p.x - p.x, s.p.z - p.z) < r && Math.abs(s.p.y - p.y) < 5) { s.v.applyAxisAngle(UPV, da); s.home = 0; s.prey = null; }
    }
    return this.t < .12 + sp.turn;
  } });
};

// ---- Puzzle Box: twelve bars that only fit together one way
const barGeo = () => lkGeo('pzBar', () => { const a = new RoundedBoxGeometry(.34, 2.1, .34, 2, .04), b = new RoundedBoxGeometry(.36, .1, .36, 1, .02); return mergeGeometries([a, b.clone().translate(0, .82, 0), b.clone().translate(0, -.82, 0)].map(g => g.index ? g.toNonIndexed() : g)); });
// where each bar ends up, and which way it points: 0 across, 1 upright, 2 front to back
const BARS = [0, 1, 2].flatMap(k => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [k, a, b]));
CAST_FX.puzzlebox = c => {
  const { sp, e } = c, g = new THREE.Group(), L = BARS.map((_, i) => { const o = new THREE.Mesh(barGeo(), i % 3 === 1 ? pzPaint(i % 2 ? 1 : 4) : pzWood()); o.castShadow = true; g.add(o); return o; }), D = sp.dur + .3, set = .5;
  let shut = false, gone = 0;
  sfx('boxlock', e.pos, 1.2);
  addLive(g, D, (k, dt) => {
    const s = k * D, mine = seeFp(e), held = e.shieldU > T && e.shield > 0 && !e.dead;
    if (s > .1 && dt && !held && !gone) { gone = s; pzBits(midOf(e), 8, { spd: 6 }); }
    const out = gone ? easeOut(clamp((s - gone) / .3, 0, 1)) : 0;
    if (gone && s - gone > .3) { g.visible = false; return; }
    if (s > set && !shut) { shut = true; sfx('jigfit', e.pos, 1.1, .7); }
    if (mine) {
      // in first person they lock in a frame round the view, then slide out past its edges
      g.position.set(0, 0, 0);
      g.rotation.set(0, 0, 0);
      const away2 = ss(s, .8, 1.2);
      g.visible = away2 < 1;
      L.forEach((o, i) => { const f = easeOut(clamp((s - i * .025) / .35, 0, 1)), a = i / 12 * 6.283, q = lerp(3, .95, f) + away2 * 2; o.position.set(Math.cos(a) * q * 1.25, Math.sin(a) * q, -2).applyMatrix4(camera.matrixWorld); o.quaternion.copy(camera.quaternion).multiply(_pq2.setFromAxisAngle(_mkA, a)); o.scale.setScalar(.36); });
      return;
    }
    g.visible = e.model.root.visible !== false || e === me;
    g.position.copy(e.model.root.position);
    g.position.y += 1.05;
    g.rotation.y = T * .5;
    L.forEach((o, i) => {
      const [ax, a, b] = BARS[i], f = easeOut(clamp((s - i * .03) / .32, 0, 1)), w = lerp(2.6, .74, f) + out * 1.6, h = lerp(2.6, 1.02, f) + out * 1.6;
      o.rotation.set(ax === 2 ? Math.PI / 2 : 0, 0, ax === 0 ? Math.PI / 2 : 0);
      if (ax === 1) o.position.set(a * w, 0, b * w); else if (ax === 0) o.position.set((1 - f) * a * 3, a * h, b * w * .7); else o.position.set(a * w * .7, b * h, (1 - f) * b * 3);
      o.scale.set(.42 * (1 - out), (ax === 1 ? 1.12 : .86) * (1 - out) + .001, .42 * (1 - out));
    });
  });
  // nobody broke it: it opens, and what is left goes to her
  after(sp.dur - .06, () => {
    if (e.dead || e.shieldSp !== sp || !(e.shield > 0) || e.shieldU < T) return;
    sfx('cubedone', e.pos, 1);
    haWord(e, 'SOLVED!', '#aaffc8', '#0d5a34');
    if (c.own) giveHeal(e, e, e.shield * sp.mendRest);
  });
};

// ---- Jigsaw Wall. Every piece is solid on its own. A shot that hits one calls pop: see stepShots
KIND.jigwall = (c, o, dir, t) => {
  const { sp, e } = c, f = flatDir(dir), yaw = Math.atan2(f.x, f.z), far = clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), 2.6, 9), p = e.pos.clone().addScaledVector(f, far), dur = sp.dur * (1 + .15 * (c.rk - 1)), g = new THREE.Group(), L = [], cs = Math.cos(yaw), sn = Math.sin(yaw), t0 = T, col = Math.abs(e.id) % 3 * 2;
  p.y = groundY(p.x, p.z, e.pos.y + 1);
  const solid2 = q => {
    if (DRY.on) return;
    q.col = Object.assign(boxCol(p.x + q.x * cs, p.y + q.y - sp.ph / 2 - (q.j ? 0 : .5), p.z - q.x * sn, sp.pw, sp.ph + (q.j ? 0 : .5), .42, yaw), { u: t0 + dur, pop: s => knock(q, s) });
    W.temp.push(q.col);
    for (const u of ents.values()) if (u.local && !u.dead) pushOut(u.pos, PR, u.pos.y + .1, u.pos.y + PH);
  };
  function knock(q, s) {
    if (q.outU || T > t0 + dur - .3) return;
    q.outU = T + sp.out;
    q.t = T;
    q.col.u = 0;
    const v = s.v.x * sn + s.v.z * cs;
    q.push = v > 0 ? 1 : -1;
    q.spin = rnd(-1, 1);
    const at = v3(p.x + q.x * cs, p.y + q.y, p.z - q.x * sn);
    sfx('jigpop', at, 1, rnd(.9, 1.1));
    pzSpark(at, 8, 4);
  }
  for (let i = 0; i < sp.cols; i++) for (let j = 0; j < sp.rows; j++) {
    const sides = jigSides(i, j, sp.cols, sp.rows), m = new THREE.Mesh(lkGeo('pzW' + sides.join(), () => jigGeo(sp.pw * .985, sp.ph * .985, sides, .3)), pzPaint((col + (i + j) % 2) % 6)), q = { x: (i - (sp.cols - 1) / 2) * sp.pw, y: (j + .5) * sp.ph, i, j, m, late: (Math.abs(i - (sp.cols - 1) / 2) + j) * .05 };
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    L.push(q);
    solid2(q);
  }
  g.position.copy(p);
  g.rotation.y = yaw;
  sfx('jigwall', p, 1.3);
  shakeAt(p, .25);
  addLive(g, dur, k => {
    const s = k * dur, left = dur - s;
    for (const q of L) {
      const inn = easeOut(clamp((s - q.late) / .3, 0, 1)), out = clamp(1 - (left - q.late * .6) / .3, 0, 1);
      let z = (1 - inn) * -4, y = q.y + (1 - inn) * 3, rx = (1 - inn) * 4, rz = (1 - inn) * 2, sc = inn * (1 - out);
      if (q.outU) {
        const a = T - q.t, back = clamp((T - q.outU + .4) / .4, 0, 1);
        if (T >= q.outU) { q.outU = 0; solid2(q); sfx('jigfit', v3(p.x + q.x * cs, p.y + q.y, p.z - q.x * sn), .8); }
        else if (back <= 0) { z = q.push * (1.2 + a * 7); y = Math.max(.15, q.y + a * 3.5 - 9 * a * a); rx = a * 7 * q.push; rz = a * 5 * q.spin; sc = clamp(1.2 - a, 0, 1); }
        else { const b = 1 - easeOut(back); z = -q.push * b * 2.2; rz = b * 3; sc = 1 - b * .6; }
      }
      q.m.position.set(q.x, y, z);
      q.m.rotation.set(rx, 0, rz);
      q.m.scale.setScalar(Math.max(.001, sc));
    }
  });
};

// ---- Knight's Move: two squares on and one to the side
const knightGeo = () => lkGeo('pzKn', () => {
  const s = new THREE.Shape([[-.5, -.9], [.55, -.9], [.5, -.62], [.42, -.1], [.36, .35], [.12, .72], [-.06, 1.02], [-.14, .76], [-.42, .5], [-.86, .12], [-.8, -.12], [-.6, -.16], [-.3, .04], [-.1, .02], [-.42, -.4]].map(q => new THREE.Vector2(...q)));
  return new THREE.ExtrudeGeometry(s, { depth: .34, bevelEnabled: true, bevelSize: .05, bevelThickness: .06, bevelSegments: 2 }).translate(0, 0, -.17).rotateY(Math.PI / 2);
});
KIND.knightmove = (c, o, dir) => {
  const { sp, e } = c, f = flatDir(dir), whole = sp.t1 + sp.t2, D = whole + .35, g = new THREE.Group(), kn = new THREE.Mesh(knightGeo(), lkMat('pzKnM', () => new THREE.MeshPhysicalMaterial({ color: '#cdbfff', emissive: '#6a4cff', emissiveIntensity: 1.1, roughness: .15, transparent: true, opacity: .5, depthWrite: false }))), k2 = 1 + .06 * (c.rk - 1);
  g.add(kn);
  e.dashFx = { u: T + whole, el: 'puzzle' };
  e.leap = null;
  sfx('knight', e.pos, 1.3);
  shock(e.pos, 2, EL.puzzle.c, .35);
  let was = v3(e.pos.x, e.pos.y, e.pos.z), n = 0;
  addLive(g, D, k => {
    const s = k * D;
    g.visible = !seeFp(e) && !e.dead;
    g.position.set(e.pos.x, e.pos.y + 1.45, e.pos.z);
    const x = e.pos.x - was.x, z = e.pos.z - was.z;
    if (Math.hypot(x, z) > .02 && s < whole) g.rotation.y = Math.atan2(x, z) + Math.PI;
    g.scale.setScalar(1.5 * Math.min(1, s * 12) * (1 - clamp((s - whole) / .35, 0, 1)) + .001);
    // black and white squares where she passed
    if (Math.hypot(e.pos.x - was.x, e.pos.z - was.z) > 1.5 && s < whole + .05) {
      const y = groundAt(e.pos.x, e.pos.z, e.pos.y + .5, .1);
      if (y > -5) { const q = new THREE.Mesh(tileGlow(), lkMat('pzSq' + n % 2, () => new THREE.MeshBasicMaterial({ color: n % 2 ? new THREE.Color(EL.puzzle.c2).multiplyScalar(1.4) : new THREE.Color(EL.puzzle.c).multiplyScalar(1.8), transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false }))), a = Math.atan2(f.x, f.z); q.position.set(e.pos.x, y + .1, e.pos.z); q.rotation.y = a; q.renderOrder = 11; addLive(q, .7, k3 => q.scale.setScalar(1.6 * Math.min(1, k3 * 8) * Math.min(1, (1 - k3) * 3) + .001)); n++; }
      was.set(e.pos.x, e.pos.y, e.pos.z);
    }
  });
  if (!c.own) return;
  const V = sp.spd * k2, hit = new Set(), D0 = e.dash = { u: T + sp.t1 + .06, v: v3(f.x * V, 4.6, f.z * V), hit, c: null };
  e.buf.length = 0;
  let turned2 = false;
  zones.push({ c, custom: true, t: 0, step(dt) {
    this.t += dt;
    if (e.dead || (e.dash !== D0 && !turned2)) return false;
    if (!turned2 && this.t >= sp.t1) {
      turned2 = true;
      const k = INPUT.keys, r = e !== me ? pick([-1, 1]) : TOUCH.on && Math.abs(TOUCH.sx) > .2 ? Math.sign(TOUCH.sx) : (k.left ? -1 : 0) + (k.right ? 1 : 0) || 1;
      this.d = e.dash = { u: T + sp.t2, v: v3(-f.z * r * V, .4, f.x * r * V), hit, c: null };
      sfx('knight', e.pos, .8, 1.3);
    }
    if (this.t < whole) return true;
    boomAt(e, c);
    return false;
  } });
};

// ---- Piece by Piece: a floor that is only there where she walks
const STEPS_W = 1.5;
KIND.stepstones = c => {
  const { sp, e } = c, dur = sp.dur * (1 + .12 * (c.rk - 1)), L = new Map(), t0 = T, top = e.pos.y + 7;
  let level = e.pos.y, count = 0;
  sfx('jigwall', e.pos, .8, 1.2);
  bubble(v3(e.pos.x, e.pos.y + .5, e.pos.z), 1.7, EL.puzzle.c2, .3);
  const put = (x, z, y) => {
    const i = Math.round(x / STEPS_W), j = Math.round(z / STEPS_W), k = i + ',' + j + ',' + Math.round(y / .9);
    if (L.has(k) || count > 60) return;
    const X = i * STEPS_W, Z = j * STEPS_W, g = groundAt(X, Z, y + .4, .2);
    if (g > y - .8) return;   // there is a floor already
    count++;
    const sides = [jigEdge(i, j, 0), jigEdge(i, j, 1), -jigEdge(i, j - 1, 0), -jigEdge(i - 1, j, 1)].map(q => q || 1), m = new THREE.Mesh(lkGeo('pzSt' + sides.join(), () => jigGeo(STEPS_W * .985, STEPS_W * .985, sides, .16).rotateX(Math.PI / 2)), pzPaint((Math.abs(i * 2 + j * 3)) % 6)), q = { u: T + sp.stay };
    L.set(k, q);
    W.temp.push(Object.assign(boxCol(X, y - .2, Z, STEPS_W, .2, STEPS_W), { u: q.u }));
    m.castShadow = m.receiveShadow = true;
    m.position.set(X, y - .1, Z);
    const D = sp.stay + .5;
    addLive(m, D, k2 => { const s = k2 * D, inn = easeOut(clamp(s * 7, 0, 1)), out = Math.max(0, s - sp.stay); m.scale.setScalar(inn); m.position.y = y - .1 - (1 - inn) * .8 - out * out * 26; m.rotation.x = out * 2; m.rotation.y = (1 - inn) * 2; }, () => L.delete(k));
    if (T > (e.stoneT || 0)) { e.stoneT = T + .07; sfx('jigfit', m.position, .55, 1 + (count % 5) * .07); }
  };
  if (DRY.on) return;
  zones.push({ c, custom: true, step() {
    if (T > t0 + dur || e.dead) return false;
    const vx = e.vel.x || 0, vz = e.vel.z || 0, vy = e.vel.y || 0;
    if (e.g) level = e.pos.y;
    if (!e.g && vy > .5) return true;                         // on the way up: nothing yet
    const y = e.g ? level : Math.min(e.pos.y - .04, top);
    if (y > top + .1) return true;
    for (const [a, b] of e.g ? [[0, 0], [.1, 0], [.2, 0], [.1, .5], [.1, -.5]] : [[0, 0], [.09, 0]]) { const V = Math.hypot(vx, vz) || 1; put(e.pos.x + vx * a - vz / V * b, e.pos.z + vz * a + vx / V * b, y); }
    return true;
  } });
};
for (const k of ['knightmove', 'stepstones']) MOVERS.add(k);
LEGWORK.add('knightmove');

addLayers({
  quarterturn: [['n', .5, 'lowpass', 900, 200, 1.4, 1.5], ['o', .4, 'sawtooth', 70, 110, 0, .5], ['n', .05, 'bandpass', 1800, 1200, 3, 1.4, .46], ['o', .12, 'sine', 160, 70, 0, 1.3, .46]],
  boxlock: [0, .09, .17, .24, .3, .35].map((a, i) => ['n', .045, 'bandpass', 900 + i * 160, 700, 3, 1.2, a]),
  jigwall: [0, .05, .1, .14, .18, .22, .26, .3].map((a, i) => ['n', .035, 'bandpass', 1300 + (i * 311) % 700, 1000, 3, 1, a]),
  jigpop: [['n', .05, 'bandpass', 1500, 700, 2, 1.4], ['o', .12, 'sine', 420, 160, 0, .8]],
  knight: [['n', .3, 'bandpass', 500, 1800, 1.4, 1], ['o', .08, 'sine', 180, 90, 0, 1], ['o', .08, 'sine', 180, 90, 0, .8, .1]]
}, { quarterturn: -11, boxlock: -15, jigwall: -14, jigpop: -15, knight: -14 });
