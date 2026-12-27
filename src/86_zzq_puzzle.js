// ============================================================ WHAT THE PUZZLEWRIGHT DOES TO PEOPLE: jigsaws, riddles, shuffled spells, dominoes and falling blocks
// st.puzzled, st.riddle and st.scramble. The host decides where the pieces and signs go and who has reached them, and tells everybody
const PZ_STATES = new Set(['puzzled', 'riddle', 'scramble']);
const isPuzzle = u => !!has(u, 'puzzled'), untouchable = u => !!(has(u, 'loom') || has(u, 'puzzled'));
const PZ_SPEED = .92;                       // how fast a loose piece slides, beside a walk
const PIC_W = 1.75, PIC_H = 2.4;            // how big somebody's picture is, in metres
const PIECE_NEAR = 1.3;                     // how close somebody has to come to a piece to pick it up
// host only, before anything takes hold
function mayPuzzle(u, st) {
  if (!body(u) || u.minion || isPuzzle(u)) return false;
  if (st === 'puzzled') return !tooBig(u) && T >= (u.pzRest || 0);
  return !has(u, st);
}
// every machine: the moment one of them takes hold
function puzzled(u, st, by) {
  if (st === 'scramble') { jumbleUp(u); return; }
  if (st === 'riddle') { askRiddle(u, by); return; }
  for (const n of ['bird', 'glide', 'float', 'grab', 'laugh', 'dance', 'roll', 'root', 'freeze', 'stun', 'baby', 'hidden']) delete u.st[n];
  u.leap = null;
  if (u.rid) endRiddle(u);
  if (u.pz) dropPicture(u);
  u.pz = makePicture(u);
  u.pzFloor = u.g ? u.pos.clone() : null;
  if (u.local) u.vel.set(0, Math.min(0, u.vel.y), 0);
  const p = midOf(u);
  fxImpact('puzzle', p, 1.8, true);
  pzBits(p, 12, { spd: 6 });
  sfx('jigbreak', p, 1.3);
  if (u === me) { CAM.jump = 1; ui.banner('You are a jigsaw', 'Slide into your three missing pieces', 2.4); }
  else if (by === me) haWord(u, 'PUZZLED!', '#ffd84a', '#3a1f8a');
  if (!isHost() || REPLAY.on) return;
  if (carrying(u)) dropFlag(u, u.pos.clone());
  bcast('jigset', [u.id, ...scatterSpots(u, 3, 3.1, 4.3).flatMap(q => [r2(q.x), r2(q.y), r2(q.z)])]);
}
// host only: n places around somebody that they can walk to in a straight line
function scatterSpots(u, n, r0, r1) {
  const L = [], a0 = rnd(6.283);
  let y = groundAt(u.pos.x, u.pos.z, u.pos.y + .6, .2);
  const c = v3(u.pos.x, u.pos.y, u.pos.z);
  if (y < c.y - 6 || y < -5) { const q = nearNode(c); if (q) c.set(q.x, q.y, q.z); y = c.y; }
  c.y = y;
  const good = (x, z) => { const g = groundAt(x, z, y + 1.3, .3); return g > -5 && Math.abs(g - y) < 1.35 ? g : null; };
  for (let i = 0; i < n; i++) {
    let got = null;
    for (let k = 0; k < 26 && !got; k++) {
      const a = a0 + i * 6.283 / n + rnd(-.1, .1) * k, r = rnd(r0, r1) * (1 - k * .024), x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r, g = good(x, z);
      if (g === null || good(c.x + Math.sin(a) * r * .5, c.z + Math.cos(a) * r * .5) === null || L.some(q => Math.hypot(q.x - x, q.z - z) < 2)) continue;
      if (ray(v3(c.x, c.y + .9, c.z), v3(x, g + .9, z), .3) < 1) continue;
      got = v3(x, g, z);
    }
    L.push(got || v3(c.x + Math.sin(a0 + i * 2.1) * .9, c.y, c.z + Math.cos(a0 + i * 2.1) * .9));
  }
  return L;
}

// ---- the picture: a real one, taken of them the moment they are hit
const PHOTO = { cam: null };
function photograph(u) {
  if (DRY.on || !u.model) return null;
  const rt = u.photo || (u.photo = new THREE.WebGLRenderTarget(300, 412, { type: THREE.HalfFloatType, samples: Q > 0 ? 4 : 0 }));
  const cam = PHOTO.cam || (PHOTO.cam = new THREE.OrthographicCamera(-PIC_W / 2, PIC_W / 2, PIC_H / 2, -PIC_H / 2, .1, 7)), m = u.model, root = m.root;
  const hidden = [], inner = [], sh = renderer.shadowMap, auto = sh.autoUpdate, due = sh.needsUpdate, old = renderer.getRenderTarget(), alpha = renderer.getClearAlpha(), was = renderer.getClearColor(new THREE.Color()), bg = scene.background, vis = root.visible, ghost = m.ghosted, a = root.rotation.y;
  if (ghost) m.ghost(false);
  for (const q of scene.children) if (q !== root && !q.isLight && q.visible) { hidden.push(q); q.visible = false; }
  for (const q of [m.shield, m.iceB]) if (q && q.visible) { inner.push(q); q.visible = false; }
  root.visible = true;
  cam.position.set(root.position.x + Math.sin(a) * 3.5, root.position.y + PIC_H / 2 - .06, root.position.z + Math.cos(a) * 3.5);
  cam.lookAt(root.position.x, cam.position.y, root.position.z);
  cam.updateMatrixWorld();
  scene.background = null;
  sh.autoUpdate = sh.needsUpdate = false;
  renderer.setClearColor(0x000000, 0);
  renderer.setRenderTarget(rt);
  try { renderer.clear(); renderer.render(scene, cam); } catch (x) { console.warn('photo', x); }
  renderer.setRenderTarget(old);
  renderer.setClearColor(was, alpha);
  sh.autoUpdate = auto;
  sh.needsUpdate = due;
  scene.background = bg;
  root.visible = vis;
  for (const q of hidden) q.visible = true;
  for (const q of inner) q.visible = true;
  if (ghost) m.ghost(true);
  return rt.texture;
}
// the four pieces: 0 is the one you slide about as. [column, row], row 0 at the bottom
const PIC_AT = [[0, 1], [1, 1], [0, 0], [1, 0]];
const picGeo = i => lkGeo('pzPic' + i, () => {
  const [x, y] = PIC_AT[i], g = new THREE.ExtrudeGeometry(jigShape(PIC_W / 2, PIC_H / 2, jigSides(x, y, 2, 2)), { depth: .05, bevelEnabled: false, curveSegments: 4 }), p = g.attributes.position, uv = new Float32Array(p.count * 2), ox = (x - .5) * PIC_W / 2, oy = (y - .5) * PIC_H / 2;
  g.translate(0, 0, -.025);
  for (let k = 0; k < p.count; k++) { uv[k * 2] = (p.getX(k) + ox) / PIC_W + .5; uv[k * 2 + 1] = (p.getY(k) + oy) / PIC_H + .5; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
});
const picMat = (map, col) => {
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: map }, on: { value: map ? 1 : 0 }, c: { value: new THREE.Color(col) }, g: { value: 0 } },
    vertexShader: 'varying vec2 u;varying vec3 n;varying vec2 q;void main(){u=uv;n=normal;q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;varying vec3 n;varying vec2 q;uniform sampler2D map;uniform float on,g;uniform vec3 c;void main(){
      vec4 t=on>.5?texture2D(map,u):vec4(0.);
      vec2 e=abs(fract(u*vec2(7.,9.6))-.5);float ln=smoothstep(.46,.5,max(e.x,e.y));   // squared paper behind them, in their team's colour
      vec3 bg=mix(vec3(.62,.54,.4),c*.6,.62)*(1.-.22*ln)*(.8+.3*u.y);
      vec3 k=mix(bg,t.rgb/max(t.a,.001)*1.1,t.a);
      if(abs(n.z)<.5)k=mix(vec3(.9,.82,.66),c,.5)*.7;                                  // the cut edge of the card
      gl_FragColor=vec4(k*(1.+g)+vec3(1.,.8,.3)*g*.35,1.);}` });
  m.own = true;
  return m;
};
function makePicture(u) {
  const o = new THREE.Group(), mat = picMat(photograph(u), TEAMS[u.team].col), L = PIC_AT.map((_, i) => { const q = new THREE.Mesh(picGeo(i), mat); q.castShadow = true; o.add(q); return q; });
  scene.add(o);
  return { o, mat, L, t: T, got: [true, false, false, false], gotT: [0, 0, 0, 0], at: null, n: 0, from: midOf(u), hid: new Set() };
}
function dropPicture(u) {
  const z = u.pz;
  if (!z) return;
  u.pz = null;
  scene.remove(z.o);
  z.mat.dispose();
  for (const o of z.hid) o.visible = true;
}
SHAPE.jigset = span(0, 9);
SHAPE.jiggot = [0, 1, 2];
SHAPE.jigdone = [0];
for (const k of ['jigset', 'jiggot', 'jigdone']) FROM_HOST.add(k);
EV.jigset = d => { const u = ents.get(d[0]); if (u && u.pz) { u.pz.at = [null, v3(d[1], d[2], d[3]), v3(d[4], d[5], d[6]), v3(d[7], d[8], d[9])]; u.pz.t = T; } };
EV.jiggot = d => {
  const u = ents.get(d[0]), z = u && u.pz, i = d[1];
  if (!z || !z.at || !z.at[i] || z.got[i]) return;
  z.got[i] = true;
  z.gotT[i] = T;
  z.n++;
  const p = v3(z.at[i].x, z.at[i].y + .8, z.at[i].z);
  pzSpark(p, 14, 4);
  sfx('jigfit', p, 1.1, 1 + z.n * .14);
  const by = ents.get(d[2]);
  if (by && by !== u && by.local) aided(u, by.id);
};
EV.jigdone = d => { const u = ents.get(d[0]); if (u) delete u.st.puzzled; };
// host only, every frame: who has reached what
function tendPuzzles() {
  if (!isHost() || !MS || MS.ph !== 'fight' || REPLAY.on) return;
  for (const u of ents.values()) {
    const z = u.pz;
    if (z && z.at && !u.dead && isPuzzle(u) && T - z.t > .35) {
      if (z.n >= 3) { if (T > z.last + .32) bcast('jigdone', [u.id]); continue; }
      for (let i = 1; i < 4; i++) {
        if (z.got[i]) continue;
        const by = [u, ...ents.values()].find(w => w.team === u.team && !w.dead && (w === u || !isPuzzle(w)) && Math.hypot(w.pos.x - z.at[i].x, w.pos.z - z.at[i].z) < PIECE_NEAR && Math.abs(w.pos.y - z.at[i].y) < 2.4);
        if (by) { z.last = T; bcast('jiggot', [u.id, i, by.id]); }
      }
    }
    if (u.rid && u.rid.at && !u.rid.over) judgeAnswer(u);
  }
}
EACH_FRAME.push(() => { tendPuzzles(); for (const u of ents.values()) if (u.rid && (u.dead || (!isHost() && T > u.rid.t + SPELLS.riddle.st[1] + 1))) endRiddle(u); });

const _pk = v3();
// every frame, for every wizard, after the body has been placed. The body is hidden and the picture drawn in its place
function stepPuzzled(e, dt) {
  const z = e.pz;
  if (!z) return;
  const on = isPuzzle(e), m = e.model;
  if (!on || e.dead) {
    const was = !e.dead;
    dropPicture(e);
    if (was) backTo3d(e);
    return;
  }
  for (const o of m.root.children) if (o.visible && o !== m.iceB) { z.hid.add(o); o.visible = false; }
  if (e.hands) e.hands.L.forEach(h => { h.g.visible = false; });
  const s = T - z.t, face = Math.atan2(camera.position.x - e.pos.x, camera.position.z - e.pos.z), cs = Math.cos(face), sn = Math.sin(face), whole = z.n >= 3 ? 1 : z.n / 3, W4 = PIC_W / 4, H4 = PIC_H / 4;
  z.k = damp(z.k || 0, whole, 7, dt);
  const left = e.st.puzzled.u - T;
  z.mat.uniforms.g.value = z.n >= 3 ? .4 + .4 * Math.sin(T * 30) : left < 1 ? .15 + .15 * Math.sin(T * 18) : 0;
  // where the middle of the whole picture is. With pieces missing, yours sits just off the floor
  const cx = W4 * (1 - z.k), cy = lerp(H4 + .14, PIC_H / 2 + .06, z.k) - H4 * (1 - z.k) + Math.sin(T * 3) * .04, V = Math.hypot(e.vel.x || 0, e.vel.z || 0), side = clamp(((e.vel.x || 0) * cs - (e.vel.z || 0) * sn) / 8, -1, 1);
  const slot = (i, out) => { const [x, y] = PIC_AT[i], X = (x - .5) * PIC_W / 2 + cx, Y = (y - .5) * PIC_H / 2; return out.set(e.pos.x + X * cs, e.pos.y + cy + Y, e.pos.z - X * sn); };
  z.L.forEach((o, i) => {
    slot(i, _pk);
    let turn = -side * .22, spin = face;
    if (i && !z.got[i]) {
      const f = z.at ? easeOut(clamp(s / .45, 0, 1)) : 0, q = z.at ? z.at[i] : z.from;
      _pk.lerpVectors(z.from, _pk.set(q.x, q.y + H4 + .22 + Math.sin(T * 2.4 + i * 2) * .1, q.z), f);
      _pk.y += Math.sin(f * Math.PI) * 1.2;
      turn = Math.sin(T * 1.6 + i * 2) * .16 + (1 - f) * 5;
      spin = Math.atan2(camera.position.x - _pk.x, camera.position.z - _pk.z) + (1 - f) * 7;
      if (f >= 1) {
        const mine = e === me || (me && me.team === e.team);
        if (Math.random() < dt * (mine ? 44 : 16)) P(q.x + rnd(-.35, .35), q.y + .05, q.z + rnd(-.35, .35), 0, rnd(1.5, 4), 0, rnd(.5, 1), .08, .02, 14, i % 2 ? EL.puzzle.l2 : EL.puzzle.l, 1, { hdr: mine ? 3 : 1.6 });
        if (T > (z['r' + i] || 0)) { z['r' + i] = T + .8; shock(q, PIECE_NEAR, mine ? EL.puzzle.c2 : EL.puzzle.c, .7); }
      }
    } else if (i) {
      const f = ss(clamp((T - z.gotT[i]) / .3, 0, 1), 0, 1), q = z.at[i];
      if (f < 1) { const a = _pk.clone(); _pk.set(q.x, q.y + H4 + .22, q.z).lerp(a, f); turn = (1 - f) * 3; }
    } else if (V > 2 && Math.random() < dt * 26) P(e.pos.x + rnd(-.3, .3), e.pos.y + .06, e.pos.z + rnd(-.3, .3), 0, rnd(.2, .8), 0, .4, .07, .01, 14, EL.puzzle.l2, .9, { hdr: 2 });
    const pop = Math.min(1, .2 + s * 6);
    o.position.copy(_pk);
    o.rotation.set(0, spin, turn, 'YXZ');
    o.scale.setScalar(pop);
    o.visible = !(has(e, 'hidden') && me && me.team !== e.team);
  });
  if (e.st.puzzled) e.st.puzzled.k = whole;
}
// all four together, or the time ran out: a wizard again
function backTo3d(u) {
  const p = midOf(u);
  u.pzRest = T + PZ_REST;
  u.st.safe = { u: T + PZ_GRACE, v: 1 };
  pzBits(p, 14, { spd: 6 });
  pzSpark(p, 24, 7);
  flash(p, EL.puzzle.c2, 40, .35, 10);
  bubble(p, 1.8, EL.puzzle.c2, .3);
  sfx('jigwhole', p, 1.2);
  if (u === me) CAM.jump = 1;
}
// a piece never slides off an edge
function stayOnFloor(e) {
  const g = groundAt(e.pos.x, e.pos.z, e.pos.y + .7, .15), f = e.pzFloor;
  if (f && g < f.y - 2.6) { const y = e.pos.y; e.pos.copy(f); if (y > f.y) e.pos.y = Math.max(f.y, Math.min(y, f.y + .5)); e.vel.set(0, 0, 0); return; }
  if (e.g) { if (f) f.copy(e.pos); else e.pzFloor = e.pos.clone(); return; }
  if (!f && e.pos.y < -3) { const q = nearNode(e.pos); if (q) { e.pos.set(q.x, q.y + .1, q.z); e.vel.set(0, 0, 0); } }
}
ON_CLEAR.push(() => { for (const u of ents.values()) { dropPicture(u); endRiddle(u); u.pzRest = 0; } });

// what flies: a gilded frame with something moving in it
LOOK.pzframe = () => {
  const f = new THREE.Mesh(lkGeo('pzFrame', () => { const L = []; for (const [x, y, w, h] of [[0, .62, 1.1, .16], [0, -.62, 1.1, .16], [.47, 0, .16, 1.1], [-.47, 0, .16, 1.1]]) L.push(new RoundedBoxGeometry(w, h, .13, 2, .04).translate(x, y, 0)); for (const x of [-.47, .47]) for (const y of [-.62, .62]) L.push(new RoundedBoxGeometry(.24, .24, .17, 2, .06).translate(x, y, 0)); return mergeGeometries(L.map(g => { const q = g.index ? g.toNonIndexed() : g; return q; })); }), lkMat('pzGilt', () => new THREE.MeshStandardMaterial({ color: '#ffcf6a', metalness: .8, roughness: .28, emissive: '#7a4a10', emissiveIntensity: .6 })));
  const c = new THREE.Mesh(lkGeo('pzCanvas', () => new THREE.PlaneGeometry(.86, 1.14)), lkMat('pzCanvasM', () => {
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: WIND, nz: NZ }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 u;uniform float t;${RNOISE}void main(){vec2 p=u-.5;float a=atan(p.y,p.x),r=length(p);float n=fbm(vec2(a*1.27+r*3.-t*1.2,r*4.-t),999.);vec3 k=mix(vec3(.12,.05,.4),vec3(1.,.75,.2),smoothstep(.35,.75,n));gl_FragColor=vec4(k*(1.6+1.4*smoothstep(.5,0.,r)),1.);}` });
    return m;
  }));
  f.castShadow = true;
  return inGroup([0, 0, 5], f, c);
};

// ============================================================ RIDDLE
// each: how it is drawn, and how it is written in a line of text
const SYMS = [
  ['▲', g => { g.moveTo(0, -78); g.lineTo(74, 54); g.lineTo(-74, 54); g.closePath(); }],
  ['●', g => { g.arc(0, 0, 66, 0, 7); }],
  ['■', g => { g.rect(-60, -60, 120, 120); }],
  ['★', g => { for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.571, r = i % 2 ? 34 : 82; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }],
  ['✚', g => { for (const [x, y] of [[-24, -74], [24, -74], [24, -24], [74, -24], [74, 24], [24, 24], [24, 74], [-24, 74], [-24, 24], [-74, 24], [-74, -24], [-24, -24]]) g.lineTo(x, y); g.closePath(); }],
  ['◆', g => { g.moveTo(0, -84); g.lineTo(60, 0); g.lineTo(0, 84); g.lineTo(-60, 0); g.closePath(); }]
];
const symTex = i => lkMat('pzSym' + i, () => cvTex(256, 256, g => { g.translate(128, 128); g.lineJoin = 'round'; g.beginPath(); SYMS[i][1](g); g.lineWidth = 26; g.strokeStyle = 'rgba(40,16,100,.95)'; g.stroke(); g.fillStyle = '#fff'; g.fill(); }));
const plateTex = i => lkMat('pzPlate' + i, () => cvTex(256, 256, g => { g.translate(128, 128); g.lineWidth = 9; g.strokeStyle = '#fff'; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.stroke(); g.globalAlpha = .18; g.fillStyle = '#fff'; g.fill(); g.globalAlpha = 1; g.save(); g.scale(.82, .82); g.beginPath(); SYMS[i][1](g); g.fill(); g.restore(); }));
function askRiddle(u) {
  if (u.rid) endRiddle(u);
  u.rid = { t: T, by: u.st.riddle.by, L: [], at: null };
  sfx('riddle', midOf(u), 1.2);
  if (!isHost() || REPLAY.on) return;
  const L = [...SYMS.keys()].sort(() => Math.random() - .5).slice(0, 3);
  bcast('ridset', [u.id, Math.floor(rnd(3)), ...L, ...scatterSpots(u, 3, 3.4, 4.8).flatMap(q => [r2(q.x), r2(q.y), r2(q.z)])]);
}
SHAPE.ridset = span(0, 13);
SHAPE.ridans = [0, 1, 2];
FROM_HOST.add('ridset').add('ridans');
EV.ridset = d => {
  const u = ents.get(d[0]), q = u && u.rid;
  if (!q) return;
  q.right = clamp(Math.floor(d[1]), 0, 2);
  q.sym = [d[2], d[3], d[4]].map(x => clamp(Math.floor(x), 0, SYMS.length - 1));
  q.at = [0, 1, 2].map(i => v3(d[5 + i * 3], d[6 + i * 3], d[7 + i * 3]));
  const D = Math.max(.2, u.st.riddle ? u.st.riddle.u - T : 4), gold = new THREE.Color('#ffd84a').multiplyScalar(1.9);
  q.at.forEach((p, i) => {
    const m = new THREE.MeshBasicMaterial({ map: plateTex(q.sym[i]), color: gold, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), o = new THREE.Mesh(G.plane, m), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: symTex(q.sym[i]), color: new THREE.Color('#ffd84a').multiplyScalar(1.3), transparent: true, depthWrite: false })), g = new THREE.Group();
    m.own = true;
    o.renderOrder = 11;
    g.add(o, s);
    g.position.copy(p);
    q.L.push(addLive(g, D, k => {
      const t = k * D, up = easeOut(clamp(t * 4, 0, 1)), left = D - t, hurry2 = left < 1.4 ? .75 + .25 * Math.sin(T * 20) : 1;
      o.position.y = .1;
      o.scale.setScalar(PLATE_R * up + .001);
      o.rotation.y = T * .4;
      s.position.y = .6 + up * .9 + Math.sin(T * 2.5 + i) * .08;
      s.scale.setScalar(.95 * up + .001);
      m.opacity = s.material.opacity = Math.min(1, left * 5) * hurry2;
    }, () => { m.dispose(); s.material.dispose(); }));
  });
  if (u === me) ui.banner('Riddle', riddleSays(u) + ' or pay for it', 2);
  // the one to look for, over their head
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: symTex(q.sym[q.right]), color: new THREE.Color('#ffffff').multiplyScalar(1.4), transparent: true, depthWrite: false }));
  s.renderOrder = 20;
  q.L.push(addLive(s, D, k => {
    const left = (1 - k) * D;
    if (u === me && seeFp(u)) s.position.set(0, .3, -1.6).applyMatrix4(camera.matrixWorld);   // in first person it hangs at the top of the view
    else s.position.set(u.pos.x, u.pos.y + 2.75 + Math.sin(T * 3) * .06, u.pos.z);
    s.scale.setScalar((u === me && seeFp(u) ? .2 : .85) * Math.min(1, k * D * 6) * (1 + .12 * Math.sin(T * 8)) + .001);
    s.material.opacity = Math.min(1, left * 5);
    s.visible = !u.dead;
  }, () => s.material.dispose()));
};
const riddleSays = u => u.rid && u.rid.sym ? 'Stand on ' + SYMS[u.rid.sym[u.rid.right]][0] : 'A riddle';
function endRiddle(u) { if (!u.rid) return; for (const L of u.rid.L) L.dead = true; u.rid = null; if (u.st) delete u.st.riddle; }
// host only: have they answered, or run out of time?
function judgeAnswer(u) {
  const q = u.rid, by = ents.get(q.by);
  if (u.dead || isPuzzle(u)) { q.over = true; bcast('ridans', [u.id, -1, 2]); return; }
  const i = T - q.t > .4 ? q.at.findIndex(p => Math.hypot(p.x - u.pos.x, p.z - u.pos.z) < PLATE_R && Math.abs(p.y - u.pos.y) < 1.6) : -1, gone = !has(u, 'riddle');
  if (i < 0 && !gone) return;
  if (i < 0 && T - q.t < SPELLS.riddle.st[1] - .3) { q.over = true; bcast('ridans', [u.id, -1, 2]); return; }   // a teammate took it off them
  q.over = true;
  const ok = i === q.right;
  bcast('ridans', [u.id, i, ok ? 1 : 0]);
  if (!ok) { const sp = SPELLS.wronganswer; EV.hit([q.by, u.id, sp.i, sp.dmg * (by && by.build ? 1 + .2 * ((by.build.own.riddle || 1) - 1) : 1), 0, 0, 0, ...sp.st, 0]); }
}
EV.ridans = d => {
  const u = ents.get(d[0]), q = u && u.rid;
  if (!q) return;
  const p = d[1] >= 0 && q.at ? q.at[clamp(Math.floor(d[1]), 0, 2)] : u.pos, c = v3(p.x, p.y + .8, p.z);
  if (d[2] === 1) { sfx('riddleyes', c, 1.2); shock(p, 2.4, '#4dff9a', .5); burst(c, 18, { spd: [1, 4], up: 3, life: [.5, 1], s0: .12, s1: .03, tile: 14, c: [.3, 1, .6], hdr: 2.6 }); haWord(u, 'SOLVED!', '#aaffc8', '#0d5a34'); }
  else if (!d[2]) { sfx('riddleno', midOf(u), 1.3); shock(u.pos, 2.4, '#ff4a5a', .5); fxImpact('puzzle', midOf(u), 1.8, true); haWord(u, 'WRONG!', '#ffb0b0', '#7a1020'); }
  endRiddle(u);
};
LOOK.pzquery = () => {
  const o = new THREE.Mesh(lkGeo('pzQ', () => mergeGeometries([curveTube([[-.2, .2, 0], [-.17, .4, 0], [.05, .5, 0], [.23, .34, 0], [.16, .14, 0], [.01, .02, 0], [0, -.16, 0]], .062, .062, 34, 9), new THREE.SphereGeometry(.085, 14, 10).translate(0, -.36, 0)].map(g => g.index ? g.toNonIndexed() : g))), lkMat('pzQM', () => gm('#ffd84a', 2.4, { color: '#fff2c0' })));
  o.scale.setScalar(1.15);
  return inGroup([0, 8, 0], o);
};

// ============================================================ SCRAMBLE: which key does what, on the victim's own machine. The main spell and ultimates stay where they are
function jumbleUp(u) {
  const p = midOf(u);
  sfx('scramble', p, 1.2);
  pzBits(p, 9, { spd: 5 });
  if (u !== me) haWord(u, 'SCRAMBLED!', '#d8ccff', '#3a1f8a');
  if (!u.local) return;
  const S = u.build.slots, L = Object.keys(SLOTS).filter(k => S[k] && SPELLS[S[k]].cat !== 'pri' && SPELLS[S[k]].cat !== 'ult'), by = 1 + Math.floor(rnd(Math.max(1, L.length - 1)));
  u.jumble = {};
  if (L.length > 1) L.forEach((k, i) => { u.jumble[k] = L[(i + by) % L.length]; });
  if (u === me) { ui.banner('Scrambled', L.length > 1 ? 'Your keys have changed places. Left is right' : 'Left is right', 1.8); INPUT.cast = {}; }
}
const jumbled = (e, k) => has(e, 'scramble') && e.jumble && e.jumble[k] || k;   // what this key does now
const keyFor = (e, k) => has(e, 'scramble') && e.jumble ? Object.keys(e.jumble).find(q => e.jumble[q] === k) || k : k;   // which key does this now
const jumbleKey = e => has(e, 'scramble') && e.jumble ? 'j' + Object.values(e.jumble).join('') : '';
EACH_FRAME.push(dt => {
  for (const e of ents.values()) {
    if (e.dead || !has(e, 'scramble') || has(e, 'hidden')) continue;
    for (let i = 0; i < 3; i++) if (Math.random() < dt * 30) { const a = T * 5 + i * 2.09; P(e.pos.x + Math.cos(a) * .55, e.pos.y + 2.05 + Math.sin(T * 6 + i) * .1, e.pos.z + Math.sin(a) * .55, 0, 0, 0, .35, .15, .05, 10, PZ_L[(i * 2 + Math.floor(T * 4)) % 6], 1, { hdr: 1.8, spin: 6 }); }
  }
});
LOOK.pztiles = () => {
  const g = new THREE.Group();
  for (let i = 0; i < 8; i++) { const o = new THREE.Mesh(lkGeo('pzTile', () => new RoundedBoxGeometry(.24, .24, .09, 2, .03)), pzPaint(i % 6)); o.position.set((i % 3 - 1) * .27, (Math.floor(i / 3) - 1) * -.27, 0); o.castShadow = true; g.add(o); }
  return inGroup([3, 5, 4], g);
};

// ============================================================ DOMINO RUN
const dominoGeo = () => lkGeo('pzDom', () => new RoundedBoxGeometry(1.15, 2.3, .26, 2, .06).translate(0, 1.15, 0));
const dominoMat = () => lkMat('pzDomM', () => {
  const t = cvTex(256, 512, g => {
    g.fillStyle = '#f3ead6'; g.fillRect(0, 0, 256, 512);
    g.strokeStyle = '#5a3df0'; g.lineWidth = 9; g.strokeRect(14, 14, 228, 484);
    g.beginPath(); g.moveTo(34, 256); g.lineTo(222, 256); g.stroke();
    g.fillStyle = '#5a3df0';
    for (const [x, y] of [[68, 68], [188, 188], [128, 128], [68, 188], [188, 68], [68, 324], [188, 444], [128, 384]]) { g.beginPath(); g.arc(x, y, 23, 0, 7); g.fill(); }
  });
  const e = cvTex(256, 512, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#8f7bff'; for (const [x, y] of [[68, 68], [188, 188], [128, 128], [68, 188], [188, 68], [68, 324], [188, 444], [128, 384]]) { g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); } });
  return new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: e, emissiveIntensity: 1.8, roughness: .3 });
});
const _pq1 = new THREE.Quaternion(), _pq2 = new THREE.Quaternion();
KIND.dominoes = c => {
  const { sp, e } = c, m = new THREE.InstancedMesh(dominoGeo(), dominoMat(), sp.most), L = [], fall = .055, hits = new Map(), D = sp.dur + sp.most * fall + 1.4;
  m.count = 0;
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  let last = v3(e.pos.x, e.pos.y, e.pos.z), go = 0, end = 0;
  const t0 = T;
  const live1 = addLive(m, D, () => {
    const t = T - t0;
    if (!go && (t > sp.dur || L.length >= sp.most || e.dead)) { go = T; if (L.length) sfx('dominogo', L[0].p, 1); }
    if (!go && !DRY.on) {
      // one more each time she has gone a step further. It stands where she was
      const x = e.pos.x - last.x, z = e.pos.z - last.z, far = Math.hypot(x, z);
      if (far > 6) last.copy(e.pos);
      else if (far >= sp.gap) {
        const g = groundAt(last.x, last.z, last.y + 1, .1);
        if (g > -5 && Math.abs(g - last.y) < 1.6 && !onSpawn(v3(last.x, g, last.z))) { L.push({ p: v3(last.x, g, last.z), a: Math.atan2(x, z), t: T }); sfx('dominoup', last, .6, .9 + L.length * .03); burst(v3(last.x, g + .1, last.z), 4, { spd: [1, 2.5], flat: .3, life: [.3, .6], s0: .15, s1: .5, tile: 2, c: [.7, .64, .8], a: .35, add: 0 }); }
        last.set(e.pos.x, e.pos.y, e.pos.z);
      }
    }
    if (go && !end) end = go + L.length * fall + .9;
    m.count = L.length;
    L.forEach((q, i) => {
      const up = easeOut(clamp((T - q.t) * 5, 0, 1)), s = go ? T - go - i * fall : -1, f = clamp(s / .34, 0, 1), lean = f * f * 1.36, out = end ? clamp((T - end + .35) / .35, 0, 1) : 0;
      _pq1.setFromAxisAngle(UPV, q.a).multiply(_pq2.setFromAxisAngle(CUBE_AX[0], lean));
      m.setMatrixAt(i, _cm.compose(_cp.set(q.p.x, q.p.y - (1 - up) * 2.4 - out * .5, q.p.z), _pq1, _cs.setScalar(1 - out * .98)));
      if (f < .62 || q.down) return;
      q.down = true;
      const a = v3(q.p.x + Math.sin(q.a) * 1.3, q.p.y + .5, q.p.z + Math.cos(q.a) * 1.3);
      sfx('dominohit', a, .8, .85 + (i % 7) * .06);
      shakeAt(a, .1, 16);
      burst(a, 5, { spd: [2, 5], flat: .4, life: [.2, .5], s0: .1, s1: .02, tile: 14, c: EL.puzzle.l, c2: EL.puzzle.l2, hdr: 2.4 });
      if (!c.own) return;
      inRadius(c, v3(a.x, q.p.y, a.z), sp.r, u => { const h = hits.get(u.id) || { n: 0, t: -9 }; if (h.n >= 3 || T - h.t < .1) return; hits.set(u.id, { n: h.n + 1, t: T }); ctxHurt(c, u, sp.dmg, { kb: v3(Math.sin(q.a) * sp.kb, 3, Math.cos(q.a) * sp.kb) }); }, 2.4);
    });
    m.instanceMatrix.needsUpdate = true;
    if (end && T > end) live1.dead = true;
  }, () => m.dispose());
  sfx('dominoup', e.pos, 1);
};

// ============================================================ BLOCK DROP
const cellGeo = () => lkGeo('pzCell', () => new RoundedBoxGeometry(.97, .97, .97, 2, .07).translate(0, .5, 0));
const cellMat = i => lkMat('pzCellM' + i, () => { const t = cvTex(128, 128, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.lineWidth = 12; g.strokeStyle = 'rgba(0,0,0,.34)'; g.strokeRect(20, 20, 88, 88); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(30, 30, 68, 14); }); return new THREE.MeshStandardMaterial({ color: PZ_COLS[i], map: t, emissive: PZ_COLS[i], emissiveMap: t, emissiveIntensity: .24, roughness: .26 }); });
const tileGlow = () => lkGeo('pzTg', () => new THREE.PlaneGeometry(.94, .94).rotateX(-Math.PI / 2));
KIND.blockdrop = (c, o, dir, t, R) => {
  const { sp, e } = c;
  if (!DRY.on && onSpawn(t)) { noTrapHere(c); return; }
  const f = flatDir(dir), yaw = Math.atan2(f.x, f.z), S = sp.cell * (1 + .05 * (c.rk - 1)), set = BLOCK_SETS[R() < .5 ? 0 : 1], flip = R() < .5, near = R() < .5, col0 = Math.floor(R() * 6), g = new THREE.Group(), first = .8, step = .32, lane = first + step * 3 + .45, clear = lane + .28, D = clear + .5, cs = Math.cos(yaw), sn = Math.sin(yaw);
  // [across, away] to a place in the arena. The empty lane is on her side or on the far side
  const cell = (x, y) => { const X = ((flip ? 3 - x : x) - 1.5) * S, Z = ((near ? y + 1 : y) - 1.5) * S; return v3(t.x + X * cs + Z * sn, t.y, t.z - X * sn + Z * cs); };
  const parts = [...set.map((L, i) => ({ L: L.map(([x, y]) => cell(x, y)), at: first + i * step, col: (col0 + i) % 6 })), { L: [0, 1, 2, 3].map(x => cell(x, near ? -1 : 3)), at: lane, col: (col0 + 3) % 6, bar: true }];
  const bodies = parts.map(q => {
    const m = new THREE.InstancedMesh(cellGeo(), cellMat(q.col), 4), w = new THREE.InstancedMesh(tileGlow(), lkMat('pzWarn' + q.col, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(PZ_COLS[q.col]).multiplyScalar(1.5), transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })), 4);
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = w.frustumCulled = false;
    w.renderOrder = 11;
    g.add(m, w);
    return { m, w };
  });
  _pq1.setFromAxisAngle(UPV, yaw);
  const qy = _pq1.clone();
  sfx('incoming', t, 1, 1.6);
  addLive(g, D, k => {
    const s = k * D, white = ss(s, clear - .22, clear), out = clamp((s - clear) / .4, 0, 1);
    parts.forEach((q, i) => {
      const { m, w } = bodies[i], d = clamp((s - q.at + .42) / .42, 0, 1), h = (1 - d * d) * 19, seen = s > q.at - .42, warn = clamp((s - q.at + (q.bar ? .5 : .75)) * 6, 0, 1) * (s < q.at ? 1 : 0), sq = s > q.at ? Math.max(0, 1 - (s - q.at) * 6) * .14 : 0;
      q.L.forEach((p, j) => {
        m.setMatrixAt(j, _cm.compose(_cp.set(p.x, p.y + h + out * (1 + j % 3) * 1.6, p.z), qy, seen ? _cs.set(S * (1 - out), sp.h * (1 - sq) * (1 - out) + .0001, S * (1 - out)) : _cs.setScalar(.0001)));
        w.setMatrixAt(j, _cm.compose(_cp.set(p.x, p.y + .12, p.z), qy, _cs.setScalar(Math.max(.0001, S * warn * (.94 + .06 * Math.sin(T * 24))))));
      });
      m.instanceMatrix.needsUpdate = w.instanceMatrix.needsUpdate = true;
      if (s >= q.at && !q.down) { q.down = true; land(q); }
      if (s >= clear && !q.gone) { q.gone = true; for (const p of q.L) { const a = v3(p.x, p.y + 1, p.z); pzBits(a, 4, { spd: 7, up: 3 }); burst(a, 5, { spd: [2, 9], life: [.2, .5], s0: .3, s1: .05, tile: 14, c: [1, 1, 1], c2: PZ_L[q.col], hdr: 3 }); } }
    });
    if (white > 0 && out < 1) holdLight(g, v3(t.x, t.y + 1.5, t.z), '#ffffff', 90 * white * (1 - out), 16);
    if (s >= clear && !g.userData.done) { g.userData.done = true; sfx('lineclear', t, 1.5); shock(t, S * 2.6, '#ffffff', .4); flash(v3(t.x, t.y + 2, t.z), '#ffffff', 160, .35, 22); }
  }, () => { for (const { m, w } of bodies) { m.dispose(); w.dispose(); } });
  function land(q) {
    const mid = q.L.reduce((a, b) => a.add(b), v3()).multiplyScalar(.25);
    sfx('blockland', mid, 1.3, q.bar ? .75 : 1);
    shakeAt(mid, q.bar ? .7 : .4, 34);
    shock(mid, S * 1.6, PZ_COLS[q.col], .35);
    burst(v3(mid.x, mid.y + .2, mid.z), 10, { spd: [2, 7], flat: .2, life: [.4, .9], s0: .4, s1: 1.3, tile: 2, c: [.6, .55, .5], a: .35, add: 0, drag: 2.5 });
    if (DRY.on) return;
    if (c.own) for (const u of [...foes(e.team)]) {
      if (u.pos.y > t.y + sp.h || u.pos.y < t.y - 2) continue;
      const r = (u.r || PR) * .6 + S / 2;
      if (q.L.some(p => { const x = u.pos.x - p.x, z = u.pos.z - p.z; return Math.abs(x * cs - z * sn) < r && Math.abs(x * sn + z * cs) < r; })) ctxHurt(c, u, q.bar ? sp.dmg2 : sp.dmg, { kb: q.bar ? v3(0, 9, 0) : null });
    }
    // solid until the whole thing clears
    for (const p of q.L) W.temp.push(Object.assign(boxCol(p.x, p.y - .3, p.z, S * .98, sp.h + .3, S * .98, yaw), { u: T + clear - q.at }));
    for (const u of ents.values()) if (u.local && !u.dead) pushOut(u.pos, PR, u.pos.y + .1, u.pos.y + PH);
  }
};

addLayers({
  jigbreak: [['n', .05, 'highpass', 3800, 3000, 1, 1], ['n', .3, 'bandpass', 2200, 500, 1.4, 1], ['o', .4, 'triangle', 988, 196, 0, .5], ...[.08, .15, .21, .28].map(a => ['n', .03, 'bandpass', 2600, 1800, 3, .8, a])],
  jigfit: [['n', .035, 'bandpass', 1700, 1200, 3, 1.4], ['o', .05, 'sine', 240, 140, 0, 1], ['o', .3, 'sine', 784, 784, 0, .4, .03]],
  jigwhole: [['n', .04, 'bandpass', 1700, 1200, 3, 1.4], ...[523, 659, 784, 1047].map((f, i) => ['o', .4, 'sine', f, f, 0, .34, i * .05]), ['n', .3, 'highpass', 3000, 6000, 1, .4]],
  riddle: [['o', .3, 'triangle', 330, 494, 0, .5], ['o', .4, 'triangle', 392, 622, 0, .4, .14], ['n', .3, 'bandpass', 900, 2400, 2, .4]],
  riddleyes: [['o', .16, 'sine', 784, 784, 0, .6], ['o', .4, 'sine', 1175, 1175, 0, .6, .11]],
  riddleno: [['o', .24, 'sawtooth', 196, 185, 0, .4], ['o', .45, 'sawtooth', 147, 131, 0, .45, .18], ['n', .3, 'lowpass', 1400, 160, 1, 1, .18]],
  scramble: [0, .05, .1, .15, .2, .25, .3].map((a, i) => ['n', .035, 'bandpass', 1400 + (i * 733) % 1700, 1200, 3, 1, a]),
  dominoup: [['n', .05, 'bandpass', 1500, 900, 2, 1], ['o', .06, 'sine', 210, 150, 0, .7]],
  dominogo: [['n', .3, 'bandpass', 500, 1500, 1.2, .8], ['o', .3, 'sine', 120, 70, 0, .7]],
  dominohit: [['n', .05, 'bandpass', 1900, 1100, 2.4, 1.3], ['o', .09, 'triangle', 320, 170, 0, .8], ['o', .12, 'sine', 110, 60, 0, .8]],
  blockland: [['n', .14, 'lowpass', 1300, 140, 1, 1.5], ['o', .26, 'sine', 120, 40, 0, 1.4], ['o', .08, 'square', 330, 220, 0, .12]],
  lineclear: [...[523, 784, 1047, 1568].map((f, i) => ['o', .22, 'square', f, f, 0, .13, i * .045]), ['n', .4, 'bandpass', 1200, 5200, 1, 1]]
}, { jigbreak: -13, jigfit: -14, jigwhole: -14, riddle: -15, riddleyes: -14, riddleno: -13, scramble: -14, dominoup: -19, dominogo: -17, dominohit: -15, blockland: -12, lineclear: -13 });
