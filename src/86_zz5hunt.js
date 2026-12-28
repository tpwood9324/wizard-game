// ============================================================ THE HUNTRESS: arrows that seek, a sky full of them, and a pair of wings
const shaftM = () => lkMat('huS', () => gm('#b9c6ff', 2.6, { color: '#eef2ff', side: THREE.DoubleSide }));
const headM = () => lkMat('huH', () => gm('#ffffff', 6));
const arrowGeo = () => lkGeo('huA', () => { const K = arrowParts(); return mergeGeometries([K.shaft, K.head, K.vanes].map(g => { for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); return g; })); });
// flying arrows are drawn thicker than the one on the string, so they read at a distance
LOOK.arrow = () => {
  const a = new THREE.Mesh(arrowGeo(), shaftM()), h = new THREE.Mesh(G.sphL, headM());
  a.scale.set(2, 2, 1.15);
  a.position.z = -.6;
  h.scale.set(.05, .05, .15);
  h.position.z = .5;
  return inGroup([0, 0, 9], a, h);
};
LOOK.greatarrow = () => {
  const g = LOOK.arrow(), s = new THREE.Mesh(lkGeo('huR', () => new THREE.OctahedronGeometry(.11).scale(1, 1, 2.2)), headM());
  g.userData.q.children[0].scale.set(3.4, 3.4, 1.7);
  g.userData.q.children[0].position.z = -.9;
  s.position.z = .75;
  g.userData.q.add(s);
  return g;
};
LOOK.hawk = () => {
  const b = makeHawk(true);
  b.root.scale.setScalar(.62);
  const g = inGroup(null, b.root);
  g.userData.beat = k => b.beat(T * 17 + k * 1.7, .85);
  return g;
};

// feathers shaken loose
const plumes = (p, n, o = {}) => burst(p, n, Object.assign({ spd: [1, 4], life: [.7, 1.6], s0: .15, s1: .1, tile: 8, c: [.95, .97, 1], c2: [.6, .68, .95], a: .95, add: .15, drag: 2.2, grav: 1.4, spin: 6 }, o));
TRAIL.hunt = (x, y, z, v, big) => {
  P(x, y, z, rnd(-.4, .4), rnd(-.4, .3), rnd(-.4, .4), rnd(.25, .55), .07 * big, .01, 14, Math.random() < .5 ? EL.hunt.l : EL.hunt.l2, 1, { hdr: 2.6 });
  if (Math.random() < .12) P(x, y, z, rnd(-.6, .6), rnd(-.2, .4), rnd(-.6, .6), .8, .09, .06, 8, [.9, .94, 1], .8, { add: .2, grav: 1, spin: 5 });
};
IMPACT.hunt = (p, s) => {
  burst(p, 18 * s, { spd: [4, 12 * s], life: [.14, .38], s0: .05, s1: .01, tile: 1, c: EL.hunt.l2, c2: EL.hunt.l, hdr: 4.5, str: .15, drag: 3 });
  burst(p, 2, { spd: [0, .3], life: [.16, .26], s0: .7 * s, s1: .1, tile: 9, c: EL.hunt.l, hdr: 1.6 });
  plumes(p, 6 * s, { spd: [1, 4 * s] });
};
DECALS.hunt = g => {
  g.strokeStyle = 'rgba(12,14,34,.75)';
  g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { g.save(); g.rotate(i * .7 + .2); g.lineWidth = 5; g.beginPath(); g.moveTo(16, 0); g.lineTo(60 + (i * 37 % 40), 0); g.stroke(); g.restore(); }
  g.fillStyle = 'rgba(190,204,255,.5)';
  g.beginPath();
  g.arc(0, 0, 40, .6, 5.68);
  g.arc(20, 0, 32, 5.3, .98, true);
  g.fill();
};
ZONE_FX.hunt = (x, y, z) => {
  P(x, y + .1, z, 0, rnd(.4, 1.3), 0, rnd(1, 1.7), .07, .02, 14, Math.random() < .5 ? EL.hunt.l : EL.hunt.l2, 1, { hdr: 2.4, fin: .2 });
  if (Math.random() < .25) P(x, y + rnd(1, 3), z, rnd(-.2, .2), -.35, rnd(-.2, .2), 1.7, .12, .1, 8, [.92, .95, 1], .8, { add: .2, spin: 3, fin: .2 });
};

// ---- the bow itself. loose: the string goes now. aimHigh: she shoots at the sky
const loose = e => { e.model.A.shotT = T; };
const aimHigh = e => { loose(e); e.model.A.skyT = T; };
CAST_FX.hunt = c => { if (c.sp.kind === 'bolt') loose(c.e); };
CAST_FX.falcon = c => { loose(c.e); sfx('screech', c.e.pos, 1); plumes(c.e.model.tip(v3()), 14); };
CAST_FX.arrowrain = c => {
  const e = c.e, p = e.model.tip(v3()), o = LOOK.greatarrow(), tr = new Trail(EL.hunt.c, .3, 16);
  aimHigh(e);
  o.scale.setScalar(.8);
  // up it goes
  addLive(o, .6, k => { o.position.set(p.x, p.y + k * 34, p.z); o.lookAt(_a.set(p.x, p.y + 90, p.z)); tr.step(o.position); }, () => tr.end());
};

// ---- Rain of Arrows: one mesh for all of them. Each falls at its own moment, sticks in the floor, and stays there until the end
KIND.arrowrain = (c, o, dir, t, R) => {
  const { sp, e } = c, r = sp.r * (1 + .08 * (c.rk - 1)), n = Q ? sp.n : Math.ceil(sp.n * .6), fall = .3, on = T + sp.delay, off = on + sp.dur, stay = 1.1, D = sp.delay + sp.dur + stay;
  const im = new THREE.InstancedMesh(arrowGeo(), shaftM(), n), L = [], s = new THREE.Vector3(1.8, 1.8, 1.15), m = new THREE.Matrix4(), q = v3(), t0 = T;
  for (let i = 0; i < n; i++) {
    const a = R() * 6.283, d = Math.sqrt(R()) * r, x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d, f = v3(.2 + (R() - .5) * .16, -1, .1 + (R() - .5) * .16).normalize();
    L.push({ p: v3(x, groundY(x, z, t.y + 1), z), f, at: sp.delay - fall + i / n * sp.dur, r: new THREE.Quaternion().setFromUnitVectors(v3(0, 0, 1), f), sink: .75 + R() * .15, state: 0 });
  }
  im.frustumCulled = false;
  im.castShadow = false;
  groundZone(t, r, 'hunt', sp.delay + sp.dur);
  runeCircle(t, EL.hunt.c, r, sp.delay + .3);
  const place = () => {
    const now = T - t0, out = clamp((D - now) / .4, 0, 1);
    L.forEach((A, i) => {
      const k = clamp((now - A.at) / fall, 0, 1);
      if (now < A.at) { im.setMatrixAt(i, m.makeScale(0, 0, 0)); return; }
      if (!A.state) { A.state = 1; P(A.p.x - A.f.x * 21, A.p.y + 21, A.p.z - A.f.z * 21, A.f.x * 70, A.f.y * 70, A.f.z * 70, fall, .09, .06, 15, EL.hunt.l2, .8, { hdr: 2.6, str: .05 }); }
      if (k >= 1 && A.state < 2) {
        A.state = 2;
        burst(A.p, 3, { spd: [1, 4], up: 2, life: [.15, .35], s0: .05, s1: .01, tile: 1, c: EL.hunt.l2, hdr: 4, str: .12, grav: 8 });
        if (i % 3 === 0) sfx('arrowhit', A.p, .5, .85 + (i % 5) * .09);
        if (i % 9 === 0) { flash(v3(A.p.x, A.p.y + .6, A.p.z), EL.hunt.c, 10, .22, 9); decal(A.p, .7, 'hunt', 6); }
      }
      // once it has landed it quivers, then holds still
      const w = k >= 1 ? Math.max(0, 1 - (now - A.at - fall) * 4) * Math.sin(now * 90) * .03 : 0;
      q.copy(A.p).addScaledVector(A.f, -A.sink - (1 - k) * 21);
      q.x += w;
      im.setMatrixAt(i, m.compose(q, A.r, _s.copy(s).multiplyScalar(Math.max(.001, out))));
    });
    im.instanceMatrix.needsUpdate = true;
  };
  addLive(im, D, place, () => im.dispose());
  sfx('incoming', t, .8, 1.6);
  zones.push({ c, custom: true, tick: on, step(dt) {
    if (T >= off) return false;
    if (T > on - .1) { shakeAt(t, dt * 1.1, 24); holdLight(this, v3(t.x, t.y + 2.5, t.z), EL.hunt.c, 11, r + 6); }
    if (T < this.tick) return true;
    this.tick += .4;
    inRadius(c, t, r, u => ctxHurt(c, u, sp.dmg * .4, { st: sp.st }), 7);
    return true;
  } });
};

// ---- Snare Arrow: cords run out from where it bursts
SHOT_END.snarearrow = s => {
  const p = v3(s.p.x, s.p.y + .1, s.p.z), id = Math.floor(rnd(1e6)), r = s.sp.splash;
  sfx('zip', p, .9, 1.3);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * 6.283, b = v3(p.x + Math.cos(a) * r, 0, p.z + Math.sin(a) * r);
    b.y = groundY(b.x, b.z, p.y) + .06;
    holdLine('snr' + id + ':' + i, 1.5, left => [p, p.clone().lerp(b, clamp((1.5 - left) * 9, 0, 1) * clamp(left * 5, 0, 1))], { w: .022, c: EL.hunt.c, sag: -.4, wob: .04, g: 1.4 });
  }
};
SHOT_END.starburst = s => {
  shock(s.p, s.sp.splash * 1.3, EL.hunt.c, .5, false);
  burst(s.p, 5, { spd: [.2, 1], life: [.3, .5], s0: 1.7, s1: .2, tile: 9, c: EL.hunt.l2, hdr: 2.2, spin: 1 });
};
SHOT_END.falcon = s => plumes(s.p, 22, { spd: [2, 7] });
SHOT_END.wildflock = s => plumes(s.p, 9, { spd: [2, 5] });

// ---- Feather Cloak
CAST_FX.feathercloak = c => {
  const { sp, e } = c, g = new THREE.Group(), n = 18, geo = lkGeo('huF', () => plumeGeo(.42, .06).rotateX(Math.PI / 2)), L = [];
  for (let i = 0; i < n; i++) { const o = new THREE.Mesh(geo, hawkM(false)); g.add(o); L.push(o); }
  sfx('flap', e.pos, 1);
  plumes(v3(e.pos.x, e.pos.y + 1, e.pos.z), 14);
  addLive(g, sp.dur, k => {
    const t = k * sp.dur, up = Math.min(1, t * 4) * Math.min(1, (sp.dur - t) * 4);
    g.visible = e.shieldU > T && e.shield > 0 && !e.dead && !seeFp(e) && !has(e, 'hidden');
    g.position.copy(e.model.root.position);
    L.forEach((o, i) => {
      const a = i / n * 6.283 + T * (i % 2 ? 1.7 : -1.25), q = .75 + .12 * Math.sin(T * 2 + i);
      o.position.set(Math.cos(a) * q, .45 + (i % 3) * .5 + .08 * Math.sin(T * 3 + i * 2), Math.sin(a) * q);
      o.rotation.set(0, -a + Math.PI / 2, i % 2 ? .5 : -.5);
      o.scale.setScalar(Math.max(.001, up));
    });
  });
};

// ---- Camouflage
KIND.camo = c => {
  const { sp, e } = c, p = v3(e.pos.x, e.pos.y + 1, e.pos.z);
  e.st.hidden = { u: T + sp.dur, v: 1 };
  e.st.haste = { u: T + sp.dur, v: sp.val };
  delete e.st.slow;
  plumes(p, 26, { spd: [1, 5] });
  burst(p, 16, { spd: [.4, 2], rad: .6, life: [.6, 1.2], s0: .7, s1: 1.7, tile: 2, c: [.5, .56, .8], a: .4, add: .3, drag: 2 });
};

// ---- Moonwell: still water with the moon in it
const moonTex = () => moonTex.t || (moonTex.t = cvTex(256, 256, g => {
  g.clearRect(0, 0, 256, 256);
  const a = g.createRadialGradient(112, 108, 10, 128, 128, 122), R = seeded(12);
  a.addColorStop(0, '#ffffff');
  a.addColorStop(.75, '#c9d3f6');
  a.addColorStop(1, '#8d9ad6');
  g.fillStyle = a;
  g.beginPath();
  g.arc(128, 128, 122, 0, 7);
  g.fill();
  g.clip();
  for (let i = 0; i < 26; i++) { const r = 5 + R() * R() * 34; g.fillStyle = `rgba(92,106,168,${.1 + R() * .22})`; g.beginPath(); g.arc(R() * 256, R() * 256, r, 0, 7); g.fill(); }
}));
// glass: see-through, for lying on the floor. Otherwise it hides what is behind it
function moonDisc(r, bright, glass) {
  const m = new THREE.MeshBasicMaterial({ map: moonTex(), color: new THREE.Color(EL.hunt.c).multiplyScalar(bright), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: glass ? THREE.AdditiveBlending : THREE.NormalBlending }), o = new THREE.Mesh(lkGeo('huM', () => new THREE.CircleGeometry(1, 48)), m);
  m.own = true;
  o.scale.setScalar(r);
  o.renderOrder = 11;
  return o;
}
ZONE_IN.moonwell = (c, t, r, D) => {
  const o = moonDisc(r * .8, .5, true), m = moonDisc(.55, 1.8);
  o.rotation.x = -Math.PI / 2;
  o.position.set(t.x, t.y + .1, t.z);
  addLive(o, D, k => { o.material.opacity = Math.min(1, k * D * 3) * Math.min(1, (1 - k) * D * 2); o.rotation.z = T * .12; });
  addLive(m, D, k => { m.position.set(t.x, t.y + 2.9 + Math.sin(T * 1.4) * .12, t.z); m.quaternion.copy(camera.quaternion); m.material.opacity = Math.min(1, k * D * 3) * Math.min(1, (1 - k) * D * 2); });
};

// ---- Vaulting Shot
KIND.vault = (c, o, dir) => {
  const { sp, e } = c, f = flatDir(dir), side = v3(-dir.z, 0, dir.x).normalize();
  loose(e);
  plumes(v3(e.pos.x, e.pos.y + .5, e.pos.z), 16, { spd: [2, 5] });
  shock(e.pos, 2.4, EL.hunt.c, .4);
  sfx('dodge', e.pos, 1.2);
  if (c.own) { e.vel.set(-f.x * 14.5, 8.5, -f.z * 14.5); e.g = false; e.gT = -9; e.kbT = T + .4; e.dash = null; e.jumps = 0; }
  e.dashFx = { u: T + .35, el: 'hunt' };
  for (let i = 0; i < sp.count; i++) addShot(c, o.clone(), dir.clone().addScaledVector(side, (i - (sp.count - 1) / 2) * .07).normalize().multiplyScalar(sp.speed), i);
};

// ---- Moonpiercer: the moon comes up over her, and then it leaves
KIND.moonshot = c => {
  const { sp, e } = c, m = moonDisc(1, 1.7);
  e.model.A.shotT = T - .56;   // already at full draw
  sfx('moonrise', e.pos, 1.3);
  addLive(m, sp.delay + .5, k => {
    const s = k * (sp.delay + .5), up = 1 - Math.pow(1 - clamp(s / sp.delay, 0, 1), 3);
    m.position.set(e.pos.x + Math.sin(e.yaw) * 2, e.pos.y + 3.1 + 1.6 * up, e.pos.z + Math.cos(e.yaw) * 2);   // over her head, clear of her own aim
    m.quaternion.copy(camera.quaternion);
    m.scale.setScalar(1.35 * up + .01);
    m.material.opacity = s < sp.delay ? .9 : Math.max(0, 1 - (s - sp.delay) * 2);
  });
  zones.push({ c, custom: true, u: T + sp.delay, step() {
    if (e.dead) return false;
    const q = e.model.tip(v3());
    for (let i = 0; i < 4; i++) { const a = rnd(6.283), b = rnd(-1, 1), r = rnd(1, 2), l = .3; P(q.x + Math.cos(a) * r, q.y + b * r, q.z + Math.sin(a) * r, -Math.cos(a) * r / l, -b * r / l, -Math.sin(a) * r / l, l, .08, .02, 1, EL.hunt.l2, 1, { hdr: 3.4, str: .1 }); }
    holdLight(this, q, EL.hunt.c, 50, 12);
    if (T < this.u) return true;
    // she can keep aiming until it goes
    const d = e === me ? aim().dir : v3(Math.sin(e.yaw) * Math.cos(e.pitch), Math.sin(e.pitch), Math.cos(e.yaw) * Math.cos(e.pitch)), o = v3(e.pos.x, e.pos.y + 1.45, e.pos.z);
    loose(e);
    KIND.ray(c, o, d);
    sfx('boom', o, 1.1);
    sfx('hunt_c', o, 1.6, .6);
    const b = o.clone().addScaledVector(d, sp.range), f = ray(o, b, .1), L = f * sp.range, A = LOOK.greatarrow(), tr = new Trail(EL.hunt.c2, 1.6, 22);
    A.scale.setScalar(3.4);
    addLive(A, .22, k => { A.position.copy(o).addScaledVector(d, 1 + k * Math.max(1, L - 1)); A.lookAt(_a.copy(A.position).add(d)); tr.step(A.position); }, () => tr.end());
    for (let i = 1; i < 9; i++) if (i * 5 < L) { const p = o.clone().addScaledVector(d, i * 5); after(i * .012, () => soundRing(p, d, 2.4, i % 2 ? EL.hunt.c : EL.hunt.c2, .5)); }
    b.lerpVectors(o, b, f);
    shakeAt(o, .9, 40);
    plumes(b, 40, { spd: [3, 12] });
    if (c.own && !e.g) e.vel.addScaledVector(d, -7);
    return false;
  } });
};

// ---- The Wild Hunt: they come from behind her and split up
KIND.flock = (c, o, dir) => {
  const { sp, e } = c, side = v3(-dir.z, 0, dir.x).normalize();
  aimHigh(e);
  sfx('screech', e.pos, 1.5, .8);
  after(.25, () => sfx('screech', e.pos, 1.1, 1.1));
  for (let i = 0; i < sp.count; i++) after(.12 + i * .075, () => {
    if (e.dead) return;
    const b = (i % 2 ? 1 : -1) * (.4 + (i % 6) * .34), from = v3(e.pos.x, e.pos.y + 1.6, e.pos.z), p = from.clone().addScaledVector(side, b).addScaledVector(dir, -1.6);
    p.y += .9 + (i % 3) * .5;
    const f = ray(from, p, .2);
    if (f < 1) p.lerpVectors(from, p, Math.max(0, f - .1));
    // everyone in front of her gets their share
    const prey = [...foes(e.team)].filter(u => { if (has(u, 'hidden')) return false; const v = _a.set(u.pos.x - e.pos.x, 0, u.pos.z - e.pos.z), l = v.length(); return l < sp.lock && (l < 5 || v.normalize().dot(flatDir(dir)) > .35); }).sort((x, y) => x.pos.distanceTo(e.pos) - y.pos.distanceTo(e.pos));
    addShot(c, p, dir.clone().addScaledVector(side, b * .07).setY(dir.y + .1).normalize().multiplyScalar(sp.speed), i);
    const s = shots[shots.length - 1];
    if (prey.length) s.prey = prey[i % prey.length];
    else s.home = 2;
    plumes(p, 5);
    sfx('flap', p, .5, 1 + (i % 4) * .1);
  });
};

// ============================================================ THE HAWK
// feathers are pale at the root and dark at the tip. spirit: the glowing kind that her spells send out
const hawkM = spirit => lkMat('hk' + (spirit ? 1 : 0), () => new THREE.MeshStandardMaterial(spirit ? { color: '#cdd8ff', emissive: '#8fa6ff', emissiveIntensity: 1.5, vertexColors: false, side: THREE.DoubleSide, roughness: .6 } : { color: '#f4f6ff', emissive: '#6f80c8', emissiveIntensity: .32, side: THREE.DoubleSide, roughness: .7 }));
const hawkDark = () => lkMat('hkD', () => new THREE.MeshStandardMaterial({ color: '#39406b', emissive: '#2a3472', emissiveIntensity: .4, side: THREE.DoubleSide, roughness: .7 }));
const hawkGold = () => lkMat('hkG', () => gm('#ffb43a', .7, { color: '#ffc861', roughness: .3 }));
const hawkEye = () => lkMat('hkE', () => gm('#ffd35a', 6));
// a feather laid with its root at x, z and turned out by a
const laid = (L, w, x, z, a, y = 0) => plumeGeo(L, w).rotateY(-a).translate(x, y, z).toNonIndexed();
const hawkGeo = {
  inner: () => lkGeo('hkI', () => mergeGeometries([
    ...Array.from({ length: 8 }, (_, i) => laid(.4 - i * .008, .05, .03 + i * .062, .02, .02 + i * .025)),
    ...Array.from({ length: 8 }, (_, i) => laid(.21, .045, .03 + i * .062, .07, .05, .018)),
    ...Array.from({ length: 7 }, (_, i) => laid(.12, .04, .05 + i * .066, .09, .1, .032)),
    new THREE.CapsuleGeometry(.03, .46, 4, 10).rotateZ(Math.PI / 2).translate(.25, .012, .075).toNonIndexed()
  ])),
  outer: () => lkGeo('hkO', () => mergeGeometries([
    ...Array.from({ length: 6 }, (_, i) => laid(.24 + i * .02, .042, .02 + i * .03, .06, .2 + i * .19, .02)),
    new THREE.CapsuleGeometry(.024, .22, 4, 10).rotateZ(Math.PI / 2 + .1).translate(.12, .012, .075).toNonIndexed()
  ])),
  tips: () => lkGeo('hkT', () => mergeGeometries(Array.from({ length: 9 }, (_, i) => laid(.42 + .24 * Math.sin((i + 1.5) / 10 * Math.PI), .038, .02 + i * .026, .04, .08 + i * .165)))),
  tail: () => lkGeo('hkL', () => mergeGeometries(Array.from({ length: 7 }, (_, i) => laid(.44 - Math.abs(i - 3) * .02, .05, (i - 3) * .014, 0, (i - 3) * .13, -Math.abs(i - 3) * .006)))),
  bands: () => lkGeo('hkN', () => mergeGeometries(Array.from({ length: 7 }, (_, i) => laid(.1, .052, (i - 3) * .066, -.33 + Math.abs(i - 3) * .02, (i - 3) * .13, .012)))),
  body: () => lkGeo('hkB', () => lathe([[0, -.36], [.045, -.31], [.095, -.16], [.128, .02], [.12, .14], [.085, .23], [.078, .28], [.09, .34], [.082, .41], [.045, .465], [0, .48]], 22).rotateX(Math.PI / 2)),
  cap: () => lkGeo('hkC', () => new THREE.SphereGeometry(.094, 18, 10, 0, 6.3, 0, 1.25).scale(1, 1, 1.15).rotateX(-.25).translate(0, .008, .355)),
  beak: () => lkGeo('hkK', () => curveTube([[0, .005, .44], [0, .012, .5], [0, -.008, .545], [0, -.045, .555]], .036, .004, 12, 8)),
  foot: () => lkGeo('hkF', () => mergeGeometries([[-.03, .05], [0, .065], [.03, .05], [0, -.04]].map(([x, z]) => curveTube([[0, 0, 0], [x * .7, -.02, z * .7], [x, -.055, z]], .011, .003, 8, 5).toNonIndexed())))
};
// faces +z with its wings along x. beat(phase, how hard it flaps, how far the wings are folded)
function makeHawk(spirit) {
  const root = new THREE.Group(), light = hawkM(spirit), dark = spirit ? light : hawkDark(), add = (g, m, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = !spirit; p.add(o); return o; };
  if (spirit) {   // birds of light come a dozen at a time and are all one colour, so they are drawn in as few pieces as can be
    add(joined('hkSb', () => [[hawkGeo.body()], [hawkGeo.cap()]]), light, root);
    add(joined('hkSg', () => [[hawkGeo.beak()], [hawkGeo.foot(), -.05, -.115, -.05], [hawkGeo.foot(), .05, -.115, -.05]]), hawkGold(), root);
    add(joined('hkSe', () => [-1, 1].map(s => [G.sphL, s * .066, .035, .415, .0165])), hawkEye(), root);
  } else {
    add(hawkGeo.body(), light, root);
    add(hawkGeo.cap(), dark, root);
    add(hawkGeo.beak(), hawkGold(), root);
  }
  for (const s of spirit ? [] : [-1, 1]) {
    add(G.sphL, hawkEye(), root, s * .066, .035, .415).scale.setScalar(.0165);
    add(hawkGeo.foot(), hawkGold(), root, s * .05, -.115, -.05);
  }
  const tail = new THREE.Group();
  tail.position.set(0, .01, -.27);
  root.add(tail);
  add(hawkGeo.tail(), light, tail);
  if (!spirit) add(hawkGeo.bands(), dark, tail);
  const wings = [-1, 1].map(s => {
    const W0 = new THREE.Group(), I = new THREE.Group(), O = new THREE.Group();
    W0.scale.x = s;
    W0.position.set(s * .07, .05, .04);
    I.add(O);
    O.position.set(.5, 0, 0);
    W0.add(I);
    root.add(W0);
    add(hawkGeo.inner(), light, I);
    if (spirit) add(joined('hkSw', () => [[hawkGeo.outer()], [hawkGeo.tips()]]), light, O);
    else { add(hawkGeo.outer(), light, O); add(hawkGeo.tips(), dark, O); }
    return [I, O];
  });
  return { root, tail, beat(ph, k = 1, fold = 0) {
    const a = Math.sin(ph), b = Math.sin(ph - .9);
    for (const [I, O] of wings) {
      I.rotation.z = .12 + a * .62 * k - fold * .1;
      O.rotation.z = -.1 + b * .55 * k - fold * .15;
      I.rotation.y = fold * .75;
      O.rotation.y = fold * 1.05;
    }
    root.children[0].position.y = -a * .025 * k;
    tail.rotation.x = -a * .1 * k;
  } };
}

// ---- turning into it. Every machine works out for itself when it ends, from things all of them can see
const BIRD_ENDS = ['freeze', 'stun', 'root', 'float', 'grab', 'laugh', 'dance', 'roll', 'baby', 'puzzled', 'heavy'];
const flying = e => !!has(e, 'bird');
KIND.birdform = c => {
  const { sp, e } = c, p = v3(e.pos.x, e.pos.y + 1, e.pos.z);
  for (const n of ['slow', 'root', 'heavy']) delete e.st[n];
  e.st.bird = { u: T + sp.dur * (1 + .1 * (c.rk - 1)), v: sp.spd, t0: T, y: e.pos.y };
  e.leap = null;
  if (c.own) { e.vel.set(e.vel.x * .5, Math.max(e.vel.y, 7), e.vel.z * .5); e.g = false; e.dash = null; e.duck = false; }
  if (e === me) { INPUT.duck = false; INPUT.fire = false; }
  if (e.school !== 'swarm' && e.school !== 'umbra') sfx('screech', p, .9);
};
// the wizard folds away and the hawk takes its place, or the other way round
function changeShape(e, bird) {
  const m = e.model, p = v3(e.pos.x, e.pos.y + 1, e.pos.z);
  m.root.children[0].visible = !bird;
  if (m.hawk) m.hawk.root.visible = bird;
  if (e === me) CAM.jump = 1;
  if (e.dead || has(e, 'hidden')) return;
  if (e.school === 'swarm') { specks(p, 40, 8, { rad: .5 }); sfx('flap', p, 1.2); sfx('caw', p, 1); return; }
  if (e.school === 'umbra') { inkPuff(p, 40, 6, { rad: .5 }); sfx('flap', p, 1.2); return; }
  plumes(p, 34, { spd: [2, 7], rad: .5 });
  burst(p, 14, { spd: [2, 8], life: [.2, .45], s0: .06, s1: .01, tile: 1, c: EL.hunt.l2, hdr: 4, str: .14 });
  flash(p, EL.hunt.c, 50, .35, 11);
  bubble(p, 1.5, EL.hunt.c, .3);
  sfx('flap', p, 1.2);
}
function stepHawk(e, dt) {
  if (e.school !== 'hunt' && e.school !== 'swarm' && e.school !== 'umbra' && !e.model.hawk) return;
  if (flying(e) && (carrying(e) || BIRD_ENDS.some(n => has(e, n)))) delete e.st.bird;
  const m = e.model, on = flying(e);
  if (on && !m.hawk) { m.hawk = e.school === 'swarm' ? makeFlock() : e.school === 'umbra' ? inkBird() : makeHawk(false); m.hawk.ph = 0; m.hawk.root.position.y = .82; m.hawk.root.scale.setScalar(1.15); m.hawk.root.visible = false; m.root.add(m.hawk.root); }
  if (!m.hawk) return;
  if (on !== m.hawk.root.visible) changeShape(e, on);
  if (!on) return;
  const h = m.hawk, r = h.root, v = e.vel, flat = Math.hypot(v.x, v.z), climb = clamp((v.y + 2) / 9, 0, 1), dive = clamp((-v.y - 3) / 9, 0, 1), glide = flat > 9 ? 1 - climb : 0;
  const was = h.ph;
  h.ph += dt * lerp(lerp(11, 15, climb), 4, glide);
  h.k = damp(h.k || 0, lerp(1, .22, glide), 6, dt);
  h.fold = damp(h.fold || 0, dive * .8, 7, dt);
  h.beat(h.ph, h.k * (1 - h.fold * .7), h.fold);
  if (Math.floor((was - 1.57) / 6.283) !== Math.floor((h.ph - 1.57) / 6.283) && h.k > .45) sfx('flap', e.pos, .35, rnd(.9, 1.1));
  h.turn = damp(h.turn || 0, clamp(angDiff(h.yaw ?? e.yaw, e.yaw) / Math.max(dt, .001) * .28, -.9, .9), 6, dt);
  h.yaw = e.yaw;
  const side = v.x * Math.cos(e.yaw) - v.z * Math.sin(e.yaw);
  r.rotation.x = damp(r.rotation.x, flat > 2 ? -Math.atan2(v.y, flat) * .8 : -.5, 8, dt);
  r.rotation.z = damp(r.rotation.z, -h.turn - clamp(side * .045, -.6, .6), 8, dt);
  r.position.y = .82 + Math.sin(h.ph + 2.4) * .05 * h.k;
  if (e.school === 'swarm') { if (Math.random() < dt * 5) P(e.pos.x, e.pos.y + .8, e.pos.z, rnd(-.5, .5), -.4, rnd(-.5, .5), 1.4, .13, .1, 8, [.05, .05, .08], 1, { add: 0, spin: 4 }); return; }
  if (e.school === 'umbra') { if (Math.random() < dt * 12) P(e.pos.x + rnd(-.6, .6), e.pos.y + .85, e.pos.z + rnd(-.6, .6), 0, -.2, 0, .7, .22, .7, 2, INK, .7, { add: 0 }); return; }
  if (flat > 6 && Math.random() < dt * 30) P(e.pos.x + rnd(-.9, .9), e.pos.y + .85, e.pos.z + rnd(-.9, .9), v.x * .1, 0, v.z * .1, .5, .06, .01, 14, EL.hunt.l, 1, { hdr: 2.4 });
  if (Math.random() < dt * 2.5) plumes(v3(e.pos.x, e.pos.y + .8, e.pos.z), 1, { spd: [0, 1] });
  if (e.st.bird.u - T < 1.5 && Math.random() < dt * 14) plumes(v3(e.pos.x, e.pos.y + .8, e.pos.z), 1, { spd: [1, 2] });   // moulting: nearly over
}
// flight. mx, mz: where she wants to go, flat along the ground. Looking up or down tilts the forward part of that
const BIRD_CEIL = 14;   // metres above where she took off
function fly(e, mx, mz, jump, dt) {
  const b = e.st.bird, V = b.v * (has(e, 'slow') ? e.st.slow.v : 1) * (has(e, 'surge') ? 1.05 : 1), fx = Math.sin(e.yaw), fz = Math.cos(e.yaw), f = mx * fx + mz * fz, cp = Math.cos(e.pitch);
  if (jump) e.flapU = T + .4;
  let vx = (mx - fx * f) * V * .8 + fx * f * cp * V, vz = (mz - fz * f) * V * .8 + fz * f * cp * V, vy = f * Math.sin(e.pitch) * V;
  if (T < (e.flapU || 0) || (e === me && INPUT.keys.jump)) vy += 9;
  if (e.duck) vy -= 11;
  if (e.bot) { const g = groundAt(e.pos.x, e.pos.z, e.pos.y + 1); vy = clamp(((g < -5 ? b.y : g) + 4.5 - e.pos.y) * 3, -6, 8); }
  const over = e.pos.y - b.y - BIRD_CEIL;
  if (over > -1.5) vy = Math.min(vy, over > 0 ? -3 : -over * 3);
  // the edge of the world turns her back
  const R = Math.hypot(e.pos.x, e.pos.z), far = R - W.fallR - 5;
  if (far > 0) { vx -= e.pos.x / R * far * 5; vz -= e.pos.z / R * far * 5; }
  const k = 1 - Math.exp(-5.5 * dt);
  e.vel.x += (vx - e.vel.x) * k;
  e.vel.y += (vy - e.vel.y) * k;
  e.vel.z += (vz - e.vel.z) * k;
  e.jumps = 0;   // there is still a double jump waiting when the wings run out
  e.gT = -9;
}

Object.assign(BOT_USE, {
  arrowrain: (e, t, s, dist) => dist < 26,
  birdform: (e, t, s, dist, low) => (dist > 17 || low) && Math.random() < .5,
  camo: (e, t, s, dist, low) => low || dist > 18,
  vault: (e, t, s, dist) => dist < 6.5,
  moonshot: (e, t, s, dist) => dist < 40,
  flock: (e, t, s, dist) => dist < 34
});
GROUNDED.add('arrowrain');

RINGS.hunt = { flow: [.022, '#8296ff', '#ffffff', .006, 0], look: 'plume', n: 12, s: 1 };
LOOK.plume = () => { const o = new THREE.Mesh(lkGeo('huF', () => plumeGeo(.42, .06).rotateX(Math.PI / 2)), hawkM(false)); o.scale.setScalar(.8); o.rotation.z = .6; return inGroup([0, 1.2, 0], o); };

addLayers({
  hunt_c: [['n', .05, 'highpass', 3800, 2200, 1, .5], ['o', .22, 'triangle', 230, 118, 0, .5], ['o', .12, 'triangle', 460, 300, 0, .2], ['n', .18, 'bandpass', 1500, 4200, 2, .35, .03]],
  hunt_i: [['n', .06, 'lowpass', 2600, 500, 1, .9], ['o', .14, 'sine', 210, 80, 0, .6], ['o', .4, 'sine', 1760, 1740, 0, .09], ['o', .3, 'sine', 2637, 2600, 0, .05, .02]],
  arrowhit: [['n', .05, 'lowpass', 2400, 500, 1, .9], ['o', .1, 'triangle', 330, 120, 0, .4], ['o', .16, 'sine', 90, 60, 0, .4]],
  flap: [['n', .16, 'lowpass', 900, 220, 1.1, 1], ['n', .1, 'bandpass', 1900, 900, 1.4, .3, .04]],
  screech: [['o', .34, 'sawtooth', 2500, 1650, 0, .16], ['o', .34, 'square', 2560, 1720, 0, .05], ['n', .32, 'bandpass', 3300, 2100, 4, .5], ['o', .2, 'sawtooth', 2300, 1500, 0, .1, .28]],
  moonrise: [['o', .9, 'sine', 220, 440, 0, .3], ['o', .9, 'sine', 330, 660, 0, .2], ['o', .9, 'triangle', 880, 1760, 0, .05], ['n', .8, 'bandpass', 700, 3600, 3, .5]]
}, { arrowhit: -20, flap: -19, screech: -17, moonrise: -13 });
