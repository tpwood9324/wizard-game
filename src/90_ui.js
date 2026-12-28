// ============================================================ INTERFACE
const show = (id, on = true) => $(id).classList.toggle('hide', !on);
const SCREENS = ['home', 'ward', 'lobby', 'pick', 'draft', 'shop', 'spar', 'podium'];
let screenNow = '';
function setScreen(s) { screenNow = s; if (s === 'play') startHold(); closeDD(); show('maps', false); if (s !== 'play') show('loose', false); for (const k of SCREENS) show(k, k === s); show('hud', s === 'play'); show('touch', s === 'play' && TOUCH.on); if (s !== 'play' && document.pointerLockElement) { INPUT.soft = performance.now(); document.exitPointerLock(); } showPointer(); }
const wardFrom = { s: 'home' };
let wishTeam = -1, wishN = 0, ownMap = false;   // ownMap: the host picked this arena by hand, so changing team size leaves it alone
const plates = new Map(), nums = [];
const wp = v3();
function project(x, y, z) { wp.set(x, y, z).project(camera); return wp.z < 1 && wp.z > -1 ? [(wp.x * .5 + .5) * innerWidth, (-wp.y * .5 + .5) * innerHeight] : null; }

const ui = {
  banT: 0,
  banner(h, p, dur = 2.2, small) { const b = $('ban'); b.children[0].textContent = h; b.children[1].textContent = p; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); b.style.opacity = 1; this.banT = T + dur; },
  warn(n) { this.banner('', 'Enemy casts ' + n + '!', 1.5); },
  // hit: your spell landed. big: 40 damage or more. shield: absorbed. tick: burning, poison or your summons. kill: you broke them. mend: your main spell reached a teammate, a green plus instead of a cross
  hitmark(kind) {
    const M = { tick: ['#ffffff', .62, 170, 1], hit: ['#ffffff', 1, 260, 2], shield: ['#8fd4ff', 1, 280, 2], mend: ['#4dff8f', 1.1, 300, 1.5], big: ['#ffb13d', 1.3, 340, 3], kill: ['#ff4038', 1.65, 620, 4] }[kind], now = performance.now(), m = $('mark');
    if (now < this.markU && M[3] < this.markR) return;   // a small hit never hides a big one
    this.markU = now + M[2] * .7; this.markR = M[3]; m.style.color = M[0]; m.style.rotate = kind === 'mend' ? '45deg' : '0deg'; const s = M[1];
    if (this.markA) this.markA.cancel();
    this.markA = m.animate([{ opacity: 1, transform: `scale(${s * 1.55})` }, { opacity: 1, transform: `scale(${s})`, offset: .28 }, { opacity: 1, transform: `scale(${s})`, offset: .6 }, { opacity: 0, transform: `scale(${s * (kind === 'kill' ? 1.5 : 1.12)})` }], { duration: M[2], easing: 'ease-out' });
    if (kind === 'kill' || now > (this.markS || 0)) { this.markS = now + 45; sfx('mark_' + kind); }   // one sound when a blast hits several at once
  }, markU: 0, markR: 0,
  num(u, txt, col, big) { if (nums.length > 26) nums.shift().el.remove(); const el = document.createElement('div'); el.className = big ? 'dn big' : 'dn'; el.textContent = txt; el.style.color = col; el.style.opacity = 0; if (typeof txt === 'number') el.style.fontSize = Math.round(clamp(17 + txt * .3, 19, 46)) + 'px'; $('plates').append(el); nums.push({ el, t: 0, x: u.pos.x + rnd(-.3, .3), y: u.pos.y + (u.h || 1.9) + .2, z: u.pos.z + rnd(-.3, .3), dx: rnd(-26, 26) }); },
  dir(p) { const el = document.createElement('div'); $('dirs').append(el); const o = { el, p: p.clone(), t: T }; this.dirs.push(o); requestAnimationFrame(() => requestAnimationFrame(() => el.style.opacity = 0)); setTimeout(() => { el.remove(); this.dirs.splice(this.dirs.indexOf(o), 1); }, 900); }, dirs: [],
  // who killed whom, and with what. Lines about you stay longer and stand out
  feed(by, u, si) {
    const d = document.createElement('div'), nm = e => `<span style="color:${TEAMS[e.team].col}">${esc(e.name)}</span>`, mine = u === me || by === me, how = si >= 0 ? SPELLS[SPELL_IDS[si]].name : by && by !== u ? 'knocked off the edge' : 'fell';
    d.className = 'kf' + (mine ? ' mine' : '') + (u === me ? ' bad' : ''); d.innerHTML = (by && by !== u ? nm(by) : '') + (si >= 0 ? spellIcon(SPELL_IDS[si]) : icon('fall', 'arcane')) + `<small>${esc(how)}</small>` + nm(u);
    $('feed').append(d); setTimeout(() => d.remove(), mine ? 9000 : 6500); while ($('feed').children.length > 6) $('feed').firstChild.remove();
  },
  // the card you see when you fall
  death(by, si, fell) {
    const sea = { lava: 'into the lava below', water: 'into the sea' }[MAPS[W.map].sea] || 'into the open sky', sp = si >= 0 ? SPELLS[SPELL_IDS[si]] : null, c = $('dcard'); c.innerHTML = by
      ? `${sp ? spellIcon(SPELL_IDS[si]) : icon('fall', 'arcane')}<div><small>Killed by</small><b style="color:${TEAMS[by.team].col}">${esc(by.name)}</b><span>${sp ? 'with ' + esc(sp.name) : 'who knocked you off the edge'}</span><small>${SCHOOLS[by.school].name}${by.dead ? '' : ' · ' + Math.max(1, Math.ceil(by.hp)) + ' health left'}</small></div>`
      : sp && sp.foe && !fell ? `${spellIcon(SPELL_IDS[si])}<div><small>Killed by</small><b style="color:#ff7a66">${esc(sp.foe)}</b><span>${esc(sp.name)}</span></div>`
      : `${icon('fall', 'arcane')}<div><small>No one pushed you</small><b>You fell</b><span>${sp ? esc(sp.name) : sea}</span></div>`; show('dcard'); c.classList.remove('in'); void c.offsetWidth; c.classList.add('in');
  },
  // the arena hurt you: say what it was, and for how much
  gold(n, why) { if (why !== 'start' && MS.ph !== 'shop') { const el = $('prompt'); el.textContent = '+' + n + ' gold' + ({ kill: ' for the takedown', assist: ' for the assist', round: ' for the round', lost: ' for the round, catch-up bonus included', cap: ' for the capture', team: ' for your team’s capture', ret: ' for the return', tag: ' for the tag', hill: ' for holding the hill', wave: ' for the wave', deny: ' for the denial' }[why] || ''); el.style.color = '#ffc857'; clearTimeout(this.gt); this.gt = setTimeout(() => { el.textContent = ''; }, 1800); } if (screenNow === 'shop') drawShop(); }
};
const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const setT = (id, t) => { const e = $(id); if (e.textContent !== String(t)) e.textContent = t; };

// ---- in-match readouts, every frame
let barSig = '';
// the two boxes at the top: both teams, or in Free For All you and whoever is in front of you
function drawScore() {
  show('rgOpen', isMode('range'));
  const box = (n, big, small, col) => { setT(n ? 'pB' : 'pA', big); setT(n ? 'wB' : 'wA', small); const st = $(n ? 'pB' : 'pA').parentNode.style; if (st.color !== col) { st.color = col; st.borderBottomColor = col; } }, rounds = t => `${MS.win[t] || 0}/${MS.cfg.rounds} rounds`;
  if (isMode('range')) { drawRangeTop(box); return; }
  if (isMode('last')) { const C = SIEGE.stone; box(0, C ? Math.max(1, Math.ceil(C.hp / C.maxHp * 100)) + '%' : '0%', 'Ward', '#6ad4ff'); box(1, MS.ph === 'fight' ? SIEGE.left : '\u2013', 'Enemies left', '#ff7a66'); return; }
  if (!noTeams()) { for (const t of [0, 1]) box(t, isMode('tdm') ? MS.pool[t] : MS.sc[t], (isMode('tdm') ? '' : `of ${goalN()} · `) + rounds(t), ['var(--sol)', 'var(--umb)'][t]); return; }
  const mine = me ? me.team : 2, top = MS.ps.filter(r => sideOf(r) !== mine).sort((a, b) => (MS.sc[sideOf(b)] || 0) - (MS.sc[sideOf(a)] || 0))[0];
  box(0, MS.sc[mine] || 0, `You · of ${goalN()} · ${rounds(mine)}`, TEAMS[mine].col); if (top) box(1, MS.sc[sideOf(top)] || 0, `${top[1]} · ${rounds(sideOf(top))}`, TEAMS[sideOf(top)].col);
}
function drawHud(dt) {
  if (!MS) return; drawScore(); setT('clk', isMode('range') ? rangeClock() : isMode('last') ? waveName(Math.max(1, MS.rd)) : mmss(phLeft)); setT('rnd', TRIAL.on ? 'part ' + Math.min(5, TRIAL.part + 1) + ' of 5' : isMode('range') ? (TOUCH.on ? 'practice' : keyOf('swap') + ' to change class') : isMode('last') ? (goalN() === ENDLESS ? 'Endless' : 'of ' + goalN()) : MS.ot ? 'Overtime' : 'Round ' + Math.max(1, MS.rd)); drawMarks(); drawPacks();
  if (me && !me.dead || MS.ph !== 'fight') { show('dcard', false); show('recap', false); } if (T > ui.banT) $('ban').style.opacity = Math.max(0, +$('ban').style.opacity - dt * 4); $('hurt').style.opacity = Math.max(FX.hurt, me && !me.dead && me.hp < me.maxHp * .3 ? .35 + .15 * Math.sin(T * 6) : 0);
  if (me) {
    const k = clamp(me.hp / me.maxHp, 0, 1); $('hpn').innerHTML = `${Math.ceil(Math.max(0, me.hp))} <small>/ ${me.maxHp}${me.shieldU > T && me.shield > 0 ? ' + ' + Math.round(me.shield) : ''}</small>`; const b = $('hpb').children; b[0].style.transform = b[1].style.transform = `scaleX(${k})`; b[2].style.transform = `scaleX(${me.shieldU > T ? clamp(me.shield / me.maxHp, 0, 1) : 0})`; barMood(k);
    const L = { safe: [me.sanc && MS.ph === 'fight' ? sancLeft(me) > 0 ? 'Safe in here for ' + Math.ceil(sancLeft(me)) : 'Time to go' : 'Protected ' + (MS.ph === 'fight' && me.st.safe ? Math.max(1, Math.ceil(me.st.safe.u - T)) : ''), '#ffffff'], burn: ['Burning', '#ff8a4a'], poison: ['Poisoned', '#b6f05a'], slow: ['Slowed', '#8fdcff'], root: ['Rooted', '#c2e86a'], freeze: ['Frozen', '#c8f1ff'], stun: ['Stunned', '#ffe27a'], haste: ['Quick', '#ffe14a'], float: ['Suspended', '#d3b0ff'], heavy: ['Crushed', '#b98bff'], light: ['Weightless', '#ead6ff'], blind: ['Blinded', '#ff7a86'], hidden: ['Unseen', '#9dffb8'], encase: ['Untouchable', '#c8f1ff'], parry: ['Parrying', '#bfe0ff'], edge: ['Sharpened', '#ff8272'], bleed: ['Bleeding', '#ff8a96'], frenzy: ['Frenzy', '#ff5a72'], rig: ['War Rig', '#9ff2ff'], age: ['Ageing', '#ffd9a0'], mark: ['Marked', '#ffd9a0'], borrow: ['Borrowed time', '#8ff0d8'], laugh: ['Laughing', '#ff9fe6'], grab: ['Grabbed', '#ff9fe6'], ...newLabels(me) }; const s = Object.keys(L).filter(n => has(me, n)).map(n => `<span style="color:${L[n][1]}">${L[n][0]}</span>`).join(''); if ($('sts').innerHTML !== s) $('sts').innerHTML = s;
    drawBar(); drawFlagMe();
    if (me.dead && MS.ph === 'fight' && !KC.on) { if (T > ui.banT - .4) { $('ban').style.opacity = 1; ui.banT = T + .4; const h = $('ban').children; h[0].textContent = me.respawn ? Math.max(1, Math.ceil(me.respawn - T)) : 'Out this round'; h[1].textContent = me.respawn ? 'until you return' : 'Your team has no respawns left. Watching ' + ((CAM.spec && CAM.spec.name) || 'the arena'); } }
  }
  // nameplates
  HAVEN.thru = lookOut();
  const Lk = new Set(); for (const u of allUnits()) { if (u === me || !alive(u) || isBoss(u)) continue; const ally = me && u.team === me.team, d = camera.position.distanceTo(u.pos); if (!ally && T > (u.lT || 0)) { u.lT = T + .15; u.lv = d < (looming(me) ? 220 : 60) && los(camera.position, eye(u)); } if (!ally && !(has(u, 'lit') && d < 60) && (!u.lv || (me && (has(me, 'blind') || luckHurts('dark', me) || (FX.outU || 0) > T)) || has(u, 'hidden'))) continue; const q = project(u.pos.x, u.pos.y + (u.minion && u.kind !== 'standin' ? u.h + .25 : 2.75 - duckBy(u)), u.pos.z); if (!q) continue; Lk.add(u.id); let p = plates.get(u.id); if (!p) { p = document.createElement('div'); p.className = 'np'; p.append(document.createElement('span'), document.createElement('i'), document.createElement('div')); $('plates').append(p); plates.set(u.id, p); } const nm = (u.name || '') + markText(u); if (p.firstChild.textContent !== nm) p.firstChild.textContent = nm; plateStacks(p, u); p.style.setProperty('--h', clamp(u.hp / u.maxHp, 0, 1).toFixed(3)); p.style.setProperty('--c', ally ? '#8be08b' : '#ff5a44'); p.classList.toggle('lk', LOCK.u === u); p.style.color = u.minion && u.kind !== 'standin' ? sideCol(u.team) : TEAMS[u.team].col; const s = clamp(16 / d, .62, 1); p.style.transform = `translate(${q[0].toFixed(1)}px,${(q[1] - 20).toFixed(1)}px) scale(${s.toFixed(2)})`; }
  HAVEN.thru = false;
  for (const [id, p] of plates) if (!Lk.has(id)) { p.remove(); plates.delete(id); }
  for (let i = nums.length - 1; i >= 0; i--) { const n = nums[i]; n.t += dt; const q = n.t < .85 && project(n.x, n.y, n.z); if (n.t >= .85) { n.el.remove(); nums.splice(i, 1); continue; } if (!q) { n.el.style.opacity = 0; continue; } const k = n.t / .85; n.el.style.opacity = k > .6 ? (1 - k) * 2.500 : 1; n.el.style.transform = `translate(-50%,-50%) translate(${(q[0] + n.dx * k).toFixed(1)}px,${(q[1] - 60 * Math.sqrt(k) + 26 * k * k).toFixed(1)}px) rotate(${(n.dx * .18).toFixed(1)}deg) scale(${easeBack(clamp(n.t * 6, 0, 1)).toFixed(3)})`; }
  for (const o of ui.dirs) { const a = Math.atan2(o.p.x - camera.position.x, o.p.z - camera.position.z); o.el.style.transform = `rotate(${CAM.yaw - a}rad)`; }
}
// how long until each used flask is back, floating over its empty stand
const packEls = [];
function drawPacks() {
  while (packEls.length < W.packs.length) { const d = document.createElement('div'); d.className = 'pkt'; d.append(document.createElement('b')); $('plates').append(d); packEls.push({ d, see: false, t: 0 }); }
  packEls.forEach((o, i) => {
    const p = W.packs[i], left = p && !p.up ? (p.ready || 0) - T : 0; let q = null;
    if (left > 0 && MS.ph === 'fight') { wp.set(p.p.x, p.p.y + .95, p.p.z); const D = camera.position.distanceTo(wp); if (T > o.t) { o.t = T + .2; o.see = D < 48 && los(camera.position, wp.clone()); } if (o.see) q = project(p.p.x, p.p.y + .95, p.p.z); if (q) q.push(clamp(9 / D, .5, 1.25)); }
    o.d.style.display = q ? '' : 'none'; if (!q) return;
    o.d.style.transform = `translate(-50%,-50%) translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) scale(${q[2].toFixed(2)})`; o.d.style.setProperty('--a', ((1 - left / PACK_CD[p.k]) * 360).toFixed(0) + 'deg'); o.d.style.setProperty('--c', p.k === 'hp' ? '#ff5a50' : '#ff8fd0'); const n = String(Math.ceil(left)); if (o.d.firstChild.textContent !== n) o.d.firstChild.textContent = n;
  });
}
// between rounds: who is ready and who is still shopping
let readySig = '';
function drawReady() {
  const P = MS.ps.filter(r => !r[5]), on = r => r[10] === NET.id ? readyFlag : !!r[12], n = P.filter(on).length, sig = P.map(r => r[1] + r[2] + r[3] + on(r)).join(); show('rdyBar', P.length > 1); if (sig === readySig) return; readySig = sig;
  $('rdyBar').innerHTML = `<b>${n === P.length ? 'Everyone is ready' : n + ' of ' + P.length + ' ready'}</b>` + P.sort((a, b) => a[2] - b[2]).map(r => `<span class="rc ${on(r) ? 'ok' : ''}" style="border-color:${TEAMS[sideOf(r)].col}">${icon(SCH_ICON[r[3]], r[3])}<span>${esc(r[1])}${r[10] === NET.id ? ' (you)' : ''}</span><em>${on(r) ? '✓ Ready' : 'Shopping'}</em></span>`).join('');
}
function drawFlagMe() {
  const f = me && !me.dead && MS.ph === 'fight' ? carrying(me) : null; show('flagMe', !!f); $('flagEdge').classList.toggle('on', !!f); if (!f) return;
  const c = TEAMS[f.team].col, b = W.bases[me.team], own = FLAGS[me.team], d = Math.round(Math.hypot(b.x - me.pos.x, b.z - me.pos.z)); if (drawFlagMe.c !== c) { drawFlagMe.c = c; for (const id of ['flagMe', 'flagEdge']) $(id).style.setProperty('--fc', c); $('flagIc').innerHTML = icon('flag', 'arcane'); }
  setT('flagTx', own.st === 0 ? `Take it home: ${d} m. No dashes or movement spells` : 'Your own flag has to be home before you can score');
}
// what the bar shows for the Mask Carver: a worn mask keeps its own picture, and the punch key shows the finisher it would do
const ownFace = id => id === 'maskoff' ? '' : id, punchFace = e => e.school === 'carver' ? formSpell(e, 'punch') || 'maskoff' : 'punch';
function drawBar() {
  const S = moonstruck(me) ? Object.assign({}, me.build.slots, { pri: 'moonhowl' }) : me.school === 'carver' ? Object.fromEntries(Object.keys(SLOTS).map(k => [k, ownFace(formSpell(me, k)) || me.build.slots[k]])) : me.build.slots, sig = jumbleKey(me) + me.id + me.school + punchFace(me) + JSON.stringify(S) + TOUCH.on; if (sig !== barSig) { barSig = sig; $('bar2').innerHTML = Object.keys(SLOTS).map(k => jumbled(me, k)).filter(k => S[k]).map(k => `<div class="sl${has(me, 'scramble') ? ' jumble' : ''}" id="sl-${k}">${spellIcon(S[k])}<i></i><kbd>${keyOf(keyFor(me, k))}</kbd><b></b></div>`).join('') + `<div class="sl" id="sl-dodge">${icon('dash', 'arcane')}<i></i><kbd>${keyOf('dodge')}</kbd><b></b></div>` + (noHook(me) && me.school !== 'carver' ? '' : `<div class="sl" id="sl-punch">${spellIcon(punchFace(me))}<i></i><kbd>${keyOf('punch')}</kbd><b></b></div>`); if (TOUCH.on) buildTouch(); }
  const f = (id, left, total, no, txt, ult) => { for (const el of [$('sl-' + id), $('tb-' + id)]) if (el) { const c = left > 0; el.children[1].style.setProperty('--a', c ? (left / total * 360).toFixed(0) + 'deg' : '0deg'); const b = el.lastElementChild; const t = txt !== undefined ? txt : left > .95 ? Math.ceil(left) : ''; if (b.textContent !== String(t)) b.textContent = t; if (el._c && !c && (total > 2 || ult)) { el.classList.remove('rdy'); void el.offsetWidth; el.classList.add('rdy'); } el._c = c; el.classList.toggle('no', !!no); el.classList.toggle('lock', no === 2); } };
  for (const k in S) if (S[k]) {
    const id = S[k], sp = SPELLS[id], ult = sp.cat === 'ult'; let full = false;
    if (ult) { const q = clamp((me.ult || 0) / ultNeed(me, id), 0, 1); full = ultReady(me, id); f(k, full ? 0 : 1 - q, 1, 0, full ? '' : Math.floor(q * 100) + '%', true); } else f(k, (me.cd[k] || 0) - T, me.cd[k + 'L'] || 1, flagLocked(me, sp) || ((totemOn(me) || masqOn(me)) && sp.kind === 'wear') ? 2 : 0);
    for (const el of [$('sl-' + k), $('tb-' + k)]) if (el) { el.classList.toggle('full', full || (sp.kind === 'wear' && isForm(me, sp.beast) && !masqOn(me))); el.classList.toggle('ult', ult); }
  }
  { const n = dashLeft(me), most = dashMax(me); f('dodge', n > 0 ? 0 : me.dodgeT - T - (most - 1) * DODGE_CD, DODGE_CD, carrying(me) ? 2 : 0, most > 1 && n > 0 ? n : undefined); } if (!noHook(me)) f('punch', (me.cd.punch || 0) - T, SPELLS.punch.cd);
  else if (me.school === 'carver') {
    const q = maskCharge(me), on = !!formSpell(me, 'punch'), full = on && maskFull(me);
    if (masqOn(me)) f('punch', (me.cd.punch || 0) - T, me.cd.punchL || 1);
    else f('punch', q >= 1 ? 0 : 1 - q, 1, on ? 0 : 2, q >= 1 ? '' : Math.floor(q * 100) + '%', true);
    for (const el of [$('sl-punch'), $('tb-punch')]) if (el) { el.classList.toggle('full', full); el.classList.add('ult'); }
  }
}
function drawBoard() {
  const ffa = noTeams(), plain = ffa || isMode('tdm') || isMode('range') || isMode('last'), rows = t => MS.ps.filter(r => ffa || r[2] === t).sort((a, b) => (ffa ? (MS.sc[sideOf(b)] || 0) - (MS.sc[sideOf(a)] || 0) : 0) || b[6] - a[6] || b[9] - a[9]).map(r => `<tr class="${me && r[0] === me.id ? 'me' : ''}"><td style="color:${TEAMS[sideOf(r)].col}">${esc(r[1])}${r[5] ? ' <span class="dim">(computer)</span>' : ''}</td><td>${SCHOOLS[r[3]].name}</td><td>${r[6]}</td><td>${r[7]}</td><td>${r[8]}</td><td>${Math.round(r[9])}</td><td>${Math.round(r[14] || 0)}</td>${plain ? '' : `<td>${r[11] || 0}</td>`}</tr>`).join('');
  return `<table><thead><tr><th>Wizard</th><th>School</th><th>Kills</th><th>Falls</th><th>Assists</th><th>Damage</th><th>Healing</th>${plain ? '' : `<th>${isMode('ctf') ? 'Flags' : isMode('hill') ? 'Hill' : 'Tags'}</th>`}</tr></thead><tbody>${rows(0)}${ffa || isMode('last') ? '' : '<tr><td colspan="8">&nbsp;</td></tr>' + rows(1)}</tbody></table>`;
}

// my own spells, under the scores: what each does, on which key, and what I own but have not equipped
function drawMySpells() {
  if (!me) return ''; const B = me.build, S = B.slots, on = Object.keys(SLOTS).filter(k => S[k]), off = Object.keys(B.own).filter(id => B.own[id] && SPELLS[id] && !Object.values(S).some(q => q === id || (q && SPELLS[q].of === id))), pas = Object.keys(PASSIVES).filter(id => B.pas[id]);
  return `<div id="mySp"><h3>Your spells</h3><div class="g">${on.map(k => { const id = S[k], r = B.own[SPELLS[id].of || id] || 1; return `<div class="ms">${spellIcon(id)}<b>${SPELLS[id].name}<kbd>${esc(slotKey(k))}</kbd></b><small class="dim">${SPELLS[id].cat === 'ult' ? 'Ultimate, rank ' : 'Rank '}${r} · ${stats(id, r)}</small><p>${SPELLS[id].d}</p></div>`; }).join('')}</div>${pas.length ? `<p class="dim">Passive powers: ${pas.map(id => PASSIVES[id].name + ' ' + B.pas[id]).join(', ')}</p>` : ''}${off.length ? `<p class="dim">Owned but not on a key: ${off.map(id => SPELLS[id].name).join(', ')}</p>` : ''}</div>`;
}

// ---- lobby
// wide screens show the match settings in a panel of their own on the left, so nobody has to scroll to find them
const lobWide = matchMedia('(min-width:1120px) and (min-height:560px)');
function placeLobby() { const L = $('lobLeft'), P = $('schools').parentNode, w = lobWide.matches; L.classList.toggle('wide', w); if (w) L.append($('lobMode'), $('cfg')); else { P.prepend($('lobMode')); P.append($('cfg')); } }
lobWide.addEventListener('change', placeLobby); placeLobby();
// every spell a class can use, to read before choosing. Looking at a class here does not pick it
const BOOK = { k: 'fire' };
function drawBook() {
  const k = BOOK.k, C = SCHOOLS[k], who = { school: k, build: { pas: {} }, st: {} }, hp = BASE_HP + (C.hp || 0), traits = [roleText(k), hp + ' health', C.spd ? (C.spd > 1 ? '+' : '') + Math.round((C.spd - 1) * 100) + '% speed' : 'Normal speed', (C.dashes || 1) + (C.dashes > 1 ? ' dashes' : ' dash')]; if (C.jumps) traits.push(C.jumps + 2 + ' jumps'); if (C.blood) traits.push('Spells cost health');
  $('bookTabs').innerHTML = byRole(q => `<button class="sch ${q === k ? 'on' : ''}" data-s="${q}">${icon(SCH_ICON[q], q)}${SCHOOLS[q].name}</button>`);
  const ids = SPELL_IDS.filter(id => SPELLS[id].cat !== 'innate' && !SPELLS[id].hue && SPELLS[id].el === k && !SPELLS[id].any), any = SPELL_IDS.filter(id => SPELLS[id].cat !== 'innate' && SPELLS[id].any);
  const card = id => `<div class="card">${spellIcon(id)}<b>${SPELLS[id].name}</b><small>${SPELLS[id].price} gold</small><p>${SPELLS[id].d}</p><small style="grid-column:1/-1">${stats(id, 1, who)}</small></div>`;
  let h = `<p class="lead">${C.blurb}</p><p class="lead dim">${traits.join(' · ')}</p>`; for (const [c, n] of [['pri', 'Main spells'], ['off', 'Attacks'], ['def', 'Defences'], ['util', 'Movement'], ['ult', 'Ultimates']]) { const L = ids.filter(i => SPELLS[i].cat === c); if (L.length) h += `<h3>${n}</h3>` + L.map(card).join(''); }
  if (any.length) h += '<h3>Open to every class</h3>' + any.map(card).join(''); h += '<h3>Passive powers</h3>' + passivesFor(k).map(id => { const q = PASSIVES[id]; return `<div class="card">${icon(q.ic, 'arcane')}<b>${q.name}</b><small>${q.price} gold, up to ${q.max}</small><p>${q.d}</p></div>`; }).join('');
  $('bookBody').innerHTML = h; $('bookBody').scrollTop = 0; const now = pickNow(); $('bookPick').textContent = now === k ? (SWAP.on ? 'Chosen: ' : 'Playing ') + C.name : (SWAP.on ? 'Choose ' : 'Play ') + C.name; $('bookPick').disabled = now === k || (MS && MS.ph !== 'lobby' && !SWAP.on);
}
$('bookBack').onclick = () => { sfx('ui'); show('book', false); };
$('bookTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; BOOK.k = b.dataset.s; sfx('ui'); drawBook(); });
$('bookPick').onclick = () => { if (screenNow === 'pick') show('book', false); chooseClass(BOOK.k); drawBook(); };
addEventListener('keydown', e => { if (e.code === 'Escape' && !$('book').classList.contains('hide')) show('book', false); });
$('lSet').onclick = $('shSet').onclick = () => { audioStart(); sfx('ui'); openPause(false); };
// only touches the page when something really changed, so a click or an open menu is never pulled out from under anyone
function fill(id, h) { if (fill[id] === h) return; fill[id] = h; $(id).innerHTML = h; }
// the lobby's own drop-down menus. They sit outside the panels, so nothing else on the page can close them
const DD = { sel: '' };
function closeDD() { DD.sel = ''; show('ddList', false); }
document.addEventListener('click', e => {
  const b = e.target.closest('.dd'), o = e.target.closest('#ddList button'); if (o && DD.sel) { const s = $(DD.sel); closeDD(); if (s && !s.disabled) { s.value = o.dataset.v; s.dispatchEvent(new Event('change', { bubbles: true })); sfx('ui'); } return; }
  if (!b || DD.sel === b.dataset.dd) return closeDD(); const s = $(b.dataset.dd); DD.sel = b.dataset.dd; const L = $('ddList'), r = b.getBoundingClientRect(); L.innerHTML = [...s.options].map(q => `<button data-v="${q.value}" class="${q.selected ? 'on' : ''}">${q.textContent}</button>`).join(''); L.style.left = r.left + 'px'; L.style.width = r.width + 'px'; L.style.top = L.style.bottom = 'auto';
  const under = innerHeight - r.bottom - 12, over = r.top - 12; if (under > 260 || under > over) { L.style.top = r.bottom + 4 + 'px'; L.style.maxHeight = under + 'px'; } else { L.style.bottom = innerHeight - r.top + 4 + 'px'; L.style.maxHeight = over + 'px'; } show('ddList'); const on = L.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
});
addEventListener('keydown', e => { if (e.code === 'Escape' && DD.sel) { closeDD(); e.stopImmediatePropagation(); } }, true); addEventListener('resize', closeDD);
// a class's emblem. Kept once made, because icon() gives every new one a different id and the page would be redrawn for nothing.
// where: 'list' or 'tag', so the two never share an id
const CREST = { list: {}, tag: {} };
const crest = (where, k) => CREST[where][k] || (CREST[where][k] = icon(SCH_ICON[k], k));
// the team boxes. TRADE.id: who the host is moving onto a team that is full of real players, or 0
const TRADE = { id: 0 };
const canMove = () => isHost() && MS.ph === 'lobby' && !noTeams() && !mixed() && !isMode('last');
function tradeRow() {
  const r = TRADE.id && canMove() ? row(TRADE.id) : null;
  if (r && teamCount(1 - r[2], false) >= MS.cfg.size) return r;
  TRADE.id = 0;
  return null;
}
function moveButton(r, trade) {
  if (!canMove()) return '';
  const name = esc(r[1]), to = TEAMS[1 - r[2]].name;
  if (trade && trade[0] === r[0]) return `<button class="mv on" data-move="${r[0]}" title="Cancel" aria-label="Cancel moving ${name}">\u00d7</button>`;
  if (trade && trade[2] !== r[2]) return `<button class="mv on" data-trade="${r[0]}" title="Trade places with ${esc(trade[1])}" aria-label="Trade ${name} with ${esc(trade[1])}">\u21c4</button>`;
  return `<button class="mv" data-move="${r[0]}" title="Move to ${to}" aria-label="Move ${name} to ${to}">${r[2] ? '\u2039' : '\u203a'}</button>`;
}
function teamRow(r, hostId, trade) {
  const host = isHost(), mine = r[10] === NET.id, k = r[3], cls = SCHOOLS[k].name;
  let state = '';
  if (r[5]) state = host ? '<em class="pickbot">Bot \u00b7 Change</em>' : '<em>Bot</em>';
  else if (NET.mode === 'solo') state = '<em>You</em>';
  else if (r[10] === hostId) state = '<em class="host">Host</em>';
  else if (mine ? readyFlag : r[12]) state = '<em class="ok">Ready</em>';
  else state = '<em>Choosing</em>';
  const pickBot = host && r[5] ? ` data-bot="${r[0]}" role="button" tabindex="0" title="Choose a class for ${esc(r[1])}"` : '';
  return `<div class="pl${mine ? ' me' : ''}"><div class="crest" style="--c:${EL[k].c}" role="img" aria-label="${cls}">${crest('list', k)}<i>${cls}</i></div><div class="who"${pickBot || ` title="${esc(r[1])}"`}><b>${esc(r[1])}</b>${state}</div>${moveButton(r, trade)}</div>`;
}
function drawTeams(hostId) {
  const trade = tradeRow();
  for (const t of [0, 1]) {
    const L = MS.ps.filter(r => r[2] === t);
    let h = L.map(r => teamRow(r, hostId, trade)).join('');
    for (let i = L.length; i < MS.cfg.size; i++) h += '<div class="pl open">Open spot</div>';
    fill(t ? 'tB' : 'tA', h);
    setT(t ? 'nB' : 'nA', L.length + ' / ' + MS.cfg.size);
  }
  show('tradeNote', !!trade);
  if (trade) setT('tradeNote', `${TEAMS[1 - trade[2]].name} is full. Choose who trades places with ${trade[1]}`);
}
document.querySelector('.teams').addEventListener('click', e => {
  const b = e.target.closest('.mv');
  if (!b || !MS || !canMove()) return;
  sfx('ui');
  if (b.dataset.trade) {
    tradePlaces(TRADE.id, +b.dataset.trade);
    TRADE.id = 0;
  } else {
    const id = +b.dataset.move;
    if (TRADE.id === id) TRADE.id = 0;
    else TRADE.id = moveAcross(id) ? 0 : id;
  }
  drawLobby();
});
function drawLobby() {
  if (!MS) return; const host = isHost(), solo = NET.mode === 'solo'; setT('lobT', solo ? 'Practice match' : 'Match lobby'); show('codeWrap', !solo); setT('codeShow', NET.code);
  const hostId = host ? NET.id : (hostPeer() || {}).id;
  { const k = save.school; fill('schools', `<button class="mine" style="--el:${EL[k].c};--dk:${EL[k].dk}"><span class="face">${portrait(k)}</span><span><b>${SCHOOLS[k].name}</b><small>Choose your class</small></span></button>`); }
  $('schoolInfo').textContent = SCHOOLS[save.school].blurb;
  drawTeams(hostId);
  { const ffa = noTeams() || mixed(), h = document.querySelectorAll('.team h3'); h[0].firstChild.textContent = ffa ? 'Wizards' : 'Sol'; h[1].firstChild.textContent = ffa ? '\u00a0' : 'Umbra'; show('bSwap', !ffa); document.querySelector('.teams').classList.toggle('solo', ffa); const one = isMode('last'); document.querySelector('.teams').classList.toggle('one', one); if (one) { h[0].firstChild.textContent = 'Defenders'; show('bSwap', false); } }
  const C = MS.cfg, sel = (id, n, o, v) => `<div class="fld"><span>${n}</span><select id="c-${id}" hidden ${host ? '' : 'disabled'}>${o.map(([a, b]) => `<option value="${a}" ${String(a) === String(v) ? 'selected' : ''}>${b}</option>`).join('')}</select><button class="dd" data-dd="c-${id}" ${host ? '' : 'disabled'}>${(o.find(q => String(q[0]) === String(v)) || o[0])[1]}</button></div>`;
  const M = modeOf(); $('modeRow').innerHTML = Object.keys(MODES).map(k => `<button data-m="${k}" class="${C.mode === k ? 'on' : ''}" ${host ? '' : 'disabled'}>${MODES[k].name}</button>`).join(''); $('modeInfo').textContent = M.d + (isMode('last') && save.wave ? ' Your best: wave ' + save.wave + '.' : '');
  fill('cfg', mapButton(C.map, host) + sel('size', isMode('last') ? 'Defenders' : noTeams() ? 'Players' : 'Team size', [1, 2, 3, 4, 5, 6, 7, 8].filter(n => n >= minSize() && n <= maxSize()).map(n => [n, isMode('last') ? n : noTeams() ? n * 2 + ' wizards' : n + ' v ' + n]), C.size) + sel('diff', 'Computer wizards', [...DIFF.map((d, i) => [i, d.n]), ...(solo ? [] : [[-1, 'None']])], C.diff) + sel(M.key, M.goal, M.opts.map(n => [n, M.say ? M.say(n) : n]), C[M.key]) + (isMode('last') ? '' : (noTeams() ? '' : sel('teams', 'Teams', [[0, 'Pick your own'], [1, 'Random each match']], C.teams ? 1 : 0)) + sel('rounds', 'Rounds to win', [1, 2, 3, 4].map(n => [n, n]), C.rounds) + sel('bans', 'Class draft', draftOptions(), C.bans)));
  const st = $('lStart'), ok = isMode('last') ? MS.ps.length > 0 : mixed() ? MS.ps.length > 1 : teamCount(0) && teamCount(1); const wait = notReady();
  const still = !host && MS.ph === 'over'; st.disabled = still || (host && (!ok || wait.length > 0)); st.classList.toggle('go', host || !readyFlag);
  st.textContent = still ? 'The host is still looking at the scores' : host ? (!ok ? noTeams() || mixed() ? 'You need more wizards' : 'Both teams need a wizard' : wait.length > 1 ? `Waiting for ${wait.length} players to ready up` : wait.length ? `Waiting for ${wait[0][1]} to ready up` : 'Start match') : readyFlag ? 'Ready. Waiting for the host' : 'Ready up';
}

// ---- wardrobe
// the wardrobe is split into pages. close: how far in the camera moves (0 whole body, 1 the head)
const WARD_TABS = {
  sets: { n: 'Looks', keys: [], close: 0 },
  outfit: { n: 'Outfit', keys: ['form', 'fit', 'sh', 'back'], close: 0 },
  weapon: { n: 'Weapon', keys: [], close: 0 },
  head: { n: 'Head', keys: ['hat', 'hair', 'hairc'], close: 1 },
  face: { n: 'Face', keys: ['face', 'eye', 'skin'], close: 1 },
  extras: { n: 'Extras', keys: ['neck', 'waist'], close: .35 },
  magic: { n: 'Familiar', keys: ['pet', 'feet'], close: 0 },
  colour: { n: 'Colours', keys: ['pat', 'dye', 'c1', 'c2', 'met', 'glow'], close: 0 }
};
const wardTab = { now: 'sets', look: '' };   // look: the class on show while its weapon is being picked
const wearing = (k, o) => Object.keys(o).every(q => k[q] === o[q]);
function wardOption(id, k) {
  const S = SKIN[id];
  const L = S.o || S.c;
  const now = k[id] % L.length;
  const chips = L.map((o, i) => {
    const on = now === i;
    if (S.o) return `<button data-k="${id}" data-i="${i}" class="${on ? 'on' : ''}" aria-pressed="${on}">${o}</button>`;
    if (o === 'glow') return `<button data-k="${id}" data-i="${i}" class="${on ? 'on' : ''}" aria-pressed="${on}">Same as magic</button>`;
    return `<button data-k="${id}" data-i="${i}" class="sw ${on ? 'on' : ''}" aria-pressed="${on}" style="background:${o}" aria-label="${S.n} ${i + 1}"></button>`;
  });
  return `<div class="opt"><b>${S.n}</b><div class="chips">${chips.join('')}</div></div>`;
}
// every kind of weapon, your own class first
function wardWeapons() {
  const mine = weaponKind(save.school), kinds = [mine, ...WEAPONS.filter(q => q !== mine)];
  return kinds.map(kind => {
    const S = weaponList(kind), shared = Object.keys(SCHOOLS).filter(s => weaponKind(s) === 'staff');
    const who = kind === 'staff' ? shared.map(s => SCHOOLS[s].name).join(', ') : SCHOOLS[kind].name;
    const chips = S.o.map((o, i) => {
      const on = save.arms[kind] === i;
      return `<button data-w="${kind}" data-i="${i}" class="${on ? 'on' : ''}" aria-pressed="${on}">${o}</button>`;
    });
    return `<div class="opt"><b>${S.n}${kind === mine ? ' (your class)' : ''}</b><small class="who">${who}</small><div class="chips">${chips.join('')}</div></div>`;
  }).join('');
}
function pickWeapon(kind, i) {
  save.arms[kind] = i;
  wardTab.look = weaponKind(save.school) === kind ? save.school : kind === 'staff' ? 'fire' : kind;
  wearSkin(save.skin);
}
// ---- your own looks, kept in this browser. A look is everything but the weapons, which each class remembers for itself
const MY_LOOKS = 8;
const swatches = k => '<i>' + ['c1', 'c2', 'met', 'glow'].map(id => `<u style="background:${SKIN[id].c[k[id]]}"></u>`).join('') + '</i>';
const bareLook = code => code.split('_')[0].slice(0, SKIN_KEYS.length).padEnd(SKIN_KEYS.length, '0');
if (!Array.isArray(save.looks)) save.looks = [];
save.looks = save.looks.filter(q => typeof q === 'string').slice(0, MY_LOOKS).map(bareLook);
function wardMine() {
  const now = bareLook(save.skin), have = save.looks.includes(now), full = save.looks.length >= MY_LOOKS;
  const L = save.looks.map((code, i) => {
    const k = parseSkin(code), on = code === now;
    return `<div class="mine2"><button data-look="${i}" class="${on ? 'on' : ''}" aria-pressed="${on}">${swatches(k)}${SKIN.fit.o[k.fit]}<small>${SKIN.hat.o[k.hat]}</small></button><button data-drop="${i}" class="drop" aria-label="Delete saved look ${i + 1}">×</button></div>`;
  }).join('');
  const say = have ? 'This look is saved' : full ? 'All ' + MY_LOOKS + ' places are full' : 'Save this look';
  return `<div class="opt"><b>Your looks</b><div class="sets">${L}</div><div class="chips" style="margin-top:8px"><button id="lookSave" ${have || full ? 'disabled' : ''}>${say}</button></div></div>`;
}
function saveLook() {
  save.looks.push(bareLook(save.skin));
  wearSkin(save.skin);
}
function dropLook(i) {
  save.looks.splice(i, 1);
  wearSkin(save.skin);
}
function wardSets(k) {
  return '<b style="display:block;margin:0 0 6px">Ready-made looks</b><div class="sets">' + SETS.map((q, i) => {
    const on = wearing(k, suited(q.o, k.form)), c = id => SKIN[id].c[q.o[id]];
    return `<button data-set="${i}" class="${on ? 'on' : ''}" aria-pressed="${on}"><i><u style="background:${c('c1')}"></u><u style="background:${c('c2')}"></u><u style="background:${c('met')}"></u><u style="background:${c('glow')}"></u></i>${q.n}</button>`;
  }).join('') + '</div>';
}
function drawWard() {
  const k = parseSkin(save.skin);
  $('wardTabs').innerHTML = Object.keys(WARD_TABS).map(t => `<button data-t="${t}" class="${wardTab.now === t ? 'on' : ''}" aria-pressed="${wardTab.now === t}">${WARD_TABS[t].n}</button>`).join('');
  $('wardOpts').innerHTML = wardTab.now === 'sets' ? wardOption('form', k) + wardMine() + wardSets(k) : wardTab.now === 'weapon' ? wardWeapons() : WARD_TABS[wardTab.now].keys.map(id => wardOption(id, k)).join('');
}
function wearSkin(code) {
  save.skin = withArms(code);
  persist();
  sfx('ui');
  const y = $('wardOpts').scrollTop;
  drawWard();
  $('wardOpts').scrollTop = y;
  setPreview(true);
}
$('wardTabs').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  wardTab.now = b.dataset.t;
  if (wardTab.look) { wardTab.look = ''; setPreview(); }
  sfx('ui');
  drawWard();
  $('wardOpts').scrollTop = 0;
});
$('wardOpts').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'lookSave') { saveLook(); return; }
  if (b.dataset.look) { wearSkin(save.looks[+b.dataset.look]); return; }
  if (b.dataset.drop) { dropLook(+b.dataset.drop); return; }
  if (b.dataset.w) { pickWeapon(b.dataset.w, +b.dataset.i); return; }
  if (b.dataset.set) { wearSkin(skinWith(save.skin, suited(SETS[+b.dataset.set].o, parseSkin(save.skin).form))); return; }
  const key = b.dataset.k, i = +b.dataset.i, was = parseSkin(save.skin);
  if (key === 'form') { changeBody(i, was); return; }
  if (key !== 'fit') { wearSkin(skinWith(save.skin, { [key]: i })); return; }
  if (i === was.fit) return;
  // each outfit brings what suits it, and the robes bring back whatever was worn with them before
  if (!was.fit) save.robe = { hat: was.hat, face: was.face, back: was.back, met: was.met };
  wearSkin(skinWith(save.skin, suited(Object.assign({ fit: i }, i ? LOOKS[i] : save.robe || {}), was.form)));
});
// everything stays on except a beard. The face and hair each body had come back when you return to it
function changeBody(i, was) {
  if (i === was.form) return;
  save.heads = save.heads || {};
  save.heads[was.form] = { face: was.face, hair: was.hair };
  const first = suited({ face: was.face, hair: i && was.hair === 0 ? 1 : was.hair }, i);
  wearSkin(skinWith(save.skin, Object.assign({ form: i }, save.heads[i] || first)));
}
// a surprise for the class you are playing. The other classes keep their weapons
$('wRand').onclick = () => {
  const code = randSkin(parseSkin(save.skin).form);
  wardTab.look = '';
  save.arms[weaponKind(save.school)] = weaponIn(code, save.school);
  wearSkin(code);
};

// ---- shop
// the numbers of a spell at a rank. stats() writes them as one line, and the shop puts each in a column of its own
function spellNums(id, rk, who = me) {
  const s = SPELLS[id], p = (1 + .2 * (rk - 1)) * (1 + .07 * (who.build.pas.pow || 0)), n = {};
  if (s.rolls) n.dmg = s.rolls.map(x => Math.min(s.cap, Math.round(x * p))).join(' to ');
  else if (s.dmg) n.dmg = String(Math.round(s.dmg * p));
  if (!s.rolls && s.dmg && s.count) n.count = s.count;
  n.dps = !s.rolls && ((s.kind === 'zone' && !s.strikes) || !!s.dps);
  if (s.heal) n.heal = String(Math.round(s.heal * p));
  n.hps = s.kind === 'zone' || !!s.hps;
  if (s.amt) n.amt = String(Math.round(s.amt * p));
  Object.assign(n, supportNums(s, p));
  if (s.dur && !s.amt) n.dur = String(s.dur);
  if (s.cat === 'ult') n.charge = String(Math.round(s.cd * 10 * quick(who, rk)));
  else n.cd = (s.cd * quick(who, rk)).toFixed(1);
  if (SCHOOLS[who.school].blood) n.blood = String(bloodCost(who, s));
  return n;
}
function stats(id, rk, who = me) {
  const n = spellNums(id, rk, who), o = [];
  if (n.dmg) o.push(n.dmg + (n.count ? ' × ' + n.count : '') + (n.dps ? ' damage a second' : ' damage'));
  if (n.heal) o.push(n.heal + (n.hps ? ' healing a second' : ' healing'));
  if (n.amt) o.push(n.amt + ' absorbed');
  if (n.mend) o.push(n.mend + (n.count ? ' × ' + n.count : '') + ' healing to a teammate');
  if (n.up) o.push(n.up + '% more damage');
  if (n.dur) o.push(n.dur + ' s');
  o.push(n.charge ? 'charges from ' + n.charge + (SCHOOLS[who.school].helps ? ' damage dealt or help given' : ' damage dealt') : n.cd + ' s recharge');
  if (SPELLS[id].fade) o.push('full damage to ' + SPELLS[id].fade + ' m');
  if (SPELLS[id].fill) o.push('finisher charges from ' + Math.round(SPELLS[id].fill * quick(who, rk)) + ' damage');
  if (n.blood) o.push(n.blood + ' health');
  return o.join(' · ');
}
// The shop is a list. Every row has the same columns, so numbers, prices and buttons line up all the way down
const SHOP_PARTS = { pri: 'Main spells', off: 'Attacks', def: 'Defences', util: 'Movement', ult: 'Ultimates', pas: 'Passives' };
// one number with what it means under it. next: what it becomes at the next rank, shown only if it changes
function shopNum(now, next, unit, label) {
  if (!now) return '';
  const up = next && next !== now ? `<em>→ ${next}</em>` : '';
  return `<span class="fig"><b>${now}${unit}${up}</b><small>${label}</small></span>`;
}
function shopNums(id, r) {
  const n = spellNums(id, Math.max(1, r)), up = r && r < 3 ? spellNums(id, r + 1) : {};
  const effect = shopNum(n.dmg, up.dmg, n.count ? ' × ' + n.count : '', n.dps ? 'damage a second' : 'damage')
    + shopNum(n.heal, up.heal, '', n.hps ? 'healing a second' : 'healing')
    + shopNum(n.amt, up.amt, '', 'absorbed')
    + shopNum(n.mend, up.mend, n.count ? ' × ' + n.count : '', 'to a teammate')
    + shopNum(n.up, up.up, '%', 'more damage');
  const wait = n.charge ? shopNum(n.charge, up.charge, '', SCHOOLS[me.school].helps ? 'damage or help' : 'damage to charge') : shopNum(n.cd, up.cd, ' s', 'recharge');
  let h = `<div>${effect}</div><div>${shopNum(n.dur, up.dur, ' s', 'lasts')}</div><div>${wait}</div>`;
  if (n.blood) h += `<div>${shopNum(n.blood, up.blood, '', 'health cost')}</div>`;
  return h;
}
function shopRank(n, max, label) {
  let pips = '';
  for (let i = 0; i < max; i++) pips += `<i class="${i < n ? 'on' : ''}"></i>`;
  return `<div class="rank">${n ? `<span class="pips">${pips}</span><small>${label}</small>` : ''}</div>`;
}
// the price and its button. attr: which purchase the button makes
function shopPay(attr, price, verb, done) {
  if (done) return `<span></span><span class="done">${done}</span>`;
  const cost = isMode('range') ? '<span class="price">Free</span>' : `<span class="price ${me.gold < price ? 'no' : ''}"><i class="coin"></i>${price}</span>`;
  if (me.gold < price) return `${cost}<button ${attr} disabled>Need ${price - me.gold}</button>`;
  return `${cost}<button ${attr} class="${verb === 'Upgrade' ? 'up' : 'go'}">${verb}</button>`;
}
function shopSpell(id) {
  const s = SPELLS[id], r = me.build.own[id] || 0, slot = Object.keys(me.build.slots).find(k => me.build.slots[k] === id);
  const using = s.family && brushworkOf(me) === id;
  let tag = '';
  if (r && s.family) tag = using ? '<small>On all three colours</small>' : '<small>Not in use</small>';
  else if (r) tag = slot ? `<kbd>${esc(slotKey(slot))}</kbd>` : '<small>Not on a key</small>';
  else if (s.any) tag = '<small>Any class</small>';
  const pic = r ? `<button class="pic" aria-label="Pick up ${s.name}">${spellIcon(id)}</button>` : `<span class="pic">${spellIcon(id)}</span>`;
  const use = s.family && r && !using ? `<button class="use" data-use="${id}">Paint with this</button>` : '';
  return `<div class="item ${r ? 'own' : ''}" data-spell="${id}">${pic}
    <div class="what"><div class="name"><b>${s.name}</b>${tag}</div><p>${s.d}</p></div>
    <div class="figs">${shopNums(id, r)}${shopRank(r, 3, 'Rank ' + r)}</div>
    <div class="pay">${shopPay(`data-buy="${id}"`, priceOf(me, id), r ? 'Upgrade' : 'Learn', r >= 3 ? 'Mastered' : '')}${use}</div></div>`;
}
function shopPassive(id) {
  const q = PASSIVES[id], n = me.build.pas[id] || 0, price = isMode('range') ? 0 : q.price + n * 50;
  const gap = '<div></div>'.repeat(SCHOOLS[me.school].blood ? 4 : 3);
  return `<div class="item passive ${n ? 'has' : ''}"><span class="pic">${icon(q.ic, 'arcane')}</span>
    <div class="what"><div class="name"><b>${q.name}</b></div><p>${q.d}</p></div>
    <div class="figs">${gap}${shopRank(n, q.max, n + ' of ' + q.max)}</div>
    <div class="pay">${shopPay(`data-pas="${id}"`, price, n ? 'Upgrade' : 'Buy', n >= q.max ? 'Full' : '')}</div></div>`;
}
function drawShop() {
  if (!me || !MS) return;
  const y = $('cards').scrollTop, learnable = SPELL_IDS.filter(id => canLearn(me, id));
  setT('gold', me.gold + ' gold');
  setT('shopT', MS.rd === 0 ? 'Prepare for battle' : 'Between rounds');
  show('shClass', !isMode('range'));
  $('shClass').disabled = swapPending();
  setT('shClass', swapPending() ? 'Changing class…' : 'Change class');
  show('shRefund', !isMode('range'));
  $('shRefund').disabled = !spentHere(me);
  setT('shRefund', spentHere(me) ? 'Refund ' + spentHere(me) : 'Refund');
  $('bReady').textContent = readyFlag ? 'Waiting for others' : 'Ready';
  let h = '';
  for (const c of Object.keys(SHOP_PARTS)) {
    const ids = c === 'pas' ? passivesFor(me.school) : learnable.filter(id => SPELLS[id].cat === c);
    const have = ids.filter(id => c === 'pas' ? me.build.pas[id] : me.build.own[id]).length;
    h += `<section data-part="${c}"><h3>${SHOP_PARTS[c]}<small>${have} of ${ids.length} ${c === 'pas' ? 'bought' : 'learned'}</small></h3>`;
    h += ids.map(c === 'pas' ? shopPassive : shopSpell).join('') + '</section>';
  }
  $('cards').classList.toggle('blood', !!SCHOOLS[me.school].blood);
  $('cards').innerHTML = h;
  $('cards').scrollTop = y;
  markPart();
  drawRangeShop();
  drawLoadout();
}
// the row of buttons over the list: each goes to its part, and the part being looked at is lit
$('shopNav').innerHTML = Object.keys(SHOP_PARTS).map(c => `<button data-part="${c}">${c === 'pri' ? 'Main' : SHOP_PARTS[c]}</button>`).join('');
function markPart() {
  const box = $('cards'), top = box.getBoundingClientRect().top + 60;
  let now = 'pri';
  for (const el of box.querySelectorAll('section')) if (el.getBoundingClientRect().top <= top) now = el.dataset.part;
  for (const b of $('shopNav').children) b.classList.toggle('on', b.dataset.part === now);
}
$('cards').addEventListener('scroll', markPart, { passive: true });
$('shopNav').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const box = $('cards'), el = box.querySelector(`section[data-part="${b.dataset.part}"]`);
  if (!el) return;
  sfx('ui');
  box.scrollTop += el.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientTop;
  markPart();
});
$('cards').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !me) return; let ok = true; if (b.dataset.use) { equip(me, b.dataset.use); say(`All three colours now use ${SPELLS[b.dataset.use].name}.`); } else if (b.dataset.buy) { const id = b.dataset.buy, had = me.build.own[id]; ok = buySpell(me, id); if (ok && !had && SPELLS[id].family) say(`All three colours now use ${SPELLS[id].name}.`); else if (ok && !had) { const k = Object.keys(me.build.slots).find(q => me.build.slots[q] === id); say(k ? `${SPELLS[id].name} is on ${slotKey(k)}.` + turretNote(id) : `${SPELLS[id].name} learned. Drag it onto a key to use it.`); } } else if (b.dataset.pas) ok = buyPassive(me, b.dataset.pas); else return; sfx(ok ? 'buy' : 'no'); drawShop(); });
$('shRefund').onclick = () => {
  if (!me) return;
  letGo();
  const back = refund(me);
  if (!back) return;
  say(`${back} gold back. Your spells and keys are as they were before you bought anything.`);
  sfx('buy');
  drawShop();
};
$('bReady').onclick = () => { if (rangeShop()) { closeRangeShop(); return; } readyFlag = !readyFlag; sfx('ui'); drawShop(); };

// ---- phase changes, on every machine
// back from the end-of-match screens. Everybody goes when they are ready, whatever the host does
function goLobby() { REC.tail = 0; endReplay(true); clearField(); for (const e of ents.values()) { e.dead = true; e.model.root.visible = false; } show('over', false); setScreen('lobby'); drawLobby(); setPreview(); }
const lingering = () => REPLAY.on || PODIUM.on || REC.tail > 0 || !$('over').classList.contains('hide');
function enterPhase() { if (MS && MS.ph !== 'lobby') show('book', false);
  const key = MS.ph + MS.n; if (key === mySeen) return; const seen = !mySeen; mySeen = key; const w = MS.last; if (SWAP.on) endCut(); SWAP.on = false; SWAP.want = ''; if (MS.ph !== 'lobby') endReplay(true); if (MS.ph === 'draft' || (MS.ph === 'shop' && MS.rd === 0) || (isMode('swap') && MS.ph === 'count' && MS.rd === 1)) { resetRecord(); show('over', false); }
  if (MS.ph === 'lobby') { readyFlag = false; if (!(lingering() && REC.final)) goLobby(); else show('oWatch', false); }
  if (MS.ph === 'draft') openDraft();
  if (MS.ph === 'shop') { if (MS.rd === 0 && me && !isHost()) { me.build = newBuild(me.school); me.gold = 0; } if (me) openLateTab(me); readyFlag = false; setPreview(); clearField(); for (const e of ents.values()) { e.dead = true; e.model.root.visible = false; } show('pause', false); setScreen('shop'); drawShop(); $('cards').scrollTop = 0; }
  if (MS.ph === 'count') { letGo(); resetRecap(); if (isMode('swap')) readyLadder(); else if (me && !isMode('range')) basicKit(me); clearField(); setupModes(); setPreview(); barSig = ''; setScreen('play'); tryLock(); $('feed').textContent = ''; if (MS.rd === 1) { if (!isHost()) phLeft = INTRO.len + INTRO.tail; } else { ui.banner(isMode('last') ? waveName(MS.rd) : 'Round ' + MS.rd, isMode('last') ? waveSays() : modeOf().how(goalN()), 2.800); sfx('horn', null, .8); } }
  if (MS.ph === 'fight') { if ((isMode('ctf') && !FLAGS[0].g) || (isMode('hill') && !HILL.m) || (isMode('last') && !SIEGE.rifts.length)) setupModes(); SIEGE.riftU = T + 9; if (screenNow !== 'play') { setScreen('play'); setPreview(); } ui.banner(isMode('last') ? 'Hold the ward' : 'Fight', '', 1.2); sfx('horn', null, 1, 1.5); }
  if (MS.ph === 'rend') { const mine = me && me.team === w; ui.banner(isMode('last') ? waveName(MS.rd) + ' cleared' : noTeams() && mine ? 'You win the round' : sideName(w) + ' wins the round', isMode('last') ? 'The ward mends itself a little.' : mine ? 'Well fought.' : isMode('swap') ? 'Everyone starts again from the first class.' : 'Regroup and spend your gold.', 5); sfx(mine ? 'kill' : 'die', null, 1); }
  if (MS.ph === 'over') { keepLastBuild(); if (isMode('last') && MS.win[0] > (save.wave || 0)) { save.wave = MS.win[0]; persist(); } endKillCam(); const mine = me && me.team === w; show('pause', false); show('board', false); sfx('horn', null, 1, mine ? 1.5 : .75); if (seen || screenNow !== 'play') { clearField(); setScreen(''); REC.final = JSON.parse(JSON.stringify(MS)); drawStats(); } else { REC.tail = T + 1.5; ui.banner(mine ? 'Victory' : 'Defeat', isMode('last') ? siegeTold(w) : sideName(w) + (noTeams() ? ' wins' : ' win') + ' the match', 1.5); } }
}
// The match record comes from another player's browser and ends up on the page, so it is rebuilt field by field: numbers stay numbers, and everything else has to be a known name
const PHASES = ['lobby', 'draft', 'shop', 'count', 'fight', 'rend', 'over'];
const num = x => typeof x === 'number' && Number.isFinite(x) ? x : 0;
const numList = (a, n) => Array.from({ length: n }, (_, i) => num(Array.isArray(a) ? a[i] : 0));
function cleanRow(r) {
  const school = Object.hasOwn(SCHOOLS, r[3]) ? r[3] : 'fire';
  return [num(r[0]), String(r[1]).slice(0, 14), r[2] ? 1 : 0, school, cleanSkin(r[4]), r[5] ? 1 : 0, num(r[6]), num(r[7]), num(r[8]), num(r[9]), String(r[10]).slice(0, 80), num(r[11]), r[12] ? 1 : 0, clamp(Math.floor(num(r[13])), 0, 7), num(r[14])];
}
function cleanMatch(m) {
  if (!m || !Array.isArray(m.ps) || !m.cfg || !PHASES.includes(m.ph)) return null;
  if (!Object.hasOwn(MAPS, m.cfg.map) || !Object.hasOwn(MODES, m.cfg.mode)) return null;
  const cfg = { mode: m.cfg.mode, map: m.cfg.map };
  for (const k of ['size', 'diff', 'pool', 'caps', 'tags', 'frags', 'hold', 'steps', 'waves', 'bans', 'rounds', 'teams']) cfg[k] = num(m.cfg[k]);
  const o = { ph: m.ph, rd: num(m.rd), win: numList(m.win, 10), pool: numList(m.pool, 2), sc: numList(m.sc, 10), ot: num(m.ot), cfg, ps: m.ps.filter(Array.isArray).slice(0, 16).map(cleanRow), n: num(m.n) };
  cleanExtras(m, o);
  if (m.last !== undefined) o.last = clamp(Math.floor(num(m.last)), 0, 9);
  return o;
}
NET.onData = (id, d) => {
  if (isHost() || !d.r || id !== NET.hostId) return;
  const j = JSON.stringify(d.r); if (j === NET.rj) return; NET.rj = j;
  const m = cleanMatch(JSON.parse(j)); if (!m) return;
  MS = m; if (W.map !== MS.cfg.map) { buildMap(MS.cfg.map); setPreview(); } syncRoster(); enterPhase(); if (screenNow === 'lobby') drawLobby(); if (screenNow === 'ward' && MS.ph !== 'lobby') enterPhase();
};
function lostHost() { if (!MS || NET.mode === 'solo') return; leave('The host closed the match.'); }
function leave(msg = '') { endReplay(true); resetRecord(); netStop(); NET.rj = ''; clearField(); for (const e of ents.values()) e.remove(); ents.clear(); me = null; MS = null; mySeen = ''; wishTeam = -1; readyFlag = false; for (const p of plates.values()) p.remove(); plates.clear(); show('over', false); show('pause', false); setScreen('home'); setPreview(); setT('netmsg', msg); }

// ---- buttons
const busy = b => { for (const id of ['bHost', 'bJoin', 'bSolo', 'bRange']) $(id).disabled = b; };
const begin = () => { if (save.full && !TOUCH.on) goFull(true); save.name = $('nick').value.trim().slice(0, 14) || save.name || 'Wizard ' + Math.floor(rnd(10, 99)); $('nick').value = save.name; persist(); audioStart(); sfx('ui'); mySeen = ''; NET.rj = ''; };
const why = m => ({ nohost: 'No match found with that code. Check it with your host.', taken: 'That code is in use. Try again.', timeout: 'The connection timed out. Try again.' }[m] || 'Could not connect (' + m + ').');
$('bSolo').onclick = () => { begin(); netStop(); hostNew(true); if (W.map !== MS.cfg.map) buildMap(MS.cfg.map); enterPhase(); };
$('bHost').onclick = async () => { begin(); busy(true); setT('netmsg', 'Opening a match…'); try { for (let i = 0; ; i++) { try { await netStart(true, newCode()); break; } catch (e) { if (e.message !== 'taken' || i > 3) throw e; } } setT('netmsg', ''); hostNew(); MS.cfg.diff = 1; if (W.map !== MS.cfg.map) buildMap(MS.cfg.map); fillBots(); enterPhase(); } catch (e) { netStop(); setT('netmsg', why(e.message)); } busy(false); };
$('bJoin').onclick = async () => { const c = $('code').value.trim().toUpperCase().replace(/[^A-Z]/g, ''); if (c.length !== CODE_LEN) { setT('netmsg', 'Enter the six-letter code from your host.'); return; } begin(); busy(true); setT('netmsg', 'Looking for the match…'); try { MS = null; await netStart(false, c); netSet('m', myCard()); const h = hostPeer(); for (let i = 0; i < 80 && !h.d.r; i++) await new Promise(r => setTimeout(r, 100)); NET.rj = ''; NET.onData(h.id, h.d); setT('netmsg', ''); } catch (e) { netStop(); MS = null; setT('netmsg', why(e.message)); } busy(false); };
$('code').addEventListener('keydown', e => { if (e.key === 'Enter') $('bJoin').click(); }); $('nick').value = save.name;
$('bWard').onclick = () => { audioStart(); wardFrom.s = 'home'; setScreen('ward'); drawWard(); setPreview(); }; $('lWard').onclick = () => { wardFrom.s = 'lobby'; setScreen('ward'); drawWard(); setPreview(); };
$('wDone').onclick = () => { if (rangeWard()) { closeRangeWard(); return; } wardTab.look = ''; sfx('ui'); if (MS && isHost()) { const r = MS.ps.find(q => q[10] === NET.id); r[4] = save.skin; fillBots(); } setScreen(wardFrom.s); if (wardFrom.s === 'lobby') drawLobby(); setPreview(); };
$('bHelp').onclick = () => { $('helpKeys').innerHTML = [['Move', TOUCH.on ? 'Drag the thumb stick' : ['fwd', 'left', 'back', 'right'].map(keyOf).join(' ')], ['Jump', (TOUCH.on ? 'The arrow button' : keyOf('jump')) + ', and again in the air to double jump'], ['Dodge', (TOUCH.on ? 'The pink button' : keyOf('dodge')) + ', a quick dash every ' + DODGE_CD + ' seconds. Spellblades hold three at once'], ['Punch', TOUCH.on ? 'The fist button' : keyOf('punch') + ', a quick left hook. Spellblades use their sword instead'], ['First spell', TOUCH.on ? 'Hold the large button' : 'Hold ' + keyOf('pri')], ['Other spells', TOUCH.on ? 'The buttons around it' : ['rmb', 'q', 'e', 'f', 'r'].map(keyOf).join(', ') + '. In the shop, drag any spell onto any of them'], ['First or third person', TOUCH.on ? 'Menu, then View' : keyOf('view')], ...(TOUCH.on ? [] : [['Scores', 'Hold ' + keyOf('board')], ['Menu', 'Esc']])].map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join(''); show('help'); }; $('hBack').onclick = () => show('help', false); $('bSet').onclick = () => openPause(false);
$('bSwap').onclick = () => { const r = MS.ps.find(q => q[10] === NET.id); if (!r) return; const t = 1 - r[2]; if (teamCount(t, false) >= MS.cfg.size) return; wishTeam = t; wishN++; if (isHost()) { r[2] = t; fillBots(); drawLobby(); } sfx('ui'); };
$('cfg').addEventListener('change', e => { if (!isHost()) return; const k = e.target.id.slice(2), v = e.target.value; const wasSize = MS.cfg.size; MS.cfg[k] = +v; if (k === 'size') { MS.cfg.size = clamp(+v || 1, minSize(), maxSize()); if (MS.cfg.size < wasSize) evenTeams(1); } if (k === 'teams') { save.teams = !!+v; persist(); } if (k === 'bans') { save.bans = +v; persist(); } if (k === 'size' && !ownMap && !!MAPS[MS.cfg.map].big !== +v >= 4) { MS.cfg.map = bestMap(MS.cfg.mode, +v); buildMap(MS.cfg.map); } fillBots(); drawLobby(); setPreview(); });
$('modeRow').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !isHost() || b.dataset.m === MS.cfg.mode) return; MS.cfg.mode = save.mode = b.dataset.m; persist(); MS.cfg.size = clamp(MS.cfg.size, minSize(), maxSize()); evenTeams(1); sfx('ui'); ownMap = false; if (!mapsFor(MS.cfg.mode).includes(MS.cfg.map)) { MS.cfg.map = bestMap(MS.cfg.mode, MS.cfg.size); buildMap(MS.cfg.map); } fillBots(); drawLobby(); setPreview(); });
$('lStart').onclick = () => { audioStart(); if (!isHost()) { readyFlag = !readyFlag; sfx('ui'); drawLobby(); return; } hostStart(); enterPhase(); }; $('lLeave').onclick = () => leave(); $('oLeave').onclick = () => leave(); $('oAgain').onclick = () => { show('over', false); if (isHost() && MS.ph === 'over') { backToLobby(); enterPhase(); } else goLobby(); };
$('bCopy').onclick = () => { try { navigator.clipboard.writeText(NET.code).then(() => { $('bCopy').textContent = 'Copied'; setTimeout(() => $('bCopy').textContent = 'Copy', 1200); }, () => { }); } catch (e) { } };
function openPause(inGame = true) { $('sSens').value = save.sens; $('sVol').value = save.vol; $('sMus').value = save.mus; $('sFov').value = save.fov; $('sQ').value = save.q; nameAuto(); $('sView').value = save.fp ? '1' : '0'; $('sDuck').value = save.duck ? '1' : '0'; drawReticles(); $('sInv').checked = save.inv; $('sFull').checked = document.fullscreenElement ? true : save.full && !inGame; $('sShake').checked = save.shake; $('sKc').checked = save.kc; $('sBlur').checked = save.blur; $('sCrt').checked = save.crt; $('sAa').value = save.aa; show('pLeave', inGame); for (const id of ['pSwap', 'pSpar', 'pTrial']) show(id, inGame && !!isMode('range')); $('pLeave').textContent = isMode('range') ? 'Leave the range' : 'Leave match'; $('pBack').textContent = inGame ? 'Resume' : 'Done'; show('pause'); }
$('pBack').onclick = () => { if (document.activeElement) document.activeElement.blur(); show('pause', false); audioStart(); if (screenNow === 'play') tryLock(); }; $('pLeave').onclick = () => leave(); $('gear').onclick = () => { INPUT.keys = {}; openPause(); };
$('sSens').oninput = e => { save.sens = +e.target.value; persist(); }; $('sVol').oninput = e => { save.vol = +e.target.value; if (AU.out) AU.out.gain.value = AU.mark.gain.value = save.vol; persist(); }; $('sMus').oninput = e => { save.mus = +e.target.value; if (MU.out) MU.out.gain.value = save.mus; persist(); audioStart(); }; $('sFov').oninput = e => { save.fov = +e.target.value; persist(); }; $('sInv').onchange = e => { save.inv = e.target.checked; persist(); }; $('sShake').onchange = e => { save.shake = e.target.checked; persist(); }; $('sBlur').onchange = e => { save.blur = e.target.checked; persist(); }; $('sAa').onchange = e => { save.aa = e.target.value; persist(); gateReset(); const m = W.map; W.lastMap = ''; buildMap(m); buildComposer(); }; $('sCrt').onchange = e => { save.crt = e.target.checked; persist(); }; $('sKc').onchange = e => { save.kc = e.target.checked; if (!save.kc) endKillCam(); persist(); }; $('sQ').onchange = e => { save.q = e.target.value; persist(); if (save.q === 'auto') forgetDevice(); setQuality(save.q === 'auto' ? autoLevel() : +save.q); nameAuto(); };

setT('build', BUILD);
