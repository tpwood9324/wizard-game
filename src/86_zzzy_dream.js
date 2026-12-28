// ============================================================ THE DREAMCALLER: a wizard whose two creatures do the fighting
// Each attack is one message. Every machine opens the tear and moves the limb for itself, and the caster's machine alone says who was hit
const HERS = colLin('#c9a6ff'), HERS2 = colLin('#f4ecff'), HIS = colLin('#ff2a22'), HIS2 = [.02, .004, .02];
const UP1 = v3(0, 1, 0);
const isDrowsy = u => !!has(u, 'drowsy');

// ---- sparks: soft and slow for her, black and red for him
const dreamDust = (p, n, spd = 3, o = {}) => burst(p, n, Object.assign({ spd: [spd * .3, spd], life: [.5, 1.2], s0: .11, s1: .02, tile: 14, c: HERS, c2: HERS2, hdr: 2.2, drag: 2, up: .6 }, o));
const gloom = (p, n, spd = 4, o = {}) => { burst(p, n, Object.assign({ spd: [spd * .3, spd], life: [.4, .9], s0: .3, s1: .9, tile: 2, c: HIS2, a: .75, add: 0, drag: 2.4 }, o)); burst(p, Math.ceil(n * .6), { spd: [spd * .6, spd * 1.8], life: [.15, .4], s0: .06, s1: .01, tile: 1, c: HIS, hdr: 3.4, str: .13, drag: 2 }); };
const twinDust = (dream, p, n, spd, o) => (dream ? dreamDust : gloom)(p, n, spd, o);
TRAIL.dream = (x, y, z, v, big) => { if (Math.random() < .5) P(x, y, z, rnd(-.4, .4), rnd(-.2, .5), rnd(-.4, .4), rnd(.3, .7), .08 * big, .01, 14, Math.random() < .5 ? HERS : HERS2, .9, { hdr: 2 }); };
IMPACT.dream = (p, s) => { dreamDust(p, 14 * s, 5); shock(p, 1.1 * s, EL.dream.c, .3, false); };
HIT_LOOK.lullclaw = (p, s) => { dreamDust(p, 14 * s, 4.5); sign(p, 'moon', '#d9c2ff', .5 * s, .4, { spin: 2, grow: .4 }); };
HIT_LOOK.dreadclaw = (p, s) => { gloom(p, 8 * s, 5); sign(p, 'claws', '#ff5a48', .75 * s, .28, { roll: rnd(-.8, .8), grow: .2 }); };
HIT_LOOK.dreadbite = HIT_LOOK.baddream = HIT_LOOK.nightwatch = (p, s) => { gloom(p, 16 * s, 8); sign(p, 'fangs', '#ff6a55', 1.1 * s, .35, { roll: 0, grow: -.4, hdr: 3 }); };
HIT_LOOK.dreadarm = HIT_LOOK.dreadwall = HIT_LOOK.tailspike = (p, s) => { gloom(p, 14 * s, 8); sign(p, 'star', '#ff4a3a', .8 * s, .25, { roll: rnd(3), hdr: 3 }); };
DECALS.dream = g => { g.strokeStyle = 'rgba(150,100,230,.7)'; g.lineWidth = 5; for (let i = 0; i < 5; i++) { g.beginPath(); for (let a = 0; a < 6.4; a += .2) { const r = 24 + i * 19 + 7 * Math.sin(a * 3 + i * 1.7); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); } };

// ============================================================ PUTTING A LIMB THROUGH A TEAR
// tears: [{ p, n, w, h, dream, roll }]. limbs: the names of the parts. step(s, dt, L, tears): moves them. Tears open in .16 s and close in the last .22 s
function reachIn(team, D, tears, limbs, step, end) {
  const g = new THREE.Group(), L = limbs.map(n => takeLimb(n, team)), X = tears.map(t => Object.assign(takeTear(t.dream, team), { info: t }));
  for (const l of L) { l.o.visible = false; g.add(l.o); }
  for (const x of X) { g.add(x); if (!DRY.on) { twinDust(x.info.dream, x.info.p, 14, 3, { rad: .4 }); sfx(x.info.dream ? 'tearsoft' : 'tearrip', x.info.p, .8, rnd(.9, 1.1)); } }
  const t0 = T;
  return addLive(g, D, (k, dt) => {
    const s = k * D;
    for (const l of L) l.o.visible = true;
    step(s, dt, L, X);
    for (const x of X) { const i = x.info; setTear(x, i.p, i.n, i.w, i.h, Math.min(1, s / .16, (D - s) / .22) * (1 + .04 * Math.sin((T - t0) * 23)), i.roll || 0); }
  }, () => { L.forEach(giveLimb); X.forEach(giveTear); });
}
const ramp = (s, a, b) => clamp((s - a) / (b - a), 0, 1);
const hit01 = x => x * x * x;                       // slow, then all at once
const bez = [v3(), v3(), v3(), v3()];
// a limb from a to d that bows by out in the middle
function limbTo(l, a, d, n, out, S, aim, aimUp, up) {
  const L = a.distanceTo(d);
  bez[1].copy(a).addScaledVector(n, L * .38).addScaledVector(out, .6);
  bez[2].lerpVectors(a, d, .72).add(out);
  return l.along(a, bez[1], bez[2], d, up || UP1, S, aim, aimUp);
}
// Where a tear should open for something that has to reach t: on a wall nearby if there is one, otherwise in the air. In the Dreamscape, the nearest painting
function tearNear(t, far, R, high = 2.4) {
  const frame = paintingFor(t, far + 3);
  if (frame) return frame;
  const a = v3(t.x, t.y + 1.5, t.z), a0 = R() * 6.283;
  for (let i = 0; i < 8; i++) {
    const w = a0 + i * .785, b = a.clone().add(v3(Math.sin(w) * far, high * .5, Math.cos(w) * far)), f = ray(a, b, .05);
    if (f < 1 && f * far > 2.4 && Math.abs(RH.n.y) < .3) return { p: a.clone().lerp(b, f).addScaledVector(RH.n, .08), n: RH.n.clone() };
  }
  const p = v3(t.x + Math.sin(a0) * far * .72, t.y + 1.2 + high, t.z + Math.cos(a0) * far * .72);
  return { p, n: v3(t.x - p.x, (t.y + 1 - p.y) * .6, t.z - p.z).normalize() };
}
// the ring that says where something is about to land, painted for whoever is looking
const landHere = (c, t, r, D) => { if (!DRY.on) guardRing(t, r, sideCol(c.e.team), D); };
const strikeAll = (c, t, r, f, hy) => { if (c.own && !DRY.on) inRadius(c, t, r, f, hy); };
const landed = c => MS.ph === 'fight' && !REPLAY.on || DRY.on;

// ============================================================ DROWSY
// counted on every machine, from the damage messages. The host adds the extra damage before that: see EV.hit
const wakesUp = (u, sp) => sp.dread && isDrowsy(u) ? 1 + DROWSY_HURT : 1;
function lullMark(u, by, sp) {
  if (sp.dread && isDrowsy(u)) {
    delete u.st.drowsy;
    const p = midOf(u);
    sign(p, 'star', '#ff6a5a', 1.1, .3, { roll: rnd(3), grow: .5, hdr: 3 });
    if (by === me) haWord(u, 'NIGHTMARE!', '#ff6a5a', '#1c0410');
    sfx('startle', p, 1);
  }
  if (sp.lull && alive(u)) u.st.drowsy = { u: T + DROWSY_FOR, v: 1, by: by ? by.id : 0, si: sp.i };
}
function stepDrowsy(dt) {
  for (const u of allUnits()) {
    if (!u.st || !isDrowsy(u) || !alive(u) || (body(u) && has(u, 'hidden')) || Math.random() > dt * 9) continue;
    const a = T * 2.4 + u.id, y = u.pos.y + (u.minion ? u.h : 1.9 - duckBy(u));
    P(u.pos.x + Math.cos(a) * .34, y + .12, u.pos.z + Math.sin(a) * .34, .15, .5, 0, 1.1, .07, .16, 9, Math.random() < .5 ? HERS : HERS2, .95, { hdr: 2.2, spin: 1.5 });
    if (Math.random() < .3) P(u.pos.x + rnd(-.3, .3), y - rnd(0, 1.4), u.pos.z + rnd(-.3, .3), 0, .25, 0, 1.2, .3, .55, 2, [.42, .3, .7], .22, { add: .3, fin: .3 });
  }
}

// ============================================================ TWIN CLAWS, AND THE LONG ARM
// A hand with a length of arm behind it, fixed in one pose, and the tear it is coming through
const armStump = (part, curl, claw, from) => lkGeo('dcArm' + part + curl, () => {
  const l = new Limb(part), Z = v3(0, 0, 1), P0 = TWIN.parts[part], src = P0.g, n = src.attributes.position.count, at = [], map = new Map(), idx = [];
  l.along(v3(0, 0, -7), v3(0, 0, -4.6), v3(0, 0, -2.4), v3(0, 0, 0), UP1, 1).fingers(curl, claw);
  l.skel.update();
  const ps = src.attributes.position, S = src.index.array;
  for (let i = 0; i < S.length; i += 3) { if (ps.getZ(S[i]) < from || ps.getZ(S[i + 1]) < from || ps.getZ(S[i + 2]) < from) continue; for (let k = 0; k < 3; k++) { const q = S[i + k]; if (!map.has(q)) { map.set(q, at.length); at.push(q); } idx.push(map.get(q)); } }
  const pos = [], nor = [], col = [], glow = [], a = v3(), b = v3(), m = new THREE.Matrix4(), one = new THREE.Matrix4(), si = src.attributes.skinIndex.array, sw = src.attributes.skinWeight.array;
  for (const i of at) {
    m.elements.fill(0);
    for (let k = 0; k < 4; k++) { const w = sw[i * 4 + k] / 255; if (w) { one.fromArray(l.skel.boneMatrices, si[i * 4 + k] * 16); for (let e = 0; e < 16; e++) m.elements[e] += one.elements[e] * w; } }
    a.fromBufferAttribute(ps, i).applyMatrix4(m);
    b.fromBufferAttribute(src.attributes.normal, i).transformDirection(m);
    pos.push(a.x, a.y, a.z); nor.push(b.x, b.y, b.z); col.push(src.attributes.color.getX(i), src.attributes.color.getY(i), src.attributes.color.getZ(i)); glow.push(src.attributes.glow.getX(i));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('glow', new THREE.Float32BufferAttribute(glow, 1)); g.setIndex(idx);
  l.skel.dispose(); l.mat.dispose();
  return g;
});
const stumpSkin = dream => lkMat('dcStump' + dream, () => { const m = twinSkin(dream); m.userData.u.uGlow.value = 1.25; return m; });
const holeSkin = dream => lkMat('dcHole' + dream, () => { const m = tearSkin(); m.uniforms.k.value = .95; m.uniforms.dream.value = dream; m.uniforms.seed.value = 4 + dream * 9; return m; });
function flyingArm(part, S, curl, claw, spin, from) {
  const dream = part === 'lullArm' ? 1 : 0, a = new THREE.Mesh(armStump(part, curl, claw, from), stumpSkin(dream)), h = new THREE.Mesh(tearShape(), holeSkin(dream)), g = inGroup([0, 0, spin], a);
  a.castShadow = true;
  g.userData.q.scale.setScalar(S);
  g.userData.q.rotation.z = -spin * .16;
  h.position.z = (from - 6.9) * S;
  h.scale.set(.6 * S, .8 * S, 1);
  h.renderOrder = 9;
  g.add(h);
  return g;
}
LOOK.lullclaw = () => flyingArm('lullArm', .5, .18, .5, 4.5, 4.4);
LOOK.dreadclaw = () => flyingArm('dreadArm', .5, .1, .9, -6.5, 4.4);
LOOK.dreadhand = () => flyingArm('dreadArm', .95, -.1, .7, 0, 2.6);
// a small tear that opens and shuts, for things that are through it at once
function blinkTear(team, dream, p, n, w, h, D = .4) {
  const o = takeTear(dream, team);
  addLive(o, D, k => setTear(o, p, n, w, h, Math.sin(Math.min(1, k * 1.15) * Math.PI) ** .6), () => giveTear(o));
}
KIND.twinclaws = (c, o, dir, t) => {
  const { e } = c, i = e.twinN = e.twinN ? 0 : 1, sp = i ? SPELLS.lullclaw : SPELLS.dreadclaw, s = i ? 1 : -1, r = v3(-dir.z, 0, dir.x).normalize(), a = v3(e.pos.x, e.pos.y + 1.5 - duckBy(e) * .8, e.pos.z);
  const far = seeFp(e) ? .75 : 1.05, p = a.clone().addScaledVector(r, s * far).addScaledVector(dir, .5).addScaledVector(UP1, .15), f = ray(a, p, .12);
  if (f < 1) p.lerpVectors(a, p, Math.max(0, f - .12));
  const d = t.distanceTo(p) > 2 ? t.clone().sub(p).normalize() : dir.clone();
  if (!DRY.on) blinkTear(e.team, i, p, d, .8, 1.1, .34);
  sfx(i ? 'dream_c' : 'clawrip', p, .8, rnd(.92, 1.08));
  addShot(Object.assign({}, c, { sp }), p, d.multiplyScalar(sp.speed), i);
};
// ---- whoever the Long Arm catches is thrown at the closest wall
function wallBeside(u, far) {
  const a = v3(u.pos.x, u.pos.y + 1.1, u.pos.z);
  let b = null, bd = far;
  for (let i = 0; i < 16; i++) {
    const w = i * .3927, d = v3(Math.sin(w), 0, Math.cos(w)), f = ray(a, a.clone().addScaledVector(d, far), .1) * far;
    if (f < bd) { bd = f; b = d; }
  }
  return b ? { d: b, far: bd } : null;
}
SHOT_END.dreadarm = s => {
  const u = [...s.hit][0], c = s.c, e = c.e;
  if (!u) return;
  const W0 = body(u) && !tooBig(u) ? wallBeside(u, 11) : null, d = W0 ? W0.d : flatDir(s.v), back = u.pos.clone().addScaledVector(d, -3.4).add(v3(0, 1.9, 0)), side = v3(-d.z, 0, d.x);
  // the arm that throws them comes in from the other side
  reachIn(e.team, .62, [{ p: back, n: d, w: 1.1, h: 1.6, dream: 0 }], ['dreadArm'], (q, dt, [l]) => {
    const k = ramp(q, .02, .26), h = midOf(u).addScaledVector(d, -.5 - 1.3 * ramp(q, .34, .6));
    limbTo(l, back, h, d, _c.copy(side).multiplyScalar(.7 * (1 - k)).setY(.5).clone(), .72, d).fingers(q < .3 ? .75 : .15, .3);
  });
  if (!s.own) return;
  hurt(e, u, s.sp, 1, { kb: d.clone().multiplyScalar(s.sp.hurl).setY(3.5) });
  if (!W0) return;
  const until = T + .7;
  zones.push({ custom: true, step() {
    if (!alive(u) || MS.ph !== 'fight') return false;
    const a = v3(u.pos.x, u.pos.y + 1, u.pos.z);
    if (ray(a, a.clone().addScaledVector(d, 1.25), .1) < 1) { hurt(e, u, SPELLS.dreadwall, SPELLS.dreadwall.dmg * c.pw, { st: SPELLS.dreadwall.st }); return false; }
    return T < until;
  } });
};
HIT_SEEN.dreadwall = u => { const p = midOf(u); shock(p, 2.2, '#ff5a48', .35, false); debris(p, 9, 6, .16, '#8d8078'); shakeAt(p, .5); sfx('land', p, 1.6, .6); };

// ============================================================ LULL
KIND.lullaby = (c, o, dir) => {
  const { sp, e } = c, D = sp.wind + .28 * sp.n + .55, s = 1.15, info = { p: v3(), n: v3(), w: 1.35, h: 1.8, dream: 1 };
  const place = () => { const f = facingOf(e), r = v3(-f.z, 0, f.x).normalize(), at = e.model.root.position; info.p.set(at.x, at.y + 2.7, at.z).addScaledVector(r, s).addScaledVector(flatDir(f), -1.1); info.n.copy(f); return f; };
  const f0 = DRY.on ? dir.clone() : place();
  if (DRY.on) { info.p.copy(o); info.n.copy(dir); }
  reachIn(e.team, D, [info], ['lullHead'], (q, dt, [l]) => {
    const f = DRY.on ? f0 : place(), out = easeOut(ramp(q, .1, sp.wind)) * (1 - hit01(ramp(q, D - .4, D))), sing = q > sp.wind && q < D - .4;
    const h = info.p.clone().addScaledVector(f, .3 + 1.7 * out).add(v3(0, .15 + .06 * Math.sin(T * 3), 0));
    limbTo(l, info.p, h, f, v3(0, .5 * out, 0), .56, v3(f.x, f.y - .1, f.z)).jaw(sing ? .3 + .12 * Math.sin(q * 21) : .04);
  });
  const hitN = new Map();
  zones.push({ c, custom: true, i: 0, at: T + sp.wind, step() {
    if (e.dead) return false;
    if (T < this.at) return true;
    this.at += .28;
    const f = DRY.on ? f0 : facingOf(e), from = v3(e.pos.x, e.pos.y + 1.45, e.pos.z);
    sfx('lull', from, 1.1, 1 + this.i * .12);
    for (let k = 0; k < 3; k++) after(k * .07, () => soundRing(from.clone().addScaledVector(f, 1.4 + k * 1.6), f, .8 + k * 1.1, '#cfa8ff', .5));
    for (let k = 0; k < (Q ? 26 : 12); k++) { const d = f.clone().applyAxisAngle(UP1, rnd(-sp.ang, sp.ang)); d.y += rnd(-.12, .16); const v = rnd(8, 17); P(from.x + d.x, from.y + d.y, from.z + d.z, d.x * v, d.y * v, d.z * v, rnd(.5, .9), .1, .05, 14, k % 2 ? HERS : HERS2, .9, { hdr: 2.2, drag: 1.2 }); }
    if (c.own && landed(c)) for (const u of [...foes(e.team)]) {
      const q = midOf(u), v = q.clone().sub(from), L = v.length();
      if (L > sp.range + .5 || (L > 1.6 && v.normalize().dot(f) < Math.cos(sp.ang)) || !exposed(from, u, q)) continue;
      ctxHurt(c, u, sp.dmg, { st: sp.st });
    }
    return ++this.i < sp.n;
  } });
};
// the tail turns round him. a: from his right hand to his left
KIND.lowsweep = (c, o, dir) => {
  const { sp, e } = c, f = flatDir(dir), base = Math.atan2(f.x, f.z), p = e.pos.clone(), D = sp.wind + sp.sweep + .45, y = .42, met = new Set(), A = q => 1.75 - 3.5 * smooth01(q, sp.wind, sp.wind + sp.sweep);
  const info = { p: v3(p.x, p.y + .75, p.z), n: f.clone(), w: 1.1, h: 1.3, dream: 1 };
  if (!DRY.on) for (let i = -2; i < 3; i++) { const w = base + i * .7; sign(v3(p.x + Math.sin(w) * sp.r * .7, p.y + .12, p.z + Math.cos(w) * sp.r * .7), 'moon', sideCol(e.team), .55, sp.wind + .15, { flat: 1, spin: 0, grow: .1 }); }
  reachIn(e.team, D, [info], ['lullTail'], (q, dt, [l]) => {
    const w = base + A(q), lag = 1.1 * Math.sin(Math.PI * ramp(q, sp.wind, sp.wind + sp.sweep)), out = easeOut(ramp(q, .08, sp.wind)) * (1 - hit01(ramp(q, D - .38, D))), at = (r, b) => v3(p.x + Math.sin(b) * r * out, p.y + y + .3 * (1 - out), p.z + Math.cos(b) * r * out);
    info.n.set(Math.sin(w), 0, Math.cos(w));
    l.along(info.p, at(sp.r * .33, w), at(sp.r * .68, w + lag * .35), at(sp.r, w + lag), UP1, .94);
    if (q > sp.wind && q < sp.wind + sp.sweep) { const tip = at(sp.r * rnd(.5, 1), w); P(tip.x, tip.y - .2, tip.z, 0, rnd(.4, 1.4), 0, .7, .3, .8, 2, [.55, .48, .62], .35, { add: .1, fin: .1 }); P(tip.x, tip.y, tip.z, rnd(-1, 1), rnd(0, 1), rnd(-1, 1), .6, .1, .02, 14, HERS, 1, { hdr: 2.2 }); }
  });
  let was = null;
  const t0 = T;
  zones.push({ c, custom: true, step() {
    const q = T - t0;
    if (q < sp.wind) return true;
    if (was === null) { was = 1.75; sfx('tailwhip', p, 1.3); shakeAt(p, .25); }
    const now = A(q);
    if (c.own && landed(c)) for (const u of [...foes(e.team)]) {
      if (met.has(u)) continue;
      const x = u.pos.x - p.x, z = u.pos.z - p.z, L = Math.hypot(x, z), b = angDiff(base, Math.atan2(x, z)), pad = Math.min(.5, .5 / Math.max(L, .5));
      if (L > sp.r + (u.r || PR) || L < .1 || b > was + pad || b < now - pad || u.pos.y > p.y + .95 || u.pos.y < p.y - 1.4 || !los(v3(p.x, p.y + .9, p.z), midOf(u))) continue;
      met.add(u);
      ctxHurt(c, u, sp.dmg, { kb: v3(Math.sin(base + now - 1.57) * 5, sp.launch, Math.cos(base + now - 1.57) * 5) });
    }
    was = now;
    return q < sp.wind + sp.sweep;
  } });
};
KIND.heavyhand = (c, o, dir, t, R) => {
  const { sp, e } = c, f = flatDir(dir), r = sp.r * (1 + .06 * (c.rk - 1)), D = sp.wind + 1, up0 = v3(t.x, t.y + 1.2, t.z), top = up0.clone().add(v3(0, 6.4, 0)), h = Math.max(2.4, ray(up0, top, .1) * 6.4 - .25), hole = v3(t.x - f.x * 1.1, t.y + 1.2 + h, t.z - f.z * 1.1);
  if (!DRY.on && onSpawn(t)) return noTrapHere(c);
  landHere(c, t, r, sp.wind + .25);
  reachIn(e.team, D, [{ p: hole, n: v3(0, -1, 0), w: 1.9, h: 2.3, dream: 1, roll: R() * 3 }], ['lullArm'], (q, dt, [l]) => {
    const k = hit01(ramp(q, .12, sp.wind)), back = hit01(ramp(q, D - .42, D)), y = lerp(lerp(h - .8, .22, k), h, back), w = v3(t.x - f.x * .95, t.y + y, t.z - f.z * .95), press = q > sp.wind ? .06 * Math.sin((q - sp.wind) * 50) * Math.exp(-(q - sp.wind) * 9) : 0;
    w.y += press;
    limbTo(l, hole, w, v3(0, -1, 0), f.clone().multiplyScalar(-.9), 1.3, v3(f.x, -.12 * (1 - k), f.z), UP1, f).fingers(lerp(.35, -.06, k), 0);
  });
  after(sp.wind, () => {
    const q = v3(t.x, t.y + .4, t.z);
    dreamDust(q, 46, 9, { flat: .25 }); puffs(q, 12, 6, [.6, .54, .68], .6, .4); shock(t, r * 1.3, '#cfa8ff', .45); wave(q, .9, .4); decal(t, r * .9, 'dream', 9); shakeAt(t, .6); sfx('bigpat', t, 1.4);
    if (landed(c)) strikeAll(c, t, r, u => ctxHurt(c, u, sp.dmg, { st: sp.st }), 2.2);
  });
};

// ============================================================ DREAD
// jaws that come up through the floor and shut
// loud: below 1 for a bite that comes every second
function floorBite(c, t, r, wind, S, spin, loud = 1) {
  const { e } = c, D = wind + .85, f = v3(Math.sin(spin), 0, Math.cos(spin)), hole = v3(t.x, t.y + .07, t.z);
  reachIn(e.team, D, [{ p: hole, n: v3(0, 1, 0), w: 1.7 * S, h: 2 * S, dream: 0, roll: spin }], ['dreadHead'], (q, dt, [l]) => {
    const k = hit01(ramp(q, wind - .3, wind)), back = hit01(ramp(q, D - .38, D)), y = lerp(-1.5 * S + 1.5 * S * ramp(q, .1, wind - .3) * .35, 1.05 * S, k) * (1 - back) - 1.7 * S * back, h = v3(hole.x, hole.y + Math.max(.02, y), hole.z);
    l.o.visible = y > -1.1 * S;
    limbTo(l, hole, h, UP1, f.clone().multiplyScalar(.12), S, v3(f.x * .12, 1, f.z * .12), f, f).jaw(q < wind ? .25 + .75 * k : Math.max(.02, .95 * (1 - ramp(q, wind, wind + .09))) + (q > wind + .1 ? .05 * Math.sin(q * 60) * (1 - back) : 0));
  });
  after(wind, () => {
    const q = v3(t.x, t.y + 1.2, t.z);
    gloom(q, Math.ceil(34 * loud), 9); debris(t, Math.ceil(9 * loud), 7, .17, '#5c5058'); shock(t, r * 1.4, '#ff4a3a', .4); decal(t, r * .9, 'dream', 9 * loud); shakeAt(t, .55 * loud * loud); sfx('jawsnap', t, 1.5 * loud);
  });
}
KIND.dreadbite = (c, o, dir, t, R) => {
  const { sp } = c;
  if (!DRY.on && onSpawn(t)) return noTrapHere(c);
  const r = sp.r * (1 + .06 * (c.rk - 1));
  landHere(c, t, r, sp.wind + .2);
  floorBite(c, t, r, sp.wind, .95, R() * 6.283, .6);
  after(sp.wind, () => { if (landed(c)) strikeAll(c, t, r, u => ctxHurt(c, u, sp.dmg, { kb: away(u, t, 2, sp.launch) }), 2.6); });
};
KIND.tailspike = (c, o, dir, t, R) => {
  const { sp, e } = c, s = -1, a = v3(e.pos.x, e.pos.y + 1.45 - duckBy(e) * .8, e.pos.z);
  if (t.distanceTo(a) > 2) dir = t.clone().sub(a).normalize();   // straight at the crosshair
  const r = v3(-dir.z, 0, dir.x).normalize(), far = ray(a, a.clone().addScaledVector(dir, sp.range), .08) * sp.range, end = a.clone().addScaledVector(dir, far), D = sp.wind + .6;
  const hole = a.clone().addScaledVector(r, s * 1.05).addScaledVector(UP1, -.1).addScaledVector(flatDir(dir), .1), fr = ray(a, hole, .1);
  if (fr < 1) hole.lerpVectors(a, hole, Math.max(0, fr - .1));
  const n = end.clone().sub(hole), L = n.length() || 1;
  n.divideScalar(L);
  if (!DRY.on) for (let i = 1; i <= 6; i++) after(i * .03, () => { const q = a.clone().addScaledVector(dir, far * i / 6), g = groundAt(q.x, q.z, q.y + .3, .1); if (q.y - g < 5) sign(v3(q.x, g + .12, q.z), 'aim', sideCol(e.team), .5, sp.wind, { flat: 1, spin: 2, grow: -.4 }); });
  reachIn(e.team, D, [{ p: hole, n, w: .55, h: .8, dream: 0 }], ['dreadTail'], (q, dt, [l]) => {
    const coil = ramp(q, .02, sp.wind - .06), k = hit01(ramp(q, sp.wind - .06, sp.wind + .02)), back = smooth01(q, sp.wind + .16, D), reach = lerp(.4 + .9 * coil, L, k) * (1 - back) + .1;
    l.stretch = Math.max(1, reach / (8 * .5));
    const h = hole.clone().addScaledVector(n, reach).addScaledVector(UP1, .25 * coil * (1 - k) * Math.sin(q * 30));
    limbTo(l, hole, h, n, v3(0, .45 * coil * (1 - k) + .25 * back, 0), .5, n);
  }, null);
  after(sp.wind, () => {
    sfx('stab', a, .9, rnd(.94, 1.06));
    for (let i = 0; i < 12; i++) { const q = a.clone().addScaledVector(dir, far * (i + .5) / 12); gloom(q, 1, 3); }
    gloom(end, 8, 7); debris(end, 3, 5, .12, '#5c5058'); shakeAt(end, .12);
    if (!c.own || !landed(c)) return;
    for (const u of [...foes(e.team)]) if (segUnit(a, end, u, sp.w * (1 + .08 * (c.rk - 1))) >= 0) ctxHurt(c, u, sp.dmg, { kb: flatDir(dir).multiplyScalar(2).setY(1) });
  });
};
// ---- Night Watch: a slit pupil in the floor
const watchEye = () => lkMat('dcEye', () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: WIND, open: { value: 1 }, look: { value: new THREE.Vector2() }, a: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 u;uniform float t,open,a;uniform vec2 look;void main(){float lid=open*.62*(1.-u.x*u.x);float d=abs(u.y)-lid;if(d>.05)discard;vec2 q=u-look*.22;float r=length(q*vec2(1.,1.15));
   vec3 c=vec3(.35,.02,.03)*(1.-.4*r);float ir=smoothstep(.44,.40,r);float st=.6+.4*sin(atan(q.y,q.x)*19.+sin(r*30.));c=mix(c,vec3(3.2,.5,.12)*st*(1.2-r*1.6),ir);float sl=smoothstep(.02,.0,abs(q.x)-.085*sqrt(max(0.,1.-q.y*q.y*6.)));c=mix(c,vec3(.0),sl*step(abs(q.y),.41));
   c+=vec3(2.6,.3,.2)*smoothstep(.05,.0,abs(d))*.7;gl_FragColor=vec4(c,a*smoothstep(.05,.02,d));}` }));
KIND.nightwatch = (c, o, dir, t, R) => {
  const { sp, e } = c;
  if (!DRY.on && onSpawn(t)) return noTrapHere(c);
  const L0 = zones.filter(z => z.watch === e.id);
  if (L0.length >= WATCH_MOST) L0[0].gone = true;
  const m = watchEye().clone(), g = new THREE.Mesh(tearShape(), m), ally = !me || me.team === e.team, spin = R() * 6.283, p = t.clone();
  m.uniforms.t = WIND;
  m.own = true;
  g.rotation.set(-Math.PI / 2, 0, spin);
  g.position.set(p.x, p.y + .07, p.z);
  g.scale.set(1, .8, 1);
  g.renderOrder = 9;
  gloom(v3(p.x, p.y + .3, p.z), 12, 3);
  sfx('tearrip', p, .7, .8);
  const ring = DRY.on || !ally ? null : guardRing(p, sp.r, sideCol(e.team), sp.dur + .3);
  let shut = 1;
  const Z = { c, custom: true, watch: e.id, t0: T, u: T + sp.dur, gone: false, step() {
    if (this.gone || T > this.u || e.dead && !ents.has(e.id)) { shut = Math.min(shut, .99); if (ring) ring.dead = true; return false; }
    if (T - this.t0 < .9) return true;
    for (const u of foes(e.team)) {
      if (Math.hypot(u.pos.x - p.x, u.pos.z - p.z) > sp.r || Math.abs(u.pos.y - p.y) > 2 || !los(v3(p.x, p.y + .6, p.z), midOf(u))) continue;
      shut = .99;
      if (ring) ring.dead = true;
      const at = v3(u.pos.x, p.y, u.pos.z), g2 = groundAt(at.x, at.z, p.y + 1.2, .1);
      if (g2 > -5) at.y = g2;
      floorBite(c, at, 1.8, .3, 1, spin);
      after(.3, () => { if (landed(c)) strikeAll(c, at, 1.8, v => ctxHurt(c, v, sp.dmg, { st: sp.st, kb: v3(0, 4, 0) }), 2.6); });
      return false;
    }
    return true;
  } };
  zones.push(Z);
  const L = addLive(g, sp.dur + 1, (k, dt) => {
    if (shut < 1) { shut -= dt * 5; if (shut <= 0) { L.dead = true; return; } }
    let q = null, bd = 14;
    for (const u of foes(e.team)) { const d = u.pos.distanceTo(p); if (d < bd) { bd = d; q = u; } }
    const blink = Math.sin(T * .9 + spin * 5) > .985 ? .1 : 1, l = m.uniforms.look.value, c1 = Math.cos(-spin), s1 = Math.sin(-spin);
    let x = Math.sin(T * .7) * .6, z = Math.cos(T * .5) * .4;
    if (q) { const dx = (q.pos.x - p.x) / (bd || 1), dz = -(q.pos.z - p.z) / (bd || 1); x = dx * c1 - dz * s1; z = dx * s1 + dz * c1; }
    l.x = damp(l.x, x, 6, dt);
    l.y = damp(l.y, z, 6, dt);
    m.uniforms.open.value = damp(m.uniforms.open.value, blink * Math.min(1, (T - Z.t0) * 1.6) * shut, 22, dt);
    m.uniforms.a.value = ally ? 1 : .8;
  });
};

// ============================================================ CRADLE AND SWALLOW
CAST_FX.cradle = c => {
  const { sp, e } = c, inf = [0, 1].map(() => ({ p: v3(), n: v3(), w: .8, h: 1, dream: 1 }));
  sfx('dreamshield', e.pos, 1.2);
  let off = 0;
  const L = reachIn(e.team, sp.dur + .4, inf, ['lullArm', 'lullArm'], (q, dt, A) => {
    const on = q < .1 || (e.shieldU > T && e.shield > 0 && !e.dead && !has(e, 'hidden')), at = e.model.root.position, fp = seeFp(e);
    if (!on) { off += dt * 5; if (off >= 1 && L) { L.dead = true; return; } }
    const k = easeOut(ramp(q, .05, .4)) * (1 - Math.min(1, off));
    A.forEach((l, i) => {
      const w = e.yaw + Math.PI + (i ? -.75 : .75), s = i ? -1 : 1, H = inf[i];
      H.p.set(at.x + Math.sin(w) * 1.9, at.y + 2.3, at.z + Math.cos(w) * 1.9);
      H.n.set(-Math.sin(w), -.25, -Math.cos(w)).normalize();
      const b = e.yaw + (i ? -1.95 : 1.95), h = v3(at.x + Math.sin(b) * (.95 + .5 * (1 - k)), at.y + .95 + .04 * Math.sin(T * 2.4 + i), at.z + Math.cos(b) * (.95 + .5 * (1 - k)));
      h.lerpVectors(H.p, h, .25 + .75 * k);
      const f = v3(Math.sin(e.yaw + s * -.45), .15, Math.cos(e.yaw + s * -.45));
      limbTo(l, H.p, h, H.n, v3(Math.sin(b) * .5, .1, Math.cos(b) * .5), .42, f, v3(Math.sin(b), .1, Math.cos(b))).fingers(.32 * k, 0);
      l.o.visible = !fp;
      H.w = H.h = fp ? .01 : .85;
      l.mat.userData.u.uHit.value = damp(l.mat.userData.u.uHit.value, 0, 6, dt);
      if (e.shield < (l.was || 0) - .5) l.mat.userData.u.uHit.value = .5;
      l.was = e.shield;
    });
  });
};
KIND.devour = (c, o, dir) => {
  const { sp, e } = c, K = { team: e.team, p: e.pos.clone(), f: flatDir(dir), sx: 0, sz: 0, w: sp.w, h: sp.h, u: T + sp.dur, bit: -9, mark(q) { this.bit = T; gloom(q, 8, 4); sfx('gulp', q, .9, rnd(.85, 1.1)); } };
  const place = () => { const f = DRY.on ? flatDir(dir) : flatDir(facingOf(e)); K.f.copy(f); K.sx = f.z; K.sz = -f.x; K.p.copy(e.pos).addScaledVector(f, 1.5); return f; };
  place();
  if (!DRY.on) curtains.push(K);
  sfx('growl', e.pos, 1.2);
  const info = { p: v3(), n: v3(), w: 1.5, h: 2, dream: 0 }, D = sp.dur + .3;
  reachIn(e.team, D, [info], ['dreadHead'], (q, dt, [l]) => {
    if (e.dead) K.u = 0;
    const f = place(), at = e.model.root.position, r = v3(-f.z, 0, f.x), k = easeOut(ramp(q, .06, .24)) * (1 - ramp(q, D - .28, D)), fp = seeFp(e) ? 1 : 0;
    info.p.set(at.x, at.y + (fp ? .55 : 2.35), at.z).addScaledVector(r, fp ? -2 : -1.25).addScaledVector(f, fp ? .9 : .1);   // in first person it leans in from low on one side, out of the way
    info.n.copy(f);
    const h = v3(at.x, at.y + 1.45 - fp * .62, at.z).addScaledVector(f, .55 + .75 * k + fp * .75).addScaledVector(r, -.15 - .5 * (1 - k)), snap = clamp((T - K.bit) / .22, 0, 1);
    limbTo(l, info.p, h, f, r.clone().multiplyScalar(-.5).setY(fp ? -.2 : .35), fp ? .72 : .9, v3(f.x, .06, f.z)).jaw((.95 + .05 * Math.sin(T * 9)) * k * (snap < 1 ? Math.abs(snap * 2 - 1) : 1) + .05);
  });
};

// ---- Bad Dream: he leans over the shoulder and waits for somebody to hurt her
KIND.baddream = c => {
  const { sp, e } = c, D = sp.dur * (1 + .12 * (c.rk - 1)), mine = { u: T + D, v: sp.stop }, s = -1.05, info = { p: v3(), n: v3(), w: .5, h: .7, dream: 0 };
  sfx('growl', e.pos, 1.1, 1.15);
  if (!DRY.on) { e.st.baddream = mine; e.badPw = c.pw; e.badRk = c.rk; }
  let gone = 0;
  reachIn(e.team, D, [info], ['dreadHead'], (q, dt, [l]) => {
    const on = DRY.on || (e.st.baddream === mine && has(e, 'baddream') && !e.dead), f = facingOf(e), r = v3(-f.z, 0, f.x).normalize(), at = e.model.root.position, seen = !seeFp(e) && !has(e, 'hidden');
    if (!on) gone = Math.min(1, gone + dt * 5);
    const k = easeOut(ramp(q, .06, .4)) * (1 - ramp(q, D - .3, D)) * (1 - gone);
    info.p.set(at.x, at.y + 2.45, at.z).addScaledVector(r, s).addScaledVector(flatDir(f), -.9);
    info.n.copy(f);
    info.w = seen ? .5 * (1 - gone) + .01 : .01;
    info.h = seen ? .7 * (1 - gone) + .01 : .01;
    const look = Math.sin(T * 1.7) * .55, h = info.p.clone().addScaledVector(f, .25 + 1.3 * k).addScaledVector(r, look * .3).add(v3(0, .1 + .05 * Math.sin(T * 3), 0));
    limbTo(l, info.p, h, f, v3(0, .35 * k, 0), .5, v3(f.x + r.x * look, f.y - .1, f.z + r.z * look)).jaw(.08 + .1 * Math.max(0, Math.sin(T * 4)));
    l.o.visible = seen && k > .02;
  });
};
STATES.add('baddream');
FROM_HOST.add('badbite');
SHAPE.badbite = [0, 1];
// host only: how much of the blow gets through
function watchedOver(u, by, a) {
  if (!has(u, 'baddream') || !by || a < SPELLS.baddream.least) return a;
  const k = u.st.baddream.v;
  delete u.st.baddream;
  bcast('badbite', [u.id, by.minion && !unit(by.id) ? by.by : by.id]);
  return a * (1 - k);
}
EV.badbite = d => {
  const u = ents.get(d[0]), by = unit(d[1]), sp = SPELLS.baddream;
  if (!u) return;
  delete u.st.baddream;
  gloom(midOf(u), 14, 6);
  haWord(u, 'BAD DREAM', '#ff6a5a', '#1c0410');
  if (!by || !alive(by)) return;
  const c = { e: u, sp, rk: u.badRk || 1, pw: u.badPw || 1, own: u.local }, g = groundAt(by.pos.x, by.pos.z, by.pos.y + .6, .1), t = v3(by.pos.x, g > by.pos.y - 4 ? g : by.pos.y, by.pos.z);
  landHere(c, t, sp.r, sp.wind + .2);
  floorBite(c, t, sp.r, sp.wind, 1.05, rnd(6.283));
  after(sp.wind, () => { if (landed(c)) strikeAll(c, t, sp.r, w => ctxHurt(c, w, sp.dmg, { kb: v3(0, 5, 0) }), 2.6); });
};

// ============================================================ GETTING ABOUT
CAST_FX.sleepwalk = (c, o, dir, t) => {
  const { e } = c, f = flatDir(dir), a = v3(e.pos.x, e.pos.y + 1.1, e.pos.z), b = v3(t.x, t.y + 1.1, t.z);
  for (const p of [a, b]) { blinkTear(e.team, 1, p, f, 1.2, 1.7, .55); dreamDust(p, 26, 3, { rad: .6 }); }
  sfx('tearsoft', a, 1);
};
KIND.tailtoss = (c, o, dir) => {
  const { sp, e } = c, f = flatDir(dir), p = e.pos.clone(), side = v3(-f.z, 0, f.x), D = .75;
  if (c.own) { e.vel.set(f.x * sp.fwd, sp.up * (1 + .06 * (c.rk - 1)), f.z * sp.fwd); e.g = false; e.dash = null; }
  for (const n of ['root', 'slow']) delete e.st[n];
  const hole = v3(p.x, p.y + .3, p.z).addScaledVector(f, -2.2), n = v3(f.x, .5, f.z).normalize();
  reachIn(e.team, D, [{ p: hole, n, w: .9, h: 1.1, dream: 1 }], ['lullTail'], (q, dt, [l]) => {
    const k = ramp(q, 0, .16), back = ramp(q, .4, D), h = hole.clone().addScaledVector(f, 2.4 * k * (1 - back) + .1).add(v3(0, (.2 + 3.2 * easeOut(ramp(q, .05, .3))) * (1 - back), 0));
    limbTo(l, hole, h, n, f.clone().multiplyScalar(1.1 * (1 - back)).setY(-.3), .55, null, null, side.clone().cross(f));
  });
  dreamDust(p, 26, 6); shock(p, 2.4, '#cfa8ff', .4); sfx('tailwhip', p, 1, 1.35); sfx('jump', p, 1, .8);
};
MOVERS.add('tailtoss').add('dreamscape');
LEGWORK.add('tailtoss');
for (const k of ['heavyhand', 'dreadbite', 'nightwatch']) { GROUNDED.add(k); THROUGH.add(k); PLACED.add(k); }

// ============================================================ WAKING NIGHTMARE: both of them, all the way out, in one body
const TWIN_S = .82, TWIN_UP = 1.35;   // its size, and seconds to climb out
UNIT.twins = { make: makeTwins, folds: true, solo: true, el: 'dream', hp: 520, spd: 7.2, reach: 2.6, cd: 1.15, wind: .4, kb: 8, up: 5, ahead: 4.5, slam: 3.7, wake: TWIN_UP };
UNIT_IDS.push('twins');
function makeTwins(col) {
  const root = new THREE.Group(), B = new Limb('body'), P0 = B.P, arms = [new Limb('lullArm'), new Limb('dreadArm')], heads = [new Limb('lullHead'), new Limb('dreadHead')], tails = [new Limb('lullTail'), new Limb('dreadTail')], all = [B, ...arms, ...heads, ...tails], tear = new THREE.Mesh(tearShape(), tearSkin());
  for (const l of all) { l.held = true; l.o.boundingSphere.center.set(0, 2.6, 0); l.o.boundingSphere.radius = 8; l.mat.userData.u.uRim.value.set(col).multiplyScalar(.12); root.add(l.o); }
  tear.material.uniforms.dream.value = .5;
  tear.material.uniforms.side.value.set(col);
  tear.rotation.x = -Math.PI / 2;
  tear.position.y = .08;
  tear.scale.set(2.6, 2.6, 1);
  tear.renderOrder = 9;
  root.add(tear);
  const M = new THREE.Matrix4(), mm = new THREE.Matrix4(), hands = [v3(), v3()], q = v3(), up = v3(), fw = v3(), rt = v3(), hip = v3(), size = v3();
  let ph = 0, go = 0, hitK = 0, blow_ = 9, side = 0, age = 0, fresh = true;
  const at = (bone, x, y, z) => { _tw.c.set(x, y, z).applyMatrix4(P0.inv[bone]).applyMatrix4(B.bones[bone].matrixWorld); return _tw.c.clone(); };
  const api = {
    root, h: 5.2, r: 1.15,
    attack() { side ^= 1; blow_ = 0; sfx(side ? 'growl' : 'lull', root.position, 1.2, side ? .9 : .7); },
    hit() { hitK = 1; },
    ready() { age = 9; },
    update(dt, speed) {
      if (fresh) { fresh = false; if (age < 9) { age = 0; if (!DRY.on) { sfx('nightrise', root.position, 1.6); shakeAt(root.position, .8, 40); } } }
      age += dt;
      blow_ += dt;
      go = damp(go, clamp(speed / 6, 0, 1), 7, dt);
      ph += dt * (1.3 + speed * .62);
      hitK = Math.max(0, hitK - dt * 5);
      const rise = smooth01(age, .1, TWIN_UP - .1), yaw = root.rotation.y, wob = Math.sin(ph) * go, breathe = Math.sin(T * 1.9) * .05, S = TWIN_S;
      root.updateMatrixWorld(true);
      fw.set(Math.sin(yaw), 0, Math.cos(yaw)); rt.set(fw.z, 0, -fw.x);
      size.setScalar(S);
      M.makeRotationY(yaw).scale(size).setPosition(root.position.x, root.position.y - (1 - rise) * 5.6 + Math.abs(Math.cos(ph)) * .16 * go, root.position.z);
      // hips and chest: he leans into a walk, and rears before a blow
      const rear = blow_ < .4 ? -Math.sin(ramp(blow_, 0, .4) * Math.PI) * .22 : 0, down = blow_ >= .4 && blow_ < .8 ? .38 * Math.sin(ramp(blow_, .4, .8) * Math.PI) : 0, W0 = B.bones.map(b => b.matrixWorld);
      W0[0].copy(M).multiply(P0.local[0]).multiply(mm.makeRotationZ(wob * .05));
      W0[1].multiplyMatrices(W0[0], P0.local[1]).multiply(mm.makeRotationX(.16 + .1 * go + rear + down + breathe * .5)).multiply(mm.makeRotationY(-wob * .1 + (side ? -1 : 1) * (rear * .9 + down * .6)));
      for (const s of [0, 1]) {
        const k = 2 + s * 3, a = Math.sin(ph + s * Math.PI), lift = Math.max(0, Math.cos(ph + s * Math.PI));
        W0[k].multiplyMatrices(W0[0], P0.local[k]).multiply(mm.makeRotationX(-a * .55 * go));
        W0[k + 1].multiplyMatrices(W0[k], P0.local[k + 1]).multiply(mm.makeRotationX(lift * .7 * go));
        W0[k + 2].multiplyMatrices(W0[k + 1], P0.local[k + 2]).multiply(mm.makeRotationX(a * .25 * go - lift * .5 * go));
      }
      // arms: knuckles on the floor as it walks, one of them thrown up and brought down in a blow
      arms.forEach((l, i) => {
        const s = i ? 1 : -1, sh = at(1, s * 1.1, 4.95, .15), a = Math.sin(ph + (i ? 0 : Math.PI)), mine = i === side && blow_ < .95, rest = q.copy(root.position).addScaledVector(rt, s * 1.75).addScaledVector(fw, 1.3 + a * 1.1 * go).setY(root.position.y + .42 + Math.max(0, Math.cos(ph + (i ? 0 : Math.PI))) * .7 * go - (1 - rise) * 3).clone();
        let curl = .75, claw = 0;
        if (rise < 1) { rest.copy(root.position).addScaledVector(rt, s * 1.7).addScaledVector(fw, .8).setY(root.position.y + .35 + 1.4 * Math.sin(Math.min(1, rise * 1.8) * Math.PI)); curl = .2; claw = .5; }   // hands first, hauling the rest up
        if (mine) {
          const u = ramp(blow_, 0, .3), d = hit01(ramp(blow_, .3, .4)), b = smooth01(blow_, .62, .95);
          const high = root.position.clone().addScaledVector(rt, s * 1.5).addScaledVector(fw, .6).add(v3(0, 6.1, 0)), low = root.position.clone().addScaledVector(rt, s * .35).addScaledVector(fw, 2.9).add(v3(0, .5, 0));
          rest.lerpVectors(rest, high, easeOut(u) * (1 - b)); rest.lerp(low, d * (1 - b));
          curl = lerp(.75, d ? .05 : .15, 1 - b); claw = .6 * (1 - b);
        }
        hands[i].copy(rest);
        const el = v3().lerpVectors(sh, rest, .45).addScaledVector(rt, s * .9).addScaledVector(fw, -.55).add(v3(0, .5, 0));
        l.along(sh, el, v3().lerpVectors(el, rest, .55).addScaledVector(rt, s * .45), rest, up.copy(rt).multiplyScalar(s).add(v3(0, .35, 0)).normalize(), .64, v3(fw.x, -.35, fw.z), UP1).fingers(curl, claw);
      });
      // hers sleeps on, his is awake
      heads.forEach((l, i) => {
        const s = i ? 1 : -1, n = at(1, s * .44, 5.35, .5), nod = i ? Math.sin(T * 2.7) * .16 : Math.sin(T * 1.1) * .22 - .12, h = at(1, s * (.8 + (i ? .12 * Math.sin(T * 1.7) : .1)), 6.05 + nod * .7, 1.95 + (blow_ < .8 && i ? .45 : 0)), aim = fw.clone().addScaledVector(rt, s * .14 + (i ? .2 * Math.sin(T * 1.3) : 0)).setY(i ? -.18 : -.42);
        l.along(n, v3().lerpVectors(n, h, .3).add(v3(0, .4, 0)), v3().lerpVectors(n, h, .7).add(v3(0, .35, 0)), h, UP1, .6, aim, UP1).jaw(i ? .22 + .1 * Math.sin(T * 5) + (blow_ < .75 ? .6 : 0) : .05 + (blow_ < .75 && !side ? .3 : 0));
      });
      tails.forEach((l, i) => { const s = i ? 1 : -1, b = at(0, s * .3, 2.75, -.75), w = Math.sin(T * 2.1 + i * 2) * .9, e1 = b.clone().addScaledVector(fw, -1.3), e2 = b.clone().addScaledVector(fw, -2.4).addScaledVector(rt, s * .9 + w * .5).add(v3(0, -.9, 0)), e3 = b.clone().addScaledVector(fw, -3.5).addScaledVector(rt, s * 1.6 + w).add(v3(0, -.7 + .5 * Math.sin(T * 1.6 + i * 3), 0)); l.along(b, e1, e2, e3, UP1, .5); });
      for (const l of all) l.mat.userData.u.uHit.value = hitK * .5;
      const tk = age < TWIN_UP + .5 ? Math.min(1, age * 3, (TWIN_UP + .5 - age) * 2.5) : 0;
      tear.visible = tk > .01;
      tear.material.uniforms.k.value = tk;
      if (Math.random() < dt * 22) { const h = hands[Math.floor(rnd(2))]; const his = h === hands[1]; P(h.x + rnd(-.4, .4), h.y + rnd(-.2, .5), h.z + rnd(-.4, .4), 0, rnd(.2, .8), 0, 1, his ? .3 : .1, his ? .7 : .02, his ? 2 : 14, his ? HIS2 : HERS, his ? .6 : 1, his ? { add: 0 } : { hdr: 2.2 }); }
      if (rise < 1 && Math.random() < dt * 60) twinDust(Math.random() < .5, v3(root.position.x + rnd(-1.6, 1.6), root.position.y + .2, root.position.z + rnd(-1.6, 1.6)), 2, 4);
    },
    dispose() { root.removeFromParent(); fresh = true; age = 0; blow_ = 9; hitK = go = 0; }
  };
  return api;
}
// what its blow does to the floor, in place of the golem's stones
function twinSlam(m) {
  const p = m.pos.clone(), f = v3(Math.sin(m.yaw), 0, Math.cos(m.yaw)), q = p.clone().addScaledVector(f, 2.4), R = UNIT.twins.slam;
  shock(p, R + .8, '#e9a8ff', .45); shock(q, 2.2, '#ff5a48', .35); dreamDust(v3(q.x, q.y + .4, q.z), 26, 8, { flat: .4 }); gloom(v3(q.x, q.y + .4, q.z), 18, 8); debris(q, 10, 8, .2, '#7d6d78'); decal(q, 2.4, 'dream', 9); shakeAt(p, .6, 34); sfx('bigpat', q, 1.4, .75);
}
CAST_FX.wakingnightmare = c => { const { e } = c; FX.darkU = Math.max(FX.darkU || 0, T + 2.4); dreamDust(v3(e.pos.x, e.pos.y + 1, e.pos.z), 40, 6); gloom(v3(e.pos.x, e.pos.y + 1, e.pos.z), 24, 7); };

// ============================================================ HOW HE LOOKS: nothing in his hands but a night light, turning in the air
const NIGHT_COL = [['#c79aff', '#ff4a48'], ['#ffb0d8', '#ff7a4a'], ['#e8f0ff', '#8aa0ff'], ['#7a8cff', '#ff3a9a'], ['#ffb8a8', '#ff1a10'], ['#ffe2a0', '#ff9a2a']];
const lampShell = () => lkGeo('dcLamp', () => { const L = []; for (let i = 0; i < 9; i++) { if (i % 3 === 2) continue; L.push(new THREE.SphereGeometry(.15, 3, 12, i * .698, .56, .35, 2.45).toNonIndexed()); } for (const y of [-1, 1]) L.push(new THREE.TorusGeometry(.055, .014, 6, 18).rotateX(Math.PI / 2).translate(0, y * .142, 0).toNonIndexed()); return mergeGeometries(L); });
function nightLight(k) {
  const [a, b] = NIGHT_COL[k % NIGHT_COL.length], g = new THREE.Group(), shell = new THREE.Mesh(lampShell(), lkMat('dcLampM', () => { const m = pbr('metal', '#8a7fa8', { roughness: .35 }); m.side = THREE.DoubleSide; return m; }));
  const one = new THREE.Mesh(G.sphL, lkMat('dcGl' + a, () => gm(a, 4.5))), two = new THREE.Mesh(G.sphL, lkMat('dcGl' + b, () => gm(b, 4.5)));
  one.scale.setScalar(.05); two.scale.setScalar(.04);
  g.add(shell, one, two);
  g.userData.turn = () => { shell.rotation.y = T * .7; one.position.set(Math.cos(T * 2.2) * .06, Math.sin(T * 3) * .03, Math.sin(T * 2.2) * .06); two.position.set(-one.position.x, -one.position.y, -one.position.z); };
  return g;
}
HELD.dream = m => {
  noStaff(m);
  const lamp = nightLight(m.kit.staff), h = v3(), step = m.update;
  lamp.traverse(o => { o.castShadow = false; });
  m.root.add(lamp);
  m.update = function (dt, v, yaw, pitch, g, st) {
    step.call(this, dt, v, yaw, pitch, g, st);
    lamp.visible = this.root.children[0].visible && !(st && st.hidden) && !this.ghosted;
    if (!lamp.visible) return;
    this.root.updateWorldMatrix(true, false);
    this.root.worldToLocal(this.arms[1].H.getWorldPosition(h));
    lamp.position.set(h.x + .04, h.y + .27 + .025 * Math.sin(T * 1.8), h.z + .06);
    lamp.userData.turn();
  };
};
LOOK.nightlamp = () => { const g = nightLight(0); g.userData.turn(); const o = inGroup([0, 1.2, 0], g); return o; };
RINGS.dream = { flow: [.03, '#7a4ad8', '#f1e6ff', .03, 0], look: 'nightlamp', n: 5, s: 1.1 };

// ============================================================ EVERY FRAME, COMPUTER WIZARDS, WORDS AND SOUNDS
EACH_FRAME.push(stepDrowsy);
Object.assign(BOT_USE, {
  lullaby: (e, t, s, dist) => dist < s.range * .85,
  lowsweep: (e, t, s, dist) => dist < s.r * .9 && Math.abs(t.pos.y - e.pos.y) < 1,
  heavyhand: (e, t, s, dist) => dist < s.reach,
  nightwatch: (e, t, s, dist) => dist < s.reach && zones.filter(z => z.watch === e.id).length < WATCH_MOST,
  devour: (e, t, s, dist, low) => dist > 5 && (low || !!(e.lastHit && T - e.lastHit.t < .6)),
  baddream: (e, t, s, dist, low) => low || !!(e.lastHit && T - e.lastHit.t < .6),
  tailtoss: (e, t, s, dist, low) => low && dist < 7 && Math.random() < .5,
  dreamscape: (e, t, s, dist) => dist < s.range * .7
});
Object.assign(supportLabels, { baddream: ['Dread is watching', '#ff8a7a'], drowsy: ['Drowsy: Dread hits harder', '#cfa8ff'], dream: ['In the Dreamscape', '#ff9ad8'] });
STATES.add('drowsy');
NEW_AILS.push('drowsy');

addLayers({
  dream_c: [['o', .22, 'sine', 520, 780, 0, .3], ['n', .16, 'bandpass', 900, 2600, 2, .5]],
  dream_i: [['o', .16, 'sine', 700, 240, 0, .4], ['n', .1, 'bandpass', 1400, 500, 2, .8]],
  clawrip: [['n', .14, 'bandpass', 700, 2600, 2.5, .9], ['o', .16, 'sawtooth', 130, 62, 0, .35]],
  tearsoft: [['n', .5, 'bandpass', 500, 3000, 3, .5], ['o', .5, 'sine', 330, 660, 0, .22], ['o', .45, 'sine', 495, 990, 0, .12, .06]],
  tearrip: [['n', .38, 'bandpass', 3200, 420, 1.6, 1], ['o', .4, 'sawtooth', 92, 41, 0, .4]],
  lull: [['o', .8, 'sine', 392, 440, 0, .4], ['o', .8, 'sine', 588, 660, 0, .22, .05], ['o', .7, 'triangle', 784, 880, 0, .1, .1], ['n', .5, 'bandpass', 1200, 1900, 6, .12]],
  tailwhip: [['n', .32, 'bandpass', 300, 1900, 1.2, 1], ['o', .22, 'sine', 120, 60, 0, .5, .1]],
  bigpat: [['o', .5, 'sine', 96, 32, 0, 1.2], ['n', .3, 'lowpass', 900, 160, 1, 1], ['n', .12, 'highpass', 2200, 1600, .8, .3]],
  jawsnap: [['n', .05, 'highpass', 2600, 1800, .8, 1], ['o', .3, 'sine', 140, 38, 0, 1.1], ['n', .22, 'bandpass', 900, 300, 1.5, .9, .02], ['o', .3, 'sawtooth', 88, 50, 0, .4, .04]],
  stab: [['n', .14, 'bandpass', 1500, 5200, 1.5, .9], ['o', .2, 'sawtooth', 210, 58, 0, .5], ['n', .12, 'lowpass', 700, 200, 1, .8, .06]],
  dreamshield: [['o', .7, 'sine', 294, 440, 0, .4], ['o', .7, 'sine', 441, 660, 0, .25, .07], ['n', .5, 'lowpass', 600, 1500, 1, .3]],
  gulp: [['o', .16, 'sine', 300, 90, 0, .7], ['n', .1, 'bandpass', 900, 300, 3, .7]],
  growl: [['o', .8, 'sawtooth', 70, 54, 0, .5], ['o', .8, 'sawtooth', 74, 50, 0, .45], ['n', .8, 'bandpass', 260, 160, 2, .9]],
  startle: [['o', .12, 'square', 330, 990, 0, .2], ['n', .08, 'highpass', 3000, 4200, .8, .5]],
  nightrise: [['o', 1.9, 'sawtooth', 42, 96, 0, .5], ['o', 1.9, 'sine', 330, 247, 0, .25], ['o', 1.9, 'sine', 349, 233, 0, .22], ['n', 1.8, 'lowpass', 200, 1400, 1.2, 1]],
  dreamfall: [['o', 1.6, 'sine', 880, 110, 0, .35], ['o', 1.6, 'sine', 932, 104, 0, .3], ['n', 1.5, 'bandpass', 2600, 240, 1.4, .8], ['o', 1.2, 'sine', 60, 34, 0, 1, .3]],
  dreamwake: [['o', .7, 'sine', 220, 880, 0, .35], ['n', .6, 'bandpass', 400, 3600, 1.6, .7]]
}, { clawrip: -16, tearsoft: -19, tearrip: -17, lull: -16, tailwhip: -13, bigpat: -10, jawsnap: -10.5, stab: -12, dreamshield: -15, gulp: -15, growl: -15, startle: -17, nightrise: -8.5, dreamfall: -9, dreamwake: -12 });
