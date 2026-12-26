// ============================================================ THE MAESTRO UP CLOSE: a whip made of sheet music, and a pair of drumsticks
// His instrument is put away while he has either of them out. e.tool: 'whip', 'sticks', or '' for the instrument. It follows the last main attack he used
for (const k of ['stanzawhip', 'drumsticks']) BLOWS.add(k);
REACH.push('stanzawhip', 'drumsticks');
const NOTE_HEX = ['#35e6ff', '#ff73e6', '#ffd94d', '#8cff80'];
const TOOL_OF = { stanzawhip: 'whip', drumsticks: 'sticks' };
const CHORD = [1, 1.25, 1.5, 2];   // the notes the whip writes, one for each crack

// ---- where a combo has got to. A pause starts it over
function comboStep(e, key, most, gap) {
  const q = e[key] && T - e[key].t < gap ? e[key] : { n: -1 };
  e[key] = { n: (q.n + 1) % most, t: T };
  return e[key].n;
}

// ============================================================ THE STANZA WHIP
const WHIP_SEG = 26, WHIP_LINES = 5;
const staveMat = () => lkMat('msStave', () => new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe9b0').multiplyScalar(1.05), side: THREE.DoubleSide }));
const wnote = () => lkGeo('msNote', () => mergeGeometries([new THREE.SphereGeometry(.17, 14, 10).scale(1.25, .85, .7).rotateZ(.35), new THREE.CylinderGeometry(.034, .034, .72, 8).translate(.17, .36, 0), new THREE.CylinderGeometry(.034, .034, .34, 8).rotateZ(.9).translate(.29, .62, 0)].map(q => q.toNonIndexed())));
const wnoteMat = i => lkMat('msNoteM' + i, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(...NOTE_COLS[i]).multiplyScalar(1.15) }));
// five lines side by side, as flat ribbons. The points are filled in every frame
function staveGeo() {
  const g = new THREE.BufferGeometry(), ix = [];
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(WHIP_LINES * (WHIP_SEG + 1) * 6), 3));
  for (let l = 0; l < WHIP_LINES; l++) for (let i = 0; i < WHIP_SEG; i++) { const a = (l * (WHIP_SEG + 1) + i) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setIndex(ix);
  g.own = true;
  return g;
}
// n: 0 to 3, which crack this is. L: how far it reaches
function crackWhip(e, dir, n, L) {
  const big = n === 3, D = big ? .46 : .34, g = new THREE.Group(), geo = staveGeo(), rib = new THREE.Mesh(geo, staveMat()), side = v3(-dir.z, 0, dir.x).normalize(), up = side.clone().cross(dir).normalize(), sw = big ? 0 : n % 2 ? -1 : 1, P0 = geo.attributes.position, notes = [];
  rib.frustumCulled = false;
  g.add(rib);
  for (let i = 0; i <= n; i++) { const o = new THREE.Mesh(wnote(), wnoteMat(i)); notes.push(o); g.add(o); }
  const at = (s, k, out) => {   // a point on the whip: s from the hand to the tip
    const reach = lerp(.25, 1, out), curl = 1 - out, bend = Math.sin(s * Math.PI) * (.75 + curl * 1.7), wave = Math.sin(s * 9 - k * 16) * .16 * s * (1 - k);
    return v3().copy(from).addScaledVector(dir, L * reach * s).addScaledVector(side, sw * bend + wave).addScaledVector(up, (big ? bend * 1.25 : bend * .3) + wave - .25 * s * (1 - out));
  };
  const from = v3(), q = v3(), t = v3(), w = v3();
  addLive(g, D, k => {
    g.visible = !e.dead;
    if (seeFp(e)) from.copy(camera.position).addScaledVector(camDir(), .75).addScaledVector(side, .3).addScaledVector(up, -.26);
    else from.set(e.pos.x, e.pos.y + 1.3, e.pos.z).addScaledVector(side, .3).addScaledVector(dir, .55);
    const out = easeOut(clamp(k / .36, 0, 1)), fade = 1 - smooth01(k, .62, 1), gap = (big ? .15 : .1) * (.35 + .65 * out) * fade, thick = (big ? .016 : .012) * fade;
    for (let i = 0; i <= WHIP_SEG; i++) {
      const s = i / WHIP_SEG;
      q.copy(at(s, k, out));
      t.copy(at(Math.min(1, s + .02), k, out)).sub(at(Math.max(0, s - .02), k, out)).normalize();
      w.copy(up).addScaledVector(t, -up.dot(t)).normalize();   // across the lines
      const open = Math.min(1, s * 5) * (1 - .3 * s);          // drawn together at the hand, and narrower at the tip
      for (let l = 0; l < WHIP_LINES; l++) {
        const y = (l - 2) * gap * open, a = (l * (WHIP_SEG + 1) + i) * 2;
        P0.setXYZ(a, q.x + w.x * (y - thick), q.y + w.y * (y - thick), q.z + w.z * (y - thick));
        P0.setXYZ(a + 1, q.x + w.x * (y + thick), q.y + w.y * (y + thick), q.z + w.z * (y + thick));
      }
    }
    P0.needsUpdate = true;
    notes.forEach((o, i) => {
      const s = .42 + i * .17, pop = big ? 1 + .7 * Math.sin(clamp((k - .3) / .4, 0, 1) * Math.PI) : i === n ? 1 + .8 * (1 - out) : 1;
      o.position.copy(at(s, k, out)).addScaledVector(up, ((i * 2) % 5 - 2) * gap * .6);
      o.quaternion.copy(camera.quaternion);
      o.scale.setScalar((big ? .8 : .62) * pop * fade * Math.min(1, out * 2) + .001);
    });
  });
}
KIND.stanzawhip = (c, o, dir) => {
  const { sp, e } = c, n = comboStep(e, 'whipN', 4, 1.5), big = n === 3, L = sp.range * (1 + .03 * (c.rk - 1));
  e.tool = 'whip';
  setAct(e, 'whip', big ? .5 : .36, n);
  sfx('swish', e.pos, big ? .9 : .6, big ? .7 : 1.25);
  crackWhip(e, dir, n, L);
  lunge(c, dir, big ? 2.4 : 1);
  after(.1, () => {
    if (e.dead) return;
    const tip = midUp(e, 1.25).addScaledVector(dir, L * .85);
    for (let i = 0; i <= n; i++) after(big ? 0 : i * .035, () => sfx('note', e.pos, (big ? .9 : .75) - (n - i) * .12, CHORD[i]));   // every note so far, and the new one loudest
    if (!big) { musicBit(tip, 1.2); return; }
    sfx('chord', e.pos, 1.2, 1);
    for (let i = 0; i < 3; i++) after(i * .05, () => soundRing(midUp(e, 1.25).addScaledVector(dir, 1.5 + i * 2.1), dir, .9 + i * .55, i % 2 ? EL.music.c2 : EL.music.c, .4));
    for (let i = 0; i < 6; i++) musicBit(v3(tip.x + rnd(-1, 1), tip.y + rnd(-.4, .6), tip.z + rnd(-1, 1)), 1.6);
    flash(tip, EL.music.c2, 40, .3, 9);
  });
  strike(c, dir, { delay: .1, dmg: sp.dmg * (big ? sp.chord : 1), ang: big ? .8 : sp.ang, kb: big ? 9 : sp.kb, up: big ? 4 : .6, size: big ? 1.2 : .5, shake: big ? .34 : .12, loud: big ? 1 : .5 });
};
BOT_USE.stanzawhip = (e, t, s, dist) => dist < s.range;

// ============================================================ THE DRUMSTICKS
KIND.drumsticks = (c, o, dir) => {
  const { sp, e } = c, n = comboStep(e, 'stickN', 5, .9), both = n === 4;
  e.tool = 'sticks';
  setAct(e, both ? 'flam' : 'stick', both ? .36 : .23, n % 2);
  sfx('swish', e.pos, both ? .7 : .4, both ? .9 : 1.7);
  lunge(c, dir, both ? 3.4 : 1.8);
  after(.06, () => {
    if (e.dead) return;
    const at = v3(e.pos.x, e.pos.y + 1.15, e.pos.z).addScaledVector(dir, .35), a = seen(e);
    if (both) for (const d of [-1, 1]) sweep(at.clone(), dir, sp.range * .62, Math.PI / 2 + d * .4, d, .24, EL.music.c2, .9 * a);
    else sweep(at, dir, sp.range * .55, (n % 2 ? 1 : -1) * .55, n % 2 ? 1 : -1, .16, NOTE_HEX[n], .75 * a);
  });
  strike(c, dir, { delay: both ? .09 : .06, dmg: sp.dmg * (both ? sp.rim : 1), kb: both ? 5 : sp.kb, size: both ? 1 : .5, shake: both ? .28 : .09, sound: 'tock', pitch: both ? .7 : 1 + (n % 2) * .25, loud: both ? 1.3 : .8, then: any => {
    if (!any) return;
    sfx('knock', e.pos, both ? .8 : .35, both ? 1 : 1.7);
    if (both) { sfx('bass', e.pos, .7, 1.4); soundRing(midUp(e, 1.2).addScaledVector(dir, 1.6), dir, 1, EL.music.c, .35); }
  } });
};

BOT_USE.drumsticks = (e, t, s, dist) => dist < s.range;
CAST_FX.resonance = (f => (c, ...a) => { c.e.tool = ''; f(c, ...a); })(CAST_FX.resonance);

// ============================================================ THE PROPS. The business end is toward -y, as gripTool wants it
const stickWood = () => lkMat('msStick', () => new THREE.MeshStandardMaterial({ color: '#e8c48e', roughness: .45 }));
const wrapM = () => lkMat('msWrap', () => new THREE.MeshStandardMaterial({ color: '#1d1a26', roughness: .6 }));
function drumstick(i) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(lkGeo('msSt', () => lathe([[0, -.6], [.018, -.594], [.026, -.575], [.024, -.55], [.013, -.53], [.017, -.42], [.022, -.2], [.022, .13], [.016, .145], [0, .148]].reverse(), 16)), stickWood()),
    new THREE.Mesh(lkGeo('msWr', () => new THREE.CylinderGeometry(.0245, .0245, .16, 14).translate(0, .03, 0)), wrapM()),
    new THREE.Mesh(lkGeo('msBd', () => mergeGeometries([-.12, -.15].map(y => new THREE.TorusGeometry(.023, .004, 6, 18).rotateX(Math.PI / 2).translate(0, y, 0)))), neon(i)));
  return g;
}
// a brass-capped handle, and the stave coiled up under the hand until it is cracked
function whipHandle() {
  const g = new THREE.Group(), coil = new THREE.Group();
  g.add(new THREE.Mesh(lkGeo('msHd', () => new THREE.CylinderGeometry(.021, .026, .36, 14)), wrapM()), new THREE.Mesh(lkGeo('msHb', () => mergeGeometries([new THREE.SphereGeometry(.034, 14, 10).translate(0, .19, 0), new THREE.TorusGeometry(.025, .007, 7, 20).rotateX(Math.PI / 2).translate(0, -.17, 0)].map(q => q.toNonIndexed()))), goldM()));
  coil.add(new THREE.Mesh(lkGeo('msCo', () => mergeGeometries([0, 1, 2, 3, 4].map(i => new THREE.TorusGeometry(.09 + i * .021, .006, 5, 40)))), staveMat()));
  [[.5, 0], [2.6, 1], [4.4, 2]].forEach(([a, i]) => { const o = new THREE.Mesh(wnote(), wnoteMat(i)); o.position.set(Math.cos(a) * .145, Math.sin(a) * .145, .01); o.rotation.z = Math.PI; o.scale.setScalar(.17); coil.add(o); });
  coil.position.set(0, -.31, 0);
  coil.scale.setScalar(.78);
  g.add(coil);
  g.userData.coil = coil;
  return g;
}
function showTool(m, tool) {
  if ((m.tool || '') === tool) return;
  m.tool = tool;
  if (tool && !m.props) {
    m.props = { whip: [whipHandle()], sticks: [drumstick(0), drumstick(1)] };
    m.props.whip.forEach(o => m.arms[0].H.add(o));
    m.props.sticks.forEach((o, i) => m.arms[i].H.add(o));
    for (const L of [m.props.whip, m.props.sticks]) for (const o of L) o.traverse(q => { if (q.isMesh) { q.castShadow = !FPV.m || m !== FPV.m; q.frustumCulled = false; } });
  }
  m.staff.visible = !tool;
  if (m.props) for (const k in m.props) for (const o of m.props[k]) o.visible = k === tool;
  m.arms[0].H.userData.tool = tool ? m.props[tool][0] : null;
  m.arms[1].H.userData.tool = tool === 'sticks' ? m.props.sticks[1] : null;
  if (!tool) { armsPlain(m.arms); for (const a of m.arms) a.H.quaternion.identity(); }
}
// how far through a blow each hand is: up and back, then through
const beat = k => k < .2 ? -k * 2.2 : k < .5 ? lerp(-.44, 1, easeOut((k - .2) / .3)) : 1 - smooth01(k, .55, 1);
function maestroPose(m, pitch) {
  const A = m.A, c = act(A), k = c.k, M = { body: m.body, chest: m.chest, arms: m.arms, staff: m.staff }, y = m.body.position.y, aim = [0, Math.sin(pitch), Math.cos(pitch)], w = Math.sin(A.ph) * Math.min(1, A.mv) * .08;
  let R = [-.3, 1.12 + y, .36 + w], L = [.3, 1.1 + y, .34 - w], pr = [.15, .8, .6], pl = [-.15, .8, .6], cy = 0;
  if (m.tool === 'whip') {
    L = [.36, .92 + y, .12 - w];
    pr = [.1, .3, .95];
    if (c.n === 'whip') { const v = beat(k), f = Math.max(0, v), back = Math.max(0, -v * 2.2), s = c.i === 3 ? 0 : c.i % 2 ? 1 : -1; R = blend3(blend3(R, [-.42, 1.85 + y, -.18], back), [s * .12 - .12, 1.4 + y + aim[1] * .4, .68], f); pr = blend3(blend3(pr, [-.1, .8, -.6], back), [0, aim[1], 1], f); cy = f * .5 - back * .5; }
  } else {
    for (const i of [0, 1]) {
      if (c.n !== 'flam' && !(c.n === 'stick' && c.i === i)) continue;
      const v = beat(k), f = Math.max(0, v), back = Math.max(0, -v * 2.2), s = i ? 1 : -1, H = blend3(blend3(i ? L : R, [s * .4, 1.72 + y, .05], back), [s * .02, 1.22 + y + aim[1] * .4, .62], f), p = blend3(blend3(i ? pl : pr, [s * .3, .9, -.5], back), [-s * .35, -.15 + aim[1], .95], f);
      if (i) { L = H; pl = p; } else { R = H; pr = p; }
      if (c.n === 'stick') cy = -s * f * .4;
    }
  }
  m.chest.rotation.y = cy;
  m.head.rotation.y = -cy * .8;
  placeHands(M, R, L, null);
  _gh.copy(m.body.quaternion).multiply(m.chest.quaternion);
  gripTool(m.arms[0], -1, _gh, pr);
  gripTool(m.arms[1], 1, _gh, pl);
  if (m.props) m.props.whip[0].userData.coil.visible = c.n !== 'whip';
}
// the same, through his own eyes
function maestroView(m, A, wide, bx, by) {
  const c = act(A), k = c.k;
  let R = [-.33 * wide + bx, -.36 + by, .64], L = [.33 * wide + bx, -.36 + by, .64], pr = [.12, .85, .5], pl = [-.12, .85, .5];
  if (m.tool === 'whip') {
    L = [.4 * wide + bx, -.62 + by, .55];
    R[1] += .06;
    pr = [.14, 1, .3];
    if (c.n === 'whip') { const v = beat(k), f = Math.max(0, v), back = Math.max(0, -v * 2.2), s = c.i === 3 ? 0 : c.i % 2 ? 1 : -1; R = blend3(blend3(R, [-.42 * wide, -.06, .5], back), [(-.22 + s * .1) * wide, -.24, .92], f); pr = blend3(blend3(pr, [-.1, 1, -.4], back), [0, .1, 1], f); }
    m.props.whip[0].userData.coil.visible = c.n !== 'whip';
  } else for (const i of [0, 1]) {
    if (c.n !== 'flam' && !(c.n === 'stick' && c.i === i)) continue;
    const v = beat(k), f = Math.max(0, v), back = Math.max(0, -v * 2.2), s = i ? 1 : -1, H = blend3(blend3(i ? L : R, [s * .4 * wide, -.12, .56], back), [s * .1 * wide, -.24, .9], f), p = blend3(blend3(i ? pl : pr, [s * .25, 1, -.2], back), [-s * .5, .12, .9], f);
    if (i) { L = H; pl = p; } else { R = H; pr = p; }
  }
  fpReach(m.arms[0], -1, -.37 * wide, -.58, .05, ...R);
  fpReach(m.arms[1], 1, .37 * wide, -.58, .05, ...L);
  gripTool(m.arms[0], -1, null, pr);
  gripTool(m.arms[1], 1, null, pl);
  FPV.sign = null;
}
HELD.music = m => {
  const step = m.update.bind(m);
  m.update = (dt, v, yaw, pitch, g, st) => {
    step(dt, v, yaw, pitch, g, st);
    if (m.tool && !(st && st.emo)) maestroPose(m, pitch || 0);
  };
};
// which one he has out. Before his first attack it is whichever main spell is on the first key
EACH_FRAME.push(() => {
  for (const e of ents.values()) {
    if (e.school !== 'music' || !e.model || !e.model.arms) continue;
    const S = e.build && e.build.slots, tool = e.tool ?? (S && TOOL_OF[S.pri] || '');
    showTool(e.model, tool);
    if (e === me && FPV.m && FPV.key.endsWith('music')) showTool(FPV.m, tool);
  }
});
