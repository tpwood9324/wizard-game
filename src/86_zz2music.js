// ============================================================ THE MAESTRO: main spells build a crescendo, everything else spends it. Keeps its own time, whatever the game is playing
const TUNE = [1, 1.125, 1.25, 1.5, 1.6667, 1.5, 1.25, 2, 1.6667, 1.5, 1.125, 1.25];   // one major pentatonic phrase, an octave up from A
const lacquer = () => lkMat('muL', () => new THREE.MeshPhysicalMaterial({ color: '#0d0b12', roughness: .12, clearcoat: 1, envMapIntensity: 1.6 })), ivoryM = () => lkMat('muI', () => new THREE.MeshStandardMaterial({ color: '#f6f0e2', roughness: .3 })), goldM = () => lkMat('muG', () => gm('#8a5a08', .7, { color: '#f0c04a', metalness: .85, roughness: .22 })), neon = (k = 0) => lkMat('muN' + k, () => gm(k ? EL.music.c2 : EL.music.c, 4)), ampM = () => lkMat('muA', () => new THREE.MeshStandardMaterial({ color: '#1b1822', roughness: .8 }));
const spin3 = (g, rx, ry = 0, rz = 0) => { g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); return g; };

LOOK.note = () => {
  const k = LOOK.noteN = ((LOOK.noteN || 0) + 1) % 2, g = lkGeo('muNote', () => mergeGeometries([new THREE.SphereGeometry(.17, 16, 12).scale(1.25, .85, .7).rotateZ(.35), new THREE.CylinderGeometry(.03, .03, .72, 8).translate(.17, .36, 0), new THREE.CylinderGeometry(.03, .03, .34, 8).rotateZ(.9).translate(.29, .62, 0), new THREE.CylinderGeometry(.03, .03, .22, 8).rotateZ(.3).translate(.41, .44, 0)].map(q => q.toNonIndexed())).translate(-.08, -.25, 0));
  return inGroup([0, 5, 0], new THREE.Mesh(g, neon(k)));
};
LOOK.cymbal = () => { const g = lkGeo('muCym', () => lathe([[0, .1], [.09, .09], [.12, .04], [.4, .01], [.56, -.03]], 40)), o = new THREE.Mesh(g, goldM()), q = new THREE.Mesh(g, goldM()); q.rotation.x = Math.PI; o.castShadow = true; return inGroup([0, 30, 0], o, q); };

// ---- how sound looks
TRAIL.music = (x, y, z, v, big) => { P(x, y, z, rnd(-.4, .4), rnd(-.2, .6), rnd(-.4, .4), rnd(.3, .6), .08 * big, .02, 14, pick(NOTE_COLS), 1, { hdr: 2 }); };
IMPACT.music = (p, s) => {
  for (let i = 0; i < 2 + s * 2; i++) musicBit(v3(p.x + rnd(-.5, .5) * s, p.y + rnd(-.3, .5) * s, p.z + rnd(-.5, .5) * s), rnd(.8, 2.200));
  burst(p, 14 * s, { spd: [2, 8 * s], life: [.25, .6], s0: .07, s1: .01, tile: 1, c: EL.music.l, c2: EL.music.l2, hdr: 4, str: .13, drag: 3 });
  for (let i = 0; i < 2; i++) P(p.x, p.y, p.z, 0, 0, 0, .22 + i * .13, .3 * s, (1.700 + i) * s, 6, NOTE_COLS[Math.floor(rnd(4))], .9, { hdr: 1.800 });
};
DECALS.music = (g, blot) => { blot('#120a2c', 30, 66, 26); g.strokeStyle = '#7fe9ff'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-92, -32 + i * 16); g.bezierCurveTo(-30, -52 + i * 16, 30, -12 + i * 16, 92, -32 + i * 16); g.stroke(); } g.fillStyle = '#ff9df0'; for (const [x, y] of [[-50, 0], [-8, -14], [34, 10]]) { g.beginPath(); g.ellipse(x, y, 10, 7, -.4, 0, 7); g.fill(); g.fillRect(x + 7, y - 40, 3, 40); } };
// each cast of a main spell plays the next note of the tune. A pause starts it over
function nextNote(e, o, loud) { e.noteN = T - (e.noteT || -9) < 1.6 ? (e.noteN + 1) % TUNE.length : 0; e.noteT = T; sfx('note', o, loud, TUNE[e.noteN]); }
CAST_FX.resonance = (c, o) => nextNote(c.e, o, .5);
CAST_FX.arpeggio = (c, o) => { nextNote(c.e, o, .85); const n = c.e.noteN; for (const i of [1, 2]) after(i * .07, () => sfx('note', o, .6, TUNE[(n + i * 2) % TUNE.length])); };
CAST_FX.cymbal = (c, o) => { nextNote(c.e, o, .85); sfx('parry', o, .3, .8); };
CAST_FX.allegro = c => { for (let i = 0; i < 5; i++) after(i * .07, () => sfx('note', c.e.pos, .7, TUNE[i] * 1.5)); };
const rings3 = (o, dir, r, n = 4, gap = .06) => { for (let i = 0; i < n; i++) after(i * gap, () => soundRing(o.clone().addScaledVector(dir, 1 + i * 2.2), dir, r * (.35 + i / n), i % 2 ? EL.music.c2 : EL.music.c, .5)); };
// a ring of sound standing in the air, facing along dir
function soundRing(p, dir, r, col, dur) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(2.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  m.own = true;
  const o = new THREE.Mesh(lkGeo('muRing', () => new THREE.TorusGeometry(1, .035, 6, 48)), m);
  o.position.copy(p);
  o.lookAt(_a.copy(p).add(dir));
  o.renderOrder = 14;
  return addLive(o, dur, (k, dt) => { o.position.addScaledVector(dir, dt * 9); o.scale.setScalar(r * (.4 + k)); m.opacity = (1 - k) * (1 - k); });
}
GUST_FX.powerchord = (c, o, dir) => {
  const { sp } = c;
  sfx('chord', o, 1.7);
  rings3(o, dir, 3.4, 6, .035);
  for (let i = 0; i < 5; i++) { const a = (i - 2) * sp.ang * .4, d = dir.clone().applyAxisAngle(_c.set(0, 1, 0), a); lightning(o, o.clone().addScaledVector(d, sp.range), i % 2 ? EL.music.c2 : EL.music.c, .16, .35, .05); }
};
CAST_FX.facemelter = (c, o, dir) => { sfx('chord', o, 1.6, 2); for (let i = 0; i < 9; i++) after(i * .045, () => sfx('note', o, .8, 2 + (i * 5 % 7) * .22)); for (let i = 1; i < 9; i++) after(i * .025, () => soundRing(o.clone().addScaledVector(dir, i * 4), dir, .9 + i * .12, i % 2 ? EL.fire.c : EL.music.c2, .5)); };

// ---- Resonance: while the button is held, a field of sound goes wherever the Maestro goes
const RESO_VERT = 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// waves running outward over the floor. n: the crescendo, 0 to 1. side: the edge says whose it is
const RESO_FLOOR = `varying vec2 u;uniform float t,a,n,r;uniform vec3 c,c2,side;void main(){vec2 p=u*2.-1.;float d=length(p);if(d>1.)discard;
  float w=d*r*.75-t*3.4,b=fract(w),k=smoothstep(.55,.97,b)*(1.-smoothstep(.97,1.,b));
  vec3 q=mix(c,c2,step(.5,fract(floor(w)*.5)))*k*(.3+.55*n)*smoothstep(.05,.25,d)*(1.-.45*d);
  q+=side*(smoothstep(.965,.98,d)*(1.-smoothstep(.99,1.,d)))*1.1;gl_FragColor=vec4(q*a,1.);}`;
// a low fence of level meters around the edge, jumping with the sound
const RESO_RIM = `varying vec2 u;uniform float t,a,n;uniform vec3 c,c2;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
  void main(){float x=u.x*84.,i=floor(x),s=t*7.,f=mix(h(vec2(i,floor(s))),h(vec2(i,floor(s)+1.)),fract(s)),top=(.18+.82*f)*(.4+.6*n);
  float bar=step(.22,fract(x))*step(u.y,top)*step(.25,fract(u.y*9.));gl_FragColor=vec4(mix(c,c2,u.y)*bar*a*(1.-u.y*.7)*.55,1.);}`;
function resoField(e, r) {
  const own = e.resoL;
  if (own && !own.dead && live.includes(own)) { own.t = 0; own.U.r.value = r; return; }   // still sounding: it goes on
  const U = { t: { value: 0 }, a: { value: 0 }, n: { value: 0 }, r: { value: r }, c: { value: new THREE.Color(EL.music.c) }, c2: { value: new THREE.Color(EL.music.c2) }, side: { value: new THREE.Color(sideCol(e.team)) } };
  const mat = frag => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: RESO_VERT, fragmentShader: frag }); m.own = true; return m; };
  const g = new THREE.Group(), floor = new THREE.Mesh(G.plane, mat(RESO_FLOOR)), rim = new THREE.Mesh(lkGeo('muRim', () => new THREE.CylinderGeometry(1, 1, 1, 72, 1, true).translate(0, .5, 0)), mat(RESO_RIM));
  floor.position.y = .1;
  floor.renderOrder = 10;
  rim.renderOrder = 12;
  g.add(floor, rim);
  const L = addLive(g, .7, (k, dt) => {
    const on = !e.dead && k < .55;   // the next pulse is due after .28 s, so a gap longer than that means the button was let go
    U.a.value = damp(U.a.value, on ? 1 : 0, 14, dt);
    U.n.value = damp(U.n.value, marksOf(e, 'tempo') / TEMPO_MAX, 6, dt);
    U.t.value += dt * (1 + .5 * U.n.value);
    g.position.set(e.pos.x, groundY(e.pos.x, e.pos.z, e.pos.y), e.pos.z);
    floor.scale.setScalar(U.r.value);
    rim.scale.set(U.r.value * .985, .9, U.r.value * .985);
  });
  L.U = U;
  e.resoL = L;
}
KIND.resonate = c => {
  const { sp, e } = c, r = sp.range * (1 + .06 * (c.rk - 1)), o = v3(e.pos.x, e.pos.y + 1.2, e.pos.z), n = marksOf(e, 'tempo');
  resoField(e, r);
  if (e.noteN % 4 === 0) sfx('groove', e.pos, .35 + .05 * n);
  const a = rnd(6.283), q = rnd(1, r * .8);
  musicBit(v3(e.pos.x + Math.cos(a) * q, e.pos.y + .5, e.pos.z + Math.sin(a) * q), 1.6);
  for (const u of foes(e.team)) {
    const m = midOf(u);
    if (m.distanceTo(o) > r + (u.r || PR) || !exposed(o, u, m)) continue;   // walls stop it
    musicBit(v3(m.x, m.y + .5, m.z), 1.6);
    burst(m, 4 + n, { spd: [2, 5], life: [.15, .35], s0: .07, s1: .01, tile: 1, c: EL.music.l, c2: EL.music.l2, hdr: 3, str: .12, drag: 3 });
    ctxHurt(c, u, sp.dmg);
  }
};

// ---- Bass Line: a row of speakers
function speaker(s = 1) {
  const g = new THREE.Group(), cone = lkGeo('muCone', () => lathe([[0, .1], [.1, .12], [.13, .06], [.36, .2], [.42, .22], [.44, .16]], 30).rotateX(Math.PI / 2)), box = new THREE.Mesh(lkGeo('muBox', () => new RoundedBoxGeometry(1.2, 1.5, .9, 2, .05)), ampM());
  box.position.y = .75;
  g.add(box);
  // both cones push out together, so they are one piece, and so is everything lit in the same colour
  const ring = lkGeo('muCr', () => new THREE.TorusGeometry(.44, .028, 8, 34)), strip = lkGeo('muSt', () => new THREE.BoxGeometry(1.06, .035, .02)), big = 1.05 * .95, small = .75 * .95;
  const cones = new THREE.Mesh(joined('muCn2', () => [[cone, 0, .48, 0, [big, big, 1]], [cone, 0, 1.12, 0, [small, small, 1]]]), lkMat('muCn', () => new THREE.MeshStandardMaterial({ color: '#3a3542', roughness: .5, side: THREE.DoubleSide })));
  cones.position.z = .32;
  box.castShadow = cones.castShadow = true;
  g.add(cones, new THREE.Mesh(joined('muNa', () => [[ring, 0, .48, .5, big], [strip, 0, .75, -.455]]), neon(0)), new THREE.Mesh(joined('muNb', () => [[ring, 0, 1.12, .5, small], [strip, 0, .12, -.455], [strip, 0, 1.38, -.455]]), neon(1)));
  g.scale.setScalar(s);
  g.userData.beat = k => { cones.scale.z = 1 + k * 1.6; };
  return g;
}
// They punch up out of the floor one after another, in a line running away from you
KIND.bassline = (c, o, dir) => {
  const { sp, e } = c, f = flatDir(dir), hit = new Set(), r = sp.r * (1 + .06 * (c.rk - 1)), spots = [];
  let at = v3(e.pos.x, groundY(e.pos.x, e.pos.z, e.pos.y), e.pos.z);
  for (let i = 0; i < sp.n; i++) {
    const q = at.clone().addScaledVector(f, i ? sp.gap : 3), g = groundAt(q.x, q.z, at.y + 1.5, .1);
    if (g < at.y - 2.5) break;   // the floor ends here
    q.y = g;
    if (ray(v3(at.x, at.y + 1.6, at.z), v3(q.x, q.y + 1.6, q.z), .2) < 1) break;   // a wall
    spots.push(q);
    at = q;
  }
  sfx('note', e.pos, .8, .5);
  spots.forEach((q, i) => {
    runeCircle(q, i % 2 ? EL.music.c2 : EL.music.c, r, sp.delay + i * sp.beat);
    const pop = () => bassPop(c, q, f, r, i, hit);
    if (DRY.on) { if (!i) pop(); return; }
    after(sp.delay + i * sp.beat, pop);
  });
};
function bassPop(c, q, f, r, i, hit) {
  const { sp } = c, col = i % 2 ? EL.music.c2 : EL.music.c, g = new THREE.Group(), S = [0, 1].map(k => { const s = speaker(1.15); s.rotation.y = k * Math.PI; s.position.z = k ? -.42 : .42; g.add(s); return s; });
  g.rotation.y = Math.atan2(f.x, f.z);   // cones to the front and to the back
  const L = standing(g, q, .95, .09, .3, 2.3), rise = L.f;
  L.f = (k, dt) => {
    rise(k, dt);
    const s = k * .95;
    g.position.y += Math.max(0, Math.sin(Math.min(1, s / .28) * Math.PI)) * .7;   // it jumps clear of the floor and drops back
    for (const u of S) u.userData.beat(Math.max(0, 1 - s * 1.8) * Math.abs(Math.cos(s * 26)));
  };
  sfx('bass', q, 1.3, 1 + i * .09);
  shakeAt(q, .4, 25);
  shock(q, r * 1.5, col, .4);
  soundRing(v3(q.x, q.y + .4, q.z), UPV, r, col, .5);
  if (i % 2 === 0) wave(v3(q.x, q.y + 1, q.z), .8, .35);
  debris(q, 5, 7, .16, '#8a8098');
  decal(q, r * .8, 'music', 8);
  inRadius(c, q, r, u => {
    if (hit.has(u)) return;
    hit.add(u);
    fxImpact('music', midOf(u), 1);
    ctxHurt(c, u, sp.dmg, { kb: v3(f.x * 3, sp.launch, f.z * 3) });
  });
}
// ---- Falling Piano
function grandPiano() {
  const g = new THREE.Group(), sh = () => { const s = new THREE.Shape(); s.moveTo(-1, -.8); s.lineTo(1, -.8); s.lineTo(1, .1); s.bezierCurveTo(1, .8, .5, .5, .35, 1.1); s.bezierCurveTo(.2, 1.8, -1, 1.7, -1, .9); s.closePath(); return s; };
  const body = new THREE.Mesh(lkGeo('muPb', () => new THREE.ExtrudeGeometry(sh(), { depth: .36, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }).rotateX(-Math.PI / 2)), lacquer()), lid = new THREE.Mesh(lkGeo('muPl', () => new THREE.ExtrudeGeometry(sh(), { depth: .05, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(1, 0, 0)), lacquer()), plate = new THREE.Mesh(lkGeo('muPg', () => new THREE.ExtrudeGeometry(sh(), { depth: .02, bevelEnabled: false }).rotateX(-Math.PI / 2).scale(.9, 1, .9)), goldM());
  body.position.y = .7;
  plate.position.y = 1.08;
  lid.position.set(-1, 1.12, 0);
  lid.rotation.z = .55;
  g.add(body, plate, lid);
  const keys = new THREE.Mesh(lkGeo('muKw', () => mergeGeometries(Array.from({ length: 17 }, (_, i) => new THREE.BoxGeometry(.1, .05, .34).translate(-.88 + i * .11, 0, 0)))), ivoryM()), blacks = new THREE.Mesh(lkGeo('muKb', () => mergeGeometries([0, 1, 3, 4, 5, 7, 8, 10, 11, 12, 14, 15].map(i => new THREE.BoxGeometry(.055, .05, .2).translate(-.825 + i * .11, .045, -.06)))), lacquer());
  keys.position.set(0, .96, .98);
  blacks.position.copy(keys.position);
  g.add(keys, blacks);
  for (const [x, z] of [[-.8, .6], [.8, .6], [-.5, -1.1]]) { const l = new THREE.Mesh(lkGeo('muLeg', () => new THREE.CylinderGeometry(.09, .06, .72, 10)), lacquer()); l.position.set(x, .36, z); g.add(l); }
  g.traverse(o => { o.castShadow = o.receiveShadow = true; });
  return g;
}
BURST_IN.piano = (c, t, r, D) => {
  runeCircle(t, EL.music.c2, r, D + .1);
  const g = grandPiano(), a = c.e.yaw + Math.PI;
  g.scale.setScalar(1.6);
  addLive(g, D, k => { g.position.set(t.x, t.y + (1 - k * k) * 34, t.z); g.rotation.set(Math.sin(k * 5) * .3, a + k * 1.2, Math.cos(k * 4) * .3 * (1 - k)); });
  // its shadow gives it away, as it always does
  const m = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, depthWrite: false }), s = new THREE.Mesh(lkGeo('muSh', () => new THREE.CircleGeometry(1, 36).rotateX(-Math.PI / 2)), m);
  m.own = true;
  s.position.set(t.x, t.y + .1, t.z);
  s.renderOrder = 11;
  addLive(s, D, k => { s.scale.setScalar(.6 + k * 1.9); m.opacity = .15 + .6 * k; });
  sfx('note', t, .5, .5);
};
BURST_OUT.piano = (c, t, r, mid) => {
  sfx('pianofall', t, 2);
  sfx('boom', t, 1);
  shakeAt(t, 1.1, 45);
  wave(mid, 1.7, .6);
  shock(t, r * 1.4, EL.music.c2, .5);
  debris(t, 26, 9, .2, '#1a1620');
  decal(t, r, 'music', 12);
  const g = lkGeo('muKey', () => new THREE.BoxGeometry(.13, .07, .5));
  for (let i = 0; i < 22; i++) { const o = new THREE.Mesh(g, i % 3 ? ivoryM() : lacquer()), a = rnd(6.283), s = rnd(3, 9), up = rnd(6, 13), rx = rnd(-9, 9), rz = rnd(-9, 9); o.castShadow = true; addLive(o, 1.5, k => { const q = k * 1.5; o.position.set(t.x + Math.cos(a) * s * q, Math.max(t.y + .06, t.y + .8 + up * q - 12 * q * q), t.z + Math.sin(a) * s * q); if (o.position.y > t.y + .1) o.rotation.set(rx * q, a, rz * q); o.scale.setScalar(Math.min(1, (1 - k) * 5)); }); }
};

// ---- Dance Floor
ZONE_IN.dancefloor = (c, t, r, D) => {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: 0 }, r: { value: r } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,a,r;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){if(length(u)>1.)discard;vec2 q=u*r/1.1,i=floor(q),f=abs(fract(q)-.5);float b=floor(t*2.5);float k=h(i+b*3.7);vec3 c=k<.25?vec3(.1,.85,1.):k<.5?vec3(1.,.25,.8):k<.75?vec3(1.,.8,.15):vec3(.35,1.,.35);float e=smoothstep(.5,.44,max(f.x,f.y));float p=.55+.6*pow(1.-fract(t*2.5),2.);gl_FragColor=vec4(c*e*p*(1.25-max(f.x,f.y)),a*(.35+.6*e));}` });
  m.own = true;
  const o = new THREE.Mesh(G.plane, m);
  o.position.set(t.x, t.y + .09, t.z);
  o.scale.setScalar(r);
  o.renderOrder = 9;
  addLive(o, D, k => { m.uniforms.t.value = T; m.uniforms.a.value = Math.min(1, k * D * 3) * Math.min(1, (1 - k) * D * 2); });
  const ball = new THREE.Mesh(lkGeo('muDb', () => { const g = new THREE.IcosahedronGeometry(.75, 3); return g; }), lkMat('muDm', () => new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 1, roughness: .06, flatShading: true, envMapIntensity: 2.6 }))), top = t.y + 5.4;
  ball.castShadow = true;
  const beams = Array.from({ length: 6 }, (_, i) => { const mm = new THREE.MeshBasicMaterial({ color: new THREE.Color(...NOTE_COLS[i % 4]).multiplyScalar(.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); mm.own = true; const b = new THREE.Mesh(lkGeo('muBm', () => new THREE.ConeGeometry(.42, 1, 14, 1, true).translate(0, -.5, 0)), mm); b.renderOrder = 13; addLive(b, D, k => { const a = T * 1.3 + i * 1.047, q = r * (.5 + .4 * Math.sin(T * 1.7 + i)); b.position.set(t.x, ball.position.y, t.z); const d = _a.set(Math.cos(a) * q, t.y - ball.position.y, Math.sin(a) * q), L = d.length(); b.scale.set(1.6, L, 1.6); b.quaternion.setFromUnitVectors(DOWN, d.multiplyScalar(1 / L)); mm.opacity = .5 * Math.min(1, k * D * 2) * Math.min(1, (1 - k) * D * 2); }); return b; });
  addLive(ball, D, k => { const s = k * D; ball.position.set(t.x, top + 6 * Math.pow(1 - clamp(s * 2, 0, 1), 2) + 8 * Math.pow(clamp((s - D + .5) * 2, 0, 1), 2), t.z); ball.rotation.y = T * 1.6; });
  zones.push({ custom: true, u: T + D, n: T + .3, i: 0, step() { if (T > this.n) { this.n = T + .24; const i = this.i++; sfx(i % 4 ? 'groove' : 'bass', t, i % 4 ? .35 : .5, i % 2 ? 1 : 1.25); } return T < this.u; } });
};
ZONE_FX.dancefloor = (x, y, z) => { if (Math.random() < .2) musicBit(v3(x, y + .3, z), 2); if (Math.random() < .5) P(x, y + rnd(.2, 3), z, 0, .3, 0, .6, .07, .02, 9, pick(NOTE_COLS), 1, { hdr: 2.500 }); };

// ---- Hush: a bell jar with nothing in it
KIND.hush = c => {
  const { sp, e } = c, p = e.pos.clone(), r = sp.r * (1 + .06 * (c.rk - 1)), D = { p: v3(p.x, p.y + .4, p.z), r, team: e.team, u: T + sp.dur, hit: 0 }, m = shellMat('#8a8cff', 2.6), o = new THREE.Mesh(G.sph, m), gz = groundZone(p, r, 'music', sp.dur);
  domes.push(D);
  o.position.copy(D.p);
  o.renderOrder = 13;
  sfx('hushed', p, 1.8, .6);
  wave(v3(p.x, p.y + 1, p.z), 1.2, .6);
  addLive(o, sp.dur, k => { o.scale.setScalar(r * Math.min(1, k * sp.dur * 6)); D.hit = Math.max(0, D.hit - .05); m.uniforms.hit.value = D.hit; m.uniforms.t.value = T * .4; m.uniforms.a.value = .75 * Math.min(1, (1 - k) * sp.dur * 2); });
  zones.push({ c, custom: true, tick: T, u: T + sp.dur, step() {
    for (let i = 0; i < 2; i++) { const a = rnd(6.283), q = Math.sqrt(Math.random()) * r * .9; P(p.x + Math.cos(a) * q, p.y + rnd(1.500, 3.500), p.z + Math.sin(a) * q, 0, -.9, 0, 1.100, .09, .02, 14, [.5, .52, .9], .7, { hdr: 1.200, fin: .2 }); }
    if (T > this.tick) { this.tick = T + .5; inRadius(c, p, r, u => ctxHurt(c, u, sp.dmg * .5, { st: ['silence', .9, 1] }), 4); }
    return T < this.u;
  } });
};
// ---- Second Verse: four chords, each one a wave of health
KIND.hymn = c => {
  const { sp, e } = c;
  for (let i = 0; i < sp.n; i++) after(i * .45, () => {
    if (e.dead) return;
    const p = e.pos;
    for (const k of [0, 2, 4]) sfx('note', p, .7, TUNE[k] * [1, 1.125, .75, 1][i]);
    shock(p, sp.r, i % 2 ? EL.music.c2 : EL.music.c, .7);
    soundRing(v3(p.x, p.y + .4, p.z), UPV, 2.4, EL.music.c, .8);
    for (const u of ents.values()) {
      if (u.team !== e.team || u.dead || u.pos.distanceTo(p) > sp.r) continue;
      if (!i) for (const n of ['burn', 'poison', 'bleed', 'slow', 'root', 'heavy', 'blind', 'laugh', ...NEW_AILS]) delete u.st[n];
      for (let k = 0; k < 3; k++) musicBit(v3(u.pos.x + rnd(-.6, .6), u.pos.y + rnd(.4, 1.8), u.pos.z + rnd(-.6, .6)), 1.6);
      if (c.own) giveHeal(e, u, sp.heal * c.pw);
    }
  });
};
// ---- Wall of Sound
KIND.amps = (c, o, dir, t) => {
  const { sp, e } = c, f = flatDir(dir), sx = f.z, sz = -f.x, D = clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), 3, 9), p = e.pos.clone().addScaledVector(f, D), w = sp.w * (1 + .1 * (c.rk - 1)), dur = sp.dur, S = [];
  p.y = groundY(p.x, p.z, e.pos.y + 1);
  curtains.push({ team: e.team, p, f, sx, sz, w, h: sp.h, u: T + dur });
  sfx('wall', p, 1);
  const g = new THREE.Group();
  for (let i = 0; i < 5; i++) for (const y of [0, 1]) { const s = speaker(1.22); s.position.set((i - 2) * w / 5, y * 1.86, 0); s.rotation.y = (i % 2 ? .06 : -.05); g.add(s); S.push(s); }
  g.rotation.y = Math.atan2(f.x, f.z);
  standing(g, p, dur, .3, .4, 4.4);
  zones.push({ c, custom: true, u: T + dur, n: T + .5, hot: 0, force: (u, F) => {
    const k = Math.max(0, 1 - (T - this_.hot) * 3.2);
    if (k <= 0 || inTeam(c, u)) return;
    const x = u.pos.x - p.x, z = u.pos.z - p.z, a = x * f.x + z * f.z, b = Math.abs(x * sx + z * sz);
    if (a < -1.2 || a > 6 || b > w / 2 + .5 || Math.abs(u.pos.y - p.y) > 4) return;
    F.x += f.x * sp.push * k;
    F.z += f.z * sp.push * k;
  }, step() {
    const k = Math.max(0, 1 - (T - this.hot) * 4);
    for (const s of S) s.userData.beat(k);
    if (T > this.n) {
      this.n = T + .7;
      this.hot = T;
      sfx('bass', p, .8, 1.1);
      const q = v3(p.x + f.x, p.y + 1.7, p.z + f.z);
      for (let i = 0; i < 2; i++) after(i * .08, () => soundRing(q, f, 2.4, i ? EL.music.c2 : EL.music.c, .55));
      if (c.own) for (const u of foes(e.team)) { const x = u.pos.x - p.x, z = u.pos.z - p.z, a = x * f.x + z * f.z; if (a > -1 && a < 6 && Math.abs(x * sx + z * sz) < w / 2 + .5 && Math.abs(u.pos.y - p.y) < 4) ctxHurt(c, u, sp.dmg); }
    }
    return T < this.u;
  } });
  const this_ = zones[zones.length - 1];
};
CAST_FX.stagedive = c => { sfx('chord', c.e.pos, 1, 1.5); rings3(v3(c.e.pos.x, c.e.pos.y + .3, c.e.pos.z), UPV, 2, 3, .05); };

// ---- Ghost Orchestra: seven players made of light, and seven beats
function ghostPlayer(i) {
  const g = new THREE.Group(), m = lkMat('muGh' + i % 2, () => shellMat(i % 2 ? EL.music.c2 : EL.music.c, 1.300, { plain: 1 })), A = (geo, x, y, z, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.renderOrder = 13; g.add(o); return o; };
  A(lkGeo('muGb', () => lathe([[.1, .05], [.42, .1], [.3, .8], [.34, 1.2], [.12, 1.42], [0, 1.46]], 20)), 0, 0, 0);
  A(lkGeo('muGhd', () => new THREE.SphereGeometry(.2, 16, 12)), 0, 1.66, 0);
  if (i % 3 === 0) { A(lkGeo('muVb', () => mergeGeometries([new THREE.SphereGeometry(.17, 12, 8).scale(1, 1, .35).translate(0, -.12, 0), new THREE.SphereGeometry(.13, 12, 8).scale(1, 1, .35).translate(0, .12, 0), new THREE.BoxGeometry(.04, .5, .04).translate(0, .42, 0)].map(q => q.toNonIndexed()))), .24, 1.36, .24, .3, -1.1); }
  else if (i % 3 === 1) A(lkGeo('muHb', () => lathe([[.03, -.5], [.04, .2], [.2, .5]], 16)), .1, 1.4, .5, 1.4, 0);
  else A(lkGeo('muDr', () => new THREE.CylinderGeometry(.5, .4, .6, 22, 1, true)), 0, .75, .6);
  g.userData.bow = A(lkGeo('muBw', () => new THREE.CylinderGeometry(.018, .018, .8, 6)), .3, 1.3, .42, 0, 1.2);
  return g;
}
KIND.orchestra = c => {
  const { sp, e } = c, L = [], len = sp.n * sp.gap + 1.2, home = e.pos.clone();
  sfx('organ', home, 1, 2);
  runeCircle(home, EL.music.c, 4.4, len);
  for (let i = 0; i < 7; i++) { const g = ghostPlayer(i); L.push(g); addLive(g, len, k => { const s = k * len, a = i / 7 * 6.283 + T * .12, up = 1 - Math.pow(1 - clamp(s * 1.8 - i * .07, 0, 1), 3); g.position.set(e.pos.x + Math.cos(a) * 3.4, e.pos.y - 2 * (1 - up) + .25 + Math.sin(T * 3 + i) * .1, e.pos.z + Math.sin(a) * 3.4); g.rotation.y = -a - Math.PI / 2; g.userData.bow.rotation.z = 1.2 + Math.sin(T * 17 + i) * .4; g.scale.setScalar(Math.max(.001, 1.15 * up * clamp((len - s) * 3, 0, 1))); }); }
  const chords = [[1, 1.25, 1.5], [.75, 1, 1.25], [.8333, 1, 1.25], [.6667, .8333, 1], [.75, .9375, 1.125], [.8333, 1.0417, 1.25], [.5, 1, 1.5]];
  for (let i = 0; i < sp.n; i++) after(.6 + i * sp.gap, () => {
    if (e.dead) return;
    const last = i === sp.n - 1, p = e.pos.clone(), who = Object.create(e, { pos: { value: p } });
    for (const k of chords[i % 7]) { sfx('note', p, 1.4, k); sfx('note', p, .8, k * 2); }
    sfx('bass', p, last ? 2 : 1.1);
    for (const g of L) musicBit(v3(g.position.x, g.position.y + 2, g.position.z), 2);
    if (e === me) FX.kick = Math.max(FX.kick, .7);
    KIND.ring(Object.assign({}, c, { e: who, sp: Object.assign({}, sp, { dmg: sp.dmg * (last ? 1.8 : 1), launch: last ? 12 : 0 }) }));
  });
};

// ---- Fortissimo: the organ under the floor
// all the pipes of the organ. They come up together, so they are joined into one piece for each colour
const organ = R => lkGeo('muOrg' + R, () => {
  const g = new THREE.Group(), pipe = lathe([[.0, 0], [.2, .1], [.42, .5], [.42, 5.2], [.36, 5.26], [.34, 4.8]], 22), mouth = new THREE.BoxGeometry(.4, .16, .1);
  for (let i = 0; i < 17; i++) { const a = i * 2.4, r = Math.sqrt(i / 17) * R * .72, h = 1.45 - r / R * .85, o = new THREE.Mesh(pipe, goldM()), q = new THREE.Mesh(mouth, neon(i % 2)); o.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); o.scale.set(1.1, h, 1.1); q.position.set(o.position.x + Math.sin(a) * .02, .9 * h, o.position.z + .44); o.rotation.z = Math.cos(a) * -.06; o.rotation.x = Math.sin(a) * .06; o.castShadow = true; g.add(o, q); }
  bake(g);
  return g;
});
METEOR_IN.fortissimo = (c, t, sp) => {
  const D = sp.delay, g = organ(sp.r).clone();
  addLive(g, D + 1.7, k => { const s = k * (D + 1.7), up = s < D ? .12 * (s / D) : 1 - Math.pow(1 - clamp((s - D) * 7, 0, 1), 3), out = clamp((s - D - 1.2) * 2, 0, 1); g.position.set(t.x + (s < D ? rnd(-.05, .05) : 0), t.y - 8.4 * (1 - up) - 8.4 * out * out, t.z); });
  zones.push({ custom: true, u: T + D, step(dt) { shakeAt(t, dt * 2.200, 30); if (Math.random() < dt * 40) { const a = rnd(6.28), r = Math.sqrt(Math.random()) * sp.r; P(t.x + Math.cos(a) * r, t.y + .1, t.z + Math.sin(a) * r, 0, rnd(1, 5), 0, .6, .1, .03, 14, pick(NOTE_COLS), 1, { hdr: 2 }); } return T < this.u; } });
  sfx('note', t, 1, .25);
};
METEOR_OUT.fortissimo = (c, t, r) => { sfx('organ', t, 2.4); for (let i = 0; i < 4; i++) after(i * .1, () => { shock(t, r * (1 + i * .4), i % 2 ? EL.music.c2 : EL.music.c, .6); soundRing(v3(t.x, t.y + 1 + i, t.z), UPV, r * .7, i % 2 ? EL.music.c2 : EL.music.c, .7); }); for (let i = 0; i < 16; i++) musicBit(v3(t.x + rnd(-r, r) * .7, t.y + rnd(3, 7), t.z + rnd(-r, r) * .7), 3); };

RINGS.music = { flow: [.026, '#2ee6ff', '#ff9df0', .05, 0], look: 'note', n: 7, s: .62 };
