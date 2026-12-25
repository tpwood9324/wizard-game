// ============================================================ THE MARROWMENDER: his bones, his mask and how he holds himself
// In a fight he is an ordinary wizard from the wardrobe who floats. The body he shows in his ultimate is in 66_zzzz_giant.js.
// The bone picked on the weapon page is the colour that body is made of
const BONE_TINT = ['#d3c9b6', '#c3c6c6', '#b99172', '#98b39c', '#5a5550', '#a3b2c4'];
const HOVER = .23;                          // how far his hips ride above where they would stand

// ---- shading is painted straight onto the shape. f(x, y, z) gives 1 for clean bone and 0 for the dark in a crease
const blotch = (x, y, z) => .5 + .32 * Math.sin(x * 31 + Math.sin(y * 23 + z * 17) * 2.1) * Math.sin(y * 19 + Math.sin(z * 29 - x * 13) * 1.7) + .18 * Math.sin(x * 83 + Math.sin(y * 61 - z * 47) * 2.4) * Math.sin(y * 57 + z * 71);
function inked(g, f = () => 1) {
  const p = g.attributes.position, a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = clamp(f(x, y, z) - .34 * blotch(x, y, z), 0, 1);
    a[i * 3] = lerp(.17, 1, k); a[i * 3 + 1] = lerp(.105, .97, k); a[i * 3 + 2] = lerp(.065, .9, k);
  }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
const sewn = L => mergeGeometries(L.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) q.deleteAttribute(k); return q; }));
const nub = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 14, 10).scale(sx, sy, sz).translate(x, y, z);
const gauss = (x, w) => Math.exp(-x * x / (w * w));
// a limb: [height, radius] rows, with strings of sinew running down it
function limb(rows, n = 5, deep = .1, seg = 20, joint = .05) {
  const g = lathe(rows.map(([y, r]) => [r, y]), seg), p = g.attributes.position, hi = rows[rows.length - 1][1], lo = rows[0][1];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), c = Math.cos(Math.atan2(z, x) * n + p.getY(i) * 3); p.setX(i, x * (1 + deep * c)); p.setZ(i, z * (1 + deep * c)); }
  g.computeVertexNormals();
  return inked(g, (x, y, z) => 1 - .34 * (.5 - .5 * Math.cos(Math.atan2(z, x) * n + y * 3)) - .4 * Math.max(gauss(y - hi, joint), gauss(y - lo, joint)));
}
// long open fingers, a little curled. s: the side the thumb is on. curl, wide: how far they bend and spread
const handOf = (s, curl = .16, wide = 1) => lkGeo('mmHand' + s + curl + wide, () => {
  const L = [inked(nub(1, 0, -.04, 0, .036, .054, .017), (x, y, z) => .95 - (z > 0 ? .4 * (.5 - .5 * Math.cos(x * 330)) : .1))], a = v3(), b = v3(), D = v3();
  const run = (x, y, z, out, lens, r, bend) => {
    let t = .06;
    a.set(x, y, z);
    lens.forEach((len, i) => {
      t += bend * (i ? 1.25 : .6);
      D.set(Math.sin(out), -Math.cos(out) * Math.cos(t), -Math.sin(t)).normalize();
      b.copy(a).addScaledVector(D, len);
      const q = r * (1 - i * .14), g = lathe([[q * .82, -len], [q * .72, -len * .55], [q * .95, -len * .12], [q * .9, 0]], 9);
      L.push(inked(g.applyQuaternion(_q.setFromUnitVectors(_c.set(0, -1, 0), D)).translate(a.x, a.y, a.z), () => .95 - i * .06), inked(new THREE.SphereGeometry(q * 1.18, 9, 7).translate(a.x, a.y, a.z), () => .72), inked(new THREE.SphereGeometry(q * .84, 9, 7).translate(b.x, b.y, b.z), () => .78));
      a.copy(b);
    });
  };
  for (let i = 0; i < 4; i++) { const n = s > 0 ? 3 - i : i, x = -.0285 + i * .019; run(x, -.085, 0, (x * 6.5) * wide, [.05, .04, .032].map(q => q * [.92, 1.08, 1.02, .82][n]), .0092, curl); }
  run(s * -.028, -.026, -.004, s * -.72 * wide, [.044, .034, .028], .0105, curl * .9);
  return sewn(L);
});

// ============================================================ THE MASK
const DIAMONDS = [[0, .47, 1.15], [-1, .325, 1], [1, .325, 1], [0, .19, 1], [-1, .055, 1], [1, .055, 1], [0, -.085, 1], [-1, -.23, 1], [1, -.23, 1], [0, -.37, 1], [-1, -.5, .92], [1, -.5, .92]];
const maskArt = kind => lkMat('mmArt' + kind, () => cvTex(768, 1024, (g, w, h) => {
  const R = seeded(77), bump = kind === 'bump', lit = kind === 'lit';
  g.fillStyle = lit ? '#000' : bump ? '#999' : '#efe9da'; g.fillRect(0, 0, w, h);
  if (!lit) {
    for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h, r = 6 + R() * R() * 90, a = R(), G2 = g.createRadialGradient(x, y, 0, x, y, r); G2.addColorStop(0, bump ? `rgba(${a > .5 ? '255,255,255' : '0,0,0'},.05)` : `rgba(${a > .55 ? '255,252,240' : '104,82,58'},${.05 + .09 * R()})`); G2.addColorStop(1, 'rgba(120,100,70,0)'); g.fillStyle = G2; g.fillRect(x - r, y - r, r * 2, r * 2); }
    g.lineCap = 'round';
    for (let i = 0; i < 16; i++) { let x = R() * w, y = R() * h, a = R() * 6.28; g.strokeStyle = bump ? 'rgba(0,0,0,.5)' : 'rgba(70,52,36,.42)'; g.lineWidth = 1 + R() * 1.6; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 9; j++) { a += (R() - .5) * 1.1; x += Math.cos(a) * 17; y += Math.sin(a) * 17; g.lineTo(x, y); } g.stroke(); }
    if (!bump) { const G2 = g.createLinearGradient(0, 0, 0, h); G2.addColorStop(0, 'rgba(90,70,48,.2)'); G2.addColorStop(.25, 'rgba(90,70,48,0)'); G2.addColorStop(.7, 'rgba(90,70,48,0)'); G2.addColorStop(1, 'rgba(70,50,34,.55)'); g.fillStyle = G2; g.fillRect(0, 0, w, h); }
  }
  if (kind === 'plain') return;
  const dia = (x, y, a, b) => { g.beginPath(); g.moveTo(x, y - b); g.lineTo(x + a, y); g.lineTo(x, y + b); g.lineTo(x - a, y); g.closePath(); };
  for (const s of [-1, 1]) for (const [q, y0, z] of DIAMONDS) {
    const x = w / 2 + s * .42 * w / 2 + q * .088 * w, y = h / 2 - y0 * h / 2, a = .056 * w * z, b = .064 * h * z;
    if (lit) { const G2 = g.createLinearGradient(0, y - b, 0, y + b); G2.addColorStop(0, '#000'); G2.addColorStop(1, '#777'); g.fillStyle = G2; dia(x, y, a * .8, b * .8); g.fill(); continue; }
    if (bump) { g.fillStyle = '#d8d8d8'; dia(x, y, a * 1.24, b * 1.24); g.fill(); g.fillStyle = '#000'; dia(x, y, a, b); g.fill(); continue; }
    g.fillStyle = 'rgba(88,66,44,.6)'; dia(x, y + 3, a * 1.2, b * 1.2); g.fill();
    g.fillStyle = '#fffaf0'; dia(x, y + 5, a * 1.08, b * 1.08); g.fill();
    const G2 = g.createLinearGradient(0, y - b, 0, y + b); G2.addColorStop(0, '#050302'); G2.addColorStop(.6, '#1c120b'); G2.addColorStop(1, '#4a3220'); g.fillStyle = G2; dia(x, y, a, b); g.fill();
  }
}, kind !== 'bump'));
// front: the half with the holes in it
const veilGeo = front => lkGeo('mmShell' + front, () => {
  const g = new THREE.SphereGeometry(1, 56, 44), p = g.attributes.position, uv = g.attributes.uv, A = .114, B = .166;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const low = clamp((-y - .18) / .82, 0, 1);
    x = Math.sign(x) * Math.pow(Math.abs(x), .94) * (1 - .44 * low * low);
    z = z > 0 ? z * (.98 - .12 * low) : z * (1 - .4 * low);
    y = y < -.9 ? -.9 - (-y - .9) * .25 : y;
    uv.setXY(i, clamp(x * .5 + .5, 0, 1), y * .5 + .5);
    p.setXYZ(i, x * A, y * B, z * .128);
  }
  g.computeVertexNormals();
  const I = g.index.array, keep = [];
  for (let i = 0; i < I.length; i += 3) if ((p.getZ(I[i]) + p.getZ(I[i + 1]) + p.getZ(I[i + 2]) > 0) === front) keep.push(I[i], I[i + 1], I[i + 2]);
  g.setIndex(keep);
  return g;
});

// ============================================================ HOW HE HOLDS HIMSELF
// One leg hangs straight with the toes pointed at the floor, the other is drawn up behind it. The arms are open, palms forward
const OPEN_PALM = 2.5;
STANCE.marrow = (M, p, w, m) => {
  const knee = (i, a) => { const K = M.legs[i].userData.K; if (K) K.rotation.set(a, 0, 0); };   // under a robe there are no knees
  const { A, chest, head, body, legs, arms } = M, c = act(A), k = c.k, run = Math.min(1, m), low = clamp((-.12 - body.position.y) / .36, 0, 1), slow = Math.sin(T * 1.7), aim = [0, Math.sin(p), Math.cos(p)];
  body.position.y = body.position.y * (1 - .5 * run) + HOVER * (1 - low * .75) + slow * .022;
  const y = body.position.y, trail = .42 * run;
  legs[0].rotation.set(.04 + trail + slow * .03 - low * 1.1, 0, .02);
  knee(0, .1 + trail * .4 + low * 1.7);
  legs[1].rotation.set(-.4 + trail * .9 + Math.sin(T * 1.7 + .8) * .05 - low * .75, 0, -.1);
  knee(1, 1.28 - trail * .5 + low * .8);
  let R = [-.64, .87 + y + slow * .02, .2 - .36 * run], L = [.64, .87 + y - slow * .02, .2 - .36 * run], cy = 0, cx = -.03, pr = OPEN_PALM, pl = -OPEN_PALM;
  if (c.n === 'slash') {
    const s = smooth01(k, .06, .36), v = inOut(k, .08, .55), o = c.i ? 1 : -1, at = blend3([o * .72, 1.72 + y, .05], [-o * .32, 1.02 + y + aim[1] * .5, .62], s);
    if (c.i) { L = blend3(L, at, v); pl = lerp(pl, -1.2, v); } else { R = blend3(R, at, v); pr = lerp(pr, 1.2, v); }
    cy = lerp(-.6, .7, s) * v * -o; cx = lerp(cx, .16, v);
  } else if (c.n === 'throw') { const s = smooth01(k, .14, .4), v = inOut(k, .12, .7); R = blend3(R, blend3([-.3, .8 + y, .05], [-.16, 2.2 + y, .34], s), v); cy = lerp(-.35, .25, s) * v; cx = lerp(cx, -.25 * s, v); }
  else if (c.n === 'offer') { const v = inOut(k, .2, .62); R = blend3(R, along3([-.13, 1.36 + y, .1], aim, .66), v); L = blend3(L, along3([.13, 1.36 + y, .1], aim, .66), v); cx = lerp(cx, .14, v); }
  else if (c.n === 'press') { const s = smooth01(k, .2, .45), v = inOut(k, .14, .7), q = blend3([0, 2.05 + y, .12], [0, .86 + y, .6], s); R = blend3(R, [-.2, q[1], q[2]], v); L = blend3(L, [.2, q[1], q[2]], v); cx = lerp(cx, lerp(-.25, .4, s), v); pr = lerp(pr, .4, v); pl = lerp(pl, -.4, v); }
  else if (c.n === 'lift') { const v = inOut(k, .3, .72); R = blend3(R, [-.52, 1.92 + y, .22], v); L = blend3(L, [.52, 1.92 + y, .22], v); cx = lerp(cx, -.24, v); head.rotation.x -= .18 * v; }
  else if (c.n === 'gaze') { const v = inOut(k, .15, .7); R = blend3(R, [-.3, 1.5 + y, .1], v); L = blend3(L, [.3, 1.5 + y, .1], v); cx = lerp(cx, .22, v); head.rotation.x += .1 * v; }
  else if (c.n === 'whirl') { const v = inOut(k, .05, .95), a = T * 7; R = blend3(R, [-.2 - .45 * Math.abs(Math.sin(a)), 1.35 + y + .5 * Math.cos(a), .35 * Math.cos(a * 1.3)], v); L = blend3(L, [.2 + .45 * Math.abs(Math.cos(a)), 1.35 + y + .5 * Math.sin(a), .35 * Math.sin(a * 1.3)], v); cy = Math.sin(a) * .3 * v; }
  chest.rotation.y = cy;
  head.rotation.y = -cy * .85;
  chest.rotation.x += cx;
  placeHands(M, R, L, null);
  arms[0].H.rotation.set(0, pr, 0);
  arms[1].H.rotation.set(0, pl, 0);
};
FP_STANCE.marrow = (m, A, wide, bx, by) => {
  const c = act(A), k = c.k, f = Math.sin(T * 1.7) * .012;
  let R = [-.42 * wide + bx, -.49 + by + f, .68], L = [.42 * wide + bx, -.49 + by - f, .68], push = 0;
  if (c.n === 'slash') { const s = smooth01(k, .05, .36), v = inOut(k, .06, .55), o = c.i ? 1 : -1, at = [o * lerp(.52, -.2, s) * wide, lerp(.12, -.3, s), .86]; if (c.i) L = blend3(L, at, v); else R = blend3(R, at, v); push = .5 * v; }
  else if (c.n === 'throw') { const s = smooth01(k, .12, .38), v = inOut(k, .1, .7); R = blend3(R, [-.24 * wide, lerp(-.5, .2, s), .8], v); push = .4 * v; }
  else if (c.n === 'offer') { const v = inOut(k, .2, .62); R = blend3(R, [-.17, -.2, .95], v); L = blend3(L, [.17, -.2, .95], v); push = .7 * v; }
  else if (c.n === 'press') { const s = smooth01(k, .2, .45), v = inOut(k, .14, .7), y = lerp(.14, -.36, s); R = blend3(R, [-.2, y, .85], v); L = blend3(L, [.2, y, .85], v); push = .5 * v; }
  else if (c.n === 'lift' || c.n === 'gaze') { const v = inOut(k, .3, .72); R = blend3(R, [-.44 * wide, -.06, .8], v); L = blend3(L, [.44 * wide, -.06, .8], v); }
  else if (c.n === 'whirl') { const a = T * 8; R = [(-.34 + .2 * Math.sin(a)) * wide, -.2 + .16 * Math.cos(a), .85]; L = [(.34 + .2 * Math.cos(a)) * wide, -.2 + .16 * Math.sin(a), .85]; push = .4; }
  push *= .3;
  fpReach(m.arms[0], -1, -.42 * wide, -.74, .1 + push, ...R);
  fpReach(m.arms[1], 1, .42 * wide, -.74, .1 + push, ...L);
  m.arms[0].H.rotation.set(0, .5, 0);
  m.arms[1].H.rotation.set(0, -.5, 0);
};
