// ============================================================ MOVING PARTS AND STAGE HAZARDS
// Everything here is placed by the round clock (W.clk), which every player already shares. So lifts, blades and lava sit
// in the same place on every screen with nothing extra sent. Only the host decides who gets hurt.
const HAZ = ['Lava', 'Flame vent', 'Lightning', 'Falling rock', 'Spikes', 'Swinging blade', 'Energy beam', 'Crusher', 'Runaway train', 'Rolling boulder', 'Saw blade', 'Poison spores', 'Flood', 'Bombardment', 'Falling ice', 'Frost vent', 'Crystal burst', 'Strong wind', 'Falling floor'];
// what the death card says about each one, so the next time is not a surprise
const HAZ_TIP = { 'Lava': 'Touching it burns. When it rises, climb.', 'Flame vent': 'The ring on the grate fills just before it fires.', 'Lightning': 'It strikes where the ring on the floor fills.', 'Falling rock': 'It lands where the ring on the floor fills.', 'Spikes': 'The ring fills just before they come up.', 'Swinging blade': 'Cross the taped lane once it has gone past.', 'Energy beam': 'Jump the low beams and crouch under the high ones.', 'Crusher': 'The taped square fills just before it drops.', 'Runaway train': 'The track lights up red before a train comes.', 'Rolling boulder': 'It never leaves the taped road.', 'Saw blade': 'It runs up and down the taped slot.', 'Poison spores': 'Stay off green ground until it clears.', 'Flood': 'Get to high ground when the horn sounds.', 'Bombardment': 'It lands where the ring on the floor fills.', 'Falling ice': 'It lands where the ring on the floor fills.', 'Frost vent': 'The ring on the grate fills just before it fires.', 'Crystal burst': 'The ring fills just before the crystals come up.', 'Strong wind': 'The arrows on the floor light up first. Crouch to hold your ground.', 'Falling floor': 'Cracked tiles glow and shake before they drop.' };
const hazCode = name => -2 - HAZ.indexOf(name), hazName = si => HAZ[-2 - si];
const cycleOf = (t, per, off = 0) => { const q = (t + off) / per, n = Math.floor(q); return [n, (q - n) * per]; };
const HOLD = (p, a, b) => ease3(clamp((p - a) / (b - a), 0, 1)), ease3 = k => k * k * (3 - 2 * k);
// back and forth between 0 and 1, resting at each end. rest: the share of the trip spent waiting
const shuttle = (t, per, off = 0, rest = .3) => { const p = cycleOf(t, per, off)[1] / per, r = rest / 2, g = .5 - r; return p < r ? 0 : p < .5 ? ease3((p - r) / g) : p < .5 + r ? 1 : 1 - ease3((p - .5 - r) / g); };

// ---- shared looks, made once an arena and freed with it
function partMat(name) {
  const M = MAPS[W.map]; if (W.mats[name]) return W.mats[name];
  const make = { stone: () => pbr('flag', M.stone), block: () => pbr('block', M.block), rock: () => pbr('rock', M.rock), marble: () => pbr('marble', M.marble), metal: () => borable(pbr('metal', M.metal || '#b98a4a', { envMapIntensity: 1.3 }), true), plank: () => plankMat(M), wood: () => pbr('wood', '#fff'), glow: () => glowMat(M.glow || '#ffb04a'), gem: () => gemMat(M.gem || '#7ad0ff'), steel: () => borable(pbr('metal', '#c9d2dc', { envMapIntensity: 1.6 }), true), cloth: () => pbr('cloth', M.cloth || '#8a3030', { side: THREE.DoubleSide }), hedge: () => pbr('cloth', '#22401a') };
  return W.mats[name] = make[name]();
}
const plankMat = M => { const m = pbr('wood', M.plank || '#ffffff'); m.color.multiplyScalar(1.9); return m; };
const glowMat = (c, k = 2.2) => new THREE.MeshStandardMaterial({ color: '#120a08', emissive: c, emissiveIntensity: k, roughness: .6 });
const gemMat = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .12, clearcoat: 1, flatShading: true, emissive: c, emissiveIntensity: .28, envMapIntensity: 1.6 });
const plainGeo = q => { q = q.index ? q.toNonIndexed() : q; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; };
// joins [material, geometry] pairs into one group, one mesh a material
function partGroup(parts) {
  const by = {}, g = new THREE.Group(); for (const [mat, q] of parts) (by[mat] || (by[mat] = [])).push(plainGeo(q));
  for (const k in by) { const o = new THREE.Mesh(mergeGeometries(by[k]), partMat(k)); o.castShadow = o.receiveShadow = true; g.add(o); } W.root.add(g); return g;
}

// ---- solid pieces that move and carry whoever stands on them
// items: [material, x, y, z, width, height, depth, turn, ghost], measured from the piece's own centre.
// at(t) gives where the centre is: [x, y, z, turn]. extra: more [material, geometry] pairs, for looks only
function mover(K, items, at, extra = []) {
  const parts = [...extra], cols = [];
  for (const [mat, x, y, z, w, h, d, yaw = 0, ghost] of items) { const g = K.boxUV(new RoundedBoxGeometry(w, h, d, 2, Math.min(.09, w / 4, h / 4, d / 4))); if (yaw) g.rotateY(yaw); g.translate(x, y + h / 2, z); parts.push([mat, g]); if (!ghost) cols.push({ c: boxCol(x, y, z, w, h, d, yaw), x, y, z, h, yaw }); }
  const m = { g: partGroup(parts), cols, at, x: 0, y: 0, z: 0, a: 0, dx: 0, dy: 0, dz: 0, da: 0, vx: 0, vz: 0 }; W.movers.push(m); W.rot.push(...cols.map(q => q.c)); placeMover(m, 0, 0); return m;
}
function placeMover(m, t, dt) {
  const [x, y, z, a = 0] = m.at(t); if (dt) { m.dx = x - m.x; m.dy = y - m.y; m.dz = z - m.z; m.da = angDiff(m.a, a); m.vx = m.dx / dt; m.vz = m.dz / dt; } else m.dx = m.dy = m.dz = m.da = m.vx = m.vz = 0;
  m.x = x; m.y = y; m.z = z; m.a = a; m.g.position.set(x, y, z); m.g.rotation.y = a; const c = Math.cos(a), n = Math.sin(a);
  for (const q of m.cols) { q.c.x = x + q.x * c + q.z * n; q.c.z = z + q.z * c - q.x * n; q.c.y0 = y + q.y; q.c.y1 = y + q.y + q.h; q.c.c = Math.cos(q.yaw + a); q.c.s = Math.sin(q.yaw + a); }
}
const moverUnder = p => { for (const m of W.movers) for (const q of m.cols) if (Math.abs(p.y - q.c.y1) < .6 && inside(q.c, p.x, p.z, .25)) return m; return null; };
// moves a point along with the floor it stands on, and says which floor that was
function floorCarry(p, walks) {
  if (TILES.length && !walks) { const up = surface(p, .55); if (up) return up; }
  const m = W.movers.length ? moverUnder(p) : null; if (m) { if (m.da) spinPoint(p, m.da, m.x - m.dx, m.z - m.dz); p.x += m.dx; p.y += m.dy; p.z += m.dz; return m; }
  const o = W.rotors.length ? rotorUnder(p) : null; if (o) spinPoint(p, o.da, o.cx, o.cz); return o;
}
// carries whoever stands on a moving floor, and lets them keep that speed when they jump off it. A flag never gets a ride on a sliding tile
function ride(e) {
  const o = e.g ? floorCarry(e.pos, true) : null; if (o) { if (o.tile && !o.tile.big && carrying(e)) { e.pos.x -= o.dx; e.pos.z -= o.dz; return; } e.ridden = o; return; } const r = e.ridden; if (!r) return; e.ridden = null; if (e.g) return;
  if (r.at) { e.vel.x += r.vx; e.vel.z += r.vz; } else { e.vel.x += (e.pos.z - r.cz) * r.w; e.vel.z -= (e.pos.x - r.cx) * r.w; }
}
function stepMoving(dt) {
  if (!W.rotors.length && !W.movers.length && !W.haz.length && !W.flow.length) return;
  const was = W.clk; W.clk += dt; if (MS && MS.ph === 'fight') { const d = 1000 - phLeft - W.clk; W.clk += Math.abs(d) > .6 ? d : d * Math.min(1, dt * 2); } const s = W.clk - was, step = Math.abs(s) > .3 ? 0 : s;
  if (ROOM.on && !(MS && MS.ph === 'fight')) return;   // out of sight, and nobody is standing on them
  turnRotors(step); for (const m of W.movers) placeMover(m, W.clk, step);
}

// ---- simple moving pieces
// a lift between two heights
const lift = (K, x, z, y0, y1, w, d, per, off = 0, mat = 'marble') => mover(K, [[mat, 0, -.4, 0, w, .4, d], ['metal', 0, -.62, 0, w * .72, .24, d * .72, 0, 1], ['glow', w / 2 - .12, -.3, 0, .1, .12, d * .8, 0, 1], ['glow', -w / 2 + .12, -.3, 0, .1, .12, d * .8, 0, 1]], t => [x, lerp(y0, y1, shuttle(t, per, off)), z]);
// a platform that travels between two points
const ferry = (K, a, b, w, d, per, off = 0, mat = 'plank', items = []) => mover(K, [[mat, 0, -.45, 0, w, .45, d], ...items], t => { const k = shuttle(t, per, off, .34); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; });
// a cracked floor tile that glows and shakes, drops away and comes back
const SHAKE = 2.2; let crackTex = null;
function crumble(K, x, y, z, w, d, per, off, mat = 'marble', gone = 5) {
  if (!crackTex) crackTex = cvTex(128, 128, g => { g.clearRect(0, 0, 128, 128); g.strokeStyle = '#fff'; const R = seeded(31); for (let i = 0; i < 9; i++) { let a = i / 9 * 6.283 + R() * .5, px = 64, py = 64; g.lineWidth = 4; g.beginPath(); g.moveTo(px, py); for (let k = 0; k < 6; k++) { a += (R() - .5) * 1.1; px += Math.cos(a) * 14; py += Math.sin(a) * 14; g.lineTo(px, py); } g.stroke(); } });
  const m = mover(K, [[mat, 0, -.5, 0, w, .5, d], ['glow', 0, -.56, 0, w * .6, .1, d * .6, 0, 1]], t => { const p = cycleOf(t, per, off)[1], L = per - gone - SHAKE; if (p < L) return [x, y, z]; if (p < L + SHAKE) { const s = .05 * Math.min(1, p - L); return [x + Math.sin(t * 47) * s, y - .06 * (p - L), z + Math.cos(t * 41) * s]; } const q = p - L - SHAKE; if (q < gone - 1.6) return [x, y - Math.min(30, q * q * 14), z]; return [x, y - 9 * (1 - ease3((q - gone + 1.6) / 1.6)), z]; });
  const lay = (q, c, op, h) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w - .16, d - .16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial(Object.assign({ color: c, transparent: true, opacity: op, depthWrite: false }, q))); o.position.y = h; m.g.add(o); return o.material; }, glow = lay({}, '#ff5a1e', 0, .025), crack = lay({ map: crackTex }, '#1c1210', .75, .035), cold = new THREE.Color('#1c1210'), hot = new THREE.Color('#ffd23a').multiplyScalar(1.8); let bell = -1;
  const phase = () => cycleOf(W.clk, per, off)[1] - (per - gone - SHAKE), over = (p, k) => Math.abs(p.x - x) < w / 2 + k && Math.abs(p.z - z) < d / 2 + k;   // phase: seconds since it began to shake
  haz({ code: hazCode('Falling floor'), foot: () => false, hit: () => null, note: e => phase() > SHAKE && over(e.pos, .3) && e.pos.y < y + .1 && e.pos.y > y - 9,
    tell: e => phase() > 0 && phase() < SHAKE && over(e.pos, .2) && Math.abs(e.pos.y - y) < 1 ? 'Get off this tile' : null,
    step: () => { const q = phase(), on = q > 0 && q < SHAKE, c = cycleOf(W.clk, per, off)[0]; glow.opacity = on ? .3 + .35 * q / SHAKE + .2 * Math.sin(T * 20) : 0; crack.color.copy(on ? hot : cold); if (on && bell !== c) { bell = c; sfx('earth_c', v3(x, y, z), 1.4, .6); } },
    bad: p => { if (cycleOf(W.clk, per, off)[1] < per - gone - SHAKE - .4 || Math.abs(p.x - x) > w / 2 + .2 || Math.abs(p.z - z) > d / 2 + .2 || Math.abs(p.y - y) > 1) return null; const n = nearNode(p); return n ? { x: n.x - p.x, z: n.z - p.z } : null; } });   // so computer wizards step off in time
}

// is f true at some moment in the next s seconds?
const soon = (s, f) => { for (let k = 0; k <= s; k += .06) if (f(k)) return true; return false; };
// ---- hazards. Each has: tell(e) -> what to do about it when it is about to hurt e (shown on that player's screen), hit(e) -> [damage, push x, y, z] or null (host only), step(dt) for its looks,
// bad(p) -> a direction away from it when p is, or soon will be, in danger (computer wizards), and foot(n): ground it threatens
const haz = h => { h.last = new Map(); h.every = h.every || .45; W.haz.push(h); return h; };
const bodyTop = e => e.pos.y + PH - duckBy(e) * 1.1;
// The shape on the floor that says "something is about to hit here". It fills from the middle, and what it covers is exactly
// what gets hit. A dark backing keeps it readable on pale stone as well as dark. d left out: a round one of radius w
function warnMark(col, w, d) {
  const g = new THREE.Group(), C = new THREE.Color(col).multiplyScalar(1.5), mat = (c, op) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide }), add = (q, m, y) => { const o = new THREE.Mesh(q.rotateX(-Math.PI / 2), m); o.position.y = y; g.add(o); return o; };
  const edge = d ? (() => { const s = new THREE.Shape(), h = new THREE.Path(), a = w / 2, b = d / 2, t = .2; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); h.moveTo(t - a, t - b); h.lineTo(t - a, b - t); h.lineTo(a - t, b - t); h.lineTo(a - t, t - b); s.holes.push(h); return new THREE.ShapeGeometry(s); })() : new THREE.RingGeometry(w - .2, w, 56), full = () => d ? new THREE.PlaneGeometry(w, d) : new THREE.CircleGeometry(w, 48);
  add(full(), mat('#140404', .5), .05); const fill = add(full(), mat(C, .5), .07), rim = add(edge, mat(C, 1), .08); g.renderOrder = 6; W.root.add(g);
  // k: 0 hides it, up to 1 when it is about to hit. live: it is hitting now
  g.set = (k, x, y, z, live) => { g.visible = k > 0; if (!g.visible) return; if (x !== undefined) g.position.set(x, y, z); fill.scale.set(Math.max(.01, k), 1, Math.max(.01, k)); fill.material.opacity = live ? .4 : .42 + .22 * Math.sin(T * (10 + 14 * k)); rim.material.opacity = live ? .8 : 1; }; g.set(0); return g;
}
const warnDisc = (r, col) => warnMark(col, r);
// ---- black and yellow tape round ground that is always dangerous, and arrows where the wind blows. Both are laid once the
// arena is finished, a piece at a time on whatever floor is there, so nothing hangs in the air
const tapeLine = (x0, z0, x1, z1, y) => W.tape.push([x0, z0, x1, z1, y]);
const tapeRing = (x, z, r, y) => { const n = Math.max(16, Math.round(r * 4)); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; tapeLine(x + Math.sin(a) * r, z + Math.cos(a) * r, x + Math.sin(b) * r, z + Math.cos(b) * r, y); } };
// a box w across and L long, turned so that its length runs along yaw
const tapeBox = (x, z, w, L, y, yaw = 0) => { const c = Math.cos(yaw), s = Math.sin(yaw), P4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const p = a * w / 2, q = b * L / 2; return [x + p * c + q * s, z - p * s + q * c]; }); P4.forEach((p, i) => { const q = P4[(i + 1) % 4]; tapeLine(p[0], p[1], q[0], q[1], y); }); };
function layTape() {
  const pos = [], col = [], Y = [.95, .66, .05], B = [.03, .025, .02]; let n = 0; for (const f of W.tape) if (typeof f === 'function') f();
  for (const t of W.tape) {
    if (typeof t === 'function') continue; const [x0, z0, x1, z1, y] = t, L = Math.hypot(x1 - x0, z1 - z0), k = Math.max(1, Math.round(L / .5)), ux = (x1 - x0) / L, uz = (z1 - z0) / L, s = L / k, h = .15;
    for (let i = 0; i < k; i++) { const m = (i + .5) * s, cx = x0 + ux * m, cz = z0 + uz * m, g = groundAt(cx, cz, y + .5, .02), c = n++ % 2 ? B : Y; if (Math.abs(g - y) > .46) continue; const pt = (a, b) => [cx + ux * a - uz * b, g + .04, cz + uz * a + ux * b], e = s / 2, q = [pt(-e - .1, -h), pt(e - .1, -h), pt(e + .1, h), pt(-e + .1, h)]; for (const v of [0, 1, 2, 0, 2, 3]) { pos.push(...q[v]); col.push(...c); } }
  }
  W.tape.length = 0; if (!pos.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); W.root.add(o);
}
const out2 = (p, x, z) => { const dx = p.x - x, dz = p.z - z; return Math.hypot(dx, dz) < .05 ? { x: 1, z: 0 } : { x: dx, z: dz }; };

// a grate in the floor that spits fire, frost, spores, crystal or spikes. look: 'fire' | 'frost' | 'gas' | 'spikes' | 'gem'
const JET = { fire: ['Flame vent', '#ff7a2e', 13, .4, 'fire_c'], frost: ['Frost vent', '#2ea8ff', 11, .4, 'ice_c'], gas: ['Poison spores', '#9be04a', 6, .5, 'nature_i'], spikes: ['Spikes', '#ff5a3a', 34, 1.2, 'blade_i'], gem: ['Crystal burst', '#c88aff', 32, 1.2, 'ice_i'] };
function jet(K, x, y, z, r, per, off = 0, look = 'fire', o = {}) {
  const [name, col, dmg, every, snd] = JET[look], warn = o.warn || 1.3, live = o.live || (look === 'gas' ? 4.5 : look === 'fire' || look === 'frost' ? 1.9 : 1.3), h = o.h || (look === 'gas' ? 2.6 : look === 'fire' || look === 'frost' ? 5 : 2), sharp = look === 'spikes' || look === 'gem';
  const disc = warnDisc(r, col); tapeRing(x, z, r + .22, y); K.put('metal', new THREE.TorusGeometry(r, .09, 6, 40).rotateX(Math.PI / 2), x, y + .03, z); if (!sharp) for (let i = -2; i <= 2; i++) { const q = i * r * .36, L = 2 * Math.sqrt(r * r - q * q) * .95; K.put('metal', new THREE.BoxGeometry(L, .06, .1), x, y + .03, z + q); }
  let pk = null; if (sharp) { const parts = [], R = seeded(Math.round(x * 7 + z * 13 + 900)); for (let i = 0; i < 16; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * r * .88, s = h * (.65 + R() * .5), g = new THREE.ConeGeometry(look === 'gem' ? .26 : .13, s, look === 'gem' ? 5 : 8, 1); g.translate(0, s / 2, 0); if (look === 'gem') g.rotateZ((R() - .5) * .7); g.translate(Math.cos(a) * d, 0, Math.sin(a) * d); parts.push([look === 'gem' ? 'gem' : 'steel', g]); } pk = partGroup(parts); pk.position.set(x, y - h * 1.3, z); }
  let was = false; const near = (p, k = .3) => Math.hypot(p.x - x, p.z - z) < r + k && p.y > y - .6 && p.y < y + h && groundAt(p.x, p.z, p.y + .3) < y + 1.7;   // a floor overhead shelters whoever is on it
  haz({ code: hazCode(name), every, foot: n => near(n),
    tell: e => cycleOf(W.clk, per, off)[1] < warn + live && near(e.pos) ? sharp ? 'Step out of the ring' : 'Step off the grate' : null,
    hit: e => { const p = cycleOf(W.clk, per, off)[1]; if (p < warn || p > warn + live || !near(e.pos, 0)) return null; return [dmg, 0, sharp ? 8 : look === 'gas' ? 0 : 3.5, 0]; },
    bad: p => cycleOf(W.clk, per, off)[1] < warn + live && near(p) ? out2(p, x, z) : null,
    step: dt => { const p = cycleOf(W.clk, per, off)[1], on = p > warn && p < warn + live; disc.set(p < warn ? p / warn : on ? 1 : 0, x, y, z, on); if (pk) { const k = on ? Math.min(1, (p - warn) * 9) * clamp((warn + live - p) * 4, 0, 1) : 0; pk.visible = k > 0; pk.position.y = y - h * 1.3 * (1 - k); }
      const v = v3(x, y + .5, z); if (on && !was) { sfx(snd, v, 1.1, .85); if (!sharp) flash(v, col, 45, .7, 12); if (sharp) { shakeAt(v, .18, 16); debris(v, 5, 5, .13, '#8a7a68'); } } was = on; if (!on && p < warn && Math.random() < dt * 14) P(x + rnd(-r, r) * .6, y + .1, z + rnd(-r, r) * .6, 0, rnd(.6, 1.6), 0, .8, .09, .02, 14, colLin(col), .9, { hdr: 2 });
      if (!on || sharp) return; const n = dt * (Q ? 1 : .5), c = colLin(col); if (look === 'gas') { if (Math.random() < n * 26) P(x + rnd(-r, r) * .7, y + rnd(.2, 1.4), z + rnd(-r, r) * .7, rnd(-.3, .3), rnd(.1, .6), rnd(-.3, .3), rnd(1.4, 2.4), .8, 2, 2, c, .3, { add: .15, spin: rnd(-.4, .4), fin: .3 }); } else { for (let i = Math.floor(n * 60 + Math.random()); i > 0; i--) P(x + rnd(-r, r) * .45, y + .1, z + rnd(-r, r) * .45, rnd(-.6, .6), h * rnd(1.4, 2.4), rnd(-.6, .6), rnd(.4, .7), .75, look === 'fire' ? .2 : 1.3, look === 'fire' ? 3 : 2, c, look === 'fire' ? .8 : .4, { hdr: look === 'fire' ? 1.9 : 1, add: look === 'fire' ? 1 : .4, rot: rnd(-.3, .3) }); } } });
}

// things that come down out of the sky on a marked spot. o.pts: fixed spots, or o.area(n): which walkable ground may be hit
const SKYFALL = { bolt: ['Lightning', '#5a5cff', 40, 2.6], rock: ['Falling rock', '#ff9a4a', 44, 2.6], bomb: ['Bombardment', '#ff6a3a', 42, 3.2], ice: ['Falling ice', '#2ea8ff', 38, 2.2] };
function skyfall(K, look, o) {
  const [name, col, dmg, r0] = SKYFALL[look], r = o.r || r0, n = o.n || 3, per = o.per || 7, warn = 1.7, slots = []; let spots = o.pts || null;
  // picked from ground with open sky above, well away from where teams appear
  const pickSpots = () => { const S = [...W.spawns[0], ...W.spawns[1], ...(W.bases[0] ? W.bases : [])]; spots = W.nodes.filter(q => q.e.length && (!o.area || o.area(q)) && groundAt(q.x, q.z, 60, .1) < q.y + .1 && !S.some(s => Math.hypot(s.x - q.x, s.z - q.z) < 11)).map(q => [q.x, q.y, q.z]); if (!spots.length) spots = [[0, 0, 0]]; };
  for (let i = 0; i < n; i++) { let g = null; if (look !== 'bolt') { const q = look === 'ice' ? new THREE.ConeGeometry(.5, 3.2, 7).rotateX(Math.PI) : look === 'bomb' ? new THREE.SphereGeometry(.55, 16, 12) : G.rock[i % 4].clone().scale(1.1, 1.1, 1.1); g = partGroup([[look === 'ice' ? 'gem' : look === 'bomb' ? 'metal' : 'rock', K.boxUV(plainGeo(q.clone()))]]); g.visible = false; } slots.push({ off: i * per / n + i * .37, disc: warnDisc(r, col), g, c: -1 }); }
  const where = (i, c) => { if (!spots) pickSpots(); return spots[Math.floor(seeded(c * 97 + i * 1013 + 5)() * spots.length)]; };
  const under = (q, k, t) => { for (let i = 0; i < n; i++) { const [c, p] = cycleOf(W.clk, per, slots[i].off); if (p > t) continue; const s = where(i, c); if (Math.hypot(q.x - s[0], q.z - s[2]) < r + k && Math.abs(q.y - s[1]) < 2.4) return s; } return null; };
  haz({ code: hazCode(name), every: 1.5, foot: () => false, tell: e => under(e.pos, .2, warn + .22) ? 'Get out of the ring' : null,
    hit: e => { for (let i = 0; i < n; i++) { const [c, p] = cycleOf(W.clk, per, slots[i].off); if (p < warn || p > warn + .22) continue; const s = where(i, c), dx = e.pos.x - s[0], dz = e.pos.z - s[2], d = Math.hypot(dx, dz); if (d < r && Math.abs(e.pos.y - s[1]) < 2.4) { const k = 7 / (d || 1); return [dmg * (1 - .4 * d / r), dx * k, 7, dz * k]; } } return null; },
    bad: q => { const s = under(q, .7, warn + .2); return s && out2(q, s[0], s[2]); },
    step: () => { slots.forEach((S, i) => { const [c, p] = cycleOf(W.clk, per, S.off), s = where(i, c); S.disc.set(p < warn ? p / warn : 0, ...s); if (S.g) { S.g.visible = p < warn && p > warn - 1; S.g.position.set(s[0] + (warn - p) * 5, s[1] + (warn - p) * 30, s[2]); S.g.rotation.set(look === 'rock' ? p * 5 : 0, p * 3, 0); if (S.g.visible && look !== 'ice') P(S.g.position.x, S.g.position.y, S.g.position.z, 0, 1, 0, .6, .8, .1, 3, EL.fire.l, .7, { hdr: 1.6 }); }
      if (p < warn || S.c === c) return; const late = p - warn > .4; S.c = c; if (late) return; const v = v3(s[0], s[1] + .4, s[2]); if (look === 'bolt') { lightning(v3(s[0] + rnd(-3, 3), s[1] + 26, s[2] + rnd(-3, 3)), v, col, .5, .35, .06); fxImpact('storm', v, 1.5, true); sfx('storm_i', v, 1.5); decal(v3(...s), r * .7, 'storm', 7); } else if (look === 'ice') { fxImpact('ice', v, 1.5, true); sfx('ice_i', v, 1.3); debris(v, 8, 6, .16, '#bfeaff'); } else { fxImpact(look === 'bomb' ? 'fire' : 'earth', v, 1.7, true); sfx('boom', v, .7); debris(v, 9, 7, .2, '#7a6450'); decal(v3(...s), r * .8, 'fire', 7); } flash(v, col, 110, .45, 20); shock(v3(...s), r * 1.3, col, .4); shakeAt(v, .35, 24); }); } });
}

// lava, water or acid, seen from above. flow: how fast it runs along z
const poolMat = (look, flow = 0) => new THREE.ShaderMaterial({ transparent: look > 0, depthWrite: look === 0, uniforms: { ...waterUniforms(), nz: NZ, t: WIND, k: { value: look }, fl: { value: flow }, sd: { value: new V3(...MAPS[W.map].sky.dir).normalize() } }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec3 w;uniform float t,k,fl;uniform vec3 sd;${RNOISE}${WATER_GLSL}void main(){vec2 z=(w.xz-vec2(0.,t*fl))*.16;float q=fbm(z+t*.05+fbm(z*1.7-t*.04,999.)*1.3,999.),v=pow(max(0.,1.-abs(2.*q-1.)),4.),h=smoothstep(.5,.75,fbm(z*.6-t*.03,999.));vec3 c;float a=1.;if(k<.5)c=mix(vec3(.1,.018,.01),vec3(2.2,.5,.05),clamp(v*.9+h*.8,0.,1.));else if(k<1.5){float foam=smoothstep(.74,.97,v)*.45;vec4 q2=water(w,vec2(0.,t*fl),t,.55,2.2,vec2(0.));c=q2.rgb+vec3(.8,.95,1.)*foam*.8;a=min(1.,q2.a+foam);}else{c=mix(vec3(.08,.16,.02),vec3(.55,1.1,.12),clamp(v*.7+h*.5,0.,1.));a=.86;}gl_FragColor=vec4(c,a);}` });
// a pool that rises over low ground and drains again. kind: 'lava' | 'water' | 'acid'. o: x, z, w, d (or r for a round one)
const TIDE = { lava: ['Lava', '#ff6a1a', 15, 0], water: ['Flood', '#4ac8d8', 7, 1], acid: ['Poison spores', '#8fe04a', 11, 2] };
function tide(K, kind, o) {
  const [name, col, dmg, look] = TIDE[kind], { x = 0, z = 0, lo = -.6, hi, per, off = 0, hold = 7 } = o, warn = 4, rise = 3;
  const m = poolMat(look);
  const s = new THREE.Mesh((o.r ? new THREE.CircleGeometry(o.r, 72) : new THREE.PlaneGeometry(o.w, o.d)).rotateX(-Math.PI / 2), m); s.position.set(x, lo, z); s.renderOrder = 4; W.root.add(s);
  if (kind === 'water') addPool({ x, z, hx: o.r || o.w / 2, hz: o.r || o.d / 2, r: o.r || 0, level: () => s.position.y, on: () => s.visible });
  const over = p => o.r ? Math.hypot(p.x - x, p.z - z) < o.r : Math.abs(p.x - x) < o.w / 2 && Math.abs(p.z - z) < o.d / 2;
  const at = t => { const p = cycleOf(t, per, off)[1]; return p < warn ? lo : p < warn + rise ? lerp(lo, hi, ease3((p - warn) / rise)) : p < warn + rise + hold ? hi : lerp(hi, lo, ease3(clamp((p - warn - rise - hold) / rise, 0, 1))); };
  let bell = -1; const h = haz({ code: hazCode(name), every: .5, foot: () => false, tide: true, over, hi, level: at,
    tell: e => { const p = cycleOf(W.clk, per, off)[1]; return !over(e.pos) || e.g && e.pos.y > Math.max(hi, lo) - .1 || e.pos.y > hi + .4 ? null : o.show ? 'Jump out' : p < warn + rise + hold ? 'Climb to higher ground' : null; },
    soon: () => cycleOf(W.clk, per, off)[1] < warn + rise + hold + rise * .8,
    hit: e => over(e.pos) && e.pos.y < at(W.clk) - .12 ? [dmg, 0, look === 1 ? 0 : 11, 0] : null, bad: () => null,
    step: dt => { const [c, p] = cycleOf(W.clk, per, off), y = at(W.clk); s.position.y = y + Math.sin(T * 1.3) * .04; s.visible = y > lo + .02 || !!o.show; if (p < warn && bell !== c) { bell = c; if (me && !me.dead && MS && MS.ph === 'fight') { ui.banner('', o.say || 'The lava is rising. Get to higher ground', 2.4); sfx('horn', null, .5, .6); } } if (bell !== c) bell = c;
      if ((p < warn || s.visible) && Math.random() < dt * 40) { const a = rnd(6.283), q = Math.sqrt(Math.random()), px = x + (o.r ? Math.cos(a) * q * o.r : rnd(-.5, .5) * o.w), pz = z + (o.r ? Math.sin(a) * q * o.r : rnd(-.5, .5) * o.d); P(px, Math.max(y, 0) + .1, pz, 0, rnd(.8, 3), 0, rnd(.6, 1.3), .1, .03, 14, colLin(col), 1, { hdr: look === 1 ? 1 : 3 }); } } }); return h;
}

// a heavy blade on a long arm, swinging across a lane. yaw: the line it swings along
function pendulum(K, x, y, z, L, amp, per, yaw, off = 0, r = 1.7) {
  const parts = [['metal', new THREE.CylinderGeometry(.11, .11, L - r * .6, 8).translate(0, -(L - r * .6) / 2, 0)], ['metal', new THREE.SphereGeometry(.36, 14, 10)], ['steel', new THREE.CylinderGeometry(r, r, .16, 36, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2).translate(0, -L + .3, 0)], ['metal', new THREE.CylinderGeometry(r * .5, r * .5, .34, 24).rotateX(Math.PI / 2).translate(0, -L + .5, 0)]], g = partGroup(parts), ang = t => amp * Math.sin(t / per * Math.PI * 2 + off); g.position.set(x, y, z); g.rotation.order = 'YXZ'; W.swings.push({ g, L, r, at: v3() }); const sx = Math.cos(yaw), sz = -Math.sin(yaw); let side = 0;
  const near = (p, t, R) => { const a = ang(t), q = Math.sin(a) * L, bx = x + sx * q, bz = z + sz * q, by = y - Math.cos(a) * L; const dx = p.x - bx, dz = p.z - bz, al = dx * sx + dz * sz, ac = -dx * sz + dz * sx; return Math.abs(al) < r + R && Math.abs(ac) < .4 + R && p.y < by + r && p.y + PH > by - r * .8; };
  // the taped lane is as long as the blade is low enough to touch somebody
  W.tape.push(() => { const gy = groundAt(x, z, y - L + .5, .02), a = Math.min(amp, Math.acos(clamp((y - gy - PH - r * .8) / L, 0, 1))); tapeBox(x, z, 1.7, 2 * (Math.sin(a) * L + r), gy, yaw + Math.PI / 2); });
  haz({ code: hazCode('Swinging blade'), every: .9, tell: e => soon(.9, k => near(e.pos, W.clk + k, .5)) ? 'Get out of its path' : null, foot: p => { const dx = p.x - x, dz = p.z - z; return Math.abs(-dx * sz + dz * sx) < .9 && Math.abs(dx * sx + dz * sz) < Math.sin(amp) * L + 1 && Math.abs(p.y - (y - L)) < 2.5; },
    hit: e => { if (!near(e.pos, W.clk, .42)) return null; const v = Math.sign(Math.cos(W.clk / per * Math.PI * 2 + off)); return [36, sx * v * 13, 6, sz * v * 13]; },
    bad: p => { for (const k of [0, .25, .5]) if (near(p, W.clk + k, .9)) { const d = -(p.x - x) * sz + (p.z - z) * sx, s = d < 0 ? -1 : 1; return { x: -sz * s, z: sx * s }; } return null; },
    step: () => { const a = ang(W.clk); g.rotation.set(0, yaw, a); const s = Math.sign(a); if (s !== side) { side = s; sfx('blade_c', v3(x, y - L, z), 1, .55); } } });
}

// beams that turn about a post. low ones are jumped, high ones are ducked under
// a beam that is white hot in the middle and keeps its colour toward the edges
function sweepMat(col) {
  return new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(col) }, t: WIND },
    vertexShader: 'varying vec3 n,v,p;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-q.xyz;p=position;gl_Position=projectionMatrix*q;}',
    fragmentShader: 'varying vec3 n,v,p;uniform vec3 c;uniform float t;void main(){float f=max(0.,dot(normalize(n),normalize(v)));f*=f;f*=.85+.15*sin(t*14.+(p.x+p.y+p.z)*5.);gl_FragColor=vec4(c*(.55+2.2*f)+vec3(1.,.75,.5)*pow(f,4.)*3.,1.);}' });
}
function sweeper(K, x, y, z, ri, R, n, w, o = {}) {
  const col = o.col || '#ff5a3a', hgt = o.y ?? .55, m = sweepMat(col), m2 = new THREE.MeshBasicMaterial({ color: new THREE.Color(col), transparent: true, opacity: .28, blending: THREE.AdditiveBlending, depthWrite: false }), g = new THREE.Group();
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832; for (const [q, mm] of [[.07, m], [.26, m2]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(q, q, R - ri, 10).rotateX(Math.PI / 2).translate(0, 0, (R + ri) / 2), mm); b.rotation.y = a; g.add(b); } const e = new THREE.Mesh(new THREE.SphereGeometry(.24, 18, 12), m); e.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); g.add(e); } g.position.set(x, y + hgt, z); W.root.add(g); if (hgt < 1) tapeRing(x, z, R + .3, y);
  const near = (e, t, pad) => { const dx = e.pos.x - x, dz = e.pos.z - z, d = Math.hypot(dx, dz); if (d < ri - .3 || d > R + .5 || e.pos.y > y + hgt + .12 || bodyTop(e) < y + hgt || e.pos.y < y - 2) return false; const a = Math.atan2(dx, dz) - w * t; for (let i = 0; i < n; i++) { const q = angDiff(i / n * 6.2832, a); if (Math.abs(q) < 1.5 && Math.abs(Math.sin(q) * d) < pad) return true; } return false; };
  haz({ code: hazCode('Energy beam'), every: .8, foot: () => false, beam: true, tell: e => soon(.6, k => near(e, W.clk + k, .6)) ? hgt > 1 ? 'Crouch under it' : 'Jump over it' : null, high: hgt > 1, near: (e, k) => near(e, W.clk + k, .8),
    hit: e => { if (!near(e, W.clk, .5)) return null; const dx = e.pos.x - x, dz = e.pos.z - z, d = Math.hypot(dx, dz) || 1, s = Math.sign(w); return [20, dz / d * 7 * s, 6, -dx / d * 7 * s]; }, bad: () => null, step: () => { g.rotation.y = w * W.clk; m2.opacity = .22 + .1 * Math.sin(T * 9); } });
}

// a piston that waits, drops hard, and lifts again
function crusher(K, x, z, w, d, top, per, off = 0, y = 0, rod = true) {
  const H = 3, live = .3, warn = 1.3, disc = warnMark('#ff5a3a', w, d), k = t => { const p = cycleOf(t, per, off)[1]; return p < warn ? 1 : p < warn + live ? 1 - Math.pow((p - warn) / live, 2) : p < warn + 1.4 ? 0 : ease3(clamp((p - warn - 1.4) / 2.2, 0, 1)); };
  mover(K, [['metal', 0, 0, 0, w, H * .3, d], ['block', 0, H * .3, 0, w * .86, H * .7, d * .86], ['glow', 0, H * .3, 0, w * .92, .16, d * .92, 0, 1]], t => { const p = cycleOf(t, per, off)[1]; return [x + (p < warn ? Math.sin(t * 50) * .03 * p : 0), y + .02 + top * k(t), z]; }, rod ? [['metal', new THREE.CylinderGeometry(.34, .34, 14, 14).translate(0, H + 7, 0)]] : []); tapeBox(x, z, w + .4, d + .4, y);
  const on = (p, k = .35) => Math.abs(p.x - x) < w / 2 + k && Math.abs(p.z - z) < d / 2 + k && p.y > y - .6 && p.y < y + 2.2; let hitC = -1;
  haz({ code: hazCode('Crusher'), every: 1.5, foot: n => on(n), tell: e => cycleOf(W.clk, per, off)[1] < warn + live + .15 && on(e.pos) ? 'Get out from under it' : null, hit: e => { const p = cycleOf(W.clk, per, off)[1]; if (p < warn + live * .45 || p > warn + live + .12 || !on(e.pos, .1)) return null; const v = out2(e.pos, x, z), L = Math.hypot(v.x, v.z); return [70, v.x / L * 12, 4, v.z / L * 12]; },
    bad: p => cycleOf(W.clk, per, off)[1] < warn + 1.6 && on(p) ? out2(p, x, z) : null,
    step: () => { const [c, p] = cycleOf(W.clk, per, off); disc.set(p < warn ? p / warn : 0, x, y, z); if (p > warn + live && hitC !== c) { hitC = c; if (p < warn + live + .4) { const v = v3(x, y + .2, z); sfx('earth_i', v, 1.3, .7); shakeAt(v, .4, 22); shock(v, w * .9, '#ffb27a', .4); burst(v, 16, { spd: [3, 7], flat: .15, life: [.4, .9], s0: .4, s1: 1.3, tile: 2, c: [.5, .42, .34], a: .4, add: 0, drag: 3, rad: w / 2 }); } } } });
}

// something heavy that follows a path. path(t) -> { x, y, z, yaw, vx, vz } or null while it is away. look builds its shape
function runner(name, path, half, dmg, look, spin, ahead = 1.5) {
  const g = look, code = hazCode(name), near = (p, q, pad) => { const c = Math.cos(q.yaw), s = Math.sin(q.yaw), dx = p.x - q.x, dz = p.z - q.z, lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) < half[0] + pad && Math.abs(lz) < half[2] + pad && p.y < q.y + half[1] * 2 - .35 && p.y + PH > q.y; }; let snd = 0;
  haz({ code, every: 1.1, foot: () => false, tell: e => soon(ahead, k => { const q = path(W.clk + k); return q && near(e.pos, q, .5); }) ? 'Get out of its way' : null, hit: e => { const q = path(W.clk); if (!q || !near(e.pos, q, .35)) return null; const L = Math.hypot(q.vx, q.vz) || 1, sx = q.vz / L, sz = -q.vx / L, s = Math.sign((e.pos.x - q.x) * sx + (e.pos.z - q.z) * sz) || 1; return [dmg, q.vx / L * 9 + sx * s * 9, 8, q.vz / L * 9 + sz * s * 9]; },
    bad: p => { for (const k of [0, .35, .7, 1.05, 1.4]) { const q = path(W.clk + k); if (q && near(p, q, 1)) { const L = Math.hypot(q.vx, q.vz) || 1, sx = q.vz / L, sz = -q.vx / L, s = Math.sign((p.x - q.x) * sx + (p.z - q.z) * sz) || 1; return { x: sx * s, z: sz * s }; } } return null; },
    step: dt => { const q = path(W.clk); g.visible = !!q; if (!q) return; g.position.set(q.x, q.y, q.z); g.rotation.y = q.yaw; if (spin) spin(g, dt, q); if (T > snd) { snd = T + .4; sfx('land', v3(q.x, q.y, q.z), .9, .6); } } });
}
const boulder = (K, r, path) => { const g = new THREE.Group(), b = partGroup([['rock', K.boxUV(plainGeo(G.rock[1].clone().scale(r, r, r)))]]); W.root.remove(b); b.position.y = r; g.add(b); W.root.add(g); runner('Rolling boulder', path, [r * .9, r, r * .9], 48, g, (o, dt, q) => { b.rotation.x = W.clk * Math.hypot(q.vx, q.vz) / r; if (Math.random() < dt * 20) P(q.x + rnd(-r, r), q.y + .2, q.z + rnd(-r, r), 0, .6, 0, .9, .5, 1.4, 2, [.55, .45, .33], .35, { add: 0 }); }); };
// a saw that runs back and forth along a slot between two points
function saw(K, a, b, per, off = 0, r = 1.15) {
  const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz), sh = new THREE.Shape(), n = 22; for (let i = 0; i < n; i++) { const q = i / n * 6.2832, e = (i + .6) / n * 6.2832; sh.lineTo(Math.cos(q) * r, Math.sin(q) * r); sh.lineTo(Math.cos(e) * r * .84, Math.sin(e) * r * .84); }
  const g = new THREE.Group(), s = partGroup([['steel', new THREE.ExtrudeGeometry(sh, { depth: .1, bevelEnabled: false }).translate(0, 0, -.05).rotateY(Math.PI / 2)], ['metal', new THREE.CylinderGeometry(.3, .3, .3, 16).rotateZ(Math.PI / 2)]]); W.root.remove(s); g.add(s); W.root.add(g);
  tapeBox((a[0] + b[0]) / 2, (a[2] + b[2]) / 2, 1.5, L + r * 2 + .4, a[1], yaw); K.put('metal', new THREE.BoxGeometry(.5, .05, L + r), (a[0] + b[0]) / 2, a[1] + .02, (a[2] + b[2]) / 2, yaw); const path = t => { const w = Math.PI * 2 / per, k = .5 - .5 * Math.cos(t * w + off), v = Math.sin(t * w + off) >= 0 ? 1 : -1; return { x: a[0] + dx * k, y: a[1], z: a[2] + dz * k, yaw, vx: dx / L * v, vz: dz / L * v }; };
  runner('Saw blade', path, [.28, r / 2, r], 34, g, (o, dt) => { s.rotation.x = W.clk * 14; s.position.y = r * .25; if (Math.random() < dt * 24) P(o.position.x, o.position.y + .1, o.position.z, rnd(-2, 2), rnd(2, 5), rnd(-2, 2), .4, .05, .01, 14, [1, .7, .3], 1, { hdr: 4, grav: 12 }); });
}

// ---- air and belts that push: added straight to whoever this machine moves
// a gust along (vx, vz) inside a box, on for part of each cycle
function gust(x, y, z, w, h, d, vx, vz, per, on, off = 0) {
  const k = t => { const p = cycleOf(t, per, off)[1]; return clamp(p / .8, 0, 1) * clamp((on - p) / .8, 0, 1); };
  if (on < per) {   // arrows on the floor show which way it blows. They flash for a moment before it does
    const m = new THREE.MeshBasicMaterial({ color: '#dff6ff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), V = Math.hypot(vx, vz), fx = vx / V, fz = vz / V, early = 1.8, inBox = p => Math.abs(p.x - x) < w / 2 && Math.abs(p.z - z) < d / 2 && p.y > y - 1 && p.y < y + h, before = () => cycleOf(W.clk, per, off)[1] > per - early, blow = new THREE.Color('#ffb31a').multiplyScalar(1.4), calm = new THREE.Color('#23404e'); let bell = false;
    W.tape.push(() => { const v = []; for (let i = x - w / 2 + 1.1; i < x + w / 2 - .6; i += 2.2) for (let j = z - d / 2 + 1.1; j < z + d / 2 - .6; j += 2.2) { const T6 = [[-.55, -.6], [-.2, -.6], [.35, 0], [-.55, -.6], [.35, 0], [0, 0], [0, 0], [.35, 0], [-.2, .6], [0, 0], [-.2, .6], [-.55, .6]].map(([a, b]) => [i + fx * a - fz * b, j + fz * a + fx * b]); if (T6.every(q => Math.abs(groundAt(q[0], q[1], y + .5, .02) - y) < .06)) for (const q of T6) v.push(q[0], y + .05, q[1]); } if (!v.length) return; const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); const o = new THREE.Mesh(q, m); o.renderOrder = 5; W.root.add(o); });
    haz({ code: hazCode('Strong wind'), foot: () => false, hit: () => null, bad: () => null, note: e => k(W.clk) > .2 && inBox(e.pos), tell: e => (before() || k(W.clk) > .1) && inBox(e.pos) && !(e.duck && e.g) ? 'Crouch to hold your ground' : null,
      step: () => { const b = before(), q = k(W.clk); m.color.copy(b || q > .1 ? blow : calm); m.opacity = b ? .55 + .4 * Math.sin(T * 16) : Math.max(.5, q * .9); if (b && !bell) sfx('water_c', v3(x, y + 1, z), 1.6, .45); bell = b; } });
  }
  W.flow.push((e, F) => { const p = e.pos; if (Math.abs(p.x - x) < w / 2 && Math.abs(p.z - z) < d / 2 && p.y > y - 1 && p.y < y + h) { const q = k(W.clk) * (e.duck && e.g ? .35 : 1); F.x += vx * q; F.z += vz * q; } });
  W.vis.push(dt => { const q = k(W.clk); if (q > .1 && Math.random() < dt * 70 * q) P(x + rnd(-.5, .5) * w, y + rnd(.2, h), z + rnd(-.5, .5) * d, vx * 4, rnd(-.3, .3), vz * 4, .6, .05, .05, 15, [.85, .92, 1], .5, { str: .05, add: .4 }); });
}
function belt(K, x, y, z, w, d, vx, vz) {
  const t = cvTex(64, 64, g => { g.fillStyle = '#3a3634'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#57504b'; g.fillRect(0, 0, 64, 10); g.strokeStyle = '#d9a24a'; g.lineWidth = 6; g.beginPath(); g.moveTo(14, 48); g.lineTo(32, 28); g.lineTo(50, 48); g.stroke(); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; const along = Math.abs(vz) > Math.abs(vx), L = along ? d : w, S = along ? w : d; t.repeat.set(Math.max(1, Math.round(S / 2)), Math.max(1, Math.round(L / 2)));
  const o = new THREE.Mesh(new THREE.PlaneGeometry(S, L).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: .8 })); o.rotation.y = along ? (vz > 0 ? Math.PI : 0) : vx > 0 ? -Math.PI / 2 : Math.PI / 2; o.position.set(x, y + .03, z); o.receiveShadow = true; W.root.add(o); const v = Math.hypot(vx, vz);
  W.vis.push(() => { t.offset.y = -(W.clk * v / 2) % 1; }); W.flow.push((e, F) => { const p = e.pos; if (e.g && Math.abs(p.y - y) < .3 && Math.abs(p.x - x) < w / 2 && Math.abs(p.z - z) < d / 2) { F.x += vx; F.z += vz; } });
}
// pulls toward a point, harder the nearer you are
function well(x, y, z, r, k) {
  W.vis.push(dt => { if (Math.random() > dt * 60) return; const a = rnd(6.283), q = r * rnd(.55, 1), px = x + Math.sin(a) * q, pz = z + Math.cos(a) * q, g = groundAt(px, pz, y + 1.5), s = rnd(3, 5); if (g > -5) P(px, g + .25, pz, -Math.sin(a) * s + Math.cos(a) * 1.4, .05, -Math.cos(a) * s - Math.sin(a) * 1.4, 1, .07, .03, 15, colLin(MAPS[W.map].glow || '#c88aff'), .8, { str: .09, add: .7, hdr: 1.6 }); });   // streaks running inward, so the pull can be seen
  W.flow.push((e, F) => { const dx = x - e.pos.x, dz = z - e.pos.z, d = Math.hypot(dx, dz); if (d < r && d > .4 && Math.abs(e.pos.y - y) < 4) { const q = k * (1 - d / r) / d; F.x += dx * q; F.z += dz * q; } }); }

function stepHazards(dt) { for (const h of W.haz) h.step(dt); for (const f of W.vis) f(dt); }
// host only: who is standing in something they should not be
function hazardTick(E) {
  for (const e of E) if (e.arena && e.g && T - e.arena.t > .35) e.arena = null;   // back on their feet: whatever pushed them no longer counts
  for (const h of W.haz) for (const e of E) {
    if (h.note && !e.dead && h.note(e)) e.arena = { code: h.code, t: T };
    if (e.dead || has(e, 'safe') || has(e, 'encase') || has(e, 'puzzled') || (h.last.get(e.id) || -9) > T - h.every) continue; const q = h.hit(e); if (!q) continue; h.last.set(e.id, T); if (q[1] || q[3]) e.arena = { code: h.code, t: T };
    const ab = e.shield > 0 && e.shieldU > T ? Math.min(e.shield, q[0]) : 0, a = q[0] - ab; e.shield -= ab; e.hp -= a; if (e.hp < .5) e.hp = 0; if (e.hp <= 0) spared(e);
    bcast('dmg', [e.id, 0, h.code, Math.round(a), Math.round(ab), r2(q[1]), r2(q[2]), r2(q[3]), 0, 0, 0, Math.max(0, Math.round(e.hp)), 1]);
    if (e.hp <= 0) killEnt(e, { by: e.lastHit && T - e.lastHit.t < 7 ? e.lastHit.by : 0, si: h.code, t: T });   // knocked into it: whoever hit you last gets the kill
  }
}
// somebody fell: was it a wizard who knocked them off, or the arena? Whichever came last names the death, and a wizard who hit them just before still gets the kill
function fellTo(e) { const p = e.lastHit && T - e.lastHit.t < 7 ? e.lastHit : null, a = e.arena && T - e.arena.t < 4 ? e.arena : null; return a && (!p || a.t >= p.t) ? { by: p ? p.by : 0, si: a.code, t: T } : p; }
// what is about to hurt this wizard, in words, or null
function hazTell(e) { for (const h of W.haz) { const t = h.tell && h.tell(e); if (t) return [hazName(h.code), t]; } return null; }
// ---- how computer wizards treat all this
// paths go around dangerous ground when there is another way
function markHazards() { for (const n of W.nodes) if (W.haz.some(h => h.foot(n))) n.hz = true; for (const n of W.nodes) for (const e of n.e) if (W.nodes[e[0]].hz) e[1] += 6; }
// somewhere dry to run to while a pool is up, or null
function dryGoal(e) { for (const h of W.haz) if (h.tide && h.soon() && h.over(e.pos) && e.pos.y < h.hi + .2) { if (!h.dry) { const a = nearNode(W.out || W.spawns[0][0]), seen = new Set([a.i]), q = [a.i]; while (q.length) for (const [n] of W.nodes[q.pop()].e) if (!seen.has(n)) { seen.add(n); q.push(n); } h.dry = [...seen].map(i => W.nodes[i]).filter(n => n.y > h.hi + .3 && n.e.length > 2); } let b = null, bd = 1e9; for (const n of h.dry) { const d = Math.hypot(n.x - e.pos.x, n.z - e.pos.z) + (n.y - e.pos.y) * 1.8; if (d < bd) { bd = d; b = n; } } return b; } return null; }
const drowned = p => W.haz.some(h => h.tide && h.soon() && h.over(p) && p.y < h.hi);
function botDodge(e, mx, mz) {
  for (const h of W.haz) {
    if (h.beam) { if (h.near(e, .22)) { if (h.high) e.duck = true; else return [mx, mz, true]; } continue; }
    if (h.tide) { const p = e.pos, x = p.x + mx * 1.6, z = p.z + mz * 1.6; if ((mx || mz) && h.soon() && e.pos.y > h.level(W.clk) && h.over({ x, z }) && groundAt(x, z, p.y + STEP) < h.hi && !(h.over(p) && p.y < h.hi)) return [0, 0, false]; continue; }   // waits at the edge until it drains
    const p = e.pos, a = h.bad(p); if (a) { const L = Math.hypot(a.x, a.z) || 1, x = a.x / L, z = a.z / L; if (groundAt(p.x + x * 1.3, p.z + z * 1.3, p.y + 1) > p.y - W.drop) return [x, z, false]; return [-x, -z, false]; }
    if ((mx || mz) && e.g && h.bad(_n.set(p.x + mx * 1.4, p.y, p.z + mz * 1.4))) return [0, 0, false];
  } return null;
}
