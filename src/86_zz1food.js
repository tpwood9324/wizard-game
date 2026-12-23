// ============================================================ THE GASTROMANCER: everything is food, and everybody is eating
const dough = (k, col, o = {}) => lkMat('fd' + k, () => new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: .7 }, o)));
const crust = () => dough('crust', '#c98a3e'), cream = () => dough('cream', '#fff4dc', { roughness: .45, emissive: '#6b5a3a', emissiveIntensity: .25 }), sauce = () => dough('sauce', '#c8301a', { roughness: .15, emissive: '#5a0c04', emissiveIntensity: .4 });
const butterM = () => dough('butter', '#ffe066', { roughness: .3, emissive: '#7a5a00', emissiveIntensity: .35 }), silver = () => dough('silver', '#dfe4ea', { metalness: .9, roughness: .22 }), leafy = () => dough('leafy', '#5fae35', { side: THREE.DoubleSide });
const shapeOf = (k, f) => lkGeo('fg' + k, f);
const piece = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o; };

// ---- the menu
LOOK.meatball = () => {
  const b = piece(G.rock[1], dough('meat', '#7d3f1e', { roughness: .55 })), s = piece(shapeOf('sauceCap', () => new THREE.SphereGeometry(1.06, 18, 10, 0, 6.3, 0, 1.15)), sauce());
  b.scale.setScalar(.4);
  s.scale.setScalar(.4);
  return inGroup([9, 4, 0], b, s);
};
LOOK.pea = () => { const o = piece(G.sphL, dough('pea', '#7ed63a', { emissive: '#2f7a08', emissiveIntensity: .9, roughness: .3 })); o.scale.setScalar(.13); return o; };
LOOK.baguette = () => {
  const g = shapeOf('bag', () => { const L = [new THREE.CapsuleGeometry(.14, 1, 6, 14)]; return L[0].rotateX(Math.PI / 2); }), cut = shapeOf('bagC', () => mergeGeometries([-.4, -.13, .13, .4].map(z => new THREE.BoxGeometry(.2, .02, .07).rotateY(.6).translate(0, .132, z))));
  return inGroup([0, 26, 0], piece(g, crust()), piece(cut, cream()));
};
LOOK.pie = () => {
  const tin = piece(shapeOf('tin', () => new THREE.CylinderGeometry(.46, .34, .16, 28)), silver()), rim = piece(shapeOf('rim', () => new THREE.TorusGeometry(.43, .065, 8, 28).rotateX(Math.PI / 2)), crust(), 0, .09), top = piece(shapeOf('ptop', () => lathe([[.42, .08], [.36, .22], [.2, .32], [.12, .42], [0, .5]], 24, .12, 7)), cream()), ch = piece(G.sphL, sauce(), 0, .52);
  ch.scale.setScalar(.08);
  const q = new THREE.Group();
  q.add(tin, rim, top, ch);
  q.rotation.x = Math.PI / 2;
  return inGroup([0, 0, 5], q);
};
LOOK.noodle = () => {
  const f = piece(shapeOf('fork', () => mergeGeometries([new THREE.CylinderGeometry(.035, .045, .9, 8).translate(0, -.55, 0), new THREE.BoxGeometry(.34, .1, .05), ...[-.14, -.047, .047, .14].map(x => new THREE.CylinderGeometry(.018, .024, .42, 6).translate(x, .24, 0))].map(q => q.index ? q.toNonIndexed() : q)).rotateX(Math.PI / 2)), silver());
  return inGroup([0, 0, 9], f);
};
LOOK.kernel = sp => {
  if (!sp.split) { const o = new THREE.Group(); for (let i = 0; i < 5; i++) { const b = piece(G.sphL, cream(), Math.cos(i * 1.26) * .13, Math.sin(i * 2.1) * .08, Math.sin(i * 1.26) * .13); b.scale.setScalar(.14); o.add(b); } return inGroup([8, 6, 3], o); }
  const k = piece(shapeOf('kern', () => lathe([[0, -.42], [.14, -.3], [.32, .05], [.3, .26], [0, .36]], 18)), dough('kern', '#ffb52a', { roughness: .2, emissive: '#8a4a00', emissiveIntensity: .6 }));
  return inGroup([10, 3, 0], k);
};
const burger = () => { const g = new THREE.Group(); g.add(piece(shapeOf('bunB', () => new THREE.CylinderGeometry(.9, .82, .3, 26)), crust(), 0, -.42), piece(shapeOf('patty', () => new THREE.CylinderGeometry(.96, .96, .24, 26)), dough('patty', '#4a2412'), 0, -.14), piece(shapeOf('chz', () => new THREE.BoxGeometry(1.5, .06, 1.5)), butterM(), 0, .02), piece(shapeOf('let', () => lathe([[0, 0], [.95, .02], [1.12, .1]], 40, .16, 11)), leafy(), 0, .06), piece(shapeOf('bunT', () => new THREE.SphereGeometry(.92, 26, 12, 0, 6.3, 0, 1.57).scale(1, .75, 1)), crust(), 0, .14)); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = Math.sqrt(i / 14) * .66, s = piece(G.sphL, cream(), Math.cos(a) * r, .14 + .69 * Math.sqrt(1 - (r / .92) ** 2), Math.sin(a) * r); s.scale.set(.05, .03, .035); g.add(s); } return g; };
const doughnut = () => { const g = new THREE.Group(); g.add(piece(shapeOf('dn', () => new THREE.TorusGeometry(.62, .34, 14, 30).rotateX(Math.PI / 2)), crust()), piece(shapeOf('dnI', () => new THREE.TorusGeometry(.62, .35, 14, 30, 6.3).rotateX(Math.PI / 2).scale(1, .75, 1).translate(0, .1, 0)), dough('icing', '#ff7fc0', { roughness: .2, emissive: '#6a1040', emissiveIntensity: .35 }))); for (let i = 0; i < 20; i++) { const a = i * 1.9, r = .62 + Math.sin(i * 3.1) * .18, s = piece(shapeOf('spr', () => new THREE.CapsuleGeometry(.03, .1, 3, 6)), [cream, butterM, leafy, sauce][i % 4](), Math.cos(a) * r, .37, Math.sin(a) * r); s.rotation.set(1.57, 0, i); g.add(s); } return g; };
const cake = () => { const g = new THREE.Group(); [[.95, .5, -.35], [.66, .42, .1], [.38, .34, .48]].forEach(([r, h, y], i) => { g.add(piece(shapeOf('ck' + i, () => new THREE.CylinderGeometry(r, r, h, 30)), i % 2 ? dough('icing', '#ff7fc0') : cream(), 0, y)); for (let k = 0; k < 9 - i * 2; k++) { const a = k / (9 - i * 2) * 6.283, b = piece(G.sphL, sauce(), Math.cos(a) * r * .9, y + h / 2 + .04, Math.sin(a) * r * .9); b.scale.setScalar(.09); g.add(b); } }); return g; };
RAIN_LOOK.buffet = i => { const g = new THREE.Group(); g.add([burger, doughnut, cake][i % 3]()); g.children[0].scale.setScalar(1.35); return g; };

// ---- how it lands
TRAIL.food = (x, y, z, v, big) => {
  P(x, y, z, rnd(-.6, .6), rnd(-.2, .9), rnd(-.6, .6), rnd(.3, .7), .07 * big, .03, 10, pick([[.95, .6, .2], [.75, .2, .08], [1, .9, .6]]), 1, { add: 0, grav: 8, spin: 8 });
  if (Math.random() < .3) P(x, y, z, 0, .5, 0, .5, .14 * big, .34 * big, 2, [1, .8, .5], .22, { add: .3 });
};
IMPACT.food = (p, s) => {
  burst(p, 16 * s, { spd: [2, 7 * s], life: [.4, .9], s0: .15 * s, s1: .05, tile: 14, c: [.85, .18, .05], c2: [1, .85, .5], add: .08, grav: 13, up: 2 });
  burst(p, 12 * s, { spd: [2, 6 * s], life: [.5, 1], s0: .12 * s, s1: .08, tile: 10, c: [.8, .5, .2], c2: [.95, .85, .6], add: 0, grav: 14, spin: 10, up: 2 });
  burst(p, 5 * s, { spd: [.5, 2.500 * s], life: [.4, .9], s0: .4 * s, s1: 1.200 * s, tile: 2, c: [1, .85, .6], a: .35, add: .25, drag: 2.500, up: .8 });
};
DECALS.food = (g, blot, cracks, R) => {
  for (const [col, n, r] of [['#a32210', 16, 60], ['#ffcf5a', 8, 74], ['#6b2a10', 9, 50]]) { g.fillStyle = col; for (let i = 0; i < n; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * r, q = 6 + R() * 20; g.beginPath(); g.ellipse(Math.cos(a) * d, Math.sin(a) * d, q, q * (.6 + R() * .4), R() * 3, 0, 7); g.fill(); } }
};
// the Boomerang Baguette, peas and the rest say what they are as they leave
CAST_FX.spaghetti = (c, o, dir) => {
  const e = c.e, s0 = shots.length;
  after(0, () => { const s = shots.find(q => q.c === c); if (!s) return; const end = s.p.clone(); holdLine('noodle' + e.id, 1.4, () => { if (shots.includes(s)) end.copy(s.p); else if (!s.gone) { s.gone = T; } const k = s.gone ? 1 - (T - s.gone) / .35 : 1; if (k <= 0 || e.dead) return null; const a = e.model.tip(v3()); return [a, a.clone().lerp(end, k)]; }, { n: 40, w: .045, c: '#ffe49a', sag: .3, curl: .22 }); });
};
GUST_FX.ghostpepper = (c, o, dir) => {
  const { sp, e } = c, el = EL.fire;
  sfx('fire_i', o, 1.2, .8);
  for (let i = 0; i < (Q ? 90 : 40); i++) { const a = rnd(-sp.ang, sp.ang), s = rnd(.4, 1) * sp.range * 2.3, d = dir.clone().applyAxisAngle(_c.set(0, 1, 0), a); d.y += rnd(-.1, .16); P(o.x, o.y - .1, o.z, d.x * s, d.y * s, d.z * s, rnd(.35, .75), .25, rnd(1.100, 2.200), 3, Math.random() < .6 ? el.l : [1, .12, .02], .48, { hdr: 1.400, drag: 2.300, spin: 2 }); }
  burst(o, 24, { spd: [8, 20], dir, spread: sp.ang * .8, life: [.4, .8], s0: .1, s1: .05, tile: 8, c: [1, .1, .02], c2: [.3, .7, .1], add: .1, grav: 6, spin: 9 });
  for (let i = 1; i < 5; i++) decal(v3(o.x + dir.x * i * 2.1, e.pos.y, o.z + dir.z * i * 2.1), 1 + i * .45, 'fire', 9);
};

// ---- Syrup Slick: a slow, shining pool
function liquidDisc(p, r, dur, deep, bright, o = {}) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { nz: NZ, t: { value: 0 }, a: { value: 0 }, c: { value: new THREE.Color(deep) }, c2: { value: new THREE.Color(bright) } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,a;uniform vec3 c,c2;${RNOISE}void main(){float an=atan(u.y,u.x),d=length(u);float e=.86+.13*(fbm(vec2(cos(an),sin(an))*2.2+3.,999.)*2.-1.);if(d>e)discard;float n=fbm(u*3.+vec2(t*.12,-t*.09)+fbm(u*4.-t*.1,999.),999.);float gl=pow(smoothstep(.45,.75,n),3.);float bub=${o.bubbles ? 'smoothstep(.1,.04,vor(u*5.+vec2(0.,t*.15),999.).x)' : '0.'};float rim=smoothstep(e-.09,e-.02,d);vec3 k=mix(c,c2,n*.45+gl*.6+bub*.7)+c2*rim*.35;gl_FragColor=vec4(k,a*mix(.95,.8,rim));}` });
  m.own = true;
  const q = new THREE.Mesh(G.plane, m);
  q.position.copy(p);
  q.position.y += .085;
  q.renderOrder = 9;
  return addLive(q, dur, k => { m.uniforms.t.value = T; m.uniforms.a.value = Math.min(1, k * dur * 4) * Math.min(1, (1 - k) * dur * 2); q.scale.setScalar(r * 1.12 * (1 - Math.pow(1 - Math.min(1, k * dur * 2.2), 3))); });
}
ZONE_IN.syrup = (c, t, r, D) => { liquidDisc(t, r, D, '#6b2c04', '#ffb84a'); sfx('food_i', t, 1.2, .6); };
ZONE_FX.syrup = (x, y, z) => { if (Math.random() < .35) P(x, y + .12, z, 0, rnd(.3, .9), 0, .8, .1, .3, 6, [1, .65, .2], .6, { hdr: 1.200 }); if (Math.random() < .2) P(x, y + .2, z, 0, .4, 0, 1.400, .5, 1.300, 2, [1, .75, .4], .14, { add: .3, fin: .3 }); };
// ---- Comfort Soup: a bowl big enough to stand in
ZONE_IN.soup = (c, t, r, D) => {
  liquidDisc(t, r * .94, D, '#c85a1a', '#ffd88a', { bubbles: 1 });
  const b = piece(shapeOf('bowlR', () => new THREE.TorusGeometry(1, .06, 10, 60).rotateX(Math.PI / 2)), dough('china', '#f7f3ea', { roughness: .2 }));
  b.scale.set(r, 3, r);
  standing(b, v3(t.x, t.y + .02, t.z), D, .3, .4, .6);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * (.25 + (i % 3) * .22), o = i % 3 ? piece(shapeOf('car', () => new THREE.CylinderGeometry(.24, .24, .1, 16)), dough('car', '#ff8a2a')) : piece(G.sphL, leafy()); if (!(i % 3)) o.scale.set(.2, .05, .12); addLive(o, D, k => { o.position.set(t.x + Math.cos(a + T * .3) * q, t.y + .13 + Math.sin(T * 2 + i) * .03, t.z + Math.sin(a + T * .3) * q); o.scale.y = (i % 3 ? 1 : .05) * Math.max(.001, Math.min(1, k * D * 3) * Math.min(1, (1 - k) * D * 3)); }); }
};
ZONE_FX.soup = (x, y, z) => { P(x, y + .3, z, rnd(-.1, .1), rnd(.7, 1.500), rnd(-.1, .1), 1.600, .4, 1.300, 2, [1, .93, .8], .16, { add: .4, fin: .3 }); if (Math.random() < .3) P(x, y + .2, z, 0, 1.200, 0, 1.200, .13, .05, 13, [.5, 1, .5], .9, { hdr: 1.500, rot: 0, fin: .2 }); };

// ---- Pancake Stack: they circle, and the butter stays on
CAST_FX.pancakes = c => {
  const { sp, e } = c, L = [], g = new THREE.Group(), cakeG = shapeOf('panc', () => new THREE.CylinderGeometry(.42, .44, .09, 24)), bt = shapeOf('btr', () => new RoundedBoxGeometry(.16, .07, .16, 1, .02));
  for (let i = 0; i < 6; i++) { const q = new THREE.Group(); q.add(piece(cakeG, crust()), piece(shapeOf('pancS', () => new THREE.CylinderGeometry(.39, .4, .1, 24)), dough('syrupy', '#a3520c', { roughness: .1 }), 0, .012), piece(bt, butterM(), 0, .09)); g.add(q); L.push(q); }
  addLive(g, sp.dur, k => {
    const s = k * sp.dur;
    g.visible = e.shieldU > T && e.shield > 0 && !e.dead && !seeFp(e);
    g.position.copy(e.model.root.position);
    L.forEach((q, i) => { const a = T * 2.4 + i * 1.047, r = 1.25 * Math.min(1, s * 4); q.position.set(Math.cos(a) * r, 1 + Math.sin(T * 3 + i * 2) * .35, Math.sin(a) * r); q.rotation.set(.35 * Math.sin(a), -a, .5); });
  });
};
// ---- Waffle Wall
const waffleM = () => lkMat('fdWaf', () => new THREE.MeshStandardMaterial({ roughness: .65, map: cvTex(256, 256, g => { g.fillStyle = '#e2a548'; g.fillRect(0, 0, 256, 256); const n = 5, s = 256 / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x * s + 9, Y = y * s + 9, w = s - 18; g.fillStyle = '#7a4210'; g.fillRect(X, Y, w, w); g.fillStyle = '#b8752a'; g.fillRect(X + 5, Y + 9, w - 9, w - 9); } }) }));
KIND.waffle = (c, o, dir, t) => {
  const { sp, e } = c, f = flatDir(dir), yaw = Math.atan2(f.x, f.z), D = clamp(Math.hypot(t.x - e.pos.x, t.z - e.pos.z), 3, 9), p = e.pos.clone().addScaledVector(f, D), w = sp.w * (1 + .12 * (c.rk - 1)), dur = sp.dur;
  p.y = groundY(p.x, p.z, e.pos.y + 1);
  const col = Object.assign(boxCol(p.x, p.y - .5, p.z, w, sp.h + .5, .8), { u: T + dur, c: Math.cos(yaw), s: Math.sin(yaw) });
  W.temp.push(col);
  sfx('food_i', p, 1.3, .7);
  sfx('wall', p, .8, 1.3);
  shakeAt(p, .35);
  const waf = shapeOf('waf', () => { const L = [new THREE.BoxGeometry(1, 1, .5)]; for (let i = 0; i <= 5; i++) for (const s of [-1, 1]) { L.push(new THREE.BoxGeometry(.055, 1.02, .16).translate((i / 5 - .5) * .97, 0, s * .32), new THREE.BoxGeometry(1.02, .055, .16).translate(0, (i / 5 - .5) * .97, s * .32)); } return mergeGeometries(L); }), g = new THREE.Group(), n = 3, pw = w / n;
  for (let i = 0; i < n; i++) {
    const q = new THREE.Group(), m = piece(waf, waffleM()), b = piece(shapeOf('btrB', () => new RoundedBoxGeometry(.5, .16, .5, 2, .05)), butterM(), 0, sp.h + .05, 0), s = piece(shapeOf('syr', () => lathe([[0, .12], [.34, .1], [.5, 0], [.5, -.05]], 24, .2, 7)), dough('syrupy', '#a3520c', { roughness: .1 }), 0, sp.h - .02, 0);
    m.scale.set(pw * .97, sp.h, .8);
    m.position.y = sp.h / 2;
    q.add(m, s, b);
    q.position.set((i - 1) * pw, 0, 0);
    q.rotation.z = (i - 1) * -.025;
    g.add(q);
  }
  g.rotation.y = yaw;
  standing(g, p, dur, .22, .4, sp.h + .6);
  for (let i = -1; i <= 1; i++) fxImpact('food', v3(p.x + Math.cos(yaw) * i * pw, p.y + .3, p.z - Math.sin(yaw) * i * pw), 1);
  for (const u of ents.values()) if (u.local && !u.dead) pushOut(u.pos, PR, u.pos.y + .1, u.pos.y + PH);
};

// ---- Butter Slide and Shaken Soda
CAST_FX.butterslide = c => {
  const { sp, e } = c, b = piece(shapeOf('btrS', () => new RoundedBoxGeometry(1, .22, 1.500, 2, .06)), butterM());
  addLive(b, sp.time + .25, k => { const v = e.vel, a = Math.hypot(v.x, v.z) > 2 ? Math.atan2(v.x, v.z) : e.yaw; b.position.set(e.pos.x, e.pos.y + .1, e.pos.z); b.rotation.y = a; b.scale.setScalar(Math.max(.01, Math.min(1, k * 9) * Math.min(1, (1 - k) * 4))); });
  for (let i = 0; i < 6; i++) after(i * .06, () => { if (!e.dead) liquidDisc(v3(e.pos.x, groundY(e.pos.x, e.pos.z, e.pos.y), e.pos.z), .9, 2.5, '#e0a81a', '#fff2a0'); });
};
CAST_FX.sodarocket = c => {
  const { e } = c, can = piece(shapeOf('can', () => mergeGeometries([new THREE.CylinderGeometry(.24, .24, .7, 20), new THREE.CylinderGeometry(.2, .24, .08, 20).translate(0, .39, 0), new THREE.CylinderGeometry(.24, .2, .08, 20).translate(0, -.39, 0)].map(q => q.toNonIndexed()))), dough('can', '#d8203a', { metalness: .6, roughness: .25 }));
  addLive(can, .8, (k, dt) => {
    can.position.set(e.pos.x, e.pos.y - .1, e.pos.z);
    can.rotation.y += dt * 14;
    can.scale.setScalar(Math.max(.01, 1 - k * k));
    for (let i = 0; i < 6; i++) P(e.pos.x + rnd(-.15, .15), e.pos.y - .3, e.pos.z + rnd(-.15, .15), rnd(-2, 2), rnd(-11, -5), rnd(-2, 2), rnd(.4, .8), rnd(.15, .35), rnd(.5, 1), i % 2 ? 2 : 6, i % 3 ? [1, .93, .85] : [.55, .25, .1], .6, { add: .3, drag: 1.500 });
  });
};

// ---- Soup of the Day. The pot comes down over them, boils, and blows its lid
const potShape = () => shapeOf('pot', () => lathe([[0, 0], [.86, .02], [1, .14], [1.04, .7], [1, 1.05], [1.08, 1.1], [1.08, 1.16], [.97, 1.16], [.95, .3]], 44));
function bigPot(r) {
  const g = new THREE.Group(), iron = dough('iron', '#39343c', { metalness: .75, roughness: .38, side: THREE.DoubleSide }), hot = dough('hot', '#ff8a3a', { emissive: '#ff5a14', emissiveIntensity: 2.4 }), lid = new THREE.Group();
  g.add(piece(potShape(), iron));
  for (let i = 0; i < 2; i++) { const h = piece(shapeOf('ear', () => new THREE.TorusGeometry(.17, .045, 8, 20)), iron, i ? 1.16 : -1.16, .82, 0); g.add(h); }
  const glow = piece(shapeOf('potg', () => new THREE.TorusGeometry(1.01, .03, 8, 60).rotateX(Math.PI / 2)), hot, 0, .1, 0);
  g.add(glow);
  lid.add(piece(shapeOf('lid', () => lathe([[1.1, 0], [1.06, .06], [.7, .24], [.2, .32], [0, .33]], 44)), iron), piece(G.sphL, butterM(), 0, .42, 0));
  lid.children[1].scale.setScalar(.12);
  lid.position.y = 1.16;
  g.add(lid);
  g.scale.set(r, r * .62, r);
  g.userData.lid = lid;
  return g;
}
KIND.pot = (c, o, dir, t) => {
  const { sp } = c, r = sp.r * (1 + .06 * (c.rk - 1)), pot = bigPot(r * .96), lid = pot.userData.lid;
  groundZone(t, r, 'food', sp.delay + sp.dur);
  runeCircle(t, EL.food.c, r, sp.delay + .2);
  sfx('ult', t, 1);
  const inside = new Set(), on = T + sp.delay, off = on + sp.dur;
  // see-through once it is down, so whoever is in it can be seen boiling
  const L = dropFrom(pot, t, sp.delay, sp.dur + 1.1, 46, () => {
    sfx('clang', t, 1.6);
    sfx('boom', t, 1.3);
    shakeAt(t, 1.2, 60);
    wave(v3(t.x, t.y + 1, t.z), 2, .7);
    shock(t, r * 1.5, EL.food.c, .7);
    debris(t, 22, 9, .3, '#8a7a6a');
    decal(t, r * 1.1, 'food', 16);
    liquidDisc(v3(t.x, t.y + .05, t.z), r * .9, sp.dur + .4, '#a83210', '#ffb050', { bubbles: 1 });
  });
  zones.push({ c, custom: true, tick: on, force(u, F) { if (inTeam(c, u) || T < on || T > off) return; const x = u.pos.x - t.x, z = u.pos.z - t.z, d = Math.hypot(x, z), R = r * .82; if (d > r * 1.05 || Math.abs(u.pos.y - t.y) > r * .7) return; if (d > R) { F.x -= x / d * 16; F.z -= z / d * 16; } else { F.x += -z / (d || 1) * 3.2; F.z += x / (d || 1) * 3.2; } }, step(dt) {
    if (T < on) return true;
    holdLight(this, v3(t.x, t.y + 2, t.z), EL.fire.c, 70, r * 2.2);
    for (let i = 0; i < (Q ? 5 : 2); i++) { const a = rnd(6.283), q = Math.sqrt(Math.random()) * r * .85; P(t.x + Math.cos(a) * q, t.y + .2, t.z + Math.sin(a) * q, 0, rnd(1, 3.500), 0, rnd(.6, 1.200), rnd(.12, .4), rnd(.3, .7), i % 3 ? 6 : 2, i % 3 ? [1, .6, .25] : [1, .85, .65], .6, { add: .4, hdr: 1.200 }); }
    lid.position.y = 1.16 + Math.abs(Math.sin(T * 23)) * .07;
    lid.rotation.z = Math.sin(T * 19) * .05;
    if (T > this.tick && T < off) {
      this.tick = T + .4;
      sfx('food_i', t, .7, rnd(.6, .9));
      inRadius(c, t, r, u => { inside.add(u); ctxHurt(c, u, sp.dmg * .45 / (sp.dur / .4), { st: ['slow', .6, .5] }); }, r * .6);
    }
    if (T < off) return true;
    // served
    const p = v3(t.x, t.y + r * .6, t.z), y0 = lid.position.y;
    const lidUp = T;
    zones.push({ custom: true, u: T + 1.05, step() { const s = T - lidUp; lid.position.y = y0 + s * 9 - s * s * 3; lid.rotation.x = s * 7; lid.rotation.z = s * 3; return T < this.u; } });
    sfx('boom', p, 1.6);
    fxImpact('food', p, 3.4);
    shakeAt(t, 1.3, 60);
    wave(p, 2.2, .7);
    shock(t, r * 1.6, EL.food.c2, .6);
    burst(p, 60, { spd: [3, 12], up: 7, life: [.7, 1.400], s0: .3, s1: .1, tile: 14, c: [.9, .3, .06], c2: [1, .8, .4], add: .1, grav: 16 });
    inRadius(c, t, r * 1.05, u => ctxHurt(c, u, sp.dmg * .55, { kb: away(u, t, 12, 11) }), r * .7);
    return false;
  } });
};
// ---- a wooden spoon as tall as they are
HELD.food = m => holdInstead(m, (g, add, glow) => {
  const wood = dough('spoonW', '#a9713c');
  add(shapeOf('spoonS', () => curveTube([[0, -.95, 0], [.01, -.3, .01], [-.01, .3, 0], [0, .72, 0]], .028, .034, 22, 9)), wood);
  add(shapeOf('spoonB', () => new THREE.SphereGeometry(.17, 22, 14).scale(1, 1.35, .42)), wood, 0, .9, 0);
  add(shapeOf('spoonI', () => new THREE.SphereGeometry(.135, 20, 12).scale(1, 1.32, .3)), dough('spoonD', '#5f3516'), 0, .9, .042);
  add(shapeOf('spoonG', () => new THREE.SphereGeometry(.055, 14, 10).scale(1, 1.2, .8)), glow, 0, .88, .075);
  add(shapeOf('spoonR', () => new THREE.TorusGeometry(.036, .012, 6, 18).rotateX(Math.PI / 2)), silver(), 0, .66, 0);
});
RINGS.food = { flow: [.06, '#a83210', '#ffc36a', .04, 1], look: 'snack', n: 6, s: 1 };
LOOK.snack = () => { const i = LOOK.snackN = ((LOOK.snackN || 0) + 1) % 3, g = [burger, doughnut, cake][i](); g.scale.setScalar(.17); return inGroup([0, 2, 0], g); };
