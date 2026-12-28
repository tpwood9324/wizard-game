// ============================================================ THE THIRD WARDROBE
// Neck, belt, familiars and the magic at your feet, then more hair, faces, headwear, backs, shoulders and patterns.
// Each list is in the same order as its names in SKIN (20_data.js). All of it is only for looks: nothing here changes a hit box or a spell

// ---- where the surface of an outfit is, so that one necklace or belt fits all of them
// a: the angle round the body, 0 in front. y: height above the waist. Measured once for each outfit and body, then remembered
const SURFACE = new Map();
const _ray = new THREE.Raycaster();
function surface(X, a, y) {
  a = Math.round(a * 25) / 25;
  y = Math.round(y * 50) / 50;
  const id = X.k.fit + ' ' + X.k.form + ' ' + a + ' ' + y;
  if (SURFACE.has(id)) return SURFACE.get(id);
  if (!X.shell) {
    X.body.updateMatrixWorld(true);
    X.shell = [...X.body.children, ...X.chest.children].filter(o => o.isMesh);
  }
  _ray.ray.origin.set(Math.sin(a) * 1.2, 1 + y, Math.cos(a) * 1.2);
  _ray.ray.direction.set(-Math.sin(a), 0, -Math.cos(a));
  const hit = _ray.intersectObjects(X.shell, false)[0], r = hit ? 1.2 - hit.distance : .13;
  SURFACE.set(id, r);
  return r;
}
const onSurface = (X, a, y, off) => { const r = surface(X, a, y) + off; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
const ringTube = (pts, r, closed = true) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => v3(...p)), closed), pts.length * 3, r, 8, closed);
// a group that only helps to place its pieces and never moves. settle() empties it into its parent, so that bake() can join
// everything made of the same material: a wreath of 44 leaves is then one draw instead of 44
function fixed(X, p, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  p.add(g);
  (X.loose = X.loose || []).push(g);
  return g;
}
function settle(X) {
  for (const g of (X.loose || []).reverse()) {   // the innermost were made last
    g.updateMatrix();
    for (const o of [...g.children]) { o.applyMatrix4(g.matrix); g.parent.add(o); }
    g.parent.remove(g);
  }
}
// a hanging strip of cloth that follows the body
function ribbon(X, mat, a0, a1, y0, y1, w, off) {
  const g = new THREE.PlaneGeometry(1, 1, 4, 14);
  bent(g, (x, y) => {
    const t = .5 - y, h = lerp(y0, y1, t), mid = lerp(a0, a1, t), r = surface(X, mid, h) + off + .008 * Math.sin(t * 11);
    return [Math.sin(mid) * r + Math.cos(mid) * x * w, h, Math.cos(mid) * r - Math.sin(mid) * x * w];
  });
  return X.mesh(X.tile(g, .3, .8), mat, X.chest);
}
// where a necklace hangs at each angle: deep in front, high behind
const drape = (X, a, deep, off) => onSurface(X, a, .53 - deep * Math.pow(Math.max(0, Math.cos(a / 1.25)), 2), off);
function chain(X, deep, off, n) { const L = []; for (let i = 0; i < n; i++) L.push(drape(X, -Math.PI + i / n * Math.PI * 2, deep, off)); return L; }
function flower(X, petal, heart, p, x, y, z, r) {
  const g = fixed(X, p, x, y, z);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; X.mesh(new THREE.SphereGeometry(r * .55, 8, 6).scale(1, 1, .4), petal, g, Math.cos(a) * r * .6, Math.sin(a) * r * .6, 0); }
  X.mesh(new THREE.SphereGeometry(r * .35, 8, 6), heart, g, 0, 0, r * .2);
  return g;
}

// ============================================================ NECK
const NECKS = [
  function longScarf(X) {
    const cloth = X.M('cloth', X.C('c2'), { side: THREE.DoubleSide }), L = [];
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; L.push([Math.sin(a) * .135, .545 + .012 * Math.sin(a * 3), Math.cos(a) * .125 + .012]); }
    X.mesh(ringTube(L, .05), cloth, X.chest);
    X.mesh(new THREE.SphereGeometry(.05, 14, 10).scale(1, 1.1, .8), cloth, X.chest, ...onSurface(X, .28, .48, .035));
    ribbon(X, cloth, .28, .42, .48, -.02, .1, .035);
    ribbon(X, cloth, .2, .1, .47, .14, .09, .045);
  },
  function amulet(X) {
    const at = drape(X, 0, .22, .02);
    X.mesh(ringTube(chain(X, .2, .012, 32), .006), X.gold, X.chest);
    X.mesh(new THREE.TorusGeometry(.045, .01, 8, 26), X.gold, X.chest, at[0], at[1] - .02, at[2]);
    X.mesh(new THREE.OctahedronGeometry(.034).scale(.9, 1.2, .5), X.glow, X.chest, at[0], at[1] - .02, at[2] + .004);
    for (const s of [-1, 1]) X.mesh(new THREE.OctahedronGeometry(.014), X.glow, X.chest, at[0] + s * .058, at[1] + .012, at[2] - .004);
  },
  function greatBeads(X) {
    const wood = X.plain('#6b3a22', { roughness: .4 }), n = 26;
    chain(X, .24, .02, n).forEach((p, i) => {
      const front = i === n / 2;
      X.mesh(new THREE.SphereGeometry(front ? .042 : .027, 12, 9), front ? X.glow : i % 5 === 3 ? X.gold : wood, X.chest, ...p);
    });
  },
  function ruff(X) {
    const lace = X.plain('#f3efe6', { roughness: .9, side: THREE.DoubleSide });
    X.mesh(bent(lathe([[.1, .53], [.2, .55], [.275, .57], [.2, .585], [.1, .58]], 160), (x, y, z) => { const r = Math.hypot(x, z), a = Math.atan2(z, x); return [x, y + .024 * Math.sin(a * 22) * clamp((r - .1) / .1, 0, 1), z]; }), lace, X.chest, 0, -.01, .01);
  },
  function bowTie(X) {
    const cloth = X.M('cloth', X.C('c2'), { side: THREE.DoubleSide }), g = fixed(X, X.chest, ...onSurface(X, 0, .48, .03));
    for (const s of [-1, 1]) X.mesh(new THREE.ConeGeometry(.055, .1, 16).scale(1, 1, .4).rotateZ(s * Math.PI / 2), cloth, g, s * .045, 0, 0);
    X.mesh(new THREE.SphereGeometry(.022, 12, 8), cloth, g, 0, 0, .01);
  },
  function torc(X) {
    const L = [];
    for (let i = 0; i <= 20; i++) { const a = lerp(.32, Math.PI * 2 - .32, i / 20), front = Math.max(0, Math.cos(a)); const y = .53 - .05 * front, r = Math.max(.155, surface(X, a, y) + .014); L.push([Math.sin(a) * r, y, Math.cos(a) * r]); }
    X.mesh(ringTube(L, .021, false), X.gold, X.chest);
    for (const p of [L[0], L[20]]) { X.mesh(new THREE.SphereGeometry(.034, 14, 10), X.gold, X.chest, ...p); X.mesh(new THREE.SphereGeometry(.014, 8, 6), X.glow, X.chest, p[0], p[1], p[2] + .028); }
  },
  function garland(X) {
    const pink = X.plain('#f06a9a', { roughness: .8 }), white = X.plain('#fbf4ea', { roughness: .8 }), leaf = X.plain('#3f8a45', { roughness: .8 });
    chain(X, .22, .03, 20).forEach((p, i) => {
      const a = -Math.PI + i / 20 * Math.PI * 2;
      if (i % 2) { X.mesh(new THREE.SphereGeometry(.03, 8, 6).scale(1.2, .6, .5), leaf, X.chest, ...p).rotation.y = a; return; }
      flower(X, i % 4 ? white : pink, X.gold, X.chest, ...p, .05).rotation.y = a;
    });
  },
  function bellCollar(X) {
    X.mesh(lathe([[.098, .565], [.112, .57], [.112, .605], [.098, .61]], 32), X.leather, X.chest, 0, 0, .004);
    X.mesh(new THREE.SphereGeometry(.04, 16, 12), X.gold, X.chest, 0, .545, .14);
    X.mesh(new THREE.TorusGeometry(.04, .006, 6, 24).rotateX(Math.PI / 2), X.gold, X.chest, 0, .545, .14);
    X.mesh(new RoundedBoxGeometry(.008, .026, .01, 1, .002), X.plain('#15100f'), X.chest, 0, .522, .172);
  }
];

// ============================================================ BELT. Everything hangs from a strap of its own, round whatever is worn
function girt(X) {
  const L = [];
  for (let i = 0; i < 28; i++) L.push(onSurface(X, i / 28 * Math.PI * 2, 0, .008));
  X.mesh(ringTube(L, .016), X.leather, X.chest);
}
function hung(X, a, drop = .06, off = .045) {
  const r = Math.max(surface(X, a, -drop), surface(X, a, 0)) + off, g = fixed(X, X.chest, Math.sin(a) * r, -drop, Math.cos(a) * r);
  g.rotation.y = a;
  X.mesh(new THREE.CylinderGeometry(.006, .006, drop, 6), X.leather, g, 0, drop / 2, -.012);
  return g;
}
function littleSkull(X, g, r, bone) {
  const k = new THREE.SphereGeometry(r, 20, 14);
  bent(k, (x, y, z) => { for (const q of [-1, 1]) { const d = Math.hypot(x - q * r * .37, y); if (z > 0 && d < r * .29) z -= (r * .29 - d) * 1.6; } if (y < -r * .3) x *= .72; return [x, y, z]; });
  X.mesh(k, bone, g);
  const pit = X.plain('#1a1316', { roughness: 1 });
  for (const q of [-1, 1]) X.mesh(new THREE.SphereGeometry(r * .27, 10, 8).scale(1, 1.1, .5), pit, g, q * r * .37, 0, r * .74).castShadow = false;
  for (const q of [-1, 1]) X.mesh(new THREE.SphereGeometry(r * .13, 8, 6), X.glow, g, q * r * .37, 0, r * .86).castShadow = false;
  for (let i = -1; i <= 1; i++) X.mesh(new RoundedBoxGeometry(r * .2, r * .3, r * .15, 1, .002), bone, g, i * r * .24, -r * .92, r * .55);
}
const WAISTS = [
  function vials(X) {
    girt(X);
    const cork = X.plain('#b08a5a', { roughness: .9 }), glass = lathe([[0, 0], [.03, .004], [.036, .03], [.03, .058], [.013, .075], [.013, .095]], 14);
    [[-.95, '#e2384c'], [-.6, '#3fc46f'], [.45, '#3f86f0'], [.75, '#f0b93a'], [1.05, '#b45cf0']].forEach(([a, col]) => {
      const g = hung(X, a, .05);
      X.mesh(glass.clone(), X.plain(col, { roughness: .1, metalness: .1, emissive: new THREE.Color(col), emissiveIntensity: .35 }), g, 0, -.09, 0);
      X.mesh(new THREE.CylinderGeometry(.014, .011, .022, 8), cork, g, 0, .012, 0);
    });
  },
  function trophies(X) {
    girt(X);
    const bone = X.plain('#e6dcc4', { roughness: .55 });
    for (const [a, d, r] of [[-.85, .09, .052], [-.45, .12, .042], [.6, .1, .055], [1, .12, .042]]) littleSkull(X, hung(X, a, d, r + .012), r, bone);
  },
  function purseAndKeys(X) {
    girt(X);
    const purse = hung(X, .8, .09, .06), ring = hung(X, -.8, .06, .035);
    X.mesh(new THREE.SphereGeometry(.062, 18, 14).scale(1, 1, .75), X.leather, purse, 0, -.02, 0);
    X.mesh(new THREE.ConeGeometry(.042, .05, 14, 1, true).rotateX(Math.PI), X.leather, purse, 0, .058, 0);
    X.mesh(new THREE.TorusGeometry(.026, .007, 6, 18).rotateX(Math.PI / 2), X.gold, purse, 0, .036, 0);
    X.mesh(new THREE.TorusGeometry(.042, .006, 6, 24), X.gold, ring, 0, -.03, 0);
    [-.5, 0, .5].forEach((r, i) => {
      const key = fixed(X, ring, Math.sin(r) * .042, -.03 - Math.cos(r) * .042, .004 * i);
      key.rotation.z = r;
      X.mesh(new THREE.TorusGeometry(.015, .005, 6, 14), X.gold, key, 0, -.014, 0);
      X.mesh(new THREE.CylinderGeometry(.005, .005, .07, 6), X.gold, key, 0, -.062, 0);
      X.mesh(new THREE.BoxGeometry(.02, .02, .006), X.gold, key, .011, -.086, 0);
    });
  },
  function spellbook(X) {
    girt(X);
    const g = hung(X, .85, .07, .05), page = X.plain('#eadfc4', { roughness: .9 });
    for (const z of [-.024, .024]) X.mesh(new RoundedBoxGeometry(.13, .165, .01, 1, .003), X.leather, g, 0, -.08, z);
    X.mesh(new THREE.BoxGeometry(.118, .15, .04), page, g, .003, -.08, 0);
    X.mesh(new RoundedBoxGeometry(.014, .165, .056, 1, .004), X.leather, g, -.062, -.08, 0);
    for (const x of [-.05, .05]) for (const y of [-.15, -.01]) X.mesh(new THREE.BoxGeometry(.024, .024, .056), X.gold, g, x, y, 0);
    X.mesh(new THREE.OctahedronGeometry(.024).scale(1, 1.3, .4), X.glow, g, 0, -.08, .031);
    const L = [];
    for (let i = 0; i <= 12; i++) { const a = lerp(.85, -.75, i / 12); L.push(onSurface(X, a, -.02 - .07 * Math.sin(i / 12 * Math.PI), .022)); }
    for (let i = 0; i < 12; i++) { const p = L[i], q = X.mesh(new THREE.TorusGeometry(.013, .004, 5, 10), X.gold, X.chest, ...p); q.rotation.set(i % 2 ? Math.PI / 2 : 0, lerp(.85, -.75, i / 12), 0); }
  },
  function hipLantern(X) {
    girt(X);
    const g = hung(X, .85, .08, .065);
    X.mesh(new THREE.TorusGeometry(.028, .005, 6, 18), X.gold, g, 0, -.005, 0);
    X.mesh(new THREE.ConeGeometry(.056, .04, 8), X.gold, g, 0, -.045, 0);
    X.mesh(new THREE.CylinderGeometry(.052, .056, .018, 8), X.gold, g, 0, -.165, 0);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; X.mesh(new THREE.CylinderGeometry(.005, .005, .1, 5), X.gold, g, Math.sin(a) * .046, -.11, Math.cos(a) * .046); }
    X.mesh(new THREE.SphereGeometry(.03, 12, 10).scale(1, 1.4, 1), X.glow, g, 0, -.11, 0).castShadow = false;
  },
  function scrolls(X) {
    girt(X);
    const paper = X.plain('#eadfc0', { roughness: .85 }), tie = X.plain(X.C('c1'), { roughness: .7 });
    [[-.75, .45], [.55, -.4], [.95, .3]].forEach(([a, tilt]) => {
      const g = hung(X, a, .05, .05);
      g.rotation.order = 'YXZ';
      g.rotation.z = tilt;
      X.mesh(new THREE.CylinderGeometry(.027, .027, .2, 14), paper, g, 0, -.05, 0);
      for (const y of [.055, -.155]) X.mesh(new THREE.SphereGeometry(.018, 10, 8), X.gold, g, 0, y, 0);
      X.mesh(new THREE.CylinderGeometry(.03, .03, .026, 14), tie, g, 0, -.05, 0);
      X.mesh(new THREE.SphereGeometry(.014, 10, 8), X.glow, g, 0, -.05, .028).castShadow = false;
    });
  },
  function daggers(X) {
    girt(X);
    for (const s of [-1, 1]) {
      const g = hung(X, s * .85, .02, .04);
      g.rotation.order = 'YXZ';
      g.rotation.z = s * .35;
      X.mesh(bent(new THREE.CylinderGeometry(.026, .008, .19, 10), (x, y, z) => [x, y, z * .5]), X.leather, g, 0, -.105, 0);
      X.mesh(new THREE.CylinderGeometry(.028, .027, .022, 10).scale(1, 1, .6), X.gold, g, 0, -.012, 0);
      X.mesh(new THREE.SphereGeometry(.011, 8, 6), X.gold, g, 0, -.205, 0);
      X.mesh(new RoundedBoxGeometry(.085, .014, .024, 1, .004), X.gold, g, 0, .008, 0);
      X.mesh(new THREE.CylinderGeometry(.01, .012, .07, 8), X.leather, g, 0, .05, 0);
      X.mesh(new THREE.OctahedronGeometry(.019), X.glow, g, 0, .096, 0);
    }
  },
  function charms(X) {
    girt(X);
    const m = crystalOf(X);
    [-1.1, -.75, -.4, .4, .75, 1.1].forEach((a, i) => {
      const L = i % 2 ? .13 : .095, g = hung(X, a, .035, .03);
      X.mesh(shard(.02, L).rotateX(Math.PI), m, g, 0, 0, 0);
      X.mesh(new THREE.ConeGeometry(.018, .024, 8), X.gold, g, 0, .004, 0);
    });
  }
];

// ============================================================ FAMILIARS
// They hover by the left shoulder, away from the crosshair and the weapon. They are part of the body, so they vanish whenever it does.
// Each builder fills the group g, facing +z, and may return flap(t), which moves its own joints
const PET_AT = [.66, 1.72, -.04];
const petEyes = (X, g, x, y, z, r, mat = X.glow) => { for (const s of [-1, 1]) X.mesh(new THREE.SphereGeometry(r, 10, 8), mat, g, s * x, y, z).castShadow = false; };
// a skin stretched between fingers, for the dragon and the bat
function webWing(s, w, h) {
  const S = new THREE.Shape();
  S.moveTo(0, 0);
  S.lineTo(s * w * .45, h);
  S.lineTo(s * w, h * .55);
  S.quadraticCurveTo(s * w * .8, h * .2, s * w * .72, -h * .25);
  S.quadraticCurveTo(s * w * .5, h * .05, s * w * .38, -h * .4);
  S.quadraticCurveTo(s * w * .2, -h * .1, 0, -h * .25);
  return new THREE.ShapeGeometry(S, 6);
}
const PETS = [
  function owl(X, g) {
    const brown = X.plain('#7a5636', { roughness: .9 }), pale = X.plain('#e6d3ae', { roughness: .9 }), dark = X.plain('#16100c', { roughness: .4 }), { mesh } = X;
    mesh(new THREE.SphereGeometry(.1, 22, 16).scale(1, 1.25, .92), brown, g);
    mesh(new THREE.SphereGeometry(.082, 18, 14).scale(.95, 1.2, .8), pale, g, 0, -.025, .035);
    mesh(new THREE.SphereGeometry(.09, 22, 16).scale(1.12, .92, .95), brown, g, 0, .12, .005);
    for (const s of [-1, 1]) {
      mesh(new THREE.SphereGeometry(.045, 16, 12).scale(1, 1, .45), pale, g, s * .042, .125, .072);
      mesh(new THREE.SphereGeometry(.026, 14, 10).scale(1, 1, .5), X.glow, g, s * .042, .127, .088).castShadow = false;
      mesh(new THREE.SphereGeometry(.013, 10, 8).scale(1, 1, .5), dark, g, s * .042, .127, .1);
      mesh(new THREE.ConeGeometry(.024, .07, 8), brown, g, s * .065, .205, .01).rotation.z = -s * .4;
      mesh(new THREE.SphereGeometry(.016, 8, 6).scale(1, .7, 1.4), X.gold, g, s * .035, -.13, .04);
    }
    mesh(new THREE.ConeGeometry(.014, .036, 8).rotateX(Math.PI * .85), X.gold, g, 0, .098, .1);
    const wings = [-1, 1].map(s => { const w = joint(g, s * .085, .05, -.01); mesh(new THREE.SphereGeometry(.1, 16, 12).scale(1.15, .22, .6), brown, w, s * .1, 0, 0); mesh(new THREE.SphereGeometry(.08, 14, 10).scale(.9, .16, .5), pale, w, s * .16, -.012, -.02); return w; });
    return t => wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (-.35 + .6 * Math.sin(t * 7)); });
  },
  function babyDragon(X, g) {
    const hide = X.plain(X.C('c1'), { roughness: .45 }), belly = X.plain('#ead9ac', { roughness: .6 }), web = X.plain(X.C('c2'), { roughness: .55, side: THREE.DoubleSide }), { mesh } = X;
    mesh(new THREE.SphereGeometry(.09, 20, 16).scale(1, 1.15, 1), hide, g);
    mesh(new THREE.SphereGeometry(.074, 18, 14).scale(.9, 1.1, .9), belly, g, 0, -.008, .032);
    mesh(new THREE.SphereGeometry(.08, 20, 16).scale(1, .9, 1), hide, g, 0, .135, .03);
    mesh(new THREE.SphereGeometry(.05, 16, 12).scale(1, .72, 1.1), hide, g, 0, .115, .1);
    petEyes(X, g, .046, .152, .09, .018);
    for (const s of [-1, 1]) {
      mesh(horn(s, [[.035, .19, 0], [.055, .24, -.03], [.05, .27, -.07]], .014), belly, g);
      mesh(new THREE.SphereGeometry(.028, 10, 8).scale(1, .7, 1.4), hide, g, s * .05, -.095, .05);
      mesh(new THREE.SphereGeometry(.02, 10, 8).scale(1, 1.6, 1), hide, g, s * .075, .01, .06);
    }
    mesh(curveTube([[0, -.06, -.06], [.02, -.13, -.13], [.07, -.15, -.2], [.12, -.1, -.22]], .035, .006, 18, 8), hide, g);
    for (let i = 0; i < 4; i++) mesh(new THREE.ConeGeometry(.013, .035, 5), belly, g, 0, .2 - i * .05, -.045 - (i > 1 ? .035 : 0)).rotation.x = -.7 - i * .2;
    const wings = [-1, 1].map(s => { const w = joint(g, s * .05, .05, -.06); mesh(webWing(s, .24, .15), web, w); mesh(curveTube([[0, 0, 0], [s * .108, .15, 0], [s * .24, .083, 0]], .009, .004, 12, 6), hide, w); return w; });
    return t => wings.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * (.25 + .65 * Math.sin(t * 9)); });
  },
  function cloudCat(X, g) {
    const fur = X.plain('#17151d', { roughness: .85 }), pink = X.plain('#e58a9a', { roughness: .8 }), cloud = X.plain('#f6f4fb', { roughness: 1, emissive: new THREE.Color('#8a93b8'), emissiveIntensity: .18 }), { mesh } = X;
    for (const [x, y, z, r] of [[0, -.12, 0, .085], [.09, -.12, .02, .065], [-.09, -.12, .01, .068], [.045, -.12, .07, .06], [-.05, -.12, .07, .058], [.03, -.12, -.08, .062], [-.045, -.12, -.07, .06]]) mesh(new THREE.SphereGeometry(r, 14, 10).scale(1, .75, 1), cloud, g, x, y, z);
    mesh(new THREE.SphereGeometry(.08, 20, 14).scale(.95, .85, 1.25), fur, g, 0, -.03, -.01);
    const head = joint(g, 0, .055, .075);
    mesh(new THREE.SphereGeometry(.06, 20, 14).scale(1.08, .92, .95), fur, head);
    for (const s of [-1, 1]) {
      mesh(new THREE.ConeGeometry(.026, .055, 4).scale(1, 1, .5), fur, head, s * .037, .062, 0).rotation.z = -s * .22;
      mesh(new THREE.ConeGeometry(.014, .032, 4).scale(1, 1, .4), pink, head, s * .037, .058, .01).rotation.z = -s * .22;
      mesh(new THREE.SphereGeometry(.022, 10, 8).scale(1, .7, 1.5), fur, g, s * .035, -.075, .095);
    }
    petEyes(X, head, .024, .008, .053, .012);
    mesh(new THREE.SphereGeometry(.007, 8, 6), pink, head, 0, -.012, .058);
    const tail = joint(g, 0, -.03, -.1);
    mesh(curveTube([[0, 0, 0], [0, .05, -.05], [.01, .12, -.045], [.02, .16, -.01]], .017, .012, 16, 7), fur, tail);
    return t => { tail.rotation.z = .5 * Math.sin(t * 1.6); head.rotation.z = .12 * Math.sin(t * .9); head.rotation.y = .35 * Math.sin(t * .6); };
  },
  function wisp(X, g) {
    const mist = X.plain(X.C('glow'), { transparent: true, opacity: .22, depthWrite: false, emissive: new THREE.Color(X.C('glow')), emissiveIntensity: .7 }), { mesh } = X;
    mesh(new THREE.SphereGeometry(.045, 18, 14), X.glow, g).castShadow = false;
    mesh(new THREE.SphereGeometry(.1, 20, 16), mist, g).castShadow = false;
    const a = joint(g, 0, 0, 0), b = joint(g, 0, 0, 0);
    for (const [r, n, q] of [[a, 3, .15], [b, 2, .19]]) for (let i = 0; i < n; i++) { const k = i / n * Math.PI * 2; mesh(new THREE.OctahedronGeometry(.016), X.glow, r, Math.sin(k) * q, 0, Math.cos(k) * q).castShadow = false; }
    return t => { a.rotation.set(.5, t * 2.2, 0); b.rotation.set(-.7, -t * 1.6, .4); };
  },
  function littleGhost(X, g) {
    const sheet = X.plain('#f4f6ff', { roughness: .8, transparent: true, opacity: .86, side: THREE.DoubleSide, emissive: new THREE.Color('#8fa4d8'), emissiveIntensity: .25 }), dark = X.plain('#191725', { roughness: .6 }), { mesh } = X;
    mesh(lathe([[.12, -.15], [.108, -.08], [.1, .02], [.082, .1], [.045, .148], [0, .16]], 48, .16, 9), sheet, g);
    for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(.017, 10, 8).scale(1, 1.5, .5), dark, g, s * .034, .06, .092); mesh(new THREE.SphereGeometry(.03, 12, 8).scale(1.5, .8, .9), sheet, g, s * .115, .005, .025).rotation.z = s * .5; }
    mesh(new THREE.SphereGeometry(.016, 10, 8).scale(1, 1.2, .5), dark, g, 0, .015, .1);
    return t => { g.rotation.z = .12 * Math.sin(t * 1.3); };
  },
  function goldfish(X, g) {
    const orange = X.plain('#ff8a2a', { roughness: .3, side: THREE.DoubleSide }), white = X.plain('#fff3e0', { roughness: .4 }), dark = X.plain('#111'), glass = X.plain('#cfeeff', { transparent: true, opacity: .2, roughness: .03, metalness: .1, depthWrite: false, emissive: new THREE.Color('#3f8fc0'), emissiveIntensity: .25 }), { mesh } = X;
    mesh(new THREE.SphereGeometry(.16, 28, 20), glass, g).castShadow = false;
    const turn = joint(g, 0, 0, 0), fish = joint(turn, .055, 0, 0), tail = joint(fish, 0, 0, -.05);
    mesh(new THREE.SphereGeometry(.042, 16, 12).scale(.6, .85, 1.35), orange, fish);
    mesh(new THREE.SphereGeometry(.03, 12, 8).scale(.65, .7, 1.2), white, fish, 0, -.012, .012);
    mesh(new THREE.ConeGeometry(.034, .06, 10).scale(.18, 1, 1).rotateX(Math.PI / 2), orange, tail, 0, 0, -.022);
    mesh(new THREE.ConeGeometry(.024, .04, 8).scale(.15, 1, 1), orange, fish, 0, .045, -.008);
    for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(.008, 8, 6), dark, fish, s * .02, .01, .037);
    for (const [x, y, z, r] of [[-.06, .05, .03, .009], [-.04, .09, .01, .006], [-.07, -.02, -.03, .007]]) mesh(new THREE.SphereGeometry(r, 8, 6), white, g, x, y, z);
    return t => { turn.rotation.y = -t * .9; tail.rotation.y = .5 * Math.sin(t * 8); fish.position.y = .03 * Math.sin(t * 1.1); };
  },
  function flyingBook(X, g) {
    const page = X.plain('#f1e7cd', { roughness: .9, side: THREE.DoubleSide }), cover = X.plain(X.C('c1'), { roughness: .5 }), { mesh } = X;
    g.rotation.x = .5;
    mesh(new THREE.CylinderGeometry(.012, .012, .2, 8).rotateX(Math.PI / 2), cover, g);
    const sides = [-1, 1].map(s => {
      const w = joint(g, 0, 0, 0);
      mesh(new RoundedBoxGeometry(.16, .01, .21, 1, .003), cover, w, s * .085, -.006, 0);
      mesh(new RoundedBoxGeometry(.145, .02, .19, 1, .004), page, w, s * .078, .01, 0);
      for (const z of [-.09, .09]) mesh(new THREE.BoxGeometry(.026, .016, .026), X.gold, w, s * .152, -.006, z);
      for (let i = 0; i < 4; i++) mesh(new THREE.BoxGeometry(.1 - (i % 2) * .03, .002, .007), X.glow, w, s * .08, .022, -.055 + i * .035).castShadow = false;
      return w;
    });
    return t => sides.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (.25 + .5 * Math.sin(t * 5)); });
  },
  function jellyfish(X, g) {
    const jelly = X.plain(X.C('glow'), { transparent: true, opacity: .5, roughness: .1, side: THREE.DoubleSide, depthWrite: false, emissive: new THREE.Color(X.C('glow')), emissiveIntensity: .45 }), { mesh } = X, bell = joint(g, 0, .04, 0), arms = joint(g, 0, .03, 0);
    mesh(lathe([[.105, -.035], [.118, -.01], [.108, .04], [.07, .085], [0, .1]], 40, .05, 12), jelly, bell).castShadow = false;
    mesh(new THREE.SphereGeometry(.035, 12, 10).scale(1, .8, 1), X.glow, bell, 0, .03, 0).castShadow = false;
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = i % 3 ? .08 : .03, L = i % 3 ? .2 : .26, x = Math.sin(a) * r, z = Math.cos(a) * r; mesh(curveTube([[x, 0, z], [x * 1.25, -L * .35, z * .9], [x * .85, -L * .7, z * 1.2], [x * 1.2, -L, z]], .008, .002, 14, 5), jelly, arms).castShadow = false; }
    return t => { const k = Math.sin(t * 2.6); bell.scale.set(1 + .1 * k, 1 - .12 * k, 1 + .1 * k); arms.scale.set(1 - .1 * k, 1 + .12 * k, 1 - .1 * k); arms.rotation.y = .3 * Math.sin(t * .7); };
  },
  function bat(X, g) {
    const fur = X.plain('#2b2230', { roughness: .9 }), web = X.plain('#4a3048', { roughness: .6, side: THREE.DoubleSide }), fang = X.plain('#fff6e6'), { mesh } = X;
    mesh(new THREE.SphereGeometry(.07, 18, 14).scale(1, 1.1, .95), fur, g);
    petEyes(X, g, .027, .02, .06, .013);
    for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.03, .085, 8).scale(1, 1, .45), fur, g, s * .042, .09, 0).rotation.z = -s * .35; mesh(new THREE.ConeGeometry(.005, .02, 6).rotateX(Math.PI), fang, g, s * .014, -.022, .066); }
    const wings = [-1, 1].map(s => { const w = joint(g, s * .045, .01, -.01); mesh(webWing(s, .27, .13), web, w); mesh(curveTube([[0, 0, 0], [s * .12, .13, 0], [s * .27, .07, 0]], .008, .003, 12, 5), fur, w); return w; });
    return t => wings.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * (.1 + .85 * Math.sin(t * 13)); });
  },
  function candleSkull(X, g) {
    const bone = X.plain('#e6dcc4', { roughness: .55 }), wax = X.plain('#f3ead2', { roughness: .5 }), { mesh } = X;
    littleSkull(X, g, .1, bone);
    mesh(new THREE.CylinderGeometry(.03, .036, .09, 14), wax, g, 0, .135, 0);
    for (const [a, L] of [[.4, .07], [2.2, .1], [3.9, .06], [5.3, .085]]) mesh(new THREE.CapsuleGeometry(.009, L, 3, 6), wax, g, Math.sin(a) * .04, .12 - L * .35, Math.cos(a) * .04);
    const flame = joint(g, 0, .185, 0);
    mesh(lathe([[0, 0], [.016, .014], [.013, .034], [0, .066]], 12), X.glow, flame).castShadow = false;
    return t => { flame.scale.y = 1 + .22 * Math.sin(t * 17) * Math.sin(t * 7.3); };
  }
];
function petOn(X) {
  const g = joint(X.body, ...PET_AT);
  return { g, flap: PETS[X.k.pet - 1](X, g) };
}
function stepPet(pet) {
  pet.g.position.y = PET_AT[1] + .045 * Math.sin(T * 1.9);
  pet.g.position.z = PET_AT[2] + .03 * Math.sin(T * 1.1);
  pet.g.rotation.y = -.12 + .2 * Math.sin(T * .7);
  if (pet.flap) pet.flap(T);
}

// ============================================================ THE MAGIC AT YOUR FEET: two loose rings of small things drifting round the ankles
const FOOT_MAGIC = [
  X => ({ mat: X.glow, geo: i => new THREE.OctahedronGeometry(i % 3 ? .013 : .02).scale(1, 1.6, 1) }),
  X => ({ mat: X.plain('#eef8ff', { emissive: new THREE.Color('#8fc8ff'), emissiveIntensity: .5, side: THREE.DoubleSide }), geo: () => mergeGeometries([0, 1, 2].map(k => new THREE.BoxGeometry(.075, .01, .006).rotateZ(k * Math.PI / 3))) }),
  X => ({ mat: X.plain('#f58ab0', { roughness: .8, side: THREE.DoubleSide }), geo: () => new THREE.SphereGeometry(.03, 8, 6).scale(.8, .25, 1.25) }),
  X => ({ mat: X.glow, geo: i => { const S = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 + Math.PI / 2, r = (k % 2 ? .016 : .036) * (i % 2 ? 1 : .75); S[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } S.closePath(); return new THREE.ExtrudeGeometry(S, { depth: .008, bevelEnabled: false }); } }),
  X => ({ mat: X.plain('#d8702a', { roughness: .8, side: THREE.DoubleSide }), geo: () => bent(new THREE.CircleGeometry(.04, 5), (x, y) => [x, y * 1.3, x * x * 8]) }),
  X => ({ mat: X.plain('#cfeeff', { transparent: true, opacity: .42, roughness: .05, depthWrite: false, emissive: new THREE.Color('#5fb0e0'), emissiveIntensity: .35 }), geo: i => new THREE.SphereGeometry(.018 + (i % 3) * .011, 12, 9) }),
  X => ({ mat: X.glow, geo: i => mergeGeometries([new THREE.BoxGeometry(.009, .085, .006), new THREE.BoxGeometry(.009, .045, .006).rotateZ(.8).translate(.016, i % 2 ? .022 : -.012, 0), new THREE.BoxGeometry(.009, .04, .006).rotateZ(-.8).translate(i % 3 ? -.014 : .014, i % 2 ? -.02 : .012, 0)]) }),
  X => ({ mat: X.plain('#f3efe6', { roughness: .9, side: THREE.DoubleSide }), geo: () => feather(.12, .045) }),
  X => ({ mat: X.gold, geo: () => new THREE.CylinderGeometry(.028, .028, .007, 16).rotateX(Math.PI / 2) })
];
function feetOn(X) {
  const { mat, geo } = FOOT_MAGIC[X.k.feet - 1](X), R = seeded(31);
  return [0, 1].map(j => {
    const g = joint(X.body, 0, 0, 0), n = j ? 6 : 8;
    for (let i = 0; i < n; i++) {
      const a = (i + R() * .5) / n * Math.PI * 2, r = .6 + R() * .12, o = X.mesh(geo(i), mat, g, Math.sin(a) * r, .1 + j * .16 + R() * .16, Math.cos(a) * r);
      o.rotation.set((R() - .5) * .9, a, (R() - .5) * 1.2);
      o.castShadow = false;
    }
    return g;
  });
}
function stepFeet(rings) {
  rings[0].rotation.y = T * .75;
  rings[0].position.y = .035 * Math.sin(T * 1.5);
  rings[1].rotation.y = -T * .5;
  rings[1].position.y = .045 * Math.sin(T * 1.2 + 2);
}

// ============================================================ MORE HAIR. top: the crown of the head shows
const MORE_HAIR = [
  function bob(X, head) {
    const g = new THREE.SphereGeometry(.17, 60, 30, Math.PI * .82, Math.PI * 1.36, .9, 1.35);
    bent(g, (x, y, z) => { const t = clamp((.08 - y) / .2, 0, 1), a = Math.atan2(x, z), w = 1 + .025 * Math.sin(a * 23) * t + .12 * Math.sin(t * Math.PI * .8); return [x * w, y - t * .06, z * w - .008]; });
    const m = X.hair.clone();
    m.side = THREE.DoubleSide;
    m.onBeforeCompile = X.hair.onBeforeCompile;
    m.customProgramCacheKey = X.hair.customProgramCacheKey;
    X.mats.push(m);
    X.mesh(g, m, head, 0, .115, 0);
  },
  function twinBuns(X, head, put, top) {
    const y = top ? .3 : .06;
    for (const s of [-1, 1]) {
      put(bent(new THREE.SphereGeometry(.062, 22, 16), (x, yy, z) => { const n = 1 + .05 * Math.sin(Math.atan2(yy, x) * 3 + Math.hypot(x, yy) * 90); return [x * n, yy * n, z * n]; }), s * (top ? .11 : .15), y, -.03);
      X.mesh(new THREE.TorusGeometry(.043, .01, 6, 20).rotateX(Math.PI / 2), X.gold, head, s * (top ? .092 : .14), y - .045, -.025).rotation.z = -s * .5;
      put(curveTube([[s * .12, .2, .085], [s * .143, .1, .085], [s * .13, .0, .1]], .016, .004, 12, 6));
    }
  },
  function dreadlocks(X, head, put) {
    const R = seeded(12);
    for (let i = 0; i < 26; i++) {
      const a = lerp(1.15, Math.PI * 2 - 1.15, (i % 13) / 12), low = i > 12, L = (low ? .3 : .22) + R() * .1, sx = Math.sin(a), sz = Math.cos(a), r = low ? .145 : .16, y = low ? .1 : .2, w = (R() - .5) * .04;
      put(curveTube([[sx * r * .85, y + .03, sz * r * .9], [sx * (r + .02), y - .06, sz * (r + .02)], [sx * (r + .015) + w, y - L * .6, sz * (r + .02) - .01], [sx * (r + .03) - w, y - L, sz * (r + .03) - .01]], .018, .012, 12, 6));
      if (i % 4 === 1) X.mesh(new THREE.TorusGeometry(.017, .006, 6, 12).rotateX(Math.PI / 2), X.gold, head, sx * (r + .015) + w, y - L * .6, sz * (r + .02) - .01);
    }
  },
  function sideBraid(X, head, put) {
    put(curveTube([[-.13, .19, -.04], [-.06, .12, -.16], [.07, .05, -.16], [.14, -.03, -.06]], .05, .036, 20, 9));
    for (let i = 0; i < 9; i++) { const t = i / 8; put(new THREE.SphereGeometry(.036 - t * .013, 10, 8).scale(1.1, 1.05, .95), .145 + .03 * t + .01 * (i % 2 ? 1 : -1), -.04 - i * .043, -.01 + .17 * Math.min(1, t * 1.8)); }
    X.mesh(new THREE.TorusGeometry(.022, .008, 6, 16).rotateX(Math.PI / 2), X.gold, head, .175, -.4, .16);
    put(new THREE.ConeGeometry(.022, .07, 8).rotateX(Math.PI), .175, -.44, .16);
  },
  function wildMane(X, head, put, top) {
    const R = seeded(41);
    for (let i = 0; i < 54; i++) {
      const a = lerp(1.15, Math.PI * 2 - 1.15, (i * .618) % 1), q = lerp(top ? .75 : 1.3, 1.95, (i % 6) / 5), sx = Math.sin(a), sz = Math.cos(a), r = .15 * Math.sin(q), y = .115 + Math.cos(q) * .175, L = .17 + R() * .13, out = .2 + R() * .04;
      put(curveTube([[sx * r, y + .012, sz * r], [sx * Math.min(out, r + .045), y - .035, sz * Math.min(out, r + .045)], [sx * out, y - L * .55, sz * out - .01], [sx * (out + .035), y - L, sz * (out + .035) - .015]], .036, .004, 16, 7));
    }
  }
];

// ============================================================ MORE FACES
MORE_FACES.push(
  function monocle(X, head) {
    const { mesh, gold, plain } = X;
    mesh(new THREE.TorusGeometry(.037, .006, 8, 30), gold, head, .053, .141, .16).rotation.y = .25;
    mesh(new THREE.CircleGeometry(.035, 24), plain('#dff2ff', { transparent: true, opacity: .25, roughness: .05, metalness: .2, depthWrite: false }), head, .053, .141, .161).rotation.y = .25;
    mesh(curveTube([[.088, .13, .15], [.125, .05, .13], [.13, -.04, .13], [.1, -.1, .15]], .0035, .0035, 18, 5), gold, head);
    const m = curveTube([[0, .083, .163], [.045, .074, .158], [.08, .085, .142], [.088, .108, .136]], .013, .004, 14, 6);
    if (!X.k.form) { mesh(m, X.hair, head); mesh(mirrored(m), X.hair, head); }
  },
  function freckles(X, head) {
    const spot = X.plain(new THREE.Color(X.C('skin')).multiplyScalar(.55), { roughness: .7 }), R = seeded(8);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) X.mesh(new THREE.SphereGeometry(.0032 + R() * .002, 6, 5), spot, head, ...onFace(s * (.022 + R() * .062), .08 + R() * .038, .0005)).castShadow = false;
  },
  function thirdEye(X, head) {
    const at = onFace(0, .218, .004), dark = X.plain('#120c14', { roughness: .4 });
    X.mesh(new THREE.TorusGeometry(.024, .0055, 6, 26).scale(1, .75, 1), X.gold, head, ...at);
    X.mesh(new THREE.SphereGeometry(.02, 14, 10).scale(1, .7, .5), X.eyeM, head, ...at).castShadow = false;
    X.mesh(new THREE.SphereGeometry(.0075, 8, 6).scale(.7, 1.4, .6), dark, head, at[0], at[1], at[2] + .009);
    for (const a of [-.9, -.45, 0, .45, .9]) X.mesh(new THREE.OctahedronGeometry(.0075).scale(.6, 1.5, .5), X.glow, head, ...onFace(Math.sin(a) * .05, .218 + Math.cos(a) * .038, .004)).rotation.z = -a;
  },
  function blindfold(X, head) {
    const cloth = X.M('cloth', X.C('c2'), { side: THREE.DoubleSide }), { mesh } = X;
    mesh(X.tile(bent(lathe([[.155, .11], [.16, .126], [.161, .158], [.157, .182]], 48), (x, y, z) => [x * .95, y + .003 * Math.sin(x * 60), z * 1.02]), 1, .15), cloth, head);
    mesh(new THREE.SphereGeometry(.026, 10, 8), cloth, head, 0, .145, -.162);
    for (const s of [-1, 1]) mesh(curveTube([[s * .01, .145, -.17], [s * .035, .07, -.2], [s * .05, -.05, -.19]], .015, .01, 12, 6), cloth, head);
    mesh(faceLine([[-.03, .143], [0, .152], [.03, .143]], .004), X.glow, head, 0, 0, .024).castShadow = false;
  },
  function halfMask(X, head) {
    const { mesh } = X, plate = polished(X, '#e8b64c', .25), dark = X.plain('#0c090d', { roughness: .7 });
    mesh(facePatch((u, w) => { const y = .035 + w * .205; return [u * (.125 - Math.pow(Math.abs(w - .5) * 2, 3) * .035), y]; }, .023, 16, 18), plate, head);
    mesh(faceLine([[0, .04], [0, .12], [0, .235]], .0045), plate, head, 0, 0, .016);
    mesh(new THREE.SphereGeometry(.026, 14, 10).scale(1.3, .75, .5), dark, head, .053, .142, .148);
    mesh(new THREE.SphereGeometry(.014, 10, 8).scale(1.4, .7, .6), X.eyeM, head, .053, .142, .16).castShadow = false;
    for (const L of [[[.03, .195], [.06, .21], [.09, .195]], [[.05, .1], [.075, .075], [.07, .05]], [[.085, .125], [.1, .1], [.092, .075]]]) mesh(faceLine(L, .0035), X.gold, head, 0, 0, .023);
  },
  function goldenTears(X, head) {
    const gold = polished(X, '#f0c050', .2);
    for (const s of [-1, 1]) {
      X.mesh(faceLine([[s * .052, .122], [s * .056, .08], [s * .05, .03]], .0055), gold, head);
      X.mesh(faceLine([[s * .068, .12], [s * .075, .088], [s * .071, .062]], .004), gold, head);
      X.mesh(new THREE.SphereGeometry(.0095, 10, 8).scale(1, 1.4, .7), gold, head, ...onFace(s * .05, .022, .003));
      X.mesh(new THREE.SphereGeometry(.007, 10, 8).scale(1, 1.4, .7), gold, head, ...onFace(s * .071, .056, .003));
    }
  }
);

// ============================================================ MORE HEADWEAR, numbers 24 to 31
for (const n of [26, 27, 30]) OVER_HAIR.add(n);
MORE_HATS.push(
  function antlers(X, hat) {
    const { mesh, leather, glow } = X, bone = X.plain('#8d6a47', { roughness: .7 });
    mesh(new THREE.TorusGeometry(.163, .011, 8, 44).rotateX(Math.PI / 2), leather, hat, 0, .055, 0);
    for (const s of [-1, 1]) {
      mesh(horn(s, [[.09, .08, 0], [.17, .2, -.04], [.27, .32, -.04], [.28, .48, .03]], .026), bone, hat);
      mesh(horn(s, [[.15, .17, -.035], [.14, .26, .05], [.15, .31, .09]], .017), bone, hat);
      mesh(horn(s, [[.22, .26, -.045], [.19, .37, -.05], [.2, .44, -.03]], .015), bone, hat);
      mesh(horn(s, [[.265, .33, -.035], [.35, .39, -.02], [.38, .46, .01]], .015), bone, hat);
      const leaf = mesh(new THREE.OctahedronGeometry(.018).scale(.8, 1.5, .8), glow, hat, s * .27, .235, -.04);
      leaf.castShadow = false;
      mesh(new THREE.CylinderGeometry(.002, .002, .06, 4), leather, hat, s * .27, .285, -.04);
    }
  },
  function catEars(X, hat) {
    const pink = X.plain('#e8909f', { roughness: .8 });
    for (const s of [-1, 1]) {
      const g = fixed(X, hat, s * .095, .105, -.005);
      g.rotation.set(-.08, s * .15, -s * .3);
      X.mesh(bent(new THREE.ConeGeometry(.06, .14, 20, 6), (x, y, z) => [x, y, z * .45 - .35 * (y + .07) * (y + .07)]), X.hair, g, 0, .045, 0);
      X.mesh(bent(new THREE.ConeGeometry(.038, .095, 16, 4), (x, y, z) => [x, y, z * .3 - .35 * (y + .07) * (y + .07)]), pink, g, 0, .033, .018);
    }
  },
  function tricorn(X, hat) {
    const { mesh } = X, felt = X.M('cloth', X.C('c1'), { side: THREE.DoubleSide });
    mesh(X.tile(lathe([[.163, .02], [.168, .07], [.15, .135], [.09, .165], [0, .172]], 44), 1, .4), felt, hat);
    const turned = (x, y, z) => { const a = Math.atan2(x, z), r = Math.hypot(x, z), t = clamp((r - .165) / .17, 0, 1), up = .5 - .5 * Math.cos((a + Math.PI) * 3 + Math.PI), k = 1 - .34 * up * t; return [x * k, y + t * .17 * up - .015 * t, z * k]; };
    mesh(X.tile(bent(lathe([[.15, .035], [.2, .03], [.26, .03], [.335, .03]], 96), turned), 2, .3), felt, hat);
    const edge = [];
    for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; edge.push(turned(Math.sin(a) * .335, .03, Math.cos(a) * .335)); }
    mesh(ringTube(edge, .008), X.gold, hat);
    const f = mesh(feather(.3, .08, 'x'), X.plain(X.C('c2'), { roughness: .8 }), hat, .16, .1, -.04);
    f.rotation.set(-.9, 0, -.25);
    mesh(new THREE.OctahedronGeometry(.024), X.glow, hat, .17, .1, -.02);
  },
  function fez(X, hat) {
    const { mesh, gold } = X, felt = X.M('cloth', X.C('c1'), { side: THREE.DoubleSide }), g = fixed(X, hat, 0, .03, -.01);
    g.rotation.set(-.08, 0, -.1);
    mesh(X.tile(lathe([[.163, 0], [.158, .06], [.135, .2], [.125, .208], [0, .21]], 44), 1, .4), felt, g);
    mesh(new THREE.TorusGeometry(.164, .009, 8, 44).rotateX(Math.PI / 2), gold, g, 0, .012, 0);
    mesh(new THREE.SphereGeometry(.016, 10, 8), gold, g, 0, .215, 0);
    mesh(curveTube([[0, .216, 0], [.08, .225, .02], [.142, .2, .035], [.158, .12, .04]], .005, .005, 18, 5), gold, g);
    mesh(new THREE.ConeGeometry(.024, .09, 12), gold, g, .16, .085, .04);
  },
  function laurel(X, hat) {
    const { mesh, gold } = X;
    mesh(new THREE.TorusGeometry(.17, .006, 6, 44).rotateX(Math.PI / 2), gold, hat, 0, .05, 0);
    for (const s of [-1, 1]) for (let i = 0; i < 11; i++) for (const up of [-1, 1]) {
      const a = s * (.22 + i * .26), g = fixed(X, hat, Math.sin(a) * .175, .05 + up * .016, Math.cos(a) * .175);
      g.rotation.y = a;
      const leaf = mesh(new THREE.SphereGeometry(.036, 10, 8).scale(1, .4, .18), gold, g, -s * .012, up * .008, .006);
      leaf.rotation.z = -s * up * .55;
    }
  },
  function candleCrown(X, hat) {
    const { mesh, glow } = X, iron = polished(X, '#3a3742', .45), wax = X.plain('#f3ead2', { roughness: .5 });
    mesh(lathe([[.163, .03], [.17, .03], [.17, .07], [.163, .07]], 44), iron, hat);
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2, L = .1 + (i * 3 % 4) * .022, x = Math.sin(a) * .178, z = Math.cos(a) * .178;
      mesh(new THREE.CylinderGeometry(.031, .017, .018, 14), iron, hat, x, .072, z);
      mesh(new THREE.CylinderGeometry(.018, .02, L, 12), wax, hat, x, .08 + L / 2, z);
      mesh(new THREE.CapsuleGeometry(.007, .03, 3, 6), wax, hat, x * 1.09, .06 + L * .8, z * 1.09);
      mesh(lathe([[0, 0], [.012, .011], [.01, .028], [0, .055]], 10), glow, hat, x, .084 + L, z).castShadow = false;
    }
  },
  function bandana(X, hat) {
    const cloth = X.M('cloth', X.C('c1'), Object.assign({ side: THREE.DoubleSide }, X.em), X.dyed('c1')), { mesh } = X;
    mesh(X.tile(bent(lathe([[.163, -.01], [.171, .03], [.158, .09], [.11, .135], [.055, .155], [0, .16]], 56), (x, y, z) => { const back = clamp(-z / .17, 0, 1); return [x, y - .05 * back, z * 1.03 + .004 * Math.sin(y * 90)]; }), .8, .4), cloth, hat);
    mesh(new THREE.SphereGeometry(.03, 12, 8).scale(1.2, .9, 1), cloth, hat, 0, -.02, -.18);
    for (const s of [-1, 1]) mesh(bent(new THREE.PlaneGeometry(.07, .24, 3, 8), (x, y) => { const t = .5 - y / .24; return [s * (.015 + t * .06) + x * (.5 + t * .8), -.03 - t * .2, -.19 - .04 * Math.sin(t * 3)]; }), cloth, hat);
  },
  function flameCrown(X, hat) {
    const { mesh, gold, glow } = X, inner = X.plain('#fff2c8', { emissive: new THREE.Color('#fff2c8'), emissiveIntensity: 2.2 });
    mesh(lathe([[.163, .035], [.171, .035], [.171, .062], [.163, .062]], 44), gold, hat);
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * Math.PI * 2, L = i === 0 ? .26 : i % 2 ? .13 : .19, g = fixed(X, hat, Math.sin(a) * .168, .055, Math.cos(a) * .168);
      g.rotation.y = a;
      const lick = k => bent(lathe([[0, 0], [.027 * k, L * .16], [.021 * k, L * .45], [.009 * k, L * .78], [0, L * k]], 8), (x, y, z) => [x + .02 * Math.sin(y / L * 5 + i), y, z * .6 + y * .12]);
      mesh(lick(1), glow, g).castShadow = false;
      mesh(lick(.5), inner, g, 0, .004, .012).castShadow = false;
    }
  }
);

// ============================================================ MORE BACKS, numbers 14 to 17
MORE_BACKS.push(
  function roundShield(X, z) {
    const { mesh, gold, glow } = X, g = fixed(X, X.chest, 0, .16, z - .05), wood = X.M('wood', '#a8805c'), paint = X.plain(X.C('c1'), { roughness: .6 }), iron = polished(X, X.C('met'), .4);
    mesh(new THREE.SphereGeometry(.6, 44, 10, 0, Math.PI * 2, 0, .6).scale(1, .55, 1).rotateX(-Math.PI / 2).translate(0, 0, .27), wood, g);
    for (let i = 0; i < 4; i++) { const S = new THREE.CircleGeometry(.29, 14, i * Math.PI / 2, Math.PI / 4); mesh(bent(S, (x, y) => [-x, y, -.064 + (x * x + y * y) * .45]), paint, g); }
    mesh(new THREE.TorusGeometry(.33, .022, 8, 56), iron, g, 0, 0, -.004);
    mesh(new THREE.SphereGeometry(.085, 24, 12).scale(1, 1, .7), iron, g, 0, 0, -.06);
    mesh(new THREE.OctahedronGeometry(.032), glow, g, 0, 0, -.125);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mesh(new THREE.SphereGeometry(.013, 8, 6), gold, g, Math.sin(a) * .33, Math.cos(a) * .33, -.024); }
  },
  function clockworkWings(X, z) {
    const { mesh, gold, glow } = X, steelM = polished(X, '#aab2bd', .32);
    const cog = (r, n) => { const S = new THREE.Shape(); for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * Math.PI * 2, q = i % 4 < 2 ? r : r * .8; S[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } S.closePath(); const h = new THREE.Path(); h.absarc(0, 0, r * .42, 0, Math.PI * 2, true); S.holes.push(h); return new THREE.ExtrudeGeometry(S, { depth: .018, bevelEnabled: false, curveSegments: 14 }); };
    return { wings: [-1, 1].map(s => {
      const g = joint(X.chest, s * .08, .26, z);
      mesh(curveTube([[0, 0, 0], [s * .2, .26, -.03], [s * .46, .38, -.05], [s * .8, .34, -.08]], .024, .012, 24, 8), gold, g);
      for (let i = 0; i < 7; i++) {
        const t = i / 6, L = lerp(.36, .6, Math.sin(t * 2.4)), f = mesh(bent(new THREE.BoxGeometry(.082, L, .01, 2, 6), (x, y, zz) => [x * (y < -L * .36 ? Math.max(.08, (y + L / 2) / (L * .14)) : 1), y - L / 2, zz]), i % 2 ? gold : steelM, g, s * lerp(.12, .78, t), lerp(.2, .35, Math.sin(t * 2)), -.05 - t * .03 - (i % 2) * .008);
        f.rotation.z = s * lerp(.05, .75, t);
      }
      mesh(cog(.085, 10), gold, g, s * .16, .2, -.09);
      mesh(cog(.055, 8), steelM, g, s * .29, .27, -.1);
      mesh(new THREE.SphereGeometry(.026, 12, 8), glow, g, s * .16, .2, -.085);
      return g;
    }) };
  },
  function sunburst(X, z) {
    const { mesh, gold, glow } = X, g = joint(X.chest, 0, .52, z - .1);
    mesh(new THREE.TorusGeometry(.34, .02, 10, 64), gold, g);
    mesh(new THREE.TorusGeometry(.29, .007, 6, 60), glow, g).castShadow = false;
    for (let i = 0; i < 20; i++) {
      const a = i / 20 * Math.PI * 2, L = i % 2 ? .14 : .25, c = mesh(new THREE.ConeGeometry(.026, L, 4).scale(1, 1, .4).translate(0, L / 2 + .35, 0), gold, g);
      c.rotation.z = a;
      if (i % 2 === 0) mesh(new THREE.OctahedronGeometry(.016), glow, g, -Math.sin(a) * .63, Math.cos(a) * .63, 0).castShadow = false;
    }
    return { spin: g };
  },
  function nineTails(X, z) {
    const tip = X.plain('#fbf6ec', { roughness: .95 }), { mesh, hair } = X;
    for (let i = 0; i < 9; i++) {
      const a = (i - 4) * .27, far = .95 - Math.abs(i - 4) * .045, line = new THREE.CatmullRomCurve3([v3(0, -.06, z + .02), v3(Math.sin(a) * .2, -.04, z - .17), v3(Math.sin(a) * .52, .24, z - .26 - (i % 2) * .05), v3(Math.sin(a) * far, .1 + Math.cos(a) * .62, z - .14 - (i % 2) * .05)]);
      const tail = (t0, t1, m) => {
        const cut = [];
        for (let k = 0; k <= 10; k++) cut.push(line.getPoint(lerp(t0, t1, k / 10)));
        const c = new THREE.CatmullRomCurve3(cut), g = new THREE.TubeGeometry(c, 16, 1, 9), p = g.attributes.position, q = v3();
        for (let k = 0; k <= 16; k++) { const t = lerp(t0, t1, k / 16), r = .014 + .072 * Math.pow(Math.sin(Math.pow(t, .8) * Math.PI), .8); c.getPointAt(k / 16, q); for (let j = 0; j <= 9; j++) { const n = k * 10 + j, w = r * (1 + .07 * Math.sin(k * 2.6 + j * 2)); p.setXYZ(n, q.x + (p.getX(n) - q.x) * w, q.y + (p.getY(n) - q.y) * w, q.z + (p.getZ(n) - q.z) * w); } }
        g.computeVertexNormals();
        mesh(g, m, X.chest);
      };
      tail(0, .76, hair);
      tail(.75, 1, tip);
    }
  }
);

// ============================================================ MORE SHOULDERS, numbers 8 to 10
const over = X => X.k.fit === 4 ? .075 : X.k.fit === 1 || X.k.fit === 7 ? .04 : 0;   // these outfits have tall plates of their own to clear
MORE_SHOULDERS.push(
  function epaulettes(X) {
    onShoulders(s => {
      const g = fixed(X, X.chest, s * .3, .49 + over(X), 0);
      g.rotation.z = -s * .22;
      X.mesh(new THREE.SphereGeometry(.13, 26, 10, 0, Math.PI * 2, 0, 1.5).scale(1.1, .34, 1), X.gold, g);
      X.mesh(new THREE.TorusGeometry(.13, .017, 8, 34).rotateX(Math.PI / 2).scale(1.1, 1, 1), X.gold, g);
      for (let i = 0; i < 18; i++) { const a = s * (-.35 + i / 17 * 3.84); X.mesh(new THREE.CapsuleGeometry(.0105, .085, 3, 6), X.gold, g, Math.sin(a) * .145, -.055, Math.cos(a) * .13); }
      X.mesh(new THREE.OctahedronGeometry(.026).scale(1, .6, 1), X.glow, g, 0, .05, 0);
    });
  },
  function flowers(X) {
    const pink = X.plain('#f06a9a', { roughness: .8 }), white = X.plain('#fbf4ea', { roughness: .8 }), leaf = X.plain('#3f8a45', { roughness: .8 });
    onShoulders(s => {
      const g = fixed(X, X.chest, s * .3, .455 + over(X), 0), up = v3(0, 0, 1);
      X.mesh(new THREE.SphereGeometry(.13, 16, 10, 0, Math.PI * 2, 0, 1.5).scale(1.1, .75, 1.1), leaf, g);
      for (let i = 0; i < 11; i++) {
        const a = i * 2.4, q = .15 + i * .115, d = v3(Math.sin(a) * Math.sin(q), Math.cos(q), Math.cos(a) * Math.sin(q));
        flower(X, i % 3 ? i % 3 === 1 ? pink : white : X.plain(X.C('c2'), { roughness: .8 }), X.gold, g, d.x * .15, d.y * .11, d.z * .15, .05).quaternion.setFromUnitVectors(up, d);
      }
      for (const z of [-.05, .04]) X.mesh(curveTube([[s * .1, .03, z], [s * .17, -.05, z * 1.4], [s * .17, -.16, z * 1.2]], .009, .003, 14, 5), leaf, g);
    });
  },
  function littleWings(X) {
    const white = X.plain('#f3efe6', { roughness: .8 });
    onShoulders(s => {
      const g = fixed(X, X.chest, s * .31, .47 + over(X), -.02);
      X.mesh(new THREE.SphereGeometry(.12, 22, 10, 0, Math.PI * 2, 0, 1.45).scale(1.05, .6, 1.1), polished(X, X.C('met')), g, 0, -.03, 0);
      for (let i = 0; i < 6; i++) { const f = X.mesh(feather(.3 - i * .034, .07, 'x'), white, g, s * (.06 + i * .008), .015, .02 - i * .012); f.rotation.set(-.45 - i * .24, 0, -s * (.35 + i * .06)); }
      X.mesh(new THREE.OctahedronGeometry(.03), X.glow, g, s * .075, .03, .06);
    });
  }
);

// ============================================================ MORE PATTERNS, numbers 20 to 27
MORE_PATTERNS.push(
  function polkaDots(g, w, h) { dots(w, h, 64, 42.7, (x, y) => { g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); }); },
  function hearts(g, w, h) {
    dots(w, h, 102.4, 73, (x, y, j) => {
      const r = j % 2 ? 17 : 23;
      g.beginPath();
      g.moveTo(x, y + r);
      g.bezierCurveTo(x - r * 1.7, y - r * .1, x - r * .9, y - r * 1.3, x, y - r * .4);
      g.bezierCurveTo(x + r * .9, y - r * 1.3, x + r * 1.7, y - r * .1, x, y + r);
      g.fill();
    });
  },
  function spiderWebs(g, w, h) {
    dots(w, h, 204.8, 170, (x, y) => {
      g.lineWidth = 2.5;
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 88, y + Math.sin(a) * 88); g.stroke(); }
      for (const r of [16, 32, 50, 68, 84]) { g.beginPath(); for (let i = 0; i <= 9; i++) { const a = i / 9 * Math.PI * 2, m = a - Math.PI / 9; if (!i) g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); else g.quadraticCurveTo(x + Math.cos(m) * r * .8, y + Math.sin(m) * r * .8, x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); }
    });
  },
  function checkerboard(g, w, h) { for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 * 32; x < w; x += 64) g.fillRect(x, y, 32, 32); },
  function watchingEyes(g, w, h) {
    dots(w, h, 128, 85, (x, y, j) => {
      const r = j % 3 === 1 ? 26 : 38;
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x, y - r, x + r, y); g.quadraticCurveTo(x, y + r, x - r, y); g.fill();
      g.fillStyle = '#000'; g.beginPath(); g.arc(x, y, r * .36, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, r * .09, r * .26, 0, 0, 7); g.fill();
      g.lineWidth = 3; for (const q of [-.6, -.3, 0, .3, .6]) { g.beginPath(); g.moveTo(x + q * r, y - r * .62); g.lineTo(x + q * r * 1.35, y - r * .92); g.stroke(); }
    });
  },
  function fallingLeaves(g, w, h, R) {
    for (let i = 0; i < 64; i++) {
      const x = 30 + R() * (w - 60), y = R() * h, r = 13 + R() * 14;
      g.save(); g.translate(x, y); g.rotate(R() * 6.3);
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -r * 1.4); g.quadraticCurveTo(r, -r * .3, 0, r * 1.2); g.quadraticCurveTo(-r, -r * .3, 0, -r * 1.4); g.fill();
      g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -r); g.lineTo(0, r); for (const q of [-.4, .1, .5]) { g.moveTo(0, r * q); g.lineTo(r * .4, r * (q - .35)); g.moveTo(0, r * q); g.lineTo(-r * .4, r * (q - .35)); } g.stroke();
      g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(0, r * 1.1); g.lineTo(0, r * 1.6); g.stroke(); g.restore();
    }
  },
  function tigerStripes(g, w, h, R) {
    for (let j = 0; j < 14; j++) for (let i = 0; i < 6; i++) {
      const x = (i + (j % 2) * .5) * w / 6, y = 20 + j * 37, L = 60 + R() * 40, t = 9 + R() * 6, d = R() < .5 ? 1 : -1;
      g.beginPath(); g.moveTo(x - L, y); g.quadraticCurveTo(x, y + d * 22 - t, x + L, y + d * 8); g.quadraticCurveTo(x, y + d * 22 + t, x - L, y); g.fill();
    }
  },
  function musicNotes(g, w, h) {
    g.globalAlpha = .45; for (const y0 of [90, 250, 410]) for (let i = 0; i < 5; i++) g.fillRect(0, y0 + i * 15, w, 2.5); g.globalAlpha = 1;
    for (const y0 of [90, 250, 410]) for (let i = 0; i < 12; i++) {
      const x = 40 + i * w / 12, y = y0 + 12 + (i * 5 % 7) * 7;
      g.beginPath(); g.ellipse(x, y, 12, 8.5, -.4, 0, 7); g.fill(); g.fillRect(x + 8, y - 52, 4, 52);
      if (i % 3 === 0) { g.beginPath(); g.moveTo(x + 10, y - 52); g.quadraticCurveTo(x + 34, y - 36, x + 24, y - 14); g.quadraticCurveTo(x + 27, y - 30, x + 10, y - 38); g.fill(); }
      if (i % 3 === 1) { const n = y0 + 12 + ((i + 1) * 5 % 7) * 7; g.beginPath(); g.moveTo(x + 8, y - 52); g.lineTo(x + w / 12 + 12, n - 52); g.lineTo(x + w / 12 + 12, n - 43); g.lineTo(x + 8, y - 43); g.fill(); }
    }
  }
);
