// ============================================================ LOOKS OF THEIR OWN
// Everything here is only for the eye. It gives spells that used to share one effect with the rest of their class a mark of their own:
// a drawn sign, a handful of pieces that fly off, or both. None of it touches damage.

// ---- signs drawn in light. Each is drawn once, in white, on a 256 pixel square with 0,0 in the middle, and coloured when it is used
const line = (g, pts, close) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); g.stroke(); };
const disc = (g, x, y, r, full) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (full) g.fill(); else g.stroke(); };
const turns = (g, n, f) => { for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * 6.2832); f(i); g.restore(); } };
const MARKS = {
  flake: g => turns(g, 6, () => { line(g, [[0, 0], [0, -112]]); line(g, [[-30, -96], [0, -66], [30, -96]]); line(g, [[-22, -58], [0, -36], [22, -58]]); }),
  cutdisc: g => { g.lineWidth = 7; disc(g, 0, 0, 84); g.lineWidth = 16; line(g, [[-122, 26], [122, -26]]); },
  skull: g => { g.beginPath(); g.arc(0, -22, 74, 2.5, 6.9); g.lineTo(38, 78); g.lineTo(-38, 78); g.closePath(); g.stroke(); disc(g, -30, -14, 19, 1); disc(g, 30, -14, 19, 1); line(g, [[0, 14], [-9, 34], [9, 34]], 1); for (const x of [-18, 0, 18]) line(g, [[x, 52], [x, 78]]); },
  chain: g => turns(g, 8, i => { g.beginPath(); g.ellipse(0, -90, i % 2 ? 34 : 34, i % 2 ? 9 : 19, 0, 0, 7); g.stroke(); }),
  fly: g => { for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 46, -26, 52, 20, s * -.5, 0, 7); g.stroke(); for (const y of [12, 34, 56]) line(g, [[0, y], [s * 44, y + 14]]); } g.beginPath(); g.ellipse(0, 20, 17, 50, 0, 0, 7); g.fill(); },
  eye: g => { g.beginPath(); g.moveTo(-116, 0); g.quadraticCurveTo(0, -96, 116, 0); g.quadraticCurveTo(0, 96, -116, 0); g.stroke(); disc(g, 0, 0, 40); g.beginPath(); g.ellipse(0, 0, 10, 34, 0, 0, 7); g.fill(); },
  shuteye: g => { g.beginPath(); g.moveTo(-112, -14); g.quadraticCurveTo(0, 76, 112, -14); g.stroke(); for (const x of [-76, -40, 0, 40, 76]) { const y = 34 - Math.abs(x) * .42; line(g, [[x, y], [x * 1.3, y + 40]]); } },
  crown: g => { line(g, [[-100, 62], [-100, -44], [-52, 6], [0, -84], [52, 6], [100, -44], [100, 62]], 1); for (const [x, y] of [[-100, -60], [0, -102], [100, -60]]) disc(g, x, y, 10, 1); },
  sun: g => { disc(g, 0, 0, 46); turns(g, 12, i => line(g, [[0, -60], [0, i % 2 ? -92 : -120]])); },
  cross: g => { g.lineWidth = 15; line(g, [[0, -122], [0, 122]]); line(g, [[-122, 0], [122, 0]]); g.lineWidth = 6; line(g, [[-54, -54], [54, 54]]); line(g, [[54, -54], [-54, 54]]); },
  hammer: g => { g.lineWidth = 9; g.strokeRect(-74, -96, 148, 66); g.lineWidth = 20; line(g, [[0, -30], [0, 112]]); },
  wings: g => { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(s * 8, 26 - i * 6); g.quadraticCurveTo(s * (60 + i * 8), 40 - i * 34, s * (116 - i * 6), 34 - i * 34); g.stroke(); } },
  halo: g => { g.lineWidth = 11; disc(g, 0, 0, 86); g.lineWidth = 5; turns(g, 16, () => line(g, [[0, -98], [0, -118]])); },
  slash: g => { g.beginPath(); g.moveTo(-120, 66); g.quadraticCurveTo(0, -20, 120, -66); g.quadraticCurveTo(14, 12, -120, 66); g.fill(); },
  xcut: g => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-108 * s, -108); g.quadraticCurveTo(10 * s, -8, 108 * s, 108); g.quadraticCurveTo(-10 * s, 8, -108 * s, -108); g.fill(); } },
  moon: g => { g.beginPath(); g.arc(0, 0, 104, .6, 5.7); g.arc(44, 0, 74, 5.35, .93, true); g.closePath(); g.fill(); },
  gear: g => { disc(g, 0, 0, 30); disc(g, 0, 0, 76); g.lineWidth = 22; turns(g, 10, () => line(g, [[0, -80], [0, -108]])); },
  heart: g => { g.lineWidth = 12; g.beginPath(); g.moveTo(0, 96); g.bezierCurveTo(-150, -8, -84, -124, 0, -50); g.bezierCurveTo(84, -124, 150, -8, 0, 96); g.stroke(); },
  ripple: g => { for (const [r, w] of [[34, 5], [66, 7], [104, 10]]) { g.lineWidth = w; disc(g, 0, 0, r); } },
  glass: g => { g.lineWidth = 9; line(g, [[-62, -100], [62, -100], [8, 0], [62, 100], [-62, 100], [-8, 0]], 1); g.beginPath(); g.moveTo(-48, 94); g.lineTo(48, 94); g.lineTo(0, 44); g.fill(); },
  splat: g => { turns(g, 9, i => { g.beginPath(); g.ellipse(0, -40 - i * 23 % 34, 17, 46 + i * 23 % 34, 0, 0, 7); g.fill(); }); for (let i = 0; i < 8; i++) disc(g, Math.cos(i * 2.4) * 104, Math.sin(i * 2.4) * 104, 5 + i % 3 * 4, 1); },
  bolt: g => { g.beginPath(); [[24, -120], [-54, 14], [-4, 14], [-26, 120], [58, -24], [8, -24]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); },
  fangs: g => { for (const s of [-1, 1]) for (const y of [-1, 1]) { g.beginPath(); g.moveTo(s * 62, y * 108); g.quadraticCurveTo(s * 44, y * 40, s * 26, y * 8); g.quadraticCurveTo(s * 20, y * 60, s * 26, y * 108); g.fill(); } },
  aim: g => { disc(g, 0, 0, 78); turns(g, 4, () => line(g, [[0, -46], [0, -122]])); disc(g, 0, 0, 7, 1); },
  star: g => { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * .3927, r = i % 2 ? 26 : i % 4 ? 74 : 120; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } g.fill(); },
  loop: g => { g.lineWidth = 10; disc(g, 0, 0, 82); g.lineWidth = 3; turns(g, 26, () => line(g, [[-6, -90], [6, -74]])); line(g, [[82, 0], [124, 30]]); },
  crack: g => { turns(g, 7, i => line(g, [[0, -8], [i % 2 ? 14 : -12, -44], [i % 2 ? -6 : 12, -78], [4, -104 - i % 3 * 9]])); },
  knuckles: g => { g.lineWidth = 11; for (const x of [-60, -20, 20, 60]) { g.beginPath(); g.ellipse(x, -4, 17, 34, 0, 0, 7); g.stroke(); } },
  claws: g => { for (const x of [-66, -22, 22, 66]) { g.beginPath(); g.moveTo(x + 24, -112); g.quadraticCurveTo(x + 6, 0, x - 30, 112); g.quadraticCurveTo(x - 14, 0, x + 24, -112); g.fill(); } },
  door: g => { g.beginPath(); g.ellipse(0, 0, 58, 114, 0, 0, 7); g.stroke(); g.lineWidth = 3; for (const k of [.72, .44, .2]) { g.beginPath(); g.ellipse(0, 0, 58 * k, 114 * k, k, 0, 7); g.stroke(); } },
  suit: g => { g.beginPath(); g.moveTo(0, -112); g.bezierCurveTo(30, -60, 104, -26, 88, 30); g.bezierCurveTo(74, 74, 24, 62, 12, 40); g.lineTo(32, 108); g.lineTo(-32, 108); g.lineTo(-12, 40); g.bezierCurveTo(-24, 62, -74, 74, -88, 30); g.bezierCurveTo(-104, -26, -30, -60, 0, -112); g.fill(); },
  spiral: g => { g.beginPath(); for (let i = 0; i < 90; i++) { const a = i * .21, r = 6 + i * 1.25; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); },
  target2: g => { g.lineWidth = 8; for (const x of [-42, 42]) { disc(g, x, 0, 60); disc(g, x, 0, 12, 1); } },
  cube: g => { line(g, [[0, -100], [86, -50], [86, 50], [0, 100], [-86, 50], [-86, -50]], 1); line(g, [[-86, -50], [0, 0], [86, -50]]); line(g, [[0, 0], [0, 100]]); },
  fish: g => { g.beginPath(); g.moveTo(-104, 0); g.quadraticCurveTo(-20, -66, 62, 0); g.lineTo(112, -44); g.lineTo(112, 44); g.lineTo(62, 0); g.quadraticCurveTo(-20, 66, -104, 0); g.stroke(); disc(g, -60, -8, 7, 1); },
  thorn: g => turns(g, 5, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(34, -50, 6, -116); g.stroke(); line(g, [[18, -46], [44, -60]]); line(g, [[18, -78], [-10, -90]]); }),
  flower: g => { turns(g, 6, () => { g.beginPath(); g.ellipse(0, -66, 28, 48, 0, 0, 7); g.stroke(); }); disc(g, 0, 0, 18, 1); },
  brass: g => { g.lineWidth = 3; for (let r = 20; r < 118; r += 14) disc(g, 0, 0, r); g.lineWidth = 9; disc(g, 0, 0, 118); }
};
const signMap = k => lkMat('sgn' + k, () => cvTex(256, 256, g => { g.translate(128, 128); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 8; g.lineCap = g.lineJoin = 'round'; MARKS[k](g); }));
const _mkZ = new THREE.Quaternion(), _mkA = v3(0, 0, 1);
// shows a sign at p. flat: lies on the floor. grow: how much larger it is at the end. spin: turns a second. roll: its first angle. rise: metres it climbs. on: moves with somebody
function sign(p, k, col, size, dur, o = {}) {
  if (DRY.on && !o.warm) return null;
  const m = new THREE.MeshBasicMaterial({ map: signMap(k), color: new THREE.Color(col).multiplyScalar(o.hdr || 2.4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), q = new THREE.Mesh(o.flat ? G.plane : lkGeo('sgnP', () => new THREE.PlaneGeometry(2, 2)), m), at = p.clone(), roll = o.roll ?? rnd(-.4, .4);
  m.own = true;
  q.renderOrder = o.flat ? 11 : 16;
  return addLive(q, dur, k2 => {
    const s = size * (1 + (o.grow ?? .35) * easeOut(k2)) * Math.min(1, .35 + k2 * dur * 9);
    if (o.on) { at.copy(o.on.pos); at.y += o.y || 0; q.visible = !o.on.dead && !seeFp(o.on) && !has(o.on, 'hidden'); }
    q.position.set(at.x, at.y + (o.flat ? .1 : 0) + (o.rise || 0) * k2, at.z);
    if (!o.flat && !o.on) q.visible = camera.position.distanceTo(q.position) > 1.4;   // never right in front of the eyes
    if (o.flat) q.rotation.y = roll + (o.spin || 0) * k2 * dur;
    else q.quaternion.copy(camera.quaternion).multiply(_mkZ.setFromAxisAngle(_mkA, roll + (o.spin || 0) * k2 * dur));
    q.scale.setScalar(Math.max(.001, s));
    m.opacity = Math.min(1, (1 - k2) * (dur > 1 ? dur * 2 : 1.6)) * (o.a ?? 1);
  });
}

// ---- solid pieces that fly off and tumble. One draw for the whole handful
const BIT = {
  bone: [() => fuse([new THREE.CylinderGeometry(.028, .028, .3, 7), ...[[-.03, .15], [.03, .15], [-.03, -.15], [.03, -.15]].map(([x, y]) => new THREE.SphereGeometry(.043, 7, 5).translate(x, y, 0))]), () => new THREE.MeshStandardMaterial({ color: '#e9e2c8', roughness: .55, emissive: '#2a4a30', emissiveIntensity: .4 })],
  ice: [() => new THREE.OctahedronGeometry(.13).scale(.6, 1.5, .6), () => new THREE.MeshStandardMaterial({ color: '#bfeaff', roughness: .08, emissive: '#2a90d0', emissiveIntensity: .7, flatShading: true })],
  stone: [() => new THREE.TetrahedronGeometry(.13).scale(.7, 1.5, .7), () => new THREE.MeshStandardMaterial({ color: '#b59a78', roughness: .95, flatShading: true })],
  thorn: [() => new THREE.ConeGeometry(.035, .32, 5), () => new THREE.MeshStandardMaterial({ color: '#5f7a26', roughness: .7, emissive: '#2a4a08', emissiveIntensity: .5 })],
  petal: [() => new THREE.SphereGeometry(.11, 8, 5).scale(1, .12, .62), () => new THREE.MeshStandardMaterial({ color: '#ff9ac8', roughness: .6, emissive: '#b02a68', emissiveIntensity: .5 })],
  cube: [() => new THREE.BoxGeometry(.13, .13, .13), () => new THREE.MeshStandardMaterial({ color: '#1a0c30', roughness: .25, emissive: '#6a2ae0', emissiveIntensity: .8 })],
  rivet: [() => fuse([new THREE.CylinderGeometry(.026, .026, .15, 8), new THREE.SphereGeometry(.052, 9, 6).scale(1, .7, 1).translate(0, .08, 0)]), () => new THREE.MeshStandardMaterial({ color: '#e0a060', metalness: .9, roughness: .3, emissive: '#7a3408', emissiveIntensity: .5 })],
  shell: [() => new THREE.CylinderGeometry(.05, .055, .22, 10), () => new THREE.MeshStandardMaterial({ color: '#d8a83c', metalness: .95, roughness: .22, emissive: '#6a4004', emissiveIntensity: .4 })],
  glass: [() => new THREE.TetrahedronGeometry(.12).scale(1, 1.3, .16), () => new THREE.MeshStandardMaterial({ color: '#d9ffe8', roughness: .05, metalness: .2, emissive: '#3a9a5a', emissiveIntensity: .45, flatShading: true })],
  pea: [() => new THREE.SphereGeometry(.065, 9, 7), () => new THREE.MeshStandardMaterial({ color: '#7ed03a', roughness: .4, emissive: '#1c5a06', emissiveIntensity: .4 })],
  crumb: [() => new THREE.DodecahedronGeometry(.085), () => new THREE.MeshStandardMaterial({ color: '#d99a4a', roughness: .95, emissive: '#4a2406', emissiveIntensity: .25 })],
  scale: [() => new THREE.CircleGeometry(.1, 9), () => new THREE.MeshStandardMaterial({ color: '#a8dce6', metalness: .7, roughness: .2, emissive: '#1c5a6a', emissiveIntensity: .5, side: THREE.DoubleSide })],
  shard: [() => new THREE.TetrahedronGeometry(.15).scale(.5, 1.5, .5), () => new THREE.MeshStandardMaterial({ color: '#0c0418', roughness: .1, emissive: '#2fe09c', emissiveIntensity: .8, flatShading: true })],
  cup: [() => new THREE.TetrahedronGeometry(.09).scale(1, 1.3, .22), () => new THREE.MeshStandardMaterial({ color: '#fff4e6', roughness: .15, emissive: '#6a4a2a', emissiveIntensity: .25, flatShading: true })],
  goo: [() => new THREE.SphereGeometry(.1, 9, 7), () => new THREE.MeshStandardMaterial({ color: '#ff5fae', roughness: .15, emissive: '#8a1250', emissiveIntensity: .5 })]
};
function bits(p, k, n, spd, o = {}) {
  if (DRY.on && !o.warm) return null;
  n = Math.max(2, Math.round(n * (Q ? 1 : .5)));
  const m = new THREE.InstancedMesh(lkGeo('bit' + k, BIT[k][0]), lkMat('bitM' + k, BIT[k][1]), n), floor = groundAt(p.x, p.z, p.y + .6, .1), dur = o.dur || 1.1, L = [], e = new THREE.Euler();
  m.frustumCulled = false;
  for (let i = 0; i < n; i++) { const a = rnd(6.283), u = rnd(-.3, 1), h = Math.sqrt(1 - u * u), s = spd * rnd(.4, 1); L.push({ x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * h * s, vy: u * s + (o.up ?? 2), vz: Math.sin(a) * h * s, r: rnd(6), w: rnd(-12, 12), k: (o.size || 1) * rnd(.7, 1.3) }); }
  return addLive(m, dur, (k2, dt) => {
    for (let i = 0; i < n; i++) {
      const b = L[i];
      b.vy -= (o.grav ?? 14) * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      b.r += b.w * dt;
      if (b.y < floor + .05 && b.vy < 0 && floor > -5) { b.y = floor + .05; b.vy *= -.3; b.vx *= .6; b.vz *= .6; b.w *= .5; }
      m.setMatrixAt(i, _m.compose(_a.set(b.x, b.y, b.z), _q.setFromEuler(e.set(b.r, b.r * 1.3, b.r * .7)), _s.setScalar(b.k * Math.max(.001, Math.min(1, (1 - k2) * 4)))));
    }
    m.instanceMatrix.needsUpdate = true;
  }, () => m.dispose());
}
const sparks = (p, n, spd, c, c2) => burst(p, n, { spd: [spd * .4, spd], life: [.12, .32], s0: .05, s1: .01, tile: 1, c, c2: c2 || c, hdr: 4, str: .14, drag: 3 });
const puffs = (p, n, spd, c, size = .4, a = .45, add = 0) => burst(p, n, { spd: [spd * .3, spd], life: [.5, 1.1], s0: size, s1: size * 2.8, tile: 2, c, a, add, drag: 2.4, up: .6 });
const drops = (p, n, spd, c, c2, size = .13) => burst(p, n, { spd: [spd * .3, spd], up: 2, life: [.35, .8], s0: size, s1: .03, tile: 14, c, c2: c2 || c, a: .95, add: .25, hdr: 1.4, grav: 13 });

// ============================================================ WHERE A SPELL LANDS. (p: where, s: how strong, big: whether it is a blast)
// ---- Cryomancer
HIT_LOOK.rimedisc = (p, s) => { sign(p, 'cutdisc', '#8fdcff', .75 * s, .3, { spin: 5 }); bits(p, 'ice', 7 * s, 5); sparks(p, 12 * s, 9, EL.ice.l2); };
HIT_LOOK.lance = (p, s) => { sign(p, 'flake', '#aee9ff', 1.05 * s, .45, { spin: 1 }); bits(p, 'ice', 18 * s, 8, { size: 1.3 }); puffs(p, 5 * s, 3, [.6, .85, 1], .5, .3, .3); };
HIT_LOOK.hailburst = (p, s) => { bits(p, 'ice', 3, 4, { size: .55, dur: .7 }); burst(p, 9 * s, { spd: [1, 4], life: [.3, .6], s0: .16, s1: .05, tile: 4, c: [1, 1, 1], hdr: 1.5, grav: 6 }); };
HIT_LOOK.coldsnap = (p, s) => { puffs(p, 22 * s, 6, [.7, .9, 1], .7, .4, .35); };
HIT_LOOK.absolutezero = (p, s) => { puffs(p, 16, 15, [.75, .92, 1], .8, .2, .3); sparks(p, 40, 22, EL.ice.l2); };
// ---- Necromancer
HIT_LOOK.bonespear = (p, s) => { bits(p, 'bone', 9 * s, 6); puffs(p, 5 * s, 2.5, [.75, .74, .62], .3, .4); sparks(p, 8, 8, [1, 1, .8]); };
HIT_LOOK.graveflies = (p, s) => { sign(p, 'fly', '#7dff9a', .4 * s, .4, { roll: rnd(6), grow: .8 }); burst(p, 14 * s, { spd: [1, 5], life: [.4, .9], s0: .06, s1: .04, tile: 10, c: [.02, .05, .02], a: 1, add: 0, spin: 12 }); };
HIT_LOOK.soulchains = (p, s) => { sign(p, 'chain', '#9affc0', .95 * s, .6, { spin: 4, grow: -.45 }); sparks(p, 14 * s, 8, EL.necro.l2, EL.necro.l); };
HIT_LOOK.choir = (p, s) => { sign(p, 'skull', '#8affab', .85 * s, .55, { roll: 0, grow: .7, rise: .5 }); puffs(p, 5 * s, 3, [.02, .09, .05], .5, .6); };
HIT_LOOK.corpseburst = (p, s) => { bits(p, 'bone', 22, 10, { up: 5, size: 1.2 }); drops(p, 40, 11, [.5, .04, .06], [.3, .5, .12], .22); puffs(p, 10, 5, [.16, .05, .05], .9, .5); };
// ---- Geomancer
HIT_LOOK.rockshards = (p, s) => { bits(p, 'stone', 5, 5, { size: .7, dur: .7 }); sparks(p, 5, 7, [1, .8, .5]); };
HIT_LOOK.stalagmite = (p, s) => { bits(p, 'stone', 8, 6, { size: 1.2 }); puffs(p, 4 * s, 2.5, [.42, .33, .24], .4, .5); };
// ---- Stormcaller
HIT_LOOK.arclash = (p, s) => { sign(p, 'bolt', '#d7b4ff', .5 * s, .2, { roll: rnd(-.8, .8) }); sparks(p, 10 * s, 11, [.85, .65, 1], [1, 1, 1]); };
HIT_LOOK.thunderlance = (p, s) => { sign(p, 'ripple', '#b4c6ff', .9 * s, .3, { grow: 1 }); for (let i = 0; i < 4; i++) lightning(p, v3(p.x + rnd(-1.5, 1.5), p.y + rnd(-.8, 1.2), p.z + rnd(-1.5, 1.5)), EL.storm.c, .08, .25, .3); };
// ---- Druid
HIT_LOOK.razorleaf = (p, s) => { sign(p, 'slash', '#c8ff6a', .7 * s, .22, { roll: rnd(3) }); burst(p, 9 * s, { spd: [2, 7], life: [.4, .9], s0: .14, s1: .08, tile: 8, c: EL.nature.l, c2: [.7, .9, .2], hdr: 1, add: .15, grav: 4, spin: 9 }); };
HIT_LOOK.bramblebomb = (p, s) => { bits(p, 'thorn', 26 * s, 11, { size: 1.3 }); sign(p, 'thorn', '#b6ff5a', 1.3 * s, .45, { spin: 1.5 }); puffs(p, 5 * s, 3, [.22, .3, .1], .5, .5); };
HIT_LOOK.wasps = (p, s) => { sparks(p, 7, 6, [1, .8, .1], [1, .5, 0]); burst(p, 8, { spd: [1, 4], life: [.3, .6], s0: .07, s1: .05, tile: 10, c: [.9, .65, .05], c2: [.05, .04, .02], a: 1, add: 0, spin: 14 }); };
// ---- Gravimancer
HIT_LOOK.binary = (p, s) => { sign(p, 'target2', '#d9b4ff', .7 * s, .35, { spin: 14, grow: -.5 }); sparks(p, 12 * s, 8, EL.gravity.l2, [1, .8, .5]); };
HIT_LOOK.densematter = (p, s) => { sign(p, 'cube', '#b07aff', 1 * s, .4, { grow: -.7, spin: 3 }); bits(p, 'cube', 13 * s, 5); wave(p, .5, .3); };
// ---- Tidecaller
HIT_LOOK.bubbles = (p, s) => { sign(p, 'ripple', '#c8fff6', .5 * s, .28, { grow: .9 }); burst(p, 8, { spd: [.6, 2.4], life: [.4, .9], s0: .07, s1: .16, tile: 6, c: [.7, 1, .97], a: .8, hdr: 1.4, up: 1 }); };
HIT_LOOK.shoal = (p, s) => { sign(p, 'fish', '#9af4ff', .5 * s, .4, { roll: rnd(-.6, .6), rise: .5 }); bits(p, 'scale', 8, 4); drops(p, 9, 5, [.12, .6, .66], [.7, .95, 1]); };
HIT_LOOK.geyser = (p, s) => { burst(p, 90, { spd: [1, 5], up: 19, life: [.6, 1.4], s0: .34, s1: .1, tile: 14, c: [.75, .95, .97], c2: [.2, .65, .7], a: .8, add: .25, grav: 16 }); puffs(v3(p.x, p.y + 2, p.z), 16, 3, [.85, .95, .97], 1, .4, .15); };
// ---- Voidbound
HIT_LOOK.evileye = (p, s) => { sign(p, 'eye', '#ff5a6a', .9 * s, .5, { roll: 0, grow: .2 }); drops(p, 16 * s, 6, [.5, .01, .04], [.9, .75, .7]); };
HIT_LOOK.gaze = (p, s) => { sparks(p, 6, 6, EL.void.l, [1, .8, .5]); burst(p, 3, { spd: [.3, 1], life: [.3, .5], s0: .26, s1: .03, tile: 3, c: [1, .35, .2], hdr: 2.2, up: 1.4 }); };
HIT_LOOK.gate = (p, s) => { sign(p, 'door', '#ff3a56', 1.6, .6, { roll: 0, grow: .3 }); puffs(p, 12, 6, [.05, .004, .014], .8, .8); };
// ---- Lightbringer
HIT_LOOK.blessedhammer = (p, s) => { sign(p, 'hammer', '#ffe7a0', .8 * s, .4, { roll: -.4, grow: .3 }); sparks(p, 20 * s, 11, EL.holy.l2, EL.holy.l); };
HIT_LOOK.smite = (p, s) => { sign(p, 'cross', '#fff2c8', 1.7 * s, .4, { roll: 0, grow: .5 }); sparks(p, 34 * s, 15, EL.holy.l2, EL.holy.l); };
HIT_LOOK.ascend = (p, s) => { sign(v3(p.x, p.y + 1.2, p.z), 'wings', '#fff0c0', 1.7, .7, { roll: 0, rise: 2.4, grow: .5 }); burst(p, 16, { spd: [1, 4], up: 4, life: [.6, 1.2], s0: .1, s1: .02, tile: 9, c: EL.holy.l2, hdr: 2.4 }); };
// ---- Spellblade
HIT_LOOK.moonslash = (p, s) => { sign(p, 'moon', '#cfe2ff', 1 * s, .4, { spin: 6, grow: .5 }); sparks(p, 20 * s, 12, EL.blade.l2, EL.blade.l); };
HIT_LOOK.crossslash = (p, s) => { sign(p, 'xcut', '#9cc4ff', 1.15 * s, .35, { roll: 0, grow: .3, hdr: 3.2 }); sparks(p, 16 * s, 13, EL.blade.l2, [1, .8, .45]); };
HIT_LOOK.crescent = (p, s) => { sign(p, 'slash', '#a8caff', .85 * s, .22, { roll: rnd(3) }); sparks(p, 12 * s, 11, EL.blade.l2, [1, .8, .45]); };
// ---- Artificer
HIT_LOOK.rivetgun = (p, s) => { bits(p, 'rivet', 3, 4, { dur: .8 }); sparks(p, 7, 8, EL.craft.l, [1, .9, .6]); };
HIT_LOOK.slugshot = (p, s) => { sign(p, 'star', '#ffc07a', .95 * s, .22, { roll: rnd(3), hdr: 3.4 }); bits(p, 'shell', 6, 6, { size: 1.1 }); puffs(p, 6 * s, 3.5, [.16, .13, .11], .5, .55); sparks(p, 22 * s, 16, [1, .75, .4]); };
HIT_LOOK.ripsaw = (p, s) => { sign(p, 'gear', '#ffcf9a', .75 * s, .35, { spin: 22, grow: .2 }); sparks(p, 26 * s, 13, [1, .7, .3], [1, 1, .8]); };
// ---- Bloodmage
HIT_LOOK.bloodlance = (p, s) => { sign(p, 'star', '#ff2a4a', .95 * s, .3, { roll: 0, grow: .4 }); drops(p, 26 * s, 9, EL.blood.l, [.45, .01, .04], .15); };
HIT_LOOK.spatter = (p, s) => { sign(p, 'splat', '#c4102c', .45 * s, .35, { roll: rnd(6), hdr: 1.2 }); drops(p, 8 * s, 4, EL.blood.l, [.3, .01, .03], .09); };
HIT_LOOK.haemorrhage = (p, s) => { sign(p, 'heart', '#ff3a56', .75 * s, .3, { roll: 0, grow: .5 }); after(.24, () => sign(p, 'heart', '#ff3a56', 1.05 * s, .45, { roll: 0, grow: .5 })); drops(p, 14 * s, 5, EL.blood.l); };
HIT_LOOK.bloodwisps = (p, s) => { sign(p, 'spiral', '#ff6a80', .55 * s, .45, { spin: -12, grow: -.6 }); puffs(p, 4, 2, [.5, .02, .07], .3, .4, .3); };
// ---- Chronomancer
HIT_LOOK.echobolt = (p, s) => { sign(p, 'ripple', '#6affdc', .7 * s, .4, { grow: 1 }); after(.14, () => sign(p, 'ripple', '#ffd9a0', .7 * s, .4, { grow: 1 })); sparks(p, 8, 7, EL.time.l2, EL.time.l); };
HIT_LOOK.age = (p, s) => { sign(p, 'glass', '#ffd9a0', .75 * s, .7, { roll: 0, spin: 4.5, grow: .1 }); burst(p, 24 * s, { spd: [.4, 2], life: [.6, 1.3], s0: .05, s1: .03, tile: 14, c: [1, .8, .45], hdr: 1.6, grav: 7 }); };
HIT_LOOK.pendulum = (p, s) => { sign(p, 'brass', '#ffc878', .75 * s, .4, { grow: .5 }); sparks(p, 16 * s, 10, [1, .8, .45], EL.time.l); };
// ---- Gastromancer
HIT_LOOK.peas = (p, s) => { bits(p, 'pea', 3, 4, { dur: .8 }); drops(p, 3, 3, [.35, .7, .1], [.6, .9, .3], .07); };
HIT_LOOK.baguette = (p, s) => { bits(p, 'crumb', 10, 5); puffs(p, 3 * s, 2, [.9, .8, .6], .35, .35); };
HIT_LOOK.creampie = (p, s) => { sign(p, 'splat', '#fff4e0', .95 * s, .5, { hdr: 1.1, grow: .4 }); drops(p, 30 * s, 6, [1, .97, .9], [1, .9, .75], .2); bits(p, 'crumb', 7, 5); };
HIT_LOOK.popcorn = (p, s) => { shock(p, 2 * s, '#ffe9a0', .28); sign(p, 'star', '#ffe9a0', .35 * s, .18, { hdr: 1.6 }); burst(p, 8, { spd: [2, 6], up: 2, life: [.5, .9], s0: .13, s1: .11, tile: 10, c: [1, .95, .75], add: 0, grav: 13, spin: 10 }); };
// ---- Maestro
HIT_LOOK.arpeggio = (p, s) => { sign(p, 'ripple', '#7ff0ff', .4 * s, .3, { grow: 1.1 }); musicBit(p, 1.5); sparks(p, 5, 6, EL.music.l); };
HIT_LOOK.cymbal = (p, s) => { sign(p, 'brass', '#ffd766', .95 * s, .45, { spin: 9, grow: .3 }); sparks(p, 24 * s, 13, [1, .8, .35], [1, 1, .85]); };
// ---- Venomancer
HIT_LOOK.blowdart = (p, s) => { sign(p, 'aim', '#c86aff', .4 * s, .28, { grow: -.4 }); puffs(p, 4, 1.8, [.42, .14, .55], .22, .5); drops(p, 5, 3, [.6, .2, .9]); };
HIT_LOOK.toxicflask = (p, s) => { bits(p, 'glass', 14, 7); puffs(p, 10 * s, 4, [.36, .5, .02], .7, .5, .12); drops(p, 24 * s, 7, EL.venom.l); };
HIT_LOOK.snakes = (p, s) => { sign(p, 'fangs', '#d8ff5a', .55 * s, .4, { roll: 0, grow: -.35 }); drops(p, 8, 4, EL.venom.l, [.6, .05, .1]); };
HIT_LOOK.plaguebloom = (p, s) => { puffs(p, 7 * s, 3, [.36, .12, .46], .5, .45, .1); sparks(p, 6, 5, [.8, .4, 1]); };
// ---- Moon Huntress
HIT_LOOK.moonseeker = (p, s) => { sign(p, 'moon', '#c4d2ff', .5 * s, .35, { spin: 3, grow: .4 }); sparks(p, 10 * s, 9, EL.hunt.l2, EL.hunt.l); };
HIT_LOOK.splitshot = (p, s) => { sparks(p, 9 * s, 10, EL.hunt.l2); plumes(p, 3, { spd: [1, 3] }); };
HIT_LOOK.longshot = (p, s) => { sign(p, 'aim', '#e8f0ff', 1.05 * s, .45, { grow: -.45, roll: 0, spin: 2 }); sparks(p, 26 * s, 17, [1, 1, 1], EL.hunt.l2); wave(p, .5, .3); };
HIT_LOOK.starburst = (p, s) => { sign(p, 'star', '#cfd9ff', 2 * s, .5, { spin: 1.5, grow: .5 }); burst(p, 26 * s, { spd: [3, 11], life: [.4, .9], s0: .12, s1: .02, tile: 9, c: EL.hunt.l2, c2: [1, .95, .7], hdr: 3, grav: 5, spin: 4 }); };
HIT_LOOK.snarearrow = (p, s) => { sign(p, 'loop', '#aebcff', 1.5 * s, .8, { flat: 1, spin: 3, grow: -.3 }); puffs(p, 4, 2.5, [.4, .38, .36], .4, .4); };
HIT_LOOK.ricochet = (p, s) => { sign(p, 'bolt', '#dfe6ff', .4 * s, .2, { roll: rnd(6) }); sparks(p, 16 * s, 14, [1, .85, .55], [1, 1, 1]); };
// ---- Librarian
HIT_LOOK.footnotes = (p, s) => { spillRunes(p, 2, 2, 1.6, .16, .6); sparks(p, 5, 6, [.75, .87, 1]); };
HIT_LOOK.papercut = (p, s) => { sign(p, 'slash', '#fff6e0', .7 * s, .2, { roll: rnd(3), hdr: 3 }); drops(p, 5, 3, [.6, .03, .05]); };
// ---- Riftwalker
HIT_LOOK.riftshard = (p, s) => { bits(p, 'shard', 8 * s, 6); sparks(p, 10 * s, 10, EL.rift.l2, EL.rift.l); };
HIT_LOOK.shortcut = (p, s) => { sign(p, 'door', '#4dffb8', .8 * s, .4, { roll: 0, grow: -.6 }); sparks(p, 7, 6, [.6, .3, 1], EL.rift.l); };
// ---- Cardsharp
HIT_LOOK.cardthrow = (p, s) => { sign(p, 'suit', '#ffffff', .6 * s, .4, { roll: 0, grow: .4, hdr: 1.8 }); sparks(p, 12 * s, 10, [1, .95, .8], EL.card.l); };
HIT_LOOK.cardfan = (p, s) => { sign(p, 'slash', '#ffe27a', .55 * s, .18, { roll: rnd(3) }); sparks(p, 6, 8, EL.card.l); };
HIT_LOOK.riffle = (p, s) => { spillCards(p, 1, 2, 2, .24, .5); sparks(p, 3, 6, [1, .95, .8]); };
// ---- Runefist, Dragoon and Werewolf
HIT_LOOK.onetwo = (p, s) => { sign(p, 'knuckles', '#ffcf7a', .5 * s, .22, { roll: 0, grow: .3 }); sparks(p, 12 * s, 12, EL.fist.l2, EL.fist.l); };
HIT_LOOK.gutpunch = (p, s) => { sign(p, 'ripple', '#ffc05a', 1.1 * s, .4, { grow: 1 }); runeShards(p, 5 * s, s); sparks(p, 18 * s, 14, EL.fist.l2); wave(p, .5, .3); };
HIT_LOOK.uppercut = (p, s) => { sign(p, 'star', '#fff0c0', 1 * s, .35, { roll: 0, rise: 1.8, grow: .4 }); burst(p, 26, { spd: [1, 3], up: 13, life: [.2, .45], s0: .06, s1: .01, tile: 1, c: EL.fist.l2, c2: EL.fist.l, hdr: 4, str: .14 }); };
HIT_LOOK.hammerfist = (p, s) => { sign(p, 'crack', '#ffb84a', 1.2 * s, .5, { grow: .2 }); bits(p, 'stone', 9, 7); sparks(p, 18 * s, 13, EL.fist.l2, EL.fist.l); };
HIT_LOOK.thousandfists = (p, s) => { sign(v3(p.x + rnd(-.3, .3), p.y + rnd(-.4, .4), p.z + rnd(-.3, .3)), 'star', '#ffd98a', .45 * s, .15, { roll: rnd(3) }); sparks(p, 5, 11, EL.fist.l2); };
HIT_LOOK.spearflurry = (p, s) => { sparks(p, 12 * s, 13, EL.drake.l2, EL.drake.l); };
HIT_LOOK.widesweep = (p, s) => { sign(p, 'slash', '#ff9a5a', 1.1 * s, .28, { roll: 0 }); sparks(p, 14 * s, 12, EL.drake.l2, EL.drake.l); };
HIT_LOOK.pinspear = (p, s) => { sign(p, 'cross', '#ff7a4a', .95 * s, .45, { roll: .78, grow: -.5 }); sparks(p, 14 * s, 11, EL.drake.l2, EL.drake.l); bits(p, 'stone', 5, 4); };
HIT_LOOK.rendclaws = (p, s) => { sign(p, 'claws', '#eaf2ff', .75 * s, .26, { roll: rnd(-.7, .7), grow: .2 }); drops(p, 9 * s, 5, [.7, .03, .04]); };
HIT_LOOK.savagebite = HIT_LOOK.throatrip = (p, s) => { sign(p, 'fangs', '#fff0e0', .9 * s, .35, { roll: 0, grow: -.45, hdr: 3 }); drops(p, 24 * s, 7, [.75, .02, .03], [.4, .01, .02]); };
HIT_LOOK.feralfrenzy = (p, s) => { sign(p, 'slash', '#ff8a7a', .7 * s, .16, { roll: rnd(3) }); drops(p, 5, 5, [.7, .03, .04]); };
HIT_LOOK.razorwind = (p, s) => { sign(p, 'moon', '#b8d6ff', .75 * s, .28, { spin: 15, roll: rnd(6) }); furPuff(p, 4); sparks(p, 10 * s, 11, [1, 1, 1], EL.wolf.l); };
// ---- Bomber: what is left hanging in the air after each kind of blast
HIT_LOOK.stickybomb = (p, s) => { bits(p, 'goo', 18, 8, { size: 1.3 }); sign(p, 'splat', '#ff5fae', 1.7 * s, .5, { hdr: 1.4 }); };
HIT_LOOK.firecrackers = (p, s) => { const c = NOTE_COLS[Math.floor(rnd(4))]; sign(p, 'star', '#ffffff', .7 * s, .16, { roll: rnd(3) }); burst(p, 30, { spd: [4, 13], life: [.3, .7], s0: .06, s1: .02, tile: 14, c, c2: [1, 1, 1], hdr: 3.4, grav: 9, drag: 1.5 }); };
HIT_LOOK.nestingbomb = (p, s) => { bits(p, 'rivet', 14, 10, { size: 1.6, up: 4 }); sign(p, 'gear', '#ffb060', 1.5 * s, .35, { spin: 7 }); };
// ---- Angler: only the hook throws orange sparks, the rest is water and scales
HIT_LOOK.hooksinker = (p, s) => { sparks(p, 24 * s, 14, EL.angler.l2, EL.angler.l); splashUp(p, .7 * s, 4); shock(p, .9, EL.angler.c2, .2, false); };
HIT_LOOK.pikebite = (p, s) => { sparks(p, 20 * s, 12, EL.angler.l2, EL.angler.l); bits(p, 'scale', 10, 6); };
HIT_LOOK.castnet = (p, s) => { sign(p, 'loop', '#bfeef6', 1.4 * s, .7, { spin: 2, grow: .3 }); splashUp(p, .5 * s, 3); };
HIT_LOOK.livebait = (p, s) => { bits(p, 'goo', 9, 5, { size: .7 }); splashUp(p, .5 * s, 3); };
HIT_LOOK.swordfish = (p, s) => { sign(p, 'fish', '#c8f4ff', .9 * s, .45, { roll: 0, grow: .3 }); bits(p, 'scale', 14, 7); splashUp(p, .9 * s, 5); };

// ============================================================ AS A SPELL IS CAST
const also = (table, id, f) => { const was = table[id]; table[id] = was ? (...a) => { was(...a); f(...a); } : f; };
// ---- Flame Wave is a wall of fire that rolls along the floor, where Dragon's Breath is a jet from the mouth
CAST_FX.flamewave = (c, o, dir) => {
  const { sp, e } = c, f = flatDir(dir), y = e.pos.y, a0 = Math.atan2(f.x, f.z), x0 = e.pos.x, z0 = e.pos.z;
  let far = .8;
  zones.push({ custom: true, u: T + .5, step(dt) {
    const to = Math.min(sp.range, far + 22 * dt), n = Q ? 16 : 7;
    for (let i = 0; i < n; i++) { const a = a0 + rnd(-sp.ang, sp.ang), d = rnd(far, to), s = Math.sin(a), k = Math.cos(a); P(x0 + s * d, y + .15, z0 + k * d, s * 5, rnd(2, 6), k * 5, rnd(.35, .65), rnd(.8, 1.3), .15, 3, i % 3 ? EL.fire.l : EL.fire.l2, .8, { hdr: 2, drag: 2 }); }
    far = to;
    return T < this.u && far < sp.range;
  } });
};
// ---- the two storms that travel with you
CAST_FX.stormeye = c => { sign(c.e.pos, 'eye', '#c8d6ff', c.sp.r * .8, c.sp.dur, { flat: 1, on: c.e, spin: .8, grow: 0, a: .55 }); };
CAST_FX.stormking = c => { sign(c.e.pos, 'crown', '#fff0b0', .62, c.sp.dur, { on: c.e, y: 2.75, roll: 0, grow: 0 }); };
// ---- Weightless: the little blocks round your feet float too, for as long as it lasts
CAST_FX.weightless = c => {
  const { sp, e } = c, n = 9, m = new THREE.InstancedMesh(lkGeo('bitcube', BIT.cube[0]), lkMat('bitMcube', BIT.cube[1]), n), dur = sp.dur, q = new THREE.Euler();
  m.frustumCulled = false;
  addLive(m, dur, k => {
    const s = k * dur, up = Math.min(1, s * 2) * Math.min(1, (dur - s) * 2);
    m.visible = !e.dead && !seeFp(e) && !has(e, 'hidden');
    for (let i = 0; i < n; i++) { const a = i * 2.4 + s * (.5 + i % 3 * .2), r = .7 + i % 4 * .13; m.setMatrixAt(i, _m.compose(_a.set(e.pos.x + Math.cos(a) * r, e.pos.y + .1 + up * (.25 + (i * .37 % 1) * 1.3) + Math.sin(s * 2 + i) * .1, e.pos.z + Math.sin(a) * r), _q.setFromEuler(q.set(s + i, s * .7, i)), _s.setScalar((1 + i % 3 * .5) * Math.max(.001, up)))); }
    m.instanceMatrix.needsUpdate = true;
  }, () => m.dispose());
};
// ---- Wraith Walk leaves pale copies of you behind. Shadowstep leaves crow feathers, and Death Shroud stays plain smoke
CAST_FX.wraithwalk = c => {
  const { sp, e } = c;
  sign(v3(e.pos.x, e.pos.y + 1.2, e.pos.z), 'skull', '#8affab', .9, .7, { roll: 0, rise: 1, grow: .6 });
  for (let i = 0; i < Math.floor(sp.dur / .3); i++) after(.12 + i * .3, () => { if (!e.dead && Math.hypot(e.vel.x || 0, e.vel.z || 0) > 2) ghostBody(e.pos.clone(), e.yaw, .55, null, EL.necro.c); });
};
CAST_FX.shadowstep = (c, o, dir, t) => { for (const q of [o, v3(t.x, t.y + 1, t.z)]) plumes(q, 16, { spd: [2, 6], c: [.02, .03, .03], c2: [.05, .1, .07] }); };
// ---- Dawn
also(CAST_FX, 'cleanse', c => { sign(v3(c.e.pos.x, c.e.pos.y + .1, c.e.pos.z), 'halo', '#fff0b8', c.sp.r * .8, .9, { flat: 1, spin: 1.5, grow: .25 }); });
CAST_FX.blindinglight = c => { sign(v3(c.e.pos.x, c.e.pos.y + 1.3, c.e.pos.z), 'sun', '#fffbe8', 2.4, .6, { spin: 1.2, grow: 1.2, hdr: 3.5 }); };
CAST_FX.blindingdark = c => { sign(v3(c.e.pos.x, c.e.pos.y + 2.5, c.e.pos.z), 'shuteye', '#ff3a56', .8, .8, { roll: 0, grow: .4 }); };
CAST_FX.slither = c => { const e = c.e; for (let i = 0; i < 6; i++) after(i * .06, () => { drops(v3(e.pos.x, e.pos.y + .3, e.pos.z), 6, 3, [.5, .01, .05], [.1, 0, .02], .2); }); };

// ============================================================ BURSTS THAT NO LONGER SHARE ONE DOME
// ---- Cold Snap: a snowflake as wide as the spell is drawn on the floor, and cracks
BURST_IN.coldsnap = (c, t, r, D) => { sign(t, 'flake', '#9fe4ff', r * .95, D + .25, { flat: 1, spin: .5, grow: .05, roll: 0 }); };
BURST_OUT.coldsnap = (c, t, r) => { sign(t, 'crack', '#e8fbff', r, .8, { flat: 1, grow: .1 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; spike(v3(t.x + Math.cos(a) * r * .8, t.y, t.z + Math.sin(a) * r * .8), rnd(.9, 1.5), 'ice', 0, 1.3, a); } };
// ---- Absolute Zero: everything is drawn in, falls quiet, and then three rings of ice stand up one after another
BURST_IN.absolutezero = (c, t, r, D) => {
  sign(t, 'flake', '#dff6ff', r * .9, D + .3, { flat: 1, spin: -.7, grow: -.12, roll: 0 });
  zones.push({ custom: true, u: T + D, step() { for (let i = 0; i < (Q ? 6 : 3); i++) { const a = rnd(6.283), q = r * rnd(.6, 1), l = .6; P(t.x + Math.cos(a) * q, t.y + rnd(.1, 2.6), t.z + Math.sin(a) * q, -Math.cos(a) * q / l * .8, .3, -Math.sin(a) * q / l * .8, l, .12, .04, 4, EL.ice.l2, 1, { hdr: 1.8, spin: 5 }); } return T < this.u; } });
};
BURST_OUT.absolutezero = (c, t, r) => {
  sfx('shatter', t, 1.6, .5);
  shakeAt(t, .9, 60);
  FX.flashA = Math.max(FX.flashA, .3 * clamp(1 - camera.position.distanceTo(t) / 40, 0, 1));
  FX.flashC.set('#dff6ff');
  shock(t, r * 1.1, '#dff6ff', .7);
  for (let k = 1; k < 4; k++) for (let i = 0; i < 5 + k * 4; i++) { const a = i / (5 + k * 4) * 6.283 + k, q = r * k * .3, x = t.x + Math.cos(a) * q, z = t.z + Math.sin(a) * q; spike(v3(x, groundY(x, z, t.y + .5), z), 1 + k * .85 + (i % 3) * .3, 'ice', k * .06, 1.9, a); }
};
// ---- Corpse Burst: a rib cage closes, then everything inside it comes out
BURST_IN.corpseburst = (c, t, r, D) => {
  const g = new THREE.Group(), L = [], geo = lkGeo('nxRib', () => curveTube([[1, -.2, 0], [1.05, .8, 0], [.8, 1.5, 0], [.3, 1.75, 0]], .09, .02, 14, 6)), m = lkMat('bitMbone', BIT.bone[1]);
  for (let i = 0; i < 10; i++) { const q = new THREE.Group(), o = new THREE.Mesh(geo, m); o.castShadow = true; q.rotation.y = i / 10 * 6.283; q.add(o); g.add(q); L.push(o); }
  g.position.copy(t);
  g.scale.set(r * .62, 1.25, r * .62);
  addLive(g, D + .1, k => { const up = easeOut(k * 1.6); for (const o of L) { o.position.y = -2.2 * (1 - up); o.rotation.z = .5 * (1 - k); } });
};
BURST_OUT.corpseburst = (c, t, r) => { sign(v3(t.x, t.y + 1.8, t.z), 'skull', '#8affab', 1.3, .8, { roll: 0, rise: 1.6, grow: .6 }); };
// ---- Stasis: an orb inside turning hoops. The hoops open round whoever it catches, and hold on to them until they come down
const hoopGeo = () => lkGeo('gvHoop', () => new THREE.TorusGeometry(1, .018, 8, 72));
LOOK.lifter = () => {
  const core = LOOK.dense(), hoops = [0, 1].map(i => { const o = new THREE.Mesh(hoopGeo(), lkMat('gvHoopM', () => gm(EL.gravity.c, 3.2))); o.scale.setScalar(.62); o.rotation.set(i * 1.2, i * 1.5, 0); return o; });
  return inGroup([4, 6, 0], core, ...hoops);
};
function holdHoops(u, dur) {
  const g = new THREE.Group(), m = gm(EL.gravity.c, 3.2, { transparent: true, opacity: .9 }), L = [0, 1, 2].map(() => { const o = new THREE.Mesh(hoopGeo(), m); g.add(o); return o; });
  m.own = true;
  addLive(g, dur, k => {
    const s = k * dur, a = clamp(s / .3, 0, 1), left = 1 - a, on = !u.dead && (s < .4 || has(u, 'float'));   // the first moment is the time a hit takes to come back from the host
    g.visible = on;
    g.position.copy(midOf(u));
    L.forEach((o, i) => { o.rotation.set(i * 1.047 + left * (4 + i), i * 1.3 + left * (5 - i) + s * .25, 0); o.scale.setScalar(.5 + .8 * easeOut(a)); });
    m.opacity = .9 * Math.min(1, (dur - s) * 3);
  });
}
SHOT_END.stasis = s => {
  const r = s.sp.splash * (1 + .06 * (s.c.rk - 1));
  sfx('gravity_i', s.p, 1.4);
  shock(s.p, r * 1.6, EL.gravity.c, .4, false);
  inRadius(s.c, s.p, r, u => holdHoops(u, s.sp.st[1]));
};
// ---- Smite and Judgement both come from above. One is a cross of light, the other a seal that opens under a pillar
BURST_IN.smite = (c, t, r, D) => { sign(t, 'cross', '#fff2c8', r, D + .2, { flat: 1, roll: .4, grow: 0 }); };
BURST_IN.judgement = (c, t, r, D) => { runeCircle(t, EL.holy.c, r, D + .3); sign(v3(t.x, t.y + 7, t.z), 'sun', '#ffe7a0', 2.6, D + .3, { roll: 0, spin: 1, grow: -.3 }); };

// ============================================================ GROUND THAT LOOKS LIKE WHAT IT DOES
// ---- Spore Cloud: toadstools and brown dust. Healing Bloom: one great flower that opens
const capM = () => lkMat('drCap', () => new THREE.MeshStandardMaterial({ color: '#8a4a7a', roughness: .5, emissive: '#c86a1c', emissiveIntensity: .35 })), stalkM = () => lkMat('drStk', () => new THREE.MeshStandardMaterial({ color: '#d8c8a4', roughness: .8 }));
ZONE_IN.spores = (c, t, r, D) => {
  const g = new THREE.Group(), n = 13, cap = new THREE.InstancedMesh(lkGeo('drCapG', () => lathe([[0, .3], [.2, .26], [.33, .12], [.34, .02], [.24, 0], [.07, .04]], 20)), capM(), n), st = new THREE.InstancedMesh(lkGeo('drStkG', () => new THREE.CylinderGeometry(.055, .085, 1, 9).translate(0, .5, 0)), stalkM(), n);
  cap.castShadow = true;
  cap.frustumCulled = st.frustumCulled = false;
  g.add(st, cap);
  g.position.copy(t);
  addLive(g, D, k => {
    const s = k * D, out = clamp((D - s) * 2, 0, 1);
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, q = r * (.25 + .68 * Math.sqrt((i + .5) / n)), up = easeOut((s - i * .035) * 2.4) * out, h = (.45 + (i * .37 % 1) * .8) * up, w = (.8 + (i * .61 % 1) * .9) * Math.max(.001, up) * (1 + .07 * Math.sin(s * 5 + i * 2)), x = Math.cos(a) * q, z = Math.sin(a) * q;
      st.setMatrixAt(i, _m.compose(_a.set(x, 0, z), _q.identity(), _s.set(1, Math.max(.001, h), 1)));
      cap.setMatrixAt(i, _m.compose(_a.set(x, h - .04, z), _q.identity(), _s.set(w, w, w)));
    }
    st.instanceMatrix.needsUpdate = cap.instanceMatrix.needsUpdate = true;
  }, () => { cap.dispose(); st.dispose(); });
};
ZONE_FX.spores = (x, y, z) => { P(x, y + rnd(.2, 1.4), z, rnd(-.4, .4), rnd(.1, .6), rnd(-.4, .4), rnd(1, 2), .6, 1.5, 2, [.42, .28, .14], .32, { add: .08, fin: .3 }); if (Math.random() < .5) P(x, y + .5, z, rnd(-.6, .6), rnd(.3, 1.3), rnd(-.6, .6), 1.6, .07, .04, 14, [1, .6, .2], .9, { hdr: 1.6, fin: .3 }); };
ZONE_IN.healingbloom = (c, t, r, D) => {
  const g = new THREE.Group(), L = [], geo = lkGeo('drPet', () => { const q = new THREE.SphereGeometry(.5, 16, 8).scale(.62, .05, 1).translate(0, 0, .5), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + .13 * p.getZ(i) * p.getZ(i)); q.computeVertexNormals(); return q; });
  for (let k = 0; k < 2; k++) for (let i = 0; i < 7; i++) { const q = new THREE.Group(), o = new THREE.Mesh(geo, lkMat('drPm' + k, () => new THREE.MeshStandardMaterial({ color: k ? '#fff0f6' : '#ff9ac8', roughness: .55, emissive: k ? '#c04a80' : '#b02a68', emissiveIntensity: .45, side: THREE.DoubleSide }))); q.rotation.y = i / 7 * 6.283 + k * .45; q.add(o); g.add(q); L.push([o, k]); }
  const heart = new THREE.Mesh(G.sphL, lkMat('drHrt', () => gm('#ffe27a', 2.2)));
  g.add(heart);
  g.position.set(t.x, t.y + .08, t.z);
  addLive(g, D, k => { const s = k * D, open = easeOut(s * 1.4), out = clamp((D - s) * 2, 0, 1); for (const [o, k2] of L) { o.rotation.x = -(1 - open) * 1.35 - k2 * .35 - .04 * Math.sin(s * 2 + k2); o.scale.setScalar(Math.max(.001, r * (k2 ? .3 : .62) * open * out)); } heart.scale.setScalar(Math.max(.001, .24 * open * out)); heart.scale.y *= .6; });
};
ZONE_FX.healingbloom = (x, y, z) => { if (Math.random() < .55) P(x, y + .2, z, rnd(-.4, .4), rnd(.6, 1.6), rnd(-.4, .4), 1.5, .12, .07, 8, Math.random() < .6 ? [1, .6, .8] : [1, .92, .96], .95, { hdr: 1.1, add: .2, spin: 4, fin: .2 }); else P(x, y + .1, z, 0, rnd(.7, 1.7), 0, 1.3, .13, .05, 13, [.4, 1, .45], .9, { hdr: 1.5, rot: 0, fin: .2 }); };
// ---- Living Hedge: woven branches, thick with leaves and a few flowers, in place of the stones other walls are made of
function hedgeArt(grp, parts, w, h) {
  grp.clear();
  parts.length = 0;
  const n = 6, step = w / n, leaf = lkMat('hdgL', () => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .8, side: THREE.DoubleSide, emissive: '#1c3006', emissiveIntensity: .5 }));
  for (let i = 0; i < n; i++) {
    const q = new THREE.Group(), H = h * (.94 + (i % 3) * .06), wood = new THREE.Mesh(lkGeo('hdgW' + step.toFixed(2) + H.toFixed(2), () => fuse([-1, 0, 1].map(k => curveTube([[k * step * .3, -.4, 0], [k * step * .3 + .25, H * .3, .16], [k * step * .3 - .25, H * .65, -.16], [k * step * .3 + .1, H, .05]], .11, .04, 14, 6)))), lkMat('hdgWm', () => pbr('wood', '#7a5a3c')));
    wood.castShadow = true;
    const clumps = [];
    for (let y = 0; y < 5; y++) for (const x of [-.26, .26]) clumps.push([x * step, .3 + y / 4 * (H - .45), 0, .52]);
    q.add(wood, foliage(leaf, clumps, Q ? 230 : 110, 3 + i, ['#5f9a2c', '#4c8524', '#78b03a', '#3c6a1c', '#ffb0d4'], .5));
    q.position.set((i - (n - 1) / 2) * step, 0, 0);
    grp.add(q);
    parts.push([q, 0, Math.abs(i - 2.5) * .05]);
  }
}
// ---- Crushing weight: hoops that keep coming down
ZONE_IN.crush = (c, t, r, D) => {
  const m = gm(EL.gravity.c, 2.6, { transparent: true, opacity: .8 }), g = new THREE.Group(), L = [0, 1, 2].map(() => { const o = new THREE.Mesh(lkGeo('gvHoopF', () => new THREE.TorusGeometry(1, .02, 6, 64).rotateX(Math.PI / 2)), m); g.add(o); return o; });
  m.own = true;
  g.position.copy(t);
  addLive(g, D, k => { const s = k * D; L.forEach((o, i) => { const f = (s * .8 + i / 3) % 1; o.position.y = 4.5 * (1 - f * f); o.scale.setScalar(r * (.55 + .4 * f) * Math.min(1, s * 3)); }); m.opacity = .8 * Math.min(1, (D - s) * 3); });
};
// ---- Fumes and acid: purple smoke over one, a boiling yellow pool under the other
ZONE_FX.acidpool = (x, y, z) => { if (Math.random() < .5) P(x, y + .1, z, 0, rnd(.8, 1.8), 0, .7, .08, .3, 6, [.9, 1, .2], .85, { hdr: 1.6 }); };
ZONE_IN.fumes = (c, t, r, D) => { liquidDisc(t, r, D, '#2a1238', '#c86aff'); };
ZONE_FX.fumes = (x, y, z) => { P(x, y + rnd(.1, 1.7), z, rnd(-.5, .5), rnd(.1, .5), rnd(-.5, .5), rnd(1.2, 2.2), .8, 2.1, 2, Math.random() < .75 ? [.32, .12, .42] : [.36, .5, .02], .32, { add: .1, fin: .3 }); };

// ============================================================ SHIELDS. Pieces that belong to the class circle the wearer while the shield holds
// make(g): puts the pieces in the group and gives them back. step(pieces, s, inn, e): moves them. s: seconds since the cast. inn: 0 to 1 as it closes in
function armour(id, make, step) {
  CAST_FX[id] = c => {
    const { sp } = c, who = sp.ally ? [...ents.values()].filter(a => a.team === c.e.team && !a.dead && a.pos.distanceTo(c.e.pos) < sp.ally) : [c.e];
    for (const e of who) {
      const g = new THREE.Group(), L = make(g), end = e.shieldU;
      addLive(g, sp.dur, k => {
        const s = k * sp.dur;
        g.visible = e.shieldU >= end - .01 && e.shieldU > T && e.shield > 0 && e.shieldSp === sp && !e.dead && !seeFp(e) && !has(e, 'hidden');
        if (!g.visible) return;
        g.position.copy(e.model.root.position);
        step(L, s, easeOut(s * 3.5), e);
      });
    }
  };
}
const one = (g, geo, mat, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
// n copies of one shape in a ring, joined into a single mesh. f turns each before it is moved out to radius r
const ringOf = (n, r, y, f) => fuse([...Array(n)].map((_, i) => f(i).translate(0, y, r).rotateY(i / n * 6.2832)));
// the usual way to move: rows that turn against each other and close in from outside
const rows = (sp = 1) => (L, s, inn) => { L.forEach((o, i) => { o.rotation.y = s * sp * (i % 2 ? -1 : 1) * (1 + i * .2); const k = 1 + (1 - inn) * 1.4; o.scale.set(k, 1, k); }); };

armour('cindercloak', g => {
  const m = lkMat('shCin', () => new THREE.MeshStandardMaterial({ color: '#1c0c08', roughness: .9, emissive: '#ff5a14', emissiveMap: TEX.rock.map, emissiveIntensity: 3.2 }));
  return [.45, 1, 1.5].map((y, k) => one(g, lkGeo('gshCin' + k, () => ringOf(5, .82 - k * .06, y, i => G.rock[(i + k) % 4].clone().scale(.15, .11 + i % 2 * .05, .12))), m));
}, (L, s, inn, e) => { rows(1.4)(L, s, inn); if (Math.random() < .5) { const a = rnd(6.283); P(e.pos.x + Math.cos(a) * .8, e.pos.y + rnd(.2, 1.4), e.pos.z + Math.sin(a) * .8, 0, rnd(1, 2.4), 0, .5, .32, .05, 3, EL.fire.l, .75, { hdr: 2 }); } });
armour('frostarmor', g => {
  const m = lkMat('shIce', () => new THREE.MeshPhysicalMaterial({ color: '#8fd8ff', roughness: .05, transparent: true, opacity: .72, clearcoat: 1, flatShading: true, emissive: '#1c7fc4', emissiveIntensity: .6 }));
  return [.5, 1.15].map((y, k) => one(g, lkGeo('gshIce' + k, () => ringOf(6, .8, y, () => new THREE.CylinderGeometry(.3, .3, .07, 6).scale(.95, 1, 1.15).rotateX(Math.PI / 2 - .12))), m));
}, rows(.7));
armour('stoneskin', g => [.4, .95, 1.45].map((y, k) => one(g, lkGeo('gshSto' + k, () => ringOf(6, .66, y, i => G.rock[(i + k * 2) % 4].clone().scale(.34, .31, .17).rotateY((i % 2 - .5) * .3))), lkMat('shSto', () => pbr('rock', '#b59a78')))), rows(.18));
armour('staticfield', g => [one(g, lkGeo('gshSta', () => ringOf(6, .95, 1, i => new THREE.SphereGeometry(.07, 10, 8).translate(0, i % 2 ? .4 : -.35, 0))), lkMat('shSta', () => gm('#cdd8ff', 6)))], (L, s, inn, e) => {
  rows(3)(L, s, inn);
  if (Math.random() < .22) { const a = L[0].rotation.y + Math.floor(rnd(6)) * 1.0472, b = a + 1.0472, y = Math.round((a - L[0].rotation.y) / 1.0472) % 2 ? 1.4 : .65; lightning(v3(e.pos.x + Math.sin(a) * .95, e.pos.y + y, e.pos.z + Math.cos(a) * .95), v3(e.pos.x + Math.sin(b) * .95, e.pos.y + 2.05 - y, e.pos.z + Math.cos(b) * .95), EL.storm.c, .05, .14, .25); }
});
armour('barkskin', g => [
  one(g, lkGeo('gshBark', () => ringOf(9, .66, .95, i => curveTube([[0, -.75, .04], [.05, -.25, .1], [-.04, .25, .1], [0, .62 + i % 3 * .1, 0]], .13, .05, 12, 6))), lkMat('shBark', () => pbr('wood', '#8a6a48'))),
  one(g, lkGeo('gshLeaf', () => ringOf(12, .8, 1.35, i => new THREE.CircleGeometry(.13, 6).scale(.6, 1.2, 1).rotateZ(i).rotateX(-.4).translate(0, -(i % 4) * .32, 0))), lkMat('shLeaf', () => new THREE.MeshStandardMaterial({ color: '#8fc83a', roughness: .7, side: THREE.DoubleSide, emissive: '#2c5a10', emissiveIntensity: .6 })))
], rows(.35));
armour('orbit', g => [[.17, '#8a5ad0', .95], [.11, '#d0a070', 1.15], [.14, '#5a7ad0', 1.05]].map(([r, c, q], i) => {
  const a = new THREE.Group(), h = new THREE.Group();
  one(h, lkGeo('gshPl' + i, () => new THREE.SphereGeometry(r, 18, 12).translate(q, 0, 0)), lkMat('shPl' + i, () => new THREE.MeshStandardMaterial({ map: TEX.rock.map, color: c, roughness: .8, emissive: c, emissiveIntensity: .3 })));
  one(h, lkGeo('gshOr' + i, () => new THREE.TorusGeometry(q, .008, 5, 64).rotateX(Math.PI / 2)), lkMat('shOr', () => gm('#a65cff', 2.4))).castShadow = false;
  a.rotation.set(.5 - i * .55, 0, i * .5 - .5);
  a.position.y = 1;
  a.add(h);
  g.add(a);
  return h;
}), (L, s, inn) => L.forEach((h, i) => { h.rotation.y = s * (2.6 - i * .6) + i * 2; h.scale.setScalar(.2 + .8 * inn); }));
armour('tidalshell', g => [.45, 1, 1.5].map((y, k) => {
  const o = one(g, lkGeo('gshTid', () => { const q = new THREE.TorusGeometry(.82, .11, 10, 60).rotateX(Math.PI / 2), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) * 1.6 + .1 * Math.sin(a * 3)); } q.computeVertexNormals(); return q; }), lkMat('shTid', () => new THREE.MeshPhysicalMaterial({ color: '#4fd8d8', roughness: .05, transparent: true, opacity: .5, clearcoat: 1, emissive: '#0a6a70', emissiveIntensity: .7 })), 0, y, 0);
  o.castShadow = false;
  return o;
}), (L, s, inn, e) => { L.forEach((o, i) => { o.rotation.set(.16 * Math.sin(s * 2 + i * 2), s * (i % 2 ? -2.4 : 2.4), .16 * Math.cos(s * 2.3 + i)); o.scale.setScalar(2 - inn); }); if (Math.random() < .3) { const a = rnd(6.283); P(e.pos.x + Math.cos(a) * .85, e.pos.y + rnd(.4, 1.6), e.pos.z + Math.sin(a) * .85, 0, .5, 0, .5, .08, .03, 14, [.6, .92, .95], .8, { add: .3, grav: 6 }); } });
armour('veil', g => [0, 1, 2, 3, 4].map(() => {
  const h = new THREE.Group();
  one(h, lkGeo('gshEye', () => new THREE.SphereGeometry(.15, 18, 12)), lkMat('shEye', () => new THREE.MeshStandardMaterial({ color: '#e8d4c8', roughness: .15, emissive: '#5a0410', emissiveIntensity: .35 })));
  one(h, lkGeo('gshIri', () => new THREE.SphereGeometry(.153, 20, 6, 0, 6.2832, 0, .62).rotateX(Math.PI / 2)), lkMat('shIri', () => gm('#ff2a48', 4))).castShadow = false;
  one(h, lkGeo('gshPup', () => new THREE.SphereGeometry(.156, 14, 4, 0, 6.2832, 0, .27).rotateX(Math.PI / 2)), lkMat('shPup', () => new THREE.MeshBasicMaterial({ color: '#000000' }))).castShadow = false;
  g.add(h);
  return h;
}), (L, s, inn) => L.forEach((h, i) => { const a = s * .9 + i * 1.2566, r = lerp(2, .92, inn), shut = Math.sin(s * 2.1 + i * 1.9) > .96 ? .12 : 1; h.position.set(Math.sin(a) * r, 1.05 + .45 * Math.sin(i * 2.4 + s * .8), Math.cos(a) * r); h.rotation.y = a + .5 * Math.sin(s * 1.7 + i); h.scale.set(1, shut, 1); }));
armour('aegis', g => [
  one(g, lkGeo('gshAeg', () => { const f = new THREE.Shape(); f.moveTo(0, .5); f.quadraticCurveTo(.2, .42, .36, .42); f.quadraticCurveTo(.38, -.2, 0, -.6); f.quadraticCurveTo(-.38, -.2, -.36, .42); f.quadraticCurveTo(-.2, .42, 0, .5); return ringOf(4, .92, 1.05, () => new THREE.ExtrudeGeometry(f, { depth: .05, bevelEnabled: false })); }), lkMat('shAeg', () => new THREE.MeshStandardMaterial({ color: '#ffe08a', metalness: .6, roughness: .25, emissive: '#ffb83a', emissiveIntensity: .8, transparent: true, opacity: .8 }))),
  one(g, lkGeo('gshHal', () => new THREE.TorusGeometry(.34, .025, 8, 40).rotateX(Math.PI / 2).translate(0, 2.45, 0)), lkMat('shHal', () => gm('#ffe9ae', 5)))
], (L, s, inn) => { L[0].rotation.y = s * .8; const k = 1 + (1 - inn) * 1.2; L[0].scale.set(k, 1, k); L[1].position.y = .05 * Math.sin(s * 2); });
armour('plating', g => [
  one(g, lkGeo('gshPlt', () => ringOf(5, .72, 1.02, i => new RoundedBoxGeometry(.62, .78, .07, 2, .03).rotateX(i % 2 ? .06 : -.06).translate(0, i % 2 ? .1 : -.08, 0))), steelM()),
  one(g, lkGeo('gshRiv', () => ringOf(20, .78, 1.02, i => new THREE.SphereGeometry(.035, 8, 6).translate(0, i % 2 ? .3 : -.3, 0))), copM())
], (L, s, inn) => { const n = Math.floor(s / .7), a = (n + easeOut((s / .7 - n) * 3)) * .3142; L.forEach(o => { o.rotation.y = a; const k = 1 + (1 - inn) * 1.4; o.scale.set(k, 1, k); }); });
armour('bloodward', g => [0, 1].map(k => one(g, lkGeo('gshBld' + k, () => ringOf(5, .84, k ? .65 : 1.35, () => new THREE.OctahedronGeometry(.15).scale(.75, k ? 1.7 : 2.3, .75))), lkMat('shBld', () => new THREE.MeshPhysicalMaterial({ color: '#b80c28', roughness: .05, clearcoat: 1, flatShading: true, emissive: '#ff1230', emissiveIntensity: .8 })))), (L, s, inn) => { rows(1.1)(L, s, inn); const b = Math.pow(Math.max(0, Math.sin(s * 6.5)), 6) * .16; for (const o of L) { o.scale.x += b; o.scale.z += b; } });
armour('runeguard', g => [one(g, lkGeo('gshRun', () => ringOf(6, .9, 1.05, () => fuse([new THREE.CylinderGeometry(.012, .075, .95, 4).rotateX(Math.PI).rotateY(.785).scale(1, 1, .4).translate(0, -.12, 0), new THREE.BoxGeometry(.28, .045, .07).translate(0, .38, 0), new THREE.CylinderGeometry(.025, .025, .24, 7).translate(0, .52, 0)]))), lkMat('shRun', () => new THREE.MeshStandardMaterial({ color: '#dbe8ff', metalness: .8, roughness: .2, emissive: '#3a78ff', emissiveIntensity: 1.1 })))], rows(2));
armour('stoneform', g => [.45, .98, 1.5].map((y, k) => {
  const o = one(g, lkGeo('gshFst' + k, () => ringOf(5, .7, y, () => new RoundedBoxGeometry(.56, .4, .2, 2, .05))), lkMat('shFst', () => pbr('rock', '#8a7866')));
  one(o, lkGeo('gshFsr' + k, () => ringOf(5, .81, y, i => fuse([new THREE.BoxGeometry(.03, .24, .012), new THREE.BoxGeometry(.18, .03, .012).rotateZ(i % 2 ? .7 : -.7).translate(0, .05, 0), new THREE.BoxGeometry(.13, .03, .012).translate(0, -.07, 0)]))), lkMat('shFsr', () => gm('#ffb84a', 4))).castShadow = false;
  return o;
}), rows(.3));
armour('dragonscale', g => [0, 1, 2].map(k => one(g, lkGeo('gshScl' + k, () => ringOf(8, .78 + k * .03, 1.52 - k * .4, i => new THREE.CircleGeometry(.22, 6).rotateZ(Math.PI / 2).scale(.95, 1.2, 1).rotateX(-.28).rotateY(k % 2 ? .1 : -.1))), lkMat('shScl' + k % 2, () => new THREE.MeshStandardMaterial({ color: k % 2 ? '#d8862a' : '#b02818', metalness: .75, roughness: .28, emissive: '#7a1c04', emissiveIntensity: .7, side: THREE.DoubleSide, flatShading: true })))), rows(.22));
armour('thickhide', g => [.35, .8, 1.25, 1.65].map((y, k) => one(g, lkGeo('gshHid' + k, () => ringOf(22, .4, y, i => new THREE.ConeGeometry(.055, .5 + (i * 7 % 5) * .05, 4).translate(0, .25, 0).rotateX(1.15 + (i % 3) * .12))), lkMat('shHid' + k % 2, () => new THREE.MeshStandardMaterial({ color: k % 2 ? '#8f99a8' : '#5a6270', roughness: .9, emissive: '#3a5a8a', emissiveIntensity: .35 })))), (L, s, inn) => L.forEach((o, i) => { const k = .4 + .6 * inn + .05 * Math.sin(s * 9 + i); o.scale.set(k, 1, k); }));
armour('toxichide', g => [0, 1].map(k => one(g, lkGeo('gshTox' + k, () => ringOf(9, .7, 1, i => new THREE.SphereGeometry(.1 + (i * 5 % 4) * .025, 12, 9).translate(0, (i * 7 % 9) / 9 * 1.3 - .6 + k * .1, 0).rotateY(k * .35))), lkMat('shTox' + k, () => new THREE.MeshPhysicalMaterial({ color: k ? '#101018' : '#2f7aff', roughness: .1, clearcoat: 1, emissive: k ? '#c4ff1a' : '#0a3ac0', emissiveIntensity: k ? .5 : .7 })))), (L, s, inn, e) => { L.forEach((o, i) => { const k = (2 - inn) * (1 + .05 * Math.sin(s * 5 + i * 3)); o.scale.set(k, 1, k); o.rotation.y = s * .25; }); if (Math.random() < .2) { const a = rnd(6.283); P(e.pos.x + Math.cos(a) * .75, e.pos.y + rnd(.6, 1.6), e.pos.z + Math.sin(a) * .75, 0, 0, 0, .6, .07, .04, 14, EL.venom.l, .95, { hdr: 1.5, grav: 7 }); } });
armour('boneshield', g => [0, 1].map(k => one(g, lkGeo('gshBon' + k, () => ringOf(5, .95, k ? .6 : 1.4, i => BIT.bone[0]().scale(2, 2, 2).rotateZ(i % 2 ? .8 : -.8))), lkMat('bitMbone', BIT.bone[1]))), rows(1.7));
