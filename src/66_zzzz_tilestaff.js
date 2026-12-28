// ============================================================ WHAT THE TILESHIFTER CARRIES: a small board of nine tiles floating over a stone cup
// Built like the staffs: the hand is at 0, the foot at -1, and spells leave from TIP_Y. The tiles ripple as she walks and jump apart when she casts
// [the wood, the dark tiles, the light tiles, how glossy they are]
const BOARD_STAFFS = [
  ['#5b4334', '#2f58d8', '#f3ead6', .22],
  ['#2c2430', '#17151c', '#efe6d2', .18],
  ['#7a5236', '#b8502c', '#ecc79a', .6],
  ['#40382c', '#1f8a62', '#d8f2dc', .15],
  ['#26222c', '#120e18', '#4a3f62', .08],
  ['#4b3426', '#8a5a1c', '#ffd36a', .25]
].map(([wood, dark, light, rough]) => B => {
  shaft(B, B.wood(wood), .022, .74, barkR);
  band(B, .62, .025, 1.3);
  B.add(lathe([[0, .72], [.03, .72], [.05, .75], [.1, .79], [.115, .815], [.1, .812], [.06, .785], [0, .775]], 28), B.gold);
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + .785; B.add(pipe([polar(.045, a, .74), polar(.12, a, .77), polar(.15, a, .85), polar(.135, a, .9)], taper(.008, .004), 14, 7), B.gold); }
  B.add(ball(.026), B.gem, 0, .845, 0);
  const g = new RoundedBoxGeometry(.078, .026, .078, 2, .006), rim = new RoundedBoxGeometry(.05, .004, .05, 1, .001), M = [B.plain(dark, { roughness: rough, metalness: .1 }), B.plain(light, { roughness: rough, metalness: .1 })], L = [];
  const J = B.joint(B.staff, 0, .955, 0);
  for (let i = 0; i < 9; i++) {
    const q = B.joint(J, (i % 3 - 1) * .084, 0, (Math.floor(i / 3) - 1) * .084);
    B.add(g, M[i % 2], 0, 0, 0, q);
    B.add(rim, i % 2 ? B.gold : B.gem, 0, .013, 0, q);
    L.push(q);
  }
  return (t, k) => {
    J.rotation.y = .785 + Math.sin(t * .5) * .25 + k * 1.6;
    J.rotation.x = Math.sin(t * .9) * .05;
    L.forEach((q, i) => { const d = Math.hypot(i % 3 - 1, Math.floor(i / 3) - 1), s = 1 + k * .35; q.position.set((i % 3 - 1) * .084 * s, Math.sin(t * 2.1 - d * 1.3 + i * .2) * .016 + k * .1 * (i % 2 ? 1 : .3), (Math.floor(i / 3) - 1) * .084 * s); });
  };
});
CARRIED.tile = BOARD_STAFFS;
