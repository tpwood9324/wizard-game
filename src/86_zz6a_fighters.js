// ============================================================ WHAT THE FIGHTERS SHARE: striking, combos, rage, and the rules other files ask about
Object.assign(LOOK, FIGHTER_LOOKS);
// kinds that move you, so they need free legs and cannot be used while carrying a flag
const LEGWORK = new Set(['uppercut', 'flyingknee', 'skewer', 'dive', 'polevault', 'wyvernleap', 'dragonfall', 'pounce']);
for (const k of ['flyingknee', 'skewer', 'dive', 'polevault', 'wyvernleap', 'dragonfall', 'pounce', 'prowl']) MOVERS.add(k);
// kinds with a swing of their own, so they skip the wizard's puff of magic and casting circle
const BLOWS = new Set(['jab', 'hammerfist', 'ghosthand', 'uppercut', 'spike', 'gutpunch', 'fiststorm', 'groundpound', 'ironguard', 'flyingknee', 'hundredfists', 'flurry', 'spearsweep', 'dive', 'skewer', 'spearspin', 'polevault', 'wyvernleap', 'dragonfall', 'claws', 'bite', 'pounce', 'throat', 'frenzyclaws', 'shakeoff', 'prowl', 'letitout', 'beastout', 'howlblast']);
REACH.push('jab', 'hammerfist', 'ghosthand', 'uppercut', 'spike', 'gutpunch', 'fiststorm', 'groundpound', 'hundredfists', 'flurry', 'spearsweep', 'skewer', 'breathcone', 'claws', 'bite', 'throat', 'frenzyclaws', 'shakeoff', 'dreadhowl');
GROUNDED.add('dive').add('spearfield').add('dragonfall');
const FIGHTER_KINDS = ['jab', 'hammerfist', 'ghosthand', 'uppercut', 'spike', 'groundpound', 'flurry', 'spearsweep', 'breathcone', 'spearfield', 'spearspin', 'wyrm', 'claws', 'bite', 'dreadhowl', 'throat', 'pack', 'howlblast', 'stampede'];   // worth drawing once before the match. See REHEARSE in 95_main.js
const FIGHTERS = new Set(['fist', 'drake', 'wolf', 'carver', 'glass']), noHook = e => e.school === 'blade' || FIGHTERS.has(e.school);   // their own hands are busy, so no left hook on the side

// ---- where people are
const isUp = u => !u.minion && !u.g && u.pos.y > groundY(u.pos.x, u.pos.z, u.pos.y) + .7;
const beastly = e => !!has(e, 'beast'), moonstruck = e => !!has(e, 'moonwolf');
// 0 to 1: how far somebody has grown into the giant wolf
const giantBy = u => u.st && has(u, 'moonwolf') ? smooth01(T - u.st.moonwolf.t0, .25, .95) * smooth01(u.st.moonwolf.u - T, 0, .35) : totemBy(u);
const reachOf = e => moonstruck(e) ? 1.9 : masqOn(e) ? 1.35 : beastly(e) ? 1.18 : 1;
const fistAt = (e, dir, d = 1) => v3(e.pos.x, e.pos.y + 1.3 + giantBy(e) * 1.4, e.pos.z).addScaledVector(dir, d);

// One blow. It lands on everybody in front after o.delay seconds, and every machine draws it where that machine sees them
// range, ang: how far and how wide. line: only what the weapon itself passes through. each(u, L): what to change for this target
function strike(c, dir, o) {
  const { sp, e } = c, range = (o.range || sp.range) * reachOf(e) * (1 + .03 * (c.rk - 1)), cos = Math.cos(o.ang || sp.ang || 1);
  after(o.delay ?? .09, () => {
    if (e.dead) return;
    const from = v3(e.pos.x, e.pos.y + 1.2, e.pos.z), to = from.clone().addScaledVector(dir, range);
    let any = 0;
    for (const u of foes(e.team)) {
      const q = midOf(u), L = q.distanceTo(from);
      const hit = o.line ? segUnit(from, to, u, o.line) >= 0 && los(from, q) : inReach(e, u, dir, range, cos);
      if (!hit) continue;
      any++;
      const x = o.each ? o.each(u, L, range) || {} : {};
      fxImpact(sp, q, (o.size || .7) * (x.k > 1.2 ? 1.5 : 1));
      if (c.own) ctxHurt(c, u, (o.dmg ?? sp.dmg) * (x.k || 1), { st: x.st || o.st || sp.st, leech: o.leech, kb: x.kb || away(u, e.pos, o.kb ?? sp.kb ?? 1, o.up ?? .6) });
    }
    if (any) {
      sfx(o.sound || sp.el + '_i', from, o.loud || .8, o.pitch || 1);
      if (e === me && save.shake) FX.shake = Math.max(FX.shake, o.shake ?? .2);
      if (e === me && (o.shake || 0) > .3) FX.chroma = Math.max(FX.chroma, .3);
    }
    if (o.then) o.then(any);
  });
}
// steps the attacker into the blow. Only the machine that moves them does this
function lunge(c, dir, k) {
  const e = c.e;
  if (!c.own || !e.g || has(e, 'root') || k <= 0) return;
  e.vel.x += dir.x * k;
  e.vel.z += dir.z * k;
}

// ============================================================ THE RUNEFIST'S COMBO
const COMBO_MAX = 5, COMBO_FOR = 5;
const comboOf = e => has(e, 'combo') ? e.st.combo.v : 0;
function addCombo(e, n) {
  if (e.school !== 'fist') return;
  const was = comboOf(e), v = Math.min(COMBO_MAX, was + n);
  e.st.combo = { u: T + COMBO_FOR, v };
  if (e === me && v === COMBO_MAX && was < COMBO_MAX) { sfx('runefull', null, .8); ui.banner('', 'Full combo', .8, 1); }
}
// ============================================================ THE WEREWOLF'S RAGE
const RAGE_DEALT = .62, RAGE_TAKEN = .55, RAGE_FOR = 14;   // rage for each point of damage, and how long it lasts without any. 100 lets the beast out
const rageOf = e => has(e, 'rage') ? e.st.rage.v : 0;
function addRage(e, n) {
  if (e.school !== 'wolf' || beastly(e) || moonstruck(e)) return;
  e.st.rage = { u: T + RAGE_FOR, v: Math.min(100, rageOf(e) + n) };
}

// what a fighter's state does to the spell they are casting now. Runs once, on their own machine, so the answer travels with the spell
function fighterPower(e, sp) {
  let k = 1;
  if (sp.id === 'solvecube') k *= cubePower(e);
  if (sp.spends) { k *= 1 + .12 * comboOf(e); delete e.st.combo; }
  if (sp.kind === 'letitout') return sp.dur + 7 * rageOf(e) / 100;   // for this one, power is how many seconds it lasts
  if (sp.dmg && masqOn(e)) k *= sp.finish ? .5 : 1.2;
  else if (sp.formHit && sp.beast) k *= formPower(e, sp);
  if (sp.dmg && moonstruck(e)) k *= sp.kind === 'howlblast' ? 1 : 1.3;
  else if (sp.dmg && beastly(e)) k *= 1.25;
  return k;
}
const fighterSpeed = e => moonstruck(e) ? 1.05 : beastly(e) ? 1.2 : flurrying(e) ? .85 : formSpeed(e);
const steady = u => moonstruck(u) ? .12 : beastly(u) ? .7 : has(u, 'guard') ? .4 : totemOn(u) || has(u, 'greatswarm') ? .2 : isForm(u, 'turtle') ? .35 : isForm(u, 'bull') ? .55 : 1;   // how far a knock sends them
// host only: how much of a hit gets through
function hardened(u, by, sp, a) {
  a *= glassBends(u, by, sp);
  if (has(u, 'guard') && by && facing(u, by.pos, -.1)) a *= 1 - u.st.guard.v;
  if (moonstruck(u)) a *= .7;
  else if (beastly(u)) a *= .82;
  else if (totemOn(u)) a *= .75;
  else if (has(u, 'greatswarm')) a *= .5;
  else if (isForm(u, 'turtle')) a *= by && facing(u, by.pos, -.1) ? .55 : .8;   // the shell takes more from the front
  return a;
}
// every machine, once for each hit that is not a lingering burn
function fighterHit(u, by, sp, amt) {
  if (!sp) return;
  maskHit(u, by, sp, amt);
  if (by && by.local && !by.minion && body(by)) {
    if (sp.builds) addCombo(by, sp.builds);
    addRage(by, amt * RAGE_DEALT);
  }
  if (u.minion || !u.local) return;
  addRage(u, amt * RAGE_TAKEN);
  if (has(u, 'guard') && by && facing(u, by.pos, -.1)) addCombo(u, 1);
  if (sp.kind === 'spike' && !u.g) { u.vel.set(u.vel.x * .2, -30, u.vel.z * .2); u.dash = null; }
}
const fighterLabels = () => ({
  guard: ['Guarding', '#ffc95a'], refract: ['Refraction', '#d9f2ff'], mirror: ['Mirror Stance', '#eef8ff'], twirl: ['Spear spinning', '#ff9a7a'], mend: ['Mending', '#8dffab']
});

// ---- healing over a few seconds: Dragon's Blood and Lick Your Wounds
KIND.mend = c => {
  const { sp, e } = c, wolf = sp.el === 'wolf';
  for (const n of ['burn', 'poison', 'bleed', 'venom']) delete e.st[n];
  setAct(e, wolf ? 'lick' : 'drink', wolf ? .9 : .7);
  e.st.mend = { u: T + sp.dur, v: 1 };
  healFx(e);
  zones.push({ c, custom: true, u: T + sp.dur, tick: T + .5, step(dt) {
    if (e.dead) return false;
    const el = EL[sp.el];
    if (Math.random() < dt * 26) { const a = rnd(6.28); P(e.pos.x + Math.cos(a) * .5, e.pos.y + rnd(.1, 1.2), e.pos.z + Math.sin(a) * .5, 0, rnd(.6, 1.6), 0, .8, .09, .02, 14, Math.random() < .5 ? el.l2 : [.4, 1, .5], 1, { hdr: 2.2 }); }
    if (T > this.tick) { this.tick += .5; if (c.own) giveHeal(e, e, sp.heal * .5 * c.pw); }
    return T < this.u;
  } });
};

// ============================================================ EVERY FRAME, FOR EVERY WIZARD
function stepFighter(e, dt) {
  if (!FIGHTERS.has(e.school)) return;
  if (e.g) e.jug = 0;
  if (e.school === 'fist') stepFist(e, dt);
  else if (e.school === 'drake') stepDragoon(e, dt);
  else if (e.school === 'carver') stepCarver(e, dt);
  else if (e.school === 'glass') stepGlass(e, dt);
  else stepWolfForm(e, dt);
}
// dashes that close the gap, for computer wizards
const CLOSERS = new Set(['blade', 'fist', 'drake', 'wolf', 'music', 'carver', 'glass']);
