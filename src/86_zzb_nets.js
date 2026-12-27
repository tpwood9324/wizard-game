// ============================================================ WHAT THE ORIGAMIST FOLDS. How a net is written is at the top of 86_zza_fold.js
// The crane is cut from an exact square standing on one corner: a wing, a neck, a wing and a tail, one from each
const craneNet = () => {
  const N = net(), b = .3, w = .16, e = .7, strip = (y0, s) => [[0, y0], [e / 3, y0], [e * 2 / 3, y0], [e, y0]].map(([x, y]) => [x, y * s]);
  N.p2('body', null, [[0, -b], [w, -b], [w, b], [0, b]], [[0, -b], [0, b]], 72, [0, .22]);
  N.p2('wing', 'body', [[w, -b], [e, -b], [1, 0], [e, b], [w, b]], [[w, -b], [w, b]], -58, [.68, .95]);
  for (const [n, s, lift] of [['neck', 1, 62], ['tail', -1, 38]]) {
    const [a, c, d, f] = strip(b, s), top = [0, s], cut = q => [q[0] * .3, s * (b + (1 - b) * .7)];
    N.j(n, null, [[-1, b * s], [1, b * s]], [0, s], lift, [.46, .7]);
    if (n === 'neck') {
      N.p2('n1', n, [a, c, cut(c), cut(a)], [a, top], 82, [.02, .24]);
      N.p2('n2', 'n1', [c, d, cut(d), cut(c)], [c, top], 171, [.2, .36]);
      N.p2('n3', 'n2', [d, f, cut(f), cut(d)], [d, top], -171, [.3, .46]);
      N.j('head', n, [[-1, cut(a)[1]], [1, cut(a)[1]]], [0, s], -112, [.72, .9]);
      N.p2('h1', 'head', [cut(a), cut(c), top], [a, top], 80, [.02, .24]);
      N.p2('h2', 'h1', [cut(c), cut(f), top], [c, top], 171, [.2, .4]);
    } else {
      N.p2('t1', n, [a, c, top], [a, top], 82, [.02, .24]);
      N.p2('t2', 't1', [c, d, top], [c, top], 171, [.2, .36]);
      N.p2('t3', 't2', [d, f, top], [d, top], -171, [.3, .46]);
    }
  }
  return N;
};
// the throwing star: a square cut like a pinwheel. Every arm folds over its own diagonal
const starNet = () => {
  const N = net(), h = .35, turn = ([x, y], i) => i === 0 ? [x, y] : i === 1 ? [-y, x] : i === 2 ? [-x, -y] : [y, -x];
  N.p('mid', null, [[-h, -h], [h, -h], [h, h], [-h, h]], [[-h, 0], [h, 0]], 0);
  for (let i = 0; i < 4; i++) { const q = L => L.map(v => turn(v, i)); N.p('a' + i, 'mid', q([[h, h], [h, -1], [1, -1]]), q([[h, -h], [h, h]]), -9, [.62, .9]); N.p('b' + i, 'a' + i, q([[h, h], [1, -1], [1, h]]), q([[h, h], [1, -1]]), 172, [.04 + i * .08, .42 + i * .08]); }
  return N;
};
const planeNet = () => net()
  .p2('keel', null, [[0, 1], [0, -1], [.17, -1]], [[0, 1], [0, -1]], 82, [.3, .62])
  .p2('wing', 'keel', [[0, 1], [.17, -1], [.92, -1]], [[0, 1], [.17, -1]], -76, [.58, .95])
  .p2('flap', 'wing', [[0, 1], [.92, -1], [.46, .3]], [[0, 1], [.92, -1]], 173, [0, .32]);
// a long blade, pleated back and forth until it is stiff. w: the width of one pleat, len: hilt to shoulder, tip: shoulder to point, n: pleats a side
const bladeNet = (w, len, tip, o = {}) => {
  const N = net(), n = o.n || 3, H = o.hilt || 0, g = o.guard || 0;
  for (let i = 0; i < n; i++) { const a = i * w, b = a + w, ya = i % 2 ? len : len + tip, yb = i % 2 ? len + tip : len; N.p2('s' + i, i ? 's' + (i - 1) : null, [[a, 0], [b, 0], [b, yb], [a, ya]], [[a, 0], [a, len]], i ? (i % 2 ? 174 : -174) : -14, i ? [.62 - i * .2, .92 - i * .2] : [.6, .82]); }
  if (g) N.p2('gd', null, [[0, -w * .5], [g, -w * .9], [g * 1.05, w * .5], [0, w * .7]], [[0, -w], [0, w]], [[0, 0], [.55, 176], [.85, 24]]);
  if (H) { const h = o.grip || w * .55; N.p2('h0', null, [[0, -H], [h, -H], [h, -w * .4], [0, -w * .4]], [[0, -H], [0, 0]], 58, [.5, .8]); N.p2('h1', 'h0', [[h, -H], [h * 2.2, -H], [h * 2.2, -w * .4], [h, -w * .4]], [[h, -H], [h, 0]], 64, [.3, .6]); }
  return N;
};
const swordNet = () => bladeNet(.17, 2.1, .5, { hilt: .62, guard: .42, grip: .06 });
// a spear: a pleated shaft, and a head that is folded in from both sides
const spearNet = () => net()
  .p2('s0', null, [[0, -1.2], [.04, -1.2], [.04, .5], [0, .5]], [[0, -1], [0, .5]], 62, [.5, .74]).p2('s1', 's0', [[.04, -1.2], [.1, -1.2], [.1, .5], [.04, .5]], [[.04, -1], [.04, .5]], 80, [.35, .6]).p2('s2', 's1', [[.1, -1.2], [.22, -1.2], [.22, .5], [.1, .5]], [[.1, -1], [.1, .5]], 170, [.1, .4])
  .p2('h0', null, [[0, .5], [.22, .62], [0, 1.4]], [[0, .5], [0, 1.4]], 26, [.6, .9]).p2('h1', 'h0', [[.22, .62], [.34, 1.18], [0, 1.4]], [[.22, .62], [0, 1.4]], 171, [.1, .5]);
// a box: the cross everybody has cut out at least once. s: half its width, h: its height
const boxNet = (s, h, when = [0, .7]) => {
  const N = net(), [a, b] = when, d = b - a, turn = ([x, y], i) => i === 0 ? [x, y] : i === 1 ? [-y, x] : i === 2 ? [-x, -y] : [y, -x];
  N.p('base', null, [[-s, -s], [s, -s], [s, s], [-s, s]], [[-s, 0], [s, 0]], 0);
  for (let i = 0; i < 4; i++) { const q = L => L.map(v => turn(v, i)); N.p('w' + i, 'base', q([[s, -s], [s + h, -s], [s + h, s], [s, s]]), q([[s, -s], [s, s]]), 90, [a + i * d * .06, a + d * (.62 + i * .06)]); }
  N.p('lid', 'w1', [[-s, s + h], [s, s + h], [s, 3 * s + h], [-s, 3 * s + h]], [[-s, s + h], [s, s + h]], 90, [a + d * .72, b]);
  return N;
};
// the bow on top of a present
const bowNet = () => { const N = net(); for (let i = 0; i < 4; i++) { const c = Math.cos(i * 1.571), s = Math.sin(i * 1.571), q = L => L.map(([x, y]) => [x * c - y * s, x * s + y * c]); N.p('l' + i, null, q([[0, 0], [.45, -.24], [.5, .24]]), q([[0, -1], [0, 1]]), 52, [0, .6]); N.p('m' + i, 'l' + i, q([[.45, -.24], [1, 0], [.5, .24]]), q([[.45, -.24], [.5, .24]]), 128, [.3, 1]); } return N; };
// one plate of armour: a little helmet of a shape, the way children make them
const plateNet = () => net()
  .p2('a', null, [[0, -1], [.62, -.38], [.45, .4], [0, .62]], [[0, -1], [0, 1]], -24, [.4, .8]).p2('b', 'a', [[.62, -.38], [1, 0], [.45, .4]], [[.62, -.38], [.45, .4]], -168, [0, .45]).p2('c', 'a', [[0, .62], [.45, .4], [.3, .95], [0, 1]], [[0, .62], [.45, .4]], [[0, 0], [.4, 0], [.9, 150]]);
// the frog: a head, a back, and a rear end pleated into a spring
const frogNet = () => {
  const N = net();
  N.p2('back', null, [[0, -.2], [.5, -.2], [.56, .3], [0, .3]], [[0, -.3], [0, .3]], -22, [.1, .4]).j('nk', null, [[-1, .3], [1, .3]], [0, 1], -14, [.3, .6]).p2('head', 'nk', [[0, .3], [.56, .3], [.3, .8], [0, 1]], [[0, .3], [0, 1]], -26, [.1, .4]).p2('eye', 'head', [[.56, .3], [.72, .72], [.3, .8]], [[.56, .3], [.3, .8]], [[0, 0], [.3, 0], [.7, 118]]);
  N.p2('arm', 'back', [[.53, -.02], [1.05, -.12], [1, .3], [.56, .3]], [[.52, -.05], [.56, .3]], -52, [.4, .8]).p2('hand', 'arm', [[1.05, -.12], [1.4, -.1], [1.3, .34], [1, .3]], [[1.05, -.12], [1, .3]], 66, [.6, 1]);
  N.j('hip', null, [[-1, -.2], [1, -.2]], [0, -1], 0).p('z1', 'hip', [[-.5, -.2], [-.72, -.72], [.72, -.72], [.5, -.2]], [[-1, -.2], [1, -.2]], -62, [.45, .8]).p('z2', 'z1', [[-.72, -.72], [-.82, -1.2], [.82, -1.2], [.72, -.72]], [[-1, -.72], [1, -.72]], 128, [.45, .85]).p('z3', 'z2', [[-.82, -1.2], [-.9, -1.6], [.9, -1.6], [.82, -1.2]], [[-1, -1.2], [1, -1.2]], -112, [.55, .95]);
  return N;
};
// the tiger. Flat, it is a rug. It folds in steps that follow one another, so that each can be seen:
//   .10 - .26  the legs are tucked in over the back        .24 - .40  the back is creased and the flanks drop
//   .38 - .62  the legs swing out, one after another       .60 - .78  the neck lifts and the head takes shape
//   .74 - .97  ears, cheek fur, whiskers and chin          .62 - .95  the tail curls up, a length at a time
const tigerNet = () => {
  const N = net();
  N.p2('back', null, [[0, -.75], [.2, -.75], [.24, .5], [0, .5]], [[0, -1], [0, 1]], -24, [.24, .36]);
  N.p2('side', 'back', [[.2, -.75], [.56, -.7], [.6, .5], [.24, .5]], [[.2, -.75], [.24, .5]], -58, [.27, .4]);
  // shoulder and haunch: a second layer that stands a little off the flank
  N.p2('shoulder', 'side', [[.27, .2], [.4, .1], [.57, .18], [.59, .47], [.42, .49], [.28, .4]], [[.27, .2], [.28, .4]], [[0, 1.5], [.5, 1.5], [.62, 11]]);
  N.p2('haunch', 'side', [[.25, -.62], [.38, -.7], [.55, -.68], [.57, -.38], [.42, -.26], [.27, -.36]], [[.25, -.62], [.27, -.36]], [[0, 1.5], [.54, 1.5], [.66, 13]]);
  // legs: tucked in first, then let out. After that they swing in the plane of the flank, from the hip
  for (const [n, y0, y1, s, at] of [['fore', .2, .5, .6, .38], ['hind', -.7, -.36, .57, .45]]) {
    N.p2(n, 'side', [[s - .04, y0], [s + .3, y0 + .05], [s + .3, y1 - .06], [s - .04, y1]], [[s - .04, y0], [s - .04, y1]], [[0, 0], [.1, 0], [.24, 168], [at, 168], [at + .12, -4]]);
    N.p2(n + 'k', n, [[s + .3, y0 + .05], [s + .62, y0 + .07], [s + .62, y1 - .1], [s + .3, y1 - .06]], [[s + .3, y0 + .05], [s + .3, y1 - .06]], [[0, 0], [.12, 0], [.26, -150], [at + .03, -150], [at + .14, 6]]);
    N.p2(n + 'p', n + 'k', [[s + .62, y0 + .07], [s + .78, y0 + .06], [s + .81, y0 + .11], [s + .78, (y0 + y1) / 2 - .06], [s + .82, (y0 + y1) / 2 - .01], [s + .78, (y0 + y1) / 2 + .04], [s + .81, y1 - .12], [s + .78, y1 - .08], [s + .62, y1 - .1]], [[s + .62, y0 + .07], [s + .62, y1 - .1]], [[0, 0], [at + .1, 0], [at + .16, 88]]);
  }
  N.j('neck', null, [[-1, .5], [1, .5]], [0, 1], 24, [.6, .7]).p2('nape', 'neck', [[0, .5], [.24, .5], [.24, .72], [0, .72]], [[0, 0], [0, 1]], -28, [.24, .36]).p2('ruff', 'nape', [[.24, .5], [.56, .5], [.5, .78], [.24, .72]], [[.24, .5], [.24, .72]], -62, [.3, .42]);
  N.j('hd', 'neck', [[-1, .72], [1, .72]], [0, 1], -30, [.64, .75]).p2('brow', 'hd', [[0, .72], [.27, .72], [.2, 1.02], [0, 1.06]], [[0, 0], [0, 1]], -16, [.6, .7]).p2('cheek', 'brow', [[.27, .72], [.62, .8], [.48, 1.12], [.2, 1.02]], [[.27, .72], [.2, 1.02]], -72, [.62, .74]);
  N.p2('ear', 'brow', [[.1, .76], [.28, .74], [.25, .92], [.19, .97], [.13, .92]], [[.1, .76], [.28, .74]], [[0, 2], [.76, 2], [.86, 96], [.92, 84]]);
  N.p2('fur', 'cheek', [[.62, .8], [.76, .8], [.66, .88], [.76, .93], [.6, .97], [.66, 1.05], [.48, 1.12]], [[.62, .8], [.48, 1.12]], [[0, 0], [.76, 0], [.88, 52]]);
  N.j('nose', 'hd', [[-1, 1.04], [1, 1.04]], [0, 2], -20, [.67, .78]).p2('muz', 'nose', [[0, 1.06], [.2, 1.02], [.15, 1.3], [0, 1.34]], [[0, 0], [0, 1]], -20, [.62, .72]).p2('lip', 'muz', [[.2, 1.02], [.4, 1.08], [.3, 1.32], [.15, 1.3]], [[.2, 1.02], [.15, 1.3]], -66, [.65, .77]).p2('fang', 'lip', [[.37, 1.13], [.52, 1.2], [.33, 1.24]], [[.37, 1.13], [.33, 1.24]], 0);
  N.p2('chin', 'muz', [[0, 1.34], [.15, 1.3], [.13, 1.52], [0, 1.56]], [[0, 1.34], [.15, 1.3]], [[0, 0], [.74, 0], [.86, -112]]);
  for (let i = 0; i < 3; i++) { const y = 1.12 + i * .055, x = .27 - i * .012; N.p2('wh' + i, 'lip', [[x, y - .009], [x + .4, y + .02 + i * .05], [x, y + .009]], [[x, y - .02], [x, y + .02]], [[0, 1.5], [.8 + i * .03, 1.5], [.9 + i * .03, 84 + i * 7]]); }
  let p = null; for (let i = 0; i < 5; i++) { const y = -.75 - i * .24, w = .1 - i * .012; N.j('tj' + i, p, [[-1, y], [1, y]], [0, -9], [10, 30, 34, 26, -34][i], [.62 + i * .055, .74 + i * .052]); N.p2('tl' + i, 'tj' + i, i < 4 ? [[0, y], [w, y], [w - .012, y - .24], [0, y - .24]] : [[0, y], [w, y], [w + .025, y - .13], [0, y - .3]], [[0, -1], [0, 1]], -38, [.28, .4]); p = 'tj' + i; }
  // the left legs a moment after the right ones
  for (const q of N.L) if (/^(fore|hind)[kp]?L$/.test(q.n)) q.keys = q.keys.map(([k, a], i) => [i > 2 || (q.n.includes('pL') && i) ? k + .035 : k, a]);
  return N;
};
// its print is painted on this very sheet, so that every marking ends up where it belongs
const TIGER_EXT = 4;
const tigerHide = () => lkMat('ppTtigerhide', () => cvTex(1024, 1024, g => {
  const ink = '#241410', cream = '#fff0d6', poly = (c, L) => { g.fillStyle = c; g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); };
  // a stripe from a to b, w thick in the middle and pointed at both ends, bent by k
  const stripe = (ax, ay, bx, by, w, k = 0) => { const mx = (ax + bx) / 2, my = (ay + by) / 2, dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; g.fillStyle = ink; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(mx + nx * (k + w), my + ny * (k + w), bx, by); g.quadraticCurveTo(mx + nx * (k - w), my + ny * (k - w), ax, ay); g.fill(); };
  g.fillStyle = '#ee8420'; g.fillRect(0, 0, 1024, 1024);
  g.save();
  g.translate(512, 512);
  for (const m of [1, -1]) {
    g.save();
    g.scale(m * 1024 / TIGER_EXT, -1024 / TIGER_EXT);
    poly('#d96a14', [[0, -.76], [.1, -.76], [.12, .72], [0, .72]]);
    poly(cream, [[.5, -.75], [.62, -.75], [.66, .52], [.54, .52]]);
    for (let i = 0; i < 11; i++) { const y = -.68 + i * .112; stripe(i % 2 ? .02 : .1, y, i % 2 ? .4 : .55, y - .035, .026, .03); if (i % 2) stripe(.44, y + .02, .6, y - .02, .016); }
    for (const [y0, y1, s] of [[.2, .5, .6], [-.7, -.36, .57]]) {
      poly(cream, [[s + .56, y0], [s + .9, y0], [s + .9, y1], [s + .56, y1]]);
      for (let i = 0; i < 5; i++) { const x = s + .06 + i * .105; stripe(x, i % 2 ? y0 + .02 : y1 - .02, x + .03, i % 2 ? y1 - .13 : y0 + .13, .02, .015); }
      for (const q of [.33, .66]) stripe(s + .68, lerp(y0 + .07, y1 - .1, q), s + .84, lerp(y0 + .07, y1 - .1, q), .009);
    }
    // the face
    poly(cream, [[.5, .5], [.8, .5], [.8, 1.14], [.44, 1.14]]);
    poly(cream, [[.09, .9], [.2, .93], [.2, 1.04], [.09, 1.05]]);
    poly(cream, [[.05, 1.1], [.5, 1.02], [.5, 1.62], [0, 1.62], [0, 1.3]]);
    stripe(0, .76, .09, .8, .016, .01); stripe(0, .84, .08, .88, .016, .01); stripe(0, .92, .06, .96, .014, .01);
    stripe(.08, 1.06, .23, 1.0, .018, .015); stripe(.3, .78, .55, .86, .022, .02); stripe(.26, .88, .5, .97, .02, .02); stripe(.25, .98, .44, 1.06, .016, .015);
    stripe(.26, .56, .54, .55, .022, .02); stripe(.26, .67, .5, .69, .02, .02);
    poly('#e5677a', [[0, 1.24], [.075, 1.26], [.05, 1.32], [0, 1.35]]);
    for (let i = 0; i < 6; i++) { g.fillStyle = ink; g.beginPath(); g.arc(.22 + (i % 3) * .05, 1.13 + (i >> 1) * .05, .008, 0, 7); g.fill(); }
    // the tail: rings, and a dark tip
    for (let i = 0; i < 6; i++) poly(ink, [[0, -.86 - i * .15], [.14, -.86 - i * .15], [.14, -.91 - i * .15], [0, -.92 - i * .15]]);
    poly(ink, [[0, -1.78], [.2, -1.78], [.2, -2], [0, -2]]);
    g.restore();
  }
  g.restore();
  const R = seeded(3); g.globalAlpha = .06; g.fillStyle = '#fff'; for (let i = 0; i < 900; i++) g.fillRect(R() * 1024, R() * 1024, 10 + R() * 40, 1.5);
}));
// one length of the dragon: a roof, two flanks, and a red fin standing along the ridge. Laid end to end and flat, they are one long scroll
const dragonNet = i => {
  const N = net(), t = [.1, .55];
  N.p2('top', null, [[0, -.5], [.42, -.5], [.42, .5], [0, .5]], [[0, -1], [0, 1]], -34, t).p2('flank', 'top', [[.42, -.5], [.86, -.5], [.86, .5], [.42, .5]], [[.42, -1], [.42, 1]], -58, [.2, .7]).p2('belly', 'flank', [[.86, -.5], [1.2, -.5], [1.2, .5], [.86, .5]], [[.86, -1], [.86, 1]], -64, [.3, .85]);
  N.j('fin', null, [[0, -1], [0, 1]], [1, 0], [[0, 1.5], [.6, 1.5], [1, 90]]).p('f1', 'fin', [[.01, -.42], [.5, -.62], [.01, .4]], [[0, -1], [0, 1]], 0);
  if (i % 7 === 2) N.p2('leg', 'flank', [[.8, -.3], [1.5, -.55], [1.45, .1], [.84, .3]], [[.84, -.3], [.84, .3]], 34, [.5, .95]).p2('claw', 'leg', [[1.5, -.55], [2.1, -.2], [1.45, .1]], [[1.5, -.55], [1.45, .1]], -62, [.6, 1]);
  return N;
};
// its head: two jaws, brows, horns that sweep back, and whiskers
const dragonHeadNet = () => {
  const N = net();
  N.p2('skull', null, [[0, -.5], [.5, -.5], [.62, .3], [0, .4]], [[0, -1], [0, 1]], -22, [.05, .4]).p2('cheek', 'skull', [[.5, -.5], [1.05, -.7], [1, .2], [.62, .3]], [[.5, -.5], [.62, .3]], -64, [.2, .6]);
  N.j('sn', null, [[-1, .35], [1, .35]], [0, 1], -10, [.3, .6]).p2('snout', 'sn', [[0, .4], [.62, .3], [.4, 1.3], [0, 1.5]], [[0, -1], [0, 2]], -24, [.05, .4]).p2('lip', 'snout', [[.62, .3], [.95, .5], [.7, 1.4], [.4, 1.3]], [[.62, .3], [.4, 1.3]], -60, [.25, .6]).p2('nost', 'snout', [[.06, 1.02], [.32, 1.05], [.14, 1.32]], [[.06, 1.02], [.32, 1.05]], [[0, 2], [.7, 2], [1, 62]]);
  N.p2('horn', 'skull', [[.18, -.3], [.44, -.3], [.62, -1.7]], [[.1, -.3], [.6, -.3]], [[0, 2], [.55, 2], [1, 34]]).p2('brow', 'skull', [[.2, .05], [.58, .12], [.66, -.3]], [[.2, .05], [.58, .12]], [[0, 2], [.6, 2], [.95, 58]]);
  N.p2('mane', 'cheek', [[1.05, -.7], [1.5, -1.5], [1.4, -.5], [1.7, -.2], [1, .2]], [[1.05, -.7], [1, .2]], 58, [.5, .95]);
  return N;
};
const dragonJawNet = () => net().p2('jaw', null, [[0, -.4], [.5, -.4], [.36, 1.2], [0, 1.35]], [[0, -1], [0, 2]], 22, [.05, .5]).p2('gum', 'jaw', [[.5, -.4], [.74, -.2], [.56, 1.2], [.36, 1.2]], [[.5, -.4], [.36, 1.2]], 62, [.3, .8]);

// ---- how each lies when it is held or flies. A net has its nose along y and its back along z. Out in the world the nose goes along z and the back along y
const flyWay = g => g.rotateX(-Math.PI / 2).rotateY(Math.PI);   // the same for a finished shape: y to z, z to y
const _fold90 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, Math.PI, 'XYZ'));
// a holder that points the nose along +z and keeps the back on top
function heldNose(f, s = 1) { const g = new THREE.Group(); f.o.quaternion.copy(_fold90); g.add(f.o); g.scale.setScalar(s); g.userData.f = f; return g; }

// which main spell each comes from
const HAND_OF = { star: 'paperstar', crane: 'papercranes', dart: 'paperdarts' };
// flying things that were not folded in the hand first fold themselves in the first moments of flight
// tilt: how far it leans back toward whoever threw it, so that its shape can be seen from behind and not only its edge
const foldingLook = (key, N, print, n, size, sec, live, spin, tilt = 0) => (sp, by) => {
  const i = foldingLook.n = (foldingLook.n || 0) + 1, f = pooled(key, n, () => new Folded(N(), paperMat(typeof print === 'function' ? print(i) : print), 2, true)), h = heldNose(f, size), g = inGroup(spin || null, h), t0 = T - (thrown(f, HAND_OF[key], by) ? sec : 0);
  g.userData.q.rotation.x = -tilt;
  g.userData.beat = k => { const s = T - t0; f.step(s / sec, .016, live && s > sec * .7); if (live) live(f, s, k); };
  return g;
};
const colourful = i => '~' + PRINT_NAMES[i % PRINT_NAMES.length];
LOOK.paperstar = foldingLook('star', starNet, colourful, 26, .5, .16, null, [0, 26, 0], .95);
LOOK.papercrane = foldingLook('crane', craneNet, i => '=' + PRINT_NAMES[i % PRINT_NAMES.length], 18, .6, .34, (f, s, k) => { const a = Math.sin(s * 17 + k * 2) * 34; f.live.wingR = f.live.wingL = -a; }, null, .6);
LOOK.paperdart = foldingLook('dart', planeNet, i => ['cream', 'indigo', 'vermilion'][i % 3], 26, .4, .2, null);
LOOK.paperspear = foldingLook('spear', spearNet, i => ['indigo', 'vermilion'][i % 2], 14, .95, .001, null, [0, 0, 7]);
// for the ring round your wizard in the menu, where nothing should ever run out
LOOK.menucrane = () => { const i = LOOK.menucrane.n = (LOOK.menucrane.n || 0) + 1, o = new THREE.Mesh(i % 2 ? foldedGeo('crane', craneNet, 1, flyWay) : foldedGeo('star', starNet, 1, flyWay), paperMat(colourful(i))); o.scale.setScalar(i % 2 ? .24 : .17); o.castShadow = true; const g = inGroup(i % 2 ? null : [0, 5, 0], o); return g; };

// ============================================================ THE PAPER TIGER
const TIGER_FOLD = 2.3;
// [when, sound, pitch, and the place on the sheet: which piece, x, y]
const TIGER_STEPS = [[0, 'scroll', 1.5, 'back', .2, 0], [.1, 'foldup', .8, 'side', .56, 0], [.25, 'foldup', .95, 'side', .24, 0], [.4, 'foldup', 1.1, 'fore', .6, .35], [.47, 'foldup', 1.2, 'hind', .57, -.5], [.61, 'foldup', 1.35, 'nape', .2, .6], [.76, 'foldup', 1.55, 'ear', .2, .8], [1, 'dragonroar', 1.9, 'back', .1, .4]];
// the places that can touch the floor before the paws do
const TIGER_LOW = [['back', 0, 0], ['side', .56, -.7], ['side', .6, .5], ['ruff', .5, .78], ['cheek', .62, .8], ['cheek', .48, 1.12], ['fur', .76, .93], ['lip', .4, 1.08], ['fang', .52, 1.2], ['chin', .13, 1.52], ['forek', 1.22, .3], ['hindk', 1.19, -.5], ['fore', .9, .3], ['hind', .87, -.5]];
function makePaperTiger(col) {
  const U = creatureU(col, .5), root = new THREE.Group(), hold = new THREE.Group(), f = new Folded(tigerNet(), paperMat('=tiger', U), TIGER_EXT, false), eyes = new THREE.Group(), S = 1.32, rim = U.uRim.value.clone();
  f.o.material.map = tigerHide();
  hold.add(f.o);
  f.o.quaternion.copy(_fold90);
  hold.scale.setScalar(S);
  root.add(hold);
  const eM = lkMat('ppEye', () => gm('#ffe27a', 4));
  for (const s of [-1, 1]) { const e = new THREE.Mesh(G.sphL, eM); e.scale.set(.035, .024, .035); e.userData.s = s; eyes.add(e); }
  f.o.add(eyes);
  let ph = 0, at = 0, hit = 0, last = -9, age = 9, side = 0, step = 0, stood = 9;
  const legs = { foreR: 0, hindL: .3, foreL: Math.PI, hindR: Math.PI + .3 };
  return {
    root, h: 1.75, r: .8,
    sec: TIGER_FOLD,   // how long the folding takes
    ready() { last = T; age = 99; step = 99; stood = 9; },   // it was already standing there
    attack() { at = 1; side = 1 - side; },
    hit() { hit = 1; },
    update(dt, sp) {
      if (T - last > .35) { age = 0; at = 0; step = 0; stood = 0; }   // called up again: start from the sheet
      last = T;
      age += dt;
      ph += dt * (3 + sp * 1.55);
      at = Math.max(0, at - dt * 2.1);
      hit = Math.max(0, hit - dt * 6);
      U.uHit.value = hit * .5;
      U.uRim.value.copy(rim).multiplyScalar(.12 + .88 * ss(age / this.sec, .75, 1));   // flat paper is seen edge-on, where the coloured rim would drown the print
      const k = clamp(age / this.sec, 0, 1), go = Math.min(1, sp / 3) * (k >= 1 ? 1 : 0), p = 1 - at, busy = at > 0, crouch = busy ? smoothRise(p, 0, .22) * (1 - smoothRise(p, .24, .36)) : 0, pounce = busy ? smoothRise(p, .24, .4) * (1 - smoothRise(p, .55, 1)) : 0, L = f.live, W2 = f.spin;
      // every step of the folding has a sound of its own, higher each time, and a few sparks where it happens
      while (step < TIGER_STEPS.length && k >= TIGER_STEPS[step][0]) {
        const [, name, pitch, n, x, y] = TIGER_STEPS[step++];
        sfx(name, root.position, .9, pitch);
        root.updateWorldMatrix(true, true);
        for (const s of [-1, 1]) { f.point(n + (s > 0 ? 'R' : 'L'), x * s, y, _a).applyMatrix4(f.o.matrixWorld); burst(_a, 6, { spd: [.6, 2.4], life: [.25, .55], s0: .06, s1: .01, tile: 14, c: EL.paper.l, hdr: 3, drag: 2 }); }
      }
      if (k >= 1) stood += dt;
      const shake = stood < .5 ? Math.sin(stood * 46) * (1 - stood / .5) : 0;   // it shakes itself once it is up
      for (const n in legs) {
        const w = Math.sin(ph + legs[n]), up = Math.max(0, Math.cos(ph + legs[n])), sg = n.endsWith('R') ? 1 : -1, fore = n.startsWith('fore'), key = n.slice(0, 4), S2 = n.slice(4);
        const reach = fore && (side ? S2 === 'R' : S2 === 'L') ? pounce : 0;
        W2[n] = sg * (w * 27 * go + crouch * (fore ? 24 : -30) + reach * 74 + pounce * (fore ? 26 : -24)) * ss(k, .6, 1);
        W2[key + 'k' + S2] = sg * ((fore ? -1 : 1) * (8 + up * 46 * go) - crouch * (fore ? 40 : -48)) * ss(k, .6, 1);
      }
      L.neck = ss(k, .75, 1) * (Math.sin(ph * 2) * 4 * go - crouch * 14 + pounce * 16 + Math.sin(T * 1.7) * 3);
      L.hd = ss(k, .8, 1) * (Math.sin(ph * 2 + 1) * 4 * go + Math.sin(T * 1.1) * 4);
      L.nose = k * pounce * 24;
      for (let i = 0; i < 5; i++) { L['tj' + i] = ss(k, .8, 1) * Math.sin(T * 3.1 - i * .7) * 9; W2['tj' + i] = 0; }
      L.furR = L.furL = shake * 16;
      L.earR = L.earL = shake * 20 + ss(k, .9, 1) * (Math.sin(T * 7) > .96 ? 26 : 0) - 30 * pounce;
      f.step(k, dt, true);
      // it stands on its paws, however far the folding has got
      let low = 9;
      for (const n in legs) { const q = f.point(n.slice(0, 4) + 'p' + n.slice(4), (n.startsWith('fore') ? 1.22 : 1.19) * (n.endsWith('R') ? 1 : -1), n.startsWith('fore') ? .33 : -.55, _a); low = Math.min(low, q.z); }
      if (k < 1) for (const [n, x, y] of TIGER_LOW) for (const s of [-1, 1]) low = Math.min(low, f.point(n + (s > 0 ? 'R' : 'L'), x * s, y, _a).z);   // until then it lies on whatever is lowest
      hold.position.y = -low * S + .03 + 1.1 * (1 - ss(k, 0, .08)) + Math.abs(Math.sin(ph)) * .05 * go + pounce * .34;
      hold.rotation.x = -crouch * .12 - pounce * .3;
      hold.rotation.z = shake * .09;
      hold.position.z = pounce * .7 - crouch * .15;
      for (const e of eyes.children) { f.point('brow' + (e.userData.s > 0 ? 'R' : 'L'), .15 * e.userData.s, 1.0, e.position); e.position.z += .02; e.visible = k > .84; e.scale.y = .024 * ss(k, .84, .92) + .001; }
      if (k < 1 && Math.random() < dt * 14) P(root.position.x + rnd(-.7, .7), root.position.y + rnd(.1, 1.1), root.position.z + rnd(-.7, .7), 0, rnd(.4, 1.4), 0, .5, .05, .01, 14, EL.paper.l, 1, { hdr: 2.6 });
    },
    dispose() { takeAway(root); }
  };
}
// solo: each wizard can have only one, and summoning another replaces it
// folds: it is made where it stands, so it does not rise out of the floor like the others
UNIT.ptiger = { make: makePaperTiger, folds: true, solo: true, el: 'paper', hp: 133, spd: 8.4, reach: 1.7, cd: 1, wind: .24, kb: 5, up: 2.5, ahead: 2.8, wake: TIGER_FOLD + .15 };
UNIT_IDS.push('ptiger');
