// ============================================================ THE DREAMSCAPE: the bedroom of the Dreamcaller's worst nightmare
// It stands far outside every arena, like the menu room. There is ground for SCAPE_N of them, but only one set of furniture: it is put wherever the camera is.
// So whoever is inside draws the room and none of the arena, and everybody else draws none of the room.
// The host decides who goes in and when they wake. Each machine then moves its own wizard.
const SCAPE_N = 4, SCAPE_R = 11, SCAPE_H = 7.6;
const SCAPE = { on: new Map(), g: null, slot: -1, eyes: null, pupils: null, t: 0, cols: 0,
  sky: { top: '#8a6ab8', mid: '#6a4a80', low: '#7a4660', sun: '#b9c4ff', sunI: 5.4, amb: 2.6, fog: '#5a3a5c', stars: 0, env: 1.5, exp: 1.75, dir: v3(-.62, .62, .34).normalize() } };
const scapeAt = slot => v3(420 + slot * 70, 0, 420);
const inScape = p => { if (p.x < 380 || p.z < 380) return -1; const k = Math.round((p.x - 420) / 70); return k >= 0 && k < SCAPE_N && Math.hypot(p.x - 420 - k * 70, p.z - 420) < SCAPE_R + 6 ? k : -1; };
const scapeSeen = () => camera ? inScape(camera.position) : -1;
const dreamer = e => !!(e && e.dream);

// ---- what stands where. [what, across, away, turn]. Everything solid is cover, and none of it does any harm
const SC_BED = { x: 0, z: -7.4, w: 5.2, d: 5.6 }, SC_WARDROBE = { x: -7.7, z: -3.6, a: 1.13 }, SC_CLOCK = { x: 6.4, z: -7.2, a: -.73 }, SC_TABLE = { x: 3.4, z: 3.4 }, SC_CHAIR = { x: -4.2, z: 4.6, a: 2.4 }, SC_BOOKS = { x: 7.6, z: 1.2 }, SC_HORSE = { x: -5.6, z: .9, a: .9 };
const SC_BLOCKS = [[-1.6, 6.9, 1.3, .3], [-.1, 7.6, 1.1, 1.1], [-.9, 7.2, .95, .7, 1.3], [6.2, 6.0, 1.2, .5]];
// the paintings hang all the way round, above the panelling. Angles: 0 is straight away from the bed
const SC_FRAMES = [[.42, 1.5, 2], [-.42, 1.5, 2], [1.02, 1.8, 2.3], [-1.02, 1.8, 2.3], [1.62, 1.4, 1.9], [-1.55, 1.4, 1.9], [2.08, 1.6, 2.1]];
const SC_FRAME_Y = 3.05;
function scapeCols() {
  const L = [], n = 16;
  for (let s = 0; s < SCAPE_N; s++) {
    const c = scapeAt(s), box = (x, y, z, w, h, d, a = 0) => L.push(boxCol(c.x + x, y, c.z + z, w, h, d, a));
    L.push(Object.assign(cylCol(c.x, -6, c.z, SCAPE_R + 1.5, 6), { floor: true }), cylCol(c.x, SCAPE_H, c.z, SCAPE_R + 1.5, 1));
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832; box(Math.sin(a) * (SCAPE_R + .5), -.5, Math.cos(a) * (SCAPE_R + .5), 4.7, SCAPE_H + 1, 1, a); }
    box(SC_BED.x, 0, SC_BED.z, SC_BED.w, 1.15, SC_BED.d);
    box(SC_BED.x, 0, SC_BED.z - SC_BED.d / 2 + .1, SC_BED.w + .3, 3.6, .4);
    for (const x of [-1, 1]) box(SC_BED.x + x * SC_BED.w / 2, 0, SC_BED.z + SC_BED.d / 2 - .1, .34, 5.2, .34);
    box(SC_WARDROBE.x, 0, SC_WARDROBE.z, 3.2, 5, 1.5, SC_WARDROBE.a);
    box(SC_CLOCK.x, 0, SC_CLOCK.z, 1.35, 5, 1, SC_CLOCK.a);
    L.push(cylCol(c.x + SC_TABLE.x, 0, c.z + SC_TABLE.z, 1.35, 1.5));
    box(SC_CHAIR.x, 0, SC_CHAIR.z, 2, 1.1, 1.8, SC_CHAIR.a);
    box(SC_CHAIR.x - Math.sin(SC_CHAIR.a) * .8, 0, SC_CHAIR.z - Math.cos(SC_CHAIR.a) * .8, 2.1, 2.9, .5, SC_CHAIR.a);
    box(SC_BOOKS.x, 0, SC_BOOKS.z, 1.5, 2.2, 1.2, .3);
    box(SC_HORSE.x, 0, SC_HORSE.z, .8, 1.7, 2.2, SC_HORSE.a);
    for (const [x, z, w, a, y] of SC_BLOCKS) box(x, y || 0, z, w, w, w, a);
  }
  return L;
}
// a tear for the twins: the painting closest to t that can see it. Null anywhere but in here
function paintingFor(t, far) {
  const s = inScape(t);
  if (s < 0) return null;
  const c = scapeAt(s), q = v3(t.x, t.y + 1.2, t.z);
  let b = null, bd = 99;
  for (const [a] of SC_FRAMES) {
    const p = v3(c.x + Math.sin(a) * (SCAPE_R - .3), SC_FRAME_Y, c.z + Math.cos(a) * (SCAPE_R - .3)), d = p.distanceTo(q);
    if (d < bd && ray(q, p, .05) >= .97) { bd = d; b = { p, n: v3(-Math.sin(a), 0, -Math.cos(a)) }; }
  }
  return b;
}

// ============================================================ THE FURNITURE. Built once, while the match is loading, and only if somebody plays him
const scapePaper = () => lkMat('scPaper', () => cvTex(512, 512, g => {
  g.fillStyle = '#3c2438'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#442a42' : '#371f34'; g.fillRect(i * 64, 0, 64, 512); }
  // a pattern that is flowers at first, and then is not
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.save(); g.translate(x * 128 + (y % 2 ? 64 : 0) + 32, y * 128 + 64); g.fillStyle = g.strokeStyle = '#7d5674'; g.lineWidth = 3;
    for (let i = 0; i < 8; i++) { g.rotate(.785); g.beginPath(); g.ellipse(0, -27, 7, 15, 0, 0, 7); g.fill(); }
    g.fillStyle = '#241222'; g.beginPath(); g.ellipse(0, 0, 15, 9, 0, 0, 7); g.fill(); g.fillStyle = '#a3465a'; g.beginPath(); g.ellipse(0, 0, 4, 8, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(0, 42); g.bezierCurveTo(28, 52, -28, 66, 0, 84); g.stroke(); g.restore();
  }
  for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(10,4,12,.10)'; g.beginPath(); g.ellipse(Math.random() * 512, Math.random() * 512, 8 + Math.random() * 40, 30 + Math.random() * 80, 0, 0, 7); g.fill(); }
}));
const scapeRug = () => lkMat('scRug', () => cvTex(1024, 1024, g => {
  g.clearRect(0, 0, 1024, 1024); g.translate(512, 512);
  for (const [r, c] of [[505, '#1a0b18'], [480, '#6a2438'], [400, '#231022'], [385, '#8a5a3a'], [372, '#33162e'], [250, '#6a2438'], [236, '#1c0c1c']]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); }
  for (let i = 0; i < 24; i++) { g.save(); g.rotate(i * .2618); g.fillStyle = i % 2 ? '#c49a5c' : '#a8465a'; g.beginPath(); g.moveTo(0, -470); g.quadraticCurveTo(38, -440, 0, -405); g.quadraticCurveTo(-38, -440, 0, -470); g.fill(); g.strokeStyle = '#c49a5c'; g.lineWidth = 5; g.beginPath(); g.moveTo(-34, -262); g.quadraticCurveTo(0, -365, 34, -262); g.stroke(); g.restore(); }
  // an eye in the middle, shut
  g.strokeStyle = '#d8b27a'; g.lineWidth = 12; g.beginPath(); g.moveTo(-170, 0); g.quadraticCurveTo(0, 120, 170, 0); g.stroke();
  for (let i = -3; i < 4; i++) { g.beginPath(); g.moveTo(i * 44, 60 - i * i * 5); g.lineTo(i * 56, 105 - i * i * 6); g.stroke(); }
}));
// seven sitters. Their faces are painted, and their eyes are put in afterwards, so that they can move
function scapeArt(k) {
  return cv(256, 336, g => {
    const R = seeded(k * 77 + 5), H = [18, 300, 340, 260, 30, 200, 320][k];
    const bg = g.createRadialGradient(128, 120, 20, 128, 160, 230); bg.addColorStop(0, `hsl(${H},26%,26%)`); bg.addColorStop(1, `hsl(${H},34%,6%)`); g.fillStyle = bg; g.fillRect(0, 0, 256, 336);
    g.fillStyle = `hsl(${H},30%,11%)`; g.beginPath(); g.moveTo(10, 336); g.bezierCurveTo(20, 220, 90, 222, 128, 214); g.bezierCurveTo(166, 222, 236, 220, 246, 336); g.fill();
    g.fillStyle = 'rgba(230,220,205,.7)'; g.beginPath(); g.moveTo(98, 224); g.lineTo(128, 268); g.lineTo(158, 224); g.closePath(); g.fill();
    const long = [1, 1.18, .95, 1.3, 1.05, 1.1, 1.4][k];
    const f = g.createRadialGradient(112, 120, 10, 128, 140, 95); f.addColorStop(0, '#ddcdb8'); f.addColorStop(.75, '#a48d80'); f.addColorStop(1, '#5c4650'); g.fillStyle = f; g.beginPath(); g.ellipse(128, 145, 50, 66 * long, 0, 0, 7); g.fill();
    // hair, or something like it
    g.fillStyle = `hsl(${H},22%,8%)`; g.beginPath(); g.ellipse(128, 96 - 14 * long, 58, 40, 0, Math.PI, 0); g.fill(); for (let i = 0; i < 26; i++) { g.strokeStyle = g.fillStyle; g.lineWidth = 3; g.beginPath(); const x = 72 + i * 4.4; g.moveTo(x, 96 - 14 * long); g.quadraticCurveTo(x + (R() - .5) * 24, 130, x + (x < 128 ? -14 : 14) + (R() - .5) * 10, 150 + R() * 110 * (k % 2)); g.stroke(); }
    // dark round the eyes
    for (const s of [-1, 1]) { const d = g.createRadialGradient(128 + s * 21, 134, 2, 128 + s * 21, 134, 22); d.addColorStop(0, 'rgba(12,4,10,.95)'); d.addColorStop(1, 'rgba(20,8,16,0)'); g.fillStyle = d; g.fillRect(80, 100, 96, 70); }
    g.strokeStyle = 'rgba(60,34,40,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(126, 140); g.lineTo(122, 164); g.lineTo(131, 167); g.stroke();
    // and the mouths. Too wide, stitched, open, missing
    const y = 178 + 14 * (long - 1); g.strokeStyle = g.fillStyle = '#2a0c14'; g.lineWidth = 4;
    if (k % 4 === 0) { g.beginPath(); g.moveTo(88, y - 10); g.quadraticCurveTo(128, y + 26, 168, y - 10); g.quadraticCurveTo(128, y + 6, 88, y - 10); g.fill(); g.fillStyle = '#d8ccb4'; for (let i = 0; i < 9; i++) g.fillRect(100 + i * 6.4, y + 1 - Math.abs(i - 4) * 1.6, 4.4, 7); }
    else if (k % 4 === 1) { g.beginPath(); g.moveTo(100, y); g.lineTo(156, y); g.stroke(); for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(102 + i * 9, y - 8); g.lineTo(104 + i * 9, y + 8); g.stroke(); } }
    else if (k % 4 === 2) { g.beginPath(); g.ellipse(128, y + 10, 15, 28, 0, 0, 7); g.fill(); }
    // cracked varnish
    g.strokeStyle = 'rgba(10,5,8,.35)'; g.lineWidth = 1; for (let i = 0; i < 46; i++) { let x = R() * 256, z = R() * 336; g.beginPath(); g.moveTo(x, z); for (let j = 0; j < 4; j++) { x += (R() - .5) * 34; z += (R() - .5) * 34; g.lineTo(x, z); } g.stroke(); }
  });
}
function buildScape() {
  const g = SCAPE.g = new THREE.Group(), B = {}, R = seeded(31);
  const put = (mat, geo, x, y, z, a = 0, rx = 0) => { let q = geo.index ? geo.toNonIndexed() : geo; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); if (rx) q.rotateX(rx); if (a) q.rotateY(a); q.translate(x, y, z); (B[mat] = B[mat] || []).push(q); return q; };
  const box = (mat, x, y, z, w, h, d, a = 0, b = .05) => { const q = new RoundedBoxGeometry(w, h, d, 2, Math.min(b, w / 4, h / 4, d / 4)), u = q.attributes.uv, p = q.attributes.position, n = q.attributes.normal; for (let i = 0; i < u.count; i++) { const X = p.getX(i) + x, Y = p.getY(i) + y, Z = p.getZ(i) + z; if (Math.abs(n.getY(i)) > .7) u.setXY(i, X / 1.7, Z / 1.7); else u.setXY(i, (Math.abs(n.getX(i)) > .7 ? Z : X) / 1.7, Y / 1.7); } return put(mat, q, x, y + h / 2, z, a); };
  // things that belong to one piece of furniture: built round 0, then turned and set down together
  const piece = (x, z, a, f, turned = 0, y = 0) => { const was = {}; for (const k in B) was[k] = B[k].length; f(); for (const k in B) for (const q of B[k].slice(was[k] || 0)) { if (turned) q.rotateZ(turned); q.rotateY(a).translate(x, y, z); } };
  const lathed = (mat, pts, x, y, z, seg = 24) => put(mat, new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), x, y, z);
  const n = 16, side = 2 * SCAPE_R * Math.tan(Math.PI / n) + .02;
  // walls: paper above, panelling below, a rail between them
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.2832, at = r => [Math.sin(a) * r, Math.cos(a) * r], q = new THREE.PlaneGeometry(side, SCAPE_H), u = q.attributes.uv;
    for (let k = 0; k < u.count; k++) u.setXY(k, u.getX(k) * 1.5 + i * .5, u.getY(k) * 2.6);
    put('paper', q, at(SCAPE_R)[0], SCAPE_H / 2, at(SCAPE_R)[1], a + Math.PI);
    piece(at(SCAPE_R - .06)[0], at(SCAPE_R - .06)[1], a + Math.PI, () => { box('dark', 0, 0, 0, side, 1.45, .12); for (const s of [-1, 0, 1]) box('dark', s * side / 3, .25, .07, side / 3 - .28, .95, .06); box('dark', 0, 1.4, .06, side + .05, .14, .2); box('dark', 0, 0, .06, side + .05, .22, .16); box('dark', 0, SCAPE_H - .4, .06, side + .05, .4, .3); });
  }
  const floor = new THREE.CircleGeometry(SCAPE_R + .3, 64).rotateX(-Math.PI / 2), fu = floor.attributes.uv, fp = floor.attributes.position;
  for (let i = 0; i < fu.count; i++) fu.setXY(i, fp.getX(i) / 2.6, fp.getZ(i) / 2.6);
  put('floor', floor, 0, 0, 0);
  put('ceil', floor.clone().rotateX(Math.PI), 0, SCAPE_H, 0);
  // the bed: far too big, unmade, and there is somebody under the covers
  piece(SC_BED.x, SC_BED.z, 0, () => {
    const w = SC_BED.w, d = SC_BED.d;
    box('wood', 0, .3, 0, w, .5, d); box('sheet', 0, .72, 0, w - .25, .42, d - .2, 0, .18);
    box('wood', 0, 0, -d / 2 + .1, w + .3, 3.1, .3); for (let i = -3; i < 4; i++) box('gold', i * .68, 1.35, -d / 2 + .28, .09, 1.5, .07);
    put('wood', new THREE.CylinderGeometry(w * .36, w * .36, .3, 32, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), 0, 3.05, -d / 2 + .1);
    for (const x of [-1, 1]) for (const z of [-1, 1]) lathed('wood', [[.17, 0], [.2, .3], [.13, .5], [.16, 1.1], [.09, 1.5], [.12, 2.6], [.08, 4.6], [.17, 4.9], [.06, 5.15], [.12, 5.3], [0, 5.42]], x * w / 2, 0, z * (d / 2 - .1), 18);
    for (const x of [-1, 1]) { box('wood', x * w / 2, 4.75, 0, .14, .16, d); } for (const z of [-1, 1]) box('wood', 0, 4.75, z * (d / 2 - .1), w, .16, .14);
    // torn curtains
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const L = 1.2 + R() * 2.4, q = new THREE.PlaneGeometry(.62, L, 3, 6), p = q.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, .09 * Math.sin(p.getX(k) * 9 + i) + .05 * Math.sin(p.getY(k) * 2 + i)); put('drape', q, s * (w / 2), 4.75 - L / 2, -d / 2 + .5 + i * .58, Math.PI / 2 + .15 * (R() - .5)); }
    for (const x of [-1, 1]) put('sheet', new THREE.SphereGeometry(1, 20, 12).scale(1.05, .3, .5), x * 1.2, 1.3, -d / 2 + .95, x * .12);
    const q = new THREE.PlaneGeometry(w + .5, d - .9, 40, 36).rotateX(-Math.PI / 2), p = q.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), ex = Math.max(0, Math.abs(x) - w / 2 + .1), bump = .62 * Math.exp(-(x * x) / .5 - (z * z) / 2.6) + .34 * Math.exp(-((x - .5) ** 2) / .16 - ((z - 1.5) ** 2) / .1) + .3 * Math.exp(-((x + .35) ** 2) / .14 - ((z - 1.7) ** 2) / .1); p.setY(i, 1.2 + bump + .035 * Math.sin(x * 5 + z * 3) + .03 * Math.sin(z * 9 - x * 4) - ex * 3.2); }
    q.computeVertexNormals(); put('quilt', q, 0, 0, .42);
  });
  piece(SC_WARDROBE.x, SC_WARDROBE.z, SC_WARDROBE.a, () => {
    box('wood', 0, 0, 0, 3.2, .3, 1.5); box('wood', 0, 4.6, 0, 3.4, .34, 1.7); box('wood', 0, 4.9, 0, 2.2, .3, 1.3); box('wood', 0, .2, -.65, 3.1, 4.5, .12); for (const s of [-1, 1]) box('wood', s * 1.52, .2, 0, .14, 4.5, 1.4);
    box('wood', .78, .25, .68, 1.5, 4.35, .1); for (const y of [.6, 2.6]) box('dark', .78, y, .74, 1.05, 1.6, .06); box('gold', .15, 2.3, .8, .07, .5, .08);
    // one door is open. What is in there is looking out
    piece(-1.47, .7, -1.05, () => { box('wood', .72, .25, 0, 1.45, 4.35, .1); for (const y of [.6, 2.6]) box('dark', .72, y, .05, 1, 1.6, .06); });
    box('void', -.7, .3, .1, 1.4, 4.2, .1);
    for (const [x, y, s] of [[-.95, 3.1, 1], [-.72, 3.16, 1], [-.5, 1.5, .7], [-.36, 1.54, .7], [-1.1, .85, .6], [-.98, .87, .6]]) put('eye', new THREE.SphereGeometry(.055 * s, 10, 8).scale(1, .75, .5), x, y, .2);
  });
  piece(SC_CLOCK.x, SC_CLOCK.z, SC_CLOCK.a, () => {
    box('wood', 0, 0, 0, 1.3, .8, 1); box('wood', 0, .7, -.05, .95, 2.6, .75); box('wood', 0, 3.2, 0, 1.3, 1.4, .95); put('wood', new THREE.CylinderGeometry(.65, .65, .95, 24, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), 0, 4.6, 0); box('void', 0, 1, .34, .6, 2, .04);
    put('gold', new THREE.TorusGeometry(.46, .05, 8, 32), 0, 3.95, .5); put('bone', new THREE.CircleGeometry(.45, 32), 0, 3.95, .49);
    for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; put('void', new THREE.BoxGeometry(.03, .1, .02), Math.sin(a) * .36, 3.95 + Math.cos(a) * .36, .5); }   // thirteen hours
    put('gold', new THREE.CylinderGeometry(.16, .16, .04, 24).rotateX(Math.PI / 2), .1, 1.5, .38); box('gold', .05, 1.5, .37, .03, 1.4, .02);
  });
  piece(SC_TABLE.x, SC_TABLE.z, 0, () => {
    lathed('wood', [[.7, 0], [.62, .1], [.18, .22], [.13, .7], [.2, 1.1], [.9, 1.3]], 0, 0, 0); put('wood', new THREE.CylinderGeometry(1.35, 1.35, .12, 40), 0, 1.42, 0);
    const q = new THREE.CylinderGeometry(1.4, 1.62, .75, 64, 5, true), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = (.375 - p.getY(i)) / .75, r = 1 + k * .07 * Math.sin(a * 11) + k * .03 * Math.sin(a * 23); p.setX(i, p.getX(i) * r); p.setZ(i, p.getZ(i) * r); } q.computeVertexNormals(); put('drape', q, 0, 1.12, 0); put('drape', new THREE.CircleGeometry(1.4, 40).rotateX(-Math.PI / 2), 0, 1.495, 0);
    // tea for four, long cold
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + .4, x = Math.cos(a) * .85, z = Math.sin(a) * .85; put('bone', new THREE.CylinderGeometry(.2, .14, .03, 20), x, 1.52, z); lathed('bone', [[.05, 0], [.1, .03], [.12, .13]], x, 1.53, z, 16); }
    lathed('bone', [[0, 0], [.2, .02], [.28, .16], [.2, .32], [.08, .37], [.05, .42], [0, .45]], 0, 1.5, 0); put('bone', new THREE.TorusGeometry(.13, .025, 6, 14, 3.4), .3, 1.68, 0);
    for (const s of [-1, 1]) { lathed('wax', [[0, 0], [.05, 0], [.05, .34], [0, .36]], s * .42, 1.5, .42, 12); put('flame', new THREE.SphereGeometry(.045, 8, 8).scale(1, 2, 1), s * .42, 1.94, .42); }
  });
  piece(SC_CHAIR.x, SC_CHAIR.z, SC_CHAIR.a, () => {
    box('quilt', 0, .35, .1, 1.9, .72, 1.7, 0, .2); box('quilt', 0, .7, -.8, 2.0, 2.15, .45, 0, .2); for (const s of [-1, 1]) { box('quilt', s * .95, .4, .1, .4, 1, 1.75, 0, .18); for (const z of [-.7, .8]) lathed('wood', [[.1, .36], [.06, .1], [.08, 0]], s * .8, 0, z, 10); }
    // an old doll, with buttons for eyes
    put('bone', new THREE.SphereGeometry(.25, 20, 16).scale(1, 1.12, .95), .1, 1.85, -.25); put('drape', new THREE.ConeGeometry(.34, .75, 18), .1, 1.33, -.22); for (const s of [-1, 1]) { put('void', new THREE.CylinderGeometry(.055, .055, .03, 14).rotateX(Math.PI / 2), .1 + s * .1, 1.88, -.02); put('bone', new THREE.CapsuleGeometry(.05, .4, 4, 8).rotateZ(s * .8), .1 + s * .33, 1.42, -.2); put('bone', new THREE.CapsuleGeometry(.06, .4, 4, 8).rotateX(1.4), .1 + s * .13, 1.12, .2); }
  });
  piece(SC_BOOKS.x, SC_BOOKS.z, .3, () => { let y = 0; for (let i = 0; i < 9; i++) { const h = .16 + R() * .14, w = 1.3 - R() * .3, a = (R() - .5) * .5; box(['quilt', 'drape', 'dark'][i % 3], 0, y, 0, w, h, .95, a, .03); box('bone', .02, y + .03, .02, w - .04, h - .06, .93, a, .01); y += h; } });
  piece(SC_HORSE.x, SC_HORSE.z, SC_HORSE.a, () => {
    for (const s of [-1, 1]) { put('wood', new THREE.TorusGeometry(1.9, .07, 6, 30, 1.25).rotateZ(-Math.PI / 2 - .625).rotateY(Math.PI / 2), s * .32, 1.92, 0); for (const z of [-.55, .55]) put('bone', new THREE.CapsuleGeometry(.1, .75, 4, 10).rotateX(z * .45).rotateZ(s * .13), s * .26, .62, z); }
    put('bone', new THREE.CapsuleGeometry(.33, .95, 6, 16).rotateX(Math.PI / 2), 0, 1.15, 0); put('bone', new THREE.CapsuleGeometry(.2, .6, 6, 14).rotateX(.6), 0, 1.6, .78); put('bone', new THREE.CapsuleGeometry(.16, .42, 6, 14).rotateX(1.9), 0, 1.98, 1.15); for (const s of [-1, 1]) { put('eye', new THREE.SphereGeometry(.045, 8, 8), s * .14, 2.08, 1.12); put('bone', new THREE.ConeGeometry(.06, .2, 6), s * .09, 2.25, .92); }
    for (let i = 0; i < 9; i++) put('drape', new THREE.ConeGeometry(.07, .42, 5).rotateX(-1.2), 0, 1.5 + i * .075, .42 + i * .05); box('quilt', 0, 1.38, -.05, .6, .14, .6, 0, .06); put('drape', new THREE.ConeGeometry(.12, .9, 7).rotateX(.5), 0, .95, -.95);
  });
  for (const [x, z, w, a, y] of SC_BLOCKS) { box('wood', x, y || 0, z, w, w, w, 0, .08).translate(-x, 0, -z).rotateY(a).translate(x, 0, z); }
  // the ceiling has a room of its own: a table laid for dinner and four chairs, and nothing has fallen
  piece(0, 1.6, .3, () => {
    put('wood', new THREE.CylinderGeometry(1.7, 1.7, .12, 40), 0, 1.5, 0); lathed('wood', [[.8, 0], [.2, .2], [.15, 1], [.7, 1.45]], 0, 0, 0);
    for (let i = 0; i < 4; i++) piece(Math.sin(i * 1.571) * 2.4, Math.cos(i * 1.571) * 2.4, i * 1.571 + (i === 2 ? 2.5 : .1), () => { box('wood', 0, .8, 0, .85, .1, .85); box('wood', 0, .8, .4, .85, 1.4, .09); for (const x of [-1, 1]) for (const z of [-1, 1]) box('wood', x * .36, 0, z * .36, .08, .85, .08); });
    for (let i = 0; i < 5; i++) { const a = i * 1.257; put('bone', new THREE.CylinderGeometry(.26, .18, .04, 22), Math.cos(a) * 1.1, 1.58, Math.sin(a) * 1.1); }
  }, Math.PI, SCAPE_H);
  // picture frames
  SC_FRAMES.forEach(([a, w, h], k) => piece(Math.sin(a) * (SCAPE_R - .16), Math.cos(a) * (SCAPE_R - .16), a + Math.PI, () => { for (const s of [-1, 1]) { box('gold', s * (w / 2 + .08), SC_FRAME_Y - h / 2 - .16, 0, .2, h + .32, .16, 0, .06); box('gold', 0, SC_FRAME_Y + s * (h / 2 + .08) - .1, .01, w + .36, .2, .17, 0, .06); } for (const x of [-1, 1]) for (const y of [-1, 1]) put('gold', new THREE.SphereGeometry(.14, 10, 8), x * (w / 2 + .08), SC_FRAME_Y + y * (h / 2 + .08), .03); }));
  scapePaper().wrapS = scapePaper().wrapT = THREE.RepeatWrapping;
  const M = {
    paper: new THREE.MeshStandardMaterial({ map: scapePaper(), roughness: .92 }), floor: pbr('wood', '#6a4a48', { roughness: .62 }), ceil: pbr('wood', '#3c2a34'), dark: pbr('wood', '#4a2f38'), wood: pbr('wood', '#8a5a48'), gold: pbr('metal', '#c89a4a', { roughness: .4 }), sheet: pbr('cloth', '#cfc4d6'), quilt: pbr('cloth', '#8a3048'), drape: pbr('cloth', '#4a2a5c', { side: THREE.DoubleSide }),
    bone: new THREE.MeshStandardMaterial({ color: '#d2c4b2', roughness: .45 }), wax: new THREE.MeshStandardMaterial({ color: '#e8d8bc', roughness: .5, emissive: '#6a3a14', emissiveIntensity: .5 }), void: new THREE.MeshBasicMaterial({ color: '#050208', fog: false }), eye: gm('#ff4a2c', 5), flame: gm('#ffb45a', 9)
  };
  for (const k in B) { const o = new THREE.Mesh(mergeGeometries(B[k]), M[k]); o.receiveShadow = true; o.castShadow = !['paper', 'floor', 'ceil', 'eye', 'flame', 'wax'].includes(k); g.add(o); }
  const rug = new THREE.Mesh(new THREE.CircleGeometry(4.6, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: scapeRug(), roughness: .95, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
  rug.position.set(-.2, .02, 1.4); rug.receiveShadow = true; rug.renderOrder = -1;
  g.add(rug);
  // the paintings share one picture, side by side
  const sheet = cvTex(1792, 336, c => { for (let k = 0; k < 7; k++) c.drawImage(scapeArt(k), k * 256, 0); }), art = [];
  SC_FRAMES.forEach(([a, w, h], k) => { const q = new THREE.PlaneGeometry(w, h), u = q.attributes.uv; for (let i = 0; i < 4; i++) u.setX(i, (k + u.getX(i)) / 7); art.push(q.rotateY(a + Math.PI).translate(Math.sin(a) * (SCAPE_R - .13), SC_FRAME_Y, Math.cos(a) * (SCAPE_R - .13))); });
  SCAPE.art = new THREE.MeshStandardMaterial({ map: sheet, roughness: .3, emissiveMap: sheet, emissive: '#ffffff', emissiveIntensity: .16 });
  g.add(new THREE.Mesh(mergeGeometries(art), SCAPE.art));
  const white = [];
  SCAPE.eyes = [];
  SC_FRAMES.forEach(([a, w, h]) => { for (const s of [-1, 1]) { const x = s * 21 / 256 * w, y = SC_FRAME_Y + (168 - 134) / 336 * h, r = SCAPE_R - .12, n0 = v3(-Math.sin(a), 0, -Math.cos(a)), tx = v3(n0.z, 0, -n0.x), p = v3(Math.sin(a) * r, y, Math.cos(a) * r).addScaledVector(tx, x); white.push(new THREE.SphereGeometry(.066 * w / 1.5, 12, 10).scale(1, .72, .3).rotateY(a + Math.PI).translate(p.x, p.y, p.z)); SCAPE.eyes.push({ p, n: n0, tx, s: w / 1.5 }); } });
  SCAPE.whites = new THREE.MeshStandardMaterial({ color: '#efe6da', roughness: .2, emissive: '#6a5a50', emissiveIntensity: .5 });
  g.add(new THREE.Mesh(mergeGeometries(white), SCAPE.whites));
  SCAPE.pupils = new THREE.InstancedMesh(new THREE.SphereGeometry(.031, 10, 8), new THREE.MeshBasicMaterial({ color: '#0a0206' }), SCAPE.eyes.length);
  SCAPE.pupils.frustumCulled = false;
  g.add(SCAPE.pupils);
  // the window, and what is outside it
  const wa = 2.72, wp = v3(Math.sin(wa) * (SCAPE_R - .12), 4.05, Math.cos(wa) * (SCAPE_R - .12)), pane = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.3), new THREE.ShaderMaterial({ uniforms: { t: WIND, look: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t;uniform vec2 look;void main(){vec2 p=u*vec2(1.,1.32);vec3 c=mix(vec3(.05,.06,.16),vec3(.16,.13,.34),u.y*.5+.5);float b=fract(t*.13);float lid=.92*(1.-smoothstep(.0,.03,b)*(1.-smoothstep(.05,.10,b)));float e=abs(p.y)-lid*(1.-p.x*p.x*.42);
     if(e<0.){vec2 q=p-look*.3;float r=length(q);c=vec3(.95,.86,.8)*(.55+.35*(1.-length(p)*.6));float v=abs(sin(atan(p.y,p.x)*13.+sin(length(p)*9.)*1.4));c=mix(c,vec3(.75,.1,.1),smoothstep(.12,.0,v)*smoothstep(.5,1.,length(p))*.6);float a=atan(q.y,q.x);c=mix(c,mix(vec3(.55,.2,1.5),vec3(1.5,.5,.9),.5+.5*sin(a*17.+r*20.))*(.6+r),smoothstep(.56,.53,r));c*=1.-smoothstep(.30,.27,r)*.985;c+=vec3(1.4)*smoothstep(.09,.05,length(q-vec2(-.17,.2)));c*=smoothstep(0.,-.16,e)*.7+.3;}
     else c=mix(c,vec3(.22,.12,.16),smoothstep(.5,.0,e));vec2 g=abs(fract(vec2(u.x*1.,u.y*1.5)+.5)-.5);float bar=min(g.x,g.y*.7);c*=smoothstep(.02,.03,bar);gl_FragColor=vec4(c*1.25,1.);}` }));
  pane.position.copy(wp); pane.lookAt(0, 4.05, 0); g.add(pane);
  SCAPE.pane = pane;
  { const fr = [], add = (x, y, w, h) => fr.push(new RoundedBoxGeometry(w, h, .2, 1, .04).translate(x, y, .05)); add(-1.33, 0, .2, 3.7); add(1.33, 0, .2, 3.7); add(0, 1.75, 2.9, .22); add(0, -1.75, 3.1, .26); const o = new THREE.Mesh(mergeGeometries(fr), M.wood); o.position.copy(pane.position); o.quaternion.copy(pane.quaternion); g.add(o); }
  SCAPE.flame = M.flame;
  sleepersIn(g);
  g.visible = false;
  g.traverse(o => { if (o.geometry) o.geometry.keep = true; });
  scene.add(g);
  return g;
}
// put up or taken away by stepRoom, together with the arena: see 94_room.js
function showScape(slot) {
  SCAPE.slot = slot;
  calmScape();
  if (slot < 0) { if (SCAPE.g) SCAPE.g.visible = false; return; }
  if (!SCAPE.g) buildScape();
  SCAPE.g.position.copy(scapeAt(slot));
  SCAPE.g.visible = true;
}
// built and sent to the graphics card while everybody is still in the shop. See warmUp in 95_main.js
function readyScape() {
  if (SCAPE.ready === Q || !MS || !MS.ps.some(r => r[3] === 'dream')) return false;
  SCAPE.ready = Q;
  if (!SCAPE.g) buildScape();
  prime(SCAPE.g, () => { SCAPE.g.visible = SCAPE.slot >= 0; });
  return true;
}
function stepScapeLook(dt) {
  if (SCAPE.slot < 0 || !SCAPE.g) return;
  const c = scapeAt(SCAPE.slot), cam = _a.copy(camera.position).sub(c).clone(), m = new THREE.Matrix4(), q = v3();
  SCAPE.eyes.forEach((e, i) => { q.subVectors(cam, e.p).normalize(); const x = clamp(q.dot(e.tx), -1, 1), y = clamp(q.y, -1, 1); m.makeTranslation(e.p.x + e.tx.x * x * .034 * e.s + e.n.x * .018, e.p.y + y * .022 * e.s, e.p.z + e.tx.z * x * .034 * e.s + e.n.z * .018); SCAPE.pupils.setMatrixAt(i, m); });
  SCAPE.pupils.instanceMatrix.needsUpdate = true;
  const l = SCAPE.pane.material.uniforms.look.value, to = SCAPE.pane.worldToLocal(_b.copy(camera.position));
  l.x = damp(l.x, clamp(to.x / 9, -1, 1), 3, dt); l.y = damp(l.y, clamp(to.y / 9, -1, 1), 3, dt);
  const fl = 1 + .08 * Math.sin(T * 13) + .06 * Math.sin(T * 29);
  // both go red as it gets worse: see stepDread
  holdLight(SCAPE, v3(c.x + SC_TABLE.x, 2.6, c.z + SC_TABLE.z), DREAD.candle, 60 * fl * DREAD.lit * (1 - .55 * DREAD.k), 15);
  holdLight(SCAPE.sky, v3(c.x - 3.2, 5.2, c.z - 1), DREAD.lamp, 60 * DREAD.lit * (1 + 1.1 * DREAD.beat * DREAD.k), 17);
  if (Math.random() < dt * 9) P(c.x + rnd(-9, 9), rnd(.3, 5), c.z + rnd(-9, 9), rnd(-.1, .1), rnd(-.05, .1), rnd(-.1, .1), 5, .025, .025, 14, [.8, .7, 1], .6, { hdr: 1.5, fin: .3 });
}

// ============================================================ GOING IN AND COMING OUT
STATES.add('dream');
SHAPE.dreamin = span(0, 7);
SHAPE.dreamout = [0];
FROM_HOST.add('dreamin').add('dreamout');
const scapeOf = by => SCAPE.on.get(by);
// host only: may this one be pulled in?
function mayDream(u, by) {
  if (!body(u) || u.minion || !by || by.dead || !body(by) || dreamer(u) || tooBig(u) || has(u, 'aloft') || has(u, 'greatswarm') || isSunk(u) || has(by, 'loom')) return false;
  const D = scapeOf(by.id);
  return D ? D.ids.length < SCAPE_MOST : !dreamer(by) && freeSlot2() >= 0;
}
const freeSlot2 = () => { for (let i = 0; i < SCAPE_N; i++) if (![...SCAPE.on.values()].some(D => D.slot === i)) return i; return -1; };
// where people stand when they arrive: him with his back to the bed, them by the far wall
const SC_SEATS = [[.4, -1.6], [-.2, 4.6], [-2.7, 2.4], [5.6, -1.2]];
// host only, from struck(): somebody has just been swallowed
function dreamTake(u, by) {
  if (!isHost() || REPLAY.on || !(u.hp > 0) || !by) return;
  let D = scapeOf(by.id);
  const send = (e, seat, secs) => { const c = scapeAt(D.slot), [x, z] = SC_SEATS[seat]; if (carrying(e)) dropFlag(e, e.pos.clone()); bcast('dreamin', [e.id, by.id, D.slot, seat, r2(secs), r2(c.x + x), 0, r2(c.z + z)]); };
  if (!D) {
    if (dreamer(by) || by.dead) return;
    D = { slot: freeSlot2(), u: T + SPELLS.dreamscape.dur, ids: [] };
    if (D.slot < 0) return;
    SCAPE.on.set(by.id, D);
    send(by, 0, SPELLS.dreamscape.dur);
  }
  D.ids.push(u.id);
  send(u, D.ids.length, D.u - T);
}
// takes somebody from one place to the other
function moveTo(e, p, yaw) {
  for (const n of ['float', 'grab', 'laugh', 'dance', 'roll', 'root', 'freeze', 'bird', 'glide', 'stun']) delete e.st[n];
  e.pos.copy(p);
  e.vel.set(0, 0, 0);
  e.g = true;
  e.dash = e.leap = e.warp = null;
  if (e.past) e.past.length = 0;             // nobody steps back in time out of here
  e.buf.length = 0;
  e.home = { x: p.x, y: p.y, z: p.z, u: T + 3 };   // news from before the move, still on its way, is ignored: see pushSnap
  if (e.ai) e.ai = null;
  e.yaw = yaw;
  if (e === me && !REPLAY.on) { CAM.yaw = yaw; CAM.pitch = -.06; CAM.jump = 1; INPUT.jump = INPUT.dodge = false; }
}
function dreamPop(p, n = 40) { dreamDust(p, n, 6, { rad: .5 }); gloom(p, n * .4, 5); }
EV.dreamin = d => {
  const e = ents.get(d[0]), by = ents.get(d[1]), slot = clamp(d[2] | 0, 0, SCAPE_N - 1);
  if (!e || e.dead) return;
  const from = e.pos.clone(), p = v3(d[5], d[6], d[7]), c = scapeAt(slot), D = clamp(d[4], .1, 12), him = e === by;
  dreamPop(v3(from.x, from.y + 1, from.z));
  if (him) sfx('dreamfall', from, 1.4);
  e.dream = { by: d[1], slot, u: T + D, t0: T, back: from, yaw: e.yaw };
  e.st.dream = { u: T + D, v: 1, by: d[1], si: SPELLS.dreamscape.i };
  moveTo(e, p, Math.atan2(c.x - p.x, c.z - p.z));
  if (him && !REPLAY.on) {   // what is left behind: a tear that stands there until they wake
    const o = takeTear(.5, e.team), n = flatDir(facingOf(e)), t0 = T, at = v3(from.x, from.y + 1.35, from.z);
    addLive(o, D + 1, (k, dt) => { const left = e.dream ? 1 : 0, s = T - t0; o.userData.k = damp(o.userData.k ?? 1, left, 6, dt); setTear(o, at, _b.copy(camera.position).setY(at.y).sub(at).normalize(), .95, 1.5, Math.min(1, s * 4) * o.userData.k); if (left && Math.random() < dt * 14) P(at.x + rnd(-.5, .5), at.y + rnd(-1, 1), at.z + rnd(-.5, .5), 0, .5, 0, .9, .09, .02, 14, HERS, .9, { hdr: 2 }); }, () => { delete o.userData.k; giveTear(o); });
  }
  if (e === me && !REPLAY.on) {
    FX.darkU = 0; FX.dark = 0;
    FX.flashA = .5; FX.flashC.set('#d9b8ff'); FX.chroma = 1;
    sfx('dreamfall', null, 1.1);
    ui.banner(him ? 'Your nightmare' : 'The Dreamscape', him ? 'The twins are hunting. Keep them in here' : 'They are in the walls. Keep moving, or beat ' + (by ? by.name : 'him') + ' to wake', 2.6);
  }
  dreamPop(v3(p.x, p.y + 1, p.z), 26);
};
function wakeUp(e) {
  const q = e.dream;
  if (!q) return;
  e.dream = null;
  delete e.st.dream;
  if (e.dead) return;
  dreamPop(v3(e.pos.x, e.pos.y + 1, e.pos.z), 20);
  const p = q.back.clone();
  // the floor may have moved on or been blown away in the meantime
  let g = groundAt(p.x, p.z, p.y + 1.2, .1);
  if (g < -5 || g < p.y - 6) { const n = nearNode(p) || W.spawns[Math.min(1, e.team)][0]; p.set(n.x, n.y, n.z); g = n.y; }
  p.y = Math.max(g, -5);
  pushOut(p, PR, p.y + STEP, p.y + PH);
  moveTo(e, p, q.yaw);
  e.st.safe = { u: T + 1.2, v: 1 };          // a breath to find your feet. Attacking gives it up
  dreamPop(v3(p.x, p.y + 1, p.z), 30);
  if (e === me && !REPLAY.on) { FX.flashA = .35; FX.flashC.set('#fff0ff'); sfx('dreamwake', null, 1.1); ui.banner('', 'You wake up', 1.2); } else sfx('dreamwake', p, .9);
}
EV.dreamout = d => { SCAPE.on.delete(d[0]); for (const e of ents.values()) if (e.dream && e.dream.by === d[0]) wakeUp(e); };
{ const die = EV.die, spawn = EV.spawn;
  EV.die = d => { die(d); const u = ents.get(d[0]); if (u) u.dream = null; };
  EV.spawn = d => { const u = ents.get(d[0]); if (u) u.dream = null; spawn(d); }; }
ON_CLEAR.push(() => { SCAPE.on.clear(); for (const e of ents.values()) e.dream = null; });
function stepScape(dt) {
  stepScapeLook(dt);
  for (const e of ents.values()) {
    if (!e.dream) continue;
    e.st.dream = { u: e.dream.u, v: 1, by: e.dream.by, si: SPELLS.dreamscape.i };   // nothing cleanses it
    // no way out through somebody's door, and no way to be carried off
    if (e.local && !e.dead && !REPLAY.on) { const c = scapeAt(e.dream.slot); if (Math.hypot(e.pos.x - c.x, e.pos.z - c.z) > SCAPE_R + .4 || e.pos.y < -1 || e.pos.y > SCAPE_H) { e.pos.set(c.x, 0, c.z + 1.4); e.vel.set(0, 0, 0); e.buf.length = 0; } }
  }
  if (!isHost() || REPLAY.on || !MS || MS.ph !== 'fight') return;
  for (const [id, D] of [...SCAPE.on]) {
    const by = ents.get(id), left = D.ids.filter(i => { const u = ents.get(i); return u && !u.dead && u.dream && u.dream.by === id; });
    if (T < D.u && by && !by.dead && left.length) continue;
    const c = scapeAt(D.slot);
    for (const m of [...minions.values()]) if (Math.hypot(m.pos.x - c.x, m.pos.z - c.z) < SCAPE_R + 2) killMinion(m);   // what was called up in a dream stays there
    bcast('dreamout', [id]);
  }
}
EACH_FRAME.push(stepScape);

// ---- the wave itself: one tear as tall as a house, held open by a hand on each side
KIND.dreamscape = (c, o, dir) => {
  const { sp, e } = c, f = flatDir(dir), side = v3(-f.z, 0, f.x), from = e.pos.clone().addScaledVector(f, 1), wind = .3, info = { p: from.clone(), n: f.clone().negate(), w: .1, h: .1, dream: .5 }, met = new Set(), D = wind + sp.range / sp.speed + .4;
  if (inScape(e.pos) >= 0 && !DRY.on) { if (c.own) notUsed(c, 'You are already dreaming'); return; }
  let gone = 0, stop = 0, y = from.y;
  sfx('nightrise', from, 1.2, 1.5);
  FX.darkU = Math.max(FX.darkU || 0, T + D);
  reachIn(e.team, D, [info], ['lullArm', 'dreadArm'], (q, dt, L) => {
    const s = Math.max(0, q - wind), k = easeOut(ramp(q, 0, wind)) * (stop ? 1 - ramp(T - stop, 0, .25) : 1);
    info.p.copy(from).addScaledVector(f, gone).setY(y + sp.h / 2 - .2);
    info.w = sp.w / 2 * k * 1.5; info.h = sp.h / 2 * k * 1.12;
    L.forEach((l, i) => { const x = i ? -1 : 1, h = info.p.clone().addScaledVector(side, x * sp.w * .42 * k).addScaledVector(f, .4).add(v3(0, .3 + .3 * Math.sin(T * 9 + i), 0)), b = info.p.clone().addScaledVector(side, x * .5).addScaledVector(f, -.1); limbTo(l, b, h, f, v3(0, .7, 0), .7 * Math.max(.05, k), f.clone().addScaledVector(side, x * .3), side.clone().multiplyScalar(x)).fingers(.45, .5); });
    if (!stop && s > 0) for (let i = 0; i < (Q ? 3 : 1); i++) { const a = rnd(-1, 1) * sp.w * .5, p = info.p.clone().addScaledVector(side, a); P(p.x, y + rnd(.1, sp.h), p.z, f.x * 6 + rnd(-1, 1), rnd(-.5, 1.5), f.z * 6 + rnd(-1, 1), rnd(.4, .9), .16, .02, 14, i % 2 ? HERS : HIS, 1, { hdr: 2.6, drag: 2 }); }
  });
  const t0 = T;
  zones.push({ c, custom: true, step(dt) {
    if (T - t0 < wind) return true;
    const was = gone, a = from.clone().addScaledVector(f, was).setY(y + 1.7);
    gone = Math.min(sp.range, was + sp.speed * dt);
    const b = from.clone().addScaledVector(f, gone).setY(y + 1.7), g = groundAt(b.x, b.z, y + 1.6, .1);
    if (g > -5 && Math.abs(g - y) < 1.7) y = g;
    // it rolls over anything low, and breaks on a wall
    if (ray(a, b, .2) < 1 || gone >= sp.range) { stop = T; dreamDust(b, 40, 9); shock(v3(b.x, y, b.z), 4, '#cfa8ff', .5); }
    if (c.own && landed(c)) for (const u of [...foes(e.team)]) {
      if (met.has(u) || met.size >= SCAPE_MOST) continue;
      const x = u.pos.x - from.x, z = u.pos.z - from.z, L = x * f.x + z * f.z, S = Math.abs(x * side.x + z * side.z);
      if (L < was - 1.2 || L > gone + .5 || S > sp.w / 2 + (u.r || PR) || u.pos.y > y + sp.h || u.pos.y < y - 2 || !los(v3(from.x, from.y + 1.5, from.z), midOf(u))) continue;
      if (body(u)) met.add(u);
      ctxHurt(c, u, sp.dmg, { st: ['dream', sp.dur, 1] });
    }
    return !stop;
  } });
};

// ---- computer wizards in there have no map to walk by: they go straight for whoever is nearest, and round what is in the way
function scapeBot(e, mx, mz) {
  if (!e.dream) return null;
  let b = null, bd = 99;
  for (const u of foes(e.team)) { const d = u.pos.distanceTo(e.pos); if (d < bd) { bd = d; b = u; } }
  if (!b) return null;
  if (bd < 9 && los(eye(e), eye(b)) && Math.hypot(mx, mz) > .1) return null;   // fighting as usual
  const x = (b.pos.x - e.pos.x) / (bd || 1), z = (b.pos.z - e.pos.z) / (bd || 1), s = e.id % 2 ? 1 : -1, stuck = !los(v3(e.pos.x, e.pos.y + .7, e.pos.z), v3(b.pos.x, b.pos.y + .7, b.pos.z)), k = stuck ? .95 : .25;
  return [x * (1 - k * .5) - z * k * s, z * (1 - k * .5) + x * k * s];
}
