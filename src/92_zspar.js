// ============================================================ THE SPARRING SPAR_RING: one computer wizard, of any class, as good as you ask for
const SPAR = { on: false, bot: null, k: '', you: 0, them: 0, over: false, go: 0, count: 0 };
const SPAR_WAIT = 3;   // seconds before each round starts
const sparClasses = () => Object.keys(SCHOOLS).filter(k => !NOT_FOR_BOTS.includes(k));
const sparScreen = () => inRange() && screenNow === 'spar';

function sparStart() {
  trialStop('');
  sparStop();
  const k = save.sparK && sparClasses().includes(save.sparK) ? save.sparK : pick(sparClasses());
  const name = pick(BOT_NAMES), id = H.next++;
  MS.ps.push([id, name, 1, k, randSkin(HER_NAMES.has(name) ? 1 : 0), 1, 0, 0, 0, 0, '', 0, 0, 0]);
  syncRoster();
  const e = ents.get(id);
  e.diff = clamp(save.sparD ?? 1, 0, DIFF.length - 1);
  sparBuild(e);
  Object.assign(SPAR, { on: true, bot: e, k, you: 0, them: 0 });
  sparRound(true);
}
function sparStop() {
  if (!SPAR.on) return;
  SPAR.on = false;
  MS.ps = MS.ps.filter(r => r[0] !== SPAR.bot.id);
  clearField();
  syncRoster();
  SPAR.bot = null;
}
// a different set of spells every time, so the same class does not always fight the same way
function sparBuild(e) {
  e.build = newBuild(e.school);
  const all = SPELL_IDS.filter(id => canLearn(e, id));
  for (const id of all) e.build.own[id] = 1;
  for (const id of firstSpells(e.school)) equip(e, id);
  for (const slot in SLOTS) {
    if (e.build.slots[slot]) continue;
    const L = all.filter(q => SLOTS[slot].home.includes(SPELLS[q].cat) && SPELLS[q].el === e.school && !['lift', 'pad'].includes(SPELLS[q].kind) && !Object.values(e.build.slots).includes(q));
    if (L.length) equip(e, pick(L), slot);
  }
}
// both back to their marks at full health. first: a new fight, so ultimates start empty too
function sparRound(first) {
  clearField();
  SPAR.over = false;
  SPAR.go = T + SPAR_WAIT;
  SPAR.count = SPAR_WAIT + 1;
  for (const [e, s] of [[me, -1], [SPAR.bot, 1]]) {
    e.cd = {};
    e.dodgeT = 0;
    bcast('spawn', [e.id, SPAR_RING.x + s * 12, 0, SPAR_RING.z, -s * Math.PI / 2, maxHpOf(e.build), first ? 1 : 0]);
  }
}
// the opponent stands still during the countdown, while you are down, and while you have a menu open
const sparWaits = e => SPAR.on && e === SPAR.bot && (T < SPAR.go || !playing() || !me || me.dead);
// where somebody on the range comes back. Returns true when it has been dealt with
function rangeSpawn(e) {
  if (SPAR.on && (e === me || e === SPAR.bot)) { sparRound(false); return true; }
  if (e === me && TRIAL.again) { trialToStart(); return true; }
  return false;
}
function sparTick() {
  if (!SPAR.on) return;
  const b = SPAR.bot, n = Math.ceil(SPAR.go - T);
  if (n < SPAR.count) {
    SPAR.count = n;
    if (n > 0) { ui.banner(String(n), `${SCHOOLS[b.school].name}, ${DIFF[b.diff].n}`, 1); sfx('tick'); }
    if (n === 0) { ui.banner('Fight', '', 1); sfx('horn', null, .7, 1.5); }
  }
  // it never leaves by itself: only a hit can send it over the wall
  const dx = b.pos.x - SPAR_RING.x, dz = b.pos.z - SPAR_RING.z, far = Math.hypot(dx, dz), most = SPAR_RING.r - 1.5;
  if (far > most && far < most + 2 && T > (b.kbT || 0) + 1) {
    b.pos.x = SPAR_RING.x + dx / far * most;
    b.pos.z = SPAR_RING.z + dz / far * most;
  }
  if (!SPAR.over && (me.dead || b.dead)) {
    SPAR.over = true;
    if (b.dead) SPAR.you++;
    if (me.dead) SPAR.them++;
    ui.banner(me.dead && b.dead ? 'Draw' : b.dead ? 'You win' : b.name + ' wins', SPAR.you + ' to ' + SPAR.them, 2);
  }
  if (!me.dead && me.pos.x < SPAR_RING.gate && me.pos.y > -2) {
    const s = SPAR.you + ' to ' + SPAR.them;
    sparStop();
    ui.banner('', 'Sparring over: ' + s, 2.5);
  }
}

// ---- the screen where you choose who to fight
function openSpar() {
  if (!inRange() || !me) return;
  if (rangeShop()) letGo();
  INPUT.keys = {};
  INPUT.fire = false;
  show('pause', false);
  show('board', false);
  sfx('ui');
  setScreen('spar');
  drawSpar();
}
function closeSpar() {
  sfx('ui');
  setScreen('play');
  tryLock();
}
function drawSpar() {
  const k = save.sparK || '', d = save.sparD ?? 1;
  fill('spClasses', `<button class="sch ${k ? '' : 'on'}" data-s="">${icon('nova', 'arcane')}Surprise me</button>` + byRole(q => `<button class="sch ${q === k ? 'on' : ''}" data-s="${q}" aria-pressed="${q === k}">${icon(SCH_ICON[q], q)}${SCHOOLS[q].name}</button>`, q => !NOT_FOR_BOTS.includes(q)));
  fill('spDiff', DIFF.map((q, i) => `<button class="${i === d ? 'on' : ''}" data-d="${i}" aria-pressed="${i === d}">${q.n}</button>`).join(''));
  setT('spGo', SPAR.on ? 'Start a new fight' : 'Fight');
  show('spStop', SPAR.on);
}
$('spClasses').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; save.sparK = b.dataset.s; persist(); sfx('ui'); drawSpar(); });
$('spDiff').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; save.sparD = +b.dataset.d; persist(); sfx('ui'); drawSpar(); });
$('spGo').onclick = () => { closeSpar(); sparStart(); };
$('spStop').onclick = () => { sparStop(); spawnEnt(me, true); closeSpar(); };
$('spBack').onclick = closeSpar;
$('pSpar').onclick = $('rgSpar').onclick = openSpar;
