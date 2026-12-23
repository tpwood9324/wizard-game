// ============================================================ THE HUNTRESS'S BOWS
// A bow is held by its middle, in the left hand. Up the bow is +y, the way it shoots is +z, and the string hangs on the -z side.
// staff.userData.draw (0 to 1) is how far the string is pulled, and staff.userData.nock says whether an arrow is on it.
const DRAW = .42;   // metres from the string at rest to a full draw
const REST_Y = .1;  // the arrow lies just above the hand
// an arrow one metre long: the nock is at the origin and it points along +z
function arrowParts() {
  const shaftG = new THREE.CylinderGeometry(.0075, .0075, .86, 7).rotateX(Math.PI / 2).translate(0, 0, .43).toNonIndexed();
  const head = new THREE.ConeGeometry(.026, .14, 4).rotateX(Math.PI / 2).translate(0, 0, .93).toNonIndexed();
  const vanes = [0, 1, 2].map(i => {
    const s = new THREE.Shape();
    s.moveTo(.005, .02);
    s.lineTo(.04, -.01);
    s.lineTo(.04, .1);
    s.lineTo(.005, .17);
    return new THREE.ShapeGeometry(s).rotateX(Math.PI / 2).rotateZ(i * 2.094 + .5).toNonIndexed();
  });
  return { shaft: shaftG, head, vanes: mergeGeometries(vanes) };
}
// both limbs along one curve. pts is a list of [height, forward] from the grip outward. rf(t, a) is the thickness
function limbs(B, mat, pts, rf, seg = 40, sides = 10) {
  for (const s of [-1, 1]) B.add(pipe(pts.map(([y, z]) => [0, s * y, z]), rf, seg, sides), mat);
}
// the string, the arrow on it and the leather in the middle. tip is where each end of the string is tied, as [height, forward]
function stringBow(B, tip, rest, more) {
  const [ty, tz] = tip, K = arrowParts(), cord = new THREE.CylinderGeometry(.0042, .0042, 1, 6).translate(0, .5, 0), dir = v3();
  const L = [-1, 1].map(s => {
    const J = B.joint(B.staff, 0, s * ty, tz);
    B.add(s > 0 ? cord : cord.clone(), B.glow, 0, 0, 0, J);
    B.add(ball(.011, 8, 6), B.gold, 0, s * ty, tz);
    return [J, s];
  });
  const A = B.joint(B.staff, .02, REST_Y, rest);
  B.add(K.shaft, B.glow, 0, 0, 0, A);
  B.add(K.head, B.gem, 0, 0, 0, A);
  B.add(K.vanes, matt(B, '#f2f5ff', { side: THREE.DoubleSide }), 0, 0, 0, A);
  return (t, k) => {
    const u = B.staff.userData, z = rest - (u.draw || 0) * DRAW;
    for (const [J, s] of L) {
      dir.set(0, REST_Y - s * ty, z - tz);
      J.scale.y = dir.length();
      J.quaternion.setFromUnitVectors(UPV0, dir.normalize());
    }
    A.position.z = z;
    A.visible = !!u.nock;
    if (more) more(t, k);
  };
}
const UPV0 = new THREE.Vector3(0, 1, 0);
const bowGrip = (B, r = .021, h = .075) => {
  B.add(rod(-h, h, 22, 12, (y, a) => { const q = (y * 40 + a / 6.2832) % 1; return r + .004 * (q < 0 ? q + 1 : q); }, () => [0, 0]), B.leather);
  for (const s of [-1, 1]) B.add(new THREE.TorusGeometry(r + .004, .0065, 7, 22).rotateX(Math.PI / 2), B.gold, 0, s * h, 0);
};
// a feather hanging on a cord
function charm(B, x, y, z, col) {
  const C = B.joint(B.staff, x, y, z);
  B.add(pipe([[0, 0, 0], [.004, -.04, 0], [0, -.07, 0]], flat(.0028), 8, 5), B.leather, 0, 0, 0, C);
  B.add(ball(.009, 8, 6), B.gem, 0, -.072, 0, C);
  B.add(plumeGeo(.17, .026).rotateX(-Math.PI / 2).translate(0, -.075, 0), matt(B, col, { side: THREE.DoubleSide }), 0, 0, 0, C);
  return (t, k) => dangle(C, Math.sin(t * 1.6) * .14, Math.sin(t * 2.1) * .2 + k * .5);
}
// one feather, root at the origin, lying flat and pointing along -z
function plumeGeo(L, w) {
  const g = new THREE.PlaneGeometry(1, 1, 2, 7), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) + .5, side = p.getX(i) * 2, wide = w * Math.pow(Math.sin(Math.PI * Math.min(.985, .1 + t * .87)), .6);
    p.setXYZ(i, side * wide, -Math.abs(side) * wide * .3 + .05 * L * t * (1 - t), -t * L);
  }
  g.computeVertexNormals();
  return g;
}

const BOWS = [
  // Moonbow: a silver crescent with a second moon in its heart
  B => {
    const sv = B.metal('#e9eefb');
    limbs(B, sv, [[0, 0], [.12, .03], [.3, .045], [.48, -.02], [.62, -.12], [.72, -.17], [.78, -.13]], (t, a) => lerp(.021, .0065, t) * (1 + .5 * Math.sin(Math.PI * Math.min(1, t * 1.25)) * Math.abs(Math.sin(a))), 60, 12);
    bowGrip(B);
    for (const s of [-1, 1]) {
      B.add(pipe([[0, s * .1, .03], [0, s * .17, .1], [0, s * .28, .12], [0, s * .36, .07]], t => .0085 * ends(t, 5) + .0008, 26, 7), B.gold);
      B.add(stone(.016, .03), B.gem, 0, s * .4, .035);
    }
    const m = new THREE.Shape();
    m.absarc(0, 0, .062, .7, 5.58, false);
    m.absarc(.03, 0, .05, 5.35, .93, true);
    B.add(plate(m, .008, .003).rotateY(Math.PI / 2), B.gem, 0, 0, .085);
    return stringBow(B, [.745, -.16], -.17, charm(B, 0, -.66, -.15, '#eef2ff'));
  },

  // Yew longbow: one piece of wood and a great deal of practice
  B => {
    const w = B.wood('#c98d52'), pale = B.wood('#ecd2a4');
    limbs(B, w, [[0, 0], [.2, .015], [.42, -.02], [.62, -.09], [.8, -.19]], (t, a) => lerp(.024, .0085, t) * (1 + .07 * Math.sin(a * 3 + t * 20)), 50, 10);
    limbs(B, pale, [[.08, .013], [.22, .027], [.42, -.008], [.62, -.079], [.78, -.17]], t => lerp(.0165, .006, t) * ends(t, 14), 40, 8);
    bowGrip(B, .024, .09);
    for (const s of [-1, 1]) {
      B.add(lathe([[0, .05], [.011, .03], [.014, 0], [.012, -.02], [0, -.024]], 12), matt(B, '#efe3c8', { roughness: .4 }), 0, s * .8, -.19).rotation.x = s > 0 ? -.45 : Math.PI + .45;
      for (const y of [.3, .33, .36]) B.add(new THREE.TorusGeometry(.0225, .0035, 6, 18).rotateX(Math.PI / 2), B.gem, 0, s * y, .003);
    }
    const a = charm(B, 0, -.38, -.01, '#b5482e'), b = charm(B, .015, -.4, -.02, '#f1e2c0');
    return stringBow(B, [.785, -.185], -.19, (t, k) => { a(t, k); b(t + 1.4, k); });
  },

  // Stag antlers: given, not taken
  B => {
    const bone = matt(B, '#d9c3a0', { roughness: .55 }), knot = (t, a) => lerp(.027, .006, t) * (1 + .12 * Math.sin(a * 4 + t * 30) + .08 * Math.sin(a * 7));
    limbs(B, bone, [[0, 0], [.14, .06], [.32, .07], [.5, -.02], [.64, -.13], [.76, -.19]], knot, 60, 11);
    for (const s of [-1, 1]) for (const [y, z, L, up] of [[.2, .07, .17, .1], [.36, .055, .15, .13], [.52, -.03, .11, .12]]) B.add(pipe([[0, s * y, z], [0, s * (y + up * .25), z + L * .55], [0, s * (y + up), z + L]], t => lerp(.0165, .0015, t), 20, 8), bone);
    bowGrip(B, .024);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) growLeaf(B, matt(B, '#6d9a4a', { side: THREE.DoubleSide }), .01, s * (.12 + i * .018), .06, i * 2.1, .5, .05);
    B.add(stone(.022, .036), B.gem, 0, 0, .04);
    return stringBow(B, [.745, -.185], -.19, charm(B, 0, .28, -.0, '#d9c3a0'));
  },

  // Raven wings: feathers all the way to the tips
  B => {
    const ir = B.metal('#3a3f52'), dark = B.plain('#1b1d2b', { roughness: .35, side: THREE.DoubleSide, envMapIntensity: 1.5 });
    const c = [[0, 0], [.14, .05], [.32, .06], [.5, -.01], [.64, -.12], [.76, -.18]];
    limbs(B, ir, c, t => lerp(.019, .006, t), 50, 9);
    const at = new THREE.CatmullRomCurve3(c.map(([y, z]) => v3(0, y, z)));
    for (const s of [-1, 1]) for (let i = 0; i < 11; i++) {
      const p = at.getPointAt(.14 + i * .078), L = .1 + .15 * Math.sin((i + 1) / 12 * Math.PI), g = plumeGeo(L, .03).rotateZ(Math.PI / 2);
      // each feather sweeps forward and out, toward the tip
      const o = B.add(g, dark, i % 2 ? .006 : -.006, s * p.y, p.z);
      o.rotation.set(Math.PI - s * (.55 + i * .06), 0, 0);
      if (s < 0) o.rotation.x = Math.PI + (.55 + i * .06);
    }
    bowGrip(B);
    B.add(ball(.03, 16, 12).scale(.8, 1, 1.25), ir, 0, .0, .045);
    B.add(new THREE.ConeGeometry(.0135, .06, 8).rotateX(Math.PI / 2), B.gold, 0, -.004, .105);
    for (const s of [-1, 1]) B.add(ball(.0065, 8, 6), B.glow, s * .02, .01, .06);
    return stringBow(B, [.745, -.17], -.18);
  },

  // Crystal recurve: grown, by somebody patient
  B => {
    const sv = B.metal('#c9d4ea');
    limbs(B, sv, [[0, 0], [.1, .035], [.26, .05], [.46, -.02], [.6, -.13], [.7, -.18], [.77, -.12]], t => lerp(.0165, .005, t), 50, 9);
    for (const s of [-1, 1]) for (const [y, z, h, r, a] of [[.13, .05, .15, .024, .75], [.2, .05, .12, .019, 1.05], [.28, .045, .16, .022, .5], [.36, .02, .11, .017, .8], [.45, -.015, .13, .017, .35], [.54, -.08, .09, .013, .6]]) B.add(crystal(r, h), B.ice, 0, s * y, z).rotation.x = s > 0 ? a : Math.PI - a;
    bowGrip(B);
    const J = B.joint(B.staff, 0, 0, .1);
    B.add(crystal(.022, .06), B.gem, 0, -.02, 0, J);
    return stringBow(B, [.735, -.16], -.18, (t, k) => { J.rotation.y = t * 1.3 + k * 5; J.position.y = Math.sin(t * 2) * .01; });
  },

  // Dragon bone: a rib from something that did not want to part with it
  B => {
    const bone = matt(B, '#e8dcc4', { roughness: .5 }), red = matt(B, '#7a1f22', { roughness: .5 });
    const c = [[0, 0], [.14, .055], [.32, .06], [.5, -.02], [.66, -.14], [.79, -.2]], at = new THREE.CatmullRomCurve3(c.map(([y, z]) => v3(0, y, z)));
    limbs(B, bone, c, (t, a) => lerp(.029, .006, t) * (1 + .1 * Math.sin(t * 46)) * (.85 + .25 * Math.abs(Math.cos(a))), 90, 10);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const p = at.getPointAt(.13 + i * .09), h = .085 - i * .0065; B.add(new THREE.ConeGeometry(.0135 - i * .0008, h, 6), i % 3 ? bone : red, 0, s * p.y, p.z + .01 + h * .35).rotation.x = s > 0 ? 1.05 : Math.PI - 1.05; }
    bowGrip(B, .024);
    for (const s of [-1, 1]) B.add(pipe([[0, s * .1, .04], [.024, s * .2, .05], [-.024, s * .32, .05], [.018, s * .44, .01], [0, s * .53, -.04]], t => .0062 * ends(t, 8) + .0004, 60, 6), B.gem);
    B.add(ball(.024, 16, 12), B.gem, 0, 0, .042);
    B.add(ball(.0255, 16, 12).scale(.28, 1.02, .6), matt(B, '#0b0506'), 0, 0, .0555);
    return stringBow(B, [.775, -.195], -.2);
  }
];
CARRIED.hunt = BOWS;

// the quiver on her back
function quiverOn(X) {
  const g = new THREE.Group(), K = arrowParts(), white = X.plain('#eef2ff', { side: THREE.DoubleSide }), R = seeded(5);
  g.position.set(-.13, .22, X.k.fit ? -.25 : -.34);
  g.rotation.set(.12, 0, .42);
  X.chest.add(g);
  X.mesh(lathe([[0, -.3], [.052, -.3], [.06, -.27], [.068, .12], [.076, .2], [.066, .2], [.056, .1]], 20), X.leather, g);
  for (const y of [-.26, -.02, .185]) X.mesh(new THREE.TorusGeometry(y > .1 ? .077 : .067, .008, 7, 24).rotateX(Math.PI / 2), X.gold, g, 0, y, 0);
  X.mesh(new THREE.OctahedronGeometry(.026), X.glow, g, 0, .08, -.07);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05, r = i ? .036 : 0, x = Math.cos(a) * r, z = Math.sin(a) * r, y = .33 + R() * .05;
    // point down, feathers up
    for (const [geo, m] of [[K.shaft.clone().scale(1, 1, .6), X.glow], [K.vanes, white]]) X.mesh(geo.clone().rotateX(Math.PI / 2), m, g, x, y, z).rotation.y = i;
  }
}

// ============================================================ DRAWING AND LOOSING
// Everything follows from the time since the last arrow left: the string snaps, the hand drifts back, finds the next arrow, and draws again.
// With nothing to shoot at for a while she lowers the bow
const ss = THREE.MathUtils.smoothstep;
function bowClock(A) {
  const s = T - (A.shotT ?? -9), low = ss(s, 1.5, 1.9);
  return {
    up: Math.min(1, s / .05 + .35) * (1 - low),
    draw: (s < .05 ? 1 - s / .05 : ss(s, .34, .56)) * (1 - low),
    hand: s < .05 ? 1 : s < .2 ? 1 + ss(s, .05, .2) * .22 : s < .34 ? lerp(1.22, 0, ss(s, .2, .34)) : ss(s, .34, .56),   // where the drawing hand is, along the same line as the string
    nock: s > .3 && low < .2,
    sky: 1 - ss(T - (A.skyT ?? -9), .3, .7)
  };
}
const _um = new THREE.Matrix4(), _ui = new THREE.Matrix4(), _ux = v3(), _uy = v3(), _uz = v3(), _uh = v3(), _un = v3(), _uq = new THREE.Quaternion(), _uw = new THREE.Quaternion(), _ur = new THREE.Quaternion(), _uA = new THREE.Quaternion(), _uE = new THREE.Quaternion();
// which way the bow is turned: it shoots along f, and leans over by cant
function bowTurn(out, f, cant) {
  _uz.copy(f).normalize();
  _ux.set(0, 1, 0).cross(_uz).normalize();
  _uy.crossVectors(_uz, _ux);
  return out.setFromRotationMatrix(_um.makeBasis(_ux, _uy, _uz)).multiply(_ur.setFromAxisAngle(_uz.set(0, 0, 1), cant));
}
// bends an arm toward a spot given in the wizard's own space, k of the way from however it is held now
function bowReach(arm, side, chestInv, spot, k) {
  if (!arm.at) arm.at = arm.A.position.clone();
  if (k < .001) return;
  _uA.copy(arm.A.quaternion);
  _uE.copy(arm.E.quaternion);
  _un.copy(spot).applyMatrix4(chestInv);
  fpReach(arm, side, arm.at.x, arm.at.y, arm.at.z, _un.x, _un.y, _un.z);
  _uq.copy(arm.A.quaternion);
  arm.A.quaternion.copy(_uA).slerp(_uq, k);
  _uq.copy(arm.E.quaternion);
  arm.E.quaternion.copy(_uE).slerp(_uq, k);
}
const armsPlain = arms => { for (const a of arms) { a.A.rotation.y = 0; a.E.rotation.y = a.E.rotation.z = 0; } };
// runs last, over whatever the body was already doing. p: aim, w and m: the walk, emo: a pose from an emote or a scene is playing
function bowPose({ body, chest, head, arms, staff, A }, p, w, m, th, emo) {
  const R = arms[0], L = arms[1], S = emo ? A.scene : null, c = S || (emo ? { up: 0, draw: 0, hand: 0, nock: false, sky: 0 } : bowClock(A)), u = staff.userData;
  const f = _uh.set(0, 0, 1).applyAxisAngle(_ux.set(1, 0, 0), -lerp(S ? S.pitch || 0 : p, 1.15, c.sky || 0)), dir = f.clone();
  if (!emo) {
    // at rest: the bow hangs low in the left hand and the right one swings. Spells that shoot nothing lift the right hand
    const lift = c.up > .5 || A.castK === 'punch' ? 0 : Math.min(1, th * 1.7);
    L.A.rotation.set(-.3 + w * .14 * m, 0, .24 + A.air * .3);
    L.E.rotation.set(-.55 - m * .1, 0, 0);
    if (A.castK === 'punch' && A.cast > 0) { const v = punchK(1 - A.cast); R.A.rotation.set(lerp(-.7, -1.5 - p * .8, Math.max(0, v)), 0, 0); R.E.rotation.set(lerp(-1.7, -.05, Math.max(0, v)), 0, 0); chest.rotation.y = v * .7; }
    else { R.A.rotation.set(lerp(.1 + w * .5 * m, -1.9 - p * .5, lift) - A.air * .3, 0, -.16 - A.air * .45); R.E.rotation.set(lerp(-.35 - m * .3, -.3, lift), 0, 0); }
    const turn = -(.3 + .5 * Math.min(1, c.hand)) * c.up;
    chest.rotation.y = lerp(chest.rotation.y, turn, c.up);
    head.rotation.y = -chest.rotation.y * .9;
  }
  body.updateMatrix();
  chest.updateMatrix();
  _ui.multiplyMatrices(body.matrix, chest.matrix).invert();
  const mid = v3(.07, body.position.y + 1.48, .05), grip = mid.clone().addScaledVector(dir, .62), string = grip.clone().addScaledVector(dir, -.17 - DRAW * c.hand);
  if (c.hand > 1) string.y -= (c.hand - 1) * .25;
  string.addScaledVector(_uy.set(0, dir.z, -dir.y), REST_Y - .02);
  string.x -= .02;
  bowReach(L, 1, _ui, grip, c.up);
  bowReach(R, -1, _ui, string, c.up);
  // the bow itself always shoots where she looks, whatever her arm is doing
  const want = bowTurn(_uw, _uy.set(0, -.55, 1), .5).clone();
  if (emo && !S) bowTurn(want, _uy.set(0, -.15, 1), .12);
  want.slerp(bowTurn(_uw, dir, -.16), c.up);
  _uq.copy(body.quaternion).multiply(chest.quaternion).multiply(L.A.quaternion).multiply(L.E.quaternion).invert();
  staff.quaternion.copy(_uq).multiply(want);
  u.draw = c.draw * c.up;
  u.nock = c.nock;
}
// first person: the bow comes up in the left hand and the right one works the string. x is to the left here
function bowView(m, A, wide, bx, by, q, punching) {
  const c = bowClock(A), k = c.up, L = m.arms[1], R = m.arms[0], th = Math.sin(Math.min(1, q * 2.6) * Math.PI / 2) * (1 - q), u = m.staff.userData, back = c.draw > .9 && k > .9 ? .015 : 0;
  const gx = lerp(.42, .27, k) * wide + bx, gy = lerp(-.52, -.33, k) + by + c.sky * .2, gz = lerp(.8, .9, k) - back;
  fpReach(L, 1, lerp(.5, .56, k) * wide, lerp(-.78, -.74, k), lerp(.3, .42, k), gx, gy, gz);
  const dir = v3(lerp(.12, -.03, k), lerp(-.1, .03, k) + c.sky * 1.3, 1).normalize(), want = bowTurn(_uw, dir, lerp(.75, .4, k)).clone();
  _uq.copy(L.A.quaternion).multiply(L.E.quaternion).invert();
  m.staff.quaternion.copy(_uq).multiply(want);
  const n = v3(gx - .04, gy + REST_Y * .9, gz).addScaledVector(dir, -.17 - .34 * Math.min(1.1, c.hand)), lift = A.castK === 'pri' ? 0 : th * (1 - k);
  if (punching) { const v = punchK(q), f = Math.max(0, v); fpReach(R, -1, -lerp(.38, .3, f) * wide, -.5, .1 + f * .34, -(.34 - f * .25) * wide, -.42 + f * .2, .52 + v * .5); }
  else fpReach(R, -1, -.36 * wide, -.62, .06, lerp(-.42 * wide + bx, n.x, k), lerp(-.56 + by + lift * .3, n.y - .015, k), lerp(.56 + lift * .14, n.z, k));
  u.draw = c.draw * k * .8;
  u.nock = c.nock;
}
