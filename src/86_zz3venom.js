// ============================================================ THE VENOMANCER: small doses, all day long, and then Rupture
const slime = () => lkMat('vnS', () => new THREE.MeshPhysicalMaterial({ color: '#a6e000', emissive: '#5a8a00', emissiveIntensity: 1.1, roughness: .06, clearcoat: 1 })), scaleM = () => lkMat('vnK', () => new THREE.MeshStandardMaterial({ roughness: .35, emissive: '#1c3a00', emissiveIntensity: .5, map: cvTex(128, 128, g => { g.fillStyle = '#3f7a1c'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { g.fillStyle = (x + y) % 3 ? '#5a9a24' : '#7a3f9a'; g.beginPath(); g.ellipse(x * 16 + (y % 2) * 8, y * 16, 7, 9, 0, 0, 7); g.fill(); } }) })), bellyM = () => lkMat('vnB', () => new THREE.MeshStandardMaterial({ color: '#d8c98a', roughness: .5 })), fangM = () => lkMat('vnF', () => new THREE.MeshStandardMaterial({ color: '#fff8e2', roughness: .25 })), eyeM = () => lkMat('vnE', () => gm('#e6a0ff', 6)), glassM = () => lkMat('vnG', () => new THREE.MeshPhysicalMaterial({ color: '#e8d8ff', transparent: true, opacity: .32, roughness: .03, clearcoat: 1, depthWrite: false }));
const FOG = [.36, .5, .02], FOG2 = [.3, .1, .4];

LOOK.glob = () => { const o = new THREE.Mesh(G.sphL, slime()), t = new THREE.Mesh(G.sphL, slime()); o.scale.set(.17, .17, .26); t.scale.set(.09, .09, .17); t.position.z = -.32; return inGroup([0, 0, 6], o, t); };
LOOK.dart = () => { const g = lkGeo('vnD', () => mergeGeometries([new THREE.CylinderGeometry(.012, .012, .8, 6).toNonIndexed(), new THREE.ConeGeometry(.03, .2, 6).translate(0, .48, 0).toNonIndexed()]).rotateX(Math.PI / 2)), f = lkGeo('vnDf', () => mergeGeometries([0, 1, 2].map(i => new THREE.ConeGeometry(.07, .26, 3).scale(1, 1, .2).translate(.05, -.36, 0).rotateY(i * 2.1))).rotateX(Math.PI / 2)); return inGroup([0, 0, 24], new THREE.Mesh(g, fangM()), new THREE.Mesh(f, lkMat('vnDm', () => gm('#b04aff', 1.4, { color: '#7a2ab0' })))); };
LOOK.flask = () => { const b = new THREE.Mesh(lkGeo('vnFl', () => lathe([[0, -.3], [.24, -.26], [.3, -.08], [.2, .1], [.08, .2], [.08, .36], [.11, .4]], 22)), glassM()), l = new THREE.Mesh(lkGeo('vnFq', () => lathe([[0, -.27], [.21, -.23], [.26, -.08], [.2, .02], [0, .02]], 20)), slime()), c = new THREE.Mesh(lkGeo('vnFc', () => new THREE.CylinderGeometry(.075, .06, .13, 10)), bellyM()); c.position.y = .43; return inGroup([8, 0, 3], b, l, c); };
// a snake that really slithers: seven beads on a sine wave
LOOK.snake = () => {
  const g = new THREE.Group(), L = new THREE.InstancedMesh(G.sphL, scaleM(), 9), f = rnd(6.28);
  L.castShadow = true;
  L.frustumCulled = false;
  g.add(L);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(G.sphL, eyeM()); e.scale.setScalar(.03); e.position.set(s * .08, .07, .09); g.add(e); }
  const slither = L.onBeforeRender = () => { for (let i = 0; i < 9; i++) { const s = i ? .13 - i * .009 : .16; L.setMatrixAt(i, _m.compose(_a.set(i ? Math.sin(T * 14 - i * .8 + f) * (.05 + i * .022) : 0, 0, -i * .16), _q.identity(), _s.set(s, s * .85, .17))); } L.instanceMatrix.needsUpdate = true; };
  slither();
  return g;
};

TRAIL.venom = (x, y, z, v, big) => { P(x, y, z, rnd(-.4, .4), rnd(-.5, .3), rnd(-.4, .4), rnd(.3, .6), .11 * big, .03, 14, EL.venom.l, .95, { hdr: 1.400, add: .4, grav: 6 }); if (Math.random() < .4) P(x, y, z, rnd(-.2, .2), .3, rnd(-.2, .2), .8, .16 * big, .5 * big, 2, Math.random() < .6 ? FOG : FOG2, .4, { add: .2 }); };
IMPACT.venom = (p, s) => {
  burst(p, 22 * s, { spd: [2, 7 * s], life: [.4, .9], s0: .14 * s, s1: .03, tile: 14, c: EL.venom.l, c2: [.5, .75, .05], add: .35, hdr: 1.500, grav: 14, up: 2.500 });
  burst(p, 7 * s, { spd: [.5, 2.500 * s], life: [.8, 1.600], s0: .4 * s, s1: 1.400 * s, tile: 2, c: FOG, c2: FOG2, a: .5, add: .15, drag: 2.200, up: .6 });
  burst(p, 5 * s, { spd: [.4, 2], life: [.5, 1], s0: .1 * s, s1: .4 * s, tile: 6, c: EL.venom.l2, c2: EL.venom.l, a: .8, hdr: 1.500, up: 1.500 });
};
DECALS.venom = (g, blot, cracks, R) => { blot('#2a3a06', 40, 70, 28); g.fillStyle = '#b4f000'; for (let i = 0; i < 26; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 88, q = 2 + R() * 11; g.globalAlpha = .5 + R() * .5; g.beginPath(); g.ellipse(Math.cos(a) * d, Math.sin(a) * d, q, q * .8, R() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; };
SPRAY.venom = (tip, q, s) => { P(tip.x + rnd(-.05, .05), tip.y + rnd(-.05, .05), tip.z, q.x * s, q.y * s, q.z * s, rnd(.32, .48), rnd(.1, .18), .1, 14, Math.random() < .7 ? EL.venom.l : [.5, .75, .05], .9, { add: .35, hdr: 1.400, grav: 5, str: .04 }); if (Math.random() < .4) P(tip.x, tip.y, tip.z, q.x * s * .8, q.y * s * .8, q.z * s * .8, .6, .2, 1.100, 2, FOG, .35, { add: .2, drag: 1 }); };
const fogPuff = (x, y, z, k = 1, thick = .34) => { P(x, y + rnd(.1, 1.500), z, rnd(-.4, .4), rnd(.1, .5), rnd(-.4, .4), rnd(1.200, 2.200), .8 * k, 2 * k, 2, Math.random() < .72 ? FOG : FOG2, thick, { add: .12, fin: .3 }); if (Math.random() < .5) P(x, y + .1, z, 0, rnd(.6, 1.500), 0, .9, .06, .28, 6, EL.venom.l, .8, { hdr: 1.400 }); };
ZONE_FX.venom = (x, y, z) => fogPuff(x, y, z);
ZONE_IN.venom = (c, t, r, D) => { liquidDisc(t, r, D, '#26380a', '#c4ff1a', { bubbles: 1 }); };
SHOT_END.toxicflask = (s, nrm) => { sfx('shatter', s.p, .9, 1.4); if (s.c.sp.pool) leaveBehind(s.c, s.p.clone().addScaledVector(nrm || _n.set(0, 1, 0), .3)); burst(s.p, 14, { spd: [2, 7], life: [.4, .8], s0: .09, s1: .04, tile: 5, c: [.9, .85, 1], hdr: 1.200, add: .3, grav: 13, spin: 9 }); };
CAST_FX.snakes = (c, o) => sfx('hiss', o, 1.4);
CAST_FX.toadleap = c => { sfx('boing', c.e.pos, 1.4, .7); };
CAST_FX.fumestep = (c, o) => sfx('hiss', o, 1, .8);

// ---- Rupture: everything they are carrying, at once
KIND.rupture = c => {
  const { sp, e } = c, o = v3(e.pos.x, e.pos.y + 1.4, e.pos.z);
  sfx('tock', o, 1);
  shock(e.pos, 5, EL.venom.c, .4);
  let any = false;
  for (const u of foes(e.team)) {
    const n = venomOf(u), q = midOf(u);
    if (n < .9 || q.distanceTo(o) > sp.r || !exposed(o, u, q)) continue;
    const lead = !any, k = n / VENOM_MAX;   // only the first one gets the full light show, so three at once do not blind you
    any = true;
    // swells for a heartbeat first, then goes
    after(.16, () => {
      const p = midOf(u);
      fxImpact('venom', p, lead ? 1 + k * .9 : .8 + k * .3, lead && k > .4);
      if (!lead) bubble(p, 1.2 + k * 1.4, EL.venom.c, .3);
      sfx('venom_i', p, 1.2 + k * .8, 1 - k * .35);
      if (k > .4) sfx('boom', p, k, 1.5);
      shakeAt(p, .25 + k * .6);
      decal(u.pos, 1.2 + k * 1.8, 'venom', 9);
      for (let i = 0; i < n * 3; i++) { const a = rnd(6.283), s = rnd(4, 10); P(p.x, p.y, p.z, Math.cos(a) * s, rnd(2, 8), Math.sin(a) * s, rnd(.5, 1), .16, .03, 14, i % 3 ? EL.venom.l : EL.venom.l2, 1, { hdr: 2, add: .5, grav: 15 }); }
      ctxHurt(c, u, sp.dmg, { kb: v3(rnd(-2, 2), 4 + k * 5, rnd(-2, 2)) });
    });
    bubble(q, 1.1, EL.venom.c2, .18);
  }
  if (!any && e === me) ui.banner('', 'Nobody in sight is poisoned', 1.2);
};

// ---- Scorpion Sting
BURST_IN.scorpion = (c, t, r, D) => {
  runeCircle(t, EL.venom.c, r, D + .1);
  sfx('earth_c', t, 1);
  const f = flatDir(v3(c.e.pos.x - t.x, 0, c.e.pos.z - t.z)), base = v3(t.x + f.z * 3.4, t.y, t.z - f.x * 3.4), g = new THREE.Group(), n = 9, L = [], seg = lkGeo('vnSg', () => new THREE.SphereGeometry(1, 14, 10).scale(1, .8, 1.2)), dark = lkMat('vnSc', () => new THREE.MeshPhysicalMaterial({ color: '#4a2468', roughness: .25, clearcoat: 1, emissive: '#1c0a30', emissiveIntensity: .8 }));
  base.y = groundY(base.x, base.z, t.y);
  for (let i = 0; i < n; i++) { const o = new THREE.Mesh(seg, dark); o.castShadow = true; g.add(o); L.push(o); }
  const st = new THREE.Mesh(lkGeo('vnSt', () => new THREE.ConeGeometry(.3, 1.5, 10).translate(0, .6, 0)), fangM()), sac = new THREE.Mesh(G.sphL, slime());
  sac.scale.setScalar(.6);
  g.add(st, sac);
  fxImpact('earth', v3(base.x, base.y + .3, base.z), 1.4);
  debris(base, 10, 6, .2, '#6a5a70');
  const dur = D + .8, up = v3(base.x + (t.x - base.x) * .1, base.y + 6.4, base.z + (t.z - base.z) * .1), rest = v3(), tip = v3();
  addLive(g, dur, k => {
    const s = k * dur, rise = 1 - Math.pow(1 - clamp(s / (D * .7), 0, 1), 3), hit = Math.pow(clamp((s - D + .13) / .13, 0, 1), 3), out = clamp((s - D - .4) / .4, 0, 1);
    rest.set(up.x, base.y - 2 + (up.y - base.y + 2) * rise, up.z);
    tip.set(t.x, t.y + .6, t.z).lerp(rest, 1 - hit);
    if (hit < 1) tip.addScaledVector(f, -.6 * Math.sin(s * 9) * (1 - hit));
    const mid = v3(base.x + (base.x - t.x) * .35, base.y + 5.2 * rise, base.z + (base.z - t.z) * .35);
    L.forEach((o, i) => { const q = (i + .3) / n, a = 1 - q; o.position.set(a * a * base.x + 2 * a * q * mid.x + q * q * tip.x, a * a * base.y + 2 * a * q * mid.y + q * q * tip.y - out * 5, a * a * base.z + 2 * a * q * mid.z + q * q * tip.z); const b = .62 - q * .3; o.scale.setScalar(b); });
    L.forEach((o, i) => { if (i < n - 1) o.lookAt(L[i + 1].position); });
    sac.position.set(tip.x, tip.y + .5 - out * 5, tip.z);
    st.position.copy(sac.position);
    st.quaternion.setFromUnitVectors(UPV, _a.set(t.x - tip.x + .001, -1.2 - (tip.y - t.y), t.z - tip.z).normalize());
  });
};
BURST_OUT.scorpion = (c, t, r) => { decal(t, r, 'venom', 10); decal(t, r * .7, 'earth', 12); shakeAt(t, .8, 40); sfx('boom', t, .9, 1.2); debris(t, 10, 6, .18, '#6a5a70'); };
ORB_CORE.venom = () => { const g = new THREE.Group(), b = new THREE.Mesh(G.rock[2], lkMat('vnP', () => new THREE.MeshStandardMaterial({ color: '#6a8a1a', roughness: .3, emissive: '#5a7a00', emissiveIntensity: .8 }))); b.scale.setScalar(.6); g.add(b); for (let i = 0; i < 9; i++) { const o = new THREE.Mesh(G.sphL, i % 2 ? slime() : eyeM()), a = i * 2.4, y = i / 4.5 - .9, q = Math.sqrt(1 - y * y) * .55; o.position.set(Math.cos(a) * q, y * .55, Math.sin(a) * q); o.scale.setScalar(.13 + (i % 3) * .05); g.add(o); } return inGroup([1, 2, 0], g); };
CAST_FX.plaguebloom = c => { zones.push({ custom: true, u: T + c.sp.dur, step() { const g = c.orb && c.orb.position; if (g) for (let i = 0; i < 2; i++) fogPuff(g.x + rnd(-2.500, 2.500), g.y - 1, g.z + rnd(-2.500, 2.500), .9); return T < this.u; } }); };

// ---- Shed Skin: what is left behind looks just like them, for a moment
KIND.shed = c => {
  const { sp, e } = c, p = e.pos.clone(), yaw = e.yaw;
  for (const n of ['burn', 'poison', 'bleed', 'slow', 'root', 'float', 'heavy', 'blind', 'laugh', 'grab', ...NEW_AILS]) delete e.st[n];
  e.st.hidden = { u: T + sp.dur, v: 1 };
  e.st.haste = { u: T + sp.dur + .8, v: 1.45 };
  sfx('hiss', p, 1.6);
  sfx('venom_c', p, 1);
  const m = lkMat('vnH', () => new THREE.MeshPhysicalMaterial({ color: '#dfe8b0', transparent: true, opacity: .5, roughness: .3, side: THREE.DoubleSide, emissive: '#6a8a10', emissiveIntensity: .35 })), g = new THREE.Group();
  g.add(new THREE.Mesh(lkGeo('vnHb', () => lathe([[.46, 0], [.4, .3], [.28, .8], [.3, 1.2], [.16, 1.42], [.1, 1.48]], 26, .25, 7)), m), new THREE.Mesh(lkGeo('vnHh', () => lathe([[.07, 1.46], [.17, 1.56], [.17, 1.72], [.24, 1.78], [.1, 2], [.02, 2.3]], 20)), m));
  g.position.copy(p);
  g.rotation.y = yaw;
  addLive(g, 1.6, k => { const f = clamp((k - .35) / .65, 0, 1); g.scale.set(1 + f * .5, Math.max(.03, 1 - f * f), 1 + f * .5); g.rotation.z = f * .3; });
  for (let i = 0; i < 22; i++) fogPuff(p.x + rnd(-.8, .8), p.y, p.z + rnd(-.8, .8), .8);
  if (c.own) giveHeal(e, e, sp.heal * c.pw);
};

// ---- Hydra: three heads, each with its own ideas
// a neck in one piece, laid along a row of points every frame: scales over the back, broad plates down the throat, spines behind
const NECK = { rings: 40, sides: 14, spines: 13 };
function hydraNeck() {
  const { rings, sides, spines } = NECK, n = (rings + 1) * (sides + 1), g = new THREE.BufferGeometry(), uv = [], col = [], back = [], throat = [], group = new THREE.Group();
  g.own = true;
  for (let i = 0; i <= rings; i++) for (let j = 0; j <= sides; j++) {
    const plate = i % 2 ? 1 : .55;
    uv.push(j / sides * 3, i / rings * 5);
    col.push(plate, plate, plate);
    if (i < rings && j < sides) { const a = i * (sides + 1) + j, b = a + sides + 1; (j < 2 || j >= sides - 2 ? throat : back).push(a, a + 1, b, b, a + 1, b + 1); }
  }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex([...back, ...throat]);
  g.addGroup(0, back.length, 0);
  g.addGroup(back.length, throat.length, 1);
  const skin = new THREE.Mesh(g, [lkMat('vnNk', () => { const m = scaleM().clone(); m.map = scaleM().map.clone(); m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.needsUpdate = true; return m; }), lkMat('vnNt', () => { const m = bellyM().clone(); m.vertexColors = true; return m; })]), fins = new THREE.InstancedMesh(lkGeo('vnSp', () => new THREE.ConeGeometry(.13, .62, 5).scale(.45, 1, 1).translate(0, .28, 0)), lkMat('vnSpM', () => new THREE.MeshStandardMaterial({ color: '#8a4ab0', roughness: .4, emissive: '#3a1450', emissiveIntensity: .7 })), spines);
  for (const o of [skin, fins]) { o.castShadow = true; o.frustumCulled = false; group.add(o); }
  const curve = new THREE.CatmullRomCurve3(), c = v3(), t = v3(), x = v3(), z = v3(), nr = v3(), P2 = g.attributes.position, N2 = g.attributes.normal;
  return { o: group, lay(points, up) {
    curve.points = points;
    const end = points[points.length - 1], yaw = Math.atan2(end.x - points[0].x, end.z - points[0].z);
    for (let i = 0; i <= rings; i++) {
      const k = i / rings, r = (.66 - .3 * k + .1 * Math.exp(-k * 9)) * up * (i % 2 ? 1.035 : 1);
      curve.getPoint(k, c);
      curve.getPoint(Math.min(1, k + .02), t);
      curve.getPoint(Math.max(0, k - .02), nr);
      t.sub(nr).normalize();
      x.set(Math.cos(yaw), 0, -Math.sin(yaw)).addScaledVector(t, -(t.x * Math.cos(yaw) - t.z * Math.sin(yaw))).normalize();
      z.crossVectors(x, t);   // towards the throat
      for (let j = 0; j <= sides; j++) {
        const a = j / sides * 6.283, m = i * (sides + 1) + j;
        nr.copy(z).multiplyScalar(Math.cos(a)).addScaledVector(x, Math.sin(a));
        N2.setXYZ(m, nr.x, nr.y, nr.z);
        P2.setXYZ(m, c.x + nr.x * r, c.y + nr.y * r, c.z + nr.z * r);
      }
      if (i % 3 === 1 && (i - 1) / 3 < spines) { const f = (i - 1) / 3, s = (1.15 - k * .5) * up; nr.copy(z).negate().addScaledVector(t, -.45).normalize(); fins.setMatrixAt(f, _m.compose(_a.copy(c).addScaledVector(z, -r * .9), _q.setFromUnitVectors(UPV, nr), _s.setScalar(s))); }
    }
    P2.needsUpdate = N2.needsUpdate = fins.instanceMatrix.needsUpdate = true;
  }, drop() { fins.dispose(); } };
}
function hydraHead() {
  const g = new THREE.Group(), jaw = new THREE.Group(), top = new THREE.Mesh(lkGeo('vnHt', () => { const q = new THREE.SphereGeometry(1, 22, 14), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i); p.setXYZ(i, p.getX(i) * (.62 - z * .2), y < 0 ? y * .12 : y * .5, z * 1.15 + .35); } q.computeVertexNormals(); return q; }), scaleM()), low = new THREE.Mesh(lkGeo('vnHl', () => { const q = new THREE.SphereGeometry(1, 20, 12), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i); p.setXYZ(i, p.getX(i) * (.55 - z * .18), y > 0 ? y * .06 : y * .22, z * 1 + .45); } q.computeVertexNormals(); return q; }), bellyM());
  jaw.position.set(0, -.06, -.3);
  low.position.z = .3;
  jaw.add(low);
  g.add(top, jaw);
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(G.sphL, eyeM()), f = new THREE.Mesh(lkGeo('vnFg', () => new THREE.ConeGeometry(.07, .5, 8).rotateX(Math.PI)), fangM()), h = new THREE.Mesh(lkGeo('vnHd', () => new THREE.CircleGeometry(.95, 18, 0, Math.PI)), lkMat('vnHm', () => new THREE.MeshStandardMaterial({ color: '#7a3f9a', emissive: '#3a1450', emissiveIntensity: .8, side: THREE.DoubleSide })));
    e.scale.set(.11, .08, .14);
    e.position.set(s * .4, .3, .85);
    f.position.set(s * .24, -.22, 1.2);
    h.position.set(s * .12, -.35, -.42);
    h.rotation.set(0, s * .5, -s * 1.57);
    g.add(e, f, h);
  }
  g.traverse(o => { o.castShadow = true; });
  g.userData.jaw = jaw;
  return g;
}
KIND.hydra = (c, o, dir, t) => {
  const { sp, e } = c, D = sp.dur * (1 + .08 * (c.rk - 1)), H = [], f = flatDir(dir), side = v3(f.z, 0, -f.x);
  groundZone(t, 3.6, 'venom', D);
  liquidDisc(t, 3.4, D, '#26380a', '#c4ff1a', { bubbles: 1 });
  sfx('wake', t, 1.1, 1.5);
  sfx('hiss', t, 1.8, .6);
  shakeAt(t, 1, 60);
  fxImpact('venom', v3(t.x, t.y + .5, t.z), 3, true);
  debris(t, 18, 8, .28, '#5a5a4a');
  for (let i = 0; i < 3; i++) {
    const h = hydraHead(), neck = [], g = new THREE.Group(), tall = [4.2, 5.4, 4.5][i], off = (i - 1) * 1.7;
    const body = hydraNeck();
    for (let k = 0; k < 13; k++) neck.push(v3());
    g.add(body.o, h);
    const Z = { h, neck, at: v3(t.x, t.y, t.z), yaw: Math.atan2(f.x, f.z), n: T + 1 + i * .3, open: 0, u: null, seen: 0 };
    H.push(Z);
    addLive(g, D, (k, dt) => {
      const s = k * D, up = (1 - Math.pow(1 - clamp(s * 1.6 - i * .15, 0, 1), 3)) * clamp((D - s) * 2, 0, 1), sway = Math.sin(T * 1.9 + i * 2) * .5, lunge = Z.open * .9;
      const want = Z.u && alive(Z.u) ? Math.atan2(Z.u.pos.x - Z.at.x, Z.u.pos.z - Z.at.z) : Math.atan2(f.x, f.z) + sway * .5;
      Z.yaw += angDiff(Z.yaw, want) * Math.min(1, dt * 7);
      const fx = Math.sin(Z.yaw), fz = Math.cos(Z.yaw);
      Z.at.set(t.x + side.x * (off + sway * .5) + fx * (.9 + lunge * 1.4), t.y + tall * up + Math.sin(T * 2.7 + i) * .2 - lunge * .6 - 1.2 * (1 - up), t.z + side.z * (off + sway * .5) + fz * (.9 + lunge * 1.4));
      neck.forEach((q, j) => { const a = j / 12, b = 1 - a, mx = t.x + side.x * off * 1.3 - fx * 1.3, mz = t.z + side.z * off * 1.3 - fz * 1.3, my = t.y + tall * .8 * up; q.set(b * b * (t.x + side.x * off * .3) + 2 * a * b * mx + a * a * Z.at.x, b * b * (t.y - .6) + 2 * a * b * my + a * a * Z.at.y, b * b * (t.z + side.z * off * .3) + 2 * a * b * mz + a * a * Z.at.z); });
      body.lay(neck, Math.max(.05, up));
      Z.open = Math.max(0, Z.open - dt * 2.6);
      h.position.copy(Z.at);
      h.rotation.set(0, 0, 0);
      const aim = Z.u && alive(Z.u) ? midOf(Z.u) : _b.set(Z.at.x + fx * 6, Z.at.y - 1, Z.at.z + fz * 6).clone();
      h.lookAt(aim);
      h.scale.setScalar(Math.max(.01, .92 * up));
      h.userData.jaw.rotation.x = .12 + Z.open * .75;
      if (Math.random() < dt * 8) P(Z.at.x + fx, Z.at.y - .3, Z.at.z + fz, 0, -.5, 0, .8, .1, .04, 14, EL.venom.l, 1, { hdr: 1.500, grav: 8, add: .4 });
    }, () => body.drop());
  }
  const spit = Object.assign({}, sp, { kind: 'bolt', speed: 40, r: .38, g: 0, splash: 0, look: 'glob', home: 1.6, count: 1 });
  zones.push({ c, custom: true, u: T + D - .5, step() {
    for (const Z of H) {
      if (T < Z.n) continue;
      Z.n = T + .75;
      let b = null, bd = sp.r;
      for (const u of foes(e.team)) { const d = u.pos.distanceTo(t) + (H.some(q => q !== Z && q.u === u) ? 7 : 0); if (d < bd && los(Z.at, midOf(u))) { bd = d; b = u; } }
      Z.u = b;
      if (!b) continue;
      Z.open = 1;
      const q = midOf(b), v = b.vel || _n.set(0, 0, 0), k = Z.at.distanceTo(q) / 40 * .7;
      q.x += (v.x || 0) * k;
      q.z += (v.z || 0) * k;
      const d = q.sub(Z.at).normalize(), from = Z.at.clone().addScaledVector(d, 1.2);
      sfx('venom_c', from, 1);
      fxMuzzle('venom', from, d, 1.3);
      addShot(Object.assign({}, c, { sp: spit }), from, d.multiplyScalar(40), 0);
    }
    return T < this.u;
  } });
};

// ---- Black Tide
ZONE_IN.toxicflood = (c, t, r, D) => {
  liquidDisc(t, r, D, '#16240a', '#b0f000', { bubbles: 1 });
  liquidDisc(v3(t.x, t.y + .12, t.z), r * .8, D, '#2a1238', '#c86aff', { bubbles: 1 });
  sfx('surf', t, 1.4, .6);
  sfx('wake', t, .8, 1.3);
  shakeAt(t, .9, 60);
  for (let i = 0; i < 5; i++) { const a = i * 1.257, p = v3(t.x + Math.cos(a) * r * .6, t.y, t.z + Math.sin(a) * r * .6); after(.7 + i * .9, () => { fxImpact('venom', v3(p.x, groundY(p.x, p.z, p.y) + .4, p.z), 2.4, false); sfx('venom_i', p, 1.1, .7); burst(p, 34, { spd: [1, 4], up: 11, life: [.7, 1.300], s0: .24, s1: .06, tile: 14, c: EL.venom.l, c2: [.6, .2, .8], hdr: 1.300, add: .35, grav: 16 }); }); }
};
// the area is so big that a puff for every spark would lie dozens deep on the screen, where nobody can see more than the front few.
// So there are fewer of them, and each is thicker
ZONE_FX.toxicflood = (x, y, z) => {
  if (Math.random() < .3) fogPuff(x, y, z, 1.5, .9);
  else if (Math.random() < .4) P(x, y + .1, z, 0, rnd(.6, 1.5), 0, .9, .06, .28, 6, EL.venom.l, .8, { hdr: 1.4 });
};

RINGS.venom = { flow: [.07, '#5a8a00', '#d8ff6a', .05, 1], look: 'flask', n: 5, s: .62 };
