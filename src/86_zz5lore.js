// ============================================================ THE LIBRARIAN: floats on an open book, and the writing has come loose
const lorePaper = '#efe3c4', LORE_COLS = ['#2f8bff', '#6fc0ff', '#d2ecff'];

// ---- the alphabet: sixteen runes, drawn once, white with a soft glow
const RUNE_LINES = [
  [[0, -8, 0, 8], [0, -8, 6, -4], [6, -4, 0, 0]], [[-5, -8, -5, 8], [-5, -4, 5, -8], [-5, 1, 5, -3]], [[-5, -8, 5, 8], [5, -8, -5, 8]], [[-5, -8, -5, 8], [5, -8, 5, 8], [-5, -2, 5, 3]],
  [[0, -8, 0, 8], [0, -3, -6, -8], [0, -3, 6, -8]], [[-4, -8, 5, 0], [5, 0, -4, 8]], [[0, -8, 6, 0], [6, 0, 0, 8], [0, 8, -6, 0], [-6, 0, 0, -8]], [[-3, -8, -3, 8], [-3, -8, 5, -2], [-3, 8, 5, 2]],
  [[0, -8, 0, 8], [-5, -3, 5, 3]], [[-5, 8, -5, -5], [-5, -5, 0, -8], [0, -8, 5, -5], [5, -5, 5, 8]], [[0, -8, 0, 8], [0, 8, -6, 3], [0, 8, 6, 3], [-4, -5, 4, -5]], [[-5, -8, -5, 8], [5, -8, 5, 8], [-5, -8, 5, 0], [5, -8, -5, 0]],
  [[3, -8, -4, -1], [-4, -1, 4, 1], [4, 1, -3, 8]], [[0, 8, 0, -2], [0, -2, -6, -8], [0, -2, 6, -8], [-6, 3, 6, 3]], [[-4, -8, -4, 8], [-4, -8, 5, -5], [5, -5, -4, -1], [-4, -1, 5, 8]], [[-6, 0, 0, -8], [0, -8, 6, 0], [-6, 8, 0, 0], [0, 0, 6, 8]]
];
const drawRune = (g, i) => { g.beginPath(); for (const [a, b, c, d] of RUNE_LINES[i % 16]) { g.moveTo(a, b); g.lineTo(c, d); } g.stroke(); };
const runeSheet = () => lkMat('loSheet', () => cvTex(512, 512, g => {
  g.clearRect(0, 0, 512, 512);
  g.strokeStyle = '#fff';
  g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < 16; i++) {
    g.save();
    g.translate((i % 4) * 128 + 64, Math.floor(i / 4) * 128 + 64);
    g.scale(4.6, 4.6);
    g.shadowColor = '#fff';
    g.shadowBlur = 26;
    g.lineWidth = 2.6;
    g.globalAlpha = .55;
    drawRune(g, i);
    g.shadowBlur = 8;
    g.globalAlpha = 1;
    g.lineWidth = 1.7;
    drawRune(g, i);
    g.restore();
  }
}, false));

// a loose crowd of runes, always turned to the camera, drawn in one go. put() places one of them. Places are relative to the mesh
function runeCrowd(n, col = EL.lore.c) {
  const g = new THREE.InstancedBufferGeometry();
  g.own = true;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const A = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
  A.setUsage(THREE.DynamicDrawUsage);
  B.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('iA', A);
  g.setAttribute('iB', B);
  g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: runeSheet() }, c: { value: new THREE.Color(col) }, k: { value: 2.4 } },
    vertexShader: 'attribute vec4 iA,iB;varying vec2 u;varying float a,h;void main(){vec4 q=viewMatrix*modelMatrix*vec4(iA.xyz,1.);float c=cos(iB.x),s=sin(iB.x);q.xy+=mat2(c,s,-s,c)*position.xy*iA.w;gl_Position=projectionMatrix*q;u=(vec2(mod(iB.y,4.),3.-floor(iB.y/4.))+position.xy*.48+.5)/4.;a=iB.z*smoothstep(.2,.9,-q.z);h=iB.w;}',
    fragmentShader: 'uniform sampler2D map;uniform vec3 c;uniform float k;varying vec2 u;varying float a,h;void main(){float t=texture2D(map,u).a;gl_FragColor=vec4((mix(c,vec3(.82,.93,1.),smoothstep(.75,1.,t)*.7+h*.3)*k*t)*a,1.);}' });
  m.own = true;
  const o = new THREE.Mesh(g, m);
  o.frustumCulled = false;
  o.renderOrder = 19;
  // size, turn, which rune, how bright, how white
  o.put = (i, x, y, z, s, turn = 0, cell = i, al = 1, hot = 0) => { const p = i * 4; A.array[p] = x; A.array[p + 1] = y; A.array[p + 2] = z; A.array[p + 3] = s; B.array[p] = turn; B.array[p + 1] = cell % 16; B.array[p + 2] = al; B.array[p + 3] = hot; };
  o.done = () => { A.needsUpdate = B.needsUpdate = true; };
  return o;
}
// one rune on its own
const runeSprite = i => lkMat('loSpr' + i, () => { const t = runeSheet().clone(); t.repeat.set(.25, .25); t.offset.set((i % 4) / 4, 1 - (Math.floor(i / 4) + 1) / 4); t.needsUpdate = true; return new THREE.SpriteMaterial({ map: t, color: new THREE.Color(EL.lore.c).lerp(new THREE.Color('#ffffff'), .35).multiplyScalar(2.8), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); });
// runes thrown off something, tumbling away and fading
function spillRunes(p, n, spd = 4, up = 3, size = .3, life = 1.2, rad = .3) {
  if (DRY.on) return;
  const o = runeCrowd(n), L = Array.from({ length: n }, () => { const a = rnd(6.283), s = rnd(.3, 1) * spd; return { x: rnd(-rad, rad), y: rnd(-rad, rad) * .5, z: rnd(-rad, rad), vx: Math.cos(a) * s, vy: rnd(.4, 1) * up, vz: Math.sin(a) * s, s: size * rnd(.6, 1.3), r: rnd(-.6, .6), w: rnd(-2.5, 2.5), c: Math.floor(rnd(16)), l: rnd(.6, 1) }; });
  o.position.copy(p);
  addLive(o, life, k => {
    const t = k * life, d = (1 - Math.exp(-2.4 * t)) / 2.4;
    L.forEach((q, i) => { const f = clamp(k / q.l, 0, 1); o.put(i, q.x + q.vx * d + Math.sin(t * 5 + i) * .1, q.y + q.vy * d, q.z + q.vz * d, q.s * Math.min(1, t * 12), q.r + q.w * t, q.c, 1 - f * f); });
    o.done();
  });
}

// ---- pages: torn sheets of real paper, written on in blue
const pageMat = () => lkMat('loPage', () => {
  const draw = glow => g => {
    g.fillStyle = glow ? '#000' : lorePaper;
    g.fillRect(0, 0, 128, 180);
    if (!glow) { g.fillStyle = 'rgba(150,110,50,.18)'; g.fillRect(0, 0, 128, 7); g.fillRect(0, 173, 128, 7); g.fillRect(0, 0, 6, 180); g.fillRect(122, 0, 6, 180); }
    g.strokeStyle = glow ? '#fff' : '#2a4f9a';
    g.lineCap = 'round';
    g.lineWidth = 2;
    const R = seeded(12);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { if (y === 7 && x > 2) continue; g.save(); g.translate(22 + x * 17, 24 + y * 19); g.scale(.72, .72); drawRune(g, Math.floor(R() * 16)); g.restore(); }
  };
  return new THREE.MeshStandardMaterial({ map: cvTex(128, 180, draw(false)), emissiveMap: cvTex(128, 180, draw(true)), emissive: EL.lore.c, emissiveIntensity: 1.3, roughness: .85, side: THREE.DoubleSide });
});
const pageGeo = () => lkGeo('loPageG', () => { const g = new THREE.PlaneGeometry(.5, .7, 5, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .09 * Math.sin(p.getX(i) * 5) + .05 * Math.cos(p.getY(i) * 6)); g.computeVertexNormals(); return g; });
function sheets(n) {
  const o = new THREE.InstancedMesh(pageGeo(), pageMat(), n), E = new THREE.Euler(), M = new THREE.Matrix4(), Q2 = new THREE.Quaternion(), a = v3(), b = v3();
  o.frustumCulled = false;
  o.castShadow = true;
  o.put = (i, x, y, z, s, rx, ry, rz) => o.setMatrixAt(i, M.compose(a.set(x, y, z), Q2.setFromEuler(E.set(rx, ry, rz)), b.setScalar(Math.max(.001, s))));
  o.done = () => { o.instanceMatrix.needsUpdate = true; };
  for (let i = 0; i < n; i++) o.put(i, 0, 0, 0, .001, 0, 0, 0);
  return o;
}
const liveSheets = (o, dur, f) => addLive(o, dur, f, () => o.dispose());
// pages thrown in the air that drift back down
function spillPages(p, n, spd = 4, up = 6, size = 1, life = 2, rad = .5) {
  if (DRY.on) return;
  if (Q === 0) n = Math.ceil(n / 2);
  const o = sheets(n), L = Array.from({ length: n }, () => { const a = rnd(6.283), r = Math.sqrt(Math.random()) * rad, s = rnd(.4, 1) * spd; return { x: Math.cos(a) * r, z: Math.sin(a) * r, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: rnd(.5, 1) * up, a: rnd(6.283), b: rnd(6.283), w: rnd(2, 6), s: size * rnd(.7, 1.2), f: rnd(.7, 1) }; });
  o.position.copy(p);
  liveSheets(o, life, k => {
    const t = k * life, d = (1 - Math.exp(-2 * t)) / 2;
    L.forEach((q, i) => { const fall = 1.5 * Math.max(0, t - .35); o.put(i, q.x + q.vx * d + Math.sin(t * 3 + q.a) * .35 * t, Math.max(-.2, q.vy * d - fall), q.z + q.vz * d + Math.cos(t * 2.6 + q.b) * .35 * t, q.s * Math.min(1, t * 12) * Math.min(1, (q.f - k) * 6), q.a + Math.sin(t * q.w) * .9, q.b + t * 1.6, Math.cos(t * q.w * .8) * .8); });
    o.done();
  });
}

// ============================================================ THE BOOK
// cover, cover edge, metal, ribbon, paper
const BOOKS = [
  { c: '#6b3a1e', m: '#e8b64c', r: '#b3202c', p: '#efe3c4', art: 0 },
  { c: '#17131c', m: '#aeb6c4', r: '#7a1fd0', p: '#d9ccb4', art: 1 },
  { c: '#142a66', m: '#d5dbe2', r: '#ffe27a', p: '#e9e6da', art: 2 },
  { c: '#2c5a34', m: '#c9964b', r: '#e0803a', p: '#eee6c8', art: 3 },
  { c: '#d8352f', m: '#ffd23f', r: '#2f8bff', p: '#fffaf0', art: 4 },
  { c: '#ece7dc', m: '#e8b64c', r: '#2f8bff', p: '#fbf6ea', art: 5 }
];
// one page of writing. side: left or right. glow: only the parts that shine
function pageArt(style, side, glow) {
  const B = BOOKS[style];
  return g => {
    const W2 = 256, H2 = 360, R = seeded(style * 7 + side + 3);
    g.fillStyle = glow ? '#000' : B.p;
    g.fillRect(0, 0, W2, H2);
    if (!glow) { const s = g.createLinearGradient(0, 0, W2, 0); s.addColorStop(side ? 0 : 1, 'rgba(70,40,10,.5)'); s.addColorStop(side ? .16 : .84, 'rgba(70,40,10,0)'); g.fillStyle = s; g.fillRect(0, 0, W2, H2); }
    g.strokeStyle = g.fillStyle = glow ? '#fff' : '#1f3f86';
    g.lineCap = g.lineJoin = 'round';
    g.lineWidth = 3;
    g.strokeRect(20, 20, W2 - 40, H2 - 40);
    let y0 = 48;
    if (side) {   // the right-hand page has a picture at the top
      g.save();
      g.translate(W2 / 2, 104);
      g.lineWidth = 4;
      if (B.art === 2) { for (let i = 0; i < 9; i++) { const a = i * .7, r = 20 + (i * 17) % 44; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r * .9, 3 + i % 3, 0, 7); g.fill(); if (i) { g.beginPath(); const b = (i - 1) * .7, q = 20 + ((i - 1) * 17) % 44; g.moveTo(Math.cos(a) * r, Math.sin(a) * r * .9); g.lineTo(Math.cos(b) * q, Math.sin(b) * q * .9); g.stroke(); } } }
      else if (B.art === 3) { g.beginPath(); g.moveTo(0, 56); g.quadraticCurveTo(-8, 0, 4, -56); g.stroke(); for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; g.save(); g.translate(0, 36 - i * 15); g.rotate(s * .9); g.beginPath(); g.ellipse(0, -20, 8, 20, 0, 0, 7); g.stroke(); g.restore(); } }
      else if (B.art === 4) { g.beginPath(); g.arc(0, 0, 30, 0, 7); g.stroke(); for (let i = 0; i < 10; i++) { g.save(); g.rotate(i * .628); g.beginPath(); g.moveTo(0, -40); g.lineTo(0, -56); g.stroke(); g.restore(); } g.beginPath(); g.arc(-10, -6, 3, 0, 7); g.arc(10, -6, 3, 0, 7); g.fill(); g.beginPath(); g.arc(0, 4, 14, .3, 2.84); g.stroke(); }
      else { g.beginPath(); g.arc(0, 0, 54, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 40, 0, 7); g.stroke(); g.scale(3.4, 3.4); g.lineWidth = 1.6; drawRune(g, [6, 13, 0, 0, 0, 4][B.art]); }
      g.restore();
      y0 = 192;
    }
    g.lineWidth = 2.2;
    for (let y = y0; y < H2 - 34; y += 25) for (let x = 42; x < W2 - 32; x += 21) { if (R() < .1) continue; g.save(); g.translate(x, y); drawRune(g, Math.floor(R() * 16)); g.restore(); }
  };
}
const HW = .64, HD = .92, PT0 = .035;                            // half width, depth and cover thickness of a book of size one
const pageLift = q => .055 + .105 * Math.pow(Math.max(0, Math.sin(Math.min(1, q * 1.5 + .06) * 2.1)), 1.1) * (1 - q * .55);   // how the leaves swell up from the spine
// a book lying open, spine along z, reader at -z. fold(k) closes it: 0 is flat, 1 is shut
function makeTome(style = 0) {
  const S = BOOKS[style % BOOKS.length], n = style % BOOKS.length, g = new THREE.Group(), H = [];
  const cov = lkMat('loC' + n, () => new THREE.MeshStandardMaterial({ color: S.c, roughness: .55 })), met = lkMat('loM' + n, () => new THREE.MeshStandardMaterial({ color: S.m, metalness: .85, roughness: .28, emissive: S.m, emissiveIntensity: .12 })), rib = lkMat('loR' + n, () => new THREE.MeshStandardMaterial({ color: S.r, roughness: .6, emissive: S.r, emissiveIntensity: .3, side: THREE.DoubleSide }));
  const edge = lkMat('loE' + n, () => new THREE.MeshStandardMaterial({ roughness: .9, map: cvTex(64, 64, c => { c.fillStyle = S.p; c.fillRect(0, 0, 64, 64); c.fillStyle = 'rgba(110,80,40,.35)'; for (let y = 0; y < 64; y += 5) c.fillRect(0, y, 64, 1.6); }) }));
  const add = (p, q, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(q, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const board = lkGeo('loBd', () => new RoundedBoxGeometry(HW + .05, PT0, HD + .1, 2, .012)), corner = lkGeo('loCr', () => new RoundedBoxGeometry(.13, PT0 + .022, .13, 1, .01));
  const block = lkGeo('loBk', () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(HW, 0); for (let i = 12; i >= 0; i--) s.lineTo(HW * i / 12, pageLift(i / 12)); return new THREE.ExtrudeGeometry(s, { depth: HD, bevelEnabled: false }).translate(0, 0, -HD / 2); });
  for (const s of [-1, 1]) {
    const q = new THREE.Group();
    add(q, board, cov, s * (HW + .05) / 2, 0, 0);
    for (const z of [-1, 1]) add(q, corner, met, s * (HW - .01), 0, z * (HD / 2 - .01));
    const b = add(q, block, edge, 0, PT0 / 2, 0);
    b.scale.x = s;
    const face = lkGeo('loF' + s, () => { const p = new THREE.PlaneGeometry(HW, HD, 14, 1).rotateX(-Math.PI / 2).translate(s * HW / 2, 0, 0), a = p.attributes.position, u = p.attributes.uv; for (let i = 0; i < a.count; i++) { a.setY(i, pageLift(Math.abs(a.getX(i)) / HW) + .004); u.setXY(i, 1 - u.getX(i), 1 - u.getY(i)); } p.computeVertexNormals(); return p; });   // the reader looks along +z, so their left is +x
    const print = lkMat('loP' + n + s, () => new THREE.MeshStandardMaterial({ map: cvTex(256, 360, pageArt(n, s < 0 ? 1 : 0, false)), emissiveMap: cvTex(256, 360, pageArt(n, s < 0 ? 1 : 0, true)), emissive: EL.lore.c, emissiveIntensity: 2.6, roughness: .85 }));
    add(q, face, print, 0, PT0 / 2, 0);
    // a leaf that will not lie down
    const lf = new THREE.Group();
    lf.position.set(s * HW * .56, pageLift(.56) + PT0 / 2 + .006, 0);
    const leaf = add(lf, lkGeo('loLf' + s, () => { const p = new THREE.PlaneGeometry(HW * .43, HD * .97, 5, 1).rotateX(-Math.PI / 2).translate(s * HW * .215, 0, 0), a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, .5 * a.getX(i) * a.getX(i)); p.computeVertexNormals(); return p; }), lkMat('loLm' + n, () => new THREE.MeshStandardMaterial({ color: S.p, roughness: .9, side: THREE.DoubleSide })));
    leaf.castShadow = false;
    q.add(lf);
    q.userData.leaf = lf;
    g.add(q);
    H.push([q, s]);
  }
  const spine = add(g, lkGeo('loSp', () => new THREE.CylinderGeometry(.05, .05, HD + .1, 12).rotateX(Math.PI / 2)), cov, 0, -.012, 0);
  for (const z of [-.3, 0, .3]) add(g, lkGeo('loSb', () => new THREE.TorusGeometry(.053, .009, 6, 18)), met, 0, -.012, z);
  const tail = new THREE.Group();
  tail.position.set(.02, .06, -HD / 2);
  add(tail, lkGeo('loTl', () => { const p = new THREE.PlaneGeometry(.075, .5, 1, 8).rotateX(-Math.PI / 2).translate(0, 0, -.25), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const z = -a.getZ(i); a.setY(i, -z * z * .9); } p.computeVertexNormals(); return p; }), rib);
  g.add(tail);
  g.userData = { H, tail, spine, fold(k) { for (const [q, s] of H) { q.rotation.z = s * k * Math.PI / 2; q.position.x = s * k * .17; } tail.visible = k < .5; }, ruffle(k) { for (const [q, s] of H) q.userData.leaf.rotation.z = s * k * (1 + .4 * s); } };
  g.userData.fold(0);
  return g;
}
const bookOf = code => weaponIn(code, 'lore') % BOOKS.length;
const lookOf = e => bookOf(e.skinCode || (e.id > 0 && MS && row(e.id) ? row(e.id)[4] : save.skin));

// ---- riding it, always sitting cross-legged. The book floats at SEAT, which puts a seated head where a standing one would be,
// so spells aimed at the chest or the head still land. HIP is how high the hips are in the model, LAP how far they sit above the book
const SEAT = .62, LOW = .14, LAP = .24, HIP = .82, UNDERFOOT = 1.32, LOOSE = 9;
// a robe is made for standing. This gathers it over the knees and spreads the hem on the page
function seatRobe(body) {
  for (const o of body.children) {
    if (!o.isMesh) continue;
    const p = o.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = clamp((1.02 - y) / .92, 0, 1);
      if (!t) continue;
      const nx = x * (1 + .45 * t), nz = z > 0 ? z * (1 - .4 * t) + .09 * t : z * (1 + .1 * t), knee = Math.exp(-(Math.pow(Math.abs(nx) - .36, 2) + Math.pow(nz - .28, 2)) / .025);
      p.setXYZ(i, nx, 1.02 - .235 * Math.pow(t, 1.3) + .1 * knee * t, nz);
    }
    p.needsUpdate = true;
    o.geometry.computeVertexNormals();
    o.geometry.computeBoundingSphere();
  }
}
// a cloak runs down his back, then lies along the page and off the end of it
function seatCloak(chest) {
  for (const o of chest.children) {
    if (!o.isMesh || !o.material.userData.cape) continue;
    const p = o.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { const over = Math.max(0, -.03 - p.getY(i)); p.setY(i, Math.max(-.03, p.getY(i)) - over * .06); p.setZ(i, p.getZ(i) - over * .8); }
    p.needsUpdate = true;
    o.geometry.computeVertexNormals();
  }
}
// robed legs have no knees, so they are swapped for a crossed pair: thigh out, shin back in, boot under the other knee
function crossLegs(m) {
  const mat = m.legs[0].children.find(o => o.isMesh).material;
  for (const L of m.legs) L.visible = false;
  for (const s of [-1, 1]) {
    const y = s > 0 ? .02 : -.03, g = mergeGeometries([
      curveTube([[s * .1, HIP, 0], [s * .27, HIP + .02, .17], [s * .39, HIP - .01, .33], [s * .27, HIP - .03 + y, .47], [-s * .05, HIP - .04 + y, .5]], .09, .06, 24, 10),
      new THREE.SphereGeometry(.085, 14, 10).scale(1.75, .75, .9).translate(-s * .15, HIP - .05 + y, .5)
    ].map(q => { const n = q.index ? q.toNonIndexed() : q; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; }));
    const o = new THREE.Mesh(g, mat);
    o.castShadow = o.receiveShadow = true;
    m.body.add(o);
  }
}
const _k1 = v3(), _kq = new THREE.Quaternion();
function rideBook(m, style) {
  dropWards(m);
  m.staff.visible = false;
  m.A.bare = true;
  m.A.wards = makeWards(m.arms, EL.lore.c, []);
  seatCloak(m.arms[0].A.parent);
  if (!m.kit.fit || m.kit.fit > 3) seatRobe(m.body);
  if (!m.kit.fit) crossLegs(m);
  const book = makeTome(style), crowd = runeCrowd(LOOSE), { body, legs } = m, D = { rx: 0, rz: 0, y: SEAT };
  D.fl = 0;
  D.bob = .09;
  book.scale.setScalar(UNDERFOOT);
  m.root.add(book, crowd);
  m.book = book;
  m.loose = crowd;
  const update = m.update, ghost = m.ghost, S = Array.from({ length: LOOSE }, (_, i) => ({ a: i * 2.4, r: .62 + (i * .37) % .42, h: .5 + (i * .61) % 1.5, w: .35 + (i * .23) % .4, c: (i * 5 + 1) % 16 }));
  m.ghost = function (on) { ghost.call(this, on); for (const w of this.A.wards || []) w.visible = !on; };
  m.update = function (dt, v, yaw, pitch, g, st) {
    update.call(this, dt, v, yaw, pitch, g, st);
    const A = this.A, c = Math.cos(yaw), s = Math.sin(yaw), lx = v.x * c - v.z * s, lz = v.x * s + v.z * c, V = Math.hypot(lx, lz), dk = st.duck || 0, pose = !!(st.emo && st.emo.pose);
    // a slow, wide bob while he waits, and a small one while he moves, casts, jumps or keeps low. It only moves the picture: hits, aim and the camera go by e.pos
    const busy = V > .4 || A.cast > .02 || !g || dk > .02 || st.freeze;
    D.bob = damp(D.bob, busy ? .035 : .09, busy ? 8 : 2, dt);
    const bob = st.freeze ? 0 : Math.sin(T * 1.9 + m.root.id) * D.bob;
    D.y = damp(D.y, lerp(SEAT, LOW, dk) + A.air * .05, 12, dt);
    D.rx = damp(D.rx, clamp(lz * .028, -.18, .24) - A.air * clamp(v.y * .02, -.3, .3), 7, dt);
    D.rz = damp(D.rz, clamp(-lx * .034, -.24, .24), 7, dt);
    // small hops and bows still show. A scene can lift him, and the book comes too
    const hop = clamp(body.position.y + .5 * dk, -.03, .3), lift = pose ? body.position.y : 0;
    book.position.set(0, D.y + bob + lift, 0);
    book.rotation.set(D.rx, pose ? body.rotation.y : 0, D.rz);
    body.position.y = D.y + bob + LAP - HIP + (pose ? lift : hop);
    if (!st.emo) {   // he leans with the book, from the hips, so that he never slides off it
      body.rotation.x = D.rx * .8;
      body.rotation.z = D.rz * .8;
      body.position.x = Math.sin(body.rotation.z) * HIP;
      body.position.z = -Math.sin(body.rotation.x) * HIP;
    } else if (!pose) body.position.x = body.position.z = 0;
    legs.forEach((L, i) => {
      const o = i ? 1 : -1, K = L.userData.K;
      if (!K) return;
      L.quaternion.setFromUnitVectors(DOWN, _k1.set(o * .74, .05, .66).normalize());                 // thigh out to the side
      _kq.setFromUnitVectors(DOWN, _k1.set(-o * .95, i ? -.02 : -.2, .3).normalize());               // shin back across, one over the other
      K.quaternion.copy(L.quaternion).invert().multiply(_kq);
    });
    D.fl += dt * (5 + V * 2.4);
    book.userData.ruffle(.12 + .1 * Math.sin(D.fl) * (.4 + Math.min(1, V / 7)) + Math.min(.5, V * .045) + A.cast * .5);
    book.userData.tail.rotation.set(-D.rx * .6 + Math.min(.6, V * .06) + Math.sin(T * 4) * .08, Math.sin(T * 3.1) * .15, 0);
    const ball = this.ball && this.ball.visible;
    book.visible = !ball;
    crowd.visible = !ball && !this.ghosted && !st.hidden;
    if (crowd.visible) {
      S.forEach((q, i) => { const a = q.a + T * q.w * (1 + A.cast * .4), r = q.r + .12 * Math.sin(T * .9 + i * 2) + A.cast * .35, y = D.y - .1 + q.h * .9 + .16 * Math.sin(T * 1.1 + i * 1.7); crowd.put(i, Math.cos(a) * r - D.rz * 1.2 * q.h, y, Math.sin(a) * r - D.rx * 1.6 * q.h, .1 + .035 * Math.sin(i * 4) + A.cast * .05, Math.sin(T * .8 + i) * .5, q.c, .62 + .3 * Math.sin(T * 2.3 + i * 1.3), A.cast); });
      crowd.done();
    }
    // ink that does not quite keep up
    if (this.root.visible && V > 2.5 && !DRY.on && Math.random() < dt * V * 2.2) { const p = this.root.position; P(p.x + rnd(-.5, .5), p.y + D.y, p.z + rnd(-.4, .4), 0, rnd(-.2, .3), 0, rnd(.4, .8), .07, .015, 14, Math.random() < .5 ? EL.lore.l : EL.lore.l2, .9, { hdr: 2.2 }); }
  };
}
HELD.lore = m => rideBook(m, m.kit.staff % BOOKS.length);

// ============================================================ HOW IT FLIES AND LANDS
LOOK.rune = () => { const i = LOOK.runeN = ((LOOK.runeN || 0) + 5) % 16, a = new THREE.Sprite(runeSprite(i)), b = new THREE.Sprite(lkMat('loHalo', () => new THREE.SpriteMaterial({ map: cvTex(64, 64, g => { g.clearRect(0, 0, 64, 64); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }), color: EL.lore.c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))); a.scale.setScalar(.95); b.scale.setScalar(1.25); a.renderOrder = 20; return inGroup(null, b, a); };
LOOK.runelet = () => { const g = LOOK.rune(); g.userData.q.scale.setScalar(.6); return g; };
LOOK.page = () => { const o = new THREE.Mesh(pageGeo(), pageMat()); o.rotation.x = Math.PI / 2; o.scale.setScalar(1.15); o.castShadow = true; return inGroup([0, 19, 0], o); };
TRAIL.lore = (x, y, z, v, big) => {
  P(x, y, z, rnd(-.4, .4), rnd(-.3, .5), rnd(-.4, .4), rnd(.3, .7), .06 * big, .015, 14, Math.random() < .6 ? EL.lore.l : EL.lore.l2, 1, { hdr: 2.6 });
};
IMPACT.lore = (p, s) => {
  burst(p, 14 * s, { spd: [2, 7 * s], life: [.25, .6], s0: .06, s1: .01, tile: 14, c: EL.lore.l, c2: EL.lore.l2, hdr: 3.2, drag: 3 });
  burst(p, 8 * s, { spd: [4, 10 * s], life: [.12, .3], s0: .045, s1: .01, tile: 1, c: EL.lore.l2, c2: EL.lore.l, hdr: 4, str: .13, drag: 3 });
  spillRunes(p, Math.min(12, Math.ceil(3 * s)), 2.4 * s, 2.2, .2 + .06 * s, .8);
};
DECALS.lore = (g, blot) => {
  blot('#0a1330', 26, 62, 26);
  g.strokeStyle = '#7fb8ff';
  g.lineCap = 'round';
  for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * .5236); g.translate(0, -88); g.scale(1.5, 1.5); g.lineWidth = 2; drawRune(g, i); g.restore(); }
};
CAST_FX.papercut = (c, o) => { sfx('pageflip', o, .8, 1.4); };
SHOT_END.papercut = s => spillPages(s.p, 2, 2, 2.5, .6, 1.1, .1);
FISSURE_FX.lore = (q, g, k) => {
  const p = v3(q.x + rnd(-.35, .35), g, q.z + rnd(-.35, .35)), o = runeCrowd(1), c = Math.floor(rnd(16)), h = rnd(1.1, 1.7), lean = rnd(-.35, .35);
  o.position.copy(p);
  addLive(o, 1.1, t => { const up = 1 - Math.pow(1 - Math.min(1, t * 5), 3), out = clamp((t - .55) / .45, 0, 1); o.put(0, 0, h * (.75 * up - .3) + out * 1.3, 0, h * .62 * up, lean, c, 1 - out * out, 1 - t); o.done(); });
  burst(v3(p.x, g + .1, p.z), 6, { spd: [1, 3], up: 5, life: [.4, .8], s0: .07, s1: .01, tile: 14, c: EL.lore.l, c2: EL.lore.l2, hdr: 3, grav: 9 });
  if (k % 3 === 0) spillPages(v3(q.x, g + .2, q.z), 2, 1.5, 6, .7, 1.4, .3);
};

// ---- Slam Shut: they are standing on the page
BURST_IN.slamshut = (c, t, r, D) => {
  const b = makeTome(c.e ? lookOf(c.e) : 0), yaw = c.e && c.e.yaw || 0, s0 = r * 1.42, open = .22, shut = .11, end = D + .55;
  b.position.set(t.x, t.y + .1, t.z);
  b.rotation.y = yaw;
  sfx('pageflip', t, 1.4, .6);
  addLive(b, end, k => {
    const s = k * end, up = 1 - Math.pow(1 - clamp(s / open, 0, 1), 3), warn = clamp((s - D + .3) / .19, 0, 1), cl = Math.pow(clamp((s - D + shut) / shut, 0, 1), 2), out = clamp((s - D - .25) / .3, 0, 1);
    b.userData.fold(clamp(warn * .16 + cl * .82 + (1 - up) * .9, 0, .98));
    b.userData.ruffle(.2 + .2 * Math.sin(s * 30));
    b.scale.setScalar(Math.max(.01, s0 * (.4 + .6 * up) * (1 - out)));
    b.position.y = t.y + .1 + cl * .1 + out * 1.4;
  });
  const o = runeCrowd(14);
  o.position.copy(t);
  addLive(o, D, k => { for (let i = 0; i < 14; i++) { const a = i * 2.4 + k * 1.5, q = r * (.2 + (i * .31) % .7); o.put(i, Math.cos(a) * q, .3 + k * (1 + (i % 4) * .5), Math.sin(a) * q, .24, Math.sin(k * 8 + i) * .5, i * 3, Math.min(1, k * 5) * (1 - k * k)); } o.done(); });
};
BURST_OUT.slamshut = (c, t, r) => {
  const p = v3(t.x, t.y + 1.2, t.z);
  sfx('bookslam', t, 1.8);
  shakeAt(t, .8, 40);
  wave(p, 1.3, .5);
  shock(t, r * 1.5, EL.lore.c, .5);
  spillPages(p, 16, 6, 7, 1, 2, .6);
  spillRunes(p, 16, 6, 5, .32, 1.2, .5);
  burst(v3(t.x, t.y + .3, t.z), 16, { spd: [2, 7], flat: .2, life: [.6, 1.2], s0: .5, s1: 1.7, tile: 2, c: [.55, .5, .4], a: .4, add: 0, drag: 2.5 });
  decal(t, r, 'lore', 10);
};

// ---- Overdue: a stamp now, and the fine later
const stampMat = (text, col) => lkMat('loSt' + text, () => new THREE.SpriteMaterial({ map: cvTex(256, 128, g => { g.clearRect(0, 0, 256, 128); g.translate(128, 64); g.rotate(-.12); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 8; g.strokeRect(-108, -36, 216, 72); g.lineWidth = 3; g.strokeRect(-98, -27, 196, 54); g.font = '900 38px Arial Black,Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 3); }), color: new THREE.Color(col).multiplyScalar(1.8), transparent: true, depthWrite: false, depthTest: false }));
function stampOn(u, text, col, dur, big = 1) {
  const o = new THREE.Sprite(stampMat(text, col));
  o.renderOrder = 22;
  addLive(o, dur, k => { const s = k * dur, hit = 1 - Math.pow(1 - clamp(s / .16, 0, 1), 2), w = big * (1.5 + 2.4 * (1 - hit)) * Math.min(1, (1 - k) * 8); o.visible = alive(u) && !has(u, 'hidden'); o.position.set(u.pos.x, u.pos.y + (u.minion ? u.h : 1.8) + .65, u.pos.z); o.scale.set(Math.max(.001, w), Math.max(.001, w * .5), 1); });
}
KIND.overdue = (c, o, dir) => {
  const { sp, e } = c, u = aimedAt(e, o, dir, sp.range), a = e.model.tip(v3());
  if (!u) { fxImpact('lore', a, .5); if (e === me) ui.banner('', 'Aim at somebody to stamp them', 1.2); return; }
  const q = midOf(u), L = a.distanceTo(q), string = runeCrowd(10), hp0 = u.hp;
  addLive(string, .4, k => { for (let i = 0; i < 10; i++) { const f = clamp(k * 1.8 - i * .06, 0, 1), p = a.clone().lerp(midOf(u), f); string.put(i, p.x, p.y + Math.sin(f * 9 + i) * .12 + Math.sin(f * 3.14) * L * .05, p.z, .2, Math.sin(i + k * 9) * .4, i * 3, f > 0 && f < 1 ? 1 : 0); } string.done(); });
  stampOn(u, 'OVERDUE', '#ff5a5a', sp.wait, 1);
  sfx('stamp', q, 1.3);
  ctxHurt(c, u, sp.dmg);
  // it ticks while they wait
  const tick = n => after(n, () => { if (alive(u)) { sfx('tock', u.pos, .7, 1.2 + n * .1); fxImpact('lore', midOf(u), .4); } });
  tick(1);
  tick(2);
  after(sp.wait, () => {
    if (!alive(u)) return;
    const p = midOf(u);
    stampOn(u, 'PAID', '#7fc4ff', .9, 1.1);
    sfx('stamp', p, 1.6, .7);
    sfx('lore_i', p, 1.3);
    fxImpact('lore', p, 1.8, true);
    shock(u.pos, 2.6, EL.lore.c, .45);
    spillPages(p, 6, 3, 5, .7, 1.5, .3);
    ctxHurt(c, u, sp.fine + Math.min(sp.most, Math.max(0, hp0 - u.hp) * sp.late), { kb: v3(0, 5, 0) });
  });
};

// ---- Loose Leaves
ZONE_IN.looseleaves = (c, t, r, D) => {
  const n = Q ? 46 : 22, o = sheets(n), w = runeCrowd(12), L = Array.from({ length: n }, (_, i) => ({ a: i * 2.4, q: .18 + .82 * Math.sqrt((i + .5) / n), h: (i * .618) % 1, s: .75 + (i % 5) * .11 }));
  o.position.copy(t);
  w.position.copy(t);
  sfx('pageflip', t, 1.6, .7);
  liveSheets(o, D, k => {
    const s = k * D, inn = Math.min(1, s * 2.5), out = Math.min(1, (D - s) * 2.5);
    L.forEach((p, i) => { const h = (p.h + s * .16) % 1, y = .25 + h * 4.2, rr = r * p.q * (.35 + .65 * h) * inn, a = p.a + s * (3.4 - p.q * 1.4); o.put(i, Math.cos(a) * rr, y, Math.sin(a) * rr, p.s * inn * out * Math.min(1, h * 8, (1 - h) * 8), 1.2 + Math.sin(s * 5 + i) * .7, -a, Math.cos(s * 4 + i) * .7); });
    o.done();
  });
  addLive(w, D, k => { const s = k * D, al = Math.min(1, s * 2, (D - s) * 2); for (let i = 0; i < 12; i++) { const h = (i / 12 + s * .22) % 1, a = i * 2.1 + s * 2.6, q = r * (.3 + .55 * h); w.put(i, Math.cos(a) * q, .3 + h * 4, Math.sin(a) * q, .26, Math.sin(s * 3 + i) * .5, i * 5, al * Math.min(1, h * 6, (1 - h) * 6)); } w.done(); });
};
ZONE_FX.looseleaves = (x, y, z, p) => { const dx = x - p.x, dz = z - p.z, L = Math.hypot(dx, dz) || 1; if (Math.random() < .6) P(x, y + rnd(.1, 2.5), z, -dz / L * 6, rnd(.5, 1.5), dx / L * 6, .6, .05, .01, 1, EL.lore.l2, .8, { hdr: 2, str: .1 }); };

// ============================================================ SHUSH: nobody inside can use an ability. Whose side they are on does not come into it
// Every machine marks whoever is inside, every frame. tryCast in 80_game.js turns a marked wizard away
function shushEveryone(p, r) {
  for (const u of allUnits()) if (u.st && alive(u) && u.pos.distanceTo(p) < r) u.st.shushed = { u: T + .15, v: 1 };
}
KIND.shush = (c, o, dir, t) => {
  const { sp, e } = c, r = sp.r * (1 + .06 * (c.rk - 1)), dur = sp.dur * (1 + .1 * (c.rk - 1)), p = v3(t.x, t.y + .3, t.z);
  sfx('shush', p, 2.2);
  sfx('hushed', p, 1, .7);
  wave(v3(p.x, p.y + 1, p.z), 1.4, .6);
  shock(t, r * 1.15, EL.lore.c, .6);
  groundZone(t, r, 'lore', dur);
  runeCircle(t, EL.lore.c, r, dur);
  // thick blue glass, seen from inside and out
  const m = shellMat('#3f86ff', 2.2, { side: THREE.DoubleSide }), dome = new THREE.Mesh(G.sph, m), fog = new THREE.Mesh(G.sph, lkMat('loFog', () => new THREE.MeshBasicMaterial({ color: '#0a1c4a', transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide })));
  dome.renderOrder = 13;
  fog.renderOrder = 12;
  const grp = new THREE.Group();
  grp.add(dome, fog);
  grp.position.copy(p);
  addLive(grp, dur, k => { const s = k * dur, up = 1 - Math.pow(1 - Math.min(1, s * 4), 3), out = Math.min(1, (dur - s) * 4); grp.scale.setScalar(Math.max(.01, r * up * (.9 + .1 * out))); m.uniforms.t.value = T * .35; m.uniforms.a.value = .95 * out; m.uniforms.hit.value = Math.max(0, .8 - s * 1.6); fog.visible = out > .5; });
  // the writing settles on the inside of the glass and stays quiet
  const n = Q ? 60 : 32, w = runeCrowd(n, '#5aa2ff');
  w.position.copy(p);
  w.material.uniforms.k.value = 1.7;
  addLive(w, dur, k => {
    const s = k * dur, up = 1 - Math.pow(1 - Math.min(1, s * 2.4), 3), out = Math.min(1, (dur - s) * 3);
    for (let i = 0; i < n; i++) { const h = (i + .5) / n, a = i * 2.39996 + s * .12, q = Math.sqrt(1 - h * h) * r * .985 * up; w.put(i, Math.cos(a) * q, h * r * .985 * up, Math.sin(a) * q, .34, Math.sin(i * 7) * .4, i * 7, out * (.4 + .35 * Math.sin(T * 1.2 + i))); }
    w.done();
  });
  // one enormous finger, and the word that goes with it
  const hand = makeHand(1, 0, lkMat('loGlove', () => new THREE.MeshStandardMaterial({ color: '#0a1838', emissive: EL.lore.c, emissiveIntensity: .9, transparent: true, opacity: .8, roughness: .5 })));
  addLive(hand.g, 1.5, k => { const inn = 1 - Math.pow(1 - Math.min(1, k * 5), 3), out = clamp((k - .7) / .3, 0, 1), f = _a.set(camera.position.x - p.x, 0, camera.position.z - p.z).normalize().clone(); hand.g.position.set(p.x, p.y + r + .5 - (1 - inn) * 2 + Math.sin(k * 26) * .05 * (1 - k), p.z); handTurn(hand.g.quaternion, UPV, f.negate()); hand.g.scale.setScalar(Math.max(.01, 4.2 * inn * (1 - out))); hand.pose('point', 0); });
  haWord({ pos: v3(p.x, p.y + r + .4, p.z) }, 'SHHHH!', '#dff0ff', '#12357e');
  zones.push({ c, custom: true, u: T + dur, fx: 0, step(dt) {
    shushEveryone(p, r);
    this.fx += dt;
    if (this.fx > .06) { this.fx = 0; const a = rnd(6.283), q = Math.sqrt(Math.random()) * r * .9; P(p.x + Math.cos(a) * q, p.y + rnd(1, 4), p.z + Math.sin(a) * q, 0, -.7, 0, 1.4, .08, .02, 14, [.3, .5, .9], .7, { hdr: 1.3, fin: .3 }); }
    if (T < this.u) return true;
    sfx('pageflip', p, 1.2, .8);
    shock(t, r, EL.lore.c2, .4);
    return false;
  } });
};

// ---- Hardcover
CAST_FX.hardcover = c => {
  const { sp, e } = c, st = BOOKS[lookOf(e)], g = new THREE.Group(), L = [], n = lookOf(e);
  makeTome(n);   // makes sure its materials are there
  for (let i = 0; i < 4; i++) {
    const q = new THREE.Group(), b = new THREE.Mesh(lkGeo('loHc', () => new RoundedBoxGeometry(.86, 1.2, .1, 2, .03)), LK['loC' + n]), s = new THREE.Sprite(runeSprite((i * 5 + 2) % 16));
    b.castShadow = true;
    q.add(b);
    for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const k = new THREE.Mesh(lkGeo('loHcC', () => new RoundedBoxGeometry(.17, .17, .13, 1, .015)), LK['loM' + n]); k.position.set(x * .36, y * .53, 0); q.add(k); }
    s.position.z = .12;
    s.scale.setScalar(.7);
    q.add(s);
    g.add(q);
    L.push(q);
  }
  sfx('bookslam', e.pos, .7, 1.5);
  addLive(g, sp.dur, k => {
    const s = k * sp.dur, inn = 1 - Math.pow(1 - Math.min(1, s * 4), 3);
    g.visible = e.shieldU > T && e.shield > 0 && !e.dead && !seeFp(e);
    g.position.copy(e.model.root.position);
    L.forEach((q, i) => { const a = T * 1.5 + i * 1.5708, r = 1.05 + (1 - inn) * 1.4; q.position.set(Math.cos(a) * r, 1.3 + Math.sin(T * 2.2 + i * 1.6) * .08, Math.sin(a) * r); q.rotation.y = Math.PI / 2 - a; q.scale.setScalar(Math.max(.01, inn)); });
  });
};

// ---- Bookcase: shelves full of books, and quite heavy
const SPINES = ['#7a2230', '#24406e', '#2f5f3c', '#8a5a22', '#4a2a66', '#a8402a', '#1f6a72', '#c9a24a', '#d8cbb2', '#33303c'];
function shelfUnit(w, h) {
  const g = new THREE.Group(), wood = lkMat('loWd', () => pbr('wood', '#7a5234')), books = lkMat('loBs', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .65 })), rows = 4, dp = .62;
  g.add(new THREE.Mesh(lkGeo('loSh' + w.toFixed(2), () => { const L = [new THREE.BoxGeometry(w, .14, dp + .1).translate(0, h - .07, 0), new THREE.BoxGeometry(w, .12, dp).translate(0, .06, 0), new THREE.BoxGeometry(w - .1, h, .05), new THREE.BoxGeometry(w + .1, .08, dp + .2).translate(0, h + .03, 0)]; L[2].translate(0, h / 2, 0); for (const s of [-1, 1]) L.push(new THREE.BoxGeometry(.1, h, dp).translate(s * (w / 2 - .05), h / 2, 0)); for (let i = 1; i < rows; i++) L.push(new THREE.BoxGeometry(w - .1, .07, dp - .04).translate(0, h * i / rows, 0)); return mergeGeometries(L); }), wood));
  g.add(new THREE.Mesh(lkGeo('loSk' + w.toFixed(2), () => {
    const L = [], R = seeded(17);
    for (let y = 0; y < rows; y++) for (const s of [-1, 1]) for (let x = -w / 2 + .13; x < w / 2 - .2;) {
      const bw = .07 + R() * .1, room = h / rows - .12, bh = room * (.68 + R() * .28), col = new THREE.Color(SPINES[Math.floor(R() * SPINES.length)]);
      if (R() < .07) { x += .16; continue; }   // somebody has borrowed that one
      const b = new THREE.BoxGeometry(bw * .92, bh, .24).translate(0, bh / 2, 0);
      if (R() < .08) b.rotateZ(.16);
      b.translate(x + bw / 2, h * y / rows + (y ? .035 : .12), s * (.155 + R() * .03));
      const n = b.attributes.position.count, c = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
      b.setAttribute('color', new THREE.BufferAttribute(c, 3));
      L.push(b);
      x += bw;
    }
    return mergeGeometries(L);
  }), books));
  return g;
}
KIND.bookcase = (c, o, dir, t) => {
  const { sp, e } = c, f = flatDir(dir), yaw = Math.atan2(f.x, f.z), D = clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), 3, 9), p = e.pos.clone().addScaledVector(f, D), w = sp.w * (1 + .12 * (c.rk - 1)), dur = sp.dur * (1 + .15 * (c.rk - 1));
  p.y = groundY(p.x, p.z, e.pos.y + 1);
  W.temp.push(Object.assign(boxCol(p.x, p.y - .5, p.z, w, sp.h + .5, .75), { u: T + dur, c: Math.cos(yaw), s: Math.sin(yaw) }));
  sfx('wall', p, 1.1);
  sfx('bookslam', p, .8, .8);
  shakeAt(p, .4);
  const g = new THREE.Group(), n = 3, pw = w / n;
  for (let i = 0; i < n; i++) { const q = shelfUnit(pw - .02, sp.h); q.position.x = (i - 1) * pw; g.add(q); }
  const lit = runeCrowd(12);
  g.add(lit);
  g.rotation.y = yaw;
  g.updateMatrixWorld(true);
  const L = standing(g, p, dur, .32, .45, sp.h + .6), rise = L.f;
  L.f = k => { rise(k); const s = k * dur; for (let i = 0; i < 12; i++) { const q = (i * .618) % 1; lit.put(i, (q - .5) * w * .95, .5 + ((i * .37 + s * .1) % 1) * sp.h, (i % 2 ? 1 : -1) * .62 + Math.sin(s * 1.4 + i) * .08, .17, Math.sin(s + i) * .5, i * 3, .5 + .3 * Math.sin(s * 2 + i)); } lit.done(); };
  for (let i = -1; i <= 1; i++) fxImpact('lore', v3(p.x + Math.cos(yaw) * i * pw, p.y + .3, p.z - Math.sin(yaw) * i * pw), .9);
  after(.3, () => spillPages(v3(p.x, p.y + sp.h, p.z), 8, 3, 3, .7, 1.8, w * .3));
  for (const u of ents.values()) if (u.local && !u.dead) pushOut(u.pos, PR, u.pos.y + .1, u.pos.y + PH);
};

// ---- Reading Nook
ZONE_IN.readingnook = (c, t, r, D) => {
  const rug = new THREE.Mesh(G.plane, lkMat('loRug', () => new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5, roughness: .95, map: cvTex(512, 512, g => { g.clearRect(0, 0, 512, 512); g.translate(256, 256); [['#e8c27a', 250], ['#1c3f86', 240], ['#e8c27a', 196], ['#8a2433', 188], ['#e8c27a', 118], ['#1c3f86', 110]].forEach(([a, q]) => { g.fillStyle = a; g.beginPath(); g.arc(0, 0, q, 0, 7); g.fill(); }); g.strokeStyle = '#f6e6c0'; g.lineCap = 'round'; for (let i = 0; i < 20; i++) { g.save(); g.rotate(i * .31416); g.translate(0, -218); g.scale(1.5, 1.5); g.lineWidth = 2.4; drawRune(g, i); g.restore(); } for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * .5236); g.fillStyle = '#e8c27a'; g.beginPath(); g.ellipse(0, -153, 12, 26, 0, 0, 7); g.fill(); g.restore(); } g.scale(5, 5); g.lineWidth = 2.2; drawRune(g, 6); }) })));
  rug.position.set(t.x, t.y + .05, t.z);
  rug.renderOrder = 8;
  rug.receiveShadow = true;
  addLive(rug, D, k => rug.scale.setScalar(Math.max(.01, r * .8 * (1 - Math.pow(1 - Math.min(1, k * D * 3), 3)) * Math.min(1, (1 - k) * D * 3))));
  const red = lkMat('loVel', () => new THREE.MeshStandardMaterial({ color: '#7d2436', roughness: .9 })), wood = lkMat('loWd', () => pbr('wood', '#7a5234')), brass = lkMat('loBr', () => new THREE.MeshStandardMaterial({ color: '#d8a84a', metalness: .85, roughness: .3 })), shade = lkMat('loShd', () => new THREE.MeshStandardMaterial({ color: '#2a5a3c', emissive: '#ffcf7a', emissiveIntensity: .9, side: THREE.DoubleSide, roughness: .6 })), bulb = lkMat('loBulb', () => gm('#ffe2a0', 5));
  const g = new THREE.Group(), add = (q, m, x, y, z) => { const o = new THREE.Mesh(q, m); o.position.set(x, y, z); g.add(o); return o; };
  add(lkGeo('loChr', () => mergeGeometries([new RoundedBoxGeometry(1.1, .34, .95, 2, .1).translate(0, .52, 0), new RoundedBoxGeometry(1.2, 1.2, .3, 2, .12).translate(0, 1.0, -.46), new RoundedBoxGeometry(.26, .56, 1, 2, .1).translate(-.62, .66, 0), new RoundedBoxGeometry(.26, .56, 1, 2, .1).translate(.62, .66, 0), new RoundedBoxGeometry(.22, .6, .34, 2, .08).translate(-.62, 1.3, -.36), new RoundedBoxGeometry(.22, .6, .34, 2, .08).translate(.62, 1.3, -.36)])), red, 0, 0, 0);
  for (const [x, z] of [[-.5, -.4], [.5, -.4], [-.5, .4], [.5, .4]]) add(lkGeo('loLg', () => new THREE.CylinderGeometry(.06, .035, .36, 8)), wood, x, .18, z);
  add(lkGeo('loPl', () => mergeGeometries([new THREE.CylinderGeometry(.03, .03, 2.1, 10).translate(0, 1.05, 0), new THREE.CylinderGeometry(.24, .28, .07, 24).translate(0, .035, 0)])), brass, 1.25, 0, -.3);
  add(lkGeo('loLs', () => new THREE.CylinderGeometry(.2, .44, .44, 28, 1, true)), shade, 1.25, 2.15, -.3);
  add(G.sphL, bulb, 1.25, 2.08, -.3).scale.setScalar(.1);
  g.rotation.y = c.e && c.e.yaw || 0;
  standing(g, t, D, .3, .35, 2.8);
  sfx('pageflip', t, 1);
  const lamp = v3(1.25, 2.1, -.3).applyAxisAngle(UPV, g.rotation.y).add(t);
  zones.push({ custom: true, u: T + D, step() { holdLight(this, lamp, '#ffc878', 26, r * 1.6); return T < this.u; } });
};
ZONE_FX.readingnook = (x, y, z) => { if (Math.random() < .5) P(x, y + .15, z, 0, rnd(.7, 1.3), 0, 1.3, .13, .05, 13, [.4, 1, .55], .85, { hdr: 1.5, rot: 0, fin: .2 }); if (Math.random() < .3) P(x, y + rnd(.3, 2), z, rnd(-.2, .2), .25, rnd(-.2, .2), 2, .05, .02, 14, [1, .8, .45], .8, { hdr: 1.8, fin: .3 }); };

// ---- Skip a Page, and Skim
CAST_FX.skippage = (c, o, dir, t) => {
  sfx('pageflip', c.e.pos, 1.5, .8);
  for (const q of [c.e.pos.clone(), t.clone()]) {
    const g = new THREE.Group(), a = new THREE.Mesh(lkGeo('loBig', () => new THREE.PlaneGeometry(1.5, 2.1, 10, 1).translate(.75, 1.05, 0)), pageMat()), yaw = Math.atan2(dir.x, dir.z);
    g.add(a);
    g.position.copy(q).addScaledVector(v3(Math.cos(yaw), 0, -Math.sin(yaw)), -.75);
    g.rotation.y = yaw;
    addLive(g, .5, k => { a.rotation.y = -Math.PI * (1 - Math.pow(1 - k, 3)); g.scale.y = Math.max(.01, Math.min(1, k * 9) * Math.min(1, (1 - k) * 5)); });
    spillPages(v3(q.x, q.y + 1, q.z), 6, 3, 4, .7, 1.3, .4);
    spillRunes(v3(q.x, q.y + 1, q.z), 8, 3, 2.5, .24, .9, .5);
  }
};
CAST_FX.skim = c => {
  const { sp, e } = c;
  sfx('pageflip', e.pos, 1.4, 1.2);
  for (let i = 0; i < 7; i++) after(i * .055, () => { if (!e.dead) { spillPages(v3(e.pos.x, e.pos.y + .3, e.pos.z), 2, 1.5, 2.5, .7, 1.2, .3); spillRunes(v3(e.pos.x, e.pos.y + .5, e.pos.z), 3, 1, 1.4, .26, .8, .4); } });
};

// ---- Every Word at Once: up off the page, round overhead, then down on whoever is nearest
KIND.everyword = (c, o, dir) => {
  const { sp, e } = c, n = sp.n + (c.rk - 1) * 3, lift = .75, end = lift + n * sp.gap, w = runeCrowd(n), at = (i, s) => { const k = 1 - Math.pow(1 - clamp((s - i * .012) / lift, 0, 1), 3), a = i / n * 6.283 * 2 + s * 2.6, r = (1.1 + (i % 2) * .55) * k + .2; return [e.pos.x + Math.cos(a) * r, e.pos.y + .4 + k * (2.5 + (i % 3) * .22), e.pos.z + Math.sin(a) * r, k]; };
  sfx('pageflip', e.pos, 1.6, .6);
  sfx('lore_C', e.pos, 1.3);
  spillPages(v3(e.pos.x, e.pos.y + .4, e.pos.z), 10, 3, 6, .8, 1.8, .4);
  let gone = 0;
  addLive(w, end, k => { const s = k * end; w.visible = !e.dead; for (let i = 0; i < n; i++) { const [x, y, z, q] = at(i, s); w.put(i, x, y, z, i < gone ? .001 : .16 + .26 * q, Math.sin(s * 3 + i) * .3, i * 5, i < gone ? 0 : 1, .4); } w.done(); });
  zones.push({ c, custom: true, t: 0, step(dt) {
    this.t += dt;
    if (e.dead) return false;
    holdLight(this, v3(e.pos.x, e.pos.y + 3, e.pos.z), EL.lore.c, 40, 12);
    while (gone < n && this.t > lift + gone * sp.gap) {
      const [x, y, z] = at(gone, this.t), p = v3(x, y, z);
      let b = null, bd = 34;
      for (const u of foes(e.team)) { if (has(u, 'hidden')) continue; const L = u.pos.distanceTo(p); if (L < bd && los(p, midOf(u))) { bd = L; b = u; } }
      // with nobody in sight it goes where I am looking
      const q = b ? midOf(b).sub(p).normalize() : v3(Math.sin(e.yaw) * Math.cos(e.pitch || 0), Math.sin(e.pitch || 0) - .05, Math.cos(e.yaw) * Math.cos(e.pitch || 0));
      q.x += Math.sin(gone * 2.4) * .16;
      q.z += Math.cos(gone * 2.4) * .16;
      addShot(c, p, q.normalize().multiplyScalar(sp.speed), gone);
      if (gone % 2 === 0) sfx('lore_c', p, .6, .8 + gone * .02);
      gone++;
    }
    return gone < n;
  } });
};

// ---- The Final Chapter
METEOR_IN.finalchapter = (c, t, sp) => {
  const b = makeTome(c && c.e ? lookOf(c.e) : 0), g = new THREE.Group(), s0 = sp.r * 1.45, stay = 1.1, D = sp.delay + stay;
  b.userData.fold(1);
  b.rotation.z = Math.PI / 2;
  b.position.x = HW / 2;
  g.add(b);
  g.rotation.y = c && c.e && c.e.yaw || 0;
  g.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  sfx('pageflip', t, 1.8, .5);
  addLive(g, D, (k, dt) => {
    const s = k * D, f = clamp(s / sp.delay, 0, 1), sq = Math.max(0, 1 - (s - sp.delay) * 6), out = clamp((s - D + .35) / .35, 0, 1);
    g.position.set(t.x, t.y + .2 * s0 + (1 - f * f) * 46, t.z);
    g.rotation.x = (1 - f) * .5;
    g.rotation.z = (1 - f) * -.35;
    const z = Math.max(.01, s0 * Math.min(1, .3 + s * 3) * (1 - out));
    g.scale.set(z * (f >= 1 ? 1 + sq * .06 : 1), z * (f >= 1 ? 1 - sq * .22 : 1), z);
    if (f < 1) { shakeAt(t, dt * 2 * f, 50); for (let i = 0; i < 3; i++) P(g.position.x + rnd(-3, 3), g.position.y + rnd(0, 3), g.position.z + rnd(-3, 3), 0, rnd(5, 11), 0, .6, .12, .02, 14, i % 2 ? EL.lore.l : EL.lore.l2, 1, { hdr: 3 }); }
  });
};
METEOR_OUT.finalchapter = (c, t, r) => {
  sfx('bookslam', t, 2.6, .6);
  spillPages(v3(t.x, t.y + 1, t.z), Q ? 60 : 30, 11, 13, 1.35, 3.2, r * .5);
  spillRunes(v3(t.x, t.y + 1, t.z), 40, 11, 8, .5, 1.8, r * .4);
  burst(v3(t.x, t.y + .3, t.z), 30, { spd: [6, 16], flat: .15, life: [.8, 1.6], s0: 1, s1: 3, tile: 2, c: [.6, .54, .44], a: .45, add: 0, drag: 2.4 });
};

RINGS.lore = { flow: [.02, '#1f6fff', '#d2ecff', .02, 0], look: 'runelet', n: 9, s: .62 };
