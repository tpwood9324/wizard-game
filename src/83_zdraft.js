// ============================================================ CLASS DRAFT: each team bans classes, then the teams take turns picking. No class is played twice
// MS.cfg.bans is how many each team bans; 0 turns the draft off. While it runs, MS.dr holds it:
//   st 'ban' or 'pick'   bans the banned classes   by which team banned each   turns lists of player ids, one a turn   i the turn   done ids who have picked
// Every step is a phase of its own, so a vote or a pick always belongs to the step it was made in.
// In the modes without teams everybody votes together, and then only those whose class is gone pick again
const BAN_SECS = 25, PICK_SECS = 15;
const draftOptions = () => [[0, 'Off: pick any class'], [1, 'On, 1 ban a team'], [2, 'On, 2 bans a team'], [3, 'On, 3 bans a team']];
const isBanned = k => !!(MS && MS.dr && MS.dr.bans.includes(k));
// may this player be this class? r: their row. In a draft with teams, a class somebody else has is taken
function canTake(k, r) {
  if (!MS || !MS.dr) return true;
  if (isBanned(k)) return false;
  if (noTeams()) return true;
  if (MS.dr.st === 'pick' && MS.ph === 'draft') return !MS.ps.some(q => q !== r && q[3] === k && MS.dr.done.includes(q[0]));
  return !MS.ps.some(q => q !== r && q[3] === k);
}

// ---- host
function startDraft() {
  MS.dr = { st: 'ban', bans: [], by: [], turns: [], i: 0, done: [] };
  for (const r of MS.ps) r[15] = '';
  setPhase('draft', MS.ps.every(r => r[5]) ? 1 : BAN_SECS);
}
function deal(L) { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; }
// the classes with most votes. A side with nobody but computer wizards bans at random
function countVotes(rows, n) {
  const C = new Map();
  for (const r of rows) for (const k of String(r[15] || '').split(',')) if (SCHOOLS[k]) C.set(k, (C.get(k) || 0) + 1);
  const L = deal([...C.keys()]).sort((a, b) => C.get(b) - C.get(a)).slice(0, n);
  if (rows.length && rows.every(r => r[5])) for (const k of deal(Object.keys(SCHOOLS))) if (L.length < n && !L.includes(k)) L.push(k);
  return L;
}
function closeBans() {
  const D = MS.dr, n = MS.cfg.bans;
  if (noTeams()) { D.bans = countVotes(MS.ps, n * 2); D.by = D.bans.map(() => 2); }
  else for (const t of [0, 1]) for (const k of countVotes(MS.ps.filter(r => r[2] === t), n)) if (!D.bans.includes(k)) { D.bans.push(k); D.by.push(t); }
  D.st = 'pick';
  for (const r of MS.ps) r[15] = '';
  if (isMode('swap')) { endDraft(); return; }
  if (noTeams()) {
    D.done = MS.ps.filter(r => !isBanned(r[3])).map(r => r[0]);
    D.turns = [MS.ps.filter(r => isBanned(r[3])).map(r => r[0])];
  } else {
    // one, then two at a time, so that neither team always answers the other. Real players pick before computer wizards
    const q = [0, 1].map(t => deal(MS.ps.filter(r => r[2] === t)).sort((a, b) => a[5] - b[5]).map(r => r[0])), first = Math.random() < .5 ? 0 : 1;
    let t = first, n1 = 1;
    while (q[0].length || q[1].length) { const g = q[t].splice(0, n1); if (g.length) D.turns.push(g); t = 1 - t; n1 = 2; }
  }
  D.i = 0;
  nextTurn();
}
function nextTurn() {
  const D = MS.dr;
  while (D.i < D.turns.length && D.turns[D.i].every(id => !row(id) || D.done.includes(id))) D.i++;
  if (D.i >= D.turns.length) { endDraft(); return; }
  for (const r of MS.ps) r[15] = '';
  setPhase('draft', D.turns[D.i].every(id => !row(id) || row(id)[5]) ? 1.6 : PICK_SECS);
}
function endDraft() {
  MS.dr.st = 'done';
  for (const r of MS.ps) { r[15] = ''; if (!isMode('swap') && !canTake(r[3], r)) r[3] = botSchool(r[2]); }
  syncRoster();
  for (const e of ents.values()) if (!isMode('swap')) e.build = newBuild(e.school);
  afterDraft();
}
function takeClass(r, k) {
  if (MS.dr.done.includes(r[0]) || !SCHOOLS[k] || !canTake(k, r)) return false;
  r[3] = k;
  MS.dr.done.push(r[0]);
  r[15] = '';
  syncRoster();
  pushRoster();
  return true;
}
function draftTick() {
  const D = MS.dr, mine = me && row(me.id);
  if (mine) hearChoice(mine, DRAFT.sel.join(','), DRAFT.lock);
  if (D.st === 'ban') {
    if (phLeft <= 0 || MS.ps.every(r => r[5] || r[12])) closeBans();
    return;
  }
  const now = D.turns[D.i].map(row).filter(r => r && !D.done.includes(r[0]));
  for (const r of now) if (r[5]) takeClass(r, botSchool(r[2]));
  const left = now.filter(r => !D.done.includes(r[0]));
  if (left.length && phLeft > 0) return;
  // out of time: whatever they were looking at, or their usual class, or anything that is left
  for (const r of left) if (!takeClass(r, r[15]) && !takeClass(r, r[3])) takeClass(r, botSchool(r[2]));
  D.i++;
  nextTurn();
}
// what somebody is choosing, and whether they are sure
function hearChoice(r, text, lock) {
  const D = MS.dr, most = D.st === 'ban' ? MS.cfg.bans : 1, L = [...new Set(String(text).slice(0, 80).split(',').filter(k => Object.hasOwn(SCHOOLS, k) && (D.st === 'ban' || canTake(k, r))))].slice(0, most).join(',');
  const turn = D.st === 'ban' || (D.turns[D.i] || []).includes(r[0]);
  if (!turn || D.done.includes(r[0])) return;
  const sure = lock ? 1 : 0;
  if (D.st === 'pick' && sure && L) { takeClass(r, L); return; }
  if (r[15] === L && r[12] === (D.st === 'ban' ? sure : 0)) return;
  r[15] = L;
  r[12] = D.st === 'ban' ? sure : 0;
  pushRoster();
}
const hearDraft = (r, m) => { if (m[8] === MS.n + 1) hearChoice(r, m[9], m[10]); };
// somebody joined while it was going on: they pick last
function draftLate(r) {
  r[15] = '';
  if (MS.dr.st === 'pick') { MS.dr.turns.push([r[0]]); if (!canTake(r[3], r)) r[3] = botSchool(r[2]); }
}

// ---- what a guest is sent, checked field by field
function cleanExtras(m, o) {
  const keys = L => (Array.isArray(L) ? L : []).filter(k => typeof k === 'string' && Object.hasOwn(SCHOOLS, k)).slice(0, 40);
  if (Array.isArray(m.hill)) o.hill = cleanHill(m.hill);
  if (m.siege) { const q = cleanSiege(m.siege); if (q) o.siege = q; }
  if (Array.isArray(m.lad)) { const L = keys(m.lad); if (L.length) o.lad = L; }
  if (m.dr && typeof m.dr === 'object') o.dr = { st: ['ban', 'pick', 'done'].includes(m.dr.st) ? m.dr.st : 'done', bans: keys(m.dr.bans), by: numList(m.dr.by, 12), turns: (Array.isArray(m.dr.turns) ? m.dr.turns : []).filter(Array.isArray).slice(0, 20).map(L => L.slice(0, 16).map(num)), i: num(m.dr.i), done: (Array.isArray(m.dr.done) ? m.dr.done : []).slice(0, 40).map(num) };
  o.ps.forEach((r, i) => { const q = m.ps.filter(Array.isArray)[i]; r[15] = q && typeof q[15] === 'string' ? keys(q[15].split(',')).join(',') : ''; });
}

// ---- my side of it
const DRAFT = { sel: [], lock: false, n: -1, sig: '', t: 0, tick: 0 };
const myTurn = () => !!me && !!MS.dr && (MS.dr.st === 'ban' || ((MS.dr.turns[MS.dr.i] || []).includes(me.id) && !MS.dr.done.includes(me.id)));
const tellDraft = c => { c[8] = MS.n + 1; c[9] = DRAFT.sel.join(','); c[10] = DRAFT.lock ? 1 : 0; };
function openDraft() {
  const D = MS.dr;
  DRAFT.sel = [];
  DRAFT.lock = false;
  DRAFT.sig = '';
  DRAFT.tick = 0;
  if (D && D.st === 'pick' && myTurn() && canTake(save.school, row(me.id))) DRAFT.sel = [save.school];
  show('pause', false);
  clearField();
  for (const e of ents.values()) { e.dead = true; e.model.root.visible = false; }
  if (screenNow !== 'draft') { setScreen('draft'); setPreview(); }
  sfx(D && D.st === 'pick' && myTurn() ? 'ready' : 'tick');
  drawDraft();
}
function draftChoose(k) {
  if (!me || !MS.dr || !myTurn() || DRAFT.lock) return;
  const ban = MS.dr.st === 'ban';
  if (!ban && !canTake(k, row(me.id))) { sfx('no'); return; }
  if (!ban) DRAFT.sel = [k];
  else if (DRAFT.sel.includes(k)) DRAFT.sel = DRAFT.sel.filter(q => q !== k);
  else DRAFT.sel = [...DRAFT.sel, k].slice(-MS.cfg.bans);
  sfx('ui');
  DRAFT.sig = '';
  drawDraft();
}
function draftLock() {
  if (!myTurn() || (MS.dr.st === 'pick' && !DRAFT.sel.length)) return;
  DRAFT.lock = MS.dr.st === 'ban' ? !DRAFT.lock : true;
  if (MS.dr.st === 'pick') { save.school = DRAFT.sel[0]; persist(); }
  sfx('buy');
  DRAFT.sig = '';
  drawDraft();
}
function draftSeat(r) {
  const D = MS.dr, done = D.st === 'pick' && D.done.includes(r[0]), now = D.st === 'pick' && !done && (D.turns[D.i] || []).includes(r[0]), mine = me && r[0] === me.id, ally = mine || noTeams() || (me && row(me.id) && r[2] === row(me.id)[2]);
  const look = mine ? DRAFT.sel : ally ? String(r[15] || '').split(',').filter(k => SCHOOLS[k]) : [];   // the other team's votes and thoughts stay hidden
  const face = done ? portrait(r[3]) : D.st === 'pick' && look[0] ? portrait(look[0]) : '?';
  const says = done ? SCHOOLS[r[3]].name : now ? (look[0] ? SCHOOLS[look[0]].name + '?' : 'Picking') : D.st === 'ban' ? (look.length ? 'Bans ' + look.map(k => SCHOOLS[k].name).join(', ') : r[5] ? 'Computer' : r[12] ? 'Sure' : 'Thinking') : 'Waiting';
  return `<div class="seat ${done ? 'chosen' : ''} ${now ? 'now' : ''} ${mine ? 'me' : ''}" style="--tc:${TEAMS[sideOf(r)].col}"><span class="face">${face}</span><span><b>${esc(r[1])}${mine ? ' (you)' : ''}</b><small>${says}</small></span></div>`;
}
function drawDraft() {
  if (!MS || !MS.dr || MS.ph !== 'draft') return;
  const D = MS.dr, mineNow = myTurn(), ban = D.st === 'ban', n = MS.cfg.bans, solo = noTeams();
  const sig = JSON.stringify([D, MS.ps, DRAFT.sel, DRAFT.lock]);
  if (sig === DRAFT.sig) return;
  DRAFT.sig = sig;
  const names = (D.turns[D.i] || []).map(row).filter(Boolean).map(r => r[1]);
  setT('drT', ban ? 'Ban classes' : mineNow ? 'Your pick' : names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] + ' are picking' : (names[0] || 'Someone') + ' is picking');
  setT('drS', ban ? (solo ? `Vote for up to ${n}. The ${n * 2} classes with the most votes are out for this match.` : `Vote for up to ${n}. Your team’s ${n > 1 ? n + ' most voted classes are' : 'most voted class is'} out for this match, for both teams.`) : mineNow ? 'Choose a class and lock it in. Nobody else can have it.' : 'Classes that are banned or taken are crossed out.');
  $('drBans').innerHTML = D.bans.length ? '<small>Banned</small>' + D.bans.map((k, i) => `<span class="bn" style="--tc:${D.by[i] < 2 ? TEAMS[D.by[i]].col : 'var(--ink)'}" title="${SCHOOLS[k].name}">${portrait(k)}</span>`).join('') : '';
  $('drA').innerHTML = MS.ps.filter((r, i) => solo ? i % 2 === 0 : r[2] === 0).map(draftSeat).join('');
  $('drB').innerHTML = MS.ps.filter((r, i) => solo ? i % 2 === 1 : r[2] === 1).map(draftSeat).join('');
  const votes = {};
  if (ban) for (const r of MS.ps) if (me && r[0] !== me.id && (solo || r[2] === row(me.id)[2])) for (const k of String(r[15] || '').split(',')) if (k) (votes[k] = votes[k] || []).push(r[1]);
  for (const b of $('drGrid').querySelectorAll('.pt')) {
    const k = b.dataset.s, gone = isBanned(k), taken = !ban && !gone && !canTake(k, me && row(me.id));
    b.classList.toggle('on', DRAFT.sel.includes(k));
    b.classList.toggle('ban', ban);
    b.classList.toggle('gone', gone || taken);
    b.disabled = !mineNow || DRAFT.lock || gone || taken;
    b.setAttribute('aria-pressed', DRAFT.sel.includes(k));
    b.querySelector('.who').innerHTML = gone ? '<i>Banned</i>' : (votes[k] || []).map(q => `<i>${esc(q)}</i>`).join('');
  }
  const go = $('drGo'), k = DRAFT.sel[0];
  go.disabled = !mineNow || (!ban && (!k || DRAFT.lock));
  go.textContent = ban ? (DRAFT.lock ? 'Change my vote' : DRAFT.sel.length ? 'Confirm vote' : 'Ban nothing') : !mineNow ? 'Wait for your turn' : k ? 'Lock in ' + SCHOOLS[k].name : 'Choose a class';
}
function stepDraft() {
  if (screenNow !== 'draft') return;
  if (!MS || MS.ph !== 'draft') return;
  const left = Math.max(0, Math.ceil(phLeft));
  setT('drC', left);
  $('drC').classList.toggle('low', left <= 5);
  if (left <= 5 && left > 0 && left !== DRAFT.tick && myTurn() && !DRAFT.lock) { DRAFT.tick = left; sfx('tick'); }
  if (T > DRAFT.t) { DRAFT.t = T + .15; if (DRAFT.lock && MS.dr.st === 'pick' && myTurn() && !canTake(DRAFT.sel[0], row(me.id))) { DRAFT.lock = false; DRAFT.sel = []; DRAFT.sig = ''; } drawDraft(); }   // a teammate got there first
}
$('drGo').onclick = draftLock;
$('drGrid').addEventListener('click', e => { const b = e.target.closest('.pt'); if (b) draftChoose(b.dataset.s); });
$('drBook').onclick = () => { sfx('ui'); BOOK.k = DRAFT.sel[0] || save.school; drawBook(); show('book'); };
