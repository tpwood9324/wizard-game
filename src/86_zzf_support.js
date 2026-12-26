// ============================================================ SUPPORTS: what it means to help somebody
// A helping spell picks one teammate on the caster's machine and tells everybody who it was (the 'aid' message).
// Every machine then runs the same HELP entry for it. What changes damage is decided by the host, further down.
const isHelper = e => !!(SCHOOLS[e.school] || {}).helps;
const lends = e => isHelper(e) || Object.values(e.build.slots).some(id => id && SPELLS[id].kind === 'lend');   // also a class that carries just one helping spell
const HELP = {};                         // spell id -> (c, u): what it does to u. c is the same bundle a spell gets
const AIDED_FOR = 6;                     // seconds in which help still counts towards somebody's kill
const PLATE_CAP = 45, PLATE_DUR = 6;     // the armour that main spells build up, and how long it stays
const LIT_UP = 1.12;                     // how much harder a lit enemy is hit
STATES.add('lit');
NEW_AILS.push('lit');
OWN.add('aid');
SHAPE.aid = span(0, 4);

const matesOf = e => [...ents.values()].filter(u => u.team === e.team && u !== e && alive(u));
const canPull = u => !carrying(u);
// the teammate somebody is looking at. For me it goes by the middle of the screen, for everybody else by where they face
function mateAt(e, o, dir, range, wide = .955, sp = null) {
  const mine = e === me && !REPLAY.on, from = mine ? camera.position : o, d = mine ? camDir() : dir;
  let b = null, bs = wide;
  for (const u of matesOf(e)) {
    if (sp && sp.pull && !canPull(u)) continue;
    const q = midOf(u);
    if (q.distanceTo(o) > range) continue;
    const s = q.clone().sub(from).normalize().dot(d) + (q.distanceTo(o) < 5 ? .03 : 0);
    if (s > bs && exposed(o, u, q)) { bs = s; b = u; }
  }
  return b;
}
const sendHelp = (c, u) => { if (c.own && !DRY.on) bcast('aid', [c.e.id, u.id, c.sp.i, c.rk, c.pw]); };
EV.aid = d => {
  const e = unit(d[0]), u = ents.get(d[1]), sp = SPELLS[SPELL_IDS[d[2]]];
  if (!e || !u || !sp || !HELP[sp.id] || sp.el !== e.school || u.team !== e.team || !alive(u)) return;
  if (sp.pull && u !== e && !canPull(u)) return;
  if (u !== e) aided(u, e.id);
  HELP[sp.id]({ e, sp, rk: clamp(d[3], 1, 3), pw: clamp(d[4], .2, 4), own: e.local }, u);
};
// hands the spell back after a moment, because there was nobody to use it on
function notUsed(c, why) {
  const { e, sp } = c;
  if (e === me) ui.banner('', why, 1.3);
  for (const k of slotsWith(e, sp.id)) { e.cd[k] = T + .6; e.cd[k + 'L'] = .6; }
}
function whoFor(c, o, dir) {
  const { sp, e } = c, u = e.bot ? e.helpU : mateAt(e, o, dir, sp.range, .93, sp);
  e.helpU = null;
  return u && (u === e || alive(u)) ? u : null;
}
// one spell for one teammate. Nobody in view: it is for the caster, unless it makes no sense alone (must)
KIND.lend = (c, o, dir) => {
  const { sp, e } = c;
  if (!c.own) return;
  const u = whoFor(c, o, dir);
  if (!u && sp.must) { notUsed(c, 'Look at a teammate first'); return; }
  sendHelp(c, u || e);
};

// ---- main spells that help whoever they hit on your own side
const wantsIt = (u, sp) => sp.mend ? u.hp < u.maxHp - 2 : sp.plate ? !(u.shieldU > T) || u.shield < PLATE_CAP - 3 : false;
// called every step for shots with mend or plate. The one you aimed at draws it in. Others only stop it if they need it, so a healthy friend never blocks your view of the enemy
function mendShot(s, dt) {
  const { sp, c } = s, e = c.e;
  if (s.mended || s.life <= 0) return;
  if (s.mate === undefined) { s.mate = e.bot ? (T - (e.shootAt || -9) < .15 ? e.shootU : null) : mateAt(e, s.p, s.v.clone().normalize(), 34, .985); if (s.mate) { s.home = 0; s.prey = null; } }
  const m = s.mate && alive(s.mate) ? s.mate : null;
  if (m) {
    const V = s.v.length();
    _a.copy(midOf(m)).sub(s.p).normalize();
    s.v.addScaledVector(_a, V * 9 * dt).setLength(V);
    s.v.y += (sp.g || 0) * dt;
  }
  for (const u of matesOf(e)) {
    if (u !== m && !wantsIt(u, sp)) continue;
    if (segUnit(s.p, _b.copy(s.p).addScaledVector(s.v, dt), u, sp.r + .15) < 0) continue;
    s.mended = s.caught = s.blocked = true;
    s.life = 0;
    if (s.own) { if (sp.mend) giveHeal(e, u, sp.mend * c.pw); else sendHelp(c, u); }
    mendFx(sp, u);
    return;
  }
}
const mendFx = (sp, u) => {
  const p = midOf(u), el = EL[sp.el];
  burst(p, 14, { spd: [.6, 2.6], up: 1.4, life: [.4, .9], s0: .12, s1: .03, tile: 14, c: el.l, c2: el.l2, hdr: 2.2, drag: 2 });
  sfx(sp.el === 'lamp' ? 'kindle' : sp.el === 'marrow' ? 'mendtone' : sp.el === 'tea' ? 'sip' : 'clamp', p, .8, rnd(.95, 1.1));
};

// ---- armour. It adds to whatever somebody is already wearing
function armourUp(c, u, amt, cap, dur) {
  const on = u.shieldU > T && u.shield > 0, was = on ? u.shield : 0;
  if (!on) { u.shieldSp = c.sp; u.shieldCtx = null; u.shieldMax = 0; u.model.shield.material.uniforms.c.value.set(EL[c.sp.el].c); u.shieldBy = c.e.id; }
  if (was >= cap) { u.shieldU = Math.max(u.shieldU, T + dur); return; }
  u.shieldBy = c.e.id;
  u.shield = Math.round(Math.min(cap, was + amt));
  u.shieldMax = Math.max(u.shieldMax || 0, u.shield);
  u.shieldU = Math.max(on ? u.shieldU : 0, T + dur);
}

// ============================================================ CREDIT. Help charges your ultimate, and pays like an assist
// host only: id has just helped u
const aided = (u, id) => { if (u.id !== id && !u.minion) (u.aid || (u.aid = new Map())).set(id, T); };
SHAPE.thanks = [0, 1];
FROM_HOST.add('thanks');
EV.thanks = d => { const e = ents.get(d[0]); if (e && e.local && d[1] > 0) chargeUlt(e, Math.min(400, d[1])); };
// small amounts are saved up, so that a burst of hits is one message and not ten
const OWED = new Map();
const owe = (id, amt) => OWED.set(id, (OWED.get(id) || 0) + amt);
function payThanks() {
  if (!isHost() || T < (payThanks.t || 0)) return;
  payThanks.t = T + .25;
  for (const [id, a] of OWED) if (ents.has(id)) bcast('thanks', [id, +a.toFixed(1)]);
  OWED.clear();
}
// host only: by has just killed u. Whoever was helping by gets an assist too
function thankHelpers(by, u) {
  const k = ents.get(by);
  if (!k || k === u || !k.aid) return;
  for (const [id, t] of k.aid) {
    if (id === by || T - t > AIDED_FOR || (u.assist.has(id) && T - u.assist.get(id) < 9)) continue;
    const r = row(id);
    if (!r || !ents.has(id) || ents.get(id).team === u.team) continue;
    r[8]++;
    bcast('gold', [id, 75, 'assist']);
  }
}
// host only: a shield somebody else gave u has soaked up some damage
function soaked(u, amt) {
  if (!(amt > 0) || !u.shieldBy || u.shieldBy === u.id) return;
  const R = row(u.shieldBy);
  owe(u.shieldBy, amt * .6);
  if (R) { R[14] = (R[14] || 0) + amt; H.stats = 1; }
}

// ============================================================ HOST: what help does to a hit
const boostOf = (e, sp) => {
  if (!sp.dmg || sp.kind === 'lend') return 1;
  let k = 1;
  if (has(e, 'master')) k *= e.st.master.v;
  if (has(e, 'spice')) k *= e.st.spice.v;
  if (has(e, 'temper') && (sp.cat === 'off' || sp.cat === 'ult')) k *= e.st.temper.v;
  return k;
};
// a tempered blow is spent as it is cast, on every machine
{
  const cast = EV.cast;
  EV.cast = d => {
    const e = ents.get(d[0]), sp = SPELLS[SPELL_IDS[d[1]]];
    if (e && sp && has(e, 'temper') && sp.dmg && sp.kind !== 'lend' && (sp.cat === 'off' || sp.cat === 'ult')) {
      const q = e.st.temper;
      e.hot = { u: T + 3, by: q.by };
      if (--q.n <= 0) delete e.st.temper;
      sfx('smith_i', e.pos, 1.1, 1.3);
      burst(e.model.tip(v3()), 26, { spd: [2, 8], life: [.2, .5], s0: .07, s1: .01, tile: 1, c: EL.smith.l2, c2: EL.smith.l, hdr: 4, str: .13, grav: 6 });
    }
    cast(d);
  };
}
// before the shield. Returns what is left of the hit
function eased(u, by, sp, a, lingering) {
  if (by && by.st && has(by, 'wither')) a *= 1 - by.st.wither.v;
  if (has(u, 'lit') && !lingering) a *= LIT_UP;
  if (by && !by.minion && !lingering) {
    const g = has(by, 'master') ? by.st.master.by : by.hot && by.hot.u > T ? by.hot.by : has(by, 'spice') ? by.st.spice.by : 0;
    if (g && g !== by.id) owe(g, a * .22);
  }
  const b = has(u, 'burden') && !lingering ? u.st.burden : null;
  if (!b) return a;
  const h = ents.get(b.by);
  if (h === u) return a * (1 - b.v * .5);
  if (!h || !alive(h) || h.pos.distanceTo(u.pos) > 40) return a;
  const part = Math.min(a * b.v, Math.max(0, h.hp - 1));
  if (part < .5) return a;
  owe(h.id, part * .6);
  setTimeout(() => { if (alive(h) && MS && MS.ph === 'fight') EV.hit([by ? by.id : 0, h.id, sp.i, Math.min(part, Math.max(0, h.hp - 1)), 0, 0, 0, 0, 0, 0, 0, 1]); }, 40);
  return a - part;
}
// after the shield. a: what got through and what it stopped, together
function answered(u, by, sp, a, lingering) {
  if (lingering || !(a > 1) || !body(u)) return;
  if (has(u, 'spikes') && by && alive(by)) {
    const q = u.st.spikes, back = Math.min(SPELLS.spikes.sting, a * SPELLS.spikes.back) * q.v;
    if (q.by !== u.id) owe(q.by, back * .5);
    setTimeout(() => { if (MS && MS.ph === 'fight' && alive(by)) EV.hit([u.id, by.id, SPELLS.spikes.i, back, 0, 0, 0, 0, 0, 0, 0, 1]); }, 50);
    bcast('sting', [u.id, by.id]);
  }
  if (has(u, 'flies') && u.hp > 0 && T > (u.flyT || 0)) {
    const q = u.st.flies;
    u.flyT = T + .35;
    bcast('flypop', [u.id]);
    EV.hl([q.by, u.id, SPELLS.fireflies.heal * q.k]);
  }
}
// host only: this would have killed u. True if something stopped it
function spared(u) {
  if (!body(u) || u.minion) return false;
  if (has(u, 'vigil')) { u.hp = 1; owe(u.st.vigil.by, 6); return true; }
  if (!has(u, 'candle')) return false;
  const q = u.st.candle;
  u.hp = Math.min(u.maxHp, SPELLS.lastcandle.heal * q.v);
  if (q.by !== u.id) owe(q.by, 60);
  bcast('spared', [u.id]);
  return true;
}
SHAPE.sting = [0, 1];
SHAPE.flypop = [0];
SHAPE.spared = [0];
for (const k of ['sting', 'flypop', 'spared']) FROM_HOST.add(k);

// ============================================================ EVERY FRAME
// a ring under the teammate my next helping spell would go to
const AIMED = { o: null, u: null, t: 0 };
function aimRing(dt) {
  const on = me && lends(me) && !me.dead && MS && MS.ph === 'fight' && screenNow === 'play' && !REPLAY.on;
  if (!on) { if (AIMED.o) AIMED.o.visible = false; AIMED.u = null; return; }
  if (T > AIMED.t) { AIMED.t = T + .08; AIMED.u = mateAt(me, eye(me), camDir(), 28, .93); }
  if (!AIMED.o) {
    AIMED.o = new THREE.Mesh(lkGeo('aidR', () => mergeGeometries([new THREE.RingGeometry(.92, 1, 48), ...[0, 1, 2, 3].map(i => new THREE.CircleGeometry(.13, 3).rotateZ(Math.PI).translate(0, 1.2, 0).rotateZ(i * 1.5708))]).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: new THREE.Color(FRIEND).multiplyScalar(1.8), transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    AIMED.o.renderOrder = 11;
    scene.add(AIMED.o);
  }
  const u = AIMED.u && alive(AIMED.u) ? AIMED.u : null, o = AIMED.o;
  o.visible = !!u;
  if (!u) return;
  const p = u.model.root.position;
  o.position.set(p.x, p.y + .09, p.z);
  o.rotation.y = T * .9;
  o.scale.setScalar(.95 + Math.sin(T * 6) * .04);
}
// lit enemies glow through walls for the team that lit them
const LITS = new Map();
function litMarks() {
  for (const u of allUnits()) {
    if (!has(u, 'lit') || !alive(u)) continue;
    if (!u.minion) delete u.st.hidden;
    if (!me || u.team === me.team) { if (Math.random() < .2) P(u.pos.x + rnd(-.4, .4), u.pos.y + rnd(.2, 1.8), u.pos.z + rnd(-.4, .4), 0, .8, 0, .6, .08, .02, 14, EL.lamp.l, 1, { hdr: 2.4 }); continue; }
    let o = LITS.get(u.id);
    if (!o) {
      o = new THREE.Sprite(lkMat('litM', () => new THREE.SpriteMaterial({ map: cvTex(64, 128, g => { g.clearRect(0, 0, 64, 128); g.filter = 'blur(5px)'; g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 26, 12, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 72, 17, 40, 0, 0, 7); g.fill(); }), color: new THREE.Color(EL.lamp.c).multiplyScalar(1.5), transparent: true, opacity: .55, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })));
      o.renderOrder = 19;
      scene.add(o);
      LITS.set(u.id, o);
    }
    const h = u.minion ? u.h : 2.1;
    o.position.set(u.pos.x, u.pos.y + h * .5, u.pos.z);
    o.scale.set(h * .62, h * 1.2, 1);
    o.seen = T;
  }
  for (const [id, o] of LITS) if (o.seen !== T) { scene.remove(o); LITS.delete(id); }
}
EACH_FRAME.push(dt => { aimRing(dt); litMarks(); payThanks(); });
ON_CLEAR.push(() => { OWED.clear(); for (const o of LITS.values()) scene.remove(o); LITS.clear(); for (const e of ents.values()) { e.aid = null; e.hot = null; } });

// ---- things that are worn. make: builds it. place(g, u, s): puts it on u, s seconds after it was thrown. on(): false once it should come off
const FLY = .28;
function fitted(c, u, make, dur, on, place, clank = true) {
  const g = make(), from = c.e === u ? v3(u.pos.x, u.pos.y + 3, u.pos.z) : c.e.model.tip(v3());
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  let shut = false;
  addLive(g, FLY + dur, (k, dt) => {
    const s = k * (FLY + dur);
    if (s < FLY) {
      const q = s / FLY;
      g.position.lerpVectors(from, midOf(u), q);
      g.position.y += Math.sin(q * Math.PI) * 1.1;
      g.rotation.set(q * 9, q * 7, 0);
      g.scale.setScalar(.35 + q * .3);
      if (Math.random() < .8) P(g.position.x, g.position.y, g.position.z, rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), .35, .1, .02, 14, EL[c.sp.el].l2, 1, { hdr: 3 });
      return;
    }
    if (!shut) { shut = true; if (clank) { sfx('clamp', u.pos, 1.2); fxImpact('smith', midOf(u), .7); } }
    g.visible = on() && alive(u) && !seeFp(u) && !has(u, 'hidden') && !has(u, 'bird') && !has(u, 'roll');
    const r = u.model.root.position, pop = 1 + .5 * Math.max(0, 1 - (s - FLY) * 6);
    g.position.copy(r);
    g.rotation.set(0, u.yaw, 0);
    g.scale.setScalar(pop * clamp((FLY + dur - s) * 5, .001, 1));
    place(g, u, s - FLY);
  });
  return g;
}

// ============================================================ COMPUTER SUPPORTS
// whether anybody on the other side can see u right now, looked at a few times a second
const underFire = u => T - (u.hurtT || -9) < 1.6;
const inFightNow = u => T - (u.hurtT || -9) < 3.5 || T - (u.lastCast || -9) < 2;
function needy(e, sp) {
  const L = [...matesOf(e), ...(sp.must ? [] : [e])].filter(u => (u === e || (u.pos.distanceTo(e.pos) < (sp.range || 24) && exposed(eye(e), u, midOf(u)))) && !(sp.pull && !canPull(u)) && !has(u, 'safe'));
  const best = (ok, f) => L.filter(ok).sort((a, b) => f(a) - f(b))[0] || null, frac = u => u.hp / u.maxHp + (u === e ? .15 : 0);
  if (sp.need === 'hurt') return best(u => u.hp < u.maxHp * .72, frac);
  if (sp.need === 'danger') return best(u => u.hp < u.maxHp * .45 && underFire(u) && u.pos.distanceTo(e.pos) > 7, frac);
  if (sp.need === 'front') return best(u => underFire(u) && u.hp < u.maxHp * .9 && !has(u, WORN[sp.id] || 'x'), frac);
  if (sp.need === 'fight') return best(u => inFightNow(u) && !isHelper(u) && !has(u, 'temper'), u => u.pos.distanceTo(e.pos)) || best(u => inFightNow(u) && u === e, () => 0);
  if (sp.need === 'far') return best(u => !inFightNow(u) && Math.hypot(u.vel.x, u.vel.z) > 5 && !has(u, 'boots'), u => u.pos.distanceTo(e.pos));
  return null;
}
const WORN = { sharedburden: 'burden', lastcandle: 'candle', fireflies: 'flies', spikes: 'spikes' };
// when to use a helping spell that is not for one teammate. e: the bot, s: the spell
const BOT_HELP = {
  dimlights: (e, s) => matesOf(e).concat(e).filter(u => u.pos.distanceTo(e.pos) < s.r && u.hp < u.maxHp * .5 && underFire(u)).length > 0,
  vigil: (e, s) => matesOf(e).concat(e).filter(u => u.pos.distanceTo(e.pos) < s.r && u.hp < u.maxHp * .5 && underFire(u)).length > 0,
  relight: (e, s) => [...ents.values()].some(u => u.team === e.team && u.dead) || matesOf(e).concat(e).filter(u => u.hp < u.maxHp * .5).length > 1,
  masterwork: e => matesOf(e).some(inFightNow)
};
function botHelp(e, D) {
  if (!(lends(e) || (SPELLS[e.build.slots.pri] || {}).mend) || e.dead || MS.ph !== 'fight' || T < (e.helpT || 0)) return;
  e.helpT = T + rnd(...D.think);
  const S = e.build.slots, E = eye(e), at = u => midOf(u).sub(E).normalize();
  for (const k of ['r', 'q', 'rmb', 'f', 'e']) {
    const id = S[k], s = id && SPELLS[id];
    if (!s || (e.cd[k] || 0) > T || (s.cat === 'ult' && !ultReady(e, id)) || Math.random() > D.spell) continue;
    if (BOT_HELP[s.kind]) { if (BOT_HELP[s.kind](e, s) && tryCast(e, k, v3(Math.sin(e.yaw), 0, Math.cos(e.yaw)), midOf(e)) > 0) return; continue; }
    if (s.kind !== 'lend' && s.kind !== 'toally') continue;
    const u = needy(e, s);
    if (!u || (s.kind === 'toally' && u.pos.distanceTo(e.pos) < 7)) continue;
    e.helpU = u;
    if (tryCast(e, k, u === e ? v3(Math.sin(e.yaw), 0, Math.cos(e.yaw)) : at(u), midOf(u)) > 0) return;
    e.helpU = null;
  }
  // the main spell, at a friend who needs it more than an enemy does
  const p = SPELLS[S.pri];
  if (!p || (e.cd.pri || 0) > T) return;
  const u = matesOf(e).filter(q => (p.mend ? q.hp < q.maxHp * .8 : inFightNow(q) && wantsIt(q, p)) && q.pos.distanceTo(e.pos) < (p.range || 26) && exposed(E, q, midOf(q))).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
  if (!u || Math.random() > (p.mend ? .75 : .45)) return;
  e.shootU = u;
  e.shootAt = T;
  e.yaw += angDiff(e.yaw, Math.atan2(u.pos.x - e.pos.x, u.pos.z - e.pos.z)) * .8;
  tryCast(e, 'pri', at(u), midOf(u));
}
// a support with nobody in sight goes where its team is
function botFollow(e, A) {
  if (!isHelper(e) || A.fetch || A.push) return;
  const L = matesOf(e).filter(u => !isHelper(u)).sort((a, b) => a.pos.distanceTo(e.pos) - b.pos.distanceTo(e.pos));
  if (L[0] && L[0].pos.distanceTo(e.pos) > 7) A.goal = L[0].pos.clone();
}

// ---- what the player reads
function supportNums(s, p) {
  const n = {};
  if (s.mend) n.mend = String(Math.round(s.mend * p));
  if (s.plate) n.plate = String(Math.round(s.plate * p));
  if (s.sting) n.sting = String(Math.round(s.sting * p));
  if (s.up) n.up = String(Math.round((s.up - 1) * 100));
  return n;
}
const supportLabels = {
  burden: ['Burden shared', '#ffd9a8'], candle: ['Last candle', '#ffe6b8'], flies: ['Fireflies', '#e6ff9a'], vigil: ['In the light', '#fff0c8'], lit: ['Lit up', '#ffc27a'],
  temper: ['Tempered', '#ffb08a'], spikes: ['Spiked', '#ffb08a'], boots: ['Rocket boots', '#ffd97a'], master: ['Masterwork', '#ffd97a']
};
