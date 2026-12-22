// ============================================================ FIRST PERSON: my own arms and staff, built from the same skin, held in front of the camera
// The arms are drawn very small and very close, which looks identical on screen but keeps them out of nearby walls.
const FPV = { m: null, key: '', on: false, k: .3, sx: 0, sy: 0, yaw: 0, pitch: 0, eq: 0 };
const fpOn = u => save.fp && u === me && !u.dead && screenNow === 'play';
const DOWN = v3(0, -1, 0), UPV = v3(0, 1, 0);

function fpBuild() {
  const key = save.skin + me.team; if (FPV.key === key) return;
  fpClear(); FPV.key = key;
  const m = makeWizard(save.skin, TEAMS[me.team].col), rig = new THREE.Group();
  for (const c of m.root.children) c.visible = false;
  rig.add(m.arms[0].A, m.arms[1].A); m.root.add(rig);
  m.root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; } });
  m.U.uRim.value.multiplyScalar(.35);
  scene.add(m.root); FPV.m = m;
}
function fpClear() { if (FPV.m) FPV.m.dispose(); FPV.m = null; FPV.key = ''; FPV.on = false; }

// bends one arm so its hand lands on a point, elbow down and out
const _sh = v3(), _d = v3(), _el = v3(), _pole = v3(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _qc = new THREE.Quaternion();
function fpReach(arm, side, sx, sy, sz, hx, hy, hz) {
  const a = .29, b = .385;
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
  const cloak = $('fpShield'), sh = on && me.shieldU > T; cloak.style.opacity = sh ? .35 + .5 * clamp(me.shield / (me.shieldMax || 1), 0, 1) : 0; if (sh) cloak.style.color = '#' + me.model.shield.material.uniforms.c.value.getHexString();
  if (!on) { if (FPV.m) FPV.m.root.visible = false; FPV.on = false; if (!MS) fpClear(); else if (save.fp && me && me.model && MS.ph === 'count' && screenNow === 'play') { fpBuild(); FPV.m.root.visible = false; } return; }   // made during the countdown, so nothing hitches in the fight
  fpBuild(); const m = FPV.m, src = me.model, A = src.A;
  if (!FPV.on) { FPV.on = true; FPV.yaw = CAM.yaw; FPV.pitch = CAM.pitch; FPV.sx = FPV.sy = 0; FPV.eq = 1; }

  // the hands trail a quick turn a little, bob with each step, and dip on landing
  FPV.sx = damp(clamp(FPV.sx + angDiff(FPV.yaw, CAM.yaw) * .10, -.05, .05), 0, 10, dt); FPV.sy = damp(clamp(FPV.sy - (CAM.pitch - FPV.pitch) * .10, -.04, .04), 0, 10, dt); FPV.dip = damp(FPV.dip || 0, A.land * .05, 14, dt);
  FPV.yaw = CAM.yaw; FPV.pitch = CAM.pitch; FPV.eq = Math.max(0, FPV.eq - dt * 4);
  const mv = Math.min(1, A.mv) * (1 - A.air), bx = Math.sin(A.ph) * .009 * mv + FPV.sx, by = -(.5 + .5 * Math.cos(A.ph * 2)) * .009 * mv + FPV.sy + Math.sin(T * 1.7) * .004 - FPV.dip + A.air * .02 - FPV.eq * .35;

  const k = A.cast, th = Math.sin(Math.min(1, (1 - k) * 2.6) * Math.PI / 2) * k, pri = A.castK === 'pri', slam = A.castK === 'ground' || A.castK === 'ult', rise = slam ? Math.sin(k * Math.PI) : 0;
  const wide = clamp(camera.aspect / 1.6, .5, 1.15), push = th * (pri ? .13 : .2);
  // staff hand
  const hx = (-.4 + th * .07) * wide + bx, hy = -.4 + by + rise * .16, hz = .72 + push - rise * .06;
  fpReach(m.arms[0], -1, -.38 * wide, -.6, .12, hx, hy, hz);
  _d.set(.10 + th * .06, 1, .42 + th * .55 - rise * .35).normalize();
  _qa.copy(m.arms[0].A.quaternion).multiply(m.arms[0].E.quaternion); _qb.setFromUnitVectors(UPV, _d); m.staff.quaternion.copy(_qa).invert().multiply(_qb); m.staff.position.set(0, -.02, .03).addScaledVector(_d.applyQuaternion(_qc.copy(_qa).invert()), -.42);
  // free hand: low at rest, lifted for anything bigger than the main spell
  const up = pri ? th * .25 : th; fpReach(m.arms[1], 1, .38 * wide, -.66, .1, (.40 - up * .12) * wide + bx, -.52 + up * .26 + by + rise * .12, .6 + up * .16);

  m.glow.emissiveIntensity = 3 + Math.sin(T * 3) * .4 + k * 5; if (m.spin) { m.spin[0].rotation.y = T * 2; m.spin[1].rotation.x = T * 2.6; }
  m.U.uTA.value = src.U.uTA.value; m.U.uTint.value.copy(src.U.uTint.value); m.U.uHit.value = src.U.uHit.value * .4;
  // hold the same size on screen whatever the field of view
  const z = Math.tan(camera.fov * Math.PI / 360) / Math.tan(36 * Math.PI / 180) * clamp(camera.aspect / 1.1, .6, 1), r = m.root;   // and smaller on an upright phone
  r.visible = true; r.position.copy(camera.position); r.quaternion.copy(camera.quaternion).multiply(FP_TURN); r.scale.set(FPV.k * z, FPV.k * z, FPV.k); r.updateMatrixWorld(true);
}
const FP_TURN = new THREE.Quaternion().setFromAxisAngle(UPV, Math.PI);

// where the staff gem appears to be, at true distance, so sparks and beams leave from it
function fpTip(out) { return FPV.m.gem.getWorldPosition(out).sub(camera.position).multiplyScalar(1 / FPV.k).add(camera.position); }
const seeFp = e => e === me && FPV.on && FPV.m;

function setView(fp) { save.fp = fp; persist(); CAM.jump = 1; $('sView').value = fp ? '1' : '0'; }
$('sView').onchange = e => setView(e.target.value === '1');
