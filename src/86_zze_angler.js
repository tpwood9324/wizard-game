// ============================================================ THE ANGLER: hook them, and decide where they go next
const LINEC = '#a8f4ff', WATER = [.55, .92, 1], koiM = () => fishMat('koi', { em: '#5a2408', ei: .35 });
TRAIL.angler = (x, y, z, v, big) => {
  P(x, y, z, rnd(-.4, .4), rnd(-.2, .5), rnd(-.4, .4), rnd(.25, .5), .06 * big, .015, 14, Math.random() < .5 ? EL.angler.l : EL.angler.l2, .95, { hdr: 2, grav: 2 });
  if (Math.random() < .3) P(x, y, z, rnd(-.3, .3), rnd(.3, .9), rnd(-.3, .3), rnd(.4, .8), .09 * big, .12 * big, 6, EL.angler.l2, .5, { hdr: 1.2 });
};
// a splash. up: how high it goes
const splashUp = (p, s, up = 6) => {
  burst(p, 16 * s, { spd: [1, 4.5 * s], up, life: [.5, 1], s0: .13 * Math.min(1.5, s), s1: .04, tile: 14, c: WATER, c2: [.2, .62, .75], a: .85, add: .3, hdr: 1.3, grav: 14 });
  burst(p, 5 * s, { spd: [.6, 2.6 * s], up: up * .35, life: [.5, 1], s0: .35 * Math.min(2, s), s1: 1.1 * Math.min(2.4, s), tile: 2, c: [.6, .8, .88], a: s > 2 ? .16 : .26, add: .15, drag: 2 });
};
IMPACT.angler = (p, s) => {
  burst(p, 14 * s, { spd: [4, 11 * s], life: [.14, .36], s0: .05, s1: .01, tile: 1, c: [.75, .97, 1], c2: [.3, .8, .95], hdr: 3.5, str: .13, drag: 3 });
  splashUp(p, .6 * s, 3.5);
};
DECALS.angler = (g, blot) => {
  blot('#0c2a36', 26, 58, 26);
  g.strokeStyle = 'rgba(150,232,245,.55)';
  for (const [r, w] of [[92, 3], [70, 4], [44, 3]]) { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, r * .1, r * .1 + 4.9); g.stroke(); }
};
FISSURE_FX.angler = (q, g, k) => {
  waterDisc(v3(q.x, g, q.z), 1.35, 1.5);
  splashUp(v3(q.x, g + .15, q.z), .8, 5);
  const n = k % 2 ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const o = new THREE.Mesh(piranhaGeo(), fishMat('pir', { sway: .35, beat: 26 })), a = rnd(6.283), v = rnd(1, 2.4), h = rnd(5.4, 8), x = q.x + rnd(-1, 1), z = q.z + rnd(-1, 1), D = h * 2 / 15, s = rnd(1.05, 1.5);
    o.castShadow = i === 0;   // half of them are enough for the shadows of a shoal
    o.scale.setScalar(s);
    addLive(o, D, u => { const t = u * D; o.position.set(x + Math.cos(a) * v * t, g - .3 + h * t - 7.5 * t * t, z + Math.sin(a) * v * t); o.lookAt(_a.set(o.position.x + Math.cos(a) * v, o.position.y + h - 15 * t, o.position.z + Math.sin(a) * v)); }, () => splashUp(v3(x + Math.cos(a) * v * D, g + .1, z + Math.sin(a) * v * D), .4, 3));
  }
  if (k % 3 === 1) sfx('bite', q, .7, rnd(1.1, 1.4));
};

// ---- the line itself: from the end of the rod to whatever is on it
const rodTip = e => e.model.tip(v3());
const LINED = new Set(['hooksinker', 'livebait', 'castnet', 'sethook']);
function lineOut(c, key, o = {}) {
  after(0, () => {
    const s = shots.find(q => q.c === c);
    if (!s) return;
    const e = c.e, end = s.p.clone();
    let gone = 0;
    holdLine(key, 3, () => { if (shots.includes(s)) end.copy(s.p).addScaledVector(s.v, -.012); else gone = gone || T; const k = gone ? 1 - (T - gone) / .2 : 1; return k <= 0 || e.dead ? null : [rodTip(e), gone ? rodTip(e).lerp(end, k) : end]; }, Object.assign({ w: .013, sag: .8, c: LINEC, g: .4, wob: .02 }, o));
  });
}
for (const id of ['hooksinker', 'livebait', 'sethook', 'castnet', 'swordfish']) SHOT_STEP[id] = offTheEdge;   // the line would trail right across the sky after them
CAST_FX.angler = c => {
  const { e, sp } = c;
  if (sp.cat === 'pri') swingRod(e);
  if (sp.kind !== 'bolt' || !LINED.has(sp.id)) return;
  e.agN = ((e.agN || 0) + 1) % 4;
  lineOut(c, 'ag' + e.id + ':' + e.agN, sp.id === 'hooksinker' ? { w: .024, g: 1.1, sag: .25, wob: .05 } : {});
};
// the rod goes across, back across, then over the top
function swingRod(e, over) {
  const A = e.model.A;
  A.castK = 'swing';
  A.cast = 1;
  A.combo = e.rodN = over ? 2 : ((e.rodN ?? 2) + 1) % 3;
}

// ---- Fly Cast
// who the line catches: the first enemy it passes through. Below 0, it has to pass this far inside their outline, in metres
const CAST_SLACK = -.18;
function lineCatch(e, o, dir, range, thru = true) {
  const far = o.clone().addScaledVector(dir, range);
  let best = null, near = range;
  for (const u of foes(e.team)) {
    if (has(u, 'hidden')) continue;
    const q = midOf(u), L = q.distanceTo(o);
    if (L < near && segUnit(o, far, u, CAST_SLACK) >= 0 && exposed(o, u, q)) { near = L; best = u; }
  }
  // nobody on this side: look through a door
  if (!best && thru && DOORS.length && !e.minion) { const G = doorOnWay(o, dir, range); if (G) return lineCatch(e, G.o, G.dir, range - G.L, false); }
  return best;
}
KIND.flycast = (c, o, dir) => {
  const { sp, e } = c, R = sp.range * (1 + .03 * (c.rk - 1)), u = lineCatch(e, v3(e.pos.x, e.pos.y + 1.35 - duckBy(e) * .8, e.pos.z), dir, R), far = o.clone().addScaledVector(dir, R), end = u ? midOf(u) : far.lerpVectors(o, far, Math.max(.05, ray(o, far, .05) - .01)), side = v3(-dir.z, 0, dir.x).normalize(), key = 'fc' + e.id + ':' + (e.fcN = ((e.fcN || 0) + 1) % 3), t0 = T, hand = e.fcN % 2 ? 1 : -1;
  const far2 = u && midOf(u).distanceTo(o) > R * .6;   // only the end of a whip cracks
  sfx('whip', o, 1);
  const fly = new THREE.Mesh(lkGeo('agFly', () => welded([new THREE.SphereGeometry(.05, 8, 6), ...[0, 1, 2, 3, 4].map(i => new THREE.ConeGeometry(.03, .26, 4).rotateX(-Math.PI / 2).translate(0, 0, -.14).rotateY((i - 2) * .32)), ...[0, 1, 2].map(i => new THREE.ConeGeometry(.02, .2, 4).rotateX(-Math.PI / 2 + .6).translate(0, .05, -.08).rotateY((i - 1) * .5))])), sinkerMat()), at = v3();
  const where = k => { const q = ss(k, 0, .32), back = ss(k, .5, 1); at.lerpVectors(rodTip(e), u && alive(u) ? midOf(u) : end, q * (1 - back)); const w = Math.sin(q * Math.PI) * (1 - back); return at.addScaledVector(side, hand * w * 1.3).setY(at.y + w * 1.1); };
  holdLine(key, .3, () => e.dead ? null : [rodTip(e), where((T - t0) / .3)], { w: .03, c: LINEC, g: 1.3, n: 22, wob: .09, sag: -.5 });
  addLive(fly, .3, k => { fly.position.copy(where(k)); fly.lookAt(_a.copy(fly.position).add(dir)); });
  after(.085, () => {
    const p = u && alive(u) ? midOf(u) : end;
    fxImpact('angler', p, far2 ? 1.5 : u ? .9 : .45);
    if (!u) return;
    if (far2) { sfx('linecrack', p, 1); shock(p, 1.5, EL.angler.c2, .22, false); if (e === me && save.shake) FX.shake = Math.max(FX.shake, .22); }
    sfx('angler_i', p, .9, 1.2);
    ctxHurt(c, u, sp.dmg * (far2 ? 1 + sp.tip : 1), { kb: hookKb(u, e).multiplyScalar(.12).setY(1.2) });
  });
};

// ---- Set the Hook. The first press throws it. While somebody is on it, the next press pulls
const onHook = e => e.catch && T < e.catch.until && alive(e.catch.u) && !(e.catch.u.st && (has(e.catch.u, 'encase') || has(e.catch.u, 'safe'))) ? e.catch.u : null;
const slotsWith = (e, id) => Object.keys(SLOTS).filter(k => e.build.slots[k] === id);
KIND.sethook = (c, o, dir, t) => {
  const { sp, e } = c, u = onHook(e);
  if (!u) { e.catch = null; const v = t.clone().sub(o), far = v.length(); if (far < 1.2) v.copy(dir); v.normalize().multiplyScalar(sp.speed); v.y += .5 * sp.g * Math.min(sp.life, far / sp.speed); addShot(c, o.clone(), v, 0);   // from the hand to exactly where he is pointing
    lineOut(c, 'sh' + e.id, { w: .024, g: .9, sag: .5 }); return; }
  // looking at them still: they come here. Looking anywhere else: they go there
  e.catch = null;
  const p = midOf(u), to = v3(t.x - u.pos.x, 0, t.z - u.pos.z), me2 = v3(e.pos.x - u.pos.x, 0, e.pos.z - u.pos.z), at = p.clone().sub(o).normalize().dot(dir) > .985, v = at || to.length() < 2 ? me2 : to, L = v.length() || 1;
  v.multiplyScalar(clamp(L * 2, 17, 31) / L);
  v.y = at ? 6.5 : 10;
  sfx('reelfast', e.pos, 1.4);
  sfx('angler_i', p, 1.4, .8);
  fxImpact('angler', p, 1.6, true);
  splashUp(v3(u.pos.x, u.pos.y + .2, u.pos.z), 1.2, 7);
  const end = p.clone(), t0 = T;
  holdLine('sh' + e.id, .45, () => { if (alive(u)) end.copy(midOf(u)); return e.dead ? null : [rodTip(e), end]; }, { w: .036, g: 2.2, c: LINEC, wob: .03 });
  zones.push({ custom: true, step() { if (alive(u)) { const q = midOf(u); for (let i = 0; i < 3; i++) P(q.x + rnd(-.3, .3), q.y + rnd(-.6, .6), q.z + rnd(-.3, .3), 0, rnd(-.5, .5), 0, .5, .1, .02, 14, i ? EL.angler.l2 : EL.angler.l, 1, { hdr: 2.6 }); } return T - t0 < .6; } });
  swingRod(e, 1);
  if (e === me) { FX.kick = Math.max(FX.kick, 1); if (save.shake) FX.shake = Math.max(FX.shake, .35); }
  ctxHurt(c, u, sp.dmg2, { kb: v });
  if (c.own) watchThrow(e, u, v, c.pw);
};
SHOT_END.sethook = s => {
  const u = [...s.hit].pop(), e = s.c.e;
  if (!u || !alive(u)) return;
  e.catch = { u, until: T + s.sp.hold };
  sfx('hookset', u.pos, 1.3);
  if (!e.local) return;
  for (const k of slotsWith(e, 'sethook')) { e.cd[k] = T + .22; e.cd[k + 'L'] = .22; }
  if (e === me) { ui.banner('', 'Hooked! Look where they should go, then ' + (TOUCH.on ? 'press again' : 'press ' + slotsWith(e, 'sethook').map(keyOf)[0]), 1.6); sfx('ready', null, .5); }
};
EACH_FRAME.push(dt => {
  for (const e of ents.values()) {
    if (!e.catch) continue;
    const u = onHook(e);
    if (u && !e.dead && e.pos.distanceTo(u.pos) < 46) {
      const b = midOf(u), left = e.catch.until - T;
      line3('ct' + e.id, rodTip(e), b, { w: .02 + (left < .8 ? .008 * Math.sin(T * 40) : 0), c: LINEC, g: .8, sag: .4, wob: .035 });
      if (Math.random() < dt * 16) P(b.x + rnd(-.4, .4), b.y + rnd(-.6, .6), b.z + rnd(-.4, .4), 0, .8, 0, .5, .09, .1, 6, EL.angler.l2, .7, { hdr: 1.5 });
      continue;
    }
    // they got away: now it has to be wound back in
    e.catch = null;
    if (e.local && !e.dead) { const sp = SPELLS.sethook, w = sp.cd * quick(e, e.build.own.sethook || 1) * .75; for (const k of slotsWith(e, 'sethook')) { e.cd[k] = T + w; e.cd[k + 'L'] = w; } }
  }
});
ON_CLEAR.push(() => { for (const e of ents.values()) e.catch = null; });

// ---- Live Bait
SHOT_END.livebait = s => {
  const g = groundAt(s.p.x, s.p.z, s.p.y + .6, .1);
  sfx('splat', s.p, .9);
  burst(s.p, 16, { spd: [2, 7], up: 3, life: [.5, 1.1], s0: .12, s1: .07, tile: 14, c: [.95, .35, .5], c2: [1, .6, .5], a: .95, add: .1, grav: 13 });
  if (g > s.p.y - 1.5 && g > -5) { decal(v3(s.p.x, g, s.p.z), 1.6, 'angler', 7); feedingTime(s, v3(s.p.x, g, s.p.z)); }
};

// ---- Cast Net: opens, drops, and takes the shape of the floor
SHOT_END.castnet = s => {
  const sp = s.sp, r = sp.splash * (1 + .06 * (s.c.rk - 1)), p = s.p.clone(), n = 18, geo = new THREE.PlaneGeometry(2, 2, n, n).rotateX(-Math.PI / 2), a = geo.attributes.position, uv = geo.attributes.uv, y0 = groundY(p.x, p.z, p.y), H = [], X = [];
  geo.own = true;
  for (let i = 0; i < a.count; i++) {
    let x = a.getX(i), z = a.getZ(i); const L = Math.hypot(x, z), m = Math.max(Math.abs(x), Math.abs(z)); if (L > 0) { x *= m / L; z *= m / L; }   // a square pulled into a circle
    X.push([x, z, Math.hypot(x, z)]);
    uv.setXY(i, x * r * .75, z * r * .75);
    const wx = p.x + x * r, wz = p.z + z * r, g = groundAt(wx, wz, p.y + 1.6, .05); let h = (g < y0 - 2.5 ? y0 : g) - y0 + .05;
    for (const u of s.hit) if (u.pos) { const d = Math.hypot(u.pos.x - wx, u.pos.z - wz); if (d < 1.2) h = Math.max(h, u.pos.y - y0 + 1.85 * (1 - ss(d, .15, 1.2))); }
    for (const u of foes(s.team)) { const d = Math.hypot(u.pos.x - wx, u.pos.z - wz); if (d < 1.2 && Math.abs(u.pos.y - y0) < 2.4) h = Math.max(h, u.pos.y - y0 + 1.85 * (1 - ss(d, .15, 1.2))); }
    H.push(h);
  }
  const o = new THREE.Mesh(geo, netMat()), D = sp.st[1] + .5, from = Math.max(1.5, p.y - y0 + 1.6);
  o.castShadow = true;
  o.position.set(p.x, y0, p.z);
  o.frustumCulled = false;
  sfx('netopen', p, 1.3);
  cinch(s, v3(p.x, y0, p.z), r);
  const lead = new THREE.InstancedMesh(G.sphL, hookSteel(), 18);
  o.add(lead);
  lead.frustumCulled = false;
  addLive(o, D, k => {
    const t = k * D, open = easeOut(clamp(t / .22, 0, 1)) * (1 - .4 * ss(t, CINCH, CINCH + .16)), out = ss(t, D - .35, D);
    X.forEach(([x, z, L], i) => { const f = clamp(t / .26 - (1 - L) * .25, 0, 1), y = lerp(from - L * .5, H[i], f * f); a.setXYZ(i, x * r * (.15 + .85 * open), y * (1 - out) + .03, z * r * (.15 + .85 * open)); });
    a.needsUpdate = true;
    geo.computeVertexNormals();
    for (let i = 0; i < 18; i++) { const q = i / 18 * 6.283, w = r * (.15 + .85 * open), f = clamp(t / .26, 0, 1); lead.setMatrixAt(i, _m.makeScale(.085, .085, .085).setPosition(Math.cos(q) * w, lerp(from - .5, .08, f * f), Math.sin(q) * w)); }
    lead.instanceMatrix.needsUpdate = true;
    o.scale.setScalar(1 - out * .9);
  }, () => lead.dispose());
};

// ---- Crab Pot
const crabGeo = () => lkGeo('agCrb', () => {
  const L = [dyed(new THREE.SphereGeometry(.3, 20, 12).scale(1.25, .55, .95), '#e8492a'), dyed(new THREE.SphereGeometry(.27, 16, 8).scale(1.2, .4, .95).translate(0, -.06, 0), '#ffd8b0')];
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) L.push(dyed(curveTube([[s * .28, 0, -.16 + i * .14], [s * .5, .16, -.24 + i * .17], [s * .62, -.14, -.28 + i * .2]], .035, .012, 12, 6), '#c8341c')); L.push(dyed(curveTube([[s * .26, .02, .2], [s * .46, .08, .36], [s * .4, .12, .52]], .045, .05, 12, 7), '#c8341c'), dyed(new THREE.SphereGeometry(.13, 14, 10).scale(.8, .7, 1.2).translate(s * .36, .13, .62), '#e8492a'), dyed(new THREE.ConeGeometry(.045, .2, 6).rotateX(1.4).translate(s * .4, .17, .8), '#ffe9d0'), dyed(new THREE.ConeGeometry(.04, .18, 6).rotateX(1.7).translate(s * .32, .08, .8), '#ffe9d0'), dyed(new THREE.CylinderGeometry(.015, .015, .14, 5).translate(s * .1, .2, .2), '#c8341c'), dyed(new THREE.SphereGeometry(.035, 8, 6).translate(s * .1, .28, .2), '#0c0a12')); }
  return mergeGeometries(L);
});
const potGeo = () => lkGeo('agPot', () => { const L = []; for (const [y, r] of [[.04, .62], [.3, .6], [.56, .46]]) L.push(new THREE.TorusGeometry(r, .035, 7, 30).rotateX(Math.PI / 2).translate(0, y, 0)); for (let i = 0; i < 12; i++) { const a = i * .5236, c = Math.cos(a), s = Math.sin(a); L.push(curveTube([[c * .62, .02, s * .62], [c * .62, .28, s * .62], [c * .48, .56, s * .48], [c * .14, .72, s * .14]], .022, .018, 14, 5)); } L.push(new THREE.TorusGeometry(.14, .03, 7, 18).rotateX(Math.PI / 2).translate(0, .72, 0), new THREE.CylinderGeometry(.6, .6, .04, 24)); return welded(L); });
KIND.crabpot = (c, o, dir, t) => {
  const { sp, e } = c, L = Math.hypot(t.x - e.pos.x, t.z - e.pos.z), k = Math.min(1, 14 / (L || 1)), x = lerp(e.pos.x, t.x, k), z = lerp(e.pos.z, t.z, k), g0 = groundAt(x, z, t.y + 1.5), p = g0 < -5 ? e.pos.clone() : v3(x, g0, z);
  if (!DRY.on && onSpawn(p)) return noTrapHere(c);
  const mates = zones.filter(q => q.mine === e.id);
  if (mates.length >= 3) mates[0].gone = true;
  const g = new THREE.Group(), pot = new THREE.Mesh(potGeo(), lkMat('agPt', () => pbr('wood', '#a87a4a', { emissive: '#3a2008', emissiveIntensity: .4 }))), crab = new THREE.Mesh(crabGeo(), fishMat('crab', { sway: 0, coat: 1 })), col = sideCol(e.team), ring = new THREE.Mesh(lkGeo('bmRg', () => new THREE.RingGeometry(.955, 1, 64).rotateX(-Math.PI / 2)), lkMat('bmRg' + col, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.6), transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }))), bob = new THREE.Mesh(lkGeo('agBob', () => mergeGeometries([dyed(new THREE.SphereGeometry(.13, 16, 8, 0, 6.3, 0, 1.571), '#ff4a34'), dyed(new THREE.SphereGeometry(.13, 16, 8, 0, 6.3, 1.571, 1.571), '#fff8ec'), dyed(new THREE.CylinderGeometry(.014, .014, .22, 6).translate(0, .2, 0), '#2a1a14')])), fishMat('bob', { sway: 0, coat: 1, bump: 0 }));
  crab.scale.setScalar(.95);
  crab.position.y = .24;
  pot.castShadow = crab.castShadow = bob.castShadow = true;
  ring.renderOrder = 10;
  ring.position.y = .06;
  ring.scale.setScalar(1.9);
  g.add(pot, crab, ring, bob);
  let snap = 0, who = null;
  const from = e.pos.clone(), L2 = addLive(g, sp.dur + 2, kk => {
    const s = kk * (sp.dur + 2), f = clamp(s / .45, 0, 1);
    g.position.set(lerp(from.x, p.x, f), lerp(from.y + 1, p.y, f) + Math.sin(f * Math.PI) * 2.2, lerp(from.z, p.z, f));
    pot.rotation.y = f * 5;
    bob.position.set(.75, .95 + Math.sin(T * 2.4) * .07, 0);
    ring.visible = f >= 1 && !snap;
    if (!snap) { crab.rotation.y = Math.sin(T * 1.3) * 1.6; crab.position.y = .24 + Math.abs(Math.sin(T * 7)) * .03; return; }
    const q = T - snap, up = easeOut(q * 5);
    if (who && alive(who)) { crab.position.set(who.pos.x - g.position.x, .1 + up * .3, who.pos.z - g.position.z); crab.rotation.y += .12; }
    crab.scale.setScalar(.95 + up * 1.3 - ss(q, 1.3, 1.6) * 2.2);
    pot.scale.setScalar(Math.max(.001, 1 - q * 4));
    bob.visible = false;
  });
  sfx('castline', e.pos, .8);
  after(.45, () => { splashUp(v3(p.x, p.y + .2, p.z), .8, 3); sfx('clunk', p, .9, .8); });
  zones.push({ c, custom: true, mine: e.id, t0: T, u: T + sp.dur, gone: false, step() {
    if (this.gone || T > this.u) { L2.dead = true; fxImpact('angler', v3(p.x, p.y + .4, p.z), .6); return false; }
    floorCarry(p);
    if (T - this.t0 < 1) return true;
    for (const u of foes(e.team)) if (Math.hypot(u.pos.x - p.x, u.pos.z - p.z) < 1.9 && Math.abs(u.pos.y - p.y) < 1.8) { who = u; break; }
    if (!who) return true;
    snap = T;
    after(1.65, () => { L2.dead = true; });
    const q = midOf(who);
    fxImpact('angler', q, 1.7, true);
    debris(p, 7, 5, .12, '#a87a4a');
    sfx('bite', p, 1.6, .8);
    sfx('stamp', p, 1, 1.3);
    haWord(who, 'SNAP!', '#ffd8b0', '#8a1a0c');
    ctxHurt(c, who, sp.dmg, { st: sp.st });
    return false;
  } });
};

// ---- Drift Net
KIND.netfence = (c, o, dir, t) => {
  const { sp, e } = c, f = flatDir(dir), sx = f.z, sz = -f.x, D = clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), 3, 12), p = e.pos.clone().addScaledVector(f, D), w = sp.w * (1 + .1 * (c.rk - 1)), dur = sp.dur, g = new THREE.Group(), nx = 22, ny = 8, geo = new THREE.PlaneGeometry(w, sp.h, nx, ny).translate(0, sp.h / 2, 0), a = geo.attributes.position, uv = geo.attributes.uv, dents = [], base = Float32Array.from(a.array);
  p.y = groundY(p.x, p.z, e.pos.y + 1);
  geo.own = true;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * .62, uv.getY(i) * sp.h * .62);
  const net = new THREE.Mesh(geo, netMat()), wood = lkMat('agPl', () => pbr('wood', '#b98a56')), floats = new THREE.InstancedMesh(G.sphL, sinkerMat(), 10);
  net.castShadow = true;
  net.frustumCulled = floats.frustumCulled = false;
  g.add(net, floats);
  for (const s of [-1, 1]) { const q = new THREE.Mesh(lkGeo('agPo', () => new THREE.CylinderGeometry(.07, .1, 1, 10).translate(0, .5, 0)), wood); q.position.set(s * w / 2, -.3, 0); q.scale.y = sp.h + .9; q.castShadow = true; g.add(q); const b = new THREE.Mesh(G.sphL, lkMat('agLmp', () => gm('#8ffff0', 6))); b.scale.setScalar(.12); b.position.set(s * w / 2, sp.h + .7, 0); g.add(b); }
  g.position.copy(p);
  g.rotation.y = Math.atan2(f.x, f.z);
  curtains.push({ team: e.team, p, f, sx, sz, w, h: sp.h, u: T + dur, mark(q, s) {
    const x = (q.x - p.x) * sx + (q.z - p.z) * sz, dirn = Math.sign(s.v.dot(f)) || 1;
    dents.push({ x: x, y: q.y - p.y, t: T, d: dirn });
    if (dents.length > 6) dents.shift();
    splashUp(q, .5, 2);
    sfx('netcatch', q, .9, rnd(.9, 1.15));
  } });
  sfx('netopen', p, 1.4, .8);
  addLive(g, dur, k => {
    const s = k * dur, up = easeOut(clamp(s / .35, 0, 1)), out = ss(s, dur - .35, dur);
    g.position.y = p.y - (1 - up) * (sp.h + 1) - out * (sp.h + 1.2);
    for (let i = 0; i < a.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1], q = 1 - Math.pow(Math.abs(x) / (w / 2), 2); let z = Math.sin(T * 1.7 + x * .7) * .16 * q + Math.sin(T * 2.6 + y) * .08 * q, dy = -q * .28 * (y / sp.h);
      for (const d of dents) { const m = T - d.t, r2x = (x - d.x) ** 2 + (y - d.y) ** 2; z += d.d * Math.exp(-r2x * .55) * Math.exp(-m * 3) * Math.cos(m * 15) * 1.1 * Math.min(1, q * 3); }
      a.setXYZ(i, x, y + dy, z);
    }
    a.needsUpdate = true;
    for (let i = 0; i < 10; i++) { const x = (i / 9 - .5) * w * .94, q = 1 - Math.pow(Math.abs(x) / (w / 2), 2); floats.setMatrixAt(i, _m.makeScale(.13, .13, .13).setPosition(x, sp.h - q * .28, Math.sin(T * 1.7 + x * .7) * .16 * q)); }
    floats.instanceMatrix.needsUpdate = true;
  }, () => floats.dispose());
};

// ---- Shellback
const shellGeo = () => lkGeo('agShl', () => {
  const g = new THREE.IcosahedronGeometry(1, 5), p = g.attributes.position, col = [], tl = [], C = new THREE.Color(), cen = [[0, 0]]; for (let i = 0; i < 6; i++) cen.push([Math.cos(i * 1.047) * .56, Math.sin(i * 1.047) * .56]); for (let i = 0; i < 12; i++) cen.push([Math.cos(i * .5236 + .26) * .98, Math.sin(i * .5236 + .26) * .98]);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), D = cen.map(([a, b]) => Math.hypot(x - a, y - b)).sort((a, b) => a - b), e = clamp((D[1] - D[0]) * 6, 0, 1), up = z > 0 ? 1 : .15; p.setXYZ(i, x * .92, y * 1.12, z * up * (.62 + .07 * e)); C.set(z < .02 ? '#e8d8a8' : mixCol('#1f3a22', D[0] < .12 ? '#c8b04a' : '#5f8a3a', e)); col.push(C.r, C.g, C.b); tl.push(0); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('tl', new THREE.Float32BufferAttribute(tl, 1)); g.computeVertexNormals(); return g;
});
CAST_FX.shellback = c => {
  const { sp, e } = c, g = new THREE.Group(), L = [0, 1, 2].map(i => { const o = new THREE.Mesh(shellGeo(), fishMat('shell', { sway: 0, bump: 0, rough: .4, coat: 1, em: '#2a3a10', ei: .5 })); o.castShadow = true; g.add(o); return o; });
  sfx('clunk', e.pos, 1.2, .6);
  addLive(g, sp.dur, (k, dt) => {
    const s = k * sp.dur, inn = easeOut(clamp(s * 3, 0, 1)), jolt = e.model.shield ? e.model.shield.material.uniforms.hit.value : 0;
    g.visible = e.shieldU > T && e.shield > 0 && !e.dead && !seeFp(e);
    g.position.copy(e.model.root.position);
    L.forEach((o, i) => { const a = T * 1.5 + i * 2.094, r = lerp(2.6, .86, inn) + jolt * .15; o.position.set(Math.sin(a) * r, 1.02 + Math.sin(T * 2 + i * 2) * .05, Math.cos(a) * r); o.rotation.set(0, a + (1 - inn) * 5, Math.sin(T * 1.4 + i) * .12, 'YXZ'); o.scale.setScalar(.7 * inn + .001); });
  });
};

// ---- Fish Supper
CAST_FX.fishsupper = c => {
  const e = c.e, full = new THREE.Mesh(supperGeo(), fishMat('sup', { sway: 0, em: '#4a1c04', ei: .5 })), bare = new THREE.Mesh(bonesGeo(), fishMat('bon', { sway: 0, bump: 0, em: '#4a463a', ei: .5 })), g = new THREE.Group();
  full.castShadow = bare.castShadow = true;
  g.add(full, bare);
  sfx('sizzle', e.pos, 1);
  [.25, .45, .65].forEach((t, i) => after(t, () => { if (!e.dead) { sfx('munch', e.pos, .9, 1 + i * .1); const p = v3(e.pos.x + Math.sin(e.yaw) * .5, e.pos.y + 1.6, e.pos.z + Math.cos(e.yaw) * .5); burst(p, 5, { spd: [1, 3], up: 1, life: [.3, .6], s0: .06, s1: .03, tile: 10, c: [.8, .5, .24], add: 0, grav: 9 }); } }));
  addLive(g, 1.25, k => {
    const s = k * 1.25, bite = Math.floor(clamp((s - .25) / .2, -1, 3)) + 1, fly = clamp((s - .8) / .45, 0, 1);
    full.visible = s < .66;
    full.scale.setScalar(1.15);
    bare.visible = !full.visible;
    bare.scale.setScalar(1.15);
    g.visible = !e.dead;
    if (seeFp(e)) { _a.set(-.24, -.2 + (bite % 2) * .02, -.95).applyMatrix4(camera.matrixWorld); g.position.copy(_a); g.rotation.set(0, e.yaw + 1.9, .15, 'YXZ'); g.scale.setScalar(.42 * Math.min(1, s * 9) * (1 - fly)); return; }
    g.position.set(e.pos.x + Math.sin(e.yaw) * .55, e.pos.y + 1.55 + Math.sin(fly * 3.14) * 1.2 - fly, e.pos.z + Math.cos(e.yaw) * .55);
    g.rotation.set(fly * 9, e.yaw + 1.57, Math.sin(s * 30) * .08, 'YXZ');
    g.scale.setScalar(Math.min(1, s * 9) * (1 - fly * .8));
    if (s < .7 && Math.random() < .4) P(g.position.x + rnd(-.3, .3), g.position.y + .1, g.position.z + rnd(-.3, .3), 0, .8, 0, .8, .12, .4, 2, [1, .95, .88], .25, { add: .3 });
  });
};

// ---- Reel In
KIND.reelin = (c, o, dir) => {
  const { sp, e } = c, R = sp.range * (1 + .08 * (c.rk - 1)), b = o.clone().addScaledVector(dir, R), f = ray(o, b, .08), hit = f < 1;
  b.lerpVectors(o, b, f);
  const L = Math.max(.1, b.distanceTo(o) - .8), fly = Math.min(.12, L / 160), D = L / sp.spd, n = new THREE.Group(), t0 = T;
  for (let i = 0; i < 3; i++) { const a = new THREE.Mesh(barbGeo(), hookSteel()); a.rotation.z = i * 2.094; a.castShadow = true; n.add(a); }
  n.scale.setScalar(.8);
  sfx('castline', o, 1.1);
  const tip = v3();
  addLive(n, hit ? D + fly + .3 : .4, k => { const s = k * (hit ? D + fly + .3 : .4), q = clamp(s / fly, 0, 1), back = hit ? 0 : clamp((s - fly) / (.4 - fly), 0, 1); tip.lerpVectors(rodTip(e), b, q * (1 - back)); n.position.copy(tip).addScaledVector(dir, -.35); n.lookAt(_a.copy(n.position).add(dir)); n.scale.setScalar(.8 * (hit ? Math.min(1, (D + fly + .3 - s) * 5) : 1)); });
  holdLine('rl' + e.id, hit ? D + fly : .4, () => e.dead ? null : [rodTip(e), T - t0 < fly || !hit ? tip : b], { w: .022, g: 1.2, c: LINEC, sag: hit ? 0 : .8 });
  if (!hit) {   // nothing to hold on to: no charge for trying
    if (e === me) ui.banner('', 'Nothing in reach to hook', 1.1);
    if (c.own) for (const k of slotsWith(e, sp.id)) { e.cd[k] = T + .6; e.cd[k + 'L'] = .6; }
    return;
  }
  after(fly, () => {
    fxImpact('angler', b, .9);
    sfx('clunk', b, 1, 1.2);
    if (e.dead) return;
    sfx('reelfast', e.pos, 1.2);
    e.dashFx = { u: T + D, el: 'angler' };
    if (!c.own || has(e, 'stun') || changed(e) || has(e, 'freeze') || has(e, 'root')) return;
    if (e.g) e.pos.y += .1;
    e.g = false;
    e.jumps = 0;
    const v = b.clone().sub(v3(e.pos.x, e.pos.y + .9, e.pos.z)).normalize().multiplyScalar(sp.spd), dash = e.dash = { u: T + D, v, hit: new Set() };
    // what is left of the speed at the end, and a hop to get over the edge
    zones.push({ custom: true, step() { if (e.dead) return false; if (e.dash === dash) return true; if (T > dash.u - .1 && !e.g) { e.vel.x = v.x * .36; e.vel.z = v.z * .36; e.vel.y = Math.max(e.vel.y, 5.5 + Math.max(0, v.y) * .13); e.kbT = T + .25; } return false; } });
  });
};

// ---- Ride the Koi
CAST_FX.ridekoi = c => {
  const { sp, e } = c, o = new THREE.Mesh(koiGeo(), koiM()), D = sp.time + .4, last = v3(e.pos.x, e.pos.y, e.pos.z), v = flatDir(facingOf(e)).multiplyScalar(sp.spd * .7);
  o.castShadow = true;
  o.rotation.order = 'YXZ';
  sfx('splash', e.pos, 1.3);
  splashUp(v3(e.pos.x, e.pos.y + .2, e.pos.z), 1.6, 6);
  addLive(o, D, (k, dt) => {
    const s = k * D, on = s < sp.time && !e.dead;
    if (on) { if (Math.hypot(e.vel.x, e.vel.z) > 3) v.set(e.vel.x, e.vel.y, e.vel.z); last.set(e.pos.x, e.pos.y + .1, e.pos.z); } else { last.addScaledVector(v, dt * .7); last.y -= dt * (s - sp.time) * 9; }
    o.position.copy(last);
    o.rotation.set(-Math.atan2(v.y, Math.hypot(v.x, v.z)) * .8 + (on ? 0 : (s - sp.time) * 2.4), Math.atan2(v.x, v.z), 0);
    o.scale.setScalar(1.25 * Math.min(1, s * 14) * clamp((D - s) * 5, 0, 1) * (seeFp(e) ? .8 : 1) + .001);
    if (s < sp.time + .15) for (let i = 0; i < 4; i++) P(last.x + rnd(-.6, .6), last.y + rnd(-.1, .3), last.z + rnd(-.6, .6), -v.x * .12 + rnd(-1, 1), rnd(1.5, 4), -v.z * .12 + rnd(-1, 1), rnd(.4, .8), .13, .04, 14, i ? WATER : EL.angler.l, .85, { add: .3, grav: 11, hdr: 1.2 });
  }, () => splashUp(last, 1, 4));
};

// ============================================================ THE ONE THAT GOT AWAY
// somebody goes for a ride. d: [who called it up, who is swallowed, the circle x y z, which way, how long, which seat]
SHAPE.gulp = span(0, 7);
OWN.add('gulp');
const LEAP_H = 8.5, LEAP_L = 15;
// the middle of its mouth, k from 0 (coming up through the circle) to 1 (going under again on the far side)
const leapAt = (t, yaw, k, out) => out.set(t.x + Math.sin(yaw) * LEAP_L * k, t.y - 1 + Math.sin(k * Math.PI) * LEAP_H, t.z + Math.cos(yaw) * LEAP_L * k);
// as far as it can spit somebody and still have a floor under them: straight on if possible, otherwise to one side, otherwise not so far
function spitWay(p, yaw) {
  for (const V of [21, 16, 11, 6]) for (const x of [0, .5, -.5, 1, -1, 1.7, -1.7, 2.5, -2.5]) {
    const at = q => groundAt(p.x + Math.sin(yaw + x) * V * q, p.z + Math.cos(yaw + x) * V * q, p.y + 1, .2);
    if (at(.6) > -5 && at(.8) > -5 && at(1) > -5) return [yaw + x, V];
  }
  return [yaw + Math.PI, 9];
}
EV.gulp = d => {
  const e = unit(d[0]), u = unit(d[1]), D = clamp(d[6], .4, 2.5);
  if (!e || !u || e.school !== 'angler' || u.minion || u.team === e.team || !alive(u) || has(u, 'safe') || has(u, 'encase')) return;
  const t = v3(d[2], d[3], d[4]), yaw = d[5];
  if (t.distanceTo(u.pos) > 16) return;
  if (isHost() && carrying(u)) dropFlag(u, u.pos.clone());
  const spit = D * .58, t0 = T;   // they come out at the top of the arc, and a little after
  u.st.hidden = { u: T + spit, v: 1 };
  u.dash = null;
  u.leap = null;
  sfx('gulp', u.pos, 1.6);
  if (u === me) ui.banner('', 'Swallowed', 1);
  zones.push({ custom: true, step() {
    if (!alive(u)) return false;
    const k = (T - t0) / D;
    if (T - t0 < spit) {
      if (u.local) { leapAt(t, yaw, clamp(k + .04, 0, 1), u.pos); u.pos.y -= .6; u.vel.set(0, 0, 0); u.g = false; u.gT = -9; }
      return true;
    }
    delete u.st.hidden;
    const p = midOf(u), [a, V] = spitWay(u.pos, yaw + (d[7] % 5 - 2) * .34);
    fxImpact('angler', p, 1.8, true);
    splashUp(p, 1.6, 4);
    sfx('spit', p, 1.5);
    haWord(u, 'PTOOEY!', '#c8f8ff', '#0d3142');
    if (u.local) { delete u.st.stun; u.vel.set(Math.sin(a) * V, 6, Math.cos(a) * V); u.kbT = T + .7; u.g = false; if (u.ai) u.ai.path = null; if (u === me) CAM.jump = 1; }
    return false;
  } });
};
KIND.leviathan = (c, o, dir, t) => {
  const { sp, e } = c, r = sp.r * (1 + .05 * (c.rk - 1)), f = flatDir(dir), yaw = Math.atan2(f.x, f.z), B = makeLeviathan(), D = sp.fly, S = r / 2.5, body = B.g, A = v3(), N = v3(), id = Math.floor(rnd(999));
  groundZone(t, r, 'angler', sp.delay + .1);
  runeCircle(t, EL.angler.c, r, sp.delay + .2);
  waterDisc(t, r * 1.12, sp.delay + .8);
  sfx('deepcall', t, 1.8);
  // a bobber, and something under it that takes an interest
  const bob = new THREE.Mesh(lkGeo('agBob', () => mergeGeometries([dyed(new THREE.SphereGeometry(.13, 16, 8, 0, 6.3, 0, 1.571), '#ff4a34'), dyed(new THREE.SphereGeometry(.13, 16, 8, 0, 6.3, 1.571, 1.571), '#fff8ec'), dyed(new THREE.CylinderGeometry(.014, .014, .22, 6).translate(0, .2, 0), '#2a1a14')])), fishMat('bob', { sway: 0, coat: 1, bump: 0 }));
  bob.scale.setScalar(3.4);
  addLive(bob, sp.delay, k => { const s = k * sp.delay, dip = Math.max(0, Math.sin(s * 9)) * .3 * ss(s, .3, .7) + ss(s, sp.delay - .25, sp.delay) * 1.6; bob.position.set(t.x, t.y + .25 + Math.sin(T * 5) * .05 - dip, t.z); });
  holdLine('lv' + id, sp.delay - .1, () => e.dead ? null : [rodTip(e), v3(bob.position.x, bob.position.y + .9, bob.position.z)], { w: .022, c: LINEC, sag: 1.4, g: .6 });
  const shade = new THREE.Mesh(lkGeo('agShd', () => new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2).scale(.55, 1, 1)), new THREE.MeshBasicMaterial({ color: '#02141c', transparent: true, opacity: 0, depthWrite: false }));
  shade.material.own = true;
  shade.renderOrder = 10;
  addLive(shade, sp.delay + .1, k => { const s = k * (sp.delay + .1), a = s * 2.6; shade.material.opacity = .75 * ss(s, .1, sp.delay); shade.scale.setScalar(r * lerp(.25, .95, k)); shade.position.set(t.x + Math.cos(a) * r * .25 * (1 - k), t.y + .13, t.z + Math.sin(a) * r * .25 * (1 - k)); shade.rotation.y = yaw + (1 - k) * 4; });
  zones.push({ custom: true, u: T + sp.delay, step(dt) { shakeAt(t, dt * 2.2, 34); for (let i = 0; i < 3; i++) { const a = rnd(6.283), q = Math.sqrt(Math.random()) * r; P(t.x + Math.cos(a) * q, t.y + .12, t.z + Math.sin(a) * q, 0, rnd(.6, 2.6), 0, rnd(.4, .8), rnd(.08, .24), .12, 6, EL.angler.l2, .8, { hdr: 1.4 }); } return T < this.u; } });
  body.visible = false;
  let far = false;
  addLive(body, sp.delay + D + .5, k => {
    const s = k * (sp.delay + D + .5) - sp.delay + .16, q = s / D;
    body.visible = s > 0;
    if (s <= 0) return;
    leapAt(t, yaw, q, A);
    leapAt(t, yaw, q + .04, N);
    if (q > 1) { A.y -= (q - 1) * 9; N.y -= (q - 1) * 9 + .5; }
    body.position.copy(A);
    body.up.set(0, 1, 0);
    // straight up out of the water first, then along the arc
    N.sub(A).normalize().lerp(_b.set(0, 1, 0), 1 - ss(q, .02, .24)).normalize();
    body.up.set(-Math.sin(yaw), .001, -Math.cos(yaw)).lerp(_b.set(0, 1, 0), ss(q, .1, .4)).normalize();
    body.lookAt(_a.copy(A).add(N));
    body.scale.setScalar(S * .92);
    B.open(q < .2 ? 1 : q < .3 ? 1 - ss(q, .2, .28) : q < .56 ? 0 : q < .66 ? ss(q, .55, .6) : 1 - ss(q, .66, .8));
    for (let i = 0; i < 6; i++) P(A.x + rnd(-2, 2), A.y + rnd(-3, 1), A.z + rnd(-2, 2), rnd(-1, 1), rnd(-2, 1), rnd(-1, 1), rnd(.5, 1), .2, .06, 14, WATER, .8, { add: .3, grav: 12 });
    if (q > .92 && !far) { far = true; const g = v3(A.x, groundY(A.x, A.z, t.y + 1), A.z); waterDisc(g, r * .9, 1.4); splashUp(v3(g.x, g.y + .3, g.z), 5, 11); sfx('splash', g, 2.2, .6); sfx('boom', g, 1); shakeAt(g, .8, 45); shock(g, r * 1.3, EL.angler.c2, .6); }
  }, () => { body.traverse(q => { if (q.material && q.material.own) q.material.dispose(); }); });
  after(sp.delay, () => {
    const p = v3(t.x, t.y + .5, t.z);
    splashUp(p, 6, 14);
    fxImpact('angler', p, 2.6, true);
    sfx('splash', t, 2.4, .55);
    sfx('boom', t, 1.3, .8);
    sfx('deeproar', t, 1.8);
    wave(v3(t.x, t.y + 1, t.z), 2, .7);
    shakeAt(t, 1.2, 60);
    shock(t, r * 1.4, EL.angler.c2, .6);
    decal(t, r, 'angler', 16);
    let seat = 0;
    if (c.own) inRadius(c, t, r, u => {
      if (body2(u)) { bcast('gulp', [e.id, u.id, r2(t.x), r2(t.y), r2(t.z), +yaw.toFixed(3), D, seat++]); ctxHurt(c, u, sp.dmg, { st: ['stun', D * .58, 1] }); after(D * .58 + .1, () => { if (alive(u)) ctxHurt(c, u, sp.dmg2, {}); }); }
      else ctxHurt(c, u, sp.dmg + sp.dmg2, { kb: v3(0, 12, 0) });
    }, 4.5);
  });
};
const body2 = u => !u.minion && !(u.st && (has(u, 'safe') || has(u, 'encase')));

// ============================================================ A LIGHT IN THE DEEP
KIND.deeplure = (c, o, dir, t) => {
  const { sp, e } = c, r = sp.r * (1 + .05 * (c.rk - 1)), f = flatDir(dir), M = makeLurker(), D = sp.delay + sp.dur, g = M.g, S = 1.5, back = 6.4, lamp = v3(t.x, t.y + 2.3, t.z), after2 = 1.1, bite = sp.bite * (1 + .05 * (c.rk - 1));
  groundZone(t, r, 'angler', D);
  groundZone(t, bite, 'angler', D + .1);
  runeCircle(t, EL.angler.c2, bite, D);
  waterDisc(t, r * .92, D + .9);
  sfx('deepcall', t, 1.6, .7);
  sfx('ult', t, .8);
  // it lies on the far side of its own light, and looks this way
  g.rotation.y = Math.atan2(-f.x, -f.z);
  g.scale.setScalar(S);
  addLive(g, D + after2, k => {
    const s = k * (D + after2), up = easeOut(clamp(s / (sp.delay + .5), 0, 1)), lunge = ss(s, D - .16, D + .04), sink = ss(s, D + .35, D + after2), breath = Math.sin(T * 2.2) * .05;
    const q = lerp(back, 1.4, lunge);
    g.position.set(t.x + f.x * q, t.y - lerp(5.4, -.7, up) + breath + lunge * .9 - sink * 6, t.z + f.z * q);
    g.rotation.x = lunge * .12 - .06;
    M.open(s > D ? 0 : clamp(.22 + breath + ss(s, sp.delay, D - .3) * .85 - ss(s, D - .06, D + .03) * 1.2, 0, 1.05));
    M.lamp.visible = M.stalk.visible = s < D;
    M.lamp.scale.setScalar(1 + .2 * Math.sin(T * 5));
    if (s < D) { M.lamp.getWorldPosition(lamp); holdLight(g, lamp, '#7affea', 80 + 24 * Math.sin(T * 5), 20); P(lamp.x, lamp.y, lamp.z, 0, 0, 0, .06, 1.5, 1.8, 0, [.4, 1, .9], .5, { hdr: 1.6 }); for (let i = 0; i < 2; i++) { const a = rnd(6.283), b = rnd(1, 3); P(lamp.x + Math.cos(a) * b, lamp.y + rnd(-1, 1), lamp.z + Math.sin(a) * b, -Math.cos(a) * b, 0, -Math.sin(a) * b, .9, .05, .03, 14, [.5, 1, .92], 1, { hdr: 3 }); } }
  }, () => { });
  const drag = pullForce(c, t, r, sp.pull, 5);
  zones.push({ c, custom: true, on: T + sp.delay, u: T + D, hum: 0, force(u, F) { if (T > this.on) drag(u, F); }, step(dt) {
    if (T > this.hum) { this.hum = T + .8; sfx('hum', t, .9); }
    for (let i = 0; i < (Q ? 4 : 2); i++) { const a = rnd(6.283), q = r * rnd(.5, 1), l = .7; P(t.x + Math.cos(a) * q, t.y + rnd(.1, 1.6), t.z + Math.sin(a) * q, (-Math.cos(a) * q - Math.sin(a) * 3) / l, .3, (-Math.sin(a) * q + Math.cos(a) * 3) / l, l, .1, .03, i % 2 ? 14 : 6, EL.angler.l2, .8, { hdr: 1.8 }); }
    shakeAt(t, dt * .9, 30);
    if (T < this.u) return true;
    const p = v3(t.x, t.y + 1, t.z);
    fxImpact('angler', p, 3, true);
    splashUp(v3(t.x, t.y + .3, t.z), 5, 10);
    sfx('bite', t, 2.6, .5);
    sfx('boom', t, 1.5, .8);
    sfx('splash', t, 1.8, .7);
    haWord({ pos: v3(t.x, t.y + 1.2, t.z) }, 'CHOMP!', '#d8fff6', '#0d3142');
    wave(p, 2, .7);
    shakeAt(t, 1.3, 60);
    shock(t, bite * 1.6, EL.angler.c, .5);
    decal(t, bite * 1.1, 'angler', 16);
    inRadius(c, t, bite, (u, L) => ctxHurt(c, u, sp.dmg * lerp(1, .75, L / bite), { kb: v3(-f.x * 9, 10, -f.z * 9) }), 4.5);
    return false;
  } });
};

// ============================================================ THE REST
Object.assign(BOT_USE, {
  sethook: (e, t, s, dist) => onHook(e) ? e.catch.until - T < s.hold - .4 : dist < 30,
  crabpot: (e, t, s, dist) => dist < 13,
  netfence: (e, t, s, dist, low) => dist > 5 && (low || (e.lastHit && T - e.lastHit.t < .6)),
  reelin: (e, t, s, dist, low) => dist > 17 && !low,
  leviathan: (e, t, s, dist) => dist < 28,
  deeplure: (e, t, s, dist) => dist < 28
});
for (const k of ['leviathan', 'deeplure']) { GROUNDED.add(k); PLACED.add(k); THROUGH.add(k); }
NEARBY.add('crabpot');
MOVERS.add('reelin');
REACH.push('flycast');
RINGS.angler = { flow: [.05, '#1c8fa8', '#d8fbff', .04, 1], look: 'menukoi', n: 6, s: 1 };

addLayers({
  angler_c: [['n', .2, 'bandpass', 900, 4200, 2.4, .8], ['n', .16, 'highpass', 4200, 6000, 1, .25, .03], ['o', .1, 'triangle', 300, 520, 0, .16]],
  angler_i: [['n', .05, 'highpass', 3600, 2400, 1, .7], ['o', .22, 'triangle', 1180, 900, 0, .16], ['n', .22, 'lowpass', 1500, 260, 1.2, .8, .02], ['o', .14, 'sine', 210, 70, 0, .6]],
  linecrack: [['n', .03, 'highpass', 3200, 5200, .8, 1.6], ['n', .09, 'bandpass', 2600, 900, 1.2, 1.1, .01], ['o', .07, 'sine', 320, 90, 0, .7]],
  splatwall: [['n', .05, 'highpass', 1800, 900, 1, 1.2], ['n', .3, 'lowpass', 1100, 120, 1.2, 1.5], ['o', .26, 'sine', 130, 38, 0, 1.5]],
  whip: [['n', .16, 'bandpass', 1200, 6200, 2.4, .8], ['n', .04, 'highpass', 5200, 5200, .8, 1.4, .085]],
  castline: [['n', .24, 'bandpass', 800, 4800, 2.6, .8], ...[0, 1, 2, 3, 4, 5].map(i => ['n', .014, 'highpass', 4200, 4200, 1, .5, .05 + i * .032])],
  reelfast: [...Array.from({ length: 13 }, (_, i) => ['n', .013, 'highpass', 3600, 3600, 1.2, .8, i * .026]), ['o', .34, 'sawtooth', 180, 460, 0, .1], ['n', .34, 'bandpass', 1400, 3800, 3, .5]],
  hookset: [['o', .5, 'triangle', 1318, 1310, 0, .26], ['o', .4, 'sine', 1976, 1970, 0, .14], ['n', .05, 'highpass', 3600, 3000, 1, .9], ['o', .16, 'sine', 170, 60, 0, .8]],
  netopen: [['n', .3, 'bandpass', 600, 2400, 1.4, 1.1], ['n', .1, 'lowpass', 900, 260, 1, .8, .22]],
  netcatch: [['o', .2, 'triangle', 210, 120, 0, .4], ['n', .12, 'bandpass', 1300, 600, 2, .7]],
  bite: [['n', .04, 'highpass', 2600, 1800, 1, 1.4], ['n', .12, 'lowpass', 1900, 240, 1, 1.4, .01], ['o', .18, 'sine', 170, 48, 0, 1.2], ['n', .06, 'bandpass', 2200, 1200, 2, .8, .05]],
  munch: [['n', .07, 'bandpass', 1500, 700, 2, 1], ['n', .06, 'bandpass', 1900, 900, 2, .8, .06]],
  sizzle: [['n', .8, 'highpass', 4200, 5600, 1, .5], ['n', .7, 'bandpass', 2600, 3200, 2, .3]],
  splash: [['n', .5, 'lowpass', 2600, 300, .9, 1.3], ['n', .45, 'highpass', 2600, 4600, .9, .5, .05], ['o', .24, 'sine', 150, 54, 0, .8]],
  gulp: [['o', .3, 'sine', 420, 90, 0, .9], ['n', .22, 'lowpass', 700, 160, 2, .8, .05], ['o', .16, 'sine', 120, 210, 0, .5, .24]],
  spit: [['n', .26, 'bandpass', 700, 2600, 1.6, 1.2], ['o', .2, 'sine', 110, 330, 0, .7]],
  deepcall: [['o', 1.5, 'sine', 92, 138, 0, .9], ['o', 1.5, 'triangle', 139, 206, 0, .4], ['o', 1.2, 'sine', 277, 415, 0, .16, .15], ['n', 1.2, 'lowpass', 300, 160, 2, .6]],
  deeproar: [['o', 1.2, 'sawtooth', 74, 40, 0, .6], ['o', 1.2, 'sine', 55, 32, 0, 1.2], ['n', 1.1, 'bandpass', 500, 240, 1.4, 1.5]],
  hum: [['o', 1, 'sine', 392, 392, 0, .3], ['o', 1, 'sine', 588, 587, 0, .16], ['o', 1, 'triangle', 784, 783, 0, .05]]
}, { linecrack: -13, splatwall: -9.5, whip: -15.5, castline: -16.5, reelfast: -15, hookset: -14, netopen: -15, netcatch: -17, bite: -11.5, munch: -18, sizzle: -20, splash: -11.5, gulp: -13, spit: -13, deepcall: -11.5, deeproar: -9.5, hum: -20 });
