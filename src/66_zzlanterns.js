// ============================================================ WHAT THE LANTERNKEEPER AND THE RUNESMITH CARRY
// Built like the staffs: the hand is at 0, the foot at -1, and spells leave from TIP_Y

// ---- lanterns. The crook leans forward over a hook, and the lantern hangs from it at TIP_Y
const crookArm = [[0, .62, 0], [0, .86, -.02], [0, 1.1, -.03], [0, 1.27, .03], [0, 1.31, .13], [0, 1.25, .2]];
function lampCrook(B, wood) {
  shaft(B, B.wood(wood), .026, .66, barkR);
  band(B, .6, .03, 1.5);
  B.add(pipe(crookArm, t => lerp(.024, .011, t), 50, 10), B.iron);
  B.add(pipe([[0, .84, -.02], [0, .98, .06], [0, 1.14, .08], [0, 1.24, .05]], taper(.009, .006), 26, 7), B.iron);
  for (const [y, z] of [[.82, -.015], [1.24, .015]]) B.add(new THREE.TorusGeometry(.026, .006, 7, 20).rotateX(Math.PI / 2), B.gold, 0, y, z);
  const H = B.joint(B.staff, 0, 1.24, .2);
  B.add(new THREE.TorusGeometry(.02, .005, 6, 18), B.gold, 0, -.015, 0, H).rotation.y = Math.PI / 2;
  B.add(new THREE.TorusGeometry(.018, .005, 6, 18), B.gold, 0, -.045, 0, H);
  return H;
}
// the flame inside, and how it moves. y: where its foot is, s: size
function lampFlame(B, H, y, s) {
  const a = B.joint(H, 0, y, 0), b = B.joint(H, 0, y, 0);
  B.add(lathe([[0, 0], [.035, .012], [.058, .05], [.054, .09], [.03, .14], [.01, .18], [0, .2]].map(([r, h]) => [r * s, h * s]), 18), B.gem, 0, 0, 0, a);
  B.add(lathe([[0, .012], [.02, .025], [.028, .05], [.014, .085], [0, .11]].map(([r, h]) => [r * s, h * s]), 12), B.glow, 0, 0, .028 * s, b);
  return (t, k) => {
    dangle(H, Math.sin(t * 1.35 + 1) * .09 - k * .3, Math.sin(t * 1.8) * .1);
    a.scale.set(1 + Math.sin(t * 9) * .07, 1 + Math.sin(t * 11.3) * .1 + Math.sin(t * 6.1) * .07 + k * .35, 1 + Math.cos(t * 8.2) * .07);
    b.scale.set(1, 1 + Math.sin(t * 14.7) * .16 + k * .3, 1);
  };
}
const hexRoof = (B, H, r, y, h) => B.add(facet(new THREE.LatheGeometry([[0, h], [r * .16, h * .92], [r * .3, h * .5], [r * 1.14, 0], [r * 1.1, -.018], [0, -.012]].reverse().map(q => new THREE.Vector2(...q)), 6)), B.iron, 0, y, 0, H);
const LANTERNS = [
  // Ghost lantern: a wrought-iron cage, too large for one hand and carried anyway
  B => {
    const H = lampCrook(B, '#4b3a46');
    hexRoof(B, H, .13, -.15, .09);
    B.add(facet(new THREE.LatheGeometry([[0, .02], [.13, .02], [.145, 0], [.12, -.03], [.05, -.05], [0, -.07]].reverse().map(q => new THREE.Vector2(...q)), 6)), B.iron, 0, -.47, 0, H);
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + .52; B.add(pipe([polar(.125, a, -.15), polar(.142, a, -.24), polar(.142, a, -.36), polar(.125, a, -.46)], flat(.0075), 14, 6), B.iron, 0, 0, 0, H); B.add(new THREE.ConeGeometry(.01, .045, 6), B.gold, ...polar(.142, a, -.135), H); }
    for (const y of [-.2, -.42]) B.add(new THREE.TorusGeometry(.137, .006, 6, 30).rotateX(Math.PI / 2), B.gold, 0, y, 0, H);
    return lampFlame(B, H, -.44, 1.15);
  },
  // Ship's lantern: brass, round, and it has been overboard twice
  B => {
    const H = lampCrook(B, '#6a4a30'), glass = B.plain('#e8fbff', { roughness: .05, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide });
    B.add(lathe([[0, -.08], [.03, -.082], [.05, -.1], [.045, -.12], [.075, -.135], [.12, -.165], [.115, -.18], [0, -.18]].reverse(), 28), B.gold, 0, 0, 0, H);
    B.add(lathe([[0, -.5], [.11, -.5], [.13, -.48], [.13, -.45], [.105, -.43], [.09, -.42], [0, -.42]], 28), B.gold, 0, 0, 0, H);
    B.add(lathe([[.095, -.42], [.13, -.36], [.138, -.3], [.13, -.24], [.1, -.18]], 28), glass, 0, 0, 0, H);
    for (const y of [-.25, -.35]) B.add(new THREE.TorusGeometry(.142, .006, 6, 34).rotateX(Math.PI / 2), B.gold, 0, y, 0, H);
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + .785; B.add(pipe([polar(.11, a, -.18), polar(.148, a, -.3), polar(.12, a, -.43)], flat(.006), 14, 6), B.gold, 0, 0, 0, H); }
    return lampFlame(B, H, -.41, 1.05);
  },
  // Stained glass: whatever colour you need it to be
  B => {
    const H = lampCrook(B, '#3a3046'), cols = ['#ff6a5a', '#ffc24a', '#5ad0a0', '#5aa8ff', '#b07aff', '#ff8ad0'];
    hexRoof(B, H, .15, -.15, .11);
    cols.forEach((c, i) => { const m = B.plain(c, { emissive: c, emissiveIntensity: .75, roughness: .2, transparent: true, opacity: .72, side: THREE.DoubleSide }), a = i * 1.047, g = new THREE.PlaneGeometry(.142, .29).translate(0, 0, .124).rotateY(a); B.add(g, m, 0, -.31, 0, H); B.add(new THREE.CylinderGeometry(.007, .007, .3, 6), B.iron, ...polar(.143, a, -.31), H); });
    for (const y of [-.31]) B.add(new THREE.TorusGeometry(.143, .005, 5, 6).rotateX(Math.PI / 2), B.iron, 0, y, 0, H);
    B.add(facet(new THREE.CylinderGeometry(.155, .12, .05, 6)), B.iron, 0, -.48, 0, H);
    B.add(ball(.02), B.gold, 0, -.52, 0, H);
    return lampFlame(B, H, -.45, .95);
  },
  // Pumpkin: seasonal, and always in season
  B => {
    const H = lampCrook(B, '#5a4a2a'), skin2 = B.plain('#e8761c', { roughness: .55 }), hole = B.plain('#fff0b0', { emissive: '#ffb030', emissiveIntensity: 4 }), g = new THREE.SphereGeometry(.17, 40, 24), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 - .1 * Math.pow(Math.abs(Math.cos(a * 4)), 6); p.setXYZ(i, p.getX(i) * k * 1.08, p.getY(i) * .86, p.getZ(i) * k * 1.08); }
    g.computeVertexNormals();
    B.add(g, skin2, 0, -.3, 0, H);
    B.add(pipe([[0, -.16, 0], [.01, -.11, 0], [.03, -.07, .01]], taper(.026, .016), 12, 7), B.plain('#5a7a2a'), 0, 0, 0, H);
    for (const s of [-1, 1]) B.add(new THREE.CylinderGeometry(.034, .034, .02, 3).rotateX(Math.PI / 2), hole, s * .068, -.27, .164, H);
    B.add(plate2([[-.09, 0], [-.055, -.028], [-.035, -.008], [-.01, -.035], [.015, -.01], [.04, -.03], [.09, 0], [.05, -.055], [0, -.065], [-.05, -.055]]), hole, 0, -.33, .17, H);
    B.add(ball(.05), B.gem, 0, -.2, 0, H);
    const f = lampFlame(B, H, -.19, .5);
    return (t, k) => { f(t, k); hole.emissiveIntensity = 3.4 + Math.sin(t * 9) * .5 + Math.sin(t * 14) * .4 + k * 5; };
  },
  // Firefly jar: they know the way
  B => {
    const H = lampCrook(B, '#5f6a3a'), glass = B.plain('#eaffd8', { roughness: .04, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide });
    B.add(lathe([[0, -.5], [.11, -.5], [.135, -.48], [.138, -.28], [.125, -.22], [.085, -.18], [.085, -.14]], 30), glass, 0, 0, 0, H);
    B.add(new THREE.CylinderGeometry(.095, .095, .045, 26), B.wood('#a07a4a'), 0, -.125, 0, H);
    B.add(pipe([[-.09, -.12, 0], [-.05, -.05, 0], [0, -.04, 0], [.05, -.05, 0], [.09, -.12, 0]], flat(.005), 20, 6), B.gold, 0, 0, 0, H);
    for (let i = 0; i < 5; i++) { const a = i * 1.257; B.add(new THREE.CircleGeometry(.05, 6).scale(.5, 1, 1).rotateX(-.5).rotateY(a), B.plain('#6fa03a', { side: THREE.DoubleSide }), ...polar(.05, a, -.465), H); }
    const L = Array.from({ length: 7 }, () => { const J = B.joint(H, 0, -.34, 0); B.add(ball(.0165, 10, 8), B.gem, 0, 0, 0, J); return J; });
    return (t, k) => { dangle(H, Math.sin(t * 1.35 + 1) * .09 - k * .3, Math.sin(t * 1.8) * .1); L.forEach((J, i) => { const a = t * (1.1 + i * .17) * (i % 2 ? 1 : -1) * (1 + k) + i * 2.4; J.position.set(Math.cos(a) * .08, -.34 + Math.sin(t * 1.3 + i * 1.9) * .1, Math.sin(a * 1.2) * .08); J.scale.setScalar(.75 + .45 * Math.sin(t * 4 + i * 2.1) + k * .7); }); };
  },
  // Moon cage: somebody caught a small one
  B => {
    const H = lampCrook(B, '#3a3f5a'), m = B.joint(H, 0, -.32, 0);
    for (let i = 0; i < 3; i++) B.add(new THREE.TorusGeometry(.165, .007, 7, 44), B.gold, 0, -.32, 0, H).rotation.y = i * 1.047;
    B.add(new THREE.TorusGeometry(.167, .009, 7, 44).rotateX(Math.PI / 2), B.gold, 0, -.32, 0, H);
    for (const y of [-.15, -.49]) B.add(ball(.022), B.gold, 0, y, 0, H);
    const g = new THREE.SphereGeometry(.098, 30, 22), p = g.attributes.position, R = seeded(4), C = Array.from({ length: 12 }, () => v3(R() - .5, R() - .5, R() - .5).setLength(.098));
    for (let i = 0; i < p.count; i++) { _a.set(p.getX(i), p.getY(i), p.getZ(i)); let k = 1; for (const c of C) { const d = _a.distanceTo(c); if (d < .034) k -= .06 * (1 - d / .034); } p.setXYZ(i, _a.x * k, _a.y * k, _a.z * k); }
    g.computeVertexNormals();
    B.add(g, B.gem, 0, 0, 0, m);
    for (let i = 0; i < 3; i++) B.add(ball(.009), B.glow, ...polar(.13, i * 2.094, (i - 1) * .05), m);
    return (t, k) => { dangle(H, Math.sin(t * 1.35 + 1) * .09 - k * .3, Math.sin(t * 1.8) * .1); m.rotation.y = t * .7; m.scale.setScalar(1 + k * .25); };
  }
];
// a flat shape cut from corners, for the pumpkin's grin
const plate2 = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return plate(s, .012, .002); };

// ---- hammers. The head sits across the top of a stout haft
function haftOf(B, wood, r = .03) {
  shaft(B, B.wood(wood), r, .84);
  band(B, .6, r + .004, 1.4);
  band(B, .78, r + .004, 1.6);
}
const runeOn = (B, x, y, z, n, s = .04, p) => B.add(new THREE.TorusGeometry(s, s * .2, 5, n), B.gem, x, y, z, p);
const HAMMERS = [
  // Rune hammer: the first thing any of them makes
  B => {
    haftOf(B, '#6a4028');
    B.add(new RoundedBoxGeometry(.4, .23, .23, 3, .025), B.steel, 0, .97, 0);
    for (const s of [-1, 1]) { B.add(new RoundedBoxGeometry(.055, .27, .27, 2, .018), B.gold, s * .185, .97, 0); for (const x of [-1, 0, 1]) runeOn(B, x * .1, .97, s * .118, 3 + (x + 1) * (x + 2), .034); }
    B.add(new THREE.ConeGeometry(.045, .1, 6), B.gold, 0, 1.13, 0);
    return () => { };
  },
  // Sledge: no nonsense
  B => {
    haftOf(B, '#9a7040', .032);
    B.add(facet(new THREE.CylinderGeometry(.125, .125, .36, 8).rotateZ(Math.PI / 2)), B.iron, 0, .96, 0);
    for (const s of [-1, 1]) { B.add(facet(new THREE.CylinderGeometry(.145, .135, .06, 8).rotateZ(s * Math.PI / 2)), B.steel, s * .2, .96, 0); runeOn(B, s * .236, .96, 0, 6, .06).rotation.y = Math.PI / 2; }
    return () => { };
  },
  // Thunder maul: a wedge on one side for the difficult days
  B => {
    haftOf(B, '#3a3448');
    B.add(new RoundedBoxGeometry(.2, .3, .24, 3, .03), B.steel, .1, .97, 0);
    B.add(plate2b([[0, .13], [-.12, .16], [-.27, .24], [-.31, .0], [-.27, -.24], [-.12, -.16], [0, -.13]], .07), B.steel, 0, .97, 0);
    B.add(new RoundedBoxGeometry(.05, .34, .28, 2, .02), B.gold, .195, .97, 0);
    for (const s of [-1, 1]) { runeOn(B, .09, .97, s * .124, 4, .055); B.add(pipe([[.16, 1.05, s * .126], [.02, .98, s * .126], [.06, .94, s * .126], [-.13, .9, s * .05]], flat(.007), 12, 5), B.gem); }
    return () => { };
  },
  // Anvil on a stick: saves carrying two things
  B => {
    haftOf(B, '#6a4a30', .034);
    B.add(plate2b([[-.22, .15], [.17, .15], [.36, .12], [.17, .05], [.08, .02], [.07, -.08], [.14, -.13], [-.14, -.13], [-.07, -.08], [-.08, .02], [-.22, .05]], .18), B.iron, 0, .98, 0);
    for (const s of [-1, 1]) runeOn(B, -.03, 1.075, s * .105, 5, .03);
    B.add(new RoundedBoxGeometry(.4, .012, .16, 1, .004), B.steel, -.02, 1.142, 0);
    return () => { };
  },
  // Star-iron: it fell from somewhere, and it is still warm
  B => {
    haftOf(B, '#2a2430');
    const J = B.joint(B.staff, 0, .99, 0), g = facet(new THREE.IcosahedronGeometry(.17, 1)), p = g.attributes.position, R = seeded(8), K = new Map();
    for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(q => q.toFixed(3)).join(); if (!K.has(k)) K.set(k, .82 + R() * .34); const q = K.get(k); p.setXYZ(i, p.getX(i) * q * 1.2, p.getY(i) * q, p.getZ(i) * q); }
    B.add(facet(g), B.iron, 0, 0, 0, J);
    for (let i = 0; i < 7; i++) { const a = i * 2.4, h = -.09 + i * .03, r = .165; B.add(stone(.022, .034), B.gem, Math.cos(a) * r * 1.1, h, Math.sin(a) * r, J); }
    const O = B.joint(B.staff, 0, .99, 0);
    for (let i = 0; i < 4; i++) B.add(facet(new THREE.TetrahedronGeometry(.024)), B.iron, ...polar(.25, i * 1.571, (i % 2 - .5) * .1), O);
    return (t, k) => { O.rotation.y = t * (.8 + k * 6); };
  },
  // Clockwork: winds itself up between blows
  B => {
    haftOf(B, '#7a4a2a');
    const cop = B.metal('#d07a48');
    B.add(new THREE.CylinderGeometry(.115, .115, .34, 26).rotateZ(Math.PI / 2), cop, 0, .97, 0);
    for (const s of [-1, 1]) { B.add(new THREE.CylinderGeometry(.135, .135, .05, 26).rotateZ(Math.PI / 2), B.gold, s * .18, .97, 0); for (let i = 0; i < 8; i++) { const a = i * .785; B.add(ball(.011, 8, 6), B.steel, s * .207, .97 + Math.sin(a) * .1, Math.cos(a) * .1); } }
    const L = [-1, 1].map(s => { const J = B.joint(B.staff, 0, .97, s * .13); B.add(new THREE.CylinderGeometry(.062, .062, .02, 20).rotateX(Math.PI / 2), B.gold, 0, 0, 0, J); for (let i = 0; i < 10; i++) { const a = i * .628; B.add(new THREE.BoxGeometry(.018, .02, .02), B.gold, Math.cos(a) * .067, Math.sin(a) * .067, 0, J).rotation.z = a; } B.add(ball(.022), B.gem, 0, 0, s * .012, J); return J; });
    let a = 0, was = 0;
    return (t, k) => { a += clamp(t - was, 0, .1) * (1 + k * 22); was = t; L[0].rotation.z = a; L[1].rotation.z = -a; };
  }
];
// a thick shape cut from corners
const plate2b = (pts, d) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return plate(s, d, .012); };
CARRIED.lamp = LANTERNS;
CARRIED.smith = HAMMERS;
