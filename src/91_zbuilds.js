// ============================================================ SAVED BUILDS: a set of spells, ranks, passives and keys, kept for each class and bought back with one press
// save.builds[class] is a list of { n: name, own: { spell: rank }, pas: { passive: level }, slots: { key: spell } }. own keeps the order
// things were learned in, and that is the order they are bought in when there is not enough gold for all of it
const BUILDS_MOST = 4;
const LAST_NAME = 'Last match';
function buildsOf(school) {
  if (!save.builds || typeof save.builds !== 'object') save.builds = {};
  if (!Array.isArray(save.builds[school])) save.builds[school] = [];
  save.builds[school].forEach(b => renewBuild(b, school));
  return save.builds[school];
}
// a spell that was replaced by another: a saved build gets the new one in its place
const REPLACED = { spearthrust: 'spearflurry', hourglass: 'childhood', temper: 'rivets', spikes: 'patchkit', masterwork: 'goodasnew', arpeggio: 'stanzawhip', cymbal: 'drumsticks', loosethreads: 'catscradle', longarms: 'handcradle' };
// three classes once shared the name cradle. The Dreamcaller kept it
const CRADLES = { thread: 'catscradle', marrow: 'handcradle' };
function renewBuild(b, school) {
  const swap = CRADLES[school] ? { ...REPLACED, cradle: CRADLES[school] } : REPLACED;
  for (const old in swap) {
    if (!b.own || !b.own[old]) continue;
    b.own = Object.fromEntries(Object.entries(b.own).map(([id, rk]) => [id === old ? swap[old] : id, rk]));
    for (const k in b.slots) if (b.slots[k] === old) b.slots[k] = swap[old];
  }
}
const packBuild = (n, b) => ({ n, own: { ...b.own }, pas: Object.fromEntries(Object.entries(b.pas).filter(q => q[1])), slots: { ...b.slots } });
const hasSpells = b => Object.keys(b.own).length > 0;
// everything still to buy for a build, in order: each spell once, then the ranks, then the passives
function shoppingList(e, b) {
  const L = [], ids = Object.keys(b.own).filter(id => SPELLS[id] && canLearn(e, id)), main = ids.filter(id => SPELLS[id].cat === 'pri'), rest = ids.filter(id => SPELLS[id].cat !== 'pri');
  for (const id of [...main.slice(0, 1), ...rest, ...main.slice(1)]) if (!e.build.own[id]) L.push({ id, price: SPELLS[id].price });
  for (let rk = 2; rk <= 3; rk++) for (const id of ids) if (b.own[id] >= rk && (e.build.own[id] || 1) < rk) L.push({ id, price: RANK_PRICE[rk - 1] });
  for (const id of Object.keys(b.pas)) if (PASSIVES[id] && passivesFor(e.school).includes(id)) for (let n = e.build.pas[id] || 0; n < Math.min(b.pas[id], PASSIVES[id].max); n++) L.push({ pas: id, price: PASSIVES[id].price + n * 50 });
  return L;
}
const costOf = L => isMode('range') ? 0 : L.reduce((a, q) => a + q.price, 0);
// puts the spells on the keys the build had them on, as far as they are owned
function setKeys(e, b) {
  for (const k of Object.keys(SLOTS)) {
    const id = b.slots[k];
    if (!id || !SPELLS[id] || !e.build.own[SPELLS[id].of || id] || e.build.slots[k] === id) continue;
    if (SPELLS[id].of && !Object.values(e.build.slots).includes(id)) setBrushwork(e, SPELLS[id].of);
    equip(e, id, k);
  }
}
function buyBuild(e, b) {
  const L = shoppingList(e, b), missed = [];
  let got = 0;
  for (const q of L) { if (q.id ? buySpell(e, q.id) : buyPassive(e, q.pas)) got++; else missed.push(q); }
  setKeys(e, b);
  return { got, missed, all: L.length };
}
function saveBuild(i) {
  const L = buildsOf(me.school), old = L[i], used = L.map(q => q.n);
  let n = old ? old.n : '';
  for (let k = 1; !n; k++) if (!used.includes('Build ' + k)) n = 'Build ' + k;
  L[old ? i : L.length] = packBuild(n, me.build);
  persist();
  return n;
}
// kept by itself when a match ends, so the next one can start from it
function keepLastBuild() {
  if (!me || isMode('range') || isMode('swap') || !hasSpells(me.build)) return;
  const L = buildsOf(me.school), i = L.findIndex(q => q.last), b = Object.assign(packBuild(LAST_NAME, me.build), { last: 1 });
  if (i >= 0) L[i] = b; else L.unshift(b);
  persist();
}
function drawBuilds() {
  const L = buildsOf(me.school), own = L.filter(b => !b.last).length;
  const line = (b, i) => {
    const need = shoppingList(me, b), cost = costOf(need), pics = [...new Set(Object.keys(SLOTS).map(k => b.slots[k]).filter(id => id && SPELLS[id]))].map(spellIcon).join('');
    const say = !need.length ? 'Use' : isMode('range') ? 'Use' : cost <= me.gold ? 'Buy ' + cost : 'Buy part';
    return `<div class="bd" data-i="${i}"><button class="nm" data-do="name" title="Rename" ${b.last ? 'disabled' : ''}>${esc(b.n)}</button><span class="bp">${pics}</span><div class="bb"><button class="go" data-do="buy" title="${need.length ? cost + ' gold for everything still missing' : 'You own all of it'}">${say}</button>${b.last ? '' : '<button data-do="save" title="Replace with what you have now">Update</button><button data-do="drop" aria-label="Delete ' + esc(b.n) + '">✕</button>'}</div></div>`;
  };
  return `<div id="builds"><h3>Saved builds</h3>${L.map(line).join('') || '<p class="dim">Save the spells you have now, and buy them all back with one press in any later match.</p>'}${own < BUILDS_MOST ? `<button data-do="new" ${hasSpells(me.build) ? '' : 'disabled'}>Save what I have now</button>` : ''}</div>`;
}
$('loadout').addEventListener('click', e => {
  const b = e.target.closest('#builds [data-do]');
  if (!b || !me) return;
  e.stopPropagation();
  const L = buildsOf(me.school), i = b.closest('.bd') ? +b.closest('.bd').dataset.i : -1, what = b.dataset.do, B = L[i];
  letGo();
  if (what === 'new' || what === 'save') { if (!hasSpells(me.build)) { say('You have no spells to save yet.'); return; } const n = saveBuild(what === 'save' ? i : L.length); say(n + ' saved.'); sfx('buy'); }
  if (what === 'drop' && B) { if (b.dataset.sure) { L.splice(i, 1); persist(); sfx('ui'); } else { b.dataset.sure = 1; b.textContent = 'Delete?'; return; } }
  if (what === 'name' && B) { renameBuild(b, B); return; }
  if (what === 'buy' && B) {
    const q = buyBuild(me, B), short = costOf(q.missed);
    say(!q.all ? B.n + ' is on your keys.' : !q.missed.length ? B.n + ' bought.' : q.got ? `Bought ${q.got} of ${q.all}. The rest costs ${short} more gold.` : `Not enough gold yet. It costs ${short}.`);
    sfx(q.got || !q.all ? 'buy' : 'no');
  }
  drawShop();
});
function renameBuild(b, B) {
  const t = document.createElement('input');
  t.type = 'text';
  t.maxLength = 16;
  t.value = B.n;
  t.setAttribute('aria-label', 'Name of this build');
  b.replaceWith(t);
  t.focus();
  t.select();
  let done = false;
  const end = keep => { if (done) return; done = true; if (keep && t.value.trim()) { B.n = t.value.trim(); persist(); } drawShop(); };
  t.onblur = () => end(true);
  t.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') end(true); if (e.key === 'Escape') end(false); };
}
