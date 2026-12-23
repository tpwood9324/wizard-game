// ============================================================ THE SEAMSTRESS: every needle leaves a thread, and every thread can be pulled
const steelN = () => lkMat('thN', () => new THREE.MeshStandardMaterial({ color: '#eef2f8', metalness: .95, roughness: .14, emissive: '#5a6478', emissiveIntensity: .35 })), pinM = i => lkMat('thP' + i, () => gm(['#ff4f7a', '#ffd24a', '#4fd0ff', '#a8f06a'][i], .9, { color: ['#ff4f7a', '#ffd24a', '#4fd0ff', '#a8f06a'][i], roughness: .2 })), brassN = () => lkMat('thB', () => new THREE.MeshStandardMaterial({ color: '#e0b04a', metalness: .85, roughness: .25, emissive: '#6a4408', emissiveIntensity: .4 })), clothM = () => lkMat('thC', () => new THREE.MeshStandardMaterial({ color: '#c9a27a', roughness: .95 }));
// a needle one unit long, point first along +z, with a real eye at the back
const needleGeo = () => lkGeo('thNg', () => mergeGeometries([new THREE.CylinderGeometry(.018, .004, .5, 10).rotateX(-Math.PI / 2).translate(0, 0, .25), new THREE.CylinderGeometry(.018, .018, .36, 10).rotateX(Math.PI / 2).translate(0, 0, -.18), new THREE.TorusGeometry(.055, .015, 7, 18).scale(.6, 1, 1).rotateY(Math.PI / 2).rotateX(Math.PI / 2).translate(0, 0, -.42)].map(q => q.toNonIndexed())));

LOOK.needle = () => { const o = new THREE.Mesh(needleGeo(), steelN()); o.scale.set(2.3, 2.3, 1.7); o.castShadow = true; return inGroup([0, 0, 4], o); };
LOOK.pin = () => { const i = LOOK.pinN = ((LOOK.pinN || 0) + 1) % 4, a = new THREE.Mesh(lkGeo('thPg', () => new THREE.CylinderGeometry(.012, .003, .6, 6).rotateX(-Math.PI / 2)), steelN()), b = new THREE.Mesh(G.sphL, pinM(i)); b.scale.setScalar(.065); b.position.z = -.3; return inGroup(null, a, b); };
LOOK.button = () => { const g = lkGeo('thBt', () => { const s = new THREE.Shape(); s.absarc(0, 0, .42, 0, 6.3); for (const [x, y] of [[-.11, -.11], [.11, -.11], [-.11, .11], [.11, .11]]) { const h = new THREE.Path(); h.absarc(x, y, .055, 0, 6.3); s.holes.push(h); } return new THREE.ExtrudeGeometry(s, { depth: .07, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 26 }).translate(0, 0, -.035).rotateX(Math.PI / 2); }), o = new THREE.Mesh(g, brassN()); o.castShadow = true; return inGroup([0, 18, 0], o, new THREE.Mesh(lkGeo('thBr', () => new THREE.TorusGeometry(.32, .025, 6, 30).rotateX(Math.PI / 2)), brassN())); };

TRAIL.thread = (x, y, z) => { P(x, y, z, rnd(-.3, .3), rnd(-.3, .3), rnd(-.3, .3), rnd(.25, .5), .05, .01, 14, Math.random() < .5 ? EL.thread.l : EL.thread.l2, 1, { hdr: 1.800 }); };
IMPACT.thread = (p, s) => {
  burst(p, 14 * s, { spd: [3, 10 * s], life: [.15, .4], s0: .05, s1: .01, tile: 1, c: [1, .97, .95], c2: EL.thread.l, hdr: 4, str: .13, drag: 3 });
  burst(p, 12 * s, { spd: [1, 4 * s], life: [.6, 1.300], s0: .1 * s, s1: .09, tile: 15, c: EL.thread.l, c2: EL.thread.l2, add: .2, hdr: 1.300, grav: 5, spin: 9, drag: 1.500 });
  burst(p, 5 * s, { spd: [.5, 2], life: [.4, .9], s0: .25 * s, s1: .7 * s, tile: 2, c: [1, .85, .85], a: .3, add: .3, drag: 2 });
};
DECALS.thread = g => { g.strokeStyle = '#ff6f91'; g.lineWidth = 4; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.save(); g.rotate(k * 1.1 + .3); g.beginPath(); g.moveTo(-84, k * 22 - 22); g.lineTo(84, k * 22 - 22); g.strokeStyle = 'rgba(40,10,20,.7)'; g.stroke(); g.strokeStyle = '#ff8fa8'; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * 13 - 5, k * 22 - 34); g.lineTo(i * 13 + 5, k * 22 - 10); g.stroke(); } g.restore(); } };
// needles and dashes trail their thread behind them
CAST_FX.needle = (c, o) => {
  const e = c.e, key = 'nd' + e.id + ':' + (e.ndN = ((e.ndN || 0) + 1) % 4);
  after(0, () => { const s = shots.find(q => q.c === c); if (!s) return; const end = s.p.clone(); let gone = 0; holdLine(key, 2.6, () => { if (shots.includes(s)) end.copy(s.p).addScaledVector(s.v, -.012); else gone = gone || T; const k = gone ? 1 - (T - gone) / .22 : 1; if (k <= 0 || e.dead) return null; return [e.model.tip(v3()), end]; }, { w: .017, sag: .5, wob: .04 }); });
};
CAST_FX.needledash = c => { const e = c.e, a = v3(e.pos.x, e.pos.y + 1, e.pos.z), b = a.clone(); holdLine('dash' + e.id, c.sp.time + .5, left => { if (left > .5) b.set(e.pos.x, e.pos.y + 1, e.pos.z); return [a.clone().lerp(b, clamp(1 - left / .5, 0, 1) * (left < .5 ? 1 : 0)), b]; }, { w: .035, wob: .2, n: 26 }); const n = new THREE.Mesh(needleGeo(), steelN()); addLive(n, c.sp.time, () => { const v = e.vel; n.position.set(e.pos.x, e.pos.y + 1, e.pos.z); if (Math.hypot(v.x, v.z) > 1) n.lookAt(_a.copy(n.position).add(v)); n.scale.set(5, 5, 3.4); }); sfx('zip', e.pos, .8, 1.3); };

// ---- Pull the Thread
KIND.yank = c => {
  const { sp, e } = c, own = [...foes(e.team)].filter(u => stitchesOf(u) >= .3 && u.st.stitch.by === e.id && u.pos.distanceTo(e.pos) < sp.r);
  sfx('zip', e.pos, own.length ? 1.6 : .7, own.length ? 1 : 1.5);
  if (!own.length) { if (e === me) ui.banner('', 'Nobody is stitched yet', 1.2); return; }
  shakeAt(e.pos, .35);
  for (const u of own) {
    const n = Math.max(1, Math.floor(stitchesOf(u))), k = n / STITCH_MAX, q = midOf(u);
    for (let i = 0; i < n; i++) { const w = i; holdLine('yk' + u.id + ':' + i, .4, () => { const b = midOf(u); b.y += (w - 1.5) * .2; return alive(u) || w >= 0 ? [e.model.tip(v3()), b] : null; }, { w: .035, g: 1.2, wob: .03 }); }
    fxImpact('thread', q, u === own[0] ? 1 + k * .5 : .8, u === own[0] && k > .6);
    sfx('thread_i', q, 1.2, 1.2 - k * .4);
    for (let i = 0; i < n * 5; i++) P(q.x + rnd(-.3, .3), q.y + rnd(-.5, .5), q.z + rnd(-.3, .3), rnd(-3, 3), rnd(1, 5), rnd(-3, 3), rnd(.6, 1.200), .13, .1, 15, i % 2 ? EL.thread.l : EL.thread.l2, 1, { hdr: 1.400, add: .2, grav: 7, spin: 10 });
    const v = hookKb(u, e).multiplyScalar(.45 + .55 * k);
    v.y = 4 + 3 * k;
    ctxHurt(c, u, sp.dmg, { kb: v });
  }
};
// ---- Sew Together. The caster picks the pair, the host makes it so
KIND.sew = (c, o, dir) => {
  const { sp, e } = c;
  castStitch(e, o, dir);
  if (!c.own) return;
  const u = aimedAt(e, o, dir, sp.range);
  if (!u) return;
  let w = null, bd = 13;
  for (const q of foes(e.team)) if (q !== u && !(q.minion && UNIT[q.kind].fixed)) { const d = q.pos.distanceTo(u.pos); if (d < bd) { bd = d; w = q; } }
  ctxHurt(c, u, sp.dmg, w ? {} : { st: ['root', 1.8, 1] });
  if (!w) return;
  ctxHurt(c, w, sp.dmg);
  const d = [e.id, u.id, w.id];
  if (isHost()) EV.sewask(d); else netEmit('sewask', d);
};
const castStitch = (e, o, dir) => { const a = e.model.tip(v3()); fxImpact('thread', a, .5); sfx('zip', o, 1); rayMesh(a, o.clone().addScaledVector(dir, 8), .05, 'thread', .25); };
SHAPE.sewask = [0, 1, 2];
EV.sewask = d => { if (!isHost() || MS.ph !== 'fight') return; const e = ents.get(d[0]), u = unit(d[1]), w = unit(d[2]), sp = SPELLS.sewtogether; if (!e || !u || !w || e.school !== 'thread' || u.team === e.team || w.team === e.team || u === w || u.pos.distanceTo(w.pos) > 18) return; bcast('sewn', [u.id, w.id, sp.dur, sp.share]); };
{ // the seam also pulls: every machine drags the wizards it drives back toward their partner
  const mark = EV.sewn;
  EV.sewn = d => {
    mark(d);
    const u = unit(d[0]), w = unit(d[1]);
    if (!u || !w) return;
    sfx('zip', u.pos, 1.3);
    fxImpact('thread', midOf(u), 1.1);
    fxImpact('thread', midOf(w), 1.1);
    zones.push({ custom: true, u: T + d[2], force(x, F) { const o = x === u ? w : x === w ? u : null; if (!o || !alive(o)) return; const dx = o.pos.x - x.pos.x, dz = o.pos.z - x.pos.z, L = Math.hypot(dx, dz); if (L < 3.2) return; const k = Math.min(15, (L - 3.2) * 5) / L; F.x += dx * k; F.z += dz * k; }, step() { return T < this.u && alive(u) && alive(w); } });
  };
}
// ---- Giant Shears
function shears() {
  const g = new THREE.Group(), H = [], bl = lkGeo('thSh', () => { const s = new THREE.Shape(); s.moveTo(-.12, -.3); s.lineTo(.12, -.3); s.quadraticCurveTo(.2, 1.6, .02, 3.6); s.quadraticCurveTo(-.12, 1.8, -.12, -.3); return new THREE.ExtrudeGeometry(s, { depth: .05, bevelSize: .015, bevelThickness: .015, bevelSegments: 1 }).rotateX(Math.PI / 2); }), hd = lkGeo('thHd', () => new THREE.TorusGeometry(.34, .09, 10, 26).scale(.8, 1.2, 1).rotateX(Math.PI / 2).translate(0, 0, -.95));
  for (const s of [-1, 1]) { const q = new THREE.Group(), a = new THREE.Mesh(bl, steelN()), b = new THREE.Mesh(hd, pinM(0)); a.scale.x = s; b.position.x = -s * .26; q.add(a, b); q.position.y = s * .035; g.add(q); H.push([q, s]); }
  const p = new THREE.Mesh(lkGeo('thPv', () => new THREE.CylinderGeometry(.1, .1, .2, 16)), brassN());
  g.add(p);
  g.traverse(o => { o.castShadow = true; });
  g.userData.open = k => { for (const [q, s] of H) q.rotation.y = s * k; };
  return g;
}
KIND.snip = (c, o, dir) => {
  const { sp, e } = c, g = shears(), f = dir.clone(), at = o.clone().addScaledVector(f, .7), reach = sp.range * (1 + .03 * (c.rk - 1)), D = .62;
  g.scale.setScalar(reach / 4);
  addLive(g, D, k => { const s = k * D, shut = Math.pow(clamp((s - .14) / .1, 0, 1), 2), out = clamp((s - .4) / .22, 0, 1); g.position.copy(at).addScaledVector(f, -.6 * (1 - Math.min(1, s * 10)) + out * .4); g.lookAt(_a.copy(g.position).add(f)); g.rotateZ(.25); g.userData.open(.72 * (1 - shut)); g.scale.setScalar(reach / 4 * Math.min(1, .3 + s * 9) * Math.max(.01, 1 - out * out) * (seeFp(e) ? .8 : 1)); });
  sfx('thread_c', o, 1);
  after(.22, () => {
    if (e.dead) return;
    const mid = at.clone().addScaledVector(f, reach * .55), sd = v3(f.z, 0, -f.x).normalize();
    sfx('snip', mid, 1.9);
    shakeAt(mid, .5);
    wave(mid, .8, .35);
    flash(mid, '#ffffff', 80, .2, 14);
    for (const s of [-1, 1]) sweep(at, f, reach * .95, .1 * s, s, .24, '#fff0f4', 1.2 * seen(e));
    burst(mid, 26, { spd: [4, 14], dir: f, spread: .9, life: [.15, .4], s0: .06, s1: .01, tile: 1, c: [1, 1, 1], c2: EL.thread.l, hdr: 5, str: .15 });
    for (const u of foes(e.team)) if (inReach(e, u, f, reach, Math.cos(.62))) { fxImpact('thread', midOf(u), 1.2); if (c.own) ctxHurt(c, u, sp.dmg, { kb: away(u, e.pos, 6, 3) }); }
  });
};
// ---- Cat's Cradle
ZONE_IN.cradle = (c, t, r, D) => {
  const n = 9, A = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return v3(t.x + Math.cos(a) * r, groundY(t.x + Math.cos(a) * r, t.z + Math.sin(a) * r, t.y), t.z + Math.sin(a) * r); }), id = Math.floor(rnd(1e6));
  for (const p of A) { const o = new THREE.Mesh(needleGeo(), steelN()); o.scale.set(3.4, 3.4, 1.9); o.rotation.x = Math.PI / 2; standing(o, v3(p.x, p.y + .75, p.z), D, .15, .3, 2); }
  sfx('zip', t, 1.4);
  sfx('thread_i', t, 1.2);
  zones.push({ custom: true, t0: T, u: T + D, step() {
    const s = T - this.t0, k = clamp((s - .12) * 5, 0, 1);
    if (k > 0) for (let i = 0; i < n; i++) for (const [j, h] of [[4, .42], [3, .75]]) { const a = A[i], b = A[(i + j) % n], p = v3(a.x, a.y + h, a.z), q = v3(b.x, b.y + h, b.z); line3('cr' + id + ':' + i + ':' + j, p, p.clone().lerp(q, k), { w: .022, c: h > .6 ? '#ffffff' : EL.thread.c, wob: .05, n: 6 }); }
    return T < this.u;
  } });
};
ZONE_FX.cradle = (x, y, z) => { if (Math.random() < .4) P(x, y + rnd(.3, .9), z, 0, .2, 0, .6, .07, .01, 9, EL.thread.l2, 1, { hdr: 2.200, spin: 3 }); };

// ---- Voodoo Doll
function dollOf() {
  const g = new THREE.Group(), A = (geo, m, x, y, z, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = true; g.add(o); return o; }, limb = lkGeo('thLm', () => new THREE.CapsuleGeometry(.09, .22, 4, 10));
  A(lkGeo('thBd', () => new THREE.CapsuleGeometry(.17, .22, 5, 14)), clothM(), 0, 0, 0);
  A(G.sphL, clothM(), 0, .4, 0).scale.setScalar(.2);
  for (const s of [-1, 1]) { A(limb, clothM(), s * .25, .12, 0, s * 1.1); A(limb, clothM(), s * .1, -.36, 0, s * .15); const b = A(lkGeo('thEy', () => new THREE.CylinderGeometry(.05, .05, .03, 14).rotateX(Math.PI / 2)), s > 0 ? pinM(2) : pinM(0), s * .075, .43, .185); b.castShadow = false; }
  const hat = A(lkGeo('thHt', () => lathe([[.24, 0], [.13, .03], [.09, .2], [.02, .4]], 16)), pinM(0), 0, .55, 0);
  hat.rotation.z = -.15;
  return g;
}
KIND.voodoo = (c, o, dir) => {
  const { sp, e } = c, u = aimedAt(e, o, dir, sp.range);
  castStitch(e, o, dir);
  if (!u) return;
  const len = sp.n * sp.gap + .7, doll = dollOf(), pins = [], big = seeFp(e) ? .7 : 1, wig = { k: 0 };
  sfx('void_c', e.pos, .7, 1.6);
  const spotAt = q => { const r = v3(-Math.cos(e.yaw), 0, Math.sin(e.yaw)), f = v3(Math.sin(e.yaw), 0, Math.cos(e.yaw)); return q.set(e.pos.x, e.pos.y + 1.7, e.pos.z).addScaledVector(r, -1).addScaledVector(f, .8); };
  addLive(doll, len, (k, dt) => { const s = k * len; wig.k = Math.max(0, wig.k - dt * 4); spotAt(doll.position); doll.position.y += Math.sin(T * 3) * .05; doll.rotation.set(0, e.yaw + Math.PI * .85, Math.sin(T * 40) * .35 * wig.k); doll.scale.setScalar(big * 1.15 * Math.min(1, s * 6) * Math.max(.01, Math.min(1, (len - s) * 5))); doll.visible = !e.dead; });
  for (let i = 0; i < sp.n; i++) after(.4 + i * sp.gap, () => {
    if (e.dead || !alive(u)) return;
    const pin = LOOK.pin(), a = i * 1.25, d = v3(Math.cos(a), Math.sin(a) * .8, .7).normalize();
    pin.scale.setScalar(.9);
    pin.position.copy(d).multiplyScalar(.36);
    pin.lookAt(0, 0, 0);
    doll.add(pin);
    wig.k = 1;
    sfx('thread_i', doll.position, .8, 1.3);
    // and the same pin, forty times the size, in the real one
    const p = midOf(u), big2 = LOOK.pin(), w = v3(Math.cos(a), .5, Math.sin(a)).normalize();
    big2.scale.setScalar(4.5);
    addLive(big2, .55, k => { const b = midOf(u), q = Math.pow(1 - Math.min(1, k * 5), 2) * 4 + .75; big2.position.copy(b).addScaledVector(w, q); big2.lookAt(b); big2.scale.setScalar(4.5 * Math.min(1, (1 - k) * 4)); });
    fxImpact('thread', p, 1.1);
    sfx('thread_i', p, 1.3, .8);
    ctxHurt(c, u, sp.dmg, { kb: v3(0, 2.5, 0) });
  });
};

// ---- Patchwork Quilt
const quiltTex = () => lkMat('thQ', () => { const P2 = ['#c2415f', '#e7c07a', '#3f7f8f', '#f3e6d0', '#7a4a8f', '#5f9a5a', '#d9773f']; return cvTex(1024, 512, g => { const R = seeded(6), s = 128; for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) { const a = P2[Math.floor(R() * 7)], b = P2[Math.floor(R() * 7)], X = x * s, Y = y * s; g.fillStyle = a; g.fillRect(X, Y, s, s); g.fillStyle = b; const k = Math.floor(R() * 4); if (k === 0) { g.beginPath(); g.moveTo(X, Y); g.lineTo(X + s, Y); g.lineTo(X, Y + s); g.fill(); } else if (k === 1) { g.beginPath(); g.moveTo(X + s / 2, Y + 14); g.lineTo(X + s - 14, Y + s / 2); g.lineTo(X + s / 2, Y + s - 14); g.lineTo(X + 14, Y + s / 2); g.fill(); } else if (k === 2) for (let i = 0; i < 4; i++) g.fillRect(X + i * 32 + 6, Y, 16, s); else { g.beginPath(); g.moveTo(X + 64, Y + 100); g.bezierCurveTo(X + 10, Y + 60, X + 30, Y + 20, X + 64, Y + 46); g.bezierCurveTo(X + 98, Y + 20, X + 118, Y + 60, X + 64, Y + 100); g.fill(); } g.strokeStyle = 'rgba(255,250,240,.85)'; g.lineWidth = 3; g.setLineDash([9, 7]); g.strokeRect(X + 5, Y + 5, s - 10, s - 10); } g.setLineDash([]); g.strokeStyle = '#c2415f'; g.lineWidth = 16; g.strokeRect(0, 0, 1024, 512); }); });
KIND.quilt = (c, o, dir, t) => {
  const { sp, e } = c, f = flatDir(dir), sx = f.z, sz = -f.x, D = clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), 3, 9), p = e.pos.clone().addScaledVector(f, D), w = sp.w * (1 + .1 * (c.rk - 1)), dur = sp.dur;
  p.y = groundY(p.x, p.z, e.pos.y + 1);
  curtains.push({ team: e.team, p, f, sx, sz, w, h: sp.h, u: T + dur });
  sfx('thread_c', p, 1.4, .6);
  sfx('dodge', p, 1.4, .6);
  const U = { t: { value: 0 }, k: { value: 0 } }, m = new THREE.MeshStandardMaterial({ map: quiltTex(), roughness: .95, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: quiltTex(), emissiveIntensity: .16 });
  m.own = true;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { qt: U.t, qk: U.k }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float qt,qk;').replace('#include <begin_vertex>', 'vec3 transformed=position;float dn=1.-uv.y;transformed.z+=(.22*sin(uv.x*9.+qt*2.3)+.1*sin(uv.x*17.-qt*3.1))*dn*dn+.12*sin(uv.x*25.)*(.3+dn*.5);'); };
  m.customProgramCacheKey = () => 'quilt';
  const q = new THREE.Mesh(lkGeo('thQg', () => new THREE.PlaneGeometry(1, 1, 60, 16).translate(0, .5, 0)), m), g = new THREE.Group(), rod = new THREE.Mesh(needleGeo(), steelN());
  q.castShadow = q.receiveShadow = true;
  rod.scale.set(4.5, 4.5, w * 1.16);
  rod.rotation.y = Math.PI / 2;
  rod.position.y = sp.h + .05;
  g.add(q, rod);
  g.position.copy(p);
  g.rotation.y = Math.atan2(f.x, f.z);
  addLive(g, dur, k => { const s = k * dur, dn = 1 - Math.pow(1 - clamp(s * 4 - .3, 0, 1), 3), out = clamp((s - dur + .35) / .35, 0, 1), h = Math.max(.02, sp.h * dn * (1 - out)); U.t.value = T; q.scale.set(w, h, 1); q.position.y = sp.h - h; rod.position.x = (1 - Math.min(1, s * 7)) * -w; rod.position.y = sp.h + .05 + out * 2; });
  const zone = { c, custom: true, u: T + dur, tick: T + .4, step() {
    if (T > this.tick) { this.tick = T + .5; for (const u of ents.values()) { if (u.team !== e.team || !alive(u) || u.hp >= u.maxHp) continue; const x = u.pos.x - p.x, z = u.pos.z - p.z, a = x * f.x + z * f.z; if (a < .8 && a > -3.5 && Math.abs(x * sx + z * sz) < w / 2 && Math.abs(u.pos.y - p.y) < 3 && c.own) giveHeal(e, u, sp.heal * .5 * c.pw); } }
    return T < this.u;
  } };
  zones.push(zone);
};
// ---- Mend the Seams
KIND.seams = c => {
  const { sp, e } = c;
  sfx('zip', e.pos, 1.2);
  shock(e.pos, sp.r, EL.thread.c, .6);
  for (const u of ents.values()) {
    if (u.team !== e.team || u.dead || u.pos.distanceTo(e.pos) > sp.r) continue;
    for (const n of ['burn', 'poison', 'bleed', 'slow', 'root', 'heavy', 'blind', 'laugh', ...NEW_AILS]) delete u.st[n];
    const n = new THREE.Mesh(needleGeo(), steelN()), last = v3(), key = 'mend' + u.id, at = s => v3(u.pos.x + Math.cos(s * 15) * .75, u.pos.y + .2 + s * 1.7, u.pos.z + Math.sin(s * 15) * .75);
    addLive(n, 1.05, k => { const p = at(k); n.position.copy(p); n.lookAt(at(k + .02)); n.scale.set(2.6, 2.6, .9 * Math.min(1, (1 - k) * 6)); for (let i = 0; i < 9; i++) { const a = at(Math.max(0, k - i * .035)), b = at(Math.max(0, k - (i + 1) * .035)); line3(key + ':' + i, a, b, { w: .02 * (1 - i / 10), n: 4 }); } });
    if (u !== e) holdLine(key + 'to', .8, () => [e.model.tip(v3()), midOf(u)], { w: .03, sag: .4 });
    for (let i = 0; i < 3; i++) after(.2 + i * .35, () => { if (u.dead) return; healFx(u); if (c.own) giveHeal(e, u, sp.heal / 3 * c.pw); });
  }
};
// ---- Thimble Guard: a real one, turned upside down over you
CAST_FX.thimble = c => {
  const { sp, e } = c, m = lkMat('thTm', () => new THREE.MeshPhysicalMaterial({ color: '#e8eef6', metalness: .9, roughness: .15, transparent: true, opacity: .42, side: THREE.DoubleSide, depthWrite: false })), g = new THREE.Group(), b = new THREE.Mesh(lkGeo('thTg', () => lathe([[1.12, 0], [1.16, .06], [1.06, .12], [.92, 1.5], [.82, 1.95], [.5, 2.2], [0, 2.26]], 40)), m), d = new THREE.Mesh(lkGeo('thTd', () => mergeGeometries(Array.from({ length: 60 }, (_, i) => { const y = .45 + Math.floor(i / 15) * .36, a = i % 15 / 15 * 6.283 + (Math.floor(i / 15) % 2) * .2, r = 1.03 - y * .09; return new THREE.SphereGeometry(.055, 6, 5).translate(Math.cos(a) * r, y, Math.sin(a) * r); }))), steelN());
  g.add(b, d);
  b.renderOrder = 12;
  sfx('parry', e.pos, .8, .7);
  addLive(g, sp.dur, k => { const s = k * sp.dur; g.visible = e.shieldU > T && e.shield > 0 && !e.dead && !seeFp(e); g.position.copy(e.model.root.position); g.position.y += (1 - Math.min(1, s * 7)) * 2.5; g.rotation.y = T * .8; });
};
// ---- Thread Swing
KIND.swingline = (c, o, dir) => {
  const { sp, e } = c, b = o.clone().addScaledVector(dir, sp.range), f = ray(o, b, .08), hit = f < 1;
  b.lerpVectors(o, b, f);
  const L = Math.max(.1, b.distanceTo(o) - .8), D = L / sp.spd, n = new THREE.Mesh(needleGeo(), steelN());
  sfx('zip', o, 1.1, 1.2);
  if (hit) { fxImpact('thread', b, .9); addLive(n, D + .4, k => { n.position.copy(b).addScaledVector(dir, -.4); n.lookAt(_a.copy(n.position).add(dir)); n.scale.set(3.4, 3.4, 1.8 * Math.min(1, (1 - k) * 6)); }); }
  holdLine('swg' + e.id, hit ? D : .2, () => e.dead ? null : [v3(e.pos.x, e.pos.y + 1.3, e.pos.z), b], { w: .035, g: .5 });
  if (c.own && hit) { if (e.g) e.pos.y += .1; e.g = false; e.dash = { u: T + D, v: b.clone().sub(v3(e.pos.x, e.pos.y + .9, e.pos.z)).normalize().multiplyScalar(sp.spd), hit: new Set() }; e.jumps = 0; }
  e.dashFx = { u: T + (hit ? D : 0), el: 'thread' };
};

// ---- Marionettes: up they go
KIND.puppets = (c, o, dir, t) => {
  const { sp, e } = c, r = sp.r * (1 + .05 * (c.rk - 1)), top = t.y + 9.5, on = T + sp.delay, off = on + sp.dur, caught = [], id = Math.floor(rnd(1e6)), wood = lkMat('thW', () => new THREE.MeshStandardMaterial({ color: '#8a5a30', roughness: .7 })), bar = lkGeo('thBar', () => mergeGeometries([new THREE.BoxGeometry(5, .3, .5), new THREE.BoxGeometry(.5, .3, 3.4)]));
  groundZone(t, r, 'thread', sp.delay + sp.dur);
  runeCircle(t, EL.thread.c, r, sp.delay + .3);
  sfx('ult', t, 1);
  sfx('zip', t, 1.4, .7);
  const H = [-1, 1].map(s => { const h = makeHand(s), b = new THREE.Mesh(bar, wood), f = flatDir(dir), side = v3(f.z, 0, -f.x), D = sp.delay + sp.dur + .7, Z = { x: 0, y: 0, z: 0 }; b.castShadow = true;
    h.g.traverse(q => { if (q.isMesh) q.material = q.material === gloveM() ? lkMat('thGl', () => new THREE.MeshStandardMaterial({ color: '#f4e4e0', emissive: '#8a3a50', emissiveIntensity: .25, roughness: .8 })) : pinM(0); });
    addLive(b, D, k => { const s2 = k * D, dn = 1 - Math.pow(1 - clamp(s2 / sp.delay, 0, 1), 3), lift = clamp((s2 - sp.delay) / .5, 0, 1) * 2.4, slam = clamp((s2 - sp.delay - sp.dur) / .12, 0, 1), away2 = clamp((s2 - D + .5) / .5, 0, 1); b.position.set(t.x + side.x * s * r * .5, top + 14 * (1 - dn) + lift - slam * 5 + away2 * 16 + Math.sin(T * 5 + s) * .25, t.z + side.z * s * r * .5); b.rotation.set(Math.sin(T * 4 + s) * .14, Math.atan2(f.x, f.z), Math.sin(T * 5.5 + s * 2) * .16); Z.x = b.position.x; Z.y = b.position.y; Z.z = b.position.z; });
    addLive(h.g, D, () => { h.g.position.set(Z.x, Z.y + 1.1, Z.z); handTurn(h.g.quaternion, v3(f.x, -.35, f.z), v3(0, -1, 0)); h.g.scale.setScalar(5); h.pose('claw', .15); }); return Z; });
  zones.push({ c, custom: true, done: false, step() {
    if (T >= on && !this.done) {
      this.done = true;
      sfx('thread_i', t, 1.6);
      shakeAt(t, .5);
      inRadius(c, t, r, u => { if (u.minion && UNIT[u.kind].fixed) return; caught.push(u); ctxHurt(c, u, 8, { st: ['float', sp.dur, 1] }); }, 5);
    }
    if (T >= on && T < off) for (const u of caught) {
      if (!alive(u)) continue;
      const Z = H[u.id % 2], w = Math.sin(T * 9 + u.id);
      if (u.local && has(u, 'float')) u.fy += .012;
      [[-.35, 1.1], [.35, 1.1], [0, 1.9], [0, .4]].forEach(([x, y], i) => line3('pu' + id + u.id + ':' + i, v3(Z.x + (i - 1.5) * .9, Z.y, Z.z), v3(u.pos.x + x * Math.cos(u.yaw), u.pos.y + y + (i < 2 ? w * (i ? .2 : -.2) : 0), u.pos.z - x * Math.sin(u.yaw)), { w: .022, c: '#fff0e6', wob: .05 }));
    }
    if (T < off) return true;
    for (const u of caught) if (alive(u)) {
      if (u.local && !u.minion) { delete u.st.float; u.vel.set(0, -30, 0); u.g = false; }
      after(.14, () => { const g = v3(u.pos.x, groundY(u.pos.x, u.pos.z, u.pos.y), u.pos.z); fxImpact('thread', v3(g.x, g.y + .4, g.z), 1.6, true); decal(g, 2.2, 'earth', 10); debris(g, 8, 6, .18, '#8a7a7a'); sfx('land', g, 1.6, .6); ctxHurt(c, u, sp.dmg, { st: ['stun', .5, 1] }); });
    }
    sfx('boom', t, 1.3);
    shakeAt(t, 1.1, 55);
    wave(v3(t.x, t.y + 1, t.z), 1.8, .6);
    shock(t, r * 1.2, EL.thread.c, .6);
    return false;
  } });
};
// ---- The Last Stitch
KIND.grand = (c, o, dir, t, R) => {
  const { sp } = c, r = sp.r * (1 + .05 * (c.rk - 1)), n = sp.n, id = Math.floor(R() * 1e6), A = [], big = new THREE.Mesh(needleGeo(), steelN()), start = .5, step = sp.dur / n, D = start + sp.dur + .9;
  groundZone(t, r, 'thread', D);
  runeCircle(t, EL.thread.c, r, D);
  sfx('ult', t, 1.1);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 * 4 + .4, q = r * (.72 - .1 * (i % 2)), x = t.x + Math.cos(a) * q, z = t.z + Math.sin(a) * q; A.push(v3(x, groundY(x, z, t.y), z)); }
  big.castShadow = true;
  big.frustumCulled = false;
  addLive(big, D, k => {
    const s = k * D - start, i = clamp(Math.floor(s / step), 0, n - 1), f = clamp(s / step - i, 0, 1), a = A[Math.max(0, i - 1)], b = A[i], arc = Math.sin(f * Math.PI), end = clamp((s - sp.dur) / .5, 0, 1);
    big.position.set(lerp(a.x, b.x, f), (s < 0 ? b.y + 9 - s * 46 : lerp(a.y, b.y, f) + arc * 6.5 + 2.6) + end * end * 40, lerp(a.z, b.z, f));
    big.rotation.set(Math.PI / 2 - (f < .5 && s > 0 ? 2.4 * (1 - f * 2) : 0) - end * 2.8, 0, 0);
    big.scale.set(13, 13, 7);
    for (let j = 0; j < i; j++) line3('gs' + id + ':' + j, v3(A[j].x, A[j].y + .12, A[j].z), v3(A[j + 1].x, A[j + 1].y + .12, A[j + 1].z), { w: .09, wob: end ? .02 : .1, g: end, n: 8 });
    line3('gs' + id + ':n', v3(b.x, b.y, b.z).lerp(a, 1 - f), big.position.clone().setY(big.position.y + 2.4), { w: .08, sag: 1.2 });
  });
  for (let i = 0; i < n; i++) after(start + (i + 1) * step - .02, () => {
    const p = A[i], q = v3(p.x, p.y + .4, p.z);
    fxImpact('thread', q, 1.7, true);
    sfx('thread_i', p, 1.4, .6);
    sfx('land', p, 1.3, .7);
    decal(p, 2, 'thread', 10);
    shakeAt(p, .35);
    inRadius(c, p, 3.1, u => ctxHurt(c, u, sp.dmg, { kb: away(u, p, 2, 4) }), 4);
  });
  // pulled tight
  const pull = pullForce(c, t, r * 1.1, 15, 6);
  zones.push({ c, custom: true, a: T + start + sp.dur + .1, u: T + start + sp.dur + .5, force(u, F) { if (T > this.a) pull(u, F); }, step() { return T < this.u; } });
  after(start + sp.dur + .1, () => { sfx('zip', t, 2, .6); shakeAt(t, .7, 50); });
  after(start + sp.dur + .48, () => {
    const p = v3(t.x, t.y + 1, t.z);
    sfx('boom', t, 1.3);
    fxImpact('thread', p, 2.8, true);
    wave(p, 1.9, .6);
    shakeAt(t, 1, 55);
    decal(t, r * .8, 'thread', 16);
    inRadius(c, t, r * .75, u => ctxHurt(c, u, sp.dmg * 1.9, { kb: v3(0, 9, 0) }), 4.5);
  });
};

// ---- a needle taller than they are, threaded
HELD.thread = m => holdInstead(m, (g, add, glow) => {
  const n = add(needleGeo(), steelN(), 0, .02, 0, -Math.PI / 2);
  n.scale.set(1.5, 1.5, 2.15);
  add(lkGeo('thHs', () => { const L = [[0, -.92, .02]]; for (let i = 0; i < 16; i++) { const a = i * 1.05; L.push([Math.cos(a) * .045, -.5 + i * .02, Math.sin(a) * .045]); } L.push([.09, -.3, .03], [.16, -.62, .06], [.1, -.9, .05]); return curveTube(L, .008, .008, 90, 5); }), lkMat('thHt2', () => new THREE.MeshStandardMaterial({ color: '#ff5f86', roughness: .7, emissive: '#8a1a38', emissiveIntensity: .5 })));
  add(lkGeo('thHg', () => new THREE.OctahedronGeometry(.045).scale(1, 1.6, 1)), glow, 0, .84, 0);
});
RINGS.thread = { flow: [.028, '#ff4f7a', '#ffd9e0', .006, 1], look: 'sew', n: 8, s: 1 };
LOOK.sew = () => { const i = LOOK.sewN = ((LOOK.sewN || 0) + 1) % 2, g = i ? LOOK.button() : LOOK.needle(); g.scale.setScalar(i ? .42 : .34); return inGroup([0, 0, 0], g); };
