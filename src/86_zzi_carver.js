// ============================================================ THE MASK CARVER: wearing a mask, what each beast does, and his tricks
// st.worn says which mask is on (b), and st.masq and st.colossal say an ultimate is running. Every machine works them out from the casts it hears
const masqOn = e => !!has(e, 'masq'), totemOn = e => !!has(e, 'colossal');
const wornBy = e => has(e, 'worn') ? e.st.worn.b : '';
const formOf = e => totemOn(e) ? 'totem' : wornBy(e);
const isForm = (e, b) => wornBy(e) === b && !totemOn(e);
const totemBy = u => u.st && has(u, 'colossal') ? smooth01(T - u.st.colossal.t0, .2, .8) * smooth01(u.st.colossal.u - T, 0, .35) : 0;
const lowBy = u => u.st && has(u, 'baby') ? .85 : u.st && isForm(u, 'cobra') ? .62 : u.st && has(u, 'ratrun') || u.st && has(u, 'sunk') ? 1.05 : 0;   // the cobra stays down behind low cover, and a baby is a baby
const beastSpeed = e => totemOn(e) ? .95 : masqOn(e) ? 1.18 : wornBy(e) ? BEASTS[wornBy(e)].spd * (1 + RUN_FAST * (isForm(e, 'bull') ? e.run || 0 : 0)) : 1;
const formSpeed = e => carrying(e) ? Math.min(1, beastSpeed(e)) : beastSpeed(e);
const cursed = u => !!has(u, 'blind') && u.st.blind.si === SPELLS.cursedmask.i;

// which spell a key really casts right now. '' means the key does nothing
function formSpell(e, slot) {
  const id = e.build.slots[slot];
  if (e.school === 'glass') return glassSpell(e, id);
  if (e.school !== 'carver') return id;
  if (slot === 'punch') return totemOn(e) || !wornBy(e) ? '' : BEASTS[masqOn(e) ? BEAST_KEYS[(e.masqN || 0) % 6] : wornBy(e)].end;   // one key for every finisher
  if (!id) return id;
  const sp = SPELLS[id], b = wornBy(e);
  if (totemOn(e)) return sp.cat === 'pri' ? 'sixfaces' : sp.kind === 'wear' ? '' : id;
  if (masqOn(e)) return sp.cat === 'pri' ? BEASTS[BEAST_KEYS[(e.masqN || 0) % 6]].hit : sp.kind === 'wear' ? '' : id;
  if (!b) return id;
  if (sp.cat === 'pri') return BEASTS[b].hit;
  return sp.beast === b ? 'maskoff' : id;
}

// ---- the charge. There is one, and it stays with him when he changes masks. The damage he deals fills it (st.carve.n), and a full one lets the
// punch key do the finisher of whichever mask is on. Every machine counts this from the hits it hears about
const TURTLE_FILL = .6;   // the turtle also charges from what it soaks up
const chargeOf = e => has(e, 'carve') ? e.st.carve.n : 0;
const maskNeed = e => { const id = 'mask' + (wornBy(e) || 'bull'); return SPELLS[id].fill * quick(e, e.build.own[id] || 1); };
const maskCharge = e => clamp(chargeOf(e) / maskNeed(e), 0, 1);
const maskFull = e => masqOn(e) || maskCharge(e) >= 1;
function fillMask(e, n) {
  if (e.school !== 'carver' || masqOn(e) || totemOn(e) || !(n > 0)) return;
  const was = maskFull(e), b = wornBy(e);
  e.st.carve = { u: T + FOREVER, v: 1, n: Math.min(chargeOf(e) + n, 999) };
  if (was || !maskFull(e)) return;
  paintDust(midUp(e, 1.4), 18, b || 'bull', { spd: [2, 6] });
  shock(e.pos, 2, PAINT[b || 'bull'][4], .4);
  if (e !== me) return;
  sfx('ready');
  ui.banner('', b ? SPELLS[BEASTS[b].end].name + ' is ready' + (TOUCH.on ? '' : '. Press ' + keyOf('punch')) : 'Fully charged. Put a mask on', 2);
}
const soakOf = e => isForm(e, 'turtle') ? e.st.worn.soak || 0 : 0;
function maskHit(u, by, sp, amt) {
  if (by && !by.minion && by !== u && (!u.minion || isFoe(u)) && !sp.finish) fillMask(by, amt);
  if (u.minion || !isForm(u, 'turtle')) return;
  fillMask(u, amt * TURTLE_FILL);
  u.st.worn.soak = Math.min(SPELLS.turtlebash.store, soakOf(u) + amt * 1.2);
}
// what the form adds to its own main attack
function formPower(e, sp) {
  if (sp.beast === 'bull') return 1 + (e.run || 0);
  if (sp.beast === 'monkey') return e.g ? 1 : 1.25;
  if (sp.beast === 'turtle') return 1 + soakOf(e) / sp.dmg;
  return 1;
}
// ---- the bull's run: 0 to 1. It builds while he keeps going the same way, and is spent on whoever he hits
const RUN_UP = 1.3, RUN_FAST = .4;   // seconds to full speed, and how much faster that is
function stepRun(e, dt) {
  if (!isForm(e, 'bull') || carrying(e)) { e.run = 0; return; }
  const v = e.vel, s = Math.hypot(v.x, v.z), way = Math.atan2(v.x, v.z), was = e.run || 0;
  const going = s > SPEED * .6 && Math.abs(angDiff(e.runWay ?? way, way)) < .5;
  e.run = clamp(was + (going ? dt / RUN_UP : -dt * 3), 0, 1);
  e.runWay = (e.runWay ?? way) + clamp(angDiff(e.runWay ?? way, way), -dt * 5, dt * 5);
  if (e.run > .5 && e.g && Math.random() < dt * 50 * e.run) P(e.pos.x + rnd(-.4, .4), e.pos.y + .15, e.pos.z + rnd(-.4, .4), -v.x * .15, rnd(.6, 1.8), -v.z * .15, rnd(.4, .8), .25, .8, 2, [.5, .4, .3], .4, { add: 0, drag: 2 });
  if (was < 1 && e.run >= 1) { sfx('growl', e.pos, .7, .8); if (e === me) ui.banner('', 'Full speed', .7, 1); }
  // at full speed, running into somebody is an attack
  if (!e.local || e.run < 1 || e.dash) return;
  const f = v3(Math.sin(way), 0, Math.cos(way));
  for (const u of foes(e.team)) if (Math.abs(u.pos.y - e.pos.y) < 1.8 && inReach(e, u, f, 2.6, .6)) { const q = midOf(u); tryCast(e, 'pri', q.clone().sub(eye(e)).normalize(), q); break; }
}
// pressing the key of the mask he has on: holding it takes the mask off
const SHED = { k: '', t: 0 }, SHED_HOLD = .45;
function maskNotYet(k) {
  if (k === 'punch') { oom(Math.floor(maskCharge(me) * 100) + '% charged'); return; }
  SHED.k = k;
  SHED.t = T;
  oom('Hold to take the mask off');
}
EACH_FRAME.push(() => {
  if (!SHED.k) return;
  if (!me || me.dead || !wornBy(me) || !stillHeld(SHED.k)) { SHED.k = ''; return; }
  if (T - SHED.t < SHED_HOLD) return;
  const a = aim();
  me.shedding = true;
  const done = tryCast(me, SHED.k, a.dir, a.t);
  me.shedding = false;
  if (done > 0) SHED.k = '';
});
// seconds until the key can be pressed again. Putting a mask on is nearly free: its wait starts when it is swapped or taken off
const castWait = (e, sp) => sp.kind === 'wear' ? .5 : sp.finish && masqOn(e) ? 1.4 : orbCd(e, sp);
const maskSlot = (e, b) => Object.keys(SLOTS).find(k => { const id = e.build.slots[k]; return id && SPELLS[id].kind === 'wear' && SPELLS[id].beast === b; });
function coolMask(e, b) {
  const k = maskSlot(e, b);
  if (!k || rangeFree(e)) return;
  const id = e.build.slots[k], s = SPELLS[id].cd * quick(e, e.build.own[id] || 1);
  e.cd[k] = Math.max(e.cd[k] || 0, T + s);
  e.cd[k + 'L'] = s;
}

for (const k of ['chisel', 'formblow', 'finish', 'wear', 'sixfaces', 'masquerade', 'unfinishedface']) BLOWS.add(k);
for (const k of ['finish', 'quickchange']) LEGWORK.add(k);
MOVERS.add('finish').add('quickchange');
REACH.push('chisel', 'formblow', 'sixfaces');

// ============================================================ WHAT WOOD DOES WHEN IT IS HIT
const chips = (p, n, o = {}) => burst(p, n, Object.assign({ spd: [2, 7], up: 1.5, life: [.4, .9], s0: .1, s1: .07, tile: 10, c: [.62, .36, .16], c2: [.86, .62, .34], add: 0, grav: 13, spin: 12 }, o));
const paintDust = (p, n, b, o = {}) => { const [A, , , , X] = PAINT[b] || PAINT.bull; burst(p, n, Object.assign({ spd: [1, 5], life: [.4, .9], s0: .16, s1: .5, tile: 2, c: colLin(A), c2: colLin(X), a: .5, add: .15, drag: 3, up: .5 }, o)); };
IMPACT.carver = (p, s) => {
  chips(p, 10 * s, { spd: [2, 8 * s] });
  burst(p, 10 * s, { spd: [4, 12 * s], life: [.12, .3], s0: .05, s1: .01, tile: 1, c: EL.carver.l2, c2: EL.carver.l, hdr: 4, str: .14, drag: 3 });
};
TRAIL.carver = (x, y, z, v, big) => { P(x, y, z, rnd(-.4, .4), rnd(-.2, .5), rnd(-.4, .4), rnd(.3, .5), .06 * big, .03, 10, [.8, .55, .28], 1, { add: 0, spin: 9 }); if (Math.random() < .4) P(x, y, z, 0, 0, 0, .3, .1 * big, .02, 14, EL.carver.l, .9, { hdr: 2.4 }); };
DECALS.carver = (g, blot, cracks, R) => { blot('#2a160c', 18, 58, 22); for (let i = 0; i < 16; i++) { g.save(); g.rotate(R() * 6.283); g.translate(20 + R() * 60, 0); g.rotate(R() * 1.4 - .7); g.fillStyle = i % 3 ? '#c99254' : '#f0a92c'; g.fillRect(-12, -2.5, 16 + R() * 14, 5); g.restore(); } };
RINGS.carver = { flow: [.03, '#ff8a3c', '#ffe9b8', .03, 0], look: 'chip', n: 10, s: .8 };
LOOK.chip = () => inGroup([3, 4, 0], new THREE.Mesh(lkGeo('mkChip', () => cut(new THREE.BoxGeometry(.05, .15, .02), '#d8a565')), looseWood()));
LOOK.splinter = () => { const o = new THREE.Mesh(lkGeo('mkSpl', () => fuse([new THREE.ConeGeometry(.045, .5, 4).rotateX(Math.PI / 2).translate(0, 0, .15), new THREE.ConeGeometry(.045, .3, 4).rotateX(-Math.PI / 2).translate(0, 0, -.24)])), lkMat('mkSplM', () => gm('#ff9a4a', .9, { color: '#e2ad6a', roughness: .7, flatShading: true }))); return inGroup([0, 0, 14], o); };
const thrownMask = (geo, k, spin) => { const o = new THREE.Mesh(geo, looseWood()); o.castShadow = true; o.scale.setScalar(k); return inGroup(spin, o); };
LOOK.hollowface = () => thrownMask(blankMask(), 1.25, [0, 0, 11]);
LOOK.cursedmask = () => { const g = thrownMask(blankMask(), 1.75, [0, 0, 7]), e = new THREE.Mesh(lkGeo('mkCuE', () => fuse(both(s => new THREE.SphereGeometry(.034, 8, 6).translate(s * .085, .05, .14)))), lkMat('mkCuM', () => gm('#ff3a2a', 7))); e.scale.setScalar(1.75); g.userData.q.add(e); return g; };
LOOK.cobraspit = () => { const m = lkMat('mkSpit', () => gm('#26c0b4', 2.6, { color: '#8fffe8', roughness: .1 })), o = new THREE.Mesh(lkGeo('mkSpitG', () => fuse([new THREE.SphereGeometry(.13, 10, 8).scale(1, 1, 1.9), new THREE.SphereGeometry(.07, 8, 6).translate(.08, .05, -.32), new THREE.SphereGeometry(.05, 8, 6).translate(-.07, -.03, -.44)])), m); return inGroup([0, 0, 9], o); };
HIT_LOOK.cobraspit = (p, s) => burst(p, 14 * s, { spd: [2, 7], life: [.3, .7], s0: .12, s1: .03, tile: 14, c: [.1, .85, .75], c2: [.5, 1, .9], add: .4, hdr: 1.6, grav: 11 });

// a curved cut in the colour of the beast that made it
const beastArc = (e, dir, size, roll, d, b, up = 0) => sweep(v3(e.pos.x, e.pos.y + 1.15 + up, e.pos.z).addScaledVector(dir, .35), dir, size, roll, d, .24, PAINT[b][4], .9 * seen(e));

// ---- Chisel: stab, stab, mallet
KIND.chisel = (c, o, dir) => {
  const { sp, e } = c, n = T - (e.chT || -9) < 1.05 ? ((e.chN ?? 2) + 1) % 3 : 0, big = n === 2;
  e.chN = n; e.chT = T;
  setAct(e, 'stab', big ? .46 : .34, n);
  sfx('swish', e.pos, big ? .8 : .55, big ? .75 : 1.3);
  lunge(c, dir, big ? 4 : 2.4);
  after(.07, () => { if (e.dead) return; if (big) beastArc(e, dir, sp.range * .72, Math.PI / 2, 1, 'bull', .15); else { const a = v3(e.pos.x, e.pos.y + 1.25, e.pos.z).addScaledVector(dir, .7); rayMesh(a, a.clone().addScaledVector(dir, sp.range * .75), .045, 'carver', .14); } });
  strike(c, dir, { delay: .1, dmg: sp.dmg * (big ? 1.45 : 1), kb: big ? 5 : sp.kb, size: big ? 1.2 : .7, shake: big ? .32 : .14, sound: big ? 'knock' : 'carver_i', pitch: big ? .8 : 1 + n * .12 });
};
CAST_FX.splinterfan = c => { setAct(c.e, 'toss', .42); sfx('woodcrack', c.e.pos, .5, 1.5); };
CAST_FX.hollowface = c => { setAct(c.e, 'toss', .45); sfx('swish', c.e.pos, .7, .8); };
CAST_FX.cursedmask = c => { setAct(c.e, 'toss', .5); sfx('maskon', c.e.pos, .8, .7); };
SHOT_END.hollowface = s => { sfx('snapjaw', s.p, .8); jaws(s.p, 1.15); chips(s.p, 8); };
SHOT_END.cursedmask = s => { sfx('snapjaw', s.p, 1, .7); chips(s.p, 12); };
// a row of wooden teeth that shuts on the spot
function jaws(p, size) {
  const g = new THREE.Group(), L = [];
  for (const q of [1, -1]) { const m = new THREE.Mesh(lkGeo('mkJaw', () => mergeGeometries([...Array(8)].map((_, i) => { const a = i / 8 * 6.283; return cut(new THREE.ConeGeometry(.07, .3, 4).rotateX(Math.PI).translate(Math.cos(a) * .42, 0, Math.sin(a) * .42), i % 2 ? '#fff3d6' : '#f0dcae'); }))), looseWood()); m.rotation.z = q > 0 ? 0 : Math.PI; g.add(m); L.push([m, q]); }
  g.position.copy(p);
  addLive(g, .3, k => { const s = k < .35 ? 1 - k / .35 : 0; for (const [m, q] of L) m.position.y = q * (.14 + s * .5); g.scale.setScalar(size * (k > .7 ? (1 - k) * 3.3 : 1) + .001); });
}

// ============================================================ PUTTING A MASK ON
function putOn(e, b, sec) {
  const w = e.st.worn;
  if (w && has(e, 'worn') && w.b !== b && !w.done && e.local) coolMask(e, w.b);
  e.st.worn = { u: T + sec, v: 1, b, t0: T };
  e.run = 0;
}
const midUp = (e, y = 1) => v3(e.pos.x, e.pos.y + y, e.pos.z);
KIND.maskoff = c => {
  const e = c.e, w = e.st.worn;
  if (!w || !wornBy(e)) return;
  if (e.local) coolMask(e, w.b);
  w.u = T;
  w.done = true;
};
const FOREVER = 9999;
KIND.wear = (c, o, dir, t) => {
  const { sp, e } = c, b = sp.beast, p = midUp(e), f = flatDir(dir), bound = carrying(e);
  putOn(e, b, FOREVER);
  sfx('maskon', p, 1.2);
  sfx(BEAST_CRY[b][0], p, 1, BEAST_CRY[b][1]);
  chips(p, 22, { spd: [2, 8] });
  paintDust(p, 16, b);
  flash(p, PAINT[b][0], 60, .35, 10);
  shock(e.pos, 2.4, PAINT[b][4], .4);
  if (e === me) { maskOver(b); ui.banner('', BEASTS[b].name, .8, 1); }
  setAct(e, 'mroar', .5);
  if (b === 'bull') {
    const r = sp.r * (1 + .06 * (c.rk - 1));
    setAct(e, 'mbash', .55);
    after(.16, () => { if (e.dead) return; sfx('stomp', e.pos, 1.2); shock(e.pos, r * 1.1, PAINT.bull[4], .45); decal(e.pos, r * .5, 'carver', 7); debris(e.pos, 9, 6, .17, '#8a6a4a'); shakeAt(e.pos, .35); inRadius(c, e.pos, r, u => ctxHurt(c, u, sp.dmg, { kb: away(u, e.pos, 6, 6) })); });
  } else if (b === 'monkey') {
    setAct(e, 'mflip', .55);
    if (c.own && !bound) { e.vel.set(-f.x * 11, 8.5, -f.z * 11); e.g = false; e.jumps = 0; e.kbT = T + .4; }
  } else if (b === 'turtle') { setAct(e, 'mguard', sp.guard); e.st.guard = { u: T + sp.guard, v: .75 }; }
  else if (b === 'spider') {
    if (c.own && !bound) { const D = .34, k = clamp(v3(t.x, t.y, t.z).distanceTo(p) - .8, 4, 13), v = dir.clone().multiplyScalar(k / D); v.y = Math.max(v.y, 2); e.g = false; e.jumps = 0; e.dash = { u: T + D, v, hit: new Set() }; }
  } else if (b === 'chameleon') { e.st.hidden = { u: T + FOREVER, v: 1 }; if (c.own) e.st.edge = { u: T + FOREVER, v: 1 }; sfx('hushed', p, .8); }
  else if (b === 'cobra') { setAct(e, 'mcharge', .4); if (c.own && !bound) e.dash = { u: T + .24, v: v3(f.x * 25, .5, f.z * 25), hit: new Set() }; }
};
const BEAST_CRY = { bull: ['growl', .7], monkey: ['chatter', 1], turtle: ['knock', .6], spider: ['hiss', 1.4], chameleon: ['tongue', .7], cobra: ['hiss', .8] };

// ============================================================ WHAT EACH BEAST DOES WITH THE MAIN ATTACK
// during the Masquerade every attack is the next beast's
function nextBeast(e, b) {
  if (!masqOn(e)) return;
  e.masqN = (BEAST_KEYS.indexOf(b) + 1) % 6;
  e.st.worn = { u: e.st.masq.u, v: 1, b, t0: T, done: true };
  paintDust(midUp(e), 7, b);
}
KIND.formblow = (c, o, dir) => {
  const { sp, e } = c, b = sp.beast, n = e.swing = ((e.swing || 0) + 1) % 2, d = n ? 1 : -1;
  nextBeast(e, b);
  if (b === 'bull') { const run = e.run || 0; e.run = 0; setAct(e, 'mhorn', .6, n); sfx('swish', e.pos, 1, .6); if (run > .6) sfx('growl', e.pos, .8, .7); lunge(c, dir, 4); after(.1, () => !e.dead && beastArc(e, dir, sp.range * .82 * reachOf(e), .12 * d, d, b, .1)); strike(c, dir, { delay: run > .6 ? .06 : .15, size: 1.2 + run, shake: .32 + run * .2, sound: 'knock', pitch: .7, kb: sp.kb * (1 + run), up: 3 + run * 6 }); }
  else if (b === 'monkey') spring(c, o, dir, n);
  else if (b === 'turtle') { 
    const back = clamp(soakOf(e) / sp.store, 0, 1), r = sp.range * reachOf(e);
    if (e.st.worn) e.st.worn.soak = 0;
    setAct(e, 'mbash', .55); sfx('swish', e.pos, .8, .55);
    after(.16, () => { if (e.dead) return; sfx('stomp', e.pos, .8 + back * .8, 1 - back * .3); shock(e.pos, r, PAINT.turtle[4], .35 + back * .2); if (back > .3) { shock(e.pos, r * .7, '#ffffff', .3); wave(midUp(e), .7 * back, .35); shakeAt(e.pos, .5 * back); } debris(e.pos, 4 + Math.round(back * 10), 5, .14, '#8a6a4a'); });
    strike(c, dir, { delay: .16, size: 1 + back, shake: .3, sound: 'knock', pitch: .6, kb: sp.kb * (1 + back * 1.6), up: 2 + back * 4 });
  }
  else if (b === 'spider') { setAct(e, 'mjab', .36, n); sfx('swish', e.pos, .6, 1.6); const a = midUp(e, 1.1).addScaledVector(dir, .6); after(.08, () => !e.dead && rayMesh(a, a.clone().addScaledVector(dir, sp.range * .8 * reachOf(e)), .05, 'carver', .15)); strike(c, dir, { delay: .1, size: .8, shake: .14, pitch: 1.3 }); }
  else { setAct(e, 'mtongue', .36); sfx('tongue', e.pos, .7, 1.2); lickOut(e, dir, sp.range * reachOf(e), .26); strike(c, dir, { delay: .09, size: .8, shake: .12, pitch: 1.2 }); }
};
// the monkey's attack: onto somebody and off again. With nobody in reach, or no way to jump, it is a plain punch
function spring(c, o, dir, n) {
  const { sp, e } = c, u = aimedAt(e, o, dir, sp.range, Math.cos(sp.ang * .6)), stuck = has(e, 'root') || carrying(e) || has(e, 'heavy');
  const L = u ? midOf(u).distanceTo(midUp(e)) : 0, far = !stuck && L > 2.2, D = far ? clamp(L / 34, .08, .24) : .05;
  setAct(e, 'mjab', D + .22, n);
  sfx('swish', e.pos, .5, 1.4);
  if (far) { sfx('chatter', e.pos, .35, 1.3); shock(e.pos, 1, PAINT.monkey[4], .25); }
  if (far && c.own) { const v = midOf(u).sub(midUp(e)), k = Math.max(0, L - 1.3) / L / D; v.multiplyScalar(k); v.y += .5 / D; e.g = false; e.dash = { u: T + D, v, hit: new Set() }; }
  if (!far) lunge(c, dir, 2.6);
  strike(c, dir, { delay: D + .02, range: far ? 4.4 : sp.near, ang: far ? 1.6 : 1, size: .9, shake: .15, pitch: 1.1 + n * .15, then: any => {
    if (!any || !c.own || stuck) return;
    e.dash = null; e.g = false; e.gT = -9; e.jumps = 0;
    e.vel.set(-dir.x * 3, 7.6, -dir.z * 3);
  } });
}
CAST_FX.cobraspit = c => { nextBeast(c.e, 'cobra'); setAct(c.e, 'mspit', .4); sfx('hiss', c.e.pos, .5, 1.5); };
// the tongue: a pink rope with a pad on the end. to: somebody it has hold of, or null for a miss
const tongueMat = () => lkMat('mkTgM', () => new THREE.MeshStandardMaterial({ color: '#f0579f', emissive: '#a01c58', emissiveIntensity: .7, roughness: .25 }));
function lickOut(e, dir, L, sec, to = null) {
  const g = new THREE.Group(), rope = new THREE.Mesh(lkGeo('mkTg', () => new THREE.CylinderGeometry(.05, .075, 1, 8).rotateX(Math.PI / 2).translate(0, 0, .5)), tongueMat()), pad = new THREE.Mesh(lkGeo('mkTp', () => new THREE.SphereGeometry(.15, 10, 8).scale(1, .8, 1.2)), tongueMat());
  g.add(rope, pad);
  addLive(g, sec, k => {
    const a = seeFp(e) ? camera.position.clone().addScaledVector(camDir(), .5).add(v3(0, -.28, 0)) : midUp(e, 1.25).addScaledVector(dir, .55), end = to && alive(to) ? midOf(to) : a.clone().addScaledVector(dir, L), out = k < .35 ? easeOut(k / .35) : 1 - Math.max(0, (k - .55) / .45), d = end.sub(a), len = Math.max(.05, d.length() * out);
    g.position.copy(a);
    g.lookAt(_a.copy(a).add(d));
    rope.scale.set(1, 1, len);
    pad.position.z = len;
    g.visible = !e.dead;
  });
}

// ============================================================ THE FINISHERS
const FINISH = {
  bull(c, o, dir) { const f = v3(dir.x, clamp(dir.y, -.1, .2), dir.z).normalize(); setAct(c.e, 'mcharge', c.sp.time + .15); KIND.dash(c, o, f); sfx('growl', c.e.pos, 1.3, .6); sfx('stampede', c.e.pos, .6, 1.3); },
  monkey(c, o, dir, t) {
    const e = c.e, f = flatDir(dir), D = clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), 2, 13);
    setAct(e, 'msmash', 1.05);
    KIND.leap(c, o, f);
    if (c.own) e.vel.set(f.x * D, 11.5, f.z * D);   // about a second in the air, so it comes down where he pointed
    sfx('chatter', c.e.pos, 1.2, .8);
  },
  turtle(c, o, dir) { const e = c.e; setAct(e, 'mspin', c.sp.time + .1); KIND.dash(c, o, flatDir(dir)); e.st.guard = { u: T + c.sp.time, v: .8 }; sfx('spearring', e.pos, .8, .6); const t0 = T; let clear = T + c.sp.again; zones.push({ custom: true, step(dt) { if (e.dead || T - t0 > c.sp.time) return false; const h = c.own && e.dash; if (h && h.c === c) { h.v.set(Math.sin(e.yaw) * c.sp.spd, e.g ? 0 : -9, Math.cos(e.yaw) * c.sp.spd); if (T > clear) { clear = T + c.sp.again; h.hit.clear(); } } const a = T * 27; for (let i = 0; i < 2; i++) P(e.pos.x + Math.cos(a + i * 3.1) * .8, e.pos.y + .35, e.pos.z + Math.sin(a + i * 3.1) * .8, -Math.sin(a) * 4, rnd(.5, 2), Math.cos(a) * 4, .4, .1, .05, 10, [.75, .6, .3], 1, { add: 0, grav: 9, spin: 9 }); return true; } }); },
  spider(c, o, dir, t, R) {
    const e = c.e, x = t.x - e.pos.x, z = t.z - e.pos.z, L = Math.hypot(x, z), k = Math.min(1, 20 / (L || 1)), q = v3(e.pos.x + x * k, 0, e.pos.z + z * k);
    q.y = groundY(q.x, q.z, t.y + .3);
    setAct(e, 'mweb', .6); sfx('zip', e.pos, 1, .8); KIND.burst(c, o, dir, q, R);
  },
  chameleon(c, o, dir) {
    const { sp, e } = c, u = aimedAt(e, o, dir, sp.range, sp.ang);
    setAct(e, 'mtongue', .55); sfx('tongue', e.pos, 1.2, .8); lickOut(e, dir, sp.range * .8, .5, u);
    if (!masqOn(e)) after(.6, () => { if (!e.dead && isForm(e, 'chameleon')) fadeOut(e); });
    if (u) after(.13, () => { if (e.dead || !alive(u)) return; fxImpact(sp, midOf(u), 1.2); ctxHurt(c, u, sp.dmg, { kb: hookKb(u, e), st: sp.st }); });
  },
  cobra(c, o, dir) {
    const { sp, e } = c, r = sp.range * (1 + .05 * (c.rk - 1));
    setAct(e, 'mstare', .8); sfx('hiss', e.pos, 1.5, .55); sfx('hushed', e.pos, 1);
    for (let i = 0; i < 6; i++) after(i * .06, () => soundRing(o.clone().addScaledVector(dir, 1 + i * r / 7), dir, .6 + i * .8, i % 2 ? PAINT.cobra[4] : PAINT.cobra[0], .5));
    after(.14, () => { if (e.dead) return; for (const u of foes(e.team)) { const q = midOf(u), v = q.clone().sub(o), L = v.length(); if (L > r || !(L < 1.6 || v.normalize().dot(dir) > Math.cos(sp.ang)) || !exposed(o, u, q)) continue; sign(q, 'spiral', PAINT.cobra[4], 1.1, .8, { spin: 7, grow: .3 }); ctxHurt(c, u, sp.dmg, { st: sp.st }); } });
  }
};
// out of sight again, with the first strike hitting harder
function fadeOut(e) { e.st.hidden = { u: e.st.worn.u, v: 1 }; if (e.local) e.st.edge = { u: e.st.worn.u, v: 1 }; sfx('hushed', e.pos, .6); }
KIND.finish = (c, o, dir, t, R) => { nextBeast(c.e, c.sp.beast); if (!masqOn(c.e)) delete c.e.st.carve; FINISH[c.sp.beast](c, o, dir, t, R); };

// ---- the web
const webGeo = () => lkGeo('mkWeb', () => {
  const L = [], N = 10, at = (i, r) => { const a = i / N * 6.283; return v3(Math.cos(a) * r, .04 + (1 - r) * .05, Math.sin(a) * r); }, line = (a, b, w) => { const d = b.clone().sub(a), l = d.length(); L.push(new THREE.CylinderGeometry(w, w, l, 4).translate(0, l / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UPV0, d.normalize())).translate(a.x, a.y, a.z)); };
  for (let i = 0; i < N; i++) { line(at(i, .06), at(i, 1), .009); for (let j = 1; j < 6; j++) { const r = j / 5.6, m = at(i + .5, r * .88); line(at(i, r), m, .007); line(m, at(i + 1, r), .007); } }
  return fuse(L);
});
const webMat = () => lkMat('mkWebM', () => gm('#ffe9d0', .28, { color: '#f4ead8', roughness: .8 }));
BURST_IN.spiderweb = (c, t, r, D) => {
  const o = new THREE.Mesh(webGeo(), webMat());
  groundZone(t, r, 'carver', D);
  addLive(o, D + 1.9, k => { const s = k * (D + 1.9), f = clamp(s / D, 0, 1), out = clamp((s - D - 1.5) / .4, 0, 1); o.position.set(t.x, t.y + .06 + (1 - f * f) * 5.5, t.z); o.rotation.y = (1 - f) * 2; o.scale.set(r * (.35 + .65 * f), 1 + (1 - f) * 14, r * (.35 + .65 * f)); if (out) o.scale.multiplyScalar(1 - out * .999); });
};
BURST_OUT.spiderweb = (c, t, r) => { shock(t, r, '#ffe9d0', .35); burst(v3(t.x, t.y + .3, t.z), 18, { spd: [2, 7], flat: .3, life: [.4, .8], s0: .05, s1: .02, tile: 15, c: [1, .95, .85], hdr: 1.6, str: .1, drag: 2 }); };

// ============================================================ TRICKS
KIND.quickchange = (c, o, dir) => {
  const { sp, e } = c, p = midUp(e);
  KIND.dash(c, o, dir);
  sfx('maskon', p, .8, 1.5);
  chips(p, 10);
  if (!c.own) return;
  let best = '', most = .6;
  for (const b of BEAST_KEYS) { const k = maskSlot(e, b), left = k ? (e.cd[k] || 0) - T : 0; if (left > most && wornBy(e) !== b) { most = left; best = k; } }
  if (best) { e.cd[best] -= sp.back; if (e === me) sfx('ready', null, .5); }
};

// ---- False Face: a carved copy that only stands there
function makeFalseFace(col) {
  const root = new THREE.Group(), U = creatureU(col, .4), m = charMat(woodMat(0), U);
  part(carved('Ff', () => [cut(lathe([[.5, .04], [.46, .2], [.38, .5], [.28, .88], [.24, 1.02], [.3, 1.3], [.26, 1.46], [.12, 1.56], [0, 1.58]], 11), '#a8743e'), ...[.12, .55, 1.02].map((y, i) => cut(new THREE.CylinderGeometry([.5, .39, .27][i], [.51, .4, .28][i], .05, 11).translate(0, y, 0), i === 1 ? '#7a4a24' : '#f0a92c')),
    ...both(s => cut(new THREE.CylinderGeometry(.075, .06, .62, 6).translate(0, -.31, 0).rotateZ(s * 1.05).rotateX(-.25).translate(s * .27, 1.4, 0), '#8a5a30')), cut(new THREE.SphereGeometry(.2, 10, 8).translate(0, 1.76, -.02), '#7a4a24')]), m, root);
  const f = part(blankMask(), m, root, 0, 1.76, .06);
  f.scale.setScalar(1.05);
  return { root, h: 1.8, r: .5, hit() { U.uHit.value = 1; }, attack() { }, update(dt) { U.uHit.value = Math.max(0, U.uHit.value - dt * 6); f.rotation.z = Math.sin(T * 1.7) * .1; }, dispose() { takeAway(root); } };
}
UNIT.falseface = { make: makeFalseFace, el: 'carver', hp: 55, cd: 9, ahead: 0, fixed: 1 };
UNIT_IDS.push('falseface');
CAST_FX.falseface = c => { const e = c.e; sfx('maskon', e.pos, 1, .8); paintDust(midUp(e), 24, 'bull', { s1: 1.2 }); if (!formOf(e)) setAct(e, 'raise', .5); e.st.hidden = { u: T + 1.1, v: 1 }; };
function fakeBurst(m) {
  const sp = SPELLS.falseface, p = midUp(m, .9);
  chips(p, 60, { spd: [4, 14], life: [.5, 1.1] });
  shock(m.pos, sp.br, EL.carver.c, .4); wave(p, .8, .4); shakeAt(p, .4); sfx('woodcrack', p, 1.6, .7); decal(m.pos, 2, 'carver', 8);
  if (!isHost() || MS.ph !== 'fight') return;
  for (const u of [...foes(m.team)]) { const d = u.pos.distanceTo(m.pos); if (d > sp.br + (u.r || PR)) continue; const k = away(u, m.pos, 8, 5); EV.hit([m.by, u.id, sp.i, sp.burst, r2(k.x), r2(k.y), r2(k.z), 0, 0, 0, 0]); }
}

// ---- Totem Wall
const totemStack = i => carved('Tw' + i, () => {
  const L = [], C = [PAINT[BEAST_KEYS[i * 2]], PAINT[BEAST_KEYS[i * 2 + 1]], PAINT[BEAST_KEYS[(i * 2 + 2) % 6]]];
  C.forEach(([A, B, P0, D, X], j) => {
    const y = .48 + j * .93, w = .98 - j * .08;
    L.push(cut(new RoundedBoxGeometry(w * 2, .88, .8, 1, .08).translate(0, y, 0), A), cut(new THREE.BoxGeometry(w * 2.06, .08, .86).translate(0, y + .45, 0), X));
    for (const f of [1, -1]) {   // a face on both sides
      for (const s of [-1, 1]) L.push(cut(new THREE.CylinderGeometry(.2, .2, .07, 8).rotateX(Math.PI / 2).translate(s * .42, y + .16, f * .42), P0), cut(new THREE.CylinderGeometry(.09, .09, .1, 8).rotateX(Math.PI / 2).translate(s * .42, y + .16, f * .43), D), cut(new THREE.BoxGeometry(.5, .1, .12).rotateZ(s * (j % 2 ? .3 : -.3)).translate(s * .42, y + .37, f * .43), B));
      L.push(cut(new THREE.BoxGeometry(1.05, .24, .08).translate(0, y - .22, f * .41), D), cut(new THREE.ConeGeometry(.13, .3, 4).rotateX(f * .5).translate(0, y + .02, f * .46), P0));
      for (let q = -3; q <= 3; q++) L.push(cut(new THREE.ConeGeometry(.06, .15, 4).rotateX(q % 2 ? Math.PI : 0).translate(q * .15, y - .22 + (q % 2 ? .06 : -.06), f * .455), '#fff3d6'));
    }
    if (j === 2) for (const s of [-1, 1]) L.push(cut(new THREE.BoxGeometry(.7, .3, .1).rotateZ(s * .3).translate(s * (w + .2), y + .1, 0), B));
  });
  return L;
});
KIND.totemwall = (c, o, dir, t) => {
  const { sp, e } = c, f = flatDir(dir), yaw = Math.atan2(f.x, f.z), D = clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), 2.8, 9), p = e.pos.clone().addScaledVector(f, D), w = sp.w * (1 + .12 * (c.rk - 1)), dur = sp.dur * (1 + .15 * (c.rk - 1)), g = new THREE.Group(), L = [], hit = new Map();
  p.y = groundY(p.x, p.z, e.pos.y + 1);
  if (!DRY.on) W.temp.push(Object.assign(boxCol(p.x, p.y - .5, p.z, w, sp.h + .4, .85), { u: T + dur, c: Math.cos(yaw), s: Math.sin(yaw) }));
  for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(totemStack(i), looseWood()); m.castShadow = m.receiveShadow = true; m.position.x = (i - 1) * w / 3; m.scale.x = w / 6.3; g.add(m); L.push(m); }
  g.position.copy(p);
  g.rotation.y = yaw;
  sfx('stomp', p, 1.1, .8);
  shakeAt(p, .35);
  if (!formOf(e)) setAct(e, 'raise', .6);
  addLive(g, dur, k => { const s = k * dur, left = dur - s; L.forEach((m, i) => { const up = easeOut(clamp((s - i * .08) / .32, 0, 1)), out = clamp(1 - left / .4, 0, 1); m.position.y = -3.2 * (1 - up + out * out); m.rotation.z = Math.sin(T * 2 + i * 2) * .012; }); });
  for (let i = -1; i <= 1; i++) debris(v3(p.x + Math.cos(yaw) * i * w / 3, p.y, p.z - Math.sin(yaw) * i * w / 3), 6, 5, .16, '#8a6a4a');
  for (const u of ents.values()) if (u.local && !u.dead) pushOut(u.pos, PR, u.pos.y + .1, u.pos.y + PH);
  zones.push({ c, custom: true, u: T + dur - .4, step() {
    for (const u of foes(e.team)) {
      if ((hit.get(u) || 0) > T || Math.abs(u.pos.y - p.y) > 3) continue;
      const x = u.pos.x - p.x, z = u.pos.z - p.z, a = x * Math.cos(yaw) - z * Math.sin(yaw), q = x * Math.sin(yaw) + z * Math.cos(yaw);
      if (Math.abs(a) > w / 2 + .6 || Math.abs(q) > sp.reach + (u.r || PR)) continue;
      hit.set(u, T + 1);
      const m = midOf(u); jaws(m, 1.3); sfx('snapjaw', m, 1, .8); fxImpact(sp, m, .8);
      ctxHurt(c, u, sp.dmg, { kb: v3(Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(6 * (Math.sign(q) || 1)).setY(3) });
    }
    return T < this.u;
  } });
};

// ============================================================ ULTIMATES
KIND.masquerade = c => {
  const { sp, e } = c, D = sp.dur * (1 + .08 * (c.rk - 1)), p = midUp(e);
  if (e.local) for (const b of BEAST_KEYS) { const k = maskSlot(e, b); if (k) e.cd[k] = 0; }
  for (const n of ['root', 'slow', 'heavy']) delete e.st[n];
  e.st.masq = { u: T + D, v: 1, t0: T };
  e.masqN = 0;
  e.st.worn = { u: T + D, v: 1, b: 'bull', t0: T, done: true };
  setAct(e, 'mroar', .8);
  sfx('drumroll', p, 1.4); sfx('growl', p, 1.2, .6);
  for (const [i, b] of BEAST_KEYS.entries()) after(i * .07, () => { paintDust(midUp(e, 1.2), 14, b, { spd: [3, 9] }); shock(e.pos, 2 + i * .9, PAINT[b][0], .5); });
  shakeAt(p, .5);
  if (e === me) { maskOver('bull'); ui.banner('Grand Masquerade', 'Every attack is a different beast. ' + (TOUCH.on ? 'The punch button' : keyOf('punch')) + ' fires finishers', 2.4); }
};
KIND.unfinishedface = c => {
  const { sp, e } = c, D = sp.dur * (1 + .08 * (c.rk - 1)), p = midUp(e);
  if (wornBy(e) && e.local && !e.st.worn.done) coolMask(e, wornBy(e));
  for (const n of ['worn', 'masq', 'root', 'slow', 'heavy', 'freeze', 'laugh', 'hidden']) delete e.st[n];
  e.st.colossal = { u: T + D, v: 1, t0: T };
  e.shieldU = T + D; e.shieldSp = sp; e.shield = e.shieldMax = Math.round(sp.amt * c.pw); e.shieldCtx = null;
  if (c.own) { e.dash = null; e.vel.set(0, Math.max(0, e.vel.y), 0); }
  setAct(e, 'mroar', 1);
  sfx('beastroar', p, 1.4, .55); sfx('stomp', p, 1.3, .6); sfx('drumroll', p, 1);
  chips(p, 70, { spd: [4, 14], life: [.6, 1.3] });
  for (const b of BEAST_KEYS) paintDust(midUp(e, 2), 9, b, { spd: [3, 9], s1: 1.4 });
  shock(e.pos, 7, EL.carver.c, .8); shock(e.pos, 4, EL.carver.c2, .5); shakeAt(p, .8, 60); decal(e.pos, 3, 'carver', 10);
  if (e === me) ui.banner('The Unfinished Face', 'Horns, legs, venom, and again', 2.4);
};
KIND.sixfaces = (c, o, dir, t, R) => {
  const { sp, e } = c, n = e.faceN = ((e.faceN ?? 2) + 1) % 3, f = flatDir(dir);
  if (n === 0) {
    setAct(e, 'mhorn', .62, e.swing = ((e.swing || 0) + 1) % 2); sfx('growl', e.pos, 1.2, .5); sfx('swish', e.pos, 1.3, .45); lunge(c, dir, 4);
    after(.1, () => !e.dead && beastArc(e, dir, sp.range * .8, .1, e.swing ? 1 : -1, 'bull', 1.1));
    strike(c, dir, { delay: .16, size: 1.6, shake: .5, sound: 'knock', pitch: .5, loud: 1.2, up: 5 });
  } else if (n === 1) {
    setAct(e, 'mbash', .6);
    after(.2, () => { if (e.dead) return; const q = v3(e.pos.x + f.x * 2.6, e.pos.y, e.pos.z + f.z * 2.6); sfx('stomp', q, 1.4, .8); shock(q, sp.r, PAINT.spider[4], .45); decal(q, 2.4, 'carver', 8); debris(q, 14, 8, .2, '#8a6a4a'); shakeAt(q, .5, 34); inRadius(c, q, sp.r, u => ctxHurt(c, u, sp.dmg, { kb: away(u, e.pos, 5, 8) }), 3); });
  } else {
    setAct(e, 'mspit', .5); sfx('hiss', e.pos, 1.4, .6);
    const from = midUp(e, 2.7).addScaledVector(f, 1.3), k = ray(midUp(e, 2.7), from, .2), at = k < 1 ? midUp(e, 2.7) : from, d = v3(t.x, t.y, t.z).sub(at).normalize(), S = Object.assign({}, c, { sp: SPELLS.cobraspit });
    for (let i = -2; i <= 2; i++) addShot(S, at.clone(), d.clone().applyAxisAngle(UPV0, i * .085).multiplyScalar(S.sp.speed), i + 2);
  }
};

// ============================================================ EVERY FRAME: which body to show, and when a mask comes off by itself
const woodOf = m => m.wood || (m.wood = woodSkin(m.kit.staff, m.teamCol));
function growForm(m, b) {
  m.forms = m.forms || {};
  if (m.forms[b]) return m.forms[b];
  const w = m.forms[b] = b === 'totem' ? makeTotem(woodOf(m)) : makeCarved(b, woodOf(m));
  w.root.visible = false;
  m.root.add(w.root);
  return w;
}
// one more body for each Mask Carver in the match, before the fight. Returns true if there was one to make
function readyMasks() {
  for (const e of ents.values()) {
    if (e.school !== 'carver' || !e.model || !e.model.kit) continue;
    e.model.teamCol = TEAMS[e.team].col;
    for (const b of [...BEAST_KEYS, 'totem']) if (!e.model.forms || !e.model.forms[b]) { prime(growForm(e.model, b).root); return true; }
  }
  return false;
}
const TOTEM_SIZE = 2.35;
function stepCarver(e, dt) {
  const m = e.model, A = m.A, w0 = e.st.worn, mine = seeFp(e);
  m.teamCol = TEAMS[e.team].col;
  stepRun(e, dt);
  if (w0 && T >= w0.u) {
    if (e.local && !w0.done) coolMask(e, w0.b);
    if (w0.b === 'chameleon') delete e.st.edge;
    delete e.st.worn;
    delete e.st.hidden;
  }
  // the chameleon fades again once it has kept still for a while
  if (isForm(e, 'chameleon') && !masqOn(e) && !has(e, 'hidden') && !e.st.worn.done && T - (e.lastCast || 0) > 2.6 && T - (e.hurtT || -9) > 2.6) fadeOut(e);
  const form = formOf(e), was = m.formNow || '';
  if (form !== was) {
    m.formNow = form;
    m.formT = T;
    if (!form || was === 'totem') { const p = midUp(e, was === 'totem' ? 2 : 1.3); chips(p, was === 'totem' ? 60 : 30, { spd: [2, 9] }); sfx('woodcrack', p, 1.1); if (PAINT[was]) paintDust(p, 12, was); if (e === me) CAM.jump = 1; }
    if (form === 'totem' && e === me) CAM.jump = 1;
  }
  if (form) growForm(m, form);
  for (const b in m.forms) m.forms[b].root.visible = b === form && !mine;
  m.root.children[0].visible = !form;
  if (e === me && FPV.m) { fpForm(FPV.m, form); fpBand(FPV.m, form, dt); }
  if (!form) return;
  const w = m.forms[form], v = e.vel, c = Math.cos(e.yaw), s = Math.sin(e.yaw), flat = Math.hypot(v.x, v.z), lx = v.x * c - v.z * s, lz = v.x * s + v.z * c, k = T - m.formT, U = woodOf(m).U, hid = has(e, 'hidden');
  U.uHit.value = A.hit * A.hit * 1.1;
  U.uTA.value = damp(U.uTA.value, hid ? .8 : has(e, 'freeze') ? .6 : has(e, 'slow') ? .28 : 0, 8, dt);
  U.uTint.value.set(hid ? '#3f8a6a' : '#9fdcff');
  const pop = masqOn(e) ? 1 : k < .3 ? lerp(.45, 1.14, easeOut(k / .3)) : lerp(1.14, 1, clamp((k - .3) * 5, 0, 1));
  A.climb = damp(A.climb || 0, T - (e.clingT || -9) < .15 ? 1 : 0, 12, dt);
  w.root.scale.setScalar(form === 'totem' ? Math.max(.7, TOTEM_SIZE * totemBy(e)) : pop);
  w.step(has(e, 'freeze') || stopped(e) ? 0 : dt, A, form === 'totem' ? flat / 1.6 : flat, clamp(lz / 9, -1, 1), clamp(lx / 9, -1, 1), e.pitch || 0, e.g || (e.dash && form !== 'monkey'));
  if (masqOn(e) && Math.random() < dt * 40) { const a = rnd(6.283), b = pick(BEAST_KEYS), q = colLin(PAINT[b][4]); P(e.pos.x + Math.cos(a) * 1.1, e.pos.y + rnd(.1, 2), e.pos.z + Math.sin(a) * 1.1, -Math.sin(a) * 2, rnd(.4, 1.4), Math.cos(a) * 2, .7, .09, .02, 14, q, 1, { hdr: 2.6 }); }
  if (!w0 || w0.done || masqOn(e) || !maskFull(e) || hid || Math.random() > dt * 16) return;   // a charged mask gives off sparks of its own colour
  { const a = rnd(6.283); P(e.pos.x + Math.cos(a) * .8, e.pos.y + rnd(.2, 1.7), e.pos.z + Math.sin(a) * .8, 0, rnd(.8, 2), 0, .6, .09, .02, 14, colLin(PAINT[form][4]), 1, { hdr: 2.8 }); }
}
// a spider walks straight up anything it pushes against. dx, dz: how far the wall has just pushed it back
function cling(e, dx, dz, mx, mz) {
  const L = Math.hypot(dx, dz);
  if (L < 1e-4 || !isForm(e, 'spider') || e.dash || carrying(e)) return;
  const into = -(mx * dx + mz * dz) / L;
  if (into < .25 || e.pos.y - groundAt(e.pos.x + dx / L, e.pos.z + dz / L, e.pos.y + .5) > 13) return;
  e.vel.y = Math.max(e.vel.y, 6.2);
  e.jumps = 0;
  e.clingT = T;
}
// the sleeves my own arms wear while a mask is on, in first person
function fpForm(m, b) {
  if (b === 'totem') b = '';
  if ((m.wearing || '') === b) return;
  m.wearing = b;
  m.sleeves = m.sleeves || {};
  if (b && !m.sleeves[b]) m.sleeves[b] = m.arms.flatMap(a => ['A', 'E', 'H'].map(n => { const o = new THREE.Mesh(sleeveGeo(b, n), looseWood(m.kit.staff)); o.frustumCulled = false; o.userData.sleeve = b; a[n].add(o); return o; }));
  for (const a of m.arms) for (const n of ['A', 'E', 'H']) for (const o of a[n].children) if (o.isMesh) o.visible = o.userData.sleeve ? o.userData.sleeve === b : !b;
}

// ============================================================ THE BAND: his spare masks, tiny, turning slowly round his left wrist
// The mask he is wearing leaves a gap, and goes back to its place when it comes off. A beast wears the band on its own left arm.
// During the Masquerade they leave the wrist, grow, and circle all of him
const BAND_TURN = .55;                                                                         // radians a second
const BAND_SIZE = { bull: .86, monkey: 1.06, turtle: 1.14, spider: 1.04, chameleon: 1.18, cobra: .93 };   // beside the band's own radius, so that wide masks do not touch
// how thick a sleeve is at the wrist, so the band clears every outfit
function wristRadius(E, y) {
  let r = .06;
  for (const o of E.children) {
    if (!o.isMesh) continue;
    const p = o.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) + o.position.y - y) < .05) r = Math.max(r, Math.hypot(p.getX(i) + o.position.x, p.getZ(i) + o.position.z));
  }
  return clamp(r + .012, .1, .25);
}
function makeBand(m) {
  const g = new THREE.Group(), at = joint(m.arms[1].E, 0, -.27, 0);
  at.userData.r = wristRadius(m.arms[1].E, -.27);
  // a leather strap with a gold cord along each edge
  const cord = new THREE.Mesh(lkGeo('mkCord', () => mergeGeometries([cut(new THREE.CylinderGeometry(1, 1, .42, 28, 1, true), '#4a2816'), cut(new THREE.CylinderGeometry(.97, .97, .42, 28, 1, true), '#2a160c'), ...[-1, 1].map(q => cut(new THREE.TorusGeometry(1, .05, 5, 28).rotateX(Math.PI / 2).translate(0, q * .21, 0), '#f0a92c'))])), looseWood());
  const L = BEAST_KEYS.map(b => { const o = maskMesh(b, looseWood(m.kit.staff)); g.add(o); return o; });
  g.add(cord);
  at.add(g);
  return { g, L, cord, at, on: L.map(() => 1), turn: 0, big: 0 };
}
// form: the beast he is now. spot: the joint the band sits on. party: circling all of him
function stepBand(B, dt, form, spot, party, root) {
  const home = party ? root : spot, r0 = party ? 1.6 : spot.userData.r;
  if (B.g.parent !== home) home.add(B.g);
  B.big = damp(B.big, party ? 1 : 0, 7, dt);
  B.r = party ? damp(B.r || .3, r0, 7, dt) : r0;
  B.turn = (B.turn + dt * (party ? 2.4 : BAND_TURN)) % 6.2832;
  B.g.position.y = party ? 1.3 : 0;
  B.cord.visible = !party;
  B.cord.scale.set(B.r * .93, B.r * .93, B.r * .93);
  B.L.forEach((o, i) => {
    const b = BEAST_KEYS[i], gone = b === form && !party, a = B.turn + i * 1.0472;
    B.on[i] = damp(B.on[i], gone ? 0 : 1, gone ? 22 : 7, dt);
    const k = B.on[i], pop = k * (1 + Math.sin(k * Math.PI) * 1.1);   // comes back large and settles down
    o.visible = k > .02;
    o.position.set(Math.sin(a) * B.r, party ? Math.sin(T * 1.8 + i * 1.9) * .08 : 0, Math.cos(a) * B.r);
    o.rotation.set(0, a, 0);
    const z = (party ? 1.1 : BAND_SIZE[b] * B.r) * pop + .0001;
    o.scale.set(z, z, party ? z : z * .7);   // flatter on the wrist, so it hugs the arm
  });
}
HELD.carver = m => {
  noStaff(m);
  const B = m.band = makeBand(m), wrist = B.at, step = m.update.bind(m), gone = m.dispose.bind(m);
  m.update = (dt, v, yaw, pitch, g, st) => {
    step(dt, v, yaw, pitch, g, st);
    const form = m.formNow || '', w = form && m.forms && m.forms[form];
    stepBand(B, dt, form, w && w.wrist ? w.wrist : wrist, !!m.party && !m.ghosted, m.root);
    B.g.visible = form !== 'totem' && !(CUT.on && m === PV.m);   // in his own scene they hang on the wall
  };
  m.dispose = () => { takeAway(B.g); for (const b in m.forms) m.forms[b].drop(); if (m.wood) m.wood.wood.dispose(); gone(); };
};
// the same band on the arm in front of the camera. There it is turned round, so that the faces are the right way up to me
const FP_WRIST = { bull: .165, monkey: .125, turtle: .16, spider: .085, chameleon: .1, cobra: .13 };
function fpBand(m, form, dt) {
  const B = m.band;
  if (!B) return;
  if (!B.bare) B.bare = B.at.userData.r;
  B.at.userData.r = FP_WRIST[form] || B.bare;
  B.at.rotation.x = Math.PI;
  B.at.position.y = form ? -.335 : -.3;   // a little nearer the hand, where I can see it
  stepBand(B, dt, masqOn(me) ? '' : form, B.at, false, m.root);
  for (const o of B.g.children) o.traverse(q => { q.frustumCulled = false; q.castShadow = false; });
}
EACH_FRAME.push(() => { for (const e of ents.values()) if (e.school === 'carver' && e.model) e.model.party = masqOn(e); });

// ============================================================ LOOKING OUT THROUGH A MASK
// One picture of the inside of a mask does two jobs: my own mask swinging onto my face, and the Cursed Mask that somebody else put there
const OVER = { el: null, t: -9, col: '', on: false };
function overEl() {
  if (OVER.el) return OVER.el;
  const d = document.createElement('div');
  d.id = 'maskOver';
  d.style.cssText = 'position:fixed;inset:0;pointer-events:none;overflow:hidden;display:none';
  const eye = s => `M${800 + s * 60} 470C${800 + s * 100} 300 ${800 + s * 420} 220 ${800 + s * 620} 390C${800 + s * 600} 590 ${800 + s * 220} 670 ${800 + s * 60} 470Z`, grain = [...Array(26)].map((_, i) => `<path d="M${-700 + i * 122} -900C${-640 + i * 122} -200 ${-770 + i * 122} 700 ${-690 + i * 122} 1800" stroke="#000" stroke-opacity="${.18 + (i % 3) * .1}" stroke-width="${5 + (i * 7) % 13}" fill="none"/>`).join('');
  d.innerHTML = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;overflow:visible"><defs><radialGradient id="moG" gradientUnits="userSpaceOnUse" cx="800" cy="450" r="1500"><stop offset="0" stop-color="#5a3318"/><stop offset=".45" stop-color="#2e180b"/><stop offset="1" stop-color="#0c0603"/></radialGradient><clipPath id="moC"><path clip-rule="evenodd" d="M800 -900C1900 -900 2600 -100 2300 900C2000 1700 1300 2000 800 2000C300 2000 -400 1700 -700 900C-1000 -100 -300 -900 800 -900Z${eye(-1)}${eye(1)}"/></clipPath></defs><g clip-path="url(#moC)"><rect x="-1200" y="-1000" width="4000" height="3100" fill="url(#moG)"/>${grain}</g><g fill="none" stroke="#a8673a" stroke-width="16"><path d="${eye(-1)}"/><path d="${eye(1)}"/></g><g fill="none" stroke="#160a04" stroke-width="6"><path d="${eye(-1)}"/><path d="${eye(1)}"/></g></svg>`;
  $('gl').after(d);
  return OVER.el = d;
}
function maskOver() { if (seeFp(me)) OVER.t = T; }
EACH_FRAME.push(() => {
  const live2 = !!me && !me.dead && screenNow === 'play', bad = live2 && cursed(me), k = (T - OVER.t) / .42, own = live2 && k >= 0 && k < 1;
  if (!bad && !own) { if (OVER.on) { OVER.on = false; OVER.el.style.display = 'none'; } return; }
  const d = overEl(), s = bad ? 1.02 : k < .5 ? lerp(.22, 1, easeOut(k * 2)) : lerp(1, 1.9, (k - .5) * 2), x = bad ? Math.sin(T * 2.3) * 2.6 : 0, y = bad ? Math.sin(T * 3.1) * 1.6 : k < .5 ? (1 - k * 2) * 40 : 0;
  if (!OVER.on) { OVER.on = true; d.style.display = 'block'; }
  d.style.opacity = bad ? Math.min(1, (me.st.blind.u - T) * 5) : k < .5 ? Math.min(1, k * 8) : 1 - (k - .5) * 2;
  d.firstChild.style.transform = `translate(${x}%,${y}%) scale(${s})`;
});
// and on the face of whoever is wearing one, for everybody else
EACH_FRAME.push(() => {
  for (const e of ents.values()) {
    if (!cursed(e) || e.curseO && !e.curseO.dead || e.dead) continue;
    const g = new THREE.Group(), o = new THREE.Mesh(blankMask(), looseWood());
    o.scale.setScalar(1.3); g.add(o);
    let L = null;
    L = addLive(g, 9, () => { if (L && (!cursed(e) || e.dead)) { L.dead = true; g.visible = false; if (!e.dead) chips(midUp(e, 1.7), 14); return; } g.visible = e.model.root.visible && !(e === me && FPV.on); g.position.set(e.pos.x + Math.sin(e.yaw) * .1, e.pos.y + (e.sy || 0) + 1.72 - duckBy(e) * .8 + giantBy(e) * 2.4, e.pos.z + Math.cos(e.yaw) * .1); g.rotation.y = e.yaw; });
    e.curseO = L;
  }
});

// ============================================================ COMPUTER WIZARDS, AND THE SOUNDS
const WANTS = { bull: [0, 12], monkey: [0, 15], turtle: [0, 9], spider: [3, 16], chameleon: [5, 26], cobra: [5, 32] }, FINISH_AT = { bull: 11, monkey: 9, turtle: 9, spider: 16, chameleon: 14, cobra: 11 };
// a computer wizard's press of the punch key
function botFinish(e, dist, d, aim) {
  const id = e.school === 'carver' ? formSpell(e, 'punch') : '';
  return !!id && maskFull(e) && !flagLocked(e, SPELLS[id]) && dist < FINISH_AT[SPELLS[id].beast] && tryCast(e, 'punch', d, aim) > 0;
}
Object.assign(BOT_USE, {
  wear(e, t, s, dist) {
    const b = wornBy(e);
    if (masqOn(e) || b === s.beast || totemOn(e)) return false;
    if (b && (Math.random() > .12 || dist >= WANTS[b][0] && dist < WANTS[b][1])) return false;   // changes when the one he has on does not suit the distance
    return dist >= WANTS[s.beast][0] && dist < WANTS[s.beast][1];
  },
  quickchange: (e, t, s, dist) => !carrying(e) && dist > 4 && dist < 14 && BEAST_KEYS.some(b => { const k = maskSlot(e, b); return k && (e.cd[k] || 0) - T > 3; }),
  totemwall: (e, t, s, dist, low) => dist > 6 && (low || Math.random() < .15),
  masquerade: (e, t, s, dist) => dist < 9,
  unfinishedface: (e, t, s, dist) => dist < 14
});
addLayers({
  carver_c: [['n', .06, 'bandpass', 1700, 900, 2.4, .6], ['o', .08, 'triangle', 420, 260, 0, .3]],
  carver_i: [['o', .1, 'triangle', 340, 150, 0, .7], ['n', .05, 'bandpass', 2400, 1200, 1.6, 1], ['n', .12, 'lowpass', 1200, 260, 1.2, .8, .01], ['o', .12, 'sine', 170, 70, 0, .6]],
  knock: [['o', .22, 'triangle', 210, 92, 0, 1], ['o', .12, 'sine', 430, 300, 0, .4], ['n', .06, 'bandpass', 1300, 600, 1.6, 1], ['o', .3, 'sine', 95, 42, 0, 1]],
  maskon: [['n', .16, 'bandpass', 700, 2600, 1.4, .6], ['o', .1, 'triangle', 520, 300, 0, .8, .15], ['n', .05, 'bandpass', 1900, 900, 1.8, 1, .15], ['o', .26, 'sine', 150, 60, 0, .9, .16], ['o', .5, 'triangle', 392, 390, 0, .16, .2], ['o', .5, 'triangle', 587, 584, 0, .1, .24]],
  woodcrack: [['n', .04, 'highpass', 2600, 1500, 1, 1], ...[0, .035, .06, .11, .15].map((a, i) => ['n', .045, 'bandpass', 2200 - i * 260, 700, 1.8, .9 - i * .1, a]), ['o', .16, 'triangle', 260, 90, 0, .7]],
  chatter: [0, .07, .14, .23, .3].flatMap((a, i) => [['o', .06, 'square', 720 + (i % 2) * 260, 540 + (i % 2) * 200, 0, .14, a], ['n', .05, 'bandpass', 1800 + i * 120, 1300, 3, .5, a]]),
  tongue: [['n', .1, 'lowpass', 1500, 300, 2, .9], ['o', .16, 'sine', 260, 820, 0, .5], ['n', .05, 'bandpass', 900, 500, 2, .8, .12]],
  drumroll: [...[0, .16, .32, .42, .52, .6, .68, .75, .82, .88].map((a, i) => ['o', .16, 'sine', 150 - i % 2 * 26, 58, 0, .6 + i * .07, a]), ...[0, .32, .52, .68, .82, .96].map(a => ['n', .06, 'lowpass', 1400, 300, 1.2, .8, a]), ['o', .6, 'sine', 90, 34, 0, 1.4, .96]]
}, { knock: -14, maskon: -14, woodcrack: -15, chatter: -18, tongue: -18, drumroll: -12 });
