// ============================================================ SHADOWS WITH A LIFE OF THEIR OWN: how they are drawn, and what the Shadowthief wears
// They are not the game's real shadows, so they look the same on every graphics setting. Each is one flat card: solid black, with a thin rim of light so that it can be read on a dark floor
const INK = [.012, .012, .022];
const umInk = () => lkMat('umInk', () => new THREE.MeshStandardMaterial({ color: '#07070c', roughness: .32, metalness: .2, emissive: '#98a2c6', emissiveIntensity: .035, side: THREE.DoubleSide, envMapIntensity: .8 }));

// ---- the shapes. Drawn in a box 100 wide and 125 high, feet at the bottom. eyes: cut-outs that light shows through
const umPoly = (g, L) => { g.beginPath(); L.forEach((q, i) => q.length > 2 ? g.quadraticCurveTo(...q) : i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fill(); };
const umTeeth = (x0, x1, y, h, n) => Array.from({ length: n * 2 + 1 }, (_, i) => [x0 + (x1 - x0) * i / (n * 2), y + (i % 2 ? h : 0)]);
// cloth that has been torn at the hem: n rags between two points, each hanging h low
const umRags = (x0, y0, x1, y1, n, h) => Array.from({ length: n * 3 + 1 }, (_, i) => { const k = i / (n * 3), m = i % 3, b = Math.floor(i / 3), d = m === 1 ? h * (.55 + .45 * Math.sin(b * 2.4 + 1)) : m === 2 ? h * .3 : 0; return [lerp(x0, x1, k) + (m === 1 ? .8 : 0), lerp(y0, y1, k) + d]; });
// a hand with long fingers. x, y: the wrist, a: which way it points, s: how big
const umHand = (g, x, y, a, s, flip = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s * flip, s); g.beginPath(); g.ellipse(0, 3, 2.6, 3.6, 0, 0, 7); g.fill(); g.lineCap = 'round'; g.lineJoin = 'round'; for (const [q, L, b] of [[-.62, 8, -.5], [-.24, 10.5, -.15], [.06, 11, .1], [.36, 9.6, .35]]) { const ex = Math.sin(q) * L, ey = 3 + Math.cos(q) * L; g.lineWidth = 1.5; g.beginPath(); g.moveTo(Math.sin(q) * 2, 3); g.quadraticCurveTo(ex * .75 + b, ey * .7, ex, ey); g.stroke(); g.lineWidth = .7; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + Math.sin(q - b * .5) * 2.6, ey + 2.4); g.stroke(); } g.lineWidth = 1.7; g.beginPath(); g.moveTo(-1.5, 1.5); g.quadraticCurveTo(-5.5, 3, -5.6, 7); g.stroke(); g.restore(); };
const umHat = g => {
  umPoly(g, [[63, 5], [57, 3, 53, 8], [47, 17, 41, 30], [58.5, 30], [58, 19, 57.5, 13], [59, 8, 63, 5]]);   // a crooked tip
  umPoly(g, [[50, 26], [66, 26, 84, 32], [74, 36, 61, 36.5], [50, 38.5, 39, 36.5], [27, 37, 14, 34], [30, 27, 50, 26]]);
};
const umHead = g => { umPoly(g, [[41.5, 35], [40.5, 43, 45, 48], [50, 52, 55, 48], [59.5, 43, 58.5, 35]]); for (const x of [-1, 1]) umPoly(g, [[50 + x * 7, 36], [50 + x * 12, 43, 50 + x * 10.5, 55], [50 + x * 8, 60], [50 + x * 7, 50], [50 + x * 4, 45]]); };   // hair on both sides
const umEyes = g => { for (const x of [-1, 1]) umPoly(g, [[50 + x * 2.2, 44.4], [50 + x * 5, 41.6, 50 + x * 7.6, 40.6], [50 + x * 6.4, 44.6, 50 + x * 2.2, 44.4]]); };
// cloth catches a little light along its folds
const umFolds = g => { g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = 50 + (i - 4) * 2.1, e = 50 + (i - 4) * 7.4; g.lineWidth = .9 + (i % 3) * .5; g.beginPath(); g.moveTo(x, 60 + Math.abs(i - 4) * 1.6); g.bezierCurveTo(x + (i - 4) * .4, 78, e, 92, e + (i % 2 ? 1.5 : -1), 114); g.stroke(); } g.lineWidth = .8; g.beginPath(); g.moveTo(24, 33.6); g.quadraticCurveTo(50, 29, 76, 33); g.stroke(); g.beginPath(); g.moveTo(44, 27); g.quadraticCurveTo(49, 16, 54, 9); g.stroke(); };
const umCloak = g => umPoly(g, [[43, 49], [31, 53, 27, 66], [22, 92, 14, 116], ...umRags(14, 116, 86, 116, 8, 7), [78, 92, 73, 66], [69, 53, 57, 49], [60, 44], [54, 50], [46, 50], [40, 44]]);
const UM_SHAPES = {
  // a crooked hat, a cloak in rags, and long hands held a little away from her sides
  stand: [g => {
    umHat(g); umHead(g); umCloak(g);
    for (const x of [-1, 1]) umPoly(g, [[50 + x * 17, 54], [50 + x * 27, 62, 50 + x * 31, 80], ...(x < 0 ? umRags(18, 82, 29, 86, 2, 5) : umRags(82, 82, 71, 86, 2, 5)), [50 + x * 18, 72]]);
    umHand(g, 22.5, 83, .22, .92, 1); umHand(g, 77.5, 83, -.22, .92, -1);
  }, umEyes, umFolds],
  // the same, with an arm flung out
  throw: [g => {
    umHat(g); umHead(g); umCloak(g);
    umPoly(g, [[33, 54], [23, 62, 19, 80], ...umRags(18, 82, 29, 86, 2, 5), [32, 72]]);
    umPoly(g, [[64, 52], [76, 48, 86, 45], ...umRags(87, 49, 72, 60, 3, 6), [68, 66]]);
    umHand(g, 22.5, 83, .22, .92, 1); umHand(g, 85, 47, -1.75, 1, 1);
  }, umEyes, umFolds],
  // a dragon seen from above, flying toward the top of the card
  beast: [g => {
    umPoly(g, [[50, 2], [53, 8], [56, 14], [62, 6], [59, 19], [55, 24], [54, 34], [57, 44], [57, 62], [54, 78], [52, 96], [55, 108], [50, 123], [45, 108], [48, 96], [46, 78], [43, 62], [43, 44], [46, 34], [45, 24], [41, 19], [38, 6], [44, 14], [47, 8]]);
    for (const x of [-1, 1]) {
      const q = L => L.map(([a, b]) => [50 + x * a, b]);
      umPoly(g, q([[5, 40], [16, 30], [30, 27], [47, 38], [49, 60], [42, 52], [38, 70], [31, 57], [25, 76], [19, 60], [12, 72], [6, 62]]));   // a wing, with the skin torn between its fingers
      umPoly(g, q([[5, 66], [14, 76], [18, 88], [15, 86], [13, 91], [10, 85], [4, 76]]));   // a hind leg
      umPoly(g, q([[4, 33], [11, 24], [13, 15], [16, 24], [19, 18], [17, 29], [7, 40]]));
    }
  }, g => { for (const x of [-1, 1]) umPoly(g, [[50 + x * 1.6, 17], [50 + x * 5.4, 13.5], [50 + x * 5, 17.4]]); }],
  // the end of a long arm: it reaches upward
  claw: [g => { umPoly(g, [[38, 124], [36, 88], [26, 70], [30, 62], [12, 34], [9, 10], [20, 32], [35, 54], [34, 24], [38, 2], [43, 26], [46, 52], [54, 24], [61, 3], [61, 28], [56, 55], [72, 36], [86, 18], [80, 42], [65, 66], [70, 74], [90, 66], [76, 84], [64, 94], [62, 124]]); }, null]
};
// red: the shape itself, soft at the edge so that the shader can find the rim. green: the eyes. blue: light along the folds
const umTex = k => lkMat('umT' + k, () => cvTex(512, 640, g => {
  g.fillStyle = '#000'; g.fillRect(0, 0, 512, 640);
  g.translate(40, 40); g.scale(4.32, 4.48);
  const [body, eyes, folds] = UM_SHAPES[k];
  g.filter = 'blur(8px)'; g.fillStyle = g.strokeStyle = '#f00'; body(g);
  g.filter = 'none'; g.globalAlpha = .62; body(g); g.globalAlpha = 1;
  g.globalCompositeOperation = 'lighter';
  if (folds) { g.filter = 'blur(3px)'; g.strokeStyle = '#00a'; folds(g); }
  if (eyes) { g.fillStyle = '#0f0'; g.filter = 'blur(7px)'; g.globalAlpha = .55; eyes(g); g.globalAlpha = 1; g.filter = 'blur(1px)'; eyes(g); }
}, false));
// rim: colour of the edge, eye: how brightly the eyes burn, a: 0 to 1, hurt: flares when it is hit
function umMat(k, rim, o = {}) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5,
    uniforms: { map: { value: umTex(k) }, t: WIND, a: { value: 1 }, hurt: { value: 0 }, eye: { value: o.eye ?? 1 }, c: { value: new THREE.Color(rim) }, wob: { value: o.wob ?? 1 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform sampler2D map;uniform float t,a,hurt,eye,wob;uniform vec3 c;void main(){
      float low=1.-u.y;vec2 q=u+vec2(sin(u.y*19.+t*3.1)+sin(u.y*37.-t*4.7)*.5,sin(u.x*23.+t*2.6)*.6)*.006*wob*(.35+low*1.4);
      vec4 s=texture2D(map,q);float b=smoothstep(.46,.6,s.r),r=smoothstep(.08,.44,s.r)*(1.-b),e=s.g;
      vec3 k=vec3(.006,.006,.012)*b+c*r*(.55+hurt*2.5)+c*b*hurt*.5+c*b*s.b*.16+(c*smoothstep(.05,.5,e)*.8+mix(c,vec3(1.),.6)*smoothstep(.55,.95,e)*2.4)*eye;
      float al=max(b*.97,r*.5)*a;if(al<.01)discard;gl_FragColor=vec4(k,al);}` });
  m.own = true;
  return m;
}
const umCard = () => lkGeo('umCard', () => new THREE.PlaneGeometry(1, 1.25).translate(0, .625, 0));   // stands on its bottom edge
function umFig(k, rim, o) { const q = new THREE.Mesh(umCard(), umMat(k, rim, o)); q.renderOrder = 8; return q; }
const FIG_W = 1.72;   // how wide a standing shadow is drawn. It is a quarter taller than that
// ---- where a card goes. Feet at p, head toward up, lying against whatever faces n
const _umX = v3(), _umY = v3(), _umZ = v3(), _umM = new THREE.Matrix4();
function layCard(o, p, up, n, w, h = w, lift = .05) {
  _umZ.copy(n).normalize();
  _umY.copy(up).addScaledVector(_umZ, -up.dot(_umZ)).normalize();
  _umX.crossVectors(_umY, _umZ);
  o.quaternion.setFromRotationMatrix(_umM.makeBasis(_umX, _umY, _umZ));
  o.position.copy(p).addScaledVector(_umZ, lift);
  o.scale.set(w, Math.max(.001, h), 1);
}
// upright, turned toward whoever is looking
function standCard(o, p, w, h = w) { o.rotation.set(0, Math.atan2(camera.position.x - p.x, camera.position.z - p.z), 0); o.position.copy(p); o.scale.set(w, Math.max(.001, h), 1); }

// ---- a black band along the floor through any number of points
const umBandMat = rim => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, uniforms: { c: { value: new THREE.Color(rim) }, a: { value: 1 }, t: WIND },
  vertexShader: 'attribute float al,sd;varying float A,S;void main(){A=al;S=sd;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying float A,S;uniform vec3 c;uniform float a,t;void main(){float e=1.-abs(S)+.07*sin(A*40.-t*9.)+.05*sin(A*91.+t*13.);float b=smoothstep(.22,.36,e),r=smoothstep(.04,.24,e)*(1.-b);float al=max(b*.96,r*.5)*a;if(al<.01)discard;gl_FragColor=vec4(vec3(.006,.006,.012)*b+c*r*.6,al);}' }); m.own = true; return m; };
function umBand(n, rim) {
  const g = ribbonGeo(n), o = new THREE.Mesh(g, umBandMat(rim)), al = g.attributes.al;
  for (let i = 0; i < n; i++) al.array[i * 2] = al.array[i * 2 + 1] = i / (n - 1);
  o.frustumCulled = false;
  o.renderOrder = 8;
  // pts: where it runs, w(k): half its width at k, 0 at the start and 1 at the end
  o.lay = (pts, w) => {
    const p = g.attributes.position;
    for (let i = 0; i < n; i++) {
      const q = pts[Math.min(i, pts.length - 1)], r = pts[Math.min(i + 1, pts.length - 1)], l = pts[Math.max(0, Math.min(i - 1, pts.length - 2))], x = r.x - l.x, z = r.z - l.z, L = Math.hypot(x, z) || 1, k = w(i / (n - 1));
      p.setXYZ(i * 2, q.x - z / L * k, q.y + .06, q.z + x / L * k);
      p.setXYZ(i * 2 + 1, q.x + z / L * k, q.y + .06, q.z - x / L * k);
    }
    p.needsUpdate = true;
  };
  return o;
}

// ============================================================ WHAT FLIES
LOOK.umknife = () => {
  const b = new THREE.Mesh(lkGeo('umKn', () => { const s = new THREE.Shape(); [[0, .52], [.075, .12], [.05, -.1], [.13, -.14], [.13, -.19], [.032, -.18], [.028, -.42], [-.028, -.42], [-.032, -.18], [-.13, -.19], [-.13, -.14], [-.05, -.1], [-.075, .12]].forEach((q, i) => s[i ? 'lineTo' : 'moveTo'](...q)); return new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelSize: .012, bevelThickness: .022, bevelSegments: 1 }).translate(0, 0, -.01).rotateX(Math.PI / 2); }), umInk());
  const e = new THREE.Mesh(lkGeo('umKe', () => new THREE.BoxGeometry(.014, .05, .56).translate(0, 0, .2)), lkMat('umEdge', () => gm('#cfd8ff', 2.6)));
  return inGroup([0, 0, 13], b, e);
};
LOOK.umdagger = () => { const o = LOOK.umknife(); o.scale.setScalar(1.7); o.userData.spin = [0, 0, 5]; return o; };
LOOK.umdisc = () => {
  const d = new THREE.Mesh(lkGeo('umDi', () => new THREE.CylinderGeometry(.42, .42, .035, 40)), umInk()), r = new THREE.Mesh(lkGeo('umDr', () => new THREE.TorusGeometry(.44, .022, 8, 56).rotateX(Math.PI / 2)), lkMat('umCor', () => gm('#e6ebff', 3.4))), t = [];
  for (let i = 0; i < 3; i++) { const q = new THREE.Mesh(lkGeo('umDt', () => new THREE.ConeGeometry(.07, .3, 4).rotateX(Math.PI / 2).rotateY(1.1).translate(.36, 0, .28)), umInk()); q.rotation.y = i * 2.094; t.push(q); }
  return inGroup([0, 21, 0], d, r, ...t);
};
// somebody else's main spell, painted black. sp.src says which. A spell that throws nothing is copied as a knife
LOOK.umstolen = (sp, by) => {
  const src = SPELLS[sp.src];
  let o = null;
  try { if (src && src.kind === 'bolt') o = shotModel(src, by); } catch (x) { o = null; }
  if (!o) return LOOK.umknife();
  o.traverse(q => { if (q.isMesh) { if (q.material && q.material.own) q.material.dispose(); q.material = umInk(); } else if (q.isSprite) q.visible = false; });
  const h = new THREE.Mesh(G.sphL, lkMat('umHalo', () => shellMat('#c3ccf4', 1.5, { plain: 1 }))), g = new THREE.Group();
  h.scale.setScalar(Math.max(.34, (src.r || .3) * 1.5));
  g.add(o, h);
  Object.assign(g.userData, o.userData);
  return g;
};

// ============================================================ THE DAGGER THAT HOLDS A SHADOW DOWN, AND THE COPY OF HER THAT RUNS AHEAD. Both are summons, so any class can break them
function makePinDagger() {
  const root = new THREE.Group(), d = LOOK.umknife(), q = d.userData.q;
  q.rotation.x = Math.PI / 2;
  d.scale.setScalar(2.1);
  d.position.y = .74;
  root.add(d);
  let hurt = 0, t = 0;
  return { root, h: 1.5, r: .42, hit() { hurt = 1; }, attack() { },
    update(dt) { t += dt; hurt = Math.max(0, hurt - dt * 5); const f = Math.min(1, t * 7); d.position.y = .74 + (1 - f * f) * 3; d.rotation.set(Math.sin(t * 34) * .16 * Math.max(0, 1 - t * 2) + hurt * .2 * Math.sin(T * 60), 0, .12); },
    dispose() { t = hurt = 0; root.parent && root.parent.remove(root); } };
}
function makeStandIn(col, by) {
  const e = ents.get(by), m = makeWizard(e ? e.skinCode : '0', e ? TEAMS[e.team].col : col, 'umbra'), v = v3();
  HELD.umbra(m);
  trimShadows(m.root);
  m.root.traverse(o => { if (o.isMesh) o.castShadow = false; });   // the one thing that gives it away
  return { root: m.root, h: 1.9, r: .48, hit() { m.hit(); }, attack() { },
    update(dt, s) { const a = m.root.rotation.y; m.update(dt, v.set(Math.sin(a) * s, 0, Math.cos(a) * s), a, 0, true, {}); },
    dispose() { m.dispose(); } };
}

// ============================================================ WHAT SHE WEARS: nothing in her hands, and ink up to the elbows
const INKS = [['#050509', '#98a2c6'], ['#04081c', '#6f92ff'], ['#1c0408', '#ff7a86'], ['#03150f', '#6fe0b8'], ['#10051f', '#b890ff'], ['#3a3b42', '#e8ebf5']];
const inkGlove = i => lkMat('umGl' + i, () => new THREE.MeshStandardMaterial({ color: INKS[i][0], roughness: .22, metalness: .15, emissive: INKS[i][1], emissiveIntensity: .05, envMapIntensity: 1.3 }));
HELD.umbra = m => {
  noStaff(m);
  const ink = inkGlove(m.kit.staff % INKS.length), drip = colLin(INKS[m.kit.staff % INKS.length][1]);
  for (const a of m.arms) a.H.traverse(o => { if (o.isMesh) o.material = ink; });
  // in first person her hands make a sign for every spell, as they do for hand wards. The rings of runes round them stay off
  m.A.wards = makeWards(m.arms, EL.umbra.c, []);
  for (const w of m.A.wards) w.visible = false;
  const step = m.update, h = v3();
  m.update = function (dt, v, yaw, pitch, g, st) {
    step.call(this, dt, v, yaw, pitch, g, st);
    if (!this.root.visible || !this.root.children[0].visible || this.ghosted || (st && st.hidden) || (FPV.on && FPV.m === this)) return;
    for (const a of this.arms) if (Math.random() < dt * (7 + 40 * this.A.cast)) { a.H.getWorldPosition(h); P(h.x + rnd(-.06, .06), h.y - .12, h.z + rnd(-.06, .06), rnd(-.15, .15), rnd(-.5, .1), rnd(-.15, .15), rnd(.4, .8), .09, .2, 2, Math.random() < .12 ? drip : INK, .8, { add: 0, drag: 1 }); }
  };
};
// ---- an open doorway, painted. From a few steps away it looks like the real thing
const falseDoorTex = () => lkMat('umDoorT', () => cvTex(384, 640, g => {
  g.clearRect(0, 0, 384, 640);
  const R = seeded(12), arch = (x, w, top, base) => { g.beginPath(); g.moveTo(x, base); g.lineTo(x, top + w / 2); g.arc(x + w / 2, top + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, base); g.closePath(); };
  arch(14, 356, 14, 640); g.fillStyle = '#6d6459'; g.fill();
  g.save(); g.clip(); g.strokeStyle = 'rgba(24,18,14,.75)'; g.lineWidth = 5;
  for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; g.beginPath(); g.moveTo(192 + Math.cos(a) * 122, 192 + Math.sin(a) * 122); g.lineTo(192 + Math.cos(a) * 182, 192 + Math.sin(a) * 182); g.stroke(); }
  for (let y = 250; y < 640; y += 74) { g.beginPath(); g.moveTo(0, y); g.lineTo(70, y); g.moveTo(314, y); g.lineTo(384, y); g.stroke(); }
  g.restore();
  // a passage running away from you, with a lamp at the far end
  arch(66, 252, 66, 640); g.save(); g.clip();
  for (let i = 0; i < 9; i++) { const k = i / 9, w = 252 * (1 - k * .78), x = 192 - w / 2, y = 66 + k * 176, b = 640 - k * 236, l = 16 + 78 * k * k; arch(x, w, y, b); g.fillStyle = `rgb(${l * 1.35 | 0},${l | 0},${l * .72 | 0})`; g.fill(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 3; g.stroke(); }
  g.fillStyle = '#3a3029'; g.beginPath(); g.moveTo(66, 640); g.lineTo(164, 404); g.lineTo(220, 404); g.lineTo(318, 640); g.fill();
  for (let i = 1; i < 6; i++) { const y = 404 + 236 * Math.pow(i / 6, 1.7); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2 + i; g.beginPath(); g.moveTo(60, y); g.lineTo(324, y); g.stroke(); }
  const L = g.createRadialGradient(192, 322, 4, 192, 322, 190); L.addColorStop(0, 'rgba(255,214,140,.95)'); L.addColorStop(.2, 'rgba(255,170,80,.42)'); L.addColorStop(1, 'rgba(255,140,50,0)'); g.fillStyle = L; g.fillRect(0, 0, 384, 640);
  g.restore();
  // the ink is still wet at the foot
  g.fillStyle = '#050508'; for (let i = 0; i < 16; i++) { const x = 20 + R() * 344, h = 10 + R() * 40; g.beginPath(); g.ellipse(x, 640, 6 + R() * 12, h, 0, 0, 7); g.fill(); }
}));
const DOOR_W = 1.62, DOOR_H = 2.7;
const doorCard = () => lkGeo('umDoorG', () => new THREE.PlaneGeometry(DOOR_W, DOOR_H).translate(0, DOOR_H / 2, 0));
const doorPaint = () => lkMat('umDoorM', () => new THREE.MeshStandardMaterial({ map: falseDoorTex(), emissiveMap: falseDoorTex(), emissive: '#ffffff', emissiveIntensity: .55, transparent: true, alphaTest: .4, roughness: .9, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
// her own side can always tell it apart
const doorMark = () => lkMat('umDoorK', () => new THREE.MeshBasicMaterial({ color: new THREE.Color('#3ddc62').multiplyScalar(1.6), transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide }));
const doorEdge = () => lkGeo('umDoorE', () => { const w = DOOR_W / 2, s = new THREE.Shape(), h = new THREE.Path(), a = (q, r, top) => { q.moveTo(-r, 0); q.lineTo(-r, top - r); q.absarc(0, top - r, r, Math.PI, 0, true); q.lineTo(r, 0); q.lineTo(-r, 0); }; a(s, w + .05, DOOR_H + .05); a(h, w, DOOR_H); s.holes.push(h); return new THREE.ShapeGeometry(s, 24); });

// ============================================================ HAND PUPPETS: animals sculpted out of ink. Their shapes are in 86_zzz_tpuppets_data.js
const PUPPET_GEO = {};
// once, while the game loads
askForModels(Object.values(PUPPET_DATA).map(D => D.z));
async function loadPuppets() {
  for (const k in PUPPET_DATA) {
    const D = PUPPET_DATA[k], n = D.nv, B = new Uint8Array(await modelNumbers(D.z));
    let at = 0;
    // numbers are kept as steps from the one before: all the low bytes, then all the high ones
    const column = count => { const o = new Int32Array(count); let sum = 0; for (let i = 0; i < count; i++) { const x = B[at + i] | B[at + count + i] << 8; o[i] = sum += x & 1 ? -(x + 1) / 2 : x / 2; } at += count * 2; return o; };
    const pos = new Float32Array(n * 3), stuff = new Float32Array(n * 2);
    for (let c = 0; c < 3; c++) { const q = column(n); for (let i = 0; i < n; i++) pos[i * 3 + c] = lerp(D.lo[c], D.hi[c], q[i] / 4095); }
    const ix = Uint16Array.from(column(D.nt * 3), x => x & 65535);
    for (let i = 0; i < n; i++) { stuff[i * 2] = B[at + i] >> 6; stuff[i * 2 + 1] = (B[at + i] & 63) / 63; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('stuff', new THREE.BufferAttribute(stuff, 2));   // what it is made of, and how open to the light
    g.setIndex(new THREE.BufferAttribute(ix, 1));
    g.computeVertexNormals();
    PUPPET_GEO[k] = g;
  }
}
// living ink. rim: colour of the light along the edge. gone: 0 whole, 1 all smoke. foot: below this height it frays away, fray: over how many metres. eye: how brightly the eyes burn
function inkBody(rim, o = {}) {
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { nz: NZ, t: WIND, c: { value: new THREE.Color(rim) }, gone: { value: 0 }, foot: { value: -999 }, fray: { value: o.fray || .7 }, eye: { value: o.eye ?? 1 }, scale: { value: o.scale || 1 } },
    vertexShader: 'attribute vec2 stuff;varying vec3 n,w,o;varying vec2 s;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;o=position;n=transpose(inverse(mat3(modelMatrix)))*normal;s=stuff;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec3 n,w,o;varying vec2 s;uniform vec3 c;uniform float t,gone,foot,fray,eye,scale;${RNOISE}
    void main(){
      vec3 V=normalize(cameraPosition-w),N=normalize(n);if(!gl_FrontFacing)N=-N;
      float a=fbm(o.zy*5.+vec2(t*.35,-t*.5)+o.x*3.,999.),b=fbm(o.xy*9.-vec2(t*.2,t*.8)+o.z*4.,999.),ns=a*.65+b*.35;
      float low=1.-smoothstep(foot,foot+fray,w.y),d=max(gone*1.25,low)*1.02-smoothstep(.2,.8,ns);if(d>0.)discard;
      float edge=smoothstep(-.07,0.,d)*step(.001,max(gone,low));
      float k=s.x,ao=s.y,f=1.-max(dot(N,V),0.);
      vec3 L=normalize(V*.55+vec3(.35,1.,.2)),H=normalize(L+V);float li=max(dot(N,L)*.6+.4,0.),sp=max(dot(N,H),0.);
      float hair=fbm(vec2(o.x*31.+o.y*17.,o.z*5.),999.);
      vec3 ink=vec3(.010,.010,.018),col;
      if(k<1.5){
        vec3 hide=ink*(.4+li)+c*li*li*(.008+.034*smoothstep(.42,.7,hair))*ao+c*pow(sp,22.)*.07*ao*hair+c*pow(f,3.2)*(.3+.8*ns)*(.2+.8*ao);
        vec3 wet=vec3(.022,.008,.014)*(.4+li)+c*pow(sp,44.)*.5*ao+c*pow(f,3.4)*.18*ao;
        col=mix(hide,wet,smoothstep(.25,.75,k));}
      else if(k<2.5)col=mix(vec3(.05,.05,.08),vec3(.74,.76,.84),li*li)*mix(.2,1.,ao)+vec3(pow(sp,40.))*.6;
      else{float slit=smoothstep(.08,.24,ao),r=smoothstep(1.,.35,ao);col=(mix(c,vec3(1.),.35+.5*r)*(.9+1.5*r)*slit)*eye;}
      col+=c*edge*mix(.22,1.1,step(.02,gone));
      gl_FragColor=vec4(col,1.);}` });
  m.own = true;
  return m;
}
const JAWS = { wolf: ['wolf', 'wolfjaw', -.13, .02], croc: ['croc', 'crocjaw', -.06, -.12] };
// a head with a jaw that opens. open(a): how far, in radians. Everything of one animal shares one material, m
function makePuppet(k, rim, o) {
  const [top, low, y, z] = JAWS[k], m = inkBody(rim, o), root = new THREE.Group(), head = new THREE.Group(), jaw = new THREE.Group(), A = new THREE.Mesh(PUPPET_GEO[top], m), B = new THREE.Mesh(PUPPET_GEO[low], m);
  jaw.position.set(0, y, z);
  B.position.set(0, -y, -z);
  jaw.add(B);
  head.add(A);
  root.add(head, jaw);
  // the head lifts a little as the jaw drops, as a real one does
  return { root, head, jaw, m, u: m.uniforms, open(a) { jaw.rotation.x = a * .78; head.rotation.x = -a * .22; }, dispose() { m.dispose(); } };
}
// ---- the beast's head: the crocodile's jaws under a pair of horns and a crest
const inkPart = (k, make) => lkGeo('umBst' + k, () => { const g = make(), n = g.attributes.position.count; g.setAttribute('stuff', new THREE.BufferAttribute(new Float32Array(n * 2).map((_, i) => i % 2 ? .8 : 0), 2)); return g; });
function makeShadeBeast(rim) {
  const K = makePuppet('croc', rim, { eye: 1.6, fray: 1 });
  for (const s of [-1, 1]) K.head.add(new THREE.Mesh(inkPart('h' + s, () => curveTube([[s * .2, .2, -.15], [s * .42, .5, -.4], [s * .46, .72, -.85], [s * .34, .8, -1.3]], .11, .008, 16, 8)), K.m), new THREE.Mesh(inkPart('k' + s, () => curveTube([[s * .3, .08, -.3], [s * .58, .16, -.6], [s * .72, .12, -1]], .08, .006, 12, 7)), K.m));
  for (let i = 0; i < 5; i++) K.head.add(new THREE.Mesh(inkPart('c' + i, () => new THREE.ConeGeometry(.07, .3 - i * .03, 5).rotateX(-.7).translate(0, .3 - i * .015, -.35 - i * .32)), K.m));
  return K;
}
// the hole in the light that they come up out of
function inkPool(rim) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, uniforms: { nz: NZ, t: WIND, c: { value: new THREE.Color(rim) }, a: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,a;uniform vec3 c;${RNOISE}void main(){float d=length(u),g=atan(u.y,u.x);float n=fbm(vec2(cos(g),sin(g))*2.2+vec2(t*.12,-t*.09),999.)*.75+fbm(u*6.-t*.1,999.)*.25;float e=d+(n-.5)*.7;float b=smoothstep(.8,.68,e),r=smoothstep(.98,.8,e)*(1.-b);float sw=fbm(vec2(g*1.27+d*5.-t*.5,d*6.+t*.3),999.);float al=max(b*.97,r*.55)*a;if(al<.01)discard;gl_FragColor=vec4(vec3(.005,.005,.011)*b+c*r*.5+c*b*smoothstep(.55,.8,sw)*.035,al);}` });
  m.own = true;
  const o = new THREE.Mesh(G.plane, m);
  o.renderOrder = 7;
  return o;
}
