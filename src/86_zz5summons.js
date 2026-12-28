// ============================================================ SUMMONED CREATURES: how they are built, and what the Druid's and the Voidbound's do
// Each maker returns { root, h, r, attack, hit, update, dispose }. UNIT in 85_schools.js and 86_kinds.js holds their numbers
// uniforms every creature shares: the coloured edge light (kept low, so the surface shows) and the white flash when it is hit
function creatureU(edge, k) {
  return { uSw: { value: v3() }, wt: WIND, uRim: { value: new THREE.Color(edge).multiplyScalar(k) }, uHit: { value: 0 }, uTint: { value: new THREE.Color() }, uTA: { value: 0 } };
}
function part(geo, mat, parent, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const o = new THREE.Mesh(geo, mat);
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  o.castShadow = o.receiveShadow = true;
  parent.add(o);
  return o;
}
function joint(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
const takeAway = root => { if (root.parent) root.parent.remove(root); };
const easeOut = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
const smoothRise = (x, a, b) => THREE.MathUtils.smoothstep(x, a, b);
// joins shapes into one, whatever extra data each of them carries
function fuse(list) {
  return mergeGeometries(list.map(g => {
    const q = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k);
    return q;
  }));
}
// a cone standing on point p and pointing along d
function thornAt(p, d, len, r) {
  const g = new THREE.ConeGeometry(r, len, 5).translate(0, len / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), v3(...d).normalize()));
  return g.translate(...p);
}
// a small folded leaf, cheap enough to use by the hundred
const foldedLeaf = () => lkGeo('smLeaf', () => {
  const g = new THREE.BufferGeometry(), a = [0, -.5, 0], b = [.24, -.08, .09], c = [0, .5, 0], d = [-.24, -.08, .09], m = [0, .02, 0];
  g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...m, ...b, ...c, ...m, ...c, ...d, ...m, ...d, ...a, ...m], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(24).fill(.5), 2));
  g.computeVertexNormals();
  return g;
});
// leaves in clumps. clumps: [x, y, z, radius]
function foliage(mat, clumps, n, seed, colours, size = .5) {
  const o = new THREE.InstancedMesh(foldedLeaf(), mat, n), R = seeded(seed), e = new THREE.Euler(), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const q = clumps[i % clumps.length], a = R() * 6.283, b = Math.acos(2 * R() - 1), r = q[3] * (.62 + .38 * R());
    e.set(R() * 6, R() * 6, R() * 6);
    _a.set(q[0] + Math.sin(b) * Math.cos(a) * r, q[1] + Math.cos(b) * r * .72, q[2] + Math.sin(b) * Math.sin(a) * r);
    o.setMatrixAt(i, _m.compose(_a, _q.setFromEuler(e), _s.setScalar(size * (.7 + R() * .7))));
    const light = .55 + .45 * clamp(Math.cos(b) * .5 + .5, 0, 1);
    o.setColorAt(i, c.set(colours[Math.floor(R() * colours.length)]).multiplyScalar(light));
  }
  o.castShadow = o.receiveShadow = true;
  return o;
}

// ============================================================ THE ELDER TREANT: rooted where it wakes, and fights through the ground
// the same bent tube with about half the pieces. There can be several of these creatures at once
const thinTube = (pts, a, b, seg = 28, rs = 8) => curveTube(pts, a, b, Math.max(5, Math.round(seg * .55)), Math.max(4, Math.round(rs * .75)));
function makeTreant(col) {
  const U = creatureU(col, .3), root = new THREE.Group(), R = seeded(11);
  const bark = charMat(pbr('wood', '#a5805c'), U), dark = charMat(pbr('wood', '#6b4d36'), U), moss = charMat(new THREE.MeshStandardMaterial({ color: '#6c8a2c', roughness: 1 }), U);
  const leaf = charMat(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .75, side: THREE.DoubleSide, emissive: '#1c3006', emissiveIntensity: .6 }), U);
  const hollow = new THREE.MeshBasicMaterial({ color: '#0b0703' }), glow = gm('#c8ff4a', 4);
  // roots run out over the floor and dive into it
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * 6.283 + .2, L = 1.9 + R() * 1, b = a + (R() - .5) * .8, c = Math.cos(a), s = Math.sin(a);
    part(thinTube([[c * .5, .9, s * .5], [c * .95, .42, s * .95], [Math.cos(b) * L * .75, .22, Math.sin(b) * L * .75], [Math.cos(b) * L, -.25, Math.sin(b) * L]], .3, .07, 20, 8), i % 3 ? bark : dark, root);
  }
  for (let i = 0; i < 7; i++) {
    const a = R() * 6.283, r = 1 + R() * 1.1;
    part(G.rock[i % 4].clone().scale(.22 + R() * .16, .13, .22 + R() * .14), moss, root, Math.cos(a) * r, .1, Math.sin(a) * r);
  }
  // everything above the roots leans and sways together
  const up = joint(root, 0, .7, 0), body = joint(up, 0, -.7, 0);
  part(lathe([[1.05, .1], [.78, .6], [.6, 1.2], [.6, 1.8], [.76, 2.4], [.88, 2.95], [.74, 3.4], [.3, 3.75]], 44, .2, 9, 0, Math.PI * 2, .8), dark, body);
  for (let i = 0; i < 11; i++) {   // sinews of bark wound around the trunk, kept off the face
    const a = i / 11 * 6.283 + .28, w = .75, P2 = [];
    for (const [r, y] of [[1.02, .15], [.72, .8], [.62, 1.45], [.72, 2.15], [.9, 2.8], [.74, 3.4]]) { const q = a + (y / 3.4) * w; P2.push([Math.sin(q) * r, y, Math.cos(q) * r]); }
    part(thinTube(P2, .2, .1, 30, 7), bark, body);
  }
  // the face
  part(G.rock[1].clone().scale(.62, .6, .42), dark, body, 0, 2.5, .58);
  for (const s of [-1, 1]) {
    part(thinTube([[s * .05, 2.72, 1.06], [s * .3, 2.86, 1.04], [s * .62, 3.12, .78], [s * .85, 3.5, .5]], .15, .05, 18, 8), bark, body);
    part(new THREE.SphereGeometry(.17, 14, 10).scale(1.15, .8, .6), hollow, body, s * .29, 2.62, .9);
    const eye = part(new THREE.SphereGeometry(.095, 14, 10).scale(1.35, .75, .7), glow, body, s * .29, 2.62, 1);
    eye.rotation.z = s * .35;
    part(thinTube([[s * .5, 2.5, .85], [s * .52, 2.2, .85], [s * .34, 1.86, .88]], .1, .06, 14, 7), bark, body);
  }
  part(thinTube([[0, 2.82, 1.02], [0, 2.55, 1.16], [.02, 2.38, 1.12]], .1, .13, 12, 8), bark, body);
  part(new THREE.SphereGeometry(.3, 18, 10).scale(1, .36, .5), hollow, body, 0, 2.1, .86);
  part(new THREE.SphereGeometry(.22, 14, 8).scale(1, .22, .35), glow, body, 0, 2.08, .9);
  for (let i = 0; i < 6; i++) part(new THREE.ConeGeometry(.045, .17, 5), bark, body, -.22 + i * .088, i % 2 ? 2.17 : 2.02, 1.01, i % 2 ? Math.PI : 0);
  for (let i = 0; i < 13; i++) {   // a beard of hanging moss
    const x = -.36 + i * .06, L = .55 + .5 * Math.cos(x * 3.4) + R() * .25;
    part(thinTube([[x, 1.96, .82], [x * 1.05, 1.9 - L * .5, .92], [x * .85, 1.9 - L, .82 + R() * .1]], .06, .012, 10, 5), moss, body);
  }
  // a heart of light behind a cage of living wood
  part(new THREE.SphereGeometry(.2, 16, 12), glow, body, 0, 1.18, .5);
  for (const s of [-1, 1]) part(thinTube([[s * .5, 1.5, .4], [s * .2, 1.38, .72], [-s * .12, 1.12, .74], [-s * .4, .92, .6]], .07, .05, 16, 6), bark, body);
  // shelves of fungus
  for (let i = 0; i < 6; i++) { const a = 1.7 + i * .5, y = 1.1 + i * .3; part(new THREE.SphereGeometry(.2 - i * .012, 12, 6, 0, 6.3, 0, 1.6).scale(1.2, .4, 1), lkMat('smFun', () => gm('#ffb14a', .35, { color: '#e8a860', roughness: .7 })), body, Math.sin(a) * .8, y, Math.cos(a) * .8); }
  // the crown
  const crown = joint(body, 0, 3.3, 0), tips = [];
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * 6.283 + .3, L = i % 2 ? 1.25 : 1.75, y = i % 2 ? 2.1 : 1.35, c = Math.sin(a), s = Math.cos(a);
    part(thinTube([[c * .2, 0, s * .2], [c * .6, .5, s * .55], [c * L * .75, y * .62, s * L * .7], [c * L, y, s * L * .9]], .19, .05, 20, 7), i % 2 ? bark : dark, crown);
    tips.push([c * L, y + .1, s * L * .9 - .1, .72]);
  }
  tips.push([0, 2.15, -.1, .95], [0, 1.45, -.7, .8], [-.75, 1.75, -.2, .75], [.75, 1.75, -.2, .75]);
  crown.add(foliage(leaf, tips, 620, 5, ['#86b83a', '#6da02e', '#a6cc4a', '#4f8426', '#c4d860'], .68));
  for (let i = 0; i < 26; i++) { const q = tips[i % tips.length], a = R() * 6.283; part(new THREE.SphereGeometry(.05, 8, 6), glow, crown, q[0] + Math.cos(a) * q[3] * .85, q[1] + (R() - .4) * q[3], q[2] + Math.sin(a) * q[3] * .85); }
  // arms of wound branches, with roots for fingers
  const arms = [-1, 1].map(s => {
    const A = joint(body, s * .82, 2.95, .1);
    part(G.rock[2].clone().scale(.42, .36, .42), dark, A);
    for (let k = 0; k < 4; k++) {
      const P2 = [];
      for (let j = 0; j < 6; j++) { const t = j / 5, q = k * 1.571 + t * 3.6, r = .17 * (1 - t * .25) + (j === 3 ? .05 : 0); P2.push([s * (.2 + .45 * Math.sin(t * 2.6)) + Math.cos(q) * r, -2.05 * t, .1 + .5 * t * t + Math.sin(q) * r]); }
      part(thinTube(P2, .16, .12, 26, 7), k % 2 ? bark : dark, A);
    }
    const hx = s * .42, hz = .62;
    part(G.rock[3].clone().scale(.36, .28, .34), bark, A, hx, -2.05, hz);
    for (let k = 0; k < 5; k++) { const a = (k - 2) * .55, c = Math.sin(a), d = Math.cos(a); part(thinTube([[hx + c * .15, -2.1, hz + d * .12], [hx + c * .42, -2.2, hz + d * .4], [hx + c * .5, -2.55, hz + d * .55], [hx + c * .42, -2.85, hz + d * .5]], .11, .025, 14, 6), bark, A); }
    part(thinTube([[s * .22, -.2, .36], [s * .62, -.8, .44], [s * .55, -1.4, .62]], .035, .02, 14, 5), glow, A);
    A.add(foliage(leaf, [[s * .1, .25, -.05, .5]], 90, 8 + s, ['#86b83a', '#6da02e', '#a6cc4a'], .42));
    return A;
  });
  bake(root);
  // the vines themselves, out of sight, so their first use does not have to wait for the graphics card
  const spare = [new THREE.InstancedMesh(vineLoop(), vineMat(), 1), new THREE.Mesh(vineClaw(), vineMat())];
  for (const o of spare) { o.visible = false; root.add(o); }
  let at = 0, hit = 0, ph = R() * 6;
  return {
    root, h: 4.4, r: 1.25,
    attack() { at = 1; },
    hit() { hit = 1; },
    update(dt) {
      ph += dt;
      at = Math.max(0, at - dt * .95);   // a little over a second, inside UNIT.treant.cd
      hit = Math.max(0, hit - dt * 6);
      U.uHit.value = hit * .5;
      // over one attack p runs from 0 to 1: rear up, drive both fists into the floor, hold them there, pull free
      const p = 1 - at, busy = at > 0, lift = busy ? smoothRise(p, 0, .26) * (1 - smoothRise(p, .3, .44)) : 0, sunk = busy ? smoothRise(p, .3, .44) * (1 - smoothRise(p, .72, 1)) : 0;
      up.rotation.x = -.16 * lift + .42 * sunk + Math.sin(ph * .9) * .015;
      up.rotation.z = Math.sin(ph * .7) * .025;
      crown.rotation.x = -.25 * sunk + Math.sin(ph * 1.3) * .02;
      crown.rotation.z = Math.sin(ph * 1.1) * .03;
      arms.forEach((A, i) => {
        const s = i ? 1 : -1;
        A.rotation.x = -.12 + Math.sin(ph * 1.1 + i * 2) * .06 - 2.35 * lift - .72 * sunk;
        A.rotation.z = s * (.06 + .16 * lift);
      });
      glow.emissiveIntensity = 3.4 + Math.sin(ph * 2.2) * .7 + 7 * lift + 3 * sunk;
      if (sunk > .5 && Math.random() < dt * 40) { const a = root.rotation.y + rnd(-.7, .7); P(root.position.x + Math.sin(a) * 2, root.position.y + .1, root.position.z + Math.cos(a) * 2, rnd(-1, 1), rnd(2, 4), rnd(-1, 1), .7, .13, .08, 10, [.4, .3, .2], 1, { add: 0, grav: 12, spin: 8 }); }
      if (Math.random() < dt * 7) P(root.position.x + rnd(-1.9, 1.9), root.position.y + rnd(4, 5.6), root.position.z + rnd(-1.9, 1.9), rnd(-.4, .4), -.7, rnd(-.4, .4), 3, .13, .1, 8, [.4, .62, .14], .95, { add: .1, spin: 3, fin: .2 });
    },
    dispose() { takeAway(root); }
  };
}

// ---- its vines
const vineMat = () => lkMat('smVine', () => pbr('wood', '#8fae4a', { emissive: '#2c4a08', emissiveIntensity: .55 }));
// one thorny loop breaking the surface, running along z
const vineLoop = () => lkGeo('smLoop', () => {
  const L = [curveTube([[-.08, -.45, -.85], [.1, .45, -.5], [.02, .95, 0], [-.12, .42, .5], [.06, -.45, .85]], .17, .14, 18, 7), curveTube([[.22, -.45, -.6], [-.12, .3, -.3], [-.2, .62, .05], [.2, .26, .4], [.12, -.45, .7]], .09, .07, 16, 6)];
  for (const [p, d, n] of [[[.08, .5, -.48], [.5, .7, -.6], .42], [[.02, .98, -.12], [-.3, 1, -.2], .5], [[-.02, .98, .16], [.4, 1, .3], .46], [[-.1, .5, .46], [-.6, .6, .5], .4], [[-.2, .6, .05], [-1, .3, 0], .34]]) L.push(thornAt(p, d, n, .07));
  return fuse(L);
});
// the fist of thorns that closes on whoever stands at the end
const vineClaw = () => lkGeo('smClaw', () => {
  const L = [];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.283, w = i % 2 ? 1.75 : 1.25, h = i % 2 ? 2 : 2.7, at = (q, r, y) => [Math.cos(a + q) * r, y, Math.sin(a + q) * r];
    L.push(curveTube([at(0, w * .72, -.5), at(.1, w, h * .3), at(.35, w * .82, h * .72), at(.8, w * .36, h), at(1.5, w * .22, h * .8)], .19, .03, 22, 7));
    for (const [q, r, y] of [[.12, w * 1, h * .34], [.26, w * .9, h * .58], [.5, w * .64, h * .84]]) L.push(thornAt(at(q, r, y), [Math.cos(a + q), .5, Math.sin(a + q)], .42, .065));
  }
  return fuse(L);
});
const VINE = { step: 1.15, speed: 25, wide: 1, claw: 2.3, high: 1.35 };   // metres between loops, metres a second, reach to each side, reach of the claw, and how high a jump clears it
// one vine, along a straight line it has already chosen, so it can be seen coming and stepped out of. Cover does not stop it. d: [treant, from, to, which volley]
SHAPE.vine = span(0, 7);
FROM_HOST.add('vine');
EV.vine = d => {
  const m = minions.get(d[0]);
  if (!m) return;
  const a = v3(d[1], d[2], d[3]), b = v3(d[4], d[5], d[6]), dx = b.x - a.x, dz = b.z - a.z, D = Math.hypot(dx, dz) || 1, fx = dx / D, fz = dz / D, yaw = Math.atan2(fx, fz);
  const id = m.id, team = m.team, sp = m.sp, dmg = m.dmg, first = 1.7, n = clamp(Math.ceil((D - first) / VINE.step), 1, 34), spots = [];
  if (m.volley !== d[7]) { m.volley = d[7]; m.struck = new Set(); }
  const struck = m.struck;   // the three vines of one volley share this, so nobody is hit by two of them
  let y = a.y;
  for (let i = 0; i < n; i++) {
    const q = Math.min(D, first + i * VINE.step), x = a.x + fx * q, z = a.z + fz * q, g = groundAt(x, z, Math.max(y, lerp(a.y, b.y, q / D)) + 1.5, .1), open = g < -5;
    if (!open) y = g;
    spots.push({ x, y, z, open, t: 0, s: rnd(.75, 1.2), r: yaw + rnd(-.4, .4) });
  }
  const loops = new THREE.InstancedMesh(vineLoop(), vineMat(), n), total = n * VINE.step / VINE.speed, tilt = new THREE.Euler();
  loops.castShadow = true;
  loops.frustumCulled = false;
  const pose = s => {
    for (let i = 0; i < n; i++) {
      const S = spots[i], q = s - i * VINE.step / VINE.speed, k = S.open || q < 0 ? 0 : easeOut(q * 7) * (1 - smoothRise(q, .75, 1.2));
      tilt.set(0, S.r, 0);
      loops.setMatrixAt(i, _m.compose(_a.set(S.x, S.y - .95 * (1 - k), S.z), _q.setFromEuler(tilt), _s.set(S.s, Math.max(.01, S.s * k), S.s)));
    }
    loops.instanceMatrix.needsUpdate = true;
  };
  pose(0);
  addLive(loops, total + 1.3, k => pose(k * (total + 1.3)), () => loops.dispose());
  const strike = (u, share, st) => {
    if (struck.has(u) || !drives(m) || REPLAY.on || MS.ph !== 'fight' || !sp) return;
    struck.add(u);
    minionHit([id, u.id, sp.i, +(dmg * share).toFixed(1), 0, st ? 0 : 4, 0, st ? st[0] : 0, st ? st[1] : 0, st ? st[2] : 0, 0]);
  };
  const end = v3(b.x, y, b.z);
  groundZone(end, VINE.claw, 'nature', total + .15);
  sfx('nature_c', a, 1.2, .7);
  let s = 0, i = 0;
  zones.push({ custom: true, step(dt) {
    s += dt;
    while (i < n && s >= i * VINE.step / VINE.speed) {
      const S = spots[i++];
      if (S.open) continue;
      _n.set(S.x, S.y + .15, S.z);
      burst(_n, 5, { spd: [1, 4], up: 3.5, life: [.4, .8], s0: .14, s1: .08, tile: 10, c: [.4, .3, .2], add: 0, grav: 13, spin: 8 });
      burst(_n, 2, { spd: [.4, 1.6], up: 1, life: [.6, 1], s0: .4, s1: 1.2, tile: 2, c: [.36, .29, .2], a: .5, add: 0, drag: 2 });
      if (i % 3 === 0) { shakeAt(_n, .12, 14); sfx('nature_i', _n, .5, .8); }
      if ((n - i) * VINE.step > 2.4) for (const u of foes(team)) if (Math.hypot(u.pos.x - S.x, u.pos.z - S.z) < VINE.wide + (u.r || PR) && u.pos.y - S.y < VINE.high && u.pos.y - S.y > -1.5) strike(u, .6);
    }
    if (s < total + .1) return true;
    const claw = new THREE.Mesh(vineClaw(), vineMat());
    claw.castShadow = true;
    claw.position.copy(end);
    claw.rotation.y = rnd(6.28);
    addLive(claw, 1.5, k => { const q = k * 1.5, up = easeOut(q * 8) * (1 - smoothRise(q, 1.05, 1.5)); claw.scale.set(1.25 - .35 * up, Math.max(.01, up), 1.25 - .35 * up); claw.rotation.y += .004; });
    fxImpact('nature', v3(end.x, end.y + .7, end.z), 1.7, true);
    debris(end, 9, 7, .2, '#6b5236');
    decal(end, 2, 'nature', 8);
    shock(end, VINE.claw + .5, EL.nature.c, .35);
    shakeAt(end, .4, 22);
    sfx('nature_i', end, 1.4, .75);
    sfx('earth_i', end, .8, 1.2);
    for (const u of foes(team)) if (Math.hypot(u.pos.x - end.x, u.pos.z - end.z) < VINE.claw + (u.r || PR) * .5 && u.pos.y - end.y < VINE.high + .3 && u.pos.y - end.y > -1.5) strike(u, 1, ['root', sp ? sp.hold : 0, 1]);
    return false;
  } });
};
// Three vines at a time: one for each enemy it can reach, closest first. Any left over run either side of the closest, to cut off the way out
function treantAI(m, dt) {
  const Y = UNIT.treant;
  if (['freeze', 'stun', 'blind', 'float'].some(n => has(m, n))) return;
  if (m.tgt && alive(m.tgt)) m.yaw += angDiff(m.yaw, Math.atan2(m.tgt.pos.x - m.pos.x, m.tgt.pos.z - m.pos.z)) * Math.min(1, dt * 4);
  if (T < m.at) return;
  const near = [];
  for (const u of foes(m.team)) {
    const q = Math.hypot(u.pos.x - m.pos.x, u.pos.z - m.pos.z);
    if (q < Y.range && Math.abs(u.pos.y - m.pos.y) < 8 && !has(u, 'hidden') && !has(u, 'encase')) near.push([q, u]);
  }
  if (!near.length) { m.at = T + .2; return; }
  near.sort((p, q) => p[0] - q[0]);
  m.at = T + Y.cd;
  m.tgt = near[0][1];
  m.atN++;
  m.model.attack();
  after(Y.wind, () => {
    if (m.dead || MS.ph !== 'fight' || has(m, 'stun') || has(m, 'freeze')) return;
    const L = near.map(q => q[1]).filter(alive), o = m.pos, no = m.atN;
    if (!L.length) return;
    const send = (x, y, z) => bcast('vine', [m.id, r2(o.x), r2(o.y), r2(o.z), r2(x), r2(y), r2(z), no]);
    const ahead = u => { const V = u.vel || _n.set(0, 0, 0), t = Math.hypot(u.pos.x - o.x, u.pos.z - o.z) / VINE.speed + .1; return [u.pos.x + (V.x || 0) * t * .8, u.pos.y, u.pos.z + (V.z || 0) * t * .8]; };
    const main = ahead(L[0]), l = Math.hypot(main[0] - o.x, main[2] - o.z) || 1, sx = (main[2] - o.z) / l * 3.6, sz = -(main[0] - o.x) / l * 3.6;
    send(...main);
    if (L[1]) send(...ahead(L[1])); else send(main[0] + sx, main[1], main[2] + sz);
    if (L[2]) send(...ahead(L[2])); else send(main[0] - sx, main[1], main[2] - sz);
  });
}

// ============================================================ THE MOUNTAIN GOLEM: a hillside that stood up, trees and all
function makeGolem(col) {
  const U = creatureU(col, .22), root = new THREE.Group(), body = joint(root);
  const stone = charMat(pbr('rock', '#dcc6a4'), U), deep = charMat(pbr('rock', '#a08a70'), U), moss = charMat(pbr('rock', '#7f9a3e'), U), pine = charMat(new THREE.MeshStandardMaterial({ color: '#3f6b2c', roughness: .9 }), U), trunk = charMat(pbr('wood', '#7a5a3c'), U), lava = gm('#ff7a18', 3), crystal = gm('#ffa63a', 1.5, { color: '#ffb860', roughness: .15, flatShading: true });
  body.scale.setScalar(1.12);
  const rock = (i, mat, p, x, y, z, a, b, c, ry = i * 1.3, rz = 0) => part(G.rock[i % 4].clone().scale(a, b, c), mat, p, x, y, z, 0, ry, rz);
  // trunk of the body: hips, belly, and a chest far wider than either
  rock(2, deep, body, 0, 1.5, 0, .85, .55, .7);
  rock(1, stone, body, 0, 2.1, .08, .95, .7, .82);
  const chest = joint(body, 0, 2.3, 0);
  rock(0, stone, chest, 0, .75, .05, 1.45, 1.05, 1.05);
  rock(3, stone, chest, -.62, .85, .5, .72, .66, .55);
  rock(1, stone, chest, .62, .85, .5, .72, .66, .55);
  rock(2, deep, chest, 0, 1.15, -.55, 1.3, .9, .8);
  // the furnace in its chest, and the cracks that run from it
  part(new THREE.SphereGeometry(.27, 18, 12), lava, chest, 0, .5, .84);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; part(G.rock[i % 4].clone().scale(.24, .27, .26), deep, chest, Math.cos(a) * .4, .5 + Math.sin(a) * .4, .94); }
  for (const s of [-1, 1]) {
    part(curveTube([[s * .42, .62, 1.02], [s * .62, .86, 1.06], [s * .74, .74, 1.02], [s * 1.02, 1.02, .82]], .05, .018, 16, 5), lava, chest);
    part(curveTube([[s * .34, .22, .96], [s * .42, 0, .92], [s * .3, -.16, .92], [s * .4, -.4, .8]], .045, .016, 14, 5), lava, chest);
  }
  // a hillside across the shoulders: moss, pines and crystals
  rock(1, moss, chest, 0, 1.72, -.4, 1.35, .34, .82);
  rock(3, moss, chest, -1.2, 1.5, -.1, .72, .28, .62);
  rock(0, moss, chest, 1.2, 1.5, -.1, .72, .28, .62);
  for (const [x, z, h] of [[-.85, -.6, 1.25], [-.4, -.85, .9], [-1.35, -.25, .8], [1.4, -.3, .7]]) {
    part(new THREE.CylinderGeometry(.04, .06, h * .4, 6), trunk, chest, x, 1.85 + h * .12, z);
    for (let k = 0; k < 4; k++) part(new THREE.ConeGeometry(h * (.29 - k * .055), h * .36, 7), pine, chest, x, 1.95 + h * (.28 + k * .19), z, 0, k);
  }
  for (const [x, y, z, h, rx, rz] of [[.55, 1.75, -.7, 1.3, -.4, -.25], [.9, 1.65, -.55, .85, -.2, -.6], [.25, 1.8, -.9, .8, -.8, 0], [.75, 1.6, -.95, .7, -1, -.4]]) part(new THREE.CylinderGeometry(.01, .17, h, 5).translate(0, h / 2, 0), crystal, chest, x, y, z, rx, 0, rz);
  // a low, heavy head with a jutting brow
  const head = joint(chest, 0, 1.38, .82);
  rock(1, stone, head, 0, .05, 0, .52, .46, .5);
  part(new RoundedBoxGeometry(.98, .22, .42, 2, .07), deep, head, 0, .26, .27, .2);
  part(new RoundedBoxGeometry(.72, .28, .5, 2, .08), stone, head, 0, -.34, .24, -.1);
  part(new RoundedBoxGeometry(.2, .32, .2, 2, .05), stone, head, 0, .02, .48, -.12);
  rock(2, moss, head, 0, .44, -.02, .46, .14, .42);
  for (const s of [-1, 1]) {
    part(new THREE.SphereGeometry(.095, 12, 8).scale(1.25, .5, .7), lava, head, s * .24, .08, .43);
    part(new THREE.ConeGeometry(.07, .26, 5), stone, head, s * .24, -.12, .5);
  }
  for (let i = 0; i < 6; i++) part(new THREE.ConeGeometry(.055, .15, 4), stone, head, (i - 2.5) * .1, -.17, .45, 0, 0, i % 2 ? Math.PI : 0);
  part(new THREE.SphereGeometry(.1, 10, 6).scale(2.3, .5, .6), lava, head, 0, -.17, .36);
  head.scale.setScalar(1.28);
  const legs = [-1, 1].map(s => {
    const L = joint(body, s * .56, 1.45, 0);
    rock(3, deep, L, 0, -.3, 0, .46, .55, .48);
    rock(0, stone, L, s * .04, -.95, .06, .54, .48, .56);
    part(new RoundedBoxGeometry(.85, .3, 1.05, 2, .1), stone, L, s * .04, -1.3, .16);
    for (const x of [-.26, 0, .26]) rock(1, deep, L, s * .04 + x, -1.33, .68, .17, .14, .2);
    return L;
  });
  // arms that nearly reach the floor, each ending in a fist the size of a cart
  const arms = [-1, 1].map(s => {
    const A = joint(chest, s * 1.52, 1.15, 0), E = joint(A, s * .22, -1.02, .06);
    rock(2, stone, A, 0, .06, 0, .72, .66, .68);
    rock(1, deep, A, s * .14, -.62, .02, .4, .5, .42);
    part(new THREE.SphereGeometry(.24, 12, 8), lava, E);
    rock(3, stone, E, s * .06, -.58, .08, .58, .68, .58);
    rock(1, moss, E, s * .4, -.42, .02, .2, .42, .36);
    rock(0, stone, E, s * .02, -1.24, .18, .68, .54, .64);
    for (let k = 0; k < 4; k++) rock(k, deep, E, s * .02 + (k - 1.5) * .29, -1.32, .7, .19, .25, .22);
    return { A, E };
  });
  bake(root);
  let ph = 0, at = 0, hit = 0;
  return {
    root, h: 4.700, r: 1.250,
    attack() { at = 1; },
    hit() { hit = 1; },
    update(dt, sp) {
      ph += dt * (1.5 + sp * .9);
      at = Math.max(0, at - dt * 1.25);
      hit = Math.max(0, hit - dt * 6);
      U.uHit.value = hit * .5;
      const go = Math.min(1, sp / 3), w = Math.sin(ph) * go, p = 1 - at, busy = at > 0, lift = busy ? smoothRise(p, 0, .32) * (1 - smoothRise(p, .36, .5)) : 0, down = busy ? smoothRise(p, .36, .5) * (1 - smoothRise(p, .68, 1)) : 0;
      legs[0].rotation.x = -w * .5;
      legs[1].rotation.x = w * .5;
      body.position.y = Math.abs(Math.cos(ph)) * .1 * go;
      body.rotation.z = w * .06;
      chest.rotation.x = .06 * go - .28 * lift + .5 * down;
      chest.rotation.y = -w * .12;
      chest.position.y = 2.3 + Math.sin(T * 1.6) * .02;
      head.rotation.x = .2 * lift - .35 * down;
      arms.forEach((q, i) => {
        q.A.rotation.x = (i ? -w : w) * .45 - 2.5 * lift - .75 * down;
        q.E.rotation.x = -.18 - .5 * lift;
        q.A.rotation.z = (i ? 1 : -1) * (.08 - .2 * lift);
      });
      lava.emissiveIntensity = 2.7 + Math.sin(T * 3) * .6 + 6 * lift;
      crystal.emissiveIntensity = 1.4 + Math.sin(T * 1.7) * .4 + 3 * lift;
      if (sp > 1 && Math.random() < dt * 14) P(root.position.x + rnd(-.9, .9), root.position.y + .1, root.position.z + rnd(-.9, .9), 0, .6, 0, .9, .5, 1.4, 2, [.4, .33, .25], .4, { add: 0 });
      if (Math.random() < dt * 5) P(root.position.x + rnd(-.8, .8), root.position.y + rnd(2, 4), root.position.z + rnd(-.8, .8), 0, .9, 0, 1.2, .05, .02, 14, EL.fire.l2, 1, { hdr: 3 });
    },
    dispose() { takeAway(root); }
  };
}

// ============================================================ GRAVE ARCHERS
function makeSkeleton(col) {
  const U = creatureU(col, .35), root = new THREE.Group(), body = joint(root), B = boneParts();
  const bone = charMat(new THREE.MeshStandardMaterial({ color: '#dccfae', roughness: .7 }), U), iron = charMat(pbr('metal', '#5b5550'), U), wood = charMat(pbr('wood', '#5f4634'), U), cloth = charMat(pbr('cloth', '#2f4438', { side: THREE.DoubleSide }), U), soul = gm('#5dff8a', 5);
  root.scale.setScalar(1.1);
  const long = (L, r) => lathe([[0, .01], [r * 1.7, 0], [r * 1.9, L * .05], [r, L * .15], [r * .8, L * .5], [r, L * .85], [r * 1.8, L * .95], [r * 1.5, L], [0, L * 1.01]], 10).translate(0, -L, 0);
  const legs = [-1, 1].map(s => {
    const L = joint(body, s * .11, .84, 0), K = joint(L, 0, -.4, 0);
    part(long(.4, .034), bone, L);
    part(long(.4, .03), bone, K);
    part(new RoundedBoxGeometry(.1, .3, .07, 1, .03), iron, K, 0, -.17, .045);
    part(new THREE.SphereGeometry(.06, 8, 6).scale(1, 1, .7), iron, K, 0, .01, .04);
    part(new RoundedBoxGeometry(.1, .06, .22, 1, .02), bone, K, 0, -.4, .05);
    return { L, K };
  });
  // hips, spine, and ribs with a green flame where the heart was
  part(new THREE.TorusGeometry(.12, .045, 7, 16).rotateX(1.3).scale(1.2, 1, .85), bone, body, 0, .88, 0);
  for (let i = 0; i < 7; i++) part(new THREE.SphereGeometry(.042, 8, 6).scale(1.1, .75, 1), bone, body, 0, .92 + i * .075, -.05);
  for (let i = 0; i < 5; i++) { const w = [.13, .165, .18, .175, .145][i], y = 1.07 + i * .072; for (const s of [-1, 1]) part(curveTube([[0, y + .02, -.08], [s * w, y + .03, -.06], [s * w * 1.1, y - .01, .05], [s * .05, y - .05, .13]], .019, .014, 14, 5), bone, body); }
  part(new RoundedBoxGeometry(.055, .3, .03, 1, .012), bone, body, 0, 1.18, .135);
  part(new THREE.SphereGeometry(.07, 10, 8), soul, body, 0, 1.2, .02);
  part(long(.44, .026).rotateZ(Math.PI / 2).translate(-.22, 0, 0), bone, body, 0, 1.42, .02);
  // belt, torn skirt and a ragged mantle
  part(new THREE.TorusGeometry(.17, .03, 6, 20).rotateX(Math.PI / 2).scale(1.05, 1, .85), iron, body, 0, .95, 0);
  const rag = (pts, fold, n, torn, y0) => { const g = lathe(pts, 40, fold, n), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < y0) p.setY(i, p.getY(i) + torn * Math.pow(Math.abs(Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 5.5 + 1)), 2)); g.computeVertexNormals(); return g; };
  part(rag([[.29, .46], [.24, .7], [.18, .96]], .45, 8, .26, .5), cloth, body);
  part(rag([[.36, 1.14], [.33, 1.3], [.24, 1.45], [.1, 1.54]], .3, 7, .17, 1.2), cloth, body, 0, 0, -.02);
  for (const s of [-1, 1]) { part(new THREE.SphereGeometry(.13, 14, 8, 0, 6.3, 0, 1.6).scale(1.05, .85, 1), iron, body, s * .24, 1.42, 0, 0, 0, -s * .45); part(new THREE.ConeGeometry(.028, .17, 6), iron, body, s * .3, 1.55, 0, 0, 0, -s * .5); }
  // the skull is the Bone Lord's, smaller
  const head = joint(body, 0, 1.6, .02), jaw = joint(head, 0, -.075, .015), k = .15;
  part(B.skull.clone().translate(0, -1.15, -.35).scale(k, k, k), bone, head);
  part(B.jaw.clone().scale(k, k, k), bone, jaw, 0, -.02, 0);
  for (const s of [-1, 1]) part(new THREE.SphereGeometry(.024, 10, 8).scale(1.15, .5, .6), soul, head, s * .055, .003, .1, 0, 0, s * .4);
  part(lathe([[.175, .02], [.172, .07], [.13, .15], [.05, .2], [0, .215]], 20), iron, head, 0, .02, -.01, -.12);
  part(new THREE.TorusGeometry(.172, .017, 6, 24).rotateX(Math.PI / 2), iron, head, 0, .045, -.01, -.12);
  part(new RoundedBoxGeometry(.032, .15, .03, 1, .01), iron, head, 0, .0, .17);
  part(new THREE.ConeGeometry(.026, .16, 6), iron, head, 0, .29, -.03, -.12);
  const arms = [-1, 1].map(s => {
    const A = joint(body, s * .22, 1.42, 0), E = joint(A, 0, -.3, 0);
    part(long(.3, .027), bone, A);
    part(long(.29, .024), bone, E);
    part(new THREE.CylinderGeometry(.045, .038, .16, 8), iron, E, 0, -.15, 0);
    for (let i = 0; i < 4; i++) part(new THREE.CapsuleGeometry(.011, .07, 3, 5), bone, E, (i - 1.5) * .02, -.33, .015, .5);
    return { A, E };
  });
  // a long bow of horn in the left hand, its string and arrow made of soul light
  const bow = joint(arms[1].E, 0, -.3, 0);
  root.userData.rig = { bow, arms };   // a Hollow soldier in Last Ward puts the bow away
  part(curveTube([[0, .06, -.8], [0, -.06, -.7], [0, -.2, -.46], [0, -.27, -.16], [0, -.2, 0], [0, -.27, .16], [0, -.2, .46], [0, -.06, .7], [0, .06, .8]], .026, .026, 36, 7), wood, bow);
  for (const s of [-1, 1]) { part(new THREE.ConeGeometry(.03, .2, 6).rotateX(s * 1.1), bone, bow, 0, .1, s * .8); part(new THREE.CylinderGeometry(.034, .034, .07, 8).rotateX(Math.PI / 2), iron, bow, 0, -.24, s * .3); }
  part(new THREE.CylinderGeometry(.034, .034, .16, 8).rotateX(Math.PI / 2), cloth, bow, 0, -.205, 0);
  const line = [0, 1].map(() => { const o = part(new THREE.CylinderGeometry(.007, .007, 1, 4), soul, bow); o.castShadow = false; o.userData.keep = true; return o; });
  const arrow = joint(bow);
  part(new THREE.CylinderGeometry(.013, .013, .8, 6), wood, arrow, 0, -.38, 0).userData.keep = true;
  part(new THREE.ConeGeometry(.04, .15, 6).rotateX(Math.PI), soul, arrow, 0, -.84, 0).userData.keep = true;
  part(new THREE.CylinderGeometry(.085, .06, .5, 10), wood, body, .05, 1.26, -.2, 0, 0, .45);
  for (let i = 0; i < 6; i++) { part(new THREE.CylinderGeometry(.009, .009, .3, 5), bone, body, -.14 + (i % 3) * .035, 1.55, -.2 + (i % 2) * .05, 0, 0, .45); part(new RoundedBoxGeometry(.045, .1, .008, 1, .003), soul, body, -.2 + (i % 3) * .035, 1.68, -.2 + (i % 2) * .05, 0, 0, .45); }
  bake(root);
  let ph = 0, at = 0, hit = 0;
  return {
    root, h: 1.9, r: .5,
    attack() { at = 1; },
    hit() { hit = 1; },
    update(dt, sp) {
      ph += dt * (3 + sp * 1.7);
      at = Math.max(0, at - dt * 2.4);
      hit = Math.max(0, hit - dt * 6);
      U.uHit.value = hit * .8;
      const w = Math.sin(ph) * Math.min(1, sp / 4);
      legs[0].L.rotation.x = w * .8;
      legs[1].L.rotation.x = -w * .8;
      legs[0].K.rotation.x = .15 + Math.max(0, -w);
      legs[1].K.rotation.x = .15 + Math.max(0, w);
      body.rotation.x = .08;
      // at runs from 1 to 0 over a shot: raise and draw, loose at .4, settle
      const up = at > 0 ? Math.min(1, (1 - at) * 6, at * 4) : 0, pull = at > .4 ? clamp((1 - at) / .5, 0, 1) : 0;
      body.rotation.y = -.75 * up;
      head.rotation.y = .7 * up + Math.sin(T * 3) * .12 * (1 - up);
      jaw.rotation.x = .1 + .3 * up + Math.max(0, Math.sin(T * 9)) * .06;
      arms[1].A.rotation.set(lerp(-.5 + w * .3, -1.42, up), 0, lerp(.1, .55, up));
      arms[1].E.rotation.x = lerp(-.5, -.05, up);
      arms[0].A.rotation.set(lerp(-.35 - w * .4, -1.25, up), 0, lerp(-.1, lerp(.35, -.5, pull), up));
      arms[0].E.rotation.x = lerp(-.5, -.9 - pull * .9, up);
      const d = pull * .38;
      line.forEach((o, i) => { const s = i ? 1 : -1, L = Math.hypot(.8, d); o.position.set(0, d / 2 + .03, s * .4); o.scale.y = L; o.rotation.x = -s * Math.atan2(.8, d); });
      arrow.position.y = d;
      arrow.visible = !(at > 0 && at <= .4);
      soul.emissiveIntensity = 3.6 + Math.sin(T * 5) + pull * 6;
      if (Math.random() < dt * 9) P(root.position.x + rnd(-.12, .12), root.position.y + 1.35, root.position.z + rnd(-.12, .12), 0, 1, 0, .6, .17, .03, 11, EL.necro.l, .7, { hdr: 1.8 });
    },
    dispose() { takeAway(root); }
  };
}

// ============================================================ SHADES: tall, hooded and hungry. They hunt under the floor and come up beneath people
const SHADE_LOW = 9;   // at this speed or faster it is swimming under the floor, so every machine can tell from its speed alone
const shadePool = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { nz: NZ, t: WIND, a: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float t,a;${RNOISE}void main(){float an=atan(u.y,u.x),d=length(u)+.16*(fbm(vec2(an*1.6,t*.5),999.)-.5)+.05*sin(an*7.+t*5.);if(d>1.)discard;float rim=smoothstep(.5,.86,d)*smoothstep(1.,.88,d);vec3 c=vec3(.012,.0,.004)+vec3(2.6,.12,.22)*rim;vec2 e=vec2(abs(u.x)-.2,u.y+.12);c+=vec3(5.,.3,.4)*smoothstep(.09,.03,length(e*vec2(1.,1.9)));gl_FragColor=vec4(c,a*smoothstep(1.,.8,d)*.96);}` });
function makeShade(col) {
  const U = creatureU('#ff2a48', .6), root = new THREE.Group(), body = joint(root), R = seeded(21);
  const robe = charMat(new THREE.MeshStandardMaterial({ color: '#1d1016', roughness: .85, side: THREE.DoubleSide, normalMap: TEX.rock.normalMap, normalScale: new THREE.Vector2(.5, .5), emissive: '#140106', emissiveIntensity: .5 }), U), claw = charMat(new THREE.MeshStandardMaterial({ color: '#1c0d12', roughness: .3 }), U), black = new THREE.MeshBasicMaterial({ color: '#030001' }), ember = gm('#ff1c38', 3.2);
  // a robe that comes apart into strips before it reaches the floor
  const skirt = lathe([[.62, .25], [.56, .55], [.42, 1.05], [.36, 1.4], [.46, 1.75], [.4, 1.95], [.2, 2.08]], 66, .4, 8), p = skirt.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < .75) { const a = Math.atan2(p.getZ(i), p.getX(i)), q = Math.pow(Math.abs(Math.sin(a * 5.5 + .6)), 1.6), k = clamp((.75 - y) / .5, 0, 1); p.setY(i, y - k * .32 + q * k * (.55 + .3 * Math.sin(a * 3))); } }
  skirt.computeVertexNormals();
  part(skirt, robe, body);
  // the wound down its front, and the ribs that show through it
  part(thinTube([[0, 1.78, .5], [.03, 1.5, .44], [-.02, 1.2, .44], [.02, .95, .5]], .026, .006, 18, 6), ember, body);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) part(thinTube([[s * .05, 1.72 - i * .15, .5], [s * .2, 1.76 - i * .15, .47], [s * .33, 1.68 - i * .15, .32]], .028, .012, 10, 5), claw, body);
  // a hood with nothing in it but eyes
  const head = joint(body, 0, 2.18, .1), hood = new THREE.SphereGeometry(.34, 30, 20, Math.PI / 2 + .62, Math.PI * 2 - 1.24), h = hood.attributes.position;
  for (let i = 0; i < h.count; i++) { const y = h.getY(i), z = h.getZ(i), k = Math.max(0, y / .34); h.setXYZ(i, h.getX(i) * (1 - .3 * k), y * 1.2 + (y < 0 ? y * .5 : 0), z * 1.1 - k * k * .22); }
  hood.computeVertexNormals();
  part(hood, robe, head);
  part(new THREE.SphereGeometry(.27, 16, 12).scale(.95, 1.15, .9), black, head, 0, -.02, .02);
  for (const s of [-1, 1]) { part(new THREE.SphereGeometry(.055, 12, 8).scale(1.35, .42, .6), ember, head, s * .11, .03, .25, 0, 0, s * .45); part(new THREE.SphereGeometry(.022, 8, 6), ember, head, s * .16, -.07, .23); }
  part(new THREE.SphereGeometry(.03, 10, 8).scale(.5, 1.6, .6), ember, head, 0, .16, .23);
  for (let i = 0; i < 7; i++) { const a = (i - 3) * .42, L = i === 3 ? .62 : .5 - Math.abs(i - 3) * .06, c = Math.sin(a), d = Math.cos(a); part(thinTube([[c * .24, d * .3, -.04], [c * (.34 + L * .3), d * (.34 + L * .4) + .03, -.1], [c * (.3 + L * .62), d * (.36 + L) + .08, -.02]], .045, .006, 14, 6), claw, head); }
  // a mantle of torn feathers
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, L = .42 + R() * .24, o = part(new THREE.ConeGeometry(.1, L, 4).translate(0, -L / 2, 0).scale(1, 1, .3), robe, body, Math.sin(a) * .34, 2, Math.cos(a) * .3); o.rotation.order = 'YXZ'; o.rotation.set(-.75, a, 0); }
  // arms with one joint too many
  const arms = [-1, 1].map(s => {
    const A = joint(body, s * .42, 1.88, .05), H = joint(A, s * .3, -.72, .62);
    part(thinTube([[0, 0, 0], [s * .3, -.18, -.08], [s * .42, -.6, .12], [s * .3, -.72, .62]], .1, .04, 24, 7), robe, A);
    part(new THREE.ConeGeometry(.05, .26, 5), claw, A, s * .44, -.55, -.02, -1.9);
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .09; part(thinTube([[x * .5, 0, 0], [x * 1.5, .06, .2], [x * 2, -.06, .42], [x * 1.8, -.26, .58]], .032, .005, 14, 6), claw, H); part(new THREE.SphereGeometry(.02, 6, 5), ember, H, x * 1.5, .085, .2); }
    return A;
  });
  // strips of itself that trail behind
  const tails = Array.from({ length: 5 }, (_, i) => { const t = joint(body, (i - 2) * .17, 1.3 - Math.abs(i - 2) * .16, -.36); part(thinTube([[0, 0, 0], [(i - 2) * .05, -.35, -.22], [(i - 2) * .12, -.72, -.36], [(i - 2) * .2, -1.05, -.72]], .085, .006, 20, 5).scale(1, 1, 1), robe, t); return t; });
  bake(root);
  // four of these come at once. The robe and arms cast the shadow; embers and trailing strips would add a draw each and nobody would see it
  root.traverse(o => { if (o.isMesh && (o.material === ember || tails.includes(o.parent))) o.castShadow = false; });
  trimShadows(root);
  const pool = new THREE.Mesh(G.plane, shadePool());
  pool.position.y = .09;
  pool.renderOrder = 9;
  root.add(pool);
  let ph = R() * 6 + rnd(6), at = 0, hit = 0, low = 1;
  return {
    root, h: 2.3, r: .5, tall: 2.3,
    attack() { at = 1; },
    hit() { hit = 1; },
    update(dt, sp) {
      ph += dt * 3;
      at = Math.max(0, at - dt * 2.6);
      hit = Math.max(0, hit - dt * 6);
      U.uHit.value = hit * .6;
      const under = sp >= SHADE_LOW;
      low = under ? Math.min(1, low + dt * 4.5) : Math.max(0, low - dt * 6);
      this.tall = low > .6 ? .7 : 2.3;
      body.position.y = .14 + Math.sin(ph) * .08 - 3.1 * low * low;
      body.visible = low < .98;
      body.rotation.x = under ? .5 * low : clamp(sp * .05, 0, .4);
      body.rotation.z = Math.sin(ph * .7) * .05;
      head.rotation.x = -.2 * Math.sin(at * Math.PI);
      head.rotation.y = Math.sin(ph * .45) * .2;
      arms.forEach((A, i) => { const k = Math.sin(at * Math.PI); A.rotation.x = .1 - k * 1.7 + Math.sin(ph + i * 2) * .1 - 1.2 * low; A.rotation.y = (i ? -1 : 1) * k * .5; });
      tails.forEach((t, i) => { t.rotation.x = .12 * Math.sin(ph * 1.2 + i) + clamp(sp * .05, 0, .5); t.rotation.z = .12 * Math.sin(ph * .9 + i * 1.7); });
      const s = .7 + 1 * low;
      pool.scale.set(s, 1, s * (1 + .35 * low));
      pool.material.uniforms.a.value = .75 + .25 * low;
      const x = root.position.x, y = root.position.y, z = root.position.z;
      if (low > .5) {
        if (Math.random() < dt * 45) P(x + rnd(-.7, .7), y + .15, z + rnd(-.7, .7), 0, rnd(.4, 1.6), 0, rnd(.4, .8), .3, .8, 2, [.012, .002, .006], .8, { add: 0 });
        if (Math.random() < dt * 30) P(x + rnd(-.7, .7), y + .15, z + rnd(-.7, .7), rnd(-1, 1), rnd(1.5, 3.5), rnd(-1, 1), .5, .07, .02, 14, EL.void.l, 1, { hdr: 3, grav: 6 });
      } else if (Math.random() < dt * 16) P(x + rnd(-.5, .5), y + rnd(.05, .4), z + rnd(-.5, .5), 0, rnd(.1, .5), 0, rnd(.6, 1), .3, .7, 2, [.012, .002, .006], .6, { add: 0 });
    },
    dispose() { takeAway(root); }
  };
}
// it bursts out from under somebody. Whoever runs it decides who is bitten
SHAPE.rise = [0];
FROM_HOST.add('rise');
EV.rise = d => {
  const m = minions.get(d[0]);
  if (!m) return;
  const p = m.pos.clone(), Y = UNIT.shade;
  m.model.attack();
  shock(p, Y.bite + .6, EL.void.c, .35);
  decal(p, 1.5, 'void', 6);
  sfx('void_c', p, 1, .8);
  for (let i = 0; i < 7; i++) { const a = i * .898 + rnd(.3), q = v3(p.x + Math.cos(a) * 1.2, p.y, p.z + Math.sin(a) * 1.2); burst(q, 5, { spd: [.4, 1.6], up: 6, life: [.3, .7], s0: .3, s1: .05, tile: 11, c: EL.void.l, hdr: 2, drag: 1 }); }
  after(.18, () => {
    fxImpact('void', v3(p.x, p.y + .8, p.z), 1.5, true);
    debris(p, 6, 6, .17, '#3a2a30');
    shakeAt(p, .35, 16);
    sfx('void_i', p, 1.1);
    if (!drives(m) || REPLAY.on || MS.ph !== 'fight' || m.dead) return;
    for (const u of foes(m.team)) {
      if (Math.hypot(u.pos.x - p.x, u.pos.z - p.z) > Y.bite + (u.r || PR) * .5 || u.pos.y - p.y > 1.6 || u.pos.y - p.y < -1.5) continue;
      const dark = T > (u.darkT || 0) && Y.dark;   // four of them must not be able to keep one player blind
      if (dark) u.darkT = T + 4;
      minionHit([m.id, u.id, m.sp.i, +(m.dmg * Y.burst).toFixed(1), 0, 4, 0, dark ? 'blind' : 0, dark || 0, dark ? 1 : 0, 0]);
    }
  });
};

// ============================================================ THE SOUL LANTERN: a spine for a post, a hand to hold the chain, and a lamp full of the dead
function graveLantern() {
  const M = new THREE.Group(), B = boneParts(), R = seeded(4);
  const iron = lkMat('lnI', () => pbr('metal', '#6a646c')), bone = lkMat('lnB', () => new THREE.MeshStandardMaterial({ color: '#8f8568', roughness: .7, emissive: '#0d2a16', emissiveIntensity: .5 })), slab = lkMat('lnS', () => pbr('rock', '#70787a')), flame = lkMat('lnG', () => gm('#5dff8a', 5)), glass = lkMat('lnGl', () => new THREE.MeshStandardMaterial({ color: '#5dff8a', emissive: '#2fae5a', emissiveIntensity: .8, transparent: true, opacity: .25, depthWrite: false, roughness: .1 })), ghost = lkMat('lnW', () => gm('#7dffa0', 1.6, { transparent: true, opacity: .75, depthWrite: false }));
  // broken headstones and skulls heaped round the foot
  const stones = lkGeo('lnStones', () => {
    const L = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = .5 + R() * .35; L.push(G.rock[i % 4].clone().scale(.26, .16, .22).rotateY(i).translate(Math.cos(a) * r, .07, Math.sin(a) * r)); }
    for (const [a, h, t] of [[2.2, 1, .2], [3.9, .8, -.25], [3.05, 1.25, .05]]) { const g = new RoundedBoxGeometry(.5, h, .13, 2, .04); L.push(g.rotateZ(t).translate(0, h * .4, 0).rotateY(a).translate(Math.sin(a) * .55, 0, Math.cos(a) * .55)); }
    return fuse(L);
  });
  const bones = lkGeo('lnBones', () => {
    const L = [];
    for (const [x, y, z, a, s] of [[.52, .22, .3, .9, .17], [.1, .24, .6, .1, .19], [-.42, .2, .42, -.8, .15]]) L.push(B.skull.clone().translate(0, -1.15, -.35).scale(s, s, s).rotateY(a).translate(x, y, z));
    // the post: a spine that curls over at the top
    const c = new THREE.CatmullRomCurve3([v3(-.1, 0, 0), v3(-.2, .8, 0), v3(-.12, 1.7, 0), v3(.02, 2.6, 0), v3(.35, 3.12, 0), v3(.78, 3.1, 0)]);
    for (let i = 0; i < 22; i++) {
      const p = c.getPointAt(i / 21), t = c.getTangentAt(i / 21), a = Math.atan2(-t.x, t.y), k = 1 - i / 42, r = .13 * k;
      L.push(new THREE.CylinderGeometry(r * .8, r, .11, 10).rotateZ(a).translate(p.x, p.y, 0));
      L.push(thornAt([p.x - t.y * r * .6, p.y + t.x * r * .6, 0], [-t.y, t.x + .25, 0], .26 * k, .045));
      for (const s of [-1, 1]) L.push(thornAt([p.x, p.y, s * r * .7], [0, .3, s], .2 * k, .035));
    }
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) L.push(curveTube([[-.12, 1.75 - i * .19, s * .08], [.05, 1.8 - i * .19, s * (.34 - i * .03)], [.3, 1.66 - i * .19, s * .2]], .03, .012, 12, 5));
    // fingers closed round the chain
    for (let i = 0; i < 5; i++) L.push(curveTube([[.72, 3.12, (i - 2) * .045], [.9, 3.14, (i - 2) * .05], [.94, 2.98, (i - 2) * .045], [.82, 2.9, (i - 2) * .035]], .028, .016, 10, 5));
    return fuse(L);
  });
  part(stones, slab, M);
  part(bones, bone, M);
  const cage = joint(M, .8, 2.98, 0);
  part(lkGeo('lnCage', () => {
    const L = [];
    for (let i = 0; i < 5; i++) L.push(new THREE.TorusGeometry(.045, .013, 5, 10).scale(.7, 1, 1).rotateY(i % 2 ? 1.57 : 0).translate(0, -.03 - i * .065, 0));
    for (const y of [-.42, -1.02]) L.push(new THREE.CylinderGeometry(.3, .33, .07, 6).translate(0, y, 0));
    L.push(new THREE.ConeGeometry(.36, .26, 6).translate(0, -.29, 0), new THREE.ConeGeometry(.2, .2, 6).rotateX(Math.PI).translate(0, -1.14, 0));
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + .524, c = Math.sin(a), d = Math.cos(a); L.push(curveTube([[c * .29, -.42, d * .29], [c * .35, -.72, d * .35], [c * .3, -1.02, d * .3]], .022, .022, 10, 5), thornAt([c * .33, -.3, d * .33], [c, .5, d], .2, .03)); }
    return fuse(L);
  }), iron, cage);
  part(lkGeo('lnPane', () => new THREE.CylinderGeometry(.27, .27, .56, 6, 1, true)), glass, cage, 0, -.72, 0).castShadow = false;
  part(lkGeo('lnFlame', () => lathe([[0, -.2], [.12, -.12], [.15, 0], [.09, .14], [.03, .24], [0, .3]], 14)), flame, cage, 0, -.74, 0).castShadow = false;
  // three small souls circling, mouths open
  const ring = joint(cage, 0, -.7, 0);
  const souls = [0, 1, 2].map(() => {
    const o = joint(ring), s = .085;
    part(lkGeo('lnSoul', () => fuse([B.skull.clone().translate(0, -1.15, -.35).scale(s, s, s), curveTube([[0, -.02, -.06], [.02, .02, -.2], [-.03, -.03, -.36], [.02, .03, -.52]], .06, .005, 14, 6)])), ghost, o).castShadow = false;
    return o;
  });
  return { M, cage, souls };
}
