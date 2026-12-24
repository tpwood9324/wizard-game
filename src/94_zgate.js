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
const eachMaterial = (o, f) => { if (Array.isArray(o.material)) o.material.forEach(f); else if (o.material) f(o.material); };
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
  o.traverse(q => { if (yes && drawable(q)) eachMaterial(q, m => { if (!gateReady(m, q)) { yes = false; gateAsk(m, q, GATE.later); } }); });
  return yes;
}
function gateDraws() {
  const draw = renderer.renderBufferDirect;
  renderer.renderBufferDirect = (cam, sc, geo, mat, o, group) => {
    // sc is null while shadows are drawn: a thing that is left out throws no shadow either
    const own = sc === scene ? (o.material === mat || Array.isArray(o.material)) : sc === null && !Array.isArray(o.material);
    if (GATE.on && own) {
      const m = sc ? mat : o.material;
      if (!gateReady(m, o)) { gateAsk(m, o, GATE.now); return; }
    }
    draw(cam, sc, geo, mat, o, group);
  };
}
// once a frame: hands the next few to the driver, what is on screen first
function stepGate(ahead = GATE_MOST) {
  const G = GATE, most = G.now.length ? Math.max(ahead, GATE_RUSH) : ahead;
  G.building = G.building.filter(p => !p.isReady());
  if (!(G.now.length + G.later.length) || G.building.length >= most) return;
  const had = renderer.info.programs.length, end = performance.now() + 4, target = renderer.getRenderTarget();
  const busy = () => G.building.length + renderer.info.programs.length - had;
  // compile() only asks this for what is in it, so one call can take from the queue until there is enough
  const list = { traverseVisible() { }, traverse(f) {
    do {
      const q = G.now.shift() || (busy() < ahead ? G.later.shift() : null);
      if (!q) return;
      const k = gateEntry(q.m);
      k.queued &= ~q.s;
      k.asked |= q.s;
      f(q.o);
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
  o.traverse(q => { if (drawable(q)) eachMaterial(q, m => gateAsk(m, q, GATE.later)); });
  const n = GATE.later.length;
  while (GATE.now.length + GATE.later.length + GATE.building.length) {
    stepGate(24);
    say(1 - (GATE.later.length + GATE.building.length) / Math.max(1, n));
    await new Promise(r => setTimeout(r, 8));
  }
}
