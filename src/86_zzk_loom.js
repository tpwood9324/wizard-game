// ============================================================ LOOMING: the Marrowmender as a giant, bent over the whole arena
// He stands outside the arena on the side the sun comes from, so his shadow falls across it. Everybody sees all of him.
// He himself looks down from the air and sees only his two hands. The caster's machine moves the hands and decides who is under them.
// It tells the others where they are a few times a second (the 'loomat' message)
const LOOMS = new Map();                                  // id -> what is going on for that wizard
const looming = e => !!(e && e.st && has(e, 'loom'));
const LOOM_IN = 2.1, LOOM_OUT = .75, LOOM_LEAD = 11;     // seconds to climb up and bend down, seconds to leave, and how far ahead of the dark hand the mouse can point
const LOOM_HIGH = .4;                                     // how high the hands are, beside the size of the arena
const LOOM_SLAM = [.6, 1];                              // when each hand lands on the edge as he climbs up: the right, then the left
const LOOM_FLY = 1;                                       // how long his own camera takes to get up into the air
const loomR = () => clamp(W.fallR || 36, 24, 76);
MOVERS.add('loom');                                       // never with a flag: nothing could stop him
OWN.add('loomat');
SHAPE.loomat = span(0, 4);
const keepIn = p => { const L = Math.hypot(p.x, p.z), R = loomR() + 2; if (L > R) { p.x *= R / L; p.z *= R / L; } return p; };

// ---- the giant: a body of his own (66_zzzz_giant.js), hung on the wizard so that it goes when he goes
function growLoom(e) {
  const m = e.model;
  if (m.loom) return m.loom;
  const b = makeGiant(BONE_TINT[weaponIn(e.skinCode || '', 'marrow') % BONE_TINT.length], TEAMS[e.team].col), g = b.loose, gone = m.dispose.bind(m);
  // he is far too thin to throw the shadow he should. This is never seen, only its shadow is
  const shade = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), UNSEEN_MAT);
  shade.position.set(0, .36, -.02); shade.scale.set(.5, .52, .24); shade.castShadow = true; shade.frustumCulled = false;
  b.chest.add(shade);
  b.root.visible = g.visible = false;
  scene.add(b.root, g);
  m.loom = { b, g, own: null };
  m.dispose = () => { shade.geometry.dispose(); b.dispose(); gone(); };
  return m.loom;
}
// made before the fight. Returns true if there was one to make
function readyLooms() {
  for (const e of ents.values()) if (e.school === 'marrow' && e.model && !e.model.loom) { const q = growLoom(e); prime(q.b.root); prime(q.g); return true; }
  return false;
}
const LOOM_OVER = .16;                                    // how far one hand rises at least when the arms cross, beside his size
// 0 while the arms are clear of each other, 1 when they cross. It compares how far left each arm is, level with the nearer hand
function loomCross(o, S) {
  const d = o.side, R = loomR(), near0 = Math.max(0, (o.l.x + o.r.x) * d.x + (o.l.z + o.r.z) * d.z) * .35, left = p => p.z * d.x - p.x * d.z, ahead = p => Math.max(.2 * S, R * .8 + near0 - (p.x * d.x + p.z * d.z));
  const al = ahead(o.l), ar = ahead(o.r), near = Math.min(al, ar), gap = lerp(.2 * S, left(o.l), near / al) - lerp(-.2 * S, left(o.r), near / ar);
  const k = 1 - smooth01(gap, .02 * S, .34 * S);
  if (!o.over || k < .05) o.over = al > ar ? 1 : -1;      // the hand reaching further goes on top. It stays so until they are apart again
  return k;
}
// how far the hand on top has to rise so that its straight arm clears the other one where they cross
const _s1 = v3(), _s2 = v3();
function loomLift(o, chest, hy, cross, S, dt) {
  const top = o.over > 0 ? o.l : o.r, low = o.over > 0 ? o.r : o.l;
  _s1.set(o.over * SHOULDER[0], SHOULDER[1], SHOULDER[2]).applyMatrix4(chest); _s2.set(-o.over * SHOULDER[0], SHOULDER[1], SHOULDER[2]).applyMatrix4(chest);
  const wx = o.side.x * .15 * S, wz = o.side.z * .15 * S;   // from the middle of the hand back to the wrist
  const ax = top.x + wx - _s1.x, az = top.z + wz - _s1.z, bx = low.x + wx - _s2.x, bz = low.z + wz - _s2.z, cx = _s2.x - _s1.x, cz = _s2.z - _s1.z, n = ax * bz - az * bx;
  let want = cross * LOOM_OVER * S;
  if (Math.abs(n) > 1e-4) {
    const t = (cx * bz - cz * bx) / n, u = (cx * az - cz * ax) / n;
    if (t > 0 && t < 1.15 && u > -.1 && u < 1.15) want = Math.max(want, cross * Math.min(.5 * S, (.205 * S - lerp(_s1.y, hy, t) + lerp(_s2.y, hy, u)) / Math.max(.25, t)));
  }
  o.lift = o.lift === undefined ? want : damp(o.lift, want, 7, dt);
  return o.lift;
}
// where he takes hold of the edge: the outermost solid ground on his side, a hand to the left and a hand to the right
function loomRim(d, sg) {
  const R = W.fallR || 36, S = loomR() * .92, w = sg * .34 * S;
  for (let k = 1.04; k > .6; k -= .02) {
    const x = d.x * R * k - d.z * w, z = d.z * R * k + d.x * w, y = groundAt(x, z, R * .3, .1);
    if (y > -5) return v3(x, y, z);
  }
  return v3(d.x * R - d.z * w, 0, d.z * R + d.x * w);
}
// how far below his place he still is, beside his size. He hangs under the edge, heaves himself up halfway, then all the way
const loomDeep = s => 2.7 - .7 * smooth01(s, .1, .8) - .9 * smooth01(s, .85, 1.25) - 1.1 * smooth01(s, 1.35, 1.85);
// what happens at the edge while he climbs. Everybody's own machine does this for itself
function loomClimb(L, s) {
  if (!L.dust && s > .05) { L.dust = 1; for (const p of L.rim) loomDust(p, .5); }
  for (let i = 0; i < 2; i++) if (!(L.slam & 1 << i) && s >= LOOM_SLAM[i]) {
    L.slam |= 1 << i;
    const p = L.rim[i];
    loomDust(p, 1);
    shock(_a.set(p.x, p.y + .3, p.z), 13, EL.marrow.c, .6);
    debris(p, 16, 13, .5, '#8d8171');
    shakeAt(p, 1, 130);
    sfx('loomslam', p, 2.2);
  }
  if (s > .9 && s < 1.9 && Math.random() < .5) { const p = L.rim[Math.random() < .5 ? 0 : 1]; P(p.x + rnd(-5, 5), p.y, p.z + rnd(-5, 5), rnd(-1, 1), rnd(-3, 1), rnd(-1, 1), rnd(.8, 1.5), rnd(1, 2), rnd(3, 5), 2, [.3, .26, .21], .35, { add: 0, fin: .2 }); }
}
function loomDust(p, k) {
  for (let i = 0; i < (Q ? 34 : 16) * k; i++) { const a = rnd(6.283), v = rnd(5, 15) * k; P(p.x + Math.cos(a) * 2, p.y + rnd(0, 1), p.z + Math.sin(a) * 2, Math.cos(a) * v, rnd(1, 7) * k, Math.sin(a) * v, rnd(.8, 1.7), rnd(1, 2), rnd(3.5, 6.5), 2, [.34, .29, .23], .45, { add: 0, drag: 2.2, fin: .1 }); }
}
const _ls = v3(), _lh = v3(), _le = v3(), _lp = v3(), _lm = new THREE.Matrix4(), _lx = v3(), _ly = v3(), _lz = v3();
// lays an arm bone from a to b. right: his right side, so that the elbow and the palm keep facing the way they should
function loomBone(o, a, b, long, S, right) {
  _bY.subVectors(a, b); const L = _bY.length() || 1; _bY.divideScalar(L);
  _bX.copy(right).addScaledVector(_bY, -right.dot(_bY)).normalize(); _bZ.crossVectors(_bX, _bY);
  o.position.copy(a); o.quaternion.setFromRotationMatrix(_lm.makeBasis(_bX, _bY, _bZ)); o.scale.set(S, L / long, S);
}
const _bX = v3(), _bY = v3(), _bZ = v3(), _side = v3();
// one hand while he climbs: up past the edge, down onto it, and at last off it and out over the arena. 'to' comes in as where it will work
function climbHand(o, i, s, S, F, to) {
  const p = o.rim[i], g = clamp((s - LOOM_SLAM[i] + .6) / .6, 0, 1), hit = clamp((g - .68) / .32, 0, 1), k = smooth01(s, 1.45 + i * .1, LOOM_IN);
  _lp.set(p.x, p.y + .1 * S + (g < .68 ? lerp(-1.6, .62, easeOut(g / .68)) : .62 * (1 - hit * hit)) * S, p.z).addScaledVector(F, (.06 - .2 * (1 - smooth01(g, .4, .9))) * S);
  to.lerpVectors(_lp, to, k);
  to.y += Math.sin(k * Math.PI) * .16 * S;
  return 1.35 * (1 - hit) + Math.sin(k * Math.PI) * -.35;
}
function poseLoom(o, dt) {
  const { e } = o, q = growLoom(e), s = T - o.t0, out = clamp((s - o.dur + LOOM_OUT) / LOOM_OUT, 0, 1), deep = Math.max(loomDeep(s), out * out * 2.3), climb = 1 - smooth01(s, 1.5, LOOM_IN), R = loomR(), S = R * .92, d = o.side, B = q.b, own = e === me && !REPLAY.on && !KC.on;
  if (q.own !== own) {   // his own body and arms cast their shadow for him, but he does not see them
    q.own = own;
    B.shell.material = own ? UNSEEN_MAT : B.skin;
    B.skinH.userData.own.uFade.value = own ? 1 : 0;
  }
  q.b.root.visible = q.g.visible = true;
  const bend = smooth01(s, 1.4, LOOM_IN + .3) * (1 - out), mx = (o.l.x + o.r.x) / 2, mz = (o.l.z + o.r.z) / 2, side = (mz * d.x - mx * d.z) / R, far = -(mx * d.x + mz * d.z) / R, cross = o.cross = loomCross(o, S) * bend;   // side: his left is +
  const back = R + .3 * S + Math.max(0, -far) * .75 * S;   // he drifts back when both hands come close to him, so that his arms always reach forward
  B.root.position.set(d.x * back, -.12 * S - deep * S, d.z * back);
  B.root.rotation.y = Math.atan2(-d.x, -d.z);
  B.root.scale.setScalar(S);
  B.body.position.set(0, Math.sin(T * .8) * .008, 0);
  B.body.rotation.set(.34 * bend, 0, 0);
  // bent this far forward, turning to a side is mostly a roll of the chest, and lifting the left shoulder is mostly a twist of it
  const cx = clamp(.82 + (far < 0 ? .62 : .16) * far, .4, 1) * bend * (1 - .3 * cross), lean = .34 * bend + cx, turn = side * .3, roll = cross * .34 * o.over;
  B.chest.rotation.set(cx, turn * Math.cos(lean) + roll * Math.sin(lean), roll * Math.cos(lean) - turn * Math.sin(lean));
  if (climb > 0) {   // pulling himself up: hunched, one shoulder first and then the other, his face turned up to the arena
    const pull = smooth01(s, .85, 1.1) * climb, sway = Math.sin((s - .9) * 6.5) * .16 * pull;
    B.chest.rotation.x += .5 * pull; B.chest.rotation.z += sway; B.chest.rotation.y -= sway * .7;
  }
  B.head.rotation.set(-.1 - .55 * climb + .12 * bend + .12 * Math.sin(T * .5), side * .3 - roll * .8 + Math.sin(T * .37) * .06, side * -.4);
  // the legs are sculpted the way he hovers, one straight and one drawn up. They only sway a little
  for (let i = 0; i < 2; i++) { bendBone(B.legs[i], Math.sin(T * .9 + i * 1.7) * .04 - .06 * bend); bendBone(B.knees[i], Math.sin(T * .8 + i) * .05); bendBone(B.feet[i], Math.sin(T * 1.1 + i * 2) * .06); }
  B.root.updateMatrixWorld(true);
  // hands flat over their pillars, fingers pointing away from him
  const F = _lz.set(-d.x, 0, -d.z), hs = S, hy = o.y = R * LOOM_HIGH;
  const lift = loomLift(o, B.chest.matrixWorld, hy, cross, S, dt);
  o.yl = hy + (o.over > 0 ? lift : 0); o.yr = hy + (o.over < 0 ? lift : 0);
  _ly.copy(F).negate();                                   // the hand's own up runs back along the arm
  _lx.crossVectors(_ly, UPV);
  _side.set(1, 0, 0).transformDirection(B.chest.matrixWorld);
  B.arms.forEach((a, i) => {
    const h = i ? o.l : o.r, sg = i ? 1 : -1;
    _ls.set(sg * SHOULDER[0], SHOULDER[1], SHOULDER[2]).applyMatrix4(B.chest.matrixWorld);
    _lh.set(h.x, (i ? o.yl : o.yr) + Math.sin(T * 1.1 + i * 2) * .25, h.z).addScaledVector(F, -.16 * S);
    let tip = 0;                                          // how far the fingers point up
    if (climb > 0) tip = climbHand(o, i, s, S, F, _lh);
    else if (out > 0) { const k = (1 - out) * (1 - out); _lp.copy(_ls).addScaledVector(UPV, -.6 * S).addScaledVector(F, .1 * S); _lh.lerpVectors(_lp, _lh, k); }
    a.H.position.copy(_lh);
    a.H.quaternion.setFromRotationMatrix(_lm.makeBasis(_lx, _ly, UPV));
    a.H.rotateX(-.12 + Math.sin(T * .9 + i) * .05 + tip);
    a.H.rotateY(sg * .05);
    a.H.scale.setScalar(hs);
    // the arm is as long as it has to be and stays straight, all but a slight bend up and out at the elbow
    const reach = _ls.distanceTo(_lh), out2 = _le.copy(UPV).multiplyScalar(.6).addScaledVector(_lx, sg), dir = _lp.subVectors(_lh, _ls).divideScalar(reach || 1);
    out2.addScaledVector(dir, -out2.dot(dir)).normalize().multiplyScalar(reach * .035).add(_ls).addScaledVector(dir, reach * .45);
    loomBone(a.A, _ls, _le, ARM_A, S, _side);
    loomBone(a.E, _le, _lh, ARM_B, S, _side);
    // fingers: open over the light, clawed over the dark, and hooked over the edge while he climbs
    const grip = climb > 0 ? clamp((s - LOOM_SLAM[i] + .1) / .15, 0, 1) * (1 - smooth01(s, 1.4 + i * .1, 1.7 + i * .1)) : 0, work = bend;
    a.fingers.forEach(([k1, k2], f) => {
      const w = Math.sin(T * 1.5 + f * .8 + i * 2) * .06, c1 = i ? -.1 : .02, c2 = i ? -.02 : .3;
      bendBone(k1, (c1 + w) * work + grip * (f ? .42 : .1)); bendBone(k2, (c2 + w * 1.3) * work + grip * .6);
    });
  });
}
function hideLoom(e) { const q = e.model && e.model.loom; if (q) q.b.root.visible = q.g.visible = false; }
// how the two pillars and the eclipse light him. a: how strong the pillars are
function lightGiant(L, a, gy) {
  const B = L.e.model.loom.b, y = lerp(gy, L.y, .45);
  B.set('uPL', v => v.set(L.l.x, y, L.l.z, a * .62)); B.set('uPD', v => v.set(L.r.x, y, L.r.z, a * .8));
  B.set('uBack', v => v.set(L.side.x * .9, .44, L.side.z * .9, ECL.k * .8));
}

// ============================================================ THE PILLARS
function pillarMat(dark) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: dark ? THREE.NormalBlending : THREE.AdditiveBlending, uniforms: { nz: NZ, t: WIND, a: { value: 0 }, H: { value: 10 } },
    vertexShader: 'varying vec2 u;varying float f;void main(){u=uv;vec4 m=modelMatrix*vec4(position,1.);f=abs(dot(normalize(mat3(modelMatrix)*normal),normalize(cameraPosition-m.xyz)));gl_Position=projectionMatrix*viewMatrix*m;}',
    fragmentShader: `varying vec2 u;varying float f;uniform float t,a,H;${RNOISE}void main(){float y=u.y*H,n=fbm(vec2(u.x*14.,y*.16${dark ? '+t*1.1' : '-t*1.3'}),999.),st=smoothstep(.42,.72,fbm(vec2(u.x*42.,y*.05${dark ? '+t*.7' : '-t*.9'}),999.)),rim=pow(1.-f,2.),foot=exp(-y*.35),top=smoothstep(1.,.72,u.y);
     ${dark ? 'vec3 c=mix(vec3(.012,.004,.03),vec3(.34,.07,.62),clamp(n*n*1.1+rim*.55-.12,0.,1.));float k=(.3+.5*n+.35*st+.3*foot)*top;gl_FragColor=vec4(c*(1.+st*.8),clamp(k,0.,.92)*a);' : 'vec3 c=mix(vec3(.1,1.,.45),vec3(.95,1.,.72),clamp(st*.7+foot*.4,0.,1.));float k=(.07+.22*n*n+.32*st*n+.28*rim+.35*foot)*(.35+.65*top);gl_FragColor=vec4(c*k*a,1.);'}}` });
  m.own = true;
  return m;
}
function poolMat2(dark) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: dark ? THREE.NormalBlending : THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, uniforms: { nz: NZ, t: WIND, a: { value: 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,a;${RNOISE}void main(){float d=length(u);if(d>1.)discard;float an=atan(u.y,u.x)${dark ? '+t*.5+3.*d' : '-t*.25'};vec2 q=vec2(cos(an),sin(an))*d;float n=fbm(q*4.+${dark ? 't*.05' : '-q*t*.12'},999.),rim=smoothstep(.86,.97,d)*smoothstep(1.,.985,d);
     ${dark ? 'vec3 c=mix(vec3(.01,.003,.025),vec3(.42,.1,.8),smoothstep(.5,.8,n)*.7+rim);gl_FragColor=vec4(c*(1.+rim*2.),a*(.82*smoothstep(1.,.75,d)+rim));' : 'vec3 c=mix(vec3(.12,1.,.5),vec3(1.,1.,.8),n*n);gl_FragColor=vec4(c*a*((.16+.4*n*n)*smoothstep(1.02,.5,d)+rim*1.5),1.);'}}` });
  m.own = true;
  return m;
}
function makePillar(dark) {
  const g = new THREE.Group(), c = new THREE.Mesh(lkGeo('mmPil', () => new THREE.CylinderGeometry(1, 1, 1, 56, 1, true).translate(0, .5, 0)), pillarMat(dark)), p = new THREE.Mesh(lkGeo('mmPool', () => new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2)), poolMat2(dark));
  c.renderOrder = 14; p.renderOrder = 10;
  c.frustumCulled = p.frustumCulled = false;
  g.add(c, p);
  return { g, c, p };
}
function placePillar(o, P2, at, a, r, top) {   // top: how high its hand is
  const gy = groundAt(at.x, at.z, o.y, .1), over = gy > -5, y0 = over ? Math.min(gy, 0) - .5 : -7, H = top - y0;
  P2.g.visible = a > .01;
  P2.c.position.set(at.x, y0, at.z);
  P2.c.scale.set(r, H, r);
  P2.c.material.uniforms.a.value = a;
  P2.c.material.uniforms.H.value = H;
  P2.p.visible = over;
  P2.p.position.set(at.x, gy + .08, at.z);
  P2.p.scale.setScalar(r);
  P2.p.material.uniforms.a.value = a;
  return over ? gy : y0;
}

// ============================================================ THE SPELL
KIND.loom = (c, o, dir, t) => {
  const { sp, e } = c, old = LOOMS.get(e.id), h = v3(W.sunDir.x, 0, W.sunDir.z);
  if (old) endLoom(old);
  if (h.lengthSq() < .01) h.set(0, 0, 1);
  h.normalize();
  for (const n of ['burn', 'poison', 'bleed', 'slow', 'root', 'heavy', 'blind', 'laugh', 'grab', 'float', 'light', ...NEW_AILS]) delete e.st[n];
  const L = { e, c, sp, t0: T, dur: sp.dur, side: h, l: keepIn(e.pos.clone()), r: keepIn(t.clone()), tl: null, tr: null, y: loomR() * LOOM_HIGH, tick: T + LOOM_IN, said: 0, hum: 0, rim: [loomRim(h, -1), loomRim(h, 1)], slam: 0, dust: 0, light: makePillar(false), dark: makePillar(true), marks: [] };
  L.tl = L.l.clone(); L.tr = L.r.clone();
  e.st.loom = { u: T + sp.dur, v: 1, t0: T };
  LOOMS.set(e.id, L);
  if (e.local) { e.dash = null; e.leap = null; e.vel.set(0, 0, 0); }
  scene.add(L.light.g, L.dark.g);
  L.light.g.visible = L.dark.g.visible = false;
  burst(v3(e.pos.x, e.pos.y + 1, e.pos.z), 50, { spd: [2, 9], up: 5, life: [.5, 1.2], s0: .16, s1: .03, tile: 14, c: EL.marrow.l, c2: BONE_L, hdr: 3, drag: 1.5 });
  sfx('loomrise', null, 1);
  eclipse(h, loomR(), sp.dur);
  if (e === me) { L.from = camera.position.clone(); L.fromQ = camera.quaternion.clone(); INPUT.fire = false; INPUT.cast = {}; if (!TOUCH.on) ui.banner('Looming', `${['fwd', 'left', 'back', 'right'].map(keyOf).join(' ')} moves the healing hand. The mouse moves the dark hand`, 3); else ui.banner('Looming', 'The stick moves the healing hand. Drag to move the dark one', 3); }
  zones.push({ c, custom: true, step(dt) { return stepLoom(L, dt); } });
};
function endLoom(L) {
  if (L.done) return;
  L.done = true;
  scene.remove(L.light.g, L.dark.g);
  for (const o of [L.light, L.dark]) { o.c.material.dispose(); o.p.material.dispose(); }
  for (const o of L.marks) scene.remove(o);
  if (LOOMS.get(L.e.id) === L) { LOOMS.delete(L.e.id); hideLoom(L.e); delete L.e.st.loom; }
  if (L.e === me) { CAM.jump = 1; FPV.on = false; }
}
EV.loomat = d => { const L = LOOMS.get(d[0]); if (!L || L.e.local) return; keepIn(L.tl.set(d[1], 0, d[2])); keepIn(L.tr.set(d[3], 0, d[4])); };
const slide = (p, to, most) => { const x = to.x - p.x, z = to.z - p.z, D = Math.hypot(x, z), k = D > most ? most / D : 1; p.x += x * k; p.z += z * k; };
function stepLoom(L, dt) {
  const { e, sp, c } = L, s = T - L.t0;
  if (L.done) return false;
  if (e.dead || s > L.dur || !looming(e) || !e.model) { endLoom(L); return false; }
  const on = s > LOOM_IN && s < L.dur - LOOM_OUT, V = sp.spd * dt;
  if (e.local) {
    if (on) { slide(L.l, L.tl, V); slide(L.r, L.tr, V); }
    if (T > L.said) { L.said = T + .09; bcast('loomat', [e.id, r2(L.l.x), r2(L.l.z), r2(L.r.x), r2(L.r.z)]); }
  } else { L.l.x = damp(L.l.x, L.tl.x, 9, dt); L.l.z = damp(L.l.z, L.tl.z, 9, dt); L.r.x = damp(L.r.x, L.tr.x, 9, dt); L.r.z = damp(L.r.z, L.tr.z, 9, dt); }
  if (s < LOOM_IN) loomClimb(L, s);
  poseLoom(L, dt);
  const a = smooth01(s, LOOM_IN - .35, LOOM_IN) * (1 - smooth01(s, L.dur - LOOM_OUT, L.dur - LOOM_OUT + .3)), r = sp.r * (1 + .05 * (c.rk - 1)), y1 = placePillar(L, L.light, L.l, a, r, L.yl), y2 = placePillar(L, L.dark, L.r, a, r * (1 + .012 * Math.sin(T * 5)), L.yr);
  lightGiant(L, a, y1);
  if (a > .3) {
    holdLight(L.light, _a.set(L.l.x, y1 + 3.5, L.l.z), EL.marrow.c, 130, r * 3);
    const far = camera.position.y > 25 ? 2.4 : 1;   // seen from the air, small sparks would be lost
    for (let i = 0; i < (Q ? 3 : 1); i++) {
      const q = rnd(6.283), w = Math.sqrt(Math.random()) * r;
      P(L.l.x + Math.cos(q) * w, y1 + rnd(0, 5), L.l.z + Math.sin(q) * w, 0, rnd(2, 6), 0, rnd(.6, 1.3), rnd(.07, .16) * far, .02, 14, Math.random() < .6 ? EL.marrow.l : EL.marrow.l2, 1, { hdr: 3, fin: .2 });
      const q2 = rnd(6.283), w2 = Math.sqrt(Math.random()) * r;
      P(L.r.x + Math.cos(q2) * w2, y2 + rnd(3, 10), L.r.z + Math.sin(q2) * w2, 0, rnd(-9, -4), 0, rnd(.5, 1), rnd(.5, 1.1), rnd(1.2, 2), 2, [.03, .008, .07], .6, { add: 0, fin: .2 });
    }
    if (T > L.hum) { L.hum = T + 1.1; sfx('loomhum', _a.set(L.l.x, y1 + 2, L.l.z), 1.4); }
  }
  if (on && T >= L.tick) {
    L.tick += .25;
    const under = (u, p) => Math.hypot(u.pos.x - p.x, u.pos.z - p.z) < r + (u.r || PR) * .5 && u.pos.y < L.y;
    if (c.own) {
      for (const u of matesOf(e)) if (under(u, L.l)) giveHeal(e, u, sp.heal * .25 * c.pw);
      for (const u of [...foes(e.team)]) if (under(u, L.r)) ctxHurt(c, u, sp.dmg * .25);
    }
  }
  if (e === me) loomMarks(L);
  return true;
}
ON_CLEAR.push(() => { for (const L of [...LOOMS.values()]) endLoom(L); });

// ============================================================ HIS OWN VIEW
// Straight down enough to see the whole arena, tilted just enough that each pillar shows in front of its hand
const LCAM = { at: v3(), to: v3(), q: new THREE.Quaternion(), dist: 60, sig: '', fov: 50, m: new THREE.Matrix4() };
function loomView(asp) {
  const L = me && LOOMS.get(me.id);
  if (!L || L.done || me.dead) return 0;
  const R = loomR(), d = L.side, s = T - L.t0, sig = W.map + asp.toFixed(2), tilt = 1.17;
  if (LCAM.sig !== sig) {   // far enough back that the edge of the arena just fits
    LCAM.sig = sig;
    const v = Math.tan(LCAM.fov * Math.PI / 360) * .97, h = v * asp, ct = Math.cos(tilt), st = Math.sin(tilt);
    let D = 20;
    for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283, x = Math.sin(a) * R, z = Math.cos(a) * R, up = z * st, deep = z * ct; D = Math.max(D, Math.abs(x) / h - deep, Math.abs(up) / v - deep); }
    LCAM.dist = D;
  }
  LCAM.to.set(0, 0, 0);
  LCAM.at.set(d.x * Math.cos(tilt), Math.sin(tilt), d.z * Math.cos(tilt)).multiplyScalar(LCAM.dist);
  LCAM.at.y += Math.sin(T * .6) * .5;
  LCAM.q.setFromRotationMatrix(LCAM.m.lookAt(LCAM.at, LCAM.to, UPV));
  const k = ease(clamp(s / LOOM_FLY, 0, 1)), back = ease(clamp((s - L.dur + .5) / .5, 0, 1));
  camera.position.lerpVectors(L.from, LCAM.at, k);
  camera.quaternion.copy(L.fromQ).slerp(LCAM.q, k);
  if (back > 0) camera.position.lerp(_a.set(me.pos.x, me.pos.y + 4, me.pos.z), back);
  if (me.model) me.model.root.visible = false;
  camP.copy(camera.position);
  CAM.jump = 1;
  return LCAM.fov;
}
// the keys. r, f: right and forward, as walking would have them
function loomSteer(r, f, dt) {
  const L = LOOMS.get(me.id);
  if (!L) return;
  const d = L.side, V = L.sp.spd;
  L.tl.set(L.l.x + (-d.x * f + d.z * r) * V * .2, 0, L.l.z + (-d.z * f - d.x * r) * V * .2);
  keepIn(L.tl);
}
// the mouse. True if it was for the hand and not for looking around
function loomLook(dx, dy) {
  if (!looming(me) || !LOOMS.has(me.id)) return false;
  const L = LOOMS.get(me.id), d = L.side, k = 2 * Math.tan(LCAM.fov * Math.PI / 360) * LCAM.dist / innerHeight * save.sens, r = dx * k, f = -dy * k * (save.inv ? -1 : 1);
  L.tr.x += -d.x * f + d.z * r;
  L.tr.z += -d.z * f - d.x * r;
  const x = L.tr.x - L.r.x, z = L.tr.z - L.r.z, D = Math.hypot(x, z);
  if (D > LOOM_LEAD) { L.tr.x = L.r.x + x / D * LOOM_LEAD; L.tr.z = L.r.z + z / D * LOOM_LEAD; }   // never far ahead, so turning back is always quick
  keepIn(L.tr);
  return true;
}
// rings round everybody he can see, so that people this small are still easy to find. The last one is where the dark hand is heading
const markRing = () => lkGeo('mmMr', () => new THREE.RingGeometry(.72, 1, 28).rotateX(-Math.PI / 2));
function loomMarks(L) {
  const U = [...allUnits()].filter(u => u !== me && alive(u) && !(u.team !== me.team && (has(u, 'hidden') || !u.lv && !u.minion))), s = LCAM.dist * .017;
  let i = 0;
  const ring = (x, y, z, col, k) => {
    let o = L.marks[i++];
    if (!o) { o = new THREE.Mesh(markRing(), lkMat('mmMark' + col, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.5), transparent: true, opacity: .9, depthTest: false, depthWrite: false }))); o.renderOrder = 20; scene.add(o); L.marks.push(o); }
    o.material = lkMat('mmMark' + col, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.5), transparent: true, opacity: .9, depthTest: false, depthWrite: false }));
    o.visible = true; o.position.set(x, y + .2, z); o.scale.setScalar(k);
  };
  for (const u of U) ring(u.pos.x, u.pos.y, u.pos.z, u.team === me.team ? FRIEND : ENEMY, s * (u.minion ? .7 : 1));
  if (Math.hypot(L.tr.x - L.r.x, L.tr.z - L.r.z) > 1.2) { const g = groundAt(L.tr.x, L.tr.z, L.y); ring(L.tr.x, g > -5 ? g : 0, L.tr.z, '#b46aff', s * .8); }
  for (; i < L.marks.length; i++) L.marks[i].visible = false;
}
// while anybody is up there: the ordinary reticle goes away for him
let crossOff = false;
EACH_FRAME.push(() => { const on = looming(me); if (on !== crossOff) { crossOff = on; $('cross').style.display = on ? 'none' : ''; } for (const e of ents.values()) if (looming(e) && e.model && e !== me) e.model.root.visible = false; });

// ============================================================ A COMPUTER WIZARD'S HANDS: light toward whoever is hurt most, dark toward the nearest enemies
function loomBot(e) {
  const L = LOOMS.get(e.id);
  if (!L || T < (L.think || 0)) return;
  L.think = T + .5;
  const M = matesOf(e).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0], F = [...foes(e.team)].filter(u => !u.minion && !has(u, 'hidden')).sort((a, b) => Math.hypot(a.pos.x - L.r.x, a.pos.z - L.r.z) - Math.hypot(b.pos.x - L.r.x, b.pos.z - L.r.z))[0];
  if (M) keepIn(L.tl.copy(M.pos)); 
  if (F) keepIn(L.tr.set(F.pos.x + rnd(-2, 2), 0, F.pos.z + rnd(-2, 2)));
}
