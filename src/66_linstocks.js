// ============================================================ THE BOMBER'S LINSTOCKS: the long poles gunners used to light cannon from a safe distance. His have the bomb on the end
// Built with the same parts as the staffs, and held the same way: the foot is at -1, the head starts near .7, and spells leave from TIP_Y
// a fuse that burns: a rope, and a spark at the end of it that jumps about
function litFuse(B, pts, r = .009) {
  const end = pts[pts.length - 1], J = B.joint(B.staff, ...end);
  B.add(pipe(pts, taper(r, r * .8), 24, 8), matt(B, '#cbb083', { roughness: .95 }));
  B.add(stone(.017, .02), B.gem, 0, 0, 0, J);
  B.add(new THREE.OctahedronGeometry(.03).scale(.35, 1.5, .35), B.glow, 0, .012, 0, J);
  return (t, k) => { J.scale.setScalar(.8 + .3 * Math.sin(t * 31) * Math.sin(t * 17) + k * 1.2); J.rotation.y = t * 9; };
}
const stripes = B => { const m = B.plain('#ffffff', { roughness: .5 }); m.map = bmStripeTex(); return m; };
let bmStripeT = null;
const bmStripeTex = () => bmStripeT || (bmStripeT = cvTex(128, 64, g => { g.fillStyle = '#ffc400'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#17140f'; for (let i = -1; i < 5; i++) { g.beginPath(); g.moveTo(i * 32, 64); g.lineTo(i * 32 + 16, 64); g.lineTo(i * 32 + 48, 0); g.lineTo(i * 32 + 32, 0); g.fill(); } }));
// iron claws that hold whatever is on top
const claws = (B, y, r, n = 4) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .4; B.add(pipe([polar(.02, a, y - .06), polar(r * .75, a, y - .02), polar(r * 1.04, a, y + r * .55), polar(r * .98, a, y + r * 1.05)], t => lerp(.014, .006, t), 20, 7), B.gold); } };

const LINSTOCKS = [
  // Round bomb: black iron, a brass cap, and a fuse that never seems to get shorter
  B => {
    const iron = B.plain('#1e2229', { metalness: .55, roughness: .3, envMapIntensity: 1.5 });
    pole(B, B.wood('#8a5a34')); claws(B, .7, .15);
    B.add(ball(.155, 36, 24), iron, 0, .86, 0);
    B.add(new THREE.TorusGeometry(.154, .011, 8, 44).rotateX(Math.PI / 2), stripes(B), 0, .86, 0);
    B.add(lathe([[0, 1.0], [.05, 1.0], [.056, 1.012], [.05, 1.05], [.038, 1.056], [0, 1.056]], 24), B.gold);
    return litFuse(B, [[0, 1.05, 0], [.005, 1.11, 0], [.04, 1.15, .01], [.085, 1.14, .01]]);
  },

  // Dynamite: six sticks, some string, and an alarm clock
  B => {
    const red = matt(B, '#c02a1c', { roughness: .7 }), card = matt(B, '#e2c89a'), dial = matt(B, '#f6efdc', { roughness: .4 }), black = matt(B, '#1a1714');
    pole(B, B.wood('#6e4a34')); socket(B, .68, .07);
    for (let i = 0; i < 7; i++) { const a = i * 1.047, r = i < 6 ? .078 : 0, x = Math.cos(a) * r, z = Math.sin(a) * r, h = .3 + (i % 3) * .02; B.add(new THREE.CylinderGeometry(.037, .037, h, 18), red, x, .72 + h / 2, z); B.add(new THREE.CylinderGeometry(.032, .032, .008, 18), card, x, .722 + h, z); }
    for (const y of [.79, .95]) B.add(new THREE.TorusGeometry(.117, .009, 8, 40).rotateX(Math.PI / 2), matt(B, '#cbb083'), 0, y, 0);
    B.add(new THREE.CylinderGeometry(.066, .066, .04, 30).rotateX(Math.PI / 2), B.gold, 0, .87, .125); B.add(new THREE.CylinderGeometry(.056, .056, .006, 30).rotateX(Math.PI / 2), dial, 0, .87, .147);
    for (const s of [-1, 1]) B.add(ball(.022, 14, 10).scale(1, .7, 1), B.gold, s * .04, .945, .125);
    for (let i = 0; i < 12; i++) B.add(new THREE.BoxGeometry(.004, i % 3 ? .006 : .012, .003).translate(0, .046, 0).rotateZ(i * .5236), black, 0, .87, .151);
    const H = B.joint(B.staff, 0, .87, .153), M2 = B.joint(B.staff, 0, .87, .155); B.add(new THREE.BoxGeometry(.007, .028, .003).translate(0, .013, 0), black, 0, 0, 0, H); B.add(new THREE.BoxGeometry(.005, .043, .003).translate(0, .02, 0), B.glow, 0, 0, 0, M2);
    const f = litFuse(B, [[0, 1.0, 0], [-.01, 1.09, 0], [-.05, 1.14, .01], [-.09, 1.12, .02]]);
    return (t, k) => { f(t, k); M2.rotation.z = -Math.floor(t * 2) * .5236 - k * 6; H.rotation.z = -t * .1; };
  },

  // Powder keg: do not shake
  B => {
    const w = B.wood('#b8763e'), iron = B.iron, grain = matt(B, '#25211e', { roughness: 1 });
    pole(B, B.wood('#5f3f2a')); claws(B, .7, .13, 3);
    B.add(lathe([[0, .72], [.112, .72], [.12, .735], [.142, .82], [.15, .89], [.142, .96], [.12, 1.045], [.112, 1.06], [.104, 1.05], [.104, 1.035], [0, 1.035]], 36), w);
    for (const [y, r] of [[.755, .131], [.82, .1445], [.96, .1445], [1.02, .131]]) B.add(new THREE.CylinderGeometry(r, r, .02, 36, 1, true), iron, 0, y, 0);
    B.add(new THREE.CylinderGeometry(.153, .153, .062, 36, 1, true), stripes(B), 0, .89, 0);
    B.add(ball(1, 24, 14).scale(.098, .035, .098), grain, 0, 1.035, 0);
    for (let i = 0; i < 9; i++) B.add(ball(.008, 6, 5), grain, Math.cos(i * 2.4) * .12, 1.05 + (i % 3) * .008, Math.sin(i * 2.4) * .12);
    B.add(ball(.02, 12, 8), B.gem, 0, .89, .15);
    return litFuse(B, [[.02, 1.05, .02], [.05, 1.12, .03], [.1, 1.15, .02], [.14, 1.11, .01]]);
  },

  // Drill head: it turns faster when he is up to something
  B => {
    const J = B.joint(B.staff, 0, .9, 0), P2 = [];
    pole(B, B.iron); B.add(lathe([[.03, .64], [.07, .66], [.085, .7], [.085, .78], [.1, .8], [.1, .83], [.06, .85], [0, .85]], 32), B.gold);
    B.add(new THREE.CylinderGeometry(.088, .088, .062, 32, 1, true), stripes(B), 0, .74, 0);
    B.add(rod(-.06, .3, 26, 22, y => .098 * Math.pow(Math.max(0, 1 - (y + .06) / .37), .85) + .002, straight), B.steel, 0, 0, 0, J);
    for (let i = 0; i <= 70; i++) { const t = i / 70, a = t * 6.283 * 3.4, r = .112 * Math.pow(1 - t, .85) + .004; P2.push([Math.cos(a) * r, -.06 + t * .36, Math.sin(a) * r]); }
    B.add(pipe(P2, t => lerp(.017, .004, t), 130, 7), B.steel, 0, 0, 0, J);
    B.add(ball(.012, 10, 8), B.gem, 0, .31, 0, J);
    for (let i = 0; i < 3; i++) { const a = i * 2.094; B.add(pipe([polar(.08, a, .7), polar(.15, a, .72), polar(.16, a, .82), polar(.105, a, .86)], flat(.009), 18, 7), B.gold); B.add(ball(.018, 12, 8), B.gem, Math.cos(a) * .16, .77, Math.sin(a) * .16); }
    let a = 0, was = 0; return (t, k) => { a += clamp(t - was, 0, .1) * (1.2 + k * 34); was = t; J.rotation.y = -a; };
  },

  // Rocket: pointed the right way, for now
  B => {
    const red = B.plain('#d8352a', { roughness: .35, metalness: .1 }), cream = B.plain('#f3ead6', { roughness: .4 });
    pole(B, B.wood('#d9c8a6')); socket(B, .66, .05);
    B.add(lathe([[.03, .7], [.05, .69], [.062, .71], [.075, .76], [.086, .86], [.08, .98], [.066, 1.06]], 36), cream);
    B.add(lathe([[.0665, 1.055], [.05, 1.12], [.022, 1.19], [0, 1.225]], 32), red); B.add(new THREE.TorusGeometry(.068, .008, 8, 36).rotateX(Math.PI / 2), B.gold, 0, 1.057, 0);
    B.add(new THREE.CylinderGeometry(.0855, .0815, .055, 36, 1, true), stripes(B), 0, .82, 0);
    B.add(new THREE.TorusGeometry(.026, .008, 8, 24), B.gold, 0, .94, .083); B.add(ball(.022, 14, 10).scale(1, 1, .4), B.gem, 0, .94, .084);
    for (let i = 0; i < 4; i++) { const s = new THREE.Shape(); s.moveTo(.055, .0); s.quadraticCurveTo(.13, -.02, .15, -.12); s.lineTo(.118, -.1); s.quadraticCurveTo(.09, -.06, .06, -.09); B.add(new THREE.ExtrudeGeometry(s, { depth: .012, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 1 }).translate(0, 0, -.006).rotateY(i * 1.571 + .785), red, 0, .8, 0); }
    const F = B.joint(B.staff, 0, .685, 0); for (let i = 0; i < 3; i++) B.add(new THREE.ConeGeometry(.018, .09, 8).rotateX(Math.PI).translate(0, -.045, 0), B.glow, Math.cos(i * 2.094) * .05, 0, Math.sin(i * 2.094) * .05, F);
    return (t, k) => { F.scale.set(1, .35 + .15 * Math.sin(t * 27) + k * 2.2, 1); F.rotation.y = t * 2; };
  },

  // Grinning bomb: it knows something you do not
  B => {
    const iron = B.plain('#1b1e25', { metalness: .5, roughness: .28, envMapIntensity: 1.6 });
    pole(B, B.wood('#4a3a34'), barkR); claws(B, .7, .155, 5);
    B.add(ball(.165, 36, 24), iron, 0, .87, 0); B.add(lathe([[0, 1.02], [.054, 1.02], [.06, 1.032], [.05, 1.07], [0, 1.07]], 24), B.gold);
    for (const z of [-1, 1]) {
      for (const s of [-1, 1]) { const h = new THREE.Shape(); h.moveTo(-.034, .024); h.lineTo(.038, -.002); h.lineTo(.024, -.03); h.lineTo(-.022, -.026); const e = new THREE.ExtrudeGeometry(h, { depth: .014, bevelEnabled: false }); if (s > 0) e.scale(-1, 1, 1); e.computeVertexNormals(); const o = B.add(e, B.glow, s * .056, .915, z * .147); o.rotation.y = z < 0 ? Math.PI : 0; o.material.side = THREE.DoubleSide; }
      B.add(pipe([-1, -.6, 0, .6, 1].map(q => { const y = .832 - .042 * (1 - q * q), x = q * .092; return [x, y, z * (Math.sqrt(Math.max(0, .165 * .165 - x * x - (y - .87) ** 2)) + .002)]; }), t => .012 * ends(t, 6) + .001, 26, 7), B.glow);
      for (const q of [-.5, 0, .5]) { const x = q * .092, y = .832 - .042 * (1 - q * q); B.add(new THREE.BoxGeometry(.004, .034, .012), iron, x, y, z * (Math.sqrt(.165 * .165 - x * x - (y - .87) ** 2) + .008)); }
    }
    return litFuse(B, [[0, 1.07, 0], [-.01, 1.14, 0], [.03, 1.19, .01], [.08, 1.17, .02]]);
  }
];
CARRIED.bomb = LINSTOCKS;
