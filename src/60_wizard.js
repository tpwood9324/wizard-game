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
// several shapes as one, made once and kept. L gives them as [shape, x, y, z, how much bigger], bigger being a number or [x, y, z]
const joined = (key, L) => lkGeo(key, () => mergeGeometries(L().map(([g, x = 0, y = 0, z = 0, s = 1]) => {
  const q = g.index ? g.toNonIndexed() : g.clone();
  for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k);
  return q.scale(...(Array.isArray(s) ? s : [s, s, s])).translate(x, y, z);
})));
// buttons, gems and buckles are too small for anyone to miss their shadow, and each one costs another draw.
// Also for what a class puts in a wizard's hands afterwards
function trimShadows(root) {
  root.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.castShadow) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z) < .12) o.castShadow = false; });
}
const UNSEEN_MAT = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });   // draws nothing, but still casts a shadow
// team-coloured rim light and hit flash, added to every character material
function charMat(m, U) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uGrain: NZ }); const dye = m.userData.dye; if (dye) s.uniforms.uDye = { value: dye };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vCp,vWq;uniform vec3 uSw;uniform float wt;\n${m.userData.sway ? '#define SWAY' : ''}\n${m.userData.cape ? '#define CAPE' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>
     vCp=position;vWq=(modelMatrix*vec4(position,1.)).xyz;
     #ifdef SWAY
     {float k=clamp((1.02-position.y)/.92,0.,1.);float q=k*k;transformed.x-=uSw.x*q;transformed.z-=uSw.z*q;transformed.y+=length(uSw.xz)*q*.25;float a=atan(position.z,position.x);float f=sin(a*3.+wt*3.)*.018*q+sin(a*5.-wt*7.)*.05*q*min(1.,length(uSw.xz)*3.);transformed.xz*=1.+f*2.;}
     #endif
     #ifdef CAPE
     {float k=clamp(.5-position.y/1.22,0.,1.);float q=k*k;transformed.z-=q*(.1+uSw.y)+k*.05*sin(wt*5.+k*6.+position.x*3.)*(1.+uSw.y*3.);transformed.x-=uSw.x*q*.8;transformed.y+=uSw.y*q*.55;}
     #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCp,vWq;' + BOUNCE_VARS + 'uniform sampler2D uGrain;uniform vec3 uRim;uniform float uHit;uniform vec3 uTint;uniform float uTA;' + (dye ? 'uniform vec3 uDye;float dyeK;' : ''))
      .replace('#include <map_fragment>', '#include <map_fragment>' + (dye ? '\ndyeK=texture2D(emissiveMap,vEmissiveMapUv).r;diffuseColor.rgb=mix(diffuseColor.rgb,uDye,dyeK);' : ''))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*(.45+1.1*texture2D(uGrain,vCp.xy*.9+vCp.z*.5).r),.05,1.);')   // worn and polished in patches
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>' + (m.userData.thread ? '\nmetalnessFactor=mix(metalnessFactor,.9,dyeK);roughnessFactor=mix(roughnessFactor,.34,dyeK);' : ''))
      .replace('#include <opaque_fragment>', `{float fr=pow(max(0.,1.-saturate(dot(normal,normalize(vViewPosition)))),3.);outgoingLight=mix(outgoingLight,uTint*(.25+dot(outgoingLight,vec3(.5))),uTA);outgoingLight+=uRim*(fr*1.15+pow(max(0.,1.-saturate(dot(normal,normalize(vViewPosition)))),1.6)*.1)+vec3(uHit)*(.35+fr*1.5);}\n#include <opaque_fragment>`);
  };
  const before = m.onBeforeCompile; m.onBeforeCompile = s => { before(s); const stuff = Q > 0 && stuffOf(m); if (stuff) closeUp(s, stuff); s.uniforms.uBnc = LIT.uBnc; s.uniforms.uBS = LIT.uBS; scatter(s, scatterOf(m)); if (s.fragmentShader.includes('uBnc')) s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', BOUNCE('vWq', 'inverseTransformDirection(normal,viewMatrix)') + '#include <lights_fragment_end>'); };
  m.customProgramCacheKey = () => 'char' + (Q > 0 && stuffOf(m) || '') + (m.userData.sway ? 1 : 0) + (m.userData.cape ? 1 : 0) + (m.userData.dye ? m.userData.thread ? 2 : 1 : 0);
  return m;
}
// a pattern is drawn to go once round a full skirt. On a sleeve or a leg only part of it is used, so that it stays the same size.
// Eighths, because most patterns repeat eight times and then still meet at the seam
function fitPattern(g) {
  g.computeBoundingBox();
  const b = g.boundingBox, uv = g.attributes.uv1;
  const round = Math.PI * (b.max.x - b.min.x + b.max.z - b.min.z) / 2;
  const u = clamp(Math.round(round / 2.7 * 8) / 8, .125, 1), v = Math.min(1, (b.max.y - b.min.y) / .95);
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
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
    if (k > 5) MORE_PATTERNS[k - 6](g, w, h, R);
  }); patTex[k].channel = 1; patTex[k].wrapS = patTex[k].wrapT = THREE.RepeatWrapping; return patTex[k];
}
const lathe = (pts, seg = 48, fold = 0, nf = 9, a0 = 0, a1 = Math.PI * 2, kf = -1) => { const g = new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), seg, a0, a1); if (fold) { const p = g.attributes.position, ys = pts.map(q => q[1]), hi = Math.max(...ys), lo = Math.min(...ys); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = kf >= 0 ? kf : (hi - p.getY(i)) / (hi - lo); const s = 1 + fold * k * (Math.pow(Math.abs(Math.sin(a * nf / 2 + .4)), .7) - .5) + fold * .4 * k * Math.sin(a * nf * 1.7); p.setX(i, x * s); p.setZ(i, z * s); } g.computeVertexNormals(); if (a1 > 6.28) { const n = g.attributes.normal, m = pts.length; for (let i = 0; i < m; i++) { const j = seg * m + i, x = n.getX(i) + n.getX(j), y = n.getY(i) + n.getY(j), z = n.getZ(i) + n.getZ(j), l = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / l, y / l, z / l); n.setXYZ(j, x / l, y / l, z / l); } } } return g; };
const curveTube = (pts, r0, r1, seg = 28, rs = 8) => { const c = new THREE.CatmullRomCurve3(pts.map(p => v3(...p))), g = new THREE.TubeGeometry(c, seg, 1, rs), p = g.attributes.position; const q = v3(); for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, q); const r = lerp(r0, r1, i / seg); for (let j = 0; j <= rs; j++) { const k = i * (rs + 1) + j; p.setXYZ(k, q.x + (p.getX(k) - q.x) * r, q.y + (p.getY(k) - q.y) * r, q.z + (p.getZ(k) - q.z) * r); } } return g; };

// how far the fist is out: a short wind-up, a snap forward, then back
const punchK = q => q < .1 ? -q * 3 : q < .28 ? lerp(-.3, 1, Math.sin((q - .1) / .18 * Math.PI / 2)) : 1 - THREE.MathUtils.smoothstep(q, .42, 1);
// school decides what is in the right hand: see CARRIED in 64_props.js
const DRESSED = {};   // a class that always wears a body of its own: school -> f(k), which changes what the look asked for. k.dress builds it
// a class with a body of its own: plain(k) clears away what the wardrobe chose, body(X) returns its legs and arms, head(X, head) fills the head
const BODIES = {};
function makeWizard(code, teamCol, school) {
  const blade = school === 'blade', bow = school === 'hunt';
  const k = parseSkin(code); k.staff = weaponIn(code, school); const own = BODIES[school]; if (own) own.plain(k);
  if (DRESSED[school]) DRESSED[school](k);
  const C = (key) => SKIN[key].c[k[key]];
  const U = { uSw: { value: v3() }, wt: WIND, uRim: { value: new THREE.Color(teamCol || '#ffffff').multiplyScalar(teamCol ? 1 : .3) }, uHit: { value: 0 }, uTint: { value: new THREE.Color('#fff') }, uTA: { value: 0 } };
  const glowC = new THREE.Color(C('glow')), mats = [];
  const M = (n, col, o = {}, ud = {}) => { const m = pbr(n, col, o); Object.assign(m.userData, ud); mats.push(m); return charMat(m, U); };
  const plain = (col, o = {}) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: .6 }, o)); mats.push(m); return charMat(m, U); };
  const pat = patternTex(k.pat), em = !pat ? {} : { emissiveMap: pat, emissive: k.dye ? new THREE.Color('#000') : glowC.clone().multiplyScalar(1.1) };
  // what a material needs to know to show the pattern dyed or stitched. on: which colour the cloth itself is, so the pattern takes the other one
  const dyed = on => !pat || !k.dye ? {} : { dye: new THREE.Color(k.dye === 2 ? C('met') : on === 'c1' ? C('c2') : C('c1')), thread: k.dye === 2 };
  const CL = 3; const tile = (g, a, b) => { a *= CL; b *= CL; const u = g.attributes.uv; if (!g.attributes.uv1) g.setAttribute('uv1', u.clone()); for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * a, u.getY(i) * b); return g; };
  const robe = M('cloth', C('c1'), { side: THREE.DoubleSide }), skirtM = M('cloth', C('c1'), Object.assign({ side: THREE.DoubleSide }, em), Object.assign({ sway: 1 }, dyed('c1'))), tabM = M('cloth', C('c2'), { side: THREE.DoubleSide }, { sway: 1 }), man = M('cloth', C('c2'), { side: THREE.DoubleSide }), gold = M('metal', C('met'), { envMapIntensity: 1.5 }), goldS = M('metal', C('met'), { envMapIntensity: 1.5, side: THREE.DoubleSide }, { sway: 1 }), leather = Object.assign(plain('#4a2c1f', { roughness: .62 }), { userData: { stuff: 'leather' } }), skin = Object.assign(plain(C('skin'), { roughness: .55 }), { userData: { scat: [1.1, .42, .3], stuff: 'skin' } }), hair = Object.assign(plain(C('hairc'), { roughness: .6 }), { userData: { stuff: 'hair', scat: [.4, .36, .3] } }), glow = new THREE.MeshStandardMaterial({ color: '#111', emissive: glowC, emissiveIntensity: 3.4 }), wood = M('wood', '#c9a184');
  [robe, man, tabM, skirtM].forEach(m => m.normalScale.setScalar(.38));
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const mesh = (g, m, p, x = 0, y = 0, z = 0) => { if (m.emissiveMap && !g.attributes.uv1) g.setAttribute('uv1', g.attributes.uv.clone()); if (m.emissiveMap && k.fit > 3) fitPattern(g); const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };

  const fit = k.fit; let legs, arms; const chest = new THREE.Group(); chest.position.y = 1; body.add(chest);
  // a hand, hung from a forearm
  const handOn = (E, s, m) => { const H = new THREE.Group(); H.position.y = -.385; E.add(H); mesh(handGeo(s), m, H); return H; };
  const X = { k, C, M, plain, mesh, tile, gold, leather, skin, hair, glow, em, dyed, mats, body, chest, handOn, lip: fit === 2 ? plain(new THREE.Color(C('skin')).multiplyScalar(.62), { roughness: .7 }) : null };
  if (own) ({ legs, arms } = own.body(X));
  else if (fit) ({ legs, arms } = dress(fit, X));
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
  const helmed = HIDES_FACE.has(k.hat), masked = MASKS.has(k.face) && !helmed; const dark = k.face === 4, fm = dark ? plain('#07060a', { roughness: 1 }) : skin; const sculpt = !dark && !k.form, hg = new THREE.SphereGeometry(.145, sculpt ? 88 : 32, sculpt ? 72 : 24); { const p = hg.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y < 0) { x *= 1 + y * 1.6; z *= 1 + y * .9; } if (z > .05 && y > -.01 && y < .05) z -= .012 * (1 - Math.abs(y - .02) / .03); x *= .93; y *= 1.2; if (sculpt) z += facePush(x, y, z); p.setXYZ(i, x, y, z); } hg.computeVertexNormals(); } mesh(hg, fm, head, 0, .12, 0);
  const bare = !dark && !helmed && !masked;
  if (bare && k.form) femaleFace(X, head);
  if (bare) { if (k.form) mesh(new THREE.ConeGeometry(.019, .066, 8).rotateX(-.35), skin, head, 0, .108, .144); else [-1, 1].forEach(s => { const lid = mesh(new THREE.SphereGeometry(.0195, 14, 8, 0, Math.PI * 2, 0, 1.15).scale(1.3, .95, .8), skin, head, s * .05, .1425, .1295); lid.rotation.x = .5; mesh(new THREE.TorusGeometry(.023, .0055, 6, 16, 4.6).scale(1, 1.35, 1), skin, head, s * .143, .122, -.004).rotation.set(0, s * 1.35, .6); }); [-1, 1].forEach(s => { mesh(new THREE.SphereGeometry(.03, 10, 8).scale(.5, 1.3, .8), skin, head, s * .135, .12, 0); if (k.form) return; const b = mesh(new THREE.CapsuleGeometry(.011, .05, 3, 6), hair, head, s * .053, .172, .13); b.rotation.z = Math.PI / 2 - s * .22; }); }
  const eyes = [-1, 1].map(s => mesh(new THREE.SphereGeometry(dark ? .022 : .016, 10, 8).scale(1.25, .8, .7), glow, head, s * .05, .142, dark ? .138 : .131)); eyes.forEach(e => e.castShadow = false);
  if (k.face <= 1 && !helmed) { const bd = lathe(k.face ? [[.0, -.42], [.03, -.38], [.055, -.22], [.11, -.07], [.135, .03], [.12, .07]] : [[0, -.52], [.05, -.4], [.12, -.2], [.15, -.04], [.142, .05], [.12, .08]], 26, .22, 13); bd.scale(.86, 1, .55); mesh(bd, hair, head, 0, .07, .075).rotation.x = -.13; const ms = curveTube([[0, .09, .165], [.06, .075, .17], [.11, .02, .14], [.12, -.06, .12]], .024, .006, 14, 6); mesh(ms, hair, head); mesh(mirrored(ms), hair, head); if (k.face) [-.28, -.17].forEach(y => mesh(new THREE.TorusGeometry(.04 + (y + .3) * .25, .012, 6, 16).rotateX(Math.PI / 2), gold, head, 0, .06 + y, .1)); }
  if (k.face === 3 && !helmed) { const ms = curveTube([[0, .085, .16], [.07, .08, .165], [.14, .1, .13], [.17, .15, .11]], .022, .004, 14, 6); mesh(ms, hair, head); mesh(mirrored(ms), hair, head); }
  if (k.face === 5 && masked) maskFace(X, head);
  if (k.face > 5 && !helmed) MORE_FACES[k.face - 6](X, head);
  if (!dark && !helmed) hairOn(X, head);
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
  else if (k.hat > 7) MORE_HATS[k.hat - 8](X, hat);
  else if (k.hat === 5) { const bone = plain('#e6dcc4', { roughness: .55 }); const sk = new THREE.SphereGeometry(.16, 28, 20), p = sk.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); for (const s of [-1, 1]) { const d = Math.hypot(x - s * .056, y - .0); if (z > 0 && d < .042) z -= (.042 - d) * 1.6; } if (y < -.05) { x *= .78; z *= .97; } if (z < -.05) z = -.05; p.setXYZ(i, x, y * 1.15, z); } sk.computeVertexNormals(); mesh(sk, bone, hat, 0, -.045, .022); for (let i = -2; i <= 2; i++) mesh(new RoundedBoxGeometry(.02, .035, .02, 1, .004), bone, hat, i * .023, -.205, .145 - Math.abs(i) * .008); [-1, 1].forEach(s => { const e = mesh(new THREE.SphereGeometry(.021, 10, 8), glow, hat, s * .056, -.045, .135); e.castShadow = false; mesh(curveTube([[s * .1, .07, .06], [s * .19, .16, .03], [s * .2, .3, -.04], [s * .15, .4, -.12]], .032, .004, 18, 7), bone, hat); }); }
  if (own) { head.clear(); own.head(X, head); }
  // back
  let wings = null, spin = null; const bz = BACK_Z[fit];
  if (k.back > 4) ({ wings = null, spin = null } = MORE_BACKS[k.back - 5](X, bz) || {});
  if (k.sh) MORE_SHOULDERS[k.sh - 1](X);
  if (k.back <= 1) { const g = new THREE.PlaneGeometry(.74, 1.22, 12, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), t = .5 - y / 1.22; const w = .62 + t * .55; p.setX(i, x * w); p.setZ(i, -.03 - .035 * Math.cos(x * 26) * t - (.37 * .37 - x * x) * .9 * (1 - t * .5) - .02); if (k.back === 1 && t > .82) p.setY(i, y + (.12 + .12 * Math.sin(x * 47) + .08 * Math.sin(x * 23)) * (t - .82) / .18); } g.computeVertexNormals(); const c = mesh(tile(g, 1, 1), M('cloth', C('c2'), Object.assign({ side: THREE.DoubleSide }, k.pat && k.back === 0 ? em : {}), Object.assign({ cape: 1 }, k.back === 0 ? dyed('c2') : {})), chest, 0, -.1, bz); mesh(new THREE.TorusGeometry(.03, .01, 6, 14), gold, chest, -.2, .48, .17); mesh(new THREE.TorusGeometry(.03, .01, 6, 14), gold, chest, .2, .48, .17); }
  if (k.back === 2) { const b = new THREE.Group(); b.position.set(0, .16, bz - .07); b.rotation.z = .25; chest.add(b); mesh(new RoundedBoxGeometry(.36, .46, .035, 2, .012), leather, b, 0, 0, -.05); mesh(new RoundedBoxGeometry(.36, .46, .035, 2, .012), leather, b, 0, 0, .05); mesh(new RoundedBoxGeometry(.33, .42, .08, 1, .008), plain('#e8dcc0'), b, .008, 0, 0); mesh(new THREE.TorusGeometry(.09, .012, 6, 24), gold, b, 0, 0, -.072); mesh(new THREE.OctahedronGeometry(.05), glow, b, 0, 0, -.075); for (const [x, y] of [[-.15, .2], [.15, .2], [-.15, -.2], [.15, -.2]]) mesh(new RoundedBoxGeometry(.06, .06, .12, 1, .01), gold, b, x, y, 0); }
  if (k.back === 3) { const m = new THREE.MeshBasicMaterial({ color: glowC.clone().multiplyScalar(1.1), transparent: true, opacity: .42, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false }); mats.push(m); wings = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .08, .32, bz); chest.add(g); for (let i = 0; i < 6; i++) { const L = .95 - i * .09, f = new THREE.PlaneGeometry(.12, L, 1, 6), p = f.attributes.position; for (let q = 0; q < p.count; q++) { const t = p.getY(q) / L + .5; p.setX(q, p.getX(q) * (1 - Math.pow(t, 3)) * (.5 + t)); p.setY(q, t * L); p.setZ(q, -t * t * .12); } const o = new THREE.Mesh(f, m); o.rotation.z = -s * (.55 + i * .3); g.add(o); } return g; }); }
  // staff, held in the right hand (x < 0 because the wizard faces +z). A bow goes in the left, so that the right can draw it
  const staff = new THREE.Group(); arms[bow ? 1 : 0].H.add(staff); staff.position.set(0, -.02, .03); const gem = new THREE.Group(); gem.position.y = TIP_Y; staff.add(gem);   // gem marks where spells leave from
  if (bow) { gem.position.set(.02, REST_Y, .5); quiverOn(X); }
  if (school === 'drake') gem.position.y = SPEAR_TIP;
  const moveStaff = makeHeld(CARRIED[school] || STAFFS, k.staff, X, staff, U, mats);
  if (FITTINGS[school]) FITTINGS[school](X, arms, chest, head, body);
  if (k.form) femaleForm({ body, chest, head, legs, arms }, fit, [staff, spin, ...(wings || [])]);
  bake(root);
  // status and shield shells
  const shield = new THREE.Mesh(G.sph, shellMat('#fff', 2)); shield.position.y = 1; shield.scale.set(1, 1.28, 1); shield.visible = false; shield.renderOrder = 12; root.add(shield);
  const iceB = new THREE.Mesh(G.rock[0], new THREE.MeshPhysicalMaterial({ color: '#bfe9ff', roughness: .08, transparent: true, opacity: .55, clearcoat: 1, flatShading: true, emissive: '#1b5f8a', emissiveIntensity: .6 })); iceB.position.y = .95; iceB.scale.set(.85, 1.35, .85); iceB.visible = false; root.add(iceB);

  trimShadows(root);
  const A = { ph: 0, cast: 0, castK: 0, air: 0, lean: v3(), sw: v3(), mv: 0, hit: 0, land: 0 };
  const wards = k.staff === WARDS && !CARRIED[school] ? makeWards(arms, glowC, mats) : null;
  if (wards) { A.bare = true; A.wards = wards; }
  return {
    kit: k, eyes: X.eyes, maw: X.maw, body, chest, head, legs, root, gem, U, shield, iceB, glowC, A, arms, staff, glow, moveStaff, ghosted: false,
    // in first person my own body is not drawn, but it still casts its shadow
    ghost(on) {
      if (this.ghosted === on) return;
      this.ghosted = on;
      for (const q of [...mats, glow]) { q.colorWrite = !on; q.depthWrite = !on && !q.transparent; }
      // What is in the hands can be made of something every wizard shares, such as the Origamist's paper, and that cannot be switched off for one of them.
      // Those pieces wear an unseen material for as long as the view in front of the camera shows its own copy
      for (const a of arms) a.A.traverse(o => {
        if (!on) { if (o.userData.seenAs) { o.material = o.userData.seenAs; o.userData.seenAs = null; } }
        else if (o.isMesh && !o.userData.seenAs && o.material !== glow && !mats.includes(o.material)) { o.userData.seenAs = o.material; o.material = UNSEEN_MAT; }
      });
    },
    tip(out) { if (this.ghosted && FPV.on) return fpTip(out); if (A.bare) return staff.getWorldPosition(out); return gem.getWorldPosition(out); },
    cast(kind) { A.cast = 1; A.castK = kind; },
    hit(a = 1) { A.hit = a; },
    // v: world velocity, yaw: facing, pitch: aim, g: grounded, st: flags
    update(dt, v, yaw, pitch, g, st) {
      root.rotation.y = yaw; const c = Math.cos(yaw), s = Math.sin(yaw), lx = v.x * c - v.z * s, lz = v.x * s + v.z * c, sp = Math.hypot(lx, lz); const fz = st.freeze ? 0 : 1;
      A.mv = damp(A.mv, g ? clamp(sp / 7, 0, 1.3) : .15, 10, dt); A.ph += dt * (3.4 + sp * 1.18) * fz * (lz < -.5 ? -1 : 1); A.air = damp(A.air, g ? 0 : 1, 12, dt); A.cast = Math.max(0, A.cast - dt * ({ pri: 3.6, swing: 2.700, punch: 3.4, parry: 1.650 }[A.castK] || 2.100)); A.hit = Math.max(0, A.hit - dt * 6);
      { const d = Math.min(dt, .033), V = A.sv || (A.sv = v3()); for (const [q, to] of [['x', clamp(lx * .045, -.35, .35)], ['z', clamp(lz * .045, -.3, .4)]]) { V[q] += ((to - A.sw[q]) * 95 - V[q] * 9) * d; A.sw[q] = clamp(A.sw[q] + V[q] * d, -.5, .55); } }   // cloth lags behind, swings past and settles
      A.sw.y = damp(A.sw.y, clamp(lz * .1 + Math.max(0, -v.y) * .05, 0, .75), 6, dt); U.uSw.value.copy(A.sw); U.uHit.value = A.hit * A.hit * 1.4;
      const w = Math.sin(A.ph), w2 = Math.cos(A.ph * 2), m = A.mv, idle = Math.sin(T * 1.7) * (1 - Math.min(1, m)) * fz;
      body.position.y = -.02 + Math.abs(w2) * .035 * m + idle * .008 - A.land * .18; A.land = Math.max(0, A.land - dt * 5);
      const strafe = clamp(lx / 7, -1, 1), fwd = clamp(lz / 7, -1, 1);
      legs[0].rotation.x = -w * .75 * m * (Math.abs(fwd) * .7 + .3) + A.air * .5; legs[1].rotation.x = w * .75 * m * (Math.abs(fwd) * .7 + .3) - A.air * .35; legs[0].rotation.z = w * .3 * strafe; legs[1].rotation.z = -w * .3 * strafe;
      if (fit) { const c = Math.cos(A.ph); [c, -c].forEach((b, i) => { legs[i].userData.K.rotation.x = (.1 + Math.max(0, b) * .95) * Math.min(1, m) + A.air * (i ? .9 : .35) + A.land * .4; legs[i].rotation.z += (i ? 1 : -1) * .045; }); }
      const dk = st.duck || 0; if (dk) { body.position.y -= .5 * dk; [0, 1].forEach(i => { const f = fit ? 1 : .35, L = legs[i]; L.rotation.x = L.rotation.x * (1 - dk * .6) - (1.15 + (i ? .12 : -.12)) * dk * f; if (fit) L.userData.K.rotation.x = L.userData.K.rotation.x * (1 - dk * .5) + 2.05 * dk; }); }
      body.rotation.x = damp(body.rotation.x, fwd * .16 * m, 8, dt); body.rotation.z = damp(body.rotation.z, -strafe * .12 * m, 8, dt);
      const k1 = A.cast, th = Math.sin(Math.min(1, (1 - k1) * 2.6) * Math.PI / 2) * k1, big = A.castK !== 'pri' ? 1 : .6;
      chest.rotation.y = w * .1 * m + th * .4 * big; chest.rotation.x = -pitch * .25 + (A.castK === 'ground' ? th * .3 : -th * .05) + idle * .015; head.rotation.x = -pitch * .5; head.rotation.y = -chest.rotation.y * .8; chest.rotation.x += .32 * dk; head.rotation.x -= .26 * dk;
      // staff arm: carried upright, thrust along the aim when casting
      const R0 = arms[0], L0 = arms[1]; const up = -1.05 - pitch * .6; const lift = A.castK === 'ground' || A.castK === 'ult' ? -1.3 : 0;
      R0.A.rotation.x = lerp(-.62 + w * .16 * m, up + lift * Math.sin(k1 * Math.PI), Math.min(1, th * 1.6)) - A.air * .25; R0.A.rotation.z = -.2 - A.air * .2; R0.E.rotation.x = lerp(-.85, -.25, Math.min(1, th * 1.5));
      staff.rotation.x = lerp(1.5 - w * .1 * m, 1.95, Math.min(1, th * 1.5)); staff.rotation.z = .1;
      const two = A.castK === 'pri' ? .35 : 1; L0.A.rotation.x = lerp(.12 - w * .5 * m, -1.45 - pitch * .7 + lift * .6 * Math.sin(k1 * Math.PI), Math.min(1, th * 1.7) * two) - A.air * .3; L0.A.rotation.z = .16 + A.air * .5 + idle * .02; L0.E.rotation.x = lerp(-.35 - m * .3, -.2, th);
      if (A.bare) { const rest = 1 - Math.min(1, th * 1.6); R0.A.rotation.x += rest * (.74 + w * .34 * m); R0.E.rotation.x += rest * .5; }   // nothing to carry: the arm hangs and swings like the other one
      if (blade) { staff.rotation.x = 1.150 - w * .08 * m; staff.rotation.z = -.12; }
      if (A.castK === 'swing' && k1 > 0) { // two cuts across, then one straight down
        const q = 1 - k1, s = THREE.MathUtils.smoothstep(q, .02, .36), v = Math.min(1, q / .06) * (1 - THREE.MathUtils.smoothstep(q, .55, 1)), n = A.combo || 0, z = n === 2 ? .1 : (n ? 1 - s * 2 : s * 2 - 1);
        R0.A.rotation.x = lerp(R0.A.rotation.x, n === 2 ? lerp(-3, -.75, s) - pitch * .5 : -1.450 - pitch * .7, v); R0.A.rotation.z = lerp(R0.A.rotation.z, n === 2 ? .15 : z * 1.050, v); R0.E.rotation.x = lerp(R0.E.rotation.x, -.18, v); staff.rotation.x = lerp(staff.rotation.x, n === 2 ? lerp(1.5, 2.700, s) : 2.750, v); staff.rotation.z = lerp(staff.rotation.z, n === 2 ? 0 : z * .5, v);
        chest.rotation.y = lerp(chest.rotation.y, n === 2 ? 0 : z * .6, v); chest.rotation.x += v * (n === 2 ? lerp(-.2, .35, s) : .1); L0.A.rotation.x = lerp(L0.A.rotation.x, .5, v); L0.A.rotation.z = lerp(L0.A.rotation.z, .6, v); head.rotation.y = -chest.rotation.y * .8;
      }
      if (A.castK === 'parry' && k1 > 0) { const v = Math.min(1, (1 - k1) * 9) * Math.min(1, k1 * 5); R0.A.rotation.x = lerp(R0.A.rotation.x, -1.250 - pitch * .5, v); R0.A.rotation.z = lerp(R0.A.rotation.z, .3, v); R0.E.rotation.x = lerp(R0.E.rotation.x, -.55, v); staff.rotation.x = lerp(staff.rotation.x, 1.750, v); staff.rotation.z = lerp(staff.rotation.z, -.95, v); L0.A.rotation.x = lerp(L0.A.rotation.x, -1.300, v); L0.A.rotation.z = lerp(L0.A.rotation.z, -.25, v); L0.E.rotation.x = lerp(L0.E.rotation.x, -.8, v); }
      if (A.castK === 'punch' && k1 > 0) { const v = punchK(1 - k1); R0.A.rotation.x = -.62 + v * .2; R0.E.rotation.x = -.85; staff.rotation.x = 1.5; chest.rotation.y = -v * .75; head.rotation.y = v * .6; chest.rotation.x += Math.max(0, v) * .12; L0.A.rotation.x = lerp(-.7, -1.500 - pitch * .8, Math.max(0, v)); L0.A.rotation.z = .1 - Math.max(0, v) * .2; L0.E.rotation.x = lerp(-1.700, -.05, Math.max(0, v)); }
      if (bow || STANCE[school]) armsPlain(arms);
      if (STANCE[school]) staff.rotation.y = 0;
      if (st.emo || A.emo) { A.emo = !!st.emo; body.position.x = body.position.z = body.rotation.y = 0; head.rotation.z = chest.rotation.z = 0; arms.forEach(a => { a.E.rotation.z = 0; }); if (fit) legs.forEach(g => { g.userData.K.rotation.z = 0; }); if (st.emo) emotePose({ body, chest, head, legs, arms, staff, fit }, st.emo); }
      if (bow) bowPose({ body, chest, head, arms, staff, A }, pitch, w, m, th, !!st.emo);
      if (STANCE[school] && (!st.emo || A.fight)) STANCE[school]({ body, chest, head, legs, arms, staff, A, fit, tail: X.wolfTail, maw: X.maw }, pitch, w, m);
      if (A.wards) stepWards(A.wards, k1);
      if (moveStaff && staff.visible) moveStaff(k1); if (wings) wings.forEach((g, i) => { g.rotation.y = (i ? -1 : 1) * (.35 + .22 * Math.sin(T * 2.600) + A.air * .4 * Math.sin(T * 12)); }); if (spin) spin.rotation.z = T * .4;
      glow.emissiveIntensity = 3 + Math.sin(T * 3) * .4 + k1 * 7;
      const S = shield.material.uniforms; S.t.value = T; S.hit.value = Math.max(0, S.hit.value - dt * 4);
      iceB.visible = !!st.freeze; U.uTA.value = damp(U.uTA.value, st.freeze ? .6 : st.slow ? .28 : st.poison ? .25 : 0, 8, dt); if (st.hidden) { U.uTA.value = damp(U.uTA.value, .85, 8, dt); U.uTint.value.set('#2f6b48'); } else if (st.freeze || st.slow) U.uTint.value.set('#9fdcff'); else if (st.poison) U.uTint.value.set('#9fe05a');
    },
    dispose() { root.parent && root.parent.remove(root); root.traverse(o => { if (o.isMesh) { if (o.geometry !== G.sph && !G.rock.includes(o.geometry)) o.geometry.dispose(); } }); mats.forEach(m => m.dispose()); glow.dispose(); shield.material.dispose(); iceB.material.dispose(); }
  };
}
