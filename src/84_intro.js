// ============================================================ MATCH INTRO: a flight over the arena, each team lined up, then the countdown
// It is timed by the phase clock the host already shares, so every player sees the same shot at the same moment.
const INTRO = { len: 11.6, tail: 4, spots: null, on: false, shot: '', cards: [] };
const introPhase = () => MS && MS.ph === 'count' && MS.rd === 1;
// seconds into the intro, or -1 when it is not playing
const introT = () => introPhase() && phLeft > INTRO.tail ? clamp(INTRO.len - (phLeft - INTRO.tail), 0, INTRO.len) : -1;
const SHOTS = [['fly', 0, 3.1], ['low', 3.1, 5.6], ['sol', 5.6, 8.6], ['umbra', 8.6, 11.6]];
const introSkip = () => { if (introT() >= 0 && isHost()) phLeft = INTRO.tail; };

// finds level ground with a clear view for a row of n wizards, as near the team's own side as possible
function findLine(team, n) {
  const S = W.spawns[team], c = v3(); for (const s of S) c.add(s); c.multiplyScalar(1 / S.length); const pts = [c, ...S, W.bases[team] || c]; let best = null, bs = -1e9; const gap = 1.35, D = 5.4;
  for (const p of pts) for (let ox = -6; ox <= 6; ox += 3) for (let oz = -6; oz <= 6; oz += 3) for (let k = 0; k < 8; k++) {
    const x = p.x + ox, z = p.z + oz, y = groundAt(x, z, p.y + 1.5, .2); if (y < -5) continue; const a = k * Math.PI / 4, fx = Math.sin(a), fz = Math.cos(a), rx = fz, rz = -fx; let ok = true, row = [];
    for (let i = 0; i < n && ok; i++) { const q = (i - (n - 1) / 2) * gap, X = x + rx * q, Z = z + rz * q, g = groundAt(X, Z, y + 1, .3); if (Math.abs(g - y) > .08) ok = false; row.push(v3(X, g, Z)); }
    if (!ok) continue; const eye = v3(x + fx * D, y + 1.5, z + fz * D); let clear = 1; for (const r of row) { _a.set(r.x, r.y + 1, r.z); clear = Math.min(clear, ray(_a.clone(), eye, .25)); } if (clear < .99) continue;
    const cx = -x, cz = -z, cl = Math.hypot(cx, cz) || 1, facing = (fx * cx + fz * cz) / cl; let light = fx * W.sunDir.x + fz * W.sunDir.z; const s = facing * 2 + light * 2.2 - Math.hypot(ox, oz) * .1 - p.distanceTo(c) * .05;
    if (s > bs) { bs = s; best = { p: v3(x, y, z), fx, fz, rx, rz, yaw: a, row }; }
  }
  return best;
}
// the search takes a while, so the answer is kept for as long as the arena stands, and worked out during the shop
const LINE_SPOTS = new Map();
function lineSpot(team, n) {
  if (LINE_SPOTS.root !== W.root) { LINE_SPOTS.clear(); LINE_SPOTS.root = W.root; }
  const k = team + ',' + n;
  if (!LINE_SPOTS.has(k)) LINE_SPOTS.set(k, findLine(team, n));
  return LINE_SPOTS.get(k);
}
function readyLines() {
  if (MS.ph !== 'shop' || MS.rd > 0) return false;
  for (const t of [0, 1]) { const n = [...ents.values()].filter(e => e.side === t).length; if (n && (LINE_SPOTS.root !== W.root || !LINE_SPOTS.has(t + ',' + n))) { lineSpot(t, n); return true; } }
  return false;
}
function introSpots() {
  const key = MS.n + W.map + ents.size; if (INTRO.key === key) return; INTRO.key = key; INTRO.spots = new Map(); INTRO.line = [null, null];
  for (const t of [0, 1]) { const L = [...ents.values()].filter(e => e.side === t).sort((a, b) => a.id - b.id), s = L.length && lineSpot(t, L.length); if (!s) continue; INTRO.line[t] = s; L.forEach((e, i) => INTRO.spots.set(e.id, { p: s.row[L.length - 1 - i], yaw: s.yaw })); }
}
// where a wizard stands during the intro, or null
const introSpot = e => INTRO.on && INTRO.spots ? INTRO.spots.get(e.id) || null : null;

function introCards(team) {
  const box = $('inCards'); box.textContent = ''; INTRO.cards = []; if (team < 0) return;
  for (const r of MS.ps.filter(r => r[2] === team).sort((a, b) => a[0] - b[0])) {
    const d = document.createElement('div'); d.className = 'ic' + (me && r[0] === me.id ? ' me' : ''); d.style.borderColor = TEAMS[sideOf(r)].col; d.innerHTML = `${icon(SCH_ICON[r[3]], r[3])}<b>${esc(r[1])}</b><small>${SCHOOLS[r[3]].name}${me && r[0] === me.id ? ' · you' : r[5] ? ' · bot' : ''}</small>`; box.append(d); INTRO.cards.push({ d, id: r[0] });
  }
}
const ease = t => t * t * (3 - 2 * t);
// moves the camera; returns true while the intro owns it
function stepIntro() {
  const t = introT(), was = INTRO.on; INTRO.on = t >= 0 && screenNow === 'play'; if (was !== INTRO.on) { $('hud').classList.toggle('cine', INTRO.on); $('touch').classList.toggle('cine', INTRO.on); show('intro', INTRO.on); if (!INTRO.on) { INTRO.shot = ''; introCards(-1); if (MS && MS.ph === 'count') { CAM.jump = 1; ui.banner(isMode('last') ? 'Wave 1' : 'Round 1', modeOf().how(goalN()), 1.2); sfx('horn', null, .8); } } }
  if (!INTRO.on) return false; introSpots(); setT('inSkip', isHost() ? (TOUCH.on ? 'Tap to skip' : 'Press ' + keyOf('jump') + ' to skip') : '');
  let s = SHOTS.find(q => t < q[2]) || SHOTS[3]; const k = clamp((t - s[1]) / (s[2] - s[1]), 0, 1), team = s[0] === 'sol' ? 0 : s[0] === 'umbra' ? 1 : -1, ext = (MAPS[W.map].ext || 36) * .82, up = MAPS[W.map].big ? 1.25 : 1, por = innerWidth / innerHeight < .8;
  if (INTRO.shot !== s[0]) {
    INTRO.shot = s[0]; const el = $('inTitle'); el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); introCards(team);
    if (team < 0) { if (s[0] === 'fly') { sfx('horn', null, .8, .75); } setT('inA', MAPS[W.map].name); setT('inB', modeOf().name + '. ' + modeOf().how(goalN())); $('inA').style.color = ''; }
    else { const ffa = noTeams(); setT('inA', isMode('last') ? (team ? 'The rifts' : 'The defenders') : ffa ? (team ? 'And the rest' : 'The contenders') : TEAMS[team].name); setT('inB', isMode('last') ? (team ? 'More of them open as the waves go on' : 'Keep the crystal standing') : ffa ? 'Every wizard for themselves' : me && me.team === team ? 'Your team' : 'Your rivals'); $('inA').style.color = ffa ? '' : TEAMS[team].col; sfx('tick', null, 1, .7); }
    show('inTitle', s[0] !== 'low');
  }
  const e = ease(k), L = team >= 0 && INTRO.line[team];
  if (s[0] === 'fly') { const a = -.95 + k * .85, R = ext * (1.28 - .2 * k) * (por ? 1.25 : 1); camera.position.set(Math.sin(a) * R, lerp(30, 19, e) * up, Math.cos(a) * R); camL.set(0, 1, 0); }
  else if (s[0] === 'low') { const a = 2.5 + k * .75, R = ext * lerp(.62, .5, k); camera.position.set(Math.sin(a) * R, lerp(12.5, 10, k) * up, Math.cos(a) * R); camL.set(0, 1.5, 0); }
  else if (L) { const n = L.row.length, D = por ? 5.3 : 4.1 + n * .32, w = (n - 1) * .675, q = por ? lerp(w, -w, ease(clamp((k - .08) / .84, 0, 1))) : lerp(-.55, .55, e); camera.position.set(L.p.x + L.fx * D + L.rx * q, L.p.y + lerp(1.05, 1.45, e), L.p.z + L.fz * D + L.rz * q); camL.set(L.p.x + L.rx * q * (por ? 1 : .3), L.p.y + (por ? .75 : 1.02), L.p.z + L.rz * q * (por ? 1 : .3)); }
  else { const a = team * Math.PI + k * .5; camera.position.set(Math.sin(a) * ext * .6, 11, Math.cos(a) * ext * .6); camL.set(0, 1, 0); }
  if (team >= 0) for (const f of FLAGS) if (f.g) f.g.visible = false;   // nothing in front of the line-up
  camera.lookAt(camL); camP.copy(camera.position); CAM.jump = 1;
  // one after another, each wizard shows off as their name comes up
  if (team >= 0) INTRO.cards.forEach((c, i) => { const at = .35 + i * (por ? .6 : .32), u = ents.get(c.id), dt = t - s[1]; if (dt > at && !c.done && u) { c.done = true; c.d.classList.add('go'); u.model.cast('ult'); const el = EL[SCHOOLS[u.school] ? u.school : 'arcane'], sp = introSpot(u); if (sp && el) { runeCircle(sp.p, el.c, 1.1, 1.6); burst(v3(sp.p.x, sp.p.y + .2, sp.p.z), 16, { spd: [.2, .8], rad: .6, up: 3, life: [.5, 1.1], s0: .09, s1: .02, tile: 14, c: el.l2, c2: el.l, hdr: 2.5 }); } sfx(u.school + '_c', null, .45); } });
  return true;
}
function placeCards() { for (const c of INTRO.cards) { const u = ents.get(c.id), s = u && introSpot(u), q = s && project(s.p.x, s.p.y - .02, s.p.z); if (q) c.d.style.transform = `translate(-50%,0) translate(${q[0].toFixed(1)}px,${Math.min(q[1] + 8, innerHeight - 92).toFixed(1)}px)`; else c.d.style.transform = ''; } }
// right after the intro the camera drops from above and behind into its usual place. Returns 0 when it has arrived
const introDrop = () => introPhase() && phLeft <= INTRO.tail ? 1 - ease(clamp((INTRO.tail - phLeft) / 1.25, 0, 1)) : 0;
$('intro').addEventListener('pointerdown', () => { introSkip(); tryLock(); });
