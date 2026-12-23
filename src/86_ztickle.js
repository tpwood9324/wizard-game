// ============================================================ THE TICKLER: two big magic hands that float beside the wizard. They swat, grab and tickle
// A laughing wizard jiggles and cannot walk, jump or dash, but can still cast and can still teleport out.
const LAUGH_REST = 2.5;   // seconds after a laugh ends before the same wizard can be set off again. Ultimates ignore it
const PINK = EL.tickle.c;

Object.assign(SFX, {
  tickle_c: [['o', .16, 'sine', 420, 900, 0, .3], ['o', .12, 'triangle', 840, 1500, 0, .12, .05], ['n', .12, 'bandpass', 1200, 2600, 1.5, .25]],
  tickle_i: [['n', .07, 'highpass', 1500, 900, .7, .8], ['n', .16, 'lowpass', 1500, 260, .8, .7], ['o', .14, 'sine', 240, 80, 0, .6]],
  giggle: [0, 1, 2, 3].map(i => ['o', .1, 'triangle', 620 + (i % 2) * 70, 430 + (i % 2) * 50, 0, .26, i * .13]),
  grabbed: [['o', .2, 'sine', 700, 180, 0, .4], ['n', .1, 'lowpass', 1200, 300, .8, .7, .05]]
});

// ---- one hand. Fingers point along +z and the palm faces down. side: 1 right, -1 left
const gloveM = () => lkMat('tkG', () => {
  const m = new THREE.MeshStandardMaterial({ color: '#ff74d4', emissive: '#c4208e', emissiveIntensity: .22, roughness: .38 });
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '{float fr=pow(max(0.,1.-saturate(dot(normal,normalize(vViewPosition)))),2.5);outgoingLight+=vec3(1.,.7,.55)*fr*.6;}\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'glove';
  return m;
});
const cuffM = () => lkMat('tkC', () => gm('#8a5a10', .8, { color: '#ffd76a', metalness: .7, roughness: .3 }));
const FINGER_X = [.21, .07, -.07, -.21], FINGER_L = [.95, 1.08, 1, .8];
// how far each finger curls, how far the thumb folds in, how wide the fingers spread
const HAND_POSE = {
  open: [[.14, .08, .08, .16], .1, 1],
  flat: [[.03, .03, .03, .03], .3, .35],
  cup: [[.42, .42, .42, .42], .4, .5],
  claw: [[.62, .6, .6, .64], .5, 1.1],
  fist: [[1.35, 1.4, 1.4, 1.4], 1, 0],
  point: [[0, 1.45, 1.5, 1.5], 1, 0]
};
function makeHand(side) {
  const g = new THREE.Group(), inner = new THREE.Group(), glove = gloveM(), fingers = [];
  inner.scale.x = side;
  g.add(inner);
  const add = (geo, mat, parent, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, mat);
    o.position.set(x, y, z);
    o.castShadow = true;
    parent.add(o);
    return o;
  };
  add(lkGeo('tkPalm', () => new RoundedBoxGeometry(.6, .22, .56, 3, .1)), glove, inner);
  add(lkGeo('tkCuff', () => new THREE.TorusGeometry(.22, .065, 8, 24).scale(1.1, .72, 1)), cuffM(), inner, 0, 0, -.31);
  const near = lkGeo('tkF1', () => new THREE.CapsuleGeometry(.08, .17, 4, 10).rotateX(Math.PI / 2).translate(0, 0, .12));
  const far = lkGeo('tkF2', () => new THREE.CapsuleGeometry(.075, .17, 4, 10).rotateX(Math.PI / 2).translate(0, 0, .11));
  for (let i = 0; i < 4; i++) {
    const a = new THREE.Group(), b = new THREE.Group();
    a.position.set(FINGER_X[i], 0, .25);
    a.scale.setScalar(FINGER_L[i]);
    b.position.z = .23;
    a.add(b);
    inner.add(a);
    add(near, glove, a);
    add(far, glove, b);
    fingers.push([a, b]);
  }
  const thumb = new THREE.Group();
  thumb.position.set(.26, -.02, -.06);
  inner.add(thumb);
  add(lkGeo('tkTh', () => new THREE.CapsuleGeometry(.09, .27, 4, 10).rotateX(Math.PI / 2).translate(0, 0, .17)), glove, thumb);
  const cur = [0, 0, 0, 0, 0, 0];
  return {
    g, side,
    // name: which pose, wiggle: how busily the fingers work, k: how much of the way to go this frame
    pose(name, wiggle = 0, k = 1) {
      const [curl, th, spread] = HAND_POSE[name];
      for (let i = 0; i < 4; i++) cur[i] = lerp(cur[i], curl[i], k);
      cur[4] = lerp(cur[4], th, k);
      cur[5] = lerp(cur[5], spread, k);
      fingers.forEach(([a, b], i) => {
        const c = cur[i] + wiggle * .42 * Math.sin(T * 21 + i * 1.5 + side);
        a.rotation.set(c, FINGER_X[i] * 1.1 * cur[5], 0);
        b.rotation.x = c * 1.05;
      });
      thumb.rotation.set(cur[4] * .7, 1 - cur[4] * .85, 0);
    }
  };
}
// turns a hand so its fingers point along f and its palm faces n
const _hm = new THREE.Matrix4(), _hx = v3(), _hy = v3(), _hz = v3();
function handTurn(out, f, n) {
  _hz.copy(f).normalize();
  _hy.copy(n).multiplyScalar(-1).addScaledVector(_hz, n.dot(_hz));
  if (_hy.lengthSq() < 1e-5) _hy.set(_hz.y, _hz.z, _hz.x);
  _hy.normalize();
  _hx.crossVectors(_hy, _hz).normalize();
  _hy.crossVectors(_hz, _hx);
  return out.setFromRotationMatrix(_hm.makeBasis(_hx, _hy, _hz));
}
const smooth = (x, a, b) => THREE.MathUtils.smoothstep(x, a, b);
// a hand on its own in the world, gone after dur. step(k, h) places it each frame
function looseHand(side, dur, step) {
  const h = makeHand(side);
  addLive(h.g, dur, (k, dt) => step(k, h, dt));
  return h;
}

LOOK.grabhand = () => { const h = makeHand(1); h.pose('claw'); h.g.scale.setScalar(1.3); return h.g; };
LOOK.pokehand = () => { const h = makeHand(1); h.pose('point'); h.g.scale.setScalar(.62); return h.g; };
LOOK.feather = () => {
  const geo = lkGeo('tkFe', () => {
    const q = new THREE.PlaneGeometry(.2, .85, 4, 10), p = q.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = p.getY(i) / .425;
      p.setX(i, p.getX(i) * Math.sqrt(Math.max(0, 1 - t * t)));
      p.setZ(i, Math.abs(p.getX(i)) * .5 + t * t * .07);
    }
    q.computeVertexNormals();
    return q.rotateX(Math.PI / 2);
  });
  return inGroup([0, 0, 9], new THREE.Mesh(geo, lkMat('tkFm', () => gm('#ffb03a', .9, { color: '#fff3b8', side: THREE.DoubleSide }))));
};
RINGS.tickle = { flow: [.035, '#ff3fc0', '#fff0a0', .03, 0], look: 'feather', n: 9, s: .55 };

// the Tickler's own hands are empty: no staff to get in the way of the big ones
function noStaff(m) {
  m.staff.visible = false;
  m.A.bare = true;
}

// ============================================================ THE PAIR THAT BELONGS TO A WIZARD
// Each hand rests beside its owner. A move (H.act) takes one over for a while, then lets it drift back
function newPair() {
  const H = { L: [makeHand(1), makeHand(-1)], at: [v3(), v3()], q: [new THREE.Quaternion(), new THREE.Quaternion()], act: [null, null], fresh: true, n: 0 };
  H.L.forEach(h => scene.add(h.g));
  return H;
}
function dropPair(o) {
  if (!o.hands) return;
  o.hands.L.forEach(h => scene.remove(h.g));
  o.hands = null;
}
// i: 0 right, 1 left. f(k, D, W) fills in D: p place, f fingers, n palm, s size, pose, wig
function handMove(e, i, dur, f) { if (e.hands) e.hands.act[i] = { t: 0, d: dur, f }; }

const _hq = new THREE.Quaternion();
function placePair(H, base, yaw, pitch, dt, o = {}) {
  const f = v3(Math.sin(yaw), 0, Math.cos(yaw)), r = v3(-f.z, 0, f.x);
  const look = v3(f.x * Math.cos(pitch), Math.sin(pitch), f.z * Math.cos(pitch));
  const chest = v3(base.x, base.y + 1.15, base.z), world = { f, r, look, chest };
  H.L.forEach((h, i) => {
    const s = i ? -1 : 1, bob = Math.sin(T * 2.1 + i * 1.7) * .07;
    const D = { p: v3(), f: v3(0, 1, 0).addScaledVector(f, .45).addScaledVector(r, s * .3), n: f.clone().addScaledVector(r, -s * .35), s: 1.1, pose: 'open', wig: .16 };
    D.p.copy(chest).addScaledVector(r, s * 1.3).addScaledVector(f, .3);
    D.p.y += -.25 + bob;
    if (o.fp) {   // through my own eyes they float low, at the edges of the view
      D.p.set(base.x, base.y + 1.62, base.z).addScaledVector(look, 1.9).addScaledVector(r, s * 1.45);
      D.p.y += -.95 + bob * .5;
      D.s = .75;
    }
    if (o.cup) {
      D.p.copy(chest).addScaledVector(r, s * .95).addScaledVector(f, .1);
      D.f = v3(0, 1, 0).addScaledVector(f, .35);
      D.n = r.clone().multiplyScalar(-s);
      D.s = o.fp ? .9 : 1.5;
      D.pose = 'cup';
      D.wig = 0;
      if (o.fp) D.p.addScaledVector(f, 1.5).addScaledVector(r, s * .8);
    }
    if (o.held && i === 0) {   // a fist closed round whoever was grabbed
      D.p.set(o.held.x, o.held.y, o.held.z).addScaledVector(f, -.45);
      D.f = f.clone().addScaledVector(r, -.6);
      D.n = f.clone();
      D.s = 1.6;
      D.pose = 'cup';
      D.wig = 0;
    }
    if (H.fresh || H.at[i].distanceTo(D.p) > 7) H.at[i].copy(D.p);
    H.at[i].lerp(D.p, 1 - Math.exp(-(o.held && i === 0 ? 34 : 19) * dt));
    handTurn(_hq, D.f, D.n);
    if (H.fresh) H.q[i].copy(_hq);
    H.q[i].slerp(_hq, 1 - Math.exp(-14 * dt));
    let size = D.s, pose = D.pose, wig = D.wig;
    h.g.position.copy(H.at[i]);
    h.g.quaternion.copy(H.q[i]);
    const a = H.act[i];
    if (a) {
      a.t += dt;
      const k = a.t / a.d;
      if (k >= 1 || a.f(k, D, world) === false) {
        H.act[i] = null;
      } else {
        const w = Math.min(1, a.t / .06) * Math.min(1, (a.d - a.t) / .12);
        h.g.position.lerp(D.p, w);
        h.g.quaternion.slerp(handTurn(_hq, D.f, D.n), w);
        size = lerp(size, D.s, w);
        pose = D.pose;
        wig = D.wig;
        if (w >= 1) { H.at[i].copy(D.p); H.q[i].copy(_hq); }
      }
    }
    h.size = damp(h.size === undefined ? size : h.size, size, 26, dt);
    h.g.scale.setScalar(Math.max(.001, h.size));
    h.pose(pose, wig, 1 - Math.exp(-20 * dt));
    if (Math.random() < dt * 9) P(h.g.position.x + rnd(-.3, .3), h.g.position.y + rnd(-.3, .3), h.g.position.z + rnd(-.3, .3), 0, rnd(-.3, .4), 0, .7, .07, .02, 14, Math.random() < .5 ? EL.tickle.l : EL.tickle.l2, .9, { hdr: 2, fin: .2 });
  });
  H.fresh = false;
}
// every frame, for every wizard in the match
function stepHands(e, dt) {
  if (e.school !== 'tickle') { dropPair(e); return; }
  if (!e.hands) e.hands = newPair();
  const H = e.hands, root = e.model.root, show = !e.dead && (root.visible || !!seeFp(e));
  H.L.forEach(h => { h.g.visible = show; });
  if (e.dead) { H.act = [null, null]; H.fresh = true; }
  if (!show) return;
  let held = null;
  for (const u of allUnits()) if (alive(u) && has(u, 'grab') && u.st.grab.by === e.id) held = v3(u.pos.x, u.pos.y + chestY(u), u.pos.z);
  placePair(H, root.position, e.yaw, e.pitch, dt, { fp: !!seeFp(e), held, cup: e.shieldU > T && e.shield > 0 && !!e.shieldSp && e.shieldSp.id === 'cupped' });
}
// the menu's wizard has a pair too
function stepMenuHands(dt) {
  if (!PV.m || save.school !== 'tickle') { dropPair(PV); return; }
  if (!PV.hands) PV.hands = newPair();
  PV.hands.L.forEach(h => { h.g.visible = true; });
  placePair(PV.hands, PV.m.root.position, PV.m.root.rotation.y, 0, dt);
}

// ============================================================ LAUGHING AND BEING HELD
// Host only: may this hit make them laugh or hold them? Returns the affliction, or 0 to leave it out. The damage counts either way
function tickleRule(u, by, sp, st, sd) {
  if (st !== 'laugh' && st !== 'grab') return st;
  if (!body(u) && (st === 'grab' || UNIT[u.kind].fixed || UNIT[u.kind].turn)) return 0;   // creatures laugh, but masonry and machines do not
  if (st === 'grab') return st;
  const same = has(u, 'laugh') && by && u.st.laugh.by === by.id && u.st.laugh.si === sp.i;   // one long tickle is one laugh, renewed as it goes
  if (!same && sp.cat !== 'ult' && T < (u.laughRest || 0)) return 0;
  u.laughRest = T + sd + LAUGH_REST;
  return st;
}
// every machine: the moment it takes hold
function caught(u, st) {
  if (u.dash) u.dash = null;
  u.leap = null;
  const p = v3(u.pos.x, u.pos.y + chestY(u), u.pos.z);
  if (st === 'grab') { fxImpact('tickle', p, 1.2); sfx('grabbed', p, 1); return; }
  if (T - (u.laughSeen || -9) > .8) {
    u.laughT = T;
    u.haT = 0;
    u.giggleT = 0;
    u.vel.set(0, Math.min(0, u.vel.y), 0);
    burst(p, 16, { spd: [1, 4], life: [.5, 1], s0: .12, s1: .04, tile: 9, c: EL.tickle.l2, c2: EL.tickle.l, hdr: 2, up: 2, spin: 4 });
  }
  u.laughSeen = T;
}
const HAS = ['HA', 'HEE', 'HO'];
const haMat = i => lkMat('tkHa' + i, () => new THREE.SpriteMaterial({
  map: cvTex(128, 64, g => {
    g.clearRect(0, 0, 128, 64);
    g.font = '900 46px Arial Black,Arial,sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 9;
    g.strokeStyle = '#8a1466';
    g.strokeText(HAS[i], 64, 34);
    g.fillStyle = '#fff2a8';
    g.fillText(HAS[i], 64, 34);
  }), transparent: true, depthWrite: false
}));
function haPop(u) {
  const o = new THREE.Sprite(haMat(Math.floor(rnd(3)))), a = rnd(6.28), x = u.pos.x + Math.cos(a) * .5, y = u.pos.y + 1.9, z = u.pos.z + Math.sin(a) * .5, w = rnd(.55, .85);
  o.renderOrder = 21;
  addLive(o, .8, k => {
    const s = w * Math.min(1, k * 7) * Math.min(1, (1 - k) * 4);
    o.position.set(x + Math.cos(a) * k * .5, y + k * .9, z + Math.sin(a) * k * .5);
    o.scale.set(Math.max(.001, s), Math.max(.001, s * .5), 1);
  });
}
// the wobble itself, laid over whatever the body was doing
function jiggle(u, dt) {
  const on = has(u, 'laugh'), root = u.model.root;
  u.jig = damp(u.jig || 0, on ? 1 : 0, 13, dt);
  if (u.jig < .01) {
    if (u.jigged) { root.scale.setScalar(1); root.rotation.z = 0; u.jigged = false; }
    return;
  }
  u.jigged = true;
  const a = Math.sin(T * 27) * .085 * u.jig, b = Math.sin(T * 19 + 1) * .05 * u.jig;
  root.scale.set(1 + a + b, 1 - a, 1 + a - b);
  root.rotation.z = Math.sin(T * 15) * .09 * u.jig;
  if (!on) return;
  if (T > (u.haT || 0)) { u.haT = T + rnd(.2, .34); if (u !== me || !FPV.on) haPop(u); }
  if (T > (u.giggleT || 0)) { u.giggleT = T + .56; sfx('giggle', u === me ? null : u.pos, .9, 1 + (u.id % 5) * .09); }
}
// my own laughter shakes the view, gently if screen shake is off
function laughView() {
  if (!me || me.dead || !(me.jig > .01)) return;
  const k = me.jig * (save.shake ? 1 : .25);
  camera.rotateZ(Math.sin(T * 17) * .028 * k);
  camera.rotateX(Math.abs(Math.sin(T * 13)) * .02 * k);
}
// where a grabbed wizard is being held: out in front of whoever has them. Null once they are free
function holdPoint(e) {
  if (!has(e, 'grab')) return null;
  const by = unit(e.st.grab.by);
  if (!by || by.dead || has(by, 'stun') || has(by, 'freeze')) { delete e.st.grab; return null; }
  return v3(by.pos.x + Math.sin(by.yaw) * 2.3, by.pos.y + .75, by.pos.z + Math.cos(by.yaw) * 2.3);
}

// ============================================================ THE SPELLS
// ---- Swat. Right, left, right, left. Third one in a row on the same enemy sets them laughing
KIND.swat = (c, o, dir) => {
  const { sp, e } = c, i = e.swatN = e.swatN ? 0 : 1, s = i ? 1 : -1, reach = sp.range * (1 + .03 * (c.rk - 1)), up = v3(0, 1, 0);
  const at = v3(e.pos.x, e.pos.y + 1.15, e.pos.z);
  handMove(e, i, .42, (k, D, W) => {
    const a = s * (1.35 - 2.4 * smooth(k, .08, .55)), d = dir.clone().applyAxisAngle(up, a);
    D.p.copy(W.chest).addScaledVector(d, reach * .68);
    D.f = d;
    D.n = v3(d.z, 0, -d.x).multiplyScalar(-s);
    D.s = 1.75 * seen(e);
    D.pose = 'flat';
    D.wig = 0;
  });
  sweep(at, dir, reach * .9, 0, s, .28, PINK, .5 * seen(e));
  sfx('blade_c', e.pos, .7, .6);
  after(.13, () => {
    if (e.dead) return;
    const side = v3(dir.z, 0, -dir.x).multiplyScalar(-s);
    let any = false;
    for (const u of foes(e.team)) {
      if (!inReach(e, u, dir, reach, Math.cos(sp.ang))) continue;
      any = true;
      fxImpact('tickle', v3(u.pos.x, u.pos.y + chestY(u), u.pos.z), .8);
      if (c.own) ctxHurt(c, u, sp.dmg, { kb: away(u, e.pos, sp.kb * .5, 2.2).addScaledVector(side, sp.kb) });
    }
    if (!any) return;
    sfx('tickle_i', e.pos, 1.1);
    if (e === me && save.shake) FX.shake = Math.max(FX.shake, .25);
  });
};

// ---- a hand that leaves its owner: the grab, and the poke
function throwHand(c) {
  const { sp, e } = c, s = shots[shots.length - 1];
  if (sp.look === 'grabhand') handMove(e, 0, 1.2, (k, D) => { D.s = .01; return shots.includes(s) && !e.dead; });
  if (sp.look === 'pokehand') {
    const i = e.pokeN = e.pokeN ? 0 : 1;
    handMove(e, i, .3, (k, D, W) => { D.p.addScaledVector(W.look, .5); D.f = W.look.clone(); D.s = .8 * smooth(k, .15, .9) + .01; D.pose = 'point'; });
  }
}

// ---- Tickle Attack: both hands find somebody's ribs and stay there while they are near and in sight
KIND.tickle = (c, o, dir) => {
  const { sp, e } = c;
  let best = null, bs = .8;
  for (const u of foes(e.team)) {
    const q = v3(u.pos.x, u.pos.y + chestY(u), u.pos.z), v = q.clone().sub(o), L = v.length();
    if (L > sp.range) continue;
    const s = v.normalize().dot(dir) + (L < 3 ? .12 : 0);
    if (s > bs && exposed(o, u, q)) { bs = s; best = u; }
  }
  if (!best) {   // nobody there: the hands reach out, wiggle at nothing and come home
    for (const i of [0, 1]) handMove(e, i, .7, (k, D, W) => { D.p.copy(W.chest).addScaledVector(W.look, 1 + Math.sin(k * Math.PI) * 4).addScaledVector(W.r, i ? -.6 : .6); D.f = W.look.clone(); D.s = 1.1; D.pose = 'claw'; D.wig = 1; });
    return;
  }
  const u = best, state = { on: true };
  for (const i of [0, 1]) handMove(e, i, sp.dur + .3, (k, D) => {
    if (!state.on) return false;
    const x = u.pos.x - e.pos.x, z = u.pos.z - e.pos.z, L = Math.hypot(x, z) || 1, s = i ? -1 : 1, r = v3(-z / L, 0, x / L).multiplyScalar(s);
    D.p.set(u.pos.x, u.pos.y + chestY(u) + Math.sin(T * 9 + i * 2) * .16, u.pos.z).addScaledVector(r, (u.r || PR) + .42 + Math.sin(T * 23 + i) * .07);
    D.f = v3(x / L, .25, z / L).addScaledVector(r, -.9);
    D.n = r.clone().multiplyScalar(-1);
    D.s = 1.05;
    D.pose = 'claw';
    D.wig = 1;
  });
  zones.push({ c, custom: true, u: T + sp.dur, tick: T + .12, step() {
    const a = v3(e.pos.x, e.pos.y + 1.3, e.pos.z), b = v3(u.pos.x, u.pos.y + chestY(u), u.pos.z);
    if (T > this.u || e.dead || !alive(u) || has(e, 'stun') || has(e, 'freeze') || a.distanceTo(b) > sp.range + 2 || !exposed(a, u, b)) { state.on = false; return false; }
    if (T > this.tick) {
      this.tick = T + .25;
      burst(b, 4, { spd: [1, 3], life: [.4, .8], s0: .11, s1: .04, tile: 8, c: EL.tickle.l2, c2: EL.tickle.l, hdr: 1.4, add: .3, up: 1, spin: 6 });
      ctxHurt(c, u, sp.dmg * .25, { st: ['laugh', .5, 1] });
    }
    return true;
  } });
};

// ---- Thunderclap: two hands the size of doors, meeting where you point
BURST_IN.tickle = (c, t, r, delay) => {
  const f = flatDir(v3(t.x - c.e.pos.x, 0, t.z - c.e.pos.z)), side = v3(-f.z, 0, f.x), dur = delay + .55;
  runeCircle(t, PINK, r, delay + .2);
  for (const s of [1, -1]) looseHand(s, dur, (k, h) => {
    const at = k * dur, shut = clamp((at - delay + .16) / .16, 0, 1), out = clamp((dur - at) / .25, 0, 1);
    h.g.position.set(t.x, t.y + 1.5, t.z).addScaledVector(side, s * (.34 + (1 - shut * shut) * r * 1.15));
    handTurn(h.g.quaternion, v3(0, 1, 0).addScaledVector(f, .25), side.clone().multiplyScalar(-s));
    h.g.scale.setScalar(Math.max(.001, 2.9 * Math.min(1, at * 6) * out));
    h.pose('flat');
  });
};
BURST_OUT.tickle = (c, t, r, mid) => {
  wave(mid, 1.4, .5);
  shock(t, r * 1.4, EL.tickle.c2, .4);
  shakeAt(t, .7);
  sfx('boom', t, .7, 1.7);
  burst(mid, 26, { spd: [3, 9], life: [.4, .9], s0: .16, s1: .05, tile: 9, c: EL.tickle.l2, c2: EL.tickle.l, hdr: 2.4, drag: 2, spin: 4 });
};

// ---- a hand that bursts out of the floor, wiggles and sinks again. For the trap and Hands Up
function popHand(p, size, dur, side = Math.random() < .5 ? 1 : -1) {
  const yaw = rnd(6.28), n = v3(Math.sin(yaw), 0, Math.cos(yaw));
  looseHand(side, dur, (k, h) => {
    const at = k * dur, up = 1 - Math.pow(1 - Math.min(1, at * 7), 3), down = clamp((dur - at) / .25, 0, 1);
    h.g.position.set(p.x, p.y + size * (-.9 + 1.25 * up * down), p.z);
    handTurn(h.g.quaternion, v3(Math.sin(T * 6 + yaw) * .2, 1, Math.cos(T * 6 + yaw) * .2), n);
    h.g.scale.setScalar(size);
    h.pose('claw', 1);
  });
}

// ---- Talk to the Hand: two raised palms that no enemy projectile gets past
KIND.palm = (c, o, dir, t) => {
  const { sp, e } = c, f = flatDir(dir), side = v3(f.z, 0, -f.x), D = clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), 2.5, 6), p = e.pos.clone().addScaledVector(f, D);
  const g = groundAt(p.x, p.z, e.pos.y + 2.5, .2), w = sp.w * (1 + .1 * (c.rk - 1)), dur = sp.dur;
  p.y = g < -5 ? e.pos.y : g;
  curtains.push({ team: e.team, p, f, sx: side.x, sz: side.z, w, h: sp.h, u: T + dur });
  sfx('wall', p, .8);
  shock(p, w * .6, PINK, .5);
  shakeAt(p, .3);
  for (const s of [1, -1]) looseHand(-s, dur, (k, h) => {
    const at = k * dur, up = 1 - Math.pow(1 - Math.min(1, at * 5), 3), down = clamp((dur - at) / .3, 0, 1), size = sp.h * .92;
    h.g.position.set(p.x, p.y + size * (-.9 + 1.28 * up * down), p.z).addScaledVector(side, s * w * .25);
    handTurn(h.g.quaternion, v3(0, 1, 0).addScaledVector(side, s * .06), f);
    h.g.scale.setScalar(size);
    h.pose('open', .05);
  });
};

// ---- the pair whirls round its owner, for Swat Away
function twirl(e, r) {
  for (const i of [0, 1]) handMove(e, i, .6, (k, D, W) => {
    const a = k * 11 + i * Math.PI, d = v3(Math.cos(a), 0, Math.sin(a));
    D.p.copy(W.chest).addScaledVector(d, r * .55);
    D.f = d;
    D.n = v3(-d.z, 0, d.x);
    D.s = 1.7;
    D.pose = 'flat';
    D.wig = 0;
  });
}
// ---- the pair makes a step under its owner's feet, for Handspring and Carried Away
function carry(e, dur) {
  for (const i of [0, 1]) handMove(e, i, dur, (k, D, W) => {
    D.p.set(W.chest.x, W.chest.y - 1.25, W.chest.z).addScaledVector(W.r, i ? -.3 : .3);
    D.f = W.f.clone();
    D.n = v3(0, 1, 0);
    D.s = 1.15;
    D.pose = 'cup';
    D.wig = 0;
  });
}

// ---- The Tickle Monster: a ring of enormous hands, and nobody inside keeps a straight face
KIND.monster = (c, o, dir, t) => {
  const { sp, e } = c, r = sp.r * (1 + .05 * (c.rk - 1)), rise = .7, dur = rise + sp.dur;
  groundZone(t, r, 'tickle', dur);
  runeCircle(t, PINK, r, rise + .3);
  decal(t, r * .7, 'tickle', dur + 5);
  sfx('wake', t, .6, 1.8);
  shakeAt(t, .8, 60);
  const prey = [];
  for (let i = 0; i < sp.n; i++) {
    const a = i / sp.n * 6.283, ring = v3(t.x + Math.cos(a) * r * .72, t.y, t.z + Math.sin(a) * r * .72), at = ring.clone(), side = i % 2 ? 1 : -1;
    at.y = t.y - 2.5;
    looseHand(side, dur + .35, (k, h, dt) => {
      const s = k * (dur + .35), out = clamp((dur + .35 - s) / .35, 0, 1), u = s > rise && prey.length ? prey[i % prey.length] : null, go = v3(ring.x, t.y + 2.6 + Math.sin(T * 5 + i) * .4, ring.z);
      if (u && alive(u)) go.set(u.pos.x + Math.cos(a) * 1.5, u.pos.y + 1.5 + Math.sin(T * 12 + i * 2) * .3, u.pos.z + Math.sin(a) * 1.5);
      if (s < rise * .4) go.y = t.y - 1;
      at.lerp(go, 1 - Math.exp(-9 * dt));
      h.g.position.copy(at);
      handTurn(h.g.quaternion, v3(-Math.cos(a), -.35, -Math.sin(a)), v3(-Math.cos(a) * .4, -1, -Math.sin(a) * .4));
      h.g.scale.setScalar(Math.max(.001, 2.1 * out));
      h.pose('claw', 1);
    });
    fxImpact('tickle', v3(ring.x, t.y + .3, ring.z), 1.2);
  }
  zones.push({ c, custom: true, u: T + dur, tick: T + rise, step() {
    if (T > this.tick) {
      this.tick = T + .25;
      prey.length = 0;
      inRadius(c, t, r, u => { prey.push(u); ctxHurt(c, u, sp.dmg * .25, { st: ['laugh', .5, 1] }); }, 4);
    }
    for (let i = 0; i < 2; i++) { const a = rnd(6.28), q = Math.sqrt(Math.random()) * r; P(t.x + Math.cos(a) * q, t.y + rnd(1, 4), t.z + Math.sin(a) * q, rnd(-.6, .6), -.7, rnd(-.6, .6), 1.4, .13, .1, 8, i ? EL.tickle.l2 : EL.tickle.l, .9, { hdr: 1.3, add: .2, spin: 4, fin: .2 }); }
    return T < this.u;
  } });
};

// ---- The Big Slap: the hand that comes down for it
function skyHand(t, sp) {
  const dur = sp.delay + .9, yaw = rnd(6.28), f = v3(Math.sin(yaw), 0, Math.cos(yaw)), size = 9.5;
  looseHand(1, dur, (k, h) => {
    const s = k * dur, fall = clamp(s / sp.delay, 0, 1), lift = clamp((s - sp.delay - .45) / .45, 0, 1);
    h.g.position.set(t.x - f.x * size * .28, t.y + size * .1 + (1 - fall * fall * fall) * 42 + lift * lift * 30, t.z - f.z * size * .28);
    handTurn(h.g.quaternion, v3(f.x, (1 - fall) * .5, f.z), v3(0, -1, 0));
    h.g.scale.setScalar(size * (1 - lift * .95));
    h.pose('flat');
  });
}
