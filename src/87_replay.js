// ============================================================ MATCH RECORD: who did what with which spell, kept by every machine for the screen at the end
const STAT = new Map();
const statOf = id => { let s = STAT.get(id); if (!s) STAT.set(id, s = { sp: {}, taken: 0, run: 0, streak: 0, big: 0, bigSp: -1 }); return s; };
const spellStat = (s, i) => s.sp[i] || (s.sp[i] = { dmg: 0, kills: 0, casts: 0 });
// ============================================================ PLAY OF THE MATCH: the last seconds are always being recorded. The host picks the best play, everyone keeps their own film of it
const REC = { fr: [], ev: [], t: 0, kills: [], best: 0, want: null, clip: null, tail: 0, final: null }, KEEP = 14, SHOWN = new Set(['cast', 'dodge', 'boom', 'dmg', 'die', 'spawn', 'slam', 'rock', 'arrow', 'parry', 'blow', 'spot']);
function resetRecord() { STAT.clear(); REC.fr.length = REC.ev.length = REC.kills.length = 0; REC.best = REC.tail = 0; REC.want = REC.clip = REC.final = null; }
// filming runs on for a moment after the match is won, so the last blow and what followed are on it, even if word of it came late
const filming = () => MS.ph === 'fight' || (MS.ph === 'over' && T < REC.tail);
const ownerOf = id => { const m = minions.get(id) || echoes.get(id); return m ? m.by : id; };
// every event passes through here on its way in
function logEvent(t, d) {
  if (!MS || REPLAY.on || !filming()) return; if (SHOWN.has(t)) REC.ev.push([T, t, d.slice()]);
  noteRecap(t, d); noteFun(t, d);
  if (t === 'cast' && ents.has(d[0])) spellStat(statOf(d[0]), d[1]).casts++;
  else if (t === 'dmg' && ents.has(d[0])) { const a = d[3], o = ownerOf(d[1]); statOf(d[0]).taken += a; if (o !== d[0] && ents.has(o)) { const s = statOf(o); spellStat(s, d[2]).dmg += a; if (a > s.big) { s.big = a; s.bigSp = d[2]; } } }
  else if (t === 'die') { statOf(d[0]).run = 0; const o = d[1]; if (o !== d[0] && ents.has(o)) { const s = statOf(o); s.run++; s.streak = Math.max(s.streak, s.run); if (d[2] >= 0) spellStat(s, d[2]).kills++; judge(o, ents.get(d[0]), 100); } }
  else if (t === 'flag' && d[1] === 'cap' && ents.has(d[2])) judge(d[2], null, 150);
}
// how good was that? Kills close together count for more, and so do long shots, narrow escapes and stopping a flag
function judge(id, u, w) {
  if (!isHost()) return; const e = ents.get(id); if (!e) return; if (u) { const D = e.pos.distanceTo(u.pos); if (D > 22) w += Math.min(40, (D - 22) * 2); if (!e.dead && e.hp < e.maxHp * .3) w += 30; if (carrying(u)) w += 50; if (!u.bot) w += 15; }
  REC.kills.push({ id, t: T, w, k: u ? 1 : 0 }); while (REC.kills.length && T - REC.kills[0].t > 9) REC.kills.shift(); const L = REC.kills.filter(q => q.id === id), n = L.filter(q => q.k).length, s = L.reduce((a, q) => a + q.w, 0) * (1 + .5 * (L.length - 1)) * (e.bot ? 1 : 1.25); if (s >= REC.best) { REC.best = s; bcast('potg', [id, n, r2(T - L[0].t), L.some(q => !q.k) ? 1 : 0]); }
}
SHAPE.potg = [0, 1, 2, 3]; FROM_HOST.add('potg');
EV.potg = d => { REC.want = { id: d[0], n: d[1], flag: d[3], first: T - clamp(d[2], 0, 9), last: T }; };
const keepClip = () => { const w = REC.want; if (!w) return; REC.want = null; const a = w.first - 3.4, b = w.last + 1.5, fr = REC.fr.filter(f => f.t >= a && f.t <= b); if (fr.length > 12) REC.clip = Object.assign(w, { fr, ev: REC.ev.filter(q => q[0] >= a && q[0] <= b) }); };
function record() {
  if (REPLAY.on || !MS) return; if (REC.tail && T >= REC.tail) { REC.tail = 0; keepClip(); if (MS.ph === 'over' || MS.ph === 'lobby') { if (MS.ph === 'over') REC.final = JSON.parse(JSON.stringify(MS)); clearField(); setScreen(''); startReplay(startPodium); } return; } if (REC.want && !REC.tail && (T > REC.want.last + 1.6 || !filming())) keepClip(); if (!filming() || T < REC.t) return; REC.t = T + .045; noteSteps();
  REC.fr.push({ t: T, c: W.clk, e: [...ents.values()].map(e => [e.id, e.pos.x, e.pos.y, e.pos.z, e.yaw, e.pitch, e.g ? 1 : 0, e.low ? 1 : 0, e.dead ? 1 : 0, e.vel.x || 0, e.vel.y || 0, e.vel.z || 0, has(e, 'freeze') ? 1 : 0, has(e, 'rig') ? 1 : 0, has(e, 'laugh') ? 1 : 0, has(e, 'roll') ? 1 : 0, has(e, 'dance') ? 1 : 0, helpings(e), e.school, has(e, 'baby') ? 1 : 0]), s: filmShots(), m: [...minions.values()].filter(m => m.kind !== 'echo').map(m => [m.id, m.kind, m.team, m.pos.x, m.pos.y, m.pos.z, m.yaw, isHost() ? m.sp2 : Math.hypot(m.vel.x, m.vel.z), m.atN, m.by]), f: isMode('ctf') ? FLAGS.map(f => [f.st, f.by, f.p.x, f.p.y, f.p.z]) : null });
  while (REC.fr.length && T - REC.fr[0].t > KEEP) REC.fr.shift(); while (REC.ev.length && T - REC.ev[0][0] > KEEP) REC.ev.shift();
}

// ---- playing it back with the real wizards and the real spells. Nobody can be hurt: the fight is over
const REPLAY = { on: false, rate: 1 };
const PLAY_NAME = (n, flag) => flag ? (n ? 'Flag capture and ' + n + (n > 1 ? ' kills' : ' kill') : 'Flag capture') : ['', 'Finishing blow', 'Double kill', 'Triple kill', 'Quad kill'][n] || n + ' kills';
function startReplay(done) {
  const C = REC.clip; let e = C && ents.get(C.id); if (!C || !e || document.hidden) return done(); if (isMode('swap')) e = asTheyWere(C); clearField(); if (isMode('ctf')) setupModes();
  for (const u of ents.values()) { u.buf.length = 0; u.st = {}; u.shieldU = u.shield = 0; u.shieldCtx = null; u.emo = null; u.leap = u.dash = null; }
  Object.assign(REPLAY, { on: true, C, i: 0, k: 0, clock: C.fr[0].t, hold: 1.5, done, yaw: e.yaw, pitch: -.1, turn: 0, cut: true, star: e, rate: 1 }); for (const m of C.fr[0].m) { const M = puppet(m).model; if (M.ready) M.ready(); }
  const c = TEAMS[e.team].col; $('rpName').textContent = e.name; $('rpName').style.color = c; $('rpWhat').textContent = PLAY_NAME(C.n, C.flag) + ' · ' + SCHOOLS[e.school].name; $('rpIc').innerHTML = icon(SCH_ICON[e.school], e.school); $('replay').classList.remove('run'); show('replay'); sfx('horn', null, .9, 1.2);
}
function endReplay(quiet) { if (quiet) endPodium(true); if (quiet) REC.tail = 0; if (!REPLAY.on) return; REPLAY.on = false; REPLAY.rate = 1; show('replay', false); clearField(); for (const u of ents.values()) { u.dead = true; u.st = {}; u.model.root.visible = false; } if (!quiet) REPLAY.done(); }
function puppet(a) { let m = minions.get(a[0]); if (!m) { m = new Minion(a[0], a[1], a[2], v3(a[3], a[4], a[5]), a[6], { hp: 100, by: a[9], u: T + 60 }); m.born = T - 2; m.atN = a[8]; minions.set(a[0], m); } m.pos.set(a[3], a[4], a[5]); m.yaw = a[6]; m.sp2 = a[7]; m.vel.set(a[7], 0, 0); if (m.atN !== a[8]) { m.atN = a[8]; m.model.attack(); } return m; }
function showEvent(t, d) {
  if (t === 'dmg') { const u = unit(d[0]), sp = SPELLS[SPELL_IDS[d[2]]]; if (u && u.model) { u.model.hit(); fxImpact(sp ? sp.el : 'arcane', v3(u.pos.x, u.pos.y + chestY(u), u.pos.z), .7); } return; }
  if (t === 'die') { const u = ents.get(d[0]), sp = SPELLS[SPELL_IDS[d[2]]]; if (!u) return; const p = v3(u.pos.x, u.pos.y + 1, u.pos.z); fxImpact(sp ? sp.el : 'arcane', p, 2, true); burst(p, 60, { spd: [.6, 4], rad: .7, up: 2.4, life: [.7, 1.900], s0: .14, s1: .02, tile: 14, c: colLin(TEAMS[u.team].col), c2: [1, 1, 1], hdr: 3, drag: 1.500 }); sfx('die', p, 1.4); shakeAt(p, .4, 40); return; }
  if (t === 'spawn') { runeCircle(v3(d[1], d[2], d[3]), '#ffffff', 1.6, 1); return; }
  EV[t](d, NET.id);
}
function stepReplay(dt) {
  const R = REPLAY, F = R.C.fr; if (R.hold > 0) { R.hold -= dt; if (R.hold <= 0) $('replay').classList.add('run'); } else R.clock += dt; const last = R.C.last; R.rate = R.hold > 0 ? 1 : R.clock > last - .22 && R.clock < last + .42 ? .3 : 1;
  while (R.k < R.C.ev.length && R.C.ev[R.k][0] <= R.clock) { const [, t, d] = R.C.ev[R.k++]; try { showEvent(t, d); } catch (x) { console.warn('replay', t, x); } }
  while (R.i < F.length - 2 && F[R.i + 1].t <= R.clock) R.i++; const a = F[R.i], b = F[R.i + 1] || a, k = clamp((R.clock - a.t) / Math.max(.001, b.t - a.t), 0, 1), B = new Map(b.e.map(q => [q[0], q])), seen = new Set();
  if (a.c) W.clk = a.c + R.clock - a.t;   // lifts, blades and lava where they were
  for (const p of a.e) { const e = ents.get(p[0]), q = B.get(p[0]) || p; if (!e) continue; seen.add(e.id); const far = Math.hypot(q[1] - p[1], q[3] - p[3]) > 4, s = far ? 0 : k; e.pos.set(lerp(p[1], q[1], s), lerp(p[2], q[2], s), lerp(p[3], q[3], s)); e.yaw = p[4] + angDiff(p[4], q[4]) * s; e.pitch = lerp(p[5], q[5], s); e.g = !!p[6]; e.low = !!p[7]; e.vel.set(p[9], p[10], p[11]); e.dash = null; e.buf.length = 0; const was = e.dead; e.dead = !!p[8]; if (was && !e.dead) { e.model.root.visible = true; e.hp = e.maxHp; } if (p[12]) e.st.freeze = { u: T + .1, v: 1 }; if (p[13]) e.st.rig = { u: T + .1, v: 1 }; if (p[14]) e.st.laugh = { u: T + .1, v: 1 }; if (p[15]) e.st.roll = { u: T + .1, v: 1 }; if (p[16]) e.st.dance = { u: T + .1, v: 1 }; if (p[19]) e.st.baby = { u: T + .1, v: 1 }; e.st.stuffed = { u: T + .1, v: p[17] || 0 }; }
  for (const e of ents.values()) if (!seen.has(e.id)) e.dead = true; const on = new Set(a.m.map(q => q[0])); for (const q of a.m) puppet(q); for (const [id, m] of minions) if (!on.has(id)) { goneMinion(m); minions.delete(id); }
  if (a.f) a.f.forEach((q, i) => { const f = FLAGS[i]; f.st = q[0]; f.by = q[1]; f.p.set(q[2], q[3], q[4]); });
  if (R.clock >= F[F.length - 1].t) endReplay();
}
// over the shoulder of whoever made the play, drifting round them once the last blow lands
function replayCam(dt) {
  const R = REPLAY, u = R.star, s0 = R.hold > 0; if (R.clock > R.C.last && !s0) R.turn += dt * .55; else R.turn = s0 ? 1.1 * clamp(R.hold / 1.5, 0, 1) ** 2 : 0; R.yaw += angDiff(R.yaw, u.yaw) * (1 - Math.exp(-6 * dt)); R.pitch = damp(R.pitch, clamp(u.pitch, -.6, .35) - .1, 5, dt);
  const y = R.yaw + R.turn, d = v3(Math.sin(y) * Math.cos(R.pitch), Math.sin(R.pitch), Math.cos(y) * Math.cos(R.pitch)), at = bodyAt(u), h = v3(at.x, at.y + 1.75 - duckBy(u) * .8, at.z), s = h.clone().add(_a.set(-Math.cos(y) * .85, .15, Math.sin(y) * .85)); s.lerpVectors(h, s, Math.max(0, ray(h, s, .18) - .05)); const e = s.clone().addScaledVector(d, -5.4), f = ray(s, e, .2); e.lerpVectors(s, e, Math.max(.08, f - .02)); if (R.cut) { camP.copy(e); R.cut = false; } else camP.lerp(e, 1 - Math.exp(-14 * dt)); camera.position.copy(camP); camera.lookAt(_b.copy(s).addScaledVector(d, 14)); CAM.menu = false; return R.rate < 1 ? 58 : 66;
}
$('replay').addEventListener('click', () => endReplay());
addEventListener('keydown', e => { if (REPLAY.on && ['Space', 'Enter', 'Escape'].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); endReplay(); } }, true);

// ============================================================ THE SCREEN AFTER THE MATCH
const many = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
function awards() {
  const P = MS.ps, out = [], top = (f, min = 1) => { let b = null, v = min; for (const r of P) { const q = f(r); if (q >= v && (!b || q > v)) { b = r; v = q; } } return b && [b, v]; }, add = (n, ic, el, w, txt) => { if (w) out.push({ n, ic, el, r: w[0], txt: txt(w[1], w[0]) }); };
  add('Most valuable', 'crown', 'holy', top(r => Math.round(r[6] * 100 + r[8] * 40 + r[9] * .3 + (r[14] || 0) * .4 + (r[11] || 0) * 120 - r[7] * 20), 1), (v, r) => `${many(r[6], 'kill')}, ${many(r[7], 'fall')}`);
  add('Most damage', 'lance', 'fire', top(r => Math.round(r[9])), v => v + ' damage'); add('Most healing', 'heart', 'nature', top(r => Math.round(r[14] || 0), 20), v => v + ' health restored');
  add('Longest streak', 'sword', 'blade', top(r => (STAT.get(r[0]) || {}).streak || 0, 2), v => v + ' kills without falling'); add('Hardest hit', 'nova', 'storm', top(r => Math.round((STAT.get(r[0]) || {}).big || 0), 10), (v, r) => { const s = SPELLS[SPELL_IDS[STAT.get(r[0]).bigSp]]; return v + (s ? ' with ' + s.name : ' damage'); });
  add('Took the most', 'shield', 'earth', top(r => Math.round((STAT.get(r[0]) || {}).taken || 0), 50), v => v + ' damage taken'); return [...out, ...funAwards()];
}
// the host may already be back in the lobby, with new teams and cleared scores: then this shows the match as it ended
function drawStats() { const now = MS; if (MS.ph !== 'over' && REC.final) MS = REC.final; try { fillStats(); } finally { MS = now; } show('oWatch', !!REC.clip && MS.ph === 'over'); }
function fillStats() {
  const w = MS.last, mine = me && me.team === w, r = me && row(me.id), s = me && STAT.get(me.id); $('ovT').textContent = mine ? 'Victory' : 'Defeat'; const li = s ? Object.entries(s.sp).filter(([, q]) => q.dmg >= 1 || q.kills).sort((a, b) => b[1].dmg - a[1].dmg).slice(0, 6) : [], mx = li.length ? Math.max(1, li[0][1].dmg) : 1, cell = (v, n) => `<div><b>${v}</b><small>${n}</small></div>`;
  $('ovB').innerHTML = `<p class="dim" style="margin:0 0 12px;font-size:18px">${isMode('last') ? siegeTold(w) : esc(sideName(w)) + ' takes the match'} ${isMode('last') ? '' : noTeams() ? 'with ' + MS.win[w] + (MS.win[w] === 1 ? ' round' : ' rounds') + ' won.' : MS.win[w] + ' to ' + MS.win[1 - w] + '.'}</p>
  <div class="aw">${awards().map(a => `<div class="a">${icon(a.ic, a.el)}<small>${a.n}</small><b style="color:${TEAMS[sideOf(a.r)].col}">${esc(a.r[1])}</b><span>${a.txt}</span></div>`).join('')}</div>
  <div class="st"><div><h3>Everyone</h3><div style="overflow-x:auto">${drawBoard()}</div></div>${r ? `<div><h3>Your match</h3><div class="nums">${cell(r[6], r[6] === 1 ? 'kill' : 'kills')}${cell(r[7], r[7] === 1 ? 'fall' : 'falls')}${cell(r[8], r[8] === 1 ? 'assist' : 'assists')}${cell(Math.round(r[9]), 'damage')}${cell(Math.round(r[14] || 0), 'healing')}${cell(Math.round(s ? s.taken : 0), 'taken')}${cell(s ? s.streak : 0, 'best streak')}</div>${li.length ? '<h3>Your spells</h3>' + li.map(([i, q]) => `<div class="sb">${spellIcon(SPELL_IDS[i])}<div><span>${SPELLS[SPELL_IDS[i]].name}</span><em>${Math.round(q.dmg)} damage${q.kills ? ' · ' + q.kills + (q.kills > 1 ? ' kills' : ' kill') : ''}</em><i><u style="width:${(q.dmg / mx * 100).toFixed(1)}%"></u></i></div></div>`).join('') : ''}</div>` : ''}</div>`;
  show('over'); $('over').querySelector('.panel').scrollTop = 0;
}
$('oWatch').onclick = () => { sfx('ui'); show('over', false); startReplay(drawStats); };
