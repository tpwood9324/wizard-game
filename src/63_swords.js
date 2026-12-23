// ============================================================ SWORDS
// The Spellblade's swords: one for each staff, in the same order, so a skin keeps its theme when you change school.
// The hand is at 0, the guard at about .15, and every blade ends near 1.2 so none of them looks longer than it hits.
const straight = () => [0, 0];
const upright = t => [0, lerp(.15, 1.2, t)];   // the line a straight blade follows
const point = (t, from) => t < from ? 1 : (1 - t) / (1 - from);   // full width up to from, then narrows to a tip

// A forged blade. axis(t) gives the middle of the blade as [x, y]. size(t) gives:
// l and r, how far the edges stand to the left and right; th, half its thickness; f, half the width of the groove down the middle.
// The ground edges and the flat are separate, so each can have its own metal. grain stretches the metal's texture across and along the blade;
// square keeps the cross-section level instead of turning it with the line
function forge(B, rows, axis, size, flat, edge, { square = false, grain = [9, 1.1] } = {}) {
  const parts = [[[], [], []], [[], [], []]];
  const rowsOf = [];
  for (let i = 0; i <= rows; i++) {
    const t = i / rows, [x, y] = axis(t), [x0, y0] = axis(Math.max(0, t - .01)), [x1, y1] = axis(Math.min(1, t + .01)), d = Math.hypot(x1 - x0, y1 - y0);
    const nx = square ? 1 : (y1 - y0) / d, ny = square ? 0 : -(x1 - x0) / d, { l, r, th, f = 0 } = size(t), g = Math.min(f, l * .5, r * .5);
    rowsOf.push([[-l, 0], [-l * .6, th], [-g, th], [-g * .5, th * .35], [g * .5, th * .35], [g, th], [r * .6, th], [r, 0]].map(([u, z]) => [x + nx * u, y + ny * u, z, u, t]));
  }
  for (const side of [1, -1]) for (let c = 0; c < 7; c++) {
    const [pos, uv, idx] = parts[c === 0 || c === 6 ? 1 : 0], base = pos.length / 3;
    for (const row of rowsOf) for (const p of [row[c], row[c + 1]]) { pos.push(p[0], p[1], p[2] * side); uv.push(p[3] * grain[0], p[4] * grain[1]); }
    for (let i = 0; i < rows; i++) { const a = base + i * 2, b = a + 2; side > 0 ? idx.push(a, a + 1, b + 1, a, b + 1, b) : idx.push(a, b + 1, a + 1, a, b, b + 1); }
  }
  B.add(gridGeo(...parts[0]), flat); B.add(gridGeo(...parts[1]), edge);
}
// bright ground steel for the edges
const keen = B => B.plain('#e8eef8', { metalness: .85, roughness: .36, emissive: '#54688c', emissiveIntensity: .55 });
// a glowing line let into both faces, x to the side of the axis and z out from the middle
function inlay(B, axis, t0, t1, w, z, x = 0) {
  for (const f of [-1, 1]) {
    const v = []; for (let i = 0; i <= 12; i++) { const [a, b] = axis(lerp(t0, t1, i / 12)); v.push([a + x, b, f * z]); }
    B.add(pipe(v, t => w * Math.sin(Math.min(1, t * 6) * 1.57) * Math.sin(Math.min(1, (1 - t) * 6) * 1.57) + .0002, 30, 5), B.gem);
  }
}
const swordGrip = B => grip(B, -.118, .108, .0175, straight);
const knob = (B, m, r = .03) => B.add(lathe([[0, -.195], [r * .45, -.192], [r * .95, -.172], [r, -.158], [r * .7, -.143], [.02, -.132], [.016, -.115]], 24), m);

const SWORDS = [
  // Runed longsword: broad and plain, with a line of runes down the groove and a guard that curls like the crook
  B => {
    const s = keen(B), size = t => ({ l: lerp(.05, .037, t) * point(t, .84), r: lerp(.05, .037, t) * point(t, .84), th: .012 * Math.min(1, (1 - t) * 7), f: t < .74 ? .015 : .015 * Math.max(0, (.8 - t) / .06) });
    forge(B, 44, upright, size, B.metal('#9fb0c8'), s);
    const rand = seeded(12);
    for (let i = 0; i < 9; i++) for (const f of [-1, 1]) {
      const y = .26 + i * .073, bar = (w, h, x, dy, a) => { B.add(new THREE.BoxGeometry(w, h, .003), B.gem, x, y + dy, f * .0058).rotation.z = a; };
      bar(.0034, .044, 0, 0, 0); for (let j = 0; j < 2; j++) { const q = (rand() * 3 | 0) - 1; bar(.0034, .02, (j ? 1 : -1) * .005, q * .012, (j ? 1 : -1) * (rand() < .5 ? .8 : -.8)); }
    }
    for (const q of [-1, 1]) {
      B.add(pipe([[0, .142, 0], [q * .07, .138, 0], [q * .135, .15, 0], [q * .175, .19, 0], [q * .168, .232, 0], [q * .136, .236, 0], [q * .128, .208, 0], [q * .146, .2, 0]], t => lerp(.0165, .0055, t), 46, 9), B.gold);
      B.add(new THREE.TorusGeometry(.0185, .0045, 6, 18).rotateY(Math.PI / 2), B.gold, q * .06, .139, 0);
    }
    B.add(lathe([[.02, .112], [.03, .12], [.034, .14], [.03, .162], [.02, .17], [0, .172]], 20).scale(1.5, 1, 1), B.gold);
    for (const f of [-1, 1]) { B.add(stone(.017, .02), B.gem, 0, .142, f * .03).rotation.x = f * 1.57; B.add(new THREE.TorusGeometry(.019, .004, 6, 20), B.gold, 0, .142, f * .033); }
    swordGrip(B); knob(B, B.gold); B.add(stone(.012), B.gem, 0, -.2, 0);
    const C = B.joint(B.staff, 0, -.192, 0); B.add(pipe([[0, 0, 0], [.004, -.03, 0], [0, -.066, 0]], flat(.0024), 6, 5), B.leather, 0, 0, 0, C); B.add(new THREE.SphereGeometry(.0085, 10, 8), B.gold, 0, -.052, 0, C); B.add(stone(.0105, .02), B.gem, 0, -.084, 0, C);
    return (t, k) => dangle(C, Math.sin(t * 1.9) * .15, Math.sin(t * 2.3) * .2 + k * .6);
  },

  // Crystal edge: a blade grown, not forged, held in gold claws
  B => {
    // the outline is a run of broken steps, different on each side
    const L = [.036, .05, .042, .054, .044, .05, .038, .042, .028, 0], R = [.036, .044, .054, .046, .055, .04, .046, .032, .03, 0], at = (A, t) => { const q = t * 9, i = Math.min(8, Math.floor(q)); return lerp(A[i], A[i + 1], q - i); };
    const core = [], pos = [], uv = [], idx = []; for (let i = 0; i <= 9; i++) { const t = i / 9, y = lerp(.17, 1.2, t), th = .027 * Math.min(1, (1 - t) * 4), x = (at(L, t) - at(R, t)) * -.35 + (i % 2 ? .006 : -.006) * (i < 9); core.push([[-at(L, t), y + .012 * (i % 3 - 1) * (i < 9), 0], [x, y, th], [at(R, t), y - .014 * (i % 2) * (i < 9), 0], [x, y, -th]]); }
    core.forEach(row => row.forEach(p => { pos.push(...p); uv.push(p[0] * 3, p[1] * 3); }));
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4; idx.push(a, b, b + 4, a, b + 4, a + 4); }
    B.add(facet(gridGeo(pos, uv, idx)), B.ice);
    for (const [x, z, h, a] of [[-.034, .008, .2, .3], [.036, -.006, .24, -.26], [-.02, -.016, .15, .2], [.018, .017, .17, -.16], [-.05, 0, .11, .62], [.052, 0, .12, -.6]]) B.add(crystal(.0165, h, 5), B.gem, x, .165, z).rotation.z = a;
    B.add(lathe([[.019, .108], [.03, .118], [.026, .13], [.04, .15], [.052, .172], [.05, .182], [0, .18]], 26).scale(1.25, 1, .8), B.gold);
    for (const s of [-1, 1]) {
      B.add(pipe([[s * .03, .15, 0], [s * .09, .143, 0], [s * .15, .165, 0], [s * .182, .22, 0]], t => .0145 * Math.pow(1 - t, .6) + .0004, 26, 8), B.gold);
      for (const f of [-1, 1]) B.add(pipe([[s * .022, .165, f * .03], [s * .032, .21, f * .036], [s * .028, .26, f * .03], [s * .014, .295, f * .019]], t => .0075 * Math.sqrt(1 - t) + .0003, 16, 6), B.gold);
      B.add(crystal(.013, .062, 6), B.gem, s * .112, .16, 0).rotation.z = -s * .35;
    }
    swordGrip(B); knob(B, B.gold, .024); B.add(crystal(.021, .075, 6).rotateX(Math.PI), B.gem, 0, -.182, 0);
    const O = B.joint(B.staff, 0, .4, 0); for (let i = 0; i < 4; i++) B.add(stone(.008, .02), B.gem, ...polar(.09, i * 1.571, (i % 2 - .5) * .16), O);
    return (t, k) => { O.rotation.y = t * 1.2; O.position.y = .42 + Math.sin(t * 1.3) * .03 + k * .3; };
  },

  // Star rapier: a slim blade that springs from a turning gimbal
  B => {
    const s = keen(B), up = t => [0, lerp(.29, 1.2, t)], w = t => lerp(.027, .011, t) * point(t, .93);
    forge(B, 40, up, t => ({ l: w(t), r: w(t), th: lerp(.013, .008, t) * Math.min(1, (1 - t) * 9), f: .006 * (t < .55) }), B.metal('#a7b4cc'), s);
    inlay(B, up, .04, .56, .0032, .006);
    for (let i = 0; i < 3; i++) B.add(new THREE.TorusGeometry(.03 - i * .004, .0036, 6, 24).rotateX(Math.PI / 2).scale(1, 1, .62), B.gold, 0, .325 + i * .03, 0);
    // the ring that carries it all, with arms like a compass
    B.add(new THREE.TorusGeometry(.078, .0075, 8, 44).scale(1, 1, 1.4), B.gold, 0, .205, 0);
    B.add(lathe([[.02, .1], [.028, .108], [.022, .122], [.014, .132], [0, .133]], 20), B.gold); B.add(lathe([[0, .274], [.02, .278], [.03, .292], [.024, .312], [0, .314]], 20).scale(1, 1, .62), B.gold);
    for (const q of [-1, 1]) {
      B.add(pipe([[q * .083, .205, 0], [q * .13, .205, 0], [q * .19, .205, 0]], t => .0095 * (1 - t) + .0004, 16, 8), B.gold);
      B.add(new THREE.OctahedronGeometry(.0125), B.gem, q * .112, .205, .0); B.add(new THREE.SphereGeometry(.0125, 12, 8), B.gold, q * .086, .205, 0);
      for (const v of [-1, 1]) B.add(pipe([[q * .058, .205 + v * .058, 0], [q * .078, .205 + v * .078, 0], [q * .094, .205 + v * .094, 0]], t => .006 * (1 - t) + .0003, 8, 6), B.gold);
    }
    // a swept bow that guards the knuckles
    B.add(pipe([[.055, .152, .008], [.088, .1, .012], [.092, .01, .012], [.065, -.09, .008], [.016, -.15, 0]], flat(.0055), 34, 7), B.gold);
    const R1 = B.joint(B.staff, 0, .205, 0), R2 = B.joint(R1);
    B.add(new THREE.TorusGeometry(.062, .0042, 8, 40).scale(1, 1, 1.9), B.gold, 0, 0, 0, R1); B.add(new THREE.TorusGeometry(.049, .0038, 8, 36).scale(1, 1, 1.9), B.gold, 0, 0, 0, R2);
    B.add(new THREE.SphereGeometry(.031, 22, 16), B.gem, 0, .205, 0);
    swordGrip(B); knob(B, B.gold, .026); B.add(new THREE.SphereGeometry(.0125, 12, 8), B.gem, 0, -.2, 0);
    return (t, k) => { R1.rotation.x = t * .9; R2.rotation.y = t * 1.5 + k * 3; };
  },

  // Bonecleaver: a notched butcher's blade that grows out of a horned skull
  B => {
    const s = keen(B), b = B.plain('#e4d8bc', { roughness: .55 }), up = t => [.004, lerp(.24, 1.19, t)];
    // the left edge is chipped, the right one swells and then cuts back to a hooked point
    const chip = t => [.2, .33, .47, .62, .74].reduce((a, c, i) => a - .015 * Math.max(0, 1 - Math.abs(t - c) / (.022 + i % 2 * .008)), 0);
    forge(B, 96, up, t => ({ l: Math.max(0, lerp(.044, .056, t) * point(t, .9) + chip(t)), r: (lerp(.036, .078, Math.pow(t, 1.4)) + .006 * Math.sin(t * 9)) * Math.pow(point(t, .8), .75), th: .013 * Math.min(1, (1 - t) * 8), f: 0 }), B.metal('#77747c'), s, { grain: [3.5, 3.5] });
    for (const f of [-1, 1]) for (let i = 0; i < 5; i++) { const y = .42 + i * .115; B.add(pipe([[-.018, y, f * .0125], [.004, y + .022, f * .0135], [.03, y + .034, f * .0125]], t => .0036 * Math.sin(t * 3.14) + .0002, 10, 5), B.gem); }
    const S = new THREE.Group(); S.scale.setScalar(.8); S.position.y = .2; B.staff.add(S); const J = skullHead(B, S, 0, b);
    // the grip is backbone, bound in leather, ending in a knuckle
    for (let i = 0; i < 3; i++) B.add(lathe([[0, -.012], [.017, -.012], [.022, -.007], [.015, 0], [.022, .007], [.017, .012], [0, .012]], 14), b, 0, .118 + i * .024 - .004, 0);
    swordGrip(B); B.add(lathe([[0, -.205], [.012, -.202], [.02, -.18], [.017, -.15], [.02, -.13], [.016, -.115]], 16), b); for (const q of [-1, 1]) B.add(new THREE.SphereGeometry(.0205, 14, 10), b, q * .0155, -.186, 0);
    return (t, k) => { J.rotation.x = .06 + Math.max(0, Math.sin(t * .9)) * .04 + k * .5; };
  },

  // Thornleaf: a leaf-shaped blade with glowing veins, wound in briar
  B => {
    const s = B.plain('#dcebc8', { metalness: .7, roughness: .38, emissive: '#4d6a34', emissiveIntensity: .45 }), w = B.wood('#a89a6c'), g1 = B.plain('#6f9f34', { side: THREE.DoubleSide, roughness: .55 }), g2 = B.plain('#a3bf4a', { side: THREE.DoubleSide, roughness: .55 });
    const wide = t => (.03 + .046 * Math.pow(Math.sin(Math.min(1, Math.max(0, t - .06) / .94) * Math.PI), 1.15) * (1 + .35 * t)) * Math.pow(point(t, .78), .85);
    forge(B, 48, upright, t => ({ l: wide(t), r: wide(t), th: .0125 * Math.min(1, (1 - t) * 6), f: .005 }), B.metal('#8fa873'), s);
    inlay(B, upright, .12, .92, .0036, .0055);
    for (const f of [-1, 1]) for (const q of [-1, 1]) for (let i = 0; i < 6; i++) { const y = .4 + i * .098, h = wide((y - .15) / 1.05) * .58; B.add(pipe([[q * .003, y, f * .0115], [q * h * .55, y + .028, f * .0128], [q * h, y + .062, f * .012]], t => .0026 * (1 - t) + .0002, 10, 5), B.gem); }
    // briar: two stems up from the pommel, round the guard and on to the blade
    for (let q = 0; q < 2; q++) {
      const v = []; for (let i = 0; i <= 20; i++) { const t = i / 20, a = q * 3.14 + t * 9.5, y = lerp(.12, .47, t), x = Math.cos(a) * lerp(.032, .046, t), z = Math.sin(a) * lerp(.032, .02, t); v.push([x, y, z]); }
      B.add(pipe(v, (t, a) => .0078 * Math.min(1, (1 - t) * 5) * (1 + .15 * Math.sin(a * 2 + t * 30)) + .0003, 64, 6), w);
      for (let i = 3; i < 19; i += 3) { const [x, y, z] = v[i], o = B.add(new THREE.ConeGeometry(.0042, .02, 5), w, x * 1.18, y, z * 1.3); o.quaternion.setFromUnitVectors(v3(0, 1, 0), v3(x, .012, z).normalize()); }
      growLeaf(B, q ? g1 : g2, ...v[13], q * 3.14 + 6.2, .7, .05); growLeaf(B, q ? g2 : g1, ...v[18], q * 3.14 + 8.6, .9, .042);
    }
    for (const q of [-1, 1]) {
      B.add(pipe([[0, .135, 0], [q * .06, .13, .004], [q * .115, .15, 0], [q * .165, .142, -.004], [q * .195, .165, 0]], (t, a) => lerp(.0165, .002, t) * (1 + .13 * Math.sin(a * 3 + t * 20)), 36, 8), w);
      B.add(pipe([[q * .1, .147, 0], [q * .125, .18, .006], [q * .13, .205, .004]], taper(.007, .001), 8, 6), w);
      const out = q > 0 ? 0 : 3.14; growLeaf(B, g1, q * .195, .165, 0, out, .5, .06); growLeaf(B, g2, q * .13, .203, .004, out + .5, 1.3, .055); growLeaf(B, g1, q * .15, .145, 0, out - .7, -.3, .05); growLeaf(B, g2, q * .075, .14, .012, out + 1, -.5, .046);
    }
    B.add(new THREE.SphereGeometry(.03, 16, 12).scale(1.1, .9, 1), w, 0, .138, 0); for (const f of [-1, 1]) B.add(new THREE.SphereGeometry(.0135, 14, 10), B.gem, 0, .14, f * .028);
    swordGrip(B); B.add(pipe([[0, -.11, 0], [0, -.15, 0], [.006, -.182, 0], [.028, -.196, .004], [.036, -.175, .008], [.022, -.165, .012]], t => lerp(.019, .005, t), 26, 8), w);
  },

  // Split blade: two half blades with a line of raw magic burning in the gap
  B => {
    const s = keen(B), m = B.metal('#8c9cb4');
    for (const q of [-1, 1]) {
      const ax = t => [q * (.026 + .012 * Math.sin(t * 2.6)), lerp(.17, q > 0 ? 1.2 : 1.13, t)], out = t => (.036 + .014 * Math.sin(t * 3.0)) * point(t, .8), inn = t => .0125 * point(t, .86);
      forge(B, 44, ax, t => q > 0 ? { l: inn(t), r: out(t), th: .0115 * Math.min(1, (1 - t) * 7) } : { l: out(t), r: inn(t), th: .0115 * Math.min(1, (1 - t) * 7) }, m, s);
      for (const [y, d] of [[.3, .02], [.52, .014]]) B.add(pipe([[q * .016, y, 0], [q * .002, y + .014, 0]], flat(.0055), 4, 6), B.gold);
      // wings for a guard
      for (let i = 0; i < 4; i++) B.add(pipe([[q * .02, .15 - i * .006, 0], [q * (.075 + i * .004), .148 - i * .014, 0], [q * (.135 - i * .014), .186 - i * .026, 0], [q * (.182 - i * .026), .25 - i * .04, 0]], t => (.0105 - i * .001) * Math.pow(1 - t, .6) + .0004, 24, 7), B.gold);
      B.add(new THREE.SphereGeometry(.0085, 10, 8), B.gold, q * .036, .15, .028); B.add(new THREE.SphereGeometry(.0085, 10, 8), B.gold, q * .036, .15, -.028);
    }
    const beam = B.joint(B.staff, 0, .22, 0); B.add(rod(0, .84, 40, 8, y => (.0055 + .002 * Math.sin(y * 40)) * Math.min(1, (.84 - y) * 7) + .0003), B.gem, 0, 0, 0, beam);
    B.add(lathe([[.019, .106], [.03, .116], [.027, .13], [.04, .148], [.043, .162], [.032, .178], [.018, .186], [0, .187]], 26).scale(1.15, 1, .85), B.gold);
    for (const f of [-1, 1]) B.add(facet(new THREE.LatheGeometry([[0, -.024], [.013, -.004], [.013, .004], [0, .03]].map(q => new THREE.Vector2(...q)), 6)), B.gem, 0, .152, f * .034);
    swordGrip(B); knob(B, B.gold, .024); for (const q of [-1, 1]) B.add(pipe([[q * .012, -.165, 0], [q * .036, -.185, 0], [q * .03, -.222, 0], [q * .008, -.245, 0]], t => .0085 * Math.sqrt(1 - t) + .0003, 16, 7), B.gold); B.add(stone(.0105, .018), B.gem, 0, -.212, 0);
    return (t, k) => { const q = 1 + Math.sin(t * 17) * .12 + Math.sin(t * 7.3) * .1 + k * 1.1; beam.scale.set(q, 1, q); beam.rotation.y = t * 3; };
  },

  // Dragon fang: one great curved tooth, set in a scaled claw
  B => {
    const hide = B.plain('#3d5148', { roughness: .42, metalness: .15 }), horn = B.plain('#e2d3ae', { roughness: .4 }), edge = B.plain('#fff3d8', { roughness: .25, emissive: '#6b5a38', emissiveIntensity: .4 });
    const ax = t => [.012 - .15 * Math.pow(t, 2.1) + .035 * Math.sin(t * 3.14), lerp(.16, 1.18, t)], w = t => Math.pow(point(t, .35), .75);
    forge(B, 48, ax, t => ({ l: .036 * w(t), r: (.044 + .022 * Math.sin(Math.min(1, t * 1.8) * 3.14)) * w(t), th: .0165 * Math.pow(1 - t, .5), f: .007 * (1 - t) }), horn, edge);
    inlay(B, ax, .08, .8, .0036, .009);
    // spines down the back
    for (let i = 0; i < 8; i++) { const t = .12 + i * .092, [x, y] = ax(t), o = B.add(new THREE.ConeGeometry(.0125 * (1 - t * .5), .066 * (1 - t * .5), 7).scale(1, 1, .7), hide, x - .036 * w(t) - .014, y + .008, 0); o.rotation.z = .95; }
    // scales climb from the grip into a fist that holds the fang
    B.add(rod(.1, .235, 32, 32, (y, a) => {
      const t = (y - .1) / .135, row = t * 7, i = Math.floor(row), u = a / 6.2832 * 8 + (i % 2) * .5, c = Math.abs(u - Math.floor(u) - .5) * 2;
      return .023 + .022 * Math.sin(Math.min(1, t * 1.5) * 1.57) - .008 * t * t + .0075 * (1 - (row - i) * .9) * Math.max(0, 1 - Math.pow(c, 1.5));
    }).scale(1.2, 1, .85), hide);
    for (const q of [-1, 1]) for (const f of [-1, 1]) {
      B.add(pipe([[q * .024, .19, f * .024], [q * .042, .235, f * .04], [q * .04, .285, f * .038], [q * .026, .32, f * .026]], (t, a) => .0128 * (1 + .18 * Math.exp(-(((t - .45) / .12) ** 2))) * Math.min(1, (1 - t) * 10 + .3), 24, 8), hide);
      B.add(pipe([[q * .028, .312, f * .028], [q * .018, .342, f * .024], [q * .006, .366, f * .015]], t => .0105 * Math.pow(1 - t, .7) + .0003, 12, 7), horn);
    }
    for (const q of [-1, 1]) {
      B.add(pipe([[q * .03, .16, 0], [q * .09, .15, 0], [q * .15, .17, 0], [q * .19, .225, .0], [q * .188, .28, 0]], t => .0185 * Math.pow(1 - t, .7) * (1 + .09 * Math.sin(t * 60) * (1 - t)) + .0004, 48, 9), horn);
      B.add(new THREE.TorusGeometry(.019, .005, 7, 20).rotateY(Math.PI / 2), B.gold, q * .066, .154, 0);
    }
    for (const f of [-1, 1]) { B.add(new THREE.SphereGeometry(.0165, 16, 12).scale(1.25, 1, .7), B.gem, 0, .172, f * .038); B.add(new THREE.TorusGeometry(.0175, .004, 6, 22).scale(1.25, 1, 1), B.gold, 0, .172, f * .041); }
    swordGrip(B); B.add(pipe([[0, -.11, 0], [0, -.15, 0], [-.012, -.19, 0], [-.042, -.215, 0], [-.07, -.205, 0]], t => .0215 * Math.pow(1 - t, .55) + .0004, 26, 9), horn); band(B, -.142, .0195, 1, straight);
  },

  // Moon sabre: a deep crescent of a blade, with the moon at the guard and a star at the pommel
  B => {
    const s = keen(B), ax = t => [.03 * Math.sin(t * 3.0) - .24 * Math.pow(t, 2.2), lerp(.16, 1.15, t) - .03 * t * t], w = t => (1 + .25 * Math.sin(Math.max(0, t - .45) * 5.2)) * Math.pow(point(t, .72), .8);
    forge(B, 56, ax, t => ({ l: .021 * w(t), r: .036 * w(t), th: .0105 * Math.min(1, (1 - t) * 6), f: .0055 * (t < .7) }), B.metal('#a9b2d2'), s);
    inlay(B, ax, .06, .7, .0034, .0055);
    for (let i = 0; i < 5; i++) for (const f of [-1, 1]) { const [x, y] = ax(.76 + i * .042); B.add(new THREE.SphereGeometry(.0058 - i * .0008, 10, 8).scale(1, 1, .5), B.gem, x + .003, y, f * .0085); }
    // the moon, horns up, on both sides of the blade
    const R = .098, r = .08, off = .034, X = (R * R - r * r + off * off) / (2 * off), Y = Math.sqrt(R * R - X * X), sh = new THREE.Shape();
    sh.absarc(0, 0, R, Math.atan2(Y, X), Math.atan2(-Y, X) + Math.PI * 2, false); sh.absarc(off, 0, r, Math.atan2(-Y, X - off) + Math.PI * 2, Math.atan2(Y, X - off), true);
    B.add(plate(sh, .02, .005), B.gold, 0, .232, 0).rotation.z = Math.PI / 2;
    for (const f of [-1, 1]) for (const [a, d] of [[4.71, .007], [4.2, .005], [5.22, .005], [3.75, .0036], [5.67, .0036]]) { const q = (R + r) / 2 + off * .5 * -Math.sin(a) - .017; B.add(new THREE.SphereGeometry(d, 10, 8).scale(1, 1, .5), B.gem, Math.cos(a) * q, .232 + Math.sin(a) * q, f * .0155); }
    B.add(lathe([[.019, .104], [.028, .112], [.023, .122], [.026, .136], [0, .14]], 22), B.gold);
    swordGrip(B); knob(B, B.gold, .021);
    const S = B.joint(B.staff, 0, -.222, 0); for (let i = 0; i < 8; i++) { const a = i * .7854 + 1.571, L = i % 2 ? .021 : .038, o = B.add(facet(new THREE.ConeGeometry(i % 2 ? .007 : .0095, L, 4)), B.gem, Math.cos(a) * L / 2, Math.sin(a) * L / 2, 0, S); o.rotation.z = a - Math.PI / 2; }
    const O = B.joint(B.staff, 0, .6, 0); for (let i = 0; i < 4; i++) B.add(new THREE.OctahedronGeometry(.0075 - i % 2 * .0025), B.glow, ...polar(.115, i * 1.571, (i - 1.5) * .12), O);
    return (t, k) => { S.rotation.y = t * 1.2; O.rotation.y = t * .9 + k * 2; };
  },

  // Clockwork blade: a square-tipped blade with a gear train running inside it and a clock for a guard
  B => {
    const s = keen(B), m = B.metal('#a8a59c'), sh = new THREE.Shape(), holes = [[.42, .031], [.565, .025], [.69, .031], [.825, .023]];
    sh.moveTo(-.047, .16); sh.lineTo(-.052, .98); sh.lineTo(-.036, 1.1); sh.lineTo(0, 1.175); sh.lineTo(.036, 1.1); sh.lineTo(.052, .98); sh.lineTo(.047, .16); sh.closePath();
    for (const [y, r] of holes) { const h = new THREE.Path(); h.absarc(0, y, r, 0, 6.2832, true); sh.holes.push(h); }
    B.add(plate(sh, .009, .006), m);
    // ground edges laid along both sides
    for (const q of [-1, 1]) forge(B, 24, t => [q * lerp(.053, .058, t), lerp(.2, .985, t)], t => q > 0 ? { l: .006, r: .017 * Math.sin(Math.min(1, t * 9) * 1.57) * Math.min(1, (1 - t) * 5), th: .0075 } : { r: .006, l: .017 * Math.sin(Math.min(1, t * 9) * 1.57) * Math.min(1, (1 - t) * 5), th: .0075 }, s, s);
    const gears = holes.map(([y, r], i) => {
      for (const f of [-1, 1]) B.add(new THREE.TorusGeometry(r + .001, .0036, 6, 30), B.gold, 0, y, f * .0105);
      const G2 = B.joint(B.staff, 0, y, 0), n = i % 2 ? 10 : 12; B.add(plate(cogShape(n, r - .003, r - .009, r * .5), .006, .001), B.gold, 0, 0, 0, G2);
      for (let j = 0; j < 3; j++) B.add(new THREE.BoxGeometry(r * 1.15, .0045, .006), B.gold, 0, 0, 0, G2).rotation.z = j * 1.047; B.add(new THREE.SphereGeometry(.007, 10, 8), B.gem, 0, y, 0); return G2;
    });
    inlay(B, upright, .73, .9, .004, .0105); for (const q of [-1, 1]) inlay(B, upright, .18, .62, .0026, .0105, q * .04);
    // the clock
    B.add(new THREE.CylinderGeometry(.056, .056, .044, 36).rotateX(Math.PI / 2), B.gold, 0, .2, 0);
    const face = B.plain('#f4ead2', { roughness: .5 }), hands = [];
    for (const f of [-1, 1]) {
      const F = B.joint(B.staff, 0, .2, f * .0225); if (f < 0) F.rotation.y = Math.PI;
      B.add(new THREE.CircleGeometry(.046, 32), face, 0, 0, .0006, F); B.add(new THREE.TorusGeometry(.0495, .0055, 8, 40), B.gold, 0, 0, .001, F);
      for (let i = 0; i < 12; i++) { const a = i * .5236, o = B.add(new THREE.BoxGeometry(.0025, i % 3 ? .006 : .011, .002), B.iron, Math.sin(a) * .038, Math.cos(a) * .038, .0015, F); o.rotation.z = -a; }
      for (const [w, L, mt] of [[.005, .022, B.iron], [.003, .034, B.iron], [.0024, .036, B.gem]]) { const H = B.joint(F, 0, 0, .003 + hands.length % 3 * .0012); B.add(new THREE.BoxGeometry(w, L, .0014), mt, 0, L / 2 - .004, 0, H); hands.push(H); }
      B.add(new THREE.SphereGeometry(.0045, 10, 8), B.gold, 0, 0, .006, F);
    }
    const quill = [-1, 1].map(q => {
      B.add(lathe([[.0135, .04], [.0095, .055], [.013, .064], [.0095, .073], [.0085, .1], [.0125, .108], [.0085, .117], [0, .118]], 16).rotateZ(-q * Math.PI / 2), B.gold, 0, .2, 0);
      const C = B.joint(B.staff, q * .14, .2, 0); B.add(plate(cogShape(10, .029, .022, .009), .008, .0015), B.gold, 0, 0, 0, C); B.add(new THREE.SphereGeometry(.0105, 12, 8), B.gem, q * .14, .2, 0); return C;
    });
    B.add(lathe([[.018, .104], [.028, .112], [.024, .128], [.034, .145], [0, .15]], 24), B.gold); swordGrip(B);
    // a little hourglass for a pommel
    const glass = B.plain('#dff3ff', { roughness: .05, transparent: true, opacity: .25, depthWrite: false, side: THREE.DoubleSide });
    for (const y of [-.137, -.222]) B.add(lathe([[0, -.006], [.02, -.006], [.024, 0], [.02, .006], [0, .006]], 22), B.gold, 0, y, 0);
    for (let i = 0; i < 3; i++) B.add(new THREE.CylinderGeometry(.0024, .0024, .082, 6), B.gold, ...polar(.0195, i * 2.094, -.18));
    const gl = B.add(lathe([[.013, -.036], [.0155, -.024], [.011, -.01], [.0028, 0], [.011, .01], [.0155, .024], [.013, .036]], 18), glass, 0, -.18, 0); gl.castShadow = false; B.add(lathe([[0, -.036], [.012, -.036], [.013, -.026], [.006, -.014], [0, -.01]], 14), B.gem, 0, -.18, 0); B.add(lathe([[0, .001], [.009, .011], [.0125, .021], [0, .022]], 14), B.gem, 0, -.18, 0);
    return (t, k) => {
      const a = t * .8 + k * 2.5; gears.forEach((o, i) => { o.rotation.z = (i % 2 ? -1.2 : 1) * a + i * .26; }); quill.forEach((o, i) => { o.rotation.z = (i ? -1 : 1) * a; });
      hands.forEach((H, i) => { H.rotation.z = -[t * .03 + 1, t * .3 + 4, Math.floor(t) * .1047 + Math.min(1, (t % 1) * 9) * .1047][i % 3]; });
    };
  },

  // Thunderbolt: a blade in the shape of a lightning strike, wound with copper and never quite still
  B => {
    const s = keen(B), cop = B.metal('#d07a48'), zig = [[0, .15], [0, .3], [.034, .47], [-.026, .53], [.026, .74], [-.024, .79], [.012, .98], [-.014, 1.015], [0, 1.2]];
    const ax = t => { const q = t * 8, i = Math.min(7, Math.floor(q)), f = q - i; return [lerp(zig[i][0], zig[i + 1][0], f), lerp(zig[i][1], zig[i + 1][1], f)]; };
    forge(B, 64, ax, t => { const w = [.036, .036, .043, .043, .036, .036, .027, .026, 0], q = t * 8, i = Math.min(7, Math.floor(q)), d = lerp(w[i], w[i + 1], q - i); return { l: d, r: d, th: .0125 * Math.min(1, (1 - t) * 8), f: .006 }; }, B.metal('#8d92ac'), s, { square: true });
    inlay(B, t => ax(t), .1, .24, .0036, .006); const vein = zig.slice(1, 8); for (const f of [-1, 1]) for (let i = 0; i < 6; i++) B.add(pipe([[...vein[i], f * .0055], [...vein[i + 1], f * .0055]], flat(.0034), 3, 5), B.gem);
    // coil at the root of the blade
    const v = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * 6 * 6.2832; v.push([Math.cos(a) * .045, lerp(.185, .285, i / 90), Math.sin(a) * .021]); } B.add(pipe(v, flat(.0046), 150, 5), cop);
    for (const y of [.176, .296]) B.add(new THREE.TorusGeometry(.044, .0056, 7, 30).rotateX(Math.PI / 2).scale(1, 1, .52), B.gold, 0, y, 0);
    const por = B.plain('#d9d4c8', { roughness: .25 });
    for (const q of [-1, 1]) {
      B.add(pipe([[q * .01, .145, 0], [q * .08, .142, 0], [q * .135, .155, 0], [q * .158, .2, 0], [q * .15, .25, 0]], taper(.0145, .0085), 30, 9), B.iron);
      B.add(new THREE.SphereGeometry(.0185, 18, 12), cop, q * .149, .262, 0);
      for (let i = 0; i < 3; i++) B.add(lathe([[0, -.006], [.0165, -.006], [.024, -.001], [.024, .002], [.0165, .006], [0, .006]], 20).rotateZ(Math.PI / 2), por, q * (.05 + i * .017), .142, 0);
    }
    B.add(lathe([[.019, .104], [.029, .112], [.034, .13], [.036, .15], [.028, .168], [0, .172]], 24), B.iron); for (const f of [-1, 1]) B.add(facet(new THREE.IcosahedronGeometry(.0165, 1)), B.gem, 0, .143, f * .029);
    swordGrip(B); for (let i = 0; i < 2; i++) B.add(lathe([[0, -.008], [.017, -.008], [.027 - i * .003, -.001], [.027 - i * .003, .002], [.017, .008], [0, .008]], 20), por, 0, -.137 - i * .017, 0); B.add(new THREE.SphereGeometry(.021, 18, 12), cop, 0, -.182, 0);
    const rand = seeded(31), bolts = []; for (const [a, b] of [[[-.149, .28], [-.04, .42]], [[.149, .28], [.075, .47]], [[-.149, .28], [-.068, .53]], [[.149, .28], [.06, .4]], [[-.06, .55], [-.045, .78]], [[.075, .5], [.06, .74]], [[-.05, .8], [-.02, 1.03]], [[.05, .77], [.02, 1.06]]]) bolts.push(sparkBolt(B, a, b, rand, .034));
    return (t, k) => bolts.forEach((J, i) => { J.visible = sparkOn(t, i, .2 + k * .65); });
  },

  // Soulflame: a waved blade of black iron whose edges burn, over a caged ghost light
  B => {
    const ax = t => [.017 * Math.sin(t * 21) * (1 - t * .55) * Math.min(1, t * 6), lerp(.24, 1.2, t)], w = t => lerp(.045, .029, t) * Math.pow(point(t, .86), .85);
    forge(B, 96, ax, t => ({ l: w(t), r: w(t), th: .0125 * Math.min(1, (1 - t) * 7), f: .009 * (t < .72) }), B.metal('#4b4856'), B.gem);
    for (const f of [-1, 1]) for (let i = 0; i < 6; i++) { const [x, y] = ax(.1 + i * .115); B.add(stone(.0055, .013).scale(1, 1, .5), B.gem, x, y, f * .0065); }
    // the cage under the blade, with the flame in it
    B.add(facet(new THREE.LatheGeometry([[0, .122], [.03, .124], [.044, .134], [.042, .144], [0, .146]].map(q => new THREE.Vector2(...q)), 6)), B.iron);
    B.add(facet(new THREE.LatheGeometry([[0, .228], [.047, .228], [.046, .24], [.03, .256], [.022, .28], [0, .285]].map(q => new THREE.Vector2(...q)), 6).scale(1.15, 1, .8)), B.iron);
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + .52; B.add(pipe([polar(.038, a, .138), polar(.05, a, .165), polar(.052, a, .195), polar(.042, a, .234)], flat(.0044), 12, 6), B.iron); }
    B.add(new THREE.TorusGeometry(.0515, .0036, 6, 24).rotateX(Math.PI / 2), B.gold, 0, .185, 0);
    const fl = B.joint(B.staff, 0, .146, 0); B.add(lathe([[0, 0], [.014, .005], [.024, .022], [.021, .04], [.011, .06], [0, .08]], 18), B.gem, 0, 0, 0, fl);
    for (const q of [-1, 1]) {
      B.add(pipe([[q * .035, .138, 0], [q * .09, .128, 0], [q * .15, .15, 0], [q * .178, .205, 0], [q * .15, .245, 0], [q * .118, .225, 0], [q * .13, .198, 0]], (t, a) => lerp(.0145, .0045, t) * (1 + .1 * Math.cos(a * 4 + t * 22)), 48, 10), B.iron);
      B.add(new THREE.TorusGeometry(.0155, .0045, 6, 18).rotateY(Math.PI / 2), B.gold, q * .075, .129, 0); B.add(new THREE.ConeGeometry(.0085, .04, 7), B.iron, q * .19, .2, 0).rotation.z = -q * 1.2;
    }
    swordGrip(B); B.add(lathe([[0, -.21], [.008, -.2], [.012, -.19], [.026, -.175], [.029, -.158], [.022, -.143], [.017, -.115]], 6), B.iron); B.add(new THREE.TorusGeometry(.0275, .0036, 6, 20).rotateX(Math.PI / 2), B.gold, 0, -.163, 0); B.add(stone(.0095, .016), B.gem, 0, -.217, 0);
    const O = B.joint(B.staff, 0, .5, 0); for (let i = 0; i < 4; i++) B.add(new THREE.SphereGeometry(.0065, 10, 8), B.glow, ...polar(.085, i * 1.571, (i - 1.5) * .15), O);
    return (t, k) => { fl.scale.set(1 + Math.sin(t * 9) * .07, 1 + Math.sin(t * 11.3) * .1 + Math.sin(t * 6.1) * .06 + k * .2, 1 + Math.cos(t * 8.2) * .07); O.rotation.y = -t; O.position.y = .5 + Math.sin(t * .9) * .05 + k * .15; };
  },
];
