// ============================================================ WHAT THIS DEVICE CAN DO
// "Automatic" graphics start at the level the graphics card can carry, instead of at High for everybody, and remember what playing has taught them.
// All of it is kept in save.device:
//   gpu: the card's name. score: its speed, in billions of sums a second. runs: how often it was measured
//   top: the highest level that has not turned out too slow. dyn: the resolution fights ran well at. ease: how much work the processor is spared, 0 to 3
//   at: when something was last found too slow. After two weeks that is forgotten, since it may have been another program's doing
const FRESH = { gpu: '', score: 0, runs: 0, top: 2, dyn: 1, ease: 0, at: 0 };
const DEVICE = Object.assign({}, FRESH, save.device);
const DEVICE_FORGET = 14 * 24 * 3600 * 1000;
function keepDevice() { save.device = Object.assign({}, DEVICE); persist(); }
function gpuName(gl) {
  const x = gl.getExtension('WEBGL_debug_renderer_info');
  return String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
}
// Times the card on nothing but sums, for about a tenth of a second. The best go counts: a card at rest needs a moment to get up to speed
function gaugeCard() {
  const can = document.createElement('canvas'), size = 512, loops = 256;
  can.width = can.height = size;
  const gl = can.getContext('webgl2', { powerPreference: 'high-performance', antialias: false, depth: false });
  if (!gl) return null;
  const p = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, 'void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}'],
    [gl.FRAGMENT_SHADER, `precision highp float;uniform vec4 u;out vec4 c;void main(){vec4 v=gl_FragCoord.xyxy*.001;for(int i=0;i<${loops};i++)v=v*u.x+v.yzwx*u.y+u.z;c=v*.0001;}`]
  ]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, '#version 300 es\n' + src);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  gl.useProgram(p);
  gl.uniform4f(gl.getUniformLocation(p, 'u'), .5, .3, .1, 0);
  gl.viewport(0, 0, size, size);
  gl.enable(gl.BLEND);   // or some cards would skip all layers but the last
  gl.blendFunc(gl.ONE, gl.ONE);
  const dot = new Uint8Array(4), sums = size * size * loops * 16;
  const go = n => {
    const t = performance.now();
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, n);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot);   // waits until it is really done
    return performance.now() - t;
  };
  go(1);   // the first one also builds the shader
  const t0 = performance.now();
  let n = 1, best = 0;
  while (performance.now() - t0 < 100) {
    const ms = go(n);
    if (ms >= 5) best = Math.max(best, n * sums / ms / 1e6);
    if (ms < 10) n *= 2;
  }
  const gpu = gpuName(gl), ok = !gl.isContextLost() && best > 0, lose = gl.getExtension('WEBGL_lose_context');
  if (lose) lose.loseContext();
  return ok ? { gpu, score: Math.round(best) } : null;
}
// more dots on the screen need a faster card
function levelFor(score) {
  const dots = screen.width * screen.height * Math.min(devicePixelRatio || 1, 1.5) ** 2 / (1920 * 1080);
  const s = score / Math.max(1, dots) ** .7;
  if (s < 900) return 0;    // most graphics built into older processors
  if (s < 2800) return 1;   // newer built-in graphics, and small cards
  return 2;
}
function autoLevel() {
  const best = IS_TOUCH ? 1 : 2;
  return Math.min(best, DEVICE.top, DEVICE.score ? levelFor(DEVICE.score) : best);
}
function measureDevice() {
  let r = null;
  try { r = gaugeCard(); } catch (e) { console.info('The graphics card could not be measured: ' + e.message); }
  DEVICE.runs++;
  if (r) {
    if (DEVICE.gpu && r.gpu !== DEVICE.gpu) Object.assign(DEVICE, FRESH, { runs: 1 });
    DEVICE.gpu = r.gpu;
    DEVICE.score = Math.max(DEVICE.score, r.score);
  }
  keepDevice();
}
// picking Automatic in the settings starts over
function forgetDevice() { Object.assign(DEVICE, FRESH); measureDevice(); }
// another card than last time: what was learned about the old one means nothing
function checkDevice(gl) {
  const gpu = gpuName(gl);
  if (!DEVICE.gpu || gpu === DEVICE.gpu) return;
  Object.assign(DEVICE, FRESH);
  keepDevice();
}
if (DEVICE.at && Date.now() - DEVICE.at > DEVICE_FORGET) Object.assign(DEVICE, { top: 2, dyn: 1, ease: 0, at: 0 });
if (save.q === 'auto' && DEVICE.runs < 3) measureDevice();   // three visits, in case the first was at a busy moment

let Q = save.q === 'auto' ? autoLevel() : +save.q;

// ---- sparing the processor. Every separate thing drawn costs it time, whatever the resolution, so there are fewer of them, step by step
const EASE = {
  load: [0, .35, .5, .6],     // LOAD.k never drops below this: fewer sparks, shadows and mirrors drawn less often (see 40_fx.js)
  far: [30, 22, 16, 12],      // how far away wizards turn into their simple selves
  tiny: [.9, 1.5, 2.2, 3]     // parts smaller than this many dots are left out
};
const easeNow = () => save.q === 'auto' ? DEVICE.ease : 0;
