// ============================================================ WHAT MAKES THE DREAMSCAPE A NIGHTMARE
// Two halves. The twins hunt whoever was pulled in, without being told to: the caster's machine picks who and how, and tells everybody ('terror').
// And the room gets worse from the first second to the last. That half is only for the eye and ear, and each machine does it for itself
const TERROR = {
  first: 1.2,            // seconds before the first attack
  gap: [1.5, .85],       // seconds between attacks: at the start, and at the end
  maw: 2.5,              // this long before they wake, what is under the covers gets up
  lead: .22,             // how far ahead of somebody running they aim, in seconds
  kinds: ['terrorarm', 'terrorbite', 'terrorpalm', 'terrorclap', 'terrormaw']
};
OWN.add('terror');
SHAPE.terror = span(0, 5);
// somewhere inside the room
function inRoom(c, p, edge = 1.3) {
  const x = p.x - c.x, z = p.z - c.z, L = Math.hypot(x, z), k = Math.min(1, (SCAPE_R - edge) / (L || 1)), g = groundAt(c.x + x * k, c.z + z * k, Math.max(p.y, 0) + .8, .1);
  return v3(c.x + x * k, g > -1 ? g : 0, c.z + z * k);
}
function stepTerror() {
  if (!MS || MS.ph !== 'fight' || REPLAY.on) return;
  for (const e of ents.values()) {
    const D = e.dream;
    if (!D || !e.local || e.dead || D.by !== e.id) continue;
    const prey = [...ents.values()].filter(u => u !== e && u.team !== e.team && u.dream && u.dream.by === e.id && alive(u));
    if (!prey.length) continue;
    const c = scapeAt(D.slot), left = D.u - T, all = D.u - D.t0;
    const send = (k, u) => { const V = u.vel || _n.set(0, 0, 0), p = inRoom(c, v3(u.pos.x + V.x * TERROR.lead, u.pos.y, u.pos.z + V.z * TERROR.lead)); bcast('terror', [e.id, k, r2(p.x), r2(p.y), r2(p.z), Math.floor(rnd(9999))]); };
    if (left < TERROR.maw) { if (!D.maw && left > 1.3) { D.maw = 1; send(4, pick(prey)); } continue; }
    if (T < (D.next || D.t0 + TERROR.first)) continue;
    D.next = T + lerp(TERROR.gap[0], TERROR.gap[1], clamp((T - D.t0) / all, 0, 1));
    D.turn = (D.turn || 0) + 1;
    let k = Math.floor(rnd(4));
    if (k === D.lastK) k = (k + 1) % 4;   // never the same twice running
    D.lastK = k;
    send(k, prey[D.turn % prey.length]);   // they take turns with everybody in the room
  }
}
EV.terror = d => {
  const e = ents.get(d[0]), sp = SPELLS[TERROR.kinds[d[1] | 0]];
  if (!e || !sp || !e.dream) return;
  const t = v3(d[2], d[3], d[4]), c = { e, sp, rk: 1, pw: 1, own: e.local };
  DREAD.jolt = 1;
  KIND[sp.kind](c, v3(e.pos.x, e.pos.y + 1.4, e.pos.z), flatDir(v3(t.x - e.pos.x, 0, t.z - e.pos.z + .01)), t, seeded(d[5]));
};
// ---- an arm as long as the room, out of the nearest painting
KIND.terrorarm = (c, o, dir, t, R) => {
  const { sp, e } = c, H = paintingFor(t, 30) || tearNear(t, 6, R), D = sp.wind + .75, aim = v3(t.x, t.y + .9, t.z);
  landHere(c, t, sp.r, sp.wind + .1);
  sfx('knuckles', H.p, 1.1);
  reachIn(e.team, D, [{ p: H.p, n: H.n, w: 1.15, h: 1.6, dream: 0 }], ['dreadArm'], (q, dt, [l]) => {
    const k = hit01(ramp(q, sp.wind - .22, sp.wind)), feel = ramp(q, .08, sp.wind - .22), back = hit01(ramp(q, D - .38, D)), L = H.p.distanceTo(aim);
    // first it only feels its way over the frame, and then it comes all at once
    const near = H.p.clone().addScaledVector(H.n, 1.1 * feel).add(v3(.3 * Math.sin(q * 17), -.3 * feel + .15 * Math.sin(q * 23), 0)), h = near.lerp(aim, k * (1 - back));
    l.stretch = Math.max(1, L * k * (1 - back) / 7);
    limbTo(l, H.p, h, H.n, v3(0, .8 * k * (1 - back), 0), 1.05, k > .1 ? v3(aim.x - H.p.x, aim.y - H.p.y, aim.z - H.p.z).normalize() : H.n).fingers(k < 1 ? -.05 : .8, .7);
  });
  after(sp.wind, () => {
    gloom(aim, 18, 8); debris(aim, 5, 6, .13, '#5c5058'); shakeAt(aim, .4); sfx('stab', aim, 1.2, .8);
    if (landed(c)) strikeAll(c, t, sp.r, u => ctxHurt(c, u, sp.dmg, { kb: v3(H.p.x - u.pos.x, 0, H.p.z - u.pos.z).normalize().multiplyScalar(6).setY(3) }), 2.4);   // dragged toward the wall
  });
};
// ---- both of them at once, from either side
KIND.terrorclap = (c, o, dir, t) => {
  const { sp, e } = c, f = flatDir(dir), D = sp.wind + .8, side = v3(-f.z, 0, f.x), a = v3(t.x, t.y + 1.7, t.z);
  const holes = [1, -1].map(s => { const b = a.clone().addScaledVector(side, s * 4.6), k = ray(a, b, .1); return { p: a.clone().lerp(b, k < 1 ? Math.max(.3, k - .03) : 1), n: side.clone().multiplyScalar(-s), w: 1.5, h: 2, dream: s > 0 ? 1 : 0 }; });
  landHere(c, t, sp.r, sp.wind + .1);
  reachIn(e.team, D, holes, ['lullArm', 'dreadArm'], (q, dt, L) => {
    const k = hit01(ramp(q, .14, sp.wind)), back = hit01(ramp(q, D - .42, D));
    L.forEach((l, i) => {
      const s = i ? -1 : 1, H = holes[i], n = H.n, open = lerp(H.p.distanceTo(a) - .9, .34, k) + 3 * back, h = v3(t.x, t.y + 1.05 + .5 * (1 - k), t.z).addScaledVector(side, s * open).addScaledVector(f, -.75);
      limbTo(l, H.p, h, n, f.clone().multiplyScalar(-.8).setY(.5), .92, v3(f.x + n.x * .25, .05, f.z + n.z * .25), n.clone().negate().setY(.15)).fingers(q < sp.wind ? .12 : .5, i ? .5 : .1);
    });
  });
  after(sp.wind, () => {
    const q = v3(t.x, t.y + 1.1, t.z);
    dreamDust(q, 20, 8); gloom(q, 18, 9); shock(q, sp.r * 1.3, '#ff8aa0', .4, false); shakeAt(t, .6); sfx('clapboom', t, 1.3);
    if (landed(c)) strikeAll(c, t, sp.r, u => ctxHurt(c, u, sp.dmg, { kb: v3(0, 5, 0) }), 2.6);
  });
};
// ---- and at the end, what has been under the covers all along. It rears up over the bed, screams, and comes down
KIND.terrormaw = (c, o, dir, t) => {
  const { sp, e } = c, slot = inScape(t), m = slot < 0 ? v3(t.x, t.y, t.z - 7) : scapeAt(slot).add(v3(SC_BED.x, 1.7, SC_BED.z - 1)), D = sp.wind + .95, f = flatDir(v3(t.x - m.x, 0, t.z - m.z + .01)), S = 1.75;
  DREAD.maw = T;
  sfx('shriek', m, 1.7);
  sfx('nightrise', m, 1.3, 1.6);
  landHere(c, t, sp.r, sp.wind + .1);
  gloom(m, 50, 9, { rad: 1.6 });
  reachIn(e.team, D, [{ p: m, n: v3(0, 1, 0), w: 2.1, h: 2.1, dream: 0 }], ['dreadHead'], (q, dt, [l]) => {
    const up = easeOut(ramp(q, .06, .5)), k = hit01(ramp(q, sp.wind - .24, sp.wind)), back = hit01(ramp(q, D - .4, D)), high = v3(m.x + f.x * .8, m.y + .4 + 3.5 * up, m.z + f.z * .8), end = v3(t.x - f.x * 1.1, t.y + 1.35, t.z - f.z * 1.1), h = high.lerp(end, k).lerp(v3(m.x, m.y - 1, m.z), back), shake = q < sp.wind - .24 ? .09 * up * Math.sin(q * 61) : 0;
    h.x += shake;
    l.stretch = Math.max(1, m.distanceTo(h) / 9);
    limbTo(l, m, h, v3(0, 1, 0), v3(-f.x * .4, .9 * up, -f.z * .4), S, v3(f.x, lerp(-.1, -.45, k), f.z)).jaw(q < sp.wind ? .25 + .75 * up : Math.max(.03, 1 - ramp(q, sp.wind, sp.wind + .1)));
  });
  after(sp.wind, () => {
    const q = v3(t.x, t.y + 1, t.z);
    gloom(q, 60, 13); debris(t, 14, 9, .2, '#5c5058'); shock(t, sp.r * 1.4, '#ff2a1a', .5); wave(q, 1.2, .5); decal(t, sp.r * .9, 'dream', 6); shakeAt(t, 1); sfx('jawsnap', t, 1.9, .7);
    if (landed(c)) strikeAll(c, t, sp.r, u => ctxHurt(c, u, sp.dmg, { kb: away(u, m, 9, 5) }), 3);
  });
};

// ============================================================ THE ROOM
// k: how far gone it is, from 0 to 1. lit: how much of the light is left. beat: 1 on every heartbeat, and dying away. jolt: the same for every attack
const DREAD = { k: 0, lit: 1, beat: 0, jolt: 0, next: 0, dark: 0, stage: 0, say: 0, maw: -9, who: null, candle: new THREE.Color('#ffa85a'), lamp: new THREE.Color('#b07aff') };
const DREAD_WAS = { sunI: SCAPE.sky.sunI, amb: SCAPE.sky.amb, env: SCAPE.sky.env };
const DREAD_C = { candle: [new THREE.Color('#ffa85a'), new THREE.Color('#ff2408')], lamp: [new THREE.Color('#b07aff'), new THREE.Color('#ff1420')], sun: [new THREE.Color('#b9c4ff'), new THREE.Color('#ff5a48')], fog: [new THREE.Color('#5a3a5c'), new THREE.Color('#260409')], sky: [new THREE.Color('#a98ccc'), new THREE.Color('#e0352c')], eye: [new THREE.Color('#6a5a50'), new THREE.Color('#ff2010')] };
// the moments the light goes out, and how close the thing in the dark is standing when it comes back
const DREAD_OUT = [[.17, 7], [.37, 5], [.55, 3.6], [.7, 2.4]];
const OUT_FOR = .5;
// ---- somebody very tall, who is only ever there after the light has been out
function sleepersIn(g) {
  const o = DREAD.who = new THREE.Group(), black = new THREE.MeshStandardMaterial({ color: '#0a060c', roughness: .7, emissive: '#1c0610', emissiveIntensity: .35, side: THREE.DoubleSide }), eye = gm('#ff3418', 7), add = (geo, mat, to = o) => { const q = new THREE.Mesh(geo, mat); q.castShadow = mat === black; to.add(q); return q; };
  const cloak = new THREE.LatheGeometry([[.62, 0], [.5, .5], [.36, 1.3], [.3, 2], [.34, 2.45], [.2, 2.72], [.1, 2.8]].map(p => new THREE.Vector2(...p)), 30), p = cloak.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + (.16 * Math.sin(a * 9) + .08 * Math.sin(a * 23 + 1)) * (1 - y / 2.9); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * .8); if (y < .05) p.setY(i, .1 + .1 * Math.sin(a * 13)); }
  cloak.computeVertexNormals();
  add(cloak, black);
  for (const s of [-1, 1]) {
    add(curveTube([[s * .3, 2.5, 0], [s * .52, 1.85, .06], [s * .46, 1.1, .16], [s * .42, .72, .3]], .075, .035, 16, 7), black);
    for (let i = 0; i < 4; i++) add(curveTube([[s * .42, .74, .3], [s * (.36 + i * .055), .5, .36], [s * (.35 + i * .06), .24, .33]], .02, .004, 8, 5), black);
  }
  const head = o.userData.head = new THREE.Group();
  head.position.set(0, 2.78, .06);
  o.add(head);
  add(new THREE.SphereGeometry(.2, 20, 16).scale(.88, 1.35, .95).translate(0, .22, 0), black, head);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 4.4 + .94, L = .7 + .5 * ((i * 7) % 5) / 5; add(curveTube([[Math.sin(a) * .12, .42, Math.cos(a) * .12], [Math.sin(a) * .24, .1, Math.cos(a) * .22], [Math.sin(a) * .26, .1 - L, Math.cos(a) * .24]], .02, .003, 10, 4), black, head); }
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(.034, 10, 8), eye, head).position.set(s * .075, .27, .172);
  o.visible = false;
  g.add(o);
}
function calmScape() {
  Object.assign(SCAPE.sky, DREAD_WAS);
  Object.assign(DREAD, { k: 0, lit: 1, beat: 0, jolt: 0, next: 0, dark: 0, stage: 0, say: 0, maw: -9 });
  DREAD.candle.copy(DREAD_C.candle[0]);
  DREAD.lamp.copy(DREAD_C.lamp[0]);
  if (DREAD.who) DREAD.who.visible = false;
  if (SCAPE.g) SCAPE.g.scale.setScalar(1);
}
function stepDread(dt) {
  if (SCAPE.slot < 0 || !SCAPE.g) return;
  const d = [...ents.values()].find(e => e.dream && e.dream.slot === SCAPE.slot), c = scapeAt(SCAPE.slot);
  if (!d) return;
  const D = d.dream, k = DREAD.k = clamp((T - D.t0) / Math.max(1, D.u - D.t0), 0, 1), him = !!(me && me.dream && me.dream.by === me.id), maw = T - DREAD.maw < 2.2;
  // a heart, faster and faster. It may be yours
  DREAD.beat = Math.max(0, DREAD.beat - dt * 3.6);
  DREAD.jolt = Math.max(0, DREAD.jolt - dt * 2.5);
  if (T > DREAD.next) {
    DREAD.next = T + lerp(1.02, .5, k);
    DREAD.beat = 1;
    sfx('heartbeat', null, .55 + .6 * k);
    if (!AURA_CALM && !him) FX.chroma = Math.max(FX.chroma, .12 + .4 * k);
  }
  if (T > DREAD.say) {
    DREAD.say = T + rnd(1.1, 2);
    const a = rnd(6.283), p = v3(c.x + Math.sin(a) * 8, 2.5, c.z + Math.cos(a) * 8);
    sfx(pick(['whisper', 'whisper', 'creak']), p, .8, rnd(.8, 1.15));
    if (Math.random() < .35) sfx('lull', p, .7, lerp(.8, .5, k));   // her song, slowed down until it is wrong
  }
  // the light goes out, and somebody is standing there when it comes back
  const w = DREAD.who, q = DREAD_OUT[DREAD.stage];
  if (q && k > q[0]) {
    DREAD.stage++;
    DREAD.dark = T + OUT_FOR;
    sfx('lightsout', null, 1);
    w.visible = false;
    after(OUT_FOR * .8, () => {
      if (SCAPE.slot < 0 || !me || him) return;
      const f = flatDir(camDir()), a = Math.atan2(f.x, f.z) + (DREAD.stage % 2 ? .42 : -.42);
      for (const turn of [0, -.84, .9, -1.5, 1.6, 3.1]) {   // where there is room for it
        const b = a + turn * (DREAD.stage % 2 ? 1 : -1), p = v3(me.pos.x + Math.sin(b) * q[1], 0, me.pos.z + Math.cos(b) * q[1]);
        if (Math.hypot(p.x - c.x, p.z - c.z) > SCAPE_R - .9 || groundAt(p.x, p.z, 1.5, .3) > .3) continue;
        w.position.set(p.x - c.x, 0, p.z - c.z);
        w.visible = true;
        w.userData.t = T;
        sfx('gasp', p, 1.1);
        break;
      }
    });
  }
  if (w.visible) {
    w.rotation.y = Math.atan2(camera.position.x - c.x - w.position.x, camera.position.z - c.z - w.position.z);
    w.userData.head.rotation.z = .5 * smooth01(T - w.userData.t, .1, 1.1);   // slowly, to one side
    if (T - w.userData.t > 1.5) { w.visible = false; gloom(v3(c.x + w.position.x, 1.6, c.z + w.position.z), 26, 4, { rad: .5 }); }
  }
  const out = T < DREAD.dark, gutter = k > .3 && Math.sin(T * 9) + Math.sin(T * 14.3) > 1.75 - k * .5 ? .7 : 1;
  DREAD.lit = damp(DREAD.lit, out ? .02 : (1 - .25 * k) * gutter, out ? 30 : 9, dt);
  const L = DREAD.lit, red = clamp(k * 1.15 + (maw ? .5 : 0), 0, 1);
  SCAPE.sky.sunI = DREAD_WAS.sunI * L * (1 - .55 * k);
  SCAPE.sky.amb = DREAD_WAS.amb * L * (1 - .3 * k);
  SCAPE.sky.env = DREAD_WAS.env * L * (1 - .5 * k);
  sun.color.lerpColors(DREAD_C.sun[0], DREAD_C.sun[1], red);
  hemi.color.lerpColors(DREAD_C.sky[0], DREAD_C.sky[1], red);
  hemi.groundColor.lerpColors(DREAD_C.fog[0], DREAD_C.fog[1], red);
  scene.fog.color.lerpColors(DREAD_C.fog[0], DREAD_C.fog[1], red).multiplyScalar(.15 + .85 * L);
  DREAD.candle.lerpColors(DREAD_C.candle[0], DREAD_C.candle[1], red);
  DREAD.lamp.lerpColors(DREAD_C.lamp[0], DREAD_C.lamp[1], red);
  SCAPE.flame.emissiveIntensity = 9 * L;
  // the sitters' eyes catch fire, and in the dark they are all there is to see
  SCAPE.art.emissiveIntensity = .16 * L + .5 * k * DREAD.beat * L;
  SCAPE.whites.emissive.lerpColors(DREAD_C.eye[0], DREAD_C.eye[1], out ? 1 : red);
  SCAPE.whites.emissiveIntensity = out ? 5 : .5 + 3.4 * k * (.5 + .5 * DREAD.beat);
  // the walls breathe, and the ceiling comes down a little
  const br = AURA_CALM ? 0 : .016 * k * Math.sin((T - D.t0) * lerp(2, 5, k)) + .006 * DREAD.beat * k;
  SCAPE.g.scale.set(1 + br, 1 - .07 * k + br, 1 + br);
  // and something runs down from the ceiling
  if (Math.random() < dt * (4 + 34 * k)) { const a = rnd(6.283), r = SCAPE_R * (Math.random() < .6 ? .97 : Math.sqrt(Math.random()) * .9); P(c.x + Math.sin(a) * r, SCAPE_H - .7, c.z + Math.cos(a) * r, 0, -rnd(.5, 2), 0, rnd(1.2, 2), .07, .12, 14, [.22, .004, .01], .95, { add: 0, grav: 4, str: .06 }); }
  if (Math.random() < dt * 14 * k) { const a = rnd(6.283), r = rnd(3, 10); P(c.x + Math.sin(a) * r, .1, c.z + Math.cos(a) * r, rnd(-.3, .3), .25, rnd(-.3, .3), 2.4, .6, 1.7, 2, [.03, .004, .008], .5, { add: 0, fin: .35 }); }
}
EACH_FRAME.push(dt => { stepTerror(); stepDread(dt); });
ON_CLEAR.push(calmScape);
addLayers({
  heartbeat: [['o', .13, 'sine', 74, 38, 0, 1.3], ['n', .05, 'lowpass', 260, 90, 1, .6], ['o', .16, 'sine', 62, 32, 0, 1, .19], ['n', .05, 'lowpass', 200, 80, 1, .4, .19]],
  whisper: [0, .13, .22, .38, .47, .66, .8].map((a, i) => ['n', .12, 'bandpass', 2300 + (i * 733) % 2100, 1700 + (i * 411) % 1600, 4, .55, a]),
  creak: [['o', .9, 'sawtooth', 68, 113, 0, .16], ['n', .9, 'bandpass', 330, 900, 14, .9], ['n', .3, 'bandpass', 700, 420, 18, .7, .7]],
  lightsout: [['n', .06, 'highpass', 3200, 1500, .8, .8], ['o', 1.1, 'sine', 88, 27, 0, 1.2], ['n', .9, 'lowpass', 500, 70, 1, .9]],
  gasp: [['n', .5, 'bandpass', 900, 3900, 2.2, 1], ['o', .5, 'sawtooth', 311, 330, 0, .1], ['o', .5, 'sawtooth', 329, 349, 0, .1]],
  knuckles: [0, .07, .15, .21].map(a => ['n', .03, 'bandpass', 900, 500, 5, 1, a]).concat([['n', .4, 'bandpass', 420, 1300, 6, .5, .1]]),
  shriek: [['o', 1.3, 'sawtooth', 880, 1390, 0, .26], ['o', 1.3, 'sawtooth', 934, 1310, 0, .26], ['o', 1.3, 'square', 1245, 1760, 0, .07], ['n', 1.3, 'bandpass', 1800, 4200, 2, .9], ['o', 1.2, 'sawtooth', 58, 41, 0, .5]],
  clapboom: [['n', .1, 'highpass', 1800, 900, .7, 1.1], ['o', .55, 'sine', 110, 30, 0, 1.2], ['o', .5, 'sine', 660, 330, 0, .2], ['n', .35, 'lowpass', 800, 150, 1, .9]]
}, { heartbeat: -12, whisper: -21, creak: -20, lightsout: -12, gasp: -15, knuckles: -16, shriek: -11, clapboom: -9.5 });
