// ============================================================ DEATH RECAP: what brought you down, spell by spell
// Every hit on you since you last came back, and what you did to each of them in return
const RECAP = { hits: [], dealt: new Map() };
const RECAP_SECS = 20;
function resetRecap() { RECAP.hits.length = 0; RECAP.dealt.clear(); show('recap', false); endKillCam(); }
// every event passes through here, before it takes effect
function noteRecap(t, d) {
  if (!me) return;
  if (t === 'spawn' && d[0] === me.id) { RECAP.hits.length = 0; RECAP.dealt.clear(); return; }
  if (t !== 'dmg') return;
  const by = ownerOf(d[1]), n = d[3] + d[4];
  if (!(n > 0)) return;
  if (d[0] === me.id) RECAP.hits.push({ t: T, by: by === me.id ? 0 : by, si: d[2], n });
  else if (by === me.id && ents.has(d[0])) RECAP.dealt.set(d[0], (RECAP.dealt.get(d[0]) || 0) + n);
}
function drawRecap(by, si) {
  const L = RECAP.hits.filter(h => T - h.t < RECAP_SECS), box = $('recap');
  if (!L.length || isMode('range')) { show('recap', false); return; }
  const who = new Map();
  let sum = 0;
  for (const h of L) {
    const w = who.get(h.by) || { id: h.by, n: 0, sp: new Map() };
    who.set(h.by, w);
    w.n += h.n;
    sum += h.n;
    const s = w.sp.get(h.si) || { si: h.si, n: 0, k: 0 };
    w.sp.set(h.si, s);
    s.n += h.n;
    s.k++;
  }
  const people = [...who.values()].sort((a, b) => b.n - a.n), killer = by ? by.id : 0, most = Math.max(...people.map(w => Math.max(...[...w.sp.values()].map(s => s.n))));
  const line = s => {
    const sp = s.si >= 0 ? SPELLS[SPELL_IDS[s.si]] : null, name = sp ? sp.name : 'The arena';
    return `<div class="rs">${sp ? spellIcon(SPELL_IDS[s.si]) : icon('fall', 'arcane')}<div><span>${esc(name)}</span><em>${Math.round(s.n)}${s.k > 1 ? ` in ${s.k} hits` : ''}</em><i><u style="width:${(s.n / most * 100).toFixed(0)}%"></u></i></div></div>`;
  };
  const part = w => {
    const e = ents.get(w.id), back = Math.round(RECAP.dealt.get(w.id) || 0), S = [...w.sp.values()].sort((a, b) => b.n - a.n);
    return `<div class="rp ${w.id === killer && killer ? 'by' : ''}"><div class="rh"><b style="color:${e ? TEAMS[e.team].col : 'var(--ink)'}">${e ? esc(e.name) : isMode('last') ? 'Out of the rifts' : 'You and the arena'}</b><span>${Math.round(w.n)}</span></div>${S.slice(0, 4).map(line).join('')}${S.length > 4 ? `<small>and ${S.length - 4} more</small>` : ''}${e ? `<small>${back ? 'You dealt ' + back + ' back' : 'You did not hit them'}</small>` : ''}</div>`;
  };
  const secs = Math.max(1, Math.round(T - L[0].t));
  box.innerHTML = `<h3>What hit you</h3><small>${Math.round(sum)} damage in ${secs} ${secs === 1 ? 'second' : 'seconds'}${by ? ', from ' + Math.round(by.pos.distanceTo(me.pos)) + ' m away at the end' : ''}</small>${people.slice(0, 3).map(part).join('')}${people.length > 3 ? `<small>and ${people.length - 3} others</small>` : ''}`;
  show('recap');
}

// ============================================================ KILL CAM: your last seconds, seen from over the shoulder of whoever got you
// The fight goes on underneath. Only what your own screen draws changes: the wizards are shown where they were, taken from the same
// film the play of the match uses, and everything happening right now is left out of the picture until it ends.
const KC = { on: false, due: 0, by: 0, si: -1, died: 0, fr: null, ev: null, clock: 0, end: 0, i: 0, k: 0, ghosts: new Map(), body: null, was: [], yaw: 0, pitch: 0, cut: true, pos: v3(), star: null, prey: null };
const KC_WAIT = .45, KC_AFTER = .35, KC_SLOW = .2;   // seconds: before it starts, after the last blow, and how much of the end is slowed down
function planKillCam(by, si) {
  endKillCam();
  if (!save.kc || !by || by === me || by.dummy || isMode('range') || document.hidden) return;
  Object.assign(KC, { due: T + KC_WAIT, by: by.id, si, died: T });
}
function startKillCam() {
  KC.due = 0;
  const room = (me.respawn ? me.respawn - T : 9) - .25, slow = (KC_SLOW + KC_AFTER) * 1.2;   // the end is slowed down, which takes that much longer
  if (room < 1 + KC_AFTER + slow) return;
  const from = KC.died - Math.min(3, room - KC_AFTER - slow), fr = REC.fr.filter(f => f.t >= from && f.t <= KC.died + KC_AFTER);
  const first = fr[0] && fr[0].e.find(q => q[0] === KC.by);
  if (fr.length < 14 || !first || !fr.some(f => f.e.some(q => q[0] === KC.by && !q[8]))) return;
  const u = ents.get(KC.by);
  if (!u) return;
  const ev = REC.ev.filter(q => q[0] >= from && q[0] <= KC.died + KC_AFTER);
  Object.assign(KC, { on: true, fr, ev, clock: fr[0].t, end: fr[fr.length - 1].t, i: 0, k: 0, cut: true, yaw: first[4], pitch: -.1 });
  const school = SCHOOLS[first[18]] ? first[18] : u.school;
  if (school !== u.school) { KC.body = makeWizard(u.skinCode, TEAMS[u.team].col, school); if (HELD[school]) HELD[school](KC.body); scene.add(KC.body.root); }   // Class Swap: the kill has already changed them
  const sp = KC.si >= 0 ? SPELLS[SPELL_IDS[KC.si]] : null;
  $('kcName').textContent = u.name;
  $('kcName').style.color = TEAMS[u.team].col;
  $('kcWhat').textContent = SCHOOLS[school].name + (sp ? ' · ' + sp.name : '');
  $('kcSkip').textContent = TOUCH.on ? 'Tap to skip' : 'Click or press Space to skip';
  $('hud').classList.add('kc');
  show('kcam');
}
function endKillCam() {
  KC.due = 0;
  if (!KC.on) return;
  KC.on = false;
  for (const m of KC.ghosts.values()) { scene.remove(m); if (m.material && m.material.own) m.material.dispose(); }
  KC.ghosts.clear();
  if (KC.body) { KC.body.dispose(); KC.body = null; }
  for (const L of live) if (L.kc) L.dead = true;
  KC.fr = KC.ev = KC.star = KC.prey = null;
  CAM.jump = 1;
  $('hud').classList.remove('kc');
  show('kcam', false);
}
// anything this makes belongs to the film, so it stays in the picture
function onFilm(f) { const n = live.length; try { f(); } catch (x) { console.warn('kill cam', x); } for (let i = n; i < live.length; i++) live[i].kc = 1; }
const BOLTLESS = new Set(['beam', 'ray', 'cone', 'fissure', 'tickle']);   // spells that reach out at once, with nothing in flight to film
function filmEvent(t, d) {
  if (t === 'cast') {
    const e = ents.get(d[0]), sp = SPELLS[SPELL_IDS[d[1]]];
    if (!e || !sp) return;
    const m = bodyOf(d[0]), o = v3(d[3], d[4], d[5]), dir = v3(d[6], d[7], d[8]), to = v3(d[9], d[10], d[11]);
    if (m) m.cast(sp.cat === 'ult' ? 'ult' : sp.cat === 'pri' ? 'pri' : 'off');
    fxMuzzle(sp.el, o, dir, sp.cat === 'pri' ? 1 : 2);
    if (BOLTLESS.has(sp.kind)) lightning(o, sp.range ? o.clone().addScaledVector(dir, Math.min(sp.range, o.distanceTo(to))) : to, EL[sp.el].c, .1, .25);
    return;
  }
  const u = t === 'dmg' || t === 'die' ? KC.fr[KC.i].e.find(q => q[0] === d[0]) : null;
  if (!u) return;
  const sp = SPELLS[SPELL_IDS[d[2]]], p = v3(u[1], u[2] + 1.1, u[3]), el = sp ? sp.el : 'arcane';
  if (t === 'dmg') { const m = bodyOf(d[0]); if (m) m.hit(); fxImpact(el, p, .8); return; }
  fxImpact(el, p, 2, true);
  burst(p, 40, { spd: [.6, 4], rad: .7, up: 2.4, life: [.6, 1.4], s0: .14, s1: .02, tile: 14, c: colLin(TEAMS[(ents.get(d[0]) || me).team].col), c2: [1, 1, 1], hdr: 3, drag: 1.5 });
  if (d[0] === me.id) sfx('die', null, .9);
}
const bodyOf = id => id === KC.by && KC.body ? KC.body : (ents.get(id) || {}).model;
// after the real fight has taken its step: put everybody back where they were
function stepKillCam(dt) {
  if (KC.due && T >= KC.due) { if (me && me.dead && MS && MS.ph === 'fight' && screenNow === 'play') startKillCam(); else KC.due = 0; }
  if (!KC.on) return;
  if (!me || !me.dead || !MS || MS.ph !== 'fight' || screenNow !== 'play' || !ents.has(KC.by)) { endKillCam(); return; }
  const left = KC.died - KC.clock, pace = left < KC_SLOW ? .45 : 1, step = dt * pace;
  KC.clock += step;
  if (KC.clock >= KC.end) { endKillCam(); return; }
  while (KC.i < KC.fr.length - 2 && KC.fr[KC.i + 1].t <= KC.clock) KC.i++;
  while (KC.k < KC.ev.length && KC.ev[KC.k][0] <= KC.clock) { const [, t, d] = KC.ev[KC.k++]; onFilm(() => filmEvent(t, d)); }
  const a = KC.fr[KC.i], b = KC.fr[KC.i + 1] || a, k = clamp((KC.clock - a.t) / Math.max(.001, b.t - a.t), 0, 1), B = new Map(b.e.map(q => [q[0], q])), seen = new Set();
  for (const e of ents.values()) e.model.root.visible = false;
  for (const p of a.e) {
    const e = ents.get(p[0]), m = bodyOf(p[0]);
    if (!e || !m) continue;
    const q = B.get(p[0]) || p, s = Math.hypot(q[1] - p[1], q[3] - p[3]) > 4 ? 0 : k, w = { pos: v3(lerp(p[1], q[1], s), lerp(p[2], q[2], s), lerp(p[3], q[3], s)), yaw: p[4] + angDiff(p[4], q[4]) * s, pitch: lerp(p[5], q[5], s), dead: !!p[8] };
    if (p[0] === KC.by) KC.star = w;
    if (p[0] === me.id && !w.dead) KC.prey = w;
    m.root.visible = !w.dead;
    if (w.dead) continue;
    m.root.position.copy(w.pos);
    m.shield.visible = false;
    m.update(step, _a.set(p[9], p[10], p[11]), w.yaw, w.pitch, !!p[6], { freeze: !!p[12], duck: p[7] ? 1 : 0 });
  }
  // the spells that were in the air
  const S = new Map((b.s || []).map(q => [q[0], q]));
  for (const p of a.s || []) {
    const sp = SPELLS[SPELL_IDS[p[1]]], q = S.get(p[0]);
    if (!sp) continue;
    seen.add(p[0]);
    let m = KC.ghosts.get(p[0]);
    if (!m) { m = shotModel(sp, ents.get(p[5]) || me); scene.add(m); KC.ghosts.set(p[0], m); }
    m.visible = true;
    m.position.set(q ? lerp(p[2], q[2], k) : p[2], q ? lerp(p[3], q[3], k) : p[3], q ? lerp(p[4], q[4], k) : p[4]);
    if (!q) continue;
    _n.set(q[2] - p[2], q[3] - p[3], q[4] - p[4]);
    if (_n.lengthSq() < 1e-4) continue;
    m.lookAt(_p.copy(m.position).add(_n));
    if (Math.random() < step * 60) fxTrail(sp.el, _p.copy(m.position), _n.multiplyScalar(20), sp.big ? 2 : 1);
  }
  for (const [id, m] of KC.ghosts) if (!seen.has(id)) m.visible = false;
}
function killCamView(dt) {
  const s = KC.star, u = KC.prey;
  if (!s) return save.fov;
  let yaw = s.yaw, pitch = clamp(s.pitch, -.7, .4) - .08;
  // they may have been looking elsewhere (a trap, a summons, a burn): then look at you
  if (u) { const x = u.pos.x - s.pos.x, z = u.pos.z - s.pos.z, L = Math.hypot(x, z), to = Math.atan2(x, z); if (L > 1.5 && Math.abs(angDiff(yaw, to)) > .5) { yaw = to; pitch = clamp(Math.atan2(u.pos.y - s.pos.y - .6, L), -.9, .5); } }
  if (KC.cut) { KC.yaw = yaw; KC.pitch = pitch; }
  KC.yaw += angDiff(KC.yaw, yaw) * (1 - Math.exp(-9 * dt));
  KC.pitch = damp(KC.pitch, pitch, 9, dt);
  const y = KC.yaw, d = v3(Math.sin(y) * Math.cos(KC.pitch), Math.sin(KC.pitch), Math.cos(y) * Math.cos(KC.pitch)), h = v3(s.pos.x, s.pos.y + 1.75, s.pos.z), o = h.clone().add(_a.set(-Math.cos(y) * .95, .15, Math.sin(y) * .95));
  o.lerpVectors(h, o, Math.max(0, ray(h, o, .18) - .05));
  const e = o.clone().addScaledVector(d, -4.4);
  e.lerpVectors(o, e, Math.max(.08, ray(o, e, .2) - .02));
  if (KC.cut) { camP.copy(e); KC.cut = false; } else camP.lerp(e, 1 - Math.exp(-16 * dt));
  camera.position.copy(camP);
  camera.lookAt(_b.copy(o).addScaledVector(d, 14));
  CAM.jump = 1;
  return u && u.pos.distanceTo(s.pos) > 24 ? 46 : 62;
}
// what is happening right now is not drawn while the film runs
function hideLive() {
  if (!KC.on) return;
  const L = KC.was;
  L.length = 0;
  const off = o => { if (o && o.visible) { L.push(o); o.visible = false; } };
  for (const s of shots) { off(s.m); if (s.tr) off(s.tr.o); }
  for (const q of live) if (!q.kc) off(q.o);
  for (const m of minions.values()) off(m.model.root);
  for (const e of ents.values()) if (e.hands) for (const h of e.hands.L) off(h.g);
  const q = KC.prey && project(KC.prey.pos.x, KC.prey.pos.y + 2.5, KC.prey.pos.z), y = $('kcYou');
  y.style.display = q && KC.clock < KC.died ? '' : 'none';
  if (q) y.style.transform = `translate(-50%,-100%) translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`;
}
function showLive() { for (const o of KC.was) o.visible = true; KC.was.length = 0; }
// the spells in the air, for the film. The nearest ones to you are enough
let filmN = 1;
function filmShots() {
  if (!me || !save.kc) return [];
  let L = shots;
  if (L.length > 24) L = shots.slice().sort((a, b) => a.p.distanceToSquared(me.pos) - b.p.distanceToSquared(me.pos)).slice(0, 24);
  return L.map(s => [s.film || (s.film = filmN++), s.sp.i, s.p.x, s.p.y, s.p.z, s.c.e.id]);
}
const kcSkip = e => { if (!KC.on || !$('pause').classList.contains('hide')) return false; e.preventDefault(); e.stopImmediatePropagation(); endKillCam(); return true; };
addEventListener('mousedown', e => { if (e.target === $('gl')) kcSkip(e); }, true);
addEventListener('keydown', e => { if (e.code === 'Space' && !e.repeat) kcSkip(e); }, true);
$('touch').addEventListener('pointerdown', kcSkip, true);
