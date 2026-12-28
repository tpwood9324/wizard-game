// ============================================================ WHAT THE FOUR NEWER SCHOOLS SHARE
// Marks that build up on somebody: helpings (food), venom, stitches and the Maestro's crescendo.
// The host decides when a mark changes what happens. Every machine counts them, from the same damage messages.
const FULL = 5;          // helpings until somebody rolls
const ROLL_FOR = 2.6;    // seconds spent as a ball
const ROLL_REST = 4;     // seconds after that before they can be fed again
const VENOM_MAX = 8, STITCH_MAX = 4, TEMPO_MAX = 5, TEMPO_FOR = 6;
const NEW_AILS = ['baby', 'puzzled', 'riddle', 'scramble', 'stuffed', 'roll', 'venom', 'stitch', 'dance', 'silence', 'age', 'mark', 'barb'];
const marksOf = (u, n) => has(u, n) ? u.st[n].v : 0;
const helpings = u => marksOf(u, 'stuffed');
const venomOf = u => marksOf(u, 'venom');
const stitchesOf = u => marksOf(u, 'stitch');
const BARBS = 3, barbsOf = u => marksOf(u, 'barb');   // the Angler's hooks: the third one brings the pike
const HIT_SEEN = {};   // what else every machine does when a certain spell lands on somebody
const midOf = u => v3(u.pos.x, u.pos.y + chestY(u), u.pos.z);
const groundY = (x, z, y) => { const g = groundAt(x, z, y + 1.5, .1); return g < -5 ? y : g; };

// ---- counting. Runs on every machine, for every hit that is not a lingering burn
function countMarks(u, by, sp, st, bid) {
  if (!sp) return;
  const si = sp.i;
  if (sp.stuff && body(u) && st !== 'roll' && T >= (u.fullU || 0)) u.st.stuffed = { u: T + 9, v: Math.min(FULL - .1, helpings(u) + sp.stuff), by: bid, si };
  if (sp.rupture) delete u.st.venom;
  if (sp.ven) u.st.venom = { u: T + 6, v: Math.min(VENOM_MAX, venomOf(u) + sp.ven), by: bid, si, tk: has(u, 'venom') ? u.st.venom.tk : T + .5 };
  if (sp.unpick) delete u.st.stitch;
  if (sp.stitch) u.st.stitch = { u: T + 9, v: Math.min(STITCH_MAX, stitchesOf(u) + sp.stitch), by: bid, si };
  if (sp.barb) addBarb(u, by, sp);
  if (sp.lull || sp.dread) lullMark(u, by, sp);
  if (HIT_SEEN[sp.id]) HIT_SEEN[sp.id](u, by, sp);
  if (by && by.local && sp.el === 'music' && sp.cat === 'pri' && !sp.quiet) {
    const was = Math.floor(marksOf(by, 'tempo')), n = Math.min(TEMPO_MAX, was + 1);
    by.st.tempo = { u: T + TEMPO_FOR, v: n };
    if (by === me && n === TEMPO_MAX && was < n) sfx('note', null, 1, 2);
  }
}
// host only: what the marks already on somebody add to this hit
const spentMarks = (u, sp) => (sp.rupture ? venomOf(u) * sp.rupture : 0) + (sp.unpick ? stitchesOf(u) * sp.unpick : 0);
// host only: may this hit do what it is trying to do? Returns the affliction, its length and its strength
function newRules(u, by, sp, st, sd, sv, lingering) {
  if (lingering) return [st, sd, sv];
  if (T < (u.prismU || 0) && by && !REACH.includes(sp.kind) && sp.cat !== 'ult') return [0, 0, 0];   // bent aside by a Glassblade's Refraction
  if (sp.stuff && body(u) && T >= (u.fullU || 0) && helpings(u) + sp.stuff >= FULL) return ['roll', ROLL_FOR, 1];
  if (st === 'silence' && !body(u)) return [0, 0, 0];
  if (st === 'dance') {
    if (!body(u) || has(u, 'dance') || (sp.cat !== 'ult' && T < (u.danceRest || 0))) return [0, 0, 0];
    u.danceRest = T + sd + 2;
  }
  if (st === 'baby' && (!body(u) || tooBig(u) || T < (u.babyRest || 0))) return [0, 0, 0];
  if (PZ_STATES.has(st) && !mayPuzzle(u, st)) return [0, 0, 0];
  if ((st === 'pinned' || st === 'robbed') && !mayPin(u, st)) return [0, 0, 0];
  if (st === 'dream' && !mayDream(u, by)) return [0, 0, 0];
  return [st, sd, sv];
}
// every machine: the moment it takes hold
function struck(u, st, by) {
  const p = midOf(u);
  if (u.dash) u.dash = null;
  if (st === 'roll') {
    delete u.st.stuffed;
    u.fullU = T + ROLL_FOR + ROLL_REST;
    u.rollQ = null;
    fxImpact('food', p, 1.6, true);
    sfx('rollup', p, 1.4);
    haWord(u, 'STUFFED!', '#ffd23c', '#8a2f12');
    if (u.local && by) { const k = away(u, by.pos, 13, 6); u.vel.x += k.x; u.vel.z += k.z; u.vel.y = Math.max(u.vel.y, k.y); u.g = false; }
    return;
  }
  if (st === 'dance') {
    u.vel.set(0, Math.min(0, u.vel.y), 0);
    u.danceT = T;
    u.leap = null;
    sfx('groove', p, 1);
    return;
  }
  if (st === 'baby') { babied(u); return; }
  if (st === 'dream') { delete u.st.dream; dreamTake(u, by); return; }
  if (PZ_STATES.has(st)) { puzzled(u, st, by); return; }
  sfx('hushed', p, .8);
}

// ---- moving while full, rolling or dancing
const fullness = e => 1 - .06 * helpings(e);
const girth = u => has(u, 'roll') ? .4 : has(u, 'greatswarm') ? .5 : .055 * helpings(u);                  // how much easier to hit
const shoveK = u => has(u, 'roll') ? 2.2 : 1 + .14 * helpings(u);             // how much further a knock sends them
const hurry = (e, sp) => has(e, 'quick') && sp.cat === 'pri' ? e.st.quick.v : 1;
const danceStep = e => { const t = (T - (e.danceT || 0)) * 3.2 + e.id * 1.7; return [Math.sin(t), Math.cos(t * .73)]; };
// a ball comes back off a wall. dx, dz: how far the wall pushed it out
function rollBounce(e, dx, dz) {
  const L = Math.hypot(dx, dz);
  if (L < .004) return;
  const nx = dx / L, nz = dz / L, into = e.vel.x * nx + e.vel.z * nz;
  if (into > -1.5) return;
  e.vel.x -= 1.8 * into * nx;
  e.vel.z -= 1.8 * into * nz;
  if (into < -5) { sfx('boing', e.pos, 1); burst(v3(e.pos.x - nx * .7, e.pos.y + .9, e.pos.z - nz * .7), 8, { spd: [1, 4], life: [.3, .6], s0: .12, s1: .03, tile: 9, c: EL.food.l2, hdr: 2 }); }
}

// ---- the Maestro's crescendo: main spells that land build it, the next attack spends it
function crescendo(e, sp) {
  if (sp.swell) return 1 + sp.swell * marksOf(e, 'tempo');
  if (sp.el !== 'music' || (sp.cat !== 'off' && sp.cat !== 'ult') || !sp.dmg) return 1;
  const n = marksOf(e, 'tempo');
  delete e.st.tempo;
  if (n >= 3 && e === me) FX.chroma = Math.max(FX.chroma, .5);
  return 1 + .1 * n;
}

// ---- host only, several times a second: venom at work, balls hitting people, and time catching up
function newTicks() {
  stepThreads();
  for (const u of [...allUnits()]) {
    if (!alive(u)) { u.held = 0; continue; }
    const v = u.st.venom;
    if (v && v.u > T && T > v.tk) {
      v.tk = T + .5;
      EV.hit([v.by, u.id, v.si, v.v * .5, 0, 0, 0, 0, 0, 0, 0, 1]);
      if (!alive(u)) continue;
    }
    if (u.held > 0 && !stopped(u)) {
      const a = Math.min(170, u.held), [bid, si] = u.heldBy;
      u.held = 0;
      bcast('held', [u.id, -1]);
      EV.hit([bid, u.id, si, a, 0, 5, 0, 0, 0, 0, 0, 1]);
      if (!alive(u)) continue;
    }
    if (has(u, 'roll') && Math.hypot(u.vel.x, u.vel.z) > 5) bowl(u);
  }
}
// host only: a Seamstress has to keep an eye on whoever she has stitched. Out of her sight, behind a wall or a shield, or behind her for this long, and the thread snaps
const THREAD_HOLD = 1;     // seconds
const THREAD_VIEW = .55;   // how far from the middle of her view still counts as looking (a cosine, about the edge of the screen)
function holdsThread(o, u) {
  if (!o || !alive(o)) return false;
  const from = eye(o), q = midOf(u), v = q.clone().sub(from);
  if (v.length() > 1.5 && v.normalize().dot(facingOf(o)) < THREAD_VIEW) return false;
  if (u.shield > 0 && u.shieldU > T || has(u, 'encase')) return false;   // a shield cuts it, and so does a block of ice
  if (wardBetween(o.team, from, q)) return false;
  return exposed(from, u, q);   // stone, ice, wood and paper walls are solid, so this sees them too
}
// do the other side's standing curtains or domes come between these two points? Her own side's never do
function wardBetween(team, a, b) {
  for (const K of curtains) {
    if (K.team === team || K.u < T) continue;
    const m = (a.x - K.p.x) * K.f.x + (a.z - K.p.z) * K.f.z, n = (b.x - K.p.x) * K.f.x + (b.z - K.p.z) * K.f.z;
    if (m * n > 0) continue;
    const p = a.clone().lerp(b, m / ((m - n) || 1e-6));
    if (Math.abs((p.x - K.p.x) * K.sx + (p.z - K.p.z) * K.sz) < K.w / 2 && p.y > K.p.y - .5 && p.y < K.p.y + K.h) return true;
  }
  for (const D of domes) {
    if (D.team === team || D.u < T || a.distanceTo(D.p) < D.r) continue;
    const ab = b.clone().sub(a), k = clamp(D.p.clone().sub(a).dot(ab) / (ab.lengthSq() || 1), 0, 1);
    if (a.clone().addScaledVector(ab, k).distanceTo(D.p) < D.r) return true;
  }
  return false;
}
function stepThreads() {
  if (T < (H.threadT || 0) && H.threadT - T < 1) return;
  H.threadT = T + .1;
  for (const u of [...allUnits()]) {
    if (!has(u, 'stitch')) { u.threadSeen = 0; continue; }
    if (!u.threadSeen || holdsThread(unit(u.st.stitch.by), u)) { u.threadSeen = T; continue; }
    if (T - u.threadSeen < THREAD_HOLD) continue;
    u.threadSeen = 0;
    bcast('unthread', [u.id]);
  }
}
// a ball knocks down whoever it runs into, as long as they are on its own side
function bowl(u) {
  const s = u.st.roll;
  u.bowled = u.bowled || new Map();
  for (const w of allUnits()) {
    if (w === u || w.team !== u.team || !alive(w) || w.pos.distanceTo(u.pos) > 1.7 || T < (u.bowled.get(w.id) || 0)) continue;
    u.bowled.set(w.id, T + 1);
    const k = away(w, u.pos, 13, 7);
    EV.hit([s.by, w.id, s.si, 22, r2(k.x), r2(k.y), r2(k.z), 0, 0, 0, 0, 1]);
    sfx('boing', w.pos, 1.2);
  }
}

// ---- messages from the host
SHAPE.held = [0, 1];
SHAPE.sick = [0, 1, 2, 3];
SHAPE.plague = [0];
SHAPE.sewn = [0, 1, 2, 3];
SHAPE.unthread = [0];
FROM_HOST.add('unthread').add('held').add('sick').add('plague').add('sewn');
// damage waiting inside stopped time. -1: time has started again
EV.held = d => {
  const u = unit(d[0]);
  if (!u) return;
  const p = midOf(u);
  if (d[1] >= 0) { ui.num(u, d[1], '#8ff0d8'); u.model.hit(); fxImpact('time', p, .6); return; }
  clockBreak(p, 1.5);
};
EV.sick = d => { const u = unit(d[0]); if (u && alive(u)) u.st.venom = { u: T + 6, v: clamp(Math.max(venomOf(u), d[3]), 0, VENOM_MAX), by: d[1], si: d[2], tk: T + .5 }; };
// a thread has snapped: every stitch on them is gone
EV.unthread = d => {
  const u = unit(d[0]);
  if (!u) return;
  delete u.st.stitch;
  const p = midOf(u);
  burst(p, 12, { spd: [1, 4], life: [.5, 1], s0: .1, s1: .08, tile: 15, c: EL.thread.l, c2: EL.thread.l2, add: .2, hdr: 1.3, grav: 5, spin: 9, drag: 1.5 });
  sfx('snip', p, .6, 1.5);
};
EV.plague = d => {
  const u = ents.get(d[0]);
  if (!u) return;
  const p = v3(u.pos.x, u.pos.y + .8, u.pos.z);
  fxImpact('venom', p, 2.2, true);
  sfx('venom_i', p, 1.5, .7);
  decal(u.pos, 3, 'venom', 10);
  burst(p, 26, { spd: [1, 5], life: [1, 2], s0: .9, s1: 2.6, tile: 2, c: [.3, .42, .02], a: .4, add: .15, drag: 2 });
};
// host only: a poisoned wizard has died. Half of what they carried goes to their friends
function passItOn(u) {
  const n = venomOf(u);
  if (n < 1) return;
  const s = u.st.venom;
  bcast('plague', [u.id]);
  for (const w of allUnits()) if (w !== u && w.team === u.team && alive(w) && w.pos.distanceTo(u.pos) < 5.5) bcast('sick', [w.id, s.by, s.si, Math.max(2, Math.round(n / 2))]);
}
// two enemies sewn to each other. Host only: what one takes, the other feels
EV.sewn = d => {
  const u = unit(d[0]), w = unit(d[1]);
  if (!u || !w) return;
  u.sewn = { id: d[1], u: T + d[2], k: d[3] };
  w.sewn = { id: d[0], u: T + d[2], k: d[3] };
};
function sharePain(u, bid, si, a) {
  if (!u.sewn || u.sewn.u < T || !(a > 1)) return;
  const w = unit(u.sewn.id);
  if (w && alive(w)) EV.hit([bid, w.id, si, a * u.sewn.k, 0, 0, 0, 0, 0, 0, 0, 1]);
}
// a pool or cloud that another spell leaves on the floor
function leaveBehind(c, p) {
  const sp = SPELLS[c.sp.leave || c.sp.pool], g = groundAt(p.x, p.z, p.y + 1, .1);
  if (g < p.y - 3 || g < -5) return;
  KIND.zone(Object.assign({}, c, { sp }), p, v3(0, 0, 1), v3(p.x, g, p.z));
}

// ============================================================ HOW MARKED WIZARDS LOOK
// words that pop out of somebody's head
function haWord(u, text, fill, edge) {
  const m = lkMat('word' + text, () => new THREE.SpriteMaterial({ map: cvTex(256, 64, g => {
    g.clearRect(0, 0, 256, 64);
    g.font = '900 42px Arial Black,Arial,sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 10;
    g.strokeStyle = edge;
    g.strokeText(text, 128, 34, 236);
    g.fillStyle = fill;
    g.fillText(text, 128, 34, 236);
  }), transparent: true, depthWrite: false })), o = new THREE.Sprite(m), x = u.pos.x, y = u.pos.y + 2.3, z = u.pos.z;
  o.renderOrder = 21;
  addLive(o, 1.1, k => { const s = 2.3 * Math.min(1, k * 8) * Math.min(1, (1 - k) * 4) * (1 + .25 * Math.max(0, 1 - k * 6)); o.position.set(x, y + k * .8, z); o.scale.set(Math.max(.001, s), Math.max(.001, s * .25), 1); });
}
// the ball somebody turns into: their own robe, stretched tight, with the hat on top and the boots underneath
function robeBall(u) {
  const r = row(u.minion ? u.by : u.id), k = parseSkin(r ? r[4] : '0'), a = SKIN.c1.c[k.c1], b = SKIN.c2.c[k.c2], met = SKIN.met.c[k.met];
  const mat = lkMat('ball' + a + b + met, () => new THREE.MeshStandardMaterial({ roughness: .75, map: cvTex(512, 256, g => {
    g.fillStyle = a;
    g.fillRect(0, 0, 512, 256);
    g.strokeStyle = 'rgba(0,0,0,.22)';
    g.lineWidth = 3;
    for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.quadraticCurveTo(i * 32 + 14, 128, i * 32, 256); g.stroke(); }
    g.fillStyle = b;
    g.fillRect(0, 118, 512, 26);
    g.fillStyle = met;
    g.fillRect(118, 112, 22, 38);
    for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(129, 40 + i * 22, 6, 0, 7); g.fill(); g.beginPath(); g.arc(129, 164 + i * 20, 6, 0, 7); g.fill(); }
  }) }));
  const o = new THREE.Mesh(G.sph, mat);
  o.position.y = .86;
  o.castShadow = o.receiveShadow = true;
  o.visible = false;
  return o;
}
const _rq = new THREE.Quaternion(), _rx = v3();
// laid over the ordinary walk: fatter with each helping, a ball at the end, and dancing
function markShape(u, dt) {
  const m = u.model, root = m.root, roll = has(u, 'roll'), dance = has(u, 'dance') || u.dancing;
  u.fat = damp(u.fat || 0, roll ? 5 : Math.floor(helpings(u) + .05), 9, dt);
  if (u.fat < .01 && !u.shaped && !dance && !roll) return;
  u.shaped = u.fat >= .01 || roll || dance;
  if (!u.shaped) { if (!u.jigged) root.scale.setScalar(1); root.rotation.x = 0; if (!u.jigged) root.rotation.z = 0; if (m.ball) m.ball.visible = false; return; }
  const w = 1 + .12 * u.fat + .03 * Math.sin(T * 13) * Math.min(1, u.fat) * Math.min(1, Math.hypot(u.vel.x || 0, u.vel.z || 0) / 4);
  if (!u.jigged) root.scale.set(roll ? 1 : w, 1, roll ? 1 : w);
  if (!roll) root.rotation.x = 0;
  if (dance && !roll) {
    const t = (T - (u.danceT || 0)) * 8.4;
    root.position.y += Math.abs(Math.sin(t)) * .22;
    root.rotation.y += Math.sin(t * .5) * 1.1 + Math.floor(t / 12.57 % 2) * (t % 12.57);
    root.rotation.z = Math.sin(t) * .22;
    if (Math.random() < dt * 9) musicBit(v3(u.pos.x + rnd(-.6, .6), u.pos.y + 1.9, u.pos.z + rnd(-.6, .6)));
  }
  if (!roll) { if (m.ball) m.ball.visible = false; if (!dance) { root.rotation.x = 0; if (!u.jigged) root.rotation.z = 0; } return; }
  if (!m.ball) { m.ball = robeBall(u); root.add(m.ball); }
  m.ball.visible = !seeFp(u);
  const age = ROLL_FOR - (u.st.roll.u - T), size = .9 * Math.min(1, .5 + age * 4) * clamp((u.st.roll.u - T) * 5, .5, 1);
  m.ball.scale.set(size * (1 + .05 * Math.sin(T * 17)), size * (1 - .05 * Math.sin(T * 17)), size);
  if (!u.rollQ) u.rollQ = new THREE.Quaternion().setFromAxisAngle(UPV, u.yaw);
  const V = Math.hypot(u.vel.x || 0, u.vel.z || 0);
  if (V > .1) u.rollQ.premultiply(_rq.setFromAxisAngle(_rx.set(u.vel.z / V, 0, -u.vel.x / V), V * dt / .86));
  root.quaternion.copy(u.rollQ);
  _rx.set(0, -.86, 0).applyQuaternion(u.rollQ);
  root.position.x += _rx.x;
  root.position.y += .86 + _rx.y;
  root.position.z += _rx.z;
  if (V > 4 && Math.random() < dt * 22) P(u.pos.x + rnd(-.4, .4), u.pos.y + .1, u.pos.z + rnd(-.4, .4), 0, rnd(.3, 1), 0, .7, .3, .9, 2, [.5, .42, .32], .35, { add: 0 });
}
const NOTE_COLS = [[.2, .9, 1], [1, .45, .9], [1, .85, .3], [.55, 1, .5]];
// one small note floating off
function musicBit(p, v = 1.2) {
  if (DRY.on) return;
  const i = Math.floor(rnd(4)), o = new THREE.Sprite(noteMat(i)), dx = rnd(-.5, .5), s = rnd(.28, .45), x = p.x, y = p.y, z = p.z, t0 = rnd(6);
  o.renderOrder = 20;
  addLive(o, .9, k => { o.position.set(x + dx * k + Math.sin(k * 9 + t0) * .12, y + v * k, z); o.scale.setScalar(Math.max(.001, s * Math.min(1, k * 6) * Math.min(1, (1 - k) * 3))); });
}
const noteMat = i => lkMat('nbit' + i, () => new THREE.SpriteMaterial({ map: cvTex(64, 64, g => {
  g.clearRect(0, 0, 64, 64);
  g.font = '900 52px Georgia,serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#fff';
  g.fillText(['\u266A', '\u266B', '\u2669', '\u266C'][i], 32, 34);
}), color: new THREE.Color(...NOTE_COLS[i]).multiplyScalar(1.7), transparent: true, depthWrite: false }));

// drips, crumbs and threads on whoever carries marks
function statusFx(u, dt) {
  const p = u.pos, v = venomOf(u), n = stitchesOf(u), at = () => [p.x + rnd(-.35, .35), p.y + rnd(.3, 1.7), p.z + rnd(-.35, .35)];
  if (has(u, 'hidden')) return;
  if (v && Math.random() < dt * (5 + v * 5)) {
    P(...at(), 0, -.4, 0, .7, .06 + v * .008, .03, 14, EL.venom.l, .95, { hdr: 1.6, add: .4, grav: 4 });
    if (Math.random() < .4) P(...at(), rnd(-.3, .3), .7, rnd(-.3, .3), .9, .14, .34 + v * .03, 6, Math.random() < .5 ? EL.venom.l : EL.venom.l2, .5, { hdr: 1.3 });
  }
  if (has(u, 'silence') && Math.random() < dt * 12) { const a = rnd(6.28); P(p.x + Math.cos(a) * .5, p.y + 1.9, p.z + Math.sin(a) * .5, 0, -.5, 0, .5, .1, .03, 0, [.5, .5, .75], .8, { hdr: 1 }); }
  if (has(u, 'quick') && Math.random() < dt * 24) P(...at(), 0, .8, 0, .45, .08, .02, 14, EL.time.l2, 1, { hdr: 2.4 });
  if (n >= .9) {
    const o = unit(u.st.stitch.by);
    if (o && alive(o) && o.model && o.pos.distanceTo(p) < 42) {
      // one thread however many stitches: each makes it thicker and brighter. It is faint at rest, fainter still when it has nothing to do with me, and lights up for a moment when a stitch lands
      const k = Math.min(STITCH_MAX, Math.floor(n + .05)), mine = o === me || u === me, fresh = clamp(1 - (9 - (u.st.stitch.u - T)) / .6, 0, 1), rest = mine ? .3 + .13 * k : .12 + .03 * k;
      line3('st' + u.id, o.model.tip(v3()), midOf(u), { sag: .6, w: .012 + .011 * k, c: EL.thread.c, wob: .015 + .07 * fresh, g: .12 * (k - 1) + 1.2 * fresh, f: lerp(rest, mine ? 1 : .5, fresh) });
    }
  }
  if (u.sewn && u.sewn.u > T && u.id < u.sewn.id) {
    const w = unit(u.sewn.id);
    if (w && alive(w)) line3((u.sewn.col ? 'st' : 'sw') + u.id, midOf(u), midOf(w), { sag: .12, w: .07, c: u.sewn.col || EL.thread.c, wob: .05, g: .4 });
  }
}
// what the player sees next to a name, and above their own health bar. Anything that builds up has a meter instead: see 90_zmeters.js
function markText(u) {
  if (!me) return '';
  return (has(u, 'silence') ? ' (silenced)' : '') + (has(u, 'shushed') ? ' (shushed)' : '');
}
const newLabels = u => ({
  roll: ['Rolling', '#ffd06a'], baby: ['Baby: you can only roll', '#8ff0d8'], puzzled: ['Slide into your missing pieces', '#ffd84a'], riddle: [riddleSays(u), '#ffd84a'], scramble: ['Scrambled', '#b9a4ff'],
  dance: ['Dancing', '#8ff0ff'], silence: ['Silenced', '#b9b9e6'], shushed: ['Shushed: no abilities', '#8fc2ff'], bird: [(u.school === 'swarm' ? 'Crows ' : u.school === 'umbra' ? 'Shadow bird ' : 'Hawk ') + (has(u, 'bird') ? Math.max(1, Math.ceil(u.st.bird.u - T)) : ''), '#cdd8ff'], flat: ['Flat', '#ffe6bd'], glide: ['Gliding ' + (has(u, 'glide') ? Math.max(1, Math.ceil(u.st.glide.u - T)) : ''), '#ffe6bd'], quick: ['Fast hands', '#8ff0d8'], ...fighterLabels(u), ...supportLabels
});

// ============================================================ THREADS: solid, lit cord between two points. Asked for every frame, gone the frame nobody asks
const LINES = new Map();
const LINE_THIN = .0011;   // fishing line: half its thickness for each metre away, so it is always about as thin as a hair on the screen
function threadMat(col) {
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, uniforms: { c: { value: new THREE.Color(col) }, L: { value: 1 }, g: { value: 0 }, f: { value: 1 } },
    vertexShader: 'attribute float al,sd;varying float A,S;void main(){A=al;S=sd;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float A,S;uniform vec3 c;uniform float L,g,f;void main(){float r=sqrt(max(0.,1.-S*S));float tw=.72+.28*sin((A*L*26.+S*1.6)*3.14159);gl_FragColor=vec4(c*(.35+.95*r)*tw*(1.+g),f);}' });
  m.own = true;
  return m;
}
// sag: how far it hangs, w: half its thickness, wob: how much it trembles, g: extra glow, f: how solid it looks, 0 to 1
function line3(key, a, b, o = {}) {
  if (DRY.on) return;
  const n = o.n || 14;
  let q = LINES.get(key);
  if (!q) {
    const g = ribbonGeo(n), m = threadMat(o.c || EL.thread.c), al = g.attributes.al;
    for (let i = 0; i < n; i++) al.array[i * 2] = al.array[i * 2 + 1] = i / (n - 1);
    q = { g, m, n, o: new THREE.Mesh(g, m), pts: Array.from({ length: n }, () => v3()) };
    q.o.frustumCulled = false;
    scene.add(q.o);
    LINES.set(key, q);
  }
  const L = a.distanceTo(b), sag = Math.min(o.sag || 0, L * .2), far = Math.max(1, camera.position.distanceTo(b) / 14);
  for (let i = 0; i < q.n; i++) {
    const t = i / (q.n - 1), k = Math.sin(t * Math.PI);
    q.pts[i].lerpVectors(a, b, t);
    q.pts[i].y -= k * sag;
    if (o.wob) { q.pts[i].x += Math.sin(T * 19 + t * 14) * k * o.wob; q.pts[i].y += Math.sin(T * 23 + t * 11) * k * o.wob; }
    if (o.curl) { q.pts[i].x += Math.sin(t * 26 + T * 5) * k * o.curl; q.pts[i].y += Math.cos(t * 26 + T * 5) * k * o.curl; }
  }
  layRibbon(q.g, q.pts, q.n, (o.c || '') === LINEC ? t => clamp(camera.position.distanceTo(q.pts[Math.round(t * (q.n - 1))]) * LINE_THIN, .0016, .03) : (o.w || .02) * far);
  q.m.uniforms.L.value = L;
  q.m.uniforms.g.value = o.g || 0;
  q.m.uniforms.f.value = o.f ?? 1;
  q.o.visible = true;
  q.at = T;
}
function stepLines() {
  for (const [k, q] of LINES) if (T - q.at > .06) { scene.remove(q.o); q.g.dispose(); q.m.dispose(); LINES.delete(k); }
}
// keeps a thread up for a while on its own
function holdLine(key, sec, ends, o) { zones.push({ custom: true, u: T + sec, step() { const e = ends(this.u - T); if (!e || T > this.u) return false; line3(key, e[0], e[1], o); return true; } }); }

// ============================================================ SPELL SHAPES MORE THAN ONE OF THEM USES
// a blast straight ahead. turn: it also sends enemy projectiles back
KIND.gust = (c, o, dir) => {
  const { sp, e } = c, el = EL[sp.el], mid = o.clone().addScaledVector(dir, 2.5);
  sfx(sp.el + '_i', o, 1.3);
  sfx('boom', o, .55, 1.5);
  flash(mid, el.c, 90, .5, 18);
  wave(mid, 1.1, .45);
  shakeAt(o, .55);
  if (GUST_FX[sp.id]) GUST_FX[sp.id](c, o, dir);
  if (c.own && e.g === false) e.vel.addScaledVector(dir, -5);   // fired in the air, it kicks you back
  if (sp.turn) for (const s of shots) {
    const v = _a.subVectors(s.p, o), L = v.length();
    if (s.team === e.team || L > sp.range || v.normalize().dot(dir) < Math.cos(sp.ang)) continue;
    s.v.copy(dir).multiplyScalar(s.sp.speed * 1.1);
    Object.assign(s, { team: e.team, home: 0, prey: null, life: 2, own: c.own, c: Object.assign({}, s.c, { e, own: c.own }) });
    s.hit.clear();
  }
  if (!c.own) return;
  for (const u of foes(e.team)) {
    const q = midOf(u), v = q.clone().sub(o), L = v.length();
    if (L < sp.range + .5 && (L < 1.6 || v.normalize().dot(dir) > Math.cos(sp.ang)) && exposed(o, u, q)) ctxHurt(c, u, sp.dmg, { kb: flatDir(dir).multiplyScalar(sp.kb).setY(5.5), st: sp.st });
  }
};
const GUST_FX = {};
const GROUNDED = new Set(['pot', 'hydra', 'grand', 'puppets', 'shush']);   // cast on the floor where you point
// the enemy closest to where somebody is aiming, within range and in sight
function aimedAt(e, o, dir, range, wide = .9, thru = true) {
  let b = null, bs = wide;
  for (const u of foes(e.team)) {
    if (has(u, 'hidden')) continue;
    const q = midOf(u), v = q.clone().sub(o), L = v.length();
    if (L > range) continue;
    const s = v.normalize().dot(dir) - L * .001 + (L < 4 ? .04 : 0);
    if (s > bs && exposed(o, u, q)) { bs = s; b = u; }
  }
  // nobody on this side: look through a door
  if (!b && thru && DOORS.length && !e.minion) { const G = doorOnWay(o, dir, range); if (G) return aimedAt(e, G.o, G.dir, range - G.L, wide, false); }
  return b;
}
// solid pieces that several spells put on the floor: rises, stands, sinks. Returns the live effect
function standing(o, p, dur, rise = .3, sink = .4, depth = 3) {
  o.position.copy(p);
  o.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; });
  return addLive(o, dur, k => {
    const s = k * dur, up = 1 - Math.pow(1 - clamp(s / rise, 0, 1), 3), out = clamp((s - dur + sink) / sink, 0, 1);
    o.position.y = p.y - depth * (1 - up) - depth * out * out;
  });
}
// drops something heavy out of the sky so that it lands at sec, then keeps it there a moment. land runs when it hits
function dropFrom(o, p, sec, stay, h, land) {
  o.position.set(p.x, p.y + h, p.z);
  o.traverse(q => { if (q.isMesh) q.castShadow = true; });
  let down = false;
  return addLive(o, sec + stay, (k, dt) => {
    const s = k * (sec + stay), f = clamp(s / sec, 0, 1), out = clamp((s - sec - stay + .35) / .35, 0, 1);
    o.position.y = p.y + (1 - f * f) * h - out * out * 3;
    if (f >= 1 && !down) { down = true; land && land(); }
    if (f >= 1) { const q = Math.max(0, 1 - (s - sec) * 5) * Math.sin((s - sec) * 40) * .12; o.scale.y = o.userData.sy * (1 - q); }
    else o.userData.sy = o.scale.y;
  });
}

// ---- which of the new spells a computer wizard reaches for, and when
const BOT_USE = {
  toll: (e, t, s, dist) => dist < s.r * .8,
  gust: (e, t, s, dist) => dist < s.range * .8,
  waffle: (e, t, s, dist, low) => low && dist > 7,
  quilt: (e, t, s, dist, low) => dist > 5 && (low || (e.lastHit && T - e.lastHit.t < .6)),
  bassline: (e, t, s, dist) => dist < 14 && Math.abs(t.pos.y - e.pos.y) < 2,
  amps: (e, t, s, dist, low) => dist > 5 && (low || (e.lastHit && T - e.lastHit.t < .6)),
  pot: (e, t, s, dist) => dist < 26,
  hush: (e, t, s, dist, low) => dist < s.r || (low && shots.some(q => q.team !== e.team && q.p.distanceTo(e.pos) < 9)),
  shush: (e, t, s, dist, low) => dist > s.r + 1.5 && dist < s.reach && (low || [...foes(e.team)].filter(u => body(u) && u.pos.distanceTo(t.pos) < s.r).length > 1 || (e.lastHit && T - e.lastHit.t < .6 && Math.random() < .3)),
  overdue: (e, t, s, dist) => dist < s.range,
  bookcase: (e, t, s, dist, low) => low && dist > 7,
  everyword: (e, t, s, dist) => dist < 26,
  hymn: e => [...ents.values()].some(u => u.team === e.team && !u.dead && u.hp < u.maxHp * .65 && u.pos.distanceTo(e.pos) < 10),
  seams: e => [...ents.values()].some(u => u.team === e.team && !u.dead && u.hp < u.maxHp * .65 && u.pos.distanceTo(e.pos) < 11),
  orchestra: (e, t, s, dist) => dist < s.r * .75,
  rupture: e => [...foes(e.team)].reduce((n, u) => n + venomOf(u), 0) >= 4,
  shed: (e, t, s, dist, low) => low,
  hydra: (e, t, s, dist) => dist < 26,
  yank: e => [...foes(e.team)].some(u => stitchesOf(u) >= 2 && u.st.stitch.by === e.id),
  sew: (e, t, s, dist) => dist < s.range,
  snip: (e, t, s, dist) => dist < s.range * .85,
  voodoo: (e, t, s, dist) => dist < s.range,
  puppets: (e, t, s, dist) => dist < 26,
  grand: (e, t, s, dist) => dist < 26,
  swingline: (e, t, s, dist, low) => dist > 15 && !low
};

// ============================================================ SCHOOLS WITH EMPTY HANDS
const HELD = { tickle: m => noStaff(m) };

// ---- sounds, as layers: ['n', seconds, filter, from Hz, to Hz, sharpness, loudness, delay] is noise, ['o', seconds, wave, from Hz, to Hz, 0, loudness, delay] is a note
const LAYERS = {
  food_c: [['n', .12, 'lowpass', 900, 300, 1, .6], ['o', .16, 'sine', 300, 520, 0, .3]],
  food_i: [['n', .22, 'lowpass', 1400, 180, 1.4, 1], ['n', .1, 'bandpass', 600, 240, 4, .7, .03], ['o', .2, 'sine', 190, 60, 0, .7]],
  rollup: [['o', .5, 'triangle', 180, 620, 0, .4], ['n', .3, 'lowpass', 700, 160, 1.4, .8], ['o', .3, 'sine', 90, 50, 0, .9, .1]],
  boing: [['o', .34, 'triangle', 170, 420, 0, .4], ['o', .3, 'sine', 420, 180, 0, .3, .06], ['n', .08, 'lowpass', 900, 200, .7, .7]],
  music_c: [['o', .07, 'triangle', 1300, 1200, 0, .06]],
  music_i: [['o', .4, 'triangle', 659, 655, 0, .2], ['o', .4, 'sine', 988, 984, 0, .16], ['n', .12, 'lowpass', 1800, 260, .8, .6], ['o', .18, 'sine', 140, 52, 0, .7]],
  note: [['o', .42, 'triangle', 440, 440, 0, .34], ['o', .3, 'sine', 880, 880, 0, .16], ['o', .16, 'square', 1320, 1320, 0, .03]],
  bass: [['o', .9, 'sine', 120, 28, 0, 1.6], ['o', .5, 'sawtooth', 58, 34, 0, .4], ['n', .09, 'lowpass', 2600, 300, .7, .8]],
  chord: [['o', 1.1, 'sawtooth', 110, 109, 0, .2], ['o', 1.1, 'sawtooth', 165, 164, 0, .18], ['o', 1.1, 'sawtooth', 220, 218, 0, .15], ['o', .9, 'square', 330, 329, 0, .05], ['n', .12, 'bandpass', 2200, 900, 1.2, .5]],
  organ: [['o', 1.8, 'square', 65, 65, 0, .22], ['o', 1.8, 'square', 98, 98, 0, .17], ['o', 1.8, 'square', 131, 131, 0, .15], ['o', 1.8, 'square', 156, 156, 0, .13], ['o', 1.6, 'triangle', 262, 262, 0, .22]],
  pianofall: [['o', 1, 'triangle', 92, 90, 0, .4], ['o', 1, 'triangle', 117, 115, 0, .34], ['o', 1, 'triangle', 139, 136, 0, .3], ['o', .9, 'triangle', 311, 300, 0, .2], ['o', .8, 'triangle', 466, 450, 0, .16], ['n', .5, 'lowpass', 2200, 90, .7, 1.4]],
  groove: [['o', .1, 'square', 262, 262, 0, .1], ['o', .1, 'square', 330, 330, 0, .1, .1], ['o', .14, 'square', 392, 392, 0, .1, .2]],
  hushed: [['n', .3, 'lowpass', 1200, 120, 1, .4], ['o', .3, 'sine', 500, 120, 0, .25]],
  lore_c: [['n', .1, 'bandpass', 3200, 5600, 1.6, .3], ['o', .26, 'sine', 740, 1110, 0, .2], ['o', .3, 'triangle', 1480, 1470, 0, .07, .03]],
  lore_i: [['o', .4, 'sine', 988, 980, 0, .24], ['o', .5, 'sine', 1480, 1470, 0, .12, .02], ['n', .09, 'highpass', 2600, 4200, .9, .5], ['o', .18, 'sine', 170, 60, 0, .6]],
  pageflip: [['n', .2, 'bandpass', 1400, 4200, 1.1, .8], ['n', .12, 'highpass', 3000, 5200, .8, .5, .1], ['n', .08, 'bandpass', 2200, 1200, 1.4, .5, .2]],
  bookslam: [['n', .16, 'lowpass', 1500, 140, .9, 1.6], ['o', .34, 'sine', 130, 38, 0, 1.4], ['n', .05, 'highpass', 2400, 1800, .8, .7], ['n', .5, 'bandpass', 900, 400, .8, .25, .08]],
  stamp: [['n', .05, 'lowpass', 2400, 500, 1, 1.1], ['o', .14, 'sine', 210, 70, 0, 1], ['n', .06, 'bandpass', 1600, 1200, 2, .5, .09]],
  shush: [['n', .12, 'bandpass', 2300, 3600, 1.4, .7], ['n', 1.15, 'highpass', 3000, 3900, 1.1, 1, .08], ['n', 1.1, 'bandpass', 4600, 5400, 1.2, .9, .08]],
  venom_c: [['n', .16, 'bandpass', 1500, 500, 3, .5], ['o', .14, 'sine', 420, 200, 0, .25]],
  venom_i: [['n', .5, 'highpass', 3600, 1800, 1.2, .35], ['n', .2, 'lowpass', 1100, 200, 1.6, .8], ['o', .2, 'sine', 260, 70, 0, .5]],
  hiss: [['n', .7, 'highpass', 5200, 3400, 1.6, .5]],
  thread_c: [['n', .12, 'bandpass', 2600, 5200, 2.2, .4], ['o', .16, 'sine', 1500, 2300, 0, .12]],
  thread_i: [['n', .07, 'highpass', 3400, 2000, 1, .6], ['o', .16, 'triangle', 980, 640, 0, .22], ['o', .12, 'sine', 180, 70, 0, .5]],
  snip: [['n', .06, 'highpass', 4200, 6200, 1.2, .9], ['o', .3, 'triangle', 2100, 2060, 0, .3], ['o', .3, 'triangle', 2960, 2900, 0, .16], ['n', .05, 'highpass', 3000, 3000, 1, .8, .05], ['o', .15, 'sine', 160, 60, 0, .7, .03]],
  zip: [['n', .3, 'bandpass', 900, 5200, 3, .8], ['o', .26, 'sawtooth', 200, 900, 0, .09]],
  tock: [['o', .06, 'square', 1700, 1400, 0, .2], ['o', .16, 'sine', 150, 60, 0, .9], ['n', .05, 'highpass', 4000, 3000, .8, .5]],
  toll: [['o', 1.5, 'sine', 196, 195, 0, .6], ['o', 1.3, 'sine', 392, 390, 0, .3], ['o', 1, 'triangle', 588, 584, 0, .16], ['o', .7, 'triangle', 1050, 1040, 0, .1], ['n', .08, 'lowpass', 2500, 400, .8, .8]],
  shatter: [['n', .5, 'highpass', 3000, 5600, .9, .8], ['o', .5, 'sine', 2300, 1500, 0, .16], ['o', .4, 'sine', 3300, 2700, 0, .12, .03], ['o', .4, 'sine', 130, 34, 0, 1.1]]
};
const NOISE_OF = { lowpass: 'lp', bandpass: 'bp', highpass: 'hp' }, WAVE_OF = { sine: 'sin', triangle: 'tri', square: 'sqr', sawtooth: 'saw' };
function playLayers(S, list) {
  for (const [kind, d, type, f0, f1, q, v, at = 0] of list) {
    if (kind === 'n') air(S, { at, type: NOISE_OF[type], f: [f0, f1], d, q, v });
    else tone(S, { at, wave: WAVE_OF[type], f: [f0, f1], d, v, a: .006 });
  }
}
const LOUD = { bass: -11, organ: -10, pianofall: -9.5, chord: -12, toll: -11.5, shatter: -12, snip: -12.5, note: -19, tock: -17, groove: -21, hiss: -19, hushed: -17, pageflip: -17, bookslam: -11.5, stamp: -13, shush: -11 };
function addLayers(all, loud = LOUD) {
  let whose = '';
  for (const [name, list] of Object.entries(all)) {
    if (name.endsWith('_c')) whose = name.slice(0, -2);   // everything after a class's own cast sound is that class's, up to the next one
    SOUND_OF[name] = whose;
    if (/_[ci]$/.test(name)) SOUND_OF[name.slice(0, -1) + name.slice(-1).toUpperCase()] = whose;
    const long = Math.max(...list.map(q => q[1] + (q[7] || 0))) + .2;
    const cast = name.endsWith('_c'), hit = name.endsWith('_i');
    recipe(name, cast ? LIGHT_C : hit ? LIGHT_I : { d: long, lv: loud[name] || -15.5, n: name === 'note' ? 1 : 2, st: 1 }, S => { if (hit) blow(S, .7, false); playLayers(S, list); });
    if (cast) recipe(name.replace('_c', '_C'), HEAVY_C, S => { surge(S, .7); playLayers(S, list); });
    if (hit) recipe(name.replace('_i', '_I'), HEAVY_I, S => { blow(S, .95, true); playLayers(S, list); });
  }
  for (const k in SFX) SFX[k].weight = Math.pow(10, SFX[k].lv / 20);
}
addLayers(LAYERS);
