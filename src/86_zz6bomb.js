// ============================================================ THE BOMBER: everything goes off a little later than you would like
const FUSE_C = '#ffb03a', soot = [.05, .045, .04], dust = [.4, .34, .28];

// ---- what the bombs are made of
const bmIron = () => lkMat('bmIron', () => new THREE.MeshStandardMaterial({ color: '#20242c', metalness: .55, roughness: .3, envMapIntensity: 1.5 }));
const bmSteel = () => lkMat('bmSteel', () => new THREE.MeshStandardMaterial({ color: '#c3ccd6', metalness: .9, roughness: .25, envMapIntensity: 1.6 }));
const bmPaint = () => lkMat('bmPaint', () => new THREE.MeshStandardMaterial({ color: '#ffc400', roughness: .45, emissive: '#7a5200', emissiveIntensity: .35 }));
const bmRed = () => lkMat('bmRed', () => new THREE.MeshStandardMaterial({ color: '#c8281c', roughness: .6, emissive: '#4a0a04', emissiveIntensity: .4 }));
const bmRope = () => lkMat('bmRope', () => new THREE.MeshStandardMaterial({ color: '#cbb083', roughness: .95 }));
const bmSpark = () => lkMat('bmSpark', () => gm('#ffd070', 7));
const bmLamp = () => lkMat('bmLamp', () => gm('#ff2a14', 5));
const bmGoo = () => lkMat('bmGoo', () => new THREE.MeshPhysicalMaterial({ color: '#9be02a', roughness: .1, clearcoat: 1, emissive: '#4a8a00', emissiveIntensity: .6, transparent: true, opacity: .9 }));
// black and yellow warning stripes
const bmStripe = () => lkMat('bmStripe', () => new THREE.MeshStandardMaterial({ roughness: .5, map: cvTex(128, 64, g => { g.fillStyle = '#ffc400'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#17140f'; for (let i = -1; i < 5; i++) { g.beginPath(); g.moveTo(i * 32, 64); g.lineTo(i * 32 + 16, 64); g.lineTo(i * 32 + 48, 0); g.lineTo(i * 32 + 32, 0); g.fill(); } }), emissive: '#5a3c00', emissiveIntensity: .3 }));
const bmMesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const welded = L => mergeGeometries(L.map(q => { const n = q.index ? q.toNonIndexed() : q; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; }));

// a round bomb of radius one, with its fuse lit
const FUSE_END = [.5, 1.75, 0];
function roundBomb(body = bmIron(), belt = bmPaint()) {
  const g = new THREE.Group();
  g.add(bmMesh(lkGeo('bmBall', () => welded([new THREE.SphereGeometry(1, 32, 22), new THREE.CylinderGeometry(.34, .38, .3, 20).translate(0, 1.03, 0)])), body));
  g.add(bmMesh(lkGeo('bmBelt', () => new THREE.TorusGeometry(.985, .075, 8, 40).rotateX(Math.PI / 2)), belt));
  g.add(bmMesh(lkGeo('bmFuse', () => curveTube([[0, 1.1, 0], [.05, 1.42, 0], [.25, 1.62, .05], FUSE_END], .075, .06, 14, 7)), bmRope()));
  const s = bmMesh(G.sphL, bmSpark(), ...FUSE_END);
  s.scale.setScalar(.13);
  s.castShadow = false;
  g.add(s);
  return g;
}
const sized = (g, s) => { g.scale.setScalar(s); return g; };
// a drill with a charge on its back. It stands on y = 0 with the bit pointing down
function drillModel(big) {
  const g = new THREE.Group(), bit = new THREE.Group(), lamp = bmMesh(G.sphL, bmLamp(), 0, .66, 0);
  bit.add(bmMesh(lkGeo('bmBit', () => {
    const L = [new THREE.ConeGeometry(.15, .5, 14).rotateX(Math.PI).translate(0, -.17, 0)], P2 = [];
    for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * 6.283 * 2.6, r = .165 * (1 - t) + .012; P2.push([Math.cos(a) * r, .06 - t * .46, Math.sin(a) * r]); }
    L.push(curveTube(P2, .03, .012, 60, 6));
    return welded(L);
  }), bmSteel()));
  g.add(bit);
  g.add(bmMesh(lkGeo('bmCan', () => new THREE.CylinderGeometry(.2, .2, .3, 24)), bmStripe(), 0, .37, 0));
  g.add(bmMesh(lkGeo('bmCanE', () => welded([new THREE.CylinderGeometry(.215, .215, .06, 24).translate(0, .2, 0), new THREE.CylinderGeometry(.215, .19, .07, 24).translate(0, .55, 0), new THREE.CylinderGeometry(.1, .13, .06, 16).translate(0, .61, 0)])), bmIron()));
  g.add(bmMesh(lkGeo('bmLegs', () => welded([0, 1, 2].map(i => curveTube([[.17, .3, 0], [.32, .34, 0], [.4, .16, 0], [.42, -.02, 0]], .034, .02, 16, 7).rotateY(i * 2.094)))), bmSteel()));
  if (big) for (let i = 0; i < 3; i++) { const f = bmMesh(lkGeo('bmFin', () => new THREE.BoxGeometry(.03, .34, .24)), bmRed()); f.position.set(Math.cos(i * 2.094 + 1) * .24, .62, Math.sin(i * 2.094 + 1) * .24); f.rotation.y = -(i * 2.094 + 1) + Math.PI / 2; g.add(f); }
  lamp.scale.setScalar(.07);
  lamp.castShadow = false;
  g.add(lamp);
  g.userData = { bit, lamp };
  return g;
}
function kegModel() {
  const g = new THREE.Group();
  g.add(bmMesh(lkGeo('bmKeg', () => lathe([[0, -.6], [.38, -.6], [.46, -.3], [.49, 0], [.46, .3], [.38, .6], [0, .6]], 28)), lkMat('bmWood', () => pbr('wood', '#b8763e'))));
  g.add(bmMesh(lkGeo('bmHoop', () => welded([-.42, -.18, .18, .42].map(y => new THREE.CylinderGeometry(.475 + (.18 - Math.abs(y)) * .1, .475 + (.18 - Math.abs(y)) * .1, .07, 28, 1, true).translate(0, y, 0)))), bmIron()));
  g.add(bmMesh(lkGeo('bmKegB', () => new THREE.CylinderGeometry(.5, .5, .2, 28, 1, true)), bmStripe()));
  return g;
}
LOOK.litbomb = () => inGroup(null, sized(roundBomb(), .21));
LOOK.sticky = () => { const g = roundBomb(bmGoo(), bmIron()); for (let i = 0; i < 7; i++) { const a = i * 2.4, b = bmMesh(G.sphL, bmGoo(), Math.cos(a) * .85, Math.sin(i * 1.9) * .7, Math.sin(a) * .85); b.scale.setScalar(.34); g.add(b); } return inGroup(null, sized(g, .18)); };
LOOK.cracker = () => { const a = bmMesh(lkGeo('bmCr', () => new THREE.CylinderGeometry(.06, .06, .24, 12)), bmRed()), b = bmMesh(lkGeo('bmCrE', () => welded([new THREE.CylinderGeometry(.064, .064, .035, 12).translate(0, .11, 0), new THREE.CylinderGeometry(.064, .064, .035, 12).translate(0, -.11, 0)])), bmPaint()), s = bmMesh(G.sphL, bmSpark(), 0, .19, 0); s.scale.setScalar(.03); return inGroup(null, a, b, s); };
LOOK.drill = () => { const g = drillModel(false); g.rotation.x = -Math.PI / 2; g.scale.setScalar(.8); return inGroup(null, g); };
LOOK.buster = () => { const g = drillModel(true); g.rotation.x = -Math.PI / 2; g.scale.setScalar(1.15); return inGroup(null, g); };
LOOK.cluster = () => { const g = roundBomb(bmIron(), bmStripe()); for (let i = 0; i < 6; i++) { const a = i * 1.047, b = bmMesh(G.sphL, bmPaint(), Math.cos(a) * .92, i % 2 ? .4 : -.4, Math.sin(a) * .92); b.scale.setScalar(.3); g.add(b); } return inGroup(null, sized(g, .27)); };

// ---- sparks, scorch and smoke
TRAIL.bomb = (x, y, z, v, big) => {
  P(x, y + .2, z, rnd(-1, 1), rnd(.4, 2), rnd(-1, 1), rnd(.2, .45), .035 * big, .008, 14, Math.random() < .5 ? EL.bomb.l2 : EL.fire.l, 1, { hdr: 4, grav: 5 });
  if (Math.random() < .4) P(x, y + .2, z, 0, rnd(.2, .6), 0, rnd(.4, .8), .1 * big, .36 * big, 2, [.5, .47, .42], .22, { add: 0, fin: .2 });
};
IMPACT.bomb = (p, s) => {
  burst(p, 12 * s, { spd: [2, 7 * s], life: [.25, .5], s0: .5 * s, s1: .1, tile: 3, c: EL.fire.l, c2: EL.bomb.l, hdr: 2.4, drag: 3, spin: 2 });
  burst(p, 14 * s, { spd: [5, 14 * s], life: [.2, .5], s0: .05, s1: .01, tile: 1, c: EL.bomb.l2, c2: EL.bomb.l, hdr: 4, str: .12, drag: 2 });
  burst(p, 6 * s, { spd: [.6, 2.4 * s], up: 1, life: [.6, 1.3], s0: .4 * s, s1: 1.3 * s, tile: 2, c: soot, a: .55, add: 0, drag: 2 });
};
DECALS.bomb = (g, blot, cracks) => {
  blot('#0a0806', 60, 78, 34);
  cracks('#050302', 13, 6);
  g.strokeStyle = 'rgba(8,6,4,.5)';
  g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const a = i * .2417 + Math.sin(i * 9) * .1, r = 78 + Math.abs(Math.sin(i * 5)) * 38; g.lineWidth = 3 + Math.abs(Math.sin(i * 3)) * 5; g.beginPath(); g.moveTo(Math.cos(a) * 40, Math.sin(a) * 40); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); }
};
// one explosion, about r metres across
function boomFx(p, r, n, bare) {
  const s = r / 3.3, up = n || UPV, q = p.clone().addScaledVector(up, .35), g = groundAt(p.x, p.z, p.y + .5, .05), low = p.y - g < 1.4;
  flash(v3(q.x, q.y + .5, q.z), '#ffb54a', 130 * s, .4, r * 4.5);
  bubble(q, r * .72, '#ffcf5a', .22);
  burst(q, Q ? 26 * s : 12 * s, { spd: [2, 9 * s], rad: .3 * s, life: [.3, .65], s0: 1.1 * s, s1: .2, tile: 3, c: EL.fire.l, c2: EL.bomb.l, hdr: 2.6, drag: 3.6, spin: 2, up: 1.5 });
  burst(q, 20 * s, { spd: [8, 20 * s], life: [.25, .6], s0: .06, s1: .01, tile: 1, c: EL.bomb.l2, c2: EL.bomb.l, hdr: 5, str: .11, drag: 1.6 });
  burst(q, Q ? 15 * s : 7 * s, { spd: [1, 4.5 * s], rad: .4 * s, up: 1.6, life: [.9, 1.9], s0: .7 * s, s1: 2.2 * s, tile: 2, c: soot, c2: [.13, .11, .1], a: .62, add: 0, drag: 2.2, spin: .5 });
  if (low) {
    const f = v3(p.x, g, p.z);
    shock(f, r * 1.12, '#ffc24a', .4);
    if (!bare) decal(f, r * .62, 'bomb', 11);
    burst(v3(p.x, g + .2, p.z), 12 * s, { spd: [3, 8 * s], flat: .1, life: [.5, 1], s0: .4, s1: 1.5 * s, tile: 2, c: dust, a: .4, add: 0, drag: 3 });
  }
  debris(q, Math.round(5 * s), 6, .13, '#3a332c');
  shakeAt(p, Math.min(1.2, .34 * s), 14 + r * 4);
  if (r > 3) wave(q, Math.min(2.2, .6 * s), .45);
  sfx('bomb_i', p, r > 5 ? 1.8 : r > 3 ? 1.05 : .75, r > 3 ? rnd(.92, 1.06) : rnd(1.15, 1.35));
  if (r > 3.8) sfx('boom', p, .4 * s, 1.1);
}

// ============================================================ GOING OFF
// p: where. n: which way the surface it lies on faces. The caster's machine decides who was caught
function blast(c, p, n, o = {}) {
  const { sp, e } = c, R = (o.r || sp.splash) * (1 + .05 * (c.rk - 1)), dmg = o.dmg || sp.dmg, kb = o.kb || sp.kb || 6, up = n || UPV, from = p.clone().addScaledVector(up, .3);
  boomFx(p, R, up, o.deep && up.y > .5);
  if (HIT_LOOK[sp.id] && sp.litter !== 0) HIT_LOOK[sp.id](p.clone(), 1, true);
  if (c.own) for (const u of foes(e.team)) {
    const q = midOf(u), D = Math.max(0, q.distanceTo(p) - .4);
    if (D > R || !(D < .9 || o.deep && D < R * .7 || exposed(from, u, q))) continue;
    ctxHurt(c, u, dmg * lerp(1, .45, clamp((D / R - .3) / .7, 0, 1)), { st: sp.st, kb: away(u, p, kb * lerp(1, .6, D / R), kb * .55) });
  }
  // his own bombs never hurt him, but they do throw him
  if (e.local && !e.dead && !e.bot && sp.kind !== 'keg' && !carrying(e) && !has(e, 'freeze') && !has(e, 'float')) {
    const q = v3(e.pos.x, e.pos.y + .9, e.pos.z), v = q.sub(p), D = v.length();
    if (D < R * .95) {
      const k = lerp(1, .55, D / R);
      v.y = 0;
      if (v.lengthSq() > .01) v.normalize();
      e.vel.x += v.x * 10 * k;
      e.vel.z += v.z * 10 * k;
      e.vel.y = Math.max(e.vel.y, 13 * k);
      e.g = false;
      e.jumps = 0;
      e.kbT = T + .3;
      if (e.dash) e.dash = null;
    }
  }
  setOffNear(e, p, R);
}

// ---- bombs with a fuse. stepShots in 80_game.js hands them over to this. Returns false once the bomb is gone
const fuseOf = (sp, i) => sp.fuse + (sp.stagger || 0) * i;
// the ring that shows how far a lit bomb will reach: green if it is ours, red if it is not
function reachRing(s) {
  const col = sideCol(s.team), o = new THREE.Mesh(lkGeo('bmRg', () => new THREE.RingGeometry(.955, 1, 64).rotateX(-Math.PI / 2)), lkMat('bmRg' + col, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.6), transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })));
  o.renderOrder = 10;
  return addLive(o, s.life + .1, () => {
    const g = groundAt(s.p.x, s.p.z, s.p.y + .3, .05), R = s.sp.splash * (1 + .05 * (s.c.rk - 1));
    o.visible = g > s.p.y - 2.5;
    o.position.set(s.p.x, g + .1, s.p.z);
    o.scale.setScalar(R * Math.min(1, .4 + s.shown * 4));
  });
}
function stepBomb(s, dt) {
  const sp = s.sp, rad = sp.r, hurry = clamp(1 - s.life / fuseOf(sp, s.n), 0, 1);
  s.life -= dt;
  s.age += dt;
  s.shown = (s.shown || 0) + (s.ring ? dt : 0);
  if (s.v.lengthSq() > 5) s.rest = s.stuck = false;   // something threw it: a gust, a parry, a tentacle
  if (s.on) {   // clinging to somebody
    if (alive(s.on)) s.p.set(s.on.pos.x, s.on.pos.y, s.on.pos.z).add(s.off); else { s.on = null; s.v.set(0, 1, 0); }
  } else if (s.stuck) floorCarry(s.p);
  else if (s.rest) {
    floorCarry(s.p);
    if (s.p.y - rad - groundAt(s.p.x, s.p.z, s.p.y + .3, .02) > .15) s.rest = false;   // the floor went away
  }
  if (!s.on && !s.stuck && !s.rest) {
    s.v.y -= sp.g * dt;
    const n = Math.ceil(s.v.length() * dt / .35) || 1, h = dt / n, a = v3(), b = v3();
    for (let i = 0; i < n; i++) {
      a.copy(s.p);
      b.copy(a).addScaledVector(s.v, h);
      if (DOORS.length && doorShot(s, b, h)) a.copy(s.p);   // the Riftwalker's doors
      const f = ray(a, b, rad);
      let nrm = null;
      if (f < 1) {
        nrm = RH.n.clone();
        const wall = RH.c;
        b.lerpVectors(a, b, Math.max(0, f)).addScaledVector(nrm, .015);
        if (sp.plant && wall && wall.still && onSpawn(b)) { noTrapHere(s.c); fxImpact('bomb', b, .5); sfx('fizzle', b, 1); return false; }
        if (sp.plant && wall && wall.still) { plantDrill(s.c, b.clone().addScaledVector(nrm, -rad), nrm, 0); return false; }
        if (sp.stick) { s.stuck = true; s.v.set(0, 0, 0); s.p.copy(b); sfx('splat', b, .8, 1.2); showReach(s); break; }
        const k = s.v.dot(nrm), hard = Math.abs(k);
        s.v.addScaledVector(nrm, -(1 + sp.bnc) * k).multiplyScalar(nrm.y > .7 ? 1 : .8);
        if (nrm.y > .7) { s.v.x *= .42; s.v.z *= .42; s.v.y = Math.min(s.v.y, 4.5); }   // floors take most of the speed out of it, so it stays near where it was thrown
        if (hard > 2) sfx('clunk', b, clamp(hard / 14, .15, .7), sp.r > .15 ? 1 : 1.6);
        if (nrm.y > .7) { showReach(s); if (s.v.length() < 1.7) { s.rest = true; s.v.set(0, 0, 0); s.p.copy(b); break; } }
      }
      if (curtainStops(s, a, b)) { s.v.multiplyScalar(-.3); b.copy(a); }
      for (const D of domes) if (D.team !== s.team && D.u > T && a.distanceTo(D.p) > D.r && b.distanceTo(D.p) <= D.r) { D.hit = 1; const out = a.clone().sub(D.p).normalize(); s.v.addScaledVector(out, -1.5 * s.v.dot(out)); b.copy(a); }
      for (const q of guards) if (q.team !== s.team && q.u > T && q.block < T && b.distanceTo(q.p) < (q.r || 3.7)) { q.block = T + .3; q.swat(b); s.v.copy(b).sub(q.p).setY(0).normalize().multiplyScalar(9).setY(5); s.hit.clear(); }
      for (const u of foes(s.team)) {
        if (s.hit.has(u) || segUnit(a, b, u, rad) < 0) continue;
        if (parryShot(s, u)) { s.hit.clear(); b.copy(s.p); break; }
        s.hit.add(u);
        if (sp.stick) { s.on = u; s.off = b.clone().sub(u.pos); s.v.set(0, 0, 0); s.life = Math.max(s.life, .55); sfx('splat', b, 1); showReach(s); break; }
        s.v.multiplyScalar(-.12);   // it thumps into them and drops at their feet
        s.v.y = 1;
        if (!sp.plant) s.life = Math.min(s.life, .35 + (sp.stagger || 0) * s.n);   // the knock shortens the fuse
        sfx('clunk', b, .6, .8);
        break;
      }
      s.p.copy(b);
      if (s.on) break;
    }
  }
  if (s.p.y < -16) return false;
  // it rolls while it moves, and swells and ticks faster as the end comes
  const q = s.m.userData.q, beat = .5 + .5 * Math.sin(s.age * (9 + 46 * hurry * hurry)), V = s.v.length();
  s.m.position.copy(s.p);
  if (sp.plant) { if (V > .5) s.m.lookAt(_n.copy(s.p).add(s.v)); q.rotation.z += dt * 14; }
  else if (V > .3) { _n.set(s.v.z, 0, -s.v.x).normalize(); q.rotateOnWorldAxis(_n, V * dt / Math.max(.2, rad)); }
  q.scale.setScalar(1 + .16 * beat * hurry);
  s.fx += dt * (sp.count ? 26 : 60);
  while (s.fx > 1) { s.fx--; fxTrail(sp.el, s.p, s.v, sp.r > .15 ? 1.2 : .8); }
  if (s.n === 0) holdLight(s, s.p, FUSE_C, 9 + 16 * beat * hurry, 6);
  if (!sp.plant && s.age > (s.tick || .2)) { s.tick = s.age + lerp(.24, .08, hurry); if (s.n === 0) sfx('fusetick', s.p, .5, 1 + hurry * .5); }
  if (s.life > 0) return true;
  if (sp.plant) { fxImpact('bomb', s.p.clone(), .5); return false; }   // it never found anything to drill into
  blast(s.c, s.p.clone(), UPV);
  if (sp.litter) {
    const small = Object.assign({}, s.c, { sp: Object.assign({}, sp, { litter: 0, fuse: .7, stagger: .07, splash: 2.2, dmg: sp.dmg * .5, r: .1, g: 17, bnc: .45, kb: 4, look: 'cracker', count: sp.litter }) });
    for (let i = 0; i < sp.litter; i++) { const a = i / sp.litter * 6.283 + .4; addShot(small, s.p.clone().add(v3(0, .3, 0)), v3(Math.cos(a) * 4.6, 6.5, Math.sin(a) * 4.6), i); }
  }
  return false;
}
function showReach(s) { if (!s.ring && !s.sp.plant) s.ring = reachRing(s); }

// ============================================================ DRILLS: they dig in, and then they wait
const CHARGES = [], WARN = .75;   // WARN: how long a drill flashes before the hole opens. Long enough to jump clear, if you are quick
const chargesOf = e => CHARGES.filter(q => q.e === e && !q.gone);
// late: seconds before it starts to dig, for the ones that fall from the sky
function plantDrill(c, p, n, late) {
  const { sp, e } = c, big = !!sp.wait, o = drillModel(big), size = big ? 1.5 : 1.15, armed = T + late + (sp.arm || .5), mine = chargesOf(e).filter(q => q.sp.trip);
  if (sp.trip && mine.length >= 3) mine[0].gone = true;
  const q = { c, sp, e, p, n: n.clone(), armed, u: T + late + (sp.stay || 9), at: sp.wait ? T + late + sp.wait : 0, seen: 0, gone: false };
  o.scale.setScalar(size);
  o.quaternion.setFromUnitVectors(UPV, n);
  CHARGES.push(q);
  const col = sideCol(e.team), ring = new THREE.Mesh(lkGeo('bmRg', () => new THREE.RingGeometry(.955, 1, 64).rotateX(-Math.PI / 2)), lkMat('bmRg' + col, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.6), transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })));
  ring.renderOrder = 10;
  ring.quaternion.copy(o.quaternion);
  ring.position.copy(p).addScaledVector(n, .09);
  // the warning: the drill itself flashes, and so does exactly the ground or wall that is about to go
  const spot = new THREE.Mesh(lkGeo('bmSpot', () => new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })), glare = new THREE.Mesh(G.sph, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .9 }));
  spot.material.own = glare.material.own = true;
  spot.renderOrder = 11;
  spot.quaternion.copy(o.quaternion);
  spot.position.copy(p).addScaledVector(n, .12);
  spot.scale.setScalar(sp.hole);
  glare.scale.set(.27, .36, .27);
  glare.position.y = .36;
  o.add(glare);
  const white = new THREE.Color('#ffffff').multiplyScalar(3), red = new THREE.Color('#ff2a0a').multiplyScalar(2.6);
  const grp = new THREE.Group();
  grp.add(o, ring, spot);
  const L = addLive(grp, late + (sp.stay || 9) + 1, (k, dt) => {
    const t0 = armed - (sp.arm || .5), dig = clamp((T - t0) / (sp.arm || .5), 0, 1), hot = q.seen || q.at, left = q.at ? q.at - T : 1, rate = hot ? 34 : 4.4;
    grp.visible = T >= t0 - .02;
    o.position.copy(p).addScaledVector(n, .34 * size * (1 - dig) - .02);
    o.userData.bit.rotation.y -= dt * (dig < 1 || q.at ? 40 : 0);
    o.userData.lamp.scale.setScalar(.07 * (Math.sin(T * rate) > .2 ? 1.7 : .7));
    const due = q.seen ? q.seen - T : q.at ? q.at - T : 9, warn = dig >= 1 && due < WARN, on = warn && Math.sin((WARN - due) * (18 + 26 * clamp(1 - due / WARN, 0, 1))) > -.1;
    spot.visible = warn;
    glare.visible = on;
    if (warn) { spot.material.color.copy(on ? white : red); spot.material.opacity = on ? .85 : .4; if (on !== q.lit) { q.lit = on; if (on) { flash(_n.copy(p).addScaledVector(n, .8), '#ffffff', 70, .12, 9); sfx('beep', p, 1, 1.7); } } }
    if (hot && dig >= 1) o.position.addScaledVector(_n.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)), .02);
    ring.scale.setScalar(Math.max(.01, (sp.trip || sp.splash * .5) * dig * (1 + .03 * Math.sin(T * rate))));
    if (dig > 0 && (dig < 1 || q.at) && Math.random() < dt * 60) { const w = v3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).addScaledVector(n, 1.6).normalize(); P(p.x, p.y, p.z, w.x * 5, w.y * 5 + 1, w.z * 5, rnd(.2, .5), .05, .01, 1, EL.bomb.l2, 1, { hdr: 4, str: .1, grav: 9 }); P(p.x, p.y, p.z, w.x * 2, w.y * 2, w.z * 2, rnd(.4, .8), .15, .6, 2, dust, .4, { add: 0, drag: 2 }); }
    if (Math.sin(T * rate) > .2) holdLight(q, _n.copy(p).addScaledVector(n, .7), '#ff3a1a', hot ? 20 : 7, 5);
    if (left < 0) q.at = T + .05;   // word from the caster's machine is on its way
  });
  zones.push({ custom: true, buzz: 0, beep: 0, step() {
    if (q.gone || T > q.u) { q.gone = true; L.dead = true; CHARGES.splice(CHARGES.indexOf(q), 1); if (!q.blown) { fxImpact('bomb', p.clone().addScaledVector(n, .3), .4); sfx('fizzle', p, .8); } return false; }
    if (n.y > .5) { floorCarry(p); ring.position.copy(p).addScaledVector(n, .09); spot.position.copy(p).addScaledVector(n, .12); }
    if (T < armed - (sp.arm || .5)) return true;
    if (!this.buzz) { this.buzz = 1; sfx('drillin', p, big ? 1.3 : 1); }
    if (T < armed) return true;
    if (T > this.beep) { this.beep = T + (q.seen || q.at ? .09 : 1.6); sfx('beep', p, q.seen || q.at ? .8 : .3, q.seen ? 1.3 : 1); }
    if (!c.own) {   // everybody hears it wake up, but only the caster's machine decides
      if (sp.trip && !q.seen && tripped(q)) q.seen = T + WARN;
      return true;
    }
    if (q.seen ? T > q.seen : sp.wait && T > q.at) { q.seen = 0; q.at = q.at && T + 9; tellBlow(q); return true; }
    if (sp.trip && !q.seen && tripped(q)) { q.seen = T + WARN; sfx('beep', p, 1, 1.6); }
    return true;
  } });
  return q;
}
// has an enemy come close? One on the far side of a thin wall counts, if they are right behind it
function tripped(q) {
  const from = q.p.clone().addScaledVector(q.n, .45);
  for (const u of foes(q.e.team)) {
    const m = midOf(u), D = Math.min(m.distanceTo(q.p), Math.hypot(u.pos.x - q.p.x, u.pos.y + .2 - q.p.y, u.pos.z - q.p.z));
    if (D < q.sp.trip && (D < 1.7 || los(from, m))) return true;
  }
  return false;
}
// other bombs set drills off
function setOffNear(e, p, R) { for (const q of chargesOf(e)) if (q.sp.trip && !q.seen && T > q.armed && q.p.distanceTo(p) < R) q.seen = T + .45; }
const tellBlow = q => bcast('blow', [q.e.id, q.sp.i, q.c.rk, +q.c.pw.toFixed(3), r2(q.p.x), r2(q.p.y), r2(q.p.z), +q.n.x.toFixed(3), +q.n.y.toFixed(3), +q.n.z.toFixed(3)]);
// a drill goes off, or The Big One does: sent by the caster's machine, so that the same hole opens at the same moment for everybody
SHAPE.blow = span(0, 9);
OWN.add('blow');
EV.blow = d => {
  const e = ents.get(d[0]), sp = SPELLS[SPELL_IDS[d[1]]];
  if (!e || !sp || !sp.hole) return;
  const p = v3(d[4], d[5], d[6]), n = v3(d[7], d[8], d[9]), rk = clamp(d[2], 1, 3), c = { e, sp, rk, pw: clamp(d[3], .2, 12), own: e.local };
  if (Math.abs(n.length() - 1) > .1) return;
  // whichever of his is closest to the spot is the one that went off
  const L = CHARGES.filter(q => q.e === e && q.sp.i === sp.i && !q.gone).sort((a, b) => a.p.distanceTo(p) - b.p.distanceTo(p));
  if (L[0] && L[0].p.distanceTo(p) < 3) L[0].gone = L[0].blown = true;
  const b = openBore(p, n, sp.hole * (1 + .08 * (rk - 1)), Math.abs(n.y) > .5 && sp.sink || sp.deep, sp.open + rk - 1);
  blast(c, p, n, { deep: 1 });
  if (!b) return;
  for (const D of [...DOORS]) if (D.p.distanceTo(p) < b.r + 1) shutDoor(D);   // a door goes with the wall it was in
  const col = MAPS[W.map].rock, big = sp.hole > 3;
  sfx('stonebreak', p, big ? 2 : 1.4);
  for (const s of b.through && b.ax.y === 0 ? [0, b.thick] : [0]) {
    const q = b.p.clone().addScaledVector(b.ax, s), w = b.ax.clone().multiplyScalar(s ? 1 : -1);
    debris(q, big ? 26 : 13, big ? 11 : 7, big ? .34 : .24, col);
    burst(q, big ? 26 : 13, { spd: [3, big ? 11 : 8], dir: w, spread: .8, life: [.7, 1.5], s0: .7, s1: big ? 3.4 : 2.1, tile: 2, c: dust, c2: [.24, .2, .17], a: .5, add: 0, drag: 2.6 });
    burst(q, big ? 40 : 20, { spd: [4, big ? 15 : 10], dir: w, spread: .9, life: [.5, 1.1], s0: .14, s1: .08, tile: 10, c: [.36, .3, .26], a: 1, add: 0, grav: 14, spin: 9 });
  }
};

// ---- Detonator
KIND.detonate = c => {
  const { e, sp } = c, L = chargesOf(e), S = shots.filter(s => s.sp.fuse && s.c.e === e);
  sfx('plunger', e.pos, 1.2);
  S.forEach((s, i) => { if (!s.sp.plant) s.life = Math.min(s.life, .02 + i * .05); });
  L.forEach((q, i) => { if (!q.seen && q.sp.trip) q.seen = T + .45 + i * .12; });
  if (L.length || S.length) return;
  if (e === me) ui.banner('', 'Nothing to set off yet', 1.2);
  if (c.own) for (const k in SLOTS) if (e.build.slots[k] === sp.id) e.cd[k] = T + .5;   // no charge for trying
};

// ---- Rolling Keg
KIND.keg = (c, o, dir) => {
  const { sp, e } = c, f = flatDir(dir), p = e.pos.clone().addScaledVector(f, .9), k = kegModel(), roll = new THREE.Group(), D = sp.dur, yaw = Math.atan2(f.x, f.z), rad = .5, v = { x: f.x * sp.speed, z: f.z * sp.speed, y: 0 };
  k.rotation.z = Math.PI / 2;
  roll.add(k);
  const turn = new THREE.Group();
  turn.rotation.y = yaw;
  turn.add(roll);
  p.y = groundY(p.x, p.z, e.pos.y);
  const L = addLive(turn, D + .5);
  const s = { sp, c, p: v3(), team: e.team, life: D, shown: 0 };
  s.ring = reachRing(s);
  sfx('keg', p, 1.2);
  zones.push({ c, custom: true, u: T + D, fx: 0, step(dt) {
    let hit = T > this.u;
    const from = v3(p.x, p.y + rad + .1, p.z), to = v3(p.x + v.x * dt + Math.sign(v.x) * .02, p.y + rad + .1, p.z + v.z * dt), u = v3(v.x, v.y, v.z);
    if (DOORS.length && doorMove(from, to, u, dt)) {   // it rolls in at one of the Riftwalker's doors and out of the other
      p.set(from.x, from.y - rad - .1, from.z);
      v.x = u.x;
      v.y = u.y;
      v.z = u.z;
      turn.rotation.y = Math.atan2(v.x, v.z);
    }
    const w = ray(from, to, rad * .7);
    if (w < 1) hit = true;   // a wall
    else { p.x = to.x; p.z = to.z; }
    const g = groundAt(p.x, p.z, p.y + .6, .1);
    v.y -= GRAV * dt;
    p.y += v.y * dt;
    if (p.y <= g) { p.y = g; v.y = 0; }
    if (p.y < -14) { L.dead = s.ring.dead = true; return false; }
    s.p.set(p.x, p.y + .3, p.z);
    s.shown += dt;
    roll.rotation.x += Math.hypot(v.x, v.z) * dt / rad;
    turn.position.set(p.x, p.y + rad, p.z);
    fxTrail('bomb', v3(p.x, p.y + rad, p.z), v3(), 1.5);
    holdLight(this, s.p, FUSE_C, 14, 7);
    for (const u of foes(e.team)) if (Math.hypot(u.pos.x - p.x, u.pos.z - p.z) < rad + .75 && Math.abs(u.pos.y - p.y) < 1.7) hit = true;
    if (!hit) return true;
    L.dead = s.ring.dead = true;
    blast(c, v3(p.x, p.y + .4, p.z), UPV);
    debris(v3(p.x, p.y + .6, p.z), 14, 8, .2, '#8a5a30');
    return false;
  } });
};

// ---- Carpet Run
KIND.carpet = (c, o, dir) => {
  const { sp, e } = c, f = flatDir(dir), p0 = e.pos.clone();
  let y = p0.y;
  sfx('whistle', p0, 1.3);
  for (let i = 0; i < sp.n; i++) {
    const q = v3(p0.x + f.x * (3.4 + i * sp.gap), 0, p0.z + f.z * (3.4 + i * sp.gap)), g = groundAt(q.x, q.z, y + 4.5, .1);
    if (g < -5) continue;
    y = q.y = g;
    after(i * .11, () => {
      const b = sized(roundBomb(), .34), fall = .5, lie = .34, s = { sp, c, p: q, team: e.team, life: fall + lie, shown: 0 };
      b.rotation.set(Math.PI + i, i, 0);
      s.ring = reachRing(s);
      const L = addLive(b, fall + lie, k => { tileSurface(q); const t = k * (fall + lie), d = clamp(t / fall, 0, 1), z = Math.max(0, t - fall); s.shown = t; b.position.set(q.x, q.y + .34 + (1 - d * d) * 20 + Math.abs(Math.sin(z / lie * 3.14)) * .5 * (z > 0 ? 1 : 0), q.z); b.scale.setScalar(.34 * (1 + .2 * Math.sin(z * 50) * (z > 0 ? 1 : 0))); if (d < 1) fxTrail('bomb', b.position, v3(), 1.3); });
      after(fall, () => sfx('clunk', q, .8, .7));
      after(fall + lie, () => { L.dead = true; tileSurface(q); blast(c, v3(q.x, q.y + .2, q.z), UPV); });
    });
  }
};

// ---- Sandbags
KIND.sandbags = (c, o, dir, t) => {
  const { sp, e } = c, f = flatDir(dir), yaw = Math.atan2(f.x, f.z), D = clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), 2.4, 8), p = e.pos.clone().addScaledVector(f, D), w = sp.w * (1 + .12 * (c.rk - 1)), dur = sp.dur * (1 + .15 * (c.rk - 1));
  p.y = groundY(p.x, p.z, e.pos.y + 1);
  W.temp.push(Object.assign(boxCol(p.x, p.y - .5, p.z, w, sp.h + .5, 1), { u: T + dur, c: Math.cos(yaw), s: Math.sin(yaw) }));
  const g = new THREE.Group(), rows = 5, bagH = sp.h / rows, m = lkMat('bmBag', () => pbr('cloth', '#a89670')), geo = lkGeo('bmBagG', () => {
    const q = new RoundedBoxGeometry(1, 1, 1, 3, .42), a = q.attributes.position;   // its own rounded normals are kept: worked out again, every little face would show
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); a.setY(i, a.getY(i) * (1 + .22 * (1 - 4 * x * x)) + .05 * Math.sin(x * 9 + z * 5)); }
    return q;
  }), wide = .88, R = seeded(41), at = [];
  for (let y = 0; y < rows; y++) { const n = Math.round(w / wide) - (y % 2), z0 = y === rows - 1 ? [0] : [-.24, .24]; for (let i = 0; i < n; i++) for (const z of z0) at.push([(i - (n - 1) / 2) * wide + (R() - .5) * .07, (y + .5) * bagH, z + (R() - .5) * .06, (R() - .5) * .16]); }
  const bags = new THREE.InstancedMesh(geo, m, at.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), E = new THREE.Euler();
  at.forEach(([x, y, z, r], i) => bags.setMatrixAt(i, M.compose(v3(x, y, z), q.setFromEuler(E.set(r * .4, r, r * .5)), v3(wide * 1.06, bagH * 1.12, .56))));
  bags.frustumCulled = false;
  g.add(bags);
  g.rotation.y = yaw;
  standing(g, p, dur, .3, .45, sp.h + .5);
  sfx('sand', p, 1.3);
  shakeAt(p, .25);
  for (let i = -2; i <= 2; i++) burst(v3(p.x + Math.cos(yaw) * i * w / 5, p.y + .2, p.z - Math.sin(yaw) * i * w / 5), 5, { spd: [1, 3], life: [.5, 1.1], s0: .4, s1: 1.3, tile: 2, c: dust, a: .5, add: 0, drag: 2, up: 1 });
  for (const u of ents.values()) if (u.local && !u.dead) pushOut(u.pos, PR, u.pos.y + .1, u.pos.y + PH);
};

// ---- Smoke Bomb
KIND.smoke = c => {
  const { sp, e } = c, p = e.pos.clone(), r = sp.r * (1 + .06 * (c.rk - 1)), dur = sp.dur * (1 + .1 * (c.rk - 1));
  sfx('smoke', p, 1.4);
  shock(p, r, '#e8e2d2', .5);
  burst(v3(p.x, p.y + .5, p.z), Q ? 34 : 16, { spd: [2, 9], flat: .35, rad: .5, up: 1, life: [1, 2], s0: 1, s1: 3.2, tile: 2, c: [.62, .6, .56], c2: [.4, .39, .37], a: .7, add: 0, drag: 3.2, spin: .4 });
  zones.push({ c, custom: true, u: T + dur, fx: 1, step(dt) {
    for (const u of ents.values()) if (u.team === e.team && !u.dead && T - (u.lastCast || -9) > 1 && Math.hypot(u.pos.x - p.x, u.pos.z - p.z) < r && Math.abs(u.pos.y - p.y) < 3.5) u.st.hidden = { u: T + .15, v: 1 };
    this.fx += dt * (Q ? 26 : 12) * (T > this.u - 1 ? .4 : 1);
    while (this.fx > 1) { this.fx--; const a = rnd(6.283), q = Math.sqrt(Math.random()) * r, k = rnd(.38, .62); P(p.x + Math.cos(a) * q, p.y + rnd(.2, 2.3), p.z + Math.sin(a) * q, -Math.sin(a) * .5, rnd(.02, .3), Math.cos(a) * .5, rnd(1.4, 2.4), rnd(1.3, 1.9), rnd(2.2, 2.9), 2, [k, k * .97, k * .92], .6, { add: 0, fin: .3, spin: rnd(-.3, .3) }); }
    return T < this.u;
  } });
};

// ---- The Big One
const bigNumber = n => lkMat('bmNo' + n, () => new THREE.SpriteMaterial({ map: cvTex(128, 128, g => { g.clearRect(0, 0, 128, 128); g.font = '900 104px Arial Black,Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#2a1500'; g.strokeText(n, 64, 68); g.fillStyle = '#ffd23a'; g.fillText(n, 64, 68); }), transparent: true, depthWrite: false, depthTest: false }));
function bigBomb() {
  const g = roundBomb(bmIron(), bmStripe()), eye = lkMat('bmEye', () => gm('#ffc400', 3));
  for (const s of [-1, 1]) for (const y of [-1, 1]) { const o = bmMesh(lkGeo('bmFace', () => { const h = new THREE.Shape(); h.moveTo(-.2, .1); h.lineTo(.2, .02); h.lineTo(.14, -.12); h.lineTo(-.12, -.1); return new THREE.ExtrudeGeometry(h, { depth: .06, bevelEnabled: false }); }), eye, s * .34, .34, y * .86); o.scale.set(-s * y, 1, 1); o.position.z = y * .84; o.rotation.y = (y < 0 ? Math.PI : 0) + s * y * .38; o.material = eye; o.castShadow = false; g.add(o); }
  eye.side = THREE.DoubleSide;
  return g;
}
KIND.bigone = (c, o, dir, t) => {
  const { sp, e } = c, fall = .62, b = bigBomb(), size = 1.9, D = fall + sp.fuse, s = { sp, c, p: v3(t.x, t.y + .3, t.z), team: e.team, life: D + .4, shown: 0 }, no = new THREE.Sprite(bigNumber(3));
  sfx('whistle', t, 1.8, .6);
  s.ring = reachRing(s);
  groundZone(t, sp.splash, 'bomb', D);
  no.renderOrder = 23;
  const grp = new THREE.Group();
  b.rotation.y = Math.atan2(e.pos.x - t.x, e.pos.z - t.z);
  grp.add(b, no);
  const q = { c, sp, e, p: v3(t.x, t.y, t.z), n: v3(0, 1, 0), armed: T + 99, u: T + D + 2, gone: false };
  CHARGES.push(q);
  const L = addLive(grp, D + 2, (k, dt) => {
    const w = k * (D + 2), d = clamp(w / fall, 0, 1), z = Math.max(0, w - fall), h = clamp(z / sp.fuse, 0, 1), sq = d < 1 ? 0 : Math.exp(-z * 7) * Math.sin(z * 26) * .2, n = Math.min(3, Math.ceil((sp.fuse - z) / sp.fuse * 3)), f = 1 - ((sp.fuse - z) / sp.fuse * 3) % 1;
    s.shown = w;
    grp.position.set(t.x, t.y + (1 - d * d) * 42, t.z);
    const pulse = 1 + .07 * h * Math.sin(z * (8 + 30 * h));
    b.scale.set(size * pulse * (1 + sq), size * pulse * (1 - sq), size * pulse * (1 + sq));
    b.position.y = size * .96;
    no.visible = z > 0 && n > 0;
    if (no.visible) { no.material = bigNumber(n); no.position.y = size * 2 + 2.1; no.scale.setScalar(2.4 * (1 + .7 * Math.pow(1 - f, 6))); }
    _p.set(FUSE_END[0], FUSE_END[1], FUSE_END[2]).multiplyScalar(size).applyAxisAngle(UPV, b.rotation.y).add(grp.position);
    _p.y += size * .96;
    for (let i = 0; i < 2; i++) P(_p.x, _p.y, _p.z, rnd(-3, 3), rnd(0, 4), rnd(-3, 3), rnd(.2, .5), .09, .02, 14, i ? EL.bomb.l2 : EL.fire.l, 1, { hdr: 4, grav: 9 });
    holdLight(q, _p, FUSE_C, 40, 14);
    if (d < 1) shakeAt(t, dt * 2, 40);
  });
  after(fall, () => { sfx('clunk', t, 2.2, .45); sfx('boom', t, .5, 1.3); shakeAt(t, .7, 40); shock(t, 5, '#e8d8b0', .5); burst(v3(t.x, t.y + .3, t.z), 22, { spd: [4, 10], flat: .1, life: [.6, 1.1], s0: .6, s1: 2, tile: 2, c: dust, a: .5, add: 0, drag: 3 }); decal(t, 2.4, 'bomb', 6); });
  for (let i = 0; i < 3; i++) after(fall + sp.fuse / 3 * i, () => sfx('countdown', t, 1.5, 1 + i * .12));
  zones.push({ c, custom: true, end: T + D, told: false, step() {
    if (q.gone || T > q.u) { L.dead = s.ring.dead = true; CHARGES.splice(CHARGES.indexOf(q), 1); return false; }
    if (T > this.end && c.own && !this.told) { this.told = true; tellBlow(q); }
    return true;
  } });
};

// ---- Swiss Cheese
KIND.cheese = (c, o, dir, t, R) => {
  const { sp } = c, a0 = R() * 6.283;
  sfx('whistle', t, 1.6, .8);
  groundZone(t, sp.r + 1.5, 'bomb', sp.wait + .8);
  for (let i = 0; i < sp.n; i++) {
    const a = a0 + i / sp.n * 6.283, r = i ? sp.r * (.55 + .4 * R()) : 0, x = t.x + Math.cos(a) * r, z = t.z + Math.sin(a) * r, g = groundAt(x, z, t.y + 5, .1), late = .35 + i * .1;
    if (g < -5 || onSpawn(v3(x, g, z))) continue;
    const p = v3(x, g, z), d = drillModel(true);
    d.scale.setScalar(1.5);
    addLive(d, late, k => { d.position.set(x, g + (1 - k * k) * 34 + .5, z); d.userData.bit.rotation.y = k * -60; fxTrail('bomb', d.position, v3(), 2); });
    after(late, () => { fxImpact('bomb', v3(x, g + .2, z), .8); sfx('clunk', p, 1.1, .8); shakeAt(p, .2); });
    plantDrill(Object.assign({}, c, { sp: Object.assign(Object.create(sp), { wait: sp.wait - i * .1 + i * .13, arm: .3 }) }), p, UPV, late);
  }
};

// ============================================================ SMALL THINGS
CAST_FX.bomb = (c, o) => { if (c.sp.kind === 'bolt') sfx('fuselit', o, .8, rnd(.95, 1.1)); };
CAST_FX.blastplate = c => {
  const { sp, e } = c, g = new THREE.Group(), n = 5;
  for (let i = 0; i < n; i++) { const b = new THREE.Group(), q = bmMesh(lkGeo('bmPl', () => new RoundedBoxGeometry(.5, .72, .1, 2, .04)), bmStripe()), r = bmMesh(lkGeo('bmPlR', () => welded([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => new THREE.SphereGeometry(.035, 8, 6).translate(x * .19, y * .29, .06)))), bmSteel()), l = bmMesh(G.sphL, bmLamp(), 0, 0, .07); l.scale.setScalar(.055); b.add(q, r, l); g.add(b); }
  addLive(g, sp.dur, k => {
    const s = k * sp.dur, inn = 1 - Math.pow(1 - Math.min(1, s * 4), 3), end = Math.max(0, k - .75) * 4;
    g.visible = e.shieldU > T && e.shield > 0 && !e.dead && !seeFp(e);
    g.position.copy(e.model.root.position);
    g.children.forEach((q, i) => { const a = T * 1.1 + i / n * 6.283, r = 1 + (1 - inn) * 1.6 + end * .12 * Math.sin(T * 40); q.position.set(Math.cos(a) * r, 1.15 + (i % 2) * .2, Math.sin(a) * r); q.rotation.y = Math.PI / 2 - a; q.scale.setScalar(Math.max(.01, inn)); });
  });
};
CAST_FX.bombjump = c => { boomFx(v3(c.e.pos.x, c.e.pos.y + .1, c.e.pos.z), 3.2); };

// the drills and the inside of a hole, for the graphics card to get ready before the fight
function readyDrills() {
  const g = new THREE.Group(), rock = new THREE.Mesh(borePlug({ s: 1, r: 1, ax: v3(0, -1, 0) }), boreRock());
  rock.receiveShadow = true;
  g.add(drillModel(true), rock, new THREE.InstancedMesh(G.rock[1], lkMat('boreRub', () => pbr('rock', '#8d7f74', { flatShading: true })), 2));
  for (const k of ['litbomb', 'sticky', 'cracker', 'cluster']) g.add(LOOK[k]());
  for (const n of [1, 2, 3]) g.add(new THREE.Sprite(bigNumber(n)));
  return g;
}

// ---- computer wizards. They set traps, press the button when somebody is standing in the wrong place, and get out of the way of what is ticking
Object.assign(BOT_USE, {
  keg: (e, t, s, dist) => dist < 19 && Math.abs(t.pos.y - e.pos.y) < 1.4,
  carpet: (e, t, s, dist) => dist > 3 && dist < 20 && Math.abs(t.pos.y - e.pos.y) < 3,
  sandbags: (e, t, s, dist, low) => low && dist > 7,
  smoke: (e, t, s, dist, low) => low,
  detonate: e => chargesOf(e).some(q => !q.at && T > q.armed && [...foes(e.team)].some(u => midOf(u).distanceTo(q.p) < q.sp.splash * .8)),
  bigone: (e, t, s, dist) => dist < 26,
  cheese: (e, t, s, dist) => dist < 26
});
for (const k of ['bigone', 'cheese']) { GROUNDED.add(k); }
function dodgeBombs(e, D) {
  let bx = 0, bz = 0, near = false;
  const shy = (p, R) => { const x = e.pos.x - p.x, z = e.pos.z - p.z, L = Math.hypot(x, z); if (L > R + .5 || Math.abs(e.pos.y - p.y) > 3) return; near = true; bx += L > .1 ? x / L : 1; bz += L > .1 ? z / L : 0; };
  for (const s of shots) if (s.sp.fuse && s.team !== e.team && s.age > .3 && !s.sp.plant && s.on !== e && (s.n * 7 + e.id * 3 + Math.floor(s.p.x)) % 10 < D.spell * 6) shy(s.p, s.sp.splash);
  for (const q of CHARGES) if (q.e.team !== e.team && !q.sp.trip && D.spell > .5) shy(q.p, q.sp.splash);
  if (!near) return null;
  const L = Math.hypot(bx, bz) || 1, x = bx / L, z = bz / L;
  return groundAt(e.pos.x + x * 1.3, e.pos.z + z * 1.3, e.pos.y + 1) > e.pos.y - W.drop ? [x, z] : null;
}

RINGS.bomb = { flow: [.024, '#ffb400', '#fff0a8', .03, 0], look: 'litbomb', n: 6, s: .8 };

addLayers({
  bomb_c: [['n', .16, 'bandpass', 500, 1500, 1.2, .5], ['o', .14, 'sine', 240, 420, 0, .22]],
  bomb_i: [['n', .5, 'lowpass', 2600, 90, .8, 1.5], ['o', .45, 'sine', 120, 30, 0, 1.5], ['n', .06, 'highpass', 2200, 1200, .8, .9], ['n', .9, 'bandpass', 500, 180, .8, .35, .06]],
  fuselit: [['n', .34, 'highpass', 4600, 6200, 1.2, .5], ['n', .05, 'bandpass', 2600, 3400, 2, .7]],
  fusetick: [['n', .05, 'highpass', 5200, 4200, 1.4, .6], ['o', .03, 'square', 1900, 1800, 0, .1]],
  clunk: [['o', .16, 'triangle', 330, 210, 0, .5], ['o', .12, 'sine', 150, 80, 0, .8], ['n', .04, 'bandpass', 1800, 900, 1.6, .6]],
  splat: [['n', .16, 'lowpass', 1500, 260, 1.8, 1], ['o', .12, 'sine', 260, 90, 0, .6]],
  drillin: [['o', .8, 'sawtooth', 95, 190, 0, .28], ['n', .8, 'bandpass', 1100, 2600, 2.4, .7], ['n', .75, 'highpass', 3600, 5200, 1.2, .35], ['o', .12, 'sine', 160, 60, 0, .9, .74]],
  beep: [['o', .07, 'square', 1480, 1480, 0, .16], ['o', .07, 'sine', 2960, 2960, 0, .08]],
  countdown: [['o', .22, 'square', 740, 740, 0, .2], ['o', .22, 'sine', 370, 370, 0, .5], ['n', .05, 'highpass', 3000, 2600, 1, .4]],
  fizzle: [['n', .6, 'highpass', 5200, 1800, 1.2, .5], ['o', .3, 'sine', 300, 90, 0, .2]],
  plunger: [['n', .06, 'lowpass', 1500, 300, 1, 1], ['o', .1, 'sine', 180, 90, 0, .8], ['n', .05, 'bandpass', 2600, 2000, 3, .8, .1], ['o', .08, 'square', 1300, 900, 0, .12, .1]],
  keg: [['n', .9, 'lowpass', 420, 160, 1.4, 1.1], ['o', .2, 'triangle', 130, 90, 0, .6], ['o', .16, 'triangle', 150, 100, 0, .5, .3], ['o', .16, 'triangle', 140, 95, 0, .4, .58]],
  whistle: [['o', 1, 'sine', 1900, 520, 0, .28], ['o', 1, 'triangle', 1880, 500, 0, .1], ['n', .9, 'bandpass', 2400, 800, 3, .25]],
  sand: [['n', .5, 'bandpass', 1700, 500, .8, .9], ['o', .22, 'sine', 120, 50, 0, 1], ['n', .2, 'lowpass', 700, 200, 1, .9, .1]],
  smoke: [['n', 1.2, 'bandpass', 2600, 700, .8, .9], ['o', .16, 'sine', 170, 60, 0, .9], ['n', .06, 'highpass', 3000, 2200, 1, .6]],
  stonebreak: [['n', .7, 'lowpass', 1600, 120, .9, 1.5], ['o', .5, 'sine', 80, 28, 0, 1.4], ['n', .1, 'bandpass', 1300, 700, 1.4, .9, .07], ['n', .12, 'bandpass', 900, 500, 1.4, .8, .2], ['n', .14, 'bandpass', 1500, 600, 1.4, .6, .36]],
  stonegrow: [['n', 1.7, 'lowpass', 260, 620, 1.6, 1.1], ['o', 1.7, 'sine', 46, 70, 0, .7], ['n', .1, 'bandpass', 1100, 700, 1.6, .5, .5], ['n', .1, 'bandpass', 900, 600, 1.6, .5, 1.05]],
  stoneshut: [['o', .3, 'sine', 110, 40, 0, 1.2], ['n', .14, 'lowpass', 1100, 200, 1, 1.1]]
}, { fusetick: -27, clunk: -17, beep: -22, fuselit: -20, stonebreak: -10, stonegrow: -15, drillin: -15.5, countdown: -14, whistle: -17, keg: -15 });
