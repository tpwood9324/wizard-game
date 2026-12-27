// ============================================================ THE ORIGAMIST: it was a flat sheet a moment ago
TRAIL.paper = (x, y, z, v, big) => {
  P(x, y, z, rnd(-.3, .3), rnd(-.3, .3), rnd(-.3, .3), rnd(.2, .45), .055 * big, .01, 14, Math.random() < .7 ? EL.paper.l : EL.paper.l2, .9, { hdr: 1.9 });
};
IMPACT.paper = (p, s) => {
  burst(p, 14 * s, { spd: [3, 11 * s], life: [.14, .36], s0: .05, s1: .01, tile: 1, c: [1, .95, .82], c2: EL.paper.l2, hdr: 4, str: .13, drag: 3 });
  burst(p, 5 * s, { spd: [.5, 2.4 * s], life: [.4, .9], s0: .25 * s, s1: .7 * s, tile: 2, c: [1, .92, .78], a: .3, add: .25, drag: 2 });
  if (s > .5) scraps(p, 6 * s, { spd: 4 * Math.min(1.6, s), dur: 1.3 });
};
DECALS.paper = g => {
  g.strokeStyle = 'rgba(60,34,20,.55)';
  g.lineWidth = 2.5;
  for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * .7854); g.beginPath(); g.moveTo(0, 0); g.lineTo(96, 0); g.moveTo(96, 0); g.lineTo(62, 36); g.moveTo(96, 0); g.lineTo(62, -36); g.stroke(); g.restore(); }
  g.fillStyle = 'rgba(250,238,208,.75)';
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 24 + i * 3.4; g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(i); g.fillStyle = ['rgba(250,238,208,.8)', 'rgba(226,58,46,.8)', 'rgba(39,64,127,.8)'][i % 3]; g.fillRect(-4, -3, 8, 6); g.restore(); }
};
// a sheet that hangs in the air for a moment, for anything that has to begin somewhere
const facingOf = e => v3(Math.sin(e.yaw) * Math.cos(e.pitch || 0), Math.sin(e.pitch || 0), Math.cos(e.yaw) * Math.cos(e.pitch || 0));
// frees whatever a folded thing was made of. addLive does the rest
const foldedLive = (o, D, f, end) => addLive(o, D, f, end);

// ---- the next star, crane or plane folds over the free hand while the last one is on its way, so there is always one ready to throw
// spell: [the net, how big, whether it turns its nose forward once it is folded]
const IN_HAND = { paperstar: [starNet, .13, false], papercranes: [craneNet, .17, true], paperdarts: [planeNet, .14, true] };
const _hA = v3(), _hFace = new THREE.Quaternion().setFromEuler(new THREE.Euler(.25, Math.PI, 0)), _hQ = new THREE.Quaternion();
function nextSheet(e) {
  const h = e.sheet, print = ['vermilion', 'indigo', 'gold', 'jade', 'plum'][h.n++ % 5];
  h.t = T;
  h.mat = paperMat((h.id === 'paperdarts' ? '' : h.id === 'papercranes' ? '=' : '~') + print);   // cranes are seen from both sides
  h.f.o.material = h.mat;
  h.f.set(0);
}
// which one is in the hand: the last main spell thrown, for as long as it is on a key. Before the first throw, the one on the first key that has one.
// Only your own machine knows what is on your keys, so everybody else goes by what they saw you throw
function handSpell(e) {
  const slots = e.build && e.build.slots;
  if (!slots) return e.threw || 'paperstar';
  if (e.threw && (!e.local || Object.values(slots).includes(e.threw))) return e.threw;
  return Object.values(slots).find(id => IN_HAND[id]) || '';
}
function takeSheet(e, id) {
  if (e.sheet) { e.sheet.f.o.removeFromParent(); e.sheet.f.g.dispose(); }
  e.sheet = { id, f: new Folded(IN_HAND[id][0](), paperMat('~vermilion'), 2), n: Math.abs(e.id) % 5, t: T };
  nextSheet(e);
}
function stepSheet(e, dt) {
  const id = e.school === 'paper' ? handSpell(e) : '';
  if (!e.model || !id) { if (e.sheet) e.sheet.f.o.visible = false; return; }
  if (!e.sheet || e.sheet.id !== id) takeSheet(e, id);
  const h = e.sheet, o = h.f.o, fp = seeFp(e), m = fp ? FPV.m : e.model, A = e.model.A, busy = A.cast > .05 && A.castK !== 'pri';
  if (o.parent !== m.root) { m.root.add(o); o.castShadow = o.receiveShadow = !fp; }
  o.visible = !e.dead && !busy && !e.emo && !has(e, 'flat') && !has(e, 'glide') && !has(e, 'hidden');
  if (!o.visible) return;
  const [, size, nose] = IN_HAND[id], s = T - h.t, k = clamp((s - .04) / (SPELLS[id].cd * .8), 0, 1);
  h.f.step(k, dt);
  const E = m.arms[1].E;
  E.updateWorldMatrix(true, false);
  m.root.worldToLocal(_hA.set(0, -.36, 0).applyMatrix4(E.matrixWorld));
  o.position.set(_hA.x + (fp ? -.1 : .26), _hA.y + (fp ? .37 : .34) + Math.sin(T * 2.2) * .012, _hA.z + (fp ? .1 : .12));   // in first person it folds above the spell bar
  o.quaternion.copy(_hFace);
  if (nose) o.quaternion.slerp(_fold90, ss(k, .7, 1) * (fp ? .55 : 1));   // from behind, a level one is only an edge, so yours stays tipped toward you
  else o.quaternion.multiply(_hQ.setFromAxisAngle(_hA.set(0, 0, 1), T * 1.2 * k));
  o.scale.setScalar(size * (fp ? 1 : 1.35) * Math.min(1, s * 14) + .0001);
}
EACH_FRAME.push(dt => { for (const e of ents.values()) stepSheet(e, dt); });
// what leaves the hand is the one that was folded there. All the shots of one throw share its paper
function thrown(f, id, by) {
  if (!by || DRY.on || !IN_HAND[id]) return false;   // only the main spells are folded in the hand
  by.threw = id;
  if (!by.sheet) return false;
  if (by.sheet.id !== id) takeSheet(by, id);   // another main spell than last time: the hand changes over with this very throw
  const h = by.sheet;
  if (h.sent !== T) { h.sent = T; h.last = h.mat; nextSheet(by); }
  f.o.material = h.last;
  f.set(1);
  return true;
}

// ---- Folded Greatblade: folds over the shoulder, then one long cut
// in first person the whole sword stands up in front of you, handle and all, and then goes from right to left across the screen.
// It is drawn small and close, which looks the same as big and far away but keeps it out of walls. up: 0 to 1 while it folds. q: through the cut. out: as it goes
function bladeInView(arm, up, q, out, grow) {
  const cut = 1 - Math.pow(1 - q, 2), wide = clamp(camera.aspect / 1.6, .5, 1.15);
  const x = lerp(lerp(.3, .46, up), -.42, cut) * wide, y = lerp(-.46, -.5, cut), lean = lerp(lerp(-.12, -.5, ss(up, .6, 1)), 1.75, cut) + out * .2;
  arm.position.set(x, y, -1.5).applyMatrix4(camera.matrixWorld);
  arm.quaternion.copy(camera.quaternion).multiply(_hQ.setFromEuler(_bladeE.set(-.45 * Math.sin(cut * Math.PI), .3 * (1 - cut), lean, 'ZYX')));
  arm.scale.setScalar(.52 * grow + .0001);
}
const _bladeE = new THREE.Euler();
KIND.greatblade = c => {
  const { sp, e } = c, wind = .4, cut = .2, rest = .34, D = wind + cut + rest, f = new Folded(swordNet(), paperMat('~indigo'), 1.4), arm = new THREE.Group(), hold = new THREE.Group(), R = sp.range * (1 + .04 * (c.rk - 1));
  f.o.rotation.x = Math.PI / 2;   // the point goes forward, and the flat of it lies level
  hold.add(f.o);
  arm.add(hold);
  arm.scale.setScalar(R / 2.95);
  arm.rotation.order = 'YXZ';
  let done = false, swept = false;
  const mine = seeFp(e);
  if (mine) f.o.rotation.x = 0;   // it stands up, with the flat of it toward you
  sfx('foldup', e.pos, 1.3, .8);
  foldedLive(arm, D, (k, dt) => {
    const s = k * D, w = clamp(s / wind, 0, 1), q = clamp((s - wind) / cut, 0, 1), out = clamp((s - wind - cut) / rest, 0, 1), up = easeOut(w);
    f.step(s / (wind * (mine ? .6 : .92)), dt);
    arm.visible = !e.dead;
    if (mine) bladeInView(arm, w, q, out, Math.min(1, s * 9) * (1 - out * out));
    else {
      arm.position.set(e.pos.x, e.pos.y + 1.15, e.pos.z);
      // up and back over the right shoulder, then right to left, dropping as it goes
      arm.rotation.y = e.yaw + lerp(lerp(-.3, -1.75, up), 1.6, 1 - Math.pow(1 - q, 2)) + out * .25;
      arm.rotation.x = lerp(lerp(-1.3, -.72, up), .06, ss(q, 0, .5));
      hold.rotation.z = lerp(-1.1, 0, ss(q, 0, .25));
      hold.position.z = .35;
      arm.scale.setScalar(R / 2.95 * Math.min(1, s * 9) * (1 - out * out));
    }
    if (q > 0 && !swept) {
      swept = true;
      const d = flatDir(facingOf(e)), at = v3(e.pos.x, e.pos.y + 1.1, e.pos.z);
      sfx('bigcut', e.pos, 1.5);
      sweep(at, d, R * .92, .12, -1, .3, EL.paper.c, 1.2);
      sweep(at, d, R * .7, .12, -1, .26, EL.paper.c2, .8);
    }
    if (q > .02 && q < 1) { f.o.updateWorldMatrix(true, false); for (let i = 0; i < 3; i++) { _a.set(rnd(-.1, .3), rnd(.8, 2.5), 0).applyMatrix4(f.o.matrixWorld); P(_a.x, _a.y, _a.z, 0, 0, 0, .3, .12, .02, 14, i ? EL.paper.l : EL.paper.l2, 1, { hdr: 2.6 }); } }
    if (q > .45 && !done && dt) {
      done = true;
      const d = flatDir(facingOf(e)), o = v3(e.pos.x, e.pos.y + 1.3, e.pos.z);
      shakeAt(e.pos, .35);
      for (const x of [-.8, 0, .8]) { const z = d.clone().applyAxisAngle(UPV, x), g = v3(e.pos.x + z.x * R * .8, e.pos.y, e.pos.z + z.z * R * .8); decal(g, .9, 'paper', 6); }
      if (e.dead) return;
      for (const u of foes(e.team)) {
        const p = midOf(u), v = p.clone().sub(o), L = Math.hypot(v.x, v.z);
        if (L > R + (u.r || PR) || Math.abs(v.y) > 2.6) continue;
        if (L > 1.4 && (v.x * d.x + v.z * d.z) / L < Math.cos(sp.ang)) continue;
        if (!exposed(o, u, p)) continue;
        fxImpact('paper', p, 1.3, true);
        ctxHurt(c, u, sp.dmg, { kb: away(u, e.pos, sp.kb, 5) });
      }
    }
  }, () => scraps(v3(e.pos.x + Math.sin(e.yaw) * 2, e.pos.y + 1.1, e.pos.z + Math.cos(e.yaw) * 2), 12, { print: 'indigo', spd: 3 }));
};

// ---- Spear Volley: a fan of them behind you, then one at a time
KIND.spears = c => {
  const { sp, e } = c, n = sp.n;
  sfx('foldup', e.pos, 1.2, 1.25);
  for (let i = 0; i < n; i++) {
    const f = new Folded(spearNet(), paperMat(i % 2 ? 'vermilion' : 'indigo'), 2), g = heldNose(f, .95), at = sp.wind + i * sp.gap, a = (i - (n - 1) / 2) * .42, late = i * .03;
    const mine = seeFp(e);   // in first person they fan out in front, where you can watch them fold
    const inView = out => { const d = facingOf(e), P1 = Math.sin(e.pitch || 0), x = Math.sin(a) * 1.7, y = Math.cos(a) * .85 - .1; return out.set(e.pos.x + d.x * 2.1 + Math.cos(e.yaw) * x - P1 * Math.sin(e.yaw) * y, e.pos.y + 1.5 + d.y * 2.1 + Math.cos(e.pitch || 0) * y, e.pos.z + d.z * 2.1 - Math.sin(e.yaw) * x - P1 * Math.cos(e.yaw) * y); };
    const place = out => { if (mine) return inView(out); const sx = Math.cos(e.yaw), sz = -Math.sin(e.yaw); return out.set(e.pos.x - Math.sin(e.yaw) * .7 + sx * Math.sin(a) * 1.7, e.pos.y + 1.15 + Math.cos(a) * 1.35, e.pos.z - Math.cos(e.yaw) * .7 + sz * Math.sin(a) * 1.7); };
    foldedLive(g, at, (k, dt) => {
      const s = k * at, d = facingOf(e);
      f.step((s - late) / (sp.wind * .8), dt);
      place(g.position);
      g.position.addScaledVector(d, -.5 * ss(s, at - .12, at));
      _a.copy(g.position).addScaledVector(d, 9).lerp(_b.set(g.position.x + Math.sin(e.yaw) * .5, g.position.y + 9, g.position.z + Math.cos(e.yaw) * .5), 1 - ss(s, .1, sp.wind * .9));
      g.lookAt(_a);
      g.scale.setScalar(.95 * Math.min(1, s * 8));
      g.visible = !e.dead;
    });
    after(at, () => {
      if (e.dead || has(e, 'stun') || changed(e) || has(e, 'freeze')) return;
      const d = facingOf(e), p = place(v3()), eyeAt = v3(e.pos.x, e.pos.y + 1.45, e.pos.z), far = eyeAt.clone().addScaledVector(d, 60), hit = eyeAt.clone().lerp(far, ray(eyeAt, far, .05));
      let near = hit.distanceTo(eyeAt);
      for (const u of foes(e.team)) if (segUnit(eyeAt, hit, u, .3) >= 0) near = Math.min(near, midOf(u).distanceTo(eyeAt));
      const aim = eyeAt.clone().addScaledVector(d, Math.max(5, near));
      if (near < 3.2) p.copy(eyeAt);   // somebody closer than the fan is still hit
      if (ray(eyeAt, p, .05) < 1) p.copy(eyeAt);
      addShot(c, p, aim.sub(p).normalize().multiplyScalar(sp.speed), i);
      shots[shots.length - 1].m.userData.beat = 0;
      const Fd = shots[shots.length - 1].m.userData.q.children[0].userData.f; Fd.set(1);   // it finished folding before it left
      sfx('spearoff', p, .9, .9 + i * .07);
      fxMuzzle('paper', p, d, 1);
    });
  }
};

// ---- Paper Mallet: the head is a crate, the handle is a pleated strip
BURST_IN.papermallet = (c, t, r, D) => {
  const yaw = Math.atan2(c.e.pos.x - t.x, c.e.pos.z - t.z) || 0, head = new Folded(boxNet(.5, 1.15, [0, .8]), paperMat('~vermilion'), 1.6), shaftF = new Folded(bladeNet(.09, 2.3, 0, { n: 3 }), paperMat('cream'), 1.2), g = new THREE.Group(), piv = new THREE.Group(), S = r * .82, stay = .75, whole = D + stay;
  head.o.rotation.x = -Math.PI / 2;   // the crate stands on its end, so that a square face comes down flat
  shaftF.o.rotation.set(-Math.PI / 2, 0, 0);
  shaftF.o.position.set(0, .56, 2.7);
  shaftF.o.scale.set(1.5, 1, 1.5);
  piv.add(head.o, shaftF.o);
  piv.position.set(0, 0, -2.6);
  const turn = new THREE.Group();
  turn.add(piv);
  turn.position.z = 2.6;
  g.add(turn);
  g.position.copy(t);
  g.rotation.y = yaw;
  g.scale.setScalar(S);
  sfx('foldup', t, 1.4, .7);
  foldedLive(g, whole, (k, dt) => {
    const s = k * whole, up = easeOut(clamp(s / (D * .62), 0, 1)), dn = Math.pow(clamp((s - D * .74) / (D * .26), 0, 1), 2.4), out = clamp((s - whole + .3) / .3, 0, 1), hop = s > D ? Math.max(0, 1 - (s - D) * 5) * Math.abs(Math.sin((s - D) * 26)) * .07 : 0;
    head.step(s / (D * .66), dt);
    shaftF.step(s / (D * .55), dt);
    turn.rotation.x = (lerp(.3, .92, up) * (1 - dn) + hop);   // it swings over from the far end of its handle
    turn.position.y = lerp(1.6, .4, up) * (1 - dn);
    g.scale.setScalar(S * Math.min(1, .2 + s * 5) * (1 - out));
  });
};
BURST_OUT.papermallet = (c, t, r) => {
  sfx('boom', t, 1.1, 1.15);
  shakeAt(t, .9, 40);
  shock(t, r * 1.35, EL.paper.c, .45);
  shock(t, r, EL.paper.c2, .35);
  decal(t, r, 'earth', 11);
  debris(t, 9, 7, .18, '#8a7a64');
  scraps(v3(t.x, t.y + .4, t.z), 22, { spd: 8, up: 2, print: 'vermilion' });
  haWord({ pos: v3(t.x, t.y + .6, t.z) }, 'BONK!', '#ffe9b0', '#8a1a14');
};

// ---- Gift Wrap: a box that was lying flat under them
BURST_IN.giftbox = (c, t, r, D) => {
  const s = r * .62, box = new Folded(boxNet(.5, 1.05), paperMat('~gift'), 1.1), bow = new Folded(bowNet(), paperMat('~gold'), 2), g = new THREE.Group(), hold = c.sp.st[1], whole = D + hold, S = s * 2;
  box.o.rotation.x = -Math.PI / 2;
  bow.o.rotation.x = -Math.PI / 2;
  bow.o.scale.setScalar(.5);
  bow.o.position.y = 1.06;
  g.add(box.o, bow.o);
  g.position.set(t.x, t.y + .05, t.z);
  g.rotation.y = c.e.yaw || 0;
  sfx('foldup', t, 1.3, 1.1);
  foldedLive(g, whole, (k, dt) => {
    const q = k * whole, f = clamp((q - D * .45) / (D * .62), 0, 1), out = clamp((q - whole + .22) / .22, 0, 1), jig = q > D && q < whole - .2 ? Math.sin(q * 31) * .035 * (.5 + .5 * Math.sin(q * 7)) : 0;
    box.step(q < D * .45 ? 0 : f * .7 / .7, dt);
    bow.step((q - D) / .22, dt);
    bow.o.visible = q > D * .98;
    g.scale.setScalar(S * easeOut(clamp(q / (D * .35), 0, 1)) * (1 + .25 * out) + .001);
    g.rotation.z = jig;
    g.position.y = t.y + .05 + Math.abs(jig) * 2;
  }, () => { const p = v3(t.x, t.y + 1.2, t.z); scraps(p, 26, { spd: 7, up: 3, print: 'gift' }); sfx('paperrip', p, 1.2); });
};
BURST_OUT.giftbox = (c, t, r) => { sfx('stamp', t, 1.1, 1.2); shock(t, r * 1.1, EL.paper.c, .4); scraps(v3(t.x, t.y + .5, t.z), 8, { spd: 4, print: 'gold' }); };

// ---- Folding Wall: a flat stack of pleats on the floor that unfolds upward. The sheet of pleats lies on its side, so its columns are the height
KIND.paperwall = (c, o, dir, t) => {
  const { sp, e } = c, f = flatDir(dir), yaw = Math.atan2(f.x, f.z), D = clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), 2.6, 9), p = e.pos.clone().addScaledVector(f, D), w = sp.w * (1 + .12 * (c.rk - 1)), dur = sp.dur * (1 + .15 * (c.rk - 1));
  p.y = groundY(p.x, p.z, e.pos.y + 1);
  if (!DRY.on) W.temp.push(Object.assign(boxCol(p.x, p.y - .5, p.z, w, sp.h + .4, .9), { u: T + dur, c: Math.cos(yaw), s: Math.sin(yaw) }));
  const cols = 8, rows = 12, th = .92, Z = Pleats.size(th), b = sp.h / (cols * Z.S), a = (w - Z.V * b) / (rows * Z.L), m = new Pleats(cols, rows, paperMat('=' + ['vermilion', 'jade', 'indigo'][Math.abs(e.id) % 3]), 5), g = new THREE.Group(), thick = Z.H * a;
  m.o.rotation.z = Math.PI / 2;
  m.o.position.z = -thick / 2;
  g.add(m.o);
  g.position.copy(p);
  g.rotation.y = yaw;
  let was = -1;
  sfx('wallopen', p, 1.4);
  shakeAt(p, .25);
  foldedLive(g, dur, k => {
    const s = k * dur, left = dur - s, inn = clamp(s / .7, 0, 1), spring = ss(inn, .06, .8) + Math.sin(clamp((inn - .7) / .3, 0, 1) * Math.PI) * .04, out = 1 - ss(left, 0, .38), x = clamp(spring * (1 - out), 0, 1.04), q = +lerp(1.545, th, x).toFixed(4);
    if (q !== was) { m.set(q, a, b, inn < 1 || out > 0 ? .8 * (1 - inn) + .1 : 0); was = q; }
    m.o.position.set(m.h / 2, m.w / 2 + .02, -thick / 2);   // its foot stays on the floor and it opens evenly to both sides
  }, () => scraps(v3(p.x, p.y + .8, p.z), 14, { spd: 4, rad: 4 }));
  for (let i = -2; i <= 2; i++) burst(v3(p.x + Math.cos(yaw) * i * w / 5, p.y + .2, p.z - Math.sin(yaw) * i * w / 5), 4, { spd: [1, 3], life: [.4, .9], s0: .3, s1: 1.1, tile: 2, c: [.7, .64, .54], a: .35, add: 0, drag: 2, up: 1 });
  for (const u of ents.values()) if (u.local && !u.dead) pushOut(u.pos, PR, u.pos.y + .1, u.pos.y + PH);
};

// ---- Paper Armour
// in first person the plates fold in a ring round your crosshair, then slide out past the edges of the screen
const ARMOUR_SHOW = .75, ARMOUR_GONE = 1.1;
function armourInView(f, i, s, dt) {
  const a = i * .7854 + .39, out = ss(s, ARMOUR_SHOW, ARMOUR_GONE), r = lerp(.72, 2.6, out);
  f.step((s - i * .03) / .5, dt);
  f.o.position.set(Math.sin(a) * r * 1.25, Math.cos(a) * r, -1.7).applyMatrix4(camera.matrixWorld);
  f.o.quaternion.copy(camera.quaternion);
  f.o.scale.setScalar(.24 * Math.min(1, Math.max(.001, (s - i * .03) * 9)));
}
CAST_FX.paperarmour = c => {
  const { sp, e } = c, g = new THREE.Group(), L = [];
  for (let i = 0; i < 8; i++) { const f = new Folded(plateNet(), paperMat(i % 2 ? 'vermilion' : 'ink'), 1.6); f.o.scale.setScalar(.36); g.add(f.o); L.push(f); }
  sfx('foldup', e.pos, 1.1, 1.1);
  foldedLive(g, sp.dur, (k, dt) => {
    const s = k * sp.dur;
    const mine = seeFp(e);
    g.visible = e.shieldU > T && e.shield > 0 && !e.dead && !(mine && s > ARMOUR_GONE);
    if (mine) {
      g.position.set(0, 0, 0);
      L.forEach((f, i) => armourInView(f, i, s, dt));
      return;
    }
    g.position.copy(e.model.root.position);
    L.forEach((f, i) => {
      const a = i * .7854 + T * .9, near = easeOut(clamp((s - i * .035) * 2.4, 0, 1)), r = lerp(2.4, .78, near), y = i % 2 ? 1.42 : .82;
      f.step((s - i * .035) / .42, dt);
      f.o.position.set(Math.sin(a) * r, y + Math.sin(T * 2 + i) * .03, Math.cos(a) * r);
      f.o.rotation.set((1 - near) * 4 + .12, a, 0, 'YXZ');
      f.o.scale.setScalar(.36);
    });
  });
};

// ---- Turn Flat. How much harder that is to hit is worked out in segUnit, from where the shot comes from
KIND.turnflat = c => {
  const { sp, e } = c, p = v3(e.pos.x, e.pos.y + 1, e.pos.z);
  e.st.flat = { u: T + sp.dur * (1 + .1 * (c.rk - 1)), v: 1 };
  e.st.haste = { u: T + sp.dur, v: sp.val, el: 'paper' };
  for (const n of ['slow', 'root']) delete e.st[n];
  sfx('flatten', p, 1.2);
  scraps(p, 7, { spd: 3 });
  burst(p, 12, { spd: [1, 4], life: [.25, .5], s0: .1, s1: .02, tile: 14, c: EL.paper.l, hdr: 2.6 });
};
// 0 when seen from the front, 1 from the side. d is the way the shot travels
const flatSide = (u, dx, dz) => { const L = Math.hypot(dx, dz) || 1; return Math.abs((dx * Math.cos(u.yaw) - dz * Math.sin(u.yaw)) / L); };
EACH_FRAME.push(dt => {
  for (const e of ents.values()) {
    const on = has(e, 'flat') && !e.dead, was = e.flatK || 0;
    if (!on && was < .001) continue;
    e.flatK = damp(was, on ? 1 : 0, on ? 16 : 12, dt);
    if (!on && e.flatK < .01) { e.flatK = 0; if (e.model) e.model.root.scale.x = 1; if (!e.dead) sfx('flatten', e.pos, .7, 1.3); continue; }
    if (has(e, 'roll') || e.jigged) continue;
    e.model.root.scale.x = lerp(1, .05, e.flatK);
    e.model.root.rotation.z = Math.sin(T * 9) * .05 * e.flatK;
    if (Math.random() < dt * 8) P(e.pos.x + rnd(-.3, .3), e.pos.y + rnd(.2, 1.8), e.pos.z + rnd(-.3, .3), 0, .3, 0, .5, .05, .01, 14, EL.paper.l, .9, { hdr: 2 });
  }
});

// ---- Paper Plane: stand on it and go where you look
const PLANE_ENDS = ['freeze', 'stun', 'root', 'float', 'grab', 'laugh', 'dance', 'roll', 'baby', 'puzzled', 'heavy'];
KIND.rideplane = c => {
  const { sp, e } = c, dur = sp.dur * (1 + .12 * (c.rk - 1)), f = new Folded(planeNet(), paperMat('cream'), 1.7), g = heldNose(f, 1.15), t0 = T;
  for (const n of ['slow', 'root', 'heavy']) delete e.st[n];
  e.st.glide = { u: T + dur, v: sp.spd, t0 };
  e.leap = null;
  if (c.own) { const d = flatDir(facingOf(e)); e.vel.set(d.x * 11, Math.max(e.vel.y, 7.5), d.z * 11); e.g = false; e.dash = null; e.duck = false; e.gT = -9; }
  sfx('foldup', e.pos, 1.2, 1.3);
  sfx('glide', e.pos, 1);
  let gone = 0, roll = 0, yaw = e.yaw;
  foldedLive(g, dur + .5, (k, dt) => {
    const s = k * (dur + .5), v = e.vel, flat = Math.hypot(v.x, v.z);
    f.step(s / .3, dt);
    if (!gone && dt && (!has(e, 'glide') || e.dead)) { gone = s; g.userData.v = v3(v.x, v.y, v.z); }
    if (gone) { const q = s - gone; g.position.addScaledVector(g.userData.v, dt * .8); g.position.y += dt * (1 - q * 5); g.rotateZ(dt * 5); g.scale.setScalar(1.15 * Math.max(.001, 1 - q * 2.2)); return; }
    roll = damp(roll, clamp(angDiff(yaw, e.yaw) / Math.max(dt, .004) * .16, -.7, .7), 7, dt || .016);
    yaw = e.yaw;
    g.position.set(e.pos.x, e.pos.y - .12, e.pos.z);
    g.rotation.set(0, 0, 0);
    if (flat > 1) g.lookAt(_a.set(e.pos.x + v.x, e.pos.y - .12 + v.y * .7, e.pos.z + v.z)); else g.rotation.y = e.yaw;
    g.rotateZ(-roll);
    f.live.wingR = f.live.wingL = Math.sin(T * 11) * 2.5;
    f.step(Math.min(1, s / .3), dt, true);
    g.scale.setScalar(1.15 * Math.min(1, s * 6));
    if (flat > 6) for (const x of [-1, 1]) if (Math.random() < .7) { _a.set(x * .85, .16, -1).applyMatrix4(g.matrixWorld); P(_a.x, _a.y, _a.z, 0, 0, 0, .4, .07, .01, 14, x > 0 ? EL.paper.l : EL.paper.l2, .9, { hdr: 2 }); }
  });
};
// called by stepMove in 80_game.js instead of walking and falling
function planeGlide(e, mx, mz, jump, dt) {
  const s = e.st.glide, age = T - s.t0, d = facingOf(e), V = s.v * (has(e, 'slow') ? e.st.slow.v : 1) * lerp(.8, 1, clamp(age * 2, 0, 1));
  if (jump && age > .3) { delete e.st.glide; e.vel.y = JUMP * .9; e.jumps = 0; e.gT = -9; sfx('jump', e.pos, .7); return; }
  const side = clamp(mx * Math.cos(e.yaw) - mz * Math.sin(e.yaw), -1, 1) * 4.5, k = 1 - Math.exp(-4.2 * dt);
  let vy = clamp(d.y * V * .8, -13, age < 1 ? 7 : 3.4) - .6 - Math.max(0, age - 1.4) * 1.1;   // it climbs well at first and settles later
  if (e.bot) { const g = groundAt(e.pos.x, e.pos.z, e.pos.y + 1); vy = clamp(((g < -5 ? e.pos.y : g) + 2.4 - e.pos.y) * 3, -5, 6); }
  const f = Math.hypot(d.x, d.z) || 1, h = V * lerp(1, .8, Math.abs(d.y));
  let vx = d.x / f * h + Math.cos(e.yaw) * side, vz = d.z / f * h - Math.sin(e.yaw) * side;
  const R = Math.hypot(e.pos.x, e.pos.z), far = R - W.fallR - 4;
  if (far > 0) { vx -= e.pos.x / R * far * 5; vz -= e.pos.z / R * far * 5; }
  e.vel.x += (vx - e.vel.x) * k;
  e.vel.z += (vz - e.vel.z) * k;
  e.vel.y += (vy - e.vel.y) * k;
  e.jumps = 0;
}
EACH_FRAME.push(() => {
  for (const e of ents.values()) {
    if (!has(e, 'glide')) continue;
    const age = T - e.st.glide.t0;
    if (e.dead || carrying(e) || PLANE_ENDS.some(n => has(e, n)) || (age > .5 && (e.local ? e.g || Math.hypot(e.vel.x, e.vel.z) < 4 : Math.hypot(e.vel.x || 0, e.vel.z || 0) < 2.5))) delete e.st.glide;
  }
});

// ---- Leapfrog
CAST_FX.leapfrog = c => {
  const e = c.e, f = new Folded(frogNet(), paperMat('jade'), 1.7), g = heldNose(f, 1), p = v3(e.pos.x, groundY(e.pos.x, e.pos.z, e.pos.y), e.pos.z), d = flatDir(facingOf(e)), D = 1.25;
  sfx('foldup', p, 1, 1.4);
  sfx('ribbit', p, 1.1);
  foldedLive(g, D, (k, dt) => {
    const s = k * D, jump = clamp((s - .1) / .75, 0, 1), arc = Math.sin(jump * Math.PI), sq = s < .1 ? s / .1 : 0;
    f.live.z1 = -sq * 16 + arc * 54;
    f.live.z2 = sq * 20 - arc * 108;
    f.live.z3 = arc * 86;
    f.live.armR = f.live.armL = arc * 44;
    f.step(.55 + s / .16, dt, true);
    // it goes with you, a little behind, and is left on the floor when you land
    g.position.set(lerp(p.x, e.pos.x - d.x * .3, ss(jump, 0, .3) * (e.leap ? 1 : .98)), Math.max(p.y - 6, e.pos.y - .1), lerp(p.z, e.pos.z - d.z * .3, ss(jump, 0, .3)));
    if (e.dead) g.visible = false;
    g.rotation.set(-.6 * Math.cos(jump * Math.PI) * (jump > 0 && jump < 1 ? 1 : 0), Math.atan2(d.x, d.z), 0, 'YXZ');
    g.scale.setScalar(Math.min(1, s * 12) * clamp((D - s) * 5, 0, 1) + .001);
  }, () => scraps(e.pos, 8, { print: 'jade', spd: 3 }));
};

// ============================================================ PAPER DRAGON
// where it is after s metres: hanging in the sky behind you, then down, along the floor, and up again. Every machine works out the same line
function dragonPath(p0, f, sp) {
  const n = 40, H = [];
  let y = p0.y;
  for (let i = 0; i <= n; i++) { const q = i / n * sp.len, x = p0.x + f.x * q, z = p0.z + f.z * q, g = groundAt(x, z, y + 4.5, .1); if (g > -5) y = g; H.push(y); }
  const floor = q => { const a = clamp(q / sp.len * n, 0, n - .001), i = Math.floor(a); return lerp(H[i], H[i + 1], a - i); }, rise = 17;
  return (s, out) => {
    const q = s - 24, h = q < 2 ? rise * (1 - ss(q, -20, 2)) : q > sp.len - 6 ? rise * 1.2 * Math.pow((q - sp.len + 6) / 24, 1.7) : 0, w = Math.sin(s * .2) * .9 * clamp(1 - h / 6, 0, 1);
    return out.set(p0.x + f.x * q - f.z * w, floor(q) + 1.9 + h + Math.sin(s * .32) * .35, p0.z + f.z * q + f.x * w);
  };
}
KIND.paperdragon = (c, o, dir) => {
  const { sp, e } = c, f = flatDir(dir), p0 = v3(e.pos.x + f.x * 2.5, e.pos.y, e.pos.z + f.z * 2.5), at = dragonPath(p0, f, sp), n = 21, gap = 1.42, S = 1.42, mat = paperMat('scales'), g = new THREE.Group(), segs = [], w = sp.w * (1 + .06 * (c.rk - 1)), start = 3, run = (sp.len + 24 + 22 + n * gap * .6) / sp.speed, D = sp.delay + run, hit = new Set(), head = new Folded(dragonHeadNet(), mat, 2.2), jaw = new Folded(dragonJawNet(), paperMat('vermilion'), 2), hd = new THREE.Group();
  for (let i = 0; i < n; i++) { const q = new Folded(dragonNet(i), mat, 2), h = heldNose(q, S * (i < 3 ? .8 + i * .07 : 1 - Math.pow(i / n, 2.2) * .72)); segs.push([q, h, h.scale.x]); g.add(h); }
  head.o.quaternion.copy(_fold90);
  jaw.o.quaternion.copy(_fold90);
  jaw.o.position.y = -.62;
  hd.add(head.o, jaw.o);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(G.sphL, lkMat('ppEye', () => gm('#ffe27a', 4)));
    eye.scale.set(.09, .07, .13);
    eye.position.set(s * .5, .02, .22);
    hd.add(eye);
    const wh = new THREE.Mesh(lkGeo('ppWh' + s, () => curveTube([[s * .3, -.1, 1.3], [s * 1.1, .1, 1.2], [s * 1.7, .5, .3], [s * 1.8, .9, -.9]], .035, .006, 26, 5)), lkMat('ppWhM', () => gm('#ffcf5a', .8, { color: '#ffd98a' })));
    hd.add(wh);
  }
  g.add(hd);
  // what it will cover, for everybody to see
  for (let i = 0; i < 12; i++) groundZone(v3(p0.x + f.x * (i + .5) * sp.len / 12, groundY(p0.x + f.x * (i + .5) * sp.len / 12, p0.z + f.z * (i + .5) * sp.len / 12, p0.y + 2), p0.z + f.z * (i + .5) * sp.len / 12), w * .85, 'paper', sp.delay + .25 + (24 + (i + .5) * sp.len / 12) / sp.speed - start / sp.speed);
  sfx('scroll', v3(p0.x - f.x * 6, p0.y + 9, p0.z - f.z * 6), 2.2);
  const A = v3(), B = v3(), C = v3();
  let roared = false, last = -1;
  const headAt = s => s < sp.delay ? start - (1 - easeOut(s / sp.delay)) * 5 : start + (s - sp.delay) * sp.speed * Math.min(1, .55 + (s - sp.delay) * 1.6);
  foldedLive(g, D, (k, dt) => {
    const s = k * D, x = headAt(s);
    segs.forEach(([q, h, z], i) => {
      const back = x - (i + 1) * gap, late = i * .022, k2 = clamp((s - .12 - late) / (sp.delay * .62), 0, 1), open = clamp((s - i * .014) * 5, 0, 1);
      q.step(k2, dt, false);
      at(back, A);
      at(back + .6, B);
      h.position.copy(A);
      h.lookAt(B);
      h.rotateZ(Math.sin(back * .3) * .22 * k2);
      h.scale.set(z * open + .001, z, gap * lerp(1.01, 1.14, k2));
    });
    at(x + .1, A);
    at(x + .9, B);
    hd.position.copy(A);
    hd.lookAt(B);
    head.step((s - .1) / (sp.delay * .6), dt);
    jaw.step((s - .1) / (sp.delay * .6), dt);
    const roar = ss(s, sp.delay * .7, sp.delay * .9) * (.6 + .4 * Math.sin(T * 9));
    jaw.o.rotation.x = -Math.PI / 2 + .5 * roar;
    hd.scale.setScalar(1.75 * clamp(s * 5, .001, 1));
    if (s > sp.delay * .72 && !roared) { roared = true; sfx('dragonroar', A, 2.2); shakeAt(A, .5, 60); }
    if (s > sp.delay * .6) { holdLight(g, A, '#ffb45a', 70, 16); for (let i = 0; i < 4; i++) P(A.x + rnd(-1, 1), A.y + rnd(-.6, 1), A.z + rnd(-1, 1), rnd(-1, 1), rnd(0, 2), rnd(-1, 1), rnd(.4, .8), .1, .02, 14, i % 2 ? EL.paper.l : EL.paper.l2, 1, { hdr: 3 }); }
    const q = Math.floor((x - 24) / 4);
    if (q > last && q >= 0 && q < sp.len / 4) { last = q; at(x, C); const y = groundY(C.x, C.z, C.y); decal(v3(C.x, y, C.z), 2.2, 'paper', 9); scraps(v3(C.x, y + 1, C.z), 9, { spd: 7, up: 2 }); shakeAt(C, .45, 26); sfx('glide', C, 1.4, .7); burst(v3(C.x, y + .2, C.z), 9, { spd: [2, 7], flat: .2, life: [.5, 1], s0: .4, s1: 1.4, tile: 2, c: [.55, .48, .4], a: .4, add: 0, drag: 2.5 }); }
  });
  zones.push({ c, custom: true, t: 0, step(dt) {
    this.t += dt;
    const x = headAt(this.t);
    if (x < 20) return this.t < D;
    at(x, A);
    at(x - 5, B);
    for (const u of foes(e.team)) {
      if (hit.has(u) || segUnit(B, A, u, w * .62) < 0) continue;
      hit.add(u);
      const m = midOf(u), side = Math.sign((m.x - A.x) * -f.z + (m.z - A.z) * f.x) || 1;
      fxImpact('paper', m, 2, true);
      sfx('paper_i', m, 1.6, .7);
      ctxHurt(c, u, sp.dmg, { kb: v3(f.x * 13 - f.z * side * 8, 9.5, f.z * 13 + f.x * side * 8) });
    }
    return this.t < D;
  } });
};

// ============================================================ A THOUSAND CRANES
// one mesh for the whole flock. The wings beat on the graphics card
const flockMat = () => lkMat('ppFlk', () => { const m = paperMat('~cream').clone(), base = paperMat('~cream').onBeforeCompile; m.onBeforeCompile = s => { base(s); s.uniforms.wt = WIND; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float wt;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{float w=max(0.,abs(position.x)-.12);float ph=0.;\n#ifdef USE_INSTANCING\nph=instanceMatrix[3].x*3.+instanceMatrix[3].z*2.+instanceMatrix[0].x*9.;\n#endif\ntransformed.y+=w*sin(wt*19.+ph)*.75;}'); }; m.customProgramCacheKey = () => 'paperflock'; return m; });
KIND.cranestorm = (c, o, dir, t) => {
  const { sp, e } = c, r = sp.r * (1 + .06 * (c.rk - 1)), n = Q ? 260 : 120, R = seeded(77), top = 15, big = new Pleats(12, 10, paperMat('cream'), 6), sheet = new THREE.Group(), m = new THREE.InstancedMesh(foldedGeo('crane', craneNet, 1, flyWay), flockMat(), n), A = [], D = sp.delay + sp.dur, col = new THREE.Color();
  groundZone(t, r, 'paper', D + .1);
  runeCircle(t, EL.paper.c, r, D);
  sfx('ult', t, 1);
  sfx('wallopen', v3(t.x, t.y + 9, t.z), 2, .6);
  // one enormous sheet, creasing itself in the sky over them
  big.o.rotation.x = Math.PI / 2;
  sheet.add(big.o);
  foldedLive(sheet, sp.delay + .15, k => { const s = k * (sp.delay + .15), q = clamp(s / sp.delay, 0, 1), th = lerp(.02, 1.5, ss(q, .25, .95)); big.set(th, 1, 1, q); big.o.position.set(0, 0, -big.h / 2); sheet.position.set(t.x, t.y + top, t.z); sheet.rotation.y = q * 1.4; sheet.scale.setScalar(1.25 * Math.min(1, s * 4) * clamp((1.05 - q) * 12, .001, 1)); });
  for (let i = 0; i < n; i++) { A.push({ a: R() * 6.283, q: Math.sqrt(R()), y: R(), v: .8 + R() * .7, s: .5 + R() * .45, late: R() * .5 }); m.setColorAt(i, col.set(['#ffffff', '#ff9a8a', '#9ab4ff', '#ffe2a0', '#a8e8c8'][i % 5])); }
  m.frustumCulled = false;
  m.castShadow = true;
  const E = new THREE.Euler(0, 0, 0, 'YXZ'), end = D;
  addLive(m, D + .45, k => {
    const s = k * (D + .45) - sp.delay, dive = ss(s, sp.dur - .45, sp.dur), over = clamp((s - sp.dur) / .45, 0, 1);
    A.forEach((q, i) => {
      const f = clamp((s - q.late) / .9, 0, 1), a = q.a + s * q.v * 1.9, rad = lerp(.5, r * (.25 + .75 * q.q), ss(f, 0, 1)) * (1 - dive * .92) * (1 + over * 3), y = lerp(top, .7 + q.y * 5.2, ss(f, 0, 1)) * (1 - dive * .6) + Math.sin(s * 3 + i) * .3 + over * 7 * q.y;
      E.set(-.5 * (1 - f) - dive * .8, -a, -.42);
      m.setMatrixAt(i, _m.compose(_a.set(t.x + Math.cos(a) * rad, t.y + y, t.z + Math.sin(a) * rad), _q.setFromEuler(E), _s.setScalar(s < 0 ? .0001 : q.s * Math.min(1, f * 6) * (1 - over))));
    });
    m.instanceMatrix.needsUpdate = true;
  }, () => m.dispose());
  after(sp.delay, () => { const q = v3(t.x, t.y + top, t.z); scraps(q, 26, { spd: 9, dur: 2.4 }); burst(q, 40, { spd: [4, 14], life: [.4, .9], s0: .1, s1: .02, tile: 14, c: EL.paper.l, c2: EL.paper.l2, hdr: 3 }); sfx('flap', q, 2.2, .8); sfx('paperrip', q, 1.6); });
  zones.push({ c, custom: true, tick: T + sp.delay + .6, fl: 0, u: T + end, step() {
    if (T > this.tick && T < this.u - .3) {
      this.tick = T + .5;
      sfx('flap', v3(t.x, t.y + 2, t.z), 1.2, rnd(.85, 1.2));
      inRadius(c, t, r, u => { const p = midOf(u); burst(p, 6, { spd: [2, 6], life: [.15, .3], s0: .05, s1: .01, tile: 1, c: [1, .95, .85], hdr: 3.5, str: .12 }); if (Math.random() < .5) scraps(p, 4, { spd: 3 }); ctxHurt(c, u, sp.dmg * .5, {}); }, 5);
    }
    if (T < this.u) return true;
    const p = v3(t.x, t.y + 1, t.z);
    fxImpact('paper', p, 3, true);
    sfx('paper_i', p, 1.8, .7);
    sfx('boom', p, 1);
    shock(t, r * 1.2, EL.paper.c, .6);
    shock(t, r * .8, EL.paper.c2, .45);
    wave(p, 1.6, .6);
    shakeAt(t, .8, 45);
    decal(t, r * .7, 'paper', 14);
    scraps(p, 40, { spd: 12, up: 4, dur: 2.2 });
    inRadius(c, t, r, (u, L) => ctxHurt(c, u, sp.last * lerp(1, .7, L / r), { kb: away(u, t, 9, 7) }), 5);
    return false;
  } });
};

// ============================================================ THE REST
Object.assign(BOT_USE, {
  greatblade: (e, t, s, dist) => dist < s.range * .85,
  spears: (e, t, s, dist) => dist < 32,
  paperwall: (e, t, s, dist, low) => low && dist > 7,
  turnflat: (e, t, s, dist, low) => dist > 5 && (low || (e.lastHit && T - e.lastHit.t < .5 && Math.random() < .5)),
  rideplane: (e, t, s, dist, low) => (dist > 19 || (low && dist < 8)) && Math.random() < .4,
  paperdragon: (e, t, s, dist) => dist < 38,
  cranestorm: (e, t, s, dist) => dist < 30
});
GROUNDED.add('cranestorm');
PLACED.add('cranestorm');
THROUGH.add('cranestorm');
MOVERS.add('rideplane');
RINGS.paper = { flow: [.014, '#ff5348', '#fff0d0', .004, 1], look: 'menucrane', n: 9, s: 1 };

addLayers({
  paper_c: [['n', .07, 'bandpass', 2600, 5200, 1.3, .7], ['n', .05, 'highpass', 4200, 3000, 1, .5, .05], ['o', .09, 'triangle', 620, 900, 0, .1]],
  paper_i: [['n', .08, 'bandpass', 3400, 1500, 1.2, 1], ['n', .05, 'highpass', 5200, 3800, 1, .6, .03], ['o', .12, 'sine', 230, 80, 0, .6]],
  foldup: [['n', .06, 'bandpass', 2200, 4400, 1.5, .8], ['n', .06, 'bandpass', 2700, 5000, 1.5, .8, .1], ['n', .05, 'bandpass', 3200, 5600, 1.6, .8, .19], ['n', .05, 'bandpass', 3700, 6200, 1.6, .9, .27], ['n', .04, 'highpass', 4600, 5200, 1.2, 1, .34]],
  bigcut: [['n', .3, 'bandpass', 700, 3600, 1.6, 1.2], ['n', .16, 'highpass', 3800, 6400, 1, .5, .08], ['o', .3, 'triangle', 190, 70, 0, .5]],
  spearoff: [['n', .14, 'bandpass', 1500, 5200, 2, .9], ['o', .1, 'triangle', 420, 240, 0, .3]],
  wallopen: [['n', .3, 'bandpass', 900, 3800, 1.2, 1.2], ['n', .05, 'highpass', 3600, 3600, 1, .8, .12], ['n', .05, 'highpass', 4000, 4000, 1, .8, .2], ['n', .05, 'highpass', 4400, 4400, 1, .8, .28], ['o', .22, 'sine', 170, 90, 0, .8, .1]],
  paperrip: [['n', .3, 'highpass', 2400, 5600, 1.1, 1], ['n', .26, 'bandpass', 3400, 1800, 2, .7, .04]],
  flatten: [['n', .16, 'bandpass', 4200, 1200, 1.3, 1], ['o', .18, 'sine', 700, 210, 0, .3]],
  glide: [['n', .6, 'bandpass', 500, 1500, 1.2, .8], ['n', .5, 'highpass', 3600, 4800, 1, .2, .05]],
  ribbit: [['o', .09, 'sawtooth', 190, 240, 0, .3], ['o', .16, 'sawtooth', 170, 330, 0, .34, .12], ['n', .2, 'bandpass', 700, 1100, 4, .5, .08]],
  scroll: [['n', 1, 'bandpass', 700, 2900, 1.1, 1.2], ['n', .9, 'highpass', 3000, 5200, 1, .5, .1], ['o', .9, 'sine', 60, 110, 0, .7]],
  dragonroar: [['o', 1.1, 'sawtooth', 130, 62, 0, .5], ['o', 1.1, 'sawtooth', 197, 90, 0, .34], ['n', 1.1, 'bandpass', 900, 420, 1.6, 1.4], ['n', .8, 'highpass', 2600, 1800, 1, .4, .1], ['o', .9, 'sine', 70, 38, 0, 1]]
}, { foldup: -16, bigcut: -13, spearoff: -16.5, wallopen: -13, paperrip: -15, flatten: -17, glide: -19, ribbit: -17, scroll: -12.5, dragonroar: -10 });

// ============================================================ FOLDED CRANES
// A crane that misses perches where it lands. They wait until the next cast that is aimed at an enemy, and then all of them go for that enemy, from where they sat
SHOT_END.papercranes = (s, nrm) => {
  if (!nrm || s.hit.size || DRY.on) return;
  const e = s.c.e, sp = s.sp, L = e.perched = (e.perched || []).filter(q => T < q.u);
  while (L.length >= sp.most) L.shift().live.dead = true;
  const p = s.p.clone().addScaledVector(nrm, .22), o = new THREE.Mesh(foldedGeo('crane', craneNet, 1, flyWay), paperMat(colourful(Math.floor(p.x * 3 + p.z * 5) & 31))), away = s.v.clone().setY(0);
  if (nrm.y < .6) away.copy(nrm).setY(0);   // on a wall it looks out into the room
  if (away.lengthSq() < .01) away.set(0, 0, 1);
  o.position.copy(p);
  o.lookAt(p.clone().add(away));
  o.scale.setScalar(.62);
  o.castShadow = true;
  const yaw = o.rotation.y, ph = p.x + p.z, Q0 = { p, u: T + sp.perch };
  // it shuffles while it waits, and folds away at the end
  Q0.live = addLive(o, sp.perch, k => {
    const left = (1 - k) * sp.perch;
    o.position.y = p.y + Math.abs(Math.sin(T * 5 + ph)) * .05;
    o.rotation.y = yaw + Math.sin(T * 2.3 + ph) * .3;
    o.scale.setScalar(.62 * Math.min(1, left * 4));
    if (Math.random() < .08) P(p.x + rnd(-.25, .25), p.y + rnd(0, .4), p.z + rnd(-.25, .25), 0, rnd(.3, .8), 0, .7, .07, .01, 14, EL.paper.l, 1, { hdr: 2.4 });
  });
  sfx('foldup', p, .7, 1.4);
  L.push(Q0);
};
// who the perched cranes go for: the first enemy the aim passes this close to, in metres. The same at any distance
const CRANE_NEAR = 1.3;
function craneMark(e, o, dir, range) {
  let b = null, near = range;
  for (const u of foes(e.team)) {
    if (has(u, 'hidden')) continue;
    const q = midOf(u), v = q.clone().sub(o), along = v.dot(dir);
    if (along < 0 || along > near || v.addScaledVector(dir, -along).length() > CRANE_NEAR || !exposed(o, u, q)) continue;
    near = along;
    b = u;
  }
  return b;
}
CAST_FX.papercranes = (c, o, dir) => {
  const e = c.e, L = (e.perched || []).filter(q => T < q.u);
  if (!L.length) return;
  const u = craneMark(e, o, dir, 45), sp = SPELLS.perchedcrane;
  if (!u) return;
  const at = midOf(u);
  // one with something in its way keeps its place and waits for a clear shot
  // it hops up first if that lets it see over a step or a low wall
  const go = L.filter(q => {
    for (const up of [0, .8, 1.6]) { const p = q.p.clone().setY(q.p.y + up); if ((!up || los(q.p, p)) && los(p, at)) { q.from = p; return true; } }
    return false;
  });
  e.perched = L.filter(q => !go.includes(q));
  if (!go.length) return;
  for (const q of go) {
    q.live.dead = true;
    const v = at.clone().sub(q.from);
    if (v.lengthSq() < .25) continue;
    burst(q.p, 5, { spd: [1, 3], up: 1, life: [.3, .6], s0: .08, s1: .03, tile: 14, c: EL.paper.l, grav: 3 });
    addShot(Object.assign({}, c, { sp }), q.from, v.setLength(sp.speed), 0);
  }
  sfx('flap', go[0].p, 1, 1.3);
};
ON_CLEAR.push(() => { for (const e of ents.values()) { for (const q of e.perched || []) q.live.dead = true; e.perched = []; } });
