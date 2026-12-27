// ============================================================ WHAT THE PUZZLEWRIGHT CARRIES. The cube over her other hand is in 86_zzp_cube.js
// Built like the staffs: the hand is at 0, the foot at -1, and spells leave from TIP_Y
const pzStick = (B, c, top = .72) => { shaft(B, B.wood(c), .022, top, barkR); band(B, .6, .025, 1.2); };
const PUZZLE_STAFFS = [
  // Jigsaw piece: the one everybody else is missing
  B => {
    pzStick(B, '#5a4636', .8);
    const J = B.joint(B.staff, 0, .92, 0);
    B.add(jigGeo(.24, .24, [1, -1, 1, -1], .055), B.gem, 0, 0, 0, J);
    B.add(jigGeo(.275, .275, [1, -1, 1, -1], .03), B.gold, 0, 0, 0, J);
    const S = [0, 1, 2].map(i => { const q = B.joint(B.staff, 0, .92, 0); B.add(jigGeo(.07, .07, [1, 1, -1, -1], .02), i % 2 ? B.gold : B.gem, .22, (i - 1) * .06, 0, q); return q; });
    return (t, k) => { J.rotation.y = t * .9 + k * 4; J.position.y = .92 + Math.sin(t * 1.8) * .012; S.forEach((q, i) => { q.rotation.y = -t * (.7 + i * .2) + i * 2.1; }); };
  },
  // Wooden burr: six bars that nobody has ever got apart
  B => {
    pzStick(B, '#6b4a34', .83);
    const J = B.joint(B.staff, 0, .93, 0), w = [B.wood('#c98d55'), B.wood('#8a5a34'), B.wood('#e0b888')], P2 = [];
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) { const q = B.joint(J), g = new RoundedBoxGeometry(.05, .27, .05, 2, .008); if (a === 1) g.rotateX(Math.PI / 2); if (a === 2) g.rotateZ(Math.PI / 2); B.add(g, w[a], a === 1 ? 0 : a === 0 ? s * .026 : 0, a === 1 ? s * .026 : 0, a === 2 ? s * .026 : 0, q); P2.push([q, a, s]); }
    B.add(ball(.035), B.gem, 0, 0, 0, J);
    return (t, k) => { J.rotation.set(.4, t * .5, .5); for (const [q, a, s] of P2) q.position.set(a === 0 ? s * k * .09 : 0, a === 1 ? s * k * .09 : 0, a === 2 ? s * k * .09 : 0); };
  },
  // Linked rings: they come apart if you know how
  B => {
    pzStick(B, '#3a3448', .88);
    const L = [0, 1, 2].map(i => { const q = B.joint(B.staff, 0, .93, 0); B.add(new THREE.TorusGeometry(.115, .012, 10, 44), i === 1 ? B.gold : B.steel, 0, 0, 0, q); return q; });
    B.add(ball(.03), B.gem, 0, .93, 0);
    return (t, k) => L.forEach((q, i) => { const a = i * 2.094 + t * .4; q.position.set(Math.cos(a) * (.06 + k * .05), .93, Math.sin(a) * (.06 + k * .05)); q.rotation.set(t * (.6 + i * .25), i * 1.1 + t * .3, 0); });
  },
  // Riddle key: it has never met its lock
  B => {
    pzStick(B, '#2f2a3a', .66);
    const J = B.joint(B.staff, 0, .66, 0);
    B.add(pipe([[0, 0, 0], [0, .12, 0], [0, .24, 0]], flat(.016), 12, 10), B.gold, 0, 0, 0, J);
    for (const [x, y] of [[-.052, .3], [.052, .3], [0, .375]]) B.add(new THREE.TorusGeometry(.048, .012, 8, 26), B.gold, x, y, 0, J);
    B.add(ball(.026), B.gem, 0, .322, 0, J);
    for (const [y, w] of [[.05, .075], [.085, .05], [.12, .07]]) B.add(new RoundedBoxGeometry(w, .02, .018, 1, .004), B.gold, w / 2, y, 0, J);
    return (t, k) => { J.rotation.y = Math.sin(t * .7) * .5 + k * 3.1; };
  },
  // Tower of rings: one at a time, and never a large one on a small one
  B => {
    pzStick(B, '#6b4a34', .74);
    B.add(new THREE.CylinderGeometry(.012, .012, .4, 10), B.gold, 0, .9, 0);
    B.add(lathe([[0, .72], [.13, .72], [.135, .74], [.12, .755], [0, .755]], 28), B.wood('#8a5a34'));
    const L = [.11, .092, .074, .056].map((r, i) => { const q = B.joint(B.staff, 0, .778 + i * .042, 0); B.add(new THREE.TorusGeometry(r, .021, 10, 30).rotateX(Math.PI / 2), i % 2 ? B.gem : B.gold, 0, 0, 0, q); return q; });
    B.add(ball(.02), B.gem, 0, 1.105, 0);
    return (t, k) => L.forEach((q, i) => { q.position.y = .778 + i * (.042 + k * .03) + Math.max(0, Math.sin(t * 1.3 - i * .7)) * .012; });
  },
  // Marble maze: the marble has been in there for years
  B => {
    pzStick(B, '#4b3426', .79);
    const J = B.joint(B.staff, 0, .93, 0), o = B.plain('#e4fbff', { roughness: .04, transparent: true, opacity: .2, depthWrite: false });
    B.add(new THREE.SphereGeometry(.145, 26, 18), o, 0, 0, 0, J);
    const P2 = []; for (let i = 0; i < 26; i++) { const y = 1 - i / 12.5, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 1.1; P2.push([Math.cos(a) * r * .118, y * .118, Math.sin(a) * r * .118]); }
    B.add(pipe(P2, flat(.0065), 150, 6), B.gold, 0, 0, 0, J);
    B.add(new THREE.TorusGeometry(.148, .008, 8, 40).rotateX(Math.PI / 2), B.gold, 0, 0, 0, J);
    const M = B.joint(J), c = new THREE.CatmullRomCurve3(P2.map(p => v3(...p))), p = v3();
    B.add(ball(.02), B.gem, 0, 0, 0, M);
    return (t, k) => { J.rotation.set(Math.sin(t * .8) * .4, t * .5, 0); const u = (t * .09) % 2; c.getPoint(u < 1 ? u : 2 - u, p); M.position.copy(p).multiplyScalar(.86); };
  }
];
CARRIED.puzzle = PUZZLE_STAFFS;
