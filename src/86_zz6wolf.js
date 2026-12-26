// ============================================================ THE WEREWOLF: claws, rage, the beast, and what happens under a full moon
const furPuff = (p, n, o = {}) => burst(p, n, Object.assign({ spd: [1, 4], life: [.5, 1.2], s0: .16, s1: .3, tile: 2, c: [.3, .34, .42], c2: [.55, .62, .75], a: .5, add: .1, drag: 2.5, up: .6 }, o));
TRAIL.wolf = (x, y, z, v, big) => { P(x, y, z, rnd(-.5, .5), rnd(-.1, .5), rnd(-.5, .5), rnd(.25, .5), .16 * big, .3 * big, 2, [.45, .6, .85], .35, { add: .6 }); if (Math.random() < .35) P(x, y, z, rnd(-.4, .4), rnd(0, .6), rnd(-.4, .4), .5, .05 * big, .01, 14, EL.wolf.l2, .9, { hdr: 2.6 }); };
IMPACT.wolf = (p, s) => {
  burst(p, 14 * s, { spd: [4, 13 * s], life: [.12, .3], s0: .05, s1: .01, tile: 1, c: [1, 1, 1], c2: EL.wolf.l, hdr: 4, str: .16, drag: 3 });
  burst(p, 9 * s, { spd: [2, 6 * s], life: [.3, .6], s0: .07 * s, s1: .02, tile: 14, c: [.7, .03, .04], c2: [.45, .02, .03], a: .95, add: .1, grav: 10 });
};
DECALS.wolf = (g, blot) => { blot('#15161c', 16, 54, 22); g.strokeStyle = '#dfe9f6'; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.lineWidth = 9 - Math.abs(i - 1.5) * 2; g.beginPath(); g.moveTo(-54 + i * 30, -80); g.quadraticCurveTo(-20 + i * 30, 0, -62 + i * 34, 82); g.stroke(); } };

// ---- four bright cuts side by side, the way claws leave them
const clawGeo = () => lkGeo('wlfC', () => {
  const N = 26, pos = [], uv = [], idx = [];
  for (let j = 0; j < 4; j++) {
    const base = pos.length / 3, y0 = (j - 1.5) * .17, r0 = 1 - Math.abs(j - 1.5) * .06;
    for (let i = 0; i <= N; i++) { const t = i / N, a = (t - .5) * 2.1, w = Math.sin(t * Math.PI) * .03 + .0015; for (const [q, v] of [[-w, 0], [w, 1]]) { pos.push(Math.sin(a) * r0, y0 + q, Math.cos(a) * r0 - .5); uv.push(t, v * .5 + .5); } if (i < N) { const k = base + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
});
function clawArc(at, dir, size, roll, d, dur, bright = 1) {
  const m = crescentMat('#dfeaff'), o = new THREE.Mesh(clawGeo(), m);
  o.renderOrder = 15;
  o.position.copy(at);
  o.lookAt(_a.copy(at).add(dir));
  o.rotateZ(roll);
  m.uniforms.d.value = d;
  addLive(o, dur, k => { m.uniforms.s.value = Math.min(1, k * 2.8); m.uniforms.a.value = bright * .7 * (k < .4 ? 1 : 1 - (k - .4) / .6); o.scale.setScalar(size * (.88 + k * .16)); });
}
LOOK.clawmarks = sp => { const m = new THREE.Mesh(clawGeo(), crescentMat('#dfeaff')); m.material.uniforms.a.value = 1.1; m.scale.setScalar(1.35); m.renderOrder = 15; m.userData.roll = rnd(-.5, .5); return m; };
const heal12 = e => beastly(e) || moonstruck(e) ? .12 : 0;   // the beast feeds on every blow

// right, left, both
function nextClaw(e) { const n = T - (e.clawT || -9) < 1.05 ? ((e.clawN ?? 2) + 1) % 3 : 0; e.clawN = n; e.clawT = T; return n; }
KIND.claws = (c, o, dir) => {
  const { sp, e } = c, n = nextClaw(e), both = n === 2, big = reachOf(e), up = giantBy(e) * 1.3, f = seen(e);
  setAct(e, 'claw', both ? .5 : .38, n);
  sfx('swish', e.pos, both ? .9 : .7, both ? .8 : 1.1);
  if (beastly(e) && n !== 1) sfx('growl', e.pos, .4, rnd(.95, 1.15));
  lunge(c, dir, both ? 5 : 2.8);
  after(.07, () => {
    if (e.dead) return;
    const at = v3(e.pos.x, e.pos.y + 1.2 + up, e.pos.z).addScaledVector(dir, .4 * big);
    if (n !== 1) clawArc(at, dir, sp.range * .8 * big, -.75, -1, .22, f);
    if (n !== 0) clawArc(at, dir, sp.range * .8 * big, .75, 1, .22, f);
  });
  strike(c, dir, { delay: .1, dmg: sp.dmg * (both ? 1.4 : 1), kb: both ? 4 : sp.kb, size: both ? 1.1 : .8, shake: both ? .32 : .16, pitch: both ? .8 : 1 + n * .1, leech: heal12(e), st: both ? ['bleed', 2.2, 5] : null });
};
KIND.bite = (c, o, dir) => {
  const { sp, e } = c;
  setAct(e, 'bite', .6);
  sfx('growl', e.pos, .7, 1.1);
  lunge(c, dir, 5);
  after(.13, () => {
    if (e.dead) return;
    sfx('snapjaw', e.pos, 1);
    // two rows of teeth that shut
    const p = v3(e.pos.x, e.pos.y + 1.35 + giantBy(e) * 1.6, e.pos.z).addScaledVector(dir, 1.5 * reachOf(e)), g = new THREE.Group(), L = [];
    for (const q of [1, -1]) { const m = new THREE.Mesh(lkGeo('wlfT', () => fuse([...Array(9)].map((_, i) => { const a = (i / 8 - .5) * 2.2; return new THREE.ConeGeometry(.045, i === 2 || i === 6 ? .3 : .17, 5).rotateX(Math.PI).translate(Math.sin(a) * .42, 0, Math.cos(a) * .42 - .3); }))), lkMat('wlfTm', () => gm('#cfe0ff', .7, { color: '#ffffff' }))); m.rotation.z = q > 0 ? 0 : Math.PI; g.add(m); L.push([m, q]); }
    g.position.copy(p);
    g.lookAt(_a.copy(p).add(dir));
    addLive(g, .26, k => { const s = k < .35 ? 1 - k / .35 : 0; for (const [m, q] of L) m.position.y = q * (.1 + s * .32); g.scale.setScalar(reachOf(e) * (k > .7 ? (1 - k) * 3.3 : 1) * seen(e) + .001); });
  });
  strike(c, dir, { delay: .16, kb: sp.kb, size: 1.1, shake: .35, pitch: .7, leech: sp.leech + heal12(e) });
};
CAST_FX.razorwind = c => { const e = c.e, n = nextClaw(e) % 2; setAct(e, 'claw', .38, n); sfx('swish', e.pos, .8, 1.25); };

KIND.pounce = (c, o, dir) => {
  const { sp, e } = c, t = aimedAt(e, o, dir, sp.range, .84), from = v3(e.pos.x, e.pos.y + .9, e.pos.z), to = t ? midOf(t) : from.clone().addScaledVector(v3(dir.x, clamp(dir.y, -.3, .4), dir.z).normalize(), 9), L = Math.max(.5, from.distanceTo(to) - .8), D = clamp(L / 27, .12, .6), d = to.clone().sub(from).normalize();
  setAct(e, 'pounce', D + .3);
  sfx('growl', e.pos, 1, .85); sfx('dodge', e.pos, 1);
  furPuff(e.pos, 10);
  e.dashFx = { u: T + D, el: 'wolf' };
  if (c.own) { e.g = false; e.gT = -9; e.jumps = 0; e.leap = null; const v = d.clone().multiplyScalar(L / D); v.y += 1.5; e.dash = { u: T + D, v, hit: new Set() }; }
  after(D, () => {
    if (e.dead) return;
    const p = v3(e.pos.x, groundY(e.pos.x, e.pos.z, e.pos.y), e.pos.z), near = [...foes(e.team)].filter(u => u.pos.distanceTo(e.pos) < sp.r * (moonstruck(e) ? 1.6 : 1) + (u.r || PR));
    if (c.own) e.vel.multiplyScalar(.15);
    shock(p, sp.r * 1.2, EL.wolf.c, .35); furPuff(p, 12); shakeAt(p, .3); sfx('land', p, 1, .8);
    if (!near.length) return;
    setAct(e, 'claw', .45, 2);
    const at = v3(e.pos.x, e.pos.y + 1.2, e.pos.z).addScaledVector(d, .4);
    clawArc(at, d, 2.3, -.75, -1, .25); clawArc(at, d, 2.3, .75, 1, .25);
    sfx('wolf_i', p, 1.3, .8);
    if (e === me && save.shake) FX.shake = Math.max(FX.shake, .45);
    for (const u of near) { fxImpact('wolf', midOf(u), 1.4); if (c.own) ctxHurt(c, u, sp.dmg, { st: sp.st, leech: heal12(e) }); }
  });
};
// a howl you can see: rings of sound that spread along the floor and into the air
function howlRings(p, r, n = 4, up = 0) {
  for (let i = 0; i < n; i++) after(i * .09, () => { shock(v3(p.x, p.y + .06, p.z), r * (.55 + i * .16), i % 2 ? EL.wolf.c2 : EL.wolf.c, .5); bubble(v3(p.x, p.y + 1.5 + up, p.z), r * (.35 + i * .14), EL.wolf.c, .4); });
  wave(v3(p.x, p.y + 1.5 + up, p.z), 1.3, .6);
}
KIND.dreadhowl = c => {
  const { sp, e } = c, r = sp.r * (1 + .06 * (c.rk - 1)) * (moonstruck(e) ? 1.4 : 1);
  setAct(e, 'howl', 1.1);
  sfx('howl', e.pos, 1.3, beastly(e) ? .85 : 1);
  after(.18, () => {
    if (e.dead) return;
    const p = e.pos.clone();
    howlRings(p, r);
    shakeAt(p, .5);
    inRadius(c, p, r, u => ctxHurt(c, u, sp.dmg, { kb: away(u, p, sp.kb, 3), st: sp.st }), 4);
  });
};
KIND.throat = (c, o, dir) => {
  const { sp, e } = c;
  setAct(e, 'bite', .55);
  sfx('growl', e.pos, 1, .8);
  lunge(c, dir, 9);
  after(.1, () => { if (!e.dead) clawArc(v3(e.pos.x, e.pos.y + 1.4 + giantBy(e) * 1.3, e.pos.z).addScaledVector(dir, .5), dir, sp.range * .75 * reachOf(e), Math.PI / 2, 1, .28, 1.2 * seen(e)); });
  strike(c, dir, { delay: .14, size: 1.4, shake: .5, pitch: .6, loud: 1.2, leech: heal12(e), each: u => {
    const k = 2 - clamp(u.hp / (u.maxHp || 1), 0, 1);
    burst(midOf(u), 12 * k, { spd: [2, 7], life: [.4, .9], s0: .1, s1: .03, tile: 14, c: [.75, .02, .03], a: .95, add: .1, grav: 11 });
    return { k };
  } });
};
KIND.frenzyclaws = (c, o, dir) => {
  const { sp, e } = c;
  e.st.haste = { u: T + sp.dur, v: sp.haste };
  sfx('growl', e.pos, 1.2, .9);
  for (let i = 0; i < sp.n; i++) after(.04 + i / sp.n * sp.dur, () => {
    if (e.dead || has(e, 'stun') || has(e, 'baby') || has(e, 'freeze')) return;
    const d = e === me ? camDir() : v3(Math.sin(e.yaw) * Math.cos(e.pitch), Math.sin(e.pitch), Math.cos(e.yaw) * Math.cos(e.pitch)), n = i % 2, b = reachOf(e);
    setAct(e, 'claw', .26, n);
    sfx('swish', e.pos, .6, rnd(1.1, 1.5));
    clawArc(v3(e.pos.x, e.pos.y + 1.2 + rnd(-.3, .3) + giantBy(e) * 1.3, e.pos.z).addScaledVector(d, .4 * b), d, sp.range * .75 * b, (n ? .75 : -.75) + rnd(-.35, .35), n ? 1 : -1, .2, .9 * seen(e));
    strike(c, d, { delay: .05, kb: .6, up: .2, size: .7, loud: .7, pitch: rnd(.9, 1.3), shake: .18, leech: heal12(e) });
  });
};

// ============================================================ GHOST WOLVES. Eight frames of a gallop, each one solid shape, so a whole pack costs almost nothing to draw
const RUN_N = 8;
function runFrames() {
  if (runFrames.L) return runFrames.L;
  FUR.light = true;
  const w = makeWolf({ spirit: true }), L = [];
  FUR.light = false;
  for (let f = 0; f < RUN_N; f++) {
    w.ph = f / RUN_N * 6.2832;
    w.mouth = .35;
    w.step(0, 6, 1);
    w.root.updateMatrixWorld(true);
    const fur = [], lit = [];
    w.root.traverse(o => {
      if (!o.isMesh) return;
      const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld), n = g.attributes.position.count;
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k);
      if (!g.attributes.color) g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(.7), 3));
      (o.material === w.S.eye || o.material === w.S.bone ? lit : fur).push(g);
    });
    const A = mergeGeometries(fur), B = mergeGeometries(lit);
    A.keep = B.keep = true;
    L.push([A, B]);
  }
  w.dispose();
  return runFrames.L = L;
}
const ghostFur = () => lkMat('wlfG', () => new THREE.MeshStandardMaterial({ color: '#a9c8f2', emissive: '#4f86d6', emissiveIntensity: .8, vertexColors: true, roughness: .8, side: THREE.DoubleSide, forceSinglePass: true, transparent: true, opacity: .84 }));
const ghostLit = () => lkMat('wlfL', () => gm('#ffe9b0', 5));
// one running ghost. run(phase) turns its legs
function ghostWolf(k = 1) {
  const F = runFrames(), g = new THREE.Group(), a = new THREE.Mesh(F[0][0], ghostFur()), b = new THREE.Mesh(F[0][1], ghostLit());
  a.castShadow = true;
  g.add(a, b);
  g.scale.setScalar(k);
  return { o: g, run(ph) { const f = F[((Math.floor(ph) % RUN_N) + RUN_N) % RUN_N]; a.geometry = f[0]; b.geometry = f[1]; } };
}
LOOK.packwolf = () => {
  const w = ghostWolf(.85), g = inGroup(null, w.o);
  w.o.position.y = -.62;
  g.userData.beat = k => w.run(T * 15 + k * 3);
  return g;
};
KIND.pack = (c, o, dir) => {
  const { sp, e } = c, side = v3(-dir.z, 0, dir.x).normalize(), f = flatDir(dir), mine = [], prey = aimedAt(e, o, dir, sp.lock, sp.pick);
  setAct(e, 'howl', .9);
  sfx('howl', e.pos, 1, 1.2);
  for (let i = 0; i < sp.count; i++) after(.1 + i * .12, () => {
    if (e.dead) return;
    const b = (i - 1) * 1.1, p = v3(e.pos.x, e.pos.y + .7, e.pos.z).addScaledVector(side, b).addScaledVector(f, -.4), from = v3(e.pos.x, e.pos.y + .9, e.pos.z), k = ray(from, p, .3);
    if (k < 1) p.lerpVectors(from, p, Math.max(0, k - .1));
    furPuff(p, 12, { c: [.3, .45, .75], add: .5 });
    addShot(c, p, f.clone().addScaledVector(side, b * .2).normalize().multiplyScalar(sp.speed), i);
    const s = shots[shots.length - 1];
    s.prey = prey;
    if (!prey) s.home = sp.lean;
    mine.push(s);
  });
  // they keep their feet on the floor, and jump at anyone above it
  zones.push({ custom: true, u: T + sp.life + .6, step(dt) {
    for (const s of mine) {
      if (!shots.includes(s)) continue;
      const g = groundY(s.p.x, s.p.z, s.p.y), near = s.prey && Math.hypot(s.prey.pos.x - s.p.x, s.prey.pos.z - s.p.z) < 5;
      if (near) continue;
      s.p.y = damp(s.p.y, g + .72, 14, dt);
      s.v.y = 0;
    }
    return T < this.u;
  } });
};
SHOT_END.callpack = s => { furPuff(s.p, 18, { c: [.3, .45, .75], add: .5 }); sfx('growl', s.p, .7, 1.3); };

KIND.shakeoff = c => {
  const { sp, e } = c, p = e.pos.clone(), r = sp.r * (moonstruck(e) ? 1.6 : 1);
  setAct(e, 'shake', .7);
  for (const n of ['slow', 'root', 'poison', 'burn', 'bleed', 'venom', 'heavy', 'silence']) delete e.st[n];
  sfx('growl', p, 1.1, 1.2); sfx('swish', p, 1.2, .6);
  shock(p, r * 1.1, EL.wolf.c, .45);
  bubble(v3(p.x, p.y + 1, p.z), r * .8, EL.wolf.c, .35);
  burst(v3(p.x, p.y + 1.1, p.z), 46, { spd: [5, 13], life: [.25, .6], s0: .07, s1: .02, tile: 15, c: [.7, .82, 1], c2: [.45, .55, .7], a: .9, hdr: 1.6, str: .05, drag: 2.5, grav: 7 });
  furPuff(v3(p.x, p.y + 1, p.z), 22, { spd: [3, 8] });
  inRadius(c, p, r, u => ctxHurt(c, u, sp.dmg, { kb: away(u, p, sp.kb, 4), leech: heal12(e) }));
};
KIND.prowl = c => {
  const { sp, e } = c;
  e.st.hidden = { u: T + sp.dur, v: 1 };
  e.st.haste = { u: T + sp.dur, v: sp.val };
  if (c.own) e.st.edge = { u: T + sp.dur + .4, v: 1 };
  delete e.st.slow;
  furPuff(v3(e.pos.x, e.pos.y + .9, e.pos.z), 26, { c: [.1, .12, .18], c2: [.25, .3, .42], a: .65, add: 0 });
  sfx('hushed', e.pos, .7, .8);
};

// ============================================================ BECOMING THE BEAST
function turnBeast(e, sec) {
  const p = v3(e.pos.x, e.pos.y + 1, e.pos.z);
  delete e.st.rage;
  delete e.st.root;
  delete e.st.slow;
  e.st.beast = { u: T + sec, v: 1, t0: T };
  setAct(e, 'howl', 1);
  sfx('beastroar', p, 1.3);
  shock(e.pos, 4, EL.wolf.c2, .5);
  howlRings(e.pos, 3.4, 3);
  furPuff(p, 30, { spd: [2, 7] });
  burst(p, 24, { spd: [3, 10], life: [.5, 1], s0: .16, s1: .12, tile: 10, c: e.model.U ? [.45, .2, .3] : [.4, .4, .5], add: 0, grav: 9, spin: 9 });   // bits of robe
  flash(p, EL.wolf.c2, 90, .45, 14);
  shakeAt(p, .5);
  if (e === me) { CAM.jump = 1; ui.banner('', 'The beast is out', 1.2, 1); }
}
KIND.beastout = c => { turnBeast(c.e, c.sp.dur); if (c.own) giveHeal(c.e, c.e, 25); };
KIND.letitout = c => {
  const { e } = c;
  if (beastly(e)) { e.st.beast.u += 3; sfx('beastroar', e.pos, 1, 1.1); setAct(e, 'howl', .8); howlRings(e.pos, 3, 2); return; }
  if (moonstruck(e)) return;
  turnBeast(e, Math.min(12, c.pw));   // see fighterPower: for this spell, power is seconds
  if (c.own) giveHeal(e, e, 15);
};

// the two other bodies of a Werewolf. They take a while to build, so it is done before the fight: see warmUp in 95_main.js
function growBeast(e) { const m = e.model; m.beast = makeBeast(m.kit.staff % COATS.length, TEAMS[e.team].col, SKIN.c1.c[m.kit.c1]); m.beast.root.visible = false; m.root.add(m.beast.root); return m.beast.root; }
function growGiant(e) { const m = e.model; m.giant = makeWolf({ coat: m.kit.staff % COATS.length, team: TEAMS[e.team].col }); m.giant.root.visible = false; m.root.add(m.giant.root); return m.giant.root; }
function readyBeasts() {
  if (readyMasks() || readyLooms()) return true;
  for (const e of ents.values()) {
    if (e.school !== 'wolf' || !e.model || !e.model.kit) continue;
    if (!e.model.beast) { prime(growBeast(e)); return true; }
    if (!e.model.giant) { prime(growGiant(e)); return true; }
  }
  if (!runFrames.L && [...ents.values()].some(e => e.school === 'wolf')) { runFrames(); return true; }
  return false;
}
// which body to show: 0 the wizard, 1 the beast, 2 the giant
function stepWolfForm(e, dt) {
  const m = e.model, A = m.A, form = moonstruck(e) ? 2 : beastly(e) ? 1 : 0, v = e.vel, flat = Math.hypot(v.x, v.z);
  // full rage does not ask
  if (e.local && !form && rageOf(e) >= 100 && MS.ph === 'fight' && !has(e, 'stun') && !has(e, 'baby') && !has(e, 'freeze') && !has(e, 'float') && !e.beastWait) { delete e.st.rage; castAt(e, SPELLS.beastout, 1, v3(Math.sin(e.yaw), 0, Math.cos(e.yaw)), e.pos.clone()); }
  if (form === 1 && !m.beast) growBeast(e);
  if (form === 2 && !m.giant) growGiant(e);
  if (m.beast) m.beast.root.visible = form === 1;
  if (m.giant) m.giant.root.visible = form === 2;
  if ((m.formNow || 0) !== form) {
    const back = !form;
    m.formNow = form;
    if (e === me) CAM.jump = 1;
    if (back && !has(e, 'hidden')) { const p = v3(e.pos.x, e.pos.y + 1, e.pos.z); furPuff(p, 26, { spd: [1, 5] }); sfx('growl', p, .7, 1.4); }
  }
  m.root.children[0].visible = !form;
  if (!form) {
    if (rageOf(e) > 40 && !has(e, 'hidden') && Math.random() < dt * rageOf(e) * .16) P(e.pos.x + rnd(-.35, .35), e.pos.y + rnd(.6, 1.8), e.pos.z + rnd(-.35, .35), 0, rnd(.6, 1.4), 0, .6, .12, .3, 2, [.75, .3, .1], .35, { add: .5 });
    return;
  }
  const c = Math.cos(e.yaw), s = Math.sin(e.yaw), lx = v.x * c - v.z * s, lz = v.x * s + v.z * c;
  if (form === 1) {
    const w = m.beast, k = T - e.st.beast.t0;
    w.U.uHit.value = A.hit * A.hit * 1.2;
    w.root.scale.setScalar(1.06 * (k < .35 ? lerp(.55, 1.12, easeOut(k / .35)) : lerp(1.12, 1, clamp((k - .35) * 5, 0, 1))));
    w.step(has(e, 'freeze') || stopped(e) ? 0 : dt, A, flat, clamp(lz / 9, -1, 1), clamp(lx / 9, -1, 1), e.pitch || 0, e.g, e.dk || 0);
    if (!has(e, 'hidden') && Math.random() < dt * 5) furPuff(v3(e.pos.x, e.pos.y + 1, e.pos.z), 1, { spd: [.2, 1] });
    if (e.st.beast.u - T < 1.5 && Math.random() < dt * 16) furPuff(v3(e.pos.x, e.pos.y + 1.1, e.pos.z), 1, { spd: [1, 3] });
    return;
  }
  stepGiant(e, m.giant, dt, flat, lz);
}
HELD.wolf = m => {
  noStaff(m);
  // the extra bodies go when the wizard does
  const gone = m.dispose.bind(m);
  m.dispose = () => { if (m.beast) m.beast.dispose(); if (m.giant) m.giant.dispose(); gone(); };
};

// ============================================================ FULL MOON
const GIANT = 3.05;   // how many times the size of a big wolf
const mouthOf = (e, d) => v3(e.pos.x, e.pos.y + 3.5 * Math.max(.3, giantBy(e)), e.pos.z).addScaledVector(d, 3.1 * giantBy(e));
KIND.fullmoon = c => {
  const { sp, e } = c, D = sp.dur * (1 + .08 * (c.rk - 1));
  for (const n of ['rage', 'beast', 'root', 'slow', 'heavy', 'freeze', 'laugh', 'hidden']) delete e.st[n];
  e.st.moonwolf = { u: T + D, v: 1, t0: T, sp, pw: c.pw, rk: c.rk };
  e.shieldU = T + D; e.shieldSp = sp; e.shield = e.shieldMax = Math.round(sp.amt * c.pw); e.shieldCtx = null;
  e.stepN = 0;
  if (c.own) { e.dash = null; e.vel.set(0, Math.max(0, e.vel.y), 0); }
  moonRise(e, D);
  sfx('moonrise', null, 1.2, .7);
  sfx('beastroar', e.pos, 1.4, .7);
  furPuff(v3(e.pos.x, e.pos.y + 1.5, e.pos.z), 50, { spd: [3, 9], s0: .5, s1: 1.4 });
  shock(e.pos, 7, EL.wolf.c, .8); shock(e.pos, 4, EL.wolf.c2, .5);
  shakeAt(e.pos, .8, 60);
  flash(v3(e.pos.x, e.pos.y + 3, e.pos.z), '#dfe9ff', 260, .8, 30);
  after(1.05, () => { if (e.dead) return; setAct(e, 'howl', 1.4); sfx('howl', null, 1.6, .62); howlRings(e.pos, 11, 5, 2); shakeAt(e.pos, .7, 80); });
  if (e === me) ui.banner('Full Moon', TOUCH.on ? 'Your main attack is a Howl Blast' : keyOf('pri') + ' is a Howl Blast. Every step slams the ground', 2.4);
};
function stepGiant(e, w, dt, flat, lz) {
  const st = e.st.moonwolf, g = giantBy(e), k = act(e.model.A), howling = k.n === 'howl' ? Math.min(1, k.k * 7) * Math.min(1, (1 - k.k) * 4) : 0, bite = k.n && k.n !== 'howl' ? Math.sin(k.k * Math.PI) : 0;
  w.U.uHit.value = e.model.A.hit * e.model.A.hit;
  w.root.scale.setScalar(Math.max(.6, GIANT * g));
  w.mouth = damp(w.mouth, howling * .95 + bite * .7, 20, dt);
  w.look = damp(w.look, clamp((e.pitch || 0) * .8, -.6, .6) + howling * .5, 10, dt);
  w.step(has(e, 'freeze') || has(e, 'stun') ? 0 : dt * (lz < -1 ? -1 : 1), e.g ? flat / GIANT : 0, clamp((flat - 5) / 6, 0, .45));
  if (Math.random() < dt * 26) { const a = rnd(6.28), r = rnd(.6, 2.2); P(e.pos.x + Math.cos(a) * r, e.pos.y + rnd(.3, 3.4), e.pos.z + Math.sin(a) * r, 0, rnd(.3, 1.1), 0, 1.1, .08, .02, 14, Math.random() < .5 ? EL.wolf.l : EL.wolf.l2, .9, { hdr: 2.4 }); }
  // a slam for every step it takes, wherever the foot comes down
  const n = Math.floor(w.ph / Math.PI);
  if (n === e.stepN) return;
  e.stepN = n;
  if (g < .9 || !e.g || flat < 2.2 || T < (e.stompT || 0) || MS.ph !== 'fight') return;
  e.stompT = T + .24;
  const side = n % 2 ? 1 : -1, x = e.pos.x + Math.sin(e.yaw) * 1.3 + Math.cos(e.yaw) * .55 * side, z = e.pos.z + Math.cos(e.yaw) * 1.3 - Math.sin(e.yaw) * .55 * side, p = v3(x, groundY(x, z, e.pos.y), z), sp = st.sp || SPELLS.fullmoon;
  shock(p, sp.r * 1.05, EL.wolf.c, .4);
  shock(p, sp.r * .55, '#c9b79c', .3);
  decal(p, 1.7, 'fist', 7);
  debris(p, 9, 6, .2, '#8a7a68');
  burst(p, 14, { spd: [3, 8], flat: .15, life: [.4, .9], s0: .5, s1: 1.6, tile: 2, c: [.46, .4, .34], a: .45, add: 0, drag: 3 });
  shakeAt(p, .4, 34);
  sfx('stomp', p, 1.2, rnd(.9, 1.1));
  inRadius({ e, sp, own: e.local, pw: st.pw }, p, sp.r, u => {
    if ((u.stompT || 0) > T) return;
    u.stompT = T + .42;
    fxImpact('wolf', midOf(u), .8);
    ctxHurt({ e, sp, own: e.local, pw: st.pw || 1 }, u, sp.dmg, { kb: away(u, p, 4, 6) });
  }, 2.6);
}
// ---- the Howl Blast: a wall of sound that runs out from its mouth
KIND.howlblast = (c, o, dir, t) => {
  const { sp, e } = c, a = mouthOf(e, dir), d = v3(t.x, t.y, t.z).sub(a), L = d.length();
  if (L < 3) d.copy(dir); else d.normalize();
  const end = a.clone().addScaledVector(d, sp.range), k = ray(a, end, .4), far = sp.range * k, hit = new Set();
  setAct(e, 'howl', .7);
  sfx('howlblast', a, 1.3, rnd(.94, 1.06));
  shakeAt(a, .35, 30);
  wave(a, 1.1, .5);
  flash(a, '#cfe0ff', 60, .25, 14);
  zones.push({ c, custom: true, s: 0, ring: 0, step(dt) {
    this.s += sp.speed * dt;
    const s = Math.min(far, this.s), w = sp.w + s * .07;
    while (this.ring < s) {
      const q = a.clone().addScaledVector(d, this.ring);
      soundRing(q, d, sp.w + this.ring * .07, Math.floor(this.ring / 1.5) % 2 ? '#ffffff' : EL.wolf.c, .42);
      for (let i = 0; i < 5; i++) { const b = rnd(6.28), r = w * rnd(.3, 1); P(q.x + Math.cos(b) * r * d.z, q.y + Math.sin(b) * r, q.z - Math.cos(b) * r * d.x, d.x * 16, d.y * 16, d.z * 16, .3, .06, .02, 15, [.8, .9, 1], .8, { hdr: 2, str: .06 }); }
      this.ring += 1.5;
    }
    const p = a.clone().addScaledVector(d, s), from = a.clone().addScaledVector(d, Math.max(-2.5, s - 3));
    for (const u of foes(e.team)) {
      if (hit.has(u) || segUnit(from, p, u, w) < 0 || !exposed(a, u, midOf(u))) continue;
      hit.add(u);
      if (spunAway(u, e, sp)) { sfx('spearring', midOf(u), .9); soundRing(midOf(u), d.clone().multiplyScalar(-1), 1.2, EL.drake.c2, .3); continue; }
      fxImpact('wolf', midOf(u), 1.3);
      ctxHurt(c, u, sp.dmg, { kb: v3(d.x * sp.kb, 5, d.z * sp.kb) });
    }
    if (this.s < far) return true;
    if (k < 1) { fxImpact('wolf', p, 1.6, true); debris(p, 8, 7, .16, '#9a8a78'); }
    return false;
  } });
};

// ---- the moon itself. It hangs over the whole arena for everybody, and the light goes silver
const MOON = { u: 0, show: 0, k: 0, o: null, dir: v3(0, .6, 1) };
function moonRise(e, D) {
  if (DRY.on) return;
  MOON.u = Math.max(MOON.u, T + D);
  if (MOON.k > .05) return;
  const a = e === me ? CAM.yaw : e.yaw;
  MOON.dir.set(Math.sin(a), .4, Math.cos(a)).normalize();
}
function makeMoon() {
  const g = new THREE.Group(), night = new THREE.Mesh(new THREE.SphereGeometry(385, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, uniforms: { a: { value: 0 }, t: { value: 0 } },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: 'varying vec3 d;uniform float a,t;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(vec3(.05,.085,.2),vec3(.008,.014,.05),smoothstep(-.05,.6,y));vec2 q=v.xz/(abs(y)+.35)*64.,i=floor(q);float r=h(i+.5);vec2 o=vec2(h(i),h(i+7.3))-.5;float s=smoothstep(.12,.0,length(fract(q)-.5-o*.6))*step(.9,r)*smoothstep(.02,.3,y);c+=s*vec3(.8,.88,1.)*(1.+.6*sin(t*2.+r*90.));gl_FragColor=vec4(c,a*.9);}' })), face = new THREE.Mesh(new THREE.CircleGeometry(1, 72), new THREE.MeshBasicMaterial({ map: moonTex(), color: new THREE.Color('#fbf3dc').multiplyScalar(.98), transparent: true, depthWrite: false, fog: false }));
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { a: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float a;void main(){float d=length(u)*3.2;float k=exp(-max(0.,d-1.)*2.3)*.4*smoothstep(3.2,1.6,d);float r=exp(-pow((d-1.75)*9.,2.))*.1;gl_FragColor=vec4(vec3(.62,.76,1.)*(k+r)*a,1.);}' }));
  face.renderOrder = -8;
  halo.renderOrder = -7;
  night.renderOrder = -8.5;
  night.frustumCulled = false;
  g.add(halo, face);
  g.traverse(o => { o.frustumCulled = false; });
  g.userData = { face, halo, night };
  return g;
}
const MOON_L = new THREE.Color('#c3d4ff'), MOON_H = new THREE.Color('#5a78c0'), MOON_F = new THREE.Color('#141d3a'), MOON_W = new THREE.Color('#ffffff');
// turns the arena's own light into moonlight. k: 0 is the arena as it was built, 1 is midnight. stepWorld has just set how strong each light is
function moonlight(k) {
  const s = skyNow();
  sun.color.set(s.sun).lerp(MOON_L, k);
  hemi.color.set(s.top).lerp(MOON_W, .3).lerp(MOON_H, k);
  hemi.groundColor.set(s.fog).lerp(MOON_F, k);
  scene.fog.color.set(s.fog).lerp(MOON_F, k);
  sun.intensity = lerp(sun.intensity, 2.5, k);
  hemi.intensity = lerp(hemi.intensity, .7, k);
  scene.environmentIntensity *= 1 - .6 * k;
  skyMesh.material.uniforms.sunC.value.set(s.sun).multiplyScalar(1 - k);
  if (seaMesh) seaMesh.material.uniforms.f.value.set(s.low).lerp(MOON_F, k);
}
function stepMoon(dt) {
  const up = MOON.u > T && screenNow === 'play' || MOON.show > T ? 1 : 0;
  MOON.k = damp(MOON.k, up, up ? 1.7 : 2.6, dt);
  if (MOON.k < .004) { MOON.k = 0; if (MOON.o && MOON.o.visible) { MOON.o.visible = MOON.o.userData.night.visible = false; moonlight(0); } return; }
  if (!MOON.o) MOON.o = makeMoon();
  if (MOON.o.parent !== scene) scene.add(MOON.o, MOON.o.userData.night);
  const o = MOON.o, k = MOON.k, R = 300, e = easeOut(k);
  o.visible = o.userData.night.visible = true;
  o.userData.night.material.uniforms.a.value = Math.min(1, k * 1.2);
  o.userData.night.material.uniforms.t.value = T;
  // it climbs into place, always the same way in the sky, however far you walk
  o.position.copy(camera.position).add(_a.set(MOON.dir.x, lerp(-.12, MOON.dir.y, e), MOON.dir.z).normalize().multiplyScalar(R));
  o.quaternion.setFromRotationMatrix(_moonM.lookAt(camera.position, o.position, UPV0));
  o.scale.setScalar(74);
  o.userData.face.material.opacity = Math.min(1, k * 1.6);
  o.userData.halo.material.uniforms.a.value = k * (1 + .06 * Math.sin(T * 1.3));
  moonlight(k);
  if (Math.random() < dt * 22 * k) { const cp = camera.position, x = cp.x + rnd(-14, 14), z = cp.z + rnd(-14, 14); P(x, cp.y + rnd(-1, 6), z, rnd(-.2, .2), -.25, rnd(-.2, .2), 3, .045, .02, 14, EL.wolf.l, .8, { hdr: 2, fin: .3 }); }
}
const _moonM = new THREE.Matrix4();

// ============================================================ THE WILD PACK
KIND.stampede = (c, o, dir) => {
  const { sp, e } = c, f = flatDir(dir), side = v3(-f.z, 0, f.x), p0 = v3(e.pos.x, e.pos.y, e.pos.z), V = sp.speed, D = (sp.len + 9) / V, hit = new Set(), L = [];
  setAct(e, 'howl', 1.2);
  sfx('howl', e.pos, 1.5, .8);
  after(.2, () => sfx('howl', e.pos, .9, 1.15));
  after(.45, () => sfx('stampede', p0, 1.4));
  for (let i = 0; i < sp.n; i++) { const w = ghostWolf(rndIn(i, 1.35, 1.75)); w.x = (i / (sp.n - 1) - .5) * sp.w * 1.7; w.back = Math.abs(i - (sp.n - 1) / 2) * .75 + rndIn(i + 9, 0, 1.4); w.ph = i * 2.7; w.y = p0.y; w.L = addLive(w.o, D + .3, () => { }); w.o.visible = false; L.push(w); }
  zones.push({ c, custom: true, t0: T, noise: 0, step(dt) {
    const s = (T - this.t0) * V - 6;
    if (T - this.t0 > D) { for (const w of L) { if (!DRY.on) furPuff(w.o.position, 10, { c: [.3, .45, .75], add: .5 }); w.L.dead = true; } return false; }
    for (const w of L) {
      const d = s - w.back, x = p0.x + f.x * d + side.x * w.x, z = p0.z + f.z * d + side.z * w.x, g = groundAt(x, z, w.y + 2.4, .1);
      if (d < 0) w.y = p0.y;   // they step out of the dark at the height their caller stands
      else if (g > -5 && g > w.y - 4) w.y = damp(w.y, g, 16, dt);
      w.o.visible = d > -5.5 && d < sp.len + 2;
      w.o.position.set(x, w.y, z);
      w.o.rotation.y = Math.atan2(f.x, f.z);
      w.run(T * 15 + w.ph);
      if (w.o.visible && Math.random() < dt * 30) P(x + rnd(-.4, .4), w.y + rnd(.1, 1), z + rnd(-.4, .4), -f.x * 2, rnd(.2, 1), -f.z * 2, .6, .4, 1.1, 2, [.4, .55, .85], .25, { add: .5 });
    }
    const q = v3(p0.x + f.x * s, L[4].y + 1, p0.z + f.z * s);
    if (T > this.noise) { this.noise = T + .14; shakeAt(q, .2, 26); }
    holdLight(this, q, EL.wolf.c, 60, 18);
    for (const u of foes(e.team)) {
      if (hit.has(u)) continue;
      const x = u.pos.x - p0.x, z = u.pos.z - p0.z, a = x * f.x + z * f.z, b = Math.abs(x * side.x + z * side.z);
      if (a > s + .8 || a < s - 5 || a < -1.5 || a > sp.len || b > sp.w + (u.r || PR) || Math.abs(u.pos.y - L[4].y) > 3) continue;
      hit.add(u);
      fxImpact('wolf', midOf(u), 1.8, true);
      sfx('wolf_i', midOf(u), 1.2);
      ctxHurt(c, u, sp.dmg, { kb: v3(f.x * sp.kb, 7, f.z * sp.kb), st: ['bleed', 3, 6] });
    }
    return true;
  } });
};
const rndIn = (i, a, b) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return lerp(a, b, x - Math.floor(x)); };   // the same for everybody watching

RINGS.wolf = { flow: [.022, '#8fb4e8', '#ffe7b0', .03, 0], look: 'fang', n: 12, s: 1 };
LOOK.fang = () => { const o = new THREE.Mesh(lkGeo('wlfFa', () => curveTube([[0, .13, 0], [.02, .02, 0], [0, -.13, .03]], .042, .004, 12, 8)), lkMat('wlfFm', () => gm('#6f8fc0', .35, { color: '#f0e8d4', roughness: .35 }))); o.scale.set(1, 1, .8); return inGroup([0, 1.2, 0], o); };

Object.assign(BOT_USE, {
  pounce: (e, t, s, dist) => dist > 3.5 && dist < s.range, dreadhowl: (e, t, s, dist) => dist < s.r * .75, throat: (e, t, s, dist) => dist < s.range && t.hp < t.maxHp * .7, frenzyclaws: (e, t, s, dist) => dist < s.range, pack: (e, t, s, dist) => dist < 30,
  shakeoff: (e, t, s, dist) => dist < s.r * .8 || has(e, 'root') || has(e, 'slow'), prowl: (e, t, s, dist) => dist > 14, letitout: (e, t, s, dist) => dist < 14 && !moonstruck(e) && (rageOf(e) > 45 || beastly(e)), fullmoon: (e, t, s, dist) => dist < 22, stampede: (e, t, s, dist) => dist < s.len * .75
});
addLayers({
  wolf_c: [['n', .12, 'bandpass', 1000, 500, 2, .5]],
  wolf_i: [['n', .07, 'bandpass', 2600, 900, 1, 1], ['n', .13, 'lowpass', 1200, 200, 1.2, .9, .01], ['o', .13, 'sine', 160, 55, 0, .7], ['n', .05, 'highpass', 5200, 3000, 1, .4, .02]],
  growl: [['o', .42, 'sawtooth', 92, 62, 0, .55], ['o', .4, 'sawtooth', 97, 66, 0, .45], ['n', .4, 'bandpass', 480, 260, 2.4, .9]],
  snapjaw: [['n', .04, 'highpass', 2400, 1400, 1, 1], ['o', .07, 'square', 320, 110, 0, .3], ['n', .08, 'lowpass', 1600, 300, 1, .8, .02]],
  howl: [['o', .3, 'triangle', 300, 520, 0, .4], ['o', 1.5, 'triangle', 520, 440, 0, .55, .22], ['o', 1.4, 'sine', 1040, 880, 0, .14, .24], ['o', 1.5, 'sawtooth', 262, 221, 0, .07, .22], ['n', 1.3, 'bandpass', 900, 700, 5, .3, .2]],
  howlblast: [['o', .55, 'sawtooth', 240, 120, 0, .4], ['o', .6, 'triangle', 420, 200, 0, .5], ['n', .5, 'bandpass', 900, 300, 1.4, 1], ['o', .5, 'sine', 90, 40, 0, .9]],
  beastroar: [['o', .9, 'sawtooth', 130, 64, 0, .8], ['o', .9, 'sawtooth', 137, 71, 0, .6], ['n', .9, 'bandpass', 620, 380, 1.5, 1.2], ['n', .5, 'lowpass', 2600, 500, 1, .5]],
  stomp: [['o', .34, 'sine', 95, 30, 0, 1.4], ['n', .1, 'lowpass', 900, 160, 1, 1], ['n', .34, 'lowpass', 400, 120, 1, .6, .03]],
  stampede: [...Array(14)].map((_, i) => ['n', .1, 'lowpass', 500 + i % 3 * 120, 120, 1.2, .8, i * .09])
}, { growl: -18, snapjaw: -17, howl: -12.5, howlblast: -11, beastroar: -11, stomp: -12, stampede: -13 });
