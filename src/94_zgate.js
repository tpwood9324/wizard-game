// ============================================================ NOTHING WAITS FOR A SHADER
// A shader takes the graphics driver about a seventh of a second to build, and drawing with one that is not ready stops the whole game until it is.
// So nothing is drawn with it until then: the thing is left out for a moment, and everything else carries on.
// The driver builds several at once, but too many together stop the picture as well, so they are handed over a few at a time.
const GATE = { on: true, known: new WeakMap(), now: [], later: [], building: [], stage: 0, clock: 0, born: new WeakMap(), rested: new WeakMap(), leaks: [], cold: 0, slack: 1.1 };   // now: something on screen is waiting for it. later: got ready ahead of time
const GATE_MOST = 5;   // how many are being built at once, when it is only getting ready
const GATE_RUSH = clamp((navigator.hardwareConcurrency || 4) - 2, GATE_MOST, 12);   // and when something on screen is waiting
// On some Windows computers Chrome takes a fixed quarter of a second over every new shader, one after another, and says one is ready before that has happened.
// Drawing with it in that time stops the game for seconds. There, a shader is left to settle for as long as its place in that line needs.
// GATE.stage: how long that is for one shader, in ms. 0 where there is no such wait
function gaugeDriver() {
  const each = timeShader() / 2;
  GATE.each = each;
  GATE.stage = each > 50 || /[?&]cold\b/.test(location.search) ? clamp(each, 256, 290) : 0;
  checkSlow(each * 2);   // see 94_zslow.js
}
// builds one very small shader that no browser has kept from before, and says how many ms it took
function timeShader() {
  const gl = renderer.getContext(), n = Math.random().toFixed(7), t0 = performance.now(), p = gl.createProgram(), made = [];
  for (const [type, src] of [[gl.VERTEX_SHADER, `void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.${n.slice(2)}-1.,0.,1.);}`], [gl.FRAGMENT_SHADER, `precision highp float;out vec4 c;void main(){c=vec4(gl_FragCoord.x+${n});}`]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, '#version 300 es\n' + src);
    gl.compileShader(s);
    gl.attachShader(p, s);
    made.push(s);
  }
  gl.linkProgram(p);
  gl.getProgramParameter(p, gl.LINK_STATUS);
  const took = performance.now() - t0;
  gl.deleteProgram(p);
  for (const s of made) gl.deleteShader(s);
  return took;
}
// what a program costs there: each half that has not been seen before takes its turn, and the ones that work out stone and reflections are three times as long
const HALF = { cost: new WeakMap(), seen: new Set() };
function watchHalves() {
  const gl = renderer.getContext(), its = Object.getPrototypeOf(gl);
  gl.shaderSource = (s, text) => {
    HALF.cost.set(s, HALF.seen.has(text) ? 0 : text.includes('uniform vec4 uProbe') ? 3 : 1);
    HALF.seen.add(text);
    its.shaderSource.call(gl, s, text);   // looked up each time, since ?cold changes it later
  };
}
const turnOf = p => GATE.stage * GATE.slack * ((HALF.cost.get(p.vertexShader) ?? 1) + (HALF.cost.get(p.fragmentShader) ?? 1));
function settled(p) {
  if (!p.isReady()) return false;
  if (!GATE.stage || !GATE.born.has(p)) return true;
  const now = performance.now();
  if (!GATE.rested.has(p)) {
    if (now - GATE.born.get(p) < 120) GATE.rested.set(p, 0);   // it was kept from an earlier visit
    else { GATE.clock = Math.max(GATE.clock, now) + turnOf(p); GATE.rested.set(p, GATE.clock + 80); GATE.cold++; }
  }
  return now >= GATE.rested.get(p);
}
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
  for (const p of all.values()) if (!settled(p)) return false;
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
const TINY = { px: .9, skipped: 0 };
function tiny(cam, o, geo) {
  if (!cam.isPerspectiveCamera || o.isInstancedMesh || !o.isMesh || !geo.boundingSphere || !o.frustumCulled) return false;
  const m = o.matrixWorld.elements, c = cam.matrixWorld.elements, x = m[12] - c[12], y = m[13] - c[13], z = m[14] - c[14], d2 = x * x + y * y + z * z;
  if (d2 < 64) return false;
  const r = (geo.boundingSphere.radius + geo.boundingSphere.center.length()) * o.matrixWorld.getMaxScaleOnAxis(), size = r * cam.projectionMatrix.elements[5] * innerHeight * .5;
  if (size * size > d2 * TINY.px * TINY.px) return false;
  TINY.skipped++;
  return true;
}
const G_BOOTED = { on: false };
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
    const had = renderer.info.programs.length;
    draw(cam, sc, geo, mat, o, group);
    if (renderer.info.programs.length > had && G_BOOTED.on) GATE.leaks.push([mat.type, mat.name || o.name || geo.type, (mat.fragmentShader || '').replace(/\s+/g, ' ').slice(0, 90), sc === scene ? 'scene' : sc ? 'pass' : 'shadow']);   // one that was built on the spot, which should never happen in play
  };
}
// once a frame: hands the next few to the driver, what is on screen first
function stepGate(ahead = GATE_MOST) {
  const G = GATE, slow = G.stage > 0 && ahead <= GATE_MOST && !GATEHOLD.on, most = slow ? (G.now.length ? (G_BOOTED.on ? 6 : 12) : 2) : G.now.length ? Math.max(ahead, GATE_RUSH) : ahead;   // where they are built one by one, what is on screen should not stand in a long line
  if (slow && ahead) ahead = 2;
  G.building = G.building.filter(p => !settled(p));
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
  for (const p of renderer.info.programs.slice(had)) { G.born.set(p, performance.now()); G.building.push(p); }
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

// ---- where shaders are slow to settle, the title screen comes up with only what it shows, and the rest is built behind the menus.
// Whatever is still left when somebody goes in to play is finished behind a bar, so that nothing ever stops the game itself
async function gateTitle(say) {
  let quiet = 0, most = 1;
  while (quiet < 2) {
    drawFrame(.016);   // seldom: whatever is drawn meanwhile only gets in the driver's way
    const left = GATE.now.length + GATE.building.length;
    most = Math.max(most, left);
    quiet = left ? 0 : quiet + 1;
    say(1 - left / most);
    for (let i = 0; i < 30; i++) { stepGate(0); await new Promise(r => setTimeout(r, 8)); if (!left && i > 4) break; }
  }
}
const GATEHOLD = { on: false, passes: false, t0: 0, most: 1, calm: 0, n: 0 };
const holdMost = () => NET.mode === 'solo' ? 150 : 40;   // seconds. Other players do not wait for this one
function askAll(o) { o.traverse(q => { if (drawable(q)) eachShader(q, m => gateAsk(m, q, GATE.later)); }); }
function startHold() {
  if (!GATE.stage || GATEHOLD.on) return;
  if (GATE.cold < 5) {   // everything was kept from an earlier visit
    if (!GATEHOLD.passes) { GATEHOLD.passes = true; warmPasses(); }
    return;
  }
  GATEHOLD.on = true;
  GATEHOLD.t0 = performance.now();
  GATEHOLD.most = 1;
  GATEHOLD.calm = GATEHOLD.n = 0;
  warmUp.more = true;
  askAll(scene);
}
function stepHold() {
  if (!GATEHOLD.on) return;
  if (screenNow !== 'play') { endHold(); return; }
  const G = GATE, secs = (performance.now() - GATEHOLD.t0) / 1000;
  G.now.push(...G.later.splice(0));
  const left = G.now.length + G.building.length + UNSEEN.length + (warmUp.more ? 4 : 0);
  GATEHOLD.most = Math.max(GATEHOLD.most, left);
  GATEHOLD.calm = left ? 0 : GATEHOLD.calm + 1;
  if (secs > .3) {
    show('load', true);
    $('loadmsg').textContent = 'Getting the arena ready';
    $('bar').firstChild.style.width = Math.max(4, 100 * (1 - left / GATEHOLD.most)) + '%';
  }
  if (GATEHOLD.calm > 24 || secs > holdMost()) endHold();
}
function endHold() {
  if (!GATEHOLD.passes) { GATEHOLD.passes = true; warmPasses(); }
  // everything once, wherever it is, and wait until the graphics card has really done it
  const culled = [];
  scene.traverse(o => { if (o.frustumCulled && drawable(o)) { culled.push(o); o.frustumCulled = false; } });
  drawFrame(.016);
  for (const o of culled) o.frustumCulled = true;
  renderer.getContext().getError();
  GATEHOLD.on = false;
  show('load', false);
  if (screenNow === 'play') tryLock();
}

// ---- why the wait is so long, on both loading bars. The first number is real. The others are only there for fun, and grow along with it
const LOADTALLY = { on: false, off: false, t0: 0, rows: null };
const LOAD_JOKES = [
  ['Spells cast', (n, s) => n * 7 + s * 3],
  ['Potions brewed', (n, s) => n * 2 + Math.floor(s / 2)],
  ['Hats straightened', (n, s) => n + Math.floor(s / 3)],
  ['Staffs polished', (n, s) => Math.floor(n / 2) + Math.floor(s / 4)],
  ['Eyebrows singed', (n, s) => Math.floor(n / 6) + Math.floor(s / 7)],
  ['Apprentices misplaced', (n, s) => Math.floor(n / 15) + Math.floor(s / 13)]
];
const LOAD_QUIPS = ['Teaching the fireballs to come back', 'Asking the kraken to wait its turn', 'Untangling the lightning', 'Checking the potions for apprentices', 'Convincing the skeletons to stand up straight', 'Sweeping up after the meteor', 'Reading the small print on the scrolls', 'Feeding the piranhas'];
function tellLoad() {
  const L = LOADTALLY, wait = !L.off && GATE.stage > 0 && GATE.cold >= 5 && !$('load').classList.contains('hide');
  if (wait !== L.on) {
    L.on = wait;
    show('loadwhy', wait);
    if (wait && !L.t0) L.t0 = performance.now();
  }
  if (!wait) return;
  if (!L.rows) {
    L.rows = ['Shaders built', ...LOAD_JOKES.map(j => j[0])].map((name, i) => {
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = name;
      if (!i) dt.className = dd.className = 'real';
      $('loadtally').append(dt, dd);
      return dd;
    });
  }
  const built = renderer.info.programs.length - GATE.building.length, secs = Math.floor((performance.now() - L.t0) / 1000);
  L.rows[0].textContent = built;
  LOAD_JOKES.forEach((j, i) => { L.rows[i + 1].textContent = j[1](built, secs).toLocaleString(); });
  $('loadquip').textContent = LOAD_QUIPS[Math.floor(secs / 4) % LOAD_QUIPS.length];
}
setInterval(tellLoad, 200);
