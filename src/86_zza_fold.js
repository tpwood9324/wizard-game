// ============================================================ FOLDING PAPER
// A sheet is cut into flat pieces, and every piece hangs from another along a crease. Folding a crease carries everything beyond it along, exactly
// as paper does, so the same description is a flat sheet at the start and a crane at the end, and every moment in between is right too.
//
// A net is made with net(). Everything is written down as it lies on the flat sheet: x across, y toward the nose, and up is out of the page.
//   p(name, parent, points, crease, fold, when)   a piece of paper. crease is [[x, y], [x, y]]
//   j(name, parent, crease, side, fold, when)     a crease with no paper of its own, to hang others from. side is a point on the part that moves
//   the same with 2 at the end (p2, j2)           both sides at once: written for the right, mirrored for the left. Names get R and L
// fold: degrees. More than 0 folds up toward you, less than 0 folds away. It can also be a list of [moment, degrees].
// when: [from, to], as parts of the whole folding, from 0 to 1
const FOLD = Math.PI / 180;
function net() {
  const L = [], at = {};
  const add = (n, parent, pts, h, side, a, t, m) => {
    const q = pts && pts.map(([x, y]) => [x * m, y]), H = h.map(([x, y]) => [x * m, y]), c = side ? [side[0] * m, side[1]] : [q.reduce((s, v) => s + v[0], 0) / q.length, q.reduce((s, v) => s + v[1], 0) / q.length];
    // which way round the crease lifts the piece
    const dx = H[1][0] - H[0][0], dy = H[1][1] - H[0][1], up = Math.sign(dx * (c[1] - H[0][1]) - dy * (c[0] - H[0][0])) || 1, D = Math.hypot(dx, dy) || 1;
    if (q) { let s = 0; for (let i = 0; i < q.length; i++) { const u = q[i], v = q[(i + 1) % q.length]; s += u[0] * v[1] - v[0] * u[1]; } if (s < 0) q.reverse(); }
    const keys = Array.isArray(a) ? a.map(([k, v]) => [k, v * FOLD]) : [[(t || [0, 1])[0], 0], [(t || [0, 1])[1], a * FOLD]];
    at[n] = L.length;
    L.push({ n, i: L.length, up, p: parent ? at[parent] : -1, pts: q, h: H, ax: [dx / D, dy / D], keys });
    if (parent && at[parent] === undefined) throw new Error('fold: no ' + parent);
  };
  const N = {
    L, at,
    p: (n, parent, pts, h, a, t) => (add(n, parent, pts, h, null, a, t, 1), N),
    j: (n, parent, h, side, a, t) => (add(n, parent, null, h, side, a, t, 1), N),
    p2: (n, parent, pts, h, a, t) => { for (const [s, m] of [['R', 1], ['L', -1]]) add(n + s, parent && (at[parent + s] !== undefined ? parent + s : parent), pts, h, null, a, t, m); return N; },
    j2: (n, parent, h, side, a, t) => { for (const [s, m] of [['R', 1], ['L', -1]]) add(n + s, parent && (at[parent + s] !== undefined ? parent + s : parent), null, h, side, a, t, m); return N; }
  };
  return N;
}
const foldAt = (keys, k) => {
  if (k <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (k < keys[i][0]) { const a = keys[i - 1], b = keys[i], u = (k - a[0]) / (b[0] - a[0]), s = u * u * (3 - 2 * u); return a[1] + (b[1] - a[1]) * s; }
  return keys[keys.length - 1][1];
};

// ---- the paper: printed on one side, plain on the other, with every crease showing. Edges light up while they are being folded
const PRINTS = {
  // [ground, ink, second ink, how the print is drawn]
  vermilion: ['#e23a2e', '#fff0d2', '#ffc94a', 'waves'], indigo: ['#27407f', '#e9eeff', '#8fb4ff', 'stars'], cream: ['#f6ead0', '#d8503c', '#c8a24a', 'blossom'], gold: ['#e8b23c', '#fff4cc', '#a8431c', 'waves'],
  jade: ['#2f8f6a', '#e8fff0', '#f6d36a', 'stars'], plum: ['#7c3f86', '#ffe3f4', '#ffb0d0', 'blossom'], ink: ['#23222c', '#f2d9a0', '#e23a2e', 'stars'], tiger: ['#f08a24', '#2a1710', '#ffe2b0', 'tiger'], scales: ['#c8281f', '#ffcf5a', '#7a0f14', 'scales'], gift: ['#e8435a', '#fff6e2', '#ffd45a', 'dots']
};
const PRINT_NAMES = ['vermilion', 'indigo', 'cream', 'gold', 'jade', 'plum'];
const PRINT_ART = {
  waves(g, a, b) { g.lineWidth = 3; for (let y = 0; y <= 9; y++) for (let x = -1; x <= 8; x++) { const cx = x * 32 + (y % 2) * 16, cy = 256 - y * 16 + 128 * 0; for (let r = 15; r > 3; r -= 4) { g.beginPath(); g.arc(cx, cy - 112 + 128, r, Math.PI, 0); g.strokeStyle = r > 12 ? a : b; g.stroke(); } } for (let y = 0; y <= 8; y++) for (let x = -1; x <= 8; x++) { const cx = x * 32 + (y % 2) * 16, cy = y * 16; for (let r = 15; r > 3; r -= 4) { g.beginPath(); g.arc(cx, cy, r, Math.PI, 0); g.strokeStyle = r > 12 ? a : b; g.stroke(); } } },
  stars(g, a, b) { g.lineWidth = 2.5; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { const cx = x * 64 + (y % 2) * 32, cy = y * 64; for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3; g.strokeStyle = i % 2 ? a : b; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(t) * 32, cy + Math.sin(t) * 32); g.lineTo(cx + Math.cos(t + .52) * 20, cy + Math.sin(t + .52) * 20); g.lineTo(cx, cy); g.stroke(); } } },
  blossom(g, a, b) { const R = seeded(5); for (let i = 0; i < 22; i++) { const x = R() * 256, y = R() * 256, s = 9 + R() * 11, r = R() * 6; for (const [ox, oy] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256]]) { g.save(); g.translate(x + ox, y + oy); g.rotate(r); g.fillStyle = i % 3 ? a : b; for (let k = 0; k < 5; k++) { g.rotate(1.2566); g.beginPath(); g.ellipse(0, -s * .62, s * .36, s * .5, 0, 0, 7); g.fill(); } g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(0, 0, s * .2, 0, 7); g.fill(); g.restore(); } } },
  tiger(g, a, b) { g.fillStyle = b; g.fillRect(0, 0, 256, 10); g.fillStyle = a; for (let i = 0; i < 11; i++) for (const s of [0, 1]) { const y = 14 + i * 23 + (s ? 9 : 0), L = 74 + (i * 37 % 5) * 9; g.beginPath(); g.moveTo(s ? 256 : 0, y); g.quadraticCurveTo(s ? 256 - L * .5 : L * .5, y + 13, s ? 256 - L : L, y + 7); g.quadraticCurveTo(s ? 256 - L * .5 : L * .5, y + 23, s ? 256 : 0, y + 14); g.fill(); } },
  scales(g, a, b) { for (let y = 9; y >= -1; y--) for (let x = -1; x <= 8; x++) { const cx = x * 32 + (y & 1) * 16, cy = y * 28; g.beginPath(); g.arc(cx, cy, 20, 0, Math.PI); g.lineTo(cx - 20, cy - 12); g.lineTo(cx + 20, cy - 12); g.closePath(); g.fillStyle = b; g.globalAlpha = .5; g.fill(); g.globalAlpha = 1; g.strokeStyle = a; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 18, 0, Math.PI); g.stroke(); } },
  dots(g, a, b) { for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { g.fillStyle = (x + y) % 3 ? a : b; g.beginPath(); g.arc(x * 32 + (y % 2) * 16, y * 32 + 16, 7, 0, 7); g.fill(); } }
};
const printTex = n => lkMat('ppT' + n, () => { const [bg, a, b, art] = PRINTS[n], t = cvTex(256, 256, g => { g.fillStyle = bg; g.fillRect(0, 0, 256, 256); PRINT_ART[art](g, a, b); g.globalAlpha = .05; g.fillStyle = '#fff'; const R = seeded(3); for (let i = 0; i < 260; i++) g.fillRect(R() * 256, R() * 256, 10 + R() * 26, 1); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });
// n: which print. With a ~ in front the printed side is the one underneath, for shapes that fold with it on the outside. With a = it is printed on both
// U: the shared settings of a creature, for its coloured edge and the white flash when it is hit
function paperMat(n, U, own) {
  const under = n[0] === '~', both = n[0] === '=', print = under || both ? n.slice(1) : n, front = both ? 'true' : under ? '!gl_FrontFacing' : 'gl_FrontFacing';
  const make = () => {
    const m = new THREE.MeshStandardMaterial({ map: printTex(print), side: THREE.DoubleSide, roughness: .82, envMapIntensity: .8, flatShading: false });
    m.onBeforeCompile = s => {
      s.uniforms.uHitP = U ? U.uHit : { value: 0 };
      s.uniforms.uRimP = U ? U.uRim : { value: new THREE.Color(0) };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 cr;varying vec2 vCr;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCr=cr;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vCr;uniform float uHitP;uniform vec3 uRimP;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          if(!(${front}))diffuseColor.rgb=vec3(.8,.76,.67);
          float cw=fwidth(vCr.x)*1.3+.012;float crs=1.-smoothstep(cw*.4,cw*1.6,vCr.x);
          diffuseColor.rgb*=1.-.3*crs;`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          totalEmissiveRadiance+=diffuseColor.rgb*.06;
          totalEmissiveRadiance+=vec3(1.,.72,.34)*vCr.y*(crs*.75+.03);
          float rp=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
          totalEmissiveRadiance+=uRimP*rp+vec3(uHitP);`);
    };
    m.customProgramCacheKey = () => 'paper' + (both ? 2 : under ? 1 : 0);
    if (own) m.own = true;
    return m;
  };
  return U || own ? make() : lkMat('ppM' + n, make);
}

// ---- one thing made of paper
const _fA = new THREE.Matrix4(), _fB = new THREE.Matrix4(), _fV = v3(), _fN = v3();
class Folded {
  // N: a net. ext: how much of the sheet one copy of the print covers. shared: the shape is kept by somebody else and must not be thrown away
  constructor(N, mat, ext = 2, shared = false) {
    this.N = N; this.k = -1; this.live = {}; this.spin = {}; this.M = N.L.map(() => new THREE.Matrix4()); this.was = N.L.map(() => 0); this.hot = N.L.map(() => 0);
    let n = 0; for (const q of N.L) if (q.pts) n += q.pts.length * 3;
    const g = this.g = new THREE.BufferGeometry(), uv = new Float32Array(n * 2);
    this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3); this.cr = new Float32Array(n * 2);
    let i = 0;
    for (const q of N.L) {
      if (!q.pts) continue;
      const c = [q.pts.reduce((s, v) => s + v[0], 0) / q.pts.length, q.pts.reduce((s, v) => s + v[1], 0) / q.pts.length];
      q.fan = q.pts.flatMap((v, j) => [c, v, q.pts[(j + 1) % q.pts.length]]);
      q.fan.forEach((v, j) => { uv[(i + j) * 2] = v[0] / ext + .5; uv[(i + j) * 2 + 1] = v[1] / ext + .5; this.cr[(i + j) * 2] = j % 3 ? 0 : 1; });
      i += q.fan.length;
    }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('cr', new THREE.BufferAttribute(this.cr, 2));
    if (!shared) g.own = true;
    this.o = new THREE.Mesh(g, mat); this.o.castShadow = this.o.receiveShadow = true; this.o.frustumCulled = false;
    this.set(0);
  }
  // k: how far folded, 0 to 1. live[name]: degrees added to one crease. spin[name]: degrees a piece turns in its own plane, about the middle of its crease
  set(k, dt = 0) {
    const L = this.N.L, moved = k !== this.k; this.k = k;
    let i = 0;
    for (const q of L) {
      const a = foldAt(q.keys, k) + (this.live[q.n] || 0) * FOLD, M = this.M[q.i], [hx, hy] = q.h[0], c = Math.cos(a * q.up), s = Math.sin(a * q.up), [x, y] = q.ax, t = 1 - c;
      const h = moved && Math.abs(a - this.was[q.i]) > .002 ? 1 : 0; this.hot[q.i] = Math.max(h, this.hot[q.i] - (dt || .016) * 5); this.was[q.i] = a;
      _fA.set(t * x * x + c, t * x * y, s * y, 0, t * x * y, t * y * y + c, -s * x, 0, -s * y, s * x, c, 0, 0, 0, 0, 1);
      const e = _fA.elements; e[12] = hx - (e[0] * hx + e[4] * hy); e[13] = hy - (e[1] * hx + e[5] * hy); e[14] = -(e[2] * hx + e[6] * hy);
      const sp = this.spin[q.n];
      if (sp) { const mx = (q.h[0][0] + q.h[1][0]) / 2, my = (q.h[0][1] + q.h[1][1]) / 2, C = Math.cos(sp * FOLD), S = Math.sin(sp * FOLD); _fB.set(C, -S, 0, mx - C * mx + S * my, S, C, 0, my - S * mx - C * my, 0, 0, 1, 0, 0, 0, 0, 1); _fA.multiply(_fB); }
      if (q.p >= 0) M.multiplyMatrices(this.M[q.p], _fA); else M.copy(_fA);
      if (!q.fan) continue;
      const m = M.elements;
      for (const v of q.fan) { const j = i * 3; this.pos[j] = m[0] * v[0] + m[4] * v[1] + m[12]; this.pos[j + 1] = m[1] * v[0] + m[5] * v[1] + m[13]; this.pos[j + 2] = m[2] * v[0] + m[6] * v[1] + m[14]; this.nor[j] = m[8]; this.nor[j + 1] = m[9]; this.nor[j + 2] = m[10]; this.cr[i * 2 + 1] = this.hot[q.i]; i++; }
    }
    for (const n of ['position', 'normal', 'cr']) this.g.attributes[n].needsUpdate = true;
    return this;
  }
  // folds a little further, and does nothing at all once it is finished and nothing on it moves
  step(k, dt, alive) { k = clamp(k, 0, 1); if (k === this.k && !alive && !this.hot.some(h => h > 0)) return; this.set(k, dt); }
  // where a point of the flat sheet has got to
  point(name, x, y, out) { return out.set(x, y, 0).applyMatrix4(this.M[this.N.at[name]]); }
}
// the finished shape on its own, for things that are drawn in great numbers. Two sheets of paper thick, as far as anybody can tell
function foldedGeo(key, N, k = 1, turn = g => g) { return lkGeo('ppF' + key, () => { const f = new Folded(N(), null, 2, true); f.set(k); f.g.attributes.cr.array.forEach((v, i, a) => { if (i % 2) a[i] = 0; }); const g = f.g.clone(); turn(g); return g; }); }
// shots come and go all the time, so their paper is used again and again
const PAPER_POOL = new Map();
function pooled(key, n, make) { let P0 = PAPER_POOL.get(key); if (!P0) PAPER_POOL.set(key, P0 = { L: [], i: 0 }); if (P0.L.length < n) { const f = make(); P0.L.push(f); return f; } const f = P0.L[P0.i = (P0.i + 1) % n]; f.o.removeFromParent(); f.live = {}; f.spin = {}; f.k = -1; f.set(0); return f; }

// ============================================================ A SHEET OF PLEATS (Miura-ori): one movement opens all of it at once
// th runs from nearly 90 degrees, packed tight, down to nothing, perfectly flat. The numbers are the exact ones for this fold, so no piece ever stretches
class Pleats {
  constructor(cols, rows, mat, ext = 4) {
    this.c = cols; this.r = rows; const n = cols * rows * 12, g = this.g = new THREE.BufferGeometry(), uv = new Float32Array(n * 2); this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3); this.cr = new Float32Array(n * 2); let i = 0;
    for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) for (const [a, b] of this.fan(x, y)) { uv[i * 2] = a / ext; uv[i * 2 + 1] = b / ext; this.cr[i * 2] = i % 3 ? 0 : 1; i++; }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('cr', new THREE.BufferAttribute(this.cr, 2)); g.own = true;
    this.o = new THREE.Mesh(g, mat); this.o.castShadow = this.o.receiveShadow = true; this.o.frustumCulled = false; this.at = [];
  }
  fan(x, y) { const c = [x + .5, y + .5]; return [c, [x, y], [x + 1, y], c, [x + 1, y], [x + 1, y + 1], c, [x + 1, y + 1], [x, y + 1], c, [x, y + 1], [x, y]]; }
  static size(th) { const g = 1.05, t = Math.tan(g), ct = Math.cos(th), st = Math.sin(th), d = Math.sqrt(1 + ct * ct * t * t); return { H: st * Math.sin(g), S: ct * t / d, L: Math.sqrt(1 - st * st * Math.sin(g) ** 2), V: 1 / d }; }
  // a, b: the sides of one piece, along the height and across
  set(th, a, b, hot = 0) {
    const { H, S, L, V } = Pleats.size(th), W2 = this.c + 1, P2 = this.at; this.w = S * b * this.c; this.h = L * a * this.r + V * b;
    for (let y = 0; y <= this.r; y++) for (let x = 0; x <= this.c; x++) P2[y * W2 + x] = [x * S * b - this.w / 2, y * L * a + (x % 2 ? V * b : 0), y % 2 ? H * a : 0];
    let i = 0; const put = (v, n) => { this.pos.set(v, i * 3); this.nor.set(n, i * 3); this.cr[i * 2 + 1] = hot; i++; };
    for (let x = 0; x < this.c; x++) for (let y = 0; y < this.r; y++) {
      const A = P2[y * W2 + x], B = P2[y * W2 + x + 1], C = P2[(y + 1) * W2 + x + 1], D = P2[(y + 1) * W2 + x], m = [0, 1, 2].map(j => (A[j] + B[j] + C[j] + D[j]) / 4);
      _fV.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]).cross(_fN.set(D[0] - A[0], D[1] - A[1], D[2] - A[2])).normalize(); const n = [_fV.x, _fV.y, _fV.z];
      for (const [p, q] of [[A, B], [B, C], [C, D], [D, A]]) { put(m, n); put(p, n); put(q, n); }
    }
    for (const n of ['position', 'normal', 'cr']) this.g.attributes[n].needsUpdate = true;
  }
}

// ---- scraps of paper that flutter down
const scrapGeo = () => lkGeo('ppScr', () => { const g = new THREE.PlaneGeometry(1, 1, 2, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) < .1) p.setZ(i, .18); g.computeVertexNormals(); g.setAttribute('cr', new THREE.BufferAttribute(new Float32Array(p.count * 2).fill(1).map((v, i) => i % 2 ? 0 : 1), 2)); return g; });
function scraps(p, n, o = {}) {
  if (DRY.on) return;
  n = Math.max(3, Math.round(n * (Q ? 1 : .5)));
  const m = new THREE.InstancedMesh(scrapGeo(), paperMat(o.print || pick(PRINT_NAMES)), n), A = [], D = o.dur || 1.5, spd = o.spd || 4, g = groundAt(p.x, p.z, p.y + .6, .1), floor = g < -5 ? p.y - 9 : g + .03, E = new THREE.Euler();
  for (let i = 0; i < n; i++) { const a = rnd(6.283), v = rnd(.3, 1) * spd; A.push({ x: rnd(-.3, .3) * (o.rad || 1), y: rnd(-.3, .3) * (o.rad || 1), z: rnd(-.3, .3) * (o.rad || 1), vx: Math.cos(a) * v, vy: rnd(-.2, 1) * spd * .8 + (o.up || 1), vz: Math.sin(a) * v, r: rnd(6), w: rnd(4, 11), s: rnd(.08, .2) * (o.size || 1) }); }
  m.frustumCulled = false;
  const put = s => { A.forEach((q, i) => { const d = (1 - Math.exp(-2.6 * s)) / 2.6, y = Math.max(floor, p.y + q.y + q.vy * d - 1.1 * s * s - .4 * s), down = y <= floor; if (!down) { q.a = q.r + s * q.w; q.b = Math.sin(s * q.w * .7 + q.r); } E.set(down ? -1.57 : q.a, q.r, down ? 0 : q.b); m.setMatrixAt(i, _m.compose(_a.set(p.x + q.x + q.vx * d + Math.sin(s * 3 + q.r) * .12, y, p.z + q.z + q.vz * d), _q.setFromEuler(E), _s.setScalar(q.s * Math.min(1, (D - s) * 3) + .0001))); }); m.instanceMatrix.needsUpdate = true; };
  put(0);
  addLive(m, D, k => put(k * D), () => m.dispose());
}
