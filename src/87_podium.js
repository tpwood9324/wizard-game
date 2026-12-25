// ============================================================ SILLY AWARDS: things nobody was trying to win
const funOf = id => { const s = statOf(id); return s.fun || (s.fun = { laugh: 0, freeze: 0, stuck: 0, burns: 0, fell: 0, arena: 0, dodges: 0, casts: 0, punch: 0, hits: 0, blind: 0, metres: 0, prey: {}, at: null }); };
function noteFun(t, d) {
  if (t === 'dodge' && ents.has(d[0])) funOf(d[0]).dodges++;
  if (t === 'cast' && ents.has(d[0]) && SPELLS[SPELL_IDS[d[1]]]) funOf(d[0]).casts++;
  if (t === 'dmg' && ents.has(d[0])) {
    const f = funOf(d[0]), secs = d[9] || 0, o = ownerOf(d[1]), sp = SPELLS[SPELL_IDS[d[2]]];
    if (!d[12]) f.hits++;
    if (d[8] === 'laugh') f.laugh += secs;
    if (d[8] === 'freeze') f.freeze += secs;
    if (d[8] === 'blind') f.blind += secs;
    if (d[8] === 'root' || d[8] === 'grab') f.stuck += secs;
    if (d[8] === 'burn') f.burns++;
    if (sp && sp.id === 'punch' && ents.has(o)) funOf(o).punch += d[3];
  }
  if (t === 'die' && ents.has(d[0])) {
    if (d[2] === -1) funOf(d[0]).fell++;
    if (d[2] < -1) funOf(d[0]).arena++;
    if (d[1] && d[1] !== d[0] && ents.has(d[1])) { const p = funOf(d[1]).prey; p[d[0]] = (p[d[0]] || 0) + 1; }
  }
}
// how far everybody has run. Lifts, dashes and falls count too
function noteSteps() {
  for (const e of ents.values()) {
    const f = funOf(e.id);
    if (e.dead) { f.at = null; continue; }
    if (f.at) { const d = Math.hypot(e.pos.x - f.at.x, e.pos.z - f.at.z); if (d < 4) f.metres += d; }
    f.at = { x: e.pos.x, z: e.pos.z };
  }
}
const times = n => n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times';
const spanOf = s => Math.round(s) + (Math.round(s) === 1 ? ' second' : ' seconds');
// name, picture, colours, how to measure it, the least that counts, and what to say
const FUN = [
  ['Most Tickled', 'palm', 'tickle', f => f.laugh, 1.5, v => 'Laughed for ' + spanOf(v)],
  ['Fell Off the Map', 'fall', 'arcane', f => f.fell, 1, v => 'Went over the edge ' + times(v)],
  ['Human Popsicle', 'shard', 'ice', f => f.freeze, 1.5, v => 'Frozen for ' + spanOf(v)],
  ['Lost to the Furniture', 'rock', 'earth', f => f.arena, 1, v => 'Finished off by the arena ' + times(v)],
  ['Well Done', 'flame', 'fire', f => f.burns, 4, v => 'Set alight ' + times(v)],
  ['Going Nowhere', 'leaf', 'nature', f => f.stuck, 3, v => 'Held in place for ' + spanOf(v)],
  ['Who Turned Out the Lights', 'eye', 'void', f => f.blind, 3, v => 'Blind for ' + spanOf(v)],
  ['Forgot They Had Magic', 'fist', 'fist', f => f.punch, 20, v => Math.round(v) + ' damage with bare hands'],
  ['Has It In for Someone', 'skull', 'necro', f => Math.max(0, ...Object.values(f.prey)), 3, (v, r) => { const p = funOf(r[0]).prey, id = Object.keys(p).find(k => p[k] === v), q = row(+id); return 'Broke ' + (q ? q[1] : 'the same wizard') + ' ' + times(v); }],
  ['Cannot Stand Still', 'dash', 'arcane', f => f.dodges, 8, v => v + ' dodges'],
  ['Magnet for Trouble', 'nova', 'storm', f => f.hits, 12, v => 'Hit ' + times(v)],
  ['Never Stopped Casting', 'bolt', 'storm', f => f.casts, 40, v => v + ' spells cast'],
  ['Marathon Runner', 'boot', 'storm', f => f.metres, 200, v => 'Covered ' + Math.round(v) + ' m']
];
// the funniest come first, and nobody gets a second one until everybody has had a chance at a first
function funAwards(most = 6) {
  const all = [];
  FUN.forEach(([n, ic, el, f, min, txt], i) => {
    const L = MS.ps.filter(r => STAT.has(r[0])).map(r => [r, f(funOf(r[0]))]).filter(q => q[1] >= min).sort((a, b) => b[1] - a[1]);
    if (L.length) all.push({ i, n, ic, el, r: L[0][0], txt: txt(L[0][1], L[0][0]) });
  });
  const out = [], had = new Set();
  for (const again of [false, true]) for (const a of all) if (out.length < most && !out.includes(a) && (again || !had.has(a.r[0]))) { out.push(a); had.add(a.r[0]); }
  return out.sort((a, b) => a.i - b.i);
}

// ============================================================ THE PODIUM: the three best wizards of the match, and the awards, between the play of the match and the scores
const PODIUM = { on: false, t: 0, g: null, top: [], rest: [], fx: 0, cards: 0, ox: 0 };
const PODIUM_SECS = 13;
const PLACES = [{ x: 0, h: 1.05, z: .25 }, { x: -1.75, h: .68, z: 0 }, { x: 1.75, h: .4, z: 0 }];
// kills matter most. Helping, healing and playing the objective count too, and so does winning
function worth(r) {
  const each = isMode('ctf') ? 120 : isMode('kc') ? 40 : isMode('hill') ? 9 : 0;
  return r[6] * 100 + r[8] * 45 + r[9] * .3 + (r[14] || 0) * .4 + (r[11] || 0) * each - r[7] * 20 + (sideOf(r) === MS.last ? (noTeams() ? 1e5 : 60) : 0);
}
function startPodium() {
  const now = MS;
  if (!MS || document.hidden) { drawStats(); return; }
  if (MS.ph !== 'over' && REC.final) MS = REC.final;
  try {
    const L = MS.ps.filter(r => ents.has(r[0])).sort((a, b) => worth(b) - worth(a));
    if (!L.length) { MS = now; drawStats(); return; }
    PODIUM.top = L.slice(0, 3).map(r => r[0]);
    PODIUM.rest = L.slice(3, 8).map(r => r[0]);
    PODIUM.won = noTeams() ? [L[0][0]] : L.filter(r => sideOf(r) === MS.last).map(r => r[0]);
    const best = L[0], bit = [many(best[6], 'kill'), many(best[8], 'assist'), Math.round(best[9]) + ' damage'];
    if (best[14] > 50) bit.push(Math.round(best[14]) + ' healing');
    $('pdHead').firstElementChild.textContent = noTeams() ? 'Winner of the match' : 'Most valuable wizard';
    $('pdName').textContent = best[1];
    $('pdName').style.color = TEAMS[sideOf(best)].col;
    $('pdWhat').textContent = SCHOOLS[best[3]].name + ' · ' + bit.join(' · ');
    $('pdTags').innerHTML = L.slice(0, 3).map((r, i) => `<div data-id="${r[0]}" class="${me && r[0] === me.id ? 'me' : ''}"><i>${i + 1}</i><b style="color:${TEAMS[sideOf(r)].col}">${esc(r[1])}</b><small>${many(r[6], 'kill')}</small></div>`).join('');
    $('pdCards').innerHTML = funAwards(innerHeight < 480 || innerWidth < 700 ? 4 : 6).map(a => `<div class="a">${icon(a.ic, a.el)}<small>${a.n}</small><b style="color:${TEAMS[sideOf(a.r)].col}">${esc(a.r[1])}</b><span>${esc(a.txt)}</span></div>`).join('');
  } finally { MS = now; }
  Object.assign(PODIUM, { on: true, t: 0, fx: 0, cards: 0 });
  for (const e of ents.values()) { e.st = {}; e.emo = null; e.model.shield.visible = false; }
  setScreen('podium');
  setPreview();
  stepRoom();
  buildPodium();
  sfx('horn', null, 1, 1.35);
}
function buildPodium() {
  const g = PODIUM.g = new THREE.Group(), a = ROOM.a, fx = Math.sin(a), fz = Math.cos(a), tint = ['#ffd257', '#d9e2ee', '#e0935a'];
  const at = (x, z, y) => v3(ROOM.c.x + fz * x + fx * z, ROOM.c.y + y, ROOM.c.z - fx * x + fz * z);
  PODIUM.spots = PLACES.map((s, i) => {
    const o = new THREE.Group(), add = (geo, mat, y) => { const q = new THREE.Mesh(geo, mat); q.position.y = y; q.castShadow = q.receiveShadow = true; o.add(q); return q; };
    add(new THREE.CylinderGeometry(.78, .86, s.h, 48), ROOM.mats.stone, s.h / 2);
    const rim = add(new THREE.TorusGeometry(.79, .045, 8, 64).rotateX(Math.PI / 2), glowMat(tint[i], 1.7), s.h - .05);
    rim.userData.own = rim.castShadow = false;
    rim.userData.own = true;
    o.position.copy(at(s.x, s.z, 0));
    g.add(o);
    return { p: at(s.x, s.z, s.h), yaw: a - Math.atan2(s.x, 9) };
  });
  PODIUM.back = PODIUM.rest.map((id, i) => { const x = (i % 2 ? 1 : -1) * (3.05 + Math.floor(i / 2) * 1.15); return { p: at(x, -.3 - Math.floor(i / 2) * .5, 0), yaw: a - Math.atan2(x, 9) }; });   // out to the sides, where the podium does not hide them
  scene.add(g);
}
function endPodium(quiet) {
  if (!PODIUM.on) return;
  PODIUM.on = false;
  if (PODIUM.g) { scene.remove(PODIUM.g); PODIUM.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.userData.own) o.material.dispose(); } }); PODIUM.g = null; }
  for (const e of ents.values()) e.model.root.visible = false;
  if (quiet) return;
  setScreen('');
  drawStats();
}
// what each of them does, one emote after another. 0 is a rest
const JOY = [[3, 7, 5], [1, 3, 7], [2, 3, 1]], SAD = [8, 2, 1, 8, 6];
function podiumWizard(id, s, list, dt, i) {
  const e = ents.get(id);
  if (!e || !e.model) return;
  const m = e.model, t = PODIUM.t - .5 - i * .35;
  let emo = null, u = t;
  for (const n of list) { const d = EMOTES[n].every ? 99 : EMOTES[n].d; if (u >= 0 && u < d) { emo = { n, t: u, v: clamp(Math.min(u * 5, (d - u) * 5), 0, 1) }; break; } u -= d + .5; }
  m.root.position.copy(s.p);
  m.root.visible = true;
  m.shield.visible = false;
  m.update(dt, _a.set(0, 0, 0), s.yaw, 0, true, { emo });
}
function stepPodium(dt) {
  if (!PODIUM.on) return;
  PODIUM.t += dt;
  const t = PODIUM.t;
  PODIUM.top.forEach((id, i) => podiumWizard(id, PODIUM.spots[i], JOY[i], dt, i));
  PODIUM.rest.forEach((id, i) => podiumWizard(id, PODIUM.back[i], PODIUM.won.includes(id) ? [3, 1, 3] : [SAD[i % SAD.length], 1], dt, i + 3));
  if (t > .4 && !PODIUM.fx) { PODIUM.fx = 1; const e = ents.get(PODIUM.top[0]); if (e) { e.model.cast('ult'); lightPillar(PODIUM.spots[0].p, 1.1, 1.2); sfx('emo_cheer', null, .8); } }
  if (!calm.matches) for (let n = dt * (Q ? 55 : 22) + Math.random(); n >= 1; n--) { const c = pick([[1, .75, .25], [.75, .5, 1], [.4, .9, 1], [1, .45, .55], [.5, 1, .5]]); P(ROOM.c.x + rnd(-5, 5), ROOM.c.y + rnd(4.5, 6), ROOM.c.z + rnd(-5, 5), rnd(-.5, .5), rnd(-1.6, -.8), rnd(-.5, .5), rnd(2.5, 4), .09, .07, 5, c, 1, { add: 0, spin: 7 }); }
  const cards = $('pdCards').children, due = Math.floor((t - 2) / .75) + 1;
  while (PODIUM.cards < cards.length && PODIUM.cards < due) { cards[PODIUM.cards++].classList.add('go'); sfx('buy', null, .8, .9 + PODIUM.cards * .06); }
  if (t > PODIUM_SECS) endPodium();
}
function podiumCam() {
  const k = calm.matches ? 1 : ease(clamp(PODIUM.t / 2.2, 0, 1)), por = innerWidth / innerHeight < .8, a = ROOM.a + (1 - k) * .55 + (calm.matches ? 0 : Math.sin(T * .2) * .04), D = lerp(5, por ? 15 : 7.6, k), y = ROOM.c.y + lerp(1.9, 1.25, k);
  camera.position.set(ROOM.c.x + Math.sin(a) * D, y + .55, ROOM.c.z + Math.cos(a) * D);
  camera.lookAt(camL.set(ROOM.c.x, y + (por ? -.6 : -.1), ROOM.c.z));
  camP.copy(camera.position);
  camera.updateMatrixWorld();
  for (const d of $('pdTags').children) { const i = PODIUM.top.indexOf(+d.dataset.id), s = PODIUM.spots[i], q = s && project(s.p.x + Math.sin(ROOM.a) * .8, ROOM.c.y + PLACES[i].h * .5, s.p.z + Math.cos(ROOM.a) * .8); if (q) d.style.transform = `translate(-50%,-50%) translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`; }
  CAM.menu = false;
  return 42;
}
$('pdGo').onclick = () => { sfx('ui'); endPodium(); };
addEventListener('keydown', e => { if (PODIUM.on && ['Space', 'Enter', 'Escape'].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); endPodium(); } }, true);
