// ============================================================ LAST WARD: everybody on one side, holding a crystal against waves that keep getting worse
// One wave is one round, so the shop between waves is the usual one. The host picks where the crystal stands, once for the match, and where
// the rifts open, again for every wave, and sends both with the match (MS.siege). Who comes through is in 86_zzzzz_foes.js
const SIEGE = { stone: null, flow: null, flowOf: null, queue: [], next: 0, left: 0, open: true, riftU: 0, rifts: [], hurtT: -99, low: 0, watch: 0 };
const ENDLESS = 99;             // the goal that is never reached
const BOSS_EVERY = 5, BOSS_ORDER = ['packmother', 'vulkar', 'hollowking'];
const FOES_AT_ONCE = 16;        // the most in the arena at the same time. The rest wait behind the rifts
const WARDSTONE = { hp: 2400, each: 300, mend: .2, soft: .7 };   // health, more for each defender after the first, share given back after a wave, and how much of a blow it feels
const WAVE_GOLD = { base: 420, more: 25, most: 900, boss: 250 };   // for everybody, for each wave held
// how much stronger each wave is than the first: health and damage grow a little faster every wave, and speed up to a limit
const FOE_GROWS = { hp: w => 1 + .07 * (w - 1) + .003 * (w - 1) * (w - 1), dmg: w => 1 + .04 * (w - 1) + .001 * (w - 1) * (w - 1), spd: w => 1 + Math.min(.25, .012 * (w - 1)) };
// how big a wave is, in the cost of whoever is in it
const waveBudget = w => 5 + 2.3 * w + .07 * w * w;
const riftsAt = w => w < 3 ? 1 : w < 7 ? 2 : w < 13 ? 3 : 4;
// from wave eight, some waves have a twist
const TWISTS = [
  null,
  { n: 'Swift', d: 'They are faster this time', spd: 1.25, hp: .85 },
  { n: 'Stoneskin', d: 'Fewer of them, and much tougher', hp: 1.6, many: .7 },
  { n: 'Horde', d: 'Weaker, but there are so many', hp: .65, many: 1.5 },
  { n: 'Bloodthirsty', d: 'Every blow hits harder', dmg: 1.35 }
];
const isBossWave = w => w % BOSS_EVERY === 0;
const waveName = w => 'Wave ' + w;
function waveSays() {
  const S = MS.siege, tw = S && TWISTS[S.twist];
  if (isBossWave(MS.rd)) return bossesAt(MS.rd).map(k => FOES[k].n).join(' and ');
  if (tw) return tw.n + '. ' + tw.d;
  const fresh = Object.values(FOES).find(F => F.from === MS.rd && MS.rd > 1);
  return fresh ? 'New enemy: ' + fresh.n : modeOf().how(goalN());
}
// how it ended, for the last screens
const siegeTold = w => w === 0 ? `The ward stands after ${MS.win[0]} waves` : `The ward broke on wave ${MS.rd}`;
const maxSize = () => isMode('last') ? 8 : 4;
// how many full players the defenders are worth. A computer wizard counts for about a third of one
const siegeSize = () => Math.max(1, MS.ps.reduce((a, r) => a + (r[5] ? .35 : .6), .4));
// longer in later waves, so a mistake costs more
const respawnSecs = () => isMode('last') ? Math.min(14, 5 + .4 * MS.rd) : modeOf().resp;

// ---- where things stand, chosen by the host
// steps from every piece of ground to the crystal, worked out once, so a crowd does not each have to look for its own way
function flowTo(p) {
  const n0 = nearNode(p), d = new Float32Array(W.nodes.length).fill(1e9), next = new Int32Array(W.nodes.length).fill(-1);
  if (!n0) return { d, next };
  const from = W.nodes.map(() => []);
  for (const n of W.nodes) for (const [m, w, , pad] of n.e) if (!pad) from[m].push([n.i, w]);
  d[n0.i] = 0;
  const q = [n0.i], waiting = new Uint8Array(W.nodes.length);
  for (let i = 0; i < q.length; i++) {
    const c = q[i];
    waiting[c] = 0;
    for (const [n, w] of from[c]) if (d[c] + w < d[n] - 1e-4) {
      d[n] = d[c] + w;
      next[n] = c;
      if (!waiting[n]) { waiting[n] = 1; q.push(n); }
    }
  }
  return { d, next };
}
const spawnMid = t => W.spawns[t].reduce((a, s) => a.add(s), v3()).multiplyScalar(1 / (W.spawns[t].length || 1));
function stoneSpot() {
  const all = mainGround(), home = spawnMid(0), far = (MAPS[W.map].ext || 40) * .5, L = [];
  for (let i = 0; i < 320 && all.length; i++) {
    const n = pick(all), p = v3(n.x, n.y, n.z);
    if (havenAt(p, 3) || Math.min(...W.spawns.flat().map(s => s.distanceTo(p))) < 9 || W.packs.some(k => k.p.distanceTo(p) < 3) || W.pads.some(k => k.p.distanceTo(p) < 4) || moverUnder(p)) continue;
    const D = Math.hypot(n.x - home.x, n.z - home.z);
    L.push([hillRoom(n) * 3 - Math.abs(D - far) * .25 - Math.abs(n.y - home.y) * .6, p]);
  }
  L.sort((a, b) => b[0] - a[0]);
  let best = null, most = -1;
  for (const [, p] of L.slice(0, 8)) {
    const F = flowTo(p), share = all.filter(n => F.d[n.i] < 1e8).length / all.length;
    if (share > most) { most = share; best = p; }
    if (share > .75) break;
  }
  return best || W.bases[0].clone();
}
function riftSpots(n) {
  const S = MS.siege, C = v3(...S.c), F = siegeFlow(), out = [], L = [];
  for (const q of mainGround()) {
    const D = F.d[q.i], p = v3(q.x, q.y, q.z);
    if (D > 1e8 || D < 16 || p.distanceTo(C) < 13 || havenAt(p, 2) || W.spawns[0].some(s => s.distanceTo(p) < 11)) continue;
    L.push([q, D]);
  }
  while (out.length < n && L.length) {
    let b = null, bs = -1e9;
    for (let i = 0; i < 90; i++) {
      const [q, D] = pick(L), a = Math.atan2(q.x - C.x, q.z - C.z);
      const apart = out.length ? Math.min(...out.map(o => Math.abs(angDiff(o.a, a)))) : 1;
      const s = apart * 14 - Math.abs(D - 32) * .35 + hillRoom(q) + rnd(5);
      if (s > bs) { bs = s; b = { q, a }; }
    }
    out.push(b);
  }
  if (!out.length) return [W.bases[1]].map(p => [r2(p.x), r2(p.y), r2(p.z)]);
  return out.map(o => [r2(o.q.x), r2(o.q.y), r2(o.q.z)]);
}
function siegeFlow() {
  const key = MS.siege.c.join() + W.map;
  if (SIEGE.flowOf !== W.nodes || SIEGE.flowKey !== key) { SIEGE.flowOf = W.nodes; SIEGE.flowKey = key; SIEGE.flow = flowTo(v3(...MS.siege.c)); }
  return SIEGE.flow;
}
// the next stretch of the way to the crystal, in the form path() gives. Where it cannot be walked, path() may know a jump pad
function wayToStone(m) {
  const F = siegeFlow(), out = [];
  let n = nearNode(m.pos);
  if (!n) return null;
  if (F.d[n.i] > 1e8) return path(m.pos, SIEGE.stone.pos, true);
  for (let i = 0; n && i < 12; i++) { out.push(n); n = W.nodes[F.next[n.i]]; }
  return out;
}

// ---- the waves
const bossesAt = w => {
  const k = w / BOSS_EVERY - 1, a = BOSS_ORDER[k % 3];
  return k < 3 ? [a] : [a, BOSS_ORDER[(k + 1) % 3]];   // from wave twenty they come in pairs
};
function waveList(w, twist) {
  const T0 = TWISTS[twist] || {}, boss = isBossWave(w), out = [], K = Object.keys(FOES).filter(k => FOES[k].from <= w);
  let left = waveBudget(w) * siegeSize() * (boss ? .5 : 1) * (T0.many || 1), golems = 0;
  while (left > .6 && out.length < 140) {
    const L = K.filter(k => FOES[k].cost <= left + .5 && !(k === 'golem' && golems >= 1 + Math.floor((w - 10) / 5)));
    if (!L.length) break;
    let s = L.reduce((a, k) => a + FOES[k].often, 0) * Math.random();
    const k = L.find(q => (s -= FOES[q].often) <= 0) || L[0];
    if (k === 'golem') golems++;
    out.push(k);
    left -= FOES[k].cost;
  }
  if (boss) out.splice(Math.min(3, out.length), 0, ...bossesAt(w));
  return out;
}
// host: at the start of every wave, before anybody comes back
function planWave() {
  const w = MS.rd, n = MS.ps.length, max = WARDSTONE.hp + WARDSTONE.each * (n - 1);
  if (w === 1 || !MS.siege) { const p = stoneSpot(); MS.siege = { c: [r2(p.x), r2(p.y), r2(p.z)], hp: 1 }; }
  const S = MS.siege;
  S.max = max;
  S.twist = w > 7 && !isBossWave(w) && Math.random() < .6 ? 1 + Math.floor(Math.random() * (TWISTS.length - 1)) : 0;
  S.r = riftSpots(riftsAt(w));
  SIEGE.queue = waveList(w, S.twist);
  SIEGE.left = SIEGE.queue.length;
  SIEGE.next = 0;
  SIEGE.count = 0;
}
function cleanSiege(q) {
  if (!q || typeof q !== 'object') return undefined;
  const at = p => Array.isArray(p) && p.length === 3 && p.every(n => Number.isFinite(n) && Math.abs(n) < 2000);
  if (!at(q.c)) return undefined;
  return { c: q.c.map(num), hp: num(q.hp), max: num(q.max), twist: clamp(Math.floor(num(q.twist)), 0, TWISTS.length - 1), r: (Array.isArray(q.r) ? q.r : []).filter(at).slice(0, 6).map(p => p.map(num)) };
}
function spawnFoe(k, at) {
  const F = FOES[k], w = MS.rd, X = TWISTS[MS.siege.twist] || {}, id = H.minId++, a = rnd(6.28), p = v3(at.x + Math.sin(a) * 1.3, at.y, at.z + Math.cos(a) * 1.3), K = F.boss ? Math.pow(siegeSize(), .8) * (bossesAt(w).length > 1 ? .7 : 1) : 1;
  const g = groundAt(p.x, p.z, p.y + 1.5, .1);
  if (g < at.y - 1) p.copy(at); else p.y = g;
  if (k === 'hawk') p.y += 5;
  const hp = Math.round(F.hp * FOE_GROWS.hp(w) * (X.hp || 1) * K), m = new Minion(id, F.unit, 1, p, Math.atan2(MS.siege.c[0] - p.x, MS.siege.c[2] - p.z), { hp, dmg: +(F.dmg * FOE_GROWS.dmg(w) * (X.dmg || 1)).toFixed(1), by: 0, u: 1e9, sp: F.sp });
  m.foe = F;
  m.quick = FOE_GROWS.spd(w) * (X.spd || 1) * (MS.ot ? 1.4 : 1);
  m.at = T + 1.2 + rnd(.6);
  minions.set(id, m);
  return m;
}
const callFoes = (k, n) => { for (let i = 0; i < n; i++) SIEGE.queue.unshift(k); };

// ---- host rules, every step of a fight
function siegeTick(E) {
  const C = SIEGE.stone, S = MS.siege;
  if (!C || C.dead) { siegeOver(E, false); return; }
  const L = [];
  for (const m of minions.values()) if (m.foe) L.push(m);
  if (SIEGE.queue.length && L.length < FOES_AT_ONCE && T > SIEGE.next) {
    // they come in handfuls: a few together, then a breath
    const boss = FOES[SIEGE.queue[0]].boss;
    spawnFoe(SIEGE.queue.shift(), SIEGE.rifts.length ? pick(SIEGE.rifts).p : W.bases[1]);
    SIEGE.count = (SIEGE.count || 0) + 1;
    SIEGE.next = T + (SIEGE.count % (3 + Math.floor(MS.rd / 4)) ? .35 : Math.max(1.6, 4.5 - .15 * MS.rd)) + (boss ? 1.5 : 0);
  }
  if (!L.length) SIEGE.next = Math.min(SIEGE.next, T + .6);   // nobody waits for the clock with an empty arena
  SIEGE.left = SIEGE.queue.length + [...minions.values()].filter(m => m.foe).length;
  SIEGE.open = SIEGE.queue.length > 0;
  if (!SIEGE.left) { siegeOver(E, true); return; }
  crowd(L);
  if (T > SIEGE.watch) { SIEGE.watch = T + 1; for (const m of L) unstick(m); }
  if (phLeft <= 0) {   // nobody can hide from the end of it
    MS.ot = 1;
    phLeft = 300;
    for (const m of L) m.quick *= 1.4;
    pushRoster();
    bcast('say', ['They grow impatient', 'Everything is faster now']);
  }
}
// creatures walking to the same place would end up inside each other
function crowd(L) {
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j], r = (a.r + b.r) * .85;
    let x = b.pos.x - a.pos.x, z = b.pos.z - a.pos.z;
    if (Math.abs(x) > r || Math.abs(z) > r || Math.abs(a.pos.y - b.pos.y) > 1.5) continue;
    let d = Math.hypot(x, z);
    if (d > r) continue;
    if (d < .01) { x = Math.sin(a.id); z = Math.cos(a.id); d = 1; }
    const k = (r - d) * .06 / d, wa = b.r / (a.r + b.r), wb = 1 - wa;
    a.pos.x -= x * k * wa; a.pos.z -= z * k * wa;
    b.pos.x += x * k * wb; b.pos.z += z * k * wb;
  }
}
// one that has gone nowhere and hit nobody for a while starts again from a rift, so no wave is left waiting for it
function unstick(m) {
  if (!m.was) { m.was = m.pos.clone(); m.wasT = T; return; }
  if (m.was.distanceTo(m.pos) > 1.2 || T - m.at < 4 || ['freeze', 'stun', 'float', 'laugh', 'blind'].some(n => has(m, n))) { m.was.copy(m.pos); m.wasT = T; return; }
  if (T - m.wasT < 7 || !SIEGE.rifts.length) return;
  m.pos.copy(pick(SIEGE.rifts).p);
  m.vel.set(0, 0, 0);
  m.path = null;
  m.was = null;
}
function siegeOver(E, held) {
  const S = MS.siege, w = MS.rd;
  if (held) {
    MS.win[0] = w;
    S.hp = Math.min(1, SIEGE.stone.hp / SIEGE.stone.maxHp + WARDSTONE.mend);
    const n = Math.min(WAVE_GOLD.most, WAVE_GOLD.base + WAVE_GOLD.more * w) + (isBossWave(w) ? WAVE_GOLD.boss : 0);
    for (const e of E) bcast('gold', [e.id, n, 'wave']);
  }
  MS.last = held ? 0 : 1;
  setPhase(!held || w >= goalN() ? 'over' : 'rend', 4.5);
}
// host: somebody hurt one of them, and one of them is gone
function foeHurt(u, by, si, real, leech) {
  if (!by || !isFoe(u)) return;
  const o = by.minion ? by.by : by.id, R = row(o);
  u.lastHit = { by: o, si, t: T };
  u.hitT = T;
  if (R) { R[9] += Math.round(real); H.stats = 1; }
  if (leech > 0 && body(by) && alive(by)) EV.hl([by.id, by.id, real * leech]);
}
function foeFell(m) {
  if (!isFoe(m) || MS.ph !== 'fight') return;
  const by = m.lastHit && T - m.lastHit.t < 8 ? m.lastHit.by : 0, R = row(by);
  if (R) { R[6]++; H.stats = 1; }
  const k = ents.get(by);   // whoever was helping gets an assist
  if (k && k.aid) for (const [id, t] of k.aid) { const r = id !== by && T - t < AIDED_FOR && row(id); if (r) r[8]++; }
  bcast('foedown', [by, r2(m.pos.x), r2(m.pos.y + m.h * .5), r2(m.pos.z), FOE_UNIT[m.kind].boss ? 1 : 0]);
}
SHAPE.foedown = span(0, 4);
FROM_HOST.add('foedown');
EV.foedown = d => {
  if (me && d[0] === me.id) ui.hitmark('kill');
  if (!d[4]) return;
  const p = v3(d[1], d[2], d[3]);
  for (let i = 0; i < 3; i++) shock(v3(p.x, p.y - 1, p.z), 5 + i * 4, '#ffd27a', .6 + i * .2);
  burst(p, 90, { spd: [3, 12], up: 6, life: [.8, 1.8], s0: .2, s1: .04, tile: 14, c: [1, .7, .3], hdr: 3, grav: 7, drag: 1 });
  shakeAt(p, .8, 60);
  ui.banner('Boss defeated', '', 2);
};
// every machine: the crystal was hit
function stoneHurt(u) {
  if (u.kind !== 'wardstone') return;
  const left = u.hp / u.maxHp, step = left < .25 ? 2 : left < .5 ? 1 : 0;
  if (step > SIEGE.low) { SIEGE.low = step; ui.banner('', step > 1 ? 'The ward is about to break' : 'The ward is half gone', 2); sfx('no', null, 1.4, .7); }
  else if (T - SIEGE.hurtT > 10) ui.banner('', 'The ward is under attack', 1.4);
  SIEGE.hurtT = T;
}
function stoneFell(m) {
  const p = v3(m.pos.x, m.pos.y + 2, m.pos.z);
  for (let i = 0; i < 4; i++) shock(m.pos, 5 + i * 5, '#4ac8ff', .5 + i * .2);
  burst(p, 120, { spd: [4, 15], up: 5, life: [.7, 1.8], s0: .3, s1: .06, tile: 5, c: [.4, .85, 1], hdr: 3, grav: 10, spin: 9 });
  flash(p, '#8fe6ff', 320, .9, 40);
  shakeAt(p, 1, 80);
  sfx('boom', p, 1.6, .7);
}

// ---- the rifts, and the crystal, on every machine
const RIFT_FRAG = `varying vec2 u;uniform float t;${RNOISE}
void main(){vec2 q=u*2.-1.;q.x*=1.25;float d=length(q);if(d>1.)discard;float a=atan(q.y,q.x)+d*5.-t*1.6;float n=fbm(vec2(cos(a),sin(a))*d*2.2+t*.15,999.);
float rim=smoothstep(.55,.95,d+n*.25)*smoothstep(1.,.9,d);vec3 c=mix(vec3(.03,0.,.05),vec3(.55,.05,.25),n*n*1.4)+vec3(1.,.18,.32)*rim*2.6;gl_FragColor=vec4(c,smoothstep(1.,.86,d));}`;
function makeRift(p, C) {
  const g = new THREE.Group(), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: WIND, nz: NZ }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: RIFT_FRAG });
  const door = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4.4), m);
  door.position.y = 2.1;
  door.renderOrder = 12;
  g.add(door, beam('#ff3a5a', .8, 18));
  g.position.copy(p);
  g.rotation.y = Math.atan2(C.x - p.x, C.z - p.z);
  scene.add(g);
  return { p, g };
}
function raiseSiege() {
  dropSiege();
  const S = MS.siege;
  if (!S) return;
  const C = v3(...S.c);
  SIEGE.rifts = S.r.map(q => makeRift(v3(...q), C));
  SIEGE.low = S.hp < .25 ? 2 : S.hp < .5 ? 1 : 0;
  SIEGE.hurtT = -99;
  if (!isHost()) return;
  const id = H.minId++, m = new Minion(id, 'wardstone', 0, C, 0, { hp: S.max, by: 0, dmg: 0, u: 1e9 });
  m.hp = Math.max(1, Math.round(S.max * S.hp));
  minions.set(id, m);
  SIEGE.stone = m;
}
function dropSiege() {
  for (const r of SIEGE.rifts) dropMesh(r.g);
  SIEGE.rifts = [];
  SIEGE.stone = null;
}
function stepSiege(dt) {
  if (!isMode('last')) return;
  if (!SIEGE.stone || !minions.has(SIEGE.stone.id)) { const m = [...minions.values()].find(q => q.kind === 'wardstone'); if (m) SIEGE.stone = m; else if (!isHost()) SIEGE.stone = null; }
  if (SIEGE.stone) SIEGE.stone.model.left = clamp(SIEGE.stone.hp / SIEGE.stone.maxHp, 0, 1);
  const open = MS.ph === 'count' || (MS.ph === 'fight' && SIEGE.open);
  for (const r of SIEGE.rifts) {
    const k = r.g.scale.x + ((open ? 1 : .001) - r.g.scale.x) * (1 - Math.exp(-3 * dt));
    r.g.scale.setScalar(Math.max(.001, k));
    r.g.visible = k > .02;
    if (k > .3 && Math.random() < dt * 20) P(r.p.x + rnd(-1.2, 1.2), r.p.y + rnd(.2, 4), r.p.z + rnd(-1.2, 1.2), 0, rnd(.5, 2), 0, .9, .14, .02, 14, [1, .2, .35], 1, { hdr: 2.6 });
  }
  for (const m of minions.values()) if (!m.name && isFoe(m)) m.name = FOE_UNIT[m.kind].n;
  bossBar();
}
// what is made ready while everybody shops: a few of each creature the next wave can have, and its boss
function readyFoes() {
  if (!['shop', 'lobby'].includes(MS.ph)) return false;
  const w = MS.ph === 'shop' ? MS.rd + 1 : 1, want = Object.keys(FOES).filter(k => FOES[k].from <= w).map(k => [FOES[k].unit, k === 'golem' ? 1 : 4]);
  if (isBossWave(w)) for (const k of bossesAt(w)) want.push([FOES[k].unit, 1]);
  want.push(['wardstone', 1]);
  for (const [unit, n] of want) {
    const col = unit === 'wardstone' ? FRIEND : ENEMY;
    if ((SPARE.get(spareKey(unit, col)) || []).length >= n) continue;
    const M = Object.assign(UNIT[unit].make(col), { col });
    keepModel(unit, M);
    prime(M.root);
    return true;
  }
  return false;
}

// ---- what is on the screen
function bossBar() {
  const L = MS.ph === 'fight' ? [...minions.values()].filter(isBoss) : [], box = $('bossBar');
  show('bossBar', L.length > 0);
  while (box.children.length < L.length) { const d = document.createElement('div'); d.append(document.createElement('b'), document.createElement('i')); box.append(d); }
  while (box.children.length > L.length) box.lastChild.remove();
  L.forEach((m, i) => { const d = box.children[i]; if (d.firstChild.textContent !== m.name) d.firstChild.textContent = m.name || ''; d.style.setProperty('--h', clamp(m.hp / m.maxHp, 0, 1).toFixed(3)); });
}
function siegeMarks(L) {
  const C = SIEGE.stone;
  if (C && (T - SIEGE.hurtT < 3 || me.pos.distanceTo(C.pos) > 16)) L.push([C.pos.x, C.pos.y + 5, C.pos.z, T - SIEGE.hurtT < 3 ? '#ff5a44' : '#6ad4ff', 'Ward']);
  if (SIEGE.riftU > T) for (const r of SIEGE.rifts) L.push([r.p.x, r.p.y + 4.6, r.p.z, '#ff5a78', 'Rift']);
  if (SIEGE.left < 4) for (const m of minions.values()) if (isFoe(m)) L.push([m.pos.x, m.pos.y + m.h + .8, m.pos.z, '#ff5a44', m.name || '']);
}
// ---- computer wizards stay by the crystal, and go for whoever is closest to it
function siegeGoal(e) {
  const C = SIEGE.stone;
  if (!C) return null;
  let b = null, bd = 30;
  for (const m of minions.values()) if (isFoe(m)) { const d = m.pos.distanceTo(C.pos) + (m.kind === 'leyhawk' ? 12 : 0); if (d < bd) { bd = d; b = m; } }
  if (b && b.pos.distanceTo(e.pos) > 9) return { p: b.pos, push: false };
  if (b) return null;
  if (T > (e.hillT || 0)) { e.hillT = T + rnd(2, 4); e.hillA = rnd(6.283); }
  return { p: v3(C.pos.x + Math.sin(e.hillA || 0) * 5, C.pos.y, C.pos.z + Math.cos(e.hillA || 0) * 5), push: false };
}
