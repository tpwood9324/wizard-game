// ============================================================ THE RUNESMITH: puts other people back together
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
// heals u. What they do not need becomes armour, up to cap. The spare part is worked out before the heal arrives
function fixUp(c, u, heal, cap, dur) {
  const spare = heal - Math.max(0, u.maxHp - u.hp);
  if (spare > 1) armourUp(c, u, spare, cap, dur);
  if (c.own) giveHeal(c.e, u, heal);
}
HELP.sparkhammer = HELP.hotfilings = HELP.strikingrune = (c, u) => { fixUp(c, u, c.sp.mend * c.pw, PLATE_CAP, PLATE_DUR); mendFx(c.sp, u); };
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
// a small iron chest on the hip, with a strap over the shoulder
const kitSet = () => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(lkGeo('smKt', () => welded([new RoundedBoxGeometry(.17, .3, .36, 2, .035).translate(-.47, .8, .02), new RoundedBoxGeometry(.2, .06, .39, 1, .02).translate(-.47, .92, .02), new RoundedBoxGeometry(.05, .09, .08, 1, .015).translate(-.57, .9, .02), new THREE.TorusGeometry(.5, .028, 6, 40).scale(.82, 1, 1).rotateY(Math.PI / 2).rotateZ(-.62).translate(-.02, 1.13, 0)])), ironMat()), new THREE.Mesh(lkGeo('smKr', () => welded([new RoundedBoxGeometry(.02, .17, .05, 1, .005).translate(-.565, .76, .02), new RoundedBoxGeometry(.02, .05, .17, 1, .005).translate(-.565, .76, .02)])), runeGlow()));
  return g;
};
// two iron bands, and the hot rivets that hold them on
const rivetSet = () => {
  const g = new THREE.Group(), at = (y, r, n, f) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return f(Math.cos(a) * r, y, Math.sin(a) * r); });
  g.add(new THREE.Mesh(lkGeo('smRb', () => welded([lathe([[.4, 1.16], [.425, 1.17], [.425, 1.25], [.4, 1.26], [.39, 1.21], [.4, 1.16]], 30), lathe([[.4, .84], [.425, .85], [.425, .93], [.4, .94], [.39, .89], [.4, .84]], 30)])), ironMat()), new THREE.Mesh(lkGeo('smRd', () => welded([...at(1.21, .43, 10, (x, y, z) => new THREE.SphereGeometry(.034, 9, 7).translate(x, y, z)), ...at(.89, .43, 10, (x, y, z) => new THREE.SphereGeometry(.034, 9, 7).translate(x, y, z))])), hotMat()));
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

// ---- Patch Kit: worn until its owner is in trouble. The host opens it, so that it opens once and for everybody
HELP.patchkit = (c, u) => {
  const { sp, e } = c, q = u.st.patch = { u: T + sp.dur, v: c.pw, by: e.id };
  sfx('anvil', u.pos, .9, 1.4);
  fitted(c, u, kitSet, sp.dur, () => u.st.patch === q && has(u, 'patch'), () => { });
  if (isHost()) after(FLY, () => openKit(u));   // thrown to somebody who already needs it
};
SHAPE.kit = [0];
FROM_HOST.add('kit');
// host only
function openKit(u) {
  if (!body(u) || u.minion || !alive(u) || !has(u, 'patch') || u.hp >= u.maxHp * SPELLS.patchkit.below) return;
  const q = u.st.patch;
  bcast('kit', [u.id]);
  EV.hl([q.by, u.id, SPELLS.patchkit.heal * q.v]);
}
EV.kit = d => {
  const u = ents.get(d[0]);
  if (!u) return;
  const p = midOf(u);
  delete u.st.patch;
  spray(p, 34, 9, 3);
  bits(p, 'rivet', 10, 5);
  shock(u.pos, 2.2, EL.smith.c2, .45);
  sign(p, 'hammer', '#ffd97a', .8, .45, { roll: 0, grow: .3 });
  sfx('clamp', p, 1.4, .8);
  sfx('weldarc', p, .9, 1.2);
  if (u === me) ui.banner('', 'Your patch kit opened', 1.2);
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

// ---- Rivets: one goes in every half second
HELP.rivets = (c, u) => {
  const { sp, e } = c, n = Math.round(sp.dur * 2), q = u.st.rivets = { u: T + sp.dur, v: 1, by: e.id };
  let left = n, next = T + FLY;
  if (e !== u) rayMesh(e.model.tip(v3()), midOf(u), .08, 'smith', .3);
  sfx('sizzlehot', u.pos, .8);
  fitted(c, u, rivetSet, sp.dur, () => u.st.rivets === q && has(u, 'rivets'), () => { });
  zones.push({ custom: true, step() {
    if (!left || u.st.rivets !== q || !alive(u)) return false;
    if (T < next) return true;
    next += .5 * (sp.dur - FLY) / sp.dur;
    left--;
    const a = rnd(6.283), p = v3(u.pos.x + Math.cos(a) * .42, u.pos.y + (left % 2 ? 1.21 : .89), u.pos.z + Math.sin(a) * .42);
    if (!seeFp(u) && !has(u, 'hidden')) spray(p, 9, 5);
    sfx('clamp', p, .55, rnd(1.1, 1.35));
    if (c.own) giveHeal(e, u, sp.heal * c.pw / n);
    return true;
  } });
};
// ---- Quench
HELP.quench = (c, u) => {
  const { sp, e } = c, p = midOf(u);
  for (const n of ['burn', 'poison', 'bleed', 'slow', 'root', 'heavy', 'blind', 'laugh', ...NEW_AILS]) delete u.st[n];
  sfx('quench', u.pos, 1.4);
  burst(p, 34, { spd: [.6, 3.4], up: 2.6, rad: .4, life: [.6, 1.4], s0: .45, s1: 1.6, tile: 2, c: [.85, .92, 1], a: .32, add: .2, drag: 2 });
  burst(v3(p.x, p.y + 1.6, p.z), 26, { spd: [.6, 2.4], life: [.5, 1], s0: .1, s1: .04, tile: 14, c: [.55, .85, 1], hdr: 1.6, grav: 12, add: .3 });
  sign(p, 'ripple', '#a8dcff', .9, .5, { grow: .9 });
  if (c.own) giveHeal(e, u, sp.heal * c.pw);
};
// ---- Weld: people, and the machines and creatures round them
HELP.weld = (c, u) => {
  const { sp, e } = c, p = midOf(u);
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
  const { sp, e } = c;
  wearPlate(c, u, sp.amt * c.pw, sp.dur);
  after(FLY, () => { if (!alive(u)) return; spray(midOf(u), 40, 10); healFx(u); if (c.own) giveHeal(e, u, sp.heal * c.pw); });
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
    // it stays hot, and mends whoever stands by it
    const ring = new THREE.Mesh(lkGeo('smNr', () => new THREE.RingGeometry(.97, 1, 64).rotateX(-Math.PI / 2)), lkMat('smNr', () => new THREE.MeshBasicMaterial({ color: new THREE.Color(EL.smith.c2).multiplyScalar(1.4), transparent: true, opacity: .6, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })));
    ring.renderOrder = 10;
    addLive(ring, sp.stay - .3, k => { ring.position.set(t.x, t.y + .08, t.z); ring.scale.setScalar(sp.near * easeOut(k * 14) * clamp((1 - k) * 12, .001, 1)); });
    let next = T + .5;
    zones.push({ custom: true, u: T + sp.stay - .3, step(dt) {
      if (Math.random() < dt * 14) { const a = rnd(6.283), q = rnd(1.2, sp.near); P(t.x + Math.cos(a) * q, t.y + .1, t.z + Math.sin(a) * q, 0, rnd(.6, 1.5), 0, rnd(.6, 1.1), .07, .015, 14, YELLOW, 1, { hdr: 3, fin: .2 }); }
      if (T > next) {
        next += .5;
        if (c.own) for (const u of [...matesOf(e), e]) if (alive(u) && Math.hypot(u.pos.x - t.x, u.pos.z - t.z) < sp.near && Math.abs(u.pos.y - t.y) < 3) giveHeal(e, u, sp.mend * .5 * c.pw);
      }
      return T < this.u;
    } });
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
HELP.ringanvil = (c, u) => { mendFx(c.sp, u); spray(midOf(u), 14, 6); if (c.own) giveHeal(c.e, u, c.sp.heal * c.pw); };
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
  u.st.haste = { u: T + c.sp.dur, v: 1 + (c.sp.val - 1) * (.85 + .15 * c.rk), el: 'smith', by: c.e.id };
  delete u.st.slow;
  shock(u.pos, 1.6, EL.smith.c2, .35);
  burst(v3(u.pos.x, u.pos.y + .3, u.pos.z), 10, { spd: [1, 4], flat: .3, life: [.3, .7], s0: .3, s1: 1, tile: 2, c: [.6, .55, .5], a: .3, add: .1, drag: 3 });
};

// ============================================================ GOOD AS NEW: one enormous hammer for each of them
KIND.goodasnew = c => {
  const { sp, e } = c;
  sfx('anvil', e.pos, 1.6, .7);
  shock(e.pos, 10, EL.smith.c, .8);
  spray(v3(e.pos.x, e.pos.y + 1.4, e.pos.z), 80, 16, 6);
  if (c.own) for (const u of [...matesOf(e), e]) if (u.pos.distanceTo(e.pos) < sp.r) sendHelp(c, u);
};
HELP.goodasnew = (c, u) => {
  const { sp } = c, g = new THREE.Group(), h = hammerMesh(3.1, true), down = .5, turn = u.yaw + Math.PI / 2;
  // it swings about the end of its handle, up high on one side, and stops just over their head
  h.position.y = 1.5;
  g.add(h);
  runeCircle(u.pos, EL.smith.c, 2, 1.2);
  sfx('whistle', u.pos, .8, 1.3);
  addLive(g, down + .35, k => {
    const s = k * (down + .35), q = clamp(s / down, 0, 1), p = u.model.root.position, lift = seeFp(u) ? 1.1 : 0;   // higher up in first person, out of the way of my own eyes
    g.visible = alive(u) && !has(u, 'hidden');
    g.position.set(p.x - Math.sin(turn) * 2.75, p.y + 2.3 + lift, p.z - Math.cos(turn) * 2.75);
    g.rotation.set(lerp(-.55, 1.5, q * q * q) - Math.max(0, s - down) * 1.1, turn, 0, 'YXZ');
    g.scale.setScalar(easeOut(s * 6) * clamp((down + .35 - s) * 7, .001, 1));
  });
  after(down, () => {
    if (!alive(u)) return;
    const p = midOf(u);
    fixUp(c, u, sp.heal * c.pw, sp.cap, sp.dur);
    healFx(u);
    sfx('anvil', p, 1.5, rnd(.95, 1.1));
    spray(v3(p.x, p.y + .8, p.z), 46, 12, 4);
    shock(u.pos, 2.8, EL.smith.c2, .5);
    flash(p, EL.smith.c, 90, .4, 12);
    if (u === me && c.e !== me) ui.banner('', c.e.name + ' hammered you back into shape', 1.4);
  });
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
