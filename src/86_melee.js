// ============================================================ MELEE: the Spellblade's sword, flying slashes and parry, and everyone else's left hook
// a crescent of light, fat in the middle and thin at the tips. It lies flat, bulging toward +z
const crescentGeo = () => lkGeo('cresG', () => { const N = 40, pos = [], uv = [], idx = []; for (let i = 0; i <= N; i++) { const t = i / N, a = (t - .5) * 2.5, w = Math.sin(t * Math.PI) * .27 + .008; for (const [r, v] of [[1 - w, 0], [1, 1]]) { pos.push(Math.sin(a) * r, 0, Math.cos(a) * r - .62); uv.push(t, v); } if (i < N) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; });
// s: how much of the arc has been drawn so far, a: brightness
const crescentMat = col => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(col) }, s: { value: 1 }, a: { value: 1 }, d: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform vec3 c;uniform float s,a,d;void main(){float t=d>0.?u.x:1.-u.x;if(t>s)discard;float edge=pow(max(0.,u.y),2.5),tip=smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x),lead=smoothstep(.35,0.,s-t);vec3 k=c*(.08+.45*u.y*u.y)+vec3(.6,.8,1.)*edge*edge*(.9+lead*.8);gl_FragColor=vec4(k*a*tip,1.);}' }); m.own = true; return m; };
LOOK.slash = sp => { const m = new THREE.Mesh(crescentGeo(), crescentMat(EL[sp.el].c)); m.scale.setScalar(sp.r * 1.55); m.renderOrder = 15; return m; };
LOOK.sword = () => { const g = lkGeo('swdG', () => mergeGeometries([new THREE.CylinderGeometry(.1, .1, 1.25, 4).scale(1, 1, .28).translate(0, .45, 0), new THREE.ConeGeometry(.1, .3, 4).scale(1, 1, .28).translate(0, 1.22, 0), new THREE.BoxGeometry(.44, .07, .1).translate(0, -.2, 0), new THREE.CylinderGeometry(.035, .035, .3, 8).translate(0, -.36, 0)].map(q => q.toNonIndexed())).translate(0, -.3, 0).rotateX(Math.PI / 2)); return inGroup([0, 0, 0], new THREE.Mesh(g, lkMat('swdM', () => gm('#9fc4ff', .8, { color: '#eef4ff', metalness: .7, roughness: .2 })))); };

// draws one sweep of the blade in the air. roll tilts it, d is which way it runs
function sweep(at, dir, size, roll, d, dur, col, bright = 1) {
  const m = crescentMat(col), o = new THREE.Mesh(crescentGeo(), m); o.renderOrder = 15; o.position.copy(at); o.lookAt(_a.copy(at).add(dir)); o.rotateZ(roll); m.uniforms.d.value = d;
  return addLive(o, dur, k => { m.uniforms.s.value = Math.min(1, k * 2.6); m.uniforms.a.value = bright * (k < .4 ? 1 : 1 - (k - .4) / .6); o.scale.setScalar(size * (.86 + k * .2)); });
}
const seen = e => seeFp(e) ? .55 : 1;   // softer when the arc passes right in front of my own eyes
const facing = (u, p, wide = -.3) => { const x = p.x - u.pos.x, z = p.z - u.pos.z, L = Math.hypot(x, z); return L < .5 || (x * Math.sin(u.yaw) + z * Math.cos(u.yaw)) / L > wide; };
const inReach = (e, u, dir, range, cos) => { const q = v3(u.pos.x, u.pos.y + chestY(u), u.pos.z), o = v3(e.pos.x, e.pos.y + 1.2, e.pos.z), v = q.clone().sub(o), L = v.length() - (u.r || PR); return L < range && (L < .7 || v.normalize().dot(dir) > cos) && los(o, q); };

// ---- the sword. Cuts alternate sides and the third comes straight down
KIND.swing = (c, o, dir) => {
  const { sp, e } = c, n = sp.fast ? (e.combo = ((e.combo || 0) + 1) % 2) : (e.combo = T - (e.comboT || -9) < 1.15 ? ((e.combo || 0) + 1) % 3 : 0); e.comboT = T; const last = n === 2, A = e.model.A; A.castK = 'swing'; A.combo = n;
  const at = v3(e.pos.x, e.pos.y + 1.15, e.pos.z).addScaledVector(dir, .35), reach = sp.range * (1 + .03 * (c.rk - 1)); sweep(at, dir, reach * .98, last ? Math.PI / 2 : n ? -.22 : .2, n ? -1 : 1, last ? .3 : .22, EL.blade.c, (last ? 1.4 : 1) * seen(e)); sfx('blade_c', e.pos, last ? 1 : .75, last ? .8 : n ? 1.12 : 1);
  if (c.own && e.g && !has(e, 'root')) { e.vel.x += dir.x * (last ? 5 : 2.6); e.vel.z += dir.z * (last ? 5 : 2.6); }
  after(sp.fast ? .05 : .09, () => {
    if (e.dead) return; let any = false; for (const u of foes(e.team)) if (inReach(e, u, dir, reach, Math.cos(last ? .75 : sp.ang))) { any = true; fxImpact('blade', v3(u.pos.x, u.pos.y + chestY(u), u.pos.z), last ? 1.1 : .7); if (c.own) ctxHurt(c, u, sp.dmg * (last ? 1.5 : 1), { kb: away(u, e.pos, (sp.kb || 0) * (last ? 3 : 1), last ? 4 : .6) }); }
    if (any) { sfx('blade_i', e.pos, last ? 1.2 : .8); if (e === me && save.shake) FX.shake = Math.max(FX.shake, last ? .4 : .2); }
    if (last) shock(v3(at.x + dir.x * 1.6, e.pos.y + .05, at.z + dir.z * 1.6), 1.8, EL.blade.c, .3);
  });
};

// ---- the left hook that every other wizard carries
KIND.punch = (c, o, dir) => {
  const { sp, e } = c, A = e.model.A; A.castK = 'punch'; A.cast = 1; sfx('punch', e.pos, .8);
  after(.09, () => { if (e.dead) return; let b = null, bd = 9; for (const u of foes(e.team)) if (inReach(e, u, dir, sp.range, .55)) { const d = u.pos.distanceTo(e.pos); if (d < bd) { bd = d; b = u; } } if (!b) return; const q = v3(b.pos.x, b.pos.y + chestY(b) + .2, b.pos.z); burst(q, 1, { spd: [0, 0], life: [.1, .13], s0: .4, s1: 1, tile: 9, c: [1, .92, .8], hdr: 2 }); burst(q, 8, { spd: [2, 5], life: [.15, .35], s0: .05, s1: .01, tile: 1, c: [1, .9, .7], hdr: 3, str: .12 }); sfx('punch_i', q, 1.1); if (e === me && save.shake) FX.shake = Math.max(FX.shake, .22); if (c.own) ctxHurt(c, b, sp.dmg, { kb: away(b, e.pos, sp.kb, 1.5) }); });
};

// ---- parry: for a moment the blade turns aside whatever comes from the front, and sends spells back where they came from
KIND.parry = c => {
  const { sp, e } = c, D = sp.dur + .05 * (c.rk - 1); e.st.parry = { u: T + D, v: 1 }; const A = e.model.A; A.castK = 'parry'; A.cast = 1; sfx('blade_c', e.pos, .8, 1.5);
  const f = v3(Math.sin(e.yaw), 0, Math.cos(e.yaw)), at = v3(e.pos.x + f.x * .7, e.pos.y + 1.2, e.pos.z + f.z * .7); for (const r of [.7, -.7]) sweep(at, f, 1.5, r, r > 0 ? 1 : -1, D, '#8fd0ff', .9 * seen(e));
};
const parries = (u, p) => !u.minion && has(u, 'parry') && facing(u, p);
function parried(u) { // on every machine: the ring of steel, and the next strike is sharper
  const f = v3(Math.sin(u.yaw), 0, Math.cos(u.yaw)), q = v3(u.pos.x + f.x * .8, u.pos.y + 1.25, u.pos.z + f.z * .8); u.st.edge = { u: T + 3, v: 1 }; flash(q, '#bfe0ff', 90, .3, 12); burst(q, 26, { spd: [4, 12], life: [.2, .5], s0: .06, s1: .01, tile: 1, c: [1, .95, .8], c2: [.6, .8, 1], hdr: 5, str: .14, drag: 2, grav: 6 }); shock(v3(q.x, u.pos.y + .1, q.z), 2, '#bfe0ff', .3); wave(q, .5, .3); sfx('parry', q, 1.2); if (u === me) { ui.banner('', 'Parried', .8, 1); FX.chroma = .4; if (save.shake) FX.shake = Math.max(FX.shake, .3); }
}
// turns a shot around. True when it was parried
function parryShot(s, u) {
  if (!parries(u, s.c.e.pos) && !parries(u, s.p)) return false; const from = s.c.e, v = v3(from.pos.x, from.pos.y + 1.1, from.pos.z).sub(s.p).normalize(); s.v.copy(v).multiplyScalar(Math.max(30, s.sp.speed * 1.25)); s.team = u.team; s.c = Object.assign({}, s.c, { e: u, own: s.own, pw: s.c.pw * 1.2 }); s.home = 0; s.prey = null; s.wait = 0; s.back = false; s.age = 0; s.bounce = 0; s.life = 2.2; s.hit.clear(); if (s.own) bcast('parry', [u.id, from.id]); return true;   // the caster's machine decides, so a parried spell always comes back whatever the connection
}
// blows, blasts and beams are stopped by the host, and anyone who struck from close by is thrown off balance
EV.parry = d => { const u = ents.get(d[0]); if (!u) return; u.turned = T; if (T > (u.parryFx || 0)) { u.parryFx = T + .15; parried(u); } };
function hostParry(u, by, sp, bid) {
  if (sp.cat === 'ult' || !parries(u, by.pos)) return false; bcast('parry', [u.id, bid]);
  if (!by.minion && by.pos.distanceTo(u.pos) < 4.5 && T > (by.stagT || 0)) { by.stagT = T + 1; EV.hit([u.id, bid, SPELLS.parry.i, 8, 0, 0, 0, 'stun', .7, 1, 0, 1]); } return true;
}

// ---- Thousand Cuts: everything inside the circle, from every side
KIND.cuts = (c, o, dir, t, R) => {
  const { sp, e } = c, r = sp.r * (1 + .06 * (c.rk - 1)); groundZone(t, r, 'blade', sp.dur + .4); runeCircle(t, EL.blade.c, r, sp.dur + .4); sfx('ult', t, 1.1);
  for (let i = 0; i < sp.n; i++) { const a = R() * 6.283, d = R() * r * .6, y = .6 + R() * 1.6, roll = (R() - .5) * 2.6, b = R() * 6.283; after(.35 + i / sp.n * sp.dur, () => { const p = v3(t.x + Math.cos(a) * d, t.y + y, t.z + Math.sin(a) * d); sweep(p, v3(Math.cos(b), 0, Math.sin(b)), r * .8, roll, i % 2 ? 1 : -1, .28, EL.blade.c, 1.3); sfx('blade_c', p, .8, .8 + R() * .6); burst(p, 5, { spd: [4, 11], life: [.15, .35], s0: .05, s1: .01, tile: 1, c: [1, 1, 1], hdr: 4, str: .16 }); if (i % 3 === 0) shakeAt(t, .2); inRadius(c, t, r, u => { fxImpact('blade', v3(u.pos.x, u.pos.y + chestY(u), u.pos.z), .6); ctxHurt(c, u, sp.dmg, { st: sp.st }); }, 5); }); }
};
// the sword that falls for Heavenfall
function skySword(t, sp) { const g = LOOK.sword(); g.scale.setScalar(6.5); const L = addLive(g, sp.delay + 1.6, k => { const s = k * (sp.delay + 1.6), f = clamp(s / sp.delay, 0, 1); g.position.set(t.x, t.y + lerp(52, 3.4, f * f * f), t.z); g.rotation.set(Math.PI / 2, 0, 0); g.visible = s < sp.delay + 1.3; if (f < 1) { holdLight(g, g.position, '#dfeaff', 180, 34); for (let i = 0; i < 3; i++) P(t.x + rnd(-.6, .6), g.position.y + rnd(0, 6), t.z + rnd(-.6, .6), 0, rnd(2, 6), 0, .5, .5, .05, 9, EL.blade.l, .8, { hdr: 2 }); } }); return L; }
