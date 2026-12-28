// ============================================================ THE PAINTER: a very large brush, and a floor that remembers
const PAINTS = { red: '#ff2436', blue: '#1f5dff', yellow: '#ffcf00', purple: '#8f2bff', orange: '#ff7a12', green: '#2fd04a' };
const PAINT_L = Object.fromEntries(Object.entries(PAINTS).map(([k, v]) => [k, colLin(v)]));
const BRUSH_COLS = ['red', 'blue', 'yellow'];
const MIXED = { 'blue red': 'purple', 'red yellow': 'orange', 'blue yellow': 'green' };
const PUDS = [];                 // all the paint on the floor
const brushOf = e => e && e.brushNow || 'red';   // the last colour it was dipped in
const wetM = col => lkMat('pt' + col, () => new THREE.MeshPhysicalMaterial({ color: PAINTS[col], roughness: .12, clearcoat: 1, clearcoatRoughness: .08, emissive: PAINTS[col], emissiveIntensity: .28 }));
// the brush takes on the colour of the attack
function dip(c) { c.col = c.e.brushNow = c.sp.hue || brushOf(c.e); }

// ---- paint in the air
function splash(p, col, s = 1, up = 3) {
  if (DRY.on) return;
  const c = PAINT_L[col];
  burst(p, 12 * s, { spd: [1.5, 5 * s], up: up * .8, life: [.4, .9], s0: .17 * s, s1: .05, tile: 14, c, add: .12, hdr: 1.1, grav: 14, drag: .6 });
  burst(p, 9 * s, { spd: [3, 8 * s], up, life: [.35, .8], s0: .07 * s, s1: .03, tile: 14, c, add: .12, hdr: 1.3, grav: 15, str: .05 });
  burst(p, 3 * s, { spd: [.4, 1.6], life: [.3, .6], s0: .4 * s, s1: 1 * s, tile: 2, c, a: .35, add: .1, drag: 2 });
}
const anyPaint = () => BRUSH_COLS[Math.floor(rnd(3))];
TRAIL.paint = (x, y, z, v, big) => { const c = PAINT_L[TRAIL.col || 'red']; P(x, y, z, v.x * .08 + rnd(-.5, .5), rnd(-.4, .6), v.z * .08 + rnd(-.5, .5), rnd(.3, .6), .13 * big, .03, 14, c, 1, { add: .12, hdr: 1.1, grav: 9 }); };
IMPACT.paint = (p, s) => { for (const k of BRUSH_COLS) burst(p, 6 * s, { spd: [2, 7 * s], up: 2.5, life: [.4, .9], s0: .15 * s, s1: .04, tile: 14, c: PAINT_L[k], add: .12, hdr: 1.1, grav: 13 }); };
DECALS.paint = (g, blot, cracks, R) => {
  for (const [k, a] of [['red', .4], ['blue', 2.5], ['yellow', 4.6]]) {
    g.fillStyle = PAINTS[k];
    for (let i = 0; i < 16; i++) { const b = a + (R() - .5) * 2.4, d = 18 + R() * 74, q = 5 + R() * 20 * (1 - d / 130); g.beginPath(); g.ellipse(Math.cos(b) * d, Math.sin(b) * d, q * (1 + R() * .8), q, b, 0, 7); g.fill(); }
  }
};
RINGS.paint = { flow: [.06, '#ff3d7a', '#ffe27a', .06, 1], look: 'gob', n: 6, s: 1.5 };
addLayers({
  paint_c: [['n', .2, 'bandpass', 500, 1900, 1.3, .7], ['n', .1, 'lowpass', 900, 300, 1, .5, .05]],
  paint_i: [['n', .2, 'lowpass', 1500, 160, 1.6, 1.1], ['o', .16, 'sine', 240, 70, 0, .6], ['n', .1, 'bandpass', 900, 340, 5, .7, .04]],
  bristle: [['n', .34, 'bandpass', 1100, 3400, .9, .9], ['n', .3, 'lowpass', 500, 900, 1, .5, .04]],
  mixup: [['o', .4, 'sine', 180, 520, 0, .6], ['o', .34, 'triangle', 330, 660, 0, .22, .06], ['n', .3, 'lowpass', 700, 240, 3, .9]],
  bigbrush: [['n', 1.1, 'bandpass', 300, 1500, .8, 1.5], ['n', .9, 'lowpass', 260, 420, 1, 1.4, .1], ['o', .8, 'sine', 60, 44, 0, 1]]
}, { bristle: -14, mixup: -14, bigbrush: -9.5 });

// ---- how it looks on its way over
const gobGeo = () => lkGeo('ptGob', () => { const g = new THREE.SphereGeometry(.17, 16, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z < 0) { p.setXYZ(i, p.getX(i) * (1 + z * 2.6), p.getY(i) * (1 + z * 2.6), z * 2.5); } } g.computeVertexNormals(); return g; });
LOOK.gob = (sp, by) => { const o = new THREE.Mesh(gobGeo(), wetM(by && by.brushNow || anyPaint())); o.scale.setScalar(sp && sp.r < .22 ? .75 : 1.1); o.castShadow = true; return inGroup(null, o); };
LOOK.paintblade = (sp, by) => {
  const g = new THREE.Group(), m = wetM(by && by.brushNow || 'red');
  // a sheet of paint, thick in the middle and torn at the back
  const o = new THREE.Mesh(lkGeo('ptBl', () => { const N = 30, pos = [], idx = []; for (let i = 0; i <= N; i++) { const t = i / N, a = (t - .5) * 2.3, w = Math.sin(t * Math.PI), back = .16 + .2 * w + .1 * w * Math.sin(i * 2.7), h = .07 * w + .01; for (const [r, y] of [[1, 0], [1 - back * .4, h], [1 - back, 0], [1 - back * .4, -h]]) pos.push(Math.sin(a) * r, y, Math.cos(a) * r - .6); if (i < N) for (let k = 0; k < 4; k++) { const p = i * 4 + k, q = i * 4 + (k + 1) % 4; idx.push(p, p + 4, q, q, p + 4, q + 4); } } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setIndex(idx); b.computeVertexNormals(); return b; }), m);
  o.scale.set(1.15, 1.4, 1.15);
  o.rotation.z = by && by.combo ? -.25 : .25;
  g.add(o);
  for (let i = 0; i < 5; i++) { const q = new THREE.Mesh(gobGeo(), m); q.scale.setScalar(.35 + (i % 3) * .16); q.position.set((i - 2) * .4, .05 * Math.sin(i * 3), -.35 - (i % 2) * .25); g.add(q); }
  return inGroup(null, g);
};
function bucketOf(col) {
  const g = new THREE.Group(), tin = lkMat('ptTin', () => new THREE.MeshStandardMaterial({ color: '#c3cad4', metalness: .85, roughness: .3, side: THREE.DoubleSide })), add = (q, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(q, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  add(lkGeo('ptB1', () => lathe([[0, -.24], [.2, -.24], [.21, -.22], [.255, .2], [.275, .215], [.27, .235], [.25, .235]], 26)), tin);
  add(lkGeo('ptB2', () => new THREE.CylinderGeometry(.249, .238, .17, 26, 1, true)), wetM(col), 0, .02, 0).scale.set(1.02, 1, 1.02);
  add(lkGeo('ptB3', () => new THREE.SphereGeometry(.245, 24, 10, 0, 6.3, 0, 1.57).scale(1, .35, 1)), wetM(col), 0, .19, 0);
  add(lkGeo('ptB4', () => new THREE.TorusGeometry(.27, .011, 6, 26, Math.PI)), tin, 0, .2, 0);
  for (let i = 0; i < 4; i++) add(gobGeo(), wetM(col), .12 * Math.cos(i * 1.7), .34 + i * .07, .12 * Math.sin(i * 1.7)).scale.setScalar(.35 + (i % 2) * .2);
  return g;
}
LOOK.bucketR = () => inGroup([9, 0, 2], bucketOf('red'));
LOOK.bucketB = () => inGroup([9, 0, 2], bucketOf('blue'));
LOOK.bucketY = () => inGroup([9, 0, 2], bucketOf('yellow'));

// ============================================================ PAINT ON THE FLOOR
const pudGeo = () => lkGeo('ptPg', () => new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2));
function pudMat(col, seed) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, uniforms: { nz: NZ, c: { value: new THREE.Color(PAINTS[col]) }, s: { value: seed }, o: { value: 0 }, a: { value: 1 }, t: { value: 0 }, L: { value: v3(.4, .8, .4) } },
    vertexShader: 'varying vec2 u;varying vec3 V;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);V=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec2 u;varying vec3 V;uniform vec3 c,L;uniform float s,o,a,t;${RNOISE}
    float H(vec2 q){float r=length(q);vec2 d=q/(r+1e-4);float n=fbm(d*.9+s,999.),n2=fbm(d*2.7+s*1.7,999.);float e=min(.97,.3+.8*n+.34*(n2-.5))*o;float h=smoothstep(e,e-.13,r);vec2 g=q*5.+s*9.;vec2 i=floor(g),f=fract(g)-.5;float k=fract(sin(dot(i,vec2(41.3,289.1))+s)*4375.5);float dr=smoothstep(.12+.24*k,.02,length(f+.2*vec2(sin(k*40.),cos(k*40.))))*step(.62,k)*step(r,o*.97);return max(h,dr*.7);}
    void main(){vec2 q=u*2.-1.;float h=H(q);if(h<.03)discard;float E=.018;vec2 g=vec2(H(q+vec2(E,0.))-h,H(q+vec2(0.,E))-h)/E;float w=fbm(q*2.2+t*.03+s,999.);
     vec3 N=normalize(vec3(-g.x*.05+(w-.5)*.35,1.,g.y*.05+(w-.5)*.3)),v=normalize(V),R=reflect(-v,N);float sp=pow(max(0.,dot(R,normalize(L))),70.)*2.6+pow(max(0.,dot(R,normalize(vec3(-.5,.7,-.3)))),24.)*.35;
     float F=pow(1.-max(0.,dot(N,v)),4.);vec3 k=c*(.34+.5*max(0.,dot(N,normalize(L))))*(.82+.3*w)+vec3(1.)*sp+vec3(.5,.6,.75)*F*.16;gl_FragColor=vec4(k,smoothstep(.03,.16,h)*a*.96);}` });
  m.own = true;
  return m;
}
const PUD_WORD = { purple: ['PURPLE!', '#d9b0ff', '#3a0a78'], orange: ['ORANGE!', '#ffd08a', '#7a2a00'], green: ['GREEN!', '#b8ffbe', '#0c5a1e'] };
// lays paint on the floor. Two different colours of one team that touch become a third
function puddle(c, p, col, r, dur, o = {}) {
  if (DRY.on || !PAINTS[col]) return null;
  const g = groundAt(p.x, p.z, p.y + 1.3, .1);
  if (g < -5 || g < p.y - 3.5) return null;
  const S = { c: Object.assign({}, c, { sp: SPELLS.wetpaint }), team: c.e.team, p: v3(p.x, g, p.z), col, r, u: T + dur, dur, born: T, tick: T + .12, hop: 0, heal: o.heal || 0, solo: !!o.solo };
  if (!S.solo && BRUSH_COLS.includes(col)) for (const q of PUDS) {
    if (q.solo || q.team !== S.team || q.gone || !BRUSH_COLS.includes(q.col) || q.col === col || Math.abs(q.p.y - g) > 1 || q.p.distanceTo(S.p) > (q.r + r) * .7) continue;
    const mix = MIXED[[q.col, col].sort().join(' ')], k = r / (r + q.r);
    S.p.lerp(q.p, 1 - k);
    S.r = Math.min(5.2, Math.max(r, q.r, Math.hypot(r, q.r) * .95));
    S.col = mix;
    S.u = Math.max(S.u, q.u, T + (mix === 'orange' ? 3.5 : 5));
    S.dur = S.u - T;
    q.gone = 1;
    q.u = Math.min(q.u, T + .3);
    sfx('mixup', S.p, 1.4);
    shock(S.p, S.r * 1.2, PAINTS[mix], .5);
    for (let i = 0; i < 5; i++) { const a = i * 1.257; splash(v3(S.p.x + Math.cos(a) * S.r * .5, S.p.y + .2, S.p.z + Math.sin(a) * S.r * .5), mix, 1, 5); }
    haWord({ pos: S.p }, ...PUD_WORD[mix]);
    // two dabs of the brush are cheap, so what they mix into is weaker: nobody is stuck again for a while, and less healing. A bucket always counts in full
    const dabs = r + q.r < 4.4;
    if (mix === 'orange' && !(dabs && T < (c.e.orangeT || 0))) { ptStick(S); if (dabs) c.e.orangeT = T + 3.4; }
    if (mix === 'green') S.heal = dabs ? 10 : 15;
    break;
  }
  if (TILES.length) { const q = tileAt(S.p); if (q) S.r = Math.min(S.r, q.w * .62); }   // it runs to the edge of a raised tile and no further
  S.m = pudMat(S.col, (S.p.x * 1.7 + S.p.z * 3.1) % 7 + 3);
  S.o = new THREE.Mesh(pudGeo(), S.m);
  S.o.position.set(S.p.x, S.p.y + .035 + PUDS.length % 7 * .004, S.p.z);
  S.o.rotation.y = rnd(6.28);
  S.o.scale.setScalar(S.r * 1.32);
  S.o.renderOrder = 4;
  scene.add(S.o);
  PUDS.push(S);
  if (PUDS.length > 34) { const q = PUDS.find(x => !x.gone); if (q) { q.gone = 1; q.u = Math.min(q.u, T + .3); } }
  return S;
}
// orange is glue: whoever is in it when it mixes is stuck to the floor for a moment. It does no damage
const GLUED = 1.1;   // seconds
function ptStick(S) {
  const p = v3(S.p.x, S.p.y + .4, S.p.z);
  sfx('grabbed', p, 1.2, .7);
  burst(p, 24, { spd: [1, 5], flat: .5, up: 3, life: [.5, 1], s0: .24, s1: .08, tile: 14, c: PAINT_L.orange, add: .12, hdr: 1.1, grav: 13, rad: S.r * .6 });
  if (S.c.own) inRadius(S.c, S.p, S.r, u => ctxHurt(S.c, u, 0, { st: ['root', GLUED, 1] }), 3);
}
// yellow throws people straight up. Once in the air they are left alone for a moment, so a stream of drops cannot juggle them
const POP = 10.5, POP_REST = .9;
function popUp(u) {
  if (T < (u.popT || 0)) return null;
  u.popT = T + POP_REST;
  return v3(rnd(-1.5, 1.5), POP, rnd(-1.5, 1.5));
}
function bounced(u) {
  splash(v3(u.pos.x, u.pos.y + .2, u.pos.z), 'yellow', .8, 5);
  sfx('boing', u.pos, .9);
}
const onPaint = (u, S) => u.pos.y - S.p.y < .8 && u.pos.y - S.p.y > -.7 && Math.hypot(u.pos.x - S.p.x, u.pos.z - S.p.z) < S.r * .92 + (u.minion ? u.r * .4 : 0);
// how well somebody's boots hold the floor
function wetGrip(e) {
  let k = LUCK.ice && LUCK.ice.u > T && !(LUCK.ice.spare && LUCK.ice.team === e.team) ? .085 : 1;
  for (const S of PUDS) if (S.col === 'blue' && !S.gone && S.team !== e.team && onPaint(e, S)) k = Math.min(k, .14);
  return k;
}
function workPuddle(S) {
  const own = S.c.own, hurt = (u, a, st, kb) => { if (!own) return; (u.puddleT = u.puddleT || {})[S.c.e.id] = T + .48; ctxHurt(S.c, u, a, { st, kb, zone: 1 }); };
  S.hop++;
  // friends
  for (const u of ents.values()) {
    if (u.dead || u.team !== S.team || !onPaint(u, S)) continue;
    if (S.col === 'green' && own && T > (u.greenT || 0)) { u.greenT = T + .48; giveHeal(S.c.e, u, (S.heal || 15) * .5 * S.c.pw); }   // two pools do not heal twice
    if (S.col === 'blue') u.st.haste = { u: Math.max(T + .7, has(u, 'haste') ? u.st.haste.u : 0), v: Math.max(1.24, has(u, 'haste') ? u.st.haste.v : 0), el: 'paint', by: S.c.e.id };
    if (S.col === 'yellow') u.st.light = { u: Math.max(T + .7, has(u, 'light') ? u.st.light.u : 0), v: Math.max(1, has(u, 'light') ? u.st.light.v : 0), by: S.c.e.id };
  }
  if (S.col === 'green' || S.col === 'yellow') return;
  for (const u of foes(S.team)) {
    if (!onPaint(u, S)) continue;
    if (u.puddleT && T < (u.puddleT[S.c.e.id] || 0)) continue;   // puddles of one Painter that overlap do not all hurt at once
    if (S.col === 'red') hurt(u, 7, ['burn', 1.2, 5]);
    if (S.col === 'orange') hurt(u, 0, ['slow', .7, .45]);
    if (S.col === 'blue') hurt(u, 4, ['slow', .7, .68]);
    if (S.col === 'purple') hurt(u, 7, ['blind', .9, 1]);
  }
}
// yellow does not wait for its turn: it bounces them the moment they touch it
function bouncePuddle(S) {
  for (const u of foes(S.team)) {
    if (!onPaint(u, S)) continue;
    const kb = popUp(u);
    if (!kb) continue;
    bounced(u);
    if (S.c.own) ctxHurt(S.c, u, 0, { kb, zone: 1 });
  }
}
EACH_FRAME.push(dt => {
  for (let i = PUDS.length - 1; i >= 0; i--) {
    const S = PUDS[i], s = T - S.born, left = S.u - T;
    if (left <= 0) { scene.remove(S.o); S.m.dispose(); PUDS.splice(i, 1); continue; }
    const m = S.m.uniforms;
    m.o.value = (1 - Math.pow(1 - Math.min(1, s * 5), 3)) * (S.gone ? 1 : .9 + .1 * Math.min(1, left)) * 1.02;
    m.a.value = clamp(left / (S.gone ? .3 : .9), 0, 1);
    m.t.value = T;
    m.L.value.copy(W.sunDir);
    if (!S.gone && S.col === 'yellow') bouncePuddle(S);
    if (!S.gone && T >= S.tick) { S.tick = T + .5; workPuddle(S); }
    if (S.gone || Math.random() > dt * S.r * (S.col === 'green' || S.col === 'red' ? 5 : 2.4)) continue;
    const a = rnd(6.283), q = Math.sqrt(Math.random()) * S.r * .85, x = S.p.x + Math.cos(a) * q, z = S.p.z + Math.sin(a) * q, c = PAINT_L[S.col];
    if (S.col === 'green') P(x, S.p.y + .1, z, 0, rnd(.6, 1.3), 0, 1.2, .13, .05, 13, [.4, 1, .5], .9, { hdr: 1.5, rot: 0, fin: .2 });
    else if (S.col === 'red') P(x, S.p.y + .1, z, 0, rnd(.8, 1.8), 0, rnd(.4, .8), .3, .05, 3, c, .6, { hdr: 1.8, rot: rnd(-.3, .3) });
    else if (S.col === 'purple') P(x, S.p.y + .2, z, 0, rnd(.3, .8), 0, 1.1, .5, 1.1, 2, [.09, .01, .16], .55, { add: 0, fin: .3 });
    else P(x, S.p.y + .06, z, 0, rnd(.6, 2.2), 0, .5, .08, .03, 14, c, 1, { add: .1, hdr: 1.2, grav: 7 });
  }
  // what is on everybody's brush
  for (const e of ents.values()) if (e.school === 'paint' && e.model) {
    e.model.staff.userData.wet = PAINTS[brushOf(e)];
    if (e === me && FPV.m) FPV.m.staff.userData.wet = PAINTS[brushOf(e)];
    if (!e.dead && e.model.root.visible && Math.random() < dt * 5) { const q = e.model.tip(v3()); P(q.x + rnd(-.06, .06), q.y, q.z + rnd(-.06, .06), 0, -.4, 0, .7, .05, .03, 14, PAINT_L[brushOf(e)], 1, { add: .1, hdr: 1.1, grav: 7 }); }
  }
});
ON_CLEAR.push(() => { for (const S of PUDS.splice(0)) { scene.remove(S.o); S.m.dispose(); } });

// ============================================================ THE SPELLS
CAST_FX.flick = c => dip(c);
CAST_FX.splatterjet = c => dip(c);
const paintEnd = (s, nrm) => {
  const sp = s.sp, col = s.c.col || 'red';
  splash(s.p, col, sp.r < .22 ? .45 : .9, 2);
  if (sp.of === 'flick' && s.n) return;   // three drops, one puddle
  if (sp.pud) puddle(s.c, s.p, sp.pud[0] === 'brush' ? col : sp.pud[0], sp.pud[1], sp.pud[2]);
  else if (nrm && nrm.y > .6 && (s.c.e.dabs = (s.c.e.dabs || 0) + 1) % 6 === 0) puddle(s.c, s.p, col, 1.1, 2.5);
};
SHOT_END.flick = SHOT_END.splatterjet = SHOT_END.flungpaint = paintEnd;
const potEnd = (s, nrm) => { const [col, r, d] = s.sp.pud; for (let i = 0; i < 6; i++) { const a = i * 1.047; splash(v3(s.p.x + Math.cos(a) * 1.1, s.p.y + .25, s.p.z + Math.sin(a) * 1.1), col, 1.2, 5); } sfx('paint_i', s.p, 1.5, .8); sfx('clang', s.p, .5, 1.4); puddle(s.c, s.p, col, r * (1 + .06 * (s.c.rk - 1)), d); };
SHOT_END.redbucket = SHOT_END.bluebucket = SHOT_END.yellowbucket = potEnd;
SHOT_STEP.redbucket = SHOT_STEP.bluebucket = SHOT_STEP.yellowbucket = (s, dt) => { for (let i = 0; i < 2; i++) P(s.p.x + rnd(-.15, .15), s.p.y + rnd(-.1, .2), s.p.z + rnd(-.15, .15), s.v.x * .3, rnd(0, 2), s.v.z * .3, .6, .14, .05, 14, PAINT_L[s.sp.pud[0]], 1, { add: .1, hdr: 1.1, grav: 12 }); };

// ---- Broad Stroke
KIND.stroke = (c, o, dir) => {
  const { sp, e } = c, A = e.model.A, side = e.combo = ((e.combo || 0) + 1) % 2, at = v3(e.pos.x, e.pos.y + 1.15, e.pos.z).addScaledVector(dir, .3), reach = sp.range * (1 + .03 * (c.rk - 1));
  if (!c.thru) dip(c);
  A.castK = 'swing';
  A.combo = side;
  A.cast = 1;
  const col = c.col, L = PAINT_L[col], rt = v3(-dir.z, 0, dir.x).normalize();
  sweep(at, dir, reach * .9, side ? -.2 : .2, side ? -1 : 1, .26, PAINTS[col], .9 * seen(e));
  sfx('bristle', e.pos, 1, side ? 1.12 : 1);
  // the arc itself, thrown as drops
  for (let i = 0; i < (Q ? 22 : 10); i++) { const t = i / 21, a = (side ? -1 : 1) * (t - .5) * 2.1, d = dir.clone().applyAxisAngle(UPV, a), r = reach * rnd(.45, .85), q = at.clone().addScaledVector(d, r); after(t * .1, () => P(q.x, q.y + rnd(-.15, .2), q.z, d.x * 5 + rt.x * (side ? -3 : 3), rnd(0, 2.4), d.z * 5 + rt.z * (side ? -3 : 3), rnd(.3, .6), rnd(.08, .2) * seen(e), .04, 14, L, 1, { add: .12, hdr: 1.15, grav: 12 })); }
  const f = SPELLS[sp.throws + (col === 'yellow' ? '_yellow' : '')], c2 = Object.assign({}, c, { sp: f, col });
  after(.1, () => {
    if (e.dead) return;
    let any = false;
    for (const u of foes(e.team)) if (inReach(e, u, dir, reach, Math.cos(sp.ang))) { any = true; const q = midOf(u); splash(q, col, 1.1); c2.near = c2.near || new Set(); c2.near.add(u); ctxHurt(c, u, sp.dmg, { kb: sp.popup ? popUp(u) : away(u, e.pos, sp.kb, 1.2), st: col === 'red' ? ['burn', 1.5, 5] : col === 'blue' ? ['slow', .9, .75] : null }); }
    if (any) { sfx('paint_i', at, 1.2); if (e === me && save.shake) FX.shake = Math.max(FX.shake, .22); }
    if (c.thru) return;   // the paint finds its own way through the door
    addShot(c2, o.clone().addScaledVector(dir, .4), dir.clone().multiplyScalar(f.speed), 0);
    // whoever the brush itself has hit is not hit again by what comes off it
    if (c2.near) for (const u of c2.near) shots[shots.length - 1].hit.add(u);
  });
};
SHOT_STEP.flungpaint = s => { TRAIL.col = s.c.col; };
SHOT_STEP.flick = SHOT_STEP.splatterjet = s => { TRAIL.col = s.c.col; };

// ---- Still Life
const ptGold = () => lkMat('ptAu', () => new THREE.MeshStandardMaterial({ color: '#e0aa3e', metalness: .95, roughness: .28, emissive: '#5a3a06', emissiveIntensity: .35 }));
function goldFrame() {
  return lkGeo('ptFr', () => {
    const g = new THREE.Group(), m = ptGold(), add = (q, x, y, z = 0) => { const o = new THREE.Mesh(q, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
    for (const s of [-1, 1]) { add(new RoundedBoxGeometry(.26, 2.7, .24, 3, .06), s * 1.2, 1.35); add(new RoundedBoxGeometry(2.66, .26, .24, 3, .06), 0, 1.35 + s * 1.35); add(new RoundedBoxGeometry(.07, 2.4, .32, 2, .03), s * 1.05, 1.35); add(new RoundedBoxGeometry(2.1, .07, .32, 2, .03), 0, 1.35 + s * 1.2); }
    for (const x of [-1, 1]) for (const y of [0, 1]) { const px = x * 1.22, py = y * 2.7; add(new THREE.SphereGeometry(.21, 18, 12).scale(1, 1, .7), px, py); for (let i = 0; i < 7; i++) { const a = i * .898; add(new THREE.SphereGeometry(.1, 12, 8).scale(1, 1, .6), px + Math.cos(a) * .24, py + Math.sin(a) * .24, .03); } }
    for (let i = -4; i <= 4; i++) for (const y of [0, 2.7]) if (i % 2 === 0) add(new THREE.SphereGeometry(.075, 12, 8), i * .24, y, .12);
    add(new THREE.TorusGeometry(.17, .05, 10, 24), 0, 3, 0);
    bake(g);
    return g;
  });
}
const skyArt = () => lkMat('ptSky', () => new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide, map: cvTex(256, 256, g => { const s = g.createLinearGradient(0, 0, 0, 256); s.addColorStop(0, '#4d7fb8'); s.addColorStop(.55, '#e9c793'); s.addColorStop(.6, '#7d9a5a'); s.addColorStop(1, '#3f5a34'); g.fillStyle = s; g.fillRect(0, 0, 256, 256); const R = seeded(5); for (let i = 0; i < 260; i++) { const x = R() * 256, y = R() * 256; g.strokeStyle = y < 145 ? ['#8fb4dc', '#fff0d0', '#5f8fc4'][i % 3] : ['#55753f', '#a8b86a', '#2f4a2a'][i % 3]; g.globalAlpha = .55; g.lineWidth = 3 + R() * 6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 6 + R() * 12, x + 20 + R() * 22, y); g.stroke(); } g.globalAlpha = 1; }) }));
BURST_IN.stilllife = (c, t, r, D) => {
  const fr = goldFrame().clone(), back = new THREE.Mesh(lkGeo('ptBk', () => new THREE.PlaneGeometry(2.2, 2.5).translate(0, 1.35, 0)), skyArt()), g = new THREE.Group(), st = c.sp.st[1], end = D + st + .3;
  back.position.z = -.9;
  back.receiveShadow = true;
  g.add(fr, back);
  g.rotation.y = Math.atan2(c.e.pos.x - t.x, c.e.pos.z - t.z);
  runeCircle(t, PAINTS.yellow, r, D);
  sfx('incoming', t, .8, 1.6);
  addLive(g, end, k => {
    const s = k * end, f = clamp((s - D * .4) / (D * .6), 0, 1), out = clamp((s - D - st) / .3, 0, 1), q = Math.max(0, 1 - (s - D) * 6) * Math.sin((s - D) * 44) * .04;
    g.position.set(t.x, t.y + .1 + (1 - f * f) * 13 - out * 3.5, t.z);
    g.rotation.z = f >= 1 ? q : 0;
    g.scale.setScalar(r * .62);
    back.visible = f >= 1;
  });
};
BURST_OUT.stilllife = (c, t, r) => {
  const p = v3(t.x, t.y + 1.4, t.z);
  sfx('wall', t, 1.5, 1.3);
  sfx('clang', t, .8, .8);
  sfx('note', t, 1, 1.5);
  shakeAt(t, .5, 26);
  shock(t, r * 1.4, PAINTS.yellow, .4);
  FX.flashA = Math.max(FX.flashA, .25 * clamp(1 - camera.position.distanceTo(p) / 25, 0, 1));
  FX.flashC.set('#fff4d0');
  burst(p, 26, { spd: [2, 7], life: [.4, .9], s0: .08, s1: .01, tile: 9, c: [1, .8, .35], hdr: 3, grav: 4 });
};

// ---- Underline
FISSURE_FX.paint = (q, g, k) => {
  const col = BRUSH_COLS[Math.floor((k - 1) / 6) % 3], p = v3(q.x, g + .15, q.z);
  splash(p, col, 1.25, 7);
  for (let i = 0; i < 4; i++) P(q.x + rnd(-.6, .6), g + .1, q.z + rnd(-.6, .6), rnd(-1, 1), rnd(5, 9), rnd(-1, 1), rnd(.5, .8), .28, .1, 14, PAINT_L[col], 1, { add: .1, hdr: 1.1, grav: 17, str: .05 });
  if (k % 4 === 0) sfx('paint_i', p, .8, 1.2);
};
CAST_FX.underline = (c, o, dir) => {
  const f = flatDir(dir), e = c.e;
  sfx('bristle', e.pos, 1.4, .8);
  BRUSH_COLS.forEach((col, i) => after(.12 + i * .2, () => puddle(c, v3(c.at.x + f.x * (3.4 + i * 6.6), c.at.y, c.at.z + f.z * (3.4 + i * 6.6)), col, 2.1, 5, { solo: true })));
  c.at = e.pos.clone();
};

// ---- Blank Canvas
KIND.canvas = (c, o, dir, t) => {
  const { sp, e } = c, f = flatDir(dir), sx = f.z, sz = -f.x, D = clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), 3, 9), p = e.pos.clone().addScaledVector(f, D), w = sp.w * (1 + .1 * (c.rk - 1)), dur = sp.dur;
  p.y = groundY(p.x, p.z, e.pos.y + 1);
  const cv = document.createElement('canvas'), W2 = 512, H2 = 256;
  cv.width = W2; cv.height = H2;
  const g = cv.getContext('2d'), R = seeded(Math.floor(rnd(999)));
  g.fillStyle = '#f3ead8'; g.fillRect(0, 0, W2, H2);
  g.globalAlpha = .1; g.strokeStyle = '#8a7a60'; for (let i = 0; i < H2; i += 4) { g.beginPath(); g.moveTo(0, i); g.lineTo(W2, i); g.stroke(); } for (let i = 0; i < W2; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, H2); g.stroke(); } g.globalAlpha = 1;
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  // each shot that is stopped leaves its mark, in its own colour
  const K = { team: e.team, p, f, sx, sz, w, h: sp.h, u: T + dur, mark(q, s) {
    const by = s.sp || SPELLS.raisedead;   // a skeleton's arrow is not a spell of its own
    const x = (((q.x - p.x) * sx + (q.z - p.z) * sz) / w + .5) * W2, y = (1 - (q.y - p.y) / sp.h) * H2, col = EL[by.el].c;
    for (const [n, m] of [[1, 1], [0, .4]]) { g.fillStyle = n ? col : EL[by.el].c2; for (let i = 0; i < 12; i++) { const a = R() * 6.283, d = i ? R() * 46 * m : 0, r = (i ? 3 + R() * 11 : 24) * m * (by.cd < .3 ? .55 : 1); g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, r, r * (.7 + R() * .5), a, 0, 7); g.fill(); } }
    g.fillStyle = col; for (let i = 0; i < 3; i++) g.fillRect(x - 14 + R() * 28, y, 3 + R() * 3, 18 + R() * 50);
    tx.needsUpdate = true;
  } };
  if (!DRY.on) curtains.push(K);
  const G0 = new THREE.Group(), cloth = new THREE.MeshStandardMaterial({ map: tx, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: .16, roughness: .92, side: THREE.DoubleSide }), wood = lkMat('ptWd', () => pbr('wood', '#a87c4a'));
  cloth.own = true;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w - .3, sp.h - .3).translate(0, sp.h / 2 + .1, 0), cloth);
  face.geometry.own = true;
  G0.add(face);
  const bar = (a, b, x, y, z = 0, rz = 0, rx = 0) => { const q = new THREE.Mesh(new RoundedBoxGeometry(a, b, .16, 2, .03), wood); q.geometry.own = true; q.position.set(x, y, z); q.rotation.set(rx, 0, rz); G0.add(q); };
  bar(w, .2, 0, .12); bar(w, .2, 0, sp.h + .02);
  for (const s of [-1, 1]) { bar(.2, sp.h, s * (w / 2 - .1), sp.h / 2); bar(.18, sp.h * 1.18, s * w * .28, sp.h * .46, -.75, 0, .34); }
  bar(w * .8, .14, 0, .8, .1);
  G0.rotation.y = Math.atan2(f.x, f.z);
  sfx('wall', p, 1, 1.3);
  sfx('dodge', p, 1.2, .7);
  shakeAt(p, .2);
  standing(G0, p, dur, .22, .4, sp.h + .4).end = () => tx.dispose();
};

// ---- Touch Up
KIND.touchup = (c, o, dir, t) => {
  const { sp } = c;
  sfx('heal', t, 1.2);
  sfx('paint_i', t, 1.3, .7);
  if (DRY.on) return;
  puddle(c, t, 'green', sp.r * (1 + .08 * (c.rk - 1)), sp.dur, { heal: sp.heal, solo: true });
  const b = bucketOf('green'), D = .9;
  addLive(b, D, k => { b.position.set(t.x, t.y + 2.2 + Math.sin(k * 3) * .2, t.z); b.rotation.z = Math.min(2.4, k * 5); b.scale.setScalar(1.9 * Math.min(1, k * 7, (1 - k) * 7)); if (k > .2 && k < .8) for (let i = 0; i < 3; i++) P(t.x - .35 + rnd(-.1, .1), t.y + 2.1, t.z + rnd(-.1, .1), 0, -5, 0, .4, .2, .16, 14, PAINT_L.green, 1, { add: .1, hdr: 1.2, str: .06 }); });
};

// ---- Thick Coat
CAST_FX.thickcoat = c => {
  const { sp, e } = c, g = new THREE.Group(), L = [];
  BRUSH_COLS.forEach((col, i) => { for (let j = 0; j < 7; j++) { const o = new THREE.Mesh(gobGeo(), wetM(col)); o.castShadow = true; g.add(o); L.push([o, i, j]); } });
  sfx('bristle', e.pos, 1.2, .7);
  addLive(g, sp.dur, k => {
    const s = k * sp.dur, inn = Math.min(1, s * 4);
    g.visible = e.shieldU > T && e.shield > 0 && !e.dead && !seeFp(e);
    g.position.copy(e.model.root.position);
    L.forEach(([o, i, j]) => { const a = T * (2.2 - i * .3) * (i % 2 ? -1 : 1) - j * .24 * (i % 2 ? -1 : 1) + i * 2.1, y = .5 + i * .55 + .12 * Math.sin(a * 2); o.position.set(Math.cos(a) * 1.05, y, Math.sin(a) * 1.05); o.rotation.y = -a + (i % 2 ? Math.PI : 0); o.scale.setScalar(Math.max(.01, inn * (1.1 - j * .12))); });
  });
};

// ---- Painted Door
const doorArt = () => lkMat('ptDr', () => new THREE.MeshStandardMaterial({ transparent: true, alphaTest: .4, side: THREE.DoubleSide, roughness: .5, map: cvTex(256, 384, g => { g.clearRect(0, 0, 256, 384); const st = (c, w, f) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); f(); g.stroke(); }; g.fillStyle = '#1f5dff'; g.beginPath(); g.moveTo(24, 372); g.lineTo(28, 120); g.quadraticCurveTo(128, -40, 230, 124); g.lineTo(234, 374); g.fill(); st('#ffcf00', 16, () => { g.moveTo(26, 372); g.lineTo(30, 124); g.quadraticCurveTo(128, -30, 228, 126); g.lineTo(232, 374); }); for (const [x, y] of [[62, 150], [142, 150], [62, 258], [142, 258]]) st('#8fb4ff', 9, () => { g.rect(x, y, 54, 80); }); g.fillStyle = '#ff2436'; g.beginPath(); g.arc(206, 238, 13, 0, 7); g.fill(); st('#0d2f8f', 7, () => { for (let i = 0; i < 7; i++) { g.moveTo(44 + i * 28, 118 - 40 * Math.sin(i * .5)); g.lineTo(42 + i * 28, 366); } }); for (let i = 0; i < 9; i++) st(i % 2 ? '#1f5dff' : '#ffcf00', 6, () => { g.moveTo(34 + i * 24, 370); g.lineTo(34 + i * 24, 376 + (i * 7) % 8); }); }) }));
CAST_FX.painteddoor = (c, o, dir, t) => {
  const f = flatDir(dir), a = c.e.pos.clone(), yaw = Math.atan2(f.x, f.z);
  for (const [p, late] of [[a, 0], [t.clone(), 1]]) {
    const q = new THREE.Mesh(lkGeo('ptDg', () => new THREE.PlaneGeometry(1.7, 2.5).translate(0, 1.25, 0)), doorArt());
    q.position.copy(p).addScaledVector(f, late ? -.35 : .35);
    q.rotation.y = yaw + Math.PI;
    q.castShadow = true;
    // the first one falls flat on its face, because that is all it was
    addLive(q, late ? .7 : 1.3, k => { q.scale.set(1, Math.max(.01, Math.min(1, k * (late ? 7 : 14))), 1); if (late) q.scale.multiplyScalar(Math.max(.01, 1 - Math.max(0, k - .6) * 2.4)); else { const d = clamp((k - .35) / .4, 0, 1); q.rotation.order = 'YXZ'; q.rotation.x = d * d * 1.53; q.position.y = p.y + .03; } });
    for (const col of BRUSH_COLS) splash(v3(p.x, p.y + 1, p.z), col, .8, 3);
  }
  sfx('bristle', a, 1.2, 1.3);
};
CAST_FX.longstroke = c => {
  const { sp, e } = c;
  sfx('bristle', e.pos, 1.6, .9);
  for (let i = 0; i < 5; i++) after(i * sp.time / 5, () => { if (!e.dead) { splash(v3(e.pos.x, e.pos.y + .3, e.pos.z), 'blue', .9, 3); puddle(c, e.pos, 'blue', 1.45, 4.5, { solo: i % 2 === 1 }); } });
};

// ---- Masterpiece
function towerBrush() {
  return lkGeo('ptTb', () => {
    const g = new THREE.Group(), add = (q, m, y) => { const o = new THREE.Mesh(q, m); o.position.y = y; o.castShadow = true; o.frustumCulled = false; g.add(o); return o; };
    add(lathe([[.0, 0], [.34, 0], [.6, .3], [.66, .9], [.56, 1.6], [.5, 1.9]], 36), new THREE.MeshPhysicalMaterial({ color: '#ff5a8a', roughness: .15, clearcoat: 1, vertexColors: false }), 0).name = 'tuft';
    // three colours in one head, side by side
    const T0 = g.children[0], geo = T0.geometry, p = geo.attributes.position, col = new Float32Array(p.count * 3), C = BRUSH_COLS.map(k => new THREE.Color(PAINTS[k]));
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = C[x < -.2 ? 0 : x > .2 ? 2 : 1]; col[i * 3] = k.r; col[i * 3 + 1] = k.g; col[i * 3 + 2] = k.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    T0.material = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .16, clearcoat: 1 });
    geo.scale(1.5, 1, .8);
    const m = ptGold();
    add(lathe([[.5, 0], [.56, .06], [.54, .16], [.46, .3], [.44, .9], [.4, 1.1], [.34, 1.2]], 36).scale(1.35, 1, .85), m, 1.85);
    add(lathe([[.3, 0], [.42, .8], [.36, 2.2], [.2, 4.4], [.13, 5.2], [.15, 5.5], [0, 5.6]], 30), new THREE.MeshPhysicalMaterial({ color: '#7a1626', roughness: .2, clearcoat: 1 }), 3);
    return g;
  });
}
KIND.masterpiece = (c, o, dir, t) => {
  const { sp, e } = c, f = flatDir(dir), side = v3(f.z, 0, -f.x), start = e.pos.clone().addScaledVector(f, 2.5), run = sp.len / sp.speed, hit = new Set(), yaw = Math.atan2(f.x, f.z), S = 4.4, w = sp.w;
  start.y = groundY(start.x, start.z, e.pos.y + 1);
  for (let i = 0; i < 6; i++) { const p = start.clone().addScaledVector(f, (i + .5) * sp.len / 6); const g = groundAt(p.x, p.z, start.y + 3, .1); if (g > -5) { p.y = g; groundZone(p, w * .5, 'paint', sp.delay + run * (i + 1) / 6); } }
  sfx('incoming', start, 1.6, .8);
  const b = towerBrush().clone(), end = sp.delay + run + .5;
  let gone = -1, y = start.y;
  addLive(b, end, (k, dt) => {
    const s = k * end, f0 = clamp(s / sp.delay, 0, 1), q = clamp((s - sp.delay) / run, 0, 1), out = clamp((s - sp.delay - run) / .5, 0, 1), d = q * sp.len;
    const x = start.x + f.x * d, z = start.z + f.z * d, g = groundAt(x, z, y + 3, .1);
    if (g > -5) y = damp(y, g, 14, dt || .016);
    b.position.set(x + side.x * Math.sin(q * 9) * .8, y + .1 + (1 - f0 * f0 * f0) * 40 + out * out * 40, z + side.z * Math.sin(q * 9) * .8);
    b.rotation.set(0, yaw, 0);
    b.rotateX(-.5 * Math.min(1, q * 8) + .5 * out);
    b.scale.set(S, S * (1 - .12 * Math.min(1, q * 8) * (1 - out)), S);
    if (s < sp.delay || out > 0) return;
    if (gone < 0) { sfx('bigbrush', b.position, 2.6); shakeAt(b.position, 1, 60); wave(v3(x, y + 1, z), 1.6, .6); }
    shakeAt(b.position, dt * 5, 40);
    const n = Math.floor(d / 4);
    while (gone < n) {
      gone++;
      const p = v3(start.x + f.x * gone * 4, y, start.z + f.z * gone * 4);
      BRUSH_COLS.forEach((col, i) => { const a = p.clone().addScaledVector(side, (1 - i) * w * .31); puddle(c, a, col, 1.95, 5.5, { solo: true }); splash(v3(a.x, a.y + .4, a.z), col, 2, 8); });
    }
    for (const u of foes(e.team)) {
      if (hit.has(u)) continue;
      const dx = u.pos.x - start.x, dz = u.pos.z - start.z, a = dx * f.x + dz * f.z, l = dx * side.x + dz * side.z;
      if (Math.abs(a - d) > 2.6 || Math.abs(l) > w / 2 + (u.r || PR) || u.pos.y > y + 6 || u.pos.y < y - 2.5) continue;
      hit.add(u);
      for (const col of BRUSH_COLS) splash(midOf(u), col, 1.6, 5);
      sfx('paint_i', u.pos, 1.8, .7);
      ctxHurt(c, u, sp.dmg, { kb: v3(f.x * 15 + side.x * Math.sign(l || 1) * 4, 7.5, f.z * 15 + side.z * Math.sign(l || 1) * 4) });
    }
  });
};

// ---- Action Painting
RAIN_LOOK.dripwork = i => { const g = bucketOf(BRUSH_COLS[i % 3]); g.scale.setScalar(2.4); const o = new THREE.Group(); o.add(g); return o; };
RAIN_HIT.dripwork = (c, p, i) => { const col = BRUSH_COLS[i % 3]; for (let k = 0; k < 4; k++) { const a = k * 1.571 + i; splash(v3(p.x + Math.cos(a), p.y + .3, p.z + Math.sin(a)), col, 1.4, 6); } puddle(c, p, col, 2.2, 5); };

Object.assign(BOT_USE, {
  canvas: (e, t, s, dist, low) => dist > 5 && (low || (e.lastHit && T - e.lastHit.t < .6)),
  touchup: (e, t, s, dist, low) => low,
  masterpiece: (e, t, s, dist) => dist < 34 && Math.abs(t.pos.y - e.pos.y) < 3
});
GROUNDED.add('touchup');
