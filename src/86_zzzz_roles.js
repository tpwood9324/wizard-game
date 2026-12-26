// ============================================================ SPELLS CHANGED TO SUIT THE GROUP THEIR CLASS IS IN. The groups are in 20_zzzz_roles.js

// ---- Druid (support). Barkskin goes on a teammate
const barkPieces = CAST_FX.barkskin;
CAST_FX.barkskin = () => {};   // nothing on the caster: the bark appears on whoever gets it
HELP.barkskin = (c, u) => {
  const was = u.shieldU > T ? u.shield || 0 : 0;
  barkPieces(Object.assign({}, c, { e: u }));
  KIND.shield(Object.assign({}, c, { e: u }));
  u.shieldBy = c.e.id;
  u.shield = Math.max(u.shield, was);   // never less than they were already wearing
  u.shieldMax = u.shield;
  if (u !== c.e) lightning(midOf(c.e), midOf(u), EL.nature.c, .12, .4, .03);
};
// Bramble Seed: the pod and each of its pieces heal teammates where they burst
// the pod also bursts on a hurt teammate it touches, instead of flying through them
SHOT_STEP.bramblebomb = (s, dt) => {
  if (!s.sp.split || s.age < .06) return;
  const next = s.p.clone().addScaledVector(s.v, dt);
  for (const u of ents.values()) if (u !== s.c.e && u.team === s.team && !u.dead && u.hp < u.maxHp - 1 && segUnit(s.p, next, u, s.sp.r) >= 0) { s.life = 0; return; }
};
SHOT_END.bramblebomb = s => {
  if (!s.own || !s.sp.mend) return;
  const p = s.p.clone().setY(s.p.y + .2);
  for (const u of matesOf(s.c.e)) {
    if (midOf(u).distanceTo(p) > s.sp.splash + .6 || !los(p, midOf(u))) continue;
    mendMark(s.c, u);
    giveHeal(s.c.e, u, s.sp.mend * s.c.pw);
  }
};

// ---- Lightbringer (support). Host only: who Sunspear heals. Whoever has the smallest share of their health left
function mostHurt(e, range) {
  let b = e;
  for (const u of matesOf(e)) if (u.pos.distanceTo(e.pos) < range && u.hp / u.maxHp < b.hp / b.maxHp) b = u;
  return b;
}

// ---- Voidbound (trickster). The third Black Bolt in a row
function lidsShut(u) {
  const p = v3(u.pos.x, u.pos.y + 1.65, u.pos.z);
  burst(p, 12, { spd: [.5, 2], rad: .3, life: [.4, .8], s0: .4, s1: .8, tile: 2, c: [.012, .002, .006], a: .9, add: 0 });
  sfx('void_i', p, .7, 1.5);
}

// ---- Melee. Thrown main spells with fade: full strength for that many metres, then down to 40% at twice as far
const FAR_LEFT = .4;
const farK = s => s.sp.fade ? lerp(1, FAR_LEFT, clamp((s.age * s.sp.speed - s.sp.fade) / s.sp.fade, 0, 1)) : 1;
// it gets smaller as it gets weaker, so that you can see it
function dimShot(s) {
  if (!s.full) s.full = s.m.scale.clone();
  s.m.scale.copy(s.full).multiplyScalar(lerp(.35, 1, farK(s)));
}

// ---- Necromancer (damage). Who the skeletons go for: the last enemy hit with a main spell, for six seconds, unless they can only see somebody else
const PREY_FOR = 6;
function preyOf(m) {
  const e = ents.get(m.by), u = e && e.prey;
  if (!u || T - e.preyT > PREY_FOR || !alive(u) || u.team === m.team || has(u, 'hidden')) return null;
  if (m.seen && m.seen.size && !m.seen.has(u)) return null;
  return u;
}

// ---- Tidecaller (zone control). Kraken Guard goes where you point, and through a Riftwalker's door like everything else that lands on a spot
GROUNDED.add('tentacles');
THROUGH.add('tentacles');
