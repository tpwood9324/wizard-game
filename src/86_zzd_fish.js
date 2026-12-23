// ============================================================ FISH, from the small ones with teeth to the enormous one with teeth
// A body is a stack of ovals from the nose (+z) to the tail (-z). The swimming is done on the graphics card: the further back, the more it swings
const fishMat = (key, o = {}) => lkMat('agF' + key, () => {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: o.rough ?? .32, clearcoat: o.coat ?? .8, clearcoatRoughness: .25, metalness: o.metal ?? .15, side: THREE.DoubleSide, envMapIntensity: 1.2, emissive: o.em || '#000000', emissiveIntensity: o.ei || 0, bumpMap: scaleTex(), bumpScale: o.bump ?? 1.2 }), U = { value: o.sway ?? .22 }, V = { value: o.beat ?? 11 };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { wt: WIND, uSwy: U, uBt: V });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float tl;uniform float wt,uSwy,uBt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n{float ph=wt*uBt+modelMatrix[3].x*.7+position.z*2.1;\n#ifdef USE_INSTANCING\nph+=instanceMatrix[3].x*5.+instanceMatrix[3].z*3.;\n#endif\ntransformed.x+=sin(ph)*uSwy*tl;}');
  };
  m.customProgramCacheKey = () => 'fish';
  return m;
});
const scaleTex = () => lkMat('agScl', () => { const t = cvTex(128, 128, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, 128, 128); for (let y = 8; y >= -1; y--) for (let x = -1; x < 9; x++) { const cx = x * 16 + (y & 1) * 8, cy = y * 16, q = g.createRadialGradient(cx, cy + 4, 1, cx, cy, 13); q.addColorStop(0, '#b8b8b8'); q.addColorStop(1, '#4a4a4a'); g.fillStyle = q; g.beginPath(); g.arc(cx, cy, 11.5, 0, 7); g.fill(); } }, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 6); return t; });
// rows: [z, half width, half height, how far up the middle is]. paint(t, up, side) gives a colour: t runs nose to tail, up from -1 (belly) to 1 (back)
// half: 1 for only the upper half, -1 for only the lower, used for jaws
function fishLoft(rows, paint, o = {}) {
  const c = new THREE.CatmullRomCurve3(rows.map(r => v3(r[1], r[2], r[3] || 0))), zc = rows.map(r => r[0]), n = o.n || 26, m = o.m || 18, pos = [], uv = [], col = [], tl = [], idx = [], half = o.half || 0, z0 = zc[0], z1 = zc[zc.length - 1], C = new THREE.Color();
  const zAt = t => { const a = t * (zc.length - 1), i = Math.min(zc.length - 2, Math.floor(a)); return lerp(zc[i], zc[i + 1], a - i); };
  for (let i = 0; i <= n; i++) {
    const t = i / n, q = c.getPoint(t), z = zAt(t);
    for (let j = 0; j <= m; j++) {
      const a = half ? (half > 0 ? 0 : Math.PI) + j / m * Math.PI : j / m * Math.PI * 2, x = Math.cos(a), y = Math.sin(a);
      pos.push(x * Math.max(.0005, q.x), y * Math.max(.0005, q.y) + q.z, z);
      uv.push(t, j / m);
      C.set(paint(t, y, x)); col.push(C.r, C.g, C.b);
      tl.push(o.stiff ? 0 : Math.pow(clamp((z0 * .35 - z) / (z0 * .35 - z1), 0, 1), 1.6) * (z0 - z1) * .5);
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('tl', new THREE.Float32BufferAttribute(tl, 1)); g.setIndex(idx); g.computeVertexNormals();
  return g.toNonIndexed();
}
// a fin: a flat fan from its root to its edge. root and edge are lists of points, the same number of each. len: how long the whole fish is, for the swing
function finGeo(root, edge, c0, c1, z0, len, stiff) {
  const pos = [], col = [], tl = [], uv = [], a = new THREE.Color(c0), b = new THREE.Color(c1), K = 4, wave2 = (z) => stiff ? 0 : Math.pow(clamp((z0 * .35 - z) / (z0 * .35 - z0 + len), 0, 1.3), 1.6) * len * .5;
  const at = (i, k) => root[i].map((v, q) => lerp(v, edge[i][q], k / K)), put = (i, k) => { const p = at(i, k), ray2 = i % 2 ? 1 : .72; pos.push(...p); const C = a.clone().lerp(b, k / K).multiplyScalar(ray2); col.push(C.r, C.g, C.b); tl.push(wave2(p[2])); uv.push(i * .12, k * .02); };
  for (let i = 0; i < root.length - 1; i++) for (let k = 0; k < K; k++) { put(i, k); put(i, k + 1); put(i + 1, k); put(i + 1, k); put(i, k + 1); put(i + 1, k + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('tl', new THREE.Float32BufferAttribute(tl, 1)); g.computeVertexNormals();
  return g;
}
// any ordinary shape, coloured, so that it can be welded into a fish
function dyed(g, c, tl = 0) { const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, C = new THREE.Color(c); q.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [C.r, C.g, C.b]).flat(), 3)); q.setAttribute('tl', new THREE.Float32BufferAttribute(new Array(n).fill(tl), 1)); for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv', 'color', 'tl'].includes(k)) q.deleteAttribute(k); return q; }
const mixCol = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), clamp(k, 0, 1)).getHexString();
// a tail that forks: s how tall, d how deep the fork
const tailFin = (z, s, L, c0, c1, z0, len) => finGeo([-1, -.6, -.2, .2, .6, 1].map(y => [0, y * s * .12, z]), [[0, -s, z - L], [0, -s * .55, z - L * .86], [0, -s * .16, z - L * .5], [0, s * .16, z - L * .5], [0, s * .55, z - L * .86], [0, s, z - L]], c0, c1, z0, len);
const eyesOn = (x, y, z, r, white = '#f6f2e2', dark = '#0c0a12') => [-1, 1].flatMap(s => [dyed(new THREE.SphereGeometry(r, 14, 10).scale(.6, 1, 1).translate(s * x, y, z), white), dyed(new THREE.SphereGeometry(r * .62, 12, 8).scale(.6, 1, 1).translate(s * (x + r * .3), y, z + r * .22), dark)]);

// ---- the golden carp, two and a bit metres long
const koiGeo = () => lkGeo('agKoi', () => {
  const R = seeded(8), spots = Array.from({ length: 9 }, () => [R(), R() * 2 - 1, R() * .16 + .09]), paint = (t, up, side) => { const hit = up > -.35 && spots.some(([a, b, r]) => Math.hypot((t - a) * 1.2, (side - b) * .32) < r); return hit ? (t < .5 ? '#ff6a1e' : '#e8421a') : mixCol('#fff6e4', '#ffc24a', up * .55 + .3); };
  return mergeGeometries([
    fishLoft([[1.15, .05, .06, -.04], [1.02, .17, .17, -.03], [.72, .27, .3, 0], [.25, .32, .4, .02], [-.3, .25, .33, .02], [-.8, .12, .19, .02], [-1.12, .05, .13, .02]], paint, { n: 34, m: 22 }),
    tailFin(-1.08, .62, .85, '#ffb24a', '#fff3dc', 1.15, 2.3),
    finGeo([[0, .38, .45], [0, .4, .2], [0, .37, -.1], [0, .31, -.4], [0, .24, -.65]], [[0, .72, .22], [0, .82, -.08], [0, .74, -.4], [0, .58, -.72], [0, .4, -.9]], '#ff8a2e', '#fff0d0', 1.15, 2.3),
    ...[-1, 1].flatMap(s => [finGeo([[s * .24, -.12, .62], [s * .27, -.14, .5], [s * .28, -.16, .38]], [[s * .72, -.28, .5], [s * .8, -.34, .2], [s * .6, -.34, .02]], '#ffb24a', '#fff6e4', 1.15, 2.3), finGeo([[s * .16, -.3, -.2], [s * .15, -.29, -.32]], [[s * .4, -.56, -.36], [s * .3, -.54, -.58]], '#ffb24a', '#fff6e4', 1.15, 2.3), dyed(curveTube([[s * .08, -.06, 1.12], [s * .16, -.13, 1.2], [s * .22, -.24, 1.14]], .014, .004, 10, 5), '#ffd98a')]),
    ...eyesOn(.21, .08, .88, .055)
  ]);
});
// ---- the swordfish: a blade with a fish on the back of it
const swordfishGeo = () => lkGeo('agSwf', () => {
  const paint = (t, up) => up > .05 ? mixCol('#27508f', '#0f2a55', up) : mixCol('#dfeaf2', '#9fb6cc', -up * .3 + t * .5);
  return mergeGeometries([
    fishLoft([[.95, .035, .03, .02], [.75, .13, .13, 0], [.4, .2, .23, 0], [-.05, .2, .25, 0], [-.6, .12, .15, 0], [-1.05, .05, .06, 0]], paint, { n: 30, m: 20 }),
    dyed(new THREE.CylinderGeometry(.006, .036, 1.25, 8).scale(1.7, 1, .55).rotateX(Math.PI / 2).translate(0, .02, 1.5), '#c8d6e2'),
    tailFin(-1.02, .52, .55, '#1c3d73', '#0c2348', .95, 2.1),
    finGeo([[0, .2, .5], [0, .24, .34], [0, .25, .18]], [[0, .74, .02], [0, .6, -.08], [0, .36, -.12]], '#1c3d73', '#6f9bd8', .95, 2.1),
    ...[-1, 1].map(s => finGeo([[s * .16, -.1, .46], [s * .18, -.12, .34]], [[s * .58, -.36, .06], [s * .46, -.34, -.06]], '#27508f', '#8fb4e0', .95, 2.1)),
    ...eyesOn(.13, .05, .7, .055)
  ]);
});
// ---- the piranha: a jaw that swims
const piranhaGeo = () => lkGeo('agPir', () => {
  const paint = (t, up) => up < -.15 ? mixCol('#e8322a', '#ff7a3a', t) : mixCol('#5f7a86', '#28404e', up), L = [
    fishLoft([[.42, .1, .12, .02], [.3, .15, .23, 0], [.05, .16, .32, 0], [-.25, .1, .24, 0], [-.48, .035, .09, 0]], paint, { n: 18, m: 14 }),
    fishLoft([[.52, .02, .02, -.1], [.46, .09, .05, -.12], [.3, .13, .09, -.15], [.16, .1, .08, -.17]], () => '#d8281f', { n: 8, m: 10, stiff: 1 }),
    dyed(new THREE.SphereGeometry(.1, 10, 8).scale(1, .9, .7).translate(0, -.03, .36), '#3a0610'),
    tailFin(-.46, .27, .3, '#c8281f', '#4a1a1a', .5, 1),
    finGeo([[0, .29, .1], [0, .29, -.05], [0, .25, -.2]], [[0, .46, -.06], [0, .47, -.2], [0, .35, -.34]], '#34505e', '#c8281f', .5, 1),
    ...eyesOn(.13, .1, .3, .045, '#ffe04a')
  ];
  for (let i = 0; i < 6; i++) { const x = (i - 2.5) * .032, z = .45 - Math.abs(x) * .5; L.push(dyed(new THREE.ConeGeometry(.015, .07, 4).translate(x, -.05, z + .03), '#fffbe8'), dyed(new THREE.ConeGeometry(.015, .07, 4).rotateX(Math.PI).translate(x + .016, .0, z), '#fffbe8')); }
  return mergeGeometries(L);
});
// ---- supper
const supperGeo = () => lkGeo('agSup', () => mergeGeometries([
  fishLoft([[.42, .02, .03, 0], [.32, .06, .08, 0], [.08, .08, .13, 0], [-.18, .06, .1, 0], [-.4, .02, .035, 0]], (t, up) => Math.sin(t * 34) > .55 ? '#4a2410' : mixCol('#c87a34', '#8a4a1c', up), { n: 24, m: 14 }), tailFin(-.38, .16, .18, '#8a4a1c', '#4a2410', .42, .82),
  dyed(new THREE.CylinderGeometry(.012, .012, 1.3, 6).rotateX(Math.PI / 2).translate(0, 0, -.22), '#d8b078'), ...eyesOn(.05, .03, .27, .02)]));
const bonesGeo = () => lkGeo('agBon', () => { const L = [dyed(new THREE.CylinderGeometry(.01, .01, .74, 6).rotateX(Math.PI / 2), '#f6efdc'), dyed(new THREE.SphereGeometry(.07, 12, 8).scale(.7, 1, 1.2).translate(0, 0, .4), '#f6efdc'), tailFin(-.36, .14, .14, '#f6efdc', '#e0d6bc', .42, .82), dyed(new THREE.CylinderGeometry(.012, .012, 1.3, 6).rotateX(Math.PI / 2).translate(0, 0, -.22), '#d8b078')]; for (let i = 0; i < 6; i++) L.push(dyed(new THREE.CylinderGeometry(.007, .004, .24 - i * .024, 5).translate(0, 0, .24 - i * .1), '#f6efdc')); return mergeGeometries(L); });

// ============================================================ THE BIG ONES. The mouth is at the front, hinged, and really opens
const toothRow = (n, wAt, y, up, h, c = '#f4ecd4', curve = .3) => { const L = []; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2, [x, z] = wAt(a), s = h * (.65 + .35 * Math.abs(Math.sin(i * 2.3))), g = new THREE.ConeGeometry(s * .17, s, 6).translate(0, s / 2, 0); if (!up) g.rotateX(Math.PI); g.rotateX(up ? -curve * .5 : curve * .5); L.push(dyed(g.translate(x, y, z), c)); } return L; };
// leviathan: a whale's bulk with a pike's mouth. About ten metres long at scale 1
function makeLeviathan() {
  const g = new THREE.Group(), m = fishMat('lev', { sway: .1, beat: 3.4, rough: .38, coat: .9, bump: 3, em: '#0a2a34', ei: .5 }), skin = (t, up, side) => { const b = up < -.25 ? mixCol('#dfe6d6', '#8fb0a8', t) : mixCol('#2c6a78', '#0d2c3e', up * .8 + .2), v = Math.sin(t * 60 + side * 5) * Math.sin(t * 23) > .72 && up > -.1; return v ? '#4fd8d0' : b; };
  const body = new THREE.Mesh(lkGeo('agLvB', () => mergeGeometries([
    fishLoft([[.3, 1.42, 1.3, 0], [-.6, 1.62, 1.62, .05], [-2, 1.55, 1.7, .1], [-4, 1.08, 1.25, .1], [-6, .55, .7, .1], [-7.4, .2, .34, .1]], skin, { n: 44, m: 34 }),
    tailFin(-7.2, 2.3, 2.1, '#1a4a58', '#4fd8d0', .3, 7.7),
    finGeo([[0, 1.6, -.6], [0, 1.72, -1.6], [0, 1.6, -2.8], [0, 1.3, -4]], [[0, 2.6, -1.4], [0, 3.3, -2.8], [0, 2.7, -4], [0, 1.9, -5]], '#1a4a58', '#5fe0d6', .3, 7.7),
    ...[-1, 1].map(s => finGeo([[s * 1.35, -.6, -.4], [s * 1.45, -.7, -1], [s * 1.4, -.8, -1.6]], [[s * 3.3, -1.5, -1.5], [s * 3.1, -1.7, -2.5], [s * 2.2, -1.5, -2.9]], '#1a4a58', '#5fe0d6', .3, 7.7)),
    ...[-1, 1].flatMap(s => [0, 1, 2].map(i => dyed(curveTube([[s * 1.5, .8, -.5 - i * .28], [s * 1.66, .1, -.42 - i * .28], [s * 1.5, -.6, -.55 - i * .28]], .035, .035, 12, 5), '#071a24')))
  ])), m), throat = new THREE.Mesh(lkGeo('agLvT', () => new THREE.SphereGeometry(1.36, 26, 18).scale(1, .95, 1.2)), new THREE.MeshStandardMaterial({ color: '#5a0f1e', roughness: .5, side: THREE.BackSide, emissive: '#3a0410', emissiveIntensity: .8 }));
  throat.material.own = true;
  throat.position.z = -.5;
  const jaw = up => { const J = new THREE.Group(), edge = a => [Math.sin(a * 1.45) * 1.24, .25 + Math.cos(a * 1.45) * 2.35]; J.position.set(0, 0, .15); const q = new THREE.Mesh(lkGeo('agLvJ' + up, () => mergeGeometries([
    fishLoft(up ? [[2.75, .2, .16, .02], [2.45, .62, .42, .02], [1.7, .98, .78, .02], [.8, 1.26, 1.1, .02], [-.05, 1.44, 1.32, .02]] : [[2.6, .2, .1, 0], [2.3, .62, .3, 0], [1.6, .98, .52, 0], [.8, 1.24, .8, 0], [-.05, 1.42, 1.28, 0]], (t, u, s) => up ? skin(0, u, s) : mixCol('#dfe6d6', '#a8c4b8', t), { half: up ? 1 : -1, stiff: 1, n: 20, m: 22 }),
    ...toothRow(15, edge, up ? .04 : -.04, !up, up ? .5 : .56), ...(up ? eyesOn(1.02, .62, .95, .19, '#ffe27a') : [])
  ])), m); J.add(q); g.add(J); return J; };
  const U = jaw(true), D = jaw(false), tongue = new THREE.Mesh(lkGeo('agLvG', () => new THREE.SphereGeometry(1, 20, 12).scale(.62, .2, 1.5).translate(0, -.1, .9)), lkMat('agTng', () => new THREE.MeshPhysicalMaterial({ color: '#c8405a', roughness: .3, clearcoat: 1 })));
  D.add(tongue);
  g.add(body, throat);
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
  return { g, open(k) { U.rotation.x = -.62 * k; D.rotation.x = .66 * k; } };
}
// what lives at the bottom: all mouth, with a lamp on a stalk
function makeLurker() {
  const g = new THREE.Group(), m = fishMat('lur', { sway: .06, beat: 2.6, rough: .6, coat: .4, bump: 6, em: '#180a14', ei: .6 }), skin = (t, up, s) => Math.sin(t * 40 + s * 9) * Math.sin(t * 17 - s * 6) > .55 ? '#1a0e18' : mixCol('#5a3440', '#241420', up * .6 + .4 + t * .2);
  const body = new THREE.Mesh(lkGeo('agLuB', () => mergeGeometries([
    fishLoft([[.4, 1.62, 1.5, 0], [-.5, 1.85, 1.82, .1], [-1.7, 1.5, 1.6, .15], [-3, .7, .85, .1], [-3.9, .2, .34, .1]], skin, { n: 30, m: 30 }), tailFin(-3.8, 1.2, 1.3, '#3a2030', '#8a4a5a', .4, 4.3),
    ...[-1, 1].map(s => finGeo([[s * 1.6, -.5, -.5], [s * 1.62, -.7, -1], [s * 1.5, -.9, -1.4]], [[s * 2.5, -1.1, -1.2], [s * 2.5, -1.4, -1.9], [s * 1.9, -1.5, -2.2]], '#3a2030', '#8a4a5a', .4, 4.3)),
    ...Array.from({ length: 7 }, (_, i) => dyed(new THREE.ConeGeometry(.06, .5 + (i % 3) * .2, 5).rotateX(-.8).translate(Math.sin(i * 2.1) * .3, 1.82 - i * .11, -.6 - i * .32), '#8a5a60'))
  ])), m), red = lkMat('agLuR', () => new THREE.MeshStandardMaterial({ color: '#4a0a18', roughness: .5, side: THREE.BackSide, emissive: '#50081a', emissiveIntensity: .7 })), throat = new THREE.Mesh(lkGeo('agLuT', () => new THREE.SphereGeometry(1.55, 24, 16)), red);
  throat.position.z = -.4;
  const jaw = up => { const J = new THREE.Group(), edge = a => [Math.sin(a * 1.5) * 1.5, .1 + Math.cos(a * 1.5) * 1.35]; J.position.z = .3; const q = new THREE.Mesh(lkGeo('agLuJ' + up, () => mergeGeometries([
    fishLoft(up ? [[1.55, .4, .18, .02], [1.3, .95, .55, .02], [.75, 1.38, 1.05, .02], [-.05, 1.64, 1.5, .02]] : [[1.75, .4, .16, 0], [1.5, .98, .42, 0], [.8, 1.42, .85, 0], [-.05, 1.62, 1.48, 0]], (t, u, s) => skin(t * .3, u, s), { half: up ? 1 : -1, stiff: 1, n: 18, m: 22 }),
    ...toothRow(13, edge, up ? .05 : -.05, !up, up ? .95 : 1.15, '#e8f4e6', .5), ...(up ? eyesOn(1.05, .85, .72, .17, '#d8fff2') : [])])), m); J.add(q); g.add(J); return J; };
  const U = jaw(true), D = jaw(false), stalk = new THREE.Mesh(lkGeo('agLuS', () => curveTube([[0, 1.4, .3], [0, 2.7, .7], [0, 3.5, 2], [0, 3.35, 3.4], [0, 2.7, 4.1]], .09, .03, 34, 7)), lkMat('agLuSm', () => new THREE.MeshStandardMaterial({ color: '#4a2a36', roughness: .7 }))), lamp = new THREE.Group(), bulb = new THREE.Mesh(G.sphL, lkMat('agLmp', () => gm('#8ffff0', 6)));
  bulb.scale.setScalar(.24);
  lamp.add(bulb);
  lamp.position.set(0, 2.55, 4.15);
  g.add(body, throat, stalk, lamp);
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
  bulb.castShadow = false;
  return { g, lamp, stalk, open(k) { U.rotation.x = -.75 * k; D.rotation.x = .85 * k; } };
}

// ---- tackle
const hookSteel = () => lkMat('agStl', () => new THREE.MeshStandardMaterial({ color: '#e2ebf2', metalness: .92, roughness: .18, emissive: '#5a7078', emissiveIntensity: .35 }));
// a barbed hook: the point leads along +z, the eye is at the back
const barbGeo = () => lkGeo('agHk', () => welded([curveTube([[0, 0, -.55], [0, 0, -.1], [0, -.02, .16], [0, -.16, .34], [0, -.34, .28], [0, -.38, .08], [0, -.34, -.04]], .034, .022, 40, 9), new THREE.ConeGeometry(.045, .15, 7).rotateX(-Math.PI / 2 - .3).translate(0, -.315, -.09), new THREE.ConeGeometry(.026, .1, 6).rotateX(Math.PI * .72).translate(0, -.29, .05), new THREE.TorusGeometry(.055, .017, 8, 18).rotateY(Math.PI / 2).translate(0, 0, -.6)]));
const sinkerMat = () => lkMat('agSnk', () => new THREE.MeshStandardMaterial({ color: '#ff7a55', roughness: .35, metalness: .3, emissive: '#ff5a34', emissiveIntensity: .7 }));
LOOK.sinker = () => { const a = new THREE.Mesh(barbGeo(), hookSteel()), b = new THREE.Mesh(lkGeo('agSk', () => lathe([[0, -.2], [.07, -.14], [.1, 0], [.06, .13], [0, .2]], 16).rotateX(Math.PI / 2)), sinkerMat()); a.scale.setScalar(.85); a.position.z = .2; a.castShadow = true; b.position.z = -.42; return inGroup([0, 0, 8], a, b); };
LOOK.greathook = () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = new THREE.Mesh(barbGeo(), hookSteel()); a.rotation.z = i * 2.094; a.castShadow = true; g.add(a); } g.scale.setScalar(1.35); return inGroup([0, 0, 13], g); };
LOOK.bait = () => { const t = new THREE.Mesh(lkGeo('agTin', () => welded([new THREE.CylinderGeometry(.19, .19, .28, 22), new THREE.TorusGeometry(.19, .018, 7, 26).rotateX(Math.PI / 2).translate(0, .14, 0), new THREE.TorusGeometry(.19, .018, 7, 26).rotateX(Math.PI / 2).translate(0, -.14, 0)])), hookSteel()), w = new THREE.Mesh(lkGeo('agWrm', () => welded([0, 1, 2, 3, 4].map(i => curveTube([[Math.cos(i * 1.26) * .08, .08, Math.sin(i * 1.26) * .08], [Math.cos(i * 1.26) * .16, .24, Math.sin(i * 1.26) * .12], [Math.cos(i * 1.26 + .8) * .24, .3, Math.sin(i * 1.26 + .8) * .24], [Math.cos(i * 1.26 + 1) * .29, .2, Math.sin(i * 1.26 + 1) * .29]], .034, .02, 14, 7)))), lkMat('agWm', () => new THREE.MeshPhysicalMaterial({ color: '#e8708a', roughness: .25, clearcoat: 1, emissive: '#7a1a34', emissiveIntensity: .5 }))); t.castShadow = true; return inGroup([5, 3, 0], t, w); };
LOOK.netball = () => { const L = []; for (let i = 0; i < 4; i++) L.push(new THREE.TorusGeometry(.26, .022, 6, 24).rotateY(i * .785)); for (let i = 0; i < 7; i++) L.push(new THREE.SphereGeometry(.06, 8, 6).translate(Math.cos(i * 2.4) * .27, Math.sin(i * 1.7) * .2, Math.sin(i * 2.4) * .27)); const o = new THREE.Mesh(lkGeo('agNb', () => welded(L)), lkMat('agRop', () => new THREE.MeshStandardMaterial({ color: '#d8c090', roughness: .9, emissive: '#5a4420', emissiveIntensity: .4 }))); o.castShadow = true; return inGroup([6, 4, 0], o); };
LOOK.swordfish = () => { const o = new THREE.Mesh(swordfishGeo(), fishMat('swf', { sway: .3, beat: 24, metal: .35 })); o.scale.setScalar(1.25); o.position.z = -.6; o.castShadow = true; return inGroup(null, o); };
LOOK.menukoi = () => { const i = LOOK.menukoi.n = (LOOK.menukoi.n || 0) + 1, o = new THREE.Mesh(koiGeo(), fishMat('koi', { em: '#5a2408', ei: .35 })); o.scale.setScalar(.15 + (i % 3) * .025); o.rotation.y = Math.PI; o.castShadow = true; return inGroup(null, o); };
// the net itself: knots and cord, seen through
const netTex = () => lkMat('agNt', () => { const t = cvTex(128, 128, g => { g.clearRect(0, 0, 128, 128); g.lineCap = 'round'; for (const [c, w] of [['#3a2c18', 10], ['#e8d4a4', 6]]) { g.strokeStyle = c; g.lineWidth = w; for (let i = -2; i < 5; i++) { g.beginPath(); g.moveTo(i * 64 - 64, -8); g.lineTo(i * 64 + 72, 128); g.moveTo(i * 64 + 64, -8); g.lineTo(i * 64 - 72, 128); g.stroke(); } } g.fillStyle = '#fff0c8'; for (const [x, y] of [[0, 0], [128, 0], [0, 128], [128, 128], [64, 0], [64, 128], [0, 64], [128, 64], [32, 64], [96, 64], [32, 0], [96, 0]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });
const netMat = () => { const m = new THREE.MeshStandardMaterial({ map: netTex(), alphaTest: .4, side: THREE.DoubleSide, roughness: .9, emissive: '#ffb48a', emissiveMap: netTex(), emissiveIntensity: .3 }); m.own = true; return m; };
