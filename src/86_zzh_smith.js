// ============================================================ THE RUNESMITH: makes other people dangerous
const HOT = [1, .42, .16], YELLOW = [1, .82, .42];
const ironMat = () => lkMat('smIr', () => new THREE.MeshStandardMaterial({ color: '#85818f', metalness: .8, roughness: .36, emissive: '#5a2412', emissiveIntensity: .3, flatShading: true, side: THREE.DoubleSide }));
const hotMat = () => lkMat('smHo', () => gm('#ff5a22', 3.2, { color: '#3a0c04', metalness: .3 }));
const runeGlow = () => lkMat('smRg', () => gm('#ffc25a', 4.5));
// an anvil about a metre long, standing on y = 0
const anvilGeo = () => lkGeo('smAn', () => { const s = new THREE.Shape(); [[-.5, 1], [.42, 1], [.92, .92], [.42, .72], [.2, .66], [.16, .34], [.36, .16], [.36, 0], [-.36, 0], [-.36, .16], [-.16, .34], [-.2, .66], [-.5, .72]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .4, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 2 }).translate(0, 0, -.2); });
const anvilRunes = () => lkGeo('smAr', () => welded([-.24, 0, .24].map((x, i) => new THREE.TorusGeometry(.06, .014, 4, 3 + i).translate(x * .9, .84, .245)).concat([-.24, 0, .24].map((x, i) => new THREE.TorusGeometry(.06, .014, 4, 3 + i).translate(x * .9, .84, -.245)))));
// a square-headed hammer: head at the top, about a metre long
const hamHead = () => lkGeo('smHh', () => welded([new RoundedBoxGeometry(.52, .26, .26, 2, .035).translate(0, .42, 0), new RoundedBoxGeometry(.07, .31, .31, 1, .02).translate(-.24, .42, 0), new RoundedBoxGeometry(.07, .31, .31, 1, .02).translate(.24, .42, 0)]));
const hamHaft = () => lkGeo('smHs', () => welded([new THREE.CylinderGeometry(.035, .04, .9, 10), new THREE.SphereGeometry(.055, 10, 8).translate(0, -.46, 0)]));
const hamGlow = () => lkGeo('smHg', () => welded([[0, .136], [0, -.136]].map(([, z]) => new THREE.TorusGeometry(.075, .016, 5, 5).translate(0, .42, z))));
function hammerMesh(s = 1, hot = false) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(hamHead(), hot ? hotMat() : ironMat()), new THREE.Mesh(hamHaft(), lkMat('smWd', () => pbr('wood', '#7a4a2a'))), new THREE.Mesh(hamGlow(), runeGlow()));
  g.scale.setScalar(s);
  return g;
}
const inSpin = (spin, o) => inGroup(spin, o);
LOOK.minihammer = () => inSpin([17, 0, 0], hammerMesh(.62, true));
LOOK.filing = () => { const o = new THREE.Mesh(lkGeo('smFi', () => new THREE.TetrahedronGeometry(.1).scale(.6, .6, 1.8)), hotMat()); return inSpin([0, 0, 9], o); };
LOOK.smithrune = () => { const g = new THREE.Group(); g.add(new THREE.Mesh(lkGeo('smRu', () => new THREE.CylinderGeometry(.24, .24, .1, 6).rotateX(Math.PI / 2)), ironMat()), new THREE.Mesh(lkGeo('smRv', () => welded([.055, -.055].map(z => new THREE.TorusGeometry(.13, .022, 5, 3).translate(0, 0, z)))), runeGlow())); return inSpin([0, 7, 0], g); };
LOOK.menuhammer = () => { const g = new THREE.Group(), h = hammerMesh(.36); h.rotation.z = .5; g.add(h); return g; };

// ---- sparks
const spray = (p, n, spd = 9, up = 2) => burst(p, n, { spd: [spd * .3, spd], up, life: [.25, .7], s0: .05, s1: .01, tile: 1, c: YELLOW, c2: HOT, hdr: 4.5, str: .11, grav: 11, drag: 1 });
TRAIL.smith = (x, y, z, v, big) => { if (Math.random() < .7) P(x, y, z, rnd(-.8, .8), rnd(-.3, 1), rnd(-.8, .8), rnd(.2, .5), .05 * big, .01, 1, Math.random() < .5 ? YELLOW : HOT, 1, { hdr: 4, str: .08, grav: 6 }); else P(x, y, z, 0, .3, 0, .35, .14 * big, .3 * big, 2, [.2, .12, .1], .25, { add: .1 }); };
IMPACT.smith = (p, s) => { spray(p, 22 * s, 10 * s, 2.5); burst(p, 5 * s, { spd: [.5, 2], life: [.3, .6], s0: .3 * s, s1: .7 * s, tile: 2, c: [.25, .14, .1], a: .35, add: .1, drag: 2, up: .8 }); };
DECALS.smith = (g, blot) => {
  blot('#1a0e0a', 24, 52, 26);
  g.strokeStyle = 'rgba(255,120,50,.8)';
  g.lineWidth = 6;
  g.beginPath();
  for (let i = 0; i <= 6; i++) { const a = i * 1.0472; g.lineTo(Math.cos(a) * 78, Math.sin(a) * 78); }
  g.stroke();
  g.lineWidth = 4;
  for (let i = 0; i < 3; i++) { const a = i * 2.094 - 1.571; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 60, Math.sin(a) * 60); g.stroke(); }
};
for (const id of ['sparkhammer', 'hotfilings', 'strikingrune']) SHOT_STEP[id] = mendShot;
HIT_LOOK.sparkhammer = (p, s) => { spray(p, 18 * s, 10); sign(p, 'star', '#ffc27a', .6 * s, .2, { hdr: 3 }); };
HIT_LOOK.hotfilings = (p, s) => spray(p, 7 * s, 6);
HIT_LOOK.strikingrune = (p, s) => { sign(p, 'hammer', '#ff9a5a', .9 * s, .4, { roll: 0, grow: .4 }); spray(p, 34 * s, 13, 4); wave(p, .4, .3); };
// the armour main spells hand out
const smallPlate = (c, u) => { armourUp(c, u, c.sp.plate * Math.min(2, c.pw), PLATE_CAP, PLATE_DUR); mendFx(c.sp, u); };
HELP.sparkhammer = HELP.hotfilings = HELP.strikingrune = smallPlate;
SHOT_END.strikingrune = s => {
  const R = s.sp.splash * (1 + .06 * (s.c.rk - 1));
  shock(s.p, R, EL.smith.c, .35);
  if (s.own) for (const u of [...matesOf(s.c.e), s.c.e]) if (midOf(u).distanceTo(s.p) < R + .6) sendHelp(s.c, u);
};

// ============================================================ GEAR
// ---- plates round the chest, back and hips
const plateSet = () => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(lkGeo('smPl', () => {
    // each plate is a piece of a hoop. a: which way it faces, w: how far round it goes, r0 and r1: how far out it is at the bottom and the top
    const L = [], bent = (a, w, y, h, r0, r1) => L.push(lathe([[r0, 0], [r0 + .045, .025], [(r0 + r1) / 2 + .06, h * .55], [r1 + .045, h - .025], [r1, h], [r1 - .01, h], [r0 - .01, 0], [r0, 0]], 9, 0, 9, a - w / 2, w).translate(0, y, 0));
    bent(0, 1.7, .98, .5, .33, .3); bent(Math.PI, 1.7, .98, .5, .35, .32);
    for (const s of [-1, 1]) { bent(s * 1.42, .85, .98, .3, .37, .37); for (const a of [.5, 1.5, 2.55]) bent(s * a, .8, .56, .36, .45, .36); }
    return welded(L);
  }), ironMat()), new THREE.Mesh(lkGeo('smPr', () => welded([new THREE.TorusGeometry(.11, .02, 5, 6).translate(0, 1.26, .4), new THREE.TorusGeometry(.11, .02, 5, 6).translate(0, 1.26, -.42), ...[-1, 1].flatMap(s => [.5, 2.6].map(a => new THREE.TorusGeometry(.055, .013, 4, 3).rotateX(-.22).translate(0, .76, .465).rotateY(s * a)))])), runeGlow()));
  return g;
};
const spikeSet = () => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(lkGeo('smSp', () => {
    const L = [];
    for (const s of [-1, 1]) {
      L.push(new THREE.SphereGeometry(.21, 14, 7, 0, 6.3, 0, 1.5).scale(1.1, .85, 1.15).translate(s * .4, 1.42, 0), new THREE.TorusGeometry(.215, .025, 6, 20).rotateX(Math.PI / 2).scale(1.08, 1, 1.13).translate(s * .4, 1.44, 0));
      for (const [x, z, h] of [[.12, 0, .42], [.06, .13, .3], [.06, -.13, .3], [-.05, 0, .32]]) L.push(new THREE.ConeGeometry(.05, h, 7).translate(0, h / 2, 0).rotateZ(-s * (x * 4.5 + .15)).rotateX(z * 3.4).translate(s * (.4 + x), 1.56 - x * .35, z));
    }
    return welded(L);
  }), ironMat()), new THREE.Mesh(lkGeo('smSr', () => welded([-1, 1].map(s => new THREE.TorusGeometry(.225, .012, 5, 22).rotateX(Math.PI / 2).scale(1.08, 1, 1.13).translate(s * .4, 1.485, 0)))), hotMat()));
  for (const o of g.children) o.position.set(0, -.1, 0);
  g.children.forEach(o => { o.scale.x = .86; });
  return g;
};
const bootSet = () => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(lkGeo('smBo', () => welded([-1, 1].flatMap(s => [new THREE.CylinderGeometry(.13, .15, .26, 12).translate(s * .15, .24, -.01), new RoundedBoxGeometry(.2, .12, .34, 2, .04).translate(s * .15, .09, .06), new THREE.ConeGeometry(.09, .2, 12, 1, true).translate(s * .15, .22, -.2), new THREE.BoxGeometry(.02, .2, .2).rotateX(-.6).translate(s * .3, .34, -.1), new THREE.BoxGeometry(.02, .14, .16).rotateX(-.6).translate(s * .31, .22, -.12)]))), ironMat()), new THREE.Mesh(lkGeo('smBr', () => welded([-1, 1].map(s => new THREE.TorusGeometry(.142, .016, 5, 18).rotateX(Math.PI / 2).translate(s * .15, .34, -.01)))), hotMat()));
  return g;
};

function wearPlate(c, u, amt, dur) {
  armourUp(c, u, amt, Math.max(amt, PLATE_CAP), dur);
  const n = u.plateN = (u.plateN || 0) + 1;
  fitted(c, u, plateSet, dur, () => u.plateN === n && u.shieldU > T && u.shield > 0, (g, w) => { if (g.visible) w.model.shield.material.uniforms.a.value *= .12; });   // the plates are the shield, so the bubble steps back
}
HELP.runeplate = (c, u) => { wearPlate(c, u, c.sp.amt * c.pw, c.sp.dur); sfx('anvil', u.pos, 1.1); };

function wearSpikes(c, u, dur) {
  u.st.spikes = { u: T + dur, v: Math.min(2, c.pw), by: c.e.id };
  const q = u.st.spikes;
  fitted(c, u, spikeSet, dur, () => u.st.spikes === q && has(u, 'spikes'), (g, w) => { if (T - (w.stingT || -9) < .2) g.scale.multiplyScalar(1.25); });
}
HELP.spikes = (c, u) => { wearSpikes(c, u, c.sp.dur); sfx('anvil', u.pos, 1.1, .85); };
EV.sting = d => {
  const u = unit(d[0]), w = unit(d[1]);
  if (!u || !w) return;
  u.stingT = T;
  const a = midOf(u), b = midOf(w);
  a.y += .4;
  spray(a, 14, 9);
  if (a.distanceTo(b) < 40) lightning(a, b, EL.smith.c, .07, .18, .03);
};

function wearBoots(c, u, dur) {
  u.st.boots = { u: T + dur, v: 1 + (c.sp.val ? c.sp.val - 1 : .22) * (.85 + .15 * c.rk), by: c.e.id };
  const q = u.st.boots;
  fitted(c, u, bootSet, dur, () => u.st.boots === q && has(u, 'boots'), (g, w) => {
    const v = Math.hypot(w.vel.x || 0, w.vel.z || 0), air = !w.g;
    if (!g.visible || (v < 3 && !air) || Math.random() > (air ? .9 : .4)) return;
    for (const s of [-1, 1]) { const x = w.pos.x + Math.cos(w.yaw) * s * .15 - Math.sin(w.yaw) * .2, z = w.pos.z - Math.sin(w.yaw) * s * .15 - Math.cos(w.yaw) * .2; P(x, w.pos.y + .14, z, -w.vel.x * .1, air ? -rnd(2, 5) : rnd(.2, .8), -w.vel.z * .1, rnd(.15, .35), .24, .04, 3, Math.random() < .6 ? YELLOW : HOT, .9, { hdr: 2.4, rot: rnd(6) }); }
  });
}
HELP.rocketboots = (c, u) => { wearBoots(c, u, c.sp.dur); sfx('bootjet', u.pos, 1.1); };

// ---- Temper: their weapon glows until the blow is struck
function wearTemper(c, u, n, dur, up) {
  u.st.temper = { u: T + dur, v: up, n, by: c.e.id };
  const q = u.st.temper;
  zones.push({ custom: true, step(dt) {
    if (u.st.temper !== q || !has(u, 'temper') || !alive(u)) return false;
    if (has(u, 'hidden')) return true;
    const p = u.model.tip(v3()), k = seeFp(u) ? .45 : 1;
    P(p.x, p.y, p.z, 0, 0, 0, .05, .85 * k, .8 * k, 0, HOT, .55, { hdr: 1.8 });
    if (Math.random() < dt * 40) P(p.x + rnd(-.1, .1), p.y + rnd(-.2, .1), p.z + rnd(-.1, .1), rnd(-.5, .5), rnd(.5, 1.6), rnd(-.5, .5), rnd(.3, .7), .05 * k, .01, 1, YELLOW, 1, { hdr: 4, str: .08, grav: 3 });
    for (let i = 0; i < 3; i++) { const a = T * 5 + i * 2.094; P(p.x + Math.cos(a) * .3 * k, p.y + Math.sin(T * 3 + i) * .06, p.z + Math.sin(a) * .3 * k, 0, 0, 0, .09, .09 * k, .05 * k, 9, YELLOW, 1, { hdr: 3 }); }
    return true;
  } });
}
HELP.temper = (c, u) => {
  const { sp, e } = c, p = u.model.tip(v3());
  if (e !== u) rayMesh(e.model.tip(v3()), p, .1, 'smith', .3);
  wearTemper(c, u, sp.n, sp.dur, 1 + (sp.up - 1) * (.85 + .15 * c.rk));
  spray(p, 30, 8);
  sfx('anvil', u.pos, 1.2, 1.25);
  sfx('sizzlehot', u.pos, .9);
};
// ---- Quench
HELP.quench = (c, u) => {
  const { sp } = c, p = midOf(u), skip = sp.skip * (.8 + .2 * c.rk);
  u.st.quick = { u: T + sp.dur, v: .72 };
  if (u.local) for (const k of Object.keys(SLOTS)) if ((u.cd[k] || 0) > T) u.cd[k] -= skip;
  sfx('quench', u.pos, 1.4);
  burst(p, 34, { spd: [.6, 3.4], up: 2.6, rad: .4, life: [.6, 1.4], s0: .45, s1: 1.6, tile: 2, c: [.85, .92, 1], a: .32, add: .2, drag: 2 });
  burst(v3(p.x, p.y + 1.6, p.z), 26, { spd: [.6, 2.4], life: [.5, 1], s0: .1, s1: .04, tile: 14, c: [.55, .85, 1], hdr: 1.6, grav: 12, add: .3 });
  sign(p, 'ripple', '#a8dcff', .9, .5, { grow: .9 });
  if (u === me && c.e !== me) ui.banner('', c.e.name + ' cooled your spells down', 1.3);
};
// ---- Weld: people, and the machines and creatures round them
HELP.weld = (c, u) => {
  const { sp, e } = c, p = midOf(u);
  for (const n of ['burn', 'poison', 'bleed', 'slow', 'root', 'heavy', 'blind', 'float', 'laugh', ...NEW_AILS]) delete u.st[n];
  if (e !== u) { rayMesh(e.model.tip(v3()), p, .12, 'smith', .5); lightning(e.model.tip(v3()), p, EL.smith.c2, .08, .3, .05); }
  for (let i = 0; i < 4; i++) after(i * .09, () => { spray(v3(p.x + rnd(-.3, .3), p.y + rnd(-.5, .5), p.z + rnd(-.3, .3)), 12, 7); flash(p, '#cfe4ff', 50, .08, 9); });
  sfx('weldarc', u.pos, 1.2);
  healFx(u);
  if (c.own) giveHeal(e, u, sp.heal * c.pw);
  for (const m of minions.values()) {
    if (m.team !== e.team || m.kind === 'echo' || !alive(m) || m.pos.distanceTo(u.pos) > sp.r) continue;
    rayMesh(p, v3(m.pos.x, m.pos.y + m.h * .5, m.pos.z), .08, 'smith', .4);
    spray(v3(m.pos.x, m.pos.y + m.h * .6, m.pos.z), 14, 6);
    if (isHost()) m.hp = Math.min(m.maxHp, m.hp + m.maxHp * .6);
  }
};
// ---- The Full Set
HELP.fullset = (c, u) => {
  const { sp } = c;
  wearPlate(c, u, sp.amt * c.pw, sp.dur);
  after(.12, () => { if (alive(u)) wearSpikes(c, u, sp.dur - .12); });
  after(.24, () => { if (alive(u)) wearBoots(c, u, sp.dur - .24); });
  after(.36, () => { if (alive(u)) { wearTemper(c, u, 3, sp.dur - .36, 1.45); spray(u.model.tip(v3()), 40, 10); } });
  for (let i = 0; i < 4; i++) after(.28 + i * .13, () => { if (alive(u)) { sfx('anvil', u.pos, 1.2, .8 + i * .16); shock(u.pos, 2 + i * .8, i % 2 ? EL.smith.c2 : EL.smith.c, .4); } });
  after(.7, () => { if (alive(u)) { runeCircle(u.pos, EL.smith.c, 2.6, 1.6); haWord(u, 'FULL SET!', '#ffe6a0', '#6a1c08'); fxImpact('smith', midOf(u), 2, false); } });
};

// ============================================================ ATTACKS AND THINGS THAT STAND
// ---- Dropped Anvil: lands, hurts, and stays as cover
GROUNDED.add('dropanvil');
PLACED.add('dropanvil');
THROUGH.add('dropanvil');
KIND.dropanvil = (c, o, dir, t) => {
  const { sp, e } = c, r = sp.r * (1 + .05 * (c.rk - 1)), S = 1.55, g = new THREE.Group(), yaw = Math.atan2(dir.x, dir.z), a = new THREE.Mesh(anvilGeo(), ironMat()), b = new THREE.Mesh(anvilRunes(), runeGlow());
  a.castShadow = a.receiveShadow = true;
  g.add(a, b);
  g.scale.setScalar(S);
  g.userData.sy = S;
  g.rotation.y = yaw;
  groundZone(t, r, 'smith', sp.delay + .05);
  sfx('whistle', t, 1);
  dropFrom(g, t, sp.delay, sp.stay, 17, () => {
    sfx('anvil', t, 2, .6);
    sfx('boom', t, 1);
    shakeAt(t, .7);
    wave(v3(t.x, t.y + .5, t.z), 1, .4);
    shock(t, r * 1.3, EL.smith.c, .4);
    spray(v3(t.x, t.y + .3, t.z), 60, 14, 5);
    debris(t, 12, 7, .2, '#8a7a6a');
    decal(t, r, 'smith', 12);
  });
  if (DRY.on) return;
  after(sp.delay, () => {
    inRadius(c, t, r, u => ctxHurt(c, u, sp.dmg, { st: sp.st, kb: away(u, t, 7, 4) }));
    W.temp.push(Object.assign(boxCol(t.x, t.y - .3, t.z, 1.45 * S, 1.05 * S + .3, .5 * S), { c: Math.cos(yaw), s: Math.sin(yaw), u: T + sp.stay - .3 }));
  });
};
// ---- Ring the Anvil
KIND.ringanvil = c => {
  const { sp, e } = c, f = flatDir(facingOf(e)), p = v3(e.pos.x, groundY(e.pos.x, e.pos.z, e.pos.y), e.pos.z).addScaledVector(f, 1.1), g = new THREE.Group(), a = new THREE.Mesh(anvilGeo(), ironMat()), h = hammerMesh(1.5, true), P0 = new THREE.Group();
  a.scale.setScalar(.75);
  h.position.y = .7;
  P0.add(h);
  P0.position.set(-1.05, .55, 0);
  g.add(a, P0);
  g.position.copy(p);
  g.rotation.y = e.yaw;
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  addLive(g, .75, k => { const s = k * .75, q = s < .16 ? -(s / .16) * (s / .16) * 1.5 : -1.5 + Math.min(.5, (s - .16) * 2.2); P0.rotation.z = q + .4; g.scale.setScalar(clamp(s * 14, .001, 1) * clamp((.75 - s) * 6, .001, 1)); });
  if (DRY.on) return;
  after(.16, () => {
    const q = v3(p.x, p.y + .8, p.z);
    sfx('anvil', p, 2);
    for (let i = 0; i < 3; i++) after(i * .08, () => { shock(p, sp.r * (1 - i * .22), i % 2 ? EL.smith.c2 : EL.smith.c, .5); soundRing(v3(p.x, p.y + .7, p.z), UPV, 2 + i, EL.smith.c2, .5); });
    spray(q, 70, 15, 4);
    flash(q, EL.smith.c, 45, .35, 12);
    wave(q, 1.1, .5);
    shakeAt(p, .6);
    inRadius(c, e.pos, sp.r, u => ctxHurt(c, u, sp.dmg, { kb: away(u, e.pos, sp.kb, 4.5) }));
    if (c.own) for (const u of [...matesOf(e), e]) if (u.pos.distanceTo(e.pos) < sp.r + 1) sendHelp(c, u);
  });
};
HELP.ringanvil = smallPlate;
REACH.push('ringanvil');
// ---- Forge Gate: enemy shots stop at it, your team's come out hotter
KIND.forgegate = (c, o, dir, t) => {
  const { sp, e } = c, f = flatDir(dir), sx = f.z, sz = -f.x, D = clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), 3, 10), p = e.pos.clone().addScaledVector(f, D), w = sp.w * (1 + .1 * (c.rk - 1)), dur = sp.dur, g = new THREE.Group();
  p.y = groundY(p.x, p.z, e.pos.y + 1);
  const nb = 9, bars = new THREE.InstancedMesh(lkGeo('smGb', () => new THREE.CylinderGeometry(.055, .055, 1, 8).translate(0, .5, 0)), hotMat(), nb + 2), posts = new THREE.InstancedMesh(lkGeo('smGp', () => welded([new RoundedBoxGeometry(.34, 1, .34, 2, .05).translate(0, .5, 0), new RoundedBoxGeometry(.46, .05, .46, 1, .02).translate(0, .98, 0)])), ironMat(), 2);
  bars.frustumCulled = posts.frustumCulled = false;
  bars.castShadow = posts.castShadow = true;
  for (let i = 0; i < nb; i++) bars.setMatrixAt(i, _m.makeScale(1, sp.h * .9, 1).setPosition(((i + .5) / nb - .5) * w, 0, 0));
  for (let i = 0; i < 2; i++) bars.setMatrixAt(nb + i, _m.makeRotationZ(-Math.PI / 2).scale(_s.set(1, w, 1)).setPosition(-w / 2, sp.h * (i ? .86 : .3), 0));
  for (let i = 0; i < 2; i++) posts.setMatrixAt(i, _m.makeScale(1, sp.h * 1.08, 1).setPosition((i - .5) * w, 0, 0));
  g.add(bars, posts);
  for (const s of [-1, 1]) { const h = hammerMesh(.95); h.position.set(s * w / 2, sp.h * 1.08 + .45, 0); g.add(h); }
  g.position.copy(p);
  g.rotation.y = Math.atan2(f.x, f.z);
  sfx('gatefall', p, 1.4);
  if (!DRY.on) curtains.push({ team: e.team, p, f, sx, sz, w, h: sp.h, u: T + dur, mark(q) { spray(q, 18, 9); sfx('clamp', q, .8, rnd(.8, 1.1)); } });
  addLive(g, dur, k => {
    const s = k * dur, up = easeOut(s / .3), out = ss(s, dur - .35, dur);
    g.position.y = p.y - (1 - up) * (sp.h + 1.6) - out * (sp.h + 1.8);
    if (Math.random() < .5) { const x = rnd(-.5, .5) * w; P(p.x + sx * x, p.y + rnd(.2, sp.h), p.z + sz * x, rnd(-.2, .2), rnd(.4, 1.6), rnd(-.2, .2), rnd(.4, 1), .05, .01, 14, Math.random() < .5 ? YELLOW : HOT, 1, { hdr: 3.5 }); }
    holdLight(g, v3(p.x, p.y + 1.6, p.z), EL.smith.c, 34 * up * (1 - out), 10);
  }, () => { bars.dispose(); posts.dispose(); });
  if (DRY.on) return;
  zones.push({ custom: true, u: T + dur - .3, step(dt) {
    for (const s of shots) {
      if (s.team !== e.team || s.forged || s.sp.fuse) continue;
      const x = s.p.x - p.x, z = s.p.z - p.z, d = x * f.x + z * f.z, n = d + (s.v.x * f.x + s.v.z * f.z) * dt;
      if (d * n > 0 || Math.abs(x * sx + z * sz) > w / 2 || s.p.y < p.y - .3 || s.p.y > p.y + sp.h) continue;
      s.forged = true;
      s.c = Object.assign({}, s.c, { pw: s.c.pw * sp.up });
      spray(s.p, 16, 7);
      sfx('sizzlehot', s.p, .6, 1.3);
      if (s.c.e !== e) aided(s.c.e, e.id);
    }
    for (const s of shots) if (s.forged && Math.random() < dt * 50) P(s.p.x, s.p.y, s.p.z, rnd(-.6, .6), rnd(-.2, .9), rnd(-.6, .6), .4, .07, .01, 1, YELLOW, 1, { hdr: 4, str: .1, grav: 4 });
    return T < this.u;
  } });
};
// ---- Bellows
CAST_FX.bellows = c => {
  const { sp, e } = c, p = v3(e.pos.x, e.pos.y + .9, e.pos.z), f = flatDir(facingOf(e));
  sfx('bellows', e.pos, 1.5);
  burst(p, 30, { spd: [3, 11], dir: f.clone().negate(), spread: .7, life: [.3, .8], s0: .4, s1: 1.7, tile: 2, c: [.55, .5, .48], a: .35, add: .1, drag: 2.5 });
  spray(p, 26, 9);
  shock(e.pos, sp.r, EL.smith.c2, .45);
  if (c.own) for (const u of matesOf(e)) if (u.pos.distanceTo(e.pos) < sp.r && !carrying(u)) sendHelp(c, u);
};
HELP.bellows = (c, u) => {
  u.st.haste = { u: T + c.sp.dur, v: 1 + (c.sp.val - 1) * (.85 + .15 * c.rk), el: 'smith' };
  delete u.st.slow;
  shock(u.pos, 1.6, EL.smith.c2, .35);
  burst(v3(u.pos.x, u.pos.y + .3, u.pos.z), 10, { spd: [1, 4], flat: .3, life: [.3, .7], s0: .3, s1: 1, tile: 2, c: [.6, .55, .5], a: .3, add: .1, drag: 3 });
};

// ============================================================ MASTERWORK
// a giant copy of whatever somebody carries. Fighters with nothing in their hands get a hammer
function giantCopy(u) {
  const st = u.model.staff, g = new THREE.Group();
  let n = 0;
  if (st) st.traverse(o => { if (o.isMesh && o.visible) n++; });
  if (n && !HELD[u.school]) {
    const q = st.clone(true);
    q.position.set(0, 0, 0);
    q.rotation.set(0, 0, 0);
    q.scale.setScalar(1);
    q.visible = true;
    const m = [new THREE.MeshStandardMaterial({ color: '#c8602a', emissive: '#ff4a10', emissiveIntensity: .75, metalness: .55, roughness: .3 })];
    m.forEach(x => { x.own = true; });
    const L = [];
    q.traverse(o => { if (o.isMesh) L.push(o); });
    for (const o of L) { o.material = m[0]; o.castShadow = false; o.userData = {}; }
    g.add(q);
    g.userData.mats = m;
  } else { const h = hammerMesh(1.7, true); h.position.y = .2; g.add(h); }
  return g;
}
KIND.masterwork = c => {
  const { sp, e } = c;
  sfx('anvil', e.pos, 2, .7);
  after(.2, () => sfx('anvil', e.pos, 1.8, .9));
  after(.4, () => sfx('anvil', e.pos, 2, 1.2));
  shock(e.pos, 10, EL.smith.c, .8);
  spray(v3(e.pos.x, e.pos.y + 1.4, e.pos.z), 80, 16, 6);
  if (c.own) for (const u of [...matesOf(e), e]) if (u.pos.distanceTo(e.pos) < sp.r) sendHelp(c, u);
};
HELP.masterwork = (c, u) => {
  const { sp, e } = c, dur = sp.dur, g = giantCopy(u), t0 = T;
  u.st.master = { u: T + dur, v: 1 + (sp.up - 1) * (.85 + .15 * c.rk), by: e.id };
  const q = u.st.master;
  runeCircle(u.pos, EL.smith.c, 2, 1.4);
  spray(midOf(u), 30, 9, 4);
  flash(midOf(u), EL.smith.c, 90, .5, 12);
  addLive(g, dur, (k, dt) => {
    const s = k * dur, p = u.model.root.position, hit = clamp(1 - (T - (u.lastCast || -9)) * 3.2, 0, 1), swing = Math.sin(hit * Math.PI), y = u.yaw;
    g.visible = u.st.master === q && alive(u) && !has(u, 'hidden') && !seeFp(u);
    if (!g.visible) return;
    // over the right shoulder, and it comes down whenever they cast
    g.position.set(p.x - Math.cos(y) * (1.15 - swing * .5) - Math.sin(y) * (.5 - swing * 1.1), p.y + 2.5 + Math.sin(T * 2.1) * .12 - swing * .3, p.z + Math.sin(y) * (1.15 - swing * .5) - Math.cos(y) * (.5 - swing * 1.1));
    g.rotation.set(.12 + swing * 1.25, y, .22, 'YXZ');
    g.scale.setScalar(2.1 * easeOut(s * 2.5) * clamp((dur - s) * 4, .001, 1));
    if (Math.random() < dt * 34) { _a.set(rnd(-.15, .15), rnd(-.9, 1.1), rnd(-.15, .15)).applyEuler(g.rotation).multiplyScalar(2.1).add(g.position); P(_a.x, _a.y, _a.z, rnd(-.3, .3), rnd(.3, 1.4), rnd(-.3, .3), rnd(.4, .9), .06, .01, 14, Math.random() < .5 ? YELLOW : HOT, 1, { hdr: 3.6 }); }
  }, () => { for (const m of g.userData.mats || []) m.dispose(); });
};

// ============================================================ THE REST
Object.assign(BOT_USE, {
  dropanvil: (e, t, s, dist) => dist < 26,
  ringanvil: (e, t, s, dist) => dist < s.r * .85,
  forgegate: (e, t, s, dist, low) => dist > 6 && (low || (e.lastHit && T - e.lastHit.t < .6))
});
RINGS.smith = { flow: [.022, '#ff5a22', '#ffd97a', .006, 0], look: 'menuhammer', n: 7, s: 1 };
addLayers({
  smith_c: [['n', .12, 'bandpass', 700, 2600, 1.6, .8], ['o', .16, 'triangle', 420, 620, 0, .2], ['n', .06, 'highpass', 3600, 5200, 1, .3, .04]],
  smith_i: [['o', .4, 'triangle', 1240, 1225, 0, .2], ['o', .3, 'sine', 2080, 2060, 0, .1], ['n', .05, 'highpass', 3000, 2200, 1, .9], ['o', .16, 'sine', 180, 60, 0, .7]],
  anvil: [['o', 1.1, 'triangle', 880, 876, 0, .4], ['o', 1, 'sine', 1410, 1402, 0, .3], ['o', .8, 'sine', 2350, 2340, 0, .16], ['o', .5, 'sine', 3520, 3500, 0, .07], ['n', .05, 'highpass', 2600, 2000, .8, 1.3], ['o', .2, 'sine', 160, 48, 0, 1.1]],
  clamp: [['n', .04, 'bandpass', 2600, 1600, 2, 1.2], ['o', .2, 'triangle', 980, 940, 0, .22, .02], ['n', .05, 'lowpass', 1200, 300, 1, .9, .05]],
  sizzlehot: [['n', .6, 'highpass', 3400, 5600, 1, .6], ['n', .5, 'bandpass', 1800, 2600, 1.6, .3]],
  quench: [['n', 1, 'highpass', 2600, 6200, .9, 1], ['n', .7, 'lowpass', 1800, 300, 1, .7], ['o', .3, 'sine', 320, 90, 0, .4]],
  weldarc: [...Array.from({ length: 9 }, (_, i) => ['n', .035, 'bandpass', 3200, 2200, 1.4, .9, i * .045]), ['o', .42, 'sawtooth', 118, 121, 0, .14]],
  bootjet: [['n', .5, 'bandpass', 500, 2400, 1.1, 1.1], ['o', .4, 'sawtooth', 90, 260, 0, .12]],
  gatefall: [['n', .3, 'bandpass', 900, 300, 1.2, .8], ['o', .7, 'triangle', 330, 320, 0, .35, .22], ['o', .3, 'sine', 120, 42, 0, 1.4, .22], ['n', .1, 'lowpass', 2200, 260, .8, 1.3, .22]],
  whistle: [['o', .65, 'sine', 1500, 520, 0, .26]],
  bellows: [['n', .55, 'lowpass', 1500, 380, 1.2, 1.3], ['n', .3, 'bandpass', 700, 1800, 1, .6]]
}, { anvil: -11.5, clamp: -15.5, sizzlehot: -19, quench: -14, weldarc: -15, bootjet: -15, gatefall: -12, whistle: -18, bellows: -14 });
