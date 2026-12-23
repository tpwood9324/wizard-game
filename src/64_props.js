// ============================================================ WHAT THE ODD CLASSES CARRY
// Six spoons, six instruments, six poisons and six needles. Built with the same parts as the staffs, and held the same way:
// the foot is at -1, the head starts near .7, and spells leave from TIP_Y.
const into = (B, parent) => Object.assign(Object.create(B), { add: (g, m, x, y, z, p) => B.add(g, m, x, y, z, p || parent) });   // the same kit, but everything lands in parent
const matt = (B, c, o = {}) => B.plain(c, Object.assign({ roughness: .85 }, o));
const ball = (r, w = 14, h = 10) => new THREE.SphereGeometry(r, w, h);
const coil = (y0, y1, r, turns, a0 = 0, n = turns * 10) => { const v = []; for (let i = 0; i <= n; i++) { const t = i / n; v.push(polar(typeof r === 'function' ? r(t) : r, a0 + t * turns * 6.2832, lerp(y0, y1, t))); } return v; };
const ends = (t, k = 8) => Math.min(1, t * k) * Math.min(1, (1 - t) * k);   // rounds off both ends of a pipe
const pole = (B, mat, rf) => { shaft(B, mat, .025, .7, rf || smoothR); band(B, .6, .026, 1.3); };
// a neat metal cup on the end of the pole, for whatever sits on top
const socket = (B, y = .68, r = .04) => B.add(lathe([[.024, y - .05], [.032, y - .042], [.027, y - .026], [r * .8, y], [r, y + .022], [r * .94, y + .034], [0, y + .036]], 24), B.gold);

// a hollow oval hollowBowl that faces +z
function hollowBowl(rx, ry, deep, thick) {
  const g = new THREE.SphereGeometry(1, 40, 26), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setXYZ(i, p.getX(i) * rx, p.getY(i) * ry, z > 0 ? -deep * Math.pow(z, .8) : -.008 + (deep + thick) * z); }
  g.computeVertexNormals(); return g;
}
// things that rise and burst, over and over. spots is a list of [x, y, z, size]
function bubbles(B, m, spots, parent) {
  const L = spots.map(([x, y, z, s]) => { const J = B.joint(parent || B.staff, x, y, z); B.add(ball(s, 12, 8), m, 0, 0, 0, J); return J; });
  return (t, k) => L.forEach((J, i) => { const q = (t * (.55 + i * .13) + i * .37) % 1; J.scale.setScalar(Math.max(.01, q < .85 ? Math.sin(q / .85 * 1.7) : (1 - q) * 5) * (1 + k * .6)); });
}
// a musical note about .1 tall. two: a pair joined by a beam
function noteAt(B, m, p, x, y, z, s = 1, two = false) {
  const G2 = new THREE.Group(); G2.position.set(x, y, z); G2.scale.setScalar(s); p.add(G2);
  for (const q of two ? [-.026, .026] : [0]) { B.add(ball(.017, 12, 8).scale(1.25, .85, .7).rotateZ(.4), m, q - .015, -.04, 0, G2); B.add(new THREE.CylinderGeometry(.0034, .0034, .09, 6), m, q + .0035, .008, 0, G2); }
  if (two) B.add(new THREE.BoxGeometry(.059, .015, .006), m, .0035, .05, 0, G2); else B.add(pipe([[.004, .052, 0], [.022, .03, 0], [.034, .01, 0], [.028, -.012, 0]], taper(.0065, .001), 10, 5), m, 0, 0, 0, G2);
  return G2;
}

// ============================================================ GASTROMANCER
const SPOONS = [
  // Wooden spoon: carved, well used, and full to the brim
  B => {
    const w = B.wood('#e2b27c');
    shaft(B, w, .026, .6, r => (y, a) => r * (1 + (y > -.75 && y < -.25 ? .13 * Math.sin(a * 2 + y * 34) : 0)));
    B.add(pipe([[0, .56, 0], [0, .66, -.004], [0, .74, -.014], [0, .82, -.03]], (t, a) => lerp(.028, .042, t) * (1 + .25 * t * Math.abs(Math.cos(a))), 20, 12), w);
    band(B, .56, .028, 1.4);
    B.add(hollowBowl(.128, .188, .064, .022), w, 0, .955, .01);
    B.add(new THREE.TorusGeometry(1, .062, 8, 44).scale(.125, .185, .19), w, 0, .955, .01);
    B.add(ball(1, 30, 16).scale(.106, .158, .012), B.ice, 0, .955, -.016);
    // it has started to run over
    for (const [x, L] of [[-.03, .1], [.028, .06], [.062, .035]]) { const y0 = .955 - .187 * Math.sqrt(1 - (x / .127) ** 2); B.add(pipe([[x, y0 + .03, .002], [x, y0 + .002, .02], [x, y0 - L * .5, .014], [x, y0 - L, .012]], t => lerp(.0095, .007, t) * Math.min(1, t * 5 + .3) + .006 * Math.exp(-(((t - .93) / .09) ** 2)) * (t < .97), 20, 8), B.ice); }
    const herb = matt(B, '#5f9a2e', { side: THREE.DoubleSide }); growLeaf(B, herb, .02, .99, .006, .4, .5, .062); growLeaf(B, herb, .02, .99, .006, 2.4, .6, .055); growLeaf(B, herb, .02, .99, .006, 1.4, 1.1, .048);
    for (const [x, y] of [[-.06, 1.02], [-.045, .9], [.055, .9], [.07, .99]]) B.add(ball(.014, 10, 8).scale(1, 1, .6), matt(B, '#d8452a', { roughness: .35 }), x, y, .004);
    const bub = bubbles(B, B.gem, [[-.015, 1.06, .004, .019], [.05, 1.05, .004, .013], [-.07, .95, .004, .012], [.01, .86, .004, .017]]);
    return bub;
  },

  // Soup ladle: hammered copper, noodles over the side
  B => {
    const cop = B.metal('#d6835a'), dough1 = matt(B, '#f3dc9c', { roughness: .55 });
    pole(B, B.wood('#7a5a44')); socket(B);
    B.add(pipe([[0, .7, 0], [0, .76, 0], [0, .81, 0]], flat(.017), 8, 10), cop);
    B.add(lathe([[0, .795], [.05, .802], [.098, .832], [.128, .88], [.139, .94], [.146, .952], [.139, .96], [.128, .952], [.117, .885], [.088, .842], [.045, .818], [0, .814]], 40), cop);
    B.add(pipe([[-.136, .95, 0], [-.165, 1.0, 0], [-.168, 1.1, 0], [-.135, 1.19, 0], [-.085, 1.2, 0], [-.07, 1.16, 0], [-.09, 1.14, 0]], (t, a) => lerp(.0135, .006, t) * (1 + .3 * Math.abs(Math.sin(a))), 44, 10), cop);
    for (const y of [.955, .985]) B.add(ball(.0085, 10, 8), B.gold, -.146 - (y - .955) * .4, y, .016);
    B.add(new THREE.CircleGeometry(.126, 36).rotateX(-Math.PI / 2), B.gem, 0, .934, 0);
    for (let i = 0; i < 6; i++) { const a = i * .55 - .9, q = .05 + (i % 3) * .022, L = .1 + (i * 37 % 5) * .022; B.add(pipe([polar(q, a + .9, .936), polar(.1, a + .2, .95), polar(.143, a, .963), polar(.158, a, .92), polar(.15, a + .05, .92 - L * .6), polar(.155, a + .02, .92 - L)], t => .0058 * ends(t, 12) + .0003, 34, 6), dough1); }
    for (const [x, z, c] of [[-.05, .05, '#f07a2a'], [.0, -.07, '#f07a2a'], [-.075, -.02, '#5f9a2e'], [-.02, .02, '#5f9a2e']]) B.add(new THREE.CylinderGeometry(.021, .021, .012, 14), matt(B, c, { roughness: .4 }), x, .94, z).rotation.z = .16;
    B.add(ball(.032, 14, 10).scale(1, .75, 1), dough1, .03, .945, -.035);
    const bub = bubbles(B, B.gem, [[-.03, .938, -.03, .015], [.055, .938, .04, .012], [.01, .938, .075, .014]]), S = B.joint(B.staff, 0, .97, 0);
    for (let i = 0; i < 4; i++) B.add(pipe(coil(0, .16, .012, 1, i * 1.6).map(p => [p[0] + Math.cos(i * 1.6) * .05, p[1] + i * .02, p[2] + Math.sin(i * 1.6) * .05]), t => .0036 * Math.sin(t * 3.14) + .0002, 16, 5), B.ice, 0, 0, 0, S);
    return (t, k) => { bub(t, k); S.rotation.y = t * .8; S.position.y = .97 + (t * .16 % .08); S.scale.set(1, 1 + k * .6, 1); };
  },

  // Dinner fork: silver service, with a meatball it has already won
  B => {
    const sil = B.metal('#dfe5ee'), meat = matt(B, '#7a3d1e'), pasta = matt(B, '#f3d98e', { roughness: .5 });
    shaft(B, sil, .024, .62, r => y => r * (1 + .16 * Math.sin(Math.min(1, Math.max(0, (y + .75) / .4)) * 3.14)));
    band(B, .56, .026, 1.6);
    B.add(pipe([[0, .58, 0], [0, .68, 0], [0, .78, -.006]], (t, a) => lerp(.023, .03, t) * (1 + t * .9 * Math.pow(Math.abs(Math.cos(a)), 2)), 16, 14), sil);
    const sh = new THREE.Shape(); sh.moveTo(-.026, .75); sh.bezierCurveTo(-.06, .79, -.1, .8, -.103, .9); sh.lineTo(.103, .9); sh.bezierCurveTo(.1, .8, .06, .79, .026, .75); sh.closePath(); B.add(plate(sh, .01, .007), B.steel);
    for (const x of [-.087, -.029, .029, .087]) B.add(pipe([[x, .885, 0], [x, 1.0, .006], [x * .98, 1.14, .004], [x * .94, 1.27, -.008]], t => .0165 * Math.pow(1 - t * .92, .45), 26, 9), B.steel);
    const mb = new THREE.IcosahedronGeometry(.088, 5), p = mb.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = 1 + .05 * Math.sin(x * 90) * Math.sin(y * 80 + 1) + .04 * Math.sin(z * 110 + x * 60); p.setXYZ(i, x * s, y * s, z * s); } mb.computeVertexNormals(); mb.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.count * 2), 2));
    B.add(mb, meat, 0, 1.055, .004);
    const rand = seeded(5); for (let i = 0; i < 9; i++) { const o = B.add(new THREE.TorusGeometry(.0925 + rand() * .008, .0056, 6, 44), pasta, 0, 1.05 + (rand() - .5) * .03, .004); o.rotation.set(rand() * 3, rand() * 3, 0); }
    for (let i = 0; i < 3; i++) { const x = [-.05, .02, .07][i], L = [.11, .17, .08][i]; B.add(pipe([[x, 1.0, .06], [x * 1.2, .96, .078], [x * 1.25, .96 - L * .6, .062], [x * 1.1 + .01, .96 - L, .066]], t => .0056 * ends(t, 10) + .0003, 22, 6), pasta); }
    // sauce over the top
    B.add(new THREE.SphereGeometry(.0965, 26, 10, 0, 6.2832, 0, 1.05), B.gem, 0, 1.056, .004); for (let i = 0; i < 7; i++) { const a = i * .9; B.add(pipe([polar(.072, a, 1.115), polar(.09, a, 1.085), polar(.097, a, 1.06 - (i % 3) * .016)], t => .0125 * Math.sqrt(1 - t * .9) * Math.min(1, t * 4 + .5), 10, 7), B.gem); }
    growLeaf(B, matt(B, '#5f9a2e', { side: THREE.DoubleSide }), .012, 1.148, .01, .6, .5, .055);
    const bub = bubbles(B, B.gem, [[-.03, 1.14, .03, .011], [.04, 1.13, .02, .01]]); return bub;
  },

  // Whisk: a cage of wire that never stops turning, with the batter still inside
  B => {
    const sil = B.metal('#dfe5ee'); pole(B, B.wood('#b8744a'));
    B.add(lathe([[.026, .62], [.034, .63], [.034, .7], [.03, .72], [.022, .73], [0, .73]], 24), sil); B.add(pipe(coil(.64, .7, .0355, 5), flat(.004), 80, 5), B.gold);
    const W = B.joint(B.staff, 0, 0, 0), half = [[.012, .7], [.03, .76], [.08, .85], [.123, .96], [.128, 1.06], [.09, 1.16], [.035, 1.205]];
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6, L = half.map(([r, y]) => polar(r, a, y + (i % 2) * .012)); B.add(pipe([...L, ...half.slice().reverse().map(([r, y]) => polar(-r, a, y + (i % 2) * .012))], flat(.0052), 60, 6), sil, 0, 0, 0, W); }
    // a peak of glowing batter, and the ribbon it leaves
    const M = B.joint(B.staff, 0, .955, 0); B.add(rod(-.085, .12, 34, 24, (y, a) => { const t = (y + .085) / .205; return (.064 * Math.pow(Math.sin(Math.min(1, t * 1.15 + .05) * 3.05), .8) * (1 - t * .3) + .0006) * (1 + .13 * Math.sin(a * 5 + t * 9)); }), B.gem, 0, 0, 0, M);
    B.add(pipe(coil(.8, 1.12, t => .092 + .02 * Math.sin(t * 3.14), 2.2), t => .0085 * Math.sin(t * 3.14) + .0004, 60, 7), B.ice, 0, 0, 0, W);
    for (const [a, y, s] of [[.4, .8, .012], [2.4, 1.14, .01], [4.2, .9, .014], [5.3, 1.05, .011]]) B.add(ball(s, 10, 8), B.gem, ...polar(.125, a, y), W);
    let turn = 0, was = 0; return (t, k) => { turn += Math.min(.1, Math.max(0, t - was)) * (2 + k * 26); was = t; W.rotation.y = turn; M.rotation.y = -turn * .5; M.scale.setScalar(1 + k * .25); };
  },

  // Frying pan: cast iron, and breakfast is ready
  B => {
    const cast = B.plain('#2b2a2e', { metalness: .55, roughness: .5 }), white = matt(B, '#fffaf0', { roughness: .3 }), red = matt(B, '#b23a2a', { roughness: .45 }), fat = matt(B, '#f3cfae', { roughness: .45 });
    shaft(B, B.wood('#6a4a38'), .026, .66); band(B, .6, .028, 1.5);
    B.add(pipe([[0, .62, 0], [0, .72, 0], [0, .82, -.004], [0, .86, -.004]], (t, a) => lerp(.021, .019, t) * (1 + (.2 + t * .8) * Math.pow(Math.abs(Math.cos(a)), 2)), 18, 14), cast);
    const Y = 1.02; B.add(lathe([[0, -.03], [.14, -.03], [.158, -.022], [.19, .03], [.197, .034], [.194, .042], [.184, .04], [.152, -.01], [.138, -.016], [0, -.016]], 48).rotateX(Math.PI / 2), cast, 0, Y, 0);
    for (const s of [-1, 1]) B.add(ball(.0095, 10, 8), B.gold, s * .016, .88, -.012);
    B.add(pipe([[-.045, 1.2, -.004], [-.03, 1.245, -.004], [.03, 1.245, -.004], [.045, 1.2, -.004]], flat(.011), 20, 8), cast);
    const e = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.2832, r = .092 + .014 * Math.sin(a * 3 + 1) + .008 * Math.sin(a * 5) + .006 * Math.sin(a * 8 + 2); i ? e.lineTo(Math.cos(a) * r, Math.sin(a) * r * .92) : e.moveTo(r, 0); }
    B.add(plate(e, .003, .0055), white, -.028, Y + .012, -.008); B.add(ball(1, 26, 18).scale(.043, .043, .03), B.gem, -.034, Y + .018, .002);
    // bacon: streaks of lean and fat that ripple together
    for (const [y, m, w] of [[-.024, red, .0135], [-.008, fat, .009], [.006, red, .012], [.019, fat, .007]]) { const v = []; for (let i = 0; i <= 14; i++) { const t = i / 14; v.push([.062 + y + .009 * Math.sin(t * 17), Y - .105 + t * .205, -.002 + .007 * Math.sin(t * 22)]); } B.add(pipe(v, (t, a) => w * Math.min(1, (1 - t) * 14 + .1) * (.42 + .5 * Math.abs(Math.cos(a))), 44, 8), m); }
    const rand = seeded(9); for (let i = 0; i < 16; i++) { const a = rand() * 6.28, r = Math.sqrt(rand()) * .07; B.add(ball(.0032, 6, 4), cast, -.03 + Math.cos(a) * r, Y + .012 + Math.sin(a) * r, .001); }
    const fatP = bubbles(B, B.gem, [[-.115, Y - .04, -.012, .009], [.02, Y + .115, -.012, .011], [-.06, Y - .105, -.012, .01], [.03, Y - .09, -.012, .008], [.115, Y + .07, -.012, .009]]);
    return fatP;
  },

  // Lollipop: far too big to finish
  B => {
    const wht = matt(B, '#fff4f8', { roughness: .22 }), pink = matt(B, '#ff5fa2', { roughness: .22 }), Y = 1.02, R = .175;
    shaft(B, wht, .022, .86); for (const d of [0, 3.14]) { B.add(pipe(coil(-.84, -.17, .0225, 5, d), flat(.0042), 120, 5), pink); B.add(pipe(coil(.53, .85, .0225, 2.5, d), flat(.0042), 60, 5), pink); }
    B.add(ball(1, 44, 26).scale(R, R, .05), wht, 0, Y, 0); B.add(new THREE.TorusGeometry(R - .002, .0125, 10, 60), pink, 0, Y, 0);
    for (const f of [-1, 1]) for (let i = 0; i < 6; i++) { const v = []; for (let j = 0; j <= 16; j++) { const t = j / 16, r = .004 + t * (R - .012), a = i * 1.047 + t * 3.6 * f; v.push([Math.cos(a) * r, Math.sin(a) * r, f * .048 * Math.sqrt(1 - Math.min(1, (r / R) ** 2))]); } B.add(pipe(v, t => lerp(.004, .0165, t) * Math.min(1, (1 - t) * 9 + .02), 40, 7), i % 2 ? B.gem : pink, 0, Y, 0); }
    // tied with a bow
    const rib = B.gold; for (const s of [-1, 1]) { B.add(pipe([[0, .8, .026], [s * .05, .835, .04], [s * .095, .82, .03], [s * .085, .785, .03], [s * .04, .785, .036], [0, .8, .026]], (t, a) => .0115 * (1 + .9 * Math.abs(Math.sin(a))) * (.55 + .45 * Math.sin(t * 3.14)), 34, 8), rib); B.add(pipe([[s * .004, .795, .028], [s * .03, .74, .042], [s * .036, .685, .034], [s * .058, .64, .04]], (t, a) => .0095 * (1 + .9 * Math.abs(Math.sin(a))) * Math.min(1, (1 - t) * 12 + .1), 24, 8), rib); } B.add(ball(.0175, 14, 10), rib, 0, .8, .032);
    const O = B.joint(B.staff, 0, Y, 0); for (let i = 0; i < 4; i++) { const G2 = new THREE.Group(); G2.position.set(...polar(.235, i * 1.571, (i % 2 - .5) * .1)); O.add(G2); const m = i % 2 ? B.gem : pink; B.add(ball(.0155, 14, 10), m, 0, 0, 0, G2); for (const s of [-1, 1]) B.add(new THREE.ConeGeometry(.0125, .02, 8, 1).rotateZ(s * 1.571), m, s * .021, 0, 0, G2); }
    return (t, k) => { O.rotation.y = t * (.8) + k * 2; O.rotation.x = .2; };
  }
];

// ============================================================ MAESTRO
const FORKS = [
  // Tuning fork: struck once, long ago, and still ringing
  B => {
    pole(B, B.wood('#3c2f3a')); socket(B, .66, .036);
    const sq = r => (t, a) => r * (.86 + .3 * Math.pow(Math.abs(Math.sin(a * 2)), 1.6)), P = [];
    B.add(pipe([[0, .68, 0], [0, .73, 0], [0, .77, 0]], flat(.02), 8, 12), B.gold); B.add(ball(.032, 20, 14), B.gold, 0, .75, 0);
    B.add(pipe([[-.092, .92, 0], [-.09, .85, 0], [-.055, .795, 0], [0, .775, 0], [.055, .795, 0], [.09, .85, 0], [.092, .92, 0]], sq(.0235), 40, 16), B.gold);
    for (const s of [-1, 1]) {
      const J = B.joint(B.staff, s * .092, .9, 0); P.push(J);
      B.add(pipe([[0, 0, 0], [0, .15, 0], [0, .38, 0]], (t, a) => sq(lerp(.0235, .0205, t))(t, a) * Math.min(1, (1 - t) * 30 + .2), 24, 16), B.gold, 0, 0, 0, J);
      for (const f of [-1, 1]) B.add(pipe([[0, .03, f * .0225], [0, .18, f * .0215], [0, .33, f * .02]], t => .0052 * ends(t, 7) + .0002, 16, 6), B.gem, 0, 0, 0, J);
      for (const y of [.02, .35]) B.add(new THREE.TorusGeometry(.0245, .0048, 7, 24).rotateX(Math.PI / 2), B.steel, 0, y, 0, J);
    }
    B.add(ball(.041, 26, 18), B.gem, 0, .935, 0);
    // the note itself, strung between the prongs
    const S = [1.03, 1.09, 1.15, 1.21].map((y, i) => { const v = []; for (let j = 0; j <= 20; j++) { const t = j / 20; v.push([lerp(-.075, .075, t), .017 * Math.sin(t * 3.14 * (i + 2)) * Math.sin(t * 3.14), 0]); } const J = B.joint(B.staff, 0, y, 0); B.add(pipe(v, flat(.0032), 40, 5), B.gem, 0, 0, 0, J); return J; });
    return (t, k) => { P.forEach((J, i) => { J.rotation.z = (i ? 1 : -1) * Math.sin(t * 70) * (.005 + k * .04); }); S.forEach((J, i) => { J.scale.y = Math.sin(t * (9 + i * 3)) * (1 + k * 1.6); }); };
  },

  // Grand baton: white as chalk, with the whole score winding round it
  B => {
    const ivory = B.plain('#fbf5e6', { roughness: .3 }), cork = B.wood('#d9a878'), ink = B.plain('#17131f', { roughness: .25 });
    B.add(rod(-.62, 1.3, 40, 14, y => lerp(.0225, .0055, Math.max(0, (y + .1) / 1.4)), straight), ivory);
    B.add(lathe([[0, -1.0], [.016, -.995], [.034, -.965], [.045, -.9], [.042, -.82], [.029, -.72], [.0225, -.64], [.024, -.62], [0, -.615]], 28), cork); for (const y of [-.63, -.96]) B.add(new THREE.TorusGeometry(y < -.9 ? .037 : .025, .005, 8, 26).rotateX(Math.PI / 2), B.gold, 0, y, 0);
    grip(B, -.13, .13, .0215, straight); grip(B, .32, .5, .019, straight);
    B.add(stone(.021, .042), B.gem, 0, 1.31, 0); B.add(new THREE.TorusGeometry(.0125, .004, 7, 20).rotateX(Math.PI / 2), B.gold, 0, 1.268, 0);
    const S = B.joint(B.staff, 0, 0, 0), rad = t => .055 + .075 * Math.sin(t * 3.14), at = (t, line) => polar(rad(t), t * 11, .62 + t * .5 + line * .0165);
    for (let i = 0; i < 5; i++) { const v = []; for (let j = 0; j <= 30; j++) v.push(at(j / 30, i)); B.add(pipe(v, t => .0024 * ends(t, 10) + .0002, 90, 5), B.gold, 0, 0, 0, S); }
    for (let i = 0; i < 9; i++) { const t = .09 + i * .102, p = at(t, (i * 7) % 5), o = noteAt(B, i % 3 ? ink : B.gem, S, p[0] * 1.05, p[1] + .035, p[2] * 1.05, .92, i % 3 === 1); o.rotation.y = -t * 11 + 1.571; }
    B.add(ball(.036, 22, 16), B.gem, 0, .96, 0); for (const y of [.92, 1.0]) B.add(new THREE.TorusGeometry(.021, .0055, 7, 24).rotateX(Math.PI / 2), B.gold, 0, y, 0);
    return (t, k) => { S.rotation.y = t * .7 + k * 3; S.scale.set(1 + k * .3, 1, 1 + k * .3); };
  },

  // Fiddle: varnish, ebony and four strings of light
  B => {
    const red = B.plain('#8a3413', { roughness: .2, envMapIntensity: 1.3 }), top = B.plain('#c8712c', { roughness: .22, envMapIntensity: 1.3 }), ink = B.plain('#15110f', { roughness: .22 });
    pole(B, B.wood('#5a3a30')); socket(B, .66, .036);
    const half = [[.0, .705], [.06, .708], [.106, .745], [.112, .81], [.083, .868], [.063, .905], [.072, .95], [.09, .985], [.088, 1.04], [.05, 1.082], [0, 1.09]].map(p => new THREE.Vector2(...p)), out = new THREE.SplineCurve(half).getPoints(40);
    const outline = [...out, ...out.slice(1, -1).reverse().map(p => new THREE.Vector2(-p.x, p.y))];
    B.add(plate(new THREE.Shape(outline), .04, .007), red);
    const inner = outline.map(p => new THREE.Vector2(p.x * .93, .9 + (p.y - .9) * .955)); B.add(plate(new THREE.Shape(inner), .003, .006), top, 0, 0, .026); B.add(plate(new THREE.Shape(inner), .003, .006), top, 0, 0, -.026);
    for (const f of [-1, 1]) { B.add(pipe(inner.filter((_, i) => i % 2 === 0).map(p => [p.x * .955, .9 + (p.y - .9) * .97, f * .0345]), flat(.0022), 120, 4, true), ink); }
    for (const s of [-1, 1]) { B.add(pipe([[s * .044, .925, .035], [s * .036, .918, .036], [s * .041, .885, .036], [s * .051, .85, .036], [s * .046, .82, .036], [s * .056, .826, .035]], t => .0044 * (.55 + .45 * Math.sin(t * 3.14)), 26, 6), ink); B.add(ball(.0062, 8, 6).scale(1, 1, .5), ink, s * .044, .924, .036); B.add(ball(.0068, 8, 6).scale(1, 1, .5), ink, s * .055, .827, .036); }
    // neck, scroll and pegs
    B.add(pipe([[0, 1.07, .012], [0, 1.18, .014], [0, 1.28, .01]], (t, a) => .0185 * (1 - .15 * t), 14, 10), red); const fb = new THREE.Shape(); fb.moveTo(-.021, .905); fb.lineTo(-.0145, 1.27); fb.lineTo(.0145, 1.27); fb.lineTo(.021, .905); fb.closePath(); B.add(plate(fb, .008, .003), ink, 0, 0, .044);
    B.add(pipe([[0, 1.27, .01], [0, 1.335, .0], [0, 1.375, .018], [0, 1.375, .046], [0, 1.35, .052], [0, 1.343, .034], [0, 1.356, .03]], t => lerp(.018, .009, t), 34, 9), red);
    for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, y = 1.285 + (i >> 1) * .03; B.add(new THREE.CylinderGeometry(.0045, .0045, .05, 7).rotateZ(1.571), ink, s * .022, y, .006); B.add(ball(.0125, 12, 8).scale(.8, 1, .5), B.gold, s * .053, y, .006); }
    const tp = new THREE.Shape(); tp.moveTo(-.011, .722); tp.lineTo(-.024, .806); tp.lineTo(.024, .806); tp.lineTo(.011, .722); tp.closePath(); B.add(plate(tp, .006, .003), ink, 0, 0, .047); B.add(new THREE.BoxGeometry(.066, .024, .005), top, 0, .862, .045);
    const S = B.joint(B.staff, 0, 0, 0); for (let i = 0; i < 4; i++) { const q = (i - 1.5) / 1.5; B.add(pipe([[q * .017, .8, .053], [q * .021, .862, .061], [q * .0115, 1.275, .053]], flat(.0021), 10, 5), B.gem, 0, 0, 0, S); }
    // its bow, tucked behind
    B.add(pipe([[-.17, .73, -.045], [-.03, .93, -.058], [.13, 1.2, -.045]], t => .0068 * (1 - t * .3), 22, 7), ink); B.add(pipe([[-.158, .725, -.045], [.138, 1.19, -.045]], flat(.0034), 4, 5), B.ice); B.add(new THREE.BoxGeometry(.03, .02, .012), B.gold, -.155, .74, -.045).rotation.z = 1;
    const N = B.joint(B.staff, 0, 1.0, 0), notes = [0, 1, 2].map(i => noteAt(B, B.gem, B.joint(N), .15, 0, 0, .8, i === 1));
    return (t, k) => { S.position.x = Math.sin(t * 62) * (.0006 + k * .004); notes.forEach((n, i) => { const q = (t * .35 + i / 3) % 1; n.parent.rotation.y = i * 2.1 + t * .8; n.parent.position.y = -.2 + q * .45; n.parent.scale.setScalar(Math.sin(q * 3.14) * (1 + k)); }); };
  },

  // War trumpet: three valves, one bell, no quiet setting
  B => {
    const br = B.gold, dark = B.plain('#241a14', { roughness: .9 });
    pole(B, B.wood('#4a3438')); socket(B, .66, .034);
    // one long pipe: up the left, round the top, down the right, round the bottom and up into the bell
    B.add(pipe([[0, .69, 0], [-.05, .715, 0], [-.074, .77, 0], [-.074, .93, 0], [-.06, .985, 0], [-.02, 1.0, 0], [.02, .985, 0], [.034, .93, .0], [.034, .81, .012], [.05, .765, .03], [.085, .765, .034], [.102, .81, .03], [.1, .93, .018], [.075, 1.02, .006], [.022, 1.075, 0], [0, 1.12, 0], [0, 1.17, 0]], t => lerp(.0145, .0215, t), 130, 11), br);
    B.add(lathe([[.0205, 1.13], [.0235, 1.17], [.032, 1.215], [.052, 1.26], [.09, 1.297], [.137, 1.316], [.144, 1.322], [.138, 1.327], [.09, 1.309], [.048, 1.27], [.026, 1.22], [.014, 1.16]], 44), br); B.add(new THREE.CircleGeometry(.05, 28).rotateX(-Math.PI / 2), B.gem, 0, 1.268, 0);
    for (let i = 0; i < 3; i++) { const y = .8 + i * .062; B.add(new THREE.CylinderGeometry(.021, .021, .115, 18).rotateX(1.571), br, -.02, y, .012); for (const z of [-.045, .07]) B.add(new THREE.TorusGeometry(.0215, .0045, 7, 22), B.steel, -.02, y, z); }
    const V = [0, 1, 2].map(i => { const J = B.joint(B.staff, -.02, .8 + i * .062, .085); B.add(new THREE.CylinderGeometry(.006, .006, .04, 8).rotateX(1.571), B.steel, 0, 0, -.005, J); B.add(new THREE.CylinderGeometry(.0155, .0155, .007, 18).rotateX(1.571), B.gem, 0, 0, .017, J); return J; });
    for (const [x, y] of [[-.074, .84], [.034, .87], [.101, .87]]) B.add(new THREE.TorusGeometry(.0185, .0045, 7, 22).rotateX(1.571), B.steel, x, y, x > .05 ? .025 : .004);
    // a pennant from the tubing
    const cl = B.plain(new THREE.Color(EL.music.dk), { side: THREE.DoubleSide, roughness: .8 }), F = B.joint(B.staff, -.092, .94, 0), pg = new THREE.PlaneGeometry(.12, .2, 8, 10), pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i); pp.setXYZ(i, x - .06, y - .1 + (y < -.09 ? Math.abs(x) * .7 : 0), .011 * Math.sin(x * 50)); } pg.computeVertexNormals(); B.add(pg, cl, 0, 0, 0, F); B.add(pipe([[.004, 0, 0], [-.124, 0, 0]], flat(.0048), 4, 6), br, 0, 0, 0, F); for (const f of [-1, 1]) noteAt(B, B.gem, F, -.06, -.09, f * .016, .95, true);
    const notes = [0, 1, 2].map(i => noteAt(B, B.gem, B.joint(B.staff, 0, 1.3, 0), [.03, -.04, .01][i], 0, [0, .02, -.03][i], .85, i === 2));
    return (t, k) => { V.forEach((J, i) => { J.position.z = .085 - (Math.sin(t * 5 + i * 2.1) > .55 ? .013 : 0) - k * .01; }); dangle(F, Math.sin(t * 2.1) * .14 + k * .4, 0); notes.forEach((n, i) => { const q = (t * .5 + i / 3) % 1; n.parent.position.y = 1.3 + q * .26; n.parent.rotation.y = t + i; n.parent.scale.setScalar(Math.sin(q * 3.14) * (1 + k * .8)); }); };
  },

  // Treble clef: written in gold, big enough to read from the balcony
  B => {
    pole(B, B.wood('#2f2838')); socket(B, .655, .036);
    // the big hollowBowl opens out of the inner curl, climbs to the top loop, then runs straight down through the middle
    B.add(pipe([[.03, .752, 0], [-.04, .762, 0], [-.1, .826, 0], [-.106, .92, 0], [-.062, 1.01, 0], [.0, 1.085, 0], [.046, 1.16, 0], [.05, 1.24, 0], [.022, 1.3, 0], [-.008, 1.27, .002], [-.016, 1.18, .012], [0, 1.04, .026], [.022, .88, .034], [.036, .77, .03], [.026, .715, .02], [-.012, .7, .012], [-.04, .715, .008]], t => (.0105 + .0085 * Math.pow(Math.sin(Math.min(1, t * 2.2) * 3.14), 2) + .003 * (t > .6)), 150, 11), B.gold);
    B.add(pipe([[.03, .752, 0], [.078, .79, 0], [.092, .86, 0], [.07, .935, .002], [.012, .962, .006], [-.044, .93, .012], [-.046, .876, .018], [-.002, .85, .022], [.036, .874, .024], [.03, .91, .026]], t => lerp(.0125, .009, t) + .007 * Math.sin(t * 3.14), 90, 11), B.gold);
    B.add(ball(.022, 18, 14), B.gold, -.043, .72, .008); B.add(ball(.02, 18, 14), B.gem, .028, .905, .028);
    B.add(stone(.016, .028), B.gem, .018, 1.34, 0);
    // the stave it stands on
    const v = i => { const L = []; for (let j = 0; j <= 14; j++) { const t = j / 14; L.push([lerp(-.17, .17, t), .84 + i * .046 + .012 * Math.sin(t * 6.28), -.02]); } return L; };
    for (let i = 0; i < 5; i++) B.add(pipe(v(i), t => .003 * ends(t, 6) + .0002, 30, 5), B.ice);
    const O = B.joint(B.staff, 0, 1.0, 0); for (let i = 0; i < 4; i++) { const a = i * 1.571, n = noteAt(B, B.gem, O, Math.cos(a) * .2, (i % 2 - .5) * .13, Math.sin(a) * .2, .95, i % 2 === 1); n.rotation.y = -a + 1.571; }
    return (t, k) => { O.rotation.y = t * .9 + k * 2.5; O.position.y = 1.0 + Math.sin(t * 2) * .012; };
  },

  // Stage microphone: a chrome cage with the voice still in it
  B => {
    const chrome = B.steel, blk = B.plain('#141318', { roughness: .4 });
    shaft(B, B.iron, .022, .74, smoothR, straight); band(B, .56, .024, 1.5, straight); B.add(lathe([[.022, .6], [.032, .61], [.034, .65], [.032, .69], [.022, .7]], 22), blk); for (let i = 0; i < 3; i++) B.add(new THREE.TorusGeometry(.0345, .003, 6, 24).rotateX(1.571), chrome, 0, .63 + i * .02, 0);
    // yoke
    B.add(pipe([[-.128, .985, 0], [-.126, .87, 0], [-.08, .785, 0], [0, .76, 0], [.08, .785, 0], [.126, .87, 0], [.128, .985, 0]], (t, a) => .0125 * (1 + .25 * Math.abs(Math.sin(a))), 50, 9), chrome); for (const s of [-1, 1]) { B.add(new THREE.CylinderGeometry(.022, .022, .018, 20).rotateZ(1.571), B.gold, s * .13, .985, 0); B.add(new THREE.CylinderGeometry(.008, .008, .05, 10).rotateZ(1.571), chrome, s * .11, .985, 0); }
    const H = B.joint(B.staff, 0, .985, 0), ex = [.092, .15, .078], pt = (u, a, k = 1) => [Math.sin(u) * Math.cos(a) * ex[0] * k, Math.cos(u) * ex[1] * k, Math.sin(u) * Math.sin(a) * ex[2] * k];
    B.add(ball(1, 28, 20).scale(ex[0] * .8, ex[1] * .84, ex[2] * .8), B.gem, 0, 0, 0, H);
    for (let i = 0; i < 14; i++) { const a = i * .4488, v = []; for (let j = 0; j <= 10; j++) v.push(pt(lerp(.16, 2.98, j / 10), a)); B.add(pipe(v, flat(.0046), 26, 6), chrome, 0, 0, 0, H); }
    for (const u of [.55, .95, 2.19, 2.59]) { const v = []; for (let j = 0; j < 24; j++) v.push(pt(u, j / 24 * 6.2832)); B.add(pipe(v, flat(.0044), 48, 6, true), chrome, 0, 0, 0, H); }
    { const v = []; for (let j = 0; j < 24; j++) v.push(pt(1.571, j / 24 * 6.2832, 1.03)); B.add(pipe(v, (t, a) => .013 * (.55 + .5 * Math.abs(Math.sin(a))), 60, 10, true), B.gold, 0, 0, 0, H); }
    for (const s of [-1, 1]) B.add(ball(.026, 18, 12).scale(1, .7, 1), chrome, 0, s * .147, 0, H); B.add(stone(.0165, .02), B.gem, 0, 0, .088, H).rotation.x = 1.571; B.add(new THREE.TorusGeometry(.018, .004, 7, 22), B.gold, 0, 0, .087, H);
    // a cable looped round the stand
    B.add(pipe([[.02, .8, -.03], [.03, .74, -.045], ...coil(.57, .73, .034, 3).reverse(), [.06, .53, .02], [.085, .42, .03], [.06, .3, .035], [.02, .24, .026]], t => .0065 * Math.min(1, (1 - t) * 20 + .1), 130, 7), blk);
    const W = [0, 1].map(() => { const J = B.joint(H); const v = []; for (let j = 0; j < 40; j++) { const a = j / 40 * 6.2832; v.push([Math.cos(a), Math.sin(a) * 1.25, 0]); } B.add(pipe(v, flat(.022), 60, 5, true), B.ice, 0, 0, 0, J); return J; });
    return (t, k) => { H.rotation.x = Math.sin(t * 1.1) * .07 - k * .3; W.forEach((J, i) => { const q = (t * .8 + i / 2) % 1, s = .11 + q * (.07 + k * .15); J.scale.set(s, s, Math.max(.01, (1 - q)) * .1); J.visible = q > .02; }); };
  }
];

// ============================================================ VENOMANCER
const snakeSkin = (B, c) => B.plain(c, { roughness: .34, metalness: .18, envMapIntensity: 1.2 });
// a scaled body along a line. rf(t) is how thick it is
const serpent = (B, m, pts, rf, seg, rows, p) => B.add(pipe(pts, (t, a) => { const q = t * rows, i = Math.floor(q), u = a / 6.2832 * 8 + (i % 2) * .5, c = Math.abs(u - Math.floor(u) - .5) * 2; return rf(t) * (1 + .17 * (1 - (q - i) * .8) * Math.max(0, 1 - Math.pow(c, 1.7))); }, seg, 16), m, 0, 0, 0, p);
// a viper's head at the origin, looking along +z. Hands back its jaw and tongue
function viper(B, m, parent) {
  const mouth = matt(B, '#8e2a4a', { roughness: .4 }), bone = B.plain('#f6ecd0', { roughness: .3 }), g = ball(1, 28, 20), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const w = z < 0 ? 1.18 - .3 * z * z : 1 - .42 * z; x *= .046 * w; const hump = .01 * Math.exp(-(((Math.abs(x) - .026) / .012) ** 2 + ((z - .1) / .3) ** 2)); y = y > 0 ? y * .036 * (1 - .4 * Math.max(0, z)) + hump : y * .012; p.setXYZ(i, x, y, z * .078); }
  g.computeVertexNormals(); B.add(g, m, 0, 0, 0, parent);
  B.add(ball(1, 18, 10).scale(.034, .008, .06), mouth, 0, -.0085, .006, parent);
  for (const s of [-1, 1]) {
    B.add(ball(.0095, 12, 8), B.glow, s * .034, .019, .018, parent); B.add(pipe([[s * .02, .035, -.02], [s * .034, .033, .01], [s * .034, .024, .038]], t => .0062 * Math.sin(t * 2.6 + .3), 12, 6), m, 0, 0, 0, parent);
    B.add(pipe([[s * .016, -.006, .056], [s * .017, -.026, .06], [s * .0155, -.044, .051]], taper(.0052, .0004), 12, 6), bone, 0, 0, 0, parent); B.add(ball(.0022, 6, 4), mouth, s * .008, .012, .074, parent);
  }
  const J = B.joint(parent, 0, -.01, -.03), G2 = ball(1, 22, 12), q = G2.attributes.position; for (let i = 0; i < q.count; i++) { const z = q.getZ(i); q.setXYZ(i, q.getX(i) * .038 * (1 - .35 * Math.max(0, z)), q.getY(i) * (q.getY(i) > 0 ? .004 : .014), z * .05 + .042); } G2.computeVertexNormals(); B.add(G2, m, 0, 0, 0, J); B.add(ball(1, 16, 8).scale(.028, .006, .042), mouth, 0, .002, .042, J);
  const tg = B.joint(J, 0, .008, .06); B.add(pipe([[0, 0, 0], [0, .004, .03], [0, 0, .055]], flat(.0028), 8, 5), mouth, 0, 0, 0, tg); for (const s of [-1, 1]) B.add(pipe([[0, 0, .053], [s * .005, .002, .068], [s * .011, .008, .08]], taper(.0026, .0004), 8, 5), mouth, 0, 0, 0, tg);
  return (t, k) => { J.rotation.x = .3 + Math.max(0, Math.sin(t * 1.3)) * .1 + k * .55; const f = Math.max(0, Math.sin(t * 2.3)); tg.scale.z = .15 + f * .95; tg.rotation.x = Math.sin(t * 27) * .22 * f; };
}
const SERPENTS = [
  // Cobra: reared, hooded and quite ready
  B => {
    const m = snakeSkin(B, '#4f7a2c'), belly = B.plain('#d9d08a', { roughness: .4 }); pole(B, B.wood('#4a3344'), barkR);
    const v = [[.028, .3, -.03], [.045, .4, .02], [.0, .47, .048], [-.046, .52, .012], ...coil(.54, .78, .05, 2, 2.9), [.03, .82, -.03], [.0, .89, -.028], [0, .97, -.012], [0, 1.05, -.006], [0, 1.09, .02]];
    serpent(B, m, v, t => .031 * Math.pow(Math.min(1, t * 2.4 + .06), .8) * (t > .8 ? 1 - (t - .8) * .8 : 1), 190, 70);
    // the hood: wide, hollow at the front, with ribs you can count
    const g = ball(1, 44, 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), w = .135 * (y > 0 ? 1 - .25 * y * y : 1 - .35 * y * y), dish = .055 * (1 - x * x); p.setXYZ(i, x * w, y * .165, (z > 0 ? z * .006 - dish + .036 : z * .02 - dish + .034) + .0035 * Math.sin(y * 34) * (1 - x * x) * (z > 0)); } g.computeVertexNormals(); B.add(g, m, 0, .975, .012);
    for (let i = 0; i < 8; i++) { const y = .85 + i * .031, w = .046 * Math.sqrt(1 - ((y - .975) / .18) ** 2); B.add(pipe([[-w, y, .002 + .008], [0, y - .005, -.002], [w, y, .002 + .008]], t => .0125 * (.4 + .6 * Math.sin(t * 3.14)), 12, 7), belly); }
    // eyespots on the back of the hood, a jewel on the front
    for (const s of [-1, 1]) { B.add(new THREE.TorusGeometry(.024, .0065, 7, 24), B.gem, s * .062, 1.0, -.022).rotation.y = s * -.5; B.add(ball(.0105, 10, 8).scale(1, 1, .5), B.gem, s * .062, 1.0, -.023); } B.add(pipe([[-.05, .972, -.03], [-.02, .945, -.04], [.02, .945, -.04], [.05, .972, -.03]], flat(.0052), 16, 6), B.gem);
    B.add(ball(1, 22, 16).scale(.0215, .031, .015), B.gem, 0, .945, .016); B.add(new THREE.TorusGeometry(1, .16, 8, 30).scale(.023, .0325, .024), B.gold, 0, .945, .013);
    const H = B.joint(B.staff, 0, 1.1, .045); H.scale.setScalar(1.15); const move = viper(B, m, H);
    return (t, k) => { move(t, k); H.rotation.y = Math.sin(t * .8) * .22; H.rotation.x = .1 + Math.sin(t * 1.1) * .06 - k * .3; H.position.z = .045 + k * .06; };
  },

  // Twin vipers: wound together, arguing over the same vial
  B => {
    pole(B, B.wood('#3f3548')); const ms = [snakeSkin(B, '#5d8a2a'), snakeSkin(B, '#6a3a86')], moves = [], heads = [];
    B.add(rod(.6, .96, 12, 12, y => lerp(.02, .012, (y - .6) / .36), straight), B.gold);
    [1, -1].forEach((s, n) => {
      const v = []; for (let i = 0; i <= 24; i++) { const t = i / 24, a = t * 9.6, A = .036 + .07 * t; v.push([s * Math.sin(a) * A, .47 + t * .52, s * Math.cos(a) * .036]); }
      const [ex, , ez] = v[24]; v.push([s * .135 * Math.sign(ex * s || 1), 1.05, ez * .5], [s * .125 * Math.sign(ex * s || 1), 1.115, 0], [s * .088 * Math.sign(ex * s || 1), 1.135, 0]);
      serpent(B, ms[n], v, t => .0245 * Math.pow(Math.min(1, t * 2.6 + .04), .8) * (1 - .25 * t), 170, 66);
      const q = Math.sign(v[26][0]), H = B.joint(B.staff, q * .078, 1.14, 0); H.scale.setScalar(.82); H.rotation.y = -q * 1.571; moves.push(viper(B, ms[n], H)); heads.push([H, q]);
    });
    B.add(lathe([[.012, .95], [.03, .957], [.024, .97], [.034, .985], [.03, .995], [0, .996]], 22), B.gold);
    const glass = B.plain('#dff3ff', { roughness: .05, transparent: true, opacity: .22, depthWrite: false, side: THREE.DoubleSide }), gl = B.add(lathe([[0, .994], [.03, .998], [.045, 1.02], [.043, 1.05], [.018, 1.078], [.014, 1.1], [.019, 1.106]], 24), glass); gl.castShadow = false;
    B.add(lathe([[0, 1.0], [.027, 1.004], [.04, 1.022], [.039, 1.042], [0, 1.043]], 22), B.gem); const bub = bubbles(B, B.gem, [[.01, 1.045, .008, .008], [-.012, 1.044, -.006, .006]]);
    for (let i = 0; i < 4; i++) B.add(pipe([polar(.028, i * 1.571 + .8, .985), polar(.049, i * 1.571 + .8, 1.01), polar(.046, i * 1.571 + .8, 1.045)], taper(.006, .001), 10, 6), B.gold);
    return (t, k) => { bub(t, k); moves.forEach((f, i) => f(t + i * 1.9, k)); heads.forEach(([H, q], i) => { H.position.y = 1.14 + Math.sin(t * 1.4 + i * 2) * .008; H.position.x = q * (.078 - k * .02); H.rotation.x = Math.sin(t * 1.2 + i * 3) * .12; }); };
  },

  // Scorpion: a tail as thick as an arm, and a drop that is always about to fall
  B => {
    const ch = B.plain('#3a2340', { roughness: .24, metalness: .25, envMapIntensity: 1.4 }), pale = B.plain('#b98a4a', { roughness: .35 }); pole(B, B.wood('#51384a'), barkR);
    const cv2 = new THREE.CatmullRomCurve3([[0, .7, 0], [-.06, .77, 0], [-.115, .87, 0], [-.128, .99, 0], [-.09, 1.11, 0], [.0, 1.18, 0], [.082, 1.15, 0]].map(p => v3(...p))), q = v3(), d = v3(), N = 9;
    B.add(ball(.052, 22, 16).scale(1.1, .8, .95), ch, 0, .69, 0);
    for (let i = 0; i < N; i++) {
      const t = (i + .35) / N, s = lerp(1, .66, i / (N - 1)); cv2.getPointAt(t, q); cv2.getTangentAt(t, d);
      const S = new THREE.Group(); S.position.copy(q); S.quaternion.setFromUnitVectors(v3(0, 1, 0), d); S.scale.setScalar(s); B.staff.add(S);
      B.add(rod(-.05, .046, 12, 20, (y, a) => { const u = (y + .05) / .096; return .043 * Math.pow(Math.sin(Math.min(1, u * .9 + .12) * 3.05), .55) * (1 + .09 * Math.pow(Math.abs(Math.sin(a * 3)), 6)) + .002; }), ch, 0, 0, 0, S);
      B.add(new THREE.TorusGeometry(.029, .0065, 7, 24).rotateX(1.571), B.gem, 0, .044, 0, S);
      for (const f of [-1, 1]) B.add(new THREE.ConeGeometry(.0075, .024, 7), ch, -.042, .012, f * .012, S).rotation.z = 1.2;
    }
    const K = B.joint(B.staff, .098, 1.135, 0); K.rotation.z = -.5;
    B.add(ball(1, 24, 18).scale(.042, .05, .04), pale, .008, -.026, 0, K); B.add(pipe([[.01, -.06, 0], [.03, -.1, 0], [.022, -.145, 0], [-.012, -.182, 0]], t => .0195 * Math.pow(1 - t, .75) + .0004, 24, 9), ch, 0, 0, 0, K); for (const f of [-1, 1]) B.add(pipe([[.03, .0, f * .03], [.038, -.04, f * .028], [.03, -.08, f * .012]], t => .0046 * Math.sin(t * 3.14) + .0003, 14, 5), B.gem, 0, 0, 0, K);
    // pincers fold round the collar
    for (const s of [-1, 1]) { B.add(pipe([[s * .03, .665, .02], [s * .085, .64, .03], [s * .12, .68, .03], [s * .125, .73, .028]], (t) => .0135 * (1 + .3 * Math.abs(Math.sin(t * 9.4))), 26, 8), ch); B.add(pipe([[s * .122, .72, .028], [s * .15, .765, .03], [s * .145, .82, .03], [s * .112, .855, .03]], t => .021 * Math.pow(1 - t, .6) * Math.min(1, t * 5 + .5) + .0004, 22, 9), ch); B.add(pipe([[s * .118, .73, .028], [s * .102, .77, .03], [s * .1, .81, .03], [s * .115, .84, .03]], t => .0125 * Math.pow(1 - t, .6) + .0004, 16, 8), pale); }
    B.add(ball(.044, 26, 18), B.gem, .005, .96, 0); for (let i = 0; i < 3; i++) { const o = B.add(new THREE.TorusGeometry(.05, .0032, 6, 34), B.gold, .005, .96, 0); o.rotation.set(i * 1.05, i * .7, 0); }
    const D = B.joint(B.staff, .012, .97, 0); B.add(lathe([[0, -.017], [.0085, -.012], [.0105, -.004], [.006, .008], [0, .022]], 14), B.gem, 0, 0, 0, D);
    return (t, k) => { K.rotation.z = -.5 + Math.sin(t * 1.5) * .07 - k * .75; const f = (t * .55) % 1; D.position.y = 1.004 - .03 * Math.min(1, f * 2) - Math.max(0, f - .55) ** 2 * 1.5; D.scale.setScalar(f < .55 ? .3 + f * 1.3 : f > .9 ? (1 - f) * 10 : 1); };
  },

  // Widow: the web, its owner, and what she is saving for later
  B => {
    const blk = B.plain('#1b161f', { roughness: .16, metalness: .3, envMapIntensity: 1.6 }), silk = B.plain('#eef2f6', { roughness: .6, emissive: '#7f8a94', emissiveIntensity: .1 }), w = B.wood('#5a4048'); pole(B, w, barkR);
    // two thorned branches make the hoop
    for (const s of [-1, 1]) { const at = t => [s * .185 * Math.sin(t * 3.05 + .05), .7 + (1 - Math.cos(t * 3.05 + .05)) * .3, .008 * Math.sin(t * 14)], v = []; for (let i = 0; i <= 18; i++) v.push(at(i / 18)); v[0] = [0, .66, 0]; B.add(pipe(v, (t, a) => lerp(.0185, .006, t) * (1 + .12 * Math.sin(a * 3 + t * 30)), 60, 8), w); for (let i = 1; i < 8; i++) { const [x, y, z] = at(i / 8), dx = x, dy = y - 1, L = Math.hypot(dx, dy), o = B.add(new THREE.ConeGeometry(.0068, .04, 6), w, x + dx / L * .02, y + dy / L * .02, z); o.quaternion.setFromUnitVectors(v3(0, 1, 0), v3(dx / L, dy / L, (i % 2 - .5) * .6).normalize()); } }
    const R = 11, web = (i, k) => { const a = i / R * 6.2832 + .15; return [Math.cos(a) * .183 * k, 1 + Math.sin(a) * .29 * k, 0]; };
    for (let i = 0; i < R; i++) B.add(pipe([[0, 1, 0], web(i, 1)], flat(.0017), 2, 4), silk);
    for (let k = 1; k < 7; k++) for (let i = 0; i < R; i++) { const a = web(i, k / 6.6), b = web(i + 1, k / 6.6), m2 = [(a[0] + b[0]) / 2 * .94, 1 + ((a[1] + b[1]) / 2 - 1) * .94, 0]; B.add(pipe([a, m2, b], flat(.0014), 4, 4), k === 3 || k === 6 ? B.ice : silk); }
    // the widow
    const S = B.joint(B.staff, 0, .985, .034); B.add(ball(1, 28, 22).scale(.056, .064, .054), blk, 0, .058, .014, S); B.add(ball(1, 22, 16).scale(.034, .036, .026), blk, 0, -.018, .004, S); for (const s of [1, -1]) B.add(facet(new THREE.ConeGeometry(.017, .024, 4)), B.gem, 0, .058 + s * .0115, .066, S).rotation.x = s > 0 ? Math.PI : 0;
    for (let i = 0; i < 6; i++) B.add(ball(i < 2 ? .0062 : .0042, 8, 6), B.glow, (i % 2 ? 1 : -1) * (.007 + (i >> 1) * .0065), -.042 + (i >> 1) * .007, .022 - (i >> 1) * .001, S); for (const s of [-1, 1]) B.add(pipe([[s * .009, -.046, .014], [s * .014, -.064, .02], [s * .006, -.078, .016]], taper(.0058, .0006), 10, 6), blk, 0, 0, 0, S);
    const legs = [0, 1].map(() => B.joint(S)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const up = [.13, .05, -.05, -.13][i], out = [.105, .15, .15, .1][i]; B.add(pipe([[s * .024, -.014 + (1.5 - i) * .009, .004], [s * out * .5, up * .55 + .012, .064], [s * out * .85, up * .95, .04], [s * out * 1.02, up * 1.35, -.03]], t => lerp(.0082, .003, t) * (1 + .4 * Math.exp(-(((t - .36) / .05) ** 2)) + .35 * Math.exp(-(((t - .7) / .05) ** 2))), 30, 7), blk, 0, 0, 0, legs[(i + (s > 0)) % 2]); }
    // parcels on threads
    const D = [[-.1, .075, .028], [.105, .055, .021]].map(([x, L, r]) => { const J = B.joint(B.staff, x, 1 - .29 * Math.sqrt(1 - (x / .185) ** 2), 0); B.add(pipe([[0, 0, 0], [0, -L, 0]], flat(.0018), 2, 4), silk, 0, 0, 0, J); B.add(rod(-L - r * 2.6, -L, 16, 14, (y, a) => { const t = (y + L + r * 2.6) / (r * 2.6); return r * Math.sqrt(Math.max(0, Math.sin(t * 3.14))) * (1 + .08 * Math.sin(y * 420 + a)); }), silk, 0, 0, 0, J); B.add(ball(r * .55, 12, 8), B.gem, 0, -L - r * 1.3, r * .62, J); return J; });
    return (t, k) => { const w2 = Math.sin(t * 7) * (Math.sin(t * .7) > .3 ? 1 : .12); legs[0].rotation.z = w2 * .035; legs[1].rotation.z = -w2 * .035; S.position.y = .985 + Math.sin(t * .7) * .012; S.position.z = .034 + k * .07; S.rotation.x = -k * .5; D.forEach((J, i) => dangle(J, Math.sin(t * 1.6 + i) * .1, Math.sin(t * 2 + i * 2) * .16 + k * .4)); };
  },

  // Alchemist's flask: do not shake
  B => {
    const cop = B.metal('#d07a48'), glass = B.plain('#dff3ff', { roughness: .04, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide }), cork = B.wood('#c99a6a'); pole(B, B.wood('#4d3a4c')); socket(B, .67, .04);
    const gl = B.add(lathe([[0, .795], [.06, .802], [.108, .84], [.126, .9], [.113, .965], [.07, 1.02], [.034, 1.058], [.029, 1.13], [.031, 1.17], [.041, 1.176], [.042, 1.186], [.034, 1.19]], 40), glass); gl.castShadow = false; gl.renderOrder = 3;
    B.add(lathe([[0, .803], [.057, .81], [.102, .845], [.1185, .9], [.1135, .938], [0, .939]], 36), B.gem); B.add(new THREE.CylinderGeometry(.029, .025, .05, 18), cork, 0, 1.195, 0);
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + .785; B.add(pipe([polar(.03, a, .69), polar(.095, a, .745), polar(.137, a, .84), polar(.14, a, .92), polar(.118, a, .985), polar(.128, a, 1.01)], t => lerp(.0125, .004, t), 34, 8), B.iron); B.add(ball(.0095, 10, 8), B.gold, ...polar(.127, a, 1.015)); }
    B.add(new THREE.TorusGeometry(.139, .0056, 7, 44).rotateX(1.571), B.gold, 0, .895, 0); B.add(new THREE.TorusGeometry(.033, .0062, 7, 26).rotateX(1.571), B.gold, 0, 1.075, 0);
    // a coil that drips into a second bottle
    B.add(pipe([[0, 1.21, 0], [0, 1.25, 0], [.04, 1.285, 0], [.09, 1.27, 0], [.115, 1.22, .0], ...coil(1.03, 1.2, .022, 4).reverse().map(p => [p[0] + .15, p[1], p[2]]), [.165, 1.0, 0], [.166, .975, 0]], flat(.0068), 170, 7), cop);
    const v2 = B.add(lathe([[0, .87], [.024, .872], [.029, .885], [.027, .92], [.012, .943], [.011, .962], [.016, .966]], 20), glass, .166, 0, 0); v2.castShadow = false; B.add(lathe([[0, .874], [.022, .876], [.0255, .888], [.0245, .908], [0, .909]], 18), B.gem, .166, 0, 0); B.add(pipe([[.139, .895, 0], [.166, .868, 0], [.19, .885, 0]], flat(.0056), 12, 6), B.iron);
    // whatever is at the bottom has eyes
    const E = B.joint(B.staff, 0, .87, .075); for (const s of [-1, 1]) { B.add(ball(.0165, 14, 10), B.plain('#fffbe8', { roughness: .2 }), s * .024, 0, .012, E); B.add(ball(.0082, 10, 8), B.plain('#120d14', { roughness: .1 }), s * .024, 0, .0255, E); }
    const bub = bubbles(B, B.gem, [[-.05, .94, .03, .017], [.04, .94, -.04, .02], [.055, .94, .04, .013], [-.02, .94, -.06, .014], [0, .94, .07, .012]]), U = [0, 1, 2].map(i => { const J = B.joint(B.staff); B.add(ball(.0075, 10, 8), B.gem, 0, 0, 0, J); return J; });
    return (t, k) => { bub(t, k); E.position.x = Math.sin(t * .6) * .024; E.position.y = .87 + Math.sin(t * 1.1) * .01; E.scale.y = t % 3.7 < .13 ? .1 : 1; U.forEach((J, i) => { const q = (t * (.6 + k) + i / 3) % 1; J.position.set(Math.sin(q * 9 + i) * .012, .95 + q * .21, Math.cos(q * 7 + i) * .012); J.scale.setScalar(1 - q * .5); }); };
  },

  // Death cap: a fairy ring on a stick
  B => {
    const cap = B.plain('#7a2f8c', { roughness: .26, envMapIntensity: 1.2 }), stem = matt(B, '#c9b999', { roughness: .7 }), pale = B.plain('#f7ecd8', { roughness: .5 }), w = B.wood('#6b5648'); pole(B, w, barkR);
    const shroom = (x, y, z, s, lean, H2 = .22) => {
      const S = new THREE.Group(); S.position.set(x, y, z); S.scale.setScalar(s); S.rotation.set(0, 0, lean); B.staff.add(S);
      B.add(rod(0, H2, 16, 14, (q, a) => { const t = q / H2; return (.034 - .012 * t + .02 * Math.pow(Math.max(0, .25 - t) * 4, 2)) * (1 + .05 * Math.sin(a * 7)); }, q => [.012 * Math.sin(q * 14), 0]), stem, 0, 0, 0, S);
      B.add(lathe([[.028, H2 * .74], [.06, H2 * .64], [.064, H2 * .62], [.05, H2 * .7], [.024, H2 * .8]], 26, 0), pale, 0, 0, 0, S);
      B.add(rod(H2 - .012, H2 + .032, 5, 88, (q, a) => { const t = (q - H2 + .012) / .044; return lerp(.024, .146, t) * (1 - .05 * (Math.sin(a * 22) > 0) * (1 - t)); }), B.ice, 0, 0, 0, S);
      B.add(lathe([[.135, H2 + .022], [.152, H2 + .022], [.158, H2 + .035], [.152, H2 + .062], [.128, H2 + .1], [.088, H2 + .132], [.042, H2 + .15], [0, H2 + .155]], 40), cap, 0, 0, 0, S);
      const dome = (a, e) => { const c = Math.cos(e), yy = H2 + .03 + Math.sin(e) * .126; return [Math.cos(a) * c * .157, yy, Math.sin(a) * c * .157]; };
      [[0, .55, .024], [1.3, .35, .017], [2.4, .72, .021], [3.5, .3, .02], [4.4, .62, .015], [5.4, .34, .022], [.7, 1.05, .018], [3.9, 1.12, .02], [2.0, .3, .012], [4.9, .95, .012]].forEach(([a, e, r], i) => { const o = B.add(ball(r, 12, 8).scale(1, .38, 1), i % 3 ? pale : B.gem, ...dome(a, e), S); o.quaternion.setFromUnitVectors(v3(0, 1, 0), v3(Math.cos(a) * Math.cos(e), Math.sin(e) * 1.15, Math.sin(a) * Math.cos(e)).normalize()); });
    };
    shroom(0, .7, 0, 1.0, .04, .25); shroom(.028, .6, .018, .44, -.62, .24); shroom(-.024, .56, .02, .38, .75, .2); shroom(-.012, .67, -.028, .32, .95, .24); shroom(.02, .545, -.02, .3, -.9, .2);
    for (let i = 0; i < 7; i++) { const a = i * .9, v = coil(.42 + (i % 3) * .04, .7, t => .029 + .004 * Math.sin(t * 20 + i), .5, a, 10); B.add(pipe(v, t => .0052 * ends(t, 5) + .0004, 26, 6), i % 2 ? stem : w); }
    const P2 = [0, 1, 2, 3, 4].map(i => { const J = B.joint(B.staff); B.add(ball(.0062, 8, 6), B.glow, 0, 0, 0, J); return J; });
    return (t, k) => P2.forEach((J, i) => { const q = (t * (.16 + k * .4) + i / 5) % 1, a = i * 2.4 + q * 3; J.position.set(Math.cos(a) * (.1 + q * .08), .93 - q * .22 + (i % 2) * q * .3, Math.sin(a) * (.1 + q * .08)); J.scale.setScalar(Math.sin(q * 3.14) + .01); });
  }
];

// ============================================================ SEAMSTRESS
const threadM = (B, c = '#ff5f86', lit = .28) => matt(B, c, { roughness: .7, emissive: new THREE.Color(c), emissiveIntensity: lit });
// a wound ball: strands of yarn crossing a round core
function yarnBall(B, p, r, m, m2, n, seed) {
  B.add(ball(r * .955, 22, 16), m, 0, 0, 0, p); const rand = seeded(seed);
  for (let i = 0; i < n; i++) { const o = B.add(new THREE.TorusGeometry(r * (.965 + rand() * .035), r * .058, 5, 36), i % 4 ? m : m2, 0, 0, 0, p), a = i / n * 9.4; o.rotation.set(Math.sin(a) * 1.4 + (i % 3) * .11, a * 1.3 + (i % 3) * .1, 0); }
}
const pinAt = (B, m, from, dir, L, head, p) => { const d = v3(...dir).normalize(), q = v3(...from), o = B.add(new THREE.CylinderGeometry(.0024, .0024, L, 6), B.steel, 0, 0, 0, p); o.position.copy(q).addScaledVector(d, L / 2); o.quaternion.setFromUnitVectors(v3(0, 1, 0), d); q.addScaledVector(d, L); B.add(ball(head, 12, 8), m, q.x, q.y, q.z, p); };
const NEEDLES = [
  // Great needle: point down, thread through the eye
  B => {
    const st = B.metal('#e4eaf4'), th = threadM(B);
    B.add(rod(-1.02, .72, 60, 16, y => y < -.7 ? .0205 * Math.pow((y + 1.02) / .32, .75) + .0004 : .0205 + .003 * Math.max(0, y), straight), st); grip(B, -.13, .13, .0205, straight); grip(B, .32, .5, .0215, straight); band(B, .6, .0225, 1.4, straight);
    // the eye
    const v = []; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832; v.push([Math.sin(a) * .05 * (1 + .12 * Math.cos(a)), .93 - Math.cos(a) * .205, 0]); } B.add(pipe(v, (t, a) => .0205 * (1 - .22 * Math.abs(Math.cos(t * 6.2832))) * (.82 + .25 * Math.abs(Math.cos(a))), 80, 12, true), st);
    for (const f of [-1, 1]) for (const s of [-1, 1]) B.add(pipe([[s * .049, .8, f * .0165], [s * .062, .92, f * .0165], [s * .054, 1.05, f * .0165]], t => .004 * ends(t, 5) + .0002, 16, 5), B.gold);
    const Gm = B.joint(B.staff, 0, .96, 0); B.add(stone(.03, .062), B.gem, 0, 0, 0, Gm);
    // two turns through the eye, then down the shaft and away
    B.add(pipe([[-.02, .845, .05], [.0, .835, 0], [.03, .83, -.05], [.1, .85, -.03], [.105, .87, .02], [.04, .85, .055], [0, .82, 0], [-.05, .8, -.045], [-.075, .76, -.01], [-.03, .7, .04], ...coil(.53, .68, .0335, 4).reverse(), [.05, .5, .03], [.085, .4, .02], [.07, .28, .035], [.03, .22, .03]], t => .0072 * ends(t, 30) + .0008, 220, 6), th);
    const C = B.joint(B.staff, -.02, .845, .05); B.add(pipe([[0, 0, 0], [-.01, -.05, .012], [.006, -.11, .008], [-.008, -.17, .012]], t => .0068 * Math.min(1, (1 - t) * 10), 26, 6), th, 0, 0, 0, C); B.add(ball(.0125, 12, 8), B.gem, -.008, -.175, .012, C); for (let i = 0; i < 5; i++) B.add(pipe([[-.008, -.183, .012], [-.008 + (i - 2) * .006, -.205, .012 + (i % 2) * .008], [-.008 + (i - 2) * .008, -.228, .012]], flat(.0022), 6, 4), th, 0, 0, 0, C);
    return (t, k) => { Gm.rotation.y = t * 1.1 + k * 4; Gm.position.y = .965 + Math.sin(t * 1.9) * .012; dangle(C, Math.sin(t * 1.6) * .12, Math.sin(t * 2.2) * .18 + k * .6); };
  },

  // Great shears: they snap shut on every cast
  B => {
    pole(B, B.wood('#6b4450')); const ed = keen(B), fl = B.metal('#aeb9cb'), halves = [];
    for (const s of [1, -1]) {
      const J = B.joint(B.staff, 0, .82, s * .0085), K = into(B, J); halves.push([J, s]);
      forge(K, 34, t => [s * -.012 + s * .02 * Math.sin(t * 3), lerp(-.03, .46, t)], t => { const w = Math.pow(point(t, .25), .8), a = .011, b = .044 * w + .004 * (1 - t); return s > 0 ? { l: a * (t < .97 ? 1 : 0) * Math.min(1, (1 - t) * 8), r: b, th: .0075 * Math.min(1, (1 - t) * 8) } : { l: b, r: a * (t < .97 ? 1 : 0) * Math.min(1, (1 - t) * 8), th: .0075 * Math.min(1, (1 - t) * 8) }; }, fl, ed);
      // handle: a shank that swells into a finger loop
      const v = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; v.push([-s * .083 + Math.cos(a) * .046, -.155 + Math.sin(a) * .062, 0]); } K.add(pipe(v, (t, a) => .0128 * (1 + .25 * Math.sin(t * 6.28 + 1)), 60, 9, true), B.gold);
      K.add(pipe([[s * .006, .012, 0], [-s * .012, -.04, 0], [-s * .046, -.09, 0], [-s * .062, -.108, 0]], taper(.021, .012), 20, 10), B.gold); K.add(pipe([[-s * .03, -.05, .014], [-s * .048, -.035, .016], [-s * .062, -.05, .012], [-s * .054, -.064, .012]], taper(.006, .002), 16, 6), B.gold);
      for (const f of [-1, 1]) K.add(pipe([[s * .008, .06, f * .0085], [s * .022, .19, f * .009], [s * .02, .33, f * .0065]], t => .0036 * ends(t, 5) + .0002, 20, 5), B.gem);
    }
    B.add(new THREE.CylinderGeometry(.027, .027, .042, 24).rotateX(1.571), B.gold, 0, .82, 0); for (const f of [-1, 1]) B.add(stone(.0165, .014), B.gem, 0, .82, f * .022).rotation.x = f * 1.571;
    B.add(pipe([[0, .7, -.03], [0, .76, -.036], [0, .82, -.026]], flat(.015), 10, 8), B.iron);
    const th = threadM(B); B.add(pipe([[-.083, .62, .012], [-.05, .58, .035], [.02, .56, .04], [.07, .59, .02], [.083, .64, -.01], [.06, .57, -.04], [-.01, .54, -.04], [-.05, .5, -.01], [-.03, .42, .035], [-.045, .33, .03]], t => .006 * ends(t, 20) + .0006, 80, 6), th);
    return (t, k) => { const a = .2 + Math.sin(t * 1.3) * .045 - (k > .02 ? .2 * Math.sin(Math.min(1, (1 - k) * 3) * 3.14 / 2) : 0) + (k > .75 ? .3 * (k - .75) * 4 : 0); halves.forEach(([J, s]) => { J.rotation.z = -s * Math.max(.015, a); }); };
  },

  // Spool: a mile of thread, wound tight
  B => {
    const w = B.wood('#d6a06c'), th = threadM(B), pap = matt(B, '#fbf0d8'); pole(B, B.wood('#8a5a4a')); B.add(rod(.66, 1.17, 6, 12, flat(.0165), straight), B.gold);
    const S = B.joint(B.staff, 0, .94, 0);
    for (const s of [-1, 1]) { const g = lathe([[0, .118], [.052, .118], [.07, .122], [.108, .134], [.115, .143], [.115, .158], [.108, .166], [.05, .168], [.044, .176], [0, .176]], 40); B.add(g, w, 0, 0, 0, S).rotation.x = s > 0 ? 0 : Math.PI; B.add(new THREE.TorusGeometry(.116, .0048, 7, 48).rotateX(1.571), B.gold, 0, s * .151, 0, S); B.add(new THREE.CircleGeometry(.05, 30).rotateX(-s * 1.571), pap, 0, s * .1695, 0, S); }
    B.add(rod(-.128, .128, 120, 28, (y, a) => .079 + .011 * Math.cos(y * 12) + .0038 * Math.abs(Math.sin(y * 184 + a * .5))), th, 0, 0, 0, S);
    B.add(pipe(coil(-.1, .1, t => .095 + .006 * Math.sin(t * 3.14), 2.5), t => .0056 * ends(t, 14) + .0003, 90, 6), B.gem, 0, 0, 0, S); B.add(pipe(coil(.09, -.11, t => .095 + .006 * Math.sin(t * 3.14), 2, 1), t => .0056 * ends(t, 14) + .0003, 80, 6), B.gem, 0, 0, 0, S);
    B.add(lathe([[.0165, 1.12], [.03, 1.13], [.026, 1.145], [.0165, 1.155], [.019, 1.17], [0, 1.172]], 22), B.gold); B.add(stone(.022, .042), B.gem, 0, 1.205, 0);
    // a needle left in it, and the loose end
    const N = new THREE.Group(); N.position.set(.02, .95, .088); N.rotation.set(-.12, 0, -.85); B.staff.add(N); B.add(rod(-.19, .13, 20, 8, y => .0062 * Math.min(1, (y + .19) * 9) + .0003, straight), B.steel, 0, 0, 0, N); B.add(new THREE.TorusGeometry(1, .3, 6, 22).scale(.0085, .022, .012), B.steel, 0, .15, 0, N);
    B.add(pipe([[.135, 1.05, .088], [.17, 1.02, .08], [.18, .92, .06], [.14, .82, .05], [.1, .78, .02], [.05, .74, -.03], [-.03, .7, -.03], ...coil(.62, .68, .032, 2, 3.6).reverse(), [.05, .56, .03], [.06, .46, .03], [.035, .38, .034]], t => .0056 * ends(t, 30) + .0005, 130, 6), th);
    let a = 0, was = 0; return (t, k) => { a += Math.min(.1, Math.max(0, t - was)) * (.5 + k * 14); was = t; S.rotation.y = a; };
  },

  // Pincushion: the tomato, as tradition demands
  B => {
    const red = matt(B, '#d8352f', { roughness: .62 }), felt = matt(B, '#3f8a3a', { side: THREE.DoubleSide }), gs = threadM(B, '#2f6e2c'); pole(B, B.wood('#8a5a4a')); const Y = .95;
    B.add(lathe([[.026, .69], [.04, .7], [.034, .72], [.05, .76], [.086, .802], [.1, .83], [.095, .84], [0, .835]], 34).translate(0, .034, 0), B.gold); B.add(rod(.68, .74, 2, 12, flat(.025), straight), B.gold);
    const lobe = a => 1 - .085 * Math.pow(Math.abs(Math.cos(a * 4)), 14), g = ball(1, 72, 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x), s = .137 * (r > .02 ? lobe(a) : 1); p.setXYZ(i, x * s, y * .112 - .02 * Math.exp(-r * r * 9) * Math.sign(y), z * s); } g.computeVertexNormals(); closeSeam(g, 30, 72); B.add(g, red, 0, Y, 0);
    for (let i = 0; i < 8; i++) { const a = (i * .7854), v = []; for (let j = 0; j <= 10; j++) { const e = lerp(1.35, -1.3, j / 10); v.push(polar(Math.cos(e) * .1275, a, Y + Math.sin(e) * .1125 - .02 * Math.exp(-(Math.cos(e) ** 2) * 9) * Math.sign(e))); } B.add(pipe(v, flat(.0034), 22, 5), gs); }
    for (let i = 0; i < 6; i++) { const o = growLeaf(B, felt, 0, Y + .097, 0, i * 1.047 + .2, .16 + (i % 2) * .12, .088 - (i % 2) * .016); o.scale.x = .8; } B.add(ball(.0165, 12, 8), gs, 0, Y + .102, 0);
    const cols = [B.gem, matt(B, '#ffd23f', { roughness: .25 }), B.gem, matt(B, '#3fa7ff', { roughness: .25 }), matt(B, '#ffffff', { roughness: .25 })];
    [[.5, .9, .075], [1.5, .62, .095], [2.3, 1.0, .06], [3.2, .55, .085], [4.0, .85, .1], [4.9, .5, .07], [5.7, .75, .09], [.1, .3, .06], [2.7, .2, .075], [4.4, .15, .06], [1.1, .22, .07]].forEach(([a, e, L], i) => { const d = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)]; pinAt(B, cols[i % 5], [d[0] * .115, Y + d[1] * .095, d[2] * .115], [d[0], d[1] + .1 * Math.sin(i * 3), d[2]], L, i % 3 ? .0115 : .015); });
    const N = new THREE.Group(); N.position.set(0, Y + .12, 0); N.rotation.set(.12, 0, -.24); B.staff.add(N); B.add(rod(-.1, .13, 14, 8, flat(.0068), straight), B.steel, 0, 0, 0, N); B.add(new THREE.TorusGeometry(1, .28, 6, 26).scale(.0125, .034, .013), B.steel, 0, .16, 0, N); B.add(stone(.0085, .018), B.gem, 0, .16, 0, N);
    // the little strawberry that keeps needles sharp
    const C = B.joint(B.staff, .085, .845, .06); B.add(pipe([[0, 0, 0], [.018, -.03, .004], [.012, -.08, 0]], flat(.0035), 12, 5), gs, 0, 0, 0, C); B.add(lathe([[0, -.158], [.013, -.148], [.028, -.12], [.031, -.1], [.022, -.084], [0, -.08]], 20), red, .012, 0, 0, C); for (let i = 0; i < 5; i++) growLeaf(B, felt, .012, -.082, 0, i * 1.257, -.25, .036, C); for (let i = 0; i < 12; i++) { const a = i * 2.4, y = -.095 - (i % 4) * .013; B.add(ball(.0024, 6, 4), cols[1], .012 + Math.cos(a) * (.031 - (i % 4) * .004), y, Math.sin(a) * (.031 - (i % 4) * .004), C); }
    return (t, k) => dangle(C, Math.sin(t * 1.7) * .14, Math.sin(t * 2.1) * .2 + k * .6);
  },

  // Crochet hook: with a ball of yarn it refuses to let go of
  B => {
    const st = B.metal('#e4eaf4'), y1 = threadM(B), y2 = threadM(B, '#f0c088', .04); pole(B, B.wood('#7a4a58')); socket(B, .66, .034);
    B.add(pipe([[0, .68, 0], [0, .9, 0], [0, 1.12, 0], [0, 1.2, 0], [.004, 1.27, 0], [.032, 1.31, 0], [.062, 1.292, 0], [.066, 1.252, 0], [.05, 1.232, 0]], t => lerp(.0165, .0125, t) * (t > .9 ? Math.pow((1 - t) * 10, .5) * .8 + .2 : 1), 70, 11), st);
    const S = B.joint(B.staff, 0, .93, 0); yarnBall(B, S, .128, y1, y2, 26, 3);
    B.add(ball(.03, 18, 14), B.gem, 0, 1.09, 0); B.add(new THREE.TorusGeometry(.021, .0052, 7, 24).rotateX(1.571), B.gold, 0, 1.128, 0);
    // the strand it has caught, with a row of loops
    B.add(pipe([[.1, 1.0, .05], [.15, 1.06, .04], [.13, 1.17, .02], [.08, 1.225, .012], [.048, 1.262, .016], [.03, 1.262, 0], [.045, 1.25, -.018], [.085, 1.2, -.012], [.13, 1.13, -.02], [.165, 1.04, -.01], [.16, .93, .02]], t => .0078 * ends(t, 24) + .0006, 80, 7), y1);
    const C = B.joint(B.staff, -.09, .85, .05); for (let i = 0; i < 6; i++) { const y = -.018 - i * .031, o = B.add(new THREE.TorusGeometry(1, .34, 6, 20).scale(.0145, .021, .015), i % 2 ? y2 : y1, 0, y, 0, C); o.rotation.y = i % 2 ? 1.2 : .2; } B.add(stone(.0125, .022), B.gem, 0, -.215, 0, C);
    for (const d of [1, -1]) B.add(pipe(coil(.54, .64, .031, 2, d > 0 ? 0 : 1.6), t => .006 * ends(t, 12) + .0004, 60, 6), d > 0 ? y1 : y2);
    let a = 0, was = 0; return (t, k) => { a += Math.min(.1, Math.max(0, t - was)) * (.35 + k * 9); was = t; S.rotation.y = a; dangle(C, Math.sin(t * 1.5) * .1, Math.sin(t * 1.9) * .16 + k * .5); };
  },

  // Puppet master: a rag doll, a control bar and no explanation
  B => {
    const w = B.wood('#a8744e'), sack = matt(B, '#d9bd8c', { roughness: .95 }), dress = matt(B, EL.thread.dk, { roughness: .9 }), blk = B.plain('#17131a', { roughness: .2 }), th = threadM(B), silk = B.plain('#fff4ec', { roughness: .6, emissive: '#8a7a70', emissiveIntensity: .4 });
    shaft(B, B.wood('#5f3f48'), .025, .66, barkR); band(B, .6, .028, 1.5);
    B.add(pipe([[0, .62, 0], [-.02, .73, 0], [-.09, .83, 0], [-.155, .95, 0], [-.165, 1.09, 0], [-.115, 1.22, 0], [-.03, 1.275, 0], [.04, 1.27, 0], [.062, 1.235, 0]], (t, a) => lerp(.0195, .0085, t) * (1 + .1 * Math.sin(a * 3 + t * 24)) * Math.min(1, (1 - t) * 24 + .1), 80, 10), B.wood('#5f3f48'));
    B.add(pipe([[-.16, 1.0, 0], [-.115, 1.01, 0], [-.1, 1.05, 0], [-.122, 1.07, 0]], taper(.0085, .002), 20, 7), B.gold);
    const H = B.joint(B.staff, .058, 1.236, 0); B.add(new THREE.TorusGeometry(.0125, .0035, 6, 18), B.gold, 0, -.01, 0, H);
    B.add(new RoundedBoxGeometry(.26, .018, .03, 2, .006), w, 0, -.032, 0, H); B.add(new RoundedBoxGeometry(.03, .018, .19, 2, .006), w, 0, -.034, 0, H); B.add(stone(.0125, .012), B.gem, 0, -.02, 0, H);
    // the doll hangs in its own group: head, body, then arms and legs that swing
    const D = B.joint(H, 0, -.25, 0); B.add(ball(1, 24, 18).scale(.05, .053, .046), sack, 0, .03, 0, D); B.add(rod(-.118, -.012, 12, 18, (y, a) => lerp(.056, .022, (y + .118) / .106) * (1 + .09 * Math.sin(a * 7) * (1 - (y + .118) / .106)), straight), dress, 0, 0, 0, D);
    for (const s of [-1, 1]) { B.add(new THREE.CylinderGeometry(.0135, .0135, .006, 18).rotateX(1.571), s > 0 ? blk : B.gem, s * .019, .037, .044, D); B.add(new THREE.TorusGeometry(.0125, .0026, 6, 20), s > 0 ? B.gem : blk, s * .019, .037, .0475, D); }
    B.add(pipe([[-.022, .008, .043], [-.008, .001, .0465], [.008, .001, .0465], [.022, .009, .043]], flat(.0022), 10, 5), blk, 0, 0, 0, D); for (let i = 0; i < 5; i++) B.add(new THREE.BoxGeometry(.002, .011, .003), blk, -.018 + i * .009, .004 + Math.abs(i - 2) * .0018, .0465, D);
    for (let i = 0; i < 14; i++) { const a = 1.9 + i / 13 * 5.6, r = .044; B.add(pipe([[Math.cos(a) * .012, .083, Math.sin(a) * .012], [Math.cos(a) * r, .07, Math.sin(a) * r * .95], [Math.cos(a) * r * 1.32, .03, Math.sin(a) * r * 1.25], [Math.cos(a) * r * 1.22, -.012 + (i % 3) * .01, Math.sin(a) * r * 1.2]], t => .0068 * Math.min(1, (1 - t) * 8 + .2), 14, 6), th, 0, 0, 0, D); }
    B.add(stone(.0135, .016), B.gem, .004, -.055, .04, D).rotation.x = 1.571; B.add(pipe([[-.026, -.02, .02], [0, -.028, .03], [.026, -.02, .02]], flat(.0055), 10, 6), B.gold, 0, 0, 0, D);
    const limb = (x, y, L, m2) => { const J = B.joint(D, x, y, 0); B.add(pipe([[0, 0, 0], [0, -L * .5, .004], [0, -L, 0]], t => .0125 * (1 + .3 * t) * Math.min(1, (1 - t) * 9 + .2), 14, 9), sack, 0, 0, 0, J); B.add(ball(.0175, 14, 10).scale(1, .8, 1.25), m2, 0, -L, .004, J); B.add(new THREE.TorusGeometry(.0135, .0032, 6, 16).rotateX(1.571), th, 0, -L * .55, .003, J); return J; };
    const aL = limb(-.026, -.022, .085, sack), aR = limb(.026, -.022, .085, sack), lL = limb(-.022, -.112, .095, blk), lR = limb(.022, -.112, .095, blk); aL.rotation.z = -1.0; aR.rotation.z = 1.0;
    for (const [x, z, X2, Y2] of [[-.12, 0, -.098, -.31], [.12, 0, .098, -.31], [0, .082, .008, -.17], [0, -.082, -.008, -.17]]) B.add(pipe([[x, -.036, z], [X2, Y2, z * .15]], flat(.0017), 2, 4), silk, 0, 0, 0, H);
    return (t, k) => { dangle(H, Math.sin(t * 1.4 + 1) * .07, Math.sin(t * 1.9) * .1 + k * .25); const j = Math.sin(t * 3.1); aL.rotation.z = -1.0 - j * .16 - k * .9; aR.rotation.z = 1.0 - j * .16 + k * .9; lL.rotation.set(j * .3 + k * .6, 0, -.1); lR.rotation.set(-j * .3 + k * .6, 0, .1); D.rotation.y = Math.sin(t * .7) * .45; };
  }
];

// what each school carries. Anyone not listed has a staff
const CARRIED = { blade: SWORDS, food: SPOONS, music: FORKS, venom: SERPENTS, thread: NEEDLES };

// Pans, clefs and fiddles have a front. You always see your own from behind, so your copy is turned to face you. Everyone else sees theirs from the front
const HAS_FRONT = { food: 1, music: 1, thread: 1, rift: 1 };
function faceOwner(m, school) {
  if (!HAS_FRONT[school]) return;
  const g = new THREE.Group(); g.rotation.y = Math.PI;
  for (const o of [...m.staff.children]) if (o !== m.gem) g.add(o);
  m.staff.add(g);
}
