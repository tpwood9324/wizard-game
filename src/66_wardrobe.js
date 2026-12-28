// ============================================================ WARDROBE: the later headwear, faces, hair, backs, shoulders and patterns
// Each list is in the same order as its names in SKIN (20_data.js), starting after the older parts built in 60_wizard.js and 61_outfits.js.
const HIDES_FACE = new Set([6, 10, 19]);                       // closed helmets: no face or hair is made underneath
const HIDES_HAIR = new Set([2, 6, 10, 11, 12, 16, 19]);        // nothing shows below these either
const OVER_HAIR = new Set([0, 1, 8, 9, 14, 15, 17, 18, 20, 23]);   // hair shows below these, but not on top
const MASKS = new Set([5, 14, 15, 16, 17]);                    // cover the nose and brows
const BACK_Z = [-.29, -.19, -.16, -.16, -.2, -.3, -.18, -.21, -.21, -.2, -.19, -.18, -.2];   // how far behind the chest each outfit reaches

// ---- shared pieces
const polished = (X, col, rough = .3) => X.M('metal', steel(col), { map: null, roughnessMap: null, metalnessMap: null, aoMap: null, roughness: rough, envMapIntensity: 1.35, side: THREE.DoubleSide });
const trimOf = X => X.M('metal', X.k.met === 0 ? '#5b5d68' : '#d3a04a', { envMapIntensity: 1.5, side: THREE.DoubleSide });
const bothSides = f => { f(-1); f(1); };
const bent = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = f(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, q[0], q[1], q[2]); } g.computeVertexNormals(); return g; };
const horn = (s, pts, r) => curveTube(pts.map(p => [s * p[0], p[1], p[2]]), r, .004, 20, 9);
// a feather standing on its quill, flat side toward x or z
const feather = (L, w, flat = 'z') => { const g = new THREE.SphereGeometry(1, 8, 10); bent(g, (x, y, z) => { const t = y * .5 + .5, k = .55 + .45 * Math.sin(Math.min(1, t * 1.15) * Math.PI * .75); return flat === 'z' ? [x * w * .5 * k, t * L, z * .009] : [x * .009, t * L, z * w * .5 * k]; }); return g; };
// the front of the face at a height and a distance across, in head coordinates
function onFace(x, y, off = 0) {
  const v = clamp((y - .12) / 1.2, -.14, .14), jaw = v < 0 ? 1 + v * 1.6 : 1, u = x / (.93 * jaw), z = Math.sqrt(Math.max(0, .145 * .145 - v * v - u * u)) * (v < 0 ? 1 + v * .9 : 1);
  const n = v3(x, (y - .12) * .7, z).normalize(); return [x + n.x * off, y + n.y * off, z + n.z * off];
}
// a sheet laid on the face. at(u, w) gives the point across and up, for u and w from 0 to 1
function facePatch(at, off, nu = 10, nw = 8) {
  const g = new THREE.PlaneGeometry(1, 1, nu, nw);
  return bent(g, (x, y) => { const q = at(x + .5, y + .5); return onFace(q[0], q[1], off); });
}
const faceLine = (pts, r = .0035) => curveTube(pts.map(p => onFace(p[0], p[1], .002)), r, r, 12, 5);
// the shell every hard mask starts from: the front half of the head, pushed in or out by bump(x across, y up)
function maskShell(bump, wide = 1) {
  const g = new THREE.SphereGeometry(.166, 56, 40, 0, Math.PI, .62, 2.18);
  return bent(g, (x, y, z) => { const u = Math.abs(x); let q = z * .98 + bump(u, y, x) * clamp(z / .06, 0, 1); q -= .02 * hill(u, y, .056, .022, .03, .016); if (y < -.05) x *= 1 + (y + .05) * 1.6; return [x * .95 * wide, y * 1.22, q]; });
}
function maskStrap(X, head) { X.mesh(new THREE.TorusGeometry(.152, .009, 6, 40).rotateX(Math.PI / 2).scale(.94, 1.6, 1), X.leather, head, 0, .15, -.004); }
function maskEyes(X, head, tilt, z = .15, w = 1.45) {
  bothSides(s => { const e = X.mesh(new THREE.SphereGeometry(.021, 12, 8).scale(w, .6, .5), X.eyeM, head, s * .054, .142, z); e.rotation.z = s * tilt; e.castShadow = false; });
}

// ============================================================ HAIR
function hairOn(X, head) {
  const { mesh, hair, gold, k } = X; if (HIDES_HAIR.has(k.hat) || k.hair === 8) return;
  const top = !OVER_HAIR.has(k.hat), H = k.hair; if (!top && k.hat <= 1 && H === 0) return;
  const put = (g, x = 0, y = 0, z = 0) => mesh(g, hair, head, x, y, z);
  if (top && H !== 4 && H !== 6) put(hairCap(), 0, .115, 0);
  if (H === 1) { // a curtain down the back and over the ears
    const g = new THREE.SphereGeometry(.166, 60, 40, Math.PI * .86, Math.PI * 1.28, .9, 1.5);
    bent(g, (x, y, z) => { const t = clamp((.08 - y) / .24, 0, 1), a = Math.atan2(x, z), w = 1 + .05 * Math.sin(a * 19) * t + .22 * t; return [x * w, y - t * t * .2, z * w - .012]; });
    const m = hair.clone(); m.side = THREE.DoubleSide; m.onBeforeCompile = hair.onBeforeCompile; m.customProgramCacheKey = hair.customProgramCacheKey; X.mats.push(m); mesh(g, m, head, 0, .115, 0);
    bothSides(s => { put(curveTube([[s * .115, .2, .075], [s * .148, .1, .06], [s * .15, -.02, .07], [s * .125, -.14, .1]], .026, .008, 16, 7)); });
  }
  if (H === 2) { put(curveTube([[0, .2, -.13], [0, .24, -.22], [.01, .14, -.28], [.0, -.02, -.27], [.02, -.18, -.24]], .045, .008, 24, 9)); mesh(new THREE.TorusGeometry(.036, .012, 6, 18), gold, head, 0, .222, -.175).rotation.x = .5; }
  if (H === 3 && top) { put(new THREE.SphereGeometry(.052, 16, 12).scale(1, .9, 1), 0, .325, -.045); put(curveTube([[0, .33, -.06], [0, .37, -.1], [.01, .33, -.16]], .026, .006, 12, 7)); mesh(new THREE.TorusGeometry(.036, .01, 6, 18).rotateX(Math.PI / 2), gold, head, 0, .292, -.04); }
  if (H === 3 && !top) put(curveTube([[0, .08, -.13], [0, .02, -.17], [0, -.06, -.15]], .03, .008, 12, 7));
  if (H === 4 && top) for (let i = 0; i < 11; i++) { const a = -.95 + i * .27, r = .165, L = .1 + .055 * Math.sin((i + 1) / 12 * Math.PI), c = new THREE.ConeGeometry(.03, L, 7).scale(.6, 1, 1.25); c.translate(0, L / 2, 0); c.rotateX(-a); put(c, 0, .12 + Math.cos(a) * r, Math.sin(-a) * r * .85); }
  if (H === 5) bothSides(s => { for (let i = 0; i < 8; i++) { const t = i / 7; put(new THREE.SphereGeometry(.031 - t * .012, 10, 8).scale(1.1, 1.15, .95), s * (.135 + .02 * Math.sin(i * 2.6) * .4 + .02 * t), .08 - i * .043, .045 + .035 * t + .008 * (i % 2)); } mesh(new THREE.TorusGeometry(.017, .008, 6, 14).rotateX(Math.PI / 2), gold, head, s * .155, -.245, .08); put(new THREE.ConeGeometry(.017, .05, 7).rotateX(Math.PI), s * .155, -.275, .08); });
  if (H === 6 && top) { const g = new THREE.SphereGeometry(.205, 60, 44); bent(g, (x, y, z) => { const n = 1 + .03 * Math.sin(x * 95) * Math.sin(y * 100) * Math.sin(z * 95 + 1); return [x * n * 1.06, y * n * .95, z * n]; }); put(g, 0, .245, -.055); }
  if (H === 6 && !top) { const g = new THREE.SphereGeometry(.2, 40, 24, 0, Math.PI * 2, 1.35, .95); bent(g, (x, y, z) => { const n = 1 + .02 * Math.sin(x * 90) * Math.sin(z * 90); if (z > .03) z = .03 - (z - .03) * .3; return [x * n, y, z * n]; }); put(g, 0, .16, -.03); }
  if (H === 7 && top) { const R = seeded(77); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = .25 + (i / 26) * 1.15, d = v3(Math.sin(a) * Math.sin(q), Math.cos(q), Math.cos(a) * Math.sin(q)); if (d.z > .55 && d.y < .75) continue; const L = .1 + R() * .06, c = new THREE.ConeGeometry(.034, L, 6); c.translate(0, L * .4, 0); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), v3(d.x, d.y + .15, d.z - .25).normalize())); put(c, d.x * .145, .125 + d.y * .165, d.z * .145); } }
  if (H > 8) MORE_HAIR[H - 9](X, head, put, top);
}

// ============================================================ FACES
const MORE_FACES = [
  function goatee(X, head) {
    const { mesh, hair } = X; const b = lathe([[0, -.15], [.02, -.1], [.036, -.03], [.03, .012], [0, .02]], 18, .2, 9); b.scale(1, 1, .7); mesh(b, hair, head, 0, .01, .115).rotation.x = -.18;
    const m = curveTube([[0, .083, .163], [.045, .076, .158], [.062, .04, .146]], .013, .005, 12, 6); mesh(m, hair, head); mesh(mirrored(m), hair, head);
  },
  function fullBeard(X, head) {
    const { mesh, hair } = X; const g = new THREE.SphereGeometry(.158, 48, 30, 0, Math.PI, 1.5, 1.3);
    bent(g, (x, y, z) => { const n = 1 + .03 * Math.sin(x * 120) * Math.sin(y * 60); if (y < 0) { x *= 1 + y * 1.1; } return [x * .97 * n, y * 1.32, z * n * 1.02 + .006]; }); mesh(g, hair, head, 0, .095, .004);
    const m = curveTube([[0, .085, .168], [.05, .078, .164], [.1, .045, .135]], .02, .009, 14, 6); mesh(m, hair, head); mesh(mirrored(m), hair, head);
  },
  function muttonChops(X, head) {
    const { mesh, hair } = X; const c = curveTube([[.13, .13, .055], [.134, .08, .075], [.12, .02, .105], [.085, .002, .132]], .014, .026, 18, 8); mesh(c, hair, head); mesh(mirrored(c), hair, head);
    const m = curveTube([[0, .085, .165], [.05, .075, .16], [.095, .03, .135]], .014, .02, 14, 6); mesh(m, hair, head); mesh(mirrored(m), hair, head);
  },
  function spectacles(X, head) {
    const { mesh, gold, plain } = X, glass = plain('#dff2ff', { transparent: true, opacity: .22, roughness: .05, metalness: .2, depthWrite: false });
    bothSides(s => { mesh(new THREE.TorusGeometry(.036, .005, 8, 28), gold, head, s * .054, .14, .158).rotation.y = s * .25; mesh(new THREE.CircleGeometry(.034, 24), glass, head, s * .054, .14, .159).rotation.y = s * .25; mesh(curveTube([[s * .088, .145, .15], [s * .134, .15, .09], [s * .142, .148, .0]], .004, .004, 10, 5), gold, head); });
    mesh(curveTube([[-.02, .146, .166], [0, .154, .172], [.02, .146, .166]], .004, .004, 8, 5), gold, head);
  },
  function eyepatch(X, head) {
    const { mesh, plain, leather } = X, patch = plain('#15100f', { roughness: .75, side: THREE.DoubleSide }), scar = plain(new THREE.Color(X.C('skin')).lerp(new THREE.Color('#8a2f2f'), .55), { roughness: .5 });
    mesh(bent(new THREE.CircleGeometry(.036, 22), (x, y) => onFace(x + .052, y * .95 + .142, .024)), patch, head);
    mesh(new THREE.TorusGeometry(.15, .006, 6, 48).rotateX(Math.PI / 2).scale(.94, 1, 1), leather, head, 0, .168, .004).rotation.z = -.24;
    mesh(faceLine([[-.075, .225], [-.062, .17], [-.058, .11], [-.045, .05]], .0055), scar, head); for (let i = 0; i < 3; i++) mesh(faceLine([[-.08 + i * .012, .2 - i * .055], [-.052 + i * .012, .206 - i * .055]], .0035), scar, head);
  },
  function warPaint(X, head) {
    const paint = X.plain(X.C('c1'), { roughness: .8, side: THREE.DoubleSide }), { mesh } = X;
    mesh(facePatch((u, w) => [(u - .5) * .215, .125 + w * .042], .0035, 22, 5), paint, head);
    bothSides(s => { for (let i = 0; i < 3; i++) mesh(facePatch((u, w) => [s * (.045 + i * .024 + u * .012), .02 + i * .012 + w * .075], .0035, 3, 6), paint, head); });
    mesh(facePatch((u, w) => [(u - .5) * .016, .0 + w * .055], .004, 3, 5), paint, head); mesh(facePatch((u, w) => [(u - .5) * .02, .19 + w * .055], .0035, 3, 5), paint, head);
  },
  function glowingRunes(X, head) {
    const { mesh, glow } = X, line = pts => { mesh(faceLine(pts, .0032), glow, head).castShadow = false; };
    line([[0, .19], [0, .255]]); line([[-.022, .222], [0, .25], [.022, .222]]); line([[-.016, .2], [.016, .2]]);
    bothSides(s => { line([[s * .05, .105], [s * .066, .06], [s * .052, .02]]); line([[s * .085, .11], [s * .092, .065], [s * .074, .03]]); line([[s * .066, .062], [s * .09, .066]]); line([[s * .078, .185], [s * .1, .165]]); });
  },
  function clothMask(X, head) {
    const cloth = X.M('cloth', X.C('c2'), Object.assign({ side: THREE.DoubleSide }, X.em), X.dyed('c2')), { mesh } = X;
    const g = new THREE.SphereGeometry(.166, 56, 26, 0, Math.PI * 2, 1.55, 1.25);
    bent(g, (x, y, z) => { const f = .036 * Math.exp(-Math.abs(x) / .028) * hill(0, y, 0, -.005, 1, .05) * (z > 0 ? 1 : 0), fold = 1 + .02 * Math.sin(y * 90 + Math.abs(x) * 20); if (y < -.02) x *= 1 + (y + .02) * 1.2; return [x * .97 * fold, y * 1.25, z * fold + f]; }); mesh(X.tile(g, 1, .4), cloth, head, 0, .112, 0);
    bothSides(s => { mesh(curveTube([[s * .02, .08, -.165], [s * .05, .02, -.2], [s * .06, -.09, -.19]], .02, .012, 12, 6), cloth, head); }); mesh(new THREE.SphereGeometry(.028, 10, 8), cloth, head, 0, .09, -.17);
  },
  function plagueMask(X, head) {
    const { mesh, plain, gold, glow, leather } = X, hide = plain('#4a3022', { roughness: .62, side: THREE.DoubleSide }), dark = plain('#0b090c', { roughness: .4 });
    mesh(maskShell(() => 0), hide, head, 0, .115, .006); mesh(curveTube([[0, .115, .12], [0, .11, .2], [0, .075, .29], [0, -.005, .37]], .062, .008, 26, 16), hide, head);
    for (const [y, z, r] of [[.112, .185, .056], [.094, .252, .04]]) mesh(new THREE.TorusGeometry(r, .005, 6, 24), gold, head, 0, y, z).rotation.x = .3;
    bothSides(s => { const L = new THREE.Group(); L.position.set(s * .062, .15, .147); L.rotation.y = s * .38; head.add(L); mesh(new THREE.TorusGeometry(.032, .008, 8, 24), gold, L); mesh(new THREE.CircleGeometry(.03, 20), dark, L, 0, 0, -.001); mesh(new THREE.SphereGeometry(.014, 10, 8).scale(1, 1, .4), glow, L, 0, 0, .004).castShadow = false; for (let i = 0; i < 4; i++) mesh(new THREE.SphereGeometry(.0045, 6, 5), gold, head, s * (.028 - i * .004), .085 - i * .014, .2 + i * .038); });
    maskStrap(X, head);
  },
  function foxMask(X, head) {
    const { mesh, plain } = X, white = plain('#efe9df', { roughness: .35, side: THREE.DoubleSide }), paint = plain(X.C('c2'), { roughness: .4 }), dark = plain('#141014', { roughness: .4 });
    mesh(maskShell((u, y) => .075 * hill(u, y, 0, -.045, .04, .045) + .012 * hill(u, y, .06, .06, .04, .02)), white, head, 0, .115, .006);
    mesh(new THREE.SphereGeometry(.014, 10, 8).scale(1.3, .9, .8), dark, head, 0, .075, .232);
    bothSides(s => {
      const e = bent(new THREE.ConeGeometry(.052, .15, 14, 4), (x, y, z) => [x, y, z * .38]); const o = mesh(e, white, head, s * .1, .325, .045); o.rotation.z = -s * .22; const i = mesh(new THREE.ConeGeometry(.03, .1, 10).scale(1, 1, .3), paint, head, s * .1, .315, .06); i.rotation.z = -s * .22;
      mesh(curveTube([[s * .025, .175, .176], [s * .06, .2, .158], [s * .105, .215, .118]], .005, .009, 12, 6), paint, head);
      for (let j = 0; j < 3; j++) mesh(curveTube([[s * .055, .06 - j * .012, .172 - j * .006], [s * .09, .064 - j * .02, .142], [s * .118, .072 - j * .026, .108]], .004, .0015, 10, 5), paint, head);
    });
    mesh(new THREE.OctahedronGeometry(.018).scale(.8, 1.5, .4), paint, head, 0, .235, .15); maskEyes(X, head, .38, .15, 1.6); maskStrap(X, head);
  },
  function oniMask(X, head) {
    const { mesh, plain, hair } = X, red = plain(new THREE.Color(X.k.c1 === 5 || X.k.c1 === 12 ? '#a3202a' : X.C('c1')), { roughness: .3, side: THREE.DoubleSide }), bone = plain('#efe4c8', { roughness: .4 }), dark = plain('#0c070a', { roughness: .6 });
    mesh(maskShell((u, y) => .042 * Math.exp(-u / .022) * hill(0, y, 0, -.005, 1, .04) + .03 * hill(u, y, .045, .066, .05, .013) + .026 * hill(u, y, .085, -.03, .03, .03) + .02 * hill(u, y, 0, -.115, .05, .022)), red, head, 0, .115, .006);
    mesh(bent(new THREE.SphereGeometry(.05, 20, 10).scale(1.25, .42, .3), (x, y, z) => [x, y + x * x * 3, z]), dark, head, 0, .032, .15);
    for (let i = -3; i <= 3; i++) mesh(new RoundedBoxGeometry(.013, .014, .012, 1, .003), bone, head, i * .015, .043 + i * i * .0009, .168 - Math.abs(i) * .003);
    bothSides(s => {
      mesh(new THREE.ConeGeometry(.009, .05, 7), bone, head, s * .042, .048, .17); mesh(new THREE.ConeGeometry(.007, .032, 7).rotateX(Math.PI), bone, head, s * .024, .026, .172);
      mesh(horn(s, [[.06, .25, .1], [.085, .32, .13], [.1, .4, .115], [.085, .47, .07]], .026), bone, head);
      const b = mesh(curveTube([[s * .015, .172, .19], [s * .055, .195, .18], [s * .1, .22, .13]], .011, .005, 12, 6), hair, head); b.castShadow = false;
    });
    maskEyes(X, head, .3, .156); maskStrap(X, head);
  },
  function smilingMask(X, head) {
    const { mesh, plain, gold } = X, white = plain('#f1ede6', { roughness: .22, side: THREE.DoubleSide }), dark = plain('#0c090d', { roughness: .7 }), paint = plain(X.C('c1'), { roughness: .4 });
    mesh(maskShell((u, y) => .026 * Math.exp(-u / .02) * hill(0, y, 0, -.005, 1, .04) + .018 * hill(u, y, .07, -.025, .035, .03)), white, head, 0, .115, .006);
    mesh(curveTube([[-.078, .062, .147], [-.045, .024, .164], [0, .01, .171], [.045, .024, .164], [.078, .062, .147]], .009, .009, 24, 7), dark, head);
    bothSides(s => { mesh(curveTube([[s * .022, .142, .16], [s * .054, .16, .155], [s * .09, .138, .132]], .008, .008, 14, 6), dark, head); const e = mesh(new THREE.SphereGeometry(.011, 10, 8).scale(1.5, .7, .6), X.glow, head, s * .055, .146, .154); e.castShadow = false; mesh(new THREE.CylinderGeometry(.02, .02, .006, 18).rotateX(Math.PI / 2), paint, head, s * .083, .085, .142).rotation.y = s * .6; });
    mesh(new THREE.OctahedronGeometry(.016).scale(.7, 1.8, .4), paint, head, .054, .1, .166); mesh(new THREE.TorusGeometry(.158, .006, 6, 40, Math.PI).scale(.95, 1.22, 1), gold, head, 0, .115, .016); maskStrap(X, head);
  }
];

// ============================================================ HEADWEAR (0 is just above the brow; the eyes are at -.05)
const DOME = [[.165, -.035], [.17, .02], [.158, .075], [.122, .125], [.065, .155], [0, .163]];
function openHelm(X, hat, mat, trim) { // a bowl with a brow band, a nose guard and cheek plates
  const { mesh } = X; const d = lathe(DOME, 44); d.scale(1, 1, 1.06); mesh(d, mat, hat); mesh(new THREE.TorusGeometry(.17, .012, 8, 44).rotateX(Math.PI / 2).scale(1, 1.4, 1.06), trim, hat, 0, -.03, 0);
  mesh(new RoundedBoxGeometry(.024, .115, .014, 2, .005), trim, hat, 0, -.065, .19); mesh(strap([[0, -.02, .18], [0, .07, .172], [0, .14, .1], [0, .165, 0], [0, .14, -.1], [0, .06, -.17]], .026, .01), trim, hat);
  bothSides(s => { const c = lathe([[.145, -.215], [.158, -.15], [.169, -.03]], 10, 0, 9, s > 0 ? .85 : -1.5, .65); mesh(c, mat, hat); });
  for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * Math.PI * 2; mesh(new THREE.SphereGeometry(.0075, 6, 5), mat, hat, Math.sin(a) * .181, -.03, Math.cos(a) * .191); }
}
const MORE_HATS = [
  function wingedHelm(X, hat) {
    const { mesh, plain, glow } = X, white = plain('#f1ede2', { roughness: .7 }), trim = trimOf(X); openHelm(X, hat, polished(X, X.C('met')), trim);
    bothSides(s => { for (let i = 0; i < 6; i++) { const f = mesh(feather(.36 - i * .038, .06, 'x'), white, hat, s * (.172 + i * .003), .0 - i * .008, .035 - i * .016); f.rotation.set(-.12 - i * .27, 0, -s * .2); } mesh(new THREE.CylinderGeometry(.034, .034, .016, 20).rotateZ(Math.PI / 2), trim, hat, s * .182, .0, .025); mesh(new THREE.OctahedronGeometry(.018), glow, hat, s * .19, .0, .025); });
  },
  function hornedHelm(X, hat) {
    const { mesh, plain } = X, bone = plain('#dccdaa', { roughness: .45 }), trim = trimOf(X); openHelm(X, hat, polished(X, X.C('met'), .42), trim);
    bothSides(s => { mesh(horn(s, [[.14, .045, 0], [.25, .06, 0], [.335, .15, .015], [.335, .29, .045], [.27, .37, .07]], .05), bone, hat); const c = mesh(new THREE.TorusGeometry(.05, .012, 8, 22).rotateY(Math.PI / 2), trim, hat, s * .175, .048, 0); c.rotation.z = s * .1; });
  },
  function crusaderHelm(X, hat) {
    const { mesh, plain, glow } = X, mat = polished(X, X.C('met'), .36), trim = trimOf(X), dark = plain('#08070b', { roughness: 1 });
    mesh(lathe([[.158, -.255], [.17, -.12], [.18, -.02], [.176, .06], [.158, .11], [.1, .126], [0, .13]], 44), mat, hat);
    for (const y of [-.248, .062]) mesh(new THREE.TorusGeometry(y > 0 ? .177 : .16, .009, 6, 44).rotateX(Math.PI / 2), trim, hat, 0, y, 0);
    mesh(new RoundedBoxGeometry(.03, .33, .014, 2, .004), trim, hat, 0, -.09, .176).rotation.x = -.03;
    bothSides(s => { const bar = lathe([[.183, -.075], [.186, -.072], [.186, -.018], [.183, -.015]], 12, 0, 9, s > 0 ? .02 : -.8, .78); mesh(bar, trim, hat); const slit = lathe([[.1885, -.056], [.1885, -.034]], 10, 0, 9, s > 0 ? .13 : -.68, .55); dark.side = THREE.DoubleSide; mesh(slit, dark, hat); const e = mesh(new THREE.SphereGeometry(.012, 10, 8).scale(1.7, .6, .6), glow, hat, s * .06, -.045, .178); e.castShadow = false; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const a = s * (.28 + i * .13); mesh(new THREE.SphereGeometry(.006, 6, 5), dark, hat, Math.sin(a) * .171, -.12 - j * .028, Math.cos(a) * .171); } });
  },
  function dragonHelm(X, hat) {
    const { mesh, plain, glow } = X, mat = polished(X, X.C('c1'), .34), trim = X.gold, bone = plain('#e8dcc0', { roughness: .4 }), dark = plain('#0a070a', { roughness: .9 });
    const d = lathe([[.168, -.1], [.176, 0], [.165, .07], [.125, .125], [.06, .155], [0, .162]], 40, 0, 9, .75, Math.PI * 2 - 1.5); mesh(d, mat, hat); const f = lathe([[.176, -.012], [.176, .02], [.165, .07], [.125, .125], [.06, .155], [0, .162]], 20, 0, 9, -.8, 1.6); mesh(f, mat, hat);
    const sn = new THREE.SphereGeometry(1, 30, 20); bent(sn, (x, y, z) => { const t = clamp(z, -1, 1) * .5 + .5; return [x * lerp(.13, .062, t), Math.max(-.018, y * lerp(.085, .042, t)) + .012 * hill(x, z, 0, .75, 1, .2), z * .17]; }); mesh(sn, mat, hat, 0, .03, .19);
    bothSides(s => {
      mesh(new THREE.SphereGeometry(.013, 8, 6), dark, hat, s * .026, .068, .33); mesh(curveTube([[s * .035, .07, .29], [s * .07, .105, .2], [s * .115, .12, .1]], .012, .022, 14, 7), trim, hat);
      const e = mesh(new THREE.SphereGeometry(.018, 10, 8).scale(.6, .7, 1.4), glow, hat, s * .098, .078, .165); e.castShadow = false;
      for (let i = 0; i < 6; i++) { const t = i / 5; mesh(new THREE.ConeGeometry(.0085, i % 2 ? .03 : .045, 6).rotateX(Math.PI), bone, hat, s * lerp(.112, .035, t * t), -.0, lerp(.175, .338, t)); }
      mesh(horn(s, [[.1, .1, -.02], [.16, .17, -.1], [.2, .21, -.22], [.17, .3, -.32]], .036), bone, hat); mesh(horn(s, [[.15, .0, -.05], [.21, .03, -.12], [.24, .06, -.2]], .024), bone, hat);
      const j = lathe([[.15, -.24], [.166, -.17], [.17, -.09]], 10, 0, 9, s > 0 ? .7 : -1.6, .9); mesh(j, mat, hat); for (let i = 0; i < 3; i++) { const a = s * (.76 + i * .2); mesh(new THREE.ConeGeometry(.009, .04, 6), bone, hat, Math.sin(a) * .17, -.075, Math.cos(a) * .17); }
    });
    for (let i = 0; i < 6; i++) { const a = -.35 + i * .36, c = new THREE.ConeGeometry(.022, .085 - i * .006, 5).scale(.4, 1, 1.2); c.rotateX(-a - .4); mesh(c, trim, hat, 0, .02 + Math.cos(a) * .165, -Math.sin(a) * .17); }
  },
  function samuraiHelm(X, hat) {
    const { mesh, plain, glow } = X, lac = plain(X.C('c1'), { roughness: .24, metalness: .25, side: THREE.DoubleSide }), trim = X.gold, cord = plain(X.C('c2'), { roughness: .8, side: THREE.DoubleSide });
    mesh(lathe(DOME.map(([r, y]) => [r * 1.02, y * 1.08]), 44), lac, hat); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .13; mesh(curveTube([[.176, -.03], [.18, .03], [.16, .09], [.115, .143], [.04, .174]].map(([r, y]) => [Math.sin(a) * r, y, Math.cos(a) * r]), .0045, .003, 12, 5), trim, hat); }
    mesh(new THREE.SphereGeometry(.024, 14, 10).scale(1, .6, 1), trim, hat, 0, .178, 0);
    const v = lathe([[.176, -.012], [.21, -.022], [.245, -.045]], 20, 0, 9, -1, 2); mesh(v, lac, hat); mesh(lathe([[.243, -.052], [.251, -.046], [.244, -.039]], 20, 0, 9, -1.01, 2.02), trim, hat);
    for (let i = 0; i < 4; i++) { const r = .185 + i * .026, y = -.04 - i * .048; mesh(lathe([[r + .026, y - .05], [r + .012, y - .02], [r, y]], 30, 0, 9, 1.02, Math.PI * 2 - 2.04), lac, hat); mesh(lathe([[r + .0275, y - .052], [r + .031, y - .046], [r + .024, y - .038]], 30, 0, 9, 1.01, Math.PI * 2 - 2.02), i % 2 ? cord : trim, hat); }
    bothSides(s => { const w = mesh(bent(new THREE.CylinderGeometry(.04, .052, .012, 20).rotateX(Math.PI / 2), (x, y, z) => [x, y * 1.2, z]), lac, hat, s * .195, -.03, .115); w.rotation.y = s * .75; mesh(new THREE.TorusGeometry(.02, .004, 6, 18), trim, hat, s * .2, -.03, .123).rotation.y = s * .75; mesh(bent(horn(s, [[.012, .02, .185], [.1, .09, .195], [.17, .2, .18], [.185, .33, .15]], .026), (x, y, z) => [x, y, .18 + (z - .18) * .35 - Math.max(0, y - .1) * .12]), trim, hat); });
    mesh(new THREE.CylinderGeometry(.034, .034, .014, 24).rotateX(Math.PI / 2), trim, hat, 0, .035, .188); mesh(new THREE.OctahedronGeometry(.02).scale(1, 1, .6), glow, hat, 0, .035, .197);
    mesh(curveTube([[-.15, -.06, .05], [-.12, -.2, .07], [0, -.265, .085], [.12, -.2, .07], [.15, -.06, .05]], .008, .008, 26, 6), cord, hat);
  },
  function royalCrown(X, hat) {
    const { mesh, gold, glow, plain, M } = X, velvet = M('cloth', X.C('c1')), fur = plain('#efe9de', { roughness: 1 });
    mesh(new THREE.TorusGeometry(.158, .026, 10, 40).rotateX(Math.PI / 2).scale(1, 1, 1), fur, hat, 0, .045, 0); mesh(lathe([[.158, .06], [.163, .062], [.166, .125], [.16, .13]], 44), gold, hat); mesh(bent(new THREE.SphereGeometry(.15, 32, 16, 0, 6.3, 0, 1.57), (x, y, z) => { const a = Math.atan2(z, x), n = 1 + .05 * Math.sin(a * 8); return [x * n, y * .85, z * n]; }), velvet, hat, 0, .11, 0);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, x = Math.sin(a), z = Math.cos(a), big = i % 2 === 0; mesh(new THREE.ConeGeometry(.03, big ? .12 : .075, 4).scale(1, 1, .4).rotateY(a), gold, hat, x * .164, big ? .185 : .16, z * .164); mesh(new THREE.SphereGeometry(big ? .015 : .011, 10, 8), gold, hat, x * .164, big ? .25 : .2, z * .164); mesh(new THREE.OctahedronGeometry(big ? .02 : .012), glow, hat, x * .17, .094, z * .17); }
    for (const r of [0, Math.PI / 2]) mesh(new THREE.TorusGeometry(.15, .01, 6, 30, Math.PI).rotateY(r), gold, hat, 0, .115, 0); mesh(new THREE.SphereGeometry(.026, 14, 10), gold, hat, 0, .285, 0); mesh(new THREE.OctahedronGeometry(.026).scale(.8, 1.4, .8), glow, hat, 0, .33, 0);
  },
  function jesterCap(X, hat) {
    const { mesh, M, gold } = X, a = M('cloth', X.C('c1'), Object.assign({ side: THREE.DoubleSide }, X.em), X.dyed('c1')), b = M('cloth', X.C('c2'), { side: THREE.DoubleSide });
    for (const [m, a0] of [[a, 0], [b, Math.PI]]) mesh(X.tile(lathe([[.168, -.02], [.172, .03], [.155, .09], [.11, .14], [0, .17]], 22, 0, 9, a0, Math.PI), .6, .3), m, hat);
    const tail = (pts, m) => { mesh(curveTube(pts, .1, .018, 26, 12), m, hat); const e = pts[pts.length - 1]; mesh(new THREE.SphereGeometry(.036, 14, 10), gold, hat, e[0], e[1] - .02, e[2]); mesh(new THREE.TorusGeometry(.034, .005, 6, 18).rotateX(Math.PI / 2), gold, hat, e[0], e[1] - .02, e[2]); };
    tail([[.05, .06, 0], [.17, .2, 0], [.32, .19, .02], [.38, .04, .04]], a); tail([[-.05, .06, 0], [-.17, .2, 0], [-.32, .19, .02], [-.38, .04, .04]], b); tail([[0, .08, -.03], [0, .25, -.08], [0, .29, -.22], [0, .15, -.33]], a);
    for (let i = 0; i < 9; i++) { const q = i / 9 * Math.PI * 2; mesh(new THREE.ConeGeometry(.042, .07, 4).scale(1, 1, .3).rotateX(Math.PI).rotateY(q), i % 2 ? a : b, hat, Math.sin(q) * .176, -.03, Math.cos(q) * .176); } mesh(new THREE.TorusGeometry(.173, .013, 8, 44).rotateX(Math.PI / 2), gold, hat, 0, .005, 0);
  },
  function strawHat(X, hat) {
    const { mesh, M, plain } = X, straw = M('cloth', '#d8b56a', { side: THREE.DoubleSide }), dark = plain('#8a6a34', { roughness: .9 }), band = M('cloth', X.C('c1'));
    mesh(X.tile(lathe([[.46, -.015], [.4, .02], [.27, .085], [.13, .165], [.03, .215], [0, .22]], 56, .012, 30), 6, 1), straw, hat);
    for (const [r, y] of [[.46, -.013], [.36, .044], [.255, .096], [.16, .151]]) mesh(new THREE.TorusGeometry(r, .005, 5, 56).rotateX(Math.PI / 2), dark, hat, 0, y, 0); mesh(new THREE.TorusGeometry(.15, .014, 8, 40).rotateX(Math.PI / 2), band, hat, 0, .04, 0);
    bothSides(s => { mesh(curveTube([[s * .16, .03, .02], [s * .145, -.12, .05], [s * .08, -.235, .08], [0, -.26, .085]], .006, .006, 18, 5), band, hat); });
  },
  function pharaoh(X, hat) {
    const { mesh, M, gold, glow } = X, cloth = M('cloth', X.C('c1'), { side: THREE.DoubleSide }); gold.side = THREE.DoubleSide;
    for (let i = 0; i < 5; i++) { const y0 = .01 + i * .032, r = y => .172 * Math.sqrt(Math.max(0, 1 - Math.pow((y - .0) / .175, 2))); mesh(lathe([[r(y0), y0], [r(y0 + .016), y0 + .016], [r(y0 + .033) || .001, y0 + .033]], 40), i % 2 ? gold : cloth, hat); }
    const out = y => .172 + .1 * Math.sin(clamp((.02 - y) / .26, 0, 1) * Math.PI * .62); for (let i = 0; i < 9; i++) { const y0 = .012 - i * .029; mesh(lathe([[out(y0 - .029), y0 - .029], [out(y0), y0]], 32, 0, 9, .92, Math.PI * 2 - 1.84), i % 2 ? gold : cloth, hat); }
    bothSides(s => { for (let i = 0; i < 9; i++) mesh(new RoundedBoxGeometry(.085 - i * .002, .0285, .016, 1, .004), i % 2 ? gold : cloth, hat, s * .15, -.2 - i * .028, .13 + Math.min(.03, i * .012)); });
    mesh(lathe([[.174, -.012], [.181, -.008], [.181, .02], [.174, .024]], 40), gold, hat);
    mesh(curveTube([[0, .0, .182], [0, .045, .21], [0, .085, .19], [0, .125, .215], [0, .135, .25]], .013, .009, 22, 8), gold, hat); mesh(new THREE.SphereGeometry(.03, 14, 10).scale(1, 1.25, .35), gold, hat, 0, .1, .205); mesh(new THREE.OctahedronGeometry(.014), glow, hat, 0, .1, .221);
  },
  function turban(X, hat) {
    const { mesh, M, gold, glow, plain } = X, cloth = M('cloth', X.C('c1'), Object.assign({}, X.em), X.dyed('c1')), plume = plain(X.C('c2'), { roughness: .8 });
    mesh(new THREE.SphereGeometry(.15, 28, 16, 0, 6.3, 0, 1.7), cloth, hat, 0, .045, 0);
    for (let i = 0; i < 6; i++) { const t = i / 5, o = mesh(new THREE.TorusGeometry(.145 - t * .05, .052 - t * .006, 12, 44).rotateX(Math.PI / 2), cloth, hat, 0, .02 + t * .13, -.008); o.rotation.z = (i % 2 ? 1 : -1) * (.24 - t * .1); o.rotation.x = -.12; }
    mesh(new THREE.TorusGeometry(.036, .01, 8, 24), gold, hat, 0, .07, .2); mesh(new THREE.OctahedronGeometry(.031).scale(1, 1.2, .6), glow, hat, 0, .07, .205); for (const r of [-.22, 0, .22]) { const f = mesh(feather(r ? .2 : .28, .05), plume, hat, r * .04, .1, .19); f.rotation.set(-.12, 0, -r * 1.4); }
  },
  function topHat(X, hat) {
    const { mesh, M, gold, glow } = X, felt = M('cloth', X.C('c1'), { side: THREE.DoubleSide }), band = M('cloth', X.C('c2')); felt.normalScale.setScalar(.25);
    mesh(X.tile(bent(lathe([[.15, .03], [.2, .022], [.265, .03], [.27, .04], [.2, .036], [.15, .045]], 48), (x, y, z) => [x, y + x * x * .55 - z * z * .2, z]), 2, .3), felt, hat);
    const g = new THREE.CylinderGeometry(.185, .155, .36, 40, 8, true); bent(g, (x, y, z) => { const k = 1 - .09 * Math.sin((y / .36 + .5) * Math.PI); return [x * k, y, z * k]; }); mesh(X.tile(g, 1.5, .8), felt, hat, 0, .21, -.01).rotation.x = -.06; mesh(new THREE.CylinderGeometry(.186, .186, .012, 40), felt, hat, 0, .39, -.021).rotation.x = -.06;
    mesh(new THREE.CylinderGeometry(.158, .159, .06, 40, 1, true), band, hat, 0, .075, 0); mesh(new RoundedBoxGeometry(.055, .055, .012, 1, .004), gold, hat, 0, .075, .16); mesh(new THREE.OctahedronGeometry(.018), glow, hat, 0, .075, .168);
  },
  function pumpkinHead(X, hat) {
    const { mesh, plain, glow } = X, rind = plain('#c9601a', { roughness: .48 }), stem = plain('#5d6a2c', { roughness: .8 }), P3 = new THREE.Shape();
    const g = new THREE.SphereGeometry(.23, 72, 36); bent(g, (x, y, z) => { const a = Math.atan2(x, z), n = 1 - .085 * Math.pow(Math.abs(Math.cos(a * 5)), 6), q = 1 - .3 * Math.exp(-(x * x + z * z) / .006); return [x * n, y * .86 * q, z * n]; }); mesh(g, rind, hat, 0, -.05, 0);
    mesh(curveTube([[0, .09, 0], [.0, .16, .0], [.035, .21, -.02]], .034, .02, 12, 7), stem, hat); mesh(curveTube([[.01, .14, 0], [.09, .17, .04], [.14, .12, .06], [.12, .15, .1]], .007, .003, 18, 5), stem, hat);
    const skin = (x, y) => { const v = y / .86, z = Math.sqrt(Math.max(.0001, .23 * .23 - x * x - v * v)); return [x, y - .05, z + .003]; };   // a point on the front of the rind
    const cut = pts => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), q = new THREE.ShapeGeometry(s); bent(q, (x, y) => skin(x, y)); mesh(q, glow, hat).castShadow = false; };
    glow.side = THREE.DoubleSide; bothSides(s => { cut([[s * .03, .02], [s * .115, .045], [s * .078, .085]]); }); cut([[-.018, -.02], [.018, -.02], [0, .015]]);
    const n = 8; for (let i = 0; i < n; i++) { const x0 = -.12 + i * .03, x1 = x0 + .03, top = x => -.055 + x * x * 2.4, low = x => -.105 + x * x * 5.2 * .8, m = (x0 + x1) / 2; if (i % 2) cut([[x0, top(x0)], [x0, low(x0)], [x1, low(x1)], [x1, top(x1)]]); else cut([[x0, top(x0) - .018], [x0, low(x0)], [m, low(m) + .02], [x1, low(x1)], [x1, top(x1) - .018]]); }
  },
  function mushroomCap(X, hat) {
    const { mesh, plain, M } = X, top = plain(X.C('c1'), { roughness: .42 }), pale = plain('#eee3cc', { roughness: .85, side: THREE.DoubleSide }), prof = [[.36, .0], [.372, .03], [.335, .11], [.245, .195], [.12, .245], [0, .258]];
    mesh(lathe(prof, 56), top, hat, 0, .0, 0); mesh(lathe([[.15, .035], [.25, .02], [.362, .0]], 72, .05, 60, 0, Math.PI * 2, 1), pale, hat); mesh(lathe([[.15, -.03], [.165, .0], [.15, .05]], 36), pale, hat);
    const R = seeded(12); for (let i = 0; i < 22; i++) { const t = .08 + (i / 22) * .84, a = i * 2.4, q = t * (prof.length - 1), j = Math.floor(q), f = q - j, r = lerp(prof[prof.length - 1 - j][0], prof[prof.length - 2 - j][0], f), y = lerp(prof[prof.length - 1 - j][1], prof[prof.length - 2 - j][1], f), n = v3(Math.sin(a) * r, .1 + (1 - t) * .3, Math.cos(a) * r).normalize(), s = .018 + R() * .024, g = new THREE.SphereGeometry(s, 12, 8).scale(1, .35, 1).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), n)); mesh(g, pale, hat, Math.sin(a) * r, y, Math.cos(a) * r); }
  },
  function halo(X, hat) {
    const { mesh, glow, gold } = X; const h = new THREE.Group(); h.position.set(0, .24, -.03); h.rotation.x = -.16; hat.add(h); mesh(new THREE.TorusGeometry(.175, .0105, 10, 60).rotateX(Math.PI / 2), glow, h).castShadow = false; mesh(new THREE.TorusGeometry(.2, .006, 8, 60).rotateX(Math.PI / 2), gold, h);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mesh(new THREE.OctahedronGeometry(.012).scale(1, .6, i % 3 ? 2 : 3.6).rotateY(a), gold, h, Math.sin(a) * .225, 0, Math.cos(a) * .225); }
  },
  function flowerWreath(X, hat) {
    const { mesh, plain, glow } = X, green = plain('#4c7a34', { roughness: .8 }), petals = [plain(X.C('c1'), { roughness: .6 }), plain(X.C('c2'), { roughness: .6 }), plain('#f6efe2', { roughness: .6 })], h = new THREE.Group(); h.position.y = .055; h.rotation.x = -.14; hat.add(h);
    mesh(new THREE.TorusGeometry(.16, .012, 7, 44).rotateX(Math.PI / 2), green, h); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, g = new THREE.SphereGeometry(.034, 8, 6).scale(.42, .16, 1); g.rotateX((i % 2 ? -.6 : .5)); g.rotateY(a + (i % 2 ? .9 : -.9)); mesh(g, green, h, Math.sin(a) * .172, i % 2 ? .012 : -.01, Math.cos(a) * .172); }
    for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2, big = i % 3 === 0 ? 1.35 : .95, bloom = (g, m) => mesh(g.rotateY(a), m, h, Math.sin(a) * .178, .014, Math.cos(a) * .178); for (let j = 0; j < 5; j++) { const q = j / 5 * Math.PI * 2; bloom(new THREE.SphereGeometry(.017 * big, 9, 7).scale(1, 1, .5).translate(Math.cos(q) * .019 * big, Math.sin(q) * .019 * big, .008), petals[i % 3]); } bloom(new THREE.SphereGeometry(.009 * big, 8, 6).translate(0, 0, .017), glow); }
  },
  function plumedHat(X, hat) {
    const { mesh, M, gold, glow, plain } = X, felt = M('cloth', X.C('c1'), { side: THREE.DoubleSide }), band = M('cloth', X.C('c2')), plume = plain(new THREE.Color(X.C('c2')).lerp(new THREE.Color('#ffffff'), .25), { roughness: .9 }); felt.normalScale.setScalar(.3);
    mesh(X.tile(bent(lathe([[.15, .03], [.24, .02], [.36, .02], [.366, .03], [.24, .034], [.15, .045]], 60), (x, y, z) => { const r = Math.hypot(x, z), k = clamp((r - .16) / .2, 0, 1), up = clamp(x / .2, 0, 1); return [x * (1 - up * k * .36), y + up * k * k * .2 - (1 - up) * k * .02, z]; }), 2, .4), felt, hat);
    mesh(X.tile(lathe([[.155, .035], [.158, .1], [.15, .155], [.11, .178], [0, .172]], 40), 1.4, .4), felt, hat); mesh(new THREE.CylinderGeometry(.16, .16, .034, 40, 1, true), band, hat, 0, .058, 0);
    const c = new THREE.CatmullRomCurve3([v3(.15, .07, .08), v3(.2, .24, .02), v3(.16, .36, -.12), v3(.05, .36, -.3), v3(-.04, .24, -.42)]), p = v3(), t = v3(); for (let i = 0; i < 24; i++) { const q = i / 23; c.getPointAt(q, p); c.getTangentAt(q, t); const L = .1 * Math.sin(.35 + q * 2.4); for (const s of [-1, 1]) { const g = feather(L, .034); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), v3(t.x * .8 + s * .75, t.y * .8 - .18, t.z * .8).normalize())); mesh(g, plume, hat, p.x, p.y, p.z); } }
    mesh(new THREE.CylinderGeometry(.027, .027, .012, 20).rotateX(Math.PI / 2), gold, hat, .142, .066, .09).rotation.y = 1; mesh(new THREE.OctahedronGeometry(.016), glow, hat, .149, .066, .096);
  }
];

// ============================================================ BACKS. Pieces in 'wings' beat; the one in 'spin' turns
function featherWings(X, z, col, tint) {
  const m = X.plain(col, { roughness: .72 }), n = X.plain(tint, { roughness: .8 });
  return [-1, 1].map(s => {
    const g = new THREE.Group(); g.position.set(s * .07, .3, z); X.chest.add(g); const edge = t => [s * (.03 + .62 * t), .02 + .4 * Math.sin(Math.min(1, t * 1.2) * 1.5) - .1 * t * t, -.02 - .1 * t], turn = t => -s * lerp(2.75, .62, Math.pow(t, .8));
    X.mesh(curveTube([edge(0), edge(.3), edge(.65), edge(1)], .036, .016, 18, 8), n, g);
    const row = (N, L0, L1, w, dz, mat) => { for (let i = 0; i < N; i++) { const t = i / (N - 1), e = edge(t), f = X.mesh(feather(lerp(L0, L1, t), w), mat, g, e[0], e[1], e[2] + dz - i * .0012); f.rotation.z = turn(t); } };
    row(15, .4, .92, .12, -.012, m); row(12, .27, .56, .1, .0, n); row(10, .15, .3, .085, .012, m); return g;
  });
}
const MORE_BACKS = [
  (X, z) => ({ wings: featherWings(X, z, '#f3efe6', '#d9d4c8') }),
  (X, z) => ({ wings: featherWings(X, z, '#1a1822', '#2b2838') }),
  function dragonWings(X, z) {
    const skin = X.plain(new THREE.Color(X.C('c1')).multiplyScalar(.75), { roughness: .55, side: THREE.DoubleSide }), bone = X.plain('#2c2229', { roughness: .5 });
    return { wings: [-1, 1].map(s => {
      const g = new THREE.Group(); g.position.set(s * .07, .28, z); X.chest.add(g); const S = new THREE.Shape(), at = (x, y) => [s * x, y];
      S.moveTo(...at(0, .02)); S.lineTo(...at(.34, .5)); S.lineTo(...at(1, .72)); S.quadraticCurveTo(...at(.74, .42), ...at(.98, .12)); S.quadraticCurveTo(...at(.66, .08), ...at(.66, -.34)); S.quadraticCurveTo(...at(.42, -.12), ...at(.24, -.42)); S.quadraticCurveTo(...at(.16, -.16), ...at(0, -.16));
      const curve = (x, y) => -.06 - .16 * Math.abs(x) + .05 * Math.sin(Math.abs(x) * 9 + y * 6); X.mesh(bent(new THREE.ShapeGeometry(S, 14), (x, y) => [x, y, curve(x, y)]), skin, g);
      const rod = (pts, r) => X.mesh(curveTube(pts.map(([x, y]) => [s * x, y, curve(s * x, y)]), r, .006, 16, 7), bone, g); rod([[0, .02], [.16, .3], [.34, .5]], .032); rod([[.34, .5], [.68, .66], [1, .72]], .022); rod([[.34, .5], [.7, .36], [.98, .12]], .018); rod([[.34, .5], [.55, .12], [.66, -.34]], .018); rod([[.34, .5], [.3, .05], [.24, -.42]], .016);
      X.mesh(new THREE.ConeGeometry(.018, .1, 7), X.gold, g, s * .33, .57, curve(s * .34, .5)); return g;
    }) };
  },
  function butterflyWings(X, z) {
    const wing = X.plain(X.C('c1'), { roughness: .45, side: THREE.DoubleSide, emissive: new THREE.Color(X.C('glow')), emissiveIntensity: .22 }), rim = X.plain('#17121c', { roughness: .5 }), dot = X.plain(X.C('c2'), { roughness: .5, side: THREE.DoubleSide });
    return { wings: [-1, 1].map(s => {
      const g = new THREE.Group(); g.position.set(s * .05, .26, z - .03); X.chest.add(g);
      const lobe = (pts, spots) => { const c = new THREE.CatmullRomCurve3([[0, 0], ...pts].map(p => v3(s * p[0], p[1], 0)), true, 'catmullrom', .5), P = c.getPoints(60); X.mesh(new THREE.ShapeGeometry(new THREE.Shape(P.map(p => new THREE.Vector2(p.x, p.y)))), wing, g); X.mesh(new THREE.TubeGeometry(c, 60, .013, 6, true), rim, g); for (const p of pts) X.mesh(curveTube([[0, 0, .004], [s * p[0] * .5, p[1] * .55, .004], [s * p[0] * .94, p[1] * .94, .004]], .008, .003, 10, 5), rim, g); for (const [x, y, r] of spots) for (const d of [.006, -.006]) { X.mesh(new THREE.CircleGeometry(r, 22), dot, g, s * x, y, d); X.mesh(new THREE.CircleGeometry(r * .5, 18), X.glow, g, s * x, y, d * 1.6).castShadow = false; } };
      X.glow.side = THREE.DoubleSide; lobe([[.22, .46], [.58, .72], [.78, .52], [.56, .12]], [[.55, .52, .085], [.36, .33, .05], [.66, .36, .04]]); lobe([[.44, -.06], [.56, -.32], [.36, -.56], [.14, -.3]], [[.38, -.32, .065], [.24, -.18, .035]]); return g;
    }) };
  },
  function warBanner(X, z) {
    const { mesh, chest, gold, glow, M } = X, wood = M('wood', '#a8805c'), cloth = M('cloth', X.C('c1'), Object.assign({ side: THREE.DoubleSide }, X.em), X.dyed('c1')), back = M('cloth', X.C('c2'), { side: THREE.DoubleSide }); const g = new THREE.Group(); g.position.set(0, 0, z - .05); g.rotation.x = -.05; chest.add(g);
    mesh(new THREE.CylinderGeometry(.015, .018, 1.75, 10), wood, g, 0, .8, 0); mesh(new THREE.CylinderGeometry(.01, .01, .42, 8).rotateZ(Math.PI / 2), wood, g, 0, 1.6, 0); mesh(new THREE.OctahedronGeometry(.045).scale(.7, 1.7, .7), gold, g, 0, 1.73, 0); bothSides(s => mesh(new THREE.SphereGeometry(.018, 10, 8), gold, g, s * .215, 1.6, 0));
    const w = new THREE.PlaneGeometry(.36, .6, 10, 16), wave = (x, y) => .018 * Math.sin(x * 14 + y * 5) + .012; mesh(X.tile(bent(w, (x, y) => [x, y < -.2 ? y + Math.abs(x) * .5 * clamp((-.2 - y) / .1, 0, 1) - .04 * clamp((-.2 - y) / .1, 0, 1) : y, wave(x, y)]), .6, 1), cloth, g, 0, 1.3, -.012);
    bothSides(s => mesh(curveTube([[s * .18, 1.59, .01], [s * .18, 1.35, .015], [s * .18, 1.09, .015]], .007, .007, 10, 5), gold, g)); for (const d of [-.012, .046]) { mesh(new THREE.TorusGeometry(.085, .01, 6, 34), gold, g, 0, 1.36, d); const e = mesh(new THREE.OctahedronGeometry(.052).scale(.75, 1.35, .15), glow, g, 0, 1.36, d); e.castShadow = false; } mesh(new RoundedBoxGeometry(.14, .1, .05, 2, .014), X.leather, g, 0, .15, .01);
  },
  function runeRing(X, z) {
    const g = new THREE.Group(); g.position.set(0, .42, z - .12); X.chest.add(g); const { mesh, glow, gold } = X; mesh(new THREE.TorusGeometry(.5, .008, 8, 80), glow, g).castShadow = false; mesh(new THREE.TorusGeometry(.42, .012, 8, 70), gold, g); mesh(new THREE.TorusGeometry(.455, .004, 6, 70), glow, g).castShadow = false;
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, q = mesh(new THREE.OctahedronGeometry(.05).scale(.55, i % 2 ? 1.3 : 2.1, .3), i % 2 ? gold : glow, g, Math.sin(a) * .5, Math.cos(a) * .5, 0); q.rotation.z = -a; } return { spin: g };
  },
  function crossedBlades(X, z) {
    const { mesh, chest, gold, glow, leather } = X, blade = polished(X, '#dfe5ee', .22); bothSides(s => { const g = new THREE.Group(); g.position.set(0, .14, z - .035 - (s > 0 ? .032 : 0)); g.rotation.z = s * .72; chest.add(g);
      mesh(bent(new THREE.BoxGeometry(.062, .82, .016, 2, 8), (x, y, z) => [x * (y < -.32 ? Math.max(.05, (y + .41) / .09) : 1), y, z * (Math.abs(x) > .02 ? .2 : 1)]), blade, g, 0, -.1, 0); mesh(new RoundedBoxGeometry(.2, .03, .036, 2, .01), gold, g, 0, .32, 0); mesh(new THREE.CylinderGeometry(.015, .017, .19, 10), leather, g, 0, .425, 0); mesh(new THREE.SphereGeometry(.027, 12, 10), gold, g, 0, .53, 0); mesh(new THREE.OctahedronGeometry(.02).scale(1, 1.4, 1.2), glow, g, 0, .32, 0); });
    mesh(new THREE.TorusGeometry(.06, .02, 8, 24), leather, chest, 0, .14, z - .01);
  },
  function travellersPack(X, z) {
    const { mesh, chest, gold, leather, glow, plain, M } = X, canvas = M('cloth', '#8a6a44'), roll = M('cloth', X.C('c1')), paper = plain('#e8dcc0', { roughness: .8 }), g = new THREE.Group(); g.position.set(0, .14, z - .12); chest.add(g);
    mesh(new RoundedBoxGeometry(.34, .38, .19, 4, .06), canvas, g); mesh(new RoundedBoxGeometry(.35, .16, .205, 3, .05), leather, g, 0, .14, -.004); mesh(new RoundedBoxGeometry(.2, .15, .07, 3, .025), canvas, g, 0, -.08, -.115); bothSides(s => { mesh(new RoundedBoxGeometry(.026, .22, .014, 1, .004), leather, g, s * .09, .05, -.106); mesh(new RoundedBoxGeometry(.036, .034, .012, 1, .004), gold, g, s * .09, .02, -.113); mesh(new THREE.CylinderGeometry(.045, .045, .15, 14), leather, g, s * .195, -.06, 0); });
    mesh(new THREE.CylinderGeometry(.07, .07, .46, 20).rotateZ(Math.PI / 2), roll, g, 0, .27, 0); bothSides(s => { mesh(new THREE.TorusGeometry(.072, .009, 6, 22).rotateY(Math.PI / 2), leather, g, s * .13, .27, 0); }); for (const [x, r] of [[.05, .2], [-.06, -.12]]) { const q = mesh(new THREE.CylinderGeometry(.022, .022, .34, 12), paper, g, x, .3, .075); q.rotation.z = r; }
    mesh(lathe([[0, 0], [.026, .005], [.03, .05], [.012, .08], [.015, .1]], 12), glow, g, .195, .0, 0);
  },
  function halfCape(X, z) {
    const { mesh, chest, gold, glow, M } = X, g = new THREE.PlaneGeometry(.5, 1.05, 12, 18); bent(g, (x, y) => { const t = .5 - y / 1.05; return [x * (.75 + t * .5), y, -.03 - .03 * Math.cos(x * 30) * t - x * x * .5]; });
    mesh(X.tile(g, .7, .9), M('cloth', X.C('c2'), Object.assign({ side: THREE.DoubleSide }, X.em), Object.assign({ cape: 1 }, X.dyed('c2'))), chest, .19, -.06, z + .03);
    const cl = M('cloth', X.C('c2'), { side: THREE.DoubleSide }), d = new THREE.SphereGeometry(.2, 28, 14, 0, Math.PI * 2, 0, 1.45); bent(d, (x, y, zz) => { const a = Math.atan2(zz, x), n = 1 + .06 * Math.sin(a * 9) * (1 - y / .2); return [x * .95 * n, y * .85, zz * 1.1 * n]; }); mesh(X.tile(d, .6, .3), cl, chest, .27, .37, -.01).rotation.z = -.35;
    mesh(curveTube([[.16, .5, .13], [.02, .44, .2], [-.12, .47, .15], [-.17, .52, .02]], .009, .009, 20, 6), gold, chest); mesh(new THREE.CylinderGeometry(.04, .044, .018, 24).rotateX(Math.PI / 2), gold, chest, .17, .47, .16); mesh(new THREE.OctahedronGeometry(.024).scale(1, 1, .6), glow, chest, .17, .47, .172);
  }
];

// ============================================================ SHOULDERS, worn over whatever the outfit has
const onShoulders = f => { bothSides(s => f(s)); };
const MORE_SHOULDERS = [
  function spikes(X) {
    const m = polished(X, X.C('met')), { mesh, chest } = X; onShoulders(s => { const g = new THREE.Group(); g.position.set(s * .31, .43, 0); g.rotation.z = -s * .35; chest.add(g); mesh(new THREE.SphereGeometry(.17, 28, 12, 0, 6.2832, 0, 1.4).scale(1.05, .8, 1.1), m, g); mesh(new THREE.TorusGeometry(.17, .012, 8, 36).rotateX(Math.PI / 2).scale(1.04, 1, 1.09), X.gold, g, 0, .024, 0); for (const [x, z, L] of [[.02, 0, .2], [.1, .07, .14], [.1, -.07, .14], [-.05, .09, .1], [-.05, -.09, .1]]) { const d = v3(s * x * 1.2, .14, z).normalize(), c = new THREE.ConeGeometry(.03, L, 9); c.translate(0, L * .4, 0); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d)); mesh(c, m, g, d.x * .15, d.y * .13, d.z * .16); } });
  },
  function dragonHeads(X) {
    const { mesh, chest, plain, glow, gold } = X, m = polished(X, X.C('met'), .34), bone = plain('#e8dcc0', { roughness: .4 }), dark = plain('#0a070a', { roughness: .9 });
    onShoulders(s => { const g = new THREE.Group(); g.position.set(s * .33, .47, .02); g.rotation.y = s * .55; g.rotation.z = -s * .15; chest.add(g);
      mesh(new THREE.SphereGeometry(.12, 24, 16).scale(1, .85, 1.15), m, g); const up = new THREE.SphereGeometry(1, 22, 14); bent(up, (x, y, z) => { const t = z * .5 + .5; return [x * lerp(.095, .05, t), Math.max(-.01, y * lerp(.07, .04, t)), z * .14]; }); mesh(up, m, g, 0, .02, .16); const lo = up.clone(); bent(lo, (x, y, z) => [x * .85, -y * .5, z * .85]); const j = mesh(lo, m, g, 0, -.035, .14); j.rotation.x = .3; mesh(new THREE.BoxGeometry(.09, .03, .16), dark, g, 0, -.012, .13);
      bothSides(q => { const e = mesh(new THREE.SphereGeometry(.014, 8, 6), glow, g, q * .062, .058, .125); e.castShadow = false; mesh(horn(q, [[.05, .07, .02], [.08, .14, -.06], [.09, .16, -.16]], .024), bone, g); for (let i = 0; i < 4; i++) mesh(new THREE.ConeGeometry(.007, .03, 5).rotateX(Math.PI), bone, g, q * (.072 - i * .012), .0, .16 + i * .035); }); for (let i = 0; i < 4; i++) mesh(new THREE.ConeGeometry(.015, .05, 5).rotateX(-.5), gold, g, 0, .1 - i * .012, .03 - i * .045); mesh(new THREE.TorusGeometry(.125, .013, 8, 30).rotateX(Math.PI / 2), gold, g, 0, -.04, -.01); });
  },
  function skulls(X) {
    const { mesh, chest, plain, glow } = X, bone = plain('#e6dcc4', { roughness: .55 }), dark = plain('#120e12', { roughness: 1 });
    onShoulders(s => { const g = new THREE.Group(); g.position.set(s * .33, .5, .02); g.rotation.set(-.1, s * .6, -s * .2); chest.add(g); const k = new THREE.SphereGeometry(.12, 28, 20); bent(k, (x, y, z) => { for (const q of [-1, 1]) { const d = Math.hypot(x - q * .044, y); if (z > 0 && d < .034) z -= (.034 - d) * 1.6; } if (y < -.03) { x *= .72; z *= .98; } return [x, y, z]; }); mesh(k, bone, g); bothSides(q => { const e = mesh(new THREE.SphereGeometry(.015, 8, 6), glow, g, q * .044, 0, .098); e.castShadow = false; }); mesh(new THREE.ConeGeometry(.012, .028, 3), dark, g, 0, -.035, .114); for (let i = -2; i <= 2; i++) mesh(new RoundedBoxGeometry(.016, .03, .016, 1, .004), bone, g, i * .018, -.105, .075 - Math.abs(i) * .006); for (let i = 0; i < 3; i++) mesh(horn(s, [[.03 + i * .02, -.06, -.05 + i * .05], [.14, -.05 - i * .01, -.06 + i * .06], [.2, .03, -.08 + i * .08]], .016), bone, g); });
  },
  function crystals(X) {
    const m = crystalOf(X), R = seeded(9), { mesh, chest } = X; onShoulders(s => { const g = new THREE.Group(); g.position.set(s * .3, .44, 0); chest.add(g); mesh(new THREE.SphereGeometry(.13, 10, 6, 0, 6.3, 0, 1.5).scale(1.1, .6, 1.1), polished(X, X.C('met')), g); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = .25 + i * .09, L = .26 - i * .016, d = v3(Math.sin(a) * Math.sin(q) + s * .4, Math.cos(q), Math.cos(a) * Math.sin(q)).normalize(), c = shard(.035 - i * .001, L * (.8 + R() * .4)); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d)); mesh(c, m, g, d.x * .06, .02 + d.y * .03, d.z * .08); } });
  },
  function fur(X) {
    const { mesh, chest, plain, leather, gold } = X, m = plain(new THREE.Color(X.C('c2')).lerp(new THREE.Color('#8a7460'), .5), { roughness: 1 }), R = seeded(5);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2 + r * .08, over = X.k.fit === 0 || X.k.fit === 5 ? 1 : 0, rx = .2 + over * .05 + r * (.055 + over * .02), L = .13 + R() * .05, c = new THREE.ConeGeometry(.042, L, 6).scale(1, 1, .6); c.translate(0, -L * .35, 0); c.rotateX(-(.75 - r * .1) + (R() - .5) * .4); c.rotateY(a); mesh(c, m, chest, Math.sin(a) * rx, .52 + over * .035 - r * .045 - Math.pow(Math.abs(Math.sin(a)), 2) * .02 * r, Math.cos(a) * rx * (.72 + over * .12)); }
    mesh(curveTube([[-.13, .44, .19], [0, .4, .22], [.13, .44, .19]], .01, .01, 14, 6), leather, chest); onShoulders(s => mesh(new THREE.CylinderGeometry(.03, .034, .016, 20).rotateX(Math.PI / 2), gold, chest, s * .13, .44, .2));
  },
  function raven(X) {
    const { mesh, chest, plain, glow, leather } = X, m = plain('#17151f', { roughness: .42 }), beak = plain('#3a3640', { roughness: .35 }), g = new THREE.Group(); g.position.set(.29, .55, -.01); g.rotation.y = -.35; g.scale.setScalar(1.15); chest.add(g);
    mesh(new THREE.SphereGeometry(.12, 20, 12, 0, 6.3, 0, 1.4).scale(1, .5, 1), leather, chest, .29, .44, 0); const b = new THREE.SphereGeometry(.07, 22, 16).scale(.85, 1, 1.45); mesh(b, m, g, 0, .085, 0).rotation.x = -.5; mesh(new THREE.SphereGeometry(.047, 18, 14), m, g, 0, .175, .07); mesh(new THREE.ConeGeometry(.018, .085, 8).rotateX(Math.PI / 2 + .12), beak, g, 0, .168, .145);
    bothSides(s => { const e = mesh(new THREE.SphereGeometry(.0085, 8, 6), glow, g, s * .032, .188, .1); e.castShadow = false; for (let i = 0; i < 4; i++) { const f = mesh(feather(.2 - i * .025, .05, 'x'), m, g, s * (.055 + i * .004), .13 - i * .012, .03 - i * .008); f.rotation.x = -2.25 - i * .08; } mesh(new THREE.CylinderGeometry(.006, .006, .07, 6), beak, g, s * .025, -.01, .01); for (const d of [-.4, 0, .4]) { const c = mesh(new THREE.CylinderGeometry(.005, .003, .045, 5).rotateX(Math.PI / 2).translate(0, 0, .02), beak, g, s * .025, -.042, .01); c.rotation.y = d; } }); for (let i = -1; i <= 1; i++) { const f = mesh(feather(.19, .045), m, g, i * .012, .05, -.07); f.rotation.set(-2.05, 0, i * .16); }
  },
  function greatPlates(X) {
    const m = polished(X, X.C('met')), t = trimOf(X), { mesh, chest, glow } = X; onShoulders(s => { const g = new THREE.Group(); g.position.set(s * .33, .42, 0); g.rotation.z = -s * .28; chest.add(g); for (let i = 2; i >= 0; i--) { const r = .225 - i * .028, o = new THREE.SphereGeometry(r, 32, 12, 0, 6.2832, 0, 1.3).scale(1, .72, 1.08), q = mesh(o, m, g, s * i * .03, -i * .055, 0); q.rotation.z = -s * i * .16; const e = mesh(new THREE.TorusGeometry(r * .965, .011, 6, 40).rotateX(Math.PI / 2).scale(1, 1, 1.08).translate(0, r * .19, 0), t, g, s * i * .03, -i * .055, 0); e.rotation.z = -s * i * .16; } mesh(bent(lathe([[.17, 0], [.178, .045], [.19, .075]], 16, 0, 9, s > 0 ? -Math.PI * .85 : -Math.PI * .15, Math.PI), (x, y, z) => [x * .75, y, z]), m, g, -s * .02, .09, 0); mesh(new THREE.OctahedronGeometry(.04).scale(1, .7, 1.3), glow, g, s * .03, .165, 0); });
  }
];

// ---- crystal, used by the shoulders and by a whole outfit
const crystalOf = X => X.plain(new THREE.Color(X.C('glow')).lerp(new THREE.Color('#ffffff'), .15).multiplyScalar(.6), { roughness: .08, metalness: .25, flatShading: true, emissive: new THREE.Color(X.C('glow')), emissiveIntensity: .28, envMapIntensity: 1.6 });
// a six-sided crystal standing on its base
const shard = (r, L) => lathe([[r * .55, 0], [r, L * .22], [r * .85, L * .7], [0, L]], 6);

// ============================================================ PATTERNS, white on black. The canvas wraps once round the wearer, and its bottom edge is the hem
const dots = (w, h, sx, sy, f) => { for (let j = 0, y = sy / 2; y < h; y += sy, j++) for (let x = j % 2 ? sx / 2 : 0; x < w + sx; x += sx) f(x, y, j); };
const star = (g, x, y, n, r0, r1, a0 = 0) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = a0 + i * Math.PI / n, r = i % 2 ? r1 : r0; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); };
const MORE_PATTERNS = [
  function stripes(g, w, h) { for (let i = 0; i < 16; i++) { g.fillRect(i * 64 + 8, 0, 20, h); g.fillRect(i * 64 + 40, 0, 4, h); } },
  function harlequin(g, w, h) { const a = 64, b = 128; for (let j = -1; j < 5; j++) for (let i = 0; i < 17; i++) { const x = i * a, y = j * b + (i % 2 ? b / 2 : 0); if ((i + j * 2) % 2 === 0 || true) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + a / 2, y + b / 4); g.lineTo(x, y + b / 2); g.lineTo(x - a / 2, y + b / 4); g.fill(); } } g.lineWidth = 2; g.globalAlpha = .6; for (let i = -8; i < 24; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + h / 2, h); g.moveTo(i * 64, 0); g.lineTo(i * 64 - h / 2, h); g.stroke(); } },
  function tartan(g, w, h) { for (const [p, t, al] of [[0, 34, .42], [48, 6, .75], [80, 12, .5], [104, 3, .9]]) { g.globalAlpha = al; for (let x = p; x < w; x += 128) g.fillRect(x, 0, t, h); for (let y = p; y < h; y += 128) g.fillRect(0, y, w, t); } },
  function waves(g, w, h) { g.lineWidth = 5; for (let j = 0, y = h + 32; y > 40; y -= 32, j++) for (let x = j % 2 ? 0 : 64; x < w + 128; x += 128) { g.fillStyle = '#000'; g.beginPath(); g.arc(x, y, 64, Math.PI, 0); g.fill(); g.globalAlpha = 1 - j * .055; for (const r of [60, 44, 28, 12]) { g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.stroke(); } g.globalAlpha = 1; } },
  function dragonScales(g, w, h) { for (let j = 0, y = h + 20; y > -40; y -= 24, j++) for (let x = j % 2 ? 0 : 32; x < w + 64; x += 64) { const q = g.createLinearGradient(0, y - 42, 0, y); q.addColorStop(0, '#000'); q.addColorStop(.4, '#181818'); q.addColorStop(1, '#fff'); g.fillStyle = q; g.strokeStyle = '#000'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 32, y - 46); g.quadraticCurveTo(x - 32, y - 8, x, y); g.quadraticCurveTo(x + 32, y - 8, x + 32, y - 46); g.closePath(); g.fill(); g.stroke(); } },
  function lightning(g, w, h, R) { const bolt = (x, y, L, t) => { while (L > 0 && y > 0) { const q = 18 + R() * 30, nx = x + (R() - .5) * 60, ny = y - q; g.lineWidth = t; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); if (t > 3 && R() < .32) bolt(nx, ny, L * .45, t * .5); x = nx; y = ny; L -= q; } }; for (let i = 0; i < 13; i++) bolt(40 + i * w / 13, h, 260 + R() * 240, 7); },
  function moons(g, w, h) { dots(w, h, 128, 86, (x, y, j) => { if ((Math.round(x / 64) + j) % 3 === 0) { star(g, x, y, 4, 18, 5); return; } g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(x + 11, y - 5, 20, 0, 7); g.fill(); g.fillStyle = '#fff'; }); },
  function snowflakes(g, w, h, R) { dots(w, h, 128, 88, (x, y) => { const L = 22 + (Math.sin(x * 3 + y) * .5 + .5) * 18; g.lineWidth = 3.5; for (let i = 0; i < 6; i++) { g.save(); g.translate(x % w, y); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L); for (const q of [.45, .72]) { g.moveTo(0, -L * q); g.lineTo(-L * .24, -L * (q + .22)); g.moveTo(0, -L * q); g.lineTo(L * .24, -L * (q + .22)); } g.stroke(); g.restore(); } }); },
  function roses(g, w, h) { dots(w, h, 170.67, 128, (x, y, j) => { g.lineWidth = 5; g.beginPath(); for (let a = 0; a < 15; a += .25) { const r = 3 + a * 1.75 + Math.sin(a * 2.5) * 2; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); for (let i = 0; i < 5; i++) { const a = i * 1.257 + j; g.beginPath(); g.arc(x + Math.cos(a) * 24, y + Math.sin(a) * 24, 15, a - 1.4, a + 1.4); g.stroke(); } for (const a of [.5, 2.6, 4.7]) { g.save(); g.translate(x + Math.cos(a) * 54, y + Math.sin(a) * 48); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 17, 7, 0, 0, 7); g.fill(); g.restore(); } }); },
  function skulls(g, w, h) { dots(w, h, 128, 96, (x, y) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y - 6, 22, 0, 7); g.fill(); g.fillRect(x - 12, y + 8, 24, 18); g.fillStyle = '#000'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 9, y - 4, 6.5, 8, 0, 0, 7); g.fill(); } g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x - 4, y + 12); g.lineTo(x + 4, y + 12); g.fill(); for (const q of [-5, 1, 7]) g.fillRect(x + q - 2, y + 17, 2.5, 10); g.fillStyle = '#fff'; }); },
  function gears(g, w, h) { const gear = (x, y, r, n) => { g.lineWidth = r * .24; g.beginPath(); g.arc(x, y, r * .72, 0, 7); g.stroke(); for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate(i / n * Math.PI * 2); g.fillRect(-r * .11, -r, r * .22, r * .26); g.restore(); } g.beginPath(); g.arc(x, y, r * .2, 0, 7); g.fill(); g.lineWidth = r * .1; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * .65, y + Math.sin(a) * r * .65); g.stroke(); } }; dots(w, h, 204.8, 140, (x, y) => { gear(x, y, 58, 14); gear(x + 82, y + 42, 32, 9); }); },
  function leopard(g, w, h, R) { dots(w, h, 64, 46, (x, y) => { if (x >= w) return; const r = 13 + R() * 6, a = R() * 6; x += (R() - .5) * 18; y += (R() - .5) * 14; g.lineWidth = 7; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(x, y, r, r * .78, a, a + i * 2.1, a + i * 2.1 + 1.35); g.stroke(); } g.globalAlpha = .3; g.beginPath(); g.ellipse(x, y, r * .5, r * .4, a, 0, 7); g.fill(); g.globalAlpha = 1; }); },
  function peacock(g, w, h) { dots(w, h, 128, 100, (x, y) => { g.lineWidth = 2.5; for (let i = -7; i <= 7; i++) { g.globalAlpha = .55; g.beginPath(); g.moveTo(x, y + 48); g.quadraticCurveTo(x + i * 7, y + 10, x + i * 6.5, y - 34 + Math.abs(i) * 5); g.stroke(); } g.globalAlpha = 1; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, 24, 28, 0, 0, 7); g.fill(); g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, 20, 24, 0, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y + 4, 10, 13, 0, 0, 7); g.fill(); }); },
  function knotwork(g, w, h) { const strand = (y0, amp, per, ph) => { const pass = (c, t) => { g.strokeStyle = c; g.lineWidth = t; g.beginPath(); for (let x = -8; x <= w + 8; x += 4) g.lineTo(x, y0 + Math.sin(x / per * Math.PI * 2 + ph) * amp); g.stroke(); }; pass('#000', 22); pass('#fff', 13); pass('#000', 4); }; for (const y of [h - 70, h - 300]) { for (const p of [0, 2.094, 4.189]) strand(y, 34, 128, p); g.fillStyle = '#fff'; g.fillRect(0, y - 58, w, 6); g.fillRect(0, y + 52, w, 6); } }
];
