// ============================================================ MAIN SPELLS THAT TOOK THE PLACE OF THE BOUNCING ONES

// ---- Stalagmite: the floor cracks, then spikes stab up through it
BURST_IN.stalagmite = (c, t, r, D) => { sign(t, 'crack', '#ffb35a', r, D + .5, { flat: 1, grow: .1 }); puffs(v3(t.x, t.y + .1, t.z), 4, 2, [.42, .33, .24], .4, .4); };
BURST_OUT.stalagmite = (c, t, r) => {
  spike(t.clone(), 2.7, 'earth', 0, .9, rnd(6.28));
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * 6.283 + rnd(.4), q = r * rnd(.45, .85);
    spike(v3(t.x + Math.cos(a) * q, t.y, t.z + Math.sin(a) * q), rnd(1, 1.9), 'earth', .03, .8, a);
  }
  debris(t, 5, 5, .14, '#9a8064');
  decal(t, r, 'earth', 6);
};

// ---- Thunder Lance: one straight line, there at once
KIND.lance = (c, o, dir) => {
  const { sp, e } = c, el = EL[sp.el], hit = new Set();
  doorRay(o, dir, sp.range).forEach(([a, b], i) => {
    const from = i || !e.model.root.visible ? a : e.model.tip(v3());
    rayMesh(from, b, .16, sp.el, .22);
    lightning(from, b, el.c, .2, .3, .02);
    lightning(from, b, el.c2, .08, .2, .05);
    for (const u of foes(e.team)) {
      if (hit.has(u) || segUnit(a, b, u, sp.w) < 0) continue;
      hit.add(u);
      fxImpact(sp, midOf(u), 1.1);
      ctxHurt(c, u, sp.dmg, { kb: away(u, a, 3, 1) });
    }
    fxImpact(sp, b.clone(), .7);
    flash(b, el.c, 40, .2, 10);
  });
  sfx('storm_i', o, .9, 1.3);
};
REACH.push('lance');
BOT_USE.lance = (e, t, s, dist) => dist < s.range;

// ---- Evil Eye: bursts beside anybody it is about to pass
SHOT_STEP.evileye = s => {
  for (const u of foes(s.team)) {
    const q = midOf(u).sub(s.p);
    if (q.length() < s.sp.splash * .8 && q.dot(s.v) <= 0) { s.life = 0; return; }
  }
};

// ---- Rip Saw: holds on to the first enemy it hits and keeps cutting
const SAW_GAP = .15;   // seconds between cuts
SHOT_STEP.ripsaw = (s, dt) => {
  if (!s.grip) {
    if (!s.hit.size) return;
    s.grip = [...s.hit][0];
    s.cuts = 1;
    s.cutT = SAW_GAP;
    s.face = s.v.clone().normalize();
  }
  const u = s.grip, m = midOf(u), let_go = !alive(u) || has(u, 'safe') || (u.dashFx && u.dashFx.u > T) || m.distanceTo(s.p) > 3;
  if (let_go || s.cuts >= s.sp.bites) { s.life = 0; return; }
  s.life = 1;
  s.p.copy(m).addScaledVector(s.face, -.4);
  s.v.copy(s.face).multiplyScalar(.01);
  sparks(s.p, 2, 9, [1, .7, .3], [1, 1, .8]);
  s.cutT -= dt;
  if (s.cutT > 0) return;
  s.cutT += SAW_GAP;
  s.cuts++;
  fxImpact(s.sp, s.p.clone(), .9);
  sfx('craft_i', s.p, .7, 1 + s.cuts * .1);
  if (s.own) hurt(s.c.e, u, s.sp, s.sp.dmg * s.c.pw);
};

// ---- Crash Cymbal: the crash
SHOT_END.cymbal = s => {
  const r = s.sp.splash;
  sfx('parry', s.p, .6, .7);
  shock(s.p, r, EL.music.c, .4, false);
  shock(s.p, r * .7, '#ffd766', .3);
};

// ---- Flying Bobbin: a wooden spool wound with thread, on a line back to your hand
LOOK.bobbin = () => {
  const wood = new THREE.Mesh(lkGeo('thSp', () => lathe([[0, -.34], [.3, -.34], [.32, -.29], [.3, -.24], [.13, -.2], [.13, .2], [.3, .24], [.32, .29], [.3, .34], [0, .34]], 28)), lkMat('thSpM', () => pbr('wood', '#d9a566')));
  const wound = new THREE.Mesh(lkGeo('thSt', () => { const L = [[.12, -.22]]; for (let i = 0; i <= 16; i++) L.push([i % 2 ? .27 : .245, -.21 + i * .02625]); L.push([.12, .22]); return lathe(L, 24); }), lkMat('thStM', () => new THREE.MeshStandardMaterial({ color: '#ff5f86', roughness: .55, emissive: '#c02a55', emissiveIntensity: .6 })));
  wood.castShadow = true;
  return inGroup([0, 0, 16], wood, wound);
};
CAST_FX.bobbin = CAST_FX.needle;
