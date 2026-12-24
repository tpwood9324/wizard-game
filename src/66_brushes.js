// ============================================================ WHAT THE PAINTER AND THE RIFTWALKER CARRY
// Built like the staffs: the hand is at 0, the foot at -1, and spells leave from TIP_Y.
// The wet end of a brush takes its colour from staff.userData.wet, which 86_zz7paint.js sets to the last colour used
const wetPaint = (B, rough = .22) => {
  const m = B.plain('#ff2e3e', { roughness: rough, emissive: '#ff2e3e', emissiveIntensity: .35 });
  (B.wets = B.wets || []).push(m);
  return m;
};
const wetLook = B => {
  const c = new THREE.Color('#ff2e3e');
  return (t, k) => {
    const w = B.staff.userData.wet;
    if (w) c.lerp(_wetC.set(w), .16);
    for (const m of B.wets) { m.color.copy(c); m.emissive.copy(c); m.emissiveIntensity = .32 + k * 1.1; }
  };
};
const _wetC = new THREE.Color();
// a lacquered handle that swells toward the ferrule and has a hole to hang it by
function brushHandle(B, col, r = .021, top = .52) {
  const m = B.plain(col, { roughness: .25 });
  B.add(rod(-.93, top, 44, 16, y => { const t = (y + .93) / (top + .93); return r * (.55 + 1.05 * Math.sin(Math.PI * Math.pow(t, 1.9)) + .35 * t); }, straight), m);
  B.add(new THREE.TorusGeometry(.03, .009, 8, 24), B.gold, 0, -.965, 0);
  grip(B, -.12, .12, r * 1.35, straight);
  return m;
}
// a tuft: round in section, belly in the middle, drawn to a point. Slightly ribbed, so that it reads as hair
const tuft = (y0, y1, r, tip = .02, flatZ = 1) => { const g = rod(y0, y1, 26, 40, (y, a) => { const t = (y - y0) / (y1 - y0); return (r * (.82 + .34 * Math.sin(Math.min(1, t * 1.5) * Math.PI)) * (1 - Math.pow(t, 2.6)) + tip * t * (1 - t)) * (1 + .045 * Math.sin(a * 20) * (1 - t * .5)); }, y => { const t = (y - y0) / (y1 - y0); return [.02 * t * t, 0]; }); if (flatZ !== 1) g.scale(1, 1, flatZ); return g; };
const drop = (B, m, x, y, z, s) => B.add(new THREE.SphereGeometry(.02 * s, 12, 10).scale(1, 1.5, 1), m, x, y, z);

const BRUSHES = [
  // Round brush: red lacquer, a gold ferrule and a fat pointed head
  B => {
    brushHandle(B, '#8c1c2c');
    B.add(lathe([[.03, .5], [.046, .52], [.05, .6], [.044, .62], [.056, .66], [.06, .74], [.052, .76]], 28), B.gold);
    for (const y of [.545, .575, .7]) B.add(new THREE.TorusGeometry(y > .65 ? .06 : .049, .005, 6, 28).rotateX(1.5708), B.gold, 0, y, 0);
    const dry = B.plain('#c9a36a', { roughness: .9 }), wet = wetPaint(B);
    B.add(tuft(.74, .92, .064, .02), dry);
    B.add(tuft(.8, 1.2, .078, .012), wet);
    drop(B, wet, .03, .77, .05, 1); drop(B, wet, -.05, .74, .02, .7);
    return wetLook(B);
  },
  // House painter's brush: broad, flat, and dripping
  B => {
    const w = B.wood('#b98a55');
    B.add(rod(-.93, .56, 40, 16, y => .017 + .02 * Math.pow(Math.max(0, (y + .1) / .66), 2), straight).scale(1.35, 1, .8), w);
    grip(B, -.12, .12, .024, straight);
    B.add(new RoundedBoxGeometry(.3, .15, .075, 3, .012), B.steel, 0, .63, 0);
    for (const x of [-.11, 0, .11]) for (const s of [-1, 1]) B.add(ball(.01, 10, 8), B.gold, x, .63, s * .039);
    const hair = B.plain('#3a2a20', { roughness: .95 }), wet = wetPaint(B), n = 17;
    for (let i = 0; i < n; i++) { const x = (i / (n - 1) - .5) * .27, L = .3 + .04 * Math.sin(i * 2.3); B.add(new THREE.CapsuleGeometry(.013, L * .5, 3, 7).scale(1, 1, 2.1), hair, x, .77, 0); B.add(new THREE.CapsuleGeometry(.0155, L * .62, 3, 8).scale(1.05, 1, 2.2), wet, x * 1.06, .95 + .02 * Math.sin(i * 1.7), 0).rotation.z = -x * .25; }
    drop(B, wet, -.09, .73, .05, 1.3); drop(B, wet, .1, .7, .045, 1);
    return wetLook(B);
  },
  // Fan brush: a peacock's tail of bristle
  B => {
    brushHandle(B, '#1d3f78', .019);
    B.add(lathe([[.028, .5], [.042, .52], [.04, .66]], 24), B.gold);
    B.add(new RoundedBoxGeometry(.13, .1, .035, 3, .012), B.gold, 0, .69, 0);
    const wet = wetPaint(B), dry = B.plain('#d8bd8a', { roughness: .9 }), n = 23;
    for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 1.75, L = .4 - .05 * Math.abs(a); for (const [m, q0, q1, r] of [[dry, .02, .55, .009], [wet, .5, 1, .0125]]) B.add(pipe([0, .5, 1].map(q => { const u = lerp(q0, q1, q); return [Math.sin(a) * L * u + a * .035, .72 + Math.cos(a) * L * u, .012 * Math.sin(i * 2) * u]; }), t => r * Math.min(1, (1 - t) * 6 + .3), 8, 6), m); }
    return wetLook(B);
  },
  // Paint roller: a bent wire, a fat sleeve, and it really turns
  B => {
    B.add(rod(-.93, .14, 30, 14, () => .024, straight), B.plain('#2b6a4a', { roughness: .4 }));
    grip(B, -.14, .12, .027, straight);
    B.add(pipe([[0, .1, 0], [0, .5, 0], [.02, .6, 0], [.2, .66, 0], [.235, .74, 0], [.235, .93, 0], [.2, .96, 0], [.14, .96, 0]], flat(.0125), 50, 9), B.steel);
    const R = B.joint(B.staff, 0, .96, 0), wet = wetPaint(B, .5);
    B.add(new THREE.CylinderGeometry(.095, .095, .36, 34, 1).rotateZ(1.5708), wet, 0, 0, 0, R);
    for (let i = 0; i < 9; i++) { const a = i * .698; B.add(new THREE.CapsuleGeometry(.017, .3, 3, 7).rotateZ(1.5708), wet, 0, Math.cos(a) * .087, Math.sin(a) * .087, R); }
    for (const s of [-1, 1]) B.add(new THREE.CylinderGeometry(.05, .05, .02, 20).rotateZ(1.5708), B.steel, s * .185, 0, 0, R);
    const look = wetLook(B);
    let a = 0, last = 0;
    return (t, k) => { a += Math.min(.05, Math.max(0, t - last)) * (1.2 + k * 26); last = t; R.rotation.x = a; look(t, k); };
  },
  // Palette knife: a trowel of springy steel with the colour smeared along it
  B => {
    brushHandle(B, '#4a2c1c', .02, .42);
    B.add(lathe([[.024, .4], [.032, .42], [.026, .5], [.014, .52]], 20), B.gold);
    B.add(pipe([[0, .5, 0], [0, .58, -.05], [0, .64, -.05]], flat(.012), 18, 8), B.steel);
    const s = new THREE.Shape(); s.moveTo(-.03, 0); s.quadraticCurveTo(-.15, .1, -.13, .3); s.quadraticCurveTo(-.1, .52, 0, .64); s.quadraticCurveTo(.1, .52, .13, .3); s.quadraticCurveTo(.15, .1, .03, 0); s.closePath();
    B.add(plate(s, .008, .003), B.steel, 0, .62, -.05);
    const p = new THREE.Shape(); p.moveTo(-.09, .2); p.bezierCurveTo(-.12, .34, -.07, .5, 0, .6); p.bezierCurveTo(.06, .52, .1, .4, .1, .3); p.bezierCurveTo(.05, .34, 0, .2, -.09, .2);
    B.add(plate(p, .02, .012), wetPaint(B), 0, .62, -.035);
    return wetLook(B);
  },
  // Giant crayon: paper sleeve and all
  B => {
    const wet = wetPaint(B, .55), pap = B.plain('#f4ecd8', { roughness: .8 });
    B.add(new THREE.CylinderGeometry(.062, .062, 1.62, 26), wet, 0, -.1, 0);
    B.add(new THREE.CylinderGeometry(.0655, .0655, 1.3, 26, 1, true), pap, 0, -.15, 0);
    for (const y of [-.72, .42]) for (const q of [0, .035]) B.add(new THREE.TorusGeometry(.066, .0045, 6, 26).rotateX(1.5708), B.iron, 0, y + q, 0);
    B.add(pipe([[.0, .3, .067], [.012, .1, .067], [-.012, -.1, .067], [.012, -.3, .067], [0, -.5, .067]], flat(.0055), 30, 6), B.iron);
    B.add(lathe([[.06, .7], [.05, .72], [.024, .96], [.02, 1.0], [.01, 1.015], [0, 1.02]], 24), wet);
    return wetLook(B);
  }
];

// ---- keys to doors that are not there
const riftTear = (w, h) => { const s = new THREE.Shape(); s.moveTo(0, -h); s.quadraticCurveTo(w * .9, -h * .3, w, .02); s.quadraticCurveTo(w * .8, h * .4, 0, h); s.quadraticCurveTo(-w * .8, h * .35, -w, -.02); s.quadraticCurveTo(-w * .85, -h * .4, 0, -h); return s; };
const keyBits = (B, m, y, n = 3) => { for (let i = 0; i < n; i++) B.add(new RoundedBoxGeometry(.11 - (i % 2) * .035, .035, .03, 2, .006), m, .062 - (i % 2) * .018, y + i * .055, 0); };
const RIFTKEYS = [
  // Rift key: the bow of the key is a tear in the air, and its bit is at the foot
  B => {
    const dark = B.metal('#3c3560');
    B.add(rod(-.94, .55, 40, 12, y => .019 + .004 * Math.sin(y * 22), straight), dark);
    grip(B, -.13, .13, .021, straight); keyBits(B, B.gold, -.88, 3); band(B, .5, .024, 1.4, straight);
    for (const s of [-1, 1]) { B.add(pipe([[0, .54, 0], [s * .1, .62, 0], [s * .185, .84, 0], [s * .15, 1.06, 0], [s * .03, 1.24, 0]], t => .021 * (1 - t * .75), 34, 9), B.gold); B.add(crystal(.022, .11), B.gem, s * .19, .84, 0).rotation.z = -s * 1.2; }
    const J = B.joint(B.staff, 0, .88, 0);
    B.add(plate(riftTear(.105, .26), .004, .003), B.gem, 0, 0, 0, J);
    const L = [0, 1, 2, 3].map(i => { const q = B.joint(B.staff, 0, .88, 0); B.add(crystal(.013, .06), B.glow, .26, 0, 0, q); return q; });
    return (t, k) => { J.rotation.y = t * (.7 + k * 5); J.scale.setScalar(1 + .06 * Math.sin(t * 5) + k * .3); L.forEach((q, i) => { q.rotation.set(.3 * Math.sin(t + i), t * 1.3 + i * 1.571, .2); q.position.y = .88 + .05 * Math.sin(t * 2 + i * 2); }); };
  },
  // Broken mirror: the pieces no longer agree about where they are
  B => {
    B.add(rod(-.94, .56, 40, 12, () => .02, straight), B.metal('#77808e')); foot(B, .02, straight); grip(B, -.13, .13, .021, straight); band(B, .5, .023, 1.5, straight);
    B.add(new THREE.TorusGeometry(.225, .02, 10, 44), B.gold, 0, .84, 0);
    for (let i = 0; i < 8; i++) { const a = i * .785; B.add(ball(.024, 12, 8), B.gold, Math.cos(a) * .225, .84 + Math.sin(a) * .225, 0); }
    const G2 = [], glass = B.plain('#cfe9ff', { metalness: 1, roughness: .05, envMapIntensity: 2.2, emissive: '#4dffb8', emissiveIntensity: .12, side: THREE.DoubleSide });
    for (let i = 0; i < 7; i++) { const a0 = i * .898, a1 = a0 + .86, s = new THREE.Shape(); s.moveTo(Math.cos(a0 + .4) * .02, Math.sin(a0 + .4) * .02); s.lineTo(Math.cos(a0) * .2, Math.sin(a0) * .2); s.lineTo(Math.cos(a1) * .2, Math.sin(a1) * .2); const q = B.joint(B.staff, 0, .84, 0); B.add(plate(s, .004, .002), glass, 0, 0, 0, q); G2.push([q, a0 + .43]); }
    B.add(ball(.03, 16, 12), B.gem, 0, .84, .01);
    return (t, k) => G2.forEach(([q, a], i) => { const o = .012 + .012 * Math.sin(t * 1.6 + i * 1.9) + k * .09; q.position.set(Math.cos(a) * o, .84 + Math.sin(a) * o, .02 * Math.sin(t * 2 + i) + k * .05); q.rotation.set(.12 * Math.sin(t * 1.3 + i), .12 * Math.cos(t + i * 2), 0); });
  },
  // Compass ring: three rings that never point the same way
  B => {
    B.add(rod(-.94, .56, 40, 14, (y, a) => .019 + .003 * Math.cos(a * 4 + y * 14), straight), B.metal('#5b4a2c')); foot(B, .02, straight); grip(B, -.13, .13, .021, straight); band(B, .5, .023, 1.5, straight);
    for (const s of [-1, 1]) B.add(pipe([[0, .55, 0], [s * .16, .62, 0], [s * .25, .86, 0]], t => .015 * (1 - .4 * t), 20, 8), B.gold);
    const R = [.235, .18, .125].map((r, i) => { const q = B.joint(B.staff, 0, .87, 0); B.add(new THREE.TorusGeometry(r, .0105, 8, 48), i === 1 ? B.steel : B.gold, 0, 0, 0, q); for (let j = 0; j < 4; j++) B.add(crystal(.012, .05), B.glow, Math.cos(j * 1.571) * r, Math.sin(j * 1.571) * r, 0, q); return q; });
    const N = B.joint(B.staff, 0, .87, 0); B.add(plate(riftTear(.026, .12), .006, .004), B.gem, 0, 0, 0, N);
    return (t, k) => { R[0].rotation.set(0, t * .8, 0); R[1].rotation.set(t * 1.1 + k * 3, .4, 0); R[2].rotation.set(.6, 0, t * 1.5); R[2].rotation.y = -t * 1.3 - k * 4; N.rotation.z = Math.sin(t * .9) * 1.4 + k * 6; };
  },
  // Skeleton key: made of what it says
  B => {
    const b = B.plain('#e4d9be', { roughness: .55 });
    B.add(rod(-.94, .52, 60, 12, y => .018 + .009 * Math.pow(Math.abs(Math.sin(y * 13)), 6), straight), b);
    for (let i = 0; i < 9; i++) B.add(new THREE.TorusGeometry(.022, .007, 6, 16).rotateX(1.5708), b, 0, .16 + i * .04, 0);
    grip(B, -.13, .13, .022, straight); keyBits(B, b, -.88, 3);
    const J = skullHead(B, B.staff, .7, b);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) B.add(pipe([[s * .03, .56 + i * .03, 0], [s * (.17 - i * .015), .66 + i * .075, 0], [s * (.15 - i * .03), .9 + i * .07, 0], [s * .03, 1.0 + i * .065, 0]], t => .0125 * Math.min(1, (1 - t) * 5 + .25), 22, 7), b);
    B.add(plate(riftTear(.06, .13), .004, .003), B.gem, 0, .95, 0);
    return (t, k) => { if (J && J.rotation) J.rotation.x = .05 + .05 * Math.sin(t * 2) + k * .5; };
  }
];
CARRIED.paint = BRUSHES;
CARRIED.rift = RIFTKEYS;
