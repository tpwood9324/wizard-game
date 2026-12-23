// ============================================================ STAFFS
// One builder per staff, in the same order as SKIN.staff in 20_data.js.
// Heights are measured from the hand: the foot is at -1, the head starts near .7, and spells leave from TIP_Y.
// A builder may return a function(t, k) that moves its parts. t is the game clock, k is how hard the staff is casting (0 to 1).
const TIP_Y = .96;

// ---- shapes
// an upright rod whose radius changes with height and angle. The grain runs along it
function rod(y0, y1, rows, cols, radius, bend = () => [0, 0]) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= rows; i++) {
    const y = lerp(y0, y1, i / rows), [bx, bz] = bend(y);
    for (let j = 0; j <= cols; j++) {
      const a = (j % cols) / cols * Math.PI * 2, r = radius(y, a);
      pos.push(bx + Math.cos(a) * r, y, bz + Math.sin(a) * r);
      uv.push(j / cols * .5, y * .8);
    }
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const a = i * (cols + 1) + j, b = a + cols + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  return closeSeam(gridGeo(pos, uv, idx), rows, cols);
}
// a tube along a curve. radius(t, a) runs from 0 to 1 along it. Taper it to nothing to close an end
function pipe(pts, radius, seg = 24, sides = 8, closed = false) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => v3(...p)), closed), F = c.computeFrenetFrames(seg, closed), L = c.getLength(), q = v3(), n = v3();
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    c.getPointAt(i / seg, q);
    for (let j = 0; j <= sides; j++) {
      const a = (j % sides) / sides * Math.PI * 2, r = radius(i / seg, a);
      n.set(0, 0, 0).addScaledVector(F.normals[i], Math.cos(a)).addScaledVector(F.binormals[i], Math.sin(a));
      pos.push(q.x + n.x * r, q.y + n.y * r, q.z + n.z * r);
      uv.push(j / sides * .4, i / seg * L * .8);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < sides; j++) {
    const a = i * (sides + 1) + j, b = a + sides + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  return closeSeam(gridGeo(pos, uv, idx), seg, sides);
}
function gridGeo(pos, uv, idx) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
// blends the normals where the last column meets the first, so no line shows
function closeSeam(g, rows, cols) {
  const n = g.attributes.normal, s = v3();
  for (let i = 0; i <= rows; i++) {
    const a = i * (cols + 1), b = a + cols;
    s.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, s.x, s.y, s.z); n.setXYZ(b, s.x, s.y, s.z);
  }
  return g;
}
const facet = g => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return q; };
// a cut crystal standing on the origin
const crystal = (r, h, sides = 6) => facet(new THREE.LatheGeometry([[0, -r * .6], [r * .72, 0], [r, h * .3], [r * .86, h * .66], [0, h]].map(p => new THREE.Vector2(...p)), sides));
// a small cut stone centred on the origin
const stone = (r, h = r * 1.4) => facet(new THREE.LatheGeometry([[0, -h], [r, -h * .15], [r, h * .15], [r * .55, h * .8], [0, h * .8]].map(p => new THREE.Vector2(...p)), 8));
// a flat shape cut from plate, with bevelled edges, centred on its own thickness. flip mirrors it left to right
function plate(shape, depth, bevel, flip) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, curveSegments: 14, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }).translate(0, 0, -depth / 2);
  const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 3.5, u.getY(i) * 3.5);
  if (!flip) return g;
  g.scale(-1, 1, 1);
  for (const k of ['position', 'normal', 'uv']) {   // a mirrored triangle faces the wrong way until two of its corners swap
    const at = g.attributes[k], n = at.itemSize, d = at.array;
    for (let i = 0; i < at.count; i += 3) for (let c = 0; c < n; c++) { const a = (i + 1) * n + c, b = (i + 2) * n + c, t = d[a]; d[a] = d[b]; d[b] = t; }
  }
  return g;
}
const polar = (r, a, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
const flat = r => () => r;
const taper = (r0, r1, pow = 1) => t => lerp(r0, r1, Math.pow(t, pow));

// ---- the glowing stone: bright inside, deep colour at the edge, with light drifting through it
function staffGem(col, U, uGem) {
  const c = new THREE.Color(col), m = charMat(new THREE.MeshStandardMaterial({ color: c.clone().multiplyScalar(.12), roughness: .16, metalness: 0, envMapIntensity: .55, emissive: c, emissiveIntensity: 1 }), U), base = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    base(s); s.uniforms.uGem = uGem; s.uniforms.nz = NZ;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGp=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGp;uniform float uGem,wt;uniform sampler2D nz;').replace('#include <emissivemap_fragment>', `
      {float nv=saturate(dot(normal,normalize(vViewPosition)));
       float a=texture2D(nz,vGp.xy*1.7+vec2(wt*.017,-wt*.03)).r,b=texture2D(nz,vGp.zy*2.3+vec2(-wt*.023,wt*.019)+a*.12).r;
       float vein=pow(max(0.,1.-abs(2.*b-1.)*2.2),3.),mist=smoothstep(.3,.7,a);
       float core=pow(nv,3.);
       totalEmissiveRadiance*=uGem*(.2+.5*mist*nv+.8*core*(.4+mist)+1.3*vein*nv);
       totalEmissiveRadiance+=uGem*vec3(.3)*core*vein;}`);
  };
  m.customProgramCacheKey = () => 'chargem';
  return m;
}

// ---- parts most staffs share
// B holds the materials and these helpers: add(shape, material, x, y, z, parent) and joint(parent, x, y, z) for anything that moves
const woodBend = y => { const k = 1 - THREE.MathUtils.smoothstep(y, .38, .6); return [Math.sin(y * 5.1) * .009 * k, Math.cos(y * 4.3 + 1) * .007 * k]; };
const barkR = r => (y, a) => r * (1 + .07 * Math.sin(a * 3 + y * 7) + .05 * Math.sin(a * 5 - y * 13) + .09 * Math.pow(Math.max(0, Math.sin(y * 9.5 + 1.2)), 12));
const smoothR = r => () => r;
// a moulded metal collar
function band(B, y, r, big = 1, bend = woodBend) {
  const [x, z] = bend(y), h = .013 * big, w = .008 * big;
  B.add(lathe([[r - .004, -h], [r + w * .7, -h], [r + w * .8, -h * .55], [r + w * .4, -h * .4], [r + w * 1.3, 0], [r + w * .4, h * .4], [r + w * .8, h * .55], [r + w * .7, h], [r - .004, h]], 20), B.gold, x, y, z);
}
// leather wound round the shaft, between two collars
function grip(B, y0, y1, r, bend = woodBend) {
  B.add(rod(y0, y1, Math.round((y1 - y0) * 150), 10, (y, a) => { const s = (y * 34 + a / 6.2832) % 1, t = s < 0 ? s + 1 : s; return r + .0035 + .0035 * t; }, bend), B.leather);
  band(B, y0, r + .003, .8, bend); band(B, y1, r + .003, .8, bend);
}
// the metal foot, wide enough to swallow the end of the shaft
function foot(B, r, bend = woodBend) {
  const [x, z] = bend(-.9);
  B.add(lathe([[0, -1.01], [.009, -.985], [.014, -.955], [r + .006, -.94], [r + .01, -.925], [r + .005, -.915], [r + .005, -.86], [r + .011, -.85], [r + .011, -.835], [r + .003, -.825], [r - .004, -.825]], 20), B.gold, x, 0, z);
}
// shaft, foot and two grips: one where the hand is, one where it holds in first person
function shaft(B, mat, r, top, rf = smoothR, bend = woodBend) {
  B.add(rod(-.94, top, 48, 12, rf(r), bend), mat);
  foot(B, r, bend); grip(B, -.13, .13, r, bend); grip(B, .32, .5, r, bend);
}

// a horned skull centred at height HY, looking along +z. Hands back the jaw, which swings on its own hinge
function skullHead(B, parent, HY, b) {
  const dark = B.plain('#1a1210', { roughness: 1 }), add = (g, m, x, y, z, p) => B.add(g, m, x, y, z, p || parent);
  // the head: a sphere with more of its points at the front, pushed into shape
  const g = new THREE.SphereGeometry(1, 52, 38), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const q = p.getY(i), r0 = Math.sqrt(Math.max(0, 1 - q * q)); let a = Math.atan2(p.getX(i), p.getZ(i)); a -= .4 * Math.sin(a);
    let x = Math.sin(a) * r0 * .078, y = q * .088, z = Math.cos(a) * r0 * .096;
    if (z > 0) z *= .92; else { y += z * -.12; z *= 1.05; }
    if (y < -.03) x *= 1 - Math.min(1, (-.03 - y) / .055) * .28;
    const front = THREE.MathUtils.smoothstep(z, .0, .05), side = Math.abs(x);
    x += Math.sign(x) * .012 * Math.exp(-(((side - .055) / .02) ** 2 + ((y + .03) / .013) ** 2)) * front;   // cheekbones
    z += .01 * Math.exp(-(((side - .032) / .024) ** 2 + ((y - .026) / .009) ** 2)) * front;   // brow
    const e = Math.hypot((side - .033) / .024, (y - .001) / .021); if (e < 1) z -= .036 * Math.pow(1 - e * e, .6) * front;   // eyes
    const n = Math.hypot(x / (.013 * (1 + (-.02 - y) * 14)), (y + .036) / .017); if (n < 1) z -= .022 * Math.sqrt(1 - n * n) * front;   // nose
    if (z > .03 && y < -.055) z += .008 * Math.min(1, (-.055 - y) / .012);
    p.setXYZ(i, x, Math.max(y, -.076), z);
  }
  g.computeVertexNormals(); add(g, b, 0, HY, 0);
  [-1, 1].forEach(s => { add(new THREE.SphereGeometry(.018, 12, 8).scale(1, 1, .4), dark, s * .032, HY - .001, .054); add(new THREE.SphereGeometry(.0105, 12, 8), B.glow, s * .032, HY - .001, .062); });
  add(new THREE.SphereGeometry(.0105, 10, 8).scale(1, 1.25, .5), dark, 0, HY - .037, .071);
  const tooth = (P, i, n, y, r, z, h) => { const a = (i - (n - 1) / 2) * .27, o = add(new THREE.CylinderGeometry(.0052, .0042, h, 6), b, Math.sin(a) * r, y, z + Math.cos(a) * r * 1.1, P); o.rotation.y = a; };
  for (let i = 0; i < 8; i++) tooth(null, i, 8, HY - .081, .042, .032, .017);
  const J = B.joint(parent, 0, HY - .045, .0);
  add(pipe([[-.05, .012, .0], [-.05, -.026, .004], [-.041, -.05, .03], [-.021, -.058, .068], [0, -.06, .075], [.021, -.058, .068], [.041, -.05, .03], [.05, -.026, .004], [.05, .012, .0]], t => .0115 - .003 * Math.abs(t * 2 - 1), 40, 8), b, 0, 0, 0, J);
  for (let i = 0; i < 7; i++) tooth(J, i, 7, -.047, .036, .03, .016);
  // ridged horns with a collar at each root
  for (const s of [-1, 1]) {
    add(pipe([[s * .05, HY + .045, -.012], [s * .1, HY + .068, -.024], [s * .158, HY + .1, -.026], [s * .188, HY + .17, -.012], [s * .172, HY + .25, .018], [s * .135, HY + .305, .046]], t => .0225 * Math.pow(1 - t, .75) * (1 + .1 * Math.sin(t * 74) * (1 - t)) + .0004, 64, 10), b);
    const o = add(new THREE.TorusGeometry(.0225, .005, 8, 20), B.gold, s * .092, HY + .065, -.022); o.rotation.y = Math.PI / 2; o.rotation.z = s * .4;
  }
  add(stone(.017, .024), B.gem, 0, HY + .05, .068).rotation.x = -.5;
  add(new THREE.TorusGeometry(.0185, .0035, 6, 18), B.gold, 0, HY + .05, .069).rotation.x = -.5;
  return J;
}
// a creased leaf that stands on its own stem end, and a way to plant one facing outward
const leafGeo = L => { const q = new THREE.PlaneGeometry(1, 1, 2, 5), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) + .5, x = p.getX(i), h = Math.sin(Math.pow(t, .75) * Math.PI) * .46; p.setXYZ(i, x * h * L, t * L, Math.abs(x) * h * L * .55 - t * t * L * .3); } q.computeVertexNormals(); return q; };
function growLeaf(B, m, x, y, z, out, lift, L, p) {
  const o = B.add(leafGeo(L), m, x, y, z, p);
  o.quaternion.setFromUnitVectors(v3(0, 1, 0), v3(Math.cos(out), lift, Math.sin(out)).normalize()); o.rotateY(out * 2.3);
  return o;
}
// the outline of a cog with n teeth and a round hole
function cogShape(n, r1, r0, hole) {
  const q = new THREE.Shape(), h = new THREE.Path();
  for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * 6.2832, d = i % 4 < 2 ? r1 : r0; i ? q.lineTo(Math.cos(a) * d, Math.sin(a) * d) : q.moveTo(d, 0); }
  h.absarc(0, 0, hole, 0, 6.2832, true); q.holes.push(h); return q;
}
// one jagged spark from a to b, each [x, y], in a group of its own so it can be switched on and off. arch bows it upward
function sparkBolt(B, a, b, rand, wild, arch = 0) {
  const v = [], J = B.joint(B.staff);
  for (let j = 0; j <= 7; j++) { const t = j / 7, w = j && j < 7 ? wild : 0; v.push(v3(lerp(a[0], b[0], t) + (rand() - .5) * w, lerp(a[1], b[1], t) + (rand() - .5) * w + Math.sin(t * 3.14) * arch, (rand() - .5) * w)); }
  for (let j = 0; j < 7; j++) { const d = v[j + 1].clone().sub(v[j]), o = B.add(new THREE.CylinderGeometry(.0024, .0024, d.length(), 4), B.glow, 0, 0, 0, J); o.position.copy(v[j]).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); }
  return J;
}
const sparkOn = (t, i, chance) => Math.abs(Math.sin((Math.floor(t * 13) + i * 7) * 12.9898) * 43758.5453) % 1 < chance;

// lets a hanging part point down however the staff is tilted, then adds its own swing
const _dq = new THREE.Quaternion(), _du = v3(), _dUp = v3(0, 1, 0), _de = new THREE.Euler();
function dangle(J, sx, sz) {
  J.parent.getWorldQuaternion(_dq).invert(); _du.set(0, 1, 0).applyQuaternion(_dq);
  J.quaternion.setFromUnitVectors(_dUp, _du).multiply(_dq.setFromEuler(_de.set(sx, 0, sz)));
}

const STAFFS = [
  // Crook: one gnarled branch, bent round on itself, with a bezel stone wired into the curl
  B => {
    const w = B.wood('#c9a184');
    shaft(B, w, .026, .56, barkR);
    B.add(pipe([[0, .5, 0], [0, .6, 0], [.008, .7, 0], [.052, .79, 0], [.118, .88, 0], [.142, .985, 0], [.105, 1.085, 0], [.015, 1.13, 0], [-.08, 1.1, 0], [-.128, 1.02, 0], [-.115, .93, 0], [-.055, .885, 0], [-.01, .9, .012]],
      (t, a) => (t > .97 ? (1 - t) / .03 : 1) * lerp(.0265, .012, t) * (1 + .1 * Math.sin(a * 3 + t * 22) + .07 * Math.sin(a * 5 - t * 41) + .16 * Math.pow(Math.max(0, Math.sin(t * 24)), 10)), 72, 10), w);
    // broken twigs
    B.add(pipe([[.13, .92, 0], [.165, .94, .01], [.182, .975, .012]], taper(.011, .003), 8, 6), w);
    B.add(pipe([[.07, 1.11, 0], [.09, 1.15, -.012], [.088, 1.185, -.016]], taper(.01, .001), 8, 6), w);
    B.add(pipe([[-.115, 1.05, 0], [-.15, 1.08, .01], [-.162, 1.115, .008]], taper(.009, .001), 8, 6), w);
    // a root that climbs the neck
    const v = []; for (let i = 0; i <= 16; i++) { const t = i / 16, a = t * 13 + 1, y = .53 + t * .22, x = y > .7 ? (y - .7) * .45 : 0; v.push([x + Math.cos(a) * .029, y, Math.sin(a) * .029]); }
    B.add(pipe(v, t => .007 * Math.sin(Math.min(1, (1 - t) * 5) * 1.57) + .0005, 60, 6), w);
    band(B, .53, .027, 1.2);
    // the stone, its bezel and the wires that hold it
    B.add(stone(.05, .062), B.gem, .008, 1.0, 0);
    B.add(new THREE.TorusGeometry(.058, .006, 8, 32), B.gold, .008, 1.0, 0);
    for (const [x, y] of [[.128, 1.05], [-.09, 1.085], [-.108, .925], [.13, .93]]) {
      const dx = x - .008, dy = y - 1, d = Math.hypot(dx, dy), s = .06 / d;
      B.add(pipe([[.008 + dx * s, 1 + dy * s, 0], [.008 + dx * (s + 1) / 2, 1 + dy * (s + 1) / 2, .008], [x, y, 0]], flat(.0032), 8, 5), B.gold);
    }
    // a charm on a cord
    const C = B.joint(B.staff, .142, .955, .016);
    B.add(pipe([[0, .02, 0], [0, -.03, .003], [0, -.075, 0]], flat(.0025), 6, 5), B.leather, 0, 0, 0, C);
    B.add(new THREE.SphereGeometry(.009, 10, 8), B.gold, 0, -.05, 0, C);
    B.add(stone(.012, .022), B.gem, 0, -.095, 0, C);
    return (t, k) => { dangle(C, Math.sin(t * 1.7 + 1) * .12, Math.sin(t * 2.3) * .16 + k * .5); };
  },

  // Crystal spire: a cluster of cut crystal in a claw setting, with shards that circle it
  B => {
    shaft(B, B.wood('#8f7a78'), .025, .72, barkR);
    band(B, .62, .026, 1.3);
    B.add(rod(.66, .845, 16, 40, (y, a) => { const t = (y - .66) / .185; return lerp(.028, .066, Math.sin(t * 1.57)) + .004 * t * Math.abs(Math.sin(a * 5)); }), B.gold);
    B.add(new THREE.TorusGeometry(.066, .0075, 8, 40).rotateX(Math.PI / 2), B.gold, 0, .845, 0);
    B.add(new THREE.CircleGeometry(.066, 24).rotateX(-Math.PI / 2), B.iron, 0, .84, 0);
    B.add(crystal(.048, .42), B.gem, 0, .84, 0);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + .3, h = [.2, .14, .23, .13, .18, .15][i], c = B.add(crystal(.021, h, 5), B.gem, Math.cos(a) * .043, .838, Math.sin(a) * .043);
      c.rotation.set(Math.sin(a) * .42, a, -Math.cos(a) * .42);
    }
    for (let i = 0; i < 5; i++) {
      const a = i * 1.2566;
      B.add(pipe([polar(.06, a, .77), polar(.088, a, .83), polar(.094, a, .895), polar(.074, a, .955), polar(.05, a, .99)], t => .0095 * (1 - t * .55) * Math.min(1, (1 - t) * 8) + .0004, 18, 7), B.gold);
      B.add(new THREE.SphereGeometry(.008, 8, 6), B.gold, ...polar(.066, a + .628, .845));
    }
    const O = B.joint(B.staff, 0, 1.06, 0);
    for (let i = 0; i < 4; i++) { const a = i * 1.571, s = B.add(stone(.011, .026), B.gem, Math.cos(a) * .115, (i % 2 - .5) * .07, Math.sin(a) * .115, O); s.rotation.z = .3; }
    return (t, k) => { O.rotation.y = t * 1.1; O.position.y = 1.06 + Math.sin(t * 1.6) * .012; O.scale.setScalar(1 + k * .5); };
  },

  // Ringed orb: a true gimbal. Each ring turns on pins set in the one outside it
  B => {
    shaft(B, B.wood('#7d6a5c'), .025, .72);
    B.add(lathe([[.026, .56], [.034, .57], [.03, .59], [.027, .62], [.036, .66], [.044, .69], [.036, .72], [.022, .745], [.03, .765], [.02, .785], [0, .79]], 28), B.gold);
    for (const s of [-1, 1]) {
      B.add(pipe([[s * .012, .755, 0], [s * .07, .785, 0], [s * .132, .855, 0], [s * .158, .97, 0]], taper(.0125, .008), 24, 8), B.gold);
      B.add(new THREE.SphereGeometry(.0135, 12, 8), B.gold, s * .158, .97, 0);
      B.add(pipe([[s * .07, .787, 0], [s * .105, .775, 0], [s * .122, .795, 0], [s * .112, .812, 0]], taper(.006, .002), 14, 6), B.gold);
    }
    const hoop = (P, r, w) => { B.add(new THREE.TorusGeometry(r, .0062, 8, 56).scale(1, 1, 1.9), B.gold, 0, 0, 0, P); for (let i = 0; i < w; i++) { const a = (i + .5) / w * 6.2832; B.add(new THREE.SphereGeometry(.0072, 8, 6), B.gem, Math.cos(a) * r, Math.sin(a) * r, .009, P); } };
    const pins = (P, r, up) => [-1, 1].forEach(s => { const o = B.add(new THREE.CylinderGeometry(.0042, .0042, .024, 8), B.gold, up ? 0 : s * r, up ? s * r : 0, 0, P); if (!up) o.rotation.z = Math.PI / 2; });
    const R1 = B.joint(B.staff, 0, .97, 0), R2 = B.joint(R1), R3 = B.joint(R2);
    hoop(R1, .138, 8); pins(R1, .149, false); hoop(R2, .115, 0); pins(R2, .127, true); hoop(R3, .092, 6); pins(R3, .104, false);
    B.add(new THREE.SphereGeometry(.06, 28, 20), B.gem, 0, .97, 0);
    return (t, k) => { R1.rotation.x = t * .7; R2.rotation.y = t * 1.1 + .8; R3.rotation.x = t * 1.7 + 1.6; };
  },

  // Skull: horned, set on its own backbone. The jaw drops when it casts
  B => {
    const b = B.plain('#e4d8bc', { roughness: .55 });
    shaft(B, B.wood('#5e4a44'), .025, .58, barkR);
    band(B, .56, .027, 1.5);
    B.add(rod(.57, .89, 8, 10, () => .0125, y => [0, (.592 - y) * .093]), b);
    for (let i = 0; i < 7; i++) {
      const y = .592 + i * .043, s = 1 - i * .035;
      B.add(lathe([[0, -.017], [.019, -.017], [.023, -.011], [.016, 0], [.023, .011], [.019, .017], [0, .017]], 14), b, 0, y, -.004 * i, null).scale.set(s, 1, s);
      for (const a of [-2.6, -.54, -1.571]) B.add(pipe([polar(.012 * s, a, y), polar(.032 * s, a, y - .004), polar(.047 * s, a, y - .016)], taper(.007, .001), 6, 5), b, 0, 0, -.004 * i);
    }
    const J = skullHead(B, B.staff, .955, b);
    return (t, k) => { J.rotation.x = .06 + Math.max(0, Math.sin(t * .9)) * .04 + k * .5; };
  },

  // Living branch: three stems grown round each other, opening into a cage of leaves
  B => {
    const w = B.wood('#a89a6c'), leaf = B.plain('#6f9f34', { side: THREE.DoubleSide, roughness: .55 }), leaf2 = B.plain('#a3bf4a', { side: THREE.DoubleSide, roughness: .55 }), none = () => [0, 0];
    for (let s = 0; s < 3; s++) {
      const v = []; for (let i = 0; i <= 22; i++) { const t = i / 22, a = s * 2.094 + t * 11, r = .0135 + .012 * Math.pow(Math.max(0, .12 - t) / .12, 2); v.push(polar(r, a, lerp(-1.0, .72, t))); }
      B.add(pipe(v, (t, a) => .0165 * Math.min(1, t * 14 + .25) * (1 + .12 * Math.sin(a * 2 + t * 60) + .2 * Math.pow(Math.max(0, Math.sin(t * 40 + s * 2)), 14)), 84, 8), w);
    }
    grip(B, -.13, .13, .0305, none); grip(B, .32, .5, .0305, none);
    const grow = (x, y, z, out, lift, L, m) => growLeaf(B, m, x, y, z, out, lift, L);
    const prof = [[.66, .014], [.74, .05], [.83, .092], [.93, .11], [1.03, .1], [1.12, .066], [1.2, .034], [1.27, .03]];
    for (let i = 0; i < 5; i++) {
      const a0 = i * 1.2566 + .3, top = 1 + (i % 3) * .035, v = prof.map(([y, r], j) => polar(r * (j === 7 ? 1 + (i % 2) * .7 : 1), a0 + j * .2, .66 + (y - .66) * top));
      B.add(pipe(v, (t, a) => lerp(.0125, .0035, t) * (1 + .14 * Math.sin(a * 2 + t * 30)) * Math.min(1, (1 - t) * 14) + .0004, 40, 7), w);
      [2, 4, 5, 6].forEach((j, n) => { const [x, y, z] = v[j], out = a0 + j * .2 + (n % 2 ? .7 : -.6); grow(x, y, z, out, .5 + n * .25, [.075, .062, .055, .045][n], (i + n) % 3 ? leaf : leaf2); });
      B.add(new THREE.SphereGeometry(.0085, 8, 6), B.gem, ...v[7]);
      grow(...v[7], a0 + 1.4, .9, .042, leaf2);
    }
    // a sprig on the stem, and shelf mushrooms below it
    B.add(pipe([[.02, .57, .01], [.05, .6, .02], [.066, .64, .022]], taper(.006, .001), 8, 6), w);
    grow(.05, .6, .02, .9, .6, .05, leaf); grow(.066, .64, .022, -.3, 1.4, .05, leaf2);
    for (let i = 0; i < 3; i++) { const a = 2.4 + i * .5; B.add(new THREE.SphereGeometry(.02 - i * .004, 12, 6, 0, 6.2832, 0, 1.57).scale(1, .6, 1), B.gold, ...polar(.031, a, .565 + i * .028)); }
    B.add(new THREE.SphereGeometry(.058, 26, 18), B.gem, 0, .965, 0);
    const O = B.joint(B.staff, 0, .965, 0); for (let i = 0; i < 3; i++) B.add(new THREE.SphereGeometry(.006, 8, 6), B.glow, ...polar(.082, i * 2.094, (i - 1) * .03), O);
    return (t, k) => { O.rotation.y = -t * 1.3; O.rotation.x = .3; };
  },

  // Twin blades: a split spearhead of bright steel, inlaid and gilded, with the stone clasped between
  B => {
    const wrap = B.wood('#4a3a3e'), blade = B.metal('#8c9cb4'); blade.envMapIntensity = 1;
    shaft(B, wrap, .024, .74);
    for (const d of [1, -1]) { const v = []; for (let i = 0; i <= 14; i++) { const t = i / 14, a = d * t * 7.5; v.push(polar(.0255, a, lerp(.52, .7, t))); } B.add(pipe(v, flat(.0032), 60, 5), B.gold); }
    B.add(lathe([[.024, .68], [.034, .69], [.03, .705], [.026, .72], [.042, .745], [.046, .765], [.034, .785], [.02, .8], [0, .803]], 28), B.gold);
    const sh = new THREE.Shape(); sh.moveTo(.012, .752); sh.quadraticCurveTo(.11, .755, .15, .86); sh.lineTo(.182, .872); sh.quadraticCurveTo(.168, .905, .162, .93); sh.quadraticCurveTo(.168, 1.09, .062, 1.29); sh.quadraticCurveTo(.108, 1.1, .092, .97); sh.quadraticCurveTo(.078, .86, .012, .802); sh.closePath();
    for (const s of [-1, 1]) {
      B.add(plate(sh, .007, .0055, s < 0), blade);
      B.add(pipe([[s * .014, .803, 0], [s * .06, .842, 0], [s * .086, .91, 0], [s * .097, .99, 0], [s * .098, 1.08, 0], [s * .088, 1.17, 0]], t => .0095 * Math.sqrt(1 - t) + .0004, 30, 8), B.gold);
      for (const f of [-1, 1]) B.add(pipe([[s * .075, .815, f * .0088], [s * .113, .865, f * .0088], [s * .13, .95, f * .0088], [s * .13, 1.05, f * .0088], [s * .112, 1.15, f * .0088]], t => .0036 * Math.sin(Math.min(1, t * 6) * 1.57) * Math.sin(Math.min(1, (1 - t) * 4) * 1.57) + .0002, 28, 5), B.gem);
      B.add(new THREE.SphereGeometry(.008, 10, 8), B.gold, s * .026, .776, .034);
    }
    for (let i = 0; i < 4; i++) B.add(pipe([polar(.02, i * 1.571 + .785, .79), polar(.043, i * 1.571 + .785, .845), polar(.041, i * 1.571 + .785, .905), polar(.022, i * 1.571 + .785, .94)], t => .0065 * (1 - t * .7), 14, 6), B.gold);
    const J = B.joint(B.staff, 0, .94, 0); B.add(facet(new THREE.LatheGeometry([[0, -.085], [.034, -.02], [.034, .02], [0, .13]].map(q => new THREE.Vector2(...q)), 6)), B.gem, 0, 0, 0, J);
    return (t, k) => { J.rotation.y = t * .9 + k * 2; };
  },

  // Dragon claw: a scaled forearm and four talons shut round a stone
  B => {
    const hide = B.plain('#3d5148', { roughness: .42, metalness: .15 }), horn = B.plain('#e2d3ae', { roughness: .4 });
    shaft(B, B.wood('#5b4a44'), .025, .6, barkR);
    band(B, .555, .028, 1.7);
    B.add(rod(.56, .84, 60, 36, (y, a) => {
      const t = (y - .56) / .28, r = .027 + .012 * Math.sin(Math.min(1, t * 1.5) * 1.57) + .02 * THREE.MathUtils.smoothstep(t, .55, 1), row = t * 12, i = Math.floor(row), f = row - i, u = a / 6.2832 * 9 + (i % 2) * .5, c = Math.abs(u - Math.floor(u) - .5) * 2;
      return (t > .97 ? .6 : 1) * (r + .0085 * (1 - f * .9) * Math.max(0, 1 - Math.pow(c, 1.5)) - .001);
    }), hide);
    B.add(new THREE.SphereGeometry(.05, 20, 12).scale(1, .5, 1), hide, 0, .835, 0);
    for (let i = 0; i < 4; i++) {
      const a = i * 1.571 + .5, d = i === 3 ? .92 : 1;
      B.add(pipe([polar(.03, a, .815), polar(.075, a, .84), polar(.108 * d, a, .9), polar(.114 * d, a, .97), polar(.095 * d, a, 1.035)], (t, q) => lerp(.0205, .0135, t) * (1 + .2 * Math.exp(-(((t - .42) / .09) ** 2)) + .18 * Math.exp(-(((t - .78) / .08) ** 2)) + .07 * Math.sin(t * 52)) * Math.min(1, (1 - t) * 12 + .3), 40, 9), hide);
      B.add(pipe([polar(.1 * d, a, 1.018), polar(.084 * d, a, 1.052), polar(.052 * d, a, 1.082), polar(.012, a, 1.088)], t => .0155 * Math.pow(1 - t, .7) + .0003, 20, 9), horn);
      for (const [r, y] of [[.112, .893], [.128, .965]]) { const o = B.add(new THREE.ConeGeometry(.0075, .028, 7), horn, ...polar(r * d + .009, a, y)); o.rotation.set(0, -a, -1.2); }
    }
    for (let i = 0; i < 4; i++) { const y = .6 + i * .052, o = B.add(new THREE.ConeGeometry(.0095, .045 - i * .003, 8), horn, 0, y, -.05 - i * .003); o.rotation.x = -1.05; }
    B.add(new THREE.SphereGeometry(.074, 30, 22), B.gem, 0, .955, 0);
    // gold on one finger
    const ra = 1.571 + .5, o = B.add(new THREE.TorusGeometry(.0195, .005, 8, 20).rotateX(Math.PI / 2), B.gold, ...polar(.113, ra, .935)); o.rotation.y = -ra;
    const O = B.joint(B.staff, 0, .955, 0); for (let i = 0; i < 3; i++) B.add(new THREE.SphereGeometry(.0055, 8, 6), B.glow, ...polar(.092, i * 2.094, 0), O);
    return (t, k) => { O.rotation.set(.5, t * 1.9, .3); };
  },

  // Crescent moon: a gilded moon that cradles a star, with smaller stars wheeling round it
  B => {
    shaft(B, B.wood('#6d6f98'), .024, .74);
    const v = []; for (let i = 0; i <= 12; i++) { const t = i / 12; v.push(polar(.0252, t * 9, lerp(.52, .7, t))); }
    B.add(pipe(v, flat(.0034), 60, 5), B.gold);
    B.add(lathe([[.024, .66], [.036, .675], [.03, .695], [.024, .72], [.034, .745], [.03, .765], [.016, .785], [.01, .82], [0, .82]], 26), B.gold);
    // the moon leans back a little, open to the upper right
    const M = new THREE.Group(); M.position.set(0, .98, 0); M.rotation.z = .55; B.staff.add(M);
    const R = .172, r = .136, off = .062, X = (R * R - r * r + off * off) / (2 * off), Y = Math.sqrt(R * R - X * X), sh = new THREE.Shape();
    sh.absarc(0, 0, R, Math.atan2(Y, X), Math.atan2(-Y, X) + Math.PI * 2, false); sh.absarc(off, 0, r, Math.atan2(-Y, X - off) + Math.PI * 2, Math.atan2(Y, X - off), true);
    B.add(plate(sh, .018, .006), B.gold, 0, 0, 0, M);
    const rim = []; for (let i = 0; i <= 20; i++) { const a = lerp(1.15, 5.13, i / 20); rim.push([Math.cos(a) * (R - .012), Math.sin(a) * (R - .012), 0]); }
    for (const f of [-1, 1]) {
      B.add(pipe(rim.map(q => [q[0], q[1], f * .016]), t => .0042 * Math.sin(Math.min(1, t * 5) * 1.57) * Math.sin(Math.min(1, (1 - t) * 5) * 1.57) + .0003, 48, 6), B.steel, 0, 0, 0, M);
      for (const [a, s] of [[3.14, .0115], [2.62, .008], [3.66, .008], [2.2, .0055], [4.08, .0055]]) { const q = (r - off * Math.cos(a - Math.PI) + R) / 2 - .008; B.add(new THREE.SphereGeometry(s, 12, 8).scale(1, 1, .5), B.gem, Math.cos(a) * q, Math.sin(a) * q, f * .0155, M); }
    }
    // the star
    const S = B.joint(B.staff, .03, .985, 0);
    const pt = (a, L, w) => { const o = B.add(facet(new THREE.ConeGeometry(w, L, 4)), B.gem, Math.cos(a) * L / 2, Math.sin(a) * L / 2, 0, S); o.rotation.z = a - Math.PI / 2; };
    for (let i = 0; i < 4; i++) { pt(i * 1.571 + 1.571, i ? .07 : .09, .019); pt(i * 1.571 + .785, .042, .015); }
    B.add(new THREE.SphereGeometry(.02, 14, 10), B.gem, 0, 0, 0, S);
    const O = B.joint(B.staff, 0, .98, 0); for (let i = 0; i < 5; i++) B.add(new THREE.OctahedronGeometry(.0085 - i % 2 * .003), B.glow, ...polar(.215, i * 1.2566, 0), O);
    // drops that hang under the moon
    const D = [-.105, -.07].map((x, i) => { const y = .98 - Math.sqrt(R * R - x * x) - .004, J = B.joint(B.staff, x, y, 0), L = .055 - i * .018; B.add(pipe([[0, .006, 0], [0, -L / 2, .001], [0, -L, 0]], flat(.002), 4, 5), B.gold, 0, 0, 0, J); B.add(stone(.0095, .018), B.gem, 0, -L - .014, 0, J); return J; });
    return (t, k) => { S.rotation.z = Math.sin(t * .8) * .2; S.rotation.y = t * .9; S.scale.setScalar(1 + Math.sin(t * 2.2) * .05 + k * .35); O.rotation.set(.38, t * .55, .2); D.forEach((J, i) => { dangle(J, 0, Math.sin(t * 2.1 + i) * .2 + k * .4); }); };
  },

  // Hourglass: glowing sand that really runs, in a frame that tips over when the top is empty
  B => {
    const glass = B.plain('#dff3ff', { roughness: .05, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide });
    shaft(B, B.wood('#8a6a50'), .025, .72);
    B.add(lathe([[.025, .57], [.036, .58], [.032, .6], [.028, .63], [.04, .67], [.047, .7], [.036, .73], [.02, .75], [0, .752]], 28), B.gold);
    for (const s of [-1, 1]) {
      B.add(pipe([[0, .735, 0], [s * .075, .755, 0], [s * .142, .83, 0], [s * .148, .97, 0]], taper(.0125, .009), 26, 8), B.gold);
      const q = cogShape(14, .033, .026, .013);
      const J = B.joint(B.staff, s * .163, .97, 0); J.rotation.y = Math.PI / 2; const W = B.joint(J); W.name = 'cog' + s; B.add(plate(q, .006, .0015), B.gold, 0, 0, 0, W); for (let i = 0; i < 3; i++) B.add(new THREE.BoxGeometry(.05, .005, .006), B.gold, 0, 0, 0, W).rotation.z = i * 1.047;
      B.add(new THREE.SphereGeometry(.0105, 12, 8), B.gold, s * .172, .97, 0);
    }
    const F = B.joint(B.staff, 0, .97, 0);
    for (const s of [-1, 1]) {
      const cap = lathe([[0, .128], [.07, .128], [.084, .134], [.086, .143], [.078, .15], [.05, .154], [.036, .166], [.014, .172], [0, .182]], 32), o = B.add(cap, B.gold, 0, 0, 0, F); if (s < 0) o.rotation.x = Math.PI;
      B.add(new THREE.CylinderGeometry(.0045, .0045, .026, 8), B.gold, s * .128, 0, 0, F).rotation.z = Math.PI / 2;
    }
    B.add(new THREE.TorusGeometry(.111, .006, 8, 40).rotateX(Math.PI / 2), B.gold, 0, 0, 0, F);
    for (let i = 0; i < 4; i++) {
      const a = i * 1.571 + .785;
      B.add(lathe([[.004, -.13], [.0055, -.1], [.0045, -.06], [.0085, -.03], [.005, -.014], [.0095, 0], [.005, .014], [.0085, .03], [.0045, .06], [.0055, .1], [.004, .13]], 10), B.gold, Math.cos(a) * .072, 0, Math.sin(a) * .072, F);
      B.add(new THREE.BoxGeometry(.034, .006, .006), B.gold, Math.cos(a) * .092, 0, Math.sin(a) * .092, F).rotation.y = -a;
    }
    const bulb = []; for (let i = -14; i <= 14; i++) { const y = i / 14 * .128, t = Math.abs(i) / 14; bulb.push([.0065 + .05 * Math.pow(Math.sin(Math.min(1, t * 1.25) * 1.57), 1.6) - .008 * Math.max(0, t - .8) * 5, y]); }
    const gl = B.add(lathe(bulb, 28), glass, 0, 0, 0, F); gl.castShadow = false; gl.renderOrder = 3;
    // sand above shrinks toward the neck, sand below piles up from the floor
    const up = B.joint(F), dn = B.joint(F, 0, -.126, 0), st = B.joint(F);
    B.add(lathe([[0, .004], [.006, .012], [.022, .036], [.043, .066], [.047, .082], [.03, .078], [0, .07]], 24), B.gem, 0, 0, 0, up);
    B.add(lathe([[0, 0], [.044, .002], [.05, .022], [.045, .042], [.02, .07], [0, .084]], 24), B.gem, 0, 0, 0, dn);
    B.add(new THREE.CylinderGeometry(.0024, .0024, .1, 6), B.gem, 0, -.05, 0, st);
    const cogs = [-1, 1].map(s => B.staff.getObjectByName('cog' + s)), RUN = 14, TURN = 1;
    return (t, k) => {
      const p = t % (RUN + TURN), q = Math.min(1, p / RUN), f = Math.max(0, p - RUN) / TURN, a = f * f * (3 - 2 * f) * Math.PI;
      F.rotation.x = a; up.scale.setScalar(Math.max(.02, 1 - q)); dn.scale.set(1, Math.max(.03, q), 1); st.visible = f === 0;
      cogs.forEach((c, i) => { c.rotation.z = (i ? -1 : 1) * (a + Math.floor(t * 2) * .1122); });
    };
  },

  // Storm fork: two charged prongs wound in copper, with lightning jumping between them
  B => {
    const cop = B.metal('#d07a48'), por = B.plain('#d9d4c8', { roughness: .25 });
    shaft(B, B.wood('#55505c'), .025, .6);
    band(B, .55, .027, 1.3);
    const ins = [[.02, .57]]; for (let i = 0; i < 4; i++) { const y = .58 + i * .034; ins.push([.026, y], [.045 - i * .003, y + .006], [.046 - i * .003, y + .011], [.027, y + .024]); } ins.push([.022, .725], [0, .727]);
    B.add(lathe(ins, 26), por);
    B.add(lathe([[0, .7], [.03, .705], [.04, .72], [.042, .745], [.032, .765], [0, .772]], 26), B.iron);
    for (const s of [-1, 1]) {
      const c = [[s * .015, .742, 0], [s * .07, .768, 0], [s * .112, .835, 0], [s * .118, .93, 0], [s * .112, 1.04, 0], [s * .098, 1.13, 0], [s * .072, 1.2, 0]];
      B.add(pipe(c, taper(.0165, .0085), 36, 9), B.iron);
      const L = new THREE.CatmullRomCurve3(c.map(q => v3(...q))), w = [], q = v3(), T2 = v3(), N = v3(), Bn = v3(0, 0, 1);
      for (let i = 0; i <= 108; i++) { const u = lerp(.36, .8, i / 108), a = i / 108 * 9 * 6.2832; L.getPointAt(u, q); L.getTangentAt(u, T2); N.crossVectors(Bn, T2).normalize(); const r = lerp(.0165, .0085, u) + .0042; w.push([q.x + N.x * Math.cos(a) * r, q.y + N.y * Math.cos(a) * r, Math.sin(a) * r]); }
      B.add(pipe(w, flat(.0042), 150, 5), cop);
      B.add(new THREE.SphereGeometry(.0205, 18, 12), cop, s * .067, 1.21, 0);
      B.add(new THREE.TorusGeometry(.0135, .0045, 6, 16).rotateX(Math.PI / 2), B.gold, s * .083, 1.178, 0).rotation.z = s * .5;
      B.add(new THREE.TorusGeometry(.0195, .005, 6, 18).rotateX(Math.PI / 2), B.gold, s * .113, .84, 0).rotation.z = -s * .3;
    }
    const E = B.joint(B.staff, 0, .96, 0); B.add(facet(new THREE.IcosahedronGeometry(.05, 1)), B.gem, 0, 0, 0, E);
    B.add(new THREE.TorusGeometry(.068, .0045, 8, 40), cop, 0, .96, 0).rotation.x = Math.PI / 2; for (const s of [-1, 1]) B.add(pipe([[s * .068, .96, 0], [s * .09, .957, 0], [s * .117, .955, 0]], flat(.0045), 6, 6), cop);
    // eight ready-made bolts, two or three lit at a time
    const rand = seeded(77), bolts = [];
    for (let i = 0; i < 8; i++) {
      const [a, b] = [[[-.05, 1.212], [.05, 1.212]], [[-.058, 1.196], [-.012, 1.008]], [[.058, 1.196], [.012, 1.008]], [[-.098, 1.05], [-.035, .99]]][i % 4];
      bolts.push(sparkBolt(B, a, b, rand, .028, i % 4 ? 0 : .02));
    }
    return (t, k) => { bolts.forEach((J, i) => { J.visible = sparkOn(t, i, .24 + k * .6); }); E.rotation.set(t * .7, t * 1.3, 0); };
  },

  // Soul lantern: a wrought-iron cage on a hooked arm, with a ghost light burning inside
  B => {
    shaft(B, B.wood('#5a4b4e'), .025, .66, barkR);
    band(B, .6, .028, 1.5);
    B.add(lathe([[.026, .61], [.031, .62], [.027, .65], [.022, .68], [0, .685]], 20), B.iron);
    const arm = [[0, .63, 0], [-.012, .73, 0], [-.07, .82, 0], [-.135, .92, 0], [-.15, 1.05, 0], [-.105, 1.17, 0], [-.02, 1.215, 0], [.055, 1.18, 0], [.062, 1.125, 0], [.03, 1.115, 0]];
    B.add(pipe(arm, (t, a) => lerp(.0165, .007, t) * (1 + .1 * Math.cos(a * 4 + t * 26)) * Math.min(1, (1 - t) * 25 + .1), 80, 12), B.iron);
    B.add(pipe([[-.145, .97, 0], [-.105, .985, 0], [-.088, 1.03, 0], [-.108, 1.055, 0], [-.122, 1.035, 0]], taper(.0075, .003), 26, 7), B.iron);
    B.add(pipe([[-.09, .85, 0], [-.135, .83, 0], [-.165, .86, 0], [-.155, .895, 0], [-.138, .88, 0]], taper(.0075, .003), 26, 7), B.iron);
    for (const [x, y, z] of [[-.142, .945, .35], [-.128, 1.13, -.5]]) B.add(new THREE.TorusGeometry(.0145, .005, 6, 18).rotateX(Math.PI / 2), B.gold, x, y, 0).rotation.z = z;
    // everything below swings from the hook
    const H = B.joint(B.staff, .03, 1.112, 0);
    B.add(new THREE.TorusGeometry(.0125, .0032, 6, 18), B.gold, 0, -.008, 0, H).rotation.y = Math.PI / 2; B.add(new THREE.TorusGeometry(.011, .0032, 6, 18), B.gold, 0, -.026, 0, H);
    B.add(facet(new THREE.LatheGeometry([[.0, -.034], [.009, -.038], [.013, -.05], [.03, -.063], [.066, -.083], [.071, -.092], [.0, -.09]].reverse().map(q => new THREE.Vector2(...q)), 6)), B.iron, 0, 0, 0, H);
    B.add(facet(new THREE.LatheGeometry([[0, -.222], [.056, -.222], [.066, -.23], [.062, -.243], [.036, -.254], [.018, -.262], [.012, -.278], [0, -.29]].reverse().map(q => new THREE.Vector2(...q)), 6)), B.iron, 0, 0, 0, H);
    for (const y of [-.095, -.158, -.22]) B.add(new THREE.TorusGeometry(y === -.158 ? .064 : .058, .0036, 6, 24).rotateX(Math.PI / 2), B.gold, 0, y, 0, H);
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + .52; B.add(pipe([polar(.054, a, -.088), polar(.063, a, -.125), polar(.064, a, -.16), polar(.063, a, -.195), polar(.054, a, -.226)], flat(.0042), 12, 6), B.iron, 0, 0, 0, H); B.add(new THREE.ConeGeometry(.0055, .022, 6), B.gold, ...polar(.066, a, -.078), H); }
    B.add(lathe([[0, -.222], [.02, -.22], [.024, -.21], [.018, -.2], [0, -.2]], 16), B.gold, 0, 0, 0, H);
    const fl = B.joint(H, 0, -.2, 0), f2 = B.joint(H, 0, -.2, 0);
    B.add(lathe([[0, 0], [.018, .006], [.03, .026], [.027, .046], [.015, .07], [.005, .09], [0, .1]], 18), B.gem, 0, 0, 0, fl);
    B.add(lathe([[0, .006], [.009, .012], [.013, .024], [.007, .042], [0, .056]], 12), B.glow, 0, 0, .012, f2);
    const O = B.joint(B.staff, .03, .955, 0); for (let i = 0; i < 3; i++) B.add(new THREE.SphereGeometry(.0072, 10, 8), B.gem, ...polar(.112, i * 2.094, (i - 1) * .055), O);
    return (t, k) => {
      dangle(H, Math.sin(t * 1.35 + 1) * .08, Math.sin(t * 1.8) * .09 + k * .22);
      fl.scale.set(1 + Math.sin(t * 9) * .06, 1 + Math.sin(t * 11.3) * .09 + Math.sin(t * 6.1) * .06 + k * .12, 1 + Math.cos(t * 8.2) * .06); f2.scale.set(1, 1 + Math.sin(t * 14.7) * .14, 1);
      O.rotation.y = t * .8;
    };
  },
];

// builds number n from a list (STAFFS, SWORDS or one from 64_props.js) into the hand and hands back the function that moves it. X is the wizard's own set of materials
function makeHeld(LIST, n, X, staff, U, own) {
  const uGem = { value: 1.9 }, gem = staffGem(X.C('glow'), U, uGem); own.push(gem);
  const B = {
    staff, gem, plain: X.plain, gold: X.gold, leather: X.leather, glow: X.glow,
    wood: c => X.M('wood', c), metal: c => X.M('metal', c, { envMapIntensity: 1.5 }),
    add: (g, m, x = 0, y = 0, z = 0, p) => X.mesh(g, m, p || staff, x, y, z),
    joint: (p, x = 0, y = 0, z = 0) => { const o = new THREE.Group(); o.position.set(x, y, z); o.userData.moves = true; p.add(o); return o; }
  };
  let steel, iron, ice; const uIce = { value: .7 };   // made only for the pieces that use them. ice is the gem at a lower glow, for anything large
  Object.defineProperty(B, 'steel', { get: () => steel = steel || X.plain('#dfe7f0', { metalness: .9, roughness: .22, envMapIntensity: 1.4 }) });
  Object.defineProperty(B, 'iron', { get: () => iron = iron || X.plain('#4a4852', { metalness: .8, roughness: .42, envMapIntensity: 1.4 }) });
  Object.defineProperty(B, 'ice', { get: () => { if (!ice) own.push(ice = staffGem(X.C('glow'), U, uIce)); return ice; } });
  const make = LIST === STAFFS && n === WARDS ? null : LIST[n % LIST.length], move = make && make(B);   // hand wards have nothing to build
  // a plain group is only there to place things: lift its pieces out, so everything that moves together is drawn together
  const L = []; staff.traverse(o => { if (o.isMesh) L.push(o); });
  for (const m of L) while (m.parent !== staff && !m.parent.userData.moves) { const g = m.parent; g.updateMatrix(); m.updateMatrix(); m.matrix.premultiply(g.matrix); m.matrix.decompose(m.position, m.quaternion, m.scale); g.parent.add(m); }
  return k => { uGem.value = 1.9 + Math.sin(T * 3) * .15 + k * 1.8; uIce.value = uGem.value * .36; if (move) move(T, k); };
}
