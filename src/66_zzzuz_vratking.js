// ============================================================ THE RAT KING: the Swarmcaller's summon. One enormous rat, and every hair of it is another rat
// A dark body underneath gives it its shape. Over that, one mesh of ordinary rats clings to it and keeps crawling, so that it never sits still
const KING_UP = 1.1;      // seconds until it has pulled itself together
const KING_RATS = 120;
// the parts the rats cling to: [bone, middle, half width, half height, half length, share of the rats]. A bone is what moves it: 0 body, 1 head, 2 to 5 legs
const KING_FORM = [
  [0, [0, 1.75, -.85], [1.02, 1.02, 1.25], .36], [0, [0, 1.85, .55], [.8, .82, .95], .24], [1, [0, .1, .45], [.52, .5, .72], .17],
  [2, [0, -.45, 0], [.27, .62, .3], .05], [3, [0, -.45, 0], [.27, .62, .3], .05], [4, [0, -.5, 0], [.4, .68, .48], .065], [5, [0, -.5, 0], [.4, .68, .48], .065]
];
const KING_LEGS = [[-.68, 1.2, .95], [.68, 1.2, .95], [-.85, 1.25, -1.15], [.85, 1.25, -1.15]];
const kingFur = () => lkMat('swKf', () => new THREE.MeshStandardMaterial({ color: '#2b1f19', roughness: .95 }));
const kingSkin = () => lkMat('swKs', () => new THREE.MeshStandardMaterial({ color: '#a9807a', roughness: .5, emissive: '#3a1c18', emissiveIntensity: .35 }));
const kingGold = () => lkMat('swKg', () => new THREE.MeshStandardMaterial({ color: '#e8b64c', roughness: .28, metalness: .9, emissive: '#ffb940', emissiveIntensity: .25 }));
const kingEye = () => lkMat('swKe', () => gm('#ff3a1a', 5));
const kingClaw = () => lkMat('swKc', () => new THREE.MeshStandardMaterial({ color: '#e8dcc0', roughness: .35 }));
function makeRatKing(col) {
  const root = new THREE.Group(), all = new THREE.Group(), bones = Array.from({ length: 6 }, () => new THREE.Group()), rats = bugMesh('rat', KING_RATS, true, false);
  const put = (b, key, make, mat, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(lkGeo('swK' + key, make), mat); o.position.set(x, y, z); o.castShadow = true; bones[b].add(o); return o; };
  root.add(all);
  for (const b of bones) all.add(b);
  all.add(rats);
  KING_FORM.forEach(([b, p, r], i) => put(b, 'f' + i, () => new THREE.SphereGeometry(1, 22, 16).scale(r[0] * .96, r[1] * .96, r[2] * .96), kingFur(), ...p));
  // the face
  put(1, 'sn', () => new THREE.ConeGeometry(.36, 1.05, 14).rotateX(Math.PI / 2), kingFur(), 0, -.02, 1.35);
  put(1, 'ns', () => new THREE.SphereGeometry(.12, 12, 9), kingSkin(), 0, .02, 1.86);
  const jaw = new THREE.Group();
  jaw.position.set(0, -.2, .75);
  bones[1].add(jaw);
  const chin = new THREE.Mesh(lkGeo('swKj', () => new THREE.ConeGeometry(.24, .85, 10).rotateX(Math.PI / 2).translate(0, 0, .45)), kingSkin());
  chin.castShadow = true;
  jaw.add(chin);
  for (const s of [-1, 1]) {
    put(1, 'ea', () => new THREE.CircleGeometry(.4, 18), Object.assign(kingSkin(), { side: THREE.DoubleSide }), s * .5, .58, .05).rotation.set(-.25, s * .55, 0);
    put(1, 'ey', () => new THREE.SphereGeometry(.105, 12, 9), kingEye(), s * .32, .22, .98);
    put(1, 'th', () => new THREE.ConeGeometry(.055, .42, 6).rotateX(Math.PI), kingClaw(), s * .07, -.28, 1.66);
    for (let i = 0; i < 3; i++) put(1, 'wh' + s + i, () => curveTube([[0, 0, 0], [s * .5, .08 - i * .1, .1], [s * .95, .02 - i * .2, -.05]], .012, .003, 8, 4), kingClaw(), s * .14, -.02, 1.7);
  }
  put(1, 'cr', () => mergeGeometries([new THREE.CylinderGeometry(.4, .36, .2, 24, 1, true), ...[0, 1, 2, 3, 4, 5, 6].map(i => new THREE.ConeGeometry(.09, .38, 5).translate(0, .26, .38).rotateY(i * .898))].map(q => q.toNonIndexed())), Object.assign(kingGold(), { side: THREE.DoubleSide }), 0, .72, .3).rotation.x = -.12;
  for (let i = 0; i < 4; i++) for (let k = -1; k < 2; k++) put(2 + i, 'cl', () => new THREE.ConeGeometry(.06, .34, 6).rotateX(Math.PI / 2 + .3), kingClaw(), k * .15, -1.12, .38);
  // three tails, knotted together near the root
  const tails = [-1, 0, 1].map(s => { const t = Array.from({ length: 13 }, (_, i) => { const o = new THREE.Mesh(lkGeo('swKt' + i, () => new THREE.SphereGeometry(.17 - i * .011, 10, 8).scale(1, 1, 1.9)), kingSkin()); o.castShadow = true; all.add(o); return o; }); return { s, t }; });
  // who clings where
  const L = [];
  KING_FORM.forEach(([b, p, r, share], f) => { const n = Math.round(KING_RATS * share); for (let i = 0; i < n && L.length < KING_RATS; i++) { const y = 1 - 2 * (i + .5) / n; L.push({ b, p, r, y, a: i * 2.39996, w: rnd(.12, .4) * (i % 2 ? 1 : -1), s: rnd(1.5, 2.1), o: rnd(6.283) }); } });
  rats.count = L.length;
  const n = v3(), f = v3(), x = v3(), at = v3(), M = new THREE.Matrix4(), B = new THREE.Matrix4();
  let ph = 0, go = 0, blow_ = 9, hurt = 0, age = 0, fresh = true;
  return {
    root, h: 3.1, r: 1.1,
    attack() { blow_ = 0; sfx('squeak', root.position, 1.5, .45); },
    hit() { hurt = 1; },
    ready() { age = 9; },
    update(dt, speed) {
      if (fresh) { fresh = false; if (age < 9) { age = 0; if (!DRY.on) { sfx('swarmrise', root.position, 1.2, .8); sfx('scurry', root.position, 1.4, .7); shakeAt(root.position, .5, 36); specks(v3(root.position.x, root.position.y + .6, root.position.z), 60, 9, { rad: 1.4 }); } } }
      age += dt; blow_ += dt;
      hurt = Math.max(0, hurt - dt * 5);
      go = damp(go, clamp(speed / 6, 0, 1), 7, dt);
      ph += dt * (1.5 + speed * .85);
      const rise = smooth01(age, 0, KING_UP), rear = blow_ < .34 ? Math.sin(clamp(blow_ / .34, 0, 1) * 1.571) : 0, down = blow_ >= .34 && blow_ < .8 ? 1 - (blow_ - .34) / .46 : 0, hop = Math.abs(Math.sin(ph)) * .16 * go, br = Math.sin(T * 2.2) * .03;
      all.position.y = hop + rear * .5 - (1 - rise) * .9;
      all.rotation.x = -.42 * rear + .2 * down + Math.sin(ph) * .05 * go;
      all.position.z = -.35 * rear + .7 * down;
      all.scale.setScalar(1 + hurt * .04);
      bones[1].position.set(0, 2.15 + br + .15 * rear, 1.35);
      bones[1].rotation.set(.12 - .3 * rear + .35 * down + Math.sin(T * 1.7) * .05, Math.sin(T * 1.1) * .16 * (1 - go), 0);
      jaw.rotation.x = .12 + .6 * rear + (blow_ > .34 && blow_ < .45 ? 0 : .1 * Math.max(0, Math.sin(T * 6)));
      KING_LEGS.forEach(([lx, ly, lz], i) => {
        const front = i < 2, q = ph * 1 + (i === 0 || i === 3 ? 0 : Math.PI), swing = Math.sin(q) * .6 * go, lift = Math.max(0, Math.cos(q)) * .3 * go;
        bones[2 + i].position.set(lx, ly + lift + (front ? rear * .35 : 0), lz);
        bones[2 + i].rotation.x = -swing - (front ? 1.1 * rear - .5 * down : -.35 * rear);
      });
      tails.forEach(({ s, t }, k) => t.forEach((o, i) => { const z = i / 12, w = Math.sin(T * 2.4 - i * .5 + k * 2) * .22 * z; o.position.set(s * .5 * z * z * 2 + w + Math.sin(i * 1.9 + k * 2.1) * .16 * (i < 4 ? 1 : 0), 1.35 - 1.15 * Math.min(1, z * 1.5) + .1 * Math.sin(T * 2 + k + i), -1.95 - i * .24); o.lookAt(_bugT.copy(o.position).applyMatrix4(all.matrixWorld).add(_bugP.set(0, 0, 1))); o.scale.setScalar(rise); }));
      for (const b of bones) b.updateMatrix();
      const grip = clamp(rise * 1.2, 0, 1);
      for (let i = 0; i < L.length; i++) {
        const q = L[i], a = q.a + T * q.w + .3 * Math.sin(T * 1.3 + q.o), y = clamp(q.y + .08 * Math.sin(T * .9 + q.o), -.97, .97), c = Math.sqrt(1 - y * y);
        n.set(Math.cos(a) * c, y, Math.sin(a) * c);
        at.set(q.p[0] + n.x * q.r[0], q.p[1] + n.y * q.r[1], q.p[2] + n.z * q.r[2]);
        n.set(n.x / q.r[0], n.y / q.r[1], n.z / q.r[2]).normalize();
        f.set(-Math.sin(a) * Math.sign(q.w), .35 * Math.sin(q.o), Math.cos(a) * Math.sign(q.w));   // the way it is crawling
        f.addScaledVector(n, -f.dot(n)).normalize();
        x.crossVectors(n, f);
        M.makeBasis(x, n, f).scale(_bugS.setScalar(q.s)).setPosition(at.addScaledVector(n, -.06));
        B.multiplyMatrices(bones[q.b].matrix, M);
        // to begin with they are all over the floor, and run in and climb
        if (grip < 1) { const k = clamp(grip * 1.8 - (i % 9) * .09, 0, 1), e = B.elements, g = k * k * (3 - 2 * k), r = 3.2 * (1 - g); e[12] = lerp(Math.cos(q.o) * r, e[12], g); e[13] = lerp(.05 - all.position.y, e[13], g); e[14] = lerp(Math.sin(q.o) * r, e[14], g); }
        rats.setMatrixAt(i, B);
      }
      rats.instanceMatrix.needsUpdate = true;
      for (const b of bones) b.visible = rise > .55;
      if (Math.random() < dt * 10) P(root.position.x + rnd(-1, 1), root.position.y + rnd(.1, .4), root.position.z + rnd(-1, 1), 0, .4, 0, .8, .25, .7, 2, [.3, .25, .2], .3, { add: 0, fin: .3 });
    },
    dispose() { root.removeFromParent(); fresh = true; age = 0; blow_ = 9; hurt = go = 0; }
  };
}
