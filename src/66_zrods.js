// ============================================================ WHAT THE ORIGAMIST AND THE ANGLER CARRY
// Built like the staffs: the hand is at 0, the foot at -1, and spells leave from TIP_Y

// ---- folded things on a stick. turn: how the finished shape is laid before it is put in place
const paperOn = (B, p, N, print, s, turn, x = 0, y = 0, z = 0) => { const f = new Folded(N(), paperMat(print), 2); f.set(1); f.o.scale.setScalar(s); if (turn) f.o.quaternion.copy(turn); f.o.position.set(x, y, z); p.add(f.o); f.o.userData.keep = true; return f; };
const bamboo = r => (y, a) => r * (1 + .16 * Math.pow(Math.max(0, Math.cos(y * 15.7)), 14) - .02 * Math.cos(a * 2));
const cane = (B, c = '#c9b070', top = .7) => { shaft(B, B.wood(c), .02, top, bamboo); band(B, .6, .022, 1.1); };
const CHARMS = [
  // Paper crane: it has never quite been still
  B => {
    cane(B);
    const J = B.joint(B.staff, 0, .93, 0), f = paperOn(B, J, craneNet, '~vermilion', .27, _fold90);
    for (let i = 0; i < 2; i++) { const C = B.joint(B.staff, i ? -.05 : .05, .66, 0); B.add(pipe([[0, 0, 0], [0, -.06, 0], [0, -.12, 0]], flat(.0025), 8, 5), B.leather, 0, 0, 0, C); paperOn(B, C, craneNet, i ? '~indigo' : '~gold', .075, _fold90, 0, -.15, 0); }
    B.add(ball(.017), B.gem, 0, .735, 0);
    return (t, k) => { f.live.wingR = f.live.wingL = Math.sin(t * (3 + k * 12)) * (13 + k * 26); f.step(1 - k * .35, .016, true); J.position.y = .93 + Math.sin(t * 1.7) * .012 + k * .06; J.rotation.y = Math.sin(t * .6) * .3; };
  },
  // Pinwheel: turns faster when something is about to happen
  B => {
    cane(B, '#d8c9a0', .97);   // the stick runs up behind the wheel, and the pin goes through both
    const J = B.joint(B.staff, 0, .93, .05), g = new THREE.Group(), q = new THREE.Quaternion(), L = [];
    J.add(g);
    for (let i = 0; i < 2; i++) { const f = paperOn(B, g, starNet, i ? '~gold' : '~indigo', i ? .15 : .235, q, 0, 0, i ? .03 : 0); f.o.rotation.z = i * .785; L.push(f); }
    B.add(ball(.024), B.gem, 0, 0, .055, J);
    B.add(new THREE.CylinderGeometry(.009, .009, .12, 8).rotateX(Math.PI / 2), B.gold, 0, .93, .0);
    let a = 0, was = 0;
    return (t, k) => { a += clamp(t - was, 0, .1) * (2.2 + k * 26); was = t; g.rotation.z = -a; };
  },
  // War fan: opens as it casts
  B => {
    cane(B, '#5a2a24');
    const J = B.joint(B.staff, 0, .72, 0), L = [], n = 11, red = paperMat('vermilion'), rib = B.plain('#2a1a16', { roughness: .4 });
    for (let i = 0; i < n; i++) { const S = B.joint(J, 0, 0, 0), g = new THREE.BufferGeometry(), w = .036; g.setAttribute('position', new THREE.Float32BufferAttribute([0, .1, 0, w, .4, .012, 0, .42, 0, 0, .1, 0, 0, .42, 0, -w, .4, .012], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([.5 + i * .1, .1, .6 + i * .1, .9, .5 + i * .1, .9, .5 + i * .1, .1, .5 + i * .1, .9, .4 + i * .1, .9], 2)); g.setAttribute('cr', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0], 2)); g.computeVertexNormals(); const o = new THREE.Mesh(g, red); o.castShadow = true; S.add(o); B.add(new RoundedBoxGeometry(.009, .4, .006, 1, .002), rib, 0, .2, -.006, S).castShadow = false; L.push(S); }   // the paper casts the shadow of the whole fan
    B.add(ball(.026), B.gem, 0, .72, .02);
    return (t, k) => { const w = (.8 + Math.sin(t * 1.3) * .06 + k * .55); L.forEach((S, i) => { S.rotation.z = -(i / (n - 1) - .5) * 2 * w; }); J.rotation.y = Math.sin(t * .8) * .2; };
  },
  // Paper parasol: eight panels of the same sheet
  B => {
    cane(B, '#7a3a2a', .98);
    const J = B.joint(B.staff, 0, .98, 0), n = 10, R = .34, pos = [], uv = [], cr = [], A = i => [Math.cos(i / n * 6.283) * R, -.13, Math.sin(i / n * 6.283) * R], mid = i => [Math.cos((i + .5) / n * 6.283) * R * .97, -.105, Math.sin((i + .5) / n * 6.283) * R * .97];
    for (let i = 0; i < n; i++) for (const [a, b] of [[A(i), mid(i)], [mid(i), A(i + 1)]]) { pos.push(0, .06, 0, ...b, ...a); uv.push(.5, .5, .5 + b[0] * 1.5, .5 + b[2] * 1.5, .5 + a[0] * 1.5, .5 + a[2] * 1.5); cr.push(0, 0, 0, 0, 1, 0); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('cr', new THREE.Float32BufferAttribute(cr, 2)); g.computeVertexNormals();
    const o = new THREE.Mesh(g, paperMat('cream')); o.castShadow = true; J.add(o);
    for (let i = 0; i < n; i++) { const a = i / n * 6.283; B.add(pipe([[0, -.13, 0], [Math.cos(a) * .15, -.05, Math.sin(a) * .15], [Math.cos(a) * R * .98, -.135, Math.sin(a) * R * .98]], flat(.0035), 10, 5), B.plain('#3a1a12'), 0, 0, 0, J); }
    B.add(lathe([[0, .11], [.014, .09], [.02, .07], [.012, .05], [0, .05]], 14), B.gold, 0, 0, 0, J);
    B.add(ball(.018), B.gem, 0, -.14, 0, J);
    return (t, k) => { J.rotation.y = t * .5 + k * 3; J.position.y = .98 + Math.sin(t * 1.4) * .006; };
  },
  // Paper lantern: pleated, and lit from inside
  B => {
    cane(B, '#3a2a24', .62);
    B.add(pipe([[0, .6, 0], [0, .82, 0], [.03, 1.02, 0], [.13, 1.08, 0], [.19, 1.02, 0]], taper(.018, .008), 34, 8), B.wood('#3a2a24'));
    const H = B.joint(B.staff, .19, 1.02, 0), skinM = B.plain('#fff0d0', { emissive: '#ff9a3a', emissiveIntensity: 1.1, roughness: .8, side: THREE.DoubleSide });
    B.add(facet(lathe(Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [(.045 + .1 * Math.sin(t * Math.PI)) * (i % 2 ? 1 : .9), -.1 - t * .26]; }), 14)), skinM, 0, 0, 0, H);
    for (const y of [-.095, -.365]) B.add(new THREE.CylinderGeometry(.052, .052, .018, 18), B.gold, 0, y, 0, H);
    B.add(pipe([[0, 0, 0], [0, -.05, 0], [0, -.09, 0]], flat(.003), 6, 5), B.leather, 0, 0, 0, H);
    B.add(ball(.022), B.gem, 0, -.4, 0, H);
    B.add(new THREE.ConeGeometry(.016, .12, 8, 1, true), matt(B, '#c8281f', { side: THREE.DoubleSide }), 0, -.47, 0, H);
    return (t, k) => { dangle(H, Math.sin(t * 1.3) * .08, Math.sin(t * 1.9) * .1 + k * .4); skinM.emissiveIntensity = 1 + Math.sin(t * 7) * .12 + k * 2; };
  },
  // Little dragon: coiled round the top, watching
  B => {
    cane(B, '#2a2430');
    const n = 12, L = [], J = B.joint(B.staff, 0, 0, 0);
    for (let i = 0; i < n; i++) { const f = paperOn(B, J, () => dragonNet(9), 'scales', .062 * (1 - i / n * .6)), a = 1.57 + i * .56, y = 1.0 - i * .034, r = .075; f.o.quaternion.copy(new THREE.Quaternion().setFromEuler(new THREE.Euler(.2, -a, 0, 'YXZ')).multiply(_fold90)); f.o.position.set(Math.cos(a) * r, y, Math.sin(a) * r); L.push(f); }
    const H = B.joint(B.staff, 0, 1.07, .05); paperOn(B, H, dragonHeadNet, 'scales', .1, _fold90); paperOn(B, H, dragonJawNet, 'vermilion', .09, _fold90, 0, -.035, 0);
    for (const s of [-1, 1]) B.add(ball(.0085, 8, 6), B.glow, s * .05, .008, .02, H);
    return (t, k) => { H.rotation.set(Math.sin(t * 1.1) * .12 - k * .4, Math.sin(t * .7) * .6, 0); H.position.y = 1.07 + k * .04; J.rotation.y = Math.sin(t * .5) * .1; };
  }
];

// ---- rods. The line runs up through the rings, over the end, and holds a float that swings
function rodParts(B, top, o = {}) {
  const line = B.plain('#c8f8ff', { emissive: '#7ae8ff', emissiveIntensity: 1.1, roughness: .3 }), [tx, ty, tz] = top, spool = B.joint(B.staff, 0, .22, .052), H = B.joint(B.staff, tx, ty, tz), L = o.hang || .3;
  // the reel
  B.add(new THREE.CylinderGeometry(.044, .044, .05, 22).rotateZ(Math.PI / 2), B.steel, 0, 0, 0, spool);
  B.add(new THREE.CylinderGeometry(.034, .034, .056, 20).rotateZ(Math.PI / 2), line, 0, 0, 0, spool);
  for (const s of [-1, 1]) B.add(new THREE.CylinderGeometry(.05, .05, .007, 24).rotateZ(Math.PI / 2), B.gold, s * .03, 0, 0, spool);
  B.add(new THREE.BoxGeometry(.008, .075, .012).translate(0, .022, 0), B.steel, .042, 0, 0, spool);
  B.add(ball(.012, 10, 8), B.gem, .052, .054, 0, spool);
  B.add(new RoundedBoxGeometry(.018, .12, .03, 2, .006), B.gold, 0, .22, .026);
  for (const [y, z] of o.rings || [[.42, .03], [.6, .034], [.78, .036]]) { B.add(new THREE.TorusGeometry(.0125, .003, 6, 16).rotateX(Math.PI / 2), B.gold, 0, y, z); B.add(new THREE.CylinderGeometry(.0028, .0028, .02, 5).rotateX(Math.PI / 2), B.gold, 0, y, z - .02); }
  B.add(pipe([[0, .25, .05], ...(o.rings || [[.42, .03], [.6, .034], [.78, .036]]).map(([y, z]) => [0, y, z]), [tx, ty, tz]], flat(.0022), 40, 5), line);
  B.add(new THREE.CylinderGeometry(.002, .002, L, 5).translate(0, -L / 2, 0), line, 0, 0, 0, H);
  (o.float || ((p, y) => {   // a red and white float over a small hook
    B.add(new THREE.SphereGeometry(.03, 16, 8, 0, 6.3, 0, 1.571), B.plain('#ff4a34', { roughness: .25 }), 0, y, 0, p); B.add(new THREE.SphereGeometry(.03, 16, 8, 0, 6.3, 1.571, 1.571), B.plain('#fff8ec', { roughness: .25 }), 0, y, 0, p);
    B.add(pipe([[0, y - .03, 0], [0, y - .075, 0], [.012, y - .1, 0], [.026, y - .09, 0], [.024, y - .07, 0]], flat(.0035), 18, 6), B.steel, 0, 0, 0, p);
  }))(H, -L);
  let a = 0, was = 0;
  return (t, k) => { a += clamp(t - was, 0, .1) * (.3 + k * 30); was = t; spool.rotation.x = -a; H.rotation.set(Math.sin(t * 1.5) * .12 - k * .8, 0, Math.sin(t * 2.1) * .16); };
}
const rodPole = (B, mat, r0, r1, end, rf = () => 1) => B.add(pipe([[0, -.93, 0], [0, -.4, 0], [0, .2, 0], [0, .62, .004], [0, .86, .03], end], (t, a) => lerp(r0, r1, Math.pow(t, .8)) * rf(t, a), 90, 10), mat);
const buttEnd = (B, r) => { foot(B, r, straight); grip(B, -.13, .13, r, straight); grip(B, .3, .4, r * .92, straight); };
const RODS = [
  // Bamboo: older than its owner
  B => { rodPole(B, B.wood('#d2b468'), .023, .008, [0, 1.06, .13], t => 1 + .2 * Math.pow(Math.max(0, Math.cos(t * 62)), 16)); buttEnd(B, .023); for (const y of [.55, .74]) B.add(new THREE.CylinderGeometry(.02, .02, .03, 14), matt(B, '#c8281f'), 0, y, y > .7 ? .012 : .002); return rodParts(B, [0, 1.06, .13], { rings: [[.42, .03], [.62, .03], [.84, .046]] }); },
  // Deep-sea: steel, brass, and a reel for something large
  B => {
    const dark = B.plain('#1c3a4a', { metalness: .6, roughness: .3 });
    rodPole(B, dark, .027, .011, [0, 1.04, .1]); buttEnd(B, .027);
    for (const y of [.5, .66, .8]) B.add(new THREE.TorusGeometry(.021 - (y - .5) * .02, .005, 8, 22).rotateX(Math.PI / 2), B.gold, 0, y, y > .75 ? .02 : .003);
    B.add(new THREE.CylinderGeometry(.07, .07, .085, 28).rotateZ(Math.PI / 2), B.gold, 0, .22, .075); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) B.add(ball(.007, 8, 6), B.steel, s * .044, .22 + Math.sin(i * 1.047) * .052, .075 + Math.cos(i * 1.047) * .052);
    return rodParts(B, [0, 1.04, .1], { hang: .22, rings: [[.42, .034], [.6, .036], [.8, .05]], float: (p, y) => { for (let i = 0; i < 3; i++) { const q = i * 2.094, c = Math.cos(q), s = Math.sin(q); B.add(pipe([[0, y + .03, 0], [0, y - .05, 0], [c * .02, y - .1, s * .02], [c * .055, y - .085, s * .055], [c * .055, y - .045, s * .055]], taper(.007, .003), 22, 7), B.steel, 0, 0, 0, p); } B.add(ball(.018), B.gem, 0, y + .03, 0, p); } });
  },
  // Coral: it is still growing
  B => {
    const c = B.plain('#ff7f6a', { roughness: .55, emissive: '#7a1e14', emissiveIntensity: .4 });
    rodPole(B, c, .025, .01, [0, 1.05, .1], (t, a) => 1 + .13 * Math.sin(a * 3 + t * 40) * Math.sin(t * 23)); buttEnd(B, .025);
    const R = seeded(6); for (let i = 0; i < 9; i++) { const y = .48 + i * .055, a = i * 2.4, L = .1 - i * .006, x = Math.cos(a), z = Math.sin(a), y2 = y + L; B.add(pipe([[x * .012, y, z * .012], [x * L * .6, y + L * .4, z * L * .6], [x * L * .8, y2, z * L * .8]], taper(.0125, .006), 14, 7), c); B.add(pipe([[x * L * .5, y + L * .35, z * L * .5], [x * L * 1.05, y + L * .55, z * L * .9 + .02]], taper(.009, .005), 8, 6), c); if (R() < .6) B.add(ball(.009, 8, 6), B.gem, x * L * .8, y2 + .004, z * L * .8); }
    return rodParts(B, [0, 1.05, .1], { float: (p, y) => { B.add(ball(1, 16, 10).scale(.036, .03, .034), B.plain('#f2e6ff', { roughness: .15, metalness: .2 }), 0, y, 0, p); B.add(ball(.012), B.gem, 0, y - .045, 0, p); } });
  },
  // Fishbone: a spine, all the way up
  B => {
    const b = matt(B, '#efe6cf', { roughness: .5 });
    rodPole(B, b, .018, .008, [0, 1.05, .11]); buttEnd(B, .02);
    for (let i = 0; i < 15; i++) { const y = .42 + i * .036, z = y > .7 ? (y - .7) * .16 : 0, L = .1 * Math.sin(Math.PI * (i + 2) / 18) + .02; B.add(ball(1, 10, 8).scale(.019, .012, .019), b, 0, y, z); for (const s of [-1, 1]) B.add(pipe([[0, y, z], [s * L * .6, y + .012, z + .01], [s * L, y - .012, z + .024]], taper(.0052, .0015), 10, 5), b); }
    return rodParts(B, [0, 1.05, .11], { rings: [[.42, .03], [.6, .034], [.82, .056]], float: (p, y) => { B.add(bonesGeo().clone().scale(.17, .17, .17).rotateX(Math.PI / 2), b, 0, y - .02, 0, p); B.add(ball(.012), B.gem, 0, y + .06, 0, p); } });
  },
  // Lantern: borrowed from something that lives a long way down
  B => {
    const k = B.plain('#3a2436', { roughness: .6 });
    rodPole(B, k, .027, .01, [0, 1.07, .16], (t, a) => 1 + .1 * Math.sin(a * 5 + t * 30)); buttEnd(B, .027);
    for (let i = 0; i < 6; i++) B.add(new THREE.ConeGeometry(.007, .05, 5).rotateX(-1.1), matt(B, '#c8a89a'), 0, .5 + i * .07, -.03 + (i > 3 ? (i - 3) * .012 : 0));
    const lamp = B.plain('#c8fff4', { emissive: '#5affe0', emissiveIntensity: 3, roughness: .2 });
    const f = rodParts(B, [0, 1.07, .16], { hang: .2, float: (p, y) => { B.add(ball(.042, 18, 12), lamp, 0, y - .02, 0, p); for (let i = 0; i < 5; i++) { const a = i * 1.257; B.add(pipe([[0, y + .025, 0], [Math.cos(a) * .035, y + .02, Math.sin(a) * .035], [Math.cos(a) * .05, y - .03, Math.sin(a) * .05]], taper(.006, .002), 10, 5), k, 0, 0, 0, p); } } });
    return (t, q) => { f(t, q); lamp.emissiveIntensity = 2.6 + Math.sin(t * 3) * .7 + q * 5; };
  },
  // Trident gaff: for when the fish is not impressed
  B => {
    const g = B.metal('#e8c05a');
    B.add(pipe([[0, -.93, 0], [0, 0, 0], [0, .74, 0]], flat(.022), 40, 10), B.wood('#2c5a68')); buttEnd(B, .022);
    B.add(lathe([[.022, .7], [.04, .72], [.034, .75], [.046, .77], [.03, .8], [0, .8]], 22), g);
    for (const s of [-1, 0, 1]) { B.add(pipe(s ? [[0, .78, 0], [s * .07, .8, 0], [s * .085, .88, 0], [s * .075, 1.05, 0]] : [[0, .78, 0], [0, .9, 0], [0, 1.12, 0]], taper(.013, .008), 24, 8), g); const y = s ? 1.05 : 1.12, x = s * .075; B.add(new THREE.ConeGeometry(.018, .08, 4).scale(1, 1, .45), g, x, y + .03, 0); }
    B.add(stone(.022), B.gem, 0, .85, .016);
    return rodParts(B, [.075, 1.03, .012], { hang: .24, rings: [[.42, .03], [.6, .03]] });
  }
];
CARRIED.paper = CHARMS;
CARRIED.angler = RODS;
