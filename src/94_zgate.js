// ============================================================ NOTHING WAITS FOR A SHADER
// A shader takes the graphics driver about a seventh of a second to build, and drawing with one that is not ready stops the whole game until it is.
// So nothing is drawn with it until then: the thing is left out for a moment, and everything else carries on.
// The driver builds several at once, but too many together stop the picture as well, so they are handed over a few at a time.
const GATE = { on: true, known: new WeakMap(), now: [], later: [], building: [] };   // now: something on screen is waiting for it. later: got ready ahead of time
const GATE_MOST = 5;   // how many are being built at once, when it is only getting ready
const GATE_RUSH = clamp((navigator.hardwareConcurrency || 4) - 2, GATE_MOST, 12);   // and when something on screen is waiting
// one material needs a shader for each of these
const gateKind = o => 1 << ((o.isInstancedMesh ? 1 : 0) + (o.instanceColor ? 2 : 0) + (o.isSkinnedMesh ? 4 : 0));
function gateEntry(m) {
  let k = GATE.known.get(m);
  if (!k) GATE.known.set(m, k = { queued: 0, asked: 0, ok: 0 });
  return k;
}
function gateAsk(m, o, list) {
  const k = gateEntry(m), s = gateKind(o);
  if ((k.queued | k.asked | k.ok) & s) return;
  k.queued |= s;
  list.push({ m, s, o: Object.create(o, { material: { value: m } }) });
}
// Shadows are drawn with shaders of their own. Three.js picks one by a few traits of the material that throws the shadow, and would build it on the spot,
// with everything waiting. So a material with the same traits goes through the gate too, and the shadow waits until that is ready
const SHADES = [];
const SHADE_SIDE = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide };
function shadeOf(o, m) {
  if (o.customDepthMaterial) return o.customDepthMaterial;
  const n = m.side * 8 + (m.map ? 1 : 0) + (m.alphaMap ? 2 : 0) + (m.alphaTest > 0 ? 4 : 0);
  if (!SHADES[n]) SHADES[n] = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: SHADE_SIDE[m.side], map: m.map || null, alphaMap: m.alphaMap || null, alphaTest: m.alphaTest });
  return SHADES[n];
}
const eachMaterial = (o, f) => { if (Array.isArray(o.material)) o.material.forEach(f); else if (o.material) f(o.material); };
// every material o is drawn with, its shadow included
const eachShader = (o, f) => { eachMaterial(o, f); if (o.castShadow && o.isMesh) eachMaterial(o, m => f(shadeOf(o, m))); };
const drawable = o => o.isMesh || o.isPoints || o.isLine || o.isSprite;
function gateReady(m, o) {
  const k = gateEntry(m), s = gateKind(o);
  if (k.ok & s) return true;
  if (!(k.asked & s)) return false;
  const all = renderer.properties.get(m).programs;
  if (!all) { k.asked &= ~s; return false; }   // it was thrown away, and is now used again
  for (const p of all.values()) if (!p.isReady()) return false;
  k.ok |= s;
  return true;
}
// is everything in o ready to be drawn?
function allReady(o) {
  let yes = true;
  o.traverse(q => { if (yes && drawable(q)) eachShader(q, m => { if (!gateReady(m, q)) { yes = false; gateAsk(m, q, GATE.later); } }); });
  return yes;
}
// Buttons, buckles and gems on somebody far away cover less than a dot. Each would still cost a whole draw, so they are left out
const TINY = { px: .9, usual: .9, skipped: 0 };
function tiny(cam, o, geo) {
  if (!cam.isPerspectiveCamera || o.isInstancedMesh || !o.isMesh || !geo.boundingSphere || !o.frustumCulled) return false;
  const m = o.matrixWorld.elements, c = cam.matrixWorld.elements, x = m[12] - c[12], y = m[13] - c[13], z = m[14] - c[14], d2 = x * x + y * y + z * z;
  if (d2 < 64) return false;
  const r = (geo.boundingSphere.radius + geo.boundingSphere.center.length()) * o.matrixWorld.getMaxScaleOnAxis(), size = r * cam.projectionMatrix.elements[5] * innerHeight * .5;
  if (size * size > d2 * TINY.px * TINY.px) return false;
  TINY.skipped++;
  return true;
}
function gateDraws() {
  const draw = renderer.renderBufferDirect;
  renderer.renderBufferDirect = (cam, sc, geo, mat, o, group) => {
    // sc is null while shadows are drawn: a thing that is left out throws no shadow either
    const own = sc === scene ? (o.material === mat || Array.isArray(o.material)) : sc === null && !Array.isArray(o.material);
    if (GATE.on && own) {
      const m = sc ? mat : o.material;
      if (!gateReady(m, o)) { gateAsk(m, o, GATE.now); return; }
      if (!sc) {
        const d = shadeOf(o, m);
        if (!gateReady(d, o)) { gateAsk(d, o, GATE.now); return; }
      }
    }
    if (sc === scene && tiny(cam, o, geo)) return;
    draw(cam, sc, geo, mat, o, group);
  };
}
// once a frame: hands the next few to the driver, what is on screen first
function stepGate(ahead = GATE_MOST) {
  const G = GATE, most = G.now.length ? Math.max(ahead, GATE_RUSH) : ahead;
  G.building = G.building.filter(p => !p.isReady());
  if (!(G.now.length + G.later.length) || G.building.length >= most) return;
  const had = renderer.info.programs.length, end = performance.now() + 4, target = renderer.getRenderTarget(), fog = scene.fog;
  const busy = () => G.building.length + renderer.info.programs.length - had;
  // compile() only asks this for what is in it, so one call can take from the queue until there is enough
  const list = { traverseVisible() { }, traverse(f) {
    do {
      const q = G.now.shift() || (busy() < ahead ? G.later.shift() : null);
      if (!q) return;
      const k = gateEntry(q.m);
      k.queued &= ~q.s;
      k.asked |= q.s;
      if (q.m.isMeshDepthMaterial) scene.fog = null;   // shadows are drawn without the fog, and that makes it another shader
      f(q.o);
      scene.fog = fog;
    } while (busy() < most && performance.now() < end);
  } };
  renderer.setRenderTarget(composer.renderTarget1);
  try { renderer.compile(list, camera, scene); } finally { renderer.setRenderTarget(target); }
  G.building.push(...renderer.info.programs.slice(had));
  keepShaders();
}
// everything changes when the number of lights does
function gateReset() { GATE.known = new WeakMap(); GATE.now.length = GATE.later.length = 0; }
// at load, before anything is on screen: as many at once as the driver likes
async function gateAll(o, say) {
  o.traverse(q => { if (drawable(q)) eachShader(q, m => gateAsk(m, q, GATE.later)); });
  const n = GATE.later.length;
  while (GATE.now.length + GATE.later.length + GATE.building.length) {
    stepGate(24);
    say(1 - (GATE.later.length + GATE.building.length) / Math.max(1, n));
    await new Promise(r => setTimeout(r, 8));
  }
}
