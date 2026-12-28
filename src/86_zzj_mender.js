// ============================================================ THE MARROWMENDER: his spells. His ultimate, Looming, is in 86_zzk_loom.js
const MEND_G = [.3, 1, .6], BONE_L = [.93, .9, .78];
const menderBone = () => lkMat('mmBone', () => new THREE.MeshStandardMaterial({ color: '#e6dcc4', vertexColors: true, roughness: .7, emissive: '#1f6a42', emissiveIntensity: .22 }));
// one of his hands, much larger. The wrist is at 0, the fingers point down and the palm looks along -z. s: metres long
function bigHand(side, s, curl = .16) {
  const g = new THREE.Group(), h = new THREE.Mesh(giantHand(side, curl), giantHandMat());
  h.castShadow = h.receiveShadow = true; g.add(h);
  g.scale.setScalar(s / .34);
  return g;
}
const glint = (x, y, z, up = 1) => P(x, y, z, rnd(-.25, .25), rnd(.4, 1.2) * up, rnd(-.25, .25), rnd(.5, 1.1), rnd(.05, .11), .015, 14, Math.random() < .7 ? EL.marrow.l : EL.marrow.l2, 1, { hdr: 2.6, fin: .15 });
TRAIL.marrow = (x, y, z, v, big) => { P(x, y, z, v.x * .05 + rnd(-.3, .3), rnd(0, .6), v.z * .05 + rnd(-.3, .3), rnd(.25, .5), .12 * big, .02, 14, Math.random() < .7 ? EL.marrow.l : EL.marrow.l2, .9, { hdr: 2 }); };
IMPACT.marrow = (p, s) => {
  burst(p, 14 * s, { spd: [2, 8 * s], life: [.15, .38], s0: .06, s1: .01, tile: 1, c: EL.marrow.l2, c2: EL.marrow.l, hdr: 4, str: .15, drag: 3 });
  burst(p, 9 * s, { spd: [1, 4 * s], up: 1, life: [.4, .8], s0: .1, s1: .02, tile: 14, c: EL.marrow.l, c2: BONE_L, hdr: 2.2, drag: 2 });
};
DECALS.marrow = (g, blot, cracks, R) => { blot('#1c2a22', 16, 52, 20); g.strokeStyle = 'rgba(120,255,180,.7)'; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = i * .9 + R() * .4; g.lineWidth = 3 + R() * 4; g.beginPath(); g.moveTo(Math.cos(a) * 26, Math.sin(a) * 26); g.quadraticCurveTo(Math.cos(a + .4) * 60, Math.sin(a + .4) * 60, Math.cos(a + .5) * 96, Math.sin(a + .5) * 96); g.stroke(); } };
RINGS.marrow = { flow: [.024, '#2fd880', '#e6ffd2', .02, 0], look: 'mmdia', n: 9, s: 1 };
LOOK.mmdia = () => inGroup([0, 2.4, 0], new THREE.Mesh(lkGeo('mmDi', () => new THREE.OctahedronGeometry(.075).scale(.62, 1.25, .3)), lkMat('mmDiM', () => gm('#4dff9a', 1.6, { color: '#e6dcc4' }))));

// ============================================================ MAIN SPELLS
LOOK.mendslash = sp => { const g = new THREE.Group(); for (const [k, col, y] of [[2.3, '#35ff8c', 0], [1.9, '#b8ffcf', .03]]) { const m = new THREE.Mesh(crescentGeo(), crescentMat(col)); m.scale.setScalar(sp.r * k); m.position.y = y; m.renderOrder = 15; g.add(m); } return g; };
CAST_FX.mendslash = c => { const e = c.e, i = e.mmN = ((e.mmN || 0) + 1) % 2; e.combo = e.combo || 0; setAct(e, 'slash', .42, i); sfx('swish', e.pos, .55, 1.25 + i * .12); };
SHOT_STEP.mendslash = (s, dt) => {
  const met = s.met || (s.met = new Set()), e = s.c.e, n = met.size + s.hit.size, sp = SPELLS.mendslash;
  if (n !== s.thinned) { s.thinned = n; s.sp = Object.assign({}, sp, { dmg: sp.dmg * Math.pow(sp.thin, n) }); }   // weaker for each body it has been through
  _b.copy(s.p).addScaledVector(s.v, dt);
  for (const u of matesOf(e)) if (!met.has(u) && segUnit(s.p, _b, u, s.sp.r + .1) >= 0) { met.add(u); mendFx(s.sp, u); mendMark(s.c, u); if (s.own) giveHeal(e, u, sp.mend * Math.pow(sp.thin, n) * s.c.pw); }
};
HIT_LOOK.mendslash = (p, s) => { IMPACT.marrow(p, .8 * s); sign(p, 'cutdisc', '#4dff9a', .5 * s, .25, { spin: 4 }); };
// heals everybody on his side that ok(u) says yes to, himself only if self
function mendAll(c, ok, amt, self = false) {
  for (const u of [...matesOf(c.e), ...(self ? [c.e] : [])]) if (ok(u)) { mendFx(c.sp, u); mendMark(c, u); if (c.own) giveHeal(c.e, u, amt * c.pw); }
}
KIND.longreach = (c, o, dir) => {
  const { sp, e } = c, i = e.mmN = ((e.mmN || 0) + 1) % 2, d = i ? 1 : -1;
  setAct(e, 'slash', .5, i);
  sfx('swish', e.pos, 1, .8);
  for (let q = 0; q < 4; q++) after(.05 + q * .012, () => { if (!e.dead) sweep(v3(e.pos.x, e.pos.y + 1.45 - q * .2, e.pos.z).addScaledVector(dir, .3), dir, sp.range * (.95 - q * .04), .32 * d + (q - 1.5) * .05, d, .26, EL.marrow.c, .75 * seen(e)); });
  strike(c, dir, { delay: .1, size: .8, shake: .15, sound: 'marrow_i' });
  after(.1, () => { if (!e.dead) mendAll(c, u => inReach(e, u, dir, sp.range, Math.cos(sp.ang)), sp.mend); });
};
KIND.crosscut = (c, o, dir, t) => {
  const { sp, e } = c, r = sp.r * (1 + .06 * (c.rk - 1)), p = t.clone(), f = flatDir(dir), L = p.distanceTo(o);
  if (L > sp.range) p.lerpVectors(o, t, sp.range / L);
  const g = groundY(p.x, p.z, p.y);
  if (p.y - g < .9) p.y = g + .9;   // pointed at the floor: the cross still meets at chest height
  setAct(e, 'slash', .45, e.mmN = ((e.mmN || 0) + 1) % 2);
  if (p.y - g < 2) groundZone(v3(p.x, g, p.z), r, 'marrow', sp.delay + .1);
  sfx('swish', p, .7, 1.4);
  after(sp.delay, () => {
    for (const d of [1, -1]) sweep(v3(p.x, p.y, p.z).addScaledVector(f, -r * .5), f, r * 1.5, .8 * d, d, .32, EL.marrow.c, 1.2);
    if (p.y - g < 2) sign(v3(p.x, g, p.z), 'star', '#4dff9a', r * .8, .35, { flat: 1 });
    fxImpact(sp, p, .9); sfx('marrow_i', p, .9);
    if (p.y - g < 2) decal(v3(p.x, g, p.z), r * .6, 'marrow', 5);
    mendAll(c, u => midOf(u).distanceTo(p) < r + .3, sp.mend);
    inRadius(c, p, r, u => ctxHurt(c, u, sp.dmg));
  });
};
GROUNDED.add('palesun').add('loom');
REACH.push('longreach', 'hollowgaze', 'thousandhands');

// ============================================================ PALE SUN: thrown up, hangs there, and shoots healing beams
const sunRing = () => new THREE.Mesh(lkGeo('mmRg', () => mergeGeometries([new THREE.RingGeometry(.985, 1, 96), new THREE.RingGeometry(.95, .957, 96)]).rotateX(-Math.PI / 2)), Object.assign(new THREE.MeshBasicMaterial({ color: new THREE.Color(EL.marrow.c).multiplyScalar(1.5), transparent: true, opacity: .7, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), { own: true }));
function sunOrb() {
  const g = new THREE.Group(), core = new THREE.Mesh(G.sphL, lkMat('mmCo', () => gm('#b8ffd0', 5))), cage = new THREE.Mesh(lkGeo('mmCg', () => sewn(Array.from({ length: 7 }, (_, i) => inked(new THREE.TorusGeometry(.5, .035, 7, 26, Math.PI * .82).rotateZ(Math.PI * .09).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).rotateY(i / 7 * 6.283))))), menderBone());
  core.scale.setScalar(.27);
  g.add(core, cage);
  g.userData = { core, cage };
  return g;
}
KIND.palesun = (c, o, dir, t) => {
  const { sp, e } = c, r = sp.r * (1 + .05 * (c.rk - 1)), from = e.model.root.visible ? e.model.tip(v3()) : o.clone(), up0 = v3(t.x, t.y + 1, t.z), top = v3(t.x, t.y + 6.2, t.z), k0 = ray(up0, top, .4), hang = v3(t.x, lerp(up0.y, top.y, Math.max(.2, k0 - .08)), t.z), fly = .55, end = T + fly + sp.dur;
  const g = sunOrb(), ring = sunRing(), t0 = T;
  let next = T + fly + .1, open = false;
  setAct(e, 'throw', .6);
  sfx('swish', e.pos, .9, .7);
  const L = addLive(g, fly + sp.dur + .4, (k, dt) => {
    const s = T - t0, q = clamp(s / fly, 0, 1), out = clamp((end + .35 - T) * 3, .001, 1);
    g.position.lerpVectors(from, hang, q);
    g.position.y += Math.sin(q * Math.PI) * 2.4 + (q >= 1 ? Math.sin(T * 1.8) * .12 : 0);
    g.rotation.y += dt * (q < 1 ? 9 : 1.2);
    g.userData.cage.scale.set(1 + .14 * Math.sin(T * 3), 1, 1 + .14 * Math.sin(T * 3));
    g.userData.core.scale.setScalar((.25 + .04 * Math.sin(T * 11)) * (g.kick > T ? 1.5 : 1));
    g.scale.setScalar((.35 + .75 * easeOut(q)) * out);
    holdLight(g, g.position, EL.marrow.c, 46 * out, r * 1.7);
    if (Math.random() < dt * 40) glint(g.position.x + rnd(-.5, .5), g.position.y + rnd(-.5, .5), g.position.z + rnd(-.5, .5), -.6);
  }), R = addLive(ring, fly + sp.dur + .4, () => { const q = clamp((T - t0 - fly) * 3, .001, 1); ring.position.set(t.x, t.y + .09, t.z); ring.scale.setScalar(r * easeOut(q)); ring.rotation.y = T * .15; ring.material.opacity = .7 * clamp((end + .3 - T) * 3, 0, 1) * q; });
  zones.push({ custom: true, step(dt) {
    if (T > end) { sfx('snuffout', hang, .8, 1.3); burst(hang, 20, { spd: [1, 5], life: [.4, .9], s0: .1, s1: .02, tile: 14, c: EL.marrow.l, c2: EL.marrow.l2, hdr: 3, drag: 2 }); return false; }
    if (!open && T - t0 > fly) { open = true; sfx('sunopen', hang, 1.3); bubble(hang, 1.8, EL.marrow.c, .4); shock(t, r, EL.marrow.c, .6); }
    if (open && Math.random() < dt * 18) { const a = rnd(6.283), q = Math.sqrt(Math.random()) * r, x = t.x + Math.cos(a) * q, z = t.z + Math.sin(a) * q; glint(x, groundY(x, z, t.y) + .1, z, 1.3); }
    if (T > next) {
      next += .5;
      let any = 0;
      for (const u of [...matesOf(e), ...(e.dead ? [] : [e])]) {
        const q = midOf(u);
        if (Math.hypot(u.pos.x - t.x, u.pos.z - t.z) > r || Math.abs(u.pos.y - t.y) > 7 || !los(g.position, q)) continue;
        any = 1;
        rayMesh(g.position.clone(), q, .15, 'marrow', .3); rayMesh(g.position.clone(), q, .05, 'marrow', .38);
        for (let i = 0; i < 5; i++) glint(q.x + rnd(-.4, .4), q.y + rnd(-.6, .5), q.z + rnd(-.4, .4));
        if (c.own) giveHeal(e, u, sp.heal * .5 * c.pw);
      }
      if (any) { g.kick = T + .1; sfx('sunbeam', hang, .6, rnd(.95, 1.08)); }
    }
    return true;
  } });
};

// ============================================================ FOR ONE TEAMMATE
for (const id of ['giveflesh', 'ribcage', 'lendhunger']) CAST_FX[id] = c => setAct(c.e, 'offer', .6);
// ---- Give Flesh. The price is taken by the host, and shown on every machine
OWN.add('gaveflesh');
SHAPE.gaveflesh = [0, 1];
EV.gaveflesh = d => { const u = ents.get(d[0]); if (!u || u.dead || u.school !== 'marrow' || !(d[1] > 0)) return; u.hp = Math.max(1, u.hp - Math.min(30, d[1])); if (u === me) ui.num(u, '-' + Math.round(d[1]), '#ffb0a0'); };
HELP.giveflesh = (c, u) => {
  const { sp, e } = c, self = u === e, a = self ? midOf(u) : e.model.tip(v3());
  sfx('sunopen', u.pos, 1, .8);
  if (!self) {
    const g = new THREE.Group();
    for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(lkGeo('mmDi2', () => sewn([inked(new THREE.OctahedronGeometry(.11).scale(.6, 1.5, .4))])), menderBone()); m.castShadow = true; g.add(m); }
    addLive(g, .5, k => { const b = midOf(u); g.children.forEach((m, i) => { const q = clamp(k * 1.5 - i * .05, 0, 1); m.position.lerpVectors(a, b, q * q); m.position.y += Math.sin(q * 3.14) * (.5 + i % 3 * .3); m.position.x += Math.sin(i * 2.1 + q * 5) * .3 * Math.sin(q * 3.14); m.rotation.set(T * 7 + i, T * 5, i); m.scale.setScalar(q > 0 && q < 1 ? 1 : .001); }); });
    if (c.own) bcast('gaveflesh', [e.id, sp.cost]);
  }
  after(self ? .1 : .34, () => { if (!alive(u)) return; mendFx(sp, u); bubble(midOf(u), 1.5, EL.marrow.c, .35); shock(u.pos, 1.8, EL.marrow.c, .4); if (c.own) giveHeal(e, u, sp.heal * c.pw * (self ? .5 : 1)); });
};
// ---- Ribcage
const ribsGeo = () => lkGeo('mmRibs', () => sewn([...both(s => [0, 1, 2, 3, 4].map(i => { const y = .55 + i * .27, w = [.52, .62, .66, .62, .5][i]; return inked(curveTube([[s * .05, y + .1, -w], [s * w * .8, y + .14, -w * .62], [s * w, y + .02, 0], [s * w * .8, y - .12, w * .66], [s * .1, y - .16, w * .92]], .045, .026, 24, 7), (x, yy, z) => .9 - Math.max(0, -z) * .35); })).flat(), ...Array.from({ length: 7 }, (_, i) => inked(nub(.07, 0, .5 + i * .22, -.6, 1.1, .8, 1), () => .8)), inked(nub(.05, 0, .98, .6, 1, 7, .5))]));
HELP.ribcage = (c, u) => {
  const { sp, e } = c, amt = sp.amt * c.pw;
  armourUp(c, u, amt, amt, sp.dur);
  u.st.ribs = { u: T + sp.dur, v: 1, by: e.id };
  const mine = u.st.ribs;
  sfx('ribs', u.pos, 1.2);
  fitted(c, u, () => { const g = new THREE.Group(), m = new THREE.Mesh(ribsGeo(), menderBone()); g.add(m); g.userData.m = m; return g; }, sp.dur, () => u.st.ribs === mine && u.shieldU > T && u.shield > 0, (g, w, s) => { const q = .92 + .5 * Math.max(0, 1 - s * 7) + Math.sin(T * 3) * .015; g.userData.m.scale.set(q, 1, q); }, false);
  zones.push({ custom: true, step() {
    if (!alive(u) || u.st.ribs !== mine) return false;
    if (T < mine.u - .06) return true;
    const left = u.shieldU > T - .1 ? Math.min(u.shield, amt) : 0;
    delete u.st.ribs;
    if (left > 1) { mendFx(sp, u); burst(midOf(u), 16, { spd: [1, 5], life: [.3, .7], s0: .1, s1: .04, tile: 10, c: BONE_L, add: 0, grav: 9, spin: 8 }); if (c.own) giveHeal(e, u, left); }
    return false;
  } });
};
WORN.ribcage = 'ribs';
// ---- Lend Hunger: read by hurt() in 80_game.js
const hungerOf = e => e.st && has(e, 'hunger') ? e.st.hunger.v : 0;
HELP.lendhunger = (c, u) => {
  const { sp, e } = c;
  u.st.hunger = { u: T + sp.dur, v: Math.min(.6, sp.share * (.85 + .15 * c.rk)), by: e.id };
  sfx('growl', u.pos, .8, .7); sfx('sunbeam', u.pos, 1, .6);
  shock(u.pos, 1.8, EL.marrow.c, .4);
  overhead(c, u, 'hunger', sp.dur, () => { const g = new THREE.Group(); for (const [ge, m] of [[veilGeo(true), lkMat('mmMk', () => new THREE.MeshStandardMaterial({ map: maskArt('face'), emissiveMap: maskArt('lit'), emissive: EL.marrow.c, emissiveIntensity: 3, roughness: .5 }))], [veilGeo(false), lkMat('mmMk2', () => new THREE.MeshStandardMaterial({ map: maskArt('plain'), roughness: .5 }))]]) { const q = new THREE.Mesh(ge, m); q.scale.setScalar(1.3); g.add(q); } return g; }, (g, dt) => { g.rotation.y = u.yaw; if (Math.random() < dt * 10) glint(g.position.x + rnd(-.2, .2), g.position.y, g.position.z + rnd(-.2, .2)); });
};

// ============================================================ FOR EVERYBODY NEARBY
KIND.lastrites = c => {
  const { sp, e } = c, r = sp.r * (1 + .05 * (c.rk - 1)), p = e.pos.clone();
  setAct(e, 'lift', .7);
  sfx('sunopen', p, 1.4, 1.1);
  shock(p, r, EL.marrow.c, .6); shock(p, r * .65, EL.marrow.c2, .45); bubble(v3(p.x, p.y + 1, p.z), r * .8, EL.marrow.c, .4);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; sweep(v3(p.x, p.y + .5, p.z), v3(Math.sin(a), 0, Math.cos(a)), r * .8, .2, i % 2 ? 1 : -1, .35, EL.marrow.c, .35); }
  mendAll(c, u => u.pos.distanceTo(p) < r, sp.heal, true);
  for (const u of [...matesOf(e), e]) if (u.pos.distanceTo(p) < r) for (const n of ['burn', 'poison', 'bleed', 'slow', 'root', 'heavy', 'blind', 'laugh', 'freeze', 'stun', ...NEW_AILS]) delete u.st[n];
};
// ---- Cradle: solid from the wrist up, open to everybody who stands by the palm
KIND.cradle = (c, o, dir, t) => {
  const { sp, e } = c, f = flatDir(dir), yaw = Math.atan2(f.x, f.z), D = clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), 2.6, 9), p = e.pos.clone().addScaledVector(f, D), dur = sp.dur * (1 + .15 * (c.rk - 1)), w = sp.w * (1 + .08 * (c.rk - 1)), h = bigHand(1, 4.9, .11), g = new THREE.Group();
  p.y = groundY(p.x, p.z, e.pos.y + 1);
  setAct(e, 'lift', .7);
  if (!DRY.on) W.temp.push(Object.assign(boxCol(p.x, p.y - .5, p.z, w, sp.h + .5, .8), { u: T + dur, c: Math.cos(yaw), s: Math.sin(yaw) }));
  h.rotation.set(Math.PI, 0, 0); h.position.y = -.35; h.scale.x *= 1.25;   // fingers up. Turned over, the palm looks along +z, so the group faces back at him
  g.add(h); g.position.copy(p); g.rotation.y = yaw + Math.PI;
  sfx('handrise', p, 1.4); shakeAt(p, .4); debris(p, 14, 7, .18, '#8a8272'); decal(p, 2.4, 'marrow', dur + 3);
  addLive(g, dur, k => { const s = k * dur, up = easeOut(s / .4), out = clamp((s - dur + .4) / .4, 0, 1); h.position.y = -.35 - 5.4 * (1 - up + out * out); h.rotation.z = Math.sin(T * 1.3) * .012; });
  for (const u of ents.values()) if (u.local && !u.dead) pushOut(u.pos, PR, u.pos.y + .1, u.pos.y + PH);
  let next = T + .5;
  zones.push({ c, custom: true, u: T + dur - .4, step(dt) {
    const q = _a.copy(p).addScaledVector(f, -1.4);
    if (Math.random() < dt * 24) { const a = rnd(6.283), z = rnd(sp.r); glint(q.x + Math.cos(a) * z * .7, p.y + .1, q.z + Math.sin(a) * z * .7, 1.4); }
    if (T > next) { next += .5; for (const u of [...matesOf(e), e]) if (alive(u) && Math.hypot(u.pos.x - q.x, u.pos.z - q.z) < sp.r && Math.abs(u.pos.y - p.y) < 3 && c.own) giveHeal(e, u, sp.heal * .5 * c.pw); }
    return T < this.u;
  } });
};

// ============================================================ ATTACKS
BURST_IN.handfall = (c, t, r, D) => {
  const h = bigHand(1, r * 2, .1), g = new THREE.Group(), turn = Math.atan2(t.x - c.e.pos.x, t.z - c.e.pos.z);
  setAct(c.e, 'press', D + .25);
  h.remove(h.children[1]);   // no arm: it would hang in front of his own camera
  h.rotation.x = -Math.PI / 2; h.position.z = -r * .85;   // laid flat: fingers forward, palm down
  g.add(h); g.rotation.y = turn;
  addLive(g, D + .9, k => { const s = k * (D + .9), q = clamp(s / D, 0, 1), out = clamp((s - D - .45) / .4, 0, 1); g.position.set(t.x, t.y + .3 + 13 * (1 - Math.pow(q, 3)) + out * out * 9, t.z); g.scale.setScalar(Math.max(.001, easeOut(q * 3) * (1 - out))); h.rotation.x = -Math.PI / 2 + .35 * (1 - q); });
};
BURST_OUT.handfall = (c, t, r) => { sfx('stomp', t, 1.6, .7); sfx('boom', t, .8); shock(t, r * 1.4, EL.marrow.c, .5); decal(t, r, 'marrow', 9); debris(t, 18, 8, .2, '#8a8272'); shakeAt(t, .7, 36); wave(v3(t.x, t.y + .5, t.z), .8, .4); puffs(v3(t.x, t.y + .2, t.z), 12, 5, [.5, .47, .4], .6, .4); };
BURST_IN.gravegrasp = (c, t, r, D) => {
  setAct(c.e, 'lift', D + .2);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * 6.283 + rnd(.5), q = i ? r * rnd(.5, .85) : 0, h = bigHand(i % 2 ? 1 : -1, rnd(1, 1.35), .3), g = new THREE.Group(), x = t.x + Math.cos(a) * q, z = t.z + Math.sin(a) * q, y = groundY(x, z, t.y);
    h.rotation.x = Math.PI; g.add(h); g.rotation.set(0, -a + 1.57, 0); g.position.set(x, y, z);
    addLive(g, D + 1.5, k => { const s = k * (D + 1.5), up = easeOut((s - i * .04) / D), out = clamp((s - D - 1.1) / .35, 0, 1), shut = smooth01(s, D - .06, D + .1); h.position.y = -1.7 * (1 - up + out); h.rotation.x = Math.PI + .5 * shut + Math.sin(T * 9 + i) * .05; });
  }
  sfx('handrise', t, .9, 1.4);
};
BURST_OUT.gravegrasp = (c, t, r) => { sfx('ribs', t, 1, .8); decal(t, r, 'marrow', 6); debris(t, 8, 5, .13, '#8a8272'); };
STATES.add('wither');
NEW_AILS.push('wither');
KIND.hollowgaze = (c, o, dir) => {
  const { sp, e } = c, r = sp.range * (1 + .04 * (c.rk - 1)), at = v3(e.pos.x, e.pos.y + 1.85, e.pos.z).addScaledVector(dir, .3), side = v3(-dir.z, 0, dir.x).normalize();
  setAct(e, 'gaze', .8);
  sfx('hushed', e.pos, 1.3, .7); sfx('growl', e.pos, .5, .5);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) after(i * .03, () => {
    if (e.dead) return;
    const a = at.clone().addScaledVector(side, s * .06); a.y += .1 - i * .035;
    const d = dir.clone().applyAxisAngle(_c.set(0, 1, 0), s * (.06 + .075 * i)).multiplyScalar(r * .9), b = a.clone().add(d), k = ray(a, b, .05);
    rayMesh(a, a.clone().lerp(b, k),   .032 * seen(e), 'marrow', .32);
  });
  after(.12, () => { if (e.dead) return; for (const u of foes(e.team)) { const q = midOf(u), v = q.clone().sub(o), L = v.length(); if (L > r || !(L < 1.6 || v.normalize().dot(dir) > Math.cos(sp.ang)) || !exposed(o, u, q)) continue; fxImpact(sp, q, .9); puffs(q, 6, 2, [.12, .2, .15], .4, .5); ctxHurt(c, u, sp.dmg, { st: sp.st }); } });
};

// ============================================================ DRIFT
KIND.drift = c => {
  const { sp, e } = c, D = sp.dur * (.85 + .15 * c.rk), met = new Set([e]);
  for (const n of ['slow', 'root', 'heavy']) delete e.st[n];
  e.st.light = { u: T + D, v: sp.val };
  setAct(e, 'lift', .6);
  sfx('sunbeam', e.pos, 1.2, .7); sfx('swish', e.pos, .8, .6);
  shock(e.pos, 2.2, EL.marrow.c, .45);
  if (c.own) { e.vel.y = Math.max(e.vel.y, 6.5); e.g = false; }
  zones.push({ custom: true, u: T + D, step(dt) {
    if (e.dead) return false;
    if (Math.random() < dt * 45) glint(e.pos.x + rnd(-.4, .4), e.pos.y + rnd(.1, 1.7), e.pos.z + rnd(-.4, .4), .4);
    mendAll(c, u => !met.has(u) && u.pos.distanceTo(e.pos) < 2.8 && !!met.add(u), sp.heal);
    return T < this.u;
  } });
};

// ============================================================ A THOUSAND MERCIES
KIND.thousandhands = c => {
  const { sp, e } = c, r = sp.r * (1 + .05 * (c.rk - 1)), end = T + sp.dur, ring = sunRing();
  let tick = T + .3, cut = 0;
  setAct(e, 'whirl', sp.dur);
  sfx('handrise', e.pos, 1.2, .8); sfx('sunopen', e.pos, 1.6, .7);
  shock(e.pos, r, EL.marrow.c, .7); bubble(v3(e.pos.x, e.pos.y + 1, e.pos.z), r * .8, EL.marrow.c, .5);
  const L = addLive(ring, sp.dur + .3, k => { const s = k * (sp.dur + .3); ring.position.set(e.pos.x, groundY(e.pos.x, e.pos.z, e.pos.y) + .1, e.pos.z); ring.scale.setScalar(r * easeOut(s * 3) + .001); ring.material.opacity = .8 * clamp((sp.dur + .3 - s) * 3, 0, 1); });
  zones.push({ c, custom: true, step(dt) {
    if (e.dead || T > end) { L.dead = true; return false; }
    cut += dt * (Q ? 75 : 40);
    while (cut > 1) {
      cut--;
      const a = rnd(6.283), q = Math.sqrt(Math.random()) * r * .9, x = e.pos.x + Math.cos(a) * q, z = e.pos.z + Math.sin(a) * q, near = e === me && q < 2.6, b = rnd(6.283);
      if (near) continue;   // never across his own eyes
      sweep(v3(x, e.pos.y + rnd(.3, 2.6), z), v3(Math.sin(b), rnd(-.4, .4), Math.cos(b)), rnd(.9, 2.1), rnd(-1.4, 1.4), Math.random() < .5 ? 1 : -1, rnd(.16, .28), Math.random() < .7 ? EL.marrow.c : '#c8ffb0', .75);
    }
    holdLight(ring, v3(e.pos.x, e.pos.y + 3, e.pos.z), EL.marrow.c, 40, r * 1.6);
    if (T > tick) {
      tick += .25;
      sfx('swish', e.pos, .5, rnd(1, 1.6));
      const near = u => Math.hypot(u.pos.x - e.pos.x, u.pos.z - e.pos.z) < r && Math.abs(u.pos.y - e.pos.y) < 4;
      if (c.own) { for (const u of [...matesOf(e), e]) if (near(u)) giveHeal(e, u, sp.heal * .25 * c.pw); inRadius(c, e.pos, r, u => ctxHurt(c, u, sp.dmg * .25)); }
    }
    return true;
  } });
};

// ============================================================ HIS FEET, AND WHAT COMPUTER WIZARDS DO
HELD.marrow = noStaff;
Object.assign(BOT_USE, {
  longreach: (e, t, s, dist) => dist < s.range, crosscut: (e, t, s, dist) => dist < s.range, hollowgaze: (e, t, s, dist) => dist < s.range * .85,
  longarms: () => false,   // a computer only uses it to reach a hurt teammate, through botHelp
  drift: (e, t, s, dist, low) => low || dist > 20, loom: () => true, thousandhands: (e, t, s, dist) => dist < s.r * .8, cradle: (e, t, s, dist, low) => dist > 6 && low
});
PLACED.add('crosscut');
{ const hurtNear = (e, r, k, n = 1) => matesOf(e).concat(e).filter(u => u.pos.distanceTo(e.pos) < r && u.hp < u.maxHp * k).length >= n;
  Object.assign(BOT_HELP, { palesun: (e, s) => hurtNear(e, s.r, .75), lastrites: (e, s) => hurtNear(e, s.r, .7), thousandhands: (e, s) => hurtNear(e, s.r, .55, 2) }); }
Object.assign(supportLabels, { ribs: ['Ribcage', '#ffeccb'], hunger: ['Hungry', '#8dffb8'], wither: ['Withered', '#b9c9ae'] });

addLayers({
  marrow_c: [['n', .14, 'bandpass', 1500, 4200, 2, .5], ['o', .2, 'sine', 392, 587, 0, .2]],
  marrow_i: [['n', .16, 'bandpass', 2600, 700, 1.6, .8], ['o', .3, 'sine', 587, 584, 0, .2], ['o', .16, 'sine', 170, 60, 0, .5]],
  mendtone: [['o', .5, 'sine', 587, 784, 0, .26], ['o', .45, 'sine', 880, 1174, 0, .13, .07]],
  sunopen: [['n', .8, 'bandpass', 500, 2600, 1, .7], ['o', 1.2, 'sine', 294, 294, 0, .4], ['o', 1.1, 'sine', 440, 440, 0, .3, .06], ['o', 1, 'triangle', 880, 878, 0, .1, .14]],
  sunbeam: [['o', .5, 'sine', 880, 1320, 0, .22], ['n', .25, 'bandpass', 3000, 5200, 2, .3]],
  ribs: [['n', .05, 'bandpass', 1400, 600, 2, 1], ['n', .05, 'bandpass', 1100, 500, 2, 1, .07], ['n', .06, 'bandpass', 900, 400, 2, 1, .13], ['o', .16, 'sine', 160, 60, 0, .8, .13]],
  handrise: [['n', 1, 'lowpass', 240, 900, 1, 1.2], ['o', .8, 'sine', 60, 38, 0, 1], ['n', .3, 'bandpass', 700, 300, 2, .5, .2]],
  loomslam: [['n', .5, 'lowpass', 900, 70, 0, 2.2], ['o', .9, 'sine', 82, 26, 0, 2], ['n', 1.3, 'lowpass', 240, 90, .05, .8]],
  loomrise: [['o', 3, 'sine', 48, 36, 0, 1.1], ['o', 3, 'triangle', 73, 72, 0, .5, .2], ['o', 2.6, 'sine', 147, 146, 0, .3, .5], ['n', 2.6, 'lowpass', 160, 620, 1, 1.2], ['o', 2, 'sine', 220, 208, 0, .16, 1]],
  loomhum: [['o', 1.3, 'sine', 294, 294, 0, .2], ['o', 1.3, 'sine', 58, 56, 0, .5], ['n', 1.2, 'lowpass', 420, 300, 1, .35]]
}, { mendtone: -18, sunopen: -13, sunbeam: -20, ribs: -13, handrise: -11, loomrise: -8, loomslam: -5, loomhum: -17 });
