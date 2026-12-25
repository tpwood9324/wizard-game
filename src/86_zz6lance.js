// ============================================================ THE DRAGOON: a very long spear, a dragon that lives in it, and a dislike of the ground
const emberP = (x, y, z, v = 1) => P(x, y, z, rnd(-.8, .8) * v, rnd(.4, 2) * v, rnd(-.8, .8) * v, rnd(.35, .8), rnd(.3, .6), .06, 3, Math.random() < .65 ? EL.drake.l : EL.drake.l2, .85, { hdr: 2, spin: 2 });
TRAIL.drake = (x, y, z, v, big) => { P(x, y, z, rnd(-.4, .4), rnd(.1, .9), rnd(-.4, .4), rnd(.2, .45), .22 * big, .04, 3, EL.drake.l, .85, { hdr: 2.1, spin: 2 }); if (Math.random() < .3) P(x, y, z, rnd(-1, 1), rnd(0, 1.5), rnd(-1, 1), .6, .04, .01, 14, EL.drake.l2, 1, { hdr: 4 }); };
IMPACT.drake = (p, s) => {
  burst(p, 16 * s, { spd: [5, 15 * s], life: [.12, .34], s0: .055, s1: .01, tile: 1, c: EL.drake.l2, c2: EL.drake.l, hdr: 5, str: .16, drag: 3, grav: 5 });
  burst(p, 8 * s, { spd: [1, 4 * s], life: [.25, .55], s0: .5 * s, s1: .08, tile: 3, c: EL.drake.l, c2: EL.drake.l2, hdr: 2, drag: 3, up: 1, spin: 1 });
};
DECALS.drake = (g, blot, cracks) => { blot('#140807', 34, 66, 30); cracks('#0a0403', 9, 5); cracks('#ff7a3a', 6, 2); };
FISSURE_FX.drake = (q, g) => { for (let i = 0; i < 5; i++) emberP(q.x + rnd(-.5, .5), g + .1, q.z + rnd(-.5, .5), 2); };
// the gleam a stab leaves behind: a long thin diamond of light
function gleam(a, d, L, w, col, dur = .2) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(2.4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  m.own = true;
  const o = new THREE.Mesh(lkGeo('dgnGl', () => new THREE.OctahedronGeometry(1, 0).scale(1, 1, 1)), m);
  o.position.copy(a).addScaledVector(d, L * .5);
  o.lookAt(_a.copy(o.position).add(d));
  o.renderOrder = 15;
  addLive(o, dur, k => { o.scale.set(w * (1 - k), w * (1 - k), L * .5 * (.7 + .3 * k)); m.opacity = (1 - k) * .75; });
}
// the end of the spear is the dangerous part
function tipBonus(c, u, L, range) {
  if (!c.sp.tip || L < range * .6) return null;
  const q = midOf(u);
  burst(q, 2, { spd: [0, .2], life: [.16, .24], s0: 1.2, s1: .1, tile: 9, c: EL.drake.l2, hdr: 3.2 });
  if (c.e === me) sfx('spearring', q, .7, 1.1);
  return { k: 1 + c.sp.tip };
}
// Stabs so fast that they fill a cone. FAN is where each one goes, sideways and up, over and over. What is hit is decided by the cone, not by the single stab
const FAN = [[-.05, .02], [.24, .1], [-.2, -.09], [.08, -.13], [-.27, .1], [.17, -.02], [-.08, .15]];
const FLURRY_BEAT = .14;   // seconds for one stab, there and back
// a burning copy of the spearhead that shoots out along the stab, so the whole cone looks full of points
function ghostTip(a, d, L, pale) {
  const o = new THREE.Mesh(lkGeo('dgnTip', () => new THREE.ConeGeometry(.13, 1.5, 4).scale(1, 1, .45).rotateX(Math.PI / 2)), lkMat('dgnTip' + pale, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(pale ? '#ffb45a' : '#ff5a1e').multiplyScalar(1.8), transparent: true, opacity: .85, depthWrite: false })));
  o.renderOrder = 15;
  o.position.copy(a).addScaledVector(d, 2.5);
  o.lookAt(_a.copy(o.position).add(d));
  addLive(o, .2, k => { const s = k < .4 ? 1 : (1 - k) / .6; o.position.copy(a).addScaledVector(d, lerp(2.5, L - .75, easeOut(Math.min(1, k * 2.2)))); o.scale.set(s + .001, s + .001, .5 + s * .5); });
}
const flurrying = e => T - (e.flurT || -9) < .3;
KIND.flurry = (c, o, dir) => {
  const { sp, e } = c, A = e.model.A, n = e.flurN = ((e.flurN || 0) + 1) % FAN.length, side = v3(dir.z, 0, -dir.x).normalize(), L = sp.range * (1 + .03 * (c.rk - 1));
  if (!flurrying(e)) A.flurT0 = T;
  e.flurT = T;
  setAct(e, 'flurry', .4, n);
  sfx('swish', e.pos, .4, 1.5 + (n % 3) * .18);
  if (e === me) FX.kick = Math.min(FX.kick, .06);
  const d = dir.clone().addScaledVector(side, FAN[n][0]);
  d.y += FAN[n][1];
  d.normalize();
  after(.04, () => {
    if (e.dead) return;
    const a = v3(e.pos.x, e.pos.y + 1.2, e.pos.z);
    ghostTip(a.clone(), d, L, n % 2);
    gleam(a.clone().addScaledVector(d, 1.5), d, L - 1.5, .13 * seen(e), n % 2 ? EL.drake.c2 : EL.drake.c, .2);
    const q = a.addScaledVector(d, L - .6);
    emberP(q.x, q.y, q.z, .6);
  });
  // no shove at all: at seven hits a second even a small one would hold them still
  strike(c, dir, { delay: .05, kb: 0, up: 0, size: .4, shake: .07, loud: .4, pitch: 1.3 + (n % 3) * .12, each: (u, D, R) => D > R * .62 ? { k: 1 + sp.tip } : null });
};
KIND.spearsweep = (c, o, dir) => {
  const { sp, e } = c, n = e.sweepN = e.sweepN ? 0 : 1, at = v3(e.pos.x, e.pos.y + 1.1, e.pos.z).addScaledVector(dir, .5);
  setAct(e, 'sweep', .55, n);
  sfx('swish', e.pos, 1, .75);
  after(.08, () => { if (e.dead) return; at.set(e.pos.x, e.pos.y + 1.1, e.pos.z).addScaledVector(dir, .3); sweep(at, dir, sp.range * 1.02, n ? -.08 : .08, n ? 1 : -1, .26, EL.drake.c, .75 * seen(e)); sweep(at, dir, sp.range * .86, n ? -.08 : .08, n ? 1 : -1, .22, EL.drake.c2, .28 * seen(e)); });
  strike(c, dir, { delay: .14, kb: sp.kb, up: 1.6, size: .9, shake: .25, each: (u, D, R) => tipBonus(c, u, D, R) });
};
CAST_FX.javelin = c => { setAct(c.e, 'throw', .6); sfx('swish', c.e.pos, .8, 1.2); };
CAST_FX.pinspear = c => { setAct(c.e, 'throw', .7); sfx('swish', c.e.pos, 1.1, .8); };
// a thrown spear stays where it landed for a while
const stuckSpear = (s, nrm) => {
  if (!nrm) return;
  const o = LOOK[s.sp.look](), d = s.v.clone().normalize();
  o.position.copy(s.p).addScaledVector(d, -.35);
  o.lookAt(_a.copy(o.position).add(d));
  sfx('arrowhit', s.p, .9, .7);
  addLive(o, 3, k => { o.scale.setScalar(k > .85 ? Math.max(.001, (1 - k) * 6.6) : 1); });
};
SHOT_END.javelin = stuckSpear;
SHOT_END.pinspear = (s, nrm) => { stuckSpear(s, nrm); shock(s.p, 2, EL.drake.c, .35, false); sfx('spearring', s.p, .8, .8); };

// ---- HOLDING A LEAP. Dragon Dive and Dragonfall hang in the air for as long as the key is held, while the mark on the floor follows the crosshair.
// Letting go commits to the mark. A quick tap never hangs at all. Whoever leaps decides, and tells everybody else where the mark is
const HANG_MAX = 3, WYRM_UP = .5;   // the longest anyone can stay up there, and how long the ultimate takes to climb
function holdLeap(c, t, ready, ult) {
  const { sp, e } = c;
  dropLeap(e);
  e.poise = { c, ult, at: T + ready, u: T + ready + HANG_MAX, from: e.pos.clone(), spot: t.clone(), show: t.clone(), look: null, yaw: 0, pitch: 0, sent: T, told: false, mark: groundZone(t, sp.r * (ult ? 1 : .9), 'drake', ready + HANG_MAX + 2), key: Object.keys(SLOTS).find(k => e.build.slots && e.build.slots[k] === sp.id) };
}
function dropLeap(e) { if (e.poise) { e.poise.mark.dead = true; e.poise = null; } }
ON_CLEAR.push(() => { for (const e of ents.values()) dropLeap(e); });
const stillHeld = k => !!playing() && (!!INPUT.keys[k] || (k === 'pri' && INPUT.fire) || [...TOUCH.look.values()].some(o => o.k === k));
// the piece of floor under what the crosshair is on, no further than the leap can reach. Null over open sky
function leapSpot(P, q) {
  const dx = q.x - P.from.x, dz = q.z - P.from.z, k = Math.min(1, 32 / (Math.hypot(dx, dz) || 1)), x = P.from.x + dx * k, z = P.from.z + dz * k;
  let g = groundAt(x, z, q.y + 1.2, .2);
  if (g < -5) g = groundAt(x, z, 30, .2);
  return g < -5 ? null : v3(x, g, z);
}
// The leap carries the camera up with it. The view is turned to keep the crosshair on the mark, and whatever the mouse does on top of that moves the mark
function steerLeap(P) {
  if (!P.look) { P.look = aim().t.clone(); P.yaw = CAM.yaw; P.pitch = CAM.pitch; }
  const dy = angDiff(P.yaw, CAM.yaw), dp = CAM.pitch - P.pitch, v = _a.copy(P.look).sub(camera.position), L = v.length();
  if (L > 1) { CAM.yaw = Math.atan2(v.x, v.z) + dy; CAM.pitch = clamp(Math.asin(clamp(v.y / L, -1, 1)) + dp, -1.35, 1.35); }
  if (Math.abs(dy) + Math.abs(dp) > 1e-5) { P.look.copy(aim().t); const q = leapSpot(P, P.look); if (q) P.spot.copy(q); }
  P.yaw = CAM.yaw;
  P.pitch = CAM.pitch;
}
const tellLeap = (e, P, what) => { P.sent = T; bcast('spot', [e.id, r2(P.spot.x), r2(P.spot.y), r2(P.spot.z), what]); };   // what: 0 the mark has moved, 1 down, 2 knocked out of it
OWN.add('spot');
SHAPE.spot = [0, 1, 2, 3, 4];
EV.spot = d => {
  const e = ents.get(d[0]), P = e && e.poise;
  if (!P) return;
  P.spot.set(d[1], d[2], d[3]);
  if (!d[4]) return;
  dropLeap(e);
  if (d[4] === 1) (P.ult ? startFall : startDive)(P.c, P.spot.clone());
};
EACH_FRAME.push(dt => {
  for (const e of ents.values()) {
    const P = e.poise;
    if (!P) continue;
    if (e.dead || T > P.u + 1.5) { dropLeap(e); continue; }
    if (e.local) P.show.copy(P.spot); else P.show.lerp(P.spot, 1 - Math.exp(-16 * dt));
    P.mark.o.position.set(P.show.x, P.show.y + .09, P.show.z);
    if (!e.local || REPLAY.on) continue;
    if (!P.ult && (has(e, 'stun') || has(e, 'freeze') || has(e, 'grab') || has(e, 'float') || has(e, 'roll') || has(e, 'baby'))) { tellLeap(e, P, 2); continue; }
    const mine = e === me && !e.bot;
    if (mine) steerLeap(P);
    if (T >= P.at && (!mine || !stillHeld(P.key) || T > P.u)) { tellLeap(e, P, 1); continue; }
    if (mine && !P.told && T > P.at + .15) { P.told = true; ui.banner('', 'Aim the mark, then let go', 1.4); }
    if (T > P.sent + .1) tellLeap(e, P, 0);
  }
});
// only on the machine that moves them: held up in the air. Returns true while it is
function stepHang(e, dt) {
  const P = e.poise;
  if (!P || P.ult || T < P.at) return false;
  e.dash = null;
  e.g = false;
  e.vel.multiplyScalar(Math.exp(-9 * dt));
  e.pos.addScaledVector(e.vel, dt);
  pushOut(e.pos, PR, e.pos.y + STEP, e.pos.y + PH);
  return true;
}

// ---- Dragon Dive. From the ground it is a jump and then a dive, from the air only the dive
KIND.dive = (c, o, dir, t) => {
  const { sp, e } = c, low = e.g || e.pos.y - groundY(e.pos.x, e.pos.z, e.pos.y) < 1.2, go = low ? .42 : .04, f = flatDir(v3(t.x - e.pos.x, 0, t.z - e.pos.z)), far = Math.min(e.bot ? 9 : 4, Math.hypot(t.x - e.pos.x, t.z - e.pos.z) * .6);
  sfx('dodge', e.pos, 1.1);
  setAct(e, 'aloft', go + HANG_MAX + .5);
  holdLeap(c, t, go);
  if (!low) return;
  shock(e.pos, 2.4, EL.drake.c, .35);
  debris(e.pos, 7, 6, .14, '#8a7458');
  if (c.own) { e.dash = null; e.leap = null; e.vel.set(f.x * far, 14.5, f.z * far); e.g = false; e.gT = -9; e.jumps = 0; }
};
function startDive(c, t) {
  const { sp, e } = c;
  if (e.dead) return;
  setAct(e, 'dive', .9);
  sfx('swish', e.pos, 1.3, .6);
  groundZone(t, sp.r * .9, 'drake', .5);
  e.divingU = T + 1.4;
  if (!c.own || REPLAY.on) return;
  const to = v3(t.x, t.y, t.z).sub(e.pos), y0 = e.pos.y;
  if (to.y > -1) to.y = -1;
  e.dash = { u: T + 1.4, v: to.normalize().multiplyScalar(37), hit: new Set() };
  e.dive = { c, y0, u: T + 1.4 };
  e.g = false;
}
// only on the machine that moves them: has the dive reached the floor?
function landDive(e) {
  const d = e.dive;
  if (!d) return;
  if (!e.dash || has(e, 'grab') || T > d.u) { e.dive = null; e.dash = null; return; }
  if (!e.g && e.pos.y - groundAt(e.pos.x, e.pos.z, e.pos.y + STEP) > .12) return;
  e.dive = null;
  e.dash = null;
  e.vel.set(0, 0, 0);
  const deep = clamp((d.y0 - e.pos.y - 2) / 12, 0, 1);   // the further the fall, the harder it lands
  boomAt(e, Object.assign({}, d.c, { pw: d.c.pw * (1 + deep * .7) }));
}
// what the landing looks like, everywhere
const BOOM_FX = {};
BOOM_FX.dragondive = (c, p) => {
  setAct(c.e, 'plant', .5);
  c.e.divingU = 0;
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; emberP(p.x + Math.cos(a) * 1.4, p.y + .15, p.z + Math.sin(a) * 1.4, 2.6); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .3; spike(v3(p.x + Math.cos(a) * 1.9, p.y, p.z + Math.sin(a) * 1.9), rnd(.6, 1.2), 'earth', .02, .9, a); }
  debris(p, 16, 9, .2, '#8a6a58');
  gleam(v3(p.x, p.y + 6, p.z), v3(0, -1, 0), 6, .35, EL.drake.c2, .3);
};
KIND.skewer = (c, o, dir) => { const f = v3(dir.x, clamp(dir.y, -.1, .25), dir.z).normalize(); setAct(c.e, 'level', c.sp.time + .2); KIND.dash(c, o, f); sfx('swish', c.e.pos, 1.2, .7); };

KIND.breathcone = (c, o, dir) => {
  const { sp, e } = c, tip = e.model.root.visible ? e.model.tip(v3()) : o.clone(), el = EL.drake;
  setAct(e, 'level', .75);
  sfx('dragonroar', o, 1.1, 1.15);
  sfx('fire_i', o, .9, .8);
  flash(o.clone().addScaledVector(dir, 3), el.c, 80, .5, 18);
  wave(o.clone().addScaledVector(dir, 2), .8, .4);
  for (let w = 0; w < 4; w++) after(w * .07, () => {
    if (e.dead) return;
    for (let i = 0; i < (Q ? 26 : 12); i++) { const a = rnd(-sp.ang, sp.ang), s = rnd(.35, 1) * sp.range * 2.4, d = dir.clone().applyAxisAngle(_c.set(0, 1, 0), a); d.y += rnd(-.14, .2); P(tip.x, tip.y, tip.z, d.x * s, d.y * s, d.z * s, rnd(.35, .7), .2, rnd(.9, 1.8), 3, Math.random() < .65 ? el.l : el.l2, .5, { hdr: 1.6, drag: 2.3, spin: 2 }); }
    burst(tip, 12, { spd: [9, 24], dir, spread: sp.ang * .8, life: [.3, .7], s0: .05, s1: .01, tile: 14, c: el.l2, hdr: 4, drag: 1.5, grav: 4 });
  });
  for (let i = 1; i < 4; i++) decal(v3(o.x + dir.x * i * 2.2, groundY(o.x + dir.x * i * 2.2, o.z + dir.z * i * 2.2, e.pos.y), o.z + dir.z * i * 2.2), 1 + i * .4, 'drake', 8);
  if (c.own) for (const u of foes(e.team)) { const q = midOf(u), v = q.clone().sub(o), L = v.length(); if (L < sp.range + .5 && (L < 1.6 || v.normalize().dot(dir) > Math.cos(sp.ang)) && exposed(o, u, q)) ctxHurt(c, u, sp.dmg, { kb: flatDir(dir).multiplyScalar(sp.kb).setY(3), st: sp.st }); }
};

// ---- Field of Spears: they come up point first
const fieldSpear = () => lkGeo('dgnFs', () => fuse([new THREE.CylinderGeometry(.035, .04, 1.9, 7).translate(0, .95, 0), new THREE.OctahedronGeometry(.13).scale(.7, 3, .35).translate(0, 2.15, 0), new THREE.TorusGeometry(.07, .025, 6, 12).rotateX(Math.PI / 2).translate(0, 1.82, 0)]));
KIND.spearfield = (c, o, dir, t, R) => {
  const { sp, e } = c, r = sp.r * (1 + .07 * (c.rk - 1)), n = 22, im = new THREE.InstancedMesh(fieldSpear(), lkMat('dgnFm', () => gm('#ff6a3a', .7, { color: '#c9b08a', metalness: .7, roughness: .3 })), n), L = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), D = sp.delay + 1.5, up = v3();
  setAct(e, 'plant', .8);
  sfx('spearring', e.pos, 1, .6);
  for (let i = 0; i < n; i++) { const a = i * 2.39996, d = Math.sqrt((i + .5) / n) * r, x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d; up.set(Math.cos(a) * .3 * d / r + (R() - .5) * .16, 1, Math.sin(a) * .3 * d / r + (R() - .5) * .16).normalize(); L.push({ p: v3(x, groundY(x, z, t.y + 1), z), q: new THREE.Quaternion().setFromUnitVectors(UPV0, up), at: sp.delay + d / r * .1, h: .8 + R() * .5 }); }
  im.frustumCulled = false;
  im.castShadow = true;
  groundZone(t, r, 'drake', sp.delay + .2);
  runeCircle(t, EL.drake.c, r, sp.delay + .3);
  addLive(im, D, k => {
    const s = k * D;
    L.forEach((A, i) => { const k1 = easeOut((s - A.at) * 9), out = clamp((s - D + .4) / .4, 0, 1), y = -2.6 * A.h * (1 - k1 + out * out); im.setMatrixAt(i, m.compose(_a.set(A.p.x, A.p.y + y - .15, A.p.z), A.q, _s.set(1, A.h, 1))); });
    im.instanceMatrix.needsUpdate = true;
  }, () => im.dispose());
  after(sp.delay, () => {
    sfx('drake_i', t, 1.4); sfx('wall', t, 1, 1.3); shakeAt(t, .5);
    shock(t, r * 1.1, EL.drake.c, .45);
    debris(t, 16, 8, .2, '#8a7458');
    decal(t, r * .9, 'drake', 10);
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), d = Math.sqrt(Math.random()) * r; emberP(t.x + Math.cos(a) * d, t.y + .2, t.z + Math.sin(a) * d, 2.4); }
    inRadius(c, t, r, u => { fxImpact('drake', midOf(u), 1); ctxHurt(c, u, sp.dmg, { kb: v3(0, sp.launch, 0) }); });
  });
};

// ============================================================ SPEAR SPIN: nothing that flies gets past it
const TWIRL_R = 1.75, TWIRL_AT = .95;   // how wide the spinning spear is, and how far in front
KIND.spearspin = c => {
  const { sp, e } = c, D = sp.dur * (1 + .12 * (c.rk - 1));
  setAct(e, 'spin', D);
  e.st.twirl = { u: T + D, v: 1 };
  sfx('spearring', e.pos, .8, 1.3);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, a: { value: 0 }, c: { value: new THREE.Color(EL.drake.c) }, c2: { value: new THREE.Color(EL.drake.c2) } }, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t,a;uniform vec3 c,c2;void main(){float d=length(u);if(d>1.)discard;float an=atan(u.y,u.x)-t;float w=fract(an/3.14159);float k=pow(w,2.2);float rim=smoothstep(.9,.97,d)*smoothstep(1.,.985,d);vec3 o=c*(k*.5*smoothstep(.05,.5,d)+.05)+c2*(rim*(.5+k)+pow(w,14.)*.8*d);gl_FragColor=vec4(o*a,1.);}' }), o = new THREE.Mesh(lkGeo('dgnDi', () => new THREE.CircleGeometry(1, 40)), m);
  m.own = true;
  o.renderOrder = 14;
  let whoosh = 0;
  addLive(o, D, (k, dt) => {
    const on = has(e, 'twirl') && !e.dead, f = v3(Math.sin(e.yaw), 0, Math.cos(e.yaw));
    o.visible = on;
    if (!on) return;
    o.position.set(e.pos.x + f.x * TWIRL_AT, e.pos.y + 1.2, e.pos.z + f.z * TWIRL_AT);
    o.rotation.set(0, e.yaw, 0);
    o.scale.setScalar(TWIRL_R * Math.min(1, k * D * 7));
    m.uniforms.t.value = T * 26;
    m.uniforms.a.value = Math.min(1, k * D * 6) * Math.min(1, (1 - k) * D * 5) * (seeFp(e) ? .4 : 1);
    if (T > whoosh) { whoosh = T + .22; sfx('swish', e.pos, .55, rnd(.9, 1.05)); }
    if (dt && Math.random() < dt * 40) { const a = rnd(6.28), q = TWIRL_R; P(o.position.x + Math.cos(a) * q * f.z, o.position.y + Math.sin(a) * q, o.position.z - Math.cos(a) * q * f.x, -Math.sin(a) * 5 * f.z, Math.cos(a) * 5, Math.sin(a) * 5 * f.x, .22, .05, .01, 1, EL.drake.l2, 1, { hdr: 4, str: .12 }); }
  });
};
// true when a flying spell on its way from a to b meets somebody's spinning spear. b is moved to where it was stopped
function spearStops(s, a, b) {
  for (const e of ents.values()) {
    if (e.team === s.team || e.dead || !has(e, 'twirl')) continue;
    const fx = Math.sin(e.yaw), fz = Math.cos(e.yaw), cx = e.pos.x + fx * TWIRL_AT, cy = e.pos.y + 1.15, cz = e.pos.z + fz * TWIRL_AT;
    const side = p => (p.x - cx) * fx + (p.z - cz) * fz, m = side(a), n = side(b), thick = s.sp.r * .5 + .15;
    if (m < -.6 || n > thick) continue;   // behind the spear already, or not there yet
    const k = m > n ? clamp((m - thick) / (m - n), 0, 1) : 0, x = lerp(a.x, b.x, k) - cx, y = lerp(a.y, b.y, k) - cy, z = lerp(a.z, b.z, k) - cz;
    if (Math.hypot(x * fz - z * fx, y) > TWIRL_R + s.sp.r) continue;
    b.lerpVectors(a, b, k);
    const v = s.v.clone().normalize();
    burst(b, 20, { spd: [4, 13], life: [.15, .4], s0: .06, s1: .01, tile: 1, c: EL.drake.l2, c2: EL[s.sp.el].l, hdr: 5, str: .14, drag: 2, grav: 6 });
    burst(b, 1, { spd: [0, 0], life: [.14, .18], s0: .5, s1: 1.7, tile: 9, c: EL.drake.l2, hdr: 3 });
    soundRing(b, v.multiplyScalar(-1), .7, EL.drake.c2, .25);
    sfx('spearring', b, .9, rnd(1, 1.35));
    if (e === me) { if (save.shake) FX.shake = Math.max(FX.shake, .18); if (T > (e.spunT || 0)) { e.spunT = T + .8; ui.banner('', 'Blocked', .6, 1); } }
    return true;
  }
  return false;
}
// host only. Some things that fly are not kept with the other shots, and a guest's picture of who faces where can be a moment old, so the host has the last word
const FLIES = new Set(['bolt', 'orb', 'vault', 'flock', 'everyword', 'howlblast']);
const spunAway = (u, by, sp) => !u.minion && (!!has(u, 'aloft') || (!!has(u, 'twirl') && by && FLIES.has(sp.kind) && facing(u, by.pos, .1)));

// ---- moving about
KIND.polevault = (c, o, dir) => {
  const { e } = c, f = flatDir(dir);
  setAct(e, 'vault', .75);
  sfx('dodge', e.pos, 1.1); sfx('spearring', e.pos, .6, .7);
  shock(v3(e.pos.x + f.x * 1.1, e.pos.y, e.pos.z + f.z * 1.1), 1.8, EL.drake.c, .35);
  debris(e.pos, 5, 5, .12, '#8a7458');
  e.dashFx = { u: T + .3, el: 'drake' };
  if (c.own) { e.dash = null; e.leap = null; e.vel.set(f.x * 13.5, 11.8, f.z * 13.5); e.g = false; e.gT = -9; e.jumps = 0; e.kbT = T + .45; }
};
KIND.wyvernleap = c => {
  const { sp, e } = c, p = e.pos.clone();
  setAct(e, 'aloft', .8);
  sfx('flap', p, 1.6, .7); sfx('dodge', p, 1.2);
  shock(p, 3.4, EL.drake.c, .5); shock(p, 2, EL.drake.c2, .35);
  burst(v3(p.x, p.y + .3, p.z), 34, { spd: [2, 6], up: 11, life: [.3, .8], s0: .5, s1: .08, tile: 3, c: EL.drake.l, c2: EL.drake.l2, hdr: 2, drag: 2 });
  e.st.light = { u: T + sp.dur * (.85 + .15 * c.rk), v: sp.val };
  if (c.own) { e.dash = null; e.leap = null; e.vel.set(e.vel.x * .4, 13.6, e.vel.z * .4); e.g = false; e.gT = -9; e.jumps = 0; }
};

// ============================================================ DRAGONFALL: up, out of sight, and down with company
// a dragon flying along path(seconds, out) for end seconds. up: which way the part of it that has not set off yet trails, 1 above and -1 below
function wyrmAlong(path, end, up, each) {
  const W1 = makeWyrm(24), N = 90, P1 = [], far = [0];
  // the path measured in metres, so its body keeps its length however fast the head goes
  for (let i = 0; i <= N; i++) { P1.push(path(i / N * end, v3())); if (i) far.push(far[i - 1] + P1[i].distanceTo(P1[i - 1])); }
  const atM = (d, out) => {
    if (d <= 0) return out.set(P1[0].x, P1[0].y - d * up, P1[0].z);
    let a = 0, b = N;
    while (b - a > 1) { const m = (a + b) >> 1; if (far[m] > d) b = m; else a = m; }
    return out.lerpVectors(P1[a], P1[b], clamp((d - far[a]) / Math.max(.001, far[b] - far[a]), 0, 1));
  };
  addLive(W1.root, end, k => {
    const i = Math.min(N - 1, Math.floor(k * N)), head = lerp(far[i], far[i + 1], k * N - i);
    W1.lay((u, out) => atM(head - u, out), .85, .9);
    if (each) each(k * end, W1.head.position, W1.root);
  }, () => W1.dispose());
}
KIND.dragonfall = (c, o, dir, t) => {
  const { sp, e } = c, p0 = v3(e.pos.x, e.pos.y, e.pos.z);
  setAct(e, 'aloft', WYRM_UP + HANG_MAX + 1);
  e.st.aloft = { u: T + WYRM_UP + HANG_MAX + 2, v: 1, t0: T, y0: e.pos.y };
  sfx('dragonroar', p0, 1.3, .9);
  shock(p0, 5, EL.drake.c, .6); debris(p0, 16, 9, .2, '#8a7458'); fxImpact('drake', v3(p0.x, p0.y + .6, p0.z), 2, true);
  if (c.own) { e.dash = null; e.leap = null; e.g = false; }
  wyrmAlong((s, out) => { const k = s / WYRM_UP; return out.set(p0.x + Math.cos(k * 7) * 1.2, p0.y + (k < 1 ? k * k * 46 : 46 + (k - 1) * 92), p0.z + Math.sin(k * 7) * 1.2); }, WYRM_UP + .3, -1);
  holdLeap(c, t, WYRM_UP, true);
};
// the mark is set: down they come. Everybody under it has this long to get out
function startFall(c, t) {
  const { sp, e } = c, D = sp.delay - WYRM_UP, r = sp.r * (1 + .05 * (c.rk - 1)), h = v3(e.pos.x, Math.max(e.pos.y, t.y + 30), e.pos.z);
  if (e.dead) return;
  setAct(e, 'dive', D + .2);
  e.st.aloft = Object.assign(e.st.aloft || { v: 1, y0: e.pos.y }, { u: T + D + .3, fall: { t0: T, D, from: h, to: t.clone() } });
  groundZone(t, sp.r, 'drake', D);
  runeCircle(t, EL.drake.c, sp.r, D + .2);
  sfx('incoming', t, 1.4, 1.2);
  wyrmAlong((s, out) => { const k = clamp(s / D, 0, 1.15), w = 3.4 * (1 - k) + .4, a = k * 9; return out.set(lerp(h.x, t.x, Math.min(1, k)) + Math.cos(a) * w, Math.max(t.y - 14, lerp(h.y + 2, t.y, k * k)), lerp(h.z, t.z, Math.min(1, k)) + Math.sin(a) * w); }, D + .45, 1,
    (s, q, root) => { if (s >= D) return; for (let i = 0; i < 3; i++) emberP(q.x + rnd(-1, 1), q.y + rnd(-1, 1), q.z + rnd(-1, 1), 1.5); holdLight(root, q, EL.drake.c, 160, 34); shakeAt(t, .012, 40); });
  after(D, () => {
    if (e.dead) return;
    delete e.st.aloft;
    const p = v3(t.x, t.y, t.z), q = v3(p.x, p.y + .7, p.z);
    if (c.own && !REPLAY.on) { e.pos.copy(p); e.vel.set(0, 0, 0); e.g = true; e.buf.length = 0; if (e === me) CAM.jump = 1; }
    setAct(e, 'plant', .8);
    sfx('boom', p, 1.7); sfx('drake_i', p, 1.6); sfx('dragonroar', p, 1.2, .75);
    shock(p, r * 1.5, EL.drake.c, .8); shock(p, r, EL.drake.c2, .5); bubble(q, r * .9, EL.drake.c, .5); wave(q, 2.2, .8);
    fxImpact('drake', q, 3, false); decal(p, r, 'drake', 18); shakeAt(p, 1.2, 60);
    flash(v3(p.x, p.y + 3, p.z), EL.drake.c, 340, .8, 40);
    for (let i = 0; i < 3; i++) debris(q, 14, 10, .28, '#8a6a58');
    burst(q, 60, { spd: [4, 17], life: [.4, 1], s0: 1.5, s1: .3, tile: 3, c: EL.drake.l, c2: EL.drake.l2, hdr: 2.2, drag: 2.6, up: 5 });
    FX.flashA = Math.max(FX.flashA, .2 * clamp(1 - camera.position.distanceTo(p) / 50, 0, 1)); FX.flashC.set(EL.drake.c2);
    inRadius(c, p, r, (u, L) => ctxHurt(c, u, sp.dmg * lerp(1, .55, L / r), { kb: away(u, p, sp.kb, 8), st: ['burn', 3, 7] }), 4.5);
  });
}
// moves the leaper: up, waiting out of sight, then down onto the mark. Returns true while it does
function stepAloft(e) {
  const a = has(e, 'aloft') && e.st.aloft;
  if (!a) return false;
  e.dash = null;
  e.g = false;
  if (!a.fall) {
    const k = Math.min(1, (T - a.t0) / WYRM_UP);
    e.pos.y = a.y0 + 44 * k * k;
    e.vel.set(0, k < 1 ? 30 : 0, 0);
    return true;
  }
  const F = a.fall, k = clamp((T - F.t0) / F.D, 0, 1);
  e.pos.set(lerp(F.from.x, F.to.x, k), lerp(F.from.y, F.to.y, k * k), lerp(F.from.z, F.to.z, k));
  e.vel.set(0, -30 * k, 0);
  return true;
}

// ============================================================ WAKE THE WYRM: along the ground, through everybody
KIND.wyrm = (c, o, dir) => {
  const { sp, e } = c, f = flatDir(dir), side = v3(-f.z, 0, f.x), p0 = v3(e.pos.x, e.pos.y, e.pos.z).addScaledVector(f, 1), W1 = makeWyrm(28), size = 1.05, V = sp.speed, D = (sp.len + 17) / V, hit = new Set(), rise = [];
  setAct(e, 'plant', .8);
  sfx('dragonroar', p0, 1.5, .8);
  shakeAt(p0, .6, 40);
  // the ground under its path, worked out once
  let y = p0.y;
  for (let i = 0; i <= sp.len + 4; i++) { const g = groundAt(p0.x + f.x * i, p0.z + f.z * i, y + 1.6, .1); if (g > -5 && g > y - 3) y = g; rise.push(y); }
  const floor = d => { const i = clamp(d, 0, rise.length - 1), a = Math.floor(i), b = Math.min(rise.length - 1, a + 1); return lerp(rise[a], rise[b], i - a); };
  const at = (d, out) => {
    const up = d < 5 ? Math.sin(clamp(d / 5, 0, 1) * Math.PI) * 1.3 : 0, wob = Math.sin(d * .55) * .75 * clamp(d / 6, 0, 1), end = Math.max(0, d - sp.len);
    return out.set(p0.x + f.x * d + side.x * wob, floor(d) + 1.35 + up + Math.sin(d * .8) * .3 + (d < 0 ? d * .7 : 0) + end * end * .12, p0.z + f.z * d + side.z * wob);
  };
  let burnt = 0;
  addLive(W1.root, D, (k, dt) => {
    const s = k * D * V;
    W1.lay((u, out) => at(s - u, out), size * Math.min(1, .25 + k * 6), .75 + .25 * Math.sin(T * 14));
    const q = W1.head.position;
    if (s < sp.len + 3) { for (let i = 0; i < (Q ? 7 : 3); i++) { const b = rnd(0, 6), p = at(s - b, _a); emberP(p.x + rnd(-.9, .9), p.y + rnd(-.9, .6), p.z + rnd(-.9, .9), 1.4); } holdLight(W1.root, q, EL.drake.c, 170, 30); shakeAt(q, (dt || 0) * 3, 22); }
    while (burnt < Math.min(s, sp.len)) { burnt += 2.4; decal(v3(p0.x + f.x * burnt, floor(burnt), p0.z + f.z * burnt), 1.9, 'drake', 9); }
  }, () => W1.dispose());
  zones.push({ c, custom: true, t0: T, u: T + sp.len / V, step() {
    const s = (T - this.t0) * V;
    for (const u of foes(e.team)) {
      if (hit.has(u)) continue;
      const x = u.pos.x - p0.x, z = u.pos.z - p0.z, a = x * f.x + z * f.z, b = Math.abs(x * side.x + z * side.z);
      if (a > s || a < s - 5 || b > sp.w + (u.r || PR) || Math.abs(u.pos.y - floor(a)) > 3.2) continue;
      hit.add(u);
      fxImpact('drake', midOf(u), 1.8, true);
      ctxHurt(c, u, sp.dmg, { st: sp.st, kb: v3(f.x * sp.kb, 8, f.z * sp.kb) });
    }
    return T < this.u;
  } });
};

function stepDragoon(e, dt) {
  if (e.local) landDive(e);
  if ((e.divingU || 0) > T && !e.g) for (let i = 0; i < 3; i++) emberP(e.pos.x + rnd(-.4, .4), e.pos.y + rnd(.2, 1.8), e.pos.z + rnd(-.4, .4), .8);
  if (has(e, 'aloft')) for (let i = 0; i < 2; i++) emberP(e.pos.x + rnd(-.5, .5), e.pos.y + rnd(0, 1.8), e.pos.z + rnd(-.5, .5));
}
RINGS.drake = { flow: [.03, '#ff4a26', '#ffe2a0', .03, 0], look: 'dragonscale', n: 12, s: 1 };
LOOK.dragonscale = () => { const o = new THREE.Mesh(lkGeo('dgnSc', () => { const g = new THREE.SphereGeometry(.13, 10, 6, 0, 6.3, 0, 1.2).scale(.8, .4, 1.25); return g; }), lkMat('dgnSm', () => gm('#ff4a26', .5, { color: '#c8452a', metalness: .6, roughness: .28, side: THREE.DoubleSide }))); o.rotation.x = 1.2; return inGroup([0, 1.6, 0], o); };

Object.assign(BOT_USE, {
  dive: (e, t, s, dist) => dist > 3 && dist < 18, skewer: (e, t, s, dist) => dist > 4 && dist < 11, breathcone: (e, t, s, dist) => dist < s.range * .8, spearfield: (e, t, s, dist) => dist < 24,
  spearspin: (e, t, s, dist, low) => shots.some(q => q.team !== e.team && q.p.distanceTo(e.pos) < 12) || (low && dist > 6), mend: (e, t, s, dist, low) => low,
  polevault: (e, t, s, dist) => dist > 9 && dist < 20, wyvernleap: (e, t, s, dist) => dist < 14 && Math.random() < .3, dragonfall: (e, t, s, dist) => dist < 30, wyrm: (e, t, s, dist) => dist < s.len * .75
});
PLACED.add('dive').add('spearfield').add('dragonfall');
addLayers({
  drake_c: [['n', .12, 'bandpass', 1400, 3200, 1.5, .5], ['n', .2, 'lowpass', 900, 300, 1, .5]],
  drake_i: [['n', .05, 'highpass', 3200, 1800, 1, .6], ['o', .14, 'triangle', 240, 90, 0, .7], ['n', .22, 'lowpass', 1500, 260, 1, .8, .01], ['o', .3, 'sine', 1240, 1220, 0, .08]],
  spearring: [['o', .45, 'sine', 1480, 1470, 0, .26], ['o', .36, 'sine', 2217, 2200, 0, .14], ['o', .22, 'triangle', 3300, 3260, 0, .06], ['n', .05, 'highpass', 4200, 2600, 1, .6]],
  dragonroar: [['o', 1.1, 'sawtooth', 95, 52, 0, .8], ['o', 1.0, 'sawtooth', 141, 70, 0, .4], ['n', 1.1, 'bandpass', 420, 1300, 1.2, 1.1], ['n', .9, 'lowpass', 2200, 300, 1, .7, .1], ['o', .9, 'square', 63, 38, 0, .3, .05]]
}, { spearring: -19, dragonroar: -11 });
