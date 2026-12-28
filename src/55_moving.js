// ============================================================ MOVING PARTS
// Everything here is placed by the round clock (W.clk), which every player already shares. So lifts and ferries sit
// in the same place on every screen with nothing extra sent. Nothing here hurts anyone.
const cycleOf = (t, per, off = 0) => { const q = (t + off) / per, n = Math.floor(q); return [n, (q - n) * per]; };
const HOLD = (p, a, b) => ease3(clamp((p - a) / (b - a), 0, 1)), ease3 = k => k * k * (3 - 2 * k);
// back and forth between 0 and 1, resting at each end. rest: the share of the trip spent waiting
const shuttle = (t, per, off = 0, rest = .3) => { const p = cycleOf(t, per, off)[1] / per, r = rest / 2, g = .5 - r; return p < r ? 0 : p < .5 ? ease3((p - r) / g) : p < .5 + r ? 1 : 1 - ease3((p - .5 - r) / g); };

// ---- shared looks, made once an arena and freed with it
function partMat(name) {
  const M = MAPS[W.map]; if (W.mats[name]) return W.mats[name];
  const make = { stone: () => pbr(M.ground || 'flag', M.stone), bark: () => pbr('bark', M.bark || '#b09878'), block: () => pbr('block', M.block), rock: () => pbr('rock', M.rock), marble: () => pbr('marble', M.marble), metal: () => borable(pbr('metal', M.metal || '#b98a4a', { envMapIntensity: 1.3 }), true), plank: () => plankMat(M), wood: () => pbr('wood', '#fff'), glow: () => glowMat(M.glow || '#ffb04a'), gem: () => gemMat(M.gem || '#7ad0ff'), steel: () => borable(pbr('metal', '#c9d2dc', { envMapIntensity: 1.6 }), true), cloth: () => pbr('cloth', M.cloth || '#8a3030', { side: THREE.DoubleSide }), hedge: () => pbr('cloth', '#22401a') };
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
  if (TILES.length && !walks) { const up = tileSurface(p, .55); if (up) return up; }
  const m = W.movers.length ? moverUnder(p) : null; if (m) { if (m.da) spinPoint(p, m.da, m.x - m.dx, m.z - m.dz); p.x += m.dx; p.y += m.dy; p.z += m.dz; return m; }
  const o = W.rotors.length ? rotorUnder(p) : null; if (o) spinPoint(p, o.da, o.cx, o.cz); return o;
}
// carries whoever stands on a moving floor, and lets them keep that speed when they jump off it. A flag never gets a ride on a sliding tile
function ride(e) {
  const o = e.g ? floorCarry(e.pos, true) : null; if (o) { if (o.tile && !o.tile.big && carrying(e)) { e.pos.x -= o.dx; e.pos.z -= o.dz; return; } e.ridden = o; return; } const r = e.ridden; if (!r) return; e.ridden = null; if (e.g) return;
  if (r.at) { e.vel.x += r.vx; e.vel.z += r.vz; } else { e.vel.x += (e.pos.z - r.cz) * r.w; e.vel.z -= (e.pos.x - r.cx) * r.w; }
}
function stepMoving(dt) {
  if (!W.rotors.length && !W.movers.length && !W.flow.length) return;
  const was = W.clk; W.clk += dt; if (MS && MS.ph === 'fight') { const d = 1000 - phLeft - W.clk; W.clk += Math.abs(d) > .6 ? d : d * Math.min(1, dt * 2); } const s = W.clk - was, step = Math.abs(s) > .3 ? 0 : s;
  if (ROOM.on && !(MS && MS.ph === 'fight')) return;   // out of sight, and nobody is standing on them
  turnRotors(step); for (const m of W.movers) placeMover(m, W.clk, step);
}

// ---- simple moving pieces
// a lift between two heights
const lift = (K, x, z, y0, y1, w, d, per, off = 0, mat = 'marble') => mover(K, [[mat, 0, -.4, 0, w, .4, d], ['metal', 0, -.62, 0, w * .72, .24, d * .72, 0, 1], ['glow', w / 2 - .12, -.3, 0, .1, .12, d * .8, 0, 1], ['glow', -w / 2 + .12, -.3, 0, .1, .12, d * .8, 0, 1]], t => [x, lerp(y0, y1, shuttle(t, per, off)), z]);
// a platform that travels between two points
const ferry = (K, a, b, w, d, per, off = 0, mat = 'plank', items = []) => mover(K, [[mat, 0, -.45, 0, w, .45, d], ...items], t => { const k = shuttle(t, per, off, .34); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; });
// lava, water or acid, seen from above. flow: how fast it runs along z
const poolMat = (look, flow = 0) => new THREE.ShaderMaterial({ transparent: look > 0, depthWrite: look === 0, uniforms: { ...waterUniforms(), nz: NZ, t: WIND, k: { value: look }, fl: { value: flow }, sd: { value: new V3(...MAPS[W.map].sky.dir).normalize() } }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `varying vec3 w;uniform float t,k,fl;uniform vec3 sd;${RNOISE}${WATER_GLSL}void main(){vec2 z=(w.xz-vec2(0.,t*fl))*.16;float q=fbm(z+t*.05+fbm(z*1.7-t*.04,999.)*1.3,999.),v=pow(max(0.,1.-abs(2.*q-1.)),4.),h=smoothstep(.5,.75,fbm(z*.6-t*.03,999.));vec3 c;float a=1.;if(k<.5)c=mix(vec3(.1,.018,.01),vec3(2.2,.5,.05),clamp(v*.9+h*.8,0.,1.));else if(k<1.5){float foam=smoothstep(.74,.97,v)*.45;vec4 q2=water(w,vec2(0.,t*fl),t,.55,2.2,vec2(0.));c=q2.rgb+vec3(.8,.95,1.)*foam*.8;a=min(1.,q2.a+foam);}else{c=mix(vec3(.08,.16,.02),vec3(.55,1.1,.12),clamp(v*.7+h*.5,0.,1.));a=.86;}gl_FragColor=vec4(c,a);}` });
// ---- water and belts that push: added straight to whoever this machine moves
// running water inside a box, along (vx, vz). Crouching holds your ground
function current(x, y, z, w, h, d, vx, vz) {
  W.flow.push((e, F) => { const p = e.pos; if (Math.abs(p.x - x) < w / 2 && Math.abs(p.z - z) < d / 2 && p.y > y - 1 && p.y < y + h) { const q = e.duck && e.g ? .35 : 1; F.x += vx * q; F.z += vz * q; } });
  W.vis.push(dt => { if (Math.random() < dt * 70) P(x + rnd(-.5, .5) * w, y + rnd(.2, h), z + rnd(-.5, .5) * d, vx * 4, rnd(-.3, .3), vz * 4, .6, .05, .05, 15, [.85, .92, 1], .5, { str: .05, add: .4 }); });
}
function belt(K, x, y, z, w, d, vx, vz) {
  const t = cvTex(64, 64, g => { g.fillStyle = '#3a3634'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#57504b'; g.fillRect(0, 0, 64, 10); g.strokeStyle = '#d9a24a'; g.lineWidth = 6; g.beginPath(); g.moveTo(14, 48); g.lineTo(32, 28); g.lineTo(50, 48); g.stroke(); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; const along = Math.abs(vz) > Math.abs(vx), L = along ? d : w, S = along ? w : d; t.repeat.set(Math.max(1, Math.round(S / 2)), Math.max(1, Math.round(L / 2)));
  const o = new THREE.Mesh(new THREE.PlaneGeometry(S, L).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: .8 })); o.rotation.y = along ? (vz > 0 ? Math.PI : 0) : vx > 0 ? -Math.PI / 2 : Math.PI / 2; o.position.set(x, y + .03, z); o.receiveShadow = true; W.root.add(o); const v = Math.hypot(vx, vz);
  W.vis.push(() => { t.offset.y = -(W.clk * v / 2) % 1; }); W.flow.push((e, F) => { const p = e.pos; if (e.g && Math.abs(p.y - y) < .3 && Math.abs(p.x - x) < w / 2 && Math.abs(p.z - z) < d / 2) { F.x += vx; F.z += vz; } });
}
function stepVis(dt) { for (const f of W.vis) f(dt); }
