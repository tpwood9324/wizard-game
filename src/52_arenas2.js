// ============================================================ ARENAS, PART TWO
// two for Capture the Flag, two for Kill Confirmed; every arena can be used in every mode
Object.assign(MAPS, {
  keeps: { name: 'Twin Keeps', made: 'ctf', ext: 50, sky: { top: '#2468b8', mid: '#7db4dc', low: '#dcebec', sun: '#fff0d2', sunI: 4.6, dir: [.55, .62, .42], amb: .95, fog: '#b4cddb', cloud: '#ffffff', cloudD: '#8fa9c2', stars: 0 }, stone: '#cfc9b4', block: '#c4bda8', rock: '#97927e', marble: '#ebe6d6', snow: 0, moss: '#5f8a2c', exp: .84, weather: 'motes', island: false },
  basilica: { name: 'Drowned Basilica', made: 'ctf', ext: 48, sky: { top: '#10272f', mid: '#2f6468', low: '#8fb8a4', sun: '#d6f0d8', sunI: 3.3, dir: [-.45, .7, -.3], amb: 1, fog: '#6f9793', cloud: '#a9cfc0', cloudD: '#234a50', stars: 0 }, stone: '#bdc2ba', block: '#b0b3a9', rock: '#6f827c', marble: '#e6e8df', snow: 0, moss: '#4d6b45', exp: 1.5, weather: 'rain', island: false },
  foundry: { name: 'Ember Foundry', made: 'kc', ext: 42, sky: { top: '#1a0d12', mid: '#6a1f16', low: '#c8501f', sun: '#ffd9bd', sunI: 4.2, dir: [.35, .7, -.55], amb: .55, env: .42, fog: '#4a2420', cloud: '#c8583a', cloudD: '#2c1216', stars: 0 }, sea: 'lava', stone: '#a39a98', block: '#95857f', rock: '#5d4a48', marble: '#b7a298', snow: 0, moss: '#4a3a2c', exp: 1.22, weather: 'ember' },
  gardens: { name: 'Moonlit Gardens', made: 'kc', ext: 44, sky: { top: '#1c1546', mid: '#7a4a8c', low: '#f0a5b4', sun: '#eedcff', sunI: 3.8, dir: [-.5, .6, .45], amb: .9, fog: '#8a6a98', cloud: '#f2bfd0', cloudD: '#5a3a78', stars: 1, noAurora: 1 }, stone: '#cfc8cf', block: '#c0b4bf', rock: '#8a7a92', marble: '#f0e4f0', snow: 0, moss: '#5c8a4a', exp: 1.08, weather: 'petals', island: false }
});
const ARENAS = {};
// a floor slab (the only kind of ground that pits can be torn in) and the rock that hangs beneath it
const slab = (K, x, z, w, d) => { K.box(x, -3, z, w, 3, d, 0, 'stone'); W.cols[W.cols.length - 1].floor = true; };
const underside = (K, x, z, w, d, h) => { const g = new THREE.CylinderGeometry(1, .2, h, 56, 12, true), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), r = Math.hypot(p.getX(i), p.getZ(i)), t = .5 - p.getY(i) / h, sq = lerp(1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), 1, Math.min(1, t * 1.600)), k = r * sq * (1 + (t > .02 ? .1 * Math.sin(a * 6 + t * 9) + .08 * Math.sin(a * 13 - t * 14) : 0)); p.setX(i, Math.cos(a) * k * w / 2); p.setZ(i, Math.sin(a) * k * d / 2); if (t > .1) p.setY(i, p.getY(i) - 3 * Math.abs(Math.sin(a * 5))); u.setXY(i, u.getX(i) * 22, u.getY(i) * 4); } g.computeVertexNormals(); K.put('rock', g, x, -2.900 - h / 2, z); };
// a permanent pit, and a vent that throws anyone upward
const fixedPit = (x, z, r) => { W.pits.push({ x, z, r }); const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r * .92, 3.300, 40, 3, true), Object.assign(weathered(pbr('rock', '#8a5a48'), .2), { side: THREE.BackSide })); o.position.set(x, -1.660, z); W.root.add(o); const dark = voidPit(.92, true); dark.scale.set(r, 3.3, r); dark.position.set(x, 0, z); W.root.add(dark); const t = new THREE.Mesh(new THREE.TorusGeometry(r + .12, .16, 8, 48).rotateX(Math.PI / 2), pbr('metal', '#b0733a')); t.position.set(x, .05, z); t.receiveShadow = true; W.root.add(t); };
// Jump pads are always this green, and no hazard is. The arrows on one point to where it can take you
const PAD_C = '#2fffb0', PAD_L = [.18, 1, .6];
let padTex = null;
const vent = (x, y, z, up) => {
  if (!padTex) padTex = cvTex(128, 128, g => { g.fillStyle = '#06251c'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#ffffff'; g.lineWidth = 15; g.lineJoin = 'miter'; for (const q of [54, 92]) { g.beginPath(); g.moveTo(34, q); g.lineTo(64, q - 30); g.lineTo(94, q); g.stroke(); } });
  const a = new THREE.Mesh(new THREE.CylinderGeometry(1.050, 1.200, .16, 24), pbr('metal', '#8fa39c')), b = new THREE.Mesh(new THREE.CircleGeometry(.85, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: padTex, color: new THREE.Color(PAD_C).multiplyScalar(1.7) })), c = new THREE.Mesh(new THREE.TorusGeometry(.95, .07, 8, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(PAD_C).multiplyScalar(1.7) }));
  a.position.set(x, y + .06, z); b.position.set(x, y + .15, z); c.position.set(x, y + .15, z); a.receiveShadow = true; W.root.add(a, b, c); W.pads.push({ p: v3(x, y, z), up, face: b });
};
// turns each pad's arrows toward the nearest ground it can reach
function aimPads() { for (const d of W.pads) { if (d.aim) { d.face.rotation.y = Math.atan2(d.aim.x, d.aim.z) + Math.PI; continue; } let b = null, bd = 1e9; for (const n of W.nodes) { const q = Math.hypot(n.x - d.p.x, n.z - d.p.z); if (q > .8 && q < bd && n.y > d.p.y + 1.8 && n.y < d.p.y + d.up * d.up / 46 - .4) { bd = q; b = n; } } if (b) d.face.rotation.y = Math.atan2(b.x - d.p.x, b.z - d.p.z) + Math.PI; } }
// a tall falling sheet of water or lava for scenery
function fallSheet(x, y, z, w, h, yaw, lava) { const m = new THREE.ShaderMaterial({ transparent: !lava, depthWrite: !!lava, side: THREE.DoubleSide, uniforms: { nz: NZ, t: WIND, A: { value: new V3(w * .25, h * .1, lava ? .35 : 1.300) } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float t;uniform vec3 A;${RNOISE}void main(){vec2 q=u*A.xy+vec2(0.,t*A.z);float n=fbm(q*vec2(2.4,.7),999.),k=fbm(q*vec2(6.,1.3)+3.,999.);float e=smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x);${lava ? 'if(n*.6+k*.4+e<.72)discard;vec3 c=mix(vec3(.12,.02,.01),vec3(2.,.45,.05),smoothstep(.35,.62,n*.6+k*.4));gl_FragColor=vec4(c,1.);' : 'float f=smoothstep(.42,.66,n*.6+k*.4);gl_FragColor=vec4(mix(vec3(.1,.3,.36),vec3(.82,.94,.97),f),(.35+.5*f)*e*smoothstep(0.,.35,u.y));'}}` }); const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y - h / 2, z); o.rotation.y = yaw; o.renderOrder = 3; W.root.add(o); }

// ---- CTF: two castles on facing cliffs, joined by three bridges over open air
ARENAS.keeps = K => {
  const { box, cyl, column, stairs, pack, brazier, banner, rubble, trim, mirror } = K; W.fallR = 46; W.pv = v3(0, 0, 23);
  slab(K, 0, 0, 6, 18.4); cyl(0, 0, 0, 1.700, .4, 'marble'); pack(0, .4, 0, 'surge');
  mirror(s => { // side bridges, arched by steps, and stepping stones for the brave
    box(s * 15, .6, 0, 3.400, .6, 8, 0, 'marble'); box(s * 15, .2, 5, 3.400, .6, 2.600, 0, 'marble'); box(s * 15, .2, -5, 3.400, .6, 2.600, 0, 'marble'); box(s * 15, -.2, 7.600, 3.400, .6, 3.400, 0, 'marble'); box(s * 15, -.2, -7.600, 3.400, .6, 3.400, 0, 'marble'); pack(s * 15, 1.2, 0); cyl(s * 7.700, -1.600, 0, 1.900, 1.600, 'rock', { r1: 1.2, seg: 9 });
  });
  mirror(m => {
    const back = m > 0 ? 0 : Math.PI, fwd = m > 0 ? Math.PI : 0; slab(K, 0, m * 26.500, 40, 35); underside(K, 0, m * 26.500, 39, 34, 24);
    for (const s of [-1, 1]) {
      box(s * 5.750, 0, m * 30, 5.500, 4, 2.400, 0, 'block'); box(s * 14.750, 0, m * 30, 4.500, 4, 2.400, 0, 'block'); box(s * 10.500, 3.600, m * 30, 4.200, .4, 2.400, 0, 'marble'); trim(s * 5.750, 4, m * 30, 5.500, 2.400); trim(s * 14.750, 4, m * 30, 4.500, 2.400);
      for (let i = 0; i < 6; i++) box(s * (3.700 + i * 2.500), 4, m * 29.050, 1.300, .95, .5, 0, 'block');
      stairs(s * 14.750, 0, m * 38.200, fwd, 2.600, 10); box(s * 19.400, 0, m * 37, 1.2, 3.600, 12, 0, 'block'); cyl(s * 18.600, 0, m * 30, 1.750, 6.600, 'block', { seg: 28 }); cyl(s * 18.600, 6.600, m * 30, 2.050, .5, 'marble', { seg: 28 }); const cone = new THREE.ConeGeometry(2.200, 3, 28); K.put('metal', cone, s * 18.600, 8.600, m * 30); coneCols(s * 18.600, 7.1, m * 30, 2.2, 3);
      box(s * 9, 0, m * 41, 9, 1.600, 3.600, 0, 'block'); stairs(s * 9, 0, m * 36.400, back, 5, 4); for (const x of [6.500, 9, 11.500]) W.spawns[m > 0 ? 0 : 1].push(v3(s * x, 1.600, m * 41));
      banner(s * 5.750, 3.700, m * 28.700, fwd, m > 0 ? 0 : 1, 3.200); brazier(s * 4.200, 0, m * 27.300);
    }
    box(0, 0, m * 43.300, 40, 5.600, 1.2, 0, 'block'); trim(0, 5.600, m * 43.300, 40, 1.2); banner(0, 5.400, m * 42.600, fwd, m > 0 ? 0 : 1, 4.600);
    cyl(0, 0, m * 37.500, 3.200, .4, 'marble'); cyl(0, .4, m * 37.500, 2.300, .4, 'marble'); W.bases[m > 0 ? 0 : 1] = v3(0, .8, m * 37.500);
    // the field in front of each keep
    box(m * 12, 0, m * 18.500, 6, 2.400, 6, 0, 'block'); trim(m * 12, 2.400, m * 18.500, 6, 6); stairs(m * 12, 0, m * 25.700, fwd, 4, 6); box(m * 12, 2.400, m * 16, 5, 1.100, .7, 0, 'marble'); column(m * 14.200, 2.400, m * 20.600, 4, true); pack(m * 11.500, 2.400, m * 18.800);
    box(-m * 11, 0, m * 17, 1.400, 2.800, 7, .15, 'block'); box(-m * 6, 0, m * 21.500, 4.500, 1.250, 1.400, .4, 'marble'); box(m * 4.800, 0, m * 15, 3.600, 1.300, 1.300, -.3, 'marble'); box(-m * 4.200, 0, m * 13, 1.300, 2.600, 3.200, 0, 'block'); column(-m * 16.500, 0, m * 12, 6, false); column(m * 18, 0, m * 12, 3.200, true); column(-m * 17, 0, m * 24, 5, false); pack(-m * 14.500, 0, m * 21.500); rubble(m * 7, 0, m * 21, 12, 4); rubble(-m * 13, 0, m * 14, 9, 4);
    for (let i = 0; i < 6; i++) { if (i === 2 || i === 4) continue; for (const s of [-1, 1]) box(s * 19.600, 0, m * (11 + i * 3.200), .7, i % 2 ? .7 : 1.250, 3, 0, 'block'); }
    fallSheet(m * 10, -.4, m * 8.850, 5, 24, 0); fallSheet(-m * 18, -.4, m * 8.850, 3, 24, 0);
  });
};

// ---- CTF: a flooded cathedral open to the storm, with holes where the nave fell in
ARENAS.basilica = K => {
  const { box, cyl, column, stairs, pack, brazier, banner, rubble, trim, mirror } = K; W.fallR = 44; W.pv = v3(0, 0, 16);
  mirror(s => {
    slab(K, s * 11, 0, 14, 84);
    box(s * 15.400, 3.600, 0, 5, .4, 44, 0, 'marble'); for (const z of [-19, -11, 11, 19]) column(s * 13.500, 0, z, 3.100, false); stairs(s * 15.400, 0, 29, Math.PI, 4, 10); stairs(s * 15.400, 0, -29, 0, 4, 10); pack(s * 15.400, 4, 0);
    for (let i = -3; i <= 3; i++) { box(s * 18.700, 0, i * 12, 1.400, 9.500, 2.600, 0, 'block'); K.put('marble', K.boxUV(new THREE.TorusGeometry(4.700, .4, 6, 16, Math.PI).scale(1, .8, 1.500).toNonIndexed()), s * 18.700, 6.200, i * 12 + 6, Math.PI / 2); if (i < 3 && i !== -1) box(s * 18.700, 0, i * 12 + 6, .9, i === 0 ? .7 : 1.300, 9.400, 0, 'block'); }
  });
  slab(K, 0, 0, 8, 8); underside(K, 0, 0, 36, 82, 26); cyl(0, 0, 0, 2.200, .4, 'marble'); pack(0, .4, 0, 'surge');
  for (let i = -3; i <= 3; i++) if (i % 2 === 0 || i === 3) box(0, 9.500, i * 12, 38.800, .9, 1.500, 0, 'block', { ghost: 1 });
  mirror(m => {
    const back = m > 0 ? 0 : Math.PI, fwd = m > 0 ? Math.PI : 0; slab(K, 0, m * 27, 8, 30);
    for (const s of [-1, 1]) { for (const z of [6, 14, 22, 30]) column(s * 6, 0, m * z, z === 14 ? 4 : 8.500, z === 14 && s === m); box(s * 6, 0, m * 18, 1, 2.900, 5, 0, 'block'); box(s * 13, 4, m * 6, .5, 1.150, 6, 0, 'marble'); box(s * 13, 4, m * 17, .5, 1.150, 4, 0, 'marble'); box(s * 12, 0, m * 39.500, 8, 1.200, 4.400, 0, 'block'); stairs(s * 12, 0, m * 35.200, back, 5, 3); for (const x of [9.500, 12, 14.500]) W.spawns[m > 0 ? 0 : 1].push(v3(s * x, 1.2, m * 39.500)); brazier(s * 3.300, 0, m * 31.500); box(s * 10.200, 0, m * 8, 3.200, 1.300, 1.400, s * .2, 'marble'); banner(s * 6, 8, m * 21.200, fwd, m > 0 ? 0 : 1, 4.200); }
    box(m * 6, 0, m * 26, 1, 1.250, 5, 0, 'marble'); box(m * 10.500, 0, m * 16.500, 1.300, 2.700, 4, .2, 'block'); box(-m * 10, 0, m * 24, 3.600, 1.250, 1.400, .3, 'marble'); box(-m * 9.500, 0, m * 14, 2.200, 1.700, 2.200, .5, 'block'); box(m * 9.800, 0, m * 31, 1.200, 2.600, 3.200, -.1, 'block');
    box(0, 0, m * 42.500, 38.800, 9.500, 1.2, 0, 'block'); banner(-3.500, 8.500, m * 41.800, fwd, m > 0 ? 0 : 1, 5); banner(3.500, 8.500, m * 41.800, fwd, m > 0 ? 0 : 1, 5);
    cyl(0, 0, m * 35.500, 3.400, .4, 'marble'); cyl(0, .4, m * 35.500, 2.400, .4, 'marble'); W.bases[m > 0 ? 0 : 1] = v3(0, .8, m * 35.500); pack(-m * 8.500, 0, m * 32.500); pack(m * 8.500, 0, m * 20.500); rubble(m * 2, 0, m * 14, 12, 4); rubble(-m * 11, 0, m * 19, 12, 5);
  });
};

// ---- Kill Confirmed: a tight iron-and-basalt forge on two levels, above a sea of lava
ARENAS.foundry = K => {
  const { box, cyl, column, stairs, pack, brazier, banner, rubble, trim, mirror } = K; W.fallR = 31; W.pv = v3(0, 1.2, 2.300); W.seaY = -17;
  cyl(0, -3, 0, 31, 3, 'stone', { seg: 96 }); W.cols[W.cols.length - 1].floor = true; cyl(0, 0, 0, 5.400, .4, 'marble'); cyl(0, .4, 0, 4.600, .4, 'marble'); cyl(0, .8, 0, 3.800, .4, 'marble'); cyl(0, 1.2, 0, 1.500, .4, 'metal'); pack(0, 1.600, 0, 'surge');
  // the catwalk: a ring you can fight on, under and through
  { const r0 = 10.800, r1 = 14.600, y = 3.200, sh = new THREE.Shape(); sh.absarc(0, 0, r1, 0, Math.PI * 2); const ho = new THREE.Path(); ho.absarc(0, 0, r0, 0, Math.PI * 2, true); sh.holes.push(ho); K.put('marble', K.boxUV(new THREE.ExtrudeGeometry(sh, { depth: .36, bevelEnabled: true, bevelSize: .05, bevelThickness: .04, bevelSegments: 2, curveSegments: 96 }).rotateX(-Math.PI / 2).toNonIndexed()), 0, y - .4, 0); W.cols.push(cylCol(0, y - .4, 0, r1, .4, r0)); for (const r of [r0, r1]) K.put('metal', new THREE.TorusGeometry(r, .09, 8, 96).rotateX(Math.PI / 2), 0, y - .02, 0); }
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; column(Math.sin(a) * 12.700, 0, Math.cos(a) * 12.700, 2.300, false); }
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, d = a + Math.PI / 4, sx = Math.sin(d), sz = Math.cos(d); stairs(Math.sin(a) * 20.100, 0, Math.cos(a) * 20.100, a + Math.PI, 3.600, 8); fixedPit(sx * 21, sz * 21, 2.700); vent(sx * 7.900, 0, sz * 7.900, 13.500);
    box(sx * 11.300, 3.200, sz * 11.300, 4.600, 1.150, .5, d, 'block'); box(Math.sin(d + .42) * 14.200, 3.200, Math.cos(d + .42) * 14.200, 2.600, 1.150, .45, d + .42, 'block');
    for (const [o, r, h, w] of [[.36, 17.600, 2.600, 3.600], [-.36, 17.600, 1.250, 2.600], [.3, 25.500, 1.300, 3], [-.3, 25.500, 2.700, 3.400]]) box(Math.sin(d + o) * r, 0, Math.cos(d + o) * r, w, h, 1.300, d + o, h > 2 ? 'block' : 'marble');
  }
  mirror(m => {
    box(m * 26.300, 0, 0, 5.600, 2, 9, 0, 'block'); trim(m * 26.300, 2, 0, 5.600, 9); stairs(m * 26.300, 0, 8, Math.PI, 4, 5); stairs(m * 26.300, 0, -8, 0, 4, 5); box(m * 24, 2, 0, .6, 1.150, 4, 0, 'marble'); pack(m * 27, 2, 0); pack(m * 12.700, 3.200, 0); pack(m * 5, 0, m * 23.300);
    box(0, 0, m * 27.600, 13, 1.200, 4.600, 0, 'block'); stairs(0, 0, m * 23.200, m > 0 ? 0 : Math.PI, 8, 3); for (let i = 0; i < 6; i++) W.spawns[m > 0 ? 0 : 1].push(v3(-5 + i * 2, 1.2, m * 27.800)); brazier(-7.500, 0, m * 26, 1.2); brazier(7.500, 0, m * 26, 1.2); W.bases[m > 0 ? 0 : 1] = v3(-m * 5.500, 0, m * 22.600);
    fallSheet(m * 44, 26, -m * 14, 7, 50, .6, true); fallSheet(-m * 30, 30, -m * 42, 9, 54, .2, true); fallSheet(m * 12, 34, m * 58, 8, 56, 0, true);
    banner(-7.500, 6.500, m * 30.300, m > 0 ? Math.PI : 0, m > 0 ? 0 : 1, 4.500); banner(7.500, 6.500, m * 30.300, m > 0 ? Math.PI : 0, m > 0 ? 0 : 1, 4.500); box(0, 0, m * 30.300, 17, 3, .9, 0, 'block'); for (const s of [-1, 1]) column(s * 8.500, 0, m * 30, 7, false);
  });
  for (let i = 0; i < 32; i++) { const a = i / 32 * 6.283 + .098; if (i % 4 === 1 || Math.abs(Math.cos(a)) > .92) continue; box(Math.sin(a) * 30.300, 0, Math.cos(a) * 30.300, 5, i % 3 ? 1.250 : .6, .9, a, 'block'); }
};

// ---- Kill Confirmed: terraces, hedges and blossom under a rising moon
ARENAS.gardens = K => {
  const { box, cyl, column, stairs, pack, brazier, banner, trim, mirror } = K; W.fallR = 38; W.pv = v3(-.7, 0, 8.8); slab(K, 0, 0, 54, 54); underside(K, 0, 0, 53, 53, 24);
  cyl(0, 0, 0, 5.200, .45, 'marble'); cyl(0, .45, 0, 1.700, .5, 'marble'); pack(0, .95, 0, 'surge'); W.anim.push(['pool', 0, .47, 0, 5]);
  const hedges = [], trees = []; const hedge = (x, z, w, d, h) => { box(x, 0, z, w, h, d, 0, 'hedge'); hedges.push([x, z, w, d, h]); }; const tree = (x, z, s) => { trees.push([x, 0, z, s]); W.cols.push(cylCol(x, 0, z, .42 * s, 3.200 * s)); };
  mirror(m => {
    for (const s of [-1, 1]) { // corner pavilions
      const x = s * 18.500, z = m * 18.500; box(x, 0, z, 9, 3.200, 9, 0, 'block'); trim(x, 3.200, z, 9, 9); stairs(s * 8.400, 0, z, s > 0 ? Math.PI / 2 : -Math.PI / 2, 4, 8); for (const a of [-1, 1]) for (const b of [-1, 1]) column(x + a * 3.800, 3.200, z + b * 3.800, 3.600, false); box(x, 7.300, z, 10, .5, 10, 0, 'marble'); K.put('metal', K.boxUV(new THREE.ConeGeometry(6.600, 2.600, 4, 1).rotateY(Math.PI / 4).toNonIndexed()), x, 9.100, z); pyramidCols(x, 7.8, z, 6.6, 2.6); box(x + s * 0, 3.200, z - m * 0 + m * 3.900, 4.600, 1.050, .5, 0, 'marble'); }
    box(m * 18.500, 2.800, 0, 3.200, .4, 28, 0, 'marble'); for (const z of [-7, 7]) column(m * 18.500, 0, z, 2.300, false); box(m * 17.150, 3.200, m * 4, .4, 1, 5, 0, 'marble'); box(m * 19.850, 3.200, -m * 4, .4, 1, 5, 0, 'marble'); pack(m * 18.500, 3.200, 0); pack(m * 18.500, 3.200, m * 18.500); pack(-m * 12, 0, m * 8.500);
    hedge(m * 9, m * 6.500, 7, 1.400, 2.500); hedge(-m * 7.500, m * 9.500, 1.400, 6, 2.500); hedge(m * 13, m * 1.500, 1.400, 5, 1.300); hedge(-m * 11.500, m * 3.500, 5, 1.400, 2.500); hedge(m * 4, m * 13.500, 1.400, 5, 2.500); hedge(-m * 2.500, m * 17.500, 5.500, 1.400, 1.300); hedge(m * 23, m * 8, 1.400, 6, 2.500); hedge(0, m * 26.300, 24, 1.200, 3);
    tree(m * 7, m * 22.500, 1.150); tree(-m * 7.500, m * 23.500, 1); tree(m * 23.500, -m * 5.500, 1.100); tree(-m * 13.500, m * 12, .9); tree(m * 11, m * 10.500, 1);
    for (let i = 0; i < 6; i++) W.spawns[m > 0 ? 0 : 1].push(v3(-5 + i * 2, 0, m * 24.600)); W.bases[m > 0 ? 0 : 1] = v3(0, 0, m * 20.800); brazier(-3.500, 0, m * 21.500); brazier(3.500, 0, m * 21.500);
    for (let i = 0; i < 12; i++) { const q = -24.500 + i * 4.450; if (i % 4 !== 1) box(m * 26.600, 0, q, .55, .95, 4, 0, 'marble'); if (Math.abs(q) > 13 && i % 5 !== 2) box(q, 0, m * 26.600, 4, .95, .55, 0, 'marble'); }
  });
  plantLife(hedges, trees, { bark: '#6a4a52', glow: '#5a1f3a', glowI: .35, petals: true, leaf: (c, r) => c.setHSL(.92 + r() * .05, .6, .62 + r() * .22) });
};

// hedge leaves and tree crowns, shared by the green arenas
function plantLife(hedges, trees, o) {
  // leaves over every hedge, and blossom on the trees
  const R = seeded(19), n = [2200, 6500, 13000, 18000][Q], im = new THREE.InstancedMesh(hedgeLeafGeo(.25), thin(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, vertexColors: true, roughness: .55, envMapIntensity: .35 }), [.7, 1, .3], 'leaf'), n), e = new THREE.Euler(), c = new THREE.Color(), area = hedges.map(([, , w, d, h]) => 2 * (w + d) * h + w * d), tot = area.reduce((a, b) => a + b, 0); let k = 0;
  hedges.forEach(([x, z, w, d, h], i) => { const q = Math.floor(n * area[i] / tot); for (let j = 0; j < q && k < n; j++) { const f = R() * area[i]; let px, py, pz; if (f < w * d) { px = (R() - .5) * w; pz = (R() - .5) * d; py = h + .04; } else if (R() < w / (w + d)) { px = (R() - .5) * w; pz = (R() < .5 ? -.5 : .5) * d * 1.040; py = R() * h; } else { pz = (R() - .5) * d; px = (R() < .5 ? -.5 : .5) * w * 1.040; py = R() * h; } e.set(R() * 6, R() * 6, R() * 6); im.setMatrixAt(k, _m.compose(_a.set(x + px, py, z + pz), _q.setFromEuler(e), _s.setScalar(.8 + R() * .8))); im.setColorAt(k++, R() < .05 && o.petals ? c.set('#ffd3e6') : c.setHSL(.26 + R() * .07, .55, .16 + R() * .17)); } }); im.count = k; im.castShadow = false; im.receiveShadow = true; W.root.add(im);
  if (!trees.length) return; const bark = pbr('bark', new THREE.Color(o.bark).multiplyScalar(1.5)), petal = thin(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, vertexColors: true, roughness: .7, emissive: o.glow, emissiveIntensity: o.glowI }), [1, .7, .75], 'leaf'), per = [90, 170, 300, 420][Q], P2 = new THREE.InstancedMesh(o.petals ? blossomGeo(.2) : hedgeLeafGeo(.46), petal, trees.length * per); k = 0; const tg = [];
  trees.forEach(([x, y, z, s], i) => { const g = mergeGeometries([curveTube([[0, -.2, 0], [.2, .9, .1], [-.1, 1.900, .05], [.15, 3, 0]], .36, .15, 18, 8), curveTube([[0, 1.700, 0], [.8, 2.500, .3], [1.500, 3.100, .2]], .16, .05, 12, 6), curveTube([[0, 2, 0], [-.7, 2.800, -.5], [-1.300, 3.500, -.6]], .15, .05, 12, 6), curveTube([[0, 2.300, 0], [.1, 3, .8], [-.2, 3.600, 1.300]], .12, .04, 12, 6)]); g.scale(s, s, s); g.rotateY(i * 2.100); g.translate(x, y, z); tg.push(g); for (let j = 0; j < per; j++) { const b = [[.15, 3.700, 0, 1.300], [1.500, 3.400, .2, 1.100], [-1.300, 3.800, -.6, 1.100], [-.2, 3.900, 1.300, 1]][j % 4], a = R() * 6.283, v = R() * 2 - 1, r = b[3] * Math.cbrt(R()), q = Math.sqrt(1 - v * v); _a.set(b[0] + Math.cos(a) * q * r, b[1] + v * r * .7, b[2] + Math.sin(a) * q * r).applyAxisAngle(_b.set(0, 1, 0), i * 2.100).multiplyScalar(s); e.set(R() * 6, R() * 6, R() * 6); P2.setMatrixAt(k, _m.compose(_a.add(_c.set(x, y, z)), _q.setFromEuler(e), _s.setScalar(.8 + R() * .8))); P2.setColorAt(k++, o.leaf(c, R)); } });
  const tm = new THREE.Mesh(mergeGeometries(tg), bark); tm.castShadow = tm.receiveShadow = P2.castShadow = true; W.root.add(stillShadow(tm), stillShadow(P2));
}
