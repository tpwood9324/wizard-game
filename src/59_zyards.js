// ============================================================ WHAT STANDS AROUND THE RANGE: the cover row, the sparring ring and the time trial course

// ---- the cover row. Five dummies, each behind a different piece of cover, on a curve around one spot at the end of the firing line.
// From that spot every wall is square on, so it is plain what a spell does: goes over, goes around, comes down on top, or is stopped
const COVER_SPOT = { x: -18, z: 18, r: 23 };
const COVERS = [
  { name: 'Low cover', big: 'LOW', small: 'chest and up shows', deg: -36, w: 2.6, h: .85 },
  { name: 'Medium cover', big: 'MEDIUM', small: 'only the head shows', deg: -27, w: 2.6, h: 1.45 },
  { name: 'High cover', big: 'HIGH', small: 'nothing shows', deg: -18, w: 2.8, h: 3.2 },
  { name: 'Pillar', big: 'PILLAR', small: 'open on both sides', deg: -9, w: 1.1, h: 3.2 },
  { name: 'Under a roof', big: 'ROOFED', small: 'covered from the sky', deg: 0, w: 2.6, h: 1.45, roof: 1 }
];
// a point next to a piece of cover. side: to its right, back: behind it, away from the spot
function coverPoint(c, side, back) {
  const a = c.deg * Math.PI / 180, R = COVER_SPOT.r + back;
  return [COVER_SPOT.x + Math.sin(a) * R + Math.cos(a) * side, COVER_SPOT.z - Math.cos(a) * R + Math.sin(a) * side];
}
for (const c of COVERS) {
  const [x, z] = coverPoint(c, 0, 1.25);
  RANGE_DUMMIES.push({ name: c.name, at: [x, 0, z] });
}
function coverRow(K) {
  K.put('glow', new THREE.TorusGeometry(1.1, .07, 6, 48).rotateX(Math.PI / 2).scale(1, .5, 1), COVER_SPOT.x, .03, COVER_SPOT.z);
  for (const c of COVERS) {
    const yaw = -c.deg * Math.PI / 180, [x, z] = coverPoint(c, 0, 0);
    K.box(x, 0, z, c.w, c.h, .7, yaw, c.h > 2 ? 'block' : 'marble');
    if (c.roof) {
      for (const s of [-1, 1]) {
        const [fx, fz] = coverPoint(c, s * 1.45, 0), [bx, bz] = coverPoint(c, s * 1.45, 2.6);
        K.box(fx, 0, fz, .22, 2.9, .22, yaw, 'wood');
        K.box(bx, 0, bz, .22, 2.9, .22, yaw, 'wood');
      }
      const [rx, rz] = coverPoint(c, 0, 1.3);
      K.box(rx, 2.9, rz, 3.3, .3, 3.4, yaw, 'plank');
    }
    // its name, up on a post behind it where the cover cannot hide it. Nothing on the sign stops a spell
    const [px, pz] = coverPoint(c, 0, 3.6), [sx, sz] = coverPoint(c, 0, 3.5);
    K.box(px, 0, pz, .14, 4.9, .14, yaw, 'wood', { ghost: 1 });
    K.box(px, 3.9, pz, 2.5, 1.2, .1, yaw, 'plank', { ghost: 1 });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 1.06), new THREE.MeshStandardMaterial({ map: signTex(c.big, c.small), roughness: .8 }));
    face.position.set(sx, 4.5, sz);
    face.rotation.y = yaw;
    W.root.add(face);
  }
}
function signTex(big, small) {
  return cvTex(512, 230, (g, w, h) => {
    g.fillStyle = '#2b1a12'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e2b45a'; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24);
    g.textAlign = 'center'; g.fillStyle = '#ffe9bf';
    g.font = '800 104px sans-serif'; g.fillText(big, w / 2, 122, w - 60);
    g.font = '700 46px sans-serif'; g.fillStyle = '#e2b45a'; g.fillText(small, w / 2, 188, w - 60);
  });
}

// ---- a button of the control board on a stand of its own. yaw: which way it faces
function buttonStand(K, x, z, yaw, id) {
  const c = Math.cos(yaw), s = Math.sin(yaw), tex = rangeFace(id);
  for (const q of [-1.75, 1.75]) K.box(x + c * q, 0, z - s * q, .2, 3.2, .2, yaw, 'wood');
  K.box(x, 1, z, 3.4, 2.15, .12, yaw, 'plank', { ghost: 1 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.96), new THREE.MeshStandardMaterial({ map: tex, roughness: .8, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .35 }));
  m.position.set(x + s * .09, 2.07, z + c * .09);
  m.rotation.y = yaw;
  W.root.add(m);
  RANGE_BTNS.push({ id, m });
}

// ---- the sparring ring: a round island to the east, over a bridge
const SPAR_RING = { x: 56, z: 0, r: 16, gate: 39 };   // gate: walk back past this x and the fight is off
function sparYard(K) {
  const S = side(K, 1), { x, z, r } = SPAR_RING;
  S.span(35.9, 0, x - r + .3, 0, 0, 5);
  S.isle(x, z, r, 13);
  K.cyl(x, 0, z, 3.2, .06, 'marble', { ghost: 1 });
  for (const q of [6, 11.5]) K.put('glow', new THREE.TorusGeometry(q, .06, 6, 90).rotateX(Math.PI / 2).scale(1, .5, 1), x, .02, z);
  // a low wall all round, with a gap for the bridge
  const n = 24, wide = 2 * Math.PI * (r - .6) / n + .15;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, px = Math.sin(a) * (r - .6), pz = Math.cos(a) * (r - .6);
    if (px < -(r - 2)) continue;
    K.box(x + px, 0, z + pz, wide, 1.1, .8, a, 'block');
    if (i % 4 === 2) K.brazier(x + px * .93, 0, z + pz * .93, 1);
  }
  // cover inside it, the same for both corners: two pillars, two low walls, two tall ones
  for (const m of [-1, 1]) {
    K.column(x + m * 4.6, 0, z + m * 5.6, 4.6, false);
    K.box(x - m * 5, 0, z + m * 5.4, 3.4, 1.2, .9, m * .7, 'marble');
    K.box(x + m * .5, 0, z + m * 9.6, 3.6, 2.6, .9, 0, 'block');
    K.banner(x + m * 6, 6.2, z - m * (r + .4), m > 0 ? 0 : Math.PI, m > 0 ? 0 : 1, 5);
    K.box(x + m * 6, 0, z - m * (r - .6), .3, 6.4, .3, 0, 'wood');
  }
  K.pack(x, 0, z);
  buttonStand(K, 31.6, 5.4, -Math.PI / 2 - .35, 'spar');
}

// ---- the time trial: up one lane, through the hall at the end, and back down the other. Five parts, with a door after each
const COURSE = { line: -46.6, gate: -40.6, wall: 5 };   // line: the start and the finish. gate: walk back past this x and the run is off
// doors, in the order they open. x, and which lane: 1 on the way out, -1 on the way back
const COURSE_DOORS = [[-58, 1], [-72, 1], [-72, -1], [-58, -1], [-47.4, -1]];
let DOORWAYS = [];   // { col: its collider, m: its mesh, open, k: how far open it is }
// the targets of each part. at: where it stands. slide: it moves along x or z by this much each way, once every per seconds
const COURSE_TARGETS = [
  [{ at: [-51, 0, 9.6] }, { at: [-54.6, 0, 3] }, { at: [-56.4, 0, 10.8] }],
  [{ at: [-64.6, 0, 3.4] }, { at: [-67, 1.4, 10.6] }, { at: [-70, 0, 6.4], slide: { z: 3.6, per: 3.2 } }],
  [{ at: [-79.6, 0, 9.4] }, { at: [-74.4, 0, 0] }, { at: [-80, 0, 0], slide: { z: 5, per: 3.6 } }, { at: [-79.6, 0, -9.4] }],
  [{ at: [-67.4, 0, -3] }, { at: [-60.4, 1.4, -10.6] }, { at: [-59.6, 0, -5], slide: { z: 2.6, per: 2.6 } }],
  [{ at: [-55.4, 0, -2.4] }, { at: [-54, 0, -11] }, { at: [-51.6, 0, -6.6], slide: { z: 4, per: 3 } }, { at: [-49, 0, -10.8] }]
];
function trialYard(K) {
  const S = side(K, 1), H = COURSE.wall;
  S.span(-35.9, 0, -41.3, 0, 0, 5);
  // the floor, with a gap to jump on the way back
  K.box(-61.5, -3, 6.5, 41, 3, 13, 0, 'stone');
  K.box(-74.2, -3, -6.5, 15.6, 3, 13, 0, 'stone');
  K.box(-52.2, -3, -6.5, 22.4, 3, 13, 0, 'stone');
  for (const x of [-66.6, -63.2]) K.box(x, 0, -6.5, .3, .04, 12.4, 0, 'glow', { ghost: 1 });
  // walls: around the outside, down the middle, and beside each door
  K.box(-64, 0, 12.7, 36, H, .6, 0, 'block');
  K.box(-64, 0, -12.7, 36, H, .6, 0, 'block');
  K.box(-81.7, 0, 0, .6, H, 26, 0, 'block');
  K.box(-59.4, 0, 0, 25.6, H, .7, 0, 'block');
  DOORWAYS = [];
  // iron plates with a warning stripe. Nothing like a target, so nobody wastes a shot on them
  const doorTex = cvTex(550, 380, (g, w, h) => {
    g.fillStyle = '#2a2326'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4c4044'; g.lineWidth = 8;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); }
    g.fillStyle = '#e2b45a'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14);
    g.save(); g.beginPath(); g.rect(0, h * .36, w, h * .28); g.clip(); g.fillStyle = '#c8321f'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#1a1214'; g.lineWidth = 34; for (let x = -h; x < w + h; x += 90) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke(); } g.restore();
  });
  for (const [x, lane] of COURSE_DOORS) {
    for (const s of [2, 10.75]) K.box(x, 0, lane * s, .6, H, 3.3, 0, 'block');
    K.box(x, H - 1.2, lane * 6.4, .6, 1.2, 5.5, 0, 'marble');
    const m = new THREE.Mesh(new THREE.BoxGeometry(.35, H - 1.2, 5.5), new THREE.MeshStandardMaterial({ map: doorTex, emissive: '#ffffff', emissiveMap: doorTex, emissiveIntensity: .25, roughness: .6 })), col = boxCol(x, -40, lane * 6.4, .4, H - 1.2, 5.5);
    m.position.set(x, 0, lane * 6.4);
    W.root.add(m);
    W.cols.push(col);   // it starts out of the way, so its shadow is not painted on the floor. trialReset shuts it
    DOORWAYS.push({ col, m, open: true, k: 1 });
  }
  // things in the way
  K.box(-52.6, 0, 6.2, 2.6, 1.25, .8, Math.PI / 2, 'marble');
  K.box(-63, 0, 4, .8, 2.7, 4.6, 0, 'block');
  K.box(-67, 0, 10.6, 3.4, 1.4, 3, 0, 'plank');
  K.column(-77, 0, 5.2, 4.4, false);
  K.column(-77, 0, -5.2, 4.4, false);
  K.box(-60.4, 0, -10.6, 3, 1.4, 3, 0, 'plank');
  K.box(-53.4, 0, -3.4, .8, 2.7, 3.6, 0, 'block');
  K.box(-50.6, 0, -9.6, .8, 1.25, 3, 0, 'marble');
  for (const [x, z] of [[-80, 11.4], [-80, -11.4], [-73.4, 11.4], [-59.4, 1.2]]) K.brazier(x, 0, z, .9);
  // the start and the finish
  for (const [lane, big, small] of [[1, 'START', 'cross the line to begin'], [-1, 'FINISH', 'through here to stop the clock']]) {
    K.box(COURSE.line, 0, lane * 6.4, .3, .05, 11.6, 0, 'glow', { ghost: 1 });
    if (lane > 0) for (const s of [1.4, 11.6]) K.box(COURSE.line, 0, s, .3, 5.2, .3, 0, 'wood');
    K.box(COURSE.line + .1, 4, lane * 6.5, .16, 1.4, lane > 0 ? 10.4 : 3.4, 0, 'plank', { ghost: 1 });
    const o = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.36), new THREE.MeshStandardMaterial({ map: signTex(big, small), roughness: .8 }));
    o.position.set(COURSE.line + .22, 4.7, lane * 6.5);
    o.rotation.y = Math.PI / 2;
    W.root.add(o);
  }
  // the board of best times, on the end of the middle wall
  K.box(-46.3, 0, 0, .3, 4.4, 3.9, 0, 'wood');
  const board = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4), new THREE.MeshStandardMaterial({ roughness: .8, emissive: '#ffffff', emissiveIntensity: .3 }));
  board.position.set(-46.12, 2.25, 0);
  board.rotation.y = Math.PI / 2;
  W.root.add(board);
  TRIAL_BOARD.m = board;
  drawTrialBoard();
  buttonStand(K, -31.6, 5.4, Math.PI / 2 + .35, 'trial');
}
const TRIAL_BOARD = { m: null };
