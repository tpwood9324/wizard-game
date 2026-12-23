// ============================================================ EMOTES: number keys 1 to 9. Anyone can see them. Moving, casting or being hit ends one early
const EMOTES = [null,
  { n: 'Wave', d: 2.4, s: 'emo_hey' }, { n: 'Bow', d: 2.4, s: 'emo_bow' }, { n: 'Cheer', d: 2.8, s: 'emo_cheer' },
  { n: 'Laugh', d: 2.6, s: 'emo_laugh' }, { n: 'Dance', d: 60, s: 'emo_dance', every: 1.6 }, { n: 'Come at me', d: 2.4, s: 'emo_taunt' },
  { n: 'Flex', d: 2.8, s: 'emo_flex' }, { n: 'Facepalm', d: 2.6, s: 'emo_no' }, { n: 'Meditate', d: 60, s: 'emo_om', every: 4 }];
Object.assign(SFX, {
  emo_hey: [['o', .14, 'triangle', 520, 700, 0, .3], ['o', .2, 'triangle', 780, 640, 0, .3, .15]],
  emo_bow: [['o', .3, 'triangle', 520, 390, 0, .25], ['o', .4, 'triangle', 390, 260, 0, .25, .28]],
  emo_cheer: [['o', .16, 'sawtooth', 390, 520, 0, .1], ['o', .16, 'sawtooth', 520, 660, 0, .1, .16], ['o', .5, 'sawtooth', 780, 800, 0, .12, .32], ['n', .8, 'bandpass', 1400, 2400, .8, .2, .3]],
  emo_laugh: [0, 1, 2, 3, 4, 5].map(i => ['o', .11, 'sawtooth', 330 - i * 14, 210 - i * 8, 0, .16, i * .17]),
  emo_dance: [['o', .12, 'sine', 130, 50, 0, .7], ['o', .16, 'triangle', 523, 523, 0, .2, .2], ['n', .08, 'highpass', 5000, 5000, .6, .25, .4], ['o', .12, 'sine', 130, 50, 0, .7, .8], ['o', .16, 'triangle', 659, 659, 0, .2, 1], ['n', .08, 'highpass', 5000, 5000, .6, .25, 1.2]],
  emo_taunt: [['o', .16, 'sawtooth', 210, 260, 0, .16], ['o', .3, 'sawtooth', 260, 150, 0, .18, .22]],
  emo_flex: [['o', .5, 'sawtooth', 110, 165, 0, .16], ['o', .3, 'triangle', 990, 1480, 0, .14, .5]],
  emo_no: [['n', .07, 'lowpass', 1800, 700, .6, .7, .22], ['o', .55, 'sawtooth', 240, 120, 0, .13, .4]],
  emo_om: [['o', 2.4, 'sine', 130, 131, 0, .3], ['o', 2.4, 'sine', 196, 195, 0, .16]]
});
const canEmote = e => !e.dead && !has(e, 'laugh') && !has(e, 'grab') && !e.rig && e.g && !e.dash && !e.low && Math.hypot(e.vel.x, e.vel.z) < 1.5 && !has(e, 'float') && !has(e, 'freeze') && !has(e, 'stun');
function emote(n) { if (!me || !EMOTES[n] || T < (me.emoT || 0) || INPUT.fire || !canEmote(me)) return; me.emoT = T + .5; bcast('emo', [me.id, n]); }
SHAPE.emo = [0, 1];
EV.emo = (d, from) => { const e = ents.get(d[0]), E = EMOTES[d[1]]; if (!e || !E || e.dead || (from !== NET.id && e.peer !== from)) return; e.emo = { n: d[1], t: 0, s: 0 }; e.model.A.cast = 0; };
function stepEmote(e, dt) {
  const m = e.emo; if (m) {
    const E = EMOTES[m.n]; m.t += dt; if (T - (e.hurtT || 0) < .1 || e.model.A.cast > .02 || (m.t > .15 && !canEmote(e)) || m.t > E.d) e.emo = null;
    else { e.emoN = m.n; e.emoS = m.t; if (m.t >= m.s) { m.s = E.every ? m.s + E.every : 1e9; sfx(E.s, e.pos, .8); } if (m.n === 9 && Math.random() < dt * 14) { const a = rnd(6.28), c = e.model.glowC; P(e.pos.x + Math.cos(a) * .7, e.pos.y + .1, e.pos.z + Math.sin(a) * .7, 0, rnd(.4, .9), 0, rnd(1, 1.8), .07, .01, 14, [c.r, c.g, c.b], .9, { hdr: 2 }); } }
  }
  e.emoV = damp(e.emoV || 0, e.emo ? 1 : 0, 11, dt); if (e.emoV < .004) e.emoV = 0;
  if (e.jig > .01) return { n: 4, t: T - (e.laughT || 0), v: e.jig };   // tickled: the same belly laugh, whether they like it or not
  return e.emoV ? { n: e.emoN, t: e.emoS, v: e.emoV } : null;
}
// arms[0] is the staff hand, on the wizard's right. v fades the pose in and out over whatever the body was doing
function emotePose(M, m) {
  if (m.pose) return m.pose(M, m);   // the class select scenes bring poses of their own
  const { body, chest, head, legs, arms, staff, fit } = M, { n, t, v } = m, R = arms[0], L = arms[1], s = Math.sin, to = (o, k, x) => { o[k] = lerp(o[k], x, v); };
  const arm = (A, x, z, e, ez = 0) => { to(A.A.rotation, 'x', x); to(A.A.rotation, 'z', z); to(A.E.rotation, 'x', e); A.E.rotation.z = ez * v; };
  if (n === 1) { arm(L, -.25, 2.5 + s(t * 10) * .1, 0, .15 + s(t * 10) * .45); to(head.rotation, 'z', .14); to(chest.rotation, 'z', -.06); }
  else if (n === 2) { const k = s(Math.min(1, t / 2.2) * Math.PI) ** .6; to(chest.rotation, 'x', k * .95); to(head.rotation, 'x', k * .35); body.position.z = -.12 * k * v; arm(L, -.55, -.35 * k, -1.75 * k); arm(R, -.2, -.35 - k * .75, -.3); }
  else if (n === 3) { const j = Math.abs(s(t * 7)); body.position.y += j * .24 * v; arm(L, -.3, 2.65 + s(t * 14) * .12, 0, .25); arm(R, -2.7 + s(t * 14) * .12, -.25, -.2); to(staff.rotation, 'x', 2.8); to(head.rotation, 'x', -.28); }
  else if (n === 4) { const j = Math.abs(s(t * 9)); body.position.y += (j * .035 - .02) * v; to(chest.rotation, 'x', lerp(-.32, .3, .5 - .5 * Math.cos(t * 2.4)) + j * .06); to(head.rotation, 'x', -.22 + j * .1); arm(L, -.5, -.35, -1.7); }
  else if (n === 5) {
    const b = t * 3.93, q = t % 6.4, sp = q > 4.8 ? THREE.MathUtils.smoothstep(q, 4.8, 6.4) * 6.283 : 0; body.rotation.y = (s(b) * .35 + sp) * v; body.position.y += (Math.abs(s(b)) * .09 - .05) * v; body.position.x = s(b) * .12 * v; to(body.rotation, 'z', -s(b) * .13); to(chest.rotation, 'z', s(b) * .16);
    arm(L, -.4, 1.45 + s(b) * 1.05, -.2, .5 + s(b * 2) * .3); arm(R, -.9 - s(b) * .7, -.75 + s(b) * .3, -.6); to(head.rotation, 'z', s(b * 2) * .12); legs.forEach((g, i) => { const k = Math.max(0, s(b) * (i ? 1 : -1)); to(g.rotation, 'x', -k * .55); if (fit) to(g.userData.K.rotation, 'x', .15 + k * .9); });
  }
  else if (n === 6) { const k = .5 + .5 * s(t * 8); arm(L, -1.35, .15, -.25 - k * 1.35); arm(R, -.4, -.7, -.7); to(chest.rotation, 'y', -.35); to(head.rotation, 'y', .3); to(head.rotation, 'x', .02 - k * .14); }
  else if (n === 7) { const k = Math.min(1, t * 3), p = s(t * 7) * .1; arm(L, 0, 1.5 * k, 0, (1.9 + p) * k); arm(R, 0, -1.5 * k, 0, (-1.75 - p) * k); to(staff.rotation, 'x', 3.1); to(chest.rotation, 'y', s(t * 2.2) * .4); to(chest.rotation, 'x', -.12); to(head.rotation, 'y', s(t * 2.2) * .35); }
  else if (n === 8) { const k = Math.min(1, t * 5); arm(L, -1.55 * k, -.42 * k, -2.05 * k); to(head.rotation, 'x', .42 * k); to(head.rotation, 'y', t > .5 ? s(t * 6) * .16 : 0); to(chest.rotation, 'x', .16); }
  else if (n === 9) {
    body.position.y += (-.34 + s(t * 1.6) * .06) * v; arm(L, -.75, .5, -.75); arm(R, -.75, -.5, -.75); to(staff.rotation, 'x', 1.5); to(head.rotation, 'x', .16); to(chest.rotation, 'x', 0);
    legs.forEach((g, i) => { const o = i ? 1 : -1; if (fit) { to(g.rotation, 'x', -1.45); g.rotation.y = 0; to(g.rotation, 'z', o * .62); to(g.userData.K.rotation, 'x', .5); g.userData.K.rotation.z = -o * 2.05 * v; } else to(g.rotation, 'x', -.9); });
  }
}
