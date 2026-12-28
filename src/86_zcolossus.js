// ============================================================ RAISE THE BONE LORD: a giant tears out of the ground to its waist and breathes a beam that hunts by itself
const BL = { a: 3.1, b: 3.3, sh: [2, 5.1, 0], hand: [3.1, .15, 3.1], neck: [0, 5.45, .35], up: 1.15, open: .55 };   // arm lengths, shoulder, planted hand, neck, seconds to rise, seconds of roar before the beam
function boneParts() {
  if (boneParts.p) return boneParts.p; const M = (L, x) => mergeGeometries(L.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; })), T2 = (g, x, y, z) => g.translate(x, y, z), body = [], iron = [], skull = [], jaw = [], hand = [];
  const knob = (r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 18, 12).scale(sx, sy, sz), long = (L, r) => lathe([[0, -.06 * L], [r * 1.7, -.03 * L], [r * 1.9, .02 * L], [r * 1.2, .1 * L], [r * .85, .3 * L], [r * .8, .62 * L], [r * 1.15, .9 * L], [r * 1.8, .97 * L], [r * 1.5, 1.02 * L], [0, 1.05 * L]], 18);
  // spine, each bone with its spur
  for (let i = 0; i < 13; i++) { const y = -.9 + i * .48, z = -.55 - Math.sin(i / 12 * Math.PI) * .28; body.push(T2(knob(.34, 1.15, .62, 1), 0, y, z), T2(new THREE.ConeGeometry(.13, .6, 7).rotateX(-1.9), 0, y - .05, z - .5)); for (const s of [-1, 1]) body.push(T2(new THREE.ConeGeometry(.09, .45, 6).rotateZ(-s * 1.5), s * .45, y, z)); }
  // ribs close in front on the breastbone
  const W0 = [1.05, 1.36, 1.55, 1.64, 1.6, 1.42, 1.1]; for (let i = 0; i < 7; i++) { const y = 1.75 + i * .5, w = W0[i], r = curveTube([[.1, y + .3, -.72], [w * .7, y + .42, -.62], [w, y + .1, -.05], [w * .88, y - .32, .62], [i < 2 ? w * .55 : .16, y - (i < 2 ? .35 : .5), i < 2 ? .85 : 1.02]], .15, .085, 26, 8); body.push(r, mirrored(r)); }
  body.push(T2(lathe([[0, 0], [.16, .1], [.24, .6], [.2, 1.5], [.34, 2.3], [.2, 2.55], [0, 2.6]], 14).scale(1, 1, .45), 0, 2.15, 1.02));
  for (const s of [-1, 1]) { const c = curveTube([[s * .2, 4.75, 1], [s * .9, 5.05, .85], [s * 1.6, 5.15, .4], [s * 2, 5.15, .05]], .14, .16, 18, 8); body.push(c, T2(knob(.42), s * 2, 5.1, 0), T2(knob(.75, .9, 1.15, .22).rotateX(.15).rotateY(s * .5), s * 1.35, 4.3, -.75)); body.push(T2(new THREE.TorusGeometry(.75, .24, 8, 20, Math.PI).rotateX(-Math.PI / 2 + .3), s * .55, .1, -.1)); }
  // iron pauldrons with spikes, and a collar
  for (const s of [-1, 1]) { iron.push(T2(new THREE.SphereGeometry(.84, 24, 14, 0, 6.3, 0, 1.75).scale(1.05, .95, 1.1).rotateZ(-s * .6), s * 2.02, 4.98, 0)); iron.push(T2(new THREE.TorusGeometry(.84, .09, 8, 28).rotateX(Math.PI / 2).scale(1.05, 1, 1.1).translate(0, -.12, 0).rotateZ(-s * .6), s * 2.02, 4.98, 0)); for (let i = -1; i < 2; i++) iron.push(T2(new THREE.ConeGeometry(.13, .95 - Math.abs(i) * .25, 8).rotateX(i * .55).rotateZ(-s * .55), s * 2.52, 5.78 - Math.abs(i) * .1, i * .42)); }
  // skull: a sphere with the sockets, nose and cheeks pressed into it. The pivot is the neck
  { const g = new THREE.SphereGeometry(1, 72, 54), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const X = Math.abs(x); if (y < 0) { const k = -y; x *= 1 - k * .34; z = z * (1 - k * .12) + (z > 0 ? k * .16 : 0); } if (z > 0) { const e = Math.hypot((X - .36) / 1.05, (y - .02) / .9); if (e < .3) z -= Math.pow(1 - e / .3, .55) * .5; const br = Math.exp(-(((X - .36) / .3) ** 2) - ((y - .36) / .1) ** 2); z += br * .13; const ck = Math.exp(-(((X - .55) / .18) ** 2) - ((y + .34) / .12) ** 2); z += ck * .16; x += Math.sign(x) * ck * .08; const ns = Math.max(0, 1 - Math.hypot(x / (.13 - (y + .2) * .28), (y + .32) / .19)); z -= Math.pow(ns, .5) * .26; } if (y < -.5) y = -.5 - (-y - .5) * .35; p.setXYZ(i, x * .98, y * 1.12, z * 1.12); } g.computeVertexNormals(); skull.push(T2(g, 0, 1.15, .35)); }
  for (let i = 0; i < 12; i++) { const a = (i / 11 - .5) * 2.1, x = Math.sin(a) * .56, z = .55 + Math.cos(a) * .78; skull.push(T2(lathe([[0, -.3], [.035, -.26], [.07, -.1], [.062, .06]], 8).rotateY(a), x, .54, z)); }
  { const j = curveTube([[-.62, .28, -.1], [-.66, -.1, .1], [-.56, -.3, .55], [-.3, -.36, 1.02], [0, -.36, 1.16], [.3, -.36, 1.02], [.56, -.3, .55], [.66, -.1, .1], [.62, .28, -.1]], .14, .14, 46, 9); jaw.push(j, T2(knob(.22, 1.3, .8, .7), 0, -.42, 1.12)); for (let i = 0; i < 10; i++) { const a = (i / 9 - .5) * 1.9, x = Math.sin(a) * .52, z = .32 + Math.cos(a) * .8; jaw.push(T2(lathe([[.062, -.12], [.066, .02], [.03, .16], [0, .19]], 8), x, -.16, z)); } }
  // a crown of long iron spines
  const crown = []; crown.push(T2(new THREE.TorusGeometry(.93, .1, 8, 40).rotateX(Math.PI / 2 - .12), 0, 1.75, .3)); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, h = i % 2 ? .75 : 1.35; crown.push(T2(new THREE.ConeGeometry(.12, h, 7).translate(0, h / 2, 0).rotateX(.24).rotateY(a), Math.sin(a) * .93, 1.74 + Math.cos(a) * -.11, .3 + Math.cos(a) * .93)); }
  // hand, flat on the ground with the fingers dug in
  hand.push(knob(.42, 1.1, .5, 1.2)); for (let i = 0; i < 5; i++) { const a = (i - 2) * .36 + (i === 0 ? -.4 : 0), c = Math.sin(a), d = Math.cos(a), L = i === 0 ? .85 : 1.15; hand.push(curveTube([[c * .25, .05, d * .3], [c * L * .75, .42, d * L * .75], [c * L * 1.15, .3, d * L * 1.15], [c * L * 1.35, -.3, d * L * 1.35]], .13, .05, 16, 7), T2(knob(.13), c * L * .75, .42, d * L * .75)); }
  const f = [curveTube([[-.12, 0, 0], [-.24, 1.6, .02], [-.12, BL.b, 0]], .15, .15, 18, 8), curveTube([[.14, 0, 0], [.22, 1.6, -.02], [.1, BL.b, 0]], .11, .12, 18, 8), T2(knob(.3), 0, 0, 0), T2(knob(.32), 0, BL.b, 0)];
  return boneParts.p = { body: M(body), iron: M(iron), skull: M(skull), jaw: M(jaw), crown: M(crown), hand: M(hand), upper: long(BL.a, .2), fore: M(f) };
}
function beamMat(w, hot) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { nz: NZ, t: WIND, a: { value: 0 }, L: { value: 10 }, c: { value: new THREE.Color(hot ? '#eafff0' : EL.necro.c) }, c2: { value: new THREE.Color(hot ? '#8dffb0' : '#0c8f3c') } },
    vertexShader: 'varying vec2 u;varying float f;uniform float t,L;void main(){u=uv;vec3 q=position;float d=q.z*L;q.xy*=(.55+.45*min(1.,d*.35))*(1.+.09*sin(d*1.7-t*38.)+.06*sin(d*4.1-t*61.));vec4 m=modelMatrix*vec4(q,1.);f=clamp(abs(dot(normalize(mat3(modelMatrix)*normal+vec3(1e-5)),normalize(cameraPosition-m.xyz))),0.,1.);gl_Position=projectionMatrix*viewMatrix*m;}',
    fragmentShader: `varying vec2 u;varying float f;uniform float t,a,L;uniform vec3 c,c2;${RNOISE}void main(){float d=u.y*L;float n=fbm(vec2(u.x*6.+t*1.4,d*.55-t*16.),6.);float s=${hot ? 'f*f*(.75+.5*n)' : 'pow(max(f,.001),1.6)*smoothstep(.18,.85,n+f*.35)*1.2'};gl_FragColor=vec4(mix(c2,c,clamp(s,0.,1.))*s*a*${hot ? '1.5' : '1.1'},1.);}` }); m.own = true; return m;
}
function makeColossus(team) {
  const B = boneParts(), root = new THREE.Group(), rise = new THREE.Group(), head = new THREE.Group(), jaw = new THREE.Group(); root.add(rise);
  const bone = lkMat('bcB', () => pbr('rock', '#e9dfc2', { roughness: .72, emissive: '#0d2a16', emissiveIntensity: .8 })), iron = lkMat('bcI', () => pbr('metal', '#4b4a52', { roughness: .5 })), eye = gm('#4dff86', 6); eye.own = true; const add = (g, m, p) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  add(B.body, bone, rise); add(B.iron, iron, rise); head.position.set(...BL.neck); head.scale.setScalar(1.32); rise.add(head); add(B.skull, bone, head); add(B.crown, iron, head); jaw.position.set(0, .5, .1); head.add(jaw); add(B.jaw, bone, jaw);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(G.sphL, eye); e.scale.setScalar(.15); e.position.set(s * .35, 1.17, 1.02); head.add(e); } const heart = new THREE.Mesh(G.sphL, eye); heart.scale.setScalar(.42); heart.position.set(0, 3.5, .05); rise.add(heart); const maw = new THREE.Mesh(G.sphL, eye); maw.position.set(0, .45, .75); maw.scale.setScalar(.01); head.add(maw);
  const arms = [-1, 1].map(s => ({ s, u: add(B.upper, bone, root), f: add(B.fore, bone, root), h: add(B.hand, bone, root) })); const sh = v3(), hp = v3(), el = v3(), d = v3(), pole = v3(), Y = v3(0, 1, 0), aim = (o, a, b, L) => { o.position.copy(a); d.subVectors(b, a); const k = d.length(); o.quaternion.setFromUnitVectors(Y, d.normalize()); o.scale.set(1, k / L, 1); };
  return { root, rise, head, jaw, maw, heart, eye, pose(up, hands) { // up: 0 underground, 1 at full height. hands: how far the hands have broken through
    rise.position.y = -8.6 * (1 - up); for (const A of arms) { sh.set(A.s * BL.sh[0], BL.sh[1] + rise.position.y, BL.sh[2]); hp.set(A.s * BL.hand[0], BL.hand[1] - 2.4 * (1 - hands), BL.hand[2]); A.h.position.copy(hp); d.subVectors(sh, hp); const D = Math.min(d.length(), (BL.a + BL.b) * .995); d.normalize(); const x = (BL.b * BL.b - BL.a * BL.a + D * D) / (2 * D), y = Math.sqrt(Math.max(0, BL.b * BL.b - x * x)); pole.set(A.s, .25, -.1); pole.addScaledVector(d, -pole.dot(d)).normalize(); el.copy(hp).addScaledVector(d, x).addScaledVector(pole, y); aim(A.f, hp.setY(hp.y + .15), el, BL.b); aim(A.u, sh, el, BL.a); A.h.rotation.y = A.s * .25; } } };
}
const _bd = v3(), _bq = v3(), _bt = new THREE.Quaternion(), _b0 = new THREE.Quaternion();
// swing a direction part of the way to another at a steady rate, even when they point opposite ways
const turnTo = (d, to, k) => d.applyQuaternion(_b0.identity().slerp(_bt.setFromUnitVectors(d, to), k)).normalize();
// who the giant goes for: whoever it can see and swing onto soonest, wizards before their summons. It stays on them until they die, hide or get behind a wall
function bonePrey(team, mouth, dNow, range, was) {
  let best = null, low = 1e9;
  for (const u of foes(team)) {
    if (has(u, 'hidden')) continue;
    const p = midOf(u);
    if (p.distanceTo(mouth) > range || !los(mouth, p)) continue;
    let score = p.sub(mouth).angleTo(dNow);
    if (u.minion) score += 4;
    if (u === was) score -= 3.5;
    if (score < low) { low = score; best = u; }
  }
  return best;
}
KIND.colossus = (c, o, dir, t) => {
  const { sp, e } = c, el = EL.necro, D = sp.dur, t1 = BL.up + BL.open, t2 = t1 + D, end = t2 + 1.3, M = makeColossus(e.team), yaw0 = Math.atan2(dir.x, dir.z), at = t.clone(); M.root.position.copy(at); M.root.rotation.y = yaw0; M.pose(0, 0);
  const beam = new THREE.Group(), g = lkGeo('bcC', () => new THREE.CylinderGeometry(1, 1, 1, 22, 40, true).rotateX(Math.PI / 2).translate(0, 0, .5)), out = new THREE.Mesh(g, beamMat(1, false)), core = new THREE.Mesh(g, beamMat(1, true)); beam.add(out, core); out.renderOrder = 15; core.renderOrder = 16; beam.visible = DRY.on; const live1 = addLive(M.root, end + 1), live2 = addLive(beam, end + 1);
  groundZone(at, 4.6, 'necro', t2); decal(at, 5, 'necro', end + 6); runeCircle(at, el.c, 4.4, BL.up); sfx('bone_rise', at, 2.4); shakeAt(at, .7, 60); debris(at, 14, 9, .34, '#8a8272');
  const dNow = v3(dir.x, 0, dir.z).normalize(), mouth = v3(), hit = v3(); let s = 0, tick = 0, roar = 0, fired = 0, burnT = 0, slam = 0, cut = 0, prey = null, look = 0;
  zones.push({ c, custom: true, u: T + end + 1, step(dt) {
    s += dt; if (e.dead && !cut && s < t2) { cut = 1; s = Math.max(s, t2); } if (s > end) { live1.dead = live2.dead = true; return false; }
    const ez = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3), sink = clamp((s - t2 - .15) / 1.1, 0, 1), up = ez((s - .22) / (BL.up - .22)) * (1 - sink * sink), hands = ez(s / .3) * (1 - clamp((s - t2 - .75) / .5, 0, 1)); M.pose(up, hands);
    if (s < BL.up || sink > 0) { shakeAt(at, dt * 1.6, 45); for (let i = 0; i < (Q ? 5 : 2); i++) { const a = rnd(6.28), r = rnd(1, 3.4); P(at.x + Math.cos(a) * r, at.y + .2, at.z + Math.sin(a) * r, Math.cos(a) * 2, rnd(2, 6), Math.sin(a) * 2, rnd(.5, 1.1), .5, 1.7, 2, [.3, .27, .22], .6, { add: 0, grav: 7 }); } }
    if (!slam && s > .35) { slam = 1; fxImpact('earth', at, 1.5, true); shock(at, 5, el.c, .5); inRadius(c, at, 3.6, u => ctxHurt(c, u, 26, { kb: away(u, at, 11, 7) }), 5); }
    // it turns its head after its prey: at sp.turn once it is nearly on them, faster while swinging round to somebody new. The body follows when the neck runs out
    const charge = clamp((s - BL.up) / BL.open, 0, 1), on = s > t1 && s < t2; M.head.localToWorld(mouth.set(0, .42, 1.1)); if (s > BL.up * .6 && s < t2 && !e.dead) {
      if (s > look || (prey && !alive(prey))) { look = s + .15; prey = bonePrey(e.team, mouth, dNow, sp.range, prey); }
      if (prey) { _bd.copy(midOf(prey)).sub(mouth).normalize(); const an = dNow.angleTo(_bd), m = sp.turn * dt * (on && an < .3 ? 1 : 2.5); if (an > 1e-4) turnTo(dNow, _bd, Math.min(1, m / an)); }
    }
    const y = Math.atan2(dNow.x, dNow.z), off = angDiff(M.root.rotation.y, y); if (Math.abs(off) > .5) M.root.rotation.y += off - Math.sign(off) * .5; const k = angDiff(M.root.rotation.y, y), pitch = -Math.asin(clamp(dNow.y, -1, 1)); M.head.rotation.set(pitch - .5 * Math.sin(charge * Math.PI) * (on ? 0 : 1), k, 0, 'YXZ'); M.jaw.rotation.x = (.12 + .62 * (on ? 1 : charge * charge)) * (1 - sink); if (on) { M.head.rotation.x += rnd(-.012, .012); M.head.rotation.y += rnd(-.012, .012); }
    M.eye.emissiveIntensity = 4 + Math.sin(T * 9) + charge * 2.5 * (1 - sink); M.heart.scale.setScalar(.36 + .12 * Math.sin(T * 7) + charge * .12); M.maw.scale.setScalar(Math.max(.01, on ? .5 + rnd(.12) : charge * .42 * (1 - sink))); holdLight(this, v3(at.x, at.y + 4 * up, at.z), el.c, 40 + charge * 45, 16);
    if (!roar && s > BL.up) { roar = 1; sfx('bone_roar', mouth, 2.6); shakeAt(at, .8, 60); wave(mouth, 1.2, .6); } if (charge > 0 && !on && s < t1) for (let i = 0; i < (Q ? 6 : 3); i++) { const a = rnd(6.28), b = rnd(-1, 1), r = rnd(1.5, 3.2), x = Math.cos(a) * r, z = Math.sin(a) * r; P(mouth.x + x, mouth.y + b * 2, mouth.z + z, -x * 3, -b * 6, -z * 3, .3, .12, .3, 14, el.l, 1, { hdr: 3 }); }
    beam.visible = on; if (!on) return true;
    if (!fired) { fired = 1; sfx('bone_beam', mouth, 2.6, 1); shakeAt(at, 1, 80); FX.chroma = Math.max(FX.chroma, .7 * clamp(1 - camera.position.distanceTo(mouth) / 40, 0, 1)); shock(at, 9, el.c, .6); }
    hit.copy(mouth).addScaledVector(dNow, sp.range); const f = ray(mouth, hit, .12), n = f < 1 ? RH.n.clone() : null; hit.lerpVectors(mouth, hit, f); const L = mouth.distanceTo(hit), g0 = Math.min(1, (s - t1) * 7) * Math.min(1, (t2 - s) * 6); beam.position.copy(mouth); beam.lookAt(hit); out.scale.set(sp.w * 1.55 * g0, sp.w * 1.55 * g0, L); core.scale.set(sp.w * .72 * g0, sp.w * .72 * g0, L); for (const q of [out, core]) { q.material.uniforms.L.value = L; q.material.uniforms.a.value = g0; }
    for (let i = 0; i < (Q ? 7 : 3); i++) { const q = rnd(L), a = rnd(6.28), r = sp.w * rnd(.6, 1.3); _bq.copy(mouth).addScaledVector(dNow, q); P(_bq.x + Math.cos(a) * r, _bq.y + Math.sin(a) * r, _bq.z, dNow.x * 14, dNow.y * 14 + rnd(1), dNow.z * 14, rnd(.25, .6), i % 3 ? .1 : .3, .04, i % 3 ? 14 : 11, el.l, i % 3 ? .9 : .3, { hdr: 1.8 }); }
    if (n) { burst(hit, Q ? 7 : 3, { spd: [3, 10], up: 4, life: [.3, .8], s0: .22, s1: .03, tile: 14, c: el.l, c2: [.9, 1, .9], hdr: 3, grav: 10 }); P(hit.x, hit.y, hit.z, 0, 0, 0, .06, 1.9, 2.4, 0, el.l, .4, { hdr: 1.4 }); if (T > burnT) { burnT = T + .13; if (n.y > .7) decal(hit, 1.7, 'necro', 7); fxImpact('necro', hit.clone(), 1.5, true); } } shakeAt(hit, dt * 2.2, 26); shakeAt(at, dt * 1.2, 40);
    if (T > tick) { tick = T + .15; for (const u of foes(e.team)) { const in1 = segUnit(mouth, hit, u, sp.w * .9) >= 0, in2 = !in1 && Math.hypot(u.pos.x - hit.x, u.pos.y + 1 - hit.y, u.pos.z - hit.z) < 2.8; if (in1 || in2) ctxHurt(c, u, sp.dmg * .15 * (in1 ? 1 : .5), { kb: in1 ? v3(dNow.x * 1.6, 0, dNow.z * 1.6) : null, leech: sp.leech }); } }
    return true;
  } });
};

// ---- the Mountain Golem's fists and boulders. Whoever runs it decides who is hit, everyone sees them
SHAPE.slam = [0]; SHAPE.rock = [0, 1, 2, 3, 4, 5, 6, 7]; FROM_HOST.add('slam'); FROM_HOST.add('rock');
EV.slam = d => { const m = minions.get(d[0]); if (!m) return; if (m.kind === 'twins') { twinSlam(m); return; } if (m.kind === 'ratking') { ratSlam(m); return; } const p = m.pos, R = UNIT[m.kind].slam || 4; shock(p, R + 1, EL.earth.c, .45); fxImpact('earth', p.clone(), 1.8, true); decal(p, R * .8, 'earth', 9); debris(p, 12, 8, .26, '#8d7d60'); shakeAt(p, .7, 34); sfx('boom', p, 1.2, 1.2); for (let i = 0; i < 8; i++) { const a = i * .785 + rnd(.3), x = p.x + Math.cos(a) * R * .7, z = p.z + Math.sin(a) * R * .7; if (groundAt(x, z, p.y + 1) > p.y - 1) spike(v3(x, p.y, z), rnd(.6, 1.2), 'earth', 0, .7, rnd(6.28)); } };
EV.rock = d => {
  const m = minions.get(d[0]); if (!m) return; const a = v3(d[1], d[2], d[3]), b = v3(d[4], d[5], d[6]), D = clamp(d[7], .2, 3), wait = .3, o = new THREE.Mesh(G.rock[2], lkMat('glR', () => pbr('rock', '#a89070'))); o.castShadow = true; o.scale.setScalar(.01); sfx('earth_c', a, 1.4, .7); const h = 1.5 + a.distanceTo(b) * .11, team = m.team, id = m.id, sp = m.sp, dmg = m.dmg * UNIT[m.kind].rock;
  addLive(o, D + wait, (k, dt) => { const s = k * (D + wait), q = clamp((s - wait) / D, 0, 1); o.scale.setScalar(.95 * Math.min(1, s / wait)); o.position.lerpVectors(a, b, q); o.position.y += Math.sin(q * Math.PI) * h; o.rotation.x += dt * 7; o.rotation.z += dt * 4; if (q > 0) P(o.position.x, o.position.y, o.position.z, rnd(-.5, .5), rnd(.5), rnd(-.5, .5), .6, .5, 1.2, 2, [.42, .36, .27], .4, { add: 0 }); },
    () => { if (!MS || MS.ph !== 'fight') return; fxImpact('earth', b.clone(), 2, true); shock(b, 3.4, EL.earth.c, .4); decal(b, 2.4, 'earth', 9); debris(b, 10, 8, .24, '#8d7d60'); shakeAt(b, .5, 24); sfx('earth_i', b, 1.6); if (sp && drives(m)) for (const u of foes(team)) { const L = Math.hypot(u.pos.x - b.x, u.pos.z - b.z); if (L < 3.2 && Math.abs(u.pos.y - b.y) < 2.5 && los(v3(b.x, b.y + .6, b.z), v3(u.pos.x, u.pos.y + 1, u.pos.z))) { const k = away(u, b, 8, 4.5); minionHit([id, u.id, sp.i, +(dmg * (1 - .4 * L / 3.2)).toFixed(1), r2(k.x), r2(k.y), r2(k.z), 0, 0, 0, 0]); } } });
};

// ---- a skeleton archer's arrow. Walls, domes and wind stop it like any other shot
SHAPE.arrow = [0, 1, 2, 3, 4, 5, 6]; FROM_HOST.add('arrow');
EV.arrow = d => {
  const m = minions.get(d[0]); if (!m) return; const p = v3(d[1], d[2], d[3]), v = v3(d[4], d[5], d[6]).sub(p), id = m.id, team = m.team, sp = m.sp, dmg = m.dmg; if (v.length() < .1) return; v.setLength(46);
  const o = new THREE.Mesh(lkGeo('arG', () => mergeGeometries([new THREE.CylinderGeometry(.018, .018, .85, 6), new THREE.ConeGeometry(.045, .14, 6).translate(0, .48, 0), new THREE.BoxGeometry(.13, .16, .006).translate(0, -.36, 0), new THREE.BoxGeometry(.006, .16, .13).translate(0, -.36, 0)].map(g => g.toNonIndexed()))), lkMat('arM', () => gm('#5dff8a', 1.6, { color: '#c9bd9a' }))); o.position.copy(p); o.quaternion.setFromUnitVectors(_c.set(0, 1, 0), _bd.copy(v).normalize()); sfx('blade_c', p, .5, 1.7);
  const s = { team, v }, q = v3(), L = addLive(o, 1.1, (k, dt) => { if (!dt || L.dead) return; q.copy(p).addScaledVector(v, dt); const f = ray(p, q, .04); let end = f < 1; if (end) q.lerpVectors(p, q, f); if (curtainStops(s, p, q)) end = true; for (const D of domes) if (D.team !== team && D.u > T && p.distanceTo(D.p) > D.r && q.distanceTo(D.p) <= D.r) { end = true; D.hit = 1; } for (const z of zones) if (z.c && z.c.sp && z.c.sp.swirl && z.c.e.team !== team && z.u > T && q.distanceTo(z.c.e.pos) < z.c.sp.r) end = true;
    if (!end || f < 1) for (const u of foes(team)) if (segUnit(p, q, u, .1) >= 0) { end = true; if (MS.ph === 'fight' && sp && drives(m)) minionHit([id, u.id, sp.i, dmg, r2(v.x * .04), .6, r2(v.z * .04), 0, 0, 0, 0]); break; }
    p.copy(q); o.position.copy(p); P(p.x, p.y, p.z, 0, 0, 0, .16, .1, .02, 0, EL.necro.l, .5, { hdr: 1.6 }); if (end) { L.dead = true; burst(p, 6, { spd: [1, 4], life: [.2, .4], s0: .06, s1: .01, tile: 14, c: EL.necro.l, hdr: 2.5 }); sfx('necro_i', p, .35, 1.7); } });
};
