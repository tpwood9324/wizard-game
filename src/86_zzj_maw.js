// ============================================================ THE MAW: what his stomach does
// e.belly: the spells he is holding, as { si: spell number, dmg }. Only the machine that moves him fills it. It tells the others with 'belly', for the runes on his chest
// st.gulp: the mouth is open and eats shots. st.mouthful: he has bitten off a piece of wall. st.lugging: a teammate is inside. st.hunger: Hunger Pangs
const bellyOf = e => (e.belly || []).length;
const mouthAt = (e, d = facingOf(e)) => v3(e.pos.x + d.x * .3, e.pos.y + 1.08 - duckBy(e) * .5, e.pos.z + d.z * .3);
const inBelly = u => !!u.st && !!has(u, 'grab') && u.st.grab.si === SPELLS.wolfdown.i;
const holderOf = u => { const id = inBelly(u) ? u.st.grab.by : u.st && has(u, 'pouch') ? u.st.pouch.by : 0, e = id && ents.get(id); return e && !e.dead ? e : null; };
const swallowed = u => !!holderOf(u);   // inside somebody right now: not drawn, cannot cast

// which spell a key really casts right now. '' means the key does nothing
function mawSpell(e, id) {
  if (id === 'gulp') return bellyOf(e) ? 'spitout' : has(e, 'gulp') ? '' : id;
  if (id === 'munch') return has(e, 'mouthful') ? 'spitrock' : id;
  if (id === 'pocket') return has(e, 'lugging') ? 'letout' : id;
  return id;
}
// seconds until the key can be pressed again. The first press is nearly free: the wait starts when he spits
function mawWait(e, sp) {
  if (['gulp', 'munch', 'pocket'].includes(sp.id)) return .35;
  return sp.kind === 'gnash' && has(e, 'hunger') ? sp.cd * SPELLS.hungerpangs.rate : sp.cd;
}
function coolSpell(e, id, sec) {
  if (!e.local || rangeFree(e)) return;
  const s = sec * quick(e, e.build.own[id] || 1);
  for (const k of slotsWith(e, id)) { e.cd[k] = Math.max(e.cd[k] || 0, T + s); e.cd[k + 'L'] = s; }
}

for (const k of ['gnash', 'gulp', 'mawspit', 'wolfdown', 'pocket', 'letout', 'munch', 'inhale', 'digest', 'bile', 'latchon', 'floorteeth', 'hunger']) BLOWS.add(k);
LEGWORK.add('latchon');
MOVERS.add('latchon').add('hunger');
REACH.push('gnash', 'wolfdown', 'inhale', 'bile');
GROUNDED.add('floorteeth').add('lastsupper');
THROUGH.add('lastsupper');
PLACED.add('floorteeth').add('lastsupper');
CLOSERS.add('glut');
LOCK_EDGE.glut = 1.3;
FLIES.add('mawspit');
OWN.add('belly').add('munch').add('starve').add('unpouch');
SHAPE.belly = [0, 1, 2, 3, 4];
SHAPE.munch = span(0, 7);
SHAPE.starve = [0];
SHAPE.unpouch = [0];

// ============================================================ TEETH, SPIT AND SKIN
const drool = (p, n, o = {}) => burst(p, n, Object.assign({ spd: [1, 5], life: [.35, .8], s0: .09, s1: .03, tile: 14, c: [.62, .1, .08], c2: [.95, .6, .4], a: .95, add: .15, hdr: 1.3, grav: 12 }, o));
IMPACT.glut = (p, s) => {
  drool(p, 12 * s, { spd: [2, 7 * s] });
  burst(p, 9 * s, { spd: [4, 12 * s], life: [.1, .28], s0: .05, s1: .01, tile: 1, c: EL.glut.l2, hdr: 4, str: .15, drag: 3 });
};
TRAIL.glut = (x, y, z, v, big) => { P(x, y, z, rnd(-.5, .5), rnd(-.4, .4), rnd(-.5, .5), rnd(.25, .5), .1 * big, .03, 14, [.75, .16, .12], .9, { hdr: 1.4, add: .3, grav: 5 }); };
DECALS.glut = (g, blot) => { blot('#2b0a08', 20, 60, 26); g.fillStyle = '#d9b98a'; for (let i = 0; i < 14; i++) { g.save(); g.rotate(i / 14 * 6.283); g.beginPath(); g.moveTo(-9, -84); g.lineTo(9, -84); g.lineTo(0, -54); g.fill(); g.restore(); } };
RINGS.glut = { flow: [.045, '#8a1c18', '#ffb08a', .05, 1], look: 'gutfang', n: 14, s: .5 };

const toothMat = () => lkMat('mwT', () => new THREE.MeshStandardMaterial({ color: '#e6cba0', roughness: .32, emissive: '#6a3410', emissiveIntensity: .35 }));
const gumMat = () => lkMat('mwG', () => new THREE.MeshStandardMaterial({ color: '#8c2f2a', roughness: .25, emissive: '#5a0c08', emissiveIntensity: .55 }));
const throatMat = () => lkMat('mwH', () => new THREE.MeshStandardMaterial({ color: '#4a0e10', roughness: .35, emissive: '#6a0a08', emissiveIntensity: .6, side: THREE.DoubleSide }));
// one side of a pair of jaws, teeth pointing toward +x. They stand upright and shut from the sides, like the mouth they come from
const jawTeeth = () => lkGeo('mwJt', () => fuse([...Array(9)].map((_, i) => { const t = i / 4 - 1, big = 1 - Math.abs(t) * .45; return new THREE.ConeGeometry(.085 * big, .5 * big, 5).translate(0, .22 * big, 0).rotateZ(-Math.PI / 2).rotateY(t * t * .25).translate(-.05 + t * t * .2, t * .62, -t * t * .3); })));
const jawGum = () => lkGeo('mwJg', () => curveTube([...Array(11)].map((_, i) => { const t = i / 5 - 1; return [-.08 + t * t * .22, t * .72, -t * t * .36]; }), .068, .068, 34, 8));
// the stalk of throat behind them, ridged like a windpipe
const jawNeck = () => lkGeo('mwJn', () => lathe([...Array(25)].map((_, i) => { const t = i / 24; return [lerp(.1, .15, t) + .02 * (i % 2) + .13 * Math.pow(t, 7), t]; }), 14).scale(.8, 1, 1.2).rotateX(Math.PI / 2));
function jawPair() {
  const g = new THREE.Group(), S = [1, -1].map(s => { const h = new THREE.Group(), a = new THREE.Mesh(jawTeeth(), toothMat()), b = new THREE.Mesh(jawGum(), gumMat()); a.castShadow = b.castShadow = true; h.add(a, b); if (s < 0) h.rotation.z = Math.PI; g.add(h); return h; });
  // open: 0 shut, 1 wide
  return { g, set(open) { S[0].position.x = -.04 - open * .5; S[1].position.x = .04 + open * .5; S[0].rotation.y = open * .55; S[1].rotation.y = -open * .55; } };
}
// the jaws leave the body on a stalk of throat, snap, and go back in. shutAt: seconds until they close
function throwJaws(e, dir, reach, size, sec, shutAt) {
  const J = jawPair(), neck = new THREE.Mesh(jawNeck(), throatMat()), g = new THREE.Group();
  g.add(J.g, neck);
  return addLive(g, sec, k => {
    const s = k * sec, out = s < shutAt ? easeOut(s / shutAt) : 1 - smooth01(s, shutAt + .05, sec), a = mouthAt(e, dir), L = Math.max(.12, reach * out);
    g.visible = !e.dead;
    if (seeFp(e)) a.y -= .42;   // seen from his own eyes it stays under the crosshair
    g.position.copy(a);
    g.lookAt(_a.copy(a).add(dir));
    J.g.position.z = L;
    J.g.scale.setScalar(size * (.35 + .65 * Math.min(1, out * 1.4)) + .001);
    J.set(s < shutAt * .72 ? .4 + .6 * Math.min(1, s / shutAt * 2) : Math.max(0, 1 - (s - shutAt * .72) / (shutAt * .28)));
    neck.scale.set(size * (1 - .3 * out), size * (1 - .3 * out), Math.max(.01, L - .1 * size));
  });
}
// a pair of jaws that shuts on one spot
function snapOn(p, dir, size, sec = .42) {
  const J = jawPair();
  J.g.position.copy(p);
  J.g.lookAt(_a.copy(p).add(dir));
  addLive(J.g, sec, k => { J.set(k < .4 ? 1.2 - k / .4 * 1.2 : 0); J.g.scale.setScalar(size * (k > .75 ? (1 - k) * 4 : 1) + .001); });
}
LOOK.gutfang = () => inGroup([0, 0, 13], new THREE.Mesh(lkGeo('mwFang', () => curveTube([[0, .02, -.2], [0, .03, 0], [0, -.02, .24]], .062, .003, 12, 6)), toothMat()));
LOOK.guttongue = () => inGroup(null, new THREE.Mesh(lkGeo('mwTip', () => fuse([new THREE.SphereGeometry(.2, 14, 10).scale(1, .55, 1.5), new THREE.SphereGeometry(.12, 10, 8).scale(.8, .5, 1.6).translate(.13, 0, .24), new THREE.SphereGeometry(.12, 10, 8).scale(.8, .5, 1.6).translate(-.13, 0, .24)])), gumMat()));
LOOK.gutrock = () => { const a = new THREE.Mesh(G.rock[1], lkMat('mwRk', () => pbr('rock', '#a8957c', { emissive: '#4a1008', emissiveIntensity: .3 }))); a.scale.setScalar(.62); a.castShadow = true; return inGroup([4, 2, 0], a); };
// what comes back out: a ball of spit with the colours of everything in it, wound round each other
LOOK.mawspit = (sp, by) => {
  const L = (by && by.bellyShow && by.bellyShow.length ? by.bellyShow : [-1]).map(tasteCol), core = new THREE.Mesh(G.sphL, gumMat()), g = new THREE.Group();
  core.scale.set(.19, .19, .36);
  g.add(core);
  L.forEach((el, i) => { const o = new THREE.Mesh(G.sphL, lkMat('mwL' + el, () => gm(EL[el].c, 1.5))), a = i / L.length * 6.283; o.scale.set(.085, .085, .42); o.position.set(Math.cos(a) * .21, Math.sin(a) * .21, 0); o.rotation.z = a; g.add(o); });
  return inGroup([0, 0, 17], g);
};
const tasteCol = si => { const sp = SPELLS[SPELL_IDS[si]]; return sp ? sp.el : 'necro'; };

// ============================================================ GNASH
KIND.gnash = (c, o, dir) => {
  const { sp, e } = c, n = T - (e.gnT || -9) < 1.15 ? ((e.gnN ?? 2) + 1) % 3 : 0, big = n === 2, soft = (e.gums || 0) > 0, starving = !!has(e, 'hunger'), shut = big ? .15 : .12;
  e.gnN = n;
  e.gnT = T;
  if (soft) e.gums--;
  setAct(e, 'chomp', big ? .52 : .4, n);
  sfx('swish', e.pos, .5, big ? .6 : .8);
  lunge(c, dir, big ? 5.5 : 3.2);
  throwJaws(e, dir, sp.range * (big ? .74 : .62), (big ? 1.45 : 1.08) * (seeFp(e) ? .58 : 1) * (soft ? .78 : 1), big ? .44 : .34, shut);
  after(shut, () => { if (e.dead) return; sfx('chomp', e.pos, big ? 1.2 : .85, big ? .78 : rnd(.95, 1.12)); });
  strike(c, dir, {
    delay: shut, dmg: sp.dmg * (big ? 1.5 : 1) * (soft ? .6 : 1), kb: big ? 5 : sp.kb, size: big ? 1.3 : .8, shake: big ? .36 : .16, sound: 'glut_i', pitch: big ? .8 : 1, leech: big ? sp.feed : 0,
    then: any => { if (starving && !any && c.own) bcast('starve', [e.id]); }
  });
};
EV.starve = d => {
  const e = ents.get(d[0]);
  if (!e || e.dead || e.school !== 'glut') return;
  if (e === me) { ui.num(e, SPELLS.hungerpangs.cost, '#ff6a4a'); sfx('growlgut', null, .5, 1.3); }
  if (isHost()) e.hp = Math.max(1, e.hp - SPELLS.hungerpangs.cost);
};
CAST_FX.looseteeth = c => { c.e.gums = c.sp.gums; setAct(c.e, 'spit', .5); sfx('chomp', c.e.pos, .9, 1.4); drool(mouthAt(c.e), 10); };
KIND.hunger = c => {
  const { sp, e } = c;
  e.st.hunger = { u: T + sp.dur * (1 + .1 * (c.rk - 1)), v: 1 };
  e.st.haste = { u: e.st.hunger.u, v: sp.val, el: 'glut' };
  setAct(e, 'churn', .6);
  sfx('growlgut', e.pos, 1.4);
  shock(e.pos, 2.4, EL.glut.c, .4);
  drool(mouthAt(e), 22);
};

// ============================================================ SWALLOW: eats every shot from the front, keeps three, gives them back as one
const GULP_R = 1.75, GULP_AT = .7, GULP_WEAK = 9, SPIT_MOST = 11.5;   // how wide the mouth reaches, how far in front. The least a swallowed shot counts for, and the most the spit can hold (times its 10 damage), which is less than anybody's full health
KIND.gulp = c => {
  const { sp, e } = c, D = sp.dur * (1 + .12 * (c.rk - 1)), J = jawPair(), g = new THREE.Group();
  e.st.gulp = { u: T + D, v: 1 };
  if (c.own) { e.belly = []; tellBelly(e); }
  setAct(e, 'gulp', D);
  sfx('growlgut', e.pos, .8, 1.5);
  g.add(J.g);
  addLive(g, D + .15, k => {
    const on = has(e, 'gulp') && !e.dead, f = facingOf(e), a = mouthAt(e, f);
    g.visible = on;
    g.position.copy(a).addScaledVector(f, .45);
    g.lookAt(_a.copy(g.position).add(f));
    J.set(1.45 + .12 * Math.sin(T * 22) + (T - (e.ateT || -9) < .15 ? -.7 : 0));
    J.g.scale.setScalar(1.25 * Math.min(1, k * D * 9) * (seeFp(e) ? .8 : 1));
  });
  zones.push({ c, custom: true, step(dt) {
    if (e.dead) return false;
    if (has(e, 'gulp')) {
      const f = facingOf(e), a = mouthAt(e, f);
      if (Math.random() < dt * 90) { const r = v3(-f.z, 0, f.x), b = rnd(6.283), w = rnd(.5, GULP_R), q = a.clone().addScaledVector(f, rnd(1.6, 3)).addScaledVector(r, Math.cos(b) * w); q.y += Math.sin(b) * w; const v = a.clone().sub(q).multiplyScalar(3.4); P(q.x, q.y, q.z, v.x, v.y, v.z, .3, .07, .02, 1, EL.glut.l2, .8, { hdr: 2.2, str: .08 }); }
      return true;
    }
    if (!bellyOf(e) && !e.bellySpent) {   // nothing in it: a short wait, so the mouth cannot simply stay open
      coolSpell(e, 'gulp', sp.empty);
      if (e === me) ui.banner('', 'Caught nothing', .9);
    }
    e.bellySpent = false;
    return false;
  } });
};
const tellBelly = e => bcast('belly', [e.id, bellyOf(e), ...[0, 1, 2].map(i => e.belly[i] ? e.belly[i].si : -1)]);
EV.belly = d => { const e = ents.get(d[0]); if (e && e.school === 'glut') e.bellyShow = d.slice(2, 2 + clamp(d[1], 0, 3)); };

// true when a flying spell on its way from a to b goes into somebody's open stomach. b is moved to where it was caught. Ultimates are too big
function gulpStops(s, a, b) {
  if (s.sp && s.sp.cat === 'ult') return false;
  for (const e of ents.values()) {
    if (e.school !== 'glut' || e.team === s.team || e.dead || !has(e, 'gulp')) continue;
    const fx = Math.sin(e.yaw), fz = Math.cos(e.yaw), cx = e.pos.x + fx * GULP_AT, cy = e.pos.y + 1.1, cz = e.pos.z + fz * GULP_AT, pad = s.sp ? s.sp.r || .2 : .1;
    const m = (a.x - cx) * fx + (a.z - cz) * fz, n = (b.x - cx) * fx + (b.z - cz) * fz, thick = pad * .5 + .15;
    if (m < -.9 || n > thick) continue;   // behind his back already, or not there yet
    const k = m > n ? clamp((m - thick) / (m - n), 0, 1) : 0, x = lerp(a.x, b.x, k) - cx, y = lerp(a.y, b.y, k) - cy, z = lerp(a.z, b.z, k) - cz;
    if (Math.hypot(x * fz - z * fx, y) > GULP_R + pad) continue;
    b.lerpVectors(a, b, k);
    swallowShot(e, s, b);
    return true;
  }
  return false;
}
function swallowShot(e, s, p) {
  const el = s.sp ? s.sp.el : 'necro', o = new THREE.Mesh(G.sphL, lkMat('mwL' + el, () => gm(EL[el].c, 1.5))), from = p.clone(), kept = e.local && bellyOf(e) < SPELLS.gulp.most;
  e.ateT = T;
  addLive(o, .16, k => { o.position.lerpVectors(from, mouthAt(e), k); o.scale.setScalar(.24 * (1 - k * .8)); });
  sfx('gulp', e.pos, 1, 1 + (T * 7 % 1) * .25);
  drool(p, 6);
  if (!kept || REPLAY.on) return;
  e.belly.push({ si: s.sp ? s.sp.i : -1, dmg: Math.max(GULP_WEAK, s.sp && s.c ? (s.sp.dmg || 0) * s.c.pw : 0) });
  tellBelly(e);
  if (e === me) { if (save.shake) FX.shake = Math.max(FX.shake, .15); ui.banner('', bellyOf(e) === SPELLS.gulp.most ? 'Stomach full. Spit it back!' : 'Swallowed ' + bellyOf(e), .9, 1); }
}
// how hard the spit hits, as a number of tens. Worked out on his own machine as he casts it
const bellyPower = e => clamp((e.belly || []).reduce((n, q) => n + q.dmg, 0) / SPELLS.spitout.dmg, .5, SPIT_MOST);
function emptyBelly(e) {
  e.belly = [];
  e.bellyShow = [];
  if (has(e, 'gulp')) e.bellySpent = true;
  delete e.st.gulp;
}
KIND.mawspit = (c, o, dir, t) => {
  const { e } = c, from = mouthAt(e, dir).addScaledVector(dir, .35), back = v3(e.pos.x, e.pos.y + 1.08, e.pos.z), f = ray(back, from, .1);
  if (f < 1) from.lerpVectors(back, from, Math.max(0, f - .1));
  const d = v3(t.x, t.y, t.z).sub(from);
  if (d.length() < 1.2) d.copy(dir); else d.normalize();
  if (c.own) e.spatOut = (e.belly || []).map(q => q.si);
  setAct(e, 'spit', .6);
  sfx('retch', e.pos, 1.3);
  drool(from, 26, { spd: [3, 11], dir: d, spread: .5 });
  shock(from, 1.1, EL.glut.c2, .25, false);
  if (c.own) e.vel.addScaledVector(d, -4);
  addShot(Object.assign({}, c, { pw: Math.min(c.pw, SPIT_MOST) }), from, d.multiplyScalar(c.sp.speed), 0);
  emptyBelly(e);
};
// what each swallowed spell still does to whoever the spit hits. Things that belong to one class (stitches, helpings, hooks) come out as a plain slow
const KEEPS = new Set(['burn', 'poison', 'bleed', 'slow', 'root', 'freeze', 'stun', 'float', 'heavy', 'blind']);
function tasteOf(si) {
  const sp = SPELLS[SPELL_IDS[si]];
  if (!sp) return null;
  if (sp.st) return KEEPS.has(sp.st[0]) ? [sp.st[0], Math.min(3, sp.st[1]), sp.st[2] || 1] : ['slow', 1.2, .7];
  if (sp.ven) return ['poison', 3, 5];
  return sp.stitch || sp.stuff || sp.barb ? ['slow', 1.2, .7] : null;
}
HIT_SEEN.spitout = (u, by) => {
  if (!by || !by.local || !by.spatOut) return;
  const L = [...new Map(by.spatOut.map(tasteOf).filter(Boolean).map(st => [st[0], st])).values()];
  by.spatOut = null;
  after(.03, () => { if (alive(u)) for (const st of L) hurt(by, u, SPELLS.aftertaste, 0, { st }); });
};
SHOT_END.spitout = s => { drool(s.p, 34, { spd: [3, 10] }); snapOn(s.p, s.v.clone().normalize(), 1.3); sfx('chomp', s.p, 1, .8); };

KIND.digest = c => {
  const { sp, e } = c, held = bellyOf(e), all = held ? e.belly.reduce((n, q) => n + q.dmg, 0) : 0;
  setAct(e, 'churn', .9);
  sfx('growlgut', e.pos, 1.3, .8);
  healFx(e);
  for (const si of e.bellyShow || []) burst(mouthAt(e), 14, { spd: [.6, 2.4], up: 2, life: [.5, 1], s0: .14, s1: .04, tile: 14, c: EL[tasteCol(si)].l, hdr: 2.4, drag: 2 });
  e.st.haste = { u: T + sp.dur, v: sp.val, el: 'glut' };
  delete e.st.slow;
  if (c.own) { giveHeal(e, e, sp.heal * c.pw + Math.min(all, 115) * sp.burn); if (held) coolSpell(e, 'gulp', SPELLS.gulp.cd); }
  if (held || (e.bellyShow || []).length) emptyBelly(e);
};

// ============================================================ SWALLOWING PEOPLE
KIND.wolfdown = (c, o, dir) => {
  const { sp, e } = c;
  setAct(e, 'latch', .45);
  sfx('growlgut', e.pos, 1, 1.4);
  lunge(c, dir, 7);
  throwJaws(e, dir, sp.range * .7, 1.9 * (seeFp(e) ? .75 : 1), .5, .17);
  after(.17, () => {
    if (e.dead) return;
    sfx('chomp', e.pos, 1.3, .65);
    const u = aimedAt(e, v3(e.pos.x, e.pos.y + 1.2, e.pos.z), dir, sp.range + .6, .5);
    if (!u) return;
    fxImpact(sp, midOf(u), 1.4);
    if (!c.own) return;
    e.sore = 0;
    ctxHurt(c, u, sp.dmg, { st: sp.st });
    // it comes back out when the time is up, or as soon as he has been hurt enough
    let got = false;
    zones.push({ c, custom: true, t0: T, step() {
      if (e.dead || !alive(u)) return false;
      if (inBelly(u) && u.st.grab.by === e.id) got = true;
      else return !got && T - this.t0 < .6;   // on its way from the host, or it could not be swallowed at all
      const early = e.sore >= sp.sore;
      if (!early && u.st.grab.u - T > .12) return true;
      const d = e === me ? camDir() : facingOf(e), k = early ? 7 : 24;
      hurt(e, u, SPELLS.wolfout, (early ? .3 : 1) * SPELLS.wolfout.dmg * c.pw, { kb: v3(d.x * k, clamp(d.y, -.1, .6) * k + 5, d.z * k) });
      if (early && e === me) ui.banner('', 'Coughed up early', 1);
      return false;
    } });
  });
};
HIT_SEEN.wolfdown = (u, by) => { if (by && body(u)) { sfx('gulp', by.pos, 1.5, .6); drool(mouthAt(by), 24); if (u === me) ui.banner('Swallowed', 'Your team can hurt him to get you out', 1.4); } };
HIT_SEEN.wolfout = (u, by) => {
  delete u.st.grab;
  if (!by) return;
  setAct(by, 'spit', .6);
  sfx('retch', by.pos, 1.4, .8);
  drool(mouthAt(by), 34, { spd: [3, 11] });
  u.model.root.visible = true;
};

// ---- Safekeeping
KIND.pocket = (c, o, dir) => {
  const { e } = c;
  setAct(e, 'reach', .5);
  if (!c.own) return;
  sendHelp(c, whoFor(c, o, dir) || e);
};
HELP.pocket = (c, u) => {
  const { sp, e } = c;
  if (u === e) {
    armourUp(c, e, sp.amt * c.pw, sp.amt * c.pw, sp.dur);
    setAct(e, 'churn', .6);
    sfx('shield_up', e.pos, 1);
    if (c.own) coolSpell(e, 'pocket', sp.cd);
    return;
  }
  const D = sp.dur * (1 + .1 * (c.rk - 1)), p = midOf(u);
  u.st.pouch = { u: T + D, v: 1, by: e.id };
  u.st.safe = { u: T + D + .5, v: 1 };
  e.st.lugging = { u: T + D, v: 1, who: u.id };
  for (const n of ['burn', 'poison', 'bleed', 'slow', 'root', 'venom']) delete u.st[n];
  if (u.dash) u.dash = null;
  snapOn(p, flatDir(p.clone().sub(e.pos)), 1.6);
  sfx('gulp', p, 1.5, .7);
  drool(p, 18);
  if (u === me) ui.banner('In safekeeping', e.name + ' has swallowed you. Jump to climb out', 1.8);
  if (e === me) ui.banner('', u.name + ' is safe inside', 1.2);
  zones.push({ c, custom: true, tick: T + .5, step() {
    if (has(u, 'pouch') && u.st.pouch.by === e.id && !e.dead && !u.dead) {
      if (c.own && T > this.tick) { this.tick += .5; giveHeal(e, u, sp.heal * .5 * c.pw); }
      return true;
    }
    if (e.st.lugging && e.st.lugging.who === u.id) delete e.st.lugging;
    leftPouch(u, e);
    if (c.own && !e.dead) coolSpell(e, 'pocket', sp.cd);
    return false;
  } });
};
function leftPouch(u, e) {
  delete u.st.pouch;
  if (has(u, 'safe')) u.st.safe.u = Math.min(u.st.safe.u, T + .5);
  if (e.dead) return;
  setAct(e, 'spit', .55);
  sfx('retch', e.pos, 1, 1.1);
  drool(mouthAt(e), 20);
}
KIND.letout = (c, o, dir) => {
  const { e } = c, u = has(e, 'lugging') && ents.get(e.st.lugging.who);
  if (!u || !has(u, 'pouch')) return;
  delete u.st.pouch;   // the watcher above does the rest
  if (u.local) { u.vel.set(dir.x * 20, clamp(dir.y, -.1, .8) * 20 + 5, dir.z * 20); u.g = false; u.kbT = T + .5; }
};
EV.unpouch = d => { const u = ents.get(d[0]); if (u && u.st) delete u.st.pouch; };
// where somebody inside him is held, and climbing out by jumping. Asked by stepMove for the wizards this machine moves
function gutPoint(u) { const e = holderOf(u); return e ? v3(e.pos.x, e.pos.y + .05, e.pos.z) : null; }
function climbOut(u) {
  if (!has(u, 'pouch') || T < (u.climbT || 0)) return;
  u.climbT = T + .5;
  bcast('unpouch', [u.id]);
  u.vel.set(Math.sin(u.yaw) * 6, 8, Math.cos(u.yaw) * 6);
  u.g = false;
}
// host only: nobody can be hurt while they are inside, except by being spat out
const guarded = (u, by, sp) => !u.minion && ((inBelly(u) && holderOf(u) && sp.id !== 'wolfout') || (!!has(u, 'gulp') && u.school === 'glut' && sp.id !== 'wolfout' && !!by && sp.cat !== 'ult' && FLIES.has(sp.kind) && facing(u, by.pos, .1)));

// ============================================================ EAT THE ARENA
KIND.munch = (c, o, dir) => {
  const { sp, e } = c;
  if (!c.own) return;
  const a = v3(e.pos.x, e.pos.y + 1.2, e.pos.z), b = a.clone().addScaledVector(dir, sp.range), f = ray(a, b, .05);
  if (f >= 1) { notUsed(c, 'Nothing here to bite. Get closer to a wall'); return; }
  const n = RH.n, p = a.lerp(b, f);
  bcast('munch', [e.id, c.rk, r2(p.x), r2(p.y), r2(p.z), +n.x.toFixed(3), +n.y.toFixed(3), +n.z.toFixed(3)]);
};
EV.munch = d => {
  const e = ents.get(d[0]), sp = SPELLS.munch, rk = clamp(d[1], 1, 3), p = v3(d[2], d[3], d[4]), n = v3(d[5], d[6], d[7]);
  if (!e || e.dead || e.school !== 'glut' || Math.abs(n.length() - 1) > .1 || p.distanceTo(e.pos) > sp.range + 4) return;
  const dir = p.clone().sub(mouthAt(e)).normalize(), col = MAPS[W.map].rock;
  e.st.mouthful = { u: T + sp.dur, v: 1 };
  setAct(e, 'latch', .4);
  throwJaws(e, dir, Math.max(.6, p.distanceTo(mouthAt(e)) - .2), 2 * (seeFp(e) ? .7 : 1), .5, .14);
  sfx('chomp', p, 1.4, .6);
  sfx('stonebreak', p, 1.1, 1.2);
  shakeAt(p, .4, 20);
  debris(p.clone().addScaledVector(n, .3), 16, 7, .22, col);
  puffs(p, 8, 3, [.38, .32, .27], .5, .4);
  if (Math.abs(n.y) < .5) {   // walls get a hole. The floor only loses its top
    const b = openBore(p, n, sp.hole * (1 + .08 * (rk - 1)), sp.deep, sp.open + rk - 1);
    if (b) for (const D of [...DOORS]) if (D.p.distanceTo(p) < b.r + 1) shutDoor(D);
  } else decal(p, 1.3, 'glut', 8);
  if (e === me) ui.banner('', 'Mouth full. Press again to spit', 1.1);
  zones.push({ custom: true, step() {
    if (has(e, 'mouthful')) return true;
    if (!e.dead && !e.rockOut) coolSpell(e, 'munch', sp.cd);   // kept it too long
    e.rockOut = false;
    return false;
  } });
};
CAST_FX.spitrock = c => {
  const { e } = c;
  if (has(e, 'mouthful')) e.rockOut = true;
  delete e.st.mouthful;
  setAct(e, 'spit', .6);
  sfx('retch', e.pos, 1.3, .8);
  drool(mouthAt(e), 18);
};
SHOT_END.spitrock = s => { debris(s.p, 16, 8, .24, MAPS[W.map].rock); sfx('stonebreak', s.p, .9, 1.1); };

// ============================================================ BREATH, BILE AND WIND
const inFront = (e, dir, u, range, ang) => { const v = midOf(u).sub(mouthAt(e, dir)), L = v.length(); return L < range && (L < 1.4 || v.normalize().dot(dir) > Math.cos(ang)); };
KIND.inhale = (c, o, dir0) => {
  const { sp, e } = c, r = sp.range * (1 + .06 * (c.rk - 1)), way = dir0.clone(), next = new Map();
  setAct(e, 'gulp', sp.dur);
  sfx('inhale', e.pos, 1.4);
  zones.push({ c, custom: true, u: T + sp.dur, step(dt) {
    if (e.dead || has(e, 'stun') || has(e, 'baby') || has(e, 'freeze')) return false;
    if (e === me && !REPLAY.on) way.copy(camDir()); else if (!DRY.on) way.copy(facingOf(e));
    const a = mouthAt(e, way), side = v3(-way.z, 0, way.x).normalize(), up = v3().crossVectors(side, way);
    for (let i = 0; i < (Q ? 5 : 2); i++) { const L = rnd(2.5, r), b = rnd(6.283), w = Math.tan(sp.ang) * L * Math.sqrt(Math.random()), q = a.clone().addScaledVector(way, L).addScaledVector(side, Math.cos(b) * w).addScaledVector(up, Math.sin(b) * w), v = a.clone().sub(q), s = rnd(.25, .45); P(q.x, q.y, q.z, v.x / s * .9, v.y / s * .9, v.z / s * .9, s, i % 2 ? .06 : .4, .04, i % 2 ? 1 : 2, i % 2 ? EL.glut.l2 : [.5, .42, .38], i % 2 ? .9 : .25, { hdr: 1.8, add: i % 2 ? 1 : .2, str: i % 2 ? .1 : 0 }); }
    // loose shots go down the hole. Not kept: only Swallow keeps them
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i];
      if (s.team === e.team || s.sp.cat === 'ult') continue;
      const v = a.clone().sub(s.p), L = v.length();
      if (L > r || (L > 1.4 && v.clone().multiplyScalar(-1 / L).dot(way) < Math.cos(sp.ang))) continue;
      const V = Math.max(14, s.v.length());
      s.v.lerp(v.multiplyScalar(V / L), 1 - Math.exp(-14 * dt));
      s.home = 0;
      s.prey = null;
      if (L < 1.6 + V * dt) { swallowShot(Object.assign(Object.create(e), { local: false }), s, s.p); dropShot(i); }
    }
    for (const u of foes(e.team)) {
      if ((next.get(u) || 0) > T || !inFront(e, way, u, r, sp.ang) || !exposed(a, u, midOf(u))) continue;
      next.set(u, T + .3);
      ctxHurt(c, u, sp.dmg);
    }
    return T < this.u;
  }, force(u, F) {
    if (u.team === e.team || !alive(u) || e.dead || !inFront(e, way, u, r, sp.ang) || !los(mouthAt(e, way), midOf(u))) return;
    const x = e.pos.x - u.pos.x, z = e.pos.z - u.pos.z, L = Math.hypot(x, z);
    if (L < 1.6) return;
    F.x += x / L * sp.pull;
    F.z += z / L * sp.pull;
  } });
};
// takes a shot out of the air with nothing left of it
function dropShot(i) {
  const s = shots[i];
  if (s.ring) s.ring.dead = true;
  scene.remove(s.m);
  if (s.m.material && s.m.material.own) s.m.material.dispose();
  if (s.tr) s.tr.end();
  shots.splice(i, 1);
}
KIND.bile = (c, o, dir) => {
  const { sp, e } = c, a = mouthAt(e, dir), acid = [.62, .85, .12];
  setAct(e, 'spit', .75);
  sfx('retch', e.pos, 1.3, 1.1);
  sfx('hiss', e.pos, .8, .8);
  flash(a.clone().addScaledVector(dir, 2.5), '#b8e03a', 40, .4, 12);
  for (let w = 0; w < 5; w++) after(w * .06, () => {
    if (e.dead) return;
    const q = mouthAt(e, dir);
    for (let i = 0; i < (Q ? 24 : 10); i++) { const b = rnd(-sp.ang, sp.ang), s = rnd(.5, 1) * sp.range * 2.1, d = dir.clone().applyAxisAngle(_c.set(0, 1, 0), b); d.y += rnd(-.12, .2); P(q.x, q.y, q.z, d.x * s, d.y * s, d.z * s, rnd(.4, .7), i % 3 ? .13 : .3, i % 3 ? .06 : 1.1, i % 3 ? 14 : 2, i % 4 ? acid : [.8, .3, .12], i % 3 ? .95 : .35, { hdr: 1.4, add: .25, drag: 1.6, grav: i % 3 ? 7 : 1 }); }
  });
  if (c.own) for (const u of foes(e.team)) if (inFront(e, dir, u, sp.range + .4, sp.ang) && exposed(a, u, midOf(u))) ctxHurt(c, u, sp.dmg, { kb: flatDir(dir).multiplyScalar(sp.kb).setY(1.5), st: sp.st });
  const f = flatDir(dir), far = ray(a, a.clone().addScaledVector(f, 4.6), .2) * 4.6;
  if (!DRY.on) leaveBehind(c, v3(e.pos.x + f.x * far, e.pos.y, e.pos.z + f.z * far));
};
ZONE_FX.bilepool = (x, y, z) => { P(x, y + .1, z, 0, rnd(.4, 1.3), 0, rnd(.5, 1), .12, .28, 6, [.62, .85, .12], .7, { hdr: 1.4, fin: .2 }); if (Math.random() < .3) P(x, y + .1, z, 0, .6, 0, 1.2, .5, 1.3, 2, [.4, .5, .08], .25, { add: .1, fin: .3 }); };
GUST_FX.belch = (c, o, dir) => {
  const a = mouthAt(c.e, dir);
  setAct(c.e, 'spit', .6);
  sfx('belch', a, 1.6);
  for (let i = 0; i < 5; i++) after(i * .04, () => soundRing(a.clone().addScaledVector(dir, .6 + i * 1.5), dir, .6 + i * .75, i % 2 ? '#c8d86a' : EL.glut.c2, .4));
  puffs(a.clone().addScaledVector(dir, 1.6), 14, 9, [.5, .55, .2], .6, .35, .1);
};

// ============================================================ THE TONGUE
SHOT_STEP.gutlash = s => { const e = s.c.e; line3('mwt' + e.id, mouthAt(e), s.p, { w: .075, c: '#c23a3a', wob: .05, g: .3 }); };
CAST_FX.gutlash = c => { setAct(c.e, 'latch', .5); sfx('tongue', c.e.pos, 1.3, .7); };

// ============================================================ LUNGING BITE
KIND.latchon = (c, o, dir) => {
  const { sp, e } = c, t = aimedAt(e, o, dir, sp.range, .84), from = v3(e.pos.x, e.pos.y + .9, e.pos.z), to = t ? midOf(t) : from.clone().addScaledVector(v3(dir.x, clamp(dir.y, -.3, .4), dir.z).normalize(), 9), L = Math.max(.5, from.distanceTo(to) - .9), D = clamp(L / 26, .14, .6), d = to.clone().sub(from).normalize();
  setAct(e, 'latch', D + .75);
  sfx('growlgut', e.pos, 1.1, 1.3);
  sfx('dodge', e.pos, 1);
  e.dashFx = { u: T + D, el: 'glut' };
  if (c.own) { e.g = false; e.gT = -9; e.jumps = 0; e.leap = null; const v = d.clone().multiplyScalar(L / D); v.y += 1.5; e.dash = { u: T + D, v, hit: new Set() }; }
  after(D, () => {
    if (e.dead) return;
    if (c.own) e.vel.multiplyScalar(.15);
    let u = null, bd = sp.r;
    for (const q of foes(e.team)) { const w = q.pos.distanceTo(e.pos) - (q.r || PR); if (w < bd) { bd = w; u = q; } }
    if (!u) { setAct(e, 'chomp', .4, 0); throwJaws(e, d, 1.6, 1, .34, .12); sfx('chomp', e.pos, .8, 1.1); return; }
    for (let i = 0; i < sp.n; i++) after(i * .2, () => {
      if (e.dead || !alive(u) || u.pos.distanceTo(e.pos) > sp.r + 2) return;
      const p = midOf(u);
      snapOn(p, flatDir(p.clone().sub(e.pos)), 1.35, .26);
      sfx('chomp', p, 1, .8 + i * .12);
      fxImpact(sp, p, 1);
      if (e === me && save.shake) FX.shake = Math.max(FX.shake, .28);
      ctxHurt(c, u, sp.dmg, { st: i ? null : sp.st, leech: sp.feed });
    });
  });
};

// ============================================================ FLOOR TEETH: a mouth in the floor. Enemies only see a crooked crack
const floorFang = () => lkGeo('mwFf', () => fuse([...Array(12)].map((_, i) => { const a = i / 12 * 6.283; return new THREE.ConeGeometry(.12, i % 2 ? .62 : .82, 5).translate(0, i % 2 ? .28 : .38, 0).rotateX(-.42).translate(0, 0, .86).rotateY(a); })));
const floorLip = () => lkGeo('mwFl', () => new THREE.TorusGeometry(.86, .12, 8, 36).rotateX(Math.PI / 2).scale(1, .6, 1));
const floorPit = () => lkGeo('mwFp', () => new THREE.CircleGeometry(.86, 30).rotateX(-Math.PI / 2));
function floorMouth(size) {
  const g = new THREE.Group(), teeth = new THREE.Mesh(floorFang(), toothMat()), lip = new THREE.Mesh(floorLip(), gumMat()), pit = new THREE.Mesh(floorPit(), throatMat());
  teeth.castShadow = true;
  pit.position.y = .035;
  g.add(teeth, lip, pit);
  // up: how far the teeth are out of the floor. shut: how far they have closed over the middle
  return { g, set(up, shut) { const w = Math.max(.001, 1 - shut * .72); teeth.scale.set(size * w, size * Math.max(.001, up) * (1 + shut * .5), size * w); lip.scale.setScalar(size * Math.max(.001, Math.min(1, up * 2))); pit.scale.setScalar(size * Math.max(.001, Math.min(1, up * 2))); } };
}
KIND.floorteeth = (c, o, dir, t) => {
  const { sp, e } = c, L = Math.hypot(t.x - e.pos.x, t.z - e.pos.z), k = Math.min(1, sp.reach / (L || 1)), x = lerp(e.pos.x, t.x, k), z = lerp(e.pos.z, t.z, k), g0 = groundAt(x, z, t.y + 1.5), p = g0 < -5 ? e.pos.clone() : v3(x, g0, z);
  setAct(e, 'plant', .6);
  if (!DRY.on && onSpawn(p)) return noTrapHere(c);
  const mine = zones.filter(q => q.teethOf === e.id);
  if (mine.length >= 3) mine[0].gone = true;
  const M = floorMouth(sp.r * .72), L2 = addLive(M.g, sp.dur + 2), friend = () => !me || me.team === e.team;
  M.g.position.copy(p);
  M.g.rotation.y = rnd(6.28);
  M.set(1, 0);
  sfx('gulp', p, 1, .7);
  drool(v3(p.x, p.y + .2, p.z), 16);
  zones.push({ c, custom: true, teethOf: e.id, t0: T, u: T + sp.dur, gone: false, shut: 0, step() {
    if (this.shut) { const s = T - this.shut; M.g.visible = true; M.set(s < 1.1 ? 1.15 : Math.max(0, 1.15 - (s - 1.1) * 4), Math.min(1, s * 14)); if (s < 1.5) return true; L2.dead = true; return false; }
    if (this.gone || T > this.u) { L2.dead = true; return false; }
    const s = T - this.t0, up = s < .5 ? 1 - s * 1.6 : friend() ? .2 + .03 * Math.sin(T * 3) : .07;   // it sinks until only the tips show, and to an enemy barely that
    M.set(up, 0);
    if (s < .7) return true;
    let trip = false;
    for (const u of foes(e.team)) if (Math.hypot(u.pos.x - p.x, u.pos.z - p.z) < sp.r * .8 && Math.abs(u.pos.y - p.y) < 1.4) { trip = true; break; }
    if (!trip) return true;
    this.shut = T;
    const q = v3(p.x, p.y + .7, p.z);
    sfx('chomp', q, 1.6, .55);
    sfx('stomp', q, .7);
    fxImpact(sp, q, 1.7, true);
    shakeAt(q, .4, 18);
    debris(p, 8, 5, .14, '#8a7a68');
    inRadius(c, p, sp.r, u => ctxHurt(c, u, sp.dmg, { st: sp.st }), 2.2);
    return true;
  } });
};

// ---- Self-Swallow: one mouth shuts over him, another opens at the far end
CAST_FX.selfswallow = (c, o, dir, t) => {
  const { e } = c, a = v3(e.pos.x, groundY(e.pos.x, e.pos.z, e.pos.y), e.pos.z), b = v3(t.x, t.y, t.z);
  sfx('gulp', a, 1.5, .6);
  sfx('retch', b, 1, 1.1);
  [a, b].forEach((p, i) => { const M = floorMouth(1.3); M.g.position.copy(p); drool(v3(p.x, p.y + .5, p.z), 20); addLive(M.g, .75, k => i ? M.set(Math.sin(Math.min(1, k * 1.4) * Math.PI / 2) * (1 - smooth01(k, .6, 1)) * 1.5, 0) : M.set(1.9 * (1 - smooth01(k, .5, 1)), smooth01(k, 0, .35))); });
};

// ============================================================ THE LAST SUPPER
const bigFang = () => lkGeo('mwBig', () => curveTube([[0, -1, 0], [0, .6, .2], [0, 2.2, .05], [0, 3.9, -.75]], .62, .02, 20, 8));
KIND.lastsupper = (c, o, dir, t) => {
  const { sp, e } = c, r = sp.r * (1 + .06 * (c.rk - 1)), D = sp.delay, t0 = T, p = v3(t.x, t.y, t.z), N = 22, M = new THREE.Group(), fangs = [];
  setAct(e, 'rise', 1.4);
  sfx('growlgut', p, 1.8, .45);
  sfx('stomp', p, 1.4, .6);
  groundZone(p, r, 'glut', D);
  shakeAt(p, .7, 60);
  debris(p, 20, 9, .28, '#8a7a68');
  const pit = new THREE.Mesh(floorPit(), new THREE.MeshBasicMaterial({ color: '#170304', transparent: true, opacity: .94, depthWrite: false })), lip = new THREE.Mesh(floorLip(), gumMat()), glow = new THREE.Mesh(floorPit(), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff3a1a').multiplyScalar(1.2), transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false }));
  pit.material.own = glow.material.own = true;
  pit.position.y = .06;
  glow.position.y = .08;
  pit.renderOrder = 9;
  glow.renderOrder = 10;
  M.add(pit, glow, lip);
  for (let i = 0; i < N; i++) {
    const h = new THREE.Group(), f = new THREE.Mesh(bigFang(), toothMat());
    h.rotation.y = i / N * 6.283;
    f.position.z = r * .94;
    f.scale.setScalar(i % 2 ? .78 : 1);
    f.castShadow = true;
    h.add(f);
    M.add(h);
    fangs.push(f);
  }
  M.position.copy(p);
  addLive(M, D + 1.5, k => {
    const s = k * (D + 1.5), up = easeOut(s / .5), shut = clamp((s - D + .16) / .16, 0, 1), out = smooth01(s, D + .75, D + 1.4), w = r / .86 * Math.max(.001, up * (1 - out));
    fangs.forEach((f, i) => { f.position.y = -4.6 * (1 - up) - 5 * out + Math.sin(T * 7 + i * 1.7) * .07 * (1 - shut); f.rotation.x = .42 - .1 * Math.sin(s * 3) - shut * shut * 1.62; });
    for (const q of [pit, glow, lip]) q.scale.set(w, q === lip ? 3 : 1, w);
    glow.material.opacity = .22 + .16 * Math.sin(T * 9) + .3 * clamp(s / D, 0, 1);
  });
  const L = u => Math.hypot(u.pos.x - p.x, u.pos.z - p.z);
  zones.push({ c, custom: true, fx: 0, step(dt) {
    const s = T - t0;
    if (s < D) {
      shakeAt(p, dt * 1.4, 40);
      holdLight(this, v3(p.x, p.y + 1.5, p.z), '#ff4a26', 70, 22);
      for (let i = 0; i < (Q ? 6 : 3); i++) { const a = rnd(6.283), q = r * rnd(.5, 1.15); P(p.x + Math.cos(a) * q, p.y + rnd(.1, 1.8), p.z + Math.sin(a) * q, -Math.cos(a) * q * 1.6 - Math.sin(a) * 4, -.6, -Math.sin(a) * q * 1.6 + Math.cos(a) * 4, .55, i % 2 ? .07 : .5, .05, i % 2 ? 1 : 2, i % 2 ? EL.glut.l2 : [.35, .16, .12], i % 2 ? .9 : .35, { hdr: 2, add: i % 2 ? 1 : 0, str: i % 2 ? .08 : 0 }); }
      return true;
    }
    sfx('chomp', p, 2, .32); sfx('boom', p, 1.7); sfx('glut_i', p, 1.6, .6);
    shock(p, r * 1.4, EL.glut.c, .8); shock(p, r * .8, EL.glut.c2, .5); wave(v3(p.x, p.y + 1, p.z), 2, .8);
    fxImpact('glut', v3(p.x, p.y + 1, p.z), 3, true); drool(v3(p.x, p.y + 1.4, p.z), 90, { spd: [5, 17], life: [.6, 1.3], s0: .22 });
    debris(p, 22, 12, .3, '#8a7a68'); decal(p, r, 'glut', 18); shakeAt(p, 1.2, 60);
    flash(v3(p.x, p.y + 3, p.z), EL.glut.c, 320, .8, 36);
    inRadius(c, p, r, u => ctxHurt(c, u, sp.dmg * lerp(1, .55, clamp(L(u) / r, 0, 1)), { kb: v3((p.x - u.pos.x) * .8, 9, (p.z - u.pos.z) * .8) }), 4);
    return false;
  }, force(u, F) {
    const q = L(u);
    if (u.team === e.team || !alive(u) || q > r * 1.12 || q < .6 || Math.abs(u.pos.y - p.y) > 4) return;
    const k = lerp(12, 4.6, clamp(q / r, 0, 1)) * Math.min(1, (T - t0) * 2.5) / q;   // slower than a run at the rim, faster than one near the middle
    F.x += (p.x - u.pos.x) * k;
    F.z += (p.z - u.pos.z) * k;
  } });
};

// ============================================================ EVERY FRAME
const _mwC = new THREE.Color();
EACH_FRAME.push(dt => {
  let inside = false;
  for (const e of ents.values()) {
    if (swallowed(e) && e.model) { e.model.root.visible = false; if (e === me) inside = true; }
    if (e.school !== 'glut') continue;
    if (e.dead) { if (bellyOf(e) || (e.bellyShow || []).length) { e.belly = []; e.bellyShow = []; } e.gums = 0; continue; }
    const M = e.model && e.model.maw;
    if (!M) continue;
    const show = e.bellyShow || [];
    M.runes.forEach((m, i) => {
      const lit = i < 3 ? show[i] !== undefined : !!has(e, 'mouthful');
      if (lit) m.emissive.copy(_mwC.set(i < 3 ? EL[tasteCol(show[i])].c : '#ffcf8a'));
      m.emissiveIntensity = damp(m.emissiveIntensity, lit ? 5 + Math.sin(T * 7 + i) : 0, 10, dt);
    });
    if (has(e, 'hunger') && Math.random() < dt * 22) { const q = mouthAt(e); P(q.x + rnd(-.15, .15), q.y + rnd(-.2, .1), q.z + rnd(-.15, .15), 0, -.6, 0, .6, .07, .03, 14, [.9, .3, .2], .95, { hdr: 1.6, add: .3, grav: 6 }); }
    if (has(e, 'mouthful') && Math.random() < dt * 12) debris(mouthAt(e), 1, 2, .08, MAPS[W.map].rock);
  }
  gutView(inside && screenNow === 'play');
});
HELD.glut = m => noStaff(m);
ON_CLEAR.push(() => { for (const e of ents.values()) { e.belly = []; e.bellyShow = []; e.gums = 0; e.bellySpent = e.rockOut = false; } });

// ---- what it looks like from inside: teeth to the left and right, and a gap to see through
const GUT = { el: null, on: false };
function gutView(on) {
  if (!on) { if (GUT.on) { GUT.on = false; GUT.el.style.display = 'none'; } return; }
  if (!GUT.el) {
    const d = GUT.el = document.createElement('div'), lip = s => `M${800 + s * 1500} -300L${800 + s * 330} -300Q${800 + s * 640} 450 ${800 + s * 330} 1200L${800 + s * 1500} 1200Z`, teeth = s => [...Array(11)].map((_, i) => { const y = -60 + i * 102, q = (y - 450) / 750, x = 800 + s * (330 + 155 * (1 - q * q)); return `<path d="M${x + s * 26} ${y - 46}L${x - s * 118} ${y}L${x + s * 26} ${y + 46}Z"/>`; }).join('');
    d.style.cssText = 'position:fixed;inset:0;pointer-events:none;overflow:hidden;display:none';
    d.innerHTML = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;overflow:visible"><defs><radialGradient id="gvG" gradientUnits="userSpaceOnUse" cx="800" cy="450" r="1150"><stop offset="0" stop-color="#9a2a24"/><stop offset=".5" stop-color="#4a0f10"/><stop offset="1" stop-color="#140304"/></radialGradient></defs>${[-1, 1].map(s => `<g fill="#e2c79c" stroke="#5a2a18" stroke-width="7" stroke-linejoin="round">${teeth(s)}</g><path d="${lip(s)}" fill="url(#gvG)" stroke="#c0483c" stroke-width="20"/>`).join('')}</svg>`;
    $('gl').after(d);
  }
  if (!GUT.on) { GUT.on = true; GUT.el.style.display = 'block'; }
  GUT.el.style.transform = `scale(${(1.04 + Math.sin(T * 5) * .02).toFixed(3)},${(1.04 + Math.sin(T * 4) * .015).toFixed(3)})`;
}

// ============================================================ COMPUTER WIZARDS
const shotsNear = (e, r) => shots.some(q => q.team !== e.team && q.sp.cat !== 'ult' && q.p.distanceTo(e.pos) < r && facing(e, q.p, .2));
Object.assign(BOT_USE, {
  gulp: (e, t, s, dist) => bellyOf(e) ? bellyOf(e) >= 3 || !has(e, 'gulp') && dist < 30 : !has(e, 'gulp') && shotsNear(e, 13),
  wolfdown: (e, t, s, dist) => dist < s.range && !t.minion,
  pocket: (e, t, s, dist, low) => low && !has(e, 'lugging'),
  munch: (e, t, s, dist) => has(e, 'mouthful') ? dist < 24 : dist > 5 && dist < 18 && Math.random() < .35,
  inhale: (e, t, s, dist) => dist < s.range * .85 && (dist > 3.5 || shotsNear(e, 10)),
  digest: (e, t, s, dist, low) => low || (bellyOf(e) > 1 && e.hp < e.maxHp * .75),
  bile: (e, t, s, dist) => dist < s.range * .8,
  latchon: (e, t, s, dist) => dist > 4 && dist < s.range,
  floorteeth: (e, t, s, dist) => dist < s.reach,
  hunger: (e, t, s, dist) => dist < 5,
  lastsupper: (e, t, s, dist) => dist < 26
});
FIGHTER_KINDS.push('gnash', 'gulp', 'inhale', 'bile', 'floorteeth', 'lastsupper');

addLayers({
  glut_c: [['n', .16, 'lowpass', 700, 220, 1.6, .7], ['o', .22, 'sine', 170, 90, 0, .5]],
  glut_i: [['n', .16, 'lowpass', 1500, 200, 1.4, 1], ['n', .07, 'bandpass', 900, 300, 3, .8, .02], ['o', .2, 'sine', 150, 52, 0, .8]],
  chomp: [['n', .035, 'highpass', 2200, 1500, 1, .9], ['n', .05, 'bandpass', 1500, 700, 2.5, 1, .02], ['o', .1, 'triangle', 320, 90, 0, .6], ['o', .22, 'sine', 125, 48, 0, 1], ['n', .16, 'lowpass', 700, 160, 1.5, .5, .04]],
  growlgut: [['o', .7, 'sawtooth', 62, 44, 0, .55], ['o', .75, 'triangle', 93, 58, 0, .5, .05], ['n', .7, 'bandpass', 260, 140, 5, .9], ['n', .4, 'bandpass', 420, 190, 7, .6, .2]],
  retch: [['n', .34, 'bandpass', 380, 1100, 2.4, 1], ['o', .3, 'sawtooth', 115, 62, 0, .45], ['n', .22, 'lowpass', 1600, 300, 1.2, .9, .1], ['o', .2, 'sine', 210, 70, 0, .6, .08]],
  belch: [['o', .85, 'sawtooth', 84, 47, 0, .8], ['o', .8, 'square', 56, 36, 0, .35], ['n', .85, 'bandpass', 340, 170, 3.5, 1.2], ['n', .6, 'lowpass', 900, 200, 1, .6, .12]],
  inhale: [['n', 1.3, 'bandpass', 420, 1900, 1.6, 1], ['n', 1.2, 'highpass', 1800, 3800, .9, .35], ['o', 1.2, 'sine', 80, 150, 0, .35]]
}, { belch: -12, growlgut: -15, chomp: -13, retch: -14, inhale: -15 });
