// ============================================================ THE SWARMCALLER'S CREATURES UP CLOSE
// The full models, used for every swarm that holds a place, for what lives in his cloak and for the pieces he turns into.
// The simple ones in 66_zzzu_swarm.js stand in on the lowest quality, and wherever a hundred or more fly at once

// ---- how a point moves, worked out on the graphics card: x with the wingbeat, y with the walk (below 0 is the other foot), z sways from side to side
function swMove(g, f) {
  const p = g.attributes.position, A = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) A.set(f(p.getX(i), p.getY(i), p.getZ(i)), i * 3);
  g.setAttribute('mv', new THREE.BufferAttribute(A, 3));
  return g;
}
const swGrain = (x, y, z) => { const s = Math.sin(x * 412.7 + y * 178.3 + z * 291.1) * 43758.5; return s - Math.floor(s); };
const swMix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * clamp(k, 0, 1));
const swLin = c => Array.isArray(c) ? c : colLin(c);
// col: a colour, or what colour each point is: (x, y, z) => [r, g, b]. rough: how much it is mottled
function fineBit(g, col, o = {}) {
  let q = g;
  for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k);
  if (!q.attributes.normal) q.computeVertexNormals();
  const p = q.attributes.position, C = new Float32Array(p.count * 3), f = typeof col === 'function' ? col : null, c = f ? null : swLin(col), m = o.rough ?? .22;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 - m * .5 + m * swGrain(Math.round(x * 90), Math.round(y * 90), Math.round(z * 90)), v = f ? f(x, y, z) : c;
    C.set([v[0] * k, v[1] * k, v[2] * k], i * 3);
  }
  q.setAttribute('color', new THREE.BufferAttribute(C, 3));
  swMove(q, o.mv || (() => [0, 0, 0]));
  return q.index ? q.toNonIndexed() : q;
}
// a body along z from rings: [z, height of the middle, half width, half height above, half height below]
function swLoft(rows, seg = 12, per = 3) {
  const R = [], n = rows.length, cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < per; j++) { const [a, b, c, d] = [rows[Math.max(0, i - 1)], rows[i], rows[i + 1], rows[Math.min(n - 1, i + 2)]]; R.push(b.map((_, k) => cr(a[k], b[k], c[k], d[k], j / per))); }
  R.push(rows[n - 1]);
  const P0 = [], I = [];
  R.forEach(([z, y, w, u, d], i) => { for (let j = 0; j < seg; j++) { const a = j / seg * 6.2832, s = Math.sin(a), c = Math.cos(a); P0.push(s * Math.max(.0005, w), y + c * Math.max(.0005, c > 0 ? u : d), z); if (i) { const k = (j + 1) % seg, A = (i - 1) * seg, B = i * seg; I.push(A + j, B + j, B + k, A + j, B + k, A + k); } } });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P0), 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}
// many slim blades: [root, tip, width]. Fur, feathers, bristles and straw
function swBlades(L) {
  const P0 = [], a = v3(), b = v3(), s = v3(), up = v3(0, 1, 0);
  for (const [r, t, w, side] of L) {
    a.set(...r); b.set(...t);
    s.copy(b).sub(a);
    side ? s.set(...side) : s.cross(Math.abs(s.y) > s.length() * .9 ? _bugT.set(1, 0, 0) : up);
    s.normalize().multiplyScalar(w);
    P0.push(a.x - s.x, a.y - s.y, a.z - s.z, a.x + s.x, a.y + s.y, a.z + s.z, b.x, b.y, b.z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P0), 3));
  g.computeVertexNormals();
  return g;
}
// hair standing off an egg-shaped body. lie: how far it is combed back along z
function swFur(c, r, n, len, w, o = {}) {
  const L = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996, d = [Math.cos(a) * q, y, Math.sin(a) * q];
    if (o.only && !o.only(...d)) continue;
    const p = [0, 1, 2].map(k => c[k] + d[k] * r[k] * .97), l = len * (.7 + .6 * swGrain(i, 3, 7)), u = o.up ?? 1, t = [p[0] + d[0] * l * u, p[1] + d[1] * l * u, p[2] + d[2] * l * u - (o.lie ?? .9) * l];
    L.push([p, t, w]);
  }
  return swBlades(L);
}
// a leg of several joints, thick to thin, moving as one with the walk
const swLimb = (pts, r0, r1, col, o = {}) => fineBit(curveTubeSharp(pts, r0, r1, o.sides || 5), col, o);
function curveTubeSharp(pts, r0, r1, sides) {
  const L = [], n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    const a = v3(...pts[i]), b = v3(...pts[i + 1]), d = b.clone().sub(a), l = d.length(), ra = lerp(r0, r1, i / n), rb = lerp(r0, r1, (i + 1) / n);
    const g = new THREE.CylinderGeometry(rb, ra, l, sides, 1).translate(0, l / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize())).translate(a.x, a.y, a.z).toNonIndexed();
    const k = new THREE.IcosahedronGeometry(rb * 1.15, 0).translate(b.x, b.y, b.z);
    for (const q of [g, k]) for (const n0 of Object.keys(q.attributes)) if (n0 !== 'position' && n0 !== 'normal') q.deleteAttribute(n0);
    L.push(g, k);
  }
  return mergeGeometries(L);
}
const beatBy = (k = 1, from = .02) => x => [Math.max(0, Math.abs(x) - from) * k, 0, 0];
const stepBy = (ph, top) => (x, y) => [0, ph * clamp((top - y) / top, 0, 1) * .05, 0];
const RAT_FUR = { rat: ['#33261f', '#6d5546', '#a08a78'], bee: '#f2b233' };
// one feather with a rib, seen from both sides. a, b: root and tip, w: half its width, s: which way its width runs
const swPlume = (a, b, w, s) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[2]) || 1, S = s || [d[2] / l, 0, -d[0] / l], at = (k, q) => [0, 1, 2].map(n => a[n] + d[n] * k + S[n] * q * w), O = [at(0, .35), at(.3, .9), at(.75, 1), at(.94, .55), at(1, 0), at(.92, -.6), at(.72, -1), at(.3, -.85), at(0, -.35)], T0 = [];
  for (let i = 1; i < O.length - 1; i++) T0.push(O[0], O[i], O[i + 1]);
  return swTri(T0);
};
// a clear wing with its veins: the outline is a fan from the root, and dark ribs run out along it
function veined(s, pts, col, vein, w = .003) {
  const root = pts[0], out = [fineBit(swWing(s, pts), col, { mv: beatBy(), rough: .1 })], L = [], at = ([x, y, z], k, lift = .0025) => [root[0] * s + (x * s - root[0] * s) * k, root[1] + (y - root[1]) * k + lift, root[2] + (z - root[2]) * k];
  for (let i = 1; i < pts.length; i++) L.push([at(pts[i], 0), at(pts[i], .97), w, [0, 0, 1]]);
  for (let i = 1; i < pts.length - 1; i++) for (const k of [.55, .8]) L.push([at(pts[i], k), at(pts[i + 1], k), w * .6, [s * .7, 0, .7]]);
  out.push(fineBit(swBlades(L), vein, { mv: beatBy() }));
  return out;
}
const swGlint = (x, y, z, r, c) => [fineBit(new THREE.IcosahedronGeometry(r, 1).translate(x, y, z), '#080506', { rough: 0 }), fineBit(new THREE.IcosahedronGeometry(r * .34, 0).translate(x + Math.sign(x) * r * .55, y + r * .35, z + r * .68), c.map(v => v * .5), { rough: 0 })];

// ---- the crow's head and body, shared by the flying one and the one that sits
const crowTint = (x, y, z) => swMix(swMix(colLin('#0c0c13'), colLin('#1e2338'), .5 * swGrain(Math.round(z * 45), Math.round(y * 45), 1)), colLin('#251b31'), .25 * swGrain(Math.round(x * 40), 5, Math.round(z * 30)));
function crowHead(y, z, tilt = 0) {
  const M = g => g.rotateX(tilt).translate(0, y, z);
  return [
    fineBit(M(swLoft([[-.07, -.012, .03, .03, .035], [-.03, .0, .05, .05, .05], [.02, .006, .052, .052, .046], [.055, -.002, .034, .034, .03], [.066, -.006, .02, .02, .018]], 12)), crowTint),
    fineBit(M(swLoft([[.055, .004, .021, .02, .006], [.09, .004, .017, .017, .004], [.13, -.004, .01, .012, .003], [.155, -.02, .002, .003, .002]], 8)), '#24242b', { rough: .1 }),   // the upper bill, hooked
    fineBit(M(swLoft([[.055, -.012, .017, .004, .012], [.1, -.012, .011, .003, .008], [.135, -.014, .002, .001, .002]], 8)), '#1a1a20', { rough: .1 }),
    ...swBoth(s => swGlint(s * .042, .016, .026, .0125, RED_EYE).map(g => { g.rotateX(tilt).translate(0, y, z); return g; })).flat(),
    fineBit(M(swBlades(Array.from({ length: 16 }, (_, i) => { const a = (i / 15 - .5) * 2.6; return [[Math.sin(a) * .04, -.03, .02 - .01 * (i % 3)], [Math.sin(a) * .055, -.085 - .015 * (i % 2), .005], .009]; }))), crowTint),   // the shaggy throat
    fineBit(M(swBlades(Array.from({ length: 10 }, (_, i) => [[(i / 9 - .5) * .05, .035, -.02], [(i / 9 - .5) * .075, .058 + .008 * (i % 2), -.09], .008]))), crowTint),
    fineBit(M(swBlades(swBoth(s => [[s * .008, .02, .06], [s * .014, .014, .098], .005]))), '#0a0a0e')];
}
const crowBody = [[-.2, .012, .012, .012, .01], [-.13, .01, .05, .042, .04], [-.03, .004, .078, .068, .074], [.07, .008, .07, .062, .07], [.14, .03, .048, .046, .046], [.18, .042, .038, .038, .036]];

const FINE = {
  rat: () => {
    const B = [[-.2, .075, .016, .02, .016], [-.16, .09, .066, .066, .052], [-.08, .1, .088, .085, .068], [.02, .094, .074, .07, .058], [.1, .1, .056, .054, .048], [.16, .106, .05, .048, .044], [.21, .098, .034, .032, .03], [.25, .088, .017, .016, .014], [.262, .086, .004, .004, .004]];
    const fur = (x, y, z) => swMix(swMix(colLin(RAT_FUR.rat[1]), colLin(RAT_FUR.rat[0]), (y - .09) * 13), colLin(RAT_FUR.rat[2]), (.075 - y) * 22);
    return [
      fineBit(swLoft(B, 14), fur, { rough: .5 }),
      fineBit(swFur([0, .1, -.07], [.084, .08, .13], 260, .03, .0062, { only: (x, y) => y > -.55, lie: 1.2, up: .3 }), fur, { rough: .6 }), fineBit(swFur([0, .105, .1], [.052, .05, .08], 90, .02, .005, { only: (x, y, z) => y > -.5 && z < .6, lie: 1.2, up: .3 }), fur, { rough: .6 }),
      // cupped ears, pink inside, with a dark rim
      ...swBoth(s => [fineBit(new THREE.SphereGeometry(.036, 12, 6, 0, 6.2832, 0, 1.25).scale(1, .5, 1.12).rotateX(-1.25).rotateY(s * .55).translate(s * .043, .158, .118), '#4a362d'), fineBit(new THREE.SphereGeometry(.031, 12, 5, 0, 6.2832, 0, 1.2).scale(1, .3, 1.12).rotateX(-1.25).rotateY(s * .55).translate(s * .0455, .158, .127), '#c98d82', { rough: .12 })]).flat(),
      ...swBoth(s => swGlint(s * .036, .124, .19, .0115, RED_EYE)).flat(),
      fineBit(new THREE.IcosahedronGeometry(.0095, 1).translate(0, .092, .262), '#d58a86', { rough: .1 }), fineBit(new THREE.BoxGeometry(.011, .02, .004).translate(0, .066, .243), '#e9dcae', { rough: .1 }),
      fineBit(swBlades([-1, 1].flatMap(s => [0, 1, 2, 3].map(i => [[s * .014, .087, .238], [s * (.085 + .01 * i), .072 + .017 * i, .222 - .014 * i], .0011]))), '#d9cfc4'),
      ...swBoth(s => fineBit(swEgg(.04, .052, .062, 10, 8).translate(s * .055, .075, -.105), fur, { rough: .5 })), ...swBoth(s => fineBit(swEgg(.024, .034, .032, 8, 6).translate(s * .046, .072, .085), fur, { rough: .5 })),
      // four legs, and toes on each
      ...[[-1, .09, 1], [1, .09, -1], [-1, -.1, -1], [1, -.1, 1]].flatMap(([s, z, ph]) => { const mv = stepBy(ph, .07); return [swLimb([[s * .056, .06, z], [s * .072, .032, z - .02], [s * .07, .008, z + .008]], .013, .0065, '#b98379', { mv }), ...[-1, 0, 1].map(t => swLimb([[s * .07, .008, z + .006], [s * .07 + t * .011, .004, z + .034]], .0045, .0018, '#c9948a', { mv, sides: 4 }))]; }),
      // a bare tail in rings
      fineBit(curveTube([[0, .078, -.185], [.02, .05, -.26], [-.025, .03, -.34], [.025, .025, -.42], [0, .045, -.5]], .0165, .0022, 40, 8), (x, y, z) => Math.sin(z * 330) > .1 ? colLin('#b98379') : colLin('#8d5f59'), { mv: (x, y, z) => [0, 0, clamp((-.2 - z) * .16, 0, .05)] })];
  },
  bee: () => {
    const ab = [[-.018, 0, .024, .024, .024], [-.035, -.002, .048, .048, .046], [-.075, -.01, .058, .056, .056], [-.115, -.022, .05, .047, .048], [-.15, -.036, .029, .027, .028], [-.168, -.043, .006, .006, .006]], band = (x, y, z) => Math.sin((z + .02) * 172) > -.15 ? colLin('#ffb20f') : colLin('#150d05');
    return [
      fineBit(swLoft(ab, 14, 5), band, { rough: .25 }), fineBit(swFur([0, -.012, -.08], [.054, .053, .06], 60, .012, .0024, { lie: .9 }), (x, y, z) => swMix(band(x, y, z), [1, .85, .5], .25)),
      fineBit(swEgg(.043, .042, .046, 12, 10).translate(0, 0, .03), '#5b3d10'), fineBit(swFur([0, .002, .03], [.043, .043, .047], 130, .022, .0032, { lie: .3 }), (x, y, z) => swMix(colLin('#c98a1c'), colLin('#ffe0a0'), Math.hypot(x, y) * 16 - .5), { rough: .4 }),
      fineBit(swEgg(.032, .03, .024, 10, 8).translate(0, -.004, .09), '#1c130a'), ...swBoth(s => fineBit(swEgg(.013, .022, .017, 9, 8).translate(s * .026, .002, .094), (x, y) => swGrain(Math.round(y * 420), Math.round(x * 420), 2) > .5 ? colLin('#2b1a10') : colLin('#0b0706'), { rough: .1 })), ...swBoth(s => fineBit(new THREE.IcosahedronGeometry(.0045, 0).translate(s * .035, .012, .105), AMBER_EYE)),
      ...swBoth(s => swLimb([[s * .009, .016, .108], [s * .02, .036, .128], [s * .032, .026, .162]], .0034, .0022, '#150d05', { sides: 4 })), swLimb([[0, -.02, .106], [0, -.045, .112]], .0045, .002, '#2b1a10', { sides: 4 }),
      ...[-1, 1].flatMap(s => [[.055, .02], [.025, -.012], [-.002, -.055]].map(([z, back], i) => swLimb([[s * .026, -.026, z], [s * .056, -.034, z + back * .4], [s * .05, -.07, z + back], [s * .056, -.086, z + back * 1.5]], .0055, .002, '#22150a', { sides: 4 }))),
      ...swBoth(s => fineBit(swEgg(.009, .015, .011, 7, 6).translate(s * .056, -.06, -.052), '#ffc83a', { rough: .5 })),   // pollen on the back legs
      swLimb([[0, -.042, -.162], [0, -.05, -.195]], .0042, .0004, '#0b0706', { sides: 4 }),
      ...swBoth(s => [...veined(s, [[.018, .036, .04], [.09, .046, .078], [.158, .05, .066], [.182, .05, .03], [.16, .05, -.002], [.09, .046, .004]], '#dfeaf2', '#6a5636'), ...veined(s, [[.018, .034, .015], [.085, .042, .0], [.125, .044, -.024], [.115, .044, -.05], [.06, .04, -.03]], '#cfdce8', '#6a5636', .0026)]).flat()];
  },
  crow: () => {
    const mv = beatBy(1, .05), wing = s => {
      const L = [], f = (a, b, w, c) => L.push(fineBit(swPlume([a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], w), c || crowTint, { mv, rough: .4 }));
      for (let i = 0; i < 8; i++) { const k = i / 7, a = lerp(1.42, .5, k); f([.27 + .013 * i, .032, .05 - .008 * i], [.27 + Math.sin(a) * lerp(.31, .2, k), .038, .05 - Math.cos(a) * lerp(.4, .26, k) + .1 * (1 - k)], .021); }   // the long fingers at the end
      for (let i = 0; i < 9; i++) { const x = .05 + i * .028; f([x, .026, .05], [x + .035 - .004 * i, .024, -.155 - .006 * Math.abs(4 - i)], .022); }
      for (let i = 0; i < 11; i++) { const x = .045 + i * .03; f([x, .036, .075], [x + .025, .037, -.045], .02); }
      for (let i = 0; i < 11; i++) { const x = .04 + i * .029; f([x, .043, .092], [x + .018, .045, .015], .017); }
      L.push(swLimb([[s * .04, .034, .06], [s * .17, .042, .1], [s * .3, .038, .085], [s * .4, .036, .05]], .02, .006, crowTint, { mv, sides: 6 }));
      return L;
    };
    return [fineBit(swLoft(crowBody, 14), crowTint, { rough: .5 }), fineBit(swFur([0, .004, -.02], [.074, .068, .15], 130, .036, .013, { lie: 1.4, up: .35 }), crowTint, { rough: .5 }), ...crowHead(.048, .2),
      ...Array.from({ length: 7 }, (_, i) => { const a = (i - 3) * .15; return fineBit(swPlume([Math.sin(a) * .02, .008 - .002 * Math.abs(i - 3), -.15], [Math.sin(a) * .3, .002, -.15 - Math.cos(a) * (.25 - .012 * Math.abs(i - 3))], .024, [1, 0, 0]), crowTint, { rough: .4 }); }),
      ...swBoth(wing).flat(), ...swBoth(s => [swLimb([[s * .028, -.055, -.05], [s * .03, -.085, -.1]], .008, .005, '#2c2c33', { sides: 5 }), ...[-1, 0, 1].map(t => swLimb([[s * .03, -.085, -.1], [s * .03 + t * .014, -.092, -.135], [s * .03 + t * .01, -.105, -.142]], .004, .0015, '#2c2c33', { sides: 4 }))]).flat()];
  },
  perch: () => {
    const up = g => g.rotateX(-.62).translate(0, .155, -.015), wing = s => {
      const L = [], f = (a, b, w) => L.push(fineBit(up(swPlume([a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], w, [0, .8, .6])), crowTint, { rough: .4 }));
      for (let i = 0; i < 6; i++) f([.078, .03 - .012 * i, .02 - .012 * i], [.04 + .004 * i, .03 - .012 * i, -.27 + .02 * i], .02);
      for (let i = 0; i < 7; i++) f([.08, .045 - .015 * i, .06], [.084, .035 - .013 * i, -.1], .02);
      for (let i = 0; i < 7; i++) f([.074, .05 - .015 * i, .1], [.09, .045 - .014 * i, -.01], .018);
      return L;
    };
    return [fineBit(up(swLoft(crowBody, 14)), crowTint, { rough: .5 }), fineBit(up(swFur([0, .004, .0], [.074, .068, .14], 120, .034, .012, { lie: 1.4, up: .35 })), crowTint, { rough: .5 }), ...crowHead(.3, .075, .1), ...swBoth(wing).flat(),
      ...Array.from({ length: 5 }, (_, i) => fineBit(up(swPlume([(i - 2) * .008, .0, -.15], [(i - 2) * .026, -.01, -.36], .022, [1, 0, 0])), crowTint, { rough: .4 })),
      ...swBoth(s => [swLimb([[s * .03, .08, .01], [s * .034, .012, .015]], .009, .006, '#2c2c33'), ...[-1, 0, 1].map(t => swLimb([[s * .034, .01, .015], [s * .034 + t * .018, .006, .05], [s * .034 + t * .02, -.006, .06]], .005, .0015, '#2c2c33', { sides: 4 })), swLimb([[s * .034, .01, .015], [s * .034, .004, -.02]], .005, .002, '#2c2c33', { sides: 4 })]).flat()];
  },
  locust: () => {
    const g0 = colLin('#8f8a2c'), g1 = colLin('#5c4a18'), g2 = colLin('#c9b84e'), col = (x, y, z) => swMix(swMix(g0, g1, Math.sin(z * 260) > .55 ? .75 : 0), g2, (y - .015) * 18);
    return [
      fineBit(swLoft([[-.175, -.012, .006, .006, .006], [-.13, -.006, .022, .022, .022], [-.05, -.002, .029, .029, .03], [.03, .002, .031, .031, .032]], 12, 6), col), fineBit(swLoft([[.0, .012, .03, .035, .03], [.045, .008, .04, .046, .042], [.09, .006, .036, .04, .04], [.1, .004, .03, .03, .034]], 12), swLin('#a89a34')),
      fineBit(swLoft([[.095, 0, .028, .03, .034], [.13, -.004, .029, .032, .04], [.152, -.02, .017, .018, .03], [.158, -.026, .004, .006, .014]], 12), col), ...swBoth(s => swGlint(s * .027, .012, .13, .0125, [3.2, 1, .2])).flat(),
      ...swBoth(s => swLimb([[s * .01, .024, .148], [s * .028, .05, .195], [s * .044, .055, .25]], .0026, .0012, '#5c4a18', { sides: 4 })), ...swBoth(s => swLimb([[s * .012, -.046, .148], [s * .005, -.062, .16]], .0055, .002, '#3a2a10', { sides: 4 })),
      // the jumping legs: a thick thigh, a spiny shin
      ...swBoth(s => [fineBit(swLoft([[-.12, 0, .003, .006, .006], [-.07, 0, .007, .012, .012], [-.01, 0, .01, .019, .019], [.02, 0, .006, .01, .01]], 8).rotateX(.72).translate(s * .046, .035, .0), (x, y, z) => Math.sin(z * 220 + y * 120) > .5 ? g1 : g2), swLimb([[s * .048, .112, -.088], [s * .052, .02, -.135], [s * .054, -.06, -.17], [s * .056, -.068, -.145]], .0055, .0026, '#a5521c', { sides: 5 }), fineBit(swBlades([0, 1, 2, 3, 4, 5].map(i => [[s * .052, .085 - i * .024, -.102 - i * .012], [s * .054, .074 - i * .024, -.122 - i * .012], .003])), '#2c1a08')]).flat(),
      ...[-1, 1].flatMap(s => [[.075, .03], [.035, -.01]].map(([z, b]) => swLimb([[s * .028, -.025, z], [s * .062, -.022, z + b], [s * .068, -.07, z + b * 1.4]], .0052, .0022, '#7a6a24', { sides: 4 }))),
      ...swBoth(s => [...veined(s, [[.018, .042, .055], [.12, .054, .072], [.21, .058, .04], [.235, .058, .0], [.2, .056, -.045], [.11, .052, -.05]], '#d6cc8e', '#6b5a22'), ...veined(s, [[.018, .038, .02], [.12, .046, -.02], [.17, .05, -.07], [.14, .05, -.125], [.07, .044, -.11]], '#e4d7a0', '#8a6a2a', .0026)]).flat()];
  },
  spider: () => {
    const ab = [0, .1, -.095], pat = (x, y, z) => { const d = Math.abs(x) * 34 + Math.abs(Math.sin((z + .095) * 42)) * .9; return y > .115 && d < .8 ? [1.3, .13, .05] : swMix(colLin('#2b1d26'), colLin('#57414b'), (y - .06) * 8); };
    return [
      fineBit(swLoft([[-.2, .085, .008, .01, .01], [-.17, .095, .055, .05, .045], [-.11, .105, .083, .076, .062], [-.05, .095, .06, .055, .05], [-.015, .08, .015, .016, .016]], 16, 4), pat, { rough: .4 }), fineBit(swFur(ab, [.08, .07, .098], 130, .026, .0024, { lie: .8, only: (x, y) => y > -.5 }), '#6b525c', { rough: .7 }),
      fineBit(swLoft([[-.025, .075, .014, .014, .014], [.01, .08, .044, .034, .028], [.055, .078, .043, .03, .026], [.085, .072, .025, .02, .018]], 14), '#3a2832', { rough: .4 }), fineBit(swFur([0, .08, .03], [.042, .034, .045], 50, .014, .002, { lie: .5, only: (x, y) => y > 0 }), '#7a606a'),
      ...[[.0085, .101, .078, .0072], [.024, .099, .068, .0058], [.013, .088, .09, .0046], [.026, .088, .079, .0042]].flatMap(([x, y, z, r]) => swBoth(s => swGlint(s * x, y, z, r, RED_EYE)).flat()),
      ...swBoth(s => [swLimb([[s * .013, .068, .088], [s * .015, .04, .1], [s * .008, .014, .09]], .011, .001, '#160c12', { sides: 6 }), swLimb([[s * .028, .068, .08], [s * .04, .072, .115], [s * .034, .03, .135]], .007, .004, '#4a343f', { sides: 5 })]).flat(),
      ...[-1, 1].flatMap(s => [.95, .35, -.25, -.85].flatMap((a, i) => { const x = Math.cos(a) * s, z = Math.sin(a), ph = (i + (s > 0 ? 1 : 0)) % 2 ? 1 : -1, mv = (px, py, pz) => [0, ph * clamp(Math.hypot(px, pz) - .06, 0, .2) * .16, 0], pts = [[s * .034, .078, .03 + z * .03], [x * .09, .125, .03 + z * .1], [x * .165, .175, .03 + z * .175], [x * .235, .07, .03 + z * .25], [x * .265, .004, .03 + z * .285]];
        return [swLimb(pts, .0115, .0035, (px, py) => Math.sin(Math.hypot(px, py) * 95) > .2 ? colLin('#2a1c25') : colLin('#6d4f58'), { mv, sides: 6 }), fineBit(swBlades(Array.from({ length: 10 }, (_, j) => { const k = j / 10 * 3.6, q = Math.floor(k), f = k - q, p = [0, 1, 2].map(n => lerp(pts[q][n], pts[q + 1][n], f)); return [p, [p[0] + x * .008, p[1] + .018, p[2] + z * .008 + (j % 2 ? .012 : -.012)], .0016]; })), '#8a6c74', { mv })]; }))];
  },
  fly: () => [
    fineBit(swLoft([[.0, 0, .016, .015, .014], [.03, 0, .021, .017, .014], [.052, -.002, .012, .011, .01]], 10), (x, y, z) => Math.abs(x) < .007 && z > .01 ? colLin('#20140a') : colLin('#c8542a')), ...swBoth(s => swGlint(s * .01, .003, .05, .0065, AMBER_EYE)).flat(), ...swBoth(s => swLimb([[s * .005, .004, .055], [s * .018, .012, .08], [s * .026, .008, .105]], .0022, .001, '#1a120a', { sides: 4 })),
    fineBit(swLoft([[-.105, -.012, .004, .005, .005], [-.085, -.01, .019, .014, .016], [-.045, -.006, .024, .016, .019], [-.005, -.002, .018, .012, .013]], 12, 4), (x, y, z) => z < -.04 ? (Math.sin(z * 380) > -.75 ? [4.8, 4.4, .8] : [1.6, 1.5, .3]) : colLin('#241a10'), { rough: .1 }),
    ...swBoth(s => fineBit(swLoft([[-.075, 0, .003, .004, .002], [-.045, 0, .012, .008, .003], [0, 0, .013, .009, .003], [.012, 0, .005, .005, .003]], 8).rotateZ(s * -.5).rotateY(s * .55).translate(s * .03, .02, .004), (x, y, z) => Math.abs(Math.abs(x) - .03) > .012 ? colLin('#d9a23a') : colLin('#2a1d10'))),
    ...swBoth(s => veined(s, [[.006, .014, .012], [.06, .022, .016], [.095, .024, -.012], [.085, .022, -.045], [.03, .016, -.025]], '#8d8460', '#3a3020', .002)).flat(), ...[-1, 1].flatMap(s => [.03, .012, -.008].map(z => swLimb([[s * .012, -.012, z], [s * .03, -.014, z], [s * .032, -.032, z - .004]], .003, .0014, '#1a120a', { sides: 4 })))],
  moth: () => {
    // wings are fine sheets, so that bands, eyes and scalloped edges can be painted on them
    const sheet = (s, W0, H0, z0, sweep, eye) => {
      const nx = 12, nz = 18, P0 = [], I = [];
      for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const u = i / nx, v = j / nz, sc = 1 + .035 * Math.sin(v * 31) * u, len = Math.sin(Math.min(1, u * 1.15 + .12) * 1.57), x = u * W0 * (1 - .32 * Math.pow(Math.abs(v - .35) * 1.3, 2)) * sc; P0.push(s * (.01 + x), .016 + .018 * Math.sin(u * 2.6), z0 + sweep * u + (.5 - v) * H0 * len * (.32 + .68 * u)); if (i && j) { const a = (i - 1) * (nz + 1) + j - 1, b = a + 1, c = a + nz + 1, d = c + 1; I.push(a, c, b, b, c, d); } }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P0), 3));
      g.setIndex(I);
      const ex = W0 * .6, ez = z0 + sweep * .6, base = colLin('#cdbb98'), dark = colLin('#5c4530'), pale = colLin('#f3ead2');
      return fineBit(g, (x, y, z) => { const u = Math.abs(x) / W0, r = Math.hypot(Math.abs(x) - ex, z - ez) / eye; if (r < .45) return colLin('#1a100c'); if (r < .7) return [1.5, .75, .2]; if (r < 1) return colLin('#33221a'); const w = Math.sin(u * 17 + Math.sin(z * 60) * .7); return swMix(swMix(base, dark, w > .6 ? .8 : u > .9 ? .85 : 0), pale, w < -.75 ? .7 : 0); }, { mv: beatBy(1, .015), rough: .35 });
    };
    return [
      ...swBoth(s => [sheet(s, .25, .2, .055, .05, .028), sheet(s, .18, .19, -.05, -.05, .022)]).flat(),
      fineBit(swLoft([[-.1, -.004, .004, .004, .004], [-.07, -.002, .018, .017, .017], [-.02, 0, .022, .022, .022], [.03, .002, .027, .027, .025], [.062, .002, .02, .02, .018], [.082, 0, .012, .012, .012]], 12), (x, y, z) => Math.sin(z * 200) > .4 && z < 0 ? colLin('#6e5a44') : colLin('#b8a585')),
      fineBit(swFur([0, .002, .028], [.026, .026, .038], 110, .02, .0032, { lie: .3 }), '#efe4c8', { rough: .5 }), fineBit(swFur([0, 0, -.05], [.017, .016, .05], 50, .012, .0026, { lie: .8 }), '#a8936f', { rough: .5 }), ...swBoth(s => swGlint(s * .012, .004, .08, .0085, AMBER_EYE)).flat(),
      ...swBoth(s => { const a = [s * .006, .01, .088], b = [s * .055, .03, .15]; return [swLimb([a, b], .0022, .001, '#6e5a44', { sides: 4 }), fineBit(swBlades(Array.from({ length: 18 }, (_, i) => { const k = .15 + .85 * Math.floor(i / 2) / 9, p = [0, 1, 2].map(n => lerp(a[n], b[n], k)), l = .024 * Math.sin(k * 2.7), q = i % 2 ? 1 : -1; return [p, [p[0] + q * s * l * .8, p[1] + .004, p[2] - q * l * .45 + .006], .0016]; })), '#8a7355')]; }).flat(),
      ...[-1, 1].flatMap(s => [.04, .015].map(z => swLimb([[s * .015, -.018, z], [s * .032, -.03, z + .01], [s * .034, -.05, z - .004]], .0038, .0018, '#8a7355', { sides: 4 })))];
  },
  beetle: () => {
    // each wing case has grooves pressed into it, and shines green, gold and violet as it turns away
    const shine = (x, y, z) => { const k = Math.sin(Math.abs(x) * 260) > .62 ? .28 : 1, c = swMix(swMix(colLin('#1f7f4c'), colLin('#c9b23a'), (y - .075) * 14), colLin('#4a2f8f'), (.05 - y) * 16); return c.map(v => v * k); };
    return [
      ...swBoth(s => { const g = swLoft([[-.16, .035, .004, .006, .004], [-.13, .045, .036, .035, .012], [-.06, .05, .062, .062, .016], [.02, .05, .058, .058, .016], [.058, .046, .034, .036, .014], [.066, .044, .01, .012, .01]], 22, 5); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setX(i, s * Math.max(.0015, Math.abs(x) * 1.02)); } g.computeVertexNormals(); return fineBit(g, shine, { rough: .12 }); }),
      fineBit(swLoft([[.05, .044, .05, .042, .018], [.085, .044, .054, .044, .02], [.118, .04, .034, .03, .018]], 16), '#17402a', { rough: .15 }), fineBit(swLoft([[.112, .036, .028, .02, .016], [.142, .032, .026, .018, .014], [.158, .028, .012, .01, .009]], 12), '#0f2418', { rough: .15 }),
      swLimb([[0, .045, .148], [0, .085, .178], [0, .132, .182], [0, .165, .16]], .0125, .0055, '#132a1c', { sides: 8 }), ...swBoth(s => swLimb([[0, .16, .164], [s * .026, .182, .152]], .006, .0016, '#1c3a28', { sides: 5 })), swLimb([[0, .078, .1], [0, .11, .12]], .01, .0016, '#1c3a28', { sides: 6 }),
      ...swBoth(s => swGlint(s * .024, .04, .148, .0062, AMBER_EYE)).flat(), ...swBoth(s => [swLimb([[s * .014, .025, .154], [s * .022, .02, .178], [s * .006, .018, .192]], .0055, .0012, '#0b170f', { sides: 4 }), swLimb([[s * .02, .04, .156], [s * .044, .05, .176], [s * .056, .046, .196]], .0032, .0038, '#1c3a28', { sides: 4 })]).flat(),
      ...[-1, 1].flatMap(s => [[.08, .04, 1], [.0, 0, -1], [-.085, -.045, 1]].flatMap(([z, b, ph]) => { const mv = stepBy(ph * s, .05); return [swLimb([[s * .045, .034, z], [s * .088, .056, z + b * .5], [s * .118, .016, z + b], [s * .138, .002, z + b * 1.5]], .0105, .003, '#0f2016', { mv, sides: 5 }), fineBit(swBlades([.25, .5, .75].map(k => [[s * lerp(.088, .118, k), lerp(.056, .016, k), z + b * lerp(.5, 1, k)], [s * (lerp(.088, .118, k) + .014), lerp(.056, .016, k) + .003, z + b * lerp(.5, 1, k) - .005], .0026])), '#0b170f', { mv })]; }))];
  },
  leech: () => {
    const g = curveTube([[0, .004, -.17], [0, .02, -.1], [0, .035, -.03], [0, .08, .035], [0, .15, .065], [0, .205, .12]], 1, 1, 46, 12), p = g.attributes.position, C = new THREE.CatmullRomCurve3([[0, .004, -.17], [0, .02, -.1], [0, .035, -.03], [0, .08, .035], [0, .15, .065], [0, .205, .12]].map(q => v3(...q))), q = v3();
    for (let i = 0; i <= 46; i++) { const k = i / 46, r = (.012 + .026 * Math.sin(Math.min(1, k * 1.25 + .08) * 2.3)) * (1 + .1 * Math.sin(i * 2.1)); C.getPointAt(k, q); for (let j = 0; j <= 12; j++) { const n = i * 13 + j; p.setXYZ(n, q.x + (p.getX(n) - q.x) * r, q.y + (p.getY(n) - q.y) * r, q.z + (p.getZ(n) - q.z) * r); } }
    g.computeVertexNormals();
    const mv = (x, y) => [0, 0, clamp((y - .04) * .2, 0, .035)], ring = (r, y, z) => new THREE.TorusGeometry(r, r * .36, 7, 16).rotateX(-.65).translate(0, y, z);
    return [fineBit(g, (x, y, z) => { const k = Math.abs(x) > .012 && Math.abs(x) < .02; return k ? [.42, .1, .05] : swMix(colLin('#5a1626'), colLin('#1d060d'), swGrain(Math.round(z * 60), Math.round(x * 90), Math.round(y * 60))); }, { mv }),
      fineBit(ring(.021, .209, .125), '#a53a48', { mv }), fineBit(ring(.012, .211, .127), '#d8747a', { mv, rough: .1 }), fineBit(new THREE.CircleGeometry(.014, 12).rotateX(-.65).translate(0, .21, .127), [.03, 0, .005], { mv }),
      fineBit(swBlades(Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.283, c = Math.cos(a), s = Math.sin(a); return [[c * .017, .211 + s * .0135, .128 + s * .01], [c * .006, .213 + s * .005, .134 + s * .004], .0032]; })), '#f1e6cf', { mv, rough: .1 }), fineBit(new THREE.TorusGeometry(.016, .007, 6, 14).rotateX(1.5).translate(0, .006, -.172), '#6a2030')];
  }
};
