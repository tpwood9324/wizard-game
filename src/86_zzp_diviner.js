// ============================================================ THE DIVINER: her crystal ball and her spells. Her ultimate is in 86_zzq_vision.js
// While the ball is out, e.orb says where it is. The spell message tells every machine that, so nothing else has to be sent until somebody hits it
const NIGHT = EL.divine.l, STARGOLD = EL.divine.l2;
const starMote = (x, y, z, up = .5) => P(x, y, z, rnd(-.2, .2), rnd(.1, .7) * up, rnd(-.2, .2), rnd(.6, 1.2), rnd(.06, .13), .02, Math.random() < .45 ? 9 : 14, Math.random() < .5 ? NIGHT : STARGOLD, 1, { hdr: 2.4, fin: .2, spin: 1 });
TRAIL.divine = (x, y, z, v, big) => { P(x, y, z, v.x * .03 + rnd(-.25, .25), rnd(-.2, .3), v.z * .03 + rnd(-.25, .25), rnd(.3, .6), .13 * big, .02, Math.random() < .4 ? 9 : 14, Math.random() < .55 ? NIGHT : STARGOLD, 1, { hdr: 2.4, spin: 2 }); };
IMPACT.divine = (p, s) => {
  burst(p, 14 * s, { spd: [2, 8 * s], life: [.2, .45], s0: .07, s1: .01, tile: 1, c: STARGOLD, c2: NIGHT, hdr: 4, str: .13, drag: 3 });
  burst(p, 12 * s, { spd: [.6, 3.5 * s], up: 1, life: [.5, 1], s0: .15, s1: .03, tile: 9, c: NIGHT, c2: STARGOLD, hdr: 2.2, drag: 2, spin: 2 });
};
DECALS.divine = (g, blot, cracks, R) => {
  blot('#1a1338', 18, 56, 22);
  g.strokeStyle = 'rgba(200,190,255,.8)'; g.fillStyle = 'rgba(255,232,176,.95)';
  g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 88, 0, 7); g.stroke();
  const L = Array.from({ length: 9 }, (_, i) => { const a = i * .698 + R() * .4, r = 26 + R() * 52; return [Math.cos(a) * r, Math.sin(a) * r]; });
  g.lineWidth = 1.5; g.beginPath(); L.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke();
  for (const [x, y] of L) { g.beginPath(); g.arc(x, y, 3 + R() * 3, 0, 7); g.fill(); }
};
RINGS.divine = { flow: [.02, '#8a7cff', '#ffe6a6', .01, 0], look: 'dvstar', n: 9, s: 1 };
const starShape = () => lkGeo('dvSt', () => { const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? .26 : 1; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } return new THREE.ExtrudeGeometry(s, { depth: .16, bevelSize: .07, bevelThickness: .1, bevelSegments: 1 }).translate(0, 0, -.08); });
const starGold = () => lkMat('dvSg', () => gm(EL.divine.c2, 2.6, { color: '#7a5a1c' }));
const nightGlow = () => lkMat('dvNg', () => gm(EL.divine.c, 3.4, { color: '#1a1338' }));
LOOK.dvstar = () => { const o = new THREE.Mesh(starShape(), starGold()); o.scale.setScalar(.085); return inGroup([0, 2.2, 0], o); };
LOOK.starlance = () => {
  const spear = new THREE.Mesh(lkGeo('dvLn', () => new THREE.OctahedronGeometry(.1).scale(.8, .8, 8)), nightGlow()), s = new THREE.Mesh(starShape(), starGold());
  s.scale.setScalar(.24); s.position.z = .5;
  return inGroup([0, 0, 9], spear, s);
};
LOOK.illomen = () => {
  const core = new THREE.Mesh(starShape(), lkMat('dvBk', () => gm('#4a1f8a', .7, { color: '#07040e', roughness: .15 }))), ring = new THREE.Mesh(lkGeo('dvOr', () => new THREE.TorusGeometry(.62, .035, 7, 44, 5.2)), nightGlow());
  core.scale.setScalar(.6);
  return inGroup([0, 0, -7], core, ring);
};

// ---- a wheel of stars and small constellations, laid on the floor or on the sky
const omenArt = () => lkMat('dvZo', () => cvTex(1024, 1024, g => {
  const R = seeded(41), ring = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); };
  g.clearRect(0, 0, 1024, 1024); g.translate(512, 512); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; g.shadowColor = '#fff'; g.shadowBlur = 9;
  ring(500, 7); ring(478, 2.5); ring(338, 5); ring(322, 2);
  for (let i = 0; i < 12; i++) {
    g.save(); g.rotate(i * .5236);
    g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 338); g.lineTo(0, 478); g.stroke();
    g.rotate(.2618);
    const L = Array.from({ length: 5 }, (_, k) => [-62 + k * 31 + (R() - .5) * 16, 408 + (R() - .5) * 86]);
    g.lineWidth = 2; g.beginPath(); L.forEach((q, k) => k ? g.lineTo(...q) : g.moveTo(...q)); g.stroke();
    for (const [x, y] of L) { g.beginPath(); g.arc(x, y, 4 + R() * 5, 0, 7); g.fill(); }
    g.restore();
  }
  for (let i = 0; i < 48; i++) { g.save(); g.rotate(i * .1309); g.fillRect(-1.5, 484, 3, 13); g.restore(); }
  g.lineWidth = 3; for (const o of [0, 1]) { g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * 2.0944 + o * 1.0472; g.lineTo(Math.cos(a) * 320, Math.sin(a) * 320); } g.stroke(); }
  ring(150, 3); g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * .3927, r = i % 2 ? 34 : i % 4 ? 80 : 138; g.lineTo(Math.sin(a) * r, Math.cos(a) * r); } g.closePath(); g.stroke();
}));
const omenRing = r => { const o = new THREE.Mesh(lkGeo('dvZg', () => new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2)), Object.assign(new THREE.MeshBasicMaterial({ map: omenArt(), color: new THREE.Color(EL.divine.c).lerp(new THREE.Color(EL.divine.c2), .3).multiplyScalar(2), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), { own: true })); o.scale.setScalar(r); o.renderOrder = 10; return o; };

// ============================================================ FORESIGHT: what a prediction that came true is worth
const foresightOf = e => marksOf(e, 'foresight');
// only her own machine counts it
function cameTrue(id, n = 1) {
  const e = ents.get(id);
  if (!e || !e.local || e.dead || e.school !== 'divine') return;
  const was = foresightOf(e), v = Math.min(FORESIGHT, was + n);
  e.st.foresight = { u: T + 120, v };
  if (e === me && v > was) sfx(v >= FORESIGHT ? 'ready' : 'scrychime', null, .6, 1 + v * .12);
}
// runs once on her own machine, as she casts. A full meter goes into this prophecy
function foretell(e, sp) {
  if (!PROPHECIES.has(sp.id) || e.school !== 'divine' || foresightOf(e) < FORESIGHT) return 1;
  delete e.st.foresight;
  e.toldAt = T;
  if (e === me) { ui.banner('', 'Foretold: ' + sp.name, 1.1); FX.chroma = Math.max(FX.chroma, .4); }
  return FORETOLD;
}
const foretoldNow = e => T - (e.toldAt ?? -9) < .3;
// nobody there to prophesy about: nothing is spent
function unsaid(c, why) {
  if (foretoldNow(c.e)) { c.e.toldAt = -9; c.e.st.foresight = { u: T + 120, v: FORESIGHT }; }
  notUsed(c, why);
}

// ============================================================ THE BALL
const orbOut = e => e.orb && T >= e.orb.t0 ? e.orb : null;
const scrying = e => !!(e && e.st && has(e, 'scry') && e.orb && !e.dead);
// where a spell starts from, if not from her
function orbSeat(e, sp, t) {
  if (e.shade) return shadeSeat(e, sp, t);   // a Shadowthief's shadow
  const O = orbOut(e);
  if (!O || !sp || sp.self) return null;
  if (scrying(e)) return ['dash', 'fatestep', 'sendorb', 'scry', 'punch'].includes(sp.kind) ? null : O.p.clone();
  if (!FROM_BALL.has(sp.id) || O.p.distanceTo(t) < 1.5) return null;
  const f = ray(O.p, t, .1);
  return f * O.p.distanceTo(t) > O.p.distanceTo(t) - .6 ? O.p.clone() : null;
}
const seatedAt = (e, o) => { const O = e.orb || e.shade; return !!O && (e.orb ? O.p : shadeMid(O)).distanceTo(o) < 1.2 && o.distanceTo(e.pos) > 2.5; };
// how long until she can use it again
function orbWait(e, id, sec) {
  if (!e.local) return;
  sec *= quick(e, e.build.own[id] || 1);
  if (rangeFree(e)) sec = Math.min(sec, .4);
  for (const k of slotsWith(e, id)) { e.cd[k] = T + sec; e.cd[k + 'L'] = sec; }
}
const orbRing = () => lkMat('dvRg', () => new THREE.MeshBasicMaterial({ color: new THREE.Color(EL.divine.c).multiplyScalar(1.5), transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
// sends it off. high: how far above the floor it hangs
function sendBall(e, t, dur, high, sees) {
  dropBall(e);
  if (DRY.on) return null;
  const from = e.model.root.visible ? e.model.tip(v3()) : midOf(e), p = t.clone(), g = groundAt(p.x, p.z, p.y + .6, .1), floor = g > -5 ? g : p.y;
  p.y = Math.max(p.y, floor + high);
  const low = v3(p.x, Math.min(p.y, Math.max(t.y, floor) + .7), p.z), k = ray(low, p, .45);   // never up through a ceiling
  if (k < 1) p.y = Math.max(low.y, lerp(low.y, p.y, k) - .1);
  const fly = clamp(from.distanceTo(p) / 38, .2, .75), style = e.model.kit.staff, b = makeBall(style, .34), ring = new THREE.Mesh(lkGeo('dvRr' + SPELLS.sendorb.r, () => new THREE.RingGeometry(SPELLS.sendorb.r - .1, SPELLS.sendorb.r, 80).rotateX(-Math.PI / 2)), orbRing());
  const O = e.orb = { e, p, from, floor, born: T, t0: T + fly, u: T + fly + dur, hp: ORB_HP, next: T + fly + .1, shown: -9, sees, b, ring, hit: 0, hum: 0 };
  ring.visible = false; ring.renderOrder = 10; ring.position.set(p.x, floor + .08, p.z);
  scene.add(b, ring);
  O.live = addLive(new THREE.Group(), fly + dur + 1, () => {});   // keeps count for tidying up
  sfx('orbsend', e.pos, 1);
  return O;
}
function dropBall(e) {
  const O = e.orb;
  if (!O) return;
  scene.remove(O.b, O.ring);
  O.b.userData.m.dispose();
  O.live.dead = true;
  e.orb = null;
  delete e.st.scry;
}
// it flies back into her hands
function callBall(e, quiet) {
  const O = e.orb;
  if (!O) return;
  const a = O.b.position.clone(), b = makeBall(e.model.kit.staff, .3), D = clamp(a.distanceTo(e.pos) / 46, .15, .6);
  dropBall(e);
  e.ballBack = T + D;
  addLive(b, D, k => { const q = midOf(e); b.position.lerpVectors(a, q, k * k); b.position.y += Math.sin(k * Math.PI) * .8; b.scale.setScalar(lerp(.34, .13, k)); b.turn(); b.visible = !e.dead; starMote(b.position.x, b.position.y, b.position.z); }, () => b.userData.m.dispose());
  if (!quiet) sfx('orbsend', a, .8, 1.35);
}
KIND.sendorb = (c, o, dir, t) => {
  const { sp, e } = c;
  setAct(e, 'send', .55);
  if (e.orb) { callBall(e); orbWait(e, 'sendorb', ORB_AWAY); return; }
  const p = t.clone(), L = p.distanceTo(o);
  if (L > sp.reach) p.lerpVectors(o, t, sp.reach / L);
  p.addScaledVector(dir, -.5);
  sendBall(e, p, sp.dur * (1 + .2 * (c.rk - 1)), 2.6, true);
};
const orbCd = (e, sp) => sp.kind === 'sendorb' && !e.orb || sp.kind === 'scry' && !scrying(e) ? .7 : sp.cd;   // the first press only sends it. The wait starts when it is back

// ---- somebody shot it
OWN.add('orbhit');
SHAPE.orbhit = [0, 1, 2];
EV.orbhit = d => {
  const by = unit(d[0]), e = ents.get(d[1]), O = e && e.orb;
  if (!O || !by || by.team === e.team || !(d[2] > 0)) return;
  O.hp -= Math.min(60, d[2]);
  O.hit = 1;
  fxImpact('divine', O.p.clone(), .8);
  sfx('orbclink', O.p, 1, rnd(.95, 1.1));
  if (by === me) { ui.hitmark(O.hp <= 0 ? 'big' : 'hit'); ui.num({ pos: O.p, h: .3 }, Math.round(d[2]), '#d8d0ff'); }
  if (O.hp > 0) return;
  const p = O.p.clone();
  dropBall(e);
  e.ballBack = T + 1.2;
  burst(p, 34, { spd: [2, 8], up: 2, life: [.5, 1.2], s0: .16, s1: .06, tile: 5, c: NIGHT, c2: [1, 1, 1], hdr: 2.2, grav: 9, spin: 8 });
  shock(p, 3, EL.divine.c, .4); bubble(p, 1.8, EL.divine.c, .35);
  sfx('orbbreak', p, 1.4);
  orbWait(e, 'sendorb', ORB_BROKEN); orbWait(e, 'scrypool', ORB_BROKEN);
  if (e === me) ui.banner('', by.name ? by.name + ' knocked out your crystal ball' : 'Your crystal ball was knocked out', 1.8);
};
const _oa = v3(), _ob = v3();
const nearLine = (p, a, b) => { _oa.subVectors(b, a); const k = clamp(_ob.subVectors(p, a).dot(_oa) / (_oa.lengthSq() || 1), 0, 1); return _oa.multiplyScalar(k).add(a).distanceTo(p); };
// a flying spell meets a ball of the other side. b is moved to where it stops
function orbStops(s, a, b) {
  for (const e of ents.values()) {
    const O = orbOut(e);
    if (!O || e.team === s.team || nearLine(O.p, a, b) > .62 + s.sp.r) continue;
    b.copy(O.p);
    s.caught = true;
    if (s.own && MS.ph === 'fight') bcast('orbhit', [s.c.e.id, e.id, Math.round((s.sp.dmg || 10) * s.c.pw)]);
    return true;
  }
  return false;
}
// and everything that does not fly: beams, blades, fists
function orbStruck(c, o, dir) {
  const { e, sp } = c;
  if (!c.own || !sp.dmg || MS.ph !== 'fight' || !REACH.includes(sp.kind)) return;
  for (const w of ents.values()) {
    const O = orbOut(w);
    if (!O || w.team === e.team) continue;
    const L = O.p.distanceTo(o), R = (sp.range || sp.r || 3.5) + .6, v = _oa.subVectors(O.p, o).normalize().dot(dir);
    if (L > R || !(['nova', 'repulse', 'aura'].includes(sp.kind) || (sp.ang ? v > Math.cos(sp.ang) : L * Math.sqrt(Math.max(0, 1 - v * v)) < .75 && v > 0)) || !los(o, O.p)) continue;
    bcast('orbhit', [e.id, w.id, Math.round(sp.dmg * c.pw)]);
  }
}

// every frame
function stepBall(e, dt) {
  const O = e.orb, m = e.model;
  if (m) { m.ballOut = !!O || T < (e.ballBack || 0); m.A.ballOut = m.ballOut; }
  if (!O) return;
  if (e.dead || e.school !== 'divine') { dropBall(e); if (e.local) orbWait(e, 'sendorb', ORB_AWAY); return; }
  if (T > O.u) { callBall(e); orbWait(e, 'sendorb', ORB_AWAY); return; }
  const fly = clamp((T - O.born) / (O.t0 - O.born), 0, 1), out = T >= O.t0;
  O.hit = Math.max(0, O.hit - dt * 5);
  const b = O.b, q = b.position;
  q.lerpVectors(O.from, O.p, out ? 1 : easeOut(fly));
  q.y += out ? Math.sin(T * 1.7) * .07 : Math.sin(fly * Math.PI) * .8;
  if (O.hit) { q.x += rnd(-.06, .06) * O.hit; q.z += rnd(-.06, .06) * O.hit; }
  b.turn();
  b.visible = !(e === me && scrying(me));
  const wake = clamp(1 - (T - O.shown) / ORB_SHOWS, 0, 1);
  b.scale.setScalar(.34 * (1 + .12 * wake));
  b.userData.m.uniforms.hot.value = .2 + wake + O.hit;
  const mine = me && me.team === e.team;
  O.ring.visible = out && O.sees && mine && O.floor > -5 && O.p.y - O.floor < 9;
  if (!out) { starMote(q.x, q.y, q.z); return; }
  holdLight(O, O.p, EL.divine.c, 26 + 40 * wake, 9);
  if (Math.random() < dt * 14) starMote(q.x + rnd(-.4, .4), q.y + rnd(-.4, .4), q.z + rnd(-.4, .4));
  if (O.sees && T > O.next) {
    O.next = T + ORB_SEES;
    O.shown = T;
    shock(v3(O.p.x, O.floor + .1, O.p.z), SPELLS.sendorb.r, EL.divine.c, .7);
    bubble(O.p, 1.6, EL.divine.c, .4);
    sfx('scrychime', O.p, .8);
  }
}

// ============================================================ SCRYING POOL: her own view goes to the ball
OWN.add('unscry');
SHAPE.unscry = [0];
EV.unscry = d => { const e = ents.get(d[0]); if (e) endScry(e); };
function endScry(e) {
  if (!e.st.scry) return;
  const brief = e.orb && !e.orb.sees;
  delete e.st.scry;
  if (brief) callBall(e, true);   // it only went out for this
  orbWait(e, 'scrypool', SPELLS.scrypool.cd);
  if (e === me) { CAM.jump = 1; sfx('scrychime', null, .6, .7); }
}
KIND.scry = (c, o, dir, t) => {
  const { sp, e } = c;
  if (has(e, 'scry')) { endScry(e); return; }
  const D = sp.dur * (1 + .15 * (c.rk - 1));
  setAct(e, 'gaze', D);
  if (!e.orb) {
    const p = t.clone(), L = p.distanceTo(o);
    if (L > sp.reach) p.lerpVectors(o, t, sp.reach / L);
    sendBall(e, p.addScaledVector(dir, -.6), D + 1, 4.2, false);
  }
  if (DRY.on) return;
  e.st.scry = { u: T + D, v: 1 };
  if (e.local) { e.dash = null; e.vel.x = e.vel.z = 0; }
  sfx('scryin', e.pos, 1.1);
  shock(e.pos, 1.8, EL.divine.c, .5);
  if (e === me) { SCRY.from = camera.position.clone(); SCRY.t = T; ui.banner('', 'Looking through the ball. Jump to stop', 1.8); }
  zones.push({ custom: true, step(dt) {
    if (!e.st.scry) return false;
    if (!has(e, 'scry') || !e.orb || e.dead) { endScry(e); return false; }
    if (Math.random() < dt * 20) { const a = rnd(6.283); starMote(e.pos.x + Math.cos(a) * .8, e.pos.y + rnd(0, .4), e.pos.z + Math.sin(a) * .8, 2); }
    return true;
  } });
};
const SCRY = { from: v3(), t: 0, el: null };
// the camera. 0 when she is looking out of her own eyes
function scryView() {
  if (!scrying(me)) return 0;
  const O = me.orb, k = easeOut(clamp((T - Math.max(SCRY.t, O.t0 - .15)) / .4, 0, 1)), d = camDir();
  camera.position.lerpVectors(SCRY.from, O.p, k);
  camera.lookAt(_b.copy(camera.position).add(d));
  camP.copy(camera.position);
  CAM.d = 0;
  CAM.jump = 1;
  me.model.root.visible = true;
  return save.fov + 6;
}
// true if her feet have to stay where they are. Jumping or dashing ends it
function scryStill() {
  if (!scrying(me)) return false;
  if (INPUT.jump || INPUT.dodge) { INPUT.jump = INPUT.dodge = false; bcast('unscry', [me.id]); }
  return true;
}
// the edge of the glass, round the whole picture
function scryGlass() {
  const on = scrying(me) && T > me.orb.t0 && screenNow === 'play' && !REPLAY.on && !KC.on;
  if (!SCRY.el) {
    if (!on) return;
    SCRY.el = document.createElement('div');
    SCRY.el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:1;opacity:0;transition:opacity .25s;background:radial-gradient(ellipse at 50% 50%,transparent 52%,rgba(150,136,255,.16) 66%,rgba(60,40,140,.5) 84%,rgba(14,8,40,.86) 100%);box-shadow:inset 0 0 90px rgba(190,176,255,.45)';
    document.body.insertBefore(SCRY.el, document.body.firstChild ? document.body.firstChild.nextSibling : null);
  }
  const o = on ? '1' : '0';
  if (SCRY.el.style.opacity !== o) SCRY.el.style.opacity = o;
}

// ============================================================ SEEING ENEMIES THROUGH WALLS. Only a picture, and only on the screen of whoever may see it
const SIGHTS = new Map();
const sightMat = () => lkMat('dvSm', () => new THREE.SpriteMaterial({ map: cvTex(64, 128, g => { g.clearRect(0, 0, 64, 128); g.filter = 'blur(4px)'; g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 26, 12, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 72, 17, 40, 0, 0, 7); g.fill(); g.filter = 'none'; g.globalCompositeOperation = 'destination-out'; g.filter = 'blur(5px)'; g.beginPath(); g.arc(32, 26, 6, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 72, 9, 30, 0, 0, 7); g.fill(); }), color: new THREE.Color(EL.divine.c).multiplyScalar(2), transparent: true, opacity: .8, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
const orbEyes = () => [...ents.values()].filter(e => me && e.team === me.team && orbOut(e) && e.orb.sees && T - e.orb.shown < ORB_SHOWS);
function stepSights() {
  const on = me && !me.dead && MS && MS.ph === 'fight' && screenNow === 'play' && !REPLAY.on && !KC.on;
  if (on) {
    const all = visionFor(me.team), E = all ? [] : orbEyes();
    if (all || E.length) for (const u of foes(me.team)) {
      if (!all && !E.some(e => Math.hypot(u.pos.x - e.orb.p.x, u.pos.z - e.orb.p.z) < SPELLS.sendorb.r && Math.abs(u.pos.y - e.orb.p.y) < 9)) continue;
      let o = SIGHTS.get(u.id);
      if (!o) { o = new THREE.Sprite(sightMat()); o.renderOrder = 19; scene.add(o); SIGHTS.set(u.id, o); }
      const h = u.minion ? u.h : 2.1 + giantBy(u) * 2.4;
      o.position.set(u.pos.x, u.pos.y + h * .5, u.pos.z);
      o.scale.set(h * .62, h * 1.2, 1);
      o.seen = T;
    }
  }
  for (const [id, o] of SIGHTS) if (o.seen !== T) { scene.remove(o); SIGHTS.delete(id); }
}

// ============================================================ FOR ONE TEAMMATE
CAST_FX.foretold = CAST_FX.secondchance = CAST_FX.lentmoment = c => setAct(c.e, 'raise', .6);
CAST_FX.fallingstar = c => setAct(c.e, 'raise', .4);
CAST_FX.moonbeam = c => setAct(c.e, 'gaze', .3);
CAST_FX.starlance = c => setAct(c.e, 'push', .4);
CAST_FX.illomen = c => setAct(c.e, 'push', .6);
// a thread of stars from the ball to whoever is being helped
function starThread(c, u) {
  const { e } = c;
  if (u === e) return;
  const a = scrying(e) ? e.orb.p.clone() : e.model.tip(v3()), b = midOf(u), n = Math.ceil(a.distanceTo(b) * 2);
  for (let i = 0; i < n; i++) { const k = i / n; P(lerp(a.x, b.x, k), lerp(a.y, b.y, k) + Math.sin(k * Math.PI) * .6, lerp(a.z, b.z, k), 0, .15, 0, .35 + k * .4, .13, .02, i % 3 ? 14 : 9, i % 2 ? NIGHT : STARGOLD, 1, { hdr: 2.8 }); }
}
const blessed = (c, u) => { starThread(c, u); burst(midOf(u), 20, { spd: [.6, 2.6], up: 1.2, rad: .4, life: [.5, 1.1], s0: .15, s1: .03, tile: 9, c: NIGHT, c2: STARGOLD, hdr: 2.4, drag: 2, spin: 2 }); shock(u.pos, 1.8, EL.divine.c, .4); if (isHost() && u !== c.e && !DRY.on) owe(c.e.id, 10); };
HELP.foretold = (c, u) => {
  const { sp, e } = c, D = sp.dur * (.85 + .15 * c.rk);
  blessed(c, u);
  sfx('scrychime', u.pos, 1.2);
  const mine = u.st.foretold = { u: T + D, v: sp.stop, by: e.id };
  // three splinters of glass turn round them until one of them is needed
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(lkGeo('dvSh', () => new THREE.OctahedronGeometry(.2).scale(.7, 1.5, .16)), lkMat('dvShM', () => new THREE.MeshPhysicalMaterial({ color: '#cfc6ff', roughness: .04, metalness: .1, transparent: true, opacity: .5, clearcoat: 1, flatShading: true, emissive: EL.divine.c, emissiveIntensity: 1.5, envMapIntensity: 2 }))); g.add(s); }
  addLive(g, D, k => {
    g.visible = u.st.foretold === mine && alive(u) && !has(u, 'hidden') && !seeFp(u);
    g.position.set(u.pos.x, u.pos.y + 1.05, u.pos.z);
    g.children.forEach((s, i) => { const a = T * 1.6 + i * 2.094; s.position.set(Math.cos(a) * .85, Math.sin(T * 2 + i * 2) * .2, Math.sin(a) * .85); s.rotation.set(.2, -a, .15 * Math.sin(T * 3 + i)); });
    g.scale.setScalar(easeOut(k * D * 5) * clamp((1 - k) * D * 5, .001, 1));
  });
};
FROM_HOST.add('foretold').add('undone').add('doomed');
SHAPE.foretold = [0, 1, 2];
SHAPE.undone = span(0, 6);
SHAPE.doomed = span(0, 6);
// host only, before the shield: takes most of one big hit away
function foreseen(u, by, a) {
  if (!has(u, 'foretold') || a < SPELLS.foretold.least || !by) return a;
  const q = u.st.foretold, cut = a * q.v;
  delete u.st.foretold;
  if (q.by !== u.id) owe(q.by, cut);
  const R = row(q.by);
  if (R) { R[14] = (R[14] || 0) + cut; H.stats = 1; }
  bcast('foretold', [u.id, q.by, Math.round(cut)]);
  return a - cut;
}
EV.foretold = d => {
  const u = ents.get(d[0]);
  if (!u) return;
  const p = midOf(u);
  delete u.st.foretold;
  cameTrue(d[1]);
  bubble(p, 1.7, EL.divine.c, .4); flash(p, EL.divine.c, 90, .35, 12);
  burst(p, 26, { spd: [2, 7], life: [.4, .9], s0: .16, s1: .07, tile: 5, c: NIGHT, c2: [1, 1, 1], hdr: 2, grav: 8, spin: 9 });
  sfx('orbbreak', p, 1);
  haWord(u, 'FORETOLD', '#e8e2ff', '#2a1a5a');
  if (me && (u === me || d[1] === me.id)) ui.num(u, '-' + d[2], '#c8bfff');
};
HELP.secondchance = (c, u) => {
  const { sp, e } = c, D = sp.dur * (1 + .12 * (c.rk - 1)), p = u.pos.clone();
  blessed(c, u);
  sfx('scrychime', u.pos, 1.3, .7);
  u.st.snapback = { u: T + D, v: Math.min(.6, sp.left * c.pw), by: e.id, x: p.x, y: p.y, z: p.z };
  const G2 = ghostBody(p, u.yaw, D, null, EL.divine.c), mine = u.st.snapback, L = live[live.length - 1];
  L.f = k => { G2.m.uniforms.a.value = (.8 + .3 * Math.sin(T * (4 + k * 10))) * (u.st.snapback === mine ? 1 : .001) * (camera.position.distanceTo(_a.set(p.x, p.y + 1.2, p.z)) > 1.6 ? 1 : .15); };
  if (u === me) ui.banner('', 'Second Chance: death takes you back here', 1.6);
};
HELP.lentmoment = (c, u) => {
  if (u === c.e) return;
  blessed(c, u);
  sfx('scryin', u.pos, .9, 1.4); sfx('tock', u.pos, .6, 1.4);
  clockFace(midOf(u), 1.3, .8, 7, UPV, 1.2);
  if (!u.local) return;
  const sec = c.sp.back * (.85 + .15 * c.rk);
  for (const k in SLOTS) if ((u.cd[k] || 0) > T) u.cd[k] = Math.max(T, u.cd[k] - sec);
  if (u === me) ui.banner('', c.e.name + ' lent you ' + Math.round(sec) + ' seconds', 1.4);
};

// ============================================================ GLIMPSE AHEAD
KIND.glimpse = c => {
  const { sp, e } = c, O = orbOut(e);
  setAct(e, 'spread', .7);
  sfx('scryin', e.pos, 1, 1.2);
  shock(e.pos, sp.r, EL.divine.c, .6);
  if (O) shock(O.p, sp.r, EL.divine.c, .6);
  if (c.own) for (const u of [...matesOf(e), e]) if (u.pos.distanceTo(e.pos) < sp.r || (O && u.pos.distanceTo(O.p) < sp.r)) sendHelp(c, u);
};
HELP.glimpse = (c, u) => {
  const { sp } = c, D = sp.dur * (.85 + .15 * c.rk);
  blessed(c, u);
  u.st.glimpse = { u: T + D, v: 1, by: c.e.id };
  if (!(has(u, 'haste') && u.st.haste.v > sp.val)) u.st.haste = { u: T + D, v: sp.val, el: 'divine', by: c.e.id };
};
// where enemy projectiles are going: beads of light along the way and a ring where each one lands
const GLIM = { beads: null, rings: null, most: 420, spots: 26 };
const _glm = new THREE.Matrix4(), _glq = new THREE.Quaternion(), _gls = v3(), _glp = v3(), _glv = v3(), _gln = v3(), _glc = new THREE.Color();
const GL_NEAR = new THREE.Color('#ff5a4a').multiplyScalar(2.6), GL_FAR = new THREE.Color(EL.divine.c2).multiplyScalar(1.7);
function glimParts() {
  const add = (g, n) => { const o = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), n); o.setColorAt(0, GL_FAR); o.frustumCulled = false; o.count = 0; o.renderOrder = 16; return o; };
  GLIM.beads = add(new THREE.OctahedronGeometry(.11), GLIM.most);
  GLIM.rings = add(mergeGeometries([new THREE.RingGeometry(.86, 1, 40), new THREE.RingGeometry(.3, .36, 28)]).rotateX(-Math.PI / 2), GLIM.spots);
  return [GLIM.beads, GLIM.rings];
}
function stepGlimpse() {
  const on = me && !me.dead && has(me, 'glimpse') && MS.ph === 'fight' && screenNow === 'play' && !REPLAY.on && !KC.on;
  if (!on) { if (GLIM.beads) GLIM.beads.visible = GLIM.rings.visible = false; return; }
  if (!GLIM.beads) glimParts();
  if (GLIM.beads.parent !== scene) scene.add(GLIM.beads, GLIM.rings);
  let n = 0, r = 0;
  for (const s of shots) {
    if (s.team === me.team || s.p.distanceTo(camera.position) > 70 || n > GLIM.most - 60) continue;
    const from = n, step = clamp(.9 / Math.max(6, s.v.length()), .012, .08), most = Math.min(Math.max(.1, s.life), 1.6);
    let near = 99, landed = null, t = 0, last = 0;
    _glp.copy(s.p); _glv.copy(s.v);
    for (let i = 0; i < 56 && t < most; i++, t += step) {
      if (s.sp.g) _glv.y -= s.sp.g * step;
      _gln.copy(_glp).addScaledVector(_glv, step);
      const f = ray(_glp, _gln, .05);
      if (f < 1) { landed = _gln.lerpVectors(_glp, _gln, f).clone(); break; }
      _glp.copy(_gln);
      near = Math.min(near, Math.hypot(_glp.x - me.pos.x, _glp.y - me.pos.y - 1, _glp.z - me.pos.z));
      if (t - last > step * 1.5 || !i) { last = t; const k = .7 + .5 * Math.sin(t * 22 - T * 16); GLIM.beads.setMatrixAt(n++, _glm.compose(_glp, _glq.identity(), _gls.setScalar(k))); }
    }
    const R = s.sp.splash || 0;
    if (landed) near = Math.min(near, landed.distanceTo(_gln.set(me.pos.x, me.pos.y + 1, me.pos.z)) - R);
    _glc.copy(near < 1.3 ? GL_NEAR : GL_FAR);
    for (let i = from; i < n; i++) GLIM.beads.setColorAt(i, _glc);
    if (landed && r < GLIM.spots) { const g = groundAt(landed.x, landed.z, landed.y + .8, .1), flat = g > landed.y - 1.2; GLIM.rings.setMatrixAt(r, _glm.compose(landed.setY(flat ? g + .09 : landed.y), _glq.identity(), _gls.setScalar(Math.max(.6, R)))); GLIM.rings.setColorAt(r++, _glc); }
  }
  for (const [o, c] of [[GLIM.beads, n], [GLIM.rings, r]]) { o.count = c; o.visible = c > 0; o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; }
}

// ============================================================ FALLING STAR AND MOONBEAM
BURST_IN.fallingstar = (c, t, r, D) => {
  const m = new THREE.Mesh(starShape(), starGold()), o = omenRing(r), high = Math.max(1.5, ray(v3(t.x, t.y + .5, t.z), v3(t.x, t.y + 14, t.z), .2) * 13.5), from = v3(t.x - 2.5 * high / 13.5, t.y + .4 + high, t.z + 1.5 * high / 13.5), was = from.clone();
  sfx('orbsend', t, .6, 1.5);
  o.position.set(t.x, t.y + .07, t.z);
  addLive(o, D + .15, k => { const s = k * (D + .15); o.rotation.y = s * 2; o.scale.setScalar(r * easeOut(s * 6)); o.material.opacity = .75 * clamp((D + .15 - s) * 7, 0, 1); });
  addLive(m, D, k => {
    m.position.lerpVectors(from, t, k * k);
    m.rotation.set(T * 9, T * 7, 0);
    m.scale.setScalar(.34);
    for (let i = 0; i < 3; i++) P(lerp(was.x, m.position.x, i / 3), lerp(was.y, m.position.y, i / 3), lerp(was.z, m.position.z, i / 3), rnd(-.3, .3), .4, rnd(-.3, .3), .35, .3, .04, i % 2 ? 14 : 9, i % 2 ? NIGHT : STARGOLD, 1, { hdr: 2.6 });
    was.copy(m.position);
  });
};
BURST_OUT.fallingstar = (c, t, r) => {
  const p = v3(t.x, t.y + .4, t.z);
  shock(t, r * 1.2, EL.divine.c2, .35);
  flash(p, EL.divine.c2, 60, .25, 9);
  decal(t, r * .7, 'divine', 6);
  burst(p, 20, { spd: [2, 7], up: 3, life: [.3, .7], s0: .16, s1: .03, tile: 9, c: STARGOLD, c2: NIGHT, hdr: 2.6, grav: 8, spin: 5 });
  sfx('orbclink', t, .9, rnd(.8, .95));
};
GROUNDED.add('fallingstar');
KIND.moonbeam = (c, o, dir) => {
  const { sp, e } = c, met = new Set(), w = sp.w * (1 + .08 * (c.rk - 1));
  doorRay(o, dir, sp.range).forEach(([a, b], i) => {
    const from = i || !e.model.root.visible || seatedAt(e, o) ? a : e.model.tip(v3());
    rayMesh(from, b, .15, 'divine', .2);
    rayMesh(from, b, .05, 'divine', .24);
    for (let k = 0; k < 2; k++) { const q = from.clone().lerp(b, Math.random()); starMote(q.x, q.y, q.z, .4); }
    if (Math.random() < .5) burst(b, 3, { spd: [1, 3], life: [.2, .4], s0: .1, s1: .02, tile: 14, c: NIGHT, c2: STARGOLD, hdr: 2.4 });
    for (const u of [...foes(e.team), ...matesOf(e)]) {
      if (met.has(u) || segUnit(a, b, u, w) < 0) continue;
      met.add(u);
      if (u.team === e.team) {
        mendMark(c, u);
        if (u.hp >= u.maxHp - .5) continue;
        starMote(u.pos.x + rnd(-.4, .4), u.pos.y + rnd(.3, 1.7), u.pos.z + rnd(-.4, .4), 1.5);
        if (c.own) giveHeal(e, u, sp.mend * c.pw);
        continue;
      }
      fxImpact('divine', midOf(u), .4);
      ctxHurt(c, u, sp.dmg, { st: sp.st });
    }
  });
};
REACH.push('moonbeam');

// ============================================================ WRITTEN IN THE STARS
// While it lasts, whatever this team throws with a main spell bends toward its enemies. Every machine bends its own copy of a shot the same way
const FATES = [];
const fateFor = team => FATES.find(f => f.team === team && f.u > T) || null;
const isMain = sp => sp.cat === 'pri' || !!sp.formHit || sp.id === 'lullclaw' || sp.id === 'dreadclaw';
function starSteer(s, dt) {
  if (!FATES.length || !isMain(s.sp) || s.back || s.mate || s.life <= 0 || !fateFor(s.team)) return;
  const sp = SPELLS.writtenstars, V = s.v.length();
  let b = null, bs = .55;
  for (const u of foes(s.team)) {
    if (has(u, 'hidden') || s.hit.has(u)) continue;
    const q = midOf(u).sub(s.p), L = q.length();
    if (L > sp.reach) continue;
    const k = q.dot(s.v) / (L * V || 1) - L * .004;
    if (k > bs) { bs = k; b = q.divideScalar(L || 1); }
  }
  if (b) s.v.addScaledVector(b, V * sp.bend * dt).setLength(V);
}
// host only: how much harder a main spell lands on somebody whose star is up
const inStars = (u, by, sp) => by && FATES.length && isMain(sp) && fateFor(by.team) && by.team !== u.team ? SPELLS.writtenstars.up : 1;
KIND.writtenstars = c => {
  const { sp, e } = c, D = sp.dur * (1 + .1 * (c.rk - 1)), o = omenRing(5);
  setAct(e, 'raise', 1);
  sfx('visionrise', e.pos, 1.2, 1.3);
  sfx('omenbell', e.pos, 1.4, 1.4);
  shock(e.pos, 7, EL.divine.c2, .7);
  addLive(o, 1.4, k => { o.position.set(e.pos.x, groundY(e.pos.x, e.pos.z, e.pos.y) + .08, e.pos.z); o.rotation.y = -k * 2; o.scale.setScalar(5 * easeOut(k * 3)); o.material.opacity = Math.min(1, (1 - k) * 2.5); });
  if (DRY.on) return;
  for (let i = FATES.length - 1; i >= 0; i--) if (FATES[i].u < T || FATES[i].e === e) FATES.splice(i, 1);
  const F = { e, team: e.team, u: T + D }, t0 = T, most = 12, L = [], g = new THREE.Group(), lines = [], at = Array.from({ length: most }, () => v3());
  FATES.push(F);
  if (me) ui.banner('', me.team === e.team ? 'Your main spells bend toward every enemy' : 'Your fate is written: main spells bend toward you', 2.2);
  for (let i = 0; i < most; i++) { const m = new THREE.Mesh(starShape(), starGold()); L.push(m); g.add(m); }
  for (let i = 1; i < most; i++) { const m = new THREE.Mesh(lkGeo('dvLn', () => new THREE.CylinderGeometry(.035, .035, 1, 5).rotateX(Math.PI / 2).translate(0, 0, .5)), starGold()); lines.push(m); g.add(m); }
  addLive(g, D, k => {
    const s = T - t0, on = FATES.includes(F) && F.u > T, grow = easeOut(s * 2.5) * clamp((D - s) * 3, 0, 1);
    let n = 0;
    if (on) for (const u of ents.values()) {
      if (u.team === e.team || !alive(u) || n >= most) continue;
      if (!has(u, 'fated')) u.st.fated = { u: F.u, v: 1, by: e.id };
      if (has(u, 'hidden') || seeFp(u)) continue;
      at[n++].set(u.pos.x, u.pos.y + 2.75 + giantBy(u) * 2.4 + .08 * Math.sin(T * 2 + u.id), u.pos.z);
    }
    L.forEach((m, i) => { m.visible = i < n; if (i < n) { m.position.copy(at[i]); m.rotation.y = T * 2 + i; m.scale.setScalar(.001 + .42 * grow); } });
    lines.forEach((m, i) => { m.visible = i < n - 1; if (!m.visible) return; m.position.copy(at[i]); m.lookAt(at[i + 1]); m.scale.set(1, 1, Math.max(.01, at[i].distanceTo(at[i + 1]) * grow)); });
  });
};
ON_CLEAR.push(() => { FATES.length = 0; });

// ============================================================ SIDESTEP FATE
function makeFalseImage(col, by) {
  const e = ents.get(by), m = makeWizard(e ? e.skinCode : '0', e ? TEAMS[e.team].col : col, 'divine'), still = v3();
  HELD.divine(m);
  trimShadows(m.root);
  return { root: m.root, h: 1.9, r: .48, hit() { m.hit(); }, attack() { }, update(dt) { m.update(dt, still, m.root.rotation.y, 0, true, {}); }, dispose() { m.dispose(); m.orb.userData.m.dispose(); } };
}
UNIT.falseimage = { make: makeFalseImage, el: 'divine', hp: 45, cd: 9, ahead: 0, fixed: 1, folds: 1 };
UNIT_IDS.push('falseimage');
KIND.fatestep = (c, o, dir) => {
  const { sp, e } = c;
  delete e.st.scry;
  burst(v3(e.pos.x, e.pos.y + 1, e.pos.z), 22, { spd: [.5, 3], rad: .4, life: [.4, .9], s0: .16, s1: .03, tile: 9, c: NIGHT, c2: STARGOLD, hdr: 2.4, drag: 2, spin: 2 });
  if (isHost() && !REPLAY.on && !DRY.on) {
    for (const m of [...minions.values()]) if (m.kind === 'falseimage' && m.by === e.id) killMinion(m);
    const id = H.minId++;
    minions.set(id, new Minion(id, 'falseimage', e.team, e.pos.clone(), e.yaw, { hp: UNIT.falseimage.hp * c.pw, by: e.id, dmg: 0, u: T + sp.dur, sp }));
  }
  KIND.dash(c, o, dir);
};
MOVERS.add('fatestep');

// ============================================================ PROPHECIES
// ---- Prophecy of Doom. The mark travels with the hit, and its strength is how much it heals
const enemyAt = (e, o, dir, range) => aimedAt(e, o, dir, range, .95);
KIND.doomsaid = (c, o, dir) => {
  const { sp, e } = c;
  setAct(e, 'raise', .8);
  sfx('omenbell', e.pos, 1);
  if (!c.own) return;
  const u = enemyAt(e, o, dir, sp.range);
  if (!u) { unsaid(c, 'Look at an enemy first'); return; }
  ctxHurt(c, u, sp.dmg, { st: ['doom', sp.dur, clamp(c.pw, .2, 4)] });
};
STATES.add('doom').add('jinx').add('starmark');
NEW_AILS.push('doom', 'jinx', 'starmark');
const DOOMCOL = '#ff8a7a';
HIT_SEEN.doomsaid = u => {
  const p = midOf(u), D = SPELLS.doomsaid.dur, end = T + D;
  sfx('omenbell', p, 1.4, .8);
  shock(u.pos, 2.4, DOOMCOL, .5);
  const o = new THREE.Sprite(Object.assign(new THREE.SpriteMaterial({ map: omenArt(), color: new THREE.Color(DOOMCOL).multiplyScalar(2.4), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), { own: true })), skull = new THREE.Sprite(Object.assign(new THREE.SpriteMaterial({ map: signMap('skull'), color: new THREE.Color(DOOMCOL).multiplyScalar(2.6), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), { own: true }));
  skull.scale.setScalar(.36); o.add(skull);
  o.renderOrder = skull.renderOrder = 18;
  addLive(o, D, k => { o.visible = has(u, 'doom') && alive(u) && !has(u, 'hidden') && !seeFp(u); o.position.set(u.pos.x, u.pos.y + (u.minion ? u.h : 2) + .85, u.pos.z); o.material.rotation = T * .8; o.scale.setScalar(1.05 + .06 * Math.sin(T * 5)); o.material.opacity = skull.material.opacity = Math.min(1, k * 20, (1 - k) * 8); });
};
// host only: u is really dead now
function doomPaid(u) {
  if (!has(u, 'doom')) return;
  const q = u.st.doom, e = ents.get(q.by);
  if (!e || e.team === u.team) return;
  bcast('doomed', [u.id, e.id, r2(u.pos.x), r2(u.pos.y), r2(u.pos.z), q.v, 0]);
  const sp = SPELLS.doomsaid;
  for (const w of ents.values()) if (w.team === e.team && alive(w) && (w.pos.distanceTo(u.pos) < sp.r || w.pos.distanceTo(e.pos) < sp.r)) EV.hl([e.id, w.id, sp.heal * q.v]);
}
EV.doomed = d => {
  const e = ents.get(d[1]), p = v3(d[2], d[3], d[4]);
  cameTrue(d[1], 2);
  shock(p, SPELLS.doomsaid.r * .7, EL.divine.c2, .8); lightPillar(p, .9, .8);
  sign(v3(p.x, p.y + 2, p.z), 'star', EL.divine.c2, 1.8, .9, { roll: 0, spin: .3, grow: .5 });
  sfx('omenbell', p, 1.8, 1.3);
  if (e && e === me) ui.banner('', 'The prophecy came true', 1.6);
};
// ---- Circle of Omens
BURST_IN.omencircle = (c, t, r, D) => {
  const o = omenRing(r), S = [];
  setAct(c.e, 'spread', .8);
  o.position.set(t.x, t.y + .07, t.z);
  sfx('omenbell', t, 1, 1.2);
  addLive(o, D + .35, k => { const s = k * (D + .35), q = clamp(s / D, 0, 1); o.rotation.y = q * q * 3; o.scale.setScalar(r * easeOut(s * 3)); o.material.opacity = (.35 + .65 * q) * clamp((D + .35 - s) * 3, 0, 1); });
  // twelve stars rise from the rim, one after another. When all of them are up, it happens
  for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(starShape(), starGold()); m.scale.setScalar(.001); S.push(m); }
  const g = new THREE.Group(); g.add(...S);
  g.position.copy(t);
  addLive(g, D + .12, k => { const s = k * (D + .12); S.forEach((m, i) => { const a = i * .5236 - s * .3, up = clamp((s - i * D / 13) * 3, 0, 1), fall = smooth01(s, D - .16, D); m.position.set(Math.cos(a) * r * .93 * (1 - fall), .4 + up * 1.5 - fall * 1.2, Math.sin(a) * r * .93 * (1 - fall)); m.scale.setScalar(.001 + .24 * easeOut(up)); m.rotation.y = T * 2 + i; }); });
};
BURST_OUT.omencircle = (c, t, r) => {
  const { sp, e } = c;
  let any = 0;
  lightPillar(t, r * .8, .7);
  shock(t, r * 1.2, EL.divine.c2, .5); decal(t, r * .85, 'divine', 10); shakeAt(t, .5); sfx('omenbell', t, 1.6, .7);
  for (const u of foes(e.team)) if (!u.minion && Math.hypot(u.pos.x - t.x, u.pos.z - t.z) < r + PR && Math.abs(u.pos.y - t.y) < 3.5) any = 1;
  for (const u of [...matesOf(e), e]) if (alive(u) && Math.hypot(u.pos.x - t.x, u.pos.z - t.z) < r + .4 && Math.abs(u.pos.y - t.y) < 3.5) { mendFx(sp, u); if (c.own) giveHeal(e, u, sp.mend * c.pw); }
  if (any && c.own) cameTrue(e.id);   // somebody stood where she said they would
};
// ---- Ill Omen
SHOT_STEP.illomen = s => {
  if (!s.told) { s.told = 1; if (foretoldNow(s.c.e)) s.sp = Object.assign({}, s.sp, { st: ['jinx', s.sp.st[1], 2] }); }   // foretold: two spells instead of one
  if (Math.random() < .5) P(s.p.x + rnd(-.3, .3), s.p.y + rnd(-.3, .3), s.p.z + rnd(-.3, .3), 0, .2, 0, .7, .4, 1, 2, [.05, .02, .12], .6, { add: 0 });
};
HIT_SEEN.illomen = u => { sign(v3(u.pos.x, u.pos.y + 2.2, u.pos.z), 'moon', EL.divine.c, .7, 1, { roll: 0, grow: .3 }); sfx('omenbell', midOf(u), 1, .6); if (u === me) ui.banner('', 'Ill Omen: your next spell will fizzle', 1.8); };
OWN.add('fizzled');
SHAPE.fizzled = [0];
// on the machine of whoever is casting. True: nothing comes of this one
function fizzles(e, sp, slot) {
  if (!has(e, 'jinx') || sp.cat === 'pri' || sp.cat === 'innate' || slot === 'punch' || sp.formHit) return false;
  e.cd[slot] = T + (sp.cat === 'ult' ? 1 : 2.5);
  e.cd[slot + 'L'] = e.cd[slot] - T;
  e.gcd = T + .3;
  bcast('fizzled', [e.id]);
  return true;
}
EV.fizzled = d => {
  const e = unit(d[0]), q = e && e.st.jinx;
  if (!q) return;
  if (--q.v <= 0) delete e.st.jinx;
  cameTrue(q.by);
  const by = ents.get(q.by), p = midOf(e);
  if (isHost() && by) owe(by.id, 20);
  puffs(p, 12, 2.6, [.14, .09, .28], .5, .6);
  burst(p, 14, { spd: [1, 4], life: [.3, .7], s0: .1, s1: .02, tile: 14, c: NIGHT, hdr: 2, grav: 5 });
  haWord(e, 'FIZZLE', '#c8bfff', '#1a0f3a');
  sfx('fizzle', p, 1.5);
};

// ---- Starlight Lance: host only. Somebody on her side has hit whoever she marked
function starTithe(u, by, lingering) {
  if (lingering || !by || !has(u, 'starmark') || T < (u.titheT || 0)) return;
  const q = u.st.starmark, w = by.minion ? ents.get(by.by) : by, e = ents.get(q.by);
  if (!w || !e || w === e || w.team !== e.team || !alive(w) || w.hp >= w.maxHp) return;
  u.titheT = T + .4;
  EV.hl([e.id, w.id, SPELLS.starlance.tithe]);
}

// ============================================================ THE FIRST DEATH THAT DOES NOT HAPPEN: Second Chance and The Grand Vision
// somewhere to stand: the spot itself, or, if the floor there is gone (a pit, a drill, the edge), the last floor under their feet, or a place of their own to start from
function floorFor(u, p) {
  const ok = q => q && q.y > -5 && groundAt(q.x, q.z, q.y + 1, .1) > Math.max(-5, q.y - 3);
  if (ok(p)) return p;
  const past = [...(u.past || [])].reverse().find(q => q.g && ok(q));
  return past || (W.spawns[u.team] || W.spawns[0]).find(ok) || null;
}
// host only, for every way of dying. True: they live
function undone(u) {
  if (u.minion || !body(u)) return false;
  if (T < (u.undoneU || 0)) { if (u.hp <= 0) u.hp = 1; return true; }
  let q, hp, p = u.pos;
  if (has(u, 'snapback')) { q = u.st.snapback; hp = u.maxHp * q.v; p = floorFor(u, q) || q; delete u.st.snapback; }
  else {
    const V = visionFor(u.team);
    if (!V || V.used.has(u.id)) return false;
    p = floorFor(u, p);
    if (!p) return false;
    V.used.add(u.id);
    q = { by: V.e.id }; hp = u.maxHp * V.left;
  }
  u.undoneU = T + .9;
  u.hp = Math.max(1, Math.round(hp));
  if (q.by !== u.id) owe(q.by, 50);
  bcast('undone', [u.id, q.by, r2(p.x), r2(p.y), r2(p.z), u.hp, p === u.pos ? 0 : 1]);
  return true;
}
EV.undone = d => {
  const u = ents.get(d[0]), from = u && u.pos.clone();
  if (!u) return;
  for (const n of ['burn', 'poison', 'bleed', 'venom', 'stun', 'freeze', 'root', 'float', 'grab', 'snapback', 'doom']) delete u.st[n];
  u.hp = d[5];
  u.st.safe = { u: T + .9, v: 1 };
  if (d[6]) {
    if (isHost() && carrying(u)) dropFlag(u, from);
    u.pos.set(d[2], d[3] + .05, d[4]);
    u.vel.set(0, 0, 0);
    u.dash = u.leap = null;
    u.buf.length = 0;
    if (!u.local) u.home = { x: d[2], y: d[3], z: d[4], u: T + 1.2 };   // news from before this, still on its way, must not drag them back
    startWarp(u, from, 'divine');
    fxImpact('divine', v3(from.x, from.y + 1, from.z), 1.6);
  }
  const p = midOf(u);
  cameTrue(d[1]);
  flash(p, EL.divine.c2, 220, .6, 20); bubble(p, 2.6, EL.divine.c, .5); shock(u.pos, 4, EL.divine.c2, .6);
  sign(v3(p.x, p.y + .6, p.z), 'eye', EL.divine.c2, 1.6, .9, { roll: 0, grow: .5 });
  haWord(u, 'NOT TODAY', '#fff0c8', '#2a1a5a');
  sfx('undo', p, 1.7);
  if (u === me) { FX.flashA = .4; FX.flashC.set(EL.divine.c); ui.banner('', 'That death did not happen', 1.8); }
};

// ============================================================ WHAT SHE HOLDS, EVERY FRAME, AND WHAT COMPUTER WIZARDS DO
HELD.divine = m => {
  noStaff(m);
  const o = m.orb = makeBall(m.kit.staff, .14), update = m.update, tip = m.tip, gone = m.dispose;
  m.root.add(o);
  m.update = function (dt, v, yaw, pitch, g, st) {
    update.call(this, dt, v, yaw, pitch, g, st);
    const A = this.A, B = A.ballAt || [0, 1.24, .47], ball = this.ball && this.ball.visible;
    o.visible = !this.ballOut && !this.ghosted && !st.hidden && !ball && !(CUT.on && CUT.k === 'divine' && this === PV.m && CUT.t < 5.3);
    if (st.emo) o.position.set(.55, 1.25 + this.body.position.y + Math.sin(T * 1.6) * .05, .3);
    else o.position.set(...B);
    o.scale.setScalar(.14 * (1 + A.cast * .15));
    o.userData.m.uniforms.hot.value = A.cast * 1.2;
    o.turn();
  };
  m.tip = function (out) {
    if (this.ballOut) return tip.call(this, out);
    if (this.ghosted && FPV.on && FPV.m && FPV.m.orb) return FPV.m.orb.getWorldPosition(out).sub(camera.position).multiplyScalar(1 / FPV.k).add(camera.position);
    return o.getWorldPosition(out);
  };
  m.dispose = function () { o.userData.m.dispose(); gone.call(this); };
};
EACH_FRAME.push(dt => {
  for (const e of ents.values()) {
    if (e.school === 'divine' || e.orb) stepBall(e, dt);
    if (has(e, 'starmark') && alive(e) && !has(e, 'hidden') && !seeFp(e) && Math.random() < dt * 14) { const a = T * 3; P(e.pos.x + Math.cos(a) * .35, e.pos.y + 2.15, e.pos.z + Math.sin(a) * .35, 0, .1, 0, .4, .16, .04, 9, STARGOLD, 1, { hdr: 2.6 }); }
    if (has(e, 'jinx') && alive(e) && !seeFp(e) && Math.random() < dt * 9) P(e.pos.x + rnd(-.3, .3), e.pos.y + 2.1, e.pos.z + rnd(-.3, .3), 0, .25, 0, .9, .3, .7, 2, [.07, .03, .18], .6, { add: 0, fin: .2 });
  }
  stepSights(); stepGlimpse(); scryGlass();
});
ON_CLEAR.push(() => {
  for (const e of ents.values()) { dropBall(e); e.toldAt = -9; e.ballBack = 0; e.undoneU = 0; }
  for (const o of SIGHTS.values()) scene.remove(o);
  SIGHTS.clear();
});
GROUNDED.add('omencircle');
Object.assign(BOT_HELP, { glimpse: (e, s) => shots.filter(q => q.team !== e.team && q.p.distanceTo(e.pos) < 16).length > 1 });
Object.assign(BOT_USE, {
  sendorb: (e, t, s, dist) => !e.orb && dist < 28,
  scry: () => false,   // a computer wizard has no use for a second pair of eyes
  fatestep: (e, t, s, dist, low) => low && dist < 14,
  writtenstars: (e, t, s, dist) => dist < 34 && [...foes(e.team)].filter(body).length > 0,
  doomsaid: (e, t, s, dist) => dist < s.range && t.hp < t.maxHp * .7,
  grandvision: e => matesOf(e).concat(e).some(u => u.hp < u.maxHp * .6 && underFire(u))
});
Object.assign(WORN, { foretold: 'foretold', secondchance: 'snapback' });
Object.assign(supportLabels, { scry: ['Scrying', '#c8bfff'], foretold: ['Wound foretold', '#c8bfff'], snapback: ['Second chance', '#ffe6a6'], glimpse: ['Glimpse ahead', '#c8bfff'], doom: ['Doomed', '#ff9a8a'], jinx: ['Ill omen', '#b9a8ff'], starmark: ['Starmarked', '#ffe6a6'], fated: ['Fate is written: they cannot miss', '#ffe6a6'] });

addLayers({
  divine_c: [['o', .22, 'sine', 1180, 1760, 0, .2], ['o', .26, 'triangle', 1770, 2360, 0, .07, .02], ['n', .1, 'bandpass', 3600, 6200, 1.6, .25]],
  divine_i: [['o', .45, 'sine', 1568, 1560, 0, .2], ['o', .5, 'sine', 2349, 2340, 0, .1, .02], ['n', .1, 'highpass', 3000, 4600, .9, .45], ['o', .16, 'sine', 180, 64, 0, .6]],
  orbsend: [['o', .5, 'sine', 330, 880, 0, .3], ['o', .5, 'triangle', 495, 1320, 0, .1, .03], ['n', .4, 'bandpass', 900, 3400, 1.6, .4]],
  scrychime: [['o', .7, 'sine', 988, 986, 0, .22], ['o', .8, 'sine', 1480, 1478, 0, .16, .07], ['o', .9, 'sine', 1976, 1973, 0, .1, .14]],
  scryin: [['o', .8, 'sine', 220, 660, 0, .3], ['n', .8, 'lowpass', 400, 2600, 2, .5], ['o', .7, 'triangle', 662, 988, 0, .1, .1]],
  orbclink: [['o', .28, 'triangle', 2480, 2440, 0, .28], ['o', .2, 'sine', 3700, 3650, 0, .14], ['n', .04, 'highpass', 4200, 3000, 1, .7]],
  orbbreak: [['n', .45, 'highpass', 3000, 6000, .9, .8], ['o', .5, 'triangle', 2600, 1500, 0, .18], ['o', .45, 'sine', 3500, 2500, 0, .12, .03], ['o', .25, 'sine', 170, 50, 0, .8]],
  omenbell: [['o', 1.8, 'sine', 262, 261, 0, .5], ['o', 1.5, 'sine', 629, 626, 0, .24], ['o', 1.1, 'triangle', 943, 938, 0, .12], ['o', .8, 'sine', 1415, 1408, 0, .1], ['n', .05, 'bandpass', 1800, 900, 1.4, .5]],
  undo: [['o', .5, 'sine', 1760, 440, 0, .3], ['n', .5, 'bandpass', 5200, 700, 1.6, .6], ['o', .9, 'sine', 523, 1047, 0, .34, .42], ['o', .9, 'sine', 784, 1568, 0, .2, .46], ['o', .4, 'sine', 90, 45, 0, .9, .4]],
  visionrise: [['o', 3, 'sine', 65, 98, 0, .9], ['o', 2.8, 'triangle', 196, 294, 0, .22, .2], ['n', 3, 'lowpass', 240, 2200, 1.4, .8], ['o', 2.2, 'sine', 587, 880, 0, .16, .8], ['o', 2, 'sine', 880, 1319, 0, .1, 1.1]]
}, { orbsend: -15, scrychime: -18, scryin: -15, orbclink: -14, orbbreak: -13, omenbell: -14, undo: -10, visionrise: -7 });
