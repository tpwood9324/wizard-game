// ============================================================ GAME STATE
const BASE_HP = 150, GRAV = 23, SPEED = 7.4, JUMP = 9;
const ents = new Map(), minions = new Map(), shots = [], zones = [], domes = [], guards = [];
let me = null;             // my own wizard entity
let MS = null;             // match record, owned by the host
let phLeft = 0;            // seconds left in this phase
let mySeen = '';           // last phase key handled by the UI
const START_GOLD = 1500;   // what everyone has to spend before round 1, and again after changing class between rounds
const FIRST_SHOP = 90;      // seconds to shop before round 1. Nobody owns a spell yet, so it takes longer than between rounds
const ROUND_GOLD = { win: 550, lose: 450, catchUp: 300 };   // for each round. catchUp goes to the losing team on top of lose, but not in Free For All
const PACK_CD = { hp: 18 };   // seconds until each comes back
const H = { minId: 1000, packT: [], next: 1, stats: 0 };   // host-only bookkeeping
const isHost = () => NET.host;
const newBuild = school => ({ school, own: {}, slots: { pri: null, rmb: null, q: null, e: null, f: null, r: null }, pas: {} });   // nobody starts with any spells
const maxHpOf = b => BASE_HP + (SCHOOLS[b.school].hp || 0) + 20 * (b.pas.vit || 0);
const has = (e, n) => e.st[n] && e.st[n].u > T;
const allUnits = function* () { yield* ents.values(); yield* minions.values(); };
const alive = u => !u.dead && u.hp > 0;
const chestY = u => u.minion ? u.h * .55 : 1.05 - duckBy(u) * .55 + giantBy(u) * 1.1;
// crouching: dk eases from 0 (standing) to 1, and duckBy is how much lower the head is then
const DUCK = .6, duckBy = u => Math.max((u.dk || 0) * DUCK, lowBy(u)), canDuck = e => !!e.duck && e.g && !has(e, 'bird') && !has(e, 'roll') && !has(e, 'dance') && !has(e, 'laugh') && !has(e, 'grab') && !e.dash && !e.rig && !has(e, 'float') && !has(e, 'freeze') && !has(e, 'stun') && !changed(e);
// back from the dead: nothing can hurt, hold or target you for SAFE seconds, or until you attack
const SAFE = 5, attacks = sp => ['pri', 'off', 'ult'].includes(sp.cat) || !!sp.dmg || !!sp.st;
function* foes(team) { for (const u of allUnits()) if (u.team !== team && alive(u) && !(u.st && (has(u, 'safe') || has(u, 'loom') || has(u, 'puzzled')))) yield u; }

class Ent {
  constructor(r) {
    this.id = r[0]; this.pos = v3(0, 40, 0); this.vel = v3(); this.yaw = 0; this.pitch = 0; this.hp = BASE_HP; this.maxHp = BASE_HP; this.shield = 0; this.shieldU = 0; this.shieldSp = null; this.dead = true; this.respawn = 0; this.st = {}; this.buf = []; this.g = true; this.jumps = 0; this.cd = {}; this.gold = 0; this.lastHit = null; this.assist = new Map(); this.dash = null; this.dodgeT = 0; this.gcd = 0; this.model = null; this.set(r);
  }
  set(r) {
    this.name = r[1]; this.side = r[2]; this.team = sideOf(r); this.bot = !!r[5]; this.k = r[6]; this.d = r[7]; this.a = r[8]; this.dmg = r[9]; this.peer = r[10]; this.local = this.peer === NET.id || (this.bot && isHost());
    if (this.school !== r[3] || !this.build) { this.school = r[3]; this.build = isMode('swap') ? ladderBuild(this.school) : newBuild(this.school); }
    this.skinCode = r[4];
    const key = r[4] + this.team + (CARRIED[r[3]] || HELD[r[3]] ? r[3] : ''); if (key !== this.mk) { this.mk = key; if (this.model) this.model.dispose(); this.model = makeWizard(r[4], TEAMS[this.team].col, r[3]); if (this.peer === NET.id && !this.bot) faceOwner(this.model, r[3]); if (HELD[r[3]]) { HELD[r[3]](this.model); trimShadows(this.model.root); } this.model.root.visible = !this.dead; scene.add(this.model.root); }
  }
  remove() { dropPair(this); this.model && this.model.dispose(); if (this.rig) { this.rig.dispose(); this.rig = null; } }
}
// rows of the match record: [id, name, team, school, skin, bot, kills, deaths, assists, damage, peer]
let rosterLate = false;   // on the class screen nobody in the match is on show, so making their models again waits for a quiet moment
function syncRoster(now) {
  if (!now && screenNow === 'pick' && MS.ph === 'lobby' && me) { rosterLate = true; return; }
  rosterLate = false;
  let mine = false;
  const seen = new Set(); for (const r of MS.ps) { seen.add(r[0]); let e = ents.get(r[0]); if (e && e.school !== r[3]) { if (MS.ph === 'shop') { mine = mine || e === me; e = startOver(e, r); } else if (isMode('swap') && MS.ph !== 'lobby') e = changeForm(e, r); } if (!e) ents.set(r[0], e = new Ent(r)); else e.set(r); if (e.peer === NET.id) me = e; }
  for (const [id, e] of ents) if (!seen.has(id)) { e.remove(); ents.delete(id); if (me === e) me = null; }
  if (mine) classChanged();
}
// somebody changed class between rounds: a new wizard takes their place, with no spells and the gold a match starts with.
// Making a new one means nothing of the old class (upgrades, ultimate charge, a stance) is left behind
function startOver(old, r) {
  old.remove();
  const e = new Ent(r);
  e.gold = START_GOLD;
  ents.set(r[0], e);
  return e;
}
const row = id => MS.ps.find(r => r[0] === id);
function pushRoster() { netSet('r', MS); }

// ============================================================ EVENTS
const EV = {};
function bcast(t, d) { if (REPLAY.on) return; netEmit(t, d); logEvent(t, d); EV[t](d, NET.id); }
// What a message from another player has to look like before it is believed: which places must hold ordinary numbers.
// A half-arrived or garbled message is dropped here, so it cannot leave a wizard at 'nowhere' or start an endless effect
const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const SHAPE = { cast: span(0, 13), hit: [...span(0, 6), ...span(8, 10)], hl: span(0, 2), heal: span(0, 2), gold: [0, 1], boom: span(0, 6), pk: [0, 1], pu: [0], padup: span(0, 2), dodge: [0], tag: span(0, 4), tagx: span(0, 2), parry: [0, 1], pay: [0, 1], dmg: [...span(0, 7), ...span(9, 11)], die: span(0, 8), spawn: span(0, 6), flag: [0, 2, 3, 4, 5], fell: [0], echo: [0, 1, 2, 3, 4, 7] };
const FROM_HOST = new Set(['heal', 'gold', 'pk', 'pu', 'padup', 'tag', 'tagx', 'dmg', 'die', 'spawn', 'flag', 'say']);
const STATES = new Set(['age', 'baby', 'bleed', 'blind', 'burn', 'dance', 'float', 'freeze', 'grab', 'heavy', 'laugh', 'mark', 'poison', 'puzzled', 'riddle', 'roll', 'root', 'scramble', 'silence', 'slow', 'stun']);   // what a spell can do to somebody
function sound(t, d) { const S = SHAPE[t]; if (S) for (const i of S) if (typeof d[i] !== 'number' || !(Math.abs(d[i]) < 2e4)) return false; if (t === 'hit' && d[7] && !STATES.has(d[7])) return false; if (t === 'dmg' && d[8] && !STATES.has(d[8])) return false; if (t === 'hit') tameHit(d); if (t === 'cast' || t === 'boom') { d[2] = clamp(d[2], 1, 3); const k = t === 'cast' ? 13 : 6; d[k] = clamp(d[k], .2, 12); if (t === 'cast' && Math.hypot(d[6], d[7], d[8]) > 1.5) return false; } return true; }
// a hit reported by a guest stays within what spells can really do
function tameHit(d) {
  d.length = 11;   // anything after these is a note only the host may add, such as 'this goes past guards and parries'
  for (const i of [4, 5, 6]) d[i] = clamp(d[i], -80, 80);
  d[8] = clamp(d[8], 0, 8);
  d[9] = clamp(d[9], 0, 12);
  d[10] = clamp(d[10], 0, 2);
}
// Guests speak only for their own wizard. The host speaks for everyone, computer wizards included.
// The one exception is a parry: the caster's machine flies the returned spell, so it reports hits in the Spellblade's name
const OWN = new Set(['cast', 'boom', 'dodge', 'echo', 'pay', 'hit', 'hl', 'sewask']);
// what a summon does is told by whoever runs it: see WHO RUNS A SUMMON
const BY_KEEPER = new Set(['arrow', 'rock', 'slam', 'rise', 'vine']);
function mayAct(t, d, from) {
  if (!isHost() && from === NET.hostId) return true;
  if (BY_KEEPER.has(t) || OWN.has(t)) { const m = unit(d[0]); if (m && m.minion) { const o = ents.get(m.by); return !!o && o.peer === from; } }
  const e = ents.get(d[0]);
  if (!e) return false;
  if (t === 'parry') return e.school === 'blade';
  if (!OWN.has(t) || e.peer === from) return true;
  return t === 'hit' && e.school === 'blade' && T - (e.turned || -9) < 4;
}
NET.onEvent = (t, d, from) => { if (!Array.isArray(d) || !Object.hasOwn(EV, t) || !MS || !sound(t, d) || !mayAct(t, d, from)) return; if (FROM_HOST.has(t) && !BY_KEEPER.has(t)) { const h = hostPeer(); if (isHost() || !h || h.id !== from) return; } if (t === 'hit' || t === 'hl' || t === 'fell') { if (!isHost()) return; } logEvent(t, d); EV[t](d, from); };
const r2 = x => Math.round(x * 100) / 100;

// ============================================================ CASTING
// An ultimate has no timer. It charges from damage dealt to enemy wizards, and the charge outlives death and the end of a round
const quick = (e, rk) => Math.pow(.93, e.build.pas.cdr || 0) * (1 - .1 * (rk - 1));
// Every ultimate you carry draws on the same charge, wherever it sits, so carrying several never means casting more of them
const ultsOf = e => Object.values(e.build.slots).filter(id => id && SPELLS[id].cat === 'ult');
const ultNeed = (e, id) => Math.round(SPELLS[id].cd * 10 * quick(e, e.build.own[id] || 1));
const ultReady = (e, id) => (e.ult || 0) >= ultNeed(e, id);
function chargeUlt(e, amt) {
  const L = ultsOf(e); if (!L.length || !(amt > 0) || has(e, 'loom')) return; const was = L.filter(id => ultReady(e, id)); e.ult = Math.min(Math.max(...L.map(id => ultNeed(e, id))), (e.ult || 0) + amt);
  if (e !== me) return; const now = L.find(id => ultReady(e, id) && !was.includes(id)); if (!now) return;
  const k = Object.keys(SLOTS).find(q => e.build.slots[q] === now); ui.banner('', SPELLS[now].name + ' is ready' + (TOUCH.on ? '' : '. Press ' + keyOf(k)), 2); sfx('ready');
}
function tryCast(e, slot, dir, tgt) {
  if (e.bot) slot = jumbled(e, slot);   // a player's keys are swapped where they are pressed: see stepMe
  const id = slot === 'punch' && e.school !== 'carver' ? (noHook(e) ? null : 'punch') : slot === 'pri' && has(e, 'rig') ? 'rigcannon' : slot === 'pri' && moonstruck(e) ? 'moonhowl' : formSpell(e, slot); if (!id || e.dead || MS.ph !== 'fight' || e.gcd > T) return 0; if (e.sanc) return -6; if (has(e, 'freeze') || has(e, 'stun')) return 0; if (has(e, 'baby')) return -8; if (isPuzzle(e)) return -9; if (has(e, 'shushed') && id !== 'punch') return -5; if (has(e, 'silence') && id !== 'punch' && SPELLS[id].cat !== 'pri' && !SPELLS[id].formHit) return -4; if ((has(e, 'float') || has(e, 'laugh') || has(e, 'grab') || has(e, 'dance') || has(e, 'roll')) && ['dash', 'leap', 'rocket', 'grapple', 'vault', 'birdform', ...LEGWORK, 'rideplane', 'reelin'].includes(SPELLS[id].kind)) return 0; if (has(e, 'aloft') || e.poise || has(e, 'greatswarm') || has(e, 'loom')) return 0; if (has(e, 'bird') && T - e.st.bird.t0 < (e.bot ? 2.6 : .5)) return 0;   // lifted wizards can fight and teleport free, just not move
  const sp = SPELLS[id], rk = e.build.own[sp.of || id] || 1, cost = SCHOOLS[e.school].blood && !rangeFree(e) ? bloodCost(e, sp) : 0; if ((e.cd[slot] || 0) > T) return 0; if (isSunk(e) && attacks(sp)) return 0; if (flagLocked(e, sp)) return -3; const ult = sp.cat === 'ult'; if (ult && !ultReady(e, id)) return -2; if (sp.kind === 'finish' ? !maskFull(e) : sp.kind === 'maskoff' && !e.shedding) return -7; if (cost && (e.hp <= cost + 1 || (e.bot && sp.cat !== 'pri' && cost > e.hp * .25))) return -1;
  if (fizzles(e, sp, slot)) return 1;
  if (ult) e.ult = 0; else { const cdr = quick(e, rk) * hurry(e, sp) * (luckHelps('bolt', e) ? .6 : 1); const wait = castWait(e, sp) * cdr; e.cd[slot] = T + wait; e.cd[slot + 'L'] = wait; if (sp.cat === 'pri' || sp.formHit || id === 'rigcannon' || id === 'moonhowl') for (const k in SLOTS) if (k !== slot && e.build.slots[k] && SPELLS[e.build.slots[k]].cat === 'pri') { e.cd[k] = Math.max(e.cd[k] || 0, e.cd[slot]); e.cd[k + 'L'] = sp.cd * cdr; } }   // main spells share one trigger: firing any of them holds back the rest
  e.gcd = T + (sp.cat === 'pri' || sp.formHit || slot === 'punch' ? .08 : .25);
  castAt(e, sp, rk, dir, tgt); payBlood(e, cost); return 1;
}
function castAt(e, sp, rk, dir, tgt) {
  const seat = orbSeat(e, sp, tgt); if (seat) dir = tgt.clone().sub(seat).normalize();   // a Diviner casting out of her ball
  const c = seat || v3(e.pos.x, e.pos.y + 1.35 - duckBy(e) * .8, e.pos.z), rt = v3(-dir.z, 0, dir.x).normalize(); const o = c.clone().addScaledVector(rt, .32).addScaledVector(dir, .55); const f = ray(c, o, .05); if (f < 1) o.lerpVectors(c, o, Math.max(0, f - .1));
  // Low cover right in front of me: raise the hand over it, so that whoever I can see over the top I can also hit
  if (!seat && ['bolt', 'beam', 'ray', 'orb', 'breath'].includes(sp.kind) && !(e.dk > .3)) { const far = o.distanceTo(tgt), pad = Math.min(.14, (sp.r || .1) * .35) + .02, k = far > 2 ? ray(o, tgt, pad) : 1, w = RH.c; if (k < 1 && k * far < 3.2 && w && w.y1 > e.pos.y + .5 && w.y1 < e.pos.y + 1.75) { const up = v3(o.x, Math.max(o.y, w.y1 + pad + .12), o.z); for (let i = 0; i < 3; i++) { if (ray(up, tgt, pad) * up.distanceTo(tgt) > 3.4) break; up.y += .12; } if (up.y < e.pos.y + 2.15 && ray(c, up, .05) >= 1 && ray(up, tgt, pad) * up.distanceTo(tgt) > 3.4) { o.copy(up); if (sp.kind !== 'bolt') dir = tgt.clone().sub(o).normalize(); } } }
  const d = sp.kind === 'bolt' ? tgt.clone().sub(o).normalize() : dir.clone(); if (sp.kind === 'bolt' && sp.g) { const L = o.distanceTo(tgt), lob = sp.fuse || sp.lob, t = sp.zero && !(lob && e.bot) ? (lob ? Math.min(L, sp.zero) : sp.zero) / sp.speed : Math.min(1.600, L / sp.speed); d.multiplyScalar(sp.speed); d.y += .5 * sp.g * t; d.normalize(); }
  let t = tgt.clone(), from = seat || e.pos;
  // aiming stops at enemies but looks past friends. A spell with mates: 1 stops at a friend too
  if (sp.mates && e === me) { const u = mateAt(e, o, dir, sp.range, .985); if (u && midOf(u).distanceTo(o) < t.distanceTo(o)) t.copy(midOf(u)); }
  // aiming through a door: what lands on a spot lands on the one seen through it. Anything else stops at the door
  const thru = DOORS.length && !e.minion && t.distanceTo(o) > .2 ? doorOnWay(o, t.clone().sub(o).normalize(), t.distanceTo(o)) : null;
  if (thru && THROUGH.has(sp.kind) && !sp.self) { t = thru.o.clone().addScaledVector(thru.dir, t.distanceTo(o) - thru.L); from = thru.o; d.copy(thru.dir); }
  else if (thru) t = thru.at;
  if (['zone', 'meteor', 'burst', 'blackhole', 'warp', 'unmake', 'colossus', 'monster'].includes(sp.kind) || GROUNDED.has(sp.kind)) { const R = sp.kind === 'warp' || sp.kind === 'colossus' ? 9 : sp.id === 'healingbloom' || sp.id === 'krakenguard' ? 18 : sp.reach && (sp.kind === 'shush' || sp.el === 'tea' || sp.el === 'swarm' || sp.el === 'umbra' || sp.el === 'tile') ? sp.reach : 32, L = Math.hypot(t.x - from.x, t.z - from.z); if (L > R) { t.x = lerp(from.x, t.x, R / L); t.z = lerp(from.z, t.z, R / L); } let g = groundAt(t.x, t.z, t.y + 1.2, .2); if (g < -5) g = groundAt(t.x, t.z, 30, .2); if (g < -5) { t.copy(e.pos); g = e.pos.y; } t.y = g; }
  if (sp.kind === 'wall') { const fl = v3(dir.x, 0, dir.z).normalize(), D = clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), 3, 9); t.copy(e.pos).addScaledVector(fl, D); const g = bareGround(t.x, t.z, e.pos.y + 2.5, .2); t.y = g < -5 ? e.pos.y : g; }
  if (sp.kind === 'blink') { const fl = v3(dir.x, Math.max(0, dir.y), dir.z).normalize(); t = blinkTo(e, fl, sp.dist * (1 + .1 * (rk - 1))); }
  if (sp.kind === 'tradeplaces') t = swarmToward(e, dir, sp) || e.pos.clone();
  if (sp.kind === 'tradeshadows') { const O = shadeOut(e); t = O ? shadeFeet(O) : e.pos.clone(); }
  if (sp.kind === 'rewind') { const q = pastOf(e); t = q ? v3(q.x, q.y, q.z) : e.pos.clone(); }
  const pw = (1 + .2 * (rk - 1)) * (1 + .07 * (e.build.pas.pow || 0)) * (has(e, 'edge') && sp.dmg ? 1.5 : 1) * bloodPower(e) * crescendo(e, sp) * handPower(e, sp) * fighterPower(e, sp) * boostOf(e, sp) * foretell(e, sp); if (sp.dmg) delete e.st.edge;
  bcast('cast', [e.id, sp.i, rk, r2(o.x), r2(o.y), r2(o.z), +d.x.toFixed(4), +d.y.toFixed(4), +d.z.toFixed(4), r2(t.x), r2(t.y), r2(t.z), Math.floor(rnd(9999)), +pw.toFixed(3)]);
}
function blinkTo(e, d, dist) { const a = v3(e.pos.x, e.pos.y + 1, e.pos.z), b = a.clone().addScaledVector(d, dist); let f = ray(a, b, .4); for (let k = f; k > .05; k -= .08) { const p = a.clone().lerp(b, Math.max(0, k - .04)); p.y -= 1; const q = { x: p.x, z: p.z }; if (pushOut(q, PR, p.y + .3, p.y + PH)) { p.x = q.x; p.z = q.z; } const g = groundAt(p.x, p.z, p.y + 1.3); if (g > -5) { if (g > p.y) p.y = g; return p; } } return e.pos.clone(); }

EV.cast = d => {
  const e = unit(d[0]), sp = SPELLS[SPELL_IDS[d[1]]]; if (!e || !sp || !body(e) || !e.model.cast) return; const rk = d[2], o = v3(d[3], d[4], d[5]), dir = v3(d[6], d[7], d[8]), t = v3(d[9], d[10], d[11]), R = seeded(d[12]), pw = d[13], own = e.local, el = EL[sp.el];
  if (sp.el === 'card') playHand(e, sp, d[12]);
  if (sp.unit) (e.sumPw = e.sumPw || {})[sp.unit] = pw;   // how strong this one is, for the machine that will run it
  const ult = sp.cat === 'ult', ctx = { e, sp, rk, pw, own }; delete e.st.hidden; if (sp.kind !== 'birdform') delete e.st.bird; dropRats(e); endSink(e); shadowMimic(e, sp); if (attacks(sp)) { delete e.st.safe; delete e.st.twirl; } e.model.cast(ult ? 'ult' : ['zone', 'fissure', 'wall', 'summon', 'nova', 'meteor', 'burst', 'wave', 'tentacles', 'warp', 'repulse'].includes(sp.kind) ? 'ground' : sp.cat === 'pri' ? 'pri' : 'off'); if (sp.look === 'slash') { e.model.A.castK = 'swing'; e.model.A.combo = e.combo = ((e.combo || 0) + 1) % 2; } e.lastCast = T; if (e.rig && sp.id === 'rigcannon') e.rig.fire();
  const tip = e.model.root.visible && !seatedAt(e, o) ? e.model.tip(v3()) : o; const fp = seeFp(e); orbStruck(ctx, o, dir); shadeStruck(ctx, o, dir); const steel = ['swing', 'punch', 'parry'].includes(sp.kind) || sp.look === 'slash' || BLOWS.has(sp.kind); if (sp.cd >= .3 && !steel) fxMuzzle(sp.el, tip, dir, (sp.cat === 'pri' ? 1 : 2) * (fp ? .45 : 1)); if (sp.cat !== 'pri' && !steel && runeTex.t && !(fp && e.model.A.wards)) castCircle(fp ? tip.clone().addScaledVector(dir, 1.2) : tip, dir, el.c, ult ? 1.350 : .72, ult ? .8 : .5); if (!steel || sp.look) { sfx(sp.el + '_c', o, sp.cd < .3 ? .5 : sp.cat === 'pri' ? .9 : 1.3); if (ult) sfx('ult', o, 1); }
  if (e === me) castSign(sp);
  if (e === me) { FX.kick = Math.max(FX.kick, sp.cat === 'pri' ? .25 : ult ? 1.3 : .8); if (save.shake && sp.cat !== 'pri') FX.shake = Math.max(FX.shake, ult ? .35 : .15); }
  if (ult) { runeCircle(v3(e.pos.x, groundAt(e.pos.x, e.pos.z, e.pos.y + .6), e.pos.z), el.c, 2.8, 1.6); burst(v3(e.pos.x, e.pos.y + .2, e.pos.z), 40, { spd: [.5, 1.500], rad: 1.6, up: 4, life: [.5, 1.2], s0: .1, s1: .02, tile: 14, c: el.l2, c2: el.l, hdr: 3, drag: 1 }); if (e !== me && me && e.team !== me.team) ui.warn(sp.name); }
  if (isHost() && ['blink', 'rewind'].includes(sp.kind) && carrying(e)) dropFlag(e, e.pos.clone());
  const laid = live.length;
  SHIFT.skip = FLOORED.has(sp.kind);   // walls stand on the arena's own floor, beside a raised tile and not across the top of it
  if (flavour(CAST_FX, sp)) flavour(CAST_FX, sp)(ctx, o, dir, t);
  KIND[sp.kind](ctx, o, dir, t, R);
  SHIFT.skip = false;
  layOn(sp, t, laid);
};
const ctxHurt = (c, u, amt, o = {}) => { if (c.own) hurt(c.e, u, c.sp, amt * c.pw, o); };
const away = (u, p, k, up = 2.5) => { const v = v3(u.pos.x - p.x, 0, u.pos.z - p.z); const L = v.length() || 1; return v.multiplyScalar(k / L).setY(up); };
function inRadius(c, p, r, f, hy = 3) { for (const u of foes(c.e.team)) { const D = Math.hypot(u.pos.x - p.x, u.pos.z - p.z); if (D < r + (u.r || PR) && u.pos.y < p.y + hy && u.pos.y + 1.9 > p.y - hy * .6) f(u, D); } }

// can a spell from o reach this body? The chest or, over low cover, the head
const exposed = (o, u, q) => los(o, q) || (!u.minion && los(o, v3(q.x, u.pos.y + 1.55 - duckBy(u), q.z)));
// a lock that only takes whoever you aimed at. With nobody there it barely leans, and a dash at the last moment shakes it off
const leans = sp => sp.el === 'hunt' || sp.lean !== undefined;
const KIND = {
  bolt(c, o, dir, t, R) {
    const { sp, e } = c, n = sp.count || 1, prey = sp.lock ? latch(e, o, dir, sp.lock, sp.pick) : null;
    for (let i = 0; i < n; i++) {
      const d = dir.clone();
      if (sp.fly) { const [x, y] = sp.fly[i], r = v3(-dir.z, 0, dir.x).normalize(), up = v3().crossVectors(r, dir); d.addScaledVector(r, x).addScaledVector(up, y).normalize(); }
      if (sp.jit) { d.x += (R() - .5) * 2 * sp.jit; d.y += (R() - .5) * 2 * sp.jit; d.z += (R() - .5) * 2 * sp.jit; d.normalize(); } if (sp.fan) { const a = (i / (n - 1) - .5) * 1.7; d.applyAxisAngle(_c.set(0, 1, 0), a); d.y += .12 + R() * .25; d.normalize(); } else if (i && sp.spread) { d.x += (R() - .5) * 2 * sp.spread; d.y += (R() - .5) * 2 * sp.spread; d.z += (R() - .5) * 2 * sp.spread; d.normalize(); }
      addShot(c, o.clone(), d.multiplyScalar(sp.speed), i); if (prey) { const s = shots[shots.length - 1]; s.prey = prey; s.life = sp.life || 2.6; } else if (sp.lock && leans(sp)) shots[shots.length - 1].home = sp.lean ?? 2.2;   // nobody near the aim: it still leans toward whoever it passes
    }
    if (sp.el === 'tickle') throwHand(c);
    if (sp.echo && !c.again) { sign(o, 'ripple', '#6affdc', .5, .4, { grow: .8 }); for (let k = 1; k <= sp.echo; k++) after(k * .42, () => { sfx('time_c', o, .8, 1 + k * .2); sfx('tock', o, .5, 1 + k * .15); fxMuzzle('time', o, dir, 1.6); shock(o, 1, TIMEC, .25, false); KIND.bolt(Object.assign({}, c, { again: 1 }), o, dir, t, R); }); }
  },
  cone(c, o, dir) {
    const { sp, e } = c, el = EL[sp.el]; const fire = sp.el === 'fire', dark = sp.el === 'void'; sfx(sp.el + '_i', o, 1.1); flash(o.clone().addScaledVector(dir, 3), el.c, 70, .5, 18); wave(o.clone().addScaledVector(dir, 2), .9, .45); shakeAt(o, .4);
    for (let i = 0; i < (Q ? 90 : 40); i++) { const a = rnd(-sp.ang, sp.ang), s = rnd(.35, 1) * sp.range * 2.3, d = dir.clone().applyAxisAngle(_c.set(0, 1, 0), a); d.y += rnd(-.1, .16); if (fire) P(o.x, o.y - .2, o.z, d.x * s, d.y * s, d.z * s, rnd(.35, .75), .25, rnd(1.1, 2), 3, Math.random() < .7 ? el.l : el.l2, .42, { hdr: 1.25, drag: 2.3, spin: 2 }); else if (dark) P(o.x, o.y - .2, o.z, d.x * s, d.y * s, d.z * s, rnd(.6, 1.300), .4, rnd(1.500, 2.600), i % 4 ? 2 : 11, i % 4 ? [.012, .002, .006] : el.l, i % 4 ? .85 : .7, { drag: 2.3, add: i % 4 ? 0 : 1, hdr: i % 4 ? 1 : 2, spin: 1.500 }); else P(o.x, o.y - .2, o.z, d.x * s, d.y * s, d.z * s, rnd(.3, .6), .4, rnd(1, 2), Math.random() < .6 ? 2 : 11, [.7, .8, 1], .35, { drag: 2, add: .5, spin: 2 }); }
    burst(o, 40, { spd: [10, 26], dir, spread: sp.ang * .8, life: [.25, .6], s0: .06, s1: .01, tile: 1, c: el.l2, c2: el.l, hdr: 4, str: .1, drag: 1.500 });
    if (fire) for (let i = 1; i < 5; i++) decal(v3(o.x + dir.x * i * 2, e.pos.y, o.z + dir.z * i * 2), 1 + i * .45, 'fire', 9);
    else if (!dark) for (const s of shots) if (s.team !== e.team) { const v = _a.subVectors(s.p, o), L = v.length(); if (L < sp.range && v.normalize().dot(dir) > Math.cos(sp.ang)) s.v.copy(dir).multiplyScalar(s.sp.speed), s.home = 0; }
    if (c.own) for (const u of foes(e.team)) { const q = v3(u.pos.x, u.pos.y + chestY(u), u.pos.z), v = q.clone().sub(o), L = v.length(); if (L < sp.range + .5 && (L < 1.6 || v.normalize().dot(dir) > Math.cos(sp.ang)) && exposed(o, u, q)) ctxHurt(c, u, sp.dmg, { kb: v3(dir.x, 0, dir.z).normalize().multiplyScalar(sp.kb).setY(4), st: sp.st }); }
  },
  nova(c, o) {
    const { sp, e } = c, p = e.pos.clone(), el = EL[sp.el]; sfx(sp.el + '_i', p, 1.3); bubble(v3(p.x, p.y + .8, p.z), sp.r, el.c, .4); shock(p, sp.r, el.c, .55); shock(p, sp.r * .7, el.c2, .4); wave(v3(p.x, p.y + 1, p.z), 1, .5); shakeAt(p, .5); flash(v3(p.x, p.y + 1, p.z), el.c, 160, .5, 18); decal(p, sp.r * .95, sp.el, 10);
    if (sp.el === 'holy') { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; rayMesh(v3(p.x, p.y + 1.200, p.z), v3(p.x + Math.cos(a) * sp.r, p.y + 1.200, p.z + Math.sin(a) * sp.r), .3, 'holy', .5); } FX.flashA = Math.max(FX.flashA, .3 * clamp(1 - camera.position.distanceTo(p) / 22, 0, 1)); FX.flashC.set(el.c2); } else for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + rnd(.2), r = rnd(1.500, sp.r); spike(v3(p.x + Math.cos(a) * r, p.y, p.z + Math.sin(a) * r), rnd(.6, 1.700), sp.el, r / sp.r * .18, 1.3, a); } burst(v3(p.x, p.y + .5, p.z), 50, { spd: [5, 13], flat: .35, life: [.4, .9], s0: .14, s1: .04, tile: 5, c: el.l2, c2: el.l, hdr: 1.6, spin: 9, grav: 6, drag: 1.500, add: .3 });
    inRadius(c, p, sp.r, u => ctxHurt(c, u, sp.dmg, { kb: away(u, p, 3), st: sp.st }));
  },
  shield(c) {
    const { sp } = c, caster = c.e; for (const e of sp.ally ? [...ents.values()].filter(a => a.team === caster.team && !a.dead && a.pos.distanceTo(caster.pos) < sp.ally) : [caster]) { if (e !== caster) { const a = v3(caster.pos.x, caster.pos.y + 1.4, caster.pos.z), b = v3(e.pos.x, e.pos.y + 1, e.pos.z); lightning(a, b, EL[sp.el].c, .12, .4, .03); } sfx('shield_up', e.pos, 1); e.shieldU = T + sp.dur; e.shieldSp = sp; e.shieldBy = caster.id; aided(e, caster.id); e.shieldPw = c.pw; e.shield = Math.round(sp.amt * c.pw); e.shieldMax = e.shield; e.model.shield.material.uniforms.c.value.set(EL[sp.el].c); bubble(v3(e.pos.x, e.pos.y + 1, e.pos.z), 1.9, EL[sp.el].c, .35); burst(v3(e.pos.x, e.pos.y + 1, e.pos.z), 16, { spd: [2, 4], life: [.3, .6], s0: .14, s1: .03, tile: 9, c: EL[sp.el].l2, hdr: 2, drag: 3 }); if (c.own || e.local) e.shieldCtx = sp.burst && c.own ? c : null; } },
  cleanse(c) { const { sp, e } = c, p = e.pos; shock(p, sp.r, EL.holy.c, .6); sfx('heal', p, 1.4); for (const u of ents.values()) if (u.team === e.team && !u.dead && u.pos.distanceTo(p) < sp.r) { for (const n of ['burn', 'poison', 'bleed', 'slow', 'root', 'freeze', 'stun', 'float', 'heavy', 'blind', 'laugh', 'grab', ...NEW_AILS]) delete u.st[n]; healFx(u); if (c.own) giveHeal(e, u, sp.heal * c.pw); } },
  heal(c) { const { sp, e } = c; healFx(e); if (c.own) giveHeal(e, e, sp.heal * c.pw); },
  haste(c) {
    const { sp } = c, me0 = c.e; for (const e of sp.ally ? [...ents.values()].filter(a => a.team === me0.team && !a.dead && a.pos.distanceTo(me0.pos) < sp.ally) : [me0]) { e.st.haste = { u: T + sp.dur, v: 1 + (sp.val - 1) * (.85 + .15 * c.rk), el: sp.el, by: me0.id }; delete e.st.slow; bubble(v3(e.pos.x, e.pos.y + 1, e.pos.z), 1.7, EL[sp.el].c, .35); shock(e.pos, 2, EL[sp.el].c, .4); if (sp.ally && sp.el === 'holy') lightPillar(e.pos, .8, .5); }
    if (sp.wake) { const e = me0, hit = new Map(), M = waveMesh(2.600, 1.500, sp.dur); zones.push({ c, custom: true, u: T + sp.dur, step() { const p = e.pos, a = Math.hypot(e.vel.x, e.vel.z) > 1 ? Math.atan2(e.vel.x, e.vel.z) : e.yaw; M.o.position.set(p.x - Math.sin(a) * .2, p.y - .1, p.z - Math.cos(a) * .2); M.o.rotation.y = a; if (e.dead) { M.L.dead = true; return false; } for (let i = 0; i < 3; i++) P(p.x + rnd(-1, 1), p.y + .2, p.z + rnd(-1, 1), -Math.sin(a) * 4, rnd(1, 3), -Math.cos(a) * 4, .6, .14, .05, 14, [.6, .9, .92], .8, { add: .3, grav: 9 }); inRadius(c, p, 1.900, u => { if ((hit.get(u.id) || 0) < T) { hit.set(u.id, T + 1); fxImpact('water', v3(u.pos.x, u.pos.y + 1, u.pos.z), 1.300); ctxHurt(c, u, sp.wake, { kb: away(u, p, 10, 5) }); } }, 2); return T < this.u; } }); }
  },
  dash(c, o, dir) { const { sp, e } = c; e.dashFx = { u: T + sp.time, el: sp.el }; if (c.own) { const d = v3(dir.x, clamp(dir.y, -.2, .45), dir.z).normalize(); e.dash = { u: T + sp.time, v: d.multiplyScalar(sp.spd), c, hit: new Set() }; e.buf.length = 0; } if (sp.el === 'tickle') carry(e, sp.time + .15); shock(e.pos, 2, EL[sp.el].c, .4); sfx('dodge', e.pos, 1.3); sfx(sp.el + '_c', e.pos, .8, 1.15); },
  leap(c, o, dir) { const { sp, e } = c; if (c.own) { e.vel.set(dir.x * 13, 13.5, dir.z * 13); e.g = false; e.leap = c; e.leapT = T; } debris(e.pos, 10, 6, .2, '#9a8064'); shock(e.pos, 3, EL[sp.el].c, .4); decal(e.pos, 2, sp.el, 8); fxImpact(sp, e.pos.clone(), 1); if (sp.el === 'tickle') carry(e, .6); },
  blink(c, o, dir, t) {
    delete c.e.st.float; delete c.e.st.laugh; delete c.e.st.grab; delete c.e.st.dance; delete c.e.st.roll;   // a teleport breaks gravity's hold, and anyone else's
    const { sp, e } = c, el = EL[sp.el], a = v3(e.pos.x, e.pos.y + 1, e.pos.z), b = v3(t.x, t.y + 1, t.z); for (const q of [a, b]) { burst(q, 26, { spd: [1, 4], life: [.3, .7], s0: .3, s1: .04, tile: sp.el === 'necro' ? 11 : 9, c: el.l, c2: el.l2, hdr: 2, drag: 3, rad: .5 }); flash(q, el.c, 60, .35, 10); bubble(q, 1.6, el.c, .3); if (sp.el === 'necro') burst(q, 12, { spd: [.3, 1.8], life: [.7, 1.4], s0: .6, s1: 1.500, tile: 2, c: [.01, .03, .02], a: .75, add: 0, drag: 2 }); }
    if (sp.el === 'storm') lightning(a, b, el.c, .3, .35);
    if (sp.leave) leaveBehind(c, e.pos.clone());
    const from = e.pos.clone();
    e.pos.copy(t); e.vel.multiplyScalar(.3); e.buf.length = 0; e.dash = null;
    startWarp(e, from, sp.el, { ghost: sp.id !== 'skip' });   // Skip leaves a ghost of its own
    if (sp.dmg) { fxImpact(sp, b, 1.6, true); sfx(sp.el + '_i', b, 1.5); decal(t, 2.600, sp.el, 8); inRadius(c, t, sp.r, u => ctxHurt(c, u, sp.dmg, { kb: away(u, t, sp.kb || 8, 4), st: sp.st })); }
  },
  beam(c, o, dir, t) {
    const { sp, e } = c, el = EL[sp.el]; let best = null, bs = sp.lockOn || (sp.cat === 'pri' ? .982 : .955); for (const u of foes(e.team)) { const q = v3(u.pos.x, u.pos.y + chestY(u), u.pos.z), v = q.clone().sub(o), L = v.length(); if (L > sp.range) continue; const s = v.normalize().dot(dir) + (L < 5 ? .03 : 0); if (s > bs && exposed(o, u, q)) { bs = s; best = u; } }
    const from = e.model.tip(v3()); if (!best) { const b = o.clone().addScaledVector(dir, sp.range * .8), f = ray(o, b, .05); b.lerpVectors(o, b, f); if (sp.el === 'storm') lightning(from, b, el.c, .22, .3); else if (sp.el === 'void' || sp.el === 'blood') rayMesh(from, b, .1, sp.el, .22); else if (sp.el === 'necro') drainFx(e, b, null); else rayMesh(from, b, .14, sp.el, .3); fxImpact(sp, b, .7); return; }
    let heat = 1; if (sp.ramp) { const g = e.gz && e.gz.u === best && T - e.gz.t < .5 ? e.gz : e.gz = { u: best, n: 0, t: 0 }; heat = .5 + .5 * Math.min(1, g.n / sp.ramp); g.n++; g.t = T; }   // breaking away, even for a moment, starts it over
    let hits = [best], cur = best; for (let k = 0; k < (sp.chain || 0); k++) { let n = null, nd = 9; for (const u of foes(e.team)) if (!hits.includes(u)) { const D = u.pos.distanceTo(cur.pos); if (D < nd) { nd = D; n = u; } } if (!n) break; hits.push(n); cur = n; }
    let p = from; hits.forEach((u, i) => { const q = v3(u.pos.x, u.pos.y + chestY(u), u.pos.z); if (sp.el === 'storm') { lightning(p, q, el.c, .34, .4); lightning(p, q, el.c2, .12, .3, .16); } else if (sp.el === 'void') { rayMesh(p, q, .15 * heat * heat, 'void', .24); rayMesh(p, q, .05, 'void', .3); } else if (sp.el === 'blood') { rayMesh(p, q, .13, 'blood', .3); rayMesh(p, q, .05, 'blood', .35); } else if (sp.hook) { if (sp.el === 'gravity') rayMesh(p, q, .5, 'gravity', .5); tether(e, u, sp.el); } else drainFx(e, q, u); fxImpact(sp, q, 1.1, i === 0); sfx(sp.el + '_i', q, 1.1); p = q; ctxHurt(c, u, sp.dmg * heat * Math.pow(.75, i), { leech: sp.leech, kb: sp.hook ? hookKb(u, e) : null }); });
  },
  fissure(c, o, dir) {
    const { sp, e } = c, f = v3(dir.x, 0, dir.z).normalize(), p0 = e.pos.clone(), hit = new Set(); let y = p0.y; const n = Math.round(sp.len / 1.1); sfx('wall', p0, 1);
    zones.push({ c, custom: true, t: 0, i: 0, step(dt) { this.t += dt; while (this.i < n && this.t > this.i * .032) { const k = ++this.i, q = p0.clone().addScaledVector(f, 1.2 + k * 1.1), g = groundAt(q.x, q.z, y + 1.300, .1); if (g < y - 2.500) return false; y = g; q.y = g; fissureFx(sp.el, q, g, k, e); if (k % 2) { burst(q, 5, { spd: [1, 3], life: [.6, 1.2], s0: .5, s1: 1.4, tile: 2, c: sp.el === 'ice' ? [.6, .8, .95] : [.38, .3, .21], a: .5, add: 0, drag: 2, up: 1 }); debris(q, 3, 5, .13, '#9a8064'); } if (k % 4 === 0) { decal(q, 2, sp.el, 9); shakeAt(q, .3); sfx(sp.el + '_i', q, .7); } inRadius(c, q, sp.w, u => { if (!hit.has(u)) { hit.add(u); ctxHurt(c, u, sp.dmg, { kb: sp.launch ? v3(f.x * 3, sp.launch, f.z * 3) : null, st: sp.st }); } }, 2.200); } return this.i < n; } });
  },
  wall(c, o, dir, t) {
    const { sp } = c, yaw = Math.atan2(dir.x, dir.z), w = sp.w * (1 + .12 * (c.rk - 1)), col = Object.assign(boxCol(t.x, t.y - .5, t.z, w, sp.h + .5, 1), { u: T + sp.dur * (1 + .15 * (c.rk - 1)) }); Object.assign(col, { c: Math.cos(yaw), s: Math.sin(yaw) }); W.temp.push(col); sfx('wall', t, 1.3); if (sp.el !== 'earth') sfx(sp.el + '_i', t, 1); shakeAt(t, .4);
    const grp = new THREE.Group(), R = seeded(Math.round(t.x * 31 + t.z)), ice = sp.el === 'ice', m = ice ? (KIND.iceM || (KIND.iceM = new THREE.MeshPhysicalMaterial({ color: '#5cb4e4', roughness: .07, metalness: 0, transparent: true, opacity: .84, clearcoat: 1, flatShading: true, emissive: '#1877b8', emissiveIntensity: .6, envMapIntensity: 1.5 }))) : (KIND.stM || (KIND.stM = weathered(pbr('rock', '#b59a7c'), .8))); const parts = [];
    for (let i = 0; i < 11; i++) { const x = (i / 10 - .5) * (w - .5), h = sp.h * (.82 + R() * .4), g = ice ? G.shard : G.rock[i % 4], q = new THREE.Mesh(g, m); if (ice) { q.scale.set(1.1 + R() * .7, h * 1.250, 1 + R() * .5); q.rotation.set((R() - .5) * .3, R() * 6, (R() - .5) * .32); q.position.set(x, -.2, (R() - .5) * .4); } else { q.scale.set(.75 + R() * .25, h * .62, .7 + R() * .2); q.rotation.y = R() * 6; q.position.set(x, h * .42, (R() - .5) * .25); } q.castShadow = q.receiveShadow = true; grp.add(q); parts.push([q, q.position.y, Math.abs(i - 5) * .025]); }
    if (sp.el === 'craft') { grp.clear(); parts.length = 0; const n = 5, pw = w / n; for (let i = 0; i < n; i++) { const h = sp.h * (.94 + (i % 2) * .08), x = (i - (n - 1) / 2) * pw, q = new THREE.Group(), A = (g, m, X = 0, Y = 0, Z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(X, Y, Z); o.castShadow = o.receiveShadow = true; q.add(o); }; A(lkGeo('bcP' + pw.toFixed(2) + (i % 2), () => new RoundedBoxGeometry(pw - .04, h, .22, 2, .03)), steelM()); A(lkGeo('bcR' + pw.toFixed(2), () => new RoundedBoxGeometry(pw, .12, .3, 1, .02)), copM(), 0, h / 2 - .2); A(lkGeo('bcR' + pw.toFixed(2), () => null), copM(), 0, -h / 2 + .45); q.position.set(x, h / 2 - .05, (i % 2) * .06); grp.add(q); parts.push([q, q.position.y, Math.abs(i - 2) * .05]); } }
    if (sp.el === 'nature') hedgeArt(grp, parts, w, sp.h);
    grp.position.copy(t); grp.rotation.y = yaw; const D = col.u - T; for (let i = -2; i <= 2; i++) { const q = v3(t.x + Math.cos(yaw) * i * 1.6, t.y + .3, t.z - Math.sin(yaw) * i * 1.6); fxImpact(sp, q, .9); }
    addLive(grp, D, k => { const s = k * D, e = D - s; for (const [q, y, dl] of parts) { const a = clamp((s - dl) * 5, 0, 1), up = 1 - Math.pow(1 - a, 3); q.position.y = y - (1 - up) * sp.h * 1.3 - Math.max(0, .5 - e) * 2 * sp.h * 1.2; } }, () => { for (let i = -2; i <= 2; i++) fxImpact(sp, v3(t.x + Math.cos(yaw) * i * 1.5, t.y + 1, t.z - Math.sin(yaw) * i * 1.5), .7); });
    // anyone standing where it rises is lifted aside
    for (const u of ents.values()) if (u.local && !u.dead) pushOut(u.pos, PR, u.pos.y + .1, u.pos.y + PH);
  },
  dome(c) {
    const { sp, e } = c, p = e.pos.clone(), r = sp.r * (1 + .1 * (c.rk - 1)), D = { p: v3(p.x, p.y + .4, p.z), r, team: e.team, u: T + sp.dur, hit: 0 }; domes.push(D); const m = shellMat(TEAMS[e.team].col, 2, { side: THREE.DoubleSide }), o = new THREE.Mesh(G.sph, m); o.position.copy(D.p); o.renderOrder = 13; D.m = m; shock(p, r * 1.2, EL.arcane.c, .5); sfx('arcane_i', p, 1.3); runeCircle(p, EL.arcane.c, r, sp.dur); addLive(o, sp.dur, k => { o.scale.setScalar(r * Math.min(1, k * sp.dur * 5)); D.hit = Math.max(0, D.hit - .05); m.uniforms.hit.value = D.hit; m.uniforms.t.value = T; m.uniforms.a.value = .8 * Math.min(1, (1 - k) * sp.dur * 2); });
  },
  zone(c, o, dir, t) {
    const { sp } = c, r = sp.r * (1 + .08 * (c.rk - 1)); const o2 = groundZone(t, r, sp.el, sp.dur + sp.delay); runeCircle(t, EL[sp.el].c, r, sp.cat === 'ult' ? sp.dur + sp.delay : 1.1); decal(t, r, sp.el, sp.dur + 6); sfx(sp.heal && !sp.dmg ? 'heal' : sp.el + '_i', t, sp.cat === 'ult' ? 1.6 : 1.1);
    zones.push({ c, p: t, r, u: T + sp.delay + sp.dur, on: T + sp.delay, tick: T + sp.delay, fx: 0, strike: T + sp.delay, R: seeded(7), force: sp.pull ? pullForce(c, t, r, sp.pull) : null }); if (flavour(ZONE_IN, sp)) flavour(ZONE_IN, sp)(c, t, r, sp.dur + sp.delay); if (sp.trees) growTrees(t, r, sp.dur + sp.delay); if (sp.el === 'earth') sandDisc(t, r, sp.dur + sp.delay); if (sp.id === 'whirlpool') waterDisc(t, r, sp.dur + sp.delay);
  },
  meteor(c, o, dir, t) {
    const { sp } = c, el = EL[sp.el]; groundZone(t, sp.r, sp.el, sp.delay + .15); runeCircle(t, el.c, sp.r, sp.delay + .15); zones.push({ c, p: t, r: sp.r, meteor: T + sp.delay }); sfx('incoming', t, 1.3, 1.3 / sp.delay);
    if (METEOR_IN[sp.id]) METEOR_IN[sp.id](c, t, sp);
    else if (sp.el === 'gravity') { const s = v3(t.x + 12, t.y + 62, t.z - 14), g = planetMesh(); addLive(g, sp.delay, (k, dt) => { g.position.lerpVectors(s, t, k * k); g.rotation.y += dt * .8; g.scale.setScalar(lerp(3, 5.400, k)); holdLight(g, g.position, el.c, 200, 40); shakeAt(t, dt * 2 * k, 60); for (let i = 0; i < 3; i++) { const a = rnd(6.28); P(g.position.x + Math.cos(a) * 5, g.position.y + rnd(-2, 4), g.position.z + Math.sin(a) * 5, 0, rnd(6, 14), 0, .6, 1.400, .3, i ? 0 : 2, i ? el.l : [.04, .01, .08], .5, { hdr: 1.500, add: i ? 1 : 0 }); } }); }
    else if (sp.el === 'fire') { const s = v3(t.x - 16, t.y + 44, t.z + 9), m = new THREE.Mesh(G.rock[2], new THREE.MeshStandardMaterial({ color: '#2a1410', emissive: '#ff5a14', emissiveMap: TEX.rock.map, emissiveIntensity: 3.5, roughness: 1 })); m.material.own = true; m.scale.setScalar(2.1); const tr = new Trail(el.c, 2.2, 20); addLive(m, sp.delay, (k, dt) => { m.position.lerpVectors(s, t, k); m.rotation.x += dt * 5; m.rotation.z += dt * 3; tr.step(m.position); holdLight(m, m.position, el.c, 220, 34); for (let i = 0; i < 4; i++) P(m.position.x + rnd(-1.500, 1.500), m.position.y + rnd(-1.500, 1.500), m.position.z + rnd(-1.500, 1.500), rnd(-1, 1), rnd(2, 6), rnd(-1, 1), rnd(.4, .9), 2.2, .4, i % 3 ? 3 : 2, i % 3 ? el.l : [.05, .03, .03], i % 3 ? .8 : .5, { hdr: i % 3 ? 2.2 : 1, add: i % 3 ? 1 : 0 }); }, () => tr.end()); }
    else if (sp.el === 'blade') skySword(t, sp);
    else if (sp.el === 'tickle') skyHand(t, sp, handStyle(c.e));
    else { zones.push({ c, custom: true, t: 0, step(dt) { this.t += dt; if (Math.random() < dt * 40) { const a = rnd(6.28), r = Math.sqrt(Math.random()) * sp.r; P(t.x + Math.cos(a) * r, t.y + .1, t.z + Math.sin(a) * r, 0, rnd(1, 4), 0, .6, .12, .06, 10, [.45, .35, .25], 1, { add: 0, grav: 6, spin: 5 }); } shakeAt(t, dt * 2.200, 30); return this.t < sp.delay; } }); }
  },
  summon(c, o, dir, t) {
    const { sp, e } = c;
    if (UNIT[sp.unit].solo && isHost() && !REPLAY.on) for (const m of [...minions.values()]) if (m.by === e.id && m.kind === sp.unit) killMinion(m);   // one at a time: the new one replaces the old
    const n = sp.n + (sp.unit === 'skel' && c.rk > 2 ? 1 : 0); for (let i = 0; i < n; i++) { const a = e.yaw + (n > 1 ? (i / (n - 1) - .5) * 1.800 : 0), far = UNIT[sp.unit].aim ? clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), UNIT[sp.unit].ahead, UNIT[sp.unit].aim) : UNIT[sp.unit].ahead, q = v3(e.pos.x + Math.sin(a) * far, e.pos.y, e.pos.z + Math.cos(a) * far), g = groundAt(q.x, q.z, (UNIT[sp.unit].aim ? Math.max(t.y, e.pos.y) : e.pos.y) + 1.500); if (g < -5) q.copy(e.pos); else q.y = g; if (UNIT[sp.unit].fixed) pushOut(q, 1.1, q.y + STEP, q.y + 3); const big = sp.unit !== 'skel'; runeCircle(q, EL[sp.el].c, big ? 2.6 : 1.3, 1.300); decal(q, big ? 2.600 : 1.300, sp.el, 10); fxImpact(sp, q, UNIT[sp.unit].folds ? .4 : big ? 1.800 : 1.2, big && !UNIT[sp.unit].folds); if (sp.unit === 'tower') { lightPillar(q, 3, 1.400); flash(v3(q.x, q.y + 3, q.z), EL.holy.c, 160, 1.2, 26); wave(v3(q.x, q.y + 2, q.z), 1.600, .7); } if (!UNIT[sp.unit].folds) debris(q, 6, 5, .15, '#6a5a48');   // paper folds up on the floor, it does not break out of it
      if (isHost() && !REPLAY.on) { roomForSummon(e); const id = H.minId++; const hp = UNIT[sp.unit].hp * c.pw; minions.set(id, new Minion(id, sp.unit, e.team, q, a, { hp, by: e.id, dmg: sp.dmg * c.pw, u: T + sp.dur, sp })); } }
    if (!UNIT[sp.unit].folds) sfx(sp.unit === 'skel' ? 'necro_i' : 'boom', e.pos, 1.2);
  }
};
function healFx(u) { const p = v3(u.pos.x, u.pos.y + .3, u.pos.z); burst(p, 14, { spd: [.2, .8], rad: .7, up: 2, life: [.6, 1.1], s0: .15, s1: .05, tile: 13, c: [.35, 1, .5], c2: [.8, 1, .8], hdr: 1.7, rot: 0 }); flash(v3(p.x, p.y + 1, p.z), '#7dffa0', 30, .5, 7); sfx('heal', p, .8); }
function drainFx(e, q, u) { const el = EL.necro; const f = u ? 1 : .4; zones.push({ custom: true, t: 0, step(dt) { this.t += dt; const a = e.model.tip(v3()), b = u ? v3(u.pos.x, u.pos.y + chestY(u), u.pos.z) : q; for (let i = 0; i < 4; i++) { const k = Math.random(), p = b.clone().lerp(a, k), v = a.clone().sub(b).multiplyScalar(1.3); P(p.x + rnd(-.25, .25), p.y + rnd(-.25, .25) + Math.sin(k * 3.14) * .5, p.z + rnd(-.25, .25), v.x, v.y, v.z, .3, .4, .1, 11, el.l, .8, { hdr: 2.2 }); } holdLight(e, b, el.c, 40, 9); return this.t < .55 * f; } }); lightning(e.model.tip(v3()), q, el.c, .3, .45, .13); }
// a spike of ice or stone that thrusts up, holds, then sinks
function spike(p, h, el, delay, dur, yaw) {
  const m = el === 'blood' ? (spike.b || (spike.b = new THREE.MeshPhysicalMaterial({ color: '#b80c28', roughness: .06, clearcoat: 1, flatShading: true, emissive: '#8a0418', emissiveIntensity: 1 }))) : el === 'ice' ? (spike.i || (spike.i = new THREE.MeshPhysicalMaterial({ color: '#5fb9ea', roughness: .06, transparent: true, opacity: .82, clearcoat: 1, flatShading: true, emissive: '#1c7fc4', emissiveIntensity: .75 }))) : (spike.s || (spike.s = weathered(pbr('rock', '#a98d70'), .5)));
  const o = new THREE.Mesh(G.shard, m); o.position.copy(p); o.rotation.set(rnd(-.35, .35), yaw, rnd(-.35, .35)); o.castShadow = true; const D = dur + delay, w = h * .42; addLive(o, D, k => { const s = k * D - delay, a = clamp(s * 9, 0, 1), b = clamp((D - k * D) * 3, 0, 1); o.scale.set(w, Math.max(.001, h * (1 - Math.pow(1 - a, 3)) * b), w); o.visible = s > 0; });
}

// ============================================================ PROJECTILES
function shotModel(sp, by) {
  if (sp.look) return LOOK[sp.look](sp, by);
  const el = EL[sp.el]; let o; const s = sp.big ? 2 : 1; const E = (c, i, x = {}) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color: '#1a0c08', emissive: c, emissiveIntensity: i, roughness: .4 }, x)); m.own = true; return m; };
  if (sp.el === 'earth') { o = new THREE.Mesh(G.rock[Math.floor(rnd(4))], shotModel.r || (shotModel.r = pbr('rock', '#b79a78', { emissive: '#ff9a3a', emissiveIntensity: .12 }))); o.scale.setScalar(sp.r * 1.05); }
  else if (sp.el === 'ice') { o = new THREE.Mesh(G.lance, E('#4fb8ff', 1.300, { color: '#cdf0ff', roughness: .1, flatShading: true })); o.scale.setScalar(sp.big ? 1.900 : .62); }
  else if (sp.el === 'nature') { o = new THREE.Mesh(sp.id === 'entangle' ? G.rock[1] : G.thorn, E('#8fe03a', 1.500, { color: '#4d6b20' })); if (sp.id === 'entangle') o.scale.setScalar(.26); }
  else { o = new THREE.Mesh(G.sphL, E({ storm: '#cdd8ff', necro: '#a8ffbf', gravity: '#b884ff', water: '#2aa7ad', void: '#ff2040', holy: '#ffe9ae' }[sp.el] || '#ffb060', { storm: 6, gravity: 2.500, water: .9, void: 3 }[sp.el] || 5, sp.el === 'gravity' ? { color: '#07020f' } : sp.el === 'water' ? { color: '#3fd0cc', roughness: .05 } : {})); if (sp.el === 'storm') o.scale.set(.07, .07, .5); else o.scale.setScalar(sp.r * (sp.el === 'necro' || sp.el === 'void' ? .5 : .75)); if (sp.el === 'void' || sp.el === 'water') o.scale.z *= 2.200; if (sp.el === 'holy') { o.scale.x = o.scale.y = .085; o.scale.z = .8; } }
  o.castShadow = sp.el === 'earth'; return o;
}
function addShot(c, p, v, i) {
  const { sp, e } = c; const m = shotModel(sp, e); if (sp.roll) m.userData.roll = sp.roll[(sp.roll.length > 2 ? c.e.combo + (c.e.rollN = (c.e.rollN || 0) + 1) : i) % sp.roll.length]; m.position.copy(p); scene.add(m); const el = EL[sp.el];
  shots.push({ c, sp, own: c.own, team: e.team, p, v, m, life: sp.fuse ? fuseOf(sp, i) : sp.life ? sp.life : sp.boom ? 3 : sp.bounce ? 3.500 : sp.speed > 30 ? 2.200 : 4.500, age: 0, bounce: sp.bounce || 0, back: false, home: sp.home || 0, wait: sp.fan ? .12 : sp.home > 3 ? .12 : 0, hit: new Set(), tr: sp.el === 'earth' || ['hail', 'fly', 'wasp', 'crowdart', 'ratball', 'fish', 'bubble', 'eye', 'slash', 'lullclaw', 'dreadclaw', 'dreadhand'].includes(sp.look) || sp.fuse ? null : new Trail(el.c, sp.big ? .5 : sp.el === 'angler' ? .035 : sp.el === 'nature' ? .07 : sp.el === 'storm' ? .12 : .24, sp.fan ? 20 : 12), fx: 0, n: i });
}
const _p = v3(), _n = v3();
function segUnit(a, b, u, r) { // closest approach of a segment to an upright capsule
  if (!u.minion && isSunk(u)) return -1;   // flat on the floor: shots pass over
  const hawk = !u.minion && has(u, 'bird'), big = u.minion ? 0 : giantBy(u), h = u.minion ? u.h : u.rig ? 3 : hawk ? 1.35 : 1.75 - duckBy(u) + big * 2, R = (u.minion ? u.r : u.rig ? .8 : hawk ? .38 : has(u, 'flat') ? lerp(.1, .5, flatSide(u, b.x - a.x, b.z - a.z)) : .48 + girth(u) + big * .75) + r; const cy = clamp((a.y + b.y) / 2, u.pos.y + .3, u.pos.y + h - .25); const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = dx * dx + dy * dy + dz * dz || 1e-6; const t = clamp(((u.pos.x - a.x) * dx + (cy - a.y) * dy + (u.pos.z - a.z) * dz) / L, 0, 1); const px = a.x + dx * t, py = a.y + dy * t, pz = a.z + dz * t; const qy = clamp(py, u.pos.y + .3, u.pos.y + h - .25); return (px - u.pos.x) ** 2 + (py - qy) ** 2 + (pz - u.pos.z) ** 2 < R * R ? t : -1;
}
// spells with near: 1 turn harder the closer they are, so they cannot circle somebody without ever touching them
const closeTurn = (s, u) => s.sp.near ? 1 + Math.max(0, 9 - s.p.distanceTo(u.pos)) * .45 : 1;
function stepShots(dt0) {
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i], sp = s.sp; if (shotHeld(s)) { if (Math.random() < dt0 * 14) P(s.p.x + rnd(-.3, .3), s.p.y + rnd(-.3, .3), s.p.z + rnd(-.3, .3), 0, 0, 0, .5, .08, .02, 14, EL.time.l, 1, { hdr: 2 }); if (sp.look) spinLook(s.m, 0, s.n); P(s.p.x, s.p.y, s.p.z, 0, 0, 0, .045, sp.r * 2.200, sp.r * 2, 0, EL[sp.el].l, .3, { hdr: 1.300 }); continue; } if (sp.fuse) { if (!stepBomb(s, dt0)) { if (s.ring) s.ring.dead = true; scene.remove(s.m); shots.splice(shots.indexOf(s), 1); } continue; } const dt = dt0; s.life -= dt; s.age += dt; let end = s.life <= 0, hitU = null; if (sp.g) s.v.y -= sp.g * dt; { const f = SHOT_STEP[sp.of || sp.id]; if (f) f(s, dt); }
    if (sp.boom && !(s.slung && s.far)) { if (!s.back && s.age > sp.boom) { s.back = true; s.hit.clear(); } if (s.back) { const e = s.c.e; _n.set(e.pos.x - s.p.x, e.pos.y + 1.1 - s.p.y, e.pos.z - s.p.z); const L = _n.length(); s.v.lerp(_n.multiplyScalar(sp.speed * 1.150 / (L || 1)), 1 - Math.exp(-9 * dt)); if (L < 1.300) { end = true; s.caught = true; } } else s.v.multiplyScalar(Math.exp(-1.200 * dt)); }
    if (sp.drag) for (const u of ents.values()) if (u.local && !has(u, 'safe') && u.team !== s.team && !u.dead) { const x = s.p.x - u.pos.x, z = s.p.z - u.pos.z, L = Math.hypot(x, z); if (L < 5 && L > .4) { u.pos.x += x / L * sp.drag * dt; u.pos.z += z / L * sp.drag * dt; } }
    if (s.prey) { const u = s.prey; _n.set(u.pos.x - s.p.x, u.pos.y + chestY(u) - s.p.y, u.pos.z - s.p.z); const L = _n.length(); if (!alive(u) || L > sp.lock + 6 || has(u, 'hidden')) { s.prey = null; if (leans(sp)) s.home = sp.lean ?? 2.2; } else if (leans(sp) && L < 7 && u.dashFx && u.dashFx.u > T) s.prey = null; else { const V = sp.speed; s.v.lerp(_n.multiplyScalar(V / (L || 1)), 1 - Math.exp(-sp.turn * closeTurn(s, u) * Math.min(1, s.age * (sp.snap || 3)) * dt)).setLength(V); _n.set(-s.v.z, 0, s.v.x).normalize(); s.v.addScaledVector(_n, Math.sin(s.age * 9 + s.n * 3.1) * (sp.weave ?? 14) * dt); } }   // a dash at the last moment shakes a seeking arrow off
    if (s.home) { s.wait -= dt; if (s.wait <= 0) { let b = null, bs = s.sp.fan ? -1.3 : .55; for (const u of foes(s.team)) { _n.set(u.pos.x - s.p.x, u.pos.y + chestY(u) - s.p.y, u.pos.z - s.p.z); const L = _n.length(); if (L > 30) continue; const q = _n.dot(s.v) / L / s.v.length() - L * .012; if (q > bs) { bs = q; b = u; } } if (b) { _n.set(b.pos.x - s.p.x, b.pos.y + chestY(b) - s.p.y, b.pos.z - s.p.z).normalize(); const V = s.v.length(); s.v.addScaledVector(_n, V * s.home * closeTurn(s, b) * dt).setLength(V); } } }
    starSteer(s, dt);   // Written in the Stars
    _p.copy(s.p).addScaledVector(s.v, dt); if (sp.sway) { const w = Math.cos(s.age * (sp.el === 'gravity' ? 13 : 9) + (s.n % 2) * Math.PI) * sp.sway * dt; _p.addScaledVector(_n.set(-s.v.z, 0, s.v.x).normalize(), w); if (sp.el === 'gravity') _p.y += Math.sin(s.age * 13 + (s.n % 2) * Math.PI) * sp.sway * dt; } if (DOORS.length) doorShot(s, _p, dt); const f = ray(s.p, _p, sp.r * .35); let nrm = null; if (f < 1) { _p.lerpVectors(s.p, _p, f); nrm = RH.n.clone(); end = true; if (RH.c && RH.c.veil) veilHit(RH.c.veil, _p); if (RH.c && RH.c.pop) RH.c.pop(s); if (s.bounce > 0 && s.life > 0) { s.bounce--; end = false; const k = s.v.dot(nrm); if (k < 0) s.v.addScaledVector(nrm, -1.850 * k); if (nrm.y > .7 && sp.g) s.v.y = Math.max(s.v.y, 4.500); _p.addScaledVector(nrm, .06); s.hit.clear(); fxImpact(sp, _p.clone(), .8); sfx(sp.el + '_i', _p, .5); nrm = null; } else if (sp.boom && !s.back) { s.back = true; s.hit.clear(); s.age = 9; end = false; _p.addScaledVector(nrm, .1); fxImpact(sp, _p.clone(), .7); nrm = null; } }
    if (EATERS.length && eaten(s, s.p, _p)) { end = true; nrm = null; s.blocked = true; }
    if (orbStops(s, s.p, _p) || shadeStops(s, s.p, _p)) { end = true; nrm = null; s.blocked = true; }
    if (curtainStops(s, s.p, _p) || spearStops(s, s.p, _p)) { end = true; nrm = null; s.blocked = true; }
    for (const D of domes) if (D.team !== s.team && D.u > T && s.p.distanceTo(D.p) > D.r && _p.distanceTo(D.p) <= D.r) { end = true; nrm = null; D.hit = 1; s.blocked = true; }
    for (const q of guards) if (q.team !== s.team && q.u > T && q.block < T && _p.distanceTo(q.p) < (q.r || 3.700)) { q.block = T + .3; end = true; nrm = null; s.blocked = true; q.swat(_p); }
    if (!s.blocked) for (const u of foes(s.team)) { if (s.hit.has(u)) continue; if (segUnit(s.p, _p, u, sp.body ?? sp.r) >= 0) { if (parryShot(s, u)) { _p.copy(s.p); break; } s.hit.add(u); hitU = u; if (!sp.splash && s.own) hurt(s.c.e, u, sp, sp.dmg * s.c.pw * farK(s), { st: sp.st, kb: sp.popup ? popUp(u) : sp.hook ? hookKb(u, s.c.e) : sp.kb ? away(u, s.c.e.pos, sp.kb) : null, leech: sp.leech }); if (sp.hook) tether(s.c.e, u, sp.el); if (sp.pierce) { fxImpact(sp, _p.clone(), 1.2); sfx(sp.el + '_i', _p, .8); } else { end = true; break; } } }
    if (!s.near && me && s.team !== me.team && !end && s.age > .12 && camera.position.distanceTo(_p) < 5) { s.near = true; sfx('flyby', _p, sp.big ? 1.3 : .9, sp.big ? .7 : 1); }   // one that missed you
    s.p.copy(_p); s.m.position.copy(s.p); if ((sp.el === 'earth' && !sp.look) || sp.id === 'entangle') { s.m.rotation.x += dt * 9; s.m.rotation.y += dt * 5; } else s.m.lookAt(_n.copy(s.p).add(s.v)); if (sp.look) spinLook(s.m, dt, s.n); if (sp.fade) dimShot(s); s.tr && s.tr.step(s.p); if (sp.el !== 'nature' || s.n === 0) holdLight(s, s.p, EL[sp.el].c, sp.big ? 40 : 18, 9);
    if (!sp.look || sp.look === 'ember') P(s.p.x, s.p.y, s.p.z, 0, 0, 0, .045, sp.r * 2.600, sp.r * 2.200, 0, EL[sp.el].l, .34, { hdr: 1.500 });
    s.fx += dt * (sp.big ? 160 : sp.cd < .3 ? 45 : sp.count > 2 ? 50 : 90); while (s.fx > 1) { s.fx--; const k = Math.random(); fxTrail(sp.el, _n.copy(s.p).addScaledVector(s.v, -dt * k), s.v, sp.big ? 2 : sp.splash ? 1.3 : 1); }
    if (end) {
      if (sp.split && !s.blocked) { const cs = Object.assign({}, s.c, { sp: Object.assign({}, sp, { split: 0, splash: 1.500, dmg: sp.dmg * .4, r: .2, g: 16 }, sp.bits) }), [out, up] = sp.fling || [5, 7.5]; for (let k = 0; k < sp.split; k++) { const a = k / sp.split * 6.283 + .4; addShot(cs, s.p.clone().addScaledVector(nrm || _n.set(0, 1, 0), .35), v3(Math.cos(a) * out, up, Math.sin(a) * out), k); if (sp.fling && hitU) shots[shots.length - 1].hit.add(hitU); } }
      const big = !!(sp.splash || sp.fan); if ((s.life > 0 || big) && !s.caught) { fxImpact(sp, s.p.clone(), s.blocked ? .7 : sp.splash ? 1.300 : .85, !!sp.splash); sfx(sp.el + '_i', s.p, sp.splash ? 1 : .6); if (nrm && nrm.y > .7) decal(s.p, sp.splash ? sp.splash * .75 : .6, sp.el, 10); }
      if (flavour(SHOT_END, sp) && !s.blocked) flavour(SHOT_END, sp)(s, nrm);
      if (sp.splash && !s.blocked) { const R = sp.splash * (1 + .06 * (s.c.rk - 1)); if (sp.id === 'entangle') for (let k = 0; k < 8; k++) rootFx(s.p, R); inRadius(s.c, s.p, R, (u, D) => { const q = v3(u.pos.x, u.pos.y + chestY(u), u.pos.z); if (u !== hitU && !los(s.p.clone().addScaledVector(nrm || _n.set(0, 1, 0), .2), q)) return; ctxHurt(s.c, u, sp.dmg * farK(s) * (u === hitU ? 1 : lerp(.85, .4, clamp(D / R, 0, 1))), { st: sp.st, kb: sp.popup ? popUp(u) : sp.kb ? away(u, s.p, sp.kb, 3) : away(u, s.p, 2.500, 1.2) }); }); }
      scene.remove(s.m); if (s.m.material && s.m.material.own) s.m.material.dispose(); s.tr && s.tr.end(); shots.splice(i, 1);
    }
  }
}
function rootFx(p, r) { const a = rnd(6.28), d = rnd(r * .8), g = groundAt(p.x, p.z, p.y + .7); if (g < -5) return; const x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, b = rnd(6.28), h = rnd(.7, 1.5); const geo = curveTube([[0, -.2, 0], [Math.cos(b) * .2, h * .5, Math.sin(b) * .2], [Math.cos(b) * .5, h, Math.sin(b) * .5], [Math.cos(b + 1) * .8, h * .55, Math.sin(b + 1) * .8]], .11, .02, 14, 6); geo.own = true; const o = new THREE.Mesh(geo, rootFx.m || (rootFx.m = pbr('wood', '#8fa35a'))); o.castShadow = true; o.position.set(x, g, z); addLive(o, 2, k => { o.scale.y = Math.max(.01, Math.min(1, k * 14) * Math.min(1, (1 - k) * 5)); }); }

// ============================================================ LINGERING AREAS
function stepZones(dt) {
  for (let i = zones.length - 1; i >= 0; i--) {
    const z = zones[i]; if (z.custom) { if (z.step(dt) === false) zones.splice(i, 1); continue; } const { sp, e } = z.c, el = EL[sp.el];
    if (z.meteor) { if (T >= z.meteor) { zones.splice(i, 1); const p = z.p, q = v3(p.x, p.y + .6, p.z); sfx('boom', p, 1.7); sfx(sp.el + '_i', p, 1.6); shakeAt(p, 1.3, 60); wave(q, 2.200, .8); flash(v3(p.x, p.y + 3, p.z), el.c, 700, .9, 40); shock(p, z.r * 1.500, el.c, .8); shock(p, z.r, el.c2, .5); bubble(q, z.r * .9, el.c, .5); fxImpact(sp, q, 3, false); decal(p, z.r * 1.05, sp.el, 20); FX.flashA = .22 * clamp(1 - camera.position.distanceTo(p) / 50, 0, 1); FX.flashC.set(el.c2); for (let k = 0; k < 3; k++) debris(q, 14, 9, .3, sp.el === 'fire' ? '#5a3a30' : '#9a8064'); if (sp.el === 'earth') for (let k = 0; k < 34; k++) { const a = rnd(6.28), r = Math.sqrt(Math.random()) * z.r; spike(v3(p.x + Math.cos(a) * r, p.y, p.z + Math.sin(a) * r), rnd(1, 3.200) * (1.2 - r / z.r * .6), 'earth', r / z.r * .16, 2, rnd(6.28)); } burst(q, 40, { spd: [4, 16], flat: .3, life: [.7, 1.600], s0: 1.2, s1: 3.300, tile: 2, c: sp.el === 'fire' ? [.07, .045, .04] : [.38, .3, .21], a: .5, add: 0, drag: 2.600, up: 1.500 }); if (sp.el === 'fire') burst(q, 60, { spd: [3, 15], life: [.4, 1], s0: 1.600, s1: .3, tile: 3, c: el.l, c2: el.l2, hdr: 2.2, drag: 2.600, up: 4 }); if (METEOR_OUT[sp.id]) METEOR_OUT[sp.id](z.c, p, z.r); inRadius(z.c, p, z.r, (u, D) => ctxHurt(z.c, u, sp.dmg * lerp(1, .55, D / z.r), { st: sp.st, kb: sp.launch ? v3(0, sp.launch, 0) : away(u, p, sp.kb, 7) }), 4.500); } continue; }
    if (T > z.u) { zones.splice(i, 1); if (flavour(ZONE_END, sp)) flavour(ZONE_END, sp)(z.c, z.p, z.r); continue; } if (T < z.on) continue; const p = z.p, r = z.r, any = () => { const a = rnd(6.28), q = Math.sqrt(Math.random()) * r; return [p.x + Math.cos(a) * q, p.z + Math.sin(a) * q]; };
    z.fx += dt * (Q ? 1 : .45); const rate = .016 * 25 / (r * r) * (r > 12 ? 4 : sp.cat === 'ult' ? .55 : .95);
    while (z.fx > rate) {
      z.fx -= rate; const [x, zz] = any(), p = TILES.length ? overTiles(z.p, x, zz) : z.p;
      if (flavour(ZONE_FX, sp)) flavour(ZONE_FX, sp)(x, p.y, zz, p, r);
      else if (sp.el === 'holy') { P(x, p.y + .1, zz, 0, rnd(1, 2.600), 0, 1.200, Math.random() < .3 ? .2 : .07, .03, Math.random() < .3 ? 9 : 14, Math.random() < .5 ? EL.holy.l : EL.holy.l2, .9, { hdr: 2, fin: .2 }); if (Math.random() < .12) P(x, p.y + 2, zz, 0, .5, 0, 1, 1, 1, 15, EL.holy.l, .3, { hdr: 1.500, rot: Math.PI / 2, fin: .4 }); }
        else if (sp.el === 'time') { P(x, p.y + rnd(2.500, 4.500), zz, 0, -2.400, 0, rnd(.9, 1.500), .05, .04, 14, Math.random() < .8 ? EL.time.l2 : EL.time.l, 1, { hdr: 1.900, fin: .2 }); }
    else if (sp.id === 'healingbloom') { P(x, p.y + .1, zz, 0, rnd(.6, 1.600), 0, 1.300, .13, .05, Math.random() < .4 ? 13 : Math.random() < .5 ? 8 : 14, Math.random() < .5 ? [.4, 1, .45] : [1, .75, .9], .9, { hdr: 1.500, rot: 0, fin: .2 }); }
      else if (sp.el === 'fire') { P(x, p.y + .1, zz, rnd(-.3, .3), rnd(1.500, 3.200), rnd(-.3, .3), rnd(.4, .8), rnd(.5, 1), .1, 3, el.l, .7, { hdr: 1.900, rot: rnd(-.4, .4), fin: .15 }); if (Math.random() < .15) P(x, p.y + .5, zz, rnd(-.5, .5), rnd(2, 4), rnd(-.5, .5), 1.4, .04, .01, 14, el.l2, 1, { hdr: 4 }); if (Math.random() < .1) P(x, p.y + 1, zz, 0, 1.8, 0, 1.500, .7, 2, 2, [.04, .03, .03], .35, { add: 0 }); }
      else if (sp.el === 'ice') { const a = Math.atan2(zz - p.z, x - p.x), d = Math.hypot(x - p.x, zz - p.z); P(x, p.y + rnd(.2, 5), zz, -Math.sin(a) * (5 + d), rnd(-5, -1), Math.cos(a) * (5 + d), rnd(.4, .8), .1, .1, Math.random() < .5 ? 5 : 4, el.l2, .9, { hdr: 1.500, spin: 8, add: .4, fin: .2 }); if (Math.random() < .35) P(x, p.y + rnd(.2, 3.500), zz, -Math.sin(a) * 5, 0, Math.cos(a) * 5, 1, 1.2, 2.200, 2, [.6, .8, .95], .2, { add: .25, fin: .3 }); }
      else if (sp.trees) { P(x, p.y + rnd(.2, 4), zz, rnd(-.6, .6), rnd(-.5, .1), rnd(-.6, .6), 1.800, .11, .09, Math.random() < .6 ? 8 : 14, Math.random() < .6 ? [.35, .6, .12] : EL.nature.l2, .9, { hdr: 1.200, add: .2, spin: 4, fin: .2 }); }
      else if (sp.el === 'nature') { P(x, p.y + rnd(.1, 1.600), zz, rnd(-.4, .4), rnd(.1, .6), rnd(-.4, .4), rnd(1, 2), .7, 1.500, 2, [.32, .5, .08], .26, { add: .15, fin: .3 }); if (Math.random() < .5) P(x, p.y + rnd(0, 2), zz, rnd(-.6, .6), rnd(0, .8), rnd(-.6, .6), 1.500, .06, .03, 14, el.l2, .9, { hdr: 2, fin: .3 }); }
      else if (sp.el === 'gravity') { P(x, p.y + rnd(3, 5), zz, 0, -14, 0, .3, .05, .03, 15, EL.gravity.l, .8, { hdr: 2, str: .09 }); if (Math.random() < .3) P(x, p.y + .15, zz, 0, 0, 0, .6, .4, .9, 2, [.03, .01, .07], .6, { add: 0, fin: .3 }); }
      else if (sp.el === 'water') { const a = Math.atan2(zz - p.z, x - p.x), d = Math.hypot(x - p.x, zz - p.z), w = 9 - d * .7; P(x, p.y + .2 + (d / r) * .5, zz, -Math.sin(a) * w - Math.cos(a) * 2, rnd(0, 1.200), Math.cos(a) * w - Math.sin(a) * 2, rnd(.3, .6), .13, .05, 14, Math.random() < .5 ? [.6, .92, .95] : [.12, .6, .66], .8, { add: .3, grav: 3 }); }
      else if (sp.el === 'void') { const w = Math.random() < .3; P(x, p.y + .1, zz, rnd(-.2, .2), rnd(.6, 2), rnd(-.2, .2), rnd(.9, 1.800), .35, 1, w ? 11 : 2, w ? EL.void.l : [.012, .002, .006], .6, { add: w ? 1 : 0, hdr: 1.500, fin: .2 }); if (Math.random() < .3) P(x, p.y + .1, zz, 0, rnd(1, 3), 0, 1.200, .05, .02, 14, EL.void.l, 1, { hdr: 3 }); }
      else if (sp.el === 'storm') { if (Math.random() < .5) P(x, p.y + rnd(6, 8), zz, rnd(-1, 1), 0, rnd(-1, 1), 1.2, 1.600, 3, 2, [.07, .08, .14], .5, { add: 0, fin: .3 }); P(x, p.y + 6, zz, 0, -22, 0, .3, .03, .02, 15, [.6, .7, 1], .6, { hdr: 1.500, str: .06 }); }
    }
    if (sp.strikes) { if (T >= z.strike) { z.strike = T + sp.strikes; const L = [...foes(e.team)].filter(u => Math.hypot(u.pos.x - p.x, u.pos.z - p.z) < r); const u = L.length && z.R() < .62 ? L[Math.floor(z.R() * L.length)] : null; const [x, zz] = u ? [u.pos.x, u.pos.z] : any(); const q = v3(x, u ? u.pos.y : p.y, zz); lightning(v3(x + rnd(-2, 2), p.y + 13, zz + rnd(-2, 2)), q, el.c, .4, .3, .06); fxImpact('storm', q, 1.300, true); sfx('storm_i', q, 1.2); decal(q, 1.3, 'storm', 6); inRadius(z.c, q, 2.200, w => ctxHurt(z.c, w, sp.dmg, { kb: v3(0, 2, 0) })); } continue; }
    if (T >= z.tick) { z.tick = T + .5; if (sp.heal) for (const u of ents.values()) if (z.c.own && u.team === e.team && alive(u) && Math.hypot(u.pos.x - p.x, u.pos.z - p.z) < r && Math.abs(u.pos.y - p.y) < 3) giveHeal(e, u, sp.heal * .5 * z.c.pw); if (sp.dmg) inRadius(z.c, p, r, u => ctxHurt(z.c, u, sp.dmg * .5, { st: sp.st, zone: 1 }), 3.500); }
  }
  for (let i = guards.length - 1; i >= 0; i--) if (guards[i].u < T) guards.splice(i, 1); for (let i = curtains.length - 1; i >= 0; i--) if (curtains[i].u < T) curtains.splice(i, 1);
  for (let i = domes.length - 1; i >= 0; i--) if (domes[i].u < T) domes.splice(i, 1); for (let i = W.temp.length - 1; i >= 0; i--) if (W.temp[i].u < T) W.temp.splice(i, 1);
}

// ============================================================ DAMAGE. The caster's machine decides what was hit, the host decides what it does
function hurt(by, u, sp, amt, o = {}) {
  if (sp.third) { by.triN = by.triU === u.id ? by.triN + 1 : 1; by.triU = u.id; if (by.triN % 3 === 0) { o.st = sp.third; amt += sp.strike3 || 0; if (sp.el === 'void') lidsShut(u); else thirdTick(by, u); } }
  if (sp.el === 'necro' && sp.cat === 'pri') { by.prey = u; by.preyT = T; }   // his skeletons turn on whoever this was
  if (MS.ph !== 'fight') return; const leech = (o.leech || sp.leech || 0) + .06 * (by.build.pas.vam || 0) + hungerOf(by), k = o.kb; const d = [by.id, u.id, sp.i, +amt.toFixed(1), k ? r2(k.x) : 0, k ? r2(k.y) : 0, k ? r2(k.z) : 0, o.st ? o.st[0] : 0, o.st ? o.st[1] : 0, o.st ? o.st[2] || 1 : 0, +leech.toFixed(2)];
  if (isHost()) EV.hit(d); else netEmit('hit', d);
}
// a green plus on your own screen when your main spell reaches a teammate, even one with full health
function mendMark(c, u) { if (c.e === me && c.own && u !== me && c.sp.cat === 'pri' && !DRY.on) ui.hitmark('mend'); }
function giveHeal(by, u, amt) { const d = [by.id, u.id, +amt.toFixed(1)]; if (isHost()) EV.hl(d); else netEmit('hl', d); }
const unit = id => ents.get(id) || minions.get(id) || echoes.get(id);
EV.hl = d => { const u = unit(d[1]); if (!u || !alive(u) || !body(u) || !(d[2] > 0)) return; const a = Math.min(has(u, 'venom') ? d[2] * .65 : d[2], u.maxHp - u.hp, 200); if (a <= 0) return; u.hp += a; const by = unit(d[0]), R = !d[3] && by && MS.ph === 'fight' ? row(by.minion ? by.by : by.id) : null; if (R) { R[14] = (R[14] || 0) + a; H.stats = 1; } if (by) aided(u, by.minion ? by.by : by.id); bcast('heal', [u.id, Math.round(a), d[0]]); };
EV.heal = d => { const u = unit(d[0]); if (!u) return; const by = ents.get(d[2]); if (by && by !== u && by.local && !u.minion && by.team === u.team) chargeUlt(by, d[1] * .6); if (!isHost()) u.hp = Math.min(u.maxHp, u.hp + d[1]); const p = v3(u.pos.x, u.pos.y + 1, u.pos.z); burst(p, 4, { spd: [.2, .7], rad: .5, up: 1.6, life: [.6, 1], s0: .13, s1: .05, tile: 13, c: [.4, 1, .5], hdr: 1.7, rot: 0 }); if (me && (u === me || d[2] === me.id)) ui.num(u, '+' + d[1], '#8dffab'); };
EV.hit = d => { // host only
  let [bid, uid, si, amt, kx, ky, kz, st, sd, sv, leech] = d; const u = unit(uid), by = unit(bid), sp = SPELLS[SPELL_IDS[si]]; if (!u || !alive(u) || MS.ph !== 'fight' || !(amt >= 0) || !sp || (by && by.team === u.team) || has(u, 'encase') || (body(u) && (has(u, 'safe') || has(u, 'loom') || has(u, 'puzzled')))) return; if (d[11] !== 2 && (inField(u.pos) || (by && REACH.includes(sp.kind) && inField(by.pos)))) return; if (!d[11] && spunAway(u, by, sp)) return; if (by && !d[11] && (hostParry(u, by, sp, bid) || hostMirror(u, by, sp, bid))) return; let a = d[11] ? Math.min(amt, 400) : hardened(u, by, sp, Math.min(amt, 400)), ab = 0;
  if (!d[11]) a += spentMarks(u, sp);   // venom set off, stitches torn out
  if (stopped(u) && !d[11]) { u.held = (u.held || 0) + a; u.heldBy = [bid, si]; if (!u.minion && by) { const o = by.minion ? by.by : by.id; u.lastHit = { by: o, si, t: T }; u.assist.set(o, T); } bcast('held', [uid, Math.round(a)]); return; }   // Stop the World: it all lands at once when time starts again
  if (by && LUCK.pay && LUCK.pay.team === by.team && LUCK.pay.u > T) a *= 1.25;   // payday
  if (u.kind === 'wardstone') a *= WARDSTONE.soft;
  if (sp.el === 'fire' && !d[11] && has(u, 'burn')) a *= 1.1;   // Pyromancers: burning things burn better
  if (!d[11]) a *= wakesUp(u, sp) * inStars(u, by, sp);   // Dread, on somebody Lull has made drowsy
  a = eased(u, by, sp, a, d[11]);   // help from a teammate: see 86_zzf_support.js
  if (body(u) && u.shield > 0 && u.shieldU > T) { ab = Math.min(u.shield, a); u.shield -= ab; soaked(u, ab); if (u.shieldSp && u.shieldSp.reflect && by && !d[11]) { const b = [uid, bid, u.shieldSp.i, +(a * u.shieldSp.reflect).toFixed(1), 0, 0, 0, 0, 0, 0, 0, 1]; setTimeout(() => EV.hit(b), 60); } }
  if (ab > 0 && u.shieldSp && (u.shieldSp.blind || u.shieldSp.back) && by && !by.minion && !d[11] && T - (by.vb || -9) > 2.500) { by.vb = T; const b = [uid, bid, u.shieldSp.i, 5, 0, 0, 0, ...(u.shieldSp.back || ['blind', u.shieldSp.blind, 1]), 0, 1]; setTimeout(() => EV.hit(b), 60); }
  if (has(u, 'borrow') && d[11] !== 2 && a > ab) { u.debt = (u.debt || 0) + (a - ab) * .6; u.debt0 = u.debt; ab = a; }   // Borrowed Time
  const real = Math.min(u.hp, a - ab); u.hp -= a - ab; if (u.hp < .5) u.hp = 0;   // less than half a point shows as 0, so it counts as 0
  if (u.hp <= 0) spared(u);
  answered(u, by, sp, a, d[11]);
  foeHurt(u, by, si, real, leech);
  if (has(u, 'mark') && si !== u.st.mark.si) u.st.mark.sum = (u.st.mark.sum || 0) + real; if (!u.minion && by) { const o = by.minion ? by.by : by.id; u.lastHit = { by: o, si, t: T }; u.assist.set(o, T); const R = row(o); if (R) { R[9] += Math.round(real); H.stats = 1; } const gift = sp.passOn ? Math.min(leech, sp.leech) : 0; if (gift && body(by) && alive(by)) EV.hl([bid, mostHurt(by, sp.passOn).id, real * gift]); if (leech > gift && body(by) && alive(by)) EV.hl([bid, bid, real * (leech - gift)]); }
  if (st === 'blind' && sp.third && has(u, 'blind') && u.st.blind.u > T + sd) st = 0;   // a short blink never cuts a longer blindness off
  if (st === 'blind' && !u.minion) sd = r2(sd * (1 - .25 * (u.build.pas.eye || 0)));   // Clear Sight
  st = tickleRule(u, by, sp, st, sd);
  [st, sd, sv] = newRules(u, by, sp, st, sd, sv, d[11]);
  [st, sd, sv] = tameBoss(u, st, sd, sv);
  if (st && (body(u) || st !== 'root')) {
    let tk = T + .5;
    if (st === 'burn' && has(u, 'burn') && u.st.burn.tk) tk = u.st.burn.tk;   // a fresh burn keeps the old tick timer, so rapid hits cannot hold the burn off
    u.st[st] = { u: T + sd, v: sv, by: bid, si, tk };
  }
  bcast('dmg', [uid, bid, si, Math.round(a - ab), Math.round(ab), kx, ky, kz, st, sd, sv, Math.max(0, Math.round(u.hp)), d[11] ? 1 : 0]);
  if (!d[11]) sharePain(u, bid, si, a - ab);
  if (u.hp <= 0) { if (u.minion) { fooled(u, by); killMinion(u); } else killEnt(u, u.lastHit); }
};
EV.dmg = d => {
  const [uid, bid, si, a, ab, kx, ky, kz, st, sd, sv, hp] = d, u = unit(uid), by = unit(bid), sp = SPELLS[SPELL_IDS[si]]; if (!u) return; const real = isHost() ? a + Math.min(0, u.hp) : Math.min(a, Math.max(0, u.hp)); if (!isHost() && !(hp > 0 && u.minion && (isFoe(u) || u.kind === 'wardstone'))) u.hp = hp;   // those are sent as a share of their health instead
  stoneHurt(u);
  if (by && isFoe(u) && sp && sp.cat !== 'ult' && a + ab > 0) { const o = by.minion ? ents.get(by.by) : by; if (o && o.local) chargeUlt(o, (a + ab) * .45); }   // there are far more of them to hit than there are wizards in a match
  if (by && !u.minion && sp && sp.cat !== 'ult' && by.kind !== 'echo') { const o = by.minion ? ents.get(by.by) : by; if (o && o.local && o.team !== u.team) chargeUlt(o, real + ab); }
  const p = v3(u.pos.x, u.pos.y + chestY(u), u.pos.z), el = EL[(sp || {}).el || 'arcane'];
  if (isMode('range')) rangeHit(by, a + ab);
  if (!d[12]) { countMarks(u, by, sp, st, bid); fighterHit(u, by, sp, a + ab); }
  else if (sp && TICK_FX[sp.id]) TICK_FX[sp.id](u, a);
  u.model.hit(); u.hurtT = T; if (st && !isHost()) u.st[st] = { u: T + sd * (st === 'blind' && u === me ? 1 - .25 * (me.build.pas.eye || 0) : 1), v: sv, si, by: bid }; if (st === 'laugh' || st === 'grab') caught(u, st); if (st === 'dance' || st === 'roll' || st === 'silence' || st === 'baby' || st === 'dream' || PZ_STATES.has(st)) struck(u, st, by); if (st === 'freeze') { fxImpact('ice', p, 1.3); u.vel.set(0, 0, 0); } if (st === 'float') { if (T - (u.fT || -9) > 1.700) u.fy = u.pos.y; u.fT = T; u.vel.set(0, 0, 0); if (u.dash) u.dash = null; fxImpact('gravity', p, 1); } if (st === 'blind') { burst(v3(u.pos.x, u.pos.y + 1.650, u.pos.z), 10, { spd: [.2, .8], rad: .3, life: [.7, 1.4], s0: .4, s1: .9, tile: 2, c: [.01, .001, .004], a: .9, add: 0 }); if (u === me) sfx('void_i', null, .8); } if (st === 'root') showHold(u, sp, sd);
  if (ab > 0 && body(u)) { u.model.shield.material.uniforms.hit.value = 1; if (!isHost()) u.shield = Math.max(0, u.shield - ab); burst(p, 6, { spd: [2, 5], life: [.2, .4], s0: .1, s1: .02, tile: 9, c: el.l2, hdr: 2 }); }
  if (sp && sp.popup && ky > 5) bounced(u);
  if (kx || ky || kz) { if (u.local && body(u) && !has(u, 'freeze')) { if (u.dash) u.dash = null; const kf = shoveK(u) * steady(u); u.vel.x += kx * kf; u.vel.z += kz * kf; u.vel.y = Math.max(u.vel.y, ky); if (ky > 2) u.g = false; u.kbT = T + .35; } else if (u.minion && drives(u)) { u.kv.set(kx, 0, kz).multiplyScalar(u.kind === 'skel' ? .8 : .15); } }
  if (me && by && u !== me && (by === me || by.by === me.id)) { if (a > 0) ui.num(u, a, a >= 40 ? '#ffb13d' : '#fff', a >= 40); if (ab > 0) ui.num(u, ab, '#a9d8ff'); if (a + ab > 0) ui.hitmark(d[12] || by !== me ? 'tick' : ab > a ? 'shield' : a >= 40 ? 'big' : 'hit'); }
  if (!d[12]) weighty(u, by, a + ab);
  if (u === me && a + ab > 0) { FX.hurt = Math.min(1, FX.hurt + (a + ab * .3) / 45); if (save.shake) FX.shake = Math.min(1, FX.shake + (a + ab) / 90); sfx('hurt', null, clamp(a / 40, .3, 1)); ringEars(a / 60); if (by && by !== me) ui.dir(by.pos); }
};
function killEnt(u, lh) { // host only
  if (u.dead || undone(u)) return; doomPaid(u); u.dead = true; u.hp = 0; const by = lh && T - lh.t < 7 ? lh.by : 0, si = lh ? lh.si : -1, R = row(u.id); R[7]++; const kr = row(by); if (kr && by !== u.id) { kr[6]++; if (noTeams()) MS.sc[sideOf(kr)]++; if (isMode('swap')) (H.turns = H.turns || []).push(by); bcast('gold', [by, 150, 'kill']); } for (const [id, t] of u.assist) if (id !== by && T - t < 9) { const r = row(id); if (r) { r[8]++; bcast('gold', [id, 75, 'assist']); } } thankHelpers(by, u); u.assist.clear(); u.lastHit = null; passItOn(u);
  modeDeath(u, by); let resp = 0; if (!isMode('tdm')) { resp = respawnSecs(); u.respawn = T + resp; } else if (MS.pool[u.team] > 0) { MS.pool[u.team]--; resp = 4.5; u.respawn = T + resp; } else u.respawn = 0; pushRoster(); bcast('die', [u.id, by || 0, u.pos.y < -9 && si >= -1 ? -1 : si, resp, MS.pool[0], MS.pool[1], r2(u.pos.x), r2(u.pos.y), r2(u.pos.z)]);
}
EV.die = d => {
  const u = ents.get(d[0]), by = ents.get(d[1]); if (!u) return; const sp = SPELLS[SPELL_IDS[d[2]]]; u.dead = true; u.hp = 0; u.shield = 0; u.shieldCtx = null; u.st = {}; u.dash = null; u.leap = null; u.respawn = d[3] ? T + d[3] : 0; if (!isHost()) MS.pool = [d[4], d[5]]; const p = v3(u.pos.x, u.pos.y + 1, u.pos.z);
  if ((d[2] >= 0 || d[2] < -1) && u.pos.y > -9) { const el = sp ? sp.el : 'arcane'; fxImpact(el, p, 2, true); burst(p, 46, { spd: [.6, 3.500], rad: .7, up: 2.4, life: [.7, 1.900], s0: .13, s1: .02, tile: 14, c: colLin(TEAMS[u.team].col), c2: EL[el].l2, hdr: 3, drag: 1.500 }); burst(p, 10, { spd: [.5, 2], rad: .4, up: 1, life: [1, 1.900], s0: .5, s1: 1.4, tile: 2, c: [.05, .04, .06], a: .5, add: 0, drag: 2 }); if (u !== me) sfx('die', p, 1.6); }
  u.model.root.visible = false; ui.feed(by, u, d[2]); if (by === me && by && u !== me) { ui.banner('', 'You broke ' + u.name, 1.6, 1); ui.hitmark('kill'); FX.chroma = .5; FX.stopU = T + .12; FX.kick = Math.max(FX.kick, .9); } if (u === me) { ui.death(by && by !== me ? by : null, d[2], d[7] < -9); sfx('mark_death'); CAM.dead = T; CAM.killer = by; drawRecap(by, d[2]); planKillCam(by, d[2]); }
  if (isMode('tdm') && MS.pool[u.team] === 0 && MS.ph === 'fight' && !u.respawn) { let n = 0; for (const e of ents.values()) if (e.team === u.team && !e.dead) n++; if (n === 1 && me && me.team === u.team && !me.dead) ui.banner('Last one standing', 'Your team is counting on you', 2.500); }
};
EV.gold = d => { const e = ents.get(d[0]); if (!e || !e.local || isMode('range') || isMode('swap')) return; e.gold += d[1]; if (d[2] === 'late' && MS.ph !== 'shop') { const had = e.gold; basicKit(e); e.lateKit = had - e.gold; } if (e === me) { ui.gold(d[1], d[2]); } };
EV.spawn = d => {
  const e = ents.get(d[0]); if (!e) return; e.pos.set(d[1], d[2], d[3]); e.home = { x: d[1], y: d[2], z: d[3], u: T + 3 }; e.vel.set(0, 0, 0); e.yaw = d[4]; e.pitch = 0; e.dead = false; e.maxHp = d[5]; e.hp = e.maxHp; e.shield = 0; e.shieldU = 0; e.shieldCtx = null; e.st = { safe: { u: T + SAFE, v: 1 } }; e.buf.length = 0; e.respawn = 0; e.g = true; e.dash = null; e.leap = null; e.warp = null; e.inv = T + 1.500; e.model.root.visible = true; e.ai = null; enterHaven(e);
  if (d[6]) { e.cd = {}; if (MS.rd <= 1) e.ult = 0; } const c = TEAMS[e.team].col, p = v3(d[1], d[2], d[3]); runeCircle(p, c, 1.6, 1.3); burst(v3(p.x, p.y + .2, p.z), 24, { spd: [.1, .5], rad: 1, up: 4, life: [.5, 1.1], s0: .09, s1: .02, tile: 14, c: colLin(c), hdr: 3 }); if (e === me) { CAM.yaw = e.yaw; CAM.pitch = -.08; CAM.jump = 1; sfx('arcane_c', null, .7); }
};
// Free For All: come back somewhere quiet. Only ground that can be walked to from a team spawn counts
function mainGround() {
  if (W.mainOf !== W.nodes) { W.mainOf = W.nodes; const a = nearNode(W.out || W.spawns[0][0]), seen = new Set([a.i]), q = [a.i]; while (q.length) for (const [n] of W.nodes[q.pop()].e) if (!seen.has(n)) { seen.add(n); q.push(n); } const from = W.nodes.map(() => []), home = new Set([a.i]), r = [a.i]; for (const n of W.nodes) for (const [m] of n.e) from[m].push(n.i); while (r.length) for (const n of from[r.pop()]) if (!home.has(n)) { home.add(n); r.push(n); }   // and there has to be a way back
    W.main = [...seen].filter(i => home.has(i)).map(i => W.nodes[i]).filter(n => n.y > -3 && n.e.some(([m]) => W.nodes[m].e.some(([k]) => k === n.i))); }
  return W.main;
}
function quietSpot(e) {
  mainGround();
  let b = null, bs = -1e9; for (let i = 0; i < 40; i++) { const n = pick(W.main), p = v3(n.x, n.y, n.z); if (W.holes.some(h => Math.hypot(h.x - n.x, h.z - n.z) < h.r + 2) || shaftNear(p, 2)) continue; let d = 60, seen = 0; for (const o of ents.values()) if (o !== e && !o.dead) { const k = o.pos.distanceTo(p); d = Math.min(d, k); if (k < 40 && los(v3(p.x, p.y + 1.4, p.z), eye(o))) seen++; } const s = Math.min(d, 34) - seen * 9 + rnd(4); if (s > bs) { bs = s; b = p; } }
  return b || W.spawns[0][0];
}
function spawnEnt(e, reset) { if (e.dummy) { spawnDummy(e); return; } if (inRange() && rangeSpawn(e)) return;
  if (noTeams()) { const p = quietSpot(e); bcast('spawn', [e.id, r2(p.x), r2(p.y), r2(p.z), +Math.atan2(-p.x, -p.z).toFixed(2), e.peer !== NET.id && !e.bot && !isMode('swap') ? e.wantHp || BASE_HP : maxHpOf(e.build), reset ? 1 : 0]); return; }
  const L = W.spawns[e.team]; let b = L[0], bd = -1; for (const s of L) { let d = 99; for (const o of ents.values()) if (o !== e && !o.dead) d = Math.min(d, o.pos.distanceTo(s)); d += rnd(1); if (d > bd) { bd = d; b = s; } } bcast('spawn', [e.id, r2(b.x), b.y, r2(b.z), e.team ? 0 : Math.PI, e.peer !== NET.id && !e.bot && !isMode('swap') ? e.wantHp || BASE_HP : maxHpOf(e.build), reset ? 1 : 0]); }
EV.boom = d => { const e = ents.get(d[0]), sp = SPELLS[SPELL_IDS[d[1]]]; if (!e || !sp) return; const p = v3(d[3], d[4], d[5]), c = { e, sp, rk: d[2], pw: d[6], own: e.local }, r = sp.br || sp.r, dm = sp.burst || sp.dmg; const q = v3(p.x, p.y + .7, p.z); fxImpact(sp, q, 2.200, true); shock(p, r * 1.3, EL[sp.el].c, .55); decal(p, r * .8, sp.el, 10); sfx('boom', p, .6); sfx(sp.el + '_i', p, 1.4); shakeAt(p, .6); if (sp.el === 'earth') for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; spike(v3(p.x + Math.cos(a) * r * .75, p.y, p.z + Math.sin(a) * r * .75), rnd(.7, 1.500), 'earth', .02, 1.1, a); } inRadius(c, p, r, u => ctxHurt(c, u, dm, { kb: away(u, p, sp.kb || 6, 4), st: sp.st })); if (BOOM_FX[sp.id]) BOOM_FX[sp.id](c, p); };
const boomAt = (e, c) => bcast('boom', [e.id, c.sp.i, c.rk, r2(e.pos.x), r2(e.pos.y), r2(e.pos.z), c.pw]);
EV.pk = d => { const p = W.packs[d[0]], e = ents.get(d[1]); if (!p) return; p.up = false; p.ready = T + PACK_CD[p.k]; if (!e) return; healFx(e); };
EV.pu = d => { const p = W.packs[d[0]]; if (p) { p.up = true; flash(v3(p.p.x, p.p.y + 1, p.p.z), '#ff5a50', 30, .5); } };

// ============================================================ SUMMONED CREATURES
// ---- WHO RUNS A SUMMON
// The player who called it up does: their machine moves it, picks its targets and says what it hits, so a big army costs the host nothing.
// The host still keeps its health and how long it lasts, and tells everybody where it is. Computer wizards' summons run on the host.
// If a player's machine goes quiet for QUIET seconds (a hidden tab, a lost connection), the host runs theirs until it is back
const QUIET = 1.5;
const SUMMONS_EACH = 20;   // the most one player can have out. One more sends the oldest away
// host: makes room for one more
function roomForSummon(e) {
  const mine = [...minions.values()].filter(m => m.by === e.id);
  while (mine.length >= SUMMONS_EACH) killMinion(mine.shift());
}
// how many the host tells everybody about. The live room only carries small messages, a direct link can take them all
const summonsTold = () => NET.mode === 'room' ? 24 : SUMMONS_EACH * 8;
function drives(m) {
  const e = ents.get(m.by);
  if (!isHost()) return !!e && e === me;
  return !e || e.local || T - Math.max(m.born, m.heard || 0) > QUIET;
}
// a hit by a summon I run: the host works out what it does
const minionHit = d => { if (isHost()) EV.hit(d); else netEmit('hit', d); };
const summonSpell = kind => { for (const id of SPELL_IDS) if (SPELLS[id].unit === kind) return SPELLS[id]; return kind === 'echo' ? SPELLS.paradox : null; };
// what the player's own machine has to know about something the host has just announced
function summonStats(kind, by) { const e = ents.get(by), sp = summonSpell(kind); return sp ? { sp, dmg: (sp.dmg || 0) * ((e && e.sumPw && e.sumPw[kind]) || 1) } : {}; }
const packMinion = m => [m.id, Math.round(m.pos.x * 50), Math.round(m.pos.y * 50), Math.round(m.pos.z * 50), Math.round(m.yaw * 100), m.atN, Math.round((m.pitch || 0) * 100)];
// host: where a player says their own summons are
function heardMinions(from, L) {
  for (const a of L) {
    const m = minions.get(a[0]), o = m && ents.get(m.by);
    if (!o || o.peer !== from) continue;
    if (T - Math.max(m.born, m.heard || 0) > QUIET) m.buf.length = 0;
    m.heard = T;
    minionSnap(m, a[1], a[2], a[3], a[4], a[6]);
    if (a[5] !== m.atN) { m.atN = a[5]; m.model.attack && m.model.attack(); }
  }
}
function minionSnap(m, x, y, z, yaw, pitch = 0) {
  const l = m.buf[m.buf.length - 1], q = { t: T, x: x / 50, y: y / 50, z: z / 50, yaw: yaw / 100, p: pitch / 100, g: 1 };
  if (l) { const dt = Math.max(.02, T - l.t); q.vx = (q.x - l.x) / dt; q.vz = (q.z - l.z) / dt; }
  m.buf.push(q);
  if (m.buf.length > 10) m.buf.shift();
}
// Everything a wizard builds or calls up is painted for whoever is looking: green if it is on your side, red if it is not
const FRIEND = '#3ddc62', ENEMY = '#ff3226', sideCol = team => !me ? TEAMS[team].col : me.team === team ? FRIEND : ENEMY;
function footMark(m) { if (m.model.foot) return; m.model.foot = 1; const col = sideCol(m.team), o = new THREE.Mesh(lkGeo('ftG', () => new THREE.RingGeometry(.8, 1, 40).rotateX(-Math.PI / 2)), lkMat('ft' + col, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.500), transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false }))); o.renderOrder = 10; o.scale.setScalar((m.r + .3) / (m.model.root.scale.x || 1)); o.position.y = .07; m.model.root.add(o); }
// frees a summon's own shapes. The ones everything shares, and the machines' (kept as patterns), stay
// summoned creatures take tens of milliseconds to build, so a few of each are made before the fight, and the fallen are kept to be used again
const SPARE = new Map(), spareKey = (kind, col) => kind + col, reusable = kind => kind !== 'echo' && !isCopy(kind) && !UNIT[kind].turn;
const takeModel = (kind, col, by) => { const L = reusable(kind) && SPARE.get(spareKey(kind, col)); return L && L.length ? L.pop() : Object.assign(UNIT[kind].make(col, by), { col }); };
function keepModel(kind, M) { const k = spareKey(kind, M.col), L = SPARE.get(k) || (SPARE.set(k, []), SPARE.get(k)); if (L.length > (isMode('last') ? 9 : 3)) return false; M.root.visible = true; L.push(M); return true; }
function readyModels() { if (isMode('last') && readyFoes()) return true; const S = new Set(MS.ps.map(r => r[3])); if (S.has('bomb') && !readyModels.b) { readyModels.b = 1; prime(readyDrills()); return true; } if (S.has('void') && !readyModels.v) { readyModels.v = 1; const g = new THREE.Group(); for (const m of [voidRock(), pitRock()]) { const o = new THREE.Mesh(G.rock[0], m); o.castShadow = o.receiveShadow = true; g.add(o); } prime(g); return true; } for (const id of SPELL_IDS) { const s = SPELLS[id]; if (!s.unit || !UNIT[s.unit] || (s.kind !== 'summon' && !UNIT[s.unit].nest) || !S.has(s.el) || !reusable(s.unit)) continue; for (const c of [FRIEND, ENEMY]) { const k = spareKey(s.unit, c), n = Math.min(4, s.n || 1); if ((SPARE.get(k) || []).length >= n) continue; const M = Object.assign(UNIT[s.unit].make(c), { col: c }); keepModel(s.unit, M); prime(M.root); return true; } } return false; }
function dropModel(m) { m.model.dispose(); if (reusable(m.kind) && keepModel(m.kind, m.model)) return; if (UNIT[m.kind].turn || m.kind === 'echo' || isCopy(m.kind)) return; const keep = new Set([...Object.values(LK), ...G.rock, ...Object.values(G)]); m.model.root.traverse(o => { if (o.isMesh && !keep.has(o.geometry)) o.geometry.dispose(); }); }
class Minion {
  constructor(id, kind, team, p, yaw, o = {}) { this.id = id; this.minion = true; this.kind = kind; this.team = team; this.pos = p.clone(); this.yaw = yaw; this.vel = v3(); this.kv = v3(); this.st = {}; this.hp = o.hp || 60; this.maxHp = this.hp; this.by = o.by; this.dmg = o.dmg; this.u = o.u; this.sp = o.sp; this.dead = false; this.model = takeModel(kind, sideCol(team), o.by); this.home = p.clone(); if (UNIT[kind].area) this.ring = guardRing(p, UNIT[kind].area, sideCol(team), o.u ? o.u - T : 30); this.h = this.model.h; this.r = this.model.r; if (kind !== 'echo' && !isCopy(kind)) footMark(this); scene.add(this.model.root); this.model.root.position.copy(p); this.born = T; this.at = 0; this.atN = 0; this.buf = []; this.sp2 = 0; if (kind === 'echo') asWizard(this); }
}
function killMinion(m) { if (!isHost()) return; m.dead = true; foeFell(m); goneMinion(m); minions.delete(m.id); }
function goneMinion(m) { const p = v3(m.pos.x, m.pos.y + m.h * .5, m.pos.z); if (m.ring) m.ring.dead = true; if (m.kind === 'wardstone') stoneFell(m); if (m.kind === 'echo') { echoBlast(m); m.dead = true; echoes.set(m.id, m); clockFace(p, 1.500, .7, 3, v3(Math.sin(m.yaw), 0, Math.cos(m.yaw)), 1.2); sands(m.pos, 1, 40, 1.500); } if (m.kind === 'falseface') fakeBurst(m); if (m.kind === 'shadepin') unpinnedBy(m); if (m.kind === 'standin') standInGone(m); if (m.kind === 'tower') lightPillar(m.pos, 2.400, .9); fxImpact(UNIT[m.kind].el, p, m.kind === 'skel' || m.kind === 'echo' ? 1.2 : 2.500); if (m.kind === 'skel') burst(p, 12, { spd: [2, 5], up: 2, life: [.6, 1.1], s0: .13, s1: .1, tile: 12, c: [.75, .7, .55], add: 0, grav: 13, spin: 9 }); sfx('necro_i', p, .7); dropModel(m); }
const padNear = p => W.pads.find(d => Math.abs(d.p.y - p.y) < 1 && Math.hypot(d.p.x - p.x, d.p.z - p.z) < 2.500);
EV.padup = d => { if (isHost()) return; const p = v3(d[0], d[1], d[2]); sfx('jump', p, 1.500, .7); shock(p, 2, PAD_C, .35); };   // guests hear and see it too
// walk: only the walking and fighting below, for creatures whose own ai adds to it
function minionAI(m, dt, walk) {
  if (UNIT[m.kind].ai && !walk) { if (T - m.born > .9) UNIT[m.kind].ai(m, dt); return; }
  if (UNIT[m.kind].nest) { nestAI(m, dt); return; }
  if (m.kind === 'standin') { standInAI(m, dt); return; }
  if (m.kind === 'target' || m.kind === 'falseface' || m.kind === 'falseimage' || m.kind === 'shadepin') return;
  if (m.kind === 'echo') { m.local = true; botStep(m, dt); return; } if (T - m.born < .9) return; if (UNIT[m.kind].fixed) { const o = floorCarry(m.pos); if (o) m.yaw += o.da; return UNIT[m.kind].turn ? turretAI(m) : m.kind === 'treant' ? treantAI(m, dt) : towerAI(m); } if (T - m.born < (UNIT[m.kind].wake || 0)) return; let t = null, bd = 1e9; const Y = UNIT[m.kind]; for (const u of foes(m.team)) { if (inScape(u.pos) !== inScape(m.pos)) continue; if (Y.area && (Math.hypot(u.pos.x - m.home.x, u.pos.z - m.home.z) > Y.area || Math.abs(u.pos.y - m.home.y) > 5)) continue; const d = u.pos.distanceTo(m.pos) + (Y.shoot && !(m.seen && m.seen.has(u)) ? 26 : 0); if (d < bd) { bd = d; t = u; } }
  if (Y.shoot) { if (T > (m.seenT || 0)) { m.seenT = T + .2; m.seen = new Set(); const a = v3(m.pos.x, m.pos.y + 1.35, m.pos.z); for (const u of foes(m.team)) if (!has(u, 'hidden') && u.pos.distanceTo(m.pos) < Y.shoot && los(a, v3(u.pos.x, u.pos.y + chestY(u), u.pos.z))) m.seen.add(u); } }
  if (m.foe) [t, bd] = foeTarget(m);
  else if (m.kind === 'skel') { const q = preyOf(m); if (q) { t = q; bd = q.pos.distanceTo(m.pos) + (m.seen && m.seen.has(q) ? 0 : 26); } }
  if (!t && Y.area && Math.hypot(m.home.x - m.pos.x, m.home.z - m.pos.z) > 1.500) { t = { pos: m.home }; bd = 99; } const stop = has(m, 'freeze') || has(m, 'stun') || has(m, 'root') || has(m, 'float') || has(m, 'laugh') || has(m, 'blind'); m.sp2 = 0; let mx = 0, mz = 0;
  if (m.lift && !stop) { const n = m.lift; if (m.g && T > n.t + .15) { m.lift = null; m.rp = 0; } else { const up = m.pos.y > n.y + .3, gx = up ? n.x : n.px, gz = up ? n.z : n.pz, dx = gx - m.pos.x, dz = gz - m.pos.z, L = Math.hypot(dx, dz), v = Math.min(Math.max(Y.spd, 6), L * 8); if (L > .05) { mx = dx / L * v; mz = dz / L * v; } } }   // thrown up by a pad: straight up first, then across
  else if (t && !stop) {
    if (Y.dive && !m.dive && bd > 4.5 && T > (m.upT || 0)) m.dive = true;   // shades go under to close the distance, and come up beneath their prey
    if (m.dive && bd < 2.2) { m.dive = false; m.upT = T + 2; m.at = T + .7; bcast('rise', [m.id]); }
    const reach = m.r + Y.reach; if (Y.shoot && m.seen.has(t)) {   // archers stand and shoot, and give ground when somebody gets close
      const dx = t.pos.x - m.pos.x, dz = t.pos.z - m.pos.z; m.yaw += angDiff(m.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 9); if (bd < 5.5) { const L = Math.hypot(dx, dz) || 1, x = -dx / L, z = -dz / L; if (groundAt(m.pos.x + x, m.pos.z + z, m.pos.y + 1) > m.pos.y - 1) { mx = x * 3; mz = z * 3; m.sp2 = 3; } }
      if (T > m.at) { m.at = T + Y.cd + rnd(.3); m.atN++; m.model.attack(); const q = t; after(Y.wind, () => { if (m.dead || !alive(q) || MS.ph !== 'fight' || has(m, 'stun') || has(m, 'freeze')) return; const D = q.pos.distanceTo(m.pos), V = q.vel || _n.set(0, 0, 0), k = D / 46 * rnd(.35, 1), s = .02 + D * .0012; const ax = m.pos.x + Math.sin(m.yaw) * .5, az = m.pos.z + Math.cos(m.yaw) * .5, tx = q.pos.x + (V.x || 0) * k + rnd(-s, s) * D - ax, ty = q.pos.y + chestY(q) + rnd(-s, s) * D * .6, tz = q.pos.z + (V.z || 0) * k + rnd(-s, s) * D - az; for (const a of m.atN % 3 ? [0] : [-.09, 0, .09]) bcast('arrow', [m.id, r2(ax), r2(m.pos.y + 1.35), r2(az), r2(ax + tx * Math.cos(a) + tz * Math.sin(a)), r2(ty), r2(az + tz * Math.cos(a) - tx * Math.sin(a))]); }); } }
    else if (bd < reach) { m.yaw += angDiff(m.yaw, Math.atan2(t.pos.x - m.pos.x, t.pos.z - m.pos.z)) * Math.min(1, dt * 8); if (T > m.at) { m.at = T + Y.cd; m.atN++; m.model.attack(); const q = t; after(Y.wind, () => { if (m.dead || MS.ph !== 'fight') return; const strike = u => { const k = away(u, m.pos, Y.kb, Y.up); minionHit([m.id, u.id, m.sp.i, m.dmg, r2(k.x), r2(k.y), r2(k.z), 0, 0, 0, 0]); }; if (Y.slam) { bcast('slam', [m.id]); for (const u of foes(m.team)) if (Math.hypot(u.pos.x - m.pos.x, u.pos.z - m.pos.z) < Y.slam + (u.r || .4) && Math.abs(u.pos.y - m.pos.y) < 2.6) strike(u); } else if (alive(q) && q.pos.distanceTo(m.pos) < reach + 1) strike(q); }); } }
    else if (Y.hurl && bd < Y.hurl && bd > 6 && T > (m.hurlT || 0) && los(v3(m.pos.x, m.pos.y + 3.6, m.pos.z), v3(t.pos.x, t.pos.y + 1.2, t.pos.z))) { m.hurlT = T + 2.3; m.atN++; m.model.attack(); m.yaw = Math.atan2(t.pos.x - m.pos.x, t.pos.z - m.pos.z); const fly = .35 + bd / 26, V = t.vel || _n.set(0, 0, 0), x = t.pos.x + (V.x || 0) * fly * .75, z = t.pos.z + (V.z || 0) * fly * .75, g = groundAt(x, z, t.pos.y + 1.5), y = g > -5 ? g : t.pos.y; bcast('rock', [m.id, r2(m.pos.x), r2(m.pos.y + 4.4), r2(m.pos.z), r2(x), r2(y), r2(z), r2(fly)]); }
    else { if (T > (m.rp || 0)) { m.rp = T + .8 + rnd(.3); m.path = t === SIEGE.stone && m.foe ? (bd > 2 ? wayToStone(m) : null) : bd > 3.500 ? path(m.pos, t.pos, true) : null; m.pi = 1; } let gx = t.pos.x, gz = t.pos.z; if (m.path && m.path.length > 1) { let n = m.path[Math.min(m.pi, m.path.length - 1)]; if (Math.hypot(n.x - m.pos.x, n.z - m.pos.z) < .9 && m.pi < m.path.length - 1) n = m.path[++m.pi]; gx = n.x; gz = n.z; if (n.y > m.pos.y + 1.800 && m.g) { const d = padNear(m.pos); if (d) { gx = d.p.x; gz = d.p.z; if (Math.hypot(gx - m.pos.x, gz - m.pos.z) < .6) { launch(m, d); if (isHost()) bcast('padup', [r2(gx), r2(d.p.y), r2(gz)]); m.lift = { x: n.x, y: n.y, z: n.z, px: gx, pz: gz, t: T }; } } } else if (n.y > m.pos.y + STEP && m.g) m.vel.y = 8.500; } const dx = gx - m.pos.x, dz = gz - m.pos.z, L = Math.hypot(dx, dz) || 1, s = (m.dive ? Y.dive : Y.spd) * (has(m, 'slow') ? m.st.slow.v : 1) * (m.quick || 1); mx = dx / L * s; mz = dz / L * s; m.sp2 = s; m.yaw += angDiff(m.yaw, Math.atan2(mx, mz)) * Math.min(1, dt * 8); }
  }
  if (m.g) { floorCarry(m.pos, true); const h = t && !stop && tileAhead(m.pos, t.pos); if (h) m.vel.y = Math.sqrt(2 * GRAV * (h + .5)); }   // creatures spring up onto a raised tile
  if (m.kind === 'skel') { _n.set(0, 0, 0); for (const z of zones) if (z.force) z.force(m, _n); mx += _n.x; mz += _n.z; } m.kv.multiplyScalar(Math.exp(-4 * dt)); m.vel.y -= GRAV * dt; m.pos.x += (mx + m.kv.x) * dt; m.pos.z += (mz + m.kv.z) * dt; pushOut(m.pos, Math.min(m.r, .6), m.pos.y + STEP, m.pos.y + 1.6); const g = groundAt(m.pos.x, m.pos.z, m.pos.y + STEP); m.pos.y += m.vel.y * dt; m.g = false; if (m.pos.y <= g) { m.pos.y = g; m.vel.y = 0; m.g = true; }
}

// ============================================================ MOVEMENT for the wizards this machine controls
function stepMove(e, mx, mz, jump, dt) {
  if (stopped(e)) { ride(e); e.vel.set(0, 0, 0); e.dash = null; return; }   // Stop the World: not even falling. The floor still moves them
  if (has(e, 'loom')) { ride(e); e.vel.set(0, 0, 0); e.dash = null; return; }   // the Marrowmender is elsewhere, and comes back to this spot
  if (DOORS.length) doorWalk(e, dt);
  if (stepAloft(e) || stepHang(e, dt)) return;   // a Dragoon on the way up, waiting there, or on the way down
  ride(e);
  PASS.team = e.team;   // her team walks through the walls of the Labyrinth
  const fl = has(e, 'float'), hold = holdPoint(e), froze = has(e, 'freeze') || has(e, 'stun') || fl || !!hold || MS.ph === 'count', root = has(e, 'root') || has(e, 'laugh') || has(e, 'dance') || has(e, 'roll'); let s = SPEED * (SCHOOLS[e.school].spd || 1) * (1 + .06 * (e.build.pas.swi || 0)); if (has(e, 'slow')) s *= e.st.slow.v; if (has(e, 'baby')) s *= BABY_SPEED; if (isPuzzle(e)) s *= PZ_SPEED; if (carrying(e)) s *= .9; if (has(e, 'heavy')) s *= e.st.heavy.v; if (has(e, 'light') && !carrying(e)) s *= e.st.light.v; if (has(e, 'haste') && !carrying(e)) s *= e.st.haste.v; if (has(e, 'boots') && !carrying(e)) s *= e.st.boots.v; if (inField(e.pos)) s *= .5; if (luckHelps('bolt', e)) s *= 1.42; if (e.rig) s *= .9; if (froze || (root && !has(e, 'roll'))) mx = mz = 0;
  s *= fullness(e) * fighterSpeed(e); if (has(e, 'dance') && !froze) { s = 3.4; [mx, mz] = danceStep(e); }
  if (canDuck(e)) s *= .5;
  { const q = walkedOut(e); if (q) [mx, mz] = q; }
  if (e.dash) {
    if (T > e.dash.u) { e.vel.multiplyScalar(.32); e.dash = null; } else { e.vel.copy(e.dash.v); const c = e.dash.c; if (c && c.sp.dmg) inRadius(c, e.pos, 1.300, u => { if (!e.dash.hit.has(u)) { e.dash.hit.add(u); ctxHurt(c, u, c.sp.dmg, { st: c.sp.st, kb: v3(e.vel.x, 0, e.vel.z).normalize().multiplyScalar(c.sp.kb || 4).setY(3.500) }); } }, 2); }
  }
  if (!e.dash && has(e, 'bird') && !froze) fly(e, mx, mz, jump, dt);
  else if (!e.dash && has(e, 'glide') && !froze) planeGlide(e, mx, mz, jump, dt);
  else if (!e.dash) {
    const ac = has(e, 'roll') ? .55 : has(e, 'baby') ? 5 : isPuzzle(e) ? 7 : (e.kbT || 0) > T ? 1.5 : e.g ? 13 * FEEL.grip * wetGrip(e) : 4.500, k = 1 - Math.exp(-ac * dt); if (mx || mz || e.g) { e.vel.x += (mx * s - e.vel.x) * k; e.vel.z += (mz * s - e.vel.z) * k; }
    if (jump && !froze && !root && !has(e, 'heavy') && !changed(e) && (e.g || T - (e.gT || 0) < .12 || e.jumps < (has(e, 'light') ? 2 : 1) + (has(e, 'boots') ? 1 : 0) + (SCHOOLS[e.school].jumps || 0) + (isForm(e, 'monkey') ? 1 : 0))) { const dbl = !(e.g || T - (e.gT || 0) < .12); e.vel.y = dbl ? JUMP * .93 : JUMP; if (dbl) { e.jumps++; shock(e.pos, 1, TEAMS[e.team].col, .3); burst(e.pos, 8, { spd: [1, 2], flat: .2, life: [.3, .5], s0: .1, s1: .02, tile: 14, c: colLin(TEAMS[e.team].col), hdr: 2 }); } e.g = false; e.gT = -9; sfx('jump', e.pos, .6, dbl ? 1.4 : 1); }
    if (fl) { e.vel.set(0, clamp(((e.fy || 0) + 1.500 - e.pos.y) * 5, -2, 6), 0); e.g = false; } else if (hold) { e.vel.copy(hold).sub(e.pos).multiplyScalar(10).clampLength(0, 26); e.g = false; } else e.vel.y -= GRAV * (luckHurts('moon', e) ? .32 : 1) * dt * (e.vel.y < 0 ? 1.12 : 1) * (has(e, 'light') ? .36 : 1); if (e.vel.y < -32) e.vel.y = -32;
  }
  const F = v3(); if (!fl && !has(e, 'safe')) for (const z of zones) if (z.force) z.force(e, F); if (!fl) for (const f of W.flow) f(e, F); // waves carry, whirlpools and black holes drag
  const n = Math.ceil((e.vel.length() + F.length()) * dt / .3) || 1, h = dt / n;
  for (let i = 0; i < n; i++) {
    e.pos.x += (e.vel.x + F.x) * h; e.pos.z += (e.vel.z + F.z) * h; const wx = e.pos.x, wz = e.pos.z; pushOut(e.pos, PR, e.pos.y + STEP, e.pos.y + PH); if (has(e, 'roll')) rollBounce(e, e.pos.x - wx, e.pos.z - wz); cling(e, e.pos.x - wx, e.pos.z - wz, mx, mz); for (const m of minions.values()) if (UNIT[m.kind].solid && e.pos.y < m.pos.y + m.h - .6 && e.pos.y > m.pos.y - 1.5) { const x = e.pos.x - m.pos.x, z = e.pos.z - m.pos.z, L = Math.hypot(x, z); const q = UNIT[m.kind].solid; if (L < q && L > .01) { e.pos.x = m.pos.x + x / L * q; e.pos.z = m.pos.z + z / L * q; } } const g = groundAt(e.pos.x, e.pos.z, e.pos.y + STEP); const vy = e.vel.y;
    if (vy > 0) { allCols(c => { if (c.y0 >= e.pos.y + PH - .15 && c.y0 < e.pos.y + PH + vy * h && inside(c, e.pos.x, e.pos.z, .3)) e.vel.y = 0; }); if (W.bores.length && boreRoof(e.pos, vy * h)) e.vel.y = 0; } e.pos.y += e.vel.y * h;
    if (e.pos.y <= g + .001 && e.vel.y <= 0 || (e.g && !e.dash && e.vel.y <= 0 && e.pos.y - g < .5 && g > -5)) { const d = g - e.pos.y; e.sy = clamp((e.sy || 0) - d, -.6, .6); if (!e.g) { e.sy = 0; if (vy < -7) { e.model.A.land = clamp(-vy / 16, 0, 1); sfx('land', e.pos, clamp(-vy / 14, .3, 1)); if (vy < -11) burst(e.pos, 8, { spd: [1, 3], flat: .1, life: [.4, .8], s0: .3, s1: .9, tile: 2, c: [.4, .34, .28], a: .35, add: 0, drag: 3 }); } if (e.leap && T - e.leapT > .2) { boomAt(e, e.leap); e.leap = null; } } e.pos.y = g; e.vel.y = 0; e.g = true; e.gT = T; e.jumps = 0; } else if (e.pos.y > g + .05) e.g = false;
  }
  keepOut(e, dt);
  if (isPuzzle(e)) stayOnFloor(e);
  if (has(e, 'pinned')) leash(e);
  PASS.team = -1;
}
// dodgeT is when every dash is back. One comes back every DODGE_CD seconds, and most wizards hold just one
const dashMax = e => SCHOOLS[e.school].dashes || 1, dashLeft = e => dashMax(e) - Math.max(0, Math.ceil((e.dodgeT - T) / DODGE_CD - 1e-6));
function dodge(e, mx, mz) { if (e.dead || carrying(e) || e.dash || e.poise || dashLeft(e) < 1 || has(e, 'float') || has(e, 'freeze') || has(e, 'stun') || has(e, 'root') || has(e, 'laugh') || has(e, 'grab') || has(e, 'dance') || has(e, 'roll') || changed(e) || MS.ph !== 'fight') return; e.dodgeT = Math.max(T, e.dodgeT) + DODGE_CD; let L = Math.hypot(mx, mz); if (!L) { mx = Math.sin(e.yaw); mz = Math.cos(e.yaw); L = 1; } e.dash = { u: T + .17, v: v3(mx / L * 21, 1, mz / L * 21) }; bcast('dodge', [e.id]); }
EV.dodge = d => { const e = ents.get(d[0]); if (!e) return; e.dashFx = { u: T + .2, el: 'arcane', team: 1 }; sfx('dodge', e.pos, .8); };

// ============================================================ PER-FRAME UPDATE of every unit
function stepUnits(dt) {
  for (const e of ents.values()) {
    if (e.dead) { e.model.root.visible = false; stepHands(e, dt); if (e.rig) stepRig(e, dt, e.vel); continue; } const hv = e.vel; if (!e.local) follow(e, dt); else e.low = canDuck(e) && !stopped(e) && MS.ph === 'fight'; e.dk = damp(e.dk || 0, e.low ? 1 : 0, 16, dt); if (e.dk < .002) e.dk = 0;
    if (e.shieldU && (T > e.shieldU || e.shield <= 0)) { e.shieldU = 0; e.shield = 0; if (e.shieldCtx) { boomAt(e, e.shieldCtx); e.shieldCtx = null; } else { bubble(v3(e.pos.x, e.pos.y + 1, e.pos.z), 1.6, '#ffffff', .25); sfx('shield_break', e.pos, .9); } }
    e.sy = damp(e.sy || 0, 0, 14, dt); const m = e.model; const iv = introSpot(e); if (iv) m.root.position.copy(iv.p); else { m.root.position.copy(bodyAt(e)); m.root.position.y += e.sy; } if (e !== me) m.root.visible = !(has(e, 'hidden') && me && me.team !== e.team);   // decided afresh every frame, so a body the camera hid for a moment always comes back
    m.root.position.y += stepRig(e, dt, hv); if (MS.ph === 'count' && e.st.safe) e.st.safe.u = T + SAFE;   // the five seconds start when the round does
    const sh = e.shieldU > T && !e.rig && !moonstruck(e) && !totemOn(e), sf = !sh && has(e, 'safe') && !e.sanc && MS.ph === 'fight'; m.shield.visible = !!(sh || sf); if (sf) { const q = m.shield.material.uniforms, left = e.st.safe.u - T; q.c.value.set('#ffffff'); q.a.value = (e === me ? .17 : .75) * (left < 1.5 ? .55 + .45 * Math.sin(T * 16) : 1); } if (sh) { m.shield.material.uniforms.a.value = (e === me ? .5 : 1) * (.35 + .65 * clamp(e.shield / (e.shieldMax || 1), 0, 1)); if (e.shieldSp && e.shieldSp.id === 'boneshield' && Math.random() < dt * 40) { const a = T * 5 + pick([0, 2.1, 4.2]); P(e.pos.x + Math.cos(a) * 1.1, e.pos.y + 1 + Math.sin(T * 3 + a) * .4, e.pos.z + Math.sin(a) * 1.1, -Math.sin(a) * 4, 0, Math.cos(a) * 4, .3, .2, .18, 12, [.8, .75, .6], 1, { add: 0, spin: 8 }); } }
    remember(e); if (!KC.on) m.update(stopped(e) ? 0 : T < (e.stopU || 0) ? dt * .06 : dt, hv, iv ? iv.yaw : e.yaw + (has(e, 'spin') ? T * 19 % 6.283 : 0), iv ? 0 : e.pitch, iv ? true : e.g, { freeze: has(e, 'freeze'), slow: has(e, 'slow'), poison: has(e, 'poison'), hidden: has(e, 'hidden'), duck: e.dk, emo: stepEmote(e, dt) }); warpTint(e); jiggle(e, dt); markShape(e, dt); stepHands(e, dt); stepHawk(e, dt); stepFighter(e, dt); stepBaby(e, dt); stepPuzzled(e, dt); springy(e, dt); statusFx(e, dt);
    const p = e.pos; if (e.dashFx && e.dashFx.u > T) { const el = e.dashFx.el, c = e.dashFx.team ? colLin(TEAMS[e.team].col) : EL[el].l; for (let i = 0; i < 3; i++) { P(p.x + rnd(-.3, .3), p.y + rnd(.2, 1.7), p.z + rnd(-.3, .3), hv.x * .15, .3, hv.z * .15, rnd(.25, .5), .6, .08, 0, c, .4, { hdr: 1.500 }); if (!e.dashFx.team) fxTrail(el, _p.set(p.x, p.y + rnd(.2, 1.6), p.z), hv, 2); } if (!e.dashFx.team && T > (e.dfT || 0)) { e.dfT = T + .06; decal(p, 1, el, 6); } }
    if (m.root.visible && !KC.on) { m.tip(_p); const q = m.glowC; if (!m.A.bare && !has(e, 'bird') && !changed(e)) P(_p.x, _p.y, _p.z, 0, 0, 0, .05, (.34 + m.A.cast * .5) * (seeFp(e) ? .55 : e.school === 'hunt' ? .4 : 1), .3, 0, [q.r, q.g, q.b], .3, { hdr: 1.300 }); const st = Math.floor(m.A.ph / Math.PI); if (st !== e.stp) { e.stp = st; if (e.g && Math.hypot(hv.x, hv.z) > 4 && !has(e, 'hidden') && !SCHOOLS[e.school].floats) { const sn = MAPS[W.map].snow; burst(_n.set(p.x, p.y + .08, p.z), sn ? 5 : 3, { spd: [.3, 1.100], flat: .4, up: .5, life: [.4, .8], s0: .14, s1: .5, tile: 2, c: sn ? [.75, .84, .95] : [.5, .4, .32], a: .26, add: 0, drag: 2 }); if (e === me) sfx('step'); } } }
    const hz = (n, r) => has(e, n) && Math.random() < dt * r; const q = () => [p.x + rnd(-.35, .35), p.y + rnd(.2, 1.7), p.z + rnd(-.35, .35)];
    if (hz('burn', 34)) P(...q(), 0, rnd(1, 2), 0, .5, .4, .05, 3, EL.fire.l, .8, { hdr: 2 }); if (hz('bleed', 22)) P(...q(), 0, .2, 0, .6, .09, .03, 14, EL.blood.l, .95, { add: .3, hdr: 1.300, grav: 7 }); if (hz('frenzy', 40)) { const a = rnd(6.28); P(p.x + Math.cos(a) * .6, p.y + rnd(0, 1.800), p.z + Math.sin(a) * .6, -Math.sin(a) * 1.500, 1.200, Math.cos(a) * 1.500, .5, .12, .02, 14, EL.blood.l, 1, { hdr: 2, add: .5 }); } if (hz('poison', 14)) P(...q(), 0, .6, 0, .8, .2, .4, 2, [.3, .6, .1], .5, { add: .2 }); if (hz('slow', 9)) P(...q(), 0, -.5, 0, .7, .1, .04, 4, EL.ice.l2, .9, { hdr: 1.500 }); if (hz('haste', 26)) P(...q(), 0, .2, 0, .4, .12, .02, 9, EL.arcane.l, .9, { hdr: 2 }); if (hz('stun', 16)) { const a = T * 6 + rnd(1); P(p.x + Math.cos(a) * .45, p.y + 2.2, p.z + Math.sin(a) * .45, 0, 0, 0, .3, .14, .05, 9, [1, .9, .4], 1, { hdr: 2 }); }
    if (hz('float', 40)) { const a = rnd(6.28); P(p.x + Math.cos(a) * .8, p.y + rnd(-.3, 2), p.z + Math.sin(a) * .8, -Math.sin(a) * 2, .8, Math.cos(a) * 2, .5, .09, .02, 14, EL.gravity.l, 1, { hdr: 3 }); } if (hz('heavy', 16)) P(p.x + rnd(-.4, .4), p.y + 2.500, p.z + rnd(-.4, .4), 0, -7, 0, .3, .05, .03, 15, EL.gravity.l, .8, { hdr: 2, str: .1 }); if (hz('light', 14)) P(...q(), 0, .9, 0, .8, .07, .02, 14, EL.gravity.l2, .9, { hdr: 2 }); if (hz('blind', 30)) P(p.x + rnd(-.2, .2), p.y + 1.650 + rnd(-.15, .2), p.z + rnd(-.2, .2), 0, .5, 0, .6, .3, .6, 2, [.01, .001, .004], .85, { add: 0 });
   
  }
  for (const m of minions.values()) {
    const mine = drives(m); if (isHost() && MS.ph === 'fight' && (T > m.u || m.pos.y < -14 || (m.kind === 'echo' && !ents.has(m.by)))) { killMinion(m); continue; } if (mine) { if (MS.ph === 'fight') minionAI(m, dt); if (!minions.has(m.id)) continue; } else if (m.kind !== 'echo') follow(m, dt); statusFx(m, dt); if (m.kind === 'echo') { stepEcho(m, dt); continue; } const k = clamp((T - m.born) / .9, 0, 1); m.model.root.position.set(m.pos.x, m.pos.y - (UNIT[m.kind].folds ? 0 : (1 - k) * m.h), m.pos.z); m.model.root.rotation.y = m.yaw; if (m.kind === 'tower') towerBeams(m); if (m.kind === 'shade') m.h = m.model.tall; if (UNIT[m.kind].turn) turretLook(m, dt); if (m.ring && UNIT[m.kind].fixed) m.ring.o.position.set(m.pos.x, m.pos.y + .1, m.pos.z); m.model.update(dt, mine ? m.sp2 : Math.hypot(m.vel.x, m.vel.z)); if (k < 1 && !UNIT[m.kind].folds && Math.random() < dt * 40) P(m.pos.x + rnd(-.6, .6), m.pos.y + .1, m.pos.z + rnd(-.6, .6), 0, rnd(1, 3), 0, .6, .3, .7, 2, [.3, .26, .2], .5, { add: 0 });
  }
}
// smooth another player's motion between network updates
function follow(e, dt) {
  const b = e.buf; if (!b.length) return; const t = T - .11; while (b.length > 2 && b[1].t < t) b.shift(); const a = b[0], c = b[1]; if (!c || t < a.t) { e.pos.lerp(_a.set(a.x, a.y, a.z), 1 - Math.exp(-14 * dt)); e.yaw += angDiff(e.yaw, a.yaw) * Math.min(1, dt * 14); return; }
  const k = clamp((t - a.t) / Math.max(.001, c.t - a.t), 0, 1.6); const jump = Math.hypot(c.x - a.x, c.z - a.z) > 5; const kk = jump ? 1 : k; _a.set(lerp(a.x, c.x, kk), lerp(a.y, c.y, kk), lerp(a.z, c.z, kk)); if (e.pos.distanceTo(_a) > 5) e.pos.copy(_a); else e.pos.lerp(_a, 1 - Math.exp(-30 * dt)); e.yaw = a.yaw + angDiff(a.yaw, c.yaw) * Math.min(1, k); e.pitch = lerp(a.p || 0, c.p || 0, Math.min(1, k)); e.vel.set(c.vx || 0, c.vy || 0, c.vz || 0); e.g = c.g; e.low = c.low;
}

// ============================================================ STATE EXCHANGE
const packEnt = e => [e.id, Math.round(e.pos.x * 50), Math.round(e.pos.y * 50), Math.round(e.pos.z * 50), Math.round(e.yaw * 100), Math.round(e.pitch * 100), (e.g ? 1 : 0) | (e.low ? 2 : 0), Math.round(e.vel.x * 10), Math.round(e.vel.y * 10), Math.round(e.vel.z * 10)];
function pushSnap(e, a) { if (!a.every(Number.isFinite)) return; const s = { t: T, x: a[1] / 50, y: a[2] / 50, z: a[3] / 50, yaw: a[4] / 100, p: a[5] / 100, g: a[6] & 1, low: !!(a[6] & 2), vx: a[7] / 10, vy: a[8] / 10, vz: a[9] / 10 }; if (e.home) { if (T > e.home.u) e.home = null; else if (s.y < e.home.y - 6 || (!e.home.ok && Math.hypot(s.x - e.home.x, s.z - e.home.z) > 7)) return; else e.home.ok = 1; }   // just respawned: news from before it, still on its way, would drag them back to where they died
  const l = e.buf[e.buf.length - 1]; if (l && T - l.t < .012) e.buf.pop(); e.buf.push(s); if (e.buf.length > 14) e.buf.shift(); }
function publish() {
  if (NET.mode === 'solo' || !MS) return; if (!isHost()) { if (me) { const n = []; for (const m of minions.values()) if (n.length < SUMMONS_EACH && drives(m)) n.push(packMinion(m)); netSet('s', n.length ? { e: [packEnt(me)], n } : { e: [packEnt(me)] }); } return; }
  const E = [], hp = []; for (const e of ents.values()) { if (e.local && !e.dead) E.push(packEnt(e)); hp.push([e.id, Math.round(e.hp), Math.round(e.shield), e.maxHp, e.dead ? 1 : 0]); } let k = 0; W.packs.forEach((p, i) => { if (p.up) k |= 1 << i; });
  const S = { l: r2(phLeft), e: E, h: hp, k, m: [...minions.values()].slice(0, summonsTold()).map(m => [m.id, UNIT_IDS.indexOf(m.kind), m.team, Math.round(m.pos.x * 50), Math.round(m.pos.y * 50), Math.round(m.pos.z * 50), Math.round(m.yaw * 100), Math.round(m.hp / m.maxHp * 100), m.atN, m.by]) }; packModes(S); const c = []; W.packs.forEach((p, i) => { if (!p.up && H.packT[i] > T) c.push(i, Math.ceil(H.packT[i] - T)); }); if (c.length) S.c = c; netSet('s', S);
}
NET.onState = (from, s) => {
  if (!MS) return; const hp = hostPeer(), fh = !isHost() && hp && hp.id === from; if (Array.isArray(s.e)) for (const a of s.e) { const e = ents.get(a[0]); if (e && !e.local && (fh || e.peer === from)) pushSnap(e, a); } if (isHost() && Array.isArray(s.n)) heardMinions(from, s.n); if (!fh) return;
  if (Number.isFinite(s.l)) phLeft = s.l; readModes(s); for (const [id, h, sh, mx, dead] of (Array.isArray(s.h) ? s.h.filter(Array.isArray) : [])) { const e = ents.get(id); if (!e || ![h, sh, mx].every(Number.isFinite)) continue; e.hp = h; e.maxHp = mx; if (e.shieldU > T) e.shield = sh; if (dead && !e.dead) { e.dead = true; e.model.root.visible = false; } else if (!dead && e.dead && MS.ph === 'fight' && T - (e.fixT || 0) > 1 && !e.local) { e.dead = false; e.model.root.visible = true; } }
  if (Number.isFinite(s.k)) W.packs.forEach((p, i) => { p.up = !!(s.k >> i & 1); }); if (Array.isArray(s.c)) for (let i = 0; i < s.c.length; i += 2) { const p = W.packs[s.c[i]], t = T + s.c[i + 1]; if (p && Math.abs((p.ready || 0) - t) > 1.3) p.ready = t; } const seen = new Set(); for (const a of Array.isArray(s.m) ? s.m : []) { if (!Array.isArray(a) || !a.slice(0, 10).every(Number.isFinite) || a.length < 10) continue; seen.add(a[0]); let m = minions.get(a[0]); if (!m) minions.set(a[0], m = new Minion(a[0], UNIT_IDS[a[1]] || 'skel', clamp(Math.floor(+a[2]) || 0, 0, 9), v3(a[3] / 50, a[4] / 50, a[5] / 50), a[6] / 100, Object.assign({ hp: 100, by: a[9] }, summonStats(UNIT_IDS[a[1]], a[9])))); m.hp = a[7]; m.maxHp = 100; if (drives(m)) continue; minionSnap(m, a[3], a[4], a[5], a[6]); if (a[8] !== m.atN) { m.atN = a[8]; m.model.attack(); } } for (const [id, m] of minions) if (!seen.has(id)) { goneMinion(m); minions.delete(id); }
};

// ============================================================ HOST: match flow
function hostNew(solo) {
  MS = { ph: 'lobby', rd: 0, win: zeros(), pool: [0, 0], sc: zeros(), ot: 0, cfg: { mode: save.mode in MODES ? save.mode : 'tdm', map: bestMap(save.mode in MODES ? save.mode : 'tdm', 3), size: 3, diff: 1, pool: 10, caps: 3, tags: 15, frags: 10, hold: 60, steps: 10, waves: 15, bans: clamp(save.bans | 0, 0, 3), rounds: 3, teams: save.teams ? 1 : 0 }, ps: [], n: 0 }; BOT_CLASS.clear(); H.next = 1; H.minId = 1000; addPlayer(NET.id, myCard()); fillBots();
}
const bestMap = (mode, size) => { const L = mapsFor(mode), fit = L.filter(m => !!MAPS[m].big === size >= 4); return pick(fit.length ? fit : L); };   // big grounds for full teams
const ANY_MAP = ['ffa', 'swap', 'hill'];   // modes that are played on every arena
const mapsFor = k => Object.keys(MAPS).filter(m => !MAPS[m].hidden && (MAPS[m].made === 'last') === (k === 'last') && (ANY_MAP.includes(k) || (MAPS[m].made || 'tdm') === k));
const myCard = () => [save.name || 'Wizard', save.school, save.skin, -1, me ? maxHpOf(me.build) : BASE_HP, readyFlag && MS ? MS.n + 1 : 0];   // ready is tied to the phase it was pressed in, so a lobby 'ready' never counts in the shop
let readyFlag = false;
const cleanSkin = s => String(s || '').slice(0, 80).replace(/[^0-9a-z_]/g, '');
const cleanCard = m => [String(m[0] || 'Wizard').slice(0, 14), Object.hasOwn(SCHOOLS, m[1]) ? m[1] : 'fire', cleanSkin(m[2]), m[3], clamp(+m[4] || BASE_HP, BASE_HP, BASE_HP + 105), m[5]];
const teamCount = (t, bots = true) => MS.ps.filter(r => r[2] === t && (bots || !r[5])).length;
function addPlayer(peer, card) { card = cleanCard(card); const a = teamCount(0, false), b = teamCount(1, false), t = isMode('last') ? 0 : card[3] === 0 || card[3] === 1 ? card[3] : a <= b ? 0 : 1; const bi = MS.ps.findIndex(r => r[5] && r[2] === t); if (bi >= 0 && teamCount(t) >= MS.cfg.size) MS.ps.splice(bi, 1); const r = [H.next++, card[0], t, card[1], card[2], 0, 0, 0, 0, 0, peer, 0]; MS.ps.push(r); return r; }
// a class for a computer wizard: never one a real player has, on either team, and no doubles on its own team while there are others left
const NOT_FOR_BOTS = ['rift'];   // bots do not know how to use the Riftwalker's doors
const BOT_CLASS = new Map();       // player id: the class the host gave that computer wizard in the lobby. It keeps it whoever else has it
const botSchool = t => { const K = Object.keys(SCHOOLS).filter(s => !NOT_FOR_BOTS.includes(s) && canTake(s)), free = K.filter(s => !MS.ps.some(r => !r[5] && r[3] === s)), solo = free.filter(s => !MS.ps.some(r => r[2] === t && r[3] === s)); return pick(solo.length ? solo : free.length ? free : K); };
// a match always has room for every real player, and nobody is left out when the teams shrink: whoever joined last changes sides
const minSize = () => { const n = MS.ps.filter(r => !r[5]).length; return clamp(isMode('last') ? n : Math.ceil(n / 2), 1, maxSize()); };
function evenTeams(gap) { if (isMode('last')) { for (const r of MS.ps) r[2] = 0; return; } for (let i = 0; i < 8; i++) { const a = teamCount(0, false), b = teamCount(1, false), t = a > b ? 0 : 1; if (Math.max(a, b) <= MS.cfg.size && Math.abs(a - b) <= gap) return; const L = MS.ps.filter(r => !r[5] && r[2] === t); if (!L.length) return; L[L.length - 1][2] = 1 - t; } }
function fillBots() {
  if (MS.ph === 'lobby') { MS.cfg.size = Math.max(MS.cfg.size, minSize()); evenTeams(9); }
  for (const t of [0, 1]) { const size = isMode('last') && t ? 0 : MS.cfg.size; while (teamCount(t) > size) { const i = MS.ps.findIndex(r => r[5] && r[2] === t); if (i < 0) break; MS.ps.splice(i, 1); } while (MS.cfg.diff >= 0 && teamCount(t) < size) { const used = MS.ps.map(r => r[1]); const name = pick(BOT_NAMES.filter(n => !used.includes(n))) || 'Wizard'; MS.ps.push([H.next++, name, t, botSchool(t), randSkin(HER_NAMES.has(name) ? 1 : 0), 1, 0, 0, 0, 0, '', 0]); } if (MS.cfg.diff < 0) MS.ps = MS.ps.filter(r => !r[5]); }
  if (MS.ph === 'lobby') for (const r of MS.ps) if (r[5]) { const k = BOT_CLASS.get(r[0]); if (k) r[3] = k; else if (MS.ps.some(q => !q[5] && q[3] === r[3])) r[3] = botSchool(r[2]); }   // someone real just took that class
  { const used = new Set(); for (const r of MS.ps) { let c = r[13]; if (!(c >= 0) || used.has(c)) { c = 0; while (used.has(c) || MS.ps.some(q => q !== r && q[13] === c)) c++; r[13] = c % 8; } used.add(r[13]); } }   // a colour each, kept for as long as they stay
  syncRoster(); pushRoster();
}
// the host moving somebody to the other team. A full team gives up one of its computer wizards in exchange, who keeps its name and class.
// Returns false when the other team is full of real players: then somebody has to be chosen to trade places
function moveAcross(id) {
  const r = row(id);
  if (!r || !isHost() || MS.ph !== 'lobby') return true;
  const from = r[2], to = 1 - from;
  if (teamCount(to) >= MS.cfg.size) {
    const bot = MS.ps.findLast(q => q[5] && q[2] === to);
    if (!bot) return false;
    bot[2] = from;
  }
  r[2] = to;
  fillBots();
  return true;
}
function tradePlaces(a, b) {
  const p = row(a), q = row(b);
  if (!p || !q || !isHost() || MS.ph !== 'lobby' || p[2] === q[2]) return;
  const t = p[2];
  p[2] = q[2];
  q[2] = t;
  fillBots();
}
function hostPeers() { // react to what guests publish about themselves
  let ch = false; for (const p of NET.peers.values()) {
    const m = p.d.m; if (!Array.isArray(m)) continue; let r = MS.ps.find(q => q[10] === p.id); const c = cleanCard(m);
    if (!r) { if (teamCount(0, false) + teamCount(1, false) >= 8) continue; r = addPlayer(p.id, m); ch = true; if (MS.ph !== 'lobby') { syncRoster(); const e = ents.get(r[0]); e.dead = true; if (MS.ph === 'fight' || MS.ph === 'count') e.respawn = T + 2; if (MS.ph === 'draft') draftLate(r); else { if (isMode('swap')) { r[3] = MS.lad[0]; syncRoster(); } else if (isBanned(r[3])) { r[3] = botSchool(r[2]); syncRoster(); } bcast('gold', [r[0], START_GOLD + 550 * MS.rd, 'late']); } } }
    if (r[1] !== c[0]) { r[1] = c[0]; ch = true; } if (MS.ph === 'lobby') { if (r[3] !== c[1] || r[4] !== c[2]) { r[3] = c[1]; r[4] = c[2]; ch = true; } if ((m[3] === 0 || m[3] === 1) && r[2] !== m[3] && p.tw !== m[6] && teamCount(m[3], false) < MS.cfg.size) { r[2] = m[3]; ch = true; } p.tw = m[6]; }
    if (MS.ph === 'draft') hearDraft(r, m);
    if (MS.ph === 'shop' && m[7] === MS.n + 1 && phLeft > 1 && r[3] !== c[1] && canTake(c[1], r)) { r[3] = c[1]; ch = true; }   // a change of class between rounds. Like ready, it only counts in the phase it was asked for in
    if (MS.ph === 'lobby' || MS.ph === 'shop') { const ok = c[5] === MS.n + 1 ? 1 : 0; if ((r[12] || 0) !== ok) { r[12] = ok; ch = true; if (ok) sfx('ui'); } } const e = ents.get(r[0]); if (e) { e.wantHp = c[4]; e.ready = c[5] === MS.n + 1; }
  } if (ch) fillBots();
}
NET.onLeave = id => { if (!MS) return; if (isHost()) { const i = MS.ps.findIndex(r => r[10] === id); if (i >= 0) { ui.banner('', MS.ps[i][1] + ' left', 2); MS.ps.splice(i, 1); fillBots(); if (MS.ph === 'fight') for (const e of ents.values()) if (e.bot && e.dead && !e.respawn && e.hp === BASE_HP) e.respawn = T + 1; } } else if (!hostPeer()) lostHost(); };
NET.onLost = () => lostHost();
function setPhase(ph, dur) { if (ph === 'shop') for (const r of MS.ps) r[12] = 0; MS.ph = ph; phLeft = dur; MS.n++; pushRoster(); }
// the players the host is still waiting for. Computer wizards and the host are always ready
const notReady = () => MS.ps.filter(r => !r[5] && r[10] !== NET.id && !r[12]);
// random teams: drawn as the match starts. Real players are split as evenly as they can be, then the computer wizards fill the gaps
const mixed = () => !!MS.cfg.teams && !noTeams() && !isMode('last');
function shuffleTeams() {
  const deal = L => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  const n = [0, 0], first = Math.random() < .5 ? 0 : 1; deal(MS.ps.filter(r => !r[5])).forEach((r, i) => { r[2] = (i + first) % 2; n[r[2]]++; });
  for (const r of deal(MS.ps.filter(r => r[5]))) { r[2] = n[0] < n[1] ? 0 : n[1] < n[0] ? 1 : first; n[r[2]]++; }
}
function hostStart() { if (notReady().length) return; H.turns = [];   // a Class Swap match can end with a change of class still waiting
  if (mixed()) shuffleTeams(); for (const r of MS.ps) r[12] = 0; MS.rd = 0; MS.song = drawSong(); MS.win = zeros(); for (const r of MS.ps) r[6] = r[7] = r[8] = r[9] = r[11] = r[14] = 0; for (const e of ents.values()) { e.build = newBuild(e.school); e.gold = 0; } delete MS.dr; delete MS.lad; delete MS.siege; fillBots(); if (MS.cfg.bans && !isMode('last')) startDraft(); else afterDraft(); }
// the classes are settled: on to the first shop, or straight into the arena when there is nothing to buy
function afterDraft() {
  if (isMode('swap')) { startLadder(); return; }
  H.botShop = 0;   // the last match may have been left in the middle of its shop
  setPhase('shop', FIRST_SHOP);
  for (const r of MS.ps) bcast('gold', [r[0], START_GOLD, 'start']);
}
// clears the scores, fills the flasks and puts everybody in the arena
function startRound(E) {
  H.botShop = 0;
  MS.rd++;
  MS.pool = [MS.cfg.pool, MS.cfg.pool];
  MS.sc = zeros();
  MS.ot = 0;
  if (isMode('hill')) MS.hill = hillRoute();
  if (isMode('swap')) resetLadder();
  if (isMode('last')) planWave();
  setPhase('count', MS.rd === 1 ? INTRO.len + INTRO.tail : INTRO.tail);
  H.packT = W.packs.map(() => 0);
  W.packs.forEach((p, i) => { p.up = true; H.packT[i] = 0; p.ready = 0; });
  for (const e of E) spawnEnt(ents.get(e.id) || e, true);
}
// for spells that keep something of their own: what to do every frame, and when the field is swept clean
const EACH_FRAME = [stepWarps, stepHavens], ON_CLEAR = [], SHOT_STEP = {};
// how well the floor holds everybody's boots
const FEEL = { grip: 1 };
function clearField() { MOON.u = ECL.u = 0; for (const f of ON_CLEAR) f(); for (const m of [...minions.values()]) { dropModel(m); minions.delete(m.id); } zones.length = 0; domes.length = 0; guards.length = 0; curtains.length = 0; W.temp.length = 0; W.holes = W.holes.filter(h => h.u > 1e8); W.bores = []; CHARGES.length = 0; W.cor.length = 0; fields.length = 0; echoes.clear(); clearModes(); FX.darkU = 0; FX.lens = null; for (const s of shots.splice(0)) { scene.remove(s.m); s.tr && s.tr.end(); } for (const L of live) L.dead = true; }
const REGEN = { wait: 3, rate: 5 };   // seconds without damage, then health per second (the host runs this, and sends health to everyone)
function hostTick(dt) {
  phLeft -= dt; hostPeers(); if (H.stats && T > (H.statT || 0)) { H.stats = 0; H.statT = T + 1; pushRoster(); } const E = [...ents.values()];
  if (MS.ph === 'shop') { const mine = row(me ? me.id : -1); if (mine && !!mine[12] !== readyFlag) { mine[12] = readyFlag ? 1 : 0; pushRoster(); } if (!H.botShop) { H.botShop = 1; for (const e of E) if (e.bot) botShop(e); } const hu = E.filter(e => !e.bot); if (phLeft > 2 && hu.every(e => e === me ? readyFlag : e.ready)) phLeft = 1.2; if (phLeft <= 0) startRound(E); }
  else if (MS.ph === 'draft') draftTick();
  else if (MS.ph === 'count') { if (phLeft <= 0) setPhase('fight', roundSecs()); }
  else if (MS.ph === 'fight') {
    if (H.turns && H.turns.length) { climbLadder(); return; }
    for (const e of E) { if (e.dead) { if (e.respawn && T > e.respawn) spawnEnt(e); continue; }
      if (!(e.hp > 0)) { killEnt(e, e.lastHit); continue; }   // nobody walks around on 0 health, whatever interrupted the blow that did it
      if (e.hp > 0 && e.hp < e.maxHp && T - (e.hurtT ?? -9) > REGEN.wait) e.hp = Math.min(e.maxHp, e.hp + REGEN.rate * dt);
      if (e.pos.y < -13) killEnt(e, e.lastHit && T - e.lastHit.t < 7 ? e.lastHit : null); if (e.shieldU > T && e.shieldSp && e.shieldSp.regen) { e.rg = (e.rg || 0) + dt; if (e.rg > .5) { e.rg = 0; EV.hl([e.shieldBy || e.id, e.id, e.shieldSp.regen * .5 * (e.shieldPw || 1)]); } } }
    timeDebts(); newTicks(); for (const u of [...allUnits()]) for (const n of ['burn', 'poison', 'bleed']) { const s = u.st[n]; if (s && s.u > T && alive(u) && T > s.tk) { s.tk = T + .5; const sp = SPELLS[SPELL_IDS[s.si]]; EV.hit([s.by, u.id, s.si, s.v * .5, 0, 0, 0, 0, 0, 0, 0, 1]); } }
    W.packs.forEach((p, i) => { if (!p.up) { if (H.packT[i] && T > H.packT[i]) { H.packT[i] = 0; bcast('pu', [i]); } return; } for (const e of E) if (!e.dead && e.hp < e.maxHp - 1 && !has(e, 'bird') && Math.hypot(e.pos.x - p.p.x, e.pos.z - p.p.z) < 1.35 && Math.abs(e.pos.y - p.p.y) < 1.8) { H.packT[i] = T + PACK_CD[p.k]; bcast('pk', [i, e.id]); EV.hl([e.id, e.id, 60, 1]); break; } });
    if (isMode('range')) { rangeTick(E, dt); return; }
    if (isMode('last')) { modeTick(E); siegeTick(E); return; }
    modeTick(E); const left = t => E.filter(e => e.team === t && (!e.dead || e.respawn)).length; const a = left(0), b = left(1); let w = -1; if (!isMode('tdm')) w = modeWinner(); else if (!a && !b) w = pick([0, 1]); else if (!a) w = 1; else if (!b) w = 0; else if (phLeft <= 0) { const sc = t => (MS.pool[t] + left(t)) * 1000 + E.filter(e => e.team === t && !e.dead).reduce((s, e) => s + e.hp, 0); w = sc(0) >= sc(1) ? 0 : 1; }
    if (w >= 0) { MS.win[w]++; MS.last = w; for (const e of E) { if (e.team === w) bcast('gold', [e.id, ROUND_GOLD.win, 'round']); else if (noTeams()) bcast('gold', [e.id, ROUND_GOLD.lose, 'round']); else bcast('gold', [e.id, ROUND_GOLD.lose + ROUND_GOLD.catchUp, 'lost']); } setPhase(MS.win[w] >= MS.cfg.rounds ? 'over' : 'rend', 5.5); }
  } else if (MS.ph === 'rend' && phLeft <= 0) { if (isMode('swap')) startRound(E); else setPhase('shop', 35); }
}
function backToLobby() { if (isMode('swap') && row(me ? me.id : -1)) row(me.id)[3] = save.school; delete MS.dr; delete MS.lad; MS.ph = 'lobby'; MS.n++; MS.win = zeros(); readyFlag = false; for (const r of MS.ps) r[12] = 0; fillBots(); }

// ============================================================ BUYING
const priceOf = (e, id) => { if (isMode('range')) return 0; const r = e.build.own[id]; return r ? (r < 3 ? RANK_PRICE[r] : 0) : SPELLS[id].price; };
const canLearn = (e, id) => SPELLS[id].cat !== 'innate' && !SPELLS[id].hue && (SPELLS[id].any || SPELLS[id].el === e.school);
function freeSlot(e, id) { const S = e.build.slots, K = Object.keys(SLOTS), c = SPELLS[id].cat; return K.find(k => !S[k] && SLOTS[k].home.includes(c)) || (e.bot ? K.find(k => SLOTS[k].home.includes(c) && !isHue(S[k])) : K.find(k => !S[k] && k !== 'pri') || (S.pri ? undefined : 'pri')); }   // the main spell's key is the last to be filled with anything else
// one of the Painter's colours. They change places with each other or with anything else, but they never leave the keys altogether
const isHue = id => !!id && !!SPELLS[id].hue;
// the way of painting all three colours use from now on
function setBrushwork(e, of) {
  const S = e.build.slots;
  if (!brushworkOf(e)) {   // the first one learned puts the three colours on their keys. Anything already there moves over
    const hues = SCHOOLS.paint.start.filter(isHue), keys = ['pri', 'rmb', 'q'], moved = keys.map(k => S[k]).filter(Boolean);
    keys.forEach((k, i) => { S[k] = hues[i]; });
    for (const id of moved) { const k = freeSlot(e, id); if (k && !S[k]) S[k] = id; }
  }
  for (const k of Object.keys(SLOTS)) if (isHue(S[k])) S[k] = of + '_' + SPELLS[S[k]].hue;
  e.cd = {};
}
const brushworkOf = e => { const id = Object.values(e.build.slots).find(isHue); return id ? SPELLS[id].of : ''; };
// puts a spell in a slot. Returns false if it cannot go there. If it was already in another, the two trade places
const isSmallTurret = id => !!id && SPELLS[id].kind === 'turret' && SPELLS[id].cat !== 'ult';
// only one small turret can be on a key at a time, with or without the Bastion Gun: equipping one takes the other off. It is still owned, and can be put back in the shop
function dropOtherTurrets(e, id) {
  if (!isSmallTurret(id)) return;
  const S = e.build.slots;
  for (const k of Object.keys(SLOTS)) if (S[k] !== id && isSmallTurret(S[k])) S[k] = null;
}
function equip(e, id, slot) { if (SPELLS[id].family) { setBrushwork(e, id); return true; } dropOtherTurrets(e, id); const S = e.build.slots; slot = slot || freeSlot(e, id); if (!slot) return false; const from = Object.keys(SLOTS).find(k => S[k] === id); if (!from && isHue(S[slot])) return false; if (from && from !== slot) S[from] = S[slot] || null; S[slot] = id; e.cd = {}; return true; }
// ---- the refund. A tab is opened by the first thing bought in a visit to the shop: what was spent since, and what the wizard had before it
function openTab(e) {
  if (e.tab && e.tab.n === MS.n) return e.tab;   // MS.n is different for every visit
  e.tab = { n: MS.n, spent: 0, own: { ...e.build.own }, pas: { ...e.build.pas }, slots: { ...e.build.slots } };
  return e.tab;
}
// somebody who joined mid-round was handed their first spells, so the first shop they reach starts with those on its tab and Refund gives them back too
function openLateTab(e) {
  if (e.lateKit > 0 && MS.rd > 0) {
    const none = newBuild(e.school);
    e.tab = { n: MS.n, spent: e.lateKit, own: none.own, pas: none.pas, slots: none.slots };
  }
  e.lateKit = 0;
}
const spentHere = e => MS.ph === 'shop' && e.tab && e.tab.n === MS.n ? e.tab.spent : 0;
// gives back everything bought in this visit, and puts the keys back as they were. Earlier purchases stay
function refund(e) {
  const back = spentHere(e);
  if (!back) return 0;
  e.gold += back;
  e.build.own = e.tab.own;
  e.build.pas = e.tab.pas;
  e.build.slots = e.tab.slots;
  e.cd = {};
  e.tab = null;
  return back;
}
function buySpell(e, id) { const p = priceOf(e, id), r = e.build.own[id] || 0; if (r >= 3 || !canLearn(e, id) || e.gold < p) return false; openTab(e).spent += p; e.gold -= p; e.build.own[id] = r + 1; if (!r) equip(e, id); return true; }
function buyPassive(e, id) { const n = e.build.pas[id] || 0, p = isMode('range') ? 0 : PASSIVES[id].price + n * 50; if (n >= PASSIVES[id].max || e.gold < p) return false; openTab(e).spent += p; e.gold -= p; e.build.pas[id] = n + 1; return true; }
const ownsMain = e => Object.keys(e.build.own).some(id => SPELLS[id].cat === 'pri');
// the class's usual first spells, by the name they are bought under
const firstSpells = school => [...new Set(SCHOOLS[school].start.map(id => SPELLS[id].of || id))];
// for whoever reaches a fight with nothing learned: the usual first spells, paid for as normal. Somebody who shopped but forgot a main spell gets only that
function basicKit(e) {
  if (!Object.keys(e.build.own).length) for (const id of firstSpells(e.school)) buySpell(e, id);
  else if (!ownsMain(e)) buySpell(e, firstSpells(e.school)[0]);
}
function botShop(e) { if (!ownsMain(e)) { const L = SPELL_IDS.filter(id => SPELLS[id].cat === 'pri' && canLearn(e, id)); buySpell(e, pick(L)); } for (let k = 0; k < 8; k++) { const o = []; for (const id of SPELL_IDS) if (canLearn(e, id) && (SPELLS[id].price || e.build.own[id]) && priceOf(e, id) && priceOf(e, id) <= e.gold) o.push([id, e.build.own[id] ? 1 : SPELLS[id].cat === 'ult' ? 9 : ['lift', 'pad'].includes(SPELLS[id].kind) ? 0 : ['dome', 'hide'].includes(SPELLS[id].kind) || SPELLS[id].cat === 'pri' ? .6 : 3]); for (const id of passivesFor(e.school)) if ((e.build.pas[id] || 0) < PASSIVES[id].max && PASSIVES[id].price + 50 * (e.build.pas[id] || 0) <= e.gold) o.push(['*' + id, 1]); if (!o.length) return; if (MS.rd > 0 && e.gold < 900 && !e.build.slots.r && Math.random() < .3) return; let s = o.reduce((a, q) => a + q[1], 0) * Math.random(); const c = o.find(q => (s -= q[1]) <= 0) || o[0]; if (c[0][0] === '*') buyPassive(e, c[0].slice(1)); else buySpell(e, c[0]); } }

// ============================================================ COMPUTER WIZARDS
// react: seconds before the first shot. lag: how late they see what you do. err, track, settle, scat, whiff: how their aim goes wrong. lead: how badly they judge your speed.
// turn: how quickly the aim closes in, flick: the fastest it can swing, in radians a second. hold, rest: seconds the main spell is held down, and let go.
// think: seconds between looking at their other spells. pause: seconds after casting one. notice: seconds before they see one has come back.
// still: how often they stand still while fighting. flinch: how often a hit makes them dash
// ahead, spot: how far they lead ground spells and how loosely they place them. deny, follow: how often they cut you off, and press it
const DIFF = [
  { n: 'Apprentice', react: .8, lag: .32, err: .075, track: .085, settle: 1.6, scat: .04, whiff: .75, lead: .7, turn: 4, flick: 3.5, fire: .5, hold: [.8, 2.2], rest: [.6, 1.6], spell: .35, think: [.9, 1.8], pause: [2.5, 5], notice: [1.5, 5], still: .4, flinch: .05, ahead: 0, spot: 2.4, deny: 0, follow: 0 },
  { n: 'Adept', react: .5, lag: .24, err: .048, track: .065, settle: 1.2, scat: .028, whiff: .6, lead: .45, turn: 6, flick: 6, fire: .7, hold: [1.2, 3.2], rest: [.3, 1], spell: .6, think: [.6, 1.3], pause: [1.4, 3.2], notice: [.7, 3], still: .22, flinch: .15, ahead: .6, spot: 1.9, deny: .15, follow: .08 },
  { n: 'Archmage', react: .3, lag: .15, err: .028, track: .045, settle: .8, scat: .018, whiff: .47, lead: .32, turn: 9, flick: 10, fire: .9, hold: [2, 5], rest: [.12, .5], spell: .85, think: [.4, .9], pause: [.8, 1.9], notice: [.3, 1.4], still: .1, flinch: .3, ahead: .85, spot: 1.4, deny: .35, follow: .3 }];
const eye = u => v3(u.pos.x, u.pos.y + (u.minion ? u.h * .7 : 1.4 - duckBy(u)), u.pos.z);
function botStep(e, dt) {
  const D = DIFF[e.diff ?? clamp(MS.cfg.diff, 0, 2)], A = e.ai || (e.ai = newMind(D)); if (MS.ph !== 'fight') { stepMove(e, 0, 0, false, dt); return; }
  if (has(e, 'loom')) { loomBot(e); stepMove(e, 0, 0, false, dt); return; }
  botHelp(e, D);
  flinch(e, A, D);
  if (T > A.dec) { A.dec = T + rnd(.22, .4); let b = null, bs = 1e9; A.vis0 = false; const E = eye(e); for (const u of foes(e.team)) { const d = u.pos.distanceTo(e.pos), v = d < 45 && !has(e, 'blind') && los(E, eye(u)); if (!v || !notices(e, A, D, u, d)) continue; const s = d + (u.minion ? 8 : 0) + u.hp / u.maxHp * 6 - (u === A.t ? 7 : 0) + (u.minion ? 0 : alsoOn(e, u) * 5); if (s < bs) { bs = s; b = u; A.vis0 = v; } } if (b && has(b, 'hidden') && b.pos.distanceTo(e.pos) > 4) { b = null; A.vis0 = false; } if (b !== A.t && (b || !A.t)) { A.t = b; A.see = 0; } A.vis = A.vis0;
    let goal = A.t && A.vis ? A.t.pos : searchFor(e, A); A.fetch = false; if (e.hp < e.maxHp * A.nerve) { let bd = 40; for (const p of packsFor(e)) if (p.up && p.k === 'hp') { const d = p.p.distanceTo(e.pos); if (d < bd) { bd = d; goal = p.p; A.fetch = true; } } } else for (const p of packsFor(e)) if (p.up && p.k === 'brew' && !W.shaft && p.p.distanceTo(e.pos) < 16) { goal = p.p; A.fetch = true; } const og = botGoal(e, A); A.push = false; if (og && !(A.fetch && !og.push) && (!A.fetch || carrying(e) || e.hp > e.maxHp * .3)) { goal = og.p; A.push = og.push; A.fetch = false; } if (e.sanc || !goal) { const out = botOut(e, A); if (out) goal = out; } A.goal = goal; botFollow(e, A); }
  const t = A.t && alive(A.t) && !(A.t.st && has(A.t, 'safe')) ? A.t : null; if (!t) A.t = null; A.see = t ? clamp(A.see + (A.vis ? dt : -dt * 1.5), 0, 6) : 0; if (!A.tv) A.tv = v3(); if (t && A.vis) { watch(A, D, t, dt); if (!A.last || A.last.e !== t || T - A.last.t > .1) A.last = { e: t, p: t.pos.clone(), t: T, team: t.team }; } else denyBlind(e, A, DIFF[e.diff ?? clamp(MS.cfg.diff, 0, 2)]); let mx = 0, mz = 0, jump = false; const dist = t ? t.pos.distanceTo(e.pos) : 99;
  if (T > A.sdT) { A.sdT = T + rnd(.5, 1.6); A.sd = Math.random() < D.still ? 0 : pick([-1, 1]); if (A.vis && Math.random() < .22) jump = true; }
  const main = SPELLS[formSpell(e, 'pri')], pr = main.range; if (e.school === 'carver') A.want = Math.max(A.want, 9); if (pr && A.want > pr * .9) A.want = pr * (main.tip ? .82 : .6); const hold = A.vis && !A.fetch && !A.push && dist < A.want + (pr ? 1.500 : 5);
  if (hold) { const dx = t.pos.x - e.pos.x, dz = t.pos.z - e.pos.z, L = Math.hypot(dx, dz) || 1, f = dist > A.want ? .6 : dist < A.want * .55 || (e.hp < e.maxHp * A.nerve && dist < A.want * 1.3 && !pr) ? -.8 : 0; mx = dx / L * f - dz / L * A.sd; mz = dz / L * f + dx / L * A.sd; A.path = null; }
  else if (A.goal) { if (T > A.rp) { A.rp = T + rnd(.9, 1.400); A.path = path(e.pos, A.goal, true); A.pi = 1; } let gx = A.goal.x, gz = A.goal.z; if (A.path && A.path.length > 1 && A.pi < A.path.length) { let n = A.path[A.pi]; while (Math.hypot(n.x - e.pos.x, n.z - e.pos.z) < .8 && A.pi < A.path.length - 1) n = A.path[++A.pi]; gx = n.x; gz = n.z; if (A.pi === A.path.length - 1 && Math.hypot(n.x - e.pos.x, n.z - e.pos.z) < .9) { gx = A.goal.x; gz = A.goal.z; } if (n.y > e.pos.y + STEP && e.g && Math.hypot(gx - e.pos.x, gz - e.pos.z) < 2.500) jump = true; } mx = gx - e.pos.x; mz = gz - e.pos.z; }
  const L = Math.hypot(mx, mz); if (L > 1 || (L > .2 && !hold)) { mx /= L; mz /= L; }
  if (L > .1 && e.g) { const g = groundAt(e.pos.x + mx * 1.3, e.pos.z + mz * 1.3, e.pos.y + 1); const sh = shaftNear(e.pos, 2.6), ho = W.holes.find(o => Math.hypot(e.pos.x - o.x, e.pos.z - o.z) < o.r + 2.600) || (sh && sh.p); if (ho && g < e.pos.y - W.drop) { const x = e.pos.x - ho.x, z = e.pos.z - ho.z, l = Math.hypot(x, z) || 1; mx = x / l * .7 - z / l * .7; mz = z / l * .7 + x / l * .7; jump = false; } else if (g < e.pos.y - W.drop) { const n = hold ? nearNode(e.pos) : null, x = n ? n.x - e.pos.x : 0, z = n ? n.z - e.pos.z : 0, l = Math.hypot(x, z); if (hold) { if (l > .3) { mx = x / l; mz = z / l; } else { mx = -mx; mz = -mz; } A.sd *= -1; jump = false; } else if (A.path && A.path[A.pi] && groundAt(e.pos.x + mx * .7, e.pos.z + mz * .7, e.pos.y + 1) < e.pos.y - W.drop) { A.rp = 0; if (l > .3) { mx = x / l; mz = z / l; } } } }
  if (!e.g && e.vel.y < -4 && e.jumps < 1 && groundAt(e.pos.x, e.pos.z, e.pos.y + 1) < -5) { jump = true; const n = nearNode(e.pos), s = n || e.lastG || { x: 0, z: 0 }, l = Math.hypot(s.x - e.pos.x, s.z - e.pos.z) || 1; mx = (s.x - e.pos.x) / l; mz = (s.z - e.pos.z) / l; }
  A.stuck += dt; if (A.stuck > .7) { A.stuck = 0; if (L > .1 && A.lp.distanceTo(e.pos) < .6 && !hold) { jump = true; A.rp = 0; } A.lp.copy(e.pos); }
  if (e.g) for (const d of W.pads) if (A.goal && (A.goal.y > e.pos.y + 2 || (A.path && A.path[A.pi] && A.path[A.pi].y > e.pos.y + 1.800)) && Math.hypot(e.pos.x - d.p.x, e.pos.z - d.p.z) < 1.150 && Math.abs(e.pos.y - d.p.y) < .5) launch(e, d);
  if (t) {
    moveHand(A, D, dist, t, dt); if (!A.vis) A.at.copy(t.pos); const ps = SPELLS[formSpell(e, 'pri')], lead = Math.min(.8, dist / (ps.speed || 400)) * (.5 + .5 * D.fire) * (A.lk || 1); const aim = v3(A.at.x + A.tv.x * lead, A.at.y + chestY(t) * (ps.splash ? .45 : 1) + (A.tvy || 0) * lead * .4, A.at.z + A.tv.z * lead), E = eye(e), d = aim.clone().sub(E).normalize().add(A.err).normalize();
    const wy = A.vis ? Math.atan2(d.x, d.z) : mx || mz ? Math.atan2(mx, mz) + glance(A) : e.yaw; const dy = angDiff(e.yaw, wy); e.yaw += clamp(dy * Math.min(1, dt * D.turn), -D.flick * dt, D.flick * dt); e.pitch = damp(e.pitch, A.vis ? Math.asin(clamp(d.y, -1, 1)) : 0, D.turn, dt);
    if (A.vis && T > (A.clT || 0)) { A.clT = T + .07; A.clear = los(E, eye(t)) && !crowsBetween(E, eye(t)); }   // looked at again right before casting, so stepping behind a wall works at once
    if (A.vis && A.clear && A.see > D.react * A.slow && Math.abs(dy) < .35) { const fd = v3(Math.sin(e.yaw) * Math.cos(e.pitch), Math.sin(e.pitch), Math.cos(e.yaw) * Math.cos(e.pitch)), tg = E.clone().addScaledVector(fd, dist); if (!ps.range || dist < ps.range + 1.2) { if (trigger(A, D) && Math.random() < D.fire * dt * 14) { if (PLACED.has(ps.kind)) { const g = chooseGround(e, t, ps, D, A); if (g) tryCast(e, botHand(e), fd, g); } else { const q = shotDir(e, t, ps, fd, D, A); tryCast(e, botHand(e), q, E.clone().addScaledVector(q, dist)); } } } if (dist < 2.4 && !noHook(e) && Math.random() < dt * 1.6 * D.fire) tryCast(e, 'punch', fd, tg); botSpells(e, t, dist, fd, aim, D, A); }
    if (has(e, 'burn') && !has(e, 'root') && Math.random() < dt * .5 * D.fire) dodge(e, mx, mz);
    if (CLOSERS.has(e.school) && A.vis && !A.fetch && dist > 4.2 && dist < 15 && dashLeft(e) > (dist > 9 ? 1 : 0) && Math.random() < dt * 5 * D.fire) { const x = (t.pos.x - e.pos.x) / dist, z = (t.pos.z - e.pos.z) / dist; if ([2, 4].every(k => groundAt(e.pos.x + x * k, e.pos.z + z * k, e.pos.y + 1) > e.pos.y - W.drop)) dodge(e, x, z); }   // sword wizards spend their dashes closing the gap
  } else if (mx || mz) e.yaw += clamp(angDiff(e.yaw, Math.atan2(mx, mz) + glance(A)) * Math.min(1, dt * 7), -D.flick * dt, D.flick * dt);
  // hurt and behind something low: Adepts and Archmages drop out of sight for a moment
  if (hold && D.spell > .5 && dist > 7 && e.g && e.hp < e.maxHp * .6 && T > (A.duckN || 0)) { A.duckN = T + rnd(.5, 1); if (Math.random() < .6 && !los(v3(e.pos.x, e.pos.y + .95, e.pos.z), eye(t))) { A.duckU = T + rnd(.6, 1.3); A.duckN = T + rnd(3, 5); } }
  e.duck = T < (A.duckU || 0); if (e.duck) { mx = mz = 0; jump = false; }
  if (W.shaft && !e.g) { const S = W.shaft, d = Math.hypot(e.pos.x, e.pos.z); if (d < S.ri + .7) { const ox = d > .2 ? e.pos.x / d : Math.sin(e.id), oz = d > .2 ? e.pos.z / d : Math.cos(e.id); if (e.pos.y > S.y + .3) { mx = ox; mz = oz; } else if (e.vel.y > 1) { const k = Math.min(1, d); mx = -ox * k; mz = -oz * k; } } }   // up the middle, then out onto the ring
  if (TILES.length && !e.duck && (mx || mz) && (e.g || e.vel.y < 1) && tileAhead(e.pos, A.goal || (t && t.pos))) jump = true;   // up onto a raised tile, with the second jump at the top of the first
  { const q = dodgeBombs(e, D); if (q) [mx, mz] = q; }
  { const q = puzzleBot(e, D, mx, mz); if (q) { [mx, mz] = q; jump = false; } }
  { const q = scapeBot(e, mx, mz); if (q) [mx, mz] = q; }
  stepMove(e, mx, mz, jump, dt);
}
// spells that come up from, or down on, a chosen piece of ground. A bot has to see that ground, not just the head of whoever stands on it
const PLACED = new Set(['zone', 'meteor', 'burst', 'blackhole', 'unmake', 'warp', 'rain', 'kraken', 'cuts', 'tentacles', 'curtain', 'totem', 'monster', 'pot', 'hydra', 'grand', 'puppets', 'shush', 'bigone', 'cheese']), NEARBY = new Set(['turret', 'mine']);
function seesGround(e, x, z, y) { const g = groundAt(x, z, y + 1.2, .2); return g > -5 && ray(eye(e), v3(x, g + .15, z), .02) >= .995; }
// which key a bot's main attack is on. A Painter paints two colours in turn so that they mix: green when hurt, otherwise something for the enemy
function botHand(e) {
  if (e.school === 'glass') { glassBot(e); return 'pri'; }
  if (e.school !== 'paint') return 'pri';
  const S = e.build.slots;
  if (T > (e.mixT || 0)) { e.mixT = T + rnd(3, 6); e.mix = e.hp < e.maxHp * .5 ? ['blue', 'yellow'] : Math.random() < .3 ? ['red', 'yellow'] : ['red', 'blue']; }
  const hue = e.brushNow === e.mix[0] ? e.mix[1] : e.mix[0];
  return Object.keys(SLOTS).find(k => isHue(S[k]) && SPELLS[S[k]].hue === hue) || 'pri';
}
function botSpells(e, t, dist, d, aim, D, A) {
  if (T < A.sp) return; A.sp = T + rnd(...D.think); const low = e.hp < e.maxHp * .6, S = e.build.slots;
  if (botFinish(e, dist, d, aim)) { A.sp = T + rnd(...D.pause); return; }
  for (const k of ['r', ...A.order]) { const id = S[k]; if (!id || isHue(id) || (e.cd[k] || 0) > T || (SPELLS[id].cat === 'ult' && !ultReady(e, id)) || !noticed(e, A, D, k)) continue; const s = SPELLS[id]; let ok = false; if (id === 'jigsaw' && t.hp < t.maxHp * .4) continue;   // nothing can hurt a jigsaw, so never on somebody nearly beaten
    if (e.school === 'blade' && ['dash', 'leap'].includes(s.kind)) { if (dist > 4.5 && dist < 15 && tryCast(e, k, d, aim) > 0) { A.sp = T + rnd(...D.pause); return; } continue; } switch (s.kind) { case 'swing': ok = dist < s.range; break; case 'parry': ok = shots.some(q => q.team !== e.team && q.p.distanceTo(e.pos) < 7) ? Math.random() < .25 + .3 * D.spell : dist < 4 && Math.random() < .2 * D.spell; break; case 'turret': ok = dist < s.reach + 5; break; case 'repair': ok = low || [...minions.values()].some(m => m.by === e.id && UNIT[m.kind].turn && m.hp < m.maxHp * .5); break; case 'rig': ok = dist < 20; break; case 'grapple': ok = dist > 15 && !low; break; case 'feast': ok = dist < s.r * .9 && e.hp < e.maxHp * .85; break; case 'transfuse': ok = e.hp < e.maxHp * .7; break; case 'mist': ok = low; break; case 'exsang': ok = dist < s.r * .8; break; case 'avatar': ok = dist < 11; break; case 'cuts': ok = dist < 26; break; case 'paradox': ok = dist < 26 && ![...minions.values()].some(m => m.kind === 'echo' && m.by === e.id); break; case 'stopworld': ok = dist < s.r * .8; break; case 'field': ok = (low || (e.lastHit && T - e.lastHit.t < .6)) && Math.random() < .5; break; case 'borrow': ok = !!e.lastHit && T - e.lastHit.t < .5; break; case 'rewind': { const q = pastOf(e); ok = low && !!q && (e.past[0].hp > e.hp + 35); break; } case 'forward': ok = dist > 12; break; case 'cone': ok = dist < s.range * .8; break; case 'nova': ok = dist < s.r * .85; break; case 'fissure': ok = dist < s.len * .85 && Math.abs(t.pos.y - e.pos.y) < 1.500; break; case 'beam': ok = dist < s.range; break; case 'bolt': ok = dist < (s.life ? s.life * s.speed * .85 : 34); break; case 'tickle': ok = dist < s.range * .9; break; case 'palm': ok = dist > 5 && (low || (e.lastHit && T - e.lastHit.t < .6)); break; case 'monster': ok = dist < 28; break; case 'zone': ok = s.heal && !s.dmg ? low : dist < 30; break; case 'meteor': ok = dist < 30; break; case 'shield': ok = low || (e.lastHit && T - e.lastHit.t < .8 && Math.random() < .5); break; case 'burst': ok = s.self ? dist < s.r * .7 : dist < 28; break; case 'ring': ok = dist < s.r * .8; break; case 'mine': ok = dist < 13; break; case 'curtain': ok = dist > 5 && (low || (e.lastHit && T - e.lastHit.t < .6)); break; case 'aura': ok = dist < s.r + (s.cat === 'ult' ? 3 : 1) || (s.swirl && low && shots.some(q => q.team !== e.team && q.p.distanceTo(e.pos) < 9)); break; case 'rocket': ok = dist < 6 && low; break; case 'rain': case 'kraken': ok = dist < 28; break; case 'orb': ok = dist < 18; break; case 'encase': ok = e.hp < e.maxHp * .35; break; case 'orbit': ok = dist < 13; break; case 'hide': ok = low; break; case 'totem': ok = dist < 11; break; case 'cage': ok = low && dist > 5; break; case 'ray': ok = dist < 34; break; case 'wave': ok = dist < s.len * .7 && Math.abs(t.pos.y - e.pos.y) < s.h; break; case 'repulse': ok = dist < s.r * .8; break; case 'tentacles': ok = dist < 18; break; case 'light': ok = dist > 14; break; case 'blackhole': case 'unmake': ok = dist < 26; break; case 'warp': ok = low && dist > 6; break; case 'cleanse': ok = e.hp < e.maxHp * .65 || has(e, 'blind') || has(e, 'burn'); break; case 'heal': ok = e.hp < e.maxHp * .55; break; case 'dome': ok = low && dist > 6; break; case 'wall': ok = low && dist > 7; break; case 'summon': ok = true; break; case 'colossus': ok = dist > 5 && dist < 40; break; case 'dash': ok = dist > 5 && dist < 12 && !low; break; case 'leap': ok = dist > 7 && dist < 15; break; case 'blink': ok = has(e, 'float') || has(e, 'laugh') || has(e, 'grab') || has(e, 'dance') || has(e, 'roll') || dist > 18 && !low; break; case 'haste': ok = dist > 14; break; default: ok = !!BOT_USE[s.kind] && BOT_USE[s.kind](e, t, s, dist, low); } if (ok && s.kind.match(/dash|leap/)) { const q = v3(e.pos.x + d.x * 8, 0, e.pos.z + d.z * 8); if (groundAt(q.x, q.z, e.pos.y + 1) < -5) ok = false; } if (ok && Math.random() < D.spell) { const mend = s.kind === 'zone' && s.heal && !s.dmg; let spot = v3(aim.x, A.at.y + chestY(t), aim.z), q = d; if (mend) spot.copy(e.pos); else if ((PLACED.has(s.kind) || NEARBY.has(s.kind)) && !s.self) { spot = chooseGround(e, t, s, D, A); if (!spot) continue; if (NEARBY.has(s.kind) && Math.abs(spot.y - e.pos.y) > 1.5) spot.y = e.pos.y + .2; } else if (['bolt', 'beam', 'ray', 'cone', 'orb', 'fissure', 'wave'].includes(s.kind)) { q = shotDir(e, t, s, d, D, A); spot = v3(e.pos.x, e.pos.y + 1.4, e.pos.z).addScaledVector(q, dist); } if (tryCast(e, k, q, spot) > 0) { A.sp = T + rnd(...D.pause); delete A.ready[k]; return; } } }
}

// what bursts out of the ground along a fissure, by element
function fissureFx(el, q, g, k, by) {
  const at = (r) => v3(q.x + rnd(-r, r), g, q.z + rnd(-r, r)); if (el === 'earth' || el === 'ice') { spike(at(.5), rnd(1.300, 2.300), el, 0, 1.200, rnd(6.28)); spike(at(.9), rnd(.6, 1.300), el, .02, 1.100, rnd(6.28)); }
  else if (el === 'fire') { const p = at(.4); burst(p, Q ? 12 : 6, { spd: [.5, 2], up: 8, life: [.5, .9], s0: .22, s1: .06, tile: 14, c: EL.fire.l, c2: EL.fire.l2, hdr: 4, grav: 15 }); burst(p, 4, { spd: [.3, 1], up: 3, life: [.5, 1], s0: 1.300, s1: .2, tile: 3, c: EL.fire.l, hdr: 2, rot: 0 }); groundZone(v3(q.x, g, q.z), 1.100, 'fire', 2.500); flash(p, EL.fire.c, 40, .4, 8); }
  else if (el === 'nature') { rootFx(v3(q.x, g + .1, q.z), 1.200); rootFx(v3(q.x, g + .1, q.z), 1.200); if (k % 2) burst(at(.5), 6, { spd: [1, 3], up: 3, life: [.6, 1.200], s0: .16, s1: .05, tile: 8, c: EL.nature.l, c2: [.2, .4, .06], add: .15, grav: 5, spin: 7 }); }
  else if (el === 'blood') { spike(at(.5), rnd(1.100, 2), 'blood', 0, 1.100, rnd(6.28)); spike(at(.9), rnd(.5, 1.100), 'blood', .02, 1, rnd(6.28)); burst(at(.4), 5, { spd: [1, 4], up: 4, life: [.4, .8], s0: .1, s1: .02, tile: 14, c: EL.blood.l, add: .3, hdr: 1.400, grav: 11 }); }
  else if (el === 'blade') { sweep(v3(q.x, g + .9, q.z), v3(0, 0, 1).applyAxisAngle(_c.set(0, 1, 0), rnd(6.28)), 2, Math.PI / 2 + rnd(-.3, .3), k % 2 ? 1 : -1, .3, EL.blade.c, 1.2); burst(v3(q.x, g + .2, q.z), 7, { spd: [3, 9], up: 5, life: [.2, .5], s0: .06, s1: .01, tile: 1, c: EL.blade.l2, c2: [1, .8, .5], hdr: 4, str: .14, grav: 9 }); }
  else if (el === 'tickle') { if (k % 2) popHand(at(.3), rnd(1.3, 1.700), 1, undefined, by ? handStyle(by) : 0); burst(at(.4), 4, { spd: [1, 3], up: 3, life: [.5, .9], s0: .13, s1: .04, tile: 9, c: EL.tickle.l2, c2: EL.tickle.l, hdr: 2, spin: 4 }); }
  else if (el === 'time') { const p = at(.3); clockFace(v3(q.x, g, q.z), 1.300, .7, 2); sands(p, .8, 5, 2); }
  else if (FISSURE_FX[el]) FISSURE_FX[el](q, g, k);
  else if (el === 'void') { if (k % 2) makeTentacle('void', at(.6), rnd(2.300, 3.400), 1.500, rnd(9)); else spike(at(.8), rnd(.6, 1.200), 'earth', 0, .9, rnd(6.28)); burst(at(.4), 5, { spd: [.5, 2], up: 2, life: [.6, 1.200], s0: .6, s1: 1.400, tile: 2, c: [.012, .002, .006], a: .8, add: 0 }); }
}
