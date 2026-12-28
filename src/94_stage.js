// ============================================================ LOBBY STAGE: everybody in the match on a crescent of floating platforms in the menu room
// The wizards are the match's own models, so what you see here is what you will fight.
const LSTAGE = { g: null, key: '', spots: [], c: v3(), a: 0, D: 12, ox: 0, pan: 0, t: 0, was: new Map(), on: false };
const STAGE_FOV = 40;
const stageOn = () => screenNow === 'lobby' && !!MS;

// where each platform stands. x: along the row, z: toward the camera, y: up. Sol on the left, Umbra on the right, places counted outward from the middle
function stageLayout(size, rows) {
  const L = [];
  for (const team of [0, 1]) for (let i = 0; i < size; i++) {
    const m = team ? 1 : -1;
    let x, z, y;
    if (rows === 1) {
      x = .85 + i * 1.5;
      z = 6.4 - Math.sqrt(6.4 * 6.4 - x * x);
      y = -z * .16;
    } else {
      const back = i % 2;
      x = (back ? 1.75 : .9) + Math.floor(i / 2) * 1.75;
      z = x * x * .09 - back * 1.7;
      y = back * 1.6;
    }
    L.push({ team, i, x: x * m, y, z });
  }
  return L;
}
const EMOBAR_GAP = 20;   // the room kept under and over the emote buttons, in pixels
// the part of the window the menus leave free. The emote buttons sit just under it
function stageGap() {
  const side = document.querySelector('#lobby .side').getBoundingClientRect(), left = $('lobLeft').getBoundingClientRect(), W0 = innerWidth, H0 = innerHeight;
  if (side.width > W0 * .8) return { x: 0, y: 0, w: W0, h: Math.max(80, side.top - EMOBAR_GAP - $('emoBar').offsetHeight) };
  const x = left.width ? left.right : 0;
  return { x, y: 0, w: Math.max(80, side.left - x), h: Math.max(80, H0 - EMOBAR_GAP - $('emoBar').offsetHeight) };
}
// how far back the camera has to be for a layout to fit in the gap
function stageFit(L, gap) {
  const e = 2 * Math.tan(STAGE_FOV * Math.PI / 360) / innerHeight;   // world units a pixel covers, one unit away
  const wide = Math.max(...L.map(s => Math.abs(s.x))) * 2 + 1.7, high = Math.max(...L.map(s => s.y)) - Math.min(...L.map(s => s.y)) + 3.9;
  return Math.max(wide / (gap.w * e), high / (gap.h * e), 5.5) + Math.max(...L.map(s => s.z)) * .8;
}
function buildStage(L) {
  if (LSTAGE.g) { ROOM.g.remove(LSTAGE.g); LSTAGE.g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isMesh && o.userData.own) o.material.dispose(); }); }
  const g = LSTAGE.g = new THREE.Group(), a = LSTAGE.a = ROOM.a;
  LSTAGE.c.set(ROOM.c.x, ROOM.c.y + 1.5, ROOM.c.z);
  g.position.copy(ROOM.c).negate();   // the platforms are placed in world terms
  const fx = Math.sin(a), fz = Math.cos(a);
  LSTAGE.spots = L.map((s, n) => {
    const p = v3(LSTAGE.c.x + fz * s.x + fx * s.z, LSTAGE.c.y + s.y, LSTAGE.c.z - fx * s.x + fz * s.z), o = new THREE.Group();
    const part = (mat, geo, y) => { const q = new THREE.Mesh(geo, ROOM.mats[mat]); q.position.y = y; q.castShadow = q.receiveShadow = true; o.add(q); };
    part('stone', new THREE.CylinderGeometry(.68, .72, .12, 48), -.06);
    part('stone', new THREE.CylinderGeometry(.66, .6, .26, 48), -.25);
    part('rock', new THREE.ConeGeometry(.56, .9, 9, 3).rotateX(Math.PI), -.82);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.7, .035, 8, 64).rotateX(Math.PI / 2), glowMat('#ffffff', 1.8)); ring.position.y = -.12; ring.userData.own = true; o.add(ring);
    o.position.copy(p); o.rotation.y = n * 1.7; g.add(o);
    // turned part of the way in, so the two teams face each other as well as you
    return { team: s.team, i: s.i, p, o, ring, yaw: a - Math.atan2(s.x, 11), off: n * 1.3 };
  });
  ROOM.g.add(g);
}
// picks the layout that shows the wizards largest and keeps their names (about 96 pixels) from overlapping, and builds it again when the team size or the window calls for another
function fitStage() {
  const gap = stageGap(); placeEmoteBar(gap);
  const size = clamp(isMode('last') ? Math.ceil(MS.cfg.size / 2) : MS.cfg.size, 1, 4), one = stageLayout(size, 1), two = stageLayout(size, 2), d1 = stageFit(one, gap), d2 = stageFit(two, gap), apart = 1.5 / d1 / (2 * Math.tan(STAGE_FOV * Math.PI / 360) / innerHeight), rows = size > 2 && (d2 * 1.4 < d1 || apart < 96) ? 2 : 1, key = size + ' ' + rows;
  if (LSTAGE.key !== key) { LSTAGE.key = key; buildStage(rows === 1 ? one : two); }
  LSTAGE.D = rows === 1 ? d1 : d2;
  LSTAGE.high = rows === 1 ? .75 : 1.45;
  LSTAGE.ox = .5 - (gap.x + gap.w / 2) / innerWidth;
  LSTAGE.pan = (innerHeight / 2 - (gap.y + gap.h / 2)) * 2 * Math.tan(STAGE_FOV * Math.PI / 360) / innerHeight * LSTAGE.D;
}
// the wizard on a platform: you first, then the other players, then the computer's
function stageRow(s) {
  const L = MS.ps.filter(r => r[2] === s.team).sort((a, b) => (b[10] === NET.id) - (a[10] === NET.id) || a[5] - b[5] || a[0] - b[0]);
  return L[isMode('last') ? s.team * Math.ceil(MS.cfg.size / 2) + s.i : s.i] || null;   // in Last Ward everybody is on one side, and fills both halves
}
const STAGE_EMOTES = [1, 2, 3, 6, 7];   // what the computer's wizards do by themselves. Players only do what they ask for
// ---- emotes in the lobby. n: the one playing, from and end: when it started and stops, s: when its sound is next due, next: what follows it, at: when a bot does its next one
const lobbyEmo = e => e.lob || (e.lob = { n: 0, from: 0, end: 0, s: 0, next: 0, at: T + rnd(2, 14) });
function beginEmote(q, n) {
  q.n = n;
  q.next = 0;
  q.from = T;
  q.end = T + EMOTES[n].d;
  q.s = T;
}
function endEmote(q) {
  q.n = 0;
  q.next = 0;
  q.at = T + rnd(8, 22);
}
// n: 0 stops whatever is playing. One already playing eases out first, so the body never jumps from pose to pose
function stageEmote(e, n) {
  if (n !== 0 && !EMOTES[n]) return;
  const q = lobbyEmo(e);
  if (!q.n) { if (n) beginEmote(q, n); return; }
  q.end = Math.min(q.end, T + .2);
  q.next = n;
}
// your own, from a button or a number key. Asking again for one that goes on and on (dance, meditate) stops it
function lobbyEmote(n) {
  if (!me || !stageOn() || T < (me.emoT || 0)) return;
  me.emoT = T + .5;
  const q = lobbyEmo(me);
  bcast('emo', [me.id, q.n === n && EMOTES[n].every ? 0 : n]);
}
// the pose for this frame, or null
function stepStageEmote(e, p, dt) {
  const q = lobbyEmo(e);
  if (q.n && T >= q.end) { if (q.next) beginEmote(q, q.next); else endEmote(q); }
  if (!q.n && e.bot && T > q.at) { beginEmote(q, pick(STAGE_EMOTES)); q.s = Infinity; }   // bots keep quiet
  if (!q.n) return null;
  const E = EMOTES[q.n];
  if (T >= q.s) { q.s = E.every ? T + E.every : Infinity; sfx(E.s, null, .5); }
  if (q.n === 9) emoteMotes(e, p, dt);
  return { n: q.n, t: T - q.from, v: clamp(Math.min((T - q.from) * 5, (q.end - T) * 5), 0, 1) };
}
$('emoBar').innerHTML = EMOTES.map((E, n) => E ? `<button data-n="${n}"><kbd>${n % 10}</kbd>${E.n}</button>` : '').join('');
$('emoBar').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; audioStart(); lobbyEmote(+b.dataset.n); });
addEventListener('keydown', e => {
  const m = /^(?:Digit|Numpad)([0-9])$/.exec(e.code);
  if (!m || e.repeat || e.ctrlKey || e.altKey || e.metaKey || !stageOn()) return;
  if (e.target.tagName === 'INPUT' && e.target.type === 'text') return;
  if (['pause', 'keys', 'book', 'maps', 'help', 'over', 'replay'].some(id => !$(id).classList.contains('hide'))) return;
  audioStart();
  lobbyEmote(+m[1] || 10);
});
// in the middle of the space between the menus, along its lower edge
function placeEmoteBar(gap) {
  const b = $('emoBar');
  b.style.left = gap.x + 10 + 'px';
  b.style.width = gap.w - 20 + 'px';
  b.style.top = gap.y + gap.h + EMOBAR_GAP / 2 + 'px';
}
function stepStage(dt) {
  const on = stageOn();
  if (on !== LSTAGE.on) { LSTAGE.on = on; show('lobTags', on); LSTAGE.t = 0; LSTAGE.was.clear(); if (!on && LSTAGE.g) LSTAGE.g.visible = false; }
  if (!on) return;
  stepRoom();
  if (T > LSTAGE.t || !LSTAGE.g) { LSTAGE.t = T + .4; fitStage(); }
  LSTAGE.g.visible = true;
  const free = noTeams() || mixed() || isMode('last'), here = new Set(); let tags = '';
  for (const s of LSTAGE.spots) {
    const r = stageRow(s), e = r && ents.get(r[0]), y = s.p.y + Math.sin(T * .9 + s.off) * .035;
    s.o.position.y = y; s.ring.material.emissive.set(mixed() ? '#ffe2b0' : r ? TEAMS[sideOf(r)].col : free ? '#8a7a70' : TEAMS[s.team].col); s.ring.material.emissiveIntensity = e ? 1.8 : .5;
    s.id = e ? e.id : 0; if (!e || !e.model) continue; here.add(e.id);
    const m = e.model, look = r[3] + r[4], was = LSTAGE.was.get(e.id);
    m.root.position.set(s.p.x, y, s.p.z); m.root.visible = true; m.shield.visible = false;
    // somebody new, or a new class or skin: a flourish in their own colours
    if (was !== look) { LSTAGE.was.set(e.id, look); if (was) stageFlourish(e); }
    const emo = stepStageEmote(e, m.root.position, dt);
    m.update(dt, _a.set(0, 0, 0), s.yaw, 0, true, { emo });
    if (r[3] === 'tickle') { if (e.hands && e.hands.style !== handStyle(e)) dropPair(e); if (!e.hands) e.hands = newPair(e); e.hands.L.forEach(h => { h.g.visible = true; }); placePair(e.hands, m.root.position, s.yaw, 0, dt); e.hands.L.forEach(h => { h.g.position.lerp(_a.set(s.p.x, y + 1.2, s.p.z), .3); h.g.scale.multiplyScalar(.6); }); }   // smaller and closer in than in a fight, so they do not cover the neighbours
    else if (!m.A.bare) { m.tip(_p); const c = m.glowC; P(_p.x, _p.y, _p.z, 0, 0, 0, .05, .3 + m.A.cast * .4, .26, 0, [c.r, c.g, c.b], .3, { hdr: 1.3 }); }
    const mine = r[10] === NET.id, solo = NET.mode === 'solo', ready = mine ? readyFlag : r[12], host = r[10] === (isHost() ? NET.id : (hostPeer() || {}).id);
    tags += `<div data-id="${e.id}" class="${mine ? 'me' : ''}"><b>${esc(r[1])}</b><small>${crest('tag', r[3])}${SCHOOLS[r[3]].name}</small>${solo || r[5] ? '' : host ? '<em>Host</em>' : ready ? '<em class="ok">Ready</em>' : '<em>Choosing</em>'}</div>`;
  }
  for (const id of LSTAGE.was.keys()) if (!here.has(id)) LSTAGE.was.delete(id);
  fill('lobTags', tags);
}
function stageFlourish(e) {
  const p = e.model.root.position, c = EL[e.school];
  e.model.cast('ult'); if (e.lob) endEmote(e.lob);
  runeCircle(v3(p.x, p.y + .02, p.z), c.c, .75, 1.2);
  burst(v3(p.x, p.y + .2, p.z), 20, { spd: [.2, .8], rad: .5, up: 2.6, life: [.5, 1.1], s0: .09, s1: .02, tile: 14, c: c.l2, c2: c.l, hdr: 2.5 });
}
// moves the camera, and says how far the picture is slid sideways to sit between the menus
function stageCamera() {
  if (!LSTAGE.g) return 0;
  const a = LSTAGE.a + (calm.matches ? 0 : Math.sin(T * .13) * .05), D = LSTAGE.D, c = LSTAGE.c, y = c.y + LSTAGE.high - LSTAGE.pan;
  camera.position.set(c.x + Math.sin(a) * D, y + D * .13, c.z + Math.cos(a) * D); camL.set(c.x, y, c.z); camera.lookAt(camL); camP.copy(camera.position);
  CAM.menu = false; return LSTAGE.ox;
}
function placeTags() {
  for (const d of $('lobTags').children) {
    const s = LSTAGE.spots.find(q => q.id === +d.dataset.id), q = s && project(s.p.x, s.o.position.y - .2, s.p.z);
    if (q) d.style.transform = `translate(-50%,0) translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`;
  }
}
