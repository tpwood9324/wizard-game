// ============================================================ THE LANTERNKEEPER: keeps other people alive
const GHOST = [.62, .91, 1], CANDLE = [1, .72, .34];
const flameGeo = () => lkGeo('lkFl', () => { const g = lathe([[0, 0], [.5, .1], [.82, .45], [.84, .85], [.6, 1.35], [.3, 1.85], [0, 2.4]].map(([r, y]) => [r, y - .7]), 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = Math.max(0, y - .3); p.setX(i, p.getX(i) + Math.sin(k * 2.1) * .22); } g.computeVertexNormals(); return g; });
const flameMat = () => lkMat('lkFm', () => gm('#ff9a3c', 3.4, { color: '#3a1604' }));
const ghostMat = () => lkMat('lkGm', () => gm('#8fe6ff', 5, { color: '#08202c' }));
const lampIron = () => lkMat('lkIr', () => new THREE.MeshStandardMaterial({ color: '#4b4658', metalness: .85, roughness: .38, emissive: '#2b2350', emissiveIntensity: .3 }));
const lampGold = () => lkMat('lkGo', () => new THREE.MeshStandardMaterial({ color: '#e8b45c', metalness: .9, roughness: .28, emissive: '#6a3a08', emissiveIntensity: .4 }));
// a flame with a cold heart. s: half its width in metres
function wispMesh(s) {
  const g = new THREE.Group(), a = new THREE.Mesh(flameGeo(), flameMat()), b = new THREE.Mesh(flameGeo(), ghostMat());
  b.scale.setScalar(.5);
  b.position.set(0, -.12, .5);
  g.add(a, b);
  g.scale.setScalar(s);
  return g;
}
LOOK.wisp = () => {   // flies nose first, so the flame streams out behind
  const g = new THREE.Group(), f = wispMesh(.17);
  f.rotation.x = -Math.PI / 2;
  g.add(f);
  return g;
};
LOOK.flarepot = () => { const o = bigLantern(); o.scale.setScalar(.34); return inGroup([5, 3, 0], o); };
LOOK.menuwisp = () => { const g = new THREE.Group(), f = wispMesh(.075); g.add(f); return g; };
// a lantern the size of a barrel, hanging from its own ring. 1 is about a metre tall
function bigLantern() {
  const g = new THREE.Group();
  const iron = lkGeo('lkBi', () => {
    const L = [];
    for (let i = 0; i < 6; i++) { const a = i * 1.0472; L.push(new THREE.CylinderGeometry(.022, .022, .72, 6).translate(Math.cos(a) * .32, 0, Math.sin(a) * .32)); }
    L.push(new THREE.CylinderGeometry(.06, .42, .22, 6).translate(0, .46, 0), new THREE.CylinderGeometry(.4, .34, .1, 6).translate(0, -.4, 0), new THREE.CylinderGeometry(.2, .3, .08, 6).translate(0, -.48, 0), new THREE.TorusGeometry(.09, .018, 7, 20).translate(0, .66, 0));
    return welded(L);
  });
  const gold = lkGeo('lkBg', () => welded([new THREE.TorusGeometry(.335, .02, 6, 30).rotateX(Math.PI / 2).translate(0, .32, 0), new THREE.TorusGeometry(.335, .02, 6, 30).rotateX(Math.PI / 2).translate(0, -.32, 0), new THREE.SphereGeometry(.05, 12, 8).translate(0, .58, 0)]));
  const f = wispMesh(.2);
  f.position.y = -.16;
  g.add(new THREE.Mesh(iron, lampIron()), new THREE.Mesh(gold, lampGold()), f);
  g.userData.f = f;
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
const flicker = (f, s) => f.scale.set(s * (1 + .08 * Math.sin(T * 17)), s * (1 + .14 * Math.sin(T * 13.3) + .08 * Math.sin(T * 23)), s * (1 + .08 * Math.cos(T * 15)));

// ---- small lights
const mote = (x, y, z, up = .8) => P(x, y, z, rnd(-.25, .25), rnd(.3, 1) * up, rnd(-.25, .25), rnd(.5, 1.1), rnd(.05, .1), .015, 14, Math.random() < .65 ? EL.lamp.l : GHOST, 1, { hdr: 2.6, fin: .15 });
const lick = (x, y, z, s = .3) => P(x, y, z, rnd(-.2, .2), rnd(.6, 1.6), rnd(-.2, .2), rnd(.25, .5), s, s * .15, 3, Math.random() < .7 ? CANDLE : GHOST, .85, { hdr: 2, rot: rnd(-.3, .3), fin: .12 });
TRAIL.lamp = (x, y, z, v, big) => { P(x, y, z, v.x * .06 + rnd(-.3, .3), rnd(.2, .8), v.z * .06 + rnd(-.3, .3), rnd(.2, .4), .26 * big, .04, 3, Math.random() < .7 ? CANDLE : GHOST, .8, { hdr: 2, rot: rnd(6) }); if (Math.random() < .4) mote(x, y, z); };
IMPACT.lamp = (p, s) => {
  burst(p, 12 * s, { spd: [1, 4.5 * s], up: 1.5, life: [.25, .55], s0: .42 * s, s1: .05, tile: 3, c: CANDLE, c2: GHOST, hdr: 2.1, drag: 3 });
  burst(p, 16 * s, { spd: [2, 8 * s], up: 2, life: [.3, .8], s0: .06, s1: .01, tile: 14, c: EL.lamp.l, c2: GHOST, hdr: 3.4, grav: 5, drag: 1.5 });
};
DECALS.lamp = (g, blot) => {
  blot('#241a2e', 20, 46, 24);
  g.strokeStyle = 'rgba(255,190,110,.75)';
  g.lineWidth = 5;
  for (let i = 0; i < 8; i++) { const a = i * .785; g.beginPath(); g.moveTo(Math.cos(a) * 40, Math.sin(a) * 40); g.quadraticCurveTo(Math.cos(a + .25) * 66, Math.sin(a + .25) * 66, Math.cos(a) * 94, Math.sin(a) * 94); g.stroke(); }
  g.beginPath(); g.arc(0, 0, 34, 0, 7); g.stroke();
};
for (const id of ['guidingflame', 'twinwicks']) SHOT_STEP[id] = mendShot;
HIT_LOOK.guidingflame = (p, s) => { IMPACT.lamp(p, .7 * s); sign(p, 'sun', '#ffc27a', .55 * s, .3, { spin: 2 }); };
HIT_LOOK.twinwicks = (p, s) => IMPACT.lamp(p, .5 * s);

// ---- Lamplight: there at once. It finds a teammate near where you point. An enemy is only burned if the light really crosses them
function lightCrosses(e, o, end) {
  let b = null, bd = 9;
  for (const u of foes(e.team)) { const k = segUnit(o, end, u, .12); if (k >= 0 && k < bd) { bd = k; b = u; } }
  return b;
}
KIND.lamplight = (c, o, dir) => {
  const { sp, e } = c, R = sp.range * (1 + .03 * (c.rk - 1)), from = e.model.tip(v3()), end = o.clone().addScaledVector(dir, R);
  end.lerpVectors(o, end, Math.max(.05, ray(o, end, .05) - .01));
  const m = e.bot ? (T - (e.shootAt || -9) < .15 ? e.shootU : null) : mateAt(e, o, dir, R, .965), u = m && wantsIt(m, sp) ? m : lightCrosses(e, o, end) || m;
  if (u) end.copy(midOf(u));
  rayMesh(from, end, .34, 'lamp', .3);
  rayMesh(from, end, .1, 'lamp', .34);
  for (let i = 0; i < 9; i++) { const q = from.clone().lerp(end, Math.random()); mote(q.x + rnd(-.2, .2), q.y + rnd(-.2, .2), q.z + rnd(-.2, .2), .5); }
  if (!u) { fxImpact('lamp', end, .4); return; }
  if (u.team === e.team) { mendFx(sp, u); mendMark(c, u); if (c.own) giveHeal(e, u, sp.mend * c.pw); return; }
  fxImpact('lamp', end, .8);
  sfx('lamp_i', end, .8);
  ctxHurt(c, u, sp.dmg);
};
REACH.push('lamplight');

// ============================================================ FOR ONE TEAMMATE
// a line of light between two people, with small flames running along it
function lightLine(key, a, b, w, glow, dt) {
  line3(key, a, b, { w, c: EL.lamp.c, g: glow, sag: .35, wob: .05, curl: .05, n: 20 });
  line3(key + 'g', a, b, { w: w * .4, c: EL.lamp.c2, g: glow + 1, sag: .35, wob: .09, curl: .12, n: 20 });
  if (Math.random() < dt * 60) { const k = Math.random(), L = a.distanceTo(b), v = b.clone().sub(a).multiplyScalar(5 / (L || 1)); P(lerp(a.x, b.x, k), lerp(a.y, b.y, k) - Math.sin(k * 3.14) * .3, lerp(a.z, b.z, k), v.x, v.y + .3, v.z, .4, .13, .03, 14, Math.random() < .6 ? EL.lamp.l : GHOST, 1, { hdr: 3 }); }
}
// ---- Lifeline
HELP.lifeline = (c, u) => {
  const { sp, e } = c, self = u === e, end = T + sp.dur, run = e.lineN = (e.lineN || 0) + 1, per = sp.heal / sp.dur * .5 * (self ? .6 : 1) * c.pw;
  let next = T + .15, blind = 0;
  sfx('kindle', u.pos, 1.3);
  sfx('lampchime', u.pos, .9);
  bubble(midOf(u), 1.6, EL.lamp.c, .4);
  zones.push({ custom: true, step(dt) {
    if (e.dead || !alive(u) || T > end || e.lineN !== run) return false;
    if (!self) {
      const far = u.pos.distanceTo(e.pos) > sp.range + 5;
      blind = far || !los(eye(e), midOf(u)) ? blind + dt : 0;
      if (blind > .8 || far) { sfx('snuffout', u.pos, 1); if (e === me) ui.banner('', 'The lifeline broke', 1.1); return false; }
      lightLine('ll' + e.id, e.model.tip(v3()), midOf(u), .085 + .02 * Math.sin(T * 9), 1.8 - blind, dt);
    }
    if (Math.random() < dt * 26) { const a = T * 4 + rnd(.6), h = rnd(0, 1.9); mote(u.pos.x + Math.cos(a) * .7, u.pos.y + h, u.pos.z + Math.sin(a) * .7); }
    if (c.own && T > next) { next += .5; giveHeal(e, u, per); }
    return true;
  } });
};
// ---- Shared Burden
HELP.sharedburden = (c, u) => {
  const { sp, e } = c;
  u.st.burden = { u: T + sp.dur, v: Math.min(.7, sp.share * (.85 + .15 * c.rk)), by: e.id };
  sfx('lampchime', u.pos, 1.2, .75);
  for (const w of new Set([u, e])) { bubble(midOf(w), 1.7, EL.lamp.c, .45); shock(w.pos, 1.8, EL.lamp.c, .4); }
  zones.push({ custom: true, step(dt) {
    if (!has(u, 'burden') || u.st.burden.by !== e.id || !alive(u) || e.dead) return false;
    const hurtNow = T - (u.hurtT || -9) < .3;
    if (u !== e && u.pos.distanceTo(e.pos) < 40) line3('sb' + u.id, midOf(e), midOf(u), { w: hurtNow ? .09 : .03, c: '#ff8f6a', g: hurtNow ? 2.4 : .2, f: hurtNow ? 1 : .5, sag: .5, wob: hurtNow ? .16 : .02, n: 18 });
    if (Math.random() < dt * 9) lick(u.pos.x + rnd(-.35, .35), u.pos.y + rnd(.8, 1.5), u.pos.z + rnd(-.35, .35), .16);
    return true;
  } });
};
// ---- Come to the Light
HELP.comelight = (c, u) => {
  const { sp, e } = c, L = Math.max(0, u.pos.distanceTo(e.pos) - 1.9), D = clamp(L / 36, .05, .9), t0 = T;
  sfx('lampchime', u.pos, 1.2, 1.3);
  sfx('zip', u.pos, .9, .8);
  armourUp(c, u, sp.amt * c.pw, sp.amt * c.pw, sp.dur);
  for (const n of ['root', 'grab', 'slow', 'laugh', 'float']) delete u.st[n];
  bubble(midOf(u), 1.8, EL.lamp.c, .35);
  if (u.local) {
    if (u.g) u.pos.y += .15;
    u.g = false;
    u.leap = null;
    const to = v3(e.pos.x - u.pos.x, e.pos.y + .5 - u.pos.y, e.pos.z - u.pos.z);
    to.setLength(L / D);
    u.dash = { u: T + D, v: to, hit: new Set() };
    if (u === me) { ui.banner('', e.name + ' pulled you to the light', 1.3); CAM.jump = 0; }
  }
  u.dashFx = { u: T + D, el: 'lamp' };
  after(D, () => { if (u.local) { u.dash = null; u.vel.multiplyScalar(.12); } });
  zones.push({ custom: true, step(dt) { if (T - t0 > D + .1 || e.dead || !alive(u)) return false; lightLine('cl' + u.id, e.model.tip(v3()), midOf(u), .1, 2.4, dt); return true; } });
};
// ---- Last Candle: hangs over somebody's head until it is needed
const candleGeo = () => lkGeo('lkCn', () => welded([new THREE.CylinderGeometry(.1, .12, .36, 14), new THREE.CylinderGeometry(.2, .16, .05, 18).translate(0, -.2, 0), new THREE.SphereGeometry(.035, 8, 6).scale(1, 2, 1).translate(.1, .08, .02), new THREE.SphereGeometry(.03, 8, 6).scale(1, 2.6, 1).translate(-.07, .05, .08)]));
const waxMat = () => lkMat('lkWx', () => new THREE.MeshStandardMaterial({ color: '#fff0d8', roughness: .55, emissive: '#c86a20', emissiveIntensity: .35 }));
function overhead(c, u, key, dur, make, step) {
  const g = make(), end = T + dur, id = c.e.id;
  addLive(g, dur, (k, dt) => {
    const s = k * dur, p = u.model.root.position;
    g.visible = has(u, key) && Math.abs(u.st[key].u - end) < .3 && alive(u) && !has(u, 'hidden') && !seeFp(u);
    g.position.set(p.x, p.y + 2.35 + Math.sin(T * 2.2) * .05, p.z);
    g.scale.setScalar(easeOut(s * 4) * clamp((dur - s) * 4, .001, 1));
    if (g.visible) step(g, dt, s);
  });
}
HELP.lastcandle = (c, u) => {
  const { sp, e } = c;
  u.st.candle = { u: T + sp.dur, v: c.pw, by: e.id };
  sfx('kindle', u.pos, 1.4);
  sfx('lampchime', u.pos, 1, 1.1);
  shock(u.pos, 1.8, EL.lamp.c, .5);
  overhead(c, u, 'candle', sp.dur, () => { const g = new THREE.Group(), w = new THREE.Mesh(candleGeo(), waxMat()), f = wispMesh(.09); f.position.y = .27; w.castShadow = true; g.add(w, f); g.userData.f = f; return g; }, (g, dt) => { flicker(g.userData.f, .09); g.rotation.y = T; if (Math.random() < dt * 14) mote(g.position.x, g.position.y + .4, g.position.z); });
};
EV.spared = d => {
  const u = ents.get(d[0]);
  if (!u) return;
  const p = midOf(u);
  delete u.st.candle;
  for (const n of ['burn', 'poison', 'bleed', 'venom', 'stun', 'freeze', 'root']) delete u.st[n];
  u.st.safe = { u: T + .9, v: 1 };
  flash(p, EL.lamp.c, 240, .7, 22);
  bubble(p, 3, EL.lamp.c, .5);
  shock(u.pos, 4, EL.lamp.c2, .6);
  sign(v3(p.x, p.y + .6, p.z), 'sun', '#ffd9a0', 1.5, .8, { roll: 0, spin: 1, grow: .6 });
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; lick(p.x + Math.cos(a) * .7, u.pos.y + rnd(0, 1.6), p.z + Math.sin(a) * .7, .5); }
  haWord(u, 'NOT YET!', '#fff0c8', '#4a2a10');
  sfx('spared', p, 1.6);
  if (u === me) { FX.flashA = .35; FX.flashC.set(EL.lamp.c); ui.banner('', 'The candle went out instead of you', 1.6); }
};
// ---- Jar of Fireflies
HELP.fireflies = (c, u) => {
  const { sp, e } = c;
  u.st.flies = { u: T + sp.dur, v: sp.n, k: c.pw, by: e.id };
  const mine = u.st.flies, seed = rnd(9), L = Array.from({ length: sp.n }, () => ({ p: e.model.tip(v3()) }));
  sfx('fireflies', u.pos, 1);
  zones.push({ custom: true, step(dt) {
    if (u.st.flies !== mine || mine.u < T || !alive(u)) return false;
    for (let i = 0; i < mine.v; i++) {
      const a = T * (2.1 + i * .23) + seed + i * 1.571, h = 1.15 + .6 * Math.sin(T * 1.7 + i * 2.3), r = .85 + .15 * Math.sin(T * 3 + i), q = L[i].p;
      q.lerp(_a.set(u.pos.x + Math.cos(a) * r, u.pos.y + h, u.pos.z + Math.sin(a) * r), 1 - Math.exp(-9 * dt));
      if (seeFp(u) && i > 1) continue;
      const g = .6 + .4 * Math.sin(T * 7 + i * 2);
      P(q.x, q.y, q.z, 0, 0, 0, .05, .3 * g, .28 * g, 0, [.78, 1, .32], .7, { hdr: 1.8 });
      P(q.x, q.y, q.z, 0, 0, 0, .05, .07, .07, 14, [1, 1, .7], 1, { hdr: 5 });
      if (Math.random() < dt * 9) P(q.x, q.y, q.z, 0, .1, 0, .6, .06, .01, 14, [.7, 1, .3], .9, { hdr: 2 });
    }
    return true;
  } });
};
EV.flypop = d => {
  const u = ents.get(d[0]);
  if (!u || !u.st.flies) return;
  const p = midOf(u);
  if (--u.st.flies.v <= 0) delete u.st.flies;
  burst(p, 22, { spd: [1, 4], life: [.3, .8], s0: .1, s1: .02, tile: 14, c: [.75, 1, .3], c2: [1, 1, .7], hdr: 3, drag: 2 });
  sign(p, 'star', '#d8ff70', .55, .3, {});
  sfx('flypop', p, .9, rnd(.95, 1.15));
};
// ---- Dim the Lamp
KIND.dimlights = c => {
  const { sp, e } = c;
  sfx('snuffout', e.pos, 1.5);
  shock(e.pos, sp.r, EL.lamp.dk, .7);
  shock(e.pos, sp.r * .8, EL.lamp.c2, .5);
  if (c.own) for (const u of [...matesOf(e), e]) if (u.pos.distanceTo(e.pos) < sp.r && !carrying(u)) sendHelp(c, u);
};
HELP.dimlights = (c, u) => {
  u.st.hidden = { u: T + c.sp.dur * (.85 + .15 * c.rk), v: 1, by: c.e.id };
  const p = v3(u.pos.x, u.pos.y + 1, u.pos.z);
  burst(p, 22, { spd: [.4, 2], rad: .5, life: [.6, 1.4], s0: .6, s1: 1.5, tile: 2, c: [.05, .04, .1], a: .7, add: 0, drag: 2 });
  for (let i = 0; i < 8; i++) mote(p.x + rnd(-.5, .5), p.y + rnd(-.8, .8), p.z + rnd(-.5, .5), 1.6);
};

// ============================================================ ATTACKS
// ---- Nothing in the Dark: the light stays up for a while where it burst
SHOT_END.flare = s => {
  const p = v3(s.p.x, groundY(s.p.x, s.p.z, s.p.y) + 2.6, s.p.z), o = wispMesh(.24), from = s.p.clone(), R = s.sp.splash;
  sfx('flareup', s.p, 1.5);
  flash(s.p, EL.lamp.c, 200, .7, 24);
  bubble(s.p.clone(), R * .8, EL.lamp.c, .45);
  sign(s.p, 'sun', '#ffd9a0', 2.4, .6, { spin: .8, grow: .6 });
  addLive(o, 5, k => {
    const q = easeOut(k * 6);
    o.position.lerpVectors(from, p, q);
    o.position.y += Math.sin(T * 2) * .08;
    flicker(o, .24 * clamp((1 - k) * 6, .001, 1));
    holdLight(o, o.position, EL.lamp.c, 60 * (1 - k), 15);
    if (Math.random() < .3) mote(o.position.x + rnd(-.3, .3), o.position.y, o.position.z + rnd(-.3, .3));
  });
};
// ---- Snuff
GUST_FX.snuff = (c, o, dir) => {
  const { sp } = c;
  sfx('snuffout', o, 1.6, .8);
  for (let i = 0; i < (Q ? 60 : 28); i++) { const d = dir.clone().applyAxisAngle(_c.set(0, 1, 0), rnd(-sp.ang, sp.ang)), s = rnd(.4, 1) * sp.range * 2.4; P(o.x, o.y - .1, o.z, d.x * s, (d.y + rnd(-.1, .16)) * s, d.z * s, rnd(.35, .7), .3, rnd(1, 1.9), i % 4 ? 2 : 11, i % 4 ? [.2, .18, .32] : GHOST, i % 4 ? .4 : .7, { drag: 2.4, add: i % 4 ? .1 : 1, spin: 2 }); }
  burst(o, 26, { spd: [9, 22], dir, spread: .55, life: [.25, .6], s0: .06, s1: .01, tile: 14, c: EL.lamp.l, c2: GHOST, hdr: 3, drag: 1.5 });
};

// ============================================================ MOVEMENT
KIND.toally = (c, o, dir) => {
  const { sp, e } = c;
  if (!c.own) return;
  const u = whoFor(c, o, dir);
  if (!u) { notUsed(c, 'Look at a teammate first'); return; }
  sendHelp(c, u);
};
MOVERS.add('toally');
HELP.sparktospark = (c, u) => {
  const { sp, e } = c, L = Math.max(.1, u.pos.distanceTo(e.pos) - 1.5), D = clamp(L / sp.spd, .06, .95), f = wispMesh(.42);
  sfx('zip', e.pos, 1, 1.2);
  sfx('kindle', e.pos, 1);
  e.dashFx = { u: T + D, el: 'lamp' };
  addLive(f, D + .15, k => { const s = k * (D + .15); f.position.set(e.pos.x, e.pos.y + .95, e.pos.z); f.visible = !seeFp(e); flicker(f, .42 * clamp((D + .15 - s) * 9, .001, 1)); });
  if (e.local && !has(e, 'stun') && !has(e, 'baby') && !has(e, 'freeze')) {
    delete e.st.root;
    if (e.g) e.pos.y += .12;
    e.g = false;
    e.dash = { u: T + D, v: v3(u.pos.x - e.pos.x, u.pos.y + .35 - e.pos.y, u.pos.z - e.pos.z).setLength(L / D), hit: new Set() };
  }
  after(D, () => {
    if (e.local) { e.dash = null; e.vel.multiplyScalar(.12); }   // stop beside them, not past them
    if (e.dead || !alive(u)) return;
    for (const w of [e, u]) { mendFx(sp, w); shock(w.pos, 1.8, EL.lamp.c, .4); if (c.own) giveHeal(e, w, sp.heal * c.pw); }
  });
};
CAST_FX.willowisp = c => {
  const { sp, e } = c, f = wispMesh(.5), D = sp.time + .12, met = new Set();
  sfx('kindle', e.pos, 1.2);
  addLive(f, D, k => { f.position.set(e.pos.x, e.pos.y + .9, e.pos.z); f.visible = !seeFp(e); flicker(f, .5 * clamp((1 - k) * 5, .001, 1)); for (let i = 0; i < 3; i++) lick(e.pos.x + rnd(-.3, .3), e.pos.y + rnd(.2, 1.7), e.pos.z + rnd(-.3, .3), .45); });
  zones.push({ custom: true, u: T + D, step() {
    for (const u of matesOf(e)) if (!met.has(u) && u.pos.distanceTo(e.pos) < 2.2) { met.add(u); mendFx(sp, u); if (c.own) giveHeal(e, u, sp.heal * c.pw); }
    return T < this.u && !e.dead;
  } });
};

// ============================================================ VIGIL
KIND.vigil = c => {
  const { sp, e } = c, r = sp.r * (1 + .05 * (c.rk - 1)), end = T + sp.dur, id = e.id, g = bigLantern(), ring = new THREE.Mesh(lkGeo('lkVr', () => mergeGeometries([new THREE.RingGeometry(.975, 1, 96), new THREE.RingGeometry(.93, .94, 96)]).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: new THREE.Color(EL.lamp.c).multiplyScalar(1.7), transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  let tick = T + .1, blink = T + .5;
  ring.material.own = true;
  ring.renderOrder = 10;
  sfx('vigil', e.pos, 1.8);
  shock(e.pos, r, EL.lamp.c, .8);
  bubble(v3(e.pos.x, e.pos.y + 1, e.pos.z), r, EL.lamp.c, .7);
  const L = addLive(g, sp.dur + .4, (k, dt) => {
    const s = k * (sp.dur + .4), p = e.model.root.position, up = easeOut(s * 1.8), out = clamp((sp.dur + .4 - s) * 3, .001, 1);
    g.position.set(p.x, p.y + 2.2 + up * 2.6 + Math.sin(T * 1.6) * .1, p.z);
    g.rotation.set(Math.sin(T * 1.3) * .1, T * .4, Math.cos(T * 1.1) * .1);
    g.scale.setScalar(2.1 * up * out + .001);
    flicker(g.userData.f, .24);
    holdLight(g, v3(p.x, p.y + 3.8, p.z), EL.lamp.c, 34 * out, r * 1.8);
  }), R2 = addLive(ring, sp.dur + .4, k => { const s = k * (sp.dur + .4); ring.position.set(e.pos.x, groundY(e.pos.x, e.pos.z, e.pos.y) + .1, e.pos.z); ring.rotation.y = T * .2; ring.scale.setScalar(r * easeOut(s * 2.5)); ring.material.opacity = .8 * clamp((sp.dur + .4 - s) * 2, 0, 1); });
  zones.push({ custom: true, step(dt) {
    if (e.dead || T > end) { L.dead = R2.dead = true; sfx('snuffout', e.pos, 1.3); return false; }
    const inside = u => Math.hypot(u.pos.x - e.pos.x, u.pos.z - e.pos.z) < r && Math.abs(u.pos.y - e.pos.y) < 6;
    for (const u of [...matesOf(e), e]) if (inside(u)) u.st.vigil = { u: T + .3, v: 1, by: id };
    FX.darkU = Math.max(FX.darkU || 0, T + .3);   // night falls for everybody
    if (me && me.team !== e.team && !inside(me)) FX.outU = T + .25;   // and enemies outside the light see only a small patch
    if (c.own && T > tick) { tick += .5; for (const u of [...matesOf(e), e]) if (inside(u)) giveHeal(e, u, sp.heal * .5 * c.pw); }
    // the dark means nothing to a computer, so now and then it is made to miss
    if (isHost() && T > blink) { blink = T + 1.4; for (const u of foes(e.team)) if (u.bot && u.local && !inside(u) && Math.random() < .5) u.st.blind = { u: T + .7, v: 1 }; }
    for (let i = 0; i < 3; i++) if (Math.random() < dt * 50) { const a = rnd(6.283), q = Math.sqrt(Math.random()) * r, x = e.pos.x + Math.cos(a) * q, z = e.pos.z + Math.sin(a) * q; mote(x, groundY(x, z, e.pos.y) + rnd(.1, .6), z, 1.8); }
    if (Math.random() < dt * 40) { const a = rnd(6.283); lick(e.pos.x + Math.cos(a) * r, groundY(e.pos.x + Math.cos(a) * r, e.pos.z + Math.sin(a) * r, e.pos.y) + .15, e.pos.z + Math.sin(a) * r, .4); }
    return true;
  } });
};

// ============================================================ RELIGHT
KIND.relight = c => {
  const { sp, e } = c, down = [...ents.values()].filter(u => u.team === e.team && u.dead && u !== e);
  sfx('vigil', e.pos, 1.6, 1.2);
  sfx('spared', e.pos, 1.4);
  shock(e.pos, 9, EL.lamp.c, .8);
  sign(v3(e.pos.x, e.pos.y + 1.6, e.pos.z), 'sun', '#ffd9a0', 2.6, .9, { roll: 0, spin: .7, grow: .5 });
  for (const u of [...matesOf(e), e]) {
    if (u !== e) { const a = e.model.tip(v3()), b = midOf(u); rayMesh(a, b, .16, 'lamp', .7); }
    healFx(u);
    mendFx(sp, u);
    if (c.own) giveHeal(e, u, sp.heal * c.pw);
  }
  if (!isHost() || MS.ph !== 'fight') return;
  down.forEach((u, i) => {
    // beside the keeper if there is floor there, otherwise on the very same spot
    let p = e.pos.clone();
    for (let k = 0; k < 8; k++) { const a = e.yaw + 1.2 + (i * 2.4 + k * .785), x = e.pos.x + Math.sin(a) * 1.7, z = e.pos.z + Math.cos(a) * 1.7, g = groundAt(x, z, e.pos.y + 1, .3); if (Math.abs(g - e.pos.y) < 1 && ray(v3(e.pos.x, e.pos.y + 1, e.pos.z), v3(x, e.pos.y + 1, z), .4) >= 1) { p = v3(x, g, z); break; } }
    bcast('spawn', [u.id, r2(p.x), r2(p.y), r2(p.z), r2(e.yaw), u.peer !== NET.id && !u.bot ? u.wantHp || BASE_HP : maxHpOf(u.build), 0]);
    u.hp = u.maxHp * sp.back;
    aided(u, e.id);
    owe(e.id, 40);
    bcast('relit', [u.id]);
  });
};
SHAPE.relit = [0];
FROM_HOST.add('relit');
EV.relit = d => {
  const u = ents.get(d[0]);
  if (!u) return;
  const p = u.pos;
  u.st.safe = { u: T + 2, v: 1 };
  flash(v3(p.x, p.y + 1, p.z), EL.lamp.c, 160, .7, 16);
  for (let i = 0; i < 30; i++) lick(p.x + rnd(-.5, .5), p.y + rnd(0, 2), p.z + rnd(-.5, .5), .5);
  shock(p, 3, EL.lamp.c2, .5);
  if (u === me) ui.banner('', 'You were called back', 1.6);
};

// ============================================================ THE REST
RINGS.lamp = { flow: [.02, '#ffb45a', '#9fe8ff', .05, 0], look: 'menuwisp', n: 7, s: 1 };
addLayers({
  lamp_c: [['n', .18, 'bandpass', 500, 1500, 1.4, .7], ['o', .3, 'sine', 523, 784, 0, .2], ['o', .26, 'triangle', 1046, 1040, 0, .06, .03]],
  lamp_i: [['n', .22, 'lowpass', 1500, 220, 1.1, .9], ['o', .34, 'triangle', 784, 780, 0, .16], ['o', .16, 'sine', 190, 64, 0, .6]],
  kindle: [['n', .34, 'bandpass', 420, 2200, 1.3, .9], ['o', .5, 'sine', 659, 988, 0, .24, .04], ['o', .5, 'sine', 988, 1318, 0, .14, .12]],
  lampchime: [['o', 1.1, 'sine', 784, 782, 0, .3], ['o', .9, 'sine', 1175, 1172, 0, .2, .07], ['o', .8, 'triangle', 1568, 1565, 0, .07, .14]],
  snuffout: [['n', .5, 'lowpass', 2400, 160, .9, 1.1], ['o', .4, 'sine', 440, 110, 0, .3]],
  flareup: [['n', .7, 'bandpass', 700, 4600, 1.2, 1.1], ['o', .6, 'sine', 440, 1320, 0, .3], ['o', .3, 'sine', 120, 50, 0, .9]],
  fireflies: [0, 1, 2, 3, 4].map(i => ['o', .22, 'sine', 1400 + i * 210, 1800 + i * 190, 0, .16, i * .07]),
  flypop: [['o', .18, 'sine', 1300, 2400, 0, .3], ['n', .08, 'highpass', 3000, 5000, 1, .4]],
  spared: [['o', 1.4, 'sine', 523, 523, 0, .34], ['o', 1.4, 'sine', 659, 659, 0, .28, .06], ['o', 1.4, 'sine', 784, 784, 0, .26, .12], ['o', 1.2, 'triangle', 1046, 1046, 0, .12, .18], ['n', .6, 'bandpass', 500, 3400, 1, .9]],
  vigil: [['o', 2, 'sine', 131, 131, 0, .6], ['o', 2, 'sine', 196, 196, 0, .45, .05], ['o', 1.8, 'triangle', 392, 392, 0, .2, .15], ['o', 1.6, 'sine', 784, 784, 0, .16, .3], ['n', 1.2, 'lowpass', 900, 200, 1, .7]]
}, { kindle: -16, lampchime: -16.5, snuffout: -15, flareup: -12, fireflies: -19, flypop: -18, spared: -10.5, vigil: -10.5 });
