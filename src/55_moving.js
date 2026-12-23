// ============================================================ MOVING PARTS AND STAGE HAZARDS
// Everything here is placed by the round clock (W.clk), which every player already shares. So lifts, blades and lava sit
// in the same place on every screen with nothing extra sent. Only the host decides who gets hurt.
const HAZ = ['Lava', 'Flame vent', 'Lightning', 'Falling rock', 'Spikes', 'Swinging blade', 'Energy beam', 'Crusher', 'Runaway train', 'Rolling boulder', 'Saw blade', 'Poison spores', 'Flood', 'Bombardment', 'Falling ice', 'Frost vent', 'Crystal burst'];
const hazCode = name => -2 - HAZ.indexOf(name), hazName = si => HAZ[-2 - si];
const cycleOf = (t, per, off = 0) => { const q = (t + off) / per, n = Math.floor(q); return [n, (q - n) * per]; };
const HOLD = (p, a, b) => ease3(clamp((p - a) / (b - a), 0, 1)), ease3 = k => k * k * (3 - 2 * k);
// back and forth between 0 and 1, resting at each end. rest: the share of the trip spent waiting
const shuttle = (t, per, off = 0, rest = .3) => { const p = cycleOf(t, per, off)[1] / per, r = rest / 2, g = .5 - r; return p < r ? 0 : p < .5 ? ease3((p - r) / g) : p < .5 + r ? 1 : 1 - ease3((p - .5 - r) / g); };

// ---- shared looks, made once an arena and freed with it
function partMat(name) {
  const M = MAPS[W.map]; if (W.mats[name]) return W.mats[name];
  const make = { stone: () => pbr('flag', M.stone), block: () => pbr('block', M.block), rock: () => pbr('rock', M.rock), marble: () => pbr('marble', M.marble), metal: () => pbr('metal', M.metal || '#b98a4a', { envMapIntensity: 1.3 }), plank: () => plankMat(M), wood: () => pbr('wood', '#fff'), glow: () => glowMat(M.glow || '#ffb04a'), gem: () => gemMat(M.gem || '#7ad0ff'), steel: () => pbr('metal', '#c9d2dc', { envMapIntensity: 1.6 }), cloth: () => pbr('cloth', M.cloth || '#8a3030', { side: THREE.DoubleSide }), hedge: () => pbr('cloth', '#22401a') };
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
function floorCarry(p) {
  const m = W.movers.length ? moverUnder(p) : null; if (m) { if (m.da) spinPoint(p, m.da, m.x - m.dx, m.z - m.dz); p.x += m.dx; p.y += m.dy; p.z += m.dz; return m; }
  const o = W.rotors.length ? rotorUnder(p) : null; if (o) spinPoint(p, o.da, o.cx, o.cz); return o;
}
// carries whoever stands on a moving floor, and lets them keep that speed when they jump off it
function ride(e) {
  const o = e.g ? floorCarry(e.pos) : null; if (o) { e.ridden = o; return; } const r = e.ridden; if (!r) return; e.ridden = null; if (e.g) return;
  if (r.at) { e.vel.x += r.vx; e.vel.z += r.vz; } else { e.vel.x += (e.pos.z - r.cz) * r.w; e.vel.z -= (e.pos.x - r.cx) * r.w; }
}
function stepMoving(dt) {
  if (!W.rotors.length && !W.movers.length && !W.haz.length && !W.flow.length) return;
  const was = W.clk; W.clk += dt; if (MS && MS.ph === 'fight') { const d = 1000 - phLeft - W.clk; W.clk += Math.abs(d) > .6 ? d : d * Math.min(1, dt * 2); } const s = W.clk - was, step = Math.abs(s) > .3 ? 0 : s;
  turnRotors(step); for (const m of W.movers) placeMover(m, W.clk, step);
}

// ---- simple moving pieces
// a lift between two heights
const lift = (K, x, z, y0, y1, w, d, per, off = 0, mat = 'marble') => mover(K, [[mat, 0, -.4, 0, w, .4, d], ['metal', 0, -.62, 0, w * .72, .24, d * .72, 0, 1], ['glow', w / 2 - .12, -.3, 0, .1, .12, d * .8, 0, 1], ['glow', -w / 2 + .12, -.3, 0, .1, .12, d * .8, 0, 1]], t => [x, lerp(y0, y1, shuttle(t, per, off)), z]);
// a platform that travels between two points
const ferry = (K, a, b, w, d, per, off = 0, mat = 'plank', items = []) => mover(K, [[mat, 0, -.45, 0, w, .45, d], ...items], t => { const k = shuttle(t, per, off, .34); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; });
// a floor tile that shakes, drops away and comes back
function crumble(K, x, y, z, w, d, per, off, mat = 'marble', gone = 5) {
  mover(K, [[mat, 0, -.5, 0, w, .5, d], ['glow', 0, -.56, 0, w * .6, .1, d * .6, 0, 1]], t => { const p = cycleOf(t, per, off)[1], L = per - gone - 1.6; if (p < L) return [x, y, z]; if (p < L + 1.6) { const s = .05 * Math.min(1, p - L); return [x + Math.sin(t * 47) * s, y - .06 * (p - L), z + Math.cos(t * 41) * s]; } const q = p - L - 1.6; if (q < gone - 1.6) return [x, y - Math.min(30, q * q * 14), z]; return [x, y - 9 * (1 - ease3((q - gone + 1.6) / 1.6)), z]; });
  haz({ code: 0, foot: () => false, hit: () => null, step: () => { }, bad: p => { if (cycleOf(W.clk, per, off)[1] < per - gone - 2.2 || Math.abs(p.x - x) > w / 2 + .2 || Math.abs(p.z - z) > d / 2 + .2 || Math.abs(p.y - y) > 1) return null; const n = nearNode(p); return n ? { x: n.x - p.x, z: n.z - p.z } : null; } });   // so computer wizards step off in time
}

// ---- hazards. Each has: hit(e) -> [damage, push x, y, z] or null (host only), step(dt) for its looks,
// bad(p) -> a direction away from it when p is, or soon will be, in danger (computer wizards), and foot(n): ground it threatens
const haz = h => { h.last = new Map(); h.every = h.every || .45; W.haz.push(h); return h; };
const bodyTop = e => e.pos.y + PH - duckBy(e) * 1.1;
const warnDisc = (r, col) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.6), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), g = new THREE.Group(), a = new THREE.Mesh(new THREE.CircleGeometry(r, 40).rotateX(-Math.PI / 2), m), b = new THREE.Mesh(new THREE.RingGeometry(r * .92, r, 48).rotateX(-Math.PI / 2), m.clone()); g.add(b, a); g.renderOrder = 6; W.root.add(g); g.set = (k, x, y, z) => { g.visible = k > 0; if (!g.visible) return; if (x !== undefined) g.position.set(x, y + .07, z); a.scale.setScalar(Math.max(.01, k)); a.material.opacity = .28 + .2 * Math.sin(T * 18) * k; b.material.opacity = .9; }; g.set(0); return g; };
const out2 = (p, x, z) => { const dx = p.x - x, dz = p.z - z; return Math.hypot(dx, dz) < .05 ? { x: 1, z: 0 } : { x: dx, z: dz }; };

// a grate in the floor that spits fire, frost, spores, crystal or spikes. look: 'fire' | 'frost' | 'gas' | 'spikes' | 'gem'
const JET = { fire: ['Flame vent', '#ff7a2e', 13, .4, 'fire_c'], frost: ['Frost vent', '#8fe0ff', 11, .4, 'ice_c'], gas: ['Poison spores', '#9be04a', 6, .5, 'nature_i'], spikes: ['Spikes', '#ff5a3a', 34, 1.2, 'blade_i'], gem: ['Crystal burst', '#c88aff', 32, 1.2, 'ice_i'] };
function jet(K, x, y, z, r, per, off = 0, look = 'fire', o = {}) {
  const [name, col, dmg, every, snd] = JET[look], warn = o.warn || 1.3, live = o.live || (look === 'gas' ? 4.5 : look === 'fire' || look === 'frost' ? 1.9 : 1.3), h = o.h || (look === 'gas' ? 2.6 : look === 'fire' || look === 'frost' ? 5 : 2), sharp = look === 'spikes' || look === 'gem';
  const disc = warnDisc(r, col); K.put('metal', new THREE.TorusGeometry(r, .09, 6, 40).rotateX(Math.PI / 2), x, y + .03, z); if (!sharp) for (let i = -2; i <= 2; i++) { const q = i * r * .36, L = 2 * Math.sqrt(r * r - q * q) * .95; K.put('metal', new THREE.BoxGeometry(L, .06, .1), x, y + .03, z + q); }
  let pk = null; if (sharp) { const parts = [], R = seeded(Math.round(x * 7 + z * 13 + 900)); for (let i = 0; i < 16; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * r * .88, s = h * (.65 + R() * .5), g = new THREE.ConeGeometry(look === 'gem' ? .26 : .13, s, look === 'gem' ? 5 : 8, 1); g.translate(0, s / 2, 0); if (look === 'gem') g.rotateZ((R() - .5) * .7); g.translate(Math.cos(a) * d, 0, Math.sin(a) * d); parts.push([look === 'gem' ? 'gem' : 'steel', g]); } pk = partGroup(parts); pk.position.set(x, y - h * 1.3, z); }
  let was = false; const near = p => Math.hypot(p.x - x, p.z - z) < r + .3 && p.y > y - .6 && p.y < y + h;
  haz({ code: hazCode(name), every, foot: near,
    hit: e => { const p = cycleOf(W.clk, per, off)[1]; if (p < warn || p > warn + live || !near(e.pos)) return null; return [dmg, 0, sharp ? 8 : look === 'gas' ? 0 : 3.5, 0]; },
    bad: p => cycleOf(W.clk, per, off)[1] < warn + live && near(p) ? out2(p, x, z) : null,
    step: dt => { const p = cycleOf(W.clk, per, off)[1], on = p > warn && p < warn + live; disc.set(p < warn ? p / warn : 0, x, y, z); if (pk) { const k = on ? Math.min(1, (p - warn) * 9) * clamp((warn + live - p) * 4, 0, 1) : 0; pk.visible = k > 0; pk.position.y = y - h * 1.3 * (1 - k); }
      const v = v3(x, y + .5, z); if (on && !was) { sfx(snd, v, 1.1, .85); if (!sharp) flash(v, col, 45, .7, 12); if (sharp) { shakeAt(v, .18, 16); debris(v, 5, 5, .13, '#8a7a68'); } } was = on; if (!on && p < warn && Math.random() < dt * 14) P(x + rnd(-r, r) * .6, y + .1, z + rnd(-r, r) * .6, 0, rnd(.6, 1.6), 0, .8, .09, .02, 14, colLin(col), .9, { hdr: 2 });
      if (!on || sharp) return; const n = dt * (Q ? 1 : .5), c = colLin(col); if (look === 'gas') { if (Math.random() < n * 26) P(x + rnd(-r, r) * .7, y + rnd(.2, 1.4), z + rnd(-r, r) * .7, rnd(-.3, .3), rnd(.1, .6), rnd(-.3, .3), rnd(1.4, 2.4), .8, 2, 2, c, .3, { add: .15, spin: rnd(-.4, .4), fin: .3 }); } else { for (let i = Math.floor(n * 60 + Math.random()); i > 0; i--) P(x + rnd(-r, r) * .45, y + .1, z + rnd(-r, r) * .45, rnd(-.6, .6), h * rnd(1.4, 2.4), rnd(-.6, .6), rnd(.4, .7), .75, look === 'fire' ? .2 : 1.3, look === 'fire' ? 3 : 2, c, look === 'fire' ? .8 : .4, { hdr: look === 'fire' ? 1.9 : 1, add: look === 'fire' ? 1 : .4, rot: rnd(-.3, .3) }); } } });
}

// things that come down out of the sky on a marked spot. o.pts: fixed spots, or o.area(n): which walkable ground may be hit
const SKYFALL = { bolt: ['Lightning', '#a9b8ff', 40, 2.6], rock: ['Falling rock', '#ff9a4a', 44, 2.6], bomb: ['Bombardment', '#ff6a3a', 42, 3.2], ice: ['Falling ice', '#a8e6ff', 38, 2.2] };
function skyfall(K, look, o) {
  const [name, col, dmg, r0] = SKYFALL[look], r = o.r || r0, n = o.n || 3, per = o.per || 7, warn = 1.7, slots = []; let spots = o.pts || null;
  // picked from ground with open sky above, well away from where teams appear
  const pickSpots = () => { const S = [...W.spawns[0], ...W.spawns[1], ...(W.bases[0] ? W.bases : [])]; spots = W.nodes.filter(q => q.e.length && (!o.area || o.area(q)) && groundAt(q.x, q.z, 60, .1) < q.y + .1 && !S.some(s => Math.hypot(s.x - q.x, s.z - q.z) < 11)).map(q => [q.x, q.y, q.z]); if (!spots.length) spots = [[0, 0, 0]]; };
  for (let i = 0; i < n; i++) { let g = null; if (look !== 'bolt') { const q = look === 'ice' ? new THREE.ConeGeometry(.5, 3.2, 7).rotateX(Math.PI) : look === 'bomb' ? new THREE.SphereGeometry(.55, 16, 12) : G.rock[i % 4].clone().scale(1.1, 1.1, 1.1); g = partGroup([[look === 'ice' ? 'gem' : look === 'bomb' ? 'metal' : 'rock', K.boxUV(plainGeo(q.clone()))]]); g.visible = false; } slots.push({ off: i * per / n + i * .37, disc: warnDisc(r, col), g, c: -1 }); }
  const where = (i, c) => { if (!spots) pickSpots(); return spots[Math.floor(seeded(c * 97 + i * 1013 + 5)() * spots.length)]; };
  haz({ code: hazCode(name), every: 1.5, foot: () => false,
    hit: e => { for (let i = 0; i < n; i++) { const [c, p] = cycleOf(W.clk, per, slots[i].off); if (p < warn || p > warn + .22) continue; const s = where(i, c), dx = e.pos.x - s[0], dz = e.pos.z - s[2], d = Math.hypot(dx, dz); if (d < r + .3 && Math.abs(e.pos.y - s[1]) < 2.4) { const k = 7 / (d || 1); return [dmg * (1 - .4 * d / r), dx * k, 7, dz * k]; } } return null; },
    bad: q => { for (let i = 0; i < n; i++) { const [c, p] = cycleOf(W.clk, per, slots[i].off); if (p > warn + .2) continue; const s = where(i, c); if (Math.hypot(q.x - s[0], q.z - s[2]) < r + .7 && Math.abs(q.y - s[1]) < 2.4) return out2(q, s[0], s[2]); } return null; },
    step: () => { slots.forEach((S, i) => { const [c, p] = cycleOf(W.clk, per, S.off), s = where(i, c); S.disc.set(p < warn ? p / warn : 0, ...s); if (S.g) { S.g.visible = p < warn && p > warn - 1; S.g.position.set(s[0] + (warn - p) * 5, s[1] + (warn - p) * 30, s[2]); S.g.rotation.set(look === 'rock' ? p * 5 : 0, p * 3, 0); if (S.g.visible && look !== 'ice') P(S.g.position.x, S.g.position.y, S.g.position.z, 0, 1, 0, .6, .8, .1, 3, EL.fire.l, .7, { hdr: 1.6 }); }
      if (p < warn || S.c === c) return; const late = p - warn > .4; S.c = c; if (late) return; const v = v3(s[0], s[1] + .4, s[2]); if (look === 'bolt') { lightning(v3(s[0] + rnd(-3, 3), s[1] + 26, s[2] + rnd(-3, 3)), v, col, .5, .35, .06); fxImpact('storm', v, 1.5, true); sfx('storm_i', v, 1.5); decal(v3(...s), r * .7, 'storm', 7); } else if (look === 'ice') { fxImpact('ice', v, 1.5, true); sfx('ice_i', v, 1.3); debris(v, 8, 6, .16, '#bfeaff'); } else { fxImpact(look === 'bomb' ? 'fire' : 'earth', v, 1.7, true); sfx('boom', v, .7); debris(v, 9, 7, .2, '#7a6450'); decal(v3(...s), r * .8, 'fire', 7); } flash(v, col, 110, .45, 20); shock(v3(...s), r * 1.3, col, .4); shakeAt(v, .35, 24); }); } });
}

// lava, water or acid, seen from above. flow: how fast it runs along z
const poolMat = (look, flow = 0) => new THREE.ShaderMaterial({ transparent: look > 0, depthWrite: look === 0, uniforms: { nz: NZ, t: WIND, k: { value: look }, fl: { value: flow }, sd: { value: new V3(...MAPS[W.map].sky.dir).normalize() } }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec3 w;uniform float t,k,fl;uniform vec3 sd;${RNOISE}void main(){vec2 z=(w.xz-vec2(0.,t*fl))*.16;float q=fbm(z+t*.05+fbm(z*1.7-t*.04,999.)*1.3,999.),v=pow(max(0.,1.-abs(2.*q-1.)),4.),h=smoothstep(.5,.75,fbm(z*.6-t*.03,999.));vec3 c;float a=1.;if(k<.5)c=mix(vec3(.1,.018,.01),vec3(2.2,.5,.05),clamp(v*.9+h*.8,0.,1.));else if(k<1.5){vec3 V=normalize(cameraPosition-w);float f=pow(1.-max(V.y,0.),3.);c=mix(vec3(.02,.14,.18),vec3(.55,.8,.85),f*.7)+vec3(.8,.95,1.)*smoothstep(.72,.95,v)*.5;a=.8;}else{c=mix(vec3(.08,.16,.02),vec3(.55,1.1,.12),clamp(v*.7+h*.5,0.,1.));a=.86;}gl_FragColor=vec4(c,a);}` });
// a pool that rises over low ground and drains again. kind: 'lava' | 'water' | 'acid'. o: x, z, w, d (or r for a round one)
const TIDE = { lava: ['Lava', '#ff6a1a', 15, 0], water: ['Flood', '#4ac8d8', 7, 1], acid: ['Poison spores', '#8fe04a', 11, 2] };
function tide(K, kind, o) {
  const [name, col, dmg, look] = TIDE[kind], { x = 0, z = 0, lo = -.6, hi, per, off = 0, hold = 7 } = o, warn = 4, rise = 3;
  const m = poolMat(look);
  const s = new THREE.Mesh((o.r ? new THREE.CircleGeometry(o.r, 72) : new THREE.PlaneGeometry(o.w, o.d)).rotateX(-Math.PI / 2), m); s.position.set(x, lo, z); s.renderOrder = 4; W.root.add(s);
  const over = p => o.r ? Math.hypot(p.x - x, p.z - z) < o.r : Math.abs(p.x - x) < o.w / 2 && Math.abs(p.z - z) < o.d / 2;
  const at = t => { const p = cycleOf(t, per, off)[1]; return p < warn ? lo : p < warn + rise ? lerp(lo, hi, ease3((p - warn) / rise)) : p < warn + rise + hold ? hi : lerp(hi, lo, ease3(clamp((p - warn - rise - hold) / rise, 0, 1))); };
  let bell = -1; const h = haz({ code: hazCode(name), every: .5, foot: () => false, tide: true, over, hi, level: at,
    soon: () => cycleOf(W.clk, per, off)[1] < warn + rise + hold + rise * .8,
    hit: e => over(e.pos) && e.pos.y < at(W.clk) - .12 ? [dmg, 0, look === 1 ? 0 : 11, 0] : null, bad: () => null,
    step: dt => { const [c, p] = cycleOf(W.clk, per, off), y = at(W.clk); s.position.y = y + Math.sin(T * 1.3) * .04; s.visible = y > lo + .02 || !!o.show; if (p < warn && bell !== c) { bell = c; if (me && !me.dead && MS && MS.ph === 'fight') { ui.banner('', o.say || 'The lava is rising. Get to higher ground', 2.4); sfx('horn', null, .5, .6); } } if (bell !== c) bell = c;
      if ((p < warn || s.visible) && Math.random() < dt * 40) { const a = rnd(6.283), q = Math.sqrt(Math.random()), px = x + (o.r ? Math.cos(a) * q * o.r : rnd(-.5, .5) * o.w), pz = z + (o.r ? Math.sin(a) * q * o.r : rnd(-.5, .5) * o.d); P(px, Math.max(y, 0) + .1, pz, 0, rnd(.8, 3), 0, rnd(.6, 1.3), .1, .03, 14, colLin(col), 1, { hdr: look === 1 ? 1 : 3 }); } } }); return h;
}

// a heavy blade on a long arm, swinging across a lane. yaw: the line it swings along
function pendulum(K, x, y, z, L, amp, per, yaw, off = 0, r = 1.7) {
  const parts = [['metal', new THREE.CylinderGeometry(.11, .11, L - r * .6, 8).translate(0, -(L - r * .6) / 2, 0)], ['metal', new THREE.SphereGeometry(.36, 14, 10)], ['steel', new THREE.CylinderGeometry(r, r, .16, 36, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2).translate(0, -L + .3, 0)], ['metal', new THREE.CylinderGeometry(r * .5, r * .5, .34, 24).rotateX(Math.PI / 2).translate(0, -L + .5, 0)]], g = partGroup(parts), ang = t => amp * Math.sin(t / per * Math.PI * 2 + off); g.position.set(x, y, z); g.rotation.order = 'YXZ'; const sx = Math.cos(yaw), sz = -Math.sin(yaw); let side = 0;
  const near = (p, t, R) => { const a = ang(t), q = Math.sin(a) * L, bx = x + sx * q, bz = z + sz * q, by = y - Math.cos(a) * L; const dx = p.x - bx, dz = p.z - bz, al = dx * sx + dz * sz, ac = -dx * sz + dz * sx; return Math.abs(al) < r + R && Math.abs(ac) < .4 + R && p.y < by + r && p.y + PH > by - r * .8; };
  haz({ code: hazCode('Swinging blade'), every: .9, foot: p => { const dx = p.x - x, dz = p.z - z; return Math.abs(-dx * sz + dz * sx) < .9 && Math.abs(dx * sx + dz * sz) < Math.sin(amp) * L + 1 && Math.abs(p.y - (y - L)) < 2.5; },
    hit: e => { if (!near(e.pos, W.clk, .42)) return null; const v = Math.sign(Math.cos(W.clk / per * Math.PI * 2 + off)); return [36, sx * v * 13, 6, sz * v * 13]; },
    bad: p => { for (const k of [0, .25, .5]) if (near(p, W.clk + k, .9)) { const d = -(p.x - x) * sz + (p.z - z) * sx, s = d < 0 ? -1 : 1; return { x: -sz * s, z: sx * s }; } return null; },
    step: () => { const a = ang(W.clk); g.rotation.set(0, yaw, a); const s = Math.sign(a); if (s !== side) { side = s; sfx('blade_c', v3(x, y - L, z), 1, .55); } } });
}

// beams that turn about a post. low ones are jumped, high ones are ducked under
function sweeper(K, x, y, z, ri, R, n, w, o = {}) {
  const col = o.col || '#ff5a3a', hgt = o.y ?? .55, m = new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(3) }), m2 = new THREE.MeshBasicMaterial({ color: new THREE.Color(col), transparent: true, opacity: .28, blending: THREE.AdditiveBlending, depthWrite: false }), g = new THREE.Group();
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832; for (const [q, mm] of [[.07, m], [.26, m2]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(q, q, R - ri, 10).rotateX(Math.PI / 2).translate(0, 0, (R + ri) / 2), mm); b.rotation.y = a; g.add(b); } const e = new THREE.Mesh(new THREE.OctahedronGeometry(.34), m); e.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); g.add(e); } g.position.set(x, y + hgt, z); W.root.add(g);
  const near = (e, t, pad) => { const dx = e.pos.x - x, dz = e.pos.z - z, d = Math.hypot(dx, dz); if (d < ri - .3 || d > R + .5 || e.pos.y > y + hgt + .12 || bodyTop(e) < y + hgt || e.pos.y < y - 2) return false; const a = Math.atan2(dx, dz) - w * t; for (let i = 0; i < n; i++) { const q = angDiff(i / n * 6.2832, a); if (Math.abs(q) < 1.5 && Math.abs(Math.sin(q) * d) < pad) return true; } return false; };
  haz({ code: hazCode('Energy beam'), every: .8, foot: () => false, beam: true, high: hgt > 1, near: (e, k) => near(e, W.clk + k, .8),
    hit: e => { if (!near(e, W.clk, .5)) return null; const dx = e.pos.x - x, dz = e.pos.z - z, d = Math.hypot(dx, dz) || 1, s = Math.sign(w); return [20, dz / d * 7 * s, 6, -dx / d * 7 * s]; }, bad: () => null, step: () => { g.rotation.y = w * W.clk; m2.opacity = .22 + .1 * Math.sin(T * 9); } });
}

// a piston that waits, drops hard, and lifts again
function crusher(K, x, z, w, d, top, per, off = 0, y = 0) {
  const H = 3, live = .3, warn = 1.3, disc = warnDisc(Math.min(w, d) / 2, '#ff5a3a'), k = t => { const p = cycleOf(t, per, off)[1]; return p < warn ? 1 : p < warn + live ? 1 - Math.pow((p - warn) / live, 2) : p < warn + 1.4 ? 0 : ease3(clamp((p - warn - 1.4) / 2.2, 0, 1)); };
  mover(K, [['metal', 0, 0, 0, w, H * .3, d], ['block', 0, H * .3, 0, w * .86, H * .7, d * .86], ['glow', 0, H * .3, 0, w * .92, .16, d * .92, 0, 1]], t => { const p = cycleOf(t, per, off)[1]; return [x + (p < warn ? Math.sin(t * 50) * .03 * p : 0), y + .02 + top * k(t), z]; }, [['metal', new THREE.CylinderGeometry(.34, .34, 14, 14).translate(0, H + 7, 0)]]);
  const on = p => Math.abs(p.x - x) < w / 2 + .35 && Math.abs(p.z - z) < d / 2 + .35 && p.y > y - .6 && p.y < y + top; let hitC = -1;
  haz({ code: hazCode('Crusher'), every: 1.5, foot: on, hit: e => { const p = cycleOf(W.clk, per, off)[1]; if (p < warn + live * .45 || p > warn + live + .12 || !on(e.pos)) return null; const v = out2(e.pos, x, z), L = Math.hypot(v.x, v.z); return [70, v.x / L * 12, 4, v.z / L * 12]; },
    bad: p => cycleOf(W.clk, per, off)[1] < warn + 1.6 && on(p) ? out2(p, x, z) : null,
    step: () => { const [c, p] = cycleOf(W.clk, per, off); disc.set(p < warn ? p / warn : 0, x, y, z); if (p > warn + live && hitC !== c) { hitC = c; if (p < warn + live + .4) { const v = v3(x, y + .2, z); sfx('earth_i', v, 1.3, .7); shakeAt(v, .4, 22); shock(v, w * .9, '#ffb27a', .4); burst(v, 16, { spd: [3, 7], flat: .15, life: [.4, .9], s0: .4, s1: 1.3, tile: 2, c: [.5, .42, .34], a: .4, add: 0, drag: 3, rad: w / 2 }); } } } });
}

// something heavy that follows a path. path(t) -> { x, y, z, yaw, vx, vz } or null while it is away. look builds its shape
function runner(name, path, half, dmg, look, spin) {
  const g = look, code = hazCode(name), near = (p, q, pad) => { const c = Math.cos(q.yaw), s = Math.sin(q.yaw), dx = p.x - q.x, dz = p.z - q.z, lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) < half[0] + pad && Math.abs(lz) < half[2] + pad && p.y < q.y + half[1] * 2 - .35 && p.y + PH > q.y; }; let snd = 0;
  haz({ code, every: 1.1, foot: () => false, hit: e => { const q = path(W.clk); if (!q || !near(e.pos, q, .35)) return null; const L = Math.hypot(q.vx, q.vz) || 1, sx = q.vz / L, sz = -q.vx / L, s = Math.sign((e.pos.x - q.x) * sx + (e.pos.z - q.z) * sz) || 1; return [dmg, q.vx / L * 9 + sx * s * 9, 8, q.vz / L * 9 + sz * s * 9]; },
    bad: p => { for (const k of [0, .35, .7, 1.05, 1.4]) { const q = path(W.clk + k); if (q && near(p, q, 1)) { const L = Math.hypot(q.vx, q.vz) || 1, sx = q.vz / L, sz = -q.vx / L, s = Math.sign((p.x - q.x) * sx + (p.z - q.z) * sz) || 1; return { x: sx * s, z: sz * s }; } } return null; },
    step: dt => { const q = path(W.clk); g.visible = !!q; if (!q) return; g.position.set(q.x, q.y, q.z); g.rotation.y = q.yaw; if (spin) spin(g, dt, q); if (T > snd) { snd = T + .4; sfx('land', v3(q.x, q.y, q.z), .9, .6); } } });
}
const boulder = (K, r, path) => { const g = new THREE.Group(), b = partGroup([['rock', K.boxUV(plainGeo(G.rock[1].clone().scale(r, r, r)))]]); W.root.remove(b); b.position.y = r; g.add(b); W.root.add(g); runner('Rolling boulder', path, [r * .9, r, r * .9], 48, g, (o, dt, q) => { b.rotation.x = W.clk * Math.hypot(q.vx, q.vz) / r; if (Math.random() < dt * 20) P(q.x + rnd(-r, r), q.y + .2, q.z + rnd(-r, r), 0, .6, 0, .9, .5, 1.4, 2, [.55, .45, .33], .35, { add: 0 }); }); };
// a saw that runs back and forth along a slot between two points
function saw(K, a, b, per, off = 0, r = 1.15) {
  const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz), sh = new THREE.Shape(), n = 22; for (let i = 0; i < n; i++) { const q = i / n * 6.2832, e = (i + .6) / n * 6.2832; sh.lineTo(Math.cos(q) * r, Math.sin(q) * r); sh.lineTo(Math.cos(e) * r * .84, Math.sin(e) * r * .84); }
  const g = new THREE.Group(), s = partGroup([['steel', new THREE.ExtrudeGeometry(sh, { depth: .1, bevelEnabled: false }).translate(0, 0, -.05).rotateY(Math.PI / 2)], ['metal', new THREE.CylinderGeometry(.3, .3, .3, 16).rotateZ(Math.PI / 2)]]); W.root.remove(s); g.add(s); W.root.add(g);
  K.put('metal', new THREE.BoxGeometry(.5, .05, L + r), (a[0] + b[0]) / 2, a[1] + .02, (a[2] + b[2]) / 2, yaw); const path = t => { const w = Math.PI * 2 / per, k = .5 - .5 * Math.cos(t * w + off), v = Math.sin(t * w + off) >= 0 ? 1 : -1; return { x: a[0] + dx * k, y: a[1], z: a[2] + dz * k, yaw, vx: dx / L * v, vz: dz / L * v }; };
  runner('Saw blade', path, [.28, r / 2, r], 34, g, (o, dt) => { s.rotation.x = W.clk * 14; s.position.y = r * .25; if (Math.random() < dt * 24) P(o.position.x, o.position.y + .1, o.position.z, rnd(-2, 2), rnd(2, 5), rnd(-2, 2), .4, .05, .01, 14, [1, .7, .3], 1, { hdr: 4, grav: 12 }); });
}

// ---- air and belts that push: added straight to whoever this machine moves
// a gust along (vx, vz) inside a box, on for part of each cycle
function gust(x, y, z, w, h, d, vx, vz, per, on, off = 0) {
  const k = t => { const p = cycleOf(t, per, off)[1]; return clamp(p / .8, 0, 1) * clamp((on - p) / .8, 0, 1); };
  W.flow.push((e, F) => { const p = e.pos; if (Math.abs(p.x - x) < w / 2 && Math.abs(p.z - z) < d / 2 && p.y > y - 1 && p.y < y + h) { const q = k(W.clk) * (e.duck && e.g ? .35 : 1); F.x += vx * q; F.z += vz * q; } });
  W.vis.push(dt => { const q = k(W.clk); if (q > .1 && Math.random() < dt * 70 * q) P(x + rnd(-.5, .5) * w, y + rnd(.2, h), z + rnd(-.5, .5) * d, vx * 4, rnd(-.3, .3), vz * 4, .6, .05, .05, 15, [.85, .92, 1], .5, { str: .05, add: .4 }); });
}
function belt(K, x, y, z, w, d, vx, vz) {
  const t = cvTex(64, 64, g => { g.fillStyle = '#3a3634'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#57504b'; g.fillRect(0, 0, 64, 10); g.strokeStyle = '#d9a24a'; g.lineWidth = 6; g.beginPath(); g.moveTo(14, 48); g.lineTo(32, 28); g.lineTo(50, 48); g.stroke(); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; const along = Math.abs(vz) > Math.abs(vx), L = along ? d : w, S = along ? w : d; t.repeat.set(Math.max(1, Math.round(S / 2)), Math.max(1, Math.round(L / 2)));
  const o = new THREE.Mesh(new THREE.PlaneGeometry(S, L).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: .8 })); o.rotation.y = along ? (vz > 0 ? Math.PI : 0) : vx > 0 ? -Math.PI / 2 : Math.PI / 2; o.position.set(x, y + .03, z); o.receiveShadow = true; W.root.add(o); const v = Math.hypot(vx, vz);
  W.vis.push(() => { t.offset.y = -(W.clk * v / 2) % 1; }); W.flow.push((e, F) => { const p = e.pos; if (e.g && Math.abs(p.y - y) < .3 && Math.abs(p.x - x) < w / 2 && Math.abs(p.z - z) < d / 2) { F.x += vx; F.z += vz; } });
}
// pulls toward a point, harder the nearer you are
function well(x, y, z, r, k) { W.flow.push((e, F) => { const dx = x - e.pos.x, dz = z - e.pos.z, d = Math.hypot(dx, dz); if (d < r && d > .4 && Math.abs(e.pos.y - y) < 4) { const q = k * (1 - d / r) / d; F.x += dx * q; F.z += dz * q; } }); }

function stepHazards(dt) { for (const h of W.haz) h.step(dt); for (const f of W.vis) f(dt); }
// host only: who is standing in something they should not be
function hazardTick(E) {
  for (const h of W.haz) for (const e of E) {
    if (e.dead || has(e, 'safe') || has(e, 'encase') || (h.last.get(e.id) || -9) > T - h.every) continue; const q = h.hit(e); if (!q) continue; h.last.set(e.id, T);
    const ab = e.shield > 0 && e.shieldU > T ? Math.min(e.shield, q[0]) : 0, a = q[0] - ab; e.shield -= ab; e.hp -= a; if (e.hp < .5) e.hp = 0;
    bcast('dmg', [e.id, 0, -1, Math.round(a), Math.round(ab), r2(q[1]), r2(q[2]), r2(q[3]), 0, 0, 0, Math.max(0, Math.round(e.hp)), 1]);
    if (e.hp <= 0) killEnt(e, { by: e.lastHit && T - e.lastHit.t < 7 ? e.lastHit.by : 0, si: h.code, t: T });   // knocked into it: whoever hit you last gets the kill
  }
}
// ---- how computer wizards treat all this
// paths go around dangerous ground when there is another way
function markHazards() { for (const n of W.nodes) if (W.haz.some(h => h.foot(n))) n.hz = true; for (const n of W.nodes) for (const e of n.e) if (W.nodes[e[0]].hz) e[1] += 6; }
// somewhere dry to run to while a pool is up, or null
function dryGoal(e) { for (const h of W.haz) if (h.tide && h.soon() && h.over(e.pos) && e.pos.y < h.hi + .2) { if (!h.dry) { const a = nearNode(W.spawns[0][0]), seen = new Set([a.i]), q = [a.i]; while (q.length) for (const [n] of W.nodes[q.pop()].e) if (!seen.has(n)) { seen.add(n); q.push(n); } h.dry = [...seen].map(i => W.nodes[i]).filter(n => n.y > h.hi + .3 && n.e.length > 2); } let b = null, bd = 1e9; for (const n of h.dry) { const d = Math.hypot(n.x - e.pos.x, n.z - e.pos.z) + (n.y - e.pos.y) * 1.8; if (d < bd) { bd = d; b = n; } } return b; } return null; }
const drowned = p => W.haz.some(h => h.tide && h.soon() && h.over(p) && p.y < h.hi);
function botDodge(e, mx, mz) {
  for (const h of W.haz) {
    if (h.beam) { if (h.near(e, .22)) { if (h.high) e.duck = true; else return [mx, mz, true]; } continue; }
    if (h.tide) { const p = e.pos, x = p.x + mx * 1.6, z = p.z + mz * 1.6; if ((mx || mz) && h.soon() && e.pos.y > h.level(W.clk) && h.over({ x, z }) && groundAt(x, z, p.y + STEP) < h.hi && !(h.over(p) && p.y < h.hi)) return [0, 0, false]; continue; }   // waits at the edge until it drains
    const p = e.pos, a = h.bad(p); if (a) { const L = Math.hypot(a.x, a.z) || 1, x = a.x / L, z = a.z / L; if (groundAt(p.x + x * 1.3, p.z + z * 1.3, p.y + 1) > p.y - W.drop) return [x, z, false]; return [-x, -z, false]; }
    if ((mx || mz) && e.g && h.bad(_n.set(p.x + mx * 1.4, p.y, p.z + mz * 1.4))) return [0, 0, false];
  } return null;
}
