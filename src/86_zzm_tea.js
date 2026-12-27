// ============================================================ THE TEA WITCH: potions that stand around the arena, and what happens when somebody touches one
const POTS = [];                         // every pot standing in the arena, hers and other witches'
const HONEY = EL.tea.l, CREAM = EL.tea.l2;
const brewCol = e => (BREWS[e && e.brew] || EL.tea).col || EL.tea.c;
const potsOf = e => POTS.filter(q => q.e === e && !q.gone);
const steepOf = q => clamp((T - q.t0) / STEEP_FOR, 0, 1), strengthOf = q => 1 + (STEEP_UP - 1) * steepOf(q);

// ---- shapes
const chinaMat = (col = '') => lkMat('twCh' + col, () => new THREE.MeshStandardMaterial(col ? { color: new THREE.Color(col).lerp(new THREE.Color('#ffffff'), .25), roughness: .16, emissive: col, emissiveIntensity: .38, envMapIntensity: 1.3 } : { color: '#f7ead8', roughness: .16, emissive: '#5a3a24', emissiveIntensity: .25, envMapIntensity: 1.3 }));
const liquidMat = col => lkMat('twLq' + col, () => gm(col, 2.6, { color: '#1a100a', roughness: .1 }));
const glassMat = () => lkMat('twGl', () => new THREE.MeshStandardMaterial({ color: '#e8fbff', roughness: .04, transparent: true, opacity: .3, depthWrite: false, envMapIntensity: 1.8 }));
const corkMat = () => lkMat('twCk', () => new THREE.MeshStandardMaterial({ color: '#b8834e', roughness: .9 }));
const teapotGeo = () => lkGeo('twPt', () => welded([potBody(), potLid(), potSpout(), potHandle(), new THREE.SphereGeometry(.05, 12, 9).translate(0, .67, 0), lathe([[0, -.05], [.34, -.05], [.44, -.01], [.45, .01], [.33, -.02], [0, -.02]], 30)]));
const teaTrim = () => lkGeo('twTr', () => welded([new THREE.TorusGeometry(.352, .02, 7, 36).rotateX(Math.PI / 2).translate(0, .3, 0), new THREE.TorusGeometry(.27, .016, 7, 32).rotateX(Math.PI / 2).translate(0, .475, 0), new THREE.SphereGeometry(.053, 12, 9).translate(0, .67, 0)]));
const flaskGeo = () => lkGeo('twFk', () => welded([lathe([[0, -.2], [.1, -.19], [.19, -.1], [.205, 0], [.17, .11], [.08, .19], [.065, .24], [.065, .32], [.085, .33], [.085, .36], [.06, .36]], 22)]));
const cupGeo = () => lkGeo('twCp', () => welded([lathe([[0, -.02], [.07, -.02], [.09, .01], [.17, .1], [.19, .2], [.178, .2], [.15, .1], [.06, .03], [0, .03]], 24), new THREE.TorusGeometry(.055, .014, 7, 16).translate(.2, .11, 0), lathe([[0, -.05], [.16, -.05], [.27, -.015], [.28, 0], [.16, -.03], [0, -.03]], 28)]));
LOOK.flask = (sp, by) => {
  const g = new THREE.Group(), k = sp && sp.count ? .82 : 1, liq = new THREE.Mesh(lkGeo('twFq', () => lathe([[0, -.18], [.09, -.17], [.17, -.09], [.185, 0], [.16, .07], [0, .07]], 18)), liquidMat(brewCol(by)));
  g.add(liq, new THREE.Mesh(flaskGeo(), glassMat()), new THREE.Mesh(lkGeo('twFc', () => new THREE.CylinderGeometry(.06, .05, .12, 10).translate(0, .39, 0)), corkMat()));
  g.scale.setScalar(k);
  return inGroup([9, 0, 4], g);
};
LOOK.saucer = (sp, by) => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(cupGeo(), chinaMat()), new THREE.Mesh(lkGeo('twCq', () => new THREE.CircleGeometry(.165, 22).rotateX(-Math.PI / 2).translate(0, .15, 0)), liquidMat(brewCol(by))));
  return inGroup([0, 16, 0], g);
};
LOOK.menucup = () => { const o = LOOK.saucer(), g = new THREE.Group(); o.scale.setScalar(.62); g.add(o); return g; };
RINGS.tea = { flow: [.026, '#f0a84a', '#ffe9c4', .03, 0], look: 'menucup', n: 5, s: 1 };

// ---- steam and splashes
const teaSteam = (x, y, z, size = .14, up = 1, a = .2) => P(x, y, z, rnd(-.12, .12), rnd(.5, .9) * up, rnd(-.12, .12), rnd(.7, 1.3), size, size * 3, 2, [.9, .88, .84], a, { add: .25, drag: .5, fin: .25, spin: rnd(-1, 1) });
const splashTea = (p, l, n = 18, spd = 6) => { burst(p, n, { spd: [spd * .3, spd], up: 2.4, life: [.35, .8], s0: .13, s1: .03, tile: 14, c: l, c2: CREAM, a: .95, add: .3, hdr: 1.7, grav: 13 }); puffs(p, 5, 2, [.9, .88, .84], .3, .22, .2); };
TRAIL.tea = (x, y, z, v, big) => { if (Math.random() < .45) teaSteam(x, y, z, .1 * big, .5, .22); else P(x, y, z, v.x * .1 + rnd(-.5, .5), rnd(-.2, .6), v.z * .1 + rnd(-.5, .5), rnd(.25, .5), .07 * big, .02, 14, Math.random() < .6 ? HONEY : CREAM, .95, { hdr: 1.8, grav: 6 }); };
IMPACT.tea = (p, s) => splashTea(p, HONEY, 16 * s, 6 * s);
DECALS.tea = (g, blot) => { blot('#4a2a12', 26, 70, 26); g.strokeStyle = 'rgba(240,190,120,.55)'; g.lineWidth = 7; g.beginPath(); g.arc(8, -6, 74, .3, 6.1); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(4, -2, 62, 1, 5.6); g.stroke(); };

// ============================================================ MAIN SPELLS: whatever she brewed last goes into what she throws
// foe: what it adds to the shot. mate: what it adds for a teammate
const DOSE = {
  mendtea: { mate: (c, u) => { if (c.own) giveHeal(c.e, u, 6 * c.pw); } },
  barktea: { mate: (c, u) => armourUp(c, u, 7 * c.pw, PLATE_CAP, PLATE_DUR) },
  mintrush: { mate: (c, u) => { if (!has(u, 'haste')) u.st.haste = { u: T + 1.5, v: 1.2, el: 'tea', by: c.e.id }; } },
  moonmilk: { foe: { st: ['wither', 2, .12] } },
  dragonchai: { foe: { hot: 1.15 } },
  bitterbrew: { foe: { st: ['poison', 2, 4] } },
  chamomile: { foe: { st: ['slow', 1.2, .75] } },
  gingerfizz: { foe: { kb: 8 } }
};
const dosed = s => {
  if (s.dosed) return;
  const d = DOSE[s.brew = s.c.e.brew];
  s.dosed = true;
  if (!d || !d.foe) return;
  s.sp = Object.assign({}, s.sp, d.foe);
  if (d.foe.hot) s.sp.dmg *= d.foe.hot;
};
// a bottle curves to the hurt teammate it was thrown at, breaks on any who needs it, and flies past one who does not
SHOT_STEP.hotbrew = SHOT_STEP.doublepour = (s, dt) => {
  dosed(s);
  if (s.life <= 0) return;
  const e = s.c.e;
  if (s.mate === undefined) s.mate = e.bot ? (T - (e.shootAt || -9) < .15 ? e.shootU : null) : mateAt(e, s.p, e === me ? camDir() : s.v.clone().normalize(), 34, .985);
  if (s.mate && alive(s.mate) && wantsIt(s.mate, s.sp)) {
    const V = s.v.length();
    s.v.addScaledVector(_a.copy(midOf(s.mate)).sub(s.p).normalize(), V * 9 * dt).setLength(V);
    s.v.y += s.sp.g * dt;
  }
  _b.copy(s.p).addScaledVector(s.v, dt);
  for (const u of matesOf(s.c.e)) if (wantsIt(u, s.sp) && segUnit(s.p, _b, u, s.sp.r + .1) >= 0) { s.life = 0; return; }
};
SHOT_END.hotbrew = SHOT_END.doublepour = s => {
  const R = s.sp.splash * (1 + .06 * (s.c.rk - 1)), b = BREWS[s.brew];
  shock(s.p, R, b ? b.col : EL.tea.c, .35);
  if (s.own) for (const u of matesOf(s.c.e)) if (midOf(u).distanceTo(s.p) < R + .6) sendHelp(s.c, u);
};
SHOT_STEP.saucers = (s, dt) => {
  dosed(s);
  mendShot(s, dt);
};
const brokenCup = (p, s, n) => { bits(p, 'cup', n * s, 5); splashTea(p, HONEY, 10 * s, 6); };
HIT_LOOK.hotbrew = HIT_LOOK.doublepour = (p, s) => { bits(p, 'glass', 6 * s, 5); splashTea(p, HONEY, 14 * s, 7); };
HIT_LOOK.saucers = (p, s) => brokenCup(p, s, 6);
for (const id of ['hotbrew', 'saucers', 'doublepour']) HELP[id] = (c, u) => {
  const { e, sp } = c, d = DOSE[e.brew], b = BREWS[e.brew];
  mendFx(sp, u);
  if (b) burst(midOf(u), 8, { spd: [.6, 2.4], up: 1, life: [.4, .8], s0: .1, s1: .02, tile: 14, c: b.l, hdr: 2.2, drag: 2 });
  if (c.own) giveHeal(e, u, sp.mend * c.pw);
  if (d && d.mate) d.mate(c, u);
};

// ============================================================ POTS
// what her team sees over a pot. It shows through walls, so they can find it
const potSign = id => lkMat('twSg' + id, () => new THREE.SpriteMaterial({ map: cvTex(128, 128, g => {
  const b = BREWS[id];
  g.fillStyle = 'rgba(20,12,8,.78)'; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill();
  g.strokeStyle = b.col; g.lineWidth = 7; g.stroke();
  g.translate(64, 64); g.scale(2.9, 2.9); g.translate(-12, -12);
  g.lineWidth = 2; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(GLYPH[b.glyph]));
}), color: new THREE.Color(2.1, 2.1, 2.1), transparent: true, opacity: 1, depthTest: false, depthWrite: false }));
const potRing = col => new THREE.Mesh(lkGeo('twRg', () => new THREE.RingGeometry(.9, 1, 48).rotateX(-Math.PI / 2)), lkMat('twRg' + col, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.6), transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })));
// how far a pot reaches, drawn on the floor for her team
const potReach = (col, r) => {
  const o = new THREE.Mesh(lkGeo('twRw' + r, () => new THREE.RingGeometry(r - .09, r, 72).rotateX(-Math.PI / 2)), lkMat('twRw' + col, () => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .4, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })));
  o.position.y = .08;
  o.renderOrder = 10;
  return o;
};
const onHerSide = e => !me || me.team === e.team;
function potModel(id, mine) {
  const g = new THREE.Group(), b = BREWS[id], pot = new THREE.Mesh(teapotGeo(), chinaMat(mine ? b.col : '')), trim = new THREE.Mesh(teaTrim(), mine ? liquidMat(b.col) : liquidMat(EL.tea.c));
  pot.castShadow = true;
  const q = new THREE.Group();
  q.add(pot, trim);
  q.scale.setScalar(1.15);
  q.position.y = .07;
  g.add(q);
  g.userData.q = q;
  return g;
}
// anybody on her side can drink a good one, if it would do something for them
function wouldDrink(u, q) {
  if (u.team !== q.e.team || u.dead || has(u, 'bird')) return false;
  if (u.sips && T < (u.sips[q.sp.id] || 0)) return false;
  if (q.sp.id === 'mendtea') return u.hp < u.maxHp - 8;
  if (q.sp.id === 'barktea') return !(u.shieldU > T + 1.5 && u.shield > q.sp.amt * .5);
  if (q.sp.id === 'moonmilk') return !has(u, 'hidden') && !carrying(u);
  if (q.sp.id === 'mintrush') return !has(u, 'haste') && !carrying(u);
  return !has(u, 'spice');
}
// a pot sends a cup across to somebody only when it matters, so that a fight does not start with empty pots
function needsCup(u, q) {
  if (!wouldDrink(u, q)) return false;
  const id = q.sp.id, busy = underFire(u);
  if (id === 'mendtea') return u.hp < u.maxHp - 20;
  if (id === 'moonmilk') return busy && u.hp < u.maxHp * .45;
  if (id === 'mintrush') return busy || has(u, 'slow') || has(u, 'root');
  if (id === 'dragonchai') return busy || foes(u.team).some(f => f.hurtT && T - f.hurtT < 1.6 && f.pos.distanceTo(u.pos) < 24 && exposed(midOf(u), f, midOf(f)));
  return busy;
}
// the cup that flies across. then: what happens when it gets there
function pourCup(q, u, then) {
  const o = LOOK.saucer(null, { brew: q.sp.id }), from = v3(q.p.x, q.p.y + .8, q.p.z), D = .3;
  o.scale.setScalar(1.3);
  addLive(o, D, k => {
    const m = midOf(u);
    o.position.set(lerp(from.x, m.x, k), lerp(from.y, m.y, k) + Math.sin(k * Math.PI) * 1.1, lerp(from.z, m.z, k));
    o.rotation.y = k * 9;
    P(o.position.x, o.position.y, o.position.z, 0, 0, 0, .35, .14, .03, 14, q.b.l, .9, { hdr: 2.4 });
  });
  after(D, then);
}
KIND.brew = KIND.badbrew = (c, o, dir, t, R) => {
  const { sp, e } = c, b = BREWS[sp.id], key = Math.floor(R() * 1e6), p = t.clone(), mine = onHerSide(e);
  if (!b.good && onSpawn(p)) return noTrapHere(c);
  e.brew = sp.id;
  const old = potsOf(e);
  if (old.length >= POTS_MOST) old[0].gone = true;
  const g = potModel(sp.id, mine), ring = potRing(sideCol(e.team)), sgn = mine ? new THREE.Sprite(potSign(sp.id)) : null, from = e.model.root.visible ? e.model.tip(v3()) : o.clone(), fly = .42, t0 = T;
  ring.position.y = .06; ring.renderOrder = 10;
  g.add(ring);
  if (sgn) { sgn.renderOrder = 18; g.add(sgn); }
  const wide = mine ? potReach(b.col, b.good ? POUR_R : TRAP_R + PR) : null, cups = [];
  if (wide) g.add(wide);
  if (mine && b.good) for (let i = 0; i < CUPS; i++) {   // one beside the pot for every cup left in it
    const o = LOOK.saucer(null, { brew: sp.id }), a = i * 2.094;
    o.position.set(Math.cos(a) * .85, .08, Math.sin(a) * .85);
    cups.push(o);
    g.add(o);
  }
  const pot = { e, c, sp, b, key, p, good: !!b.good, cups: CUPS, t0: T + fly, u: T + fly + sp.dur, gone: false, chk: 0 };
  const L = addLive(g, fly + sp.dur + .5, () => {
    const s = T - t0, f = clamp(s / fly, 0, 1), k = steepOf(pot), q = g.userData.q, pop = s > fly ? 1 + .35 * Math.exp(-(s - fly) * 7) * Math.cos((s - fly) * 22) : 1, out = clamp((pot.u - T) * 3, .001, 1);
    g.position.set(lerp(from.x, p.x, f), lerp(from.y, p.y, f) + Math.sin(f * Math.PI) * 1.7, lerp(from.z, p.z, f));
    q.rotation.set(0, key + (1 - f) * 7, k >= 1 ? Math.sin(T * 19) * .035 : 0);
    q.scale.set(1.15 * (2 - pop) * out, 1.15 * pop * out, 1.15 * (2 - pop) * out);
    ring.visible = f >= 1;
    if (wide) wide.visible = f >= 1;
    cups.forEach((o, i) => { o.visible = f >= 1 && i < pot.cups; });
    ring.scale.setScalar(.62 + .3 * k);
    if (sgn) {
      const D = camera.position.distanceTo(g.position), z = clamp(D * .06, .62, 2.6) * (k >= 1 ? 1 + .06 * Math.sin(T * 5) : .8 + .2 * k);
      sgn.visible = f >= 1 && D < 70;
      sgn.position.y = 1.2 + z * .5 + Math.sin(T * 2 + key) * .05;
      sgn.scale.setScalar(z * out);
    }
  });
  sfx('swish', e.pos, .7, 1.1);
  after(fly, () => { if (pot.gone) return; sfx('teaset', p, 1); puffs(v3(p.x, p.y + .1, p.z), 5, 1.6, [.9, .88, .84], .2, .25); });
  POTS.push(pot);
  zones.push({ c, custom: true, step(dt) {
    if (pot.gone || T > pot.u || ents.get(e.id) !== e) { pot.gone = true; L.dead = true; const i = POTS.indexOf(pot); if (i >= 0) POTS.splice(i, 1); return false; }
    if (T < pot.t0) return true;
    floorCarry(p);
    const h = groundAt(p.x, p.z, p.y + .6, .1);
    if (h < p.y - 6) { pot.gone = true; return true; }   // the floor went away
    p.y = damp(p.y, h, 14, dt);
    const k = steepOf(pot), a = key + 0;
    if (Math.random() < dt * (5 + 13 * k)) teaSteam(p.x + Math.cos(a) * .7, p.y + .68, p.z - Math.sin(a) * .7, .1 + .06 * k, 1 + k * .5, .16 + .12 * k);
    if (k >= 1 && mine && Math.random() < dt * 12) P(p.x + rnd(-.4, .4), p.y + rnd(.1, .6), p.z + rnd(-.4, .4), 0, rnd(.5, 1.2), 0, rnd(.5, 1), .08, .02, 14, b.l, 1, { hdr: 2.6 });
    if (!pot.full && k >= 1) { pot.full = true; if (mine) sfx('kettle', p, .5); }
    if (isHost() && !REPLAY.on && MS && MS.ph === 'fight' && T > pot.t0 + (pot.good ? .35 : .1) && T > pot.chk) { pot.chk = T + .06; touchPot(pot); }
    return true;
  } });
};
GROUNDED.add('brew').add('badbrew');
THROUGH.add('brew'); THROUGH.add('badbrew');
MOVERS.add('kettlehop');

// ---- the host decides who touched it first, and everybody hears the same answer. strength 0: kicked over
SHAPE.sip = span(0, 3);
FROM_HOST.add('sip');
function touchPot(q) {
  const near = (u, r) => Math.hypot(u.pos.x - q.p.x, u.pos.z - q.p.z) < r && u.pos.y > q.p.y - 1 && u.pos.y < q.p.y + 1.7;
  for (const u of foes(q.e.team)) if (near(u, (q.good ? .75 : TRAP_R) + (u.r || PR))) { bcast('sip', [q.e.id, q.key, u.id, q.good ? 0 : r2(strengthOf(q))]); return; }
  if (!q.good) return;
  // whoever has the least health left goes first
  const team = [...matesOf(q.e), q.e].filter(alive).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp), spout = v3(q.p.x, q.p.y + 1, q.p.z);
  for (const u of team) {
    const walkedUp = u !== q.e && near(u, 1.35) && wouldDrink(u, q);
    if (!walkedUp && !(midOf(u).distanceTo(spout) < POUR_R && needsCup(u, q) && los(spout, midOf(u)))) continue;
    bcast('sip', [q.e.id, q.key, u.id, r2(strengthOf(q))]);
    return;
  }
}
EV.sip = d => {
  const e = ents.get(d[0]), q = POTS.find(z => z.e === e && z.key === d[1]), u = unit(d[2]);
  if (!e || !q || q.gone) return;
  const k = clamp(d[3], 0, STEEP_UP);
  if (!q.good) { q.gone = true; springPot(q, k); return; }
  if (!k || !u) {
    q.gone = true;
    const p = v3(q.p.x, q.p.y + .4, q.p.z);
    bits(p, 'cup', 9, 5); splashTea(p, HONEY, 14, 4); sfx('teabreak', p, 1);
    if (me === e) ui.banner('', (u && u.name ? u.name : 'Somebody') + ' kicked over your ' + q.b.n, 1.4);
    return;
  }
  q.cups--;
  if (q.cups <= 0) { q.gone = true; sfx('teabreak', q.p, .3, 1.5); }
  (u.sips || (u.sips = {}))[q.sp.id] = T + SIP_GAP;
  sfx('teaset', q.p, .5, 1.3);
  pourCup(q, u, () => {
    drinkTea(q.c, u, q.sp.id, k);
    if (u === me && alive(u)) ui.banner('', q.b.n + (k >= STEEP_UP - .02 ? ', perfectly steeped' : ''), 1.3);
  });
};
// a potion takes effect. k: how strong
const FAST_OFF = ['slow', 'root', 'heavy'];
STATES.add('spice');
function drinkTea(c, u, id, k) {
  const { e } = c, sp = SPELLS[id], b = BREWS[id], p = midOf(u);
  if (!alive(u)) return;
  if (u !== e) { aided(u, e.id); if (isHost() && id !== 'mendtea') owe(e.id, 14 * k); }
  sfx('sip', p, 1);
  burst(p, 24, { spd: [.8, 3], up: 1.6, rad: .5, life: [.5, 1.1], s0: .13, s1: .03, tile: 14, c: b.l, c2: CREAM, hdr: 2.4, drag: 2 });
  bubble(p, 1.5, b.col, .35); shock(u.pos, 1.9, b.col, .45);
  if (id === 'mendtea') { if (c.own) giveHeal(e, u, sp.heal * c.pw * k); return; }
  if (id === 'barktea') { const amt = sp.amt * c.pw * k; armourUp({ e, sp }, u, amt, Math.max(amt, PLATE_CAP), sp.last); u.shieldSp = sp; wearBark(u, sp.last); return; }
  if (id === 'moonmilk') { u.st.hidden = { u: T + sp.last * k, v: 1, by: e.id }; return; }
  if (id === 'mintrush') { for (const n of FAST_OFF) delete u.st[n]; u.st.haste = { u: T + sp.last * k, v: sp.val, el: 'tea', by: e.id }; return; }
  if (id !== 'dragonchai') return;
  const st = u.st.spice = { u: T + sp.last * k, v: 1 + (sp.up - 1) * (.85 + .15 * c.rk), by: e.id };
  zones.push({ custom: true, step(dt) {   // smoke and sparks from the mouth
    if (u.st.spice !== st || !has(u, 'spice') || !alive(u)) return false;
    if (seeFp(u) || has(u, 'hidden') || Math.random() > dt * 26) return true;
    const x = u.pos.x + Math.sin(u.yaw) * .3, z = u.pos.z + Math.cos(u.yaw) * .3;
    P(x, u.pos.y + 1.6 - duckBy(u), z, Math.sin(u.yaw) * 1.6 + rnd(-.3, .3), rnd(.2, .9), Math.cos(u.yaw) * 1.6 + rnd(-.3, .3), rnd(.25, .5), .16, .05, 3, b.l, .9, { hdr: 2.2, rot: rnd(6) });
    return true;
  } });
}
// ---- plates of bark
const barkGeo = () => lkGeo('twBk', () => { const L = []; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, h = .5 + .14 * Math.sin(i * 2.7), y = .62 + .12 * (i % 2); L.push(new RoundedBoxGeometry(.2, h, .06, 2, .02).rotateX(-.1).translate(0, y + h / 2, .43 + .02 * (i % 3)).rotateY(a)); } for (const s of [-1, 1]) L.push(new RoundedBoxGeometry(.24, .1, .3, 2, .03).rotateZ(-s * .35).translate(s * .42, 1.47, 0)); return welded(L); });
const barkSkin = () => lkMat('twBkM', () => pbr('wood', '#9a6a3c', { emissive: '#5a3008', emissiveIntensity: .35 }));
function wearBark(u, dur) {
  const n = u.barkN = (u.barkN || 0) + 1, g = new THREE.Group(), m = new THREE.Mesh(barkGeo(), barkSkin()), t0 = T;
  m.castShadow = true; g.add(m);
  addLive(g, dur, () => {
    const s = T - t0, q = easeOut(s * 4) * clamp((dur - s) * 5, .001, 1);
    g.visible = u.barkN === n && u.shieldU > T && u.shield > 0 && alive(u) && !seeFp(u) && !has(u, 'hidden') && !has(u, 'bird') && !has(u, 'roll');
    g.position.copy(u.model.root.position);
    g.rotation.y = u.yaw;
    g.scale.set(1.25 - .25 * q, Math.max(.001, q), 1.25 - .25 * q);
  });
}

// ---- traps
function springPot(q, k) {
  const { sp, c, b } = q, p = v3(q.p.x, q.p.y, q.p.z), m = v3(p.x, p.y + .6, p.z), r = sp.r;
  bits(m, 'cup', 10, 7);
  shock(p, r, b.col, .45); bubble(m, r * .8, b.col, .35); decal(p, r * .7, 'tea', 7);
  splashTea(m, b.l, 30, 9);
  flash(m, b.col, 90, .4, 10);
  sfx('teabreak', p, 1.4);
  if (sp.id === 'chamomile') { sfx('yawn', p, 1.2); for (let i = 0; i < (Q ? 26 : 12); i++) { const a = rnd(6.283), z = Math.sqrt(Math.random()) * r; P(p.x + Math.cos(a) * z, p.y + rnd(.1, .9), p.z + Math.sin(a) * z, rnd(-.3, .3), rnd(.1, .5), rnd(-.3, .3), rnd(1, 1.8), .7, 1.7, 2, [.95, .82, .25], .3, { add: .25, fin: .2, drag: 1 }); } }
  else if (sp.id === 'gingerfizz') { sfx('fizzpop', p, 1.4); burst(p, Q ? 50 : 24, { spd: [.3, 1.6], rad: r * .5, up: 13, life: [.4, .9], s0: .13, s1: .04, tile: 14, c: b.l, c2: CREAM, hdr: 1.9, grav: 15 }); }
  else { sfx('tea_i', p, 1.4, .7); puffs(m, 12, 4, [.3, .12, .42], .5, .5); }
  const st = sp.st && [sp.st[0], sp.st[1] * (sp.st[0] === 'root' ? Math.sqrt(k) : 1), sp.st[2]];
  inRadius(c, p, r, u => { fxImpact(sp, midOf(u), .8); ctxHurt(c, u, sp.dmg * k, { st, kb: sp.toss ? v3(rnd(-1, 1), sp.toss, rnd(-1, 1)) : away(u, p, 3, 2) }); });
}
KIND.overboil = c => {
  const { sp, e } = c, L = potsOf(e).filter(q => T >= q.t0);
  if (!L.length) { if (c.own) notUsed(c, 'None of your pots are standing'); return; }
  sfx('kettle', e.pos, 1.2, 1.1);
  L.forEach((q, i) => {
    const k = strengthOf(q);
    q.gone = true;
    const m = potModel(q.sp.id, onHerSide(e)), at = q.p.clone(), D = .3 + i * .09;
    addLive(m, D, z => { m.position.set(at.x + rnd(-.03, .03), at.y, at.z + rnd(-.03, .03)); m.scale.setScalar(1 + .45 * z * z); m.rotation.y = q.key; });
    after(D, () => {
      if (!q.good) { springPot(q, k); return; }
      const p = v3(at.x, at.y + .6, at.z), r = sp.r * (1 + .06 * (c.rk - 1));
      bits(p, 'cup', 9, 7); splashTea(p, q.b.l, 34, 10); shock(at, sp.wide, q.b.col, .5); bubble(p, r, q.b.col, .35); decal(at, r * .7, 'tea', 7); sfx('teabreak', at, 1.3);
      for (const u of [...matesOf(e), e]) if (u.pos.distanceTo(at) < sp.wide) drinkTea(q.c, u, q.sp.id, q.sp.id === 'mendtea' && q.cups > 1 ? k * 1.5 : k);   // what is left in the pot, all at once
      inRadius(c, at, r, u => { fxImpact(sp, midOf(u), .8); ctxHurt(c, u, sp.dmg, { kb: away(u, at, 6, 3) }); });
    });
  });
};

// ============================================================ KETTLE HOP
KIND.kettlehop = (c, o, dir) => {
  const { sp, e } = c, p = e.pos.clone();
  sfx('steamjet', p, 1.3);
  shock(p, sp.r, EL.tea.c, .4); decal(p, 1.6, 'tea', 6);
  puffs(v3(p.x, p.y + .2, p.z), Q ? 22 : 10, 5, [.92, .9, .86], .5, .4, .15);
  if (c.own) { const f = flatDir(dir); e.vel.set(f.x * 12, 11, f.z * 12); e.g = false; e.buf.length = 0; e.dash = null; for (const n of FAST_OFF) delete e.st[n]; }
  inRadius(c, p, sp.r, u => ctxHurt(c, u, sp.dmg, { kb: away(u, p, sp.kb, 3) }));
  zones.push({ custom: true, u: T + .55, step(dt) { if (e.dead) return false; for (let i = 0; i < 2; i++) teaSteam(e.pos.x + rnd(-.2, .2), e.pos.y + .1, e.pos.z + rnd(-.2, .2), .3, -1.5, .4); return T < this.u; } });
};

// ============================================================ TEA FOR EVERYONE
KIND.teaparty = c => {
  const { sp, e } = c;
  sfx('kettle', e.pos, 1.4); sfx('teaset', e.pos, 1.2);
  [...matesOf(e), e].forEach((u, i) => {
    const g = new THREE.Group(), cup = LOOK.saucer(null, e), D = .75 + i * .12;
    g.add(cup); cup.scale.setScalar(1.7);
    addLive(g, D, k => { const q = midOf(u), h = (1 - k) * (1 - k) * 9; g.position.set(q.x + Math.cos(k * 9 + i) * (1 - k) * 1.6, q.y + h + .3, q.z + Math.sin(k * 9 + i) * (1 - k) * 1.6); cup.rotation.y = k * 12; g.visible = alive(u); if (Math.random() < .5) teaSteam(g.position.x, g.position.y + .3, g.position.z, .14, 1, .35); });
    after(D, () => {
      if (!alive(u)) return;
      lightPillar(u.pos, .9, .5);
      brokenCup(midOf(u), 1, 6);
      ['mendtea', 'barktea', 'mintrush', 'dragonchai'].forEach((id, n) => after(n * .11, () => drinkTea(c, u, id, id === 'mendtea' ? sp.k * 1.5 : sp.k)));
      if (u === me && u !== e) ui.banner('', e.name + ' poured you a cup of everything', 1.6);
    });
  });
};

// ============================================================ COMPUTER WIZARDS
// pots worth walking to, in the shape of the arena's own pickups. A bot already knows what to do with those
function packsFor(e) {
  if (!POTS.length) return W.packs;
  const L = POTS.filter(q => q.good && !q.gone && T > q.t0 && q.e.team === e.team && q.e !== e && wouldDrink(e, q));
  return L.length ? [...W.packs, ...L.map(q => ({ p: q.p, k: q.sp.id === 'mendtea' ? 'hp' : 'surge', up: true }))] : W.packs;
}
Object.assign(BOT_HELP, {
  brew: (e, s) => {
    if (T < (e.potT || 0) || potsOf(e).length >= POTS_MOST || POTS.some(q => q.e === e && q.sp === s && q.p.distanceTo(e.pos) < 9)) return false;
    e.potT = T + rnd(1.5, 3.5);
    return true;
  },
  teaparty: e => matesOf(e).concat(e).some(u => u.hp < u.maxHp * .55 && underFire(u))
});
Object.assign(BOT_USE, {
  badbrew: (e, t, s, dist) => dist < s.reach && !onSpawn(t.pos),
  overboil: (e, t, s) => potsOf(e).some(q => q.p.distanceTo(t.pos) < s.r) || potsOf(e).filter(q => q.good && matesOf(e).concat(e).some(u => u.pos.distanceTo(q.p) < s.wide && wouldDrink(u, q))).length > 1,
  kettlehop: (e, t, s, dist, low) => dist < 4 || (low && dist < 9) || dist > 24,
  teastorm: () => true
});
PLACED.add('badbrew');
Object.assign(supportLabels, { spice: ['Dragon breath', '#ff8272'] });
ON_CLEAR.push(() => { POTS.length = 0; for (const e of ents.values()) e.sips = null; });

addLayers({
  tea_c: [['n', .12, 'bandpass', 1200, 2600, 1.6, .4], ['o', .14, 'sine', 620, 980, 0, .22]],
  tea_i: [['n', .28, 'lowpass', 2600, 400, 1, .9], ['n', .12, 'highpass', 3600, 2400, 1, .4], ['o', .14, 'sine', 240, 80, 0, .5]],
  teaset: [['o', .3, 'triangle', 1860, 1840, 0, .3], ['o', .26, 'sine', 2790, 2760, 0, .16, .02], ['n', .05, 'bandpass', 2400, 1200, 2, .7], ['o', .1, 'sine', 190, 90, 0, .6]],
  teabreak: [['n', .3, 'highpass', 3200, 5200, 1, .7], ['o', .3, 'triangle', 2300, 1700, 0, .2], ['o', .24, 'triangle', 3100, 2600, 0, .14, .04], ['n', .3, 'lowpass', 1800, 300, 1, .8, .03]],
  sip: [['n', .22, 'bandpass', 700, 2400, 5, .7], ['o', .3, 'sine', 523, 784, 0, .24, .16], ['o', .34, 'sine', 784, 1047, 0, .2, .24]],
  kettle: [['o', .9, 'sine', 1500, 2350, 0, .2], ['o', .9, 'triangle', 1512, 2370, 0, .08], ['n', .9, 'bandpass', 2600, 4600, 3, .4]],
  steamjet: [['n', .7, 'highpass', 1400, 4200, .8, 1], ['n', .3, 'lowpass', 900, 200, 1, 1], ['o', .3, 'sine', 160, 420, 0, .5]],
  fizzpop: [['n', .06, 'bandpass', 900, 500, 2, 1.3], ['o', .16, 'sine', 300, 900, 0, .7], ['n', .8, 'highpass', 5200, 7000, 1, .45, .05]],
  yawn: [['o', .9, 'sine', 420, 190, 0, .35], ['o', .9, 'triangle', 424, 194, 0, .12], ['n', .9, 'lowpass', 600, 260, 1.4, .5]],
  teadome: [['o', 3, 'sine', 55, 82, 0, .9], ['n', 3, 'lowpass', 260, 1300, 1.2, 1.1], ['o', 2.6, 'triangle', 110, 165, 0, .28, .3], ['n', 2.2, 'bandpass', 500, 2200, 1.4, .5, .7], ['o', 1.6, 'sine', 330, 495, 0, .18, 1.2]],
  teadrop: [['n', .3, 'lowpass', 1900, 260, 1.4, .9], ['o', .16, 'sine', 340, 110, 0, .6]]
}, { teaset: -15, teabreak: -14, sip: -14, kettle: -18, steamjet: -13, fizzpop: -12, yawn: -16, teadome: -7, teadrop: -20 });
