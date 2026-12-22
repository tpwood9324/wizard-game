// ============================================================ WIZARDS
// joins all still parts that share a joint and a material, so a wizard costs a few dozen draws instead of a hundred
function bake(root) {
  const groups = []; root.traverse(o => { if (!o.isMesh) groups.push(o); });
  for (const g of groups) {
    const by = new Map(); for (const m of g.children) if (m.isMesh && !m.isInstancedMesh && !m.userData.keep && !m.children.length && !m.material.userData.cape) { if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push(m); }
    for (const [mat, L] of by) {
      if (L.length < 2) continue; const need = mat.emissiveMap ? ['position', 'normal', 'uv', 'uv1'] : ['position', 'normal', 'uv'];
      const gs = L.map(m => { m.updateMatrix(); let q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); q.applyMatrix4(m.matrix); if (need[3] && !q.attributes.uv1) q.setAttribute('uv1', q.attributes.uv.clone()); for (const k of Object.keys(q.attributes)) if (!need.includes(k)) q.deleteAttribute(k); return q; });
      const o = new THREE.Mesh(mergeGeometries(gs), mat); o.castShadow = L.some(m => m.castShadow); o.receiveShadow = L[0].receiveShadow; for (const m of L) { g.remove(m); m.geometry.dispose(); } g.add(o);
    }
  }
}
// team-coloured rim light and hit flash, added to every character material
function charMat(m, U) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform vec3 uSw;uniform float wt;\n${m.userData.sway ? '#define SWAY' : ''}\n${m.userData.cape ? '#define CAPE' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>
     #ifdef SWAY
     {float k=clamp((1.02-position.y)/.92,0.,1.);float q=k*k;transformed.x-=uSw.x*q;transformed.z-=uSw.z*q;transformed.y+=length(uSw.xz)*q*.25;float a=atan(position.z,position.x);float f=sin(a*3.+wt*3.)*.018*q+sin(a*5.-wt*7.)*.05*q*min(1.,length(uSw.xz)*3.);transformed.xz*=1.+f*2.;}
     #endif
     #ifdef CAPE
     {float k=clamp(.5-position.y/1.22,0.,1.);float q=k*k;transformed.z-=q*(.1+uSw.y)+k*.05*sin(wt*5.+k*6.+position.x*3.)*(1.+uSw.y*3.);transformed.x-=uSw.x*q*.8;transformed.y+=uSw.y*q*.55;}
     #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim;uniform float uHit;uniform vec3 uTint;uniform float uTA;')
      .replace('#include <opaque_fragment>', `{float fr=pow(max(0.,1.-saturate(dot(normal,normalize(vViewPosition)))),3.);outgoingLight=mix(outgoingLight,uTint*(.25+dot(outgoingLight,vec3(.5))),uTA);outgoingLight+=uRim*fr*.85+vec3(uHit)*(.35+fr*1.5);}\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'char' + (m.userData.sway ? 1 : 0) + (m.userData.cape ? 1 : 0);
  return m;
}
const patTex = {};
function patternTex(k) {
  if (!k) return null; if (patTex[k]) return patTex[k]; const R = seeded(k * 31);
  patTex[k] = cvTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round';
    if (k === 1) { let L = []; for (let i = 0; i < 90; i++) { const x = R() * w, y = R() * h, r = 1.500 + R() * R() * 8; g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, q = j % 2 ? r * .35 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); if (i % 4) { L.push([x, y]); } } g.lineWidth = 1.500; g.globalAlpha = .45; for (let i = 1; i < L.length; i++) { const d = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (d < 260) { g.beginPath(); g.moveTo(...L[i]); g.lineTo(...L[i - 1]); g.stroke(); } } }
    if (k === 2) { g.lineWidth = 5; g.beginPath(); g.moveTo(0, h - 120); g.lineTo(w, h - 120); g.moveTo(0, h - 36); g.lineTo(w, h - 36); g.stroke(); for (let i = 0; i < 24; i++) { let x = i * w / 24 + 20, y = h - 104; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 52); for (let j = 0; j < 3; j++) { const q = y + R() * 52; g.moveTo(x, q); g.lineTo(x + (R() < .5 ? -14 : 14), q + (R() - .5) * 30); } g.stroke(); } }
    if (k === 3) { for (let i = 0; i < 26; i++) { const x = i * w / 26, H = 130 + R() * 190, q = w / 26; const G2 = g.createLinearGradient(0, h, 0, h - H); G2.addColorStop(0, 'rgba(255,255,255,.95)'); G2.addColorStop(1, 'rgba(255,255,255,.1)'); g.fillStyle = G2; g.beginPath(); g.moveTo(x - q * .5, h); g.bezierCurveTo(x - q * .7, h - H * .5, x + q * .8, h - H * .5, x + (R() - .5) * 30, h - H); g.bezierCurveTo(x + q * 1.4, h - H * .5, x + q * .9, h - H * .3, x + q * 1.3, h); g.fill(); } }
    if (k === 4) { g.lineWidth = 4; for (let i = 0; i < 12; i++) { let x = i * w / 12 + 30, y = h; g.beginPath(); g.moveTo(x, y); const pts = []; while (y > 60 + R() * 80) { y -= 22; x += Math.sin(y * .03 + i) * 12; g.lineTo(x, y); pts.push([x, y]); } g.stroke(); pts.forEach(([a, b], j) => { if (j % 2) { g.save(); g.translate(a, b); g.rotate(j % 4 === 1 ? .7 : -2.400); g.beginPath(); g.ellipse(13, 0, 12, 5, 0, 0, 7); g.fill(); g.restore(); } }); } }
    if (k === 5) { g.lineWidth = 3; for (let y = 30; y < h; y += 80) for (let x = (y / 80 | 0) % 2 * 32; x < w; x += 64) { g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x + 20, y); g.lineTo(x, y + 30); g.lineTo(x - 20, y); g.closePath(); g.stroke(); g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } }
  }); patTex[k].channel = 1; patTex[k].wrapS = THREE.RepeatWrapping; return patTex[k];
}
const lathe = (pts, seg = 48, fold = 0, nf = 9, a0 = 0, a1 = Math.PI * 2, kf = -1) => { const g = new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), seg, a0, a1); if (fold) { const p = g.attributes.position, ys = pts.map(q => q[1]), hi = Math.max(...ys), lo = Math.min(...ys); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = kf >= 0 ? kf : (hi - p.getY(i)) / (hi - lo); const s = 1 + fold * k * (Math.pow(Math.abs(Math.sin(a * nf / 2 + .4)), .7) - .5) + fold * .4 * k * Math.sin(a * nf * 1.7); p.setX(i, x * s); p.setZ(i, z * s); } g.computeVertexNormals(); if (a1 > 6.28) { const n = g.attributes.normal, m = pts.length; for (let i = 0; i < m; i++) { const j = seg * m + i, x = n.getX(i) + n.getX(j), y = n.getY(i) + n.getY(j), z = n.getZ(i) + n.getZ(j), l = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / l, y / l, z / l); n.setXYZ(j, x / l, y / l, z / l); } } } return g; };
const curveTube = (pts, r0, r1, seg = 28, rs = 8) => { const c = new THREE.CatmullRomCurve3(pts.map(p => v3(...p))), g = new THREE.TubeGeometry(c, seg, 1, rs), p = g.attributes.position; const q = v3(); for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, q); const r = lerp(r0, r1, i / seg); for (let j = 0; j <= rs; j++) { const k = i * (rs + 1) + j; p.setXYZ(k, q.x + (p.getX(k) - q.x) * r, q.y + (p.getY(k) - q.y) * r, q.z + (p.getZ(k) - q.z) * r); } } return g; };

// how far the fist is out: a short wind-up, a snap forward, then back
const punchK = q => q < .1 ? -q * 3 : q < .28 ? lerp(-.3, 1, Math.sin((q - .1) / .18 * Math.PI / 2)) : 1 - THREE.MathUtils.smoothstep(q, .42, 1);
// the Spellblade's sword, held where the staff would be. The staff choice in the wardrobe picks the guard
function makeSword(n, mesh, M, staff, gem) {
  const edge = new THREE.Shape(); edge.moveTo(-.048, 0); edge.lineTo(-.043, .82); edge.lineTo(0, 1.02); edge.lineTo(.043, .82); edge.lineTo(.048, 0); const bg = new THREE.ExtrudeGeometry(edge, { depth: .006, bevelEnabled: true, bevelSize: .014, bevelThickness: .012, bevelSegments: 1 }).translate(0, .17, -.003);
  const steel = M.steel, grip = M.leather;
  mesh(bg, steel, staff); mesh(new THREE.BoxGeometry(.016, .66, .034), M.glow, staff, 0, .56, 0);
  mesh(new THREE.CylinderGeometry(.02, .023, .25, 10), grip, staff, 0, 0, 0); for (let i = 0; i < 4; i++) mesh(new THREE.TorusGeometry(.023, .005, 5, 12).rotateX(Math.PI / 2), M.gold, staff, 0, -.08 + i * .055, 0);
  if (n % 3 === 0) mesh(curveTube([[-.2, .2, 0], [-.12, .14, 0], [0, .135, 0], [.12, .14, 0], [.2, .2, 0]], .022, .009, 24, 8), M.gold, staff);
  if (n % 3 === 1) { mesh(new RoundedBoxGeometry(.34, .038, .05, 2, .012), M.gold, staff, 0, .145, 0);[-1, 1].forEach(s => mesh(new THREE.OctahedronGeometry(.034), M.gold, staff, s * .18, .145, 0)); }
  if (n % 3 === 2) [-1, 1].forEach(s => { for (let i = 0; i < 3; i++) { const f = mesh(new THREE.ConeGeometry(.026, .2 - i * .04, 5).scale(1, 1, .5), M.gold, staff, s * (.09 + i * .012), .16 - i * .02, 0); f.rotation.z = -s * (1.1 + i * .28); } });
  mesh(new THREE.OctahedronGeometry(.036), M.glow, staff, 0, .15, .03); mesh(new THREE.SphereGeometry(.033, 12, 8), M.gold, staff, 0, -.15, 0);
}
function makeWizard(code, teamCol, blade) {
  const k = parseSkin(code), C = (key) => SKIN[key].c[k[key]];
  const U = { uSw: { value: v3() }, wt: WIND, uRim: { value: new THREE.Color(teamCol || '#ffffff').multiplyScalar(teamCol ? 1 : .3) }, uHit: { value: 0 }, uTint: { value: new THREE.Color('#fff') }, uTA: { value: 0 } };
  const glowC = new THREE.Color(C('glow')), mats = [];
  const M = (n, col, o = {}, ud = {}) => { const m = pbr(n, col, o); Object.assign(m.userData, ud); mats.push(m); return charMat(m, U); };
  const plain = (col, o = {}) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: .6 }, o)); mats.push(m); return charMat(m, U); };
  const pat = patternTex(k.pat), em = pat ? { emissiveMap: pat, emissive: glowC.clone().multiplyScalar(1.1) } : {};
  const CL = 3; const tile = (g, a, b) => { a *= CL; b *= CL; const u = g.attributes.uv; if (!g.attributes.uv1) g.setAttribute('uv1', u.clone()); for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * a, u.getY(i) * b); return g; };
  const robe = M('cloth', C('c1'), { side: THREE.DoubleSide }), skirtM = M('cloth', C('c1'), Object.assign({ side: THREE.DoubleSide }, em), { sway: 1 }), tabM = M('cloth', C('c2'), { side: THREE.DoubleSide }, { sway: 1 }), man = M('cloth', C('c2'), { side: THREE.DoubleSide }), gold = M('metal', C('met'), { envMapIntensity: 1.5 }), goldS = M('metal', C('met'), { envMapIntensity: 1.5, side: THREE.DoubleSide }, { sway: 1 }), leather = plain('#3a231a', { roughness: .7 }), skin = plain(C('skin'), { roughness: .62 }), hair = plain(k.skin === 5 ? '#e9f3ff' : ['#e8e0d4', '#5a3420', '#cfc6ba', '#2a1f1c', '#e0d2a8', '#b9552b'][(k.c1 + k.skin) % 6], { roughness: .85 }), glow = new THREE.MeshStandardMaterial({ color: '#111', emissive: glowC, emissiveIntensity: 3.4 }), wood = M('wood', '#c9a184');
  [robe, man, tabM, skirtM].forEach(m => m.normalScale.setScalar(.38));
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const mesh = (g, m, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };

  const fit = k.fit; let legs, arms; const chest = new THREE.Group(); chest.position.y = 1; body.add(chest);
  // a hand, hung from a forearm
  const handOn = (E, s, m) => { const H = new THREE.Group(); H.position.y = -.385; E.add(H); mesh(new RoundedBoxGeometry(.075, .1, .05, 3, .022), m, H); for (let i = 0; i < 4; i++) { const f = mesh(new THREE.CapsuleGeometry(.012, .045, 3, 6), m, H, -.027 + i * .018, -.065, .012); f.rotation.x = -.5; } mesh(new THREE.CapsuleGeometry(.014, .04, 3, 6), m, H, s * -.045, -.02, .02).rotation.z = s * .7; return H; };
  const X = { k, C, M, plain, mesh, tile, gold, leather, skin, glow, body, chest, handOn, lip: fit === 2 ? plain(new THREE.Color(C('skin')).multiplyScalar(.62), { roughness: .7 }) : null };
  if (fit) ({ legs, arms } = dress(fit, X));
  else {
  // legs
  legs = [-1, 1].map(s => { const L = new THREE.Group(); L.position.set(s * .12, .82, 0); body.add(L); mesh(new THREE.CylinderGeometry(.085, .07, .6, 10), leather, L, 0, -.35, 0); const b = mesh(lathe([[0, 0], [.09, 0], [.1, .05], [.085, .2], [.095, .24]], 14), leather, L, 0, -.8, 0); const toe = mesh(new THREE.SphereGeometry(.09, 12, 8).scale(.95, .65, 1.7), leather, L, 0, -.755, .09); return L; });
  // robe
  mesh(tile(lathe([[.5, .1], [.47, .2], [.41, .42], [.35, .66], [.29, .88], [.245, 1.02]], 72, .13, 9), 2.4, .9), skirtM, body);
  mesh(lathe([[.508, .085], [.52, .11], [.505, .16]], 72, .13, 9, 0, Math.PI * 2, .97), goldS, body);
  mesh(tile(lathe([[.545, .16], [.45, .42], [.38, .66], [.315, .88], [.268, 1.02]], 14, 0, 9, -.33, .66), .3, .9), tabM, body); mesh(lathe([[.56, .14], [.555, .2]], 14, 0, 9, -.34, .68), goldS, body);
  const tor = lathe([[.245, 0], [.26, .12], [.285, .26], [.29, .38], [.24, .48], [.12, .54]], 36); tor.scale(1.06, 1, .8); mesh(tile(tor, 1.5, .7), robe, chest);
  const belt = new THREE.TorusGeometry(.255, .035, 8, 36).rotateX(Math.PI / 2).scale(1.04, 1.5, .9); mesh(belt, leather, chest, 0, .02, 0); mesh(new THREE.TorusGeometry(.055, .017, 8, 18), gold, chest, 0, .02, .245);
  mesh(new THREE.SphereGeometry(.028, 12, 8), glow, chest, 0, .02, .25);
  mesh(new RoundedBoxGeometry(.11, .13, .07, 2, .02), leather, chest, .2, -.04, .17).rotation.y = .7; mesh(lathe([[0, 0], [.03, .01], [.035, .06], [.014, .09], [.018, .12]], 12), glow, chest, -.19, -.1, .19);
  // mantle and collar
  const mt = lathe([[.4, .27], [.385, .34], [.31, .45], [.19, .54], [.13, .57]], 48, .07, 11); mt.scale(1.02, 1, .84); mesh(tile(mt, 2, .5), man, chest); const mtr = lathe([[.405, .255], [.418, .275], [.402, .305]], 48, .07, 11, 0, Math.PI * 2, .95); mtr.scale(1.02, 1, .84); mesh(mtr, gold, chest);
  const col = lathe([[.13, .52], [.17, .6], [.21, .7]], 24, 0, 9, Math.PI * .28, Math.PI * 1.44); mesh(col, man, chest, 0, 0, -.01); mesh(new THREE.TorusGeometry(.05, .014, 8, 20), gold, chest, 0, .42, .265); mesh(new THREE.OctahedronGeometry(.036), glow, chest, 0, .42, .275);
  [-1, 1].forEach(s => { const p = mesh(new THREE.SphereGeometry(.13, 18, 10, 0, 6.3, 0, 1.5).scale(1.05, .7, 1), gold, chest, s * .3, .42, 0); p.rotation.z = -s * .45; });
  // arms
  arms = [-1, 1].map(s => { const A = new THREE.Group(); A.position.set(s * .29, .41, 0); chest.add(A); mesh(tile(new THREE.CylinderGeometry(.095, .1, .3, 16), 1, .4), robe, A, 0, -.14, 0); const E = new THREE.Group(); E.position.y = -.29; A.add(E); mesh(new THREE.SphereGeometry(.099, 14, 10), robe, E); mesh(tile(lathe([[.2, -.31], [.17, -.22], [.12, -.08], [.098, 0]], 28, .1, 7), 1, .5), robe, E); mesh(lathe([[.206, -.322], [.213, -.3], [.196, -.27]], 28, .1, 7, 0, Math.PI * 2, .97), gold, E); mesh(new THREE.CylinderGeometry(.045, .04, .2, 10), skin, E, 0, -.28, 0); const H = handOn(E, s, skin); return { A, E, H }; });
  }
  // head
  const head = new THREE.Group(); head.position.y = .62; chest.add(head); mesh(new THREE.CylinderGeometry(.06, .075, .12, 12), skin, head, 0, -.04, 0);
  const helmed = k.hat === 6, masked = k.face === 5 && !helmed; const dark = k.face === 4, fm = dark ? plain('#07060a', { roughness: 1 }) : skin; const hg = new THREE.SphereGeometry(.145, 32, 24); { const p = hg.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y < 0) { x *= 1 + y * 1.6; z *= 1 + y * .9; } if (z > .05 && y > -.01 && y < .05) z -= .012 * (1 - Math.abs(y - .02) / .03); p.setXYZ(i, x * .93, y * 1.2, z); } hg.computeVertexNormals(); } mesh(hg, fm, head, 0, .12, 0);
  if (!dark && !helmed && !masked) { const nz = mesh(new THREE.ConeGeometry(.026, .085, 8).rotateX(-.35), skin, head, 0, .12, .148); [-1, 1].forEach(s => { mesh(new THREE.SphereGeometry(.03, 10, 8).scale(.5, 1.3, .8), skin, head, s * .135, .12, 0); const b = mesh(new THREE.CapsuleGeometry(.011, .05, 3, 6), hair, head, s * .053, .172, .13); b.rotation.z = Math.PI / 2 - s * .22; }); }
  const eyes = [-1, 1].map(s => mesh(new THREE.SphereGeometry(dark ? .022 : .016, 10, 8).scale(1.25, .8, .7), glow, head, s * .05, .142, dark ? .138 : .131)); eyes.forEach(e => e.castShadow = false);
  if (k.face <= 1 && !helmed) { const bd = lathe(k.face ? [[.0, -.42], [.03, -.38], [.055, -.22], [.11, -.07], [.135, .03], [.12, .07]] : [[0, -.52], [.05, -.4], [.12, -.2], [.15, -.04], [.142, .05], [.12, .08]], 26, .22, 13); bd.scale(.86, 1, .55); mesh(bd, hair, head, 0, .07, .075).rotation.x = -.13; const ms = curveTube([[0, .09, .165], [.06, .075, .17], [.11, .02, .14], [.12, -.06, .12]], .024, .006, 14, 6); mesh(ms, hair, head); mesh(mirrored(ms), hair, head); if (k.face) [-.28, -.17].forEach(y => mesh(new THREE.TorusGeometry(.04 + (y + .3) * .25, .012, 6, 16).rotateX(Math.PI / 2), gold, head, 0, .06 + y, .1)); }
  if (k.face === 3 && !helmed) { const ms = curveTube([[0, .085, .16], [.07, .08, .165], [.14, .1, .13], [.17, .15, .11]], .022, .004, 14, 6); mesh(ms, hair, head); mesh(mirrored(ms), hair, head); }
  if (masked) maskFace(X, head);
  if (k.hat > 2 && !dark && !helmed) mesh(hairCap(), hair, head, 0, .115, 0);
  // headwear
  const hat = new THREE.Group(); hat.position.y = .19; head.add(hat);
  if (k.hat <= 1) {
    const wide = k.hat === 1, br = lathe([[.15, .05], [.2, .03], [wide ? .43 : .32, wide ? -.03 : 0], [wide ? .47 : .345, wide ? -.01 : .015], [.2, .05], [.14, .07]], 48); { const p = br.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), r = Math.hypot(p.getX(i), p.getZ(i)); p.setY(i, p.getY(i) + (r - .15) * .28 * Math.sin(a * 2 + .5) + (r - .15) * .1 * Math.sin(a * 3)); } br.computeVertexNormals(); } mesh(tile(br, 2, .5), robe, hat);
    const hh = wide ? .42 : .66, cn = new THREE.CylinderGeometry(.012, .158, hh, 28, 16, true), p = cn.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / hh + .5, w = 1 + .07 * Math.sin(t * 26) * (1 - t); let x = p.getX(i) * w, y = p.getY(i) + hh / 2, z = p.getZ(i) * w; const b = Math.max(0, t - .35); z -= b * b * .75; x += b * b * .35; y -= b * b * .42; p.setXYZ(i, x, y, z); } cn.computeVertexNormals(); mesh(tile(cn, 1, 1), robe, hat, 0, .04, 0);
    mesh(new THREE.CylinderGeometry(.152, .162, .06, 32, 1, true), man, hat, 0, .085, 0); mesh(new THREE.TorusGeometry(.036, .011, 6, 16), gold, hat, 0, .09, .16); mesh(new THREE.OctahedronGeometry(.026), glow, hat, 0, .09, .165); mesh(new THREE.OctahedronGeometry(.03).scale(.8, 1.4, .8), glow, hat, .148, hh - .16, -.317);
  } else if (k.hat === 2) { const hd = new THREE.SphereGeometry(.2, 32, 22), p = hd.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (z > .06) { const f = (z - .06) / .14; x *= 1 + .05 * f; z = .06 + (z - .06) * .5; if (Math.hypot(x, (y + .03) * .8) < .125) z = -.05; } if (z < 0 && y > 0) { z -= y * .45; } if (y < -.08) { x *= 1.12; } p.setXYZ(i, x, y * 1.15, z); } hd.computeVertexNormals(); mesh(tile(hd, 2, 1), man, hat, 0, -.055, -.01); const rimT = new THREE.TorusGeometry(.142, .012, 8, 36).scale(.95, 1.25, 1); mesh(rimT, gold, hat, 0, -.075, .125).rotation.x = -.06; }
  else if (k.hat === 3) { mesh(new THREE.CylinderGeometry(.165, .155, .055, 32, 1, true), gold, hat, 0, .06, 0).material.side = THREE.DoubleSide; [-1, 1].forEach(s => { mesh(curveTube([[s * .13, .07, .02], [s * .27, .12, .0], [s * .33, .27, -.03], [s * .25, .42, .02], [s * .2, .47, .07]], .04, .005, 22, 8), plain('#d9c8a6', { roughness: .5 }), hat); }); for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 1.900; mesh(new THREE.ConeGeometry(.018, .1, 6), gold, hat, Math.sin(a) * .162, .12, Math.cos(a) * .162); } mesh(new THREE.OctahedronGeometry(.032), glow, hat, 0, .065, .168); }
  else if (k.hat === 4) { mesh(new THREE.TorusGeometry(.158, .013, 8, 40).rotateX(Math.PI / 2 - .12), gold, hat, 0, .04, 0); for (let i = -3; i <= 3; i++) { const a = i * .36, h = .2 - Math.abs(i) * .035; const c = mesh(new THREE.OctahedronGeometry(.032).scale(.75, h / .055, .75), glow, hat, Math.sin(a) * .162, .06 + h * .42, Math.cos(a) * .162); c.rotation.set(.12, 0, -a * .35); } }
  else if (k.hat === 6) helm(X, hat);
  else if (k.hat === 5) { const bone = plain('#e6dcc4', { roughness: .55 }); const sk = new THREE.SphereGeometry(.16, 28, 20), p = sk.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); for (const s of [-1, 1]) { const d = Math.hypot(x - s * .056, y - .0); if (z > 0 && d < .042) z -= (.042 - d) * 1.6; } if (y < -.05) { x *= .78; z *= .97; } if (z < -.05) z = -.05; p.setXYZ(i, x, y * 1.15, z); } sk.computeVertexNormals(); mesh(sk, bone, hat, 0, -.045, .022); for (let i = -2; i <= 2; i++) mesh(new RoundedBoxGeometry(.02, .035, .02, 1, .004), bone, hat, i * .023, -.205, .145 - Math.abs(i) * .008); [-1, 1].forEach(s => { const e = mesh(new THREE.SphereGeometry(.021, 10, 8), glow, hat, s * .056, -.045, .135); e.castShadow = false; mesh(curveTube([[s * .1, .07, .06], [s * .19, .16, .03], [s * .2, .3, -.04], [s * .15, .4, -.12]], .032, .004, 18, 7), bone, hat); }); }
  // back
  let wings = null;
  if (k.back <= 1) { const g = new THREE.PlaneGeometry(.74, 1.22, 12, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), t = .5 - y / 1.22; const w = .62 + t * .55; p.setX(i, x * w); p.setZ(i, -.03 - .035 * Math.cos(x * 26) * t - (.37 * .37 - x * x) * .9 * (1 - t * .5) - .02); if (k.back === 1 && t > .82) p.setY(i, y + (.12 + .12 * Math.sin(x * 47) + .08 * Math.sin(x * 23)) * (t - .82) / .18); } g.computeVertexNormals(); const c = mesh(tile(g, 1, 1), M('cloth', C('c2'), Object.assign({ side: THREE.DoubleSide }, k.pat && k.back === 0 ? em : {}), { cape: 1 }), chest, 0, -.1, fit === 1 ? -.19 : fit ? -.15 : -.29); mesh(new THREE.TorusGeometry(.03, .01, 6, 14), gold, chest, -.2, .48, .17); mesh(new THREE.TorusGeometry(.03, .01, 6, 14), gold, chest, .2, .48, .17); }
  if (k.back === 2) { const b = new THREE.Group(); b.position.set(0, .16, fit ? -.25 : -.34); b.rotation.z = .25; chest.add(b); mesh(new RoundedBoxGeometry(.36, .46, .035, 2, .012), leather, b, 0, 0, -.05); mesh(new RoundedBoxGeometry(.36, .46, .035, 2, .012), leather, b, 0, 0, .05); mesh(new RoundedBoxGeometry(.33, .42, .08, 1, .008), plain('#e8dcc0'), b, .008, 0, 0); mesh(new THREE.TorusGeometry(.09, .012, 6, 24), gold, b, 0, 0, -.072); mesh(new THREE.OctahedronGeometry(.05), glow, b, 0, 0, -.075); for (const [x, y] of [[-.15, .2], [.15, .2], [-.15, -.2], [.15, -.2]]) mesh(new RoundedBoxGeometry(.06, .06, .12, 1, .01), gold, b, x, y, 0); }
  if (k.back === 3) { const m = new THREE.MeshBasicMaterial({ color: glowC.clone().multiplyScalar(1.1), transparent: true, opacity: .42, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false }); mats.push(m); wings = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .08, .32, fit ? -.17 : -.27); chest.add(g); for (let i = 0; i < 6; i++) { const L = .95 - i * .09, f = new THREE.PlaneGeometry(.12, L, 1, 6), p = f.attributes.position; for (let q = 0; q < p.count; q++) { const t = p.getY(q) / L + .5; p.setX(q, p.getX(q) * (1 - Math.pow(t, 3)) * (.5 + t)); p.setY(q, t * L); p.setZ(q, -t * t * .12); } const o = new THREE.Mesh(f, m); o.rotation.z = -s * (.55 + i * .3); g.add(o); } return g; }); }
  // staff, held in the right hand (x < 0 because the wizard faces +z)
  const staff = new THREE.Group(); arms[0].H.add(staff); staff.position.set(0, -.02, .03); const gem = new THREE.Group(); gem.position.y = .86; staff.add(gem);
  let spin = null;
  if (blade) makeSword(k.staff, mesh, { gold, leather, glow, steel: plain('#e8eef8', { metalness: .85, roughness: .2, emissive: '#54688c', emissiveIntensity: .55 }) }, staff, gem); else {
  const shaft = curveTube([[0, -.95, 0], [.012, -.4, .008], [-.01, .1, -.006], [.006, .5, .006], [0, .74, 0]], .026, .023, 26, 9);
  mesh(shaft, k.staff === 3 ? plain('#e3d8bd', { roughness: .6 }) : k.staff === 5 ? gold : wood, staff); mesh(lathe([[0, -.99], [.02, -.95], [.034, -.86], [.028, -.82]], 12), gold, staff);[.12, .5].forEach(y => mesh(new THREE.TorusGeometry(.03, .009, 6, 14).rotateX(Math.PI / 2), gold, staff, 0, y, 0));
  if (k.staff === 0) { mesh(curveTube([[0, .72, 0], [.05, .82, 0], [.14, .93, 0], [.1, 1.06, 0], [-.04, 1.08, 0], [-.12, .98, 0], [-.09, .87, 0], [-.02, .86, 0]], .026, .01, 40, 8), wood, staff); mesh(new THREE.IcosahedronGeometry(.062, 1), glow, gem, .01, .1, 0); }
  if (k.staff === 1) { mesh(new THREE.OctahedronGeometry(.075).scale(.8, 2.5, .8), glow, gem, 0, .12, 0); for (let i = 0; i < 4; i++) { const a = i * 1.571; const c = mesh(new THREE.OctahedronGeometry(.036).scale(.8, 2.2, .8), glow, gem, Math.cos(a) * .075, .02, Math.sin(a) * .075); c.rotation.set(Math.sin(a) * .4, 0, -Math.cos(a) * .4); } mesh(lathe([[.03, -.14], [.07, -.08], [.085, 0], [.06, -.01]], 14), gold, gem); }
  if (k.staff === 2) { mesh(new THREE.SphereGeometry(.075, 20, 14), glow, gem, 0, .1, 0); spin = [0, 1].map(i => { const o = mesh(new THREE.TorusGeometry(.135 - i * .025, .009, 6, 36), gold, gem, 0, .1, 0); o.rotation.x = i * 1.5; o.userData.keep = true; return o; }); mesh(lathe([[.026, -.14], [.055, -.06], [.05, .03]], 12), gold, gem); }
  if (k.staff === 3) { const b = plain('#efe6cf', { roughness: .5 }); mesh(new THREE.SphereGeometry(.085, 20, 14).scale(.9, 1, 1.05), b, gem, 0, .08, 0); mesh(new RoundedBoxGeometry(.085, .06, .08, 2, .015), b, gem, 0, -.005, .035);[-1, 1].forEach(s => { mesh(new THREE.SphereGeometry(.024, 10, 8), glow, gem, s * .032, .075, .072); mesh(curveTube([[s * .06, .13, 0], [s * .14, .19, 0], [s * .13, .3, .02]], .02, .003, 12, 6), b, gem); }); }
  if (k.staff === 4) { for (let i = 0; i < 5; i++) { const a = i * 1.257 + .3; mesh(curveTube([[0, -.16, 0], [Math.cos(a) * .1, -.02, Math.sin(a) * .1], [Math.cos(a + .5) * .12, .13, Math.sin(a + .5) * .12], [Math.cos(a + 1.2) * .04, .27, Math.sin(a + 1.2) * .04]], .02, .005, 18, 6), wood, gem); const lf = mesh(new THREE.SphereGeometry(.045, 8, 6).scale(.55, 1.2, .14), plain('#7fae3a', { side: THREE.DoubleSide }), gem, Math.cos(a) * .15, .06 + i * .03, Math.sin(a) * .15); lf.rotation.set(a, a * 2, .6); } mesh(new THREE.IcosahedronGeometry(.065, 1), glow, gem, 0, .08, 0); }
  if (k.staff === 5) { [-1, 1].forEach(s => { const sh = new THREE.Shape(); sh.moveTo(0, -.12); sh.quadraticCurveTo(.2, -.02, .15, .2); sh.lineTo(.1, .36); sh.quadraticCurveTo(.12, .1, .02, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: .016, bevelSize: .006, bevelThickness: .008, bevelSegments: 1 }); g.scale(s, 1, 1); const o = mesh(g, gold, gem, 0, 0, -.008); o.material.side = THREE.DoubleSide; }); mesh(new THREE.OctahedronGeometry(.05).scale(.8, 1.4, .8), glow, gem, 0, .1, 0); }
  }
  bake(root);
  // status and shield shells
  const shield = new THREE.Mesh(G.sph, shellMat('#fff', 2)); shield.position.y = 1; shield.scale.set(1, 1.28, 1); shield.visible = false; shield.renderOrder = 12; root.add(shield);
  const iceB = new THREE.Mesh(G.rock[0], new THREE.MeshPhysicalMaterial({ color: '#bfe9ff', roughness: .08, transparent: true, opacity: .55, clearcoat: 1, flatShading: true, emissive: '#1b5f8a', emissiveIntensity: .6 })); iceB.position.y = .95; iceB.scale.set(.85, 1.35, .85); iceB.visible = false; root.add(iceB);

  const A = { ph: 0, cast: 0, castK: 0, air: 0, lean: v3(), sw: v3(), mv: 0, hit: 0, land: 0 }; const tmp = v3();
  return {
    root, gem, U, shield, iceB, glowC, A, arms, staff, glow, spin, ghosted: false,
    // in first person my own body is not drawn, but it still casts its shadow
    ghost(on) { if (this.ghosted === on) return; this.ghosted = on; for (const q of [...mats, glow]) { q.colorWrite = !on; q.depthWrite = !on && !q.transparent; } },
    tip(out) { if (this.ghosted && FPV.on) return fpTip(out); return gem.getWorldPosition(out).add(tmp.set(0, .1, 0)); },
    cast(kind) { A.cast = 1; A.castK = kind; },
    hit(a = 1) { A.hit = a; },
    // v: world velocity, yaw: facing, pitch: aim, g: grounded, st: flags
    update(dt, v, yaw, pitch, g, st) {
      root.rotation.y = yaw; const c = Math.cos(yaw), s = Math.sin(yaw), lx = v.x * c - v.z * s, lz = v.x * s + v.z * c, sp = Math.hypot(lx, lz); const fz = st.freeze ? 0 : 1;
      A.mv = damp(A.mv, g ? clamp(sp / 7, 0, 1.3) : .15, 10, dt); A.ph += dt * (3.4 + sp * 1.18) * fz * (lz < -.5 ? -1 : 1); A.air = damp(A.air, g ? 0 : 1, 12, dt); A.cast = Math.max(0, A.cast - dt * ({ pri: 3.6, swing: 2.700, punch: 3.4, parry: 1.650 }[A.castK] || 2.100)); A.hit = Math.max(0, A.hit - dt * 6);
      A.sw.x = damp(A.sw.x, clamp(lx * .045, -.35, .35), 7, dt); A.sw.z = damp(A.sw.z, clamp(lz * .045, -.3, .4), 7, dt); A.sw.y = damp(A.sw.y, clamp(lz * .1 + Math.max(0, -v.y) * .05, 0, .75), 6, dt); U.uSw.value.copy(A.sw); U.uHit.value = A.hit * A.hit * 1.4;
      const w = Math.sin(A.ph), w2 = Math.cos(A.ph * 2), m = A.mv, idle = Math.sin(T * 1.7) * (1 - Math.min(1, m)) * fz;
      body.position.y = -.02 + Math.abs(w2) * .035 * m + idle * .008 - A.land * .18; A.land = Math.max(0, A.land - dt * 5);
      const strafe = clamp(lx / 7, -1, 1), fwd = clamp(lz / 7, -1, 1);
      legs[0].rotation.x = -w * .75 * m * (Math.abs(fwd) * .7 + .3) + A.air * .5; legs[1].rotation.x = w * .75 * m * (Math.abs(fwd) * .7 + .3) - A.air * .35; legs[0].rotation.z = w * .3 * strafe; legs[1].rotation.z = -w * .3 * strafe;
      if (fit) { const c = Math.cos(A.ph); [c, -c].forEach((b, i) => { legs[i].userData.K.rotation.x = (.1 + Math.max(0, b) * .95) * Math.min(1, m) + A.air * (i ? .9 : .35) + A.land * .4; legs[i].rotation.z += (i ? 1 : -1) * .045; }); }
      body.rotation.x = damp(body.rotation.x, fwd * .16 * m, 8, dt); body.rotation.z = damp(body.rotation.z, -strafe * .12 * m, 8, dt);
      const k1 = A.cast, th = Math.sin(Math.min(1, (1 - k1) * 2.6) * Math.PI / 2) * k1, big = A.castK !== 'pri' ? 1 : .6;
      chest.rotation.y = w * .1 * m + th * .4 * big; chest.rotation.x = -pitch * .25 + (A.castK === 'ground' ? th * .3 : -th * .05) + idle * .015; head.rotation.x = -pitch * .5; head.rotation.y = -chest.rotation.y * .8;
      // staff arm: carried upright, thrust along the aim when casting
      const R0 = arms[0], L0 = arms[1]; const up = -1.05 - pitch * .6; const lift = A.castK === 'ground' || A.castK === 'ult' ? -1.3 : 0;
      R0.A.rotation.x = lerp(-.62 + w * .16 * m, up + lift * Math.sin(k1 * Math.PI), Math.min(1, th * 1.6)) - A.air * .25; R0.A.rotation.z = -.2 - A.air * .2; R0.E.rotation.x = lerp(-.85, -.25, Math.min(1, th * 1.5));
      staff.rotation.x = lerp(1.5 - w * .1 * m, 1.95, Math.min(1, th * 1.5)); staff.rotation.z = .1;
      const two = A.castK === 'pri' ? .35 : 1; L0.A.rotation.x = lerp(.12 - w * .5 * m, -1.45 - pitch * .7 + lift * .6 * Math.sin(k1 * Math.PI), Math.min(1, th * 1.7) * two) - A.air * .3; L0.A.rotation.z = .16 + A.air * .5 + idle * .02; L0.E.rotation.x = lerp(-.35 - m * .3, -.2, th);
      if (blade) { staff.rotation.x = 1.150 - w * .08 * m; staff.rotation.z = -.12; }
      if (A.castK === 'swing' && k1 > 0) { // two cuts across, then one straight down
        const q = 1 - k1, s = THREE.MathUtils.smoothstep(q, .02, .36), v = Math.min(1, q / .06) * (1 - THREE.MathUtils.smoothstep(q, .55, 1)), n = A.combo || 0, z = n === 2 ? .1 : (n ? 1 - s * 2 : s * 2 - 1);
        R0.A.rotation.x = lerp(R0.A.rotation.x, n === 2 ? lerp(-3, -.75, s) - pitch * .5 : -1.450 - pitch * .7, v); R0.A.rotation.z = lerp(R0.A.rotation.z, n === 2 ? .15 : z * 1.050, v); R0.E.rotation.x = lerp(R0.E.rotation.x, -.18, v); staff.rotation.x = lerp(staff.rotation.x, n === 2 ? lerp(1.5, 2.700, s) : 2.750, v); staff.rotation.z = lerp(staff.rotation.z, n === 2 ? 0 : z * .5, v);
        chest.rotation.y = lerp(chest.rotation.y, n === 2 ? 0 : z * .6, v); chest.rotation.x += v * (n === 2 ? lerp(-.2, .35, s) : .1); L0.A.rotation.x = lerp(L0.A.rotation.x, .5, v); L0.A.rotation.z = lerp(L0.A.rotation.z, .6, v); head.rotation.y = -chest.rotation.y * .8;
      }
      if (A.castK === 'parry' && k1 > 0) { const v = Math.min(1, (1 - k1) * 9) * Math.min(1, k1 * 5); R0.A.rotation.x = lerp(R0.A.rotation.x, -1.250 - pitch * .5, v); R0.A.rotation.z = lerp(R0.A.rotation.z, .3, v); R0.E.rotation.x = lerp(R0.E.rotation.x, -.55, v); staff.rotation.x = lerp(staff.rotation.x, 1.750, v); staff.rotation.z = lerp(staff.rotation.z, -.95, v); L0.A.rotation.x = lerp(L0.A.rotation.x, -1.300, v); L0.A.rotation.z = lerp(L0.A.rotation.z, -.25, v); L0.E.rotation.x = lerp(L0.E.rotation.x, -.8, v); }
      if (A.castK === 'punch' && k1 > 0) { const v = punchK(1 - k1); R0.A.rotation.x = -.62 + v * .2; R0.E.rotation.x = -.85; staff.rotation.x = 1.5; chest.rotation.y = -v * .75; head.rotation.y = v * .6; chest.rotation.x += Math.max(0, v) * .12; L0.A.rotation.x = lerp(-.7, -1.500 - pitch * .8, Math.max(0, v)); L0.A.rotation.z = .1 - Math.max(0, v) * .2; L0.E.rotation.x = lerp(-1.700, -.05, Math.max(0, v)); }
      if (spin) { spin[0].rotation.y = T * 2; spin[1].rotation.x = T * 2.600; } if (wings) wings.forEach((g, i) => { g.rotation.y = (i ? -1 : 1) * (.35 + .22 * Math.sin(T * 2.600) + A.air * .4 * Math.sin(T * 12)); });
      glow.emissiveIntensity = 3 + Math.sin(T * 3) * .4 + k1 * 7;
      const S = shield.material.uniforms; S.t.value = T; S.hit.value = Math.max(0, S.hit.value - dt * 4);
      iceB.visible = !!st.freeze; U.uTA.value = damp(U.uTA.value, st.freeze ? .6 : st.slow ? .28 : st.poison ? .25 : 0, 8, dt); if (st.hidden) { U.uTA.value = damp(U.uTA.value, .85, 8, dt); U.uTint.value.set('#2f6b48'); } else if (st.freeze || st.slow) U.uTint.value.set('#9fdcff'); else if (st.poison) U.uTint.value.set('#9fe05a');
    },
    dispose() { root.parent && root.parent.remove(root); root.traverse(o => { if (o.isMesh) { if (o.geometry !== G.sph && !G.rock.includes(o.geometry)) o.geometry.dispose(); } }); mats.forEach(m => m.dispose()); glow.dispose(); shield.material.dispose(); iceB.material.dispose(); }
  };
}

// ---- summoned creatures
function makeSkeleton(col) {
  const U = { uSw: { value: v3() }, wt: WIND, uRim: { value: new THREE.Color(col) }, uHit: { value: 0 }, uTint: { value: new THREE.Color() }, uTA: { value: 0 } }; const b = charMat(new THREE.MeshStandardMaterial({ color: '#ddd2b4', roughness: .65 }), U), gl = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#5dff8a', emissiveIntensity: 4 }), ir = charMat(pbr('metal', '#6d6257'), U);
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const me = (g, m, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; }; const bone = (L, r = .028) => lathe([[r * 1.5, 0], [r * 1.6, L * .05], [r * .8, L * .16], [r * .75, L * .84], [r * 1.6, L * .95], [r * 1.3, L]], 8).translate(0, -L, 0);
  const legs = [-1, 1].map(s => { const L = new THREE.Group(); L.position.set(s * .1, .82, 0); body.add(L); me(bone(.4), b, L); const K = new THREE.Group(); K.position.y = -.4; L.add(K); me(bone(.38), b, K); me(new RoundedBoxGeometry(.07, .04, .18, 1, .015), b, K, 0, -.39, .05); return { L, K }; });
  me(new THREE.TorusGeometry(.1, .035, 6, 14).rotateX(1.3).scale(1.2, 1, .8), b, body, 0, .86, 0); for (let i = 0; i < 5; i++) me(new THREE.SphereGeometry(.035, 8, 6), b, body, 0, .92 + i * .08, -.03); for (let i = 0; i < 5; i++) me(new THREE.TorusGeometry(.125 + .02 * Math.sin(i), .014, 5, 16).rotateX(1.4).scale(1.15, 1, .9), b, body, 0, 1.05 + i * .065, .02); me(bone(.4, .022).rotateZ(Math.PI / 2).translate(-.2, 0, 0), b, body, 0, 1.36, 0);
  const head = new THREE.Group(); head.position.y = 1.5; body.add(head); me(new THREE.SphereGeometry(.12, 18, 12).scale(.9, 1, 1.05), b, head); me(new RoundedBoxGeometry(.12, .07, .11, 1, .02), b, head, 0, -.1, .045);[-1, 1].forEach(s => me(new THREE.SphereGeometry(.028, 8, 6), gl, head, s * .043, 0, .1)); me(lathe([[.13, .02], [.135, .05], [.1, .12], [0, .16]], 16), ir, head);
  const arms = [-1, 1].map(s => { const A = new THREE.Group(); A.position.set(s * .2, 1.36, 0); body.add(A); me(bone(.3, .022), b, A); const E = new THREE.Group(); E.position.y = -.3; A.add(E); me(bone(.28, .02), b, E); return { A, E }; }); const sw = new THREE.Group(); sw.position.y = -.3; arms[0].E.add(sw); me(new RoundedBoxGeometry(.06, .012, .75, 1, .005), ir, sw, 0, 0, .42); me(new RoundedBoxGeometry(.2, .03, .04, 1, .01), ir, sw, 0, 0, .05);
  bake(root); let ph = 0, at = 0, hit = 0; return { root, h: 1.7, r: .5, attack() { at = 1; }, hit() { hit = 1; }, update(dt, sp) { ph += dt * (3 + sp * 1.7); at = Math.max(0, at - dt * 2.4); hit = Math.max(0, hit - dt * 6); U.uHit.value = hit; const w = Math.sin(ph) * Math.min(1, sp / 4); legs[0].L.rotation.x = w * .8; legs[1].L.rotation.x = -w * .8; legs[0].K.rotation.x = .3 + Math.max(0, -w); legs[1].K.rotation.x = .3 + Math.max(0, w); body.rotation.x = .18 + at * .3; arms[0].A.rotation.x = -.9 - Math.sin(at * Math.PI) * 1.9; arms[0].E.rotation.x = -.5; arms[1].A.rotation.x = -.6 + w * .5; arms[1].E.rotation.x = -.8; head.rotation.y = Math.sin(T * 3) * .15; }, dispose() { root.parent && root.parent.remove(root); } };
}
function makeTreant(col) {
  const U = { uSw: { value: v3() }, wt: WIND, uRim: { value: new THREE.Color(col) }, uHit: { value: 0 }, uTint: { value: new THREE.Color() }, uTA: { value: 0 } }; const b = charMat(pbr('wood', '#b08d6c'), U), lf = charMat(new THREE.MeshStandardMaterial({ color: '#6fa032', roughness: .8, side: THREE.DoubleSide }), U), gl = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#c8ff5a', emissiveIntensity: 5 });
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const me = (g, m, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  const tr = lathe([[.35, 1.1], [.55, 1.35], [.62, 1.9], [.72, 2.5], [.55, 2.95], [.25, 3.2]], 26, .3, 9); me(tr, b, body); const legs = [-1, 1].map(s => { const L = new THREE.Group(); L.position.set(s * .34, 1.35, 0); body.add(L); me(curveTube([[0, .1, 0], [s * .1, -.5, .05], [s * .02, -1, 0], [s * .06, -1.32, .02]], .26, .24, 14, 9), b, L); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .5; me(curveTube([[0, -1.2, 0], [Math.cos(a) * .25, -1.25, Math.sin(a) * .25], [Math.cos(a) * .42, -1.35, Math.sin(a) * .42]], .1, .03, 8, 6), b, L); } return L; });
  const arms = [-1, 1].map(s => { const A = new THREE.Group(); A.position.set(s * .68, 2.55, 0); body.add(A); me(curveTube([[0, 0, 0], [s * .3, -.3, 0], [s * .35, -.9, .15], [s * .28, -1.4, .3]], .24, .2, 16, 9), b, A); me(G.rock[2].clone().scale(.34, .34, .34), b, A, s * .27, -1.5, .33); return A; }); const head = new THREE.Group(); head.position.set(0, 2.85, .3); body.add(head);[-1, 1].forEach(s => { me(new THREE.SphereGeometry(.075, 10, 8), gl, head, s * .17, .02, .33); me(curveTube([[s * .1, .3, 0], [s * .35, .8, -.1], [s * .3, 1.2, 0], [s * .6, 1.500, .1]], .11, .02, 16, 7), b, head); });
  const lg = new THREE.PlaneGeometry(.22, .3), im = new THREE.InstancedMesh(lg, lf, 220), R = seeded(5), e = new THREE.Euler(); for (let i = 0; i < 220; i++) { const c = [[0, 3.6, 0], [-.7, 3.9, .1], [.7, 3.9, .1], [-.6, 2.900, -.2], [.6, 2.900, -.2]][i % 5]; e.set(R() * 6, R() * 6, R() * 6); im.setMatrixAt(i, _m.compose(_a.set(c[0] + (R() - .5) * 1, c[1] + (R() - .5) * .8, c[2] + (R() - .5) * .9), _q.setFromEuler(e), _s.setScalar(.7 + R() * .7))); } im.castShadow = true; body.add(im);
  bake(root); let ph = 0, at = 0, hit = 0; return { root, h: 3.4, r: .95, attack() { at = 1; }, hit() { hit = 1; }, update(dt, sp) { ph += dt * (1.500 + sp * .9); at = Math.max(0, at - dt * 1.5); hit = Math.max(0, hit - dt * 6); U.uHit.value = hit * .7; const w = Math.sin(ph) * Math.min(1, sp / 3); legs[0].rotation.x = w * .5; legs[1].rotation.x = -w * .5; body.rotation.z = w * .06; body.position.y = Math.abs(Math.cos(ph)) * .06; arms.forEach((A, i) => { A.rotation.x = (i ? -w : w) * .5 - Math.sin(at * Math.PI) * 2.300; }); }, dispose() { root.parent && root.parent.remove(root); } };
}
