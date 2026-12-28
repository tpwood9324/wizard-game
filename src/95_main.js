// ============================================================ INPUT
const CAM = { yaw: 0, pitch: 0, jump: 1, dead: 0, killer: null, spec: null, d: 4 };
const INPUT = { keys: {}, fire: false, jump: false, duck: false, soft: 0, cast: {} };
const TOUCH = { on: IS_TOUCH, sx: 0, sy: 0, stick: null, look: new Map() };
const playing = () => screenNow === 'play' && $('pause').classList.contains('hide') && MS;
const locked = () => document.pointerLockElement === $('gl');
// ---- the mouse. Capturing it is the best way to look around, but browsers may refuse for a moment, or always (inside some frames).
// So looking never waits for it: without capture the view still follows the mouse, and keeps turning while the pointer rests near an edge.
INPUT.retry = 0; INPUT.refusals = 0; INPUT.mx = INPUT.my = .5; INPUT.out = null; INPUT.freeAt = 0; INPUT.why = '';
function tryLock(n = 0) {
  clearTimeout(INPUT.retry); if (TOUCH.on || locked()) return;
  const c = $('gl'); if (!c.requestPointerLock) return;
  let done = false; const refused = e => { if (e && e.name) INPUT.why = e.name; if (done || locked()) return; done = true; INPUT.refusals++; if (n < 5) INPUT.retry = setTimeout(() => { if (playing()) tryLock(n + 1); }, 400); };
  INPUT.refused = refused;
  try { const p = c.requestPointerLock(); if (p && p.catch) p.catch(refused); } catch (e) { refused(); }
}
function showPointer() { $('gl').style.cursor = locked() ? 'none' : screenNow === 'play' ? 'crosshair' : ''; }
document.addEventListener('pointerlockchange', () => {
  showPointer(); if (locked()) { INPUT.refusals = 0; INPUT.why = ''; INPUT.out = null; clearTimeout(INPUT.retry); return; }
  INPUT.freeAt = T; INPUT.fire = false; INPUT.keys = {}; const mine = performance.now() - INPUT.soft < 1000; INPUT.soft = 0; if (!mine && playing()) openPause();
});
document.addEventListener('pointerlockerror', () => { if (INPUT.refused) INPUT.refused(); });
const lookBy = (dx, dy, k = 1) => { if (loomLook(dx * k, dy * k)) return; let z = .0022 * save.sens * k * (camera.fov / 72); z *= steadyLook(dx * z, dy * z); CAM.yaw -= dx * z; CAM.pitch = clamp(CAM.pitch - dy * z * (save.inv ? -1 : 1), -1.35, 1.35); };
addEventListener('pointermove', e => { // a real mouse always takes over again after a stray touch on a touchscreen
  if (e.pointerType !== 'mouse' || !TOUCH.on || TOUCH.stick || TOUCH.look.size || Math.hypot(e.movementX, e.movementY) < 2) return;
  TOUCH.on = false; document.body.classList.remove('touch'); show('touch', false); barSig = '';
});
addEventListener('mousemove', e => {
  if (TOUCH.on) return; INPUT.mx = e.clientX / innerWidth; INPUT.my = e.clientY / innerHeight; INPUT.out = null; if (!playing()) return;
  lookBy(clamp(e.movementX || 0, -180, 180), clamp(e.movementY || 0, -180, 180));   // some systems report a false leap now and then
});
// The pointer has left the window, perhaps onto another screen: remember which side it left by, and keep turning that way until it returns
document.documentElement.addEventListener('mouseleave', e => {
  if (locked() || TOUCH.on) return; const x = e.clientX / innerWidth, y = e.clientY / innerHeight;
  INPUT.out = { x: x > .97 ? 1 : x < .03 ? -1 : 0, y: y > .97 ? 1 : y < .03 ? -1 : 0 };
});
// while a button is held, the browser keeps reporting the mouse even outside the window
$('gl').addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !locked() && playing()) try { $('gl').setPointerCapture(e.pointerId); } catch (x) { } });
// without capture: turn while the pointer sits in the outer part of the window
function edgeLook(dt) {
  if (locked() || TOUCH.on || !playing() || INTRO.on || T - INPUT.freeAt < .5) return; if (INPUT.out) { lookBy(INPUT.out.x * 1100 * dt, INPUT.out.y * 350 * dt); return; } const push = v => { const d = Math.abs(v - .5) * 2; return d < .72 ? 0 : Math.sign(v - .5) * Math.pow((d - .72) / .28, 1.5); };
  lookBy(push(INPUT.mx) * 1500 * dt, push(INPUT.my) * 500 * dt);
}
$('gl').addEventListener('mousedown', e => { audioStart(); if (!playing() || TOUCH.on) return; e.preventDefault(); if (!locked()) tryLock(); const a = actOf('Mouse' + e.button); if (a) pressAct(a); });
addEventListener('mouseup', e => { const a = actOf('Mouse' + e.button); if (a) releaseAct(a); if (e.button > 2 && playing()) e.preventDefault(); }); addEventListener('contextmenu', e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); });
addEventListener('wheel', e => { if (!playing() || !e.deltaY) return; const a = actOf(e.deltaY < 0 ? 'WheelUp' : 'WheelDown'); if (a) { pressAct(a); setTimeout(() => releaseAct(a), 60); } }, { passive: true });
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' && e.target.type === 'text') return; if (!MS || screenNow !== 'play') return; const a = actOf(e.code); if (a && playing()) e.preventDefault(); if (e.repeat) { if (playing() && MOVES.includes(a)) INPUT.keys[a] = true; return; } if (e.code === 'Escape' && locked()) { INPUT.soft = performance.now(); document.exitPointerLock(); INPUT.keys = {}; INPUT.fire = false; openPause(); return; }   // full screen hands Esc to the game
  if (e.code === 'Escape') { if (!$('keys').classList.contains('hide')) $('keyBack').click(); else $('pause').classList.contains('hide') ? openPause() : $('pBack').click(); return; } if (a && playing()) pressAct(a); });
const MOVES = ['fwd', 'back', 'left', 'right'];
addEventListener('keyup', e => { const a = actOf(e.code); if (a) releaseAct(a); }); addEventListener('blur', () => { INPUT.out = null; INPUT.mx = INPUT.my = .5; INPUT.keys = {}; INPUT.fire = false; show('board', false); });
loadBinds();
// touch: left thumb moves, right thumb looks, buttons cast
function buildTouch() {
  const t = $('touch'); t.querySelectorAll('.tb').forEach(b => b.remove()); const S = me.build.slots; const B = [['pri', 26, 30, 84], ['jump', 120, 18, 58], ['dodge', 34, 126, 54], ['rmb', 104, 88, 56], ['q', 172, 58, 54], ['e', 98, 156, 54], ['f', 164, 126, 54], ['r', 30, 192, 60], ['duck', 184, 184, 48]]; if (me.school !== 'blade') B.push(['punch', 176, 6, 48]);
  for (const [k, r, b, s] of B) { if (SLOTS[k] && !S[k]) continue; const el = document.createElement('div'); el.className = 'tb sl'; el.id = 'tb-' + jumbled(me, k); Object.assign(el.style, { [save.hand === 'left' ? 'left' : 'right']: `calc(${r}px + var(${save.hand === 'left' ? '--sal' : '--sar'}))`, bottom: `calc(${b}px + var(--sab))`, width: s + 'px', height: s + 'px', borderRadius: '50%' }); el.innerHTML = k === 'jump' ? icon('leap', 'earth') + '<i></i><b></b>' : (k === 'dodge' ? icon('dash', 'arcane') : k === 'duck' ? icon('duck', 'earth') : spellIcon(k === 'punch' ? punchFace(me) : S[jumbled(me, k)])) + '<i></i><b></b>'; el.dataset.k = k; t.append(el); }
}
$('touch').addEventListener('pointerdown', e => { e.preventDefault(); audioStart(); const b = e.target.closest('.tb'); try { $('touch').setPointerCapture(e.pointerId); } catch (x) { } if (b) { const k = b.dataset.k; if (k === 'pri') INPUT.fire = true; else if (k === 'jump') INPUT.jump = true; else if (k === 'dodge') INPUT.dodge = true; else if (k === 'duck') INPUT.duck = !INPUT.duck; else INPUT.cast[k] = T; TOUCH.look.set(e.pointerId, { x: e.clientX, y: e.clientY, k }); return; } if ((save.hand === 'left' ? innerWidth - e.clientX : e.clientX) < innerWidth * .45 && !TOUCH.stick) { TOUCH.stick = { id: e.pointerId, x: e.clientX, y: e.clientY }; const s = $('stick').style; s.left = e.clientX + 'px'; s.top = e.clientY + 'px'; s.bottom = 'auto'; } else TOUCH.look.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
$('touch').addEventListener('pointermove', e => { const s = TOUCH.stick; if (s && s.id === e.pointerId) { let x = (e.clientX - s.x) / 52, y = (e.clientY - s.y) / 52; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } TOUCH.sx = x; TOUCH.sy = y; $('stick').firstChild.style.transform = `translate(${x * 40}px,${y * 40}px)`; return; } const o = TOUCH.look.get(e.pointerId); if (o && playing()) { lookBy(e.clientX - o.x, e.clientY - o.y, 2.6); o.x = e.clientX; o.y = e.clientY; } });
function stickHome() { const s = $('stick').style; s.left = save.hand === 'left' ? 'calc(100% - 100px)' : '100px'; s.top = 'auto'; s.bottom = '90px'; $('stick').firstChild.style.transform = ''; }
const tEnd = e => { if (TOUCH.stick && TOUCH.stick.id === e.pointerId) { TOUCH.stick = null; TOUCH.sx = TOUCH.sy = 0; stickHome(); } const o = TOUCH.look.get(e.pointerId); if (o && o.k === 'pri') INPUT.fire = false; TOUCH.look.delete(e.pointerId); };
$('touch').addEventListener('pointerup', tEnd); $('touch').addEventListener('pointercancel', tEnd);
if (TOUCH.on) document.body.classList.add('touch'); stickHome();
addEventListener('touchstart', () => { if (!TOUCH.on) { TOUCH.on = true; document.body.classList.add('touch'); barSig = ''; if (screenNow === 'play') show('touch'); } }, { passive: true });

// says plainly when the mouse is loose, and why
const FRAMED = (() => { try { return self !== top; } catch (e) { return true; } })();
function drawCapture() {
  const loose = !TOUCH.on && !!playing() && !locked() && !INTRO.on, stuck = INPUT.refusals > 3; show('loose', loose); if (!loose) return;
  setT('looseA', stuck ? 'Your browser is not letting the game hold the mouse' + (INPUT.why ? ' (' + INPUT.why + ')' : '') + '.' : 'Click to lock the mouse to the game.'); show('looseB', stuck && FRAMED);
}

// the way back when full screen ends in the middle of a match. Players who turned full screen off in the settings never see it
function drawFullBack() {
  const on = save.full && canFull() && !document.fullscreenElement && !TOUCH.on && !!MS && ['play', 'shop', 'pick'].includes(screenNow);
  show('fullBack', on);
  if (!on) return;
  const b = $('fullBack'), shop = screenNow === 'shop' && $('pause').classList.contains('hide'), at = shop ? $('shopTop').querySelector('.row') : document.body;
  if (b.parentNode !== at) at.prepend(b);   // in the shop it stands in the row with the other buttons
  b.classList.toggle('shop', shop);
  b.classList.toggle('pick', screenNow === 'pick');
  setT('fullBack', locked() ? 'Press Esc for full screen' : 'Back to full screen');   // a captured mouse cannot click, and Esc frees it
}
$('fullBack').onclick = async () => {
  $('fullBack').blur();
  if (screenNow === 'play') $('pBack').click();   // closes the settings and takes the mouse again
  await goFull(true);
  if (playing() && !locked()) tryLock();
};

// ============================================================ MY WIZARD
const camDir = () => v3(Math.sin(CAM.yaw) * Math.cos(CAM.pitch), Math.sin(CAM.pitch), Math.cos(CAM.yaw) * Math.cos(CAM.pitch));
function aim() {
  const d = camDir(), o = camera.position.clone().add(me.pos).sub(bodyAt(me)), a = o.clone().addScaledVector(d, Math.max(.5, CAM.d - .3)), b = o.clone().addScaledVector(d, 90); HAVEN.thru = lookOut(); let f = ray(a, b, .02), t = a.clone().lerp(b, f), bl = a.distanceTo(t);
  for (const u of foes(me.team)) { if (segUnit(a, b, u, .12) >= 0) { const L = a.distanceTo(u.pos); if (L < bl) { bl = L; t = a.clone().addScaledVector(d, L); } } }
  if (DOORS.length) t = aimThrough(a, d, bl) || t;
  if (TOUCH.on && me.school !== 'angler') { let bs = .985; for (const u of foes(me.team)) { const q = v3(u.pos.x, u.pos.y + chestY(u), u.pos.z), v = q.clone().sub(o), L = v.length(), s = v.normalize().dot(d); if (s > bs && L < 45 && los(o, q)) { bs = s; const k = L / ((SPELLS[me.build.slots.pri] || {}).speed || 400) * .8; t = q.addScaledVector(_a.set(u.vel.x, 0, u.vel.z), k); } } }
  HAVEN.thru = false;
  const e = scrying(me) ? me.orb.p.clone() : v3(me.pos.x, me.pos.y + 1.35 - duckBy(me) * .8, me.pos.z), dir = t.clone().sub(e); if (dir.length() < 1.2) dir.copy(d); return { dir: dir.normalize(), t };
}
function stepMe(dt) {
  edgeLook(dt); if (REPLAY.on) return; if (!me || me.dead) { INPUT.duck = false; return; } const k = INPUT.keys, on = playing(); let r = 0, f = 0; if (on) { if (k.fwd) f++; if (k.back) f--; if (k.right) r++; if (k.left) r--; if (TOUCH.on) { r += TOUCH.sx; f -= TOUCH.sy; } } if (has(me, 'scramble')) r = -r; const L = Math.hypot(r, f); if (L > 1) { r /= L; f /= L; } const s = Math.sin(CAM.yaw), c = Math.cos(CAM.yaw), mx = s * f - c * r, mz = c * f + s * r;
  if (looming(me)) { loomSteer(r, f, dt); INPUT.jump = INPUT.dodge = INPUT.duck = me.duck = false; stepMove(me, 0, 0, false, dt); return; }
  const still = scryStill();
  if (INPUT.jump || INPUT.dodge) INPUT.duck = false; me.duck = on && (TOUCH.on || save.duck ? INPUT.duck : !!k.duck); stepLock(dt); me.yaw = CAM.yaw; me.pitch = CAM.pitch; if (INPUT.dodge && carrying(me)) oom('Not while you carry the flag'); if (INPUT.dodge) dodge(me, mx, mz); stepMove(me, still ? 0 : mx, still ? 0 : mz, INPUT.jump, dt); INPUT.jump = INPUT.dodge = false;
  if (inRange() && rangePress()) return;
  glassHands(on);
  if (MS.ph === 'fight' && on) { if (INPUT.fire && !glassMain('pri') && (me.cd.pri || 0) <= T && me.gcd <= T) { const a = aim(); const z = tryCast(me, 'pri', a.dir, a.t); if (z === -1) oom('Not enough health'); if (z === -2) oom('Your ultimate is not charged yet'); if (z === -3) oom('Not while you carry the flag'); if (z === -4) oom('You are silenced'); if (z === -5) oom('Shhh! No abilities in here'); if (z === -6) oom('No spells until you step outside'); if (z === -8) oom('You are a baby. Roll away!'); if (z === -9) oom('Collect your pieces first!'); } for (const q in SLOTS) if (q !== 'pri' && isHue(me.build.slots[q]) && (k[q] || [...TOUCH.look.values()].some(o => o.k === q))) INPUT.cast[q] = T;   // a colour keeps painting while its key is held
    for (const q in INPUT.cast) { if (T - INPUT.cast[q] > .25) { delete INPUT.cast[q]; continue; } const key = jumbled(me, q); if ((me.cd[key] || 0) > T || me.gcd > T) continue; const a = aim(), z = tryCast(me, key, a.dir, a.t); if (z) delete INPUT.cast[q]; if (z === -7) maskNotYet(q); if (q === 'punch' && me.school === 'carver' && !z && !formOf(me)) { delete INPUT.cast[q]; oom('Put a mask on first'); } if (z === -1) oom('Not enough health'); if (z === -2) oom('Your ultimate is not charged yet'); if (z === -3) oom('Not while you carry the flag'); if (z === -4) oom('You are silenced'); if (z === -5) oom('Shhh! No abilities in here'); if (z === -6) oom('No spells until you step outside'); if (z === -8) oom('You are a baby. Roll away!'); if (z === -9) oom('Collect your pieces first!'); } }
}
function oom(why) { if (T < (oom.t || 0)) return; oom.t = T + 1; sfx('no'); const p = $('prompt'); p.style.color = '#8fdcff'; p.textContent = why; setTimeout(() => { if (p.textContent === why) p.textContent = ''; }, 900); }

// ============================================================ CAMERA
const camP = v3(), camL = v3();
function stepCamera(dt) {
  let fov = save.fov; const asp = innerWidth / innerHeight; let ox = 0, fp = false, asp0 = false;
  const scene1 = cutCamera(asp), above = !scene1 && !REPLAY.on && !PODIUM.on && !KC.on && screenNow === 'play' && MS ? loomView(asp) || scryView() : 0;
  if (REPLAY.on) fov = replayCam(dt);
  else if (PODIUM.on) fov = podiumCam();
  else if (KC.on) fov = killCamView(dt);
  else if (scene1) fov = scene1;
  else if (above) fov = above;
  else if ((screenNow === 'play' || rangeShop() || sparScreen()) && MS) {
    if (stepIntro()) { for (const e of ents.values()) if (!e.dead) e.model.root.visible = true; fov = 50; asp0 = true; }
    let u = me && !me.dead ? me : null; if (asp0) u = null; CAM.spec = null; const drop = asp0 ? 0 : introDrop(); if (!asp0 && !u && me && me.dead) { if (T - CAM.dead > 2.5 || MS.ph !== 'fight') { for (const e of ents.values()) if (!e.dead && e.team === me.team) { u = e; break; } if (!u) for (const e of ents.values()) if (!e.dead) { u = e; break; } if (u) CAM.spec = u; } }
    if (asp0) { }
    else if (u && fpOn(u) && !drop) { // first person: a steady eye. No walking bob, and landings ease in
      fp = true; CAM.d = 0; const d = camDir(); CAM.dip = damp(CAM.dip || 0, u.model.A.land * .07, 14, dt);
      const at = bodyAt(u); camP.set(at.x, at.y + (u.sy || 0) + 1.66 - duckBy(u) - CAM.dip, at.z); camera.position.copy(camP); camera.lookAt(_b.copy(camP).add(d));
      fov += clamp(me.vel.length() - 10, 0, 12) * .35 + warpFov(u); if (asp < .8) fov += 12;
    }
    else if (u) { if (u !== me) { CAM.yaw += angDiff(CAM.yaw, u.yaw) * Math.min(1, dt * 3); CAM.pitch = damp(CAM.pitch, -.12, 3, dt); }
      const d = camDir(), rx = -Math.cos(CAM.yaw), rz = Math.sin(CAM.yaw), por = asp < .8; const big = giantBy(u), at = bodyAt(u), h = v3(at.x, at.y + (u.sy || 0) + 1.72 - duckBy(u) * .8 + big * 2.6, at.z), so = por ? .5 : 1, s = h.clone().add(_a.set(rx * so, .12, rz * so)); const f0 = ray(h, s, .18); s.lerpVectors(h, s, Math.max(0, f0 - .05)); const D = (por ? 5.400 : 5) + big * 4.2, e = s.clone().addScaledVector(d, -D); const f = ray(s, e, .2); CAM.d = f * D < CAM.d ? f * D : damp(CAM.d, f * D, 7, dt); e.copy(s).addScaledVector(d, -Math.max(.25, CAM.d - .05));
      const k = CAM.jump ? 1 : 1 - Math.exp(-34 * dt); camP.lerp(e, k); camP.x = lerp(camP.x, e.x, .5); camP.z = lerp(camP.z, e.z, .5); camera.position.copy(camP); camera.lookAt(_b.copy(camP).add(d)); if (u.model) u.model.root.visible = CAM.d > .9; if (u === me) fov += clamp(me.vel.length() - 7, 0, 14) * .7; fov += warpFov(u); if (por) fov += 12;
    } else if (CAM.killer && !CAM.killer.dead) { const k = CAM.killer; camera.position.lerp(_a.set(camera.position.x, Math.max(camera.position.y, 3.500), camera.position.z), 1 - Math.exp(-dt)); camL.lerp(_b.set(k.pos.x, k.pos.y + 1.3, k.pos.z), 1 - Math.exp(-4 * dt)); camera.lookAt(camL); camP.copy(camera.position); }
    if (drop > 0 && u === me) { const d = camDir(), h = drop; camera.position.addScaledVector(d, -13 * h); camera.position.y += 10 * h; camera.lookAt(_b.set(lerp(camP.x + d.x * 20, me.pos.x, h), lerp(camP.y + d.y * 20, me.pos.y + 1.2, h), lerp(camP.z + d.z * 20, me.pos.z, h))); CAM.jump = 1; } else CAM.jump = 0;
  } else if (stageOn()) { ox = stageCamera(); fov = STAGE_FOV;
  } else { const p = PV.pos, wd = screenNow === 'ward', pk = screenNow === 'pick', por = asp < .8, vw = pk ? clearView(4.900 * (por ? 1.25 : 1)) : null, near = wd ? WARD_TABS[wardTab.now].close : 0, a = wd ? .35 : (pk ? vw.a : .62) + Math.sin(T * .13) * (pk ? .06 : .16), D = (wd ? lerp(3.7, por ? 2.2 : 1.75, near) : pk ? 4.900 * vw.far : 4.300) * (por ? 1.25 : 1); const tgt = _b.set(p.x, p.y + (pk ? .42 : por ? wd ? lerp(.5, 1.2, near) : .7 : lerp(1.18, 1.72, near)), p.z); const to = _c.set(p.x + Math.sin(a) * D, p.y + (wd ? lerp(1.35, 1.78, near) : 1.15) + Math.sin(T * .2) * .1, p.z + Math.cos(a) * D); const k = CAM.menu ? 1 - Math.exp(-3 * dt) : 1; CAM.menu = true; camP.lerp(to, k); camera.position.copy(camP); camL.lerp(tgt, k); camera.lookAt(camL); fov = 48; if (!por) ox = screenNow === 'home' ? -.17 : pk ? -.12 : screenNow === 'ward' || screenNow === 'lobby' ? .16 : 0; }
  if (screenNow === 'play') CAM.menu = false;
  FX.kick = damp(FX.kick, 0, 9, dt); FX.shake = Math.max(0, FX.shake - dt * 1.9); if (FX.shake > .001) { const q = FX.shake * FX.shake * (fp ? .01 : .05); camera.rotateX((Math.sin(T * 61) + Math.sin(T * 37)) * q); camera.rotateY((Math.sin(T * 53 + 2) + Math.sin(T * 41)) * q); camera.rotateZ(Math.sin(T * 47) * q * 1.4); } camera.rotateX(FX.kick * (fp ? .004 : .012));
  laughView();
  if (Math.abs(camera.fov - fov) > .01 || camera.aspect !== asp || CAM.ox !== ox) { camera.fov = damp(camera.fov, fov + (fp ? 0 : FX.kick * 1.5), 12, dt); camera.aspect = asp; CAM.ox = damp(CAM.ox || 0, ox, 4, dt); if (Math.abs(CAM.ox - ox) < .001) CAM.ox = ox; if (CAM.ox) camera.setViewOffset(innerWidth, innerHeight, CAM.ox * innerWidth, 0, innerWidth, innerHeight); else camera.clearViewOffset(); camera.updateProjectionMatrix(); }
  camera.updateMatrixWorld(); stepView(dt, fp); if (INTRO.on) placeCards(); if (LSTAGE.on) placeTags();
}
// the wizard shown on menu screens
const PV = { m: null, pos: v3(), t: 0, key: '' };
function setPreview(cast) { const on = ['home', 'ward', 'lobby', 'pick'].includes(screenNow); stepRoom(); if (!on) { restStage(); return; } if (stageOn()) { if (PV.m) PV.m.root.visible = false; PV.m = null; PV.key = ''; return; }   // the lobby has a stage of its own
  const k = onStage(), key = stageKey(k); if (PV.key !== key) { if (PV.m) PV.m.root.visible = false; PV.m = stageWizard(k); scene.add(PV.m.root); PV.key = key; } PV.m.root.position.copy(PV.pos); PV.m.root.visible = true; if (cast) PV.m.cast('off'); }
function previewFx() { if (stageOn() && me) stageFlourish(me); if (!PV.m) return; const el = onStage(), e = EL[el]; PV.m.cast('ult'); runeCircle(PV.pos, e.c, 1.7, 1.500); const q = v3(PV.pos.x, PV.pos.y + .3, PV.pos.z); burst(q, 30, { spd: [.3, 1], rad: 1, up: 3, life: [.5, 1.2], s0: .12, s1: .02, tile: 14, c: e.l2, c2: e.l, hdr: 3 }); setTimeout(() => PV.m && fxImpact(el, PV.m.tip(v3()), .9), 260); }

// ============================================================ RENDERER AND FINAL GRADE
let composer, bloom, grade, airPass = null, dyn = save.q === 'auto' ? DEVICE.dyn : 1;
const GRADE = {
  uniforms: { tDiffuse: { value: null }, uE: { value: 1 }, uAs: { value: 1 }, uHurt: { value: 0 }, uCh: { value: 0 }, uFl: { value: 0 }, uFC: { value: new THREE.Color() }, uT: { value: 0 }, uBl: { value: 0 }, uBT: { value: 0 }, uDk: { value: 0 }, uLo: { value: 0 }, uSun: { value: new THREE.Vector3() }, uSC: { value: new THREE.Color() }, uPx: { value: new THREE.Vector2() }, uLens: { value: new THREE.Vector4() }, uCrt: { value: 0 }, uRes: { value: 1 }, uW: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float uE,uAs,uHurt,uCh,uFl,uT,uBl,uBT,uDk,uLo,uCrt,uRes;uniform vec3 uFC;uniform vec4 uLens;uniform vec3 uSun,uSC;uniform vec2 uPx;uniform vec4 uW[3];varying vec2 vUv;
  vec3 aces(vec3 v){mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);mat3 b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);v=a*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(b*v,0.,1.);}
  vec3 px(vec2 p){vec3 c=texture2D(tDiffuse,p).rgb;return(c.r>=0.&&c.g>=0.&&c.b>=0.)?min(c,vec3(64.)):vec3(0.);}
  void main(){vec2 u=vUv;if(uCrt>0.){vec2 q=u*2.-1.;q*=1.+vec2(q.y*q.y,q.x*q.x)*vec2(.028,.04);u=q*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.){gl_FragColor=vec4(0.,0.,0.,1.);return;}}vec2 scr=u;for(int i=0;i<3;i++){vec4 w=uW[i];if(w.w>0.){vec2 d=(vUv-w.xy)*vec2(uAs,1.);float l=length(d);float r=smoothstep(.07,0.,abs(l-w.z));u-=normalize(d+1e-5)*r*w.w*.035/vec2(uAs,1.);}}
   if(uLens.w>0.){vec2 d=(vUv-uLens.xy)*vec2(uAs,1.);float l=length(d)/uLens.z;if(l<3.){float k=uLens.w*exp(-l*1.4);float a=k*1.5;mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a));vec2 q=m*d*(1.+k*.55/(l+.35));u+=(q-d)/vec2(uAs,1.);}}
   vec2 c=u-.5;float r2=dot(c,c);float ch=(.0012+uCh*.007+uHurt*.004)*r2*4.;vec3 col=vec3(px(u-c*ch).r,px(u).g,px(u+c*ch).b);
   if(uPx.x>0.){vec3 nb=(px(u+vec2(uPx.x,0.))+px(u-vec2(uPx.x,0.))+px(u+vec2(0.,uPx.y))+px(u-vec2(0.,uPx.y)))*.25;col=max(vec3(0.),col+clamp(col-nb,-.12,.12)*.55);}
   if(uSun.z>0.){vec2 st=(uSun.xy-u)/9.;float j=fract(sin(dot(vUv,vec2(127.1,311.7))+uT)*43758.5);vec2 p=u+st*j;float w=1.,s=0.;for(int i=0;i<9;i++){vec3 q=px(p);s+=clamp(dot(q,vec3(.333))-1.05,0.,1.6)*w*step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.);p+=st;w*=.9;}col+=uSC*s*.052*uSun.z;}
   col+=uFC*uFl;col=aces(col*uE*1.25);col=pow(col,vec3(1./2.2));float l=dot(col,vec3(.299,.587,.114));col=mix(vec3(l),col,1.12-uHurt*.4);col=mix(col,col*col*(3.-2.*col),.4);
   col+=mix(vec3(-.014,.0,.026),vec3(.03,.012,-.02),smoothstep(.12,.75,l));col*=1.-r2*.78;
   if(uDk>0.)col=mix(col,vec3(l*1.12,l*.62,l*.66)*(1.-r2*.9),uDk*.5);
   if(uLo>0.){float q=length((vUv-vec2(.5,.47))*vec2(uAs,1.));col*=1.-uLo*(.3+.66*smoothstep(.13,.4,q));}
   if(uBl>0.){vec2 b=(vUv-.5)*vec2(uAs,1.);float a=atan(b.y,b.x);float q=length(b)+.035*sin(a*5.+uBT*1.7)+.03*sin(a*9.-uBT*2.3)+.02*sin(a*17.+uBT*4.);float m=smoothstep(.05,.27,q);col=mix(col,vec3(.03,.0,.006)*smoothstep(.9,.2,q),uBl*m);col+=vec3(.5,.02,.05)*uBl*smoothstep(.05,.0,abs(q-.2))*.35;}
   float n=fract(sin(dot(vUv*vec2(917.,613.)+uT,vec2(12.98,78.23)))*43758.5);col+=(n-.5)*.018;if(uCrt>0.){float y=scr.y*uRes;col*=.8+.32*sin(y*3.14159)*sin(y*3.14159);float m=mod(gl_FragCoord.x,3.);col*=vec3(m<1.?1.12:.93,m>=1.&&m<2.?1.12:.93,m>=2.?1.12:.93);col*=1.+.02*sin(uT*40.+scr.y*3.);}gl_FragColor=vec4(col,1.);}` };
function buildComposer() {
  if (composer) { composer.renderTarget1.dispose(); composer.renderTarget2.dispose(); bloom && bloom.dispose(); } const w = innerWidth, h = innerHeight; const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: !QUAL[Q].air }); composer = new EffectComposer(renderer, rt); if (!QUAL[Q].air) composer.addPass(new RenderPass(scene, camera));
  if (airPass) airPass.dispose(); airPass = null; if (QUAL[Q].air) { composer.addPass(airPass = makeAir(w, h)); composer.addPass(airPass.blurry); }
  bloom = null; if (QUAL[Q].bloom) { bloom = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), .42, .62, 1.05); { const m = bloom.materialHighPassFilter; m.fragmentShader = m.fragmentShader.replace('vec4 texel = texture2D( tDiffuse, vUv );', 'vec4 texel = texture2D( tDiffuse, vUv ); if(!(texel.r>=0.&&texel.g>=0.&&texel.b>=0.))texel=vec4(0.); texel=min(texel,vec4(40.));'); if (!m.fragmentShader.includes('vec4(40.)')) console.warn('glow guard missing'); m.needsUpdate = true; } composer.addPass(bloom); } grade = new ShaderPass(GRADE); composer.addPass(grade); resize();
}
function resize() { const pr = Math.min(devicePixelRatio || 1, QUAL[Q].pr) * (upscaling() ? 1 : dyn); renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight, false); composer && (composer.setPixelRatio(pr), composer.setSize(innerWidth, innerHeight)); if (bloom) bloom.setSize(innerWidth * pr * .5, innerHeight * pr * .5); }
addEventListener('resize', resize);
// a different resolution. While upscaling, only the size the scene is drawn at changes, which is quick and hardly shows
function rescale() { if (!upscaling() || !airPass) { resize(); return; } const d = renderer.getDrawingBufferSize(_v2); airPass.setSize(d.x, d.y); }
function setQuality(q) { if (q === Q) return; Q = q; gateReset(); REHEARSED.clear(); READY.done.clear(); READY.k = ''; READY.shared = false; UNSEEN.length = 0; SPARE.clear(); readyModels.v = readyModels.b = 0; dyn = save.q === 'auto' ? DEVICE.dyn : 1; PT.max = QUAL[Q].parts; for (const L of LIGHTS.splice(0)) scene.remove(L.l); initLights(); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } const m = W.map; W.lastMap = ''; buildMap(m); buildComposer(); setPreview(); }
const perf = { t: 0, n: 0, bad: 0, slow: 0, cpu: 0, busy: false, from: 0, dynFrom: 1, flat: false, good: 0, need: 45 };
const AUTO_NAMES = ['Low', 'Medium', 'High', 'Ultra'];
function nameAuto() { $('sQ').options[0].textContent = save.q === 'auto' ? 'Automatic (' + AUTO_NAMES[Q] + ')' : 'Automatic'; }
// Every two seconds. Changing resolution costs a hitch, so in a match it only ever goes down. It comes back up between fights, as far as fights are known to run well.
// Only fights teach anything lasting (sure), and only while no shaders are being built, since that is slow on any device
function autoScale(dt) {
  if (save.q !== 'auto' || document.hidden) return;
  perf.t += dt;
  perf.n++;
  if (GATEHOLD.on || GATE.building.length || GATE.now.length) perf.busy = true;
  if (perf.t < 2) return;
  const f = perf.n / perf.t, own = perf.cpu / perf.t;   // own: the share of the time spent in our own code
  const menu = ['home', 'lobby', 'ward', 'shop', 'pick'].includes(screenNow) && !CUT.on;
  const sure = !perf.busy && screenNow === 'play' && !!MS && MS.ph === 'fight';
  perf.t = perf.n = perf.cpu = 0;
  perf.busy = false;
  if (menu) perf.from = 0;
  if (screenNow === 'home' && Q > autoLevel()) { perf.flat = false; setQuality(autoLevel()); nameAuto(); return; }   // the last fights were too slow at this level
  if (f < 45) {
    perf.bad = perf.good = 0;
    if (++perf.slow < 2 && f > 34) return;
    perf.slow = 0;
    tooSlow(f, own, sure, menu);
    return;
  }
  perf.slow = 0;
  if (f <= 57) return;
  perf.from = 0;
  if (menu && dyn < DEVICE.dyn && ++perf.bad > 2) { perf.bad = 0; dyn = Math.min(DEVICE.dyn, dyn * 1.06); rescale(); }
  if (sure && ++perf.good >= perf.need) { perf.good = 0; roomToSpare(); }
}
function tooSlow(f, own, sure, menu) {
  // a good deal fewer dots, and hardly any faster: then the dots are not what takes the time
  if (perf.from && dyn < perf.dynFrom * .8 && f < perf.from * 1.12) {
    perf.flat = true;
    if (sure && DEVICE.top >= Q) DEVICE.dyn = perf.dynFrom;   // so the sharper picture comes back after the fight
  }
  const cpu = own > .6 || perf.flat;
  if (cpu && !sure) return;
  if (cpu && DEVICE.ease < 3) { DEVICE.ease++; learned(); return; }
  if (!cpu && dyn > .55) {
    if (!perf.from) { perf.from = f; perf.dynFrom = dyn; }
    dyn = Math.max(.55, dyn * clamp(Math.sqrt(f / 62), .7, .92));
    rescale();
    if (sure) { DEVICE.dyn = dyn; learned(); }
    return;
  }
  if (Q === 0) return;
  if (sure && DEVICE.top >= Q) { DEVICE.top = Q - 1; DEVICE.dyn = 1; learned(); }   // changing level takes long, so it waits for the title screen
  else if (menu && f < 28) { DEVICE.top = Q - 1; DEVICE.dyn = 1; learned(); setQuality(Q - 1); nameAuto(); }
}
function learned() { DEVICE.at = Date.now(); perf.need = Math.min(360, perf.need * 2); keepDevice(); }
// a minute and a half of smooth fighting, or longer after each setback: try one step back up
function roomToSpare() {
  if (DEVICE.ease > 0) { DEVICE.ease--; perf.flat = false; }
  else if (DEVICE.dyn < 1) DEVICE.dyn = Math.min(1, DEVICE.dyn * 1.06);
  else return;
  keepDevice();
}
// Three.js throws a shader away when the last effect using it ends, then rebuilds it on the next cast. Holding one extra claim on each keeps it
const kept = new WeakSet();
function keepShaders() { for (const p of renderer.info.programs) if (!kept.has(p)) { kept.add(p); p.usedTimes++; } }
const _v2 = new THREE.Vector2(), camDirV = v => v.set(0, 0, -1).transformDirection(camera.matrixWorld);
function drawFrame(dt) {
  const u = grade.uniforms; FX.hurt = Math.max(0, FX.hurt - dt * 1.500); FX.chroma = Math.max(0, FX.chroma - dt * 2.500); FX.flashA = Math.max(0, FX.flashA - dt * .7); u.uE.value = FX.exposure; u.uAs.value = innerWidth / innerHeight; u.uHurt.value = FX.hurt; u.uCh.value = FX.chroma; u.uFl.value = FX.flashA; u.uFC.value.copy(FX.flashC); u.uT.value = T % 7; u.uCrt.value = save.crt ? 1 : 0; u.uRes.value = Math.min(innerHeight / 3, 360); if (Q > 0) { wp.copy(W.sunDir).multiplyScalar(300).add(camera.position).project(camera); const f = camDirV(_n).dot(W.sunDir); u.uSun.value.set(wp.x * .5 + .5, wp.y * .5 + .5, f > 0 && !ROOM.on ? clamp(f * 1.600, 0, 1) * (1 - FX.dark * .8) : 0); u.uSC.value.copy(sun.color); const d = renderer.getDrawingBufferSize(_v2); u.uPx.value.set(1 / d.x, 1 / d.y); } else { u.uSun.value.z = 0; u.uPx.value.x = 0; } FX.blind = damp(FX.blind || 0, screenNow === 'play' && me && !me.dead && has(me, 'blind') && !cursed(me) ? 1 : 0, 9, dt); u.uBl.value = FX.blind < .01 ? 0 : FX.blind; u.uBT.value = T; u.uDk.value = FX.dark < .01 ? 0 : FX.dark; FX.lights = damp(FX.lights || 0, screenNow === 'play' && me && !me.dead && (luckHurts('dark', me) || (FX.outU || 0) > T) ? 1 : 0, 5, dt); u.uLo.value = FX.lights < .01 ? 0 : FX.lights; const ln = FX.lens; if (ln && ln.u > T) { wp.copy(ln.p).project(camera); const d = camera.position.distanceTo(ln.p); u.uLens.value.set(wp.x * .5 + .5, wp.y * .5 + .5, ln.r / d, wp.z < 1 && d > 1 ? ln.k : 0); } else u.uLens.value.w = 0;
  for (let i = FX.waves.length - 1; i >= 0; i--) { FX.waves[i].t += dt / FX.waves[i].d; if (FX.waves[i].t >= 1) FX.waves.splice(i, 1); } for (let i = 0; i < 3; i++) { const w = FX.waves[i], v = u.uW.value[i]; if (!w) { v.w = 0; continue; } wp.copy(w.p).project(camera); if (wp.z > 1) { v.w = 0; continue; } const d = camera.position.distanceTo(w.p); v.set(wp.x * .5 + .5, wp.y * .5 + .5, w.t * 5 * w.s / Math.max(3, d), (1 - w.t) * Math.min(1.500, w.s)); }
  u.uSun.value.z *= 1 - LOAD.k; const every = INTRO.on ? 6 : CUT.on ? 3 : LOAD.k > .5 ? 3 : LOAD.k > .1 || Q < 3 ? 2 : 1, sh = renderer.shadowMap; sh.autoUpdate = false; const now = performance.now();
  if (++LOAD.n - LOAD.shAt >= every && (Q > 2 || now - LOAD.shT > REDRAW) || !sun.shadow.map) { sh.needsUpdate = true; LOAD.shAt = LOAD.n; LOAD.shT = now; }   // between updates a shadow is a frame or two old, which nobody sees
  stepGate(); stepLighting(dt); LIT.uMirOn.value = 0; stepBounce(dt); stepStill(dt); stepFar(); stepTouch(dt); drawDoors(dt); drawMirror(dt); if (airPass) airPass.blurry.ready(dt); composer.render(dt); if (airPass) airPass.blurry.done(); keepShaders();
}

// ============================================================ LOOP
function tick(dt) {
  T += dt; stepMoving(dt); if (MS) { stepTiles(dt);
    if (!isHost()) phLeft = Math.max(0, phLeft - dt); if (NET.mode !== 'solo' && !isHost()) { const c = myCard(); c[3] = wishTeam; c[6] = wishN; if (swapPending()) { c[1] = SWAP.want; c[7] = MS.n + 1; } if (MS.ph === 'draft') tellDraft(c); netSet('m', c); }
    if (isHost()) { const s = MS.n; hostTick(dt); if (s !== MS.n) enterPhase(); if (screenNow === 'lobby' && T > (tick.l || 0)) { tick.l = T + .5; const j = JSON.stringify(MS.ps); if (j !== tick.j) { tick.j = j; drawLobby(); } } if (MS.ph !== 'shop') for (const e of ents.values()) if (e.dummy) { if (!e.dead && !e.dream) dummyStep(e, dt); } else if (e.bot && !e.dead) { if (sparWaits(e)) stepMove(e, 0, 0, false, dt); else botStep(e, dt); } }
    if (!introPhase()) INTRO.key = ''; warmUp();
    if (REPLAY.on) stepReplay(dt);
    stepMe(dt); stepUnits(dt); record(); stepShots(dt); stepZones(dt); for (const f of EACH_FRAME) f(dt); stepLines(); stepModes(dt); publish(); if (MS.ph === 'count') { const n = Math.ceil(phLeft); if (n !== tick.c) { tick.c = n; if (n <= 3 && n > 0) { ui.banner(String(n), 'Get ready', .9); sfx('tick'); } } } if (screenNow === 'shop' && !isMode('range')) { setT('shopS', 'Next round in ' + mmss(phLeft)); drawReady(); }
  } netFlush(dt);
  stepRing(dt);
  stepPick(dt); const act = stepCut(dt);
  if (PV.m) PV.m.update(dt, _a.set(0, 0, 0), screenNow === 'ward' ? .35 + Math.sin(T * .5) * .9 : FACE, 0, true, act || {});
  stepMenuHands(dt);
  stepStage(dt);
  stepDraft();
  stepPodium(dt);
}
let lastT = 0, netLast = performance.now();
function loop(t) { requestAnimationFrame(loop); if (window.__stop) return; const raw = (t - lastT) / 1000; lastT = t; const dt = clamp(raw, .001, .05); netLast = performance.now(); if (raw < 1) autoScale(raw); feelLoad(raw); const t1 = performance.now(); step(dt); perf.cpu += (performance.now() - t1) / 1000; }
function step(dt) { dt *= REPLAY.rate; stepHold(); if (GATEHOLD.on && NET.mode === 'solo') { warmUp(); if (++GATEHOLD.n % 12) { stepGate(); return; } } else tick(dt);   // behind the bar the picture is drawn only now and then, to find out what else it needs
  stepKillCam(dt); stepRoom(); HAVEN.thru = !(me && me.sanc); PASS.view = me ? me.team : -1; stepCamera(dt); stepRoom(); PASS.view = -1; HAVEN.thru = false; stepWorld(dt); stepLive(dt); const hush = T < FX.stopU ? .1 : 1; stepDebris(dt * hush); stepDecals(dt); stepLights(dt); stepParticles(dt * CUT.pace * hush); if (screenNow === 'play') { drawHud(dt); drawCapture(); } drawFullBack(); hideLive(); drawFrame(dt); showLive(); }
addEventListener('pagehide', e => { if (!e.persisted) netStop(); });
// keep the match in step while this tab is in the background
setInterval(() => { const n = performance.now(); if (NET.mode === 'p2p' && MS && isHost()) for (const p of [...NET.peers.values()]) if (n - p.at > 25000) { NET.conns.get(p.id) && NET.conns.get(p.id).close(); dropPeer(p.id); }
  if (NET.mode !== 'solo' && MS && n - netLast > 200) { let g = Math.min(1, (n - netLast) / 1000); netLast = n; while (g > 0) { tick(Math.min(.05, g)); g -= .05; } } }, 100);

// the pictures of the classes and arenas, brought in once the title screen is up, so the screens that show them open complete
function fetchPictures() {
  for (const src of [...Object.values(PORTRAIT), ...Object.values(MAP_PIC)]) new Image().src = src;
}
const BOOTED = [];   // when each part of the loading began
async function boot() {
  const say = async (p, m) => { BOOTED.push([m, Math.round(performance.now()), renderer ? renderer.info.programs.length : 0]); $('bar').firstChild.style.width = p + '%'; $('loadmsg').textContent = m; await new Promise(r => setTimeout(r, 30)); };
  try { renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: false, powerPreference: 'high-performance', stencil: false }); } catch (e) { $('loadmsg').textContent = 'This browser cannot draw 3D graphics (WebGL is off or unsupported). Try a current Chrome, Edge, Firefox or Safari.'; return; }
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping; renderer.info.autoReset = true; checkDevice(renderer.getContext()); gaugeDriver(); watchHalves(); gateDraws(); scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, .1, 900);
  $('gl').addEventListener('webglcontextlost', e => { e.preventDefault(); LOADTALLY.off = true; show('load'); $('loadmsg').textContent = 'The graphics were interrupted. Reload the page to continue.'; });
  await say(15, 'Quarrying stone and weaving robes'); await loadTextures(renderer); await loadGiant(); await loadPuppets(); await loadTwins(); readyCaustics(); readyBounce(); LIT.uMir.value = noMirror(); initGeo(); await say(35, 'Lighting the braziers'); initLights(); initParticles(); initDecals(); initDebris();
  await say(50, 'Raising the arena'); buildMap(save.lastMap && MAPS[save.lastMap] ? save.lastMap : 'coliseum'); await say(75, 'Rehearsing the spells'); buildComposer(); screenNow = 'home'; setPreview(); stepCamera(.016); await warm(p => { $('bar').firstChild.style.width = 75 + 20 * p + '%'; }); await say(95, 'Opening the gates'); step(.016); await new Promise(r => setTimeout(r, 30)); G_BOOTED.on = true; show('load', false); setScreen('home'); drawSlowNote(); fetchPictures(); requestAnimationFrame(t => { lastT = t; loop(t); });
}
// draw one of everything once so nothing hitches the first time it is cast
// asks for the graphics-card code of everything in o: see 94_zgate.js. The driver works on it in the background.
// o is also put in a queue to be drawn once, very small and out of sight, as soon as that is done. That sends over its shapes and textures too
const UNSEEN = [];   // { o, done: what to do once it has been drawn }
function prime(o, done) {
  o.traverse(q => { if (drawable(q)) eachShader(q, m => gateAsk(m, q, GATE.later)); });
  UNSEEN.push({ o, done });
}
let peekRT = null;
function peek(o) {
  if (!peekRT) peekRT = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType });
  const hidden = [], was = [], home = o.parent, sh = renderer.shadowMap, auto = sh.autoUpdate, old = renderer.getRenderTarget();
  if (home !== scene) scene.add(o);
  for (const q of scene.children) if (q !== o && !q.isLight && q.visible) { hidden.push(q); q.visible = false; }
  o.traverse(q => { was.push([q, q.visible, q.frustumCulled]); q.visible = true; q.frustumCulled = false; });
  sh.autoUpdate = false; sh.needsUpdate = true;   // shadows have code of their own, so it throws one as well. The real shadows are drawn again straight after
  renderer.setRenderTarget(peekRT);
  try { renderer.render(scene, camera); } catch (x) { console.warn('peek', x); }
  renderer.setRenderTarget(old);
  sh.autoUpdate = auto; sh.needsUpdate = true;
  for (const [q, v, f] of was) { q.visible = v; q.frustumCulled = f; }
  for (const q of hidden) q.visible = true;
  if (home !== scene) { scene.remove(o); if (home) home.add(o); }
}
// draws the next queued thing if the driver has finished with it
function peekNext() {
  if (!UNSEEN.length) return false;
  const q = UNSEEN[0];
  if (!allReady(q.o)) return false;
  UNSEEN.shift();
  peek(q.o);
  if (q.done) q.done();
  return true;
}
// During the match intro, every spell the players' classes could cast is set up once, out of sight, and taken away again.
// Building a new effect for the graphics card can take a tenth of a second; better there than in the middle of a duel
const REHEARSED = new Set(), REHEARSE = new Set(['piston', 'tripwire', 'bolt', 'cone', 'nova', 'zone', 'meteor', 'ring', 'burst', 'blackhole', 'wave', 'orb', 'ray', 'rain', 'mine', 'curtain', 'aura', 'orbit', 'beam', 'tentacles', 'exsang', 'swing', 'parry', 'colossus', 'pad', 'dome', 'wall', 'cuts', 'avatar', 'swat', 'palm', 'monster', 'gust', 'waffle', 'pot', 'hush', 'amps', 'bassline', 'resonate', 'hydra', 'quilt', 'snip', 'puppets', 'grand', 'shed', 'fissure', 'warp', 'unmake', 'kraken', 'totem', 'arrowrain', 'shush', 'bookcase', 'everyword', 'keg', 'carpet', 'sandbags', 'bigone', 'cheese', 'slit', 'lance', 'manydoors', 'swallow', 'wrongtrain', 'nowhere', 'stroke', 'canvas', 'touchup', 'masterpiece', 'bigdice', 'pickup52', 'roulette', 'cardhouse', 'royalflush', ...FIGHTER_KINDS, 'lullaby', 'lowsweep', 'heavyhand', 'dreadbite', 'tailspike', 'nightwatch', 'devour', 'baddream', 'terrorarm', 'terrorclap', 'terrormaw', 'kickup', 'moonbeam', 'writtenstars', 'tailtoss', 'dreamscape', 'greatblade', 'spears', 'paperwall', 'paperdragon', 'cranestorm', 'locusts', 'tangram', 'dominoes', 'blockdrop', 'quarterturn', 'jigwall', 'grandcube', 'labyrinth', 'crabpot', 'netfence', 'leviathan', 'deeplure', 'jackpot', 'moonshot', 'dropanvil', 'ringanvil', 'forgegate', 'totemwall', 'chisel', 'tremor', 'mendsquare', 'springtile', 'fliptile', 'checkerboard', 'capstone', 'walkway']);
const rehearsable = q => !REHEARSED.has(q) && !SPELLS[q].hue && (REHEARSE.has(SPELLS[q].kind) || !!flavour(CAST_FX, SPELLS[q]));   // a spell with a flourish of its own shows at least that
// All of the getting-ready happens behind the lobby and shop menus, a little at a time, so that neither the intro nor the fight ever waits for it.
// Whatever is left when a match starts in a hurry is finished off at the very start of the countdown
function readyWizards() { for (const e of ents.values()) { const m = e.model; if (!m || m.ready) continue; m.ready = true; if (Q > 0 && !e.dummy) buildFar(m); prime(m.root); m.root.traverse(o => { if (o.isMesh) for (const k of ['map', 'normalMap', 'roughnessMap', 'aoMap', 'emissiveMap']) { const t = o.material[k]; if (t) renderer.initTexture(t); } }); return true; } return false; }
function warmUp() {
  if (!me || document.hidden) return;
  const shop = MS.ph === 'shop' && !SWAP.on, lobby = (SWAP.on || (MS.ph === 'lobby' && ['lobby', 'pick'].includes(screenNow))) && !CUT.on, late = MS.ph === 'count' || MS.ph === 'draft' || isMode('range') || isMode('swap');   // on the range a class can change at any moment, so there it goes on quietly all the time
  if (!shop && !lobby && !late) { warmUp.more = false; return; }
  if (lobby && T < (warmUp.t || 0)) return;
  // nothing holds up the countdown: a few milliseconds a frame, wizards first, since they are the first thing on screen
  const t0 = performance.now(), room = shop ? 14 : 5;
  do {
    if (peekNext()) continue;
    if (UNSEEN.length > 5) { warmUp.more = true; break; }   // let the driver catch up
    if (!(readyWizards() || readyArena() || readyScape() || readyLines() || (lobby && (readyStage() || readyCuts())) || readyWorkshop() || readyModels() || readyBeasts() || rehearse())) { warmUp.more = false; break; }
    warmUp.more = true;
  } while (performance.now() - t0 < room);
  if (lobby) warmUp.t = T + Math.max(.12, (performance.now() - t0) * .012);   // after a slow piece, a longer rest, so the menus stay smooth
}
// what a spell only shows later on: the ground bursting open, the blast at the end
function afterShow(sp, p, t) {
  const g = p.y, mid = v3(t.x, t.y + 1.3, t.z), c = { sp, e: { pos: p, team: 0 } };
  if (sp.kind === 'fissure') { fissureFx(sp.el, v3(p.x, g, p.z), g, 1); fissureFx(sp.el, v3(p.x, g, p.z), g, 2); }
  if (sp.kind === 'burst' && BURST_OUT[sp.el]) BURST_OUT[sp.el](c, t, sp.r, mid);
  fxImpact(sp, mid, 1, true);
}
// what every class has in common: the ring at the end of the staff, arcs, sound rings, thread, words and the mark under a summons
function sharedShow(o, dir, box) {
  runeMap();
  castCircle(o, dir, '#ffffff', 1, .2);
  sweep(o, dir, 1, 0, 1, .2, '#ffffff');
  rayMesh(o, o.clone().addScaledVector(dir, 3), .05, 'holy', .2);
  lightning(o, o.clone().addScaledVector(dir, 3), '#ffffff', .1, .2);
  soundRing(o, dir, 1, '#ffffff', .2);
  haWord({ pos: o }, 'HA!', '#ffffff', '#000000');
  guardRing(o, 1, '#ffffff', .2);
  box.add(new THREE.Mesh(ribbonGeo(4), threadMat('#ffffff')));
  // the signs and the pieces that hits throw off
  for (let i = 0; i < 4; i++) box.add(new THREE.Sprite(noteMat(i)));
  for (const k in MARKS) renderer.initTexture(signMap(k));
  sign(o, 'star', '#ffffff', 1, .1, { warm: 1 });
  for (const k in BIT) bits(o, k, 2, 1, { warm: 1 });
  const foot = { model: { root: new THREE.Group() }, team: 0, r: .5 };
  footMark(foot);
  box.add(foot.model.root);
}
// what a class only shows after its spell has landed, so a rehearsal would miss it
const SHOW = {
  umbra: () => [...Object.keys(UM_SHAPES).map(k => umFig(k, SHADERIM)), umBand(4, SHADERIM), LOOK.umdisc(), LOOK.umdagger(), new THREE.Mesh(doorCard(), doorPaint()), new THREE.Mesh(doorEdge(), doorMark()), inkPool(SHADERIM), makePuppet('wolf', SHADERIM).root, makePuppet('croc', SHADERIM).root, makeShadeBeast(SHADERIM).root, new THREE.Mesh(G.sphL, lkMat('umHalo', () => shellMat('#c3ccf4', 1.5, { plain: 1 })))],
  rift: () => [new THREE.Mesh(tearGeo(), tearMat(0, false)), Object.assign(new THREE.InstancedMesh(G.rock[1], lkMat('rfBit', () => new THREE.MeshStandardMaterial({ color: '#5a5470', roughness: .8 })), 1), { castShadow: false })],
  paper: () => [new THREE.InstancedMesh(scrapGeo(), paperMat('cream'), 1)],
  paint: () => [new THREE.Mesh(pudGeo(), pudMat('red', 3))],
  angler: () => [Object.assign(new THREE.Mesh(pudGeo(), netMat()), { castShadow: true }), makePike().g],
  lamp: () => [new THREE.Mesh(flameGeo(), flameMat()), new THREE.Mesh(flameGeo(), ghostMat()), bigLantern()],
  smith: () => [plateSet(), kitSet(), rivetSet(), bootSet(), new THREE.Mesh(anvilGeo(), ironMat()), new THREE.Mesh(anvilGeo(), hotMat())],
  carver: () => [new THREE.Mesh(webGeo(), webMat()), LOOK.hollowface(), LOOK.cursedmask(), LOOK.cobraspit(), new THREE.Mesh(blankMask(), tongueMat())],
  tea: () => { const S = stormShow(), L = Object.keys(BREWS).map(k => potModel(k, true)); return [S.dome, S.puds, S.drops, ...L, potModel('mendtea', false), new THREE.Mesh(barkGeo(), barkSkin()), new THREE.Sprite(potSign('mendtea'))]; },
  puzzle: () => [...LOOK.pzframe().children, LOOK.pzquery(), LOOK.pztiles(), new THREE.Mesh(knightGeo(), pzPaint(0)), new THREE.Mesh(barGeo(), pzWood()), new THREE.Mesh(picGeo(0), picMat(null, '#ffffff')), new THREE.Sprite(new THREE.SpriteMaterial({ map: symTex(0), transparent: true })), new THREE.InstancedMesh(pzBitGeo(), pzBitMat(), 1)],
  divine: () => { const b = makeBall(0, .1), o = omenRing(1); o.material.opacity = 1; return [b, o, visionShow(), ...glimParts(), new THREE.Mesh(starShape(), starGold()), new THREE.Sprite(sightMat())]; },
  marrow: () => { const L = makePillar(false), D = makePillar(true); L.g.add(new THREE.Mesh(markRing(), lkMat('mmMark' + FRIEND, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(FRIEND).multiplyScalar(1.5), transparent: true, opacity: .9, depthTest: false, depthWrite: false })))); return [L.g, D.g, ...(ECL.o ? [] : [ECL.o = makeEclipse(), ECL.o.userData.dusk]), new THREE.Mesh(ribsGeo(), menderBone()), longArm(1).g, sunOrb(), bigHand(1, 1), Object.assign(new THREE.Mesh(G.sphL, UNSEEN_MAT), { castShadow: true })]; },
  tile: () => [tileLook(3, 3, 2.4, FRIEND, false), tileLook(3, 3, 2.4, ENEMY, true), new THREE.Mesh(bitGeo(), goldTile()), new THREE.Mesh(wedgeGeo(9, 0), tileBeam('#ffffff', .5)), ...PIECES.map(q => matePiece(q.k, FRIEND)), new THREE.InstancedMesh(bitGeo(), glaze(false), 1)],
  swarm: () => [...Object.keys(BUGS).map(k => bugMesh(k, 1, k === 'rat' || k === 'crow')), LOOK.ratball(), LOOK.crowdart(), ...Object.keys(NEST_LOOK).map(k => { const g = new THREE.Group(); NEST_LOOK[k](g); return g; })],
  glass: () => [new THREE.InstancedMesh(looseShard(), looseGlass(), 1), new THREE.Mesh(paneShape(), looseGlass())],
  dream: () => { const L = []; for (const n in PART_LEN) for (let i = 0; i < 2; i++) { const l = new Limb(n); giveLimb(l); L.push(l.o); } for (let i = 0; i < 4; i++) { const o = new THREE.Mesh(tearShape(), tearSkin()); giveTear(o); L.push(o); } return [...L, LOOK.lullclaw(), LOOK.dreadclaw(), LOOK.dreadhand(), new THREE.Mesh(tearShape(), watchEye())]; },
  wolf: () => MOON.o ? [] : [MOON.o = makeMoon(), MOON.o.userData.night]
};
function rehearse() {
  if (!me) return false; const S = new Set([...MS.ps.map(r => r[3]), ...comingUp()]), id = SPELL_IDS.find(q => rehearsable(q) && (S.has(SPELLS[q].el) || SPELLS[q].any)) || (MS.ph === 'lobby' && SPELL_IDS.find(rehearsable)); if (!id) return false; REHEARSED.add(id);
  const sp = SPELLS[id], p = me.pos.clone(), o = v3(p.x, p.y + 1.4, p.z), t = v3(p.x, p.y, p.z - 5), dir = v3(0, 0, -1), e = { id: -1, team: me.team, school: sp.el, pos: p, vel: v3(), yaw: Math.PI, pitch: 0, hp: 100, maxHp: 100, st: {}, cd: {}, buf: [], g: true, dead: false, bot: true, local: false, build: { own: {}, pas: {}, slots: {} }, model: { root: Object.assign(new THREE.Group(), { visible: false }), staff: new THREE.Group(), A: {}, tip: q => q.copy(o), cast() { }, hit() { } } }, lists = [zones, live, guards, domes, curtains, W.temp, W.holes, W.cor, fields, CHARGES], was = lists.map(l => l.length), ns = shots.length, fx = Object.assign({}, FX), box = new THREE.Group();
  const c = { e, sp, rk: 1, pw: 1, own: false }, fl = flavour(CAST_FX, sp);
  DRY.on = true;
  if (fl) try { fl(c, o.clone(), dir.clone(), t.clone()); } catch (x) { console.warn('rehearsal', id, x); }
  if (REHEARSE.has(sp.kind)) try { KIND[sp.kind](c, o, dir, t, seeded(1)); afterShow(sp, p, t); } catch (x) { console.warn('rehearsal', id, x); }
  if (!REHEARSED.has('shared')) { REHEARSED.add('shared'); try { sharedShow(o, dir, box); } catch (x) { console.warn('rehearsal', x); } }
  if (SHOW[sp.el] && !REHEARSED.has('show ' + sp.el)) { REHEARSED.add('show ' + sp.el); for (const q of SHOW[sp.el]()) box.add(q); }
  if (!REHEARSED.has('hold ' + sp.el)) { REHEARSED.add('hold ' + sp.el); for (const q in HOLDS) if (SPELLS[q].el === sp.el) { const h = HOLDS[q](); h.pose(1, 1); box.add(h.o); } }   // what the class holds people with
  for (const L of live.slice(was[1])) box.add(L.o); for (const s of shots.slice(ns)) { box.add(s.m); if (s.tr) box.add(s.tr.o); } prime(box, () => box.traverse(m => { if (m.geometry && m.geometry.own) m.geometry.dispose(); if (m.material && m.material.own) m.material.dispose(); }));
  renderer.initTexture(decalTex(sp.el));
  lists.forEach((l, i) => { l.length = Math.min(l.length, was[i]); }); shots.length = ns; Object.assign(FX, fx); DRY.on = false; return true;
}
// the effects laid over the whole picture that only come on later, such as the smear of a fast turn, built now
function warmPasses() {
  if (!airPass) return;
  airPass.blurry.enabled = true;
  composer.render(.016);
  // the menu room has no use for these two: depth first, and the shadows that are kept. See 46_fast.js
  const spare = new THREE.WebGLRenderTarget(4, 4), old = renderer.getRenderTarget(), sh = renderer.shadowMap, gated = GATE.on;
  renderer.setRenderTarget(composer.renderTarget1);
  const shown = PRE.scene.children.map(o => o.frustumCulled);
  for (const o of PRE.scene.children) o.frustumCulled = false;
  renderer.render(PRE.scene, camera);
  PRE.scene.children.forEach((o, i) => { o.frustumCulled = shown[i]; });
  if (!STILL.quad) makeStill();
  paintFlat(STILL.copy, spare);
  STILL.lay.uniforms.t.value = spare.texture;
  STILL.quad.visible = true;
  GATE.on = false;
  sh.needsUpdate = true;
  renderer.setRenderTarget(composer.renderTarget1);
  renderer.render(scene, camera);
  GATE.on = gated;
  STILL.quad.visible = false;
  STILL.lay.uniforms.t.value = null;
  sh.needsUpdate = true;
  // and what turns a picture of the arena into reflections. See stepProbe in 47_touch.js
  const cube = new THREE.WebGLCubeRenderTarget(PROBE.size, { type: THREE.HalfFloatType }), pm = new THREE.PMREMGenerator(renderer);
  pm.fromCubemap(cube.texture).dispose();
  pm.dispose();
  cube.dispose();
  renderer.setRenderTarget(old);
  spare.dispose();
}
async function warm(say) { if (GATE.stage) await gateTitle(say); const p = PV.pos.clone().add(_a.set(0, .8, -2)); const tmp = []; for (const id of ['fireball', 'iceshard', 'soulbolt', 'boulder', 'spark', 'thornvolley', 'graviton', 'tidebolt', 'blackbolt']) { const m = shotModel(SPELLS[id]); m.position.copy(p); scene.add(m); tmp.push(m); const el = SPELLS[id].el; decal(p, 1, el, .1); } spike(p, .5, 'ice', 0, .2, 0); spike(p, .5, 'earth', 0, .2, 0); shock(p, 1, '#fff', .2); bubble(p, 1, '#fff', .2); groundZone(p, 1, 'fire', .2); runeCircle(p, '#fff', 1, .2); lightning(p, p.clone().add(_b.set(1, 1, 0)), '#fff', .1, .2); rootFx(p, 1); const sk = makeSkeleton('#fff'), tr = makeTreant('#fff'); for (const q of [sk, tr]) { q.root.position.copy(p); scene.add(q.root); } PV.m.shield.visible = PV.m.iceB.visible = true; waterDisc(p, 1, .2); waveMesh(2, 1, .2).o.position.copy(p); makeTentacle('water', p, 1, .2); makeTentacle('void', p, 1, .2); watcherEye(p, .2, .1); blackSphere(p, .2, .2); stepLive(.05); if (GATE.stage) askAll(scene); else { await gateAll(scene, say); drawFrame(.016); warmPasses(); } keepShaders(); PV.m.shield.visible = PV.m.iceB.visible = false; for (const m of tmp) scene.remove(m); sk.dispose(); tr.dispose(); for (const L of live) L.dead = true; stepLive(.01); FX.waves.length = 0; }
window.__ley = { DEVICE, EASE, autoScale, autoLevel, levelFor, gaugeCard, perf, level: () => Q, ECL, COLOSS, makeGiant, bendBone, GATEHOLD, BOOTED, HAVEN, havenAt, drawFrame, markGround, MARKS_ON, ripple, PROBE, TAA, PRE, STILL, PACK, upK, buildFar, stepFar, dyn: () => dyn, TINY, BNC, LIT, MIR, CAUS, air: () => airPass, LIGHTS, flash, LOCK, LUCK, startLuck, clearLuck, RANGE, rangeClass, openRangeShop, closeRangeShop, aim, makeWizard, SKIN, SKIN_KEYS, SETS, parseSkin, randSkin, signPlace, FPV, castSign, SCHOOLS, SPELL_SIGN, WARDS, skinWith, UNSEEN, warmUp, T: () => T, CUTS, STAND, cutPose, PORTRAIT, KIND, HELD, has, helpings, venomOf, endCut, startCut, CUT, setQuality, REC, REPLAY, rehearse, SPARE, LOAD, readyModels, botShop, addPlayer, fillBots, STAT, fields, rotorUnder, inside, rows: () => MS.ps, bestMap, sfx, ui, SFX, TOUCH, get screen() { return screenNow; }, EV, INTRO, introT, introSkip, repreview: setPreview, PV: () => PV, FPV, setView, FLAGS, tags, MAPS, MODES, buildMap, setPh: v => { phLeft = v; }, MU, AU, BAKE, newSound, finish, BIND_DEF, get BIND() { return BIND; }, guards, curtains, SCHOOLS, get MS() { return MS; }, get me() { return me; }, ents, tryCast, minions, shots, zones, NET, CAM, INPUT, W, FX, save, SPELLS, SPELL_IDS, step, tick, castAt, buySpell, setScreen, live, PT, get composer() { return composer; }, get renderer() { return renderer; }, get scene() { return scene; }, camera: () => camera, V3, path, groundAt, H, stepCamera, stepWorld, buildComposer, moverUnder, onSpawn };
Object.assign(window.__ley, { tileLook, bitTile: k => new THREE.Mesh(bitGeo(), k > 1 ? goldTile() : glaze(k === 1)), tileSurface, TILES, SHIFT, LAID, clearField, pushOut, tags, midOf, equip, stopped, carrying, tileSite, tileOver, bareGround, stepLive, inside, tileCol, STORM, CHARGES, POTS, PASS, HILL, setupModes, spawnEnt, enterPhase, FLAGS, isDark, wedgeOf, notchOf, BOT_USE, UNIT, foes, matesOf, giveHeal, hurt, PORTRAIT });
Object.assign(window.__ley, { FALSEDOORS, crocs: () => zones.filter(z => z.croc), shadeOut, umFig, SHADERIM, makePuppet, ROOM, stepRoom, READY, readyCut, readyCuts, peekNext, GATE, TEX, PUDS, DOORS, zones, syncRoster });
Object.assign(window.__ley, { SKYAT, EYES, STORM, MOON, VISION, VISIONS, SIGHTS, GLIM, cameTrue, foresightOf, scrying, undone, LOOMS, LCAM, looming, SPAR, sparStart, sparStop, openSpar, TRIAL, trialToStart, DOORWAYS: () => DOORWAYS, ray, HOLDS, showHold, stillHeld, equip, botHand, isHue, puddle, SWAP, openSwap, drawShop, drawBook, botShop });
Object.assign(window.__ley, { SIEGE, FOES, spawnFoe, isFoe, waveList, siegeFlow, lanesFor, siegeTick });
Object.assign(window.__ley, { TWIN, SCAPE, scapeAt, isDrowsy, PART_LEN, Limb, takeLimb, giveLimb, takeTear, setTear });
boot().catch(e => { console.error(e); LOADTALLY.off = true; $('loadmsg').textContent = 'Something went wrong while loading: ' + e.message; });
