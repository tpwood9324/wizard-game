// ============================================================ PLAYTEST TRACING (temporary)
// Writes what the game was doing to files in a folder the host picks, so that bugs and lag can be traced afterwards.
// To take it out: delete this file and tools/trace-report.mjs, cut the README section, and run build.sh. Nothing else refers to it.
//
// Costs nothing while it is off: the timers below are only put around the game's functions once tracing starts.
// While it is on, a frame only adds to numbers that already exist. Text is made once a second, and saving happens in the background.
// Guests send their own timings to the host once the host asks for them, so the host's folder holds everybody's.
const TR = {
  on: false, leaks: 0, relay: 0, dir: null, file: '', size: 0, part: 0, stamp: '', lines: [], busy: false, lastSave: 0, failed: '',
  names: [], self: new Float64Array(1000), calls: new Uint16Array(1000), sum: new Float64Array(1000), top: new Float64Array(1000), stack: new Float64Array(500), depth: 0,
  frames: new Float64Array(600), nf: 0, spikes: 0, hushed: 0, median: 16, start: 0, last: null, secAt: 0, own: 0, cost: 0, costSum: 0,
  recent: [], counts: {}, errs: new Map(), errLines: 0, gaps: new Map(), rtt: new Map(), pingAt: 0, helloAt: 0, bytes: 0, gpu: 0, gpuMax: 0, q: null, gl: null, ext: null, watch: null, info: { p: 0, g: 0, t: 0 }, outbox: [], sentAt: 0, sent: 0, inbox: new Map(), wasHidden: false
};
const TR_PART = 400000, TR_KEEP = 6000;   // bytes in one file, and lines held while there is nowhere to save them
const trRound = (x, n = 10) => Math.round(x * n) / n;
const trTime = () => trRound(performance.now() / 1000, 100);

// ?cold at the end of the address: every shader is made a little different, so that nothing the browser kept from earlier visits is used
// It also plays the part of a slow driver: see gaugeDriver in 94_zgate.js
if (/[?&]cold\b/.test(location.search)) {
  const P = WebGL2RenderingContext.prototype, was = P.shaderSource, n = (Math.random() * 9 + 1).toFixed(6);
  P.shaderSource = function (s, src) {
    const end = src.lastIndexOf('}'), out = src.match(/out\s+(?:highp\s+|mediump\s+)?vec4\s+(\w+)\s*;/), vert = this.getShaderParameter(s, this.SHADER_TYPE) === this.VERTEX_SHADER;
    if (end > 0 && (vert || out)) src = src.slice(0, end) + (vert ? 'gl_Position.x+=gl_Position.w*' + n + 'e-9;' : out[1] + '.r+=' + n + 'e-9;') + src.slice(end);
    return was.call(this, s, src);
  };
}

// ---- putting timers around the game's functions. Each one counts only its own time, not that of a timed function inside it
function trTimed(name, fn) {
  const i = TR.names.push(name) - 1;
  return function (a, b, c, d, e, f) {
    if (!TR.on) return fn.call(this, a, b, c, d, e, f);
    const k = ++TR.depth;
    TR.stack[k] = 0;
    const t = performance.now();
    try {
      return fn.call(this, a, b, c, d, e, f);
    } finally {
      const ms = performance.now() - t;
      TR.self[i] += ms - TR.stack[k];
      TR.calls[i]++;
      TR.depth = k - 1;
      TR.stack[k - 1] += ms;
    }
  };
}
let trHooked = false;
function trHook() {
  if (trHooked) return;
  trHooked = true;
  hostTick = trTimed('hostTick', hostTick);
  hazardTick = trTimed('hazardTick', hazardTick);
  botStep = trTimed('botStep', botStep);
  path = trTimed('path', path);
  stepMoving = trTimed('stepMoving', stepMoving);
  stepReplay = trTimed('stepReplay', stepReplay);
  stepMe = trTimed('stepMe', stepMe);
  stepUnits = trTimed('stepUnits', stepUnits);
  record = trTimed('record', record);
  stepShots = trTimed('stepShots', stepShots);
  stepZones = trTimed('stepZones', stepZones);
  stepLines = trTimed('stepLines', stepLines);
  stepModes = trTimed('stepModes', stepModes);
  publish = trTimed('publish', publish);
  netFlush = trTimed('netFlush', netFlush);
  peerData = trTimed('peerData', peerData);
  stepStage = trTimed('stepStage', stepStage);
  stepPick = trTimed('stepPick', stepPick);
  stepCut = trTimed('stepCut', stepCut);
  stepCamera = trTimed('stepCamera', stepCamera);
  stepWorld = trTimed('stepWorld', stepWorld);
  stepLive = trTimed('stepLive', stepLive);
  stepDebris = trTimed('stepDebris', stepDebris);
  stepDecals = trTimed('stepDecals', stepDecals);
  stepLights = trTimed('stepLights', stepLights);
  stepParticles = trTimed('stepParticles', stepParticles);
  drawHud = trTimed('drawHud', drawHud);
  drawDoors = trTimed('drawDoors', drawDoors);
  drawFrame = trTimed('drawFrame', trGpu(drawFrame));
  warmUp = trTimed('warmUp', warmUp);
  prime = trTimed('prime', prime);
  peek = trTimed('peek', peek);
  rehearse = trTimed('rehearse', rehearse);
  makeWizard = trTimed('makeWizard', makeWizard);
  enterPhase = trTimed('enterPhase', trPhase(enterPhase));
  drawShop = trTimed('drawShop', drawShop);
  drawLobby = trTimed('drawLobby', drawLobby);
  botShop = trTimed('botShop', botShop);
  clearField = trTimed('clearField', clearField);
  resize = trTimed('resize', resize);
  buildComposer = trTimed('buildComposer', buildComposer);
  buildMap = trTimed('buildMap', trNoted('map', buildMap));
  setQuality = trTimed('setQuality', trNoted('quality', setQuality));
  setScreen = trNoted('screen', setScreen);
  // the frame-by-frame work of single classes: rift, painter and cardsharp so far, in the order they were added
  EACH_FRAME.forEach((f, i) => { EACH_FRAME[i] = trTimed('eachFrame' + i, f); });
  for (const k of Object.keys(EV)) EV[k] = trTimed('ev.' + k, EV[k]);
  for (const k of Object.keys(KIND)) KIND[k] = trTimed('spell.' + k, KIND[k]);
  const inner = loop, note = logEvent, state = peerData, send = p2pSend;
  loop = t => { if (TR.on) trFrame(t); inner(t); };
  logEvent = (t, d) => { if (TR.on) trEvent(t, d); note(t, d); };
  peerData = (id, d) => { if (TR.on) trHeard(id); state(id, d); };
}
function trNoted(what, fn) {
  return (a, b) => { if (TR.on) trWrite({ k: what, to: a }); return fn(a, b); };
}
function trPhase(fn) {
  return () => { const was = mySeen; fn(); if (TR.on && was !== mySeen) trWrite({ k: 'phase', ph: MS.ph, rd: MS.rd, map: W.map, mode: MS.cfg.mode, players: MS.ps.map(r => [r[0], r[1], r[2], r[3], r[5] ? 'bot' : r[10] === NET.id ? 'here' : 'guest', r[6], r[7]]) }); };
}

// ---- how long the graphics card took. Asked for one frame in twelve, and read later, so nothing ever waits for it
function trGpu(fn) {
  let n = 0;
  return dt => {
    const gl = TR.gl;
    if (!TR.on || !TR.ext || TR.q || ++n % 12) {
      if (TR.q && gl.getQueryParameter(TR.q, gl.QUERY_RESULT_AVAILABLE)) {
        if (!gl.getParameter(TR.ext.GPU_DISJOINT_EXT)) { TR.gpu = gl.getQueryParameter(TR.q, gl.QUERY_RESULT) / 1e6; TR.gpuMax = Math.max(TR.gpuMax, TR.gpu); }
        gl.deleteQuery(TR.q);
        TR.q = null;
      }
      return fn(dt);
    }
    TR.q = gl.createQuery();
    gl.beginQuery(TR.ext.TIME_ELAPSED_EXT, TR.q);
    try { fn(dt); } finally { gl.endQuery(TR.ext.TIME_ELAPSED_EXT); }
  };
}

// ---- once a frame. A long gap between two frames was caused by what ran since the last one began, so it is judged as the next begins
function trFrame(t) {
  const t0 = performance.now(), raw = t - TR.start, n = TR.names.length;
  TR.start = t;
  let own = 0, big = 0, at = -1;
  for (let i = 0; i < n; i++) {
    const ms = TR.self[i];
    own += ms;
    TR.sum[i] += ms;
    if (ms > TR.top[i]) TR.top[i] = ms;
    if (ms > big) { big = ms; at = i; }
  }
  TR.own += own;
  const hidden = document.hidden || TR.wasHidden;
  TR.wasHidden = document.hidden;
  if (!hidden && raw > 0 && raw < 60000) {
    if (TR.nf < TR.frames.length) TR.frames[TR.nf++] = raw;
    if (raw > 45 && raw > TR.median * 2) { if (TR.spikes < 4) { TR.spikes++; trSpike(raw, own, at); } else TR.hushed++; }
  }
  const I = renderer.info;
  TR.info.p = I.programs.length;
  TR.info.g = I.memory.geometries;
  TR.info.t = I.memory.textures;
  TR.self.fill(0, 0, n);
  TR.calls.fill(0, 0, n);
  if (t0 - TR.secAt > 1000) trSecond(t0);
  TR.cost += performance.now() - t0;
}
function trParts(of, least, most) {
  const L = [];
  for (let i = 0; i < TR.names.length; i++) if (of[i] >= least) L.push(i);
  L.sort((a, b) => of[b] - of[a]);
  return L.slice(0, most);
}
function trSpike(raw, own, at) {
  const I = renderer.info, made = { programs: I.programs.length - TR.info.p, geometries: I.memory.geometries - TR.info.g, textures: I.memory.textures - TR.info.t }, parts = {};
  for (const i of trParts(TR.self, .5, 8)) parts[TR.names[i]] = [trRound(TR.self[i]), TR.calls[i]];
  let why = 'outside the game code: browser, driver, clean-up of memory or another program';
  if (own > raw * .5) why = TR.names[at];
  else if (made.programs > 0) why = 'new shaders';
  else if (TR.gpu > raw * .6) why = 'graphics card';
  if (own < raw * .5 && !document.hasFocus()) why = 'the game was not the window in use, so the browser slowed it down';
  trWrite({ k: 'spike', ms: trRound(raw), own: trRound(own), gpu: trRound(TR.gpu), why, parts, made, n: trCounts(), recent: TR.recent.slice(-12) }, true);
}
function trCounts() {
  return { live: live.length, shots: shots.length, zones: zones.length, minions: minions.size, fields: fields.length, doors: DOORS.length, bombs: CHARGES.length };
}
// ---- once a second: how it ran
function trSecond(now) {
  const F = TR.frames.slice(0, TR.nf).sort(), secs = (now - TR.secAt) / 1000, I = renderer.info, parts = {};
  if (F.length) TR.median = F[F.length >> 1];
  for (const i of trParts(TR.sum, 1, 8)) parts[TR.names[i]] = [trRound(TR.sum[i]), trRound(TR.top[i])];
  const o = { k: 'sec', fps: trRound(TR.nf / secs), mid: trRound(TR.median), p95: trRound(F.length ? F[Math.floor(F.length * .95)] : 0), max: trRound(F.length ? F[F.length - 1] : 0), own: trRound(TR.own / Math.max(1, TR.nf)), gpu: trRound(TR.gpu), gpuMax: trRound(TR.gpuMax), parts, n: trCounts(), mem: [I.memory.geometries, I.memory.textures, I.programs.length], heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : 0, q: Q, res: trRound(dyn, 100), ease: easeNow(), draw: airPass ? [airPass.view.width, airPass.view.height] : 0, up: upscaling() ? 1 : 0, mirror: MIR.of ? 1 : 0, load: trRound(LOAD.k, 100), ph: MS ? MS.ph : screenNow, trace: trRound(TR.costSum / Math.max(1, TR.nf), 1000) };
  if (Object.keys(TR.counts).length) o.ev = TR.counts;
  if (TR.hushed) o.moreSpikes = TR.hushed;
  if (GATE.leaks.length > TR.leaks) { o.builtLate = GATE.leaks.slice(TR.leaks, TR.leaks + 6); TR.leaks = GATE.leaks.length; }   // shaders that were built in the middle of a frame
  if (document.hidden) o.hidden = 1;
  if (NET.mode !== 'solo') {
    o.net = {};
    for (const p of NET.peers.values()) o.net[trWho(p.id)] = { gap: Math.round(Math.max(TR.gaps.get(p.id) || 0, now - p.at)), rtt: TR.rtt.get(p.id) };
    if (NET.conns) for (const c of NET.conns.values()) if (c.dataChannel && c.dataChannel.bufferedAmount > 20000 && o.net[trWho(c.peer)]) o.net[trWho(c.peer)].waiting = c.dataChannel.bufferedAmount;
    trTalk(now);
  }
  if (MS && MS.ph === 'fight') trSanity();
  TR.secAt = now;
  TR.nf = TR.spikes = TR.hushed = TR.errLines = 0;
  TR.own = TR.gpuMax = 0;
  TR.counts = {};
  TR.gaps.clear();
  TR.sum.fill(0);
  TR.top.fill(0);
  trWrite(o);
  if (now - TR.lastSave > 5000) trSave();
  if (!TR.dir && now > TR.relay) TR.on = false;   // a guest whose host has stopped asking
  TR.costSum = TR.cost;
  TR.cost = 0;
}
const trWho = id => { const r = MS && MS.ps.find(q => q[10] === id); return r ? r[1] + '#' + r[0] : id.slice(-6); };
// things that should never be true
function trSanity() {
  for (const e of ents.values()) {
    if (e.dead) continue;
    if (!Number.isFinite(e.pos.x + e.pos.y + e.pos.z + e.vel.x + e.vel.y + e.vel.z)) trProblem('wizard ' + e.name + ' is at no real place', '');
    if (!Number.isFinite(e.hp)) trProblem('wizard ' + e.name + ' has no real health', '');
    if (e.pos.y < -30) trProblem('wizard ' + e.name + ' fell and never died', '');
  }
}

// ---- what happened in the match
const TR_FULL = new Set(['cast', 'die', 'spawn', 'flag', 'tag', 'gold']);
function trEvent(t, d) {
  const t0 = performance.now();
  TR.counts[t] = (TR.counts[t] || 0) + 1;
  const line = [trTime(), t === 'cast' ? 'cast ' + SPELL_IDS[d[1]] : t, t === 'cast' ? d[0] : d.slice(0, 5)];
  TR.recent.push(line);
  if (TR.recent.length > 40) TR.recent.shift();
  if (TR_FULL.has(t) && t !== 'gold') trWrite({ k: 'ev', e: line[1], d: t === 'cast' ? [d[0], d[2], d[3], d[4], d[5], d[9], d[10], d[11]] : d });
  TR.cost += performance.now() - t0;
}
function trScene() {
  const o = { screen: screenNow, ph: MS && MS.ph, left: trRound(phLeft), rd: MS && MS.rd, map: W.map, host: isHost(), n: trCounts(), who: [] };
  for (const e of ents.values()) o.who.push({ id: e.id, name: e.name, school: e.school, bot: e.bot ? 1 : 0, dead: e.dead ? 1 : 0, hp: Math.round(e.hp), at: [trRound(e.pos.x), trRound(e.pos.y), trRound(e.pos.z)], st: Object.keys(e.st).filter(s => has(e, s)), slots: e === me ? e.build.slots : undefined });
  return o;
}
// the same mistake every frame would fill the disk: the first three of a kind are written whole, and then every hundredth
function trProblem(msg, stack) {
  const key = msg + String(stack).slice(0, 300), n = (TR.errs.get(key) || 0) + 1;
  if (TR.errs.size > 300) TR.errs.clear();
  TR.errs.set(key, n);
  if (n > 3 && n % 100) return;
  let scene = null;
  try { if (n === 1 && camera) scene = trScene(); } catch (x) { }
  trWrite({ k: 'error', msg: String(msg).slice(0, 400), stack: String(stack || '').replaceAll(location.href.split('#')[0], 'index.html').slice(0, 900), times: n, recent: TR.recent.slice(-12), scene }, true);
  if (TR.dir) trSave();
}
// always listening, so that a mistake from before tracing began is kept as well
addEventListener('error', e => trProblem(e.message, e.error && e.error.stack || e.filename + ':' + e.lineno + ':' + e.colno));
addEventListener('unhandledrejection', e => trProblem('promise: ' + (e.reason && e.reason.message || e.reason), e.reason && e.reason.stack));
for (const how of ['warn', 'error']) {
  const plain = console[how].bind(console);
  console[how] = (...a) => { plain(...a); const x = a.find(q => q instanceof Error); trProblem('console.' + how + ': ' + a.map(q => q instanceof Error ? q.message : String(q)).join(' '), x ? x.stack : new Error('from').stack); };
}
$('gl').addEventListener('webglcontextlost', () => trProblem('the graphics card dropped the game', ''));
// F8: "something just looked wrong". Works for guests as well
addEventListener('keydown', e => {
  if (e.code !== 'F8' || e.repeat) return;
  e.preventDefault();
  if (!TR.on) return;
  trWrite({ k: 'mark', scene: trScene(), recent: TR.recent.slice() }, true);
  trSave();
  ui.banner('', 'Moment marked in the trace', 1.2);
});

// ---- between players. The host asks once every two seconds. Guests answer only while asked, straight to the host, and it is never passed on
function trTalk(now) {
  if (NET.mode !== 'p2p') return;
  if (NET.host) { if (TR.dir && now - TR.pingAt > 2000) { TR.pingAt = now; netEmit('trace', ['ask', Math.round(now)]); } return; }
  if (now > TR.relay) { TR.outbox.length = 0; return; }
  if (now - TR.sentAt < 3000 && !TR.outbox.some(o => o.now)) return;
  TR.sentAt = now;
  for (const o of TR.outbox.splice(0, 6)) netEmit('trace', ['line', o.s]);
}
{
  const plain = NET.onEvent;
  NET.onEvent = (t, d, from) => {
    if (t !== 'trace') return plain(t, d, from);
    if (NET.host || from !== NET.hostId || !Array.isArray(d) || d[0] !== 'ask') return;
    TR.relay = performance.now() + 8000;
    if (!TR.on) trStart();
    netEmit('trace', ['answer', d[1]]);
  };
  const got = hostGot;
  hostGot = (c, d) => {   // take the tracing out before the rest is passed on to the other guests
    if (d && Array.isArray(d.e) && d.e.some(e => Array.isArray(e) && e[1] === 'trace')) {
      const mine = d.e.filter(e => Array.isArray(e) && e[1] === 'trace' && Array.isArray(e[2]));
      d.e = d.e.filter(e => !(Array.isArray(e) && e[1] === 'trace'));
      if (TR.dir && NET.conns && NET.conns.get(c.peer) === c) for (const e of mine.slice(0, 12)) trFromGuest(c.peer, e[2]);
    }
    got(c, d);
  };
}
function trFromGuest(id, d) {
  const now = performance.now(), b = TR.inbox.get(id) || { at: now, n: 0 };
  if (now - b.at > 1000) { b.at = now; b.n = 0; }
  TR.inbox.set(id, b);
  if (++b.n > 20) return;
  if (d[0] === 'answer' && Number.isFinite(d[1])) { TR.rtt.set(id, Math.round(now - d[1])); return; }
  if (d[0] !== 'line' || typeof d[1] !== 'string' || d[1].length > 1300) return;
  let o; try { o = JSON.parse(d[1]); } catch (x) { return; }
  if (o && typeof o === 'object') trWrite({ from: trWho(id), guest: o });
}
function trHeard(id) {
  const p = NET.peers.get(id);
  if (p) TR.gaps.set(id, Math.max(TR.gaps.get(id) || 0, performance.now() - p.at));
}

// ---- writing it down
function trWrite(o, now) {
  const s = JSON.stringify(Object.assign({ t: trTime() }, o));
  TR.lines.push(s);
  if (TR.lines.length > TR_KEEP) TR.lines.splice(0, 1000);
  if (TR.on && !NET.host && performance.now() < TR.relay) trForHost(o, now);
}
// a guest sends every fifth second, and everything that went wrong, cut down to what fits in one message
function trForHost(o, now) {
  if (o.k === 'ev' || (o.k === 'sec' && ++TR.sent % 5)) return;
  const c = Object.assign({ t: trTime() }, o);
  if (c.scene) c.scene = { ph: c.scene.ph, map: c.scene.map, screen: c.scene.screen, who: c.scene.who.map(w => [w.id, w.school, w.hp, w.dead, ...w.at]) };
  if (c.recent) c.recent = c.recent.slice(-8);
  for (const drop of ['recent', 'players', 'stack', 'scene']) { if (JSON.stringify(c).length < 1050) break; if (drop === 'recent' && c.recent) c.recent = c.recent.slice(-5); else if (drop === 'stack' && c.stack) c.stack = c.stack.slice(0, 400); else delete c[drop]; }
  const s = JSON.stringify(c);
  if (s.length < 1200) TR.outbox.push({ s, now });
  if (TR.outbox.length > 30) TR.outbox.shift();
}
// Added to the end of the newest file, a few seconds' worth at a time. The browser writes it from its own process
async function trSave() {
  if (!TR.dir || TR.busy || !TR.lines.length) return;
  TR.busy = true;
  TR.lastSave = performance.now();
  const n = TR.lines.length, text = TR.lines.join('\n') + '\n';
  try {
    if (!TR.file || TR.size > TR_PART) { TR.part++; TR.file = `leybreak-${TR.stamp}-${String(TR.part).padStart(2, '0')}.jsonl`; TR.size = 0; }
    const f = await TR.dir.getFileHandle(TR.file, { create: true }), w = await f.createWritable({ keepExistingData: true }), b = new Blob([text]);
    await w.write({ type: 'write', position: TR.size, data: b });
    await w.close();
    TR.size += b.size;
    TR.lines.splice(0, n);
    TR.failed = '';
  } catch (x) { TR.failed = x.name || 'error'; TR.file = ''; }   // the next try starts a new file
  TR.busy = false;
  trChip();
}
addEventListener('visibilitychange', () => { if (document.hidden && TR.on) trSave(); });
addEventListener('pagehide', () => { if (TR.on) trSave(); });

function trStart() {
  trHook();
  const gl = TR.gl = renderer.getContext();
  if (TR.ext === null) TR.ext = gl.getExtension('EXT_disjoint_timer_query_webgl2') || false;
  const g = gl.getExtension('WEBGL_debug_renderer_info');
  TR.secAt = TR.start = performance.now();
  TR.on = true;
  trWrite({ k: 'start', build: BUILD, when: new Date().toString(), browser: navigator.userAgent, gpu: g ? gl.getParameter(g.UNMASKED_RENDERER_WEBGL) : '', cores: navigator.hardwareConcurrency, memory: navigator.deviceMemory, window: [innerWidth, innerHeight, devicePixelRatio], quality: save.q, q: Q, device: DEVICE, gpuTimer: !!TR.ext, shaderMs: trRound(GATE.each), shaderWait: Math.round(GATE.stage) });
  if (!TR.watch && window.PerformanceObserver && PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')) {   // Chrome's own account of a slow frame, naming the function
    TR.watch = new PerformanceObserver(l => {
      if (TR.on) for (const f of l.getEntries().slice(0, 4)) if (f.duration > 70) trWrite({ k: 'slow', at: trRound(f.startTime / 1000, 100), ms: Math.round(f.duration), blocked: Math.round(f.blockingDuration), scripts: f.scripts.filter(s => s.duration > 5).slice(0, 4).map(s => [s.invoker, s.sourceFunctionName, Math.round(s.duration), Math.round(s.forcedStyleAndLayoutDuration)]) });
    });
    TR.watch.observe({ type: 'long-animation-frame' });
  }
}

// ---- the folder. Chrome remembers it, but asks again on a later visit unless it was allowed for every visit
function trShelf(mode, f) {
  return new Promise((ok, no) => {
    const r = indexedDB.open('leybreak-trace', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('s');
    r.onerror = () => no(r.error);
    r.onsuccess = () => { const q = f(r.result.transaction('s', mode).objectStore('s')); q.onsuccess = () => { ok(q.result); r.result.close(); }; q.onerror = () => no(q.error); };
  });
}
async function trUse(dir) {
  TR.dir = dir;
  const d = new Date(), z = n => String(n).padStart(2, '0');
  TR.stamp = `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`;
  TR.file = '';
  TR.part = 0;
  trStart();
  await trSave();
}
async function trStop() {
  trWrite({ k: 'stop' });
  TR.on = false;
  while (TR.busy) await new Promise(r => setTimeout(r, 50));
  await trSave();
  TR.dir = null;
  trChip();
}
let trKnown = null;
const trBtn = document.createElement('button');
trBtn.id = 'trace';
trBtn.style.cssText = 'position:fixed;left:50%;top:calc(8px + var(--sat));transform:translateX(-50%);z-index:20;min-height:34px;padding:3px 14px;font-size:14.5px;background:rgba(38,20,28,.92)';
document.body.append(trBtn);
trBtn.onclick = async () => {
  if (TR.dir && !TR.failed) { trStop(); return; }
  if (TR.failed) trKnown = null;
  try {
    let dir = trKnown;
    if (dir && await dir.requestPermission({ mode: 'readwrite' }) !== 'granted') return;
    if (!dir) { dir = await showDirectoryPicker({ id: 'leybreak-trace', mode: 'readwrite', startIn: 'documents' }); trKnown = dir; trShelf('readwrite', s => s.put(dir, 'dir')).catch(() => { }); }
    await trUse(dir);
  } catch (x) { if (x.name !== 'AbortError') { TR.failed = x.name; if (x.name === 'NotFoundError') trKnown = null; } }
  trChip();
};
// shown on the menus, never over a fight
let trText = '';
function trChip() {
  const can = !!window.showDirectoryPicker && !IS_TOUCH, menu = ['home', 'lobby'].includes(screenNow) && (NET.host || TR.dir || TR.on), on = can ? menu : false;
  show('trace', on);
  if (!on) return;
  const s = TR.failed ? 'Tracing could not save (' + TR.failed + '). Click to choose again' : TR.dir ? 'Tracing on: saving to ' + TR.dir.name : !NET.host ? 'Sending timings to the host' : trKnown ? 'Tracing off. Click to save to ' + trKnown.name : 'Tracing off. Click to choose a folder';
  if (s === trText) return;
  trText = s;
  trBtn.textContent = s;
}
setInterval(trChip, 1000);
(async () => {
  try {
    trKnown = await trShelf('readonly', s => s.get('dir')) || null;
    if (trKnown && await trKnown.queryPermission({ mode: 'readwrite' }) === 'granted') { while (!screenNow || !composer) await new Promise(r => setTimeout(r, 300)); await trUse(trKnown); }
  } catch (x) { }
  trChip();
})();
window.__ley.TR = TR;
window.__ley.trUse = trUse;
window.__ley.trStop = trStop;
