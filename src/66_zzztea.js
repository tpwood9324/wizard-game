// ============================================================ WHAT THE TEA WITCH CARRIES: a teapot on a small tray, on top of a stick
// Built like the staffs: the hand is at 0, the foot at -1, and spells leave from TIP_Y

// ---- shapes of a teapot about 1 across, standing on y = 0. The spout points along +x
const POT_BODY = [[0, 0], [.2, 0], [.22, .03], [.31, .12], [.36, .25], [.34, .38], [.25, .49], [.17, .53]];
const potBody = (rows = POT_BODY, seg = 30) => lathe(rows, seg);
const potLid = (r = .18, y = .52, h = .11) => lathe([[r + .02, y], [r + .015, y + .025], [r * .7, y + h * .6], [r * .25, y + h], [0, y + h]], 26);
const potSpout = (y = .2) => pipe([[.3, y, 0], [.44, y + .02, 0], [.5, y + .14, 0], [.55, y + .27, 0], [.62, y + .3, 0]], taper(.075, .035), 24, 12);
const potHandle = (y = .28) => pipe([[-.29, y + .14, 0], [-.44, y + .18, 0], [-.55, y + .04, 0], [-.48, y - .1, 0], [-.32, y - .12, 0]], flat(.034), 26, 9);

const TEAPOTS = [
  // Rose china: only for guests
  B => trayPot(B, '#6b4a34', () => ({ body: B.plain('#fff4ee', { roughness: .16, emissive: '#5a2a2a', emissiveIntensity: .12 }), trim: B.plain('#e86a8a', { roughness: .3 }) }), {}),
  // Brown Betty: chipped, stained, and better than any of the others
  B => trayPot(B, '#4b3426', () => ({ body: B.plain('#6a2f1a', { roughness: .14 }), trim: B.plain('#8a4a2a', { roughness: .2 }) }), { rows: [[0, 0], [.22, 0], [.33, .08], [.4, .22], [.38, .36], [.26, .47], [.17, .5]] }),
  // Cast iron: also good for hitting people
  B => trayPot(B, '#2a2430', () => ({ body: B.iron, trim: B.gold }), { rows: [[0, 0], [.26, 0], [.36, .09], [.37, .14], [.35, .16], [.36, .24], [.3, .36], [.18, .42]], bail: 1, lidY: .41, bumps: 1 }),
  // Copper kettle: it whistles
  B => trayPot(B, '#5a3a2a', () => ({ body: B.metal('#d87a48'), trim: B.gold }), { rows: [[0, 0], [.33, 0], [.36, .03], [.34, .2], [.27, .38], [.17, .47]], bail: 1, lidY: .46 }),
  // Glass pot: you can see what it is doing in there
  B => trayPot(B, '#caa86a', () => ({ body: B.plain('#e4fbff', { roughness: .04, transparent: true, opacity: .26, depthWrite: false, side: THREE.DoubleSide }), trim: B.gold }), { tea: 1 }),
  // Little cauldron: traditional
  B => trayPot(B, '#33283a', () => ({ body: B.plain('#26242c', { metalness: .5, roughness: .5 }), trim: B.iron }), { rows: [[0, 0], [.18, .01], [.33, .11], [.38, .25], [.33, .4], [.27, .46], [.33, .5], [.31, .52], [.25, .48]], open: 1, bail: 1 })
];
function trayPot(B, wood, mats, o) {
  const { body, trim } = mats(), s = .42, y0 = .765;
  shaft(B, B.wood(wood), .024, .72, barkR);
  band(B, .62, .026, 1.4);
  // the tray, and three little arms holding it up
  B.add(lathe([[0, .735], [.17, .735], [.205, .755], [.21, .775], [.2, .772], [.165, .752], [0, .752]], 32), B.gold);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; B.add(pipe([polar(.02, a, .6), polar(.075, a, .63), polar(.12, a, .735)], taper(.009, .006), 14, 7), B.gold); }
  const J = B.joint(B.staff, 0, y0, 0), P = new THREE.Group();
  J.add(P);
  P.scale.setScalar(s);
  B.add(potBody(o.rows), body, 0, 0, 0, P);
  if (!o.open) { B.add(potLid(.18, o.lidY || .52), body, 0, 0, 0, P); B.add(ball(.05), B.gem, 0, (o.lidY || .52) + .14, 0, P); B.add(potSpout(), body, 0, 0, 0, P); }
  else for (const [x, z, r] of [[0, 0, .1], [.12, .06, .07], [-.1, .1, .06], [.02, -.13, .07]]) B.add(ball(r), B.gem, x, .47, z, P);
  if (o.bail) B.add(pipe([[-.33, .27, 0], [-.33, .66, 0], [0, .86, 0], [.33, .66, 0], [.33, .27, 0]], flat(.024), 34, 8), trim, 0, 0, 0, P);
  else B.add(potHandle(), body, 0, 0, 0, P);
  if (o.tea) B.add(potBody([[0, .03], [.2, .03], [.29, .13], [.33, .25], [.31, .34], [0, .34]]), B.gem, 0, 0, 0, P);
  if (o.bumps) for (let i = 0; i < 22; i++) { const a = i * .571; B.add(ball(.018, 7, 5), body, Math.cos(a) * .35, .24 + (i % 2) * .05, Math.sin(a) * .35, P); }
  for (const y of o.open ? [.52] : [.47]) B.add(new THREE.TorusGeometry(o.open ? .32 : .27, .014, 7, 34).rotateX(Math.PI / 2), trim, 0, o.lidY ? o.lidY - .05 : y, 0, P);
  // two cups on hooks under the tray
  const cups = [-1, 1].map(q => { const C = B.joint(B.staff, q * .165, .73, .03); B.add(new THREE.TorusGeometry(.014, .0035, 6, 16), B.gold, 0, -.01, 0, C); B.add(lathe([[0, -.1], [.022, -.1], [.04, -.085], [.05, -.035], [.047, -.035], [.036, -.08], [0, -.092]], 18), body, 0, .0, 0, C); B.add(new THREE.TorusGeometry(.02, .005, 6, 14).rotateY(Math.PI / 2), body, 0, -.045, .055, C); return C; });
  return (t, k) => {
    J.rotation.z = Math.sin(t * 1.6) * .035 - k * .55;   // casting pours it
    J.position.y = y0 + k * .05 + Math.abs(Math.sin(t * 13)) * .004 * (1 + k * 4);
    cups.forEach((C, i) => dangle(C, Math.sin(t * 2.1 + i * 2) * .14 - k * .5, Math.sin(t * 1.7 + i) * .12));
  };
}
CARRIED.tea = TEAPOTS;
