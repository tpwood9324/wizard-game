// ============================================================ FIRST PERSON: my own arms and staff, built from the same skin, held in front of the camera
// The arms are drawn very small and very close, which looks identical on screen but keeps them out of nearby walls.
const FPV = { m: null, key: '', on: false, k: .3, sx: 0, sy: 0, yaw: 0, pitch: 0, eq: 0 };
const fpOn = u => save.fp && u === me && !u.dead && !u.emo && screenNow === 'play' && !has(u, 'bird') && !has(u, 'baby') && !beastly(u) && !moonstruck(u) && !totemOn(u) && !has(u, 'loom') && !swGone(u);   // hawks and wolves are watched from outside
const DOWN = v3(0, -1, 0), UPV = v3(0, 1, 0);

function fpBuild() {
  const key = save.skin + me.team + me.school; if (FPV.key === key) return;
  fpClear(); FPV.key = key;
  const m = makeWizard(save.skin, TEAMS[me.team].col, me.school), rig = new THREE.Group(); faceOwner(m, me.school); if (HELD[me.school]) HELD[me.school](m);
  for (const c of m.root.children) c.visible = false;
  rig.add(m.arms[0].A, m.arms[1].A); m.root.add(rig);
  FPV.m = m;
  signHands(m);
  m.root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; } });
  m.U.uRim.value.multiplyScalar(.35);
  scene.add(m.root); FPV.m = m;
}
// On the range there is no countdown. There it is made in the menu, a moment after a class is picked, and not as the menu closes
function fpSoon() {
  const key = save.skin + me.team + me.school;
  if (!rangeShop() || FPV.key === key) { FPV.want = ''; return false; }
  if (FPV.want !== key) { FPV.want = key; FPV.at = T + .4; }
  return T > FPV.at;
}
function fpClear() { dropSignHands(); if (FPV.m) FPV.m.dispose(); FPV.m = null; FPV.key = ''; FPV.on = false; }

// bends one arm so its hand lands on a point, elbow down and out
const _sh = v3(), _d = v3(), _el = v3(), _pole = v3(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _qc = new THREE.Quaternion();
function fpReach(arm, side, sx, sy, sz, hx, hy, hz) {
  const a = arm.a1 || .29, b = arm.b1 || .385;   // longer for a class with long arms
  _sh.set(sx, sy, sz); _d.set(hx - sx, hy - sy, hz - sz); const L = Math.min(_d.length(), (a + b) * .995); _d.normalize();
  const along = (a * a - b * b + L * L) / (2 * L), out = Math.sqrt(Math.max(0, a * a - along * along));
  _pole.set(side * .7, -1, 0); _pole.addScaledVector(_d, -_pole.dot(_d)).normalize();
  _el.copy(_sh).addScaledVector(_d, along).addScaledVector(_pole, out);
  arm.A.position.copy(_sh);
  _qa.setFromUnitVectors(DOWN, _pole.copy(_el).sub(_sh).normalize());
  _qb.setFromUnitVectors(DOWN, _pole.copy(_sh).addScaledVector(_d, L).sub(_el).normalize());
  arm.A.quaternion.copy(_qa); arm.E.quaternion.copy(_qa).invert().multiply(_qb);
}

function stepView(dt, on) {
  if (me && me.model) { me.model.ghost(on); if (on) { me.model.root.visible = true; me.model.shield.visible = false; me.model.iceB.visible = false; } }
  const cloak = $('fpShield'), real = on && me.shieldU > T, sh = real || (on && MS && MS.ph === 'fight' && has(me, 'safe') && !me.sanc); cloak.style.opacity = real ? .35 + .5 * clamp(me.shield / (me.shieldMax || 1), 0, 1) : sh ? .3 : 0; if (sh) cloak.style.color = '#' + me.model.shield.material.uniforms.c.value.getHexString();
  if (!on) {
    if (FPV.m) FPV.m.root.visible = false;
    FPV.on = false;
    if (!MS) fpClear();
    else if (save.fp && me && me.model && (MS.ph === 'count' && screenNow === 'play' || fpSoon())) { fpBuild(); FPV.m.root.visible = false; }   // made during the countdown, so nothing hitches in the fight
    return;
  }
  fpBuild(); const m = FPV.m, src = me.model, A = src.A;
  if (!FPV.on) { FPV.on = true; FPV.yaw = CAM.yaw; FPV.pitch = CAM.pitch; FPV.sx = FPV.sy = 0; FPV.eq = 1; }

  // the hands trail a quick turn a little, bob with each step, and dip on landing
  FPV.sx = damp(clamp(FPV.sx + angDiff(FPV.yaw, CAM.yaw) * .10, -.05, .05), 0, 10, dt); FPV.sy = damp(clamp(FPV.sy - (CAM.pitch - FPV.pitch) * .10, -.04, .04), 0, 10, dt); FPV.dip = damp(FPV.dip || 0, A.land * .05, 14, dt);
  FPV.yaw = CAM.yaw; FPV.pitch = CAM.pitch; FPV.eq = Math.max(0, FPV.eq - dt * 4);
  const mv = Math.min(1, A.mv) * (1 - A.air), bx = Math.sin(A.ph) * .009 * mv + FPV.sx, by = -(.5 + .5 * Math.cos(A.ph * 2)) * .009 * mv + FPV.sy + Math.sin(T * 1.7) * .004 - FPV.dip + A.air * .02 - FPV.eq * .35;

  const k = A.cast, th = Math.sin(Math.min(1, (1 - k) * 2.6) * Math.PI / 2) * k, pri = A.castK === 'pri', slam = A.castK === 'ground' || A.castK === 'ult', rise = slam ? Math.sin(k * Math.PI) : 0;
  const wide = clamp(camera.aspect / 1.6, .5, 1.15), push = th * (pri ? .13 : .2);
  // staff hand
  const sword = me.school === 'blade', sw = A.castK === 'swing' && k > 0, pa = A.castK === 'parry' && k > 0, pu = A.castK === 'punch' && k > 0, q = 1 - k;
  let hx = (-.4 + th * .07) * wide + bx, hy = -.4 + by + rise * .16, hz = .72 + push - rise * .06;
  if (pu) { hx = -.4 * wide + bx; hy = -.4 + by; hz = .72; }
  _d.set(.10 + th * .06, 1, .42 + th * .55 - rise * .35); if (sword) _d.set(.34, 1, .5 + rise * .2); if (pu) _d.set(.10, 1, .42);
  let sxr = -.38 * wide; if (sw) { const s = THREE.MathUtils.smoothstep(q, .02, .36), v = Math.min(1, q / .06) * (1 - THREE.MathUtils.smoothstep(q, .55, 1)), n = A.combo || 0, z = n ? 1 - s * 2 : s * 2 - 1; hx = lerp(hx, (n === 2 ? -.1 : -.12 + z * .34) * wide, v); hy = lerp(hy, n === 2 ? lerp(-.02, -.42, s) : -.26 - z * (n ? -.06 : .06), v); hz = lerp(hz, n === 2 ? lerp(.55, .74, s) : .72, v); sxr = lerp(sxr, -.2 * wide, v); _d.normalize().lerp(n === 2 ? _pole.set(.05, lerp(1, -.12, s), lerp(-.1, 1, s)) : _pole.set(z * 1.1, .3, .75), v); }
  if (pa) { const v = Math.min(1, q * 9) * Math.min(1, k * 5); hx = lerp(hx, -.3 * wide, v); hy = lerp(hy, -.32, v); hz = lerp(hz, .62, v); _d.normalize().lerp(_pole.set(1, .52, .12), v); }
  const tea = me.school === 'tea' && !pu; if (tea) { hx -= .07 * wide; hy -= .12; hz += .16; }   // the teapot is carried upright and low, so you look down on it and not up at the tray
  if (m.A.bare) hy -= .2;   // an empty hand rests as low as the other one
  if (me.school === 'hunt') bowView(m, A, wide, bx, by, q, pu);
  else if (m.tool) maestroView(m, A, wide, bx, by);
  else if (FP_STANCE[me.school]) FP_STANCE[me.school](m, A, wide, bx, by);
  else {
  fpReach(m.arms[0], -1, sxr, -.6, .12, hx, hy, hz); if (tea) _d.set(.1 - th * .1, 1, -.02 + th * .4); _d.normalize();
  _qa.copy(m.arms[0].A.quaternion).multiply(m.arms[0].E.quaternion); _qb.setFromUnitVectors(UPV, _d); m.staff.quaternion.copy(_qa).invert().multiply(_qb); m.staff.position.set(0, -.02, .03).addScaledVector(_d.applyQuaternion(_qc.copy(_qa).invert()), sword ? .02 : tea ? -.58 : -.42);
  // free hand: low at rest, lifted for anything bigger than the main spell
  const up = sw || pa ? 0 : pri ? th * .25 : th;
  if (pu) { const v = punchK(q), f = Math.max(0, v); fpReach(m.arms[1], 1, lerp(.38, .3, f) * wide, -.5, .1 + f * .34, (.34 - f * .25) * wide, -.42 + f * .2, .52 + v * .5); } else fpReach(m.arms[1], 1, .38 * wide, -.66, .1, (.40 - up * .12) * wide + bx, -.52 + up * .26 + by + rise * .12, .6 + up * .16);

  if (!pu && !sw && !pa) stepSign(m, wide, dt); else FPV.sign = null;
  }
  m.glow.emissiveIntensity = 3 + Math.sin(T * 3) * .4 + k * 5; if (m.moveStaff && m.staff.visible) m.moveStaff(k);
  m.U.uTA.value = src.U.uTA.value; m.U.uTint.value.copy(src.U.uTint.value); m.U.uHit.value = src.U.uHit.value * .4;
  // hold the same size on screen whatever the field of view
  const z = Math.tan(camera.fov * Math.PI / 360) / Math.tan(36 * Math.PI / 180) * clamp(camera.aspect / 1.1, .6, 1), r = m.root;   // and smaller on an upright phone
  r.visible = true; r.position.copy(camera.position); r.quaternion.copy(camera.quaternion).multiply(FP_TURN); r.scale.set(FPV.k * z, FPV.k * z, FPV.k); r.updateMatrixWorld(true);
}
const FP_TURN = new THREE.Quaternion().setFromAxisAngle(UPV, Math.PI);

// where the staff gem appears to be, at true distance, so sparks and beams leave from it
function fpTip(out) { return (FPV.m.A.wards ? signPlace(out) : (FPV.m.A.bare ? FPV.m.staff : FPV.m.gem).getWorldPosition(out)).sub(camera.position).multiplyScalar(1 / FPV.k).add(camera.position); }
const seeFp = e => e === me && FPV.on && FPV.m;

function setView(fp) { save.fp = fp; persist(); CAM.jump = 1; $('sView').value = fp ? '1' : '0'; }
$('sDuck').onchange = e => { save.duck = e.target.value === '1'; INPUT.duck = false; persist(); };
$('sView').onchange = e => setView(e.target.value === '1');
