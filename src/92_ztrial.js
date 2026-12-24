// ============================================================ THE TIME TRIAL: break every target in a part and its door opens. The clock runs from the start line to the finish line
// Cooldowns are always on and the ultimate starts empty, so every time on the board was set under the same rules
const TRIAL = { on: false, part: 0, t0: 0, hit: 0, targets: [], again: false, x: 0, last: 0 };
const TRIAL_ALL = COURSE_TARGETS.reduce((n, L) => n + L.length, 0);
const trialTime = s => Math.floor(s / 60) + ':' + (s % 60).toFixed(2).padStart(5, '0');
const trialBest = k => (save.trials || []).filter(r => r.k === k).sort((a, b) => a.t - b.t)[0];

function trialReset() {
  for (const m of TRIAL.targets) if (minions.get(m.id) === m) { dropModel(m); minions.delete(m.id); }
  TRIAL.targets = [];
  TRIAL.on = false;
  TRIAL.part = 0;
  TRIAL.hit = 0;
  for (const d of DOORWAYS) d.open = false;
}
// calls a run off. why: what to tell the player, or nothing
function trialStop(why) {
  if (!TRIAL.on) return;
  trialReset();
  if (why) ui.banner('', why, 2.2);
}
function trialToStart() {
  TRIAL.again = false;
  sparStop();
  trialReset();
  bcast('spawn', [me.id, COURSE.line + 4, 0, 6.5, -Math.PI / 2, maxHpOf(me.build), 1]);
  TRIAL.x = me.pos.x;
  ui.banner('', 'Cross the line to start the clock', 2.5);
}
function trialStart() {
  clearField();   // nothing set up beforehand comes along
  trialReset();
  TRIAL.on = true;
  TRIAL.t0 = T;
  me.st = {};
  me.cd = {};
  me.dodgeT = 0;
  me.ult = 0;
  me.shield = 0;
  trialPart(0);
  ui.banner('Go', '', .8);
  sfx('horn', null, .7, 1.6);
}
function trialPart(n) {
  TRIAL.part = n;
  TRIAL.targets = COURSE_TARGETS[n].map(q => {
    const id = H.minId++, m = new Minion(id, 'target', 1, v3(...q.at), 0, { hp: 1, by: 0, u: Infinity });
    m.born = T - 1;
    m.slide = q.slide;
    minions.set(id, m);
    return m;
  });
}
function trialFinish() {
  const t = Math.round((T - TRIAL.t0) * 100) / 100, was = trialBest(me.school), name = me.name;
  const L = save.trials || [], mine = L.find(r => r.k === me.school && r.n === name);
  if (!mine) L.push({ n: name, k: me.school, t });
  else mine.t = Math.min(mine.t, t);
  save.trials = L.sort((a, b) => a.t - b.t).slice(0, 60);
  persist();
  TRIAL.last = t;
  trialReset();
  drawTrialBoard();
  const best = !was || t < was.t;
  ui.banner(trialTime(t), best ? (was ? `New best ${SCHOOLS[me.school].name} time, by ${(was.t - t).toFixed(2)} s` : `First ${SCHOOLS[me.school].name} time on the board`) : `${(t - was.t).toFixed(2)} s behind the best ${SCHOOLS[me.school].name} time`, 4);
  sfx(best ? 'ult' : 'ready', null, 1);
}
function trialTick(dt) {
  for (const d of DOORWAYS) {
    d.k = damp(d.k, d.open ? 1 : 0, 9, dt);
    const h = COURSE.wall - 1.2;
    d.m.position.y = h / 2 - d.k * (h + .1);
    d.m.visible = d.k < .99;
    d.col.y0 = d.open ? -40 : 0;
    d.col.y1 = d.col.y0 + h;
  }
  const p = me.pos, was = TRIAL.x;
  TRIAL.x = p.x;
  if (!TRIAL.on) {
    if (!me.dead && p.z > 0 && was >= COURSE.line && p.x < COURSE.line && p.x > COURSE.line - 4) trialStart();
    return;
  }
  if (me.dead) { TRIAL.again = true; trialStop('Run over. Back to the start'); return; }
  if (p.x > COURSE.gate) { trialStop('Run called off'); return; }
  if (TRIAL.part === 0 && !TRIAL.hit && p.x > COURSE.line + .3) { trialReset(); return; }   // stepped back over the start line
  const up = TRIAL.targets.filter(m => minions.get(m.id) === m), gone = TRIAL.targets.length - up.length;
  if (gone) { TRIAL.hit += gone; TRIAL.targets = up; sfx('ready', null, .6, 1 + TRIAL.hit * .03); }
  for (const m of up) {
    m.pos.copy(m.home);
    if (m.slide) m.pos.z += Math.sin((T - TRIAL.t0) / m.slide.per * Math.PI * 2) * m.slide.z;
    m.yaw = Math.atan2(p.x - m.pos.x, p.z - m.pos.z);
  }
  if (!up.length && TRIAL.part < COURSE_TARGETS.length) {
    const d = DOORWAYS[TRIAL.part];
    d.open = true;
    sfx('build', d.m.position, 1.2);
    if (TRIAL.part + 1 < COURSE_TARGETS.length) trialPart(TRIAL.part + 1);
    else { TRIAL.part++; ui.banner('', 'To the finish', 1.2); }
  }
  if (TRIAL.part === COURSE_TARGETS.length && p.x > COURSE.line && p.z < 0) trialFinish();
}

// ---- the board of best times: one line for each name and class. They are kept in this browser
function drawTrialBoard() {
  if (!TRIAL_BOARD.m) return;
  const L = (save.trials || []).slice(0, 8), mat = TRIAL_BOARD.m.material;
  const tex = cvTex(720, 800, (g, w, h) => {
    g.fillStyle = '#1c100a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e2b45a'; g.lineWidth = 12; g.strokeRect(10, 10, w - 20, h - 20);
    g.textAlign = 'center'; g.fillStyle = '#ffe9bf'; g.font = '800 82px sans-serif'; g.fillText('BEST TIMES', w / 2, 108);
    if (!L.length) { g.font = '700 46px sans-serif'; g.fillStyle = '#e2b45a'; g.fillText('No runs yet', w / 2, 400); }
    L.forEach((r, i) => {
      const y = 200 + i * 74;
      g.textAlign = 'left'; g.font = '700 44px sans-serif'; g.fillStyle = i ? '#f4e6d0' : '#ffd257';
      g.fillText(`${i + 1}. ${r.n}`, 44, y, 250);
      g.font = '600 36px sans-serif'; g.fillStyle = (EL[r.k] || EL.arcane).c;
      g.fillText((SCHOOLS[r.k] || {}).name || '', 306, y, 200);
      g.textAlign = 'right'; g.font = '800 44px sans-serif'; g.fillStyle = i ? '#f4e6d0' : '#ffd257';
      g.fillText(trialTime(r.t), w - 40, y);
    });
  });
  if (mat.map) mat.map.dispose();
  mat.map = mat.emissiveMap = tex;
  mat.needsUpdate = true;
}

// ---- a target: a bullseye on a post. One hit from anything breaks it, so no class is held up by its damage
function makeTarget() {
  const root = new THREE.Group();
  const post = new THREE.Mesh(lkGeo('trPost', () => mergeGeometries([new THREE.CylinderGeometry(.06, .08, .7, 10).translate(0, .35, -.05), new THREE.CylinderGeometry(.34, .4, .1, 18).translate(0, .05, 0)])), lkMat('trWood', () => pbr('wood', '#8a5a34')));
  const rim = new THREE.Mesh(lkGeo('trRim', () => new THREE.CylinderGeometry(.6, .6, .12, 32).rotateX(Math.PI / 2).translate(0, 1.15, 0)), lkMat('trWood', () => pbr('wood', '#8a5a34')));
  const face = new THREE.Mesh(lkGeo('trFace', () => new THREE.CircleGeometry(.56, 32).translate(0, 1.15, .07)), lkMat('trPaint', () => new THREE.MeshStandardMaterial({ map: dummyTarget(), emissive: '#ffffff', emissiveMap: dummyTarget(), emissiveIntensity: .4, roughness: .7 })));
  post.castShadow = rim.castShadow = true;
  root.add(post, rim, face);
  return { root, h: 1.9, r: .6, update() { }, hit() { }, attack() { }, dispose() { scene.remove(root); } };
}
UNIT.target = { make: makeTarget, el: 'holy', hp: 1, fixed: 1 };
UNIT_IDS.push('target');
$('pTrial').onclick = $('rgTrial').onclick = () => {
  if (!inRange() || !me) return;
  if (rangeShop()) letGo();
  show('pause', false);
  setScreen('play');
  trialToStart();
  tryLock();
};

// ---- the numbers at the top of the screen
function drawRangeTop(box) {
  if (SPAR.on) { box(0, SPAR.you, 'you', 'var(--sol)'); box(1, SPAR.them, SPAR.bot.name, 'var(--umb)'); return; }
  if (TRIAL.on) { const b = trialBest(me.school); box(0, `${TRIAL.hit}/${TRIAL_ALL}`, 'targets', 'var(--sol)'); box(1, b ? trialTime(b.t) : 'None', 'your class’s best', 'var(--umb)'); return; }
  box(0, Math.round(RANGE.dps), 'damage a second', 'var(--sol)');
  box(1, Math.round(RANGE.sum), 'total damage', 'var(--umb)');
}
const rangeClock = () => TRIAL.on ? trialTime(T - TRIAL.t0) : SPAR.on ? DIFF[SPAR.bot.diff].n : 'Range';
