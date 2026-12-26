// ============================================================ CLASS SWAP: free for all where every kill turns you into the next class
// Everybody climbs the same ladder of classes, shuffled by the host at the start of the match. MS.lad is the ladder and a player's
// score this round says which rung they are on. Nobody shops: each class comes with a full set of spells.
// Left out: the two supports, who need a team, and the Riftwalker while there are computer wizards, who cannot use the doors
function makeLadder() {
  const bots = MS.ps.some(r => r[5]), L = Object.keys(SCHOOLS).filter(k => !SCHOOLS[k].helps && !isBanned(k) && !(bots && NOT_FOR_BOTS.includes(k)));
  for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
  return L;
}
const rung = r => MS.lad[(MS.sc[sideOf(r)] || 0) % MS.lad.length];
function resetLadder() {
  H.turns = [];
  for (const r of MS.ps) r[3] = MS.lad[0];
  syncRoster();
}
function startLadder() {
  MS.lad = makeLadder();
  startRound([...ents.values()]);
}
// host: whoever has just scored moves up. The roster carries the change, and every machine shows it
function climbLadder() {
  const L = H.turns;
  H.turns = [];
  for (const id of L) { const r = row(id); if (r && (MS.sc[sideOf(r)] || 0) < goalN()) r[3] = rung(r); }
  syncRoster();
  pushRoster();
}
// a full set for a class: its first spells, then an ultimate, a defence, a movement spell and more attacks until the keys are full
const LADDER_KIT = new Map();
function ladderKit(school) {
  if (LADDER_KIT.has(school)) return LADDER_KIT.get(school);
  const e = { school, bot: false, cd: {}, build: newBuild(school) }, S = e.build.slots;
  const learn = id => { if (!id || e.build.own[id] || !Object.values(S).some(q => !q)) return; e.build.own[id] = 1; equip(e, id); };
  for (const id of firstSpells(school)) learn(id);
  for (const cat of ['ult', 'def', 'util', 'off', 'off', 'def']) {
    const has1 = cat !== 'off' && Object.values(S).some(id => id && SPELLS[id].cat === cat);
    if (!has1) learn(SPELL_IDS.find(id => SPELLS[id].cat === cat && !SPELLS[id].any && canLearn(e, id) && !e.build.own[id] && !(isSmallTurret(id) && Object.values(S).some(isSmallTurret))));
  }
  LADDER_KIT.set(school, e.build);
  return e.build;
}
const ladderBuild = school => JSON.parse(JSON.stringify(ladderKit(school)));
// at the start of a round, for anybody whose class did not change and so was not made afresh
function readyLadder() { for (const e of ents.values()) if (!e.build.slots.pri) e.build = ladderBuild(e.school); }
// the classes the players will need next, so their spells are ready before they are cast
function comingUp() {
  if (!isMode('swap') || !MS.lad) return [];
  const most = Math.max(0, ...MS.ps.map(r => MS.sc[sideOf(r)] || 0));
  return MS.lad.slice(0, most + 4);
}
// the same wizard in the same place as somebody else. A new one is made, so nothing of the old class is left on them
const KEPT = ['yaw', 'pitch', 'g', 'gold', 'ult', 'jumps', 'dead', 'respawn', 'lastHit', 'hurtT', 'home', 'lastG', 'wantHp', 'ready', 'dodgeT', 'buf', 'assist', 'sy'];
function changeForm(old, r) {
  const share = clamp(old.hp / (old.maxHp || 1), 0, 1);
  old.remove();
  const e = new Ent(r);
  e.pos.copy(old.pos);
  e.vel.copy(old.vel);
  for (const k of KEPT) if (old[k] !== undefined) e[k] = old[k];
  e.maxHp = maxHpOf(e.build);
  e.hp = e.dead ? 0 : Math.min(e.maxHp, Math.max(1, e.maxHp * share) + e.maxHp * .35);   // a kill also gives back a good third of your health
  old.dead = true;
  ents.set(r[0], e);
  if (me === old) { me = e; barSig = ''; }
  if (e.dead || MS.ph !== 'fight') return e;
  e.model.root.visible = true;
  const c = EL[e.school], p = e.pos;
  bubble(v3(p.x, p.y + 1, p.z), 1.8, c.c, .4);
  shock(p, 3, c.c, .45);
  runeCircle(v3(p.x, p.y + .03, p.z), c.c, 1.6, 1.2);
  burst(v3(p.x, p.y + .4, p.z), 34, { spd: [.5, 3], rad: .6, up: 3, life: [.5, 1.1], s0: .12, s1: .02, tile: 14, c: c.l2, c2: c.l, hdr: 3, drag: 1 });
  sfx(e.school + '_c', e === me ? null : p, 1);
  if (e === me) { const next = MS.lad && MS.lad[((MS.sc[e.team] || 0) + 1) % MS.lad.length]; ui.banner(SCHOOLS[e.school].name, (MS.sc[e.team] || 0) + 1 < goalN() && next ? 'Next: ' + SCHOOLS[next].name : 'One more kill wins the round', 2); }
  return e;
}
// before the play of the match is shown: everybody back in the class they were in then
function asTheyWere(C) {
  const f = C.fr.filter(q => q.t <= C.last - .15).pop() || C.fr[0];
  for (const q of f.e) {
    const e = ents.get(q[0]), r = row(q[0]);
    if (!e || !r || !SCHOOLS[q[18]] || q[18] === e.school) continue;
    const was = r.slice();
    was[3] = q[18];
    changeForm(e, was);
  }
  return ents.get(C.id);
}
