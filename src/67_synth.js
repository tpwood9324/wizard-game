// ============================================================ SYNTH: the building blocks every sound effect is made from
// Asking for a layer while S.plan is a list only writes it down; the mixer then works through the list a layer at a time, so the game never stalls.
// Nothing here touches the browser's audio. Each block adds one layer into a pair of plain arrays (S.L, S.R), so a sound can be
// as rich as it likes: it is worked out once, ahead of time, and only ever played back during a fight.
//   at  when the layer starts, seconds      d   how long until it has died away        a  attack, seconds
//   v   how loud                            f   pitch, or a list of pitches to glide through
//   w   stereo width, 0 to 1                h   hold before it starts to fade
const RATE = 48000, HISS_N = 1 << 17;
const HISS = (() => { const r = seeded(77), a = new Float32Array(HISS_N); for (let i = 0; i < HISS_N; i++) a[i] = r() * 2 - 1; return a; })();
const ENV = new Float32Array(RATE * 8);   // scratch space for the loudness curve of the layer being made

function newSound(d, stereo, seed) {
  const n = Math.floor(d * RATE), L = new Float32Array(n);
  return { n, L, R: stereo ? new Float32Array(n) : null, r: seeded(seed), plan: null };
}
const between = (S, a, b) => a + (b - a) * S.r();

// how loud a layer is at each moment. rev: swells up to its end instead of dying away. flut: [times a second, depth] uneven flicker
function shape(S, o) {
  const i0 = Math.floor((o.at || 0) * RATE), n = Math.min(Math.floor(o.d * RATE), S.n - i0);
  if (n <= 0) return 0;
  const a = Math.max(1, (o.a === undefined ? .001 : o.a) * RATE), h = a + (o.h || 0) * RATE;
  const fall = Math.exp(-5.3 / Math.max(1, o.d * RATE - h)), out = Math.min(n >> 2, 300);
  let e = 1;
  for (let i = 0; i < n; i++) {
    if (o.rev) { const k = i / n; ENV[i] = k * k * k; continue; }
    if (i < a) { ENV[i] = i / a; continue; }
    if (i > h) e *= fall;
    ENV[i] = e;
  }
  for (let i = 0; i < out; i++) ENV[n - 1 - i] *= i / out;
  if (o.flut) {
    const step = Math.max(1, Math.floor(RATE / o.flut[0])), depth = o.flut[1];
    let from = S.r(), to = S.r();
    for (let i = 0, k = 0; i < n; i++, k++) {
      if (k >= step) { k = 0; from = to; to = S.r(); }
      const x = k / step, q = from + (to - from) * x * x * (3 - 2 * x);
      ENV[i] *= 1 - depth + depth * q * q * 2.2;
    }
  }
  return n;
}
// where a gliding pitch has got to, k from 0 to 1
function glide(f, k) {
  if (typeof f === 'number') return f;
  const x = Math.min(k, .9999) * (f.length - 1), i = Math.floor(x);
  return f[i] * Math.pow(f[i + 1] / f[i], x - i);
}

// ---- rushing air, fire, dust, spray: noise through a moving filter. type: 'lp' | 'bp' | 'hp'. fast: over 1, most of the glide happens at the start
function air(S, o) {
  if (S.plan) { S.plan.push(() => air(S, o)); return; }
  const n = shape(S, o), i0 = Math.floor((o.at || 0) * RATE), q = o.q || .7, k = 1 / q, type = o.type || 'bp', fast = 1 / (o.fast || 1);
  const sides = S.R ? 2 : 1, w = o.w === undefined ? .8 : o.w, seat = Math.floor(S.r() * HISS_N);
  for (let side = 0; side < sides; side++) {
    const out = side ? S.R : S.L, seat2 = seat + 40000 * (side + 1);
    let s1 = 0, s2 = 0, a1 = 0, a2 = 0, a3 = 0, lift = 1;
    for (let i = 0; i < n; i++) {
      if ((i & 31) === 0) {
        const f = Math.min(20000, glide(o.f, Math.pow(i / n, fast))), g = Math.tan(Math.PI * f / RATE);
        a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2;
        // a narrow band of noise is much quieter than a wide one, so it is lifted to match
        const band = type === 'bp' ? f * k * 1.57 : type === 'lp' ? f * 1.1 : 24000 - f;
        lift = Math.min(14, Math.sqrt(24000 / Math.max(60, band))) * o.v;
      }
      const x = HISS[(i + seat) & (HISS_N - 1)] * (1 - w * .5) + HISS[(i + seat2) & (HISS_N - 1)] * w * .5;
      const v3 = x - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3;
      s1 = 2 * v1 - s1; s2 = 2 * v2 - s2;
      const y = type === 'bp' ? v1 * k : type === 'lp' ? v2 : x - k * v1 - v2;
      out[i0 + i] += y * ENV[i] * lift;
    }
  }
}

// ---- the punch: a low note that falls fast. k: how quickly it falls, seconds. drive: overtones, so that small speakers can hear it too
function punch(S, o) {
  if (S.plan) { S.plan.push(() => punch(S, o)); return; }
  const n = shape(S, o), i0 = Math.floor((o.at || 0) * RATE), [f0, f1] = o.f, fall = Math.exp(-1 / ((o.k || .03) * RATE)), drive = o.drive || 1.5, norm = o.v / Math.tanh(drive);
  let ph = 0, bend = 1;
  for (let i = 0; i < n; i++) {
    ph += (f1 + (f0 - f1) * bend) * 6.2832 / RATE; bend *= fall;
    const y = Math.tanh(Math.sin(ph) * drive) * ENV[i] * norm;
    S.L[i0 + i] += y; if (S.R) S.R[i0 + i] += y;
  }
}

// ---- the crack at the very front of a hit: a few thousandths of a second of everything at once
function crack(S, o) {
  if (S.plan) { S.plan.push(() => crack(S, o)); return; }
  const i0 = Math.floor((o.at || 0) * RATE), n = Math.min(S.n - i0, Math.floor((o.d || .012) * RATE)), seat = Math.floor(S.r() * HISS_N), bright = o.bright === undefined ? .7 : o.bright;
  let was = 0, lo = 0;
  for (let i = 0; i < n; i++) {
    const k = i / n, x = HISS[(i + seat) & (HISS_N - 1)];
    lo += ((x - was) * bright * .8 + x * (1.3 - bright) - lo) * .5; was = x;   // the very top is shaved off: a snap, not a hiss
    const y = lo * Math.pow(1 - k, 3) * o.v * 1.8;
    S.L[i0 + i] += y; if (S.R) S.R[i0 + i] += y;
  }
}

// ---- held notes: 'sin' | 'saw' | 'tri' | 'sqr'. n voices spread by det (in cents), vib: [times a second, depth], lp: a gliding filter on top
function tone(S, o) {
  if (S.plan) { S.plan.push(() => tone(S, o)); return; }
  const len = shape(S, o), i0 = Math.floor((o.at || 0) * RATE), N = o.n || 1, wave = o.wave || 'sin', w = o.w === undefined ? .7 : o.w, fast = 1 / (o.fast || 1);
  for (let j = 0; j < N; j++) {
    const off = N > 1 ? j / (N - 1) * 2 - 1 : 0, tune = Math.pow(2, off * (o.det || 0) / 1200), pan = off * w, gl = o.v / Math.sqrt(N) * (1 - Math.max(0, pan)), gr = o.v / Math.sqrt(N) * (1 + Math.min(0, pan));
    let ph = S.r(), dp = 0, y1 = 0, y2 = 0, cut = 1; const vp = S.r() * 6.28;
    for (let i = 0; i < len; i++) {
      if ((i & 31) === 0) {
        const k = Math.pow(i / len, fast), vib = o.vib ? 1 + Math.sin(i / RATE * o.vib[0] * 6.2832 + vp) * o.vib[1] : 1;
        dp = glide(o.f, k) * tune * vib / RATE; if (o.lp) cut = 1 - Math.exp(-6.2832 * Math.min(16000, glide(o.lp, k)) / RATE);
      }
      ph += dp; if (ph >= 1) ph -= 1;
      let y;
      if (wave === 'sin') y = Math.sin(ph * 6.2832);
      else if (wave === 'tri') y = 4 * Math.abs(ph - .5) - 1;
      else {   // the sharp corners are rounded off so high notes stay clean
        y = 2 * ph - 1; if (ph < dp) { const t = ph / dp; y -= t + t - t * t - 1; } else if (ph > 1 - dp) { const t = (ph - 1) / dp; y -= t * t + t + t + 1; }
        if (wave === 'sqr') { let p2 = ph + .5; if (p2 >= 1) p2 -= 1; let z = 2 * p2 - 1; if (p2 < dp) { const t = p2 / dp; z -= t + t - t * t - 1; } else if (p2 > 1 - dp) { const t = (p2 - 1) / dp; z -= t * t + t + t + 1; } y = (y - z) * .7; }
      }
      if (o.lp) { y1 += (y - y1) * cut; y2 += (y1 - y2) * cut; y = y2; }
      y *= ENV[i]; S.L[i0 + i] += y * gl; if (S.R) S.R[i0 + i] += y * gr;
    }
  }
}

// ---- something solid being struck: glass, steel, bone, stone, a bell. f: the notes it rings with, d: how long the lowest one rings
// higher notes die sooner (damp). bend: how far it slides over its life. rough: how unevenly it was struck, so no two hits match
function ring(S, o) {
  if (S.plan) { S.plan.push(() => ring(S, o)); return; }
  const i0 = Math.floor((o.at || 0) * RATE), rough = o.rough === undefined ? .04 : o.rough, damp = o.damp === undefined ? .7 : o.damp, w = o.w === undefined ? .6 : o.w;
  o.f.forEach((f, j) => {
    f *= 1 + (S.r() * 2 - 1) * rough; if (f > 19000) return;
    const d = o.d * Math.pow(o.f[0] / f, damp), n = Math.min(S.n - i0, Math.floor(d * RATE)), v = o.v * (o.g ? o.g[j] : Math.pow(.86, j)) * between(S, .7, 1);
    const pan = (S.r() * 2 - 1) * w, gl = v * (1 - Math.max(0, pan)), gr = v * (1 + Math.min(0, pan)), fall = Math.exp(-6 / Math.max(1, n)), bend = o.bend ? Math.pow(o.bend, 1 / Math.max(1, n)) : 1;
    let ph = 0, dp = f * 6.2832 / RATE, e = 1; const soft = Math.min(n, o.a ? o.a * RATE : 14);
    for (let i = 0; i < n; i++) {
      ph += dp; dp *= bend; e *= fall;
      const y = Math.sin(ph) * e * (i < soft ? i / soft : 1);
      S.L[i0 + i] += y * gl; if (S.R) S.R[i0 + i] += y * gr;
    }
  });
}

// ---- lots of small things: embers, falling rubble, splinters of ice, bubbles. n of them over d seconds, crowded towards the start (rush over 1)
// kind: 'ping' rings, 'tick' is a dry click, 'drop' is a bubble whose note rises
function grains(S, o) {
  if (S.plan) { S.plan.push(() => grains(S, o)); return; }
  const at = o.at || 0, rush = o.rush || 1.8, w = o.w === undefined ? 1 : o.w, kind = o.kind || 'ping';
  for (let j = 0; j < o.n; j++) {
    const u = Math.pow(S.r(), rush), i0 = Math.floor((at + u * o.d) * RATE), f = o.f[0] * Math.pow(o.f[1] / o.f[0], S.r()), len = between(S, o.len[0], o.len[1]), n = Math.min(S.n - i0, Math.floor(len * RATE));
    if (n <= 0) continue;
    const v = o.v * between(S, .25, 1) * (1 - u * (o.fade === undefined ? .75 : o.fade)), pan = (S.r() * 2 - 1) * w, gl = v * (1 - Math.max(0, pan)), gr = v * (1 + Math.min(0, pan)), fall = Math.exp(-5.5 / n), seat = Math.floor(S.r() * HISS_N);
    let ph = 0, dp = f * 6.2832 / RATE, e = 1, lo = 0; const up = kind === 'drop' ? Math.pow(1.9, 1 / n) : 1, cut = 1 - Math.exp(-dp), soft = kind === 'drop' ? n * .12 : 8;
    for (let i = 0; i < n; i++) {
      e *= fall; let y;
      if (kind === 'tick') { const x = HISS[(i + seat) & (HISS_N - 1)]; lo += (x - lo) * cut; y = (x - lo) * .6 + lo * .9; }
      else { ph += dp; dp *= up; y = Math.sin(ph); }
      y *= e * (i < soft ? i / soft : 1);
      S.L[i0 + i] += y * gl; if (S.R) S.R[i0 + i] += y * gr;
    }
  }
}

// ---- an electric arc: a ragged buzz that keeps breaking off and catching again
function arc(S, o) {
  if (S.plan) { S.plan.push(() => arc(S, o)); return; }
  const n = shape(S, o), i0 = Math.floor((o.at || 0) * RATE), hp = 1 - Math.exp(-6.2832 * (o.hp || 700) / RATE);
  let ph = 0, dp = 0, on = 1, wait = 0, lo = 0, lo2 = 0, pan = 0;
  for (let i = 0; i < n; i++) {
    if (--wait <= 0) { wait = between(S, .0015, .011) * RATE; dp = glide(o.f, i / n) * between(S, .55, 1.7) / RATE; on = S.r() < (o.gap || .3) ? .08 : between(S, .5, 1); pan = (S.r() * 2 - 1) * .7; }
    ph += dp; if (ph >= 1) ph -= 1;
    const x = (ph * 2 - 1) * .7 + HISS[(i * 3 + 991) & (HISS_N - 1)] * .75 * (1 - ph);
    lo += (x - lo) * hp; lo2 += (x - lo - lo2) * .75;
    const y = lo2 * on * ENV[i] * o.v * 1.3; S.L[i0 + i] += y * (1 - Math.max(0, pan)); if (S.R) S.R[i0 + i] += y * (1 + Math.min(0, pan));
  }
}

// ---- a throat: a rough buzz through the shape of a mouth. mouth: list of [pitch, sharpness, loudness], or two such lists to move between
// rough: how torn the voice is. breath: how much air comes with it
function voice(S, o) {
  if (S.plan) { S.plan.push(() => voice(S, o)); return; }
  const n = shape(S, o), i0 = Math.floor((o.at || 0) * RATE), A = o.mouth, B = o.to || o.mouth, rough = o.rough || 0, breath = o.breath || 0, N = o.n || 1;
  for (let j = 0; j < N; j++) {
    const pan = N > 1 ? (j / (N - 1) * 2 - 1) * .8 : 0, gl = o.v / Math.sqrt(N) * (1 - Math.max(0, pan)), gr = o.v / Math.sqrt(N) * (1 + Math.min(0, pan)), tune = Math.pow(2, (N > 1 ? (j / (N - 1) - .5) : 0) * (o.det || 14) / 600);
    const s1 = A.map(() => 0), s2 = A.map(() => 0), c1 = A.map(() => 0), c2 = A.map(() => 0), c3 = A.map(() => 0), kk = A.map(() => 0), gg = A.map(() => 0), seat = Math.floor(S.r() * HISS_N); let ph = S.r(), dp = 0, jolt = 1; const vp = S.r() * 6.28;
    for (let i = 0; i < n; i++) {
      if ((i & 63) === 0) {
        const k = i / n; dp = glide(o.f, k) * tune * (o.vib ? 1 + Math.sin(i / RATE * o.vib[0] * 6.2832 + vp) * o.vib[1] : 1) / RATE;
        for (let m = 0; m < A.length; m++) { const f = lerp(A[m][0], B[m][0], k), g = Math.tan(Math.PI * Math.min(16000, f) / RATE), q = 1 / A[m][1]; kk[m] = q; gg[m] = lerp(A[m][2], B[m][2], k) * 2.4; c1[m] = 1 / (1 + g * (g + q)); c2[m] = g * c1[m]; c3[m] = g * c2[m]; }
      }
      ph += dp * jolt; if (ph >= 1) { ph -= 1; jolt = 1 + (S.r() * 2 - 1) * rough; }
      const x = (1 - ph) * (1 - ph) * 2 - .66 + HISS[(i + seat) & (HISS_N - 1)] * breath; let y = 0;
      for (let m = 0; m < A.length; m++) { const v3 = x - s2[m], v1 = c1[m] * s1[m] + c2[m] * v3, v2 = s2[m] + c2[m] * s1[m] + c3[m] * v3; s1[m] = 2 * v1 - s1[m]; s2[m] = 2 * v2 - s2[m]; y += v1 * kk[m] * gg[m]; }
      y *= ENV[i]; S.L[i0 + i] += y * gl; if (S.R) S.R[i0 + i] += y * gr;
    }
  }
}

// ---- finishing touches on the whole sound
// the blast coming back off far walls: [seconds later, how loud, how dull (Hz)]
function echo(S, list) {
  if (S.plan) { S.plan.push(() => echo(S, list)); return; }
  for (const [dt, g, cut] of list) { const k = 1 - Math.exp(-6.2832 * cut / RATE), off = Math.floor(dt * RATE); for (const a of S.R ? [S.L, S.R] : [S.L]) { let lo = 0; const dry = a.slice(0, Math.max(0, S.n - off)), side = a === S.R ? 1.13 : 1, o2 = Math.floor(off * side); for (let i = 0; i + o2 < S.n && i < dry.length; i++) { lo += (dry[i] - lo) * k; a[i + o2] += lo * g; } } }
}
// push it into itself: thicker and angrier
function drive(S, k) {
  if (S.plan) { S.plan.push(() => drive(S, k)); return; }
  for (const a of S.R ? [S.L, S.R] : [S.L]) for (let i = 0; i < S.n; i++) a[i] = Math.tanh(a[i] * k);
}
// set how loud the sound is as an ear would judge it, then round off anything over the top. Returns arrays cut to the length actually used
function finish(S, dB, loop) {
  const sides = S.R ? [S.L, S.R] : [S.L], W = 2400; let top = 1e-9;
  for (const a of sides) { let lo = 0, sum = 0, dc = 0; for (let i = 0; i < S.n; i++) { dc += (a[i] - dc) * .0026; a[i] -= dc; lo += (a[i] - lo) * .0195; const y = a[i] - lo * .75; sum += y * y; if ((i + 1) % W === 0 || i === S.n - 1) { top = Math.max(top, sum / W); sum = 0; } } }
  const g = Math.pow(10, dB / 20) / Math.sqrt(top); let end = 0;
  for (const a of sides) for (let i = 0; i < S.n; i++) { let x = a[i] * g; const m = Math.abs(x); if (m > .7) x = Math.sign(x) * (.7 + .28 * Math.tanh((m - .7) / .28)); a[i] = x; if (m > .0006 && i > end) end = i; }
  if (loop) { const x = Math.floor(.5 * RATE), n = S.n - x; for (const a of sides) for (let i = 0; i < x; i++) { const k = i / x; a[i] = a[i] * Math.sqrt(k) + a[n + i] * Math.sqrt(1 - k); } return sides.map(a => a.slice(0, n)); }
  const n = Math.min(S.n, end + 200), out = Math.min(400, n >> 2); for (const a of sides) for (let i = 0; i < out; i++) a[n - 1 - i] *= i / out;
  return sides.map(a => a.slice(0, n));
}
