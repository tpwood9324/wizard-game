// ============================================================ THE GREAT DIAL: the Tileshifter's ultimate. A round piece of the arena turns one notch at a time
// It is one large tile (see 51_ztiles.js), so it carries everybody and everything on it. Eight wedges, dark and light in turn.
// At the start of every notch the dark ones strike, then the colours change places, so an enemy has to keep changing wedge
const DIAL = { n: 8, turn: .6, wait: .7, sizes: [9, 7.5, 6, 5] };
const DIAL_A = Math.PI * 2 / DIAL.n;
// which wedge of dial q somebody is on, counted from its own mark
const wedgeOf = (q, p) => { const x = p.x - q.x, z = p.z - q.z, c = Math.cos(q.yaw), s = Math.sin(q.yaw), lx = x * c - z * s, lz = x * s + z * c; return Math.floor(((Math.atan2(-lz, lx) + Math.PI * 4) % (Math.PI * 2)) / DIAL_A) % DIAL.n; };
const notchOf = q => Math.floor((T - q.t1) / q.beat);                    // how many times it has struck, less one. Below 0: not yet
const isDark = (w, n) => (w + Math.max(0, n + 1)) % 2 === 1;             // the ones that strike next
// the largest dial that fits, as close to where she points as it can be
function dialSite(t) {
  let why = '';
  for (const r of DIAL.sizes) for (const far of [0, 2.5, 5]) for (let i = 0; i < (far ? 8 : 1); i++) {
    const x = t.x + Math.cos(i * .785) * far, z = t.z + Math.sin(i * .785) * far, s = tileSite(x, z, t.y, r * 2, 0, SPELLS.greatdial.h, 0, { least: .4, level: .5, over: true });
    if (!s.no) return Object.assign(s, { r });
    why = why || s.no;
  }
  return { no: why };
}
KIND.greatdial = (c, o, dir, t) => {
  if (!c.own) return;
  const { sp, e } = c, on = tileOver(t.x, t.z), s = dialSite(on ? v3(t.x, on.y, t.z) : t);
  if (s.no) { notUsed(c, 'No room for the dial there'); e.ult = ultNeed(e, sp.id); return; }
  // battlements, where nothing of the arena stands in their way
  let clear = true;
  for (let i = 0; i < 20 && clear; i++) { const a = i * .314; if (solidNear(s.x + Math.cos(a) * s.r * .68, s.z + Math.sin(a) * s.r * .68, 1.1, s.y + .6, s.y + 2, null) && !tileOver(s.x + Math.cos(a) * s.r * .68, s.z + Math.sin(a) * s.r * .68)) clear = false; }
  bcast('dial', [e.id, sp.i, ++tileN % 9000, c.rk, +c.pw.toFixed(3), r2(s.x), r2(s.y), r2(s.z), s.r, clear ? 1 : 0]);
};
SHAPE.dial = span(0, 9);
const wedgeGeo = (r, i) => lkGeo('tsWd' + r + ',' + i, () => flatUV(new THREE.RingGeometry(1.1, r - .45, 14, 3, i * DIAL_A + .015, DIAL_A - .03).rotateX(-Math.PI / 2), 1.5));
EV.dial = d => {
  const e = unit(d[0]), sp = SPELLS[SPELL_IDS[d[1]]];
  if (!e || !sp || sp.kind !== 'greatdial' || TILES.some(q => q.big && q.by === e.id && !q.gone)) return;
  const rk = clamp(d[3], 1, 3), c = { e, sp, rk, pw: clamp(d[4], .2, 6), own: e.local }, r = clamp(d[8], 4, 10), p = v3(d[5], d[6], d[7]), dur = sp.dur * (1 + .1 * (rk - 1)), g = new THREE.Group(), glow = [];
  for (const q of TILES) if (!q.big && Math.hypot(q.x - p.x, q.z - p.z) < r + 1) dropTile(q);   // the board is swept flat first
  const side = new THREE.Mesh(lkGeo('tsDs' + r, () => flatUV(new THREE.CylinderGeometry(r, r, 1, 72, 1, true).translate(0, -.5, 0), 3)), partMat('block')), rim = new THREE.Mesh(lkGeo('tsDr' + r, () => mergeGeometries([new THREE.TorusGeometry(r - .2, .13, 8, 90).rotateX(Math.PI / 2), new THREE.TorusGeometry(1, .1, 8, 40).rotateX(Math.PI / 2)])), goldTile()), hub = new THREE.Mesh(lkGeo('tsDh', () => flatUV(new THREE.CylinderGeometry(1.02, 1.02, .1, 40), 1)), goldTile()), bed = new THREE.Mesh(lkGeo('tsDb' + r, () => new THREE.CircleGeometry(r - .1, 72).rotateX(-Math.PI / 2)), lkMat('tsDbM', () => new THREE.MeshStandardMaterial({ color: '#3a3540', roughness: .8 })));
  bed.position.y = -.03;
  for (const o of [side, rim, hub, bed]) { o.castShadow = o.receiveShadow = true; g.add(o); }
  const kinds = [0, 1].map(k => glaze(k === 1));
  for (let i = 0; i < DIAL.n; i++) {
    const w = new THREE.Mesh(wedgeGeo(r, i), kinds[0]), m = tileBeam('#ffffff', 0), l = new THREE.Mesh(wedgeGeo(r, i), m);
    w.receiveShadow = true;
    l.position.y = .04;
    l.renderOrder = 10;
    g.add(w, l);
    glow.push({ w, m });
  }
  // a hand, so that everybody can see how far it has come
  const hand = new THREE.Mesh(lkGeo('tsHd' + r, () => mergeGeometries([new THREE.BoxGeometry(r - 1.6, .07, .16).translate((r - 1.6) / 2 + .9, .06, 0), new THREE.CylinderGeometry(.42, .42, .07, 3).translate(r - 1.1, .06, 0)].map(q => q.toNonIndexed()))), goldTile());
  g.add(hand);
  const extra = [];
  if (d[9]) for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + DIAL_A / 2, x = Math.cos(a) * r * .68, z = -Math.sin(a) * r * .68, yaw = a + Math.PI / 2, w = r * .3, b = new THREE.Mesh(lkGeo('tsBt' + w, () => flatUV(mergeGeometries([new RoundedBoxGeometry(w, 1.05, .6, 2, .04).translate(0, .52, 0), new RoundedBoxGeometry(w * .3, .35, .6, 2, .04).translate(-w * .35, 1.2, 0), new RoundedBoxGeometry(w * .3, .35, .6, 2, .04).translate(w * .35, 1.2, 0)]), 1.5)), partMat('block'));
    b.position.set(x, 0, z);
    b.rotation.y = yaw;
    b.castShadow = b.receiveShadow = true;
    b.userData.wall = true;
    g.add(b);
    extra.push([x, z, w, 1.2, .6, yaw]);
  }
  const foe = !!me && me.team !== e.team, bad = new THREE.Color(ENEMY).multiplyScalar(1.5), good = new THREE.Color(foe ? '#5a6488' : FRIEND).multiplyScalar(1.2), dark = foe ? bad : new THREE.Color(EL.tile.c).multiplyScalar(1.6);
  let told = -1, turned = -1;
  const q = addTile({ key: e.id + ':d' + d[2], by: e.id, team: e.team, sp, big: true, x: p.x, y: p.y, z: p.z, h: sp.h, w: r * 2, d: 0, yaw: 0, s0: T, t1: T + DIAL.wait + sp.beat, beat: sp.beat, u: T + DIAL.wait + dur, look: {
    step(q, dt) {
      const n = notchOf(q), in2 = (T - q.t1) - n * sp.beat, near = clamp(in2 / sp.beat, 0, 1);
      side.scale.y = q.top - q.y + .2;
      for (const o of g.children) if (o.userData.wall) o.scale.y = Math.max(.01, clamp((q.top - q.y) / sp.h, 0, 1));
      glow.forEach((k, i) => {
        const D = isDark(i, n);
        k.w.material = kinds[D ? 1 : 0];
        k.m.color.copy(D ? dark : good);
        k.m.opacity = q.gone ? 0 : D ? .1 + .55 * near * near + (n >= 0 ? 0 : -.05) : .12 + (n >= 0 && in2 < .25 ? .5 * (1 - in2 * 4) : 0);
      });
      if (n > told && !q.gone) { told = n; strike(q, n); }
      if (n > turned && in2 > .05 && !q.gone && T < q.u - .7) { turned = n; sfx('dialturn', v3(q.x, q.top, q.z), 1.3); shakeAt(v3(q.x, q.top, q.z), .35, 26); tileDust(q, 6); }
      if (Math.random() < dt * 26) { const a = rnd(6.283), z = rnd(1, r - .6); P(q.x + Math.cos(a) * z, q.top + .1, q.z + Math.sin(a) * z, 0, rnd(.6, 1.8), 0, 1.1, .1, .03, 14, Math.random() < .5 ? TILE_G : [.45, 1, .6], .9, { hdr: 2, fin: .2 }); }
    },
    drop(q) { sfx('tiledown', v3(q.x, q.top, q.z), 1.6, .6); }
  } }, g, extra);
  q.path = q => { const n = notchOf(q); q.yaw = n < 0 ? 0 : (n + tileEase(clamp(((T - q.t1) - n * sp.beat) / DIAL.turn, 0, 1))) * DIAL_A; };
  sfx('dialrise', p, 1.5);
  shakeAt(p, .9, 45);
  shock(p, r * 1.2, EL.tile.c2, .7); shock(p, r * .8, EL.tile.c, .5);
  wave(v3(p.x, p.y + 1, p.z), 1.2, .7);
  tileDust(q, Q ? 40 : 16);
  // n: which notch. The wedges that were dark until now strike whoever stands on them
  function strike(q, n) {
    if (n < 0) return;
    const top = v3(q.x, q.top, q.z);
    sfx('dialstrike', top, 1.3);
    for (let i = 0; i < DIAL.n; i++) if (isDark(i, n - 1)) for (let k = 0; k < (Q ? 9 : 4); k++) { const a = q.yaw + (i + Math.random()) * DIAL_A, z = Math.sqrt(rnd(.03, 1)) * (r - .6); P(q.x + Math.cos(a) * z, q.top + .1, q.z - Math.sin(a) * z, 0, rnd(5, 10), 0, rnd(.25, .45), .08, .02, 1, TILE_L, 1, { hdr: 4, str: .1 }); }
    if (!c.own) return;
    for (const u of [...foes(e.team)]) {
      if (!onDial(q, u) || !isDark(wedgeOf(q, u.pos), n - 1)) continue;
      fxImpact('tile', midOf(u), 1.2);
      ctxHurt(c, u, sp.dmg, { kb: v3(0, 4, 0) });
    }
  }
  const onDial = (q, u) => Math.hypot(u.pos.x - q.x, u.pos.z - q.z) < r && u.pos.y > q.top - .7 && u.pos.y < q.top + 2.4;
  let next = T + DIAL.wait;
  zones.push({ c, custom: true, step() {
    if (q.gone || !TILES.includes(q)) return false;
    if (T > next) { next += .5; if (c.own) for (const u of [...matesOf(e), e]) if (alive(u) && onDial(q, u)) giveHeal(e, u, sp.heal * .5 * c.pw); }
    return true;
  } });
};
