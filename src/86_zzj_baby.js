// ============================================================ SECOND CHILDHOOD: the Chronomancer's skill shot winds somebody back to a baby for a moment
// st.baby. A baby cannot cast, punch, jump or dash. All it can do is roll, and it rolls wherever its owner steers it.
// The big ultimate forms and the turret rig are too much to wind back. The rules for who can be turned are in newRules
const BABY_REST = 4;      // seconds after growing up before the same wizard can be turned again
const BABY_SPEED = .62;   // how fast it rolls, beside a walk
const BABY_R = .4;        // the radius it rolls on
const changed = u => !!(has(u, 'baby') || has(u, 'puzzled'));   // not themselves for a moment: no casting, jumping or dashing
const isBaby = u => !!has(u, 'baby');
const tooBig = u => moonstruck(u) || totemOn(u) || !!has(u, 'loom') || !!u.rig;

// ---- the baby: a round body in the team's colour, a nappy, a dummy, and the hat, which still fits
const babyMat = () => lkMat('babyM', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, emissive: '#5a3a30', emissiveIntensity: .18 }));
const ballAt = (r, sx, sy, sz, x, y, z, col) => cut(new THREE.SphereGeometry(r, 18, 14).scale(sx, sy, sz).translate(x, y, z), col);
const babyGeo = col => carved('Baby' + col, () => {
  const skin = '#ffc9a4', limb = (x0, y0, z0, x1, y1, z1, r, c) => { const a = v3(x0, y0, z0), d = v3(x1, y1, z1).sub(a), L = d.length(); return cut(new THREE.CapsuleGeometry(r, L, 4, 10).translate(0, L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UPV0, d.normalize())).translate(x0, y0, z0), c); };
  return [
    ballAt(.25, 1, 1.02, .95, 0, -.12, 0, col), ballAt(.255, 1.06, .7, 1.04, 0, -.22, 0, '#ffffff'), ballAt(.03, 1, 1, .5, 0, -.15, .245, '#f0a92c'),
    ballAt(.29, 1.05, 1, 1, 0, .25, .02, skin), ...both(s => ballAt(.062, .6, 1, .8, s * .3, .23, 0, skin)),
    ...both(s => ballAt(.05, .85, 1.15, .5, s * .11, .27, .275, '#1c1420')), ...both(s => ballAt(.017, 1, 1, .6, s * .11 + .015, .295, .3, '#ffffff')),
    ...both(s => ballAt(.05, 1.1, .7, .4, s * .19, .185, .235, '#ff8f8f')), ...both(s => limb(s * .15, .375, .25, s * .07, .36, .275, .011, '#8a5a34')),
    cut(new THREE.CylinderGeometry(.075, .075, .025, 18).rotateX(Math.PI / 2).translate(0, .15, .305), '#8ff0d8'), cut(new THREE.TorusGeometry(.045, .012, 8, 18).translate(0, .15, .335), '#ffcf5a'),
    ...both(s => limb(s * .2, -.03, .05, s * .3, -.14, .2, .06, col)), ...both(s => ballAt(.066, 1, 1, 1, s * .315, -.16, .225, skin)),
    ...both(s => limb(s * .13, -.28, .1, s * .19, -.31, .3, .078, col)), ...both(s => ballAt(.08, .9, 1.15, .75, s * .2, -.28, .37, skin)),
    cut(new THREE.CylinderGeometry(.25, .27, .025, 22).translate(0, .47, 0), col), cut(new THREE.ConeGeometry(.17, .36, 18).translate(0, .65, -.01), col), cut(new THREE.CylinderGeometry(.168, .178, .05, 18).translate(0, .5, 0), '#ffcf5a'), ballAt(.04, 1, 1, 1, 0, .84, -.01, '#ffcf5a')
  ];
});
function makeBaby(col) {
  const g = new THREE.Group(), o = new THREE.Mesh(babyGeo(col), babyMat());
  o.castShadow = true;
  g.add(o);
  return g;
}

// ---- the moment it takes hold, and the moment it wears off
function babyPuff(u) {
  const p = v3(u.pos.x, u.pos.y + .7, u.pos.z);
  burst(p, 14, { spd: [2, 6], life: [.2, .45], s0: .25, s1: .6, tile: 2, c: [.75, 1, .92], c2: [1, .9, .65], a: .4, add: .1, drag: 3 });
  burst(p, 20, { spd: [2, 7], life: [.4, .8], s0: .09, s1: .02, tile: 14, c: EL.time.l, c2: EL.time.l2, hdr: 3 });
  flash(p, TIMEC, 14, .2, 7);
  if (u === me) CAM.jump = 1;
}
function babied(u) {
  u.leap = null;
  u.babyQ = null;
  u.babyRest = u.st.baby.u + BABY_REST;
  clockFace(v3(u.pos.x, u.pos.y + .08, u.pos.z), 1.5, .8, -3, null, 1.3);
  sands(u.pos, .8, 16, 3);
  haWord(u, 'WAAAH!', '#8ff0d8', '#1c5a50');
  sfx('rewound', u.pos, 1);
  sfx('babycry', u.pos, 1.1);
}

const _babyQ = new THREE.Quaternion(), _babyX = v3();
// every frame, for every wizard. The grown-up is hidden and the baby drawn in its place
function stepBaby(e, dt) {
  const m = e.model, on = isBaby(e);
  if (on && tooBig(e)) { delete e.st.baby; return; }
  if (!on) {
    if (!m.babyOn) return;
    m.babyOn = false;
    m.baby.visible = false;
    for (const o of m.babyHid) o.visible = true;
    m.babyHid.clear();
    babyPuff(e);
    sfx('grownup', e.pos, .9);
    return;
  }
  if (!m.babyOn) {
    m.babyOn = true;
    m.babyHid = new Set();
    if (!m.baby) { m.baby = makeBaby(TEAMS[e.team].col); m.root.add(m.baby); }
    m.babyT = T;
    e.babyQ = new THREE.Quaternion().setFromAxisAngle(UPV0, e.yaw);
    babyPuff(e);
  }
  for (const o of m.root.children) if (o.visible && o !== m.baby && o !== m.shield && o !== m.iceB) { m.babyHid.add(o); o.visible = false; }
  if (e.hands) e.hands.L.forEach(h => { h.g.visible = false; });
  const x = e.vel.x || 0, z = e.vel.z || 0, V = Math.hypot(x, z), b = m.baby, pop = Math.min(1, (T - m.babyT) * 7), left = e.st.baby.u - T;
  if (V > .7) e.babyQ.premultiply(_babyQ.setFromAxisAngle(_babyX.set(z / V, 0, -x / V), V * dt / BABY_R));   // head over heels, the way it is going
  else e.babyQ.slerp(_babyQ.setFromAxisAngle(UPV0, e.yaw), 1 - Math.exp(-9 * dt));                          // sits up again when it stops
  b.visible = true;
  b.scale.setScalar(pop * (1 + (1 - pop) * .5) * (left < .25 ? 1 + (.25 - left) * 2.4 : 1) + .001);
  b.position.set(0, BABY_R + .02 + (V > .7 ? Math.abs(Math.sin(T * 9)) * .06 : 0), 0);
  b.quaternion.copy(m.root.quaternion).invert().multiply(e.babyQ);
  if (V <= .7) b.rotateZ(Math.sin(T * 11) * .09);
  // tears, or dust
  if (V <= .7 && Math.random() < dt * 26) { const s = Math.random() < .5 ? 1 : -1, c = Math.cos(e.yaw), n = Math.sin(e.yaw); P(e.pos.x + c * s * .13 + n * .28, e.pos.y + .7, e.pos.z - n * s * .13 + c * .28, c * s * 1.6, 1.6, -n * s * 1.6, .5, .06, .03, 14, [.4, .8, 1], 1, { hdr: 1.6, add: .4, grav: 9 }); }
  else if (V > 3 && Math.random() < dt * 20) P(e.pos.x + rnd(-.2, .2), e.pos.y + .08, e.pos.z + rnd(-.2, .2), 0, rnd(.3, .9), 0, .5, .2, .6, 2, [.5, .42, .32], .35, { add: 0 });
}
HIT_SEEN.childhood = u => { if (u.minion) return; sands(u.pos, .5, 6, 1); };

// ---- what flies: a brass rattle with the numbers of a clock on it
LOOK.rattle = () => {
  const geo = carved('Rattle', () => [cut(new THREE.SphereGeometry(.22, 18, 14), '#ffcf6a'), cut(new THREE.TorusGeometry(.225, .03, 8, 26), '#8ff0d8'), cut(new THREE.TorusGeometry(.225, .03, 8, 26).rotateY(Math.PI / 2), '#8ff0d8'),
    ...[...Array(8)].map((_, i) => cut(new THREE.SphereGeometry(.028, 8, 6).translate(Math.cos(i * .785 + .39) * .2, Math.sin(i * .785 + .39) * .2, .09), '#ffffff')),
    cut(new THREE.CylinderGeometry(.032, .032, .34, 10).translate(0, -.36, 0), '#fff3d6'), cut(new THREE.TorusGeometry(.09, .028, 8, 20).translate(0, -.6, 0), '#ff9fb4')]);
  return inGroup([13, 0, 0], new THREE.Mesh(geo, lkMat('rattleM', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .35, metalness: .25, emissive: '#7a5a20', emissiveIntensity: .7 }))));
};
CAST_FX.childhood = c => { sfx('rattle', c.e.pos, 1); };
addLayers({
  rattle: [0, .05, .1, .16, .21].map((a, i) => ['n', .035, 'highpass', 5200 - i * 300, 3800, 1.5, .8, a]),
  babycry: [[0, .3], [.42, .34]].flatMap(([a, d]) => [['o', d, 'sawtooth', 620, 470, 0, .22, a], ['o', d, 'triangle', 930, 700, 0, .5, a], ['n', d * .8, 'bandpass', 1500, 1100, 3, .18, a]]),
  rewound: [['o', .3, 'triangle', 1400, 300, 0, .5], ['n', .25, 'bandpass', 3200, 600, 2, .5], ['o', .22, 'sine', 300, 720, 0, .5, .12]],
  grownup: [['o', .16, 'sine', 240, 620, 0, .8], ['n', .08, 'bandpass', 900, 2200, 1.6, .6, .04]]
}, { rattle: -16, babycry: -17, rewound: -16, grownup: -18 });
