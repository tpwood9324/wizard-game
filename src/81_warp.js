// ============================================================ WARPING: how a teleport looks
// A teleport still happens at once: the wizard is at the far end, can be hit there and casts from there.
// Only the picture takes time. The camera and the body it follows fly along the line, so you see how far you went and where you are now.
// Everyone else sees the wizard where they really are, with a streak from where they were.
const WARP_FOV = 16;
const watched = e => e === me || e === CAM.spec || (REPLAY.on && e === REPLAY.star);

// Call it once e.pos is already the far end. from: where they were
// o.path: the points to fly through, for a way back that was not straight. o.dur: seconds. o.turn: how far the view turns on the way. o.ghost: false leaves none behind
function startWarp(e, from, el, o = {}) {
  const pts = o.path || [from.clone(), e.pos.clone()];
  if (e.warp && warpOn(e)) pts[0] = warpPoint(e.warp, from, v3());   // still on the way from the last one: carry on from there
  finishTurn(e);
  const far = [0];
  for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const L = far[far.length - 1], turn = e === me ? o.turn || 0 : 0;
  if (L < .5) { e.warp = null; CAM.yaw += turn; return; }
  const D = o.dur || clamp(.2 + L * .012, .24, .42), w = { pts, far, L, el, t0: T, D, end: e.pos.clone(), turn, turned: 0, landed: false };
  e.warp = w;
  if (e === me) { FX.chroma = Math.max(FX.chroma, .5); sfx('dodge', null, .8, .75); }
  if (o.ghost !== false) warpGhost(pts[0], e.yaw, el);
  if (!o.path) warpStreak(e, pts[0], e.pos, el);
  if (watched(e)) landingRing(e.pos, el, D + .45);
}
const warpOn = e => T - e.warp.t0 < e.warp.D;
// 0 to 1 along the way: eases off the mark and eases to a stop
function warpEase(w) {
  const s = clamp((T - w.t0) / w.D, 0, 1);
  return s * s * (3 - 2 * s);
}
// the point the picture has reached. now: where the wizard really is, since they can already walk on from the far end
function warpPoint(w, now, out) {
  const k = warpEase(w), d = k * w.L;
  let i = 1;
  while (i < w.pts.length - 1 && w.far[i] < d) i++;
  const a = w.far[i - 1], b = w.far[i];
  out.lerpVectors(w.pts[i - 1], w.pts[i], b > a ? clamp((d - a) / (b - a), 0, 1) : 1);
  out.x += (now.x - w.end.x) * k;
  out.y += (now.y - w.end.y) * k;
  out.z += (now.z - w.end.z) * k;
  return out;
}
// where to draw this wizard, and where the camera that follows them should be. Only good until the next call
const _warpA = v3();
function bodyAt(e) {
  if (!e.warp || !warpOn(e) || !watched(e)) return _warpA.copy(e.pos);
  return warpPoint(e.warp, e.pos, _warpA);
}
const warpFov = e => e.warp && warpOn(e) ? Math.sin((T - e.warp.t0) / e.warp.D * Math.PI) * WARP_FOV : 0;
// the body glows in the colour of the spell on the way, and cools down after it lands
function warpTint(e) {
  if (!e.warp || !warpOn(e) || !watched(e)) return;
  e.model.U.uTint.value.set(EL[e.warp.el].c);
  e.model.U.uTA.value = .8;
}
function finishTurn(e) {
  if (e !== me || !e.warp) return;
  CAM.yaw += e.warp.turn - e.warp.turned;
  e.warp.turned = e.warp.turn;
}

// ---- what is left in the air
// a shape of them where they started, to look back at
function warpGhost(p, yaw, el) {
  const { g, m } = ghostBody(p, yaw, .9, null, EL[el].c), L = live[live.length - 1];
  L.f = k => {
    m.uniforms.a.value = 1.1 * (1 - k) * (1 - k);
    g.visible = camera.position.distanceTo(_warpB.set(p.x, p.y + 1.2, p.z)) > 1.4;   // never round the camera itself
  };
}
// the line they took. In first person it runs low, so that you do not look down the inside of it
function warpStreak(e, a, b, el) {
  const own = e === me && fpOn(e), y = own ? .3 : 1, p = v3(a.x, a.y + y, a.z), q = v3(b.x, b.y + y, b.z);
  if (own) q.lerp(p, Math.min(.5, 1.4 / p.distanceTo(q)));   // and stops short of where you land
  rayMesh(p, q, own ? .14 : .22, el, .6);
}
// a mark on the ground at the far end, there from the start, so your eye has somewhere to go
function landingRing(p, el, dur) {
  const g = groundAt(p.x, p.z, p.y + .6);
  if (g < p.y - 2.5) return;
  runeCircle(v3(p.x, g, p.z), EL[el].c, 1.2, dur);
}
const _warpB = v3(), _warpD = v3(), _warpR = v3(), _warpU = v3();
// streaks rushing past the camera
function warpRush(w, at, dt) {
  const k = warpEase(w), i = Math.min(w.pts.length - 1, 1 + Math.floor(k * (w.pts.length - 1))), l = EL[w.el];
  _warpD.subVectors(w.pts[i], w.pts[i - 1]);
  if (_warpD.lengthSq() < 1e-6) return;
  _warpD.normalize();
  _warpR.crossVectors(_warpD, Math.abs(_warpD.y) > .9 ? _warpU.set(1, 0, 0) : _warpU.set(0, 1, 0)).normalize();
  _warpU.crossVectors(_warpR, _warpD);
  for (let n = Math.ceil(dt * (Q ? 260 : 120)); n > 0; n--) {
    const a = rnd(6.283), r = rnd(1.1, 2.6), f = rnd(1, 6), x = Math.cos(a) * r, y = Math.sin(a) * r;
    P(at.x + _warpD.x * f + _warpR.x * x + _warpU.x * y, at.y + 1.4 + _warpD.y * f + _warpR.y * x + _warpU.y * y, at.z + _warpD.z * f + _warpR.z * x + _warpU.z * y, -_warpD.x * 9, -_warpD.y * 9, -_warpD.z * 9, rnd(.15, .3), .035, .01, 1, n % 3 ? l.l : l.l2, .8, { hdr: 2.5, str: .12 });
  }
}
function stepWarps(dt) {
  for (const e of ents.values()) {
    const w = e.warp;
    if (!w) continue;
    if (e.dead) { e.warp = null; continue; }
    if (warpOn(e)) {
      if (w.turn) { const a = w.turn * warpEase(w); CAM.yaw += a - w.turned; w.turned = a; }
      if (watched(e)) warpRush(w, bodyAt(e), dt);
      continue;
    }
    finishTurn(e);
    if (watched(e)) shock(e.pos, 1.8, EL[w.el].c, .35);
    e.warp = null;
  }
}
