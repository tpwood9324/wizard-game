// ============================================================ LOOKING THROUGH A DOOR
// Each open door shows what is on the other side: a second camera stands behind the far door exactly as you stand in front of this one, and what
// it sees is painted onto the tear. Every player's own machine does this for itself, and only for doors it can see, so it never costs the host
// anything extra. It is also the first thing to go when a machine is struggling: fewer views, then every other frame, then just the swirl
const WIN = { L: [], cam: null, n: 0, budget: 2, hold: 0, force: null };   // L: the pictures. force: a fixed number of views, for testing
const _w0 = new THREE.Matrix4(), _w1 = new THREE.Matrix4(), _w2 = new THREE.Matrix4(), _wf = new THREE.Frustum(), _wp = new THREE.Plane(), _wv = new THREE.Vector4(), _wq = new THREE.Vector4(), _wn = v3(), _ws = new THREE.Sphere(), _wb = new THREE.Vector2(), _wx = v3();
const doorMatrix = (D, out) => out.makeBasis(D.r, D.u, D.n).setPosition(D.p);
function viewTarget(i) {
  const d = renderer.getDrawingBufferSize(_wb), k = Q > 2 ? .7 : .5, w = Math.max(16, Math.round(d.x * k)), h = Math.max(16, Math.round(d.y * k));
  let t = WIN.L[i];
  if (!t) t = WIN.L[i] = { rt: new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: Q > 1 ? 2 : 0 }), of: null };
  if (t.rt.width !== w || t.rt.height !== h) t.rt.setSize(w, h);
  return t;
}
// how many doors can be live right now. It drops at once and comes back slowly, so that a view never flickers
function viewBudget(dt) {
  if (WIN.force !== null) return WIN.force;
  const want = Q === 0 ? 0 : LOAD.k > .7 ? 0 : LOAD.k > .35 || Q === 1 ? 1 : 2;
  if (want < WIN.budget) { WIN.budget = want; WIN.hold = 3; } else if (want > WIN.budget && (WIN.hold -= dt) < 0) { WIN.budget++; WIN.hold = 3; }
  return WIN.budget;
}
// the near side of the far door is where its picture has to begin, or the wall it hangs on would be in the way
function clipAt(cam, D) {
  _wp.setFromNormalAndCoplanarPoint(D.n, _wx.copy(D.p).addScaledVector(D.n, -.02)).applyMatrix4(cam.matrixWorldInverse);
  _wv.set(_wp.normal.x, _wp.normal.y, _wp.normal.z, _wp.constant);
  const e = cam.projectionMatrix.elements;
  _wq.set((Math.sign(_wv.x) + e[8]) / e[0], (Math.sign(_wv.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
  _wv.multiplyScalar(2 / _wv.dot(_wq));
  e[2] = _wv.x; e[6] = _wv.y; e[10] = _wv.z + 1; e[14] = _wv.w;
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
}
function lookThrough(D, M, t) {
  const cam = WIN.cam || (WIN.cam = new THREE.PerspectiveCamera()), sh = renderer.shadowMap, due = sh.needsUpdate, auto = sh.autoUpdate;
  // from this door to the far one, turned about
  doorMatrix(M, _w0).multiply(_w1.makeRotationY(Math.PI)).multiply(doorMatrix(D, _w2).invert()).multiply(camera.matrixWorld);
  _w0.decompose(cam.position, cam.quaternion, cam.scale);
  cam.updateMatrixWorld(true);
  cam.projectionMatrix.copy(camera.projectionMatrix);
  clipAt(cam, M);
  // you can see yourself in there, which in first person takes some undoing
  const mine = me && !me.dead ? me.model : null, was = mine && mine.root.visible, ghost = mine && mine.ghosted, arms = FPV.m && FPV.m.root, armsWere = arms && arms.visible;
  if (mine) { mine.root.visible = true; if (ghost) mine.ghost(false); }
  if (arms) arms.visible = false;
  // a picture cannot be painted while it is being looked at: doors inside the view show the swirl
  const live = DOORS.map(q => q.m.uniforms.live.value);
  for (const q of DOORS) { q.m.uniforms.live.value = 0; q.m.uniforms.map.value = noView(); }
  M.o.visible = M.bits.visible = false;   // the far door itself is what you are looking out of
  const old = renderer.getRenderTarget();
  sh.autoUpdate = false;
  sh.needsUpdate = false;
  renderer.setRenderTarget(t.rt);
  renderer.clear();
  renderer.render(scene, cam);
  renderer.setRenderTarget(old);
  M.o.visible = M.bits.visible = true;
  sh.autoUpdate = auto;
  sh.needsUpdate = due;
  DOORS.forEach((q, i) => { q.m.uniforms.live.value = live[i]; q.m.uniforms.map.value = q.view ? q.view.rt.texture : noView(); });
  if (mine) { mine.root.visible = was; if (ghost) mine.ghost(true); }
  if (arms) arms.visible = armsWere;
  t.vp = (t.vp || new THREE.Matrix4()).multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
}
function drawDoors(dt) {
  if (!DOORS.length) { if (WIN.L.length) { for (const t of WIN.L.splice(0)) t.rt.dispose(); } return; }
  WIN.n++;
  const n = viewBudget(dt), L = [];
  camera.updateMatrixWorld();
  _wf.setFromProjectionMatrix(_w0.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  for (const D of DOORS) {
    const M = mateOf(D), far = D.p.distanceTo(camera.position);
    D.want = 0;
    if (!M || !n || far > 55 || D.on < .15 || _wn.subVectors(camera.position, D.p).dot(D.n) < .03 || !_wf.intersectsSphere(_ws.set(D.p, 1.9))) continue;
    // nearest first, and one that is live already keeps its place unless another is clearly closer
    L.push([far - (D.view ? 2 : 0), D, M]);
  }
  L.sort((a, b) => a[0] - b[0]);
  L.length = Math.min(L.length, n);
  for (const [, D] of L) D.want = 1;
  for (const D of DOORS) if (!D.want && D.view) { D.view.of = null; D.view = null; }
  for (const [far, D, M] of L) {
    let fresh = false;
    if (!D.view) { for (let i = 0; i < n; i++) { const t = viewTarget(i); if (!t.of) { t.of = D; D.view = t; fresh = true; break; } } }
    if (!D.view) continue;
    // a door across the arena is painted every second frame, or every third when things are slow
    const every = far > 26 ? 3 : far > 13 || LOAD.k > .2 ? 2 : 1;
    if (fresh || (WIN.n + D.k) % every === 0) { viewTarget(WIN.L.indexOf(D.view)); lookThrough(D, M, D.view); }
  }
  for (const D of DOORS) {
    const u = D.m.uniforms;
    u.live.value = damp(u.live.value, D.view ? 1 : 0, 9, dt);
    if (D.view) { u.map.value = D.view.rt.texture; u.vp.value.copy(D.view.vp); D.lastVp = 1; } else { u.live.value = 0; u.map.value = noView(); }
  }
}
