// ============================================================ THE SHOOTING RANGE'S OWN ARENA. Never offered for a match: hidden keeps it off every list
MAPS.range = { name: 'The Proving Yard', hidden: true, ext: 78, song: ['coliseum', 2, .94], sky: { top: '#2f6aa8', mid: '#a8c8d8', low: '#ffe8c0', sun: '#fff0cc', sunI: 4.8, dir: [.45, .62, .5], amb: 1, fog: '#c8ccc0', cloud: '#ffffff', cloudD: '#98a8b8', stars: 0 }, stone: '#cdbfa4', block: '#b8a88c', rock: '#8c8070', marble: '#efe6d2', metal: '#d9ab58', snow: 0, moss: '#6a8a3c', glow: '#ffb84a', exp: .9, weather: 'motes', island: false };

const RANGE_LINE = 18;   // z of the firing line. Distances on the signs are measured from here

// Every dummy. at: where it stands. walk: how it moves, or nothing if it stands still
//   line: back and forth between two points. ring: around a circle. hop: jumps on the spot
const RANGE_DUMMIES = [
  { name: '10 metres', at: [-11, 0, 8] },
  { name: '20 metres', at: [-11, 0, -2] },
  { name: '30 metres', at: [-11, 0, -12] },
  { name: 'Cluster', at: [22.6, 0, 3] },
  { name: 'Cluster', at: [20.8, 0, 1] },
  { name: 'Cluster', at: [24, 0, .4] },
  { name: 'Strafer', at: [3, 0, 6], walk: { kind: 'line', to: [13, 0, 6], speed: 3.4 } },
  { name: 'Sprinter', at: [0, 0, -5], walk: { kind: 'line', to: [25, 0, -5], speed: 6.6 } },
  { name: 'Circler', at: [17, 0, -11.5], walk: { kind: 'ring', mid: [17, 0, -16], r: 4.5, speed: 4.5 } },
  { name: 'Hopper', at: [2, 0, -14], walk: { kind: 'hop', every: 1.4 } },
  { name: 'Rampart', at: [-9, 3.2, -27], walk: { kind: 'line', to: [9, 3.2, -27], speed: 3 } },
  // on your side, and never quite well, to try healing and armour on
  { name: 'Hurt friend', at: [-6, 0, 5], friend: 1 },
  { name: 'Friend on patrol', at: [-7, 0, -8], walk: { kind: 'line', to: [-1, 0, -8], speed: 2.6 }, friend: 1 }
];

// a wooden sign on a post, facing the firing line
function rangeSign(K, x, z, big, small) {
  K.box(x, 0, z, .16, 1.5, .16, 0, 'wood');
  K.box(x, 1.25, z, 2.3, 1.1, .12, 0, 'plank');
  const tex = cvTex(512, 230, (g, w, h) => {
    g.fillStyle = '#2b1a12'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e2b45a'; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24);
    g.textAlign = 'center'; g.fillStyle = '#ffe9bf';
    g.font = '800 104px sans-serif'; g.fillText(big, w / 2, 122);
    g.font = '700 46px sans-serif'; g.fillStyle = '#e2b45a'; g.fillText(small, w / 2, 188);
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .94), new THREE.MeshStandardMaterial({ map: tex, roughness: .8 }));
  face.position.set(x, 1.8, z + .07);
  W.root.add(face);
}

// ---- the big control board, hung over the firing line. Aim at a button and fire. It has the same buttons on both sides
// RANGE_BTNS: the buttons on it now. { id, m: the mesh, free: the two pictures of the unlimited button }
const RANGE_BOARD = { z: 17, y: 5, w: 17.6, h: 3.6 };
let RANGE_BTNS = [];

function drawRangeButton(g, w, h, o) {
  g.fillStyle = o.bg;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = o.edge;
  g.lineWidth = 20;
  g.strokeRect(14, 14, w - 28, h - 28);
  g.textAlign = 'center';
  g.fillStyle = '#ffffff';
  g.font = '800 78px sans-serif';
  g.fillText(o.top, w / 2, 148, w - 80);
  g.fillStyle = o.edge;
  g.font = '800 112px sans-serif';
  g.fillText(o.big, w / 2, 278, w - 80);
  g.fillStyle = '#ffffff';
  g.font = '700 44px sans-serif';
  g.fillText(o.small, w / 2, 372, w - 80);
}
const RANGE_FACES = {
  look: { top: 'CHANGE', big: 'APPEARANCE', small: 'Outfits, hats, faces, colours', bg: '#3a1546', edge: '#ff9df0' },
  char: { top: 'CHANGE', big: 'CHARACTER', small: 'Class and spells', bg: '#12305c', edge: '#8fd0ff' },
  spar: { top: 'SPARRING', big: 'RING', small: 'Fight a wizard you choose', bg: '#5a1220', edge: '#ff8f8f' },
  trial: { top: 'TIME', big: 'TRIAL', small: 'Targets against the clock', bg: '#4a3a08', edge: '#ffd84a' },
  on: { top: 'ABILITIES', big: 'UNLIMITED', small: 'No waiting. Fire to turn off', bg: '#0f4a24', edge: '#7dff9c' },
  off: { top: 'ABILITIES', big: 'NORMAL', small: 'Cooldowns on. Fire for unlimited', bg: '#5a2412', edge: '#ffb27a' }
};
const rangeFace = k => cvTex(720, 440, (g, w, h) => drawRangeButton(g, w, h, RANGE_FACES[k]));

function rangeBoard(K) {
  const B = RANGE_BOARD;
  for (const s of [-1, 1]) K.box(s * (B.w / 2 + .3), 0, B.z, .5, B.y + B.h + .3, .5, 0, 'wood');
  K.box(0, B.y, B.z, B.w, B.h, .2, 0, 'plank', { ghost: 1 });   // ghost: shots and spells pass through the board
  const add = (tex, x, y, w, h, side) => {
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: .8, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .35 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x * side, y, B.z + .13 * side);
    if (side < 0) m.rotation.y = Math.PI;
    W.root.add(m);
    return m;
  };
  const title = cvTex(1720, 130, (g, w, h) => {
    g.fillStyle = '#1c100a';
    g.fillRect(0, 0, w, h);
    g.textBaseline = 'middle';
    g.fillStyle = '#ffe9bf';
    g.font = '800 92px sans-serif';
    g.fillText('RANGE CONTROLS', 40, h / 2 + 6);
    g.textAlign = 'right';
    g.fillStyle = '#e2b45a';
    g.font = '700 62px sans-serif';
    g.fillText('Aim at a button and fire', w - 40, h / 2 + 6);
  });
  const free = { on: rangeFace('on'), off: rangeFace('off') };
  const tex = { char: rangeFace('char'), look: rangeFace('look'), free: free.on, spar: rangeFace('spar'), trial: rangeFace('trial') };
  RANGE_BTNS = [];
  for (const side of [1, -1]) {
    add(title, 0, B.y + B.h - .6, 13.5, 1.02, side);
    ['char', 'look', 'free', 'spar', 'trial'].forEach((id, i) => {
      const m = add(tex[id], (i - 2) * 3.45, B.y + 1.2, 3.3, 2.02, side);
      RANGE_BTNS.push({ id, m, free });
    });
  }
}

ARENAS.range = K => {
  W.fallR = 84;
  W.pv = v3(0, 0, 14);
  const S = side(K, 1);
  S.isle(0, 0, 36, 20);

  // where you start. Both teams are given the same spawns, so the no-traps rule covers this platform and nothing out on the range
  S.home(28, 0, { w: 20, d: 7 });
  W.spawns[0] = [v3(0, 1.2, 25.6)];   // the middle of its front edge, with a clear view of everything
  W.spawns[1] = W.spawns[0];
  W.bases[1] = W.bases[0];
  K.pack(-16, 0, 20);
  K.pack(16, 0, 20);

  // the firing line, and a stripe with a sign every ten metres
  K.box(0, 0, RANGE_LINE, 33, .05, .3, 0, 'glow', { ghost: 1 });
  for (const d of [10, 20, 30, 40]) {
    const z = RANGE_LINE - d;
    K.box(0, 0, z, d === 40 ? 40 : 54, .04, .14, 0, 'marble', { ghost: 1 });
    rangeSign(K, -15, z, d + ' m', d < 20 ? 'close' : d < 40 ? 'middle' : 'far');
  }

  rangeBoard(K);

  coverRow(K);
  sparYard(K);
  trialYard(K);

  // the rampart at the far end, with steps up one side
  K.box(0, 0, -27, 22, 3.2, 3.4, 0, 'block');
  K.box(0, 2.95, -27, 22.3, .22, 3.7, 0, 'marble', { ghost: 1 });
  K.stairs(15.8, 0, -27, -Math.PI / 2, 3, 8, .6);

  // the rails the moving dummies follow
  for (const q of RANGE_DUMMIES) {
    if (!q.walk) continue;
    const [x, y, z] = q.at;
    if (q.walk.kind === 'line') K.box((x + q.walk.to[0]) / 2, y, z, q.walk.to[0] - x + 1, .05, .18, 0, 'metal', { ghost: 1 });
    if (q.walk.kind === 'ring') K.put('metal', new THREE.TorusGeometry(q.walk.r, .07, 6, 64).rotateX(Math.PI / 2).scale(1, .5, 1), q.walk.mid[0], .01, q.walk.mid[2]);
  }

  // a wall around the edge, so nobody backs off it by accident. It opens for the two bridges
  for (let i = 0; i < 40; i++) {
    if (i === 10 || i === 30) continue;
    const a = i / 40 * Math.PI * 2;
    K.box(Math.sin(a) * 35, 0, Math.cos(a) * 35, 5.6, 1.2, .8, a, 'block');
    if (i % 5 === 0) K.column(Math.sin(a) * 34, 0, Math.cos(a) * 34, 4.6, i % 2 === 1);
  }
  for (const [x, z, yaw] of [[27, 12, .3], [28.6, 9.6, 1.1], [-27, 13, -.4], [-29, -12, .2], [27, -17, .8]]) K.box(x, 0, z, 1.5, 1.2, 1.5, yaw, 'plank');
  for (const [x, z] of [[-24, 16.5], [18, 14], [-26, -16], [29, -4]]) K.brazier(x, 0, z, 1);
};
