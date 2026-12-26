// ============================================================ SHOOTING RANGE: try every class and spell on dummies. Runs only in this browser, never over the network
// It is a match that never ends: phase 'fight', mode 'range', you on one team and the dummies on the other
const RANGE_MODE = { name: 'Shooting range', key: 'pool', resp: 2, how: () => '' };
// free: abilities are unlimited, so nothing has a cooldown to wait for and ultimates are always ready
const RANGE = { free: true, held: false, first: 0, last: -99, sum: 0, dps: 0 };
const inRange = () => !!isMode('range');
const rangeShop = () => inRange() && screenNow === 'shop';
const rangeWard = () => inRange() && screenNow === 'ward';
const rangeFree = e => e === me && RANGE.free && inRange() && !SPAR.on && !TRIAL.on;   // a fight and a timed run are always played with cooldowns

function startRange() {
  begin();
  netStop();
  MS = { ph: 'fight', rd: 1, win: zeros(), pool: [0, 0], sc: zeros(), ot: 0, cfg: { mode: 'range', map: 'range', size: 4, diff: 0, pool: 0, rounds: 1, teams: 0 }, ps: [], n: 1, song: drawSong() };
  H.next = 1;
  H.minId = 1000;
  addPlayer(NET.id, myCard());
  for (const q of RANGE_DUMMIES) MS.ps.push([H.next++, q.name, q.friend ? 0 : 1, 'fire', '', 1, 0, 0, 0, 0, '', 0, 0, 0]);
  buildMap('range');
  SPAR.on = false;
  TRIAL.again = false;
  TRIAL.targets = [];
  trialReset();
  prime(makeTarget().root);
  H.packT = W.packs.map(() => 0);
  resetRecord();
  clearField();
  RANGE.sum = 0;
  RANGE.dps = 0;
  RANGE.last = -99;
  RANGE.held = false;
  setRangeFree(RANGE.free);
  phLeft = 600;
  syncRoster();
  mySeen = MS.ph + MS.n;   // the usual start of a fight, with its horn and banner, is not wanted here
  const dummies = [...ents.values()].filter(e => e.bot);
  dummies.forEach((e, i) => { e.dummy = Object.assign({ to: 0, dir: 1, away: 0, hop: 0 }, RANGE_DUMMIES[i]); dressDummy(e); });
  rangeBuild(me);
  for (const e of ents.values()) spawnEnt(e, true);
  $('feed').textContent = '';
  barSig = '';
  setScreen('play');
  setPreview();
  tryLock();
}

// everything the class can use, already learned, with a sensible spell on every key
function rangeBuild(e) {
  e.build = newBuild(e.school);
  const all = SPELL_IDS.filter(id => canLearn(e, id));
  for (const id of all) e.build.own[id] = 1;
  for (const id of firstSpells(e.school)) equip(e, id);
  for (const slot in SLOTS) {
    if (e.build.slots[slot]) continue;
    const id = all.find(q => SLOTS[slot].home.includes(SPELLS[q].cat) && SPELLS[q].el === e.school && !Object.values(e.build.slots).includes(q));
    if (id) equip(e, id, slot);
  }
  e.gold = 0;
}

// a new class is a new wizard, so nothing of the old one (a rig, a stance, a summons) is left behind. It stands where the old one stood
function rangeClass(k) {
  if (!inRange() || !SCHOOLS[k] || !me) return;
  save.school = k;
  persist();
  row(me.id)[3] = k;
  rangeRemake(null);
  startHold();
  sfx(k + '_c', null, .7);
}
// makes your wizard again from its row in the match record. build: the spells to keep, or nothing for a fresh set
function rangeRemake(build) {
  trialStop('Run called off');
  const was = { p: me.pos.clone(), ok: !me.dead && me.g, yaw: CAM.yaw, pitch: CAM.pitch };
  clearField();
  me.dead = true;
  me.remove();
  ents.delete(me.id);
  syncRoster();
  if (build) me.build = build;
  else rangeBuild(me);
  spawnEnt(me, true);
  if (was.ok && !SPAR.on) { me.pos.copy(was.p); CAM.yaw = me.yaw = was.yaw; CAM.pitch = was.pitch; }
  for (const e of ents.values()) if (e.dummy) e.st = {};
  barSig = '';
}

// ---- the class and spell screen. It is the shop, with everything free
function openRangeShop() {
  if (!inRange() || screenNow !== 'play' || !me) return;
  trialStop('Run called off');
  INPUT.keys = {};
  INPUT.fire = false;
  show('pause', false);
  show('board', false);
  sfx('ui');
  setScreen('shop');
  drawShop();
  $('cards').scrollTop = 0;
}
function closeRangeShop() {
  if (!rangeShop()) return;
  letGo();
  sfx('ui');
  me.maxHp = maxHpOf(me.build);
  if (!me.dead) me.hp = me.maxHp;
  barSig = '';
  if (SPAR.on) sparRound(false);   // a new loadout, so the round starts again
  setScreen('play');
  tryLock();
}
function drawRangeShop() {
  const on = inRange();
  show('rgBar', on);
  show('rgTools', on);
  $('shop').classList.toggle('rng', on);
  if (!on) return;
  setT('shopT', SCHOOLS[me.school].name);
  rangeInfo(null);
  $('bReady').textContent = 'Back to the range';
  fill('rgClasses', byRole(k => `<button class="sch ${k === me.school ? 'on' : ''}" data-s="${k}" title="${SCHOOLS[k].name}" aria-pressed="${k === me.school}">${icon(SCH_ICON[k], k)}${SCHOOLS[k].name}</button>`));
  $('rgFree').checked = RANGE.free;
}
// what the pointer is on, in words, along the bottom. Nothing: the class itself, and how the screen works
function rangeInfo(el) {
  const item = el && el.closest('[data-spell],.passive'), id = item && item.dataset.spell, buy = item && item.querySelector('[data-pas]');
  let name = SCHOOLS[me.school].name, text = SCHOOLS[me.school].blurb, nums = 'Drag any spell onto a key. Point at one to read about it.';
  if (id) { name = SPELLS[id].name; text = SPELLS[id].d; nums = stats(id, me.build.own[id] || 1); }
  else if (buy) { name = PASSIVES[buy.dataset.pas].name; text = PASSIVES[buy.dataset.pas].d; nums = (me.build.pas[buy.dataset.pas] || 0) + ' of ' + PASSIVES[buy.dataset.pas].max; }
  $('rgInfo').innerHTML = `<b>${name}</b><span>${nums}</span><p>${text}</p>`;
}
$('shopBody').addEventListener('pointerover', e => { if (rangeShop() && !e.target.closest('#rgInfo')) rangeInfo(e.target); });   // a tap counts too
$('rgClasses').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || !rangeShop()) return;
  letGo();
  rangeClass(b.dataset.s);
  drawShop();
  $('cards').scrollTop = 0;
});
$('rgFree').onchange = e => { setRangeFree(e.target.checked); sfx('ui'); };
$('rgLook').onclick = openRangeWard;
$('rgReset').onclick = () => { if (!rangeShop()) return; letGo(); rangeBuild(me); sfx('ui'); drawShop(); };
$('rgOpen').onclick = openRangeShop;
$('pSwap').onclick = openRangeShop;
$('bRange').onclick = startRange;
addEventListener('keydown', e => {
  if (!(rangeShop() || rangeWard() || sparScreen()) || !$('pause').classList.contains('hide') || e.repeat) return;
  if (e.code !== 'Escape' && actOf(e.code) !== 'swap') return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (rangeWard()) closeRangeWard();
  else if (sparScreen()) closeSpar();
  else closeRangeShop();
}, true);

// ---- the wardrobe, opened from the range
function openRangeWard() {
  if (!inRange() || !me) return;
  letGo();
  INPUT.keys = {};
  INPUT.fire = false;
  sfx('ui');
  setScreen('ward');
  drawWard();
  setPreview();
}
function closeRangeWard() {
  if (!rangeWard()) return;
  sfx('ui');
  wardTab.look = '';
  const r = row(me.id);
  if (r[4] !== save.skin) {
    r[4] = save.skin;
    rangeRemake(me.build);
  }
  CAM.jump = 1;   // straight back to your wizard, not a flight from the mirror
  CAM.ox = 0;
  setScreen('play');
  setPreview();
  tryLock();
}

// ---- unlimited abilities, and the board over the firing line
const RANGE_GAP = .3;   // seconds between casts of the same ability while abilities are unlimited
function setRangeFree(on) {
  RANGE.free = on;
  if (me && !on) me.ult = 0;
  for (const b of RANGE_BTNS) {
    if (b.id !== 'free') continue;
    b.m.material.map = b.m.material.emissiveMap = on ? b.free.on : b.free.off;
  }
}
function rangeUnlimited() {
  if (!rangeFree(me)) return;
  const ults = ultsOf(me);
  if (ults.length) me.ult = Math.max(...ults.map(id => ultNeed(me, id)));
  me.dodgeT = Math.min(me.dodgeT, T);
  for (const slot of [...Object.keys(SLOTS), 'punch']) {
    const id = me.build.slots[slot];
    if (id && SPELLS[id].cat === 'pri') continue;   // a main spell keeps its own rate of fire
    if (!((me.cd[slot] || 0) > T + RANGE_GAP)) continue;
    me.cd[slot] = T + RANGE_GAP;
    me.cd[slot + 'L'] = RANGE_GAP;
  }
}
const RANGE_RAY = new THREE.Raycaster();
RANGE_RAY.far = 45;
function rangeAimed() {
  RANGE_RAY.set(camera.position, camDir());
  const hit = RANGE_RAY.intersectObjects(RANGE_BTNS.map(b => b.m), false)[0];
  return hit ? RANGE_BTNS.find(b => b.m === hit.object) : null;
}
// Every frame, before any spell is cast. Returns true when this shot pressed a button, so no spell goes with it.
// Only a fresh press counts: sweeping over the board while firing does nothing
function rangePress() {
  const fresh = INPUT.fire && !RANGE.held, b = playing() ? rangeAimed() : null;
  RANGE.held = INPUT.fire;
  for (const q of RANGE_BTNS) {
    q.m.material.emissiveIntensity = q === b ? .8 : .35;
    q.m.scale.setScalar(q === b ? 1.04 : 1);
  }
  if (!fresh || !b) return false;
  INPUT.fire = false;
  RANGE.held = false;
  if (b.id === 'char') openRangeShop();
  if (b.id === 'look') openRangeWard();
  if (b.id === 'spar') openSpar();
  if (b.id === 'trial') trialToStart();
  if (b.id === 'free') {
    setRangeFree(!RANGE.free);
    sfx('ready');
    ui.banner('', RANGE.free ? 'Abilities are unlimited' : 'Abilities are back to normal', 2);
  }
  return true;
}

// ---- every step
function rangeTick(E, dt) {
  phLeft = 600;
  for (const e of E) {
    if (e.dead) continue;
    if (SPAR.on && T < SPAR.go) continue;   // nobody can be hurt during the countdown
    delete e.st.safe;   // nobody needs protecting here, and it would swallow the first shots
    if (e.dummy && e.dummy.friend) { if (e.hp > e.maxHp * .4) e.hp = Math.max(e.maxHp * .4, e.hp - 9 * dt); continue; }
    if (SPAR.on && (e === me || e === SPAR.bot)) continue;   // no quick healing in the ring
    if (T - (e.hurtT || -9) > 3 && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + 70 * dt);
  }
  if (!me) return;
  sparTick();
  trialTick(dt);
  rangeUnlimited();
  if (rangeWard()) me.model.root.visible = false;   // only the wizard in the wardrobe is on show
}
function spawnDummy(e) {
  const [x, y, z] = e.dummy.at;
  e.dummy.to = 0;
  e.dummy.dir = 1;
  e.dummy.away = 0;
  bcast('spawn', [e.id, x, y, z, 0, BASE_HP, 1]);
  if (e.dummy.friend) e.hp = e.maxHp * .4;
}
// where a dummy should be heading. u is how far along its path it has got, and only grows while the dummy keeps up with it
function dummySpot(q, u) {
  const w = q.walk;
  if (w && w.kind === 'line') { const k = u / Math.abs(w.to[0] - q.at[0]); return [lerp(q.at[0], w.to[0], k), q.at[2]]; }
  if (w && w.kind === 'ring') { const a = u / w.r; return [w.mid[0] + Math.sin(a) * w.r, w.mid[2] + Math.cos(a) * w.r]; }
  return [q.at[0], q.at[2]];
}
function dummyStep(e, dt) {
  const q = e.dummy, w = q.walk;
  let [x, z] = dummySpot(q, q.to), dx = x - e.pos.x, dz = z - e.pos.z, jump = false;
  const off = Math.hypot(dx, dz);
  if (w && w.speed && off < 1) {
    q.to += w.speed * q.dir * dt;
    if (w.kind === 'line') { const L = Math.abs(w.to[0] - q.at[0]); if (q.to > L) { q.to = L; q.dir = -1; } if (q.to < 0) { q.to = 0; q.dir = 1; } }
  }
  if (w && w.kind === 'hop' && T > q.hop) { q.hop = T + w.every; jump = true; }
  // knocked somewhere it cannot walk back from: after a while it is simply put back
  const lost = Math.abs(e.pos.y - q.at[1]) > 1.2 && e.g || off > 10 || (!w && off > .8);
  q.away = lost ? q.away + dt : 0;
  if (q.away > 3) { spawnDummy(e); return; }
  const k = Math.min(1, off * 6 / SPEED);
  if (off > .04) { dx *= k / off; dz *= k / off; } else dx = dz = 0;
  e.yaw += angDiff(e.yaw, 0) * Math.min(1, dt * 6);
  stepMove(e, dx, dz, jump, dt);
}

// ---- damage readout: how much this flurry has done, and how fast. A new one starts after three quiet seconds
function rangeHit(by, amt) {
  if (!me || !by || (by !== me && by.by !== me.id) || !(amt > 0)) return;
  if (T - RANGE.last > 3) { RANGE.first = T; RANGE.sum = 0; }
  RANGE.last = T;
  RANGE.sum += amt;
  RANGE.dps = RANGE.sum / Math.max(1, T - RANGE.first);
}

// ---- how a dummy looks: a sack of straw on a wheeled stand. It takes the place of the wizard's body, so freezing, floating and being thrown about all still show
const DUMMY_GEO = {};
function dummyGeo() {
  if (DUMMY_GEO.wood) return DUMMY_GEO;
  const join = L => mergeGeometries(L.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; }));
  const wheel = (x, z) => new THREE.CylinderGeometry(.11, .11, .07, 16).rotateZ(Math.PI / 2).translate(x, .11, z);
  DUMMY_GEO.wood = join([
    new THREE.BoxGeometry(.7, .09, .16).translate(0, .2, 0),
    new THREE.BoxGeometry(.16, .09, .7).translate(0, .2, 0),
    wheel(-.3, .1), wheel(.3, .1), wheel(-.12, -.3), wheel(.12, .3),
    new THREE.CylinderGeometry(.055, .065, 1.35, 12).translate(0, .87, 0),
    new THREE.CylinderGeometry(.045, .045, 1.24, 10).rotateZ(Math.PI / 2).translate(0, 1.32, 0)
  ]);
  DUMMY_GEO.sack = join([
    lathe([[0, .62], [.17, .64], [.27, .76], [.3, .98], [.29, 1.2], [.23, 1.38], [.1, 1.47], [0, 1.48]], 28),
    new THREE.SphereGeometry(.19, 24, 18).scale(.95, 1.12, .95).translate(0, 1.66, 0),
    new THREE.CylinderGeometry(.09, .1, .34, 14).rotateZ(Math.PI / 2).translate(-.42, 1.32, 0),
    new THREE.CylinderGeometry(.09, .1, .34, 14).rotateZ(-Math.PI / 2).translate(.42, 1.32, 0)
  ]);
  const rope = (r, y) => new THREE.TorusGeometry(r, .022, 8, 28).rotateX(Math.PI / 2).translate(0, y, 0);
  const cuff = x => new THREE.TorusGeometry(.1, .02, 8, 20).rotateY(Math.PI / 2).translate(x, 1.32, 0);
  DUMMY_GEO.rope = join([rope(.13, 1.48), rope(.29, .84), rope(.28, .8), cuff(-.27), cuff(-.57), cuff(.27), cuff(.57)]);
  DUMMY_GEO.target = new THREE.SphereGeometry(.31, 20, 16, Math.PI / 2 - .62, 1.24, Math.PI / 2 - .62, 1.24).translate(0, 1.06, .012);
  return DUMMY_GEO;
}
const dummyTarget = () => dummyTarget.t || (dummyTarget.t = cvTex(256, 256, (g, w) => {
  g.clearRect(0, 0, w, w);
  [['#b3261e', 122], ['#f4ead4', 94], ['#b3261e', 66], ['#f4ead4', 40], ['#b3261e', 18]].forEach(([c, r]) => { g.fillStyle = c; g.beginPath(); g.arc(w / 2, w / 2, r, 0, 7); g.fill(); });
}));
function dressDummy(e) {
  const m = e.model, geo = dummyGeo(), g = new THREE.Group();
  m.body.traverse(o => { if (o.isMesh) o.layers.mask = 0; });   // the wizard underneath is never drawn, whatever switches its parts on and off
  const mats = {
    wood: charMat(pbr('wood', '#a87848'), m.U),
    sack: charMat(pbr('cloth', '#cfae74'), m.U),
    rope: charMat(pbr('cloth', '#7c5a34'), m.U),
    target: charMat(new THREE.MeshStandardMaterial({ map: dummyTarget(), transparent: true, roughness: .85, polygonOffset: true, polygonOffsetFactor: -2 }), m.U)
  };
  for (const k in mats) {
    const o = new THREE.Mesh(geo[k], mats[k]);
    o.castShadow = k !== 'target';
    o.receiveShadow = true;
    g.add(o);
  }
  m.body.add(g);
  m.A.bare = true;   // no glow where the tip of a staff would be
  // it rocks on its stand when struck
  const update = m.update, dispose = m.dispose;
  m.update = function (dt, ...a) {
    update.call(this, dt, ...a);
    const s = T - (e.hurtT || -9);
    g.rotation.x = s < 1.2 ? -Math.sin(s * 15) * .22 * Math.exp(-s * 4) : 0;
  };
  m.dispose = function () { dispose.call(this); for (const k in mats) mats[k].dispose(); };
}
