// ============================================================ MIXER: gets the sounds ready, then plays them where they happen
//   each sound -> dulled by distance and walls -> left or right -> WORLD (squeezed together a little, so big moments hit as one) -> out
//                                                             \-> echo of the arena, more of it the further away the sound is
//   hit markers go straight out, dry.   Music and the wind step back for a moment whenever something big lands (AU.duck)
const AU = { ctx: null, voices: [], loops: [], recent: {}, deaf: 0 };
const MAX_VOICES = 44;

// ---- getting ready. Takes are worked out a layer at a time in the gaps between frames, most needed first
const BAKE = { job: null, order: null, left: true, now: new Set(), soon: new Set() };   // now: asked for in a fight and not made yet. soon: heard of while the spells were being rehearsed
const SOUND_OF = {};   // which class a sound belongs to: filled in by addLayers
const inFight = () => screenNow === 'play' && MS && MS.ph === 'fight';
const nameSeed = s => { let h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h, 31) + s.charCodeAt(i) | 0; return h; };
function bakeStart(name, take) {
  const o = SFX[name], S = newSound(o.d, o.st, nameSeed(name) + take * 101);
  S.plan = []; o.make(S); const steps = S.plan; S.plan = null;
  return { name, o, S, steps, i: 0 };
}
function bakeStep(job) {   // true once the sound is finished
  if (job.i < job.steps.length) { job.steps[job.i++](); return false; }
  (job.o.takes = job.o.takes || []).push({ data: finish(job.S, job.o.lv, job.o.loop), buf: null });
  return true;
}
function bakeNext() {
  const has = (k, n) => ((SFX[k].takes || []).length >= n);
  if (!BAKE.order) BAKE.order = Object.keys(SFX).filter(k => !/_[cCiI]$/.test(k)).sort((a, b) => /^(ui|tick|mark_|horn|buy)/.test(b) - /^(ui|tick|mark_|horn|buy)/.test(a));
  const near = new Set([save.school]); if (MS) for (const r of MS.ps) near.add(r[3]);
  const whose = k => SOUND_OF[k] || (/_[cCiI]$/.test(k) ? k.replace(/_[cCiI]$/, '') : '');
  const mine = Object.keys(SFX).filter(k => near.has(whose(k))).sort((a, b) => (whose(b) === save.school) - (whose(a) === save.school));
  for (const k of BAKE.now) { BAKE.now.delete(k); if (!has(k, 1)) return bakeStart(k, 0); }
  // in a fight only what this match can use is made. The rest waits for a menu, because one layer of a long sound can take longer than a frame
  if (inFight()) { for (const list of [mine, BAKE.soon]) for (const k of list) if (SFX[k] && !has(k, 1)) return bakeStart(k, 0); return null; }
  // one take of everything that could be needed soon, then the extra takes, then the schools nobody has picked
  const rest = Object.keys(SFX).filter(k => /_[cCiI]$/.test(k));
  for (const list of [mine, BAKE.soon, BAKE.order]) for (const k of list) if (SFX[k] && !has(k, 1)) return bakeStart(k, 0);
  for (const list of [mine, BAKE.order, rest]) for (const k of list) if (!has(k, SFX[k].n)) return bakeStart(k, (SFX[k].takes || []).length);
  return null;
}
function bakeTick() {
  if (!BAKE.left) return;
  const fighting = inFight(), end = performance.now() + (!fighting ? 6 : BAKE.now.size ? 3 : 1.5);
  do {
    if (!BAKE.job) BAKE.job = bakeNext();
    if (!BAKE.job) { if (!fighting) BAKE.left = false; return; }
    if (bakeStep(BAKE.job)) BAKE.job = null;
  } while (performance.now() < end);
}
// A sound asked for before its turn is finished off on the spot, except in a fight: there that would freeze the picture,
// so it goes to the front of the queue and is heard from the next time on
const soundReady = name => { if (SFX[name].takes || !inFight()) return true; BAKE.now.add(name); return false; };
function takeOf(name) {
  const o = SFX[name];
  if (!o.takes) { const job = BAKE.job && BAKE.job.name === name ? BAKE.job : bakeStart(name, 0); while (!bakeStep(job)); if (BAKE.job === job) BAKE.job = null; }
  let i = Math.floor(Math.random() * o.takes.length); if (i === o.was && o.takes.length > 1) i = (i + 1) % o.takes.length; o.was = i;   // never the same take twice running
  const t = o.takes[i];
  if (!t.buf) { t.buf = AU.ctx.createBuffer(t.data.length, t.data[0].length, RATE); t.data.forEach((d, c) => t.buf.getChannelData(c).set(d)); t.data = null; }
  return t.buf;
}

// ---- the mixing desk
function audioStart() {
  if (AU.ctx) { AU.ctx.state === 'suspended' && AU.ctx.resume(); return; }
  try {
    const c = AU.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    const gain = (v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    // the last thing before the speakers: nothing gets past it, however much happens at once
    const wall = c.createDynamicsCompressor(); wall.threshold.value = -4; wall.knee.value = 2; wall.ratio.value = 20; wall.attack.value = .001; wall.release.value = .1; wall.connect(gain(.93, c.destination));
    AU.duck = gain(1, wall);
    AU.master = gain(.88, AU.duck);         // music
    AU.mark = gain(save.vol, wall);          // hit markers
    AU.out = gain(save.vol, wall);           // everything in the world
    // slow enough to let the front of a hit through untouched, then it leans on what follows
    const glue = c.createDynamicsCompressor(); glue.threshold.value = -12; glue.knee.value = 8; glue.ratio.value = 1.7; glue.attack.value = .03; glue.release.value = .2; glue.connect(gain(.85, AU.out));
    AU.ears = c.createBiquadFilter(); AU.ears.type = 'lowpass'; AU.ears.frequency.value = 20000; AU.ears.Q.value = .3; AU.ears.connect(glue);   // closes for a moment when you take a heavy hit
    AU.world = gain(1, AU.ears);
    AU.bed = gain(1, AU.world);              // wind and burning ground

    const n = c.sampleRate * 2, b = AU.noise = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    // the arena: a few hard early bounces, then a tail that loses its brightness as it fades
    const ir = c.createBuffer(2, Math.floor(c.sampleRate * 2.4), c.sampleRate), sr = c.sampleRate;
    for (let ch = 0; ch < 2; ch++) {
      const q = ir.getChannelData(ch); let lo = 0;
      for (let i = 0; i < q.length; i++) { const t = i / sr, cut = .06 + .7 * Math.exp(-t * 3.4); lo += ((Math.random() * 2 - 1) - lo) * cut; q[i] = t < .014 ? 0 : lo * Math.min(1, (t - .014) * 30) * Math.exp(-t * 3.1) * (.7 + .3 / Math.sqrt(cut)); }
      for (const [t, g] of [[.017, .8], [.029, -.6], [.041, .55], [.058, -.42], [.079, .34], [.103, .26]]) { const at = Math.floor((t + ch * .0037) * sr); for (let k = 0; k < 40; k++) q[at + k] += g * (1 - k / 40) * (Math.random() * .8 + .2) * 2; }
      for (let i = 0; i < 480; i++) q[q.length - 1 - i] *= i / 480;
    }
    AU.rev = c.createConvolver(); AU.rev.buffer = ir; const low = c.createBiquadFilter(); low.type = 'highpass'; low.frequency.value = 130; AU.rev.connect(low).connect(gain(.9, AU.world));   // no echo on the deepest bass, which would only blur the next hit
    // the music keeps the hall it was written in
    const hall = AU.hall = c.createBuffer(2, c.sampleRate * 1.8, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const q = hall.getChannelData(ch); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / q.length, 3.4); }
    // wind bed
    const w = c.createBufferSource(); w.buffer = b; w.loop = true; const wf = c.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 320; wf.Q.value = .6; w.connect(wf).connect(gain(.05, AU.bed)); w.start(); const lfo = c.createOscillator(), lg = gain(170, wf.frequency); lfo.frequency.value = .08; lfo.connect(lg); lfo.start();
    musicStart();
  } catch (e) { AU.ctx = null; }
}
setInterval(() => { bakeTick(); stepLoops(); }, 30);

// ---- how a place sounds from where the camera is: how loud, how dull, how far to one side
const _ear = new THREE.Vector3();
function hear(pos, far) {
  const d = camera.position.distanceTo(pos); _ear.copy(pos).applyMatrix4(camera.matrixWorldInverse);
  const h = { d, g: 1 / (1 + d * d * (far ? .0028 : .006)), pan: clamp(_ear.x / (Math.abs(_ear.z) + 4), -.85, .85), cut: 20000 * Math.exp(-d / (far ? 42 : 30)) };
  if (_ear.z > 2) h.cut *= .7;   // behind you
  if (d > 7 && W.cols && !los(camera.position, _ear.set(pos.x, pos.y + 1, pos.z))) { h.cut = Math.min(h.cut, 1500); h.g *= .75; }   // something solid in the way
  h.cut = Math.max(500, h.cut); return h;
}

// play a sound. pos: where it happens, or nothing for a sound in your own ears. g: how big, pitch: how high
function sfx(name, pos, g = 1, pitch = 1) {
  if (DRY.on) { BAKE.soon.add(name); return; } const c = AU.ctx; if (!c || c.state !== 'running') return;
  if (g >= 1.1 && SFX[name.slice(0, -1) + name.slice(-1).toUpperCase()] && /_[ci]$/.test(name) && soundReady(name.slice(0, -1) + name.slice(-1).toUpperCase())) { name = name.slice(0, -1) + name.slice(-1).toUpperCase(); g /= 1.3; }   // asked for loudly: the big version
  const o = SFX[name]; if (!o || !soundReady(name)) return; const mark = name.startsWith('mark_'), t = c.currentTime;
  const h = pos ? hear(pos, o.far) : { d: 0, g: 1, pan: 0, cut: 20000 }; g *= h.g; if (g < .03) return;
  // ten thorns landing together are one thick sound, not ten thin ones on top of each other
  const r = AU.recent[name] || (AU.recent[name] = { t: -9, n: 0 }); if (t - r.t > .05) { r.t = t; r.n = 0; } if (++r.n > 3) return; g *= Math.pow(.7, r.n - 1);
  // too much at once: the faintest one gives way
  if (AU.voices.length >= MAX_VOICES) {
    let low = null; for (const v of AU.voices) if (!v.mark && (!low || v.g < low.g)) low = v;
    if (!low || (low.g > g * o.weight && !mark)) return;
    low.out.gain.setTargetAtTime(0, t, .012); low.s.stop(t + .06); AU.voices.splice(AU.voices.indexOf(low), 1);
  }
  const s = c.createBufferSource(); s.buffer = takeOf(name); s.playbackRate.value = name === 'note' ? pitch : pitch * rnd(.96, 1.04);   // the Maestro stays in tune
  const out = c.createGain(); out.gain.value = g * rnd(.9, 1.05); let e = s;
  if (h.cut < 16000) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = h.cut; f.Q.value = .4; e.connect(f); e = f; }
  e.connect(out); e = out;
  if (pos && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = h.pan; e.connect(p); e = p; }
  if (mark) e.connect(AU.mark);
  else { e.connect(AU.world); if (pos) { const wet = c.createGain(); wet.gain.value = clamp(.1 + h.d * .012, .1, .5); e.connect(wet); wet.connect(AU.rev); } }
  const v = { s, out, mark, g: g * o.weight }; AU.voices.push(v); s.onended = () => { const i = AU.voices.indexOf(v); if (i >= 0) AU.voices.splice(i, 1); e.disconnect(); };
  s.start(t);
  if (o.duck) makeRoom(o.duck * Math.min(1, g), t);
}
for (const k in SFX) SFX[k].weight = Math.pow(10, SFX[k].lv / 20);   // how much each one matters when there is no room for all of them

// the music and the wind drop out of the way of something big, then come back
function makeRoom(k, t) {
  if (k < .08 || (t < (AU.roomT || 0) && k < AU.roomK)) return; AU.roomT = t + .12 + k * .25; AU.roomK = k;
  for (const [p, depth] of [[AU.duck.gain, .5], [AU.bed.gain, .7]]) { p.cancelScheduledValues(t); p.setTargetAtTime(1 - depth * k, t, .012); p.setTargetAtTime(1, AU.roomT, .16 + k * .16); }
}
// a heavy hit on you: for a moment you hear the fight as if from under water
function ringEars(k) {
  const c = AU.ctx; if (!c || k < .5) return; const p = AU.ears.frequency, t = c.currentTime;
  p.cancelScheduledValues(t); p.setTargetAtTime(20000 * Math.pow(.05, Math.min(1, k)), t, .02); p.setTargetAtTime(20000, t + .12 + k * .2, .28);
}

// ---- ground that burns, freezes or bubbles for as long as the spell lies there. L is the thing being drawn, so the sound moves and ends with it
function sfxLoop(name, L, size) {
  const c = AU.ctx, o = SFX[name]; if (DRY.on) { BAKE.soon.add(name); return; } if (!c || c.state !== 'running' || !o || AU.loops.length >= 7 || !soundReady(name)) return;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), out = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
  s.buffer = takeOf(name); s.loop = true; s.playbackRate.value = rnd(.95, 1.05); f.type = 'lowpass'; f.Q.value = .4; out.gain.value = 0;
  s.connect(f).connect(out).connect(p).connect(AU.bed); s.start(c.currentTime, Math.random() * 2);
  AU.loops.push({ L, s, f, out, p, size, far: size > 7 });
}
function stepLoops() {
  const c = AU.ctx; if (!c || !AU.loops.length) return; const t = c.currentTime;
  for (let i = AU.loops.length - 1; i >= 0; i--) {
    const l = AU.loops[i], L = l.L;
    if (L.dead || L.t > L.d - .35 || !live.includes(L) || screenNow !== 'play') { l.out.gain.setTargetAtTime(0, t, .12); l.s.stop(t + .8); AU.loops.splice(i, 1); continue; }
    const h = hear(L.o.position, l.far);
    l.out.gain.setTargetAtTime(h.g * clamp(l.size / 4.5, .5, 1.6), t, .1); l.f.frequency.setTargetAtTime(h.cut, t, .1); if (l.p.pan) l.p.pan.setTargetAtTime(h.pan, t, .06);
  }
}
